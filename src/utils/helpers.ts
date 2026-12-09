import type {
  ActivityMap,
  Card,
  CardStats,
  Deck,
  Folder,
  WeekdayIndex,
  WeeklyNewLimitsMap,
} from '../types';
import {
  checkCardDue,
  getStartOfTodayTimestamp,
  getStartOfTomorrowTimestamp,
  isCardBuried,
} from './fsrs';

export const WEEKDAY_INDICES: readonly WeekdayIndex[] = [0, 1, 2, 3, 4, 5, 6];

export const WEEKDAY_META: readonly {
  index: WeekdayIndex;
  short: string;
  label: string;
}[] = [
  { index: 0, short: 'Dom', label: 'Domingo' },
  { index: 1, short: 'Seg', label: 'Segunda' },
  { index: 2, short: 'Ter', label: 'Terça' },
  { index: 3, short: 'Qua', label: 'Quarta' },
  { index: 4, short: 'Qui', label: 'Quinta' },
  { index: 5, short: 'Sex', label: 'Sexta' },
  { index: 6, short: 'Sáb', label: 'Sábado' },
];

export const sanitizeNonNegativeInt = (value: unknown, fallback = 0): number => {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return Math.floor(num);
};

export const createDefaultWeeklyNewLimits = (baseLimit = 10): WeeklyNewLimitsMap => {
  const safe = sanitizeNonNegativeInt(baseLimit, 10);
  return {
    0: safe,
    1: safe,
    2: safe,
    3: safe,
    4: safe,
    5: safe,
    6: safe,
  };
};

export const normalizeWeeklyNewLimits = (
  raw?: Partial<Record<number | string, unknown>> | null,
  fallback = 10
): WeeklyNewLimitsMap => {
  const base = sanitizeNonNegativeInt(fallback, 10);
  const result = createDefaultWeeklyNewLimits(base);
  if (!raw || typeof raw !== 'object') return result;
  for (const day of WEEKDAY_INDICES) {
    const val = raw[day] ?? raw[String(day)];
    if (val !== undefined && val !== null && val !== '') {
      result[day] = sanitizeNonNegativeInt(val, base);
    }
  }
  return result;
};

export const isDeckWeeklyScheduleActive = (deck?: Deck | null): boolean => {
  if (!deck || !deck.weeklyNewLimits || typeof deck.weeklyNewLimits !== 'object') {
    return false;
  }
  if (deck.weeklyNewLimitsEnabled === false) return false;
  return true;
};

/**
 * Retorna o limite diário configurado para um baralho em uma data específica do calendário.
 * Prioridade:
 * 1) Grade por dia da semana (`weeklyNewLimits`, quando ativa — respeita 0 para folgas).
 * 2) Limite diário fixo do próprio baralho (`dailyNewLimitOverride`, >= 0 — respeita 0).
 * 3) Limite global (`globalDailyNewLimit > 0`).
 * 4) `null` (sem limite).
 */
export const getDeckDailyNewLimitForDate = (
  deck?: Deck | null,
  referenceDate: Date = new Date(),
  globalDailyNewLimit?: number
): { limit: number | null; source: 'weekly' | 'deck' | 'global' | 'none' } => {
  if (!deck) return { limit: null, source: 'none' };

  if (isDeckWeeklyScheduleActive(deck) && deck.weeklyNewLimits) {
    const dayIdx = referenceDate.getDay() as WeekdayIndex;
    const rawMap = deck.weeklyNewLimits as Partial<Record<number | string, unknown>>;
    const rawDayVal = rawMap[dayIdx] ?? rawMap[String(dayIdx)];
    const fallback =
      typeof deck.dailyNewLimitOverride === 'number' && deck.dailyNewLimitOverride >= 0
        ? Math.floor(deck.dailyNewLimitOverride)
        : 0;
    return {
      limit:
        rawDayVal !== undefined && rawDayVal !== null && rawDayVal !== ''
          ? sanitizeNonNegativeInt(rawDayVal, fallback)
          : fallback,
      source: 'weekly',
    };
  }

  if (
    typeof deck.dailyNewLimitOverride === 'number' &&
    Number.isFinite(deck.dailyNewLimitOverride) &&
    deck.dailyNewLimitOverride >= 0
  ) {
    return { limit: Math.floor(deck.dailyNewLimitOverride), source: 'deck' };
  }

  if (
    typeof globalDailyNewLimit === 'number' &&
    Number.isFinite(globalDailyNewLimit) &&
    globalDailyNewLimit > 0
  ) {
    return { limit: Math.floor(globalDailyNewLimit), source: 'global' };
  }

  return { limit: null, source: 'none' };
};

