# Project Overview

## What we are building
A single-page, scroll-driven cinematic experience about Grand Theft Auto VI (released 2026-11-19). Eight full-screen scenes follow one narrative arc — **a single day in Leonida, from afternoon sun to neon night** — and the user's scroll is the playhead.

It is an **unofficial fan project**. It is not affiliated with Rockstar Games or Take-Two Interactive (see [ASSET_LICENSE_AND_ATTRIBUTION](../assets/ASSET_LICENSE_AND_ATTRIBUTION.md)).

## What makes it distinctive
1. **Type as a window.** The signature device: huge display letterforms act as masks the artwork plays through. "VI" opens the experience; the word "LEONIDA" works like a vintage large-letter postcard, with each letter holding a different location. One idea, used twice — the rest of the page stays quiet.
2. **Scroll-driven time of day.** The page background and grading move along a day→sunset→night timeline tied to scroll progress, so the transition into nightlife is earned, not cut.
3. **Editorial, not SaaS.** Asymmetric full-bleed compositions, no card grids, no feature lists.

## Audience and primary job
- Audience: GTA fans and portfolio reviewers (creative-dev hiring/clients), desktop first, mobile fully supported.
- Primary job: make the visitor feel the world in ~90 seconds of scrolling, then hand them to official Rockstar channels.

## Scope
In: 8 scenes, trailer facade, reduced-motion mode, responsive art direction, tests, CI, static deploy.
Out: backend, CMS, accounts, analytics/trackers, e-commerce, 3D/WebGL, localization (English only in v1).

## Constraints discovered in Sprint 0
- Workstation: Linux Mint 21.3, 8 cores, **5.5 GB RAM (~0.7 GB free during inspection)** → tests run with 1 worker locally; the full browser matrix runs in CI.
- Node 26.13.1, npm 11.20, pnpm 9.15.9, git 2.56, gh 2.4 (authenticated). Playwright browsers already cached.
- Official asset usage terms **could not be verified** (Rockstar policy page timed out) → asset usage is a pending decision (L1).

## Team model
One agent (the main Claude Code session) using skills on demand. Opus for planning and review gates, Sonnet for implementation. See [AGENTS_PLAN](../tooling/AGENTS_PLAN.md).
