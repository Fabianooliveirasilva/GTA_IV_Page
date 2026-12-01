# RAG & Knowledge Strategy

## Decision: no RAG
A vector database, embeddings or retrieval service is **not justified**:
- The corpus is ~30 Markdown files (< 150 KB). Claude Code can read the relevant file directly, and grep is exact and free.
- RAG would add infrastructure, cost, an external data flow and stale-index risk, for no retrieval quality gain at this size.
- Revisit only if the documentation passes ~2 MB or several projects must share it.

## Local knowledge base (adopted)
| Layer | Content | Loaded |
|-------|---------|--------|
| `CLAUDE.md` (root) | The single-agent rules, the stack, commands, "where is the truth" map, guardrails (no code-from-memory for GSAP APIs, budgets, asset/legal rules) | Automatically, every session |
| `docs/README.md` | Index + single-source-of-truth map | On demand |
| `docs/**` | The 26 planning documents + ADRs | Targeted reads by path |
| `docs/decisions/DECISION_LOG.md` | Every decision/change, dated | Read at sprint start |
| Context7 (once authorized) | External library docs | On demand |
| Claude memory | User preferences (e.g. single agent, model switching) | Automatic |

Rules: keep `CLAUDE.md` under ~150 lines and link out instead of duplicating. Update it at the end of each sprint (`revise-claude-md`).
