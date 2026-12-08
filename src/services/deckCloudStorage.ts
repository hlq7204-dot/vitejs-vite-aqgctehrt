import {
  collection,
  doc,
  getDocs,
  writeBatch,
  type DocumentReference,
  type Firestore,
} from 'firebase/firestore';
import type { Card, Deck } from '../types';

export interface DeckCloudSyncProgress {
  currentBatch: number;
  totalBatches: number;
  processedCards: number;
  totalCards: number;
  phase: 'preparing' | 'saving' | 'done';
  label: string;
}

export const FIRESTORE_MAX_BATCH_OPS = 400;
export const DECK_CHUNK_MAX_CARDS = 400;
export const DECK_CHUNK_MAX_BYTES = 450_000;
export const INLINE_DECK_MAX_CARDS = 400;
export const INLINE_DECK_MAX_BYTES = 400_000;

export type FirestoreBatchOp =
  | {
      type: 'set';
      ref: DocumentReference;
      data: Record<string, unknown>;
    }
  | {
      type: 'delete';
      ref: DocumentReference;
    };

const lastSyncedChunkMap = new Map<string, Map<string, string>>();
const lastSyncedTsMap = new Map<string, number>();
const inFlightDeckCounts = new Map<string, number>();
const deckWriteQueues = new Map<string, Promise<unknown>>();

const makeDeckCacheKey = (userId: string, deckId: string): string =>
  `${userId}:${deckId}`;

const incrementInFlight = (cacheKey: string): void => {
  inFlightDeckCounts.set(cacheKey, (inFlightDeckCounts.get(cacheKey) || 0) + 1);
};

const decrementInFlight = (cacheKey: string): void => {
  const next = (inFlightDeckCounts.get(cacheKey) || 1) - 1;
  if (next <= 0) {
    inFlightDeckCounts.delete(cacheKey);
  } else {
    inFlightDeckCounts.set(cacheKey, next);
  }
};

const enqueueDeckWrite = <T>(
  cacheKey: string,
  task: () => Promise<T>
): Promise<T> => {
  const previous = deckWriteQueues.get(cacheKey) || Promise.resolve();
  const next = previous
    .catch(() => undefined)
    .then(() => task());

  const settled = next.then(
    () => undefined,
    () => undefined
  );
  deckWriteQueues.set(cacheKey, settled);
  settled.finally(() => {
    if (deckWriteQueues.get(cacheKey) === settled) {
      deckWriteQueues.delete(cacheKey);
    }
  });

  return next;
};

export const estimateUtf8Bytes = (str: string): number => {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str).length;
  }
  return str.length * 2;
};

export const getChunkDocId = (index: number): string =>
  `chunk-${String(index).padStart(4, '0')}`;

/**
 * Divide os cartões de um baralho em lotes seguros que respeitam tanto
 * o teto de 400 cartões quanto o limite de ~450 KB por documento no Firestore
 * (muito abaixo do limite rígido de 1 MiB do Firestore).
 */
export const splitCardsIntoChunks = (cards: Card[]): Card[][] => {
  if (!Array.isArray(cards) || cards.length === 0) return [];
  const chunks: Card[][] = [];
  let currentChunk: Card[] = [];
  let currentBytes = 64;

  for (const card of cards) {
    const cardBytes = estimateUtf8Bytes(JSON.stringify(card)) + 2;
    if (
      currentChunk.length >= DECK_CHUNK_MAX_CARDS ||
      (currentChunk.length > 0 && currentBytes + cardBytes > DECK_CHUNK_MAX_BYTES)
    ) {
      chunks.push(currentChunk);
      currentChunk = [];
      currentBytes = 64;
    }
    currentChunk.push(card);
    currentBytes += cardBytes;
  }

  if (currentChunk.length > 0) {
    chunks.push(currentChunk);
  }

  return chunks;
};

/**
 * Executa qualquer conjunto de operações de gravação/exclusão no Firestore em
 * lotes sequenciais estritamente limitados a no máximo 400 operações por `writeBatch`.
 */
