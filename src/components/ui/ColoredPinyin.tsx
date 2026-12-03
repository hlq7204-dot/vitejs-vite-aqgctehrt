import React, { useMemo } from 'react';
import { tokenizeColoredPinyin } from '../../utils/speech';

interface ColoredPinyinProps {
  text?: string | null;
  enabled?: boolean;
  forceMandarinContext?: boolean;
  className?: string;
}

export const ColoredPinyin: React.FC<ColoredPinyinProps> = ({
  text,
  enabled = true,
  forceMandarinContext = true,
  className,
}) => {
  const segments = useMemo(() => {
    if (!text) return [];
    if (!enabled) return [{ text, tone: 0 as const }];
    return tokenizeColoredPinyin(text, forceMandarinContext);
  }, [text, enabled, forceMandarinContext]);

  if (!text) return null;

  return (
    <span className={className}>
      {segments.map((seg, idx) =>
        seg.tone === 0 ? (
          <React.Fragment key={idx}>{seg.text}</React.Fragment>
        ) : (
          <span key={idx} className={`pinyin-tone-${seg.tone}`}>
            {seg.text}
          </span>
        )
      )}
    </span>
  );
};
