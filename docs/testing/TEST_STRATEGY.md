# Test Strategy

Principles: tests are written before or alongside the code (TDD for logic), and no result is claimed without running it. Locally, tests run with `--workers=1` and Chromium only, because of the 5.5 GB RAM. The full matrix runs in CI.

## Layers
| Layer | Tool | Scope | Examples |
|-------|------|-------|----------|
| Unit | Vitest + jsdom | Pure utils, config validation, timeline builders with a mocked gsap | `mapRange`/`lerpColor` edge cases; `scenes.ts` has 8 unique ids in order with time labels; `media.generated.ts` every key has w/h/alt/avif; `buildTimeline` returns `null` under `reduce` and creates ≤ N triggers per scene |
| Integration | Vitest + Testing Library + user-event | Component behaviour | TrailerPlayer: no iframe before click → click/Enter/Space creates the nocookie iframe → close returns focus; Nav anchors + `aria-current`; reduced-motion provider renders the static composition and registers 0 ScrollTriggers; ExternalLink enforces rel/target |
| E2E | Playwright (Chromium, Firefox, WebKit; mobile emulation: Pixel 7, iPhone 14) | Real scrolling | Load with no console errors and no failed requests (listeners on `console`/`requestfailed`/`response ≥ 400`); scroll top→bottom→top in steps, asserting each scene's heading becomes visible and pins release; nav jump to each scene; keyboard-only path (Tab order, skip link, trailer); no horizontal overflow at 360/768/1024/1440/1920 portrait + landscape; no external requests before trailer click |
| Visual regression | Playwright `toHaveScreenshot` | Hero, Descent mid-progress, Protagonists, Leonida, Nightlife, Finale (+ Vehicles mid-track D) | Deterministic: placeholder media set, fonts loaded, `ScrollTrigger.refresh()` awaited, scrub disabled via a test flag (`?test=1` sets `scrub: true` → immediate), intro skipped; 2 viewports (1440×900, 390×844); `maxDiffPixelRatio: 0.01` |
| Accessibility | @axe-core/playwright + manual | WCAG 2.2 AA tags | axe at each scene position in both motion modes → 0 serious/critical; manual keyboard + NVDA/Orca smoke pass in Sprint 6 |
| Performance | Lighthouse CI + DevTools | Budgets & scores | `lhci autorun` assertions = PERFORMANCE_PLAN budgets; manual performance profile at 4× CPU throttle; heap snapshot after 3 round-trips (N10) |
| Security | `npm audit`, CSP check | | CI audit; E2E asserts no `securitypolicyviolation` events against the production headers (served by a local preview with the `_headers` file applied) |

## Test data
The `placeholder` media set is used in CI and for visual baselines. Real official media is used only for local manual QA. Visual baselines are committed per OS (Linux CI is the reference). Until CI baselines exist (Sprint 6), visual tests run locally only and CI runs the browser tests on Chromium (desktop + Pixel 7).

## Coverage target
Utils, config and hooks: ≥ 90% lines. Components: behaviour-focused, no snapshot spam. Overall: no blanket % gate, because animation code is verified by E2E and visual tests.

## CI pipeline (GitHub Actions)
`install (npm ci) → lint → typecheck → unit+integration (coverage) → build (placeholder set) → bundle-size check → e2e (3 browsers, sharded) → visual → a11y → lhci → npm audit`. Artifacts: Playwright report, Lighthouse JSON, coverage.
