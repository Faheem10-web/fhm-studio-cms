import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { AdminPortal } from './AdminPortal';

/**
 * Premium dropdown for the admin (replaces native <select>).
 * Floating list rendered at the admin root so it is never clipped by
 * scrolling panels; flips upward when there is no room below.
 */

export interface AdOption {
  value: string;
  label: string;
  image?: string;
  hint?: string;
}

export const AdSelect: React.FC<{
  value: string;
  options: AdOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}> = ({ value, options, onChange, placeholder = 'Choose…', ariaLabel }) => {
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState<{ top: number; left: number; width: number; up: boolean; maxH: number } | null>(null);
  const current = options.find((o) => o.value === value);

  const place = () => {
    const b = btnRef.current?.getBoundingClientRect();
    if (!b) return;
    const below = window.innerHeight - b.bottom - 12;
    const above = b.top - 12;
    const want = Math.min(320, options.length * 46 + 12);
    const up = below < want && above > below;
    setPos({
      left: b.left,
      width: b.width,
      top: up ? b.top - 6 : b.bottom + 6,
      up,
      maxH: Math.max(140, Math.min(320, up ? above : below)),
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    place();
    const i = Math.max(0, options.findIndex((o) => o.value === value));
    setActive(i);
    const onMove = () => place();
    window.addEventListener('resize', onMove);
    window.addEventListener('scroll', onMove, true);
    return () => {
      window.removeEventListener('resize', onMove);
      window.removeEventListener('scroll', onMove, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || listRef.current?.contains(t)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  // keep the highlighted option in view
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open]);

  const choose = (i: number) => {
    const o = options[i];
    if (!o) return;
    onChange(o.value);
    setOpen(false);
    btnRef.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(options.length - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      choose(active);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === 'Tab') {
      setOpen(false);
    }
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`ad-select ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKey}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
      >
        {current?.image && <img src={current.image} alt="" className="ad-select-thumb" />}
        <span className={`flex-1 min-w-0 truncate text-left ${current ? '' : 'ad-muted'}`}>{current?.label ?? placeholder}</span>
        <ChevronDown className="w-4 h-4 ad-muted shrink-0" style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s ease' }} />
      </button>

      {open && pos && (
        <AdminPortal>
          <div
            ref={listRef}
            role="listbox"
            aria-label={ariaLabel}
            className={`ad-select-list ${pos.up ? 'is-up' : ''}`}
            style={{
              left: pos.left,
              width: Math.max(pos.width, 220),
              maxHeight: pos.maxH,
              ...(pos.up ? { bottom: window.innerHeight - pos.top } : { top: pos.top }),
            }}
            onKeyDown={onKey}
          >
            {options.map((o, i) => {
              const selected = o.value === value;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  data-idx={i}
                  className={`ad-select-opt ${i === active ? 'is-active' : ''} ${selected ? 'is-selected' : ''}`}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                >
                  {o.image !== undefined &&
                    (o.image ? <img src={o.image} alt="" className="ad-select-thumb" /> : <span className="ad-select-thumb ad-checker" />)}
                  <span className="flex-1 min-w-0 text-left">
                    <span className="block truncate">{o.label}</span>
                    {o.hint && <span className="block text-[11.5px] ad-muted truncate">{o.hint}</span>}
                  </span>
                  {selected && <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--ad-primary-text)' }} strokeWidth={2.8} />}
                </button>
              );
            })}
          </div>
        </AdminPortal>
      )}
    </>
  );
};
