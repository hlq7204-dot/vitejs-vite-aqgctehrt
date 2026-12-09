import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  TrendingUp,
  Filter,
  BarChart2,
  Target,
  CalendarDays,
  PieChart,
  ChevronDown,
  Search,
  Check,
  Minus,
  X,
  Folder as FolderIcon,
  BookOpen,
  Layers,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import type {
  ActivityMap,
  Card,
  CustomStudyConfig,
  Deck,
  Folder,
} from '../../types';
import { DECK_THEMES } from '../../constants/themes';
import { forgetting_curve, getCardRatingBreakdown } from '../../utils/fsrs';
import {
  getReleasedActiveCards,
  type DeckFractionalStats,
} from '../../utils/helpers';
import { SubjectRadarPanel } from '../stats/SubjectRadarPanel';
import { EmojiIcon, TextWithFlags } from '../ui/EmojiIcon';
import { matchesSmartSearch } from '../../utils/smartSearch';

interface ReportsViewProps {
  validDecks: Deck[];
  folders?: Folder[];
  activityMap: ActivityMap;
  reportPeriod: string;
  setReportPeriod: (period: string) => void;
  selectedDeckIds: string[] | null;
  setSelectedDeckIds: React.Dispatch<React.SetStateAction<string[] | null>>;
  desiredRetention: number;
  getDeckStats?: (deck: Deck) => DeckFractionalStats;
  startReview?: (
    deckId: string | null,
    forceAll?: boolean,
    folderId?: string | null,
    studyAllGlobal?: boolean
  ) => void;
  openCustomStudyModal?: (
    sourceType?: 'all' | 'folder' | 'deck',
    sourceId?: string | null,
    presetOverride?: CustomStudyConfig['preset']
  ) => void;
}

