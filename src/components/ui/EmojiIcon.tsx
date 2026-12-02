import React, { useState } from 'react';
import { CUSTOM_ICON_RENDERERS } from '../../constants/icons';

const REGIONAL_START = 0x1f1e6;
const REGIONAL_END = 0x1f1ff;
const FLAG_PAIR_REGEX = /([\u{1F1E6}-\u{1F1FF}]{2})/gu;

/**
 * Converte um emoji de bandeira (ex.: "🇧🇷", "🇨🇳", "🇺🇸") para seu código ISO de 2 letras ("BR", "CN", "US").
 */
export function extractFlagIsoCode(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const cps = Array.from(trimmed).map((ch) => ch.codePointAt(0) || 0);
  if (cps.length !== 2) return null;
  if (
    cps[0] >= REGIONAL_START &&
    cps[0] <= REGIONAL_END &&
    cps[1] >= REGIONAL_START &&
    cps[1] <= REGIONAL_END
  ) {
    const a = String.fromCharCode(65 + (cps[0] - REGIONAL_START));
    const b = String.fromCharCode(65 + (cps[1] - REGIONAL_START));
    return `${a}${b}`;
  }
  return null;
}

export function isoCodeToFlagEmoji(code: string): string {
  const upper = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return '';
  return String.fromCodePoint(
    REGIONAL_START + (upper.charCodeAt(0) - 65),
    REGIONAL_START + (upper.charCodeAt(1) - 65)
  );
}

export function flagIsoToTwemojiUrl(code: string): string {
  const upper = code.trim().toUpperCase();
  const cp1 = (REGIONAL_START + (upper.charCodeAt(0) - 65)).toString(16);
  const cp2 = (REGIONAL_START + (upper.charCodeAt(1) - 65)).toString(16);
  return `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${cp1}-${cp2}.svg`;
}

export function voiceLangToFlagCode(langCode?: string | null): string | null {
  if (!langCode) return null;
  const map: Record<string, string> = {
    'pt-BR': 'BR',
    'pt-PT': 'PT',
    'en-US': 'US',
    'en-GB': 'GB',
    'es-ES': 'ES',
    'es-MX': 'MX',
    'zh-CN': 'CN',
    'zh-TW': 'TW',
    'fr-FR': 'FR',
    'de-DE': 'DE',
    'ja-JP': 'JP',
    'ko-KR': 'KR',
    'it-IT': 'IT',
  };
  return map[langCode] || null;
}

const SIZE_MAP = {
  xs: { w: 15, h: 11, iconPx: 14, textCls: 'text-xs' },
  sm: { w: 18, h: 13, iconPx: 16, textCls: 'text-sm' },
  md: { w: 22, h: 16, iconPx: 19, textCls: 'text-base' },
  lg: { w: 26, h: 19, iconPx: 22, textCls: 'text-xl' },
  xl: { w: 30, h: 22, iconPx: 26, textCls: 'text-2xl' },
} as const;

export type EmojiIconSize = keyof typeof SIZE_MAP;

