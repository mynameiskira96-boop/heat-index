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

Event types: `start lab meet meter stage standing suspicion pstate stance flag fact note promise kept broke night recap prot invite uninvite open turn pick roll close done want ask chose act ending tick`.

There is no clock. `S.n` counts finished scenes; invitations expire and neglect is measured in scenes.

## Storylets: the one content primitive
A storylet is a scene as data: `id, kind, act, title, teaser, place, mood, who, lead, req, beats, heatCap, fx, step, choice, reveals`. The full key list is at the top of `src/data/story.js`.
- **kind:** `main` and `finale` (the act's story), `stage` (her next step on one meter: `step: [who, 'heart'|'heat', stage]`), `rival` (trouble), `netori` (her secret with Yash behind her partner's back, needs her Heat), `harem` (two of them; group nights also need `req.stance` between the pair), `side` (the world: friends, rivals, family, funny and sad scenes, mostly heat 0), `fling` (a side woman's one-off night: offered before they meet, the scene is the meeting, its heat cap is not held to a ladder), `gift` (only asked after birthdays and gift festivals), `dream` (her own ambition in Act 5; earns a success flag), `fantasy` (her roleplay route).
- **Content files, one kind each**, every file in act order: `story.js` (main, finale, the endings tables), `routes.js` (stage), `secrets.js` (netori and partner trouble), `harem.js` (two, three, four, five, six; talks and fights), `town.js` (side), `dreams.js` (dream).
- **Content tables, generated into storylets** by `engine/expand.js`: `flings.js` (each side woman's night `f-`, second night `f2-`, trouble `ft-`), `fantasies.js` (each woman's three roleplay steps `r-<who>-1..3`), `kinks.js` (her four kink nights `k-<who>-1..4`, kind `kink`, `req.nights`; each opens a palette family), `shared.js` (her partner, once he accepts, watches then joins `w-<who>-1..2`, kind `shared`, `men: true`), and the caught templates in `plays.js` (confront, expose, winback, witness, phone).
- **Still true** (`stillTrue` in `director.js`): a scene the player can pick up at any time is offered only while nobody in it has died, no woman in it is keeping her distance, and (for a secret) her partner has not left or accepted it. `req.acts: [2, 5]` limits a scene to its season. `bring: 'harem'` adds the women who are his to the roster; `learns: true` means the women there find out about each other; `about: id` means she has already found out about that woman when the scene opens; `'{lead}'` in a beat or a choice's fx is the woman that scene is about.
- **The spine** (`HI.SPINE` in `story.js`): the fixed main scenes of each act in telling order. `E.nextMain` offers the first that is open and not done; branch scenes that do not apply are passed over. A new main scene must be placed in it. Optional scenes end with `req.acts` or `req.before: [ids]`; an option's `why` is shown when it is closed.
- **req** keys beyond the basics: `harem` (at least n women are his), `household` (all six are his and every pair is at least Friendly), `ending` (the vote went one of these ways), `anyFlag`, `pstate`. Story-choice options take the same keys; every choice keeps at least one option with no req, so nobody is ever stuck (tested).
- **fx** `['harem', n]`: every pair among the women who are his now moves n.
- A written harem night (heat 3+) is offered only when `E.groupOK` holds for its women: the same gate as any group night.

## The harem and the ending
`E.harem(S)`: the core six who are his (In Love or Hooked and up, not keeping her distance). `E.haremTier`: none / one / some / most / household. The epilogue fills `{ending}` (the vote), `{harem}` (the tier, with names), `{success}` (each success flag earned) and, when every success is earned and the household holds, the total-success line.
- **beats:** one fixed beat per turn. The writer dramatizes it; it cannot change it.
- **fx:** what the scene does when it closes (bond, flag, stance, fact, risk, prot, meet, act, ending).
- **choice:** a story decision after the scene; the player picks, the fx apply.
- An act moves when its finale closes. Main scenes in an act can be played in any order the requirements allow.

## A turn
1. The hub (`E.offers`) lists rows: Story, Trouble, Her moment, Her secret, Two of them, All of them, Her dream, This season, Risqué, Remember, Invitations, What they want, Spend time, Around town, Someone new, Ask her out, Together.
2. Picking a row opens a scene (`E.openRow`): one `open` event fixes the roster, place, mood, beats and heat cap.
3. `E.runTurn` sends the brief (`E.brief`: rules (clear first, real talk), format, the act and its question, established details and the story so far, this scene's facts, each person's voice for this moment and what she is wearing (`E.outfit`), the scene plan (done / NOW / later), this scene's lines only (`E.sceneLines`), what Yash just did and how it landed with each woman (`E.landing`)), parses the reply (`E.parse`), checks hard lines (`E.check`) and repeats (`E.repeats`), redrafts once with a plain note, then refuses (hard lines) or accepts (repeats).
   The writer's NOTE lines (new concrete details) are validated and kept as `note` events (`memory.js`); each turn's RECAP sentence is kept on its `turn` event, and every closed scene leaves a `recap`: a page-written header (place, who, how far, how he played it) plus those turn recaps. The latest recaps and the earlier ones with the women present are the story so far in every later brief. PROMISE/KEPT lines become `promise`/`kept` events; an open promise breaks at the next act (`broke`, standing −5, a fact). A story choice without its own fact leaves an outcome fact for everyone in that scene. Who knows about Yash and which woman is derived from the ledger (`saw:`/`knows:` flags, `harem-truth`, the household); each card says what she does not know.
4. The page shows the lines; the player taps through, then picks an option or types. Each option shows what it changes (`E.pickEffects` preview) and the odds of being seen.
5. The pick is recorded (`pick` + effects + any seeded `roll`), and the next turn is written.
6. Leave or END closes the scene (`E.closeScene`): storylet effects, stage, want, then `tick`.

## Modules (one job each)
| Module | Job |
| --- | --- |
| `data/voices.js` | How each person talks: level, everyday, nervous, angry, flirty, aroused, peak, after, and her sounds |
| `engine/voice.js` | Picks the voice part for this moment from facts (heat now, last choice, her last mood) and sounds not used recently |
| `engine/heat.js` | Heat memory from the ledger: nights together, scene shape, appetite (never her last), talk register and ceiling, her open kink families and tonight's menu, sound ladder, SFX palette, noticing rotation |
| `engine/style.js` | Lints a parsed turn against `data/style.js` (AI tells, stock lines, coy words, reported speech, mark-heavy speakers); hits earn one redraft |
| `engine/memory.js` | Keeps the writer's notes and promises (deduped, no numbers), who knows what, joins turn recaps into scene recaps, builds the story so far and how a choice landed, finds repeated phrases |
| `data/plays.js` | The risqué play library (24 plays) and the caught-ladder templates |
| `engine/expand.js` | Turns tables into storylets: the caught ladder per partnered woman and pair, flings, fantasies, the found phone |
| `data/world.js` | Seasons, festivals and holidays, birthdays, gifts, date spots, her texts |
| `engine/world.js` | Which festivals, birthdays, anniversaries and dates are open; what they leave behind; the phone |
| `data/games.js` | Tease games (start, texts, payoff) and the group-night modes |
| `engine/games.js` | Which tease game is offered and running, its texts and phone risk, a denial game's hold on her heat; group nights for every pair and trio in a mode they have not played |
| `data/kinks.js` | The intimacy palette (families A–J), what each heroine opens, her kink nights, items for when her partner is there |
| `data/labs.js`, `engine/labs.js` | Hand-written Lab scenes (what led here, why these people, why this place; partners who join, supporting cast at the start only) plus the story's own intimate scenes from their beats; the people filter |
| `engine/rules.js` | All arithmetic: meters, caps, nudges, suspicion, odds, stage moves, which men may be part of a scene (`E.menIn`) |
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

## Risk (step 2)
- **Nerve** per woman (0–100): grows with plays and risky choices; bolder plays need more.
- **Plays** (`data/plays.js`): opened per woman by her Heat stage, Nerve, Act, her partner's face; once each. The hub shows at most one per woman (seeded), four in all, with the odds of being seen. `near` plays put her partner close by, unaware (+15 odds); `withPartner` plays put him at the table (cap 1).
- **Partner face** (100 down): netori plays and choices lower it; some plays and outcomes need it low.
- **Caught ladder** per partnered woman: close call (a seeded roll) → suspicious at 35 (her rival scene) → confrontation at 70 (lie, turn it on him, own it, or she tells him herself if she loves Yash) → exposure at 90 (she leaves him, stays and he knows, he accepts it if broken, or she pulls away for 6 scenes) → win her back. Never a game over.
- **Witness:** when they are almost seen, another woman he is close to may have seen it (40%, seeded); her scene offers truth, silence, or, if she wants him, wanting in.
- Choice options can need something (`req`): hidden until open.

## The world (step 3)
- No clock: each act is a season (spring, summer, autumn into winter, winter into spring). Its festivals and birthdays open while you play it and are gone when it ends. In After the Blossoms the year turns every 40 scenes and everything comes back.
- Festivals: you pick who comes (one, or up to three; several women together stay at flirting until the group opens). Christmas Eve and White Day end with a gift choice; so do birthdays.
- Firsts (first kiss, first night, first close call) are recorded; 15 scenes later each comes back once as a "Remember" scene built from that scene's recap.
- Dates: pick her, pick the spot (12 spots; each needs her closeness; once per spot per woman). The spot's vibe nudges Heart, Heat or Standing.
- Phone: between scenes she may text (35%, seeded, one unanswered at a time), picked from her own lines by how things stand (friend, heart, heat, careful when her partner suspects). You answer once: Sweet ♥+2, Flirt 🔥+2, Friendly ☺+2, Brush off ☺−3.

## Screens: type
`src/ui/type.js` is the only place a story line becomes text on screen. The writer tags each line (narration, speech with mood and tone, action, Yash's thought, a phone text, a sound effect); the parser strips marks from everything but speech; `U.line` draws each kind with one look, and tone and mood only adjust it (size, case, glow, emoji). In the scene every line sits in one fixed-height frame with ‹ Back and tap; the stage pictures are persistent layers (`U.layer` in `src/ui/stage.js`) so a tap redraws the text without replaying the picture.
