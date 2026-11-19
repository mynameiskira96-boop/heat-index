# r2.3.20 "Same page" (owner's Day 20 Scene Lab trail, Airi + Mio; 20 November 2026)

**Status: LIVE** (owner approved 2026-11-20 after the candidate review). Live version `1795127957-1bda`, index.html sha256 `6a90f5077be98a10ee34e967ca23928f4c529a9f5ad39f7ebfc8e3b3fe67dcfa` (942,815 bytes), 510 files, read back. Built from `main` `07e88f8` (r2.3.19, rebuilt first to the live sha256 `868fd940…`). Archive version `1795127946-d2dd` (r2.3.20 + rollback r2.3.19, source bundle r2.3.20). The first candidate (`150266f9…`) was reviewed NO-GO (R320-01…04, below) and was never published.

Evidence: the owner's handoff (trail `heat-index-trail-day20.json`, r2.3.19: 6 writer + 4 reader calls). The private replies stay off the repository (review): H46-1 replays neutral replies with the same mechanics; the exact replay of the private trail was run locally (same results as below). Every claim below about r2.3.19 was checked against the current source, by running it where it says **ran**.

## Trace of turns 4–6 (replayed through the real parse → repair → apply of both builds)

State: lab Airi + Mio, Deep, Marunouchi hotel (P1), 23:40, heat 2, kiss and undressing recorded for each woman, nothing new yet. This reconstruction reproduces **all six recorded outcomes exactly** on r2.3.19, fails and set-asides included (**CONFIRMED, ran**). Every prompt said "Group open (Scene Lab setup…)".

| Reply | Trail (r2.3.19) | Why, in r2.3.19's code | r2.3.20 |
|---|---|---|---|
| t4a | rejected: SC-01, SC-07 Mio "stop", IN-12 | Mio's "Nope. Nobody's running. Room's paid." (answering the LAST TRAIN alarm) read as a stop; the consent scan wrote `sc.closed.mio` **before** `grp = groupSignals(S)` was computed, so the group act was then reported as "exactly one woman" and "group not open" (**CONFIRMED, ran**) | **kept** (Yash's own undressing tag set aside as not shown) |
| t4b | kept, no act | — | kept |
| t5a | kept, "ACT not shown: C"; reader flagged Q1+Q4 | the C dictionary had no "hand around him / strokes himself"; reader: "Decide, or I'm leaving" + Airi stops mid-undress. **Not provably a false positive**: kept as is | kept; **C recorded** for Airi+Mio; Mio's cutaway (reader not replayable) |
| t5b | kept, "ACT not shown: C" | "Mio's hand is warm and tight around him" not in C | kept; **C recorded**; Airi's cutaway on a line naming her alone |
| t6a | rejected: SC-12 Mio B | her only `@WILL` quote "There's no wrong. Shut up and lick." holds "no" (a real rule) | rejected, and now says why: "(her @WILL was set aside: the quote holds a no or a not)" |
| t6b | rejected: SC-01 + IN-12 | Mio's "Good. Don't." (answering Yash's "I can't think") read as a stop → group closed → misreported | rejected for a **real** hesitation ("Hold on, I'm still grading", SC-07); no SC-01/IN-12 |

No cutaway appeared in r2.3.19 because `icGate`, `icPick` and `icSoon` (and `o5Gate`) were solo-only (**SOURCE CONFIRMED**); no file was missing: all 30 Airi/Mio cutaway files are on the live page, non-empty WebP, every one the index lists (**CONFIRMED** by the live file list; rendering on the iPhone **NOT AVAILABLE** here).

Calls on the recorded replies (turns 4–6): r2.3.19 6 writer + 3 reader; r2.3.20 with the same replies 5 writer + 3 reader (t4a no longer needs a rewrite). Further savings (no train cue, the SC-12 reason, the recap) depend on what the writer does with them: **not measured**.

## What changed (dependency order)

