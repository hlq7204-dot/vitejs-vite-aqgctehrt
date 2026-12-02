import React, { useState, useRef, useEffect } from 'react';
import {
  BrainCircuit,
  Cloud,
  Sparkles,
  Loader2,
  Palette,
  Check,
  HardDrive,
  AlertCircle,
} from 'lucide-react';
import { AMBIENT_THEMES } from '../../constants/themes';

interface LoginViewProps {
  ambientTheme: string;
  onSelectAmbientTheme: (themeId: string) => void;
  onSignInGoogle: () => void;
  onContinueLocal: () => void;
  isSigningIn?: boolean;
  authError?: string | null;
}

const GoogleMark: React.FC = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    aria-hidden="true"
    className="shrink-0"
  >
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v2.99h3.87c2.26-2.08 3.57-5.15 3.57-8.63Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.3a7.18 7.18 0 0 1 0-4.6V6.6H1.28a12 12 0 0 0 0 10.8l4-3.1Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.1c.95-2.84 3.6-4.95 6.72-4.95Z"
    />
  </svg>
);

export const LoginView: React.FC<LoginViewProps> = ({
  ambientTheme,
  onSelectAmbientTheme,
  onSignInGoogle,
  onContinueLocal,
  isSigningIn = false,
  authError = null,
}) => {
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isThemeOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        themeMenuRef.current &&
        !themeMenuRef.current.contains(e.target as Node)
      ) {
        setIsThemeOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsThemeOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isThemeOpen]);

  const currentThemeObj =
    AMBIENT_THEMES.find((t) => t.id === ambientTheme) || AMBIENT_THEMES[0];

  return (
    <div
      data-theme={ambientTheme}
      className="min-h-screen w-full app-canvas flex flex-col relative overflow-x-clip antialiased notranslate"
      translate="no"
      lang="pt-BR"
    >
      <div className="app-ambient-backdrop" aria-hidden="true">
        <div className="app-ambient-orb app-ambient-orb-1" />
        <div className="app-ambient-orb app-ambient-orb-2" />
      </div>

      {/* Barra superior discreta */}
      <header className="relative z-20 w-full max-w-[1040px] mx-auto px-5 sm:px-8 pt-5 sm:pt-7 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center border shrink-0"
            style={{
              backgroundColor: 'var(--accent-soft)',
              color: 'var(--accent-primary)',
              borderColor: 'var(--accent-border)',
            }}
          >
            <BrainCircuit className="w-[18px] h-[18px]" />
          </div>
          <span className="text-[14.5px] font-semibold t-main tracking-[-0.015em]">
            Painel de Estudos
          </span>
        </div>

        <div ref={themeMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsThemeOpen((prev) => !prev)}
            className="app-btn-secondary h-9 px-3 rounded-xl text-xs font-medium inline-flex items-center gap-2"
            aria-expanded={isThemeOpen}
            title="Escolher aparência"
          >
            <Palette className="w-3.5 h-3.5 t-muted" />
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: currentThemeObj.dotColor }}
            />
            <span className="hidden sm:inline t-sec">{currentThemeObj.label}</span>
          </button>

          {isThemeOpen && (
            <div className="absolute right-0 top-full mt-2 w-[310px] max-w-[calc(100vw-28px)] max-h-[60vh] overflow-y-auto custom-scrollbar app-menu rounded-2xl p-2 z-50">
              <div className="app-eyebrow px-2 pt-1 pb-1.5">Aparência</div>
              <div className="grid grid-cols-2 gap-1">
                {AMBIENT_THEMES.map((theme) => {
                  const active = theme.id === ambientTheme;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => {
                        onSelectAmbientTheme(theme.id);
                        setIsThemeOpen(false);
                      }}
                      className={`flex items-center gap-2 p-1.5 rounded-xl border text-left transition-all ${
                        active ? 'app-surface' : 'border-transparent app-row-hover'
                      }`}
                      style={
                        active
                          ? { borderColor: 'var(--accent-border)' }
                          : undefined
                      }
                    >
                      <span
                        className="w-5 h-4 rounded shrink-0 border border-white/15"
                        style={{ background: theme.swatch }}
                      />
                      <span
                        className={`text-[11.5px] truncate flex-1 ${
                          active ? 'font-semibold t-main' : 'font-medium t-sec'
                        }`}
                      >
                        {theme.label}
                      </span>
                      {active && (
                        <Check className="w-3 h-3 shrink-0 t-accent-strong" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Cartão central de autenticação */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-[432px] vivid-card app-hero-card app-card-sheen rounded-[24px] p-6 sm:p-8 border space-y-6 animate-pop">
          <div className="space-y-2.5 text-center">
            <div
              className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--accent-border)',
              }}
            >
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h1 className="text-[24px] sm:text-[26px] font-semibold t-main tracking-[-0.025em] leading-tight">
              Bem-vindo de volta
            </h1>
            <p className="text-[13.5px] t-muted leading-relaxed">
              Entre com sua conta Google para manter baralhos, revisões FSRS,
              ofensiva e preferências sincronizados em qualquer dispositivo.
            </p>
          </div>

          <div className="rounded-2xl app-inset border p-3.5 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5 t-accent-strong" />
              <div className="text-xs leading-relaxed">
                <span className="font-semibold t-main">Algoritmo FSRS</span>
                <span className="t-muted">
                  {' '}
                  — revisões calibradas exatamente antes de você esquecer.
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Cloud className="w-4 h-4 shrink-0 mt-0.5 t-accent-strong" />
              <div className="text-xs leading-relaxed">
                <span className="font-semibold t-main">
                  Sincronização em nuvem
                </span>
                <span className="t-muted">
                  {' '}
                  — continue no celular ou no computador sem perder progresso.
                </span>
              </div>
            </div>
          </div>

          {authError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-400 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={isSigningIn}
              onClick={onSignInGoogle}
              className="w-full h-11 px-4 rounded-xl app-btn-primary text-[14px] font-semibold flex items-center justify-center gap-2.5 disabled:opacity-60"
            >
              {isSigningIn ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Conectando…</span>
                </>
              ) : (
                <>
                  <span className="w-6 h-6 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
                    <GoogleMark />
                  </span>
                  <span>Entrar com Google</span>
                </>
              )}
            </button>

            <div className="flex items-center gap-3 py-0.5">
              <div className="h-px flex-1 app-divider-bg" />
              <span className="text-[11px] font-medium t-faint uppercase tracking-wider">
                ou
              </span>
              <div className="h-px flex-1 app-divider-bg" />
            </div>

            <button
              type="button"
              disabled={isSigningIn}
              onClick={onContinueLocal}
              className="w-full h-10 px-4 rounded-xl app-btn-secondary text-[13px] font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <HardDrive className="w-4 h-4 t-muted" />
              <span>Continuar no modo local</span>
            </button>
          </div>

          <p className="text-[11.5px] t-faint text-center leading-relaxed">
            No modo local seus dados ficam salvos apenas neste navegador e podem
            ser sincronizados depois em Configurações.
          </p>
        </div>
      </main>
    </div>
  );
};
