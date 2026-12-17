# HEAT INDEX: the keep list (r5 reset)

Measured from GitHub `core` at commit d91c05e (r5.0.1). Sizes are characters of source code; data and styling are listed separately.

**How to use this:** every system in the game is listed below with my call next to it.
- **KEEP**: stays as it is.
- **MERGE**: two systems doing one job become one.
- **CUT**: deleted whole.
- **YOUR CALL**: a real design choice; I've written what I'd pick.

Reply with any rows you want changed. Every row you don't mention goes ahead as I've marked it.

**The whole build today:** 1.06 MB of source, made up of:
- engine 355K
- screens 285K
- story and world data 284K
- styling 136K

---

## First, what I got wrong
Three things from your cut list are still in the build:
1. **Weekly montage.** There is still a "Pace: Daily / Weekly" setting that skips days and lets you pick weekly focus activities.
2. **Paid shifts.** The Tamayura shifts and the "work before the permit" risk are still there.
3. **A test button on the title screen** ("Start the May 6 playtest").

There's also data the game stores and never reads. My dead-code check looked at code, not data.

All of this gets deleted in this pass, and the check gets extended so data can't hide again.

---

## A. The core (keep; this is the machine)
- **Turn pipeline: KEEP.** Reads the writer's reply, repairs small slips for free, runs the checks, and commits the turn. One format, one parser. *(About 60K across the pipeline files.)*
- **Safety core, checks and the second reader: KEEP.** Ages, stop, consent, drink, bystanders, Rin and Sora, unsafe acts, texts. Frozen; never loosened. *(About 26K.)*
- **Saves: KEEP.** Device save, cloud save, slots, backup and Rewind.
- **Writer check: KEEP.** Five fixed scenes, graded in the page.

## B. Your must-haves
1. **Story events, beats and decisions: KEEP.** 59 events, one beat per turn, decisions remembered as facts. This is the spine of the new approach. *(18K code, 71K data.)*
2. **Scene Lab and group nights: KEEP.** *(12K.)*
3. **The six women, art, poses, close-ups, music and sound: KEEP.** *(53K.)*
4. **Reading mode (the visual-novel screen): KEEP.** *(49K.)*
5. **Relationship numbers: MERGE.** Today each woman has Bond (0–100), but also old trust, desire and respect scores copied from it. On top of those sit a "tier", per-arc caps, and an old rulebook of minimum scores for each act. That's two number systems for one job.
   - **After:** one number per woman (Bond) plus friction. Every rule reads those two. *(11K, which will shrink.)*
