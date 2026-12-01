import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';
import type { DeckCardOrder, FolderPathOption } from '../../types';
import {
  FOLDER_THEMES,
  DECK_THEMES,
  VOICE_LANGUAGES,
  PRESET_ITEM_ICONS,
} from '../../constants/themes';
import {
  inferVoiceLangFromDeckName,
  speakSmartCardText,
} from '../../utils/speech';
import { GlassSelect } from '../ui/GlassSelect';
import {
  EmojiIcon,
  FlagSvg,
  TextWithFlags,
  extractFlagIsoCode,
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
  newItemPinned?: boolean;
  setNewItemPinned?: (val: boolean) => void;
  newItemVoiceLang?: string;
  setNewItemVoiceLang?: (val: string) => void;
  newItemAutoPlay?: boolean;
  setNewItemAutoPlay?: (val: boolean) => void;
  newItemCardOrder?: DeckCardOrder;
  setNewItemCardOrder?: (val: DeckCardOrder) => void;
  newItemDailyLimitOverride?: number | '';
  setNewItemDailyLimitOverride?: (val: number | '') => void;
  onSubmit: (e: React.FormEvent) => void;
}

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
  if (/portugu[eê]s|reda[cç][aã]o|gram[aá]tica/.test(lower)) return '🇧🇷';
  if (/direito|lei|constitucional|penal|concurso/.test(lower)) return '⚖️';
  if (/programa[cç][aã]o|c[oó]digo|ti\b|javascript|python/.test(lower)) return '💻';
  if (/medicina|biologia|anatomia/.test(lower)) return '🧬';
  if (/exatas|matem[aá]tica|f[ií]sica|c[aá]lculo/.test(lower)) return '📐';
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
  newItemPinned = false,
  setNewItemPinned,
  newItemVoiceLang = 'auto',
  setNewItemVoiceLang,
  newItemAutoPlay = false,
  setNewItemAutoPlay,
  newItemCardOrder = 'random',
  setNewItemCardOrder,
  newItemDailyLimitOverride = '',
  setNewItemDailyLimitOverride,
  onSubmit,
}) => {
  const [hasTouchedVoiceLang, setHasTouchedVoiceLang] = useState(false);
  const [hasTouchedIcon, setHasTouchedIcon] = useState(false);
  const [activeSection, setActiveSection] = useState<'style' | 'study'>('style');

  useEffect(() => {
    if (!isOpen) {
      setHasTouchedVoiceLang(false);
      setHasTouchedIcon(false);
      setActiveSection('style');
    }
  }, [isOpen]);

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
        if (inferred) setNewItemVoiceLang(inferred);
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
      forcePlay: true,
    });
  };

  const themesList = modalType === 'folder' ? FOLDER_THEMES : DECK_THEMES;
  const activeThemeObj =
    themesList.find((t) => t.color === newItemColor) || themesList[0];

  const orderOptions: { id: DeckCardOrder; label: string; desc: string }[] = [
    {
      id: 'random',
      label: 'Aleatória',
      desc: 'Mistura os cartões a cada sessão',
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
      className="fixed inset-0 bg-black/65 backdrop-blur-md z-[70] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="vivid-card border rounded-3xl w-full max-w-xl p-6 sm:p-7 shadow-[0_28px_80px_rgba(0,0,0,0.65)] animate-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto custom-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabeçalho */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--border-strong)',
              }}
            >
              {modalType === 'folder' ? (
                <FolderPlus className="w-5 h-5" />
              ) : (
                <BookOpen className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-100 leading-tight">
                {modalMode === 'edit' ? 'Personalizar ' : 'Criar '}
                {modalType === 'folder' ? 'Coleção' : 'Baralho'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {modalType === 'folder'
                  ? 'Agrupe baralhos e subcoleções por matéria, concurso ou idioma'
                  : 'Configure visual, ícone, voz e comportamento de estudo'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl app-inset border text-slate-400 hover:text-slate-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Alternador rápido Coleção <-> Baralho ao criar */}
        {modalMode === 'create' && setModalType && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl app-inset border mb-4">
            <button
              type="button"
              onClick={() => {
                setModalType('folder');
                setActiveSection('style');
              }}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                modalType === 'folder'
                  ? 'app-surface text-slate-100 border shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Folder
                className="w-3.5 h-3.5"
                style={
                  modalType === 'folder'
                    ? { color: 'var(--accent-primary)' }
                    : undefined
                }
              />
              Nova Coleção
            </button>
            <button
              type="button"
              onClick={() => setModalType('deck')}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                modalType === 'deck'
                  ? 'app-surface text-slate-100 border shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <BookOpen
                className="w-3.5 h-3.5"
                style={
                  modalType === 'deck'
                    ? { color: 'var(--accent-primary)' }
                    : undefined
                }
              />
              Novo Baralho
            </button>
          </div>
        )}

        {/* PRÉVIA EM TEMPO REAL DO CARTÃO DE COLEÇÃO/BARALHO */}
        <div className="mb-4 p-3.5 rounded-2xl app-inset border flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-xl transition-all duration-300 ${newItemColor}`}
            >
              {newItemIcon ? (
                <EmojiIcon icon={newItemIcon} size="lg" />
              ) : modalType === 'folder' ? (
                <Folder className="w-6 h-6" />
              ) : (
                <BookOpen className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-100 truncate text-base">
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
                {newItemPinned && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-bold shrink-0">
                    <Star className="w-2.5 h-2.5 fill-current" /> Fixado
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 truncate mt-0.5">
                {newItemDesc.trim() ||
                  `Cor ${activeThemeObj?.label || 'Padrão'}`}
              </p>
            </div>
          </div>

          {setNewItemPinned && (
            <button
              type="button"
              onClick={() => setNewItemPinned(!newItemPinned)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                newItemPinned
                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/35'
                  : 'app-surface text-slate-400 hover:text-slate-100'
              }`}
              title="Fixar no topo"
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  newItemPinned ? 'fill-current text-amber-400' : ''
                }`}
              />
              {newItemPinned ? 'Fixado' : 'Fixar'}
            </button>
          )}
        </div>

        {modalType === 'deck' && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl app-inset border mb-4">
            <button
              type="button"
              onClick={() => setActiveSection('style')}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                activeSection === 'style'
                  ? 'app-surface text-slate-100 border shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Palette
                className="w-3.5 h-3.5"
                style={
                  activeSection === 'style'
                    ? { color: 'var(--accent-primary)' }
                    : undefined
                }
              />
              Identidade & Local
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('study')}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                activeSection === 'study'
                  ? 'app-surface text-slate-100 border shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 border border-transparent'
              }`}
            >
              <SlidersHorizontal
                className="w-3.5 h-3.5"
                style={
                  activeSection === 'study'
                    ? { color: 'var(--accent-primary)' }
                    : undefined
                }
              />
              Voz & Regras FSRS
            </button>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          {(modalType === 'folder' || activeSection === 'style') && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    Nome
                  </label>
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
                    className="w-full app-inset border text-slate-100 rounded-xl p-3 text-sm focus:outline-none"
                  />
                </div>

                {setNewItemIcon && (
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                      Emoji
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        maxLength={4}
                        value={newItemIcon}
                        onChange={(e) => {
                          setHasTouchedIcon(true);
                          setNewItemIcon(e.target.value);
                        }}
                        placeholder="Padrão"
                        className={`w-full app-inset border rounded-xl p-3 text-center text-base focus:outline-none ${
                          extractFlagIsoCode(newItemIcon)
                            ? 'text-transparent caret-slate-200'
                            : 'text-slate-100'
                        }`}
                      />
                      {extractFlagIsoCode(newItemIcon) && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <EmojiIcon icon={newItemIcon} size="md" />
                        </div>
                      )}
                      {newItemIcon && (
                        <button
                          type="button"
                          onClick={() => {
                            setHasTouchedIcon(true);
                            setNewItemIcon('');
                          }}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-100 p-0.5"
                          title="Usar ícone padrão"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Localização / Onde Guardar (Raiz ou dentro de qualquer Coleção existente) */}
              {setParentFolderId && folderPaths.length > 0 && (
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                    <CornerDownRight className="w-3.5 h-3.5" /> Localização (Onde guardar)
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

              <div>
                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Descrição (opcional)
                </label>
                <textarea
                  value={newItemDesc}
                  onChange={(e) => setNewItemDesc(e.target.value)}
                  placeholder={
                    modalType === 'folder'
                      ? 'Adicione uma nota ou meta para esta coleção...'
                      : 'Descreva o foco deste baralho...'
                  }
                  className="w-full app-inset border text-slate-100 rounded-xl p-3 text-sm focus:outline-none resize-none h-16 custom-scrollbar"
                />
              </div>

              {setNewItemIcon && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Ícones Rápidos
                    </label>
                    {newItemIcon && (
                      <button
                        type="button"
                        onClick={() => {
                          setHasTouchedIcon(true);
                          setNewItemIcon('');
                        }}
                        className="text-[11px] font-bold hover:underline"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Usar padrão
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5 p-2.5 rounded-2xl app-inset border max-h-28 overflow-y-auto custom-scrollbar">
                    {PRESET_ITEM_ICONS.map((emoji) => {
                      const active = newItemIcon === emoji;
                      return (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => {
                            setHasTouchedIcon(true);
                            setNewItemIcon(active ? '' : emoji);
                          }}
                          className={`h-9 rounded-xl flex items-center justify-center text-lg transition-all ${
                            active
                              ? 'app-surface border scale-110 shadow-sm'
                              : 'hover:scale-105 opacity-85 hover:opacity-100'
                          }`}
                          style={
                            active
                              ? { borderColor: 'var(--accent-primary)' }
                              : undefined
                          }
                        >
                          <EmojiIcon icon={emoji} size="md" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2">
                  <Palette
                    className="w-3.5 h-3.5"
                    style={{ color: 'var(--accent-primary)' }}
                  />
                  Cor ({activeThemeObj?.label})
                </label>
                <div className="grid grid-cols-5 sm:grid-cols-7 gap-2 p-3 rounded-2xl app-inset border">
                  {themesList.map((theme) => {
                    const selected = newItemColor === theme.color;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => setNewItemColor(theme.color)}
                        className={`relative h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${
                          theme.color
                        } ${
                          selected
                            ? 'ring-2 ring-offset-2 ring-sky-400 scale-105 z-10'
                            : 'opacity-75 hover:opacity-100 hover:scale-105'
                        }`}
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
            <div className="space-y-4 animate-in fade-in duration-150">
              {setNewItemVoiceLang && (
                <div className="p-4 rounded-2xl app-inset border space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                      <Volume2
                        className="w-4 h-4"
                        style={{ color: 'var(--accent-primary)' }}
                      />
                      Idioma de Pronúncia (TTS)
                    </label>
                    <button
                      type="button"
                      onClick={handlePreviewVoice}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl app-surface border text-xs font-bold text-slate-100 hover:opacity-90 transition-colors"
                    >
                      <Play className="w-3 h-3 fill-current" /> Testar Voz
                    </button>
                  </div>
                  <GlassSelect
                    value={newItemVoiceLang}
                    onChange={(val) => {
                      setHasTouchedVoiceLang(true);
                      setNewItemVoiceLang(val);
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

                  {setNewItemAutoPlay && (
                    <button
                      type="button"
                      onClick={() => setNewItemAutoPlay(!newItemAutoPlay)}
                      className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl app-surface border text-left transition-colors"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-slate-200">
                        Reproduzir áudio automaticamente ao abrir cartão
                      </span>
                      <div
                        className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                          newItemAutoPlay
                            ? 'app-btn-primary border-transparent'
                            : 'app-inset text-transparent'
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
                  <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                    <ArrowUpDown
                      className="w-4 h-4"
                      style={{ color: 'var(--accent-primary)' }}
                    />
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
                            active
                              ? 'app-surface text-slate-100 shadow-sm'
                              : 'app-surface opacity-75 hover:opacity-100 text-slate-300'
                          }`}
                          style={
                            active
                              ? { borderColor: 'var(--accent-primary)' }
                              : undefined
                          }
                        >
                          <div className="text-xs font-bold">{opt.label}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 leading-snug">
                            {opt.desc}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {setNewItemDailyLimitOverride && (
                <div className="p-4 rounded-2xl app-inset border space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                      Meta Própria de Novos / Dia
                    </label>
                    <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-lg">
                      {newItemDailyLimitOverride === ''
                        ? 'Padrão Global'
                        : `${newItemDailyLimitOverride} novos/dia`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Padrão', val: '' as const },
                      { label: '5', val: 5 },
                      { label: '10', val: 10 },
                      { label: '20', val: 20 },
                      { label: '30', val: 30 },
                      { label: '50', val: 50 },
                    ].map((p) => (
                      <button
                        key={String(p.val)}
                        type="button"
                        onClick={() => setNewItemDailyLimitOverride(p.val)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all ${
                          newItemDailyLimitOverride === p.val
                            ? 'app-btn-primary border-transparent shadow-sm'
                            : 'app-surface text-slate-300 hover:text-slate-100'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div
            className="flex gap-3 pt-4 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={onClose}
              className="flex-1 app-inset border text-slate-300 hover:text-slate-100 font-bold py-3 rounded-xl transition-colors active:scale-95 text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 app-btn-primary font-extrabold py-3 rounded-xl transition-all shadow-md active:scale-95 text-sm"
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