export const commitBatchedFirestoreOps = async (
  db: Firestore,
  ops: FirestoreBatchOp[],
  maxOpsPerBatch: number = FIRESTORE_MAX_BATCH_OPS,
  onBatchProgress?: (currentBatch: number, totalBatches: number) => void
): Promise<void> => {
  if (ops.length === 0) return;
  const safeLimit = Math.min(
    Math.max(1, Math.floor(maxOpsPerBatch)),
    FIRESTORE_MAX_BATCH_OPS
  );
  const totalBatches = Math.ceil(ops.length / safeLimit);

  for (let batchIdx = 0; batchIdx < totalBatches; batchIdx++) {
    const start = batchIdx * safeLimit;
    const slice = ops.slice(start, start + safeLimit);
    onBatchProgress?.(batchIdx + 1, totalBatches);

    const batch = writeBatch(db);
    for (const op of slice) {
      if (op.type === 'set') {
        batch.set(op.ref, op.data);
      } else {
        batch.delete(op.ref);
      }
    }
    await batch.commit();
  }
};

export interface SaveDeckToCloudParams {
  db: Firestore;
  appId: string;
  userId: string;
  deck: Deck;
  onProgress?: (progress: DeckCloudSyncProgress) => void;
  forceSequentialPerChunk?: boolean;
}

export interface SaveDeckToCloudResult {
  cardsUpdatedAt: number;
  storage: 'inline' | 'chunks';
  chunkCount: number;
}

/**
 * Persiste um baralho no Firestore de forma transparente:
 * - Baralhos pequenos (<= 400 cartões e <= 400 KB) continuam inline no documento do baralho.
 * - Baralhos grandes (> 400 cartões ou > 400 KB) gravam os cartões na subcoleção
 *   `cardChunks/chunk-XXXX` em lotes sequenciais de no máximo 400 operações,
 *   mantendo apenas metadados no documento principal do baralho.
 */
export const saveDeckToCloud = async (
  params: SaveDeckToCloudParams
): Promise<SaveDeckToCloudResult> => {
  const cacheKey = makeDeckCacheKey(params.userId, params.deck.id);
  // Marca in-flight imediatamente para proteger o estado local contra onSnapshot intermediários
  incrementInFlight(cacheKey);
  try {
    return await enqueueDeckWrite(cacheKey, () => saveDeckToCloudInternal(params));
  } finally {
    decrementInFlight(cacheKey);
  }
};