export const cleanupData = (
  map: ActivityMap,
  recs: string[]
): { cleanMap: ActivityMap; cleanRecoveries: string[]; hasChanges: boolean } => {
  let mapChanged = false;
  const newMap: ActivityMap = { ...map };
  const safeRecs = Array.isArray(recs) ? recs : [];
  const newRecSet = new Set<string>(safeRecs);

  for (const date in newMap) {
    if (Array.isArray(newMap[date])) {
      const ids = newMap[date];
      const realIds: string[] = [];
      const idCounts: Record<string, number> = {};
      let hadFakeOrBug = false;

      for (const id of ids) {
        const strId = String(id);
        if (
          strId.startsWith('recovered-') ||
          strId === 'dummy' ||
          strId === 'phantom' ||
          strId === 'ghost'
        ) {
          hadFakeOrBug = true;
          newRecSet.add(date);
        } else {
          idCounts[strId] = (idCounts[strId] || 0) + 1;
          if (idCounts[strId] <= 10) {
            realIds.push(id);
          } else {
            hadFakeOrBug = true;
          }
        }
      }

      if (hadFakeOrBug || realIds.length !== ids.length) {
        newMap[date] = realIds;
        mapChanged = true;
      }
    }
  }

  return {
    cleanMap: newMap,
    cleanRecoveries: Array.from(newRecSet),
    hasChanges: mapChanged || newRecSet.size !== safeRecs.length,
  };
};

export const loadScript = (src: string): Promise<void> =>
  new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    s.src = src;
    s.onload = () => resolve();
    s.onerror = reject;
    document.head.appendChild(s);
  });

export const formatDateKey = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const getTodayStr = (): string => formatDateKey(new Date());

export interface WeekDateRange {
  startMs: number;
  endMs: number;
  startStr: string;
  endStr: string;
}

// Semana corrente alinhada de segunda-feira (00:00:00.000) a domingo (23:59:59.999)
export const getCurrentWeekRange = (referenceDate = new Date()): WeekDateRange => {
  const start = new Date(referenceDate);
  const diffToMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - diffToMonday);
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return {
    startMs: start.getTime(),
    endMs: end.getTime(),
    startStr: formatDateKey(start),
    endStr: formatDateKey(end),
  };
};

export const buildEarliestActivityMap = (
  activityMap?: ActivityMap | null
): Map<string, string> => {
  const earliest = new Map<string, string>();
  if (!activityMap || typeof activityMap !== 'object') return earliest;

  Object.entries(activityMap).forEach(([dateStr, cardIds]) => {
    if (!Array.isArray(cardIds)) return;
    for (const rawId of cardIds) {
      const id = String(rawId);
      const prev = earliest.get(id);
      if (!prev || dateStr < prev) {
        earliest.set(id, dateStr);
      }
    }
  });

  return earliest;
};

export const countTodayNewCards = (
  cards: Card[] | undefined,
  earliestActivityByCardId: Map<string, string>,
  todayStr: string = getTodayStr(),
  todayStartMs: number = getStartOfTodayTimestamp(),
  tomorrowStartMs: number = getStartOfTomorrowTimestamp()
): number => {
  if (!Array.isArray(cards) || cards.length === 0) return 0;

  let count = 0;
  for (const card of cards) {
    if (!card) continue;
    const reviews = card.reviews || 0;
    const state = card.state !== undefined ? card.state : reviews > 0 ? 2 : 0;
    if (reviews <= 0 && state === 0) continue;

    if (typeof card.firstReviewedAt === 'number') {
      if (card.firstReviewedAt >= todayStartMs && card.firstReviewedAt < tomorrowStartMs) {
        count++;
      }
      continue;
    }

    const earliestDate = earliestActivityByCardId.get(card.id);
    if (earliestDate && earliestDate === todayStr) {
      count++;
    }
  }

  return count;
};

/**
 * Coleta todos os `siblingGroupId` que já tiveram ao menos um cartão avaliado hoje,
 * reforçando o bloqueio de cartões invertidos no mesmo dia.
 */
