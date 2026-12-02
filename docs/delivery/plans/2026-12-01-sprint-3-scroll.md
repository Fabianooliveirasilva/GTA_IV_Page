# Sprint 3 — Scroll storytelling: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: `superpowers:executing-plans`, inline (single agent, no subagents). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Scenes 02 (Descent), 03 (Jason and Lucia) and 04 (Leonida) scroll-driven in full motion and complete as static layouts, plus the Lenis evaluation (ADR-0003).

**Architecture:** Pinned scenes hold still with CSS `position: sticky` inside a taller wrapper; one scrubbed ScrollTrigger per scene drives a timeline whose duration 1 equals the pin. A marker element carries each scene's `id` at its composed ("rest") position, so anchors, the nav and the sky work without extra code.

**Tech Stack:** React 19, GSAP 3.15 + ScrollTrigger, `lenis@1.3.29` (new, loaded on demand), Vitest, Playwright.

**Spec:** `docs/animation/SCROLL_EXPERIENCE_MAP.md`, `ANIMATION_SPECIFICATION.md`, `docs/architecture/`, `docs/design/DESIGN_SYSTEM.md`, `docs/performance/PERFORMANCE_PLAN.md`.

## Global Constraints
- Reduced motion → 0 ScrollTriggers, every scene a complete static layout. ≤ 20 ScrollTriggers (planned here: desktop 4, mobile 5).
- Motion: `transform`, `opacity`, `clip-path`, and `background-color` on the backdrop only. ≤ ~12 elements animating at once.
- All motion inside `useSceneTimeline` (`useGSAP` + `gsap.matchMedia`). Hidden initial states are set by GSAP, never by CSS. Timelines are module-level builders.
- Pinned distance: desktop 120 + 120 + 120 = 360svh (≤ 600); mobile 100 + 0 + 100 = 200svh (≤ 200). Scrub `0.6` desktop, `true` otherwise.
- Content hidden by animation stays in the accessibility tree (`opacity`); only focusable elements use `autoAlpha`.
- Text contrast ≥ 4.5:1, including over images. No horizontal overflow 360–2560 px.
- Initial JS ≤ 135 KB gzip (today 123.45). Exact versions. Check GSAP and Lenis APIs against the installed packages' types and docs.
- Playwright with 1 worker. Commit per task on branch `sprint-3-scroll`; no push (owner pushes).

