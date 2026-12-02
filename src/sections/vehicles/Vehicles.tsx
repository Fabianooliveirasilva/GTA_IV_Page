import { useRef } from 'react';
import { PinnedScene } from '../../components/PinnedScene.tsx';
import { ResponsiveImage } from '../../components/ResponsiveImage.tsx';
import type { SceneConfig } from '../../config/scenes.ts';
import { VEHICLES } from '../../config/vehicles.ts';
import { useSceneTimeline, type BuildTimeline } from '../../hooks/useSceneTimeline.ts';
import { buildVehiclesScrub } from './vehicles.timeline.ts';
import './vehicles.css';

const build: BuildTimeline = (scope, env) => {
  buildVehiclesScrub(scope, env);
};

export function Vehicles({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLDivElement>(null);
  useSceneTimeline(ref, build);

  return (
    <PinnedScene
      ref={ref}
      id={scene.id}
      pin={{ desktop: 200, mobile: 0 }}
      rest={0}
      sky={scene.sky}
      className="vehicles"
    >
      <h2 id={`${scene.id}-heading`} className="text-h2 vehicles__heading">
        {scene.heading}
      </h2>
      <ul className="vehicles__track">
        {VEHICLES.map((vehicle) => (
          <li key={vehicle.media} className="vehicle">
            <figure>
              <ResponsiveImage media={vehicle.media} sizes="(min-width: 1024px) 60vw, 100vw" />
              <figcaption className="vehicle__caption">{vehicle.name}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </PinnedScene>
  );
}
