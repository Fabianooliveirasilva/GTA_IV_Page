# Requirements

IDs are referenced by [ACCEPTANCE_CRITERIA](../testing/ACCEPTANCE_CRITERIA.md).

## Functional
| ID | Requirement |
|----|-------------|
| F1 | Eight scenes in fixed order: Hero, Descent into Vice City, Jason & Lucia, Welcome to Leonida, The City Never Sleeps, Vehicles & Lifestyle, Trailer, Finale. |
| F2 | Scroll progress drives scene animations; scrolling up reverses them exactly. |
| F3 | Minimal navigation: wordmark (back to top) + scene index (anchor links) + skip link. Keyboard operable. |
| F4 | Hero intro sequence ≤ 1.6 s, never blocks scrolling or input. Scroll indicator present. |
| F5 | Trailer: poster + custom play button; YouTube (nocookie) iframe loads only after user activation. |
| F6 | Finale: back-to-top, official Rockstar links (new tab, `rel="noopener noreferrer"`), fan-project disclaimer. |
| F7 | All content (text, images with alt) present in the DOM and readable with JS animations disabled or reduced motion on. |
| F8 | Asset source is switchable by manifest (`official` vs `original` set) without code changes. |

## Non-functional
| ID | Requirement |
|----|-------------|
| N1 | Lighthouse (mobile, simulated throttling): Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95, SEO ≥ 90. Desktop Perf ≥ 95. |
| N2 | Budgets in [PERFORMANCE_PLAN](../performance/PERFORMANCE_PLAN.md) enforced in CI. |
| N3 | WCAG 2.2 AA; `prefers-reduced-motion` honoured (static compositions). |
| N4 | Breakpoints 360–2560 px wide; portrait and landscape; no horizontal overflow. |
| N5 | Browsers: last 2 versions of Chrome, Edge, Firefox, Safari (macOS + iOS 17+). |
| N6 | Zero console errors, zero failed same-origin requests. |
| N7 | No runtime dependency on external image URLs; only external runtime origin is YouTube nocookie after user click. |
| N8 | No cookies, trackers or analytics. |
| N9 | Strict TypeScript, ESLint and Prettier clean; CI green before merge. |
| N10 | No memory growth after 3 full scroll round-trips (heap delta < 10%). |
