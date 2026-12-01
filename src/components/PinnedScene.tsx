import { forwardRef, type CSSProperties, type ReactNode } from 'react';
import { inkFor } from '../animation/sky.ts';
import type { SceneId } from '../config/scenes.ts';
import '../styles/pinned.css';

interface PinnedSceneProps {
  id: SceneId;
  /** Extra scroll distance while the stage holds still, in svh (1 = 1% of the screen height). */
  pin: { desktop: number; mobile: number };
  /** Where in the pin the scene is composed (0–1); the marker, and so the anchor, sits there. */
  rest: number;
  /** The scene's sky: its static background, and the ink that reads on it. */
  sky?: string;
  className?: string;
  children: ReactNode;
}

/** A stage that holds still (CSS sticky) inside a taller wrapper while the scene plays. */
export const PinnedScene = forwardRef<HTMLDivElement, PinnedSceneProps>(function PinnedScene(
  { id, pin, rest, sky, className, children },
  ref,
) {
  const style = {
    '--pin-desktop': pin.desktop,
    '--pin-mobile': pin.mobile,
    '--rest': rest,
    ...(sky && { '--scene-sky': sky, '--scene-ink': inkFor(sky) }),
  } as CSSProperties;
  const classes = ['pinned', sky && 'pinned--sky', className].filter(Boolean).join(' ');

  return (
    <div
      ref={ref}
      className={classes}
      style={style}
      data-pin-mobile={pin.mobile === 0 ? 'none' : undefined}
    >
      <div id={id} className="pinned__rest" />
      <section aria-labelledby={`${id}-heading`} className="pinned__stage">
        {children}
      </section>
    </div>
  );
});