const saveDeckToCloudInternal = async ({
  db,
  appId,
  userId,
  deck,
  onProgress,
  forceSequentialPerChunk = false,
}: SaveDeckToCloudParams): Promise<SaveDeckToCloudResult> => {
  const cleanDeck = JSON.parse(JSON.stringify(deck)) as Deck;
  const cards = Array.isArray(cleanDeck.cards) ? cleanDeck.cards : [];
  const totalCards = cards.length;
  const serializedDeckBytes = estimateUtf8Bytes(JSON.stringify(cleanDeck));
  const shouldChunk =
    cleanDeck.cardsStorage === 'chunks' ||
    totalCards > INLINE_DECK_MAX_CARDS ||
    serializedDeckBytes > INLINE_DECK_MAX_BYTES;

  const deckRef = doc(db, 'artifacts', appId, 'users', userId, 'decks', cleanDeck.id);
  const cacheKey = makeDeckCacheKey(userId, cleanDeck.id);
  const nowTs = Math.max(Date.now(), (lastSyncedTsMap.get(cacheKey) || 0) + 1);

  if (!shouldChunk) {
    const inlinePayload: Record<string, unknown> = {
      ...cleanDeck,
      cards,
      cardsStorage: 'inline',
      cardsTotalCount: totalCards,
      cardsUpdatedAt: nowTs,
    };
    delete inlinePayload.cardsChunkCount;

    lastSyncedTsMap.set(cacheKey, nowTs);
    onProgress?.({
      currentBatch: 1,
      totalBatches: 1,
      processedCards: totalCards,
      totalCards,
      phase: 'saving',
      label: 'Importando lote 1 de 1...',
    });
    await commitBatchedFirestoreOps(db, [
      { type: 'set', ref: deckRef, data: inlinePayload },
    ]);
    lastSyncedChunkMap.delete(cacheKey);
    return { cardsUpdatedAt: nowTs, storage: 'inline', chunkCount: 0 };
  }

  const chunks = splitCardsIntoChunks(cards);
  const chunksCol = collection(
    db,
    'artifacts',
    appId,
    'users',
    userId,
    'decks',
    cleanDeck.id,
    'cardChunks'
  );

  const prevChunkCache = lastSyncedChunkMap.get(cacheKey);
  const nextChunkCache = new Map<string, string>();
  const dirtyChunks: {
    index: number;
    chunkId: string;
    cards: Card[];
    ref: DocumentReference;
  }[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunkId = getChunkDocId(i);
    const chunkCards = chunks[i];
    const serialized = JSON.stringify(chunkCards);
    nextChunkCache.set(chunkId, serialized);
    if (!prevChunkCache || prevChunkCache.get(chunkId) !== serialized) {
      dirtyChunks.push({
        index: i,
        chunkId,
        cards: chunkCards,
        ref: doc(chunksCol, chunkId),
      });
    }
  }

  // Descobre TODOS os chunks obsoletos quando o baralho encolheu após exclusões individuais ou em massa
  const staleChunkIdSet = new Set<string>();
  if (prevChunkCache) {
    for (const prevId of prevChunkCache.keys()) {
      if (!nextChunkCache.has(prevId)) {
        staleChunkIdSet.add(prevId);
      }
    }
  }
  if (
    typeof cleanDeck.cardsChunkCount === 'number' &&
    cleanDeck.cardsChunkCount > chunks.length
  ) {
    for (let i = chunks.length; i < cleanDeck.cardsChunkCount; i++) {
      staleChunkIdSet.add(getChunkDocId(i));
    }
  }
  if (!prevChunkCache && cleanDeck.cardsStorage === 'chunks') {
    const existingSnap = await getDocs(chunksCol);
    existingSnap.forEach((d) => {
      if (!nextChunkCache.has(d.id)) {
        staleChunkIdSet.add(d.id);
      }
    });
  }
  const staleChunkRefs: DocumentReference[] = Array.from(staleChunkIdSet).map((id) =>
    doc(chunksCol, id)
  );

  const { cards: _omittedCards, ...deckMetadata } = cleanDeck;
  void _omittedCards;
  const parentMetadataDoc: Record<string, unknown> = {
    ...deckMetadata,
    cards: [],
    cardsStorage: 'chunks',
    cardsChunkCount: chunks.length,
    cardsTotalCount: totalCards,
    cardsUpdatedAt: nowTs,
  };

  lastSyncedTsMap.set(cacheKey, nowTs);
  if (forceSequentialPerChunk) {
    // Grava cada bloco (<= 400 cartões) sequencialmente para atualizar o progresso em tempo real.
    // O documento principal do baralho só é gravado no lote final para evitar leitura parcial no onSnapshot.
    const totalSteps = Math.max(1, dirtyChunks.length);
    let processedCards =
      totalCards -
      dirtyChunks.reduce((sum, ch) => sum + ch.cards.length, 0);

    if (staleChunkRefs.length > FIRESTORE_MAX_BATCH_OPS - 2) {
      const staleOps: FirestoreBatchOp[] = staleChunkRefs.map((ref) => ({
        type: 'delete',
        ref,
      }));
      await commitBatchedFirestoreOps(db, staleOps, FIRESTORE_MAX_BATCH_OPS);
      staleChunkRefs.length = 0;
    }

    if (dirtyChunks.length === 0) {
      const finalOps: FirestoreBatchOp[] = [
        ...staleChunkRefs.map((ref): FirestoreBatchOp => ({ type: 'delete', ref })),
        { type: 'set', ref: deckRef, data: parentMetadataDoc },
      ];
      onProgress?.({
        currentBatch: 1,
        totalBatches: 1,
        processedCards: totalCards,
        totalCards,
        phase: 'saving',
        label: 'Importando lote 1 de 1...',
      });
      await commitBatchedFirestoreOps(db, finalOps, FIRESTORE_MAX_BATCH_OPS);
    } else {
      for (let i = 0; i < dirtyChunks.length; i++) {
        const item = dirtyChunks[i];
        const isLast = i === dirtyChunks.length - 1;
        const batchNum = i + 1;
        processedCards = Math.min(totalCards, processedCards + item.cards.length);

        onProgress?.({
          currentBatch: batchNum,
          totalBatches: totalSteps,
          processedCards,
          totalCards,
          phase: 'saving',
          label: `Importando lote ${batchNum} de ${totalSteps}...`,
        });

        const stepOps: FirestoreBatchOp[] = [
          {
            type: 'set',
            ref: item.ref,
            data: {
              index: item.index,
              cards: item.cards,
              updatedAt: nowTs,
            },
          },
        ];

        if (isLast) {
          for (const staleRef of staleChunkRefs) {
            stepOps.push({ type: 'delete', ref: staleRef });
          }
          stepOps.push({ type: 'set', ref: deckRef, data: parentMetadataDoc });
        }

        await commitBatchedFirestoreOps(db, stepOps, FIRESTORE_MAX_BATCH_OPS);
      }
    }
  } else {
    const ops: FirestoreBatchOp[] = [
      ...dirtyChunks.map(
        (item): FirestoreBatchOp => ({
          type: 'set',
          ref: item.ref,
          data: {
            index: item.index,
            cards: item.cards,
            updatedAt: nowTs,
          },
        })
      ),
      ...staleChunkRefs.map((ref): FirestoreBatchOp => ({ type: 'delete', ref })),
      { type: 'set', ref: deckRef, data: parentMetadataDoc },
    ];
    await commitBatchedFirestoreOps(db, ops, FIRESTORE_MAX_BATCH_OPS);
  }

  lastSyncedChunkMap.set(cacheKey, nextChunkCache);
  return {
    cardsUpdatedAt: nowTs,
    storage: 'chunks',
    chunkCount: chunks.length,
  };
};

