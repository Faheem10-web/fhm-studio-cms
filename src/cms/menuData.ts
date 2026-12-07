import { menuItems as defaultItems } from '../data/menu';
import type { MenuItem, MenuCategory } from '../types/menu';
import { getSection, saveSection, resetSection, useContentVersion, type SaveResult } from './store';
import type { ListItem, SectionValues } from './schema';

/**
 * Live menu data: products (edited in Admin → Menu) and categories
 * (edited in Pages → Menu → Category Tabs). Falls back to the original data.
 */

const ITEMS_KEY = 'menu.items';

export const getMenuItems = (): MenuItem[] =>
  ((getSection(ITEMS_KEY) as unknown as { items?: MenuItem[] }).items ?? defaultItems);

export const useMenuItems = (): MenuItem[] => {
  useContentVersion();
  return getMenuItems();
};

export const saveMenuItems = (items: MenuItem[]): SaveResult =>
  saveSection(ITEMS_KEY, { items } as unknown as SectionValues);

export const resetMenuItems = (): SaveResult => resetSection(ITEMS_KEY);

export const getCategories = (): MenuCategory[] => {
  const c = getSection('menu.categories');
  const list = ((c.items as ListItem[]) ?? []).filter((it) => it.slug && it.name);
  return [
    {
      id: 'all',
      slug: 'all',
      name: String(c.allName ?? 'All Items'),
      image: String(c.allImage ?? ''),
      description: String(c.allDescription ?? ''),
    },
    ...list.map((it) => ({ id: it.slug, slug: it.slug, name: it.name, image: it.image, description: it.description })),
  ];
};

export const useCategories = (): MenuCategory[] => {
  useContentVersion();
  return getCategories();
};

/** Turn a name into a URL-safe category id */
export const toSlug = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
