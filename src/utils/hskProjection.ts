import type { Deck } from '../types';
import {
  WEEKDAY_INDICES,
  getDeckDailyNewLimitForDate,
  isDeckWeeklyScheduleActive,
  type DeckFractionalStats,
} from './helpers';
import { isMandarinDeckContext } from './speech';

export const HSK4_MILESTONE_CARDS = 2540;
export const HSK4_MILESTONE_WORDS = 1270;

const MAX_SIMULATION_DAYS = 365 * 50; // 50 anos de guarda anti-loop
const AVG_DAYS_PER_MONTH = 30.4375;

export type ProjectionStatus = 'reached' | 'projected' | 'paused' | 'unlimited' | 'beyond_limit';

export interface MilestoneProjection {
  status: ProjectionStatus;
  targetCards: number;
  targetWords: number;
  currentCards: number;
  currentWords: number;
  remainingCards: number;
  remainingWords: number;
  progressPct: number;
  daysRemaining: number | null;
  monthsRemaining: number | null;
  targetDate: Date | null;
  formattedDate: string | null;
  formattedFullDate: string | null;
  formattedDuration: string | null;
  deckBelowMilestone?: boolean;
}

export interface HskDeckProjectionSummary {
  totalActiveCards: number;
  totalActiveWords: number;
  startedCardsCount: number;
  releasedTodayRemaining: number;
  unlockedCardsCount: number;
  waitingCardsCount: number;
  weeklyTotalNewCards: number | null;
  avgDailyNewCards: number | null;
  isUsingWeeklySchedule: boolean;
  todayLimit: number | null;
  newCardsStudiedToday: number;
  hsk4: MilestoneProjection;
  fullDeck: MilestoneProjection;
}

/**
 * Determina se o painel exclusivo de projeção HSK deve ser exibido no baralho.
 * - Se `showHskProjection` estiver definido explicitamente como boolean, respeita a escolha.
 * - Caso contrário, ativa automaticamente APENAS para baralhos de Mandarim.
 */
export const shouldShowHskProjectionForDeck = (deck?: Deck | null): boolean => {
  if (!deck) return false;
  if (typeof deck.showHskProjection === 'boolean') {
    return deck.showHskProjection;
  }
  return isMandarinDeckContext(deck);
};

export const formatProjectionDateShort = (date: Date): string =>
  new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
    .format(date)
    .replace(/\s+de\s+/g, ' ');

export const formatProjectionDateFull = (date: Date): string =>
  new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);

export const formatProjectionDuration = (days: number): string => {
  if (days <= 0) return 'Hoje';
  if (days === 1) return '1 dia';
  const months = days / AVG_DAYS_PER_MONTH;
  if (days < 30) {
    const monthsLabel = months >= 0.5 ? ` (~${months.toFixed(1).replace('.', ',')} mês)` : '';
    return `${days} dias${monthsLabel}`;
  }
  const roundedMonths = Math.round(months * 10) / 10;
  const formattedMonths = Number.isInteger(roundedMonths)
    ? String(roundedMonths)
    : roundedMonths.toFixed(1).replace('.', ',');
  const monthUnit = roundedMonths === 1 ? 'mês' : 'meses';
  return `${days.toLocaleString('pt-BR')} dias (~${formattedMonths} ${monthUnit})`;
};

/**
 * Simula dia a dia no calendário real quantos dias faltam para concluir `remainingCards`,
 * consumindo primeiro a capacidade restante de hoje (`todayRemainingQuota`) e depois
 * o limite exato configurado para cada dia da semana (`0..6`), respeitando dias de folga (0).
 */
export const simulateMilestoneDate = ({
  remainingCards,
  todayRemainingQuota,
  deck,
  globalDailyNewLimit,
  referenceDate,
}: {
  remainingCards: number;
  todayRemainingQuota: number | null;
  deck: Deck;
  globalDailyNewLimit?: number;
  referenceDate: Date;
}): {
  status: ProjectionStatus;
  daysRemaining: number | null;
  monthsRemaining: number | null;
  targetDate: Date | null;
} => {
  if (remainingCards <= 0) {
    return {
      status: 'reached',
      daysRemaining: 0,
      monthsRemaining: 0,
      targetDate: new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth(),
        referenceDate.getDate()
      ),
    };
  }

  const weekdayLimits = WEEKDAY_INDICES.map((dayIdx) => {
    const probe = new Date(2026, 0, 4 + dayIdx); // 2026-01-04 é Domingo (getDay() === 0)
    return getDeckDailyNewLimitForDate(deck, probe, globalDailyNewLimit).limit;
  });

  // Se não há nenhum limite configurado (ilimitado)
  if (weekdayLimits.every((lim) => lim === null)) {
    return {
      status: 'unlimited',
      daysRemaining: null,
      monthsRemaining: null,
      targetDate: null,
    };
  }

  const weeklySum = weekdayLimits.reduce<number>(
    (acc, lim) => acc + (lim ?? 0),
    0
  );

  // Dia 0 (hoje): usa o saldo restante de hoje
  const todayCap = todayRemainingQuota === null ? remainingCards : Math.max(0, todayRemainingQuota);
  let left = remainingCards - todayCap;

  const startDay = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  if (left <= 0) {
    return {
      status: 'projected',
      daysRemaining: 0,
      monthsRemaining: 0,
      targetDate: startDay,
    };
  }

  if (weeklySum <= 0) {
    return {
      status: 'paused',
      daysRemaining: null,
      monthsRemaining: null,
      targetDate: null,
    };
  }

  // Simulação exata dia a dia no calendário real
  const cursor = new Date(startDay);
  for (let dayOffset = 1; dayOffset <= MAX_SIMULATION_DAYS; dayOffset++) {
    cursor.setDate(cursor.getDate() + 1);
    const dayLimit = weekdayLimits[cursor.getDay()] ?? 0;
    if (dayLimit <= 0) continue;
    left -= dayLimit;
    if (left <= 0) {
      return {
        status: 'projected',
        daysRemaining: dayOffset,
        monthsRemaining: dayOffset / AVG_DAYS_PER_MONTH,
        targetDate: new Date(cursor.getTime()),
      };
    }
  }

  return {
    status: 'beyond_limit',
    daysRemaining: null,
    monthsRemaining: null,
    targetDate: null,
  };
};

