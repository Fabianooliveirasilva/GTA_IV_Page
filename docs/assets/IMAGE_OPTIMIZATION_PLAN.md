# Image Optimization Plan

Size budgets are defined in [PERFORMANCE_PLAN](../performance/PERFORMANCE_PLAN.md). This document covers how we meet them.

## Pipeline (build-time, `scripts/optimize-images.mjs`, sharp)
```
assets-source/<set>/<key>.(jpg|png)  +  scripts/media.config.ts (key → focal point, crops, alt, role)
        │
        ├─ crop per art-direction target (desktop / mobile) using focal point
        ├─ widths: 640, 960, 1280, 1920, 2560, 3200 (never upscale beyond source)
        ├─ formats: AVIF (q≈50, effort 6) → WebP (q≈72) → JPEG (q≈78, mozjpeg, progressive) fallback
        ├─ fallbacks (WebP, JPEG) stop at 1920w; the mobile hero stops at 1280w with AVIF q40 (Sprint 7, budgets)
        ├─ LQIP: 24 px wide WebP → base64 (≤ 600 B) used as CSS background
        └─ emit src/config/media.generated.ts  { key: { w, h, sources: {avif, webp, jpg}, lqip, alt } }
```
- Output is cached by content hash, so unchanged sources are skipped. This matters on a 5.5 GB RAM machine: sharp runs with `concurrency: 2`.
- Masks (VI, LEONIDA letters) use the **lowest width that covers the letter box** (≤ 1280), not the full-screen width.
- Mobile art direction uses `<source media="(max-width: 767px)">` with portrait crops, not a downscaled landscape image.

## Loading strategy
| Asset | Strategy |
|-------|----------|
| Hero (LCP) | `<link rel="preload" as="image" imagesrcset imagesizes type="image/avif">` + `fetchpriority="high"`, no lazy, visible at first paint. |
| Scene 02 city | Eager (same viewport sequence), `fetchpriority="low"`. |
| Scenes 03–08 | `loading="lazy"`, plus the chunk mounts 1.5 viewports ahead, so images start before they are needed. |
| Trailer poster | Lazy. The YouTube thumbnail is not used, so there is no third-party request before a click. |
| Grain | 1 tiny PNG tile, `background-repeat`. |

## Rules
- Every `<img>` has intrinsic `width`/`height` (CLS 0).
- `sizes` is authored per usage (e.g. `100vw`, `(min-width:1024px) 40vw, 90vw`).
- No CSS `background-image` for meaningful images (alt text needed). Decorative layers may use it.
- Placeholder set (`--set placeholder`) is generated as gradient JPEG/AVIFs at the same aspect ratios, so CI layout and visual tests are representative.
