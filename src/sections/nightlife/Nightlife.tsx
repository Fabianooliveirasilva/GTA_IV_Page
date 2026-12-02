import { useRef } from 'react';
import { ResponsiveImage } from '../../components/ResponsiveImage.tsx';
import { skyStyle } from '../../components/skyStyle.ts';
import type { MediaKey } from '../../config/media.types.ts';
import type { SceneConfig } from '../../config/scenes.ts';
import { useSceneTimeline, type BuildTimeline } from '../../hooks/useSceneTimeline.ts';
import { buildNightlifeScrub } from './nightlife.timeline.ts';
import './nightlife.css';

/** Back to front; the speed is how fast each layer travels compared with the page. */
const LAYERS: readonly { media: MediaKey; speed: number; described: boolean }[] = [
  { media: 'night.l1', speed: 0.85, described: false },
  { media: 'night.l2', speed: 1, described: true },
  { media: 'night.l3', speed: 1.15, described: false },
];

const build: BuildTimeline = (scope, env) => {
  buildNightlifeScrub(scope, env);
};

export function Nightlife({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLElement>(null);
  useSceneTimeline(ref, build);

  return (
    <section
      ref={ref}
      id={scene.id}
      aria-labelledby={`${scene.id}-heading`}
      className="nightlife sky-scene"
      style={skyStyle(scene.sky)}
    >
      <div className="nightlife__layers">
        {LAYERS.map(({ media, speed, described }) => (
          <div key={media} className="nightlife__layer" data-speed={speed}>
            <ResponsiveImage media={media} sizes="100vw" decorative={!described} />
          </div>
        ))}
      </div>
      <div className="nightlife__glow" aria-hidden="true" />
      <div className="nightlife__copy">
        <h2 id={`${scene.id}-heading`} className="text-h2">
          {scene.heading}
        </h2>
      </div>
    </section>
  );
}
