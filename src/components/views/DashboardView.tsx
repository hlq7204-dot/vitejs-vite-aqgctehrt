import React, { useState, useMemo } from 'react';
import {
  SlidersHorizontal,
  Home,
  ChevronRight,
  Folder as FolderIcon,
  Play,
  FastForward,
  MoreVertical,
  Pencil,
  CornerUpRight,
  Trash2,
  FolderPlus,
  BookOpen,
  EyeOff,
  Eye,
  Plus,
  Star,
  Copy,
  Download,
  RotateCcw,
  Search,
  X,
  Volume2,
  CalendarDays,
  CheckSquare,
  Square,
  GraduationCap,
  Bell,
  ArrowRight,
  ArrowUpDown,
  Clock,
  Target,
  Flame,
} from 'lucide-react';
import type {
  ActivityMap,
  CalendarEventItem,
  CalendarRecurrence,
  CardStats,
  CustomStudyConfig,
  Deck,
  EventPriority,
  Folder,
  InterestCategory,
  InterestItem,
  InterestStatus,
  ItemToDelete,
  ItemToMove,
} from '../../types';
import { FOLDER_THEMES, DECK_THEMES } from '../../constants/themes';
import {
  extractItemAccentRgb,
  getCardStyleProps,
} from '../../constants/icons';
import {
  applyDailyNewLimit,
  buildEarliestActivityMap,
  countWeeklyNewCards,
  getCardStats,
  getDeckFractionalStats,
  calculateTotalDue,
  getCurrentWeekRange,
  getGreeting,
  getTodayStr,
  type DeckFractionalStats,
} from '../../utils/helpers';
import { MobileBottomNav } from '../Header';
import { StatsView } from '../stats/StatsWidgets';
import { ReportsView } from './ReportsView';
import { InterestsView } from './InterestsView';
import { GlassSelect } from '../ui/GlassSelect';
import { EmojiIcon, TextWithFlags } from '../ui/EmojiIcon';
import { scoreSmartSearch } from '../../utils/smartSearch';

interface DashboardViewProps {
  mainTab: string;
  setMainTab: (tab: string) => void;
  currentFolderId: string | null;
  setCurrentFolderId: (id: string | null) => void;
  folders: Folder[];
  validDecks: Deck[];
  globalStats: CardStats;
  dailyGoal: number;
  remainingNewQuota?: number | null;
  getDailyCount: (dateStr: string) => number;
  getDecksInFolder: (folderId: string | null) => Deck[];
  getFolderStats: (folderId: string | null) => CardStats;
  getDeckStats?: (deck: Deck) => DeckFractionalStats;
  breadcrumbs: Folder[];
  activeMenuId: string | null;
  setActiveMenuId: (id: string | null) => void;
  openCustomStudyModal: (
    sourceType?: 'all' | 'folder' | 'deck',
    sourceId?: string | null,
    presetOverride?: CustomStudyConfig['preset']
  ) => void;
  setCustomStudyConfig: React.Dispatch<React.SetStateAction<CustomStudyConfig>>;
  setIsCustomStudyModalOpen: (open: boolean) => void;
  startReview: (
    deckId: string | null,
    forceAll?: boolean,
    folderId?: string | null,
    studyAllGlobal?: boolean
  ) => void;
  openEditModal: (
    type: 'folder' | 'deck',
    item: Folder | Deck,
    e: React.MouseEvent
  ) => void;
  onTogglePinItem?: (
    type: 'folder' | 'deck',
    item: Folder | Deck,
    e: React.MouseEvent
  ) => void;
  onDuplicateItem?: (
    type: 'folder' | 'deck',
    item: Folder | Deck,
    e: React.MouseEvent
  ) => void;
  onExportSingleDeck?: (deck: Deck, e: React.MouseEvent) => void;
  onResetDeckProgress?: (deck: Deck, e: React.MouseEvent) => void;
  setItemToMove: (item: ItemToMove | null) => void;
  setMoveTargetFolderId: (id: string | null) => void;
  setIsMoveModalOpen: (open: boolean) => void;
  setItemToDelete: (item: ItemToDelete | null) => void;
  setModalMode: (mode: 'create' | 'edit') => void;
  setModalType: (type: 'folder' | 'deck') => void;
  setNewItemColor: (color: string) => void;
  setIsModalOpen: (open: boolean) => void;
  onOpenCreateModal?: (type: 'folder' | 'deck', parentId?: string | null) => void;
  onOpenDeckDetail: (deckId: string) => void;
  toggleIgnoreDeck: (deck: Deck, e: React.MouseEvent) => void;
  calendarMonth: Date;
  setCalendarMonth: (d: Date) => void;
  streakRecoveries: string[];
  setStreakRecoveryDate: (dateStr: string | null) => void;
  forecastPeriod: string;
  setForecastPeriod: (period: string) => void;
  calculateStreak: () => number;
  calculateLongestStreak: () => number;
  activityMap: ActivityMap;
  reportPeriod: string;
  setReportPeriod: (period: string) => void;
  reportSelectedDeckIds: string[] | null;
  setReportSelectedDeckIds: React.Dispatch<
    React.SetStateAction<string[] | null>
  >;
  desiredRetention: number;
  calendarEvents?: Record<string, CalendarEventItem[]>;
  onUpdateCalendarEvents?: (newEvents: Record<string, CalendarEventItem[]>) => void;
  sortMode?: SortMode;
  setSortMode?: (mode: SortMode) => void;
  interests?: InterestItem[];
  onAddInterest?: (payload: {
    title: string;
    category: InterestCategory;
    status?: InterestStatus;
    notes?: string;
    url?: string;
  }) => void;
  onUpdateInterest?: (item: InterestItem) => void;
  onDeleteInterest?: (id: string) => void;
}

export type SortMode = 'featured' | 'due' | 'name' | 'mastery';

const PRIORITY_RANK: Record<EventPriority, number> = {
  high: 0,
  normal: 1,
  low: 2,
};

// Geometria do anel de progresso da meta diária (apenas apresentação)
const RING_RADIUS = 26;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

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

