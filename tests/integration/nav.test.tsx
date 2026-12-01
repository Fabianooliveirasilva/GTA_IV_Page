import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { SCENES } from '../../src/config/scenes.ts';
import { intersect, setMedia } from '../support/environment.ts';

const nav = () => within(screen.getByRole('navigation', { name: 'Scenes' }));
const links = () => nav().getAllByRole('link');
const menuButton = () => nav().getByRole('button', { name: 'Scenes' });

describe('navigation', () => {
  it('offers a skip link as the first focusable element', async () => {
    render(<App />);
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveFocus();
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
  });

  it('links every scene by its time of day', () => {
    render(<App />);
    expect(links().map((link) => [link.getAttribute('href'), link.textContent])).toEqual(
      SCENES.map((scene) => [`#${scene.id}`, `${scene.time} ${scene.navLabel}`]),
    );
  });

  it('returns to the start from the wordmark', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: 'Vice City, back to the start' })).toHaveAttribute(
      'href',
      '#hero',
    );
  });

  it('marks the scene in view', () => {
    render(<App />);
    intersect('leonida');
    const current = links().filter((link) => link.getAttribute('aria-current') === 'location');
    expect(current.map((link) => link.getAttribute('href'))).toEqual(['#leonida']);
  });

  it('opens and closes the compact menu', async () => {
    render(<App />);
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(menuButton());
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true');

    links()[2]!.focus();
    await userEvent.keyboard('{Escape}');
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton()).toHaveFocus();

    await userEvent.click(menuButton());
    await userEvent.click(links()[1]!);
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('lets the visitor reduce effects', async () => {
    render(<App />);
    const toggle = screen.getByRole('button', { name: 'Reduce effects' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset['motion']).toBe('reduced');
  });

  it('shows the system preference as locked on', () => {
    setMedia({ reducedMotion: true });
    render(<App />);
    const toggle = screen.getByRole('button', { name: 'Reduce effects' });
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(toggle).toBeDisabled();
  });
});
