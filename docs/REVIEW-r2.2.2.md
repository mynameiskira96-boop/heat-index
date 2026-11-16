# r2.2.2 "World pack": what changed (for review)

Owner art drop of 2026-11-16: *Batch 2* (41 place photos) and *UI Art 2* (sheets A–I, 9 Sora loops, 15 story cards, title, logo, day stills, arc card, two textures). Presentation and art only. **No engine rule, prompt, model call or save field changed.** Build `npm run build` → sha256 in BUILD-IDENTITY.md.

## Art received and what happened to each
| Received | Result |
|---|---|
| 22 night photos (P1) | 21 shipped as `bg-<place>-night.webp`. **TAM-FLAT-night is the same picture as the live day photo** (that photo was already shot at evening): not shipped. |
| 12 summer photos (P2) | all shipped as `bg-<place>-summer.webp` (June–August, picked by `bgFor`). |
| 7 day photos (SHRINE, STREET, METRO, PARK, KONBINI, IZAKAYA, TICKET-MACHINES) + STREET-night | byte-identical (after decode) to live art (TICKET-MACHINES = the live station photo): the owner's reference photos, not shipped again. |
| Sheets A–F, V1 bokeh | re-sends; cut/convert to exactly the live files. |
| Sheets G, H, I (24 icons) | map activities, status/notice icons, map pins and the face frame. |
| 15 story cards `ui-cg-b*` | shown when the event's scene opens and in the Journal "Chapters" strip. **b10, b11, b13, b17 belong to June events not built yet**; they appear by themselves once events B-10/B-11/B-13/B-17 exist (`cgKey`). |
| V2 rain, V3 glass, V4 dust (sent as V5_dust), V5 steam, V6 petals, V7 heat, V8 wipe, title loop + title still | the existing slots (r2.2.1c). |
| logo, day-morning, day-night, arc-b, tex-paper, tex-phone | new slots (below). |

## Code changes (ui.js / ui.css unless noted)
- **Atlas (512-file cap):** the live artifact holds at most 512 files per version and already had 468. `tools/ui_art.py atlas` packs all `ui-ic-*` (66) and `ui-fx-*` (9) into `ui-atlas-ic.webp` / `ui-atlas-fx.webp` + a JSON (`cell, cols, rows, names`). `build.js` reads `art/ui-atlas-<kind>.json` into `GAME.uiAtlas` (the JSON is not copied to dist) and marks each name `atlas` in `GAME.uiArt`. `atlasPos/atlasEl/atlasHTML` draw a cell as a background (`--c/--r`, CSS vars from `applyUiArt`); single files (`webp`) still work as before. `applyUiArt` preloads each atlas once; `atlasFail(kind)` marks every icon wrapper `.nf` (drawn icon shows) and swaps other atlas pictures for their fallback (`atlFb`). Individual icons kept in `art-src/icons/` to repack. Live count now 482.
- **`rimg(k, cls, fb, alt)`**: one rendered picture with its fallback (a failed file replaces itself with `fb()`).
- **Story cards:** `vnCard` shows `.vcard.cg` for a scene with `S.scene.event` whose card exists (`cgKey`: `B-01k` → `ui-cg-b01k`); also under Motion off (it is a still); tap dismisses; 2.9 s.
- **Day cards:** the VN reader never shows the log's morning/diary cards, so `dayCardShow(kind)` puts a short full-screen card on `nextDayGo` (not when a forced event opens the day) and on `dayWrap`. Art from `dayArt`: the arc's card on its first morning (`ui-arc-b`, Day 31), else the dorm stills, April–May only and only at the Residence (they show blossom). The log's `morningCard`/`diaryCard` use the same art.
- **Logo** `markEl()` on the gate and title (falls back to the lettered mark). **Textures:** `has-tex-*` classes; diary pages in the Journal on washi paper (dark ink), chat background on `tex-phone`.
- **Map:** energy as lit/unlit lanterns; pins `mpin`/`mpin-here`/`mpin-closed`/`mpin-plan` (today's plan)/`mpin-link`; faces in `mpin-frame` on the place card; folded-map icon in the map header (`ic-mapi`, live since r2.2.1e but never shown); "Plan now" uses `ticket`. Activities (game-data `icon`): run, walk, nap, bath, laundry, coffee, food, wish, shop, wave; favours `gift`. Drawn fallbacks via `IC_ALIAS` (each new name keeps the drawn icon it replaced) and a drawn `down`.
- **Elsewhere:** message banner envelope badge; scene-wrap ▲/▼ as rendered arrows only where the colour matches the meaning (Exposure keeps text arrows); dialog cards take an icon (warn, hold, lock, hour, cal, save, story); plan-log check/warn at 22 px.

## Fixes found while testing (pre-existing)
1. **Cloudy or rainy nights looked like daytime** (ui.css): `.photo.wx-cloud img` / `.wx-rain img` replaced the `tint-night`/`tint-dusk`/`tint-am` filter. Tint and weather now combine.
2. **Street, park and shrine were indoors** (`OUTDOOR`): they got indoor dust and rain-on-glass instead of rain, petals, fireflies.
3. **Summer nights would show spring blossom** (engine `bgFor`): the night photos are spring photos; a season with its own photo now keeps it at night, darkened by the night tint. Autumn/winter keep the night photo until their art exists.
4. **Map pin pictures stretched over the map** (`.mapbox img{position:absolute;inset:0}` caught them) and **activity labels lost left alignment since r2.2.1e** (the icon wrapper became `span:first-of-type`).
5. **Loop conversion erased faint light** (`tools/ui_art.py video`): ffmpeg `curves` bends as a spline, so a 7 % black point crushed dust/steam/heat to near nothing. Now a linear black point (`colorlevels`), default 0.04, 0.02–0.03 for soft light. The bokeh loop was re-encoded the same way (slightly brighter than r2.2.1f).

## Tests and mutants
H13-ART1 … ART8 (8 tests), mutants M435–M447 (13, each names its test). M136 pattern moved (bgFor line). Gate: 364/364, 427/427, baseline r2.2.1f both ways, Node 22 and 24; `npm run sims` SIMS PASS.

## Not verified
Real iPhone Safari: atlas background cells with `calc()` positions, `:has()`, video autoplay of 9 loops; the day card's feel in a real day change; how the summer photos read in June (the story doesn't reach June yet).
