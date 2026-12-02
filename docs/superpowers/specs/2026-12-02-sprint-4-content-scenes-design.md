# Sprint 4 — Content scenes 05–08: design

Status: **approved by the owner 2026-12-02** (finale links and the short-screen count amended while planning). Next step after approval: the implementation plan.

## Intent
Finish the page: scenes 05 (The city never sleeps), 06 (Vehicles and lifestyle), 07 (Trailer) and 08 (Finale), so all eight scenes of "one day in Leonida" exist, in full motion and as complete static layouts. It is a fan project for the owner's portfolio; the work must look finished and stay inside the legal and performance rules in CLAUDE.md.

## Goals
- Scenes 05–08 per `docs/animation/SCROLL_EXPERIENCE_MAP.md`, replacing the `SceneShell` placeholders.
- The trailer is a **facade**: nothing is requested from YouTube until the visitor activates it (AC5), no YouTube thumbnail is used.
- Every scene is a complete static layout in reduced motion (0 ScrollTriggers) and on screens shorter than 34rem.
- Triggers: desktop 8, mobile 8 (limit 20). Pinned distance: desktop 360 + 200 = 560svh (limit 600), mobile 200svh (limit 200). Initial JS stays ≤ 135 KB gzip (today 127.58).

## Non-goals and anti-goals
- No hosted video or music; no third-party script besides the click-activated YouTube iframe; no official artwork committed (placeholder media set only).
- Anti-goal: the page loading anything from YouTube, or a trailer dialog that traps focus or loses the visitor's place, even if it "plays".
- Not in this sprint: art-directed crops, Lighthouse CI, CSP headers (Sprints 5–6), real artwork and verified vehicle names (task A2).

## Approaches considered
**Vehicles horizontal track (desktop).**
- **Chosen (owner, 1A):** a `sticky` stage (ADR-0015) with one scrubbed trigger; the track slides in x; captions enter at positions inside the same timeline. 1 trigger.
- Rejected: ScrollTrigger `pin` + `containerAnimation` per the original spec: up to 6 triggers and the spacer problems ADR-0015 removed.

**Trailer player.**
- **Chosen (owner, 2A):** a native `<dialog>` opened by a button; the `youtube-nocookie` iframe is created on open and removed on close; Escape closes; focus returns to the button.
- Rejected: swapping the poster for the player in place: focus and scroll position less predictable.

## Design
**Shared:** each scene is a component in `src/sections/<scene>/` with its CSS and a module-level timeline builder, via `useSceneTimeline` (`canPin` and `isDesktop` as in Sprint 3). Hidden start states are set by GSAP only. `App` renders them in place of the four `SceneShell` placeholders; scene ids, headings and nav labels stay as in `scenes.ts`.

**05 Nightlife** (no pin, `SceneShell` sky for static). Three full-width layers (`night.l1–l3`) parallaxing at 0.85× / 1× / 1.15× over the scene's scroll (`top bottom` → `bottom top`, scrub), plus a neon glow overlay animated in opacity only; the headline "The city never sleeps." rises when 30 % visible. 1 trigger. Static: layers stacked, no offsets, glow at a fixed opacity.

**06 Vehicles** (pin 200svh desktop; no pin on mobile). Desktop: 5 frames of 60vw (`veh.*`), track `x` from 0 to −(track width − 100vw) over the pin, one caption per frame fading in at its frame's position. Mobile and static: a vertical stack, caption under each image. Captions use the manifest names for now: they are placeholder names and must be checked against the official media titles when the real set arrives (A2). The track ends on asphalt `#1c1a29`, which is the trailer scene's colour. 1 trigger (desktop), 0 (mobile).

**07 Trailer** (no pin). A poster (`trailer.poster`) with a play button (magenta, midnight label), heading "Watch the trailer", and a note under it: *Playing loads YouTube.* The poster scales 0.94 → 1 on enter (reverse on leave, `toggleActions`). Button opens the dialog; the iframe src is `https://www.youtube-nocookie.com/embed/tJbzMqJGH4k?autoplay=1&rel=0` with `allow` and `allowfullscreen`, created on open; close button, Escape and backdrop click close it; focus returns to the button. Video config in `src/config/trailer.ts`: `{ id: 'tJbzMqJGH4k', title: 'Grand Theft Auto VI: An Extended Look' }`. The button reads "Play trailer", its accessible name includes the title. 1 trigger.

**08 Finale** (no pin). The final artwork (`finale.art`, with its mobile crop) opens from a horizontal slit to full height (clip-path) at 40 % visibility; below it "See you in Leonida." and a "Back to the start" link to `#hero`. The official links and the disclaimer already live in `SiteFooter`, directly below the finale, and stay there (no duplicate links). 1 trigger.

**Verified trailer ID (A3, 2026-12-02):** `tJbzMqJGH4k`, "Grand Theft Auto VI: An Extended Look", channel Rockstar Games; found as the only YouTube link on rockstargames.com/VI and confirmed through YouTube's oEmbed (author, embed page HTTP 200). Trailer 1, Trailer 2 and the Launch Trailer are served by Rockstar's own player, so no official YouTube ID was found; none is used. The duration (about 27 min) comes from third-party pages and is **not** shown in the UI.

## Tests (evidence for the acceptance criteria)
- Integration: each scene's content in reduced motion; trigger counts (desktop 8, mobile 8, reduced 0, short screens 4: the sky, nightlife, trailer, finale); trailer facade (no iframe before click, iframe src and `allow` on open, removed on close, focus returns).
- E2E: network log with no request to youtube before the click (AC5); open by click, Enter and Space; Escape closes; vehicles track reaches both ends and every caption is readable at its position; round trip restores every animated element; layout at 360×740, 1440×900 and short screens; links (new tab, `rel`), "Back to the start"; axe at each scene in both motion modes (AC10); visual baselines for 05–08.
- Existing journey, layout and trigger tests are extended to cover the eight scenes.

## Decisions I made (owner can correct)
1. Mobile vehicles has no motion (a stack), so mobile uses 8 triggers, not 9.
2. The dialog is `showModal()` on a native `<dialog>` with its own close button; no focus-trap library.
3. No video duration in the UI until the owner or a verified source gives one.
4. Vehicle captions are placeholders by design.

## Left to the builder
File and class names, exact easings and positions, CSS details, the neon glow's gradient, copy of the note and button labels beyond what is quoted, test helper structure.
