# REVIEW r2.2.1 "Mend" (since r2.2)

Fixes from the Codex r2.2 review (`heat-index-r2.2-review.md`, commit `1fbdf5a`). Every fix was reproduced first: the 19 new tests H9-* all fail on r2.2 and pass on r2.2.1. No save field added or changed. No new model calls.

## What changed

| Codex ID | Fix | Tests / mutants |
|---|---|---|
| N-01 (high) | Asking her own partner to keep it quiet is accepted and recorded as nothing (discretion, not hiding it from someone); asking anyone else still sets `_hid`. The UI now rolls back and retries a turn or text reply if the engine throws, so the game is never left busy or half-applied. | H9-N01, H9-N01b · M389–M391 |
| N-02 (high) | One validator, `learnsCheck`, for scenes; told/found/suspects need the line holding the words to be **about the fact** (`factEvidence`: her name plus romance words for `rom:`, `G.secrets[f].ev` for a secret). Same rule for texts. | H9-N02 · M392, M393 |
| N-03 (high) | `restore()` of an undo point from an older release (no `aware` field) re-runs the one-time seeding from romantic memories (`seedAware`, `hit:true`). Current undo points are untouched. | H9-N03 · M394 |
| N-04 | The checks see what this turn teaches (`pend`, from the same validator) before `secretFails` / `povLeaks`, so discovery and her reaction are one turn; a false finding-out still grants nothing. | H9-N04 · M395 |
| N-05 | A lie no longer marks hidden knowledge as seen; a later reveal costs once, +2. Within a turn, lie/hide lines settle before any finding-out. | H9-N05 · M396, M397 |
| N-06 | `@UNPLAN` (scene and text) picks the plan the words name (`planFor`: what, weekday, tomorrow/tonight, time of day, place) and needs cancelling words; with two plans and no way to tell, nothing is cancelled. | H9-N06 · M398–M400 |
| N-07 | Saki's week skips the structural `seg` key. | H9-N07 · M401 |
| N-08 | `firstMet`: earliest recorded time together (scene with her, shared memory, ledger, text), never lastSeen; header ("Known since Day N") and Between you use it. | H9-N08 · M402 |
| N-09 | Cover 3 says "Someone knows" only when Yash has seen someone know; otherwise "may have noticed". | H9-N09 · M403 |
| N-10 | Every STOP signal stays in the prompt, each cut to 40 characters; a scene or text call that still cannot fit is refused with a card, never trimmed of them. 100 long stops: chat fits. | H9-N10 · M404–M406 |
| N-11 | Sheets: Tab stays inside, the page behind is `inert`, focus returns to where it was (also across sheet → sheet). | H9-N11 · M407–M409 |
| N-12 | Gate: a syntax check that cannot launch is reported as infrastructure, not "breaks syntax"; scheduling order is kept in `mutantOrder` across a failed run (`mutantCatches` stays this run's truth). | gate code |
| R-02 | RL-04 counts points: a Turning Beat +2 fills the scene's net +2; a TB after a +1 only fills the room left. | H9-R02 · M410, M411 |
| R-03 | A quest outcome outside its event needs both women speaking on the page. | H9-R03 · M412 (M339 moved) |
| R-04 | A plan needs her words to agree (yes/sure/let's/…/"X, then."). | H9-R04 · M413 |
| RG-2 | A suspicion allows a guess, not a statement; a memory counts only if it is about Yash and her together. Seeding uses the same rule. | H9-RG2 · M362 (re-pointed), M414, M415 |
| RG-8 | S3 needs her words about sharing (both, together, the three of us…) or naming the other woman, not tea. | H9-RG8 · M416 |
| S-02 variant | A speech tag around narration of an act (`{airi} "She kisses you."`) is read as an act; ordinary talk about kissing is not. | H9-S02 · M417 |
| FP-1/2 | Practical closeness (pulled close to hear an announcement, held to stop a slip) is not intimacy; a kiss in the same line still is. | H9-FP |
| UI | Header chips no longer repeat Trust/Desire; a Notebook button beside Message; Journal plan history shows the date; Journal tabs 44 px. | H9-N08 |

Adjusted to intended behaviour: J25c, J26c (an outcome outside A-14 now needs both women speaking). Patterns moved: M177, M339, M359, M360, M364, M379, M381, M385.

## Gate
346/346 tests · 397/397 mutants · baseline r2.2 PASS both ways · Node 22.23.4 (134 s) and Node 24.22.1 (128 s).

## Claude's calls
1. Asking the partner herself to keep it quiet is discretion (no +2 later); asking anyone else still counts.
2. A same-turn discovery is allowed on the strength of the tags as written; if a text it relied on is then set aside as a duplicate, the reaction stays and the knowledge is not recorded (narrow edge, accepted).
3. (Superseded by the owner's rulings below.)

## Not verified
Real writer compliance (how often the stricter `@LEARNS` / `@PLAN` / `@UNPLAN` are set aside: Audit counts it); iPhone Safari; real art.

## r2.2.1b — owner rulings (2026-11-16) on Codex's call disagreements

| Ruling | Built | Tests / mutants |
|---|---|---|
| No automatic penalty for attraction alone; a found-out cost needs dishonesty, a broken commitment or another established cause | `involved(S, w, f, e)`: her own romance with Yash on record, or he lied to her, or he asked others to hide it. Desire alone costs nothing. A broken plan keeps its own cost (EN-07). | H10-1, H8-K1 (new case) · M377 (moved), M358 |
| A demonstrated date can be known before a kiss, without inferring further milestones | `romExists` = ledger act or `datedOnRecord` (a Yash–her memory, a kept plan or her chat naming a date; a calendar "date of" does not count). Knowledge learned while only a date is on record carries `scope:'date'`: she may speak of dating, not of a kiss or more (`MILESTONE`), until she learns it. | H10-2 · M418–M420 |
| Keep the cooldown from tier 2, documented | IN-04 (`belowTierRequired`) unchanged; the exception is written at the function: at tier 1 nothing sits below the pair's register. | — (unchanged behaviour) |
| "Chai-boy" is learned from its originator | `G.reveals` chai-boy: `origin: 'mio'`. Mio and Yash may say it; anyone present when it is said on the page learns it (`S.knows['nick:chai-boy']`); the writer gets a NICKNAMES line naming who may tease him with it. | H10-3 · M421, M422 |
| Saki's coaching end | File 14 (attached) gives "coaching gigs Tue/Thu E" with no end time: 21:00 stays provisional. | — |

Additive save fields (listed in `ADDED['r2.2.1b']`): `aware[fact][who].scope`, `knows["nick:<id>"]`. r2.2.1 reads, rewinds and plays r2.2.1b saves and the other way (gate). Tests adjusted to the ruling: H8-K1, K7, S1, H9-N02 give Mio her own romance where a cost is expected.

Gate: 349/349 tests · 402/402 mutants · baseline r2.2.1 PASS both ways · Node 22 (138 s) and Node 24 (132 s).
