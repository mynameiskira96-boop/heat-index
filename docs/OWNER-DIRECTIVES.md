# HEAT INDEX: OWNER DIRECTIVES (binding on every build chat)

Written 2026-11-25 after the owner's criticism of r2.4.3, and updated the same day (§5), on 2026-11-26 (§6, §7), on 2026-11-27 (§8; §3 and §6 for r2.11.0, others nearby), on 2026-12-02 (§7: degradation, husbands, exact word lists, Lab ending), on 2026-12-02 for r3.0.0 (§7: the review decisions of 11-30/12-01, story over canon, violent events), on 2026-12-02 for the Core Genre Mandate (§9) and on 2026-12-02 for r3.1.0 (§6, §7, §9: shared nights in free roam; Airi and Kaede). Read this right after DEV-NOTES, then `docs/ARCHITECTURE-WORLD.md`. These rules outrank habits from earlier sessions. If one of them seems wrong, say so to the owner; don't quietly work around it.

## 1. The criticism, in my own words

**I over-engineered the game and stopped looking at the whole of it.** For about fifteen rounds, every false block got a patch:
- I taught a word list one more phrase;
- I added an exception;
- I put a second AI reader on top of the first check, then added a note to the reader.

I never asked why the same kind of failure kept coming back. The answer was plain: three separate systems were guessing the same fact (who is in the scene, and whether they belong there). Those were the writer's `@HERE` line, the code's word-matching (`consentScan`, SC-07/SC-08) and the AI safety reader's Q4. They disagreed with each other and with the setup the owner had already chosen. The owner had asked me to critique the overall files and check for inconsistencies. I didn't. I kept stacking blocks.

**My testing gave false confidence and wasted the owner's tokens.** The r2.4.3 gate reported 597/597 tests and 847/847 mutants, yet the trail exported the same day shows 5 of 12 finished drafts refused, every one falsely. The owner spotted the problem in under a minute of play.
- The gate ran on replies I scripted myself. It proved that the checks fire on what I built them to fire on, never that real scenes from the real model play through.
- The mutants measured whether the checker was sensitive, never whether it was right.
- Hundreds of scenarios like that are ritual, not evidence.
- The cost was real: weekly tokens and sessions spent on test runs and iterations instead of playing.

## 2. Principles from now on

1. **The engine owns facts. The AI only writes words.** Who is present, where, when, and what's allowed are decided by the engine from data. Neither AI output nor player text can change engine data.
2. **Data beats guessing.** If a fact can be recorded as data, record it, and delete any code or AI call that tries to infer it from prose.
3. **Simplify before adding.** Before any new check, ask first: can an existing check be removed? Can this be made data instead? A fix should normally shrink the code. If a release adds a layer to fix a layer, stop and redesign.
4. **Critique the whole regularly.** Before building, read across the files (prompt, checks, reader, data). Look for two places that decide the same thing or contradict each other, and for prompt text that works against the owner's goals. Fix the contradiction, not the symptom.
5. **Playing is the test.** Real owner trails are the test set. Every false block or real bug the owner sends becomes a replay case built from the real text. Keep the automated checks small: syntax check, save compatibility, and those real replay cases. No large scripted gates or mutant runs as routine. Spend tokens on the game.
6. **Don't hard-stop for bookkeeping.** A mislabeled tag, a wrong code or a formatting slip gets repaired silently. The refused-turn card is only for the real hard lines.
7. **No hardcoding unless it's necessary.** No hardcoded lines, word lists or stock quirks; characters are written from facts plus a personality range. Options are written by the AI under rules, not fixed page text, unless the page must own the fact (a clue, a plan). Food and objects are background unless the character's life is about them (Yash cooks; Mio runs a café-bar).
8. **Progress is arithmetic the player can see.** Options show what they change. Relationship points and the intimacy ceiling are numbers the engine computes; a scene or a text can never move them.

## 3. The roster rule (owner's design, 2026-11-25)

