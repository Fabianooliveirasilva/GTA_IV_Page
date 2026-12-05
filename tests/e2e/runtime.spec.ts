import { expect, test, type Page } from '@playwright/test';
import { introDone, scrollToScene, scrollWrapperTo, settled } from './support.ts';

const SCENES = [
  'descent',
  'protagonists',
  'leonida',
  'nightlife',
  'vehicles',
  'trailer',
  'finale',
] as const;

/** Down through every scene and back to the top. */
async function roundTrip(page: Page) {
  for (const id of SCENES) {
    await scrollToScene(page, id);
    await settled(page);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await settled(page);
}

test('heap grows less than 10% over three round trips', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'heap usage is read through the Chromium protocol');
  test.setTimeout(180_000);
  await page.goto('/');
  await introDone(page);
  const session = await page.context().newCDPSession(page);
  const used = async () => {
    await session.send('HeapProfiler.collectGarbage');
    return (await session.send('Runtime.getHeapUsage')).usedSize;
  };

  await roundTrip(page); // Warm-up: lazy images and caches fill once.
  const before = await used();
  for (let trip = 0; trip < 3; trip++) await roundTrip(page);
  const after = await used();

  console.log(`heap after round trips: ${before} -> ${after} bytes`);
  expect((after - before) / before).toBeLessThan(0.1);
});

test('scrolling inside a scene renders nothing', async ({ page }) => {
  // The hook React reports every commit to; it works with the production build.
  await page.addInitScript(() => {
    const counter = { commits: 0 };
    Object.assign(window, {
      __commits: counter,
      __REACT_DEVTOOLS_GLOBAL_HOOK__: {
        supportsFiber: true,
        renderers: new Map(),
        inject: () => 1,
        checkDCE: () => {},
        onScheduleFiberRoot: () => {},
        onCommitFiberRoot: () => counter.commits++,
        onPostCommitFiberRoot: () => {},
        onCommitFiberUnmount: () => {},
      },
    });
  });
  const commits = () =>
    page.evaluate(
      () => (window as unknown as { __commits: { commits: number } }).__commits.commits,
    );

  await page.goto('/');
  await introDone(page);
  expect(await commits()).toBeGreaterThan(0);

  await scrollWrapperTo(page, '.leonida', 0.3);
  await page.waitForTimeout(300);
  const entered = await commits();
  for (const progress of [0.5, 0.7, 0.4]) await scrollWrapperTo(page, '.leonida', progress);
  await page.waitForTimeout(300);
  expect(await commits()).toBe(entered);
});

test('a full scroll stays within the transfer budget', async ({ page, isMobile }) => {
  const sizes: Promise<number>[] = [];
  page.on('requestfinished', (request) => {
    sizes.push(request.sizes().then((s) => s.responseBodySize + s.responseHeadersSize));
  });
  await page.goto('/');
  await introDone(page);
  await roundTrip(page);
  await page.waitForLoadState('networkidle');

  const total = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);
  console.log(`full scroll transfer: ${total} bytes`);
  expect(total).toBeGreaterThan(100_000); // The count is real: code and fonts alone exceed this.
  expect(total).toBeLessThanOrEqual(isMobile ? 3_500_000 : 6_000_000);
});
