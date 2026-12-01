import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { MediaSetName } from '../../src/config/media.types.ts';
import { resolveMediaSet } from './lib.ts';

const ENV_FILE = /^\.env(\..+)?$/;
const DEFINITION = /^[ \t]*(?:export[ \t]+)?(?:VITE_)?MEDIA_SET[ \t]*=/m;

/**
 * The media set comes only from `--set` or the shell/CI environment: the image script runs
 * outside Vite and never loads `.env` files, so a definition there is rejected, not ignored.
 */
export function resolveProjectMediaSet(
  root: string,
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>>,
): MediaSetName {
  const offending = readdirSync(root, { withFileTypes: true })
    .filter((entry) => !entry.isDirectory() && ENV_FILE.test(entry.name))
    .find((entry) => DEFINITION.test(readFileSync(join(root, entry.name), 'utf8')));

  if (offending) {
    throw new Error(
      `${offending.name} defines the media set, which is not supported. ` +
        'Remove it and set MEDIA_SET in the shell or CI environment (e.g. MEDIA_SET=original npm run build).',
    );
  }
  return resolveMediaSet(argv, env);
}
