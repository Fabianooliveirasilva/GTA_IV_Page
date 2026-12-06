# Sprint 7 (Polish & Deploy) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (single agent, ADR-0009: no subagents). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Ship the site with the official artwork to a private Cloudflare URL, with evidence for every acceptance criterion.

**Architecture:** The static `dist/` is uploaded from the owner's machine; CI never sees official files. The site is closed behind Cloudflare Access **before** any official file is uploaded. A deploy script refuses to upload an official build to an ungated URL.

**Tech Stack:** existing stack, plus `wrangler` (exact pin, 4.171.0 at planning time).

**Spec:** [IMPLEMENTATION_ROADMAP](../IMPLEMENTATION_ROADMAP.md) (Sprint 7), [DEPLOYMENT_PLAN](../DEPLOYMENT_PLAN.md), [ACCEPTANCE_CRITERIA](../../testing/ACCEPTANCE_CRITERIA.md).

## Decisions
| ID | Decision | Status |
|----|----------|--------|
| S7-1 | Host on **Cloudflare Workers static assets**, not Pages (changes ADR-0013). Cloudflare's docs now steer new projects to Workers; it reads the same `_headers`, and Access can gate the production `workers.dev` URL, while on Pages the default policy covers previews only and the production domain needs a workaround. | Owner, 2026-12-05 |
| S7-2 | Production = `official` set behind Access, owner only. No public URL. Consistent with L1 (private use). | Owner, 2026-12-05 |
| S7-3 | Try `toHaveScreenshot` `threshold: 0.1` (default 0.2 hid a stale baseline in Sprint 6). Keep it only if the 16 local and the CI comparisons pass unchanged. | Owner, 2026-12-05 |
| S7-4 | No `og:image`: a private site has no link previews. | Owner, 2026-12-05 |

## Global Constraints
- Exact versions only; TypeScript 6.0.3.
- `assets-source/` and `public/media/` are never committed. No screenshot, baseline, report or trace made with official art is committed.
- **Never** run `--update-snapshots` or `test:visual` with `MEDIA_SET=official`.
- No official file is uploaded until an unauthenticated request to the URL is refused.
- No budget or test is weakened to pass; a miss is reported as a miss.
- Playwright: `--workers=1`, one project at a time.
- Claude commits on `sprint-7-polish`; the owner pushes and merges. Each upload to Cloudflare is confirmed with the owner first.

## Review Focus
1. Access switched off or misconfigured at a later deploy: the deploy script must abort (Task 5).
2. A weak device that already chose "effects on" is not nagged again (Task 3).
3. This 5.5 GB machine may itself count as weak: existing layout and visual tests must not change because of the hint (Task 3).
4. Real artwork behind text: every heading and caption stays readable at 390 and 1440 wide (Task 4).
5. A rollback after the first official deploy must not expose anything: Access is independent of the deployed version (Task 6).

---

### Task 1: Branch and records
**Files:** Modify `docs/decisions/DECISION_LOG.md`, `CLAUDE.md`.
- [ ] `git checkout -b sprint-7-polish` from `main` (`e2d7696`).
- [ ] Log: PR #7 green (run 47538806491) and merged 2026-12-05; Sprint 6 closed; S7-1…S7-4 with their approval state. Add the ADR for S7-1 if approved. Update the CLAUDE.md status.
- [ ] Commit `docs: close Sprint 6, plan Sprint 7`.

### Task 2: Tool gaps (deferred minors)
**Files:** Modify `scripts/repo/check.ts`, `scripts/budgets/lib.ts`; Test `tests/unit/repo-check.test.ts`, `tests/unit/budgets.test.ts`; Modify `playwright.config.ts` (S7-3); Create `public/robots.txt`.
- [ ] Failing test: `repoViolations` reports `a.mov`, `a.ogg` as video/audio and `a.ico`, `a.bmp`, `a.tiff` as raster images.
- [ ] Failing test `measures the desktop hero at 2560w when a wider file exists`: a dist with `hero.art-2560.x.avif` (200 000 B) and `hero.art-3200.x.avif` (300 000 B) gives `heroDesktop === 200_000`. The 3200w file still counts for `largestImage` (350 KB).
- [ ] Implement both; `npx vitest run tests/unit/repo-check.test.ts tests/unit/budgets.test.ts` passes.
- [ ] `public/robots.txt`: `User-agent: *` / `Allow: /`.
- [ ] S7-3 if approved: set the threshold, run `npm run test:visual` (16 passed) or revert and record.
- [ ] `npm run check` passes. Commit.

### Task 3: "Reduce effects" suggestion on weak devices (S5-5)
**Files:** Create `src/utils/device.ts`; Modify `src/app/MotionProvider.tsx`, `src/app/motion-context.ts`, `src/components/Nav.tsx`, nav styles; Test `tests/unit/utils.test.ts`, `tests/integration/motion.test.tsx`.

**Interfaces:**
- `isWeakDevice(nav: { hardwareConcurrency?: number; deviceMemory?: number }): boolean`: true only when **both** are defined and ≤ 4.
- `MotionState.suggestReduced: boolean`: weak device, no stored `vc:reduce-effects` value (neither `'true'` nor `'false'`), and not `systemReduced`.

- [ ] Failing unit test: `(4,4)` true; `(8,4)`, `(4,8)`, `(4,undefined)`, `(undefined,4)` false.
- [ ] Failing integration tests: on a weak device the text "Slow device? Try this." is shown and describes the button (`aria-describedby`); effects stay on (`aria-pressed="false"`); after pressing it twice the hint stays gone; with a stored `'false'` it never shows.
- [ ] Implement. The hint is positioned under the button so the navigation height does not change.
- [ ] In `tests/e2e/layout` and `tests/visual` specs that assert the navigation, pin `navigator.hardwareConcurrency` to 8 with `addInitScript`. Add one e2e case at 360 px wide with 4/4: the hint is inside the viewport and covers no control.
- [ ] `npm run check`, then e2e desktop, mobile and `npm run test:visual` pass. Commit.

