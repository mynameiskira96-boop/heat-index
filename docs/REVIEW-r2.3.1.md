# REVIEW r2.3.1 (Codex r2.3 / r2.2.9 production recheck: NO-GO, 18 Nov 2026)

Every finding was reproduced from Codex's notes first, then fixed. The foundation milestone stays **open** until Codex rechecks these.

| ID | Fix | Test | Mutants |
|---|---|---|---|
| R23-SV1 (high) | `io.js` `loadSlot`: a device copy takes older pages from the cloud only when the head's write id equals the copy's `meta.hw` and the seed matches; otherwise the gap stays (`logGap`) and the next save asks the player. A device game never joined to the cloud (a new game started offline in an occupied slot) is no longer set aside for the cloud game by its save number: it opens, and its first save meets the conflict card. | H22-SV1 (different and same seed; new offline game) | M594, M595 (M495 retargeted) |
| R23-SV2 (medium) | A forced save writes the chosen copy without its old `logCut`/`logGap` marks; `cloudLoad` never carries a `logGap` (a cloud read is judged by its own pages). | H22-SV2 (incl. an old mark injected into a cloud copy) | M596, M597 |
| R23-IC1 (high) | `vnCG`: when no picture is allowed now (a stop, a child near, a new scene, the setting off), every cutaway is removed at once (`cgClear`), fading copies included, and its picture unbound so a late load lands nowhere. A fade happens only between two allowed pictures. | H22-IC1 (Motion **on**: Stop turn, child near now) | M598 |
| R23-IC2 (medium) | The Menu setting handler calls `cgSync()`: Off removes the cutaway at once, without a redraw. | H22-IC1 (through the real Menu) | M599 (M434 retargeted) |
| R23-N1 (medium) | `numMissed` reads the same clauses, the same owner (`numOwner`) and the same receiver rules as the swap check; it speaks only for a clause showing a completed hand-over (present or past verb, not a bare imperative) of her number to Yash that `numClause` refused. Requests, hopes, promises, refusals, questions, another pair's exchange and another speaker's own contact stay quiet. | H22-N1 (12 cases incl. Codex's 9) | M592, M593 (retargeted), M600, M601 |
| R23-N2 (medium) | Negation is checked per clause, so a "don't" elsewhere no longer hides a hand-over; "puts" counts. | H22-N1 | M593 |
| R23-DOC1 (low) | `ADDED['r2.3']` records `log[].unk` and the save-identity rule. | (compatibility gate) | — |

Gate: 451/451 tests · 580/580 mutants · baseline r2.3 PASS both ways · Node 22.23.5 (267 s) and Node 24.22.3 (290 s) · SIMS PASS.

Codex's note on the debug trail is accepted: it keeps the last 10 calls and no starting state, so it cannot record a whole Days 1–3 run. A replay recorder is planned in BRIEF-STATUS (foundation item F7) before asking the owner to play.

Not verified: a physical iPhone; the conflict card met at load; a live writer.
