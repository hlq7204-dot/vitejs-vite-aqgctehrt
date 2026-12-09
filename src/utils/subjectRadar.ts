import type { ActivityMap, Card, Deck, Folder } from '../types';
import {
  clamp,
  forgetting_curve,
  getCardRatingBreakdown,
  isCardLeech,
} from './fsrs';
import {
  getCardStats,
  getReleasedActiveCards,
  type DeckFractionalStats,
} from './helpers';

export type SubjectStatusTier =
  | 'critical'
  | 'attention'
  | 'evolving'
  | 'strong'
  | 'empty';

export interface RadarScopeOption {
  id: string; // 'overview' ou folder.id
  label: string;
  icon?: string;
  hasSubfolders: boolean;
  subjectCount: number;
  totalCards: number;
}

export interface SubjectRadarItem {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  kind: 'folder' | 'deck' | 'virtual-group';
  targetId: string | null;
  hasNestedSubfolders: boolean;
  deckIds: string[];
  deckCount: number;
  totalCards: number;
  studiedCards: number;
  newCards: number;
  matureCards: number;
  coveragePct: number;
  maturePct: number;
  trueRetentionPct: number | null;
  retrievabilityPct: number | null;
  effectiveRetentionPct: number | null;
  dueCount: number;
  urgentDueCount: number;
  leechCount: number;
  avgDifficulty: number | null;
  periodReviews: number;
  bottleneckScore: number;
  status: SubjectStatusTier;
  diagnosticText: string;
}

export interface SubjectRadarReport {
  scopes: RadarScopeOption[];
  activeScopeId: string;
  activeScopeLabel: string;
  comparisonUnitLabel: 'coleções' | 'subcoleções' | 'baralhos';
  subjects: SubjectRadarItem[];
  topBottleneck: SubjectRadarItem | null;
  targetRetentionPct: number;
}

function collectNestedDecks(
  rootFolderId: string,
  folders: Folder[],
  activeDecks: Deck[]
): Deck[] {
  const visited = new Set<string>();
  const result: Deck[] = [];

  const walk = (fid: string) => {
    if (visited.has(fid)) return;
    visited.add(fid);
    for (const d of activeDecks) {
      if (d.parentId === fid) result.push(d);
    }
    for (const sub of folders) {
      if (sub.parentId === fid) walk(sub.id);
    }
  };

  walk(rootFolderId);
  return result;
}

function computePeriodDatesSet(
  activityMap: ActivityMap,
  reportPeriod: string
): Set<string> | null {
  if (reportPeriod === 'all') return null;
  const daysCount = reportPeriod === 'week' ? 7 : 30;
  const set = new Set<string>();
  const today = new Date();
  for (let i = 0; i < daysCount; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dy = String(d.getDate()).padStart(2, '0');
    const str = `${y}-${m}-${dy}`;
    if (activityMap[str]) set.add(str);
  }
  return set;
}

