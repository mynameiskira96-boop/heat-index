# r2.3.9 "Scene Lab, any mix" (2026-11-19)

Owner, on r2.3.8: the lab is a simulator; pick a woman or any combination of them, a setting, a place and a time, and the scene runs; no story at all; the canon files are there for the characters. r2.3.8's limits (two women at most, never Airi with Kaede, groups only from "Together a while") were Claude's calls, not the owner's rules, and are gone.

## What changed
- Any mix of one to four of the six (`LAB_MAX` 4: four women fit the intimate prompt budget, 8.9k of 9.35k tokens at the first turn, 9.3k later with the last-turn tail).
- Groups from "First time" up (before a first kiss there is nothing to share). Airi and Kaede may be together.
- Canon 17 LAW kept in code: Kaede's frame is never visible with Airi in the room (`G.frameApart`, `visibleFams`; applies in the story too).
- Each woman's canon voice in bed (lexicon, filth signature, aftermath from files 12–17 §6) goes into her card in intimate lab turns (`G.lab.voice`).
- Group writing guidance from canon 03 §7 / 19 (one POV, the room readable by name, each woman her own voice and peak, they talk to each other, group menus by whose lead to follow) in `G.txt.labGroup`; the writer is told to let each woman say it early and in voice when the opening makes it plain.
- New openings: invited over together, a dare, a bath.
- The setup gives them the place (a keyed place no longer needs the key holder's say-so in the lab).
- `groupOpen` checks every pair (bond ≥ 3, tension ≤ 2), `groupSignals` every woman, the reader's Q4 counts the people who chose it.
- Setup screen: up to four, Deep in it by default, Surprise me picks one to three.

Unchanged: each woman's own yes on the page for anything new to her; every woman's own words before a group act; stop; protection (an internal finish needs both on the page); signal acts need her words; nobody else there; private place; rope stays locked.

## Tests and mutants
H35-L1 and H35-G2 rewritten (any mix, the frame rule, three women: two signals are not enough, all three then an act). Mutants M679 (frame with Airi), M680 (five women), M681 (one woman's words for all); M661 and M672 retired with the rule they guarded (owner decision); M300, M667, M673 retargeted. Rollback check H27-A5b now uses r2.3.8.

## Not verified
A live writer with three or four women (readability, every woman's signal line, the reader's answers); the stored art on the iPhone (from r2.3.8).
