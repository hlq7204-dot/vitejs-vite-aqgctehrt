import React, { useState, useMemo } from 'react';
import {
  CalendarDays,
  CheckSquare,
  Square,
  Bell,
  GraduationCap,
  Clock,
  Play,
  AlertCircle,
  ArrowRight,
  Repeat,
  Layers,
  Plus,
  X,
  Check,
  Flame,
} from 'lucide-react';
import type {
  CalendarEventItem,
  CalendarEventType,
  CalendarRecurrence,
  EventPriority,
  Deck,
  Folder,
} from '../types';
import { checkCardDue } from '../utils/fsrs';
import { getTodayStr } from '../utils/helpers';
import { GlassSelect } from './ui/GlassSelect';

interface TodayDisplayItem extends CalendarEventItem {
  originDate: string;
  isCompletedToday: boolean;
}

const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const formatRecurrenceLabel = (item: CalendarEventItem): string => {
  if (!item.recurrence || item.recurrence === 'none') return '';
  if (item.recurrence === 'daily') return 'Diário';
  if (item.recurrence === 'weekdays') return 'Seg–Sex';
  if (item.recurrence === 'weekly') return 'Semanal';
  if (item.recurrence === 'custom_days') {
    const days = [...(item.recurrenceDays || [])].sort((a, b) => a - b);
    if (days.length === 0) return 'Dias específicos';
    if (days.length === 7) return 'Todos os dias';
    return days.map((d) => WEEKDAY_SHORT[d]).join(', ');
  }
  return '';
};

const matchesRecurrenceOnDate = (
  originDateStr: string,
  targetDateStr: string,
  recurrence?: CalendarRecurrence,
  recurrenceDays?: number[]
): boolean => {
  if (!recurrence || recurrence === 'none') return false;
  if (targetDateStr <= originDateStr) return false;

  const targetDate = new Date(targetDateStr + 'T12:00:00');
  const targetDow = targetDate.getDay();

  if (recurrence === 'daily') return true;
  if (recurrence === 'weekdays') return targetDow >= 1 && targetDow <= 5;
  if (recurrence === 'weekly') {
    const originDate = new Date(originDateStr + 'T12:00:00');
    return targetDow === originDate.getDay();
  }
  if (recurrence === 'custom_days') {
    return Array.isArray(recurrenceDays) && recurrenceDays.includes(targetDow);
  }
  return false;
};

interface TodayAgendaWidgetProps {
  calendarEvents?: Record<string, CalendarEventItem[]>;
  onUpdateCalendarEvents?: (newEvents: Record<string, CalendarEventItem[]>) => void;
  validDecks: Deck[];
  folders: Folder[];
  getDecksInFolder: (folderId: string | null) => Deck[];
  startReview: (
    deckId: string | null,
    forceAll?: boolean,
    folderId?: string | null
  ) => void;
  onOpenCalendarTab: () => void;
}

