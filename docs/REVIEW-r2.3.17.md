# r2.3.17 "Withdrawal holds" (Codex r2.3.16 NO-GO, 19 November 2026)

All ten findings fixed; each has a test from Codex's exact inputs and a mutant for each new safeguard. No save-format change, no new model call.

| Finding | Fix (engine unless noted) | Test / mutants |
|---|---|---|
| R316-C01 "Wait" erased before a wish to stop | `leadOff`: "wait"/"not yet" before her direction is removed only when nothing she says after it asks to stop or leave (`G.lex.withdraw`; "don't stop/leave" set aside). `refuseClause` also reads "I want you to stop", "keep your hands off me", "I want to go home", "take me home"... Shared by consent, styling and sound (`quietLine`). | H43-1 · M692, M728, M732 |
| R316-C02 push-back exception too broad | Pushing him back is a lead only onto a named surface (bed, cushions, couch, wall...); "to get away", "tries to escape", "backs away" are stops. | H43-2 · M726, M733 |
| R316-C03 stop on a zero-heat untagged turn ignored | Withdrawal is read on every scene reply once she has said yes or acted this scene; her lane closes, later acts need a fresh yes. The reader is told of an earlier stop this scene. Teasing "stop" before any yes closes nothing. | H43-3 · M734, M735 |
| R316-P01 book cover read as family C | Fingers over/along need her body named (or "along her," as the owner's trail wrote it). | H43-4 · M736 |
| R316-V01 mood glow on a quiet line (ui.js) | `data-mood` is set only when the line is not quiet. | H43-9 · M742 |
| R314-M01 marks kept in inline machine lines and menus found in prose | Every machine line and option is unmarked at the end of `parseReply`, whatever path found it. | H43-6 · M713 |
| R314-C01 cue owned by someone else | A cue is hers only if no other person is named before it in the clause ("freezes at Yash's laughter"). | H43-5 · M714, M715, M737 |
| SL-01 "neither of us wants to join", "join the library" | `groupNo` + neither/nobody/no one/none of us; "join" counts only as joining people. | H43-7 · M738, M739 |
| R315-ACT01 kiss phrasings missed | "meets your mouth with hers", "plants one on your lips" are kisses. Still a dictionary; the reader still reads every recorded act. | H43-8 · M740 |
| R315-ACT02 dropped group act kept the group first | A dropped act restores the scene's novelty list to what it was before that act (group and new-place markers too). H6-S10 now shows its act. | H43-8 · M718, M741 |

Gate (Node 22): 526/526 tests, 719/719 mutants, baseline r2.3.16 both ways, 188 s; SIMS PASS. AGENTS.md now names the gate's real baseline.

Not verified: real writer/reader behaviour; iPhone; Node 24 (not run here).
