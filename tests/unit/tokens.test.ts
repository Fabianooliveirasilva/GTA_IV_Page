// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(resolve(import.meta.dirname, '../..', path), 'utf8');

describe('design tokens', () => {
  it('match the colour table in DESIGN_SYSTEM.md', () => {
    const documented = [
      ...read('docs/design/DESIGN_SYSTEM.md').matchAll(
        /^\| `(--color-[a-z]+)` \| `(#[0-9A-Fa-f]{6})`/gm,
      ),
    ];
    const css = read('src/styles/tokens.css').toLowerCase();

    expect(documented).toHaveLength(9);
    for (const [, name, hex] of documented) {
      expect(css).toContain(`${name}: ${hex!.toLowerCase()};`);
    }
  });
});
