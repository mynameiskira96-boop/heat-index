# ASSET GUIDE (how art enters the game)

One rule set for every image. Send art as a zip; Claude processes it, the build reads the folder, and the game picks it up with no hand-kept lists. Anything missing falls back to what exists, so art can arrive in any order.

*(Repo note, 2026-12-17: the live game's own files are at the platform's limit (`releases/LIVE-FILES.txt`, 510 of 512); new art goes to the artifact's asset store. `npm run art` checks the art index; `src/art-index.js` is generated, never hand-kept. The status list below is from r2.9.2; regenerate it from the art index before relying on it.)*

## What exists now (generated from the game's art index by `hi/qa/gen-art-status.js`, r2.9.2, 2026-11-27)
The art index (`art-pics.json`) lists every picture the game can show, whether it is a file of the page or stored in the artifact's asset store (Akari's and Haruka's sheets are in the store). Regenerate this list from it; never count the page's files alone (r2.9.1 did and wrongly reported Akari and Haruka missing).
- **Airi:** O1, O2, O3, O4, O5; close-ups E1–16; face icons 16; intimate cutaways IC1–9, 11–13 (IC10, 14–18 still to make).
- **Mio:** O1, O2, O3, O4, O5; close-ups E1–16; face icons 16; intimate cutaways IC1–18.
- **Saki:** no poses yet; close-ups none yet; face icons none; intimate cutaways IC1–18.
- **Akari:** O1, O2, O3, O4, O5 P1–10 (P11–14 still to make); close-ups E1–3, 5–16 (E4 still to make); face icons 15; intimate cutaways IC9–18 (IC1–8 still to make).
- **Haruka:** no poses yet; close-ups E1–16; face icons 16; intimate cutaways IC1–8 (IC9–18 still to make).
- **Kaede:** no poses yet; close-ups none yet; face icons none; intimate cutaways none yet.
- **Yash:** E1–E16 and face icons live (his face in the dialogue box and popup, by mood). His O1–O5 poses are kept in the source zip but **not shipped**: in second-person VN the player is never on stage.
- **Side cast, live (21):** Raghav, Hiro, Genda, Koji, Priya, Sumire, Ren (4 poses each); Ihara, Tanabe, Rika, Ono, Okabe, Ume, Tora, Hamada, Natsu, Minh, Miyu, Anand, Meena, Amit (2 poses each); each with one close-up + face icon. They stand on the VN stage when they speak, and two can share it.
- **Crowd, live (r2.0.13):** 8 reusable strangers (CROWD-PROMPTS): `xoffm` office man, `xoffw` office woman, `xstum` student man, `xstuw` student woman, `xoldm` older man, `xoldw` older woman, `xstaff` station staff, `xclerk` shop/café clerk. Each: two poses (`-o1-p1` neutral, `-o1-p2` happy) + one face icon (`-f1`). No close-up (never needed; deleted at conversion).
- **Mochi (the café cat), live (r2.0.10):** two cut-outs (`mochi-o1-p1/p2`), drawn as a small prop on the stool at Tamayura (café and bar) while it is open and nothing is heated. No face, no close-up; Mochi never speaks.
- **Family, live:** Papa, Mummy, Dadi, Diya (face only).
- **Received, held:** Kazuya, Hiroshi, Takashi (mentioned-only people), Fujita, Hayase (later arcs: June+). Sources stay in Sides.zip.
- **Akari's E06 close-up** was left out at packing because its partner E04 is missing; r2.9.2 packs a close-up whose partner is missing on its own sheet (`tools/art_pack.py`) and E06 is in the game, with its face icon.
- **Places (51):** every place has a day photo (88 place files including night, summer and other variants); the What now card, the map picture and the arrival screen show them.
- **Still to make:** Saki's poses and close-ups; Haruka's poses (O1–O5 sheets); Akari's O5 sheets S6–S7 (poses 11–14) and close-up E04; all of Kaede; the missing cutaways above (prompts in each woman's files); Airi O2 P3–P14; Diya S1 (Arc D); waist-up close shots for Airi and Mio (would make Close sharp); night photos of Tamayura café, Jimbocho, the main gate and Yanaka; season versions of outdoor places (and crowd winter coats, only if the winter arc needs them).

## Names (the build refuses any other name)
| Kind | File in the game | You send |
|---|---|---|
| Pose sprite | `<id>-o<outfit>-p<pose>.webp` (e.g. `airi-o1-p4.webp`) | main cast: two-pose sheets `NAME-O<n>-S<k>.png` (S1–S7; S0 = reference, unused); side cast: `Name-S01.png`, `Name-S02.png`; crowd: `CROWD-<NAME>-S1.png` |
| Close-up | `<id>-e<n>.webp` | `NAME-E<nn>.png` (side cast: `Name-E01.png`) |
| Face icon | `<id>-f<n>.webp` (made by Claude from close-up n, or from `CROWD-<NAME>-FACE.png`; nothing extra to send) | — |
| Place photo | `bg-<place>.webp` (e.g. `bg-res-304.webp`) | `bg-<PLACE>.png`, code as in PLACES-PROMPTS |
| Place variant | `bg-<place>-<variant>.webp`, variant = `night`, `beach`, `summer`, `autumn`, `winter` | `bg-<PLACE>-<variant>.png` |

