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
  const upload = { sets: readdirSync(join(dist, 'media')), url: process.env['DEPLOY_URL'] };
  // The live site must already be closed before artwork is sent to it.
  await assertSafeToUpload(upload).catch((error) => {
    throw new Error(`${error.message} Nothing was uploaded.`);
  });
  // Added here, not at build time, so Lighthouse still measures SEO on the build.
  const headers = join(dist, '_headers');
  writeFileSync(headers, withNoIndex(readFileSync(headers, 'utf8')));

  const require = createRequire(import.meta.url);
  const manifest = require.resolve('wrangler/package.json');
  const cli = join(dirname(manifest), require(manifest).bin.wrangler);
  const { status } = spawnSync(process.execPath, [cli, 'deploy'], { cwd: root, stdio: 'inherit' });
  process.exitCode = status ?? 1;
  // And it must still be closed with the new version live.
  if (status === 0) {
    await assertSafeToUpload(upload).catch((error) => {
      throw new Error(`${error.message} THE NEW VERSION IS LIVE: run npx wrangler rollback.`);
    });
  }
} catch (error) {
  console.error(`deploy: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
