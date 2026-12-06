# Decision Log

Format: date · id · decision · status. ADR bodies are in [ADRS.md](ADRS.md).

| Date | ID | Decision | Status |
|------|----|----------|--------|
| 2026-11-30 | ADR-0001 | Static SPA: React 19 + Vite 8, no SSR framework | Accepted |
| 2026-11-30 | ADR-0002 | GSAP 3.15 + ScrollTrigger + SplitText via `useGSAP`; one timeline per scene; `gsap.matchMedia` branches | Accepted |
| 2026-11-30 | ADR-0003 | Lenis: desktop-only, flag-gated, kept only if the Sprint 3 A/B passes | Accepted |
| 2026-11-30 | ADR-0004 | No WebGL/Three.js/canvas | Accepted |
| 2026-11-30 | ADR-0005 | Tailwind 4 for tokens/layout + per-scene plain CSS | Accepted |
| 2026-11-30 | ADR-0006 | Pin TypeScript 6.0.3 (TS 7 unsupported by typescript-eslint) | Accepted |
| 2026-11-30 | ADR-0007 | Switchable media sets (official/original/placeholder); official files never in git or CI | Accepted |
| 2026-11-30 | ADR-0008 | Trailer via youtube-nocookie facade, loaded on click | Accepted |
| 2026-11-30 | ADR-0009 | Single agent + Opus review gates | Accepted (owner request) |
| 2026-11-30 | ADR-0010 | No RAG; CLAUDE.md + docs knowledge base | Accepted |
| 2026-11-30 | ADR-0011 | sharp build script for images (not vite-imagetools) | Accepted |
| 2026-11-30 | ADR-0012 | Two self-hosted OFL fonts: Big Shoulders Display + Instrument Serif | Accepted |
| 2026-11-30 | ADR-0013 | Cloudflare Pages hosting (headers via `_headers`) | Superseded by ADR-0018 |

## Owner decisions (approved 2026-11-30)
| ID | Decision |
|----|----------|
| L1 | Official Rockstar artwork: local/private use only. Public use only after the owner reads Rockstar's copyright policy or gets permission; otherwise ship the `original` set. Never commercial. |
| L2 | Personal, non-commercial portfolio project. |
| L3 | Hosting: Cloudflare Pages. |
| L4 | ~~Repository private while L1 is open.~~ Superseded by R3: public. |
| L5 | Install the official `greensock/gsap-skills` plugin and authorize Context7 (owner runs these interactively). |

## Change history
- 2026-11-30: Phase 1 package created (Opus).
- 2026-11-30: Owner approved the plan and L1–L5. Phase 2 authorized (Sonnet).

## Sprint 1 (2026-11-30)
| ID | Decision / deviation | Reason |
|----|----------------------|--------|
| S1-1 | `no-restricted-syntax` replaces eslint-plugin-react | Plugin peer range stops at ESLint 9 |
| S1-2 | Dependencies installed per sprint of first use | Smaller audit surface |
| S1-3 | One generated manifest (gitignored) built for the active set; Vite plugin prunes other sets from `dist/` | `public/` is copied wholesale, which would have shipped local official files |
| S1-4 | Content-hashed media file names, temp-file + rename writes | Safe with `immutable` caching and interrupted runs |
| S1-5 | Token names follow Tailwind namespaces (`--color-*`, `--text-*`); `dusk` added to the colour table | Tailwind 4 `@theme` requirement |
| S1-6 | Review gate added to the Sprint 1 roadmap row | Roadmap disagreed with AGENTS_PLAN (gates at 1, 3, 5, 7) |

### Evidence (local, Node 26.13.1)
- `npm run check` passed: format, lint (0 warnings), typecheck, 47/47 tests in 8 files, coverage 99.09% lines, build.
- Lint rule verified with a canary file (error, exit 1). `--stdin` linting did not report it, so use real files for this check.
- A canary file in `public/media/official/` was absent from a placeholder build.
- Headless Chromium on `vite preview`: 8 sections, 1 rendered `h1`, no console errors matched, HTML/JS/CSS/favicon 200; desktop and mobile screenshots reviewed.
- **Not yet verified:** CI on GitHub (nothing committed or pushed).

## Sprint 1 review gate (Opus, 2026-11-30)
Verdict: **pass with conditions**. R1 and R2 must be fixed, the decision on R3 made, and CI green on GitHub before Sprint 2 starts.

| ID | Severity | Finding | Evidence | Action |
|----|----------|---------|----------|--------|
| R1 | Important | The pipeline ignores EXIF orientation: portrait photos come out sideways, and crop/focal maths runs on unrotated pixels. Affects the `original` set (photos). | A 400×200 JPEG with orientation 6 (displays as 200×400) produced a 100×50 output with no orientation tag | Auto-orient before metadata and extract (`autoOrient()`), and add a pipeline test with an orientation-6 source |
| R2 | Important | `VITE_MEDIA_SET` in a `.env*` file is silently ignored: the media script and prune plugin read only `process.env`, so the build falls back to `placeholder`. This contradicts "never a silent fallback". | Code: `optimize-images.mjs:16`, `vite-plugin.ts:8` | Rename to `MEDIA_SET` (shell/CI env only, not exposed to the client) and fail if a `.env*` file defines it; document it in CLAUDE.md |
| R3 | Decision | The GitHub repo `GTA_IV_Page` is **public** (L4 says private) and its name says IV, not VI. | `gh api` → `visibility: public`, empty | Owner decides: make it private / rename, or accept public (no assets are ever committed; the CI guard enforces it) |
| R4 | Nit | Each variant decodes the full source again (18 decodes per image). Placeholders take ~60 s; 4K artwork will be slower and RAM-heavy on this machine. | Timing log | Decode and orient once per source, then `clone()` per output |
| R5 | Nit | `VariantInput.key` is unused; `placeholderPreview` produces the LQIP for every set (misnamed). | Code | Remove / rename to `lqipFor` |
| R6 | Nit | CI regenerates placeholders on every run (~60 s). | Workflow | Cache `public/media/placeholder` keyed on `hashFiles('scripts/**')` |