function evaluateSubjectMetrics(params: {
  id: string;
  name: string;
  icon?: string;
  color?: string;
  kind: 'folder' | 'deck' | 'virtual-group';
  targetId: string | null;
  hasNestedSubfolders: boolean;
  decks: Deck[];
  activityMap: ActivityMap;
  periodDates: Set<string> | null;
  periodStartMs: number;
  desiredRetention: number;
  getDeckStats?: (deck: Deck) => DeckFractionalStats;
}): SubjectRadarItem {
  const {
    id,
    name,
    icon,
    color,
    kind,
    targetId,
    hasNestedSubfolders,
    decks,
    activityMap,
    periodDates,
    periodStartMs,
    desiredRetention,
    getDeckStats,
  } = params;

  const deckIds = decks.map((d) => d.id);
  const allRawCards: Card[] = decks.flatMap((d) => d.cards || []);
  const activeCards: Card[] = decks.flatMap((d) =>
    getReleasedActiveCards(d, getDeckStats ? getDeckStats(d) : null)
  );
  const cardIdSet = new Set(allRawCards.map((c) => c.id));

  const totalCards = activeCards.length;
  const stats = getCardStats(activeCards);
  const dueCount = stats.new + stats.learning + stats.review;
  const urgentDueCount = stats.learning + stats.review;

  let studiedCards = 0;
  let matureCards = 0;
  let leechCount = 0;
  let totalR = 0;
  let revStateCount = 0;
  let diffSum = 0;
  let diffCount = 0;

  let periodAgain = 0;
  let periodPass = 0;
  let allTimeAgain = 0;
  let allTimePass = 0;

  const now = Date.now();

  for (const c of activeCards) {
    const state = c.state !== undefined ? c.state : c.reviews > 0 ? 2 : 0;
    const isStudied = state !== 0 && (c.reviews || 0) > 0;
    if (isStudied) studiedCards++;

    if (isCardLeech(c)) leechCount++;

    if (c.difficulty !== undefined && (c.reviews || 0) > 0) {
      diffSum += Number(c.difficulty);
      diffCount++;
    }

    if (state === 2 && c.stability) {
      revStateCount++;
      const elapsed = Math.max((now - (c.last_review || now)) / 86400000, 0);
      totalR += forgetting_curve(elapsed, c.stability);
      if ((c.interval || 0) >= 21) matureCards++;
    }

    if ((c.reviews || 0) > 0) {
      const br = getCardRatingBreakdown(c);
      const pass = br.hard + br.good + br.easy;
      allTimeAgain += br.again;
      allTimePass += pass;

      if (!c.last_review || c.last_review >= periodStartMs) {
        periodAgain += br.again;
        periodPass += pass;
      }
    }
  }

  let periodReviews = 0;
  for (const [dateStr, ids] of Object.entries(activityMap || {})) {
    if (periodDates !== null && !periodDates.has(dateStr)) continue;
    if (!Array.isArray(ids)) continue;
    for (const cid of ids) {
      if (cardIdSet.has(cid)) periodReviews++;
    }
  }

  const newCards = Math.max(0, totalCards - studiedCards);
  const coveragePct =
    totalCards > 0 ? Math.round((studiedCards / totalCards) * 100) : 0;
  const maturePct =
    totalCards > 0 ? Math.round((matureCards / totalCards) * 100) : 0;

  const periodTotalPresses = periodAgain + periodPass;
  const allTimeTotalPresses = allTimeAgain + allTimePass;

  const trueRetentionPct =
    periodTotalPresses >= 3
      ? Math.round((periodPass / periodTotalPresses) * 100)
      : allTimeTotalPresses > 0
      ? Math.round((allTimePass / allTimeTotalPresses) * 100)
      : null;

  const retrievabilityPct =
    revStateCount > 0 ? Math.round((totalR / revStateCount) * 100) : null;

  let effectiveRetentionPct: number | null = null;
  if (trueRetentionPct !== null && retrievabilityPct !== null) {
    effectiveRetentionPct =
      (periodTotalPresses >= 5 || allTimeTotalPresses >= 5)
        ? Math.round(0.65 * trueRetentionPct + 0.35 * retrievabilityPct)
        : Math.round(0.45 * trueRetentionPct + 0.55 * retrievabilityPct);
  } else if (trueRetentionPct !== null) {
    effectiveRetentionPct = trueRetentionPct;
  } else if (retrievabilityPct !== null) {
    effectiveRetentionPct = retrievabilityPct;
  }

  const avgDifficulty =
    diffCount > 0 ? Number((diffSum / diffCount).toFixed(1)) : null;

  const targetPct = Math.round(clamp(desiredRetention, 0.75, 0.97) * 100);

  if (totalCards === 0) {
    return {
      id,
      name,
      icon,
      color,
      kind,
      targetId,
      hasNestedSubfolders,
      deckIds,
      deckCount: decks.length,
      totalCards: 0,
      studiedCards: 0,
      newCards: 0,
      matureCards: 0,
      coveragePct: 0,
      maturePct: 0,
      trueRetentionPct: null,
      retrievabilityPct: null,
      effectiveRetentionPct: null,
      dueCount: 0,
      urgentDueCount: 0,
      leechCount: 0,
      avgDifficulty: null,
      periodReviews: 0,
      bottleneckScore: 0,
      status: 'empty',
      diagnosticText: 'Sem cartões ativos nesta disciplina',
    };
  }

  // 1. Déficit de Retenção & Dificuldade (0 a 50 pts)
  let retPts = 0;
  if (effectiveRetentionPct !== null) {
    const deficit = Math.max(0, targetPct - effectiveRetentionPct);
    retPts = Math.min(44, deficit * 1.65);
    if (avgDifficulty !== null && avgDifficulty > 6.0) {
      retPts += Math.min(6, (avgDifficulty - 6.0) * 1.5);
    }
  } else {
    // Matéria 100% inédita (nunca revisada)
    retPts = 22;
  }

  // 2. Pressão de Atraso & Sanguessugas (0 a 30 pts)
  const urgentRatio = studiedCards > 0 ? urgentDueCount / studiedCards : 0;
  const backlogPts = Math.min(
    20,
    urgentRatio * 13 + Math.min(1, dueCount / 35) * 8
  );
  const leechPts = Math.min(10, leechCount * 3.5);
  const pressurePts = Math.min(30, backlogPts + leechPts);

  // 3. Lacuna de Cobertura do Edital (0 a 20 pts)
  const coverageGapPts = ((100 - coveragePct) / 100) * 20;

  const bottleneckScore = Math.round(
    clamp(retPts + pressurePts + coverageGapPts, 0, 100)
  );

  let status: SubjectStatusTier = 'evolving';
  if (
    (effectiveRetentionPct !== null && effectiveRetentionPct < targetPct - 12) ||
    bottleneckScore >= 58 ||
    leechCount >= 3
  ) {
    status = 'critical';
  } else if (
    (effectiveRetentionPct !== null && effectiveRetentionPct < targetPct - 4) ||
    bottleneckScore >= 34 ||
    coveragePct < 25
  ) {
    status = 'attention';
  } else if (
    coveragePct >= 70 &&
    (effectiveRetentionPct ?? 0) >= targetPct - 2 &&
    urgentDueCount <= 5
  ) {
    status = 'strong';
  }

  // Diagnóstico textual objetivo e acionável
  const reasons: string[] = [];
  if (studiedCards === 0) {
    reasons.push(`Conteúdo ainda não iniciado (${totalCards} novos)`);
  } else if (
    effectiveRetentionPct !== null &&
    effectiveRetentionPct < targetPct - 4
  ) {
    const diff = targetPct - effectiveRetentionPct;
    reasons.push(`Retenção em ${effectiveRetentionPct}% (-${diff}% da meta)`);
  } else if (coveragePct < 35) {
    reasons.push(`Apenas ${coveragePct}% do conteúdo visto`);
  }

  if (leechCount > 0) {
    reasons.push(
      `${leechCount} ${leechCount === 1 ? 'sanguessuga' : 'sanguessugas'}`
    );
  } else if (dueCount > 0) {
    reasons.push(`${dueCount} ${dueCount === 1 ? 'pendente' : 'pendentes'} hoje`);
  }

  if (reasons.length === 0) {
    if (effectiveRetentionPct !== null) {
      reasons.push(`Memória sólida (${effectiveRetentionPct}% de retenção)`);
    } else {
      reasons.push(`${coveragePct}% de cobertura concluída`);
    }
  }

  return {
    id,
    name,
    icon,
    color,
    kind,
    targetId,
    hasNestedSubfolders,
    deckIds,
    deckCount: decks.length,
    totalCards,
    studiedCards,
    newCards,
    matureCards,
    coveragePct,
    maturePct,
    trueRetentionPct,
    retrievabilityPct,
    effectiveRetentionPct,
    dueCount,
    urgentDueCount,
    leechCount,
    avgDifficulty,
    periodReviews,
    bottleneckScore,
    status,
    diagnosticText: reasons.slice(0, 2).join(' • '),
  };
}

