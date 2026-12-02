# Sprint 4 — Content scenes 05–08: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: `superpowers:executing-plans`, inline (single agent, no subagents; CLAUDE.md). Steps use checkbox (`- [ ]`) syntax. Task boundaries work with `task-start`/`task-done`.

**Goal:** Scenes 05 (Nightlife), 06 (Vehicles), 07 (Trailer) and 08 (Finale) replace the `SceneShell` placeholders, in full motion and as static layouts, with a click-activated YouTube trailer.

**Architecture:** Same pattern as Sprint 3: one component per scene in `src/sections/<scene>/`, a module-level timeline builder run by `useSceneTimeline`, `PinnedScene` for the only pinned scene (Vehicles), `sky-scene` styling for the others. The trailer is a facade: a button plus a native `<dialog>` whose `youtube-nocookie` iframe exists only while it is open.

**Tech Stack:** React 19, GSAP 3.15 + ScrollTrigger, Vitest, Playwright (no new packages).

**Spec:** `docs/superpowers/specs/2026-12-02-sprint-4-content-scenes-design.md` (approved 2026-12-02), `docs/animation/SCROLL_EXPERIENCE_MAP.md`, `ANIMATION_SPECIFICATION.md`, `docs/testing/ACCEPTANCE_CRITERIA.md` (AC5, AC6), `docs/security/SECURITY_REVIEW.md`.

## Global Constraints
- Reduced motion → 0 ScrollTriggers, every scene a complete static layout. ≤ 20 ScrollTriggers. Planned: desktop 8, mobile 8, short screens (< 34rem tall) 4 (sky, nightlife, trailer, finale), reduced 0.
- Pinned distance: desktop 120 + 120 + 120 + 200 = 560svh (≤ 600); mobile 200svh (≤ 200).
- Motion: `transform`, `opacity`, `clip-path` only. Hidden start states set by GSAP, never CSS. All motion inside `useSceneTimeline`; builders are module-level functions. A scene finishes its motion before its rest position (scroll position rounds).
- Trailer: **no request to YouTube before activation**, no YouTube thumbnail, iframe `https://www.youtube-nocookie.com/embed/tJbzMqJGH4k?autoplay=1&rel=0` created on open and removed on close; video title "Grand Theft Auto VI: An Extended Look" (verified 2026-12-02); no duration shown. CSP allows only `frame-src https://www.youtube-nocookie.com`.
- Copy (exact): "The city never sleeps." · "Vehicles and lifestyle" · "Watch the trailer" · "Play trailer" · "Playing loads YouTube." · "See you in Leonida." · "Back to the start".
- Text contrast ≥ 4.5:1 including over images; no horizontal overflow 360–2560 px; content hidden by animation stays in the accessibility tree (`opacity`), only focusable elements use `autoAlpha`.
- Assets: placeholder set only; vehicle names are placeholders until task A2. Initial JS ≤ 135 KB gzip (today 127.58).
- Playwright with `--workers=1`. Commit per task on branch `sprint-4-content`; the owner pushes.

## Decisions (approved by the owner on 2026-12-02)
| ID | Decision | Spec says |
|----|----------|-----------|
| S4-1 | Vehicles: sticky stage, one scrubbed trigger, captions positioned inside the timeline | `pin` + `containerAnimation`, ≤ 5 caption triggers |
| S4-2 | Trailer: native `<dialog>` with `showModal()`, iframe created on open | (silent) |
| S4-3 | Trailer video = "An Extended Look", `tJbzMqJGH4k`; no duration in the UI | "verified YouTube IDs" |
| S4-4 | Mobile Vehicles is a static stack with no motion | "vertical stack" |

Rulings made while planning (check at the gate): the frame width is `min(60vw, (100svh − 14rem) × 1.5)` so a frame never exceeds the stage height; the finale does not repeat the links and disclaimer that `SiteFooter` already renders; the "track ends on asphalt" is left to the sky stops (trailer sky is asphalt), no extra animation; nightlife's parallax is not a pin, so it also runs on short screens; only the middle night layer (`night.l2`) is described, the other two are decorative.

