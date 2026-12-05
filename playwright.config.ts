import { defineConfig, devices } from '@playwright/test';

const PORT = 4317;
/** Set to run against a deployed site instead of a local build. */
const SMOKE_URL = process.env['SMOKE_URL'];
/** The private site's password (ADR-0019), from the owner's shell only. */
const SMOKE_PASSWORD = process.env['SMOKE_PASSWORD'];

export default defineConfig({
  testDir: './tests',
  testMatch: ['e2e/**/*.spec.ts', 'visual/**/*.spec.ts'],
  // One worker: the reference machine has little free memory.
  workers: 1,
  forbidOnly: Boolean(process.env['CI']),
  reporter: process.env['CI'] ? [['list'], ['html', { open: 'never' }]] : 'list',
  // The default colour threshold (0.2) hid a changed crop on pale artwork (S7-3).
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.01, threshold: 0.1 } },
  // Two sets of baselines: CI and the local machine render text differently.
  snapshotPathTemplate: `{testDir}/{testFilePath}-snapshots/{arg}-${process.env['CI'] ? 'ci' : 'local'}-{projectName}{ext}`,
  use: {
    baseURL: SMOKE_URL ?? `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    ...(SMOKE_PASSWORD ? { httpCredentials: { username: 'smoke', password: SMOKE_PASSWORD } } : {}),
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    // The wider matrix (S6-1). Visual baselines stay on the two Chromium projects.
    { name: 'ios', testMatch: 'e2e/**/*.spec.ts', use: { ...devices['iPhone 14'] } },
    {
      name: 'firefox',
      testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Firefox'], viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'webkit',
      testMatch: 'e2e/**/*.spec.ts',
      use: { ...devices['Desktop Safari'], viewport: { width: 1440, height: 900 } },
    },
  ],
  ...(SMOKE_URL
    ? {}
    : {
        webServer: {
          command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
          url: `http://localhost:${PORT}`,
          reuseExistingServer: false,
          timeout: 180_000,
        },
      }),
});
