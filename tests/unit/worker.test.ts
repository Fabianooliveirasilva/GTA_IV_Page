// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { isGated } from '../../scripts/deploy/lib.ts';
import worker from '../../worker/index.ts';

const PASSWORD = 'correct-horse-battery-staple';

const assets = () => ({ fetch: vi.fn(() => Promise.resolve(new Response('the page'))) });

const basic = (user: string, password: string) =>
  `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`;

const visit = (authorization?: string, path = '/') =>
  new Request(`https://site.example.workers.dev${path}`, {
    ...(authorization === undefined ? {} : { headers: { authorization } }),
  });

describe('the password gate', () => {
  it.each(['/', '/media/official/hero.art-640.avif', '/assets/index.js', '/robots.txt'])(
    'turns away a visitor without a password from %s',
    async (path) => {
      const ASSETS = assets();
      const response = await worker.fetch(visit(undefined, path), {
        ASSETS,
        SITE_PASSWORD: PASSWORD,
      });
      expect(response.status).toBe(401);
      expect(response.headers.get('www-authenticate')).toBe('Basic realm="Vice City"');
      expect(response.headers.get('cache-control')).toBe('no-store');
      expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
      expect(ASSETS.fetch).not.toHaveBeenCalled();
      expect(isGated(response.status, null)).toBe(true);
    },
  );

  it.each([
    ['a wrong password', basic('me', 'wrong-password-entirely')],
    ['a prefix of it', basic('me', PASSWORD.slice(0, -1))],
    ['an empty one', basic('me', '')],
    ['no colon', `Basic ${Buffer.from(PASSWORD).toString('base64')}`],
    ['text that is not base64', 'Basic %%%'],
    ['another scheme', `Bearer ${PASSWORD}`],
  ])('refuses %s', async (_name, authorization) => {
    const response = await worker.fetch(visit(authorization), {
      ASSETS: assets(),
      SITE_PASSWORD: PASSWORD,
    });
    expect(response.status).toBe(401);
  });

  it('serves the file for the right password, whatever the user name', async () => {
    const ASSETS = assets();
    const request = visit(basic('anyone', PASSWORD));
    const response = await worker.fetch(request, { ASSETS, SITE_PASSWORD: PASSWORD });
    expect(await response.text()).toBe('the page');
    expect(ASSETS.fetch).toHaveBeenCalledWith(request);
  });

  it('keeps the files it serves out of shared caches', async () => {
    // A response marked `public` may be stored by a shared cache even though the request carried a
    // password (RFC 9111, 3.5), and handed to visitors who never typed it.
    const ASSETS = {
      fetch: vi.fn(() =>
        Promise.resolve(
          new Response('art', {
            headers: {
              'Cache-Control': 'public, max-age=31536000, immutable',
              'Content-Type': 'image/avif',
            },
          }),
        ),
      ),
    };
    const response = await worker.fetch(
      visit(basic('me', PASSWORD), '/media/official/hero.art-640.avif'),
      { ASSETS, SITE_PASSWORD: PASSWORD },
    );
    expect(response.headers.get('cache-control')).toBe('private, max-age=31536000, immutable');
    expect(response.headers.get('content-type')).toBe('image/avif');
    expect(await response.text()).toBe('art');
  });

  it('marks a file without cache rules private too', async () => {
    const response = await worker.fetch(visit(basic('me', PASSWORD)), {
      ASSETS: assets(),
      SITE_PASSWORD: PASSWORD,
    });
    expect(response.headers.get('cache-control')).toBe('private');
  });

  it('accepts a password with colons and accents', async () => {
    const password = 'ção:praia:de:Leonida:2026';
    const response = await worker.fetch(visit(basic('me', password)), {
      ASSETS: assets(),
      SITE_PASSWORD: password,
    });
    expect(response.status).toBe(200);
  });

  it.each([
    ['no password is set', undefined],
    ['the password is too short to resist guessing', 'short-password'],
  ])('stays closed when %s', async (_name, SITE_PASSWORD) => {
    const response = await worker.fetch(visit(basic('me', SITE_PASSWORD ?? '')), {
      ASSETS: assets(),
      ...(SITE_PASSWORD === undefined ? {} : { SITE_PASSWORD }),
    });
    expect(response.status).toBe(401);
  });
});
