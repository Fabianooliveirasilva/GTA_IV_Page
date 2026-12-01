# Decision Log

Format: date · id · decision · status. ADR bodies are in [ADRS.md](ADRS.md).

| Date | ID | Decision | Status |
|------|----|----------|--------|
| 2026-11-30 | ADR-0001 | Static SPA: React 19 + Vite 8, no SSR framework | Accepted |
| 2026-11-30 | ADR-0002 | GSAP 3.15 + ScrollTrigger + SplitText via `useGSAP`; one timeline per scene; `gsap.matchMedia` branches | Accepted |
| 2026-11-30 | ADR-0003 | Lenis: desktop-only, flag-gated, kept only if the Sprint 3 A/B passes | Accepted |
| 2026-11-30 | ADR-0004 | No WebGL/Three.js/canvas | Accepted |
| 2026-11-30 | ADR-0005 | Tailwind 4 for tokens/layout + per-scene plain CSS | Accepted |
| 2026-11-30 | ADR-0006 | Pin TypeScript 6.0.3 (TS 7 unsupported by typescript-eslint) | Accepted |
| 2026-11-30 | ADR-0007 | Switchable media sets (official/original/placeholder); official files never in git or CI | Accepted |
| 2026-11-30 | ADR-0008 | Trailer via youtube-nocookie facade, loaded on click | Accepted |
| 2026-11-30 | ADR-0009 | Single agent + Opus review gates | Accepted (owner request) |
| 2026-11-30 | ADR-0010 | No RAG; CLAUDE.md + docs knowledge base | Accepted |
| 2026-11-30 | ADR-0011 | sharp build script for images (not vite-imagetools) | Accepted |
| 2026-11-30 | ADR-0012 | Two self-hosted OFL fonts: Big Shoulders Display + Instrument Serif | Accepted |
| 2026-11-30 | ADR-0013 | Cloudflare Pages hosting (headers via `_headers`) | Accepted |

## Owner decisions (approved 2026-11-30)
| ID | Decision |
|----|----------|
| L1 | Official Rockstar artwork: local/private use only. Public use only after the owner reads Rockstar's copyright policy or gets permission; otherwise ship the `original` set. Never commercial. |
| L2 | Personal, non-commercial portfolio project. |
| L3 | Hosting: Cloudflare Pages. |
| L4 | ~~Repository private while L1 is open.~~ Superseded by R3: public. |
| L5 | Install the official `greensock/gsap-skills` plugin and authorize Context7 (owner runs these interactively). |

## Change history
- 2026-11-30: Phase 1 package created (Opus).
- 2026-11-30: Owner approved the plan and L1–L5. Phase 2 authorized (Sonnet).

## Sprint 1 (2026-11-30)
| ID | Decision / deviation | Reason |
|----|----------------------|--------|
| S1-1 | `no-restricted-syntax` replaces eslint-plugin-react | Plugin peer range stops at ESLint 9 |
| S1-2 | Dependencies installed per sprint of first use | Smaller audit surface |
| S1-3 | One generated manifest (gitignored) built for the active set; Vite plugin prunes other sets from `dist/` | `public/` is copied wholesale, which would have shipped local official files |
| S1-4 | Content-hashed media file names, temp-file + rename writes | Safe with `immutable` caching and interrupted runs |
| S1-5 | Token names follow Tailwind namespaces (`--color-*`, `--text-*`); `dusk` added to the colour table | Tailwind 4 `@theme` requirement |
| S1-6 | Review gate added to the Sprint 1 roadmap row | Roadmap disagreed with AGENTS_PLAN (gates at 1, 3, 5, 7) |

### Evidence (local, Node 26.13.1)
- `npm run check` passed: format, lint (0 warnings), typecheck, 47/47 tests in 8 files, coverage 99.09% lines, build.
- Lint rule verified with a canary file (error, exit 1). `--stdin` linting did not report it, so use real files for this check.
- A canary file in `public/media/official/` was absent from a placeholder build.
- Headless Chromium on `vite preview`: 8 sections, 1 rendered `h1`, no console errors matched, HTML/JS/CSS/favicon 200; desktop and mobile screenshots reviewed.
- **Not yet verified:** CI on GitHub (nothing committed or pushed).

