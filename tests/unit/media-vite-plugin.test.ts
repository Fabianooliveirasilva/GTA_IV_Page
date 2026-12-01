// @vitest-environment node
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { pruneForeignMedia } from '../../scripts/media/vite-plugin.ts';

let root = '';

afterEach(async () => {
  vi.unstubAllEnvs();
  await rm(root, { recursive: true, force: true });
});

describe('pruneForeignMedia', () => {
  it('keeps only the active media set in a real production build', async () => {
    vi.stubEnv('MEDIA_SET', 'placeholder');
    root = await mkdtemp(join(tmpdir(), 'vite-prune-'));
    for (const set of ['official', 'original', 'placeholder']) {
      await mkdir(join(root, 'public/media', set), { recursive: true });
      await writeFile(join(root, 'public/media', set, 'image.jpg'), set);
    }
    await writeFile(join(root, 'index.html'), '<!doctype html><title>t</title>');

    await build({ root, configFile: false, logLevel: 'silent', plugins: [pruneForeignMedia()] });

    expect(await readdir(join(root, 'dist/media'))).toEqual(['placeholder']);
  });

  it('fails the build when a .env file tries to choose the media set', async () => {
    vi.stubEnv('MEDIA_SET', 'placeholder');
    root = await mkdtemp(join(tmpdir(), 'vite-prune-'));
    await writeFile(join(root, 'index.html'), '<!doctype html><title>t</title>');
    await writeFile(join(root, '.env'), 'MEDIA_SET=official\n');

    await expect(
      build({ root, configFile: false, logLevel: 'silent', plugins: [pruneForeignMedia()] }),
    ).rejects.toThrow(/\.env/);
  });
});
