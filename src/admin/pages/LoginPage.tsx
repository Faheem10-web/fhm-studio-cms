import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Loader2, AlertTriangle, ServerCrash, Send, LayoutGrid, Search, ImageUp, Moon, Sun, ArrowRight } from 'lucide-react';
import { useAuth } from '../auth';
import { useAdminTheme } from '../theme';
import { BRAND } from '../brand';

/** Tips that rotate on the brand card */
const SLIDES = [
  { icon: Send, title: 'Save, then publish.', text: 'One click to the live website.' },
  { icon: LayoutGrid, title: 'Every page in one place.', text: 'Products, offers, photos and more.' },
  { icon: Search, title: 'Get found on Google.', text: 'SEO checked on every page.' },
  { icon: ImageUp, title: 'Photos in the cloud.', text: 'Any size, optimised automatically.' },
];
const STEP_MS = 4600;

/** Dev-only autofill (values come from .env via vite.config.ts; empty in production) */
declare const __DEV_ADMIN_EMAIL__: string;
declare const __DEV_ADMIN_PASSWORD__: string;
const DEV_LOGIN = import.meta.env.DEV ? { email: __DEV_ADMIN_EMAIL__, password: __DEV_ADMIN_PASSWORD__ } : null;

/** Glossy 3D app icon with the FHM mark */
const GlossyIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="lgIconBg" x1="0.15" y1="0" x2="0.85" y2="1">
        <stop offset="0" stopColor="#7DB8FF" />
        <stop offset="0.45" stopColor="#2F7BF5" />
        <stop offset="1" stopColor="#0B44C2" />
      </linearGradient>
      <linearGradient id="lgIconEdge" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#CFE5FF" />
        <stop offset="1" stopColor="#0A3AA6" />
      </linearGradient>
      <radialGradient id="lgIconHi" cx="0.35" cy="0.2" r="0.55">
        <stop offset="0" stopColor="#fff" stopOpacity="0.75" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lgGlyph" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="1" stopColor="#DCE9FF" />
      </linearGradient>
      <filter id="lgIconShadow" x="-30%" y="-30%" width="160%" height="170%">
        <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#0B3FB0" floodOpacity="0.35" />
      </filter>
      <filter id="lgGlyphShadow" x="-20%" y="-20%" width="140%" height="160%">
        <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#0A2E86" floodOpacity="0.45" />
      </filter>
    </defs>
    <g filter="url(#lgIconShadow)">
      <rect x="22" y="22" width="156" height="156" rx="42" fill="url(#lgIconEdge)" />
      <rect x="26" y="25" width="148" height="149" rx="39" fill="url(#lgIconBg)" />
    </g>
    <rect x="26" y="25" width="148" height="149" rx="39" fill="url(#lgIconHi)" />
    <text
      x="100"
      y="118"
      textAnchor="middle"
      fill="url(#lgGlyph)"
      filter="url(#lgGlyphShadow)"
      fontFamily="'Arial Black', 'Segoe UI Black', Manrope, sans-serif"
      fontWeight="900"
      fontSize="50"
      letterSpacing="-2"
    >
      {BRAND.mark}
    </text>
  </svg>
);

