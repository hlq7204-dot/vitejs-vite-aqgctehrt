import React, { useState, useMemo } from 'react';
import {
  PieChart,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  BarChart2,
  Flame,
  Trophy,
  Award,
  Plus,
  CheckSquare,
  Square,
  Bell,
  Clock,
  Trash2,
  Pencil,
  Check,
  History,
  Play,
  GraduationCap,
  BookOpen,
  Folder as FolderIcon,
  Repeat,
  AlertCircle,
  ArrowRight,
  ChevronUp,
  AlignLeft,
  ArrowUpDown,
} from 'lucide-react';
import type {
  Deck,
  Folder,
  CalendarEventItem,
  CalendarEventType,
  CalendarRecurrence,
  EventPriority,
} from '../../types';
import { checkCardDue, isCardBuried } from '../../utils/fsrs';
import {
  calculateTotalDue,
  getCardStats,
  getTodayStr,
  type DeckFractionalStats,
} from '../../utils/helpers';
import { GlassSelect } from '../ui/GlassSelect';

export type { CalendarEventItem } from '../../types';

const SHORT_MONTHS = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

export interface HeatmapThresholds {
  t1: number;
  t2: number;
  t3: number;
  t4: number;
  t5: number;
}

export function computeHeatmapThresholds(
  dailyGoal = 50,
  maxDailyCount = 0
): HeatmapThresholds {
  const round5 = (v: number) => Math.max(5, Math.round(v / 5) * 5);
  const goal = Math.max(dailyGoal || 50, 40);
  const peak = Math.max(goal * 3.6, Math.round(maxDailyCount * 0.9), 180);
  const t1 = round5(Math.min(goal * 0.4, peak * 0.12));
  const t2 = round5(Math.max(t1 + 10, Math.min(goal * 0.9, peak * 0.26)));
  const t3 = round5(Math.max(t2 + 15, peak * 0.46));
  const t4 = round5(Math.max(t3 + 20, peak * 0.72));
  const t5 = round5(Math.max(t4 + 25, peak));
  return { t1, t2, t3, t4, t5 };
}

export function getHeatmapLevel(
  count: number,
  thresholds: HeatmapThresholds
): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  if (count <= 0) return 0;
  if (count <= thresholds.t1) return 1;
  if (count <= thresholds.t2) return 2;
  if (count <= thresholds.t3) return 3;
  if (count <= thresholds.t4) return 4;
  if (count < thresholds.t5) return 5;
  return 6;
}

