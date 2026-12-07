import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  Type,
  AlignLeft,
  Share2,
  Store,
  Network,
  Bot,
  Link2,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';
import { menuItems } from '../content';
import { useAllPageSeo, SEO_PAGES, DEFAULT_TITLE, DEFAULT_DESCRIPTION } from '../../cms/seo';
import { PageHeader, Card, IconTile } from '../components/ui';
import type { TileColor } from '../nav';
import { SeoPageEditor } from './SeoPageEditor';
import { useIntro } from '../components/PageLoader';
import { SeoBadgeArt } from '../components/SeoBadgeArt';
import { confirmDialog } from '../components/ConfirmDialog';
import { scrollToTopNow } from '../../lib/smoothScroll';

/* ───────────────── Data: real findings from index.html and /public ───────────────── */

type Status = 'ok' | 'warn' | 'missing';
type Impact = 'High' | 'Medium' | 'Low';

interface TechCheck {
  id: string;
  label: string;
  status: Status;
  /** Plain-language one-liner (no file names or jargon) */
  note: string;
  why: string;
  impact: Impact;
  scanText: string;
  icon: LucideIcon;
  tile: TileColor;
}

const baseChecks: TechCheck[] = [
  {
    id: 'titles',
    label: 'Page titles',
    status: 'warn',
    note: 'Every page uses the same title',
    why: 'The title is the blue headline people click on Google. When every page has the same title, Google can’t tell your Menu from your Contact page, and fewer people click. Fix it in Page SEO above.',
    impact: 'High',
    scanText: 'Reading page titles',
    icon: Type,
    tile: 'burgundy',
  },
  {
    id: 'descriptions',
    label: 'Page descriptions',
    status: 'warn',
    note: 'Every page uses the same description',
    why: 'The description is the grey text under the title on Google. A clear, page-specific line makes people more likely to visit. Fix it in Page SEO above.',
    impact: 'High',
    scanText: 'Checking descriptions',
    icon: AlignLeft,
    tile: 'wine',
  },
  {
    id: 'social',
    label: 'Share previews',
    status: 'missing',
    note: 'Shared links show no photo',
    why: 'When someone shares your link on WhatsApp or Instagram, this controls the photo, title and text they see. A tasty burger photo gets far more taps.',
    impact: 'High',
    scanText: 'Looking for share previews',
    icon: Share2,
    tile: 'rose',
  },
  {
    id: 'schema',
    label: 'Restaurant info for Google',
    status: 'missing',
    note: 'Google doesn’t know what kind of business this is',
    why: 'Structured data tells Google your name, address, hours and menu in a format it understands, which can unlock richer search results.',
    impact: 'Medium',
    scanText: 'Scanning structured data',
    icon: Store,
    tile: 'orange',
  },
  {
    id: 'sitemap',
    label: 'Sitemap',
    status: 'missing',
    note: 'No page list for Google yet',
    why: 'A sitemap is a list of all your pages for Google. It helps new pages and menu items get found faster.',
    impact: 'Medium',
    scanText: 'Looking for a sitemap',
    icon: Network,
    tile: 'teal',
  },
  {
    id: 'robots',
    label: 'Search engine rules',
    status: 'missing',
    note: 'No instructions for search engines yet',
    why: 'A small robots.txt file tells search engines what they may visit and where your sitemap is. Without it they have to guess.',
    impact: 'Medium',
    scanText: 'Checking robots.txt',
    icon: Bot,
    tile: 'graphite',
  },
  {
    id: 'canonical',
    label: 'Original page links',
    status: 'missing',
    note: 'Main address of each page isn’t marked',
    why: 'Canonical links tell Google which address is the “real” one for a page, so the same page isn’t counted twice.',
    impact: 'Low',
    scanText: 'Checking canonical links',
    icon: Link2,
    tile: 'cocoa',
  },
  {
    id: 'viewport',
    label: 'Mobile friendly',
    status: 'ok',
    note: 'Looks right on phones',
    why: 'Most visitors are on phones. The site scales properly and colours the browser bar in your brand colour.',
    impact: 'Low',
    scanText: 'Checking mobile setup',
    icon: Smartphone,
    tile: 'green',
  },
];

