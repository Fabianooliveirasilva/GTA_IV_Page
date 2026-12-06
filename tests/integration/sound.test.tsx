import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { announceTrailer } from '../../src/audio/trailer-hold.ts';
import { setMedia } from '../support/environment.ts';
import { FakeAudioContext, installFakeAudio, removeFakeAudio } from '../support/audio.ts';

let contexts: FakeAudioContext[];
beforeEach(() => {
  contexts = installFakeAudio();
  setMedia({ reducedMotion: true });
});
afterEach(() => {
  removeFakeAudio();
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

const sound = () => screen.getByRole('button', { name: 'Sound' });
const level = (context: FakeAudioContext) => context.gains[0]!.gain.calls.at(-1)?.[1];

/** Presses Sound and waits for the lazily loaded engine to start playing. */
async function turnOn() {
  await userEvent.click(sound());
  await waitFor(() => expect(level(contexts[0]!)).toBeGreaterThan(0));
}

function hideTab(hidden: boolean) {
  Object.defineProperty(document, 'hidden', { configurable: true, value: hidden });
  act(() => {
    document.dispatchEvent(new Event('visibilitychange'));
  });
}

describe('sound', () => {
  it('has no button where Web Audio does not exist', () => {
    removeFakeAudio();
    render(<App />);
    expect(screen.queryByRole('button', { name: 'Sound' })).toBeNull();
  });

  it('is off and creates no audio context until the visitor presses the button', () => {
    render(<App />);
    expect(sound()).toHaveAttribute('aria-pressed', 'false');
    expect(contexts).toHaveLength(0);
  });

  it('starts inside the click: one context, resumed at once, then playing', async () => {
    render(<App />);
    await userEvent.click(sound());
    expect(contexts).toHaveLength(1);
    expect(contexts[0]!.resume).toHaveBeenCalled();
    expect(sound()).toHaveAttribute('aria-pressed', 'true');
    await waitFor(() => expect(level(contexts[0]!)).toBeGreaterThan(0));
  });

  it('turns off and on again with the same context', async () => {
    render(<App />);
    await turnOn();
    await userEvent.click(sound());
    expect(sound()).toHaveAttribute('aria-pressed', 'false');
    expect(level(contexts[0]!)).toBe(0);
    await userEvent.click(sound());
    expect(sound()).toHaveAttribute('aria-pressed', 'true');
    expect(level(contexts[0]!)).toBeGreaterThan(0);
    expect(contexts).toHaveLength(1);
  });

  it('keeps one context when pressed again before the engine has loaded', async () => {
    render(<App />);
    await userEvent.click(sound());
    await userEvent.click(sound());
    await userEvent.click(sound());
    expect(contexts).toHaveLength(1);
    await waitFor(() => expect(level(contexts[0]!)).toBeGreaterThan(0));
  });

  it('goes quiet while the trailer is open and comes back after', async () => {
    render(<App />);
    await turnOn();
    act(() => announceTrailer(true));
    expect(level(contexts[0]!)).toBe(0);
    expect(sound()).toHaveAttribute('aria-pressed', 'true');
    act(() => announceTrailer(false));
    expect(level(contexts[0]!)).toBeGreaterThan(0);
  });

  it('stays off when the trailer closes if it was off', async () => {
    render(<App />);
    await turnOn();
    await userEvent.click(sound());
    act(() => announceTrailer(true));
    act(() => announceTrailer(false));
    expect(level(contexts[0]!)).toBe(0);
  });

  it('follows the same rule when the tab is hidden', async () => {
    render(<App />);
    await turnOn();
    hideTab(true);
    expect(level(contexts[0]!)).toBe(0);
    hideTab(false);
    expect(level(contexts[0]!)).toBeGreaterThan(0);
  });

  it('is not changed by Reduce effects', async () => {
    render(<App />);
    await turnOn();
    await userEvent.click(screen.getByRole('button', { name: 'Reduce effects' }));
    expect(sound()).toHaveAttribute('aria-pressed', 'true');
    expect(level(contexts[0]!)).toBeGreaterThan(0);
  });

  it('closes the context when the page goes away', async () => {
    const { unmount } = render(<App />);
    await turnOn();
    unmount();
    expect(contexts[0]!.close).toHaveBeenCalledTimes(1);
  });

  it('opens the trailer dialog from the real player and goes quiet', async () => {
    render(<App />);
    await turnOn();
    await userEvent.click(screen.getByRole('button', { name: /Play trailer/ }));
    expect(level(contexts[0]!)).toBe(0);
  });
});
