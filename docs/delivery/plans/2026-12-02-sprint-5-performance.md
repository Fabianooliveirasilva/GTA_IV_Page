# Sprint 5 (Responsive & performance) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. This project runs a single agent (CLAUDE.md, ADR-0009): no subagents. The independent review is the Opus gate at the end. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enforce the performance budgets in CI and close AC8, AC9, AC11 and AC13.

**Architecture:** Static checks (a budget script over `dist/`) and Lighthouse CI run in GitHub Actions; behaviour checks (overflow, pins, heap, re-renders) are Playwright specs; machine-dependent profiling is a local script whose output is recorded. S5-1 (deferred scene builds, ADR-0017) is already done.

**Tech Stack:** Vite 8, Vitest, Playwright 1.65.1 (Chromium + WebKit), `@lhci/cli` 0.16.1 (bundles Lighthouse 13.6.0), GitHub Actions.

**Spec:** `docs/performance/PERFORMANCE_PLAN.md`, `docs/testing/ACCEPTANCE_CRITERIA.md` (AC8, AC9, AC11, AC13), `docs/delivery/IMPLEMENTATION_ROADMAP.md` (Sprint 5).

**Branch:** `sprint-5-perf` (stacked on `sprint-4-content`).

## Decisions for the owner (approve before execution)

| ID | Proposal | Why |
|----|----------|-----|
| S5-2 | In CI, every Lighthouse target fails the build, TBT included (median of 3). | "A miss is a failing gate". Risk: TBT passed locally with little margin (194 ms vs 200), so CI may go red. That is then a real miss to fix, not a limit to raise. |
| S5-3 | Add a 1:2 portrait crop for `night.l1`–`night.l3` below 768 px. Hero, descent and finale already have one. Focal points are tuned only once the real artwork is in `assets-source/` (tasks A1/A2, not done). | The nightlife scene is portrait on a phone but downloads 16:9 files. |
| S5-4 | Keep `content-visibility` (planned for scenes 07–08) only if it lowers median mobile TBT by 20 ms or more and moves no scroll position. Otherwise drop it and record why. | An exact intrinsic size is fragile, and the deferred builds may leave nothing to gain. |
| S5-5 | Leave the "suggest reduced effects on weak devices" technique out of this sprint (revisit in Sprint 7). It was never implemented. | It needs new UI and copy, and no acceptance criterion depends on it. |

## Global Constraints

- Exact dependency versions; TypeScript stays 6.0.3. The only new dependency is `@lhci/cli` 0.16.1 (`npm audit` on it: 0 vulnerabilities, 2026-12-02). It needs Node ≥ 22.19.0, so `engines.node` moves from `>=22.18.0` to `>=22.19.0`.
- Check `@lhci/cli` option names and Playwright APIs against the installed package docs, not memory.
- GitHub Actions are pinned by commit SHA with a version comment.
- Nothing is uploaded to an external service: Lighthouse reports go to the filesystem and to a GitHub artifact.
- `MEDIA_SET=placeholder` in CI. No official media in git.
- No budget or test is weakened to pass. A miss is reported as a miss.
- Budgets (compressed, 1 KB = 1000 bytes): initial JS ≤ 135 KB; total JS ≤ 180 KB; CSS ≤ 25 KB; fonts ≤ 130 KB with 2 preloaded; hero AVIF ≤ 220 KB desktop / ≤ 120 KB mobile; any image ≤ 350 KB; initial transfer ≤ 750 / 450 KB; full scroll ≤ 6 / 3.5 MB (desktop / mobile).
- Targets: performance ≥ 0.90 mobile / ≥ 0.95 desktop; accessibility ≥ 0.95; best practices ≥ 0.95; SEO ≥ 0.90; LCP ≤ 2500 ms; CLS ≤ 0.05; TBT ≤ 200 ms.
- Machine has 5.5 GB RAM: Playwright with `--workers=1`; never run Lighthouse and Playwright at the same time.
- Placeholder images are a few KB each, so image and transfer budgets prove the check, not the final site. Re-run them with the real set.

