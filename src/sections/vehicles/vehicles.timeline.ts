import { gsap } from '../../animation/registerPlugins.ts';
import { scrubTrigger } from '../../animation/scrub.ts';
import type { MotionEnv } from '../../hooks/useSceneTimeline.ts';

/**
 * The track of frames slides sideways while the stage holds still, and each caption (but the
 * first, which is there from the start) fades in as its frame arrives. One scrubbed timeline of
 * duration 1. Only a desktop that can pin gets it; everything else is a plain vertical stack.
 */
export function buildVehiclesScrub(
  wrapper: HTMLElement,
  env: MotionEnv,
): gsap.core.Timeline | null {
  if (!env.canPin || !env.isDesktop) return null;
  const track = wrapper.querySelector<HTMLElement>('.vehicles__track');
  if (!track) return null;

  const captions = wrapper.querySelectorAll('.vehicle__caption');
  const timeline = gsap
    .timeline({ defaults: { ease: 'none' }, scrollTrigger: scrubTrigger(wrapper, env) })
    // Re-measured after every refresh, so a resize cannot leave the last frame off screen.
    .fromTo(track, { x: 0 }, { x: () => -(track.scrollWidth - window.innerWidth), duration: 1 }, 0);

  captions.forEach((caption, index) => {
    if (index === 0) return;
    timeline.fromTo(
      caption,
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.1 },
      (index - 0.6) / (captions.length - 1),
    );
  });
  return timeline;
}
