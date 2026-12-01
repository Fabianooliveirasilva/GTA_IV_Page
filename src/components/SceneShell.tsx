import type { CSSProperties } from 'react';
import { inkFor } from '../animation/sky.ts';
import type { SceneConfig } from '../config/scenes.ts';

/** Static placeholder for a scene; each one is replaced by its own section in later sprints. */
export function SceneShell({ scene }: { scene: SceneConfig }) {
  const headingId = `${scene.id}-heading`;
  const colors = { '--scene-sky': scene.sky, '--scene-ink': inkFor(scene.sky) } as CSSProperties;

  return (
    <section id={scene.id} aria-labelledby={headingId} className="scene-shell" style={colors}>
      <h2 id={headingId} className="text-h2">
        {scene.heading}
      </h2>
      <p className="text-lead">
        <time>{scene.time}</time>
      </p>
    </section>
  );
}
