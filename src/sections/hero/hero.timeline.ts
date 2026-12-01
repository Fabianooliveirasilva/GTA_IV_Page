import { EASE, INTRO_SECONDS } from '../../animation/presets.ts';
import { gsap } from '../../animation/registerPlugins.ts';

/**
 * Time-based entrance. It animates the window, light and type only: the artwork underneath is
 * visible from the first paint. Returns null when there is nothing to play.
 */
export function buildHeroIntro(scope: HTMLElement): gsap.core.Timeline | null {
  if (scope.dataset['intro'] === 'done') return null;
  if (window.scrollY > 0) {
    scope.dataset['intro'] = 'done';
    return null;
  }

  const find = (selector: string) => scope.querySelectorAll(selector);
  const timeline = gsap.timeline({
    defaults: { ease: EASE.out },
    onComplete: () => {
      scope.dataset['intro'] = 'done';
    },
  });

  return timeline
    .from(find('.hero__window'), { scale: 1.08, duration: INTRO_SECONDS }, 0)
    .fromTo(
      find('.hero__leak'),
      { xPercent: -120 },
      { xPercent: 120, duration: 1.4, ease: EASE.cine },
      0.1,
    )
    .fromTo(
      find('.hero__leak'),
      { opacity: 0 },
      { opacity: 0.7, duration: 0.7, repeat: 1, yoyo: true },
      0.1,
    )
    .from(find('.hero__line > *'), { yPercent: 110, duration: 0.9, stagger: 0.15 }, 0.35)
    .from(find('.hero__cue'), { opacity: 0, duration: 0.4 }, 1.2);
}
