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
      className="fixed inset-0 app-modal-backdrop z-[100] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="app-modal app-card-sheen rounded-[22px] w-full max-w-2xl p-5 sm:p-6 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-5 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--accent-border)',
              }}
            >
              <Pencil className="w-[18px] h-[18px]" />
            </div>
            <div>
              <h3 className="text-[19px] font-semibold t-main tracking-[-0.02em]">
                Editar Cartão
              </h3>
              <p className="text-xs t-muted mt-0.5">
                Atualize conteúdo, formato, dicas e etiquetas
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="app-icon-btn shrink-0"
            title="Fechar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto custom-scrollbar pr-1 flex-grow">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 glass-segment p-1 rounded-xl mb-5">
            {CARD_TYPES.map((type) => {
              const IconComp = type.Icon;
              const active = cardType === type.id;
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setCardType(type.id)}
                  className={`flex items-center justify-center gap-2 h-9 px-3 rounded-[9px] text-xs font-semibold transition-all ${
                    active
                      ? 'glass-segment-active'
                      : 't-muted app-row-hover border border-transparent'
                  }`}
                >
                  <IconComp className="w-3.5 h-3.5" />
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
              placeholder="Conteúdo da frente do cartão..."
              value={newCardFront}
              onChange={setNewCardFront}
            />

            <DuplicateCardAlert
              matches={duplicateMatches}
              inputKey={debouncedFront}
            />

            {cardType === 'choice' && (
              <div className="space-y-2 pt-3 border-t app-divider">
                <label className="app-field-label">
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
                      className={`app-input-inset w-full h-10 text-[13.5px] rounded-xl px-3 ${
                        correctOption === idx
                          ? 'border-emerald-500/50 font-semibold'
                          : ''
                      }`}
                    />
                    {choiceOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeChoiceOption(idx)}
                        className="app-icon-btn is-danger shrink-0"
                        style={{ width: 32, height: 32 }}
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
                    className="inline-flex items-center gap-1 text-xs font-semibold t-accent app-ghost px-2 py-1 rounded-lg mt-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Adicionar opção
                  </button>
                )}
              </div>
            )}

            {cardType === 'tf' && (
              <div className="pt-3 border-t app-divider">
                <label className="app-field-label">Resposta Correta</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTfCorrect(true)}
                    className={`flex-1 h-10 rounded-xl font-semibold border text-[13px] transition-all ${
                      tfCorrect
                        ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-400'
                        : 'app-btn-soft'
                    }`}
                  >
                    Verdadeiro
                  </button>
                  <button
                    type="button"
                    onClick={() => setTfCorrect(false)}
                    className={`flex-1 h-10 rounded-xl font-semibold border text-[13px] transition-all ${
                      !tfCorrect
                        ? 'bg-rose-500/15 border-rose-500/45 text-rose-400'
                        : 'app-btn-soft'
                    }`}
                  >
                    Falso
                  </button>
                </div>
              </div>
            )}

            {cardType === 'typing' && (
              <div className="pt-3 border-t app-divider">
                <label className="app-field-label">Gabarito Exato</label>
                <input
                  type="text"
                  value={typeAnswer}
                  onChange={(e) => setTypeAnswer(e.target.value)}
                  className="app-input-inset w-full h-10 font-mono text-[13.5px] rounded-xl px-3.5"
                />
              </div>
            )}

            <div className="pt-3 border-t app-divider">
              <RichTextEditor
                label="Verso"
                placeholder="Conteúdo do verso do cartão..."
                value={newCardBack}
                onChange={setNewCardBack}
              />
            </div>

            <div className="pt-3 border-t app-divider space-y-2.5">
              {setNewCardAudioOnly && (
                <button
                  type="button"
                  onClick={() => setNewCardAudioOnly(!newCardAudioOnly)}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl app-btn-soft text-left"
                >
                  <span className="flex items-center gap-2 text-xs sm:text-[13px] font-medium t-main">
                    <Volume2
                      className={`w-4 h-4 shrink-0 ${
                        newCardAudioOnly ? 't-accent-strong' : 't-muted'
                      }`}
                    />
                    Modo Apenas Áudio (ocultar texto da frente)
                  </span>
                  <div
                    className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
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
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl app-btn-soft text-xs font-semibold"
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
                          <label className="app-field-label">
                            Transcrição Fonética (Pinyin / IPA)
                          </label>
                          <input
                            type="text"
                            value={newCardPhonetic}
                            onChange={(e) => setNewCardPhonetic(e.target.value)}
                            placeholder="Opcional..."
                            className="app-input w-full h-9 font-mono text-xs sm:text-[13px] rounded-xl px-3"
                          />
                        </div>
                      )}

                      {setNewCardHint && (
                        <div>
                          <label className="app-field-label">
                            Dica (exibida na frente sob demanda)
                          </label>
                          <input
                            type="text"
                            value={newCardHint}
                            onChange={(e) => setNewCardHint(e.target.value)}
                            placeholder="Opcional..."
                            className="app-input w-full h-9 text-xs sm:text-[13px] rounded-xl px-3"
                          />
                        </div>
                      )}

                      {setNewCardMnemonic && (
                        <div>
                          <label className="app-field-label">
                            Mnemônico / Observação (exibido no verso)
                          </label>
                          <textarea
                            value={newCardMnemonic}
                            onChange={(e) => setNewCardMnemonic(e.target.value)}
                            placeholder="Opcional..."
                            className="app-input w-full text-xs sm:text-[13px] rounded-xl p-2.5 resize-none h-20 custom-scrollbar"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-3 border-t app-divider">
              <label className="app-field-label flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 t-accent-strong" />
                Etiquetas (#tags)
              </label>
              <input
                type="text"
                value={cardTagsInput}
                onChange={(e) => setCardTagsInput(e.target.value)}
                placeholder="Digite as #tags separadas por espaço..."
                className="app-input-inset w-full h-10 text-xs sm:text-[13.5px] rounded-xl px-3.5"
              />
            </div>
          </form>
        </div>

        <div className="flex gap-2.5 mt-5 pt-4 border-t app-divider shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 app-btn-secondary h-10 rounded-xl text-[13px] font-medium"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="edit-card-form"
            className="flex-1 app-btn-primary h-10 rounded-xl text-[13px] font-semibold"
          >
            Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  );
};