export const TodayAgendaWidget: React.FC<TodayAgendaWidgetProps> = ({
  calendarEvents = {},
  onUpdateCalendarEvents,
  validDecks,
  folders,
  getDecksInFolder,
  startReview,
  onOpenCalendarTab,
}) => {
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickType, setQuickType] = useState<CalendarEventType>('task');
  const [quickPriority, setQuickPriority] = useState<EventPriority>('normal');
  const [quickTime, setQuickTime] = useState('');
  const [quickLink, setQuickLink] = useState('');

  const todayStr = getTodayStr();
  const eventsMap =
    calendarEvents &&
    typeof calendarEvents === 'object' &&
    !Array.isArray(calendarEvents)
      ? calendarEvents
      : {};

  const activeDecksList = useMemo(
    () => validDecks.filter((d) => !d.isIgnored),
    [validDecks]
  );

  const todayItems = useMemo(() => {
    const list: TodayDisplayItem[] = [];

    const rawDirect = Array.isArray(eventsMap[todayStr])
      ? eventsMap[todayStr]
      : [];
    rawDirect.forEach((item) => {
      if ((item.excludedDates || []).includes(todayStr)) return;
      const isRec = item.recurrence && item.recurrence !== 'none';
      const isCompletedToday = isRec
        ? (item.completedDates || []).includes(todayStr) || !!item.completed
        : !!item.completed;
      list.push({
        ...item,
        originDate: todayStr,
        isCompletedToday,
      });
    });

    Object.entries(eventsMap).forEach(([originDate, items]) => {
      if (originDate >= todayStr || !Array.isArray(items)) return;
      items.forEach((item) => {
        if ((item.excludedDates || []).includes(todayStr)) return;
        if (
          matchesRecurrenceOnDate(
            originDate,
            todayStr,
            item.recurrence,
            item.recurrenceDays
          )
        ) {
          list.push({
            ...item,
            originDate,
            isCompletedToday: (item.completedDates || []).includes(todayStr),
          });
        }
      });
    });

    return list.sort((a, b) =>
      (a.time || '99:99').localeCompare(b.time || '99:99')
    );
  }, [eventsMap, todayStr]);

  const overdueCount = useMemo(() => {
    let count = 0;
    Object.entries(eventsMap).forEach(([dateStr, items]) => {
      if (dateStr >= todayStr || !Array.isArray(items)) return;
      items.forEach((item) => {
        const isOneOff = !item.recurrence || item.recurrence === 'none';
        if (item.type === 'task' && !item.completed && isOneOff) {
          count++;
        }
      });
    });
    return count;
  }, [eventsMap, todayStr]);

  const nextExamInfo = useMemo(() => {
    const futureDates = Object.keys(eventsMap)
      .filter((d) => d >= todayStr)
      .sort();

    for (const dateStr of futureDates) {
      const items = Array.isArray(eventsMap[dateStr]) ? eventsMap[dateStr] : [];
      const exam = items.find(
        (i) => i.type === 'exam' && !(i.excludedDates || []).includes(dateStr)
      );
      if (exam) {
        const todayNoon = new Date(todayStr + 'T12:00:00');
        const examNoon = new Date(dateStr + 'T12:00:00');
        const daysLeft = Math.round(
          (examNoon.getTime() - todayNoon.getTime()) / 86400000
        );

        let newCardsCount = 0;
        if (exam.deckId) {
          const deck = validDecks.find((d) => d.id === exam.deckId);
          if (deck) {
            newCardsCount = (deck.cards || []).filter(
              (c) => !c.isSuspended && (c.state === 0 || !c.reviews)
            ).length;
          }
        } else if (exam.folderId) {
          const fDecks = getDecksInFolder(exam.folderId).filter(
            (d) => !d.isIgnored
          );
          newCardsCount = fDecks
            .flatMap((d) => d.cards || [])
            .filter(
              (c) => !c.isSuspended && (c.state === 0 || !c.reviews)
            ).length;
        }

        const newPerDay =
          daysLeft > 0 && newCardsCount > 0
            ? Math.ceil(newCardsCount / daysLeft)
            : 0;

        return { dateStr, exam, daysLeft, newCardsCount, newPerDay };
      }
    }
    return null;
  }, [eventsMap, todayStr, validDecks, getDecksInFolder]);

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || !onUpdateCalendarEvents) return;

    const currentTodayItems = Array.isArray(eventsMap[todayStr])
      ? [...eventsMap[todayStr]]
      : [];

    const linkedDeckId = quickLink.startsWith('deck:')
      ? quickLink.slice(5)
      : undefined;
    const linkedFolderId = quickLink.startsWith('folder:')
      ? quickLink.slice(7)
      : undefined;

    const newItem: CalendarEventItem = {
      id: `ev-${Date.now()}`,
      title: quickTitle.trim(),
      type: quickType,
      priority: quickPriority,
      completed: false,
      recurrence: 'none',
    };

    if (quickTime.trim()) newItem.time = quickTime.trim();
    if (linkedDeckId) newItem.deckId = linkedDeckId;
    if (linkedFolderId) newItem.folderId = linkedFolderId;

    onUpdateCalendarEvents({
      ...eventsMap,
      [todayStr]: [...currentTodayItems, newItem],
    });

    setQuickTitle('');
    setQuickTime('');
    setQuickLink('');
    setQuickPriority('normal');
    setIsQuickAddOpen(false);
  };

  const handleToggleTodayTask = (targetItem: TodayDisplayItem) => {
    if (!onUpdateCalendarEvents) return;
    const originDate = targetItem.originDate;
    const originItems = Array.isArray(eventsMap[originDate])
      ? eventsMap[originDate]
      : [];
    const isRec = targetItem.recurrence && targetItem.recurrence !== 'none';

    const updated = originItems.map((item) => {
      if (item.id !== targetItem.id) return item;
      if (isRec) {
        const prevDates = new Set(item.completedDates || []);
        if (prevDates.has(todayStr)) prevDates.delete(todayStr);
        else prevDates.add(todayStr);
        return {
          ...item,
          completedDates: Array.from(prevDates),
          completed:
            originDate === todayStr
              ? prevDates.has(todayStr)
              : item.completed,
        };
      }
      return { ...item, completed: !item.completed };
    });

    onUpdateCalendarEvents({ ...eventsMap, [originDate]: updated });
  };

  const resolveLinkedStudyTarget = (item: CalendarEventItem) => {
    if (item.deckId) {
      const deck = validDecks.find((d) => d.id === item.deckId);
      if (!deck) return null;
      const dueCount = (deck.cards || []).filter((c) => checkCardDue(c)).length;
      return {
        kind: 'deck' as const,
        id: deck.id,
        name: deck.name,
        dueCount,
      };
    }
    if (item.folderId) {
      const folder = folders.find((f) => f.id === item.folderId);
      if (!folder) return null;
      const fDecks = getDecksInFolder(folder.id).filter((d) => !d.isIgnored);
      const dueCount = fDecks
        .flatMap((d) => d.cards || [])
        .filter((c) => checkCardDue(c)).length;
      return {
        kind: 'folder' as const,
        id: folder.id,
        name: folder.name,
        dueCount,
      };
    }
    return null;
  };

  const todayTasks = todayItems.filter((i) => i.type === 'task');
  const completedTasksCount = todayTasks.filter((i) => i.isCompletedToday).length;
  const taskProgressPct =
    todayTasks.length > 0
      ? Math.round((completedTasksCount / todayTasks.length) * 100)
      : 0;

  return (
    <div className="vivid-card app-card-sheen rounded-[20px] p-4 sm:p-5 border flex flex-col gap-3.5 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="app-icon-badge w-8 h-8 rounded-xl">
            <CalendarDays className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="dash-section-title text-[15px]">
                Agenda & Foco de Hoje
              </h3>
              {todayTasks.length > 0 && (
                <span className="app-chip chip-review tabular-nums">
                  {completedTasksCount}/{todayTasks.length} concluídas
                </span>
              )}
            </div>
            {todayItems.length === 0 && !isQuickAddOpen && (
              <p className="text-xs t-muted">
                Organize metas rápidas, lembretes ou provas vinculadas aos baralhos
              </p>
            )}
          </div>

          {overdueCount > 0 && (
            <button
              type="button"
              onClick={onOpenCalendarTab}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-400 bg-amber-500/15 hover:bg-amber-500/20 border border-amber-500/30 px-2.5 py-1 rounded-xl transition-colors tabular-nums"
            >
              <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
              {overdueCount === 1
                ? '1 pendente anterior'
                : `${overdueCount} pendentes anteriores`}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsQuickAddOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-semibold transition-all ${
              isQuickAddOpen ? 'app-btn-secondary' : 'app-btn-primary'
            }`}
          >
            {isQuickAddOpen ? (
              <>
                <X className="w-3.5 h-3.5" /> Fechar
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" /> Agendar Hoje
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCalendarTab}
            className="app-btn-secondary inline-flex items-center gap-1.5 h-8 px-3 rounded-xl text-xs font-semibold"
          >
            Calendário <ArrowRight className="w-3.5 h-3.5 t-accent-strong" />
          </button>
        </div>
      </div>

      {todayTasks.length > 0 && (
        <div className="app-progress app-progress-sm">
          <div
            className="app-progress-bar"
            style={{ width: `${taskProgressPct}%` }}
          />
        </div>
      )}

      {isQuickAddOpen && (
        <form
          onSubmit={handleQuickAddSubmit}
          className="flex flex-col gap-2.5 app-inset p-3.5 rounded-2xl border animate-in fade-in duration-150"
        >
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex glass-segment p-1 rounded-xl shrink-0 gap-1">
              <button
                type="button"
                onClick={() => setQuickType('task')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                  quickType === 'task'
                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                    : 't-muted app-row-hover border-transparent'
                }`}
              >
                <CheckSquare className="w-3.5 h-3.5" /> Tarefa
              </button>
              <button
                type="button"
                onClick={() => setQuickType('reminder')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                  quickType === 'reminder'
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                    : 't-muted app-row-hover border-transparent'
                }`}
              >
                <Bell className="w-3.5 h-3.5" /> Lembrete
              </button>
              <button
                type="button"
                onClick={() => setQuickType('exam')}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
                  quickType === 'exam'
                    ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                    : 't-muted app-row-hover border-transparent'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" /> Prova
              </button>
            </div>

            <input
              type="text"
              autoFocus
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="O que você planeja concluir hoje?"
              className="app-input flex-grow text-xs sm:text-sm rounded-xl px-3.5 py-2"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <GlassSelect
              value={quickLink}
              onChange={(val) => setQuickLink(val)}
              variant="inset"
              size="sm"
              className="flex-grow"
              options={[
                { value: '', label: 'Vincular a baralho ou coleção (opcional)' },
              ]}
              groups={[
                ...(folders.length > 0
                  ? [
                      {
                        label: 'Coleções',
                        options: folders.map((f) => ({
                          value: `folder:${f.id}`,
                          label: f.name,
                        })),
                      },
                    ]
                  : []),
                ...(activeDecksList.length > 0
                  ? [
                      {
                        label: 'Baralhos',
                        options: activeDecksList.map((d) => ({
                          value: `deck:${d.id}`,
                          label: d.name,
                        })),
                      },
                    ]
                  : []),
              ]}
            />

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  setQuickPriority((p) => (p === 'high' ? 'normal' : 'high'))
                }
                className={`h-8 px-2.5 rounded-xl text-xs font-semibold border flex items-center gap-1 transition-colors ${
                  quickPriority === 'high'
                    ? 'bg-rose-500/15 text-rose-400 border-rose-500/35'
                    : 'app-btn-soft'
                }`}
                title="Marcar como alta prioridade"
              >
                <Flame className="w-3.5 h-3.5" /> Alta
              </button>

              <input
                type="time"
                value={quickTime}
                onChange={(e) => setQuickTime(e.target.value)}
                className="app-input h-8 text-xs rounded-xl px-2.5 tabular-nums"
                title="Horário opcional"
              />
              <button
                type="submit"
                disabled={!quickTitle.trim()}
                className={`h-8 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 ${
                  quickTitle.trim() ? 'app-btn-primary' : 'app-btn-disabled'
                }`}
              >
                <Check className="w-3.5 h-3.5" /> Salvar
              </button>
            </div>
          </div>
        </form>
      )}

      {nextExamInfo && (
        <div
          onClick={onOpenCalendarTab}
          className="flex flex-wrap items-center justify-between gap-2 bg-purple-500/10 hover:bg-purple-500/15 border border-purple-500/30 rounded-2xl px-3.5 py-2.5 cursor-pointer transition-all"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <GraduationCap className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="text-xs font-semibold t-main truncate">
              Prova: {nextExamInfo.exam.title}
            </span>
            <span className="text-[11px] t-muted font-medium shrink-0 tabular-nums">
              ({nextExamInfo.dateStr.split('-').reverse().join('/')})
            </span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold">
            <span className="app-chip app-chip-accent tabular-nums">
              {nextExamInfo.daysLeft === 0
                ? 'É hoje!'
                : nextExamInfo.daysLeft === 1
                ? 'Falta 1 dia'
                : `Faltam ${nextExamInfo.daysLeft} dias`}
            </span>
            {nextExamInfo.newPerDay > 0 && (
              <span className="app-chip chip-review gap-1 tabular-nums">
                <Layers className="w-3 h-3" />~
                {nextExamInfo.newPerDay} novos/dia
              </span>
            )}
          </div>
        </div>
      )}

      {todayItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {todayItems.map((item) => {
            const isTask = item.type === 'task';
            const isExam = item.type === 'exam';
            const isHigh = item.priority === 'high';
            const hasRecurrence =
              item.recurrence && item.recurrence !== 'none';
            const linkedTarget = resolveLinkedStudyTarget(item);

            return (
              <div
                key={`${item.originDate}-${item.id}`}
                className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-2xl border transition-all ${
                  isTask && item.isCompletedToday
                    ? 'app-inset opacity-55'
                    : isExam
                    ? 'bg-purple-500/10 border-purple-500/30'
                    : isHigh
                    ? 'bg-rose-500/10 border-rose-500/30'
                    : 'app-surface'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-grow">
                  {isTask ? (
                    <button
                      type="button"
                      onClick={() => handleToggleTodayTask(item)}
                      className={`shrink-0 transition-transform active:scale-90 ${
                        item.isCompletedToday
                          ? 'text-emerald-400'
                          : 'text-amber-400'
                      }`}
                    >
                      {item.isCompletedToday ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  ) : isExam ? (
                    <GraduationCap className="w-4 h-4 text-purple-400 shrink-0" />
                  ) : (
                    <Bell className="w-4 h-4 text-rose-400 shrink-0" />
                  )}

                  <div className="min-w-0 flex-grow">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-xs sm:text-[13px] font-semibold block truncate ${
                          isTask && item.isCompletedToday
                            ? 'line-through t-faint'
                            : 't-main'
                        }`}
                      >
                        {item.title}
                      </span>
                      {isHigh && !item.isCompletedToday && (
                        <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30 shrink-0">
                          Alta
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap mt-0.5">
                      {item.time && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium t-accent tabular-nums">
                          <Clock className="w-3 h-3" />
                          {item.time}
                        </span>
                      )}
                      {hasRecurrence && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400">
                          <Repeat className="w-3 h-3" />
                          {formatRecurrenceLabel(item)}
                        </span>
                      )}
                      {linkedTarget && (
                        <span className="text-[11px] font-medium t-muted truncate tabular-nums">
                          · {linkedTarget.name} ({linkedTarget.dueCount} pend.)
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {linkedTarget && (
                  <button
                    type="button"
                    onClick={() => {
                      if (linkedTarget.kind === 'deck') {
                        startReview(linkedTarget.id, false, null);
                      } else {
                        startReview(null, false, linkedTarget.id);
                      }
                    }}
                    disabled={linkedTarget.dueCount === 0}
                    className={`h-7 px-2.5 rounded-lg text-[11.5px] font-semibold flex items-center gap-1 shrink-0 ${
                      linkedTarget.dueCount > 0
                        ? 'app-btn-primary'
                        : 'app-btn-disabled'
                    }`}
                  >
                    <Play className="w-3 h-3 fill-current" /> Estudar
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
