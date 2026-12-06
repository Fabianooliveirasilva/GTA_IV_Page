# Performance Plan (budgets are authoritative here)

## Budgets (compressed sizes, gzip for JS/CSS; enforced by Lighthouse CI + a bundle-size check)
| Item | Budget | Basis (estimates; re-baselined after Sprint 1 build) |
|------|--------|-------------------------------------------------------|
| Initial JS | ≤ 135 KB | react+react-dom ~60, gsap core ~28, ScrollTrigger ~18, SplitText ~6, app shell + scenes 01–02 ~15, Lenis ~5 |
| Total JS (all chunks) | ≤ 180 KB | + lazy scenes 03–08 |
| CSS | ≤ 25 KB | Tailwind v4 purged + scene CSS |
| Fonts | ≤ 130 KB total, 2 preloaded files | latin subset woff2 (display variable + serif regular) |
| LCP image (hero) | ≤ 220 KB desktop / ≤ 120 KB mobile (AVIF) | 2560 w / 1080 w |
| Any single image | ≤ 350 KB | |
| Initial transfer (before scroll) | ≤ 750 KB desktop / ≤ 450 KB mobile | |
| Full scroll transfer | ≤ 6 MB desktop / ≤ 3.5 MB mobile | |
| ScrollTriggers | ≤ 20 (planned: 14) | see SCROLL_EXPERIENCE_MAP |
| Pinned distance | ≤ 600vh D / ≤ 200vh M | planned ~560vh D (3×120 + vehicles ~200), 200vh M |
| Animated elements in a scene at once | ≤ 12 | |

