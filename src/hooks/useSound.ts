import { useCallback, useEffect, useRef, useState } from 'react';
import { onTrailer } from '../audio/trailer-hold.ts';
import type { Engine } from '../audio/engine.ts';

type ContextConstructor = typeof AudioContext;

function contextConstructor(): ContextConstructor | undefined {
  if (typeof window === 'undefined') return undefined;
  const legacy = window as unknown as { webkitAudioContext?: ContextConstructor };
  return window.AudioContext ?? legacy.webkitAudioContext;
}

/**
 * The background loop's switch. It is off until the visitor presses the button, and silent while
 * the trailer dialog is open or the tab is hidden. The engine is a separate chunk, fetched on the
 * first press; the audio context is created and resumed inside that press, because Safari only
 * allows it there.
 */
export function useSound() {
  const [supported] = useState(() => contextConstructor() !== undefined);
  const [on, setOn] = useState(false);
  const [engine, setEngine] = useState<Engine | null>(null);
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [tabHidden, setTabHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );
  const context = useRef<AudioContext | null>(null);
  const live = useRef<Engine | null>(null);

  useEffect(() => onTrailer(setTrailerOpen), []);

  useEffect(() => {
    const update = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    engine?.setAudible(on && !trailerOpen && !tabHidden);
  }, [engine, on, trailerOpen, tabHidden]);

  useEffect(
    () => () => {
      if (live.current) live.current.close();
      else void context.current?.close();
      live.current = null;
      context.current = null;
    },
    [],
  );

  const toggle = useCallback(() => {
    if (on) {
      setOn(false);
      return;
    }
    setOn(true);
    if (context.current) return;
    const Constructor = contextConstructor();
    if (!Constructor) return;
    const created = new Constructor();
    context.current = created;
    void created.resume().catch(() => undefined);
    import('../audio/engine.ts')
      .then(({ createEngine }) => {
        if (context.current !== created) return;
        live.current = createEngine(created);
        setEngine(live.current);
      })
      .catch(() => {
        if (context.current !== created) return;
        context.current = null;
        void created.close();
        setOn(false);
      });
  }, [on]);

  return { supported, on, toggle };
}