Confirmed sound: the console capture used in the smoke test catches `console.error` (canary verified); `cropRect` rounding cannot exceed the image bounds; Actions are pinned by SHA with read-only permissions; the build contains no official media (canary verified); `overflow-x: clip` (not `hidden`) on `body` keeps ScrollTrigger pinning safe.
Not yet verified: CI on GitHub.

### Resolution (2026-11-30)
- **R1 fixed:** images are auto-oriented before cropping, encoding and preview; orientation is part of the cache hash. Test with an orientation-6 source failed before the fix and passes after.
- **R2 fixed:** `MEDIA_SET` from `--set` or shell/CI only; `.env*` definitions and the old `VITE_MEDIA_SET` name are hard errors (unit tests, plus real CLI and `vite build` checks).
- **R3 decided by owner:** repository stays **public** (supersedes L4). Official media stays untracked (`.gitignore` + CI guard); L1 still applies to any deployment.
- R4–R6 open (nits).
- **CI green:** GitHub Actions run 46555397438 on `4269111` (push to `main`): media guard, `npm ci`, audit, format, lint, typecheck, test+coverage and build all succeeded. **Sprint 1 closed.**

## Sprint 2 (2026-11-30)

### Deviations from the specs — **approved by the owner on 2026-11-30** (specs updated, ADR-0014)
| ID | Deviation | Spec says | Reason |
|----|-----------|-----------|--------|
| S2-1 | Text falls back to black/white where neither brand ink reaches 4.5:1 | Brand colours only (DESIGN_SYSTEM) | The 18:45 → 19:15 blend dropped to 4.48:1 or lower |
| S2-2 | Hero title lines rise as two wrapper elements, without SplitText | SplitText lines (SCROLL_EXPERIENCE_MAP) | Two fixed lines; SplitText not needed yet (bundle) |
| S2-3 | Scroll cue nudges three times and stops | Pulses until first scroll | Motion ends under 5 s without a scroll listener |
| S2-4 | Active scene in the nav comes from one IntersectionObserver | Shared scene triggers, no extra observers | Works in reduced mode (0 triggers); uses no trigger budget |
| S2-5 | `gsap.matchMedia` per scene inside `useSceneTimeline`; context has no `isDesktop`; builders return nothing | One provider-level matchMedia; `buildTimeline` returns a timeline or `null` | `useGSAP` owns cleanup per scene |
| S2-6 | `MaskedType` is `{ text, className }`; artwork is a sibling layer under it | `{ text, media, as }` | The artwork stays an ordinary, preloadable `<img>` |
| S2-7 | CI runs browser tests on Chromium (desktop + Pixel 7); visual baselines run locally only | 3 browsers; Linux CI baselines (TEST_STRATEGY) | Full matrix is Sprint 6; CI baselines must be generated on CI |
| S2-8 | Extra `arrow-down` icon; hero `h1` uses the `h2` size | Five icons (DESIGN_SYSTEM) | Scroll cue; title must fit beside the VI window |

### Defects found while verifying (each had a failing test first)
- Short and landscape screens: title and cue were below the first screen (content ended at 528 px on a 360 px viewport).
- 568×320: the VI letters crossed the title.
- The layout test's "letters fit the screen" check was vacuous (text inside `<mask>` measures 0×0); it now measures the glyphs on a canvas.
- Sky blend contrast below 4.5:1 (S2-1).

### Evidence (local, 2026-11-30)
- `npm run check` passed: 89/89 tests in 15 files, coverage 96.13% lines, build; initial JS 123.45 KB gzip.
- `npx playwright test`: 35 passed, 11 skipped by design (desktop-only or mobile-only cases), including 2 visual comparisons.
- `npm audit --audit-level=high`: 0 vulnerabilities.
- Lighthouse spot run: see PERFORMANCE_PLAN.
- Screenshots reviewed: desktop, mobile, reduced motion, open menu, landscape, focus ring.
- Review: self-review by the implementing agent only (single-agent rule); the next Opus gate is after Sprint 3.
- **CI green:** PR #1 run 46562649095 on `52c9a35` (`quality` and `browser`: 33 passed, 11 skipped) and `main` run 46563691609 on `d0644f2`. **Sprint 2 closed.**
- **Not yet verified:** Firefox, WebKit and real devices; legibility over real artwork.

### Open (minor)
- The compact scene menu closes on link choice or Escape, not on an outside click or focus leaving it.
- No `robots.txt` (Sprint 7).
- With the placeholder set the VI window has little contrast against the ocean field; re-check with final artwork.

## Sprint 3 (closed 2026-12-02)
The owner approved the [plan](../delivery/plans/2026-12-01-sprint-3-scroll.md) and decisions **S3-1 to S3-8** (listed there) before implementation. Specs are updated as each one is implemented.

### Implemented (S3-1 … S3-8 as approved; ADR-0015)
Scenes 02–04 are scroll-driven in full motion and complete static layouts otherwise: `PinnedScene` (sticky stage + marker), `Arrival` (hero and descent share one pin; the VI window zooms until the measured "I" stroke covers the screen), `Protagonists`, `Leonida`; Lenis behind `FEATURES.smoothScroll` (stays `false`).

### Rulings taken during implementation (not in the plan; check them at the review gate)
1. **Zoom aims at a narrower "I".** The measured stroke is shrunk to 75 % width and 90 % height before computing the zoom: Chromium places the glyph about 5 px away from where the canvas measures it, and the zoom multiplies that by ~23 (an 80 px strip of the ocean field stayed visible). Cost: a larger zoom (about 30 instead of 24).
2. **Markers cover their scene** in the static layout (height 100 %), so the IntersectionObserver nav works without pins.
3. **`PinnedScene`** gained `forwardRef` and an optional `sky` (static background and ink), so scenes keep their own sky in reduced motion.
4. **Leonida exit:** a midnight overlay rises over the whole stage (0.85–1) while L–I fade and D, A stay; it meets the next scene's sky. Names arrive 0.52–0.72, not 0.55–0.75: the scroll position rounds, and at the rest position the last name was 99.7 % opaque on mobile.
5. **Names use one tween each, not a stagger:** a GSAP stagger only hides its first target before it starts (found by the round-trip test).
6. **`InitialScroll`** (new, not in the plan): cold loads of `/#scene` and reloads did not scroll at all, because React renders after the browser's fragment scroll and GSAP's `scrollTo(0, 0)` cancels Chrome's restoration. The position is saved in `history.state` (150 ms after a scroll stops) and restored, or the hash followed, before any scene builds. `MotionProvider` now sets `data-motion` in a component rendered before the scenes for the same reason.
7. **Tests:** the sky e2e centres a scene (`scrollToSceneCentre`) because markers have no scroll margin; the axe run waits for the smoothed scrub to settle; "nav jumps" use `scrollToScene` (nav links are plain anchors).

