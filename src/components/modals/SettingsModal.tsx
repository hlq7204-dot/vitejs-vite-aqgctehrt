import React, { useState } from 'react';
import {
  Settings,
  Download,
  Upload,
  X,
  Target,
  Sparkles,
  Clock,
  Brain,
  Database,
  FileSpreadsheet,
  Check,
  Cloud,
  LogOut,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  dailyGoal: number | string;
  setDailyGoal: (val: any) => void;
  dailyNewLimit: number | string;
  setDailyNewLimit: (val: any) => void;
  learningStepsInput: string;
  setLearningStepsInput: (val: string) => void;
  desiredRetention: number;
  setDesiredRetention: (val: number) => void;
  onSave: (e: React.FormEvent) => void;
  onExportJSON: () => void;
  onTriggerRestoreBackup: () => void;
  onExportCSV: () => void;
  isCloudSynced?: boolean;
  userEmail?: string | null;
  onSignInGoogle?: () => void;
  onLogout?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  dailyGoal,
  setDailyGoal,
  dailyNewLimit,
  setDailyNewLimit,
  learningStepsInput,
  setLearningStepsInput,
  desiredRetention,
  setDesiredRetention,
  onSave,
  onExportJSON,
  onTriggerRestoreBackup,
  onExportCSV,
  isCloudSynced = false,
  userEmail = null,
  onSignInGoogle,
  onLogout,
}) => {
  const [activeTab, setActiveTab] = useState<'study' | 'backup'>('study');

  if (!isOpen) return null;

  const numericGoal = Number(dailyGoal) || 0;
  const numericNewLimit = Number(dailyNewLimit) || 0;
  const retentionPct = Math.round(desiredRetention * 100);

  const stepPresets = [
    { label: 'Ágil', desc: '1m, 10m', val: '1, 10' },
    { label: 'Equilibrado', desc: '1m, 15m, 1h', val: '1, 15, 60' },
    { label: 'Reforçado', desc: '5m, 30m, 2h', val: '5, 30, 120' },
  ];

  return (
    <div
      className="fixed inset-0 app-modal-backdrop z-[80] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="app-modal app-card-sheen rounded-[22px] w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho + Abas + Status fixos */}
        <div className="shrink-0 px-5 sm:px-6 pt-5 sm:pt-6 pb-3 border-b app-divider space-y-3.5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                <Settings className="w-[18px] h-[18px]" />
              </div>
              <div>
                <h3 className="text-[19px] sm:text-[21px] font-semibold t-main tracking-[-0.02em] leading-tight">
                  Configurações
                </h3>
                <p className="text-xs t-muted mt-0.5">
                  Ajuste metas diárias, algoritmo FSRS e sincronização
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

          {/* Seletor de Abas Internas */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl glass-segment">
            <button
              type="button"
              onClick={() => setActiveTab('study')}
              className={`h-9 px-3 rounded-[9px] text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'study'
                  ? 'glass-segment-active'
                  : 't-muted app-row-hover border border-transparent'
              }`}
            >
              <Brain className="w-3.5 h-3.5" />
              Ritmo & Memória FSRS
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('backup')}
              className={`h-9 px-3 rounded-[9px] text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                activeTab === 'backup'
                  ? 'glass-segment-active'
                  : 't-muted app-row-hover border border-transparent'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Nuvem & Backup
            </button>
          </div>

          {/* Status compacto de sincronização entre dispositivos */}
          <div className="px-3.5 py-2 rounded-xl app-inset border flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isCloudSynced ? 'bg-emerald-400' : 'bg-slate-500'
                }`}
              />
              <span className="text-xs t-sec truncate">
                {isCloudSynced
                  ? `Sincronizado em todos os dispositivos${userEmail ? ` · ${userEmail}` : ''}`
                  : 'Modo local — conecte o Google para sincronizar dispositivos'}
              </span>
            </div>
            {!isCloudSynced && onSignInGoogle && (
              <button
                type="button"
                onClick={onSignInGoogle}
                className="shrink-0 h-7 px-3 rounded-lg text-xs font-semibold app-btn-primary inline-flex items-center gap-1.5"
              >
                <Cloud className="w-3.5 h-3.5" /> Conectar
              </button>
            )}
          </div>
        </div>

        <form onSubmit={onSave} className="flex flex-col flex-1 min-h-0">
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-5 sm:px-6 py-4">
          {activeTab === 'study' ? (
            <div className="space-y-3 animate-in fade-in duration-150">
              {/* Bloco 1: Meta Diária */}
              <div className="p-3.5 rounded-2xl app-inset border space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[12px] font-semibold t-sec flex items-center gap-2">
                    <Target className="w-3.5 h-3.5 t-accent-strong" />
                    Meta Diária de Revisões
                  </label>
                  <span className="app-chip app-chip-accent">
                    {numericGoal || 0} cartões/dia
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[20, 35, 50, 80, 120].map((preset) => {
                    const active = numericGoal === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDailyGoal(preset)}
                        className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all tabular-nums ${
                          active
                            ? 'app-btn-primary border-transparent'
                            : 'app-btn-secondary'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    required
                    value={dailyGoal}
                    onChange={(e) =>
                      setDailyGoal(
                        e.target.value === '' ? '' : parseInt(e.target.value, 10)
                      )
                    }
                    className="app-input w-20 h-8 ml-auto text-center font-semibold text-xs rounded-lg px-2 tabular-nums"
                  />
                </div>
              </div>

              {/* Bloco 2: Limite de Cartões Novos */}
              <div className="p-3.5 rounded-2xl app-inset border space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[12px] font-semibold t-sec flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-sky-400" />
                    Teto de Cartões Novos / Dia
                  </label>
                  <span className="app-chip chip-new">
                    {numericNewLimit <= 0
                      ? 'Ilimitado'
                      : `${numericNewLimit} novos/dia`}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {[10, 20, 30, 50, 0].map((preset) => {
                    const active = numericNewLimit === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDailyNewLimit(preset)}
                        className={`h-8 px-3 rounded-lg text-xs font-semibold border transition-all tabular-nums ${
                          active
                            ? 'app-btn-primary border-transparent'
                            : 'app-btn-secondary'
                        }`}
                      >
                        {preset === 0 ? 'Ilimitado' : preset}
                      </button>
                    );
                  })}
                  <input
                    type="number"
                    min="0"
                    max="1000"
                    value={dailyNewLimit}
                    onChange={(e) =>
                      setDailyNewLimit(
                        e.target.value === ''
                          ? ''
                          : Math.max(0, parseInt(e.target.value, 10))
                      )
                    }
                    className="app-input w-20 h-8 ml-auto text-center font-semibold text-xs rounded-lg px-2 tabular-nums"
                  />
                </div>
                <p className="text-[11.5px] t-muted leading-relaxed">
                  Controla quantos cartões inéditos entram por dia para evitar sobrecarga após grandes importações.
                </p>
              </div>

              {/* Bloco 3: Passos de Aprendizagem */}
              <div className="p-3.5 rounded-2xl app-inset border space-y-2.5">
                <label className="text-[12px] font-semibold t-sec flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Passos de Aprendizagem (minutos)
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {stepPresets.map((p) => {
                    const active = learningStepsInput.trim() === p.val;
                    return (
                      <button
                        key={p.val}
                        type="button"
                        onClick={() => setLearningStepsInput(p.val)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          active ? 'glass-segment-active' : 'app-btn-secondary'
                        }`}
                      >
                        <div className="text-xs font-semibold t-main">
                          {p.label}
                        </div>
                        <div className="text-[11px] font-mono t-muted mt-0.5">
                          {p.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={learningStepsInput}
                  onChange={(e) => setLearningStepsInput(e.target.value)}
                  placeholder="Etapas em minutos separadas por vírgula..."
                  className="app-input w-full h-9 rounded-xl px-3 text-xs sm:text-sm font-mono"
                />
              </div>

              {/* Bloco 4: Retenção FSRS */}
              <div className="p-3.5 rounded-2xl app-inset border space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-[12px] font-semibold t-sec">
                    Retenção Alvo FSRS
                  </label>
                  <div className="flex items-center gap-2">
                    {retentionPct !== 90 && (
                      <button
                        type="button"
                        onClick={() => setDesiredRetention(0.9)}
                        className="text-[11px] font-medium t-muted hover:underline"
                      >
                        Padrão (90%)
                      </button>
                    )}
                    <span className="app-chip app-chip-accent">
                      {retentionPct}%
                    </span>
                  </div>
                </div>

                <input
                  type="range"
                  min="0.75"
                  max="0.97"
                  step="0.01"
                  value={desiredRetention}
                  onChange={(e) =>
                    setDesiredRetention(parseFloat(e.target.value))
                  }
                  className="w-full cursor-pointer"
                  style={{ accentColor: 'var(--accent-primary)' }}
                />

                <div className="flex justify-between text-[11px] font-medium t-muted">
                  <span>75% · Menos revisões</span>
                  <span>90% · Ideal</span>
                  <span>97% · Máxima fixação</span>
                </div>
              </div>
            </div>
          ) : (
            /* ABA DE NUVEM, BACKUP E DADOS */
            <div className="space-y-2.5 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl app-inset border flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isCloudSynced
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'app-surface border t-muted'
                    }`}
                  >
                    <Cloud className="w-[18px] h-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold t-main truncate">
                      {isCloudSynced
                        ? 'Sincronização em Tempo Real Ativa'
                        : 'Sincronização em Nuvem Desconectada'}
                    </div>
                    <div className="text-xs t-muted mt-0.5 truncate">
                      {isCloudSynced
                        ? `${userEmail || 'Conta Google conectada'} · Tudo salvo automaticamente`
                        : 'Entre com a mesma conta Google em qualquer dispositivo'}
                    </div>
                  </div>
                </div>
                {isCloudSynced ? (
                  onLogout && (
                    <button
                      type="button"
                      onClick={onLogout}
                      className="app-btn-danger-soft shrink-0 h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sair
                    </button>
                  )
                ) : (
                  onSignInGoogle && (
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      className="app-btn-primary shrink-0 h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Cloud className="w-3.5 h-3.5" /> Entrar com Google
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={onExportJSON}
                className="w-full p-3.5 rounded-2xl app-btn-secondary flex items-center gap-3.5 text-left"
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-primary)',
                  }}
                >
                  <Download className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold t-main">
                    Exportar Backup Completo (.json)
                  </div>
                  <div className="text-xs t-muted mt-0.5">
                    Salva coleções, baralhos, progresso FSRS, agenda e ofensivas
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={onTriggerRestoreBackup}
                className="w-full p-3.5 rounded-2xl app-btn-secondary flex items-center gap-3.5 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                  <Upload className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold t-main">
                    Restaurar Backup (.json)
                  </div>
                  <div className="text-xs t-muted mt-0.5">
                    Recupera todos os seus estudos a partir de um arquivo salvo
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={onExportCSV}
                className="w-full p-3.5 rounded-2xl app-btn-secondary flex items-center gap-3.5 text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-[18px] h-[18px]" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13.5px] font-semibold t-main">
                    Exportar Planilha de Cartões (.csv)
                  </div>
                  <div className="text-xs t-muted mt-0.5">
                    Gera tabela compatível com Excel, Google Sheets e Anki
                  </div>
                </div>
              </button>
            </div>
          )}

          </div>

          {/* Rodapé fixo */}
          <div className="shrink-0 px-5 sm:px-6 py-4 border-t app-divider flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 app-btn-secondary h-10 rounded-xl text-[13px] font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 app-btn-primary h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Salvar Preferências
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
