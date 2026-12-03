# Animation Specification

Scene-by-scene timings (start/end/pin length) live in [SCROLL_EXPERIENCE_MAP](SCROLL_EXPERIENCE_MAP.md). This file holds the rules.

## Engine setup
- `gsap.registerPlugin(ScrollTrigger, useGSAP)` once in `animation/registerPlugins.ts`; SplitText joins in the first scene that needs it.
- `ScrollTrigger.config({ ignoreMobileResize: true })`, which avoids refreshes from mobile URL-bar resizes.
- `ScrollTrigger.normalizeScroll` is **not** used, because it would hijack native scroll.
- One `gsap.matchMedia()` per scene, created by `useSceneTimeline` with shared conditions (`animation/breakpoints.ts`):
  ```
  desktop: (min-width: 1024px) and (prefers-reduced-motion: no-preference)
  mobile:  (max-width: 1023.98px) and (prefers-reduced-motion: no-preference)
  reduce:  (prefers-reduced-motion: reduce)
  ```
  Scenes read the active branch (`env.isDesktop`) and build different timelines (distance, pin or no pin). In reduced mode nothing is built, so there are no ScrollTriggers.
- A scene on screen is built at once; every off-screen scene is built in a task of its own, in page order (ADR-0017).
- A manual "Reduce effects" toggle in the nav forces the `reduce` branch (for low-power devices and user choice). It is persisted in `localStorage`, which is not a cookie and does no tracking.

## Hierarchy rule — one focal motion per scene
Each scene has **one primary** motion (scrubbed). It may have up to **two secondary** motions (parallax/opacity), and these start after or end before the primary. No more than ~12 animated elements per scene at any moment.

## Allowed properties
`transform` (x, y, scale, rotate), `opacity`, `clip-path` (inset/polygon, only during the scene's active range), CSS mask position/size on **one element per scene**, and `background-color` on the single backdrop element.
Not animated: `filter: blur()` on large images, `box-shadow`, width/height/top/left, `backdrop-filter`.
`will-change: transform` is set by GSAP only during the active range (via `onToggle`) and never left on permanently.

## Text reveals
SplitText with `aria: "auto"` (keeps an accessible label on the parent) and `type: "lines"` or `"words"`. Characters are never split for body copy. Body text is never scrubbed letter by letter: paragraphs fade and translate as a block. Headlines reverse with scroll.

## Reversibility
All scroll motion uses `scrub` or `toggleActions: "play none none reverse"`. One-shot `once: true` is allowed only for the hero intro (time-based, not scroll-based).

## Pinning policy
Pins are CSS `position: sticky` inside a taller wrapper (ADR-0015, S3-1); ScrollTrigger only scrubs a timeline of duration 1 over the wrapper. Each pinned scene puts its `id` on a marker element at its composed position, so anchors, the nav and the sky agree. Screens shorter than 34rem do not pin (S3-6). A pin is allowed only when the content must hold still while a transformation completes. Pins in v1: Hero→Descent, Protagonists, Leonida, Vehicles (desktop only). Total pinned distance ≤ 600vh on desktop (planned 3×120 + ~200 = ~560vh) and ≤ 200vh on mobile. Mobile vehicles: a vertical stack with reveals, no horizontal pin.

## Cleanup
- All tweens and triggers are created inside `useGSAP` scope, so they are reverted on unmount and on matchMedia change.
- SplitText instances are reverted in the same context (`split.revert()` via context).
- Lenis is destroyed and its ticker callback removed in the provider cleanup.
- Test N10 (heap after round-trips) guards against leaks.

## Reduced motion composition
Every scene defines a static layout that is the CSS default. Masks show their final "open" state (or the full image). Horizontal sections become vertical, and there is no parallax. Only opacity fades ≤ 200 ms are allowed for focus/hover feedback.
