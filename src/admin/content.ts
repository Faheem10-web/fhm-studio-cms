/**
 * Read-only inventory of the public website, built from the real data files
 * and component structure. This is the map the CMS schema will be built from.
 */
import { menuItems } from '../data/menu';
import { categories } from '../data/categories';
import { campaigns } from '../data/campaigns';
import { faqs } from '../data/faqs';
import { testimonials } from '../data/testimonials';
import { siteConfig } from '../data/site';

export { menuItems, categories, campaigns, faqs, testimonials, siteConfig };

/** Real menu categories (excludes the virtual "All Items" filter). */
export const realCategories = categories.filter((c) => c.id !== 'all');

export interface PageSection {
  name: string;
  component: string;
  /** What the section holds, for the editor preview */
  contains: string;
  /** CMS section id when the section is editable */
  cmsId?: string;
}

export interface SitePage {
  id: string;
  name: string;
  route: string;
  sections: PageSection[];
}

export const sitePages: SitePage[] = [
  {
    id: 'home',
    name: 'Home',
    route: '/',
    sections: [
      { name: 'Hero', component: 'Hero', contains: 'Headline, buttons and burger slider', cmsId: 'home.hero' },
      { name: 'Featured Burgers', component: 'FeaturedBurgers', contains: 'Heading and featured menu items', cmsId: 'home.featured' },
      { name: 'Signature Burgers', component: 'SignatureBurgers', contains: 'Heading and signature menu items', cmsId: 'home.signature' },
      { name: 'Brand Story', component: 'BrandStory', contains: 'Story text, imagery and CTA', cmsId: 'home.brandStory' },
      { name: 'Stamp Club Card', component: 'StampClubCard', contains: 'Loyalty card copy and stamps', cmsId: 'home.stampClub' },
      { name: 'Testimonials', component: 'Testimonials', contains: 'Guest review cards', cmsId: 'home.testimonials' },
      { name: 'FAQ', component: 'FAQSection', contains: 'Question and answer accordion', cmsId: 'home.faq' },
      { name: 'Final CTA', component: 'FinalCTA', contains: 'Closing headline and buttons', cmsId: 'home.finalCta' },
    ],
  },
  {
    id: 'menu',
    name: 'Menu',
    route: '/menu',
    sections: [
      { name: 'Page Hero', component: 'Menu', contains: 'Intro heading and text', cmsId: 'menu.hero' },
      { name: 'Category Tabs', component: 'MenuCategoryTabs', contains: 'Category labels and images', cmsId: 'menu.categories' },
      { name: 'Category Banner', component: 'Menu', contains: 'Selected category description', cmsId: 'menu.categories' },
      { name: 'Search & Sort', component: 'MenuFilters', contains: 'Filter labels and sort options', cmsId: 'auto' },
      { name: 'Menu Grid', component: 'MenuGrid', contains: 'All menu product cards', cmsId: 'link:/admin/menu' },
    ],
  },
  {
    id: 'about',
    name: 'Our Story',
    route: '/about',
    sections: [
      { name: 'Hero', component: 'About', contains: 'Page heading and intro', cmsId: 'about.hero' },
      { name: 'The Smash Philosophy', component: 'About', contains: 'Editorial text and image', cmsId: 'about.method' },
      { name: 'Bun & Sauces', component: 'About', contains: 'Editorial text and image', cmsId: 'about.foundation' },
      { name: 'Pillars Grid', component: 'About', contains: 'Promise cards', cmsId: 'about.pillars' },
      { name: 'Menu CTA', component: 'About', contains: 'Closing CTA', cmsId: 'about.cta' },
    ],
  },
  {
    id: 'gallery',
    name: 'Gallery',
    route: '/gallery',
    sections: [
      { name: 'Gallery Header', component: 'Gallery', contains: 'Heading and intro', cmsId: 'gallery.header' },
      { name: 'Filter Pills', component: 'Gallery', contains: 'Gallery categories', cmsId: 'gallery.grid' },
      { name: 'Editorial Grid', component: 'Gallery', contains: 'Gallery images, captions and alt text', cmsId: 'gallery.grid' },
    ],
  },
  {
    id: 'offers',
    name: 'Offers',
    route: '/offers',
    sections: [
      { name: 'Page Header', component: 'Offers', contains: 'Heading and intro', cmsId: 'offers.header' },
      { name: 'Disclaimer Notice', component: 'Offers', contains: 'Offer disclaimer copy', cmsId: 'offers.notice' },
      { name: 'Campaigns Grid', component: 'Offers', contains: 'Campaign cards', cmsId: 'offers.campaigns' },
    ],
  },
  {
    id: 'contact',
    name: 'Contact',
    route: '/contact',
    sections: [
      { name: 'Page Header', component: 'Contact', contains: 'Heading and intro', cmsId: 'contact.header' },
      { name: 'Contact Cards', component: 'Contact', contains: 'Phone, email, address and hours', cmsId: 'contact.cards' },
      { name: 'Map', component: 'Contact', contains: 'Location map visual', cmsId: 'contact.map' },
      { name: 'Contact Form', component: 'Contact', contains: 'Form labels and messages', cmsId: 'contact.form' },
    ],
  },
  {
    id: 'order',
    name: 'Order / Cart',
    route: '/order',
    sections: [
      { name: 'Order Mode', component: 'Order', contains: 'Pickup / delivery switcher', cmsId: 'order.page' },
      { name: 'Guest Details', component: 'Order', contains: 'Form labels', cmsId: 'order.page' },
      { name: 'Order Summary', component: 'Order', contains: 'Items, promo code and totals', cmsId: 'order.page' },
      { name: 'Confirmation', component: 'Order', contains: 'Confirmation dialog copy', cmsId: 'order.page' },
    ],
  },
];

