import { gsap } from '../../animation/registerPlugins.ts';
import type { MotionEnv } from '../../hooks/useSceneTimeline.ts';

/**
 * Three layers drift at 0.85×, 1× and 1.15× the page's speed (aligned at the middle of the pass),
 * a neon glow swells, and the headline rises before the scene's composed position. One scrubbed
 * timeline of duration 1 over the whole pass of the scene; it needs no pin, so it runs on short
 * screens too.
 */
export function buildNightlifeScrub(scope: HTMLElement, env: MotionEnv): gsap.core.Timeline {
  const all = (selector: string) => scope.querySelectorAll<HTMLElement>(selector);
  const drift = (sign: 1 | -1) => (_index: number, layer: HTMLElement) => {
    const speed = Number(layer.dataset['speed'] ?? 1);
    const range = scope.offsetHeight + window.innerHeight;
    return sign * (1 - speed) * (range / 2);
  };

  return gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: scope,
        start: 'top bottom',
        end: 'bottom top',
        scrub: env.isDesktop ? 0.6 : true,
        invalidateOnRefresh: true,
      },
    })
    .fromTo(all('.nightlife__layer'), { y: drift(-1) }, { y: drift(1), duration: 1 }, 0)
    .fromTo(all('.nightlife__glow'), { opacity: 0.15 }, { opacity: 0.35, duration: 1 }, 0)
    .fromTo(
      all('#nightlife-heading'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.15 },
      0.25,
    );
}
