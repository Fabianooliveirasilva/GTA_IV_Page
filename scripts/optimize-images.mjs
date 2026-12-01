// Builds the responsive variants and typed manifest for the active media set.
// Usage: node scripts/optimize-images.mjs [--set official|original|placeholder]
import { resolve } from 'node:path';
import sharp from 'sharp';
import { placeholderSource } from './make-placeholders.mjs';
import { MEDIA_CONFIG } from './media.config.ts';
import { buildMedia } from './media/pipeline.ts';
import { resolveProjectMediaSet } from './media/project-set.ts';

const root = resolve(import.meta.dirname, '..');
const PLACEHOLDER_LONG_SIDE = 2560;

sharp.concurrency(2);

try {
  const set = resolveProjectMediaSet(root, process.argv.slice(2), process.env);
  const started = Date.now();
  const manifest = await buildMedia({
    set,
    config: MEDIA_CONFIG,
    sourceDir: resolve(root, 'assets-source', set),
    outDir: resolve(root, 'public/media', set),
    manifestPath: resolve(root, 'src/config/media.generated.ts'),
    generateSource: (_key, index, [w, h]) => {
      const scale = PLACEHOLDER_LONG_SIDE / Math.max(w, h);
      return placeholderSource(index, Math.round(w * scale), Math.round(h * scale));
    },
    // Placeholders are flat gradients: favour speed. Real artwork gets full AVIF effort.
    effort: set === 'placeholder' ? 2 : 6,
  });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`media: ${Object.keys(manifest).length} images ready (${set} set, ${seconds}s)`);
} catch (error) {
  console.error(`media: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
