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

type RadarSortMode = 'bottleneck' | 'retention_asc' | 'coverage_asc' | 'due_desc' | 'strongest';
type RadarMetricAxis = 'retention' | 'coverage';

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
    badgeCls: 'bg-rose-500/15 text-rose-400 border-rose-500/35',
    barColor: 'bg-rose-500',
    dotHex: '#fb7185',
  },
  attention: {
    label: 'Atenção',
    badgeCls: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
    barColor: 'bg-amber-400',
    dotHex: '#fbbf24',
  },
  evolving: {
    label: 'Em evolução',
    badgeCls: 'bg-sky-500/15 text-sky-400 border-sky-500/35',
    barColor: 'bg-sky-400',
    dotHex: '#38bdf8',
  },
  strong: {
    label: 'Forte',
    badgeCls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    barColor: 'bg-emerald-400',
    dotHex: '#34d399',
  },
  empty: {
    label: 'Vazio',
    badgeCls: 'app-inset text-slate-500',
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
  startReview,
  openCustomStudyModal,
}) => {
  const [scopeId, setScopeId] = useState<string>(() =>
    pickDefaultRadarScopeId(folders, validDecks)
  );
  const [sortBy, setSortBy] = useState<RadarSortMode>('bottleneck');
  const [radarMetric, setRadarMetric] = useState<RadarMetricAxis>('retention');
  const [hoveredSubjectId, setHoveredSubjectId] = useState<string | null>(null);

  // Caso a pasta selecionada seja excluída, volta para o escopo padrão válido
  useEffect(() => {
    if (scopeId !== 'overview' && !folders.some((f) => f.id === scopeId)) {
      setScopeId(pickDefaultRadarScopeId(folders, validDecks));
    }
  }, [folders, validDecks, scopeId]);

  const report = useMemo(
    () =>
      buildSubjectRadarReport({
        folders,
        validDecks,
        activityMap,
        reportPeriod,
        desiredRetention,
        scopeId,
      }),
    [folders, validDecks, activityMap, reportPeriod, desiredRetention, scopeId]
  );

  const currentFolderObj = useMemo(
    () =>
      report.activeScopeId !== 'overview'
        ? folders.find((f) => f.id === report.activeScopeId) || null
        : null,
    [folders, report.activeScopeId]
  );

  const parentFolderObj = useMemo(
    () =>
      currentFolderObj?.parentId
        ? folders.find((f) => f.id === currentFolderObj.parentId) || null
        : null,
    [folders, currentFolderObj]
  );

  const sortedSubjects = useMemo(() => {
    const list = [...report.subjects];
    list.sort((a, b) => {
      // Mantém disciplinas vazias (0 cartões) sempre no final
      if ((a.totalCards === 0) !== (b.totalCards === 0)) {
        return a.totalCards === 0 ? 1 : -1;
      }
      if (sortBy === 'retention_asc') {
        const ra = a.effectiveRetentionPct ?? -1;
        const rb = b.effectiveRetentionPct ?? -1;
        if (ra !== rb) return ra - rb;
        return b.bottleneckScore - a.bottleneckScore;
      }
      if (sortBy === 'coverage_asc') {
        if (a.coveragePct !== b.coveragePct) return a.coveragePct - b.coveragePct;
        return b.bottleneckScore - a.bottleneckScore;
      }
      if (sortBy === 'due_desc') {
        if (b.dueCount !== a.dueCount) return b.dueCount - a.dueCount;
        return b.bottleneckScore - a.bottleneckScore;
      }
      if (sortBy === 'strongest') {
        const scoreA = (a.effectiveRetentionPct ?? 0) * 0.65 + a.coveragePct * 0.35;
        const scoreB = (b.effectiveRetentionPct ?? 0) * 0.65 + b.coveragePct * 0.35;
        return scoreB - scoreA;
      }
      // Padrão: Maior Gargalo primeiro
      if (b.bottleneckScore !== a.bottleneckScore) {
        return b.bottleneckScore - a.bottleneckScore;
      }
      return b.dueCount - a.dueCount;
    });
    return list;
  }, [report.subjects, sortBy]);

  // Até 8 disciplinas com cartões para os eixos do polígono Radar
  const radarSpokes = useMemo(
    () => report.subjects.filter((s) => s.totalCards > 0).slice(0, 8),
    [report.subjects]
  );

  if (validDecks.length === 0 && folders.length === 0) return null;

  const handleStudyItem = (item: SubjectRadarItem) => {
    if (!startReview || item.totalCards === 0) return;
    const forceAll = item.dueCount === 0;
    if (item.kind === 'deck' && item.targetId) {
      startReview(item.targetId, forceAll, null, false);
    } else if (item.targetId) {
      startReview(null, forceAll, item.targetId, false);
    } else if (item.deckIds.length > 0) {
      startReview(item.deckIds[0], forceAll, null, false);
    }
  };

  const handleFocusedDrill = (item: SubjectRadarItem) => {
    if (!openCustomStudyModal || item.totalCards === 0) return;
    const preset: CustomStudyConfig['preset'] =
      item.leechCount > 0
        ? 'leeches'
        : item.studiedCards < item.totalCards
        ? 'unlearned'
        : 'cram';
    if (item.kind === 'deck' && item.targetId) {
      openCustomStudyModal('deck', item.targetId, preset);
    } else if (item.targetId) {
      openCustomStudyModal('folder', item.targetId, preset);
    } else {
      openCustomStudyModal('all', null, preset);
    }
  };

  const isSubjectFilteredInReport = (item: SubjectRadarItem): boolean => {
    if (!selectedDeckIds || item.deckIds.length === 0) return false;
    if (selectedDeckIds.length !== item.deckIds.length) return false;
    const set = new Set(selectedDeckIds);
    return item.deckIds.every((id) => set.has(id));
  };

  const toggleFilterSubjectInReport = (item: SubjectRadarItem) => {
    if (item.deckIds.length === 0) return;
    if (isSubjectFilteredInReport(item)) {
      setSelectedDeckIds(null);
    } else {
      setSelectedDeckIds(item.deckIds);
    }
  };

  const renderRadarGraphic = () => {
    if (radarSpokes.length === 0) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-xs text-slate-500">
          Nenhum cartão ativo encontrado neste escopo para traçar o radar.
        </div>
      );
    }

    // Quando há 1 ou 2 disciplinas apenas, um gráfico comparativo de colunas fica muito mais legível que uma linha de 2 pontos
    if (radarSpokes.length < 3) {
      return (
        <div className="flex-1 flex flex-col justify-between gap-4 pt-2">
          <div className="flex-1 flex items-end justify-around gap-6 px-6 pt-8 pb-2 relative min-h-[210px]">
            {radarMetric === 'retention' && (
              <div
                className="absolute inset-x-4 border-t border-dashed border-emerald-400/45 pointer-events-none flex justify-end"
                style={{ bottom: `${report.targetRetentionPct * 0.78 + 12}%` }}
              >
                <span className="text-[9px] font-bold text-emerald-400/90 -mt-4 px-1.5 rounded app-surface">
                  Meta {report.targetRetentionPct}%
                </span>
              </div>
            )}
            {radarSpokes.map((sp) => {
              const val =
                radarMetric === 'retention'
                  ? sp.effectiveRetentionPct ?? 0
                  : sp.coveragePct;
              const sMeta = STATUS_META[sp.status];
              return (
                <div
                  key={sp.id}
                  className="flex flex-col items-center gap-2 flex-1 max-w-[96px] h-full justify-end"
                >
                  <span className="text-xs font-bold text-slate-100 tabular-nums">
                    {radarMetric === 'retention' && sp.effectiveRetentionPct === null
                      ? 'Novo'
                      : `${val}%`}
                  </span>
                  <div className="w-12 h-[150px] app-inset border rounded-2xl overflow-hidden flex items-end p-1">
                    <div
                      className={`w-full rounded-xl transition-all duration-500 ${sMeta.barColor}`}
                      style={{ height: `${Math.max(val, 6)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-300 truncate max-w-full text-center">
                    {sp.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    const cx = 160;
    const cy = 148;
    const maxR = 92;
    const count = radarSpokes.length;
    const angleFor = (idx: number) =>
      -Math.PI / 2 + (idx * 2 * Math.PI) / count;

    const pointAt = (idx: number, pct: number) => {
      const r = (clampPct(pct) / 100) * maxR;
      const a = angleFor(idx);
      return {
        x: cx + r * Math.cos(a),
        y: cy + r * Math.sin(a),
      };
    };

    const buildPolygonPoints = (pctFn: (sp: SubjectRadarItem, idx: number) => number) =>
      radarSpokes
        .map((sp, i) => {
          const pt = pointAt(i, pctFn(sp, i));
          return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        })
        .join(' ');

    const metricValue = (sp: SubjectRadarItem) =>
      radarMetric === 'retention'
        ? sp.effectiveRetentionPct ?? 0
        : sp.coveragePct;

    const dataPolygon = buildPolygonPoints((sp) => metricValue(sp));
    const targetPolygon = buildPolygonPoints(() => report.targetRetentionPct);
    const hoveredSpoke = radarSpokes.find((s) => s.id === hoveredSubjectId);

    return (
      <div className="flex-1 flex flex-col items-center justify-center relative">
        <svg
          viewBox="0 0 320 296"
          className="w-full max-w-[330px] h-auto select-none overflow-visible"
        >
          {/* Malha concêntrica 25% / 50% / 75% / 100% */}
          {[25, 50, 75, 100].map((ring) => (
            <polygon
              key={ring}
              points={buildPolygonPoints(() => ring)}
              fill="none"
              stroke="rgba(148, 163, 184, 0.14)"
              strokeWidth="1"
            />
          ))}

          {/* Eixos radiais */}
          {radarSpokes.map((sp, idx) => {
            const outer = pointAt(idx, 100);
            return (
              <line
                key={`axis-${sp.id}`}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="rgba(148, 163, 184, 0.14)"
                strokeWidth="1"
              />
            );
          })}

          {/* Anel de Meta FSRS (exibido na visão de Retenção) */}
          {radarMetric === 'retention' && (
            <polygon
              points={targetPolygon}
              fill="none"
              stroke="rgba(52, 211, 153, 0.45)"
              strokeWidth="1.25"
              strokeDasharray="3 3"
            />
          )}

          {/* Polígono real do estudante */}
          <polygon
            points={dataPolygon}
            fill="var(--accent-soft)"
            stroke="var(--accent-primary)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Vértices coloridos por status + Rótulos periféricos */}
          {radarSpokes.map((sp, idx) => {
            const val = metricValue(sp);
            const pt = pointAt(idx, val);
            const labelPt = pointAt(idx, 123);
            const a = angleFor(idx);
            const cos = Math.cos(a);
            const textAnchor =
              cos > 0.28 ? 'start' : cos < -0.28 ? 'end' : 'middle';
            const shortName =
              sp.name.length > 14 ? `${sp.name.slice(0, 13)}…` : sp.name;
            const isHovered = hoveredSubjectId === sp.id;
            const dotColor = STATUS_META[sp.status].dotHex;

            return (
              <g
                key={`node-${sp.id}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredSubjectId(sp.id)}
                onMouseLeave={() => setHoveredSubjectId(null)}
                onClick={() => toggleFilterSubjectInReport(sp)}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5.5 : 4}
                  fill={dotColor}
                  stroke="var(--bg-canvas)"
                  strokeWidth="1.75"
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor={textAnchor}
                  dominantBaseline="middle"
                  fill="var(--text-sec)"
                  fontSize="10"
                  fontWeight={isHovered ? 700 : 600}
                >
                  {shortName}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="w-full flex items-center justify-between gap-2 text-[11px] text-slate-400 px-2 pt-1">
          {hoveredSpoke ? (
            <span className="font-semibold text-slate-200 truncate">
              {hoveredSpoke.name}:{' '}
              <strong style={{ color: 'var(--accent-text)' }}>
                {radarMetric === 'retention'
                  ? hoveredSpoke.effectiveRetentionPct !== null
                    ? `${hoveredSpoke.effectiveRetentionPct}% retenção`
                    : 'Ainda não revisada'
                  : `${hoveredSpoke.coveragePct}% cobertura`}
              </strong>
            </span>
          ) : (
            <span className="truncate">
              {radarMetric === 'retention'
                ? `Linha tracejada = meta FSRS (${report.targetRetentionPct}%)`
                : 'Percentual de cartões já iniciados na matéria'}
            </span>
          )}
          <span className="flex items-center gap-2 shrink-0 text-[10px]">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-400" /> Gargalo
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" /> Forte
            </span>
          </span>
        </div>
      </div>
    );
  };

  const bottleneck = report.topBottleneck;
  const showUrgentBottleneckBanner =
    bottleneck &&
    bottleneck.totalCards > 0 &&
    (bottleneck.status === 'critical' ||
      bottleneck.status === 'attention' ||
      bottleneck.dueCount > 0);

  return (
    <div className="vivid-card rounded-3xl p-5 sm:p-6 border space-y-5 animate-pop delay-200">
      {/* Cabeçalho e Escopos (Coleções / Edital) */}
      <div className="flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {currentFolderObj && parentFolderObj && (
              <button
                type="button"
                onClick={() => setScopeId(parentFolderObj.id)}
                className="p-2 rounded-xl app-inset border text-slate-300 hover:text-slate-100 shrink-0"
                title={`Voltar para ${parentFolderObj.name}`}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h3 className="text-slate-100 font-bold text-lg flex items-center gap-2">
                <Compass
                  className="w-5 h-5 shrink-0"
                  style={{ color: 'var(--accent-primary)' }}
                />
                <span className="truncate">Raio-X por Disciplina</span>
              </h3>
              <p className="text-xs text-slate-400 truncate mt-0.5">
                Comparando {report.subjects.length} {report.comparisonUnitLabel} em{' '}
                <span className="font-semibold text-slate-200">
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
          <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar pb-1">
            {report.scopes.map((sc) => {
              const active =
                report.activeScopeId === sc.id ||
                (currentFolderObj?.parentId === sc.id && sc.id !== 'overview');
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => setScopeId(sc.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all inline-flex items-center gap-1.5 ${
                    active
                      ? 'glass-segment-active'
                      : 'app-inset text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {sc.icon ? (
                    <EmojiIcon icon={sc.icon} size="xs" />
                  ) : sc.id !== 'overview' ? (
                    <FolderIcon className="w-3 h-3 opacity-75" />
                  ) : null}
                  <TextWithFlags text={sc.label} flagSize="xs" />
                  <span className="text-[10px] opacity-70 tabular-nums">
                    ({sc.subjectCount})
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Destaque do Gargalo Prioritário da Semana */}
      {showUrgentBottleneckBanner && bottleneck && (
        <div
          className={`rounded-2xl border px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            bottleneck.status === 'critical'
              ? 'bg-rose-500/[0.08] border-rose-500/30'
              : 'bg-amber-500/[0.08] border-amber-500/25'
          }`}
        >
          <div className="flex items-start sm:items-center gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                bottleneck.status === 'critical'
                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/35'
                  : 'bg-amber-500/15 text-amber-400 border-amber-500/35'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Onde focar agora:
                </span>
                <span className="text-sm font-bold text-slate-100 truncate">
                  {bottleneck.name}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {bottleneck.diagnosticText}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {openCustomStudyModal && (
              <button
                type="button"
                onClick={() => handleFocusedDrill(bottleneck)}
                className="px-3 py-2 rounded-xl text-xs font-semibold app-surface border text-slate-200 hover:text-slate-100 inline-flex items-center gap-1.5 transition-all"
                title="Abrir treino personalizado focado nas dificuldades desta matéria"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> Treino Focado
              </button>
            )}
            {startReview && (
              <button
                type="button"
                onClick={() => handleStudyItem(bottleneck)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold app-btn-primary inline-flex items-center gap-1.5 transition-all active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Atacar Gargalo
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
          <p className="text-xs text-slate-200">
            <strong className="text-emerald-400">Excelente equilíbrio!</strong>{' '}
            Todas as disciplinas deste escopo estão em dia e dentro da faixa saudável de retenção.
          </p>
        </div>
      )}

      {/* Corpo: Radar SVG (5 col) + Ranking Comparativo Lado a Lado (7 col) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 app-inset border rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Radar de Equilíbrio
            </span>
            <div className="flex items-center gap-1 glass-segment p-0.5 rounded-lg text-[11px]">
              <button
                type="button"
                onClick={() => setRadarMetric('retention')}
                className={`px-2.5 py-1 rounded-md font-semibold border transition-all ${
                  radarMetric === 'retention'
                    ? 'glass-segment-active'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Retenção
              </button>
              <button
                type="button"
                onClick={() => setRadarMetric('coverage')}
                className={`px-2.5 py-1 rounded-md font-semibold border transition-all ${
                  radarMetric === 'coverage'
                    ? 'glass-segment-active'
                    : 'border-transparent text-slate-400 hover:text-slate-100'
                }`}
              >
                Cobertura
              </button>
            </div>
          </div>

          {renderRadarGraphic()}
        </div>

        {/* Lista / Cards Comparativos por Matéria */}
        <div className="xl:col-span-7 flex flex-col gap-2.5 max-h-[395px] overflow-y-auto custom-scrollbar pr-1">
          {sortedSubjects.length === 0 ? (
            <div className="flex-1 app-inset border rounded-2xl p-8 text-center text-xs text-slate-500 flex items-center justify-center">
              Nenhuma subcoleção ou baralho encontrado neste escopo.
            </div>
          ) : (
            sortedSubjects.map((subj) => {
              const sMeta = STATUS_META[subj.status];
              const isFiltered = isSubjectFilteredInReport(subj);
              const isEmpty = subj.totalCards === 0;
              const retDisplay =
                subj.effectiveRetentionPct !== null
                  ? `${subj.effectiveRetentionPct}%`
                  : isEmpty
                  ? '--'
                  : 'Novo';

              return (
                <div
                  key={subj.id}
                  onMouseEnter={() => setHoveredSubjectId(subj.id)}
                  onMouseLeave={() => setHoveredSubjectId(null)}
                  className={`rounded-2xl border p-3.5 transition-all space-y-2 ${
                    isFiltered
                      ? 'app-surface'
                      : 'app-inset hover:border-white/15'
                  }`}
                  style={
                    isFiltered
                      ? { borderColor: 'var(--accent-primary)' }
                      : undefined
                  }
                >
                  {/* Linha 1: Nome completo da matéria + Status + Ações rápidas */}
                  <div className="flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-xl app-surface border flex items-center justify-center shrink-0 text-slate-300">
                        {subj.icon ? (
                          <EmojiIcon icon={subj.icon} size="sm" />
                        ) : subj.kind === 'deck' ? (
                          <BookOpen className="w-4 h-4" />
                        ) : (
                          <FolderIcon className="w-4 h-4" />
                        )}
                      </div>

                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        {subj.kind === 'folder' &&
                        subj.hasNestedSubfolders &&
                        subj.targetId ? (
                          <button
                            type="button"
                            onClick={() => setScopeId(subj.targetId!)}
                            className="text-sm font-bold text-slate-100 hover:underline truncate inline-flex items-center gap-1 text-left"
                            title="Abrir subcoleções/baralhos desta matéria"
                          >
                            <span className="truncate">{subj.name}</span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          </button>
                        ) : (
                          <span className="text-sm font-bold text-slate-100 truncate">
                            {subj.name}
                          </span>
                        )}

                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${sMeta.badgeCls}`}
                        >
                          {sMeta.label}
                        </span>
                      </div>
                    </div>

                    {!isEmpty && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleFilterSubjectInReport(subj)}
                          className={`p-1.5 rounded-xl border text-xs transition-all ${
                            isFiltered
                              ? 'glass-segment-active'
                              : 'app-surface text-slate-400 hover:text-slate-100'
                          }`}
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
                            className="px-2.5 py-1.5 rounded-xl text-xs font-semibold app-surface border text-slate-200 hover:text-slate-100 inline-flex items-center gap-1 transition-all"
                            title={`Estudar ${subj.name}`}
                          >
                            <Play
                              className="w-3 h-3 fill-current"
                              style={{ color: 'var(--accent-primary)' }}
                            />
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

                  {/* Linha 2: Diagnóstico legível à esquerda + Retenção & Cobertura à direita */}
                  <div className="flex items-center justify-between gap-3 text-xs pl-10">
                    <span className="text-[11px] text-slate-400 truncate">
                      {subj.diagnosticText}
                    </span>

                    {!isEmpty && (
                      <div className="flex items-center gap-3 shrink-0 tabular-nums text-[11px]">
                        <span className="text-slate-300">
                          Retenção:{' '}
                          <strong className="text-slate-100">{retDisplay}</strong>
                        </span>
                        <span className="text-slate-400">
                          Cobertura:{' '}
                          <strong className="text-slate-200">
                            {subj.coveragePct}%
                          </strong>{' '}
                          <span className="text-slate-500">
                            ({subj.studiedCards}/{subj.totalCards})
                          </span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Barra dupla enxuta: Retenção + Cobertura */}
                  {!isEmpty && (
                    <div className="grid grid-cols-2 gap-2.5 pl-10 pt-0.5">
                      <div className="h-1.5 rounded-full bg-black/25 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${sMeta.barColor}`}
                          style={{
                            width: `${Math.max(
                              subj.effectiveRetentionPct ?? 0,
                              subj.studiedCards > 0 ? 5 : 0
                            )}%`,
                          }}
                        />
                      </div>
                      <div className="h-1.5 rounded-full bg-black/25 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.max(
                              subj.coveragePct,
                              subj.studiedCards > 0 ? 5 : 0
                            )}%`,
                            backgroundColor: 'var(--accent-primary)',
                            opacity: 0.75,
                          }}
                        />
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
