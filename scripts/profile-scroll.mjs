// Long animation frames while scrolling the whole page at 4x CPU throttle (PERFORMANCE_PLAN).
// Local only: the numbers depend on the machine.
// Usage: npm run build && npm run preview -- --port 4318, then
//        node scripts/profile-scroll.mjs http://localhost:4318/
import { chromium, devices } from '@playwright/test';

const url = process.argv[2];
if (!url) throw new Error('Usage: node scripts/profile-scroll.mjs <url>');

const SCREENS = {
  desktop: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
  mobile: devices['Pixel 7'],
};

// Code run in the page is passed as text: this file is typed without the DOM.
const OBSERVE = `
  window.__frames = [];
  new PerformanceObserver((list) => {
    for (const frame of list.getEntries()) {
      const middle = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      window.__frames.push({
        ms: Math.round(frame.duration),
        scene: middle?.closest('section')?.getAttribute('aria-labelledby') ?? 'other',
        from: frame.scripts?.[0]?.invoker ?? 'rendering',
      });
    }
  }).observe({ type: 'long-animation-frame' });
`;
const AT_END = 'window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2';

for (const [name, options] of Object.entries(SCREENS)) {
  const browser = await chromium.launch();
  const page = await (await browser.newContext(options)).newPage();
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2_000); // Mount is excluded from the target.
  await page.evaluate(OBSERVE);

  await page.mouse.move(200, 300);
  let steps = 0;
  while (!(await page.evaluate(AT_END)) && steps < 2_000) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(30);
    steps++;
  }
  await page.waitForTimeout(500);

  const frames = /** @type {{ ms: number, scene: string, from: string }[]} */ (
    await page.evaluate('window.__frames')
  );
  const long = frames.filter((frame) => frame.ms > 50);
  console.log(
    `${name}: ${steps} wheel steps, reached end: ${await page.evaluate(AT_END)}, ` +
      `long animation frames over 50 ms: ${long.length}`,
  );
  for (const frame of long) console.log(`  ${frame.ms} ms in ${frame.scene} (${frame.from})`);
  await browser.close();
}
