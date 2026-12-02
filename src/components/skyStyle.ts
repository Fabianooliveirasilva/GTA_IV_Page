import type { CSSProperties } from 'react';
import { inkFor } from '../animation/sky.ts';

/** A scene's own sky and the ink that reads on it: its colours when no backdrop is behind it. */
export function skyStyle(sky: string): CSSProperties {
  return { '--scene-sky': sky, '--scene-ink': inkFor(sky) } as CSSProperties;
}
