import { expect, test, type Page } from '@playwright/test';
import { SCENES } from '../../src/config/scenes.ts';
import { TRAILER } from '../../src/config/trailer.ts';
import { introDone, scrollToScene, settled, watchProblems } from './support.ts';

test('serves the production headers', async ({ page }) => {
  const script = page.waitForResponse((response) => /\/assets\/.*\.js$/.test(response.url()));
  const document = (await page.goto('/'))!.headers();

  expect(document['content-security-policy']).toContain("default-src 'self'");
  expect(document['content-security-policy']).toContain(
    'frame-src https://www.youtube-nocookie.com',
  );
  expect(document['content-security-policy']).not.toContain('unsafe');
  expect(document['x-frame-options']).toBe('DENY');
  expect(document['x-content-type-options']).toBe('nosniff');
  // A returning visitor must get the new build, while hashed files stay cached for good.
  expect(document['cache-control']).toBe('no-cache');
  expect((await script).headers()['cache-control']).toBe('public, max-age=31536000, immutable');
});

/** Records every violation of the content security policy, from the first byte on. */
async function watchViolations(page: Page) {
  const seen: string[] = [];
  await page.exposeFunction('__violation', (text: string) => seen.push(text));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      void (window as unknown as { __violation: (text: string) => void }).__violation(
        `${event.violatedDirective}: ${event.blockedURI || 'inline'}`,
      );
    });
  });
  return seen;
}

/** YouTube is answered locally: the policy still decides whether the frame may load. */
async function playTrailer(page: Page) {
  await page.route(/youtube/, (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<p>stub</p>' }),
  );
  await scrollToScene(page, 'trailer');
  await settled(page);
  await page.locator('.trailer__play').click();
  await expect(page.getByRole('dialog', { name: TRAILER.title })).toBeVisible();
  await expect(page.frameLocator('iframe').locator('body')).toHaveText('stub');
  await page.getByRole('button', { name: 'Close trailer' }).click();
}

for (const [name, path, motion] of [
  ['full motion', '/', 'no-preference'],
  ['reduced motion', '/', 'reduce'],
  ['smooth scroll', '/?smooth=1', 'no-preference'],
] as const) {
  test.describe(name, () => {
    test.use({ contextOptions: { reducedMotion: motion } });

    test('raises no policy violation or console problem', async ({ page, baseURL }) => {
      test.setTimeout(90_000);
      const violations = await watchViolations(page);
      const problems = watchProblems(page, baseURL!);
      await page.goto(path);
      if (motion === 'no-preference') await introDone(page);
      for (const scene of SCENES) {
        await scrollToScene(page, scene.id);
        if (motion === 'no-preference') await settled(page);
      }
      await playTrailer(page);

      expect(violations).toEqual([]);
      // The stubbed YouTube frame is the one request allowed to leave the site.
      expect(problems.filter((line) => !line.includes('youtube-nocookie.com'))).toEqual([]);
    });
  });
}
