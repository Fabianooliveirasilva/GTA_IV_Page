# Sprint 6 (QA & security) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. This project runs a single agent (CLAUDE.md, ADR-0009): no subagents. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the security headers and a full green test matrix, closing AC10, AC12, AC14 and AC15.

**Architecture:** `public/_headers` is the single source of the production headers; a Vite preview plugin applies the same file locally, so every Playwright test and Lighthouse run happens under the real CSP. The browser matrix and visual tests run as separate CI jobs.

**Tech Stack:** Playwright 1.65.1 (Chromium, Firefox, WebKit), `@axe-core/playwright` 4.14.1, Vite 8 preview, GitHub Actions. No new dependency.

**Spec:** `docs/security/SECURITY_REVIEW.md`, `docs/testing/ACCEPTANCE_CRITERIA.md` (AC10, AC12, AC14, AC15), `docs/testing/TEST_STRATEGY.md`, `docs/assets/ASSET_LICENSE_AND_ATTRIBUTION.md`, `docs/delivery/IMPLEMENTATION_ROADMAP.md` (Sprint 6).

**Branch:** `sprint-6-qa`, from `main` at `3109bd2`.

## Decisions for the owner (approve before execution)

| ID | Proposal | Why |
|----|----------|-----|
| S6-1 | Every pull request runs Chromium desktop and Pixel 7 (as today) plus Firefox, desktop Safari (WebKit) and iPhone 14, as parallel CI jobs. | The repository is public, so Actions minutes cost nothing; the wait grows little because the jobs run side by side. |
| S6-2 | Keep CI visual baselines as a second set (`-ci-`), next to the local ones. | The two machines render text differently; one set would fail on one of them. |
| S6-3 | If a browser complains, narrow the approved headers: drop `interest-cohort=()` from `Permissions-Policy`, and leave `upgrade-insecure-requests` out of the **local preview only** (production keeps it). Only on an observed failure, recorded each time. | Both are in SECURITY_REVIEW, so changing them needs your yes. The first is a retired feature name; the second can force HTTPS on `localhost` in Safari. |
| S6-4 | Lighthouse CI uses the median of **5** runs (S5-6). | One cold CI run hit TBT 1114 ms against 34 and 39. About 1.5 minutes more per run. |
| S6-5 | Fix the open Sprint 3 minors now: Safari's `replaceState` limit, the dead `scrollRestoration` line, the faded hero blocking text selection, the thin mid-pin test. | Safari testing and the keyboard pass start in this sprint. |

## Global Constraints

- Exact dependency versions; TypeScript 6.0.3; no new dependency. GitHub Actions pinned by commit SHA with a version comment; workflow `permissions: contents: read`.
- CSP is the one in SECURITY_REVIEW. Never add `'unsafe-inline'` or `'unsafe-eval'`: fix the build or the code instead.
- No third-party request before the trailer click; no trackers, cookies or `dangerouslySetInnerHTML`.
- Only the placeholder media set may reach git, CI, visual baselines or stored reports.
- No test or budget is weakened to pass. A failure is debugged (superpowers:systematic-debugging), and a miss is reported as a miss.
- Machine has 5.5 GB RAM: Playwright with `--workers=1`, one project at a time locally; never together with Lighthouse.
- Check Cloudflare `_headers`, Playwright and Vite APIs against current docs, not memory.

## Review Focus

1. A CSP that blocks something only some browsers do (an injected style, an upgraded request): every project runs under the headers (Tasks 1, 5).
2. Keyboard focus landing on something invisible (a faded or off-screen control in a pinned scene): Task 3.
3. Official artwork reaching git through a screenshot or a Lighthouse report made with `MEDIA_SET=official`: Task 7.
4. A returning visitor stuck on an old build because `index.html` was cached: header test in Task 1.
5. The real YouTube player under the CSP: tests stub it. Manual check by the owner in Task 8.

---

### Task 1: Security headers, served locally too

**Files:**
- Create: `public/_headers`, `scripts/headers/lib.ts`, `scripts/headers/preview-plugin.ts`, `tests/e2e/security.spec.ts`
- Modify: `vite.config.ts`
- Test: `tests/unit/headers.test.ts`

**Interfaces:**
- Produces:
  - `parseHeaders(text: string): { path: string; headers: [string, string][] }[]` (Cloudflare format: a path line, then indented `Name: value`; `#` comments)
  - `headersFor(rules, url: string): Record<string, string>` (`*` matches any rest of path; matching rules merge in file order)
  - `previewHeaders(): Plugin` (`configurePreviewServer`, reads `dist/_headers`)

