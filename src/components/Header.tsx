import React, { useState, useRef, useEffect } from 'react';
import {
  LayoutGrid,
  CalendarDays,
  Activity,
  Flame,
  SlidersHorizontal,
  Loader2,
  Upload,
  Settings,
  Minimize,
  Maximize,
  LogOut,
  Cloud,
  Play,
  PanelLeftClose,
  PanelLeftOpen,
  Folder as FolderIcon,
  FolderPlus,
  Plus,
  Palette,
  Check,
  Bookmark,
  Download,
  Layers,
  ChevronRight,
} from 'lucide-react';
import type { Folder } from '../types';
import { AMBIENT_THEMES } from '../constants/themes';
import type { AppThemeDefinition } from '../constants/themes';
import { EmojiIcon, TextWithFlags } from './ui/EmojiIcon';

interface MobileBottomNavProps {
  mainTab: string;
  onSelectTab: (tabId: string) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  mainTab,
  onSelectTab,
}) => {
  const tabs = [
    { id: 'home', label: 'Biblioteca', Icon: LayoutGrid },
    { id: 'stats', label: 'Calendário', Icon: CalendarDays },
    { id: 'reports', label: 'Desempenho', Icon: Activity },
    { id: 'interests', label: 'Interesses', Icon: Bookmark },
  ];

  return (
    <nav
      className="md:hidden fixed inset-x-0 bottom-0 z-[60] px-3 pointer-events-none"
      aria-label="Navegação principal"
    >
      <div className="app-mobile-dock mb-safe mx-auto max-w-md rounded-[20px] p-1.5 flex items-center gap-1 pointer-events-auto">
        {tabs.map((tab) => {
          const IconComp = tab.Icon;
          const active = mainTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`app-dock-item flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-[14px] ${
                active ? 'is-active' : ''
              }`}
            >
              <IconComp
                className="w-[19px] h-[19px]"
                strokeWidth={active ? 2.2 : 1.75}
              />
              <span
                className={`text-[10.5px] leading-none tracking-[0.01em] ${
                  active ? 'font-semibold' : 'font-medium'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

interface HeaderProps {
  currentView: string;
  mainTab: string;
  onSelectTab: (tabId: string) => void;
  onHomeClick: () => void;
  folders?: Folder[];
  currentFolderId?: string | null;
  onOpenFolder?: (folderId: string) => void;
  onCreateCollection?: (parentId?: string | null) => void;
  totalGlobalDue?: number;
  onStartGlobalReview?: () => void;
  streakCount: number;
  hasDoneToday: boolean;
  todayTasksPending?: number;
  ambientTheme?: string;
  onSelectAmbientTheme?: (themeId: string) => void;
  isGuestMode?: boolean;
  onSignInGoogle?: () => void;
  onOpenCustomStudy: () => void;
  isImporting: boolean;
  importProgress: string;
  onTriggerFileImport: () => void;
  onOpenSettings: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
  onLogout: () => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  backupInputRef: React.RefObject<HTMLInputElement | null>;
  onUniversalImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRestoreBackup: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  mainTab,
  onSelectTab,
  onHomeClick,
  folders = [],
  currentFolderId = null,
  onOpenFolder,
  onCreateCollection,
  totalGlobalDue = 0,
  onStartGlobalReview,
  streakCount,
  hasDoneToday,
  todayTasksPending = 0,
  ambientTheme = 'ocean',
  onSelectAmbientTheme,
  isGuestMode = true,
  onSignInGoogle,
  onOpenCustomStudy,
  isImporting,
  importProgress,
  onTriggerFileImport,
  onOpenSettings,
  isFullscreen,
  onToggleFullscreen,
  canInstallPwa = false,
  onInstallPwa,
  onLogout,
  fileInputRef,
  backupInputRef,
  onUniversalImport,
  onRestoreBackup,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [themeModeFilter, setThemeModeFilter] = useState<'all' | 'dark' | 'light'>('all');
  const desktopThemeRef = useRef<HTMLDivElement | null>(null);
  const mobileThemeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isThemeMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        desktopThemeRef.current &&
        !desktopThemeRef.current.contains(target) &&
        (!mobileThemeRef.current || !mobileThemeRef.current.contains(target))
      ) {
        setIsThemeMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsThemeMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isThemeMenuOpen]);

  // Durante revisão ativa, oculta a barra lateral para foco total no cartão
  if (currentView === 'review') {
    return (
      <>
        <input
          type="file"
          accept=".txt,.csv,.colpkg,.apkg,.zip"
          ref={fileInputRef}
          onChange={onUniversalImport}
          className="hidden"
        />
        <input
          type="file"
          accept=".json"
          ref={backupInputRef}
          onChange={onRestoreBackup}
          className="hidden"
        />
      </>
    );
  }

  const displayStreak = Math.max(streakCount, 0);
  const isFlameLit = Boolean(hasDoneToday);
  const darkThemes = AMBIENT_THEMES.filter((t) => t.mode === 'dark');
  const lightThemes = AMBIENT_THEMES.filter((t) => t.mode === 'light');
  const currentThemeObj =
    AMBIENT_THEMES.find((t) => t.id === ambientTheme) || AMBIENT_THEMES[0];

  const sortFolders = (list: Folder[]) =>
    [...list].sort(
      (a, b) => (Boolean(b.isPinned) ? 1 : 0) - (Boolean(a.isPinned) ? 1 : 0)
    );

  const rootFolders = sortFolders(folders.filter((f) => f.parentId === null));

  const navItems = [
    {
      id: 'home',
      label: 'Biblioteca',
      Icon: LayoutGrid,
      badge: null as number | null,
    },
    {
      id: 'stats',
      label: 'Calendário',
      Icon: CalendarDays,
      badge: todayTasksPending > 0 ? todayTasksPending : null,
    },
    {
      id: 'reports',
      label: 'Desempenho',
      Icon: Activity,
      badge: null as number | null,
    },
    {
      id: 'interests',
      label: 'Interesses',
      Icon: Bookmark,
      badge: null as number | null,
    },
  ];

  const streakTitle = isFlameLit
    ? 'Ofensiva ativa hoje — abrir Calendário'
    : 'Chama apagada — estude pelo menos 1 cartão hoje para acender';

  const renderThemeOption = (theme: AppThemeDefinition) => {
    const active = theme.id === ambientTheme;
    const isLight = theme.mode === 'light';
    return (
      <button
        key={theme.id}
        type="button"
        onClick={() => onSelectAmbientTheme && onSelectAmbientTheme(theme.id)}
        aria-pressed={active}
        className={`group/theme flex items-center gap-2.5 p-1.5 pr-2 rounded-xl border text-left transition-all ${
          active ? 'app-surface' : 'border-transparent app-row-hover'
        }`}
        style={active ? { borderColor: 'var(--accent-border)' } : undefined}
      >
        {/* Mini prévia de canvas + superfície + acento */}
        <span
          className={`relative w-8 h-6 rounded-[7px] shrink-0 border overflow-hidden flex items-end p-1 transition-transform group-hover/theme:scale-105 ${
            isLight ? 'border-black/15' : 'border-white/15'
          }`}
          style={{ backgroundColor: theme.canvasHex }}
        >
          <span
            className="absolute inset-0 opacity-60"
            style={{ background: theme.swatch }}
          />
          <span
            className="relative z-10 w-full h-2.5 rounded-[3px] flex items-center justify-between px-1"
            style={{
              backgroundColor: theme.surfaceHex,
              boxShadow: isLight
                ? '0 0 0 0.5px rgba(15,23,42,0.14)'
                : '0 0 0 0.5px rgba(255,255,255,0.14)',
            }}
          >
            <span
              className="w-2.5 h-1 rounded-full opacity-45"
              style={{ backgroundColor: isLight ? '#1e293b' : '#f8fafc' }}
            />
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ backgroundColor: theme.dotColor }}
            />
          </span>
        </span>
        <span
          className={`text-[12px] whitespace-nowrap truncate flex-1 ${
            active ? 'font-semibold t-main' : 'font-medium t-sec'
          }`}
        >
          {theme.label}
        </span>
        {active && <Check className="w-3.5 h-3.5 shrink-0 t-accent-strong" />}
      </button>
    );
  };

  const renderThemePopover = (positionClass: string, isMobile = false) => {
    if (!isThemeMenuOpen || !onSelectAmbientTheme) return null;
    const showDark = themeModeFilter === 'all' || themeModeFilter === 'dark';
    const showLight = themeModeFilter === 'all' || themeModeFilter === 'light';

    return (
      <div
        className={`${positionClass} ${
          isMobile
            ? 'w-auto max-w-[404px]'
            : 'w-[428px] max-w-[calc(100vw-24px)]'
        } max-h-[min(74vh,520px)] flex flex-col overflow-hidden app-menu rounded-2xl z-[95]`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Escolher tema"
      >
        {/* Cabeçalho fixo + filtro rápido */}
        <div className="shrink-0 p-3 pb-2.5 border-b app-divider space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <Palette className="w-4 h-4 t-accent-strong shrink-0" />
              <span className="font-display text-[14px] font-bold t-main tracking-[-0.02em]">
                Aparência
              </span>
            </div>
            <span className="app-chip app-chip-accent truncate max-w-[168px]">
              {currentThemeObj.label}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg glass-segment">
            {[
              { id: 'all' as const, label: `Todos (${AMBIENT_THEMES.length})` },
              { id: 'dark' as const, label: `Escuros (${darkThemes.length})` },
              { id: 'light' as const, label: `Claros (${lightThemes.length})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setThemeModeFilter(tab.id)}
                className={`h-7 px-2 rounded-[6px] text-[11px] font-semibold transition-all whitespace-nowrap tabular-nums ${
                  themeModeFilter === tab.id
                    ? 'glass-segment-active'
                    : 't-muted app-row-hover border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Lista rolável suave ordenada por espectro cromático */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-2.5 space-y-3">
          {showDark && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1.5">
                <span className="app-eyebrow">Escuros · Espectro</span>
                <span className="text-[10.5px] font-semibold t-faint tabular-nums">
                  {darkThemes.length}
                </span>
              </div>
              {[
                { family: 'neutral', label: 'Neutros & Obsidiana' },
                { family: 'crimson', label: 'Carmim, Terracota & Rosa' },
                { family: 'amber', label: 'Âmbar, Café & Ouro' },
                { family: 'green', label: 'Oliva, Matcha & Sálvia' },
                { family: 'blue', label: 'Ciano, Petróleo & Safira' },
                { family: 'violet', label: 'Índigo, Lavanda & Violeta' },
              ].map((group) => {
                const items = darkThemes.filter((t) => t.family === group.family);
                if (items.length === 0) return null;
                return (
                  <div key={group.family} className="space-y-1">
                    <div className="text-[10px] font-semibold t-faint px-1.5">
                      {group.label}
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {items.map((theme) => renderThemeOption(theme))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {showDark && showLight && <div className="h-px app-divider-bg" />}

          {showLight && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between px-1.5">
                <span className="app-eyebrow">Claros · Papel ao Cristal</span>
                <span className="text-[10.5px] font-semibold t-faint tabular-nums">
                  {lightThemes.length}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1">
                {lightThemes.map((theme) => renderThemeOption(theme))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderThemeTrigger = (extraClass = '') => (
    <button
      type="button"
      onClick={() => setIsThemeMenuOpen((prev) => !prev)}
      className={`app-icon-btn relative ${isThemeMenuOpen ? 'is-active' : ''} ${extraClass}`}
      title={`Mudar tema (${currentThemeObj.label})`}
      aria-expanded={isThemeMenuOpen}
    >
      <Palette className="w-[17px] h-[17px]" />
      <span
        className="w-2 h-2 rounded-full absolute top-[7px] right-[7px] border border-black/25"
        style={{ backgroundColor: currentThemeObj.dotColor }}
      />
    </button>
  );

  return (
    <>
      <input
        type="file"
        accept=".txt,.csv,.colpkg,.apkg,.zip"
        ref={fileInputRef}
        onChange={onUniversalImport}
        className="hidden"
      />
      <input
        type="file"
        accept=".json"
        ref={backupInputRef}
        onChange={onRestoreBackup}
        className="hidden"
      />

      {/* ===================== BARRA SUPERIOR (CELULAR) ===================== */}
      <header className="md:hidden sticky top-0 z-40 w-full app-topbar">
        <div className="h-14 px-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onHomeClick}
              className="flex items-center gap-2 rounded-xl pr-1 py-0.5 transition-opacity active:opacity-80 min-w-0"
              title="Voltar para Biblioteca"
            >
              <span className="app-brand-mark">
                <Layers className="w-4 h-4" />
              </span>
              <span className="app-brand-name hidden sm:inline truncate">
                Estudos
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('stats')}
              className={`streak-chip h-8 pl-1 pr-2.5 shrink-0 ${isFlameLit ? 'is-lit' : ''}`}
              title={streakTitle}
            >
              <span className="streak-flame w-6 h-6">
                <Flame
                  className={`w-3.5 h-3.5 ${
                    isFlameLit ? 'fill-current streak-flame-alive' : 'opacity-60'
                  }`}
                />
              </span>
              <span className="tabular-nums text-[13.5px] font-semibold leading-none">
                {displayStreak}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            {canInstallPwa && onInstallPwa && (
              <button
                type="button"
                onClick={onInstallPwa}
                className="h-8 px-2.5 mr-1 rounded-lg app-btn-soft border text-[11.5px] font-semibold t-accent-strong inline-flex items-center gap-1.5"
                title="Instalar App no dispositivo"
              >
                <Download className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xs:inline sm:inline">Instalar</span>
              </button>
            )}

            {onCreateCollection && (
              <button
                type="button"
                onClick={() => onCreateCollection(currentFolderId)}
                className="app-icon-btn"
                style={{ width: 34, height: 34 }}
                title="Nova Coleção"
              >
                <FolderPlus className="w-[16px] h-[16px]" />
              </button>
            )}

            {onSelectAmbientTheme && (
              <div ref={mobileThemeRef} className="relative">
                {renderThemeTrigger('w-[34px] h-[34px]')}
                {renderThemePopover('fixed inset-x-3 top-16 mx-auto', true)}
              </div>
            )}

            <span className="w-px h-4 app-divider-bg mx-1" aria-hidden="true" />

            <button
              type="button"
              onClick={onOpenCustomStudy}
              className="app-icon-btn"
              style={{ width: 34, height: 34 }}
              title="Estudo Personalizado"
            >
              <SlidersHorizontal className="w-[16px] h-[16px]" />
            </button>
            {isImporting ? (
              <span
                className="app-icon-btn"
                style={{ width: 34, height: 34, color: '#34d399' }}
                title={importProgress || 'Importando...'}
              >
                <Loader2 className="w-[16px] h-[16px] animate-spin" />
              </span>
            ) : (
              <button
                type="button"
                onClick={onTriggerFileImport}
                className="app-icon-btn"
                style={{ width: 34, height: 34 }}
                title="Importar"
              >
                <Upload className="w-[16px] h-[16px]" />
              </button>
            )}
            <button
              type="button"
              onClick={onOpenSettings}
              className="app-icon-btn"
              style={{ width: 34, height: 34 }}
              title="Configurações"
            >
              <Settings className="w-[16px] h-[16px]" />
            </button>
          </div>
        </div>
      </header>

      {/* ===================== BARRA LATERAL (DESKTOP) ===================== */}
      <aside
        className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen app-sidebar border-r z-40 select-none ${
          collapsed ? 'w-[72px]' : 'w-[264px]'
        }`}
        aria-label="Barra lateral"
      >
        {/* Topo: Identidade + Ofensiva + Recolher + Estudar */}
        {collapsed ? (
          <div className="pt-3.5 pb-3 px-3 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="app-icon-btn"
              title="Expandir barra lateral"
            >
              <PanelLeftOpen className="w-[17px] h-[17px]" />
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('stats')}
              className={`streak-chip flex-col justify-center w-12 py-1.5 ${
                isFlameLit ? 'is-lit' : ''
              }`}
              style={{ gap: 4 }}
              title={streakTitle}
            >
              <span className="streak-flame w-6 h-6">
                <Flame
                  className={`w-3.5 h-3.5 ${
                    isFlameLit ? 'fill-current streak-flame-alive' : 'opacity-60'
                  }`}
                />
              </span>
              <span className="tabular-nums text-[11px] font-semibold leading-none">
                {displayStreak}
              </span>
            </button>

            <button
              type="button"
              disabled={totalGlobalDue === 0}
              onClick={onStartGlobalReview}
              className={`relative mt-1 w-11 h-11 rounded-xl flex items-center justify-center ${
                totalGlobalDue > 0 ? 'app-btn-primary' : 'app-btn-disabled'
              }`}
              title={totalGlobalDue > 0 ? `Estudar (${totalGlobalDue})` : 'Tudo em dia'}
            >
              {totalGlobalDue > 0 ? (
                <Play className="w-4 h-4 fill-current" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              {totalGlobalDue > 0 && (
                <span
                  className="absolute -top-2 -right-2 min-w-[22px] h-5 px-1.5 rounded-full bg-white text-[10px] font-bold text-slate-900 flex items-center justify-center tabular-nums"
                  style={{
                    boxShadow:
                      '0 0 0 2px var(--bg-canvas), 0 2px 6px rgba(0, 0, 0, 0.22)',
                  }}
                >
                  {totalGlobalDue > 99 ? '99+' : totalGlobalDue}
                </span>
              )}
            </button>
          </div>
        ) : (
          <div className="pt-3.5 pb-3 px-3.5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={onHomeClick}
                className="flex items-center gap-2.5 min-w-0 rounded-xl pr-1.5 py-0.5 transition-opacity hover:opacity-90"
                title="Voltar para Biblioteca"
              >
                <span className="app-brand-mark">
                  <Layers className="w-4 h-4" />
                </span>
                <span className="app-brand-name truncate">Estudos</span>
              </button>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectTab('stats')}
                  className={`streak-chip h-8 pl-1 pr-2.5 ${isFlameLit ? 'is-lit' : ''}`}
                  title={streakTitle}
                >
                  <span className="streak-flame w-6 h-6">
                    <Flame
                      className={`w-3.5 h-3.5 ${
                        isFlameLit ? 'fill-current streak-flame-alive' : 'opacity-60'
                      }`}
                    />
                  </span>
                  <span className="tabular-nums text-[13.5px] font-semibold leading-none">
                    {displayStreak}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  className="app-icon-btn"
                  style={{ width: 32, height: 32 }}
                  title="Recolher barra lateral"
                >
                  <PanelLeftClose className="w-[16px] h-[16px]" />
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={totalGlobalDue === 0}
              onClick={onStartGlobalReview}
              className={`w-full h-10 pl-3.5 pr-2.5 rounded-xl text-[13px] font-semibold flex items-center justify-between gap-2 ${
                totalGlobalDue > 0 ? 'app-btn-primary' : 'app-btn-disabled'
              }`}
            >
              <span className="flex items-center gap-2">
                {totalGlobalDue > 0 ? (
                  <Play className="w-3.5 h-3.5 fill-current" />
                ) : (
                  <Check className="w-3.5 h-3.5" />
                )}
                {totalGlobalDue > 0 ? 'Estudar agora' : 'Tudo em dia'}
              </span>
              {totalGlobalDue > 0 && (
                <span className="app-cta-count">{totalGlobalDue}</span>
              )}
            </button>
          </div>
        )}

        {/* Navegação principal */}
        <nav className="px-3 space-y-0.5" aria-label="Seções">
          {!collapsed && (
            <div className="app-sidebar-label px-2.5 pt-1 pb-1.5">Menu</div>
          )}
          {navItems.map((item) => {
            const IconComp = item.Icon;
            const isActive =
              currentView === 'dashboard' &&
              mainTab === item.id &&
              (item.id !== 'home' || currentFolderId === null);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`app-nav-item ${isActive ? 'is-active' : ''} w-full h-9 flex items-center rounded-[10px] text-[13px] font-medium ${
                  collapsed ? 'justify-center' : 'justify-between px-2.5'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <span className="relative flex items-center gap-2.5 min-w-0">
                  <IconComp
                    className="app-nav-icon w-[16px] h-[16px] shrink-0 transition-colors"
                    strokeWidth={isActive ? 2.1 : 1.8}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                  {collapsed && item.badge !== null && (
                    <span
                      className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full"
                      style={{ backgroundColor: 'var(--accent-primary)' }}
                    />
                  )}
                </span>
                {!collapsed && item.badge !== null && (
                  <span className="app-chip app-chip-accent tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Coleções (árvore) */}
        {!collapsed ? (
          <div className="mt-5 flex-1 min-h-0 flex flex-col">
            <div className="px-5 pr-3.5 mb-1.5 flex items-center justify-between gap-2">
              <span className="app-sidebar-label">Coleções</span>
              {onCreateCollection && (
                <button
                  type="button"
                  onClick={() => onCreateCollection(null)}
                  className="app-icon-btn"
                  style={{ width: 26, height: 26, borderRadius: 8 }}
                  title="Criar nova coleção"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-3 pb-3">
              {rootFolders.length === 0 ? (
                onCreateCollection && (
                  <button
                    type="button"
                    onClick={() => onCreateCollection(null)}
                    className="mt-1 w-full py-4 px-3 rounded-xl border border-dashed text-xs font-medium t-muted app-row-hover flex flex-col items-center justify-center gap-1.5"
                    style={{ borderColor: 'var(--border-strong)' }}
                  >
                    <FolderPlus className="w-4 h-4" />
                    Criar primeira coleção
                  </button>
                )
              ) : (
                <div className="space-y-0.5">
                  {rootFolders.map((f) => {
                    const selected =
                      currentView === 'dashboard' &&
                      mainTab === 'home' &&
                      currentFolderId === f.id;
                    const childFolders = sortFolders(
                      folders.filter((sub) => sub.parentId === f.id)
                    );

                    return (
                      <div key={f.id}>
                        <div className="group/folder relative flex items-center">
                          <button
                            type="button"
                            onClick={() => onOpenFolder && onOpenFolder(f.id)}
                            className={`app-tree-item ${
                              selected ? 'is-active font-semibold' : 'font-medium'
                            } flex-1 min-w-0 h-8 flex items-center gap-2.5 pl-2.5 pr-9 rounded-lg text-[13px] text-left`}
                          >
                            <span className="w-4 h-4 flex items-center justify-center shrink-0">
                              {f.icon ? (
                                <EmojiIcon icon={f.icon} size="xs" className="shrink-0" />
                              ) : (
                                <FolderIcon className="w-3.5 h-3.5 shrink-0" />
                              )}
                            </span>
                            <TextWithFlags text={f.name} flagSize="xs" className="truncate" />
                          </button>

                          {onCreateCollection && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onCreateCollection(f.id);
                              }}
                              className="app-icon-btn absolute right-1 opacity-0 group-hover/folder:opacity-100 focus:opacity-100"
                              style={{ width: 24, height: 24, borderRadius: 7 }}
                              title={`Criar subcoleção em "${f.name}"`}
                            >
                              <FolderPlus className="w-3 h-3" />
                            </button>
                          )}
                        </div>

                        {childFolders.length > 0 && (
                          <div className="ml-[18px] pl-2 mt-0.5 mb-1 space-y-0.5 border-l app-tree-guide">
                            {childFolders.map((sub) => {
                              const subSelected =
                                currentView === 'dashboard' &&
                                mainTab === 'home' &&
                                currentFolderId === sub.id;
                              return (
                                <button
                                  key={sub.id}
                                  type="button"
                                  onClick={() =>
                                    onOpenFolder && onOpenFolder(sub.id)
                                  }
                                  className={`app-tree-item ${
                                    subSelected ? 'is-active font-semibold' : 'font-medium'
                                  } w-full h-7 flex items-center gap-2 px-2.5 rounded-md text-[12.5px] text-left`}
                                >
                                  <span className="w-3.5 h-3.5 flex items-center justify-center shrink-0">
                                    {sub.icon ? (
                                      <EmojiIcon icon={sub.icon} size="xs" className="shrink-0" />
                                    ) : (
                                      <FolderIcon className="w-3 h-3 shrink-0" />
                                    )}
                                  </span>
                                  <TextWithFlags text={sub.name} flagSize="xs" className="truncate" />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center pt-4">
            <div className="w-8 h-px app-divider-bg mb-3" />
            {onCreateCollection && (
              <button
                type="button"
                onClick={() => onCreateCollection(currentFolderId)}
                className="app-icon-btn"
                title="Nova Coleção"
              >
                <FolderPlus className="w-[17px] h-[17px]" />
              </button>
            )}
          </div>
        )}

        {/* Rodapé de ferramentas + Seletor de temas */}
        <div
          className={`mt-auto border-t app-divider ${
            collapsed ? 'px-2 py-3' : 'px-3 py-3 space-y-2'
          }`}
        >
          {canInstallPwa && onInstallPwa && !collapsed && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="w-full h-8 px-3 rounded-lg app-btn-soft border text-[12px] font-semibold t-accent-strong flex items-center justify-center gap-2 transition-all"
              title="Instalar Painel de Estudos como aplicativo"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Instalar App</span>
            </button>
          )}

          {!collapsed && onSelectAmbientTheme && (
            <div ref={desktopThemeRef} className="relative">
              <button
                type="button"
                onClick={() => setIsThemeMenuOpen((prev) => !prev)}
                className={`app-theme-row ${isThemeMenuOpen ? 'is-active' : ''}`}
                title={`Mudar tema (${currentThemeObj.label})`}
                aria-expanded={isThemeMenuOpen}
              >
                <span
                  className="app-theme-swatch"
                  style={{ background: currentThemeObj.swatch }}
                />
                <span className="min-w-0 flex-1 flex flex-col">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.08em] t-faint leading-none">
                    Tema
                  </span>
                  <span className="text-[12px] font-medium t-main truncate leading-tight mt-0.5">
                    {currentThemeObj.label}
                  </span>
                </span>
                <ChevronRight
                  className={`w-3.5 h-3.5 t-faint shrink-0 transition-transform duration-150 ${
                    isThemeMenuOpen ? '-rotate-90 t-accent-strong' : ''
                  }`}
                />
              </button>
              {renderThemePopover('absolute left-0 bottom-full mb-2.5 app-menu-up')}
            </div>
          )}

          <div
            className={
              collapsed
                ? 'flex flex-col items-center gap-1'
                : 'app-quick-actions pt-1.5 border-t app-divider'
            }
          >
            {canInstallPwa && onInstallPwa && collapsed && (
              <button
                type="button"
                onClick={onInstallPwa}
                className="app-icon-btn t-accent-strong"
                title="Instalar App"
              >
                <Download className="w-[17px] h-[17px]" />
              </button>
            )}
            {collapsed && onSelectAmbientTheme && (
              <div ref={desktopThemeRef} className="relative">
                {renderThemeTrigger()}
                {renderThemePopover('fixed left-[80px] bottom-3 app-menu-up')}
              </div>
            )}

            <button
              type="button"
              onClick={onOpenCustomStudy}
              className="app-icon-btn"
              style={collapsed ? undefined : { width: 34, height: 34 }}
              title="Estudo Personalizado / Simulado"
            >
              <SlidersHorizontal className="w-[16px] h-[16px]" />
            </button>

            {isImporting ? (
              <span
                className="app-icon-btn"
                style={{
                  ...(collapsed ? {} : { width: 34, height: 34 }),
                  color: '#34d399',
                }}
                title={importProgress || 'Importando...'}
              >
                <Loader2 className="w-[16px] h-[16px] animate-spin" />
              </span>
            ) : (
              <button
                type="button"
                onClick={onTriggerFileImport}
                className="app-icon-btn"
                style={collapsed ? undefined : { width: 34, height: 34 }}
                title={importProgress || 'Importar Anki (.apkg) ou CSV/TXT'}
              >
                <Upload className="w-[16px] h-[16px]" />
              </button>
            )}

            <button
              type="button"
              onClick={onOpenSettings}
              className="app-icon-btn"
              style={collapsed ? undefined : { width: 34, height: 34 }}
              title="Configurações e Backup"
            >
              <Settings className="w-[16px] h-[16px]" />
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              className="app-icon-btn"
              style={collapsed ? undefined : { width: 34, height: 34 }}
              title="Tela Cheia"
            >
              {isFullscreen ? (
                <Minimize className="w-[16px] h-[16px]" />
              ) : (
                <Maximize className="w-[16px] h-[16px]" />
              )}
            </button>

            {isGuestMode ? (
              onSignInGoogle && (
                <button
                  type="button"
                  onClick={onSignInGoogle}
                  className="app-icon-btn"
                  style={collapsed ? undefined : { width: 34, height: 34 }}
                  title="Sincronizar na nuvem com Google (opcional)"
                >
                  <Cloud className="w-[16px] h-[16px]" />
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={onLogout}
                className="app-icon-btn is-danger"
                style={collapsed ? undefined : { width: 34, height: 34 }}
                title="Desconectar sincronização Google"
              >
                <LogOut className="w-[16px] h-[16px]" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
