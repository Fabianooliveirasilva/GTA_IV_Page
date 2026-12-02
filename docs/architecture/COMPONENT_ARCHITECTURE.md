# Component Architecture

## Tree
```
<App>
  <MotionProvider>                 context: { mode: 'full'|'reduced', systemReduced, toggle, lenis? }
    <SkipLink href="#main" />
    <Nav scenes={scenes} />        <header><nav aria-label="Scenes">
    <TimeOfDayBackdrop />          fixed, aria-hidden, 1 scrubbed color tween over the whole page
    <main id="main">
      <Hero />                     <section aria-labelledby> — eager
      <Descent />                  eager (shares the pin with Hero transition)
      <LazyScene id="protagonists" />   Suspense + sentinel → <Protagonists/>
      <LazyScene id="leonida" />
      <LazyScene id="nightlife" />
      <LazyScene id="vehicles" />
      <LazyScene id="trailer" />
      <LazyScene id="finale" />
    </main>
    <footer> disclaimer (also in Finale) </footer>
```

## Shared components (complete list for v1)
| Component | Props (TS) | Notes |
|-----------|------------|-------|
| `ResponsiveImage` | `{ media: MediaKey; sizes: string; priority?: boolean; className? }` | `<picture>` AVIF→WebP→JPEG; `width/height` from manifest; LQIP as CSS background; `loading="lazy"` + `decoding="async"` unless `priority` (then `fetchpriority="high"`). Alt text from manifest; `alt=""` for decorative layers. |
| `MaskedType` | `{ text: string; className? }` | A solid field with SVG `<mask>` letterforms cut out; the artwork is a sibling layer underneath. Decorative: real text remains in the DOM for SR/SEO. |
| `Nav` | `{ scenes: SceneConfig[] }` | Anchor links with time-of-day labels; `aria-current` follows one IntersectionObserver (`useActiveScene`). |
| `SkipLink` | — | First focusable element. |
| `LazyScene` | `{ id: SceneId }` | Reserves `min-height` from config; mounts on proximity; calls `refresh()` after mount. |
| `TrailerPlayer` | `{ videoId: string; poster: MediaKey; title: string }` | Facade button → iframe `youtube-nocookie.com/embed/<id>?autoplay=1`; focus moves to iframe; Escape/close returns focus. |
| `Icon` | `{ name: 'play'|'pause'|'close'|'arrow-up'|'arrow-down'|'external' }` | Inline SVG, `aria-hidden`. |
| `ExternalLink` | anchor props | Enforces `target="_blank" rel="noopener noreferrer"` + visually hidden "(opens in new tab)". |

## Scene contract
```ts
// conceptual contract — written in Phase 2
interface SceneModule {
  id: SceneId;                         // 'hero' | 'descent' | ...
  Component: React.FC;                 // semantic, complete markup
  buildTimeline(scope: HTMLElement, env: MotionEnv): void; // module-level; never called when reduced
}
```
Each `Scene.tsx` calls `useSceneTimeline(ref, buildTimeline)`. The hook owns the `useGSAP({ scope })` call and the matchMedia branch, and returns nothing. A scene on screen builds at once; each off-screen scene builds in a task of its own (ADR-0017). Scenes never touch `window.scroll*`.

## Re-render policy
No component re-renders on scroll. GSAP writes to the DOM directly. React state changes only for: trailer open/closed, motion mode change (matchMedia), and lazy mount. `React.memo` is not needed by default. Verify with the React Profiler in Sprint 5.