function renderInlineFlagBody(code: string): React.ReactNode | null {
  switch (code) {
    case 'BR':
      return (
        <>
          <rect width="28" height="20" fill="#009B3A" />
          <polygon points="14,2.4 25.2,10 14,17.6 2.8,10" fill="#FFDF00" />
          <circle cx="14" cy="10" r="4.3" fill="#002776" />
          <path
            d="M9.9 9.2 Q14.2 7.8 18.2 11.1"
            stroke="#FFFFFF"
            strokeWidth="1.05"
            fill="none"
          />
        </>
      );
    case 'CN':
      return (
        <>
          <rect width="28" height="20" fill="#DE2910" />
          <polygon
            points="5.8,3.2 6.55,5.4 8.85,5.4 7,6.75 7.7,8.95 5.8,7.6 3.9,8.95 4.6,6.75 2.75,5.4 5.05,5.4"
            fill="#FFDE00"
          />
          <circle cx="10.4" cy="3.1" r="0.85" fill="#FFDE00" />
          <circle cx="11.9" cy="4.8" r="0.85" fill="#FFDE00" />
          <circle cx="11.9" cy="7.1" r="0.85" fill="#FFDE00" />
          <circle cx="10.4" cy="8.8" r="0.85" fill="#FFDE00" />
        </>
      );
    case 'US':
      return (
        <>
          <rect width="28" height="20" fill="#FFFFFF" />
          {[0, 2, 4, 6, 8, 10, 12].map((idx) => (
            <rect
              key={idx}
              x="0"
              y={(idx * 20) / 13}
              width="28"
              height={20 / 13 + 0.08}
              fill="#B22234"
            />
          ))}
          <rect width="12.2" height="10.8" fill="#3C3B6E" />
          {[2.2, 4.6, 7.0, 9.4].map((x) =>
            [2.0, 4.6, 7.2, 9.4].map((y) => (
              <circle
                key={`${x}-${y}`}
                cx={x}
                cy={y}
                r="0.52"
                fill="#FFFFFF"
              />
            ))
          )}
        </>
      );
    case 'GB':
      return (
        <>
          <rect width="28" height="20" fill="#012169" />
          <path d="M0,0 L28,20 M28,0 L0,20" stroke="#FFFFFF" strokeWidth="3.8" />
          <path d="M0,0 L28,20 M28,0 L0,20" stroke="#C8102E" strokeWidth="1.7" />
          <path d="M14,0 V20 M0,10 H28" stroke="#FFFFFF" strokeWidth="5.6" />
          <path d="M14,0 V20 M0,10 H28" stroke="#C8102E" strokeWidth="3.2" />
        </>
      );
    case 'ES':
      return (
        <>
          <rect width="28" height="20" fill="#AA151B" />
          <rect y="5" width="28" height="10" fill="#F1BF00" />
          <rect x="6.2" y="7.4" width="3.4" height="5.2" rx="1" fill="#AA151B" />
          <rect x="7" y="8.2" width="1.8" height="3.2" rx="0.4" fill="#F1BF00" />
        </>
      );
    case 'MX':
      return (
        <>
          <rect width="9.35" height="20" x="0" fill="#006847" />
          <rect width="9.35" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.35" height="20" x="18.66" fill="#CE1126" />
          <circle cx="14" cy="10" r="2.3" fill="#7C4A1F" />
          <circle cx="14" cy="10.4" r="1.2" fill="#006847" />
        </>
      );
    case 'FR':
      return (
        <>
          <rect width="9.35" height="20" x="0" fill="#002395" />
          <rect width="9.35" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.35" height="20" x="18.66" fill="#ED2939" />
        </>
      );
    case 'DE':
      return (
        <>
          <rect width="28" height="6.7" y="0" fill="#111111" />
          <rect width="28" height="6.7" y="6.65" fill="#DD0000" />
          <rect width="28" height="6.7" y="13.3" fill="#FFCE00" />
        </>
      );
    case 'JP':
      return (
        <>
          <rect width="28" height="20" fill="#FFFFFF" />
          <circle cx="14" cy="10" r="5.4" fill="#BC002D" />
        </>
      );
    case 'KR':
      return (
        <>
          <rect width="28" height="20" fill="#FFFFFF" />
          <circle cx="14" cy="10" r="4.6" fill="#CD2E3A" />
          <path
            d="M9.4,10 A4.6,4.6 0 0,0 18.6,10 A2.3,2.3 0 0,1 14,10 A2.3,2.3 0 0,0 9.4,10 Z"
            fill="#0047A0"
          />
          <g stroke="#111827" strokeWidth="1.05" strokeLinecap="round">
            <line x1="4.2" y1="5.6" x2="7.2" y2="3.2" />
            <line x1="5.2" y1="6.8" x2="8.2" y2="4.4" />
            <line x1="20.8" y1="3.2" x2="23.8" y2="5.6" />
            <line x1="19.8" y1="4.4" x2="22.8" y2="6.8" />
            <line x1="4.2" y1="14.4" x2="7.2" y2="16.8" />
            <line x1="5.2" y1="13.2" x2="8.2" y2="15.6" />
            <line x1="20.8" y1="16.8" x2="23.8" y2="14.4" />
            <line x1="19.8" y1="15.6" x2="22.8" y2="13.2" />
          </g>
        </>
      );
    case 'IT':
      return (
        <>
          <rect width="9.35" height="20" x="0" fill="#009246" />
          <rect width="9.35" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.35" height="20" x="18.66" fill="#CE2B37" />
        </>
      );
    case 'PT':
      return (
        <>
          <rect width="11.2" height="20" x="0" fill="#006600" />
          <rect width="16.8" height="20" x="11.2" fill="#FF0000" />
          <circle cx="11.2" cy="10" r="3.6" fill="#FFCC00" />
          <rect x="9.7" y="8.2" width="3" height="3.6" rx="1" fill="#FF0000" />
          <rect x="10.4" y="8.9" width="1.6" height="2.2" rx="0.4" fill="#FFFFFF" />
        </>
      );
    case 'TW':
      return (
        <>
          <rect width="28" height="20" fill="#FE0000" />
          <rect width="14" height="10.2" fill="#000095" />
          <circle cx="7" cy="5.1" r="2.5" fill="#FFFFFF" />
        </>
      );
    case 'AR':
      return (
        <>
          <rect width="28" height="6.7" y="0" fill="#74ACDF" />
          <rect width="28" height="6.7" y="6.65" fill="#FFFFFF" />
          <rect width="28" height="6.7" y="13.3" fill="#74ACDF" />
          <circle cx="14" cy="10" r="2.2" fill="#F6B40E" />
        </>
      );
    case 'CA':
      return (
        <>
          <rect width="7" height="20" x="0" fill="#FF0000" />
          <rect width="14" height="20" x="7" fill="#FFFFFF" />
          <rect width="7" height="20" x="21" fill="#FF0000" />
          <polygon
            points="14,4.8 15.3,8 17.8,7.4 16.5,10 18.2,11.2 15.2,12 14.5,15.2 13.5,15.2 12.8,12 9.8,11.2 11.5,10 10.2,7.4 12.7,8"
            fill="#FF0000"
          />
        </>
      );
    case 'RU':
      return (
        <>
          <rect width="28" height="6.7" y="0" fill="#FFFFFF" />
          <rect width="28" height="6.7" y="6.65" fill="#0039A6" />
          <rect width="28" height="6.7" y="13.3" fill="#D52B1E" />
        </>
      );
    case 'CH':
      return (
        <>
          <rect width="28" height="20" fill="#D52B1E" />
          <rect x="11.8" y="4.5" width="4.4" height="11" fill="#FFFFFF" />
          <rect x="8.5" y="7.8" width="11" height="4.4" fill="#FFFFFF" />
        </>
      );
    case 'NL':
      return (
        <>
          <rect width="28" height="6.7" y="0" fill="#AE1C28" />
          <rect width="28" height="6.7" y="6.65" fill="#FFFFFF" />
          <rect width="28" height="6.7" y="13.3" fill="#21468B" />
        </>
      );
    case 'PL':
      return (
        <>
          <rect width="28" height="10" y="0" fill="#FFFFFF" />
          <rect width="28" height="10" y="10" fill="#DC143C" />
        </>
      );
    case 'SE':
      return (
        <>
          <rect width="28" height="20" fill="#006AA7" />
          <rect x="8.2" y="0" width="3.8" height="20" fill="#FECC00" />
          <rect x="0" y="8.1" width="28" height="3.8" fill="#FECC00" />
        </>
      );
    case 'UA':
      return (
        <>
          <rect width="28" height="10" y="0" fill="#005BBB" />
          <rect width="28" height="10" y="10" fill="#FFD500" />
        </>
      );
    case 'IE':
      return (
        <>
          <rect width="9.35" height="20" x="0" fill="#169B62" />
          <rect width="9.35" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.35" height="20" x="18.66" fill="#FF883E" />
        </>
      );
    case 'CO':
      return (
        <>
          <rect width="28" height="10" y="0" fill="#FCD116" />
          <rect width="28" height="5" y="10" fill="#003893" />
          <rect width="28" height="5" y="15" fill="#CE1126" />
        </>
      );
    case 'CL':
      return (
        <>
          <rect width="28" height="10" y="0" fill="#FFFFFF" />
          <rect width="28" height="10" y="10" fill="#D52B1E" />
          <rect width="10" height="10" x="0" y="0" fill="#0039A6" />
          <polygon
            points="5,2.4 5.7,4.4 7.8,4.4 6.1,5.6 6.7,7.6 5,6.4 3.3,7.6 3.9,5.6 2.2,4.4 4.3,4.4"
            fill="#FFFFFF"
          />
        </>
      );
    case 'PE':
      return (
        <>
          <rect width="9.35" height="20" x="0" fill="#D91023" />
          <rect width="9.35" height="20" x="9.33" fill="#FFFFFF" />
          <rect width="9.35" height="20" x="18.66" fill="#D91023" />
        </>
      );
    case 'IN':
      return (
        <>
          <rect width="28" height="6.7" y="0" fill="#FF9933" />
          <rect width="28" height="6.7" y="6.65" fill="#FFFFFF" />
          <rect width="28" height="6.7" y="13.3" fill="#138808" />
          <circle
            cx="14"
            cy="10"
            r="2.2"
            fill="none"
            stroke="#000080"
            strokeWidth="0.9"
          />
        </>
      );
    case 'TR':
      return (
        <>
          <rect width="28" height="20" fill="#E30A17" />
          <circle cx="11.5" cy="10" r="4.5" fill="#FFFFFF" />
          <circle cx="12.9" cy="10" r="3.6" fill="#E30A17" />
          <polygon
            points="17.8,8.1 18.4,9.6 20,9.6 18.7,10.5 19.2,12 17.8,11.1 16.4,12 16.9,10.5 15.6,9.6 17.2,9.6"
            fill="#FFFFFF"
          />
        </>
      );
    case 'VN':
      return (
        <>
          <rect width="28" height="20" fill="#DA251D" />
          <polygon
            points="14,4.2 15.4,8.4 19.8,8.4 16.2,11 17.6,15.2 14,12.6 10.4,15.2 11.8,11 8.2,8.4 12.6,8.4"
            fill="#FFFF00"
          />
        </>
      );
    case 'AU':
      return (
        <>
          <rect width="28" height="20" fill="#00008B" />
          <rect width="13" height="9.5" fill="#012169" />
          <path d="M0,0 L13,9.5 M13,0 L0,9.5" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M0,0 L13,9.5 M13,0 L0,9.5" stroke="#C8102E" strokeWidth="0.8" />
          <path d="M6.5,0 V9.5 M0,4.75 H13" stroke="#FFFFFF" strokeWidth="2.6" />
          <path d="M6.5,0 V9.5 M0,4.75 H13" stroke="#C8102E" strokeWidth="1.4" />
          <circle cx="6.5" cy="14.6" r="1.4" fill="#FFFFFF" />
          <circle cx="21" cy="5.5" r="1" fill="#FFFFFF" />
          <circle cx="24" cy="9.5" r="1" fill="#FFFFFF" />
          <circle cx="18.5" cy="10.5" r="1" fill="#FFFFFF" />
          <circle cx="21.5" cy="15.2" r="1.1" fill="#FFFFFF" />
        </>
      );
    default:
      return null;
  }
}

