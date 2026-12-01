import { Nav } from '../components/Nav.tsx';
import { SceneShell } from '../components/SceneShell.tsx';
import { SiteFooter } from '../components/SiteFooter.tsx';
import { SkipLink } from '../components/SkipLink.tsx';
import { TimeOfDayBackdrop } from '../components/TimeOfDayBackdrop.tsx';
import { SCENES } from '../config/scenes.ts';
import { Arrival } from '../sections/arrival/Arrival.tsx';
import { MotionProvider } from './MotionProvider.tsx';

export function App() {
  const [hero, descent, ...scenes] = SCENES;

  return (
    <MotionProvider>
      <SkipLink />
      <Nav scenes={SCENES} />
      <TimeOfDayBackdrop scenes={SCENES} />
      <main id="main" tabIndex={-1}>
        <Arrival hero={hero!} descent={descent!} />
        {scenes.map((scene) => (
          <SceneShell key={scene.id} scene={scene} />
        ))}
      </main>
      <SiteFooter />
    </MotionProvider>
  );
}
