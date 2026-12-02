// Shared Lighthouse CI settings; targets from docs/performance/PERFORMANCE_PLAN.md (S5-2).
/** @param {{ minScore: number } | { maxNumericValue: number }} limit */
const median = (limit) => ['error', { ...limit, aggregationMethod: 'median' }];

/** @param {{ preset?: 'desktop', performance: number, transfer: number }} options */
module.exports = ({ preset, performance, transfer }) => ({
  ci: {
    collect: {
      numberOfRuns: 3,
      startServerCommand: 'npm run preview -- --port 4318 --strictPort',
      startServerReadyPattern: 'Local',
      url: ['http://localhost:4318/'],
      settings: { chromeFlags: '--headless=new', ...(preset ? { preset } : {}) },
    },
    assert: {
      assertions: {
        'categories:performance': median({ minScore: performance }),
        'categories:accessibility': median({ minScore: 0.95 }),
        'categories:best-practices': median({ minScore: 0.95 }),
        'categories:seo': median({ minScore: 0.9 }),
        'largest-contentful-paint': median({ maxNumericValue: 2500 }),
        'cumulative-layout-shift': median({ maxNumericValue: 0.05 }),
        'total-blocking-time': median({ maxNumericValue: 200 }),
        'resource-summary:total:size': median({ maxNumericValue: transfer }),
      },
    },
    // Reports stay on disk (and in the CI artifact); nothing is sent to an outside service.
    upload: { target: 'filesystem', outputDir: `.lighthouseci/${preset ?? 'mobile'}` },
  },
});