export const getSiblingGroupsStudiedToday = (
  cards: Card[] | undefined,
  todayActivityCardIds?: Set<string>,
  todayStartMs: number = getStartOfTodayTimestamp(),
  tomorrowStartMs: number = getStartOfTomorrowTimestamp()
): Set<string> => {
  const groups = new Set<string>();
  if (!Array.isArray(cards) || cards.length === 0) return groups;

  for (const card of cards) {
    if (!card || !card.siblingGroupId) continue;
    const reviewedViaLast =
      typeof card.last_review === 'number' &&
      card.last_review >= todayStartMs &&
      card.last_review < tomorrowStartMs;
    const reviewedViaFirst =
      typeof card.firstReviewedAt === 'number' &&
      card.firstReviewedAt >= todayStartMs &&
      card.firstReviewedAt < tomorrowStartMs;
    const reviewedViaLog = Boolean(todayActivityCardIds && todayActivityCardIds.has(card.id));

    if (reviewedViaLast || reviewedViaFirst || reviewedViaLog) {
      groups.add(card.siblingGroupId);
    }
  }

  return groups;
};

/**
 * Seleciona cartões novos em ordem sequencial progressiva (`order` -> índice original),
 * evitando colocar dois irmãos (`siblingGroupId`) na mesma cota diária de novos.
 */
export const selectFractionalNewCards = <T extends Card>(
  dueNewCards: T[],
  quota: number | null,
  excludeSiblingGroups?: Set<string>
): T[] => {
  if (!Array.isArray(dueNewCards) || dueNewCards.length === 0) return [];
  if (quota !== null && quota <= 0) return [];

  const indexed = dueNewCards.map((card, origIdx) => ({ card, origIdx }));
  indexed.sort((a, b) => {
    const orderA =
      typeof a.card.order === 'number' && Number.isFinite(a.card.order)
        ? a.card.order
        : a.origIdx + 1;
    const orderB =
      typeof b.card.order === 'number' && Number.isFinite(b.card.order)
        ? b.card.order
        : b.origIdx + 1;
    if (orderA !== orderB) return orderA - orderB;
    return a.origIdx - b.origIdx;
  });

  const selected: T[] = [];
  const seenSiblingGroups = new Set<string>(excludeSiblingGroups || []);

  for (const { card } of indexed) {
    if (quota !== null && selected.length >= quota) break;
    if (card.siblingGroupId) {
      if (seenSiblingGroups.has(card.siblingGroupId)) continue;
      seenSiblingGroups.add(card.siblingGroupId);
    }
    selected.push(card);
  }

  return selected;
};

export interface FractionalQuotaContext {
  folders: Folder[];
  allDecks: Deck[];
  earliestActivityByCardId: Map<string, string>;
  todayActivityCardIds?: Set<string>;
  globalDailyNewLimit?: number;
  globalNewDoneToday?: number;
  todayStr?: string;
  todayStartMs?: number;
  tomorrowStartMs?: number;
  referenceDate?: Date;
  weekRange?: WeekDateRange;
}

export interface DeckFractionalStats {
  rawStats: CardStats;
  effectiveStats: CardStats;
  waitingNewCount: number;
  buriedNewCount: number;
  releasedNewIds: Set<string>;
  newDoneToday: number;
  newCardsStudiedToday: number;
  dailyNewCap: number | null;
  remainingNewQuota: number | null;
  limitSource: 'weekly' | 'deck' | 'global' | 'none';
  isUsingWeeklySchedule: boolean;
}

export const isCardLockedInWaitingQueue = (
  card: Card | null | undefined,
  fractional: Pick<
    DeckFractionalStats,
    'releasedNewIds' | 'waitingNewCount' | 'dailyNewCap'
  >
): boolean => {
  if (!card || card.isSuspended) return false;
  const reviews = card.reviews || 0;
  const state = card.state !== undefined ? card.state : reviews > 0 ? 2 : 0;
  const isUnstartedNew = state === 0 || reviews === 0;
  if (!isUnstartedNew) return false;
  if (isCardBuried(card)) return true;
  if (fractional.waitingNewCount > 0 || fractional.dailyNewCap !== null) {
    return !fractional.releasedNewIds.has(card.id);
  }
  return false;
};

