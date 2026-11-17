# r2.2.4 "Keep": what changed and why (2026-11-17)

Source: owner's go-ahead for the save-safety and usage passes plus Saki's Saturday (no play-through yet of r2.2.3). Deferred Codex/QA items closed: **A-24, ST-6/PERF-4 (remainder), ST-2/A-25**.

## Saves (A-24, ST-6/PERF-4, ST-2/A-25)
| Problem (measured on r2.2.3 with `qa/measure-save.js`) | Fix | Test / mutants |
|---|---|---|
| Every undo point was a whole copy of the game (≈950k characters by Day 365); the size budget cut play to 4 undo points by Day 120 and 3 by Day 365; after a reload at Day 365 only 1 was left | Only the newest undo point is whole; each older one keeps what differs from the next newer one (`delta`/`patchOf`, `packUndo`, `undoAt`). Twelve kept at any length, three minimum if turns are unusually large (budget 1.2M characters of differences) | H15-SV1, SV2, J9 (adjusted) · M470–M473, M128 retargeted |
| Device copy at Day 30 was 1.7M characters; a second or third game did not fit a Safari-size quota (2.5M) from Day 30 on | Device copy = state + last 150 pages + undo points as differences (`undo` list beside the log; the newest point stored against the state it is saved with). Day 365: 1.35M characters with 12 undo points | H15-SV3 · M474, M475, M481 |
| Three games did not fit | When a write fails, the slots not in play are packed (in-page LZW, 15 bits per character, ~10× smaller on real saves), then this slot, then pages/undo points are shed as before. Three Day-365 games: 1.6M characters in all | H15-SV6, H15-SV9 · M480, M484 |
| A game opened on another device had no undo points | The cloud save writes the undo points (`s<k>-u<gen>`, double-buffered with the state parts; head `uw`) | H15-SV4 · M476 |
| A-25 / ST-2: a cloud save cut off after a rewind left the old head pointing at chunks that already held the new branch | Every chunk names the save that wrote it (`w`) and the saves whose pages it still holds (`v`: this one, plus the previous one when only pages were appended); the head lists them (`cw`). The loader stops at the first chunk the head did not write. The next good save repairs the pages | H15-SV5 (fails on r2.2.3), V-05 · M477–M479, M21 retargeted |
| Map Undo kept 20 whole copies as strings (≈19M characters by Day 365) | Newest whole, older as differences | H15-SV7 · M482 |
| — | Backups carry every undo point whole (any release can rewind them) | H15-SV8 · M483 |

Compatibility (checked with a cross-release script, device and cloud, both ways): r2.2.3 reads and plays r2.2.4 device and cloud saves (without the new undo points) and writes back cleanly; r2.2.4 reads r2.2.3 saves and keeps all their undo points (rewind exact); a packed slot is read by r2.2.3 from the cloud. Gate baseline (backup round trip) PASS both ways. No state field added (`ADDED['r2.2.4']` documents the storage additions).

Not done, on purpose: the device keeps the last 150 pages (older pages live in the cloud); a full year of prose does not fit a phone's local storage. IndexedDB was considered and left out (async, unproven in the artifact frame, older releases can't read it).

## Usage
- Measured the scene prompt over a long game (`/qa` projection): ~5,900 tokens early, ~6,500 from Day 30 on, flat to Day 365 (memory section bounded). No trim: the remaining size is rules and bounded memory. `cache` in `sample` is a 5-minute replay of identical requests, not prompt caching, so it does not help.
- REST THESE now also counts today's texts from other people (each sender once) and appears in phone prompts; ready-made openers skip a rested motif ("have you eaten" from Mummy, Raghav and Airi on one day). H15-RM1 · M485–M487, M174 retargeted. Cost: ~25 tokens only when something is rested.

## Saki (canon 14)
Saturday is her Mon–Sat day: track 6:30–8:30, classes/library, team practice 16:00–18:30, then home (no coaching). Meets only on race weekends; their dates are not in the data yet (owner to attach file 14 if it lists them). H15-SK1 · M488.
