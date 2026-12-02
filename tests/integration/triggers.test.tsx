import { render } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { setMedia } from '../support/environment.ts';

const count = () => ScrollTrigger.getAll().length;

afterEach(() => {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

describe('scroll trigger budget', () => {
  it('uses five on desktop: the sky and four scenes', () => {
    render(<App />);
    expect(count()).toBe(5);
  });

  it('uses six on mobile: the sky, the arrival, two portraits, Leonida and nightlife', () => {
    setMedia({ desktop: false });
    render(<App />);
    expect(count()).toBe(6);
  });

  it('uses none in reduced motion', () => {
    setMedia({ reducedMotion: true });
    render(<App />);
    expect(count()).toBe(0);
  });

  it('keeps only the sky and the scenes that need no pin on short screens', () => {
    setMedia({ short: true });
    render(<App />);
    expect(count()).toBe(2);
  });

  it('never exceeds twenty, whatever the screen', () => {
    for (const media of [{ desktop: true }, { desktop: false }, { short: true }]) {
      setMedia({ desktop: true, short: false, ...media });
      const view = render(<App />);
      expect(count()).toBeLessThanOrEqual(20);
      view.unmount();
    }
  });
});
