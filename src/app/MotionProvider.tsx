import { useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { QUERIES } from '../animation/breakpoints.ts';
import {
  SMOOTH_SCROLL_QUERY,
  smoothScrollWanted,
  startSmoothScroll,
} from '../animation/smoothScroll.ts';
import { FEATURES } from '../config/features.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { MotionContext, type MotionMode, type MotionState } from './motion-context.ts';

const STORAGE_KEY = 'vc:reduce-effects';

/** A local preference only: no cookie, nothing leaves the browser. */
function readPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

function savePreference(value: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // Storage blocked: the choice lasts for this visit.
  }
}

/**
 * Rendered before every scene, so the attribute (which the pinned layout depends on) is in place
 * before any scene builds its animation or the page is scrolled to its saved position.
 */
function MotionAttribute({ mode }: { mode: MotionMode }) {
  useLayoutEffect(() => {
    document.documentElement.dataset['motion'] = mode;
  }, [mode]);
  return null;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const systemReduced = useMediaQuery(QUERIES.reduce);
  const [userReduced, setUserReduced] = useState(readPreference);
  const mode = systemReduced || userReduced ? 'reduced' : 'full';
  const finePointerDesktop = useMediaQuery(SMOOTH_SCROLL_QUERY);
  const smooth = smoothScrollWanted({
    flag: FEATURES.smoothScroll,
    search: window.location.search,
    mode,
    finePointerDesktop,
  });

  // Lenis is a separate chunk, requested only when smoothing is wanted.
  useEffect(() => {
    if (!smooth) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    void startSmoothScroll().then((dispose) => {
      if (cancelled) dispose();
      else stop = dispose;
    });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, [smooth]);

  const state = useMemo<MotionState>(
    () => ({
      mode,
      systemReduced,
      toggleReducedEffects: () => {
        setUserReduced(!userReduced);
        savePreference(!userReduced);
      },
    }),
    [mode, systemReduced, userReduced],
  );

  return (
    <MotionContext.Provider value={state}>
      <MotionAttribute mode={mode} />
      {children}
    </MotionContext.Provider>
  );
}
