import React, { useEffect, useState } from 'react';

/**
 * SEO loader scene: a search bar that types "SEO", with a magnifying glass
 * gliding across it. Inside the lens the bar is re-rendered at a larger
 * scale and offset, so the letters are genuinely magnified.
 */

const STAGE_W = 320;
const STAGE_H = 200;
const BAR = { x: 0, y: 68, w: 300, h: 66 };
const R = 56; // lens outer radius
const RING = 7; // lens rim thickness
const INNER = R - RING;
const ZOOM = 1.45;

/** The search bar itself (rendered twice: normal, and magnified inside the lens) */
const Bar: React.FC = () => (
  <div className="absolute inset-0" style={{ width: STAGE_W, height: STAGE_H }}>
    <div
      className="absolute flex items-center"
      style={{
        left: BAR.x,
        top: BAR.y,
        width: BAR.w,
        height: BAR.h,
        border: '3px solid var(--ad-text)',
        borderRadius: BAR.h / 2,
        paddingLeft: 34,
      }}
    >
      <span className="flex items-center" style={{ fontSize: 42, fontWeight: 900, letterSpacing: 1, color: 'var(--ad-text)', lineHeight: 1 }}>
        {['S', 'E', 'O'].map((ch, i) => (
          <span key={ch} className="ad-seo-letter" style={{ animationDelay: `${0.15 + i * 0.22}s` }}>
            {ch}
          </span>
        ))}
        <span className="ad-seo-caret" />
      </span>
      {/* small search icon inside the bar */}
      <svg
        viewBox="0 0 32 32"
        width="30"
        height="30"
        className="absolute"
        style={{ right: 26, top: '50%', marginTop: -15 }}
        aria-hidden="true"
      >
        <circle cx="13" cy="13" r="9" fill="none" stroke="var(--ad-text)" strokeWidth="3.2" />
        <line x1="20" y1="20" x2="28" y2="28" stroke="var(--ad-text)" strokeWidth="3.6" strokeLinecap="round" />
      </svg>
    </div>
  </div>
);

export const SeoSearchArt: React.FC = () => {
  const [pos, setPos] = useState({ x: 252, y: 101 });

  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const period = 2300;
    const tick = (now: number) => {
      // Wait for the letters to type, then sweep left and back (eased sine)
      const t = Math.max(0, now - t0 - 650);
      const phase = (t % period) / period;
      const ease = (1 - Math.cos(phase * Math.PI * 2)) / 2; // 0 → 1 → 0
      const x = 252 - ease * 150;
      const y = 101 + Math.sin(phase * Math.PI * 4) * 4;
      setPos({ x, y });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Handle starts at the rim, 45° down-right
  const hx = R + R * Math.SQRT1_2;
  const hy = R + R * Math.SQRT1_2;

  return (
    <div className="relative mx-auto" style={{ width: STAGE_W, height: STAGE_H }} aria-hidden="true">
      <Bar />

      {/* Magnifying glass */}
      <div
        className="absolute"
        style={{
          left: pos.x - R,
          top: pos.y - R,
          width: R * 2,
          height: R * 2,
          filter: 'drop-shadow(0 14px 14px rgba(30, 15, 10, 0.22))',
        }}
      >
        {/* Handle */}
        <span
          className="absolute"
          style={{
            left: hx - 8,
            top: hy - 6,
            width: 16,
            height: 78,
            borderRadius: 9,
            transform: 'rotate(-45deg)',
            transformOrigin: '50% 0',
            background: 'linear-gradient(90deg, #3A2C27 0%, #15100E 55%, #2A201C 100%)',
          }}
        />
        {/* Handle collar */}
        <span
          className="absolute"
          style={{
            left: hx - 10,
            top: hy - 8,
            width: 20,
            height: 16,
            borderRadius: 5,
            transform: 'rotate(-45deg)',
            transformOrigin: '50% 0',
            background: '#241B17',
          }}
        />

        {/* Rim */}
        <span
          className="absolute inset-0"
          style={{
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #4A3A33 0%, #1B1412 60%)',
          }}
        />

        {/* Magnified view */}
        <span
          className="absolute overflow-hidden"
          style={{
            left: RING,
            top: RING,
            width: INNER * 2,
            height: INNER * 2,
            borderRadius: '50%',
            background: 'var(--ad-bg)',
          }}
        >
          <span
            className="absolute"
            style={{
              left: 0,
              top: 0,
              width: STAGE_W,
              height: STAGE_H,
              transformOrigin: '0 0',
              transform: `translate(${INNER - pos.x * ZOOM}px, ${INNER - pos.y * ZOOM}px) scale(${ZOOM})`,
            }}
          >
            <Bar />
          </span>
          {/* Glass shine */}
          <span
            className="absolute inset-0"
            style={{
              borderRadius: '50%',
              background:
                'radial-gradient(60% 45% at 30% 25%, rgba(255,255,255,0.55), rgba(255,255,255,0) 70%), radial-gradient(80% 80% at 70% 80%, rgba(255,255,255,0.14), rgba(255,255,255,0) 60%)',
              boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.25), inset 0 -6px 14px rgba(0,0,0,0.08)',
            }}
          />
        </span>
      </div>
    </div>
  );
};