interface DeckGroup {
  key: string;
  label: string;
  isRoot: boolean;
  decks: Deck[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  validDecks,
  folders = [],
  activityMap,
  reportPeriod,
  setReportPeriod,
  selectedDeckIds,
  setSelectedDeckIds,
  desiredRetention,
  getDeckStats,
  startReview,
  openCustomStudyModal,
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterQuery, setFilterQuery] = useState('');
  const [showIgnoredDecks, setShowIgnoredDecks] = useState(false);
  const filterPopoverRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Fecha o popover ao clicar fora ou pressionar Esc
  useEffect(() => {
    if (!isFilterOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        filterPopoverRef.current &&
        !filterPopoverRef.current.contains(e.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFilterOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFilterOpen]);

  useEffect(() => {
    if (isFilterOpen) {
      const t = setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    } else {
      setFilterQuery('');
    }
  }, [isFilterOpen]);

  const activeDecks = useMemo(
    () => validDecks.filter((d) => !d.isIgnored),
    [validDecks]
  );
  const ignoredDecks = useMemo(
    () => validDecks.filter((d) => !!d.isIgnored),
    [validDecks]
  );

  // Se algum baralho ignorado já estiver selecionado manualmente, mantém visível
  const hasSelectedIgnored = useMemo(() => {
    if (!selectedDeckIds) return false;
    const set = new Set(selectedDeckIds);
    return ignoredDecks.some((d) => set.has(d.id));
  }, [selectedDeckIds, ignoredDecks]);

  const effectiveShowIgnored = showIgnoredDecks || hasSelectedIgnored;

  // Mapa do caminho completo de cada pasta (ex: "Idiomas > Mandarim")
  const folderPathMap = useMemo(() => {
    const byId = new Map<string, Folder>();
    folders.forEach((f) => byId.set(f.id, f));

    const cache = new Map<string, string>();
    const resolvePath = (folderId: string | null): string => {
      if (!folderId) return '';
      if (cache.has(folderId)) return cache.get(folderId)!;
      const parts: string[] = [];
      let curr: string | null = folderId;
      const seen = new Set<string>();
      while (curr && !seen.has(curr)) {
        seen.add(curr);
        const f = byId.get(curr);
        if (!f) break;
        parts.unshift(f.name);
        curr = f.parentId;
      }
      const path = parts.join(' › ');
      cache.set(folderId, path);
      return path;
    };

    folders.forEach((f) => resolvePath(f.id));
    return cache;
  }, [folders]);

  // Lista de baralhos disponíveis no seletor ( filtrados pela busca e toggle de ignorados )
  const selectableDecks = useMemo(() => {
    const base = effectiveShowIgnored ? validDecks : activeDecks;
    const q = filterQuery.trim();
    if (!q) return base;

    return base.filter((d) => {
      const folderPath = d.parentId ? folderPathMap.get(d.parentId) || '' : '';
      const deckTags = Array.from(
        new Set((d.cards || []).flatMap((c) => c.tags || []))
      );
      return matchesSmartSearch(q, [d.name, d.description, folderPath, deckTags]);
    });
  }, [validDecks, activeDecks, effectiveShowIgnored, filterQuery, folderPathMap]);

  // Agrupa baralhos por Coleção / Pasta para seleção rápida por pasta inteira ou individual
  const groupedDecks = useMemo<DeckGroup[]>(() => {
    const groupsMap = new Map<string, DeckGroup>();

    selectableDecks.forEach((deck) => {
      const path = deck.parentId ? folderPathMap.get(deck.parentId) || '' : '';
      const key = path ? `folder:${deck.parentId}` : '__root__';
      const label = path || 'Sem Coleção (Raiz)';
      if (!groupsMap.has(key)) {
        groupsMap.set(key, {
          key,
          label,
          isRoot: !path,
          decks: [],
        });
      }
      groupsMap.get(key)!.decks.push(deck);
    });

    return Array.from(groupsMap.values()).sort((a, b) => {
      if (a.isRoot !== b.isRoot) return a.isRoot ? 1 : -1;
      return a.label.localeCompare(b.label, 'pt-BR');
    });
  }, [selectableDecks, folderPathMap]);

  // Baralhos efetivamente selecionados para os cálculos do relatório
  const isAllActiveMode = selectedDeckIds === null;

  const validDeckIdSet = useMemo(
    () => new Set(validDecks.map((d) => d.id)),
    [validDecks]
  );

  const customSelectedIdSet = useMemo(() => {
    if (!selectedDeckIds) return new Set<string>();
    return new Set(selectedDeckIds.filter((id) => validDeckIdSet.has(id)));
  }, [selectedDeckIds, validDeckIdSet]);

  const effectiveSelectedDecks = useMemo(() => {
    if (isAllActiveMode) return activeDecks;
    return validDecks.filter((d) => customSelectedIdSet.has(d.id));
  }, [isAllActiveMode, activeDecks, validDecks, customSelectedIdSet]);

  // Ações de manipulação livre da seleção
  const handleSelectAllActiveDefault = () => {
    setSelectedDeckIds(null);
  };

  const handleToggleDeck = (deckId: string) => {
    setSelectedDeckIds((prev) => {
      if (prev === null) {
        return [deckId];
      }
      const next = new Set(prev.filter((id) => validDeckIdSet.has(id)));
      if (next.has(deckId)) next.delete(deckId);
      else next.add(deckId);
      return Array.from(next);
    });
  };

  const handleSelectOnlyDeck = (deckId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedDeckIds([deckId]);
  };

  const handleToggleGroup = (groupDecks: Deck[]) => {
    const groupIds = groupDecks.map((d) => d.id);
    if (groupIds.length === 0) return;

    setSelectedDeckIds((prev) => {
      if (prev === null) {
        return groupIds;
      }
      const next = new Set(prev.filter((id) => validDeckIdSet.has(id)));
      const allSelected = groupIds.every((id) => next.has(id));
      if (allSelected) {
        groupIds.forEach((id) => next.delete(id));
      } else {
        groupIds.forEach((id) => next.add(id));
      }
      return Array.from(next);
    });
  };

  const handleCheckAllVisible = () => {
    const visibleIds = selectableDecks.map((d) => d.id);
    setSelectedDeckIds((prev) => {
      const base = prev === null ? [] : prev.filter((id) => validDeckIdSet.has(id));
      return Array.from(new Set([...base, ...visibleIds]));
    });
  };

  const handleInvertVisible = () => {
    const visibleIds = selectableDecks.map((d) => d.id);
    setSelectedDeckIds((prev) => {
      const current = new Set(
        prev === null ? [] : prev.filter((id) => validDeckIdSet.has(id))
      );
      visibleIds.forEach((id) => {
        if (current.has(id)) current.delete(id);
        else current.add(id);
      });
      return Array.from(current);
    });
  };

  const handleClearSelection = () => {
    setSelectedDeckIds([]);
  };

  const handleRemoveChip = (deckId: string) => {
    setSelectedDeckIds((prev) => {
      if (!prev) return null;
      const next = prev.filter((id) => id !== deckId && validDeckIdSet.has(id));
      return next.length === 0 ? null : next;
    });
  };

  // ============================================================================
  // CÁLCULO DE DATAS E MÉTRICAS FSRS
  // ============================================================================
  let daysCount = 7;
  const days: Date[] = [];
  const today = new Date();

  if (reportPeriod === 'all') {
    const dates = Object.keys(activityMap).sort();
    if (dates.length > 0) {
      const firstDate = new Date(dates[0] + 'T12:00:00');
      const diffTime = Math.abs(today.getTime() - firstDate.getTime());
      daysCount = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      for (let i = 0; i < daysCount; i++) {
        const d = new Date(firstDate);
        d.setDate(firstDate.getDate() + i);
        days.push(d);
      }
    } else {
      days.push(today);
      daysCount = 1;
    }
  } else {
    daysCount = reportPeriod === 'week' ? 7 : 30;
    for (let i = daysCount - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      days.push(d);
    }
  }

  const targetCards: Card[] = useMemo(
    () =>
      effectiveSelectedDecks.flatMap((d) =>
        getReleasedActiveCards(d, getDeckStats ? getDeckStats(d) : null)
      ),
    [effectiveSelectedDecks, getDeckStats]
  );

  const selectedCardIdSet = useMemo(
    () =>
      new Set(
        effectiveSelectedDecks.flatMap((d) => (d.cards || []).map((c) => c.id))
      ),
    [effectiveSelectedDecks]
  );

  let totalReviewsPeriod = 0;
  const activityData = days.map((d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dy = String(d.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${dy}`;
    const rawIds = activityMap[dateStr];
    let count = 0;
    if (Array.isArray(rawIds)) {
      count = isAllActiveMode
        ? rawIds.length
        : rawIds.filter((id) => selectedCardIdSet.has(id)).length;
    }
    totalReviewsPeriod += count;
    return {
      label:
        reportPeriod === 'week'
          ? d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')
          : `${dy}/${m}`,
      count,
      date: d,
    };
  });

  let totalR = 0;
  let revCardsCount = 0;
  const retentionBuckets = { exc: 0, good: 0, fair: 0, poor: 0 };
  let matureCount = 0;
  const now = Date.now();

  let totalStabilitySum = 0;
  let maxStabilityDays = 0;
  let stabilityCardsCount = 0;

  let totalDifficultySum = 0;
  const difficultyBuckets = { easy: 0, mod: 0, hard: 0, extreme: 0 };
  let difficultyCardsCount = 0;

  const periodStartMs = reportPeriod === 'all' ? 0 : now - daysCount * 86400000;
  const periodRatedCards = targetCards.filter(
    (c) => (c.reviews || 0) > 0 && (!c.last_review || c.last_review >= periodStartMs)
  );
  const cardsForRatings =
    periodRatedCards.length > 0
      ? periodRatedCards
      : targetCards.filter((c) => (c.reviews || 0) > 0);

  const buttonTotals = { again: 0, hard: 0, good: 0, easy: 0 };
  let interactiveAttemptsTotal = 0;
  let interactiveCorrectTotal = 0;

  cardsForRatings.forEach((c) => {
    const breakdown = getCardRatingBreakdown(c);
    buttonTotals.again += breakdown.again;
    buttonTotals.hard += breakdown.hard;
    buttonTotals.good += breakdown.good;
    buttonTotals.easy += breakdown.easy;

    if (c.interactiveStats) {
      interactiveAttemptsTotal += c.interactiveStats.attempts || 0;
      interactiveCorrectTotal += c.interactiveStats.correct || 0;
    }
  });

  targetCards.forEach((c) => {
    if (c.isSuspended) return;
    const state = c.state !== undefined ? c.state : c.reviews > 0 ? 2 : 0;

    if (c.stability && (c.reviews || 0) > 0) {
      const sVal = Number(c.stability);
      totalStabilitySum += sVal;
      if (sVal > maxStabilityDays) maxStabilityDays = sVal;
      stabilityCardsCount++;
    }

    if (c.difficulty !== undefined && (c.reviews || 0) > 0) {
      difficultyCardsCount++;
      const d = Number(c.difficulty);
      totalDifficultySum += d;
      if (d < 3.5) difficultyBuckets.easy++;
      else if (d < 6.5) difficultyBuckets.mod++;
      else if (d < 8.5) difficultyBuckets.hard++;
      else difficultyBuckets.extreme++;
    }

    if (state === 2 && c.stability) {
      revCardsCount++;
      const elapsed = Math.max((now - (c.last_review || now)) / 86400000, 0);
      const r = forgetting_curve(elapsed, c.stability);
      totalR += r;
      if (r >= 0.9) retentionBuckets.exc++;
      else if (r >= 0.8) retentionBuckets.good++;
      else if (r >= 0.7) retentionBuckets.fair++;
      else retentionBuckets.poor++;
      if (c.interval >= 21) matureCount++;
    }
  });

  const avgRetention =
    revCardsCount > 0 ? ((totalR / revCardsCount) * 100).toFixed(1) : 'N/A';
  const totalButtonPresses =
    buttonTotals.again +
    buttonTotals.hard +
    buttonTotals.good +
    buttonTotals.easy;
  const totalPassPresses =
    buttonTotals.hard + buttonTotals.good + buttonTotals.easy;
  const trueRetention =
    totalButtonPresses > 0
      ? ((totalPassPresses / totalButtonPresses) * 100).toFixed(1)
      : 'N/A';
  const avgStabilityDays =
    stabilityCardsCount > 0
      ? Math.round(totalStabilitySum / stabilityCardsCount)
      : 0;
  const avgStabilityExact =
    stabilityCardsCount > 0
      ? (totalStabilitySum / stabilityCardsCount).toFixed(1)
      : '0.0';
  const avgDifficulty =
    difficultyCardsCount > 0
      ? (totalDifficultySum / difficultyCardsCount).toFixed(1)
      : 'N/A';
  const interactiveAccuracyPct =
    interactiveAttemptsTotal > 0
      ? Math.round((interactiveCorrectTotal / interactiveAttemptsTotal) * 100)
      : null;
  const maturePercent =
    targetCards.length > 0
      ? Math.round((matureCount / targetCards.length) * 100)
      : 0;

  let calibrationLabel: string | null = null;
  let calibrationColor = 'app-chip';
  if (trueRetention !== 'N/A' && avgRetention !== 'N/A') {
    const diff = parseFloat(trueRetention) - parseFloat(avgRetention);
    if (Math.abs(diff) <= 4.0) {
      calibrationLabel = 'Calibrado';
      calibrationColor = 'app-chip chip-review';
    } else if (diff > 4.0) {
      calibrationLabel = `+${diff.toFixed(0)}% acima`;
      calibrationColor = 'app-chip chip-new';
    } else {
      calibrationLabel = `${diff.toFixed(0)}% abaixo`;
      calibrationColor = 'text-amber-400 bg-amber-500/15 border-amber-500/30';
    }
  }

  const maxActivity = Math.max(...activityData.map((a) => a.count), 5);
  const n = activityData.length;
  const points = activityData.map((data, i) => {
    const showLabel =
      reportPeriod === 'week' ||
      (reportPeriod === 'month' && i % 3 === 0) ||
      (reportPeriod === 'all' &&
        i % Math.max(1, Math.floor(daysCount / 10)) === 0);
    const x = n <= 1 ? 50 : (i / (n - 1)) * 100;
    const y = maxActivity === 0 ? 0 : (data.count / maxActivity) * 75;
    return { ...data, x, y, showLabel };
  });

  const smoothLinePath =
    points.length > 1
      ? `M ${points[0].x} ${100 - points[0].y}` +
        points
          .slice(1)
          .map((p, i) => {
            const p0 = points[i];
            const cpX = (p0.x + p.x) / 2;
            return ` C ${cpX} ${100 - p0.y}, ${cpX} ${100 - p.y}, ${p.x} ${
              100 - p.y
            }`;
          })
          .join('')
      : '';

  const singleSelectedDeck =
    !isAllActiveMode && effectiveSelectedDecks.length === 1
      ? effectiveSelectedDecks[0]
      : null;

  return (
    <div className="animate-in fade-in duration-300 pb-6 space-y-6 sm:space-y-8">
      {/* CABEÇALHO + BARRA DE FILTROS (z-30 garante que o menu flutue sobre os KPIs) */}
      <div className="relative z-30 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[13px] font-medium t-muted">
              Análise FSRS · {targetCards.length}{' '}
              {targetCards.length === 1 ? 'cartão' : 'cartões'} no escopo
            </p>
            <h1 className="mt-1 text-[30px] sm:text-[34px] font-semibold t-main tracking-[-0.03em] leading-[1.1] flex items-center gap-2.5">
              Desempenho
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto">
            {/* SELETOR AVANÇADO MULTISSELEÇÃO DE BARALHOS E COLEÇÕES */}
            <div
              ref={filterPopoverRef}
              className="relative flex-grow sm:flex-grow-0"
            >
              <button
                type="button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                className={`w-full sm:min-w-[270px] sm:max-w-[350px] h-10 flex items-center justify-between gap-2.5 pl-3.5 pr-3 rounded-xl border text-[13px] font-medium transition-all ${
                  isFilterOpen
                    ? 'app-surface t-main'
                    : !isAllActiveMode
                    ? 'glass-pill-accent font-semibold'
                    : 'app-btn-secondary t-main'
                }`}
                style={
                  isFilterOpen
                    ? {
                        borderColor: 'var(--accent-border)',
                        boxShadow: '0 0 0 3px var(--accent-soft)',
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isAllActiveMode ? (
                    <Layers className="w-4 h-4 t-muted shrink-0" />
                  ) : (
                    <Filter className="w-4 h-4 shrink-0 t-accent-strong" />
                  )}

                  {isAllActiveMode ? (
                    <span className="truncate t-main">Todos os Baralhos Ativos</span>
                  ) : singleSelectedDeck ? (
                    <span className="truncate flex items-center gap-2">
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                          singleSelectedDeck.color || DECK_THEMES[0].color
                        }`}
                      >
                        <BookOpen className="w-3 h-3" />
                      </span>
                      <span className="truncate">{singleSelectedDeck.name}</span>
                    </span>
                  ) : effectiveSelectedDecks.length > 1 ? (
                    <span className="truncate">
                      {effectiveSelectedDecks.length} baralhos selecionados
                    </span>
                  ) : (
                    <span className="truncate text-amber-400">
                      Selecionar baralhos...
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isAllActiveMode ? (
                    <span className="app-chip">{activeDecks.length}</span>
                  ) : (
                    <>
                      {effectiveSelectedDecks.length > 0 && (
                        <span className="app-chip app-chip-accent">
                          {effectiveSelectedDecks.length}
                        </span>
                      )}
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectAllActiveDefault();
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.stopPropagation();
                            handleSelectAllActiveDefault();
                          }
                        }}
                        className="p-1 rounded-md t-muted app-ghost"
                        title="Limpar filtro e voltar para Todos os Baralhos Ativos"
                      >
                        <X className="w-3.5 h-3.5" />
                      </span>
                    </>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 t-muted transition-transform duration-200 ${
                      isFilterOpen ? 'rotate-180 t-accent-strong' : ''
                    }`}
                  />
                </div>
              </button>

              {/* POPOVER DO FILTRO */}
              {isFilterOpen && (
                <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-full sm:w-[410px] app-menu rounded-2xl overflow-hidden z-50">
                  {/* Busca */}
                  <div className="p-3 border-b app-divider space-y-2.5 app-inset">
                    <div className="relative">
                      <Search className="w-4 h-4 t-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={filterQuery}
                        onChange={(e) => setFilterQuery(e.target.value)}
                        placeholder="Buscar por termo ou título..."
                        className="app-input w-full h-9 text-xs sm:text-[13px] rounded-xl pl-9 pr-8"
                      />
                      {filterQuery && (
                        <button
                          type="button"
                          onClick={() => setFilterQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-md flex items-center justify-center t-muted app-row-hover"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Ações rápidas */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleSelectAllActiveDefault}
                        className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-all flex items-center gap-1 ${
                          isAllActiveMode
                            ? 'glass-segment-active'
                            : 'app-btn-secondary'
                        }`}
                        title="Modo padrão: inclui automaticamente todos os baralhos ativos"
                      >
                        <Layers className="w-3 h-3" /> Todos Ativos
                      </button>
                      <button
                        type="button"
                        onClick={handleCheckAllVisible}
                        disabled={selectableDecks.length === 0}
                        className="app-btn-soft h-7 px-2.5 rounded-lg text-[11px] font-semibold disabled:opacity-40"
                        title="Marcar todos os baralhos listados abaixo"
                      >
                        {filterQuery.trim() ? 'Marcar visíveis' : 'Marcar todos'}
                      </button>
                      <button
                        type="button"
                        onClick={handleInvertVisible}
                        disabled={selectableDecks.length === 0}
                        className="app-btn-soft h-7 px-2.5 rounded-lg text-[11px] font-semibold disabled:opacity-40"
                        title="Inverter seleção atual"
                      >
                        Inverter
                      </button>
                      <button
                        type="button"
                        onClick={handleClearSelection}
                        className="app-btn-danger-soft h-7 px-2.5 rounded-lg text-[11px] font-semibold ml-auto"
                        title="Desmarcar tudo para escolher do zero"
                      >
                        Limpar
                      </button>
                    </div>
                  </div>

                  {/* Lista agrupada por Coleção / Pasta */}
                  <div className="max-h-[320px] overflow-y-auto custom-scrollbar p-2 space-y-2">
                    {groupedDecks.length === 0 ? (
                      <div className="py-8 px-4 text-center text-xs t-muted">
                        Nenhum baralho encontrado para &ldquo;{filterQuery}&rdquo;.
                      </div>
                    ) : (
                      groupedDecks.map((group) => {
                        const selectedInGroup = group.decks.filter((d) =>
                          customSelectedIdSet.has(d.id)
                        ).length;
                        const allGroupSelected =
                          !isAllActiveMode &&
                          group.decks.length > 0 &&
                          selectedInGroup === group.decks.length;
                        const partialGroupSelected =
                          !isAllActiveMode &&
                          selectedInGroup > 0 &&
                          selectedInGroup < group.decks.length;

                        return (
                          <div
                            key={group.key}
                            className="rounded-xl border app-divider app-inset overflow-hidden"
                          >
                            {/* Cabeçalho clicável da Coleção / Pasta */}
                            <button
                              type="button"
                              onClick={() => handleToggleGroup(group.decks)}
                              className="w-full px-3 py-2 app-surface border-b app-divider flex items-center justify-between gap-2 text-left transition-colors group/hdr"
                              title="Clique para marcar ou desmarcar toda esta coleção"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div
                                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                                    allGroupSelected
                                      ? 'app-btn-primary border-transparent'
                                      : partialGroupSelected
                                      ? 'glass-pill-accent'
                                      : 'app-checkbox-empty'
                                  }`}
                                >
                                  {allGroupSelected ? (
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  ) : partialGroupSelected ? (
                                    <Minus className="w-3 h-3 stroke-[3]" />
                                  ) : null}
                                </div>
                                <FolderIcon className="w-3.5 h-3.5 shrink-0 t-accent-strong" />
                                <span className="app-eyebrow truncate">
                                  {group.label}
                                </span>
                              </div>
                              <span className="text-[11px] font-semibold t-faint shrink-0 tabular-nums">
                                {!isAllActiveMode && selectedInGroup > 0
                                  ? `${selectedInGroup}/${group.decks.length}`
                                  : group.decks.length}
                              </span>
                            </button>

                            {/* Baralhos dentro da Coleção */}
                            <div className="app-divide-y">
                              {group.decks.map((deck) => {
                                const isChecked =
                                  !isAllActiveMode &&
                                  customSelectedIdSet.has(deck.id);
                                const cardsCount = getReleasedActiveCards(
                                  deck,
                                  getDeckStats ? getDeckStats(deck) : null
                                ).length;

                                return (
                                  <div
                                    key={deck.id}
                                    onClick={() => handleToggleDeck(deck.id)}
                                    className="px-3 py-2.5 flex items-center justify-between gap-2.5 cursor-pointer transition-colors group/row app-row-hover"
                                    style={
                                      isChecked
                                        ? {
                                            backgroundColor:
                                              'var(--accent-soft)',
                                          }
                                        : undefined
                                    }
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <div
                                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-all ${
                                          isChecked
                                            ? 'app-btn-primary border-transparent'
                                            : 'app-checkbox-empty'
                                        }`}
                                      >
                                        <Check className="w-3 h-3 stroke-[3]" />
                                      </div>

                                      <div
                                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                                          deck.color || DECK_THEMES[0].color
                                        }`}
                                      >
                                        {deck.icon ? (
                                          <EmojiIcon icon={deck.icon} size="xs" />
                                        ) : (
                                          <BookOpen className="w-3.5 h-3.5" />
                                        )}
                                      </div>

                                      <div className="min-w-0 flex flex-col">
                                        <span
                                          className={`text-xs sm:text-[13px] truncate ${
                                            isChecked
                                              ? 't-main font-semibold'
                                              : deck.isIgnored
                                              ? 't-muted'
                                              : 't-sec font-medium'
                                          }`}
                                        >
                                          <TextWithFlags text={deck.name} flagSize="xs" />
                                        </span>
                                        {deck.isIgnored && (
                                          <span className="text-[10px] font-medium t-faint flex items-center gap-1">
                                            <EyeOff className="w-2.5 h-2.5" />{' '}
                                            Ignorado
                                          </span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                      <button
                                        type="button"
                                        onClick={(e) =>
                                          handleSelectOnlyDeck(deck.id, e)
                                        }
                                        className="opacity-0 group-hover/row:opacity-100 focus:opacity-100 px-2 py-0.5 rounded-md glass-pill-accent text-[10px] font-semibold transition-all"
                                        title="Filtrar apenas por este baralho"
                                      >
                                        Só este
                                      </button>
                                      <span className="text-[11px] font-medium t-faint tabular-nums min-w-[24px] text-right">
                                        {cardsCount}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Rodapé */}
                  <div className="px-3.5 py-2.5 border-t app-divider app-inset flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[11px] font-medium t-muted truncate">
                        <strong className="t-accent">
                          {effectiveSelectedDecks.length}
                        </strong>{' '}
                        {effectiveSelectedDecks.length === 1
                          ? 'baralho'
                          : 'baralhos'}{' '}
                        ·{' '}
                        <strong className="t-main">{targetCards.length}</strong>{' '}
                        cartões
                      </span>

                      {ignoredDecks.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowIgnoredDecks((prev) => !prev)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors shrink-0 ${
                            effectiveShowIgnored
                              ? 'bg-amber-500/15 text-amber-400 border-amber-500/35'
                              : 'app-btn-secondary'
                          }`}
                          title="Mostrar ou ocultar baralhos marcados como ignorados"
                        >
                          {effectiveShowIgnored ? (
                            <Eye className="w-3 h-3" />
                          ) : (
                            <EyeOff className="w-3 h-3" />
                          )}
                          Ignorados ({ignoredDecks.length})
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                      className="h-7 px-3 rounded-lg app-btn-primary text-xs font-semibold shrink-0"
                    >
                      Concluir
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* SELETOR DE PERÍODO */}
            <div className="flex items-center gap-1 glass-segment p-1 rounded-xl h-10">
              {[
                { id: 'week', label: '7 Dias' },
                { id: 'month', label: '30 Dias' },
                { id: 'all', label: 'Tudo' },
              ].map((period) => {
                const isActive = reportPeriod === period.id;
                return (
                  <button
                    key={period.id}
                    type="button"
                    onClick={() => setReportPeriod(period.id)}
                    className={`flex-1 sm:flex-none h-8 px-3.5 rounded-[8px] text-xs font-semibold border transition-all ${
                      isActive
                        ? 'glass-segment-active'
                        : 'border-transparent t-muted app-row-hover'
                    }`}
                  >
                    {period.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* PÍLULAS DOS BARALHOS SELECIONADOS */}
        {!isAllActiveMode && (
          <div className="vivid-card app-card-sheen border rounded-2xl px-4 py-3 flex flex-wrap items-center gap-2">
            {effectiveSelectedDecks.length === 0 ? (
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-400">
                <span>
                  Nenhum baralho marcado no filtro personalizado. Selecione os
                  baralhos acima ou volte para todos os ativos.
                </span>
                <button
                  type="button"
                  onClick={handleSelectAllActiveDefault}
                  className="app-btn-soft inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-semibold self-start sm:self-auto shrink-0"
                >
                  <RotateCcw className="w-3 h-3" /> Mostrar Todos os Ativos
                </button>
              </div>
            ) : (
              <>
                <span className="app-eyebrow mr-1">
                  Filtrando ({effectiveSelectedDecks.length})
                </span>
                {effectiveSelectedDecks.map((deck) => (
                  <span
                    key={deck.id}
                    className="inline-flex items-center gap-1.5 pl-1.5 pr-1.5 py-1 rounded-lg glass-pill-accent text-xs font-semibold"
                  >
                    <span
                      className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                        deck.color || DECK_THEMES[0].color
                      }`}
                    >
                      <BookOpen className="w-2.5 h-2.5" />
                    </span>
                    <span className="max-w-[180px] truncate">{deck.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveChip(deck.id)}
                      className="p-0.5 rounded hover:text-rose-400 transition-colors"
                      title={`Remover ${deck.name} do filtro`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={handleSelectAllActiveDefault}
                  className="inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-semibold t-accent app-ghost ml-auto"
                >
                  <RotateCcw className="w-3 h-3" /> Todos os ativos
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* TOPO: 4 KPIs REFINADOS */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="vivid-card app-hero-card app-card-sheen rounded-[20px] p-5 border flex flex-col justify-between gap-3 animate-pop delay-100">
          <div className="flex items-center justify-between gap-2">
            <span className="app-eyebrow">Revisões</span>
            <TrendingUp className="w-4 h-4 t-faint" />
          </div>
          <div className="app-display text-[36px] sm:text-[42px]">
            {totalReviewsPeriod}
          </div>
          <span className="text-xs t-muted font-medium">
            {reportPeriod === 'all' ? 'Total acumulado' : `Últimos ${daysCount} dias`}
          </span>
        </div>

        <div className="vivid-card app-card-sheen rounded-[20px] p-5 border flex flex-col justify-between gap-3 animate-pop delay-200">
          <div className="flex items-center justify-between gap-2">
            <span className="app-eyebrow">Retenção</span>
            {calibrationLabel && (
              <span
                className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md border ${calibrationColor}`}
              >
                {calibrationLabel}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="app-display text-[26px] sm:text-[30px] text-emerald-400">
                {trueRetention === 'N/A' ? '--' : `${trueRetention}%`}
              </div>
              <span className="text-[11px] font-medium t-muted">Real</span>
            </div>
            <div className="border-l app-divider pl-3">
              <div className="app-display text-[26px] sm:text-[30px] text-cyan-400">
                {avgRetention === 'N/A' ? '--' : `${avgRetention}%`}
              </div>
              <span className="text-[11px] font-medium t-muted">
                Curva FSRS
              </span>
            </div>
          </div>
          <span className="text-xs t-muted font-medium">
            Meta configurada: {Math.round(desiredRetention * 100)}%
          </span>
        </div>

        <div className="vivid-card app-card-sheen rounded-[20px] p-5 border flex flex-col justify-between gap-3 animate-pop delay-200">
          <div className="flex items-center justify-between gap-2">
            <span className="app-eyebrow">Estabilidade Média</span>
            {maxStabilityDays > 0 && (
              <span className="app-chip">
                Máx {Math.round(maxStabilityDays)}d
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="app-display text-[36px] sm:text-[42px] text-purple-400">
              {avgStabilityDays}
            </span>
            <span className="text-sm font-medium t-muted">dias</span>
          </div>
          <span className="text-xs t-muted font-medium">
            Duração da memória ({avgStabilityExact}d)
          </span>
        </div>

        <div className="vivid-card app-card-sheen rounded-[20px] p-5 border flex flex-col justify-between gap-3 animate-pop delay-300">
          <span className="app-eyebrow">Cartões Maduros</span>
          <div className="flex items-baseline gap-1.5">
            <span className="app-display text-[36px] sm:text-[42px] text-amber-400">
              {maturePercent}%
            </span>
            <span className="t-muted font-medium text-sm tabular-nums">
              / {matureCount}
            </span>
          </div>
          <span className="text-xs t-muted font-medium">
            Intervalo acima de 21 dias
          </span>
        </div>
      </div>

      {/* RAIO-X POR DISCIPLINA / EDITAL */}
      <SubjectRadarPanel
        folders={folders}
        validDecks={validDecks}
        activityMap={activityMap}
        reportPeriod={reportPeriod}
        desiredRetention={desiredRetention}
        selectedDeckIds={selectedDeckIds}
        setSelectedDeckIds={setSelectedDeckIds}
        getDeckStats={getDeckStats}
        startReview={startReview}
        openCustomStudyModal={openCustomStudyModal}
      />

      {/* MEIO: DIFICULDADE E RESPOSTAS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border flex flex-col justify-between gap-5 animate-pop delay-300">
          <div className="flex justify-between items-center gap-2">
            <h3 className="t-main font-semibold flex items-center gap-2 text-[16px] tracking-[-0.015em]">
              <BarChart2 className="w-4 h-4 text-purple-400" /> Dificuldade
            </h3>
            <div className="flex items-center gap-2">
              <span className="app-chip app-chip-accent">
                Média {avgDifficulty}
              </span>
              <span className="text-xs font-medium t-muted tabular-nums">
                {difficultyCardsCount} cartões
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3.5 my-auto">
            {[
              {
                label: 'Fácil (1–3)',
                count: difficultyBuckets.easy,
                color: 'bg-emerald-400',
                text: 'text-emerald-400',
              },
              {
                label: 'Moderado (4–6)',
                count: difficultyBuckets.mod,
                color: 'bg-blue-400',
                text: 'text-blue-400',
              },
              {
                label: 'Difícil (7–8)',
                count: difficultyBuckets.hard,
                color: 'bg-amber-400',
                text: 'text-amber-400',
              },
              {
                label: 'Extremo (9–10)',
                count: difficultyBuckets.extreme,
                color: 'bg-rose-500',
                text: 'text-rose-400',
              },
            ].map((b, idx) => {
              const pct =
                difficultyCardsCount > 0
                  ? Math.round((b.count / difficultyCardsCount) * 100)
                  : 0;
              return (
                <div key={idx} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[13px]">
                    <span className="t-sec font-medium">{b.label}</span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-xs t-muted">{b.count}</span>
                      <span className={`font-semibold w-10 text-right ${b.text}`}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 app-inset rounded-full overflow-hidden border app-divider">
                    <div
                      className={`h-full ${b.color} rounded-full transition-all duration-700`}
                      style={{
                        width: `${Math.max(pct, b.count > 0 ? 4 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border flex flex-col justify-between gap-5 animate-pop delay-300">
          <div className="flex justify-between items-center gap-2">
            <h3 className="t-main font-semibold flex items-center gap-2 text-[16px] tracking-[-0.015em]">
              <Target className="w-4 h-4 text-rose-400" /> Respostas
            </h3>
            <span className="text-xs font-medium t-muted tabular-nums">
              {totalButtonPresses} avaliações
            </span>
          </div>

          <div className="flex flex-col gap-5 my-auto">
            <div className="w-full flex h-2.5 rounded-full overflow-hidden app-inset p-0.5 gap-1 border app-divider">
              {[
                {
                  count: buttonTotals.again,
                  color: 'bg-rose-500',
                  label: 'Errei',
                },
                {
                  count: buttonTotals.hard,
                  color: 'bg-orange-400',
                  label: 'Difícil',
                },
                {
                  count: buttonTotals.good,
                  color: 'bg-emerald-400',
                  label: 'Bom',
                },
                {
                  count: buttonTotals.easy,
                  color: 'bg-blue-400',
                  label: 'Fácil',
                },
              ].map((btn, i) => {
                const pct =
                  totalButtonPresses > 0
                    ? (btn.count / totalButtonPresses) * 100
                    : 25;
                if (pct <= 0) return null;
                return (
                  <div
                    key={i}
                    title={`${btn.label}: ${btn.count} (${Math.round(pct)}%)`}
                    className={`h-full ${btn.color} rounded-full transition-all duration-700`}
                    style={{ width: `${Math.max(pct, 3)}%` }}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                {
                  label: 'Errei',
                  count: buttonTotals.again,
                  text: 'text-rose-400',
                  dot: 'bg-rose-400',
                },
                {
                  label: 'Difícil',
                  count: buttonTotals.hard,
                  text: 'text-amber-400',
                  dot: 'bg-amber-400',
                },
                {
                  label: 'Bom',
                  count: buttonTotals.good,
                  text: 'text-emerald-400',
                  dot: 'bg-emerald-400',
                },
                {
                  label: 'Fácil',
                  count: buttonTotals.easy,
                  text: 'text-sky-400',
                  dot: 'bg-sky-400',
                },
              ].map((item, idx) => {
                const pct =
                  totalButtonPresses > 0
                    ? Math.round((item.count / totalButtonPresses) * 100)
                    : 0;
                return (
                  <div
                    key={idx}
                    className="app-inset border rounded-2xl p-3 flex flex-col items-center text-center"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium t-muted">
                      <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                      {item.label}
                    </span>
                    <span className={`app-display text-[22px] mt-1.5 ${item.text}`}>
                      {pct}%
                    </span>
                    <span className="text-[11px] t-faint mt-1 tabular-nums">
                      {item.count}
                    </span>
                  </div>
                );
              })}
            </div>

            {interactiveAccuracyPct !== null && (
              <div className="app-inset border rounded-xl px-4 py-2.5 flex items-center justify-between">
                <span className="text-xs font-medium t-muted">
                  Acerto em Questões Interativas
                </span>
                <span className="app-chip app-chip-accent">
                  {interactiveAccuracyPct}% ({interactiveCorrectTotal}/
                  {interactiveAttemptsTotal})
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BASE: HISTÓRICO DE VOLUME & SAÚDE DA MEMÓRIA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border flex flex-col min-h-[320px] animate-pop delay-400">
          <h3 className="t-main font-semibold flex items-center gap-2 text-[16px] tracking-[-0.015em] mb-4">
            <CalendarDays className="w-4 h-4 t-muted" /> Histórico de Volume
          </h3>

          <div className="flex-grow w-full chart-scroll-container overflow-x-auto relative pb-2 px-4 sm:px-6">
            <div
              className="relative h-full min-h-[230px]"
              style={{
                minWidth:
                  reportPeriod === 'all'
                    ? `${Math.max(100, points.length * 30)}px`
                    : '100%',
              }}
            >
              <div className="absolute inset-x-2 top-14 bottom-[30px]">
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="absolute inset-0 w-full h-full overflow-visible"
                >
                  <defs>
                    <linearGradient
                      id="line-gradient"
                      x1="0"
                      x2="0"
                      y1="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        style={{
                          stopColor: 'var(--accent-primary)',
                          stopOpacity: 0.4,
                        }}
                      />
                      <stop
                        offset="100%"
                        style={{
                          stopColor: 'var(--accent-primary)',
                          stopOpacity: 0,
                        }}
                      />
                    </linearGradient>
                  </defs>
                  {points.length > 1 ? (
                    <>
                      <path
                        d={`${smoothLinePath} L 100 100 L 0 100 Z`}
                        fill="url(#line-gradient)"
                      />
                      <path
                        d={smoothLinePath}
                        fill="none"
                        stroke="var(--accent-primary)"
                        strokeWidth="2.5"
                        vectorEffect="non-scaling-stroke"
                        strokeLinecap="round"
                      />
                    </>
                  ) : points.length === 1 ? (
                    <circle
                      cx={points[0].x}
                      cy={100 - points[0].y}
                      r="3"
                      fill="var(--accent-primary)"
                    />
                  ) : null}
                </svg>

                {points.map((p, i) => (
                  <div
                    key={i}
                    className="absolute flex flex-col items-center group cursor-pointer"
                    style={{
                      left: `${p.x}%`,
                      top: `${100 - p.y}%`,
                      transform: 'translate(-50%, -50%)',
                      zIndex: 10,
                    }}
                  >
                    <div className="absolute bottom-full mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 app-menu t-main text-xs font-semibold px-3 py-1.5 rounded-xl pointer-events-none whitespace-nowrap z-20 flex flex-col items-center gap-0.5">
                      <span className="text-sm font-semibold tabular-nums t-accent">
                        {p.count}
                      </span>
                      <span className="text-[10px] t-muted font-medium">
                        {p.label}
                      </span>
                    </div>
                    <div
                      className="w-2.5 h-2.5 rounded-full border-2 transition-all duration-300 group-hover:scale-150"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--accent-primary)',
                        boxShadow: '0 0 10px var(--accent-glow)',
                      }}
                    />
                    <div className="absolute -inset-4 z-0" />
                  </div>
                ))}
              </div>

              <div className="absolute bottom-0 inset-x-2 h-[24px]">
                {points.map(
                  (p, i) =>
                    p.showLabel && (
                      <span
                        key={`label-${i}`}
                        className="absolute bottom-0 text-[10px] font-medium t-faint uppercase whitespace-nowrap"
                        style={{
                          left: `${p.x}%`,
                          transform: 'translateX(-50%)',
                        }}
                      >
                        {p.label}
                      </span>
                    )
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border flex flex-col justify-between min-h-[320px] animate-pop delay-400">
          <div className="flex justify-between items-center mb-4">
            <h3 className="t-main font-semibold flex items-center gap-2 text-[16px] tracking-[-0.015em]">
              <PieChart className="w-4 h-4 text-emerald-400" /> Saúde da Memória
            </h3>
            <span className="text-xs font-medium t-muted tabular-nums">
              {revCardsCount} em revisão
            </span>
          </div>
          <div className="flex-grow flex flex-col justify-center gap-4">
            {[
              {
                label: 'Excelente (90–100%)',
                count: retentionBuckets.exc,
                color: 'bg-emerald-400',
                text: 'text-emerald-400',
              },
              {
                label: 'Boa (80–89%)',
                count: retentionBuckets.good,
                color: 'bg-blue-400',
                text: 'text-blue-400',
              },
              {
                label: 'Razoável (70–79%)',
                count: retentionBuckets.fair,
                color: 'bg-amber-400',
                text: 'text-amber-400',
              },
              {
                label: 'Crítica (<70%)',
                count: retentionBuckets.poor,
                color: 'bg-rose-400',
                text: 'text-rose-400',
              },
            ].map((tier, i) => {
              const pct =
                revCardsCount === 0
                  ? 0
                  : Math.round((tier.count / revCardsCount) * 100);
              return (
                <div key={i} className="flex flex-col gap-1.5">
                  <div className="flex justify-between items-center text-[13px]">
                    <span className="t-sec font-medium">{tier.label}</span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span className="text-xs t-muted">{tier.count}</span>
                      <span className={`font-semibold w-10 text-right ${tier.text}`}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-2 app-inset rounded-full overflow-hidden border app-divider">
                    <div
                      className={`h-full ${tier.color} rounded-full transition-all duration-1000`}
                      style={{
                        width: `${Math.max(pct, tier.count > 0 ? 4 : 0)}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
