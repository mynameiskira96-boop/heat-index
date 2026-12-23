# Dev notes

**Current:** r7.0.0: continuity between people and between chapters, from Light's "AI-run visual novel: design guide" (tear-down: Claude Doc "Tear-down: the AI VN design guide vs Heat Index").
- Choices remembered: every story choice without its own `fact` leaves `E.outcomeLine` ("<scene>: <question>? Yash's answer: "<label>"") as a fact for everyone in that scene; cards print facts for every person, not only lovers.
- Who knows what (`E.affairs`, `E.knows`, `E.learnClose`, `E.knowLine` in memory.js): a woman knows about Yash and another woman when she saw them (`saw:`), shared a heat 2+ or harem scene with her (`knows:` flags at close), after `harem-truth` inside the harem, or in the household. Each lover card says who she knows about and who she does NOT know about.
- Promises: the writer may write `PROMISE: Name | …` and `KEPT: Name | …`. Events `promise`, `kept` (+4 standing), `broke` (at the next act: −5 standing and a fact). Open ones print on her card.
- The women with each other: `HI.pairs` entries are `{at, heart, bit, friction, seed}`; the brief's THE WOMEN WITH EACH OTHER carries them (friction while not Close; the seed only the first time they share a scene).
- Heroine cards: `goal` (hers, not about Yash), `others` (her manner), `stages` (how she shows each heart stage).
- Option chips show only the caught risk (Light's choice); heart and heat are found out after.
- Style lint also flags a turn that opens or ends the same way as the last two.
- Scene Lab: presets (up to six, on the phone) and a coverage line (pairs and places tried).
- 30 beats that withheld what happens were rewritten to say it (the rest of the 1,038 already state events plainly).
- Worst-choices walk test: last option at every choice and walking out of every scene still reaches the epilogue.

Earlier: r6.9 voices and heat memory; r6.8 clarity rules and style lint; r6.7 writer continuity (scene plan, landing, recaps, engine-owned outfits); r6.6 scene presentation; r6.5 typography; r6.4 content by kind; r6.3 all acts; r6.2 foundation. Plans: https://claude.ai/artifact/6uAuv4vdqhqcc9H8RhYunj (locked plan), https://claude.ai/artifact/GR7ceymovTHjhXfBstMZbf (big pass).

Pages: the beta (slug f6ee7d36-309b-4d31-b8f6-bdd3dbe36e6d) carries the newest build; `src/data/art-urls.js` maps art to its asset store. r5.2.0 stays the live page until Light says to replace it.

## Open items
- Unverified until iPhone play: how often the writer uses PROMISE/KEPT, whether "does NOT know" lines hold, pacing of Heart and Heat, how often safety checks refuse real drafts.
- Not taken from the guide: dates and the story-day cap (no clock, Light's rule), blind lab comparison (doubles writer calls), the writer proposing events, a separate knowledge store.
- Briefs are about 3k tokens a turn; the writer is called without history, so a changes-only brief would lose facts. Measure before trimming.
- Art still needed: `docs/ART-NEEDED.md`. Intimate close-ups (`<id>-ic<n>`) and moan clips are not used yet.
- Year Two expansion is pinned for later.
