import { useRef } from 'react';
import { PinnedScene } from '../../components/PinnedScene.tsx';
import { ResponsiveImage } from '../../components/ResponsiveImage.tsx';
import { CHARACTERS } from '../../config/characters.ts';
import type { SceneConfig } from '../../config/scenes.ts';
import { useSceneTimeline, type BuildTimeline } from '../../hooks/useSceneTimeline.ts';
import { buildProtagonistsScrub } from './protagonists.timeline.ts';
import './protagonists.css';

const build: BuildTimeline = (scope, env) => {
  buildProtagonistsScrub(scope, env);
};

export function Protagonists({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLDivElement>(null);
  useSceneTimeline(ref, build);

  return (
    <PinnedScene
      ref={ref}
      id={scene.id}
      pin={{ desktop: 120, mobile: 0 }}
      rest={0.7}
      sky={scene.sky}
      className="protagonists"
    >
      <h2 id={`${scene.id}-heading`} className="text-h2 protagonists__heading">
        {scene.heading}
      </h2>
      <div className="protagonists__duo">
        {CHARACTERS.map((character) => (
          <figure key={character.id} className={`character character--${character.id}`}>
            <div className="character__portrait">
              <ResponsiveImage media={character.media} sizes="(min-width: 1024px) 50vw, 100vw" />
            </div>
            <h3 className="character__name">{character.name}</h3>
            <p className="character__bio">{character.bio}</p>
          </figure>
        ))}
      </div>
    </PinnedScene>
  );
}
