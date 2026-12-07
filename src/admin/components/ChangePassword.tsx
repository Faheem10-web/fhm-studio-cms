import React, { useEffect, useRef, useState } from 'react';
import { KeyRound, Eye, EyeOff, Loader2, AlertTriangle, Check, X } from 'lucide-react';
import { AdminPortal } from './AdminPortal';
import { useAuth } from '../auth';
import { showToast } from './Toast';

/** Password strength: 0–4 with a friendly label */
const strength = (p: string) => {
  let s = 0;
  if (p.length >= 10) s++;
  if (p.length >= 14) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
  return { score: s, label: ['Too short', 'Weak', 'Okay', 'Strong', 'Very strong'][s] };
};

const PwField: React.FC<{ label: string; value: string; onChange: (v: string) => void; autoComplete: string; inputRef?: React.Ref<HTMLInputElement> }> = ({
  label,
  value,
  onChange,
  autoComplete,
  inputRef,
}) => {
  const [show, setShow] = useState(false);
  return (
    <label className="block">
      <span className="ad-label">{label}</span>
      <span className="ad-login-field" style={{ height: 46 }}>
        <input ref={inputRef} type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} autoComplete={autoComplete} />
        <button type="button" className="ad-login-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </span>
    </label>
  );
};

export const ChangePasswordDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { changePassword } = useAuth();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const st = strength(next);
  const rules = [
    { ok: next.length >= 10, text: 'At least 10 characters' },
    { ok: /[A-Za-z]/.test(next) && /\d/.test(next), text: 'Letters and at least one number' },
    { ok: !!next && next === confirm, text: 'Both new passwords match' },
  ];

  useEffect(() => {
    firstRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return setError('Enter your current password.');
    if (!rules.every((r) => r.ok)) return setError('Please meet all the password rules.');
    setBusy(true);
    setError(null);
    const err = await changePassword(current, next);
    setBusy(false);
    if (err) return setError(err);
    showToast('Password changed', 'Other signed-in devices have been signed out');
    onClose();
  };

  return (
    <AdminPortal>
      <div className="ad-confirm-wrap" role="dialog" aria-modal="true" aria-label="Change password">
        <div className="ad-confirm-overlay" onClick={onClose} />
        <form className="ad-confirm" style={{ width: 'min(420px, 100%)', textAlign: 'left' }} onSubmit={submit} noValidate>
          <div className="flex items-start gap-3">
            <span className="ad-login-lock" style={{ width: 44, height: 44 }}>
              <KeyRound className="w-5 h-5" />
            </span>
            <div className="flex-1">
              <h2 className="text-[18px] font-extrabold tracking-[-0.01em]">Change password</h2>
              <p className="text-[13px] ad-muted mt-0.5">You’ll stay signed in on this device.</p>
            </div>
            <button type="button" className="ad-icon-btn" onClick={onClose} aria-label="Close">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4 mt-5">
            <PwField label="Current password" value={current} onChange={(v) => { setError(null); setCurrent(v); }} autoComplete="current-password" inputRef={firstRef} />
            <div>
              <PwField label="New password" value={next} onChange={(v) => { setError(null); setNext(v); }} autoComplete="new-password" />
              {next && (
                <div className="flex items-center gap-3 mt-2">
                  <span className="flex gap-1 flex-1">
                    {[0, 1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 flex-1 r-full"
                        style={{ background: i < st.score ? ['var(--ad-red)', 'var(--ad-yellow)', 'var(--ad-yellow)', 'var(--ad-green)', 'var(--ad-green)'][st.score] : 'var(--ad-surface-3)' }}
                      />
                    ))}
                  </span>
                  <span className="text-[12px] font-bold ad-muted">{st.label}</span>
                </div>
              )}
            </div>
            <PwField label="Confirm new password" value={confirm} onChange={(v) => { setError(null); setConfirm(v); }} autoComplete="new-password" />
          </div>

          <ul className="mt-4 space-y-1.5">
            {rules.map((r) => (
              <li key={r.text} className="flex items-center gap-2 text-[12.5px] font-semibold" style={{ color: r.ok ? 'var(--ad-green)' : 'var(--ad-muted)' }}>
                {r.ok ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : <span className="ad-dot" style={{ width: 6, height: 6, margin: '0 4px' }} />}
                {r.text}
              </li>
            ))}
          </ul>

          {error && (
            <div className="ad-login-error mt-4" role="alert">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5 mt-6">
            <button type="button" className="ad-btn ad-btn-secondary" style={{ height: 42 }} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="ad-btn ad-btn-primary" style={{ height: 42 }} disabled={busy}>
              {busy && <Loader2 className="w-4 h-4 animate-spin" />}
              {busy ? 'Saving…' : 'Change password'}
            </button>
          </div>
        </form>
      </div>
    </AdminPortal>
  );
};
