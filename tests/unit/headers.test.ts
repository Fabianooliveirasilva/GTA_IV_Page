// @vitest-environment node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { forLocalPreview, headersFor, parseHeaders } from '../../scripts/headers/lib.ts';

const FILE = `# production headers
/*
  X-Frame-Options: DENY
  Content-Security-Policy: default-src 'self'; frame-src https://example.com

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/
  Cache-Control: no-cache
  X-Frame-Options: SAMEORIGIN
`;

describe('parseHeaders', () => {
  it('parses paths with their headers and skips comments', () => {
    expect(parseHeaders(FILE).map((rule) => rule.path)).toEqual(['/*', '/assets/*', '/']);
    expect(parseHeaders(FILE)[0]!.headers).toEqual([
      ['X-Frame-Options', 'DENY'],
      ['Content-Security-Policy', "default-src 'self'; frame-src https://example.com"],
    ]);
  });

  it('throws on a header line before any path', () => {
    expect(() => parseHeaders('  X-Frame-Options: DENY')).toThrow(/before any path/);
  });

  it('throws on an indented line that is not a header', () => {
    expect(() => parseHeaders('/*\n  nonsense')).toThrow(/Name: value/);
  });
});

describe('headersFor', () => {
  const rules = parseHeaders(FILE);

  it('merges the rules that match', () => {
    expect(headersFor(rules, '/assets/x.js?v=1')).toEqual({
      'X-Frame-Options': 'DENY',
      'Content-Security-Policy': "default-src 'self'; frame-src https://example.com",
      'Cache-Control': 'public, max-age=31536000, immutable',
    });
  });

  it('matches an exact path only exactly, joining repeats as Cloudflare does', () => {
    expect(headersFor(rules, '/')['Cache-Control']).toBe('no-cache');
    expect(headersFor(rules, '/')['X-Frame-Options']).toBe('DENY, SAMEORIGIN');
    expect(headersFor(rules, '/favicon.svg')['Cache-Control']).toBeUndefined();
  });
});

describe('local preview (S6-3)', () => {
  const production = headersFor(
    parseHeaders(readFileSync(resolve(import.meta.dirname, '../../public/_headers'), 'utf8')),
    '/',
  );

  it('keeps upgrade-insecure-requests in production', () => {
    expect(production['Content-Security-Policy']).toContain('upgrade-insecure-requests');
  });

  it('drops only that directive on plain-http localhost', () => {
    const local = forLocalPreview(production);
    expect(local['Content-Security-Policy']).toBe(
      production['Content-Security-Policy']!.replace('; upgrade-insecure-requests', ''),
    );
    expect({ ...local, 'Content-Security-Policy': '' }).toEqual({
      ...production,
      'Content-Security-Policy': '',
    });
  });
});
