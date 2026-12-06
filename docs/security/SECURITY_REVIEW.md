# Security Review (design-time)

## Threat surface
A static site. No backend, no forms, no auth, no secrets, no cookies. Remaining risks: the supply chain, third-party embeds, header misconfiguration, unsafe HTML, and legal/IP exposure (covered in the licence doc).

| Risk | Mitigation |
|------|------------|
| Malicious/compromised npm package | Minimal deps (see DEPENDENCY_AUDIT), exact pins + lockfile, `npm ci`, `npm audit --audit-level=high` in CI, Dependabot weekly, review of the `postinstall` scripts of new deps (only `sharp`, `@tailwindcss/oxide`, `esbuild`/`rolldown` binaries expected). |
| XSS | No `dangerouslySetInnerHTML`, no `innerHTML` from data; content is static TS constants. Enforced by an ESLint `no-restricted-syntax` rule. |
| Third-party script injection | Zero third-party scripts. YouTube is an iframe loaded only on click. |
| Clickjacking | `frame-ancestors 'none'` + `X-Frame-Options: DENY`. |
| Reverse tabnabbing | `ExternalLink` enforces `rel="noopener noreferrer"`. |
| Privacy | No analytics or cookies. YouTube via `youtube-nocookie.com` only after click, and a note under the player says that playing loads YouTube. |
| Secrets | None exist. `.env*` is gitignored anyway; `MEDIA_SET` is not secret. |
| Leaking copyrighted source files via repo | `assets-source/` and `public/media/official/` are gitignored, and `npm run check:repo` (CI and `npm run check`) fails on tracked media sources, video or audio, stray raster images and reports made with official artwork. |

## Content Security Policy (served as an HTTP header by the host)
```
default-src 'self';
script-src 'self';
style-src 'self';
img-src 'self' data:;
font-src 'self';
connect-src 'self';
frame-src https://www.youtube-nocookie.com;
media-src 'none';
object-src 'none';
base-uri 'self';
form-action 'none';
frame-ancestors 'none';
upgrade-insecure-requests
```
Notes: GSAP and React write styles via CSSOM (`element.style`), which CSP `style-src` does not block. `data:` in `img-src` covers the LQIP. If Vite emits any inline style or script in the production HTML, we fix the build rather than add `'unsafe-inline'`. This is verified in Sprint 6 with zero CSP violations in the console.

The local `vite preview` serves the same `_headers` file with one difference (S6-3): it leaves out `upgrade-insecure-requests`, because on plain-http `localhost` Safari upgrades the page's own files to https and nothing loads.

## Other headers
`Strict-Transport-Security: max-age=63072000; includeSubDomains` · `X-Content-Type-Options: nosniff` · `Referrer-Policy: strict-origin-when-cross-origin` · `Permissions-Policy: camera=(), microphone=(), geolocation=()` (S6-3: `interest-cohort=()` was dropped, Chromium warns that the feature does not exist) · `Cross-Origin-Opener-Policy: same-origin`.
Cache: `/assets/*` and `/media/*` → `public, max-age=31536000, immutable`. `index.html` → `no-cache`.

## Review of the built site (Sprint 6, 2026-12-03)
| Risk | Result | How it was checked |
|------|--------|--------------------|
| npm packages | OK | `npm audit --audit-level=high`: 0. No installed package declares a postinstall script. Exact pins and lockfile; Dependabot weekly for npm and Actions. |
| XSS | OK | Search of `src`: no `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function` or `document.write`. The built `index.html` has no inline script, `<style>`, `style=` or `on*=` attribute. The ESLint rule covers only the JSX attribute. |
| Third-party scripts | OK | No request leaves the origin before the trailer click (e2e on five browser projects). |
| Clickjacking | OK in preview | Header e2e. Production headers are a Sprint 7 smoke check. |
| Tabnabbing | OK | The only `target="_blank"` is in `ExternalLink`, with `rel="noopener noreferrer"`. |
| Privacy | OK | No cookies or analytics. `localStorage` holds one value: the visitor's "reduce effects" choice. The real YouTube player was not exercised (tests stub it). |
| Secrets | OK | No `.env` file tracked. CI uses no secret; `permissions: contents: read`; Actions pinned by commit SHA. |
| Copyrighted files in git | OK | `check:repo`: 0 violations. |


## Private deployment (Sprint 7, 2026-12-05)
The "no backend, no auth, no secrets" line above describes the site's files. The deployment adds one Worker, one secret and one login (ADR-0019).

| Risk | Result | How it was checked |
|------|--------|--------------------|
| Artwork reachable without the password | OK | Unauthenticated requests to `/`, an official media file and a script returned 401 after the last deploy. |
| A gate that fails open | OK in tests | With no secret, or one under 16 characters, every request is refused (`tests/unit/worker.test.ts`). |
| Password in the repository or in the build | OK | It is a Worker secret typed by the owner in their own terminal; a test rejects `vars` in `wrangler.jsonc`. |
| Artwork uploaded to an open address | Mitigated | `npm run deploy` refuses a non-placeholder set unless the live address already refuses, and checks again after the upload. It checks the address, not the code being uploaded: the second check is what catches a build without the gate, after it is already up. |
| Guessing the password | Accepted | No lock-out or rate limit; the length minimum is the only defence. |
| Shared password | Accepted | One password for everyone who has it; changing it means setting the secret again. Basic authentication stays cached until the browser is closed. |
| Rollback to an old version | Accepted, documented | Versions from before the gate hold only placeholders (DEPLOYMENT_PLAN). |
| Shared caches keeping the artwork | Fixed at the Opus gate | `_headers` marks `/media/*` and `/assets/*` `public`, which lets a shared cache store a response to a request that carried a password (RFC 9111, 3.5). The Worker rewrites it to `private` on every file it serves (`tests/unit/worker.test.ts`; checked in `wrangler dev`). |
| Search engines | OK | The gate answers 401 with `noindex`; the uploaded `_headers` adds `noindex` too. |
| Headers on the gated files | OK locally | `wrangler dev`: `_headers` applies to the responses the Worker passes through. Signed-in check on the live site: **not run**. |