export const sharedRegions = [
  { name: 'Announcement Bar', contains: 'Message and link at the very top', cmsId: 'announcement' },
  { name: 'Footer', contains: 'Logo, tagline, buttons, column headings, social links', cmsId: 'footer' },
  { name: 'Floating WhatsApp', contains: 'Show/hide, number and ready-made message', cmsId: 'whatsapp' },
  { name: 'Business Details', contains: 'Phone, email, address and hours used everywhere', cmsId: 'business' },
];

/** Gallery images shipped in /public/images/gallery */
const galleryImages = Array.from({ length: 8 }, (_, i) => `/images/gallery/gallery-${i + 1}.jpg`);
const lifestyleImages = [1, 2, 3].map((i) => `/images/lifestyle/lifestyle-${i}.jpg`);

export interface MediaRef {
  src: string;
  usedIn: string[];
}

/** Every image referenced by site data, with where it is used. */
export const mediaInventory: MediaRef[] = (() => {
  const map = new Map<string, Set<string>>();
  const add = (src: string, where: string) => {
    if (!src) return;
    if (!map.has(src)) map.set(src, new Set());
    map.get(src)!.add(where);
  };
  menuItems.forEach((m) => add(m.image, `Menu · ${m.name}`));
  realCategories.forEach((c) => add(c.image, `Category · ${c.name}`));
  campaigns.forEach((c) => add(c.image, `Offer · ${c.title}`));
  galleryImages.forEach((g) => add(g, 'Gallery'));
  lifestyleImages.forEach((g) => add(g, 'Lifestyle'));
  add('/fhm/hero/hero-main.svg', 'Home · Hero');
  return Array.from(map, ([src, set]) => ({ src, usedIn: Array.from(set) }));
})();

/**
 * Real SEO state today: no public route sets its own <title> or description,
 * so every page inherits the defaults from index.html.
 */
export const seoDefaults = {
  // Mirrors the <title> and meta description currently in index.html
  title: 'BB11 | Burgers. Built Different.',
  description:
    'BB11 is an artisanal smash burger brand built for big cravings. Enjoy gourmet smash burgers, crispy chicken, hand-cut loaded fries, and signature shakes in Kannur & Kerala.',
  perPageMeta: false,
};
