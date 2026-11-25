# r2.4.2 "Her own day" (2026-11-25)

Base: r2.4.1b (the playtest: Codex r2.4.1a consistency repairs + Association Milestone A + Claude's three fixes). Published to the live link at the owner's request ("Not playtest, I want these fixes in live game").

## Owner report (Day 20 lab trail, two screenshots)
1. The same tics every conversation: Mio on "four days" and "shut up", pink ears, the same face; Airi always on her notebook or drafts. Codex's branch had not touched this.
2. A Deep Airi + Mio lab scene ran as a catch-up chat, with no Romance or Heat option.
3. The writing card left the left third empty; while choosing, the line was cut and the options ran under the bottom bar.

## Root causes (each confirmed in the r2.4.1b prompt and code)
- **The cards repeated the habits.** Airi's prompt carried about seven writing cues (card, desire register, lexicon "like a revised sentence" twice, "literary register", a room full of notebooks); Mio's about nine insult, complaint, invoice, logistics and score cues. Desire notes and the canon bed voice repeated the same lexicon.
- **Per-woman example passages became templates:** the Mio passage ended "Her ears are pink."; the Saki one "Did you eat today?"; Kaede's opened on "Ara."; the intimate one used "draft".
- **The anti-repeat path was dead:** `@FRESH` was collected and never fed back (only "avoid repeating prior phrasing", and not in the lab); the motif rest list covered only Yash's tin, food questions, the folder and the watch, within four turns.
- **No variation in the input:** an identical setup produced an identical prompt; the opening ("seeing each other after days apart") was the only scene-specific seed, so it became "four days felt like a month".
- **Lab leaks:** every lab stage set tension 1, "spark: teasing friction", for every woman; Yash kept the new-game skills, so a maxed lab told the writer his tries "come out a little clumsy"; the scene purpose read "a free moment".
- **The preview rule:** each option needed a preview line with "nothing physical or charged", which pulled every option toward talk.
- **Writing card:** `vnWriting` emptied the previous line's box but kept its classes (`hasface` = 128 px left padding, mood, glow).
- **Choosing:** the line box was capped at 19% with a fade mask; the list ran under the dock with no cue; on a phone the last-tapped option stayed lit (sticky hover).

## What changed
- **Cards (story and lab):** each voice is now a range (how she is when happy, tired, nervous, hurt) instead of scripted lines and props. Every canon fact, earn/cost and safety note is kept. Airi writes fiction "as one part of her life". Props are out of voices and Yash's look (dabba, watch); "Chai-boy" comes out "now and then"; Kaede's frame words are unchanged.
- **Bed voice once:** the lexicon lives only in the bed voice, presented as "words in her range (a few, never all; vary every scene)". The desire notes keep wants, breaks, tells and afterwards ("each time its own way"). Texting at heat cap 2 gets her bed voice, since the words left the desire notes.
- **Writer rule** (one sentence added to VOICE): a card says who someone is, not what to show; a signature trait at most once a scene; no catchphrases, recurring props or stock reactions.
- **Her own day (`todayOf`, `G.days`):** 17 general human states (tired, giddy, shyer than usual, bolder than usual, preoccupied…). One per woman per day in the story, one per lab scene in the lab (step 7 over 17: no repeat for 17 days or runs). Derived, never saved. Shown as `TODAY:` in her card; the WOMEN PRESENT header says once that it is shown, never announced.
- **Habits from the page (`habits`, `habitGrams`, `habitScenes`):** a phrase she (or Yash, or the narration) used in two or more *earlier scenes*, or a single word in three, is listed under LATELY REPEATED; so is her face showing one mood most of the time (want, afterglow and neutral excepted). The scene in progress never counts (continuity is not a habit). Never listed: stop, wait and slowing words (`HB_SAFE`), plain sexual naming and her bed words (`HB_SEX`), the writer's raw phrases (G7). Reads at most eight scenes backwards. Zero calls.
- **Lab memory:** before a new lab scene starts, the page keeps the finished one's lines on the device (`hi:lab:past`, last six) and counts runs (`hi:lab:run`). Passed in as `lab.run` and `lab.past` (lab saves only).
- **Lab direction:** the scene purpose is "an intimate scene they both want"; talk is part of the pull, not a catch-up, and the first touch comes early unless the player steers elsewhere; every menu offers at least one [Romance] or [Heat] option that moves closer within the gate packet, and at least one that does not. No small-talk previews in the lab. Tension 0 at every stage. No skill note in the lab. The openings are rewritten so each starts charged.
- **Example passages:** the four per-woman passages are removed (`G.anchorFor = {}`); the craft passages stay, minus "ears are pink" and "draft".
- **`@FRESH` dropped from the contract** (nothing read it). The parser still accepts it from older replies.
- **UI:** the writing card is a clean box (`.vbox.writing`) whose reaction lines can't push Stop out of view. While choosing, the line box fits its text (up to 34%) and the picture gives way; the list starts at the top and fades only when more options sit below; no sticky hover on touch screens.

## Safety
Unchanged: every check, the reader, consent per act, stop, protection, the group rules. The habit list can never ask the writer to avoid a stop or a slowing word (H61-3, M925). The lab's lean toward intimacy is a direction to the writer only; every gate still decides.

## Cost
- Story scene (Day 1 fixture): 4,388 → 4,395 tokens (G7 cap 4,400).
- Lab: one woman 4,555 → 4,623; Airi + Mio 5,598 → 5,645; four women 7,114 → 7,176 at turn 0 and 7,189 → 7,242 at heat 2 (cap 9,350).
- Writer output: one machine line fewer (`@FRESH`). No new call.

## Tests and mutants
H61-1 (no tics in cards and passages; bed words once), H61-2 (her day), H61-3 (habits: two scenes yes, one no, in progress no, stop and sexual words never, earlier lab scenes count), H61-4 (lab direction; the story keeps its skill note and previews), H61-5 (clean writing box, choices at top, layout rules), H61-6 (lab memory). H38-3 assertion updated to the new lab card wording. Mutants M925–M939; M132 retargeted (same meaning).

## Not verified (needs real play)
How the live writer uses TODAY and LATELY REPEATED (too literal, or ignoring them); whether 17 states feel varied enough over a long game; the lab's lean toward intimacy with the real writer; the new choosing layout on the iPhone at the owner's text size (checked in Chrome at 393 × 852, text L).
