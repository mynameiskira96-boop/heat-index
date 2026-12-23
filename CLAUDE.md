# Working on HEAT INDEX (r6)

Owner: Light. Nontechnical, plays on iPhone in the Claude app. Explain trade-offs in plain words; own the technical quality.

## Read first
1. `docs/DEV-NOTES.md` (current state, open items). 2. `docs/ARCHITECTURE.md`. 3. `docs/STORY-BIBLE.md` before touching story data. 4. `docs/SAFETY.md` before touching safety, prompts or the parser.
Never fetch the live game page; `src/` is the source of truth.

## The four owners (no overlap)
- **Data** (`src/data/`): every story fact. Cast, places, acts, storylets (each scene's fixed beats and effects), endings, word lists.
- **Engine** (`src/engine/`): remembers and counts. The save is an append-only ledger of typed events; every change goes through `E.push`. Stages, heat caps, risk, rolls, what is offered, when acts move.
- **Writer** (the model, via `src/engine/writer.js`): writes only lines and 3–4 tagged options for the beat it is given. It never decides events; its words never change the save. Only the tag of the option the player picks does.
- **Screens** (`src/ui/`, `src/style.css`): one dark theme, one token set.

## Rules
- Question first: give a root cause before a non-trivial change. Delete over add; never stack overrides or keep dead code.
- New story content is data (a storylet record), not code.
- Small slips in the writer's format are repaired silently; only true hard lines refuse a turn (one retry with a plain note, then a refusal card).
- Keep prompts lean; measure before growing them. The brief carries only this scene's facts.
- Tests: `npm test` (engine) and `npm run smoke` (page). Real play trails from Light become new test cases; no big scripted gates.
- The frozen safety core in `docs/SAFETY.md` is never loosened in code. Tightening is fine.
- Publishing: one live link. Test big changes on a beta copy first; ask Light before replacing the live page.
- Report after a change: what changed, what was deleted, size deltas, what stays unverified until iPhone play.
