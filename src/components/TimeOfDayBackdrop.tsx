import { useRef } from 'react';
import { colorAt, inkFor, type SkyStop } from '../animation/sky.ts';
import { ScrollTrigger, useGSAP } from '../animation/registerPlugins.ts';
import { useMotion } from '../app/motion-context.ts';
import type { SceneConfig } from '../config/scenes.ts';

/** Scroll positions at which each scene sits centred, showing exactly its own sky. */
function measure(scenes: readonly SceneConfig[]): SkyStop[] {
  return scenes.flatMap((scene) => {
    const element = document.getElementById(scene.id);
    if (!element) return [];
    const top = element.getBoundingClientRect().top + window.scrollY;
    return [
      { at: top + Math.max(element.offsetHeight - window.innerHeight, 0) / 2, color: scene.sky },
    ];
  });
}

/** The page's time of day: one fixed layer whose colour follows the scroll position. */
export function TimeOfDayBackdrop({ scenes }: { scenes: readonly SceneConfig[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { mode } = useMotion();

  useGSAP(
    () => {
      const backdrop = ref.current;
      if (mode === 'reduced' || !backdrop) return;

      const root = document.documentElement;
      let stops: SkyStop[] = [];
      let ink = '';
      const paint = () => {
        if (stops.length === 0) return;
        const sky = colorAt(window.scrollY, stops);
        backdrop.style.backgroundColor = sky;
        const next = inkFor(sky);
        // Text colour changes rarely; only touch the root when it does.
        if (next !== ink) {
          ink = next;
          root.style.setProperty('--ink', ink);
        }
      };

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: paint,
        onRefresh: () => {
          stops = measure(scenes);
          paint();
        },
      });
      // Web fonts change text heights, and with them every scene position.
      void document.fonts?.ready.then(() => ScrollTrigger.refresh());
      stops = measure(scenes);
      paint();

      return () => {
        root.style.removeProperty('--ink');
        backdrop.style.removeProperty('background-color');
      };
    },
    { dependencies: [mode, scenes], revertOnUpdate: true },
  );

  return <div ref={ref} className="sky" aria-hidden="true" />;
}
