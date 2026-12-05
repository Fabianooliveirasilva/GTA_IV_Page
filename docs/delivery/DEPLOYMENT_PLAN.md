# Deployment Plan

## Target (ADR-0018, ADR-0019)
Cloudflare Workers static assets at a private `workers.dev` address (not written here: this repository is public): `worker/index.ts` asks for a password before every file. Headers come from `public/_headers`. Cloudflare Pages and Cloudflare Access were not used (ADR-0018, ADR-0019). The GitHub repository is not connected to Cloudflare: CI never has the official files and never deploys.

## Environments
| Env | Media set | Access | Who uploads |
|-----|-----------|--------|-------------|
| Local | official or placeholder | localhost | — |
| CI | placeholder | — | never |
| Production | official | password | the owner's machine |

## Commands
| Step | Command |
|------|---------|
| Log in (once) | `npx wrangler login` |
| Set or change the password (16+ characters) | `npx wrangler secret put SITE_PASSWORD` |
| Upload the placeholders | `npm run build && npm run deploy` |
| Upload the official set | `MEDIA_SET=official npm run build && DEPLOY_URL=<address> npm run deploy` |
| Smoke test | `SMOKE_URL=<address> SMOKE_PASSWORD=… npx playwright test tests/e2e/security.spec.ts tests/e2e/trailer.spec.ts --project=desktop --workers=1` |
| Roll back | `npx wrangler rollback` |

Before a rollback, remember that versions from before 2026-12-05 had no password gate (they held only placeholders).

## Repository
`Fabianooliveirasilva/GTA_IV_Page`, public by owner decision (R3, replaces L4). `main` requires the CI checks (ruleset `proteger-main`).

## Takedown procedure
If a rights holder objects, upload a placeholder build (`npm run build && npm run deploy`, no code change) and log it in DECISION_LOG.
