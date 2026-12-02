// Lighthouse CI for mobile, then desktop, then a summary. Usage: npm run build && npm run lhci
// A miss on one preset still measures the other; any miss fails the command.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const cli = createRequire(import.meta.url).resolve('@lhci/cli/src/cli.js');
const PRESETS = ['mobile', 'desktop'];

rmSync(join(root, '.lighthouseci'), { recursive: true, force: true });

for (const preset of PRESETS) {
  const { status } = spawnSync(
    process.execPath,
    [cli, 'autorun', `--config=lighthouserc.${preset}.cjs`],
    { cwd: root, stdio: 'inherit' },
  );
  if (status !== 0) process.exitCode = 1;
}

/** @param {number[]} values @returns {number} */
const median = (values) => [...values].sort((a, b) => a - b)[values.length >> 1] ?? Number.NaN;

for (const preset of PRESETS) {
  const dir = join(root, '.lighthouseci', preset);
  const reports = existsSync(dir)
    ? readdirSync(dir)
        .filter((file) => file.endsWith('.report.json'))
        .map((file) => JSON.parse(readFileSync(join(dir, file), 'utf8')))
    : [];
  if (reports.length === 0) {
    console.log(`${preset}: no reports`);
    process.exitCode = 1;
    continue;
  }
  /** @param {string} audit @returns {number[]} */
  const value = (audit) => reports.map((report) => report.audits[audit].numericValue);
  const tbt = value('total-blocking-time').map(Math.round);
  console.log(
    `${preset}: performance ${median(reports.map((r) => r.categories.performance.score))}, ` +
      `LCP ${Math.round(median(value('largest-contentful-paint')))} ms, ` +
      `CLS ${median(value('cumulative-layout-shift')).toFixed(3)}, ` +
      `TBT ${median(tbt)} ms (runs: ${tbt.join(', ')}), ` +
      `benchmarkIndex ${reports.map((r) => r.environment.benchmarkIndex).join(', ')}`,
  );
}
