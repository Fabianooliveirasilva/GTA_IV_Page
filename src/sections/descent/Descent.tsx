import { ResponsiveImage } from '../../components/ResponsiveImage.tsx';
import type { SceneConfig } from '../../config/scenes.ts';
import './descent.css';

export function Descent({ scene }: { scene: SceneConfig }) {
  return (
    <section aria-labelledby="descent-heading" className="descent">
      <ResponsiveImage media="descent.city" sizes="100vw" className="descent__skyline" />
      <div className="descent__sunset" aria-hidden="true" />
      <div className="descent__copy">
        <h2 id="descent-heading" className="text-h2">
          {scene.heading}
        </h2>
        <p className="text-lead">Sun on glass, money in motion.</p>
      </div>
    </section>
  );
}
