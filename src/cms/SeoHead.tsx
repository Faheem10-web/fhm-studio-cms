import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, SEO_PAGES, useAllPageSeo, useSiteSeo, siteOrigin } from './seo';
import { buildPageJsonLd, menuItemSeo } from './structuredData';
import { useContentVersion } from './store';

/** Create or update a <meta> / <link> / <script> tag in <head>; null removes it */
const upsert = (selector: string, create: () => HTMLElement, attr: string | null, value: string | null) => {
  let el = document.head.querySelector<HTMLElement>(selector);
  if (value === null) {
    el?.remove();
    return;
  }
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  if (attr) el.setAttribute(attr, value);
  else el.textContent = value;
};

const meta = (key: 'name' | 'property', name: string, content: string | null) =>
  upsert(
    `meta[${key}="${name}"]`,
    () => {
      const m = document.createElement('meta');
      m.setAttribute(key, name);
      return m;
    },
    'content',
    content,
  );

/**
 * Applies SEO to the document head on every route:
 * title, description, robots, canonical, social tags, structured data
 * and the Google verification tag.
 */
export const SeoHead: React.FC = () => {
  const { pathname } = useLocation();
  const all = useAllPageSeo();
  const site = useSiteSeo();
  // re-run when menu/FAQ content changes (e.g. after the live content loads)
  const contentVersion = useContentVersion();

  useEffect(() => {
    const origin = siteOrigin(site);
    const page = SEO_PAGES.find((p) => (all[p.id]?.slug || p.route) === pathname);
    const s = page ? all[page.id] : null;

    // Menu item detail pages: automatic SEO from the item's real data
    const itemMatch = !s ? pathname.match(/^\/menu\/([^/]+)$/) : null;
    const item = itemMatch ? menuItemSeo(itemMatch[1]) : null;

    const title = s?.title?.trim() || item?.title || DEFAULT_TITLE;
    const description = s?.description?.trim() || item?.description || DEFAULT_DESCRIPTION;
    const shareTitle = s && !s.shareSameAsGoogle && s.shareTitle.trim() ? s.shareTitle : title;
    const shareDesc = s && !s.shareSameAsGoogle && s.shareDescription.trim() ? s.shareDescription : description;
    const canonical = s
      ? s.canonicalAuto
        ? `${origin}${s.slug === '/' ? '/' : s.slug}`
        : s.canonical.trim() || null
      : item
        ? `${origin}${pathname}`
        : null;
    const shareImage =
      s?.shareUpload?.url && !s.shareUpload.url.startsWith('data:')
        ? s.shareUpload.url
        : item
          ? item.image.startsWith('http') ? item.image : `${origin}${item.image}`
          : null;

    document.title = title;
    meta('name', 'description', description);
    meta('name', 'robots', s ? `${s.index ? 'index' : 'noindex'}, ${s.follow ? 'follow' : 'nofollow'}` : null);
    meta('property', 'og:title', shareTitle);
    meta('property', 'og:description', shareDesc);
    meta('property', 'og:type', 'website');
    meta('property', 'og:url', canonical);
    meta('property', 'og:image', shareImage);
    meta('name', 'twitter:card', shareImage ? 'summary_large_image' : 'summary');
    meta('name', 'google-site-verification', site.googleVerification.trim() || null);
    upsert(
      'link[rel="canonical"]',
      () => {
        const l = document.createElement('link');
        l.setAttribute('rel', 'canonical');
        return l;
      },
      'href',
      canonical,
    );

    // Structured data (JSON-LD) for the selected schema type
    const ld = page && s ? buildPageJsonLd(page.id, s, origin) : null;
    upsert(
      'script[data-bb11-ld]',
      () => {
        const sc = document.createElement('script');
        sc.setAttribute('type', 'application/ld+json');
        sc.setAttribute('data-bb11-ld', '');
        return sc;
      },
      null,
      ld ? JSON.stringify(ld) : null,
    );
  }, [pathname, all, site, contentVersion]);

  return null;
};
