import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Loader2, AlertTriangle, ServerCrash, Moon, Sun, Mail, Lock, LogIn } from 'lucide-react';
import { useAuth } from '../auth';
import { useAdminTheme } from '../theme';
import { BRAND } from '../brand';

/**
 * Autofill:
 * - on your computer (npm run dev): the admin login from .env
 * - on the live site: only the VIEW-ONLY demo account (DEMO_EMAIL / DEMO_PASSWORD), if set
 */
declare const __DEV_ADMIN_EMAIL__: string;
declare const __DEV_ADMIN_PASSWORD__: string;
declare const __DEMO_EMAIL__: string;
declare const __DEMO_PASSWORD__: string;
const DEV_LOGIN = import.meta.env.DEV
  ? { email: __DEV_ADMIN_EMAIL__, password: __DEV_ADMIN_PASSWORD__, label: 'Autofill (dev)', demo: false }
  : __DEMO_EMAIL__ && __DEMO_PASSWORD__
    ? { email: __DEMO_EMAIL__, password: __DEMO_PASSWORD__, label: 'Autofill demo', demo: true }
    : null;

/** Soft clouds + faint arcs drawn in SVG (no image files needed) */
const SkyArt: React.FC = () => (
  <div className="ad-sg-sky" aria-hidden="true">
    <svg className="ad-sg-arcs" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
      <circle cx="600" cy="880" r="520" />
      <circle cx="600" cy="880" r="640" />
      <circle cx="600" cy="880" r="760" />
    </svg>
    <span className="ad-sg-cloud c1" />
    <span className="ad-sg-cloud c2" />
    <span className="ad-sg-cloud c3" />
    <span className="ad-sg-cloud c4" />
    <span className="ad-sg-cloud c5" />
  </div>
);

export const LoginPage: React.FC = () => {
  const { login, status, recheck } = useAuth();
  const { resolved, setPref } = useAdminTheme();
  const dark = resolved === 'dark';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const emailRef = useRef<HTMLInputElement>(null);
  const ready = !!email.trim() && !!password;

  useEffect(() => {
    document.title = `Sign in · ${BRAND.name}`;
    // focus email only if the user hasn't already clicked into a field
    const t = setTimeout(() => {
      const a = document.activeElement;
      if (!a || a === document.body) emailRef.current?.focus();
    }, 500);
    return () => clearTimeout(t);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ready) {
      setError('Enter your email and password.');
      setShake((n) => n + 1);
      return;
    }
    setBusy(true);
    setError(null);
    const err = await login(email.trim(), password);
    setBusy(false);
    if (err) {
      setError(err);
      setShake((n) => n + 1);
      setPassword('');
    }
  };

  return (
    <div className="ad-sg">
      <SkyArt />

      <header className="ad-sg-top">
        <div className="ad-sg-brand">
          <span className="ad-sg-brand-mark">{BRAND.mark}</span>
          <span className="ad-sg-brand-name">{BRAND.name}</span>
        </div>
        <button
          type="button"
          className="ad-sg-theme"
          onClick={() => setPref(dark ? 'light' : 'dark')}
          aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={dark ? 'Light mode' : 'Dark mode'}
        >
          {dark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
        </button>
      </header>

      <main className="ad-sg-main">
        <form key={shake} className={`ad-sg-card ${shake ? 'is-shake' : ''}`} onSubmit={submit} noValidate>
          <span className="ad-sg-icon" aria-hidden="true">
            <LogIn className="w-6 h-6" strokeWidth={2} />
          </span>
          <h1 className="ad-sg-title">Sign in to {BRAND.name}</h1>
          <p className="ad-sg-sub">Manage your pages, products, photos and SEO, all in one place.</p>

          {status === 'offline' && (
            <div className="ad-sg-alert" role="alert">
              <ServerCrash className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {import.meta.env.DEV ? (
                  <>Can’t reach the admin server. Start it with <b>npm run api</b>, then{' '}</>
                ) : (
                  <>The admin server isn’t responding. Check the server settings (environment variables), then{' '}</>
                )}
                <button type="button" className="underline font-bold" onClick={recheck}>
                  try again
                </button>
                .
              </span>
            </div>
          )}

          <div className="ad-sg-fields">
            <label className="ad-sg-field">
              <Mail className="ad-sg-field-icon" />
              <input
                ref={emailRef}
                type="email"
                name="email"
                autoComplete="username"
                placeholder="Email"
                aria-label="Email address"
                value={email}
                onChange={(e) => {
                  setError(null);
                  setEmail(e.target.value);
                }}
                aria-invalid={!!error}
              />
            </label>
            <label className="ad-sg-field">
              <Lock className="ad-sg-field-icon" />
              <input
                type={show ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="Password"
                aria-label="Password"
                value={password}
                onChange={(e) => {
                  setError(null);
                  setPassword(e.target.value);
                }}
                aria-invalid={!!error}
              />
              <button type="button" className="ad-sg-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
            </label>
          </div>

          {DEV_LOGIN && (
            <div className="ad-sg-row">
              {DEV_LOGIN.demo && <span className="ad-sg-demo-note">Demo account · view only</span>}
              <button
                type="button"
                className="ad-sg-link"
                onClick={() => {
                  if (!DEV_LOGIN.email || !DEV_LOGIN.password) {
                    setError('Autofill needs ADMIN_EMAIL and ADMIN_PASSWORD in .env (restart npm run dev after adding them).');
                    return;
                  }
                  setError(null);
                  setEmail(DEV_LOGIN.email);
                  setPassword(DEV_LOGIN.password);
                }}
              >
                {DEV_LOGIN.label}
              </button>
            </div>
          )}

          {error && (
            <div className="ad-sg-error" role="alert">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <button type="submit" className={`ad-sg-btn ${ready ? '' : 'is-idle'}`} disabled={busy || status === 'offline'}>
            {busy && <Loader2 className="w-4 h-4 animate-spin" />}
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          <div className="ad-sg-divider">
            <span>Protected area</span>
          </div>
          <p className="ad-sg-foot">
            © {new Date().getFullYear()} {BRAND.name}. Only admins can sign in.
          </p>
        </form>
      </main>
    </div>
  );
};
