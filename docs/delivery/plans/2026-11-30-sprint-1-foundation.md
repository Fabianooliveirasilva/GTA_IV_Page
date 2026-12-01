# Sprint 1 — Foundation: implementation plan

**Goal:** a tested, lint-clean empty shell with 8 semantic sections, design tokens, fonts and a working image pipeline.
**Spec:** `docs/` (ARCHITECTURE, DESIGN_SYSTEM, IMAGE_OPTIMIZATION_PLAN, SCROLL_EXPERIENCE_MAP, IMPLEMENTATION_ROADMAP, TEST_STRATEGY).
**Execution:** single agent, inline (ADR-0009). No commits or remote repo until the owner says so.

## Global constraints
- Exact versions (`save-exact`), TypeScript 6.0.3 strict, Node 26.
- Packages are installed in the sprint that first uses them (gsap S2, Playwright/axe S2, lenis S3, lhci S5).
- `MEDIA_SET` = `official | original | placeholder`, default `placeholder`.
- Nothing official is ever tracked by git or shipped in a build of another set.
- Media file names are content-hashed (served `immutable`).

## Review focus
1. Typo in `MEDIA_SET` → hard error, never a silent fallback.
2. Official files present locally while building another set → absent from `dist/`.
3. Missing source images → error naming every missing key.
4. Source smaller than a target width → no upscaling, at least one variant.
5. Output file deleted after a run → regenerated on the next run.

## Tasks (TDD: test first, watch it fail, implement, watch it pass)
- [x] **T1 Toolchain** — `package.json`, `.npmrc`, `.nvmrc`, `.gitignore`, tsconfigs, `vite.config.ts` (incl. Vitest), `eslint.config.js` (bans `dangerouslySetInnerHTML` via `no-restricted-syntax`), Prettier. Verify: install, `npm audit --audit-level=high`.
- [x] **T2 Utils** — `src/utils/math.ts`: `clamp(v,min,max)`, `mapRange(v,inMin,inMax,outMin,outMax)` (clamped; zero-width input → outMin). `src/utils/color.ts`: `lerpColor(from,to,t): string` (#rrggbb; invalid hex throws). Tests: `tests/unit/utils.test.ts`.
- [x] **T3 Config** — `src/config/{scenes,features,links}.ts`. `SCENES`: 8 ordered `{id,time,navLabel,heading}`; ids hero…finale; times 16:00, 17:30, 18:45, 19:15, 23:00, 00:30, 01:00, 05:50. Tests: `tests/unit/config.test.ts`.
- [x] **T4 Media pipeline** — `src/config/media.types.ts` (`MEDIA_KEYS`, `MediaEntry {alt,w,h,lqip,sources:{avif,webp,jpg},mobile?}`), `scripts/media.config.ts`, `scripts/media/lib.ts` (`resolveMediaSet`, `pickWidths`, `findMissingSources`, `foreignMediaDirs`), `scripts/make-placeholders.mjs`, `scripts/optimize-images.mjs`, Vite prune plugin. Tests: `tests/unit/media-lib.test.ts`, `tests/unit/media-pipeline.test.ts` (review focus 1–5), `tests/unit/media-manifest.test.ts` (every key has w/h/alt/avif).
- [x] **T5 Shell** — `index.html`, `src/app/{main,App}.tsx`, `src/components/SceneShell.tsx`, `src/styles/{tokens,base,fonts}.css`, own favicon. Tests: `tests/integration/app.test.tsx` (8 labelled sections in order, one h1, disclaimer, official link rel), `tests/unit/tokens.test.ts` (palette hex values match DESIGN_SYSTEM).
- [ ] **T6 CI** (files written; not yet run on GitHub) — `.github/workflows/ci.yml` (format, lint, typecheck, test+coverage, build, official-media guard, audit), `dependabot.yml`.
- [x] **T7 Verify & record** — full local gate, preview smoke check, bundle sizes into PERFORMANCE_PLAN, docs/CLAUDE.md updated.