const countApproxUniqueWords = (deck: Deck): number => {
  const activeCards = (deck.cards || []).filter((c) => c && !c.isSuspended);
  if (activeCards.length === 0) return 0;
  const groups = new Set<string>();
  let ungrouped = 0;
  for (const c of activeCards) {
    if (c.siblingGroupId) groups.add(c.siblingGroupId);
    else ungrouped++;
  }
  return groups.size > 0 ? groups.size + ungrouped : Math.ceil(activeCards.length / 2);
};

export const calculateHskProjection = ({
  deck,
  fractionalStats,
  globalDailyNewLimit,
  referenceDate = new Date(),
}: {
  deck: Deck;
  fractionalStats: DeckFractionalStats;
  globalDailyNewLimit?: number;
  referenceDate?: Date;
}): HskDeckProjectionSummary => {
  const activeCards = (deck.cards || []).filter((c) => c && !c.isSuspended);
  const totalActiveCards = activeCards.length;
  const totalActiveWords = countApproxUniqueWords(deck);

  let startedCardsCount = 0;
  for (const c of activeCards) {
    const reviews = c.reviews || 0;
    const state = c.state !== undefined ? c.state : reviews > 0 ? 2 : 0;
    if (reviews > 0 && state !== 0) {
      startedCardsCount++;
    }
  }

  const releasedTodayRemaining = fractionalStats.effectiveStats.new;
  const waitingCardsCount = fractionalStats.waitingNewCount;
  const unlockedCardsCount = startedCardsCount + releasedTodayRemaining;
  const isUsingWeeklySchedule = isDeckWeeklyScheduleActive(deck);

  const weekdayLimits = WEEKDAY_INDICES.map((dayIdx) => {
    const probe = new Date(2026, 0, 4 + dayIdx);
    return getDeckDailyNewLimitForDate(deck, probe, globalDailyNewLimit).limit;
  });
  const hasAnyLimit = weekdayLimits.some((lim) => lim !== null);
  const weeklyTotalNewCards = hasAnyLimit
    ? weekdayLimits.reduce<number>((sum, lim) => sum + (lim ?? 0), 0)
    : null;
  const avgDailyNewCards =
    weeklyTotalNewCards !== null ? weeklyTotalNewCards / 7 : null;

  const todayLimit = fractionalStats.dailyNewCap;
  const newCardsStudiedToday = fractionalStats.newDoneToday;
  const todayRemainingQuota = fractionalStats.remainingNewQuota;

  const buildMilestone = (
    targetCards: number,
    targetWords: number,
    deckBelowMilestone = false
  ): MilestoneProjection => {
    const remainingCards = Math.max(0, targetCards - startedCardsCount);
    const remainingWords = Math.ceil(remainingCards / 2);
    const currentCards = Math.min(startedCardsCount, targetCards);
    const currentWords = Math.floor(startedCardsCount / 2);
    const progressPct =
      targetCards > 0
        ? Math.min(100, Math.round((startedCardsCount / targetCards) * 100))
        : 100;

    if (remainingCards === 0) {
      return {
        status: 'reached',
        targetCards,
        targetWords,
        currentCards: targetCards,
        currentWords: Math.max(targetWords, currentWords),
        remainingCards: 0,
        remainingWords: 0,
        progressPct: 100,
        daysRemaining: 0,
        monthsRemaining: 0,
        targetDate: null,
        formattedDate: 'Concluído',
        formattedFullDate: 'Marco já atingido',
        formattedDuration: 'Marco atingido',
        deckBelowMilestone,
      };
    }

    const sim = simulateMilestoneDate({
      remainingCards,
      todayRemainingQuota,
      deck,
      globalDailyNewLimit,
      referenceDate,
    });

    return {
      status: sim.status,
      targetCards,
      targetWords,
      currentCards,
      currentWords,
      remainingCards,
      remainingWords,
      progressPct,
      daysRemaining: sim.daysRemaining,
      monthsRemaining: sim.monthsRemaining,
      targetDate: sim.targetDate,
      formattedDate: sim.targetDate ? formatProjectionDateShort(sim.targetDate) : null,
      formattedFullDate: sim.targetDate ? formatProjectionDateFull(sim.targetDate) : null,
      formattedDuration:
        sim.daysRemaining !== null ? formatProjectionDuration(sim.daysRemaining) : null,
      deckBelowMilestone,
    };
  };

  const hsk4 = buildMilestone(
    HSK4_MILESTONE_CARDS,
    HSK4_MILESTONE_WORDS,
    totalActiveCards < HSK4_MILESTONE_CARDS
  );

  const fullDeck = buildMilestone(totalActiveCards, totalActiveWords, false);

  return {
    totalActiveCards,
    totalActiveWords,
    startedCardsCount,
    releasedTodayRemaining,
    unlockedCardsCount,
    waitingCardsCount,
    weeklyTotalNewCards,
    avgDailyNewCards,
    isUsingWeeklySchedule,
    todayLimit,
    newCardsStudiedToday,
    hsk4,
    fullDeck,
  };
};
