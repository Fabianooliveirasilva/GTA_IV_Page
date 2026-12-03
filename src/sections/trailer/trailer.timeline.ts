import { EASE } from '../../animation/presets.ts';
import { gsap } from '../../animation/registerPlugins.ts';

/** The poster settles from 0.94 to full size as the scene enters, and back as it leaves. */
export function buildTrailerReveal(scope: HTMLElement): gsap.core.Tween {
  return gsap.fromTo(
    scope.querySelectorAll('.trailer__poster'),
    { scale: 0.94 },
    {
      scale: 1,
      duration: 0.8,
      ease: EASE.out,
      scrollTrigger: { trigger: scope, start: 'top 70%', toggleActions: 'play none none reverse' },
    },
  );
}
