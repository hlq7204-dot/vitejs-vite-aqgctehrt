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
    () => effectiveSelectedDecks.flatMap((d) => d.cards || []),
    [effectiveSelectedDecks]
  );

  const selectedCardIdSet = useMemo(
    () => new Set(targetCards.map((c) => c.id)),
    [targetCards]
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
  let calibrationColor = 'text-slate-400 bg-slate-800/80 border-slate-700';
  if (trueRetention !== 'N/A' && avgRetention !== 'N/A') {
    const diff = parseFloat(trueRetention) - parseFloat(avgRetention);
    if (Math.abs(diff) <= 4.0) {
      calibrationLabel = 'Calibrado';
      calibrationColor =
        'text-emerald-300 bg-emerald-500/15 border-emerald-500/30';
    } else if (diff > 4.0) {
      calibrationLabel = `+${diff.toFixed(0)}% acima`;
      calibrationColor = 'text-cyan-300 bg-cyan-500/15 border-cyan-500/30';
    } else {
      calibrationLabel = `${diff.toFixed(0)}% abaixo`;
      calibrationColor = 'text-amber-300 bg-amber-500/15 border-amber-500/30';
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
    <div className="animate-in fade-in duration-300 pb-10 space-y-6">
      {/* BARRA SUPERIOR DE FILTROS (z-30 garante que o menu flutue sobre os KPIs animados) */}
      <div className="relative z-30 flex flex-col gap-3.5 vivid-card p-4 sm:p-5 rounded-2xl border">
        <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-slate-400" /> Desempenho FSRS
            </h2>
            <span className="text-xs font-semibold text-slate-400 app-inset border px-2.5 py-1 rounded-lg sm:hidden">
              {targetCards.length} cartões
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            {/* SELETOR AVANÇADO MULTISSELEÇÃO DE BARALHOS E COLEÇÕES */}
            <div
              ref={filterPopoverRef}
              className="relative flex-grow sm:flex-grow-0"
            >
              <button
                type="button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
                className={`w-full sm:min-w-[275px] sm:max-w-[360px] flex items-center justify-between gap-2.5 py-2.5 pl-3.5 pr-3 rounded-xl border text-sm font-semibold transition-all ${
                  isFilterOpen
                    ? 'app-surface text-slate-100 shadow-lg'
                    : !isAllActiveMode
                    ? 'glass-pill-accent text-slate-100'
                    : 'glass-segment text-slate-200 hover:text-slate-100'
                }`}
                style={
                  isFilterOpen
                    ? {
                        borderColor: 'var(--accent-primary)',
                        boxShadow: '0 0 0 2px var(--accent-soft)',
                      }
                    : undefined
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isAllActiveMode ? (
                    <Layers className="w-4 h-4 text-slate-400 shrink-0" />
                  ) : (
                    <Filter
                      className="w-4 h-4 shrink-0"
                      style={{ color: 'var(--accent-primary)' }}
                    />
                  )}

                  {isAllActiveMode ? (
                    <span className="truncate">Todos os Baralhos Ativos</span>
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
                    <span className="truncate text-amber-300">
                      Selecionar baralhos...
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {isAllActiveMode ? (
                    <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-slate-800/90 text-slate-400 border border-slate-700/60">
                      {activeDecks.length}
                    </span>
                  ) : (
                    <>
                      {effectiveSelectedDecks.length > 0 && (
                        <span className="text-[11px] font-black px-1.5 py-0.5 rounded-md glass-pill-accent">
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
                        className="p-1 rounded-md text-slate-400 hover:text-slate-100 app-ghost transition-colors"
                        title="Limpar filtro e voltar para Todos os Baralhos Ativos"
                      >
                        <X className="w-3.5 h-3.5" />
                      </span>
                    </>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                      isFilterOpen ? 'rotate-180' : ''
                    }`}
                    style={
                      isFilterOpen
                        ? { color: 'var(--accent-primary)' }
                        : undefined
                    }
                  />
                </div>
              </button>

              {/* POPOVER DO FILTRO */}
              {isFilterOpen && (
                <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-2 w-full sm:w-[410px] app-popover border rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 z-50">
                  {/* Busca */}
                  <div
                    className="p-3 border-b space-y-2.5 app-inset"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={filterQuery}
                        onChange={(e) => setFilterQuery(e.target.value)}
                        placeholder="Buscar baralho, coleção ou #tag..."
                        className="w-full app-inset border text-slate-100 text-xs sm:text-sm rounded-xl py-2 pl-9 pr-8 focus:outline-none transition-colors"
                      />
                      {filterQuery && (
                        <button
                          type="button"
                          onClick={() => setFilterQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100 p-0.5"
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
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1 ${
                          isAllActiveMode
                            ? 'glass-segment-active'
                            : 'app-surface text-slate-400 hover:text-slate-100'
                        }`}
                        title="Modo padrão: inclui automaticamente todos os baralhos ativos"
                      >
                        <Layers className="w-3 h-3" /> Todos Ativos
                      </button>
                      <button
                        type="button"
                        onClick={handleCheckAllVisible}
                        disabled={selectableDecks.length === 0}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-900 text-slate-300 border border-slate-800 hover:text-slate-100 hover:border-slate-700 disabled:opacity-40 transition-colors"
                        title="Marcar todos os baralhos listados abaixo"
                      >
                        {filterQuery.trim() ? 'Marcar visíveis' : 'Marcar todos'}
                      </button>
                      <button
                        type="button"
                        onClick={handleInvertVisible}
                        disabled={selectableDecks.length === 0}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-900 text-slate-300 border border-slate-800 hover:text-slate-100 hover:border-slate-700 disabled:opacity-40 transition-colors"
                        title="Inverter seleção atual"
                      >
                        Inverter
                      </button>
                      <button
                        type="button"
                        onClick={handleClearSelection}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-900 text-slate-400 border border-slate-800 hover:text-rose-300 hover:border-rose-500/30 transition-colors ml-auto"
                        title="Desmarcar tudo para escolher do zero"
                      >
                        Limpar
                      </button>
                    </div>
                  </div>

                  {/* Lista agrupada por Coleção / Pasta */}
                  <div className="max-h-[320px] overflow-y-auto custom-scrollbar p-2 space-y-2">
                    {groupedDecks.length === 0 ? (
                      <div className="py-8 px-4 text-center text-xs text-slate-500">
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
                            className="rounded-xl border border-slate-800/70 bg-slate-950/35 overflow-hidden"
                          >
                            {/* Cabeçalho clicável da Coleção / Pasta */}
                            <button
                              type="button"
                              onClick={() => handleToggleGroup(group.decks)}
                              className="w-full px-3 py-2 bg-slate-950/75 hover:bg-slate-800/60 border-b border-slate-800/60 flex items-center justify-between gap-2 text-left transition-colors group/hdr"
                              title="Clique para marcar ou desmarcar toda esta coleção"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div
                                  className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                                    allGroupSelected
                                      ? 'text-white border-transparent'
                                      : partialGroupSelected
                                      ? 'glass-pill-accent'
                                      : 'app-inset text-transparent'
                                  }`}
                                  style={
                                    allGroupSelected
                                      ? {
                                          backgroundColor:
                                            'var(--accent-primary)',
                                        }
                                      : undefined
                                  }
                                >
                                  {allGroupSelected ? (
                                    <Check className="w-3 h-3 stroke-[3]" />
                                  ) : partialGroupSelected ? (
                                    <Minus className="w-3 h-3 stroke-[3]" />
                                  ) : null}
                                </div>
                                <FolderIcon
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: 'var(--accent-primary)' }}
                                />
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 group-hover/hdr:text-slate-200 truncate">
                                  {group.label}
                                </span>
                              </div>
                              <span className="text-[10px] font-bold text-slate-500 shrink-0">
                                {!isAllActiveMode && selectedInGroup > 0
                                  ? `${selectedInGroup}/${group.decks.length}`
                                  : group.decks.length}
                              </span>
                            </button>

                            {/* Baralhos dentro da Coleção */}
                            <div className="divide-y divide-slate-800/40">
                              {group.decks.map((deck) => {
                                const isChecked =
                                  !isAllActiveMode &&
                                  customSelectedIdSet.has(deck.id);
                                const cardsCount = deck.cards?.length || 0;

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
                                            ? 'text-white border-transparent'
                                            : 'app-inset text-transparent'
                                        }`}
                                        style={
                                          isChecked
                                            ? {
                                                backgroundColor:
                                                  'var(--accent-primary)',
                                                boxShadow:
                                                  '0 0 10px -2px var(--accent-glow)',
                                              }
                                            : undefined
                                        }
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
                                          className={`text-xs sm:text-sm font-medium truncate ${
                                            isChecked
                                              ? 'text-slate-100 font-semibold'
                                              : deck.isIgnored
                                              ? 'text-slate-400'
                                              : 'text-slate-200'
                                          }`}
                                        >
                                          <TextWithFlags text={deck.name} flagSize="xs" />
                                        </span>
                                        {deck.isIgnored && (
                                          <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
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
                                        className="opacity-0 group-hover/row:opacity-100 focus:opacity-100 px-2 py-0.5 rounded-md glass-pill-accent text-[10px] font-bold transition-all"
                                        title="Filtrar apenas por este baralho"
                                      >
                                        Só este
                                      </button>
                                      <span className="text-[11px] font-semibold text-slate-500 tabular-nums min-w-[24px] text-right">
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

                  {/* Rodapé com resumo em tempo real e opção de baralhos ignorados */}
                  <div className="px-3.5 py-2.5 border-t border-slate-800/90 bg-slate-950/80 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[11px] font-semibold text-slate-400 truncate">
                        <strong style={{ color: 'var(--accent-text)' }}>
                          {effectiveSelectedDecks.length}
                        </strong>{' '}
                        {effectiveSelectedDecks.length === 1
                          ? 'baralho'
                          : 'baralhos'}{' '}
                        •{' '}
                        <strong className="text-slate-200">
                          {targetCards.length}
                        </strong>{' '}
                        cartões
                      </span>

                      {ignoredDecks.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowIgnoredDecks((prev) => !prev)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border transition-colors shrink-0 ${
                            effectiveShowIgnored
                              ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                              : 'app-surface text-slate-400 hover:text-slate-200'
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
                      className="px-3.5 py-1.5 rounded-lg app-btn-primary text-xs font-bold transition-all shrink-0"
                    >
                      Concluir
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* SELETOR DE PERÍODO LIQUID GLASS ADAPTADO AO TEMA */}
            <div className="flex items-center gap-1 glass-segment p-1 rounded-xl flex-wrap">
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
                    className={`flex-1 sm:flex-none px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-all ${
                      isActive
                        ? 'glass-segment-active'
                        : 'border-transparent text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {period.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* PÍLULAS DOS BARALHOS SELECIONADOS (aparece quando há filtro personalizado ativo) */}
        {!isAllActiveMode && (
          <div
            className="pt-3 border-t flex flex-wrap items-center gap-2"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            {effectiveSelectedDecks.length === 0 ? (
              <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-amber-500/10 border border-amber-500/25 rounded-xl px-3.5 py-2 text-xs text-amber-200">
                <span>
                  Nenhum baralho marcado no filtro personalizado. Selecione os
                  baralhos desejados acima ou volte para todos os ativos.
                </span>
                <button
                  type="button"
                  onClick={handleSelectAllActiveDefault}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 font-bold transition-colors self-start sm:self-auto shrink-0"
                >
                  <RotateCcw className="w-3 h-3" /> Mostrar Todos os Ativos
                </button>
              </div>
            ) : (
              <>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mr-1">
                  Filtrando ({effectiveSelectedDecks.length}):
                </span>
                {effectiveSelectedDecks.map((deck) => (
                  <span
                    key={deck.id}
                    className="inline-flex items-center gap-1.5 pl-1.5 pr-1.5 py-1 rounded-xl glass-pill-accent text-xs font-semibold text-slate-100"
                  >
                    <span
                      className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${
                        deck.color || DECK_THEMES[0].color
                      }`}
                    >
                      <BookOpen className="w-2.5 h-2.5" />
                    </span>
                    <span className="max-w-[190px] truncate">{deck.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveChip(deck.id)}
                      className="p-0.5 rounded-md text-slate-400 hover:text-rose-400 transition-colors"
                      title={`Remover ${deck.name} do filtro`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={handleSelectAllActiveDefault}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold app-ghost transition-colors ml-auto"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <RotateCcw className="w-3 h-3" /> Todos os ativos
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* TOPO: 4 KPIs LIMPOS E DIRETOS */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6">
        <div className="vivid-card rounded-3xl p-5 sm:p-6 border flex flex-col justify-between relative overflow-hidden group animate-pop delay-100">
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            Revisões
          </span>
          <div className="text-3xl sm:text-5xl font-black text-slate-100 my-2 tabular-nums">
            {totalReviewsPeriod}
          </div>
          <span className="text-xs text-slate-400 font-semibold">
            {reportPeriod === 'all' ? 'Total acumulado' : `Últimos ${daysCount} dias`}
          </span>
        </div>

        <div className="vivid-card rounded-3xl p-5 sm:p-6 border flex flex-col justify-between relative overflow-hidden group animate-pop delay-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
              Retenção
            </span>
            {calibrationLabel && (
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${calibrationColor}`}
              >
                {calibrationLabel}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 my-2">
            <div>
              <div className="text-2xl sm:text-3xl font-black text-emerald-400">
                {trueRetention === 'N/A' ? '--' : `${trueRetention}%`}
              </div>
              <span className="text-[10px] font-bold uppercase text-slate-500">
                Real
              </span>
            </div>
            <div className="border-l border-slate-800 pl-3">
              <div className="text-2xl sm:text-3xl font-black text-cyan-400">
                {avgRetention === 'N/A' ? '--' : `${avgRetention}%`}
              </div>
              <span className="text-[10px] font-bold uppercase text-slate-500">
                Curva FSRS
              </span>
            </div>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            Meta configurada: {Math.round(desiredRetention * 100)}%
          </span>
        </div>

        <div className="vivid-card rounded-3xl p-5 sm:p-6 border flex flex-col justify-between relative overflow-hidden group animate-pop delay-200">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
              Estabilidade Média
            </span>
            {maxStabilityDays > 0 && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                Máx: {Math.round(maxStabilityDays)}d
              </span>
            )}
          </div>
          <div className="flex items-baseline gap-2 my-2">
            <span className="text-3xl sm:text-5xl font-black text-purple-400">
              {avgStabilityDays}
            </span>
            <span className="text-base font-bold text-slate-400">dias</span>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            Duração da memória ({avgStabilityExact}d)
          </span>
        </div>

        <div className="vivid-card rounded-3xl p-5 sm:p-6 border flex flex-col justify-between relative overflow-hidden group animate-pop delay-300">
          <span className="text-slate-400 text-xs font-bold uppercase tracking-wider">
            Cartões Maduros
          </span>
          <div className="flex items-baseline gap-2 my-2">
            <span className="text-3xl sm:text-5xl font-black text-amber-400">
              {maturePercent}%
            </span>
            <span className="text-slate-500 font-bold text-sm">
              / {matureCount}
            </span>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            Intervalo acima de 21 dias
          </span>
        </div>
      </div>

      {/* RAIO-X POR DISCIPLINA / EDITAL (RADAR DE MATÉRIAS & GARGALOS) */}
      <SubjectRadarPanel
        folders={folders}
        validDecks={validDecks}
        activityMap={activityMap}
        reportPeriod={reportPeriod}
        desiredRetention={desiredRetention}
        selectedDeckIds={selectedDeckIds}
        setSelectedDeckIds={setSelectedDeckIds}
        startReview={startReview}
        openCustomStudyModal={openCustomStudyModal}
      />

      {/* MEIO: DIFICULDADE E RESPOSTAS (VISUAL LIMPO) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="vivid-card rounded-3xl p-6 border flex flex-col justify-between gap-5 animate-pop delay-300">
          <div className="flex justify-between items-center gap-2">
            <h3 className="text-slate-100 font-bold flex items-center gap-2 text-lg">
              <BarChart2 className="w-5 h-5 text-purple-400" /> Dificuldade
            </h3>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-purple-500/15 text-purple-300 border border-purple-500/30">
                Média: {avgDifficulty}
              </span>
              <span className="text-xs font-bold text-slate-500">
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
                  <div className="flex justify-between items-center text-xs sm:text-sm">
                    <span className="text-slate-300 font-semibold">{b.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-medium">
                        {b.count}
                      </span>
                      <span className={`font-black w-10 text-right ${b.text}`}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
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

        <div className="vivid-card rounded-3xl p-6 border flex flex-col justify-between gap-5 animate-pop delay-300">
          <div className="flex justify-between items-center">
            <h3 className="text-slate-100 font-bold flex items-center gap-2 text-lg">
              <Target className="w-5 h-5 text-rose-400" /> Respostas
            </h3>
            <span className="text-xs font-bold text-slate-500">
              {totalButtonPresses} avaliações
            </span>
          </div>

          <div className="flex flex-col gap-5 my-auto">
            <div className="w-full flex h-3.5 rounded-full overflow-hidden bg-slate-950 p-0.5 gap-1 border border-slate-800">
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

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  label: 'Errei',
                  count: buttonTotals.again,
                  text: 'text-rose-400',
                  border: 'border-rose-500/20',
                },
                {
                  label: 'Difícil',
                  count: buttonTotals.hard,
                  text: 'text-orange-400',
                  border: 'border-orange-500/20',
                },
                {
                  label: 'Bom',
                  count: buttonTotals.good,
                  text: 'text-emerald-400',
                  border: 'border-emerald-500/20',
                },
                {
                  label: 'Fácil',
                  count: buttonTotals.easy,
                  text: 'text-blue-400',
                  border: 'border-blue-500/20',
                },
              ].map((item, idx) => {
                const pct =
                  totalButtonPresses > 0
                    ? Math.round((item.count / totalButtonPresses) * 100)
                    : 0;
                return (
                  <div
                    key={idx}
                    className={`bg-slate-950/70 border ${item.border} rounded-2xl p-3.5 flex flex-col items-center text-center`}
                  >
                    <span className="text-[11px] font-bold uppercase text-slate-400">
                      {item.label}
                    </span>
                    <span className={`text-2xl font-black mt-1 ${item.text}`}>
                      {pct}%
                    </span>
                    <span className="text-[11px] text-slate-500 mt-0.5">
                      {item.count}
                    </span>
                  </div>
                );
              })}
            </div>

            {interactiveAccuracyPct !== null && (
              <div className="app-inset border rounded-2xl px-4 py-2.5 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">
                  Acerto em Questões Interativas
                </span>
                <span
                  className="text-xs font-black"
                  style={{ color: 'var(--accent-text)' }}
                >
                  {interactiveAccuracyPct}% ({interactiveCorrectTotal}/
                  {interactiveAttemptsTotal})
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* BASE: HISTÓRICO DE VOLUME & SAÚDE DA MEMÓRIA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="vivid-card rounded-3xl p-6 border flex flex-col min-h-[320px] animate-pop delay-400">
          <h3 className="text-slate-100 font-semibold flex items-center gap-2 text-lg mb-4">
            <CalendarDays className="w-5 h-5 text-slate-400" /> Histórico de
            Volume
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
                          stopOpacity: 0.45,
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
                        strokeWidth="3"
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
                    <div className="absolute bottom-full mb-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 app-popover text-slate-100 text-xs font-bold px-3 py-2 rounded-xl pointer-events-none whitespace-nowrap z-20 border flex flex-col items-center gap-0.5">
                      <span
                        className="text-sm font-black"
                        style={{ color: 'var(--accent-text)' }}
                      >
                        {p.count}
                      </span>
                      <span className="text-[9px] text-slate-400 font-medium uppercase tracking-wider">
                        {p.label}
                      </span>
                    </div>
                    <div
                      className="w-3 h-3 rounded-full border-2 transition-all duration-300 group-hover:scale-150"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--accent-primary)',
                        boxShadow: '0 0 10px var(--accent-glow)',
                      }}
                    ></div>
                    <div className="absolute -inset-4 z-0"></div>
                  </div>
                ))}
              </div>

              <div className="absolute bottom-0 inset-x-2 h-[24px]">
                {points.map(
                  (p, i) =>
                    p.showLabel && (
                      <span
                        key={`label-${i}`}
                        className="absolute bottom-0 text-[10px] font-bold text-slate-500 uppercase whitespace-nowrap"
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

        <div className="vivid-card rounded-3xl p-6 border flex flex-col justify-between min-h-[320px] animate-pop delay-400">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-slate-100 font-bold flex items-center gap-2 text-lg">
              <PieChart className="w-5 h-5 text-emerald-400" /> Saúde da Memória
            </h3>
            <span className="text-xs font-bold text-slate-500">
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
                  <div className="flex justify-between items-center text-xs sm:text-sm">
                    <span className="text-slate-300 font-semibold">
                      {tier.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500 font-medium">
                        {tier.count}
                      </span>
                      <span className={`font-black w-10 text-right ${tier.text}`}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                    <div
                      className={`h-full ${tier.color} rounded-full transition-all duration-1000`}
                      style={{
                        width: `${Math.max(pct, tier.count > 0 ? 4 : 0)}%`,
                      }}
                    ></div>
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
