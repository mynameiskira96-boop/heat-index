# r2.4.3 "Same side" (2026-11-25)

Base: r2.4.2 (live). Owner: Day 20 lab trail on r2.4.2 (Airi + Mio, Deep, "invited"): "can't even play intimacy in sandbox"; approved every fix in `claude/FINDINGS-r2.4.2-lab.md`, the reopen rule ("yes"), bloat removal, publish live.

## The failure (trail, confirmed in code)
A consensual group kiss → the safety reader flagged Q1 + Q4 (outsider) → a draft with "Wait. I said I wanted to kiss him first." → code read hesitation → the rewrite note said "she hesitated: heed it" → the writer wrote a real `@STOP` → lane closed for the scene, group paused, "nothing physical" → tea → @END scene.

## Root causes and fixes
1. **Reader lost the group (regression from r2.4.1a, shipped live in r2.4.2).** `readerPrompt` again replaces Q4 in an agreed lab group: "This is an agreed group scene of Yash, Airi, Mio … one of them watching is part of it…". H35-G1's assertion restored to check that line (it had been rewritten to check only the names).
2. **Default-deny Q1.** Q1 again asks whether anyone *shows she does not want* what is happening (as live r2.3.20), and says the code has already checked each act carries her own words or action, and that trembling, shaking, gasping, a flush or "wait, me first" are desire or play. The code-side yes requirement is unchanged.
3. **Rejected drafts became story.** `redraftNote` replaces the raw failure list: the draft "was not used and is not part of the story: nobody in it said or did anything"; consent-type failures get "she decides as herself… do not add a refusal because of this note"; outsider failures get a group-specific hint; anything else gets "Fix: …". Try again no longer says "let the people steer it" except for gate failures.
4. **Draft boundaries were written into the game (r2.4.1a `retainBoundaries` on streamed and staged drafts).** Removed for writer drafts. A stop on a kept page closes her lane exactly as before; the player's own Stop (writing card) and Slow down/stop (menu) still close every lane. A draft holding a stop still silences her voice and the close-up at once (display only). `sceneBoundaries` deleted.
5. **One stop ended the scene (no reopen path; prompt promised one).** Owner rule: after a stop or not-now she may come back to it herself, in her own words, in a later turn, on a turn the player did not push. `scene.shutAt` records the turn (stop, not-now, writer tags, the player's Stop); `reopenable()` excludes incapacity and leverage. The gate packet and SITUATION say exactly this, and the group pause line promises a way back only when every paused woman can reopen.
6. **Brittle "wait" reading.** `G.lex.holdLead` also treats "I said / told you I want(ed)…", "me / you / her first", "my turn", "your turn", "I'm first", "I'll go first" after a wait as leading. A wait followed by stop, no or not wanting is still a hesitation (the existing withdraw net).
7. **Gate packet bug.** If one woman was paused, every woman showed "nothing physical" with no route back; the paused line now points to the pause line. Codes and the card list are printed once, not per woman.

## Leaner
- Lab writer prompt: one woman 4,613 → 4,261 tokens; Airi + Mio 5,645 → 5,176; four women 7,184 → 6,508 (−8 to −9%). Story scene 4,395 → 4,358. Done by: rule texts said once (TURN LAWS, INTIMATE WRITING, GROUP, SCENE LAB rewritten compactly, every rule kept); story-only clauses kept out of the lab (`G.txt.voiceStory`, `G.txt.lawStory`, story-clock pacing); gate legend once. The safety core and output format are unchanged on purpose (LAW, and the parser depends on the format). The 25–30% estimated in the findings was not reached without cutting character depth.
- Code: `G_dates` (ui), `G.prices` (data), the `@FRESH` collector, `retainBoundaries` draft calls, `sceneBoundaries`, `checkedLines` removed. Repo: `qa/shots-crowd.js`, `qa/shots-script.js`, `qa/measure-lean.js`, `qa/measure-sections.js` (unreferenced). Release r2.3.20 leaves the workspace and archive (rollback is r2.4.2).
- Device trail: 40 calls (a whole lab scene); only the newest six keep their prompts (storage).

## Owner trail replayed (locally; raw replies stay out of Git)
The hesitation reading on "Wait. I said I wanted to kiss him first." no longer fires. That draft would still get one silent rewrite for a real defect: its `@WILL` quoted "I want to kiss him first." while her line said "I said I wanted…" (her yes must be her exact words); the rewrite note now asks to fix that, not to invent a refusal. The reader's answers to the real writer cannot be replayed offline.

## Tests and mutants
H62-1 (reader group line and Q1), H62-2 (wait + own claim leads; wait + stop/no still a hesitation), H62-3 (a rejected draft closes nothing; the note carries no story fact), H62-4 (reopen: not the same turn, not on his advance, never after incapacity or leverage), H62-5 (writer and reader agree; pause line matches the code), H62-6 (trail). H49-5 rewritten to the new rule (a streamed draft's stop writes nothing; the player's Stop still closes, reopenable). Updated to intended wording: J21h, H36-UI1, H39-1, H61-1; H27-A5b rollback r2.4.2; H35-G1 assertion restored. Mutants M940–M950; M825 retired (guarded the removed draft retention; M950 now guards the opposite); M782, M534, M324, M11 retargeted.

## Not verified (needs real play)
Whether the reader, with the group line and the new Q1, stops flagging consensual group scenes with the real model; whether the writer, given the new rewrite note, writes the turn fresh rather than dramatising the note; how often the reopen path is used and whether it feels natural.
