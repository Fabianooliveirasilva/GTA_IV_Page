// Checks every file git tracks against the legal rules. Usage: npm run check:repo
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { repoViolations } from './repo/check.ts';

const root = resolve(import.meta.dirname, '..');
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
  .split('\0')
  .filter(Boolean);

const violations = repoViolations(
  tracked.map((path) => {
    const file = resolve(root, path);
    return path.endsWith('.json') && existsSync(file)
      ? { path, content: readFileSync(file, 'utf8') }
      : { path };
  }),
);

for (const violation of violations) console.error(violation);
console.log(`${tracked.length} tracked files, ${violations.length} violations`);
if (violations.length > 0) process.exitCode = 1;
