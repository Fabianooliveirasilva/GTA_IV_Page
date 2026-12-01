import { expect, type Page } from '@playwright/test';

/** Collects everything that must stay empty: console errors, failed and third-party requests. */
export function watchProblems(page: Page, origin: string) {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(`console ${message.type()}: ${message.text()}`);
    }
  });
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
  });
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith('data:')) problems.push(`external: ${url}`);
  });
  return problems;
}

export const introDone = (page: Page) =>
  expect(page.locator('#hero')).toHaveAttribute('data-intro', 'done', { timeout: 5_000 });

/** Puts a scene at the top of the viewport, under the navigation bar. */
export const scrollToScene = (page: Page, id: string) =>
  page.evaluate((sceneId) => document.getElementById(sceneId)!.scrollIntoView(), id);
