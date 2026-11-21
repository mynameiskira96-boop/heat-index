# Heat Index campaign review reproduction guide

Reviewed branch `refactor/heat-index-unified-turn-pipeline` at `f378ab9a6cff3598003a8ec7bc0ca15bf9eef774`. The accompanying [evidence record](heat-index-campaign-evidence.txt) includes the full event and quest inventory, prompt and save measurements, and the original observations. The [offline runner](../../hi/qa/campaign-review/run.cjs) checks the recorded actual and intended result for 14 defect scenarios. It uses neutral scripted replies, a fresh browser context for each suite, and simulated storage.

## Reproduce from the feature branch

Run these commands from the checkout root on Node 22 or 24. The art preparation command creates local placeholders from the tracked manifest. The runner checks where the game points the renderer and does not load production images. The dependency install uses the existing lockfile. After setup the probes use no network, Claude calls, production cloud, or real saves.

```sh
node tools/prepare-art.js
npm --prefix hi ci
npm --prefix hi run build
npm --prefix hi run build -- --preview
node hi/qa/campaign-review/run.cjs hi/dist/heat-index-r2.3.20.html hi/dist/heat-index-r2.3.20-preview.html
```

| Build | Bytes | SHA-256 |
| --- | ---: | --- |
| Normal | 961,032 | `84e3d273a928a84a3193f7e57b2e8fc1c1b8d99b1626df3f204efe85ba2fba17` |
| Isolated preview | 961,052 | `63b1d991405082c58048dcfbb4d2c1dadacae3c124b3e62e86c96dfafe6395f8` |

The runner exits successfully only when it observes all 14 documented defects on these exact builds and the comparison cases pass. Its JSON includes the actual and intended results, the scheduler matrix, successful controls, and synthetic prompt timings. Timing values vary by machine. The build check keeps a later gameplay fix from being confused with an attempt to reproduce the old finding.

To repeat the existing opening and May smoke tests, storage measurement, and seven focused controls:

```sh
npm --prefix hi run check
npm --prefix hi run sims
node hi/qa/measure-save.js hi/dist/heat-index-r2.3.20.html 20 60 85 120 160
node hi/qa/run-qa.js hi/dist/heat-index-r2.3.20.html --probe NONE --only 'H49-6|H40-[12]|H50-3|H32-A7b|H29-A7|H50-5'
```

For the last command, check the output for `no mutant: 0 of 7 tests fail`. It runs only the named controls. To provide copyable exact inputs without duplicating replies in two places, the setup functions and draft strings are checked in with each probe.

## Exact conditions and expected results

All fixtures start from `E.fresh(1)`, then set the day, clock and saved seed. Day 1 is April 1. `here` is the list passed to the scene opener. The scripts show complete initial state edits, machine tags, prose and options. The quest, plan, record and relationship probes use the engine functions directly. The map, day advance, save/load and text rendering probes also exercise their normal entry points.

