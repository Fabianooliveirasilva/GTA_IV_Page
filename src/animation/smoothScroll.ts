import type { MotionMode } from '../app/motion-context.ts';
import { gsap, ScrollTrigger } from './registerPlugins.ts';

/** Desktop with a mouse or trackpad: the only place smoothing is applied. */
export const SMOOTH_SCROLL_QUERY = '(min-width: 1024px) and (pointer: fine)';

interface SmoothScrollInput {
  /** FEATURES.smoothScroll */
  flag: boolean;
  /** window.location.search: `?smooth=1` switches it on for trying it out. */
  search: string;
  mode: MotionMode;
  finePointerDesktop: boolean;
}

export function smoothScrollWanted({
  flag,
  search,
  mode,
  finePointerDesktop,
}: SmoothScrollInput): boolean {
  const requested = flag || new URLSearchParams(search).get('smooth') === '1';
  return requested && mode === 'full' && finePointerDesktop;
}

/**
 * Starts Lenis, loaded on demand, driven by GSAP's ticker so ScrollTrigger sees every frame.
 * Touch stays native. Returns the function that stops it and restores GSAP's lag smoothing.
 */
export async function startSmoothScroll(): Promise<() => void> {
  const [{ default: Lenis }] = await Promise.all([import('lenis'), import('lenis/dist/lenis.css')]);

  const lenis = new Lenis({ autoRaf: false, syncTouch: false, anchors: true });
  lenis.on('scroll', () => ScrollTrigger.update());
  const tick = (seconds: number) => lenis.raf(seconds * 1000);
  gsap.ticker.add(tick);
  // A smoothed scroll must not skip ahead after a slow frame.
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
  };
}
