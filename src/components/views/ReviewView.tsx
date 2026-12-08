import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Pencil,
  SkipForward,
  PauseCircle,
  Trash2,
  AlertTriangle,
  VolumeX,
  Volume2,
  MoreVertical,
  RefreshCcw,
  X,
  Send,
  Sparkles,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  Lightbulb,
  Gauge,
} from 'lucide-react';
import type { Card, Deck, ProgressiveRevealMode, SessionStats } from '../../types';
import {
  calculateNextReview,
  DEFAULT_LEARNING_STEPS,
  formatInterval,
  isCardLeech,
} from '../../utils/fsrs';
import {
  colorizePinyinInHtml,
  extractFrontProgressiveParts,
  resolveAutoPlayFace,
  SHADOWING_SPEECH_RATE,
  SPEECH_SPEED_OPTIONS,
} from '../../utils/speech';
import { ColoredPinyin } from '../ui/ColoredPinyin';

interface FinishedViewProps {
  reviewedCount: number;
  onFinish: () => void;
}

export const FinishedView: React.FC<FinishedViewProps> = ({
  reviewedCount,
  onFinish,
}) => (
  <div className="max-w-md mx-auto px-6 py-12 min-h-[82vh] flex flex-col items-center justify-center text-center animate-in zoom-in-95 duration-300">
    <div className="vivid-card app-hero-card app-card-sheen border rounded-[24px] p-8 sm:p-10 w-full flex flex-col items-center">
      <div className="w-16 h-16 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-2xl flex items-center justify-center mb-5 animate-pop">
        <Sparkles className="w-8 h-8" />
      </div>
      <span className="app-eyebrow mb-2">Sessão finalizada</span>
      <h1 className="text-[26px] font-semibold t-main tracking-[-0.025em] mb-2">
        Sessão Concluída!
      </h1>
      <p className="text-sm t-muted mb-8">
        Você revisou{' '}
        <span className="font-semibold t-main tabular-nums">{reviewedCount}</span>{' '}
        {reviewedCount === 1 ? 'cartão' : 'cartões'} nesta sessão.
      </p>
      <button
        type="button"
        onClick={onFinish}
        className="w-full app-btn-primary h-11 rounded-xl text-sm font-semibold flex items-center justify-center gap-2"
      >
        <CheckCircle2 className="w-4 h-4" /> Voltar para Biblioteca
      </button>
    </div>
  </div>
);

