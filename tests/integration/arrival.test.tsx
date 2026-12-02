import { render, screen, within } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { buildArrivalScrub } from '../../src/sections/arrival/arrival.timeline.ts';
import { buildHeroIntro } from '../../src/sections/hero/hero.timeline.ts';
import { setMedia } from '../support/environment.ts';

const following = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

function staticPage() {
  setMedia({ reducedMotion: true });
  return render(<App />);
}

describe('arrival', () => {
  it('keeps hero then descent as two labelled regions', () => {
    const { container } = staticPage();
    const hero = screen.getByRole('region', { name: 'Grand Theft Auto VI' });
    const descent = screen.getByRole('region', { name: 'Vice City, USA.' });
    const arrival = container.querySelector('.arrival')!;

    expect(following(hero, descent)).toBe(true);
    expect(arrival.contains(hero) && arrival.contains(descent)).toBe(true);

    const heroMarker = arrival.querySelector('div#hero')!;
    const descentMarker = arrival.querySelector('div#descent')!;
    expect(following(heroMarker, descentMarker)).toBe(true);
    expect(following(descentMarker, hero)).toBe(true);
  });

  it('describes the descent', () => {
    staticPage();
    const descent = within(screen.getByRole('region', { name: 'Vice City, USA.' }));
    expect(descent.getByRole('heading', { level: 2 })).toHaveTextContent('Vice City, USA.');
    expect(descent.getByText('Sun on glass, money in motion.')).toBeInTheDocument();
    expect(descent.getByRole('img')).toHaveAttribute('alt', 'The Vice City skyline');
  });
});

describe('arrival timeline', () => {
  const env = { isDesktop: true, canPin: true };

  function wrapper() {
    const { container } = staticPage();
    return container.querySelector<HTMLElement>('.arrival')!;
  }

  afterEach(() => {
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  });

  it('scrub and intro animate different elements', () => {
    const arrival = wrapper();
    const scrub = buildArrivalScrub(arrival, env)!;
    const intro = buildHeroIntro(arrival.querySelector<HTMLElement>('.hero')!)!;
    const targetsOf = (timeline: gsap.core.Timeline) =>
      new Set(
        timeline
          .getChildren(true, true, false)
          .flatMap((tween) => (tween as gsap.core.Tween).targets<Element>()),
      );

    const introTargets = targetsOf(intro);
    expect([...targetsOf(scrub)].filter((target) => introTargets.has(target))).toEqual([]);
    expect(targetsOf(scrub).size).toBeLessThanOrEqual(12);
    scrub.kill();
    intro.kill();
  });

  it('timeline lasts exactly 1', () => {
    const timeline = buildArrivalScrub(wrapper(), env)!;
    expect(timeline.duration()).toBeCloseTo(1, 10);
    timeline.kill();
  });

  it('creates one scrubbed trigger over the wrapper', () => {
    const arrival = wrapper();
    const timeline = buildArrivalScrub(arrival, env)!;
    expect(ScrollTrigger.getAll().map((trigger) => trigger.trigger)).toEqual([arrival]);
    timeline.kill();
  });

  it('creates no scrub on short screens', () => {
    expect(buildArrivalScrub(wrapper(), { isDesktop: true, canPin: false })).toBeNull();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });
});