## Review Focus
1. Trailer dialog closed by Escape, by the Close button and by a backdrop click: each removes the iframe and returns focus to "Play trailer" (T3).
2. Window resized mid-pin in Vehicles: the last frame still ends fully inside the viewport (T2).
3. Jumping to `#vehicles` from far away, and `End` then `#finale`: first frame and caption visible; the finale clip opens and settles (T2, T4).
4. Short landscape phones (568×320, 740×360): every line of scenes 05–08 and the "Play trailer" button can be scrolled into view unclipped (T5).
5. "Reduce effects" in the middle of Vehicles keeps the visitor on Vehicles with every frame and caption visible (T2, T5).

## Where we stopped (2026-12-02)
- Design approved and committed; **no Sprint 4 code yet.** Next action: Task 1, Step 1. Branch `sprint-4-content` (from `main` at `bc25058`).
- Sprint 3 is closed (PR #2 and #3 merged).

---

### Task 1: Nightlife (05) and the shared sky style

**Files:** Create `src/components/skyStyle.ts`, `src/sections/nightlife/Nightlife.tsx`, `nightlife.css`, `nightlife.timeline.ts`; modify `src/components/PinnedScene.tsx` (use `skyStyle`), `src/styles/base.css` (`.sky-scene`), `src/app/App.tsx`, `tests/e2e/support.ts` (add `.nightlife__layer`, `.nightlife__copy`, `.nightlife__glow` to `ANIMATED` and the `settled` default list). Test: `tests/unit/sky-style.test.ts`, `tests/integration/nightlife.test.tsx`, `tests/e2e/scenes.spec.ts`.

**Interfaces — Produces:**
- `skyStyle(sky: string): CSSProperties` → `{ '--scene-sky': sky, '--scene-ink': inkFor(sky) }`.
- CSS `.sky-scene`: static `background: var(--scene-sky); color: var(--scene-ink)`; under `[data-motion='full']`: `background: transparent; color: var(--ink, var(--scene-ink))` (the same rules `.scene-shell` has today).
- `Nightlife({ scene }: { scene: SceneConfig })` → `section#nightlife.nightlife.sky-scene[aria-labelledby="nightlife-heading"]` › `.nightlife__layers` › three `picture.nightlife__layer` (`night.l1`, `night.l2`, `night.l3`, `data-speed` 0.85, 1, 1.15; only `night.l2` described) · `.nightlife__glow[aria-hidden]` · `.nightlife__copy` › `h2#nightlife-heading` "The city never sleeps.".
- `buildNightlifeScrub(scope: HTMLElement, env: MotionEnv): gsap.core.Timeline` — one trigger `{ trigger: scope, start: 'top bottom', end: 'bottom top', scrub: env.isDesktop ? 0.6 : true, invalidateOnRefresh: true }`, duration 1.

- [ ] **Step 1: Failing tests.** Unit `skyStyle('#0b1433')` → `{'--scene-sky': '#0b1433', '--scene-ink': '#fbf1ec'}`. Integration (reduced): heading level 2 "The city never sleeps."; exactly one `img` role, alt "Neon-lit street in Vice City"; three layers in the DOM; (full, rendered alone in `MotionProvider`) 1 trigger on desktop and on mobile, 1 on a short screen; the timeline lasts 1 and animates no element that is an ancestor of the heading. E2E (desktop): `layers always cover the scene` — at scroll positions scene-top = viewport bottom and scene-bottom = viewport top, every layer's rect contains the scene's rect; `arrives with the headline readable` — `scrollToScene('nightlife')`, settled, heading effective opacity 1 and `worstContrast` ≥ 4.5.
- [ ] **Step 2:** `npx vitest run` → new tests FAIL (module not found).
- [ ] **Step 3: Implement.** Layer parallax: with `range = scope.offsetHeight + window.innerHeight`, layer of speed `s` goes from `y = −(1−s)·range/2` to `+(1−s)·range/2` (function values, so all layers align at progress 0.5); layers are `inset: -16% 0` so no edge shows. Glow: a radial neon gradient (`--color-purple`/`--color-magenta`), opacity 0.35 → 0.7 across the timeline. Headline: opacity 0→1 and `y` 40→0 between progress 0.25 and 0.4 (done before the rest position ≈ 0.47–0.5). Static layout: layers stacked, no offsets, glow at 0.5, headline bottom-left over its own scrim (midnight alpha ≥ 0.75, as in `.descent__copy`). Replace the placeholder in `App`; `PinnedScene` uses `skyStyle`.
- [ ] **Step 4:** `npx vitest run && npx playwright test tests/e2e/scenes.spec.ts tests/e2e/hero.spec.ts --workers=1` → PASS (sky test still reads `#nightlife` colour).
- [ ] **Step 5:** Commit `feat: nightlife scene`.

### Task 2: Vehicles (06)

**Files:** Create `src/config/vehicles.ts`, `src/sections/vehicles/Vehicles.tsx`, `vehicles.css`, `vehicles.timeline.ts`; modify `src/app/App.tsx`, `tests/e2e/support.ts` (add `.vehicles__track`, `.vehicle__caption` to `ANIMATED` and `settled`; generalise `scrollArrivalTo` into `scrollWrapperTo(page, selector, progress)`, keep `scrollArrivalTo` as a call to it). Test: `tests/integration/vehicles.test.tsx`, `tests/e2e/scenes.spec.ts`.

**Interfaces — Produces:**
- `VEHICLES: readonly { media: MediaKey; name: string }[]` in order `veh.cheetah` "'95 Grotti Cheetah", `veh.classic` "Classic car", `veh.squalo` "Shitzu Squalo", `veh.enduro` "Dinka Enduro", `veh.stanier` "'55 Vapid Stanier" (placeholder names, from the manifest).
- `Vehicles({ scene })` → `PinnedScene id="vehicles" pin={{ desktop: 200, mobile: 0 }} rest={0} sky className="vehicles"` › `h2#vehicles-heading` "Vehicles and lifestyle" · `ul.vehicles__track` › 5 × `li.vehicle` › `figure` › picture + `figcaption.vehicle__caption`.
- `buildVehiclesScrub(wrapper: HTMLElement, env: MotionEnv): gsap.core.Timeline | null` — `null` unless `env.canPin && env.isDesktop`. Duration 1, trigger from `scrubTrigger`.

- [ ] **Step 1: Failing tests.** Integration (reduced): 5 list items, each with an image (alt from the manifest) and its caption; (full, alone) 1 trigger on desktop, 0 on mobile, 0 on a short screen. E2E (desktop 1440×900): `starts on the first frame` — `scrollToScene('vehicles')` settled: first frame's left ≥ 0, caption 1 opacity 1, captions 2–5 opacity 0; `ends on the last frame` — progress 1: last frame's right ≤ viewport width + 1 and ≥ viewport width − 2·gutter, all five captions opacity 1; `survives a resize mid-pin` — at progress 0.5 resize to 1200×700, then progress 1 still satisfies the last-frame check; `the stack reads on mobile` — at 390×844 captions are visible with no motion and no horizontal overflow.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement.** Track `x`: `0 → −(track.scrollWidth − window.innerWidth)` over the whole timeline, linear, function value (re-measured on refresh). Caption `i` (1–4) fades in (opacity 0→1, `y` 20→0, duration 0.1) starting at `(i − 0.6) / 4`; caption 0 has no hidden state. Layout: stage is flex-centred; frame width `min(60vw, calc((100svh − 14rem) * 1.5))`, aspect 3:2, gap `var(--gutter)`; track padded so frame 1 starts at the gutter. Horizontal layout only under `[data-motion='full']`, `min-width: 1024px`, `min-height: 34.01rem`; everywhere else a vertical stack (frames full width up to 40rem, caption under each).
- [ ] **Step 4:** `npx vitest run && npx playwright test tests/e2e/scenes.spec.ts --workers=1` → PASS.
- [ ] **Step 5:** Commit `feat: vehicles scene`.

### Task 3: Trailer (07)

**Files:** Create `src/config/trailer.ts`, `src/components/TrailerPlayer.tsx`, `src/sections/trailer/Trailer.tsx`, `trailer.css`, `trailer.timeline.ts`; modify `src/app/App.tsx`, `tests/support/environment.ts` (jsdom lacks `showModal`: add `HTMLDialogElement.prototype.showModal` setting `open` and `close` clearing it and dispatching a `close` event, only when missing), `tests/e2e/support.ts` (add `.trailer__poster` to `ANIMATED` and `settled`). Test: `tests/unit/trailer-config.test.ts`, `tests/integration/trailer.test.tsx`, `tests/e2e/trailer.spec.ts`.

**Interfaces — Produces:**
- `TRAILER = { id: 'tJbzMqJGH4k', title: 'Grand Theft Auto VI: An Extended Look' } as const`; `embedUrl(id: string): string` → `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`.
- `TrailerPlayer({ video }: { video: { id: string; title: string } })` → `button.trailer__play` "Play trailer" (accessible name "Play trailer: {title}") + `dialog.trailer__dialog[aria-label={title}]` containing `button.trailer__close` "Close trailer" and, only while open, `iframe[title={title}]` with `src=embedUrl(id)`, `allow="autoplay; encrypted-media; picture-in-picture; fullscreen"`, `allowFullScreen`, `referrerPolicy="strict-origin-when-cross-origin"`.
- `Trailer({ scene })` → `section#trailer.trailer.sky-scene` › `picture.trailer__poster` (`trailer.poster`) · `TrailerPlayer` over it · `h2#trailer-heading` "Watch the trailer" · `p.trailer__note` "Playing loads YouTube.".
- `buildTrailerReveal(scope: HTMLElement, env: MotionEnv): gsap.core.Tween` — poster scale 0.94 → 1, `scrollTrigger: { trigger: scope, start: 'top 70%', toggleActions: 'play none none reverse' }`; the play button gets a CSS pulse on hover and `:focus-visible` under `[data-motion='full']` only.

- [ ] **Step 1: Failing tests.** Unit: `embedUrl(TRAILER.id)` equals the exact URL above; `TRAILER.id` matches `/^[\w-]{11}$/`. Integration: no `iframe` in the document and nothing with a `youtube` URL before any click; clicking "Play trailer" opens the dialog with one iframe whose `src` is the exact URL and `allow` as above; clicking "Close trailer" removes the iframe, closes the dialog and focuses "Play trailer"; the button's accessible name contains "Play trailer" and the title; 1 trigger in full motion, 0 reduced. E2E (`trailer.spec.ts`, desktop and mobile): stub `https://www.youtube-nocookie.com/**` with `page.route` (200, a trivial HTML body); `no request to YouTube before the click` — load, scroll through every scene, hover the button: zero matching requests; `opens by click, Enter and Space` — one request to the exact embed URL each time; `Escape, Close and a backdrop click each close it and return focus` — after each, `iframe` count 0 and "Play trailer" focused; `axe passes with the dialog open`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement.** `TrailerPlayer` keeps `open` state; an effect calls `dialog.showModal()` when `open` turns true; the dialog's `close` event (fired by Escape, by `dialog.close()` and by the stub) sets `open` false and focuses the button; a click whose target is the dialog itself (the backdrop) calls `dialog.close()`. Dialog width `min(92vw, calc((100svh − 8rem) × 16 / 9))`, iframe `aspect-ratio: 16 / 9; width: 100%`, `::backdrop` midnight at alpha 0.85. Button: magenta field, midnight label (DESIGN_SYSTEM), min 44 px. Static layout: poster `max-width: 64rem`, button centred over it, note and heading as normal flow.
- [ ] **Step 4:** `npx vitest run && npx playwright test tests/e2e/trailer.spec.ts --workers=1` → PASS.
- [ ] **Step 5:** Commit `feat: trailer facade and dialog`.

### Task 4: Finale (08)

**Files:** Create `src/sections/finale/Finale.tsx`, `finale.css`, `finale.timeline.ts`; modify `src/app/App.tsx`, `tests/e2e/support.ts` (add `.finale__frame` to `ANIMATED` and `settled`). Test: `tests/integration/finale.test.tsx`, `tests/e2e/scenes.spec.ts`.

**Interfaces — Produces:**
- `Finale({ scene })` → `section#finale.finale.sky-scene` › `div.finale__frame` › `ResponsiveImage finale.art` · `h2#finale-heading` "See you in Leonida." · `a.finale__back.site-link[href="#hero"]` "Back to the start".
- `buildFinaleReveal(scope: HTMLElement, env: MotionEnv): gsap.core.Tween` — `.finale__frame` clip-path `inset(42% 0% 42% 0%)` → `inset(0% 0% 0% 0%)`, duration 1.2, `EASE.cine`, `scrollTrigger: { trigger: scope, start: 'top 60%', toggleActions: 'play none none reverse' }`.

- [ ] **Step 1: Failing tests.** Integration (reduced): heading level 2 "See you in Leonida."; the back link's `href` is `#hero`; the image has its alt; no motion (0 triggers); full: 1 trigger. E2E: `the footer still carries the links and the disclaimer` — after `End`, the `contentinfo` is in the viewport with the disclaimer and three external links (`target=_blank`, `rel` containing `noopener noreferrer`); `the last shot opens` — `scrollToScene('finale')`, settled: `.finale__frame` clip-path is open (`inset(0px)` or `inset(0%)`) and the heading's `worstContrast` ≥ 4.5; `back to the start` — click the link: `scrollY` reaches 0 and the nav marks `#hero`.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3: Implement.** Static layout: art full width (mobile crop comes from the manifest), heading and link below on the midnight sky. Replace the last placeholder in `App`.
- [ ] **Step 4:** `npx vitest run && npx playwright test tests/e2e/scenes.spec.ts --workers=1` → PASS.
- [ ] **Step 5:** Commit `feat: finale scene`.

### Task 5: Cross-scene guarantees and cleanup

**Files:** Modify `tests/integration/triggers.test.tsx`, `tests/e2e/journey.spec.ts`, `tests/e2e/layout.spec.ts`, `tests/visual/scenes.spec.ts`; delete `src/components/SceneShell.tsx` and the `.scene-shell` rules in `src/styles/base.css` (no remaining user).

- [ ] **Step 1: Write the tests.** Triggers: desktop 8, mobile 8, reduced 0, short screens 4, never above 20. Journey: extend the scene lists (`travels the whole page`, `End key then jumps settle exactly`, `round trip`) to all eight scenes and the new `ANIMATED` selectors; `reduce effects mid-pin` also on Vehicles (the visitor stays on `vehicles-heading`, every frame and caption at opacity 1, no transform left); no request to YouTube during the whole journey (`watchProblems` already flags external requests). Layout at 568×320 and 740×360: add `#nightlife-heading`, `#vehicles-heading`, `.vehicle__caption`, `#trailer-heading`, `.trailer__play`, `.trailer__note`, `#finale-heading`, `.finale__back` to the unclipped-lines check. Visual: Nightlife, Vehicles (progress 0 and 0.6), Trailer and Finale at 1440×900 and 390×844.
- [ ] **Step 2:** Run; each failure is a defect: fix it test-first. A test that passes at once is verified by breaking the behaviour once.
- [ ] **Step 3:** Create the baselines, review every image, rerun `npm run test:visual` → PASS.
- [ ] **Step 4:** Commit `test: eight-scene journey, budget and visual baselines`.

### Task 6: Verify, record, hand to review
- [ ] `npm run check`, `npx playwright test --workers=1`, `npm audit --audit-level=high` → all pass; initial JS ≤ 135 KB gzip. Lighthouse spot run, 3× per preset, reports in `docs/performance/reports/`.
- [ ] Update `SCROLL_EXPERIENCE_MAP` (S4-1, S4-4), `ARCHITECTURE` if needed, `PERFORMANCE_PLAN`, `ASSET_INVENTORY` (A3 done: verified ID and how), DECISION_LOG (S4-1…S4-4, rulings, evidence), roadmap, CLAUDE.md. Commit `docs: Sprint 4 record`.
- [ ] Tell the owner to switch to **Opus** only if a gate is wanted (the roadmap gates are Sprints 1, 3, 5, 7); otherwise the owner pushes and opens the PR.