## Review Focus

1. A nav click right after load, before every deferred scene has built: the scene must land composed (test in Task 4).
2. Rotating a phone in the middle of a pin: the stage must rebuild and not stay stuck or blank (test in Task 4).
3. Crossing 767 px mid-page with the new crops: images swap and no scroll position drifts (test in Task 3).
4. A slower CI runner than the reference machine: TBT may fail for the runner's reasons. Record `benchmarkIndex` with every result (Task 2).
5. iOS Safari's collapsing address bar during a pin: emulation cannot show it. Manual check by the owner on a real device (Task 7).

---

### Task 1: Budget check and font preloads

**Files:**
- Create: `scripts/budgets/lib.ts`, `scripts/check-budgets.mjs`, `scripts/fonts/preload-plugin.ts`
- Modify: `vite.config.ts`, `package.json` (script `budgets`), `.github/workflows/ci.yml`
- Test: `tests/unit/budgets.test.ts`, `tests/unit/font-preload.test.ts`

**Interfaces:**
- Produces:
  - `initialAssets(html: string): { scripts: string[]; styles: string[]; fontPreloads: string[] }`
  - `interface Measurements { initialJs; totalJs; css; fonts; fontPreloads; heroDesktop; heroMobile: number; largestImage: { file: string; bytes: number } }`
  - `checkBudgets(m: Measurements): string[]` (one line per violation, naming the item, the value and the limit)
  - `measureDist(dist: string): Promise<Measurements>` (gzip for JS and CSS, raw bytes for fonts and images)
  - `fontPreloadTags(fileNames: readonly string[]): HtmlTagDescriptor[]`; plugin `fontPreload(): Plugin`
  - `npm run budgets` (reads `dist/`, prints every measurement, exit 1 on any violation)

Note: ADR-0012 and the budget table promise 2 preloaded fonts, but the built HTML has none today. This task adds them.

- [ ] **Step 1: Write failing tests**

```ts
// budgets.test.ts
it('counts as initial only what the HTML asks for', () => {
  const html = `<script type="module" src="/assets/index-a.js"></script>
    <link rel="stylesheet" href="/assets/index-b.css">
    <link rel="preload" as="font" href="/assets/f.woff2">`;
  expect(initialAssets(html)).toEqual({
    scripts: ['/assets/index-a.js'], styles: ['/assets/index-b.css'], fontPreloads: ['/assets/f.woff2'],
  });
});
it('passes values exactly at the limits', () => expect(checkBudgets(AT_LIMITS)).toEqual([]));
it('names each item that is over', () => {
  const result = checkBudgets({ ...AT_LIMITS, initialJs: 135_001, fontPreloads: 0 });
  expect(result).toHaveLength(2);
  expect(result[0]).toContain('initial JS');
});
// font-preload.test.ts
it('preloads the display face and the regular serif, nothing else', () => {
  const tags = fontPreloadTags([
    'assets/big-shoulders-display-latin-wght-normal-x.woff2',
    'assets/instrument-serif-latin-400-normal-y.woff2',
    'assets/instrument-serif-latin-400-italic-z.woff2',
  ]);
  expect(tags.map((t) => t.attrs?.['href'])).toEqual([
    '/assets/big-shoulders-display-latin-wght-normal-x.woff2',
    '/assets/instrument-serif-latin-400-normal-y.woff2',
  ]);
  for (const tag of tags) expect(tag.attrs).toMatchObject({ rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '' });
});
it('fails the build if a face to preload is missing', () => expect(() => fontPreloadTags([])).toThrow());
```

`AT_LIMITS` is a `Measurements` with every field at its limit from Global Constraints and `fontPreloads: 2`.

