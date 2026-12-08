import React, { useState, useMemo } from 'react';
import {
  Bookmark,
  BookOpen,
  Film,
  Sparkles,
  PlaySquare,
  Lightbulb,
  Plus,
  Search,
  X,
  Pencil,
  Trash2,
  ExternalLink,
  Check,
  SlidersHorizontal,
  Link as LinkIcon,
  FileText,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type {
  InterestCategory,
  InterestItem,
  InterestStatus,
} from '../../types';
import { GlassSelect } from '../ui/GlassSelect';

interface CategoryMeta {
  id: InterestCategory;
  label: string;
  Icon: LucideIcon;
}

const INTEREST_CATEGORIES: CategoryMeta[] = [
  { id: 'books', label: 'Livros', Icon: BookOpen },
  { id: 'movies_series', label: 'Filmes & Séries', Icon: Film },
  { id: 'animes', label: 'Animes', Icon: Sparkles },
  { id: 'videos_articles', label: 'Vídeos & Artigos', Icon: PlaySquare },
  { id: 'other', label: 'Outros', Icon: Lightbulb },
];

interface StatusMeta {
  id: InterestStatus;
  label: string;
  dotClass: string;
  rank: number;
}

const INTEREST_STATUSES: StatusMeta[] = [
  { id: 'want', label: 'Quero ver/ler', dotClass: 'dot-new', rank: 1 },
  { id: 'in_progress', label: 'Em andamento', dotClass: 'bg-amber-400', rank: 0 },
  { id: 'completed', label: 'Concluído', dotClass: 'dot-review', rank: 2 },
];

const CATEGORY_MAP = new Map<InterestCategory, CategoryMeta>(
  INTEREST_CATEGORIES.map((c) => [c.id, c])
);

const STATUS_MAP = new Map<InterestStatus, StatusMeta>(
  INTEREST_STATUSES.map((s) => [s.id, s])
);

const normalizeSafeUrl = (rawUrl?: string): string | null => {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^javascript:/i.test(trimmed) || /^data:/i.test(trimmed)) return null;
  return `https://${trimmed}`;
};

const formatUrlHost = (safeUrl: string): string => {
  try {
    const parsed = new URL(safeUrl);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return safeUrl;
  }
};

export interface InterestsViewProps {
  interests: InterestItem[];
  onAddInterest: (payload: {
    title: string;
    category: InterestCategory;
    status?: InterestStatus;
    notes?: string;
    url?: string;
  }) => void;
  onUpdateInterest: (item: InterestItem) => void;
  onDeleteInterest: (id: string) => void;
}

