# Sprint 2 — Hero & system: implementation plan

**Goal:** Scene 01 complete in full and reduced motion, plus the motion, navigation and media system the later scenes reuse.
**Spec:** `docs/` (SCROLL_EXPERIENCE_MAP, ANIMATION_SPECIFICATION, COMPONENT_ARCHITECTURE, DESIGN_SYSTEM, TEST_STRATEGY).
**Execution:** single agent, inline, test first. No commit or push without the owner's request.

## Global constraints
Reduced motion → 0 ScrollTriggers and a complete static layout · hero image never starts hidden · intro ≤ 1.6 s and never blocks input · transform/opacity only (plus the backdrop colour) · text contrast ≥ 4.5:1 at every resting position · no horizontal overflow 360–1920 px.

## Review focus
1. Light "day" skies with sand text → ink colour must switch with the sky.
2. `localStorage` unavailable or throwing → toggle still works for the session.
3. Page loaded already scrolled, or breakpoint change → intro does not replay over content.
4. OS reduced motion on → toggle cannot re-enable motion.
5. Narrow/landscape screens → nav collapses, mask text fits.

## Tasks
- [x] **T1 Colour system** — `utils/contrast.ts`, `animation/sky.ts` (`inkFor`, `colorAt`), `sky` per scene.
- [x] **T2 Motion system** — plugin registration, media queries, `MotionProvider` (OS + toggle, persisted), `useSceneTimeline`.
- [x] **T3 Media** — `ResponsiveImage`, hero preload plugin.
- [x] **T4 Navigation** — `SkipLink`, `Nav` (disclosure below 1280 px, `aria-current`).
- [x] **T5 Hero** — `MaskedType` knockout window, `Hero`, intro timeline, `TimeOfDayBackdrop`.
- [x] **T6 Browser tests** — Playwright E2E, axe, visual baseline; CI job.
- [x] **T7 Verify & record** — full gate, bundle sizes, screenshots, Lighthouse spot run, docs.

Results, deviations and evidence: [DECISION_LOG](../../decisions/DECISION_LOG.md), "Sprint 2".
