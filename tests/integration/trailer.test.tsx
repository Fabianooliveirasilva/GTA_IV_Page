import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { SCENES } from '../../src/config/scenes.ts';
import { embedUrl, TRAILER } from '../../src/config/trailer.ts';
import { Trailer } from '../../src/sections/trailer/Trailer.tsx';
import { setMedia } from '../support/environment.ts';

afterEach(() => {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

const play = () => screen.getByRole('button', { name: /Play trailer/ });

describe('trailer', () => {
  it('loads nothing from YouTube until it is played', () => {
    setMedia({ reducedMotion: true });
    const { container } = render(<App />);
    expect(container.querySelector('iframe')).toBeNull();
    // The footer's plain link to the channel is fine: nothing here loads a resource from YouTube.
    expect(
      container.querySelectorAll('[src*="youtube" i], [srcset*="youtube" i], [src*="ytimg" i]'),
    ).toHaveLength(0);
  });

  it('says what it plays and that playing loads YouTube', () => {
    setMedia({ reducedMotion: true });
    render(<App />);
    expect(
      screen.getByRole('heading', { level: 2, name: 'Watch the trailer' }),
    ).toBeInTheDocument();
    expect(play()).toHaveAccessibleName(`Play trailer: ${TRAILER.title}`);
    expect(screen.getByText('Playing loads YouTube.')).toBeInTheDocument();
  });

  it('opens a dialog with one iframe, and nothing else changes', async () => {
    setMedia({ reducedMotion: true });
    const { container } = render(<App />);
    await userEvent.click(play());

    const dialog = screen.getByRole('dialog', { name: TRAILER.title });
    const frames = container.querySelectorAll('iframe');
    expect(frames).toHaveLength(1);
    expect(dialog).toContainElement(frames[0]!);
    expect(frames[0]).toHaveAttribute('src', embedUrl(TRAILER.id));
    expect(frames[0]).toHaveAttribute('title', TRAILER.title);
    // Fullscreen comes from `allowfullscreen` alone: naming it in both draws a browser warning.
    expect(frames[0]).toHaveAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
    expect(frames[0]).toHaveAttribute('allowfullscreen');
  });

  it('closes, removes the iframe and returns focus to the play button', async () => {
    setMedia({ reducedMotion: true });
    const { container } = render(<App />);
    await userEvent.click(play());
    await userEvent.click(screen.getByRole('button', { name: 'Close trailer' }));

    expect(container.querySelector('iframe')).toBeNull();
    expect(container.querySelector('dialog')).not.toHaveAttribute('open');
    expect(play()).toHaveFocus();
  });

  const renderScene = () =>
    render(
      <MotionProvider>
        <Trailer scene={SCENES[6]!} />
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
