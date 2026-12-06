# Dependency Audit (versions are authoritative here)

Registry check: 2026-11-30 (`npm view`). Install **exact** versions (`save-exact`). Nothing is installed during Phase 1.

## Runtime (shipped to the browser)
| Package | Version | Licence | Why |
|---------|---------|---------|-----|
| react, react-dom | 19.3.1 | MIT | UI |
| gsap | 3.15.1 | Standard "No Charge" | Animation engine, ScrollTrigger, SplitText |
| @gsap/react | 2.1.2 | Standard "No Charge" | `useGSAP` lifecycle/cleanup |
| lenis | 1.3.29 | MIT | Conditional smooth scroll (ADR-0003); removable |
| @fontsource-variable/big-shoulders-display | 5.3.0 | OFL-1.1 (font) / MIT (pkg) | Display font, self-hosted |
| @fontsource/instrument-serif | 5.3.0 | OFL-1.1 / MIT | Editorial font, self-hosted |

## Dev / build
| Package | Version | Why |
|---------|---------|-----|
| vite | 8.4.0 | Build/dev |
| @vitejs/plugin-react | 6.3.0 | JSX/refresh |
| typescript | **6.0.3** (not 7.0.2) | typescript-eslint 8.74 supports `<6.1.0` (ADR-0006) |
| tailwindcss, @tailwindcss/vite | 4.3.5 | Styling (peer: vite ^8 OK) |
| sharp | 0.35.6 | Image pipeline script |
| vitest, @vitest/coverage-v8 | 5.1.2 | Unit/integration (peer: vite ^8 OK) |
| @testing-library/react | 16.3.3 | Component tests |
| @testing-library/user-event, @testing-library/jest-dom | 14.6.13 / 8.0.0 | Interaction + matchers |
| jsdom | 31.0.1 | Test DOM |
| @playwright/test | 1.65.1 | E2E, visual regression |
| @axe-core/playwright | 4.14.1 | A11y automation |
| @lhci/cli | 0.16.1 | Lighthouse CI |
| eslint | 10.16.0 | Lint |
| typescript-eslint | 8.74.0 | TS lint |
| eslint-plugin-react-hooks | 7.1.1 | Hooks rules |
| @eslint/js | 10.0.1 | ESLint recommended rules |
| globals | 17.14.0 | Environment globals for flat config |
| @testing-library/dom | 10.4.2 | Peer of @testing-library/react |
| @types/react, @types/react-dom, @types/node | 19.3.3 / 19.3.0 / 26.6.11 | Types |
| prettier | 3.10.1 | Formatting |
| wrangler | 4.171.0 | Upload to Cloudflare from the owner's machine (ADR-0018); never run in CI |

Total: 6 runtime packages, ~17 dev packages. Each new package needs a DECISION_LOG entry.

## Installation status
Packages are installed in the sprint that first uses them.
- **Installed (Sprint 1, 2026-11-30):** react, react-dom, both fonts, vite, plugin-react, typescript, tailwindcss, @tailwindcss/vite, sharp, vitest + coverage, Testing Library, jsdom, eslint stack, prettier, types.
- **Installed (Sprint 3, 2026-12-01):** lenis 1.3.29 (exact). It is imported dynamically, so it is not part of the initial JS; `npm audit --audit-level=high` reports 0 vulnerabilities.
- **Pending:** gsap, @gsap/react, @playwright/test, @axe-core/playwright (Sprint 2); @lhci/cli (Sprint 5).
- **Installed (Sprint 5, 2026-12-02):** @lhci/cli 0.16.1 (exact; bundles Lighthouse 13.6.0; needs Node ≥ 22.19.0, so `engines` moved up); `npm audit --audit-level=high` reports 0 vulnerabilities.
- Sprint 1 results: `npm audit` 0 vulnerabilities; no package declares install scripts.
- `eslint-plugin-react` was dropped (no ESLint 10 support); `dangerouslySetInnerHTML` is banned with the built-in `no-restricted-syntax` rule.

- **Checked (Sprint 6, 2026-12-03):** `npm audit --audit-level=high` reports 0 vulnerabilities. Production tree (`npm ls --omit=dev --all`): both fonts OFL-1.1; gsap and @gsap/react Standard "No Charge"; lenis, react, react-dom, scheduler MIT; no GPL or AGPL. No installed package declares a postinstall script. Lenis lists `vue` and `@nuxt/kit` as optional peers, not installed.
- **Installed (Sprint 7, 2026-12-05):** wrangler 4.171.0 (exact, MIT OR Apache-2.0, dev only). `npm audit --audit-level=high` reports 0; `npm audit --omit=dev` reports 0. 4 moderate findings are in `@lhci/cli`'s tree (`glob` through `chrome-launcher` → `rimraf`): a local and CI measuring tool, nothing shipped; the offered fix is a breaking downgrade. It brings postinstall scripts (`esbuild`, `workerd`), which npm held back and did not run; `wrangler deploy --dry-run` works without them. Its telemetry is off (`send_metrics: false`).

## Checks at install (Sprint 1) and in CI
- `npm audit --audit-level=high` must report 0 high/critical findings. Moderate findings are recorded with a rationale.
- Check peer compatibility (`npm ls` has no `invalid`/`ERESOLVE`).
- Install scripts: list them with `npm query ':attr(scripts, [postinstall])'` and confirm only the expected native-binary packages.
- Licence check: no GPL/AGPL in runtime deps.

## Rejected packages
three, @react-three/fiber, framer-motion, lucide-react, vite-imagetools, any analytics SDK, any CSS-in-JS runtime.
