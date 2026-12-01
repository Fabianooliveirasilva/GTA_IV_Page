# MCP Configuration Plan

## Current state (inspected 2026-11-30)
| Server | Source | State |
|--------|--------|-------|
| context7 | `context7@anthropic-plugin-directory` plugin (enabled) | **Needs authentication**, so it is unavailable until authorized via `/mcp` in an interactive session |
| claude-vscode (diagnostics) | VS Code extension | Active |
| easel (charts), Claude Docs | claude.ai connectors | Active, not needed for this project |
| Project `.mcp.json` | — | None |

## Recommendations
| MCP | Decision | Why |
|-----|----------|-----|
| **Context7** | **Use. Authorize the existing plugin.** No new install. | Current docs for GSAP 3.15, Vite 8, Tailwind 4.3, React 19.3, Playwright 1.65. These versions are newer than much training data. Read-only, low risk. |
| Playwright MCP | **Not now.** Optional from Sprint 4. | `@playwright/test` scripts + screenshots read by the agent cover inspection. The MCP keeps a browser resident, and with ~0.7 GB free RAM that is a real cost. Revisit if interactive animation debugging is needed. If adopted: project-scoped `.mcp.json`, `--isolated` and headless mode, localhost only. |
| GitHub MCP | **Reject.** | `gh` 2.4 is installed and authenticated. It covers repo creation, PRs and Actions logs without another token-scoped server. |
| Others (Figma, browser automation, DB) | Reject | No concrete use. |

## Security notes
- No MCP gets write access to the filesystem beyond Claude Code's own permissions.
- No tokens are stored in the project. Context7 auth is handled by the plugin's OAuth.
- MCP installation is never automatic: each change is approved by the owner and logged in DECISION_LOG.
