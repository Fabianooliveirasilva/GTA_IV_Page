import { render, screen, within } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { SCENES } from '../../src/config/scenes.ts';
import { Finale } from '../../src/sections/finale/Finale.tsx';
import { setMedia } from '../support/environment.ts';

afterEach(() => {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

describe('finale', () => {
  it('closes the page with a line, the last shot and the way back', () => {
    setMedia({ reducedMotion: true });
    render(<App />);
    const scene = within(screen.getByRole('region', { name: 'See you in Leonida.' }));
    expect(scene.getByRole('heading', { level: 2 })).toHaveTextContent('See you in Leonida.');
    expect(scene.getByRole('img')).toHaveAttribute('alt', 'Closing view of Leonida');
    expect(scene.getByRole('link', { name: 'Back to the start' })).toHaveAttribute('href', '#hero');
  });

  it('leaves the links and the disclaimer to the footer, without repeating them', () => {
    setMedia({ reducedMotion: true });
    render(<App />);
    const scene = within(screen.getByRole('region', { name: 'See you in Leonida.' }));
    expect(scene.queryByText(/Unofficial fan project/)).toBeNull();
    expect(within(screen.getByRole('contentinfo')).getAllByRole('link')).toHaveLength(3);
  });

  const renderScene = () =>
    render(
      <MotionProvider>
        <Finale scene={SCENES[7]!} />
      </MotionProvider>,
    );

  it('creates one trigger in full motion', () => {
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(1);
  });

  it('creates none in reduced motion', () => {
    setMedia({ reducedMotion: true });
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });
});
