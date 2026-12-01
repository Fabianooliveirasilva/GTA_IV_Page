# Design System (tokens are authoritative here)

## Color
| Token | Hex | Role | Contrast notes (measured) |
|-------|-----|------|----------------|
| `--color-midnight` | `#0B1433` | Primary background (night), text on light/accents | Sand on it 16.26:1 |
| `--color-asphalt` | `#1C1A29` | Secondary dark surface (trailer, footer) | Sand on it 15.37:1 |
| `--color-sand` | `#FBF1EC` | Primary text, day background | — |
| `--color-sunset` | `#FF7A93` | Secondary: headlines at sunset, highlights | 7.28:1 on midnight |
| `--color-orange` | `#FF9A4D` | Secondary: day/sunset ramp, light leaks | 8.59:1 on midnight |
| `--color-magenta` | `#F0389A` | **Accent, interactive only** (focus ring, play button, hovers) | 4.94:1 on midnight; button text = midnight (4.94:1). Sand on magenta 3.29: **not allowed** for text |
| `--color-ocean` | `#1E9FC2` | Scene-scoped: Leonida day | 5.85:1 on midnight |
| `--color-purple` | `#7B4BF0` | Scene-scoped: nightlife glow, **decorative / ≥ 24 px text only** | 3.53:1 on midnight |
| `--color-dusk` | `#5A2E6E` | Time-of-day ramp stop (19:15), decorative backgrounds | Sand on it 9.21:1 (measured in Sprint 2) |

Time-of-day ramp (scroll-driven page background, interpolated by GSAP on one element):
`16:00 #1E9FC2 → 17:30 #FF9A4D → 18:45 #FF7A93 → 19:15 #5A2E6E → 23:00 #0B1433 → 05:50 #FF9A4D (thin dawn band in finale only)`

Text on the ramp: the brand ink (midnight or sand) that reads best. In the narrow mid-tone band where neither reaches 4.5:1 (the 18:45 → 19:15 blend), text uses pure black or white (`animation/sky.ts`).

Scrims: `linear-gradient(to top, rgb(11 20 51 / .85), transparent 60%)`. Every text-over-image block must pass 4.5:1 against the darkest scrim stop, checked by axe and manually.

## Typography (2 families, self-hosted, latin subset)
| Role | Family | Settings |
|------|--------|----------|
| Display, masks, UI, nav | **Big Shoulders Display** (variable 100–900, OFL) | Headlines 800–900, uppercase allowed for display ≥ 48 px only, tracking −0.01em |
| Editorial, names, body | **Instrument Serif** (Regular + Italic, OFL) | Body 1.125rem/1.6, measure ≤ 68ch; character names in italic |

Scale (fluid with `clamp`, modular ratio ~1.333):
`--text-body: clamp(1.0625rem, .98rem + .3vw, 1.25rem)`
`--text-lead: clamp(1.375rem, 1.2rem + .8vw, 1.875rem)`
`--text-h2: clamp(2.5rem, 1.6rem + 4vw, 6rem)`
`--text-h1: clamp(4rem, 2rem + 10vw, 14rem)`
`--text-mask: clamp(18rem, 10rem + 40vw, 60rem)` (VI mask)

The hero `h1` uses `--text-h2`, so the title fits beside the VI window.

Rules: no small all-caps labels; no single-word accent colouring inside headlines; UI labels in sentence case.

## Space & layout
- 8 px base unit through the Tailwind spacing scale (even steps: `2` = .5rem); `--section-pad: clamp(4rem, 10vh, 9rem)`.
- Grid: 12 columns, `--gutter: clamp(1rem, 2vw, 2rem)`, max content width 1440 px; imagery always full-bleed.
- Breakpoints: `sm 480`, `md 768`, `lg 1024`, `xl 1440`, `2xl 1920`.
- Radius: `0` everywhere except the circular play button (50%).

## Motion tokens
| Token | Value | Use |
|-------|-------|-----|
| `--ease-cine` | `power3.inOut` | scrubbed scene transitions |
| `--ease-out` | `expo.out` | intro, one-off reveals |
| `--dur-intro` | 1.6 s total | hero only |
| `--dur-ui` | 180 ms | hover/focus |
| scrub | `0.6` (desktop), `true` (touch) | ScrollTrigger smoothing |

## Interactive states
Focus: 3 px `--color-magenta` outline, 3 px offset, always visible on `:focus-visible`. Hover: underline offset shift or colour change only. Targets ≥ 44×44 px.

## Iconography
Inline SVG icons drawn in-house (play, pause, close, arrow-up, arrow-down, external). No icon library.
