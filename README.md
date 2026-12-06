# Vice City: The Experience

An unofficial, fan-made cinematic scroll page about GTA VI, built as a personal portfolio piece.

**Not affiliated with, endorsed or sponsored by Rockstar Games or Take-Two Interactive.** Grand Theft Auto and GTA VI are trademarks of their owners.

## What it is

One page with eight scenes (hero, descent, protagonists, Leonida, nightlife, vehicles, trailer, finale), driven by scroll with GSAP. Scrolling back reverses every scene.

- Full and reduced motion: the operating system setting or the in-page "Reduce effects" button turns the animation off and keeps all the content.
- Keyboard navigation, skip link and automated accessibility checks.
- Size and Lighthouse budgets enforced in CI.
- No third-party scripts, trackers or cookies. The trailer loads from YouTube only after a click.

## Artwork

This repository contains **no official artwork**. The pictures in it, in CI and in test screenshots are generated gradients. Official images are only used by the owner on a private, password-protected copy, and are never committed. See [asset licence and attribution](docs/assets/ASSET_LICENSE_AND_ATTRIBUTION.md).

## Running it

Requires Node 22.19 or newer.

```bash
npm ci
npm run dev
```

The first run generates the placeholder images and takes about a minute on a modest machine.

| Command                | What it does                                                                     |
| ---------------------- | -------------------------------------------------------------------------------- |
| `npm run check`        | Repository legal check, format, lint, typecheck, unit tests with coverage, build |
| `npm run test:e2e`     | Playwright, Chromium desktop and Pixel 7                                         |
| `npm run test:e2e:all` | Adds Firefox, WebKit and iPhone 14                                               |
| `npm run budgets`      | Size budgets, after a build                                                      |
| `npm run lhci`         | Lighthouse CI, after a build                                                     |

Playwright browsers are installed with `npx playwright install`.

## Built with

React, TypeScript, Vite, Tailwind CSS, GSAP (ScrollTrigger), and optionally Lenis. Hosted on Cloudflare Workers static assets.

## Documentation

- [Architecture](docs/architecture/ARCHITECTURE.md)
- [Design system](docs/design/DESIGN_SYSTEM.md)
- [Scroll experience map](docs/animation/SCROLL_EXPERIENCE_MAP.md)
- [Performance budgets and measurements](docs/performance/PERFORMANCE_PLAN.md)
- [Security review](docs/security/SECURITY_REVIEW.md)
- [Acceptance criteria](docs/testing/ACCEPTANCE_CRITERIA.md)
- [Decision log](docs/decisions/DECISION_LOG.md)