(The live page packs files into sheets for loading, e.g. `airi-e1-2.webp`, `airi-o1-a.webp`; the names above are what you send and what the build reads.)

**Who may have pictures (checked in code, `validateGame`):** the six women, Yash, adult side cast with a card (allies and named NPCs), the family, listed props (Mochi), and the 8 crowd figures (everyday outfit, two poses, one face, no close-up). **Never** Rin or Sora, never a hidden antagonist (Kanzaki, the Fence Woman), never anyone unknown. Side cast and Yash: everyday outfit only (`o1`); Yash and family face only. A face icon needs its close-up (crowd excepted).

## How the game chooses
- **Her picture (the six):** the writer names a mood per line; the page picks the outfit (place, season, time; After Dark only when every intimacy check passes; everyday outfit only when a child is nearby or the place is not a private one) and the pose (missing pose → nearest mood → neutral/happy → close-up → drawn portrait).
- **Side cast:** mood from the writer's tag on their line (r2.0.11), matched to their few poses (SIDE-CAST-PROMPTS order; Kapoors: Anand neutral/happy, Meena neutral/think, Amit neutral/excited), else neutral; never a charged mood, never framed Close, never a close-up beat, never the romantic glow.
- **Strangers (crowd, r2.0.12–13):** the writer labels someone with no id ("Station attendant", "Old woman with a cart"); the label picks the figure (staff → clerk → older woman/man → student woman/man → office woman/man). **No picture** for any label that could be a child ("boy", "girl", "kid", "school…", "little…"), and never in a charged, held or intimate moment or with a child nearby. Two strangers who share a figure never stand side by side. No figure match → name plate only.
- **Two on stage (r2.0.10):** when two people with art are talking, the speaker stands in front and the other is set back and dimmed; a Close moment is always one person.
- **Mood cues (r2.0.10):** small anime-style marks by the face when a speaker's mood changes (sparkle, "!", blush lines, vein, sweat drop, thinking dots, focus lines, soft bloom). Drawn in code, no image files; all off under Reduce Motion.
- **Yash's face:** mood from his line's tag; want/afterglow faces only once the moment exists and never with a child nearby.
- **Shot size (VN mode):** Full when someone arrives or is far, Mid for talk, Close when she leans in / is beside you / a tender moment (the six only); never Close with a child nearby.
- **Faces:** the dialogue face circle, people faces and family bubbles use the small face icon; tapping the circle opens the full close-up (not for strangers).
- **The place:** night photo at night if one exists; season photo in its season if one exists; Kamakura's beach in July–September; otherwise the day photo with the hour's light and the day's weather. Rain streaks only outdoors (outdoor is a place fact in the data since r2.9.1). **Living layer (drawn in code):** steam at the café, kitchens, eateries, Tora's tofu shop (until the fire), the sento, Nishi-Kasai and the co-op while open; dust in daylight rooms; drops on glass indoors in rain; rain outdoors; night bokeh; cherry petals outdoors in early April and late March; ginkgo leaves in November at the gate, the hill, Korakuen, Yanaka and the festival grounds; fireflies on dry June–July nights at Korakuen, the hill and Yanaka. At most three at once. Neon glow at night at the bar, karaoke, Pearl, the konbini and Nishi-Kasai. Off under Reduce Motion.

## Main cast: shared rules (the six women)
Each woman has two files: **NAME-ASSET-KEY** (identity, outfits, and what every code shows: poses, close-ups, cutaways) and **NAME-PROMPTS** (the paste-ready templates with her fixed details filled in). Everything below applies to all six and lives only here.

**Per outfit: 8 images.** `NAME-O<n>-P0` (front + back reference) and `NAME-O<n>-S1` … `S7`. Sheet S*k* holds pose 2*k*−1 on the left and 2*k* on the right:

| Sheet | Left | Right |
|---|---|---|
| S1 | P1 neutral | P2 happy |
| S2 | P3 laugh | P4 shy |
| S3 | P5 excited | P6 think |
| S4 | P7 hurt | P8 sad |
| S5 | P9 tease | P10 tender |
| S6 | P11 want | P12 leave |
| S7 | P13 afterglow | P14 upset |

Non-front poses: P9 three-quarter back, P10 side profile, P12 back (Airi predates this: her P9 faces front; no redo).

**Close-ups E1–E16:** head and bare shoulders, no clothing visible, so they fit every outfit. Used for her chat avatar, profile, close-ups on single emotional lines, and as the pose fallback. E1–E11 and E13–E14 share the mood of the pose with the same number; E12 surprised, E15 flustered, E16 crying are close-up only.