export const DashboardView: React.FC<DashboardViewProps> = ({
  mainTab,
  setMainTab,
  currentFolderId,
  setCurrentFolderId,
  folders,
  validDecks,
  globalStats,
  dailyGoal,
  remainingNewQuota = null,
  getDailyCount,
  getDecksInFolder,
  getFolderStats,
  getDeckStats,
  breadcrumbs,
  activeMenuId,
  setActiveMenuId,
  openCustomStudyModal,
  startReview,
  openEditModal,
  onTogglePinItem,
  onDuplicateItem,
  onExportSingleDeck,
  onResetDeckProgress,
  setItemToMove,
  setMoveTargetFolderId,
  setIsMoveModalOpen,
  setItemToDelete,
  setModalMode,
  setModalType,
  setNewItemColor,
  setIsModalOpen,
  onOpenCreateModal,
  onOpenDeckDetail,
  toggleIgnoreDeck,
  calendarMonth,
  setCalendarMonth,
  streakRecoveries,
  setStreakRecoveryDate,
  forecastPeriod,
  setForecastPeriod,
  calculateStreak,
  calculateLongestStreak,
  activityMap,
  reportPeriod,
  setReportPeriod,
  reportSelectedDeckIds,
  setReportSelectedDeckIds,
  desiredRetention,
  calendarEvents = {},
  onUpdateCalendarEvents,
  sortMode: controlledSortMode,
  setSortMode: controlledSetSortMode,
  interests = [],
  onAddInterest,
  onUpdateInterest,
  onDeleteInterest,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [internalSortMode, setInternalSortMode] = useState<SortMode>('featured');
  const sortMode = controlledSortMode ?? internalSortMode;
  const setSortMode = controlledSetSortMode ?? setInternalSortMode;

  const todayStr = getTodayStr();
  const currentWeekRange = useMemo(() => getCurrentWeekRange(), [todayStr]);
  const earliestActivityByCardId = useMemo(
    () => buildEarliestActivityMap(activityMap),
    [activityMap]
  );

  const renderWeeklyGoalProgress = (done: number, goal?: number) => {
    if (!goal || goal <= 0) return null;
    const pct = Math.min(100, Math.round((done / goal) * 100));
    const isReached = done >= goal;
    return (
      <div
        className="space-y-1.5"
        title={`Meta semanal (seg–dom): ${done} de ${goal} cartões novos estudados`}
      >
        <div className="flex items-center justify-between gap-2 text-[11px] leading-none">
          <span
            className="inline-flex items-center gap-1.5 font-medium truncate tabular-nums"
            style={{
              color: isReached ? 'var(--chip-review-fg)' : 'var(--text-muted)',
            }}
          >
            <Target
              className="w-3 h-3 shrink-0"
              style={{
                color: isReached
                  ? 'var(--chip-review-fg)'
                  : 'var(--chip-new-fg)',
              }}
            />
            <span className="truncate">
              <strong
                className="font-semibold"
                style={{
                  color: isReached
                    ? 'var(--chip-review-fg)'
                    : 'var(--text-sec)',
                }}
              >
                {done}/{goal}
              </strong>{' '}
              novas esta semana
            </span>
          </span>
          {isReached && (
            <span
              className="text-[10px] font-semibold shrink-0"
              style={{ color: 'var(--chip-review-fg)' }}
            >
              Concluída
            </span>
          )}
        </div>
        <div
          className="w-full rounded-full overflow-hidden"
          style={{
            height: 3,
            backgroundColor: 'var(--ring-track)',
          }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${pct}%`,
              backgroundColor: isReached
                ? 'var(--chip-review-fg)'
                : 'var(--chip-new-fg)',
            }}
          />
        </div>
      </div>
    );
  };

  // Compromissos de hoje já ordenados por Prioridade (Alta -> Média -> Baixa) e Horário
  const todayFocusItems = useMemo(() => {
    const eventsMap =
      calendarEvents &&
      typeof calendarEvents === 'object' &&
      !Array.isArray(calendarEvents)
        ? calendarEvents
        : {};
    const list: (CalendarEventItem & {
      originDate: string;
      isCompletedToday: boolean;
    })[] = [];

    const direct = Array.isArray(eventsMap[todayStr]) ? eventsMap[todayStr] : [];
    direct.forEach((item) => {
      if ((item.excludedDates || []).includes(todayStr)) return;
      const isRec = item.recurrence && item.recurrence !== 'none';
      const isCompletedToday = isRec
        ? (item.completedDates || []).includes(todayStr) || !!item.completed
        : !!item.completed;
      list.push({ ...item, originDate: todayStr, isCompletedToday });
    });

    Object.entries(eventsMap).forEach(([originDate, items]) => {
      if (originDate >= todayStr || !Array.isArray(items)) return;
      items.forEach((item) => {
        if ((item.excludedDates || []).includes(todayStr)) return;
        if (
          matchesRecurrenceOnDate(
            originDate,
            todayStr,
            item.recurrence,
            item.recurrenceDays
          )
        ) {
          list.push({
            ...item,
            originDate,
            isCompletedToday: (item.completedDates || []).includes(todayStr),
          });
        }
      });
    });

    return list.sort((a, b) => {
      if (a.isCompletedToday !== b.isCompletedToday) {
        return a.isCompletedToday ? 1 : -1;
      }
      const pA = PRIORITY_RANK[a.priority || 'normal'];
      const pB = PRIORITY_RANK[b.priority || 'normal'];
      if (pA !== pB) return pA - pB;
      return (a.time || '99:99').localeCompare(b.time || '99:99');
    });
  }, [calendarEvents, todayStr]);

  const handleToggleTodayItem = (target: {
    id: string;
    originDate: string;
    recurrence?: CalendarRecurrence;
  }) => {
    if (!onUpdateCalendarEvents) return;
    const originItems = Array.isArray(calendarEvents[target.originDate])
      ? calendarEvents[target.originDate]
      : [];
    const isRec = target.recurrence && target.recurrence !== 'none';
    const updated = originItems.map((item) => {
      if (item.id !== target.id) return item;
      if (isRec) {
        const prevDates = new Set(item.completedDates || []);
        if (prevDates.has(todayStr)) prevDates.delete(todayStr);
        else prevDates.add(todayStr);
        return {
          ...item,
          completedDates: Array.from(prevDates),
          completed:
            target.originDate === todayStr
              ? prevDates.has(todayStr)
              : item.completed,
        };
      }
      return { ...item, completed: !item.completed };
    });
    onUpdateCalendarEvents({ ...calendarEvents, [target.originDate]: updated });
  };

  const renderStatBadges = (rawStats: CardStats, alreadyCapped = false) => {
    const stats = alreadyCapped
      ? rawStats
      : applyDailyNewLimit(rawStats, remainingNewQuota);
    if (calculateTotalDue(stats) === 0) return null;
    return (
      <div
        className="flex items-center gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        {stats.new > 0 && (
          <span className="app-chip chip-new" title="Novos">
            {stats.new}
          </span>
        )}
        {stats.learning > 0 && (
          <span className="app-chip chip-learn" title="Aprendendo">
            {stats.learning}
          </span>
        )}
        {stats.review > 0 && (
          <span className="app-chip chip-review" title="Para Revisar">
            {stats.review}
          </span>
        )}
      </div>
    );
  };

  const trimmedSearch = searchQuery.trim();

  const folderFullPathMap = useMemo(() => {
    const byId = new Map<string, Folder>();
    folders.forEach((f) => byId.set(f.id, f));
    const map = new Map<string, string>();
    folders.forEach((f) => {
      const parts: string[] = [];
      let curr: string | null = f.id;
      const seen = new Set<string>();
      while (curr && !seen.has(curr)) {
        seen.add(curr);
        const node = byId.get(curr);
        if (!node) break;
        parts.unshift(node.name);
        curr = node.parentId;
      }
      map.set(f.id, parts.join(' '));
    });
    return map;
  }, [folders]);

  const displayedFolders = useMemo(() => {
    const scoreById = new Map<string, number>();
    const base = trimmedSearch
      ? folders.filter((f) => {
          const s = scoreSmartSearch(trimmedSearch, [
            f.name,
            f.description,
            folderFullPathMap.get(f.id),
          ]);
          if (s > 0) scoreById.set(f.id, s);
          return s > 0;
        })
      : folders.filter((f) => f.parentId === currentFolderId);

    return [...base].sort((a, b) => {
      if (trimmedSearch) {
        const diffScore = (scoreById.get(b.id) || 0) - (scoreById.get(a.id) || 0);
        if (diffScore !== 0) return diffScore;
      }
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
        return a.isPinned ? -1 : 1;
      }
      if (sortMode === 'name') return a.name.localeCompare(b.name, 'pt-BR');
      if (sortMode === 'due') {
        return (
          calculateTotalDue(getFolderStats(b.id)) -
          calculateTotalDue(getFolderStats(a.id))
        );
      }
      if (sortMode === 'mastery') {
        const aCards = getDecksInFolder(a.id).flatMap((d) => d.cards || []);
        const bCards = getDecksInFolder(b.id).flatMap((d) => d.cards || []);
        const aM = aCards.length
          ? getCardStats(aCards).learned / aCards.length
          : 0;
        const bM = bCards.length
          ? getCardStats(bCards).learned / bCards.length
          : 0;
        return bM - aM;
      }
      return 0;
    });
  }, [folders, currentFolderId, trimmedSearch, folderFullPathMap, sortMode, getFolderStats, getDecksInFolder]);

  const displayedDecks = useMemo(() => {
    const scoreById = new Map<string, number>();
    const base = trimmedSearch
      ? validDecks.filter((d) => {
          const deckTags = Array.from(
            new Set((d.cards || []).flatMap((c) => c.tags || []))
          );
          const s = scoreSmartSearch(trimmedSearch, [
            d.name,
            d.description,
            d.parentId ? folderFullPathMap.get(d.parentId) : '',
            deckTags,
          ]);
          if (s > 0) scoreById.set(d.id, s);
          return s > 0;
        })
      : validDecks.filter((d) => d.parentId === currentFolderId);

    return [...base].sort((a, b) => {
      if (trimmedSearch) {
        const diffScore = (scoreById.get(b.id) || 0) - (scoreById.get(a.id) || 0);
        if (diffScore !== 0) return diffScore;
      }
      if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
        return a.isPinned ? -1 : 1;
      }
      if (sortMode === 'name') return a.name.localeCompare(b.name, 'pt-BR');
      if (sortMode === 'due') {
        const aDue = calculateTotalDue(
          getDeckStats
            ? getDeckStats(a).effectiveStats
            : getCardStats(a.cards)
        );
        const bDue = calculateTotalDue(
          getDeckStats
            ? getDeckStats(b).effectiveStats
            : getCardStats(b.cards)
        );
        return bDue - aDue;
      }
      if (sortMode === 'mastery') {
        const aM = a.cards?.length
          ? getCardStats(a.cards).learned / a.cards.length
          : 0;
        const bM = b.cards?.length
          ? getCardStats(b.cards).learned / b.cards.length
          : 0;
        return bM - aM;
      }
      return 0;
    });
  }, [validDecks, currentFolderId, trimmedSearch, folderFullPathMap, sortMode]);

  const totalGlobalDue = calculateTotalDue(globalStats);
  const todayDone = getDailyCount(todayStr);
  const goalPct = Math.min(
    Math.round((todayDone / Math.max(dailyGoal, 1)) * 100),
    100
  );

  const triggerCreate = (
    type: 'folder' | 'deck',
    parentIdOverride: string | null = currentFolderId
  ) => {
    if (onOpenCreateModal) {
      onOpenCreateModal(type, parentIdOverride);
      return;
    }
    setModalMode('create');
    setModalType(type);
    setNewItemColor(
      type === 'folder' ? FOLDER_THEMES[0].color : DECK_THEMES[0].color
    );
    setIsModalOpen(true);
  };

  const currentFolderObj =
    currentFolderId !== null
      ? folders.find((f) => f.id === currentFolderId) || null
      : null;
  const currentFolderEffectiveStats =
    currentFolderId !== null
      ? applyDailyNewLimit(getFolderStats(currentFolderId), remainingNewQuota)
      : null;
  const currentFolderWeeklyNewDone =
    currentFolderObj &&
    currentFolderObj.weeklyNewGoal &&
    currentFolderObj.weeklyNewGoal > 0
      ? countWeeklyNewCards(
          getDecksInFolder(currentFolderObj.id)
            .filter((d) => !d.isIgnored)
            .flatMap((d) => d.cards || []),
          earliestActivityByCardId,
          currentWeekRange
        )
      : 0;

  const todayFormatted = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  const priorityBadgeStyle = (p?: EventPriority) => {
    if (p === 'high') {
      return {
        label: 'Alta',
        cls: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
        stripe: 'border-l-4 border-l-rose-500',
      };
    }
    if (p === 'low') {
      return {
        label: 'Baixa',
        cls: 'bg-teal-500/15 text-teal-400 border-teal-500/30',
        stripe: 'border-l-4 border-l-teal-500',
      };
    }
    return {
      label: 'Média',
      cls: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      stripe: 'border-l-4 border-l-amber-400',
    };
  };

  const estimatedMinutes = Math.max(1, Math.ceil(totalGlobalDue * 0.33));
  const ringOffset = RING_CIRCUMFERENCE * (1 - goalPct / 100);
  const currentStreak = Math.max(calculateStreak(), 0);
  const longestStreak = Math.max(calculateLongestStreak(), 0);
  const isStreakLit = todayDone > 0;

  // Classes compartilhadas dos itens de menu contextual
  const menuItemCls =
    'app-menu-item w-full text-left px-3 py-2 text-[13px] font-medium t-sec flex items-center gap-2.5';

  return (
    <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-6 md:pb-10 animate-in fade-in duration-300">
      <MobileBottomNav
        mainTab={mainTab}
        onSelectTab={(tabId) => {
          setMainTab(tabId);
          setCurrentFolderId(null);
        }}
      />

      {mainTab === 'home' && (
        <div className="space-y-8 sm:space-y-10">
          {/* ===================== CABEÇALHO ===================== */}
          {currentFolderId === null ? (
            <div className="dash-head">
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium t-muted first-letter:uppercase">
                  {todayFormatted}
                </p>
                <h1 className="dash-greeting mt-1 text-[28px] sm:text-[34px]">
                  {getGreeting()}
                </h1>
              </div>

              {/* Busca + Ordenação + Criação */}
              <div className="dash-toolbar">
                <div className="dash-search relative">
                  <Search className="w-4 h-4 t-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar..."
                    className="app-input w-full h-10 rounded-xl pl-10 pr-9 text-[13px]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-md flex items-center justify-center t-muted app-row-hover"
                      title="Limpar busca"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <GlassSelect
                  value={sortMode}
                  onChange={(val) => setSortMode(val as SortMode)}
                  leadingIcon={<ArrowUpDown className="w-3.5 h-3.5" />}
                  title="Ordenar por"
                  menuMinWidth={195}
                  className="h-10 dash-sort"
                  options={[
                    { value: 'featured', label: 'Destaques' },
                    { value: 'due', label: 'Mais Pendentes' },
                    { value: 'name', label: 'Nome (A–Z)' },
                    { value: 'mastery', label: 'Maior Domínio' },
                  ]}
                />

                <button
                  type="button"
                  onClick={() => triggerCreate('folder', null)}
                  className="dash-action app-btn-secondary h-10 px-3.5 rounded-xl text-[13px] font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <FolderPlus className="w-4 h-4 t-muted" /> Nova Coleção
                </button>

                <button
                  type="button"
                  onClick={() => triggerCreate('deck', null)}
                  className="dash-action app-btn-secondary h-10 px-3.5 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  style={{ color: 'var(--text-main)' }}
                >
                  <Plus className="w-4 h-4 t-accent-strong" /> Novo Baralho
                </button>
              </div>
            </div>
          ) : (
            /* NAVEGAÇÃO QUANDO DENTRO DE UMA COLEÇÃO */
            <div className="space-y-5">
              <nav
                className="flex items-center gap-1 text-[13px] font-medium overflow-x-auto custom-scrollbar -mx-1 px-1 pb-0.5"
                aria-label="Caminho"
              >
                <button
                  onClick={() => setCurrentFolderId(null)}
                  className="inline-flex items-center gap-1.5 h-7 px-2 rounded-lg t-muted app-row-hover whitespace-nowrap"
                >
                  <Home className="w-3.5 h-3.5" /> Biblioteca
                </button>
                {breadcrumbs.map((crumb) => (
                  <React.Fragment key={crumb.id}>
                    <ChevronRight className="w-3.5 h-3.5 t-faint shrink-0" />
                    <button
                      onClick={() => setCurrentFolderId(crumb.id)}
                      className={`inline-flex items-center gap-1.5 h-7 px-2 rounded-lg whitespace-nowrap app-row-hover ${
                        currentFolderId === crumb.id
                          ? 't-main font-semibold'
                          : 't-muted'
                      }`}
                    >
                      {crumb.icon && <EmojiIcon icon={crumb.icon} size="xs" />}
                      <TextWithFlags text={crumb.name} flagSize="xs" />
                    </button>
                  </React.Fragment>
                ))}
              </nav>

              {currentFolderObj && currentFolderEffectiveStats && (
                <div className="vivid-card app-hero-card app-card-sheen border p-5 sm:p-6 rounded-[20px] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                  <div className="flex items-center gap-4 min-w-0">
                    <div
                      className={`app-tile-icon w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                        currentFolderObj.color || FOLDER_THEMES[0].color
                      }`}
                    >
                      {currentFolderObj.icon ? (
                        <EmojiIcon icon={currentFolderObj.icon} size="lg" />
                      ) : (
                        <FolderIcon className="w-6 h-6" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="app-page-title text-[22px] sm:text-[26px] truncate">
                          <TextWithFlags text={currentFolderObj.name} flagSize="md" />
                        </h2>
                        {currentFolderObj.badge && (
                          <span
                            className="app-item-badge"
                            style={
                              {
                                '--item-rgb': extractItemAccentRgb(
                                  currentFolderObj.color || FOLDER_THEMES[0].color
                                ),
                              } as React.CSSProperties
                            }
                          >
                            {currentFolderObj.badge}
                          </span>
                        )}
                        {currentFolderObj.weeklyNewGoal &&
                          currentFolderObj.weeklyNewGoal > 0 && (
                            <span
                              className={`app-chip gap-1 ${
                                currentFolderWeeklyNewDone >=
                                currentFolderObj.weeklyNewGoal
                                  ? 'chip-review'
                                  : 'chip-new'
                              }`}
                              title="Progresso semanal de cartões novos (seg–dom)"
                            >
                              <Target className="w-3 h-3" />
                              {currentFolderWeeklyNewDone}/
                              {currentFolderObj.weeklyNewGoal} novas na semana
                            </span>
                          )}
                        <button
                          type="button"
                          onClick={(e) =>
                            openEditModal('folder', currentFolderObj, e)
                          }
                          className="app-icon-btn shrink-0"
                          style={{ width: 30, height: 30, borderRadius: 9 }}
                          title="Personalizar coleção"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[13px] t-muted mt-1 line-clamp-2">
                        {currentFolderObj.description ||
                          `${calculateTotalDue(
                            currentFolderEffectiveStats
                          )} cartões pendentes nesta coleção`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                    <button
                      onClick={() => startReview(null, false, currentFolderId)}
                      disabled={
                        calculateTotalDue(currentFolderEffectiveStats) === 0
                      }
                      className={`h-10 px-4 rounded-xl text-[13px] font-semibold flex items-center gap-2 ${
                        calculateTotalDue(currentFolderEffectiveStats) > 0
                          ? 'app-btn-primary'
                          : 'app-btn-disabled'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Estudar Coleção
                    </button>
                    <button
                      onClick={() => startReview(null, true, currentFolderId)}
                      className="app-btn-secondary h-10 px-3.5 rounded-xl text-[13px] font-medium flex items-center gap-1.5"
                    >
                      <FastForward className="w-4 h-4 t-muted" /> Modo Livre
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerCreate('folder', currentFolderId)}
                      className="app-btn-secondary h-10 px-3.5 rounded-xl text-[13px] font-medium flex items-center gap-1.5"
                    >
                      <FolderPlus className="w-4 h-4 t-muted" /> Subcoleção
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerCreate('deck', currentFolderId)}
                      className="app-btn-secondary h-10 px-3.5 rounded-xl text-[13px] font-semibold flex items-center gap-1.5"
                      style={{ color: 'var(--text-main)' }}
                    >
                      <Plus className="w-4 h-4 t-accent-strong" /> Novo Baralho
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===================== RESUMO DO DIA (BENTO) ===================== */}
          {currentFolderId === null && !trimmedSearch && (
            <div className="dash-bento">
              {/* Para revisar hoje (destaque principal) */}
              <div className="dash-bento-hero vivid-card app-hero-card app-card-sheen border rounded-[20px] p-5 sm:p-6 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="app-eyebrow">Para revisar hoje</span>
                    {totalGlobalDue > 0 && (
                      <span className="app-chip gap-1 tabular-nums" title="Tempo estimado">
                        <Clock className="w-3 h-3" />~{estimatedMinutes} min
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline gap-2.5">
                    <span className="app-display text-[50px] sm:text-[58px]">
                      {totalGlobalDue}
                    </span>
                    <span className="text-[14px] font-medium t-muted">
                      {totalGlobalDue === 1
                        ? 'cartão pendente'
                        : totalGlobalDue > 1
                        ? 'cartões pendentes'
                        : 'tudo em dia'}
                    </span>
                  </div>

                  {/* Barra segmentada de composição da fila do dia */}
                  <div className="space-y-3">
                    <div
                      className="dash-compose"
                      role="img"
                      aria-label={`Composição: ${globalStats.new} novos, ${globalStats.learning} aprendendo, ${globalStats.review} revisões`}
                    >
                      {totalGlobalDue > 0 ? (
                        <>
                          {globalStats.new > 0 && (
                            <div
                              className="dash-compose-seg seg-new"
                              style={{ flexGrow: globalStats.new }}
                              title={`${globalStats.new} novos`}
                            />
                          )}
                          {globalStats.learning > 0 && (
                            <div
                              className="dash-compose-seg seg-learn"
                              style={{ flexGrow: globalStats.learning }}
                              title={`${globalStats.learning} aprendendo`}
                            />
                          )}
                          {globalStats.review > 0 && (
                            <div
                              className="dash-compose-seg seg-review"
                              style={{ flexGrow: globalStats.review }}
                              title={`${globalStats.review} revisões`}
                            />
                          )}
                        </>
                      ) : (
                        <div className="dash-compose-empty" />
                      )}
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="dash-legend">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium t-muted">
                          <span className="w-1.5 h-1.5 rounded-full dot-new shrink-0" />
                          <span className="truncate">Novos</span>
                        </span>
                        <span className="dash-legend-value">{globalStats.new}</span>
                      </div>
                      <div className="dash-legend">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium t-muted">
                          <span className="w-1.5 h-1.5 rounded-full dot-learn shrink-0" />
                          <span className="truncate">Aprendendo</span>
                        </span>
                        <span className="dash-legend-value">{globalStats.learning}</span>
                      </div>
                      <div className="dash-legend">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium t-muted">
                          <span className="w-1.5 h-1.5 rounded-full dot-review shrink-0" />
                          <span className="truncate">Revisões</span>
                        </span>
                        <span className="dash-legend-value">{globalStats.review}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={totalGlobalDue === 0}
                  onClick={() => startReview(null, false, null, true)}
                  className={`w-full h-11 rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 ${
                    totalGlobalDue > 0 ? 'app-btn-primary' : 'app-btn-disabled'
                  }`}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {totalGlobalDue > 0 ? 'Começar revisão' : 'Tudo revisado hoje'}
                </button>
              </div>

              {/* Meta diária */}
              <div className="dash-bento-goal vivid-card app-card-sheen border rounded-[20px] p-5 flex flex-col justify-between gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="app-eyebrow">Meta diária</span>
                    <div className="flex items-baseline gap-1.5 mt-2.5">
                      <span className="app-display text-[36px]">{todayDone}</span>
                      <span className="text-[13px] font-medium t-muted tabular-nums">
                        / {dailyGoal}
                      </span>
                    </div>
                    <p className="mt-2 text-xs t-muted tabular-nums">
                      {todayDone > dailyGoal
                        ? `+${todayDone - dailyGoal} além da meta`
                        : goalPct >= 100
                        ? 'Objetivo diário alcançado'
                        : todayDone > 0
                        ? `${todayDone} ${todayDone === 1 ? 'revisão' : 'revisões'} hoje`
                        : 'Nenhuma revisão hoje'}
                    </p>
                  </div>

                  <div
                    className="relative w-[64px] h-[64px] shrink-0"
                    role="img"
                    aria-label={`Meta diária ${goalPct}% concluída`}
                  >
                    <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
                      <circle
                        cx="32"
                        cy="32"
                        r={RING_RADIUS}
                        fill="none"
                        strokeWidth="5.5"
                        className="app-ring-track"
                      />
                      {goalPct > 0 && (
                        <circle
                          cx="32"
                          cy="32"
                          r={RING_RADIUS}
                          fill="none"
                          strokeWidth="5.5"
                          strokeLinecap="round"
                          className="app-ring-value"
                          strokeDasharray={RING_CIRCUMFERENCE}
                          strokeDashoffset={ringOffset}
                        />
                      )}
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-[12.5px] font-semibold t-main tabular-nums">
                      {goalPct}%
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t app-divider text-xs">
                  <span
                    className={`tabular-nums ${
                      goalPct >= 100 ? 't-accent font-medium' : 't-muted'
                    }`}
                  >
                    {goalPct >= 100
                      ? 'Meta concluída'
                      : `Faltam ${Math.max(0, dailyGoal - todayDone)}`}
                  </span>
                  <button
                    type="button"
                    onClick={() => openCustomStudyModal('all', null)}
                    className="app-btn-soft h-7 px-2.5 rounded-lg text-[11.5px] font-semibold inline-flex items-center gap-1.5"
                  >
                    <SlidersHorizontal className="w-3 h-3" /> Treino livre
                  </button>
                </div>
              </div>

              {/* Ofensiva */}
              <div
                onClick={() => setMainTab('stats')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setMainTab('stats');
                  }
                }}
                className="dash-bento-streak vivid-card vivid-card-hover app-card-sheen border rounded-[20px] p-5 flex flex-col justify-between gap-3.5 cursor-pointer text-left"
                title="Abrir Calendário e Constância Anual"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="app-eyebrow">Ofensiva</span>
                  <span
                    className={`text-[11px] dash-streak-status ${
                      isStreakLit ? 'is-lit' : 't-muted'
                    }`}
                  >
                    {isStreakLit ? 'Ativa hoje' : 'Estude 1 cartão hoje'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`dash-streak-badge ${isStreakLit ? 'is-lit' : ''}`}
                    >
                      <Flame
                        className={`w-5 h-5 ${
                          isStreakLit ? 'fill-current streak-flame-alive' : ''
                        }`}
                      />
                    </span>
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <span className="app-display text-[32px]">
                        {currentStreak}
                      </span>
                      <span className="text-[13px] font-medium t-muted">
                        {currentStreak === 1 ? 'dia' : 'dias'}
                      </span>
                    </div>
                  </div>

                  {longestStreak > 0 && (
                    <span className="app-chip tabular-nums shrink-0">
                      Recorde {longestStreak}d
                    </span>
                  )}
                </div>
              </div>

              {/* Hoje na agenda */}
              <div className="dash-bento-agenda vivid-card app-card-sheen border rounded-[20px] p-5 sm:p-6 flex flex-col gap-3 min-h-[210px]">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="app-eyebrow">Hoje na agenda</span>
                    {todayFocusItems.length > 0 && (
                      <span className="app-chip tabular-nums">
                        {todayFocusItems.length}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setMainTab('stats')}
                    className="text-xs font-medium inline-flex items-center gap-1 h-7 px-2 -mr-2 rounded-lg t-muted app-row-hover"
                  >
                    Ver tudo <ArrowRight className="w-3 h-3" />
                  </button>
                </div>

                {todayFocusItems.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 py-4">
                    <div className="w-10 h-10 rounded-xl app-inset border flex items-center justify-center">
                      <CalendarDays className="w-[18px] h-[18px] t-faint" />
                    </div>
                    <span className="text-[13px] t-muted">
                      Nada agendado para hoje
                    </span>
                    <button
                      type="button"
                      onClick={() => setMainTab('stats')}
                      className="app-btn-soft mt-1 h-8 px-3 rounded-lg text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar
                    </button>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col -mx-2">
                    {todayFocusItems.slice(0, 4).map((item) => {
                      const pInfo = priorityBadgeStyle(item.priority);
                      const dotCls =
                        item.priority === 'high'
                          ? 'bg-rose-500'
                          : item.priority === 'low'
                          ? 'bg-teal-400'
                          : 'bg-amber-400';
                      return (
                        <div
                          key={`${item.originDate}-${item.id}`}
                          className={`flex items-center justify-between gap-2 px-2 py-2 rounded-lg app-row-hover ${
                            item.isCompletedToday ? 'opacity-50' : ''
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {item.type === 'task' ? (
                              <button
                                type="button"
                                onClick={() => handleToggleTodayItem(item)}
                                className="t-muted shrink-0 transition-colors"
                                title="Concluir"
                              >
                                {item.isCompletedToday ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-400" />
                                ) : (
                                  <Square className="w-4 h-4" />
                                )}
                              </button>
                            ) : item.type === 'exam' ? (
                              <GraduationCap className="w-4 h-4 text-purple-400 shrink-0" />
                            ) : (
                              <Bell className="w-4 h-4 t-muted shrink-0" />
                            )}
                            <span
                              className={`text-[13px] font-medium truncate ${
                                item.isCompletedToday
                                  ? 'line-through t-faint'
                                  : 't-main'
                              }`}
                            >
                              {item.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {item.time && (
                              <span className="text-[11px] t-muted inline-flex items-center gap-1 tabular-nums">
                                <Clock className="w-3 h-3" />
                                {item.time}
                              </span>
                            )}
                            <span
                              className="inline-flex items-center gap-1.5 text-[11px] t-muted"
                              title={`Prioridade ${pInfo.label}`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${dotCls}`} />
                              {pInfo.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                    {todayFocusItems.length > 4 && (
                      <button
                        type="button"
                        onClick={() => setMainTab('stats')}
                        className="mt-auto mx-2 pt-2 text-left text-[11.5px] font-medium t-muted hover:underline tabular-nums"
                      >
                        +{todayFocusItems.length - 4} na agenda
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ===================== COLEÇÕES ===================== */}
          {displayedFolders.length > 0 ? (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h2 className="dash-section-title">
                    {currentFolderId ? 'Subcoleções' : 'Coleções'}
                  </h2>
                  <span className="app-chip tabular-nums">{displayedFolders.length}</span>
                </div>
                <button
                  type="button"
                  onClick={() => triggerCreate('folder', currentFolderId)}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium app-ghost t-muted"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  {currentFolderId ? 'Nova Subcoleção' : 'Nova Coleção'}
                </button>
              </div>

              <div className="dash-card-grid">
                {displayedFolders.map((folder) => {
                  const isMenuOpen = activeMenuId === folder.id;
                  const colorClass = folder.color || FOLDER_THEMES[0].color;
                  const nestedDecks = getDecksInFolder(folder.id);
                  const folderDecksCount = nestedDecks.length;
                  const fStats = getFolderStats(folder.id);
                  const totalFolderCards = nestedDecks.reduce(
                    (acc, d) => acc + (d.cards?.length || 0),
                    0
                  );
                  const folderMastery =
                    totalFolderCards > 0
                      ? Math.round((fStats.learned / totalFolderCards) * 100)
                      : 0;
                  const folderDue = calculateTotalDue(fStats);
                  const folderCardProps = getCardStyleProps(
                    folder.cardStyle,
                    colorClass
                  );
                  const folderRgb = extractItemAccentRgb(colorClass);
                  const folderWeeklyNewDone =
                    folder.weeklyNewGoal && folder.weeklyNewGoal > 0
                      ? countWeeklyNewCards(
                          nestedDecks
                            .filter((d) => !d.isIgnored)
                            .flatMap((d) => d.cards || []),
                          earliestActivityByCardId,
                          currentWeekRange
                        )
                      : 0;

                  return (
                    <div
                      key={folder.id}
                      onClick={() => {
                        setSearchQuery('');
                        setCurrentFolderId(folder.id);
                      }}
                      className={`${folderCardProps.className} rounded-[18px] p-4 sm:p-5 border cursor-pointer flex flex-col gap-4 min-h-[172px] group relative ${
                        isMenuOpen ? 'z-30' : 'vivid-card-hover'
                      }`}
                      style={folderCardProps.style}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`app-tile-icon w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-xl ${colorClass}`}
                        >
                          {folder.icon ? (
                            <EmojiIcon icon={folder.icon} size="lg" />
                          ) : (
                            <FolderIcon className="w-5 h-5" />
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {folder.isPinned && (
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                          )}
                          {renderStatBadges(fStats, true)}
                          <div
                            className="relative"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuId(isMenuOpen ? null : folder.id);
                              }}
                              className={`app-icon-btn ${isMenuOpen ? 'is-active' : ''}`}
                              style={{ width: 30, height: 30, borderRadius: 9 }}
                              title="Mais opções"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {isMenuOpen && (
                              <div className="absolute right-0 top-full mt-1.5 w-56 app-menu rounded-xl overflow-hidden z-50 p-1">
                                {onTogglePinItem && (
                                  <button
                                    onClick={(e) => {
                                      onTogglePinItem('folder', folder, e);
                                      setActiveMenuId(null);
                                    }}
                                    className={menuItemCls}
                                  >
                                    <Star
                                      className={`w-3.5 h-3.5 text-amber-400 ${
                                        folder.isPinned ? 'fill-current' : ''
                                      }`}
                                    />
                                    {folder.isPinned
                                      ? 'Desafixar do Topo'
                                      : 'Fixar no Topo'}
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    triggerCreate('folder', folder.id);
                                    setActiveMenuId(null);
                                  }}
                                  className={menuItemCls}
                                >
                                  <FolderPlus className="w-3.5 h-3.5 t-accent-strong" />{' '}
                                  Nova Subcoleção
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    triggerCreate('deck', folder.id);
                                    setActiveMenuId(null);
                                  }}
                                  className={menuItemCls}
                                >
                                  <Plus className="w-3.5 h-3.5 text-emerald-400" />{' '}
                                  Novo Baralho Aqui
                                </button>
                                <button
                                  onClick={(e) => {
                                    openEditModal('folder', folder, e);
                                    setActiveMenuId(null);
                                  }}
                                  className={menuItemCls}
                                >
                                  <Pencil className="w-3.5 h-3.5 text-indigo-400" />{' '}
                                  Personalizar
                                </button>
                                {onDuplicateItem && (
                                  <button
                                    onClick={(e) => {
                                      onDuplicateItem('folder', folder, e);
                                      setActiveMenuId(null);
                                    }}
                                    className={menuItemCls}
                                  >
                                    <Copy className="w-3.5 h-3.5 text-cyan-400" />{' '}
                                    Duplicar
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setItemToMove({
                                      id: folder.id,
                                      type: 'folder',
                                      name: folder.name,
                                      parentId: folder.parentId,
                                    });
                                    setMoveTargetFolderId(folder.parentId);
                                    setIsMoveModalOpen(true);
                                    setActiveMenuId(null);
                                  }}
                                  className={menuItemCls}
                                >
                                  <CornerUpRight className="w-3.5 h-3.5 t-muted" />{' '}
                                  Mover
                                </button>
                                <div className="h-px my-1 app-divider-bg" />
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setItemToDelete({
                                      id: folder.id,
                                      type: 'folder',
                                      name: folder.name,
                                    });
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3
                            className="dash-item-title truncate"
                            title={folder.name}
                          >
                            <TextWithFlags text={folder.name} flagSize="sm" />
                          </h3>
                          {folder.badge && (
                            <span
                              className="app-item-badge"
                              style={{ '--item-rgb': folderRgb } as React.CSSProperties}
                            >
                              {folder.badge}
                            </span>
                          )}
                        </div>
                        {folder.description && (
                          <p className="text-xs t-muted line-clamp-1 mt-1">
                            {folder.description}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div className="space-y-1.5" title="Domínio da coleção">
                          <div className="dash-meter-label">
                            <span>Domínio</span>
                            <span className="dash-meter-value">{folderMastery}%</span>
                          </div>
                          <div className="app-progress app-progress-sm">
                            <div
                              className="app-progress-bar"
                              style={{ width: `${folderMastery}%` }}
                            />
                          </div>
                        </div>

                        {renderWeeklyGoalProgress(
                          folderWeeklyNewDone,
                          folder.weeklyNewGoal
                        )}

                        <div className="pt-3 border-t app-divider flex items-center justify-between gap-2 min-h-[41px]">
                          <span className="dash-item-meta">
                            {folderDecksCount}{' '}
                            {folderDecksCount === 1 ? 'baralho' : 'baralhos'}
                          </span>

                          {folderDue > 0 ? (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                startReview(null, false, folder.id);
                              }}
                              className="app-btn-soft h-7 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                            >
                              <Play className="w-2.5 h-2.5 fill-current t-accent-strong" />
                              Estudar
                            </button>
                          ) : (
                            totalFolderCards > 0 && (
                              <span className="text-[11px] font-medium t-faint">
                                Em dia
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            !currentFolderId &&
            !trimmedSearch &&
            displayedDecks.length > 0 && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 px-4 rounded-2xl app-inset border border-dashed">
                <span className="text-[13px] t-muted">
                  Organize seus baralhos agrupando-os em coleções temáticas.
                </span>
                <button
                  type="button"
                  onClick={() => triggerCreate('folder', currentFolderId)}
                  className="app-btn-secondary inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold shrink-0"
                >
                  <FolderPlus className="w-3.5 h-3.5 t-accent-strong" />
                  Criar Coleção
                </button>
              </div>
            )
          )}

          {/* ===================== BARALHOS ===================== */}
          {displayedDecks.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <h2 className="dash-section-title">Baralhos</h2>
                  <span className="app-chip tabular-nums">{displayedDecks.length}</span>
                </div>
                <button
                  type="button"
                  onClick={() => triggerCreate('deck', currentFolderId)}
                  className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium app-ghost t-muted"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Novo Baralho
                </button>
              </div>

              <div className="dash-card-grid">
                {displayedDecks.map((deck) => {
                  const fractional = getDeckStats
                    ? getDeckStats(deck)
                    : getDeckFractionalStats(deck, {
                        folders,
                        allDecks: validDecks,
                        earliestActivityByCardId,
                      });
                  const rawStats = fractional.rawStats;
                  const effectiveStats = fractional.effectiveStats;
                  const waitingNewCount = fractional.waitingNewCount;
                  const due = calculateTotalDue(effectiveStats);
                  const isMenuOpen = activeMenuId === deck.id;
                  const colorClass = deck.color || DECK_THEMES[0].color;
                  const playDisabled = due === 0 || deck.isIgnored;
                  const totalDeckCards = deck.cards?.length || 0;
                  const masteryPct =
                    totalDeckCards > 0
                      ? Math.round((rawStats.learned / totalDeckCards) * 100)
                      : 0;
                  const deckCardProps = getCardStyleProps(
                    deck.cardStyle,
                    colorClass
                  );
                  const deckRgb = extractItemAccentRgb(colorClass);
                  const deckWeeklyNewDone =
                    deck.weeklyNewGoal && deck.weeklyNewGoal > 0
                      ? countWeeklyNewCards(
                          deck.cards,
                          earliestActivityByCardId,
                          currentWeekRange
                        )
                      : 0;

                  return (
                    <div
                      key={deck.id}
                      onClick={() => onOpenDeckDetail(deck.id)}
                      className={`${deckCardProps.className} rounded-[18px] p-4 sm:p-5 border cursor-pointer flex flex-col gap-4 min-h-[188px] group relative ${
                        deck.isIgnored ? 'opacity-55' : ''
                      } ${isMenuOpen ? 'z-30' : 'vivid-card-hover'}`}
                      style={deckCardProps.style}
                    >
                      <div className="flex items-start justify-between gap-2 w-full">
                        <div
                          className={`app-tile-icon w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-xl ${colorClass}`}
                        >
                          {deck.icon ? (
                            <EmojiIcon icon={deck.icon} size="lg" />
                          ) : (
                            <BookOpen className="w-5 h-5" />
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {deck.isPinned && (
                            <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                          )}
                          {deck.isIgnored ? (
                            <span className="app-chip gap-1">
                              <EyeOff className="w-3 h-3" /> Ignorado
                            </span>
                          ) : (
                            renderStatBadges(effectiveStats, true)
                          )}

                          <div
                            className="relative"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuId(isMenuOpen ? null : deck.id);
                              }}
                              className={`app-icon-btn ${isMenuOpen ? 'is-active' : ''}`}
                              style={{ width: 30, height: 30, borderRadius: 9 }}
                              title="Mais opções"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            {isMenuOpen && (
                              <div className="absolute right-0 top-full mt-1.5 w-56 app-menu rounded-xl overflow-hidden z-50 p-1">
                                {onTogglePinItem && (
                                  <button
                                    onClick={(e) => {
                                      onTogglePinItem('deck', deck, e);
                                      setActiveMenuId(null);
                                    }}
                                    className={menuItemCls}
                                  >
                                    <Star
                                      className={`w-3.5 h-3.5 text-amber-400 ${
                                        deck.isPinned ? 'fill-current' : ''
                                      }`}
                                    />
                                    {deck.isPinned
                                      ? 'Desafixar do Topo'
                                      : 'Fixar no Topo'}
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    openEditModal('deck', deck, e);
                                    setActiveMenuId(null);
                                  }}
                                  className={menuItemCls}
                                >
                                  <Pencil className="w-3.5 h-3.5 text-indigo-400" />{' '}
                                  Personalizar
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openCustomStudyModal('deck', deck.id);
                                    setActiveMenuId(null);
                                  }}
                                  className={menuItemCls}
                                >
                                  <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />{' '}
                                  Treino Personalizado
                                </button>
                                {onDuplicateItem && (
                                  <button
                                    onClick={(e) => {
                                      onDuplicateItem('deck', deck, e);
                                      setActiveMenuId(null);
                                    }}
                                    className={menuItemCls}
                                  >
                                    <Copy className="w-3.5 h-3.5 text-cyan-400" />{' '}
                                    Duplicar
                                  </button>
                                )}
                                {onExportSingleDeck && (
                                  <button
                                    onClick={(e) => {
                                      onExportSingleDeck(deck, e);
                                      setActiveMenuId(null);
                                    }}
                                    className={menuItemCls}
                                  >
                                    <Download className="w-3.5 h-3.5 text-emerald-400" />{' '}
                                    Exportar (.json)
                                  </button>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setItemToMove({
                                      id: deck.id,
                                      type: 'deck',
                                      name: deck.name,
                                      parentId: deck.parentId,
                                    });
                                    setMoveTargetFolderId(deck.parentId);
                                    setIsMoveModalOpen(true);
                                    setActiveMenuId(null);
                                  }}
                                  className={menuItemCls}
                                >
                                  <CornerUpRight className="w-3.5 h-3.5 t-muted" />{' '}
                                  Mover
                                </button>
                                <button
                                  onClick={(e) => {
                                    toggleIgnoreDeck(deck, e);
                                    setActiveMenuId(null);
                                  }}
                                  className={menuItemCls}
                                >
                                  {deck.isIgnored ? (
                                    <Eye className="w-3.5 h-3.5 text-emerald-400" />
                                  ) : (
                                    <EyeOff className="w-3.5 h-3.5 t-muted" />
                                  )}
                                  {deck.isIgnored ? 'Reativar' : 'Ignorar'}
                                </button>
                                {onResetDeckProgress && totalDeckCards > 0 && (
                                  <button
                                    onClick={(e) => {
                                      onResetDeckProgress(deck, e);
                                      setActiveMenuId(null);
                                    }}
                                    className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-amber-400 hover:bg-amber-500/10 flex items-center gap-2.5"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" /> Zerar
                                    Progresso
                                  </button>
                                )}
                                <div className="h-px my-1 app-divider-bg" />
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setItemToDelete({
                                      id: deck.id,
                                      type: 'deck',
                                      name: deck.name,
                                    });
                                    setActiveMenuId(null);
                                  }}
                                  className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start gap-1.5">
                          <h3
                            className="dash-item-title line-clamp-2 break-words"
                            title={deck.name}
                          >
                            <TextWithFlags text={deck.name} flagSize="sm" />
                          </h3>
                          {deck.autoPlayAudio && (
                            <span
                              className="shrink-0 mt-0.5"
                              title="Áudio automático ativado"
                            >
                              <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                            </span>
                          )}
                        </div>
                        {deck.badge && (
                          <div className="mt-1.5">
                            <span
                              className="app-item-badge"
                              style={{ '--item-rgb': deckRgb } as React.CSSProperties}
                            >
                              {deck.badge}
                            </span>
                          </div>
                        )}
                        {deck.description && (
                          <p className="t-muted text-xs line-clamp-1 mt-1">
                            {deck.description}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        {totalDeckCards > 0 && (
                          <div className="space-y-1.5" title="Domínio do baralho">
                            <div className="dash-meter-label">
                              <span>Domínio</span>
                              <span className="dash-meter-value">{masteryPct}%</span>
                            </div>
                            <div className="app-progress app-progress-sm">
                              <div
                                className="app-progress-bar"
                                style={{ width: `${masteryPct}%` }}
                              />
                            </div>
                          </div>
                        )}

                        {renderWeeklyGoalProgress(
                          deckWeeklyNewDone,
                          deck.weeklyNewGoal
                        )}

                        <div className="pt-3 border-t app-divider flex justify-between items-center gap-2">
                          <span className="dash-item-meta truncate">
                            {totalDeckCards}{' '}
                            {totalDeckCards === 1 ? 'cartão' : 'cartões'}
                            {waitingNewCount > 0 && (
                              <span
                                className="t-faint"
                                title={`${waitingNewCount} cartões inéditos na fila de espera para os próximos dias`}
                              >
                                {' '}
                                · {waitingNewCount} na fila
                              </span>
                            )}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              startReview(deck.id);
                            }}
                            disabled={playDisabled}
                            className={`h-7 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                              !playDisabled ? 'app-btn-soft' : 'app-btn-disabled'
                            }`}
                          >
                            <Play
                              className={`w-2.5 h-2.5 fill-current ${
                                !playDisabled ? 't-accent-strong' : ''
                              }`}
                            />
                            Estudar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* ===================== ESTADO VAZIO ===================== */}
          {displayedFolders.length === 0 && displayedDecks.length === 0 && (
            <div className="vivid-card app-card-sheen border rounded-[20px] px-6 py-12 sm:py-14 text-center flex flex-col items-center gap-3">
              {trimmedSearch ? (
                <>
                  <div className="w-12 h-12 rounded-2xl app-inset border flex items-center justify-center">
                    <Search className="w-5 h-5 t-faint" />
                  </div>
                  <p className="text-[15px] t-main font-semibold">
                    Nenhum resultado para &ldquo;{searchQuery}&rdquo;
                  </p>
                  <p className="text-[13px] t-muted -mt-1">
                    Tente outro termo ou verifique a ortografia.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="app-btn-soft mt-1 h-8 px-3 rounded-lg text-xs font-semibold"
                  >
                    Limpar busca
                  </button>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-2xl app-inset border flex items-center justify-center">
                    <BookOpen className="w-5 h-5 t-faint" />
                  </div>
                  <p className="text-[15px] t-main font-semibold">
                    Esta pasta ainda está vazia.
                  </p>
                  <p className="text-[13px] t-muted -mt-1">
                    Crie um baralho ou uma coleção para começar.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => triggerCreate('deck', currentFolderId)}
                      className="app-btn-primary h-10 px-4 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" /> Criar Baralho
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerCreate('folder', currentFolderId)}
                      className="app-btn-secondary h-10 px-4 rounded-xl text-[13px] font-medium inline-flex items-center gap-1.5"
                    >
                      <FolderPlus className="w-4 h-4" />{' '}
                      {currentFolderId ? 'Criar Subcoleção' : 'Criar Coleção'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      )}

      {mainTab === 'stats' && (
        <StatsView
          validDecks={validDecks}
          folders={folders}
          getDecksInFolder={getDecksInFolder}
          getDeckStats={getDeckStats}
          startReview={startReview}
          calendarMonth={calendarMonth}
          setCalendarMonth={setCalendarMonth}
          getDailyCount={getDailyCount}
          activityMap={activityMap}
          dailyGoal={dailyGoal}
          streakRecoveries={streakRecoveries}
          setStreakRecoveryDate={setStreakRecoveryDate}
          forecastPeriod={forecastPeriod}
          setForecastPeriod={setForecastPeriod}
          calculateStreak={calculateStreak}
          calculateLongestStreak={calculateLongestStreak}
          calendarEvents={calendarEvents}
          onUpdateCalendarEvents={onUpdateCalendarEvents}
        />
      )}

      {mainTab === 'reports' && (
        <ReportsView
          validDecks={validDecks}
          folders={folders}
          activityMap={activityMap}
          reportPeriod={reportPeriod}
          setReportPeriod={setReportPeriod}
          selectedDeckIds={reportSelectedDeckIds}
          setSelectedDeckIds={setReportSelectedDeckIds}
          desiredRetention={desiredRetention}
          startReview={startReview}
          openCustomStudyModal={openCustomStudyModal}
        />
      )}

      {mainTab === 'interests' && onAddInterest && onUpdateInterest && onDeleteInterest && (
        <InterestsView
          interests={interests}
          onAddInterest={onAddInterest}
          onUpdateInterest={onUpdateInterest}
          onDeleteInterest={onDeleteInterest}
        />
      )}
    </div>
  );
};