export interface PartitionedDeckCards {
  /** Cartões liberados/ativos até hoje: todos já iniciados + novos liberados hoje dentro da cota */
  activeCards: Card[];
  /** Cartões inéditos bloqueados na fila de espera futura (próximos dias / irmãos enterrados hoje) */
  waitingCards: Card[];
  /** Cartões suspensos manualmente */
  suspendedCards: Card[];
}

/**
 * Separa os cartões de um baralho em:
 * - `activeCards`: todos os cartões já iniciados (`reviews > 0 && state !== 0`) somados apenas aos
 *   cartões novos efetivamente liberados para hoje dentro da cota diária/semanal do baralho.
 * - `waitingCards`: cartões inéditos ainda bloqueados na fila de espera futura (ou enterrados hoje).
 * - `suspendedCards`: cartões suspensos.
 */
export const partitionDeckCardsByRelease = (
  deck: Deck | null | undefined,
  fractional?: Pick<
    DeckFractionalStats,
    'releasedNewIds' | 'waitingNewCount' | 'dailyNewCap'
  > | null
): PartitionedDeckCards => {
  const activeCards: Card[] = [];
  const waitingCards: Card[] = [];
  const suspendedCards: Card[] = [];

  for (const card of deck?.cards || []) {
    if (!card) continue;
    if (card.isSuspended) {
      suspendedCards.push(card);
      continue;
    }

    const reviews = card.reviews || 0;
    const state = card.state !== undefined ? card.state : reviews > 0 ? 2 : 0;
    const isUnstartedNew = state === 0 || reviews === 0;

    if (!isUnstartedNew) {
      activeCards.push(card);
      continue;
    }

    if (fractional) {
      if (isCardLockedInWaitingQueue(card, fractional)) {
        waitingCards.push(card);
      } else {
        activeCards.push(card);
      }
    } else if (isCardBuried(card)) {
      waitingCards.push(card);
    } else {
      activeCards.push(card);
    }
  }

  return { activeCards, waitingCards, suspendedCards };
};

/**
 * Retorna exclusivamente os cartões liberados/ativos até hoje de um baralho,
 * desconsiderando cartões suspensos e a fila de espera futura.
 */
export const getReleasedActiveCards = (
  deck: Deck | null | undefined,
  fractional?: Pick<
    DeckFractionalStats,
    'releasedNewIds' | 'waitingNewCount' | 'dailyNewCap'
  > | null
): Card[] => partitionDeckCardsByRelease(deck, fractional).activeCards;

/**
 * Soma total de cartões liberados/ativos (novos liberados hoje + aprendendo + revisar + dominados)
 * a partir de um `CardStats` efetivo.
 */
export const getActiveCardsTotalFromStats = (stats: CardStats): number =>
  stats.new + stats.learning + stats.review + stats.learned;

/**
 * Calcula a porcentagem de domínio (0–100) exclusivamente sobre os cartões liberados até hoje.
 */
export const calculateActiveMasteryPct = (
  learnedCount: number,
  activeTotalCount: number
): number => {
  if (activeTotalCount <= 0) return 0;
  return Math.min(
    100,
    Math.max(0, Math.round((learnedCount / activeTotalCount) * 100))
  );
};

/**
 * Agrega as estatísticas efetivas (ignorando cartões bloqueados na fila de espera futura)
 * para um conjunto de baralhos.
 */
export const aggregateActiveCardStats = (
  decks: readonly Deck[],
  getDeckStats?: (deck: Deck) => DeckFractionalStats,
  remainingNewQuota: number | null = null
): CardStats => {
  const summed = decks.reduce<CardStats>(
    (acc, deck) => {
      const eff = getDeckStats
        ? getDeckStats(deck).effectiveStats
        : getCardStats(deck.cards);
      acc.new += eff.new;
      acc.learning += eff.learning;
      acc.review += eff.review;
      acc.learned += eff.learned;
      acc.suspended = (acc.suspended || 0) + (eff.suspended || 0);
      return acc;
    },
    { new: 0, learning: 0, review: 0, learned: 0, suspended: 0 }
  );
  return applyDailyNewLimit(summed, remainingNewQuota);
};