**Intimate cutaways IC1–IC18:** full-screen moments that fade in during intimate scenes; not icons. Same beats for every woman, each in her own way: IC1–IC8 dare, anticipation, pleasure, kiss, pleading, peak, laugh-after, pout; IC9–IC18 trail, strap, sheets, thumb, breathless, whisper, pillow, wrecked, reveal, arch. Soft beats (a first gentle kiss, quiet closeness) use E10 tender and E13 afterglow instead.
- Attach her MASTER-FACE and her O5-P0 (After Dark). One IC per message, fresh chat, single vertical 2:3 image, face centred (phones trim the sides).
- Clothing always comes from the attached image: never "bare" or "no clothing" (reads as nudity); describe only what the camera sees. Heat comes from expression, sweat, smudged lipstick and slipping straps; never nudity or acts.
- IC3 pleasure is soft and IC6 peak intense, so they don't look alike; pleading has lifted brows, never a glare. Check for extra facial marks; IC13 and IC16 drift the face most.
- Processing: as close-ups in the locked pipeline below (native size, WebP 90, no upscaling or sharpening). They load only when shown.
- Game rules: full screen with a fade, at most five per solo scene (three per woman in a group), each once, only in intimate scenes that have reached that point, never in texts. Consent and heat checks still decide whether the scene happens; the cutaway only illustrates it.

**Fallbacks:** missing pose → nearest mood (laugh→happy, excited→happy, think→neutral, hurt→sad, sad→upset, want→tender, afterglow→tender, leave→neutral) → else the matching close-up. A scene in an outfit that doesn't exist uses O1 outdoors and O4 at home or in private. A partly made outfit is never swapped mid-scene: missing moods use that outfit's nearest pose (else P1/P2), then the close-up. Missing IC → no cutaway (the text carries it). O3 festival, O4 home/private and O5 after dark sit in the same slots for every woman.

**The images are the source of truth, not the outfit lines.** The lines are generation prompts; where finished images differ, that is the owner's creative call and nothing gets remade.

**Fix lines (any sheet):**
```
fix: Keep this image exactly. In the <left / right> panel, change only <what's wrong>.
```
```
fix: The two panels show different women. Redo with the face in both matching image 2 exactly and the figure matching image 3.
```
```
fix: The outfit changed. Make it identical to image 1.
```
Face and cutaway fixes are in each woman's PROMPTS file.

**Lessons:**
1. Attach images in the chat; ChatGPT doesn't reliably look at images in Project files.
2. P0 is a neutral front + back reference sheet ("fashion catalog reference sheet"): standing straight, arms down. It passes where posed shots block.
3. Two poses per image: about twice the detail of four-per-image and more consistent than singles.
4. Full body head to shoes in every sheet: Claude scales sprites by her full height.
5. Plain outfit words; let the reference image carry the look. Stacking "micro, cheeky, high-cut, sheer" causes blocks.
6. Back poses are three-quarter back views with her face turned to camera.
7. If blocked twice, step the outfit down one real version (each key lists O5 fallbacks); never trick wording.
8. Fix drift with a targeted `fix:` line instead of regenerating. The selection brush (paint arms and face only) is the most reliable for arm-and-face pose changes.
9. Don't ask ChatGPT for 4K or transparency: Claude cuts out (pipeline below).

## LOCKED character pipeline (owner decision, 2026-11-14) — do not change without the owner
Goal: preserve the original artwork faithfully. Never generate or enhance detail.
- Source: the original PNG at native resolution. No intermediate shrinking.
- No AI upscaling or sharpening. No added grain. No smoothing.
- Poses: cut out with rembg isnet-general-use; aligned to 832 × 1248, head top at 3%, full body (head to feet) = 94% of height. The only resize is the gentle one needed for consistent positioning. Props (Mochi) are trimmed to their own outline instead.
- Export: WebP quality 90, method 6, with transparency.
- Close-ups: native size (1024 × 1536), WebP quality 90, no resize.
- Face icons (the one technical exception): a square cut of the face from each close-up, resized to 204 × 204, WebP 90; ~9 KB each. Crop: 64.5% of width centred at 39% height (Airi, most side cast, the crowd); 86% at 37% for close-ups framed tighter (Mio, Yash, Anand, Amit, Meena). Set per character in the tool.
- Tool: `tools/art_build.py main|side <id> <src> <out>` in the private archive (rembg[cpu], pillow, numpy). About 11 s per sheet. Crowd: stage each as `X-S01.PNG` (the S1 sheet) and `X-E01.PNG` (the FACE) and run `side <xid>`, then delete the `-e1` file.

## Places
Native 1254 × 1254 from the original PNG, WebP quality 85, no resize. ~200–500 KB each (foliage-heavy photos like the park and shrine are larger). One photo loads per place visited (and on the What now card and arrival screen).

## Download sizes
Total art ~80 MB on the server (r2.9.1), but a player only loads what a scene uses: one place photo (~200–500 KB), the poses of whoever is on stage (~0.85 MB per woman-outfit, ~0.25 MB per side character, ~0.1 MB per stranger), face icons ~7–9 KB, close-ups ~175 KB only on tap or a close-up beat. Mood cues, the scene card and the living layer are code, not downloads.

## Season note
Every place photo so far shows spring. The living layer already changes with the month (petals, fireflies, ginkgo), but the photos themselves stay spring until `-summer`, `-autumn`, `-winter` versions of the outdoor places arrive. They switch in automatically.
