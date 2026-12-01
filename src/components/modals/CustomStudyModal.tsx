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
      desc: 'Adianta conteúdo ainda inédito',
      Icon: Plus,
      badgeCls: 'bg-blue-500/15 text-blue-400',
    },
    {
      id: 'unlearned',
      label: 'Em Aprendizagem',
      desc: 'Reforça cartões ainda instáveis',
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
      className="fixed inset-0 bg-black/65 backdrop-blur-md z-[85] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="vivid-card border rounded-3xl w-full max-w-2xl p-6 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.65)] animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3.5">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-100 leading-tight">
                Estudo Personalizado
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Monte uma sessão sob medida para revisar, adiantar ou simular provas
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl app-inset border text-slate-400 hover:text-slate-100 transition-colors shrink-0"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onStart} className="space-y-5">
          {/* 1. Modos de Treino em Cartões Táteis */}
          <div>
            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2.5">
              Objetivo da Sessão
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {presets.map((p) => {
                const PresetIcon = p.Icon;
                const isSelected = config.preset === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, preset: p.id }))}
                    className={`p-3 rounded-2xl text-left border transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'app-surface shadow-sm'
                        : 'app-inset opacity-85 hover:opacity-100'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: 'var(--accent-primary)',
                            boxShadow: '0 0 0 1px var(--accent-primary)',
                          }
                        : undefined
                    }
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${p.badgeCls}`}
                    >
                      <PresetIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-slate-100 truncate">
                        {p.label}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {p.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Filtro de Formato em Pílulas Rápidas */}
          <div className="p-4 rounded-2xl app-inset border space-y-3.5">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                Formato de Cartão
              </label>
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
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all inline-flex items-center gap-1.5 ${
                        active
                          ? 'app-btn-primary border-transparent shadow-sm'
                          : 'app-surface text-slate-300 hover:text-slate-100'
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
              <div
                className="pt-3 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Filtrar por Etiqueta
                </label>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto custom-scrollbar">
                  <button
                    type="button"
                    onClick={() =>
                      setConfig((prev) => ({ ...prev, tag: 'all' }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                      config.tag === 'all'
                        ? 'app-btn-primary border-transparent'
                        : 'app-surface text-slate-400 hover:text-slate-100'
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
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                          active
                            ? 'app-btn-primary border-transparent'
                            : 'app-surface text-slate-300 hover:text-slate-100'
                        }`}
                      >
                        #{t}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Switch moderno para Inverter Frente <-> Verso */}
            <div
              className="pt-3 border-t flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl app-surface border flex items-center justify-center shrink-0 text-slate-300">
                  <ArrowLeftRight className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-slate-100">
                    Inverter Frente e Verso
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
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
              <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Tamanho da Sessão
              </label>
              <span
                className="text-xs font-extrabold"
                style={{ color: 'var(--accent-primary)' }}
              >
                {config.limit === 0
                  ? 'Sem limite (todos)'
                  : `Até ${config.limit} cartões`}
              </span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {[10, 20, 30, 50, 100, 0].map((lim) => {
                const active = config.limit === lim;
                return (
                  <button
                    key={lim}
                    type="button"
                    onClick={() => setConfig((prev) => ({ ...prev, limit: lim }))}
                    className={`py-2.5 rounded-xl text-xs font-extrabold border transition-all ${
                      active
                        ? 'app-btn-primary border-transparent shadow-sm'
                        : 'app-inset text-slate-300 hover:text-slate-100'
                    }`}
                  >
                    {lim === 0 ? 'Todos' : lim}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Rodapé com Contador + Ações */}
          <div
            className="pt-4 border-t flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="px-3.5 py-2 rounded-xl app-inset border flex items-center justify-between sm:justify-start gap-2.5">
              <span className="text-xs font-semibold text-slate-400">
                Disponíveis para o filtro:
              </span>
              <span
                className={`text-sm font-black tabular-nums px-2.5 py-0.5 rounded-lg ${
                  matchedCardsCount > 0
                    ? 'bg-emerald-500/15 text-emerald-400'
                    : 'bg-rose-500/15 text-rose-400'
                }`}
              >
                {matchedCardsCount}{' '}
                {matchedCardsCount === 1 ? 'cartão' : 'cartões'}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 sm:flex-initial px-5 py-3 rounded-xl app-inset border text-xs sm:text-sm font-bold text-slate-300 hover:text-slate-100 transition-colors active:scale-95"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={matchedCardsCount === 0}
                className={`flex-1 sm:flex-initial px-6 py-3 rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
                  matchedCardsCount > 0
                    ? 'app-btn-primary shadow-md active:scale-95'
                    : 'app-inset border text-slate-500 cursor-not-allowed'
                }`}
              >
                <Play className="w-4 h-4 fill-current" /> Iniciar Sessão
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
