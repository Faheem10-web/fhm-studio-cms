import type { Field } from '../schema';

/** Small builders to keep section definitions readable */
export const text = (key: string, label: string, group?: string, hint?: string): Field => ({ key, label, type: 'text', group, hint });
export const area = (key: string, label: string, group?: string, hint?: string): Field => ({ key, label, type: 'textarea', group, hint });
export const image = (key: string, label: string, group?: string, hint?: string): Field => ({ key, label, type: 'image', group, hint });
export const link = (key: string, label: string, group?: string, hint?: string): Field => ({ key, label, type: 'link', group, hint });
export const toggle = (key: string, label: string, group?: string, hint?: string): Field => ({ key, label, type: 'toggle', group, hint });

/** Badge + title + subtitle used by most sections */
export const heading = (group = 'Heading'): Field[] => [
  text('badge', 'Badge', group),
  text('title', 'Heading', group),
  area('subtitle', 'Paragraph', group),
];

/** A button label + destination pair */
export const button = (prefix: string, label: string, group = 'Buttons'): Field[] => [
  text(`${prefix}Label`, label, group),
  link(`${prefix}Url`, `${label} goes to`, group),
];

/** Give list items stable ids */
export const withIds = <T extends Record<string, unknown>>(items: T[], prefix: string) =>
  items.map((it, i) => {
    const out: Record<string, string> = { id: `${prefix}-${i + 1}` };
    Object.entries(it).forEach(([k, v]) => (out[k] = String(v ?? '')));
    return out;
  });
