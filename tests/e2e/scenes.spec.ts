import { expect, test } from '@playwright/test';
import { scrollToScene, worstContrast } from './support.ts';

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('shows the descent as a static composition', async ({ page }) => {
    await page.goto('/');
    await scrollToScene(page, 'descent');
    await expect(page.locator('#descent-heading')).toBeInViewport();
    await expect(page.locator('.descent__copy p')).toBeInViewport();
    expect(await worstContrast(page, '#descent-heading')).toBeGreaterThanOrEqual(4.5);
    expect(await worstContrast(page, '.descent__copy p')).toBeGreaterThanOrEqual(4.5);
  });
});
