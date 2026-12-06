# Architecture Decision Records

Each ADR: context → decision → consequences.

## ADR-0001 Static SPA with React + Vite
**Context:** One page, no data or auth, and the brief fixes React. **Decision:** React 19 SPA built by Vite 8 to static files. SEO meta lives in `index.html` with a `<noscript>` summary. **Consequences:** No SSR, so the first paint depends on JS for the scenes. This is mitigated by the static meta, the preloaded hero and small initial JS. Next.js/Astro were rejected: server and routing features are unused.

## ADR-0002 GSAP + ScrollTrigger + SplitText via useGSAP
**Context:** The page needs scrubbed, pinned, reversible timelines that work across browsers. **Decision:** One timeline-builder per scene, created inside `gsap.matchMedia()` and React `useGSAP` scope. **Consequences:** Cleanup is automatic, and the breakpoint and reduced-motion branches are explicit. CSS scroll-driven animations are not used (pin parity, Firefox).

## ADR-0003 Lenis conditional
**Context:** Smooth scroll adds polish, but it can harm accessibility, mobile behaviour and INP. **Decision:** Desktop `pointer: fine` only, `syncTouch: false`, off under reduced motion, behind a feature flag. It is wired by the official pattern (`lenis.on('scroll', ScrollTrigger.update)`, GSAP ticker drives `raf`, `lagSmoothing(0)`). **Keep criteria (Sprint 3):** keyboard scrolling, anchors, find-in-page and focus scrolling all work, and INP/long frames are no worse than native. Otherwise remove it.

## ADR-0004 No WebGL
**Context:** Masks, parallax and grading need no 3D. **Decision:** No Three.js/R3F/shaders/canvas. **Consequences:** −150 KB+ JS, lower GPU and battery cost. Revisit only for a specific effect CSS can't do.

## ADR-0005 Tailwind 4 + per-scene CSS
**Decision:** Tokens in `@theme` (single source), utilities for layout and type, and plain CSS files for complex scene compositions (masks, clip-paths). **Consequences:** No runtime CSS, and tokens are shared with GSAP via CSS variables.

## ADR-0006 TypeScript 6.0.3
**Context:** `typescript@7.0.2` is current. The typescript-eslint 8.74 peer range is `>=4.8.4 <6.1.0`. **Decision:** Pin 6.0.3 with strict mode. **Revisit** when typescript-eslint supports 7.

## ADR-0007 Switchable media sets
**Context:** Asset usage rights are unverified (L1). **Decision:** `MEDIA_SET` (renamed from `VITE_MEDIA_SET` in review R2) selects a generated manifest: `official` (local only, gitignored), `original` (licensed/CC0 + our own art), or `placeholder` (CI). **Consequences:** A legal pivot is a config change, and CI never touches copyrighted files.

## ADR-0008 Trailer facade
**Decision:** A poster plus a button. On activation, insert a `youtube-nocookie.com` iframe with `autoplay=1`, `title`, and focus management. **Consequences:** No third-party traffic before consent, no hosted video, and a small CSP surface (`frame-src` only).

## ADR-0009 Single agent
**Decision (owner):** One agent, the main session, using skills. Independence is provided by Opus review gates. **Consequences:** Lower token cost and no context duplication, but weaker independence. That is mitigated by checklist-driven, evidence-based gates.

## ADR-0010 No RAG
See RAG_AND_KNOWLEDGE_STRATEGY.

## ADR-0011 sharp build script
**Decision:** An explicit script with content-hash caching emits the variants and a typed manifest (dimensions, LQIP, alt). **Consequences:** Dev starts fast, nothing is processed on every build, and the dimensions in the manifest give a CLS-free layout.

## ADR-0012 Fonts
**Decision:** Big Shoulders Display Variable (display/UI) and Instrument Serif (editorial/body), self-hosted via Fontsource, latin subset, 2 preloads. **Consequences:** No third-party font requests, and the type has a distinct personality without mimicking Rockstar's proprietary lettering.

## ADR-0013 Hosting on Cloudflare Pages
See DEPLOYMENT_PLAN. GitHub Pages is rejected because it has no header control.

## ADR-0014 Motion system ownership (Sprint 2, S2-4 and S2-5)
**Context:** `useGSAP` cleans up per component, and the nav must mark the active scene even in reduced mode, where no ScrollTriggers exist. **Decision:** `MotionProvider` only decides the mode. Each scene owns its `gsap.matchMedia` through `useSceneTimeline`, with shared conditions. The active scene comes from one IntersectionObserver. **Consequences:** Scenes are isolated and revert themselves, the nav spends no trigger budget, and there is one observer in addition to ScrollTrigger.

