import { useSyncExternalStore } from 'react';
import { getSchema, type SectionValues } from './schema';

/**
 * Content store.
 * The server (/api/content, saved in server/data/content.json) is the single
 * source of truth, so a change made in the admin shows for every visitor on
 * every device. This browser keeps a copy only to paint fast on the next visit.
 *
 * saveSection/resetSection stay synchronous for callers: the change shows
 * instantly, is sent to the server in the background, and is undone (with a
 * "bb11-save-error" event the admin turns into a toast) if the server refuses.
 */

const CACHE_KEY = 'bb11-cms-cache-v2';
/** edits saved only in a browser, from before server saving existed */
export const LEGACY_KEY = 'bb11-cms-content-v1';
const ACTIVITY_KEY = 'bb11-cms-activity-v1';

export interface ActivityEntry {
  id: string;
  key: string;
  action: 'save' | 'reset';
  at: number;
}

/** Records every save/reset (kept on this device, newest first, max 300). */
const logActivity = (key: string, action: ActivityEntry['action']) => {
  try {
    const list: ActivityEntry[] = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]');
    list.unshift({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, key, action, at: Date.now() });
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(list.slice(0, 300)));
  } catch {
    /* activity is best-effort; never block a save */
  }
};

export const getActivity = (): ActivityEntry[] => {
  try {
    return JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]');
  } catch {
    return [];
  }
};

export const clearActivity = () => {
  try {
    localStorage.removeItem(ACTIVITY_KEY);
  } catch {
    /* ignore */
  }
  emit();
};

type All = Record<string, SectionValues>;

const readJson = (key: string): All => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as All) : {};
  } catch {
    return {};
  }
};

const writeCache = () => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* cache is only a speed-up; the server has the real copy */
  }
};

let cache: All = typeof window !== 'undefined' ? readJson(CACHE_KEY) : {};
let version = 0;
const listeners = new Set<() => void>();

const emit = () => {
  version++;
  listeners.forEach((l) => l());
};

/* ───────── Server sync ───────── */

let loadedFromServer = false;
let lastLoad = 0;
/** keys with a save still on its way to the server (don't overwrite them on reload) */
const pending = new Map<string, number>();

/** Fetch the live content from the server (website + admin). */
export const loadContent = async (): Promise<boolean> => {
  try {
    const r = await fetch('/api/content', { credentials: 'same-origin', cache: 'no-store' });
    if (!r.ok) return false;
    const d = (await r.json()) as { items?: All };
    const items = d.items ?? {};
    // keep any change that is still being sent
    for (const k of pending.keys()) {
      if (k in cache) items[k] = cache[k];
      else delete items[k];
    }
    cache = items;
    loadedFromServer = true;
    lastLoad = Date.now();
    writeCache();
    emit();
    return true;
  } catch {
    return false;
  }
};

export const isContentLoaded = () => loadedFromServer;

const saveError = (message: string) => {
  window.dispatchEvent(new CustomEvent('bb11-save-error', { detail: message }));
};

const send = (key: string, values: SectionValues | null, previous: SectionValues | undefined) => {
  const n = (pending.get(key) ?? 0) + 1;
  pending.set(key, n);
  const done = () => {
    if (pending.get(key) === n) pending.delete(key);
  };
  fetch(`/api/content/${encodeURIComponent(key)}`, {
    method: values ? 'PUT' : 'DELETE',
    credentials: 'same-origin',
    headers: values ? { 'Content-Type': 'application/json' } : undefined,
    body: values ? JSON.stringify({ values }) : undefined,
  })
    .then(async (r) => {
      if (r.ok) return done();
      const d = (await r.json().catch(() => ({}))) as { error?: string };
      throw new Error(
        r.status === 401
          ? 'You were signed out, so the change was not saved. Please sign in again.'
          : r.status === 413
            ? 'That is too large to save. Try a smaller image.'
            : d.error ?? 'Could not save to the website.',
      );
    })
    .catch((e: unknown) => {
      done();
      // undo this change only if nothing newer replaced it
      if (pending.has(key)) return;
      const next = { ...cache };
      if (previous) next[key] = previous;
      else delete next[key];
      cache = next;
      writeCache();
      emit();
      saveError(e instanceof Error && e.message !== 'Failed to fetch' ? e.message : 'Could not reach the server, so the change was not saved.');
    });
};

