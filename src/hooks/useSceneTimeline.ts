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

/** Builds a scene's animation per breakpoint, and nothing at all in reduced motion. */
export function useSceneTimeline(scope: RefObject<HTMLElement | null>, build: BuildTimeline): void {
  const { mode } = useMotion();

  useGSAP(
    () => {
      const element = scope.current;
      if (mode === 'reduced' || !element) return;

      const media = gsap.matchMedia();
      media.add(
        { desktop: QUERIES.desktop, mobile: QUERIES.mobile, short: QUERIES.short },
        (context) =>
          build(element, {
            isDesktop: Boolean(context.conditions?.['desktop']),
            canPin: !context.conditions?.['short'],
          }),
        element,
      );
      return () => media.revert();
    },
    { scope, dependencies: [mode, build], revertOnUpdate: true },
  );
}
