import { render, screen, within } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { SCENES } from '../../src/config/scenes.ts';
import { Nightlife } from '../../src/sections/nightlife/Nightlife.tsx';
import { buildNightlifeScrub } from '../../src/sections/nightlife/nightlife.timeline.ts';
import { setMedia } from '../support/environment.ts';

afterEach(() => {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

const scene = SCENES[4]!;
const renderScene = () =>
  render(
    <MotionProvider>
      <Nightlife scene={scene} />
    </MotionProvider>,
  );

describe('nightlife', () => {
  it('shows its headline, one described image and three layers without any motion', () => {
    setMedia({ reducedMotion: true });
    const { container } = render(<App />);
    const section = within(screen.getByRole('region', { name: 'The city never sleeps.' }));
    expect(section.getByRole('heading', { level: 2 })).toHaveTextContent('The city never sleeps.');
    expect(section.getAllByRole('img').map((image) => image.getAttribute('alt'))).toEqual([
      'Neon-lit street in Vice City',
    ]);
    expect(container.querySelectorAll('#nightlife .nightlife__layer')).toHaveLength(3);
  });

  it('creates one trigger on desktop, on mobile and on short screens', () => {
    for (const media of [{ desktop: true }, { desktop: false }, { short: true }]) {
      setMedia({ desktop: true, short: false, ...media });
      const view = renderScene();
      expect(ScrollTrigger.getAll()).toHaveLength(1);
      view.unmount();
    }
  });

  it('lasts exactly 1 and never animates an ancestor of the headline', () => {
    setMedia({ reducedMotion: true });
    const { container } = render(<App />);
    const section = container.querySelector<HTMLElement>('section.nightlife')!;
    const timeline = buildNightlifeScrub(section, { isDesktop: true, canPin: true });
    expect(timeline.duration()).toBeCloseTo(1, 10);
    const heading = section.querySelector('h2')!;
    const targets = timeline
      .getChildren(true, true, false)
      .flatMap((tween) => (tween as gsap.core.Tween).targets<Element>());
    expect(targets.some((target) => target.contains(heading) && target !== heading)).toBe(false);
    timeline.kill();
  });
});