- [ ] **Step 2:** Run `npx vitest run tests/unit/budgets.test.ts tests/unit/font-preload.test.ts`. Expected: FAIL, modules not found.
- [ ] **Step 3:** Implement the interfaces. The plugin uses `transformIndexHtml` with `order: 'post'` and reads `context.bundle`; it does nothing in dev (no bundle).
- [ ] **Step 4:** Run the same command (PASS), then `npm run build && npm run budgets` (exit 0, values printed; initial JS about 128.8 KB).
- [ ] **Step 5:** Add `npm run budgets` to the CI `quality` job after `npm run build`. Run `npm run check`.
- [ ] **Step 6:** Commit `feat: enforce size budgets and preload two fonts`.

### Task 2: Lighthouse CI

**Files:**
- Create: `lighthouserc.mobile.cjs`, `lighthouserc.desktop.cjs`, `scripts/lighthouse-summary.mjs`
- Modify: `package.json` (dev dependency, `engines`, script `lhci`), `.github/workflows/ci.yml`, `docs/security/DEPENDENCY_AUDIT.md`, `eslint.config.*` if the `.cjs` files need it

**Interfaces:**
- Consumes: `npm run build`, `npm run preview`
- Produces: `npm run lhci` = `lhci autorun` with the mobile config, then the desktop config, then the summary; reports in `.lighthouseci/mobile` and `.lighthouseci/desktop`

- [ ] **Step 1:** `npm install --save-dev --save-exact @lhci/cli@0.16.1`; run `npm audit --audit-level=high` (0 vulnerabilities).
- [ ] **Step 2:** Write the two configs. Both: `collect.numberOfRuns: 3`, `startServerCommand: 'npm run preview -- --port 4318 --strictPort'`, `url: ['http://localhost:4318/']`, `upload.target: 'filesystem'`. Desktop adds `settings.preset: 'desktop'`. Every assertion is `'error'` with `aggregationMethod: 'median'` (the default is not the median):

| Assertion | Mobile | Desktop |
|---|---|---|
| `categories:performance` minScore | 0.90 | 0.95 |
| `categories:accessibility` / `best-practices` / `seo` minScore | 0.95 / 0.95 / 0.90 | same |
| `largest-contentful-paint` max | 2500 | 2500 |
| `cumulative-layout-shift` max | 0.05 | 0.05 |
| `total-blocking-time` max | 200 | 200 |
| `resource-summary:total:size` max | 450000 | 750000 |

- [ ] **Step 3:** `lighthouse-summary.mjs` prints, per preset: median performance, LCP, CLS, TBT, the TBT of all runs and `environment.benchmarkIndex`.
- [ ] **Step 4:** Prove the gate can fail: temporarily set mobile TBT max to 1, run `npm run lhci` with `CHROME_PATH` pointing at the Playwright Chromium. Expected: non-zero exit naming `total-blocking-time`. Restore 200.
- [ ] **Step 5:** Run `npm run lhci` as configured. Record the summary, pass or miss.
- [ ] **Step 6:** Add CI job `lighthouse` (`needs: quality`, `MEDIA_SET: placeholder`, `timeout-minutes: 15`): `npm ci`, `npm run build`, `npm run lhci`, then `actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2` with `path: .lighthouseci`, `if: always()`, `include-hidden-files: true`.
- [ ] **Step 7:** Commit `ci: run Lighthouse CI on every pull request`.
- [ ] **Step 8 (owner):** push; report the CI summary back. If it misses, stop and use superpowers:systematic-debugging.

### Task 3: Mobile crops and no overflow anywhere

**Files:**
- Modify: `scripts/media.config.ts`, `docs/assets/ASSET_INVENTORY.md`
- Create: `tests/e2e/responsive.spec.ts`
- Test: `tests/unit/media-manifest.test.ts`

**Interfaces:**
- Consumes: `MediaSpec.mobileAspect`, `ResponsiveImage` (`<source media="(max-width: 767px)">`), `introDone`, `scrollToScene`, `settled`
- Produces: `MEDIA['night.l1'..'night.l3'].mobile`

- [ ] **Step 1: Failing unit test**

