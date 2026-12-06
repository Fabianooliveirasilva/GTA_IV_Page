import { useRef, useState } from 'react';
import { useMotion } from '../app/motion-context.ts';
import type { SceneConfig } from '../config/scenes.ts';
import { useActiveScene } from '../hooks/useActiveScene.ts';
import { useSound } from '../hooks/useSound.ts';

export function Nav({ scenes }: { scenes: readonly SceneConfig[] }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const active = useActiveScene(scenes);
  const sound = useSound();
  const { mode, systemReduced, suggestReduced, toggleReducedEffects } = useMotion();

  return (
    <header className="site-nav">
      <a href="#hero" className="site-nav__wordmark" aria-label="Vice City, back to the start">
        Vice City
      </a>

      <nav
        aria-label="Scenes"
        className="site-nav__scenes"
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || !open) return;
          setOpen(false);
          menuButton.current?.focus();
        }}
      >
        <button
          ref={menuButton}
          type="button"
          className="site-nav__button site-nav__menu"
          aria-expanded={open}
          aria-controls="scene-list"
          onClick={() => setOpen(!open)}
        >
          Scenes
        </button>
        <ol id="scene-list" className="site-nav__list" data-open={open}>
          {scenes.map((scene) => (
            <li key={scene.id}>
              <a
                href={`#${scene.id}`}
                aria-current={active === scene.id ? 'location' : undefined}
                onClick={() => setOpen(false)}
              >
                <span className="site-nav__time">{scene.time}</span>{' '}
                <span className="site-nav__label">{scene.navLabel}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {sound.supported && (
        <button
          type="button"
          className="site-nav__button"
          aria-pressed={sound.on}
          onClick={sound.toggle}
        >
          Sound
        </button>
      )}
      <button
        type="button"
        className="site-nav__button"
        aria-pressed={mode === 'reduced'}
        disabled={systemReduced}
        title={systemReduced ? 'Your system asks for reduced motion' : undefined}
        aria-describedby={suggestReduced ? 'effects-hint' : undefined}
        onClick={toggleReducedEffects}
      >
        Reduce effects
      </button>
      {suggestReduced && (
        <p id="effects-hint" className="site-nav__hint">
          Slow device? Try this.
        </p>
      )}
    </header>
  );
}
