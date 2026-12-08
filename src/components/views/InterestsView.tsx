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
  Clock,
  Circle,
  CheckCircle2,
  Link as LinkIcon,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type {
  InterestCategory,
  InterestItem,
  InterestStatus,
} from '../../types';

interface CategoryMeta {
  id: InterestCategory;
  label: string;
  shortLabel: string;
  Icon: LucideIcon;
  badgeClass: string;
}

const INTEREST_CATEGORIES: CategoryMeta[] = [
  {
    id: 'books',
    label: 'Livros',
    shortLabel: 'Livros',
    Icon: BookOpen,
    badgeClass: 'bg-sky-500/12 text-sky-400 border-sky-500/25',
  },
  {
    id: 'movies_series',
    label: 'Filmes & Séries',
    shortLabel: 'Filmes & Séries',
    Icon: Film,
    badgeClass: 'bg-violet-500/12 text-violet-400 border-violet-500/25',
  },
  {
    id: 'animes',
    label: 'Animes',
    shortLabel: 'Animes',
    Icon: Sparkles,
    badgeClass: 'bg-rose-500/12 text-rose-400 border-rose-500/25',
  },
  {
    id: 'videos_articles',
    label: 'Vídeos & Artigos',
    shortLabel: 'Vídeos & Artigos',
    Icon: PlaySquare,
    badgeClass: 'bg-amber-500/12 text-amber-400 border-amber-500/25',
  },
  {
    id: 'other',
    label: 'Outros',
    shortLabel: 'Outros',
    Icon: Lightbulb,
    badgeClass: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/25',
  },
];

interface StatusMeta {
  id: InterestStatus;
  label: string;
  Icon: LucideIcon;
  activeClass: string;
  rank: number;
}

