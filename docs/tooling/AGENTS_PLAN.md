# Agents Plan

## Decision: one agent
At the owner's request, the project uses **a single agent**: the main Claude Code session. It plays every role from the brief by loading the relevant skill at the relevant moment. No `.claude/agents/*` subagents are created.

Why this is sound here: the project is one static page with tightly coupled visuals and motion. Splitting it across agents would duplicate context (design tokens, scene map) and multiply token cost without parallelism gains.

## Role → how the single agent covers it
| Brief role | Covered by | When |
|------------|-----------|------|
| Frontend Architect | ARCHITECTURE + ADRs; `typescript-lsp` | Sprint 1, reviews |
| Creative Director / UI | `frontend-design` skill + DESIGN_SYSTEM | Sprints 2, 4 |
| Motion Engineer | `gsap-*` skills + ANIMATION_SPECIFICATION | Sprints 2–4 |
| Asset Researcher | ASSET_INVENTORY + ingest script | Sprint 1 |
| Performance Engineer | `gsap-performance` skill, Lighthouse CI, PERFORMANCE_PLAN | Sprint 5 |
| QA Engineer | `test-driven-development`, `verification-before-completion`, Playwright | every sprint, Sprint 6 |
| Security Engineer | `/security-review`, `npm audit`, SECURITY_REVIEW | Sprint 6 |
| **Independent Reviewer** | **Opus review gate** (see below) | end of Sprints 1, 3, 5, 7 |

## Independent review without a second agent
Self-review is weaker than independent review. Mitigation:
1. At each gate, the user switches the session to **Opus** (`/model opus`).
2. The review checklist is run *against the docs, not the author's memory*. The checklist is [QA_CHECKLIST](../testing/QA_CHECKLIST.md) plus the ADRs.
3. The reviewer must list at least the top 3 risks or defects found, or state explicitly why none were found with evidence (test output, screenshots, Lighthouse JSON).
4. The findings go to the DECISION_LOG. Then the user switches back to **Sonnet** for the fixes.

## Model usage
| Work | Model |
|------|-------|
| Phase 1 planning (done) | Opus |
| Implementation Sprints 1–7 | **Sonnet** |
| Review gates, architectural changes, hard animation bugs that resist 2 debugging cycles | Opus |
