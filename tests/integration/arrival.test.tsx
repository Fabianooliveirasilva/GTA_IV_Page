import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { setMedia } from '../support/environment.ts';

const following = (a: Element, b: Element) =>
  Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

function staticPage() {
  setMedia({ reducedMotion: true });
  return render(<App />);
}

describe('arrival', () => {
  it('keeps hero then descent as two labelled regions', () => {
    const { container } = staticPage();
    const hero = screen.getByRole('region', { name: 'Grand Theft Auto VI' });
    const descent = screen.getByRole('region', { name: 'Vice City, USA.' });
    const arrival = container.querySelector('.arrival')!;

    expect(following(hero, descent)).toBe(true);
    expect(arrival.contains(hero) && arrival.contains(descent)).toBe(true);

    const heroMarker = arrival.querySelector('div#hero')!;
    const descentMarker = arrival.querySelector('div#descent')!;
    expect(following(heroMarker, descentMarker)).toBe(true);
    expect(following(descentMarker, hero)).toBe(true);
  });

  it('describes the descent', () => {
    staticPage();
    const descent = within(screen.getByRole('region', { name: 'Vice City, USA.' }));
    expect(descent.getByRole('heading', { level: 2 })).toHaveTextContent('Vice City, USA.');
    expect(descent.getByText('Sun on glass, money in motion.')).toBeInTheDocument();
    expect(descent.getByRole('img')).toHaveAttribute('alt', 'The Vice City skyline');
  });
});
