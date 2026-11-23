# Heat Index · Targeted reliability

Candidate `r2.4.1a` on `fix/heat-index-targeted-reliability`, based on `faaaabd05bc3131b262fbd10b9d3cf6b1c443f4b`. GitHub’s Association development branch matched the audited commit before work started. The live game remains on its separate release.

| Repair | Before | After |
| --- | --- | --- |
| May 12 track and May Festival | The direct map omitted eligible B-04 and B-06. The old hub could still offer them. | The map and calendar surface eligible offers. A tap on the map travels and opens the existing live scene. The track label avoids spoiling what happens. Existing date/slot, relationship and completion checks are reused, including the supper’s protected window and plan conflict. The live hub, Talk and Type are still usable. |
| Ren’s offscreen report | An expired B-07 advanced the Journal thread even when Koji could not tell Yash. Chapters also used world completion to show the event still. | Expiry still settles the world once. An authored report must be eligible to advance the hidden thread. A compact flag keeps an unreported event out of Chapters. A-17’s authorized report and the conditional birthday/Festival fallback still behave as authored. |
| Montage and retry | The May 12 supper’s stored scene ID made later montages require supper dialogue. The first rewrite received the same brief. | The gate applies only to an open supper scene. Real montage failures use the existing retry note, with the reason and the same accepted context. |
| Obsolete skip preview | An old skip could advance over a newly booked appointment when sent to the engine. | The executor recalculates the interval before changing the clock. A stale choice returns to the day screen and leaves the appointment intact. The Focus sheet prevents ordinary underlying controls from adding the appointment while it is open. The reproduced stale case was injected at the engine and UI boundaries. |
| Map Undo | Map actions save immediately. Their Undo stack lives in the running map and is cleared when the game is reloaded or a scene starts. | Same checkpoint behavior. Scene rewind uses saved checkpoints. Extending map Undo across reloads would require storing its snapshots and deciding how they interact with existing scene checkpoints. |

The event eligibility, reader, staged turn acceptance and save structure are retained. The only new saved value is an optional key inside the existing flags record. Old saves may already contain an erroneous offscreen Journal entry. It is left intact because older saves may have lost the pages that distinguish witnessed events from expired ones. A rollback reads the save but can re-expose the old behavior. Replays that depended on the original bugs may differ. [Engine](../../hi/src/engine.js) · [Map and Journal](../../hi/src/ui.js) · [Regression tests](../../hi/qa/targeted-reliability.cjs)

## Scope and tradeoffs

- The new entrances are two explicit event-data entries. The shared travel check serves both the map button and the click. Hidden hooks keep their existing discovery paths.
- World completion and what Yash can see are separate facts. The flag records that distinction only when the report was withheld. It survives reload and Undo without requiring a second event ledger.
- The actual supper validator remains in place. The montage sends the existing repair instruction only when a retry is warranted.
- The skip guard compares with the same planner that produces the preview. The current route can be reviewed again without applying stale Focus or taking the player past a commitment. Headless Chromium confirmed the modal kept keyboard focus, made the underlying controls inert and closed without advancing the date.
- Map actions remain session-undoable. No new stored map snapshots or competing rewind path.

## Reproduce

Use the existing QA dependency and a clean worktree at the audited commit to build the baseline. Both builds require `node tools/prepare-art.js` when `hi/art` has not been prepared.

```bash
(cd hi && node src/build.js r2.4.1a && node src/build.js r2.4.1a --preview)
node hi/qa/targeted-reliability.cjs BASE-PREVIEW.html
node hi/qa/targeted-reliability.cjs hi/dist/heat-index-r2.4.1a-preview.html /tmp/festival.recording.json
node hi/qa/run-qa.js --replay /tmp/festival.recording.json hi/dist/heat-index-r2.4.1a-preview.html
node hi/qa/run-qa.js hi/dist/heat-index-r2.4.1a.html --expect r2.4.1a --baseline BASE-NORMAL.html
node hi/qa/campaign-review/repair.cjs hi/dist/heat-index-r2.4.1a-preview.html
node hi/qa/association-flow.cjs hi/dist/heat-index-r2.4.1a-preview.html CAMPAIGN-INTEGRITY-PREVIEW.html /tmp/may-reliability
```

Run the last May command once with `ASSOCIATION_ROUTE=public` and the audited preview as the candidate to reproduce the matched before measurement. The audited preview fails six targeted tests. The original live hub, Talk and Type form the seventh test and pass on both. All 14 campaign-integrity regressions pass. All 22 Association recordings and the new Festival map recording pass preview-native replay with exact checkpoints. Replay the recordings against this build with the existing replay command. The identical public May setup gives 13 writer requests in Daily on both builds and 10 → 9 in Weekly. Neither run calls the reader during this neutral May fixture. Opening an optional scene still adds its normal live writer request. The weekly reduction is one removed retry, and the full fixture used 30,675 → 28,956 estimated input tokens. The removed attempt accounted for 1,710 of that difference. Model output length, provider billing and subscription savings were not measured.

## Gate results

- Node 24.22.1 passed 582/582 tests and caught 819/819 mutations. Node 22.23.5 passed the same 582 tests. Mutations ran on Node 24.
- Both versions read, rewound and continued saves in both directions against the audited Milestone A build.
- April through Day 3 and May through Day 61 passed the existing flow simulations, including both May pacing modes. The simulation reports and recording checks use scripted model replies.

## Build

The isolated HTML is 992,086 bytes, with SHA-256 `9244e9ece54de1a3db2e36e9837e08beb35ded586c7e7514bf3647f9459fe633`. Node 22 and Node 24 produced identical preview bytes. All nine embedded media references, manifests and selection tables match the audited preview. The 509 local media references include 467 stubs in this checkout. Use the existing private asset bundle for all media.

## Owner playtest

1. In a separate private Claude Artifact, use this build as `index.html` alongside the existing game’s art, audio and private asset-store bindings. The title footer identifies the isolated playtest and version. Use an empty slot. This build uses preview device storage and has cloud saves disabled.
2. From an April-start preview that has already met Saki, continue to May 12 with the supper invitation. Open **Visit the track** from the map. Confirm it opens the actual scene with Saki. Return another time and use the normal **Talk** and **Type** paths as well.
3. Visit the May Festival from the map on May 16 or 17. Compare the programme to your Association result. Make a choice, reload, and check the place, backdrop and time.
4. In Story Pace, go through the May 12 supper and skip the next three quiet days. Confirm the montage stays readable, the calendar respects accepted plans and the supper does not repeat. Compare an accepted missed plan with an invitation you simply pass on.
5. Wait on the map and Undo immediately. Wait again, reload and confirm that the later time is the saved checkpoint. Use the separate scene Undo to rewind written turns.

The checkout has media stubs. The compiled preview expects the same relative audio and art files and the asset-store bindings as the existing private Artifact. Offline tests cover media selection and fallback. Live Claude sampling, complete media downloads and iPhone playback require the owner’s hosted playtest. [Milestone A hosting notes](association-milestone-a.md)
