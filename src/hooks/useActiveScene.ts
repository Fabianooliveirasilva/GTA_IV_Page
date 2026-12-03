import { useEffect, useState } from 'react';
import type { SceneConfig, SceneId } from '../config/scenes.ts';

/**
 * The scene crossing the middle of the viewport. A pinned scene is observed over its whole
 * wrapper, not just its one-screen marker, so being anywhere inside the pin (after a reload, say)
 * counts. An IntersectionObserver rather than
 * ScrollTrigger, so it also works in reduced motion, where no triggers exist.
 */
export function useActiveScene(scenes: readonly SceneConfig[]): SceneId | undefined {
  const [active, setActive] = useState(scenes[0]?.id);

  useEffect(() => {
    const ids = new Map<Element, SceneId>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = ids.get(entry.target);
          if (entry.isIntersecting && id) setActive(id);
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const scene of scenes) {
      const marker = document.getElementById(scene.id);
      const element = marker?.hasAttribute('data-scene-span') ? marker.parentElement : marker;
      if (!element) continue;
      ids.set(element, scene.id);
      observer.observe(element);
    }
    return () => observer.disconnect();
  }, [scenes]);

  return active;
}
