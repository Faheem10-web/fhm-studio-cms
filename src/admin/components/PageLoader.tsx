import React, { createContext, useContext, useEffect, useState } from 'react';
import { CheckCircle2, ArrowRight, type LucideIcon } from 'lucide-react';
import type { TileColor } from '../nav';
import type { IntroConfig } from '../intros';
import { SeoSearchArt } from './SeoSearchArt';

/* ── Context so a page can replay its own welcome loader (e.g. SEO "Re-run check") ── */
const IntroCtx = createContext<{ replay: () => void; active: boolean }>({ replay: () => {}, active: false });
export const IntroProvider = IntroCtx.Provider;
export const useIntro = () => useContext(IntroCtx);


/**
 * Premium welcome loader: pulsing icon, real step list, progress bar.
 * Skippable, and skipped entirely for reduced-motion users.
 */
export const PageLoader: React.FC<{
  config: IntroConfig;
  icon: LucideIcon;
  tile: TileColor;
  onDone: () => void;
}> = ({ config, icon: Icon, tile, onDone }) => {
  const [step, setStep] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const steps = config.steps;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone();
      return;
    }
    if (step < steps.length) {
      const t = setTimeout(() => setStep((s) => s + 1), 320);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setLeaving(true), 420);
    const t2 = setTimeout(onDone, 860);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [step, steps.length, onDone]);

  const skip = () => {
    setLeaving(true);
    setTimeout(onDone, 300);
  };

  // Esc skips the intro
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && skip();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const pct = Math.round((step / steps.length) * 100);

  return (
    <div className={`ad-loader ${leaving ? 'is-leaving' : ''}`} role="status" aria-live="polite">
      <div className="w-full max-w-[420px] text-center ad-enter">
        {config.art === 'seoSearch' ? (
          <SeoSearchArt />
        ) : (
          <div className="relative mx-auto" style={{ width: 96, height: 96 }}>
            <span className="ad-loader-ring" />
            <span className="ad-loader-ring" />
            <span className="ad-loader-ring" />
            <span className={`ad-tile ad-tile-${tile} ad-loader-icon absolute inset-0`} style={{ width: 96, height: 96, borderRadius: 26 }}>
              <span className="ad-loader-scan" />
              <Icon className="w-11 h-11" strokeWidth={2.2} />
            </span>
          </div>
  
        )}

        <h2 className="mt-8 text-[26px] font-extrabold tracking-[-0.03em]">{config.title}</h2>
        <p className="ad-muted text-[14.5px] mt-2">{config.subtitle}</p>

        <div className="ad-progress mt-6 mx-auto max-w-[320px]" style={{ height: 6 }}>
          <span style={{ width: `${pct}%`, transition: 'width .3s ease' }} />
        </div>

        <ul className="mt-6 space-y-2.5 text-left mx-auto max-w-[320px]">
          {steps.map((label, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <li
                key={label}
                className="flex items-center gap-3 text-[14px]"
                style={{ opacity: done || active ? 1 : 0.4, transition: 'opacity .25s ease' }}
              >
                <span className="w-5 h-5 flex items-center justify-center shrink-0">
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 ad-step-pop" style={{ color: 'var(--ad-green)' }} strokeWidth={2.4} />
                  ) : active ? (
                    <span className="ad-spinner" />
                  ) : (
                    <span className="ad-dot" style={{ color: 'var(--ad-border-strong)' }} />
                  )}
                </span>
                <span className={done ? 'font-semibold' : 'ad-text-2'}>{label}</span>
              </li>
            );
          })}
        </ul>

        <button className="ad-loader-skip mt-8" onClick={skip}>
          Skip intro
          <ArrowRight className="w-4 h-4" />
          <span className="ad-loader-kbd">Esc</span>
        </button>
      </div>
    </div>
  );
};