- [ ] **Step 1: Failing unit tests** — `parses paths with their headers and skips comments`; `merges the rules that match` (`/assets/x.js` gets the `/*` headers plus the immutable `Cache-Control`; `/` does not get immutable); `throws on a header line before any path`.
- [ ] **Step 2:** `npx vitest run tests/unit/headers.test.ts`: FAIL, module not found.
- [ ] **Step 3:** Write `public/_headers` with the values of SECURITY_REVIEW exactly: the CSP and the other headers on `/*`; `Cache-Control: public, max-age=31536000, immutable` on `/assets/*` and `/media/*`; `no-cache` on `/` and `/index.html`. Implement the two functions and the plugin. Run: PASS.
- [ ] **Step 4:** `security.spec.ts`: `serves the production headers` (the document response has the CSP, `x-frame-options: DENY`, `x-content-type-options: nosniff`, `cache-control: no-cache`; a script response is `immutable`). Run it.
- [ ] **Step 5:** `raises no CSP violation anywhere on the page`: collect `securitypolicyviolation` events through `addInitScript`; in full and reduced motion, visit all eight scenes, open and close the trailer (YouTube stubbed), and load `/?smooth=1`. Expected: an empty list. Console errors and warnings (via `watchProblems`) also empty.
- [ ] **Step 6:** Prove it can fail: remove `data:` from `img-src`, see the violation reported, restore.
- [ ] **Step 7:** `npm run check`, `npm run test:e2e`, `npm run lhci`. Apply S6-3 only if needed. Commit `feat: production security headers, applied in local preview too`.

### Task 2: Sprint 3 minors (S6-5)

**Files:**
- Modify: `src/components/InitialScroll.tsx`, `src/sections/hero/hero.css` or `src/sections/arrival/arrival.timeline.ts`, `tests/e2e/journey.spec.ts`
- Test: `tests/integration/initial-scroll.test.tsx`

**Interfaces:**
- Produces: `InitialScroll` saves the position without throwing when `history.replaceState` throws.

- [ ] **Step 1:** Failing test `keeps working when the browser refuses a history write`: `replaceState` mocked to throw a `SecurityError`; scroll, advance 150 ms; no error reaches `window`.
- [ ] **Step 2:** Catch it; remove the `scrollRestoration = 'manual'` line (ScrollTrigger restores `'auto'` on every refresh, so it has no effect). Run `journey.spec` "reload and deep link": still passes.
- [ ] **Step 3:** Failing e2e `the descent text can be selected`: at the descent rest position, `elementFromPoint` at the centre of `#descent-heading` is the heading. Fix so the faded hero takes no pointer events once invisible (opacity/visibility only, set by the scrub).
- [ ] **Step 4:** Extend "reduce effects mid-pin shows everything" to cover `.hero`, `.hero__copy`, `.hero__cue-slot`, `.leonida__night` with their expected static states.
- [ ] **Step 5:** `npm run check`; `npx playwright test tests/e2e/journey.spec.ts tests/e2e/scenes.spec.ts --workers=1`; `npm run test:visual` (no baseline should change). Commit `fix: close the Sprint 3 minors`.

### Task 3: Keyboard pass and accessibility (AC10)

**Files:**
- Create: `tests/e2e/keyboard.spec.ts`, `docs/testing/KEYBOARD_AND_SCREEN_READER.md`
- Modify: whatever the failures require

**Interfaces:**
- Consumes: `introDone`, `settled`

- [ ] **Step 1:** `tabs through every control in page order, each one visible` for full and reduced motion: press Tab from the top until focus leaves the page. The order is: skip link, wordmark, the scene links, "Reduce effects", "Scroll to begin", the trailer play button, "Back to the start", the three footer links (desktop; on mobile the compact menu button replaces the scene links). After each, once settled: the element is inside the viewport, not under the navigation bar, has effective opacity 1 (product of ancestors), and has a visible focus outline.
- [ ] **Step 2:** `the compact menu works by keyboard` (mobile): Enter opens, Tab reaches a link, Escape closes and returns focus to the button.
- [ ] **Step 3:** Run it. A failure here is a real accessibility defect: debug it, fix it with the smallest change, keep the assertion. A fix that changes how a scene looks is shown to the owner first.
- [ ] **Step 4:** Run `accessibility.spec.ts` (axe, every scene, both modes): 0 serious or critical.
- [ ] **Step 5:** Write the document: the Tab order, what was checked by test, and a short Orca checklist for the owner (headings, scene names, image alt text, trailer button and dialog, reduce-effects state).
- [ ] **Step 6:** `npm run check`; commit `test: keyboard pass in both motion modes` (plus any fix).

### Task 4: Browser matrix (S6-1)

**Files:**
- Modify: `playwright.config.ts`, `.github/workflows/ci.yml`, tests that need a browser guard

**Interfaces:**
- Produces: projects `desktop`, `mobile`, `ios` (now the whole `e2e/` folder), `firefox`, `webkit`; `npm run test:e2e` runs `desktop` and `mobile`, `npm run test:e2e:all` runs all five.

