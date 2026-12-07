import React, { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff, Loader2, AlertTriangle, ServerCrash, Moon, Sun, ArrowRight } from 'lucide-react';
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

/**
 * Pastel landscape (soft dunes, misty sky, sunlit water) drawn in SVG, no image files.
 * Colours come from CSS variables so light and dark (dusk) themes reuse the same shapes.
 */
const DunesArt: React.FC = () => (
  <div className="ad-sg-sky" aria-hidden="true">
    <svg className="ad-sg-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sgSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sg-sky-1)" />
          <stop offset="0.55" stopColor="var(--sg-sky-2)" />
          <stop offset="1" stopColor="var(--sg-sky-3)" />
        </linearGradient>
        <radialGradient id="sgSun" cx="0.82" cy="0.22" r="0.55">
          <stop offset="0" stopColor="var(--sg-sun)" stopOpacity="0.95" />
          <stop offset="1" stopColor="var(--sg-sun)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sgFar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sg-far-1)" />
          <stop offset="1" stopColor="var(--sg-far-2)" />
        </linearGradient>
        <linearGradient id="sgTeal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--sg-teal-1)" />
          <stop offset="0.6" stopColor="var(--sg-teal-2)" />
          <stop offset="1" stopColor="var(--sg-teal-3)" />
        </linearGradient>
        <linearGradient id="sgLime" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="var(--sg-lime-1)" />
          <stop offset="0.55" stopColor="var(--sg-lime-2)" />
          <stop offset="1" stopColor="var(--sg-lime-3)" />
        </linearGradient>
        <linearGradient id="sgWater" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--sg-water-1)" />
          <stop offset="1" stopColor="var(--sg-water-2)" />
        </linearGradient>
        <linearGradient id="sgGlint" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="var(--sg-glint)" stopOpacity="0" />
          <stop offset="0.5" stopColor="var(--sg-glint)" stopOpacity="0.85" />
          <stop offset="1" stopColor="var(--sg-glint)" stopOpacity="0" />
        </linearGradient>
        <filter id="sgSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id="sgMist" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="18" /></filter>
      </defs>

      {/* sky + sunlight */}
      <rect width="1440" height="900" fill="url(#sgSky)" />
      <rect width="1440" height="900" fill="url(#sgSun)" />

      {/* far hills (soft, behind) */}
      <path d="M620 690 C 800 590, 960 480, 1110 458 C 1250 438, 1360 466, 1500 488 L1500 720 Z" fill="url(#sgFar)" opacity="0.8" filter="url(#sgSoft)" />
      <path d="M-60 620 C 60 552, 190 526, 300 544 C 390 559, 450 600, 520 660 L-60 700 Z" fill="url(#sgFar)" opacity="0.65" filter="url(#sgSoft)" />

      {/* main teal dune (left peak) */}
      <path d="M-100 780 C 110 690, 300 524, 468 422 C 560 366, 634 360, 716 414 C 826 484, 936 590, 1080 720 L1080 800 L-100 800 Z" fill="url(#sgTeal)" filter="url(#sgSoft)" />
      {/* sunlit lime-yellow sweep, rising from the lower left */}
      <path d="M340 800 C 500 670, 640 506, 790 470 C 932 438, 1066 556, 1224 628 C 1324 672, 1404 682, 1520 676 L1520 820 L340 820 Z" fill="url(#sgLime)" opacity="0.94" filter="url(#sgSoft)" />
      {/* light catching the crest */}
      <path d="M600 560 C 690 500, 760 472, 822 476 C 920 486, 1030 560, 1150 616" stroke="var(--sg-glint)" strokeWidth="18" fill="none" opacity="0.55" filter="url(#sgMist)" />

      {/* horizon mist */}
      <ellipse cx="720" cy="712" rx="980" ry="46" fill="var(--sg-mist)" opacity="0.85" filter="url(#sgMist)" />

      {/* water */}
      <path d="M-40 716 C 220 700, 470 734, 720 716 C 970 698, 1210 732, 1480 712 L1480 920 L-40 920 Z" fill="url(#sgWater)" filter="url(#sgSoft)" />
      <g filter="url(#sgSoft)">
        {/* wave ribbons */}
        <path d="M-40 744 C 180 722, 420 770, 690 746 C 960 722, 1190 770, 1480 742 L1480 764 C 1190 792, 960 746, 690 770 C 420 794, 180 748, -40 768 Z" fill="var(--sg-wave)" opacity="0.6" />
        <path d="M-40 798 C 200 774, 460 826, 740 800 C 1020 774, 1240 828, 1480 798 L1480 826 C 1240 856, 1020 800, 740 828 C 460 856, 200 802, -40 826 Z" fill="var(--sg-teal-3)" opacity="0.55" />
        <path d="M-40 852 C 240 828, 500 882, 780 856 C 1060 830, 1260 884, 1480 852 L1480 884 C 1260 914, 1060 858, 780 886 C 500 914, 240 858, -40 884 Z" fill="var(--sg-wave)" opacity="0.5" />
        {/* sunlit glints on the water */}
        <path d="M420 752 C 560 740, 720 762, 900 748" stroke="url(#sgGlint)" strokeWidth="8" fill="none" />
        <path d="M660 808 C 800 796, 960 820, 1150 804" stroke="url(#sgGlint)" strokeWidth="7" fill="none" opacity="0.85" />
        <path d="M240 864 C 420 850, 620 874, 840 860" stroke="url(#sgGlint)" strokeWidth="8" fill="none" opacity="0.7" />
      </g>    </svg>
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
      <DunesArt />

      <header className="ad-sg-top">
        <span aria-hidden="true" />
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
          <h1 className="ad-sg-title">Welcome back</h1>
          <p className="ad-sg-sub">Nice to see you again! Sign in to {BRAND.name}.</p>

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
              <span className="ad-sg-label">Email</span>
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
            <label className="ad-sg-field">
              <span className="ad-sg-label">Password</span>
              <span className="ad-sg-pass">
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
              <button type="button" className="ad-sg-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
              </button>
              </span>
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
            {!busy && <ArrowRight className="w-4 h-4" />}
          </button>

        </form>
      </main>

      <footer className="ad-sg-footer">
        © {new Date().getFullYear()} {BRAND.name} · Protected area · Only admins can sign in
      </footer>
    </div>
  );
};
