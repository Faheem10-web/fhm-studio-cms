import { getSection, saveSection, resetSection, useContentVersion, type SaveResult } from './store';
import type { SectionValues } from './schema';

/**
 * Per-page SEO settings, saved through the same content store.
 * Used by the admin SEO editor (write) and the public site's <SeoHead> (read).
 */

export const SITE_HOST = 'bb11burgers.in';
export const SITE_URL = `https://${SITE_HOST}`;

/** Defaults currently in index.html */
export const DEFAULT_TITLE = 'BB11 | Burgers. Built Different.';
export const DEFAULT_DESCRIPTION =
  'BB11 is an artisanal smash burger brand built for big cravings. Enjoy gourmet smash burgers, crispy chicken, hand-cut loaded fries, and signature shakes in Kannur & Kerala.';

export const SEO_PAGES = [
  { id: 'home', name: 'Home', route: '/' },
  { id: 'menu', name: 'Menu', route: '/menu' },
  { id: 'about', name: 'Our Story', route: '/about' },
  { id: 'gallery', name: 'Gallery', route: '/gallery' },
  { id: 'offers', name: 'Offers', route: '/offers' },
  { id: 'contact', name: 'Contact', route: '/contact' },
  { id: 'order', name: 'Order / Cart', route: '/order' },
] as const;

export type SeoPageId = (typeof SEO_PAGES)[number]['id'];

export type Schema = 'none' | 'Restaurant' | 'Menu' | 'FAQPage' | 'BreadcrumbList';

export interface SharePicked {
  url: string; // data URL
  name: string;
  size: number;
  w: number;
  h: number;
}

export interface PageSeo {
  title: string;
  description: string;
  keyword: string;
  slug: string;
  index: boolean;
  follow: boolean;
  shareSameAsGoogle: boolean;
  shareTitle: string;
  shareDescription: string;
  shareUpload: SharePicked | null;
  canonicalAuto: boolean;
  canonical: string;
  schema: Schema;
  breadcrumb: string;
  inSitemap: boolean;
}

const seoKey = (id: string) => `seo.${id}`;

export const seoDefaultFor = (id: string): PageSeo => {
  const p = SEO_PAGES.find((x) => x.id === id)!;
  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    keyword: '',
    slug: p.route,
    index: true,
    follow: true,
    shareSameAsGoogle: true,
    shareTitle: '',
    shareDescription: '',
    shareUpload: null,
    canonicalAuto: true,
    canonical: '',
    // Real data exists for these, so they are on by default (changeable per page)
    schema: id === 'home' ? 'Restaurant' : id === 'menu' ? 'Menu' : 'BreadcrumbList',
    breadcrumb: p.name,
    inSitemap: true,
  };
};

/** Saved SEO for a page (defaults + saved edits) */
export const getPageSeo = (id: string): PageSeo => ({
  ...seoDefaultFor(id),
  ...(getSection(seoKey(id)) as unknown as Partial<PageSeo>),
});

export const savePageSeo = (id: string, value: PageSeo): SaveResult =>
  saveSection(seoKey(id), value as unknown as SectionValues);

export const resetPageSeo = (id: string): SaveResult => resetSection(seoKey(id));

/** Normalise a slug the way it will be used as a URL path */
export const cleanSlug = (raw: string) => {
  const s = raw
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9/_-]/g, '')
    .replace(/\/{2,}/g, '/');
  return s.startsWith('/') ? s : `/${s}`;
};


/** Validate a page address against all others. Returns an error message or null. */
export const slugError = (id: string, slug: string, all: Record<string, PageSeo>): string | null => {
  if (id === 'home' && slug !== '/') return 'The home page address is always “/”.';
  if (!slug.startsWith('/')) return 'Must start with /';
  if (slug === '/' && id !== 'home') return 'Only the home page can use “/”.';
  if (slug.length > 1 && slug.endsWith('/')) return 'Remove the / at the end.';
  if (slug === '/admin' || slug.startsWith('/admin/')) return 'This address is reserved for the admin.';
  if (slug.startsWith('/menu/')) return 'Addresses under /menu/ are used by menu item pages.';
  const clash = SEO_PAGES.find((p) => p.id !== id && (all[p.id]?.slug ?? p.route) === slug);
  if (clash) return `“${clash.name}” already uses this address.`;
  return null;
};

/** Live map of page id → current address (for routing). */
export const usePageSlugs = (): Record<string, string> => {
  useContentVersion();
  return Object.fromEntries(SEO_PAGES.map((p) => [p.id, getPageSeo(p.id).slug || p.route]));
};

export const useAllPageSeo = (): Record<string, PageSeo> => {
  useContentVersion();
  return Object.fromEntries(SEO_PAGES.map((p) => [p.id, getPageSeo(p.id)]));
};

/* ───────────────── Site-wide SEO settings ───────────────── */

export interface SiteSeo {
  /** Live domain, e.g. bb11burgers.in (no https://) */
  domain: string;
  /** Google Search Console HTML-tag verification code */
  googleVerification: string;
}

const SITE_KEY = 'seo.site';

export const getSiteSeo = (): SiteSeo => ({
  domain: '',
  googleVerification: '',
  ...(getSection(SITE_KEY) as unknown as Partial<SiteSeo>),
});
export const saveSiteSeo = (v: SiteSeo): SaveResult => saveSection(SITE_KEY, v as unknown as SectionValues);
export const useSiteSeo = (): SiteSeo => {
  useContentVersion();
  return getSiteSeo();
};

export const cleanDomain = (raw: string) =>
  raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');

export const domainError = (d: string): string | null => {
  if (!d) return null;
  return /^([a-z0-9-]+\.)+[a-z]{2,}$/.test(d) ? null : 'Enter a domain like bb11burgers.in';
};

/** The origin used in sitemap/canonical exports: the saved domain, else this site. */
export const siteOrigin = (site: SiteSeo) =>
  site.domain ? `https://${site.domain}` : typeof window !== 'undefined' ? window.location.origin : SITE_URL;

/* ───────────────── Redirects ───────────────── */

export interface Redirect {
  id: string;
  from: string;
  to: string;
}

const REDIRECTS_KEY = 'seo.redirects';

export const getRedirects = (): Redirect[] =>
  ((getSection(REDIRECTS_KEY) as unknown as { items?: Redirect[] }).items ?? []).filter((r) => r.from && r.to);
export const saveRedirects = (items: Redirect[]): SaveResult =>
  saveSection(REDIRECTS_KEY, { items } as unknown as SectionValues);
export const useRedirects = (): Redirect[] => {
  useContentVersion();
  return getRedirects();
};

/** Validate one redirect against current page addresses and other redirects. */
export const redirectError = (r: Redirect, all: Redirect[], slugs: Record<string, string>): string | null => {
  if (!r.from.startsWith('/') || !r.to.startsWith('/')) return 'Both addresses must start with /';
  if (r.from === r.to) return 'From and To are the same.';
  if (r.from === '/' || r.from.startsWith('/admin')) return 'This address cannot be redirected.';
  if (Object.values(slugs).includes(r.from)) return 'A live page uses this address. Change that page’s URL slug instead.';
  if (all.some((o) => o.id !== r.id && o.from === r.from)) return 'Another redirect already starts here.';
  // Loop check: follow the chain from `to`
  const map = new Map(all.map((o) => [o.from, o.to]));
  map.set(r.from, r.to);
  let cur: string | undefined = r.to;
  const seen = new Set([r.from]);
  while (cur && map.has(cur)) {
    if (seen.has(cur)) return 'This would create a redirect loop.';
    seen.add(cur);
    cur = map.get(cur);
  }
  return null;
};
