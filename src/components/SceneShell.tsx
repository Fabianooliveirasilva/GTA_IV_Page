import type { SceneConfig } from '../config/scenes.ts';

/** Static placeholder for a scene; each one is replaced by its own section in later sprints. */
export function SceneShell({ scene }: { scene: SceneConfig }) {
  const Heading = scene.id === 'hero' ? 'h1' : 'h2';
  const headingId = `${scene.id}-heading`;

  return (
    <section id={scene.id} aria-labelledby={headingId} className="scene-shell">
      <Heading id={headingId} className={scene.id === 'hero' ? 'text-h1' : 'text-h2'}>
        {scene.heading}
      </Heading>
      <p className="text-lead">
        <time>{scene.time}</time>
      </p>
    </section>
  );
}