## ADR-0015 Pinning with CSS sticky (Sprint 3, S3-1)
**Context:** ScrollTrigger `pin` wraps the element in a spacer and moves it with `position: fixed`, which makes the pinned distance invisible to CSS, the anchor targets and the static layout, and breaks when the scene is taller than the screen. **Decision:** A pinned scene is a wrapper taller than the screen (`100svh + pin`) holding a `position: sticky; top: 0; height: 100svh` stage. One scrubbed ScrollTrigger per scene (`start: top top`, `end: bottom bottom`) drives a timeline whose duration 1 equals the pin. The scene `id` sits on a marker at the composed ("rest") position (`pin × rest`), so `#scene` links, the nav and the sky stops land on the composed state. The sticky rules apply only in full motion and on screens taller than 34rem; elsewhere the scenes are normal-flow static layouts. **Consequences:** No pin spacers, layout is plain CSS and reduced motion needs no special case. Scenes must finish their motion a little before their rest position (the scroll position rounds), and refresh is needed after fonts load. Page load and reload place the visitor with `InitialScroll` (`history.state`, or the hash), because React renders after the browser's fragment scroll and GSAP's own scroll resets cancel the browser's restoration.

## ADR-0016 Trailer facade with a native dialog (Sprint 4, S4-2 and S4-3)
**Context:** AC5 requires no request to YouTube before the visitor asks, and a close that returns focus. **Decision:** A local poster and a play button; a native `<dialog>` opened with `showModal()`. The `youtube-nocookie` iframe (`autoplay=1&rel=0`) is rendered only while the dialog is open and removed when it closes (Escape, the Close button, or a click on the backdrop, which only reaches the dialog because its panel fills it); focus returns to the button. The video is the one verified official YouTube link (`tJbzMqJGH4k`, "An Extended Look"), kept in `src/config/trailer.ts` so a different verified ID is a one-line change. **Consequences:** No focus-trap code, no YouTube thumbnail, CSP needs only `frame-src https://www.youtube-nocookie.com`. The dialog needs `margin: auto` because Tailwind's reset removes the browser's.

## ADR-0017 Off-screen scenes build in their own tasks (Sprint 5, S5-1)
**Context:** React mounts all eight scenes at once and each built its animation in the same synchronous task. Mobile TBT missed the 200 ms target after Sprint 4 (ADR-0002, ADR-0014). **Decision:** `useSceneTimeline` builds a scene at once only if it is on screen (or cannot be proven off screen). Every other scene is built by its own `setTimeout(…, 0)`, in page order; the pending build is dropped when the scene unmounts or motion is reduced. **Consequences:** The startup task is split, with no change to bundle or scroll positions (pins are CSS, ADR-0015). Off-screen triggers appear a few tasks after mount, so code must not expect all of them right after render. A visible scene is still built before paint, so it never shows its end state first. `content-visibility` and lazy-loaded timeline code were not needed for this and remain options.

## ADR-0018 Hosting on Cloudflare Workers static assets (Sprint 7, S7-1; supersedes ADR-0013)
**Context:** The production site holds official artwork and must be private (L1, S7-2). Cloudflare's docs now steer new projects to Workers, and on Pages the default Access policy covers preview deployments only. **Decision:** Upload `dist/` as Workers static assets with `wrangler`, from the owner's machine, with preview URLs off and Cloudflare Access on the production `workers.dev` URL. **Consequences:** `_headers` keeps working unchanged; CI never deploys and never sees official files.

## ADR-0019 A password in the Worker instead of Cloudflare Access (Sprint 7, S7-5)
**Context:** Activating Zero Trust asked the owner for a payment card. **Decision:** `worker/index.ts` runs before every static file (`run_worker_first`) and asks for HTTP Basic authentication; the password is a Worker secret of at least 16 characters, typed by the owner. With no secret or a short one, nobody gets in. The deploy script still refuses artwork unless the live address answers 401, and checks again after the upload. **Consequences:** No card and no third party in the login. One shared password, no lock-out after failed attempts (hence the length), and changing it means `wrangler secret put` again. `_headers` still applies to the files (checked with `wrangler dev`). Every request counts against the free Workers daily limit.

## ADR-0020 An original synthesised loop behind a Sound button (S8-1)
**Context:** The owner asked for the game's theme music as background sound. Those tracks are licensed songs of other artists and fall under the rule "never host trailer video or music" (asset register), which L1 (private use of official art) does not lift. The owner chose an original loop instead. **Decision:** `src/audio/score.ts` is an 8-bar, 90 BPM loop in A minor written for this project; `src/audio/engine.ts` plays it with the Web Audio API, with no audio file and no third party. A "Sound" button in the bar turns it on; it is off on every visit and nothing is remembered. The audio context is created and resumed inside the click (Safari), the engine chunk is fetched on that first click, and the sound fades out while the trailer dialog is open or the tab is hidden. **Consequences:** CSP is unchanged (`media-src 'none'` does not cover Web Audio). Initial JS is unchanged apart from the button and hook; the engine is a 1.4 KB gzip chunk. The sound is simple and synthetic, not a produced track; a licensed file from the owner would replace it (the engine would then need `media-src`). The rule against hosting the game's music stands.
