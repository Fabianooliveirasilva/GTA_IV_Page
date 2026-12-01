import { gsap } from '../../animation/registerPlugins.ts';
import { scrubTrigger } from '../../animation/scrub.ts';
import type { MotionEnv } from '../../hooks/useSceneTimeline.ts';

/** How far, as a share of the way to its row's centre, each letter starts. */
const COMPRESSION = 0.9;

/**
 * The letters open out from the middle of their row, each picture pans inside its letter, the
 * region names arrive one by one, then night rises over the scene. One scrubbed timeline of
 * duration 1. Nothing on screens too short to pin.
 */
export function buildLeonidaScrub(wrapper: HTMLElement, env: MotionEnv): gsap.core.Timeline | null {
  if (!env.canPin) return null;
  const all = (selector: string) => wrapper.querySelectorAll<HTMLElement>(selector);

  // Offsets are read from layout, which transforms never change, and again after every refresh.
  const towardCentre = (_index: number, cell: HTMLElement) => {
    const row = cell.offsetParent as HTMLElement | null;
    if (!row) return 0;
    return (row.offsetWidth / 2 - (cell.offsetLeft + cell.offsetWidth / 2)) * COMPRESSION;
  };

  return gsap
    .timeline({ defaults: { ease: 'none' }, scrollTrigger: scrubTrigger(wrapper, env) })
    .fromTo(
      all('.leonida__cell'),
      { x: towardCentre },
      { x: 0, ease: 'power2.out', duration: 0.35 },
      0,
    )
    .fromTo(all('.leonida__image'), { xPercent: -8 }, { xPercent: 8, duration: 0.2 }, 0.35)
    .fromTo(
      all('.leonida__names li'),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.1, stagger: 0.02 },
      0.55,
    )
    .to(all('.leonida__cell[data-exit="fade"]'), { opacity: 0, duration: 0.1 }, 0.85)
    .fromTo(all('.leonida__night'), { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.85);
}