### Evidence (local, 2026-12-01)
- `npm run check`: format, lint, typecheck, 127/127 tests in 22 files, coverage 96.92 % lines (threshold 90), build. Initial JS **127.41 KB gzip** (budget 135).
- `npx playwright test --workers=1`: 77 passed, 31 skipped by design (desktop-only or mobile-only cases), 6 new visual baselines plus the hero ones.
- `npm audit --audit-level=high`: 0 vulnerabilities.
- Trigger counts (integration test): desktop 4, mobile 5, reduced 0, short screens 1.
- Lighthouse spot run: see PERFORMANCE_PLAN (mobile 99, desktop 100).
- Screenshots reviewed: Descent, Protagonists, Leonida at 1440×900 and 390×844, plus the static layouts of Protagonists and Leonida.
- Review: Opus gate on 2026-12-01, below.
- **Not verified:** Firefox, WebKit, real devices and touch scrolling; legibility over real artwork (placeholder set only); the feel of the VI zoom and of Lenis; a very large zoom (scale ~27 on a full-screen SVG) on low-end GPUs.

### Open (minor)
- The Protagonists portrait overlap and the Leonida letter size were tuned on placeholder images only.
- Find-in-page behaviour with Lenis is untested (owner).

### Opus review gate (2026-12-01)
Whole-branch review of `d0644f2..1dca6ed` against the plan's Review Focus, plus behaviour checks in the browser. CI on PR #2 was green (`quality`; `browser`: 69 passed, 25 skipped) before the gate.
- **Review Focus 1–5:** covered by tests (`layout.spec`, `journey.spec`, `scenes.spec`). Extra browser checks: the Back button after a nav jump restores the position; rotating 412×915 → 915×412 in the middle of Leonida rebuilds cleanly; short screens that still pin (360×560, 320×568, 1024×560, 1280×600) keep every line of scenes 02–04 inside the stage.
- **Fixed (Important):** pressing "Reduce effects" (or the OS setting changing) in the middle of the page sent the visitor to a different scene, because removing the pins shortens the page (Protagonists → Leonida, Leonida → Vehicles). `MotionAttribute` now keeps the scene whose anchor is nearest and scrolls back to it before the scenes rebuild. Test: `journey.spec` "switching effects" (RED on both projects, then GREEN).
- **Rulings 1–7 above:** accepted. Ruling 4 changes the look of the Leonida exit (D and A do not stay visible at the very end); that is a design call for the owner.
- **Minor (deferred, owner decides):**
  - `InitialScroll` sets `history.scrollRestoration = 'manual'`, but ScrollTrigger restores the original `'auto'` on every refresh, so the line has no effect and its intent is misleading.
  - Safari throws if `history.replaceState` runs more than 100 times in 30 s. Very slow wheel scrolling (one notch per 150 ms pause) could reach that; the write is not wrapped in `try/catch`.
  - The faded hero (opacity 0) stays above the descent, so the descent text cannot be selected with the mouse.
  - The "reduce effects mid-pin" test does not check `.hero`, `.hero__copy`, `.hero__cue-slot` or `.leonida__night`.