interface FlagSvgProps {
  code: string;
  size?: EmojiIconSize;
  className?: string;
}

export const FlagSvg: React.FC<FlagSvgProps> = ({
  code,
  size = 'md',
  className = '',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const upper = code.trim().toUpperCase();
  const dims = SIZE_MAP[size];
  const inlineBody = renderInlineFlagBody(upper);

  if (inlineBody) {
    return (
      <svg
        width={dims.w}
        height={dims.h}
        viewBox="0 0 28 20"
        role="img"
        aria-label={`Bandeira ${upper}`}
        className={`inline-block shrink-0 rounded-[3px] shadow-sm ring-1 ring-black/15 dark:ring-white/15 align-middle ${className}`}
      >
        {inlineBody}
      </svg>
    );
  }

  // Fallback vetorial Twemoji para qualquer outra das 250+ bandeiras ISO do mundo
  if (!imgFailed) {
    return (
      <img
        src={flagIsoToTwemojiUrl(upper)}
        alt={isoCodeToFlagEmoji(upper) || upper}
        width={dims.w}
        height={dims.h}
        loading="lazy"
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`inline-block shrink-0 object-cover rounded-[3px] align-middle ${className}`}
        style={{ width: dims.w, height: dims.h }}
      />
    );
  }

  return (
    <span className={`inline-block leading-none ${dims.textCls} ${className}`}>
      {isoCodeToFlagEmoji(upper) || upper}
    </span>
  );
};

