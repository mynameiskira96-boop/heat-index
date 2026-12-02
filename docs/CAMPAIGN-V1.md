# HEAT INDEX — VOLUME 1 CAMPAIGN MAP ("Closing Time", Apr 1 – Jun 24, 2026; free roam to Jul 31)

Dev-side map from the opening to the first ending. Sources: canon 21, 30, 31, 32, 33 (attached 2026-11-18), files 10–20 (attached 2026-12-02). Built against the owner's brief of 18 Nov 2026 (one complete, reliable game; infrastructure only for proven obstacles). **This file names spine facts for the developer only. None of §3's locked items may enter a prompt, option, Journal line or save before the page has shown it (SP-01).**

## Status (r3.0.1, 2026-12-02)
- **Volume 1 is built end to end** (r3.0.0 "Closing Time"): playable to Wed 24 Jun (`G.cal.playableTo` 85), the June batch, the fire, the morning after, the epilogue from state and the "Volume 1 complete" screen. Design and every logic call over canon: `claude/STORY-V1-EXPANSION.md`.
- **r3.0.1 "Summer":** the world after the fire (dated days), the fire's handoff (it waits for 23:20 and ends an open scene there), B-12 first in the hub, the deed cutoffs, and **free roam to Fri 31 Jul** after the epilogue (July holidays, festivals, the summer break), with the story fields left as the epilogue set them for Volume 2.
- §7's acceptance needs are met in code (the walk from Apr 1 to the epilogue is test t-r300 Z1); "the owner plays from a new game to the epilogue without help" waits for the owner's playtest.

## 0. Decisions (18 Nov 2026, all confirmed by the owner)
- **Fresh game; old saves may be removed.** → r2.3 made a **clean save break**: every save carries its identity from page one; anything without it is never joined to a slot (offered as a backup file only); the legacy save paths are deleted. New saves stay protected; the one rollback release must still read them (additive format).
- **Volume 1 = Arcs A + B**, ending at the fire (Jun 23) and the morning after (Jun 24), followed by a Volume 1 epilogue. Later reveals stay locked for Volume 2. *(2026-12-02: then free roam to Jul 31, no new story.)*
- **First connected story (the slice): B-03 the Association.**
- **B-09 (Airi–Mio–Yash) stays a conversation and a joke in Volume 1.**
- **"Start at Golden Week" goes on the title screen** (a typical Arc A outcome, 31 §6).
- **2026-12-02 (owner): canon is the source, not a script;** Claude builds its own where canon has drifted or doesn't fit, and records each call (STORY-V1-EXPANSION §6, CANON-INDEX Q18–Q24).

## 1. Why this volume
- **Arc A alone** (30 days) gives four women, a glimpse of Haruka and Kaede by name, heat tier 2. Not the six-women game the owner wants.
- **Arcs A + B** (~12 weeks): all six women enter with real stories. Saki and Akari get their first physical windows, and Airi and Mio theirs from April. Haruka and Kaede reach the doors that open in Volume 2. The permission quest gets its answer, and the holdouts' spring fight resolves. The volume ends on canon's own closing reversal.
- **Arcs A–C** would be five months, end on a death and need Haruka's and Kaede's intimacy systems. Too much before the core is proven.

## 2. Main conflict and its Volume 1 resolution
- **Conflict as the player sees it:** the Residence's rules and rent against the arcade holdouts under pressure, with Yash's own conduct clause as his personal risk.
- **What Volume 1 resolves:** that the two problems are linked (A-24); whether the holdouts organise (B-03); whether Tamayura survives the spring (Mio refuses, stalls or signs; her choice); Yash's permission answer; and who Yash has become to each woman.
- **What it does not resolve:** who is behind it, or how the money moves.
- **Ending (built):** B-12 plants the threat (the delivery man at the shutters) → three page-button preparations (warn Tora-san, an extinguisher, a night rota) → B-13 the inspection (a page-fixed result from the cash shifts) → **B-16 the fire** (Tue Jun 23, 23:20; no one dies; the preparation decides how badly Tora-san is hurt and whether Ume-san's stall survives) → **B-17 the morning after** (hospital, Ren in a corridor with a paper cup; Det. Hayase and Sgt. Fujita; what Yash tells them) → **the epilogue** built from state (each woman in words, the allies, the arcade, the permission outcome), ending on an image. The save continues into free roam and Volume 2.

## 3. Spine locks for Volume 1
**May be found (with their routes and costs):** C01–C07 · C08 (registry copy, Arc B) · C09 (late B, optional) · C12 only as Raghav's nameless row · C13 (Genda's stairwell call, from Apr 20) · C19 as a **plant only** (B-12: a man in a delivery uniform photographing shutters; no face, name or role; the clue is our K-SHUTTERS) · C21 only if Kaede chooses to show her papers (optional; B-08 and The Leak).
**Locked until Volume 2:** C10, C11, C14, C15, C16, C17, C18's link to any firm, C20 · Mei Kuroda's name · Kanzaki's name · Sera's name and role · Okabe's fate · Tachibana as a person (his name exists only on the sign) · Haruka's appointment · Kazuya's bank · any mention of Aug 24/25 (free roam ends on Jul 31).
Rules that stay: one mystery beat per day, each costing someone something; a clue is never a favour or leverage; fixed points happen whether or not Yash is there.

