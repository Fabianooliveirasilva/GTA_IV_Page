# Skills Audit

Inspected 2026-11-30: `~/.claude/settings.json` enabled plugins, `~/.claude/skills/synced`, `~/.claude/plugins/installed_plugins.json`. The project has no `.claude/` folder yet.
Constraint: **a single agent** (the main session) loads skills on demand. Skills that exist mainly to dispatch subagents are rejected.

## Already installed — approved for this project
| Skill | Phase / use | Token cost |
|-------|-------------|------------|
| `frontend-design:frontend-design` | Design decisions and the self-critique pass (used in Phase 1) | Loaded per design task |
| `superpowers:writing-plans` / `superpowers:executing-plans` | Turning the roadmap into a sprint task list; inline execution by the single agent | Per sprint |
| `superpowers:test-driven-development` | Unit and integration tests before helpers, hooks and TrailerPlayer | Per feature |
| `superpowers:systematic-debugging` | Any failing test, flaky pin, or console error | On demand |
| `superpowers:verification-before-completion` | Mandatory before marking any sprint done (evidence rule) | Per milestone |
| `claude-md-management:revise-claude-md` | Keeping `CLAUDE.md` (the knowledge base) current at the end of each sprint | Per sprint |
| `security-review` (built-in) | Sprint 6 review of the diff | Once |
| `typescript-lsp` plugin | Type diagnostics while editing | Passive |
| `session-report` | Optional: token/cost review after big sprints | Optional |

## To install — approved (pending user action, it must be run interactively)
| Skill | Evidence | Decision |
|-------|----------|----------|
| **greensock/gsap-skills** (official) | Official GreenSock repo, MIT, 19.3k★, last push 2026-07-29. Contents: 8 `SKILL.md` files (core, timeline, scrolltrigger, plugins, react, frameworks, performance, utils; ~92 KB total) + `plugin.json`. **No scripts, no hooks, no MCP, no network calls**, so the security risk is minimal. | **Approve.** Install: `/plugin marketplace add greensock/gsap-skills`, then `/plugin install` from that marketplace. Use mainly `gsap-scrolltrigger`, `gsap-react`, `gsap-performance`, `gsap-plugins` (SplitText). |

## Optional
| Skill | Note |
|-------|------|
| `anthropics/skills` → `webapp-testing` | Official, but it drives Playwright through **Python** scripts. That is redundant with our `@playwright/test` suite. Install only if ad-hoc visual inspection becomes painful. |

## Rejected
| Skill | Reason |
|-------|--------|
| `superpowers:subagent-driven-development`, `superpowers:dispatching-parallel-agents`, `feature-dev:*`, `anthropic-skills:deep-research` | They spawn subagents, which conflicts with the single-agent rule and costs more tokens. |
| `superpowers:requesting-code-review`, `/code-review`, `claude-security` full scan | They dispatch reviewer agents. Replaced by **Opus review gates** in the same session (see AGENTS_PLAN). `/security-review` is kept. |
| `superpowers:using-git-worktrees` | One linear branch per sprint is enough. |
| `superpowers:brainstorming` | Replaced by this Phase 1 package and the approval gate. |
| Third-party "gsap skills" copies (claudepluginhub, skills.sh mirrors) | Unofficial duplicates of the official repo, with unknown provenance. |
| docx/pptx/xlsx/pdf/google-workspace/morning/import-memory | Not relevant. |
