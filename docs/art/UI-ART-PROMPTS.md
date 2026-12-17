# HEAT INDEX: UI ART PROMPTS (v3, r2.2.2)

Rendered art for the game's interface and world: icons, mood stickers, place photos, story cards and short video loops. Made by the owner in **ChatGPT (images)** and **Sora (video)** on the existing plan, with no API costs. Claude converts and wires the files in with `tools/ui_art.py`. Every slot falls back to the current look if a file is missing or broken, so art can arrive in any order.

*(Repo note, 2026-12-17: the live artifact now holds 510 of its 512 files; new art goes to the asset store. Sheet G's map-activity icons lost their use when idle activities were cut in r5.2; the map markers in sheet I are still used by the map picture.)*

## Status (read this first)
- **Batch 1 (sheets A–F, V1 bokeh): live since r2.2.1e/f.**
- **Batch 2: live in r2.2.2** (2026-11-16): 21 night photos, all 12 summer photos, sheets G–I (24 icons), 15 story cards, logo, title still + title loop, day stills (morning, night), the Arc B card, paper and phone textures, loops V2 rain, V3 glass, V4 dust, V5 steam, V6 petals, V7 heat, V8 wipe.
- Not shipped from batch 2: the 7 day photos and STREET-night you used as references (identical to the game's), **TAM-FLAT-night (it came back the same as the game's day photo, which was already an evening photo)**, and the re-sent sheets A–F / V1.
- **Story cards b10, b11, b13, b17** are in the game and will show by themselves when the June events are built.
- **File limit:** the game artifact can hold at most 512 files per version. Icons and stickers are packed into two atlas images, so new icon sheets cost nothing. Each new photo, card or loop costs one slot.
- Still open: see **Batch 3** at the end.

## How to make them (fewest steps)
1. Open one ChatGPT chat just for UI art. Paste the **Style lock** once, then send the sheets one at a time. Each sheet is one image holding 6 or 9 items, so the style stays consistent.
2. If an item in a sheet comes out wrong, ask for that sheet again with "redo only cell N, keep the others identical".
3. Download each image as **PNG**. Transparent background is best for icons; plain white or black is fine too.
4. Videos: Sora, one prompt per loop, portrait 9:16, 720p is enough, 6–8 seconds, **loop on**, MP4 only (never GIF).
5. Attach the files in a dev chat (a zip is fine). Claude converts, checks on a phone-sized screen and publishes.

## Style lock (paste first, icon chats only)
> We're making a set of UI icons for a photoreal, cinematic visual novel set in Tokyo at night. Every icon is a single small **real physical object**, photographed like a luxury product shot: 3/4 view, centred, filling about 80% of its cell, warm lantern key light from top left, a soft cool rim light, gentle reflections, shallow depth of field, rich materials (lacquer, brass, glass, washi paper, enamel). No text, no letters, no numbers, no flat or cartoon icons, no line art, no drop shadow on the background. **Transparent background (PNG).** Each sheet is a grid of equal square cells with generous empty space between objects so they can be cut apart. Keep lighting, camera angle and colour grade identical across every cell and every sheet.

## Delivered sheets (for reference; cells left to right, top to bottom)
- **A** `people journal phone undo mapi menu` · **B** `heart wit hands nerve slice story heat eye type` · **C** `wave star stop hour bed rewind hold play book` · **D** `yen pin sun moon rise dusk rain cloud cal` · **E** `quest search save shield lock cake door chat sound` · **F** (stickers) `happy laugh surprised flustered upset shy think excited tender`
- **G** `run walk nap bath laundry coffee food wish shop` (map activities) · **H** `lantern lantern-off envelope ticket gift up down check warn` (energy, messages, plans, favours, arrows, notices) · **I** `mpin-here mpin mpin-closed mpin-link mpin-plan mpin-frame` (map markers)

## Loop rules (Sora; filmed on pure black)
Each loop shows **light only on a pure black background**; the page blends it over the scene so the black disappears. Every prompt: *pure black background, no people, no text, no objects other than the light described, seamless loop, slow and calm, 9:16 portrait.* Delivered: V1 bokeh, V2 rain, V3 glass, V4 dust, V5 steam, V6 petals, V7 heat, V8 wipe, V9 title (not on black).

## Places: how to make variants
**Always attach the game's day photo** and ask for the *same place, same camera position, same framing*. Square 1:1, no people, no readable text, open floor in the middle.
- Night: *"Edit the attached photo: the SAME place from the SAME camera position, lens and framing, but at night (about 10 p.m.). Keep every building, object and the open floor in the middle exactly where they are. Real night lighting: practical lights on, deep blue-black sky or dark windows, warm pools of light, soft reflections. Photorealistic, muted cinematic colour, no HDR, no people, no readable text, no logos. Square 1:1."*
- Season: *"…the SAME place, SAME camera position and framing, but in Tokyo [early summer / autumn / winter]…"* (summer: deep green, humid, hydrangeas; autumn: ginkgo gold, red maples, low golden light; winter: bare branches, crisp blue sky, New Year decorations at the shrine and gate, rare light snow on the street).
- **Important:** night photos are treated as spring photos (they show blossom). In a season that has its own photo, the game shows that photo at night, darkened. So a place with a summer photo needs no summer-night photo.

---

# BATCH 3 — what's still open (as of r2.2.2)

**Priority 1 (visible now):**
- `bg-TAM-FLAT.png` **daytime**: Mio's flat by day (attach the current photo, which is evening, and ask for the same room in soft morning light, window bright, lamps off).
- Night photos for night-heavy places that still darken the day photo: **TAM-BAR, TAM-CAFE (after hours), TAM-BACK, TAM-KITCHEN, IZAKAYA, KARAOKE, SENTO, NISHI, EATERY, NAK-ATTIC, NAK-ANNEX, AIRI-1K, HOTEL, MARU** (use the night prompt above; for Tamayura the bar is already a night room, so only make a night version if its day photo is daylight).

**Priority 2 (needed from June):**
- Summer versions of rooms whose windows show blossom: `bg-RES-304-summer`, `bg-RES-305-summer`, `bg-RES-KITCH-summer`, `bg-SAKI-STUDIO-summer`, `bg-LIB-summer`, `bg-AKARI-HOME-summer`, `bg-HARUKA-HOME-summer`, `bg-NAK-summer`, `bg-TAM-FLAT-summer`, `bg-STATION-summer`, `bg-METRO-summer`, `bg-KONBINI-summer` (same room, green leaves outside, summer light).
- Summer day cards: `ui-day-morning-summer.png`, `ui-day-night-summer.png` (same views as the current ones, green trees, humid haze). Claude adds the season pick when they arrive.
- Loops: **V10 `ginkgo`** (golden ginkgo leaves tumbling, for November) and **V11 `flies`** (fireflies drifting, June–July): the game already has slots.

**Priority 3 (later):**
- `-autumn` / `-winter` versions for outdoor places (from September).
- P3 living places (Sora, the still photo as the first frame, camera completely still; only small things move): TAM-BAR, TAM-CAFE, JIMBOCHO, RES-304-night, STREET-night, SHRINE, PARK, KONBINI-night. Claude builds the slot when they arrive.
- V12 `neon`, V13 `lanterns`, V14 `candles`, V15 `snow`, V16 `dawn`; optional `tex-panel`.
- One story card per new event as events are built (portrait 2:3, no people, a still-life that hints at the moment without revealing the mystery; leave the top third calm and darker for the title). Name `ui-cg-<event id>`, e.g. `ui-cg-b16.png` for event B-16.
- `ui-arc-c.png` when Arc C is built (shown on the arc's first morning).

## Budget (Claude enforces on arrival)
Place photos WebP q85 at native size (≈ 200–500 KB; only the current place loads) · story cards and stills WebP q82 (≈ 50–250 KB) · loops ≤ 720 px tall, H.264 (≈ 10–450 KB) · icons packed in an atlas · a scene never loads more than about 1.5 MB of art at once.
