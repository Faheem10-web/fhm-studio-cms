import React, { useEffect, useRef, useState } from 'react';
import { BRAND } from '../brand';

/**
 * "welcome" intro shown once right after signing in.
 * A single hand-drawn line writes "welcome" in premium white on deep black
 * (like a pen), then "to <brand>" fades up and the screen
 * lifts away. ~5s; click or any key skips. Only stroke-dashoffset,
 * opacity and transform animate, so it stays smooth.
 */
const TOTAL_MS = 5200;
const SUB = `to ${BRAND.name}`;
/** letters from here on are the brand name (shown in gold) */
const BRAND_START = SUB.length - BRAND.name.length;

/** original monoline script "welcome" (one continuous stroke, left → right) */
const WELCOME_PATH = `
M 40 190 C 70 178, 92 152, 105 125
C 100 170, 110 200, 130 200 C 150 200, 162 170, 165 140
C 166 175, 175 200, 195 200 C 215 200, 228 160, 225 125
C 224 142, 240 160, 270 160 C 300 158, 318 142, 316 126
C 314 108, 290 105, 279 121 C 264 142, 266 200, 305 200
C 330 200, 346 186, 356 168 C 376 136, 396 90, 393 62
C 391 36, 366 38, 363 66 C 359 102, 360 200, 396 200
C 412 200, 422 190, 430 176 C 444 150, 462 121, 483 123
C 496 124, 497 139, 485 139 C 470 132, 440 144, 438 170
C 436 196, 460 203, 480 200 C 496 198, 506 188, 514 176
C 520 142, 542 123, 561 125 C 586 128, 593 160, 586 181
C 579 201, 549 205, 539 190 C 529 174, 536 140, 561 128
C 577 121, 592 127, 603 134 C 611 140, 613 160, 612 200
C 615 150, 630 125, 648 125 C 668 125, 665 165, 664 200
C 667 150, 682 125, 700 125 C 720 125, 716 170, 718 188
C 720 200, 735 203, 750 196 C 776 186, 802 162, 800 138
C 798 114, 772 112, 762 132 C 752 152, 755 200, 792 200
C 828 200, 856 178, 882 152`;

export const WelcomeIntro: React.FC<{ name?: string; onLeave?: () => void; onDone: () => void }> = ({ name, onLeave, onDone }) => {
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);

  const finish = React.useCallback(() => {
    if (done.current) return;
    done.current = true;
    setLeaving(true);
    onLeave?.(); // reveal the dashboard underneath as the intro fades
    setTimeout(onDone, 820); // matches the exit transition
  }, [onDone, onLeave]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onDone();
      return;
    }
    const t = setTimeout(finish, TOTAL_MS);
    const key = () => finish();
    window.addEventListener('keydown', key);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', key);
    };
  }, [finish, onDone]);

  const who = name?.trim();

  return (
    <div
      className={`ad-welcome ${leaving ? 'is-leaving' : ''}`}
      onClick={finish}
      role="status"
      aria-label={`Welcome to ${BRAND.name}${who ? `, ${who}` : ''}`}
    >
      <div className="ad-welcome-inner" aria-hidden="true">
        <svg className="ad-welcome-word" viewBox="20 20 880 200" preserveAspectRatio="xMidYMid meet">
          <defs>
            <linearGradient id="adWelcomeGrad" gradientUnits="userSpaceOnUse" x1="40" y1="0" x2="882" y2="0">
              {/* rainbow pen: teal → lime → yellow → orange → red → pink → purple → blue → sky */}
              <stop offset="0%" stopColor="#13868F" />
              <stop offset="9%" stopColor="#5FB8A0" />
              <stop offset="17%" stopColor="#B5DC5C" />
              <stop offset="25%" stopColor="#F7D509" />
              <stop offset="36%" stopColor="#FF9A62" />
              <stop offset="47%" stopColor="#FF3B3B" />
              <stop offset="57%" stopColor="#FF3D8F" />
              <stop offset="67%" stopColor="#B33DF0" />
              <stop offset="77%" stopColor="#7A22F0" />
              <stop offset="88%" stopColor="#3F6BE8" />
              <stop offset="100%" stopColor="#8FD3FF" />
            </linearGradient>
          </defs>
          <path className="ad-welcome-line" d={WELCOME_PATH} pathLength={1} />
        </svg>
        <div className="ad-welcome-sub">
          {Array.from(SUB).map((ch, i) => (
            <span key={i} className={i >= BRAND_START ? 'is-brand' : undefined} style={{ animationDelay: `${3.3 + i * 0.035}s` }}>
              {ch === ' ' ? ' ' : ch}
            </span>
          ))}
        </div>
        {who &&<div className="ad-welcome-name">Signed in as {who}</div>}
      </div>
    </div>
  );
};