export const InterestsView: React.FC<InterestsViewProps> = ({
  interests,
  onAddInterest,
  onUpdateInterest,
  onDeleteInterest,
}) => {
  // Adição rápida
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<InterestCategory>('books');
  const [showQuickExtras, setShowQuickExtras] = useState(false);
  const [newNotes, setNewNotes] = useState('');
  const [newUrl, setNewUrl] = useState('');

  // Filtros e busca
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | InterestCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | InterestStatus>('all');

  // Edição inline
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<InterestCategory>('books');
  const [editStatus, setEditStatus] = useState<InterestStatus>('want');
  const [editNotes, setEditNotes] = useState('');
  const [editUrl, setEditUrl] = useState('');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) return;

    onAddInterest({
      title: trimmedTitle,
      category: newCategory,
      status: 'want',
      notes: newNotes.trim() || undefined,
      url: newUrl.trim() || undefined,
    });

    setNewTitle('');
    setNewNotes('');
    setNewUrl('');
    setShowQuickExtras(false);
  };

  const startEdit = (item: InterestItem) => {
    setEditingId(item.id);
    setEditTitle(item.title);
    setEditCategory(item.category);
    setEditStatus(item.status);
    setEditNotes(item.notes || '');
    setEditUrl(item.url || '');
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = (item: InterestItem, e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed) return;

    onUpdateInterest({
      ...item,
      title: trimmed,
      category: editCategory,
      status: editStatus,
      notes: editNotes.trim() || undefined,
      url: editUrl.trim() || undefined,
      updatedAt: Date.now(),
    });
    setEditingId(null);
  };

  const handleChangeStatus = (item: InterestItem, nextStatus: InterestStatus) => {
    if (item.status === nextStatus) return;
    onUpdateInterest({
      ...item,
      status: nextStatus,
      updatedAt: Date.now(),
    });
  };

  const counts = useMemo(() => {
    const byCategory: Record<InterestCategory, number> = {
      books: 0,
      movies_series: 0,
      animes: 0,
      videos_articles: 0,
      other: 0,
    };
    const byStatus: Record<InterestStatus, number> = {
      want: 0,
      in_progress: 0,
      completed: 0,
    };

    for (const item of interests) {
      if (byCategory[item.category] !== undefined) byCategory[item.category]++;
      if (byStatus[item.status] !== undefined) byStatus[item.status]++;
    }

    return { byCategory, byStatus };
  }, [interests]);

  const filteredInterests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return interests
      .filter((item) => {
        if (categoryFilter !== 'all' && item.category !== categoryFilter) {
          return false;
        }
        if (statusFilter !== 'all' && item.status !== statusFilter) {
          return false;
        }
        if (q) {
          const catLabel = CATEGORY_MAP.get(item.category)?.label || '';
          const haystack = `${item.title} ${item.notes || ''} ${item.url || ''} ${catLabel}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const rankA = STATUS_MAP.get(a.status)?.rank ?? 1;
        const rankB = STATUS_MAP.get(b.status)?.rank ?? 1;
        if (rankA !== rankB) return rankA - rankB;
        return (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0);
      });
  }, [interests, categoryFilter, statusFilter, searchQuery]);

  const hasActiveFilters =
    categoryFilter !== 'all' || statusFilter !== 'all' || searchQuery.trim() !== '';

  const categorySelectOptions = useMemo(
    () =>
      INTEREST_CATEGORIES.map((cat) => {
        const IconComp = cat.Icon;
        return {
          value: cat.id,
          label: cat.label,
          icon: <IconComp className="w-3.5 h-3.5 t-muted" />,
        };
      }),
    []
  );

  const statusSelectOptions = useMemo(
    () =>
      INTEREST_STATUSES.map((st) => ({
        value: st.id,
        label: st.label,
        icon: <span className={`w-2 h-2 rounded-full ${st.dotClass}`} />,
      })),
    []
  );

  const statusFilterOptions = useMemo(
    () => [
      { value: 'all', label: `Todos os status (${interests.length})` },
      ...INTEREST_STATUSES.map((st) => ({
        value: st.id,
        label: `${st.label} (${counts.byStatus[st.id]})`,
        icon: <span className={`w-2 h-2 rounded-full ${st.dotClass}`} />,
      })),
    ],
    [interests.length, counts.byStatus]
  );

  return (
    <div className="space-y-7 sm:space-y-8 animate-in fade-in duration-300">
      {/* ===================== CABEÇALHO DISCRETO (ALINHADO AO DASHBOARD) ===================== */}
      <div className="dash-head">
        <div className="min-w-0">
          <h1 className="text-[28px] sm:text-[32px] font-semibold t-main tracking-[-0.03em] leading-[1.1]">
            Interesses
          </h1>
          <p className="mt-1.5 text-[13px] font-medium t-muted tabular-nums">
            {interests.length > 0
              ? `${counts.byStatus.in_progress} em andamento · ${counts.byStatus.want} na fila · ${counts.byStatus.completed} ${
                  counts.byStatus.completed === 1 ? 'concluído' : 'concluídos'
                }`
              : 'Livros, filmes, séries, animes e referências'}
          </p>
        </div>

        {/* Busca + Filtro de Status */}
        <div className="dash-toolbar">
          <div className="dash-search relative">
            <Search className="w-4 h-4 t-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por termo ou título..."
              aria-label="Buscar interesses"
              className="app-input w-full h-10 rounded-xl pl-10 pr-9 text-[13px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-md flex items-center justify-center t-muted app-row-hover"
                title="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <GlassSelect
            value={statusFilter}
            onChange={(val) => setStatusFilter(val as 'all' | InterestStatus)}
            leadingIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
            title="Filtrar por status"
            menuMinWidth={210}
            align="right"
            className="h-10 dash-sort"
            options={statusFilterOptions}
          />
        </div>
      </div>

      {/* ===================== BARRA DE ADIÇÃO RÁPIDA LIMPA ===================== */}
      <form
        onSubmit={handleQuickAdd}
        className="vivid-card rounded-[16px] border p-2.5 sm:p-3"
      >
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Título do livro, filme ou item..."
            aria-label="Título do interesse"
            className="app-input-inset flex-1 min-w-0 h-10 px-3.5 rounded-xl text-[13.5px]"
          />

          <div className="flex items-center gap-2 shrink-0">
            <GlassSelect
              value={newCategory}
              onChange={(val) => setNewCategory(val as InterestCategory)}
              variant="inset"
              title="Categoria"
              menuMinWidth={185}
              className="h-10 flex-1 sm:flex-none sm:w-[178px]"
              options={categorySelectOptions}
            />

            <button
              type="button"
              onClick={() => setShowQuickExtras((prev) => !prev)}
              aria-expanded={showQuickExtras}
              className={`app-icon-btn shrink-0 ${showQuickExtras ? 'is-active' : ''}`}
              style={{ width: 40, height: 40, borderRadius: 12 }}
              title="Adicionar nota ou link"
            >
              <FileText className="w-4 h-4" />
            </button>

            <button
              type="submit"
              disabled={!newTitle.trim()}
              className={`h-10 px-4 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 ${
                newTitle.trim() ? 'app-btn-primary' : 'app-btn-disabled'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>

        {showQuickExtras && (
          <div className="mt-2.5 pt-2.5 border-t app-divider grid grid-cols-1 md:grid-cols-2 gap-2 animate-in fade-in duration-150">
            <div className="relative">
              <FileText className="w-3.5 h-3.5 t-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Adicione uma nota, motivo ou comentário..."
                aria-label="Nota ou comentário"
                className="app-input-inset w-full h-9 pl-8 pr-3 rounded-xl text-[13px]"
              />
            </div>
            <div className="relative">
              <LinkIcon className="w-3.5 h-3.5 t-faint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="Cole o link de referência..."
                aria-label="Link de referência"
                className="app-input-inset w-full h-9 pl-8 pr-3 rounded-xl text-[13px]"
              />
            </div>
          </div>
        )}
      </form>

      {/* ===================== FILTROS COMPACTOS + LISTA ===================== */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex flex-wrap items-center gap-1"
            role="tablist"
            aria-label="Filtrar por categoria"
          >
            <button
              type="button"
              role="tab"
              aria-selected={categoryFilter === 'all'}
              onClick={() => setCategoryFilter('all')}
              className={`h-8 px-2.5 rounded-lg text-xs font-medium border transition-all ${
                categoryFilter === 'all'
                  ? 'glass-segment-active font-semibold'
                  : 'border-transparent t-muted app-row-hover'
              }`}
            >
              Todas
            </button>

            {INTEREST_CATEGORIES.map((cat) => {
              const IconComp = cat.Icon;
              const active = categoryFilter === cat.id;
              const count = counts.byCategory[cat.id];
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryFilter(active ? 'all' : cat.id)}
                  className={`h-8 px-2.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 transition-all tabular-nums ${
                    active
                      ? 'glass-segment-active font-semibold'
                      : 'border-transparent t-muted app-row-hover'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5 shrink-0 opacity-75" />
                  <span>{cat.label}</span>
                  {count > 0 && <span className="t-faint text-[11px]">{count}</span>}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
                className="text-xs font-medium t-muted app-ghost px-2 py-1 rounded-lg"
              >
                Limpar filtros
              </button>
            )}
            <span className="app-chip tabular-nums">
              {filteredInterests.length !== interests.length
                ? `${filteredInterests.length} de ${interests.length}`
                : interests.length}
            </span>
          </div>
        </div>

        {filteredInterests.length > 0 ? (
          <div className="space-y-2.5">
            {filteredInterests.map((item) => {
              const catMeta = CATEGORY_MAP.get(item.category) || INTEREST_CATEGORIES[4];
              const CatIcon = catMeta.Icon;
              const statusMeta = STATUS_MAP.get(item.status) || INTEREST_STATUSES[0];
              const safeUrl = normalizeSafeUrl(item.url);
              const isEditing = editingId === item.id;
              const isCompleted = item.status === 'completed';

              if (isEditing) {
                return (
                  <form
                    key={item.id}
                    onSubmit={(e) => saveEdit(item, e)}
                    className="vivid-card rounded-[16px] border p-4 space-y-3 animate-in fade-in duration-150"
                    style={{ borderColor: 'var(--accent-border)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="app-eyebrow">Editar item</span>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="app-icon-btn"
                        style={{ width: 28, height: 28, borderRadius: 8 }}
                        title="Cancelar edição"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                      <input
                        type="text"
                        autoFocus
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Título do livro, filme ou item..."
                        aria-label="Título do interesse"
                        className="app-input-inset md:col-span-6 h-10 px-3.5 rounded-xl text-[13.5px] font-medium"
                      />
                      <GlassSelect
                        value={editCategory}
                        onChange={(val) => setEditCategory(val as InterestCategory)}
                        variant="inset"
                        className="md:col-span-3 h-10"
                        menuMinWidth={185}
                        options={categorySelectOptions}
                      />
                      <GlassSelect
                        value={editStatus}
                        onChange={(val) => setEditStatus(val as InterestStatus)}
                        variant="inset"
                        className="md:col-span-3 h-10"
                        menuMinWidth={175}
                        align="right"
                        options={statusSelectOptions}
                      />
                    </div>

                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        placeholder="Cole o link de referência..."
                        aria-label="Link de referência"
                        className="app-input-inset w-full h-9 px-3 rounded-xl text-[13px]"
                      />
                      <textarea
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Adicione uma nota, motivo ou comentário..."
                        aria-label="Nota ou comentário"
                        rows={3}
                        className="app-input-inset w-full p-3 rounded-xl text-[13px] resize-none custom-scrollbar"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="app-btn-secondary h-9 px-3.5 rounded-xl text-xs font-medium"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={!editTitle.trim()}
                        className={`h-9 px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                          editTitle.trim() ? 'app-btn-primary' : 'app-btn-disabled'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" /> Salvar
                      </button>
                    </div>
                  </form>
                );
              }

              return (
                <div
                  key={item.id}
                  className={`vivid-card vivid-card-hover rounded-[16px] border px-4 py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3 group transition-colors ${
                    isCompleted ? 'opacity-70' : ''
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <h3
                      className={`text-[14.5px] font-semibold leading-snug break-words ${
                        isCompleted ? 't-muted line-through' : 't-main'
                      }`}
                    >
                      {item.title}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] t-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <CatIcon className="w-3.5 h-3.5 t-faint shrink-0" />
                        <span>{catMeta.label}</span>
                      </span>

                      {safeUrl && (
                        <>
                          <span className="t-faint">·</span>
                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 t-accent hover:underline max-w-[240px]"
                            title={safeUrl}
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{formatUrlHost(safeUrl)}</span>
                          </a>
                        </>
                      )}
                    </div>

                    {item.notes && (
                      <p className="mt-2 text-[13px] t-sec leading-relaxed whitespace-pre-line break-words">
                        {item.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-2.5 sm:pt-0 border-t sm:border-t-0 app-divider">
                    <GlassSelect
                      value={item.status}
                      onChange={(val) =>
                        handleChangeStatus(item, val as InterestStatus)
                      }
                      variant="inset"
                      size="sm"
                      align="right"
                      menuMinWidth={172}
                      className="min-w-[146px]"
                      title={`Status: ${statusMeta.label}`}
                      options={statusSelectOptions}
                    />

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        className="app-icon-btn opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                        style={{ width: 32, height: 32, borderRadius: 9 }}
                        title="Editar"
                        aria-label={`Editar ${item.title}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteInterest(item.id)}
                        className="app-icon-btn is-danger opacity-100 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100"
                        style={{ width: 32, height: 32, borderRadius: 9 }}
                        title="Excluir"
                        aria-label={`Excluir ${item.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="vivid-card border rounded-[18px] px-6 py-12 text-center flex flex-col items-center gap-2">
            <div className="w-11 h-11 rounded-2xl app-inset border flex items-center justify-center">
              {hasActiveFilters ? (
                <Search className="w-5 h-5 t-faint" />
              ) : (
                <Bookmark className="w-5 h-5 t-faint" />
              )}
            </div>
            <p className="text-[14px] font-semibold t-main">
              {hasActiveFilters
                ? 'Nenhum interesse corresponde aos filtros.'
                : 'Sua lista de interesses está vazia.'}
            </p>
            <p className="text-xs t-muted max-w-sm">
              {hasActiveFilters
                ? 'Ajuste a busca ou limpe os filtros para ver todos os itens.'
                : 'Use o campo acima para salvar livros, filmes, séries, animes ou referências.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                  setStatusFilter('all');
                }}
                className="app-btn-soft mt-1 h-8 px-3 rounded-lg text-xs font-semibold"
              >
                Limpar filtros
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
