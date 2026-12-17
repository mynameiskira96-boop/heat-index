# Heat Index r4.0 "Subtract": what was done (beta, 9 Dec 2026)

*(History: superseded by r5.0–r5.2. Kept for the reasoning behind the deletions.)*

Owner, 9 Dec 2026: "not seeing simplicity anywhere… question everything you have done so far." r4.0 replaces the additive r3.4 path. The frozen safety core and every safety tag are untouched.

**Beta:** r4.0.0 (version 1796826849-558a, index.html sha256 e213edcf…84ad, read back). Live was still r3.3.1. **Branch:** `r3.4.0-beta` (commits "r4.0 step 1" to "step 5d"). **A new game is required** (schema 34).

## Why (the r3.4.0 Day-1 trail)
Each past problem got a rule, a tag or a check, so the writer wrote cautious, manufactured scenes. Seen on Day 1:
- A turn budget cut A-01 off just as Raghav arrived.
- An engine "hub" wrote template prose and printed raw engine notes.
- Glimpses ignored where Yash was.
- Side-cast moods were resent every turn (Genda's boiler in 8 of 8 turns).
- Options were hardcoded (hub routines, event "Branches", the prologue's fixed menu).
- Promises nagged through "Next:".

## What was deleted
1. **Hubs.** Free time is the map. Deleted: hub screen, hub events A-02 and B-01, routines, hub thoughts, glimpses, and the association-day hub branch.
2. **The promise verb.** Promises are `@MEM kind=promise`; nothing nags through "Next:" any more.
3. **Unused writer tags:** GROW, LEARNS, SHOW, CHRONICLE, UNPLAN, none of which appeared in 138 real replies. Deleted with everything that only served them, including the "who was shown a text" field and same-turn learning.
4. **One prompt shape:** CORE, NOW, INTIMATE (charged only), CAST, GATE PACKET, STATE, BEAT, MEMORY, LAST TURN, then the player's move.
   - Deleted: USED THIS SCENE and its chain (including the Lab's stored past scenes), THIS TURN, TURN LAWS, DIRECTOR NOTES (folded into BEAT), and the turn count with "this is the last turn".
   - Deleted from event data: the 19 "Branches" lists and the prologue's fixed options.
   - Side-cast moods go out on a scene's first turn only.
5. **Tests:** one command (`npm test`, 18 suites). Every check that needed the previous release's engine is gone; the "older save refused" check is kept once.
6. **Source:** version tags and review references removed from 932 comments; the code is proven identical.
7. **Docs:** LEAN-AUDIT-r3.1.0, REVIEW-RESPONSE-r2.11.2, REVIEW-RESPONSE-r3.3.0 and RCA-DAY1-r3.4.0 deleted; history is in git. AGENTS.md and ARCHITECTURE-OVERVIEW are up to date.

## Where I changed my own plan
- **Prompt size targets were wrong.** I had set ≤8k for a plain scene. The frozen safety core (~2.3k) and each woman's canon card (~1.7k) make that impossible without gutting canon.
  - Result: plain −12%, heat −12%, four-woman night −10%, measured against r3.4.0 beta1.
  - The size ceilings are lowered to the new sizes plus 8%, so growth now fails the size check.
- **Rituals were not folded into the schedule.** Folding them would thread a new field through four presence functions, which is more code, not less. They stay as data plus one function; a test now fails if any ritual pattern stops matching a real schedule line.
- **@NUMBER is kept.** It is the only way phone numbers get swapped, and no page button exists for it.
- **The 17 test files were not regrouped into 3 suites.** The real rot (old-engine checks, wording pins, a suite nobody ran) is gone; regrouping is a later, zero-player-impact tidy.

## Checked
- Build, syntax, all 18 suites, the 122-day world audit and the four browser tests pass.
- Prompt ceilings hold, and the shipped code is proven identical to the source.
- **Day 1 on the real page with a stand-in writer:** train → lobby → Room 304 → waiting → the welcome dinner → Day 2. Every scene page was writer text, with no engine prose and no errors; prompts were 7.4–9.3k.

## Unverified until iPhone play (at the time)
- Whether the prose actually feels less manufactured with fewer rules.
- Whether the writer ends scenes at good moments without a turn count.
- Whether options vary between playthroughs.
