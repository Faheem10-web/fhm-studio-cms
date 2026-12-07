export interface IntroConfig {
  title: string;
  subtitle: string;
  steps: string[];
  /** Optional custom scene instead of the default pulsing icon */
  art?: 'seoSearch';
}

/**
 * Welcome loader copy, keyed by nav item id.
 * Only the SEO Manager uses the loader; other sections open instantly.
 */
export const intros: Record<string, IntroConfig> = {
  seo: {
    art: 'seoSearch',
    title: 'Welcome to SEO Manager',
    subtitle: 'Checking how Google sees your website…',
    steps: [
      'Reading page titles',
      'Checking descriptions',
      'Looking for share previews',
      'Scanning structured data',
      'Looking for a sitemap',
      'Checking robots.txt',
    ],
  },
};