const statusWeight: Record<Status, number> = { ok: 1, warn: 0.5, missing: 0 };
const impactOrder: Record<Impact, number> = { High: 0, Medium: 1, Low: 2 };

/** Apply saved page settings to the checks that depend on them */
const liveChecks = (
  ownTitles: number,
  ownDescs: number,
  total: number,
  extra: { canonicalAll: boolean; schemaPages: number; restaurant: boolean },
): TechCheck[] =>
  baseChecks.map((t) => {
    if (t.id === 'titles') {
      return ownTitles === total
        ? { ...t, status: 'ok' as Status, note: 'Every page has its own title' }
        : { ...t, note: ownTitles ? `${ownTitles} of ${total} pages have their own title` : t.note };
    }
    if (t.id === 'descriptions') {
      return ownDescs === total
        ? { ...t, status: 'ok' as Status, note: 'Every page has its own description' }
        : { ...t, note: ownDescs ? `${ownDescs} of ${total} pages have their own description` : t.note };
    }
    if (t.id === 'canonical' && extra.canonicalAll) {
      return { ...t, status: 'ok' as Status, note: 'Every page marks its main address' };
    }
    if (t.id === 'schema' && extra.schemaPages > 0) {
      return extra.restaurant
        ? { ...t, status: 'ok' as Status, note: 'Restaurant info is on the site' }
        : { ...t, status: 'warn' as Status, note: 'Add Restaurant data on Home or Contact' };
    }
    if (t.id === 'social') {
      return { ...t, status: 'warn' as Status, note: 'Share text is set; share photos need online image storage' };
    }
    return t;
  });

const verdict = (score: number) =>
  score >= 80
    ? { label: 'Excellent', tone: 'green' as const }
    : score >= 50
      ? { label: 'Good start', tone: 'yellow' as const }
      : { label: 'Needs attention', tone: 'red' as const };

/* ───────────────── Main page ───────────────── */

/** Live SEO health (shared by the SEO Manager and the Overview card) */
export const useSeoHealth = () => {
  const seo = useAllPageSeo();
  const ownTitles = SEO_PAGES.filter((p) => seo[p.id].title.trim() && seo[p.id].title !== DEFAULT_TITLE).length;
  const ownDescs = SEO_PAGES.filter((p) => seo[p.id].description.trim() && seo[p.id].description !== DEFAULT_DESCRIPTION).length;
  const technical = liveChecks(ownTitles, ownDescs, SEO_PAGES.length, {
    canonicalAll: SEO_PAGES.every((p) => seo[p.id].canonicalAuto || seo[p.id].canonical.trim()),
    schemaPages: SEO_PAGES.filter((p) => seo[p.id].schema !== 'none').length,
    restaurant: SEO_PAGES.some((p) => seo[p.id].schema === 'Restaurant'),
  });
  const setupScore = Math.round((technical.reduce((sum, t) => sum + statusWeight[t.status], 0) / technical.length) * 100);
  const okCount = technical.filter((t) => t.status === 'ok').length;
  const topFixes = technical
    .filter((t) => t.status !== 'ok')
    .sort((a, b) => impactOrder[a.impact] - impactOrder[b.impact])
    .slice(0, 3);
  const v = verdict(setupScore);
  // pages still using the shared default title (real data, for Overview → Fix)
  const missingTitles = SEO_PAGES.filter((p) => !(seo[p.id].title.trim() && seo[p.id].title !== DEFAULT_TITLE)).map((p) => ({ id: p.id, name: p.name }));
  return { technical, setupScore, okCount, topFixes, v, ownTitles, missingTitles };
};

