import React, { useEffect, useState } from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

/**
 * Small notification pill for the admin ("Saved · live on the website").
 * Usage: showToast('Saved', 'Live on the website');
 * With an action (e.g. Undo): showToast('Removed', '3 images', 'ok', { label: 'Undo', onClick })
 */

export interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastItem {
  id: number;
  title: string;
  detail?: string;
  tone: 'ok' | 'error';
  action?: ToastAction;
}

let push: ((t: ToastItem) => void) | null = null;
let seq = 0;

export const showToast = (title: string, detail?: string, tone: 'ok' | 'error' = 'ok', action?: ToastAction) => {
  push?.({ id: ++seq, title, detail, tone, action });
};

export const ToastHost: React.FC = () => {
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    push = (t) => {
      setLeaving(false);
      setPaused(false);
      setToast(t);
    };
    return () => {
      push = null;
    };
  }, []);

  useEffect(() => {
    if (!toast || paused) return;
    // toasts with an action (Undo) stay longer so there is time to click
    const stay = toast.action ? 6500 : 2600;
    const a = setTimeout(() => setLeaving(true), stay);
    const b = setTimeout(() => setToast(null), stay + 300);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [toast, paused]);

  if (!toast) return null;
  const ok = toast.tone === 'ok';
  return (
    <div
      className={`ad-toast ${leaving ? 'is-leaving' : ''}`}
      role="status"
      aria-live="polite"
      onMouseEnter={() => toast.action && setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="ad-toast-icon" style={{ background: ok ? 'var(--ad-green)' : 'var(--ad-red)' }}>
        {ok ? <CheckCircle2 className="w-4 h-4" strokeWidth={2.6} /> : <AlertTriangle className="w-4 h-4" strokeWidth={2.6} />}
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-bold leading-tight truncate">{toast.title}</span>
        {toast.detail && <span className="block text-[12.5px] ad-muted leading-tight mt-0.5 truncate">{toast.detail}</span>}
      </span>
      {toast.action && (
        <button
          type="button"
          className="ad-toast-action"
          onClick={() => {
            const id = toast.id;
            toast.action?.onClick();
            // close this toast, but keep any new one the action just showed
            setToast((cur) => (cur && cur.id === id ? null : cur));
          }}
        >
          {toast.action.label}
        </button>
      )}
    </div>
  );
};