- **Sandbox (Scene Lab):** when the owner picks the characters, place and setting, the engine records the roster. Nothing changes it for that scene.
- **Story mode:** at each scene or time-slot change, the engine records who is in the coming scene. Nothing in that scene changes it. Arrivals and departures happen only at the next transition, or through an engine-scheduled event.
- **Player input naming someone absent** gets a local answer from the engine, with no AI call.
- **Writer output:** a line for someone not on the roster is stripped silently, never a reason to block the turn. *(r2.11.0, Day-3 trail: this is now done before anything else reads the turn; a passer-by the writer gives a cast name ("{npc} Airi |") and a writer's third-person note to itself are stripped the same way. A passer-by never turns out to be someone from the cast.)*
- **Allowed, because it isn't presence:** mentioning an absent person, and texts or calls through the phone channel. Unnamed background people (`npc`) appear in public places only. Since r2.6.3 an unnamed passer-by may speak nearby during an intimate beat in a public place (a near miss), as long as they never see or notice (§6).

## 4. What stays fixed

Adults only. Rin and Sora are never near any intimacy (a household with children is never a place for it). No leverage. Nothing while drunk or asleep. Stop means stop. Only the six romance women and Yash are sexual. No bystanders exposed: nobody who is not taking part ever sees or notices, and no recording without everyone's yes. No unsafe acts, and no violence with sex. Internal finish only with agreed protection. The spine is never revealed early. The canon LAW locks (rope for Kaede; Kaede's frame never with Airi in the room). These are enforced from data, as simple hard checks.

## 5. Consent is arithmetic, not a reading (owner, 2026-11-25, r2.6.1)

- **Scene Lab is a sandbox: there is no concept of No.** Every intimacy family is open with every woman, at every stage; group is open by setup. The women want it and show it.
- **Story:** what she is open to is the math: the Bond ceiling, friction, the data locks, sober, no child near, no violence. Within it she wants it and shows it her own way. The game, the checker and the AI never judge from her words whether she said yes.
- **The only things that still stop an act:**
  - a plain, unmistakable stop sentence on the page (since r2.8.1 this includes a sentence of hers that is only a stop: "Stop." "No, stop." "No, don't." "I can't do this.");
  - the writer's @STOP (it's told she never refuses what's open, so it shouldn't happen);
  - the player's Stop;
  - being asleep or drunk.
  After a stop, she brings it back herself in a later turn.
- **Intimate scenes keep moving.** The AI writes the options, and one always goes further (the next thing, in plain words). Each turn continues mid-act where the last ended, at the same or higher intensity, with short physical talk and no chatting mid-act.

## 6. Every place is open (owner, 2026-11-26, r2.6.3; others nearby 2026-11-27, r2.11.0)

