import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import {
  ArrowLeft,
  BookOpen,
  EyeOff,
  Play,
  FastForward,
  SlidersHorizontal,
  Pencil,
  Plus,
  Check,
  X,
  Tag,
  AlertTriangle,
  Search,
  PlayCircle,
  PauseCircle,
  Trash2,
  CornerUpRight,
  RotateCcw,
  Volume2,
  ArrowLeftRight,
  ChevronDown,
  ChevronUp,
  Clock,
  Settings2,
  CalendarDays,
  Flag,
  CheckCircle2,
  TrendingUp,
} from 'lucide-react';
import type { Card, CardType, Deck } from '../../types';
import { DECK_THEMES, CARD_TYPES } from '../../constants/themes';
import { extractItemAccentRgb } from '../../constants/icons';
import {
  checkCardDue,
  getEffectiveLapses,
  isCardBuried,
  isCardLeech,
  isCardUnlearned,
} from '../../utils/fsrs';
import {
  calculateActiveMasteryPct,
  getActiveCardsTotalFromStats,
  getCardStats,
  calculateTotalDue,
  parseTagsString,
  WEEKDAY_META,
  type DeckFractionalStats,
} from '../../utils/helpers';
import {
  calculateHskProjection,
  shouldShowHskProjectionForDeck,
  type MilestoneProjection,
} from '../../utils/hskProjection';
import { RichTextEditor } from '../RichTextEditor';
import { GlassSelect } from '../ui/GlassSelect';
import { DuplicateCardAlert } from '../ui/DuplicateCardAlert';
import {
  buildDuplicateCardIndex,
  findSimilarCards,
} from '../../utils/duplicateDetector';
import { EmojiIcon, TextWithFlags } from '../ui/EmojiIcon';
import { ColoredPinyin } from '../ui/ColoredPinyin';
import { shouldColorPinyinTonesForDeck } from '../../utils/speech';
import { matchesSmartSearch } from '../../utils/smartSearch';

const CARDS_PAGE_SIZE = 50;
const CARDS_LARGE_STEP = 200;

const getCardStatusCategory = (card: Card) => {
  if (card.isSuspended) return 'suspended';
  const cardState =
    card.state !== undefined ? card.state : card.reviews > 0 ? 2 : 0;
  if (cardState === 0 || card.reviews === 0) return 'new';
  if (cardState === 1 || cardState === 3 || card.interval < 1) return 'learning';
  if (checkCardDue(card)) return 'review';
  return 'learned';
};

interface DeckDetailViewProps {
  activeDeck: Deck | undefined;
  onBack: () => void;
  startReview: (
    deckId: string | null,
    forceAll?: boolean,
    folderId?: string | null
  ) => void;
  openCustomStudyModal: (
    sourceType?: 'all' | 'folder' | 'deck',
    sourceId?: string | null
  ) => void;
  editingCardId: string | null;
  onCancelEditCard: () => void;
  cardType: CardType | string;
  setCardType: (type: any) => void;
  newCardFront: string;
  setNewCardFront: (val: string) => void;
  newCardBack: string;
  setNewCardBack: (val: string) => void;
  newCardPhonetic?: string;
  setNewCardPhonetic?: (val: string) => void;
  newCardHint?: string;
  setNewCardHint?: (val: string) => void;
  newCardMnemonic?: string;
  setNewCardMnemonic?: (val: string) => void;
  newCardAudioOnly?: boolean;
  setNewCardAudioOnly?: (val: boolean) => void;
  createReversedCard?: boolean;
  setCreateReversedCard?: (val: boolean) => void;
  choiceOptions: string[];
  updateChoiceOption: (idx: number, val: string) => void;
  addChoiceOption: () => void;
  removeChoiceOption: (idx: number) => void;
  correctOption: number;
  setCorrectOption: (idx: number) => void;
  tfCorrect: boolean;
  setTfCorrect: (val: boolean) => void;
  typeAnswer: string;
  setTypeAnswer: (val: string) => void;
  cardTagsInput: string;
  setCardTagsInput: (val: string) => void;
  handleSaveCard: (e: React.FormEvent) => void;
  deckSearchQuery: string;
  setDeckSearchQuery: (q: string) => void;
  deckStatusFilter: string;
  setDeckStatusFilter: (status: string) => void;
  deckTypeFilter: string;
  setDeckTypeFilter: (type: string) => void;
  deckTagFilter: string;
  setDeckTagFilter: (tag: string) => void;
  isSelectMode: boolean;
  setIsSelectMode: (val: boolean) => void;
  selectedCardIds: Set<string>;
  setSelectedCardIds: React.Dispatch<React.SetStateAction<Set<string>>>;
  toggleCardSelection: (id: string) => void;
  editCard: (card: Card) => void;
  onSpeakCard?: (card: Card, e: React.MouseEvent) => void;
  toggleSuspendCard: (cardId: string) => void;
  deleteCard: (cardId: string) => void;
  onOpenMoveCardsModal: () => void;
  onBulkDeleteCards?: () => void;
  onBulkToggleSuspendCards?: () => void;
  onBulkAddTagToCards?: (rawTagInput: string) => void;
  onBulkResetCardsProgress?: () => void;
  allDecks?: Deck[];
  onOpenCardFromDeck?: (deckId: string, card: Card) => void;
  fractionalStats?: DeckFractionalStats | null;
  globalDailyNewLimit?: number;
  resolvedDeckForLang?: Deck | null;
  onOpenDeckSettings?: (
    deck: Deck,
    e: React.MouseEvent,
    section?: 'style' | 'study',
    focusRhythm?: boolean
  ) => void;
}

