import { useRef } from 'react';
import { ResponsiveImage } from '../../components/ResponsiveImage.tsx';
import { skyStyle } from '../../components/skyStyle.ts';
import type { SceneConfig } from '../../config/scenes.ts';
import { useSceneTimeline, type BuildTimeline } from '../../hooks/useSceneTimeline.ts';
import { buildFinaleReveal } from './finale.timeline.ts';
import './finale.css';

const build: BuildTimeline = (scope) => {
  buildFinaleReveal(scope);
};

/** The links and the disclaimer are in the footer, right below this scene. */
export function Finale({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLElement>(null);
  useSceneTimeline(ref, build);

  return (
    <section
      ref={ref}
      id={scene.id}
      aria-labelledby={`${scene.id}-heading`}
      className="finale sky-scene"
      style={skyStyle(scene.sky)}
    >
      <div className="finale__frame">
        <ResponsiveImage media="finale.art" sizes="100vw" />
      </div>
      <div className="finale__copy">
        <h2 id={`${scene.id}-heading`} className="text-h2">
          {scene.heading}
        </h2>
        <a className="finale__back site-link" href="#hero">
          Back to the start
        </a>
      </div>
    </section>
  );
}
