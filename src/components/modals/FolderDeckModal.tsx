import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Palette,
  Folder,
  FolderPlus,
  BookOpen,
  Volume2,
  Check,
  Play,
  Star,
  ArrowUpDown,
  X,
  SlidersHorizontal,
  CornerDownRight,
  Search,
  Layers,
  Tag,
  Target,
  CalendarDays,
  Gauge,
} from 'lucide-react';
import type {
  CardVisualStyle,
  DeckCardOrder,
  FolderPathOption,
  ProgressiveRevealMode,
  WeekdayIndex,
  WeeklyNewLimitsMap,
} from '../../types';
import {
  WEEKDAY_META,
  createDefaultWeeklyNewLimits,
} from '../../utils/helpers';
import {
  FOLDER_THEMES,
  DECK_THEMES,
  VOICE_LANGUAGES,
} from '../../constants/themes';
import {
  CURATED_ICONS,
  CURATED_EMOJIS,
  ICON_CATEGORIES,
  EMOJI_CATEGORIES,
  CARD_VISUAL_STYLES,
  BADGE_PRESETS,
  getCuratedIconMeta,
  getCardStyleProps,
  extractItemAccentRgb,
  isCuratedIconKey,
  type IconCategoryId,
  type EmojiCategoryId,
} from '../../constants/icons';
import {
  inferVoiceLangFromDeckName,
  speakSmartCardText,
  SPEECH_SPEED_OPTIONS,
} from '../../utils/speech';
import { GlassSelect } from '../ui/GlassSelect';
import {
  EmojiIcon,
  FlagSvg,
  TextWithFlags,
  voiceLangToFlagCode,
} from '../ui/EmojiIcon';

interface FolderDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  modalMode: 'create' | 'edit';
  modalType: 'folder' | 'deck';
  setModalType?: (type: 'folder' | 'deck') => void;
  parentFolderId?: string | null;
  setParentFolderId?: (id: string | null) => void;
  folderPaths?: FolderPathOption[];
  newItemName: string;
  setNewItemName: (val: string) => void;
  newItemDesc: string;
  setNewItemDesc: (val: string) => void;
  newItemColor: string;
  setNewItemColor: (val: string) => void;
  newItemIcon?: string;
  setNewItemIcon?: (val: string) => void;
  newItemCardStyle?: CardVisualStyle;
  setNewItemCardStyle?: (val: CardVisualStyle) => void;
  newItemBadge?: string;
  setNewItemBadge?: (val: string) => void;
  newItemPinned?: boolean;
  setNewItemPinned?: (val: boolean) => void;
  newItemVoiceLang?: string;
  setNewItemVoiceLang?: (val: string) => void;
  newItemAutoPlay?: boolean;
  setNewItemAutoPlay?: (val: boolean) => void;
  newItemSpeechRate?: number;
  setNewItemSpeechRate?: (val: number) => void;
  newItemColorPinyinTones?: boolean;
  setNewItemColorPinyinTones?: (val: boolean) => void;
  newItemProgressiveReveal?: ProgressiveRevealMode;
  setNewItemProgressiveReveal?: (val: ProgressiveRevealMode) => void;
  newItemCardOrder?: DeckCardOrder;
  setNewItemCardOrder?: (val: DeckCardOrder) => void;
  newItemDailyLimitOverride?: number | '';
  setNewItemDailyLimitOverride?: (val: number | '') => void;
  newItemWeeklyLimitsEnabled?: boolean;
  setNewItemWeeklyLimitsEnabled?: (val: boolean) => void;
  newItemWeeklyLimits?: WeeklyNewLimitsMap;
  setNewItemWeeklyLimits?: (val: WeeklyNewLimitsMap) => void;
  newItemWeeklyNewGoal?: number | '';
  setNewItemWeeklyNewGoal?: (val: number | '') => void;
  newItemShowHskProjection?: boolean;
  setNewItemShowHskProjection?: (val: boolean) => void;
  isMandarinDeckEditing?: boolean;
  initialSection?: 'style' | 'study';
  focusRhythmOnOpen?: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

const normalizeSearch = (str: string) =>
  str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

const inferIconFromName = (name: string): string | null => {
  const lower = name.toLowerCase();
  if (/mandarim|chin[eê]s|chinese|hsk|pinyin/.test(lower)) return '🇨🇳';
  if (/ingl[eê]s.*brit|uk\b|reino unido/.test(lower)) return '🇬🇧';
  if (/ingl[eê]s|english/.test(lower)) return '🇺🇸';
  if (/espanhol|espa[nñ]ol/.test(lower)) return '🇪🇸';
  if (/franc[eê]s|fran[cç]ais/.test(lower)) return '🇫🇷';
  if (/alem[aã]o|deutsch/.test(lower)) return '🇩🇪';
  if (/japon[eê]s|nihongo|jlpt/.test(lower)) return '🇯🇵';
  if (/coreano|hangul|topik/.test(lower)) return '🇰🇷';
  if (/italiano/.test(lower)) return '🇮🇹';
  if (/portugu[eê]s|reda[cç][aã]o|gram[aá]tica/.test(lower)) return 'icon:quill';
  if (/direito|lei|constitucional|penal|jur[ií]dic/.test(lower)) return 'icon:scales';
  if (/concurso|edital|tribunal|administra/.test(lower)) return 'icon:landmark';
  if (/filosofia|hist[oó]ria|sociologia/.test(lower)) return 'icon:classical-pillars';
  if (/programa[cç][aã]o|c[oó]digo|ti\b|javascript|typescript|python|react/.test(lower)) return 'icon:braces';
  if (/linux|devops|terminal|shell|redes/.test(lower)) return 'icon:terminal';
  if (/medicina|sa[uú]de|sus|cl[ií]nica|enfermagem/.test(lower)) return 'icon:asclepius';
  if (/biologia|gen[eé]tica|anatomia/.test(lower)) return 'icon:dna';
  if (/qu[ií]mica|farmac/.test(lower)) return 'icon:flask';
  if (/f[ií]sica|qu[aâ]ntica/.test(lower)) return 'icon:atom';
  if (/exatas|matem[aá]tica|c[aá]lculo|estat[ií]stica/.test(lower)) return 'icon:sigma';
  if (/finan[cç]as|economia|banc[aá]ri|invest/.test(lower)) return 'icon:finance';
  if (/xadrez|estrat[eé]gia|l[oó]gica|racioc[ií]nio/.test(lower)) return 'icon:chess-knight';
  if (/m[uú]sica|harmonia/.test(lower)) return 'icon:music';
  if (/design|arte|arquitetura/.test(lower)) return 'icon:palette';
  return null;
};