export interface HydrateDecksParams {
  db: Firestore;
  appId: string;
  userId: string;
  rawCloudDecks: Deck[];
  currentLocalDecks: Deck[];
}

/**
 * Reconstitui baralhos vindos do `onSnapshot`:
 * - Baralhos inline mantêm seus cartões diretamente.
 * - Baralhos em modo `chunks` reaproveitam o estado local em memória quando o
 *   `cardsUpdatedAt` corresponde à nossa própria gravação (zero leituras extras),
 *   e carregam a subcoleção `cardChunks` via `getDocs` na carga inicial ou ao receber
 *   alterações de outro dispositivo.
 */
export const hydrateDecksFromSnapshot = async ({
  db,
  appId,
  userId,
  rawCloudDecks,
  currentLocalDecks,
}: HydrateDecksParams): Promise<Deck[]> => {
  const localById = new Map<string, Deck>();
  for (const localDeck of currentLocalDecks || []) {
    if (localDeck?.id) localById.set(localDeck.id, localDeck);
  }

  return Promise.all(
    rawCloudDecks.map(async (rawDeck) => {
      if (!rawDeck || rawDeck.cardsStorage !== 'chunks') {
        return {
          ...rawDeck,
          cards: Array.isArray(rawDeck?.cards) ? rawDeck.cards : [],
        };
      }

      const cacheKey = makeDeckCacheKey(userId, rawDeck.id);
      const existingLocal = localById.get(rawDeck.id);
      const expectedCount =
        typeof rawDeck.cardsTotalCount === 'number' ? rawDeck.cardsTotalCount : 0;

      const isInFlight = (inFlightDeckCounts.get(cacheKey) || 0) > 0;
      const matchesLocalWrite =
        isInFlight ||
        (typeof rawDeck.cardsUpdatedAt === 'number' &&
          lastSyncedTsMap.get(cacheKey) === rawDeck.cardsUpdatedAt);

      if (
        matchesLocalWrite &&
        existingLocal &&
        Array.isArray(existingLocal.cards) &&
        (isInFlight || expectedCount === 0 || existingLocal.cards.length > 0)
      ) {
        return {
          ...rawDeck,
          cards: existingLocal.cards,
        };
      }

      const chunksCol = collection(
        db,
        'artifacts',
        appId,
        'users',
        userId,
        'decks',
        rawDeck.id,
        'cardChunks'
      );
      const chunksSnap = await getDocs(chunksCol);
      const chunkDocs: { id: string; index: number; cards: Card[] }[] = [];

      chunksSnap.forEach((docSnap) => {
        const data = docSnap.data() as { index?: number; cards?: Card[] };
        const fallbackIdx = parseInt(docSnap.id.replace(/\D/g, ''), 10);
        chunkDocs.push({
          id: docSnap.id,
          index:
            typeof data.index === 'number' && Number.isFinite(data.index)
              ? data.index
              : Number.isFinite(fallbackIdx)
              ? fallbackIdx
              : 0,
          cards: Array.isArray(data.cards) ? data.cards : [],
        });
      });

      chunkDocs.sort((a, b) => a.index - b.index || a.id.localeCompare(b.id));

      const mergedCards: Card[] = [];
      const cacheForDeck = new Map<string, string>();
      for (const ch of chunkDocs) {
        cacheForDeck.set(ch.id, JSON.stringify(ch.cards));
        mergedCards.push(...ch.cards);
      }

      lastSyncedChunkMap.set(cacheKey, cacheForDeck);
      if (typeof rawDeck.cardsUpdatedAt === 'number') {
        lastSyncedTsMap.set(cacheKey, rawDeck.cardsUpdatedAt);
      }

      return {
        ...rawDeck,
        cards: mergedCards,
      };
    })
  );
};

