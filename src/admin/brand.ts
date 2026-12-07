/**
 * Dashboard brand. Change these to rebrand the whole admin workspace.
 * The logo file lives in /public (swap fhm-logo.svg for your own logo).
 */
export const BRAND = {
  /** full product name, e.g. sidebar, titles, welcome screen */
  name: 'FHM Studio',
  /** first word of the name (the second word is coloured in the sidebar) */
  first: 'FHM',
  second: 'Studio',
  /** short mark on small badges */
  mark: 'FHM',
  /** line under the name */
  tagline: 'Website manager',
  logo: '/fhm-logo.svg',
} as const;
