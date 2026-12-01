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
      className="fixed inset-0 bg-black/65 backdrop-blur-md z-[80] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="vivid-card border rounded-3xl w-full max-w-xl p-6 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.65)] animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto custom-scrollbar"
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
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-100 leading-tight">
                Configurações
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Ajuste metas diárias, algoritmo de memória FSRS e backups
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

        {/* Seletor de Abas Internas */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl app-inset border mb-5">
          <button
            type="button"
            onClick={() => setActiveTab('study')}
            className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'study'
                ? 'app-surface text-slate-100 border shadow-sm'
                : 'text-slate-400 hover:text-slate-100 border border-transparent'
            }`}
          >
            <Brain
              className="w-4 h-4"
              style={
                activeTab === 'study'
                  ? { color: 'var(--accent-primary)' }
                  : undefined
              }
            />
            Ritmo & Memória FSRS
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('backup')}
            className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'backup'
                ? 'app-surface text-slate-100 border shadow-sm'
                : 'text-slate-400 hover:text-slate-100 border border-transparent'
            }`}
          >
            <Database
              className="w-4 h-4"
              style={
                activeTab === 'backup'
                  ? { color: 'var(--accent-primary)' }
                  : undefined
              }
            />
            Nuvem & Backup
          </button>
        </div>

        {/* Status compacto de sincronização entre dispositivos */}
        <div className="mb-4 px-3.5 py-2.5 rounded-2xl app-inset border flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                isCloudSynced ? 'bg-emerald-400' : 'bg-slate-500'
              }`}
            />
            <span className="text-xs text-slate-300 truncate">
              {isCloudSynced
                ? `Sincronizado em todos os dispositivos${userEmail ? ` • ${userEmail}` : ''}`
                : 'Modo local — conecte o Google para sincronizar dispositivos'}
            </span>
          </div>
          {!isCloudSynced && onSignInGoogle && (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold app-btn-primary inline-flex items-center gap-1.5"
            >
              <Cloud className="w-3.5 h-3.5" /> Conectar
            </button>
          )}
        </div>

        <form onSubmit={onSave} className="space-y-4">
          {activeTab === 'study' ? (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Bloco 1: Meta Diária */}
              <div className="p-4 rounded-2xl app-inset border space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Target
                      className="w-4 h-4"
                      style={{ color: 'var(--accent-primary)' }}
                    />
                    Meta Diária de Revisões
                  </label>
                  <span
                    className="text-xs font-extrabold px-2.5 py-0.5 rounded-lg"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    {numericGoal || 0} cartões/dia
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[20, 35, 50, 80, 120].map((preset) => {
                    const active = numericGoal === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDailyGoal(preset)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                          active
                            ? 'app-btn-primary border-transparent shadow-sm'
                            : 'app-surface text-slate-300 hover:text-slate-100'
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
                    className="w-24 ml-auto app-surface border text-slate-100 text-center font-bold text-sm rounded-xl py-1.5 px-2.5 focus:outline-none"
                  />
                </div>
              </div>

              {/* Bloco 2: Limite de Cartões Novos */}
              <div className="p-4 rounded-2xl app-inset border space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-sky-400" />
                    Teto de Cartões Novos / Dia
                  </label>
                  <span className="text-xs font-extrabold text-sky-400 bg-sky-500/15 px-2.5 py-0.5 rounded-lg">
                    {numericNewLimit <= 0
                      ? 'Ilimitado'
                      : `${numericNewLimit} novos/dia`}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {[10, 20, 30, 50, 0].map((preset) => {
                    const active = numericNewLimit === preset;
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setDailyNewLimit(preset)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                          active
                            ? 'app-btn-primary border-transparent shadow-sm'
                            : 'app-surface text-slate-300 hover:text-slate-100'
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
                    className="w-24 ml-auto app-surface border text-slate-100 text-center font-bold text-sm rounded-xl py-1.5 px-2.5 focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Controla quantos cartões inéditos entram por dia para evitar sobrecarga após grandes importações.
                </p>
              </div>

              {/* Bloco 3: Passos de Aprendizagem */}
              <div className="p-4 rounded-2xl app-inset border space-y-3">
                <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-amber-400" />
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
                          active
                            ? 'app-surface shadow-sm'
                            : 'app-surface opacity-75 hover:opacity-100'
                        }`}
                        style={
                          active
                            ? { borderColor: 'var(--accent-primary)' }
                            : undefined
                        }
                      >
                        <div className="text-xs font-extrabold text-slate-100">
                          {p.label}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5">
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
                  placeholder="Ex: 1, 10"
                  className="w-full app-surface border text-slate-100 rounded-xl p-2.5 text-xs sm:text-sm font-mono focus:outline-none"
                />
              </div>

              {/* Bloco 4: Retenção FSRS */}
              <div className="p-4 rounded-2xl app-inset border space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                    Retenção Alvo FSRS
                  </label>
                  <div className="flex items-center gap-2">
                    {retentionPct !== 90 && (
                      <button
                        type="button"
                        onClick={() => setDesiredRetention(0.9)}
                        className="text-[11px] font-bold text-slate-400 hover:text-slate-100 underline"
                      >
                        Padrão (90%)
                      </button>
                    )}
                    <span
                      className="text-xs font-black px-2.5 py-0.5 rounded-lg tabular-nums"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-primary)',
                      }}
                    >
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

                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>75% • Menos revisões</span>
                  <span>90% • Equilíbrio ideal</span>
                  <span>97% • Máxima fixação</span>
                </div>
              </div>
            </div>
          ) : (
            /* ABA DE NUVEM, BACKUP E DADOS */
            <div className="space-y-3 animate-in fade-in duration-150">
              <div className="p-4 rounded-2xl app-inset border flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isCloudSynced
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'app-surface border text-slate-400'
                    }`}
                  >
                    <Cloud className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-100 truncate">
                      {isCloudSynced
                        ? 'Sincronização em Tempo Real Ativa'
                        : 'Sincronização em Nuvem Desconectada'}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 truncate">
                      {isCloudSynced
                        ? `${userEmail || 'Conta Google conectada'} • Temas, metas, cartões e agenda salvos automaticamente`
                        : 'Entre com a mesma conta Google em qualquer dispositivo para manter tudo igual'}
                    </div>
                  </div>
                </div>
                {isCloudSynced ? (
                  onLogout && (
                    <button
                      type="button"
                      onClick={onLogout}
                      className="shrink-0 px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 border border-rose-500/25 inline-flex items-center gap-1.5 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Sair
                    </button>
                  )
                ) : (
                  onSignInGoogle && (
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      className="shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold app-btn-primary inline-flex items-center gap-1.5"
                    >
                      <Cloud className="w-3.5 h-3.5" /> Entrar com Google
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={onExportJSON}
                className="w-full p-4 rounded-2xl app-inset border hover:opacity-95 transition-all flex items-center justify-between gap-3 text-left group active:scale-[0.99]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent-primary)',
                    }}
                  >
                    <Download className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-100">
                      Exportar Backup Completo (.json)
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Salva coleções, baralhos, progresso FSRS, agenda e ofensivas
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={onTriggerRestoreBackup}
                className="w-full p-4 rounded-2xl app-inset border hover:opacity-95 transition-all flex items-center justify-between gap-3 text-left group active:scale-[0.99]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-100">
                      Restaurar Backup (.json)
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Recupera todos os seus estudos a partir de um arquivo salvo
                    </div>
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={onExportCSV}
                className="w-full p-4 rounded-2xl app-inset border hover:opacity-95 transition-all flex items-center justify-between gap-3 text-left group active:scale-[0.99]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-100">
                      Exportar Planilha de Cartões (.csv)
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Gera tabela compatível com Excel, Google Sheets e Anki
                    </div>
                  </div>
                </div>
              </button>
            </div>
          )}

          {/* Rodapé */}
          <div
            className="flex gap-3 pt-4 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="flex-1 app-inset border text-slate-300 hover:text-slate-100 font-bold py-3 rounded-xl transition-colors active:scale-95 text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 app-btn-primary font-extrabold py-3 rounded-xl transition-all shadow-md active:scale-95 text-sm flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" /> Salvar Preferências
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