export function pickDefaultRadarScopeId(
  folders: Folder[],
  validDecks: Deck[],
  getDeckStats?: (deck: Deck) => DeckFractionalStats
): string {
  const activeDecks = validDecks.filter((d) => !d.isIgnored);
  const rootFolders = folders.filter((f) => f.parentId === null);

  // Se houver um "Edital / Coleção" raiz com >= 2 subcoleções e cartões ativos (ex: Concurso BB), abre focado nele
  let bestEditalId: string | null = null;
  let bestCardCount = 0;

  for (const rf of rootFolders) {
    const subs = folders.filter((sub) => sub.parentId === rf.id);
    if (subs.length >= 2) {
      const decks = collectNestedDecks(rf.id, folders, activeDecks);
      const cardsCount = decks.reduce(
        (s, d) =>
          s + getReleasedActiveCards(d, getDeckStats ? getDeckStats(d) : null).length,
        0
      );
      if (cardsCount > bestCardCount) {
        bestCardCount = cardsCount;
        bestEditalId = rf.id;
      }
    }
  }

  return bestEditalId || 'overview';
}

export function buildSubjectRadarReport(params: {
  folders: Folder[];
  validDecks: Deck[];
  activityMap: ActivityMap;
  reportPeriod: string;
  desiredRetention: number;
  scopeId?: string | null;
  getDeckStats?: (deck: Deck) => DeckFractionalStats;
}): SubjectRadarReport {
  const {
    folders,
    validDecks,
    activityMap,
    reportPeriod,
    desiredRetention,
    scopeId,
    getDeckStats,
  } = params;

  const activeDecks = validDecks.filter((d) => !d.isIgnored);
  const rootFolders = folders.filter((f) => f.parentId === null);
  const rootDecks = activeDecks.filter((d) => d.parentId === null);

  const countReleasedDeckCards = (d: Deck) =>
    getReleasedActiveCards(d, getDeckStats ? getDeckStats(d) : null).length;

  const scopes: RadarScopeOption[] = [
    {
      id: 'overview',
      label: 'Visão Geral',
      hasSubfolders: true,
      subjectCount: rootFolders.length + (rootDecks.length > 0 ? 1 : 0),
      totalCards: activeDecks.reduce(
        (sum, d) => sum + countReleasedDeckCards(d),
        0
      ),
    },
  ];

  for (const rf of rootFolders) {
    const subs = folders.filter((sub) => sub.parentId === rf.id);
    const rfDecks = collectNestedDecks(rf.id, folders, activeDecks);
    const rfCards = rfDecks.reduce(
      (sum, d) => sum + countReleasedDeckCards(d),
      0
    );
    scopes.push({
      id: rf.id,
      label: rf.name,
      icon: rf.icon,
      hasSubfolders: subs.length > 0,
      subjectCount: subs.length > 0 ? subs.length : rfDecks.length,
      totalCards: rfCards,
    });
  }

  // Permite inspecionar também qualquer subpasta caso clicada via drill-down
  const targetFolder =
    scopeId && scopeId !== 'overview'
      ? folders.find((f) => f.id === scopeId) || null
      : null;

  const effectiveScopeId = targetFolder ? targetFolder.id : 'overview';
  const effectiveScopeLabel = targetFolder ? targetFolder.name : 'Visão Geral';

  const daysCount = reportPeriod === 'week' ? 7 : 30;
  const periodStartMs =
    reportPeriod === 'all' ? 0 : Date.now() - daysCount * 86400000;
  const periodDates = computePeriodDatesSet(activityMap, reportPeriod);

  const subjects: SubjectRadarItem[] = [];
  let comparisonUnitLabel: 'coleções' | 'subcoleções' | 'baralhos' = 'coleções';

  if (!targetFolder) {
    // Visão Geral: compara todas as Coleções Raiz (+ Baralhos Avulsos na raiz, se existirem)
    comparisonUnitLabel = 'coleções';
    for (const rf of rootFolders) {
      const rfDecks = collectNestedDecks(rf.id, folders, activeDecks);
      const hasSub = folders.some((s) => s.parentId === rf.id);
      subjects.push(
        evaluateSubjectMetrics({
          id: rf.id,
          name: rf.name,
          icon: rf.icon,
          color: rf.color,
          kind: 'folder',
          targetId: rf.id,
          hasNestedSubfolders: hasSub,
          decks: rfDecks,
          activityMap,
          periodDates,
          periodStartMs,
          desiredRetention,
          getDeckStats,
        })
      );
    }

    if (rootDecks.length > 0) {
      subjects.push(
        evaluateSubjectMetrics({
          id: '__root_decks__',
          name: 'Baralhos Avulsos',
          kind: 'virtual-group',
          targetId: null,
          hasNestedSubfolders: false,
          decks: rootDecks,
          activityMap,
          periodDates,
          periodStartMs,
          desiredRetention,
          getDeckStats,
        })
      );
    }
  } else {
    const childFolders = folders.filter((f) => f.parentId === targetFolder.id);
    const directDecks = activeDecks.filter(
      (d) => d.parentId === targetFolder.id
    );

    if (childFolders.length > 0) {
      // Coleção/Edital com subcoleções (ex: Concurso BB -> Português, Informática, Conhecimentos Bancários...)
      comparisonUnitLabel = 'subcoleções';
      for (const sub of childFolders) {
        const subDecks = collectNestedDecks(sub.id, folders, activeDecks);
        const hasDeeper = folders.some((x) => x.parentId === sub.id);
        subjects.push(
          evaluateSubjectMetrics({
            id: sub.id,
            name: sub.name,
            icon: sub.icon,
            color: sub.color,
            kind: 'folder',
            targetId: sub.id,
            hasNestedSubfolders: hasDeeper || subDecks.length > 1,
            decks: subDecks,
            activityMap,
            periodDates,
            periodStartMs,
            desiredRetention,
            getDeckStats,
          })
        );
      }

      if (directDecks.length > 0) {
        subjects.push(
          evaluateSubjectMetrics({
            id: `${targetFolder.id}__direct__`,
            name: `${targetFolder.name} (Geral)`,
            kind: 'virtual-group',
            targetId: targetFolder.id,
            hasNestedSubfolders: false,
            decks: directDecks,
            activityMap,
            periodDates,
            periodStartMs,
            desiredRetention,
            getDeckStats,
          })
        );
      }
    } else {
      // Pasta sem subpastas: compara diretamente seus Baralhos lado a lado
      comparisonUnitLabel = 'baralhos';
      for (const deck of directDecks) {
        subjects.push(
          evaluateSubjectMetrics({
            id: deck.id,
            name: deck.name,
            icon: deck.icon,
            color: deck.color,
            kind: 'deck',
            targetId: deck.id,
            hasNestedSubfolders: false,
            decks: [deck],
            activityMap,
            periodDates,
            periodStartMs,
            desiredRetention,
            getDeckStats,
          })
        );
      }
    }
  }

  // Identifica o principal gargalo entre as matérias que possuem pelo menos 1 cartão
  const nonEmpty = subjects.filter((s) => s.totalCards > 0);
  const sortedByBottleneck = [...nonEmpty].sort((a, b) => {
    if (b.bottleneckScore !== a.bottleneckScore) {
      return b.bottleneckScore - a.bottleneckScore;
    }
    return b.dueCount - a.dueCount;
  });

  const topCandidate = sortedByBottleneck[0] || null;
  // Só aponta "gargalo" em destaque quando realmente houver margem de melhoria (não 100% dominado sem pendências)
  const topBottleneck =
    topCandidate &&
    (topCandidate.status !== 'strong' || topCandidate.dueCount > 0)
      ? topCandidate
      : topCandidate;

  return {
    scopes,
    activeScopeId: effectiveScopeId,
    activeScopeLabel: effectiveScopeLabel,
    comparisonUnitLabel,
    subjects,
    topBottleneck,
    targetRetentionPct: Math.round(clamp(desiredRetention, 0.75, 0.97) * 100),
  };
}
