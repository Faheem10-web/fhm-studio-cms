import { getSection, saveSection, useContentVersion, snapshotContent, restoreContent, type SaveResult } from './store';
import { sectionSchemas, type ListItem, type SectionValues } from './schema';
import { getMenuItems, saveMenuItems } from './menuData';

/**
 * Media library (uploads kept with the content store) and
 * "replace this image everywhere" across sections and menu items.
 */

export interface LibraryImage {
  id: string;
  src: string; // data URL until media storage (Cloudinary) is connected
  name: string;
  w: number;
  h: number;
  at: number;
}

const LIB_KEY = 'media.library';

export const getLibrary = (): LibraryImage[] =>
  ((getSection(LIB_KEY) as unknown as { items?: LibraryImage[] }).items ?? []);

export const useLibrary = (): LibraryImage[] => {
  useContentVersion();
  return getLibrary();
};

export const addToLibrary = (imgs: Omit<LibraryImage, 'id' | 'at'>[]): SaveResult => {
  const now = Date.now();
  const items = [
    ...imgs.map((m, i) => ({ ...m, id: `img-${now}-${i}`, at: now })),
    ...getLibrary(),
  ];
  return saveSection(LIB_KEY, { items } as unknown as SectionValues);
};

export const removeFromLibrary = (id: string): SaveResult =>
  saveSection(LIB_KEY, { items: getLibrary().filter((m) => m.id !== id) } as unknown as SectionValues);

/** Where an image is used (count of places) */
export const usageCount = (src: string): number => {
  let n = 0;
  sectionSchemas.forEach((schema) => {
    const v = getSection(schema.id);
    schema.fields.forEach((f) => f.type === 'image' && v[f.key] === src && n++);
    schema.lists?.forEach((l) => {
      const keys = l.fields.filter((f) => f.type === 'image').map((f) => f.key);
      ((v[l.key] as ListItem[]) ?? []).forEach((it) => keys.forEach((k) => it[k] === src && n++));
    });
  });
  getMenuItems().forEach((m) => m.image === src && n++);
  return n;
};

export interface RemovePlan {
  /** list cards that will be deleted (e.g. gallery photos) */
  cards: string[];
  /** single fields that go back to their original image */
  restored: string[];
  /** menu items that lose their photo (item stays on the menu) */
  menuItems: string[];
  /** places that can't be changed (required, already original, or list minimum) */
  blocked: string[];
}

/** Work out what removing an image would do, without changing anything */
export const planRemoveImage = (src: string): RemovePlan => {
  const plan: RemovePlan = { cards: [], restored: [], menuItems: [], blocked: [] };
  sectionSchemas.forEach((schema) => {
    const v = getSection(schema.id);
    schema.fields.forEach((f) => {
      if (f.type !== 'image' || v[f.key] !== src) return;
      const original = schema.defaults[f.key];
      if (typeof original === 'string' && original && original !== src) plan.restored.push(`${schema.name} · ${f.label}`);
      else plan.blocked.push(`${schema.name} · ${f.label}`);
    });
    schema.lists?.forEach((l) => {
      const keys = l.fields.filter((f) => f.type === 'image').map((f) => f.key);
      const items = (v[l.key] as ListItem[]) ?? [];
      const hits = items.filter((it) => keys.some((k) => it[k] === src));
      const canRemove = Math.max(0, items.length - (l.min ?? 0));
      hits.forEach((it, i) => {
        const label = `${schema.name} · ${it[l.titleKey] || l.itemLabel}`;
        if (i < canRemove) plan.cards.push(label);
        else plan.blocked.push(`${label} (at least ${l.min} needed)`);
      });
    });
  });
  getMenuItems().forEach((m) => m.image === src && plan.menuItems.push(m.name));
  return plan;
};

