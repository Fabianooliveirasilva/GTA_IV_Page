import { useRef } from 'react';
import { Icon } from '../../components/Icon.tsx';
import { MaskedType } from '../../components/MaskedType.tsx';
import { ResponsiveImage } from '../../components/ResponsiveImage.tsx';
import type { SceneConfig } from '../../config/scenes.ts';
import { useSceneTimeline, type BuildTimeline } from '../../hooks/useSceneTimeline.ts';
import { buildHeroIntro } from './hero.timeline.ts';
import './hero.css';

const build: BuildTimeline = (scope) => {
  buildHeroIntro(scope);
};

export function Hero({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLElement>(null);
  useSceneTimeline(ref, build);

  return (
    <section ref={ref} aria-labelledby="hero-heading" className="hero">
      <ResponsiveImage media="hero.art" sizes="100vw" priority className="hero__art" />
      <div className="hero__light" aria-hidden="true" />
      <div className="hero__zoom">
        <MaskedType text="VI" className="hero__window" />
      </div>
      <div className="hero__leak" aria-hidden="true" />

      <div className="hero__copy">
        <div className="hero__line">
          <h1 id="hero-heading">{scene.heading}</h1>
        </div>
        <div className="hero__line">
          <p className="text-lead">One day in Leonida.</p>
        </div>
      </div>

      <div className="hero__cue-slot">
        <a className="hero__cue site-link" href="#descent">
          <span>Scroll to begin</span>
          <Icon name="arrow-down" />
        </a>
      </div>
    </section>
  );
}
