import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { QUERIES } from '../animation/breakpoints.ts';
import {
  SMOOTH_SCROLL_QUERY,
  smoothScrollWanted,
  startSmoothScroll,
} from '../animation/smoothScroll.ts';
import { FEATURES } from '../config/features.ts';
import { SCENES } from '../config/scenes.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { isWeakDevice } from '../utils/device.ts';
import { MotionContext, type MotionMode, type MotionState } from './motion-context.ts';

const STORAGE_KEY = 'vc:reduce-effects';

/** A local preference only: no cookie, nothing leaves the browser. */
function readPreference(): boolean | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === null ? null : stored === 'true';
  } catch {
    return null;
  }
}

function savePreference(value: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(value));
  } catch {
    // Storage blocked: the choice lasts for this visit.
  }
}

/** The scene the visitor is at: the one whose anchor (its composed position) is nearest. */
function nearestScene(): HTMLElement | undefined {
  let nearest: HTMLElement | undefined;
  let distance = Infinity;
  for (const scene of SCENES) {
    const element = document.getElementById(scene.id);
    if (!element) continue;
    const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
    const gap = Math.abs(element.getBoundingClientRect().top - margin);
    if (gap < distance) {
      distance = gap;
      nearest = element;
    }
  }
  return nearest;
}

/**
 * Rendered before every scene, so the attribute (which the pinned layout depends on) is in place
 * before any scene builds its animation or the page is scrolled to its saved position. Switching
 * modes changes the page height (pins come and go), so the visitor is kept on the same scene.
 */
function MotionAttribute({ mode }: { mode: MotionMode }) {
  const previous = useRef<MotionMode | undefined>(undefined);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const switching = previous.current !== undefined && previous.current !== mode;
    previous.current = mode;
    const anchor = switching ? nearestScene() : undefined;
    root.dataset['motion'] = mode;
    anchor?.scrollIntoView({ behavior: 'instant', block: 'start' });
  }, [mode]);
  return null;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const systemReduced = useMediaQuery(QUERIES.reduce);
  // null: the visitor has not chosen yet.
  const [preference, setPreference] = useState(readPreference);
  const userReduced = preference === true;
  const [weakDevice] = useState(() => isWeakDevice(navigator));
  const suggestReduced = weakDevice && preference === null && !systemReduced;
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
      suggestReduced,
      toggleReducedEffects: () => {
        setPreference(!userReduced);
        savePreference(!userReduced);
      },
    }),
    [mode, systemReduced, suggestReduced, userReduced],
  );

  return (
    <MotionContext.Provider value={state}>
      <MotionAttribute mode={mode} />
      {children}
    </MotionContext.Provider>
  );
}
