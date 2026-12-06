import { expect, test, type Page } from '@playwright/test';
import { LINKS } from '../../src/config/links.ts';
import { SCENES } from '../../src/config/scenes.ts';
import { TRAILER } from '../../src/config/trailer.ts';
import { introDone, settled } from './support.ts';

const sceneLinks = SCENES.map((scene) => `${scene.time} ${scene.navLabel}`);
const PAGE_CONTROLS = [
  'Scroll to begin',
  `Play trailer: ${TRAILER.title}`,
  'Back to the start',
  ...Object.values(LINKS).map((link) => link.label),
];

/** What the focused element is, and whether a sighted keyboard user can actually see it. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const element = document.activeElement;
    if (!element || element === document.body) return null;
    const box = element.getBoundingClientRect();
    const bar = document.querySelector('.site-nav')!.getBoundingClientRect().bottom;
    let opacity = 1;
    for (let node: Element | null = element; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity);
    }
    const style = getComputedStyle(element);
    // The skip link and the bar's own controls sit at the very top, above everything.
    const inNav = Boolean(element.closest('.site-nav, .skip-link'));
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return {
      name: (element.getAttribute('aria-label') ?? element.textContent ?? '')
        .replace(/\s+/g, ' ')
        .trim(),
      onScreen:
        box.top >= (inNav ? 0 : bar) - 1 &&
        box.bottom <= window.innerHeight + 1 &&
        box.left >= -1 &&
        box.right <= window.innerWidth + 1,
      uncovered: Boolean(hit && (element.contains(hit) || hit.contains(element))),
      opacity: Math.round(opacity * 100) / 100,
      outline: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0,
    };
  });

for (const motion of ['no-preference', 'reduce'] as const) {
  test.describe(`keyboard, motion: ${motion}`, () => {
    test.use({ contextOptions: { reducedMotion: motion } });

    test('tabs through every control in page order, each one visible', async ({
      page,
      isMobile,
    }) => {
      test.setTimeout(90_000);
      await page.goto('/');
      if (motion === 'no-preference') await introDone(page);

      const expected = [
        'Skip to content',
        'Vice City, back to the start',
        ...(isMobile ? ['Scenes'] : sceneLinks),
        // Sound is never disabled by the motion setting.
        'Sound',
        // The system setting already reduces effects, so the toggle is disabled and skipped.
        ...(motion === 'reduce' ? [] : ['Reduce effects']),
        ...PAGE_CONTROLS,
      ];
      const seen: string[] = [];
      for (let step = 0; step < expected.length; step++) {
        await page.keyboard.press('Tab');
        if (motion === 'no-preference') await settled(page);
        const state = await focused(page);
        seen.push(state?.name ?? '(nothing)');
        expect(state, `step ${step + 1}: ${seen.at(-1)}`).toMatchObject({
          onScreen: true,
          uncovered: true,
          opacity: 1,
          outline: true,
        });
      }
      expect(seen.map((name) => name.replace(/ \(opens in new tab\)$/, ''))).toEqual(expected);
    });
  });
}

test('the compact menu works by keyboard', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the menu is compact only on small screens');
  await page.goto('/');
  await introDone(page);
  const menu = page.getByRole('button', { name: 'Scenes' });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.locator('.site-nav__list a').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
});
