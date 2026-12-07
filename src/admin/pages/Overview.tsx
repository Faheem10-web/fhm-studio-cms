import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  Layers,
  Tag,
  MessageSquareQuote,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Sparkles,
  Rocket,
  Crown,
  Gem,
  Zap,
  Palette,
  Camera,
  Code2,
  Megaphone,
  Trophy,
  ShieldCheck,
  Globe,
  Heart,
  type LucideIcon,
} from 'lucide-react';
import { sitePages } from '../content';
import { useMenuItems, useCategories } from '../../cms/menuData';
import { useSection } from '../../cms/store';
import type { ListItem } from '../../cms/schema';
import { collectImages } from './Collections';
import { Card, StatCard } from '../components/ui';
import { BRAND } from '../brand';
import { useSeoHealth } from './SeoManager';

type Tone = { c1: string; c2: string };

const hsl = (h: number, s: number, l: number) => `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;

/**
 * 50 premium deep tones. The first is the brand burgundy; the rest step around the
 * colour wheel by the golden angle, so consecutive slides always look clearly different.
 */
const PALETTE: Tone[] = [
  { c1: '#8F1D2C', c2: '#4E0E18' },
  ...Array.from({ length: 49 }, (_, i) => {
    const h = (350 + (i + 1) * 137.508) % 360;
    const sat = 0.5 + ((i * 7) % 5) * 0.05; // 50–70%
    return { c1: hsl(h, sat, 0.31), c2: hsl(h, Math.min(0.8, sat + 0.08), 0.14) };
  }),
];

/** Short headline lines that rotate with the background colour */
const funLine = (tick: number, live: number): string => {
  const lines = [
    `${live} items live.`,
    'Edit. Check. Publish.',
    'Your website, your way.',
    'Everything in one place.',
    'Fresh content, fast.',
    'Small edits, big impact.',
    'Ready when you are.',
    'Built different.',
    'Keep it fresh.',
    'All systems go.',
    'Your next update awaits.',
    'Looking good today.',
  ];
  return lines[tick % lines.length];
};

/** Hue of each background tone (matches PALETTE: first = burgundy, then golden-angle steps) */
const toneHue = (tick: number) => (350 + (tick % PALETTE.length) * 137.508) % 360;

/** Slides on the feature card: FHM logo first, then a different icon each time */
const SLIDES: { icon?: LucideIcon; label: string }[] = [
  { label: 'Studio' },
  { icon: Sparkles, label: 'Signature' },
  { icon: Rocket, label: 'Launch' },
  { icon: Crown, label: 'Premium' },
  { icon: Gem, label: 'Exclusive' },
  { icon: Zap, label: 'Power' },
  { icon: Palette, label: 'Creative' },
  { icon: Camera, label: 'Media' },
  { icon: Code2, label: 'Build' },
  { icon: Megaphone, label: 'Campaigns' },
  { icon: Trophy, label: 'Winner' },
  { icon: ShieldCheck, label: 'Secure' },
  { icon: Globe, label: 'Online' },
  { icon: Heart, label: 'Loved' },
];

/**
 * App-icon style brand tile, drawn as live SVG. Its colour is a brighter
 * version of the card's background tone, so every slide stands out.
 */
const BrandTile: React.FC<{ hue: number; icon?: LucideIcon; label: string; className?: string }> = ({ hue, icon: Icon, label, className }) => {
  const id = React.useId().replace(/:/g, '');
  const top = hsl(hue, 0.72, 0.56), bottom = hsl(hue + 18, 0.75, 0.24);
  return (
    <svg viewBox="0 0 240 240" className={className} role="img" aria-label={`${BRAND.name} · ${label}`}>
      <defs>
        <linearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bottom} />
        </linearGradient>
        <linearGradient id={`${id}sh`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${id}gl`} cx="0.5" cy="0.42" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x="14" y="14" width="212" height="212" rx="54" fill={`url(#${id}bg)`} />
      <rect x="14" y="14" width="212" height="212" rx="54" fill={`url(#${id}gl)`} />
      <rect x="14" y="14" width="212" height="212" rx="54" fill={`url(#${id}sh)`} />
      <rect x="25" y="25" width="190" height="190" rx="45" fill="none" stroke="#FFF4E4" strokeOpacity="0.28" strokeWidth="2" />
      {Icon ? (
        <>
          <Icon x={80} y={54} width={80} height={80} color="#FFF4E4" strokeWidth={1.7} />
          <text x="120" y="172" textAnchor="middle" fill="#FFF4E4" fontFamily="Manrope, 'Segoe UI', sans-serif" fontWeight="800" fontSize="17" letterSpacing="5">
            {label.toUpperCase()}
          </text>
        </>
      ) : (
        <>
          <text x="120" y="134" textAnchor="middle" fill="#FFF4E4" fontFamily="'Arial Black', 'Segoe UI Black', Manrope, sans-serif" fontWeight="900" fontSize="66" letterSpacing="-2">
            {BRAND.mark}
          </text>
          <text x="120" y="178" textAnchor="middle" fill="#FFF4E4" fillOpacity="0.85" fontFamily="Manrope, 'Segoe UI', sans-serif" fontWeight="700" fontSize="15" letterSpacing="6">
            {BRAND.second.toUpperCase()}
          </text>
        </>
      )}
      <rect x="100" y="186" width="40" height="5" rx="2.5" fill="#F2B33D" />
    </svg>
  );
};

