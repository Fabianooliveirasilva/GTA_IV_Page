import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { QUERIES } from '../animation/breakpoints.ts';
import { useMediaQuery } from '../hooks/useMediaQuery.ts';
import { MotionContext, type MotionState } from './motion-context.ts';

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

export function MotionProvider({ children }: { children: ReactNode }) {
  const systemReduced = useMediaQuery(QUERIES.reduce);
  const [userReduced, setUserReduced] = useState(readPreference);
  const mode = systemReduced || userReduced ? 'reduced' : 'full';

  useLayoutEffect(() => {
    document.documentElement.dataset['motion'] = mode;
  }, [mode]);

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

  return <MotionContext.Provider value={state}>{children}</MotionContext.Provider>;
}
