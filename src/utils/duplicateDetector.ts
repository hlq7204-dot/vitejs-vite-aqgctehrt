import type { Card, Deck } from '../types';

export interface IndexedCardEntry {
  card: Card;
  deckId: string;
  deckName: string;
  exactKey: string;
  fuzzyKey: string;
  numbersKey: string;
  hasNumbers: boolean;
  tokens: Set<string>;
  bigrams: Map<string, number>;
  bigramTotal: number;
  frontPreview: string;
  backPreview: string;
}

export interface DuplicateMatch {
  card: Card;
  deckId: string;
  deckName: string;
  scope: 'same-deck' | 'other-deck';
  matchType: 'exact' | 'similar';
  similarityPct: number;
  frontPreview: string;
  backPreview: string;
}

const CJK_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/;
const CJK_GLOBAL_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g;

const HTML_ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
};

/**
 * Extrai texto limpo e legível de um conteúdo HTML vindo do RichTextEditor.
 */
export function extractComparableText(html?: string | null): string {
  if (!html) return '';
  let text = String(html)
    .replace(/<\s*(?:br|\/div|\/p|\/li|\/h[1-6])\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '');

  text = text
    .replace(/&(nbsp|amp|lt|gt|quot|apos|#39);/gi, (m) => {
      const lower = m.toLowerCase();
      return HTML_ENTITIES[lower] ?? ' ';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });

  return text.replace(/\s+/g, ' ').trim();
}

