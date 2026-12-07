import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Globe,
  Info,
  ImageOff,
  RotateCcw,
  SlidersHorizontal,
  Check,
  X,
  AlertTriangle,
  Sparkles,
  ArrowUp,
  ChevronDown,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import {
  SEO_PAGES as sitePages,
  useSiteSeo,
  saveSiteSeo,
  cleanDomain,
  domainError,
  DEFAULT_TITLE,
  DEFAULT_DESCRIPTION,
  getPageSeo,
  savePageSeo,
  resetPageSeo,
  seoDefaultFor as defaultFor,
  slugError as checkSlug,
  cleanSlug,
  type PageSeo,
  type Schema,
  type SharePicked,
} from '../../cms/seo';
import { prepareImage } from '../../cms/image';
import { pageIcons } from '../pageIcons';
import { IconTile } from '../components/ui';
import { confirmDialog } from '../components/ConfirmDialog';
import { smoothScrollTo } from '../../lib/smoothScroll';
import { BRAND } from '../brand';

/* ───────────────── Model (shared with the public site) ───────────────── */

/** Schema types that genuinely fit each page (never invent data a page doesn't show) */
const schemaFit: Record<string, Schema[]> = {
  home: ['Restaurant', 'FAQPage', 'BreadcrumbList'],
  menu: ['Menu', 'BreadcrumbList'],
  about: ['BreadcrumbList'],
  gallery: ['BreadcrumbList'],
  offers: ['BreadcrumbList'],
  contact: ['Restaurant', 'BreadcrumbList'],
  order: ['BreadcrumbList'],
};

const schemaLabels: Record<Schema, string> = {
  none: 'None',
  Restaurant: 'Restaurant (name, address, hours)',
  Menu: 'Menu (sections and items)',
  FAQPage: 'FAQ (questions shown on page)',
  BreadcrumbList: 'Breadcrumbs (page path)',
};

const loadAll = () => Object.fromEntries(sitePages.map((p) => [p.id, getPageSeo(p.id)])) as Record<string, PageSeo>;

/** Readiness checklist — what makes a page's SEO "complete" */
const readiness = (s: PageSeo) => [
  { label: 'Unique SEO title', ok: s.title.trim() !== '' && s.title !== DEFAULT_TITLE },
  { label: 'Unique meta description', ok: s.description.trim() !== '' && s.description !== DEFAULT_DESCRIPTION },
  { label: 'Focus keyword', ok: s.keyword.trim() !== '' },
  { label: 'Share image', ok: !!s.shareUpload },
  { label: 'Structured data', ok: s.schema !== 'none' },
];

/** The saved website domain (or a clear placeholder until one is added) */
const useHost = () => {
  const site = useSiteSeo();
  const host = site.domain || 'your-domain.com';
  return { host, url: `https://${host}`, hasDomain: !!site.domain };
};

/** Inline domain editor shown in the page header */
const DomainEditor: React.FC<{ path: string }> = ({ path }) => {
  const site = useSiteSeo();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(site.domain);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) setTimeout(() => inputRef.current?.focus(), 0);
  }, [editing]);

  const save = () => {
    const d = cleanDomain(value);
    const err = domainError(d);
    if (err) return setError(err);
    const r = saveSiteSeo({ ...site, domain: d });
    if (!r.ok) return setError(r.error);
    setError(null);
    setEditing(false);
  };

  if (!editing) {
    return (
      <div className="flex items-center gap-2 mt-0.5 min-w-0">
        <span className="text-[13px] font-mono truncate" style={{ color: site.domain ? 'var(--ad-muted)' : 'var(--ad-yellow)' }}>
          {site.domain ? `${site.domain}${path === '/' ? '' : path}` : 'No domain added yet'}
        </span>
        <button
          type="button"
          className="shrink-0 inline-flex items-center gap-1 h-6 px-2 r-full text-[11.5px] font-bold ad-primary-text"
          style={{ background: 'var(--ad-primary-soft)' }}
          onClick={() => {
            setValue(site.domain);
            setEditing(true);
          }}
        >
          <Globe className="w-3 h-3" /> {site.domain ? 'Change domain' : 'Add your domain'}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-1.5">
      <div className="flex items-center gap-2">
        <div className="ad-input-prefix flex-1 min-w-0" style={error ? { borderColor: 'var(--ad-red)' } : undefined}>
          <span>https://</span>
          <input
            ref={inputRef}
            value={value}
            placeholder="bb11burgers.in"
            onChange={(e) => {
              setError(null);
              setValue(cleanDomain(e.target.value));
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') save();
              if (e.key === 'Escape') setEditing(false);
            }}
            style={{ height: 38 }}
            aria-label="Website domain"
          />
        </div>
        <button type="button" className="ad-btn ad-btn-primary ad-btn-sm" onClick={save}>
          Save
        </button>
        <button type="button" className="ad-btn ad-btn-ghost ad-btn-sm" onClick={() => setEditing(false)}>
          Cancel
        </button>
      </div>
      <p className="text-[12px] mt-1.5" style={{ color: error ? 'var(--ad-red)' : 'var(--ad-muted)' }}>
        {error ?? 'Your live web address, without https:// (e.g. bb11burgers.in). Used for every page.'}
      </p>
    </div>
  );
};

