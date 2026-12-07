import React, { useEffect, useRef, useState } from 'react';
import { Trash2, AlertTriangle, RotateCcw, Info, type LucideIcon } from 'lucide-react';
import { IconTile } from './ui';
import type { TileColor } from '../nav';

/**
 * Apple-style confirmation dialog for the admin, replacing window.confirm/alert.
 * Usage:  if (!(await confirmDialog({ title: 'Delete item?', tone: 'danger' }))) return;
 */

export interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** danger = red confirm button + trash icon */
  tone?: 'danger' | 'warning' | 'default';
  icon?: 'trash' | 'reset' | 'warning' | 'info';
  /** Only an OK button (replaces window.alert) */
  alertOnly?: boolean;
}

interface Request extends ConfirmOptions {
  resolve: (ok: boolean) => void;
}

let push: ((r: Request) => void) | null = null;

export const confirmDialog = (opts: ConfirmOptions): Promise<boolean> =>
  new Promise((resolve) => {
    if (!push) {
      // Host not mounted (should not happen in the admin) — fall back safely
      resolve(opts.alertOnly ? (window.alert(opts.title), true) : window.confirm(opts.title));
      return;
    }
    push({ ...opts, resolve });
  });

export const alertDialog = (opts: Omit<ConfirmOptions, 'alertOnly'>) =>
  confirmDialog({ ...opts, alertOnly: true }).then(() => undefined);

const icons: Record<NonNullable<ConfirmOptions['icon']>, { icon: LucideIcon; tile: TileColor }> = {
  trash: { icon: Trash2, tile: 'rose' },
  reset: { icon: RotateCcw, tile: 'graphite' },
  warning: { icon: AlertTriangle, tile: 'amber' },
  info: { icon: Info, tile: 'teal' },
};

/** Mount once inside the admin root */
export const ConfirmHost: React.FC = () => {
  const [req, setReq] = useState<Request | null>(null);
  const [leaving, setLeaving] = useState(false);
  const okRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    push = (r) => {
      setLeaving(false);
      setReq(r);
    };
    return () => {
      push = null;
    };
  }, []);

  useEffect(() => {
    if (!req) return;
    setTimeout(() => okRef.current?.focus(), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        finish(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  const finish = (ok: boolean) => {
    if (!req || leaving) return;
    setLeaving(true);
    const r = req;
    setTimeout(() => {
      setReq(null);
      r.resolve(ok);
    }, 160);
  };

  if (!req) return null;

  const tone = req.tone ?? 'default';
  const iconKey = req.icon ?? (tone === 'danger' ? 'trash' : tone === 'warning' ? 'warning' : 'info');
  const ic = icons[iconKey];

  return (
    <div className={`ad-confirm-wrap ${leaving ? 'is-leaving' : ''}`} role="alertdialog" aria-modal="true" aria-labelledby="ad-confirm-title" aria-describedby={req.message ? 'ad-confirm-msg' : undefined}>
      <div className="ad-confirm-overlay" onClick={() => finish(false)} />
      <div className="ad-confirm">
        <div className="flex justify-center">
          <IconTile icon={ic.icon} color={ic.tile} size={52} />
        </div>
        <h2 id="ad-confirm-title" className="text-[17px] font-extrabold tracking-[-0.01em] text-center mt-4 leading-snug">
          {req.title}
        </h2>
        {req.message && (
          <p id="ad-confirm-msg" className="text-[13.5px] ad-text-2 text-center mt-2 leading-relaxed">
            {req.message}
          </p>
        )}
        <div className={`grid gap-2.5 mt-6 ${req.alertOnly ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {!req.alertOnly && (
            <button type="button" className="ad-btn ad-btn-secondary" style={{ height: 42 }} onClick={() => finish(false)}>
              {req.cancelLabel ?? 'Cancel'}
            </button>
          )}
          <button
            ref={okRef}
            type="button"
            className="ad-btn"
            style={{
              height: 42,
              color: '#fff',
              background: tone === 'danger' ? 'var(--ad-red)' : 'var(--ad-primary)',
              boxShadow: tone === 'danger' ? '0 8px 18px rgba(200,52,47,0.3)' : '0 8px 18px rgba(143,29,44,0.28)',
            }}
            onClick={() => finish(true)}
          >
            {req.confirmLabel ?? (req.alertOnly ? 'OK' : 'Confirm')}
          </button>
        </div>
      </div>
    </div>
  );
};
