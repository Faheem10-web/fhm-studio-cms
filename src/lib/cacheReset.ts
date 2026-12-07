/**
 * One-time browser cache reset.
 * When CACHE_VERSION changes, every browser that opens the site clears the
 * data it saved for BB11 (localStorage, sessionStorage, Cache Storage and any
 * service worker) — once — before the app starts.
 * The admin sign-in cookie is not touched, and neither are old admin edits
 * that were saved only in this browser (bb11-cms-content-v1): the admin offers
 * to upload those to the server once.
 *
 * To clear all browsers again later: change CACHE_VERSION and redeploy.
 */
const CACHE_VERSION = '2026-12-02-1';
const KEY = 'bb11-cache-version';

try {
  if (localStorage.getItem(KEY) !== CACHE_VERSION) {
    const legacyEdits = localStorage.getItem('bb11-cms-content-v1');
    localStorage.clear();
    sessionStorage.clear();
    if (legacyEdits) localStorage.setItem('bb11-cms-content-v1', legacyEdits);
    localStorage.setItem(KEY, CACHE_VERSION);
    if ('caches' in window) caches.keys().then((ks) => ks.forEach((k) => caches.delete(k))).catch(() => {});
    navigator.serviceWorker?.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
  }
} catch {
  /* storage blocked (private mode) — nothing to clear */
}
