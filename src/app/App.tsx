import { InitialScroll } from '../components/InitialScroll.tsx';
import { Nav } from '../components/Nav.tsx';
import { SceneShell } from '../components/SceneShell.tsx';
import { SiteFooter } from '../components/SiteFooter.tsx';
import { SkipLink } from '../components/SkipLink.tsx';
import { TimeOfDayBackdrop } from '../components/TimeOfDayBackdrop.tsx';
import { SCENES } from '../config/scenes.ts';
import { Leonida } from '../sections/leonida/Leonida.tsx';
import { Nightlife } from '../sections/nightlife/Nightlife.tsx';
import { Trailer } from '../sections/trailer/Trailer.tsx';
import { Vehicles } from '../sections/vehicles/Vehicles.tsx';
import { Protagonists } from '../sections/protagonists/Protagonists.tsx';
import { Arrival } from '../sections/arrival/Arrival.tsx';
import { MotionProvider } from './MotionProvider.tsx';

export function App() {
  const [hero, descent, protagonists, leonida, nightlife, vehicles, trailer, ...scenes] = SCENES;

  return (
    <MotionProvider>
      <InitialScroll />
      <SkipLink />
      <Nav scenes={SCENES} />
      <TimeOfDayBackdrop scenes={SCENES} />
      <main id="main" tabIndex={-1}>
        <Arrival hero={hero!} descent={descent!} />
        <Protagonists scene={protagonists!} />
        <Leonida scene={leonida!} />
        <Nightlife scene={nightlife!} />
        <Vehicles scene={vehicles!} />
        <Trailer scene={trailer!} />
        {scenes.map((scene) => (
          <SceneShell key={scene.id} scene={scene} />
        ))}
      </main>
      <SiteFooter />
    </MotionProvider>
  );
}
