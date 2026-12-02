import { useRef } from 'react';
import { ResponsiveImage } from '../../components/ResponsiveImage.tsx';
import { skyStyle } from '../../components/skyStyle.ts';
import { TrailerPlayer } from '../../components/TrailerPlayer.tsx';
import type { SceneConfig } from '../../config/scenes.ts';
import { TRAILER } from '../../config/trailer.ts';
import { useSceneTimeline, type BuildTimeline } from '../../hooks/useSceneTimeline.ts';
import { buildTrailerReveal } from './trailer.timeline.ts';
import './trailer.css';

const build: BuildTimeline = (scope) => {
  buildTrailerReveal(scope);
};

export function Trailer({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLElement>(null);
  useSceneTimeline(ref, build);

  return (
    <section
      ref={ref}
      id={scene.id}
      aria-labelledby={`${scene.id}-heading`}
      className="trailer sky-scene"
      style={skyStyle(scene.sky)}
    >
      <h2 id={`${scene.id}-heading`} className="text-h2">
        {scene.heading}
      </h2>
      {/* A local still: no YouTube thumbnail, so no third-party request before a click. */}
      <div className="trailer__stage">
        <ResponsiveImage
          media="trailer.poster"
          sizes="(min-width: 1024px) 64rem, 100vw"
          className="trailer__poster"
        />
        <TrailerPlayer video={TRAILER} />
      </div>
      <p className="trailer__note">Playing loads YouTube.</p>
    </section>
  );
}