if (typeof window !== 'undefined') {
  // Another tab of this browser changed content: show it here too
  window.addEventListener('storage', (e) => {
    if (e.key === CACHE_KEY) {
      cache = readJson(CACHE_KEY);
      emit();
    }
  });
  // Coming back to the tab: pick up changes made elsewhere (at most every 30s)
  window.addEventListener('focus', () => {
    if (Date.now() - lastLoad > 30000) loadContent();
  });
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Section content = original defaults, overlaid with saved edits */
export const getSection = (id: string): SectionValues => {
  const schema = getSchema(id);
  return { ...(schema?.defaults ?? {}), ...(cache[id] ?? {}) };
};

export const hasEdits = (id: string) => !!cache[id];

export type SaveResult = { ok: true } | { ok: false; error: string };

export const saveSection = (id: string, values: SectionValues): SaveResult => {
  const previous = cache[id];
  cache = { ...cache, [id]: values };
  writeCache();
  logActivity(id, 'save');
  emit();
  send(id, values, previous);
  return { ok: true };
};

export const resetSection = (id: string): SaveResult => {
  const previous = cache[id];
  const next = { ...cache };
  delete next[id];
  cache = next;
  writeCache();
  logActivity(id, 'reset');
  emit();
  send(id, null, previous);
  return { ok: true };
};

/* ───────── Undo support ───────── */

export type ContentSnapshot = Readonly<Record<string, SectionValues>>;

/** Copy of all saved content right now (cheap: sections are replaced, never mutated) */
export const snapshotContent = (): ContentSnapshot => ({ ...cache });

/** Put content back exactly as it was in the snapshot (only changed sections are saved) */
export const restoreContent = (snap: ContentSnapshot): SaveResult => {
  const ids = new Set([...Object.keys(cache), ...Object.keys(snap)]);
  for (const id of ids) {
    if (cache[id] === snap[id]) continue;
    const r = id in snap ? saveSection(id, snap[id]) : resetSection(id);
    if (!r.ok) return r;
  }
  return { ok: true };
};

/* ───────── Old browser-only edits (one-time move to the server) ───────── */

export const getLegacyEdits = (): All | null => {
  const all = readJson(LEGACY_KEY);
  return Object.keys(all).length ? all : null;
};

/** Upload this browser's old edits to the server so everyone sees them. */
export const uploadLegacyEdits = async (): Promise<string | null> => {
  const items = getLegacyEdits();
  if (!items) return null;
  try {
    const r = await fetch('/api/content/import', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    if (!r.ok) {
      const d = (await r.json().catch(() => ({}))) as { error?: string };
      return r.status === 401 ? 'Please sign in again, then try once more.' : r.status === 413 ? 'The changes are too large to upload in one go.' : d.error ?? 'Could not upload the changes.';
    }
    localStorage.removeItem(LEGACY_KEY);
    await loadContent();
    return null;
  } catch {
    return 'Could not reach the server.';
  }
};

export const discardLegacyEdits = () => {
  try {
    localStorage.removeItem(LEGACY_KEY);
  } catch {
    /* ignore */
  }
  emit();
};

/** React hook: live section content */
export const useSection = <T extends SectionValues = SectionValues>(id: string): T => {
  useSyncExternalStore(subscribe, () => version, () => version);
  return getSection(id) as T;
};

/** Re-render when any section changes (admin lists) */
export const useContentVersion = () => useSyncExternalStore(subscribe, () => version, () => version);
