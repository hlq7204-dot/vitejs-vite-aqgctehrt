import React, { useState, useEffect, useMemo } from 'react';
import {
  Pencil,
  Check,
  X,
  Plus,
  Tag,
  Volume2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { CARD_TYPES } from '../../constants/themes';
import { RichTextEditor } from '../RichTextEditor';
import { DuplicateCardAlert } from '../ui/DuplicateCardAlert';
import {
  buildDuplicateCardIndex,
  findSimilarCards,
} from '../../utils/duplicateDetector';
import type { CardType, Deck } from '../../types';

interface CardEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardType: CardType | string;
  setCardType: (type: any) => void;
  newCardFront: string;
  setNewCardFront: (val: string) => void;
  newCardBack: string;
  setNewCardBack: (val: string) => void;
  newCardPhonetic?: string;
  setNewCardPhonetic?: (val: string) => void;
  newCardHint?: string;
  setNewCardHint?: (val: string) => void;
  newCardMnemonic?: string;
  setNewCardMnemonic?: (val: string) => void;
  newCardAudioOnly?: boolean;
  setNewCardAudioOnly?: (val: boolean) => void;
  choiceOptions: string[];
  updateChoiceOption: (idx: number, val: string) => void;
  addChoiceOption: () => void;
  removeChoiceOption: (idx: number) => void;
  correctOption: number;
  setCorrectOption: (idx: number) => void;
  tfCorrect: boolean;
  setTfCorrect: (val: boolean) => void;
  typeAnswer: string;
  setTypeAnswer: (val: string) => void;
  cardTagsInput: string;
  setCardTagsInput: (val: string) => void;
  onSave: (e: React.FormEvent) => void;
  allDecks?: Deck[];
  activeDeckId?: string | null;
  editingCardId?: string | null;
}

