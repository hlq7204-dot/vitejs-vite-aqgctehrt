import React, { useState, useMemo, useEffect } from 'react';
import {
  Compass,
  Play,
  SlidersHorizontal,
  Folder as FolderIcon,
  BookOpen,
  AlertTriangle,
  ArrowUpDown,
  Filter,
  ArrowLeft,
  ChevronRight,
  Sparkles,
  Target,
} from 'lucide-react';
import type {
  ActivityMap,
  CustomStudyConfig,
  Deck,
  Folder,
} from '../../types';
import {
  buildSubjectRadarReport,
  pickDefaultRadarScopeId,
  type SubjectRadarItem,
  type SubjectStatusTier,
} from '../../utils/subjectRadar';
import type { DeckFractionalStats } from '../../utils/helpers';
import { GlassSelect } from '../ui/GlassSelect';
import { EmojiIcon, TextWithFlags } from '../ui/EmojiIcon';

interface SubjectRadarPanelProps {
  folders: Folder[];
  validDecks: Deck[];
  activityMap: ActivityMap;
  reportPeriod: string;
  desiredRetention: number;
  selectedDeckIds: string[] | null;
  setSelectedDeckIds: React.Dispatch<React.SetStateAction<string[] | null>>;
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

type RadarSortMode =
  | 'bottleneck'
  | 'retention_asc'
  | 'coverage_asc'
  | 'due_desc'
  | 'strongest';
type ComparisonFilterMode = 'both' | 'retention' | 'coverage';

const STATUS_META: Record<
  SubjectStatusTier,
  {
    label: string;
    badgeCls: string;
    barColor: string;
    dotHex: string;
  }
> = {
  critical: {
    label: 'Gargalo',
    badgeCls: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
    barColor: 'bg-rose-500',
    dotHex: '#fb7185',
  },
  attention: {
    label: 'Atenção',
    badgeCls: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    barColor: 'bg-amber-400',
    dotHex: '#fbbf24',
  },
  evolving: {
    label: 'Em evolução',
    badgeCls: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    barColor: 'bg-sky-400',
    dotHex: '#38bdf8',
  },
  strong: {
    label: 'Dominado',
    badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    barColor: 'bg-emerald-400',
    dotHex: '#34d399',
  },
  empty: {
    label: 'Vazio',
    badgeCls: 'app-inset t-faint border-transparent',
    barColor: 'bg-slate-600',
    dotHex: '#64748b',
  },
};

export const SubjectRadarPanel: React.FC<SubjectRadarPanelProps> = ({
  folders,
  validDecks,
  activityMap,
  reportPeriod,
  desiredRetention,
  selectedDeckIds,
  setSelectedDeckIds,
  getDeckStats,
  startReview,
  openCustomStudyModal,
}) => {
  const [scopeId, setScopeId] = useState<string>(() =>
    pickDefaultRadarScopeId(folders, validDecks, getDeckStats)
  );
  const [sortBy, setSortBy] = useState<RadarSortMode>('bottleneck');
  const [comparisonMode, setComparisonMode] =
    useState<ComparisonFilterMode>('both');
  const [hoveredSubjectId, setHoveredSubjectId] = useState<string | null>(null);

  // Caso a pasta selecionada seja excluída, volta para o escopo padrão válido
  useEffect(() => {
    if (scopeId !== 'overview' && !folders.some((f) => f.id === scopeId)) {
      setScopeId(pickDefaultRadarScopeId(folders, validDecks, getDeckStats));
    }
  }, [folders, validDecks, scopeId, getDeckStats]);

  const report = useMemo(
    () =>
      buildSubjectRadarReport({
        folders,
        validDecks,
        activityMap,
        reportPeriod,
        desiredRetention,
        scopeId,
        getDeckStats,
      }),
    [
      folders,
      validDecks,
      activityMap,
      reportPeriod,
      desiredRetention,
      scopeId,
      getDeckStats,
    ]
  );

  const sortedSubjects = useMemo(() => {
    const list = [...report.subjects];
    list.sort((a, b) => {
      if (a.totalCards === 0 && b.totalCards > 0) return 1;
      if (b.totalCards === 0 && a.totalCards > 0) return -1;

      if (sortBy === 'retention_asc') {
        const ra = a.effectiveRetentionPct ?? 999;
        const rb = b.effectiveRetentionPct ?? 999;
        if (ra !== rb) return ra - rb;
        return b.dueCount - a.dueCount;
      }
      if (sortBy === 'coverage_asc') {
        if (a.coveragePct !== b.coveragePct) return a.coveragePct - b.coveragePct;
        return b.totalCards - a.totalCards;
      }
      if (sortBy === 'due_desc') {
        if (b.dueCount !== a.dueCount) return b.dueCount - a.dueCount;
        return b.bottleneckScore - a.bottleneckScore;
      }
      if (sortBy === 'strongest') {
        const ra = a.effectiveRetentionPct ?? -1;
        const rb = b.effectiveRetentionPct ?? -1;
        if (rb !== ra) return rb - ra;
        return b.coveragePct - a.coveragePct;
      }
      if (b.bottleneckScore !== a.bottleneckScore) {
        return b.bottleneckScore - a.bottleneckScore;
      }
      return b.dueCount - a.dueCount;
    });
    return list;
  }, [report.subjects, sortBy]);

  const currentFolderObj = useMemo(
    () => folders.find((f) => f.id === report.activeScopeId) || null,
    [folders, report.activeScopeId]
  );

  const parentFolderObj = useMemo(() => {
    if (!currentFolderObj || !currentFolderObj.parentId) return null;
    return folders.find((f) => f.id === currentFolderObj.parentId) || null;
  }, [folders, currentFolderObj]);

  if (report.subjects.length === 0 && report.scopes.length <= 1) {
    return null;
  }

  const isSubjectFilteredInReport = (subj: SubjectRadarItem): boolean => {
    if (selectedDeckIds === null || subj.deckIds.length === 0) return false;
    if (selectedDeckIds.length !== subj.deckIds.length) return false;
    const set = new Set(selectedDeckIds);
    return subj.deckIds.every((id) => set.has(id));
  };

  const toggleFilterSubjectInReport = (subj: SubjectRadarItem) => {
    if (subj.deckIds.length === 0) return;
    if (isSubjectFilteredInReport(subj)) {
      setSelectedDeckIds(null);
    } else {
      setSelectedDeckIds([...subj.deckIds]);
    }
  };

  const handleStudyItem = (subj: SubjectRadarItem) => {
    if (!startReview) return;
    if (subj.kind === 'folder' && subj.targetId) {
      startReview(null, subj.dueCount === 0, subj.targetId);
    } else if (subj.kind === 'deck' && subj.targetId) {
      startReview(subj.targetId, subj.dueCount === 0, null);
    } else {
      startReview(null, subj.dueCount === 0, null, true);
    }
  };

  const handleFocusedDrill = (subj: SubjectRadarItem) => {
    if (!openCustomStudyModal) return;
    const preset: CustomStudyConfig['preset'] =
      subj.leechCount > 0
        ? 'leeches'
        : subj.effectiveRetentionPct !== null &&
          subj.effectiveRetentionPct < report.targetRetentionPct
        ? 'unlearned'
        : subj.newCards > 0
        ? 'new_only'
        : 'cram';
    if (subj.kind === 'folder' && subj.targetId) {
      openCustomStudyModal('folder', subj.targetId, preset);
    } else if (subj.kind === 'deck' && subj.targetId) {
      openCustomStudyModal('deck', subj.targetId, preset);
    } else {
      openCustomStudyModal('all', null, preset);
    }
  };

  const comparisonItems = sortedSubjects.filter((s) => s.totalCards > 0);
  const targetPct = clampPct(report.targetRetentionPct);

  const bottleneck = report.topBottleneck;
  const showUrgentBottleneckBanner =
    bottleneck &&
    bottleneck.totalCards > 0 &&
    (bottleneck.status === 'critical' ||
      bottleneck.status === 'attention' ||
      bottleneck.dueCount > 0);

  return (
    <div className="vivid-card app-card-sheen rounded-[20px] p-5 sm:p-6 border space-y-5 animate-pop delay-200">
      {/* ===================== CABEÇALHO E ESCOPOS ===================== */}
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {currentFolderObj && parentFolderObj && (
              <button
                type="button"
                onClick={() => setScopeId(parentFolderObj.id)}
                className="app-icon-btn shrink-0"
                title={`Voltar para ${parentFolderObj.name}`}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h3 className="t-main font-semibold text-[16px] tracking-[-0.015em] flex items-center gap-2">
                <Compass className="w-4 h-4 shrink-0 t-accent-strong" />
                <span className="truncate">Raio-X por Disciplina</span>
              </h3>
              <p className="text-xs t-muted truncate mt-0.5">
                Comparando {report.subjects.length} {report.comparisonUnitLabel}{' '}
                em{' '}
                <span className="font-semibold t-sec">
                  {report.activeScopeLabel}
                </span>
              </p>
            </div>
          </div>

          <GlassSelect
            value={sortBy}
            onChange={(val) => setSortBy(val as RadarSortMode)}
            variant="inset"
            size="sm"
            leadingIcon={<ArrowUpDown className="w-3.5 h-3.5" />}
            menuMinWidth={210}
            options={[
              { value: 'bottleneck', label: 'Maior Gargalo' },
              { value: 'retention_asc', label: 'Menor Retenção' },
              { value: 'coverage_asc', label: 'Menor Cobertura' },
              { value: 'due_desc', label: 'Mais Pendentes' },
              { value: 'strongest', label: 'Maior Domínio' },
            ]}
          />
        </div>

        {/* Pílulas rápidas para trocar entre Visão Geral e cada Coleção/Edital */}
        {report.scopes.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {report.scopes.map((sc) => {
              const active =
                report.activeScopeId === sc.id ||
                (currentFolderObj?.parentId === sc.id && sc.id !== 'overview');
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setScopeId(sc.id)}
                  className={`h-8 px-3 rounded-lg text-xs font-semibold whitespace-nowrap border transition-all inline-flex items-center gap-1.5 ${
                    active ? 'glass-segment-active' : 'app-btn-soft'
                  }`}
                >
                  {sc.icon ? (
                    <EmojiIcon icon={sc.icon} size="xs" />
                  ) : sc.id !== 'overview' ? (
                    <FolderIcon className="w-3 h-3 opacity-75" />
                  ) : null}
                  <TextWithFlags text={sc.label} flagSize="xs" />
                  <span className="text-[10.5px] opacity-70 tabular-nums">
                    ({sc.subjectCount})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ===================== CARD DE FOCO PRIORITÁRIO (TEMATIZADO) ===================== */}
      {showUrgentBottleneckBanner && bottleneck && (
        <div
          className="vivid-card app-hero-card rounded-2xl border px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            borderColor:
              bottleneck.status === 'critical'
                ? 'rgba(244, 63, 94, 0.36)'
                : 'var(--accent-border)',
          }}
        >
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
              style={
                bottleneck.status === 'critical'
                  ? {
                      backgroundColor: 'rgba(244, 63, 94, 0.14)',
                      color: '#fb7185',
                      borderColor: 'rgba(244, 63, 94, 0.30)',
                    }
                  : {
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                      borderColor: 'var(--accent-border)',
                    }
              }
            >
              {bottleneck.status === 'critical' ? (
                <AlertTriangle className="w-[18px] h-[18px]" />
              ) : (
                <Target className="w-[18px] h-[18px]" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="app-eyebrow t-accent">Onde focar agora</span>
                {bottleneck.dueCount > 0 && (
                  <span className="app-chip app-chip-accent">
                    {bottleneck.dueCount} pendentes
                  </span>
                )}
              </div>
              <div className="text-[15px] font-semibold t-main mt-0.5 leading-snug">
                {bottleneck.name}
              </div>
              <p className="text-xs t-muted mt-0.5 leading-relaxed">
                {bottleneck.diagnosticText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
            {openCustomStudyModal && (
              <button
                type="button"
                onClick={() => handleFocusedDrill(bottleneck)}
                className="app-btn-secondary flex-1 sm:flex-none justify-center whitespace-nowrap h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                title="Abrir treino personalizado focado nas dificuldades desta matéria"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 t-muted shrink-0" />
                Treino Focado
              </button>
            )}
            {startReview && (
              <button
                type="button"
                onClick={() => handleStudyItem(bottleneck)}
                className="app-btn-primary flex-1 sm:flex-none justify-center whitespace-nowrap h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Play className="w-3 h-3 fill-current shrink-0" />
                Atacar Gargalo
              </button>
            )}
          </div>
        </div>
      )}

      {!showUrgentBottleneckBanner && bottleneck && bottleneck.totalCards > 0 && (
        <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <p className="text-xs t-sec">
            <strong className="text-emerald-400 font-semibold">
              Excelente equilíbrio!
            </strong>{' '}
            Todas as disciplinas deste escopo estão em dia e dentro da faixa
            saudável de retenção.
          </p>
        </div>
      )}

      {/* ===================== CORPO: COMPARATIVO HORIZONTAL (5 col) + CARDS DAS DISCIPLINAS (7 col) ===================== */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 sm:gap-5">
        {/* PAINEL ESQUERDO: COMPARATIVO HORIZONTAL RETENÇÃO VS. COBERTURA */}
        <div className="xl:col-span-5 app-inset border rounded-2xl p-4 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="app-eyebrow block">Retenção vs. Cobertura</span>
              <span className="text-[11px] t-muted">
                Meta FSRS: <strong className="t-sec tabular-nums">{targetPct}%</strong>
              </span>
            </div>

            <div className="flex items-center gap-0.5 glass-segment p-0.5 rounded-lg text-[11px]">
              {(
                [
                  { id: 'both', label: 'Ambas' },
                  { id: 'retention', label: 'Retenção' },
                  { id: 'coverage', label: 'Cobertura' },
                ] as { id: ComparisonFilterMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setComparisonMode(tab.id)}
                  className={`px-2 py-1 rounded-md font-semibold border transition-all ${
                    comparisonMode === tab.id
                      ? 'glass-segment-active'
                      : 'border-transparent t-muted app-row-hover'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {comparisonItems.length === 0 ? (
            <div className="flex-1 min-h-[200px] flex items-center justify-center text-center px-4 text-xs t-muted">
              Adicione cartões e realize revisões para comparar o desempenho das
              disciplinas.
            </div>
          ) : (
            <div className="flex-1 flex flex-col gap-3 max-h-[340px] overflow-y-auto custom-scrollbar pr-1">
              {comparisonItems.map((subj) => {
                const sMeta = STATUS_META[subj.status];
                const isHovered = hoveredSubjectId === subj.id;
                const retPct = clampPct(subj.effectiveRetentionPct ?? 0);
                const hasRet = subj.effectiveRetentionPct !== null;
                const covPct = clampPct(subj.coveragePct);

                return (
                  <div
                    key={subj.id}
                    onMouseEnter={() => setHoveredSubjectId(subj.id)}
                    onMouseLeave={() => setHoveredSubjectId(null)}
                    className={`rounded-xl p-2.5 border transition-colors space-y-2 ${
                      isHovered
                        ? 'app-surface'
                        : 'border-transparent bg-transparent'
                    }`}
                    style={
                      isHovered
                        ? { borderColor: 'var(--accent-border)' }
                        : undefined
                    }
                  >
                    {/* Nome completo legível sem truncamento */}
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold t-main leading-snug break-words">
                        {subj.name}
                      </span>
                      {comparisonMode !== 'both' && (
                        <span className="text-[10.5px] font-semibold t-sec tabular-nums shrink-0">
                          {comparisonMode === 'coverage'
                            ? `${covPct}%`
                            : hasRet
                            ? `${retPct}%`
                            : 'Novo'}
                        </span>
                      )}
                    </div>

                    {/* Barras horizontais finas e precisas com linha de meta */}
                    <div className="space-y-1.5">
                      {(comparisonMode === 'both' ||
                        comparisonMode === 'retention') && (
                        <div className="flex items-center gap-2">
                          {comparisonMode === 'both' && (
                            <span className="text-[10px] font-medium t-faint w-[54px] shrink-0">
                              Retenção
                            </span>
                          )}
                          <div className="relative flex-1 h-2 rounded-full app-surface border app-divider overflow-visible">
                            <div className="absolute inset-0 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  hasRet ? sMeta.barColor : 'bg-slate-600/40'
                                }`}
                                style={{
                                  width: `${hasRet ? Math.max(retPct, 3) : 0}%`,
                                }}
                              />
                            </div>
                            {/* Linha de meta FSRS */}
                            <div
                              className="absolute -top-1 -bottom-1 w-px bg-emerald-400/80 pointer-events-none"
                              style={{ left: `${targetPct}%` }}
                              title={`Meta FSRS: ${targetPct}%`}
                            />
                          </div>
                          {comparisonMode === 'both' && (
                            <span className="text-[10.5px] font-semibold t-sec tabular-nums w-9 text-right shrink-0">
                              {hasRet ? `${retPct}%` : '—'}
                            </span>
                          )}
                        </div>
                      )}

                      {(comparisonMode === 'both' ||
                        comparisonMode === 'coverage') && (
                        <div className="flex items-center gap-2">
                          {comparisonMode === 'both' && (
                            <span className="text-[10px] font-medium t-faint w-[54px] shrink-0">
                              Cobertura
                            </span>
                          )}
                          <div className="relative flex-1 h-1.5 rounded-full app-surface border app-divider overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${
                                  subj.studiedCards > 0 ? Math.max(covPct, 3) : 0
                                }%`,
                                backgroundColor: 'var(--accent-primary)',
                                opacity: 0.85,
                              }}
                            />
                          </div>
                          {comparisonMode === 'both' && (
                            <span className="text-[10.5px] font-medium t-muted tabular-nums w-9 text-right shrink-0">
                              {covPct}%
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Legenda limpa no rodapé */}
          <div className="pt-2.5 border-t app-divider flex flex-wrap items-center justify-between gap-2 text-[10.5px] t-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-px h-3 bg-emerald-400 inline-block" />
              Meta ({targetPct}%)
            </span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-sky-400" /> Retenção
              </span>
              <span className="inline-flex items-center gap-1">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: 'var(--accent-primary)' }}
                />
                Cobertura
              </span>
            </div>
          </div>
        </div>

        {/* PAINEL DIREITO: CARDS DAS DISCIPLINAS */}
        <div className="xl:col-span-7 flex flex-col gap-2.5 max-h-[430px] overflow-y-auto custom-scrollbar pr-1">
          {sortedSubjects.length === 0 ? (
            <div className="flex-1 app-inset border rounded-2xl p-8 text-center text-xs t-muted flex items-center justify-center">
              Nenhuma subcoleção ou baralho encontrado neste escopo.
            </div>
          ) : (
            sortedSubjects.map((subj) => {
              const sMeta = STATUS_META[subj.status];
              const isFiltered = isSubjectFilteredInReport(subj);
              const isHovered = hoveredSubjectId === subj.id;
              const isEmpty = subj.totalCards === 0;
              const hasRet = subj.effectiveRetentionPct !== null;
              const retPct = clampPct(subj.effectiveRetentionPct ?? 0);
              const retDisplay = hasRet
                ? `${retPct}%`
                : isEmpty
                ? '—'
                : 'Novo';

              return (
                <div
                  key={subj.id}
                  onMouseEnter={() => setHoveredSubjectId(subj.id)}
                  onMouseLeave={() => setHoveredSubjectId(null)}
                  className={`rounded-2xl border p-4 transition-all space-y-3 ${
                    isFiltered || isHovered ? 'app-surface' : 'app-inset'
                  }`}
                  style={
                    isFiltered
                      ? { borderColor: 'var(--accent-border)' }
                      : undefined
                  }
                >
                  {/* Linha 1: Ícone + Título + Status + Ações alinhadas */}
                  <div className="flex items-start sm:items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-lg app-surface border flex items-center justify-center shrink-0 t-muted">
                        {subj.icon ? (
                          <EmojiIcon icon={subj.icon} size="sm" />
                        ) : subj.kind === 'deck' ? (
                          <BookOpen className="w-4 h-4" />
                        ) : (
                          <FolderIcon className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          {subj.kind === 'folder' &&
                          subj.hasNestedSubfolders &&
                          subj.targetId ? (
                            <button
                              type="button"
                              onClick={() => setScopeId(subj.targetId!)}
                              className="text-[13.5px] font-semibold t-main hover:underline inline-flex items-center gap-1 text-left leading-snug"
                              title="Abrir subcoleções/baralhos desta matéria"
                            >
                              <span>{subj.name}</span>
                              <ChevronRight className="w-3.5 h-3.5 t-muted shrink-0" />
                            </button>
                          ) : (
                            <span className="text-[13.5px] font-semibold t-main leading-snug">
                              {subj.name}
                            </span>
                          )}

                          <span
                            className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${sMeta.badgeCls}`}
                          >
                            {sMeta.label}
                          </span>
                        </div>
                        <p className="text-[11.5px] t-muted mt-0.5">
                          {subj.diagnosticText}
                        </p>
                      </div>
                    </div>

                    {!isEmpty && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleFilterSubjectInReport(subj)}
                          className={`app-icon-btn ${
                            isFiltered ? 'is-active' : ''
                          }`}
                          style={{ width: 30, height: 30, borderRadius: 8 }}
                          title={
                            isFiltered
                              ? 'Limpar filtro desta matéria nos gráficos abaixo'
                              : 'Filtrar os gráficos de Desempenho para esta matéria'
                          }
                        >
                          <Filter className="w-3.5 h-3.5" />
                        </button>

                        {startReview && (
                          <button
                            type="button"
                            onClick={() => handleStudyItem(subj)}
                            className="app-btn-secondary h-[30px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                            title={`Estudar ${subj.name}`}
                          >
                            <Play className="w-2.5 h-2.5 fill-current t-accent-strong" />
                            <span>
                              {subj.dueCount > 0
                                ? `Estudar (${subj.dueCount})`
                                : 'Revisar'}
                            </span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Linha 2: Métricas explícitas com barras identificadas */}
                  {!isEmpty && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2.5 border-t app-divider">
                      {/* Métrica 1: Retenção */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                          <span className="font-medium t-muted">Retenção</span>
                          <span className="font-semibold t-main">
                            {retDisplay}
                          </span>
                        </div>
                        <div className="relative h-1.5 rounded-full app-surface border app-divider overflow-visible">
                          <div className="absolute inset-0 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                hasRet ? sMeta.barColor : 'bg-slate-600/40'
                              }`}
                              style={{
                                width: `${hasRet ? Math.max(retPct, 4) : 0}%`,
                              }}
                            />
                          </div>
                          <div
                            className="absolute -top-0.5 -bottom-0.5 w-px bg-emerald-400/75 pointer-events-none"
                            style={{ left: `${targetPct}%` }}
                          />
                        </div>
                      </div>

                      {/* Métrica 2: Cobertura */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] tabular-nums">
                          <span className="font-medium t-muted">Cobertura</span>
                          <span className="font-semibold t-sec">
                            {subj.coveragePct}%{' '}
                            <span className="font-normal t-faint">
                              · {subj.studiedCards}/{subj.totalCards}
                            </span>
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full app-surface border app-divider overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                              width: `${
                                subj.studiedCards > 0
                                  ? Math.max(subj.coveragePct, 4)
                                  : 0
                              }%`,
                              backgroundColor: 'var(--accent-primary)',
                              opacity: 0.85,
                            }}
                          />
                        </div>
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
  );
};

function clampPct(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, v));
}