## Measured baselines (gzip)
| Date | Build | Initial JS | CSS | Fonts (woff2) |
|------|-------|-----------|-----|---------------|
| 2026-11-30 | Sprint 1 shell, React only (no GSAP) | 69.35 KB | 3.19 KB | 78.65 KB (3 files) |
| 2026-11-30 | Sprint 2 (hero, motion system, GSAP + ScrollTrigger) | 123.45 KB | 4.13 KB | 78.65 KB (3 files) |
| 2026-12-01 | Sprint 3 (scenes 02–04, pinned foundation) | 127.41 KB | 5.20 KB | 78.65 KB (3 files) |
| 2026-12-02 | Sprint 4 (scenes 05–08, trailer dialog) | 128.77 KB | 5.85 KB | 78.65 KB (3 files) |
| 2026-12-02 | Sprint 5, measured by `npm run budgets` (Node zlib; about 1% under the figures above, which are Vite's) | 127.92 KB | 6.06 KB | 78.66 KB (2 preloaded) |

**Background sound (2026-12-06, placeholder set, `npm run budgets`):** initial JS 128.09 KB, total JS 135.50 KB. The engine is its own chunk (3.08 KB raw, 1.37 KB gzip), requested on the first press of Sound. Lighthouse medians of 5: mobile performance 0.97, LCP 761 ms, CLS 0.000, TBT 196 ms (183–224; budget 200, the Sprint 7 CI median was 80 ms); desktop performance 1, TBT 3 ms. The mobile TBT is close to its limit on this machine; the sound code runs only after a click, so it is the next thing to check on CI before blaming the change.

Lenis is a separate on-demand chunk (6.05 KB JS + 0.22 KB CSS gzip), requested only with the flag or `?smooth=1` on a fine-pointer desktop in full motion.

Lighthouse 13.6.0 spot run, Sprint 2, local `vite preview`, placeholder set, median of 3 ([reports](reports/)):

| Preset | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
|--------|------|------|----------------|-----|-----|-----|-----|
| Mobile (simulated) | 99 | 100 | 100 | 92 | 1.58 s | 0.011 | 93 ms |
| Desktop | 100 | 100 | 100 | 92 | 0.21 s | 0.003 | 0 ms |

Placeholder images are far lighter than real artwork, so LCP and transfer size must be measured again with the final set. SEO loses points because there is no `robots.txt` yet.

**Open risk:** React already measures ~9 KB above its estimate. Adding the estimated GSAP core, ScrollTrigger, SplitText and Lenis (~57 KB) plus scene code (~15 KB) gives ~141 KB, over the 135 KB initial budget. Re-measure in Sprint 2 when GSAP is imported; decide at a review gate (candidates: load Lenis and SplitText lazily).

Lighthouse 13.6.0 spot run, Sprint 3, local `vite preview`, placeholder set, median of 3 ([reports](reports/)):

| Preset | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
|--------|------|------|----------------|-----|-----|-----|-----|
| Mobile (simulated) | 99 | 100 | 100 | 92 | 1.59 s | 0.011 | 89 ms |
| Desktop | 100 | 100 | 100 | 92 | 0.21 s | 0.004 | 1 ms |

**Sprint 3 update:** the initial JS is 127.41 KB, under the 135 KB budget, with scenes 02–04 in the main bundle (S3-5), so no timeline code needed lazy loading. Pinned distance: 360svh desktop (≤ 600), 200svh mobile (≤ 200). ScrollTriggers: desktop 4, mobile 5, reduced 0 (budget 20). Lenis A/B: see DECISION_LOG.

Lighthouse 13.6.0 spot run, Sprint 4, local `vite preview`, placeholder set, median of 3 ([reports](reports/)):

| Preset | Perf | A11y | Best practices | SEO | LCP | CLS | TBT |
|--------|------|------|----------------|-----|-----|-----|-----|
| Mobile (simulated) | 93 | 100 | 100 | 92 | 1.60 s | 0.011 | **289 ms** |
| Desktop | 100 | 100 | 100 | 92 | 0.21 s | 0.004 | 48 ms |

**Sprint 4 update, an open miss:** mobile TBT is 289 ms against the ≤ 200 ms target (Sprint 3: 89 ms), and the score fell from 99 to 93 (still ≥ 90). All three mobile runs agree (94, 93, 91). The long task at startup grew from 219 ms to 440 ms in the main bundle, and Style & Layout from 506 ms to 781 ms: all eight scenes now mount and build their timelines at once. Initial JS is 128.77 KB (budget 135). Per the measurement discipline this is a failing item, not a budget to loosen; it is the first job of Sprint 5 (candidates: build each scene's timeline only when it is near the viewport, `content-visibility` on the non-pinned scenes with an exact intrinsic size, lazy-load timeline code, split the first long task). Trigger counts: desktop 8, mobile 8, short screens 4, reduced 0. Pinned distance: 560svh desktop (≤ 600), 200svh mobile (≤ 200).

Lighthouse 13.6.0, Sprint 5 (deferred scene builds, ADR-0017), same session and machine as the "before" build (Sprint 4), runs alternated, placeholder set, medians of 7 (mobile) and 3 (desktop); the median-TBT [reports](reports/) are stored:

| Preset | Build | Perf | LCP | CLS | TBT | TBT range |
|--------|-------|------|-----|-----|-----|-----------|
| Mobile (simulated) | before | 92 | 1.59 s | 0.011 | 313 ms | 179–596 ms |
| Mobile (simulated) | after | 96 | 1.61 s | 0.011 | **194 ms** | 107–394 ms |
| Desktop | before | 100 | 0.21 s | 0.004 | 41 ms | 30–59 ms |
| Desktop | after | 100 | 0.21 s | 0.004 | 12 ms | 9–15 ms |

The mobile target (≤ 200 ms) is met by the median **with little margin**: 3 of the 7 runs were above it. TBT on this machine moves a lot with its state (Lighthouse `benchmarkIndex` 1538–1971 in these runs; the same Sprint 4 build gave medians from about 146 to 313 ms on this day), so builds are only comparable when their runs are alternated. The 289 ms recorded for Sprint 4 and the 89 ms for Sprint 3 were taken under different conditions. Root cause of the Sprint 4 regression: the single startup task that mounted all scenes and built all timelines (Sprint 3 vs Sprint 4, alternated: 149 vs 280 ms). To confirm on a stable machine when LHCI runs in CI.

Scroll profile, Sprint 5 (`scripts/profile-scroll.mjs`, 2026-12-02): long animation frames over 50 ms while wheel-scrolling the whole page at 4× CPU, headless Chromium without a GPU, starting 2 s after load.

| Run | Desktop 1440×900 | Pixel 7 |
|-----|------------------|---------|
| 1 | 0 | 0 |
| 2 | 1 (51 ms, nightlife, rendering) | 0 |
| 3 | 1 (51 ms, hero, rendering) | 0 |

The target (none over 50 ms) was **not met in every desktop run**: two frames 1 ms over, in different scenes, with no script in them, so there is no repeatable place to fix. The observer was checked with an injected 80 ms block, which it reported. Field INP in DevTools is still to be checked by hand.

Lighthouse CI (`npm run lhci`, Lighthouse 13.6.0), end of Sprint 5, local, placeholder set, median of 3 ([mobile](reports/2026-12-02-sprint-5-final-mobile.json), [desktop](reports/2026-12-02-sprint-5-final-desktop.json)):

| Preset | Perf | LCP | CLS | TBT | benchmarkIndex |
|--------|------|-----|-----|-----|----------------|
| Mobile (simulated) | 99 | 1.60 s | 0.000 | 78 ms (76–130) | 1982–2019 |
| Desktop | 100 | 0.21 s | 0.000 | 1 ms | 1961–2030 |

Every assertion passed, so the thin mobile margin recorded above (194 ms) was not seen in this run. The font preloads and the machine's state both changed in between; the share of each was not measured. Not yet run on a CI runner.

**Sprint 2 update:** 123.45 KB leaves 11.55 KB for Lenis, SplitText and scenes 02+, estimated above that. Decide at the Sprint 3 review gate (lazy loading).

## Sprint 7: official artwork (2026-12-05, local)
`npm run budgets` and `npm run lhci` (Lighthouse 13.6.0, `vite preview` without the password gate, medians of 5), same session. The official Lighthouse reports contain screenshots of the artwork, so none is stored in the repository.

| Item (gzip for code) | Official set | Placeholder set | Budget |
|----------------------|--------------|-----------------|--------|
| Initial JS | 130.44 KB | 127.86 KB | ≤ 135 KB |
| Total JS | 136.47 KB | 133.89 KB | ≤ 180 KB |
| CSS | 6.15 KB | 6.15 KB | ≤ 25 KB |
| Fonts | 78.66 KB | 78.66 KB | ≤ 130 KB |
| Hero image, desktop / mobile | 155.31 / 92.07 KB | 3.63 / 3.69 KB | ≤ 220 / ≤ 120 KB |
| Largest image | 327.12 KB (`night.l3` 3200w) | 22.59 KB | ≤ 350 KB |

| Set, preset | Perf | A11y | Best practices | SEO | LCP | CLS | TBT | Initial transfer |
|-------------|------|------|----------------|-----|-----|-----|-----|------------------|
| Official, mobile | 99 | 100 | 100 | 100 | 0.76 s | 0.000 | 100 ms | 413,572 B (≤ 450,000) |
| Official, desktop | 100 | 100 | 100 | 100 | 0.21 s | 0.000 | 3 ms | 502,462 B (≤ 750,000) |
| Placeholder, mobile | 98 | not recorded | not recorded | not recorded | 0.76 s | 0.000 | 168 ms | within budget |
| Placeholder, desktop | 100 | not recorded | not recorded | not recorded | 0.21 s | 0.000 | 4 ms | within budget |

Every assertion passed for both sets. Full-scroll transfer (`tests/e2e/runtime.spec.ts`, Chromium): official 1,528,158 B desktop and 1,528,786 B Pixel 7 (budgets 6 MB and 3.5 MB); placeholder 283,966 and 288,557 B. The deployed site was not measured: Lighthouse does not run behind the password here.

## Targets (Lighthouse 13, reproducible: `lhci autorun`, median of 5 runs, production build via `vite preview`, mobile preset with simulated throttling + desktop preset)
Performance ≥ 90 mobile / ≥ 95 desktop · Accessibility ≥ 95 · Best Practices ≥ 95 · SEO ≥ 90.
Core Web Vitals (lab): LCP ≤ 2.5 s mobile, CLS ≤ 0.05, TBT ≤ 200 ms. Field INP target ≤ 200 ms (checked manually in DevTools on a 4× CPU throttle).
Runtime: scrolling through every scene with a 4× CPU throttle shows **no long animation frames > 50 ms** in the Performance panel except at chunk mount.

## Techniques
- LCP image preloaded and visible at first paint. The intro does not hide it (ARCHITECTURE rule 4).
- Code-split scenes 03–08; GSAP plugins only in the main chunk (shared).
- `content-visibility` is **not** used (S5-4, 2026-12-02): on `.trailer` and `.finale` it lowered median mobile TBT by only 9 ms (91 → 82 ms, 7 alternated runs each), under the 20 ms needed to justify an exact intrinsic size. The journey and layout tests passed with it.
- No permanent `will-change`; transforms/opacity only (ANIMATION_SPECIFICATION).
- Fonts: `font-display: swap`, metric-matched fallback (`size-adjust`) to keep CLS 0; refresh ScrollTrigger after `document.fonts.ready`.
- Reduced-effects mode: auto-suggested when `navigator.hardwareConcurrency ≤ 4` **and** `deviceMemory ≤ 4` (where supported). It is never forced: the user decides.

## Measurement discipline
Scores are recorded as-is, with the Lighthouse JSON stored in `docs/performance/reports/`. No budget or test is weakened to pass. A miss is a failing gate.
