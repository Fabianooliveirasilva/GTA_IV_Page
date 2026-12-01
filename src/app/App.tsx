import { Nav } from '../components/Nav.tsx';
import { SceneShell } from '../components/SceneShell.tsx';
import { SiteFooter } from '../components/SiteFooter.tsx';
import { SkipLink } from '../components/SkipLink.tsx';
import { TimeOfDayBackdrop } from '../components/TimeOfDayBackdrop.tsx';
import { SCENES } from '../config/scenes.ts';
import { Hero } from '../sections/hero/Hero.tsx';
import { MotionProvider } from './MotionProvider.tsx';

export function App() {
  const [hero, ...scenes] = SCENES;

  return (
    <MotionProvider>
      <SkipLink />
      <Nav scenes={SCENES} />
      <TimeOfDayBackdrop scenes={SCENES} />
      <main id="main" tabIndex={-1}>
        <Hero scene={hero!} />
        {scenes.map((scene) => (
          <SceneShell key={scene.id} scene={scene} />
        ))}
      </main>
      <SiteFooter />
    </MotionProvider>
  );
}
