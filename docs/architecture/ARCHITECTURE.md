# Architecture

## Shape
A static single-page app (Vite build → `dist/`) served from a CDN. There is no backend. There is one runtime third party (YouTube nocookie iframe), and it loads only after the user clicks.

```
                     build time                                   run time (browser)
┌────────────────────────────────────┐     ┌───────────────────────────────────────────────────┐
│ assets-source/ (gitignored)        │     │ index.html (meta, preload LCP image + 2 fonts)    │
│   official|original originals      │     │   └─ main.tsx                                     │
│        │ scripts/optimize-images   │     │       └─ App                                      │
│        ▼ (sharp)                   │     │           ├─ MotionProvider (motion mode,         │
│ public/media/<set>/*.avif|webp|jpg │────▶│           │    reduced motion, Lenis flag)        │
│ src/config/media.generated.ts      │     │           ├─ Nav / SkipLink                       │
│   (typed: w,h,srcset,lqip,alt)     │     │           ├─ TimeOfDayBackdrop (1 scrubbed tween) │
└────────────────────────────────────┘     │           ├─ Hero, Descent  (eager)               │
                                           │           ├─ Suspense ▸ lazy(Protagonists…Finale) │
                                           │           └─ Trailer ─click─▶ youtube-nocookie    │
                                           └───────────────────────────────────────────────────┘
```

## Modules and responsibilities
| Path | Responsibility |
|------|----------------|
| `src/app/` | `main.tsx`, `App.tsx`, `MotionProvider` (motion mode: OS setting + visitor toggle; will own the Lenis lifecycle). |
| `src/sections/<scene>/` | One folder per scene: `Scene.tsx` (semantic markup), `scene.timeline.ts` (pure function building the GSAP timeline), `scene.css`. |
| `src/components/` | Small shared pieces: `ResponsiveImage`, `MaskedType`, `SkipLink`, `Nav`, `Icon`, `ExternalLink`. No deeper taxonomy until something needs it. |
| `src/animation/` | Shared helpers: `registerPlugins.ts`, `breakpoints.ts` (matchMedia conditions), `presets.ts` (eases/durations from tokens), `refresh.ts` (one debounced `ScrollTrigger.refresh` on font + image load). |
| `src/audio/` | Background sound (ADR-0020): `score.ts` (the loop as data), `engine.ts` (Web Audio player with a look-ahead scheduler and a master fade; a lazy chunk), `trailer-hold.ts` (the trailer dialog tells the page it opened or closed). |
| `src/hooks/` | `useSceneTimeline(scopeRef, build)` (wraps `useGSAP` + `gsap.matchMedia`), `useMediaQuery`, `useActiveScene`, `useSound` (the Sound button's state and pause rules). |
| `src/config/` | `scenes.ts` (order, ids, time-of-day, nav labels), `features.ts` (flags), `links.ts` (official URLs), `media.generated.ts` (generated, do not edit). |
| `src/styles/` | `tokens.css` (`@theme`), `base.css`, `grain.css`. |
| `src/utils/` | Pure math (`clamp`, `mapRange`, `lerpColor`). |
| `scripts/` | `optimize-images.mjs`, `make-placeholders.mjs` (CI asset set). |
| `tests/` | `unit/`, `integration/`, `e2e/`, `visual/`, `a11y/`. |

Folders from the brief that were dropped as unnecessary: `components/common|navigation|typography|media|animations`. These would fragment roughly 6 components across them. The `assets/videos` folder is also dropped, because we host no video. `src/assets` is replaced by `public/media`: the images are generated, and the manifest carries URLs.

## Key runtime rules
1. **One timeline per scene**, built by a pure function `(scope, ctx) => gsap.core.Timeline`, so it can be unit-tested with a mocked gsap. The total ScrollTrigger count is ≤ 20 (budget).
2. **All motion is created inside `gsap.matchMedia()`** with conditions `{desktop, mobile, reduce}`. Under `reduce`, no ScrollTriggers are created and scenes render their static composition.
3. **Markup is complete without JS animation.** Initial hidden states are set by GSAP (`gsap.set`) at runtime, never by CSS, so a JS failure leaves content visible.
4. **LCP safety:** the hero image is visible at first paint (never `opacity: 0`). The intro animates overlays, light and type only.
5. **Refresh discipline:** one `ScrollTrigger.refresh()` after `document.fonts.ready` and after lazy sections mount. Images carry explicit `width`/`height`, so there are no layout-driven refresh storms.
6. **Lazy loading (revised in Sprint 3, S3-5):** scenes stay in the main bundle so their full content is always in the DOM; only Lenis is loaded on demand. If the initial JS exceeds 135 KB gzip, lazy-load timeline code. The rest of this item is the original plan, kept for the later scenes: scenes 3–8 were to be `React.lazy` chunks. They are mounted by an IntersectionObserver sentinel 1.5 viewports ahead, with fixed-height placeholders to keep pin calculations stable (refresh after mount).
7. **No scroll listeners** outside ScrollTrigger (and Lenis, if enabled).

## Asset set switching (F8)
`MEDIA_SET=official|original|placeholder` (default `placeholder`; shell or CI environment only, `.env*` definitions are rejected) decides which set `scripts/optimize-images.mjs` builds. It writes `public/media/<set>/` and the single manifest `src/config/media.generated.ts` (both gitignored); `predev`, `prebuild`, `pretest`, `prelint` and `pretypecheck` run it, cached by content hash. Because Vite copies `public/` wholesale, the `prune-foreign-media` plugin removes every other set from `dist/`. CI always uses `placeholder` (generated gradient images), so no copyrighted file ever enters the repository or the CI cache.

## SEO
Static `<title>`, description, Open Graph tags (using our own OG image), `lang="en"`, semantic headings in `index.html` + `<noscript>` summary. A single URL, so no router.
