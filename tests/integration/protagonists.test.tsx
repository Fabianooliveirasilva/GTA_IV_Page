import { render, screen, within } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { CHARACTERS } from '../../src/config/characters.ts';
import { SCENES } from '../../src/config/scenes.ts';
import { Protagonists } from '../../src/sections/protagonists/Protagonists.tsx';
import { setMedia } from '../support/environment.ts';

afterEach(() => {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

describe('protagonists', () => {
  it('shows both names, bios and portraits without any motion', () => {
    setMedia({ reducedMotion: true });
    render(<App />);
    const scene = within(screen.getByRole('region', { name: 'Jason and Lucia' }));

    expect(scene.getByRole('heading', { level: 2 })).toHaveTextContent('Jason and Lucia');
    expect(scene.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Jason Duval',
      'Lucia Caminos',
    ]);
    for (const character of CHARACTERS) {
      expect(scene.getByText(character.bio)).toBeInTheDocument();
      expect(scene.getByRole('img', { name: character.name })).toBeInTheDocument();
    }
    expect(CHARACTERS.map((character) => character.bio)).toEqual([
      'Army veteran, back to working for drug runners in the Keys. He wants an easy life; it keeps getting harder.',
      'Her father taught her to fight. Fighting for her family landed her in the Leonida Penitentiary; now she is out, with a plan.',
    ]);
  });

  const renderScene = () =>
    render(
      <MotionProvider>
        <Protagonists scene={SCENES[2]!} />
      </MotionProvider>,
    );

  it('creates one trigger on desktop', () => {
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(1);
  });

  it('creates one reveal per figure on mobile', () => {
    setMedia({ desktop: false });
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(2);
  });

  it('creates none on screens too short to pin', () => {
    setMedia({ short: true });
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });
});
