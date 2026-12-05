import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SCENES } from '../../src/config/scenes.ts';
import { introDone, scrollToScene, settled } from './support.ts';

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  return results.violations
    .filter((violation) => ['serious', 'critical'].includes(violation.impact ?? ''))
    .map((violation) => ({
      id: violation.id,
      nodes: violation.nodes.map((node) => `${node.target.join(' ')}: ${node.failureSummary}`),
    }));
}

for (const motion of ['no-preference', 'reduce'] as const) {
  test.describe(`motion: ${motion}`, () => {
    test.use({ contextOptions: { reducedMotion: motion } });

    test('has no serious accessibility violation at any scene', async ({ page, browserName }) => {
      test.skip(
        browserName === 'firefox' && motion === 'no-preference',
        'Firefox segfaults (libxul) while axe walks the pinned scenes',
      );
      // Eight axe audits, and on CI this first test also pays the browser's cold start
      // (WebKit took 16 s just to open the page): the default 30 s is too tight.
      test.setTimeout(90_000);
      await page.goto('/');
      if (motion === 'no-preference') await introDone(page);
      for (const scene of SCENES) {
        await scrollToScene(page, scene.id);
        // The scrub is smoothed: audit the scene once it has settled at its composed state.
        if (motion === 'no-preference') await settled(page);
        expect(await seriousViolations(page), scene.id).toEqual([]);
      }
    });
  });
}

test('has no serious violation with the compact menu open', async ({ page }, info) => {
  test.skip(!info.project.use.isMobile, 'the menu is compact only on small screens');
  await page.goto('/');
  await introDone(page);
  await page.getByRole('button', { name: 'Scenes' }).click();
  expect(await seriousViolations(page)).toEqual([]);
});
