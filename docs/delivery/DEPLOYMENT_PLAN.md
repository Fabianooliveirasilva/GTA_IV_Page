# Deployment Plan

## Target (recommended, pending decision L3): Cloudflare Pages
Static `dist/`. Headers come from a `public/_headers` file (CSP etc., see SECURITY_REVIEW). There is a free tier, global CDN, HTTP/3 and Brotli, and preview deployments per branch. **Cloudflare Access** can password-protect previews. That is useful while decision L1 keeps official assets private.
Alternatives: Netlify (same `_headers` model, equivalent). Vercel (`vercel.json` headers). GitHub Pages is **rejected** because it cannot set custom HTTP headers (no CSP or HSTS control).

## Environments
| Env | Media set | Access | Trigger |
|-----|-----------|--------|---------|
| Local dev | official (if L1 allows locally) / original | localhost | `npm run dev` |
| CI | placeholder | — | every push/PR |
| Preview | per L1 decision | Cloudflare Access (private) | PR branches |
| Production | `original` by default; `official` only if L1 = public allowed | public | tag `v*` on `main` |

## Pipeline
1. CI (TEST_STRATEGY pipeline) must be green.
2. Build with `MEDIA_SET=<set>` in the shell/CI environment. Official media is uploaded from the owner's machine with `wrangler pages deploy dist`, never from CI, because CI never has the official files.
3. Smoke after deploy: `curl -I` for headers, Playwright smoke against the deployed URL (load, no console errors, trailer facade).
4. Rollback: Pages instant rollback to the previous deployment.

## Repository
GitHub repo (`gh repo create`). `Fabianooliveirasilva/GTA_IV_Page`, public by owner decision (R3, replaces L4). Branch protection on `main`: CI required. Dependabot weekly for npm + actions.

## Takedown procedure
If a rights holder objects, switch production to the `original` set and redeploy (< 15 min, no code change). Then remove the official files from previews and log it in DECISION_LOG.