```ts
it('crops the nightlife layers for portrait screens', () => {
  for (const key of ['night.l1', 'night.l2', 'night.l3'] as const) {
    const mobile = MEDIA[key].mobile;
    expect(mobile, key).toBeDefined();
    expect(mobile!.h / mobile!.w, key).toBeCloseTo(2, 1);
  }
});
```

- [ ] **Step 2:** Run `npm test -- tests/unit/media-manifest.test.ts`: FAIL (`undefined`). Add `mobileAspect: [1, 2]` to the three specs in `scripts/media.config.ts`. Run again (it rebuilds the media first): PASS.
- [ ] **Step 3:** Write `responsive.spec.ts` (desktop project only):
  - `no horizontal overflow in any scene at ${w}x${h}` for 360×800, 800×360, 390×844, 844×390, 768×1024, 1024×768, 900×1440, 1440×900, 2560×1440: visit all eight scenes; at each, `documentElement.scrollWidth <= w`.
  - `swaps the nightlife crop when the width crosses 767px`: at 900×1000 scroll to nightlife; `currentSrc` of `.nightlife__layer img` does not contain `.mobile-`; resize to 700×1000, reload not allowed; poll until it contains `.mobile-`; then `scrollToScene('vehicles')` puts `#vehicles` within 2 px of its scroll margin.
- [ ] **Step 4:** Run `npx playwright test tests/e2e/responsive.spec.ts --workers=1`. An overflow failure is a bug: debug it with superpowers:systematic-debugging, do not narrow the sizes.
- [ ] **Step 5:** Run `npm run test:visual`. Only `nightlife-390` may differ. Show the owner the before/after and update that baseline only on their yes.
- [ ] **Step 6:** `npm run check`; commit `feat: portrait crops for nightlife and full-page overflow checks`.

### Task 4: Pins on iOS Safari emulation

**Files:**
- Create: `tests/e2e/pins.spec.ts`
- Modify: `playwright.config.ts`, `.github/workflows/ci.yml`

**Interfaces:**
- Consumes: `scrollWrapperTo`, `settled`, `introDone`, `scrollToScene`, `animatedState`
- Produces: Playwright project `ios` (`devices['iPhone 14']`), `testMatch` limited to `e2e/pins.spec.ts`

- [ ] **Step 1:** Add the `ios` project. Locally: `npx playwright install webkit`; if system libraries are missing, ask the owner to run `sudo npx playwright install-deps webkit`. CI installs `chromium webkit`.
- [ ] **Step 2:** Write `pins.spec.ts`:
  - for `.arrival`, `.protagonists`, `.leonida` (and `.vehicles` on desktop only): at progress 0.5 the wrapper's `.pinned__stage` has `getBoundingClientRect().top` within 1 px of 0; after the wrapper's end plus 200 px its top is within 1 px of −200.
  - `rotating mid-pin rebuilds` (not desktop): at `.leonida` 0.5, set viewport to its transpose and back; after `settled`, `#leonida-heading` is in the viewport with opacity 1.
  - `a nav click straight after load lands composed` (desktop): with CDP `Emulation.setCPUThrottlingRate` 6, `goto('/', { waitUntil: 'domcontentloaded' })`, click the Vehicles nav link, `settled`; `animatedState` equals the state after the same jump made once the page is idle.
- [ ] **Step 3:** Run `npx playwright test tests/e2e/pins.spec.ts --workers=1`. These assert existing behaviour, so they may pass at once: for each, break the behaviour once (for example remove `position: sticky`) and see it fail before keeping it.
- [ ] **Step 4:** Commit `test: pins on iOS emulation, rotation and early nav jumps`.

### Task 5: Heap, re-renders and full-scroll transfer

**Files:**
- Create: `tests/e2e/runtime.spec.ts`

**Interfaces:**
- Consumes: `introDone`, `scrollToScene`, `settled`, `scrollWrapperTo`
- Produces: tests only (desktop and mobile Chromium; CDP is Chromium-only)

