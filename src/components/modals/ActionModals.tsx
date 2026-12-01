import React from 'react';
import { History, CornerUpRight, Trash2, X, Flame } from 'lucide-react';
import type { Deck, FolderPathOption, ItemToDelete, ItemToMove } from '../../types';
import { GlassSelect } from '../ui/GlassSelect';

interface StreakRecoveryModalProps {
  streakRecoveryDate: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const StreakRecoveryModal: React.FC<StreakRecoveryModalProps> = ({
  streakRecoveryDate,
  onClose,
  onConfirm,
}) => {
  if (!streakRecoveryDate) return null;

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-md z-[90] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="vivid-card border rounded-3xl w-full max-w-sm p-6 shadow-2xl text-center animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-14 h-14 bg-gradient-to-br from-orange-500/20 via-amber-500/20 to-rose-500/20 text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-orange-500/35">
          <Flame className="w-7 h-7 fill-current" />
        </div>
        <h3 className="text-xl font-black text-slate-100 mb-2">
          Recuperar Ofensiva?
        </h3>
        <p className="text-slate-400 mb-6 text-xs sm:text-sm leading-relaxed">
          Proteger a sequência no dia{' '}
          <span className="font-bold text-slate-100">
            {streakRecoveryDate.split('-').reverse().join('/')}
          </span>{' '}
          para não perder seus dias acumulados (dias recuperados não somam ao total).
        </p>
        <div className="flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 app-inset border text-slate-300 hover:text-slate-100 font-bold py-3 rounded-xl transition-colors active:scale-95 text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 app-btn-primary font-extrabold py-3 rounded-xl transition-all shadow-md active:scale-95 text-sm flex items-center justify-center gap-1.5"
          >
            <History className="w-4 h-4" /> Recuperar
          </button>
        </div>
      </div>
    </div>
  );
};

interface MoveItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  itemToMove: ItemToMove | null;
  moveTargetFolderId: string | null;
  setMoveTargetFolderId: (id: string | null) => void;
  folderPaths: FolderPathOption[];
  onConfirm: () => void;
}

export const MoveItemModal: React.FC<MoveItemModalProps> = ({
  isOpen,
  onClose,
  itemToMove,
  moveTargetFolderId,
  setMoveTargetFolderId,
  folderPaths,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-md z-[70] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="vivid-card border rounded-3xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <CornerUpRight className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-lg font-black text-slate-100 truncate">
                Mover &ldquo;{itemToMove?.name}&rdquo;
              </h3>
              <p className="text-xs text-slate-400">
                Escolha a coleção de destino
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

        <div className="space-y-2">
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Destino
          </label>
          <GlassSelect
            value={moveTargetFolderId || ''}
            onChange={(val) =>
              setMoveTargetFolderId(val === '' ? null : val)
            }
            variant="inset"
            size="lg"
            className="w-full"
            options={folderPaths.map((path) => ({
              value: path.id || '',
              label:
                path.id === null
                  ? 'Biblioteca Principal (Raiz)'
                  : path.path,
            }))}
          />
        </div>

        <div
          className="flex gap-3 mt-6 pt-4 border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            onClick={onClose}
            className="flex-1 app-inset border text-slate-300 hover:text-slate-100 font-bold py-3 rounded-xl transition-colors active:scale-95 text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 app-btn-primary font-extrabold py-3 rounded-xl transition-all shadow-md active:scale-95 text-sm"
          >
            Mover Agora
          </button>
        </div>
      </div>
    </div>
  );
};

interface MoveCardsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCount: number;
  moveCardsTargetDeckId: string | null;
  setMoveCardsTargetDeckId: (id: string | null) => void;
  availableDecks: Deck[];
  onConfirm: () => void;
}

export const MoveCardsModal: React.FC<MoveCardsModalProps> = ({
  isOpen,
  onClose,
  selectedCount,
  moveCardsTargetDeckId,
  setMoveCardsTargetDeckId,
  availableDecks,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-md z-[80] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="vivid-card border rounded-3xl w-full max-w-md p-6 shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--border-strong)',
              }}
            >
              <CornerUpRight className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-100">
                Mover {selectedCount} {selectedCount === 1 ? 'cartão' : 'cartões'}
              </h3>
              <p className="text-xs text-slate-400">
                Selecione para qual baralho transferir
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

        <div className="space-y-2">
          <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
            Baralho de Destino
          </label>
          <GlassSelect
            value={moveCardsTargetDeckId || ''}
            onChange={(val) =>
              setMoveCardsTargetDeckId(val === '' ? null : val)
            }
            variant="inset"
            size="lg"
            className="w-full"
            placeholder="Escolha um baralho..."
            options={availableDecks.map((deck) => ({
              value: deck.id,
              label: deck.name,
            }))}
          />
        </div>

        <div
          className="flex gap-3 mt-6 pt-4 border-t"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            onClick={onClose}
            className="flex-1 app-inset border text-slate-300 hover:text-slate-100 font-bold py-3 rounded-xl transition-colors active:scale-95 text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={!moveCardsTargetDeckId}
            className={`flex-1 font-extrabold py-3 rounded-xl transition-all text-sm active:scale-95 ${
              moveCardsTargetDeckId
                ? 'app-btn-primary shadow-md'
                : 'app-inset border text-slate-500 cursor-not-allowed'
            }`}
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
};

interface DeleteConfirmModalProps {
  itemToDelete: ItemToDelete | null;
  onClose: () => void;
  onConfirm: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  itemToDelete,
  onClose,
  onConfirm,
}) => {
  if (!itemToDelete) return null;

  return (
    <div
      className="fixed inset-0 bg-black/65 backdrop-blur-md z-[90] flex items-center justify-center p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="vivid-card border rounded-3xl w-full max-w-sm p-6 shadow-2xl text-center animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-14 h-14 bg-rose-500/15 text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-500/30">
          <Trash2 className="w-7 h-7" />
        </div>
        <h3 className="text-xl font-black text-slate-100 mb-1.5">
          Eliminar {itemToDelete.type === 'folder' ? 'Coleção' : 'Baralho'}?
        </h3>
        <p className="text-slate-400 mb-6 text-xs sm:text-sm leading-relaxed">
          &ldquo;{itemToDelete.name}&rdquo; será removido permanentemente.
        </p>
        <div className="flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 app-inset border text-slate-300 hover:text-slate-100 font-bold py-3 rounded-xl transition-colors active:scale-95 text-sm"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-extrabold py-3 rounded-xl transition-all shadow-lg shadow-rose-500/25 active:scale-95 text-sm"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
};
