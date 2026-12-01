import type { CSSProperties, ReactNode } from 'react';
import type { SceneId } from '../config/scenes.ts';
import '../styles/pinned.css';

interface PinnedSceneProps {
  id: SceneId;
  /** Extra scroll distance while the stage holds still, in screen heights ×100 (svh). */
  pin: { desktop: number; mobile: number };
  /** Where in the pin the scene is composed (0–1); the marker, and so the anchor, sits there. */
  rest: number;
  className?: string;
  children: ReactNode;
}

/** A stage that holds still (CSS sticky) inside a taller wrapper while the scene plays. */
export function PinnedScene({ id, pin, rest, className, children }: PinnedSceneProps) {
  const style = {
    '--pin-desktop': pin.desktop,
    '--pin-mobile': pin.mobile,
    '--rest': rest,
  } as CSSProperties;

  return (
    <div
      className={className ? `pinned ${className}` : 'pinned'}
      style={style}
      data-pin-mobile={pin.mobile === 0 ? 'none' : undefined}
    >
      <div id={id} className="pinned__rest" />
      <section aria-labelledby={`${id}-heading`} className="pinned__stage">
        {children}
      </section>
    </div>
  );
}
