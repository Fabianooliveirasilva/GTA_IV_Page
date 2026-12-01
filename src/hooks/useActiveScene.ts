import { useEffect, useState } from 'react';
import type { SceneConfig, SceneId } from '../config/scenes.ts';

/**
 * The scene crossing the middle of the viewport. An IntersectionObserver rather than
 * ScrollTrigger, so it also works in reduced motion, where no triggers exist.
 */
export function useActiveScene(scenes: readonly SceneConfig[]): SceneId | undefined {
  const [active, setActive] = useState(scenes[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as SceneId);
        }
      },
      { rootMargin: '-50% 0px -50% 0px' },
    );
    for (const scene of scenes) {
      const element = document.getElementById(scene.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [scenes]);

  return active;
}