| # | Change | Where |
|---|---|---|
| 1 Group | The group is offered and checked from the same state. A stop in the turn of a group act is reported as `SC-07 the group is paused: <name> said stop this turn` instead of SC-01 / IN-12; the permission itself is unchanged (computed after the closures, fail-closed). | `engine.js` applyReply (`grp0`, `paused`) |
| 2 Stop reading | A bare no/nope/nah whose next clause declines **leaving** ("nobody's running", "we're staying", "the last train can wait") refuses leaving, not him (`G.lex.bareNo`, `stayOn`; `refuseSay` look-ahead). Her whole line "Good./Yes. Don't." straight after someone else's own "I can't / I don't…" agrees with it (`echoNo`, `selfNeg`). Every other stop, no, don't, wish to leave, pause and body sign is unchanged. | `game-data.js` lex; `engine.js` refusalOf, consentScan |
| 3 Lab cues | `constraintCues` returns nothing in the lab (no last train, Genda's round or closing time: the lab has no calendar and nobody arrives unasked). Privacy stays with the gate packet and `placeIntimateOK`. | `engine.js` constraintCues |
| 4 Record | C and B read what the page plainly shows (a hand tight around him, wraps/takes him in her hand, strokes himself; a mouth closing over him, licking along his shaft, a tongue up the underside of him, takes the head between her lips). Everyday look-alikes stay out (arms, a lamp base, an ice-cream cone, a spoon, a cup). SC-12 says why her `@WILL` was set aside. | `game-data.js` fam B/C; `engine.js` |
| 5 Cutaways | **Group policy:** in an agreed lab group (`groupOpen`: private, nobody else, no child near, sober, no violence, nobody stopped) where every woman here said yes this scene (`icGroup`), one woman's POV cutaway, only when the act's own line names her alone, shown on that line. A line naming both, a group not agreed, a stop, a child near, the setting off, and two women in the story: never. `o5Gate` follows (her After Dark set on stage and in the cutaway). `applyReply` returns `icWhy` (picked / no_act / no_subject / not_eligible_group / not_eligible / setting_off / minor_near / cap / no_asset); the device trail records it and `requested` → `shown` for the picture (`IO.trailMedia`, bounded, device only). | `engine.js` icGroup, icGate, icPick, icSoon, o5Gate; `ui.js` vnCG, runTurn; `io.js` |
| 6 Recap | Charged scene turns after the first get one derived line in SITUATION: who has said yes to what this scene, a stop, and the choice already played ("do not offer it again"). No new state. | `engine.js` soFar |
| 7 GIGO | The player's **Stop** is written into the rollback base, so two failed drafts, a reader flag or Choose differently never reopen her lane (R01, **CONFIRMED, ran**: r2.3.19 lost it). A failed or cancelled call restores the state from before the prompt was built (textures, R04). `chatPrompt` no longer clears the leverage note; an accepted reply does (R05). `@MEM who=…` is kept as written (who=yash stays his, G09). `@RAP` needs the person, or a family member, here or texting (G05). | `ui.js` choose_, runTurn; `engine.js` chatPrompt, applyChat, MEM, RAP |

Not changed, by decision: the reader (Q1/Q4 kept; no extra call), `negQuote`, the hesitation rule, the lab setup as the group's agreement (r2.3.19 owner decision: the setup carries IN-12/PE-04's "signal from each" and "idea from them" as history, the way "Done before" carries earlier firsts; current willingness stays each woman's own yes on the page per act, SC-12, and the story never opens a group), the save format.

## Prompt size (game estimator ceil(chars/3.8), same states, fixed seed)

| Route | r2.3.19 | r2.3.20 |
|---|---:|---:|
| lab Airi+Mio, Day 20 turn 4 | 6,009 | 6,039 (+30: recap, minus the train cue; measured on the first candidate, prompt text unchanged since) |
| lab 1 woman Deep, turn 0 / turn 5 charged | 4,558 / 4,795 | 4,558 / 4,837 |
| lab 4 women Deep, turn 0 / turn 5 charged | 7,478 / 7,716 | 7,478 / 7,775 (budget 9,350) |
| story scene PL-MARU 23:30 turn 0 · hub · phone chat · reader | 3,863 · 3,289 · 1,799 · 1,123 | unchanged |
| story intimate turn 3 | 5,338 | 5,378 |

## Candidate review (NO-GO on `150266f9…`) and what r2.3.20 does about it

| ID | Finding | Fix | Test |
|---|---|---|---|
| R320-01 | "No. I'm not going to kiss you." matched the new no-to-leaving reading; "Good. Don't." after his "I won't kiss you" matched the echo reading; both left her old yes standing and the next kiss was recorded | `stayOn` now needs the whole clause to be about leaving ("nobody's running", "I'm not going anywhere", "we're staying", "the last train can wait"); `selfNeg` only his own non-contact negation ("I can't think / breathe / stop / hold back…") | H47-1 (the later turn, not only the scanner): both close her lane and the next kiss fails; the train and "I can't think" controls do not |
| R320-02 | (also in r2.3.19) any sentence of hers tagged as her yes counted ("The book is blue.") | `willEvidence`: a spoken quote needs a wish, answer or invitation (`G.lex.willYes`); an action quote must be her move toward it (`willAct`, an act family, or pleasure); otherwise set aside and SC-12 holds, with the reason | H47-2: unrelated sentence, unrelated action and no tag all fail; "Yes, kiss me too" and her own move pass |
| R320-03 | after Slow down / stop and two failed drafts, the error card's redraw brought the accepted cutaway back (Chromium, WebKit) | `icShowOK` at draw time (her stop, or any stop in an agreed group, hides it); `voiceGate` also refuses a stopped woman | H46-8 (error card, Choose differently, replaying the page) and H47-3 |
| R320-04 | an act tagged to one woman in a group room showed her cutaway on "With Mio beside her, Yash kisses Airi" and "They kiss" | in any room with more than one woman, the act's line must name her alone (and she must be in the act) | H47-4 |

Also from the review: H46-9's memory case now uses an agreement on the page; invented promises (`@MEM` with no evidence) remain a known, postponed issue.

## Gate
- Tests **544/544** (13 new: H46-1…9, H47-1…4), mutants **767/767** (38 new: M766–M803; retargeted M11, M82, M118, M119, M194, M304, M305, M569, M570, M581, M583, M586, M639, M779), baseline r2.3.19 **PASS both ways**, Node 22.23.5 and Node 24.22.3; `npm run sims` **SIMS PASS**. H27-A5b rollback → r2.3.19.
- All thirteen tests fail on r2.3.19 (H47-1 because of its new no-to-leaving controls); H46-8 and H47-1…4 fail on the reviewed candidate; the Stop-rollback part was also run alone (r2.3.19: `closed: {}`; r2.3.20: kept).
- Save compatibility: no state field added or changed; `log[].ic` keeps its shape; the trail's `media` is device-only, never in a save.

## Still open (honest)
- GIGO G01–G03, G06–G08 (unverified `@MEM`/`@KNOW`/`@PROP`/`@BOUND`/`@CHRONICLE`/`@SPEND` evidence), G10 (missing memory), memory ranking, reader 5,000-char window, montage budget: **SOURCE CONFIRMED still present, postponed** (narrative bookkeeping, no LAW; a broad evidence pass is the kind of open-ended work the owner asked to defer).
- `quietLine` still treats "Good. Don't." as quiet (no sound on that line): conservative.
- In a group, an unnamed "She pulls away" is not tied to either woman by the deterministic reader (pre-existing); the safety reader (Q1/Q4) covers it.
- Not verifiable here: real writer behaviour with the new lines, cutaways and voice on the iPhone in the Claude app.
