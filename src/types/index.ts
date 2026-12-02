import type { LucideIcon } from 'lucide-react';

export type CardType = 'standard' | 'choice' | 'tf' | 'typing';

export type CardState = 0 | 1 | 2 | 3;

export interface ReviewRatingCounts {
  again: number;
  hard: number;
  good: number;
  easy: number;
}

export interface InteractiveStats {
  attempts: number;
  correct: number;
}

export interface Card {
  id: string;
  type?: CardType;
  front: string;
  back?: string;
  phonetic?: string;
  hint?: string;
  mnemonic?: string;
  audioOnly?: boolean;
  audioOnlyFront?: boolean;
  options?: string[];
  correctOption?: number;
  isTrue?: boolean;
  typeAnswer?: string;
  tags?: string[];
  state?: CardState;
  stepIndex?: number;
  difficulty?: number;
  stability?: number;
  interval: number;
  last_review?: number;
  dueDate?: number;
  reviews: number;
  lapses?: number;
  reviewLapses?: number;
  reviewRatingCounts?: ReviewRatingCounts;
  learningReviews?: number;
  interactiveStats?: InteractiveStats;
  buriedUntil?: number | null;
  isSuspended?: boolean;
  isIgnored?: boolean;
  _deckId?: string;
}

export type DeckCardOrder = 'random' | 'sequential' | 'hardest';

export type CardVisualStyle = 'glass' | 'gradient' | 'accent-border' | 'minimal';

export interface Deck {
  id: string;
  name: string;
  description?: string;
  parentId: string | null;
  color?: string;
  icon?: string;
  cardStyle?: CardVisualStyle;
  badge?: string;
  isPinned?: boolean;
  isIgnored?: boolean;
  voiceLang?: string;
  autoPlayAudio?: boolean;
  cardOrder?: DeckCardOrder;
  dailyNewLimitOverride?: number | null;
  cards: Card[];
}

export interface Folder {
  id: string;
  name: string;
  description?: string;
  parentId: string | null;
  color?: string;
  icon?: string;
  cardStyle?: CardVisualStyle;
  badge?: string;
  isPinned?: boolean;
}

export interface ThemeOption {
  id: string;
  label: string;
  color: string;
}

export interface CardTypeOption {
  id: CardType;
  label: string;
  Icon: LucideIcon;
}

export interface CardStats {
  new: number;
  learning: number;
  review: number;
  learned: number;
  suspended: number;
}

export type ActivityMap = Record<string, string[]>;

export type CalendarEventType = 'task' | 'reminder' | 'exam';

export type CalendarRecurrence =
  | 'none'
  | 'daily'
  | 'weekdays'
  | 'weekly'
  | 'custom_days';

export type EventPriority = 'low' | 'normal' | 'high';

export interface CalendarEventItem {
  id: string;
  title: string;
  notes?: string;
  priority?: EventPriority;
  type: CalendarEventType;
  time?: string;
  completed?: boolean;
  completedDates?: string[];
  excludedDates?: string[];
  deckId?: string;
  folderId?: string;
  recurrence?: CalendarRecurrence;
  recurrenceDays?: number[];
}

export interface SessionStats {
  reviewed: number;
  correct: number;
}

export interface ReviewHistoryItem {
  card: Card;
  index: number;
  queue: Card[];
  quality: number;
  sessionStats: SessionStats;
}

export interface CustomStudyConfig {
  sourceType: 'all' | 'folder' | 'deck';
  sourceId: string | null;
  preset:
    | 'cram'
    | 'leeches'
    | 'unlearned'
    | 'new_only'
    | 'review_only'
    | 'interactive'
    | 'due_only';
  cardType: string;
  tag: string;
  limit: number;
  invertCards?: boolean;
}

export interface ItemToDelete {
  id: string;
  type: 'folder' | 'deck';
  name: string;
}

export interface ItemToMove {
  id: string;
  type: 'folder' | 'deck';
  name: string;
  parentId: string | null;
}

export interface FolderPathOption {
  id: string | null;
  path: string;
}