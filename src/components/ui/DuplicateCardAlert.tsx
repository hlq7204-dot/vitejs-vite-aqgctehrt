import React, { useState, useEffect } from 'react';
import {
  CopyCheck,
  FolderSearch,
  Pencil,
  ChevronDown,
  ChevronUp,
  X,
  ArrowUpRight,
} from 'lucide-react';
import type { DuplicateMatch } from '../../utils/duplicateDetector';

interface DuplicateCardAlertProps {
  matches: DuplicateMatch[];
  inputKey: string;
  onEditExisting?: (match: DuplicateMatch) => void;
}

export const DuplicateCardAlert: React.FC<DuplicateCardAlertProps> = ({
  matches,
  inputKey,
  onEditExisting,
}) => {
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setExpanded(false);
  }, [inputKey]);

  if (!matches || matches.length === 0) return null;
  if (dismissedKey === inputKey) return null;

  const primary = matches[0];
  const extraMatches = matches.slice(1);
  const isSameDeck = primary.scope === 'same-deck';
  const isExact = primary.matchType === 'exact';

  const containerStyleClasses = isSameDeck
    ? isExact
      ? 'bg-amber-500/10 border-amber-500/35'
      : 'bg-amber-500/[0.07] border-amber-500/25'
    : 'app-inset border';

  const badgeClasses = isSameDeck
    ? 'bg-amber-500/20 text-amber-300 border-amber-500/35'
    : 'glass-pill-accent';

  const headlineText = isSameDeck
    ? isExact
      ? 'Já existe neste baralho'
      : `${primary.similarityPct}% parecido neste baralho`
    : isExact
    ? `Já existe em "${primary.deckName}"`
    : `${primary.similarityPct}% parecido em "${primary.deckName}"`;

  return (
    <div
      className={`rounded-2xl border p-3 space-y-2 transition-all animate-in fade-in duration-150 ${containerStyleClasses}`}
    >
      {/* Linha 1: Título do aviso + Ações compactas (nunca espreme o texto em colunas estreitas) */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${badgeClasses}`}
          >
            {isSameDeck ? (
              <CopyCheck className="w-3.5 h-3.5" />
            ) : (
              <FolderSearch className="w-3.5 h-3.5" />
            )}
          </div>
          <span
            className={`text-xs font-bold truncate ${
              isSameDeck ? 'text-amber-300' : 'text-slate-200'
            }`}
          >
            {headlineText}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onEditExisting && (
            <button
              type="button"
              onClick={() => onEditExisting(primary)}
              className="px-2.5 py-1 rounded-lg text-[11px] font-bold app-surface border text-slate-200 hover:text-slate-100 inline-flex items-center gap-1 transition-colors"
              title={
                isSameDeck
                  ? 'Carregar este cartão existente para editar em vez de duplicar'
                  : `Ir para "${primary.deckName}" e editar este cartão`
              }
            >
              {isSameDeck ? (
                <>
                  <Pencil className="w-3 h-3" /> Editar
                </>
              ) : (
                <>
                  Abrir <ArrowUpRight className="w-3 h-3" />
                </>
              )}
            </button>
          )}

          {extraMatches.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="px-1.5 py-1 rounded-lg text-[11px] font-semibold app-ghost text-slate-400 hover:text-slate-100 inline-flex items-center gap-0.5"
              title="Ver outras correspondências parecidas"
            >
              +{extraMatches.length}
              {expanded ? (
                <ChevronUp className="w-3 h-3" />
              ) : (
                <ChevronDown className="w-3 h-3" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setDismissedKey(inputKey)}
            className="p-1 rounded-lg app-ghost text-slate-500 hover:text-slate-200"
            title="Ignorar aviso para este texto"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Linha 2: Prévia completa de Frente -> Verso ocupando 100% da largura */}
      <div className="px-2.5 py-1.5 rounded-xl app-surface border text-xs truncate">
        <span className="font-semibold text-slate-100">
          {primary.frontPreview}
        </span>
        <span className="text-slate-500 mx-1.5">→</span>
        <span className="text-slate-400">{primary.backPreview}</span>
      </div>

      {expanded && extraMatches.length > 0 && (
        <div
          className="pt-2 border-t space-y-1.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          {extraMatches.map((m) => {
            const same = m.scope === 'same-deck';
            return (
              <div
                key={`${m.deckId}-${m.card.id}`}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl app-surface border text-xs"
              >
                <div className="min-w-0 flex-1 truncate">
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.5 rounded mr-1.5 ${
                      same
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'app-inset text-slate-400'
                    }`}
                  >
                    {same ? 'Aqui' : m.deckName} •{' '}
                    {m.matchType === 'exact' ? 'Idêntico' : `${m.similarityPct}%`}
                  </span>
                  <span className="font-semibold text-slate-200">
                    {m.frontPreview}
                  </span>
                  <span className="text-slate-500 mx-1">→</span>
                  <span className="text-slate-400">{m.backPreview}</span>
                </div>
                {onEditExisting && (
                  <button
                    type="button"
                    onClick={() => onEditExisting(m)}
                    className="shrink-0 text-[11px] font-bold px-2 py-1 rounded-lg app-inset border text-slate-300 hover:text-slate-100"
                  >
                    {same ? 'Editar' : 'Abrir'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
