# Asset License & Attribution

**This is not legal advice.** It records what we verified, what we could not verify, and the conservative default we adopt.

## Facts verified
- Grand Theft Auto VI, its characters, logos, artwork, screenshots, trailers and music are © Rockstar Games / Take-Two Interactive.
- The official media pages offer public bulk downloads (wallpapers, screenshots). **No usage terms are displayed on those pages** (checked 2026-11-30).
- Rockstar maintains a "Policy on posting copyrighted Rockstar Games material" (support.rockstargames.com). **The page timed out twice; we could not read it.** Secondary search summaries describe it as aimed at *occasional, non-commercial* fan use, and say Rockstar reserves the right to object case by case. The summaries also mention a contact for permission questions (reported as copyright@take2games.com; **unverified**).
- Reports from 2026 describe Take-Two enforcing against fan content that imitates official material (e.g. AI images posing as leaks), and stricter fan/mod guidelines.
- Fonts (Big Shoulders Display, Instrument Serif): SIL OFL 1.1, verified on npm.
- GSAP: Standard "No Charge" License (free, incl. commercial). Lenis: MIT.

## Risk assessment
| Use | Risk | Our default |
|-----|------|-------------|
| Official wallpapers/screenshots on a **private/local** portfolio build | Low | Allowed (local only, gitignored) |
| Same, **publicly deployed, non-commercial, clearly unofficial** | Medium: depends on the unread policy | **Only after L1 decision** + reading the policy |
| Any **commercial** use (client work, ads, paid product, selling the template with these assets) | High | **Not allowed** |
| Redrawing/imitating the GTA VI logo, generating character likenesses | High (and misleading) | **Never** |
| Hosting trailer video files / music | High | **Never.** YouTube embed only (the uploader controls embedding) |
| Hotlinking Rockstar CDN images | Technical + legal risk | **Never** (N7) |

## Required mitigations whenever official assets are used
1. A visible disclaimer in the Finale and footer: *"Unofficial fan project. Not affiliated with, endorsed or sponsored by Rockstar Games or Take-Two Interactive. Grand Theft Auto VI and all related artwork are trademarks and/or copyrights of their respective owners."*
2. Links to the official site and media page.
3. No ads, no monetization, no data collection.
4. Official assets stay in `assets-source/` and `public/media/official/`. Both are **gitignored**. The public repository ships only the code, the placeholder set and the original set.
5. A takedown request is honoured immediately (documented in DEPLOYMENT_PLAN).

## Attribution register (filled at ingest)
| Key | Source URL (page, not file) | Owner | Licence / basis | Used where |
|-----|-----------------------------|-------|-----------------|------------|
| — | — | — | — | — |
