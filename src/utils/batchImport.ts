import type { Card, Deck } from '../types';
import { createSiblingGroupId } from './fsrs';

export interface CreateReversiblePairParams {
  front: string;
  back: string;
  phonetic?: string;
  hint?: string;
  mnemonic?: string;
  audioOnly?: boolean;
  tags?: string[];
  createReversed: boolean;
  orderStart: number;
  nowTs?: number;
  idSuffix?: string | number;
}

/**
 * Calcula o próximo índice sequencial `order` livre dentro de um baralho.
 */
export const getNextCardOrderInDeck = (deck?: Deck | null): number => {
  const cards = deck?.cards || [];
  let maxOrder = 0;
  cards.forEach((c, idx) => {
    const candidate =
      typeof c.order === 'number' && Number.isFinite(c.order)
        ? c.order
        : idx + 1;
    if (candidate > maxOrder) maxOrder = candidate;
  });
  return maxOrder + 1;
};

/**
 * Fábrica nativa unificada para criação de cartão padrão ou par reversível vinculado
 * por `siblingGroupId`, mantendo 100% de compatibilidade com auto-bury e ordem sequencial.
 */
export const createReversibleCardPair = ({
  front,
  back,
  phonetic,
  hint,
  mnemonic,
  audioOnly = false,
  tags = [],
  createReversed,
  orderStart,
  nowTs = Date.now(),
  idSuffix = '',
}: CreateReversiblePairParams): Card[] => {
  const cleanFront = front.trim();
  const cleanBack = back.trim();
  const cleanPhonetic = phonetic?.trim() || undefined;
  const cleanHint = hint?.trim() || undefined;
  const cleanMnemonic = mnemonic?.trim() || undefined;
  const shouldReverse = Boolean(createReversed && cleanBack !== '');
  const suffixStr = idSuffix !== '' ? `-${idSuffix}` : '';
  const siblingGroupId = shouldReverse
    ? createSiblingGroupId(nowTs + (typeof idSuffix === 'number' ? idSuffix : 0))
    : undefined;

  const primaryCard: Card = {
    id: `c-${nowTs}${suffixStr}`,
    type: 'standard',
    front: cleanFront,
    back: cleanBack,
    ...(cleanPhonetic ? { phonetic: cleanPhonetic } : {}),
    ...(cleanHint ? { hint: cleanHint } : {}),
    ...(cleanMnemonic ? { mnemonic: cleanMnemonic } : {}),
    audioOnly: Boolean(audioOnly),
    audioOnlyFront: Boolean(audioOnly),
    tags: [...tags],
    ...(siblingGroupId ? { siblingGroupId } : {}),
    order: orderStart,
    state: 0,
    interval: 0,
    dueDate: nowTs,
    reviews: 0,
  };

  if (!shouldReverse) {
    return [primaryCard];
  }

  const reversedCard: Card = {
    id: `c-${nowTs}${suffixStr}-r`,
    type: 'standard',
    front: cleanBack,
    back: cleanFront,
    ...(cleanPhonetic ? { phonetic: cleanPhonetic } : {}),
    ...(cleanMnemonic ? { mnemonic: cleanMnemonic } : {}),
    audioOnly: false,
    audioOnlyFront: false,
    tags: [...tags],
    siblingGroupId,
    order: orderStart + 1,
    state: 0,
    interval: 0,
    dueDate: nowTs,
    reviews: 0,
  };

  return [primaryCard, reversedCard];
};
