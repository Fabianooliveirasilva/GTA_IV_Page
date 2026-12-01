import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import type { MediaSetName } from '../../src/config/media.types.ts';
import { resolveProjectMediaSet } from './project-set.ts';
import { pruneMediaDir } from './prune.ts';

/** `public/` is copied wholesale, so drop any other media set from the build output. */
export function pruneForeignMedia(): Plugin {
  let set: MediaSetName;
  let outDir = '';
  return {
    name: 'prune-foreign-media',
    apply: 'build',
    configResolved(config) {
      set = resolveProjectMediaSet(config.root, [], process.env);
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      await pruneMediaDir(resolve(outDir, 'media'), set);
    },
  };
}
