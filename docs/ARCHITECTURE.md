# Architecture (r6)

One HTML page, built from `src/` by `build.mjs`. No dependencies. The data and engine also build to `dist/engine.cjs` for the tests.

## Who owns what
| Owner | Files | Owns | Never does |
| --- | --- | --- | --- |
| Data | `src/data/*.js` | Cast, voices, places, acts, storylets, endings, word lists, art index | Logic |
| Engine | `src/engine/*.js` | The save, the arithmetic, what is offered, safety, the brief and the parser | Write prose |
| Writer | the model, through `writer.js` | Lines and 3–4 tagged options for one beat | Decide events or change the save |
| Platform | `src/platform/*.js` | Writer calls, local + cloud saves, picture loading | Game rules |
| Screens | `src/ui/*.js`, `src/style.css` | What the player sees and taps | Game rules |

## The save: an event ledger
The save is an append-only list of typed events (`src/engine/ledger.js`). The state is rebuilt from it. Every change goes through `E.push`, which validates the event and refuses a bad one. Rewind = rebuild from a shorter ledger (back to the last choice, or to before the scene).

Event types: `start lab meet meter stage standing suspicion pstate stance flag fact note recap prot invite uninvite open turn pick roll close done want ask chose act ending tick`.

There is no clock. `S.n` counts finished scenes; invitations expire and neglect is measured in scenes.

## Storylets: the one content primitive
A storylet (`src/data/storylets.js`) is a scene as data: `id, kind, act, title, teaser, place, mood, who, lead, req, beats, heatCap, fx, stage, choice, reveals`.
- **kind:** `main` and `finale` (the act's story), `stage` (her next step on one meter: `step: [who, 'heart'|'heat', stage]`), `rival`, `harem`.
- **beats:** one fixed beat per turn. The writer dramatizes it; it cannot change it.
- **fx:** what the scene does when it closes (bond, flag, stance, fact, risk, prot, meet, act, ending).
- **choice:** a story decision after the scene; the player picks, the fx apply.
- An act moves when its finale closes. Main scenes in an act can be played in any order the requirements allow.

## A turn
1. The hub (`E.offers`) lists rows: Story, Trouble, Her moment, Two of them, Invitations, What they want, Spend time, Together.
2. Picking a row opens a scene (`E.openRow`): one `open` event fixes the roster, place, mood, beats and heat cap.
3. `E.runTurn` sends the brief (`E.brief`: rules, format, this scene's facts, each person's voice for this moment, established details and last times, this turn's beat, the last 14 lines), parses the reply (`E.parse`), checks hard lines (`E.check`) and repeats (`E.repeats`), redrafts once with a plain note, then refuses (hard lines) or accepts (repeats).
   The writer's NOTE lines (new concrete details) are validated and kept as `note` events (`memory.js`); every closed scene leaves a page-written `recap`.
4. The page shows the lines; the player taps through, then picks an option or types. Each option shows what it changes (`E.pickEffects` preview) and the odds of being seen.
5. The pick is recorded (`pick` + effects + any seeded `roll`), and the next turn is written.
6. Leave or END closes the scene (`E.closeScene`): storylet effects, stage, want, then `tick`.

## Modules (one job each)
| Module | Job |
| --- | --- |
| `data/voices.js` | How each person talks: level, everyday, nervous, angry, flirty, aroused, peak, after, and her sounds |
| `engine/voice.js` | Picks the voice part for this moment from facts (heat now, last choice, her last mood) and sounds not used recently |
| `engine/memory.js` | Keeps the writer's notes (deduped, no numbers), writes recaps, finds repeated phrases |
| `engine/rules.js` | All arithmetic: meters, caps, nudges, suspicion, odds, stage moves |
| `engine/director.js` | What is offered, opening and closing scenes, story choices, invitations |
| `engine/safety.js` | Hard lines only |
| `engine/writer.js` | Brief, format, parser, the turn pipeline |

## Numbers
- Each woman: **Heart** (romance) and **Heat** (lust), 0–100. Stages at 12/30/55/80. Heart: Stranger, Friend, Close, In Love, Devoted. Heat: Aware, Tempted, Hooked, Craving, Insatiable. A stage past the first needs her step scene when one is written; otherwise it moves by itself.
- **Standing** for everyone (−100 enemy to 100 ally): Enemy, Cold, Neutral, Friendly, Ally.
- Heat cap: from Heat stage 1,1,2,3,4; from Heart stage 1,1,1,2,3; the higher wins.
- Tags nudge: care ♥3 · honest ♥2 · warm ☺2 ♥1 · joke ☺2 · tease 🔥2 ♥1 · bold/dirty 🔥3 · further 🔥2 · risky 🔥3 + suspicion 8 · careful suspicion −5 · cold ☺−3 · mock ☺−2 🔥1. What she loves +2 on that direction; what she cools to −3. At most 10 per meter per woman per scene. Typed words take the direction the player picks.
- Partners: suspicion 0–100; at 35 he turns suspicious. States: in the dark, suspicious, knows, accepts, left (stories set the last three). Accepts or left: no more suspicion.
- Seen odds on a further/dirty/risky choice in a public place: 5 + suspicion/3 + exposure×8 (+10 if risky), 5–60%, seeded. A hit adds suspicion 10 and an interruption beat.
- Group: Act 2+, every woman open to sex with him, every pair Close.
