import { describe, expect, it } from 'vitest';
import { repoViolations } from '../../scripts/repo/check.ts';

const flagged = (path: string, content?: string) =>
  repoViolations([{ path, ...(content === undefined ? {} : { content }) }]).length;

describe('repoViolations', () => {
  it.each([
    'assets-source/official/jason.jpg',
    'public/media/original/hero.art-640.avif',
    'src/trailer.mp4',
    'docs/clip.WEBM',
    'src/theme.mp3',
    'public/radio.wav',
    'src/assets/jason.png',
    'docs/screens/hero.JPG',
    'public/poster.webp',
    'src/clip.mov',
    'src/theme.ogg',
    'public/icon.ico',
    'docs/shot.bmp',
    'docs/scan.tiff',
  ])('flags %s', (path) => {
    expect(flagged(path)).toBe(1);
  });

  it('flags a stored report that was made with official artwork', () => {
    const report = '{"url":"http://localhost/media/official/hero.avif"}';
    expect(flagged('docs/performance/reports/run.json', report)).toBe(1);
  });

  it('accepts the favicon, the visual baselines, clean reports and code', () => {
    expect(
      repoViolations([
        { path: 'public/favicon.svg' },
        { path: 'tests/visual/hero.spec.ts-snapshots/hero-local-desktop.png' },
        { path: 'docs/performance/reports/run.json', content: '{"url":"/media/placeholder/a"}' },
        { path: 'scripts/media/lib.ts' },
      ]),
    ).toEqual([]);
  });

  it('names the file and the reason', () => {
    expect(repoViolations([{ path: 'src/theme.mp3' }])[0]).toMatch(/src\/theme\.mp3.*video|audio/);
  });
});
