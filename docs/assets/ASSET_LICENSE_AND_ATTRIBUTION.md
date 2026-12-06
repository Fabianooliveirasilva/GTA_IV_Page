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
| Background sound | Low | An **original** loop, synthesised in the browser (ADR-0020). It imitates no existing song and holds no audio file. |
| Hotlinking Rockstar CDN images | Technical + legal risk | **Never** (N7) |

## Required mitigations whenever official assets are used
1. A visible disclaimer in the Finale and footer: *"Unofficial fan project. Not affiliated with, endorsed or sponsored by Rockstar Games or Take-Two Interactive. Grand Theft Auto VI and all related artwork are trademarks and/or copyrights of their respective owners."*
2. Links to the official site and media page.
3. No ads, no monetization, no data collection.
4. Official assets stay in `assets-source/` and `public/media/official/`. Both are **gitignored**. The public repository ships only the code, the placeholder set and the original set.
5. A takedown request is honoured immediately (documented in DEPLOYMENT_PLAN).

## Attribution register
What the public repository and CI ship (2026-12-03). Official artwork is in neither; it is listed in the second table.

| Key | Source URL (page, not file) | Owner | Licence / basis | Used where |
|-----|-----------------------------|-------|-----------------|------------|
| Big Shoulders Display | https://www.npmjs.com/package/@fontsource-variable/big-shoulders-display | Big Shoulders Project Authors | SIL OFL 1.1 | Headings and navigation, self-hosted |
| Instrument Serif | https://www.npmjs.com/package/@fontsource/instrument-serif | Instrument Serif Project Authors | SIL OFL 1.1 | Body text, self-hosted |
| GSAP, @gsap/react | https://gsap.com/standard-license | Webflow (GSAP) | Standard "No Charge" License | Animation |
| Lenis | https://www.npmjs.com/package/lenis | darkroom.engineering | MIT | Optional smooth scroll |
| React, ReactDOM, scheduler | https://react.dev | Meta Platforms and contributors | MIT | UI |
| Placeholder images | `scripts/make-placeholders.mjs` | This project | Original work (generated gradients) | Every scene image in the repository, CI and screenshots |
| Favicon | `public/favicon.svg` | This project | Original work | Browser tab |
| Trailer "An Extended Look" | https://www.youtube.com/watch?v=tJbzMqJGH4k | Rockstar Games | YouTube embed, loaded only after a click; no file is hosted | Trailer scene |

### Official artwork (private site only, ingested 2026-12-05)
Owner of every file: Rockstar Games / Take-Two Interactive. Basis: no licence was granted and the media pages show no usage terms; private, non-commercial use by the owner's decision (L1, S7-2, S7-5). The files are downloads from the official ZIPs, not in git.

| Key | Official file | Size | Source page | Used where |
|-----|---------------|------|-------------|------------|
| `hero.art` | `Jason_and_Lucia_01_landscape.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/artwork-wallpapers | Hero, landscape |
| `hero.art.mobile` | `Jason_and_Lucia_01_phone.jpg` | 2160×4800 | https://www.rockstargames.com/VI/media/artwork-wallpapers | Hero, portrait |
| `descent.city` | `Vice_City_15.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Descent |
| `protag.jason` | `Jason_Duval_02.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Protagonists |
| `protag.lucia` | `Lucia_Caminos_03.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Protagonists |
| `leonida.keys` | `Leonida_Keys_01.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Leonida letter |
| `leonida.grassrivers` | `Grassrivers_04.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Leonida letter |
| `leonida.portGellhorn` | `Port_Gellhorn_06.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Leonida letter |
| `leonida.ambrosia` | `Ambrosia_04.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Leonida letter |
| `leonida.kalaga` | `Mount_Kalaga_National_Park_04.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Leonida letter |
| `leonida.vice` | `Vice_City_10.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Leonida letter |
| `night.l1` | `Vice_City_27.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Nightlife band |
| `night.l2` | `Vice_City_22.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Nightlife band |
| `night.l3` | `Vice_City_13.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Nightlife band |
| `veh.cheetah` | `ULTIMATE_EDITION_GROTTI_CHEETAH_01.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots#ultimate-edition | Vehicles |
| `veh.classic` | `ULTIMATE_EDITION_WYMAN_CAR_COLLECTION_02.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots#ultimate-edition | Vehicles |
| `veh.squalo` | `ULTIMATE_EDITION_SQUALO_01.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots#ultimate-edition | Vehicles |
| `veh.enduro` | `ULTIMATE_EDITION_SAFEHOUSE_VEHICLES_02.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots#ultimate-edition | Vehicles |
| `veh.stanier` | `VINTAGE_VICE_CITY_PACK_VAPID_STANIER_01.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots#vintage | Vehicles |
| `trailer.poster` | `Jason_and_Lucia_09.jpg` | 3840×2160 | https://www.rockstargames.com/VI/media/screenshots | Trailer still |
| `finale.art` | `Jason_and_Lucia_Beach_ultrawide.jpg` | 5120×2160 | https://www.rockstargames.com/VI/media/artwork-wallpapers | Finale, landscape |
| `finale.art.mobile` | `Jason_and_Lucia_Beach_phone.jpg` | 2160×4800 | https://www.rockstargames.com/VI/media/artwork-wallpapers | Finale, portrait |
