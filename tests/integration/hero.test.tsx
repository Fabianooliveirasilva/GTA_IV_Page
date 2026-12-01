import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { buildHeroIntro } from '../../src/sections/hero/hero.timeline.ts';
import { setMedia } from '../support/environment.ts';

const hero = () => screen.getByRole('region', { name: 'Grand Theft Auto VI' });

function staticHero() {
  setMedia({ reducedMotion: true });
  render(<App />);
  return hero();
}

const scrollTo = (y: number) =>
  Object.defineProperty(window, 'scrollY', { configurable: true, value: y });

afterEach(() => scrollTo(0));

describe('hero', () => {
  it('shows the title, the artwork and the way down', () => {
    const section = within(staticHero());
    expect(section.getByRole('heading', { level: 1 })).toHaveTextContent('Grand Theft Auto VI');
    expect(section.getByText('One day in Leonida.')).toBeInTheDocument();
    expect(section.getByRole('img')).toHaveAttribute('fetchpriority', 'high');
    expect(section.getByRole('link', { name: 'Scroll to begin' })).toHaveAttribute(
      'href',
      '#descent',
    );
  });

  it('keeps the decorative VI window away from assistive technology', () => {
    const svg = staticHero().querySelector('svg.masked-type')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.querySelector('mask text')).toHaveTextContent('VI');
    const maskId = svg.querySelector('mask')!.id;
    expect(svg.querySelector(':scope > rect')).toHaveAttribute('mask', `url(#${maskId})`);
  });

  it('plays an intro of at most 1.6 s that never hides the artwork', () => {
    const section = staticHero();
    const timeline = buildHeroIntro(section)!;

    expect(timeline.duration()).toBeGreaterThan(0);
    expect(timeline.duration()).toBeLessThanOrEqual(1.6);
    const targets = timeline
      .getChildren(true, true, false)
      .flatMap((tween) => (tween as gsap.core.Tween).targets<Element>());
    const artwork = section.querySelector('img')!;
    expect(targets.some((target) => target.contains(artwork))).toBe(false);

    timeline.progress(1);
    expect(section.dataset['intro']).toBe('done');
    timeline.kill();
  });

  it('does not replay the intro, and skips it when the page is already scrolled', () => {
    const section = staticHero();
    section.dataset['intro'] = 'done';
    expect(buildHeroIntro(section)).toBeNull();

    delete section.dataset['intro'];
    scrollTo(600);
    expect(buildHeroIntro(section)).toBeNull();
    expect(section.dataset['intro']).toBe('done');
  });

  it('creates no scroll triggers in reduced motion', () => {
    staticHero();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });

  it('drives the sky and each animated scene with one trigger, and removes them when effects are reduced', async () => {
    const view = render(<App />);
    expect(ScrollTrigger.getAll()).toHaveLength(3);

    await userEvent.click(screen.getByRole('button', { name: 'Reduce effects' }));
    expect(ScrollTrigger.getAll()).toHaveLength(0);
    expect(document.documentElement.style.getPropertyValue('--ink')).toBe('');
    view.unmount();
  });

  it('gives each scene its own sky and readable ink for the static layout', () => {
    staticHero();
    const night = screen.getByRole('region', { name: 'The city never sleeps.' });
    expect(night.style.getPropertyValue('--scene-sky')).toBe('#0b1433');
    expect(night.style.getPropertyValue('--scene-ink')).toBe('#fbf1ec');
  });
});