- [ ] **Step 1:** Add the projects. Tests that use a Chromium-only API (CDP: heap, CPU throttle) are skipped by `browserName`, each with a reason; nothing else is skipped without a ledger ruling naming why the behaviour does not apply.
- [ ] **Step 2:** Run `npx playwright test --project=firefox --workers=1`, then `webkit`, then `ios`. Investigate every failure: product bug (fix with a test) or test assumption (fix the test without weakening it). A flaky test is fixed, not retried away.
- [ ] **Step 3:** CI: turn `browser` into a matrix job over the five projects (`fail-fast: false`, `npx playwright install --with-deps <engine>`, upload `playwright-report` on failure with the pinned upload-artifact SHA from the `lighthouse` job).
- [ ] **Step 4:** Commit `test: run the suite on Firefox, Safari and iPhone too`.

### Task 5: Visual baselines in CI (S6-2)

**Files:**
- Modify: `playwright.config.ts`, `.github/workflows/ci.yml`, `tests/visual/*.spec.ts`
- Create: `tests/visual/*-snapshots/*-ci-*.png` (from CI)

**Interfaces:**
- Produces: `snapshotPathTemplate` that adds `ci` or `local`; CI job `visual` (Chromium desktop and Pixel 7).

- [ ] **Step 1:** Set the template and rename the existing baselines to the local set; `npm run test:visual` passes unchanged.
- [ ] **Step 2:** In both visual specs, `uses the placeholder media`: the hero image's `currentSrc` contains `/media/placeholder/`; every screenshot test depends on it, so official art can never become a baseline.
- [ ] **Step 3:** Add the `visual` job, uploading the generated images when it fails.
- [ ] **Step 4 (owner):** push and open the PR. The first `visual` run fails for lack of baselines.
- [ ] **Step 5:** Download that run's artifact, look at every image, commit the ones that are right. Next run: green. Commit `test: visual baselines for CI`.

### Task 6: Lighthouse median of 5 (S6-4)

**Files:** `scripts/lighthouse/config.cjs`, `.github/workflows/ci.yml`, `docs/performance/PERFORMANCE_PLAN.md`, `docs/testing/ACCEPTANCE_CRITERIA.md` (AC8)

- [ ] **Step 1:** `numberOfRuns: 5`; change "median of 3" to "median of 5" in the plan and AC8; raise the job timeout to 20 minutes.
- [ ] **Step 2:** `npm run lhci`: ten reports, summary lists five TBT values per preset. Commit `ci: Lighthouse median of five`.

### Task 7: Legal and supply chain (AC15)

**Files:**
- Create: `scripts/repo/check.ts`, `scripts/check-repo.mjs`
- Modify: `.github/workflows/ci.yml` (replaces the shell step), `package.json` (script `check:repo`, part of `check`), `docs/assets/ASSET_LICENSE_AND_ATTRIBUTION.md`, `docs/security/DEPENDENCY_AUDIT.md`
- Test: `tests/unit/repo-check.test.ts`

**Interfaces:**
- Produces: `repoViolations(files: readonly { path: string; content?: string }[]): string[]`

- [ ] **Step 1:** Failing tests: flags `assets-source/…`, `public/media/…`, any `.mp4/.webm/.mp3/.wav`, any raster image outside `tests/visual/`, and a stored `.json` report that mentions `/media/official/`; accepts `public/favicon.svg` and the baselines.
- [ ] **Step 2:** Implement over `git ls-files`; run it on the repository (no violation).
- [ ] **Step 3:** Fill the attribution register with what ships today: both fonts (OFL 1.1), GSAP, Lenis, the generated placeholders, the trailer embed (page URL only), the favicon. State that official artwork gets its rows at ingest (A1/A2).
- [ ] **Step 4:** `npm audit --audit-level=high`; check the licences of production dependencies (`npm ls --omit=dev --all`) and record both. Dependabot already exists.
- [ ] **Step 5:** `npm run check`; commit `chore: repository legal check and attribution register`.

### Task 8: Security review and record

**Files:** `docs/security/SECURITY_REVIEW.md`, `docs/decisions/DECISION_LOG.md`, `docs/testing/QA_CHECKLIST.md`, `CLAUDE.md`

- [ ] **Step 1:** Review each row of the SECURITY_REVIEW risk table against the code and the built `dist/` (search for inline script or style, external URLs, `target=` without `rel`, workflow permissions and pinned actions); write the result per row.
- [ ] **Step 2:** Run and record: `npm run check`, `npm run test:e2e:all` (one project at a time), `npm run test:visual`, `npm run budgets`, `npm run lhci`, `npm audit --audit-level=high`.
- [ ] **Step 3:** DECISION_LOG: one line per AC10, AC12, AC14, AC15 (met, missed or not verified) and S6-1…S6-5; update CLAUDE.md. Commit `docs: Sprint 6 record`.
- [ ] **Step 4 (owner):** protect `main` on GitHub (require the CI checks; it is unprotected today); play the real trailer once and watch the console; run the Orca checklist; optionally run `/security-review`.

## Not in this sprint
Deploy, domain, `robots.txt` and post-deploy header smoke (Sprint 7); official artwork ingest (A1/A2); reading the Rockstar policy (open item L1, needed before any public deploy with official art).
