# Heat Index · Association milestone A

Base `59a044c19b610994469cd6de152389cb1ed65d19` on `refactor/heat-index-unified-turn-pipeline`. Candidate `r2.4.0a`. The test build starts on May 6 from a synthetic save that has already met Mio. It can also start a normal campaign in another preview slot.

## What plays

| Date | What the player can do | What the game records |
| --- | --- | --- |
| May 6–8 | Go to Tamayura for a role. Bring a draft to supper, agree to a timed handoff, help with the meal or invitations, or decline. | The one accepted preparation. The timed handoff is due at Tamayura café at 3 p.m. May 8. A kept handoff prints the exchange, a cancellation records notice and a genuinely missed appointment uses the existing missed-plan consequence. |
| May 9–10 | Attend the existing Association meeting, B-03. | The established quest step still needs eligible evidence. A working draft at this meeting carries no public status. |
| May 11 | Hear that Ume will help but will keep her name out of the window. | The neighbors' setback, plus a visible note when Yash is involved. |
| May 12 | Attend Mio's invited 7 p.m. supper in the back room, pass, or let it go by. The public café and bar keep their normal schedule. | One authored outcome. Mio supplies the wording and she and Tora each authorize their own names before she posts the public statement. For private coordination, Mio and Ume accept terms and Mio takes custody. Otherwise the draft stays off the window. |
| May 16 | See the programme in the log/calendar and optionally attend the existing May Festival scene, B-06. | The writer gets the exact public programme for the saved outcome. It never receives the private list or previous supper dialogue through that callback. |

A declined or missed invitation creates no appointment or trust penalty. The neighbors reach the delayed outcome independently and Yash is absent from its witnesses. Story Pace opens eligible preparation, the setback and the invitation on time, and leaves the existing fixed points and open appointments intact. The regular forecast and map show the supper. The May Festival always has a visible deterministic callback even if its scene is skipped.

The supper writer handles the disputed conversation. The dialogue must contain a speaker from the accepted cast and cannot assert state through machine lines. The authored response checks preparation, accepted discussion, date, room and cast before committing the decision. The record stores the decision source, time, witnesses and the owners who agreed where applicable. The save shape gains an optional Association record and a source reference on supper pages. Existing Stop rules and the reader's routing are outside the change. [Outcome and scheduling code](../../hi/src/engine.js) · [Authored scenes](../../hi/src/game-data.js)

## Privacy evidence

| Scenario | Campaign-integrity build | Milestone A |
| --- | --- | --- |
| A private timed commitment from a POV | A later unrelated scene included the private words under its next commitment. | The commitment requires Yash as a witness. A shared timed promise still appears. |
| A side character speaks in an audience-only interlude | The page unlocked the character for contact/encounter and could count as a first meeting. | The page grants neither. A later scene with Yash counts normally. |
| The previous prose is the private supper | The generic previous-turn policy would have reused it outside its scene. | The supper text stays in that scene and the later festival gets the safe programme only. |

The first two tests fail on the exact campaign-integrity build. They have positive controls on the new build. An unsupported writer claim also fails both inside and outside the supper. [Regression cases and mutants](../../hi/qa/run-qa.js)

## Reproduce

Run from the candidate checkout with its normal dependencies. Build the baseline preview in a separate checkout of the recorded base commit. Keep the baseline build separate from the historical shipped pages in `hi/releases/`.

```bash
(cd hi && node src/build.js r2.4.0a && node src/build.js r2.4.0a --preview)
node hi/qa/run-qa.js hi/dist/heat-index-r2.4.0a.html --expect r2.4.0a --baseline hi/releases/heat-index-r2.3.20.html
node hi/qa/campaign-review/repair.cjs hi/dist/heat-index-r2.4.0a-preview.html
node hi/qa/association-flow.cjs hi/dist/heat-index-r2.4.0a-preview.html BASE-PREVIEW.html /tmp/heat-index-may-a
for recording in /tmp/heat-index-may-a/*.recording.json; do
  node hi/qa/run-qa.js --replay "$recording" hi/dist/heat-index-r2.4.0a-preview.html
done
```

The offline May fixture runs real UI commands from May 6 through the May Festival. It uses equivalent scripted replies and decisions on shared paths and explicitly counts the new supper route. The fixture captures writer requests, player actions and full replay fingerprints. Check the recorded prompt sections for the exact accepted callback. Token counts use the game's estimate. Production Claude usage, device rendering and complete media loading need the owner check. [May scenario runner](../../hi/qa/association-flow.cjs)

## Measured requests

The May 6–16 public-route comparison uses the same starting facts, no optional detours, B-03 and B-06 on both builds, and the new supper on the candidate. The baseline has no supper or Association resolution to play.

| Build and pace | Hubs | Scenes | Interludes | Montages | Reader | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Campaign integrity, Daily | 11 | 2 | 1 | 0 | 0 | 14 |
| Milestone A, Daily | 9 | 3 | 1 | 0 | 0 | 13 |
| Campaign integrity, Story Pace | 4 | 2 | 1 | 1 | 0 | 8 |
| Milestone A, Story Pace | 4 | 3 | 1 | 2 | 0 | 10 |

The public route adds one supper conversation. Daily replaces two hubs with direct map openings. Story Pace divides the skipped days around protected events, which adds one montage to this fixture. The public outcome and later programme match between the two candidate pacing modes. The deliberate forged reply costs one retry. The supper prompt is about 3,397 tokens by the in-game heuristic. The festival prompt is about 3,714–3,716 compared with 3,706–3,707 on the baseline. These are offline request counts and token estimates.

## Build identity

| Output | Bytes | SHA-256 |
| --- | ---: | --- |
| Normal QA build | 991,193 | `c7f377e0d24a0a384e7ea48d4d755ef00170711cdff6552579906e727c7cf80d` |
| Isolated preview | 991,213 | `5f6058c1b61eb24d0836cd0cd95b8331f445ceff3f27b5ee6b05862c13bc6b54` |

Node 22 and Node 24 reproduced both HTML files byte for byte. Both ran all 575 QA tests and read, rewound and continued saves in both directions against the campaign-integrity build and the two archived shipped releases. The isolated preview passed all 14 campaign scenarios. The May scenario runner tested eleven paths in both pacing modes, including a save and reload on each. Undo restores the supper before its decision. Separate rollback controls restore the pre-deadline state and the agreed appointment, then settle each exactly once. The replay negative control changed a public choice to private and failed at the corresponding checkpoint.

## On your iPhone

1. Use a **separate Claude Artifact** and the existing `art/` and audio files and asset-store bindings. Replace the duplicate's `index.html` with the isolated HTML. Check for **Association · isolated playtest** and start the May 6 playtest in an empty slot. The preview uses its own device storage and cloud saves are disabled.
2. In Story Pace, help at Tamayura, attend B-03 and look for Tuesday's invited supper. Confirm the public café is closed and the back room opens at 7 p.m. Test public posting with your draft and check whose names appear.
3. Undo at the supper and try private coordination and delay. Start a second slot and pass on the invitation. Check the festival programme on each path. Try the Friday appointment once, then cancel or miss it in another run.
4. Return to title and continue. Check the choice, time, outfits, location art and fallback on the way back. Turn on the replay recorder before the run if you want to share an exact problem.

The preview requires the existing private media bindings and Claude sampling permission. The offline bundle uses repository art stubs. [Media requirements](../VERIFICATION.md#L91)