export const FolderDeckModal: React.FC<FolderDeckModalProps> = ({
  isOpen,
  onClose,
  modalMode,
  modalType,
  setModalType,
  parentFolderId = null,
  setParentFolderId,
  folderPaths = [],
  newItemName,
  setNewItemName,
  newItemDesc,
  setNewItemDesc,
  newItemColor,
  setNewItemColor,
  newItemIcon = '',
  setNewItemIcon,
  newItemCardStyle = 'glass',
  setNewItemCardStyle,
  newItemBadge = '',
  setNewItemBadge,
  newItemPinned = false,
  setNewItemPinned,
  newItemVoiceLang = 'auto',
  setNewItemVoiceLang,
  newItemAutoPlay = false,
  setNewItemAutoPlay,
  newItemSpeechRate = 1.0,
  setNewItemSpeechRate,
  newItemColorPinyinTones = false,
  setNewItemColorPinyinTones,
  newItemProgressiveReveal = 'off',
  setNewItemProgressiveReveal,
  newItemCardOrder = 'random',
  setNewItemCardOrder,
  newItemDailyLimitOverride = '',
  setNewItemDailyLimitOverride,
  newItemWeeklyLimitsEnabled = false,
  setNewItemWeeklyLimitsEnabled,
  newItemWeeklyLimits,
  setNewItemWeeklyLimits,
  newItemWeeklyNewGoal = '',
  setNewItemWeeklyNewGoal,
  newItemShowHskProjection = false,
  setNewItemShowHskProjection,
  isMandarinDeckEditing = false,
  initialSection = 'style',
  focusRhythmOnOpen = false,
  onSubmit,
}) => {
  const [hasTouchedVoiceLang, setHasTouchedVoiceLang] = useState(false);
  const [hasTouchedIcon, setHasTouchedIcon] = useState(false);
  const [hasTouchedToneSetting, setHasTouchedToneSetting] = useState(false);
  const [activeSection, setActiveSection] = useState<'style' | 'study'>('style');
  const [pickerTab, setPickerTab] = useState<'emojis' | 'icons'>('emojis');
  const [emojiCategory, setEmojiCategory] = useState<'all' | EmojiCategoryId>('all');
  const [iconCategory, setIconCategory] = useState<'all' | IconCategoryId>('all');
  const [iconQuery, setIconQuery] = useState('');
  const [weekdayDrafts, setWeekdayDrafts] = useState<Record<WeekdayIndex, string>>({
    0: '10',
    1: '10',
    2: '10',
    3: '10',
    4: '10',
    5: '10',
    6: '10',
  });
  const rhythmSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setHasTouchedVoiceLang(false);
      setHasTouchedIcon(false);
      setHasTouchedToneSetting(false);
      setActiveSection('style');
      setEmojiCategory('all');
      setIconCategory('all');
      setIconQuery('');
    } else {
      setPickerTab(isCuratedIconKey(newItemIcon) ? 'icons' : 'emojis');
      const targetSection = modalType === 'deck' ? initialSection : 'style';
      setActiveSection(targetSection);
      const safeLimits =
        newItemWeeklyLimits ||
        createDefaultWeeklyNewLimits(
          newItemDailyLimitOverride === '' ? 10 : Number(newItemDailyLimitOverride)
        );
      setWeekdayDrafts({
        0: String(safeLimits[0] ?? 0),
        1: String(safeLimits[1] ?? 0),
        2: String(safeLimits[2] ?? 0),
        3: String(safeLimits[3] ?? 0),
        4: String(safeLimits[4] ?? 0),
        5: String(safeLimits[5] ?? 0),
        6: String(safeLimits[6] ?? 0),
      });
      if (modalType === 'deck' && targetSection === 'study' && focusRhythmOnOpen) {
        requestAnimationFrame(() => {
          rhythmSectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        });
      }
    }
  }, [isOpen, modalType, initialSection, focusRhythmOnOpen]);

  const emojiQueryMatches = useMemo(() => {
    const tokens = normalizeSearch(iconQuery).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return CURATED_EMOJIS;
    return CURATED_EMOJIS.filter((entry) => {
      const haystack = normalizeSearch(`${entry.label} ${entry.keywords.join(' ')}`);
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [iconQuery]);

  const iconQueryMatches = useMemo(() => {
    const tokens = normalizeSearch(iconQuery).split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return CURATED_ICONS;
    return CURATED_ICONS.filter((entry) => {
      const haystack = normalizeSearch(`${entry.label} ${entry.keywords.join(' ')}`);
      return tokens.every((tok) => haystack.includes(tok));
    });
  }, [iconQuery]);

  const filteredEmojis = useMemo(() => {
    if (emojiCategory === 'all') return emojiQueryMatches;
    return emojiQueryMatches.filter((entry) => entry.category === emojiCategory);
  }, [emojiCategory, emojiQueryMatches]);

  const filteredIcons = useMemo(() => {
    if (iconCategory === 'all') return iconQueryMatches;
    return iconQueryMatches.filter((entry) => entry.category === iconCategory);
  }, [iconCategory, iconQueryMatches]);

  if (!isOpen) return null;

  const SAMPLE_PHRASES: Record<string, string> = {
    auto: '你好，欢迎学习中文！',
    'pt-BR': 'Olá! Que ótimo ter você estudando hoje. Vamos revisar seus cartões?',
    'pt-PT': 'Olá! Que ótimo ter-te a estudar hoje. Vamos rever os teus cartões?',
    'en-US': "Hey there! Ready to practice your English pronunciation today? Let's get started!",
    'en-GB': "Hello! Ready to practise your British English pronunciation today? Let's begin!",
    'es-ES': '¡Hola! ¿Estás listo para practicar tu pronunciación en español hoy?',
    'es-MX': '¡Hola! ¿Qué tal? Vamos a practicar tu español con una entonación natural.',
    'zh-CN': '你好！欢迎学习中文，今天我们一起练习发音吧！',
    'zh-TW': '你好！歡迎學習中文，今天我們一起練習發音吧！',
    'fr-FR': "Bonjour ! Prêt à pratiquer votre prononciation aujourd'hui ?",
    'de-DE': 'Hallo! Bist du bereit, heute deine Aussprache zu üben?',
    'ja-JP': 'こんにちは！今日も一緒に楽しく勉強しましょう。',
    'ko-KR': '안녕하세요! 오늘도 함께 즐겁게 공부해 봐요.',
  };

  const handleNameChange = (val: string) => {
    setNewItemName(val);
    if (modalMode === 'create') {
      if (modalType === 'deck' && !hasTouchedVoiceLang && setNewItemVoiceLang) {
        const inferred = inferVoiceLangFromDeckName(val);
        if (inferred) {
          setNewItemVoiceLang(inferred);
          if (
            inferred.toLowerCase().startsWith('zh') &&
            !hasTouchedToneSetting &&
            setNewItemColorPinyinTones
          ) {
            setNewItemColorPinyinTones(true);
            setNewItemShowHskProjection?.(true);
          }
        }
      }
      if (!hasTouchedIcon && setNewItemIcon) {
        const iconGuess = inferIconFromName(val);
        if (iconGuess) setNewItemIcon(iconGuess);
      }
    }
  };

  const handlePreviewVoice = () => {
    const langCode =
      newItemVoiceLang === 'auto'
        ? inferVoiceLangFromDeckName(newItemName) || 'pt-BR'
        : newItemVoiceLang;
    const phrase = SAMPLE_PHRASES[langCode] || SAMPLE_PHRASES['pt-BR'];
    speakSmartCardText({
      htmlContent: phrase,
      deck: {
        id: 'preview',
        name: newItemName,
        parentId: null,
        voiceLang: langCode,
        cards: [],
      },
      rate: newItemSpeechRate,
      forcePlay: true,
    });
  };

  const themesList = modalType === 'folder' ? FOLDER_THEMES : DECK_THEMES;
  const activeThemeObj =
    themesList.find((t) => t.color === newItemColor) || themesList[0];
  const selectedIconMeta = getCuratedIconMeta(newItemIcon);
  const previewCardProps = getCardStyleProps(newItemCardStyle, newItemColor);
  const accentRgb = extractItemAccentRgb(newItemColor);
  const cleanPreviewBadge = newItemBadge.trim();
  const previewWeeklyGoal =
    newItemWeeklyNewGoal !== '' && Number(newItemWeeklyNewGoal) > 0
      ? Math.round(Number(newItemWeeklyNewGoal))
      : 0;
  const previewWeeklySample = previewWeeklyGoal
    ? Math.min(previewWeeklyGoal, Math.max(1, Math.round(previewWeeklyGoal * 0.6)))
    : 0;

  const renderWeeklyGoalBlock = () => {
    if (!setNewItemWeeklyNewGoal) return null;
    return (
      <div className="p-3.5 sm:p-4 rounded-2xl app-inset border space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[12px] font-semibold t-sec flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 t-accent-strong" />
            Meta semanal de cartões novos
          </label>
          <span
            className={`app-chip whitespace-nowrap shrink-0 ${
              previewWeeklyGoal > 0 ? 'chip-new' : ''
            }`}
          >
            {previewWeeklyGoal > 0 ? `${previewWeeklyGoal} novas/sem` : 'Opcional'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { label: 'Sem meta', val: '' as const },
            { label: '15', val: 15 },
            { label: '25', val: 25 },
            { label: '30', val: 30 },
            { label: '40', val: 40 },
            { label: '50', val: 50 },
          ].map((preset) => {
            const active =
              preset.val === ''
                ? previewWeeklyGoal === 0
                : previewWeeklyGoal === preset.val;
            return (
              <button
                key={String(preset.val)}
                type="button"
                onClick={() => setNewItemWeeklyNewGoal(preset.val)}
                className={`h-8 px-2.5 rounded-lg text-xs font-semibold border transition-all tabular-nums ${
                  active
                    ? 'app-btn-primary border-transparent'
                    : 'app-btn-secondary'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
          <input
            type="number"
            min={0}
            max={9999}
            inputMode="numeric"
            value={newItemWeeklyNewGoal === '' ? '' : newItemWeeklyNewGoal}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                setNewItemWeeklyNewGoal('');
                return;
              }
              const parsed = parseInt(raw, 10);
              if (!Number.isFinite(parsed) || parsed <= 0) {
                setNewItemWeeklyNewGoal('');
              } else {
                setNewItemWeeklyNewGoal(Math.min(9999, parsed));
              }
            }}
            placeholder="Outro..."
            aria-label="Meta semanal personalizada de cartões novos"
            className="app-input w-24 h-8 rounded-lg px-2.5 text-xs tabular-nums"
          />
        </div>

        <p className="text-[11px] t-muted leading-snug">
          Acompanha os cartões novos estudados de segunda a domingo, independente do limite diário.
        </p>
      </div>
    );
  };

  const orderOptions: { id: DeckCardOrder; label: string; desc: string }[] = [
    {
      id: 'random',
      label: 'Aleatória',
      desc: 'Embaralha a sessão (liberação diária segue a ordem do baralho)',
    },
    {
      id: 'hardest',
      label: 'Difíceis primeiro',
      desc: 'Prioriza maior dificuldade FSRS',
    },
    {
      id: 'sequential',
      label: 'Sequencial',
      desc: 'Segue a ordem de criação do baralho',
    },
  ];

  return (
    <div
      className="fixed inset-0 app-modal-backdrop z-[70] flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className="app-modal app-card-sheen rounded-[22px] w-full max-w-[920px] max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho fixo */}
        <div className="shrink-0 px-5 sm:px-6 pt-4 sm:pt-5 pb-3 border-b app-divider flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent-primary)',
                  borderColor: 'var(--accent-border)',
                }}
              >
                {modalType === 'folder' ? (
                  <FolderPlus className="w-[18px] h-[18px]" />
                ) : (
                  <BookOpen className="w-[18px] h-[18px]" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-[18px] sm:text-[20px] font-semibold t-main tracking-[-0.02em] leading-tight truncate">
                  {modalMode === 'edit' ? 'Personalizar ' : 'Criar '}
                  {modalType === 'folder' ? 'Coleção' : 'Baralho'}
                </h3>
                <p className="text-xs t-muted mt-0.5 truncate hidden sm:block">
                  {modalType === 'folder'
                    ? 'Personalize símbolo, acabamento, etiqueta e cor da coleção'
                    : 'Configure identidade visual, símbolo, voz e comportamento de estudo'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Alternador rápido Coleção <-> Baralho no cabeçalho em telas médias+ */}
              {modalMode === 'create' && setModalType && (
                <div className="hidden sm:grid grid-cols-2 gap-1 p-1 rounded-xl glass-segment">
                  <button
                    type="button"
                    onClick={() => {
                      setModalType('folder');
                      setActiveSection('style');
                    }}
                    className={`h-7 px-2.5 rounded-[8px] text-[11.5px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      modalType === 'folder'
                        ? 'glass-segment-active'
                        : 't-muted app-row-hover border border-transparent'
                    }`}
                  >
                    <Folder className="w-3 h-3" />
                    Coleção
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalType('deck')}
                    className={`h-7 px-2.5 rounded-[8px] text-[11.5px] font-semibold flex items-center justify-center gap-1.5 transition-all ${
                      modalType === 'deck'
                        ? 'glass-segment-active'
                        : 't-muted app-row-hover border border-transparent'
                    }`}
                  >
                    <BookOpen className="w-3 h-3" />
                    Baralho
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="app-icon-btn shrink-0"
                title="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Alternador Coleção <-> Baralho no mobile */}
          {modalMode === 'create' && setModalType && (
            <div className="grid sm:hidden grid-cols-2 gap-1 p-1 rounded-xl glass-segment">
              <button
                type="button"
                onClick={() => {
                  setModalType('folder');
                  setActiveSection('style');
                }}
                className={`h-8 px-3 rounded-[9px] text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  modalType === 'folder'
                    ? 'glass-segment-active'
                    : 't-muted app-row-hover border border-transparent'
                }`}
              >
                <Folder className="w-3.5 h-3.5" />
                Nova Coleção
              </button>
              <button
                type="button"
                onClick={() => setModalType('deck')}
                className={`h-8 px-3 rounded-[9px] text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  modalType === 'deck'
                    ? 'glass-segment-active'
                    : 't-muted app-row-hover border border-transparent'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Novo Baralho
              </button>
            </div>
          )}
        </div>

        <form onSubmit={onSubmit} className="flex flex-col flex-1 min-h-0">
          {/* Layout 2 colunas no desktop (preview fixo à esquerda + opções roláveis à direita) e preview fixo no topo no mobile */}
          <div className="flex-1 min-h-0 flex flex-col md:grid md:grid-cols-[276px_minmax(0,1fr)] overflow-hidden">
            {/* COLUNA / TOPO FIXO: PRÉVIA AO VIVO DO CARD */}
            <aside className="shrink-0 sticky top-0 z-10 border-b md:border-b-0 md:border-r app-divider app-inset px-4 py-3 md:p-5 flex flex-col md:justify-center gap-2.5 md:gap-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="app-eyebrow">Prévia ao vivo</span>
                {setNewItemPinned && (
                  <button
                    type="button"
                    onClick={() => setNewItemPinned(!newItemPinned)}
                    className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-all ${
                      newItemPinned
                        ? 'bg-amber-500/15 text-amber-400 border-amber-500/35'
                        : 'app-btn-secondary'
                    }`}
                    title="Fixar no topo da biblioteca"
                  >
                    <Star
                      className={`w-3 h-3 ${
                        newItemPinned ? 'fill-current text-amber-400' : ''
                      }`}
                    />
                    {newItemPinned ? 'Fixado' : 'Fixar'}
                  </button>
                )}
              </div>

              <div
                className={`${previewCardProps.className} rounded-[18px] p-3.5 md:p-4 border flex flex-col gap-3 md:gap-4 transition-all duration-200`}
                style={previewCardProps.style}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div
                    className={`app-tile-icon w-10 h-10 md:w-11 md:h-11 rounded-xl flex items-center justify-center shrink-0 text-xl transition-all duration-300 ${newItemColor}`}
                  >
                    {newItemIcon ? (
                      <EmojiIcon icon={newItemIcon} size="lg" />
                    ) : modalType === 'folder' ? (
                      <Folder className="w-5 h-5" />
                    ) : (
                      <BookOpen className="w-5 h-5" />
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {newItemPinned && (
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                    )}
                    {previewWeeklyGoal > 0 && (
                      <span className="app-chip chip-new md:hidden whitespace-nowrap">
                        {previewWeeklyGoal}/sem
                      </span>
                    )}
                    <span className="app-chip chip-new">12</span>
                    <span className="app-chip chip-review">8</span>
                  </div>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-semibold t-main text-[14.5px] md:text-[15px] leading-snug truncate">
                      <TextWithFlags
                        text={
                          newItemName.trim() ||
                          (modalType === 'folder'
                            ? 'Nome da Coleção'
                            : 'Nome do Baralho')
                        }
                        flagSize="sm"
                      />
                    </span>
                    {cleanPreviewBadge && (
                      <span
                        className="app-item-badge"
                        style={{ '--item-rgb': accentRgb } as React.CSSProperties}
                      >
                        {cleanPreviewBadge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11.5px] md:text-xs t-muted truncate mt-0.5">
                    {newItemDesc.trim() ||
                      `${activeThemeObj?.label || 'Padrão'} · ${
                        CARD_VISUAL_STYLES.find((s) => s.id === newItemCardStyle)
                          ?.label || 'Vidro'
                      }`}
                  </p>
                </div>

                {/* Barra de domínio, meta semanal e rodapé (compacta no mobile, completa no desktop) */}
                <div className="hidden md:flex flex-col gap-2.5">
                  <div className="flex items-center gap-2">
                    <div className="app-progress flex-1" style={{ height: 4 }}>
                      <div className="app-progress-bar" style={{ width: '78%' }} />
                    </div>
                    <span className="text-[10.5px] font-semibold t-sec tabular-nums">
                      78%
                    </span>
                  </div>
                  {previewWeeklyGoal > 0 && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1.5 text-[10.5px] t-muted tabular-nums">
                        <span className="inline-flex items-center gap-1 truncate">
                          <Target
                            className="w-2.5 h-2.5 shrink-0"
                            style={{ color: 'var(--chip-new-fg)' }}
                          />
                          <strong className="font-semibold t-sec">
                            {previewWeeklySample}/{previewWeeklyGoal}
                          </strong>{' '}
                          novas esta semana
                        </span>
                      </div>
                      <div
                        className="w-full rounded-full overflow-hidden"
                        style={{
                          height: 3,
                          backgroundColor: 'var(--bg-inset)',
                          boxShadow: 'inset 0 0 0 1px var(--border-subtle)',
                        }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.round(
                                (previewWeeklySample / previewWeeklyGoal) * 100
                              )
                            )}%`,
                            backgroundColor: 'var(--chip-new-fg)',
                          }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="pt-2.5 border-t app-divider flex items-center justify-between gap-2 text-[11.5px] t-muted">
                    <span>
                      {modalType === 'folder' ? '3 baralhos' : '42 cartões'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold t-sec">
                      <Play className="w-2.5 h-2.5 fill-current t-accent-strong" />
                      Estudar
                    </span>
                  </div>
                </div>
              </div>

              {/* Resumo discreto dos tokens escolhidos no desktop */}
              <div className="hidden md:flex flex-wrap items-center gap-1.5 text-[11px] t-muted pt-0.5">
                <span className="app-chip">{activeThemeObj?.label || 'Padrão'}</span>
                <span className="app-chip">
                  {CARD_VISUAL_STYLES.find((s) => s.id === newItemCardStyle)?.label ||
                    'Vidro'}
                </span>
                {selectedIconMeta && (
                  <span className="app-chip app-chip-accent">
                    {selectedIconMeta.label}
                  </span>
                )}
                {previewWeeklyGoal > 0 && (
                  <span className="app-chip chip-new">
                    {previewWeeklyGoal}/sem
                  </span>
                )}
              </div>
            </aside>

            {/* COLUNA DIREITA: OPÇÕES ROLÁVEIS */}
            <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-4 sm:px-6 py-4 space-y-4">

            {modalType === 'deck' && (
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl glass-segment">
                <button
                  type="button"
                  onClick={() => setActiveSection('style')}
                  className={`h-8 px-3 rounded-[9px] text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    activeSection === 'style'
                      ? 'glass-segment-active'
                      : 't-muted app-row-hover border border-transparent'
                  }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  Identidade & Local
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('study')}
                  className={`h-8 px-3 rounded-[9px] text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                    activeSection === 'study'
                      ? 'glass-segment-active'
                      : 't-muted app-row-hover border border-transparent'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Voz & Metas FSRS
                </button>
              </div>
            )}

            {(modalType === 'folder' || activeSection === 'style') && (
              <>
                {/* Nome e Localização */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    className={
                      setParentFolderId && folderPaths.length > 0
                        ? ''
                        : 'sm:col-span-2'
                    }
                  >
                    <label className="app-field-label">Nome</label>
                    <input
                      type="text"
                      autoFocus
                      required
                      value={newItemName}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder={
                        modalType === 'folder'
                          ? 'Ex: Mandarim HSK, Concurso, Faculdade...'
                          : 'Ex: Vocabulário Mandarim, Frases...'
                      }
                      className="app-input-inset w-full h-10 rounded-xl px-3.5 text-[13.5px]"
                    />
                  </div>

                  {setParentFolderId && folderPaths.length > 0 && (
                    <div>
                      <label className="app-field-label flex items-center gap-1.5">
                        <CornerDownRight className="w-3.5 h-3.5 t-muted" />
                        Localização
                      </label>
                      <GlassSelect
                        value={parentFolderId || ''}
                        onChange={(val) =>
                          setParentFolderId(val === '' ? null : val)
                        }
                        variant="inset"
                        size="lg"
                        className="w-full"
                        options={folderPaths.map((p) => ({
                          value: p.id || '',
                          label:
                            p.id === null
                              ? 'Biblioteca Principal (Raiz)'
                              : p.path,
                        }))}
                      />
                    </div>
                  )}
                </div>

                {/* Descrição */}
                <div>
                  <label className="app-field-label">Descrição (opcional)</label>
                  <textarea
                    value={newItemDesc}
                    onChange={(e) => setNewItemDesc(e.target.value)}
                    placeholder={
                      modalType === 'folder'
                        ? 'Adicione uma nota ou meta para esta coleção...'
                        : 'Descreva o foco deste baralho...'
                    }
                    className="app-input-inset w-full rounded-xl p-3 text-[13.5px] resize-none h-14 custom-scrollbar"
                  />
                </div>

                {/* Meta semanal de cartões novos para coleções */}
                {modalType === 'folder' && renderWeeklyGoalBlock()}

                {/* Acervo de Emojis + Ícones Vetoriais com Abas, Categorias e Busca */}
                {setNewItemIcon && (
                  <div className="p-3.5 rounded-2xl app-inset border space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="app-eyebrow">Símbolo / Ícone</span>
                        {newItemIcon && (
                          <span className="app-chip app-chip-accent">
                            {selectedIconMeta?.label || 'Personalizado'}
                          </span>
                        )}
                      </div>
                      {newItemIcon && (
                        <button
                          type="button"
                          onClick={() => {
                            setHasTouchedIcon(true);
                            setNewItemIcon('');
                          }}
                          className="text-[11px] font-semibold t-accent hover:underline"
                        >
                          Usar padrão
                        </button>
                      )}
                    </div>

                    {/* Abas Emojis vs Ícones */}
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl glass-segment">
                      <button
                        type="button"
                        onClick={() => setPickerTab('emojis')}
                        className={`h-8 px-3 rounded-[9px] text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                          pickerTab === 'emojis'
                            ? 'glass-segment-active'
                            : 't-muted app-row-hover border border-transparent'
                        }`}
                      >
                        <span>Emojis</span>
                        <span className="text-[10.5px] opacity-75 tabular-nums">
                          ({emojiQueryMatches.length})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickerTab('icons')}
                        className={`h-8 px-3 rounded-[9px] text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                          pickerTab === 'icons'
                            ? 'glass-segment-active'
                            : 't-muted app-row-hover border border-transparent'
                        }`}
                      >
                        <span>Ícones</span>
                        <span className="text-[10.5px] opacity-75 tabular-nums">
                          ({iconQueryMatches.length})
                        </span>
                      </button>
                    </div>

                    {/* Busca rápida */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 t-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none z-10" />
                      <input
                        type="text"
                        value={iconQuery}
                        onChange={(e) => setIconQuery(e.target.value)}
                        placeholder={
                          pickerTab === 'emojis'
                            ? 'Buscar emoji (ex: brasil, mandarim, direito, livro, foco)...'
                            : 'Buscar ícone (ex: xadrez, direito, código, caligrafia, prisma)...'
                        }
                        className="app-input w-full h-9 rounded-xl pl-8 pr-8 text-xs"
                      />
                      {iconQuery && (
                        <button
                          type="button"
                          onClick={() => setIconQuery('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-md flex items-center justify-center t-muted app-row-hover"
                          title="Limpar busca"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {/* Categorias da aba ativa */}
                    {pickerTab === 'emojis' ? (
                      <>
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setEmojiCategory('all')}
                            className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-all ${
                              emojiCategory === 'all'
                                ? 'glass-segment-active'
                                : 'app-btn-soft'
                            }`}
                          >
                            Todos
                          </button>
                          {EMOJI_CATEGORIES.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setEmojiCategory(cat.id)}
                              className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-all ${
                                emojiCategory === cat.id
                                  ? 'glass-segment-active'
                                  : 'app-btn-soft'
                              }`}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>

                        {filteredEmojis.length === 0 ? (
                          <div className="py-5 text-center text-xs t-muted space-y-2">
                            <div>
                              Nenhum emoji encontrado para &ldquo;{iconQuery}&rdquo;.
                            </div>
                            {iconQueryMatches.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setIconCategory('all');
                                  setPickerTab('icons');
                                }}
                                className="text-xs font-semibold t-accent hover:underline"
                              >
                                Ver {iconQueryMatches.length} resultado(s) em Ícones →
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 max-h-40 overflow-y-auto custom-scrollbar pr-0.5">
                            {filteredEmojis.map((entry) => {
                              const active = newItemIcon === entry.value;
                              return (
                                <button
                                  key={entry.value}
                                  type="button"
                                  onClick={() => {
                                    setHasTouchedIcon(true);
                                    setNewItemIcon(active ? '' : entry.value);
                                  }}
                                  className={`h-10 rounded-xl flex items-center justify-center border transition-all ${
                                    active
                                      ? 'glass-segment-active scale-[1.03]'
                                      : 'border-transparent t-sec app-row-hover'
                                  }`}
                                  title={entry.label}
                                  aria-label={entry.label}
                                  aria-pressed={active}
                                >
                                  <EmojiIcon icon={entry.value} size="md" />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setIconCategory('all')}
                            className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-all ${
                              iconCategory === 'all'
                                ? 'glass-segment-active'
                                : 'app-btn-soft'
                            }`}
                          >
                            Todos
                          </button>
                          {ICON_CATEGORIES.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              onClick={() => setIconCategory(cat.id)}
                              className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border transition-all ${
                                iconCategory === cat.id
                                  ? 'glass-segment-active'
                                  : 'app-btn-soft'
                              }`}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>

                        {filteredIcons.length === 0 ? (
                          <div className="py-5 text-center text-xs t-muted space-y-2">
                            <div>
                              Nenhum ícone encontrado para &ldquo;{iconQuery}&rdquo;.
                            </div>
                            {emojiQueryMatches.length > 0 && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEmojiCategory('all');
                                  setPickerTab('emojis');
                                }}
                                className="text-xs font-semibold t-accent hover:underline"
                              >
                                Ver {emojiQueryMatches.length} resultado(s) em Emojis →
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 max-h-40 overflow-y-auto custom-scrollbar pr-0.5">
                            {filteredIcons.map((entry) => {
                              const active = newItemIcon === entry.value;
                              return (
                                <button
                                  key={entry.value}
                                  type="button"
                                  onClick={() => {
                                    setHasTouchedIcon(true);
                                    setNewItemIcon(active ? '' : entry.value);
                                  }}
                                  className={`h-10 rounded-xl flex items-center justify-center border transition-all ${
                                    active
                                      ? 'glass-segment-active scale-[1.03]'
                                      : 'border-transparent t-sec app-row-hover'
                                  }`}
                                  title={entry.label}
                                  aria-label={entry.label}
                                  aria-pressed={active}
                                >
                                  <EmojiIcon icon={entry.value} size="md" />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* Acabamento do Card + Etiqueta Curta */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {setNewItemCardStyle && (
                    <div className="p-3.5 rounded-2xl app-inset border space-y-2.5">
                      <div className="app-eyebrow flex items-center gap-1.5">
                        <Layers className="w-3 h-3 t-accent-strong" />
                        Acabamento do Card
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {CARD_VISUAL_STYLES.map((opt) => {
                          const selected = newItemCardStyle === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setNewItemCardStyle(opt.id)}
                              className={`p-2.5 rounded-xl border text-left transition-all ${
                                selected
                                  ? 'glass-segment-active'
                                  : 'app-btn-secondary'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1.5 mb-1">
                                <span className="text-xs font-semibold t-main">
                                  {opt.label}
                                </span>
                                <span
                                  className="w-4 h-2.5 rounded-[4px] border shrink-0"
                                  style={
                                    opt.id === 'gradient'
                                      ? {
                                          background: `linear-gradient(135deg, rgba(${accentRgb}, 0.42), rgba(${accentRgb}, 0.08))`,
                                          borderColor: `rgba(${accentRgb}, 0.35)`,
                                        }
                                      : opt.id === 'accent-border'
                                      ? {
                                          backgroundColor: 'var(--bg-surface)',
                                          borderColor: `rgba(${accentRgb}, 0.85)`,
                                          boxShadow: `inset 0 2px 0 rgba(${accentRgb}, 0.85)`,
                                        }
                                      : opt.id === 'minimal'
                                      ? {
                                          backgroundColor: 'transparent',
                                          borderColor: 'var(--border-strong)',
                                        }
                                      : {
                                          background:
                                            'var(--glass-sheen), var(--bg-surface)',
                                          borderColor: 'var(--border-strong)',
                                        }
                                  }
                                />
                              </div>
                              <div className="text-[10.5px] t-muted leading-tight">
                                {opt.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {setNewItemBadge && (
                    <div className="p-3.5 rounded-2xl app-inset border space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="app-eyebrow flex items-center gap-1.5">
                          <Tag className="w-3 h-3 t-accent-strong" />
                          Etiqueta Curta (opcional)
                        </span>
                        {newItemBadge && (
                          <button
                            type="button"
                            onClick={() => setNewItemBadge('')}
                            className="text-[11px] font-semibold t-accent hover:underline"
                          >
                            Limpar
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        maxLength={20}
                        value={newItemBadge}
                        onChange={(e) => setNewItemBadge(e.target.value)}
                        placeholder="Ex: Edital 2026, HSK 3, C1..."
                        className="app-input w-full h-9 rounded-xl px-3 text-xs"
                      />
                      <div className="flex flex-wrap gap-1">
                        {BADGE_PRESETS.map((preset) => {
                          const active =
                            newItemBadge.trim().toLowerCase() ===
                            preset.toLowerCase();
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() =>
                                setNewItemBadge(active ? '' : preset)
                              }
                              className={`h-6 px-2 rounded-md text-[10.5px] font-semibold border transition-all ${
                                active
                                  ? 'glass-segment-active'
                                  : 'app-btn-soft'
                              }`}
                            >
                              {preset}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Paleta de Cores */}
                <div>
                  <div className="app-eyebrow flex items-center gap-1.5 mb-2">
                    <Palette className="w-3 h-3 t-accent-strong" />
                    Cor · {activeThemeObj?.label}
                  </div>
                  <div className="grid grid-cols-6 sm:grid-cols-10 gap-2 p-3 rounded-2xl app-inset border">
                    {themesList.map((theme) => {
                      const selected = newItemColor === theme.color;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => setNewItemColor(theme.color)}
                          className={`relative h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
                            theme.color
                          } ${
                            selected
                              ? 'scale-105 z-10'
                              : 'opacity-75 hover:opacity-100 hover:scale-105'
                          }`}
                          style={
                            selected
                              ? {
                                  boxShadow:
                                    '0 0 0 2px var(--bg-canvas), 0 0 0 4px var(--accent-primary)',
                                }
                              : undefined
                          }
                          title={theme.label}
                        >
                          {newItemIcon ? (
                            <EmojiIcon icon={newItemIcon} size="sm" />
                          ) : modalType === 'folder' ? (
                            <Folder className="w-4 h-4" />
                          ) : (
                            <BookOpen className="w-4 h-4" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            {modalType === 'deck' && activeSection === 'study' && (
              <div className="space-y-3.5 animate-in fade-in duration-150">
                {setNewItemVoiceLang && (
                  <div className="p-4 rounded-2xl app-inset border space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-[12px] font-semibold t-sec flex items-center gap-2">
                        <Volume2 className="w-3.5 h-3.5 t-accent-strong" />
                        Idioma de Pronúncia (TTS)
                      </label>
                      <button
                        type="button"
                        onClick={handlePreviewVoice}
                        className="app-btn-secondary inline-flex items-center gap-1.5 h-7 px-2.5 rounded-lg text-xs font-semibold"
                      >
                        <Play className="w-3 h-3 fill-current t-accent-strong" /> Testar Voz
                      </button>
                    </div>
                    <GlassSelect
                      value={newItemVoiceLang}
                      onChange={(val) => {
                        setHasTouchedVoiceLang(true);
                        setNewItemVoiceLang(val);
                        if (
                          val.toLowerCase().startsWith('zh') &&
                          !hasTouchedToneSetting &&
                          setNewItemColorPinyinTones
                        ) {
                          setNewItemColorPinyinTones(true);
                        }
                      }}
                      variant="surface"
                      size="lg"
                      className="w-full"
                      options={VOICE_LANGUAGES.map((lang) => {
                        const fCode = voiceLangToFlagCode(lang.code);
                        return {
                          value: lang.code,
                          label: lang.label,
                          icon: fCode ? <FlagSvg code={fCode} size="xs" /> : undefined,
                        };
                      })}
                    />

                    {setNewItemSpeechRate && (
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-xs font-medium t-sec">
                          Velocidade padrão da voz
                        </span>
                        <div className="inline-flex items-center gap-1 p-0.5 rounded-lg glass-segment">
                          {SPEECH_SPEED_OPTIONS.map((spd) => {
                            const active = Math.abs(newItemSpeechRate - spd) < 0.05;
                            return (
                              <button
                                key={spd}
                                type="button"
                                onClick={() => setNewItemSpeechRate(spd)}
                                className={`h-7 px-2.5 rounded-md text-[11.5px] font-mono font-semibold transition-all tabular-nums ${
                                  active
                                    ? 'glass-segment-active'
                                    : 't-muted app-row-hover border border-transparent'
                                }`}
                              >
                                {spd === 1 ? '1.0x' : `${spd}x`}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {setNewItemAutoPlay && (
                      <button
                        type="button"
                        onClick={() => setNewItemAutoPlay(!newItemAutoPlay)}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl app-btn-secondary text-left"
                      >
                        <div className="min-w-0">
                          <span className="text-xs sm:text-[13px] font-medium t-main block">
                            Reproduzir áudio automaticamente
                          </span>
                          <span className="text-[11px] t-muted block mt-0.5">
                            Detecta frente/verso no idioma-alvo (toca no verso em cartões PT → idioma)
                          </span>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                            newItemAutoPlay
                              ? 'app-btn-primary border-transparent'
                              : 'app-checkbox-empty'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    )}
                  </div>
                )}

                {(setNewItemColorPinyinTones || setNewItemProgressiveReveal) && (
                  <div className="p-4 rounded-2xl app-inset border space-y-3">
                    <label className="text-[12px] font-semibold t-sec flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 t-accent-strong" />
                      Modo Idiomas & Mandarim
                    </label>

                    {setNewItemColorPinyinTones && (
                      <button
                        type="button"
                        onClick={() => {
                          setHasTouchedToneSetting(true);
                          setNewItemColorPinyinTones(!newItemColorPinyinTones);
                        }}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl app-btn-secondary text-left"
                      >
                        <div className="min-w-0">
                          <span className="text-xs sm:text-[13px] font-medium t-main block">
                            Colorir tons do Pinyin
                          </span>
                          <span className="text-[11.5px] font-mono block mt-0.5 space-x-1.5">
                            <span className="pinyin-tone-1">mā</span>
                            <span className="pinyin-tone-2">má</span>
                            <span className="pinyin-tone-3">mǎ</span>
                            <span className="pinyin-tone-4">mà</span>
                            <span className="pinyin-tone-5">ma</span>
                          </span>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                            newItemColorPinyinTones
                              ? 'app-btn-primary border-transparent'
                              : 'app-checkbox-empty'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    )}

                    {setNewItemProgressiveReveal && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium t-sec">
                            Revelação Progressiva na Frente
                          </span>
                          <span className="app-chip whitespace-nowrap shrink-0">
                            {newItemProgressiveReveal === 'audio_first'
                              ? 'Em 3 etapas'
                              : newItemProgressiveReveal === 'hanzi_first'
                              ? 'Em 2 etapas'
                              : 'Padrão'}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          {(
                            [
                              {
                                id: 'off' as const,
                                label: 'Padrão',
                                desc: 'Frente completa e vira direto',
                              },
                              {
                                id: 'audio_first' as const,
                                label: 'Áudio → Hanzi → Pinyin',
                                desc: 'Escuta ativa, depois texto e Pinyin',
                              },
                              {
                                id: 'hanzi_first' as const,
                                label: 'Hanzi → Pinyin',
                                desc: 'Reconhecimento visual antes do Pinyin',
                              },
                            ] as const
                          ).map((opt) => {
                            const active = newItemProgressiveReveal === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setNewItemProgressiveReveal(opt.id)}
                                className={`p-2.5 rounded-xl border text-left transition-all ${
                                  active ? 'glass-segment-active' : 'app-btn-secondary'
                                }`}
                              >
                                <div className="text-xs font-semibold t-main leading-snug">
                                  {opt.label}
                                </div>
                                <div className="text-[10.5px] t-muted mt-0.5 leading-snug">
                                  {opt.desc}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {setNewItemShowHskProjection &&
                      (isMandarinDeckEditing ||
                        newItemVoiceLang.toLowerCase().startsWith('zh') ||
                        Boolean(
                          inferVoiceLangFromDeckName(newItemName)
                            ?.toLowerCase()
                            .startsWith('zh')
                        )) && (
                        <button
                          type="button"
                          onClick={() =>
                            setNewItemShowHskProjection(!newItemShowHskProjection)
                          }
                          className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl app-btn-secondary text-left"
                        >
                          <div className="min-w-0">
                            <span className="text-xs sm:text-[13px] font-medium t-main block">
                              Exibir previsão de datas HSK 4 (UFMG) e conclusão
                            </span>
                            <span className="text-[11px] t-muted block mt-0.5">
                              Mostra o painel exclusivo de projeção no topo deste baralho de Mandarim
                            </span>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                              newItemShowHskProjection
                                ? 'app-btn-primary border-transparent'
                                : 'app-checkbox-empty'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        </button>
                      )}
                  </div>
                )}

                {setNewItemCardOrder && (
                  <div className="p-4 rounded-2xl app-inset border space-y-2.5">
                    <label className="text-[12px] font-semibold t-sec flex items-center gap-2">
                      <ArrowUpDown className="w-3.5 h-3.5 t-accent-strong" />
                      Ordem dos Cartões
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {orderOptions.map((opt) => {
                        const active = newItemCardOrder === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setNewItemCardOrder(opt.id)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              active ? 'glass-segment-active' : 'app-btn-secondary'
                            }`}
                          >
                            <div className="text-xs font-semibold t-main">{opt.label}</div>
                            <div className="text-[11px] t-muted mt-0.5 leading-snug">
                              {opt.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {setNewItemDailyLimitOverride && (() => {
                  const todayWeekday = new Date().getDay() as WeekdayIndex;
                  const todayMeta =
                    WEEKDAY_META.find((w) => w.index === todayWeekday) ||
                    WEEKDAY_META[0];
                  const activeWeeklyMap =
                    newItemWeeklyLimits ||
                    createDefaultWeeklyNewLimits(
                      newItemDailyLimitOverride === ''
                        ? 10
                        : Number(newItemDailyLimitOverride)
                    );
                  const weeklyTotal = WEEKDAY_META.reduce(
                    (sum, w) => sum + (activeWeeklyMap[w.index] ?? 0),
                    0
                  );
                  const weeklyAvg = (weeklyTotal / 7).toFixed(1).replace('.', ',');
                  const todayWeeklyVal = activeWeeklyMap[todayWeekday] ?? 0;

                  const syncWeeklyMap = (nextMap: WeeklyNewLimitsMap) => {
                    setNewItemWeeklyLimits?.(nextMap);
                    setWeekdayDrafts({
                      0: String(nextMap[0]),
                      1: String(nextMap[1]),
                      2: String(nextMap[2]),
                      3: String(nextMap[3]),
                      4: String(nextMap[4]),
                      5: String(nextMap[5]),
                      6: String(nextMap[6]),
                    });
                  };

                  return (
                    <div
                      ref={rhythmSectionRef}
                      className="p-4 rounded-2xl app-inset border space-y-3"
                      style={
                        focusRhythmOnOpen
                          ? { borderColor: 'var(--accent-border)' }
                          : undefined
                      }
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-[12px] font-semibold t-sec flex items-center gap-1.5">
                          <Gauge className="w-3.5 h-3.5 t-accent-strong" />
                          Ritmo diário de cartões novos no baralho
                        </label>
                        <span className="app-chip chip-review whitespace-nowrap shrink-0 tabular-nums">
                          {newItemWeeklyLimitsEnabled
                            ? `Hoje (${todayMeta.short}): ${todayWeeklyVal}/dia`
                            : newItemDailyLimitOverride === ''
                            ? 'Padrão Global'
                            : newItemDailyLimitOverride === 0
                            ? '0/dia (Pausado)'
                            : `${newItemDailyLimitOverride} novos/dia`}
                        </span>
                      </div>

                      {!newItemWeeklyLimitsEnabled && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {[
                            { label: 'Padrão', val: '' as const },
                            { label: '0', val: 0 },
                            { label: '5', val: 5 },
                            { label: '8', val: 8 },
                            { label: '10', val: 10 },
                            { label: '15', val: 15 },
                            { label: '20', val: 20 },
                            { label: '30', val: 30 },
                          ].map((p) => (
                            <button
                              key={String(p.val)}
                              type="button"
                              onClick={() => setNewItemDailyLimitOverride(p.val)}
                              className={`h-8 px-2.5 rounded-lg text-xs font-semibold border transition-all tabular-nums ${
                                newItemDailyLimitOverride === p.val
                                  ? 'app-btn-primary border-transparent'
                                  : 'app-btn-secondary'
                              }`}
                            >
                              {p.label}
                            </button>
                          ))}
                          <input
                            type="number"
                            min={0}
                            step={1}
                            inputMode="numeric"
                            value={
                              newItemDailyLimitOverride === ''
                                ? ''
                                : newItemDailyLimitOverride
                            }
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === '') {
                                setNewItemDailyLimitOverride('');
                                return;
                              }
                              const parsed = parseInt(raw, 10);
                              if (!Number.isFinite(parsed) || parsed < 0) {
                                return;
                              }
                              setNewItemDailyLimitOverride(parsed);
                            }}
                            placeholder="Qualquer nº..."
                            aria-label="Limite diário personalizado de cartões novos"
                            className="app-input w-28 h-8 rounded-lg px-2.5 text-xs tabular-nums"
                          />
                        </div>
                      )}

                      {setNewItemWeeklyLimitsEnabled && setNewItemWeeklyLimits && (
                        <div className="pt-2 border-t app-divider space-y-3">
                          <button
                            type="button"
                            onClick={() => {
                              const nextEnabled = !newItemWeeklyLimitsEnabled;
                              if (nextEnabled && !newItemWeeklyLimits) {
                                const seed =
                                  newItemDailyLimitOverride === ''
                                    ? 10
                                    : Number(newItemDailyLimitOverride);
                                syncWeeklyMap(createDefaultWeeklyNewLimits(seed));
                              }
                              setNewItemWeeklyLimitsEnabled(nextEnabled);
                            }}
                            className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl border text-left transition-all ${
                              newItemWeeklyLimitsEnabled
                                ? 'glass-segment-active'
                                : 'app-btn-secondary'
                            }`}
                          >
                            <span className="flex items-center gap-2 text-xs font-medium t-main">
                              <CalendarDays className="w-3.5 h-3.5 t-accent-strong shrink-0" />
                              Configurar por dia da semana
                            </span>
                            <div
                              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 transition-colors ${
                                newItemWeeklyLimitsEnabled
                                  ? 'app-btn-primary border-transparent'
                                  : 'app-checkbox-empty'
                              }`}
                            >
                              <Check className="w-3 h-3" />
                            </div>
                          </button>

                          {newItemWeeklyLimitsEnabled && (
                            <div className="space-y-2.5 animate-in fade-in duration-150">
                              <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                                {WEEKDAY_META.map((day) => {
                                  const isToday = day.index === todayWeekday;
                                  const numVal = activeWeeklyMap[day.index] ?? 0;
                                  return (
                                    <div
                                      key={day.index}
                                      className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all ${
                                        isToday ? 'app-surface' : 'app-btn-soft'
                                      }`}
                                      style={
                                        isToday
                                          ? { borderColor: 'var(--accent-primary)' }
                                          : undefined
                                      }
                                    >
                                      <span
                                        className={`text-[11px] font-semibold leading-none ${
                                          isToday ? 't-accent-strong' : 't-sec'
                                        }`}
                                      >
                                        {day.short}
                                      </span>
                                      <input
                                        type="number"
                                        min={0}
                                        step={1}
                                        inputMode="numeric"
                                        aria-label={`Limite de cartões novos para ${day.label}`}
                                        value={weekdayDrafts[day.index] ?? String(numVal)}
                                        onChange={(e) => {
                                          const raw = e.target.value;
                                          setWeekdayDrafts((prev) => ({
                                            ...prev,
                                            [day.index]: raw,
                                          }));
                                          if (raw === '') {
                                            setNewItemWeeklyLimits({
                                              ...activeWeeklyMap,
                                              [day.index]: 0,
                                            });
                                            return;
                                          }
                                          const parsed = parseInt(raw, 10);
                                          if (Number.isFinite(parsed) && parsed >= 0) {
                                            setNewItemWeeklyLimits({
                                              ...activeWeeklyMap,
                                              [day.index]: parsed,
                                            });
                                          }
                                        }}
                                        onBlur={() => {
                                          setWeekdayDrafts((prev) => ({
                                            ...prev,
                                            [day.index]: String(
                                              activeWeeklyMap[day.index] ?? 0
                                            ),
                                          }));
                                        }}
                                        className="app-input w-full h-8 rounded-lg px-1 text-center text-xs font-semibold tabular-nums"
                                      />
                                      <span className="text-[9.5px] t-muted leading-none">
                                        {numVal === 0
                                          ? 'Folga'
                                          : isToday
                                          ? 'Hoje'
                                          : 'novos'}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                <span className="t-sec font-medium tabular-nums">
                                  Total: <strong>{weeklyTotal}</strong> novos/sem · Média:{' '}
                                  <strong>{weeklyAvg}</strong>/dia
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const base =
                                        todayWeeklyVal > 0
                                          ? todayWeeklyVal
                                          : newItemDailyLimitOverride === ''
                                          ? 10
                                          : Math.max(
                                              0,
                                              Number(newItemDailyLimitOverride)
                                            );
                                      syncWeeklyMap(
                                        createDefaultWeeklyNewLimits(base)
                                      );
                                    }}
                                    className="text-[11px] font-semibold t-accent hover:underline"
                                  >
                                    Igualar todos ({todayWeeklyVal})
                                  </button>
                                  <span className="t-faint">·</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const weekdayBase =
                                        activeWeeklyMap[1] > 0
                                          ? activeWeeklyMap[1]
                                          : newItemDailyLimitOverride === ''
                                          ? 10
                                          : Math.max(
                                              1,
                                              Number(newItemDailyLimitOverride)
                                            );
                                      syncWeeklyMap({
                                        0: 0,
                                        1: weekdayBase,
                                        2: weekdayBase,
                                        3: weekdayBase,
                                        4: weekdayBase,
                                        5: weekdayBase,
                                        6: 0,
                                      });
                                    }}
                                    className="text-[11px] font-semibold t-accent hover:underline"
                                  >
                                    Seg–Sex (folga sáb/dom)
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      <p className="text-[11px] t-muted leading-snug">
                        Sem acúmulo entre dias: libera sempre{' '}
                        <code className="font-mono text-[10.5px]">
                          limite de hoje − novos já estudados hoje
                        </code>
                        , sem repetir irmãos invertidos no mesmo dia.
                      </p>
                    </div>
                  );
                })()}

                {renderWeeklyGoalBlock()}
              </div>
            )}
            </div>
          </div>

          {/* Rodapé fixo */}
          <div className="shrink-0 px-5 sm:px-6 py-3.5 border-t app-divider flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 app-btn-secondary h-10 rounded-xl text-[13px] font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 app-btn-primary h-10 rounded-xl text-[13px] font-semibold"
            >
              {modalMode === 'edit'
                ? 'Salvar Alterações'
                : modalType === 'folder'
                ? 'Criar Coleção'
                : 'Criar Baralho'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
