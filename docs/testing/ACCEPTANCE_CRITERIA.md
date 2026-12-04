# Acceptance Criteria (release v1)

Every item needs **evidence**: test output, a screenshot, or a report file path.

| ID | Criterion | Verified by | Req |
|----|-----------|-------------|-----|
| AC1 | 8 scenes render in order, each with one `h1`/`h2` and complete text in the DOM | E2E + unit config | F1, F7 |
| AC2 | Scrolling down plays and scrolling up reverses every scene; no element left in an intermediate state at rest positions | E2E round-trip + visual | F2 |
| AC3 | Hero intro ≤ 1.6 s; scroll and keyboard work during the intro | E2E timing | F4 |
| AC4 | Nav jumps to all 8 scenes with keyboard and pointer; skip link works; `aria-current` correct | E2E + integration | F3 |
| AC5 | Trailer: no YouTube request before activation; play by click/Enter/Space; close returns focus | integration + E2E network | F5, N7 |
| AC6 | Finale: back-to-top, official links (new tab, safe rel), disclaimer visible | E2E | F6 |
| AC7 | Reduced motion (OS setting and the in-page toggle): 0 ScrollTriggers, static compositions, all content reachable | integration + E2E emulation | N3 |
| AC8 | Lighthouse mobile/desktop meets the PERFORMANCE_PLAN targets (median of 5) | lhci JSON | N1 |
| AC9 | All budgets met | lhci + bundle check | N2 |
| AC10 | axe: 0 serious/critical at every scene in both motion modes; keyboard pass documented | a11y suite + checklist | N3 |
| AC11 | No horizontal overflow at 360–2560 px, portrait + landscape; pins work on iOS Safari emulation and a real device if available | E2E + manual | N4 |
| AC12 | 0 console errors, 0 failed requests, 0 CSP violations | E2E | N6 |
| AC13 | Heap delta < 10% after 3 full round-trips | E2E heap check (Chromium) | N10 |
| AC14 | Lint, typecheck, unit, build, e2e all green in CI | CI run link | N9 |
| AC15 | No copyrighted source files tracked in git; disclaimer present; licence register filled | CI check + review | legal |
| AC16 | Opus review gate passed, with findings resolved or accepted in DECISION_LOG | DECISION_LOG | process |
