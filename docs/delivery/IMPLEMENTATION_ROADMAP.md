# Implementation Roadmap

Complexity: S ≈ ½ session, M ≈ 1 session, L ≈ 2+ sessions. Model per sprint per AGENTS_PLAN. Each sprint ends with `verification-before-completion` evidence in DECISION_LOG.

| Sprint | Objectives | Deliverables | Depends on | Acceptance / tests | Evidence | Cx |
|--------|-----------|--------------|------------|--------------------|----------|----|
| **0 Discovery** ✅ | Research, architecture, plan | `docs/**`, `CLAUDE.md` | — | Owner approval | This package | — |
| **1 Foundation** ✅ | git init + repo; Vite/React/TS scaffold; exact deps; lint/format/typecheck; Tailwind tokens from DESIGN_SYSTEM; fonts; `scripts/optimize-images` + placeholder set + manifest types; `.gitignore` for official media; CI skeleton (lint, typecheck, unit, build) | Running empty shell with 8 semantic sections | L1–L4 decisions; assets downloaded by owner (if official) | Unit: utils, config, manifest validation. CI green. `npm audit` clean; **Opus review gate** | CI link, audit output | M |
| **2 Hero & system** ✅ | MotionProvider (matchMedia, reduced mode, toggle); Nav, SkipLink; ResponsiveImage; MaskedType; Hero intro; TimeOfDayBackdrop | Scene 01 complete in both motion modes | S1 | Integration: provider/reduced, nav; E2E: load, no errors, LCP image not hidden; first visual baseline (hero) | Screenshots D/M, Lighthouse spot run | M |
| **3 Scroll storytelling** (closed 2026-12-02) | Scenes 02–04 timelines (pins), Lenis A/B behind flag, refresh discipline, trigger budget logging | Descent, Protagonists, Leonida | S2 | E2E round-trip, pin release, nav into pinned scenes; trigger count ≤ 20; **Opus review gate** | Visual baselines, A/B INP notes, ADR-0003 outcome | L |
| **4 Content scenes** (implemented 2026-12-02) | Scenes 05–08: nightlife parallax, vehicles horizontal (D) / stack (M), TrailerPlayer facade with verified YouTube IDs, finale + disclaimer + links; final copy | All 8 scenes | S3, task A3 (trailer IDs) | Integration: trailer (TDD); E2E: network (no YouTube pre-click), external links | Screenshots, network log | L |
| **5 Responsive & perf** | Art-directed mobile crops; budgets; LHCI in CI; profiling 4× CPU; heap check; content-visibility | Budgets enforced in CI | S4 | AC8, AC9, AC11, AC13; **Opus review gate** | Lighthouse JSON, perf trace notes | M |
| **6 QA & security** | Full Playwright matrix + visual suite; axe both modes; manual keyboard/SR pass; `_headers` CSP; `/security-review`; dependency audit | Green full suite | S5 | AC10, AC12, AC14, AC15 | Playwright report, axe output, CSP check | M |
| **7 Polish & deploy** | Bug bash, motion polish, docs/CLAUDE.md update, Cloudflare Pages setup, preview → production, post-deploy smoke | Live site + final report | S6, L3 | All AC; **final Opus review gate** (AC16) | URLs, smoke output, final DECISION_LOG entry | M |

Asset tasks: **A1** the owner downloads the official ZIPs (if L1 permits), **A2** the agent selects, crops and ingests the files and records their dimensions, **A3** the agent verifies the trailer YouTube IDs from the official channel (no guessing).
