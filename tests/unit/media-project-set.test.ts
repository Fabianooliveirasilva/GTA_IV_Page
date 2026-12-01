// @vitest-environment node
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { resolveProjectMediaSet } from '../../scripts/media/project-set.ts';

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'media-env-'));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

describe('resolveProjectMediaSet', () => {
  it('resolves from the environment when no .env file defines the set', async () => {
    await writeFile(join(root, '.env'), 'VITE_OTHER=1\n# MEDIA_SET=official\nOLD_MEDIA_SET=x\n');
    expect(resolveProjectMediaSet(root, [], { MEDIA_SET: 'original' })).toBe('original');
  });

  it.each([
    ['.env', 'MEDIA_SET=official'],
    ['.env.local', 'VITE_MEDIA_SET=official'],
    ['.env.production', '  export MEDIA_SET = original'],
    ['.env.production.local', 'FOO=1\r\nVITE_MEDIA_SET="original"'],
  ])('fails instead of silently ignoring a definition in %s', async (file, content) => {
    await writeFile(join(root, file), content);
    expect(() => resolveProjectMediaSet(root, [], {})).toThrow(
      new RegExp(`${file.replaceAll('.', '\\.')}.*shell`),
    );
  });
});