- Evidence after the fix: `npm run check` (127 tests, 96.92 % lines, initial JS 127.58 KB gzip), `npx playwright test --workers=1` 81 passed, 31 skipped.
- **Verdict:** passed. CI was green on the fix commit (`2c8a0be`), the owner accepted ruling 4 (Leonida's exit covers D and A in night) and merged PR #2 on 2026-12-02. **Sprint 3 closed.**

### Lenis A/B (ADR-0003, measured 2026-12-01)
Scripted wheel scroll (100 px every 30 ms) from the top through scenes 01–04 (≈ 5,000 px), Chromium desktop 1440×900, 4× CPU throttle, long animation frames over 50 ms, three runs each, placeholder media:

| | run 1 | run 2 | run 3 |
|---|---|---|---|
| Native | 0 | 0 | 1 (53 ms) |
| `?smooth=1` | 0 | 0 | 0 |

No measurable difference, so the keep criterion "no worse than native" holds on this test. Keyboard (PageDown, Space, Tab focus), nav and skip-link anchors, the scenes' end states, reduced motion (no chunk requested) and the no-parameter case (no chunk requested) pass in `tests/e2e/smooth.spec.ts`. **Not checked by a machine:** find-in-page and the feel of the scroll, which the owner should try with `?smooth=1`. The flag `FEATURES.smoothScroll` stays `false`; turning it on is the owner's call.
Note: the `lenis.on('scroll', ScrollTrigger.update)` call is redundant in this setup (ScrollTrigger already follows the native scroll events Lenis produces); it stays because it is the documented pattern.

## Sprint 4 (implemented 2026-12-02, no review gate by design: the roadmap's gates are Sprints 1, 3, 5, 7)
The owner approved the [design](../superpowers/specs/2026-12-02-sprint-4-content-scenes-design.md) and the [plan](../delivery/plans/2026-12-02-sprint-4-content.md) with decisions **S4-1** (Vehicles: sticky stage and one trigger), **S4-2** (trailer in a native `<dialog>`, ADR-0016), **S4-3** (trailer = "An Extended Look", `tJbzMqJGH4k`; no duration shown) and **S4-4** (mobile Vehicles is a still stack). Task A3 was done for that one video (see ASSET_INVENTORY).

### Implemented
Scenes 05 Nightlife, 06 Vehicles, 07 Trailer and 08 Finale replace the placeholders (`SceneShell` is gone), in full motion and as static layouts. Triggers: desktop 8, mobile 8, short screens 4, reduced 0. Pinned distance 560svh desktop, 200svh mobile.

### Rulings and defects found while implementing (check at the Sprint 5 gate)
1. **Nav follows the visitor inside a pin (defect, not in the plan).** After a reload or a jump into the middle of a pinned scene the nav still marked the previous one, because only the one-screen marker was observed. `useActiveScene` now observes the whole pinned wrapper (the marker carries `data-scene-span`). Test: journey "the nav in the middle of a pin".
2. **Nightlife is `100svh − nav-height` tall:** a nav jump stops a scene's top under the bar, so with `100svh` its bottom and headline sat below the screen.
3. **Nightlife layers 2–3 blend with `screen`** (static opacity 0.6 / 0.4): the placeholder night images are opaque photographs, so plain stacking would hide the parallax. Real layered art may need this revisited.
4. **Trailer dialog needs `margin: auto`** (Tailwind's reset removed it, so the modal sat top-left and a backdrop click hit the panel).
5. **Finale has no links or disclaimer of its own:** `SiteFooter` already renders them directly below; duplicating them would only add clutter. AC6 is covered by the footer test plus the finale's "Back to the start".
6. **Vehicle frame width is `min(60vw, (100svh − 14rem) × 1.5)`**, never taller than the stage; the captions are placeholder names from the manifest (A2 must check them against the official media titles).
7. **Test changes:** "End key then jumps" now covers seven scenes (timeout 150 s); the smooth-scroll keyboard test waits for rest between PageDown and Space (it failed 2 of 4 repeats before, passed 6 of 6 after); the trailer "loads nothing" check looks at resource-bearing attributes, since the footer has a plain link to the YouTube channel.

### Evidence (local, 2026-12-02)
- `npm run check`: format, lint, typecheck, 147 tests in 28 files, coverage 97.03 % lines, build. Initial JS **128.77 KB gzip** (budget 135).
- `npx playwright test --workers=1`: 125 passed, 47 skipped by design, including 9 new visual baselines (nightlife, vehicles start and mid-way, trailer, finale at 1440×900 and 390×844; the previous six unchanged).
- `npm audit --audit-level=high`: 0 vulnerabilities. No request to YouTube before the click, checked across the whole journey and in a dedicated network test (the iframe request is stubbed in tests).
- Lighthouse spot run: **mobile 93, TBT 289 ms (target ≤ 200 ms): a miss**; desktop 100. Details and the likely cause in PERFORMANCE_PLAN. Not fixed in this sprint.
- Screenshots reviewed: nightlife, vehicles (desktop mid-pin, mobile stack), trailer (closed and with the dialog open), finale at both sizes.
- Review: self-review by the implementing agent only (no gate this sprint).
- **Not verified:** the video actually playing from YouTube (the embed is stubbed in tests; the page, oEmbed and embed URL were checked by hand); Firefox, WebKit, real devices and touch; legibility over real artwork; the vehicle names against official titles.

### Open
- **Mobile TBT over target** (see above): first task of Sprint 5.
- The Sprint 3 minors (scrollRestoration line, Safari `replaceState` limit, faded hero blocking text selection, a thin mid-pin test) are still open.
- Neon glow and layer blend were tuned on placeholder images only.

## Phase 1 review gate (Opus, 2026-11-30) — findings
1. **Fixed:** the desktop pinned distance (3×150vh + vehicles track ≈ 650vh) exceeded the 450vh budget. Pins are now 120vh and the vehicles track is 5×60vw (≈200vh), for ~560vh. The budget is set to ≤ 600vh D in all three docs.
2. **Fixed:** `content-visibility: auto` on scene 05 (scroll-scrubbed) could shift the trigger positions of later scenes. It is now limited to 07–08 with an exact intrinsic size, plus an E2E check.
3. **Accepted risk:** visual regression runs on the placeholder set, so it detects layout and motion regressions, not artwork-crop issues. Real-art crops are checked manually in the QA checklist.
4. **Accepted risk:** the independent review is the same agent on a different model (owner's single-agent rule). It is mitigated by checklist- and evidence-driven gates.
5. **Open (L1):** Rockstar's copyright policy could not be read (timeouts). The public use of official art stays blocked until the owner reads it.
6. **Open:** Lighthouse mobile ≥ 90 with a 135 KB initial JS budget is realistic but unproven. It is re-baselined after the Sprint 1 build, and Lenis can be lazily imported on desktop to save ~5 KB if needed.

## Sprint 5 (started 2026-12-02, branch `sprint-5-perf`)

### S5-1 Deferred scene builds (owner approved 2026-12-02, ADR-0017)
The first job of the sprint, the mobile TBT miss. Only this item is done; the rest of Sprint 5 (art-directed mobile crops, LHCI in CI, 4× CPU profiling, heap check, content-visibility) still needs a plan.

- **Result:** mobile TBT median 313 → 194 ms alternated on the same machine, perf 92 → 96, desktop 41 → 12 ms. Thin margin and wide spread; see PERFORMANCE_PLAN.
- **Evidence:** 4 new tests (`deferred-build.test.tsx`), seen failing without the change. `npm run check` passed (build: initial JS 128.83 KB gzip). `npx playwright test --workers=1`: 124 passed, 47 skipped, 1 failed (see next point).
- **Flaky test fixed:** "shows every line of scenes 02–08 unclipped" read a scrubbed line's opacity right after scrolling. It failed 5 of 30 repeats without S5-1 and 4 of 30 with it. It now polls for the same expected state (60 of 60 repeats of both sizes passed). The full suite was not run again after this test-only edit.
- **Not verified:** Firefox, WebKit, real devices.

### Sprint 5 plan (owner approved 2026-12-02)
[Plan](../delivery/plans/2026-12-02-sprint-5-performance.md), with **S5-2** (every Lighthouse target fails CI, TBT included, median of 3), **S5-3** (1:2 mobile crops for `night.l1`–`l3`; focal tuning waits for the real artwork), **S5-4** (`content-visibility` only if median mobile TBT drops ≥ 20 ms with no scroll-position drift) and **S5-5** (the weak-device "reduce effects" suggestion moves to Sprint 7).

### Sprint 5 implemented (2026-12-02), awaiting the Opus gate
Done: budget check with 2 font preloads (the preloads promised by ADR-0012 were missing until now), Lighthouse CI, 1:2 night crops, overflow and pin tests (with a WebKit iPhone 14 project), heap, re-render and transfer tests, scroll profile.

| AC | Result | Evidence and limits |
|----|--------|---------------------|
| AC8 Lighthouse targets | Met locally | `npm run lhci` exit 0; mobile perf 99, TBT 78 ms; desktop 100. **Not yet run in CI.** |
| AC9 budgets | Met | `npm run budgets` all ok (initial JS 127.92 KB); full scroll 0.27 MB. Placeholder images only. |
| AC11 overflow and pins | Met in emulation | No overflow at 9 sizes; pins hold and release on desktop, Pixel 7 and WebKit iPhone 14. **No real device.** |
| AC13 heap | Met (Chromium) | +4.1% after three round trips (limit 10%). |

- **S5-2:** every target is an error with median aggregation; the gate was seen failing with TBT set to 1 ms.
- **S5-3:** crops added; the `nightlife-390` baseline did not change.
- **S5-4:** `content-visibility` dropped (9 ms gain, 20 needed).
- **S5-5:** deferred to Sprint 7.
- **Scroll profile (4× CPU):** not clean. Two desktop frames of 51 ms in 2 of 3 runs; see PERFORMANCE_PLAN.
- **Rulings during execution:** budgets use Node zlib; one runner script for both Lighthouse presets; protagonists is pinned on desktop only (the plan said every screen); CI `browser` timeout 15 → 25 min; the early-nav test needed an absolute assertion (as planned it passed with deferred builds disabled).
- **Evidence:** `npm run check` (158 tests); `npx playwright test --workers=1` 152 passed, 64 skipped by design; `npm audit --audit-level=high` 0; `npm run budgets`; `npm run lhci`.
- **Review:** self-review by the implementing agent (single-agent rule). The Opus gate is the independent review.
- **For the owner to check by hand:** a real iPhone (pins while the address bar collapses), INP in DevTools at 4× CPU.
- **Sprint 4 CI:** the first run of PR #4 failed on the unclipped-layout race; the test fix was cherry-picked to `sprint-4-content` (`4b2ecab`).
- **CI (PR #5, run 47000808758, commit `a1c9db3`):** `quality`, `browser` (136 passed, 50 skipped; visual tests excluded) and `lighthouse` all passed. Lighthouse medians of 3: mobile perf 100, LCP 0.93 s, CLS 0.000, TBT 39 ms; desktop perf 100, TBT 0 ms. One of the three mobile runs had TBT 1114 ms (the first, at benchmarkIndex 2059 against about 2500 for the others), so a slow runner start could fail the gate if it hit two runs. This replaces "not yet run in CI" for AC8 above.
- **Merge order:** PR #5 was merged into `main` on 2026-12-02, **before** the Opus gate; gate fixes go in a new PR. It also carried all of Sprint 4, so PR #4 has nothing left to add.

### Opus review gate, Sprint 5 (2026-12-02)
Whole-range review of Sprints 4 and 5 (`bc25058..3bcf192`; Sprint 4 had no gate of its own) against the plan's Review Focus and the Sprint 4 rulings. Evidence used: CI run 47000808758 on `a1c9db3` (all three jobs green), the local runs recorded above, and the `main` push run (quality and lighthouse green; browser still running when the gate was written). No code changed after `a1c9db3`.

- **ADR-0017 (deferred builds):** sound. The deferred `media.add` runs outside the `useGSAP` context, but the hook's returned cleanup (`clearTimeout` + `media.revert()`) is registered by `@gsap/react` and runs on unmount, on a mode change and on `revertOnUpdate`; the integration tests cover the pending-build cases. A scene that straddles the viewport counts as on screen, so a reload mid-page never flashes its end state; Review Focus 1 is covered by `pins.spec`.
- **Review Focus 2–4:** covered (rotation test, crop swap test, `benchmarkIndex` in every Lighthouse summary). Focus 5 (real iPhone address bar) stays a manual check for the owner.
- **Budget and Lighthouse scripts, CI jobs:** no defects found. Actions are pinned by SHA, reports stay on disk and in the artifact, permissions stay `contents: read`.
- **Sprint 4 rulings 1–7:** accepted. Ruling 5 (AC6 met by the footer right below the finale) is accepted; vehicle captions still need A2.
- **No Critical or Important code finding.**
- **Risk for the owner (proposal S5-6):** in CI, the first mobile Lighthouse run had TBT 1114 ms while the other two had 34 and 39. The median of 3 absorbs one cold run; two would fail the build with no code cause. Option: median of 5 (needs a change to the PERFORMANCE_PLAN target, so the owner's approval). Until then, a red `lighthouse` job is re-run once and its TBT runs are read before anything is changed.
- **Minor (deferred, owner decides):**
  - The hero budget measures the largest desktop AVIF. With real artwork the pipeline will also produce a 3200w file, while the budget is defined for 2560w, so it could fail falsely after A2. Decide when the real set lands (measure the 2560w file, or cap `hero.art` at 2560).
  - `npm run lhci` fails locally if another Vite preview is running (Vite 8.4 refuses a second one).
  - The visual baselines cannot see crop changes on placeholder images (accepted risk 3 of the Phase 1 gate).
  - Two desktop frames of 51 ms in the 4× CPU profile (accepted as measured).
  - The four Sprint 3 minors are still open.
- **Process:** PR #5 was merged before this gate. PR #4 (Sprint 4) is fully contained in `main` and can be closed without merging.
- **Verdict:** passed. **Sprint 5 closed** once the `main` run finishes green.

## Sprint 6 (started 2026-12-02, branch `sprint-6-qa`)

### Sprint 6 plan (owner approved 2026-12-02)
[Plan](../delivery/plans/2026-12-02-sprint-6-qa-security.md), with **S6-1** (five browser projects on every PR, in parallel), **S6-2** (CI visual baselines as a second set), **S6-3** (narrow `Permissions-Policy` or the preview-only `upgrade-insecure-requests` only on an observed failure, recorded), **S6-4** (Lighthouse median of 5) and **S6-5** (fix the four Sprint 3 minors).

### Sprint 6 implemented (2026-12-03), not yet pushed
S6-1, S6-3, S6-4 and S6-5 are done. S6-2 is half done: the two baseline sets, the placeholder guard and the CI `visual` job exist, but the `-ci-` images can only come from the first CI run.

| AC | Result | Evidence and limits |
|----|--------|---------------------|
| AC10 axe and keyboard | Met, with a gap | 0 serious or critical on Chromium desktop and Pixel 7, WebKit and iPhone 14; keyboard pass tested and documented. **Firefox is audited in reduced mode only** (see rulings). Orca not run. |
| AC12 console, requests, CSP | Met locally | 0 problems and 0 violations on all five projects, ignoring three named Firefox notices. |
| AC14 all green in CI | **Not verified** | Nothing pushed yet. The first `visual` job is expected to fail for lack of baselines. |
| AC15 legal | Met | `check:repo` 0 violations; disclaimer present; attribution register filled for what ships today. |

- **Defects found by the browser matrix (each seen failing first, then fixed):**
  1. Safari downloaded the hero JPEG beside the AVIF: React set the image's source while it was outside `<picture>`.
  2. The arrival zoom could leave a strip of the window field in WebKit, whose canvas reports the advance width as the glyph's ink.
  3. Local preview only: its `Vary: Origin` made WebKit drop the font preloads and download each font twice (`preview.cors: false`).
- **S6-3 applied on observed failures:** `interest-cohort=()` dropped; `upgrade-insecure-requests` left out of the local preview only.
- **Rulings during execution:** `fullscreen` removed from the iframe's `allow` (`allowFullScreen` kept); the contrast helper uses a constructed stylesheet; the faded hero loses pointer events, not visibility; desktop-size tests run on every desktop browser; **Firefox skips the full-motion axe audit and the trailer-dialog audit** (its content process segfaults in `libxul` while axe walks the pinned characters scene; narrowed to that wrapper, root cause inside Firefox not found; not verified whether anything besides axe can trigger it); three Firefox console notices are ignored by exact pattern.
- **Evidence (local, 2026-12-03):** `npm run check` (179 tests, 0 repository violations); e2e, one project at a time: desktop 95 passed / 3 skipped, mobile 53 / 45, ios 52 / 46, webkit 93 / 5, firefox 91 / 7; `npm run test:visual` 16 passed, no baseline image changed; `npm run budgets` all ok (initial JS 127.94 KB); `npm run lhci` exit 0, medians of 5: mobile perf 100, LCP 761 ms, CLS 0.000, TBT 56 ms; desktop perf 100, TBT 0 ms; `npm audit --audit-level=high` 0.
- **Review:** self-review of the branch by the implementing agent (single-agent rule). No Critical or Important finding. No Opus gate in this sprint (the next is Sprint 7).
- **Minor (deferred):** `check:repo` does not match `.mov`, `.ogg`, `.ico`, `.bmp` or `.tiff`.
- **Not verified:** real iPhone or macOS Safari (the two WebKit defects were found and fixed on Playwright's Linux WebKit); that Cloudflare sends no `Vary: Origin` (check in the Sprint 7 smoke test); the real YouTube player under the CSP.
- **For the owner:** push and open the PR; review and commit the CI baselines; protect `main` (require the checks); play the real trailer once with the console open; run the Orca checklist; optionally `/security-review`.


### CI baselines (2026-12-03, run 47252321531 on `bb23064`)
First CI run of the branch: `quality`, `lighthouse` and the five `browser` jobs passed; `visual` failed for lack of baselines, as expected. The 17 images of its artifact were compared one by one with the local set and committed; all use placeholder media.

- **Stale local baseline found:** `nightlife-390` still showed the layout from before the 1:2 night crops (S5-3). Playwright's per-pixel colour threshold hid the change on these pale tones, so the Sprint 5 note "the `nightlife-390` baseline did not change" was wrong. The local image is updated to the current render, which matches CI.
- **Open (owner decides):** a stricter `threshold` for `toHaveScreenshot` would have caught it; it may also make baselines more brittle.
- AC14: confirmed only when the run with these images is green.

### AC14 met (2026-12-04, run 47465798505 on `55a331d`)
All 8 jobs green: `quality`, `lighthouse`, `visual` and the five `browser` jobs.

- **Failure on the way (run 47256270650 on `e9b117e`):** only `browser (webkit)` failed. The full-motion axe walk hit the 30 s default timeout; its trace shows 15.7 s spent just creating the page (the job's first test, cold browser). The same code had passed in 22.1 s in the run before. Fix: that test has a 90 s budget; no assertion changed.

### Second WebKit flake (2026-12-05, run 47467815083)
Only `browser (webkit)` failed: "End key then nav jumps settle exactly". `main` now requires the 8 checks (ruleset `proteger-main`), so PR #7 is blocked until a green run.

- **Cause:** `settled()` compared two samples 150 ms apart. On a slow runner no frame may be drawn in that time, so both match in the middle of a scrub. Reproduced with `requestAnimationFrame` delayed 400 ms.
- **Fix:** each sample also waits two animation frames. No assertion changed.
- **Cost:** on this machine the 2560x1440 overflow test on WebKit went from 15–20 s to about 30 s and timed out at the default limit; the overflow tests are now `test.slow()`.
- **Evidence (local, 2026-12-05):** `npm run check` passed; e2e, one project at a time: webkit 93 passed / 5 skipped, desktop 95 / 3, mobile 53 / 45, firefox 91 / 7, ios 52 / 46; visual 16 passed / 14 skipped.
- **Not verified:** CI with this fix.

### Sprint 6 closed (2026-12-05)
CI run 47538806491 on `fdc5f09`: all 8 jobs green. The owner merged PR #7 (`e2d7696`). Still to be done by hand: real trailer with the console open, Orca checklist, a real Apple device.

## Sprint 7 (started 2026-12-05, branch `sprint-7-polish`)
The owner approved the [plan](../delivery/plans/2026-12-05-sprint-7-polish-deploy.md) with:
- **S7-1 (ADR-0018):** hosting on Cloudflare Workers static assets instead of Pages.
- **S7-2:** production is the `official` set behind Cloudflare Access, owner only. No public URL (consistent with L1).
- **S7-3:** try a visual `threshold` of 0.1; keep it only if every current comparison passes unchanged.
- **S7-4:** no `og:image`.
- **S7-5 (owner chose option B, 2026-12-05; ADR-0019):** Cloudflare Access asked for a payment card, so the site is protected by a password checked in the Worker instead. Replaces "behind Cloudflare Access" in S7-2.
- **S7-6 (owner chose B from rendered alternatives, 2026-12-05):** Nightlife shows its three pictures as soft-edged bands (side by side in landscape, stacked in portrait) instead of adding them with `screen`, which washed real artwork out. The neon glow was lowered to 0.15–0.35.

### Sprint 7 execution (2026-12-05)
- **Artwork:** four official ZIPs, downloaded by the agent at the owner's request (the plan had the owner download two; the vehicles exist only in the Ultimate and Vintage sets). The owner approved the 20-image selection (22 files with the two portrait originals).
- **Deployed:** placeholders first, then the official set behind the password. Latest upload: version `4608c4e2-5a1b-4910-9919-0205be65f392`, code `81867be`. Unauthenticated requests answer 401, official media included. The placeholder upload was built from a scratch copy without official files, which also held uncommitted Task 4 code.
- **One upload aborted safely:** the gate check failed with `fetch failed` and nothing was uploaded; the retry succeeded.

Rulings made during execution (no budget or test was weakened):
1. `.webp` and `.jpg` fallbacks stop at 1920w. Cost: a browser without AVIF gets a softer picture on a large screen.
2. The phone hero is 1280w AVIF at quality 40, to stay under 120 KB. Cost: slightly softer first picture on a phone.
3. The phone finale stops at 1280w (its 1920w JPEG passed 350 KB).
4. Leonida pictures load only within 1.5 viewports, to meet the 450 KB mobile initial transfer. Cost: the blurred preview can show on a very fast scroll.
5. The deploy script treats any non-placeholder set as private and needs `DEPLOY_URL` only then. Stricter than the plan.
6. The portraits and the closing art are anchored to the top (faces were cut off).

- **S7-3:** the 0.1 threshold is kept; every local comparison passed. CI comparison: **pending the push**. The baselines for protagonists, finale and nightlife changed locally, so the `-ci-` images of those scenes must be refreshed from the CI artifact.
- **Open (owner):** the name "Dinka Enduro" is not confirmed by an official source; signed-in checks of the live site; real iPhone; Orca checklist; real trailer with the console open.
- **Address kept out of git (owner chose, 2026-12-05):** the private site's address was removed from DEPLOYMENT_PLAN and from the two unpushed commits that held it (`a9221c7` → `b89ebc7`, `bdbb376` → `81867be`; no other change).

### Sprint 7 evidence (local, 2026-12-05, code `81867be`)
`npm run check`: 232 tests, 251 tracked files with 0 repository violations. E2e, one project at a time, placeholder set: desktop 98 passed / 3 skipped, mobile 55 / 46, ios 54 / 47, webkit 96 / 5, firefox 94 / 7; no failure or flake. `npm run test:visual`: 16 passed, 14 skipped. `npm run budgets` and `npm run lhci`: every assertion passed on both sets ([figures](../performance/PERFORMANCE_PLAN.md)). `npm audit --audit-level=high`: exit 0 (4 moderate, all under the dev-only `@lhci/cli`; `npm audit --omit=dev`: 0). Official set: e2e desktop and mobile 153 passed / 49 skipped on the same code; runtime tests re-run 6 passed.

| AC | Result | Evidence and limits |
|----|--------|---------------------|
| AC1 scenes and text | Met locally | e2e and unit suites above. |
| AC2 reversible | Met locally | `journey.spec` round trip, `scenes.spec`, visual 16 passed. |
| AC3 intro | Met locally | `hero.spec`: time budget (1.6 s plus machine slack) and scroll during the intro. |
| AC4 navigation | Met locally | `hero.spec` nav jumps and skip link, `keyboard.spec`. |
| AC5 trailer | Met locally, with a gap | `trailer.spec` on five projects. The real player on the live site: not verified. |
| AC6 finale | Met locally | `scenes.spec` finale and footer (Sprint 4 ruling 5). |
| AC7 reduced motion | Met locally | Integration and e2e, OS setting and toggle. |
| AC8 Lighthouse | Met locally | Medians of 5, both sets. Not measured on the deployed site. |
| AC9 budgets | Met | `budgets`, `lhci`, full-scroll transfer test, both sets. |
| AC10 axe and keyboard | Met, with a gap | 0 serious or critical; Firefox audited in reduced mode only. Orca not run. |
| AC11 layout and pins | Met in emulation | `responsive.spec`, `layout.spec`, `pins.spec`. Real iPhone: not verified. |
| AC12 console, requests, CSP | Met locally, with a gap | Five projects; placeholder smoke on the live address 12/12. Signed-in official site: not verified. |
| AC13 heap | Met | Three round trips: +4.4% desktop, +5.1% Pixel 7 (official set). |
| AC14 CI green | **Not verified** | Branch not pushed. |
| AC15 legal | Met | `check:repo` 0 violations; disclaimer; register lists all official files. |
| AC16 Opus gate | **Pending** | After CI. |


### First CI run of Sprint 7 (2026-12-05, run 47590638546 on `4ce0f19`)
`quality`, `lighthouse` and the five `browser` jobs passed (desktop 98 passed / 3 skipped, mobile 55 / 46, ios 54 / 47, webkit 96 / 5, firefox 94 / 7). Lighthouse medians of 5: mobile perf 100, LCP 761 ms, CLS 0.000, TBT 80 ms (one cold first run at 914 ms); desktop perf 100, TBT 0 ms.

`visual` failed, as expected: 5 images (protagonists 1440; nightlife and finale 1440 and 390), 11 passed. Each CI render was compared side by side with the old CI baseline and the approved local one: they match the local render (top anchoring and bands), all placeholder gradients. The 5 CI baselines are replaced. **S7-3:** the other 11 comparisons passed in CI at threshold 0.1, so it is kept. AC14 waits for the next run.

### AC14 met (2026-12-05, run 47592256677 on `285cb01`)
All 8 jobs green: `quality`, `lighthouse`, `visual` and the five `browser` jobs. Only AC16 (Opus gate) is pending.

### Opus review gate, Sprint 7 (2026-12-05)
Whole-branch review of `main..sprint-7-polish` (code, tests, deploy tooling, Worker) against the plan's Review Focus and the execution rulings above. Single-agent rule: the review was run in the main session on Opus, without subagents.

- **Review Focus 1 (a later deploy without protection):** the gate is in the code that is uploaded and closes when the secret is missing or short; `deploy` also checks the live address before and after. Accepted limit: the check after the upload can still see the previous version for a moment (SECURITY_REVIEW).
- **Focus 2–3 (weak-device hint):** a stored `'false'` hides it; tests pin 8 cores, so this machine changes no layout or visual test. Covered.
- **Focus 4 (text over real art):** layout and scene e2e passed on the official set (153 passed); owner's look approved in S7-6.
- **Focus 5 (rollback):** versions from before the gate hold only placeholders; `preview_urls: false` leaves no per-version address.
- **Rulings 1–6 of the execution:** accepted. None weakens a budget or test; each cost is recorded.
- **Important, fixed:** files served past the password kept `Cache-Control: public` from `_headers`, which lets a shared cache (e.g. a TLS-inspecting proxy) store official artwork for a year and serve it without the password (RFC 9111, 3.5). The Worker now rewrites it to `private`. Tests "keeps the files it serves out of shared caches" and "marks a file without cache rules private too" failed first, then passed; `npm run check` 234 tests; `wrangler dev`: 401 without the password, `private, max-age=31536000, immutable` with it. **Takes effect on the live site only after the next deploy by the owner.**
- **Minor (deferred, owner decides):**
  - `isGated` treats any 403 as closed; a Cloudflare challenge page would also pass. Unlikely on `workers.dev`.
  - `withNoIndex` skips the file if `X-Robots-Tag:` appears in any rule, not only `/*`.
  - No rate limit on password attempts (already accepted in SECURITY_REVIEW).
  - The deferred Leonida pictures measure 1.5 screens once, at first render; a window resized afterwards keeps the old margin.
  - `npm audit`: 4 moderate under the dev-only `@lhci/cli` (no fix without a downgrade).
- **AC16:** met with this gate. **Verdict: passed.** Remaining before tag `v1.0.0`: CI green on the fix, owner merges, owner redeploys the official build, owner's hand checks (signed-in site, real trailer, iPhone, Orca, "Dinka Enduro").

### Sprint 7 closed (2026-12-05)
CI run 47594653782 on `7d2ea86` (the gate fix): all 8 jobs green. The owner merged PR #8 (`8366f2e`); tag `v1.0.0` on that commit. Still to be done by the owner: redeploy the official build (the cache fix is live only after it), signed-in checks of the site, real trailer with the console open, a real iPhone, the Orca checklist, the name "Dinka Enduro".

### Official redeploy with the cache fix (2026-12-05)
At the owner's request, the agent built the official set from `main` (`1701121`) and ran `npm run deploy`. Version `80974b6b-52fc-40c3-9716-f4fc45503e8f` is live and replaces `4608c4e2`; the only change to what is served since that upload is the gate fix `7d2ea86`. The script's gate check passed before and after the upload. Without the password, `/`, `/index.html`, `/media/official/`, `/robots.txt` and one official image answered 401 with `Cache-Control: no-store`. **Not verified:** responses past the password (including `Cache-Control: private`), and the placeholder smoke specs were not re-run. The fix does not remove copies a shared cache may have stored earlier. Still open (owner): signed-in checks of the site, real trailer with the console open, a real iPhone, the Orca checklist, the name "Dinka Enduro".

### Background sound (2026-12-06; plan `docs/delivery/plans/2026-12-06-background-sound.md`, ADR-0020)
- **S8-1 (owner):** the owner asked for the game's theme music. Declined: those are licensed songs, and the rule against hosting the game's music stands. The owner chose an **original synthwave loop** generated in the browser, behind a **Sound** button (off by default). The owner approved the design on 2026-12-06; the choices of no volume slider, one loop for all scenes and no stored preference were the agent's proposals, accepted with it.
- **Implemented** on `background-sound`: `src/audio/` (score, engine, trailer hold), `useSound`, the button in the bar. On screens up to 420 px the bar is tightened (smaller type and padding), because four items no longer fit at 320 px (they needed about 407 px).
- **Evidence (local, placeholder set):** `npm run check` green (the new tests are in the suite; coverage now includes `src/audio`). E2e one project at a time: desktop 99 passed / 3 skipped, mobile 58 / 46. The first desktop run failed the keyboard-order test twice because Sound is a new tab stop; the expected order was updated, and it passes. `npm run test:visual`: 16 passed, no baseline changed. `npm run budgets` passed (initial JS 128.09 KB of 135). `npm run lhci` passed; mobile TBT median 196 ms is close to its 200 ms limit (see PERFORMANCE_PLAN), desktop 3 ms.
- **Not verified:** how it sounds (the agent cannot listen), playback in Safari/iOS and on a real iPhone, firefox/webkit/ios e2e projects, CI. Owner: listen and tune volume, bass and tempo; QA_CHECKLIST has a Sound section.
- **Deploy:** not done. The live site changes only after the owner approves a new upload.