export const SeoManager: React.FC = () => {
  const { replay, active: introActive } = useIntro();

  const { technical, setupScore, okCount, topFixes, v, ownTitles } = useSeoHealth();
  const ready = !introActive;
  const [shownScore, setShownScore] = useState(0);
  useEffect(() => {
    if (!ready) {
      setShownScore(0);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShownScore(setupScore);
      return;
    }
    let raf = 0;
    const start = performance.now() + 250;
    const dur = 1100;
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / dur));
      const eased = 1 - Math.pow(1 - t, 3);
      setShownScore(Math.round(eased * setupScore));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, setupScore]);
  const [openCheck, setOpenCheck] = useState<string | null>(null);

  // Refresh: reload saved settings, reset the editor, re-run the checks and replay the loader
  const [refreshKey, setRefreshKey] = useState(0);
  const [editorDirty, setEditorDirty] = useState(false);
  const refresh = async () => {
    if (introActive) return;
    if (
      editorDirty &&
      !(await confirmDialog({
        title: 'Refresh and discard changes?',
        message: 'You have unsaved SEO changes.',
        confirmLabel: 'Refresh',
        cancelLabel: 'Keep editing',
        tone: 'danger',
        icon: 'warning',
      }))
    )
      return;
    setOpenCheck(null);
    setEditorDirty(false);
    setRefreshKey((k) => k + 1);
    scrollToTopNow();
    replay();
  };

  return (
    <>
      <div key={refreshKey} className="ad-enter space-y-5">
        <PageHeader
          title="SEO Manager"
          subtitle="Control how your website looks on Google and when links are shared. Good SEO helps people find you; no tool can guarantee rankings."
          actions={
            <button
              className="ad-btn ad-btn-secondary"
              onClick={refresh}
              disabled={introActive}
              title="Reload saved settings and check again"
            >
              <RotateCcw className={`w-4 h-4 ${introActive ? 'animate-spin' : ''}`} style={{ animationDirection: 'reverse' }} />
              {introActive ? 'Checking…' : 'Refresh'}
            </button>
          }
        />

        {/* ── Summary: score + key numbers + what to fix first (brand card, animated) ── */}
        <section className="ad-stat ad-stat-seo ad-summary" style={{ cursor: 'default' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* SEO mark */}
            <div className="lg:col-span-3 p-6 sm:p-7 lg:pr-0 flex">
              <div
                className={`${ready ? 'ad-summary-in' : 'opacity-0'} w-full r-xl flex items-center justify-center p-4`}
                style={{ background: '#FFFFFF', boxShadow: '0 10px 24px rgba(10,50,28,0.25)', minHeight: 150 }}
              >
                <SeoBadgeArt play={ready} className="w-full max-w-[240px] h-auto" />
              </div>
            </div>

            {/* Score */}
            <div className="lg:col-span-4 p-6 sm:p-7 lg:pr-2 flex items-center gap-5">
              <div className="relative shrink-0" style={{ width: 112, height: 112 }}>
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="11" />
                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeDasharray="314.16"
                    strokeDashoffset={314.16 - (shownScore / 100) * 314.16}
                    style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.45))' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="ad-num text-[34px] leading-none tabular-nums">{shownScore}</span>
                  <span className="text-[10.5px] font-bold uppercase tracking-wider mt-1" style={{ color: 'rgba(255,255,255,0.7)' }}>
                    of 100
                  </span>
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11.5px] font-bold uppercase tracking-[0.1em]" style={{ color: 'rgba(255,255,255,0.72)' }}>
                  SEO score
                </div>
                <div className="text-[24px] font-extrabold tracking-[-0.02em] leading-tight mt-1">{v.label}</div>
                <div className="flex gap-2 mt-4 flex-wrap">
                  {[
                    { v: `${okCount}/${technical.length}`, l: 'Checks' },
                    { v: `${ownTitles}/${SEO_PAGES.length}`, l: 'Own titles' },
                    { v: menuItems.length, l: 'Menu pages' },
                  ].map((m, i) => (
                    <div
                      key={m.l}
                      className={`${ready ? 'ad-summary-in' : 'opacity-0'} r-md px-3 py-2`}
                      style={{ background: 'rgba(0,0,0,0.18)', animationDelay: `${0.35 + i * 0.08}s` }}
                    >
                      <div className="ad-num text-[16px] leading-none">{m.v}</div>
                      <div className="text-[11px] font-semibold mt-1" style={{ color: 'rgba(255,255,255,0.72)' }}>
                        {m.l}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Fix first */}
            <div className="lg:col-span-5 p-6 sm:p-7 lg:pl-0">
              <div className="h-full r-xl p-4 sm:p-5" style={{ background: 'rgba(0,0,0,0.16)' }}>
                <div className="text-[14px] font-bold mb-2" style={{ color: 'rgba(255,255,255,0.92)' }}>
                  Fix these first
                </div>
                <ol>
                  {topFixes.map((f, i) => (
                    <li
                      key={f.id}
                      className={`${ready ? 'ad-summary-in' : 'opacity-0'} flex items-center gap-3.5 py-2.5`}
                      style={{
                        animationDelay: `${0.45 + i * 0.1}s`,
                        borderTop: i ? '1px solid rgba(255,255,255,0.1)' : undefined,
                      }}
                    >
                      <span
                        className="ad-tile flex items-center justify-center shrink-0"
                        style={{ width: 32, height: 32, borderRadius: 8, background: '#FFFFFF' }}
                      >
                        <f.icon className="w-[17px] h-[17px]" style={{ color: '#1C6B3D' }} strokeWidth={2.3} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[14.5px] font-bold">{f.label}</div>
                        <div className="text-[12.5px] truncate" style={{ color: 'rgba(255,255,255,0.75)' }}>
                          {f.note}
                        </div>
                      </div>
                      <span className="text-[11.5px] font-extrabold shrink-0 tabular-nums" style={{ color: '#C8F5D6' }}>
                        #{i + 1}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* ── Page SEO editor ── */}
        <SeoPageEditor onDirtyChange={setEditorDirty} />

        {/* ── Technical checklist (iOS-style grouped list) ── */}
        <Card>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h3 className="text-[18px] font-extrabold tracking-[-0.01em]">Technical checklist</h3>
              <p className="text-[13px] ad-muted mt-0.5">Tap a row to see why it matters</p>
            </div>
            <div className="text-right">
              <div className="ad-num text-[22px] leading-none">
                {okCount}
                <span className="ad-muted text-[15px]"> of {technical.length}</span>
              </div>
              <div className="text-[12px] ad-muted font-semibold mt-1">done</div>
            </div>
          </div>
          <div className="ad-progress mt-4" style={{ height: 6 }}>
            <span style={{ width: `${(okCount / technical.length) * 100}%`, background: 'var(--ad-green)' }} />
          </div>

          {[
            { title: 'Needs fixing', items: technical.filter((t) => t.status !== 'ok') },
            { title: 'Done', items: technical.filter((t) => t.status === 'ok') },
          ]
            .filter((g) => g.items.length)
            .map((g) => (
              <div key={g.title} className="mt-6">
                <div className="px-1 mb-2 text-[12px] font-bold uppercase tracking-[0.08em] ad-muted">
                  {g.title} · {g.items.length}
                </div>
                <ul className="ad-card-flat overflow-hidden" style={{ padding: 0 }}>
                  {g.items.map((t, i) => {
                    const open = openCheck === t.id;
                    const done = t.status === 'ok';
                    return (
                      <li key={t.id} style={{ borderTop: i ? '1px solid var(--ad-border)' : undefined }}>
                        <button
                          className="w-full flex items-center gap-3.5 px-4 py-3.5 text-left"
                          style={{ background: open ? 'var(--ad-surface)' : undefined }}
                          onClick={() => setOpenCheck(open ? null : t.id)}
                          aria-expanded={open}
                        >
                          <IconTile icon={t.icon} color={t.tile} size={36} />
                          <div className="flex-1 min-w-0">
                            <div className="text-[15px] font-bold">{t.label}</div>
                            <div className="text-[13px] ad-muted mt-0.5 truncate">{t.note}</div>
                          </div>
                          {done ? (
                            <CheckCircle2 className="w-[22px] h-[22px] shrink-0" style={{ color: 'var(--ad-green)' }} strokeWidth={2.2} />
                          ) : (
                            <span className="ad-badge ad-badge-yellow shrink-0">Fix</span>
                          )}
                          <ChevronDown
                            className="w-4 h-4 ad-muted shrink-0"
                            style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s ease' }}
                          />
                        </button>
                        {open && (
                          <div className="px-4 pb-4 sm:pl-[66px]" style={{ background: 'var(--ad-surface)' }}>
                            <p className="text-[14px] ad-text-2 leading-relaxed">{t.why}</p>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
        </Card>
      </div>
    </>
  );
};

