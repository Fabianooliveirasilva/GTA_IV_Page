import { useRef, type CSSProperties } from 'react';
import type { SceneConfig } from '../../config/scenes.ts';
import { useSceneTimeline, type BuildTimeline } from '../../hooks/useSceneTimeline.ts';
import { Descent } from '../descent/Descent.tsx';
import { Hero } from '../hero/Hero.tsx';
import { buildArrivalScrub } from './arrival.timeline.ts';
import '../../styles/pinned.css';
import './arrival.css';

const build: BuildTimeline = (scope, env) => {
  buildArrivalScrub(scope, env);
};

const PIN = { desktop: 120, mobile: 100 } as const;

/** The hero and the descent share one pinned stage: the VI window expands into Vice City. */
export function Arrival({ hero, descent }: { hero: SceneConfig; descent: SceneConfig }) {
  const ref = useRef<HTMLDivElement>(null);
  useSceneTimeline(ref, build);

  const style = {
    '--pin-desktop': PIN.desktop,
    '--pin-mobile': PIN.mobile,
    '--rest': 1,
  } as CSSProperties;

  return (
    <div ref={ref} className="arrival pinned" style={style}>
      <div id={hero.id} className="pinned__rest arrival__hero-rest" />
      <div id={descent.id} className="pinned__rest arrival__descent-rest" />
      <div className="arrival__stage pinned__stage">
        <Hero scene={hero} />
        <Descent scene={descent} />
      </div>
    </div>
  );
}