| ID | Starting condition and input | Actual | Intended result or comparison case |
| --- | --- | --- | --- |
| CR-02a | Day 39, 20:50, in Room 304 after a hub, Mio met, Trust 2. On the map choose Wait. | At 21:20, `dueEvents` includes B-03 and the open map offers no Association meeting. | Surface the eligible meeting. Opening a night hub from the same state puts B-03 in its brief and accepts its event option. [Map routing](../../hi/src/engine.js#L1239-L1249) · [Map card](../../hi/src/ui.js#L519-L533) · [Route setup](../../hi/qa/campaign-review/story.cjs#L128) |
| CR-03a | Day 30, 20:45, in Room 304 after a hub, energy 0. Choose Sleep, then Next day. | Enters Arc B on Day 31 without the forced A-24 Match or `C08-ARC-B-OPEN`. | The required handoff plays or an authored fallback records it. At energy 1 Sleep is unavailable and waiting routes to A-24. [Sleep and map transition](../../hi/src/engine.js#L1244-L1256) · [Handoff and date advance](../../hi/src/ui.js#L552-L564) · [Route setup](../../hi/qa/campaign-review/story.cjs#L128) |
| CR-03b | Seed the Day 30 story log with the A-24 opening and the choice “Don’t go to the police. Ask Mio what she wants.” Run the handoff and build the May hub prompt. | Saves the police outcome and includes the police notice. | Select Mio and include her notice. Each of the five plain choices reaches its matching outcome. [Outcome extraction](../../hi/src/engine.js#L1188-L1196) · [Exact log fixture](../../hi/qa/campaign-review/story.cjs#L26) |
| CR-04a | Day 20, 15:00, library, Mio present, all six relationships met and active, quests empty. Fresh scene for each quest. Mio says “The book is blue.” with `@QUEST <id> 1`. | 16 of 17 quests advance on this unrelated text. The evidence record names them. | All first steps require the achievement to be established. The permission quest already refuses this input. [Quest limits](../../hi/src/game-data.js#L362) · [Quest application](../../hi/src/engine.js#L963-L965) · [Sweep](../../hi/qa/campaign-review/story.cjs#L211) |
| CR-04b | Open A-14 on Day 20. Mio says “The shelf is dusty.” with `@QUEST Q-AIRI-1 5 full` and `@END scene`. Commit and close the event. | Quest 5, full reconciliation and Airi can go to Tamayura at night. | Keep the event’s normal step 4 and restriction until reconciliation is shown. Removing the outcome tag from the quiet scene leaves the restriction in place. The shown reconciliation reaches step 5. [A-14 and quest gate](../../hi/src/game-data.js#L430-L433) · [Quest application](../../hi/src/engine.js#L963-L965) · [Three complete replies](../../hi/qa/campaign-review/story.cjs#L99) |
| CR-04c | Day 20 library scene, permission quest at step 1. Submit the step 2 tag with the same book line, Sumire saying “I have not written the letter.”, or Sumire saying “I wrote and signed the letter. Here it is.” | Outcomes are steps 1, 2 and 2 respectively. | Steps 1, 1 and 2. Separate settlement controls preserve approved, conditional and denied based on Exposure at submission. [Letter evidence](../../hi/src/game-data.js#L362) · [Evidence predicate](../../hi/src/engine.js#L566) · [Fixtures](../../hi/qa/campaign-review/story.cjs#L211) |
| CR-04d | Day 20, 15:00, library, Airi and Mio present. Mio says “The notice is crooked.” Include both a Chronicle and an ordinary memory tag claiming “Ren cancelled the inspection.” No such event appears in the prose. | Ordinary memory rejects it. The diary records it and the next scene prompt receives it. | Reject the unsupported entry on both routes. [Memory handling](../../hi/src/engine.js#L941) · [Chronicle handling](../../hi/src/engine.js#L972) · [Exact reply](../../hi/qa/campaign-review/story.cjs#L81) |
| CR-04e | Same notice scene and unrelated prose, pair Bond 1 and Tension 2. Add a Bond increase and Tension repair with the absent evidence “The two made up at the gate”. Repeat with only Mio present. | Bond/Tension become 2/1 with both present and 1/1 with Mio alone. | Both remain 1/2 until repair is established. The offstage control already blocks the Bond change. [Pair updates](../../hi/src/engine.js#L929-L930) · [Exact tags](../../hi/qa/campaign-review/story.cjs#L81) |
| CR-05a | Save and reload Day 20, 60, 120 or 160 at 15:40 with Mio in the library. Seed a shared Day 2 violet atlas memory, open promises, one ordinary memory per later day, and a current phone message asking about “the violet atlas after our argument”. | The memory survives all four saves. The explicit scene query retrieves it. The exact phone query omits it at every age. | An exact relevant phone question should retrieve the eligible shared memory. Generic and paraphrased story queries and generic POV also omit it in this fixture. Shared promises survive and private promises and secrets stay out of Mio’s phone. [Memory selection](../../hi/src/engine.js#L1341) · [Phone prompt](../../hi/src/engine.js#L1889) · [Full save histories and queries](../../hi/qa/campaign-review/memory.cjs) |
| CR-05b | Start on Day 20 with a kept Day 5 Airi river date, no kiss, and Mio told about it. Log 12 newer unrelated kept plans with Saki, then load the copied Day 60 state. | The underlying awareness entry still says `knows`, but the date, projected knowledge and phone briefing disappear. | The acknowledged date and who knows should survive unrelated plans. A shared date memory makes all three checks pass. This probe seeds the old plan via `logPlan` to isolate retention. [Plan history and date lookup](../../hi/src/engine.js#L1636-L1641) · [Fixture](../../hi/qa/campaign-review/memory.cjs) |
| CR-06a | Day 20, 15:00, Mio on scene or on the phone. Yash asks “Can we meet at the library tomorrow afternoon?” and Mio agrees to the library in her own words. Tag Day 21 afternoon with the gate instead. | Both routes save `PL-GATE`. | Refuse or clarify the conflicting record, or keep the actual agreement. Both routes already save `PL-LIB` with a matching tag. [Scene plan validation](../../hi/src/engine.js#L966-L968) · [Phone application](../../hi/src/engine.js#L1841) · [Both exact drafts](../../hi/qa/campaign-review/story.cjs#L45) |
| CR-06b | Day 20, plan pending with Mio at the library that afternoon, Trust 2, no cancellation. Start at the gate at 16:40 with Mio present and close the scene there at 17:00. | Plan disappears, Trust remains 2, no outcome recorded. | Record it as missed and apply the existing Trust consequence. Closing the matched library scene records kept and preserves Trust. [Plan close and expiry](../../hi/src/engine.js#L1102-L1116) · [Fixtures](../../hi/qa/campaign-review/story.cjs#L71) |
| CR-06c | Day 20 library scene with Mio and one open Day 5 promise to return the blue atlas before Friday. Tag Mio’s “I haven’t returned the blue atlas yet.” as `thread=close:m1`. | The promise closes. | Keep it open. “The window sticks.” leaves it open and “Here, I returned the blue atlas.” closes it. [Memory commit](../../hi/src/engine.js#L941) · [Evidence predicate](../../hi/src/engine.js#L1584) · [Exact drafts](../../hi/qa/campaign-review/memory.cjs) |
| CR-09 | Day 20 at 16:50, at the gate with Mio. Type “Go into the library.” The scripted turn starts “At 4:50 p.m., you wait at the gate.”, then moves to the library and ends with `@CLOCK 17:10`. | First caption says 5:10 p.m. The gate and library backgrounds switch correctly. The accepted clock is 17:10. | The gate caption should show 4:50 p.m. Preserve the accepted end clock and place. [Caption render](../../hi/src/ui.js#L1153) · [Complete UI replay](../../hi/qa/campaign-review/experience.cjs) |

## Content gaps and measured limits

- The normal and weekly May simulations stop at Day 61, May 31. The tracked campaign scope ends June 24 with the fire, morning after and epilogue. The 38 scheduled entries all qualify in the seeded matrix. This proves the scheduler can see them with those prerequisites. It does not prove that each is reachable in ordinary play or that each branch is implemented. [Release limit](../../hi/src/game-data.js#L16) · [End screen](../../hi/src/ui.js#L333) · [Volume 1 scope](../DEV-NOTES.md#L33)
- B-03 has a registered event and a quest marker. Ending the event after a neutral reply records step 4. The approved May 6–11 project, Tuesday May 12 supper, lasting consequences, and later callback still require playable content. The weekly scheduling control shows that May 12 is skipped with no extra weekday and opens when a plan is booked. [Event data](../../hi/src/game-data.js#L474-L476) · [Weekly scheduling](../../hi/src/engine.js#L1125-L1132) · [Approved slice](../DEV-NOTES.md#L325)
- Six duplicate neutral drafts pass in the pacing fixture. Repetition guidance appears from the third turn. An idle 40-day fixture does not add character growth, while an accepted grounded event appears in later scene and phone context. These are limits of the tested direction and retention paths. They cannot establish what live Claude usually writes. [Pacing and autonomy controls](../../hi/qa/campaign-review/experience.cjs)
- The historical timing and save results use generated histories, the game’s token estimate, and simulated storage. Live prose, billing, device limits, VoiceOver, iPhone performance, and loading the full production art and audio bundle were outside this review. [Measurements](heat-index-campaign-evidence.txt#L114)

## Original sources needed to write June faithfully

The checkout contains the index, implementation and compressed developer notes. The following originals were unavailable to this review. Request these from the owner’s canon and development projects before defining June’s required beats, branch endings, or clues. The checked-in sources can confirm a high-level date and scope, but cannot settle the details below.

| Priority | Original source | Why it is needed |
| --- | --- | --- |
| 1 | `claude/CAMPAIGN-V1.md`, including approved milestones V1-01–V1-13 | This is the approved release scope. It establishes which June beats must be playable, the fire and morning-after resolution, the epilogue, and which outcomes carry through. The owner’s summary confirms B-09 remains a conversation in Volume 1. [Owner decision](../DEV-NOTES.md#L33) · [Milestone status](../BRIEF-STATUS.md#L74-L75) |
| 2 | Canon 32, **ARCS-B-F**, especially the remaining Arc B and §G | Supplies June scenes, their order and conditions, branch outcomes, and the hearing’s knowledge firewall. The same source defines the fuller Association material needed for its later callbacks. [Canon index](../CANON-INDEX.md#L35) · [Association summary](../DEV-NOTES.md#L325) |
| 3 | Canon 30, **ARC-MAP** | Supplies entrances, pacing, handoffs, family beats and ending intent. Needed to map the optional beats and the main story into June without compressing them into a single finale. [Canon index](../CANON-INDEX.md#L33) |
| 4 | Canon 33, **SPINE-AUTHOR-ONLY** | Required for the exact clue routes, disclosure order, what each person can know, and antagonist timing. Consult in the private authoring project. Only the facts permitted at the current beat should reach the writer. [Canon index](../CANON-INDEX.md#L36) |
| 5 | Canon 31 **ARC-A**, 21 **CALENDAR-ROUTINES**, 20 **WORLD-PLACES**, 10 **CAST-INDEX** | Cross-check the legitimate April outcomes entering May and June, the clue ledger, fixed dates, who can attend, where the story happens, and what places and routines allow. [Canon index](../CANON-INDEX.md#L25-L34) |
| 6 | Canon 11 **CHAR-YASH**, 12–17 **character files**, 18 **CAST-SIDE**, 19 **PAIRS-ENSEMBLE**, and 02 **RELATIONSHIPS** | Needed for personal and pair outcomes, side-character decisions, established knowledge, and family or ensemble consequences. Request the full files or the original June-relevant sections. [Relationship canon](../CANON-INDEX.md#L19) · [Character and ensemble sources](../CANON-INDEX.md#L26-L29) |

The first four are the minimum authoring packet. Pull the supporting canon before implementing any June outcome that depends on those rules, prior events or relationships.