interface EmojiIconProps {
  icon?: string | null;
  size?: EmojiIconSize;
  className?: string;
}

/**
 * Renderiza ícones de coleções/baralhos:
 * - chaves curadas "icon:*" -> ícone Lucide ou SVG inline padronizado
 * - emojis de bandeira (ex.: 🇧🇷, 🇨🇳, 🇺🇸) -> SVG vetorial colorido compatível com Windows
 * - emojis legados (ex.: 📚, 🧠, ⚖️) -> mantidos intactos para retrocompatibilidade
 */
export const EmojiIcon: React.FC<EmojiIconProps> = ({
  icon,
  size = 'md',
  className = '',
}) => {
  if (!icon) return null;
  const dims = SIZE_MAP[size];

  if (icon.startsWith('icon:')) {
    const IconComp = CUSTOM_ICON_RENDERERS[icon];
    if (IconComp) {
      return (
        <span
          className={`inline-flex items-center justify-center shrink-0 leading-none select-none ${className}`}
        >
          <IconComp size={dims.iconPx} />
        </span>
      );
    }
  }

  const flagCode = extractFlagIsoCode(icon);
  if (flagCode) {
    return <FlagSvg code={flagCode} size={size} className={className} />;
  }

  return (
    <span
      className={`inline-flex items-center justify-center leading-none select-none ${dims.textCls} ${className}`}
    >
      {icon}
    </span>
  );
};

interface TextWithFlagsProps {
  text?: string | null;
  flagSize?: EmojiIconSize;
  className?: string;
}

/**
 * Substitui qualquer emoji de bandeira dentro de textos (títulos de baralhos, pastas, opções)
 * por bandeiras vetoriais SVG coloridas que funcionam no Windows e em qualquer navegador.
 */
export const TextWithFlags: React.FC<TextWithFlagsProps> = ({
  text,
  flagSize = 'sm',
  className = '',
}) => {
  if (!text) return null;
  if (!FLAG_PAIR_REGEX.test(text)) {
    return <span className={className}>{text}</span>;
  }
  FLAG_PAIR_REGEX.lastIndex = 0;
  const parts = text.split(FLAG_PAIR_REGEX);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const code = extractFlagIsoCode(part);
        if (code) {
          return (
            <FlagSvg
              key={`${code}-${idx}`}
              code={code}
              size={flagSize}
              className="mx-0.5 -mt-0.5"
            />
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};