export interface DeleteDeckFromCloudParams {
  db: Firestore;
  appId: string;
  userId: string;
  deckId: string;
}

/**
 * Remove o documento do baralho e todos os seus `cardChunks` em lotes de no máximo 400 operações.
 */
export const deleteDeckFromCloud = async ({
  db,
  appId,
  userId,
  deckId,
}: DeleteDeckFromCloudParams): Promise<void> => {
  const deckRef = doc(db, 'artifacts', appId, 'users', userId, 'decks', deckId);
  const chunksCol = collection(
    db,
    'artifacts',
    appId,
    'users',
    userId,
    'decks',
    deckId,
    'cardChunks'
  );

  const deleteOps: FirestoreBatchOp[] = [];
  try {
    const chunksSnap = await getDocs(chunksCol);
    chunksSnap.forEach((chunkDoc) => {
      deleteOps.push({ type: 'delete', ref: chunkDoc.ref });
    });
  } catch (err) {
    console.error('Erro ao listar cardChunks para exclusão:', err);
  }
  deleteOps.push({ type: 'delete', ref: deckRef });

  await commitBatchedFirestoreOps(db, deleteOps, FIRESTORE_MAX_BATCH_OPS);

  const cacheKey = makeDeckCacheKey(userId, deckId);
  lastSyncedChunkMap.delete(cacheKey);
  lastSyncedTsMap.delete(cacheKey);
  inFlightDeckCounts.delete(cacheKey);
  deckWriteQueues.delete(cacheKey);
};

export const clearDeckCloudCache = (): void => {
  lastSyncedChunkMap.clear();
  lastSyncedTsMap.clear();
  inFlightDeckCounts.clear();
  deckWriteQueues.clear();
};
