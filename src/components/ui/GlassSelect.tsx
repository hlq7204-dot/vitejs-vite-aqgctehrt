import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

export interface GlassSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  hint?: string;
}

export interface GlassSelectGroup {
  label: string;
  options: GlassSelectOption[];
}

interface GlassSelectProps {
  value: string;
  onChange: (value: string) => void;
  options?: GlassSelectOption[];
  groups?: GlassSelectGroup[];
  placeholder?: string;
  leadingIcon?: React.ReactNode;
  variant?: 'surface' | 'inset';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  menuMinWidth?: number;
  align?: 'left' | 'right';
  title?: string;
}

interface MenuCoords {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

export const GlassSelect: React.FC<GlassSelectProps> = ({
  value,
  onChange,
  options = [],
  groups = [],
  placeholder = 'Selecionar...',
  leadingIcon,
  variant = 'surface',
  size = 'md',
  className = '',
  menuMinWidth = 190,
  align = 'left',
  title,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const flatOptions: GlassSelectOption[] = [
    ...options,
    ...groups.flatMap((g) => g.options),
  ];

  const selectedOption = flatOptions.find((opt) => opt.value === value);

  const computePosition = () => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const desiredWidth = Math.max(rect.width, menuMinWidth);
    let left =
      align === 'right' ? rect.right - desiredWidth : rect.left;
    if (left + desiredWidth > vw - 12) {
      left = Math.max(12, vw - desiredWidth - 12);
    }
    if (left < 12) left = 12;

    const spaceBelow = vh - rect.bottom - 14;
    const spaceAbove = rect.top - 14;
    const openUpward = spaceBelow < 210 && spaceAbove > spaceBelow;

    if (openUpward) {
      setCoords({
        bottom: vh - rect.top + 6,
        left,
        width: desiredWidth,
        maxHeight: Math.min(280, Math.max(140, spaceAbove - 8)),
      });
    } else {
      setCoords({
        top: rect.bottom + 6,
        left,
        width: desiredWidth,
        maxHeight: Math.min(280, Math.max(140, spaceBelow - 8)),
      });
    }
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    computePosition();
  }, [isOpen, value]);

  useEffect(() => {
    if (!isOpen) return;

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIsOpen(false);
      }
    };

    const handleViewportChange = (e: Event) => {
      if (menuRef.current && e.target && menuRef.current.contains(e.target as Node)) {
        return;
      }
      computePosition();
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown, true);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleViewportChange, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown, true);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange, true);
    };
  }, [isOpen]);

  const sizeClasses =
    size === 'sm'
      ? 'px-3 py-2 text-xs rounded-xl gap-2'
      : size === 'lg'
      ? 'px-3.5 py-3 text-sm rounded-xl gap-2.5'
      : 'px-3.5 py-2.5 text-[13px] rounded-xl gap-2.5';

  const baseSurfaceClasses =
    variant === 'inset'
      ? 'app-inset border text-slate-100 hover:border-white/15'
      : 'vivid-card vivid-card-hover border text-slate-100';

  const handleSelect = (opt: GlassSelectOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setIsOpen(false);
  };

  const renderOptionRow = (opt: GlassSelectOption) => {
    const active = opt.value === value;
    return (
      <button
        key={opt.value || '__empty__'}
        type="button"
        disabled={opt.disabled}
        onClick={(e) => {
          e.stopPropagation();
          handleSelect(opt);
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-all ${
          size === 'sm' ? 'text-xs' : 'text-[13px]'
        } ${
          opt.disabled
            ? 'opacity-40 cursor-not-allowed text-slate-500'
            : active
            ? 'glass-segment-active font-semibold'
            : 'text-slate-200 hover:text-slate-100 app-row-hover font-medium border border-transparent'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {opt.icon && <span className="shrink-0">{opt.icon}</span>}
          <span className="truncate">{opt.label}</span>
        </span>
        {active && (
          <Check
            className="w-3.5 h-3.5 shrink-0"
            style={{ color: 'var(--accent-primary)' }}
          />
        )}
      </button>
    );
  };

  const portalTarget =
    typeof document !== 'undefined'
      ? document.querySelector('.app-canvas') || document.body
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        title={title}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className={`inline-flex items-center justify-between font-medium select-none focus:outline-none transition-all ${sizeClasses} ${baseSurfaceClasses} ${className}`}
        style={
          isOpen
            ? {
                borderColor: 'var(--border-strong)',
                boxShadow: '0 0 0 2px var(--accent-soft)',
              }
            : undefined
        }
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {leadingIcon && (
            <span className="text-slate-400 shrink-0 flex items-center">
              {leadingIcon}
            </span>
          )}
          {selectedOption?.icon && (
            <span className="shrink-0 flex items-center">
              {selectedOption.icon}
            </span>
          )}
          <span
            className={`truncate ${
              selectedOption ? 'text-slate-100' : 'text-slate-400'
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-slate-200' : ''
          }`}
        />
      </button>

      {isOpen &&
        coords &&
        portalTarget &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: coords.top,
              bottom: coords.bottom,
              left: coords.left,
              width: coords.width,
              maxHeight: coords.maxHeight,
            }}
            className="z-[140] vivid-card app-popover border rounded-2xl p-1.5 overflow-y-auto custom-scrollbar animate-in fade-in zoom-in-95 duration-150"
          >
            <div className="space-y-0.5">
              {options.map((opt) => renderOptionRow(opt))}
              {groups.map((grp, gIdx) =>
                grp.options.length > 0 ? (
                  <div
                    key={grp.label}
                    className={
                      options.length > 0 || gIdx > 0
                        ? 'pt-1.5 mt-1 border-t'
                        : ''
                    }
                    style={
                      options.length > 0 || gIdx > 0
                        ? { borderColor: 'var(--border-subtle)' }
                        : undefined
                    }
                  >
                    <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500 select-none">
                      {grp.label}
                    </div>
                    <div className="space-y-0.5">
                      {grp.options.map((opt) => renderOptionRow(opt))}
                    </div>
                  </div>
                ) : null
              )}
            </div>
          </div>,
          portalTarget
        )}
    </>
  );
};
