import { SceneShell } from '../components/SceneShell.tsx';
import { SiteFooter } from '../components/SiteFooter.tsx';
import { SCENES } from '../config/scenes.ts';

export function App() {
  return (
    <>
      <main id="main">
        {SCENES.map((scene) => (
          <SceneShell key={scene.id} scene={scene} />
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
