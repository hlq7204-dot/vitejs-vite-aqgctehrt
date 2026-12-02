import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import type { Card, SessionStats } from '../../types';
import {
  calculateNextReview,
  DEFAULT_LEARNING_STEPS,
  formatInterval,
  isCardLeech,
} from '../../utils/fsrs';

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
  deckAutoPlay?: boolean;
  deckVoiceLang?: string;
  speakCardText: (
    htmlContent?: string,
    e?: React.MouseEvent,
    forcePlay?: boolean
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
  deckAutoPlay = false,
  deckVoiceLang,
  speakCardText,
}) => {
  const [showPhonetic, setShowPhonetic] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const currentCard = reviewQueue[currentCardIndex];
  const type = currentCard?.type || 'standard';
  const isAudioOnly = Boolean(
    currentCard?.audioOnlyFront || currentCard?.audioOnly
  );

  const getInteractiveFrontSpeech = () => {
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
  };

  useEffect(() => {
    setShowPhonetic(false);
    setShowHint(false);
  }, [currentCard?.id]);

  useEffect(() => {
    if (!currentCard || isFlipped) return;
    if (deckAutoPlay || isAudioOnly) {
      const timer = setTimeout(() => {
        speakCardText(getInteractiveFrontSpeech(), undefined, true);
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [currentCard?.id]);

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

  const renderAudioControls = (
    textToRead: string | undefined,
    _variant: 'front' | 'back' | 'interactive'
  ) => (
    <div
      className="flex items-center gap-1.5"
      onClick={(e) => e.stopPropagation()}
    >
      {onToggleSpeechRate && (
        <button
          type="button"
          onClick={onToggleSpeechRate}
          className={`h-8 px-2.5 rounded-lg border text-[11px] font-mono font-semibold transition-all ${
            speechRate < 1.0
              ? 'bg-amber-500/15 text-amber-400 border-amber-500/35'
              : 'app-btn-soft'
          }`}
          title="Alternar velocidade da voz (1.0x Normal / 0.7x Lento)"
        >
          {speechRate < 1.0 ? '0.7x' : '1.0x'}
        </button>
      )}
      <button
        type="button"
        onClick={(e) => speakCardText(textToRead, e)}
        className={`app-icon-btn ${isSpeaking ? 'is-active' : ''}`}
        style={{ width: 32, height: 32, borderRadius: 9 }}
        title="Ouvir pronúncia / Ler em voz alta"
      >
        {isSpeaking ? (
          <VolumeX className="w-4 h-4 t-accent-strong" />
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>
    </div>
  );

  const renderAudioOnlyFrontBlock = () => (
    <div
      className="flex flex-col items-center justify-center gap-4 my-2"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => speakCardText(currentCard.front, e, true)}
        className={`w-24 h-24 rounded-full flex items-center justify-center border-2 transition-all active:scale-95 shadow-xl ${
          isSpeaking ? 'animate-pulse' : ''
        }`}
        style={{
          backgroundColor: 'var(--accent-soft)',
          borderColor: 'var(--accent-border)',
          color: 'var(--accent-primary)',
          boxShadow: '0 12px 32px -12px var(--accent-glow)',
        }}
        title="Ouvir pronúncia"
      >
        <Volume2 className="w-10 h-10" />
      </button>
      <span className="app-chip app-chip-accent px-3 h-7 rounded-full">
        Modo Escuta · Ouça e tente identificar
      </span>
    </div>
  );

  const renderFrontAuxiliaries = () => {
    const hasPhonetic = Boolean(currentCard.phonetic && !isAudioOnly);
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
          <div className="px-4 py-2 rounded-xl glass-pill-accent font-mono text-base sm:text-lg text-center animate-in fade-in duration-150">
            {currentCard.phonetic}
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
      <div className="absolute right-0 top-full mt-2 w-52 app-menu rounded-xl overflow-hidden z-50 p-1">
        <button
          type="button"
          onClick={() => {
            onEditCurrentCard(currentCard);
            setActiveMenuId(null);
          }}
          className="app-menu-item w-full text-left px-3 py-2 text-[13px] font-medium t-sec flex items-center gap-2.5"
        >
          <Pencil className="w-3.5 h-3.5 t-accent-strong" /> Editar Cartão
        </button>
        <button
          type="button"
          onClick={() => {
            handleBuryReviewCard();
            setActiveMenuId(null);
          }}
          className="app-menu-item w-full text-left px-3 py-2 text-[13px] font-medium t-sec flex items-center gap-2.5"
        >
          <SkipForward className="w-3.5 h-3.5 text-indigo-400" /> Enterrar até amanhã
        </button>
        <button
          type="button"
          onClick={() => {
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
          onClick={() => {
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
              onClick={() => setIsFlipped((prev) => !prev)}
            >
              {/* FRENTE (PERGUNTA) */}
              <div
                className="absolute inset-0 w-full h-full vivid-card app-card-sheen rounded-[24px] border flex flex-col"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
              >
                <div className="px-5 sm:px-6 py-3.5 border-b app-divider flex justify-between items-center gap-3">
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full app-inset border text-[10.5px] font-semibold uppercase tracking-[0.08em] t-muted">
                      <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                      Pergunta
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
                    {renderAudioControls(currentCard.front, 'front')}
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
                  <div className="min-h-full flex flex-col justify-center items-center p-7 sm:p-12">
                    {isAudioOnly ? (
                      renderAudioOnlyFrontBlock()
                    ) : (
                      <div
                        className="w-full max-w-3xl text-[24px] sm:text-[32px] lg:text-[36px] font-medium t-main leading-[1.35] tracking-[-0.015em] text-center anki-content break-words"
                        dangerouslySetInnerHTML={{ __html: currentCard.front }}
                      />
                    )}
                    {renderFrontAuxiliaries()}
                  </div>
                </div>

                <div className="px-5 py-2.5 border-t app-divider flex items-center justify-center gap-2 text-[11.5px] t-faint">
                  <span className="sm:hidden">Toque no cartão para ver a resposta</span>
                  <span className="hidden sm:inline-flex items-center gap-2">
                    <span>Clique no cartão ou pressione</span>
                    <kbd className="app-kbd">Espaço</kbd>
                    <span>para virar</span>
                  </span>
                </div>
              </div>

              {/* VERSO (RESPOSTA — com diferenciação visual sutil por acento) */}
              <div
                className="absolute inset-0 w-full h-full vivid-card rounded-[24px] border flex flex-col"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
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
                    {renderAudioControls(currentCard.back, 'back')}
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
                            __html: currentCard.front,
                          }}
                        />
                      </div>
                    )}

                    {currentCard.phonetic && (
                      <div className="px-4 py-1.5 rounded-xl glass-pill-accent font-mono text-base sm:text-lg text-center">
                        {currentCard.phonetic}
                      </div>
                    )}

                    <div
                      className="w-full max-w-3xl text-[24px] sm:text-[32px] lg:text-[36px] font-medium t-main leading-[1.35] tracking-[-0.015em] text-center anki-content break-words"
                      dangerouslySetInnerHTML={{
                        __html: currentCard.back || '',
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
                  className="relative z-10 px-5 py-2.5 border-t flex items-center justify-center gap-2 text-[11.5px] t-muted"
                  style={{ borderColor: 'var(--accent-border)' }}
                >
                  <span className="sm:hidden">Avalie sua resposta abaixo</span>
                  <span className="hidden sm:inline-flex items-center gap-1.5">
                    <span>Avalie abaixo ou pressione</span>
                    <kbd className="app-kbd">1</kbd>
                    <span>–</span>
                    <kbd className="app-kbd">4</kbd>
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
                {renderAudioControls(
                  getInteractiveFrontSpeech(),
                  'interactive'
                )}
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
                    dangerouslySetInnerHTML={{ __html: currentCard.front }}
                  />
                )}
                {!isFlipped ? (
                  renderFrontAuxiliaries()
                ) : (
                  currentCard.phonetic && (
                    <div className="mt-3 px-3.5 py-1 rounded-xl glass-pill-accent font-mono text-sm sm:text-base">
                      {currentCard.phonetic}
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
                    dangerouslySetInnerHTML={{ __html: currentCard.back }}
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
