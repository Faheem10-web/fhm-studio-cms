import { siteConfig } from '../data/site';
import { getMenuItems, getCategories } from './menuData';
import { SEO_PAGES, type PageSeo } from './seo';
import { getSection } from './store';

/** Live business details (edited in Pages → Business Details) */
const biz = () => getSection('business') as Record<string, string>;

/**
 * Builds schema.org JSON-LD from the site's real content only.
 * Nothing is invented: no ratings, no reviews, no facts not shown on the site.
 */

/** "Daily: 12:00 PM – 02:00 AM" → { opens: "12:00", closes: "02:00" } */
const parseHours = (text: string): { opens: string; closes: string } | null => {
  const m = [...text.matchAll(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi)];
  if (m.length < 2) return null;
  const to24 = (h: string, min: string, ap: string) => {
    let hh = Number(h) % 12;
    if (ap.toUpperCase() === 'PM') hh += 12;
    return `${String(hh).padStart(2, '0')}:${min}`;
  };
  return { opens: to24(m[0][1], m[0][2], m[0][3]), closes: to24(m[1][1], m[1][2], m[1][3]) };
};

/** "Stadium Road, Near Caltex Junction, Kannur, Kerala, India" → PostalAddress */
const address = () => {
  const parts = biz().location.split(',').map((p) => p.trim());
  if (parts.length < 4) return { '@type': 'PostalAddress', streetAddress: biz().location };
  const country = parts[parts.length - 1];
  return {
    '@type': 'PostalAddress',
    streetAddress: parts.slice(0, -3).join(', '),
    addressLocality: parts[parts.length - 3],
    addressRegion: parts[parts.length - 2],
    addressCountry: country.toLowerCase() === 'india' ? 'IN' : country,
  };
};

const restaurant = (origin: string) => {
  const hours = parseHours(biz().hours);
  return {
    '@type': 'Restaurant',
    '@id': `${origin}/#restaurant`,
    name: siteConfig.fullName,
    url: `${origin}/`,
    logo: `${origin}/fhm/fhm-logo.svg`,
    image: `${origin}/fhm/fhm-logo.svg`,
    description: siteConfig.meta.description,
    telephone: biz().phone.replace(/\s+/g, ''),
    email: biz().email,
    servesCuisine: ['Burgers', 'American'],
    address: address(),
    ...(hours && {
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: hours.opens,
          closes: hours.closes,
        },
      ],
    }),
  };
};

const menu = (origin: string, pagePath: string) => ({
  '@type': 'Menu',
  '@id': `${origin}${pagePath}#menu`,
  name: `${siteConfig.name} Menu`,
  url: `${origin}${pagePath}`,
  hasMenuSection: getCategories()
    .filter((c) => c.id !== 'all')
    .map((c) => ({
      '@type': 'MenuSection',
      name: c.name,
      ...(c.description && { description: c.description }),
      hasMenuItem: getMenuItems()
        .filter((m) => m.category === c.id && m.available)
        .map((m) => ({
          '@type': 'MenuItem',
          name: m.name,
          description: m.description,
          url: `${origin}/menu/${m.id}`,
          offers: { '@type': 'Offer', price: String(m.price), priceCurrency: 'INR' },
        })),
    }))
    .filter((s) => s.hasMenuItem.length > 0),
});

const faqPage = () => ({
  '@type': 'FAQPage',
  // live FAQs (edited in Admin → FAQs), not the original file
  mainEntity: ((getSection('home.faq').faqs as { question: string; answer: string }[]) ?? []).map((f) => ({
    '@type': 'Question',
    name: f.question,
    acceptedAnswer: { '@type': 'Answer', text: f.answer },
  })),
});

const breadcrumbs = (origin: string, seo: PageSeo) => {
  const items = [{ name: 'Home', url: `${origin}/` }];
  if (seo.slug !== '/') items.push({ name: seo.breadcrumb || 'Page', url: `${origin}${seo.slug}` });
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
};

/** JSON-LD for a page, or null when the page has no structured data selected. */
export const buildPageJsonLd = (pageId: string, seo: PageSeo, origin: string): object | null => {
  if (seo.schema === 'none' || !SEO_PAGES.some((p) => p.id === pageId)) return null;
  const node =
    seo.schema === 'Restaurant'
      ? restaurant(origin)
      : seo.schema === 'Menu'
        ? menu(origin, seo.slug)
        : seo.schema === 'FAQPage'
          ? faqPage()
          : breadcrumbs(origin, seo);
  return { '@context': 'https://schema.org', ...node };
};

/** Automatic SEO for each menu item page (/menu/:id) from its real data. */
export const menuItemSeo = (id: string) => {
  const item = getMenuItems().find((m) => m.id === id);
  if (!item) return null;
  const desc = item.description.length > 155 ? `${item.description.slice(0, 152).trimEnd()}…` : item.description;
  return {
    title: `${item.name} | ${siteConfig.name} Burgers, Kannur`,
    description: desc,
    image: item.image,
  };
};

/* ───────────────── sitemap.xml & robots.txt ───────────────── */

const xmlEscape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const buildSitemap = (origin: string, pages: Record<string, PageSeo>, includeMenuItems = true): string => {
  const urls: { loc: string; priority: string }[] = [];
  SEO_PAGES.forEach((p) => {
    const s = pages[p.id];
    if (s && s.index && s.inSitemap) urls.push({ loc: `${origin}${s.slug === '/' ? '/' : s.slug}`, priority: p.id === 'home' ? '1.0' : '0.8' });
  });
  const menuOk = pages.menu?.index !== false;
  if (includeMenuItems && menuOk) {
    getMenuItems().filter((m) => m.available).forEach((m) => urls.push({ loc: `${origin}/menu/${m.id}`, priority: '0.6' }));
  }
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url>\n    <loc>${xmlEscape(u.loc)}</loc>\n    <priority>${u.priority}</priority>\n  </url>`),
    '</urlset>',
    '',
  ].join('\n');
};

/**
 * Pages hidden from Google are NOT disallowed here on purpose: Google must be
 * able to crawl a page to read its "noindex" tag. Only the admin is blocked.
 */
export const buildRobots = (origin: string): string =>
  ['User-agent: *', 'Allow: /', 'Disallow: /admin', '', `Sitemap: ${origin}/sitemap.xml`, ''].join('\n');
