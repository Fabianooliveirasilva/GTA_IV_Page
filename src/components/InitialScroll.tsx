import { useLayoutEffect } from 'react';

interface SavedScroll {
  scrollY?: number;
}

const savedScroll = (): number | undefined => {
  const state = window.history.state as SavedScroll | null;
  return typeof state?.scrollY === 'number' ? state.scrollY : undefined;
};

/**
 * Puts the page where the visitor left it: after a reload, at the saved position; opened with
 * `#scene`, at that scene. Browsers cannot do either themselves here: the scenes are rendered by
 * script, and GSAP's own scroll resets cancel the browser's restoration. It must be rendered
 * before any scene, so that scroll-driven animations are built at the right position and never
 * replay what the visitor has already passed.
 */
export function InitialScroll() {
  useLayoutEffect(() => {
    const remember = () => {
      const state = (window.history.state as SavedScroll | null) ?? {};
      try {
        window.history.replaceState({ ...state, scrollY: window.scrollY }, '');
      } catch {
        // Safari limits how often history can be written; the next pause saves the position.
      }
    };
    const onHide = () => {
      if (document.visibilityState === 'hidden') remember();
    };
    // Browsers do not reliably keep a history write made while the page is unloading, so the
    // position is saved shortly after each scroll comes to rest (one write per pause).
    let timer: number | undefined;
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(remember, 150);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', remember);
    document.addEventListener('visibilitychange', onHide);

    const saved = savedScroll();
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    const jump = () => {
      if (saved !== undefined) window.scrollTo(0, saved);
      else target?.scrollIntoView({ behavior: 'instant', block: 'start' });
    };
    if (saved !== undefined || target) {
      jump();
      const landed = window.scrollY;
      // Fonts change text heights; follow them unless the visitor has already moved on.
      void document.fonts?.ready.then(() => {
        if (Math.abs(window.scrollY - landed) < 2) jump();
      });
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', remember);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  return null;
}