- [ ] **Step 1:** `heap grows less than 10% over three round trips` (AC13): one warm-up round trip over all scenes, `HeapProfiler.collectGarbage`, read `Runtime.getHeapUsage().usedSize`; three more round trips, collect, read again; `(after - before) / before < 0.1`.
- [ ] **Step 2:** `scrolling inside a scene renders nothing`: with `addInitScript` install a `__REACT_DEVTOOLS_GLOBAL_HOOK__` stub that counts `onCommitFiberRoot`; scroll to `.leonida` 0.3, settle, read the count; scroll to 0.7, settle; the count is unchanged. Also assert the count was above 0 after load, so a dead stub cannot pass.
- [ ] **Step 3:** `full scroll stays within the transfer budget`: sum `request.sizes()` response bytes while visiting all scenes; ≤ 6 000 000 desktop, ≤ 3 500 000 mobile.
- [ ] **Step 4:** Run `npx playwright test tests/e2e/runtime.spec.ts --workers=1 --repeat-each=5`. All pass, or the failure is investigated, not retried away.
- [ ] **Step 5:** Prove the heap test can fail (temporarily retain a 5 MB array on each scroll), then remove the leak. Commit `test: heap, re-render and transfer budgets`.

### Task 6: 4× CPU scroll profile and `content-visibility`

**Files:**
- Create: `scripts/profile-scroll.mjs`
- Modify (only if S5-4 keeps it): `src/sections/trailer/trailer.css`, `src/sections/finale/finale.css`
- Modify: `docs/performance/PERFORMANCE_PLAN.md`

**Interfaces:**
- Consumes: a running preview server URL (`node scripts/profile-scroll.mjs http://localhost:4318/`)
- Produces: per scene, the long animation frames over 50 ms (`PerformanceObserver`, type `long-animation-frame`) during a 100 px / 30 ms wheel scroll at CPU rate 4, desktop and Pixel 7; scrolling starts 2 s after load, so mount is excluded

- [ ] **Step 1:** Write the script and run it three times. Target: no frame over 50 ms. Record the table in PERFORMANCE_PLAN. A repeated miss goes to superpowers:systematic-debugging, and any fix that changes an approved decision is proposed first.
- [ ] **Step 2:** `content-visibility` experiment (S5-4): add `content-visibility: auto; contain-intrinsic-size: auto 100svh` to `.trailer` and `.finale`; compare 7 alternated mobile Lighthouse runs per build, and run `npx playwright test tests/e2e/journey.spec.ts tests/e2e/layout.spec.ts --workers=1`.
- [ ] **Step 3:** Apply the S5-4 rule. Record the numbers either way; if dropped, revert the CSS and correct the Techniques list.
- [ ] **Step 4:** Commit `perf: record the 4x CPU profile` (plus the CSS if kept).

### Task 7: Record and gate

**Files:**
- Modify: `docs/decisions/DECISION_LOG.md`, `docs/performance/PERFORMANCE_PLAN.md`, `CLAUDE.md`

- [ ] **Step 1:** Run, and record the output of: `npm run check`, `npm run budgets`, `npx playwright test --workers=1`, `npm run lhci`, `npm audit --audit-level=high`.
- [ ] **Step 2:** Walk the QA checklist's Performance and Visual items. List for the owner what only a person can check: real phone (pins, address bar), INP in DevTools at 4× CPU.
- [ ] **Step 3:** Write the Sprint 5 evidence in DECISION_LOG, one line per AC8, AC9, AC11, AC13 (met, missed or not verified), and the S5-2…S5-5 outcomes. Update CLAUDE.md status.
- [ ] **Step 4:** Commit `docs: Sprint 5 record`.
- [ ] **Step 5:** Tell the owner to switch to Opus for the review gate, which also takes the open Sprint 3 minors and the S5-1 timing change.

## Not in this sprint
Sprint 3 minors (unless the gate promotes them), axe and keyboard pass (Sprint 6), CSP headers (Sprint 6), CI visual baselines (Sprint 6), Firefox (Sprint 6), `robots.txt` and deploy (Sprint 7).