/* ───────────────── Small controls (Apple grouped-list style) ───────────────── */

const Switch: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
  <button type="button" role="switch" aria-checked={checked} aria-label={label} className="ad-switch" onClick={() => onChange(!checked)} />
);

/** A labelled group of rows, like iOS Settings */
const Group: React.FC<{ title: string; footer?: string; children: React.ReactNode }> = ({ title, footer, children }) => (
  <section>
    <h4 className="px-1 mb-2 text-[12px] font-bold uppercase tracking-[0.08em] ad-muted">{title}</h4>
    <div className="ad-group">{children}</div>
    {footer && <p className="px-1 mt-2 text-[12px] ad-muted leading-relaxed">{footer}</p>}
  </section>
);

const ToggleRow: React.FC<{ title: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }> = ({
  title,
  hint,
  checked,
  onChange,
}) => (
  <div className="ad-group-row flex items-center justify-between gap-4">
    <div className="min-w-0">
      <div className="text-[14.5px] font-semibold">{title}</div>
      {hint && <div className="text-[12.5px] ad-muted mt-0.5">{hint}</div>}
    </div>
    <Switch checked={checked} onChange={onChange} label={title} />
  </div>
);

/** Character counter shown on the right of a field label */
const Counter: React.FC<{ len: number; min: number; max: number }> = ({ len, min, max }) => {
  const state = len === 0 ? 'empty' : len < min ? 'short' : len > max ? 'long' : 'good';
  const color = state === 'good' ? 'var(--ad-green)' : state === 'empty' ? 'var(--ad-red)' : 'var(--ad-yellow)';
  const text = { good: 'Good', empty: 'Empty', short: 'Short', long: 'Too long' }[state];
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold tabular-nums" style={{ color }}>
      <span className="ad-dot" style={{ width: 6, height: 6 }} />
      {text} · {len}/{max}
    </span>
  );
};

const FieldRow: React.FC<{ label: string; right?: React.ReactNode; hint?: string; children: React.ReactNode }> = ({
  label,
  right,
  hint,
  children,
}) => (
  <div className="ad-group-row">
    <div className="flex items-center justify-between gap-3 mb-2">
      <span className="text-[14px] font-bold">{label}</span>
      {right}
    </div>
    {children}
    {hint && <p className="text-[12px] ad-muted mt-2 leading-relaxed">{hint}</p>}
  </div>
);

/** Textarea that grows with its content (no inner scrollbar) */
const AutoTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = (props) => {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [props.value]);
  return (
    <textarea
      ref={ref}
      rows={2}
      {...props}
      className={`ad-field ${props.className ?? ''}`}
      style={{ resize: 'none', overflow: 'hidden', ...props.style }}
    />
  );
};

