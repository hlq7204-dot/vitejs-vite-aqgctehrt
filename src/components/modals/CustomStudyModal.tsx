import React from 'react';
import {
  SlidersHorizontal,
  X,
  Sparkles,
  Layers,
  CalendarDays,
  Plus,
  AlertTriangle,
  CheckSquare,
  Play,
  RefreshCcw,
  ArrowLeftRight,
  Tag,
  List,
  Keyboard,
} from 'lucide-react';
import type { CustomStudyConfig } from '../../types';

interface CustomStudyModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: CustomStudyConfig;
  setConfig: React.Dispatch<React.SetStateAction<CustomStudyConfig>>;
  onStart: (e: React.FormEvent) => void;
  availableTags: string[];
  matchedCardsCount: number;
}

export const CustomStudyModal: React.FC<CustomStudyModalProps> = ({
  isOpen,
  onClose,
  config,
  setConfig,
  onStart,
  availableTags,
  matchedCardsCount,
}) => {
  if (!isOpen) return null;

  const presets: {
    id: CustomStudyConfig['preset'];
    label: string;
    desc: string;
    Icon: React.ElementType;
    badgeCls: string;
  }[] = [
    {
      id: 'cram',
      label: 'Simulado Geral',
      desc: 'Sorteia cartões sem alterar a agenda',
      Icon: Sparkles,
      badgeCls: 'bg-sky-500/15 text-sky-400',
    },
    {
      id: 'due_only',
      label: 'Pendentes Hoje',
      desc: 'Foca apenas nos vencidos do dia',
      Icon: CalendarDays,
      badgeCls: 'bg-amber-500/15 text-amber-400',
    },
    {
      id: 'review_only',
      label: 'Apenas Revisões',
      desc: 'Treina cartões já estudados antes',
      Icon: RefreshCcw,
      badgeCls: 'bg-emerald-500/15 text-emerald-400',
    },
    {
      id: 'new_only',
      label: 'Apenas Novos',
      desc: 'Somente novos já liberados hoje (ignora fila futura)',
      Icon: Plus,
      badgeCls: 'bg-blue-500/15 text-blue-400',
    },
    {
      id: 'unlearned',
      label: 'Em Aprendizagem',
      desc: 'Cartões já iniciados ou liberados hoje',
      Icon: Layers,
      badgeCls: 'bg-violet-500/15 text-violet-400',
    },
    {
      id: 'leeches',
      label: 'Pontos Críticos',
      desc: 'Cartões com mais erros acumulados',
      Icon: AlertTriangle,
      badgeCls: 'bg-rose-500/15 text-rose-400',
    },
  ];

  const cardTypeOptions: {
    id: string;
    label: string;
    Icon?: React.ElementType;
  }[] = [
    { id: 'all', label: 'Todos' },
    { id: 'standard', label: 'Padrão', Icon: Layers },
    { id: 'choice', label: 'Escolha', Icon: List },
    { id: 'tf', label: 'V / F', Icon: CheckSquare },
    { id: 'typing', label: 'Digitação', Icon: Keyboard },
    { id: 'interactive', label: 'Interativos' },
  ];

  const handleCardTypeClick = (id: string) => {
    if (id === 'interactive') {
      setConfig((prev) => ({
        ...prev,
        preset: 'interactive',
        cardType: 'all',
      }));
    } else {
      setConfig((prev) => ({
        ...prev,
        preset: prev.preset === 'interactive' ? 'cram' : prev.preset,
        cardType: id,
      }));
    }
  };

  return (
    <div
      className="fixed inset-0 app-modal-backdrop z-[85] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Estudo Personalizado"
        className="app-modal app-card-sheen rounded-[22px] w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho fixo */}
        <div className="shrink-0 px-5 sm:px-6 pt-5 sm:pt-6 pb-4 border-b app-divider flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="app-icon-badge w-10 h-10">
              <SlidersHorizontal className="w-[18px] h-[18px]" />
            </div>
            <div>
              <h3 className="app-modal-title text-[18px] sm:text-[20px]">
                Estudo Personalizado
              </h3>
              <p className="text-xs t-muted mt-0.5">
                Monte uma sessão sob medida para revisar, adiantar ou simular provas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="app-icon-btn shrink-0"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onStart} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-5 sm:px-6 py-4 space-y-5">
          {/* 1. Modos de Treino */}
          <div>
            <div className="app-eyebrow mb-2.5">Objetivo da Sessão</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {presets.map((p) => {
                const PresetIcon = p.Icon;
                const isSelected = config.preset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, preset: p.id }))}
                    className={`p-3 rounded-2xl text-left border transition-all flex items-center gap-3 ${
                      isSelected ? 'glass-segment-active' : 'app-btn-soft'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${p.badgeCls}`}
                    >
                      <PresetIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold t-main truncate">
                        {p.label}
                      </div>
                      <div className="text-[11.5px] t-muted leading-snug line-clamp-2 mt-0.5">
                        {p.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Filtro de Formato + Tags + Inverter */}
          <div className="p-4 rounded-2xl app-inset border space-y-3.5">
            <div>
              <div className="app-eyebrow mb-2">Formato de Cartão</div>
              <div className="flex flex-wrap gap-1.5">
                {cardTypeOptions.map((opt) => {
                  const IconComp = opt.Icon;
                  const active =
                    opt.id === 'interactive'
                      ? config.preset === 'interactive'
                      : config.preset !== 'interactive' &&
                        config.cardType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleCardTypeClick(opt.id)}
                      className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all inline-flex items-center gap-1.5 ${
                        active
                          ? 'app-btn-primary border-transparent'
                          : 'app-btn-secondary'
                      }`}
                    >
                      {IconComp && <IconComp className="w-3.5 h-3.5" />}
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filtro por Etiqueta (#tags) */}
            {availableTags.length > 0 && (
              <div className="pt-3 border-t app-divider">
                <div className="app-eyebrow mb-2 flex items-center gap-1.5">
                  <Tag className="w-3 h-3" /> Filtrar por Etiqueta
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar">
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, tag: 'all' }))
                    }
                    className={`h-7 px-2.5 rounded-lg text-xs font-semibold border transition-all ${
                      config.tag === 'all'
                        ? 'app-btn-primary border-transparent'
                        : 'app-btn-secondary'
                    }`}
                  >
                    Todas
                  </button>
                  {availableTags.map((t) => {
                    const active = config.tag === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          setConfig((prev) => ({ ...prev, tag: t }))
                        }
                        className={`h-7 px-2.5 rounded-lg text-xs font-semibold border transition-all ${
                          active
                            ? 'app-btn-primary border-transparent'
                            : 'app-btn-secondary'
                        }`}
                      >
                        #{t}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Switch para Inverter Frente <-> Verso */}
            <div className="pt-3 border-t app-divider flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg app-surface border flex items-center justify-center shrink-0 t-muted">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold t-main">
                    Inverter Frente e Verso
                  </div>
                  <div className="text-[11.5px] t-muted truncate">
                    Mostra a resposta primeiro nos cartões padrão
                  </div>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={config.invertCards}
                onClick={() =>
                  setConfig((prev) => ({
                    ...prev,
                    invertCards: !prev.invertCards,
                  }))
                }
                className={`w-11 h-6 rounded-full transition-colors relative shrink-0 border ${
                  config.invertCards ? 'border-transparent' : 'app-surface'
                }`}
                style={
                  config.invertCards
                    ? { backgroundColor: 'var(--accent-primary)' }
                    : undefined
                }
              >
                <span
                  className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                    config.invertCards ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* 3. Quantidade de Cartões na Sessão */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="app-eyebrow">Tamanho da Sessão</span>
              <span className="app-chip app-chip-accent">
                {config.limit === 0
                  ? 'Sem limite (todos)'
                  : `Até ${config.limit} cartões`}
              </span>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {[10, 20, 30, 50, 100, 0].map((lim) => {
                const active = config.limit === lim;
                return (
                  <button
                    key={lim}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, limit: lim }))}
                    className={`h-9 rounded-xl text-xs font-semibold border transition-all tabular-nums ${
                      active
                        ? 'app-btn-primary border-transparent'
                        : 'app-btn-soft'
                    }`}
                  >
                    {lim === 0 ? 'Todos' : lim}
                  </button>
                );
              })}
            </div>
          </div>

          </div>

          {/* Rodapé fixo com Contador + Ações */}
          <div className="shrink-0 px-5 sm:px-6 py-4 border-t app-divider flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="px-3 py-2 rounded-xl app-inset border flex items-center justify-between sm:justify-start gap-2.5">
              <span className="text-xs font-medium t-muted">
                Disponíveis:
              </span>
              <span
                className={`app-chip tabular-nums ${
                  matchedCardsCount > 0 ? 'chip-review' : 'chip-learn'
                }`}
              >
                {matchedCardsCount}{' '}
                {matchedCardsCount === 1 ? 'cartão' : 'cartões'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial app-btn-secondary h-10 px-4 rounded-xl text-[13px] font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={matchedCardsCount === 0}
                className={`flex-1 sm:flex-initial h-10 px-5 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2 ${
                  matchedCardsCount > 0 ? 'app-btn-primary' : 'app-btn-disabled'
                }`}
              >
                <Play className="w-3.5 h-3.5 fill-current" /> Iniciar Sessão
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