/** Blue brand card with rotating tips */
const BrandCard: React.FC = () => {
  const [step, setStep] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const restart = React.useCallback(() => {
    clearInterval(timer.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer.current = setInterval(() => setStep((cur) => cur + 1), STEP_MS);
  }, []);

  useEffect(() => {
    restart();
    return () => clearInterval(timer.current);
  }, [restart]);

  const idx = step % SLIDES.length;
  const slide = SLIDES[idx];

  return (
    <aside className="ad-lg-brand" aria-label={`About ${BRAND.name}`}>
      <div className="ad-lg-logo">
        <span className="ad-lg-logo-mark">{BRAND.mark}</span>
        <span className="ad-lg-logo-name">{BRAND.second}</span>
      </div>

      <div className="ad-lg-brand-bottom">
        <p key={step} className="ad-lg-tagline" aria-live="polite">
          <span>{slide.title}</span>
          <span className="is-soft">{slide.text}</span>
        </p>
        <div className="ad-lg-brand-row">
          <span className="ad-lg-script is-light">Welcome back!</span>
          <div className="ad-lg-tips" role="tablist" aria-label="Tips">
            {SLIDES.map((s, i) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.title}
                  type="button"
                  role="tab"
                  aria-selected={i === idx}
                  aria-label={s.title}
                  className={i === idx ? 'is-active' : ''}
                  onClick={() => {
                    setStep(i);
                    restart();
                  }}
                >
                  <Icon className="w-[15px] h-[15px]" strokeWidth={2.2} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};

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
    <div className="ad-lg">
      <button
        type="button"
        className="ad-lg-theme"
        onClick={() => setPref(dark ? 'light' : 'dark')}
        aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        title={dark ? 'Light mode' : 'Dark mode'}
      >
        {dark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
      </button>

      <div className="ad-lg-wrap">
        <div className="ad-lg-grid">
          <BrandCard />

          <section className="ad-lg-panel">
            <div className="ad-lg-icon-wrap" aria-hidden="true">
              <GlossyIcon className="ad-lg-icon" />
              <span className="ad-lg-note">
                <svg viewBox="0 0 40 24" className="ad-lg-note-arrow">
                  <path d="M38 4 C 28 2, 14 6, 6 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <path d="M3 12 L 6 19 L 13 17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Let’s build!
              </span>
            </div>

            <form key={shake} className={`ad-lg-form ${shake ? 'is-shake' : ''}`} onSubmit={submit} noValidate>
              <span className="ad-lg-script">Admin dashboard</span>
              <h1 className="ad-lg-h1">
                Sign in to <span>{BRAND.name}.</span>
              </h1>
              <p className="ad-lg-sub">Manage your pages, products, photos and SEO.</p>

              {status === 'offline' && (
                <div className="ad-lg-alert" role="alert">
                  <ServerCrash className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Can’t reach the admin server. Start it with <b>npm run api</b>, then{' '}
                    <button type="button" className="underline font-bold" onClick={recheck}>
                      try again
                    </button>
                    .
                  </span>
                </div>
              )}

              <div className="ad-lg-fields">
                <label className="ad-lg-field">
                  <span>Email address</span>
                  <input
                    ref={emailRef}
                    type="email"
                    name="email"
                    autoComplete="username"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setError(null);
                      setEmail(e.target.value);
                    }}
                    aria-invalid={!!error}
                  />
                </label>
                <label className="ad-lg-field">
                  <span>Password</span>
                  <div className="ad-lg-pass">
                    <input
                      type={show ? 'text' : 'password'}
                      name="password"
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => {
                        setError(null);
                        setPassword(e.target.value);
                      }}
                      aria-invalid={!!error}
                    />
                    <button type="button" className="ad-lg-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
                      {show ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                    </button>
                  </div>
                </label>
              </div>

              {error && (
                <div className="ad-lg-error" role="alert">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {error}
                </div>
              )}

              <div className="ad-lg-actions">
                {DEV_LOGIN ? (
                  <button
                    type="button"
                    className="ad-lg-link"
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
                    Autofill (dev)
                  </button>
                ) : (
                  <span />
                )}
                <button type="submit" className={`ad-lg-btn ${ready ? '' : 'is-idle'}`} disabled={busy || status === 'offline'}>
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  {busy ? 'Signing in…' : 'Sign in'}
                  {!busy && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </form>

            <p className="ad-lg-foot">
              © {new Date().getFullYear()} {BRAND.name}. Protected area.
            </p>
          </section>
        </div>

        <div className="ad-lg-wordmark" aria-hidden="true">
          {BRAND.name}
        </div>
      </div>
    </div>
  );
};
