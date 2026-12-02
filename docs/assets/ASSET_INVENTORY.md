# Asset Inventory

Research date: 2026-11-30. Method: the official pages were read (titles and counts only). **No files were downloaded or hotlinked.** No URL below is used at runtime.

## Official sources found
| Source | Content | Count | Bulk download (official) |
|--------|---------|-------|---------------------------|
| rockstargames.com/VI/media/screenshots | Screenshots | 138 | `media-rockstargames-com.akamaized.net/VI/downloads/screenshots/GTAVI_Screenshots.zip` |
| …/screenshots#ultimate-edition | Ultimate Edition benefits | 51 | `…/screenshots/GTAVI_Ultimate_Edition_Benefits.zip` |
| …/screenshots#vintage | Vintage Vice City Pack | 12 | `…/screenshots/GTAVI_Vintage_Vice_City_Pack.zip` |
| rockstargames.com/VI/media/artwork-wallpapers | Artwork & wallpapers | 28 (each in 3–7 sizes) | `…/artwork_wallpapers/GTAVI_Artwork_Wallpapers.zip` |
| rockstargames.com/VI/media (videos) | Trailers & clips | 5 videos + 9 clips | `…/videos/GTAVI_Videos.zip` (**not to be used**: we don't host video) |
| rockstargames.com/VI (home) | Trailers listed: Trailer 1, Trailer 2, An Extended Look, Launch Trailer, Out Now | — | Only **An Extended Look** has a YouTube link on the page: `tJbzMqJGH4k`, verified 2026-12-02 (task A3, see below). Trailer 1, Trailer 2 and Launch Trailer use Rockstar's own player; no official YouTube ID found, none used. |

Resolution: no pixel dimensions are printed on the pages. Every preview is requested at `imwidth=3840`, so originals of ≥ 3840 px are **likely but unverified**. Real dimensions are recorded by the optimize script (`media.generated.ts`) at ingest.

## Scene mapping (shortlist → final choice at ingest)
| Key | Scene | Official title(s) | Aspect needed (D / M) | Status |
|-----|-------|-------------------|------------------------|--------|
| `hero.art` | 01 | Official Cover Art (landscape) | 16:9 / 9:16 crop | to verify |
| `hero.mobile` | 01 | Portrait size of the same artwork (wallpaper sets include mobile sizes per the "6 sizes" label) | 9:19.5 | to verify |
| `descent.city` | 02 | Vice City Postcard (landscape) or Vice City 01–27 skyline | 16:9 / 3:4 | to verify |
| `protag.jason` | 03 | Jason Duval 01–19 (choose portrait-friendly) | 4:5 / 4:5 | to verify |
| `protag.lucia` | 03 | Lucia Caminos 01–14 | 4:5 / 4:5 | to verify |
| `leonida.keys … leonida.vice` | 04 | 6 regional Postcards / region screenshots | ≥ 1:2 tall crops per letter | to verify |
| `night.l1–l3` | 05 | Vice City night screenshots (subset classified at ingest) | 16:9 / 1:2 (S5-3; focal points still centred) | to classify |
| `veh.cheetah, veh.classic, veh.squalo, veh.enduro, veh.stanier` | 06 | '95 Grotti Cheetah, Classic Car Collection, Shitzu Squalo, Dinka Enduro, '55 Vapid Stanier | 3:2 | to verify |
| `trailer.poster` | 07 | Local still from screenshots (no video frames extracted) | 16:9 | to verify |
| `finale.art` | 08 | Jason and Lucia Beach | 21:9 / 4:5 | to verify |
| `og.image` | meta | **Original** composition (our typography over a licensed photo), 1200×630 | 1.91:1 | to create |
| `grain` | global | Original noise tile, 256×256 | 1:1 | to create |

## Missing / gaps
1. Usage permission for official artwork (see licence doc, decision L1).
2. ~~Verified YouTube IDs~~ **A3 done 2026-12-02 for one video:** `tJbzMqJGH4k`, "Grand Theft Auto VI: An Extended Look", read from the only YouTube link on rockstargames.com/VI and confirmed with YouTube's oEmbed (author Rockstar Games, embed page HTTP 200). Its length is not recorded (only third-party pages give it). The other trailers still need an official ID if the owner wants one.
3. A night-classified subset of Vice City screenshots (needs visual inspection after download).
4. Fonts are covered (OFL, npm).

## Ingest procedure (Sprint 1, run by the user or by the agent after approval L1)
1. The user downloads the official ZIPs manually from rockstargames.com into `assets-source/official/` (gitignored).
2. Run `scripts/optimize-images.mjs --set official`, which writes the variants and the manifest with real dimensions.
3. Update the Status column above with the actual dimensions.
