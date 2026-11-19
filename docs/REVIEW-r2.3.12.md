# r2.3.12 "Lab sanity pass" (2026-11-19)

Owner on r2.3.11: "Why: unknown family undress", another stop nobody said, faces that don't match the pose, "unplayable"; asked for a sanity check of what is passed to the writer and of expressions, poses and cutaways.

## Sanity check of the lab prompt (what the writer was given)
- **No legend for act codes.** The contract said `@ACT yash,id fam actword` and the gate packet listed families by name ("core, foreplay, undressing…") while "Done before" used codes (A, B…). The writer guessed "undress". Now the gate packet writes `A = core, foreplay, undressing, touch under clothes` for each family and the contract says to use the code; a plain word ("undress", "oral", "sex"…) or swapped arguments are read as the code (`G.lab.famAlias`, `famCode`) and then checked like any act.
- **Story material in a story-free mode.** Her story card (the rift with Mio, Tamayura, fear, quests, sharing stance, cover), Yash's MEXT/rent/family card, the family PEOPLE section, FACTS (purse, standing, aptitudes, clues), PHONE, Jaipur time, nearby place codes, arc and day number, and a MEMORY line of seeded "firsts all on D19". All replaced or removed in the lab: a lab card per woman (`G.lab.who`: who she is and how she talks, from canon §1/§4), a short Yash (`G.lab.yashWho`), and only the SITUATION line of the continuity section. Airi deep, first turn: 5,434 → 4,826 tokens (more reserve for four women, as Codex asked).
- **The stop nobody said.** Airi's voice stops mid-sentence; "Don't— don't look at me like that" read the first "Don't" as a whole refusal. A stuttered word is now judged by its restart; real stops stay ("Don't. Don't touch me.", "Stop— stop touching me" — both added to the refusal phrases).

## Faces, poses, cutaways
- Close-ups E12 surprised, E15 flustered and E16 crying exist only as close-ups (asset guide). The face square showed E15 (fingertips to lips) over pose P4 (smiling, twirling hair). On stage the face square now follows the pose she stands in (flustered → shy, surprised → excited, crying → sad; `faceMood`); the close-up-only faces stay for the tap-to-open close-up and the close-up beat.
- The close-up beat (`.vclose`) had no z-index and was painted under the sprite: her close-up showed behind her full body. Now above the sprites (below the cutaways).
- Cutaways: the soft kiss close-up and IC selection were checked against the asset key beats; no change.

## Test bench
In the lab the debug trail turns on by itself (last ten requests and replies, this device only), and a refused-turn card has "Export details" to send the exact prompt and reply for review.

Tests: H38-1…H38-4. Mutants M692–M695; M94, M147, M460 retargeted. Gate: one run, Node 22, 501/501 · 672/672 · baseline r2.3.11 · SIMS PASS.

Still open from Codex r2.3.9: SL-02, SL-03, SL-04.