export const DeckDetailView: React.FC<DeckDetailViewProps> = ({
  activeDeck,
  onBack,
  startReview,
  openCustomStudyModal,
  editingCardId,
  onCancelEditCard,
  cardType,
  setCardType,
  newCardFront,
  setNewCardFront,
  newCardBack,
  setNewCardBack,
  newCardPhonetic = '',
  setNewCardPhonetic,
  newCardHint = '',
  setNewCardHint,
  newCardMnemonic = '',
  setNewCardMnemonic,
  newCardAudioOnly = false,
  setNewCardAudioOnly,
  createReversedCard = false,
  setCreateReversedCard,
  choiceOptions,
  updateChoiceOption,
  addChoiceOption,
  removeChoiceOption,
  correctOption,
  setCorrectOption,
  tfCorrect,
  setTfCorrect,
  typeAnswer,
  setTypeAnswer,
  cardTagsInput,
  setCardTagsInput,
  handleSaveCard,
  deckSearchQuery,
  setDeckSearchQuery,
  deckStatusFilter,
  setDeckStatusFilter,
  deckTypeFilter,
  setDeckTypeFilter,
  deckTagFilter,
  setDeckTagFilter,
  isSelectMode,
  setIsSelectMode,
  selectedCardIds,
  setSelectedCardIds,
  toggleCardSelection,
  editCard,
  onSpeakCard,
  toggleSuspendCard,
  deleteCard,
  onOpenMoveCardsModal,
  onBulkDeleteCards,
  onBulkToggleSuspendCards,
  onBulkAddTagToCards,
  onBulkResetCardsProgress,
  allDecks,
  onOpenCardFromDeck,
  fractionalStats = null,
  globalDailyNewLimit = 0,
  resolvedDeckForLang = null,
  onOpenDeckSettings,
}) => {
  const [bulkActionPanel, setBulkActionPanel] = useState<
    'none' | 'tag' | 'reset' | 'delete'
  >('none');
  const [bulkTagInput, setBulkTagInput] = useState('');
  const [showExtraFields, setShowExtraFields] = useState(false);
  const [debouncedFront, setDebouncedFront] = useState(newCardFront);
  const [visibleCardsLimit, setVisibleCardsLimit] = useState(CARDS_PAGE_SIZE);
  const deferredSearchQuery = useDeferredValue(deckSearchQuery);

  useEffect(() => {
    setVisibleCardsLimit(CARDS_PAGE_SIZE);
  }, [activeDeck?.id, deckSearchQuery, deckStatusFilter, deckTypeFilter, deckTagFilter]);

  useEffect(() => {
    if (!newCardFront) {
      setDebouncedFront('');
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedFront(newCardFront);
    }, 160);
    return () => clearTimeout(timer);
  }, [newCardFront]);

  const decksForDuplicateCheck = useMemo(() => {
    if (allDecks && allDecks.length > 0) return allDecks;
    return activeDeck ? [activeDeck] : [];
  }, [allDecks, activeDeck]);

  const hasFrontInput = debouncedFront.trim().length > 0;
  const duplicateCardIndex = useMemo(() => {
    if (!hasFrontInput) return [];
    return buildDuplicateCardIndex(decksForDuplicateCheck);
  }, [decksForDuplicateCheck, hasFrontInput]);

  const duplicateMatches = useMemo(
    () =>
      hasFrontInput
        ? findSimilarCards({
            frontHtml: debouncedFront,
            activeDeckId: activeDeck?.id || null,
            excludeCardId: editingCardId,
            index: duplicateCardIndex,
          })
        : [],
    [hasFrontInput, debouncedFront, activeDeck?.id, editingCardId, duplicateCardIndex]
  );

  useEffect(() => {
    if (
      editingCardId &&
      (newCardPhonetic || newCardHint || newCardMnemonic)
    ) {
      setShowExtraFields(true);
    }
  }, [editingCardId, newCardPhonetic, newCardHint, newCardMnemonic]);

  const colorPinyin = useMemo(
    () => shouldColorPinyinTonesForDeck(activeDeck),
    [activeDeck]
  );

  const allDeckCards = useMemo(
    () => (activeDeck?.cards || []).slice().reverse(),
    [activeDeck?.cards]
  );

  const leechCount = useMemo(
    () => allDeckCards.filter((c) => isCardLeech(c)).length,
    [allDeckCards]
  );

  const unlearnedCount = useMemo(
    () => allDeckCards.filter((c) => isCardUnlearned(c)).length,
    [allDeckCards]
  );

  const deckTags = useMemo(
    () => Array.from(new Set(allDeckCards.flatMap((c) => c.tags || []))).sort(),
    [allDeckCards]
  );

  const filteredDeckCards = useMemo(() => {
    const trimmedSearch = deferredSearchQuery.trim();
    return allDeckCards.filter((card) => {
      if (deckTypeFilter !== 'all' && (card.type || 'standard') !== deckTypeFilter)
        return false;
      if (deckTagFilter !== 'all' && !(card.tags || []).includes(deckTagFilter))
        return false;
      if (deckStatusFilter !== 'all') {
        if (deckStatusFilter === 'leech') {
          if (!isCardLeech(card)) return false;
        } else if (deckStatusFilter === 'unlearned') {
          if (!isCardUnlearned(card)) return false;
        } else if (getCardStatusCategory(card) !== deckStatusFilter) {
          return false;
        }
      }
      if (trimmedSearch !== '') {
        const matched = matchesSmartSearch(trimmedSearch, [
          card.front,
          card.back,
          card.phonetic,
          card.hint,
          card.mnemonic,
          card.typeAnswer,
          card.options,
          card.tags,
        ]);
        if (!matched) {
          return false;
        }
      }
      return true;
    });
  }, [
    allDeckCards,
    deferredSearchQuery,
    deckStatusFilter,
    deckTypeFilter,
    deckTagFilter,
  ]);

  const selectedCardsList = useMemo(
    () => allDeckCards.filter((c) => selectedCardIds.has(c.id)),
    [allDeckCards, selectedCardIds]
  );

  const showHskProjection = useMemo(
    () => shouldShowHskProjectionForDeck(resolvedDeckForLang || activeDeck),
    [resolvedDeckForLang, activeDeck]
  );

  const hskProjection = useMemo(() => {
    if (!showHskProjection || !activeDeck || !fractionalStats) return null;
    return calculateHskProjection({
      deck: activeDeck,
      fractionalStats,
      globalDailyNewLimit,
    });
  }, [showHskProjection, activeDeck, fractionalStats, globalDailyNewLimit]);

  if (!activeDeck) return null;
  const rawStats = fractionalStats?.rawStats || getCardStats(activeDeck.cards);
  const stats = fractionalStats?.effectiveStats || rawStats;
  const waitingNewCount = fractionalStats?.waitingNewCount || 0;
  const releasedNewIds = fractionalStats?.releasedNewIds || null;
  const dailyNewCap = fractionalStats?.dailyNewCap ?? null;
  const newDoneToday = fractionalStats?.newDoneToday ?? 0;
  const isUsingWeeklySchedule = Boolean(fractionalStats?.isUsingWeeklySchedule);
  const due = calculateTotalDue(stats);
  const totalDeckCardsCount = (activeDeck.cards || []).length;
  const activeDeckCardsCount = getActiveCardsTotalFromStats(stats);
  const inReviewCount = rawStats.learning + rawStats.review;
  const masteryPct = calculateActiveMasteryPct(
    rawStats.learned,
    activeDeckCardsCount
  );

  const weeklyScheduleTooltip =
    isUsingWeeklySchedule && activeDeck.weeklyNewLimits
      ? `Agenda semanal: ${WEEKDAY_META.map(
          (w) => `${w.short} ${activeDeck.weeklyNewLimits?.[w.index] ?? 0}`
        ).join(' · ')} — clique para editar`
      : 'Clique para configurar o ritmo diário ou por dia da semana';

  const renderProjectionCard = (
    title: string,
    subtitle: string,
    milestone: MilestoneProjection,
    isFullDeckEmpty = false
  ) => (
    <div className="app-surface border rounded-2xl px-4 py-3 flex flex-col gap-2 min-w-0">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[12.5px] font-semibold t-main flex items-center gap-1.5 leading-snug">
            {milestone.status === 'reached' && !isFullDeckEmpty ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            ) : (
              <Flag className="w-3.5 h-3.5 t-accent-strong shrink-0" />
            )}
            <span className="truncate">{title}</span>
          </div>
          <p className="text-[11px] t-muted truncate mt-0.5">{subtitle}</p>
        </div>

        {isFullDeckEmpty ? (
          <span className="app-chip shrink-0">Sem cartões</span>
        ) : milestone.status === 'reached' ? (
          <span className="inline-flex items-center gap-1 h-6 px-2.5 rounded-md text-[11px] font-semibold bg-emerald-500/15 text-emerald-400 shrink-0">
            <CheckCircle2 className="w-3 h-3" />
            Marco atingido
          </span>
        ) : milestone.status === 'projected' && milestone.formattedDate ? (
          <span
            className="app-chip app-chip-accent whitespace-nowrap shrink-0 tabular-nums font-semibold"
            title={milestone.formattedFullDate || undefined}
          >
            <CalendarDays className="w-3 h-3 mr-1 inline" />
            {milestone.formattedDate}
          </span>
        ) : milestone.status === 'paused' ? (
          <span className="inline-flex items-center h-6 px-2 rounded-md text-[11px] font-semibold bg-amber-500/15 text-amber-400 shrink-0">
            Pausado (0/dia)
          </span>
        ) : milestone.status === 'unlimited' ? (
          <span className="app-chip shrink-0">Sem limite</span>
        ) : (
          <span className="app-chip shrink-0">&gt; 50 anos</span>
        )}
      </div>

      {!isFullDeckEmpty && (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11.5px] tabular-nums">
            {milestone.status === 'reached' ? (
              <span className="text-emerald-400 font-medium">
                100% alcançado ({milestone.targetCards.toLocaleString('pt-BR')} cartões)
              </span>
            ) : milestone.status === 'projected' && milestone.formattedDuration ? (
              <>
                <span className="t-main font-semibold">
                  {milestone.formattedDuration}
                </span>
                <span className="t-muted">
                  faltam{' '}
                  <strong className="t-sec font-semibold">
                    {milestone.remainingCards.toLocaleString('pt-BR')}
                  </strong>{' '}
                  cartões (~{milestone.remainingWords.toLocaleString('pt-BR')} palavras)
                </span>
              </>
            ) : (
              <span className="t-muted">
                {milestone.status === 'paused'
                  ? 'Defina ao menos 1 dia com meta > 0 para calcular a data.'
                  : milestone.status === 'unlimited'
                  ? 'Defina um ritmo diário para projetar a data exata.'
                  : 'Aumente o ritmo diário para estimar a conclusão.'}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 text-[10.5px] t-muted tabular-nums">
            <div className="app-progress flex-1" style={{ height: 4 }}>
              <div
                className="app-progress-bar transition-all duration-300"
                style={{ width: `${milestone.progressPct}%` }}
              />
            </div>
            <span className="shrink-0 font-medium">
              {milestone.currentCards.toLocaleString('pt-BR')} /{' '}
              {milestone.targetCards.toLocaleString('pt-BR')} ({milestone.progressPct}%)
            </span>
          </div>

          {milestone.deckBelowMilestone && milestone.status !== 'reached' && (
            <p className="text-[10.5px] t-faint leading-snug">
              Baralho atual com {totalDeckCardsCount.toLocaleString('pt-BR')} cartões · cálculo sobre a referência de 2.540 cartões.
            </p>
          )}
        </>
      )}
    </div>
  );

  const anySelectedActive = selectedCardsList.some((c) => !c.isSuspended);

  const clearSelectionState = () => {
    setSelectedCardIds(new Set());
    setBulkActionPanel('none');
    setBulkTagInput('');
  };

  const hasCards = Boolean(activeDeck.cards && activeDeck.cards.length > 0);
  const canStartDue = due > 0 && !activeDeck.isIgnored;

  return (
    <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 pt-6 sm:pt-8 pb-28 md:pb-12 animate-in fade-in duration-300">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 h-8 px-2.5 -ml-2.5 rounded-lg text-[13px] font-medium t-muted app-row-hover mb-5"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar para Biblioteca
      </button>

      {/* ===================== HERO DO BARALHO ===================== */}
      <div className="vivid-card app-hero-card app-card-sheen rounded-[20px] p-5 sm:p-6 border mb-8 flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div
              className={`app-tile-icon w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 text-2xl ${
                activeDeck.color || DECK_THEMES[0].color
              }`}
            >
              {activeDeck.icon ? (
                <EmojiIcon icon={activeDeck.icon} size="xl" />
              ) : (
                <BookOpen className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-[24px] sm:text-[28px] font-semibold t-main tracking-[-0.025em] leading-tight">
                  <TextWithFlags text={activeDeck.name} flagSize="lg" />
                </h1>
                {activeDeck.badge && (
                  <span
                    className="app-item-badge"
                    style={
                      {
                        '--item-rgb': extractItemAccentRgb(
                          activeDeck.color || DECK_THEMES[0].color
                        ),
                      } as React.CSSProperties
                    }
                  >
                    {activeDeck.badge}
                  </span>
                )}
                {activeDeck.isIgnored && (
                  <span className="app-chip gap-1">
                    <EyeOff className="w-3 h-3" /> Ignorado
                  </span>
                )}
                {onOpenDeckSettings && (
                  <button
                    type="button"
                    onClick={(e) => onOpenDeckSettings(activeDeck, e, 'study', true)}
                    className="app-chip gap-1.5 hover:opacity-90 transition-all cursor-pointer tabular-nums"
                    title={weeklyScheduleTooltip}
                  >
                    <Settings2 className="w-3 h-3 t-accent-strong" />
                    {isUsingWeeklySchedule
                      ? dailyNewCap === 0
                        ? 'Folga hoje (0/dia) · Semanal'
                        : `Ritmo hoje: ${dailyNewCap}/dia · Semanal`
                      : dailyNewCap === 0
                      ? 'Ritmo: 0/dia (Pausado)'
                      : dailyNewCap !== null
                      ? `Ritmo: ${dailyNewCap} novos/dia`
                      : 'Ajustar ritmo'}
                  </button>
                )}
              </div>
              {activeDeck.description && (
                <p className="text-[13px] t-muted mt-1 line-clamp-2">
                  {activeDeck.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => startReview(activeDeck.id)}
              disabled={!canStartDue}
              className={`h-10 pl-4 pr-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2 flex-1 sm:flex-none ${
                canStartDue ? 'app-btn-primary' : 'app-btn-disabled'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Revisar</span>
              <span
                className={`min-w-[24px] h-5 px-1.5 rounded-md text-[11px] font-bold flex items-center justify-center tabular-nums ${
                  canStartDue ? 'bg-white/20 text-white' : 'app-inset t-faint'
                }`}
              >
                {activeDeck.isIgnored ? '0' : due}
              </span>
            </button>
            <button
              type="button"
              onClick={() => startReview(activeDeck.id, true)}
              disabled={!hasCards}
              className={`h-10 px-3.5 rounded-xl text-[13px] font-medium flex items-center justify-center gap-1.5 flex-1 sm:flex-none ${
                hasCards ? 'app-btn-secondary' : 'app-btn-disabled'
              }`}
              title="Estudar todos os cartões livremente"
            >
              <FastForward className="w-4 h-4 t-muted" /> Estudo Livre
            </button>
            <button
              type="button"
              onClick={() => openCustomStudyModal('deck', activeDeck.id)}
              disabled={!hasCards}
              className={`h-10 px-3.5 rounded-xl text-[13px] font-medium flex items-center justify-center gap-1.5 flex-1 sm:flex-none ${
                hasCards ? 'app-btn-secondary' : 'app-btn-disabled'
              }`}
              title="Estudo Personalizado / Simulado"
            >
              <SlidersHorizontal className="w-4 h-4 t-muted" /> Personalizar
            </button>
          </div>
        </div>

        {/* Resumo do progresso do nível: Dominados · Em revisão · Liberados hoje · Na fila de espera */}
        <div className="pt-5 border-t app-divider space-y-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="app-inset border rounded-2xl px-4 py-3.5 flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 app-eyebrow">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />{' '}
                Dominados
              </span>
              <div className="flex items-baseline gap-2">
                <span className="app-display text-[28px] sm:text-[32px]">
                  {rawStats.learned}
                </span>
                {activeDeckCardsCount > 0 && (
                  <span className="text-xs font-medium t-muted tabular-nums">
                    ({masteryPct}%)
                  </span>
                )}
              </div>
            </div>

            <div className="app-inset border rounded-2xl px-4 py-3.5 flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 app-eyebrow">
                <span className="w-1.5 h-1.5 rounded-full dot-review" /> Em revisão
              </span>
              <div className="flex items-baseline gap-2">
                <span className="app-display text-[28px] sm:text-[32px]">
                  {inReviewCount}
                </span>
                {rawStats.learning > 0 && (
                  <span className="text-[11px] font-medium t-muted tabular-nums">
                    ({rawStats.learning} aprend.)
                  </span>
                )}
              </div>
            </div>

            <div className="app-inset border rounded-2xl px-4 py-3.5 flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 app-eyebrow">
                <span className="w-1.5 h-1.5 rounded-full dot-new" /> Liberados hoje
              </span>
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="app-display text-[28px] sm:text-[32px]">
                  {stats.new}
                </span>
                {dailyNewCap !== null && (
                  <span className="text-[11px] font-medium t-muted tabular-nums">
                    {newDoneToday > 0
                      ? `${newDoneToday}/${dailyNewCap} feitos hoje`
                      : dailyNewCap === 0 && isUsingWeeklySchedule
                      ? 'folga hoje'
                      : `limite ${dailyNewCap}/dia`}
                  </span>
                )}
              </div>
            </div>

            <div className="app-inset border rounded-2xl px-4 py-3.5 flex flex-col gap-1.5">
              <span className="inline-flex items-center gap-1.5 app-eyebrow">
                <Clock className="w-3 h-3 t-faint" /> Na fila de espera
              </span>
              <div className="flex items-baseline gap-2">
                <span className="app-display text-[28px] sm:text-[32px]">
                  {waitingNewCount}
                </span>
                <span className="text-[11px] font-medium t-muted">
                  próximos dias
                </span>
              </div>
            </div>
          </div>

          {activeDeckCardsCount > 0 && (
            <div className="flex items-center gap-3 text-[11.5px] t-muted">
              <div className="app-progress flex-1" style={{ height: 5 }}>
                <div
                  className="app-progress-bar"
                  style={{ width: `${masteryPct}%` }}
                />
              </div>
              <span className="font-medium tabular-nums shrink-0">
                {rawStats.learned} de {activeDeckCardsCount} dominados
              </span>
            </div>
          )}

          {/* Painel exclusivo de Previsão de Progresso (somente Mandarim / flag showHskProjection) */}
          {hskProjection && (
            <div className="app-inset border rounded-2xl p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <TrendingUp className="w-3.5 h-3.5 t-accent-strong shrink-0" />
                  <span className="app-eyebrow">Previsão de Progresso · Mandarim HSK</span>
                  <span className="app-chip tabular-nums">
                    {hskProjection.avgDailyNewCards === null
                      ? 'Sem limite'
                      : hskProjection.weeklyTotalNewCards === 0
                      ? 'Pausado (0/sem)'
                      : hskProjection.isUsingWeeklySchedule
                      ? `${hskProjection.weeklyTotalNewCards}/sem (~${hskProjection.avgDailyNewCards
                          .toFixed(1)
                          .replace('.', ',')}/dia)`
                      : `${hskProjection.todayLimit ?? 0}/dia`}
                  </span>
                </div>

                {onOpenDeckSettings && (
                  <button
                    type="button"
                    onClick={(e) => onOpenDeckSettings(activeDeck, e, 'study', true)}
                    className="text-[11px] font-semibold t-accent hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Settings2 className="w-3 h-3" />
                    Ajustar ritmo
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {renderProjectionCard(
                  'Marco HSK 4 (Exame UFMG)',
                  '2.540 cartões (~1.270 palavras · ref. 1.200 oficiais)',
                  hskProjection.hsk4
                )}
                {renderProjectionCard(
                  'Conclusão Total (Trilha HSK 1–4)',
                  hskProjection.totalActiveCards > 0
                    ? `Zerar 100% da fila (${hskProjection.totalActiveCards.toLocaleString(
                        'pt-BR'
                      )} cartões · ~${hskProjection.totalActiveWords.toLocaleString(
                        'pt-BR'
                      )} palavras)`
                    : 'Adicione cartões para projetar a conclusão',
                  hskProjection.fullDeck,
                  hskProjection.totalActiveCards === 0
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ===================== EDITOR + LISTA DE CARTÕES ===================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Coluna Esquerda: Criador / Editor de Cartão */}
        <div className="lg:col-span-4">
          <div className="vivid-card app-card-sheen rounded-[20px] p-5 border lg:sticky lg:top-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-[15px] font-semibold t-main tracking-[-0.015em] flex items-center gap-2">
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center border"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                    borderColor: 'var(--accent-border)',
                  }}
                >
                  {editingCardId ? (
                    <Pencil className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                </span>
                {editingCardId ? 'Editar Cartão' : 'Novo Cartão'}
              </h3>
              {editingCardId && (
                <button
                  type="button"
                  onClick={() => {
                    setShowExtraFields(false);
                    onCancelEditCard();
                  }}
                  className="app-icon-btn"
                  style={{ width: 28, height: 28, borderRadius: 8 }}
                  title="Cancelar edição"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-1 glass-segment p-1 rounded-xl mb-5">
              {CARD_TYPES.map((type) => {
                const IconComp = type.Icon;
                const active = cardType === type.id;
                return (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setCardType(type.id)}
                    className={`flex items-center justify-center gap-1.5 h-9 px-2.5 rounded-[9px] text-xs font-semibold transition-all ${
                      active
                        ? 'glass-segment-active'
                        : 't-muted app-row-hover border border-transparent'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5" /> {type.label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSaveCard} className="space-y-4">
              <RichTextEditor
                label="Frente"
                placeholder="Conteúdo da frente do cartão..."
                value={newCardFront}
                onChange={setNewCardFront}
              />

              <DuplicateCardAlert
                matches={duplicateMatches}
                inputKey={debouncedFront}
                onEditExisting={(match) => {
                  if (match.scope === 'same-deck') {
                    editCard(match.card);
                  } else if (onOpenCardFromDeck) {
                    onOpenCardFromDeck(match.deckId, match.card);
                  }
                }}
              />

              {cardType === 'choice' && (
                <div className="space-y-2 pt-3 border-t app-divider">
                  <label className="app-field-label">
                    Opções (marque a correta)
                  </label>
                  {choiceOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setCorrectOption(idx)}
                        className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                          correctOption === idx
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'app-inset text-transparent hover:border-slate-500'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                      </button>
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateChoiceOption(idx, e.target.value)}
                        className={`app-input-inset w-full h-9 text-[13px] rounded-xl px-3 ${
                          correctOption === idx
                            ? 'border-emerald-500/50 font-semibold'
                            : ''
                        }`}
                        placeholder={`Alternativa ${idx + 1}`}
                      />
                      {choiceOptions.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeChoiceOption(idx)}
                          className="app-icon-btn is-danger shrink-0"
                          style={{ width: 30, height: 30 }}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                  {choiceOptions.length < 6 && (
                    <button
                      type="button"
                      onClick={addChoiceOption}
                      className="inline-flex items-center gap-1 text-xs font-semibold t-accent app-ghost px-2 py-1 rounded-lg mt-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Adicionar opção
                    </button>
                  )}
                </div>
              )}

              {cardType === 'tf' && (
                <div className="pt-3 border-t app-divider">
                  <label className="app-field-label">Qual a certa?</label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTfCorrect(true)}
                      className={`flex-1 h-9 rounded-xl text-xs font-semibold border transition-all ${
                        tfCorrect
                          ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-400'
                          : 'app-btn-soft'
                      }`}
                    >
                      Verdadeiro
                    </button>
                    <button
                      type="button"
                      onClick={() => setTfCorrect(false)}
                      className={`flex-1 h-9 rounded-xl text-xs font-semibold border transition-all ${
                        !tfCorrect
                          ? 'bg-rose-500/15 border-rose-500/45 text-rose-400'
                          : 'app-btn-soft'
                      }`}
                    >
                      Falso
                    </button>
                  </div>
                </div>
              )}

              {cardType === 'typing' && (
                <div className="pt-3 border-t app-divider">
                  <label className="app-field-label">Gabarito</label>
                  <input
                    type="text"
                    value={typeAnswer}
                    onChange={(e) => setTypeAnswer(e.target.value)}
                    className="app-input-inset w-full h-10 font-mono text-[13px] rounded-xl px-3"
                    placeholder="Resposta exata..."
                  />
                </div>
              )}

              <div className="pt-3 border-t app-divider">
                <RichTextEditor
                  label="Verso"
                  placeholder="Conteúdo do verso do cartão..."
                  value={newCardBack}
                  onChange={setNewCardBack}
                />
              </div>

              {/* Opções rápidas de estudo e idiomas */}
              <div className="pt-3 border-t app-divider space-y-2">
                {setNewCardAudioOnly && (
                  <button
                    type="button"
                    onClick={() => setNewCardAudioOnly(!newCardAudioOnly)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all ${
                      newCardAudioOnly ? 'glass-segment-active' : 'app-btn-soft'
                    }`}
                  >
                    <span className="flex items-center gap-2 text-xs font-medium">
                      <Volume2 className="w-3.5 h-3.5 shrink-0" />
                      Modo Apenas Áudio (ocultar frente)
                    </span>
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                        newCardAudioOnly
                          ? 'app-btn-primary border-transparent'
                          : 'app-surface text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </div>
                  </button>
                )}

                {!editingCardId &&
                  cardType === 'standard' &&
                  setCreateReversedCard && (
                    <button
                      type="button"
                      onClick={() => setCreateReversedCard(!createReversedCard)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all ${
                        createReversedCard ? 'glass-segment-active' : 'app-btn-soft'
                      }`}
                      title="Cria Frente → Verso e Verso → Frente vinculados: ao revisar um lado, o irmão é enterrado automaticamente até amanhã."
                    >
                      <span className="flex items-center gap-2 text-xs font-medium">
                        <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                        Criar também cartão invertido
                      </span>
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          createReversedCard
                            ? 'app-btn-primary border-transparent'
                            : 'app-surface text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                      </div>
                    </button>
                  )}

                {/* Campos extras recolhíveis */}
                {(setNewCardPhonetic || setNewCardHint || setNewCardMnemonic) && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowExtraFields((prev) => !prev)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl app-btn-soft text-xs font-medium"
                    >
                      <span>Campos extras (Fonética, Dica, Mnemônico)</span>
                      {showExtraFields ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>

                    {showExtraFields && (
                      <div className="space-y-3 mt-2.5 p-3 rounded-xl app-inset border animate-in fade-in duration-150">
                        {setNewCardPhonetic && (
                          <div>
                            <label className="app-field-label">
                              Transcrição Fonética (Pinyin / IPA)
                            </label>
                            <input
                              type="text"
                              value={newCardPhonetic}
                              onChange={(e) =>
                                setNewCardPhonetic(e.target.value)
                              }
                              placeholder="Opcional..."
                              className="app-input w-full h-9 font-mono text-xs rounded-xl px-3"
                            />
                          </div>
                        )}

                        {setNewCardHint && (
                          <div>
                            <label className="app-field-label">
                              Dica (exibida na frente sob demanda)
                            </label>
                            <input
                              type="text"
                              value={newCardHint}
                              onChange={(e) => setNewCardHint(e.target.value)}
                              placeholder="Opcional..."
                              className="app-input w-full h-9 text-xs rounded-xl px-3"
                            />
                          </div>
                        )}

                        {setNewCardMnemonic && (
                          <div>
                            <label className="app-field-label">
                              Mnemônico / Observação (exibido no verso)
                            </label>
                            <textarea
                              value={newCardMnemonic}
                              onChange={(e) =>
                                setNewCardMnemonic(e.target.value)
                              }
                              placeholder="Opcional..."
                              className="app-input w-full text-xs rounded-xl p-2.5 resize-none h-16 custom-scrollbar"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t app-divider">
                <label className="app-field-label flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 t-accent-strong" /> Etiquetas (#tags)
                </label>
                <input
                  type="text"
                  value={cardTagsInput}
                  onChange={(e) => setCardTagsInput(e.target.value)}
                  placeholder="Digite as #tags separadas por espaço..."
                  className="app-input-inset w-full h-9 text-xs rounded-xl px-3"
                />
                {deckTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {deckTags.slice(0, 8).map((t) => {
                      const isTagged = parseTagsString(cardTagsInput).includes(t);
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => {
                            const current = parseTagsString(cardTagsInput);
                            if (current.includes(t)) {
                              setCardTagsInput(
                                current
                                  .filter((x) => x !== t)
                                  .map((x) => `#${x}`)
                                  .join(' ')
                              );
                            } else {
                              setCardTagsInput(
                                [...current, t].map((x) => `#${x}`).join(' ')
                              );
                            }
                          }}
                          className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md border transition-all ${
                            isTagged ? 'glass-segment-active' : 'app-btn-soft'
                          }`}
                        >
                          #{t}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-1">
                {editingCardId && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowExtraFields(false);
                      onCancelEditCard();
                    }}
                    className="w-1/3 app-btn-secondary h-10 rounded-xl text-[13px] font-medium"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  type="submit"
                  className={`app-btn-primary h-10 rounded-xl text-[13px] font-semibold ${
                    editingCardId ? 'w-2/3' : 'w-full'
                  }`}
                >
                  {editingCardId ? 'Salvar Cartão' : 'Adicionar Cartão'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Coluna Direita: Lista e Filtros */}
        <div className="lg:col-span-8 space-y-4 relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-[16px] font-semibold t-main tracking-[-0.015em]">
                Cartões
              </h2>
              <span className="app-chip">
                {filteredDeckCards.length !== allDeckCards.length
                  ? `${filteredDeckCards.length} de ${allDeckCards.length}`
                  : allDeckCards.length}
              </span>
              {leechCount > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setDeckStatusFilter(
                      deckStatusFilter === 'leech' ? 'all' : 'leech'
                    )
                  }
                  className={`inline-flex items-center gap-1 h-6 text-[11px] font-semibold px-2.5 rounded-md border transition-all ${
                    deckStatusFilter === 'leech'
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/15'
                  }`}
                  title="Filtrar cartões difíceis (Sanguessugas)"
                >
                  <AlertTriangle className="w-3 h-3" /> {leechCount}{' '}
                  {leechCount === 1 ? 'sanguessuga' : 'sanguessugas'}
                </button>
              )}
            </div>

            {hasCards && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                {isSelectMode && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetIds = filteredDeckCards.map((c) => c.id);
                      const allFilteredSelected =
                        targetIds.length > 0 &&
                        targetIds.every((id) => selectedCardIds.has(id));
                      if (allFilteredSelected) {
                        clearSelectionState();
                      } else {
                        setSelectedCardIds(new Set(targetIds));
                      }
                    }}
                    className="app-btn-secondary h-8 px-3 rounded-lg text-xs font-medium flex-1 sm:flex-none"
                  >
                    {filteredDeckCards.length > 0 &&
                    filteredDeckCards.every((c) => selectedCardIds.has(c.id))
                      ? 'Desmarcar Visíveis'
                      : 'Selecionar Visíveis'}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setIsSelectMode(!isSelectMode);
                    clearSelectionState();
                  }}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all flex-1 sm:flex-none ${
                    isSelectMode ? 'glass-segment-active' : 'app-btn-secondary'
                  }`}
                >
                  {isSelectMode ? 'Concluir Seleção' : 'Selecionar Múltiplos'}
                </button>
              </div>
            )}
          </div>

          {allDeckCards.length > 0 && (
            <div className="vivid-card app-card-sheen p-3.5 rounded-2xl border flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-grow">
                  <Search className="w-4 h-4 t-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                  <input
                    type="text"
                    value={deckSearchQuery}
                    onChange={(e) => setDeckSearchQuery(e.target.value)}
                    placeholder="Buscar por termo ou título..."
                    className="app-input-inset w-full h-10 text-[13px] rounded-xl pl-10 pr-9"
                  />
                  {deckSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setDeckSearchQuery('')}
                      className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-md flex items-center justify-center t-muted app-row-hover"
                      title="Limpar busca"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
                <GlassSelect
                  value={deckTypeFilter}
                  onChange={(val) => setDeckTypeFilter(val)}
                  variant="inset"
                  className="h-10 sm:min-w-[168px]"
                  menuMinWidth={195}
                  options={[
                    { value: 'all', label: 'Todos os Tipos' },
                    { value: 'standard', label: 'Padrão' },
                    { value: 'choice', label: 'Múltipla Escolha' },
                    { value: 'tf', label: 'Verdadeiro / Falso' },
                    { value: 'typing', label: 'Digitação' },
                  ]}
                />
                {deckTags.length > 0 && (
                  <GlassSelect
                    value={deckTagFilter}
                    onChange={(val) => setDeckTagFilter(val)}
                    variant="inset"
                    leadingIcon={<Tag className="w-3.5 h-3.5" />}
                    className="h-10 sm:min-w-[164px]"
                    menuMinWidth={195}
                    options={[
                      { value: 'all', label: 'Todas as #tags' },
                      ...deckTags.map((t) => ({
                        value: t,
                        label: `#${t}`,
                      })),
                    ]}
                  />
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'Todos' },
                  { id: 'unlearned', label: `Não Aprendidos (${unlearnedCount})` },
                  { id: 'new', label: 'Novos' },
                  { id: 'learning', label: 'Aprender' },
                  { id: 'review', label: 'Revisar' },
                  { id: 'learned', label: 'Aprendidos' },
                  { id: 'leech', label: 'Sanguessugas' },
                  { id: 'suspended', label: 'Suspensos' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setDeckStatusFilter(tab.id)}
                    className={`h-7 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all border ${
                      deckStatusFilter === tab.id
                        ? 'glass-segment-active'
                        : 'app-btn-soft'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            {filteredDeckCards.slice(0, visibleCardsLimit).map((card) => {
              const cardState =
                card.state !== undefined ? card.state : card.reviews > 0 ? 2 : 0;
              let statusLabel = '';
              let statusChipClass = 'app-chip';
              if (card.isSuspended) {
                statusLabel = 'Suspenso';
                statusChipClass = 'app-chip';
              } else if (isCardBuried(card)) {
                statusLabel = 'Enterrado até amanhã';
                statusChipClass = 'app-chip app-chip-accent';
              } else if (cardState === 0 || card.reviews === 0) {
                if (
                  waitingNewCount > 0 &&
                  releasedNewIds &&
                  !releasedNewIds.has(card.id)
                ) {
                  statusLabel = 'Fila de espera';
                  statusChipClass = 'app-chip';
                } else {
                  statusLabel = 'Novo';
                  statusChipClass = 'app-chip chip-new';
                }
              } else if (cardState === 1 || cardState === 3 || card.interval < 1) {
                statusLabel = 'Aprender';
                statusChipClass = 'app-chip chip-learn';
              } else if (checkCardDue(card)) {
                statusLabel = 'Revisar';
                statusChipClass = 'app-chip chip-review';
              } else {
                statusLabel = 'Aprendido';
                statusChipClass = 'app-chip';
              }

              const leech = isCardLeech(card);
              const isAudioOnly = Boolean(card.audioOnlyFront || card.audioOnly);
              const typeObj =
                CARD_TYPES.find((t) => t.id === (card.type || 'standard')) ||
                CARD_TYPES[0];
              const TypeIconComp = typeObj.Icon;
              const isSelected = isSelectMode && selectedCardIds.has(card.id);
              const isEditingThis = editingCardId === card.id;

              return (
                <div
                  key={card.id}
                  className={`vivid-card vivid-card-hover app-card-sheen p-4 sm:p-5 rounded-[18px] border flex items-start gap-3 sm:gap-4 group anki-content ${
                    card.isSuspended ? 'opacity-60' : ''
                  } ${isSelectMode ? 'cursor-pointer' : ''}`}
                  style={
                    isSelected || isEditingThis
                      ? {
                          borderColor: 'var(--accent-primary)',
                          boxShadow:
                            'var(--glass-specular), 0 0 0 1px var(--accent-border), var(--shadow-soft)',
                        }
                      : leech
                      ? { borderColor: 'rgba(245, 158, 11, 0.35)' }
                      : undefined
                  }
                  onClick={() => {
                    if (isSelectMode) toggleCardSelection(card.id);
                  }}
                >
                  {isSelectMode && (
                    <div className="flex items-center pt-0.5 shrink-0">
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center transition-colors border ${
                          isSelected
                            ? 'app-btn-primary border-transparent'
                            : 'app-checkbox-empty'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-grow min-w-0">
                    <div className="max-h-64 overflow-y-auto custom-scrollbar min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                        <span className="app-chip gap-1">
                          <TypeIconComp className="w-3 h-3" /> {typeObj.label}
                        </span>
                        <span className={statusChipClass}>{statusLabel}</span>
                        {card.siblingGroupId && (
                          <span
                            className="app-chip gap-1"
                            title="Par reversível vinculado: ao revisar este cartão, o irmão é enterrado até amanhã"
                          >
                            <ArrowLeftRight className="w-3 h-3" /> Par reversível
                          </span>
                        )}
                        {isAudioOnly && (
                          <span className="inline-flex items-center gap-1 h-5 px-2 rounded-md text-[10.5px] font-semibold bg-cyan-500/15 text-cyan-400">
                            <Volume2 className="w-3 h-3" /> Apenas Áudio
                          </span>
                        )}
                        {leech && (
                          <span
                            className="inline-flex items-center gap-1 h-5 px-2 rounded-md text-[10.5px] font-semibold bg-amber-500/15 text-amber-400"
                            title={`Cartão difícil (Dificuldade FSRS: ${
                              card.difficulty ? card.difficulty.toFixed(1) : '--'
                            } · Lapsos em revisão: ${getEffectiveLapses(
                              card
                            )}). Considere simplificar ou dividir este cartão.`}
                          >
                            <AlertTriangle className="w-3 h-3" /> Sanguessuga{' '}
                            {card.difficulty
                              ? `(D: ${card.difficulty.toFixed(1)})`
                              : ''}
                          </span>
                        )}
                        {(card.tags || []).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeckTagFilter(deckTagFilter === t ? 'all' : t);
                            }}
                            className="app-chip app-chip-accent hover:opacity-90 transition-opacity"
                          >
                            #{t}
                          </button>
                        ))}
                      </div>
                      <div
                        className="t-main font-medium text-[14.5px] leading-relaxed break-words"
                        dangerouslySetInnerHTML={{ __html: card.front }}
                      />
                      {card.phonetic && (
                        <div className="text-xs font-mono t-accent mt-1.5">
                          <ColoredPinyin
                            text={card.phonetic}
                            enabled={colorPinyin}
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-3.5 md:pt-0 md:pl-4 border-t md:border-t-0 md:border-l app-divider max-h-64 overflow-y-auto custom-scrollbar min-w-0">
                      <span className="app-eyebrow mb-1.5 block">
                        {card.type === 'standard'
                          ? 'Verso'
                          : card.type === 'typing'
                          ? `Gabarito: ${card.typeAnswer}`
                          : card.type === 'tf'
                          ? `Gabarito: ${card.isTrue ? 'Verdadeiro' : 'Falso'}`
                          : 'Detalhes'}
                      </span>
                      <div
                        className="t-sec text-[14px] leading-relaxed break-words"
                        dangerouslySetInnerHTML={{ __html: card.back || '' }}
                      />
                    </div>
                  </div>

                  {!isSelectMode && (
                    <div className="flex flex-col gap-1 shrink-0">
                      {onSpeakCard && (
                        <button
                          type="button"
                          onClick={(e) => onSpeakCard(card, e)}
                          className="app-icon-btn opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                          style={{ width: 32, height: 32, borderRadius: 9 }}
                          title="Ouvir pronúncia"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          editCard(card);
                        }}
                        className="app-icon-btn opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                        style={{ width: 32, height: 32, borderRadius: 9 }}
                        title="Editar"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSuspendCard(card.id);
                        }}
                        className={`app-icon-btn focus:opacity-100 ${
                          card.isSuspended
                            ? 'text-amber-400 opacity-100'
                            : 'opacity-100 md:opacity-0 md:group-hover:opacity-100'
                        }`}
                        style={{ width: 32, height: 32, borderRadius: 9 }}
                        title={
                          card.isSuspended
                            ? 'Reativar Cartão'
                            : 'Suspender Cartão'
                        }
                      >
                        {card.isSuspended ? (
                          <PlayCircle className="w-3.5 h-3.5" />
                        ) : (
                          <PauseCircle className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deleteCard(card.id);
                        }}
                        className="app-icon-btn is-danger opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                        style={{ width: 32, height: 32, borderRadius: 9 }}
                        title="Eliminar"
                        aria-label="Excluir cartão"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {filteredDeckCards.length > visibleCardsLimit && (() => {
              const remainingCount = filteredDeckCards.length - visibleCardsLimit;
              const nextStep = Math.min(CARDS_PAGE_SIZE, remainingCount);
              const largeStep = Math.min(CARDS_LARGE_STEP, remainingCount);
              return (
                <div className="flex flex-col items-center gap-2 pt-3">
                  <span className="text-xs t-muted tabular-nums">
                    Exibindo {visibleCardsLimit} de {filteredDeckCards.length} cartões
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setVisibleCardsLimit((prev) => prev + CARDS_PAGE_SIZE)
                      }
                      className="app-btn-secondary h-9 px-4 rounded-xl text-xs font-semibold tabular-nums"
                    >
                      Carregar mais (+{nextStep})
                    </button>
                    {remainingCount > CARDS_PAGE_SIZE &&
                      (filteredDeckCards.length <= 300 ? (
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleCardsLimit(filteredDeckCards.length)
                          }
                          className="app-btn-soft h-9 px-3 rounded-xl text-xs font-medium tabular-nums"
                        >
                          Exibir todos ({filteredDeckCards.length})
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleCardsLimit((prev) => prev + CARDS_LARGE_STEP)
                          }
                          className="app-btn-soft h-9 px-3 rounded-xl text-xs font-medium tabular-nums"
                        >
                          Carregar +{largeStep}
                        </button>
                      ))}
                  </div>
                </div>
              );
            })()}
          </div>

          {allDeckCards.length > 0 && filteredDeckCards.length === 0 && (
            <div className="vivid-card app-card-sheen border rounded-[20px] px-6 py-12 text-center flex flex-col items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl app-inset border flex items-center justify-center">
                <Search className="w-5 h-5 t-faint" />
              </div>
              <p className="text-sm font-semibold t-main">
                Nenhum cartão corresponde aos filtros aplicados.
              </p>
              <button
                type="button"
                onClick={() => {
                  setDeckSearchQuery('');
                  setDeckStatusFilter('all');
                  setDeckTypeFilter('all');
                  setDeckTagFilter('all');
                }}
                className="app-btn-soft mt-1 h-8 px-3 rounded-lg text-xs font-semibold"
              >
                Limpar filtros
              </button>
            </div>
          )}

          {!hasCards && (
            <div className="vivid-card app-card-sheen border rounded-[20px] px-6 py-12 text-center flex flex-col items-center gap-2">
              <div className="w-11 h-11 rounded-2xl app-inset border flex items-center justify-center">
                <BookOpen className="w-5 h-5 t-faint" />
              </div>
              <p className="text-sm font-semibold t-main">
                Este baralho ainda está vazio.
              </p>
              <p className="text-xs t-muted">
                Use o editor ao lado para adicionar seu primeiro cartão.
              </p>
            </div>
          )}

          {/* Barra flutuante de ações em lote */}
          {selectedCardIds.size > 0 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 w-[94vw] max-w-3xl app-menu app-card-sheen p-3.5 rounded-2xl flex flex-col gap-3 z-50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="app-chip app-chip-accent">
                    {selectedCardIds.size}
                  </span>
                  <span className="text-xs sm:text-[13px] t-main font-semibold whitespace-nowrap">
                    {selectedCardIds.size === 1 ? 'selecionado' : 'selecionados'}
                  </span>
                  <button
                    type="button"
                    onClick={clearSelectionState}
                    className="text-xs t-muted app-ghost px-2 py-1 rounded-lg font-medium"
                  >
                    Desmarcar
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setBulkActionPanel('none');
                      onOpenMoveCardsModal();
                    }}
                    className="app-btn-primary h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                  >
                    <CornerUpRight className="w-3.5 h-3.5" /> Mover
                  </button>

                  {onBulkAddTagToCards && (
                    <button
                      type="button"
                      onClick={() =>
                        setBulkActionPanel((prev) =>
                          prev === 'tag' ? 'none' : 'tag'
                        )
                      }
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                        bulkActionPanel === 'tag'
                          ? 'glass-segment-active'
                          : 'app-btn-secondary'
                      }`}
                    >
                      <Tag className="w-3.5 h-3.5" /> Etiqueta
                    </button>
                  )}

                  {onBulkToggleSuspendCards && (
                    <button
                      type="button"
                      onClick={() => {
                        onBulkToggleSuspendCards();
                        setBulkActionPanel('none');
                      }}
                      className="app-btn-secondary h-8 px-3 rounded-lg text-xs font-semibold flex items-center gap-1.5"
                    >
                      {anySelectedActive ? (
                        <>
                          <PauseCircle className="w-3.5 h-3.5 text-amber-400" />{' '}
                          Suspender
                        </>
                      ) : (
                        <>
                          <PlayCircle className="w-3.5 h-3.5 text-emerald-400" />{' '}
                          Reativar
                        </>
                      )}
                    </button>
                  )}

                  {onBulkResetCardsProgress && (
                    <button
                      type="button"
                      onClick={() =>
                        setBulkActionPanel((prev) =>
                          prev === 'reset' ? 'none' : 'reset'
                        )
                      }
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                        bulkActionPanel === 'reset'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                          : 'app-btn-secondary'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-400" /> Zerar
                    </button>
                  )}

                  {onBulkDeleteCards && (
                    <button
                      type="button"
                      onClick={() =>
                        setBulkActionPanel((prev) =>
                          prev === 'delete' ? 'none' : 'delete'
                        )
                      }
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                        bulkActionPanel === 'delete'
                          ? 'app-btn-danger'
                          : 'app-btn-danger-soft'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir
                    </button>
                  )}
                </div>
              </div>

              {bulkActionPanel === 'tag' && onBulkAddTagToCards && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!bulkTagInput.trim()) return;
                    onBulkAddTagToCards(bulkTagInput);
                    setBulkTagInput('');
                    setBulkActionPanel('none');
                  }}
                  className="flex items-center gap-2 pt-2.5 border-t app-divider"
                >
                  <input
                    type="text"
                    autoFocus
                    value={bulkTagInput}
                    onChange={(e) => setBulkTagInput(e.target.value)}
                    placeholder="Digite as #tags para aplicar..."
                    className="app-input-inset flex-grow h-9 text-xs sm:text-[13px] rounded-xl px-3"
                  />
                  <button
                    type="submit"
                    disabled={!bulkTagInput.trim()}
                    className={`h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                      bulkTagInput.trim() ? 'app-btn-primary' : 'app-btn-disabled'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" /> Aplicar
                  </button>
                  <button
                    type="button"
                    onClick={() => setBulkActionPanel('none')}
                    className="app-icon-btn"
                    style={{ width: 32, height: 32 }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </form>
              )}

              {bulkActionPanel === 'reset' && onBulkResetCardsProgress && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t app-divider text-xs">
                  <span className="text-amber-400 font-semibold">
                    Zerar histórico FSRS e voltar {selectedCardIds.size}{' '}
                    {selectedCardIds.size === 1 ? 'cartão' : 'cartões'} para Novo?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkActionPanel('none')}
                      className="app-btn-secondary h-8 px-3 rounded-lg font-medium"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onBulkResetCardsProgress();
                        setBulkActionPanel('none');
                      }}
                      className="h-8 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold transition-colors"
                    >
                      Confirmar Reset
                    </button>
                  </div>
                </div>
              )}

              {bulkActionPanel === 'delete' && onBulkDeleteCards && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t app-divider text-xs">
                  <span className="text-rose-400 font-semibold">
                    Excluir permanentemente {selectedCardIds.size}{' '}
                    {selectedCardIds.size === 1 ? 'cartão' : 'cartões'}?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkActionPanel('none')}
                      className="app-btn-secondary h-8 px-3 rounded-lg font-medium"
                    >
                      Cancelar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onBulkDeleteCards();
                        setBulkActionPanel('none');
                      }}
                      className="app-btn-danger h-8 px-3 rounded-lg font-semibold"
                    >
                      Confirmar Exclusão
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
