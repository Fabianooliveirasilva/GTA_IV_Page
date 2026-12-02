import { EASE } from '../../animation/presets.ts';
import { gsap } from '../../animation/registerPlugins.ts';

/** The last shot opens from a horizontal slit, like the final frame of a film. */
export function buildFinaleReveal(scope: HTMLElement): gsap.core.Tween {
  return gsap.fromTo(
    scope.querySelectorAll('.finale__frame'),
    { clipPath: 'inset(42% 0% 42% 0%)' },
    {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.2,
      ease: EASE.cine,
      scrollTrigger: { trigger: scope, start: 'top 60%', toggleActions: 'play none none reverse' },
    },
  );
}