6. **Heat gate (what she's open to): MERGE.** The gate has two paths: one reads Bond, the other reads the old trust and desire floors. The old path still runs for the moment between meeting her and the first saved turn.
   - **After:** one path, which reads Bond.
   - **"The day you meet is for meeting":** nothing physical, and she doesn't make the first move on that day.
   - *(14K.)*
7. **Simple map: KEEP**, with these trims:
   - Where each person is, by schedule: **KEEP**. Needed so nobody is in two places. *(16K.)*
   - Pins, spots, doors, opening hours and travel minutes: **KEEP**. Travel stays as clock minutes only: no fares, no train choice. *(22K.)*
   - Energy (the "worn out" chip and late-night drain): **CUT**.
8. **Mystery and arcs: KEEP and MERGE.** This covers clues, seen-it reveals, deeds (tapping where canon puts a clue), quests and their steps, and the page-fixed outcomes (the fire, the wake, A-24).
   - **Merge:** "clues", "reveals" and "secrets" are three separate lists for one idea: what is known, and by whom. They become one.
   - *(9K plus 11K for the knowledge registry. The "spine never early" and "only she can tell her secret" rules stay enforced.)*

## C. Systems that overlap (merge)
9. **Plans, invites and "Go somewhere": MERGE.** Today there are five kinds of plan with different rules: tap, scene, text, invite and event. "Go somewhere now" has no closeness rule at all, while phone invites need Bond 55 for her home. That gap is the Airi bug.
   - **After:** one plan system with two doors, "plan for later" and "go now", under one closeness rule. Group-night invites stay, as a kind of plan.
   - Her plan moving itself (she texts to shift a plan): **CUT**.
   - *(26K, which should roughly halve.)*
10. **How she feels to you, two screens: YOUR CALL.** "Read the room" shows her mood in words with no numbers, and her profile shows the numbers. You asked for numbers.
    - **My pick:** keep the profile numbers, cut "Read the room".

## D. Not on your list (my call: cut, or simplify)
11. **Weekly montage and weekly focus picks: CUT.** It was on your cut list. *(9K.)*
12. **Paid shifts and the work-before-permit risk: CUT.** Money was on your cut list. *(2K plus data.)*
13. **Study taps, Standing and the scholarship review: YOUR CALL.** The MEXT pressure is canon, but here it runs as a chore loop: tap to study, or Standing drops weekly; Exposure rises from shifts. That ties in with the work-permit quest: in canon, the permit's outcome is decided by your Exposure level.
    - **My pick:** cut the chore loops and the two numbers. The MEXT thread lives in story events and decisions, and the permit outcome comes from your decisions instead.
14. **Mio's association storyline as special code: MERGE.** It has its own 8K of one-off code: roles, setbacks, a supper and a callback.
    - **After:** it becomes ordinary story events with beats and decisions, like the other 59, and the test button goes.
15. **The women's off-screen social week: YOUR CALL.** Each week the page plans outings among the women and their friends, which moves where they are on the map.
    - **My pick:** cut it. Their own schedules already place them; this is texture you rarely see.
16. **Pulse (a social feed on the phone): CUT.** It's flavour posts, and the phone is now read-only story texts.
17. **Phone inbox: KEEP.** Read-only story texts, family messages and dated messages.
18. **Seasonal happenings: KEEP.** Festivals and seasonal events as data, shown on the map and calendar. Cheap, and they make the year feel real.
19. **Journal, day cards, notebook, profiles and story log: KEEP**, trimming duplicates found during the pass. *(29K.)*
20. **"Director" lines (her wants, mood of the day, rituals, noticing, small happenings, her first move): KEEP.** This is what makes scenes feel alive: Genda's notice came from here. I'll measure its share of the writer's instructions and report it.
21. **Unread data: CUT.** Eight fields the game stores and never reads:
    - an "earliest romance day" per woman (never enforced; replaced by the meeting-day rule)
    - an old "entrance" field per woman
    - character "redirects"
    - a portrait "grid" field
    - two old act-rule flags
    - an event "priority" flag
    - a secret's "only she can tell it" flag (already enforced elsewhere)

    I also found save fields still written that r5.0 stopped using: each new scene still starts with two dead counters. The extended check will list every one of these.

## E. After you mark this
1. I delete everything cut, whole: code, data, styling, save fields, tests.
2. I merge each MERGE row into one system, with one rule.
3. The dead-code tool gains a data and save-field check. The release gate fails on anything unread.
4. Each kept system gets one owner test, so the gate shows every part is used.
5. One beta build with a full report: what was deleted, size before and after, and changes to the writer's instructions.
6. You play it.

The five fixes from the last trail are covered:
- The Airi pacing fix becomes rows 6 and 9.
- The text-format repair and the dead data happen in this pass.
- The "first day on campus" wording and the Mio mention get fixed along the way.

---

## Results (r5.1.0, built 2026-12-10, on the beta link)
Everything marked above was done. One row changed on close reading, and the pass found more to remove:

**Row 8, the mystery records: a smaller merge than planned.** Clues and flags were two stores for one thing, so clues are now flags (one store). But on reading the code, "reveals" is the safety check that stops the writer naming a spine identity early, and "secrets" is the record of who knows about you and someone. Neither duplicates the clues. Merging them would have tied a frozen safety rule to relationship state, so both stay as they are.

**Also found and removed during the pass:**
- persona: the line telling the writer how Yash comes across, guessed from words in the option text;
- the "Start the May 6 playtest" button and its separate storage;
- the A-24 fallback that guessed your choice from the option wording; the decision always records it;
- reading "we went on a date" out of texts or memories as proof of a romance; only the page's act record counts now;
- the Numbers/Words setting (the number always shows);
- Mio starting with friction (her spikiness is in her card, not a hurt to mend);
- a duplicate notebook button.

**Continuity fixes:**
- His number for her stays once he has it.
- A text Yash sends that the writer labels with his own name now goes to the person he is texting, with no paid retry.
- Airi's and Mio's wants no longer name people he has not met.

**Size:** the page went from 1,057,153 to 988,777 bytes. Engine 355K → 316K, screens 285K → 270K, data 284K → 268K. Prompts are the same size except one sentence (+10 characters per turn) and the meeting-day line (about +85 on that day only).

**The gate now fails on any unread code, data field, save field or CSS rule** (`npm test` runs it), and every kept system has an owner check (`qa/t-r510.js`).

## r5.2.0 (live 2026-12-17)
Row 7 changed on the owner's call (2026-12-10): free time is no longer the open map. It is the What now card (story scenes due, his class, the plan, each woman he knows and when he can be with her, favours); the map is a picture of who is where. Idle activities were cut; favours stay; row 18's happenings stay as data on the calendar and in the writer's place line. Group-night invites (row 9) stay and become plan rows. See `docs/DEV-NOTES.md`.