export const CardEditModal: React.FC<CardEditModalProps> = ({
  isOpen,
  onClose,
  cardType,
  setCardType,
  newCardFront,
  setNewCardFront,
  newCardBack,
  setNewCardBack,
  newCardPhonetic = '',
  setNewCardPhonetic,
  newCardHint = '',
  setNewCardHint,
  newCardMnemonic = '',
  setNewCardMnemonic,
  newCardAudioOnly = false,
  setNewCardAudioOnly,
  choiceOptions,
  updateChoiceOption,
  addChoiceOption,
  removeChoiceOption,
  correctOption,
  setCorrectOption,
  tfCorrect,
  setTfCorrect,
  typeAnswer,
  setTypeAnswer,
  cardTagsInput,
  setCardTagsInput,
  onSave,
  allDecks = [],
  activeDeckId = null,
  editingCardId = null,
}) => {
  const [showExtraFields, setShowExtraFields] = useState(false);
  const [debouncedFront, setDebouncedFront] = useState(newCardFront);

  useEffect(() => {
    if (!isOpen || !newCardFront) {
      setDebouncedFront('');
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedFront(newCardFront);
    }, 160);
    return () => clearTimeout(timer);
  }, [isOpen, newCardFront]);

  const duplicateIndex = useMemo(
    () => (isOpen ? buildDuplicateCardIndex(allDecks) : []),
    [isOpen, allDecks]
  );

  const duplicateMatches = useMemo(
    () =>
      isOpen
        ? findSimilarCards({
            frontHtml: debouncedFront,
            activeDeckId,
            excludeCardId: editingCardId,
            index: duplicateIndex,
          })
        : [],
    [isOpen, debouncedFront, activeDeckId, editingCardId, duplicateIndex]
  );

  useEffect(() => {
    if (isOpen && (newCardPhonetic || newCardHint || newCardMnemonic)) {
      setShowExtraFields(true);
    }
  }, [isOpen, newCardPhonetic, newCardHint, newCardMnemonic]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="vivid-card border rounded-3xl w-full max-w-2xl p-6 sm:p-7 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-5 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <Pencil className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-100">Editar Cartão</h3>
              <p className="text-xs text-slate-400">
                Atualize conteúdo, formato, dicas e etiquetas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl app-inset border text-slate-400 hover:text-slate-100 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto custom-scrollbar pr-1.5 flex-grow">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 app-inset p-1.5 rounded-2xl mb-5 border">
            {CARD_TYPES.map((type) => {
              const IconComp = type.Icon;
              const active = cardType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setCardType(type.id)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                    active
                      ? 'app-surface text-slate-100 border shadow-sm'
                      : 'text-slate-400 hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <IconComp
                    className="w-4 h-4"
                    style={
                      active ? { color: 'var(--accent-primary)' } : undefined
                    }
                  />
                  {type.label}
                </button>
              );
            })}
          </div>

          <form
            id="edit-card-form"
            onSubmit={(e) => {
              onSave(e);
              onClose();
            }}
            className="space-y-4"
          >
            <RichTextEditor
              label="Frente"
              placeholder=""
              value={newCardFront}
              onChange={setNewCardFront}
            />

            <DuplicateCardAlert
              matches={duplicateMatches}
              inputKey={debouncedFront}
            />

            {cardType === 'choice' && (
              <div
                className="space-y-2 pt-3 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Alternativas (marque a correta)
                </label>
                {choiceOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCorrectOption(idx)}
                      className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                        correctOption === idx
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'app-inset text-transparent'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                    <input
                      type="text"
                      value={opt}
                      onChange={(e) => updateChoiceOption(idx, e.target.value)}
                      className={`w-full app-inset border text-sm rounded-xl p-2.5 focus:outline-none transition-colors ${
                        correctOption === idx
                          ? 'border-emerald-500/50 text-slate-100 font-semibold'
                          : 'text-slate-200'
                      }`}
                    />
                    {choiceOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeChoiceOption(idx)}
                        className="p-2 text-slate-400 hover:text-rose-400 transition-colors rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                {choiceOptions.length < 6 && (
                  <button
                    type="button"
                    onClick={addChoiceOption}
                    className="text-xs font-bold flex items-center gap-1 mt-2 p-1"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <Plus className="w-4 h-4" /> Adicionar opção
                  </button>
                )}
              </div>
            )}

            {cardType === 'tf' && (
              <div
                className="pt-3 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                  Resposta Correta
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTfCorrect(true)}
                    className={`flex-1 py-2.5 rounded-xl font-bold border text-xs sm:text-sm transition-all ${
                      tfCorrect
                        ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-400'
                        : 'app-inset text-slate-400'
                    }`}
                  >
                    Verdadeiro
                  </button>
                  <button
                    type="button"
                    onClick={() => setTfCorrect(false)}
                    className={`flex-1 py-2.5 rounded-xl font-bold border text-xs sm:text-sm transition-all ${
                      !tfCorrect
                        ? 'bg-rose-500/15 border-rose-500/45 text-rose-400'
                        : 'app-inset text-slate-400'
                    }`}
                  >
                    Falso
                  </button>
                </div>
              </div>
            )}

            {cardType === 'typing' && (
              <div
                className="pt-3 border-t"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                  Gabarito Exato
                </label>
                <input
                  type="text"
                  value={typeAnswer}
                  onChange={(e) => setTypeAnswer(e.target.value)}
                  className="w-full app-inset border text-slate-100 font-mono rounded-xl p-3 focus:outline-none"
                />
              </div>
            )}

            <div
              className="pt-3 border-t"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <RichTextEditor
                label="Verso"
                placeholder=""
                value={newCardBack}
                onChange={setNewCardBack}
              />
            </div>

            <div
              className="pt-3 border-t space-y-2.5"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              {setNewCardAudioOnly && (
                <button
                  type="button"
                  onClick={() => setNewCardAudioOnly(!newCardAudioOnly)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl app-inset border text-left transition-colors"
                >
                  <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-200">
                    <Volume2
                      className="w-4 h-4 shrink-0"
                      style={
                        newCardAudioOnly
                          ? { color: 'var(--accent-primary)' }
                          : undefined
                      }
                    />
                    Modo Apenas Áudio (ocultar texto da frente)
                  </span>
                  <div
                    className={`w-5 h-5 rounded flex items-center justify-center border shrink-0 ${
                      newCardAudioOnly
                        ? 'app-btn-primary border-transparent'
                        : 'app-surface text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </button>
              )}

              {(setNewCardPhonetic || setNewCardHint || setNewCardMnemonic) && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowExtraFields((prev) => !prev)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl app-inset border text-xs font-bold text-slate-400 hover:text-slate-100 transition-colors"
                  >
                    <span>Campos extras (Fonética, Dica, Mnemônico)</span>
                    {showExtraFields ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>

                  {showExtraFields && (
                    <div className="space-y-3 mt-2.5 p-3.5 rounded-2xl app-inset border">
                      {setNewCardPhonetic && (
                        <div>
                          <label className="block text-xs font-bold text-slate-400 mb-1">
                            Transcrição Fonética (Pinyin / IPA)
                          </label>
                          <input
                            type="text"
                            value={newCardPhonetic}
                            onChange={(e) => setNewCardPhonetic(e.target.value)}
                            placeholder="Opcional..."
                            className="w-full app-surface border text-slate-100 font-mono text-xs sm:text-sm rounded-xl p-2.5 focus:outline-none"
                          />
                        </div>
                      )}

                      {setNewCardHint && (
                        <div>
                          <label className="block text-xs font-bold text-slate-400 mb-1">
                            Dica (exibida na frente sob demanda)
                          </label>
                          <input
                            type="text"
                            value={newCardHint}
                            onChange={(e) => setNewCardHint(e.target.value)}
                            placeholder="Opcional..."
                            className="w-full app-surface border text-slate-100 text-xs sm:text-sm rounded-xl p-2.5 focus:outline-none"
                          />
                        </div>
                      )}

                      {setNewCardMnemonic && (
                        <div>
                          <label className="block text-xs font-bold text-slate-400 mb-1">
                            Mnemônico / Observação (exibido no verso)
                          </label>
                          <textarea
                            value={newCardMnemonic}
                            onChange={(e) => setNewCardMnemonic(e.target.value)}
                            placeholder="Opcional..."
                            className="w-full app-surface border text-slate-100 text-xs sm:text-sm rounded-xl p-2.5 focus:outline-none resize-none h-20 custom-scrollbar"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div
              className="pt-3 border-t"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Tag
                  className="w-3.5 h-3.5"
                  style={{ color: 'var(--accent-primary)' }}
                />
                Etiquetas (#tags)
              </label>
              <input
                type="text"
                value={cardTagsInput}
                onChange={(e) => setCardTagsInput(e.target.value)}
                placeholder="Digite as #tags separadas por espaço..."
                className="w-full app-inset border text-slate-100 text-xs sm:text-sm rounded-xl p-2.5 focus:outline-none"
              />
            </div>
          </form>
        </div>

        <div
          className="flex gap-3 mt-5 pt-4 border-t shrink-0"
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
            form="edit-card-form"
            className="flex-1 app-btn-primary font-extrabold py-3 rounded-xl transition-all shadow-md active:scale-95 text-sm"
          >
            Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  );
};