const INTEREST_STATUSES: StatusMeta[] = [
  {
    id: 'want',
    label: 'Quero ver/ler',
    Icon: Circle,
    activeClass: 'bg-sky-500/15 text-sky-400 border-sky-500/35',
    rank: 1,
  },
  {
    id: 'in_progress',
    label: 'Em andamento',
    Icon: Clock,
    activeClass: 'bg-amber-500/15 text-amber-400 border-amber-500/35',
    rank: 0,
  },
  {
    id: 'completed',
    label: 'Concluído',
    Icon: CheckCircle2,
    activeClass: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/35',
    rank: 2,
  },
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
  // Quick-add form
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<InterestCategory>('books');
  const [showQuickExtras, setShowQuickExtras] = useState(false);
  const [newNotes, setNewNotes] = useState('');
  const [newUrl, setNewUrl] = useState('');

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | InterestCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | InterestStatus>('all');

  // Inline editing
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

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Cabeçalho minimalista */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="app-eyebrow inline-flex items-center gap-1.5 mb-1.5">
            <Bookmark className="w-3.5 h-3.5 t-accent-strong" /> Lista pessoal
          </span>
          <h1 className="text-[24px] sm:text-[28px] font-semibold t-main tracking-[-0.025em] leading-tight">
            Interesses
          </h1>
          <p className="text-[13px] t-muted mt-1">
            Livros, filmes, séries, animes, vídeos e ideias salvos na sua conta.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="app-chip tabular-nums">
            {counts.byStatus.in_progress} em andamento
          </span>
          <span className="app-chip app-chip-accent tabular-nums">
            {counts.byStatus.want} na fila
          </span>
          <span className="app-chip chip-review tabular-nums">
            {counts.byStatus.completed}{' '}
            {counts.byStatus.completed === 1 ? 'concluído' : 'concluídos'}
          </span>
        </div>
      </div>

      {/* Adição rápida no topo */}
      <form
        onSubmit={handleQuickAdd}
        className="vivid-card app-card-sheen rounded-[20px] border p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Adicionar título (ex.: Duna, Shōgun, artigo sobre memória...)"
            aria-label="Título do interesse"
            className="app-input-inset flex-grow h-11 px-3.5 rounded-xl text-[13.5px]"
          />
          <button
            type="submit"
            disabled={!newTitle.trim()}
            className={`h-11 px-5 rounded-xl text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 ${
              newTitle.trim() ? 'app-btn-primary' : 'app-btn-disabled'
            }`}
          >
            <Plus className="w-4 h-4" /> Adicionar
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="radiogroup"
            aria-label="Categoria do novo item"
          >
            {INTEREST_CATEGORIES.map((cat) => {
              const IconComp = cat.Icon;
              const active = newCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setNewCategory(cat.id)}
                  aria-pressed={active}
                  className={`h-8 px-2.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-all ${
                    active ? 'glass-segment-active' : 'app-btn-soft'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5 shrink-0" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowQuickExtras((prev) => !prev)}
            className="h-8 px-2.5 rounded-lg text-xs font-medium t-muted app-row-hover inline-flex items-center gap-1"
          >
            <span>Notas ou link</span>
            {showQuickExtras ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {showQuickExtras && (
          <div className="pt-3 border-t app-divider grid grid-cols-1 md:grid-cols-2 gap-2.5 animate-in fade-in duration-150">
            <div className="relative">
              <LinkIcon className="w-3.5 h-3.5 t-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="Link opcional (https://...)"
                aria-label="Link opcional"
                className="app-input-inset w-full h-9 pl-8 pr-3 rounded-xl text-xs"
              />
            </div>
            <div className="relative">
              <FileText className="w-3.5 h-3.5 t-muted absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Observação rápida (opcional)..."
                aria-label="Observação opcional"
                className="app-input-inset w-full h-9 pl-8 pr-3 rounded-xl text-xs"
              />
            </div>
          </div>
        )}
      </form>

      {/* Filtros e busca rápida */}
      <div className="vivid-card app-card-sheen rounded-[18px] border p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row gap-2.5">
          <div className="relative flex-grow">
            <Search className="w-4 h-4 t-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por título, nota ou link..."
              aria-label="Buscar interesses"
              className="app-input-inset w-full h-10 pl-10 pr-9 rounded-xl text-[13px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-md flex items-center justify-center t-muted app-row-hover"
                title="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl glass-segment overflow-x-auto">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`h-8 px-2.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all ${
                statusFilter === 'all'
                  ? 'glass-segment-active'
                  : 't-muted app-row-hover border border-transparent'
              }`}
            >
              Todos ({interests.length})
            </button>
            {INTEREST_STATUSES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`h-8 px-2.5 rounded-[8px] text-xs font-semibold whitespace-nowrap transition-all tabular-nums ${
                  statusFilter === st.id
                    ? 'glass-segment-active'
                    : 't-muted app-row-hover border border-transparent'
                }`}
              >
                {st.label} ({counts.byStatus[st.id]})
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`h-7 px-2.5 rounded-lg text-xs font-semibold border transition-all ${
              categoryFilter === 'all' ? 'glass-segment-active' : 'app-btn-soft'
            }`}
          >
            Todas categorias
          </button>
          {INTEREST_CATEGORIES.map((cat) => {
            const IconComp = cat.Icon;
            const active = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setCategoryFilter(active ? 'all' : cat.id)
                }
                className={`h-7 px-2.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-all tabular-nums ${
                  active ? 'glass-segment-active' : 'app-btn-soft'
                }`}
              >
                <IconComp className="w-3 h-3 shrink-0" />
                <span>{cat.label}</span>
                <span className="opacity-65">{counts.byCategory[cat.id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lista de interesses */}
      {filteredInterests.length > 0 ? (
        <div className="space-y-2.5">
          {filteredInterests.map((item) => {
            const catMeta = CATEGORY_MAP.get(item.category) || INTEREST_CATEGORIES[4];
            const CatIcon = catMeta.Icon;
            const safeUrl = normalizeSafeUrl(item.url);
            const isEditing = editingId === item.id;
            const isCompleted = item.status === 'completed';

            if (isEditing) {
              return (
                <form
                  key={item.id}
                  onSubmit={(e) => saveEdit(item, e)}
                  className="vivid-card app-card-sheen rounded-[18px] border p-4 space-y-3 animate-in fade-in duration-150"
                  style={{ borderColor: 'var(--accent-border)' }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="app-eyebrow">Editando item</span>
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

                  <input
                    type="text"
                    autoFocus
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    placeholder="Título..."
                    className="app-input-inset w-full h-10 px-3 rounded-xl text-[13.5px] font-medium"
                  />

                  <div className="flex flex-wrap items-center gap-1.5">
                    {INTEREST_CATEGORIES.map((cat) => {
                      const IconComp = cat.Icon;
                      const active = editCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setEditCategory(cat.id)}
                          className={`h-7 px-2.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-all ${
                            active ? 'glass-segment-active' : 'app-btn-soft'
                          }`}
                        >
                          <IconComp className="w-3 h-3" />
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {INTEREST_STATUSES.map((st) => {
                      const StIcon = st.Icon;
                      const active = editStatus === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setEditStatus(st.id)}
                          className={`h-7 px-2.5 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-all ${
                            active ? st.activeClass : 'app-btn-soft'
                          }`}
                        >
                          <StIcon className="w-3 h-3" />
                          {st.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5">
                    <input
                      type="text"
                      value={editUrl}
                      onChange={(e) => setEditUrl(e.target.value)}
                      placeholder="Link (https://...)"
                      className="app-input-inset w-full h-9 px-3 rounded-xl text-xs"
                    />
                    <textarea
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Notas, episódios, página atual ou observações..."
                      rows={3}
                      className="app-input-inset w-full p-3 rounded-xl text-xs resize-none custom-scrollbar"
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
                className={`vivid-card vivid-card-hover app-card-sheen rounded-[18px] border p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 group transition-all ${
                  isCompleted ? 'opacity-75' : ''
                }`}
              >
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 h-5 px-2 rounded-md border text-[10.5px] font-semibold ${catMeta.badgeClass}`}
                    >
                      <CatIcon className="w-3 h-3 shrink-0" />
                      {catMeta.label}
                    </span>

                    {safeUrl && (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="app-chip app-chip-accent inline-flex items-center gap-1 hover:opacity-90 transition-opacity max-w-[220px]"
                        title={safeUrl}
                      >
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{formatUrlHost(safeUrl)}</span>
                      </a>
                    )}
                  </div>

                  <h3
                    className={`text-[15px] font-semibold leading-snug break-words ${
                      isCompleted ? 't-muted line-through' : 't-main'
                    }`}
                  >
                    {item.title}
                  </h3>

                  {item.notes && (
                    <p className="text-[13px] t-sec leading-relaxed whitespace-pre-line break-words">
                      {item.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 app-divider">
                  <div
                    className="inline-flex items-center gap-1 p-0.5 rounded-xl glass-segment"
                    role="group"
                    aria-label={`Status de ${item.title}`}
                  >
                    {INTEREST_STATUSES.map((st) => {
                      const StIcon = st.Icon;
                      const active = item.status === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => handleChangeStatus(item, st.id)}
                          aria-pressed={active}
                          className={`h-7 px-2 rounded-[8px] text-[11px] font-semibold inline-flex items-center gap-1 transition-all whitespace-nowrap border ${
                            active
                              ? st.activeClass
                              : 'border-transparent t-muted app-row-hover'
                          }`}
                          title={`Marcar como "${st.label}"`}
                        >
                          <StIcon className="w-3 h-3 shrink-0" />
                          <span className="hidden lg:inline">{st.label}</span>
                          <span className="lg:hidden">
                            {st.id === 'want'
                              ? 'Quero'
                              : st.id === 'in_progress'
                              ? 'Vendo'
                              : 'Feito'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="app-icon-btn"
                      style={{ width: 30, height: 30, borderRadius: 8 }}
                      title="Editar notas, link ou categoria"
                      aria-label={`Editar ${item.title}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteInterest(item.id)}
                      className="app-icon-btn is-danger"
                      style={{ width: 30, height: 30, borderRadius: 8 }}
                      title="Excluir item"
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
        <div className="vivid-card app-card-sheen border rounded-[20px] px-6 py-12 text-center flex flex-col items-center gap-2.5">
          <div className="w-11 h-11 rounded-2xl app-inset border flex items-center justify-center">
            {hasActiveFilters ? (
              <Search className="w-5 h-5 t-faint" />
            ) : (
              <Bookmark className="w-5 h-5 t-faint" />
            )}
          </div>
          <p className="text-sm font-semibold t-main">
            {hasActiveFilters
              ? 'Nenhum interesse corresponde aos filtros.'
              : 'Sua lista de interesses está vazia.'}
          </p>
          <p className="text-xs t-muted max-w-sm">
            {hasActiveFilters
              ? 'Ajuste a busca ou limpe os filtros para ver todos os itens.'
              : 'Adicione acima um livro, filme, série, anime, vídeo ou ideia que queira acompanhar.'}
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
    </div>
  );
};