/** Brand tile floating on the feature card; drives the colour + headline changes */
const LogoShowcase: React.FC<{ onTone?: (t: Tone) => void; onSlide?: (tick: number) => void }> = ({ onTone, onSlide }) => {
  const [tick, setTick] = React.useState(0);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setTick((n) => n + 1), 3600);
    return () => clearInterval(t);
  }, []);

  // Background colour changes with each tick (first tone = burgundy)
  React.useLayoutEffect(() => {
    onTone?.(PALETTE[tick % PALETTE.length]);
    onSlide?.(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tick]);

  const slide = SLIDES[tick % SLIDES.length];
  const prev = tick > 0 ? SLIDES[(tick - 1) % SLIDES.length] : null;

  return (
    <div className="ad-fb-stage hidden sm:block" aria-hidden="true">
      <div className="ad-fb-float">
        {prev && <BrandTile key={tick - 1} hue={toneHue(tick - 1)} icon={prev.icon} label={prev.label} className="ad-fb-img is-out" />}
        <BrandTile key={tick} hue={toneHue(tick)} icon={slide.icon} label={slide.label} className="ad-fb-img ad-fb-enter" />
      </div>
      <div className="ad-fb-caption">
        <span key={tick} className="ad-fb-name">
          {BRAND.name}
          {slide.icon ? ` · ${slide.label}` : ''}
        </span>
      </div>
    </div>
  );
};

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