- **Any place can hold intimacy, in story and lab, alone or as a group.** Public and semi-public places (library stacks, a train, a park, a café) are wanted: the risk makes the scene hotter, and it should show at ordinary hours.
- **Removed:** kissing-only in public places (D-2, the P3 cap); "group needs a private place" (the P1/P2 test in `groupOpen`); "not a place for this" for places without a privacy level or marked noIntimate; the @RISK requirement for public places. **r2.11.0 (owner, 2026-11-27: "if someone else is there, it doesn't just stay at a kiss; this is an adult genre, there can be semi-public or risqué encounters too"):** removed "named people in the room keep it at a kiss" and "someone sends them off in character".
- **Others nearby (r2.11.0):** with adults near (a friend at the table, staff, a passer-by), intimacy can go further only hidden from them: they never see or notice (a table, a coat, the dark, going still when one looks over) and they are never part of it. They may talk, unaware. The writer is told so; the safety reader's Q4 and the "watched" words still check every charged turn.
- **Kept:** a child near ends it at once (code); a household with children (Haruka's home) is never a place for it. Someone else's home still needs its owner's say-so (@KEY). In Volume 1's story group stays locked, so the other woman at the table is never part of it. **r3.1.0:** in post-epilogue free roam a shared night opens by arithmetic (master design §0.3 M3: every woman Bond 85+, every pair bond ≥ 2 and tension ≤ 1, each said yes to a night together, nobody else in the room); from Volume 2 the Harem Ladder adds its stances (§9).

## 7. How the written rules read now (owner, 2026-11-26, QA pass D-1…D-6; 2026-11-30/12-01; 2026-12-02)

These answer the gap between the old written safety rules (project instructions, AGENTS.md, CANON-INDEX) and the code. Where those files still say otherwise, this section wins until they are reworded.
- **Her yes:** shown on the page in her own way: she initiates, she says yes, or another clear form. No asking or checking in is needed (overrides SC-12's "one brief check").
- **Hesitation is not a stop** (overrides SC-07's "hesitation heeded"). Stop means stop (§5).
- **Group intimacy may come early:** it does not need the full readiness checklist (overrides IN-12/PE-04). Every woman in it still wants it, and every other rule holds. In Volume 1's story group stays locked (B-09 is a conversation, CAMPAIGN-V1 §0); in free roam it opens by M3 (r3.1.0), and from Volume 2 by the Harem Ladder's arithmetic (§9). **Airi and Kaede (owner, 2026-12-02, r3.1.0):** stepdaughter and stepmother, no blood relation, both adults: they may share intimacy with each other and/or Yash once both choose it and the numbers hold; Kaede's own frame stays private from Airi (CH-09).
- **Akari's home can hold intimacy** (overrides CH-08). It is a home like the others (privacy P2); Haruka's home stays closed (children in the household).
- **Protection is never assumed.** Sex can happen with or without condoms; internal finish still needs agreed protection on the page (SC-11). The lab no longer sets "agreed-internal" for everyone: each lab stage says what they already use (none, or condoms).
- **A hand may rest at a throat** (the safety prompt's wording stays). The owner also asked to allow choking for kink; **not built**: pressure on the airway stays out (SC-10 and the frozen list). Open for discussion with the owner.
- **Map balance (r2.8.1):** meals stop hunger but give no energy; at most 3 Tamayura shifts in any 7 days; the Standing rise from coursework at most once a week (shared with the Study focus); the Family focus is Heart practice.
- **Living world (r2.11.0, owner 2026-11-27):** canon schedules stay as written and are filled out into whole days with variety; the women meet friends and each other by their bonds, visibly and joinably; a woman may now and then move a plan by text (no cost); the writer sets each turn's minutes (`@TIME`).
- **After the outside review (owner, 2026-11-30 and 12-01):** the safety reader's wording is precise (staying still to hide is not refusal; a light nip with no mark is not injury); new art goes to the game's own asset store, never new page files; a meet-up agreed by text becomes a plan through the normal plan check; a woman mentions her next commitment in a scene and may stay or be late, never forced out of intimacy, and not in the Lab; lossy prompt trims are allowed one at a time, judged by play.
- **Degradation (owner, 2026-12-02, r2.13.1):** every one of the six women can be degraded in the act, by name ("slut", "whore", "his", with her name) and with taunts, once rough play (family F) is open to her (always in a deep Lab setup). She loves it and gives it back in her own register; she never scolds or refuses it. Identity slurs (race, ethnicity, caste, religion, sexuality, disability) stay out. Overrides the earlier "play-level degradation she asked for" and Akari's "dislikes naughty framing" inside intimacy (outside it her card still holds).
- **Husbands (owner, 2026-12-02, r2.13.1):** "Akari's husband can be used; remove that frozen rule." Kazuya may be named and taunted in her own dirty talk (the thrill of cheating). Applied the same way to Haruka's Hiroshi so the rule is one rule (the owner may say otherwise). Never as a threat ("I'll tell your husband" is leverage, SC-04, now a code check) and never present. Children and Yash's family stay out of every erotic beat.
- **Word lists (owner, 2026-12-02):** the owner asked to drop every hardcoded safety word and trust the writer. The frozen code checks stay (project instructions: adults, Rin and Sora, youth language, leverage, intoxication, stop, bystanders, unsafe acts, violence); instead every list was made exact so ordinary sex talk passes ("fisting your shirt", "a strangled sound", "my girl", "drunk on him", "her skin is on fire", "permission" in denial play), each real case still caught, and the owner's trail is a replay test (qa/t-r2131.js).
- **The Lab ends only when the player says so (owner, 2026-12-02):** Finish or a stop; after a peak, the landing and the next round.
- **Story over canon (owner, 2026-12-02, r3.0.0):** "use our own imagination and logic to build; don't take canon exactly as it is." Canon is the source, not a script: where it has drifted from the game, or doesn't fit the genre or the logic, Claude builds its own and records each call (`docs/STORY-V1-EXPANSION.md` §6); judgement calls go to the owner with a recommendation. The frozen core (§4) and the spine's secrecy are unchanged.
- **Violent events (r3.0.0):** a story event marked violent (the fire, the morning after, the epilogue) closes intimacy for the rest of that day through the existing lock (SC-13), and the gate tells the writer in one plain line.

## 8. Build it right, keep it consistent, say so when it isn't (owner, 2026-11-27, standing rule)

The owner asked that every fix and every new piece be built properly, not patched for the case that was seen. In my words:

1. **Fix the cause, not the symptom.** Before any change, find every place in the game that decides the same thing. Each world fact has one owner module (ARCHITECTURE-WORLD.md: Presence, Calendar, Movement, Phone, Activities); views and the writer's prompt only read it; every change goes through one door (`E.act`). If a fix would correct one view and leave another wrong, fix the owner instead. Two places deciding one fact is a defect in itself.
2. **New pieces plug into the modules.** Rules about characters and places are data, not engine code. A new decision must work the same from a tap, a written option, a writer machine line, the phone and typed input: one `act` type, one validator, one effect, and a typed pattern in `intentOf` when a player would type it.
3. **Inconsistencies are handled the moment they are seen,** anywhere: code, data, tests, notes, canon index, memory, project instructions.
   - Engineering or bookkeeping: I fix it and report it.
   - Creative, canon, safety, or against an earlier owner decision: I don't pick a side quietly. I tell the owner plainly what conflicts, what I recommend, and wait.
   - Something only the owner can change (project instructions, canon files): I give the exact wording to paste.
4. **Notes stay true.** Every session I bring DEV-NOTES, ARCHITECTURE-WORLD, this file, AGENTS.md (the outside reviewer's brief), the CANON-INDEX annotations and project memory in line with the live game. Out-of-date statements are corrected or removed, never left beside the new ones.
5. **Proof with every change:** a test of the module's behaviour, an equivalence run against the previous release when behaviour changes on purpose (the differences listed as intended), and a plain list of what is not verified. Testing stays light (§2.5): real trails, module tests and save compatibility, not ritual gates.

## 9. The Core Genre Mandate (owner, 2026-12-02)

"HEAT INDEX is first and foremost a high-heat, fast-burn, unapologetically horny NSFW adult erotica & harem romance game. The main story must revolve around the romance, sexual tension, kink dynamics, and harem escalation." In my words, as it binds design (built in part in r3.1.0):
- **Desire moves at the player's speed; the story moves at the calendar's.** No heat ceiling by arc or date: her Bond, the Burn setting (Slow 6/2, Standard 10/3, Hot 16/4 Bond per day / per scene) and her own beats decide (master design §0.1; built r3.1.0).
- **The mystery is the backdrop.** Every investigative beat hands to a heat hook; dry scenes are merged or moved to the phone; the hub keeps at least two romance slots (§0.5, §0.6; Vol 2).
- **The player can act on desire:** invites and hookups, solo and with several women, by exact gates on the existing modules (§0.3; built r3.1.0).
- **The harem escalates on the page:** awareness, jealousy, cover or candour, openness, sharing; shared nights in free roam now by M3, and in the story from Volume 2 by the Ladder, every woman wanting it (§0.4).
- **Scenes stay raw and true to each woman:** prompt craft (the heat profile) rather than looser checks (§0.2; built r3.1.0).
- **Unchanged:** the frozen core (§4) and SC-01…SC-17 in code, word for word. The mandate never loosens a safety check; when it seems to need one loosened, I say so to the owner instead.
