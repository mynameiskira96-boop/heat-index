# Dev notes

**Current:** r7.3.0: supporting women opened (owner decision 2026-12-23, docs/SAFETY.md). Meena, Mrs. Ihara and Ume are lovers (`lover: true`, still `role: 'ally'`), each with a night, a second night and trouble in `flings.js`; Meena has Anand as her partner, so she gets the generated netori ladder (confront, expose) and he can join in the Lab once he accepts. Any partner who has not accepted it caps a scene at 1 (was rivals only). New SC-03 family/elder framing guard for them. Nine Lab scenes in "Supporting cast". Sumire stays out (Mio's grandmother; memory loss in the story).

Before that r7.2.0: the Scene Lab rebuilt from Light's note that presets were "a woman and a location, multiplied". The 1,397 generated setups are gone. Now 212: 71 hand-written scenes (`HI.LAB_SCENES`: led, why, here, do; every scene the story already had was cut rather than written twice) and 141 of the story's own intimate scenes, kink and partner nights from their teaser and beats. Supporting cast (allies only, never family or rivals) may be in a scene's opening (`labSetup.cast`; the writer's card says they are gone before anything intimate and never notice; SC-12 still guards). The people filter takes several people at once, men and cast included (`E.labFind({ people })`).

Before that r7.1.1: ready-to-play check. Four beats that named the big secret before its reveal were reworded (a1-raghav, a1-family, s-raghav-cleared, haruka-close); short lead-ins filled; kink nights now need 1/2/4/6 nights together and partner scenes 2, because random play showed the old thresholds were almost never met; toasts sit above the tab bar (below the header in a scene); People shows her goal and which affairs she knows about; Journal lists open promises; `E.clone` deleted. Checks: 64 tests, smoke to act 5 (50 scenes, 0 errors), 8-seed random playthroughs all end, 0 throws, 0 refusals, saves 150–180 KB and rebuild exactly.

Before that r7.1.0: kinks and the Lab catalogue, from Light's "Intimacy palette" upload, and the owner decision of 2026-12-23 (docs/SAFETY.md).
- Palette (`src/data/kinks.js`): ten families A–J, `HI.KINK_PROFILE` (what each heroine opens from her first full-heat night, and her flavour), `HI.KINKS_MEN` (with an accepting partner there). At heat cap 4 her card carries her list and two menu items for tonight (`E.menuFor`, seeded; a menu, never a checklist).
- Kink nights: 4 per heroine (24), kind `kink`, section "Her kinks", need full heat and enough nights together (`req.nights`); each opens its family (`kink:<fam>:<id>` flag) and raises her talk ceiling one step (`E.talkTop`). Watersports with drinking are in Airi's, Mio's, Saki's, Akari's, Haruka's and Kaede's later nights.
- With him there (`src/data/shared.js`): her partner, once he has accepted it, watches and then joins (kind `shared`, storylet `men: true`, `E.menIn`). Men never touch each other (SC-14, any scene). Lovers may film in private. Rope for all six.
- Lab catalogue (`src/engine/labs.js`): 1,397 setups built from the data: 40 signature, every woman in every place, every woman's every kink, every pair at two heats, every group of the six, flings together, events and birthdays, anniversaries where she chooses Yash, her partner there, and every intimate story moment. Filter by woman, kind and heat. The builder takes up to six women, her partner, dirty-talk level 1–5 and the families on the list; up to 12 saved presets.
- Intimate pictures (`GAME.ics`, 66 on the beta) show at full heat when one woman is alone with him (`U.cgSrc`).

Before that r7.0.0: continuity from the "AI-run visual novel" guide: choice outcomes as facts, who knows what, PROMISE/KEPT, pair entries, heroine goals and stage behaviour, turn-shape lint, worst-choices walk, 30 withholding beats rewritten.

Earlier: r6.9 voices and heat memory; r6.8 clarity rules and style lint; r6.7 writer continuity (scene plan, landing, recaps, engine-owned outfits); r6.6 scene presentation; r6.5 typography; r6.4 content by kind; r6.3 all acts; r6.2 foundation. Plans: https://claude.ai/artifact/6uAuv4vdqhqcc9H8RhYunj (locked plan), https://claude.ai/artifact/GR7ceymovTHjhXfBstMZbf (big pass).

Pages: the beta (slug f6ee7d36-309b-4d31-b8f6-bdd3dbe36e6d) carries the newest build; `src/data/art-urls.js` maps art to its asset store. r5.2.0 stays the live page until Light says to replace it.

## Open items
- Unverified until iPhone play: how often the writer uses PROMISE/KEPT, whether "does NOT know" lines hold, pacing of Heart and Heat, how often safety checks refuse real drafts.
- Not taken from the guide: dates and the story-day cap (no clock, Light's rule), blind lab comparison (doubles writer calls), the writer proposing events, a separate knowledge store.
- Briefs are about 3k tokens a turn; the writer is called without history, so a changes-only brief would lose facts. Measure before trimming.
- Art still needed: `docs/ART-NEEDED.md`. Moan clips (`GAME.voices`, 14 mp4 assets on the live page) are not mapped or copied to the beta yet.
- Unverified until play: how the writer handles the hyper tier and partner scenes; whether the menu items read naturally; whether the writer's HEAT line counts nights honestly (it drives when kink nights open).
- Year Two expansion is pinned for later.