export const Overview: React.FC = () => {
  const navigate = useNavigate();
  const seo = useSeoHealth();
  const [tone, setTone] = React.useState<Tone | null>(null);
  const [slide, setSlide] = React.useState<{ tick: number }>({ tick: 0 });
  const onSlide = React.useCallback((tick: number) => setSlide({ tick }), []);
  const menuItems = useMenuItems();
  const realCategories = useCategories().filter((c) => c.id !== 'all');
  const campaigns = (useSection('offers.campaigns').campaigns as ListItem[]) ?? [];
  const faqs = (useSection('home.faq').faqs as ListItem[]) ?? [];
  const testimonials = (useSection('home.testimonials').reviews as ListItem[]) ?? [];
  const imageCount = collectImages(menuItems.map((m) => ({ src: m.image, where: m.name }))).length;

  const available = menuItems.filter((m) => m.available).length;
  const activeOffers = campaigns.length;

  // Real content checks — computed live from the current site data.
  // Each "Fix" opens exactly what is missing.
  const noImage = menuItems.filter((m) => !m.image);
  const noCalories = menuItems.filter((m) => !m.calories);
  const noCatDesc = realCategories.filter((c) => !c.description);
  const checks: { label: string; ok: number; total: number; fix: string; missing: string[] }[] = [
    {
      label: 'Product images',
      ok: menuItems.length - noImage.length,
      total: menuItems.length,
      fix: '/admin/menu?need=image',
      missing: noImage.map((m) => m.name),
    },
    {
      label: 'Calories listed',
      ok: menuItems.length - noCalories.length,
      total: menuItems.length,
      fix: '/admin/menu?need=calories',
      missing: noCalories.map((m) => m.name),
    },
    {
      label: 'Category descriptions',
      ok: realCategories.length - noCatDesc.length,
      total: realCategories.length,
      fix: '/admin/menu?cats=1',
      missing: noCatDesc.map((c) => c.name),
    },
    {
      label: 'Own page SEO titles',
      ok: seo.ownTitles,
      total: sitePages.length,
      fix: `/admin/seo?page=${seo.missingTitles[0]?.id ?? 'home'}`,
      missing: seo.missingTitles.map((p) => p.name),
    },
  ];
  const passed = checks.reduce((s, c) => s + c.ok, 0);
  const totalChecks = checks.reduce((s, c) => s + c.total, 0);
  const healthPct = totalChecks ? Math.round((passed / totalChecks) * 100) : 0;

  return (
    <div className="ad-overview ad-enter">
      {/* ── Row 1: Feature card + Health ── */}
      <div className="ad-overview-top grid grid-cols-1 xl:grid-cols-12 gap-4">
        <section
          className="ad-feature ad-fb-tinted xl:col-span-8 relative overflow-hidden p-6 sm:p-7 min-h-[280px] xl:flex xl:flex-col"
          style={tone ? ({ '--fb-c1': tone.c1, '--fb-c2': tone.c2 } as React.CSSProperties) : undefined}
        >
          {/* Soft glow behind the logo */}
          <div
            className="absolute pointer-events-none hidden sm:block"
            style={{
              right: -40,
              top: '50%',
              width: 420,
              height: 420,
              transform: 'translateY(-50%)',
              borderRadius: 9999,
              background: 'radial-gradient(closest-side, rgba(255,214,140,0.22), rgba(255,214,140,0) 70%)',
            }}
          />
          <LogoShowcase onTone={setTone} onSlide={onSlide} />

          <div className="ad-hero-body relative max-w-[440px]">
            <span
              className="inline-flex items-center gap-2 h-7 px-3 r-full text-[12px] font-bold"
              style={{ background: 'rgba(255,248,238,0.14)', color: '#FFF1DC' }}
            >
              <span className="ad-dot" style={{ background: '#7BE0A0' }} />
              Live
            </span>
            <h2 className="mt-4 text-[32px] sm:text-[42px] font-extrabold tracking-[-0.035em] leading-[1.02]">
              {greeting()}.
              <br />
              {(() => {
                const line = funLine(slide.tick, available);
                return (
                  <span key={slide.tick} className="ad-fun-line" style={{ color: '#FFD9A0', fontSize: line.length > 24 ? '0.66em' : line.length > 20 ? '0.76em' : line.length > 16 ? '0.88em' : '1em' }} aria-live="polite" aria-label={line}>
                    {Array.from(line).map((ch, i) => (
                      <span key={i} className="ad-fun-char" style={{ animationDelay: `${0.15 + i * 0.025}s` }} aria-hidden="true">
                        {ch === ' ' ? '\u00A0' : ch}
                      </span>
                    ))}
                  </span>
                );
              })()}
            </h2>

            <div className="ad-hero-stats mt-6 grid grid-cols-3 gap-3 max-w-[400px]">
              {[
                { v: menuItems.length, l: 'Menu items' },
                { v: realCategories.length, l: 'Categories' },
                { v: imageCount, l: 'Images' },
              ].map((s) => (
                <div key={s.l} className="r-lg px-3.5 py-3" style={{ background: 'rgba(0,0,0,0.18)' }}>
                  <div className="ad-num text-[26px] leading-none">{s.v}</div>
                  <div className="text-[11.5px] font-semibold mt-1.5" style={{ color: 'rgba(255,241,220,0.7)' }}>
                    {s.l}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                onClick={() => navigate('/admin/menu')}
                className="ad-btn"
                style={{ background: '#F2B33D', color: '#2A1608' }}
              >
                Manage menu
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="ad-btn"
                style={{ background: 'rgba(255,248,238,0.12)', color: '#FFF4E4', borderColor: 'rgba(255,248,238,0.2)' }}
              >
                View website
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </section>

        {/* Content health */}
        <Card padded={false} className="ad-health xl:col-span-4 flex flex-col p-5 sm:p-[22px]">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[15px] font-bold tracking-tight">Content health</h3>
            <span className="ad-badge ad-badge-neutral tabular-nums">
              {passed}/{totalChecks} passed
            </span>
          </div>

          {/* Ring */}
          <div className="ad-health-ring flex items-center gap-6 mt-4">
            <div className="ad-ring-box relative shrink-0">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" style={{ overflow: 'visible' }} aria-hidden="true">
                <defs>
                  <linearGradient id="ad-health-grad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#B4F06A" />
                    <stop offset="55%" stopColor="#34C759" />
                    <stop offset="100%" stopColor="#1A8A3A" />
                  </linearGradient>
                  {/* soft glow with a large filter area, so it is never cut into a square */}
                  <filter id="ad-health-glow" x="-40%" y="-40%" width="180%" height="180%" filterUnits="objectBoundingBox">
                    <feGaussianBlur stdDeviation="3.5" />
                  </filter>
                </defs>
                <circle cx="60" cy="60" r="50" fill="none" stroke="var(--health-track)" strokeWidth="12" />
                <circle cx="60" cy="60" r="50" fill="none" stroke="url(#ad-health-grad)" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${(healthPct / 100) * 314.16} 314.16`} filter="url(#ad-health-glow)" opacity="0.45" />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="url(#ad-health-grad)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${(healthPct / 100) * 314.16} 314.16`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="ad-num text-[26px] leading-none">
                  {healthPct}
                  <span className="text-[16px] align-top ml-0.5">%</span>
                </span>
              </div>
            </div>
            {/* each stat on one row: number + label side by side */}
            <div className="min-w-0 space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="ad-num text-[22px] leading-none" style={{ color: 'var(--health-ok)' }}>
                  {checks.filter((c) => c.ok === c.total).length}
                </span>
                <span className="text-[13px] ad-muted font-semibold whitespace-nowrap">Complete</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="ad-num text-[22px] leading-none" style={{ color: 'var(--health-bad)' }}>
                  {checks.filter((c) => c.ok !== c.total).length}
                </span>
                <span className="text-[13px] ad-muted font-semibold whitespace-nowrap">Needs attention</span>
              </div>
            </div>
          </div>

          {/* Checks */}
          <ul className="ad-health-list mt-4 flex flex-col divide-y" style={{ borderColor: 'var(--ad-border)' }}>
            {checks.map((c) => {
              const done = c.ok === c.total;
              const pct = c.total ? (c.ok / c.total) * 100 : 0;
              return (
                <li key={c.label} className="py-2 first:pt-0 last:pb-0" style={{ borderColor: 'var(--ad-border)' }}>
                  <div className="flex items-center justify-between gap-3 text-[13px]">
                    <span className="flex items-center gap-2 font-semibold min-w-0">
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--health-ok)' }} strokeWidth={2.4} />
                      ) : (
                        <AlertTriangle className="w-4 h-4 shrink-0" style={{ color: 'var(--health-bad)' }} strokeWidth={2.4} />
                      )}
                      <span className="truncate">{c.label}</span>
                    </span>
                    {done ? (
                      <span className="text-[12px] font-bold tabular-nums ad-muted">
                        {c.ok}/{c.total}
                      </span>
                    ) : (
                      <button
                        onClick={() => navigate(c.fix)}
                        className="ad-fix-btn"
                        title={`Missing: ${c.missing.join(', ')}`}
                      >
                        Fix · {c.ok}/{c.total}
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="ad-progress ad-health-progress mt-2" style={{ height: 6 }}>
                    <span style={{ width: `${Math.max(pct, 2)}%`, background: done ? 'var(--health-ok-bar)' : 'var(--health-bad-bar)' }} />
                  </div>
                  {!done && c.missing.length > 0 && (
                    <div className="text-[11.5px] ad-muted mt-1.5 truncate" title={c.missing.join(', ')}>
                      Missing: {c.missing.slice(0, 3).join(', ')}
                      {c.missing.length > 3 ? ` +${c.missing.length - 3} more` : ''}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      {/* ── Row 2: Stat cards ── */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          label="Menu items"
          value={menuItems.length}
          icon={UtensilsCrossed}
          tile="black"
          foot={`${available} available · ${menuItems.length - available} hidden`}
          onClick={() => navigate('/admin/menu')}
        />
        <StatCard
          label="Categories"
          value={realCategories.length}
          icon={Layers}
          tile="midnight"
          foot="Shown as menu tabs"
          onClick={() => navigate('/admin/menu')}
        />
        <StatCard
          label="Active offers"
          value={activeOffers}
          icon={Tag}
          tile="violet"
          foot={`${campaigns.length} campaigns in total`}
          onClick={() => navigate('/admin/offers')}
        />
        <StatCard
          label="Reviews & FAQs"
          value={testimonials.length + faqs.length}
          icon={MessageSquareQuote}
          tile="gold"
          foot={`${testimonials.length} reviews · ${faqs.length} FAQs`}
          onClick={() => navigate('/admin/testimonials')}
        />
        {/* SEO score card */}
        <button
          type="button"
          onClick={() => navigate('/admin/seo')}
          className="ad-stat ad-stat-green ad-seo-stat p-5 sm:p-6 text-left w-full min-h-[180px] sm:min-h-[196px] flex flex-col cursor-pointer col-span-2 md:col-span-1"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="ad-stat-label text-[15px] font-bold pt-1 flex items-center gap-2">
              SEO score
              <span className="ad-seo-live" aria-hidden="true" />
            </span>
            <span className="ad-seo-ring" aria-hidden="true">
              <svg viewBox="0 0 44 44" width="44" height="44" className="-rotate-90">
                <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="5" />
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={`${(seo.setupScore / 100) * 113.1} 113.1`}
                  className="ad-seo-ring-arc"
                />
              </svg>
            </span>
          </div>
          <div className="mt-auto">
            <div className="flex items-baseline gap-1.5">
              <span className="ad-num text-[38px] sm:text-[42px] leading-none">{seo.setupScore}</span>
              <span className="text-[14px] font-bold" style={{ color: 'rgba(255,255,255,0.8)' }}>/ 100</span>
            </div>
            <div className="ad-stat-foot text-[13.5px] font-semibold mt-3 truncate">
              {seo.topFixes[0] ? `Next: ${seo.topFixes[0].label}` : seo.v.label}
            </div>
          </div>
        </button>
      </div>

    </div>
  );
};
