# Architecture (r6)

One HTML page, built from `src/` by `build.mjs`. No dependencies. The data and engine also build to `dist/engine.cjs` for the tests.

## Who owns what
| Owner | Files | Owns | Never does |
| --- | --- | --- | --- |
| Data | `src/data/*.js` | Cast, places, acts, storylets, endings, word lists, art index | Logic |
| Engine | `src/engine/*.js` | The save, the arithmetic, what is offered, safety, the brief and the parser | Write prose |
| Writer | the model, through `writer.js` | Lines and 3–4 tagged options for one beat | Decide events or change the save |
| Platform | `src/platform/*.js` | Writer calls, local + cloud saves, picture loading | Game rules |
| Screens | `src/ui/*.js`, `src/style.css` | What the player sees and taps | Game rules |

## The save: an event ledger
The save is an append-only list of typed events (`src/engine/ledger.js`). The state is rebuilt from it. Every change goes through `E.push`, which validates the event and refuses a bad one. Rewind = rebuild from a shorter ledger (back to the last choice, or to before the scene).

Event types: `start lab meet bond stage risk stance flag fact prot invite uninvite open turn pick roll close done want ask chose act ending tick`.

There is no clock. `S.n` counts finished scenes; invitations expire and neglect is measured in scenes.

## Storylets: the one content primitive
A storylet (`src/data/storylets.js`) is a scene as data: `id, kind, act, title, teaser, place, mood, who, lead, req, beats, heatCap, fx, stage, choice, reveals`.
- **kind:** `main` and `finale` (the act's story), `stage` (her Spark/Lover/Devoted moment), `rival`, `harem`.
- **beats:** one fixed beat per turn. The writer dramatizes it; it cannot change it.
- **fx:** what the scene does when it closes (bond, flag, stance, fact, risk, prot, meet, act, ending).
- **choice:** a story decision after the scene; the player picks, the fx apply.
- An act moves when its finale closes. Main scenes in an act can be played in any order the requirements allow.

## A turn
1. The hub (`E.offers`) lists rows: Story, Trouble, Her moment, Two of them, Invitations, What they want, Spend time, Together.
2. Picking a row opens a scene (`E.openRow`): one `open` event fixes the roster, place, mood, beats and heat cap.
3. `E.runTurn` sends the brief (`E.brief`: rules, format, this scene's facts, this turn's beat, the last 14 lines), parses the reply (`E.parse`), checks it (`E.check`), retries once with a plain note, or refuses.
4. The page shows the lines; the player taps through, then picks an option or types. Each option shows what it changes (`E.pickEffects` preview) and the odds of being seen.
5. The pick is recorded (`pick` + effects + any seeded `roll`), and the next turn is written.
6. Leave or END closes the scene (`E.closeScene`): storylet effects, stage, want, then `tick`.

## Numbers
- Bond 0–100. Stages: Stranger 0, Friend 12 (automatic), Spark 30, Lover 55, Devoted 80 (each needs her stage storylet).
- Heat cap by stage: 1, 1, 2, 3, 4. A choice can add at most 10 Bond per woman per scene.
- Tags: care +3, warm/tease/bold/honest +2, further +1, risky +1, careful 0; +2 for what she loves, −3 for what she cools to.
- Risk (partnered women): risky +8, careful −5. Seen odds on a further/risky choice in a public place: 5 + risk/3 + exposure×8 (+10 if risky), 5–60%, rolled from the save's seed. A hit adds risk 10 and an interruption beat.
- Group: Act 2+, every woman Lover+, every pair Close; never Airi with Kaede.
