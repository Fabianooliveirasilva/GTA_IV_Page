import { createContext, useContext } from 'react';

export type MotionMode = 'full' | 'reduced';

export interface MotionState {
  mode: MotionMode;
  /** The operating system asks for reduced motion; the visitor toggle cannot override it. */
  systemReduced: boolean;
  /** A weak device whose visitor has not chosen yet: point at the toggle, never press it. */
  suggestReduced: boolean;
  toggleReducedEffects: () => void;
}

export const MotionContext = createContext<MotionState | null>(null);

export function useMotion(): MotionState {
  const state = useContext(MotionContext);
  if (!state) throw new Error('useMotion must be used inside MotionProvider');
  return state;
}