## Sprint 1 review gate (Opus, 2026-11-30)
Verdict: **pass with conditions**. R1 and R2 must be fixed, the decision on R3 made, and CI green on GitHub before Sprint 2 starts.

| ID | Severity | Finding | Evidence | Action |
|----|----------|---------|----------|--------|
| R1 | Important | The pipeline ignores EXIF orientation: portrait photos come out sideways, and crop/focal maths runs on unrotated pixels. Affects the `original` set (photos). | A 400×200 JPEG with orientation 6 (displays as 200×400) produced a 100×50 output with no orientation tag | Auto-orient before metadata and extract (`autoOrient()`), and add a pipeline test with an orientation-6 source |
| R2 | Important | `VITE_MEDIA_SET` in a `.env*` file is silently ignored: the media script and prune plugin read only `process.env`, so the build falls back to `placeholder`. This contradicts "never a silent fallback". | Code: `optimize-images.mjs:16`, `vite-plugin.ts:8` | Rename to `MEDIA_SET` (shell/CI env only, not exposed to the client) and fail if a `.env*` file defines it; document it in CLAUDE.md |
| R3 | Decision | The GitHub repo `GTA_IV_Page` is **public** (L4 says private) and its name says IV, not VI. | `gh api` → `visibility: public`, empty | Owner decides: make it private / rename, or accept public (no assets are ever committed; the CI guard enforces it) |
| R4 | Nit | Each variant decodes the full source again (18 decodes per image). Placeholders take ~60 s; 4K artwork will be slower and RAM-heavy on this machine. | Timing log | Decode and orient once per source, then `clone()` per output |
| R5 | Nit | `VariantInput.key` is unused; `placeholderPreview` produces the LQIP for every set (misnamed). | Code | Remove / rename to `lqipFor` |
| R6 | Nit | CI regenerates placeholders on every run (~60 s). | Workflow | Cache `public/media/placeholder` keyed on `hashFiles('scripts/**')` |

Confirmed sound: the console capture used in the smoke test catches `console.error` (canary verified); `cropRect` rounding cannot exceed the image bounds; Actions are pinned by SHA with read-only permissions; the build contains no official media (canary verified); `overflow-x: clip` (not `hidden`) on `body` keeps ScrollTrigger pinning safe.
Not yet verified: CI on GitHub.

### Resolution (2026-11-30)
- **R1 fixed:** images are auto-oriented before cropping, encoding and preview; orientation is part of the cache hash. Test with an orientation-6 source failed before the fix and passes after.
- **R2 fixed:** `MEDIA_SET` from `--set` or shell/CI only; `.env*` definitions and the old `VITE_MEDIA_SET` name are hard errors (unit tests, plus real CLI and `vite build` checks).
- **R3 decided by owner:** repository stays **public** (supersedes L4). Official media stays untracked (`.gitignore` + CI guard); L1 still applies to any deployment.
- R4–R6 open (nits).

## Phase 1 review gate (Opus, 2026-11-30) — findings
1. **Fixed:** the desktop pinned distance (3×150vh + vehicles track ≈ 650vh) exceeded the 450vh budget. Pins are now 120vh and the vehicles track is 5×60vw (≈200vh), for ~560vh. The budget is set to ≤ 600vh D in all three docs.
2. **Fixed:** `content-visibility: auto` on scene 05 (scroll-scrubbed) could shift the trigger positions of later scenes. It is now limited to 07–08 with an exact intrinsic size, plus an E2E check.
3. **Accepted risk:** visual regression runs on the placeholder set, so it detects layout and motion regressions, not artwork-crop issues. Real-art crops are checked manually in the QA checklist.
4. **Accepted risk:** the independent review is the same agent on a different model (owner's single-agent rule). It is mitigated by checklist- and evidence-driven gates.
5. **Open (L1):** Rockstar's copyright policy could not be read (timeouts). The public use of official art stays blocked until the owner reads it.
6. **Open:** Lighthouse mobile ≥ 90 with a 135 KB initial JS budget is realistic but unproven. It is re-baselined after the Sprint 1 build, and Lenis can be lazily imported on desktop to save ~5 KB if needed.
