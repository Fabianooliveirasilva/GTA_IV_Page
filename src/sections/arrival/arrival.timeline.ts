import { gsap } from '../../animation/registerPlugins.ts';
import { scrubTrigger } from '../../animation/scrub.ts';
import { measureStroke, zoomToCover } from '../../animation/zoom.ts';
import type { MotionEnv } from '../../hooks/useSceneTimeline.ts';

/**
 * The VI window expands until the "I" fills the screen, then the hero gives way to Vice City.
 * One scrubbed timeline of duration 1 over the whole pin. It never touches an element the hero's
 * intro animates. Returns null when the screen cannot pin.
 */
export function buildArrivalScrub(wrapper: HTMLElement, env: MotionEnv): gsap.core.Timeline | null {
  if (!env.canPin) return null;

  const find = (selector: string) => wrapper.querySelectorAll(selector);
  const zoomBox = wrapper.querySelector<HTMLElement>('.hero__zoom');
  const svg = wrapper.querySelector<SVGSVGElement>('.hero__window');
  if (!zoomBox || !svg) return null;

  // Measured again after every refresh (resize, fonts), never cached.
  const target = () =>
    zoomToCover(
      { width: zoomBox.offsetWidth, height: zoomBox.offsetHeight },
      measureStroke(svg, { width: zoomBox.offsetWidth, height: zoomBox.offsetHeight }),
    );

  return (
    gsap
      .timeline({ defaults: { ease: 'none' }, scrollTrigger: scrubTrigger(wrapper, env) })
      .fromTo(
        find('.hero__zoom'),
        { scale: 1, transformOrigin: () => `${target().originX}px ${target().originY}px` },
        {
          scale: () => target().scale,
          transformOrigin: () => `${target().originX}px ${target().originY}px`,
          ease: 'power2.in',
          duration: 0.5,
        },
        0,
      )
      .fromTo(find('.hero__art'), { scale: 1.15 }, { scale: 1, duration: 0.6 }, 0)
      .to(find('.hero__copy'), { opacity: 0, duration: 0.2 }, 0)
      .to(find('.hero__cue-slot'), { autoAlpha: 0, duration: 0.2 }, 0)
      .to(find('.hero'), { opacity: 0, duration: 0.15 }, 0.5)
      // Once invisible it must not cover the descent's text; the heading stays readable to
      // screen readers, which visibility: hidden would not allow.
      .set(find('.hero'), { pointerEvents: 'none' }, 0.65)
      .fromTo(find('.descent__skyline'), { yPercent: 0 }, { yPercent: -8, duration: 0.5 }, 0.5)
      .fromTo(find('.descent__copy'), { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.55)
      .fromTo(find('#descent-heading'), { y: 40 }, { y: 0, duration: 0.15 }, 0.55)
      .fromTo(find('.descent__copy p'), { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.75)
      .fromTo(find('.descent__sunset'), { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.85)
  );
}
