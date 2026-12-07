import React from 'react';

/**
 * "SEO" mark: S and E letters, with the O drawn as a magnifying glass
 * containing a rising trend arrow. Vector, so it stays crisp at any size.
 * The arrow draws itself in when `play` is true.
 */
export const SeoBadgeArt: React.FC<{ play?: boolean; className?: string }> = ({ play = true, className }) => (
  <svg viewBox="0 0 300 160" className={className} role="img" aria-label="SEO">
    {/* S and E */}
    <text
      x="14"
      y="122"
      fontFamily="Manrope, 'Segoe UI', sans-serif"
      fontWeight="800"
      fontSize="104"
      fill="#4285F4"
    >
      S
    </text>
    <text
      x="86"
      y="122"
      fontFamily="Manrope, 'Segoe UI', sans-serif"
      fontWeight="800"
      fontSize="104"
      fill="#FBBC04"
    >
      E
    </text>

    {/* O = magnifying glass */}
    <g>
      {/* handle neck + grip */}
      <line x1="231" y1="112" x2="244" y2="125" stroke="#EA4335" strokeWidth="8" strokeLinecap="round" />
      <rect x="236" y="124" width="20" height="44" rx="5" transform="rotate(-45 246 146)" fill="#475569" />
      {/* lens ring */}
      <circle cx="202" cy="82" r="38" fill="none" stroke="#EA4335" strokeWidth="15" />
    </g>

    {/* Rising trend arrow (white underlay cuts the ring, like the reference) */}
    <g className={play ? 'ad-seo-arrow is-play' : 'ad-seo-arrow'}>
      <polyline
        points="176,108 192,78 208,86 238,34"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="14"
        strokeLinejoin="round"
        strokeLinecap="round"
        pathLength={100}
        className="ad-seo-arrow-line"
      />
      <polyline
        points="176,108 192,78 208,86 238,34"
        fill="none"
        stroke="#34A853"
        strokeWidth="7"
        strokeLinejoin="miter"
        strokeLinecap="butt"
        pathLength={100}
        className="ad-seo-arrow-line"
      />
      <polygon points="226,30 248,22 245,46" fill="#34A853" className="ad-seo-arrow-head" />
    </g>
  </svg>
);
