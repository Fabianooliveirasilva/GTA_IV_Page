# Tech Stack Evaluation

Versions verified against the npm registry on 2026-11-30. Pinned versions live in [DEPENDENCY_AUDIT](../security/DEPENDENCY_AUDIT.md).

## Adopted
| Tech | Why | Alternatives rejected |
|------|-----|-----------------------|
| **React 19** | Required by brief; component model for 8 scenes; `useGSAP` integration. | Vanilla/Astro would ship less JS, but the brief fixes React. Next.js: SSR/server features not needed for one static page (ADR-0001). |
| **Vite 8** | Fast dev, Rolldown build, native CSS + asset handling, static output. | — |
| **TypeScript 6.0.3 (strict)** | TS 7.0.2 is current, but `typescript-eslint` 8.74 peer range is `<6.1.0`. Pin 6.0.x until typescript-eslint supports 7 (ADR-0006). | TS 7 (incompatible lint toolchain today). |
| **GSAP 3.15 + ScrollTrigger + SplitText** | Industry standard for scrubbed, pinned, reversible timelines; `gsap.matchMedia()` gives breakpoint and reduced-motion branches with auto-revert. All plugins free under the Standard "No Charge" License (Webflow, effective 2025-04-30). | CSS scroll-driven animations (`animation-timeline`): no Firefox stable parity for complex pin/scrub; Motion (framer): weaker pin/scrub tooling. |
| **@gsap/react (`useGSAP`)** | Scoped `gsap.context`, automatic revert on unmount, StrictMode-safe. | Hand-rolled `useLayoutEffect` cleanup (error-prone). |
| **Tailwind CSS 4.3 + `@tailwindcss/vite`** | Zero-runtime; tokens declared once in CSS `@theme`; peer supports Vite 8. Used for layout/spacing/type utilities; scene compositions live in plain CSS files next to each scene. | CSS-in-JS (runtime cost); pure CSS Modules (viable, but we would need a separate token pipeline). |
| **Fontsource (Big Shoulders Display Variable, Instrument Serif)** | Self-hosted woff2, OFL, no third-party font requests. | Google Fonts CDN (third-party request, privacy, CSP). |
| **sharp 0.35 (build script)** | Deterministic AVIF/WebP/JPEG variants + dimensions + LQIP into a typed manifest (ADR-0011). | `vite-imagetools` (couples image work to every build/dev start; slower on this 5.5 GB machine). |
| **Vitest 5 + Testing Library + jsdom** | Native Vite config reuse. | Jest (duplicate transform config). |
| **Playwright 1.65 + @axe-core/playwright** | E2E, visual regression, a11y in real browsers; browsers already cached locally. | Cypress (heavier, no WebKit). |
| **Lighthouse CI (@lhci/cli 0.16)** | Reproducible budgets/assertions in CI. | Manual Lighthouse only. |
| **ESLint 10 (flat) + typescript-eslint + react-hooks + Prettier 3** | Quality gates. | — |

## Conditionally adopted
| Tech | Condition |
|------|-----------|
| **Lenis 1.3** | Desktop (`pointer: fine`) only, `syncTouch: false`, disabled under reduced motion, behind `config/features.ts` flag. Kept only if the Sprint 3 A/B shows no INP regression and no anchor/keyboard/focus breakage; otherwise removed (ADR-0003). |

## Rejected
| Tech | Reason |
|------|--------|
| Three.js / R3F / custom WebGL shaders | No scene needs real 3D; masks, parallax and grading are achievable with transforms, `clip-path` and CSS masks. Saves ~150 KB+ gz and GPU/battery (ADR-0004). |
| Canvas effects | Film grain is a static tiled noise PNG/SVG, not an animated canvas. |
| Lucide | We need 5 icons; inline SVG is smaller and has no dependency. |
| Image masking libraries | CSS `mask-image` / SVG `<mask>` / `clip-path` are native. |
| Video backgrounds | Weight and battery; also licensing (we don't host protected video). |
| Framer Motion | Duplicates GSAP. |
| State libraries (Redux/Zustand) | No app state beyond 2–3 booleans (trailer open, motion mode). |
