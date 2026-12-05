// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { assertSafeToUpload, isGated, withNoIndex } from '../../scripts/deploy/lib.ts';
import { headersFor, parseHeaders } from '../../scripts/headers/lib.ts';

describe('isGated', () => {
  it.each([
    [302, 'https://team.cloudflareaccess.com/cdn-cgi/access/login/x'],
    [303, 'https://team.cloudflareaccess.com/login'],
    [401, null],
    [403, null],
  ])('accepts %s %s', (status, location) => {
    expect(isGated(status, location)).toBe(true);
  });

  it.each([
    [200, null],
    [404, null],
    [302, null],
    [302, '/login'],
    [302, 'https://cloudflareaccess.com.evil.test/'],
    [302, 'https://evilcloudflareaccess.com/'],
    [302, 'http://team.cloudflareaccess.com/'],
  ])('rejects %s %s', (status, location) => {
    expect(isGated(status, location)).toBe(false);
  });
});

describe('withNoIndex', () => {
  const headers =
    '# comment\n/*\n  X-Frame-Options: DENY\n\n/assets/*\n  Cache-Control: immutable\n';

  it('adds the header to every response and keeps the others', () => {
    const rules = parseHeaders(withNoIndex(headers));
    expect(headersFor(rules, '/')).toEqual({
      'X-Robots-Tag': 'noindex, nofollow',
      'X-Frame-Options': 'DENY',
    });
    expect(headersFor(rules, '/assets/a.js')['Cache-Control']).toBe('immutable');
  });

  it('does not add it twice', () => {
    expect(withNoIndex(withNoIndex(headers))).toBe(withNoIndex(headers));
  });

  it('fails when there is no rule for every path', () => {
    expect(() => withNoIndex('/assets/*\n  A: b\n')).toThrow('/*');
  });
});

describe('assertSafeToUpload', () => {
  const url = 'https://site.example.workers.dev';
  const answer = (status: number, location?: string) =>
    vi.fn(() =>
      Promise.resolve(
        new Response(null, { status, ...(location ? { headers: { location } } : {}) }),
      ),
    );

  it('lets a placeholder build through without a request', async () => {
    const request = answer(200);
    await assertSafeToUpload({ sets: ['placeholder'], url, request });
    expect(request).not.toHaveBeenCalled();
  });

  it('lets artwork through only to a gated address, without following the redirect', async () => {
    const request = answer(302, 'https://team.cloudflareaccess.com/login');
    await assertSafeToUpload({ sets: ['official'], url, request });
    expect(request).toHaveBeenCalledWith(url, { redirect: 'manual' });
  });

  it('stops artwork going to an open address', async () => {
    await expect(
      assertSafeToUpload({ sets: ['official'], url, request: answer(200) }),
    ).rejects.toThrow('not behind Cloudflare Access');
  });

  it('treats any set other than the placeholders as artwork', async () => {
    await expect(
      assertSafeToUpload({ sets: ['original'], url, request: answer(200) }),
    ).rejects.toThrow('not behind Cloudflare Access');
  });

  it('stops when the address cannot be checked', async () => {
    const request = vi.fn(() => Promise.reject(new Error('offline')));
    await expect(assertSafeToUpload({ sets: ['official'], url, request })).rejects.toThrow(
      'offline',
    );
  });
});
