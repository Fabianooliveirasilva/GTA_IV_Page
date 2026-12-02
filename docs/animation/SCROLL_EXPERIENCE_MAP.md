# Scroll Experience Map (authoritative for scene timings)

Notation: `start/end` are ScrollTrigger positions. `+=Nvh` is the pin length. D = desktop, M = mobile.

| # | Scene (time) | Purpose | Trigger / pin | Primary motion | Secondary | Exit transition |
|---|--------------|---------|---------------|----------------|-----------|-----------------|
| 01 | Hero (16:00) | Instant impact, set the motif | Intro: time-based 1.6 s. Shares the pin with 02. | Intro: light leak sweeps (opacity/x), "VI" mask settles from scale 1.08→1, title lines rise (two wrapper elements). | Scroll cue nudges three times (CSS), then rests. | → 02 by mask expansion |
| 02 | Descent into Vice City (17:30) | Arrival; reveal the city | CSS `sticky` stage in a wrapper `+120svh` D / `+100svh` M (shared with 01), one scrubbed trigger, `scrub: .6` D / `true` M (ADR-0015) | "VI" mask scales 1→ whatever covers the screen (computed from the measured "I" stroke, about 27 D / 13 M; S3-2) until letterforms exit the frame; artwork scale 1.15→1 (counter-zoom = depth). | Skyline layer y −8%; two editorial lines enter at 55% and 75% progress; backdrop ramps ocean→orange. | Scrim darkens to sunset; the section unpins into 03 |
| 03 | Jason & Lucia (18:45) | Introduce the protagonists | Sticky stage `+120svh` D; M: no pin, two stacked reveals (one scrubbed clip per figure) | Two portraits clip-path in from opposite sides (`inset(0 100% 0 0)`→`inset(0)` and mirror), then overlap with a 6% offset. | Names (Instrument Serif italic, huge) drift up into place over the pin (S3-7); one-line bios fade in (S3-8). | Portraits scale 0.96 and dim as Leonida letters enter |
| 04 | Welcome to Leonida (19:15) | Scale and diversity of the world | Sticky stage `+120svh` D / `+100svh` M | LEONIDA: seven letters (L, E, O, N, I, D, A), each masking a region image; letters open out from the middle of their row (D: one row; M: LEO / NIDA) and each image pans inside its letter. Regions: L Keys, E Grassrivers, O Port Gellhorn, N Ambrosia, I Mount Kalaga, D+A Vice City (S3-3). | Six region names arrive one by one under the letters (whole elements, no SplitText; S3-4); stage solid dusk purple. | Letters fade, the last image (Vice City) stays and darkens to night |
| 05 | The City Never Sleeps (23:00) | Night, neon, heat | No pin; one scrubbed trigger `start: top bottom, end: bottom top` | 3 image layers parallax at 0.85× / 1× / 1.15× (aligned at the middle of the pass; layers 2–3 blend with `screen`) with a neon glow overlay (opacity only). | Headline rises between 25% and 40% of the pass (done before the nav's landing position, S4). | Hard cut is avoided: the last layer bleeds into 06 |
| 06 | Vehicles & Lifestyle (00:30) | Machines and leisure, editorial | D: sticky stage `+200svh`, one scrubbed trigger (S4-1, ADR-0015); 5 frames of `min(60vw, (100svh − 14rem) × 1.5)`, track x 0→−(trackWidth − 100vw); M and static: vertical stack, no motion (S4-4) | Horizontal track of 5 large frames (car, car, boat, bike, style). | One caption per frame fades in at its frame's position inside the same timeline (no `containerAnimation`). | Track ends on black, which becomes the trailer bg |
| 07 | Trailer (01:00) | Watch the trailer | `toggleActions` reveal only | Poster (a local still, no YouTube thumbnail) scales 0.94→1 on enter (reverse on leave). The button opens a native `<dialog>`; the `youtube-nocookie` iframe exists only while it is open (ADR-0016). | Play button pulse on focus/hover only. | — |
| 08 | Finale (05:50) | Conclusion, hand-off | No pin; reveal at 40% visibility | Final artwork clip-path opens from a horizontal slit (letterbox → full), like a film's last shot. | Closing line and "Back to the start"; the official links and the disclaimer are in the footer right below. | — |

Backdrop: 1 ScrollTrigger spanning the page, computing the colour between the time-of-day stops (tokens in DESIGN_SYSTEM).

## Trigger budget count (desktop, worst case)
backdrop 1 · 02 1 · 03 1 (desktop) / 2 (mobile) · 04 1 · 05 1 · 06 1 (desktop only) · 07 1 · 08 1 = **8** on desktop and on mobile, 4 on screens under 34rem tall, 0 in reduced motion (budget ≤ 20; measured, tests/integration/triggers.test.tsx). The nav uses one IntersectionObserver for the active scene, so it costs no triggers and works in reduced mode.

## Wireframes (desktop)
```
01 HERO                                   04 LEONIDA (pinned)
┌──────────────────────────────────┐      ┌──────────────────────────────────┐
│ VI-wordmark   16:00 17:30 … ☰   │      │                                  │
│        ██╗   ██╗██╗             │      │  L  E  O  N  I  D  A             │
│        ╚██╗ ██╔╝██║ ← artwork   │      │ [img][img][img][img][img][img]   │
│         ╚████╔╝ ██║   inside     │      │  Keys Grassrivers Port Gellhorn… │
│ Grand Theft Auto VI              │      │                                  │
│ One day in Leonida.        ↓     │      └──────────────────────────────────┘
└──────────────────────────────────┘
03 JASON & LUCIA (pinned)                 06 VEHICLES (horizontal pin, D only)
┌──────────────────────────────────┐      ┌──────────────────────────────────┐
│ ┌──────────┐      ┌──────────┐   │      │ ┌────────────┐┌────────────┐┌── │
│ │  Jason   │◀────▶│  Lucia   │   │      │ │ '95 Cheetah ││  Squalo    ││   │
│ │ portrait │overlap portrait │   │      │ └────────────┘└────────────┘└── │
│ └──────────┘      └──────────┘   │      │  caption        caption   → x   │
│ Jason Duval        Lucia Caminos │      └──────────────────────────────────┘
└──────────────────────────────────┘
```
Mobile: the VI mask is shorter (scale to ~8). Protagonists stack (Jason, then Lucia) with clip reveals. The LEONIDA letters stack in two rows (LEO / NIDA). Vehicles form a vertical stack.

## Content per scene (copy drafts, final in Sprint 4)
- 01: "Grand Theft Auto VI" (h1) · "One day in Leonida." · scroll cue "Scroll to begin".
- 02: "Vice City, USA." · "Sun on glass, money in motion."
- 03: "Jason Duval" · "Lucia Caminos" · one factual line each from official character descriptions (verified, quoted ≤ 1 sentence or paraphrased).
- 04: "Welcome to Leonida" + six region names.
- 05: "The city never sleeps."
- 06: one caption per vehicle, named as in official media titles.
- 07: "Watch the trailer" · button "Play trailer".
- 08: "See you in Leonida." · "Back to the start" · official links · disclaimer.
