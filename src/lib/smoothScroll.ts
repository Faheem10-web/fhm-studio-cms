import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

/**
 * Lenis smooth scrolling for the whole site (public website + admin).
 * - Nested scroll areas (drawers, modals, dropdowns) keep their own native scroll.
 * - Skipped for people who prefer reduced motion.
 */

let lenis: Lenis | null = null;

export const startSmoothScroll = () => {
  if (lenis || typeof window === 'undefined') return lenis;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  lenis = new Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // gentle ease-out
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.2,
    allowNestedScroll: true,
    // never hijack scrolling inside overlays or anything marked data-lenis-prevent
    prevent: (node) =>
      !!node.closest(
        '[data-lenis-prevent], [role="dialog"], [role="listbox"], .ad-select-list, .ad-scroll, .overflow-y-auto, .overflow-auto',
      ),
  });

  const raf = (time: number) => {
    lenis?.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);

  // Follow the site's own scroll locks (cart drawer, modals, mobile menu set body overflow: hidden)
  const sync = () => (document.body.style.overflow === 'hidden' ? lenis?.stop() : lenis?.start());
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['style'] });
  sync();
  return lenis;
};

/** Jump to the top instantly (route changes) */
export const scrollToTopNow = () => {
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
};

/** Pause while a full-screen overlay is open; resume afterwards */
export const setSmoothScrollPaused = (paused: boolean) => {
  if (!lenis) return;
  if (paused) lenis.stop();
  else lenis.start();
};

export const getLenis = () => lenis;

/** Smoothly scroll the page to a position (uses Lenis when active) */
export const smoothScrollTo = (top: number) => {
  if (lenis) lenis.scrollTo(top, { duration: 0.9 });
  else window.scrollTo({ top, behavior: 'smooth' });
};
