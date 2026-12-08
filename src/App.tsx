// @ts-nocheck
import { Toast } from './components/Toast';
import { RichTextEditor } from './components/RichTextEditor';
import { Header } from './components/Header';
import { app, auth, db, appId } from './services/firebase';
import {
  saveDeckToCloud,
  hydrateDecksFromSnapshot,
  deleteDeckFromCloud,
  clearDeckCloudCache,
} from './services/deckCloudStorage';
import {
  clamp,
  forgetting_curve,
  calculateNextReview,
  DEFAULT_LEARNING_STEPS,
  parseLearningSteps,
  getEffectiveLapses,
  getCardRatingBreakdown,
  getStartOfTomorrowTimestamp,
  createSiblingGroupId,
  isCardBuried,
  isCardLeech,
  isCardUnlearned,
  checkCardDue,
  formatInterval,
} from './utils/fsrs';
import {
  applyDailyNewLimit,
  buildEarliestActivityMap,
  cleanupData,
  createDefaultWeeklyNewLimits,
  getCurrentWeekRange,
  getDeckFractionalStats,
  getSiblingGroupsStudiedToday,
  getTodayStr,
  getGreeting,
  isCardLockedInWaitingQueue,
  isDeckWeeklyScheduleActive,
  normalizeWeeklyNewLimits,
  parseTagsString,
  getAllGlobalTags,
  getCardStats,
  calculateTotalDue,
  selectFractionalNewCards,
  shuffleFisherYates,
  insertMissedCardAhead,
} from './utils/helpers';
import { shouldShowHskProjectionForDeck } from './utils/hskProjection';
import {
  createReversibleCardPair,
  getNextCardOrderInDeck,
} from './utils/batchImport';
import {
  buildExportJSONFile,
  buildExportCSVFile,
  parseAnkiPackage,
  parseTextImportContent,
} from './utils/importExport';
import {
  speakSmartCardText,
  stopActiveSpeech,
  resolveEffectiveDeckLang,
  inferVoiceLangFromDeckName,
  isMandarinDeckContext,
  normalizeSpeechRate,
  shouldColorPinyinTonesForDeck,
} from './utils/speech';
import { SettingsModal } from './components/modals/SettingsModal';
import { CustomStudyModal } from './components/modals/CustomStudyModal';
import { FolderDeckModal } from './components/modals/FolderDeckModal';
import { CardEditModal } from './components/modals/CardEditModal';
import {
  StreakRecoveryModal,
  MoveItemModal,
  MoveCardsModal,
  DeleteConfirmModal,
} from './components/modals/ActionModals';
import { StatsView } from './components/stats/StatsWidgets';
import { ReportsView } from './components/views/ReportsView';
import { DashboardView } from './components/views/DashboardView';
import { DeckDetailView } from './components/views/DeckDetailView';
import { ReviewView, FinishedView } from './components/views/ReviewView';
import { LoginView } from './components/views/LoginView';
import {
  initialFolders,
  initialDecks,
  AMBIENT_THEMES,
  FOLDER_THEMES,
  DECK_THEMES,
  CARD_TYPES,
  globalStyles,
} from './constants/themes';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  onAuthStateChanged, signInWithPopup, GoogleAuthProvider, 
  signOut, signInWithCustomToken, signInAnonymously 
} from 'firebase/auth';
import { doc, setDoc, deleteDoc, collection, onSnapshot, writeBatch } from 'firebase/firestore';

import { 
  BookOpen, Plus, Play, ArrowLeft, CheckCircle2, BrainCircuit, Trash2, 
  Sparkles, Folder, ChevronRight, ChevronLeft, FolderPlus, Upload, 
  Loader2, Info, RefreshCcw, Pencil, MoreVertical, Palette, Layers, List, 
  CheckSquare, Keyboard, Check, FastForward, CalendarDays, Target, 
  PieChart, RotateCcw, Settings, Home, Flame, BarChart2, LogOut,
  Maximize, Minimize, Activity, TrendingUp, Filter, Award, CornerUpRight, X,
  Eye, EyeOff, History, Timer, Send, Volume2, VolumeX, Search, AlertTriangle,
  Download, PauseCircle, PlayCircle, SkipForward, Tag, SlidersHorizontal, Trophy, Gauge
} from 'lucide-react';

const STORAGE_EVENTS_KEY = 'lumina_agenda_items';
const STORAGE_EVENTS_TS_KEY = 'lumina_agenda_updated_at';
const STORAGE_PREFS_TS_KEY = 'lumina_preferences_updated_at';

const playGentleAlertChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.setValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch (e) {}
};

const LOCAL_GUEST_USER = { uid: 'local-guest', isLocal: true };

