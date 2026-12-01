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
  ChevronRight,
} from 'lucide-react';
import type { Folder } from '../types';
import { AMBIENT_THEMES } from '../constants/themes';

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
  ];

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-[60] app-sidebar border-t flex justify-around items-center px-3 py-2 shadow-2xl">
      {tabs.map((tab) => {
        const IconComp = tab.Icon;
        const active = mainTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`flex flex-col items-center justify-center w-full py-1.5 rounded-xl gap-1 border transition-all ${
              active
                ? 'font-semibold glass-segment-active'
                : 'border-transparent text-slate-500 hover:text-slate-300'
            }`}
          >
            <IconComp className="w-5 h-5" />
            <span className="text-[10px] font-bold tracking-wide">
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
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
  onLogout,
  fileInputRef,
  backupInputRef,
  onUniversalImport,
  onRestoreBackup,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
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
  const isFlameLit = hasDoneToday || displayStreak > 0;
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
  ];

  const renderThemePopover = (positionClass: string) => {
    if (!isThemeMenuOpen || !onSelectAmbientTheme) return null;
    return (
      <div
        className={`${positionClass} w-[292px] vivid-card app-popover border rounded-2xl p-3 z-[95] animate-in fade-in zoom-in-95 duration-150`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="text-[13px] font-semibold text-slate-100">
            Aparência
          </span>
          <span
            className="text-[11px] font-bold"
            style={{ color: 'var(--accent-primary)' }}
          >
            {currentThemeObj.label}
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <div className="text-[11px] font-medium text-slate-500 mb-1.5 px-1">
              Escuros
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {darkThemes.map((theme) => {
                const active = theme.id === ambientTheme;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onSelectAmbientTheme(theme.id)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all ${
                      active
                        ? 'app-surface font-bold text-slate-100 shadow-sm'
                        : 'app-inset text-slate-300 hover:text-slate-100 opacity-85 hover:opacity-100'
                    }`}
                    style={
                      active
                        ? { borderColor: 'var(--accent-primary)' }
                        : undefined
                    }
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-white/20 shadow-inner"
                      style={{ background: theme.swatch }}
                    />
                    <span className="text-[11px] truncate flex-1">
                      {theme.label}
                    </span>
                    {active && (
                      <Check
                        className="w-3 h-3 shrink-0"
                        style={{ color: 'var(--accent-primary)' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="pt-2.5 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="text-[11px] font-medium text-slate-500 mb-1.5 px-1">
              Claros
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {lightThemes.map((theme) => {
                const active = theme.id === ambientTheme;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onSelectAmbientTheme(theme.id)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-left transition-all ${
                      active
                        ? 'app-surface font-bold text-slate-100 shadow-sm'
                        : 'app-inset text-slate-300 hover:text-slate-100 opacity-85 hover:opacity-100'
                    }`}
                    style={
                      active
                        ? { borderColor: 'var(--accent-primary)' }
                        : undefined
                    }
                  >
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-black/15 shadow-inner"
                      style={{ background: theme.swatch }}
                    />
                    <span className="text-[11px] truncate flex-1">
                      {theme.label}
                    </span>
                    {active && (
                      <Check
                        className="w-3 h-3 shrink-0"
                        style={{ color: 'var(--accent-primary)' }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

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

      {/* BARRA COMPACTA APENAS NO CELULAR */}
      <div className="md:hidden sticky top-0 z-40 w-full app-sidebar border-b px-4 py-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelectTab('stats')}
          className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-2 border transition-all active:scale-95 ${
            isFlameLit
              ? 'bg-gradient-to-r from-orange-500/20 via-amber-500/15 to-rose-500/15 text-amber-400 border-orange-500/35 shadow-[0_2px_12px_rgba(249,115,22,0.2)]'
              : 'app-inset text-slate-400'
          }`}
          title="Ver ofensiva e calendário"
        >
          <span className="w-6 h-6 rounded-lg bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white flex items-center justify-center shadow-sm">
            <Flame
              className={`w-3.5 h-3.5 fill-current ${
                isFlameLit ? 'streak-flame-alive' : ''
              }`}
            />
          </span>
          <span className="tabular-nums text-sm">{displayStreak}</span>
          <span className="text-[11px] font-bold opacity-90">
            {displayStreak === 1 ? 'dia' : 'dias'}
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          {onCreateCollection && (
            <button
              type="button"
              onClick={() => onCreateCollection(currentFolderId)}
              className="p-2 rounded-xl app-inset border text-slate-300"
              title="Nova Coleção"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
          )}

          <div ref={mobileThemeRef} className="relative">
            <button
              type="button"
              onClick={() => setIsThemeMenuOpen((prev) => !prev)}
              className="p-2 rounded-xl app-inset border text-slate-300 relative"
              title={`Tema: ${currentThemeObj.label}`}
            >
              <Palette className="w-4 h-4" />
              <span
                className="w-2 h-2 rounded-full absolute top-1.5 right-1.5 border border-black/20"
                style={{ backgroundColor: currentThemeObj.dotColor }}
              />
            </button>
            {renderThemePopover('absolute right-0 top-full mt-2')}
          </div>

          <button
            onClick={onOpenCustomStudy}
            className="p-2 rounded-xl app-inset border text-slate-300"
            title="Estudo Personalizado"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            onClick={onTriggerFileImport}
            className="p-2 rounded-xl app-inset border text-slate-300"
            title="Importar"
          >
            <Upload className="w-4 h-4" />
          </button>
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl app-inset border text-slate-300"
            title="Configurações"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* MENU LATERAL DESKTOP (LIMPO, SEM LOGO, COM OFENSIVA EM DESTAQUE) */}
      <aside
        className={`hidden md:flex flex-col shrink-0 sticky top-0 h-screen app-sidebar border-r z-40 select-none ${
          collapsed ? 'w-[76px]' : 'w-[254px]'
        }`}
      >
        {/* Topo: Botão Estudar + Recolher */}
        <div className="p-3.5 pb-2 flex items-center gap-2">
          {!collapsed && (
            <button
              type="button"
              disabled={totalGlobalDue === 0}
              onClick={onStartGlobalReview}
              className={`flex-grow py-2.5 px-3.5 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-2 transition-all ${
                totalGlobalDue > 0
                  ? 'app-btn-primary active:scale-[0.98]'
                  : 'app-inset text-slate-400 border cursor-not-allowed'
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>
                {totalGlobalDue > 0
                  ? `Estudar (${totalGlobalDue})`
                  : 'Tudo em dia'}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className={`p-2.5 rounded-lg app-ghost text-slate-400 hover:text-slate-100 transition-colors ${
              collapsed ? 'mx-auto' : 'shrink-0'
            }`}
            title={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* DESTAQUE DA OFENSIVA (FOGUINHO VISÍVEL E INTERATIVO) */}
        <div className="px-3 mb-2">
          <button
            type="button"
            onClick={() => onSelectTab('stats')}
            className={`w-full rounded-xl border transition-all text-left group active:scale-[0.99] app-surface ${
              collapsed
                ? 'p-2 flex flex-col items-center justify-center gap-1'
                : 'px-3 py-2.5 flex items-center justify-between gap-2.5'
            } ${
              isFlameLit
                ? 'hover:border-amber-500/35'
                : 'hover:border-slate-500/30'
            }`}
            title="Abrir Calendário e Ofensivas"
          >
            <div
              className={`flex items-center ${
                collapsed ? 'flex-col gap-1' : 'gap-3 min-w-0'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
                  isFlameLit
                    ? 'bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 text-white shadow-sm'
                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                }`}
              >
                <Flame
                  className={`w-5 h-5 fill-current ${
                    isFlameLit ? 'streak-flame-alive' : ''
                  }`}
                />
              </div>

              {collapsed ? (
                <span className="text-xs font-black tabular-nums text-amber-400 leading-none">
                  {displayStreak}
                </span>
              ) : (
                <div className="min-w-0">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-lg font-black tabular-nums text-slate-100 leading-none">
                      {displayStreak}
                    </span>
                    <span className="text-xs font-extrabold text-amber-400">
                      {displayStreak === 1 ? 'dia seguido' : 'dias seguidos'}
                    </span>
                  </div>
                  <p className="text-[10px] font-semibold text-slate-400 truncate mt-0.5">
                    {hasDoneToday
                      ? 'Ofensiva garantida hoje!'
                      : displayStreak > 0
                      ? 'Estude hoje p/ manter a chama'
                      : 'Revise hoje p/ acender a chama'}
                  </p>
                </div>
              )}
            </div>

            {!collapsed && (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
            )}
          </button>
        </div>

        {/* Navegação Principal */}
        <nav className="px-3 space-y-1">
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
                className={`w-full flex items-center ${
                  collapsed
                    ? 'justify-center px-0 py-3'
                    : 'justify-between px-3.5 py-2.5'
                } rounded-xl text-sm border transition-all ${
                  isActive
                    ? 'font-semibold glass-nav-active'
                    : 'border-transparent font-medium text-slate-400 hover:text-slate-100 app-row-hover'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <IconComp
                    className="w-4 h-4 shrink-0 transition-colors"
                    style={
                      isActive ? { color: 'var(--accent-primary)' } : undefined
                    }
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>
                {!collapsed && item.badge !== null && (
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Seção de Coleções na Barra Lateral (Sempre visível + botão rápido de Criar Nova Coleção) */}
        {!collapsed ? (
          <div className="mt-5 px-3 flex-grow overflow-y-auto custom-scrollbar flex flex-col">
            <div className="px-2 mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[12px] font-medium text-slate-500">
                Coleções
              </span>
              {onCreateCollection && (
                <button
                  type="button"
                  onClick={() => onCreateCollection(null)}
                  className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md text-[12px] font-medium app-ghost text-slate-500 hover:text-slate-100 transition-colors"
                  title="Criar nova coleção"
                >
                  <Plus className="w-3 h-3" /> Nova
                </button>
              )}
            </div>

            {rootFolders.length === 0 ? (
              onCreateCollection && (
                <button
                  type="button"
                  onClick={() => onCreateCollection(null)}
                  className="mt-1 w-full py-3 px-3 rounded-xl border border-dashed text-xs font-semibold text-slate-400 hover:text-slate-100 flex items-center justify-center gap-2 transition-colors"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <FolderPlus className="w-4 h-4" /> Criar primeira coleção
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
                      <div className="group/folder flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenFolder && onOpenFolder(f.id)}
                          className={`flex-1 min-w-0 flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors text-left ${
                            selected
                              ? 'app-row-active font-semibold text-slate-100'
                              : 'text-slate-400 hover:text-slate-100 font-medium app-row-hover'
                          }`}
                        >
                          {f.icon ? (
                            <span className="text-sm leading-none shrink-0">
                              {f.icon}
                            </span>
                          ) : (
                            <FolderIcon className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                          )}
                          <span className="truncate">{f.name}</span>
                        </button>

                        {onCreateCollection && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onCreateCollection(f.id);
                            }}
                            className="opacity-0 group-hover/folder:opacity-100 focus:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-slate-100 app-inset border transition-all shrink-0"
                            title={`Criar subcoleção em "${f.name}"`}
                          >
                            <FolderPlus className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      {childFolders.length > 0 && (
                        <div
                          className="ml-4 pl-2.5 mt-0.5 space-y-0.5 border-l"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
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
                                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[12px] transition-colors text-left ${
                                  subSelected
                                    ? 'app-row-active font-semibold text-slate-100'
                                    : 'text-slate-400 hover:text-slate-100 font-medium app-row-hover'
                                }`}
                              >
                                {sub.icon ? (
                                  <span className="text-xs leading-none shrink-0">
                                    {sub.icon}
                                  </span>
                                ) : (
                                  <FolderIcon className="w-3 h-3 shrink-0 text-slate-400" />
                                )}
                                <span className="truncate">{sub.name}</span>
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
        ) : (
          <div className="flex-grow flex flex-col items-center pt-4">
            {onCreateCollection && (
              <button
                type="button"
                onClick={() => onCreateCollection(currentFolderId)}
                className="p-2.5 rounded-lg app-ghost text-slate-400 hover:text-slate-100 transition-colors"
                title="Nova Coleção"
              >
                <FolderPlus className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {/* Rodapé discreto de ferramentas + Seletor de Temas Oculto por Padrão */}
        <div
          className="p-3 mt-auto border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div
            className={`flex ${
              collapsed
                ? 'flex-col items-center gap-1.5'
                : 'items-center justify-between gap-1'
            }`}
          >
            {/* Botão discreto e fácil de achar para abrir os Temas */}
            {onSelectAmbientTheme && (
              <div ref={desktopThemeRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsThemeMenuOpen((prev) => !prev)}
                  className={`p-2 rounded-lg border transition-all relative flex items-center gap-1.5 ${
                    isThemeMenuOpen
                      ? 'app-surface text-slate-100 shadow-sm'
                      : 'app-ghost text-slate-400 hover:text-slate-100'
                  }`}
                  style={
                    isThemeMenuOpen
                      ? { borderColor: 'var(--accent-primary)' }
                      : undefined
                  }
                  title={`Mudar tema (${currentThemeObj.label})`}
                >
                  <Palette className="w-4 h-4" />
                  <span
                    className="w-2 h-2 rounded-full border border-black/20"
                    style={{ backgroundColor: currentThemeObj.dotColor }}
                  />
                </button>
                {renderThemePopover(
                  collapsed
                    ? 'fixed left-[84px] bottom-3'
                    : 'absolute left-0 bottom-full mb-2.5'
                )}
              </div>
            )}

            <button
              onClick={onOpenCustomStudy}
              className="p-2 rounded-lg app-ghost text-slate-400 hover:text-slate-100 transition-colors"
              title="Estudo Personalizado / Simulado"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>

            {isImporting ? (
              <div className="p-2 rounded-lg text-emerald-400">
                <Loader2 className="w-4 h-4 animate-spin" />
              </div>
            ) : (
              <button
                onClick={onTriggerFileImport}
                className="p-2 rounded-lg app-ghost text-slate-400 hover:text-slate-100 transition-colors"
                title={importProgress || 'Importar Anki (.apkg) ou CSV/TXT'}
              >
                <Upload className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={onOpenSettings}
              className="p-2 rounded-lg app-ghost text-slate-400 hover:text-slate-100 transition-colors"
              title="Configurações e Backup"
            >
              <Settings className="w-4 h-4" />
            </button>

            {!collapsed && (
              <button
                onClick={onToggleFullscreen}
                className="p-2 rounded-lg app-ghost text-slate-400 hover:text-slate-100 transition-colors"
                title="Tela Cheia"
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4" />
                ) : (
                  <Maximize className="w-4 h-4" />
                )}
              </button>
            )}

            {isGuestMode ? (
              onSignInGoogle && (
                <button
                  onClick={onSignInGoogle}
                  className="p-2 rounded-lg app-ghost text-slate-400 hover:text-slate-100 transition-colors"
                  title="Sincronizar na nuvem com Google (opcional)"
                >
                  <Cloud className="w-4 h-4" />
                </button>
              )
            ) : (
              <button
                onClick={onLogout}
                className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors"
                title="Desconectar sincronização Google"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};