### Task 4: Official artwork (A1, A2) and polish
**Files:** Modify `scripts/media.config.ts` (focal points, alt), scene CSS as needed, `docs/assets/ASSET_INVENTORY.md`, `docs/assets/ASSET_LICENSE_AND_ATTRIBUTION.md`.
- [ ] **Owner (A1):** download the official *Artwork & Wallpapers* and *Screenshots* ZIPs from rockstargames.com/VI/media into `assets-source/downloads/`.
- [ ] Extract each ZIP into its own new folder there. Build contact sheets with sharp in the scratchpad; propose one source per `MediaKey` (20) to the owner. **Wait for approval of the choice.**
- [ ] Copy as `assets-source/official/<key>.jpg|png` (`<key>.mobile.*` where a portrait original exists). Never upscale.
- [ ] `MEDIA_SET=official npm run media` reports 20 images; set focal points and alt texts; record real dimensions and one attribution row per file.
- [ ] `MEDIA_SET=official npm run build && npm run budgets && npm run lhci`. Record every figure; a miss is debugged or taken to the owner.
- [ ] Screenshot every scene at 390 and 1440 (scratchpad only). Fix legibility and crop defects, each CSS fix with a test where it can be measured (contrast helper exists).
- [ ] `MEDIA_SET=official npm run test:e2e` passes. **Owner reviews** the site locally (`MEDIA_SET=official npm run dev`), including `?smooth=1`.
- [ ] `npm run check` (placeholder) and `npm run check:repo` pass; `git status` shows no media. Commit.

### Task 5: Deploy tooling
**Files:** Create `wrangler.jsonc`, `scripts/deploy.mjs`, `scripts/deploy/lib.ts`, `tests/unit/deploy.test.ts`; Modify `package.json`, `playwright.config.ts`.

**Interfaces:**
- `isGated(status: number, location: string | null): boolean`: true for 302/303 to a host ending `.cloudflareaccess.com`, and for 401/403.
- `withNoIndex(headers: string): string`: adds `X-Robots-Tag: noindex, nofollow` to the first `/*` block; throws if there is none.
- `npm run deploy`: requires `DEPLOY_URL`; applies `withNoIndex` to `dist/_headers`; if `dist/media/official` exists, fetches `DEPLOY_URL` with `redirect: 'manual'` and aborts unless `isGated`; then runs `wrangler deploy`. It does not build. noindex is added here, not at build time, so Lighthouse SEO stays measurable.

- [ ] Failing tests: `isGated` true for `(302, 'https://x.cloudflareaccess.com/…')`, `(403, null)`; false for `(200, null)`, `(302, 'https://cloudflareaccess.com.evil.test/')`, `(302, null)`, `(404, null)`. `withNoIndex` keeps every existing header (checked with `parseHeaders`).
- [ ] Implement. A failed fetch also aborts.
- [ ] `wrangler.jsonc`: `name: "vice-city-experience"`, `assets.directory: "./dist"`, `workers_dev: true`, `preview_urls: false`; check the keys against current Cloudflare docs first.
- [ ] `npm i -D -E wrangler@<current>`; `npm audit --audit-level=high` is 0; record in DEPENDENCY_AUDIT.
- [ ] `playwright.config.ts`: when `SMOKE_URL` is set, use it as `baseURL` and start no `webServer`.
- [ ] `npm run check` passes. Commit.

### Task 6: Cloudflare and production
**Files:** Modify `docs/delivery/DEPLOYMENT_PLAN.md`, `docs/security/SECURITY_REVIEW.md`, DECISION_LOG.
- [ ] **Owner:** create a free Cloudflare account, then in their own terminal `npx wrangler login`.
- [ ] Confirm with the owner, then deploy a **placeholder** build (`npm run build && DEPLOY_URL=… npm run deploy`). This one is briefly public and holds only what the public repository holds.
- [ ] Smoke on it: `SMOKE_URL=… npx playwright test tests/e2e/security.spec.ts tests/e2e/trailer.spec.ts --project=desktop --workers=1`; `curl -sI` shows the CSP and HSTS, and no `Vary: Origin`.
- [ ] **Owner:** enable Cloudflare Access on the production `workers.dev` URL, allowing only their e-mail.
- [ ] Verify: `curl -sI` without a session is refused (`isGated`). Do not go on otherwise.
- [ ] Confirm with the owner, then `MEDIA_SET=official npm run build && DEPLOY_URL=… npm run deploy`. Re-check that the page and one `/media/official/…` file are both refused without a session.
- [ ] **Owner, signed in:** all 8 scenes, the real trailer with the console open, a real iPhone if available, the Orca checklist.
- [ ] Document rollback (`npx wrangler rollback`) and takedown (redeploy the placeholder build). Commit.

### Task 7: Final gate and report
**Files:** DECISION_LOG, `CLAUDE.md`, `README.md`, PERFORMANCE_PLAN.
- [ ] Full suites, one project at a time, plus `npm run check`, `budgets`, `lhci`.
- [ ] Evidence table AC1–AC16 (met / not met / not verified, each with its source). Commit; the owner pushes, opens the PR; CI green.
- [ ] **Tell the owner to switch to Opus** for the final review gate (AC16). Resolve or record every finding.
- [ ] Owner merges; tag `v1.0.0` on `main`.