export const getDeckFractionalStats = (
  deck: Deck | null | undefined,
  ctx: FractionalQuotaContext
): DeckFractionalStats => {
  const emptyStats: CardStats = {
    new: 0,
    learning: 0,
    review: 0,
    learned: 0,
    suspended: 0,
  };
  if (!deck) {
    return {
      rawStats: emptyStats,
      effectiveStats: emptyStats,
      waitingNewCount: 0,
      buriedNewCount: 0,
      releasedNewIds: new Set<string>(),
      newDoneToday: 0,
      newCardsStudiedToday: 0,
      dailyNewCap: null,
      remainingNewQuota: null,
      limitSource: 'none',
      isUsingWeeklySchedule: false,
    };
  }

  const referenceDate = ctx.referenceDate ?? new Date();
  const todayStr = ctx.todayStr ?? formatDateKey(referenceDate);
  const todayStartMs = ctx.todayStartMs ?? getStartOfTodayTimestamp(referenceDate);
  const tomorrowStartMs =
    ctx.tomorrowStartMs ?? getStartOfTomorrowTimestamp(referenceDate);
  const cards = deck.cards || [];
  const rawStats = getCardStats(cards);

  // Conta estritamente os cartões novos deste baralho iniciados HOJE (zero acúmulo de dias anteriores)
  const newCardsStudiedToday = countTodayNewCards(
    cards,
    ctx.earliestActivityByCardId,
    todayStr,
    todayStartMs,
    tomorrowStartMs
  );

  // Limite de hoje: grade semanal > limite próprio do baralho > limite global > ilimitado
  const { limit: dailyNewCap, source: limitSource } = getDeckDailyNewLimitForDate(
    deck,
    referenceDate,
    ctx.globalDailyNewLimit
  );

  // Cota restante exata: Math.max(0, limiteDeHoje - newCardsStudiedToday)
  let remainingNewQuota: number | null = null;
  if (dailyNewCap !== null) {
    if (limitSource === 'global') {
      const globalDone = ctx.globalNewDoneToday ?? newCardsStudiedToday;
      remainingNewQuota = Math.max(0, dailyNewCap - globalDone);
    } else {
      remainingNewQuota = Math.max(0, dailyNewCap - newCardsStudiedToday);
    }
  }

  const siblingGroupsStudiedToday = getSiblingGroupsStudiedToday(
    cards,
    ctx.todayActivityCardIds,
    todayStartMs,
    tomorrowStartMs
  );

  const dueNewCards: Card[] = [];
  let totalUnstartedNewCount = 0;
  let buriedNewCount = 0;

  for (const c of cards) {
    if (!c || c.isSuspended) continue;
    const reviews = c.reviews || 0;
    const state = c.state !== undefined ? c.state : reviews > 0 ? 2 : 0;
    const isUnstartedNew = state === 0 || reviews === 0;
    if (!isUnstartedNew) continue;

    totalUnstartedNewCount++;
    const buriedOrSiblingDoneToday =
      isCardBuried(c) ||
      Boolean(c.siblingGroupId && siblingGroupsStudiedToday.has(c.siblingGroupId));

    if (buriedOrSiblingDoneToday) {
      buriedNewCount++;
      continue;
    }

    if (checkCardDue(c)) {
      dueNewCards.push(c);
    }
  }

  // Seleciona os próximos cartões inéditos em ordem sequencial, sem irmãos no mesmo dia.
  // Irmãos enterrados não consomem cota: a vaga vai automaticamente para o próximo termo inédito.
  const releasedNewCards = selectFractionalNewCards(
    dueNewCards,
    remainingNewQuota,
    siblingGroupsStudiedToday
  );
  const releasedNewIds = new Set(releasedNewCards.map((c) => c.id));
  const releasedCount = releasedNewCards.length;
  const waitingNewCount = Math.max(0, totalUnstartedNewCount - releasedCount);

  return {
    rawStats,
    effectiveStats: {
      ...rawStats,
      new: releasedCount,
    },
    waitingNewCount,
    buriedNewCount,
    releasedNewIds,
    newDoneToday: newCardsStudiedToday,
    newCardsStudiedToday,
    dailyNewCap,
    remainingNewQuota,
    limitSource,
    isUsingWeeklySchedule: limitSource === 'weekly',
  };
};

