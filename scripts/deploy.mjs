// Uploads dist/ to Cloudflare. It does not build.
// Usage: npm run build && npm run deploy            (placeholder set)
//        MEDIA_SET=official npm run build && DEPLOY_URL=https://… npm run deploy
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { assertSafeToUpload, withNoIndex } from './deploy/lib.ts';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');

try {
  await assertSafeToUpload({
    sets: readdirSync(join(dist, 'media')),
    url: process.env['DEPLOY_URL'],
  });
  // Added here, not at build time, so Lighthouse still measures SEO on the build.
  const headers = join(dist, '_headers');
  writeFileSync(headers, withNoIndex(readFileSync(headers, 'utf8')));

  const require = createRequire(import.meta.url);
  const manifest = require.resolve('wrangler/package.json');
  const cli = join(dirname(manifest), require(manifest).bin.wrangler);
  const { status } = spawnSync(process.execPath, [cli, 'deploy'], { cwd: root, stdio: 'inherit' });
  process.exitCode = status ?? 1;
} catch (error) {
  console.error(`deploy: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