export function normalizeExactKey(cleanText: string): string {
  if (!cleanText) return '';
  return cleanText
    .normalize('NFC')
    .toLowerCase()
    .replace(/^[.,;:!?¡¿"'“”‘’()[\]{}\-–—。，、；：！？「」『』（）【】《》…\s]+/, '')
    .replace(/[.,;:!?¡¿"'“”‘’()[\]{}\-–—。，、；：！？「」『』（）【】《》…\s]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeFuzzyKey(cleanText: string): string {
  if (!cleanText) return '';
  return cleanText
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractDistinctNumbersKey(cleanText: string): {
  key: string;
  hasNumbers: boolean;
} {
  if (!cleanText) return { key: '', hasNumbers: false };
  const lower = cleanText.toLowerCase();
  const found: string[] = [];

  // Números arábicos (ex: Art. 5, 15 dias, 2024, 3.5)
  const arabicMatches = lower.match(/\d+(?:[.,]\d+)?/g);
  if (arabicMatches) {
    arabicMatches.forEach((n) => found.push(n.replace(',', '.')));
  }

  // Algarismos romanos explícitos (incisos/capítulos de lei seca: II..XX, ou após inciso/capítulo)
  const explicitRoman = lower.match(
    /(?:inciso\s+|al[ií]nea\s+|cap[ií]tulo\s+)([ivxlcdm]{1,7})\b|\b(ii|iii|iv|vi|vii|viii|ix|xi|xii|xiii|xiv|xv|xvi|xvii|xviii|xix|xx|xxi|xxx|xl|l)\b/g
  );
  if (explicitRoman) {
    explicitRoman.forEach((r) => found.push(r.trim()));
  }

  if (found.length === 0) return { key: '', hasNumbers: false };
  return { key: found.join('|'), hasNumbers: true };
}

function buildTokenSet(fuzzyKey: string): Set<string> {
  const set = new Set<string>();
  if (!fuzzyKey) return set;

  // Caracteres CJK individuais
  const cjkChars = fuzzyKey.match(CJK_GLOBAL_REGEX);
  if (cjkChars) {
    for (const ch of cjkChars) set.add(ch);
  }

  // Palavras alfanuméricas
  const words = fuzzyKey
    .replace(CJK_GLOBAL_REGEX, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 0);
  for (const w of words) {
    if (w.length >= 2 || /\d/.test(w)) {
      set.add(w);
    }
  }

  return set;
}

function buildBigramMultiset(fuzzyKey: string): {
  map: Map<string, number>;
  total: number;
} {
  const compact = fuzzyKey.replace(/\s+/g, ' ').trim();
  const map = new Map<string, number>();
  if (compact.length < 2) {
    if (compact.length === 1) {
      map.set(compact, 1);
      return { map, total: 1 };
    }
    return { map, total: 0 };
  }
  let total = 0;
  for (let i = 0; i < compact.length - 1; i++) {
    const bg = compact.slice(i, i + 2);
    map.set(bg, (map.get(bg) || 0) + 1);
    total++;
  }
  return { map, total };
}

function computeDiceSimilarity(
  aMap: Map<string, number>,
  aTotal: number,
  bMap: Map<string, number>,
  bTotal: number
): number {
  if (aTotal === 0 || bTotal === 0) return 0;
  const [smaller, larger] = aMap.size <= bMap.size ? [aMap, bMap] : [bMap, aMap];
  let intersection = 0;
  for (const [bg, countA] of smaller.entries()) {
    const countB = larger.get(bg);
    if (countB) {
      intersection += Math.min(countA, countB);
    }
  }
  return (2 * intersection) / (aTotal + bTotal);
}

function computeJaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  if (a.size === 0 || b.size === 0) return 0;
  const [smaller, larger] = a.size <= b.size ? [a, b] : [b, a];
  let inter = 0;
  for (const tok of smaller) {
    if (larger.has(tok)) inter++;
  }
  const union = a.size + b.size - inter;
  return union > 0 ? inter / union : 0;
}

function summarizeCardBack(card: Card): string {
  const backClean = extractComparableText(card.back);
  if (backClean) return backClean;
  if (card.type === 'choice' && Array.isArray(card.options)) {
    const rightIdx = card.correctOption ?? 0;
    const opt = card.options[rightIdx];
    if (opt) return `Gabarito: ${opt}`;
  }
  if (card.type === 'tf') {
    return card.isTrue !== false ? 'Gabarito: Verdadeiro' : 'Gabarito: Falso';
  }
  if (card.type === 'typing' && card.typeAnswer) {
    return `Gabarito: ${card.typeAnswer}`;
  }
  return 'Sem verso textual';
}

/**
 * Constrói índice em memória de todos os cartões dos baralhos informados.
 * Ideal para uso em useMemo([allDecks]).
 */
export function buildDuplicateCardIndex(decks: Deck[] = []): IndexedCardEntry[] {
  const index: IndexedCardEntry[] = [];
  for (const deck of decks) {
    if (!deck || !Array.isArray(deck.cards)) continue;
    for (const card of deck.cards) {
      if (!card || !card.front) continue;
      const frontClean = extractComparableText(card.front);
      if (!frontClean) continue;
      const exactKey = normalizeExactKey(frontClean);
      const fuzzyKey = normalizeFuzzyKey(frontClean);
      if (!exactKey && !fuzzyKey) continue;

      const { key: numbersKey, hasNumbers } = extractDistinctNumbersKey(frontClean);
      const tokens = buildTokenSet(fuzzyKey);
      const { map: bigrams, total: bigramTotal } = buildBigramMultiset(fuzzyKey);

      index.push({
        card,
        deckId: deck.id,
        deckName: deck.name || 'Baralho',
        exactKey,
        fuzzyKey,
        numbersKey,
        hasNumbers,
        tokens,
        bigrams,
        bigramTotal,
        frontPreview:
          frontClean.length > 90 ? `${frontClean.slice(0, 88)}…` : frontClean,
        backPreview: (() => {
          const b = summarizeCardBack(card);
          return b.length > 75 ? `${b.slice(0, 73)}…` : b;
        })(),
      });
    }
  }
  return index;
}

export interface FindDuplicatesOptions {
  frontHtml: string;
  activeDeckId?: string | null;
  excludeCardId?: string | null;
  index: IndexedCardEntry[];
  maxResults?: number;
  similarityThreshold?: number;
}

/**
 * Busca duplicatas exatas ou cartões muito parecidos, priorizando o baralho atual
 * e sinalizando correspondências em outros baralhos da biblioteca.
 */
export function findSimilarCards({
  frontHtml,
  activeDeckId = null,
  excludeCardId = null,
  index,
  maxResults = 4,
  similarityThreshold = 0.78,
}: FindDuplicatesOptions): DuplicateMatch[] {
  const cleanQuery = extractComparableText(frontHtml);
  if (!cleanQuery) return [];

  const queryHasCjk = CJK_REGEX.test(cleanQuery);
  const queryExact = normalizeExactKey(cleanQuery);
  const queryFuzzy = normalizeFuzzyKey(cleanQuery);

  // Evita disparos prematuros em 1-2 letras latinas soltas (mas permite 1+ caractere em Mandarim/Japonês)
  if (!queryHasCjk && queryFuzzy.length < 3) return [];
  if (queryHasCjk && queryExact.length < 1) return [];

  const { key: queryNumbersKey, hasNumbers: queryHasNumbers } =
    extractDistinctNumbersKey(cleanQuery);
  const queryTokens = buildTokenSet(queryFuzzy);
  const { map: queryBigrams, total: queryBigramTotal } =
    buildBigramMultiset(queryFuzzy);

  const matches: DuplicateMatch[] = [];

  for (const entry of index) {
    if (excludeCardId && entry.card.id === excludeCardId) continue;

    const scope: 'same-deck' | 'other-deck' =
      activeDeckId && entry.deckId === activeDeckId ? 'same-deck' : 'other-deck';

    // 1. Igualdade exata (case/espaços/HTML ignorados, preservando números e tons)
    if (entry.exactKey === queryExact) {
      matches.push({
        card: entry.card,
        deckId: entry.deckId,
        deckName: entry.deckName,
        scope,
        matchType: 'exact',
        similarityPct: 100,
        frontPreview: entry.frontPreview,
        backPreview: entry.backPreview,
      });
      continue;
    }

    // Para outros baralhos da biblioteca, exige correspondência mais forte (>= 0.85) para não gerar ruído
    const effectiveMinScore =
      scope === 'same-deck'
        ? similarityThreshold
        : Math.max(similarityThreshold, 0.85);

    // Filtro rápido por razão de tamanho antes de calcular interseção
    const maxLen = Math.max(queryFuzzy.length, entry.fuzzyKey.length);
    const minLen = Math.min(queryFuzzy.length, entry.fuzzyKey.length);
    if (maxLen > 0 && minLen / maxLen < 0.52) continue;

    const numbersDiffer =
      queryHasNumbers &&
      entry.hasNumbers &&
      queryNumbersKey !== entry.numbersKey;

    let score = 0;
    if (!numbersDiffer && queryFuzzy.length >= 3 && entry.fuzzyKey === queryFuzzy) {
      // Igual após remoção de acentos/pontuação (ex: "Constituição" vs "constituicao?")
      score = 0.96;
    } else {
      const dice = computeDiceSimilarity(
        queryBigrams,
        queryBigramTotal,
        entry.bigrams,
        entry.bigramTotal
      );
      const jaccard = computeJaccardSimilarity(queryTokens, entry.tokens);
      score = queryHasCjk
        ? 0.45 * dice + 0.55 * jaccard
        : 0.62 * dice + 0.38 * jaccard;
    }

    // Trava anti-falso-positivo para artigos de lei, incisos e prazos com números distintos
    if (numbersDiffer) {
      score -= 0.18;
    }

    if (score >= effectiveMinScore) {
      matches.push({
        card: entry.card,
        deckId: entry.deckId,
        deckName: entry.deckName,
        scope,
        matchType: 'similar',
        similarityPct: Math.min(99, Math.max(1, Math.round(score * 100))),
        frontPreview: entry.frontPreview,
        backPreview: entry.backPreview,
      });
    }
  }

  // Prioriza: 1) mesmo baralho em destaque, 2) exato antes de parecido, 3) maior % de similaridade
  matches.sort((a, b) => {
    if (a.scope !== b.scope) return a.scope === 'same-deck' ? -1 : 1;
    if (a.matchType !== b.matchType) return a.matchType === 'exact' ? -1 : 1;
    return b.similarityPct - a.similarityPct;
  });

  return matches.slice(0, maxResults);
}
