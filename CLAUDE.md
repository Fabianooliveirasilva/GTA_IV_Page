# Vice City — The Experience (GTA VI fan cinematic scroll page)

Unofficial fan project. Not affiliated with Rockstar Games / Take-Two.

## Status
Phase 2 authorized 2026-11-30 (L1–L5 approved, see `docs/decisions/DECISION_LOG.md`).
Sprint 1 (Foundation): **closed** (Opus review conditions met, CI green on GitHub, see DECISION_LOG). Sprint 2 (Hero & system): **closed** (PR #1 merged, CI green, S2-1…S2-8 approved). Sprint 3 (Scroll storytelling): **closed 2026-12-02** (PR #2 merged, CI green, Opus gate passed with one fix, S3-1…S3-8 + ADR-0015; owner accepted the Leonida exit with D and A covered by night; minors deferred in DECISION_LOG). Sprint 4 (Content scenes 05–08): **implemented 2026-12-02** on branch `sprint-4-content` (Tasks 1–6 of `docs/delivery/plans/2026-12-02-sprint-4-content.md`, S4-1…S4-4, ADR-0016), not yet pushed; task A3 done for "An Extended Look" only. Sprint 5 (Responsive & perf): **implemented 2026-12-02** on `sprint-5-perf` (S5-1…S5-5, ADR-0017); CI green on PR #5, merged into `main` with Sprint 4; **Opus gate passed 2026-12-02** (no code findings; proposal S5-6 and minors in DECISION_LOG). Sprint 6 (QA & security): **implemented 2026-12-03** on `sprint-6-qa` (S6-1…S6-5), **closed 2026-12-05** (PR #7 merged, CI green; owner hand checks pending, DECISION_LOG). Sprint 7 (polish & deploy, Opus gate): **closed 2026-12-05, v1.0.0** (PR #8 merged, CI green, Opus gate passed with one fix); implemented on `sprint-7-polish` (`docs/delivery/plans/2026-12-05-sprint-7-polish-deploy.md`, S7-1…S7-6: official art on a private, password-protected Cloudflare Workers site, ADR-0018, ADR-0019); local evidence in DECISION_LOG. Official build redeployed 2026-12-05 with the cache fix. Background sound (Sound button, ADR-0020) implemented 2026-12-06 on `background-sound`, not yet merged or deployed. Pending (owner): hand checks (DECISION_LOG). Never write the private site's address in a tracked file or commit message (public repository). Roadmap: `docs/delivery/IMPLEMENTATION_ROADMAP.md`.

## Working model
- **Single agent** (this session). Do not spawn subagents or create `.claude/agents/*`. Load skills on demand (see `docs/tooling/SKILLS_AUDIT.md`).
- Implementation runs on **Sonnet**. Opus is used for review gates (end of Sprints 1, 3, 5, 7) and for architectural changes.
- Never silently change an approved decision: propose it, get approval, then log it in `docs/decisions/DECISION_LOG.md` (+ ADR).
- Evidence rule: never claim a test/score passed without running it in this session.

## Where the truth lives
| Topic | File |
|-------|------|
| Versions / deps | `docs/security/DEPENDENCY_AUDIT.md` |
| Tokens (color, type, space, motion) | `docs/design/DESIGN_SYSTEM.md` |
| Scene timings / pins / triggers | `docs/animation/SCROLL_EXPERIENCE_MAP.md` |
| Animation rules | `docs/animation/ANIMATION_SPECIFICATION.md` |
| Module layout | `docs/architecture/ARCHITECTURE.md` |
| Budgets | `docs/performance/PERFORMANCE_PLAN.md` |
| Asset legal rules | `docs/assets/ASSET_LICENSE_AND_ATTRIBUTION.md` |
| Tests / AC | `docs/testing/` |

## Guardrails
- TypeScript is pinned at **6.0.3** (TS 7 breaks typescript-eslint). Exact versions only.
- Check GSAP/Vite/Tailwind APIs against current docs (Context7 or the gsap skills), not memory.
- Motion: transform/opacity only; everything inside `gsap.matchMedia` + `useGSAP`; ≤ 20 ScrollTriggers; reduced mode = 0 triggers; hero image never starts hidden.
- Assets: never hotlink, never commit `assets-source/` or `public/media/official/`; never redraw the GTA VI logo or generate character likenesses; never host trailer video or music.
- No third-party scripts, trackers or cookies. No `dangerouslySetInnerHTML`.
- Machine has 5.5 GB RAM: run Playwright with `--workers=1` and Chromium locally.

## Commands
```
npm run dev            # dev server (builds media first)
npm run check          # full gate: format, lint, typecheck, test+coverage, build
npm run media          # responsive images + manifest for MEDIA_SET (default placeholder)
npm test               # Vitest
npm run test:e2e       # Playwright (Chromium desktop + Pixel 7, builds first)
npm run test:e2e:all  # plus Firefox, WebKit, iPhone 14 (locally, one --project at a time)
npm run check:repo    # legal check of tracked files (part of check)
npm run test:visual    # visual baselines (local machine only)
npm run budgets        # size budgets, after a build
npm run lhci           # Lighthouse CI, after a build (locally: set CHROME_PATH)
npm run deploy         # upload dist/ (owner confirms each upload; see DEPLOYMENT_PLAN)
```
Choose the set only in the shell/CI (`MEDIA_SET=original npm run build`); `.env*` definitions are rejected.
First placeholder media run takes ~60 s on this machine; later runs ~1.5 s (hash cache).
Packages are installed in the sprint that first uses them (see DEPENDENCY_AUDIT).