export default function App() {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(Boolean(auth));
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState(null);
  const isCloudUser = Boolean(user && !user.isLocal && db);

  const firstLoadRefProfile = useRef(true);
  const firstLoadRefFolders = useRef(true);
  const firstLoadRefDecks = useRef(true);
  const firstLoadRefInterests = useRef(true);
  const latestPrefsRef = useRef<any>({});
  const isProcessingRef = useRef(false);
  const hasCleanedUpPhantoms = useRef(false);
  const notifiedAlertsRef = useRef(new Set());

  const [decks, setDecks] = useState(() => {
    try { const saved = localStorage.getItem('lumina_decks'); if (saved) { const p = JSON.parse(saved); return Array.isArray(p) ? p : initialDecks; } } catch (e) {}
    return initialDecks;
  });
  const latestDecksRef = useRef(decks);
  latestDecksRef.current = decks;
  const decksSnapshotSeqRef = useRef(0);
  const [folders, setFolders] = useState(() => {
    try { const saved = localStorage.getItem('lumina_folders'); if (saved) { const p = JSON.parse(saved); return Array.isArray(p) ? p : initialFolders; } } catch (e) {}
    return initialFolders;
  });
  const [interests, setInterests] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_interests');
      if (saved) {
        const p = JSON.parse(saved);
        return Array.isArray(p) ? p : [];
      }
    } catch (e) {}
    return [];
  });
  const [activityMap, setActivityMap] = useState(() => {
    try { const saved = localStorage.getItem('lumina_activity'); if (saved) { const p = JSON.parse(saved); return typeof p === 'object' && !Array.isArray(p) ? p : {}; } } catch (e) {}
    return {};
  });
  
  const [streakRecoveries, setStreakRecoveries] = useState(() => {
    try { const saved = localStorage.getItem('lumina_streakRecoveries'); if (saved) { const p = JSON.parse(saved); return Array.isArray(p) ? p : []; } } catch (e) {}
    return [];
  });
  const [calendarEvents, setCalendarEvents] = useState(() => {
    try {
      const saved =
        localStorage.getItem(STORAGE_EVENTS_KEY) ||
        localStorage.getItem('lumina_calendarEvents');
      if (saved) {
        const p = JSON.parse(saved);
        return typeof p === 'object' && p !== null && !Array.isArray(p) ? p : {};
      }
    } catch (e) {}
    return {};
  });

  const [dailyGoal, setDailyGoal] = useState(() => {
    try { const saved = localStorage.getItem('lumina_dailyGoal'); if (saved) return parseInt(saved); } catch(e){} return 50;
  });

  const [dailyNewLimit, setDailyNewLimit] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_dailyNewLimit');
      if (saved !== null) return Math.max(0, parseInt(saved, 10) || 0);
    } catch (e) {}
    return 0;
  });

  const [learningSteps, setLearningSteps] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_learningSteps');
      if (saved) return parseLearningSteps(JSON.parse(saved));
    } catch (e) {}
    return [...DEFAULT_LEARNING_STEPS];
  });
  const [learningStepsInput, setLearningStepsInput] = useState(() =>
    learningSteps.join(', ')
  );

  const [newCardsToday, setNewCardsToday] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_newCardsToday');
      if (saved) {
        const p = JSON.parse(saved);
        if (p && p.date === getTodayStr() && typeof p.count === 'number') {
          return p;
        }
      }
    } catch (e) {}
    return { date: getTodayStr(), count: 0 };
  });

  const [desiredRetention, setDesiredRetention] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_desiredRetention');
      if (saved) return clamp(parseFloat(saved), 0.75, 0.97);
    } catch (e) {}
    return 0.90;
  });

  const [speechRate, setSpeechRate] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_speechRate');
      if (saved) return normalizeSpeechRate(parseFloat(saved));
    } catch (e) {}
    return 1.0;
  });

  const [ambientTheme, setAmbientTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_ambientTheme');
      if (saved && AMBIENT_THEMES.some((t) => t.id === saved)) return saved;
    } catch (e) {}
    return 'ocean';
  });

  const [currentFolderId, setCurrentFolderId] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard'); 
  const [mainTab, setMainTab] = useState('home'); 
  const [sortMode, setSortMode] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_sortMode');
      if (saved && ['featured', 'due', 'name', 'mastery'].includes(saved)) {
        return saved;
      }
    } catch (e) {}
    return 'featured';
  });
  const [reportPeriod, setReportPeriod] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_reportPeriod');
      if (saved && ['week', 'month', 'all'].includes(saved)) return saved;
    } catch (e) {}
    return 'week';
  });
  const [forecastPeriod, setForecastPeriod] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_forecastPeriod');
      if (saved && ['week', 'month', 'year'].includes(saved)) return saved;
    } catch (e) {}
    return 'week';
  });
  const [reportSelectedDeckIds, setReportSelectedDeckIds] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_reportSelectedDecks');
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : null;
      }
    } catch (e) {}
    return null;
  }); 
  
  const [activeDeckId, setActiveDeckId] = useState(null);

  const reachableFolders = new Set([null]);
  let changed = true;
  let safetyLimit = 0; 
  while (changed && safetyLimit < 1000) {
    changed = false; safetyLimit++;
    for (const f of folders) {
      if (!reachableFolders.has(f.id) && reachableFolders.has(f.parentId)) { reachableFolders.add(f.id); changed = true; }
    }
  }
  const validDecks = decks.filter(d => reachableFolders.has(d.parentId));
  const activeDeck = validDecks.find(d => d.id === activeDeckId) || decks.find(d => d.id === activeDeckId);
  
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  
  const [reviewQueue, setReviewQueue] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewInteraction, setReviewInteraction] = useState(null); 
  const [typedInput, setTypedInput] = useState(''); 
  const [eliminatedOptions, setEliminatedOptions] = useState(new Set()); 
  const [sessionStats, setSessionStats] = useState({ reviewed: 0, correct: 0 });
  
  const [reviewHistory, setReviewHistory] = useState([]);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [streakRecoveryDate, setStreakRecoveryDate] = useState(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return Boolean(
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
        (window.navigator as any)?.standalone === true
    );
  });

  const [cardType, setCardType] = useState('standard');
  const [newCardFront, setNewCardFront] = useState('');
  const [newCardBack, setNewCardBack] = useState('');
  const [newCardPhonetic, setNewCardPhonetic] = useState('');
  const [newCardHint, setNewCardHint] = useState('');
  const [newCardMnemonic, setNewCardMnemonic] = useState('');
  const [newCardAudioOnly, setNewCardAudioOnly] = useState(false);
  const [createReversedCard, setCreateReversedCard] = useState(false);
  const [choiceOptions, setChoiceOptions] = useState(['', '', '', '']); 
  const [correctOption, setCorrectOption] = useState(0);
  const [tfCorrect, setTfCorrect] = useState(true);
  const [typeAnswer, setTypeAnswer] = useState('');
  const [cardTagsInput, setCardTagsInput] = useState('');
  const [editingCardId, setEditingCardId] = useState(null); 
  const [isCardEditModalOpen, setIsCardEditModalOpen] = useState(false);
  const [reviewSessionMode, setReviewSessionMode] = useState<'regular' | 'free' | 'custom'>('regular');
  
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedCardIds, setSelectedCardIds] = useState(new Set());
  const [isMoveCardsModalOpen, setIsMoveCardsModalOpen] = useState(false);
  const [moveCardsTargetDeckId, setMoveCardsTargetDeckId] = useState(null);

  const [deckSearchQuery, setDeckSearchQuery] = useState('');
  const [deckStatusFilter, setDeckStatusFilter] = useState('all');
  const [deckTypeFilter, setDeckTypeFilter] = useState('all');
  const [deckTagFilter, setDeckTagFilter] = useState('all');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [isCustomStudyModalOpen, setIsCustomStudyModalOpen] = useState(false);
  const [customStudyConfig, setCustomStudyConfig] = useState({
    sourceType: 'all',
    sourceId: null,
    preset: 'cram',
    cardType: 'all',
    tag: 'all',
    limit: 20,
    invertCards: false,
  });

  const fileInputRef = useRef(null);
  const backupInputRef = useRef(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create'); 
  const [editingItemId, setEditingItemId] = useState(null); 
  const [modalType, setModalType] = useState('folder'); 
  const [newItemParentId, setNewItemParentId] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemColor, setNewItemColor] = useState(FOLDER_THEMES[0].color);
  const [newItemIcon, setNewItemIcon] = useState('');
  const [newItemCardStyle, setNewItemCardStyle] = useState<'glass' | 'gradient' | 'accent-border' | 'minimal'>('glass');
  const [newItemBadge, setNewItemBadge] = useState('');
  const [newItemPinned, setNewItemPinned] = useState(false);
  const [newItemVoiceLang, setNewItemVoiceLang] = useState('auto');
  const [newItemAutoPlay, setNewItemAutoPlay] = useState(false);
  const [newItemSpeechRate, setNewItemSpeechRate] = useState(1.0);
  const [newItemColorPinyinTones, setNewItemColorPinyinTones] = useState(false);
  const [newItemProgressiveReveal, setNewItemProgressiveReveal] = useState<'off' | 'audio_first' | 'hanzi_first'>('off');
  const [newItemCardOrder, setNewItemCardOrder] = useState('random');
  const [newItemDailyLimitOverride, setNewItemDailyLimitOverride] = useState('');
  const [newItemWeeklyLimitsEnabled, setNewItemWeeklyLimitsEnabled] = useState(false);
  const [newItemWeeklyLimits, setNewItemWeeklyLimits] = useState(() =>
    createDefaultWeeklyNewLimits(10)
  );
  const [newItemWeeklyNewGoal, setNewItemWeeklyNewGoal] = useState<number | ''>('');
  const [newItemShowHskProjection, setNewItemShowHskProjection] = useState(false);
  const [modalInitialSection, setModalInitialSection] = useState<'style' | 'study'>('style');
  const [modalFocusRhythm, setModalFocusRhythm] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);
  
  const [isMoveModalOpen, setIsMoveModalOpen] = useState(false);
  const [itemToMove, setItemToMove] = useState(null);
  const [moveTargetFolderId, setMoveTargetFolderId] = useState(null);

  const [isImporting, setIsImporting] = useState(false);
  const [importProgress, setImportProgress] = useState('');
  const [toast, setToast] = useState(null);

  const stateRef = useRef({});
  const reviewAdvanceRef = useRef<(() => void) | null>(null);

  const showToast = (message, type = 'success') => { setToast({ message, type }); setTimeout(() => setToast(null), 5000); };

  const resetCardForm = () => {
    setEditingCardId(null);
    setNewCardFront('');
    setNewCardBack('');
    setNewCardPhonetic('');
    setNewCardHint('');
    setNewCardMnemonic('');
    setNewCardAudioOnly(false);
    setCreateReversedCard(false);
    setChoiceOptions(['', '', '', '']);
    setCorrectOption(0);
    setTfCorrect(true);
    setTypeAnswer('');
    setCardTagsInput('');
  };

  const effectiveDailyNewLimit = Number(dailyNewLimit) || 0;
  const newIntroducedTodayCount =
    newCardsToday.date === getTodayStr() ? newCardsToday.count : 0;
  const remainingNewQuota =
    effectiveDailyNewLimit > 0
      ? Math.max(0, effectiveDailyNewLimit - newIntroducedTodayCount)
      : null;

  latestPrefsRef.current = {
    ambientTheme,
    dailyGoal: Number(dailyGoal) || 50,
    dailyNewLimit: effectiveDailyNewLimit,
    learningSteps,
    desiredRetention,
    speechRate,
    sortMode,
    reportPeriod,
    forecastPeriod,
    reportSelectedDeckIds,
    newCardsToday,
  };

  const syncPreferencesToCloud = (patch) => {
    const nowTs = Date.now();
    try {
      localStorage.setItem(STORAGE_PREFS_TS_KEY, String(nowTs));
    } catch (e) {}
    if (!isCloudUser) return;
    const payload = {
      ...patch,
      preferencesUpdatedAt: nowTs,
    };
    const fields = Object.keys(payload);
    if (fields.length > 0) {
      setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'),
        payload,
        { mergeFields: fields }
      ).catch(console.error);
    }
  };

  const handleSelectAmbientTheme = (nextTheme) => {
    setAmbientTheme(nextTheme);
    syncPreferencesToCloud({ ambientTheme: nextTheme });
  };

  const handleChangeSortMode = (nextMode) => {
    setSortMode(nextMode);
    syncPreferencesToCloud({ sortMode: nextMode });
  };

  const handleChangeForecastPeriod = (nextPeriod) => {
    setForecastPeriod(nextPeriod);
    syncPreferencesToCloud({ forecastPeriod: nextPeriod });
  };

  const handleChangeReportPeriod = (nextPeriod) => {
    setReportPeriod(nextPeriod);
    syncPreferencesToCloud({ reportPeriod: nextPeriod });
  };

  const handleChangeReportSelectedDeckIds = (updaterOrVal) => {
    setReportSelectedDeckIds((prev) => {
      const next =
        typeof updaterOrVal === 'function' ? updaterOrVal(prev) : updaterOrVal;
      syncPreferencesToCloud({ reportSelectedDeckIds: next });
      return next;
    });
  };

  const syncDataToCloud = (newMap, newRecs, newCalEvents = null, newCalTs = null) => {
    if (!isCloudUser) return;
    const payload = {};
    if (newMap) payload.activityMap = newMap;
    if (newRecs) payload.streakRecoveries = newRecs;
    if (newCalEvents) {
      payload.calendarEvents = newCalEvents;
      payload.calendarUpdatedAt = newCalTs || Date.now();
    }
    const fields = Object.keys(payload);
    if (fields.length > 0) {
      setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'),
        payload,
        { mergeFields: fields }
      ).catch(console.error);
    }
  };

  const handleUpdateCalendarEvents = (newEvents) => {
    const cleanEvents = JSON.parse(JSON.stringify(newEvents || {}));
    const nowTs = Date.now();
    setCalendarEvents(cleanEvents);

    const hasTimedItem = Object.values(cleanEvents).some(
      (items) => Array.isArray(items) && items.some((i) => !!i?.time)
    );
    if (
      hasTimedItem &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission().catch(() => {});
    }

    try {
      localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(cleanEvents));
      localStorage.setItem('lumina_calendarEvents', JSON.stringify(cleanEvents));
      localStorage.setItem(STORAGE_EVENTS_TS_KEY, String(nowTs));
    } catch (e) {}
    syncDataToCloud(null, null, cleanEvents, nowTs);
  };

  useEffect(() => {
    if (!user) return;

    const checkTimedEvents = () => {
      const todayStr = getTodayStr();
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const todayDow = now.getDay();

      const dueNowItems = [];

      Object.entries(calendarEvents || {}).forEach(([originDate, items]) => {
        if (!Array.isArray(items)) return;
        items.forEach((item) => {
          if (!item || !item.time || item.time !== currentHHMM) return;
          if ((item.excludedDates || []).includes(todayStr)) return;

          const isRec = item.recurrence && item.recurrence !== 'none';
          const isCompletedToday = isRec
            ? (item.completedDates || []).includes(todayStr) || !!item.completed
            : !!item.completed;
          if (item.type === 'task' && isCompletedToday) return;

          let appliesToday = false;
          if (originDate === todayStr) {
            appliesToday = true;
          } else if (isRec && todayStr > originDate) {
            if (item.recurrence === 'daily') appliesToday = true;
            else if (item.recurrence === 'weekdays')
              appliesToday = todayDow >= 1 && todayDow <= 5;
            else if (item.recurrence === 'weekly') {
              const originDow = new Date(originDate + 'T12:00:00').getDay();
              appliesToday = todayDow === originDow;
            } else if (item.recurrence === 'custom_days') {
              appliesToday =
                Array.isArray(item.recurrenceDays) &&
                item.recurrenceDays.includes(todayDow);
            }
          }

          if (appliesToday) {
            dueNowItems.push(item);
          }
        });
      });

      dueNowItems.forEach((item) => {
        const alertKey = `${todayStr}_${item.id}_${item.time}`;
        if (notifiedAlertsRef.current.has(alertKey)) return;
        notifiedAlertsRef.current.add(alertKey);

        showToast(`Agendado (${item.time}): ${item.title}`, 'info');
        playGentleAlertChime();

        if (
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification('FlashCards • Agenda', {
              body: `${item.time} - ${item.title}`,
            });
          } catch (e) {}
        }
      });
    };

    checkTimedEvents();
    const timer = setInterval(checkTimedEvents, 15000);
    return () => clearInterval(timer);
  }, [user, calendarEvents]);

  useEffect(() => { try { localStorage.setItem('lumina_decks', JSON.stringify(decks)); } catch(e){} }, [decks]);
  useEffect(() => { try { localStorage.setItem('lumina_folders', JSON.stringify(folders)); } catch(e){} }, [folders]);
  useEffect(() => { try { localStorage.setItem('lumina_interests', JSON.stringify(interests)); } catch(e){} }, [interests]);
  useEffect(() => { try { localStorage.setItem('lumina_activity', JSON.stringify(activityMap)); } catch(e){} }, [activityMap]);
  useEffect(() => { try { localStorage.setItem('lumina_streakRecoveries', JSON.stringify(streakRecoveries)); } catch(e){} }, [streakRecoveries]);
  useEffect(() => { try { localStorage.setItem('lumina_dailyGoal', String(dailyGoal)); } catch(e){} }, [dailyGoal]);
  useEffect(() => { try { localStorage.setItem('lumina_dailyNewLimit', String(effectiveDailyNewLimit)); } catch(e){} }, [effectiveDailyNewLimit]);
  useEffect(() => { try { localStorage.setItem('lumina_learningSteps', JSON.stringify(learningSteps)); } catch(e){} }, [learningSteps]);
  useEffect(() => { try { localStorage.setItem('lumina_desiredRetention', String(desiredRetention)); } catch(e){} }, [desiredRetention]);
  useEffect(() => { try { localStorage.setItem('lumina_newCardsToday', JSON.stringify(newCardsToday)); } catch(e){} }, [newCardsToday]);
  useEffect(() => { try { localStorage.setItem('lumina_speechRate', String(speechRate)); } catch(e){} }, [speechRate]);
  useEffect(() => { try { localStorage.setItem('lumina_sortMode', sortMode); } catch(e){} }, [sortMode]);
  useEffect(() => { try { localStorage.setItem('lumina_reportPeriod', reportPeriod); } catch(e){} }, [reportPeriod]);
  useEffect(() => { try { localStorage.setItem('lumina_forecastPeriod', forecastPeriod); } catch(e){} }, [forecastPeriod]);
  useEffect(() => {
    try {
      localStorage.setItem('lumina_ambientTheme', ambientTheme);
    } catch (e) {}
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.setAttribute('data-theme', ambientTheme);

      const syncThemeColorMeta = () => {
        const computedCanvas = getComputedStyle(root)
          .getPropertyValue('--bg-canvas')
          .trim();
        const themeObj = AMBIENT_THEMES.find((t) => t.id === ambientTheme);
        const resolvedColor =
          computedCanvas || themeObj?.canvasHex || '#0a0e14';

        let meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) {
          meta = document.createElement('meta');
          meta.setAttribute('name', 'theme-color');
          document.head.appendChild(meta);
        }
        meta.setAttribute('content', resolvedColor);
        root.style.backgroundColor = resolvedColor;
      };

      syncThemeColorMeta();
      const rafId = window.requestAnimationFrame(syncThemeColorMeta);
      return () => window.cancelAnimationFrame(rafId);
    }
  }, [ambientTheme]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    const handleAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsPwaInstalled(true);
      showToast('App instalado com sucesso!');
    };
    const standaloneMedia = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayModeChange = (ev) => {
      if (ev.matches) {
        setIsPwaInstalled(true);
        setDeferredInstallPrompt(null);
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneMedia?.addEventListener?.('change', handleDisplayModeChange);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneMedia?.removeEventListener?.('change', handleDisplayModeChange);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredInstallPrompt) return;
    try {
      await deferredInstallPrompt.prompt();
      const choiceResult = await deferredInstallPrompt.userChoice;
      if (choiceResult?.outcome === 'accepted') {
        setDeferredInstallPrompt(null);
      }
    } catch (err) {
      console.error('Erro ao iniciar instalação do PWA:', err);
    }
  };
  useEffect(() => {
    if (!activeMenuId) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveMenuId(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeMenuId]);
  useEffect(() => {
    try {
      if (reportSelectedDeckIds === null) {
        localStorage.removeItem('lumina_reportSelectedDecks');
      } else {
        localStorage.setItem('lumina_reportSelectedDecks', JSON.stringify(reportSelectedDeckIds));
      }
    } catch (e) {}
  }, [reportSelectedDeckIds]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(calendarEvents));
      localStorage.setItem('lumina_calendarEvents', JSON.stringify(calendarEvents));
    } catch(e){}
  }, [calendarEvents]);

  useEffect(() => {
    if (!hasCleanedUpPhantoms.current && Object.keys(activityMap).length > 0) {
      const { cleanMap, cleanRecoveries, hasChanges } = cleanupData(activityMap, streakRecoveries);
      if (hasChanges) {
        setActivityMap(cleanMap);
        setStreakRecoveries(cleanRecoveries);
        syncDataToCloud(cleanMap, cleanRecoveries);
      }
      hasCleanedUpPhantoms.current = true;
    }
  }, [activityMap, streakRecoveries]);

  useEffect(() => {
    if (!auth) {
      setIsAuthLoading(false);
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        }
      } catch (err) {
        console.error('Token de auth:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      firstLoadRefProfile.current = true;
      firstLoadRefFolders.current = true;
      firstLoadRefDecks.current = true;
      firstLoadRefInterests.current = true;
      setUser(u || null);
      setAuthError(null);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullScreen = async () => {
    try {
      if (!document.fullscreenElement) {
        if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        } else {
          setIsFullscreen(prev => !prev);
          showToast("Tela cheia nativa restrita na prévia. Abra em uma nova guia para usar.", "info");
        }
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch (err) {
      setIsFullscreen(prev => !prev);
      showToast("Tela cheia nativa restrita neste ambiente de prévia.", "info");
    }
  };

  const signInWithGoogle = async () => {
    if (!auth) {
      const msg = "Firebase não inicializado corretamente.";
      setAuthError(msg);
      return showToast(msg, "error");
    }
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      showToast("Conectado com o Google com sucesso!");
    } catch (error) {
      const code = error?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else {
        const msg = "Não foi possível abrir o login do Google neste navegador. Verifique bloqueio de pop-ups ou use o modo local.";
        setAuthError(msg);
        showToast(msg, "error");
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleContinueLocal = () => {
    setAuthError(null);
    setUser(LOCAL_GUEST_USER);
  };

  const handleLogout = async () => {
    try {
      if (auth && user && !user.isLocal) {
        await signOut(auth);
      }
      clearDeckCloudCache();
      firstLoadRefProfile.current = true;
      firstLoadRefFolders.current = true;
      firstLoadRefDecks.current = true;
      firstLoadRefInterests.current = true;
      setUser(null);
      setCurrentView('dashboard');
      setMainTab('home');
      showToast('Você saiu da sua conta.', 'info');
    } catch (error) {
      console.error('Erro ao sair:', error);
    }
  };

  useEffect(() => {
    if (!user || user.isLocal || !db) return;
    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsubProfile = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        
        const currentDataMap = data.activityMap || {};
        const currentDataRecs = data.streakRecoveries || [];
        const { cleanMap, cleanRecoveries, hasChanges } = cleanupData(currentDataMap, currentDataRecs);

        setActivityMap(cleanMap);
        setStreakRecoveries(cleanRecoveries);

        if (hasChanges) {
          setDoc(
            profileRef,
            { activityMap: cleanMap, streakRecoveries: cleanRecoveries },
            { mergeFields: ['activityMap', 'streakRecoveries'] }
          ).catch(console.error);
        }

        const cloudEvents =
          data.calendarEvents &&
          typeof data.calendarEvents === 'object' &&
          !Array.isArray(data.calendarEvents)
            ? data.calendarEvents
            : null;
        const cloudTs = typeof data.calendarUpdatedAt === 'number' ? data.calendarUpdatedAt : 0;

        let localParsed = {};
        let localTs = 0;
        try {
          const saved =
            localStorage.getItem(STORAGE_EVENTS_KEY) ||
            localStorage.getItem('lumina_calendarEvents');
          if (saved) {
            const p = JSON.parse(saved);
            if (p && typeof p === 'object' && !Array.isArray(p)) localParsed = p;
          }
          const savedTs = localStorage.getItem(STORAGE_EVENTS_TS_KEY);
          if (savedTs) localTs = parseInt(savedTs, 10) || 0;
        } catch (e) {}

        const hasLocalItems = Object.keys(localParsed).length > 0;
        const hasCloudItems = cloudEvents && Object.keys(cloudEvents).length > 0;

        if (localTs > cloudTs || (!hasCloudItems && hasLocalItems)) {
          const cleanLocal = JSON.parse(JSON.stringify(localParsed));
          const uploadTs = localTs || Date.now();
          setCalendarEvents(cleanLocal);
          try {
            localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(cleanLocal));
            localStorage.setItem('lumina_calendarEvents', JSON.stringify(cleanLocal));
            localStorage.setItem(STORAGE_EVENTS_TS_KEY, String(uploadTs));
          } catch (e) {}
          setDoc(
            profileRef,
            { calendarEvents: cleanLocal, calendarUpdatedAt: uploadTs },
            { mergeFields: ['calendarEvents', 'calendarUpdatedAt'] }
          ).catch(console.error);
        } else if (cloudEvents !== null) {
          setCalendarEvents(cloudEvents);
          try {
            localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(cloudEvents));
            localStorage.setItem('lumina_calendarEvents', JSON.stringify(cloudEvents));
            if (cloudTs) localStorage.setItem(STORAGE_EVENTS_TS_KEY, String(cloudTs));
          } catch (e) {}
        }

        const applyCloudPreferences = (cloudData, tsValue) => {
          if (
            typeof cloudData.ambientTheme === 'string' &&
            AMBIENT_THEMES.some((t) => t.id === cloudData.ambientTheme)
          ) {
            setAmbientTheme(cloudData.ambientTheme);
          }
          if (typeof cloudData.dailyGoal === 'number' && cloudData.dailyGoal > 0) {
            setDailyGoal(cloudData.dailyGoal);
          }
          if (typeof cloudData.dailyNewLimit === 'number') {
            setDailyNewLimit(Math.max(0, cloudData.dailyNewLimit));
          }
          if (Array.isArray(cloudData.learningSteps)) {
            const parsedSteps = parseLearningSteps(cloudData.learningSteps);
            setLearningSteps(parsedSteps);
            setLearningStepsInput(parsedSteps.join(', '));
          }
          if (cloudData.desiredRetention !== undefined) {
            setDesiredRetention(
              clamp(parseFloat(cloudData.desiredRetention), 0.75, 0.97)
            );
          }
          if (typeof cloudData.speechRate === 'number') {
            setSpeechRate(normalizeSpeechRate(cloudData.speechRate));
          }
          if (
            typeof cloudData.sortMode === 'string' &&
            ['featured', 'due', 'name', 'mastery'].includes(cloudData.sortMode)
          ) {
            setSortMode(cloudData.sortMode);
          }
          if (
            typeof cloudData.reportPeriod === 'string' &&
            ['week', 'month', 'all'].includes(cloudData.reportPeriod)
          ) {
            setReportPeriod(cloudData.reportPeriod);
          }
          if (
            typeof cloudData.forecastPeriod === 'string' &&
            ['week', 'month', 'year'].includes(cloudData.forecastPeriod)
          ) {
            setForecastPeriod(cloudData.forecastPeriod);
          }
          if (
            cloudData.reportSelectedDeckIds === null ||
            Array.isArray(cloudData.reportSelectedDeckIds)
          ) {
            setReportSelectedDeckIds(cloudData.reportSelectedDeckIds);
          }
          if (
            cloudData.newCardsToday &&
            cloudData.newCardsToday.date === getTodayStr() &&
            typeof cloudData.newCardsToday.count === 'number'
          ) {
            setNewCardsToday(cloudData.newCardsToday);
          }
          if (tsValue > 0) {
            try {
              localStorage.setItem(STORAGE_PREFS_TS_KEY, String(tsValue));
            } catch (e) {}
          }
        };

        const cloudPrefsTs =
          typeof data.preferencesUpdatedAt === 'number'
            ? data.preferencesUpdatedAt
            : 0;
        let localPrefsTs = 0;
        try {
          const savedPrefsTs = localStorage.getItem(STORAGE_PREFS_TS_KEY);
          if (savedPrefsTs) localPrefsTs = parseInt(savedPrefsTs, 10) || 0;
        } catch (e) {}

        if (firstLoadRefProfile.current) {
          firstLoadRefProfile.current = false;
          if (localPrefsTs > cloudPrefsTs) {
            const cur = latestPrefsRef.current;
            const uploadTs = localPrefsTs || Date.now();
            const prefPayload = {
              ambientTheme: cur.ambientTheme,
              dailyGoal: cur.dailyGoal,
              dailyNewLimit: cur.dailyNewLimit,
              learningSteps: cur.learningSteps,
              desiredRetention: cur.desiredRetention,
              speechRate: cur.speechRate,
              sortMode: cur.sortMode,
              reportPeriod: cur.reportPeriod,
              forecastPeriod: cur.forecastPeriod,
              reportSelectedDeckIds: cur.reportSelectedDeckIds,
              newCardsToday: cur.newCardsToday,
              preferencesUpdatedAt: uploadTs,
            };
            setDoc(profileRef, prefPayload, {
              mergeFields: Object.keys(prefPayload),
            }).catch(console.error);
          } else if (cloudPrefsTs === 0 && !data.ambientTheme) {
            applyCloudPreferences(data, 0);
            const cur = latestPrefsRef.current;
            const seedTs = Date.now();
            const seedPayload = {
              ambientTheme: cur.ambientTheme,
              speechRate: cur.speechRate,
              sortMode: cur.sortMode,
              reportPeriod: cur.reportPeriod,
              forecastPeriod: cur.forecastPeriod,
              reportSelectedDeckIds: cur.reportSelectedDeckIds,
              newCardsToday: cur.newCardsToday,
              preferencesUpdatedAt: seedTs,
            };
            try {
              localStorage.setItem(STORAGE_PREFS_TS_KEY, String(seedTs));
            } catch (e) {}
            setDoc(profileRef, seedPayload, {
              mergeFields: Object.keys(seedPayload),
            }).catch(console.error);
          } else {
            applyCloudPreferences(data, cloudPrefsTs);
          }
        } else if (!docSnap.metadata.hasPendingWrites) {
          applyCloudPreferences(data, cloudPrefsTs);
        }
      } else {
        firstLoadRefProfile.current = false;
        const localActivity = localStorage.getItem('lumina_activity');
        const activityToSync = localActivity ? JSON.parse(localActivity) : {};
        const localRecs = localStorage.getItem('lumina_streakRecoveries');
        const recsToSync = localRecs ? JSON.parse(localRecs) : [];
        const localCalEvents =
          localStorage.getItem(STORAGE_EVENTS_KEY) ||
          localStorage.getItem('lumina_calendarEvents');
        const calEventsToSync = localCalEvents ? JSON.parse(localCalEvents) : {};
        const cur = latestPrefsRef.current;
        const initTs = Date.now();
        try {
          localStorage.setItem(STORAGE_PREFS_TS_KEY, String(initTs));
        } catch (e) {}
        setDoc(profileRef, {
          activityMap: activityToSync,
          streakRecoveries: recsToSync,
          calendarEvents: calEventsToSync,
          calendarUpdatedAt: initTs,
          ambientTheme: cur.ambientTheme,
          dailyGoal: cur.dailyGoal,
          dailyNewLimit: cur.dailyNewLimit,
          learningSteps: cur.learningSteps,
          desiredRetention: cur.desiredRetention,
          speechRate: cur.speechRate,
          sortMode: cur.sortMode,
          reportPeriod: cur.reportPeriod,
          forecastPeriod: cur.forecastPeriod,
          reportSelectedDeckIds: cur.reportSelectedDeckIds,
          newCardsToday: cur.newCardsToday,
          preferencesUpdatedAt: initTs,
        }).catch(console.error);
      }
    }, console.error);

    const foldersRef = collection(db, 'artifacts', appId, 'users', user.uid, 'folders');
    const unsubFolders = onSnapshot(foldersRef, (snap) => {
      const cloudData = [];
      snap.forEach(d => cloudData.push(d.data()));
      setFolders(currentLocal => {
        if (firstLoadRefFolders.current && cloudData.length === 0 && currentLocal.length > 0 && !snap.metadata.hasPendingWrites) {
          currentLocal.forEach(localF => setDoc(doc(foldersRef, localF.id), localF).catch(console.error));
          firstLoadRefFolders.current = false;
          return currentLocal;
        }
        firstLoadRefFolders.current = false;
        return cloudData;
      });
    }, console.error);

    const decksRef = collection(db, 'artifacts', appId, 'users', user.uid, 'decks');
    const unsubDecks = onSnapshot(decksRef, (snap) => {
      const cloudData = [];
      snap.forEach(dc => cloudData.push(dc.data()));
      const currentLocal = latestDecksRef.current || [];
      if (firstLoadRefDecks.current && cloudData.length === 0 && currentLocal.length > 0 && !snap.metadata.hasPendingWrites) {
        currentLocal.forEach(localD =>
          saveDeckToCloud({ db, appId, userId: user.uid, deck: localD }).catch(console.error)
        );
        firstLoadRefDecks.current = false;
        return;
      }
      firstLoadRefDecks.current = false;

      const seq = ++decksSnapshotSeqRef.current;
      hydrateDecksFromSnapshot({
        db,
        appId,
        userId: user.uid,
        rawCloudDecks: cloudData,
        currentLocalDecks: currentLocal,
      })
        .then((hydratedDecks) => {
          if (seq !== decksSnapshotSeqRef.current) return;
          setDecks(hydratedDecks);
        })
        .catch((err) => {
          console.error('Erro ao hidratar baralhos em chunks:', err);
          if (seq === decksSnapshotSeqRef.current) {
            setDecks(cloudData);
          }
        });
    }, console.error);

    const interestsRef = collection(db, 'artifacts', appId, 'users', user.uid, 'interests');
    const unsubInterests = onSnapshot(interestsRef, (snap) => {
      const cloudData = [];
      snap.forEach((itemDoc) => cloudData.push(itemDoc.data()));
      setInterests((currentLocal) => {
        if (
          firstLoadRefInterests.current &&
          cloudData.length === 0 &&
          currentLocal.length > 0 &&
          !snap.metadata.hasPendingWrites
        ) {
          currentLocal.forEach((localItem) => {
            const cleanItem = JSON.parse(JSON.stringify(localItem));
            setDoc(doc(interestsRef, localItem.id), cleanItem).catch(console.error);
          });
          firstLoadRefInterests.current = false;
          return currentLocal;
        }
        firstLoadRefInterests.current = false;
        return cloudData;
      });
    }, console.error);

    return () => { unsubProfile(); unsubFolders(); unsubDecks(); unsubInterests(); };
  }, [user]);

  useEffect(() => { 
    setReviewInteraction(null); 
    setTypedInput(''); 
    setEliminatedOptions(new Set()); 
    stopActiveSpeech();
    setIsSpeaking(false);
  }, [currentCardIndex, isFlipped, currentView]);

  const activeReviewCard = reviewQueue[currentCardIndex];
  const activeReviewDeck = validDecks.find(
    (d) => d.id === (activeReviewCard?._deckId || activeDeckId)
  );

  const resolveDeckWithFolderLang = (deckObj) => {
    if (!deckObj) return deckObj;
    if (
      deckObj.voiceLang &&
      deckObj.voiceLang !== 'auto' &&
      deckObj.voiceLang !== 'pt-BR'
    ) {
      return deckObj;
    }
    if (inferVoiceLangFromDeckName(deckObj.name)) return deckObj;
    let pid = deckObj.parentId;
    let depth = 0;
    while (pid && depth++ < 12) {
      const parentFolder = folders.find((f) => f.id === pid);
      if (!parentFolder) break;
      const folderLang = inferVoiceLangFromDeckName(parentFolder.name);
      if (folderLang) return { ...deckObj, voiceLang: folderLang };
      pid = parentFolder.parentId;
    }
    return deckObj;
  };

  const effectiveReviewDeck = resolveDeckWithFolderLang(activeReviewDeck);
  const effectiveReviewSpeechRate = normalizeSpeechRate(
    typeof activeReviewDeck?.speechRate === 'number'
      ? activeReviewDeck.speechRate
      : speechRate
  );

  const handleSelectSpeechRate = (nextRate) => {
    const safeRate = normalizeSpeechRate(nextRate);
    if (activeReviewDeck) {
      const updatedDeck = { ...activeReviewDeck, speechRate: safeRate };
      setDecks((prev) =>
        prev.map((d) => (d.id === activeReviewDeck.id ? updatedDeck : d))
      );
      updateDeckInCloud(updatedDeck);
    }
    setSpeechRate(safeRate);
    syncPreferencesToCloud({ speechRate: safeRate });
  };

  const speakCardText = (
    htmlContent,
    e,
    forcePlay = false,
    rateOverride = null,
    face = undefined
  ) => {
    if (e) e.stopPropagation();
    const rateToUse =
      typeof rateOverride === 'number' && Number.isFinite(rateOverride)
        ? rateOverride
        : effectiveReviewSpeechRate;
    const resolvedFace =
      face === 'front' || face === 'back'
        ? face
        : currentView === 'review'
        ? isFlipped
          ? 'back'
          : 'front'
        : 'front';
    speakSmartCardText({
      htmlContent,
      deck: effectiveReviewDeck,
      card: activeReviewCard,
      face: resolvedFace,
      rate: rateToUse,
      forcePlay,
      onStateChange: setIsSpeaking,
      onMessage: showToast,
    });
  };

  const speakDeckCard = (card, e) => {
    if (e) e.stopPropagation();
    const deckRate = normalizeSpeechRate(
      typeof activeDeck?.speechRate === 'number'
        ? activeDeck.speechRate
        : speechRate
    );
    speakSmartCardText({
      htmlContent: card?.front,
      deck: resolveDeckWithFolderLang(activeDeck),
      card,
      face: 'front',
      rate: deckRate,
      forcePlay: false,
      onStateChange: setIsSpeaking,
      onMessage: showToast,
    });
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const s = stateRef.current;
      if (!s || s.currentView !== 'review') return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
      
      if (e.code === 'Space') { 
        e.preventDefault(); 
        if (s.cardType === 'standard' && !s.isFlipped && reviewAdvanceRef.current) {
          reviewAdvanceRef.current();
        } else if (s.cardType === 'standard' || s.isFlipped) {
          setIsFlipped(prev => !prev); 
        }
      } 
      else if (s.isFlipped) {
        if (e.key === '1') s.handleAnswer(0); 
        if (e.key === '2') s.handleAnswer(1);
        if (e.key === '3') s.handleAnswer(2); 
        if (e.key === '4') s.handleAnswer(3);
      } else if (!s.isFlipped) {
        if (s.cardType === 'choice' && ['1','2','3','4','5','6'].includes(e.key)) {
          const idx = parseInt(e.key) - 1;
          const currentOptsLen = s.reviewQueue[s.currentCardIndex]?.options?.length || 4;
          if (idx < currentOptsLen && !eliminatedOptions.has(idx)) {
            s.handleInteractiveSubmit(idx);
          }
        }
        else if (s.cardType === 'tf') { 
          if (e.key === '1') s.handleInteractiveSubmit(true); 
          if (e.key === '2') s.handleInteractiveSubmit(false); 
        }
      }
      
      if ((e.key === 'z' || e.key === 'Z') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (s.handleUndo) s.handleUndo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [eliminatedOptions]); 

  const removeDeletedCardsFromActivity = (idsToRemoveSet) => {
    if (idsToRemoveSet.size === 0) return;
    setActivityMap(prev => {
      let hasChanges = false;
      const newMap = { ...prev };
      for (const dateStr in newMap) {
        const data = newMap[dateStr];
        if (Array.isArray(data)) {
          const filtered = data.filter(id => !idsToRemoveSet.has(id));
          if (filtered.length !== data.length) { newMap[dateStr] = filtered; hasChanges = true; }
        }
      }
      if (hasChanges) syncDataToCloud(newMap, null);
      return hasChanges ? newMap : prev;
    });
  };

  const getDailyCount = (dateStr) => {
    const data = activityMap[dateStr];
    if (!data) return 0;
    if (Array.isArray(data)) return data.length;
    return 0; 
  };

  const calculateStreak = () => {
    const todayStr = getTodayStr();
    const recoverySet = new Set(streakRecoveries || []);
    let streak = 0;
    const d = new Date();
    let loopSafeguard = 0;
    while (loopSafeguard < 3650) {
      loopSafeguard++;
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dy = String(d.getDate()).padStart(2, '0');
      const str = `${y}-${m}-${dy}`;
      const studiedOnDay = getDailyCount(str) > 0;

      if (studiedOnDay) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else if (str === todayStr) {
        // Hoje ainda sem estudo: não soma ao contador nem quebra a sequência de ontem
        d.setDate(d.getDate() - 1);
      } else if (recoverySet.has(str)) {
        // Dia recuperado: protege contra quebra, mas NÃO conta como dia estudado
        d.setDate(d.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const calculateLongestStreak = () => {
    const studiedSet = new Set(
      Object.keys(activityMap).filter((k) => getDailyCount(k) > 0)
    );
    if (studiedSet.size === 0) return 0;

    const recoverySet = new Set(streakRecoveries || []);
    const allDates = Array.from(new Set([...studiedSet, ...recoverySet])).sort();
    if (allDates.length === 0) return 0;

    let currentRun = studiedSet.has(allDates[0]) ? 1 : 0;
    let maxStreak = currentRun;

    for (let i = 1; i < allDates.length; i++) {
      const prevDate = new Date(allDates[i - 1] + 'T12:00:00');
      const currDate = new Date(allDates[i] + 'T12:00:00');
      const diffDays = Math.round((currDate - prevDate) / 86400000);
      if (diffDays === 1) {
        if (studiedSet.has(allDates[i])) {
          currentRun++;
        }
      } else if (diffDays > 1) {
        currentRun = studiedSet.has(allDates[i]) ? 1 : 0;
      }
      if (currentRun > maxStreak) maxStreak = currentRun;
    }
    return Math.max(maxStreak, calculateStreak());
  };

  const getRecoveriesCountForMonth = (yearMonthStr) => {
    return streakRecoveries.filter(d => d.startsWith(yearMonthStr)).length;
  };

  const confirmRecoverStreak = () => {
    if(!streakRecoveryDate) return;
    const yearMonthStr = streakRecoveryDate.substring(0, 7);
    
    if (getRecoveriesCountForMonth(yearMonthStr) >= 2) {
      showToast("Limite de 2 recuperações por mês atingido.", "error");
    } else {
      const newRecs = [...streakRecoveries, streakRecoveryDate];
      setStreakRecoveries(newRecs);
      syncDataToCloud(null, newRecs);
      showToast("Ofensiva recuperada com sucesso!");
    }
    setStreakRecoveryDate(null);
  };

  const getDecksInFolder = (folderId, visited = new Set()) => {
    if (visited.has(folderId)) return [];
    visited.add(folderId);
    let result = [];
    result.push(...validDecks.filter(d => d.parentId === folderId));
    folders.filter(f => f.parentId === folderId).forEach(sf => { result.push(...getDecksInFolder(sf.id, visited)); });
    return result;
  };

  const todayStrMemo = getTodayStr();
  const earliestActivityByCardId = useMemo(
    () => buildEarliestActivityMap(activityMap),
    [activityMap]
  );
  const todayActivityCardIds = useMemo(() => {
    const raw = activityMap?.[todayStrMemo];
    return new Set(Array.isArray(raw) ? raw.map((id) => String(id)) : []);
  }, [activityMap, todayStrMemo]);
  const currentWeekRangeMemo = useMemo(
    () => getCurrentWeekRange(),
    [todayStrMemo]
  );

  const deckStatsById = useMemo(() => {
    const map = new Map();
    for (const deck of validDecks) {
      map.set(
        deck.id,
        getDeckFractionalStats(deck, {
          folders,
          allDecks: validDecks,
          earliestActivityByCardId,
          todayActivityCardIds,
          globalDailyNewLimit: effectiveDailyNewLimit,
          globalNewDoneToday: newIntroducedTodayCount,
          todayStr: todayStrMemo,
          weekRange: currentWeekRangeMemo,
        })
      );
    }
    return map;
  }, [
    validDecks,
    folders,
    earliestActivityByCardId,
    todayActivityCardIds,
    effectiveDailyNewLimit,
    newIntroducedTodayCount,
    todayStrMemo,
    currentWeekRangeMemo,
  ]);

  const getDeckStatsForUI = (deck) => {
    if (deck?.id && deckStatsById.has(deck.id)) {
      return deckStatsById.get(deck.id);
    }
    return getDeckFractionalStats(deck, {
      folders,
      allDecks: validDecks,
      earliestActivityByCardId,
      todayActivityCardIds,
      globalDailyNewLimit: effectiveDailyNewLimit,
      globalNewDoneToday: newIntroducedTodayCount,
      todayStr: todayStrMemo,
      weekRange: currentWeekRangeMemo,
    });
  };

  const getFolderStats = (folderId) => {
    const childDecks = getDecksInFolder(folderId).filter((d) => !d.isIgnored);
    const summed = childDecks.reduce(
      (acc, d) => {
        const eff = getDeckStatsForUI(d).effectiveStats;
        acc.new += eff.new;
        acc.learning += eff.learning;
        acc.review += eff.review;
        acc.learned += eff.learned;
        acc.suspended += eff.suspended;
        return acc;
      },
      { new: 0, learning: 0, review: 0, learned: 0, suspended: 0 }
    );
    return applyDailyNewLimit(summed, remainingNewQuota);
  };

  const globalStats = useMemo(() => {
    const summed = validDecks
      .filter((d) => !d.isIgnored)
      .reduce(
        (acc, d) => {
          const eff = getDeckStatsForUI(d).effectiveStats;
          acc.new += eff.new;
          acc.learning += eff.learning;
          acc.review += eff.review;
          acc.learned += eff.learned;
          acc.suspended += eff.suspended;
          return acc;
        },
        { new: 0, learning: 0, review: 0, learned: 0, suspended: 0 }
      );
    return applyDailyNewLimit(summed, remainingNewQuota);
  }, [validDecks, deckStatsById, remainingNewQuota]);

  const getFolderPaths = (excludeFolderId = null) => {
    const paths = [];
    paths.push({ id: null, path: 'Raiz (Início)' });

    const traverse = (parentId, currentPath) => {
      folders.filter(f => f.parentId === parentId).forEach(f => {
        if (f.id === excludeFolderId) return; 
        const newPath = currentPath ? `${currentPath} > ${f.name}` : f.name;
        paths.push({ id: f.id, path: newPath });
        traverse(f.id, newPath);
      });
    };
    traverse(null, '');
    return paths;
  };

  const breadcrumbs = [];
  let currId = currentFolderId;
  const visitedCrumb = new Set();
  while (currId && !visitedCrumb.has(currId)) {
    visitedCrumb.add(currId);
    const f = folders.find(f => f.id === currId);
    if (f) { breadcrumbs.unshift(f); currId = f.parentId; } else break;
  }

  const updateDeckInCloud = (deckData) => {
    if (!isCloudUser) return;
    saveDeckToCloud({
      db,
      appId,
      userId: user.uid,
      deck: deckData,
    }).catch((e) => {
      console.error('Firebase sync error', e);
      if (e.message && e.message.toLowerCase().includes('exceeds the limit')) {
        showToast(
          'Falha ao sincronizar: Um cartão/lote excedeu o limite de tamanho (1MB). Reduza o tamanho das imagens.',
          'error'
        );
      } else {
        showToast('Erro ao sincronizar na nuvem.', 'error');
      }
    });
  };

  // Atualiza `latestDecksRef.current` sincronamente antes do `saveDeckToCloud` para
  // impedir que o `onSnapshot` intermediário do Firestore leia o estado anterior.
  const applyLocalDecksUpdate = (updater) => {
    const prevList = Array.isArray(latestDecksRef.current)
      ? latestDecksRef.current
      : decks;
    const nextList = updater(prevList);
    latestDecksRef.current = nextList;
    setDecks(nextList);
    return nextList;
  };

  const updateFolderInCloud = (folderData) => {
    if (!isCloudUser) return;
    const cleanData = JSON.parse(JSON.stringify(folderData));
    setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'folders', folderData.id), cleanData).catch(e => console.error("Firebase sync error", e));
  };

  const handleAddInterest = ({ title, category, status = 'want', notes, url }) => {
    const trimmedTitle = String(title || '').trim();
    if (!trimmedTitle) return;
    const nowTs = Date.now();
    const newItem = {
      id: `int-${nowTs}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmedTitle,
      category: category || 'other',
      status: status || 'want',
      ...(notes && String(notes).trim() ? { notes: String(notes).trim() } : {}),
      ...(url && String(url).trim() ? { url: String(url).trim() } : {}),
      createdAt: nowTs,
      updatedAt: nowTs,
    };
    setInterests((prev) => [newItem, ...prev]);
    if (isCloudUser) {
      const cleanData = JSON.parse(JSON.stringify(newItem));
      setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'interests', newItem.id),
        cleanData
      ).catch((e) => {
        console.error('Firebase sync error (interests):', e);
        showToast('Erro ao salvar interesse na nuvem.', 'error');
      });
    }
    showToast('Interesse adicionado!');
  };

  const handleUpdateInterest = (updatedItem) => {
    if (!updatedItem?.id) return;
    const cleanItem = {
      id: updatedItem.id,
      title: String(updatedItem.title || '').trim(),
      category: updatedItem.category || 'other',
      status: updatedItem.status || 'want',
      createdAt: updatedItem.createdAt || Date.now(),
      updatedAt: updatedItem.updatedAt || Date.now(),
      ...(updatedItem.notes && String(updatedItem.notes).trim()
        ? { notes: String(updatedItem.notes).trim() }
        : {}),
      ...(updatedItem.url && String(updatedItem.url).trim()
        ? { url: String(updatedItem.url).trim() }
        : {}),
    };
    setInterests((prev) =>
      prev.map((item) => (item.id === cleanItem.id ? cleanItem : item))
    );
    if (isCloudUser) {
      setDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'interests', cleanItem.id),
        JSON.parse(JSON.stringify(cleanItem))
      ).catch((e) => {
        console.error('Firebase sync error (interests):', e);
        showToast('Erro ao atualizar interesse na nuvem.', 'error');
      });
    }
  };

  const handleDeleteInterest = (id) => {
    if (!id) return;
    setInterests((prev) => prev.filter((item) => item.id !== id));
    if (isCloudUser) {
      deleteDoc(
        doc(db, 'artifacts', appId, 'users', user.uid, 'interests', id)
      ).catch((e) => {
        console.error('Firebase delete error (interests):', e);
        showToast('Erro ao excluir interesse na nuvem.', 'error');
      });
    }
    showToast('Interesse removido.');
  };

  const toggleIgnoreDeck = (deck, e) => {
    e.stopPropagation();
    const updatedDeck = { ...deck, isIgnored: !deck.isIgnored };
    setDecks(prev => prev.map(d => d.id === deck.id ? updatedDeck : d));
    updateDeckInCloud(updatedDeck);
    showToast(updatedDeck.isIgnored ? "Baralho ignorado das estatísticas." : "Baralho reativado.");
  };

  const startReview = (
    deckId,
    forceAll = false,
    folderId = null,
    studyAllGlobal = false
  ) => {
    let dueCards = [];
    let selectedOrder = 'random';
    let hitNewCapOnly = false;

    const collectDueForDeck = (deck, globalQuotaLeft) => {
      if (forceAll) {
        return {
          cards: (deck.cards || [])
            .filter((c) => !c.isSuspended)
            .map((c) => ({ ...c, _deckId: deck.id })),
          newTaken: 0,
          blockedByCap: false,
        };
      }

      const fractional = getDeckStatsForUI(deck);
      let deckQuota = fractional.remainingNewQuota;
      if (globalQuotaLeft !== null) {
        deckQuota =
          deckQuota === null
            ? globalQuotaLeft
            : Math.min(deckQuota, globalQuotaLeft);
      }

      const allDue = (deck.cards || []).filter(
        (c) => !isCardBuried(c) && checkCardDue(c)
      );
      const siblingGroupsToday = getSiblingGroupsStudiedToday(
        deck.cards,
        todayActivityCardIds
      );
      const dueRest = allDue
        .filter((c) => c.state !== 0 && !!c.reviews)
        .map((c) => ({ ...c, _deckId: deck.id }));
      const rawDueNew = allDue.filter(
        (c) =>
          (c.state === 0 || !c.reviews) &&
          !(c.siblingGroupId && siblingGroupsToday.has(c.siblingGroupId))
      );
      const selectedNew = selectFractionalNewCards(
        rawDueNew,
        deckQuota,
        siblingGroupsToday
      ).map((c) => ({ ...c, _deckId: deck.id }));

      return {
        cards: [...dueRest, ...selectedNew],
        newTaken: selectedNew.length,
        blockedByCap:
          dueRest.length === 0 &&
          rawDueNew.length > 0 &&
          selectedNew.length === 0,
      };
    };

    if (studyAllGlobal) {
      const decksToStudy = validDecks.filter((d) => !d.isIgnored);
      let globalLeft = remainingNewQuota;
      decksToStudy.forEach((deck) => {
        const res = collectDueForDeck(deck, globalLeft);
        dueCards.push(...res.cards);
        if (globalLeft !== null) {
          globalLeft = Math.max(0, globalLeft - res.newTaken);
        }
        if (res.blockedByCap) hitNewCapOnly = true;
      });
      setActiveDeckId(null);
    } else if (folderId) {
      const decksToStudy = getDecksInFolder(folderId).filter(
        (d) => !d.isIgnored
      );
      let globalLeft = remainingNewQuota;
      decksToStudy.forEach((deck) => {
        const res = collectDueForDeck(deck, globalLeft);
        dueCards.push(...res.cards);
        if (globalLeft !== null) {
          globalLeft = Math.max(0, globalLeft - res.newTaken);
        }
        if (res.blockedByCap) hitNewCapOnly = true;
      });
      setActiveDeckId(null);
    } else {
      const deck = validDecks.find((d) => d.id === deckId);
      if (!deck || deck.isIgnored) {
        if (deck?.isIgnored) showToast("Este baralho está ignorado.", "info");
        return;
      }
      selectedOrder = deck.cardOrder || 'random';
      const res = collectDueForDeck(deck, null);
      dueCards.push(...res.cards);
      if (res.blockedByCap) hitNewCapOnly = true;
      setActiveDeckId(deckId);
    }

    if (dueCards.length === 0) {
      showToast(
        !forceAll && hitNewCapOnly
          ? "Limite de cartões novos atingido! O restante segue na fila de espera — use Estudo Livre se quiser adiantar."
          : "Sem cartões para estudar aqui.",
        "info"
      );
      return;
    }

    let orderedQueue = [...dueCards];
    if (selectedOrder === 'hardest') {
      // Pré-embaralha para variar empates de dificuldade (incluindo cartões novos)
      orderedQueue = shuffleFisherYates(orderedQueue).sort(
        (a, b) => (Number(b.difficulty) || 5) - (Number(a.difficulty) || 5)
      );
    } else if (selectedOrder === 'sequential') {
      orderedQueue = orderedQueue
        .map((card, idx) => ({ card, idx }))
        .sort((a, b) => {
          const orderA =
            typeof a.card.order === 'number' && Number.isFinite(a.card.order)
              ? a.card.order
              : a.idx + 1;
          const orderB =
            typeof b.card.order === 'number' && Number.isFinite(b.card.order)
              ? b.card.order
              : b.idx + 1;
          if (orderA !== orderB) return orderA - orderB;
          return a.idx - b.idx;
        })
        .map((x) => x.card);
    } else {
      // A liberação diária já selecionou os novos na ordem curricular (HSK 1 → 4).
      // Na apresentação da sessão, embaralha toda a fila (revisões + novos liberados hoje)
      // com Fisher-Yates e mantém essa ordem estável até a sessão terminar.
      orderedQueue = shuffleFisherYates(orderedQueue);
    }

    setReviewSessionMode(forceAll ? 'free' : 'regular');
    setReviewQueue(orderedQueue);
    setCurrentCardIndex(0); setIsFlipped(false); setSessionStats({ reviewed: 0, correct: 0 });
    setReviewHistory([]); 
    setCurrentView('review');
  };

  const openCustomStudyModal = (
    sourceType = 'all',
    sourceId = null,
    presetOverride = 'cram'
  ) => {
    setCustomStudyConfig({
      sourceType,
      sourceId,
      preset: presetOverride || 'cram',
      cardType: 'all',
      tag: 'all',
      limit: 20,
      invertCards: false,
    });
    setIsCustomStudyModalOpen(true);
  };

  const getFilteredCustomStudyCards = (config = customStudyConfig) => {
    let sourceDecks = [];
    if (config.sourceType === 'deck' && config.sourceId) {
      const d = validDecks.find(x => x.id === config.sourceId);
      if (d) sourceDecks = [d];
    } else if (config.sourceType === 'folder' && config.sourceId) {
      sourceDecks = getDecksInFolder(config.sourceId).filter(d => !d.isIgnored);
    } else {
      sourceDecks = validDecks.filter(d => !d.isIgnored);
    }

    let pool = [];
    const fractionalByDeckId = new Map();
    sourceDecks.forEach(deck => {
      fractionalByDeckId.set(deck.id, getDeckStatsForUI(deck));
      (deck.cards || []).forEach(c => {
        if (c.isSuspended) return;
        pool.push({ ...c, _deckId: deck.id });
      });
    });

    const isWaitingFutureCard = (card) => {
      const fractional = fractionalByDeckId.get(card._deckId);
      if (!fractional) return false;
      return isCardLockedInWaitingQueue(card, fractional);
    };

    if (config.preset === 'leeches') {
      pool = pool.filter(c => isCardLeech(c));
    } else if (config.preset === 'unlearned') {
      // Considera apenas cartões já iniciados ou novos já liberados hoje (ignora fila de espera futura)
      pool = pool.filter(c => isCardUnlearned(c) && !isWaitingFutureCard(c));
    } else if (config.preset === 'new_only') {
      // Considera apenas novos já liberados até hoje pela cota diária (ignora fila de espera futura)
      pool = pool.filter(c => (c.state === 0 || !c.reviews) && !isWaitingFutureCard(c));
    } else if (config.preset === 'review_only') {
      pool = pool.filter(c => !isCardUnlearned(c) && checkCardDue(c));
    } else if (config.preset === 'interactive') {
      pool = pool.filter(c => ['choice', 'tf', 'typing'].includes(c.type || 'standard'));
    } else if (config.preset === 'due_only') {
      pool = pool.filter(c => checkCardDue(c) && !isWaitingFutureCard(c));
    }

    if (config.cardType !== 'all') {
      if (config.cardType === 'choice_tf') {
        pool = pool.filter(c => c.type === 'choice' || c.type === 'tf');
      } else {
        pool = pool.filter(c => (c.type || 'standard') === config.cardType);
      }
    }

    if (config.tag !== 'all') {
      pool = pool.filter(c => Array.isArray(c.tags) && c.tags.includes(config.tag));
    }

    return pool;
  };

  const handleStartCustomStudy = (e) => {
    if (e) e.preventDefault();
    const matched = getFilteredCustomStudyCards(customStudyConfig);
    if (matched.length === 0) {
      showToast("Nenhum cartão encontrado com esses filtros.", "info");
      return;
    }

    const shuffled = shuffleFisherYates(matched);
    const sliced = customStudyConfig.limit > 0 ? shuffled.slice(0, customStudyConfig.limit) : shuffled;
    const finalQueue = customStudyConfig.invertCards
      ? sliced.map((c) => {
          if ((c.type || 'standard') === 'standard' && c.back && c.back.trim() !== '') {
            return { ...c, front: c.back, back: c.front, audioOnly: false, audioOnlyFront: false };
          }
          return c;
        })
      : sliced;

    if (customStudyConfig.sourceType === 'deck' && customStudyConfig.sourceId) {
      setActiveDeckId(customStudyConfig.sourceId);
    } else {
      setActiveDeckId(null);
    }

    setReviewSessionMode('custom');
    setReviewQueue(finalQueue);
    setCurrentCardIndex(0);
    setIsFlipped(false);
    setSessionStats({ reviewed: 0, correct: 0 });
    setReviewHistory([]);
    setIsCustomStudyModalOpen(false);
    setCurrentView('review');
    showToast(`Treino personalizado iniciado (${finalQueue.length} cartões)!`);
  };

  const handleAnswer = (quality) => {
    const currentCard = reviewQueue[currentCardIndex];
    if (!currentCard) return;
    const wasNewCard = currentCard.state === 0 || !currentCard.reviews;

    const updatedCard = calculateNextReview(
      currentCard,
      quality,
      desiredRetention,
      learningSteps
    );
    const cType = currentCard.type || 'standard';
    if (cType !== 'standard' && reviewInteraction !== null) {
      let wasCorrect = false;
      if (cType === 'choice') wasCorrect = reviewInteraction === currentCard.correctOption;
      else if (cType === 'tf') wasCorrect = reviewInteraction === (currentCard.isTrue !== false);
      else if (cType === 'typing') {
        wasCorrect = String(reviewInteraction).trim().toLowerCase() === String(currentCard.typeAnswer || '').trim().toLowerCase();
      }
      const prevInteractive = currentCard.interactiveStats || { attempts: 0, correct: 0 };
      updatedCard.interactiveStats = {
        attempts: (prevInteractive.attempts || 0) + 1,
        correct: (prevInteractive.correct || 0) + (wasCorrect ? 1 : 0)
      };
    }

    const targetDeckId = currentCard._deckId || activeDeckId;
    const targetDeck = validDecks.find(d => d.id === targetDeckId);

    // Auto-Bury Siblings: enterra cartões irmãos com o mesmo siblingGroupId até o início de amanhã
    const siblingGroupId = currentCard.siblingGroupId;
    const tomorrowStart = getStartOfTomorrowTimestamp();
    const buriedSiblingsSnapshot = [];
    const buriedSiblingIds = new Set();
    let newlyBuriedCount = 0;

    if (siblingGroupId) {
      validDecks.forEach((d) => {
        (d.cards || []).forEach((c) => {
          if (
            c.id !== currentCard.id &&
            c.siblingGroupId === siblingGroupId &&
            !c.isSuspended
          ) {
            buriedSiblingIds.add(c.id);
            if (!isCardBuried(c)) {
              newlyBuriedCount++;
            }
            buriedSiblingsSnapshot.push({
              deckId: d.id,
              cardId: c.id,
              prevBuriedUntil: c.buriedUntil ?? null,
            });
          }
        });
      });
    }

    setReviewHistory((prev) => [
      ...prev,
      {
        card: currentCard,
        index: currentCardIndex,
        queue: [...reviewQueue],
        quality,
        sessionStats: { ...sessionStats },
        buriedSiblings: buriedSiblingsSnapshot,
      },
    ]);

    const cleanUpdatedCard = { ...updatedCard };
    delete cleanUpdatedCard._deckId;
    if (targetDeck && customStudyConfig.invertCards) {
      const originalCard = targetDeck.cards.find((c) => c.id === updatedCard.id);
      if (originalCard) {
        cleanUpdatedCard.front = originalCard.front;
        cleanUpdatedCard.back = originalCard.back;
        cleanUpdatedCard.audioOnly = originalCard.audioOnly;
        cleanUpdatedCard.audioOnlyFront = originalCard.audioOnlyFront;
      }
    }

    const affectedDeckIds = new Set(buriedSiblingsSnapshot.map((s) => s.deckId));
    if (targetDeck) affectedDeckIds.add(targetDeck.id);

    if (affectedDeckIds.size > 0) {
      const transformDeck = (d) => {
        if (!affectedDeckIds.has(d.id)) return d;
        return {
          ...d,
          cards: (d.cards || []).map((c) => {
            if (d.id === targetDeckId && c.id === updatedCard.id) {
              return cleanUpdatedCard;
            }
            if (buriedSiblingIds.has(c.id)) {
              return { ...c, buriedUntil: tomorrowStart };
            }
            return c;
          }),
        };
      };
      const updatedDecksToSync = decks
        .filter((d) => affectedDeckIds.has(d.id))
        .map(transformDeck);
      setDecks((prev) => prev.map(transformDeck));
      updatedDecksToSync.forEach((d) => updateDeckInCloud(d));
    }

    setSessionStats(prev => ({ reviewed: prev.reviewed + 1, correct: prev.correct + (quality > 0 ? 1 : 0) }));
    const todayStr = getTodayStr();
    if (wasNewCard) {
      setNewCardsToday((prev) => {
        const next = {
          date: todayStr,
          count: (prev.date === todayStr ? prev.count : 0) + 1,
        };
        syncPreferencesToCloud({ newCardsToday: next });
        return next;
      });
    }
    const currentDayData = Array.isArray(activityMap[todayStr]) ? activityMap[todayStr] : [];
    const newActivityMap = { ...activityMap, [todayStr]: [...currentDayData, updatedCard.id] };
    
    setActivityMap(newActivityMap); syncDataToCloud(newActivityMap, null);

    // Remove irmãos enterrados do restante da fila ativa da sessão
    let removedUpcomingNewCount = 0;
    let newQueue =
      buriedSiblingIds.size > 0
        ? reviewQueue.filter((c, idx) => {
            if (idx <= currentCardIndex) return true;
            if (buriedSiblingIds.has(c.id)) {
              if ((c.state === 0 || !c.reviews) && (c._deckId || activeDeckId) === targetDeckId) {
                removedUpcomingNewCount++;
              }
              return false;
            }
            return true;
          })
        : [...reviewQueue];

    // Se um cartão novo irmão foi enterrado durante a sessão regular, preenche a vaga
    // com o próximo cartão inédito da fila sequencial (irmão enterrado nunca consome cota)
    if (
      reviewSessionMode === 'regular' &&
      removedUpcomingNewCount > 0 &&
      targetDeck
    ) {
      const queuedIds = new Set(newQueue.map((c) => c.id));
      const excludedGroups = getSiblingGroupsStudiedToday(
        targetDeck.cards,
        new Set([...todayActivityCardIds, updatedCard.id])
      );
      if (siblingGroupId) excludedGroups.add(siblingGroupId);
      newQueue.forEach((c, idx) => {
        if (idx > currentCardIndex && c.siblingGroupId) {
          excludedGroups.add(c.siblingGroupId);
        }
      });

      const candidateNew = (targetDeck.cards || []).filter(
        (c) =>
          c &&
          c.id !== updatedCard.id &&
          !queuedIds.has(c.id) &&
          !buriedSiblingIds.has(c.id) &&
          !c.isSuspended &&
          !isCardBuried(c) &&
          (c.state === 0 || !c.reviews) &&
          !(c.siblingGroupId && excludedGroups.has(c.siblingGroupId)) &&
          checkCardDue(c)
      );

      const replacements = selectFractionalNewCards(
        candidateNew,
        removedUpcomingNewCount,
        excludedGroups
      ).map((c) => ({ ...c, _deckId: targetDeck.id }));

      if (replacements.length > 0) {
        newQueue.push(...replacements);
      }
    }

    if (quality === 0) {
      newQueue = insertMissedCardAhead(newQueue, currentCardIndex, {
        ...updatedCard,
        _deckId: currentCard._deckId,
      });
    }

    if (newlyBuriedCount > 0) {
      showToast(
        newlyBuriedCount === 1
          ? 'Cartão irmão enterrado até amanhã.'
          : `${newlyBuriedCount} cartões irmãos enterrados até amanhã.`,
        'info'
      );
    }

    if (currentCardIndex + 1 < newQueue.length) {
      setReviewQueue(newQueue);
      setIsFlipped(false);
      setCurrentCardIndex((prev) => prev + 1);
    } else {
      setReviewQueue(newQueue);
      setCurrentView('finished');
    }
  };

  const handleUndo = () => {
    if (reviewHistory.length === 0) return;
    const lastState = reviewHistory[reviewHistory.length - 1];
    const wasNewCard = lastState.card.state === 0 || !lastState.card.reviews;
    const targetDeckId = lastState.card._deckId || activeDeckId;
    const targetDeck = validDecks.find(d => d.id === targetDeckId);

    const buriedSiblings = Array.isArray(lastState.buriedSiblings)
      ? lastState.buriedSiblings
      : [];
    const siblingRestoreMap = new Map(
      buriedSiblings.map((s) => [s.cardId, s.prevBuriedUntil ?? null])
    );
    const affectedDeckIds = new Set(buriedSiblings.map((s) => s.deckId));
    if (targetDeck) affectedDeckIds.add(targetDeck.id);

    const cleanOldCard = { ...lastState.card };
    delete cleanOldCard._deckId;
    if (targetDeck && customStudyConfig.invertCards) {
      const originalCard = targetDeck.cards.find((c) => c.id === cleanOldCard.id);
      if (originalCard) {
        cleanOldCard.front = originalCard.front;
        cleanOldCard.back = originalCard.back;
        cleanOldCard.audioOnly = originalCard.audioOnly;
        cleanOldCard.audioOnlyFront = originalCard.audioOnlyFront;
      }
    }

    if (affectedDeckIds.size > 0) {
      const restoreDeck = (d) => {
        if (!affectedDeckIds.has(d.id)) return d;
        return {
          ...d,
          cards: (d.cards || []).map((c) => {
            if (d.id === targetDeckId && c.id === cleanOldCard.id) {
              return cleanOldCard;
            }
            if (siblingRestoreMap.has(c.id)) {
              return { ...c, buriedUntil: siblingRestoreMap.get(c.id) };
            }
            return c;
          }),
        };
      };
      const restoredDecksToSync = decks
        .filter((d) => affectedDeckIds.has(d.id))
        .map(restoreDeck);
      setDecks((prev) => prev.map(restoreDeck));
      restoredDecksToSync.forEach((d) => updateDeckInCloud(d));
    }

    const todayStr = getTodayStr();
    if (wasNewCard) {
      setNewCardsToday((prev) => {
        const next = {
          date: todayStr,
          count: prev.date === todayStr ? Math.max(0, prev.count - 1) : 0,
        };
        syncPreferencesToCloud({ newCardsToday: next });
        return next;
      });
    }
    if (Array.isArray(activityMap[todayStr])) {
      const currentList = [...activityMap[todayStr]];
      const lastIdx = currentList.lastIndexOf(lastState.card.id);
      if (lastIdx !== -1) {
        currentList.splice(lastIdx, 1);
        const newActivityMap = { ...activityMap, [todayStr]: currentList };
        setActivityMap(newActivityMap);
        syncDataToCloud(newActivityMap, null);
      }
    }

    setSessionStats(lastState.sessionStats); setReviewQueue(lastState.queue); setCurrentCardIndex(lastState.index);
    setIsFlipped(true); setReviewHistory(prev => prev.slice(0, -1));
  };

  const handleDeleteReviewCard = () => {
    const currentCard = reviewQueue[currentCardIndex];
    if (!currentCard) return;

    stopActiveSpeech();
    setIsSpeaking(false);

    const freshestDecks = Array.isArray(latestDecksRef.current)
      ? latestDecksRef.current
      : decks;
    const preferredDeckId = currentCard._deckId || activeDeckId;
    const currentDeck =
      freshestDecks.find(
        (d) =>
          d.id === preferredDeckId &&
          Array.isArray(d.cards) &&
          d.cards.some((c) => c.id === currentCard.id)
      ) ||
      freshestDecks.find(
        (d) => Array.isArray(d.cards) && d.cards.some((c) => c.id === currentCard.id)
      ) ||
      freshestDecks.find((d) => d.id === preferredDeckId);

    if (!currentDeck) return;

    const updatedDeck = {
      ...currentDeck,
      cards: (currentDeck.cards || []).filter((c) => c.id !== currentCard.id),
    };
    applyLocalDecksUpdate((prev) =>
      prev.map((d) => (d.id === currentDeck.id ? updatedDeck : d))
    );
    updateDeckInCloud(updatedDeck);
    removeDeletedCardsFromActivity(new Set([currentCard.id]));

    if (editingCardId === currentCard.id) {
      resetCardForm();
    }
    setSelectedCardIds((prev) => {
      if (!prev.has(currentCard.id)) return prev;
      const next = new Set(prev);
      next.delete(currentCard.id);
      return next;
    });

    const removedBeforeCurrent = reviewQueue
      .slice(0, currentCardIndex)
      .filter((c) => c.id === currentCard.id).length;
    const newQueue = reviewQueue.filter((c) => c.id !== currentCard.id);

    if (newQueue.length === 0) {
      setReviewQueue([]);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setReviewInteraction(null);
      setTypedInput('');
      setEliminatedOptions(new Set());
      setCurrentView('finished');
    } else {
      const nextIndex = Math.min(
        Math.max(0, currentCardIndex - removedBeforeCurrent),
        newQueue.length - 1
      );
      setReviewQueue(newQueue);
      setCurrentCardIndex(nextIndex);
      setIsFlipped(false);
      setReviewInteraction(null);
      setTypedInput('');
      setEliminatedOptions(new Set());
    }
    setReviewHistory([]);
    showToast('Cartão excluído com sucesso!');
  };

  const handleBuryReviewCard = () => {
    const currentCard = reviewQueue[currentCardIndex];
    const targetDeckId = currentCard._deckId || activeDeckId;
    const currentDeck = validDecks.find(d => d.id === targetDeckId);
    if (!currentDeck || !currentCard) return;

    const buriedUntil = getStartOfTomorrowTimestamp();

    const updatedDeck = {
      ...currentDeck,
      cards: currentDeck.cards.map(c => c.id === currentCard.id ? { ...c, buriedUntil } : c)
    };
    setDecks(prev => prev.map(d => d.id === currentDeck.id ? updatedDeck : d));
    updateDeckInCloud(updatedDeck);

    const newQueue = reviewQueue.filter((_, idx) => idx !== currentCardIndex);
    if (newQueue.length === 0 || currentCardIndex >= newQueue.length) {
      if (newQueue.length === 0) setCurrentView('finished');
      else setCurrentCardIndex(newQueue.length - 1);
    }
    setReviewQueue(newQueue);
    setIsFlipped(false); setReviewInteraction(null); setTypedInput(''); setEliminatedOptions(new Set());
    showToast("Cartão enterrado até amanhã!");
  };

  const handleSuspendReviewCard = () => {
    const currentCard = reviewQueue[currentCardIndex];
    const targetDeckId = currentCard._deckId || activeDeckId;
    const currentDeck = validDecks.find(d => d.id === targetDeckId);
    if (!currentDeck || !currentCard) return;

    const updatedDeck = {
      ...currentDeck,
      cards: currentDeck.cards.map(c => c.id === currentCard.id ? { ...c, isSuspended: true } : c)
    };
    setDecks(prev => prev.map(d => d.id === currentDeck.id ? updatedDeck : d));
    updateDeckInCloud(updatedDeck);

    const newQueue = reviewQueue.filter((_, idx) => idx !== currentCardIndex);
    if (newQueue.length === 0 || currentCardIndex >= newQueue.length) {
      if (newQueue.length === 0) setCurrentView('finished');
      else setCurrentCardIndex(newQueue.length - 1);
    }
    setReviewQueue(newQueue);
    setIsFlipped(false); setReviewInteraction(null); setTypedInput(''); setEliminatedOptions(new Set());
    showToast("Cartão suspenso! Você pode reativá-lo no baralho.");
  };

  const toggleSuspendCard = (cardId) => {
    if (!activeDeck) return;
    let newlySuspended = false;
    const updatedCards = (activeDeck.cards || []).map(c => {
      if (c.id === cardId) {
        newlySuspended = !c.isSuspended;
        return { ...c, isSuspended: newlySuspended, buriedUntil: null };
      }
      return c;
    });
    const updatedDeck = { ...activeDeck, cards: updatedCards };
    setDecks(prev => prev.map(d => d.id === activeDeck.id ? updatedDeck : d));
    updateDeckInCloud(updatedDeck);
    showToast(newlySuspended ? "Cartão suspenso." : "Cartão reativado!");
  };

  const handleExportJSON = () => {
    try {
      buildExportJSONFile({
        dailyGoal,
        dailyNewLimit: effectiveDailyNewLimit,
        learningSteps,
        desiredRetention,
        folders,
        decks,
        activityMap,
        streakRecoveries,
        calendarEvents,
      });
      showToast("Backup (.json) exportado com sucesso!");
    } catch (err) {
      showToast("Erro ao exportar backup.", "error");
    }
  };

  const handleExportCSV = () => {
    try {
      buildExportCSVFile(validDecks);
      showToast("Planilha (.csv) exportada com sucesso!");
    } catch (err) {
      showToast("Erro ao exportar CSV.", "error");
    }
  };

  const handleRestoreBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (!parsed || (!Array.isArray(parsed.decks) && !Array.isArray(parsed.folders))) {
          throw new Error("Formato de backup inválido.");
        }
        const restoredFolders = Array.isArray(parsed.folders) ? parsed.folders : [];
        const restoredDecks = Array.isArray(parsed.decks) ? parsed.decks : [];
        const restoredActivity = parsed.activityMap && typeof parsed.activityMap === 'object' ? parsed.activityMap : activityMap;
        const restoredRecoveries = Array.isArray(parsed.streakRecoveries) ? parsed.streakRecoveries : streakRecoveries;
        const restoredCalendarEvents =
          parsed.calendarEvents &&
          typeof parsed.calendarEvents === 'object' &&
          !Array.isArray(parsed.calendarEvents)
            ? parsed.calendarEvents
            : calendarEvents;
        const restoredGoal = parsed.dailyGoal ? parseInt(parsed.dailyGoal) : dailyGoal;
        const restoredNewLimit =
          typeof parsed.dailyNewLimit === 'number'
            ? Math.max(0, parsed.dailyNewLimit)
            : effectiveDailyNewLimit;
        const restoredSteps = Array.isArray(parsed.learningSteps)
          ? parseLearningSteps(parsed.learningSteps)
          : learningSteps;
        const restoredRetention = parsed.desiredRetention ? clamp(parseFloat(parsed.desiredRetention), 0.75, 0.97) : desiredRetention;

        const restoredTheme =
          typeof parsed.ambientTheme === 'string' &&
          AMBIENT_THEMES.some((t) => t.id === parsed.ambientTheme)
            ? parsed.ambientTheme
            : ambientTheme;

        setFolders(restoredFolders);
        setDecks(restoredDecks);
        setActivityMap(restoredActivity);
        setStreakRecoveries(restoredRecoveries);
        setAmbientTheme(restoredTheme);
        setDailyGoal(restoredGoal);
        setDailyNewLimit(restoredNewLimit);
        setLearningSteps(restoredSteps);
        setLearningStepsInput(restoredSteps.join(', '));
        setDesiredRetention(restoredRetention);
        handleUpdateCalendarEvents(restoredCalendarEvents);

        const restoreTs = Date.now();
        try {
          localStorage.setItem(STORAGE_PREFS_TS_KEY, String(restoreTs));
        } catch (e) {}

        if (isCloudUser) {
          restoredFolders.forEach(f => updateFolderInCloud(f));
          restoredDecks.forEach(d => updateDeckInCloud(d));
          setDoc(
            doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'),
            {
              activityMap: restoredActivity,
              streakRecoveries: restoredRecoveries,
              calendarEvents: restoredCalendarEvents,
              calendarUpdatedAt: restoreTs,
              ambientTheme: restoredTheme,
              dailyGoal: restoredGoal,
              dailyNewLimit: restoredNewLimit,
              learningSteps: restoredSteps,
              desiredRetention: restoredRetention,
              preferencesUpdatedAt: restoreTs
            },
            {
              mergeFields: [
                'activityMap',
                'streakRecoveries',
                'calendarEvents',
                'calendarUpdatedAt',
                'ambientTheme',
                'dailyGoal',
                'dailyNewLimit',
                'learningSteps',
                'desiredRetention',
                'preferencesUpdatedAt'
              ]
            }
          ).catch(console.error);
        }
        setIsSettingsOpen(false);
        showToast(`Backup restaurado! (${restoredDecks.length} baralhos)`);
      } catch (err) {
        showToast("Arquivo de backup inválido ou corrompido.", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = null;
  };

  const handleInteractiveSubmit = (val) => { 
    const finalVal = typeof val === 'string' ? val.trim() : val;
    setReviewInteraction(finalVal); 
    setIsFlipped(true); 
  };

  const toggleEliminateOption = (idx) => {
    setEliminatedOptions(prev => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  };

  const toggleCardSelection = (id) => {
    setSelectedCardIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const updateChoiceOption = (idx, value) => { const newOpts = [...choiceOptions]; newOpts[idx] = value; setChoiceOptions(newOpts); };

  const addChoiceOption = () => { if (choiceOptions.length < 6) setChoiceOptions([...choiceOptions, '']); };

  const removeChoiceOption = (idx) => {
    if (choiceOptions.length > 2) {
      const newOpts = choiceOptions.filter((_, i) => i !== idx);
      setChoiceOptions(newOpts);
      if (correctOption === idx) setCorrectOption(0);
      else if (correctOption > idx) setCorrectOption(correctOption - 1);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    const finalGoal = dailyGoal || 50;
    const finalNewLimit = Math.max(0, Number(dailyNewLimit) || 0);
    const finalSteps = parseLearningSteps(learningStepsInput);
    const finalRetention = clamp(Number(desiredRetention) || 0.90, 0.75, 0.97);
    setDailyGoal(finalGoal);
    setDailyNewLimit(finalNewLimit);
    setLearningSteps(finalSteps);
    setLearningStepsInput(finalSteps.join(', '));
    setDesiredRetention(finalRetention);
    setIsSettingsOpen(false);
    syncPreferencesToCloud({
      ambientTheme,
      dailyGoal: finalGoal,
      dailyNewLimit: finalNewLimit,
      learningSteps: finalSteps,
      desiredRetention: finalRetention,
      speechRate,
      sortMode,
      reportPeriod,
      forecastPeriod,
      reportSelectedDeckIds,
    });
    showToast("Configurações salvas!");
  };

  const processAnkiImport = async (file) => {
    try {
      const { newFolders, newDecks, importedCount } = await parseAnkiPackage(
        file,
        currentFolderId,
        folders,
        setImportProgress
      );
      if (newFolders.length > 0) {
        setFolders(prev => [...prev, ...newFolders]);
        newFolders.forEach(f => updateFolderInCloud(f));
      }
      if (newDecks.length > 0) {
        setDecks(prev => [...prev, ...newDecks]);
        newDecks.forEach(d => updateDeckInCloud(d));
      }
      if (importedCount > 0) showToast(`${importedCount} cartões importados!`);
      else showToast("Nenhum cartão lido.", "error");
    } catch (e) {
      showToast(`Erro: ${e.message}`, "error");
    } finally {
      setIsImporting(false);
      setImportProgress('');
    }
  };

  const processTextImport = (file) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const newDeck = parseTextImportContent(
          String(evt.target?.result || ''),
          file.name,
          currentFolderId
        );
        if (newDeck) {
          setDecks(prev => [...prev, newDeck]);
          updateDeckInCloud(newDeck);
          showToast(`${newDeck.cards.length} cartões importados!`);
        }
      } catch (err) {
        showToast(err.message || 'Ficheiro binário não suportado.', 'error');
      } finally {
        setIsImporting(false);
      }
    };
    reader.readAsText(file);
  };

  const handleUniversalImport = async (e) => {
    const file = e.target.files[0]; if (!file) return; setIsImporting(true);
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'colpkg' || ext === 'apkg' || ext === 'zip') await processAnkiImport(file); else processTextImport(file);
    e.target.value = null; 
  };

  const openCreateModal = (
    type: 'folder' | 'deck',
    parentIdOverride: string | null = currentFolderId
  ) => {
    setNewItemName('');
    setNewItemDesc('');
    setNewItemIcon('');
    setNewItemCardStyle('glass');
    setNewItemBadge('');
    setNewItemPinned(false);
    const resolvedParentLang = (() => {
      let pid = parentIdOverride ?? null;
      let depth = 0;
      while (pid && depth++ < 12) {
        const pf = folders.find((f) => f.id === pid);
        if (!pf) break;
        const lang = inferVoiceLangFromDeckName(pf.name);
        if (lang) return lang;
        pid = pf.parentId;
      }
      return null;
    })();
    const isParentMandarin = Boolean(
      resolvedParentLang && resolvedParentLang.toLowerCase().startsWith('zh')
    );
    setNewItemVoiceLang('auto');
    setNewItemAutoPlay(false);
    setNewItemSpeechRate(1.0);
    setNewItemColorPinyinTones(isParentMandarin);
    setNewItemProgressiveReveal('off');
    setNewItemCardOrder('random');
    setNewItemDailyLimitOverride('');
    setNewItemWeeklyLimitsEnabled(false);
    setNewItemWeeklyLimits(createDefaultWeeklyNewLimits(10));
    setNewItemWeeklyNewGoal('');
    setNewItemShowHskProjection(isParentMandarin);
    setModalInitialSection('style');
    setModalFocusRhythm(false);
    setEditingItemId(null);
    setModalMode('create');
    setModalType(type);
    setNewItemParentId(parentIdOverride ?? null);
    setNewItemColor(
      type === 'folder' ? FOLDER_THEMES[0].color : DECK_THEMES[0].color
    );
    setIsModalOpen(true);
  };

  const openEditModal = (
    type,
    item,
    e,
    section: 'style' | 'study' = 'style',
    focusRhythm = false
  ) => {
    if (e) e.stopPropagation();
    const resolvedDeck =
      type === 'deck' ? resolveDeckWithFolderLang(item) : item;
    setModalType(type);
    setModalMode('edit');
    setModalInitialSection(type === 'deck' ? section : 'style');
    setModalFocusRhythm(type === 'deck' && focusRhythm);
    setEditingItemId(item.id);
    setNewItemParentId(item.parentId ?? null);
    setNewItemName(item.name);
    setNewItemDesc(item.description || '');
    setNewItemColor(
      item.color ||
        (type === 'folder' ? FOLDER_THEMES[0].color : DECK_THEMES[0].color)
    );
    setNewItemIcon(item.icon || '');
    setNewItemCardStyle(item.cardStyle || 'glass');
    setNewItemBadge(item.badge || '');
    setNewItemPinned(Boolean(item.isPinned));
    setNewItemVoiceLang(
      item.voiceLang && item.voiceLang !== 'pt-BR'
        ? item.voiceLang
        : inferVoiceLangFromDeckName(item.name) || item.voiceLang || 'auto'
    );
    setNewItemAutoPlay(!!item.autoPlayAudio);
    setNewItemSpeechRate(
      typeof item.speechRate === 'number'
        ? normalizeSpeechRate(item.speechRate)
        : 1.0
    );
    setNewItemColorPinyinTones(
      type === 'deck'
        ? shouldColorPinyinTonesForDeck(resolvedDeck)
        : false
    );
    setNewItemProgressiveReveal(item.progressiveReveal || 'off');
    setNewItemCardOrder(item.cardOrder || 'random');
    const baseDaily =
      typeof item.dailyNewLimitOverride === 'number' && item.dailyNewLimitOverride >= 0
        ? Math.floor(item.dailyNewLimitOverride)
        : '';
    setNewItemDailyLimitOverride(baseDaily);
    const hasWeeklySchedule =
      type === 'deck' ? isDeckWeeklyScheduleActive(item) : false;
    setNewItemWeeklyLimitsEnabled(hasWeeklySchedule);
    setNewItemWeeklyLimits(
      normalizeWeeklyNewLimits(
        item.weeklyNewLimits,
        baseDaily === '' ? (effectiveDailyNewLimit > 0 ? effectiveDailyNewLimit : 10) : baseDaily
      )
    );
    setNewItemWeeklyNewGoal(
      typeof item.weeklyNewGoal === 'number' && item.weeklyNewGoal > 0
        ? item.weeklyNewGoal
        : ''
    );
    setNewItemShowHskProjection(
      type === 'deck' ? shouldShowHskProjectionForDeck(resolvedDeck) : false
    );
    setIsModalOpen(true);
  };

  const closeAndResetModal = () => {
    setIsModalOpen(false);
    setNewItemName('');
    setNewItemDesc('');
    setNewItemIcon('');
    setNewItemCardStyle('glass');
    setNewItemBadge('');
    setNewItemPinned(false);
    setNewItemVoiceLang('auto');
    setNewItemAutoPlay(false);
    setNewItemSpeechRate(1.0);
    setNewItemColorPinyinTones(false);
    setNewItemProgressiveReveal('off');
    setNewItemCardOrder('random');
    setNewItemDailyLimitOverride('');
    setNewItemWeeklyLimitsEnabled(false);
    setNewItemWeeklyLimits(createDefaultWeeklyNewLimits(10));
    setNewItemWeeklyNewGoal('');
    setNewItemShowHskProjection(false);
    setModalInitialSection('style');
    setModalFocusRhythm(false);
    setNewItemParentId(null);
    setEditingItemId(null);
  };

  const handleTogglePinItem = (type, item, e) => {
    if (e) e.stopPropagation();
    if (type === 'folder') {
      const updated = { ...item, isPinned: !item.isPinned };
      setFolders((prev) => prev.map((f) => (f.id === item.id ? updated : f)));
      updateFolderInCloud(updated);
      showToast(updated.isPinned ? 'Coleção fixada no topo!' : 'Coleção desafixada.');
    } else {
      const updated = { ...item, isPinned: !item.isPinned };
      setDecks((prev) => prev.map((d) => (d.id === item.id ? updated : d)));
      updateDeckInCloud(updated);
      showToast(updated.isPinned ? 'Baralho fixado no topo!' : 'Baralho desafixado.');
    }
  };

  const handleDuplicateItem = (type, item, e) => {
    if (e) e.stopPropagation();
    const nowTs = Date.now();
    if (type === 'folder') {
      const newFolderId = `f-${nowTs}`;
      const clonedFolder = {
        ...item,
        id: newFolderId,
        name: `${item.name} (Cópia)`,
        isPinned: false,
      };
      const directDecks = validDecks.filter((d) => d.parentId === item.id);
      const clonedDecks = directDecks.map((d, idx) => {
        const groupMap = new Map<string, string>();
        return {
          ...d,
          id: `d-${nowTs}-${idx}`,
          parentId: newFolderId,
          cards: (d.cards || []).map((c, cIdx) => {
            let nextGroupId = c.siblingGroupId;
            if (nextGroupId) {
              if (!groupMap.has(nextGroupId)) {
                groupMap.set(nextGroupId, createSiblingGroupId(nowTs + idx + cIdx));
              }
              nextGroupId = groupMap.get(nextGroupId);
            }
            return {
              ...c,
              id: `c-${nowTs}-${idx}-${cIdx}`,
              ...(nextGroupId ? { siblingGroupId: nextGroupId } : {}),
            };
          }),
        };
      });
      setFolders((prev) => [...prev, clonedFolder]);
      updateFolderInCloud(clonedFolder);
      if (clonedDecks.length > 0) {
        setDecks((prev) => [...prev, ...clonedDecks]);
        clonedDecks.forEach((cd) => updateDeckInCloud(cd));
      }
      showToast('Coleção duplicada com sucesso!');
    } else {
      const groupMap = new Map<string, string>();
      const clonedDeck = {
        ...item,
        id: `d-${nowTs}`,
        name: `${item.name} (Cópia)`,
        isPinned: false,
        cards: (item.cards || []).map((c, idx) => {
          let nextGroupId = c.siblingGroupId;
          if (nextGroupId) {
            if (!groupMap.has(nextGroupId)) {
              groupMap.set(nextGroupId, createSiblingGroupId(nowTs + idx));
            }
            nextGroupId = groupMap.get(nextGroupId);
          }
          return {
            ...c,
            id: `c-${nowTs}-${idx}`,
            ...(nextGroupId ? { siblingGroupId: nextGroupId } : {}),
          };
        }),
      };
      setDecks((prev) => [...prev, clonedDeck]);
      updateDeckInCloud(clonedDeck);
      showToast('Baralho duplicado com sucesso!');
    }
  };

  const handleExportSingleDeck = (deck, e) => {
    if (e) e.stopPropagation();
    try {
      buildExportJSONFile({
        dailyGoal,
        dailyNewLimit: effectiveDailyNewLimit,
        learningSteps,
        desiredRetention,
        folders: [],
        decks: [{ ...deck, parentId: null }],
        activityMap: {},
        streakRecoveries: [],
        calendarEvents: {},
      });
      showToast(`Baralho "${deck.name}" exportado!`);
    } catch (err) {
      showToast('Erro ao exportar baralho.', 'error');
    }
  };

  const handleResetDeckProgress = (deck, e) => {
    if (e) e.stopPropagation();
    const resetCards = (deck.cards || []).map((c) => {
      const fresh = {
        ...c,
        state: 0,
        interval: 0,
        dueDate: Date.now(),
        reviews: 0,
        lapses: 0,
        reviewLapses: 0,
        learningReviews: 0,
        buriedUntil: null,
      };
      delete fresh.difficulty;
      delete fresh.stability;
      delete fresh.last_review;
      delete fresh.firstReviewedAt;
      delete fresh.stepIndex;
      delete fresh.reviewRatingCounts;
      delete fresh.interactiveStats;
      return fresh;
    });
    const updatedDeck = { ...deck, cards: resetCards };
    setDecks((prev) => prev.map((d) => (d.id === deck.id ? updatedDeck : d)));
    updateDeckInCloud(updatedDeck);
    showToast(`Progresso zerado em "${deck.name}"!`);
  };

  const handleCreateOrEditItem = (e) => {
    e.preventDefault(); if (!newItemName.trim() || isProcessingRef.current) return;
    isProcessingRef.current = true;

    const cleanIcon = newItemIcon.trim();
    const cleanBadge = newItemBadge.trim().slice(0, 20);
    const cleanCardStyle =
      newItemCardStyle && newItemCardStyle !== 'glass'
        ? newItemCardStyle
        : undefined;
    const parsedDailyOverride =
      newItemDailyLimitOverride === '' ? NaN : Number(newItemDailyLimitOverride);
    const cleanLimitOverride =
      newItemDailyLimitOverride === '' || !Number.isFinite(parsedDailyOverride)
        ? null
        : Math.max(0, Math.floor(parsedDailyOverride));
    const cleanWeeklyLimitsEnabled = Boolean(newItemWeeklyLimitsEnabled);
    const cleanWeeklyLimits = normalizeWeeklyNewLimits(
      newItemWeeklyLimits,
      cleanLimitOverride ?? (effectiveDailyNewLimit > 0 ? effectiveDailyNewLimit : 10)
    );
    const parsedWeeklyGoal =
      newItemWeeklyNewGoal === '' ? NaN : Number(newItemWeeklyNewGoal);
    const cleanWeeklyNewGoal =
      Number.isFinite(parsedWeeklyGoal) && parsedWeeklyGoal > 0
        ? Math.min(9999, Math.round(parsedWeeklyGoal))
        : undefined;

    if (modalMode === 'edit') {
      if (modalType === 'folder') {
        const f = folders.find(x => x.id === editingItemId);
        if (f) {
          const updated = {
            ...f,
            name: newItemName.trim(),
            description: newItemDesc.trim(),
            parentId: newItemParentId ?? null,
            color: newItemColor,
            icon: cleanIcon || undefined,
            cardStyle: cleanCardStyle,
            badge: cleanBadge || undefined,
            isPinned: newItemPinned,
            weeklyNewGoal: cleanWeeklyNewGoal,
          };
          if (cleanWeeklyNewGoal === undefined) delete updated.weeklyNewGoal;
          setFolders(prev => prev.map(x => x.id === editingItemId ? updated : x));
          updateFolderInCloud(updated);
        }
      } else {
        const d = validDecks.find(x => x.id === editingItemId);
        if (d) {
          const candidateForLang = resolveDeckWithFolderLang({
            ...d,
            name: newItemName.trim(),
            parentId: newItemParentId ?? null,
            voiceLang: newItemVoiceLang,
          });
          const isMandarinTarget =
            isMandarinDeckContext(candidateForLang) ||
            typeof d.showHskProjection === 'boolean';
          const updated = {
            ...d,
            name: newItemName.trim(),
            description: newItemDesc.trim(),
            parentId: newItemParentId ?? null,
            color: newItemColor,
            icon: cleanIcon || undefined,
            cardStyle: cleanCardStyle,
            badge: cleanBadge || undefined,
            isPinned: newItemPinned,
            voiceLang: newItemVoiceLang,
            autoPlayAudio: newItemAutoPlay,
            speechRate: normalizeSpeechRate(newItemSpeechRate),
            colorPinyinTones: Boolean(newItemColorPinyinTones),
            progressiveReveal: newItemProgressiveReveal || 'off',
            cardOrder: newItemCardOrder,
            dailyNewLimitOverride: cleanLimitOverride,
            weeklyNewLimitsEnabled: cleanWeeklyLimitsEnabled,
            weeklyNewLimits: cleanWeeklyLimitsEnabled ? cleanWeeklyLimits : d.weeklyNewLimits,
            weeklyNewGoal: cleanWeeklyNewGoal,
            ...(isMandarinTarget
              ? { showHskProjection: Boolean(newItemShowHskProjection) }
              : {}),
          };
          if (cleanWeeklyNewGoal === undefined) delete updated.weeklyNewGoal;
          if (!updated.weeklyNewLimits) delete updated.weeklyNewLimits;
          setDecks(prev => prev.map(x => x.id === editingItemId ? updated : x));
          updateDeckInCloud(updated);
        }
      }
      showToast(`${modalType === 'folder' ? 'Coleção atualizada' : 'Baralho atualizado'}!`);
    } else {
      if (modalType === 'folder') {
        const newFolder = {
          id: `f-${Date.now()}`,
          name: newItemName.trim(),
          description: newItemDesc.trim() || undefined,
          parentId: newItemParentId ?? null,
          color: newItemColor,
          icon: cleanIcon || undefined,
          cardStyle: cleanCardStyle,
          badge: cleanBadge || undefined,
          isPinned: newItemPinned,
          ...(cleanWeeklyNewGoal !== undefined ? { weeklyNewGoal: cleanWeeklyNewGoal } : {}),
        };
        setFolders(prev => [...prev, newFolder]); updateFolderInCloud(newFolder);
        showToast('Coleção criada com sucesso!');
      } else {
        const candidateNewForLang = resolveDeckWithFolderLang({
          id: 'new',
          name: newItemName.trim(),
          parentId: newItemParentId ?? null,
          voiceLang: newItemVoiceLang,
          cards: [],
        });
        const isMandarinNew = isMandarinDeckContext(candidateNewForLang);
        const newDeck = {
          id: `d-${Date.now()}`,
          name: newItemName.trim(),
          description: newItemDesc.trim(),
          parentId: newItemParentId ?? null,
          color: newItemColor,
          icon: cleanIcon || undefined,
          cardStyle: cleanCardStyle,
          badge: cleanBadge || undefined,
          isPinned: newItemPinned,
          voiceLang: newItemVoiceLang,
          autoPlayAudio: newItemAutoPlay,
          speechRate: normalizeSpeechRate(newItemSpeechRate),
          colorPinyinTones: Boolean(newItemColorPinyinTones),
          progressiveReveal: newItemProgressiveReveal || 'off',
          cardOrder: newItemCardOrder,
          dailyNewLimitOverride: cleanLimitOverride,
          ...(cleanWeeklyLimitsEnabled
            ? {
                weeklyNewLimitsEnabled: true,
                weeklyNewLimits: cleanWeeklyLimits,
              }
            : {}),
          ...(cleanWeeklyNewGoal !== undefined ? { weeklyNewGoal: cleanWeeklyNewGoal } : {}),
          ...(isMandarinNew
            ? { showHskProjection: Boolean(newItemShowHskProjection) }
            : {}),
          cards: [],
        };
        setDecks(prev => [...prev, newDeck]); updateDeckInCloud(newDeck);
        showToast('Baralho criado com sucesso!');
      }
    }
    closeAndResetModal();
    setTimeout(() => { isProcessingRef.current = false; }, 300);
  };

  const confirmDelete = () => {
    if (!itemToDelete || isProcessingRef.current) return;
    isProcessingRef.current = true;

    if (itemToDelete.type === 'folder') {
      const getAllNestedFolderIds = (folderId) => {
        let ids = [folderId]; folders.filter(f => f.parentId === folderId).forEach(c => { ids = [...ids, ...getAllNestedFolderIds(c.id)]; }); return ids;
      };
      const idsToDelete = getAllNestedFolderIds(itemToDelete.id);
      const decksToDelete = validDecks.filter(d => idsToDelete.includes(d.parentId));
      const cardIdsToScrub = new Set(decksToDelete.flatMap(d => (d.cards || []).map(c => c.id)));
      
      setFolders(prev => prev.filter(f => !idsToDelete.includes(f.id))); setDecks(prev => prev.filter(d => !idsToDelete.includes(d.parentId))); removeDeletedCardsFromActivity(cardIdsToScrub);
      if (isCloudUser) {
        idsToDelete.forEach(id => deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'folders', id)).catch(e => {}));
        decksToDelete.forEach(d =>
          deleteDeckFromCloud({ db, appId, userId: user.uid, deckId: d.id }).catch(console.error)
        );
      }
      showToast("Pasta eliminada.");
    } else {
      const deckToDelete = validDecks.find(d => d.id === itemToDelete.id);
      const cardIdsToScrub = new Set((deckToDelete?.cards || []).map(c => c.id));
      
      setDecks(prev => prev.filter(d => d.id !== itemToDelete.id)); removeDeletedCardsFromActivity(cardIdsToScrub);
      if (isCloudUser) {
        deleteDeckFromCloud({ db, appId, userId: user.uid, deckId: itemToDelete.id }).catch(console.error);
      }
      if (activeDeckId === itemToDelete.id) { setCurrentView('dashboard'); setActiveDeckId(null); }
      showToast("Baralho eliminado.");
    }
    setItemToDelete(null);
    setTimeout(() => { isProcessingRef.current = false; }, 300);
  };

  const handleMoveItem = () => {
    if (!itemToMove || isProcessingRef.current) return;
    isProcessingRef.current = true;

    if (itemToMove.type === 'folder') {
      const f = folders.find(x => x.id === itemToMove.id);
      if (f) {
        const updated = { ...f, parentId: moveTargetFolderId };
        setFolders(prev => prev.map(x => x.id === itemToMove.id ? updated : x));
        updateFolderInCloud(updated);
      }
    } else {
      const d = validDecks.find(x => x.id === itemToMove.id);
      if (d) {
        const updated = { ...d, parentId: moveTargetFolderId };
        setDecks(prev => prev.map(x => x.id === itemToMove.id ? updated : x));
        updateDeckInCloud(updated);
      }
    }
    setIsMoveModalOpen(false);
    setItemToMove(null);
    showToast(`${itemToMove.type === 'folder' ? 'Pasta movida' : 'Baralho movido'} com sucesso!`);
    setTimeout(() => { isProcessingRef.current = false; }, 300);
  };

  const handleMoveCards = () => {
    const sourceDeck = activeDeck;
    const targetDeck = validDecks.find(d => d.id === moveCardsTargetDeckId);
    if (!sourceDeck || !targetDeck || selectedCardIds.size === 0) return;

    const cardsToMove = sourceDeck.cards.filter(c => selectedCardIds.has(c.id));
    const updatedSourceDeck = { ...sourceDeck, cards: sourceDeck.cards.filter(c => !selectedCardIds.has(c.id)) };
    const updatedTargetDeck = { ...targetDeck, cards: [...(targetDeck.cards || []), ...cardsToMove] };

    setDecks(prev => prev.map(d => {
      if (d.id === sourceDeck.id) return updatedSourceDeck;
      if (d.id === targetDeck.id) return updatedTargetDeck;
      return d;
    }));

    updateDeckInCloud(updatedSourceDeck);
    updateDeckInCloud(updatedTargetDeck);

    setIsMoveCardsModalOpen(false);
    setIsSelectMode(false);
    setSelectedCardIds(new Set());
    showToast(`${cardsToMove.length} cartões movidos com sucesso!`);
  };

  const handleBulkDeleteCards = () => {
    if (selectedCardIds.size === 0) return;
    const freshestDecks = Array.isArray(latestDecksRef.current)
      ? latestDecksRef.current
      : decks;
    const currentDeck =
      freshestDecks.find((d) => d.id === activeDeckId) || activeDeck;
    if (!currentDeck) return;

    const idsToRemove = new Set(selectedCardIds);
    const existingCards = Array.isArray(currentDeck.cards) ? currentDeck.cards : [];
    const remainingCards = existingCards.filter((c) => !idsToRemove.has(c.id));
    const removedIds = new Set(
      existingCards.filter((c) => idsToRemove.has(c.id)).map((c) => c.id)
    );
    const actualDeletedCount = removedIds.size;

    if (actualDeletedCount === 0) {
      setSelectedCardIds(new Set());
      setIsSelectMode(false);
      return;
    }

    const updatedDeck = {
      ...currentDeck,
      cards: remainingCards,
    };
    applyLocalDecksUpdate((prev) =>
      prev.map((d) => (d.id === currentDeck.id ? updatedDeck : d))
    );
    updateDeckInCloud(updatedDeck);
    removeDeletedCardsFromActivity(removedIds);

    if (editingCardId && removedIds.has(editingCardId)) {
      resetCardForm();
    }
    setReviewQueue((prev) =>
      prev.length > 0 ? prev.filter((c) => !removedIds.has(c.id)) : prev
    );
    setSelectedCardIds(new Set());
    setIsSelectMode(false);
    showToast(
      `${actualDeletedCount} ${
        actualDeletedCount === 1 ? 'cartão excluído' : 'cartões excluídos'
      }!`
    );
  };

  const handleBulkToggleSuspendCards = () => {
    if (!activeDeck || selectedCardIds.size === 0) return;
    const targetCards = (activeDeck.cards || []).filter(c => selectedCardIds.has(c.id));
    const shouldSuspend = targetCards.some(c => !c.isSuspended);
    const updatedDeck = {
      ...activeDeck,
      cards: (activeDeck.cards || []).map(c =>
        selectedCardIds.has(c.id)
          ? { ...c, isSuspended: shouldSuspend, buriedUntil: null }
          : c
      ),
    };
    setDecks(prev => prev.map(d => d.id === activeDeck.id ? updatedDeck : d));
    updateDeckInCloud(updatedDeck);
    setSelectedCardIds(new Set());
    setIsSelectMode(false);
    showToast(
      shouldSuspend
        ? `${targetCards.length} ${targetCards.length === 1 ? 'cartão suspenso' : 'cartões suspensos'}!`
        : `${targetCards.length} ${targetCards.length === 1 ? 'cartão reativado' : 'cartões reativados'}!`
    );
  };

  const handleBulkAddTagToCards = (rawTagInput) => {
    if (!activeDeck || selectedCardIds.size === 0) return;
    const newTags = parseTagsString(rawTagInput);
    if (newTags.length === 0) return;
    const count = selectedCardIds.size;
    const updatedDeck = {
      ...activeDeck,
      cards: (activeDeck.cards || []).map(c => {
        if (!selectedCardIds.has(c.id)) return c;
        const mergedTags = Array.from(new Set([...(c.tags || []), ...newTags]));
        return { ...c, tags: mergedTags };
      }),
    };
    setDecks(prev => prev.map(d => d.id === activeDeck.id ? updatedDeck : d));
    updateDeckInCloud(updatedDeck);
    setSelectedCardIds(new Set());
    setIsSelectMode(false);
    showToast(`Etiqueta aplicada em ${count} ${count === 1 ? 'cartão' : 'cartões'}!`);
  };

  const handleBulkResetCardsProgress = () => {
    if (!activeDeck || selectedCardIds.size === 0) return;
    const count = selectedCardIds.size;
    const updatedDeck = {
      ...activeDeck,
      cards: (activeDeck.cards || []).map(c => {
        if (!selectedCardIds.has(c.id)) return c;
        const resetCard = {
          ...c,
          state: 0,
          interval: 0,
          dueDate: Date.now(),
          reviews: 0,
          lapses: 0,
          reviewLapses: 0,
          learningReviews: 0,
          buriedUntil: null,
        };
        delete resetCard.difficulty;
        delete resetCard.stability;
        delete resetCard.last_review;
        delete resetCard.firstReviewedAt;
        delete resetCard.stepIndex;
        delete resetCard.reviewRatingCounts;
        delete resetCard.interactiveStats;
        return resetCard;
      }),
    };
    setDecks(prev => prev.map(d => d.id === activeDeck.id ? updatedDeck : d));
    updateDeckInCloud(updatedDeck);
    setSelectedCardIds(new Set());
    setIsSelectMode(false);
    showToast(`Progresso zerado em ${count} ${count === 1 ? 'cartão' : 'cartões'}!`);
  };

  const handleSaveCard = (e) => {
    e.preventDefault(); if (!newCardFront.trim() || isProcessingRef.current) return;
    isProcessingRef.current = true;

    const parsedTags = parseTagsString(cardTagsInput);
    const trimmedPhonetic = newCardPhonetic.trim();
    const trimmedHint = newCardHint.trim();
    const trimmedMnemonic = newCardMnemonic.trim();
    const nowTs = Date.now();

    let processedCard = { 
      id: editingCardId || `c-${nowTs}`, 
      type: cardType, 
      front: newCardFront, 
      back: newCardBack,
      phonetic: trimmedPhonetic || undefined,
      hint: trimmedHint || undefined,
      mnemonic: trimmedMnemonic || undefined,
      audioOnly: newCardAudioOnly,
      audioOnlyFront: newCardAudioOnly,
      tags: parsedTags,
      state: 0,
      interval: 0, 
      dueDate: nowTs, 
      reviews: 0 
    };
    
    const targetDeckId = currentView === 'review' ? (reviewQueue[currentCardIndex]?._deckId || activeDeckId) : activeDeckId;
    const currentDeck = validDecks.find(d => d.id === targetDeckId);

    if (editingCardId && currentDeck) {
      const existing = currentDeck.cards.find(c => c.id === editingCardId);
      if (existing) {
        processedCard = { 
          ...existing, 
          type: cardType, 
          front: newCardFront, 
          back: newCardBack,
          phonetic: trimmedPhonetic || undefined,
          hint: trimmedHint || undefined,
          mnemonic: trimmedMnemonic || undefined,
          audioOnly: newCardAudioOnly,
          audioOnlyFront: newCardAudioOnly,
          tags: parsedTags
        };
      }
    }

    if (cardType === 'choice') { processedCard.options = [...choiceOptions]; processedCard.correctOption = correctOption; } 
    else if (cardType === 'tf') { processedCard.isTrue = tfCorrect; } 
    else if (cardType === 'typing') { processedCard.typeAnswer = typeAnswer.trim(); }

    if (currentDeck) {
      let updatedCards;
      let createdReversed = false;

      if (editingCardId) {
        updatedCards = currentDeck.cards.map(c => c.id === editingCardId ? processedCard : c);
      } else {
        const nextOrder = getNextCardOrderInDeck(currentDeck);
        if (cardType === 'standard') {
          const shouldCreateReversed =
            createReversedCard && newCardBack.trim() !== '';
          createdReversed = shouldCreateReversed;
          const cardsToAdd = createReversibleCardPair({
            front: newCardFront,
            back: newCardBack,
            phonetic: trimmedPhonetic || undefined,
            hint: trimmedHint || undefined,
            mnemonic: trimmedMnemonic || undefined,
            audioOnly: newCardAudioOnly,
            tags: parsedTags,
            createReversed: shouldCreateReversed,
            orderStart: nextOrder,
            nowTs,
          });
          updatedCards = [...(currentDeck.cards || []), ...cardsToAdd];
        } else {
          const orderedCard = { ...processedCard, order: nextOrder };
          updatedCards = [...(currentDeck.cards || []), orderedCard];
        }
      }
      
      const updatedDeck = { ...currentDeck, cards: updatedCards };
      setDecks(prev => prev.map(d => d.id === currentDeck.id ? updatedDeck : d));
      updateDeckInCloud(updatedDeck);
      
      if (editingCardId && currentView === 'review') {
        setReviewQueue(prev => prev.map(c => c.id === editingCardId ? { ...c, ...processedCard, _deckId: c._deckId } : c));
      }

      if (editingCardId) {
        showToast("Cartão atualizado!");
      } else if (createdReversed) {
        showToast("Cartão e versão invertida adicionados!");
      } else {
        showToast("Cartão adicionado!");
      }
    }
    resetCardForm();
    setTimeout(() => { isProcessingRef.current = false; }, 300);
  };

  const editCard = (card) => {
    setCardType(card.type || 'standard');
    setNewCardFront(card.front);
    setNewCardBack(card.back || '');
    setNewCardPhonetic(card.phonetic || '');
    setNewCardHint(card.hint || '');
    setNewCardMnemonic(card.mnemonic || '');
    setNewCardAudioOnly(Boolean(card.audioOnlyFront || card.audioOnly));
    setCreateReversedCard(false);
    if (card.type === 'choice') { setChoiceOptions(card.options || ['', '', '', '']); setCorrectOption(card.correctOption || 0); }
    if (card.type === 'tf') setTfCorrect(card.isTrue !== false);
    if (card.type === 'typing') setTypeAnswer(card.typeAnswer || '');
    setCardTagsInput((card.tags || []).map(t => `#${t}`).join(' '));
    setEditingCardId(card.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteCard = (cardId) => {
    if (!cardId) return;
    const freshestDecks = Array.isArray(latestDecksRef.current)
      ? latestDecksRef.current
      : decks;
    const preferredDeckId =
      currentView === 'review'
        ? reviewQueue[currentCardIndex]?._deckId || activeDeckId
        : activeDeckId;

    const currentDeck =
      freshestDecks.find(
        (d) =>
          d.id === preferredDeckId &&
          Array.isArray(d.cards) &&
          d.cards.some((c) => c.id === cardId)
      ) ||
      freshestDecks.find(
        (d) => Array.isArray(d.cards) && d.cards.some((c) => c.id === cardId)
      );

    if (!currentDeck) return;

    const existingCards = Array.isArray(currentDeck.cards) ? currentDeck.cards : [];
    const remainingCards = existingCards.filter((c) => c.id !== cardId);
    if (remainingCards.length === existingCards.length) return;

    const updatedDeck = { ...currentDeck, cards: remainingCards };
    applyLocalDecksUpdate((prev) =>
      prev.map((d) => (d.id === currentDeck.id ? updatedDeck : d))
    );
    updateDeckInCloud(updatedDeck);
    removeDeletedCardsFromActivity(new Set([cardId]));

    if (editingCardId === cardId) {
      resetCardForm();
    }
    setSelectedCardIds((prev) => {
      if (!prev.has(cardId)) return prev;
      const next = new Set(prev);
      next.delete(cardId);
      return next;
    });
    setReviewQueue((prev) =>
      prev.length > 0 ? prev.filter((c) => c.id !== cardId) : prev
    );
    showToast('Cartão excluído com sucesso!');
  };

  const activeReviewCardType = reviewQueue[currentCardIndex]?.type || 'standard';
  stateRef.current = {
    currentView,
    isFlipped,
    cardType: activeReviewCardType,
    reviewQueue,
    currentCardIndex,
    handleAnswer,
    handleInteractiveSubmit,
    handleUndo
  };

  if (isAuthLoading) return (
    <div
      data-theme={ambientTheme}
      className="app-boot-splash notranslate"
      translate="no"
      role="status"
      aria-live="polite"
    >
      <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
      <div className="app-boot-badge">
        <div className="app-boot-spinner" />
      </div>
      <span className="app-boot-label">Carregando seus estudos…</span>
    </div>
  );

  if (!user) return (
    <>
      <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
      <LoginView
        ambientTheme={ambientTheme}
        onSelectAmbientTheme={handleSelectAmbientTheme}
        onSignInGoogle={signInWithGoogle}
        onContinueLocal={handleContinueLocal}
        isSigningIn={isSigningIn}
        authError={authError}
      />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  );

  const todayStrForBadge = getTodayStr();
  const todayTasksPendingCount = (Array.isArray(calendarEvents?.[todayStrForBadge])
    ? calendarEvents[todayStrForBadge]
    : []
  ).filter((i) => i.type === 'task' && !i.completed).length;

  return (
    <div
      data-theme={ambientTheme}
      className="min-h-screen w-full app-canvas flex flex-col md:flex-row relative overflow-x-clip antialiased notranslate"
      translate="no"
      lang="pt-BR"
      onClick={() => setActiveMenuId(null)}
    >
      <style dangerouslySetInnerHTML={{ __html: globalStyles }} />

      {/* Iluminação ambiente sutil para refração do Liquid Glass */}
      <div className="app-ambient-backdrop" aria-hidden="true">
        <div className="app-ambient-orb app-ambient-orb-1" />
        <div className="app-ambient-orb app-ambient-orb-2" />
      </div>

      <Header
        currentView={currentView}
        mainTab={mainTab}
        onSelectTab={(tabId) => {
          setCurrentView('dashboard');
          setMainTab(tabId);
          setCurrentFolderId(null);
        }}
        onHomeClick={() => {
          setCurrentView('dashboard');
          setMainTab('home');
          setCurrentFolderId(null);
        }}
        folders={folders}
        currentFolderId={currentFolderId}
        onOpenFolder={(folderId) => {
          setCurrentView('dashboard');
          setMainTab('home');
          setCurrentFolderId(folderId);
        }}
        onCreateCollection={(parentId) =>
          openCreateModal('folder', parentId !== undefined ? parentId : currentFolderId)
        }
        totalGlobalDue={calculateTotalDue(globalStats)}
        onStartGlobalReview={() => startReview(null, false, null, true)}
        streakCount={calculateStreak()}
        hasDoneToday={getDailyCount(todayStrForBadge) > 0}
        todayTasksPending={todayTasksPendingCount}
        ambientTheme={ambientTheme}
        onSelectAmbientTheme={handleSelectAmbientTheme}
        isGuestMode={Boolean(!user || user.isLocal)}
        onSignInGoogle={signInWithGoogle}
        onOpenCustomStudy={() => openCustomStudyModal('all', null)}
        isImporting={isImporting}
        importProgress={importProgress}
        onTriggerFileImport={() => fileInputRef.current?.click()}
        onOpenSettings={() => {
          setLearningStepsInput(learningSteps.join(', '));
          setIsSettingsOpen(true);
        }}
        isFullscreen={isFullscreen}
        onToggleFullscreen={toggleFullScreen}
        canInstallPwa={Boolean(deferredInstallPrompt && !isPwaInstalled)}
        onInstallPwa={handleInstallPwa}
        onLogout={handleLogout}
        fileInputRef={fileInputRef}
        backupInputRef={backupInputRef}
        onUniversalImport={handleUniversalImport}
        onRestoreBackup={handleRestoreBackup}
      />

      <main className="relative z-10 flex-1 min-w-0 w-full min-h-screen pb-28 md:pb-12">
        {currentView === 'dashboard' && (
            <DashboardView
              mainTab={mainTab}
              setMainTab={setMainTab}
              currentFolderId={currentFolderId}
              setCurrentFolderId={setCurrentFolderId}
              folders={folders}
              validDecks={validDecks}
              globalStats={globalStats}
              dailyGoal={dailyGoal}
              remainingNewQuota={remainingNewQuota}
              getDailyCount={getDailyCount}
              getDecksInFolder={getDecksInFolder}
              getFolderStats={getFolderStats}
              getDeckStats={getDeckStatsForUI}
              breadcrumbs={breadcrumbs}
              activeMenuId={activeMenuId}
              setActiveMenuId={setActiveMenuId}
              openCustomStudyModal={openCustomStudyModal}
              setCustomStudyConfig={setCustomStudyConfig}
              setIsCustomStudyModalOpen={setIsCustomStudyModalOpen}
              startReview={startReview}
              openEditModal={openEditModal}
              onTogglePinItem={handleTogglePinItem}
              onDuplicateItem={handleDuplicateItem}
              onExportSingleDeck={handleExportSingleDeck}
              onResetDeckProgress={handleResetDeckProgress}
              setItemToMove={setItemToMove}
              setMoveTargetFolderId={setMoveTargetFolderId}
              setIsMoveModalOpen={setIsMoveModalOpen}
              setItemToDelete={setItemToDelete}
              setModalMode={setModalMode}
              setModalType={setModalType}
              setNewItemColor={setNewItemColor}
              setIsModalOpen={setIsModalOpen}
              onOpenCreateModal={openCreateModal}
              onOpenDeckDetail={(deckId) => {
                setActiveDeckId(deckId);
                setDeckSearchQuery('');
                setDeckStatusFilter('all');
                setDeckTypeFilter('all');
                setDeckTagFilter('all');
                setCurrentView('deck-detail');
              }}
              toggleIgnoreDeck={toggleIgnoreDeck}
              calendarMonth={calendarMonth}
              setCalendarMonth={setCalendarMonth}
              streakRecoveries={streakRecoveries}
              setStreakRecoveryDate={setStreakRecoveryDate}
              forecastPeriod={forecastPeriod}
              setForecastPeriod={handleChangeForecastPeriod}
              calculateStreak={calculateStreak}
              calculateLongestStreak={calculateLongestStreak}
              activityMap={activityMap}
              reportPeriod={reportPeriod}
              setReportPeriod={handleChangeReportPeriod}
              reportSelectedDeckIds={reportSelectedDeckIds}
              setReportSelectedDeckIds={handleChangeReportSelectedDeckIds}
              desiredRetention={desiredRetention}
              calendarEvents={calendarEvents}
              onUpdateCalendarEvents={handleUpdateCalendarEvents}
              sortMode={sortMode}
              setSortMode={handleChangeSortMode}
              interests={interests}
              onAddInterest={handleAddInterest}
              onUpdateInterest={handleUpdateInterest}
              onDeleteInterest={handleDeleteInterest}
            />
          )}
            {currentView === 'deck-detail' && (
              <DeckDetailView
                activeDeck={activeDeck}
                onBack={() => {
                  setCurrentView('dashboard');
                  resetCardForm();
                  setIsSelectMode(false);
                  setSelectedCardIds(new Set());
                  setDeckSearchQuery('');
                  setDeckStatusFilter('all');
                  setDeckTypeFilter('all');
                  setDeckTagFilter('all');
                }}
                startReview={startReview}
                openCustomStudyModal={openCustomStudyModal}
                editingCardId={editingCardId}
                onCancelEditCard={resetCardForm}
                cardType={cardType}
                setCardType={setCardType}
                newCardFront={newCardFront}
                setNewCardFront={setNewCardFront}
                newCardBack={newCardBack}
                setNewCardBack={setNewCardBack}
                newCardPhonetic={newCardPhonetic}
                setNewCardPhonetic={setNewCardPhonetic}
                newCardHint={newCardHint}
                setNewCardHint={setNewCardHint}
                newCardMnemonic={newCardMnemonic}
                setNewCardMnemonic={setNewCardMnemonic}
                newCardAudioOnly={newCardAudioOnly}
                setNewCardAudioOnly={setNewCardAudioOnly}
                createReversedCard={createReversedCard}
                setCreateReversedCard={setCreateReversedCard}
                choiceOptions={choiceOptions}
                updateChoiceOption={updateChoiceOption}
                addChoiceOption={addChoiceOption}
                removeChoiceOption={removeChoiceOption}
                correctOption={correctOption}
                setCorrectOption={setCorrectOption}
                tfCorrect={tfCorrect}
                setTfCorrect={setTfCorrect}
                typeAnswer={typeAnswer}
                setTypeAnswer={setTypeAnswer}
                cardTagsInput={cardTagsInput}
                setCardTagsInput={setCardTagsInput}
                handleSaveCard={handleSaveCard}
                deckSearchQuery={deckSearchQuery}
                setDeckSearchQuery={setDeckSearchQuery}
                deckStatusFilter={deckStatusFilter}
                setDeckStatusFilter={setDeckStatusFilter}
                deckTypeFilter={deckTypeFilter}
                setDeckTypeFilter={setDeckTypeFilter}
                deckTagFilter={deckTagFilter}
                setDeckTagFilter={setDeckTagFilter}
                isSelectMode={isSelectMode}
                setIsSelectMode={setIsSelectMode}
                selectedCardIds={selectedCardIds}
                setSelectedCardIds={setSelectedCardIds}
                toggleCardSelection={toggleCardSelection}
                editCard={editCard}
                onSpeakCard={speakDeckCard}
                toggleSuspendCard={toggleSuspendCard}
                deleteCard={deleteCard}
                onOpenMoveCardsModal={() => setIsMoveCardsModalOpen(true)}
                onBulkDeleteCards={handleBulkDeleteCards}
                onBulkToggleSuspendCards={handleBulkToggleSuspendCards}
                onBulkAddTagToCards={handleBulkAddTagToCards}
                onBulkResetCardsProgress={handleBulkResetCardsProgress}
                allDecks={validDecks}
                fractionalStats={
                  activeDeck ? getDeckStatsForUI(activeDeck) : null
                }
                globalDailyNewLimit={effectiveDailyNewLimit}
                resolvedDeckForLang={
                  activeDeck ? resolveDeckWithFolderLang(activeDeck) : null
                }
                onOpenDeckSettings={(deck, e, section = 'study', focusRhythm = true) =>
                  openEditModal('deck', deck, e, section, focusRhythm)
                }
                onOpenCardFromDeck={(targetDeckId, targetCard) => {
                  setActiveDeckId(targetDeckId);
                  setDeckSearchQuery('');
                  setDeckStatusFilter('all');
                  setDeckTypeFilter('all');
                  setDeckTagFilter('all');
                  setCurrentView('deck-detail');
                  editCard(targetCard);
                }}
              />
            )}
            {currentView === 'review' && (
              <ReviewView
                reviewQueue={reviewQueue}
                currentCardIndex={currentCardIndex}
                desiredRetention={desiredRetention}
                learningSteps={learningSteps}
                isFlipped={isFlipped}
                setIsFlipped={setIsFlipped}
                reviewInteraction={reviewInteraction}
                typedInput={typedInput}
                setTypedInput={setTypedInput}
                eliminatedOptions={eliminatedOptions}
                toggleEliminateOption={toggleEliminateOption}
                handleInteractiveSubmit={handleInteractiveSubmit}
                handleAnswer={handleAnswer}
                handleUndo={handleUndo}
                canUndo={reviewHistory.length > 0}
                onExit={() => {
                  stopActiveSpeech();
                  setIsSpeaking(false);
                  setReviewQueue([]);
                  setCurrentCardIndex(0);
                  setIsFlipped(false);
                  setCurrentView('dashboard');
                }}
                activeMenuId={activeMenuId}
                setActiveMenuId={setActiveMenuId}
                onEditCurrentCard={(card) => {
                  editCard(card);
                  setIsCardEditModalOpen(true);
                }}
                handleBuryReviewCard={handleBuryReviewCard}
                handleSuspendReviewCard={handleSuspendReviewCard}
                handleDeleteReviewCard={handleDeleteReviewCard}
                isSpeaking={isSpeaking}
                speechRate={effectiveReviewSpeechRate}
                onSelectSpeechRate={handleSelectSpeechRate}
                deckAutoPlay={!!activeReviewDeck?.autoPlayAudio}
                deckVoiceLang={resolveEffectiveDeckLang(effectiveReviewDeck)}
                activeReviewDeck={effectiveReviewDeck}
                colorPinyinTones={shouldColorPinyinTonesForDeck(effectiveReviewDeck)}
                progressiveReveal={activeReviewDeck?.progressiveReveal || 'off'}
                registerPrimaryAdvance={(fn) => {
                  reviewAdvanceRef.current = fn;
                }}
                speakCardText={speakCardText}
              />
            )}
            {currentView === 'finished' && (
              <FinishedView
                reviewedCount={sessionStats.reviewed}
                onFinish={() => {
                  setReviewQueue([]);
                  setCurrentCardIndex(0);
                  setIsFlipped(false);
                  setCurrentView('dashboard');
                }}
              />
            )}
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        dailyGoal={dailyGoal}
        setDailyGoal={setDailyGoal}
        dailyNewLimit={dailyNewLimit}
        setDailyNewLimit={setDailyNewLimit}
        learningStepsInput={learningStepsInput}
        setLearningStepsInput={setLearningStepsInput}
        desiredRetention={desiredRetention}
        setDesiredRetention={setDesiredRetention}
        onSave={handleSaveSettings}
        onExportJSON={handleExportJSON}
        onTriggerRestoreBackup={() => backupInputRef.current?.click()}
        onExportCSV={handleExportCSV}
        isCloudSynced={isCloudUser}
        userEmail={user?.email || user?.displayName || null}
        onSignInGoogle={signInWithGoogle}
        onLogout={handleLogout}
      />

      <CustomStudyModal
        isOpen={isCustomStudyModalOpen}
        onClose={() => setIsCustomStudyModalOpen(false)}
        config={customStudyConfig}
        setConfig={setCustomStudyConfig}
        onStart={handleStartCustomStudy}
        availableTags={isCustomStudyModalOpen ? getAllGlobalTags(validDecks) : []}
        matchedCardsCount={
          isCustomStudyModalOpen
            ? getFilteredCustomStudyCards(customStudyConfig).length
            : 0
        }
      />

      <StreakRecoveryModal
        streakRecoveryDate={streakRecoveryDate}
        onClose={() => setStreakRecoveryDate(null)}
        onConfirm={confirmRecoverStreak}
      />

      <MoveItemModal
        isOpen={isMoveModalOpen}
        onClose={() => setIsMoveModalOpen(false)}
        itemToMove={itemToMove}
        moveTargetFolderId={moveTargetFolderId}
        setMoveTargetFolderId={setMoveTargetFolderId}
        folderPaths={getFolderPaths(itemToMove?.type === 'folder' ? itemToMove.id : null)}
        onConfirm={handleMoveItem}
      />

      <MoveCardsModal
        isOpen={isMoveCardsModalOpen}
        onClose={() => setIsMoveCardsModalOpen(false)}
        selectedCount={selectedCardIds.size}
        moveCardsTargetDeckId={moveCardsTargetDeckId}
        setMoveCardsTargetDeckId={setMoveCardsTargetDeckId}
        availableDecks={validDecks.filter((d) => d.id !== activeDeckId)}
        onConfirm={handleMoveCards}
      />

      <DeleteConfirmModal
        itemToDelete={itemToDelete}
        onClose={() => setItemToDelete(null)}
        onConfirm={confirmDelete}
      />

      <FolderDeckModal
        isOpen={isModalOpen}
        onClose={closeAndResetModal}
        modalMode={modalMode}
        modalType={modalType}
        setModalType={(t) => {
          setModalType(t);
          setNewItemColor(
            t === 'folder' ? FOLDER_THEMES[0].color : DECK_THEMES[0].color
          );
        }}
        parentFolderId={newItemParentId}
        setParentFolderId={setNewItemParentId}
        folderPaths={getFolderPaths(
          modalMode === 'edit' && modalType === 'folder' ? editingItemId : null
        )}
        newItemName={newItemName}
        setNewItemName={setNewItemName}
        newItemDesc={newItemDesc}
        setNewItemDesc={setNewItemDesc}
        newItemColor={newItemColor}
        setNewItemColor={setNewItemColor}
        newItemIcon={newItemIcon}
        setNewItemIcon={setNewItemIcon}
        newItemCardStyle={newItemCardStyle}
        setNewItemCardStyle={setNewItemCardStyle}
        newItemBadge={newItemBadge}
        setNewItemBadge={setNewItemBadge}
        newItemPinned={newItemPinned}
        setNewItemPinned={setNewItemPinned}
        newItemVoiceLang={newItemVoiceLang}
        setNewItemVoiceLang={setNewItemVoiceLang}
        newItemAutoPlay={newItemAutoPlay}
        setNewItemAutoPlay={setNewItemAutoPlay}
        newItemSpeechRate={newItemSpeechRate}
        setNewItemSpeechRate={setNewItemSpeechRate}
        newItemColorPinyinTones={newItemColorPinyinTones}
        setNewItemColorPinyinTones={setNewItemColorPinyinTones}
        newItemProgressiveReveal={newItemProgressiveReveal}
        setNewItemProgressiveReveal={setNewItemProgressiveReveal}
        newItemCardOrder={newItemCardOrder}
        setNewItemCardOrder={setNewItemCardOrder}
        newItemDailyLimitOverride={newItemDailyLimitOverride}
        setNewItemDailyLimitOverride={setNewItemDailyLimitOverride}
        newItemWeeklyLimitsEnabled={newItemWeeklyLimitsEnabled}
        setNewItemWeeklyLimitsEnabled={setNewItemWeeklyLimitsEnabled}
        newItemWeeklyLimits={newItemWeeklyLimits}
        setNewItemWeeklyLimits={setNewItemWeeklyLimits}
        newItemWeeklyNewGoal={newItemWeeklyNewGoal}
        setNewItemWeeklyNewGoal={setNewItemWeeklyNewGoal}
        newItemShowHskProjection={newItemShowHskProjection}
        setNewItemShowHskProjection={setNewItemShowHskProjection}
        isMandarinDeckEditing={
          modalType === 'deck' &&
          modalMode === 'edit' &&
          Boolean(
            (() => {
              const target = validDecks.find((x) => x.id === editingItemId);
              return target
                ? isMandarinDeckContext(resolveDeckWithFolderLang(target)) ||
                    typeof target.showHskProjection === 'boolean'
                : false;
            })()
          )
        }
        initialSection={modalInitialSection}
        focusRhythmOnOpen={modalFocusRhythm}
        onSubmit={handleCreateOrEditItem}
      />

      <CardEditModal
        isOpen={isCardEditModalOpen}
        onClose={() => setIsCardEditModalOpen(false)}
        cardType={cardType}
        setCardType={setCardType}
        newCardFront={newCardFront}
        setNewCardFront={setNewCardFront}
        newCardBack={newCardBack}
        setNewCardBack={setNewCardBack}
        newCardPhonetic={newCardPhonetic}
        setNewCardPhonetic={setNewCardPhonetic}
        newCardHint={newCardHint}
        setNewCardHint={setNewCardHint}
        newCardMnemonic={newCardMnemonic}
        setNewCardMnemonic={setNewCardMnemonic}
        newCardAudioOnly={newCardAudioOnly}
        setNewCardAudioOnly={setNewCardAudioOnly}
        choiceOptions={choiceOptions}
        updateChoiceOption={updateChoiceOption}
        addChoiceOption={addChoiceOption}
        removeChoiceOption={removeChoiceOption}
        correctOption={correctOption}
        setCorrectOption={setCorrectOption}
        tfCorrect={tfCorrect}
        setTfCorrect={setTfCorrect}
        typeAnswer={typeAnswer}
        setTypeAnswer={setTypeAnswer}
        cardTagsInput={cardTagsInput}
        setCardTagsInput={setCardTagsInput}
        onSave={handleSaveCard}
        allDecks={validDecks}
        activeDeckId={
          currentView === 'review'
            ? reviewQueue[currentCardIndex]?._deckId || activeDeckId
            : activeDeckId
        }
        editingCardId={editingCardId}
      />

      <Toast toast={toast} />
    </div>
  );
}