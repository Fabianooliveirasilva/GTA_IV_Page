import { useRef } from 'react';
import { MaskedType } from '../../components/MaskedType.tsx';
import { PinnedScene } from '../../components/PinnedScene.tsx';
import { ResponsiveImage } from '../../components/ResponsiveImage.tsx';
import { LETTERS, REGIONS } from '../../config/regions.ts';
import type { SceneConfig } from '../../config/scenes.ts';
import { useSceneTimeline, type BuildTimeline } from '../../hooks/useSceneTimeline.ts';
import { buildLeonidaScrub } from './leonida.timeline.ts';
import './leonida.css';

const build: BuildTimeline = (scope, env) => {
  buildLeonidaScrub(scope, env);
};

/** Mobile shows LEO over NIDA; on desktop the two rows join into one. */
const ROWS = [LETTERS.slice(0, 3), LETTERS.slice(3)] as const;

export function Leonida({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLDivElement>(null);
  useSceneTimeline(ref, build);

  return (
    <PinnedScene
      ref={ref}
      id={scene.id}
      pin={{ desktop: 120, mobile: 100 }}
      rest={0.75}
      className="leonida"
    >
      <h2 id={`${scene.id}-heading`} className="text-h2 leonida__heading">
        {scene.heading}
      </h2>

      <div className="leonida__letters">
        {ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="leonida__row">
            {row.map(({ letter, media }, index) => {
              const position = rowIndex === 0 ? index : index + ROWS[0].length;
              return (
                <div
                  key={letter}
                  className="leonida__cell"
                  data-exit={position < 5 ? 'fade' : 'stay'}
                >
                  {/* D and A show the same picture: only the first is described. */}
                  <ResponsiveImage
                    media={media}
                    sizes="(min-width: 1024px) 20vw, 30vw"
                    decorative={position === 6}
                    className="leonida__image"
                    defer
                  />
                  <MaskedType text={letter} />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <ul className="leonida__names">
        {REGIONS.map((region) => (
          <li key={region}>{region}</li>
        ))}
      </ul>
      <div className="leonida__night" aria-hidden="true" />
    </PinnedScene>
  );
}
