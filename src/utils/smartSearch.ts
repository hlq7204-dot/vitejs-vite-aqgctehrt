/**
 * Motor de busca flexível e multilíngue:
 * - Ignora acentos, cedilha, marcas de tom Pinyin e maiúsculas/minúsculas
 * - Aceita palavras em qualquer ordem ("bancarios conhecimentos", "mercado atual")
 * - Tolera pequenos erros de digitação e transposições ("portuges", "infromatica")
 * - Permite buscas sem espaço para termos compostos ("nihao" -> "nǐ hǎo")
 */

export function normalizeSearchText(input?: string | null): string {
  if (!input) return '';
  return String(input)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeSearchQuery(query: string): string[] {
  const cleaned = normalizeSearchText(query.replace(/#/g, ' '));
  if (!cleaned) return [];
  return cleaned.split(' ').filter(Boolean);
}

/**
 * Distância de Damerau-Levenshtein com corte antecipado (trata inversão de letras
 * adjacentes como "infromatica" -> "informatica" como apenas 1 edição).
 */
export function boundedDamerauLevenshtein(
  a: string,
  b: string,
  maxDist: number
): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > maxDist) return maxDist + 1;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(maxDist + 1)
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    let rowMin = maxDist + 1;
    const startJ = Math.max(1, i - maxDist);
    const endJ = Math.min(n, i + maxDist);

    for (let j = startJ; j <= endJ; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );

      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }

      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }

    if (rowMin > maxDist) return maxDist + 1;
  }

  return dp[m][n];
}

function flattenFields(
  fields: (string | string[] | undefined | null)[]
): string[] {
  const out: string[] = [];
  for (const f of fields) {
    if (!f) continue;
    if (Array.isArray(f)) {
      for (const item of f) {
        if (item) out.push(item);
      }
    } else {
      out.push(f);
    }
  }
  return out;
}

/**
 * Pontua quão bem `query` corresponde a um conjunto de campos pesquisáveis.
 * Retorna `0` se não houver correspondência; valores maiores indicam maior relevância.
 */
export function scoreSmartSearch(
  query: string,
  fields: (string | string[] | undefined | null)[]
): number {
  const tokens = tokenizeSearchQuery(query);
  if (tokens.length === 0) return 1;

  const normalizedParts = flattenFields(fields)
    .map((f) => normalizeSearchText(f))
    .filter(Boolean);

  if (normalizedParts.length === 0) return 0;

  const haystack = normalizedParts.join(' ');
  const compactHaystack = haystack.replace(/\s+/g, '');
  const words = haystack.split(' ').filter(Boolean);
  const fullNormQuery = tokens.join(' ');
  const compactQuery = tokens.join('');

  let score = 0;

  // Bônus se a consulta inteira bater na ordem ou no início do 1º campo (nome/título)
  if (normalizedParts[0].startsWith(fullNormQuery)) {
    score += 90;
  } else if (haystack.includes(fullNormQuery)) {
    score += 55;
  } else if (compactQuery.length >= 3 && compactHaystack.includes(compactQuery)) {
    score += 40;
  }

  // Todos os termos precisam bater em algum ponto (em qualquer ordem)
  for (const tok of tokens) {
    let bestTokenScore = 0;

    for (const w of words) {
      if (w === tok) {
        bestTokenScore = Math.max(bestTokenScore, 40);
        break;
      }
      if (w.startsWith(tok)) {
        bestTokenScore = Math.max(bestTokenScore, 30);
      }
    }

    if (bestTokenScore === 0 && haystack.includes(tok)) {
      bestTokenScore = 22;
    }

    if (
      bestTokenScore === 0 &&
      tok.length >= 3 &&
      compactHaystack.includes(tok)
    ) {
      bestTokenScore = 18;
    }

    // Tolerância a pequenos erros de digitação (tokens >= 4 chars não-numéricos)
    if (bestTokenScore === 0 && tok.length >= 4 && !/^\d+$/.test(tok)) {
      const maxDist = tok.length >= 7 ? 2 : 1;
      for (const w of words) {
        if (w.length < 3) continue;
        // Compara contra a palavra inteira
        const distFull = boundedDamerauLevenshtein(tok, w, maxDist);
        if (distFull <= maxDist) {
          bestTokenScore = Math.max(
            bestTokenScore,
            distFull === 1 ? 14 : 10
          );
          break;
        }
        // Compara contra prefixo aproximado (ex.: "portuges" -> "portugues", "conhecim" -> "conhecimentos")
        if (w.length > tok.length) {
          const prefixSlice = w.slice(0, tok.length + 1);
          const distPrefix = boundedDamerauLevenshtein(tok, prefixSlice, 1);
          const distExactLenPrefix = boundedDamerauLevenshtein(
            tok,
            w.slice(0, tok.length),
            1
          );
          if (Math.min(distPrefix, distExactLenPrefix) <= 1) {
            bestTokenScore = Math.max(bestTokenScore, 12);
            break;
          }
        }
      }
    }

    if (bestTokenScore === 0) return 0;
    score += bestTokenScore;
  }

  return score;
}

export function matchesSmartSearch(
  query: string,
  fields: (string | string[] | undefined | null)[]
): boolean {
  return scoreSmartSearch(query, fields) > 0;
}
