import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { LINKS } from '../../src/config/links.ts';
import { SCENES } from '../../src/config/scenes.ts';

describe('App shell', () => {
  it('renders the eight scenes in order inside the main landmark', () => {
    render(<App />);
    const main = screen.getByRole('main');
    const regions = within(main).getAllByRole('region');
    expect(regions.map((region) => region.getAttribute('aria-labelledby'))).toEqual(
      SCENES.map((scene) => `${scene.id}-heading`),
    );
    // Every scene id is an anchor target, in page order.
    const anchors = SCENES.map((scene) => main.querySelector(`#${scene.id}`)!);
    anchors.forEach((anchor, index) => {
      expect(anchor).not.toBeNull();
      const next = anchors[index + 1];
      if (next)
        expect(
          anchor.compareDocumentPosition(next) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
    });
  });

  it('labels every scene with its heading', () => {
    render(<App />);
    for (const scene of SCENES) {
      expect(screen.getByRole('region', { name: scene.heading })).toBeInTheDocument();
    }
  });

  it('has exactly one top-level heading', () => {
    render(<App />);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Grand Theft Auto VI');
  });

  it('states that this is an unofficial fan project', () => {
    render(<App />);
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Unofficial fan project. Not affiliated with, endorsed or sponsored by Rockstar Games or Take-Two Interactive.',
    );
  });

  it('opens official links safely in a new tab and says so', () => {
    render(<App />);
    const footer = within(screen.getByRole('contentinfo'));
    for (const link of Object.values(LINKS)) {
      const anchor = footer.getByRole('link', { name: `${link.label} (opens in new tab)` });
      expect(anchor).toHaveAttribute('href', link.href);
      expect(anchor).toHaveAttribute('target', '_blank');
      expect(anchor).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});
