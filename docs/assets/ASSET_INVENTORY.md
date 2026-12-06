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

## Scene mapping (ingested 2026-12-05, selection approved by the owner)
Every file in `assets-source/official/` is a byte-for-byte copy of a file from the official ZIPs (SHA-256 compared 2026-12-05). Nothing was upscaled. File names and dimensions per key are in the [attribution register](ASSET_LICENSE_AND_ATTRIBUTION.md).

| Keys | Scene | Source | Original size |
|------|-------|--------|---------------|
| `hero.art`, `hero.art.mobile` | 01 | Artwork "Jason and Lucia 01" | 3840×2160, 2160×4800 |
| `descent.city` | 02 | Screenshot, Vice City | 3840×2160 |
| `protag.jason`, `protag.lucia` | 03 | Screenshots, People | 3840×2160 |
| `leonida.*` (6) | 04 | Screenshots, Places | 3840×2160 |
| `night.l1–l3` | 05 | Screenshots, Vice City | 3840×2160 |
| `veh.*` (5) | 06 | Ultimate Edition benefits and Vintage Vice City Pack | 3840×2160 |
| `trailer.poster` | 07 | Screenshot, Jason and Lucia (no video frame) | 3840×2160 |
| `finale.art`, `finale.art.mobile` | 08 | Artwork "Jason and Lucia Beach" | 5120×2160, 2160×4800 |

`og.image` is not made (S7-4). No `grain` tile is used.

## Missing / gaps
1. Rockstar's copyright policy is still unread (L1). The artwork is used on a private, password-protected site only (S7-2, S7-5).
2. ~~Verified YouTube IDs~~ **A3 done 2026-12-02 for one video:** `tJbzMqJGH4k`, "Grand Theft Auto VI: An Extended Look", read from the only YouTube link on rockstargames.com/VI and confirmed with YouTube's oEmbed (author Rockstar Games, embed page HTTP 200). Its length is not recorded (only third-party pages give it). The other trailers still need an official ID if the owner wants one.
3. The name "Dinka Enduro" for `veh.enduro` (file `ULTIMATE_EDITION_SAFEHOUSE_VEHICLES_02`) was matched on third-party sites only; the official file name does not say it.
4. Fonts are covered (OFL, npm).

## Ingest procedure (as done in Sprint 7)
1. Download the official ZIPs from rockstargames.com/VI/media into `assets-source/downloads/` (gitignored). Four were needed: Screenshots, Artwork & Wallpapers, Ultimate Edition benefits, Vintage Vice City Pack.
2. Copy the chosen files to `assets-source/official/<key>.jpg` (`<key>.mobile.jpg` for a portrait original).
3. `MEDIA_SET=official npm run build` writes the variants and the manifest.
