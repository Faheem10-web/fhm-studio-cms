import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, CornerDownLeft, UtensilsCrossed } from 'lucide-react';
import { allNavItems } from '../nav';
import { menuItems } from '../content';
import { IconTile } from './ui';

interface Result {
  key: string;
  label: string;
  hint: string;
  group: string;
  path: string;
  render: React.ReactNode;
}

export const CommandMenu: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  const results = useMemo<Result[]>(() => {
    const term = q.trim().toLowerCase();
    const pages: Result[] = allNavItems
      .filter((i) => !term || i.label.toLowerCase().includes(term) || i.hint.toLowerCase().includes(term))
      .map((i) => ({
        key: i.id,
        label: i.label,
        hint: i.hint,
        group: 'Go to',
        path: i.path,
        render: <IconTile icon={i.icon} color={i.tile} size={26} />,
      }));
    const items: Result[] = term
      ? menuItems
          .filter((m) => m.name.toLowerCase().includes(term))
          .slice(0, 6)
          .map((m) => ({
            key: m.id,
            label: m.name,
            hint: 'Menu item',
            group: 'Menu items',
            path: `/admin/menu?item=${m.id}`,
            render: <IconTile icon={UtensilsCrossed} color="orange" size={26} />,
          }))
      : [];
    return [...pages, ...items];
  }, [q]);

  useEffect(() => setActive(0), [q]);

  if (!open) return null;

  const go = (r: Result) => {
    navigate(r.path);
    onClose();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter' && results[active]) {
      go(results[active]);
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  let lastGroup = '';

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label="Search">
      <div className="ad-overlay absolute inset-0" onClick={onClose} />
      <div className="ad-popover ad-enter relative w-full max-w-[600px] overflow-hidden" onKeyDown={onKey}>
        <div className="flex items-center gap-3 px-4 h-14 border-b" style={{ borderColor: 'var(--ad-border)' }}>
          <Search className="w-5 h-5 ad-muted shrink-0" strokeWidth={2} />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pages, settings and menu items…"
            className="flex-1 bg-transparent outline-none text-[15px]"
            style={{ color: 'var(--ad-text)' }}
            aria-label="Search"
          />
          <span className="ad-kbd">esc</span>
        </div>
        <div className="max-h-[52vh] overflow-y-auto ad-scroll p-2">
          {results.length === 0 && (
            <p className="text-center ad-muted text-[13px] py-10">No results for “{q}”.</p>
          )}
          {results.map((r, idx) => {
            const showGroup = r.group !== lastGroup;
            lastGroup = r.group;
            return (
              <React.Fragment key={`${r.group}-${r.key}`}>
                {showGroup && <div className="ad-eyebrow px-3 pt-3 pb-1.5">{r.group}</div>}
                <button
                  type="button"
                  onMouseEnter={() => setActive(idx)}
                  onClick={() => go(r)}
                  className="w-full flex items-center gap-3 px-3 h-12 r-md text-left"
                  style={{ background: idx === active ? 'var(--ad-surface-3)' : 'transparent' }}
                >
                  {r.render}
                  <span className="flex-1 min-w-0">
                    <span className="block text-[14px] font-semibold truncate">{r.label}</span>
                    <span className="block text-[12px] ad-muted truncate">{r.hint}</span>
                  </span>
                  {idx === active && <CornerDownLeft className="w-4 h-4 ad-muted" />}
                </button>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