/** Small progress ring (used for "x of 5 ready") */
const MiniRing: React.FC<{ value: number; total: number; size?: number }> = ({ value, total, size = 22 }) => {
  const r = 9;
  const c = 2 * Math.PI * r;
  const done = value === total;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="-rotate-90 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r={r} fill="none" stroke="var(--ad-surface-3)" strokeWidth="3" />
      {value > 0 && <circle
        cx="12"
        cy="12"
        r={r}
        fill="none"
        stroke={done ? 'var(--ad-green)' : 'var(--ad-primary)'}
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${(value / total) * c} ${c}`}
        style={{ transition: 'stroke-dasharray .4s ease' }}
      />}
    </svg>
  );
};

/* ───────────────── Previews ───────────────── */

const GooglePreview: React.FC<{ s: PageSeo }> = ({ s }) => {
  const { url: SITE_URL } = useHost();
  const path = s.slug === '/' ? '' : s.slug.replace(/^\//, '').split('/').join(' › ');
  return (
    <div className="r-lg p-5" style={{ background: '#FFFFFF', border: '1px solid #E3E3E3', fontFamily: 'Arial, sans-serif' }}>
      <div className="flex items-center gap-3">
        <span className="r-full flex items-center justify-center shrink-0" style={{ width: 30, height: 30, background: '#F1F3F4' }}>
          <Globe className="w-4 h-4" style={{ color: '#5F6368' }} />
        </span>
        <div className="leading-tight min-w-0">
          <div className="text-[14px]" style={{ color: '#202124' }}>{BRAND.name}</div>
          <div className="text-[12.5px] truncate" style={{ color: '#4D5156' }}>
            {SITE_URL}
            {path && ` › ${path}`}
          </div>
        </div>
      </div>
      <div className="mt-2.5 text-[19px] leading-snug" style={{ color: '#1A0DAB' }}>
        {s.title.length > 60 ? s.title.slice(0, 58) + '…' : s.title || 'Untitled page'}
      </div>
      <div className="mt-1 text-[13.5px] leading-relaxed" style={{ color: '#4D5156' }}>
        {s.description ? (s.description.length > 160 ? s.description.slice(0, 157) + '…' : s.description) : 'Google will pick text from the page.'}
      </div>
      {!s.index && (
        <div className="mt-3 text-[12.5px] font-bold flex items-center gap-1.5" style={{ color: '#C5221F' }}>
          <X className="w-3.5 h-3.5" /> Hidden: won’t appear on Google
        </div>
      )}
    </div>
  );
};

const SharePreview: React.FC<{ s: PageSeo }> = ({ s }) => {
  const { host: SITE_HOST, url: SITE_URL } = useHost();
  const title = s.shareSameAsGoogle ? s.title : s.shareTitle || s.title;
  const desc = s.shareSameAsGoogle ? s.description : s.shareDescription || s.description;
  return (
    <div className="r-xl p-3" style={{ background: '#E7DDD3' }}>
      <div className="ml-auto max-w-[360px] r-lg overflow-hidden shadow-sm" style={{ background: '#D9FDD3' }}>
        <div className="m-1.5 r-md overflow-hidden" style={{ background: '#F0F2F5' }}>
          {s.shareUpload ? (
            <img src={s.shareUpload.url} alt="" className="w-full aspect-[1.91/1] object-cover" />
          ) : (
            <div className="aspect-[1.91/1] flex flex-col items-center justify-center gap-2" style={{ background: '#E4E6EA', color: '#8A8D91' }}>
              <ImageOff className="w-7 h-7" strokeWidth={1.8} />
              <span className="text-[12px] font-semibold">No share image yet</span>
            </div>
          )}
          <div className="px-3 py-2.5" style={{ fontFamily: 'Arial, sans-serif' }}>
            <div className="text-[14px] font-bold leading-snug line-clamp-2" style={{ color: '#111B21' }}>
              {title}
            </div>
            <div className="text-[12.5px] mt-0.5 line-clamp-2" style={{ color: '#667781' }}>
              {desc}
            </div>
            <div className="text-[12px] mt-1" style={{ color: '#667781' }}>
              {SITE_HOST}
            </div>
          </div>
        </div>
        <div className="px-3 pb-2 text-[13px] break-all" style={{ color: '#027EB5', fontFamily: 'Arial, sans-serif' }}>
          {SITE_URL}
          {s.slug === '/' ? '' : s.slug}
        </div>
      </div>
    </div>
  );
};

/* ───────────────── Share image upload ───────────────── */

const ACCEPT = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_MB = 5;

const ShareImageUpload: React.FC<{ value: SharePicked | null; onChange: (v: SharePicked | null) => void }> = ({ value, onChange }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const take = (file: File | undefined) => {
    setError(null);
    if (!file) return;
    if (!ACCEPT.includes(file.type)) {
      setError('Please choose a JPG, PNG or WebP image.');
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`That image is over ${MAX_MB} MB. Please choose a smaller one.`);
      return;
    }
    prepareImage(file, 1200)
      .then((img) =>
        onChange({ url: img.dataUrl, name: file.name, size: Math.round(img.dataUrl.length * 0.75), w: img.width, h: img.height }),
      )
      .catch((e: unknown) => setError(e instanceof Error ? e.message : 'This file could not be read as an image.'));
  };

  const open = () => inputRef.current?.click();
  const input = (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPT.join(',')}
      className="hidden"
      onChange={(e) => {
        take(e.target.files?.[0]);
        e.target.value = '';
      }}
    />
  );

  if (value) {
    const small = value.w < 1200 || value.h < 630;
    return (
      <div>
        {input}
        <div className="ad-card-flat p-3 flex items-center gap-4">
          <img src={value.url} alt="Share preview" className="ad-thumb r-md w-28 h-[60px] shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="text-[14px] font-bold truncate">{value.name}</div>
            <div className="text-[12.5px] ad-muted mt-0.5">
              {value.w} × {value.h}px · {(value.size / 1024 / 1024).toFixed(1)} MB
            </div>
            {small && (
              <div className="text-[12px] font-semibold mt-1" style={{ color: 'var(--ad-yellow)' }}>
                Bit small: 1200 × 630px or larger looks sharpest
              </div>
            )}
          </div>
          <div className="flex gap-2 shrink-0">
            <button type="button" className="ad-btn ad-btn-secondary ad-btn-sm" onClick={open}>
              Replace
            </button>
            <button
              type="button"
              className="ad-icon-btn"
              style={{ width: 32, height: 32 }}
              onClick={() => {
                onChange(null);
              }}
              aria-label="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <p className="text-[12px] ad-muted mt-2">Preview only: the photo is saved once media storage is connected.</p>
      </div>
    );
  }

  return (
    <div>
      {input}
      <div
        role="button"
        tabIndex={0}
        className={`ad-dropzone ${over ? 'is-over' : ''}`}
        onClick={open}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files?.[0]);
        }}
        aria-label="Upload share image"
      >
        {/* Animated illustration */}
        <div className="ad-up-art" aria-hidden="true">
          <span className="ad-up-card a">
            <img src="/fhm/products/product-03.svg" alt="" />
          </span>
          <span className="ad-up-card b">
            <img src="/fhm/addons/addon-cloud.svg" alt="" />
          </span>
          <span className="ad-up-badge">
            <ArrowUp className="w-6 h-6" strokeWidth={2.6} />
          </span>
        </div>
        <div className="mt-4 text-[15px] font-bold">{over ? 'Drop to upload' : 'Drop a photo here'}</div>
        <div className="text-[13px] ad-muted mt-1">
          or <span className="ad-primary-text font-bold">click to browse</span>
        </div>
        <div className="text-[12px] ad-muted mt-3">JPG, PNG or WebP · up to {MAX_MB} MB · 1200 × 630px is ideal</div>
      </div>
      {error && (
        <div className="text-[12.5px] font-semibold mt-2" style={{ color: 'var(--ad-red)' }}>
          {error}
        </div>
      )}
    </div>
  );
};

/* ───────────────── Editor ───────────────── */

export const SeoPageEditor: React.FC<{ onDirtyChange?: (dirty: boolean) => void }> = ({ onDirtyChange }) => {
  // ?page=<id> (e.g. from Overview → Content health → Fix) opens that page
  const [pageId, setPageIdRaw] = useState<string>(() => {
    const want = new URLSearchParams(window.location.search).get('page');
    return want && sitePages.some((p) => p.id === want) ? want : 'home';
  });
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).get('page')) return;
    // wait for the SEO intro to finish, then bring the editor into view
    const t = setTimeout(() => {
      const el = cardRef.current;
      if (el) smoothScrollTo(window.scrollY + el.getBoundingClientRect().top - 84);
    }, 1600);
    return () => clearTimeout(t);
  }, []);
  /** Switch page: animate the editor in and bring its top into view */
  const setPageId = (id: string) => {
    if (id === pageId) return;
    setPageIdRaw(id);
    const el = cardRef.current;
    if (el && el.getBoundingClientRect().top < 72) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const top = window.scrollY + el.getBoundingClientRect().top - 84;
      if (reduce) window.scrollTo({ top }); else smoothScrollTo(top);
    }
  };
  const [saved, setSaved] = useState<Record<string, PageSeo>>(loadAll);
  const [all, setAll] = useState<Record<string, PageSeo>>(loadAll);
  const [status, setStatus] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const page = sitePages.find((p) => p.id === pageId)!;
  const meta = pageIcons[page.id] ?? pageIcons.home;
  const s = all[pageId];
  const set = (patch: Partial<PageSeo>) => {
    setStatus(null);
    setAll((a) => ({ ...a, [pageId]: { ...a[pageId], ...patch } }));
  };
  const changed = JSON.stringify(s) !== JSON.stringify(saved[pageId]);
  const isCustom = JSON.stringify(saved[pageId]) !== JSON.stringify(defaultFor(pageId));
  const unsaved = (id: string) => JSON.stringify(all[id]) !== JSON.stringify(saved[id]);
  const anyUnsaved = sitePages.some((p) => unsaved(p.id));
  useEffect(() => {
    onDirtyChange?.(anyUnsaved);
  }, [anyUnsaved, onDirtyChange]);

  const save = () => {
    if (slugError) {
      setStatus({ tone: 'error', text: slugError });
      return;
    }
    const r = savePageSeo(pageId, s);
    if (r.ok) {
      setSaved((a) => ({ ...a, [pageId]: s }));
      setStatus({ tone: 'ok', text: `Saved. ${page.name} now uses these settings on the website.` });
    } else setStatus({ tone: 'error', text: r.error });
  };
  const discard = () => {
    setStatus(null);
    setAll((a) => ({ ...a, [pageId]: saved[pageId] }));
  };
  const resetOriginal = async () => {
    const ok = await confirmDialog({
      title: `Reset SEO for ${page.name}?`,
      message: 'All SEO settings for this page go back to the original.',
      confirmLabel: 'Reset',
      icon: 'reset',
    });
    if (!ok) return;
    const r = resetPageSeo(pageId);
    if (!r.ok) return setStatus({ tone: 'error', text: r.error });
    const fresh = getPageSeo(pageId);
    setSaved((a) => ({ ...a, [pageId]: fresh }));
    setAll((a) => ({ ...a, [pageId]: fresh }));
    setStatus({ tone: 'ok', text: 'Restored the original settings.' });
  };
  const ready = readiness(s);
  const readyCount = ready.filter((r) => r.ok).length;
  const fits = schemaFit[page.id] ?? ['BreadcrumbList'];
  const { host: SITE_HOST, url: SITE_URL } = useHost();
  const canonicalShown = s.canonicalAuto ? `${SITE_URL}${s.slug === '/' ? '/' : s.slug}` : s.canonical;
  const slugError = checkSlug(pageId, s.slug, all);
  const suggestedTitle = `${page.name} | ${BRAND.name}`;

  return (
    <div ref={cardRef} className="ad-card" style={{ padding: 0, overflow: 'clip' }}>
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* ── Page list ── */}
        <aside
          className="lg:col-span-3 p-3 border-b lg:border-b-0 lg:border-r"
          style={{ background: 'var(--ad-surface-2)', borderColor: 'var(--ad-border)' }}
        >
          <div className="lg:sticky lg:top-[76px]">
          <div className="px-3 pt-2 pb-3 text-[12px] font-bold uppercase tracking-[0.08em] ad-muted">Pages</div>
          <div className="flex lg:flex-col gap-1 overflow-x-auto ad-scroll pb-1 lg:pb-0">
            {sitePages.map((p) => {
              const m = pageIcons[p.id] ?? pageIcons.home;
              const active = p.id === pageId;
              const r = readiness(all[p.id]).filter((x) => x.ok).length;
              return (
                <button
                  key={p.id}
                  onClick={() => setPageId(p.id)}
                  className={`ad-nav-item shrink-0 ${active ? 'is-active' : ''}`}
                  style={{ height: 50, gap: 12, fontSize: 15, width: 'auto' }}
                  aria-current={active ? 'page' : undefined}
                >
                  <IconTile icon={m.icon} color={m.tile} size={30} />
                  <span className="flex-1 text-left whitespace-nowrap" style={{ fontWeight: active ? 700 : 600 }}>
                    {p.name}
                  </span>
                  {unsaved(p.id) && <span className="ad-dot shrink-0" style={{ color: 'var(--ad-yellow)' }} title="Unsaved changes" />}
                  <span className="hidden lg:inline-flex" title={`${r} of 5 ready`}>
                    <MiniRing value={r} total={5} />
                  </span>
                </button>
              );
            })}
          </div>
          </div>
        </aside>

        {/* ── Editor ── */}
        <div key={pageId} className="lg:col-span-9 min-w-0 ad-page-switch">
          {/* Header */}
          <header className="flex items-center gap-4 px-5 sm:px-7 py-5 border-b" style={{ borderColor: 'var(--ad-border)' }}>
            <span className="ad-page-pop inline-flex"><IconTile icon={meta.icon} color={meta.tile} size={46} /></span>
            <div className="flex-1 min-w-0">
              <h3 className="text-[22px] font-extrabold tracking-[-0.02em] leading-tight">{page.name}</h3>
              <DomainEditor path={s.slug} />
            </div>
            <div className="hidden sm:flex items-center gap-2.5 r-full px-3 h-9" style={{ background: 'var(--ad-surface-2)' }}>
              <MiniRing value={readyCount} total={5} size={22} />
              <span className="text-[13px] font-bold tabular-nums">{readyCount} of 5 done</span>
            </div>
            <button className="ad-btn ad-btn-ghost ad-btn-sm" onClick={resetOriginal} disabled={!isCustom} title="Back to the original settings">
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
            <button className="ad-btn ad-btn-secondary ad-btn-sm" onClick={discard} disabled={!changed}>
              Discard
            </button>
            <button className="ad-btn ad-btn-primary" onClick={save} disabled={!changed || !!slugError}>
              Save
            </button>
          </header>

          {(status || changed) && (
            <div
              className="flex items-center gap-2 px-5 sm:px-7 py-2.5 text-[13px] font-semibold border-b"
              role="status"
              style={{
                borderColor: 'var(--ad-border)',
                background: status?.tone === 'error' ? 'var(--ad-red-soft)' : status ? 'var(--ad-green-soft)' : 'var(--ad-yellow-soft)',
                color: status?.tone === 'error' ? 'var(--ad-red)' : status ? 'var(--ad-green)' : 'var(--ad-text-2)',
              }}
            >
              {status?.tone === 'error' ? (
                <AlertTriangle className="w-4 h-4" />
              ) : status ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <span className="ad-dot" style={{ color: 'var(--ad-yellow)' }} />
              )}
              {status ? status.text : 'Unsaved changes. Press Save to apply them to the website.'}
            </div>
          )}

          <div className="grid grid-cols-1 2xl:grid-cols-12 gap-7 p-5 sm:p-7 items-start">
            {/* Form */}
            <div className="2xl:col-span-7 space-y-7 min-w-0">
              <Group title="Google search">
                <FieldRow label="SEO title" right={<Counter len={s.title.length} min={30} max={60} />} hint="Put the most important words first.">
                  <input className="ad-field" value={s.title} onChange={(e) => set({ title: e.target.value })} />
                  {s.title !== suggestedTitle && (
                    <button
                      className="mt-2.5 inline-flex items-center gap-1.5 h-7 px-2.5 r-full text-[12.5px] font-bold ad-primary-text"
                      style={{ background: 'var(--ad-primary-soft)' }}
                      onClick={() => set({ title: suggestedTitle })}
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Use “{suggestedTitle}”
                    </button>
                  )}
                </FieldRow>
                <FieldRow
                  label="Meta description"
                  right={<Counter len={s.description.length} min={70} max={160} />}
                  hint="Say what’s on this page and why to visit."
                >
                  <AutoTextarea value={s.description} onChange={(e) => set({ description: e.target.value })} />
                </FieldRow>
                <FieldRow label="Focus keyword" right={<span className="ad-badge ad-badge-neutral">Optional</span>}>
                  <input
                    className="ad-field"
                    placeholder={page.id === 'menu' ? 'e.g. smash burger menu Kannur' : 'e.g. best burgers in Kannur'}
                    value={s.keyword}
                    onChange={(e) => set({ keyword: e.target.value })}
                  />
                  {s.keyword && (
                    <div className="flex flex-wrap gap-2 mt-2.5">
                      {[
                        { l: 'In title', ok: s.title.toLowerCase().includes(s.keyword.toLowerCase()) },
                        { l: 'In description', ok: s.description.toLowerCase().includes(s.keyword.toLowerCase()) },
                      ].map((c) => (
                        <span key={c.l} className={`ad-badge ${c.ok ? 'ad-badge-green' : 'ad-badge-yellow'}`}>
                          {c.ok ? <Check className="w-3 h-3" strokeWidth={3} /> : <AlertTriangle className="w-3 h-3" />}
                          {c.l}
                        </span>
                      ))}
                    </div>
                  )}
                </FieldRow>
                <FieldRow
                  label="URL slug"
                  hint={
                    pageId === 'home'
                      ? 'The home page address is always “/”.'
                      : 'Short lowercase words joined with hyphens. The old address forwards here automatically.'
                  }
                >
                  <div className="ad-input-prefix" style={slugError ? { borderColor: 'var(--ad-red)' } : undefined}>
                    <span>{SITE_HOST}</span>
                    <input
                      className="font-mono"
                      value={s.slug}
                      disabled={pageId === 'home'}
                      onChange={(e) => set({ slug: cleanSlug(e.target.value) })}
                      aria-invalid={!!slugError}
                    />
                  </div>
                  {slugError && (
                    <div className="text-[12.5px] font-semibold mt-2" style={{ color: 'var(--ad-red)' }}>
                      {slugError}
                    </div>
                  )}
                </FieldRow>
                <ToggleRow title="Show on Google" checked={s.index} onChange={(v) => set({ index: v })} />
              </Group>

              <Group title="When shared" footer="Shown on WhatsApp, Instagram and Facebook link previews.">
                <div className="ad-group-row">
                  <div className="text-[14px] font-bold mb-2.5">Share image</div>
                  <ShareImageUpload value={s.shareUpload} onChange={(v) => set({ shareUpload: v })} />
                </div>
                <ToggleRow
                  title="Same text as Google"
                  checked={s.shareSameAsGoogle}
                  onChange={(v) => set({ shareSameAsGoogle: v })}
                />
                {!s.shareSameAsGoogle && (
                  <>
                    <FieldRow label="Share title">
                      <input className="ad-field" placeholder={s.title} value={s.shareTitle} onChange={(e) => set({ shareTitle: e.target.value })} />
                    </FieldRow>
                    <FieldRow label="Share description">
                      <AutoTextarea placeholder={s.description} value={s.shareDescription} onChange={(e) => set({ shareDescription: e.target.value })} />
                    </FieldRow>
                  </>
                )}
              </Group>

              {/* Advanced: tucked away */}
              <section>
                <div className="ad-group">
                <button
                  className="w-full flex items-center gap-3.5 ad-group-row text-left"
                  onClick={() => setAdvancedOpen((o) => !o)}
                  aria-expanded={advancedOpen}
                >
                  <IconTile icon={SlidersHorizontal} color="graphite" size={30} />
                  <span className="flex-1 min-w-0">
                    <span className="block text-[14.5px] font-bold">Advanced settings</span>
                    <span className="block text-[12.5px] ad-muted mt-0.5">Canonical link, structured data, breadcrumbs, sitemap</span>
                  </span>
                  <ChevronDown
                    className="w-[18px] h-[18px] ad-muted shrink-0"
                    style={{ transform: advancedOpen ? 'rotate(180deg)' : 'none', transition: 'transform .2s ease' }}
                  />
                </button>
                </div>

                {advancedOpen && (
                  <div className="ad-group mt-3 ad-enter">
                    <ToggleRow title="Automatic canonical link" hint="Right for almost every page." checked={s.canonicalAuto} onChange={(v) => set({ canonicalAuto: v })} />
                    {!s.canonicalAuto && (
                      <FieldRow label="Canonical link">
                        <input className="ad-field font-mono" value={canonicalShown} onChange={(e) => set({ canonical: e.target.value })} placeholder={`${SITE_URL}/…`} />
                      </FieldRow>
                    )}
                    <FieldRow label="Structured data" hint="Only types that match this page are offered.">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {(['none', ...fits] as Schema[]).map((t) => {
                          const sel = s.schema === t;
                          return (
                            <button
                              key={t}
                              type="button"
                              onClick={() => set({ schema: t })}
                              className="r-md flex items-center gap-2.5 px-3 py-2.5 text-left text-[13px] font-semibold"
                              style={{
                                background: sel ? 'var(--ad-primary-soft)' : 'var(--ad-surface-2)',
                                border: `1.5px solid ${sel ? 'var(--ad-primary)' : 'transparent'}`,
                                color: sel ? 'var(--ad-primary-text)' : 'var(--ad-text)',
                              }}
                              aria-pressed={sel}
                            >
                              <span
                                className="r-full flex items-center justify-center shrink-0"
                                style={{
                                  width: 18,
                                  height: 18,
                                  border: `2px solid ${sel ? 'var(--ad-primary)' : 'var(--ad-border-strong)'}`,
                                  background: sel ? 'var(--ad-primary)' : 'transparent',
                                }}
                              >
                                {sel && <Check className="w-2.5 h-2.5 text-white" strokeWidth={4} />}
                              </span>
                              {schemaLabels[t]}
                            </button>
                          );
                        })}
                      </div>
                    </FieldRow>
                    <FieldRow label="Breadcrumb label">
                      <input className="ad-field" value={s.breadcrumb} onChange={(e) => set({ breadcrumb: e.target.value })} />
                    </FieldRow>
                    <ToggleRow title="Let Google follow links" checked={s.follow} onChange={(v) => set({ follow: v })} />
                    <ToggleRow title="Include in sitemap" checked={s.inSitemap} onChange={(v) => set({ inSitemap: v })} />
                  </div>
                )}
              </section>
            </div>

            {/* Side: to-do + previews */}
            <div className="2xl:col-span-5 2xl:sticky 2xl:top-[88px] space-y-7 min-w-0">
              <Group title="To do">
                {ready.map((r) => (
                  <div key={r.label} className="ad-group-row flex items-center gap-3" style={{ paddingTop: 11, paddingBottom: 11 }}>
                    {r.ok ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--ad-green)' }} strokeWidth={2.3} />
                    ) : (
                      <Circle className="w-5 h-5 shrink-0" style={{ color: 'var(--ad-border-strong)' }} strokeWidth={2} />
                    )}
                    <span className={`text-[14px] ${r.ok ? 'ad-muted line-through' : 'font-semibold'}`}>{r.label}</span>
                  </div>
                ))}
              </Group>

              <section>
                <h4 className="px-1 mb-2 text-[12px] font-bold uppercase tracking-[0.08em] ad-muted">On Google</h4>
                <GooglePreview s={s} />
              </section>

              <section>
                <h4 className="px-1 mb-2 text-[12px] font-bold uppercase tracking-[0.08em] ad-muted">On WhatsApp</h4>
                <SharePreview s={s} />
              </section>

              <p className="text-[12px] ad-muted flex items-start gap-1.5 leading-relaxed px-1">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                Domain is illustrative until the live domain is set. Saving switches on once the backend is connected.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
