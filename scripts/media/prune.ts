import { readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import type { MediaSetName } from '../../src/config/media.types.ts';
import { foreignMediaEntries } from './lib.ts';

/** Deletes every media set except the active one from a build output directory. */
export async function pruneMediaDir(mediaDir: string, active: MediaSetName): Promise<void> {
  let entries: string[];
  try {
    entries = await readdir(mediaDir);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return;
    throw error;
  }
  await Promise.all(
    foreignMediaEntries(entries, active).map((entry) =>
      rm(join(mediaDir, entry), { recursive: true, force: true }),
    ),
  );
}