interface ReviewViewProps {
  reviewQueue: Card[];
  currentCardIndex: number;
  desiredRetention: number;
  learningSteps?: number[];
  isFlipped: boolean;
  setIsFlipped: React.Dispatch<React.SetStateAction<boolean>>;
  reviewInteraction: any;
  typedInput: string;
  setTypedInput: (val: string) => void;
  eliminatedOptions: Set<number>;
  toggleEliminateOption: (idx: number) => void;
  handleInteractiveSubmit: (val: any) => void;
  handleAnswer: (quality: number) => void;
  handleUndo: () => void;
  canUndo: boolean;
  onExit: () => void;
  activeMenuId: string | null;
  setActiveMenuId: (id: string | null) => void;
  onEditCurrentCard: (card: Card) => void;
  handleBuryReviewCard: () => void;
  handleSuspendReviewCard: () => void;
  handleDeleteReviewCard: () => void;
  isSpeaking: boolean;
  speechRate?: number;
  onToggleSpeechRate?: () => void;
  onSelectSpeechRate?: (rate: number) => void;
  deckAutoPlay?: boolean;
  deckVoiceLang?: string;
  activeReviewDeck?: Deck | null;
  colorPinyinTones?: boolean;
  progressiveReveal?: ProgressiveRevealMode;
  registerPrimaryAdvance?: (fn: (() => void) | null) => void;
  speakCardText: (
    htmlContent?: string,
    e?: React.MouseEvent,
    forcePlay?: boolean,
    rateOverride?: number | null,
    face?: 'front' | 'back'
  ) => void;
  sessionStats?: SessionStats;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  reviewQueue,
  currentCardIndex,
  desiredRetention,
  learningSteps = DEFAULT_LEARNING_STEPS,
  isFlipped,
  setIsFlipped,
  reviewInteraction,
  typedInput,
  setTypedInput,
  eliminatedOptions,
  toggleEliminateOption,
  handleInteractiveSubmit,
  handleAnswer,
  handleUndo,
  canUndo,
  onExit,
  activeMenuId,
  setActiveMenuId,
  onEditCurrentCard,
  handleBuryReviewCard,
  handleSuspendReviewCard,
  handleDeleteReviewCard,
  isSpeaking,
  speechRate = 1.0,
  onToggleSpeechRate,
  onSelectSpeechRate,
  deckAutoPlay = false,
  deckVoiceLang,
  activeReviewDeck = null,
  colorPinyinTones = false,
  progressiveReveal = 'off',
  registerPrimaryAdvance,
  speakCardText,
}) => {
  const [showPhonetic, setShowPhonetic] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [revealStep, setRevealStep] = useState(0);
  const [shadowingActive, setShadowingActive] = useState(false);
  const autoPlayedFacesRef = useRef<Set<string>>(new Set());
  const speakCardTextRef = useRef(speakCardText);
  speakCardTextRef.current = speakCardText;

  const currentCard = reviewQueue[currentCardIndex];
  const type = currentCard?.type || 'standard';
  const isAudioOnly = Boolean(
    currentCard?.audioOnlyFront || currentCard?.audioOnly
  );

  const autoPlayFace = useMemo(
    () => resolveAutoPlayFace(currentCard, activeReviewDeck),
    [
      currentCard?.id,
      currentCard?.front,
      currentCard?.back,
      currentCard?.audioOnly,
      currentCard?.audioOnlyFront,
      activeReviewDeck?.id,
      activeReviewDeck?.voiceLang,
      activeReviewDeck?.name,
    ]
  );

  const frontParts = useMemo(
    () => extractFrontProgressiveParts(currentCard?.front, currentCard?.phonetic),
    [currentCard?.front, currentCard?.phonetic]
  );

  const isProgressiveActive =
    type === 'standard' &&
    !isAudioOnly &&
    progressiveReveal !== 'off' &&
    autoPlayFace !== 'back';

  const frontStages = useMemo<('audio' | 'text' | 'phonetic')[]>(() => {
    if (!isProgressiveActive) return [];
    const stages: ('audio' | 'text' | 'phonetic')[] = [];
    if (progressiveReveal === 'audio_first') stages.push('audio');
    stages.push('text');
    if (frontParts.hasPhoneticLayer) stages.push('phonetic');
    return stages;
  }, [isProgressiveActive, progressiveReveal, frontParts.hasPhoneticLayer]);

  const safeRevealStep =
    frontStages.length > 0
      ? Math.min(revealStep, frontStages.length - 1)
      : 0;
  const activeStage = frontStages[safeRevealStep] || null;
  const isAudioLayerOnly = isProgressiveActive && activeStage === 'audio';
  const isPhoneticLayerRevealed =
    isProgressiveActive &&
    frontParts.hasPhoneticLayer &&
    safeRevealStep >= frontStages.indexOf('phonetic');

  const renderedFrontHtml = useMemo(() => {
    if (!currentCard) return '';
    const baseHtml = isProgressiveActive
      ? frontParts.cleanFrontHtml
      : currentCard.front;
    return colorPinyinTones ? colorizePinyinInHtml(baseHtml) : baseHtml;
  }, [currentCard?.front, isProgressiveActive, frontParts.cleanFrontHtml, colorPinyinTones]);

  const renderedBackHtml = useMemo(() => {
    if (!currentCard?.back) return '';
    return colorPinyinTones ? colorizePinyinInHtml(currentCard.back) : currentCard.back;
  }, [currentCard?.back, colorPinyinTones]);

  const getInteractiveFrontSpeech = useCallback(() => {
    if (!currentCard) return '';
    if (type !== 'choice' || isAudioOnly) return currentCard.front;
    const frontHasCjkOrPinyin =
      /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7afāēīōūǎěǐǒǔǖǘǚǜ]/i.test(
        currentCard.front || ''
      );
    if (
      frontHasCjkOrPinyin ||
      (deckVoiceLang && !deckVoiceLang.toLowerCase().startsWith('pt'))
    ) {
      return currentCard.front;
    }
    return `${currentCard.front} ${(currentCard.options || []).join('. ')}`;
  }, [currentCard, type, isAudioOnly, deckVoiceLang]);

  const getVisibleBackSpeech = useCallback(() => {
    if (!currentCard) return '';
    if (currentCard.back && currentCard.back.trim() !== '') {
      return currentCard.back;
    }
    if (type === 'typing' && currentCard.typeAnswer) {
      return currentCard.typeAnswer;
    }
    if (
      type === 'choice' &&
      typeof currentCard.correctOption === 'number' &&
      currentCard.options?.[currentCard.correctOption]
    ) {
      return currentCard.options[currentCard.correctOption];
    }
    if (type === 'tf') {
      return currentCard.isTrue !== false ? 'Verdadeiro' : 'Falso';
    }
    return '';
  }, [currentCard, type]);

  const getVisibleSideSpeech = useCallback(() => {
    if (!currentCard) return { text: '', face: 'front' as const };
    if (isFlipped) {
      return { text: getVisibleBackSpeech(), face: 'back' as const };
    }
    return { text: getInteractiveFrontSpeech(), face: 'front' as const };
  }, [currentCard, isFlipped, getVisibleBackSpeech, getInteractiveFrontSpeech]);

  const audioShortcutRef = useRef({
    getVisibleSideSpeech,
    speakCardText,
  });
  audioShortcutRef.current = {
    getVisibleSideSpeech,
    speakCardText,
  };

  const handlePrimaryCardAdvance = useCallback(() => {
    if (isFlipped) {
      setIsFlipped(false);
      return;
    }
    if (isProgressiveActive && safeRevealStep < frontStages.length - 1) {
      setRevealStep((prev) => Math.min(prev + 1, frontStages.length - 1));
      return;
    }
    setIsFlipped(true);
  }, [isFlipped, isProgressiveActive, safeRevealStep, frontStages.length, setIsFlipped]);

  useEffect(() => {
    if (!registerPrimaryAdvance) return;
    registerPrimaryAdvance(handlePrimaryCardAdvance);
    return () => registerPrimaryAdvance(null);
  }, [registerPrimaryAdvance, handlePrimaryCardAdvance]);

  useEffect(() => {
    setShowPhonetic(false);
    setShowHint(false);
    setRevealStep(0);
    setShadowingActive(false);
    autoPlayedFacesRef.current.clear();
  }, [currentCard?.id]);

  useEffect(() => {
    if (!isSpeaking) setShadowingActive(false);
  }, [isSpeaking]);

  // Auto-play inteligente por face/idioma (frente para idioma->PT ou escuta; verso para reversíveis PT->EN/ZH)
  useEffect(() => {
    if (!currentCard) return;
    const faceKey = `${currentCard.id}:${isFlipped ? 'back' : 'front'}`;
    if (autoPlayedFacesRef.current.has(faceKey)) return;

    if (!isFlipped) {
      const shouldAutoPlayFront =
        isAudioOnly ||
        isAudioLayerOnly ||
        (deckAutoPlay && autoPlayFace === 'front');
      if (shouldAutoPlayFront) {
        const textToSpeak = getInteractiveFrontSpeech();
        const timer = setTimeout(() => {
          autoPlayedFacesRef.current.add(faceKey);
          setShadowingActive(false);
          speakCardTextRef.current(textToSpeak, undefined, true, null, 'front');
        }, 250);
        return () => clearTimeout(timer);
      }
    } else if (deckAutoPlay && autoPlayFace === 'back' && currentCard.back) {
      const backToSpeak = currentCard.back;
      const timer = setTimeout(() => {
        autoPlayedFacesRef.current.add(faceKey);
        setShadowingActive(false);
        speakCardTextRef.current(backToSpeak, undefined, true, null, 'back');
      }, 280);
      return () => clearTimeout(timer);
    }
  }, [
    currentCard?.id,
    currentCard?.back,
    isFlipped,
    deckAutoPlay,
    autoPlayFace,
    isAudioOnly,
    isAudioLayerOnly,
    getInteractiveFrontSpeech,
  ]);

  // Atalhos dedicados de áudio: R (repetir na velocidade atual) e S (shadowing lento 0.7x)
  // Lê sempre via ref atualizada para evitar closures desatualizadas ao virar o cartão.
  useEffect(() => {
    const handleAudioKeys = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        const { text, face } = audioShortcutRef.current.getVisibleSideSpeech();
        setShadowingActive(false);
        audioShortcutRef.current.speakCardText(text, undefined, true, null, face);
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        const { text, face } = audioShortcutRef.current.getVisibleSideSpeech();
        setShadowingActive(true);
        audioShortcutRef.current.speakCardText(
          text,
          undefined,
          true,
          SHADOWING_SPEECH_RATE,
          face
        );
      }
    };
    window.addEventListener('keydown', handleAudioKeys);
    return () => window.removeEventListener('keydown', handleAudioKeys);
  }, []);

  if (!reviewQueue.length || !currentCard) return null;

  const progress = (currentCardIndex / reviewQueue.length) * 100;
  const intervalLabels = [0, 1, 2, 3].map((q) =>
    formatInterval(
      calculateNextReview(currentCard, q, desiredRetention, learningSteps)
        .interval
    )
  );
  const leech = isCardLeech(currentCard);

  const normalizedUserTyped = String(reviewInteraction || '')
    .trim()
    .toLowerCase();
  const normalizedExpectedTyped = String(currentCard.typeAnswer || '')
    .trim()
    .toLowerCase();
  const isTypedCorrect = normalizedUserTyped === normalizedExpectedTyped;

  let interactiveSuggestedGrade: number | null = null;
  if (isFlipped && type !== 'standard' && reviewInteraction !== null) {
    if (type === 'choice') {
      interactiveSuggestedGrade =
        reviewInteraction === currentCard.correctOption ? 2 : 0;
    } else if (type === 'tf') {
      interactiveSuggestedGrade =
        reviewInteraction === (currentCard.isTrue !== false) ? 2 : 0;
    } else if (type === 'typing') {
      interactiveSuggestedGrade = isTypedCorrect ? 2 : 0;
    }
  }

  const formatSpeedLabel = (spd: number) => (spd === 1 ? '1.0x' : `${spd}x`);

  const handleSpeedPick = (spd: number) => {
    if (onSelectSpeechRate) onSelectSpeechRate(spd);
    else if (onToggleSpeechRate) onToggleSpeechRate();
    setActiveMenuId(null);
  };

  const renderAudioControls = (
    textToRead: string | undefined,
    variant: 'front' | 'back' | 'interactive',
    face: 'front' | 'back'
  ) => {
    const speedMenuKey = `speed_menu_${variant}`;
    const isSpeedMenuOpen = activeMenuId === speedMenuKey;
    const isShadowPlaying = isSpeaking && shadowingActive;

    return (
      <div
        className="flex items-center gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Seletor granular de velocidade no desktop (0.6x / 0.8x / 1.0x / 1.25x) */}
        {(onSelectSpeechRate || onToggleSpeechRate) && (
          <>
            <div
              className="hidden sm:inline-flex items-center gap-0.5 p-0.5 rounded-lg glass-segment"
              role="group"
              aria-label="Velocidade da voz"
            >
              {SPEECH_SPEED_OPTIONS.map((spd) => {
                const active = Math.abs(speechRate - spd) < 0.05;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleSpeedPick(spd)}
                    className={`h-7 px-2 rounded-md text-[11px] font-mono font-semibold transition-all tabular-nums ${
                      active
                        ? 'glass-segment-active'
                        : 't-muted app-row-hover border border-transparent'
                    }`}
                    title={`Velocidade ${formatSpeedLabel(spd)} (salva neste baralho)`}
                  >
                    {formatSpeedLabel(spd)}
                  </button>
                );
              })}
            </div>

            {/* Menu compacto de velocidade no mobile */}
            <div className="relative sm:hidden">
              <button
                type="button"
                onClick={() =>
                  setActiveMenuId(isSpeedMenuOpen ? null : speedMenuKey)
                }
                className={`h-8 px-2 rounded-lg border text-[11px] font-mono font-semibold transition-all tabular-nums ${
                  speechRate !== 1.0
                    ? 'glass-segment-active'
                    : 'app-btn-soft'
                }`}
                title="Velocidade da voz"
              >
                {formatSpeedLabel(speechRate)}
              </button>
              {isSpeedMenuOpen && (
                <div className="absolute right-0 top-full mt-1.5 w-28 app-menu rounded-xl overflow-hidden z-50 p-1">
                  {SPEECH_SPEED_OPTIONS.map((spd) => {
                    const active = Math.abs(speechRate - spd) < 0.05;
                    return (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => handleSpeedPick(spd)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold flex items-center justify-between transition-colors ${
                          active ? 'glass-segment-active' : 'app-menu-item t-sec'
                        }`}
                      >
                        <span>{formatSpeedLabel(spd)}</span>
                        {active && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* Botão rápido de repetição lenta / Shadowing (0.7x) [S] */}
        <button
          type="button"
          onClick={(e) => {
            setShadowingActive(true);
            speakCardText(textToRead, e, true, SHADOWING_SPEECH_RATE, face);
          }}
          className={`h-8 px-2 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-all ${
            isShadowPlaying
              ? 'bg-amber-500/15 text-amber-400 border-amber-500/35'
              : 'app-btn-soft'
          }`}
          title="Shadowing lento 0.7x (atalho S)"
        >
          <Gauge className="w-3.5 h-3.5 shrink-0" />
          <span className="hidden md:inline font-mono">0.7x</span>
        </button>

        {/* Ouvir / Repetir áudio na velocidade atual [R] */}
        <button
          type="button"
          onClick={(e) => {
            setShadowingActive(false);
            speakCardText(textToRead, e, false, null, face);
          }}
          className={`app-icon-btn ${
            isSpeaking && !shadowingActive ? 'is-active' : ''
          }`}
          style={{ width: 32, height: 32, borderRadius: 9 }}
          title={
            face === 'back'
              ? 'Ouvir áudio do verso (atalho R)'
              : 'Ouvir / Repetir áudio (atalho R)'
          }
        >
          {isSpeaking && !shadowingActive ? (
            <VolumeX className="w-4 h-4 t-accent-strong" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
      </div>
    );
  };

  const renderAudioOnlyFrontBlock = (subtitle = 'Modo Escuta · Ouça e tente identificar') => (
    <div
      className="flex flex-col items-center justify-center gap-4 my-2 animate-in fade-in duration-200"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={(e) => {
            setShadowingActive(false);
            speakCardText(currentCard.front, e, true, null, 'front');
          }}
          className={`w-24 h-24 rounded-full flex items-center justify-center border-2 transition-all active:scale-95 shadow-xl ${
            isSpeaking ? 'animate-pulse' : ''
          }`}
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent-primary)',
            boxShadow: '0 12px 32px -12px var(--accent-glow)',
          }}
          title="Ouvir pronúncia (atalho R)"
        >
          <Volume2 className="w-10 h-10" />
        </button>
      </div>
      <span className="app-chip app-chip-accent px-3 h-7 rounded-full">
        {subtitle}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={(e) => {
            setShadowingActive(false);
            speakCardText(currentCard.front, e, true, null, 'front');
          }}
          className="app-btn-soft h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5"
        >
          <Volume2 className="w-3 h-3" /> Repetir ({formatSpeedLabel(speechRate)})
        </button>
        <button
          type="button"
          onClick={(e) => {
            setShadowingActive(true);
            speakCardText(currentCard.front, e, true, SHADOWING_SPEECH_RATE, 'front');
          }}
          className="app-btn-soft h-7 px-2.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1.5"
        >
          <Gauge className="w-3 h-3" /> Lento 0.7x
        </button>
      </div>
    </div>
  );

  const renderFrontAuxiliaries = () => {
    const hasPhonetic = Boolean(
      currentCard.phonetic && !isAudioOnly && !isProgressiveActive
    );
    const hasHint = Boolean(currentCard.hint);
    if (!hasPhonetic && !hasHint) return null;

    return (
      <div
        className="flex flex-col items-center gap-2.5 mt-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-center gap-2">
          {hasPhonetic && (
            <button
              type="button"
              onClick={() => setShowPhonetic((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border transition-all ${
                showPhonetic ? 'glass-segment-active' : 'app-btn-soft'
              }`}
            >
              {showPhonetic ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" /> Ocultar Fonética
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" /> Mostrar Fonética
                </>
              )}
            </button>
          )}

          {hasHint && (
            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-semibold border transition-all ${
                showHint
                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/35'
                  : 'app-btn-soft'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {showHint ? 'Ocultar Dica' : 'Ver Dica'}
            </button>
          )}
        </div>

        {hasPhonetic && showPhonetic && (
          <div
            className={`px-4 py-2 rounded-xl font-mono text-base sm:text-lg text-center animate-in fade-in duration-150 ${
              colorPinyinTones ? 'app-inset border' : 'glass-pill-accent'
            }`}
          >
            <ColoredPinyin
              text={currentCard.phonetic}
              enabled={colorPinyinTones}
            />
          </div>
        )}

        {hasHint && showHint && (
          <div className="max-w-xl px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs sm:text-[13px] t-main text-center animate-in fade-in duration-150">
            <strong className="uppercase text-[10px] tracking-wider text-amber-400 block mb-0.5">
              Dica
            </strong>
            {currentCard.hint}
          </div>
        )}
      </div>
    );
  };

  const renderReviewDropdownMenu = (menuKey: string) =>
    activeMenuId === menuKey && (
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute right-0 top-full mt-2 w-52 app-menu rounded-xl overflow-hidden z-50 p-1"
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEditCurrentCard(currentCard);
            setActiveMenuId(null);
          }}
          className="app-menu-item w-full text-left px-3 py-2 text-[13px] font-medium t-sec flex items-center gap-2.5"
        >
          <Pencil className="w-3.5 h-3.5 t-accent-strong" /> Editar Cartão
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleBuryReviewCard();
            setActiveMenuId(null);
          }}
          className="app-menu-item w-full text-left px-3 py-2 text-[13px] font-medium t-sec flex items-center gap-2.5"
        >
          <SkipForward className="w-3.5 h-3.5 text-indigo-400" /> Enterrar até amanhã
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSuspendReviewCard();
            setActiveMenuId(null);
          }}
          className="app-menu-item w-full text-left px-3 py-2 text-[13px] font-medium t-sec flex items-center gap-2.5"
        >
          <PauseCircle className="w-3.5 h-3.5 text-amber-400" /> Suspender Cartão
        </button>
        <div className="h-px my-1 app-divider-bg" />
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteReviewCard();
            setActiveMenuId(null);
          }}
          className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5"
        >
          <Trash2 className="w-3.5 h-3.5" /> Excluir Cartão
        </button>
      </div>
    );

  return (
    <div
      className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 min-h-screen flex flex-col pt-3 sm:pt-5 pb-4 sm:pb-5"
      onClick={() => setActiveMenuId(null)}
    >
      {/* ===================== BARRA SUPERIOR DE PROGRESSO ===================== */}
      <div className="flex items-center justify-between mb-3 sm:mb-4 gap-3 sm:gap-4 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onExit}
            className="app-icon-btn"
            title="Sair da revisão"
          >
            <ArrowLeft className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={handleUndo}
            disabled={!canUndo}
            className={`h-9 px-2.5 rounded-[10px] transition-all flex items-center gap-1.5 text-xs font-semibold ${
              canUndo
                ? 'app-btn-soft t-accent'
                : 'opacity-40 cursor-not-allowed t-faint'
            }`}
            title="Desfazer último cartão (Ctrl+Z)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Desfazer</span>
          </button>
        </div>

        <div className="flex-grow max-w-2xl">
          <div className="app-progress" style={{ height: 6 }}>
            <div
              className="app-progress-bar"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <span className="app-chip shrink-0">
          {currentCardIndex + 1} / {reviewQueue.length}
        </span>
      </div>

      {/* ===================== PALCO DO FLASHCARD ===================== */}
      <div
        className="flex-grow flex flex-col justify-center items-center w-full"
        style={{ perspective: '1400px' }}
      >
        {type === 'standard' && (
          <div key={currentCard.id} className="w-full animate-slide-right">
            <div
              className="relative w-full h-[64vh] sm:h-[68vh] min-h-[380px] max-h-[700px] cursor-pointer transition-transform duration-500"
              style={{
                transformStyle: 'preserve-3d',
                transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              }}
              onClick={handlePrimaryCardAdvance}
            >
              {/* FRENTE (PERGUNTA) */}
              <div
                aria-hidden={isFlipped}
                className="absolute inset-0 w-full h-full vivid-card app-card-sheen rounded-[24px] border flex flex-col"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  pointerEvents: isFlipped ? 'none' : 'auto',
                  zIndex: isFlipped ? 0 : 2,
                }}
              >
                <div className="px-5 sm:px-6 py-3.5 border-b app-divider flex justify-between items-center gap-3">
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full app-inset border text-[10.5px] font-semibold uppercase tracking-[0.08em] t-muted">
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                      Pergunta
                    </span>
                    {isProgressiveActive && frontStages.length > 0 && (
                      <span className="app-chip app-chip-accent whitespace-nowrap">
                        Etapa {safeRevealStep + 1}/{frontStages.length} ·{' '}
                        {activeStage === 'audio'
                          ? 'Áudio'
                          : activeStage === 'text'
                          ? frontParts.isHanziFront
                            ? 'Hanzi'
                            : 'Texto'
                          : colorPinyinTones || frontParts.isHanziFront
                          ? 'Pinyin'
                          : 'Fonética'}
                      </span>
                    )}
                    {leech && (
                      <span className="inline-flex items-center gap-1 h-5 px-2 rounded-md text-[10.5px] font-semibold bg-amber-500/15 text-amber-400">
                        <AlertTriangle className="w-3 h-3" /> Sanguessuga
                      </span>
                    )}
                    {(currentCard.tags || []).map((t) => (
                      <span key={t} className="app-chip app-chip-accent">
                        #{t}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {renderAudioControls(currentCard.front || '', 'front', 'front')}
                    <div
                      className="relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMenuId(
                            activeMenuId === 'review_menu' ? null : 'review_menu'
                          )
                        }
                        className={`app-icon-btn ${
                          activeMenuId === 'review_menu' ? 'is-active' : ''
                        }`}
                        style={{ width: 32, height: 32, borderRadius: 9 }}
                        title="Opções do Cartão"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {renderReviewDropdownMenu('review_menu')}
                    </div>
                  </div>
                </div>

                <div className="flex-grow overflow-y-auto custom-scrollbar relative">
                  <div className="min-h-full flex flex-col justify-center items-center p-7 sm:p-12 gap-4">
                    {isAudioOnly ? (
                      renderAudioOnlyFrontBlock()
                    ) : isAudioLayerOnly ? (
                      renderAudioOnlyFrontBlock(
                        frontParts.isHanziFront
                          ? 'Etapa 1 · Ouça antes de revelar o Hanzi'
                          : 'Etapa 1 · Ouça antes de revelar o texto'
                      )
                    ) : (
                      <>
                        <div
                          className="w-full max-w-3xl text-[24px] sm:text-[32px] lg:text-[36px] font-medium t-main leading-[1.35] tracking-[-0.015em] text-center anki-content break-words animate-in fade-in duration-200"
                          dangerouslySetInnerHTML={{ __html: renderedFrontHtml }}
                        />
                        {isPhoneticLayerRevealed && frontParts.effectivePhonetic && (
                          <div
                            className={`px-4 py-2 rounded-xl font-mono text-base sm:text-xl text-center animate-in fade-in duration-200 ${
                              colorPinyinTones
                                ? 'app-inset border'
                                : 'glass-pill-accent'
                            }`}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <ColoredPinyin
                              text={frontParts.effectivePhonetic}
                              enabled={colorPinyinTones}
                            />
                          </div>
                        )}
                      </>
                    )}
                    {renderFrontAuxiliaries()}
                  </div>
                </div>

                <div className="px-5 py-2.5 border-t app-divider flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11.5px] t-faint">
                  {(() => {
                    const nextStage =
                      isProgressiveActive && safeRevealStep < frontStages.length - 1
                        ? frontStages[safeRevealStep + 1]
                        : null;
                    const nextLabel =
                      nextStage === 'text'
                        ? frontParts.isHanziFront
                          ? 'revelar Hanzi'
                          : 'revelar texto'
                        : nextStage === 'phonetic'
                        ? colorPinyinTones || frontParts.isHanziFront
                          ? 'revelar Pinyin'
                          : 'revelar fonética'
                        : 'virar';
                    return (
                      <>
                        <span className="sm:hidden">
                          Toque no cartão para {nextLabel}
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1.5">
                          <span>Clique ou pressione</span>
                          <kbd className="app-kbd">Espaço</kbd>
                          <span>para {nextLabel}</span>
                        </span>
                      </>
                    );
                  })()}
                  <span className="hidden md:inline-flex items-center gap-1.5 opacity-80">
                    <span>·</span>
                    <kbd className="app-kbd">R</kbd>
                    <span>repetir</span>
                    <span>·</span>
                    <kbd className="app-kbd">S</kbd>
                    <span>lento 0.7x</span>
                  </span>
                </div>
              </div>

              {/* VERSO (RESPOSTA — com diferenciação visual sutil por acento) */}
              <div
                aria-hidden={!isFlipped}
                className="absolute inset-0 w-full h-full vivid-card rounded-[24px] border flex flex-col"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  pointerEvents: isFlipped ? 'auto' : 'none',
                  zIndex: isFlipped ? 2 : 0,
                  borderColor: 'var(--accent-border)',
                  boxShadow:
                    'inset 0 2px 0 var(--accent-primary), var(--card-shadow)',
                }}
              >
                <div
                  className="pointer-events-none absolute inset-0 rounded-[24px] overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="w-full h-full"
                    style={{
                      background:
                        'linear-gradient(180deg, var(--accent-soft) 0%, transparent 32%), radial-gradient(520px circle at 100% 0%, var(--accent-soft) 0%, transparent 62%)',
                    }}
                  />
                </div>

                <div
                  className="relative z-10 px-5 sm:px-6 py-3.5 border-b flex justify-between items-center gap-3"
                  style={{ borderColor: 'var(--accent-border)' }}
                >
                  <span className="glass-pill-accent inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full text-[10.5px] font-semibold uppercase tracking-[0.08em]">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{
                        backgroundColor: 'var(--accent-primary)',
                        boxShadow: '0 0 8px var(--accent-glow)',
                      }}
                    />
                    Resposta
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {renderAudioControls(currentCard.back || '', 'back', 'back')}
                    <div
                      className="relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setActiveMenuId(
                            activeMenuId === 'review_menu_verso'
                              ? null
                              : 'review_menu_verso'
                          )
                        }
                        className={`app-icon-btn ${
                          activeMenuId === 'review_menu_verso' ? 'is-active' : ''
                        }`}
                        style={{ width: 32, height: 32, borderRadius: 9 }}
                        title="Opções do Cartão"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                      {renderReviewDropdownMenu('review_menu_verso')}
                    </div>
                    <button
                      type="button"
                      className="app-icon-btn"
                      style={{ width: 32, height: 32, borderRadius: 9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsFlipped(false);
                      }}
                      title="Ver pergunta novamente"
                    >
                      <RefreshCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="relative z-0 flex-grow overflow-y-auto custom-scrollbar">
                  <div className="min-h-full flex flex-col justify-center items-center p-7 sm:p-12 gap-5">
                    {isAudioOnly && (
                      <div className="w-full max-w-2xl app-inset border rounded-2xl px-4 py-3 text-center">
                        <span className="app-eyebrow block mb-1">
                          Texto do Áudio
                        </span>
                        <div
                          className="text-lg sm:text-xl t-main font-semibold anki-content break-words"
                          dangerouslySetInnerHTML={{
                            __html: renderedFrontHtml,
                          }}
                        />
                      </div>
                    )}

                    {currentCard.phonetic && (
                      <div
                        className={`px-4 py-1.5 rounded-xl font-mono text-base sm:text-lg text-center ${
                          colorPinyinTones
                            ? 'app-inset border'
                            : 'glass-pill-accent'
                        }`}
                      >
                        <ColoredPinyin
                          text={currentCard.phonetic}
                          enabled={colorPinyinTones}
                        />
                      </div>
                    )}

                    <div
                      className="w-full max-w-3xl text-[24px] sm:text-[32px] lg:text-[36px] font-medium t-main leading-[1.35] tracking-[-0.015em] text-center anki-content break-words"
                      dangerouslySetInnerHTML={{
                        __html: renderedBackHtml,
                      }}
                    />

                    {currentCard.mnemonic && (
                      <div
                        className="w-full max-w-2xl mt-2 px-4 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/25 t-main text-xs sm:text-[13px] text-left"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400 mb-1">
                          <Lightbulb className="w-3.5 h-3.5" /> Mnemônico /
                          Observação
                        </div>
                        <p className="whitespace-pre-line leading-relaxed t-sec">
                          {currentCard.mnemonic}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  className="relative z-10 px-5 py-2.5 border-t flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11.5px] t-muted"
                  style={{ borderColor: 'var(--accent-border)' }}
                >
                  <span className="sm:hidden">Avalie sua resposta abaixo</span>
                  <span className="hidden sm:inline-flex items-center gap-1.5">
                    <span>Avalie abaixo ou pressione</span>
                    <kbd className="app-kbd">1</kbd>
                    <span>–</span>
                    <kbd className="app-kbd">4</kbd>
                  </span>
                  <span className="hidden md:inline-flex items-center gap-1.5 opacity-80">
                    <span>·</span>
                    <kbd className="app-kbd">R</kbd>
                    <span>repetir</span>
                    <span>·</span>
                    <kbd className="app-kbd">S</kbd>
                    <span>lento 0.7x</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CARTÕES INTERATIVOS (ESCOLHA / V-F / DIGITAÇÃO) */}
        {type !== 'standard' && (
          <div
            key={currentCard.id}
            className="w-full vivid-card app-card-sheen rounded-[24px] border flex flex-col min-h-[440px] sm:min-h-[520px] max-h-[76vh] animate-slide-right relative"
          >
            <div
              className="flex items-center justify-between px-5 sm:px-6 py-4 border-b app-divider gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="app-eyebrow">
                  {type === 'choice'
                    ? 'Múltipla Escolha'
                    : type === 'tf'
                    ? 'Verdadeiro ou Falso'
                    : 'Digitação'}
                </span>
                {leech && (
                  <span className="inline-flex items-center gap-1 h-5 px-2 rounded-md text-[10.5px] font-semibold bg-amber-500/15 text-amber-400">
                    <AlertTriangle className="w-3 h-3" /> Sanguessuga
                  </span>
                )}
                {(currentCard.tags || []).map((t) => (
                  <span key={t} className="app-chip app-chip-accent">
                    #{t}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {(() => {
                  const visibleSpeech = getVisibleSideSpeech();
                  return renderAudioControls(
                    visibleSpeech.text,
                    'interactive',
                    visibleSpeech.face
                  );
                })()}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveMenuId(
                        activeMenuId === 'review_menu' ? null : 'review_menu'
                      )
                    }
                    className={`app-icon-btn ${
                      activeMenuId === 'review_menu' ? 'is-active' : ''
                    }`}
                    style={{ width: 32, height: 32, borderRadius: 9 }}
                    title="Opções do Cartão"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                  {renderReviewDropdownMenu('review_menu')}
                </div>
              </div>
            </div>

            <div className="overflow-y-auto custom-scrollbar flex-grow flex flex-col">
              <div className="p-6 sm:p-8 border-b app-divider shrink-0 flex flex-col items-center">
                {isAudioOnly && !isFlipped ? (
                  renderAudioOnlyFrontBlock()
                ) : (
                  <div
                    className="text-xl sm:text-[26px] font-medium t-main leading-snug text-center anki-content break-words"
                    dangerouslySetInnerHTML={{ __html: renderedFrontHtml }}
                  />
                )}
                {!isFlipped ? (
                  renderFrontAuxiliaries()
                ) : (
                  currentCard.phonetic && (
                    <div
                      className={`mt-3 px-3.5 py-1 rounded-xl font-mono text-sm sm:text-base ${
                        colorPinyinTones
                          ? 'app-inset border'
                          : 'glass-pill-accent'
                      }`}
                    >
                      <ColoredPinyin
                        text={currentCard.phonetic}
                        enabled={colorPinyinTones}
                      />
                    </div>
                  )
                )}
              </div>

              <div className="flex-grow p-5 sm:p-8 app-inset flex flex-col justify-center gap-4 rounded-b-[24px]">
                {type === 'choice' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                    {currentCard.options?.map((opt, idx) => {
                      const isEliminated = eliminatedOptions.has(idx);
                      let btnClass = 'app-btn-secondary t-main';

                      if (isFlipped) {
                        if (idx === currentCard.correctOption)
                          btnClass =
                            'bg-emerald-500/15 border-emerald-500/60 text-emerald-400';
                        else if (reviewInteraction === idx)
                          btnClass =
                            'bg-rose-500/15 border-rose-500/60 text-rose-400';
                        else btnClass = 'app-inset opacity-40 t-muted';
                      } else if (isEliminated) {
                        btnClass =
                          'app-inset t-faint line-through opacity-45';
                      }

                      const optsLen = currentCard.options?.length || 0;
                      const isOdd = optsLen % 2 !== 0;
                      const isLast = idx === optsLen - 1;
                      const spanClass = isOdd && isLast ? 'md:col-span-2' : '';

                      return (
                        <div key={idx} className={`relative flex ${spanClass}`}>
                          <button
                            type="button"
                            disabled={isFlipped || isEliminated}
                            onClick={() => handleInteractiveSubmit(idx)}
                            className={`w-full p-4 pr-12 rounded-2xl border text-left font-medium transition-all flex justify-between items-center text-[15px] sm:text-base ${btnClass}`}
                          >
                            <span>{opt}</span>
                            <kbd className="app-kbd hidden sm:inline-flex">
                              {idx + 1}
                            </kbd>
                          </button>
                          {!isFlipped && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleEliminateOption(idx);
                              }}
                              className={`app-icon-btn absolute right-2 top-1/2 -translate-y-1/2 ${
                                isEliminated ? 't-accent' : 'is-danger'
                              }`}
                              style={{ width: 30, height: 30, borderRadius: 8 }}
                              title={
                                isEliminated
                                  ? 'Restaurar alternativa'
                                  : 'Riscar alternativa (Eliminar)'
                              }
                            >
                              {isEliminated ? (
                                <RotateCcw className="w-3.5 h-3.5" />
                              ) : (
                                <X className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {type === 'tf' && (
                  <div className="flex gap-3 sm:gap-4 h-28 sm:h-32">
                    <button
                      type="button"
                      disabled={isFlipped}
                      onClick={() => handleInteractiveSubmit(true)}
                      className={`flex-1 rounded-2xl border font-semibold text-lg sm:text-xl transition-all relative ${
                        isFlipped
                          ? currentCard.isTrue
                            ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-400'
                            : 'app-inset opacity-35 t-muted'
                          : 'app-btn-secondary hover:border-emerald-500/45 text-emerald-400'
                      }`}
                    >
                      Verdadeiro
                      <kbd className="app-kbd absolute top-3 left-3">1</kbd>
                    </button>
                    <button
                      type="button"
                      disabled={isFlipped}
                      onClick={() => handleInteractiveSubmit(false)}
                      className={`flex-1 rounded-2xl border font-semibold text-lg sm:text-xl transition-all relative ${
                        isFlipped
                          ? !currentCard.isTrue
                            ? 'bg-emerald-500/15 border-emerald-500/60 text-emerald-400'
                            : 'app-inset opacity-35 t-muted'
                          : 'app-btn-secondary hover:border-rose-500/45 text-rose-400'
                      }`}
                    >
                      Falso
                      <kbd className="app-kbd absolute top-3 left-3">2</kbd>
                    </button>
                  </div>
                )}

                {type === 'typing' && (
                  <div className="w-full flex flex-col items-center gap-4">
                    <div className="w-full max-w-lg flex items-center gap-2.5">
                      <input
                        type="text"
                        autoFocus
                        disabled={isFlipped}
                        value={isFlipped ? reviewInteraction : typedInput}
                        onChange={(e) => setTypedInput(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === 'Enter' &&
                          typedInput.trim() &&
                          handleInteractiveSubmit(typedInput)
                        }
                        className={`app-input flex-grow text-center text-xl sm:text-2xl font-mono h-14 px-4 rounded-2xl ${
                          !isFlipped
                            ? ''
                            : isTypedCorrect
                            ? 'border-emerald-500/60 text-emerald-400'
                            : 'border-rose-500/60 text-rose-400 line-through'
                        }`}
                        placeholder="Digite sua resposta..."
                      />
                      {!isFlipped && (
                        <button
                          type="button"
                          onClick={() =>
                            typedInput.trim() &&
                            handleInteractiveSubmit(typedInput)
                          }
                          disabled={!typedInput.trim()}
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                            typedInput.trim()
                              ? 'app-btn-primary'
                              : 'app-btn-disabled'
                          }`}
                          title="Confirmar resposta"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                    {isFlipped && !isTypedCorrect && (
                      <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 font-mono text-lg sm:text-xl animate-pop text-center">
                        <span className="app-eyebrow block mb-0.5">
                          Resposta correta
                        </span>
                        {currentCard.typeAnswer}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {isFlipped && (currentCard.back || currentCard.mnemonic) && (
              <div className="p-5 sm:p-6 border-t app-divider t-main shrink-0 animate-in fade-in duration-200 space-y-3">
                {currentCard.back && (
                  <div
                    className="anki-content text-[15px] leading-relaxed break-words"
                    dangerouslySetInnerHTML={{ __html: renderedBackHtml }}
                  />
                )}
                {currentCard.mnemonic && (
                  <div className="px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs sm:text-[13px]">
                    <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-amber-400 mb-0.5">
                      <Lightbulb className="w-3.5 h-3.5" /> Mnemônico /
                      Observação
                    </div>
                    <p className="whitespace-pre-line t-sec">
                      {currentCard.mnemonic}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===================== RODAPÉ RESERVADO INTEGRADO (ALTURA FIXA: ZERO DESLOCAMENTO) ===================== */}
      <div className="mt-3 sm:mt-4 w-full max-w-[720px] mx-auto h-[60px] sm:h-[64px] shrink-0 flex items-center justify-center">
        {isFlipped ? (
          <div className="w-full grid grid-cols-4 gap-2 sm:gap-2.5 animate-in fade-in duration-200">
            <button
              type="button"
              onClick={() => handleAnswer(0)}
              className={`group/rate h-[56px] sm:h-[60px] px-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border rounded-[14px] font-semibold relative transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] flex flex-col items-center justify-center ${
                interactiveSuggestedGrade === 0
                  ? 'border-rose-400 ring-2 ring-rose-500/35'
                  : 'border-rose-500/25 hover:border-rose-400/45'
              }`}
            >
              <span className="text-[13.5px] sm:text-[14.5px] leading-tight">
                Errei
              </span>
              <span className="text-[11px] opacity-75 font-medium tabular-nums mt-0.5">
                {intervalLabels[0]}
              </span>
              <kbd className="app-kbd absolute top-1.5 right-1.5 hidden sm:inline-flex opacity-75 group-hover/rate:opacity-100">
                1
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => handleAnswer(1)}
              className="group/rate h-[56px] sm:h-[60px] px-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 hover:border-amber-400/45 rounded-[14px] font-semibold relative transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] flex flex-col items-center justify-center"
            >
              <span className="text-[13.5px] sm:text-[14.5px] leading-tight">
                Difícil
              </span>
              <span className="text-[11px] opacity-75 font-medium tabular-nums mt-0.5">
                {intervalLabels[1]}
              </span>
              <kbd className="app-kbd absolute top-1.5 right-1.5 hidden sm:inline-flex opacity-75 group-hover/rate:opacity-100">
                2
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => handleAnswer(2)}
              className={`group/rate h-[56px] sm:h-[60px] px-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border rounded-[14px] font-semibold relative transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] flex flex-col items-center justify-center ${
                interactiveSuggestedGrade === 2
                  ? 'border-emerald-400 ring-2 ring-emerald-500/35'
                  : 'border-emerald-500/25 hover:border-emerald-400/45'
              }`}
            >
              <span className="text-[13.5px] sm:text-[14.5px] leading-tight">
                Bom
              </span>
              <span className="text-[11px] opacity-75 font-medium tabular-nums mt-0.5">
                {intervalLabels[2]}
              </span>
              <kbd className="app-kbd absolute top-1.5 right-1.5 hidden sm:inline-flex opacity-75 group-hover/rate:opacity-100">
                3
              </kbd>
            </button>
            <button
              type="button"
              onClick={() => handleAnswer(3)}
              className="group/rate h-[56px] sm:h-[60px] px-2.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/25 hover:border-sky-400/45 rounded-[14px] font-semibold relative transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] flex flex-col items-center justify-center"
            >
              <span className="text-[13.5px] sm:text-[14.5px] leading-tight">
                Fácil
              </span>
              <span className="text-[11px] opacity-75 font-medium tabular-nums mt-0.5">
                {intervalLabels[3]}
              </span>
              <kbd className="app-kbd absolute top-1.5 right-1.5 hidden sm:inline-flex opacity-75 group-hover/rate:opacity-100">
                4
              </kbd>
            </button>
          </div>
        ) : type !== 'standard' ? (
          <div className="text-center text-xs font-medium t-faint">
            Responda para avaliar e avançar
          </div>
        ) : (
          <div className="w-full h-full pointer-events-none" aria-hidden="true" />
        )}
      </div>
    </div>
  );
};