export const countWeeklyNewCards = (
  cards: Card[] | undefined,
  earliestActivityByCardId: Map<string, string>,
  weekRange: WeekDateRange = getCurrentWeekRange()
): number => {
  if (!Array.isArray(cards) || cards.length === 0) return 0;

  let count = 0;
  for (const card of cards) {
    if (!card) continue;
    const reviews = card.reviews || 0;
    const state = card.state !== undefined ? card.state : reviews > 0 ? 2 : 0;
    if (reviews <= 0 && state === 0) continue;

    if (typeof card.firstReviewedAt === 'number') {
      if (
        card.firstReviewedAt >= weekRange.startMs &&
        card.firstReviewedAt <= weekRange.endMs
      ) {
        count++;
      }
      continue;
    }

    // Fallback retrocompatível para cartões estudados antes da introdução de firstReviewedAt
    const earliestDate = earliestActivityByCardId.get(card.id);
    if (
      earliestDate &&
      earliestDate >= weekRange.startStr &&
      earliestDate <= weekRange.endStr
    ) {
      count++;
    }
  }

  return count;
};

export const getGreeting = (): string => {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
};

export const parseTagsString = (str?: string): string[] => {
  if (!str || typeof str !== 'string') return [];
  return Array.from(
    new Set(
      str
        .split(/[\s,;]+/)
        .map((t) => t.replace(/^#+/, '').trim().toLowerCase())
        .filter(Boolean)
    )
  );
};

export const getAllGlobalTags = (sourceDecks: Deck[] = []): string[] => {
  const tagSet = new Set<string>();
  sourceDecks.forEach((d) => {
    if (d.isIgnored) return;
    (d.cards || []).forEach((c) => {
      (c.tags || []).forEach((t) => tagSet.add(t));
    });
  });
  return Array.from(tagSet).sort();
};

export const getCardStats = (cards?: Card[]): CardStats => {
  return (cards || []).reduce<CardStats>(
    (acc, card) => {
      if (card.isSuspended) {
        acc.suspended = (acc.suspended || 0) + 1;
        return acc;
      }
      const state = card.state !== undefined ? card.state : card.reviews > 0 ? 2 : 0;
      const r = card.reviews || 0;
      const isDue = checkCardDue(card);

      if (state === 0 || r === 0) {
        if (isDue) acc.new++;
      } else if (state === 1 || state === 3 || card.interval < 1) {
        if (!isCardBuried(card)) acc.learning++;
      } else {
        if (isDue) acc.review++;
        else acc.learned++;
      }
      return acc;
    },
    { new: 0, learning: 0, review: 0, learned: 0, suspended: 0 }
  );
};

export const applyDailyNewLimit = (
  stats: CardStats,
  remainingNewQuota: number | null
): CardStats => {
  if (remainingNewQuota === null) return stats;
  return {
    ...stats,
    new: Math.min(stats.new, Math.max(0, remainingNewQuota)),
  };
};

export const calculateTotalDue = (stats: CardStats): number =>
  stats.new + stats.learning + stats.review;

/**
 * Embaralhamento imparcial Fisher-Yates (não muta o array original).
 * Usado para a ordem de apresentação da sessão, mantendo a liberação diária (HSK) estritamente sequencial.
 */
export const shuffleFisherYates = <T>(
  items: readonly T[],
  rng: () => number = Math.random
): T[] => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
};

/**
 * Reinsere um cartão errado ("Errei") em uma posição variada mais à frente na fila
 * sem reordenar os demais cartões restantes da sessão.
 */
export const insertMissedCardAhead = <T>(
  queue: readonly T[],
  currentIndex: number,
  missedCard: T,
  rng: () => number = Math.random
): T[] => {
  const result = [...queue];
  const remainingAfterCurrent = Math.max(0, result.length - (currentIndex + 1));

  if (remainingAfterCurrent <= 1) {
    result.push(missedCard);
    return result;
  }

  // Garante pelo menos 1 cartão de distância (minIndex = currentIndex + 2)
  // e distribui aleatoriamente nas próximas posições (até 12 cartões à frente ou o fim da fila)
  const minIndex = Math.min(result.length, currentIndex + 2);
  const maxIndex = Math.min(
    result.length,
    currentIndex + Math.max(4, Math.min(12, remainingAfterCurrent + 1))
  );
  const span = Math.max(0, maxIndex - minIndex);
  const targetIndex = minIndex + Math.floor(rng() * (span + 1));
  result.splice(targetIndex, 0, missedCard);
  return result;
};