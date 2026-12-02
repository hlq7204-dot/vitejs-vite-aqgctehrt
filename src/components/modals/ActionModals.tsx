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
      className="fixed inset-0 app-modal-backdrop z-[90] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="app-modal app-card-sheen rounded-[22px] w-full max-w-sm p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 bg-gradient-to-br from-orange-500/20 via-amber-500/20 to-rose-500/20 text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-orange-500/30">
          <Flame className="w-6 h-6 fill-current" />
        </div>
        <h3 className="text-[18px] font-semibold t-main tracking-[-0.02em] mb-2">
          Recuperar Ofensiva?
        </h3>
        <p className="t-muted mb-6 text-[13px] leading-relaxed">
          Proteger a sequência no dia{' '}
          <span className="font-semibold t-main tabular-nums">
            {streakRecoveryDate.split('-').reverse().join('/')}
          </span>{' '}
          para não perder seus dias acumulados (dias recuperados não somam ao total).
        </p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 app-btn-secondary h-10 rounded-xl text-[13px] font-medium"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 app-btn-primary h-10 rounded-xl text-[13px] font-semibold flex items-center justify-center gap-1.5"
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
      className="fixed inset-0 app-modal-backdrop z-[70] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="app-modal app-card-sheen rounded-[22px] w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--accent-border)',
              }}
            >
              <CornerUpRight className="w-[18px] h-[18px]" />
            </div>
            <div className="min-w-0">
              <h3 className="text-[17px] font-semibold t-main tracking-[-0.015em] truncate">
                Mover &ldquo;{itemToMove?.name}&rdquo;
              </h3>
              <p className="text-xs t-muted mt-0.5">
                Escolha a coleção de destino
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

        <div>
          <label className="app-field-label">Destino</label>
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

        <div className="flex gap-2.5 mt-6 pt-4 border-t app-divider">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 app-btn-secondary h-10 rounded-xl text-[13px] font-medium"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 app-btn-primary h-10 rounded-xl text-[13px] font-semibold"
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
      className="fixed inset-0 app-modal-backdrop z-[80] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="app-modal app-card-sheen rounded-[22px] w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-primary)',
                borderColor: 'var(--accent-border)',
              }}
            >
              <CornerUpRight className="w-[18px] h-[18px]" />
            </div>
            <div>
              <h3 className="text-[17px] font-semibold t-main tracking-[-0.015em]">
                Mover {selectedCount} {selectedCount === 1 ? 'cartão' : 'cartões'}
              </h3>
              <p className="text-xs t-muted mt-0.5">
                Selecione para qual baralho transferir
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

        <div>
          <label className="app-field-label">Baralho de Destino</label>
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

        <div className="flex gap-2.5 mt-6 pt-4 border-t app-divider">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 app-btn-secondary h-10 rounded-xl text-[13px] font-medium"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!moveCardsTargetDeckId}
            className={`flex-1 h-10 rounded-xl text-[13px] font-semibold ${
              moveCardsTargetDeckId ? 'app-btn-primary' : 'app-btn-disabled'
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
      className="fixed inset-0 app-modal-backdrop z-[90] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="app-modal app-card-sheen rounded-[22px] w-full max-w-sm p-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-12 bg-rose-500/15 text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-rose-500/25">
          <Trash2 className="w-5 h-5" />
        </div>
        <h3 className="text-[18px] font-semibold t-main tracking-[-0.02em] mb-1.5">
          Eliminar {itemToDelete.type === 'folder' ? 'Coleção' : 'Baralho'}?
        </h3>
        <p className="t-muted mb-6 text-[13px] leading-relaxed">
          &ldquo;<span className="font-medium t-sec">{itemToDelete.name}</span>&rdquo; será removido permanentemente.
        </p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 app-btn-secondary h-10 rounded-xl text-[13px] font-medium"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-1 app-btn-danger h-10 rounded-xl text-[13px] font-semibold"
          >
            Eliminar
          </button>
        </div>
      </div>
    </div>
  );
};
