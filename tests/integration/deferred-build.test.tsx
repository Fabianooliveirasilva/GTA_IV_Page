import { render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { useSceneTimeline, type BuildTimeline } from '../../src/hooks/useSceneTimeline.ts';
import { setMedia } from '../support/environment.ts';

const built: string[] = [];
const build: BuildTimeline = (scope) => {
  built.push(scope.id);
};

function Scene({ id }: { id: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useSceneTimeline(ref, build);
  return <div ref={ref} id={id} />;
}

/** jsdom has no layout: place each scene by its id (the viewport is 768 px tall). */
const TOPS: Record<string, number> = { above: -2000, here: 0, below: 2000, further: 4000 };

const renderScenes = (...ids: string[]) =>
  render(
    <MotionProvider>
      {ids.map((id) => (
        <Scene key={id} id={id} />
      ))}
    </MotionProvider>,
  );

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const top = TOPS[this.id] ?? 0;
    return { top, bottom: top + 800 } as DOMRect;
  });
});

afterEach(() => {
  built.length = 0;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('building scenes', () => {
  it('builds the scene on screen at once, so it never flashes its end state', () => {
    renderScenes('here', 'below');
    expect(built).toEqual(['here']);
  });

  it('gives every off-screen scene a task of its own, in page order', () => {
    const tasks: (() => void)[] = [];
    vi.spyOn(window, 'setTimeout').mockImplementation(((task: () => void) =>
      tasks.push(task)) as unknown as typeof window.setTimeout);

    renderScenes('above', 'here', 'below', 'further');
    expect(built).toEqual(['here']);
    expect(tasks).toHaveLength(3);

    tasks[0]!();
    expect(built).toEqual(['here', 'above']);
    tasks[1]!();
    tasks[2]!();
    expect(built).toEqual(['here', 'above', 'below', 'further']);
  });

  it('drops a pending build when the scene goes away', () => {
    const view = renderScenes('below');
    view.unmount();
    vi.runAllTimers();
    expect(built).toEqual([]);
  });

  it('drops a pending build when motion is reduced first', () => {
    renderScenes('below');
    setMedia({ reducedMotion: true });
    vi.runAllTimers();
    expect(built).toEqual([]);
  });
});