## 4. Milestone map
### Story milestones (essential; each has a fail-safe)
| ID | Window | Events | Fail-safe if missed |
|---|---|---|---|
| V1-01 Arrival | Apr 1–2 | A-00 – A-04 | Forced; always plays |
| V1-02 First week | Apr 3–10 | A-06 Tamayura, A-07 seminar, A-09b Foundation tea | Tamayura window to Apr 12; tea and seminar are fixed points |
| V1-03 The pattern | Apr 13–24 | A-11 Minh, A-12 spreadsheet, A-13 the stamp | Several clue routes each (31 §5) |
| V1-04 The Wake | Apr 20–29 | A-14 → Full / Partial / Delayed | Path (c): it comes to a head at Showa Day, or waits for Arc B |
| V1-05 The match | Apr 24–30 | A-17 offer, A-21 Closing Table, A-23, **A-24** | Raghav makes the match and Yash learns it by message |
| V1-06 Golden Week | May 1–6 | B-01 aftermath, **B-02 Mio's birthday** | Birthday is a fixed point; a missed birthday has a cost, not a lock |
| V1-07 The Association | ~May 9–12 | **B-03** (the slice) | Holdouts meet regardless; Yash's role shrinks |
| V1-08 May Festival | May 16–17 | B-06 (Haruka's first real exchange) | Ono offers a later appointment, at a cost |
| V1-09 Ren returns | late May | B-07 | Happens as scheduled |
| V1-10 Airi's birthday | Sun Jun 7 | B-10 (the rainy season proper starts Jun 14, file 21) | Her own text if missed |
| V1-11 Permission answer | by mid-June | Q-YASH-PERM step 5 | Not applied = no answer; cash work stays risky (B-13 reads it) |
| V1-12 The Blackout | Sat Jun 13 (fixed storm) | B-11 (pure fun) | Optional; Koji's text if missed |
| V1-12b The plant | Jun 9–21 | B-12 Shutters (first in the hub) → the preparations | The fire happens anyway, at its worst |
| V1-12c The inspection | Thu Jun 11 16:00 | B-13 (fixed) | Always happens |
| V1-13 The fire | Tue Jun 23 23:20 – Wed Jun 24 | **B-16, B-17 → epilogue** | Always happens; the preparation changes who is hurt; an open scene ends at 23:20 |

Supporting events (optional, with consequences): A-08, A-09, A-10, A-15, A-16, A-18, A-19, A-20, A-22, B-04, B-05, B-08, B-14, B-15, and the June scenes (B-09, Two Alphas, Kappabashi Tuesday, Time Trial, Rika's Question, The Board, The Leak) and the side cast (Hiro's Question, Boxes, Sunday at Delhi Darbar, Mahjong Lesson, Plum Season, Appam, Volume). Family beats F1 (Arc A) and F2 (Arc B, Jun 15 message).

### Each woman's Volume 1 arc (durable milestones → possible end states)
- **Airi:** met (A-04) → her Sunday, first-kiss window (A-10) → the Wake (Q-AIRI-1) → B-09 if mended → birthday (B-10, Q-AIRI-2). End: lover / close / friend / distant.
- **Mio:** met (A-06) → the offer (Q-MIO-1) → the Wake (Q-MIO-2) → birthday (Q-MIO-4) → Ren's return (Q-MIO-5) → Two Alphas (Q-MIO-3), Kappabashi → the fire and the paper cup (Q-MIO-5 step 2). End: lover / close / friend / distant.
- **Akari:** seminar (A-07) → Red Pen at the bar (A-09, her secret) → office hours → Thursday frame with a second marker (B-05, Q-AKARI-2) → midterm (B-14) → Rika's Question (Q-AKARI-3). End: lover within her frame / respected / distant.
- **Saki:** the lane (A-15) → Sunday runs → the knee glimpse and the Dare window (B-04, Q-SAKI-2 step 1) → Two Alphas → the Time Trial (Q-SAKI-2 step 2). End: lover / rival / friend / distant.
- **Haruka:** the tea, a glimpse (A-19) → May Festival exchange (B-06, Q-HARUKA-1 step 2) → The Board (Q-HARUKA-2 step 1). **No intimacy in Volume 1** (her window is Arc C). End: noticed / trusted / distant.
- **Kaede:** Yanaka by name (A-18) → the ryokan and the roof tarp (B-08, Q-KAEDE-1/2) → The Leak. **No intimacy in Volume 1** (Arc C). End: warm / formal / distant.
- **Any woman may finish the volume as friend or distant.** The main story never needs her romance, and no clue depends on romance.
- **B-09 (Airi–Mio–Yash):** always a conversation and a joke in Volume 1. Group intimacy stays locked in code.

## 5. Missed opportunities and repetition
- Fixed points and antagonist moves happen on their dates.
- A woman's milestone is a window. If it is missed, it comes back once later in the volume with a cost, or arrives as her own message. It is never a dead end for the ending.
- A missed ordinary appointment changes Trust or Tension; it never locks progress.
- Completed events and cooldowns are tracked (`eventsDone`), so nothing repeats.

## 6. Pace
- **April: day by day** (canon), three or four slots, with unchosen slots resolved in a line.
- **From May 1: weekly by default** (also in free roam). Open days are the weekend, any fixed point, any plan and one chosen weekday. Other days pass as a short montage line with a Focus pick. Emotional scenes keep their full pace; the player can switch back to day by day at any time.
- Rough size: ~90 scenes in April and ~80 in May–June. Usage per played day will be measured in the owner's playtest, not guessed.

## 7. What Volume 1 needs and doesn't
**Needs (all built by r3.0.1):**
1. Clean save break (r2.3).
2. One commit step for turns.
3. Weekly pace and montage from May 1.
4. Arc B events as event data on the existing event system (r3.0.0: plus page-fixed outcomes, page-made decisions on any event, interrupting fixed points).
5. Volume end: epilogue from state; "Volume 1 complete"; the save is kept (r3.0.1: then free roam to Jul 31).
6. A deterministic walk from Apr 1 to the epilogue (t-r300 Z1).
7. "Start at Golden Week" on the title screen.

**Not needed:** group intimacy, Kaede's rope checklist (stays locked), Arc C+ systems, the hearing score, perks and possessions, per-character agents.

**Art:** full stage sets exist for Airi, Mio, Yash, the side cast and the crowd. Still to make: Saki's and Haruka's poses, Kaede, and the r3.0.0 places and side cast (`claude/ART-R300.md`: Asakusa, the hospital, Hayase and Fujita, an optional fire card). The owner's story cards b10, b11, b13 and b17 are in use. New art goes to the asset store (the page stays at 510 of 512 files).

## 8. Build order (done)
1. r2.3 Clean slate. 2. r2.4 Slice. 3. Core interfaces frozen; Arc B May batch (r2.5–r2.13). 4. **June batch and the ending: r3.0.0. Free roam and the post-fire world: r3.0.1.** 5. Next: polish from the owner's playtest, then Volume 2 design (held until the owner's June and Lab trail).

## 9. Volume 1 acceptance
- A deterministic walk from Apr 1 reaches the epilogue. **Met (t-r300 Z1).**
- The owner can play from a new game to the epilogue without developer help. **Waits for the playtest.**
- Zero safety failures and zero history mixing in the defined test set. **Met in the automated set; play will tell.**
- Every essential milestone stays reachable after any single missed ordinary appointment. **Met by design (windows and messages).**
- Scripted and live results are reported separately; the owner's subscription meter is the cost check.
