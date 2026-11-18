# REVIEW r2.3 "Clean slate" (owner brief "finish a reliable game", 18 Nov 2026)

The first code step of the brief: one proven history per save slot, and the first facts pilot (numbers and home access) through the one apply step with no silent drops. No new model call, no prompt growth beyond one line when something was not kept.

| Part | Where | What it does | Test | Mutants |
|---|---|---|---|---|
| Clean save break | `io.js` `doCloudSave` | A normal cloud save joins the cloud copy only when the head's write id and the game's `meta.hw` both exist and match (and the save number matches). A head or a game without an id is unproven: the "Newer game elsewhere" card, the player's choice. r2.2.8 still joined such saves by save number. Recovery (`fillGap`) already needed the id. ENGINE-BASELINE v1.3 records the rule. | H21-SV1 | M588 (M559, M22 retargeted) |
| Numbers pilot | `engine.js` `numMissed`, `applyReply` | When the page shows a number changing hands with the one woman here (number/contact/LINE/QR + a hand-over verb, not an ask, promise, refusal or "later") but the swap check refused it, the turn stands, and the game says so: `r.unkept`, a "⚠ Not kept" status line, a toast, log-only `log[].unk` with the reason and the line. | H21-N1 | M589, M592, M593 |
| Homes pilot | `applyReply` `@PLACE` | Walking into her home uninvited is refused out loud the same way; the scene stays where it was. | H21-H1 | M590 |
| Writer told | `continuitySection` → `unkeptLine` | The next prompt carries "NOT KEPT LAST TURN …: Airi's number: Yash does not have it / her home: not invited, the scene stayed at …", so the story repairs it on the page. | H21-N1 | M591 |

Gate: 447/447 tests · 572/572 mutants · baseline r2.2.9 PASS both ways · Node 22.23.5 (267 s) and Node 24.22.3 (272 s) · SIMS PASS.

Not done here (needs the owner's play first): replay tests built from the owner's Days 1–3 run (debug trail), and extending the pilot to plans, purchases and quests (the brief: only after the pilot proves itself in play).

Not verified: how often the number pilot speaks up in real writing (false alarms or misses); the conflict card's wording when an unproven head is met.
