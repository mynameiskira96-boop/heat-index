# r2.2.6 "Faces" — what changed and why

Built on r2.2.5 (`main` 543b5d4). Two chats had worked in parallel from r2.2.3: one released r2.2.4 and r2.2.5, the other built the tiered art loader and the Codex r2.2.3 deep-audit fixes. r2.2.6 puts the second chat's work on top of r2.2.5. Where both fixed the same finding (D-N2…D-N5, P-01…P-06, WP-03/04), **r2.2.5's fix was kept** and the duplicate code, tests and mutants were dropped. Owner instruction: one live game, one `main`.

Gate (2026-11-18): **422/422 tests · 517/517 mutants** · baseline r2.2.5 PASS both ways · Node 22.23.4 (212 s) and Node 24.22.1 · `npm run sims` SIMS PASS. Real browsers: Chrome and WebKit at 393×739 (dialogue box, choices), and `qa/shots-face-slow.js` at 10 KB/s (FACE-SLOW PASS).

## Art: packed sheets, preview tiers, one loader

| Change | Where | Test · mutant |
|---|---|---|
| Character art is packed into sheets (`tools/art_pack.py`): romance poses 2×2 by group (everyday / feelings / moves / charged), close-ups in pairs (charged pairs only with each other), faces in four atlases per person, side cast one sheet each. Cells are multiples of 16 px with 16 px gutters (WebP blocks never straddle two pictures). Every picture is still WebP 90 from its lossless cell (locked pipeline). | `tools/art_pack.py`, `tools/art_cells.py`, `art-pics.json` | H17-A1 |
| Each sheet has a tiny preview (`pv/`, ~3–8 KB) and romance poses and faces a half-size copy (`md/`). The loader shows the best copy it has at once and upgrades in place. | `hi/src/pics.js` | H17-A4 · M535 |
| One loader for every character and place picture (`PIC`): logical names (`art/airi-o1-p3.webp`), sheet cells cut out on a canvas, a two-lane priority queue (previews never wait behind a big file), 3 attempts and a 90 s cut-off per file, phone copies in IndexedDB keyed by content hash. `h()` routes art `src` to it. | `pics.js`, `ui.js` `h()` | H17-A4, H17-V1 · M535, M536 |
| What the scene will need downloads first: `E.artNeeds(S)` (the place now, faces and neutral poses of the people here, likely moods, today's plans, hub places, met women last). Never a charged picture at heat 0 or with a child nearby. | `engine.js` `artNeeds` | H17-A2 · M532, M533 |
| Pictures for `{id:mood}` tags and `@PLACE` start downloading while the reply streams. | `ui.js` `streamArt` | H17-A3 · M534 |
| A place shows its drawn picture under the photo until the photo arrives. | `ui.js` `placeHTML`, `ui.css` | H17-A5 · M537 |
| Place-photo phone keys use the live file's hash from `art-manifest.json` when the local copy is a placeholder (never the hash of an empty file). | `build.js` | build output check |

## Faces (owner: centred on the face, bigger, 1:1, as tall as the dialogue box)

| Change | Where | Test · mutant |
|---|---|---|
| Face icons are cut centred on the face found by OpenCV (`tools/face_find.py` → `tools/face-boxes.json`), at one zoom per person (2.05 × median face width), 384 px. A missing face falls back to the old fixed crop. | `tools/art_pack.py` `icon()` | H17-A1 (face cells square, ≥384) |
| The speaker's face is a fixed 104 px rounded square pinned left, as tall as the box (68 px while choosing); name, text and page dots sit beside it. Fixed size: it never jumps between lines. | `ui.css` `.vbox.hasface`, `ui.js` | H17-V1 · M531 |
| While a new expression downloads, her previous one stands in (never a blank square). Each stand-in is recomputed through `faceFor` (the mood gates) under the current state, so a child nearby never shows a charged face. | `ui.js` `vnFace`, `pics.js` `set(…, hold)` | H17-V1 · M530 |
| M147 retargeted to the new face code (J9 catches it). | `run-qa.js` | J9 · M147 |

## Codex r2.2.3 deep audit: the items r2.2.5 did not cover

| ID | Fix | Test · mutant |
|---|---|---|
| D-N1 | The flow is set to `menu` before the undo point is taken; a save whose flow is stale but whose last entry has live choices opens on them (`liveMenu` in `load`). | H17-F1 · M511, M512 |
| C-01 | One agreement test for scene and phone plans: her words say yes and do not say no (`planAgreed`). | H17-PL1 · M513, M514 (M413 retargeted) |
| C-02/C-04 | Hub balance trims romance options only above four; a hub preview made only of Yash's own words stays. | H17-HB1 · M515, M516 (M241 retargeted) |
| A-11 | Ready-made family lines that claim rain or typing need it to have happened; the invented "two cups" photo line is gone. | H17-C1 · M517 |
| A-12 | An event's `offers` tell the writer the exact quest line it can start (A-03: the handbook rule). | H17-C2 · M518 |
| E-01/H-04 | An interlude has her own frame and facts: no Yash place codes, no private phone. | H17-C3 · M519, M520 |
| B-02/B-04/H-01 | Date-only knowledge says so; texts know the sky now; a rewrite note is inside the chat prompt's budget. | H17-C4 · M521–M523 |
| H-02, C-03/B-01 | A rejected text draft counts as failed; an opt-in debug trail (last 10 calls, this device only, Menu → Debug trail) for reviews. | H17-C5 · M524, M525 |
| G-03 | Closing a sheet over Pause keeps everything behind Pause unreachable. | H17-UI2 · M526 |
| Brief/B-03 | The scene prompt carries one SITUATION line (who is here, what the scene is for, how long it has run, what comes next and how binding it is); memory picks lanes per person (how they met, oldest and newest firsts, concerns, promises, what the moment is about), not just the newest. | H17-B1, H17-B2 · M527–M529 (M460 retargeted) |
| G-04 | H14-W1 uses a fixed seed. | H14-W1 |
| — | A text banner tap waits until the turn is read (`afterRead`, as Phone/People/Journal in r2.2.5). | (r2.2.5 H16-F3 path) |

New art: Airi's beach outfit (o2) is complete (p1–p14).

## Not verified
Real iPhone in the Claude app at the owner's speed (the art lab was, the game was not); a live writer with stream prefetch; Days 1–3 played end to end. Place photos are still single files with no preview tier (their originals are needed for that). Rollback to r2.2.5 shows drawn portraits for characters: the old single picture files were removed from the live link and the archive (rebuild them with `tools/art_build.py` from the originals if a rollback ever needs them). A page left open during the two-minute switch (05:22–05:25 UTC) may have missed some pictures until reloaded.