const AnnualHeatmapCard = React.memo(
  ({
    weeks,
    studiedDaysYear,
    totalYearRevisions,
    bestDayName,
    annualConsistencyPct,
    currentStreak,
    longestStreak,
    hasStudiedToday,
    thresholds,
    maxDailyYear,
  }: any) => {
    const [hoveredHeatInfo, setHoveredHeatInfo] = useState<string | null>(null);

    const legendSteps = [
      { cls: 'app-inset border', label: '0 revisões' },
      { cls: 'heat-lv-1 border', label: `1–${thresholds.t1} revisões` },
      {
        cls: 'heat-lv-2 border',
        label: `${thresholds.t1 + 1}–${thresholds.t2} revisões`,
      },
      {
        cls: 'heat-lv-3 border',
        label: `${thresholds.t2 + 1}–${thresholds.t3} revisões`,
      },
      {
        cls: 'heat-lv-4 border',
        label: `${thresholds.t3 + 1}–${thresholds.t4} revisões`,
      },
      {
        cls: 'heat-lv-5 border',
        label: `${thresholds.t4 + 1}–${thresholds.t5 - 1} revisões`,
      },
      { cls: 'heat-lv-6 border', label: `${thresholds.t5}+ revisões (Pico)` },
    ];

    return (
      <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[16px] font-semibold t-main tracking-[-0.015em] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" /> Constância Anual
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {hoveredHeatInfo && (
              <span className="app-chip px-2.5 h-6">{hoveredHeatInfo}</span>
            )}
            {maxDailyYear > 0 && (
              <span className="app-chip px-2.5 h-6">
                Recorde/dia: {maxDailyYear}
              </span>
            )}
            <span className="app-chip chip-review px-2.5 h-6">
              {totalYearRevisions} revisões no ano
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="app-inset border rounded-2xl p-3.5 flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                hasStudiedToday
                  ? 'bg-amber-500/15 text-amber-400'
                  : 'app-surface border t-muted'
              }`}
            >
              <Flame
                className={`w-5 h-5 ${
                  hasStudiedToday ? 'fill-current' : 'opacity-60'
                }`}
              />
            </div>
            <div>
              <span className="app-eyebrow block">
                Ofensiva Atual / Recorde
              </span>
              <span className="app-display text-[20px] mt-0.5 block">
                {currentStreak}d{' '}
                <span className="text-xs t-muted font-medium">
                  (máx {longestStreak}d)
                </span>
              </span>
            </div>
          </div>

          <div className="app-inset border rounded-2xl p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl glass-pill-accent flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <span className="app-eyebrow block">Dia Mais Produtivo</span>
              <span className="text-[16px] font-semibold t-main truncate block mt-0.5">
                {bestDayName}
              </span>
            </div>
          </div>

          <div className="app-inset border rounded-2xl p-3.5 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 shrink-0">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <span className="app-eyebrow block">Presença Anual</span>
              <span className="app-display text-[20px] mt-0.5 block">
                {studiedDaysYear}d{' '}
                <span className="text-xs t-muted font-medium">
                  ({annualConsistencyPct}%)
                </span>
              </span>
            </div>
          </div>
        </div>

        <div
          className="w-full overflow-x-auto custom-scrollbar pb-2 pt-2"
          onMouseLeave={() => setHoveredHeatInfo(null)}
        >
          <div className="min-w-[740px] flex flex-col gap-1.5">
            <div className="flex items-center gap-1 pl-8 mb-1 text-[10px] font-semibold t-faint uppercase">
              {weeks.map((week: any[], wIdx: number) => {
                const firstOfMonth = week.find(
                  (c) =>
                    !c.empty &&
                    c.dayOfMonth <= 7 &&
                    (wIdx === 0 ||
                      weeks[wIdx - 1].every(
                        (prev: any) => prev.empty || prev.month !== c.month
                      ))
                );
                return (
                  <div key={wIdx} className="w-3 shrink-0 relative h-3">
                    {firstOfMonth && (
                      <span className="absolute left-0 top-0 whitespace-nowrap">
                        {SHORT_MONTHS[firstOfMonth.month]}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-start gap-1">
              <div className="flex flex-col gap-1 pr-2 text-[9px] font-semibold t-faint uppercase leading-3 select-none">
                <span className="h-3 flex items-center">Dom</span>
                <span className="h-3 flex items-center opacity-0">Seg</span>
                <span className="h-3 flex items-center">Ter</span>
                <span className="h-3 flex items-center opacity-0">Qua</span>
                <span className="h-3 flex items-center">Qui</span>
                <span className="h-3 flex items-center opacity-0">Sex</span>
                <span className="h-3 flex items-center">Sáb</span>
              </div>

              <div className="flex items-center gap-1">
                {weeks.map((week: any[], wIdx: number) => (
                  <div key={wIdx} className="flex flex-col gap-1">
                    {Array.from({ length: 7 }).map((_, dIdx) => {
                      const cell = week[dIdx];
                      if (!cell || cell.empty) {
                        return (
                          <div
                            key={`empty-${wIdx}-${dIdx}`}
                            className="w-3 h-3 rounded-[3px]"
                          />
                        );
                      }
                      const cCount = cell.count || 0;
                      const lv = getHeatmapLevel(cCount, thresholds);
                      let cellColor = 'app-inset border';
                      if (cCount === 0 && cell.isRecovered) {
                        cellColor = 'bg-indigo-500/70 border border-indigo-400/50';
                      } else if (lv > 0) {
                        cellColor = `heat-lv-${lv} border`;
                      }

                      const labelSummary =
                        cCount === 0 && cell.isRecovered
                          ? `Sequência protegida · ${cell.labelDate}`
                          : `${cCount} ${cCount === 1 ? 'revisão' : 'revisões'} · ${cell.labelDate}`;

                      return (
                        <div
                          key={cell.key}
                          title={labelSummary}
                          onMouseEnter={() => setHoveredHeatInfo(labelSummary)}
                          className={`w-3 h-3 rounded-[3px] hover:ring-1 hover:ring-white/40 ${cellColor}`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Legenda progressiva dos 6 níveis de intensidade */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t app-divider text-[11px] t-muted">
          <span>
            Escala ajustada ao seu ritmo ({thresholds.t5}+ = pico máximo)
          </span>
          <div className="flex items-center gap-1.5">
            <span className="text-[10.5px] font-medium t-faint">Menos</span>
            {legendSteps.map((st, idx) => (
              <span
                key={idx}
                title={st.label}
                onMouseEnter={() => setHoveredHeatInfo(st.label)}
                onMouseLeave={() => setHoveredHeatInfo(null)}
                className={`w-3 h-3 rounded-[3px] inline-block cursor-default ${st.cls}`}
              />
            ))}
            <span className="text-[10.5px] font-medium t-faint">Mais</span>
          </div>
        </div>
      </div>
    );
  }
);

interface DisplayCalendarItem extends CalendarEventItem {
  originDate: string;
  isProjected: boolean;
  isCompletedOnDate: boolean;
}

const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const WEEKDAY_FULL = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];
const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const PRIORITY_RANK: Record<EventPriority, number> = {
  high: 0,
  normal: 1,
  low: 2,
};

const PRIORITY_META: Record<
  EventPriority,
  {
    label: string;
    shortDesc: string;
    badgeCls: string;
    selectorActiveCls: string;
    stripeCls: string;
    next: EventPriority;
  }
> = {
  high: {
    label: '▲ Alta',
    shortDesc: 'Urgente • Fica no topo e prioriza meta',
    badgeCls: 'bg-rose-500/15 text-rose-400 border-rose-500/35 hover:bg-rose-500/25',
    selectorActiveCls: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
    stripeCls: 'border-l-4 border-l-rose-500',
    next: 'low',
  },
  normal: {
    label: '● Média',
    shortDesc: 'Importante • Prioridade padrão do dia',
    badgeCls: 'bg-amber-500/15 text-amber-400 border-amber-500/35 hover:bg-amber-500/25',
    selectorActiveCls: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
    stripeCls: 'border-l-4 border-l-amber-400',
    next: 'high',
  },
  low: {
    label: '▽ Baixa',
    shortDesc: 'Leve • Opcional / fazer se sobrar tempo',
    badgeCls: 'bg-teal-500/15 text-teal-400 border-teal-500/35 hover:bg-teal-500/25',
    selectorActiveCls: 'bg-teal-500/20 text-teal-400 border-teal-500/40',
    stripeCls: 'border-l-4 border-l-teal-500',
    next: 'normal',
  },
};

const RECURRENCE_LABELS: Record<CalendarRecurrence, string> = {
  none: 'Não se repete',
  daily: 'Diário',
  weekdays: 'Seg–Sex',
  weekly: 'Semanal',
  custom_days: 'Dias específicos',
};

const formatRecurrenceBadge = (item: CalendarEventItem): string => {
  if (!item.recurrence || item.recurrence === 'none') return '';
  if (item.recurrence === 'custom_days') {
    const days = [...(item.recurrenceDays || [])].sort((a, b) => a - b);
    if (days.length === 0) return 'Dias específicos';
    if (days.length === 7) return 'Todos os dias';
    return days.map((d) => WEEKDAY_SHORT[d]).join(', ');
  }
  return RECURRENCE_LABELS[item.recurrence];
};

const matchesRecurrenceOnDate = (
  originDateStr: string,
  targetDateStr: string,
  recurrence?: CalendarRecurrence,
  recurrenceDays?: number[]
): boolean => {
  if (!recurrence || recurrence === 'none') return false;
  if (targetDateStr <= originDateStr) return false;

  const targetDate = new Date(targetDateStr + 'T12:00:00');
  const targetDow = targetDate.getDay();

  if (recurrence === 'daily') return true;
  if (recurrence === 'weekdays') return targetDow >= 1 && targetDow <= 5;
  if (recurrence === 'weekly') {
    const originDate = new Date(originDateStr + 'T12:00:00');
    return targetDow === originDate.getDay();
  }
  if (recurrence === 'custom_days') {
    return Array.isArray(recurrenceDays) && recurrenceDays.includes(targetDow);
  }
  return false;
};

interface StatsViewProps {
  validDecks: Deck[];
  folders?: Folder[];
  getDecksInFolder?: (folderId: string | null) => Deck[];
  getDeckStats?: (deck: Deck) => DeckFractionalStats;
  startReview?: (
    deckId: string | null,
    forceAll?: boolean,
    folderId?: string | null,
    studyAllGlobal?: boolean
  ) => void;
  calendarMonth: Date;
  setCalendarMonth: (d: Date) => void;
  getDailyCount: (dateStr: string) => number;
  activityMap?: Record<string, string[]>;
  dailyGoal?: number;
  streakRecoveries: string[];
  setStreakRecoveryDate: (dateStr: string | null) => void;
  forecastPeriod: string;
  setForecastPeriod: (period: string) => void;
  calculateStreak: () => number;
  calculateLongestStreak: () => number;
  calendarEvents?: Record<string, CalendarEventItem[]>;
  onUpdateCalendarEvents?: (newEvents: Record<string, CalendarEventItem[]>) => void;
}

export const StatsView: React.FC<StatsViewProps> = ({
  validDecks,
  folders = [],
  getDecksInFolder,
  getDeckStats,
  startReview,
  calendarMonth,
  setCalendarMonth,
  getDailyCount,
  activityMap = {},
  dailyGoal = 50,
  streakRecoveries,
  setStreakRecoveryDate,
  forecastPeriod,
  setForecastPeriod,
  calculateStreak,
  calculateLongestStreak,
  calendarEvents = {},
  onUpdateCalendarEvents,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayStr());
  const [calendarViewMode, setCalendarViewMode] = useState<'month' | 'week'>('month');
  const [agendaSortBy, setAgendaSortBy] = useState<'priority' | 'time'>('priority');
  const [priorityFilter, setPriorityFilter] = useState<'all' | EventPriority>('all');
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemNotes, setNewItemNotes] = useState('');
  const [newItemPriority, setNewItemPriority] = useState<EventPriority>('normal');
  const [newItemType, setNewItemType] = useState<CalendarEventType>('task');
  const [newItemTime, setNewItemTime] = useState('');
  const [newItemLink, setNewItemLink] = useState('');
  const [newItemRecurrence, setNewItemRecurrence] =
    useState<CalendarRecurrence>('none');
  const [newItemRecurrenceDays, setNewItemRecurrenceDays] = useState<number[]>(
    () => [new Date(getTodayStr() + 'T12:00:00').getDay()]
  );
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingOriginDate, setEditingOriginDate] = useState<string | null>(
    null
  );
  const [pendingDeleteKey, setPendingDeleteKey] = useState<string | null>(null);
  const [showOverdueDetails, setShowOverdueDetails] = useState(false);

  const eventsMap =
    calendarEvents &&
    typeof calendarEvents === 'object' &&
    !Array.isArray(calendarEvents)
      ? calendarEvents
      : {};

  const activeDecksList = useMemo(
    () => validDecks.filter((d) => !d.isIgnored),
    [validDecks]
  );

  const recurringOrigins = useMemo(() => {
    const list: { originDate: string; item: CalendarEventItem }[] = [];
    Object.entries(eventsMap).forEach(([dateStr, items]) => {
      if (!Array.isArray(items)) return;
      items.forEach((item) => {
        if (item && item.recurrence && item.recurrence !== 'none') {
          list.push({ originDate: dateStr, item });
        }
      });
    });
    return list;
  }, [eventsMap]);

  const getItemsForDate = (targetDateStr: string): DisplayCalendarItem[] => {
    const rawDirect = Array.isArray(eventsMap[targetDateStr])
      ? eventsMap[targetDateStr]
      : [];

    const directItems: DisplayCalendarItem[] = rawDirect
      .filter((item) => !(item.excludedDates || []).includes(targetDateStr))
      .map((item) => {
        const isRec = item.recurrence && item.recurrence !== 'none';
        const isCompletedOnDate = isRec
          ? (item.completedDates || []).includes(targetDateStr) || !!item.completed
          : !!item.completed;
        return {
          ...item,
          originDate: targetDateStr,
          isProjected: false,
          isCompletedOnDate,
        };
      });

    const projectedItems: DisplayCalendarItem[] = [];
    recurringOrigins.forEach(({ originDate, item }) => {
      if ((item.excludedDates || []).includes(targetDateStr)) return;
      if (
        matchesRecurrenceOnDate(
          originDate,
          targetDateStr,
          item.recurrence,
          item.recurrenceDays
        )
      ) {
        projectedItems.push({
          ...item,
          originDate,
          isProjected: true,
          isCompletedOnDate: (item.completedDates || []).includes(targetDateStr),
        });
      }
    });

    // Ordenação efetiva: pendentes primeiro -> por Prioridade (Alta > Média > Baixa) ou Horário
    return [...directItems, ...projectedItems].sort((a, b) => {
      if (a.isCompletedOnDate !== b.isCompletedOnDate) {
        return a.isCompletedOnDate ? 1 : -1;
      }
      if (agendaSortBy === 'priority') {
        const pA = PRIORITY_RANK[a.priority || 'normal'];
        const pB = PRIORITY_RANK[b.priority || 'normal'];
        if (pA !== pB) return pA - pB;
        return (a.time || '99:99').localeCompare(b.time || '99:99');
      }
      const timeCmp = (a.time || '99:99').localeCompare(b.time || '99:99');
      if (timeCmp !== 0) return timeCmp;
      return (
        PRIORITY_RANK[a.priority || 'normal'] -
        PRIORITY_RANK[b.priority || 'normal']
      );
    });
  };

  const overdueTasks = useMemo(() => {
    const todayStr = getTodayStr();
    const list: { originDate: string; item: CalendarEventItem }[] = [];
    const pastDates = Object.keys(eventsMap)
      .filter((d) => d < todayStr)
      .sort();

    pastDates.forEach((dateStr) => {
      const items = Array.isArray(eventsMap[dateStr]) ? eventsMap[dateStr] : [];
      items.forEach((item) => {
        const isOneOff = !item.recurrence || item.recurrence === 'none';
        if (item.type === 'task' && !item.completed && isOneOff) {
          list.push({ originDate: dateStr, item });
        }
      });
    });

    return list.sort(
      (a, b) =>
        PRIORITY_RANK[a.item.priority || 'normal'] -
        PRIORITY_RANK[b.item.priority || 'normal']
    );
  }, [eventsMap]);

  const forecastByDateStr = useMemo(() => {
    const map: Record<string, number> = {};
    const todayStr = getTodayStr();
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    activeDecksList.forEach((deck) => {
      const fractional = getDeckStats ? getDeckStats(deck) : null;
      (deck.cards || []).forEach((c) => {
        if (c.isSuspended || isCardBuried(c)) return;
        const isNewCard = c.state === 0 || !c.reviews;
        if (
          isNewCard &&
          fractional &&
          fractional.waitingNewCount > 0 &&
          !fractional.releasedNewIds.has(c.id)
        ) {
          // Cartão inédito na fila de espera não infla a carga pendente de hoje no calendário
          return;
        }
        const isDueNow = checkCardDue(c);
        const isDueToday =
          !c.dueDate || isDueNow || c.dueDate <= endOfToday.getTime();

        if (isDueToday) {
          map[todayStr] = (map[todayStr] || 0) + 1;
        } else if (c.dueDate) {
          const d = new Date(c.dueDate);
          const y = d.getFullYear();
          const m = String(d.getMonth() + 1).padStart(2, '0');
          const dy = String(d.getDate()).padStart(2, '0');
          const dStr = `${y}-${m}-${dy}`;
          map[dStr] = (map[dStr] || 0) + 1;
        }
      });
    });

    return map;
  }, [activeDecksList, getDeckStats]);

  const nextUpcomingExam = useMemo(() => {
    const todayStr = getTodayStr();
    const futureDates = Object.keys(eventsMap)
      .filter((d) => d >= todayStr)
      .sort();

    const upcomingExams: { dateStr: string; exam: CalendarEventItem }[] = [];
    for (const dateStr of futureDates) {
      const items = Array.isArray(eventsMap[dateStr]) ? eventsMap[dateStr] : [];
      items
        .filter((i) => i.type === 'exam')
        .forEach((exam) => upcomingExams.push({ dateStr, exam }));
    }
    if (upcomingExams.length === 0) return null;
    // Prioriza provas de Alta prioridade caso sejam na mesma semana, ou a mais próxima
    upcomingExams.sort((a, b) => {
      if (a.dateStr !== b.dateStr) return a.dateStr.localeCompare(b.dateStr);
      return (
        PRIORITY_RANK[a.exam.priority || 'normal'] -
        PRIORITY_RANK[b.exam.priority || 'normal']
      );
    });
    return upcomingExams[0];
  }, [eventsMap]);

  const updateEvents = (nextMap: Record<string, CalendarEventItem[]>) => {
    const cleanMap = JSON.parse(JSON.stringify(nextMap));
    if (onUpdateCalendarEvents) {
      onUpdateCalendarEvents(cleanMap);
    }
  };

  const resetFormInputs = (targetDateStr = selectedDate) => {
    setNewItemTitle('');
    setNewItemNotes('');
    setNewItemPriority('normal');
    setNewItemTime('');
    setNewItemLink('');
    setNewItemRecurrence('none');
    const dow = new Date(targetDateStr + 'T12:00:00').getDay();
    setNewItemRecurrenceDays([dow]);
    setEditingItemId(null);
    setEditingOriginDate(null);
    setPendingDeleteKey(null);
  };

  const toggleWeekdaySelection = (dayIndex: number) => {
    setNewItemRecurrenceDays((prev) => {
      if (prev.includes(dayIndex)) {
        if (prev.length === 1) return prev;
        return prev.filter((d) => d !== dayIndex);
      }
      return [...prev, dayIndex].sort((a, b) => a - b);
    });
  };

  const findFirstMatchingDateStr = (
    baseDateStr: string,
    daysOfWeek: number[]
  ): string => {
    if (!daysOfWeek || daysOfWeek.length === 0) return baseDateStr;
    const base = new Date(baseDateStr + 'T12:00:00');
    for (let offset = 0; offset < 7; offset++) {
      const candidate = new Date(base);
      candidate.setDate(base.getDate() + offset);
      if (daysOfWeek.includes(candidate.getDay())) {
        const y = candidate.getFullYear();
        const m = String(candidate.getMonth() + 1).padStart(2, '0');
        const dy = String(candidate.getDate()).padStart(2, '0');
        return `${y}-${m}-${dy}`;
      }
    }
    return baseDateStr;
  };

  const handleSaveCalendarItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;

    const trimmedTime = newItemTime.trim();
    const trimmedNotes = newItemNotes.trim();
    const effectiveRecurrence: CalendarRecurrence =
      newItemType === 'exam' ? 'none' : newItemRecurrence;

    const effectiveDays =
      effectiveRecurrence === 'custom_days'
        ? newItemRecurrenceDays.length > 0
          ? [...newItemRecurrenceDays].sort((a, b) => a - b)
          : [new Date(selectedDate + 'T12:00:00').getDay()]
        : undefined;

    const linkedDeckId = newItemLink.startsWith('deck:')
      ? newItemLink.slice(5)
      : undefined;
    const linkedFolderId = newItemLink.startsWith('folder:')
      ? newItemLink.slice(7)
      : undefined;

    if (editingItemId) {
      const targetOriginDate = editingOriginDate || selectedDate;
      const originItems = Array.isArray(eventsMap[targetOriginDate])
        ? [...eventsMap[targetOriginDate]]
        : [];

      const updated = originItems.map((item) => {
        if (item.id !== editingItemId) return item;
        const updatedItem: CalendarEventItem = {
          id: item.id,
          title: newItemTitle.trim(),
          notes: trimmedNotes || undefined,
          priority: newItemPriority,
          type: newItemType,
          completed: newItemType === 'task' ? !!item.completed : false,
          recurrence: effectiveRecurrence,
        };
        if (effectiveDays) updatedItem.recurrenceDays = effectiveDays;
        if (item.completedDates && effectiveRecurrence !== 'none') {
          updatedItem.completedDates = item.completedDates;
        }
        if (item.excludedDates && effectiveRecurrence !== 'none') {
          updatedItem.excludedDates = item.excludedDates;
        }
        if (trimmedTime) updatedItem.time = trimmedTime;
        if (linkedDeckId) updatedItem.deckId = linkedDeckId;
        if (linkedFolderId) updatedItem.folderId = linkedFolderId;
        return updatedItem;
      });
      updateEvents({ ...eventsMap, [targetOriginDate]: updated });
      resetFormInputs(selectedDate);
      setIsComposerOpen(false);
    } else {
      const startDateStr =
        effectiveRecurrence === 'custom_days' && effectiveDays
          ? findFirstMatchingDateStr(selectedDate, effectiveDays)
          : selectedDate;

      const targetDayItems = Array.isArray(eventsMap[startDateStr])
        ? [...eventsMap[startDateStr]]
        : [];

      const newItem: CalendarEventItem = {
        id: `ev-${Date.now()}`,
        title: newItemTitle.trim(),
        notes: trimmedNotes || undefined,
        priority: newItemPriority,
        type: newItemType,
        completed: false,
        recurrence: effectiveRecurrence,
      };
      if (effectiveDays) newItem.recurrenceDays = effectiveDays;
      if (trimmedTime) newItem.time = trimmedTime;
      if (linkedDeckId) newItem.deckId = linkedDeckId;
      if (linkedFolderId) newItem.folderId = linkedFolderId;

      updateEvents({
        ...eventsMap,
        [startDateStr]: [...targetDayItems, newItem],
      });

      if (startDateStr !== selectedDate) {
        const startObj = new Date(startDateStr + 'T12:00:00');
        setCalendarMonth(
          new Date(startObj.getFullYear(), startObj.getMonth(), 1)
        );
        setSelectedDate(startDateStr);
      }
      resetFormInputs(startDateStr);
      setIsComposerOpen(false);
    }
  };

  // Alterna a prioridade em 1 clique direto no cartão da lista (Baixa -> Média -> Alta)
  const handleCycleItemPriority = (displayItem: DisplayCalendarItem) => {
    const originDate = displayItem.originDate;
    const originItems = Array.isArray(eventsMap[originDate])
      ? eventsMap[originDate]
      : [];
    const currentP: EventPriority = displayItem.priority || 'normal';
    const nextP = PRIORITY_META[currentP].next;

    const updated = originItems.map((item) =>
      item.id === displayItem.id ? { ...item, priority: nextP } : item
    );
    updateEvents({ ...eventsMap, [originDate]: updated });
  };

  const handleToggleTask = (displayItem: DisplayCalendarItem) => {
    const originDate = displayItem.originDate;
    const originItems = Array.isArray(eventsMap[originDate])
      ? eventsMap[originDate]
      : [];
    const isRec = displayItem.recurrence && displayItem.recurrence !== 'none';

    const updated = originItems.map((item) => {
      if (item.id !== displayItem.id) return item;
      if (isRec) {
        const prevDates = new Set(item.completedDates || []);
        if (prevDates.has(selectedDate)) prevDates.delete(selectedDate);
        else prevDates.add(selectedDate);
        return {
          ...item,
          completedDates: Array.from(prevDates),
          completed:
            originDate === selectedDate
              ? prevDates.has(selectedDate)
              : item.completed,
        };
      }
      return { ...item, completed: !item.completed };
    });

    updateEvents({ ...eventsMap, [originDate]: updated });
  };

  const handleDeleteEntireSeries = (displayItem: DisplayCalendarItem) => {
    const originDate = displayItem.originDate;
    const originItems = Array.isArray(eventsMap[originDate])
      ? eventsMap[originDate]
      : [];
    const updated = originItems.filter((item) => item.id !== displayItem.id);
    const nextMap = { ...eventsMap };
    if (updated.length > 0) {
      nextMap[originDate] = updated;
    } else {
      delete nextMap[originDate];
    }
    updateEvents(nextMap);
    setPendingDeleteKey(null);
    if (editingItemId === displayItem.id) {
      resetFormInputs(selectedDate);
    }
  };

  const handleDeleteOnlyThisDate = (displayItem: DisplayCalendarItem) => {
    const originDate = displayItem.originDate;
    const originItems = Array.isArray(eventsMap[originDate])
      ? eventsMap[originDate]
      : [];

    const updated = originItems.map((item) => {
      if (item.id !== displayItem.id) return item;
      const nextExcluded = Array.from(
        new Set([...(item.excludedDates || []), selectedDate])
      );
      return {
        ...item,
        excludedDates: nextExcluded,
      };
    });

    updateEvents({ ...eventsMap, [originDate]: updated });
    setPendingDeleteKey(null);
    if (editingItemId === displayItem.id) {
      resetFormInputs(selectedDate);
    }
  };

  const handleDeleteButtonClick = (displayItem: DisplayCalendarItem) => {
    const isRecurring =
      displayItem.recurrence && displayItem.recurrence !== 'none';
    if (!isRecurring) {
      handleDeleteEntireSeries(displayItem);
      return;
    }
    const key = `${displayItem.originDate}-${displayItem.id}`;
    setPendingDeleteKey((prev) => (prev === key ? null : key));
  };

  const handleStartEditItem = (displayItem: DisplayCalendarItem) => {
    setPendingDeleteKey(null);
    setIsComposerOpen(true);
    setEditingItemId(displayItem.id);
    setEditingOriginDate(displayItem.originDate);
    setNewItemTitle(displayItem.title);
    setNewItemNotes(displayItem.notes || '');
    setNewItemPriority(displayItem.priority || 'normal');
    setNewItemType(displayItem.type || 'task');
    setNewItemTime(displayItem.time || '');
    setNewItemRecurrence(displayItem.recurrence || 'none');
    if (
      displayItem.recurrence === 'custom_days' &&
      Array.isArray(displayItem.recurrenceDays) &&
      displayItem.recurrenceDays.length > 0
    ) {
      setNewItemRecurrenceDays([...displayItem.recurrenceDays]);
    } else {
      setNewItemRecurrenceDays([
        new Date(displayItem.originDate + 'T12:00:00').getDay(),
      ]);
    }
    if (displayItem.deckId) setNewItemLink(`deck:${displayItem.deckId}`);
    else if (displayItem.folderId)
      setNewItemLink(`folder:${displayItem.folderId}`);
    else setNewItemLink('');
  };

  const handleMoveAllOverdueToToday = () => {
    if (overdueTasks.length === 0) return;
    const todayStr = getTodayStr();
    const nextMap: Record<string, CalendarEventItem[]> = { ...eventsMap };
    const movedItems: CalendarEventItem[] = [];

    overdueTasks.forEach(({ originDate, item }) => {
      const currentList = Array.isArray(nextMap[originDate])
        ? nextMap[originDate]
        : [];
      const filtered = currentList.filter((x) => x.id !== item.id);
      if (filtered.length > 0) nextMap[originDate] = filtered;
      else delete nextMap[originDate];
      movedItems.push({ ...item, completed: false });
    });

    const todayList = Array.isArray(nextMap[todayStr]) ? nextMap[todayStr] : [];
    nextMap[todayStr] = [...todayList, ...movedItems];
    updateEvents(nextMap);
    setShowOverdueDetails(false);

    const now = new Date();
    setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(todayStr);
    resetFormInputs(todayStr);
  };

  const handleMoveSingleOverdueToToday = (
    originDate: string,
    targetItem: CalendarEventItem
  ) => {
    const todayStr = getTodayStr();
    const nextMap: Record<string, CalendarEventItem[]> = { ...eventsMap };
    const currentList = Array.isArray(nextMap[originDate])
      ? nextMap[originDate]
      : [];
    const filtered = currentList.filter((x) => x.id !== targetItem.id);
    if (filtered.length > 0) nextMap[originDate] = filtered;
    else delete nextMap[originDate];

    const todayList = Array.isArray(nextMap[todayStr]) ? nextMap[todayStr] : [];
    nextMap[todayStr] = [...todayList, { ...targetItem, completed: false }];
    updateEvents(nextMap);
  };

  const handleCompleteSingleOverdue = (
    originDate: string,
    targetItem: CalendarEventItem
  ) => {
    const nextMap: Record<string, CalendarEventItem[]> = { ...eventsMap };
    const currentList = Array.isArray(nextMap[originDate])
      ? nextMap[originDate]
      : [];
    nextMap[originDate] = currentList.map((x) =>
      x.id === targetItem.id ? { ...x, completed: true } : x
    );
    updateEvents(nextMap);
  };

  const resolveLinkedTarget = (item: CalendarEventItem) => {
    if (item.deckId) {
      const deck = validDecks.find((d) => d.id === item.deckId);
      if (!deck) return null;
      const cards = (deck.cards || []).filter((c) => !c.isSuspended);
      const newCardsCount = cards.filter(
        (c) => c.state === 0 || !c.reviews
      ).length;
      const dueCardsCount = getDeckStats
        ? calculateTotalDue(getDeckStats(deck).effectiveStats)
        : cards.filter((c) => checkCardDue(c)).length;
      return {
        kind: 'deck' as const,
        id: deck.id,
        name: deck.name,
        totalCards: cards.length,
        newCardsCount,
        dueCardsCount,
      };
    }
    if (item.folderId) {
      const folder = folders.find((f) => f.id === item.folderId);
      if (!folder) return null;
      const folderDecks = getDecksInFolder
        ? getDecksInFolder(folder.id).filter((d) => !d.isIgnored)
        : validDecks.filter((d) => d.parentId === folder.id && !d.isIgnored);
      const cards = folderDecks
        .flatMap((d) => d.cards || [])
        .filter((c) => !c.isSuspended);
      const newCardsCount = cards.filter(
        (c) => c.state === 0 || !c.reviews
      ).length;
      const dueCardsCount = getDeckStats
        ? folderDecks.reduce(
            (sum, d) => sum + calculateTotalDue(getDeckStats(d).effectiveStats),
            0
          )
        : cards.filter((c) => checkCardDue(c)).length;
      return {
        kind: 'folder' as const,
        id: folder.id,
        name: folder.name,
        totalCards: cards.length,
        newCardsCount,
        dueCardsCount,
      };
    }
    return null;
  };

  // Cálculo inteligente de ritmo de prova levando em conta a Prioridade escolhida:
  // - Alta: reserva margem de segurança de 2 dias antes da prova para revisão final
  // - Média: distribui até a véspera
  // - Baixa: ritmo flexível / simulado leve
  const getExamMetrics = (examDateStr: string, item: CalendarEventItem) => {
    const todayStr = getTodayStr();
    const todayNoon = new Date(todayStr + 'T12:00:00');
    const examNoon = new Date(examDateStr + 'T12:00:00');
    const daysLeft = Math.round(
      (examNoon.getTime() - todayNoon.getTime()) / 86400000
    );
    const target = resolveLinkedTarget(item);
    const newCardsCount = target ? target.newCardsCount : 0;
    const p = item.priority || 'normal';

    const studyWindowDays =
      p === 'high' && daysLeft > 2
        ? daysLeft - 2
        : Math.max(daysLeft, 1);

    const newPerDay =
      daysLeft > 0 && newCardsCount > 0
        ? Math.ceil(newCardsCount / studyWindowDays)
        : 0;

    return {
      daysLeft,
      target,
      newCardsCount,
      newPerDay,
      hasSafetyBuffer: p === 'high' && daysLeft > 2,
    };
  };

  const renderCalendar = () => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();

    const prevPeriod = () => {
      if (calendarViewMode === 'week') {
        const cur = new Date(selectedDate + 'T12:00:00');
        cur.setDate(cur.getDate() - 7);
        const y = cur.getFullYear();
        const m = String(cur.getMonth() + 1).padStart(2, '0');
        const d = String(cur.getDate()).padStart(2, '0');
        const nextStr = `${y}-${m}-${d}`;
        setSelectedDate(nextStr);
        setCalendarMonth(new Date(y, cur.getMonth(), 1));
      } else {
        setCalendarMonth(new Date(year, month - 1, 1));
      }
    };

    const nextPeriod = () => {
      if (calendarViewMode === 'week') {
        const cur = new Date(selectedDate + 'T12:00:00');
        cur.setDate(cur.getDate() + 7);
        const y = cur.getFullYear();
        const m = String(cur.getMonth() + 1).padStart(2, '0');
        const d = String(cur.getDate()).padStart(2, '0');
        const nextStr = `${y}-${m}-${d}`;
        setSelectedDate(nextStr);
        setCalendarMonth(new Date(y, cur.getMonth(), 1));
      } else {
        setCalendarMonth(new Date(year, month + 1, 1));
      }
    };

    const todayStr = getTodayStr();
    const todayStart = new Date(new Date().setHours(0, 0, 0, 0));
    const nowDate = new Date();
    const isCurrentMonthView =
      year === nowDate.getFullYear() && month === nowDate.getMonth();

    let monthTotalRevisions = 0;
    let monthActiveDays = 0;
    let monthCompletedTasks = 0;

    for (let d = 1; d <= daysInMonth; d++) {
      const y = year;
      const m = String(month + 1).padStart(2, '0');
      const dy = String(d).padStart(2, '0');
      const dStr = `${y}-${m}-${dy}`;
      const c = getDailyCount(dStr);
      monthTotalRevisions += c;
      if (c > 0) monthActiveDays++;
      const dItems = getItemsForDate(dStr);
      monthCompletedTasks += dItems.filter(
        (i) => i.type === 'task' && i.isCompletedOnDate
      ).length;
    }

    const buildDayCell = (dateObj: Date, tallMode = false) => {
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const dy = String(dateObj.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${dy}`;
      const dayNum = dateObj.getDate();

      const count = getDailyCount(dateStr);
      const forecastCount = forecastByDateStr[dateStr] || 0;
      const isToday = dateStr === todayStr;
      const isFuture = dateStr > todayStr;
      const isSelected = dateStr === selectedDate;
      const isRecovered = streakRecoveries.includes(dateStr);
      const isCompleted = count > 0 || isRecovered;

      const dayItems = getItemsForDate(dateStr);
      const pendingItems = dayItems.filter((i) => !i.isCompletedOnDate);
      const hasHighPriorityPending = pendingItems.some(
        (i) => i.priority === 'high'
      );
      const hasNormalPriorityPending = pendingItems.some(
        (i) => (i.priority || 'normal') === 'normal'
      );
      const hasLowPriorityPending = pendingItems.some(
        (i) => i.priority === 'low'
      );
      const examsCount = dayItems.filter((i) => i.type === 'exam').length;

      let cellClasses = 'app-inset border text-slate-200 hover:opacity-95';
      if (isCompleted) {
        if (count === 0 && isRecovered) {
          cellClasses = 'glass-pill-accent';
        } else {
          const lv = getHeatmapLevel(count, annualHeatmapData.thresholds);
          if (lv <= 1) {
            cellClasses = 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400';
          } else if (lv === 2) {
            cellClasses = 'bg-emerald-500/20 border-emerald-500/35 text-emerald-400';
          } else if (lv === 3) {
            cellClasses = 'bg-emerald-500/30 border-emerald-500/50 text-emerald-300 font-semibold';
          } else if (lv === 4) {
            cellClasses = 'bg-emerald-500/40 border-emerald-400/65 text-emerald-200 font-bold';
          } else if (lv === 5) {
            cellClasses = 'bg-emerald-500/55 border-emerald-300/80 text-white font-bold';
          } else {
            cellClasses = 'bg-emerald-400/65 border-emerald-200 text-white font-bold shadow-[0_0_12px_rgba(52,211,153,0.35)]';
          }
        }
      } else if (examsCount > 0) {
        cellClasses = 'bg-purple-500/15 border-purple-400/40 text-purple-300';
      } else if (hasHighPriorityPending) {
        cellClasses = 'bg-rose-500/10 border-rose-400/40 text-slate-100';
      }

      return (
        <div
          key={dateStr}
          tabIndex={0}
          onClick={() => {
            setSelectedDate(dateStr);
            resetFormInputs(dateStr);
          }}
          className={`relative flex flex-col justify-between p-2 ${
            tallMode ? 'min-h-[132px]' : 'h-14 sm:h-[66px]'
          } w-full rounded-xl border transition-all group cursor-pointer focus:outline-none ${cellClasses} ${
            isSelected ? 'z-10' : ''
          }`}
          style={
            isSelected
              ? {
                  borderColor: 'var(--accent-primary)',
                  boxShadow:
                    '0 0 0 2px var(--accent-primary), 0 8px 18px -8px var(--accent-glow)',
                }
              : undefined
          }
        >
          <div className="flex items-center justify-between gap-1 w-full">
            <span
              className={`text-xs sm:text-[13px] font-semibold leading-none tabular-nums ${
                isToday ? 't-accent-strong font-bold' : 'text-slate-100'
              }`}
            >
              {dayNum}
            </span>

            {isToday && (
              <span
                className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  boxShadow: '0 0 6px var(--accent-glow)',
                }}
                title="Hoje"
              />
            )}
          </div>

          {tallMode && dayItems.length > 0 && (
            <div className="flex flex-col gap-1 my-1 overflow-hidden">
              {dayItems.slice(0, 3).map((ev) => {
                const pMeta = PRIORITY_META[ev.priority || 'normal'];
                return (
                  <div
                    key={`${ev.originDate}-${ev.id}`}
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded app-inset border ${pMeta.stripeCls} truncate ${
                      ev.isCompletedOnDate ? 'line-through opacity-50' : 'text-slate-100'
                    }`}
                  >
                    {ev.title}
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between gap-1 w-full mt-auto">
            {count > 0 ? (
              <span className="text-[10px] font-semibold text-emerald-400 leading-none tabular-nums">
                {count}r
              </span>
            ) : isFuture && forecastCount > 0 ? (
              <span className="text-[10px] font-medium text-slate-400 leading-none tabular-nums">
                +{forecastCount}
              </span>
            ) : (
              <span />
            )}

            {/* Indicadores discretos de tarefas e provas no rodapé da célula */}
            <div className="flex items-center gap-1">
              {examsCount > 0 && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-purple-400"
                  title="Prova agendada"
                />
              )}
              {hasHighPriorityPending && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-rose-500"
                  title="Prioridade Alta"
                />
              )}
              {hasNormalPriorityPending && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-amber-400"
                  title="Prioridade Média"
                />
              )}
              {hasLowPriorityPending && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-teal-400"
                  title="Prioridade Baixa"
                />
              )}
            </div>
          </div>
        </div>
      );
    };

    const monthCells: React.ReactNode[] = [];
    for (let i = 0; i < firstDay; i++) {
      monthCells.push(<div key={`empty-${i}`} className="p-1.5" />);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      monthCells.push(buildDayCell(new Date(year, month, d, 12, 0, 0), false));
    }

    const selectedDateObj = new Date(selectedDate + 'T12:00:00');
    const weekStartObj = new Date(selectedDateObj);
    weekStartObj.setDate(selectedDateObj.getDate() - selectedDateObj.getDay());
    const weekCells: React.ReactNode[] = [];
    for (let i = 0; i < 7; i++) {
      const wd = new Date(weekStartObj);
      wd.setDate(weekStartObj.getDate() + i);
      weekCells.push(buildDayCell(wd, true));
    }

    const allSelectedDayItems = getItemsForDate(selectedDate);
    const filteredDayItems =
      priorityFilter === 'all'
        ? allSelectedDayItems
        : allSelectedDayItems.filter(
            (i) => (i.priority || 'normal') === priorityFilter
          );

    const selectedIsPast = selectedDateObj < todayStart;
    const selectedIsFuture = selectedDate > todayStr;
    const selectedIsToday = selectedDate === todayStr;
    const selectedCount = getDailyCount(selectedDate);
    const selectedForecastCount = forecastByDateStr[selectedDate] || 0;
    const todayDueCardsCount = activeDecksList.reduce((acc, d) => {
      const s = getDeckStats
        ? getDeckStats(d).effectiveStats
        : getCardStats(d.cards);
      return acc + s.new + s.learning + s.review;
    }, 0);
    const selectedIsRecovered = streakRecoveries.includes(selectedDate);
    const selectedCanRecover =
      selectedIsPast && selectedCount === 0 && !selectedIsRecovered;
    const formattedSelectedDate = selectedDate.split('-').reverse().join('/');
    const selectedWeekdayName = WEEKDAY_FULL[selectedDateObj.getDay()];

    return (
      <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border relative space-y-5">
        {/* ===================== BARRA SUPERIOR UNIFICADA ===================== */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 pb-4 border-b app-divider">
          <div className="min-w-0">
            <h3 className="text-[17px] font-semibold t-main tracking-[-0.015em]">
              Calendário & Rotina
            </h3>
            <p className="text-xs t-muted mt-0.5">
              Organize revisões previstas, tarefas e provas em um só lugar
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex glass-segment p-1 rounded-xl gap-1 h-9 items-center">
              <button
                type="button"
                onClick={() => setCalendarViewMode('month')}
                className={`h-7 px-2.5 rounded-[7px] text-xs font-semibold border transition-all ${
                  calendarViewMode === 'month'
                    ? 'glass-segment-active'
                    : 'border-transparent t-muted app-row-hover'
                }`}
              >
                Mês
              </button>
              <button
                type="button"
                onClick={() => setCalendarViewMode('week')}
                className={`h-7 px-2.5 rounded-[7px] text-xs font-semibold border transition-all ${
                  calendarViewMode === 'week'
                    ? 'glass-segment-active'
                    : 'border-transparent t-muted app-row-hover'
                }`}
              >
                Semana
              </button>
            </div>

            <div className="flex items-center gap-0.5 app-inset p-0.5 rounded-xl border h-9">
              <button
                type="button"
                onClick={prevPeriod}
                className="app-icon-btn"
                style={{ width: 30, height: 30, borderRadius: 8 }}
                title="Período anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs sm:text-[13px] font-semibold t-main px-2 min-w-[122px] text-center">
                {MONTH_NAMES[month]} {year}
              </span>
              <button
                type="button"
                onClick={nextPeriod}
                className="app-icon-btn"
                style={{ width: 30, height: 30, borderRadius: 8 }}
                title="Próximo período"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {(selectedDate !== todayStr || !isCurrentMonthView) && (
              <button
                type="button"
                onClick={() => {
                  const current = new Date();
                  setCalendarMonth(
                    new Date(current.getFullYear(), current.getMonth(), 1)
                  );
                  setSelectedDate(todayStr);
                  resetFormInputs(todayStr);
                }}
                className="app-btn-secondary h-9 px-3 rounded-xl text-xs font-semibold"
              >
                Hoje
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsComposerOpen((prev) => !prev)}
              className="app-btn-primary h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Novo compromisso</span>
            </button>
          </div>
        </div>

        {/* ===================== CORPO: GRADE MENSAL + PAINEL DO DIA ===================== */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 xl:gap-6 items-start">
          {/* COLUNA ESQUERDA: KPIs COMPACTOS + GRADE */}
          <div className="xl:col-span-7 flex flex-col gap-4">
            {/* Faixa horizontal enxuta de KPIs do mês */}
            <div className="app-inset border rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="text-[15px] font-semibold text-emerald-400 tabular-nums">
                  {monthTotalRevisions}
                </span>
                <span className="text-xs t-muted">revisões no mês</span>
              </div>

              <div className="hidden sm:block h-4 w-px app-divider-bg" />

              <div className="flex items-center gap-2">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
                <span className="text-[15px] font-semibold t-main tabular-nums">
                  {monthActiveDays}
                  <span className="text-xs font-medium t-faint">
                    /{daysInMonth}
                  </span>
                </span>
                <span className="text-xs t-muted">dias ativos</span>
              </div>

              <div className="hidden sm:block h-4 w-px app-divider-bg" />

              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                <span className="text-[15px] font-semibold text-amber-400 tabular-nums">
                  {monthCompletedTasks}
                </span>
                <span className="text-xs t-muted">tarefas feitas</span>
              </div>
            </div>

            <div>
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2">
                {WEEKDAY_SHORT.map((day) => (
                  <div
                    key={day}
                    className="text-center text-[10.5px] font-semibold t-faint uppercase tracking-wider"
                  >
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {calendarViewMode === 'week' ? weekCells : monthCells}
              </div>
            </div>

            {/* Legenda compacta */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t app-divider text-[11px] t-muted">
              <div className="flex flex-wrap items-center gap-3.5 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Alta
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400" /> Média
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-teal-400" /> Baixa
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-purple-400" /> Prova
                </span>
              </div>
              <span className="text-[10.5px] t-faint">
                Nr = feitas · +N = previstas
              </span>
            </div>
          </div>

          {/* COLUNA DIREITA: PAINEL DO DIA SELECIONADO (2 SEÇÕES COMPACTAS) */}
          <div className="xl:col-span-5 flex flex-col gap-3.5 app-inset border rounded-2xl p-4">
            {/* Cabeçalho do dia */}
            <div className="flex items-center justify-between gap-2 pb-3 border-b app-divider">
              <div>
                <span className="app-eyebrow block">
                  {selectedIsToday ? 'Hoje · ' : ''}
                  {selectedWeekdayName}
                </span>
                <h4 className="text-[18px] font-semibold t-main tracking-[-0.02em] mt-0.5 tabular-nums">
                  {formattedSelectedDate}
                </h4>
              </div>

              {selectedIsToday && (
                <span className="app-chip app-chip-accent">Dia atual</span>
              )}
            </div>

            {/* SEÇÃO 1: REVISÕES PREVISTAS DO DIA */}
            <div className="app-surface border rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="app-eyebrow">
                  {selectedIsPast
                    ? 'Revisões do dia'
                    : 'Revisões previstas do dia'}
                </span>
                {selectedIsToday ? (
                  <span
                    className={`app-chip ${
                      todayDueCardsCount > 0 ? 'app-chip-accent' : 'chip-review'
                    }`}
                  >
                    {todayDueCardsCount > 0 ? 'Pendentes' : 'Em dia'}
                  </span>
                ) : selectedIsFuture ? (
                  <span className="app-chip">Previsão FSRS</span>
                ) : (
                  <span
                    className={`app-chip ${
                      selectedCount > 0 ? 'chip-review' : ''
                    }`}
                  >
                    {selectedCount > 0
                      ? 'Concluído'
                      : selectedIsRecovered
                      ? 'Recuperado'
                      : 'Sem revisões'}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  {selectedIsToday ? (
                    <>
                      <div className="flex items-baseline gap-2">
                        <span className="app-display text-[22px]">
                          {todayDueCardsCount}
                        </span>
                        <span className="text-xs t-muted">
                          {todayDueCardsCount === 1
                            ? 'cartão para revisar'
                            : 'cartões para revisar'}
                        </span>
                      </div>
                      <p className="text-[11px] t-muted mt-0.5 tabular-nums">
                        {selectedCount} revisões concluídas hoje
                      </p>
                    </>
                  ) : selectedIsFuture ? (
                    <>
                      <div className="flex items-baseline gap-2">
                        <span className="app-display text-[22px]">
                          {selectedForecastCount}
                        </span>
                        <span className="text-xs t-muted">
                          {selectedForecastCount === 1
                            ? 'revisão prevista'
                            : 'revisões previstas'}
                        </span>
                      </div>
                      <p className="text-[11px] t-muted mt-0.5">
                        Estimativa baseada nos intervalos FSRS ativos
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-baseline gap-2">
                        <span className="app-display text-[22px]">
                          {selectedCount}
                        </span>
                        <span className="text-xs t-muted">
                          {selectedCount === 1
                            ? 'revisão registrada'
                            : 'revisões registradas'}
                        </span>
                      </div>
                      {selectedIsRecovered && selectedCount === 0 && (
                        <p className="text-[11px] t-accent mt-0.5">
                          Dia protegido por recuperação de ofensiva
                        </p>
                      )}
                    </>
                  )}
                </div>

                {selectedIsToday && startReview && (
                  <button
                    type="button"
                    disabled={todayDueCardsCount === 0}
                    onClick={() => startReview(null, false, null, true)}
                    className={`shrink-0 h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                      todayDueCardsCount > 0
                        ? 'app-btn-primary'
                        : 'app-btn-disabled'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" />
                    Revisar
                  </button>
                )}

                {selectedCanRecover && (
                  <button
                    type="button"
                    onClick={() => setStreakRecoveryDate(selectedDate)}
                    className="shrink-0 h-8 px-2.5 rounded-lg text-[11px] font-semibold glass-pill-accent inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity"
                  >
                    <History className="w-3.5 h-3.5" /> Recuperar
                  </button>
                )}
              </div>
            </div>

            {overdueTasks.length > 0 && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-3.5 py-2.5 flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-amber-400">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {overdueTasks.length === 1
                        ? '1 tarefa atrasada'
                        : `${overdueTasks.length} tarefas atrasadas`}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowOverdueDetails((prev) => !prev)}
                      className="text-[11px] font-semibold text-amber-400 px-2 py-0.5 rounded-md bg-amber-500/15"
                    >
                      {showOverdueDetails ? 'Ocultar' : 'Ver'}
                    </button>
                    <button
                      type="button"
                      onClick={handleMoveAllOverdueToToday}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-500 text-slate-950 px-2.5 py-0.5 rounded-md"
                    >
                      Trazer p/ Hoje <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {showOverdueDetails && (
                  <div className="flex flex-col gap-1.5 pt-2 border-t border-amber-500/20 max-h-32 overflow-y-auto custom-scrollbar">
                    {overdueTasks.map(({ originDate, item }) => {
                      const pMeta = PRIORITY_META[item.priority || 'normal'];
                      return (
                        <div
                          key={`${originDate}-${item.id}`}
                          className={`flex items-center justify-between gap-2 app-surface border ${pMeta.stripeCls} rounded-lg px-2.5 py-1.5 text-xs`}
                        >
                          <span className="t-main truncate font-medium">
                            <strong className="text-amber-400 mr-1.5 tabular-nums">
                              {originDate.split('-').reverse().slice(0, 2).join('/')}
                            </strong>
                            {item.title}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                handleCompleteSingleOverdue(originDate, item)
                              }
                              className="p-1 t-muted hover:text-emerald-400"
                              title="Concluir"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleMoveSingleOverdueToToday(originDate, item)
                              }
                              className="text-[10.5px] font-semibold glass-pill-accent px-2 py-0.5 rounded-md"
                            >
                              Hoje
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {nextUpcomingExam && (
              <div
                onClick={() => {
                  const examDate = new Date(
                    nextUpcomingExam.dateStr + 'T12:00:00'
                  );
                  setCalendarMonth(
                    new Date(examDate.getFullYear(), examDate.getMonth(), 1)
                  );
                  setSelectedDate(nextUpcomingExam.dateStr);
                  resetFormInputs(nextUpcomingExam.dateStr);
                }}
                className="flex flex-wrap items-center justify-between gap-2 bg-purple-500/10 hover:bg-purple-500/15 border border-purple-400/30 rounded-xl px-3.5 py-2.5 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <GraduationCap className="w-4 h-4 text-purple-400 shrink-0" />
                  <span className="text-xs font-semibold t-main truncate">
                    {nextUpcomingExam.exam.title}
                  </span>
                </div>
                {(() => {
                  const { daysLeft, newPerDay, hasSafetyBuffer } =
                    getExamMetrics(
                      nextUpcomingExam.dateStr,
                      nextUpcomingExam.exam
                    );
                  return (
                    <div className="flex items-center gap-1.5 text-[10.5px] font-semibold">
                      <span className="bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-md tabular-nums">
                        {daysLeft === 0 ? 'Hoje!' : `${daysLeft}d`}
                      </span>
                      {newPerDay > 0 && (
                        <span
                          className="app-chip chip-review"
                          title={
                            hasSafetyBuffer
                              ? 'Prioridade Alta: inclui margem de 2 dias antes da prova para revisão final'
                              : undefined
                          }
                        >
                          ~{newPerDay} novos/d
                        </span>
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* SEÇÃO 2: COMPROMISSOS & TAREFAS */}
            <div className="app-surface border rounded-xl p-3.5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="app-eyebrow">Compromissos & Tarefas</span>
                  <span className="app-chip">{allSelectedDayItems.length}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsComposerOpen((prev) => !prev)}
                  className="app-btn-soft h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  {isComposerOpen ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" /> Recolher
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" /> Adicionar
                    </>
                  )}
                </button>
              </div>

              {/* Formulário de agendamento */}
              {isComposerOpen && (
                <form
                  onSubmit={handleSaveCalendarItem}
                  className="flex flex-col gap-2.5 app-inset p-3 rounded-xl border"
                >
                {/* Tipo do evento */}
                <div className="grid grid-cols-3 gap-1 glass-segment p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setNewItemType('task')}
                    className={`flex items-center justify-center gap-1.5 h-7 rounded-[7px] text-[11px] font-semibold transition-all ${
                      newItemType === 'task'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : 't-muted app-row-hover border border-transparent'
                    }`}
                  >
                    <CheckSquare className="w-3 h-3" /> Tarefa
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewItemType('reminder')}
                    className={`flex items-center justify-center gap-1.5 h-7 rounded-[7px] text-[11px] font-semibold transition-all ${
                      newItemType === 'reminder'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 't-muted app-row-hover border border-transparent'
                    }`}
                  >
                    <Bell className="w-3 h-3" /> Lembrete
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewItemType('exam');
                      setNewItemRecurrence('none');
                    }}
                    className={`flex items-center justify-center gap-1.5 h-7 rounded-[7px] text-[11px] font-semibold transition-all ${
                      newItemType === 'exam'
                        ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        : 't-muted app-row-hover border border-transparent'
                    }`}
                  >
                    <GraduationCap className="w-3 h-3" /> Prova
                  </button>
                </div>

                {/* Seletor das 3 Prioridades */}
                <div className="space-y-1">
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['low', 'normal', 'high'] as EventPriority[]).map((p) => {
                      const meta = PRIORITY_META[p];
                      const active = newItemPriority === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setNewItemPriority(p)}
                          className={`h-7 px-2 rounded-lg text-[11px] font-semibold border transition-all ${
                            active ? meta.selectorActiveCls : 'app-btn-soft'
                          }`}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10.5px] t-muted px-0.5">
                    {PRIORITY_META[newItemPriority].shortDesc}
                  </p>
                </div>

                <input
                  type="text"
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  placeholder={
                    newItemType === 'task'
                      ? 'Título da tarefa...'
                      : newItemType === 'reminder'
                      ? 'Título do lembrete...'
                      : 'Nome da prova ou avaliação...'
                  }
                  className="app-input-inset w-full h-9 text-xs sm:text-[13px] rounded-xl px-3"
                />

                <div className="relative">
                  <AlignLeft className="w-3.5 h-3.5 t-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                  <input
                    type="text"
                    value={newItemNotes}
                    onChange={(e) => setNewItemNotes(e.target.value)}
                    placeholder="Observação opcional..."
                    className="app-input-inset w-full h-9 text-xs rounded-xl pl-8 pr-3"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <GlassSelect
                    value={newItemLink}
                    onChange={(val) => setNewItemLink(val)}
                    variant="inset"
                    size="sm"
                    className="w-full"
                    menuMinWidth={220}
                    options={[
                      { value: '', label: 'Sem vínculo' },
                    ]}
                    groups={[
                      ...(folders.length > 0
                        ? [
                            {
                              label: 'Coleções',
                              options: folders.map((f) => ({
                                value: `folder:${f.id}`,
                                label: f.name,
                              })),
                            },
                          ]
                        : []),
                      ...(activeDecksList.length > 0
                        ? [
                            {
                              label: 'Baralhos',
                              options: activeDecksList.map((d) => ({
                                value: `deck:${d.id}`,
                                label: d.name,
                              })),
                            },
                          ]
                        : []),
                    ]}
                  />

                  {newItemType !== 'exam' ? (
                    <GlassSelect
                      value={newItemRecurrence}
                      onChange={(val) => {
                        const nextRec = val as CalendarRecurrence;
                        setNewItemRecurrence(nextRec);
                        if (
                          nextRec === 'custom_days' &&
                          newItemRecurrenceDays.length === 0
                        ) {
                          setNewItemRecurrenceDays([
                            new Date(selectedDate + 'T12:00:00').getDay(),
                          ]);
                        }
                      }}
                      variant="inset"
                      size="sm"
                      className="w-full"
                      options={[
                        { value: 'none', label: 'Não se repete' },
                        { value: 'daily', label: 'Diariamente' },
                        { value: 'weekdays', label: 'Seg–Sex' },
                        { value: 'weekly', label: 'Semanalmente' },
                        { value: 'custom_days', label: 'Dias específicos' },
                      ]}
                    />
                  ) : (
                    <div />
                  )}
                </div>

                {newItemType !== 'exam' && newItemRecurrence === 'custom_days' && (
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {WEEKDAY_SHORT.map((label, idx) => {
                      const active = newItemRecurrenceDays.includes(idx);
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggleWeekdaySelection(idx)}
                          className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold border transition-all ${
                            active ? 'glass-segment-active' : 'app-btn-soft'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <input
                    type="time"
                    value={newItemTime}
                    onChange={(e) => setNewItemTime(e.target.value)}
                    className="app-input-inset h-8 text-xs rounded-lg px-2.5 tabular-nums"
                    title="Horário opcional"
                  />

                  <div className="flex items-center gap-1.5">
                    {editingItemId && (
                      <button
                        type="button"
                        onClick={() => resetFormInputs(selectedDate)}
                        className="app-btn-secondary h-8 px-3 text-xs font-medium rounded-lg"
                      >
                        Cancelar
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={!newItemTitle.trim()}
                      className={`h-8 px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                        newItemTitle.trim()
                          ? 'app-btn-primary'
                          : 'app-btn-disabled'
                      }`}
                    >
                      {editingItemId ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Salvar
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Agendar
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Barra de Filtro e Ordenação por Prioridade */}
            {allSelectedDayItems.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'all', label: 'Todas' },
                      { id: 'high', label: 'Alta' },
                      { id: 'normal', label: 'Média' },
                      { id: 'low', label: 'Baixa' },
                    ] as { id: 'all' | EventPriority; label: string }[]
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setPriorityFilter(f.id)}
                      className={`h-7 px-2 rounded-lg text-[11px] font-semibold border transition-all ${
                        priorityFilter === f.id
                          ? 'glass-segment-active'
                          : 't-muted border-transparent app-row-hover'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setAgendaSortBy((prev) =>
                      prev === 'priority' ? 'time' : 'priority'
                    )
                  }
                  className="app-btn-secondary inline-flex items-center gap-1 text-[11px] font-medium h-7 px-2 rounded-lg"
                  title="Alternar ordenação da lista"
                >
                  <ArrowUpDown className="w-3 h-3" />
                  {agendaSortBy === 'priority' ? 'Por Prioridade' : 'Por Horário'}
                </button>
              </div>
            )}

            {/* Lista de compromissos do dia */}
            <div className="flex flex-col gap-2 max-h-[320px] overflow-y-auto custom-scrollbar pr-0.5">
              {filteredDayItems.length === 0 ? (
                <div className="app-inset border rounded-xl px-3.5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium t-sec">
                      {allSelectedDayItems.length > 0
                        ? 'Nenhum item nesta prioridade'
                        : 'Nenhum compromisso agendado'}
                    </p>
                    <p className="text-[11px] t-muted mt-0.5">
                      {allSelectedDayItems.length > 0
                        ? 'Altere o filtro acima para ver os demais.'
                        : `Organize tarefas, lembretes ou provas para ${formattedSelectedDate}.`}
                    </p>
                  </div>
                  {!isComposerOpen && allSelectedDayItems.length === 0 && (
                    <button
                      type="button"
                      onClick={() => setIsComposerOpen(true)}
                      className="app-btn-secondary shrink-0 h-8 px-2.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5 t-accent-strong" /> Tarefa
                    </button>
                  )}
                </div>
              ) : (
                filteredDayItems.map((item) => {
                  const isTask = item.type === 'task';
                  const isExam = item.type === 'exam';
                  const pKey: EventPriority = item.priority || 'normal';
                  const pMeta = PRIORITY_META[pKey];
                  const hasRecurrence =
                    item.recurrence && item.recurrence !== 'none';
                  const itemKey = `${item.originDate}-${item.id}`;
                  const isConfirmingDelete = pendingDeleteKey === itemKey;
                  const linkedTarget = resolveLinkedTarget(item);
                  const examMetrics = isExam
                    ? getExamMetrics(selectedDate, item)
                    : null;

                  return (
                    <div
                      key={itemKey}
                      className={`flex flex-col gap-1.5 px-3.5 py-2.5 rounded-xl app-surface border ${pMeta.stripeCls} transition-all ${
                        isTask && item.isCompletedOnDate ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5 min-w-0 flex-grow">
                          {isTask ? (
                            <button
                              type="button"
                              onClick={() => handleToggleTask(item)}
                              className={`mt-0.5 shrink-0 ${
                                item.isCompletedOnDate
                                  ? 'text-emerald-400'
                                  : 'text-amber-400'
                              }`}
                            >
                              {item.isCompletedOnDate ? (
                                <CheckSquare className="w-4 h-4" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                          ) : isExam ? (
                            <GraduationCap className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                          ) : (
                            <Bell className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
                          )}

                          <div className="min-w-0 flex-grow">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-xs sm:text-[13px] font-semibold break-words ${
                                  isTask && item.isCompletedOnDate
                                    ? 'line-through t-faint'
                                    : 't-main'
                                }`}
                              >
                                {item.title}
                              </span>

                              <button
                                type="button"
                                onClick={() => handleCycleItemPriority(item)}
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border transition-colors ${pMeta.badgeCls}`}
                                title="Clique para alternar prioridade (Baixa / Média / Alta)"
                              >
                                {pMeta.label}
                              </button>
                            </div>

                            {item.notes && (
                              <p className="text-[11.5px] t-muted mt-0.5 leading-snug">
                                {item.notes}
                              </p>
                            )}

                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                              {item.time && (
                                <span className="app-chip gap-1">
                                  <Clock className="w-2.5 h-2.5" />
                                  {item.time}
                                </span>
                              )}
                              {hasRecurrence && (
                                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                                  <Repeat className="w-2.5 h-2.5" />
                                  {formatRecurrenceBadge(item)}
                                </span>
                              )}
                              {linkedTarget && (
                                <span className="app-chip gap-1">
                                  {linkedTarget.kind === 'deck' ? (
                                    <BookOpen className="w-2.5 h-2.5 t-accent-strong" />
                                  ) : (
                                    <FolderIcon className="w-2.5 h-2.5 t-accent-strong" />
                                  )}
                                  {linkedTarget.name}
                                </span>
                              )}
                              {isExam &&
                                examMetrics &&
                                linkedTarget &&
                                examMetrics.daysLeft > 0 &&
                                examMetrics.newPerDay > 0 && (
                                  <span className="app-chip chip-review">
                                    ~{examMetrics.newPerDay} novos/dia
                                    {examMetrics.hasSafetyBuffer
                                      ? ' (c/ margem)'
                                      : ''}
                                  </span>
                                )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {linkedTarget && startReview && (
                            <button
                              type="button"
                              onClick={() => {
                                if (linkedTarget.kind === 'deck') {
                                  startReview(linkedTarget.id, false, null);
                                } else {
                                  startReview(null, false, linkedTarget.id);
                                }
                              }}
                              disabled={linkedTarget.dueCardsCount === 0}
                              className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                                linkedTarget.dueCardsCount > 0
                                  ? 'app-btn-primary'
                                  : 'app-btn-disabled'
                              }`}
                              title={
                                linkedTarget.dueCardsCount > 0
                                  ? `Estudar (${linkedTarget.dueCardsCount} pendentes)`
                                  : 'Sem pendentes agora'
                              }
                            >
                              <Play className="w-3 h-3 fill-current" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleStartEditItem(item)}
                            className="app-icon-btn"
                            style={{ width: 28, height: 28, borderRadius: 8 }}
                            title="Editar"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteButtonClick(item)}
                            className="app-icon-btn is-danger"
                            style={{ width: 28, height: 28, borderRadius: 8 }}
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isConfirmingDelete && hasRecurrence && (
                        <div className="flex flex-wrap items-center justify-between gap-2 bg-rose-500/10 border border-rose-500/30 rounded-xl px-2.5 py-2 text-[11px] mt-1">
                          <span className="text-rose-400 font-semibold">
                            Excluir recorrência:
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDeleteOnlyThisDate(item)}
                              className="app-btn-secondary h-7 px-2.5 rounded-lg font-semibold"
                            >
                              Só hoje
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEntireSeries(item)}
                              className="app-btn-danger h-7 px-2.5 rounded-lg font-semibold"
                            >
                              Série toda
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const masteryData = useMemo(() => {
    const gCards = activeDecksList.flatMap((d) => d.cards || []);
    const gStats = getCardStats(gCards);
    const totalC = gCards.length || 1;
    const masteryPct =
      gCards.length > 0 ? Math.round((gStats.learned / totalC) * 100) : 0;
    return { gCardsCount: gCards.length, gStats, totalC, masteryPct };
  }, [activeDecksList]);

  const renderMastery = () => {
    const { gCardsCount, gStats, totalC, masteryPct } = masteryData;

    return (
      <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border flex flex-col h-full justify-between">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[16px] font-semibold t-main tracking-[-0.015em] flex items-center gap-2">
            <PieChart className="w-4 h-4 text-cyan-400" /> Domínio Global
          </h3>
          <span className="app-chip px-2.5 h-6">{gCardsCount} cartões</span>
        </div>

        <div className="flex items-center gap-5 my-2">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
              <circle
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                className="app-ring-track"
                strokeWidth="3.2"
              />
              {masteryPct > 0 && (
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  className="app-ring-value"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeDasharray={`${masteryPct}, 100`}
                />
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="app-display text-[18px]">{masteryPct}%</span>
              <span className="text-[9.5px] font-medium t-muted mt-0.5">
                Prontos
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 flex-grow">
            {[
              { label: 'Novos', val: gStats.new, color: 'text-blue-400', dot: 'dot-new' },
              { label: 'Aprender', val: gStats.learning, color: 'text-rose-400', dot: 'dot-learn' },
              { label: 'Revisar', val: gStats.review, color: 'text-emerald-400', dot: 'dot-review' },
              { label: 'Prontos', val: gStats.learned, color: 'text-cyan-400', dot: 'bg-cyan-400' },
            ].map((st) => (
              <div
                key={st.label}
                className="app-inset border rounded-xl px-3 py-2"
              >
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-medium t-muted">
                  <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                  {st.label}
                </span>
                <span className={`app-display text-[17px] block mt-1 ${st.color}`}>
                  {st.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full flex h-2 rounded-full overflow-hidden app-inset border app-divider mt-4">
          <div
            className="bg-blue-500"
            style={{ width: `${(gStats.new / totalC) * 100}%` }}
          />
          <div
            className="bg-rose-500"
            style={{ width: `${(gStats.learning / totalC) * 100}%` }}
          />
          <div
            className="bg-emerald-500"
            style={{ width: `${(gStats.review / totalC) * 100}%` }}
          />
          <div
            className="bg-cyan-500"
            style={{ width: `${(gStats.learned / totalC) * 100}%` }}
          />
        </div>
      </div>
    );
  };

  const forecastData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endOfToday = new Date(today);
    endOfToday.setHours(23, 59, 59, 999);

    let bucketCount = 7;
    const buckets: {
      date?: number;
      month?: number;
      year?: number;
      count: number;
      label: string;
    }[] = [];

    if (forecastPeriod === 'week' || forecastPeriod === 'month') {
      bucketCount = forecastPeriod === 'week' ? 7 : 30;
      for (let i = 0; i < bucketCount; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const day = String(d.getDate()).padStart(2, '0');
        const mo = String(d.getMonth() + 1).padStart(2, '0');
        const label =
          i === 0
            ? 'Hoje'
            : forecastPeriod === 'week'
            ? d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
            : `${day}/${mo}`;
        buckets.push({ date: d.getTime(), count: 0, label });
      }
    } else {
      bucketCount = 12;
      for (let i = 0; i < bucketCount; i++) {
        const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
        buckets.push({
          month: d.getMonth(),
          year: d.getFullYear(),
          count: 0,
          label: d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
        });
      }
    }

    activeDecksList.forEach((deck) => {
      const fractional = getDeckStats ? getDeckStats(deck) : null;
      (deck.cards || []).forEach((c) => {
        if (c.isSuspended) return;
        const isNewCard = c.state === 0 || !c.reviews;
        if (
          isNewCard &&
          fractional &&
          fractional.waitingNewCount > 0 &&
          !fractional.releasedNewIds.has(c.id)
        ) {
          return;
        }
        const isDueNow = checkCardDue(c);
        const isDueToday =
          !isCardBuried(c) &&
          (!c.dueDate || isDueNow || c.dueDate <= endOfToday.getTime());

        if (isDueToday) {
          if (forecastPeriod === 'week' || forecastPeriod === 'month') {
            buckets[0].count++;
          } else {
            const bIdx = buckets.findIndex(
              (b) => b.month === today.getMonth() && b.year === today.getFullYear()
            );
            if (bIdx !== -1) buckets[bIdx].count++;
          }
        } else if (c.dueDate) {
          const cDateStart = new Date(c.dueDate);
          cDateStart.setHours(0, 0, 0, 0);

          if (forecastPeriod === 'week' || forecastPeriod === 'month') {
            const diffDays = Math.round(
              (cDateStart.getTime() - today.getTime()) / 86400000
            );
            if (diffDays >= 0 && diffDays < bucketCount) {
              buckets[diffDays].count++;
            }
          } else {
            const bIdx = buckets.findIndex(
              (b) =>
                b.month === cDateStart.getMonth() &&
                b.year === cDateStart.getFullYear()
            );
            if (bIdx !== -1) buckets[bIdx].count++;
          }
        }
      });
    });

    const max = Math.max(...buckets.map((b) => b.count), 10);
    return { buckets, max };
  }, [activeDecksList, forecastPeriod, getDeckStats]);

  const renderForecast = () => {
    const { buckets, max } = forecastData;

    return (
      <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border flex flex-col h-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
          <h3 className="text-[16px] font-semibold t-main tracking-[-0.015em] flex items-center gap-2">
            <BarChart2 className="w-4 h-4 t-accent-strong" /> Previsão de Carga
          </h3>

          <div className="flex items-center gap-1 glass-segment rounded-xl text-xs p-1 h-9">
            {[
              { id: 'week', label: '7 Dias' },
              { id: 'month', label: '30 Dias' },
              { id: 'year', label: '1 Ano' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setForecastPeriod(p.id)}
                className={`h-7 px-3 rounded-[7px] font-semibold border transition-all ${
                  forecastPeriod === p.id
                    ? 'glass-segment-active'
                    : 'border-transparent t-muted app-row-hover'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-end justify-between flex-grow min-h-[180px] gap-1.5 relative mt-auto chart-scroll-container overflow-x-auto pb-2 pt-10">
          <div
            className={`flex items-end justify-between h-full w-full gap-1.5 px-2 ${
              forecastPeriod === 'month' ? 'min-w-[580px]' : 'min-w-full'
            }`}
          >
            {buckets.map((b, i) => {
              const height = Math.max((b.count / max) * 100, 5);
              const showLabel = forecastPeriod !== 'month' || i % 3 === 0;
              return (
                <div
                  key={i}
                  className="relative flex flex-col items-center flex-1 min-w-0 h-full justify-end group/bar"
                >
                  <div className="absolute bottom-full mb-2 opacity-0 group-hover/bar:opacity-100 transition-opacity app-menu t-main text-xs font-semibold px-2.5 py-1 rounded-xl pointer-events-none whitespace-nowrap z-50 tabular-nums">
                    {b.count} cartões ({b.label})
                  </div>

                  <div className="w-full max-w-[34px] relative flex items-end justify-center flex-grow app-inset rounded-t-xl border border-b-0 overflow-hidden">
                    <div
                      className="w-full rounded-t-xl transition-all duration-300"
                      style={{
                        height: `${height}%`,
                        background:
                          'linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0) 45%), var(--accent-primary)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.32)',
                      }}
                    />
                  </div>
                  <div className="relative w-full h-4 mt-2 flex items-center justify-center">
                    {showLabel && (
                      <span className="absolute text-[10px] font-medium t-faint uppercase whitespace-nowrap">
                        {b.label}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  const annualHeatmapData = useMemo(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const totalDays = 365;
    const startDay = new Date(today);
    startDay.setDate(today.getDate() - (totalDays - 1));
    const recoverySet = new Set(streakRecoveries || []);

    const startDayOfWeek = startDay.getDay();
    const cells: any[] = [];
    for (let i = 0; i < startDayOfWeek; i++) {
      cells.push({ empty: true, key: `pad-${i}` });
    }

    let studiedDaysYear = 0;
    let totalYearRevisions = 0;
    let maxDailyYear = 0;
    const weekdayTotals = [0, 0, 0, 0, 0, 0, 0];

    for (let i = 0; i < totalDays; i++) {
      const d = new Date(startDay);
      d.setDate(startDay.getDate() + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dy = String(d.getDate()).padStart(2, '0');
      const dateStr = `${y}-${m}-${dy}`;
      const count = getDailyCount(dateStr);
      const isRecovered = recoverySet.has(dateStr);

      if (count > 0) {
        studiedDaysYear++;
        totalYearRevisions += count;
        if (count > maxDailyYear) maxDailyYear = count;
        weekdayTotals[d.getDay()] += count;
      }

      cells.push({
        empty: false,
        key: dateStr,
        labelDate: `${dy}/${m}/${y}`,
        count,
        isRecovered,
        month: d.getMonth(),
        dayOfMonth: d.getDate(),
      });
    }

    const weeks: any[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      weeks.push(cells.slice(i, i + 7));
    }

    let bestDowIndex = -1;
    let bestDowTotal = 0;
    for (let d = 0; d < 7; d++) {
      if (weekdayTotals[d] > bestDowTotal) {
        bestDowTotal = weekdayTotals[d];
        bestDowIndex = d;
      }
    }
    const bestDayName =
      bestDowIndex !== -1 ? WEEKDAY_FULL[bestDowIndex] : 'Sem dados';
    const annualConsistencyPct = Math.round((studiedDaysYear / totalDays) * 100);
    const thresholds = computeHeatmapThresholds(dailyGoal, maxDailyYear);

    return {
      weeks,
      studiedDaysYear,
      totalYearRevisions,
      bestDayName,
      annualConsistencyPct,
      maxDailyYear,
      thresholds,
    };
  }, [activityMap, streakRecoveries, dailyGoal]);

  return (
    <div className="space-y-6 sm:space-y-8 pb-6 animate-in fade-in duration-300">
      <div>
        <p className="text-[13px] font-medium t-muted">
          Rotina, metas e constância anual
        </p>
        <h1 className="mt-1 text-[30px] sm:text-[34px] font-semibold t-main tracking-[-0.03em] leading-[1.1]">
          Calendário
        </h1>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-5">
        <div className="xl:col-span-3">{renderCalendar()}</div>
        <div className="xl:col-span-1">{renderMastery()}</div>
        <div className="xl:col-span-2">{renderForecast()}</div>
        <div className="xl:col-span-3">
          <AnnualHeatmapCard
            weeks={annualHeatmapData.weeks}
            studiedDaysYear={annualHeatmapData.studiedDaysYear}
            totalYearRevisions={annualHeatmapData.totalYearRevisions}
            bestDayName={annualHeatmapData.bestDayName}
            annualConsistencyPct={annualHeatmapData.annualConsistencyPct}
            currentStreak={calculateStreak()}
            longestStreak={calculateLongestStreak()}
            hasStudiedToday={getDailyCount(getTodayStr()) > 0}
            thresholds={annualHeatmapData.thresholds}
            maxDailyYear={annualHeatmapData.maxDailyYear}
          />
        </div>
      </div>
    </div>
  );
};
