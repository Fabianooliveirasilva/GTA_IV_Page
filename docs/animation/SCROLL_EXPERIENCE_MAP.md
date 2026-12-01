# Scroll Experience Map (authoritative for scene timings)

Notation: `start/end` are ScrollTrigger positions. `+=Nvh` is the pin length. D = desktop, M = mobile.

| # | Scene (time) | Purpose | Trigger / pin | Primary motion | Secondary | Exit transition |
|---|--------------|---------|---------------|----------------|-----------|-----------------|
| 01 | Hero (16:00) | Instant impact, set the motif | Intro: time-based 1.6 s. Shares the pin with 02. | Intro: light leak sweeps (opacity/x), "VI" mask settles from scale 1.08→1, title lines rise (SplitText lines). | Scroll cue pulses (CSS, stops after first scroll). | → 02 by mask expansion |
| 02 | Descent into Vice City (17:30) | Arrival; reveal the city | `start: top top`, pin `+=120vh` D / `+=100vh` M, `scrub: .6` | "VI" mask scales 1→~14 until letterforms exit the frame; artwork scale 1.15→1 (counter-zoom = depth). | Skyline layer y −8%; two editorial lines enter at 55% and 75% progress; backdrop ramps ocean→orange. | Scrim darkens to sunset; the section unpins into 03 |
| 03 | Jason & Lucia (18:45) | Introduce the protagonists | pin `+=120vh` D; M: no pin, two stacked reveals | Two portraits clip-path in from opposite sides (`inset(0 100% 0 0)`→`inset(0)` and mirror), then overlap with a 6% offset. | Names (Instrument Serif italic, huge) move at 0.7× scroll speed; 2-line bios fade in. | Portraits scale 0.96 and dim as Leonida letters enter |
| 04 | Welcome to Leonida (19:15) | Scale and diversity of the world | pin `+=120vh` D / `+=100vh` M | LEONIDA large letters, each masking a region image; letters spread on x (D) / stack (M) and each image pans inside its letter. | Region names appear under letters (SplitText words); backdrop dusk purple. | Letters fade, the last image (Vice City) stays and darkens to night |
| 05 | The City Never Sleeps (23:00) | Night, neon, heat | No pin; `start: top bottom, end: bottom top, scrub` | 3 image layers parallax at 0.85× / 1× / 1.15× with a neon glow overlay (opacity only). | Headline line reveal at 30% visibility. | Hard cut is avoided: the last layer bleeds into 06 |
| 06 | Vehicles & Lifestyle (00:30) | Machines and leisure, editorial | D: horizontal pin; 5 frames × 60vw, track x 0→−(trackWidth − 100vw) ≈ −200vw, pin length ≈ 200vh; M: vertical stack | Horizontal track of 5 large frames (car, car, boat, bike, style). | One caption per frame fades in by `containerAnimation`, max 5 triggers. | Track ends on black, which becomes the trailer bg |
| 07 | Trailer (01:00) | Watch the trailer | `toggleActions` reveal only | Poster scales 0.94→1 on enter (reverse on leave). | Play button pulse on focus/hover only. | — |
| 08 | Finale (05:50) | Conclusion, hand-off | No pin; reveal at 40% visibility | Final artwork clip-path opens from a horizontal slit (letterbox → full), like a film's last shot. | Closing line, links, disclaimer, back-to-top. | — |

Backdrop: 1 ScrollTrigger spanning `#main`, scrubbing a timeline of the time-of-day colour stops (tokens in DESIGN_SYSTEM).

## Trigger budget count (desktop, worst case)
02 pin 1 · 03 pin 1 · 04 pin 1 · 05 parallax 1 + headline 1 · 06 pin 1 + captions ≤ 5 · 07 1 · 08 1 · backdrop 1 · nav active-state 8 (`onToggle` only) = **22**. Budget ≤ 20 → **mitigation:** the nav reads the active scene from the existing scene triggers' `onToggle` callbacks instead of creating its own (−8), giving **14**.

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
