import type { RefObject } from 'react';
import { QUERIES } from '../animation/breakpoints.ts';
import { gsap, useGSAP } from '../animation/registerPlugins.ts';
import { useMotion } from '../app/motion-context.ts';

export interface MotionEnv {
  isDesktop: boolean;
  /** False on screens too short to pin; scenes then show their static layout. */
  canPin: boolean;
}

/** Must be a module-level function, so the scene is only rebuilt when the motion setup changes. */
export type BuildTimeline = (scope: HTMLElement, env: MotionEnv) => void;

/** True only when the element is certainly outside the viewport. */
function offScreen(element: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect();
  return bottom < 0 || top >= window.innerHeight;
}

/**
 * Builds a scene's animation per breakpoint, and nothing at all in reduced motion. A scene on
 * screen is built at once, so it never shows its end state first. The others each wait for a task
 * of their own: built together they block the main thread for the whole startup.
 */
export function useSceneTimeline(scope: RefObject<HTMLElement | null>, build: BuildTimeline): void {
  const { mode } = useMotion();

  useGSAP(
    () => {
      const element = scope.current;
      if (mode === 'reduced' || !element) return;

      const media = gsap.matchMedia();
      const start = () => {
        media.add(
          { desktop: QUERIES.desktop, mobile: QUERIES.mobile, short: QUERIES.short },
          (context) =>
            build(element, {
              isDesktop: Boolean(context.conditions?.['desktop']),
              canPin: !context.conditions?.['short'],
            }),
          element,
        );
      };

      let pending: number | undefined;
      if (offScreen(element)) pending = window.setTimeout(start, 0);
      else start();

      return () => {
        window.clearTimeout(pending);
        media.revert();
      };
    },
    { scope, dependencies: [mode, build], revertOnUpdate: true },
  );
}
