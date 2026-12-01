import type { MotionEnv } from '../hooks/useSceneTimeline.ts';

/** One scrubbed trigger over a whole pinned wrapper; the timeline's duration 1 equals the pin. */
export function scrubTrigger(wrapper: HTMLElement, env: MotionEnv): ScrollTrigger.Vars {
  return {
    trigger: wrapper,
    start: 'top top',
    end: 'bottom bottom',
    scrub: env.isDesktop ? 0.6 : true,
    invalidateOnRefresh: true,
  };
}