## Decisions (approved by the owner on 2026-12-01)
| ID | Decision | Spec says |
|----|----------|-----------|
| S3-1 | Pinning with CSS `sticky`; scene `id` moves to a marker at the composed state | ScrollTrigger `pin` |
| S3-2 | VI zoom factor computed so the "I" stroke covers any screen (about 27 desktop, 13 mobile) | Scale ~14 desktop, ~8 mobile |
| S3-3 | LEONIDA has 7 letters and 6 regions: L Keys, E Grassrivers, O Port Gellhorn, N Ambrosia, I Mount Kalaga, D+A Vice City | "Each letter holds a different region" |
| S3-4 | No SplitText: headings and names animate as whole elements | SplitText lines/words |
| S3-5 | Scenes stay in the main bundle (full content always in the DOM); only Lenis loads on demand. If initial JS exceeds 135 KB, stop and lazy-load timeline code | Scenes 03–08 are `React.lazy` chunks |
| S3-6 | Screens shorter than 34rem get no pinning, only static layouts | Pins on all screens |
| S3-7 | Protagonist names drift into place over the pin | "Names move at 0.7× scroll speed" (a pinned stage has no scroll speed) |
| S3-8 | Bios (paraphrased from Rockstar's profiles; wording approved, not checked verbatim against the source): **Jason Duval** "Army veteran, back to working for drug runners in the Keys. He wants an easy life; it keeps getting harder." **Lucia Caminos** "Her father taught her to fight. Fighting for her family landed her in the Leonida Penitentiary; now she is out, with a plan." | "One factual line each" |

Sources for S3-8: <https://www.rockstargames.com/VI/only-in-leonida/lucia> (read through a search summary, not verbatim).

## Review Focus
1. Short or landscape phone → no clipped or unreachable text in scenes 02–04 (T1, T6).
2. Resize or rotate in the middle of a pin → layout rebuilds, nothing stuck half-animated (T3).
3. "Reduce effects" pressed in the middle of a pin → all content visible, no leftover transforms (T6).
4. Opening `/#leonida` or reloading mid-page → composed scene, intro not replayed (T6).
5. Long jumps (End key, nav across scenes) → every scene settles to its exact end state (T6).

## Where we stopped (2026-12-01)
- **Tasks 1–8 done** (commits on `sprint-3-scroll`, see `git log`). Next: Opus review gate, then the owner pushes. Rulings and evidence: DECISION_LOG, "Sprint 3".
- Branch `sprint-3-scroll` (from `main` at `d0644f2`), everything committed, not pushed.
- Last verified 2026-12-01: `npm run check`, `npx playwright test --workers=1` (77 passed), `npm audit` all green; CI not yet run on this branch.
- Executor notes: update spec documents as each decision is implemented (ADR-0015 for pinning, Task 8). `task-start`/`task-done` from `executing-plans` work with the `### Task N` headings.

---

### Task 1: Pinned-scene foundation

**Files:** Create `src/components/PinnedScene.tsx`, `src/styles/pinned.css`, `src/animation/refresh.ts`, `src/animation/scrub.ts`; modify `src/animation/breakpoints.ts`, `src/hooks/useSceneTimeline.ts`, `src/app/MotionProvider.tsx`, `src/components/TimeOfDayBackdrop.tsx`. Test: `tests/integration/pinned.test.tsx`, `tests/integration/motion.test.tsx`.

**Interfaces — Produces:**
- `PinnedScene({ id: SceneId, pin: { desktop: number; mobile: number }, rest: number, className?, children })`: renders `div.pinned` (CSS vars `--pin-desktop`, `--pin-mobile`, `--rest`; `data-pin-mobile="none"` when 0) › marker `div#{id}.pinned__rest` (top = pin × rest, height 100svh) › `section.pinned__stage[aria-labelledby="{id}-heading"]`.
- `QUERIES.short = '(max-height: 34rem) and (prefers-reduced-motion: no-preference)'`
- `MotionEnv { isDesktop: boolean; canPin: boolean }`
- `scrubTrigger(wrapper: HTMLElement, env: MotionEnv): ScrollTrigger.Vars` → `{ trigger, start: 'top top', end: 'bottom bottom', scrub: env.isDesktop ? 0.6 : true, invalidateOnRefresh: true }`
- `refreshWhenFontsReady(): void` (one refresh per page load; dev-only trigger-count log). The backdrop stops calling `document.fonts` itself.

- [ ] **Step 1: Failing tests.** `renders the marker before the labelled stage` (marker precedes section; `--rest` set); `tells scenes they cannot pin on short screens` (`canPin === false` when the short query matches; rebuilds when it changes); `refreshes once when fonts are ready`.
- [ ] **Step 2:** `npx vitest run tests/integration` → the new tests FAIL (module not found).
- [ ] **Step 3: Implement.** Sticky rules apply only under `[data-motion='full']` and `@media (min-height: 34.01rem)`; stage `top: 0; height: 100svh`; wrapper height `calc(100svh + var(--pin))`; no sticky when the pin is `none`. Extend `tests/support/environment.ts` with a `short` flag.
- [ ] **Step 4:** `npx vitest run` → all PASS.
- [ ] **Step 5:** Commit `feat: pinned scene foundation`.

### Task 2: Arrival markup (Hero + Descent, static)

**Files:** Create `src/sections/arrival/Arrival.tsx`, `arrival.css`, `src/sections/descent/Descent.tsx`, `descent.css`; modify `src/sections/hero/Hero.tsx`, `hero.css`, `src/app/App.tsx`, `tests/integration/app.test.tsx`, `hero.test.tsx`, `tests/e2e/hero.spec.ts`. Test: `tests/integration/arrival.test.tsx`, `tests/e2e/scenes.spec.ts`; helper in `tests/e2e/support.ts`.

**Interfaces:**
- Consumes: Task 1 markers and CSS variables (pin desktop 120, mobile 100, rest 1).
- Produces: DOM `div.arrival` › `div#hero` marker (top 0) › `div#descent` marker (full: top = pin; reduced: top = hero height) › `div.arrival__stage` › `section.hero`, `section.descent`. Inside the hero: `.hero__zoom > svg.hero__window`, `.hero__cue-slot > a.hero__cue`. Inside the descent: `.descent__skyline` (picture `descent.city`), `.descent__sunset`, `.descent__copy > h2#descent-heading + p`.
- `worstContrast(page: Page, selector: string): Promise<number>`: screenshot of the element's box with its text transparent; lowest contrast of its text colour against any pixel.

- [ ] **Step 1: Failing tests.** Integration: `keeps hero then descent as two labelled regions`; `describes the descent` (heading "Vice City, USA.", text "Sun on glass, money in motion.", image alt "The Vice City skyline"). E2E (reduced motion): `shows the descent as a static composition` (heading in viewport after `#descent` jump; `worstContrast` ≥ 4.5 for heading and line).
- [ ] **Step 2:** Run both → FAIL.
- [ ] **Step 3: Implement.** Reduced layout is normal flow. Full layout stacks both sections in the sticky stage (hero above). `.descent__copy` carries its own midnight scrim (alpha ≥ 0.75 behind the text), sand text. Update the old tests' selectors from `#hero …` to `.hero …`.
- [ ] **Step 4:** `npx vitest run && npx playwright test` → PASS (visual hero baseline unchanged).
- [ ] **Step 5:** Commit `feat: descent scene layout`.

### Task 3: Arrival scroll timeline

**Files:** Create `src/animation/zoom.ts`, `src/sections/arrival/arrival.timeline.ts`; modify `Arrival.tsx`. Test: `tests/unit/zoom.test.ts`, `tests/integration/arrival.test.tsx`, `tests/e2e/scenes.spec.ts`.

**Interfaces:**
- `zoomToCover(frame: { width: number; height: number }, stroke: { left: number; top: number; width: number; height: number }): { originX: number; originY: number; scale: number }` — origin = stroke centre; scale = max over both axes of (farthest frame edge ÷ half stroke) × 1.05.
- `measureStroke(svg: SVGSVGElement)` → the "I" stroke box, measured on a canvas as the layout test does.
- `buildArrivalScrub(wrapper: HTMLElement, env: MotionEnv): gsap.core.Timeline | null` (`null` when `!env.canPin`).

Timeline (progress): zoom `.hero__zoom` 1→scale 0–0.5; `.hero__art` 1.15→1 0–0.6; copy opacity→0 and cue slot autoAlpha→0 0–0.2; `.hero` opacity→0 0.5–0.65; skyline yPercent 0→−8 0.5–1; heading in 0.55–0.7; line in 0.75–0.9; sunset overlay 0.85–1 (below the text scrim). Scrub never targets an element the intro targets.

- [ ] **Step 1: Failing tests.** Unit: frame 1000×800, stroke `{480,200,40,400}` → origin (500, 400), scale 26.25; off-centre stroke uses the farther edge. Integration: `scrub and intro animate different elements`; `timeline lasts exactly 1`; `creates no scrub on short screens`. E2E: `the letters leave the frame` (at progress 0.5 no corner pixel below the nav equals the ocean field); `arrives with both lines readable` (jump to `#descent`: opacities 1, contrast ≥ 4.5); `releases the pin` (next scene reaches the viewport top after the wrapper ends); `scrolling back restores the hero`; `survives a resize mid-pin`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npx vitest run && npx playwright test` → PASS.
- [ ] **Step 5:** Commit `feat: VI window expands into Vice City`.

### Task 4: Jason and Lucia

**Files:** Create `src/sections/protagonists/Protagonists.tsx`, `protagonists.css`, `protagonists.timeline.ts`, `src/config/characters.ts`; modify `App.tsx`. Test: `tests/integration/protagonists.test.tsx`, `tests/e2e/scenes.spec.ts`.

**Interfaces:** `PinnedScene` with pin `{ desktop: 120, mobile: 0 }`, rest 0.7. `CHARACTERS: readonly { id: 'jason' | 'lucia'; name: string; bio: string; media: MediaKey }[]` with S3-8 copy.

Layout: heading "Jason and Lucia"; two figures (portrait, name in italic serif as `h3`, bio), Jason left, Lucia right, overlapping 6%; text sits below the images, never on them. Mobile: stacked.
Desktop timeline: clip-path `inset(0 100% 0 0)`→`inset(0)` (Lucia mirrored) 0–0.4; names y 12svh→0 0.1–0.6; bios opacity 0.45–0.65; portraits scale→0.96, opacity→0.55 0.85–1. Mobile: one scrubbed clip reveal per figure, `start: 'top 85%'`, `end: 'top 35%'`.

- [ ] **Step 1: Failing tests.** Integration: names, bios and alt text present in reduced mode; full desktop creates 1 trigger, mobile 2. E2E: `jumping from the nav shows both portraits and bios` (clip fully open); portraits and text fit the viewport at 1024×768 and 1440×900 without overlap of text and image.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npx vitest run && npx playwright test` → PASS.
- [ ] **Step 5:** Commit `feat: protagonists scene`.

### Task 5: Welcome to Leonida

**Files:** Create `src/sections/leonida/Leonida.tsx`, `leonida.css`, `leonida.timeline.ts`, `src/config/regions.ts`; modify `App.tsx`. Test: `tests/integration/leonida.test.tsx`, `tests/e2e/scenes.spec.ts`.

**Interfaces:** `PinnedScene` pin `{ desktop: 120, mobile: 100 }`, rest 0.75. `LETTERS: readonly { letter: string; media: MediaKey }[]` (S3-3, 7 entries); `REGIONS: readonly string[]` (6, in letter order).

Layout: heading "Welcome to Leonida"; 7 cells (picture under `MaskedType`, field `--color-dusk`, stage solid dusk); the second Vice City image is decorative. Names list under the letters (desktop: aligned columns, Vice City spans D–A; mobile: rows LEO / NIDA, names listed below).
Timeline: letters from compressed to spread 0–0.35; images pan inside letters 0.35–0.55; names stagger in 0.55–0.75; exit 0.85–1: letters L–I fade, night overlay rises, D and A stay.

- [ ] **Step 1: Failing tests.** Integration: seven letters spell LEONIDA; six region names; six images with alt text, one decorative; 1 trigger in full motion. E2E: at `#leonida` all names visible, contrast ≥ 4.5, no overlap; postcard fits 360×740 and 1440×900.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** `npx vitest run && npx playwright test` → PASS.
- [ ] **Step 5:** Commit `feat: Leonida postcard scene`.

### Task 6: Cross-scene guarantees

**Files:** Create `tests/integration/triggers.test.tsx`, `tests/e2e/journey.spec.ts`, `tests/visual/scenes.spec.ts`; modify `tests/e2e/layout.spec.ts`, `accessibility.spec.ts`.

- [ ] **Step 1: Write the tests.** Trigger count: desktop 4, mobile 5, reduced 0, never above 20. Journey: `round trip returns every animated element to its start`; `reload and deep link land composed` (`/#leonida`); `reduce effects mid-pin shows everything`; `End key then nav jumps settle exactly`; no console errors. Layout: at 568×320 and 740×360 every text of scenes 02–04 can be scrolled into view unclipped. Axe at each scene's rest position. Visual: Descent mid-progress, Protagonists, Leonida at 1440×900 and 390×844.
- [ ] **Step 2:** Run; each failure is a defect: fix it test-first. A test that passes immediately is verified by breaking the behaviour once.
- [ ] **Step 3:** Create baselines, review every image, rerun `npm run test:visual` → PASS.
- [ ] **Step 4:** Commit `test: scroll journey, budget and visual baselines`.

### Task 7: Lenis behind a flag (ADR-0003)

**Files:** Create `src/animation/smoothScroll.ts`; modify `src/config/features.ts` (stays `false`), `MotionProvider.tsx`, `package.json`, `docs/security/DEPENDENCY_AUDIT.md`. Test: `tests/unit/smooth-scroll.test.ts`, `tests/e2e/smooth.spec.ts`.

**Interfaces:**
- `smoothScrollWanted(input: { flag: boolean; search: string; mode: MotionMode; finePointerDesktop: boolean }): boolean` — true when (`flag` or `?smooth=1`) and full motion and `(min-width: 1024px) and (pointer: fine)`.
- `startSmoothScroll(): Promise<() => void>` — dynamic `import('lenis')`; `syncTouch: false`, anchor links enabled; `lenis.on('scroll', ScrollTrigger.update)`, GSAP ticker drives `raf`, `lagSmoothing(0)`; the disposer destroys it and restores lag smoothing.

- [ ] **Step 1: Failing tests.** Unit: the truth table. E2E with `?smooth=1`: nav and skip link land and focus correctly; PageDown, Space and Tab focus scrolling move the page; scenes settle as without Lenis; absent in reduced motion and without the parameter (no Lenis chunk requested).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Install exact `lenis@1.3.29`; implement; `npm audit` → 0 high.
- [ ] **Step 4:** Tests PASS.
- [ ] **Step 5: A/B measurement.** Scripted wheel scroll through scenes 01–04, native vs `?smooth=1`, 4× CPU throttle: count long animation frames > 50 ms, 3 runs each. Record in DECISION_LOG. Find-in-page and feel are checked by the owner.
- [ ] **Step 6:** Commit `feat: optional smooth scroll behind a flag`.

### Task 8: Verify, record, hand to review

- [ ] `npm run check`, `npx playwright test`, `npm audit --audit-level=high` → all pass; initial JS ≤ 135 KB gzip.
- [ ] Screenshots reviewed (desktop, mobile, reduced); Lighthouse spot run, 3× per preset.
- [ ] Update specs for approved decisions (+ ADR-0015 pinning), PERFORMANCE_PLAN, DECISION_LOG, roadmap, CLAUDE.md. Commit `docs: Sprint 3 record`.
- [ ] Tell the owner to switch to **Opus** for the review gate.