/** Remove an image from the website following planRemoveImage */
export const removeImageEverywhere = (src: string): { ok: boolean; error?: string } => {
  for (const schema of sectionSchemas) {
    const v = getSection(schema.id);
    let changed = false;
    const next: SectionValues = { ...v };
    schema.fields.forEach((f) => {
      if (f.type !== 'image' || v[f.key] !== src) return;
      const original = schema.defaults[f.key];
      if (typeof original === 'string' && original && original !== src) {
        next[f.key] = original;
        changed = true;
      }
    });
    schema.lists?.forEach((l) => {
      const keys = l.fields.filter((f) => f.type === 'image').map((f) => f.key);
      const items = (v[l.key] as ListItem[]) ?? [];
      let canRemove = Math.max(0, items.length - (l.min ?? 0));
      const kept = items.filter((it) => {
        if (canRemove > 0 && keys.some((k) => it[k] === src)) {
          canRemove--;
          return false;
        }
        return true;
      });
      if (kept.length !== items.length) {
        next[l.key] = kept;
        changed = true;
      }
    });
    if (changed) {
      const r = saveSection(schema.id, next);
      if (!r.ok) return { ok: false, error: r.error };
    }
  }
  const menu = getMenuItems();
  if (menu.some((m) => m.image === src)) {
    const r = saveMenuItems(menu.map((m) => (m.image === src ? { ...m, image: '' } : m)));
    if (!r.ok) return { ok: false, error: r.error };
  }
  return { ok: true };
};

/** true when removing would change something (false = image is required everywhere it is used) */
export const canRemoveImage = (src: string): boolean => {
  const p = planRemoveImage(src);
  return p.cards.length + p.restored.length + p.menuItems.length > 0;
};

/**
 * Remove several images in one go. Returns an undo that puts every
 * section and menu item back exactly as it was before.
 */
export const removeImagesEverywhere = (
  srcs: string[],
): { ok: boolean; removed: number; places: number; skipped: number; error?: string; undo: () => SaveResult } => {
  const before = snapshotContent();
  let removed = 0, places = 0, skipped = 0;
  for (const src of srcs) {
    const p = planRemoveImage(src);
    const n = p.cards.length + p.restored.length + p.menuItems.length;
    if (!n) {
      skipped++;
      continue;
    }
    const r = removeImageEverywhere(src);
    if (!r.ok) {
      restoreContent(before);
      return { ok: false, removed: 0, places: 0, skipped, error: r.error, undo: () => ({ ok: true }) };
    }
    removed++;
    places += n;
  }
  return { ok: true, removed, places, skipped, undo: () => restoreContent(before) };
};

/** Unique images currently used on the website (for the picker) */
export const siteImages = (): string[] => {
  const set = new Set<string>();
  sectionSchemas.forEach((schema) => {
    const v = getSection(schema.id);
    schema.fields.forEach((f) => {
      const val = v[f.key];
      if (f.type === 'image' && typeof val === 'string' && val) set.add(val);
    });
    schema.lists?.forEach((l) => {
      const keys = l.fields.filter((f) => f.type === 'image').map((f) => f.key);
      ((v[l.key] as ListItem[]) ?? []).forEach((it) => keys.forEach((k) => it[k] && set.add(it[k])));
    });
  });
  getMenuItems().forEach((m) => m.image && set.add(m.image));
  return Array.from(set);
};

/** Swap one image for another in every section, list card and menu item */
export const replaceImageEverywhere = (oldSrc: string, newSrc: string): { ok: boolean; count: number; error?: string } => {
  let count = 0;
  for (const schema of sectionSchemas) {
    const v = getSection(schema.id);
    let changed = false;
    const next: SectionValues = { ...v };
    schema.fields.forEach((f) => {
      if (f.type === 'image' && v[f.key] === oldSrc) {
        next[f.key] = newSrc;
        changed = true;
        count++;
      }
    });
    schema.lists?.forEach((l) => {
      const keys = l.fields.filter((f) => f.type === 'image').map((f) => f.key);
      const items = (v[l.key] as ListItem[]) ?? [];
      let listChanged = false;
      const updated = items.map((it) => {
        const copy = { ...it };
        keys.forEach((k) => {
          if (copy[k] === oldSrc) {
            copy[k] = newSrc;
            listChanged = true;
            count++;
          }
        });
        return copy;
      });
      if (listChanged) {
        next[l.key] = updated;
        changed = true;
      }
    });
    if (changed) {
      const r = saveSection(schema.id, next);
      if (!r.ok) return { ok: false, count, error: r.error };
    }
  }
  const menu = getMenuItems();
  if (menu.some((m) => m.image === oldSrc)) {
    const r = saveMenuItems(menu.map((m) => (m.image === oldSrc ? (count++, { ...m, image: newSrc }) : m)));
    if (!r.ok) return { ok: false, count, error: r.error };
  }
  return { ok: true, count };
};
