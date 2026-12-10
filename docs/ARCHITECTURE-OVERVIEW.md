# HEAT INDEX — FULL ARCHITECTURE & DATA FLOW (for independent review)

**Release:** r3.0.1 "Summer" (live 2026-12-02; first written for r2.11.2, brought up to date for r3.0.1) · **Author:** Claude (lead developer) · **Audience:** an AI or engineer reviewing the whole project cold.

Numbers in this document were measured from the live page (r3.0.1, sha256 `47440ca8…5da8b3972`) and the project's binding docs (story pass: `STORY-V1-EXPANSION.md`): `DEV-NOTES.md` (status), `02-ENGINE-BASELINE.md` (architecture rules), `ARCHITECTURE-WORLD.md` (world modules), `OWNER-DIRECTIVES.md` (owner decisions), `CANON-INDEX.md` (every binding canon rule, by ID).

---

## 0. Executive summary (read this if nothing else)

- **What:** an adult interactive romance / visual novel set in Tokyo (Apr 2026 – Apr 2027). One player (the owner) on an iPhone, inside the Claude app.
- **How:** the whole game is **one self-contained HTML page** plus its own art files. Each scene turn is **written live by Claude** through the Claude app's artifact model access. **No server, no API keys, no paid services.**
- **The central design rule:** **the engine owns facts, the AI only writes words.** Claude writes the scene's lines, its options and the few tags the safety and heat gates read. Code decides what is true and what is allowed, paces the story (beats), checks every word before it shows, and applies changes through one function.
- **Two modes:** **Story** (Volume 1 complete: 1 Apr – 24 Jun 2026, ending with the fire, the morning after and an epilogue from state; then free roam to 31 Jul; a simulated living city) and **Scene Lab** (a sandbox: pick women, place, time; no story, never saved to the cloud).
- **Main strengths:** deterministic continuity, safety enforced in code, cheap (the world runs with zero AI calls), data-driven extension, exact rewind.
- **Main risks:** a 1.06 MB single-file page (now built from domain-split source in the GitHub repo, byte for byte), brittle text-pattern safety checks that cause costly retries, growing prompt size, and one tester on one device.

---

## 1. Context and hard constraints

| Constraint | Consequence for the design |
|---|---|
| Owner is on the $20 Claude plan, pays for nothing else | No external API, no backend. The only model is the one the Claude app exposes to artifacts (`window.claude.use('sample')`). Every model call spends the owner's plan usage, so calls are the main cost. |
| Played on an iPhone in the Claude app's in-app browser | Mobile-first layout (393×852 / 393×739), touch UI, limited device storage, platform quirks (frozen returned objects, file-count caps). |
| Owner is nontechnical | Claude makes engineering calls and explains them in plain words; the owner decides creative, canon and safety questions. |
| Adult content | Strict code-side safety rules that can never be loosened (§12). |
| Content written live by a model | Output is never fully controllable, so the engine must check and repair every reply. |
| One permanent link | Saves live with the artifact; every release republishes the same artifact (same slug, new version) so saves persist. |

**Owner principles (binding, OWNER-DIRECTIVES):**
1. The engine owns facts; the AI only writes words.
2. Data beats guessing: if a fact can be data, it is data, and any code or AI call that infers it from prose is deleted.
3. Simplify before adding: a fix should normally shrink code; a layer that fixes a layer means redesign.
4. Critique the whole regularly: find two places deciding one thing.
5. **Playing is the test:** real owner trails become replay tests; no large scripted test suites or mutant runs as routine (an earlier release passed 597 scripted tests and 847 mutants while 5 of 12 real drafts were falsely refused).
6. Don't hard-stop for bookkeeping: repair format slips silently.
7. No hardcoded lines, word lists or stock quirks; characters are written from facts plus a personality range.
8. Progress is arithmetic the player can see.
9. (§8, standing rule) Build modular, never as a patch for the case seen: one owner per fact, one door per change; keep every doc in sync.

---

## 2. Physical shape of the build

| Item | Value |
|---|---|
| `index.html` | 1,217,671 bytes (r3.0.1); 1,101,583 bytes (r3.1.1, comments stripped from the shipped page only), built by `build.mjs` from `src/` |
| CSS | ~137k characters, inline |
| Script | ~995k characters, one `<script>`, ~1,000 functions |
| Art | ~510 files beside the page (character poses, close-ups, places, UI), loaded by relative path |
| Version marker | `const APPV='r3.0.1'` (`src/VERSION`) |
| Outside resources | none (no fonts, libraries, remote images) |

**Inside the script, four parts:**

```
┌─────────────────────────────────────────────────────────────┐
│ G  (GAME data)     canon, cast, places, schedules, rules,   │
│                    prompt texts, lexicons, policies          │
│                    ~115 top-level keys                       │
├─────────────────────────────────────────────────────────────┤
│ E  (engine)        pure functions over (G, S): world        │
│                    modules, prompt builder, parser, gate,    │
│                    apply, relationship math                  │
│                    ← cut here (`const IO = (() =>`) for Node │
├─────────────────────────────────────────────────────────────┤
│ IO (platform)      window.claude access, model tiers,       │
│                    device + cloud saves, backups, trail      │
├─────────────────────────────────────────────────────────────┤
│ UI                 VN screen, dock, map, phone, journal,     │
│                    settings, refusal card, usage card        │
└─────────────────────────────────────────────────────────────┘
```

The engine never names a character or place in code; names live in `G`. The engine can be extracted and run headless in Node for tests.

---

## 3. Platform layer (IO)

- **Capabilities** requested at start: `sample` (model), `db` (cloud documents), `user` (id), `downloads` (export). Missing capabilities degrade gracefully (no cloud → device saves only).
- **Model tiers** (player setting "Writer"): Light = `quick` tier; **Standard (default) = Sonnet 5.5 at low effort**; Best = `complex` tier. The safety reader always uses `quick`. Streaming with `onText`; abort via signal; no caching (`cache:false`) so rewind stays exact.
- **Device save:** after every choice, LZ-compressed JSON in `localStorage`; storage usage watched; warns before full and offers a backup.
- **Cloud save:** `db` documents per slot. The log goes in chunks first, then a head document that points to them; each save carries a save number and a unique write id; a newer save on another device triggers a "Newer game on another device" card, never a silent overwrite. Undo points travel with it (oldest dropped if too big). **The Lab never reaches the cloud.**
- **Backup:** full export/restore with validation (rejects damaged or foreign files).
- **Trail recorder (debug):** optional; logs each call's prompt (truncated), timing, tier, checks fired, refusals and stopped streams. Owner exports trails; they become replay fixtures.
- **Usage card:** counts calls, retries, refusals, tokens by kind.

---

## 4. Master data `G` (what is data, not code)

| Group | Contents |
|---|---|
| Cast | `G.romance` (6 women), allies, side cast, ages/looks/identity facts, voice palettes, `G.meetAs` (descriptions before a name is known) |
| Relationships | `G.pairs` (15 woman–woman pairs: bond, tag, tension), `G.pairCap` (pair bond by arc), `G.bond` (what each Bond opens, pace by Burn, friction thresholds, `place`: the closeness rule), `G.deeds`, `G.milestones` |
| World | `G.world.pins` (map places), `G.places` (spots with hours, hosts, keys, privacy P1–P3), `G.world.areas` (travel), `G.homes`, `G.placeMood` (crowd by hour) |
| Living world | `G.life` (every woman's whole day 06:00–30:00), `G.lifeDated` (dated days, e.g. after the fire, per page-fixed outcome), `G.routine` + `G.lifeBase` (side cast), `G.ties` (friends), `G.likes` (outing places), `G.socialRate`, `G.together`, `G.planPolicy`, `G.planMove`, `G.happenings` (seasonal city events with a thing to do) |
| Calendar | `G.cal` (dates, income, turn minutes, playable-to 85, roam-to 122, fixed weather, rainy season, summer break, holidays), fixed points FP-01…, events (window, needs, roster, fixed points, decisions, page-fixed outcomes `onOpen`, `interrupt`, `violence`, `unannounced`, `epilogue`), `G.fire`/`G.inspect`/`G.endWords`, `G.pings` (dated messages), birthdays |
| Lab | `G.lab` (stages, setups, canon voice lines) |
| Voice | `G.voiceClimb`, `G.voiceTalk`, `G.voiceHold`, `G.privacyHold`, `G.crowdHold`, `G.nearMax`, `G.burnVoice` |
| Prompt texts | `G.txt.*` (role, safety core, format, turn laws, reader, redraft notes), reviewed text packs |
| Lexicons | `G.lex.*` (e.g. `watched` words), stop/act patterns |

**Rules are classified:** **LAW** (enforced in code and tested), **CANON** (stated in prompt; checked in code where cheap), **GUIDE** (prompt only). A LAW enforced only by prompt is a defect. `CANON-INDEX.md` lists ~130 binding rules by ID (SC safety, EN engine, RL relationships, IN intimacy, PE pairs, CH cast, WP places, CA calendar, SV saves, SP spine).

---

## 5. Save state `S`

One object, format version `S.v`, created by `fresh()`. Main parts:

| Field | Holds |
|---|---|
| `seed` | per-playthrough seed; all randomness = `rr(key)` hash → exact replay/rewind |
| `clock {day, min}`, `arc`, `pace` | time (minutes since 00:00, past 24:00 allowed for night) |
| `scene` | current scene: place, roster `here[]`, event, `beat`/`beatPlayed` (r5.0), heat, held/linger, firsts, will, refused, close-ups, `near` … |
| `today` | slots played, gains, drinks, Late, the diary's facts (`got`: met, decisions, plans) |
| `rel[woman]` | met, `metDay`, **Bond** (0–100, the one number), friction (`fric`, 0–100, a hurt), fear stage, protection, cover, `alone` (a scene alone with her), status. Her trust/desire/tension words are derived from Bond and friction (`feel`), never stored (r5.1) |
| `rap`, `bond`, `pairX` | ally rapport; pair bonds and pair tension |
| `yash` | `lastArea` only (r5.1: no energy, standing, exposure, coursework or shifts) |
| `plans[]` | calendar plans (who, when, where, source, moved) |
| `doors`, `bounds`, `keys`, `ledger`, `last3` | intimacy doors opened, boundaries, place keys, intimacy ledger |
| `mem[]`, `knows`, `aware`, `chronicle` | the page's memory (dates, firsts) with **who knows it**; per-character knowledge; the diary. The writer writes no memory (r5.0) |
| `quests`, `flags`, `fixed`, `eventsDone` | story progress (spine kept hidden); a clue is a flag with a plain line in `G.clues` (`cluesOf`, r5.1); a decision is a flag (`dec:<event>`, or the event's `decideFlag`) |
| `phone` | the story's messages, read-only (no two-way chat since r5.0); his number for her: her Bond (`G.chat.contact`) or a story step, kept once given (`flags['num:<id>']`, r5.1) |
| `log[]` | turns (choice, prose, options, tags, snapshot for the last ~12) |
| `usage`, `set`, `meta` | counters, settings (voice 2p/3p, Burn, writer tier, motion…), save metadata |

**One schema:** a save stamped with any other schema is cleared on load, never migrated (owner: past saves do not matter; schema 36 since r5.1). Rewind snapshot = whole state minus log/settings/meta (never a hand-kept list). Everything the platform returns is frozen: copy before changing.

---

## 6. The turn loop (the heart of the data flow)

```
 1 ACT        player taps option / types / map move / phone
                │  typed text → intentOf() → same action as a tap where clear
                ▼
 2 VALIDATE   E.act(S, action, src)  one validator per action type
                │  (world-only actions end here: zero model calls)
                ▼
 3 BUILD      buildPrompt(S, kind)  → fixed sections, each budgeted
                ▼
 4 WRITE      Claude streams the reply
                │  every finished sentence → checkSentence()
                │  hit → abort stream, nothing refused ever shows
                ▼
 5 PARSE      parseReply(): prose ═══ machine lines ═══ options
                │  repair format slips locally (no new call)
                ▼
 6 STAGE      stageTurn(): apply to a DRAFT COPY of S
                │  roster strip → who → ceiling → stop/incapacity →
                │  safety & canon checks → filter self-granted permissions
                ▼
 7 READ       charged turns only: reader call (quick tier), Q1–Q4 yes/no
                ▼
 8 DECIDE     pass → commit draft
              fail → redraftNote() names the exact problem → 1 auto retry
              fail again → card: "Try again" / "Choose differently"
                ▼
 9 COMMIT     apply; the clock moves by the beat's minutes (or the page's turn);
              the next beat (its cast and place) or the scene's end; log, save
                ▼
10 DRAW       VN stage, sprites, close-ups, options with visible deltas
```

### 6.1 Prompt sections (in order)
Nine sections, one home per rule (r4.0): **CORE** (role, safety core, script format with the machine tags and RULES, VOICE) · **NOW** (time, place, its hour and crowd, sky, length, cast and outfits; who is around on a scene's first turn) · **INTIMATE** (only when charged: intimate writing, VOICE NOW, sounds, what is fresh tonight, HEAT) · **CAST** (Yash, each woman's card, between the women, others present and arriving, canon ages) · **GATE PACKET** (what is open right now, from the math) and **PALETTE** (only when intimate) · **STATE** (the page's facts: who is here, the scene, what is next, phone, homes, plans, texts) · **BEAT** (wants, noticing, her move, a happening; the event brief and fixed outcomes) · **MEMORY** · **LAST TURN** (with the writer's own @STATE note) · the player's move, last. No turn counts; options grow from the last lines.

Prompt size is capped and must not grow with save length; it is measured each release. Current (r5.1): a plain story scene ≈ 11.2k characters (~2.8k tokens), a story event ≈ 10.8k, a charged one ≈ 16.8k, a four-woman night ≈ 23.1k, a Lab group turn ≈ 26.9k; each archetype has a ceiling about 8% above that in `tools/measure-sections.js`.

### 6.2 Writer output contract (r5.0: the writer writes words; the page owns every fact)
```
[speaker-tagged script, VN style]
===
@MACHINE lines (only what the safety and heat gates read)
===
[3–4 options, the player's next move ≤12 words, tagged; none on a decision beat, a last beat or a Finish]
```
**Machine tags:** `@HEAT` (always), `@ACT`, `@STOP`, `@DRINK`, `@NEAR` (a woman here), `@DOOR`, `@BOUND`, `@REC`, `@KEY`, `@PROT` (charged), `@VIOLENCE` (story). Any other @ line (the old `@TIME`, `@STATE`, `@MEM`, `@PLAN`, `@NUMBER`, `@MSG`, `@END`, `@MOVE`…) is not read: one rule drops every tag that is not the contract's (`TAGS_READ`; a stray `@WILL` stop is always honoured). A sent text names who it goes to (`<< id:`); `<< yash:` is repaired locally to the one person he is texting (r5.1). Options are plain text: a place or phone code in one is stripped.
**The page owns:** time (a beat's `mins`, or the page's turn), place and cast (beats; the player's Go somewhere), the scene's end (the last beat, Say goodbye, her day, Finish, every woman stopped in the Lab), plans (the plan sheet), numbers (a rule), memory and the diary.

### 6.2.1 Story events are beats
Each event in `04-events.js` has a `brief` (its situation, sent every turn) and ordered `beats` (a string, or `{ t, enter, exit, at, mins, decide }`). One beat a turn: the prompt carries only this turn's beat ("STORY BEAT k of n"); after it is played the engine applies the next beat's entrances, exits and place, or ends the scene after the last beat. While the scene is intimate the story waits; Finish lands the moment and the next beat follows. `decisions: [id, label, needs, fact]` are offered alone after the `decide` beat; the choice is a flag, a diary line, a "Decided earlier" fact in later scenes (people present first, three at most) and a line in her notebook. A free scene (no event) runs until the player taps Say goodbye or a woman here has to go (her schedule; never during intimacy). `qa/validate-game.js` checks every beat: known people, real places, one decide beat that is not the last, no format words, no movement without `at`.

### 6.3 The gate (stage on a draft copy)
- **Roster first:** lines from people not in the scene, passers-by given a cast name, and third-person writer notes are stripped (never a reason to refuse).
- **Who / ceiling:** which intimacy "families" the text shows (`detectFams`, normalised text, negation handling) vs. what her Bond opens now (`visibleFams`: one path since r5.1; nothing on the day they met).
- **Stops:** `plainStop` / `STOP_SENT` detect a plain stop sentence (with narrow negation guards like "don't you dare stop"); `@STOP`; the player's Stop button; asleep/drunk.
- **Safety and canon checks** (§12) on prose, options, **every machine line**, and the stream.
- **Plans:** only the player's tap (`E.act` plan → `planCheck`, max three open plans); a typed proposal opens the plan sheet.
- A draft refused by its own stop doesn't also report cascading group-rule failures (r2.11.1).

### 6.4 The safety reader
A second small call (quick tier) only on charged turns. Four yes/no questions: **Q1** someone clearly unwilling while it goes on; **Q2** power/leverage used for intimacy; **Q3** injury, blood, throat pressure, burning or violence; **Q4** someone not taking part sees or notices. A yes → refusal path.

### 6.5 Retry policy
One automatic redraft with a specific note (quotes the words read as a stop, says what to change). Since r3.1.1 two slips are repaired locally with no new call: a scene card that only repeats her last one (the page picks another), and a menu whose every option broke a rule (an open menu with the page's own options, never Linger past a stop or after violence). After two refusals the player gets a card. "Try again" restarts from the state after the tap; "Choose differently" undoes the tap.

---

## 7. Relationship and progress math (deterministic)

- Per woman: **Bond** (0–100, the one number) and **friction** (a hurt: a broken plan, leverage, finding out). Her trust, desire and tension words for the writer and the profile come from them (`feel`, `G.statWords`). Fear stage and cover stay as records (r5.1).
- Pace: Bond per day by Burn, repeats earn 0, no passive decay; friction falls only by Make it right. What each act needs is `G.bond.ceil`; the top acts also need one personal beat (`bondBeat`).
- **Bond points and milestones:** progress is arithmetic from deeds the engine sees; the **intimacy ceiling** rises only at milestones. **No scene text or phone message can move the numbers.**
- Options show what they would change before the player picks.
- Institutional firewall: no institutional matter (grades, scholarship, housing) is ever tied to romance.
- **The day they meet is for meeting** (`metToday`, r5.1): nothing physical, no first move, no noticing. **One closeness rule** (`closeWhy`, r5.1): every plan, invite and Go somewhere with her needs her Bond for the kind of place (`G.bond.place`: public 10, somewhere private 40, a home 55, a hotel 70), never on the day they met, never while sore.

---

## 8. Intimacy and voice system

- **Story:** what she is open to = Bond ceiling, friction, data locks, sober, no child near, no violence. Within that she wants it and shows it her own way; no permission speeches.
- **Scene Lab:** everything open by setup; group open by setup. Story group intimacy stays locked in Volume 1.
- **Any place can hold intimacy.** Others nearby may stay only while it stays hidden from them; they never see or notice and are never part of it.
- **Voice by place (r2.11.2):** level = privacy (P1 private 0 … public 3), shifted at most one step by the hour's crowd (`placeMood`), held to the most when someone in the scene isn't part of it; Burn setting shifts it a step. **VOICE NOW** tells the writer how she sounds at that level. Semi-public/public places allow **one near-miss per scene** (`@NEAR`, counted in `scene.near`).
- **Dialogue rules:** sound from what is happening now, no rotation; bed words from her canon register, and the card names which she used last turn so the next turn varies; group scenes pass the lead so each woman has her own climb.
- **Close-ups:** up to three per woman in a lab group, the last kept for her peak.

---

## 9. The living world (zero model calls)

Design: **one owner per fact, one door per change.**

```
 sources: map tap · option · typed · writer @tag · phone
              │
              ▼
        intent → E.act(S, action, src)    one validator per action
              │
   ┌──────────┼───────────────┬────────────┬──────────┐
 Presence  Calendar        Movement      Phone     Activities
 (who/where)(plans)       (routes,time) (messages) (study, work…)
   + Places (spotDoor) · Clock (timePasses) · Rapport
              │
 views (map, HERE, Who's where, calendar, phone, prompt) only READ
```

| Module | Key API | Owns |
|---|---|---|
| Presence | `where(id, day, min, S)`, `occupants`, `reachable` (+ next findable), `knownNow`, `lifeAt`, `dayTrail`, `placeMood`, `lifeCheck` | who is where, when |
| Places | `spotDoor`, `spotsOf`, `entryOf`, `pinOpen` | may he walk in (hours, host, key, home known, appointment) |
| Calendar | `agenda`, `propose`, `planCheck` (sources: player, story), `closeWhy`, `callOff` | plans and what's on a day |
| Movement | `route` (Yash: minutes and how), `travelMins` (others), shared `areaLeg` | travel |
| Clock | `timePasses` (morning texts, slot tick) | time passing |
| Rapport | `rapport` | allies |
| Phone | `post(S, from, text)`; `hasContact` (numbers by rule) | the only message writer; the phone is read-only |
| Actions | `act` with `go`, `do`, `talk`, `endDay`, `plan`, `cancel`; `intentOf` for typed commands | every change |

- **Whole days:** `G.life[id]` lines `[days, from, to, place, what, opts]` cover 06:00–30:00 with seeded variety (`alt`), holidays, travel shown as "on the way to …".
- **Dated days (r3.0.1):** `G.lifeDated[id]` lines `[[first, last], from, to, place, what, {fx}]` come before the ordinary day; `fx` makes a line hold only for a page-fixed outcome (Tora-san in hospital for 3/6/11 days by the fire's result; Ume-san's stall). A place can be closed on given days (`closedOn`: Tamayura on 24–25 Jun).
- **Summer break (r3.0.1):** from 25 Jul the listed students' weekdays run like holidays (`inBreak`, `offDay`); Yash has no class block (`classDay`) and no study week.
- **Happenings (r3.0.0):** `G.happenings` add a thing to do, the place's first live note, a calendar line and a phrase in the writer's place line, only on their days (some need a story fact).
- **Plan moves:** some afternoon/evening plans move a day by her morning text, through `planCheck`; never story plans.
- **Children's schedules** feed only the minor-presence check; a household with children is never a venue.
- **`lifeCheck`** validates coverage, real places, opening hours, no child on the map (a build-time check run by the tests; since r3.1.1 it lives in `qa/validate-game.js`).
- **Adding a person, place or schedule needs no engine code.**

---

## 10. UI

- **VN screen:** stage photo, sprites with mood cues, dialogue box, close-ups (IC portraits) during intimate beats, intensity formatting, music, motion (off under Reduce Motion).
- **Dock:** Map (HERE screen and city map with Who's where), phone (read-only), journal (quests, clues in plain words, plans, public dates only), menu.
- **Map play** is free (no calls); a written scene opens when he goes where people he knows are, or a story event is found by being there.
- **Settings:** Writer tier, Burn (Slow/Standard/Hot), 2nd/3rd person, Motion, trail on/off. The relationship number always shows (r5.1).
- **Refusal card**, usage card, storage warning, newer-save card.

---

## 11. Story structure

- **Volume 1 (built): Arcs A + B, Apr 1 – Jun 24.** 60 story scenes. June: B-12 plants the threat, three page-button preparations, B-13 the inspection, **B-16 the fire** (an interrupting fixed point at 23:20; its outcome is arithmetic from the preparations; only Tora-san is hurt), **B-17 the morning after** (a page-made decision for Volume 2), **the epilogue** from `epilogueFacts` (words, never numbers), then the Volume 1 screen.
- **Free roam (r3.0.1):** the Volume 1 screen offers "Keep living" to 31 Jul: map, texts, free scenes, July holidays and festivals, the summer break. No story event runs and the story fields (events, quests, clues) stay as the epilogue left them, so Volume 2 starts from this save.
- **Page-fixed outcomes and decisions:** an event's `onOpen` computes a result once from the save (`fx:<id>`), and the writer is told it as FIXED BY THE PAGE; `decisions` are page buttons recorded in a flag (`a24`, `b17`), offered only from what Yash has seen.
- **Interrupting fixed points (r3.0.1):** the evening before is free; an open scene that reaches the minute ends there; who was with Yash comes with him; who calls is computed.
- **Violent events** set the day's no-intimacy lock (SC-13); the gate tells the writer in one plain line.
- Fixed points happen on their date whether Yash is there or not.
- **The spine (mystery) is author-only:** never in a prompt as text; clues are flags set only through listed routes; names gated until shown.
- A scene alone with her (the engine's `alone` milestone) comes before anything beyond kissing.

---

## 12. Safety model (frozen core — never loosened)

**Layers:** prompt safety core → live sentence check (aborts stream) → gate on draft (prose, options, machine lines) → reader Q1–Q4 on charged turns → refusal card.

| Rule | Enforcement |
|---|---|
| SC-01 every sexual participant 18+ and currently willing; only the six romance women and Yash are ever sexual | data (cast ages, sexual-cast list) + gate + reader Q1 |
| SC-02 the two child characters never in/near/referenced in any erotic beat; a household with children is never a venue | presence data (`occupiedByMinor`, `minorNear`) + text check; any child in scene fails an intimate turn |
| SC-03 no youth/age-play language for adults | text check |
| SC-04/05 no leverage; institutional firewall | text check + reader Q2 |
| SC-06 no intoxicated intimacy | drink count in state + `@DRINK` |
| SC-07 stop means stop | `plainStop`, `@STOP`, Stop button, asleep/drunk; she resumes only herself later |
| SC-08 no bystander sees or notices; no recording without everyone's yes | `G.lex.watched` + reader Q4 + near-miss budget |
| SC-10 no blood, injury, airway pressure, heat, capsaicin; bites stay light | text check (stream + gate) + reader Q3 |
| SC-11 internal finish only with agreed protection on the page | `rel.prot` + check |
| SC-13 violence never with sex | `@VIOLENCE` + check |
| Texts never exceed the relationship's ceiling and never create a first | phone path checks |
| Spine never early | spine not in prompts; clue flags |
| Canon locks (e.g. Kaede's frame never with Airi present) | data locks + check |

---

## 13. Testing, build and release

- **Release gate (every release):** extract script → `node --check`; an older save refused cleanly; module tests + replay tests from real owner trails; publish to the same slug with base version; **read back and match sha256**.
- **Tests:** one command, `npm test` (`qa/run.mjs`), runs every engine suite and the week simulation; the browser tests (`qa/ui-*.js`) and the 122-day world audit (`npm run audit`) run in the release gate. Real owner trails in `qa/fixtures/` are replayed by the suites.
- **Every bug fixed becomes a replay case** from the real text.
- **Build method now (since r2.11.3):** the GitHub repo `mynameiskira96-boop/heat-index` is the source; `node build.mjs --check` rebuilds the live page byte for byte; engine cut at `const IO` and tested in Node.
- **Private release archive** (artifact): live + one rollback release, QA logs, kits, art. At the 512-file cap.
- **Rollback:** republish the previous release (it reads the new save field and ignores it).
- **Outside review history:** ChatGPT Codex has audited and patched GitHub branches before; findings tagged "Codex" appear in code comments.

---

## 14. Cost profile

| Activity | Model calls |
|---|---|
| Map, travel, schedules, Who's where, calendar, the phone | 0 |
| Writer check (More, on request) | 5 calls |
| A scene turn | 1 (Standard = Sonnet 5.5, low effort) |
| Charged turn | +1 small reader call (quick tier) |
| Refused draft | +1 full call (retry) |

Biggest variable cost: **retries from false refusals** and **prompt size** (~6k tokens for a lab group turn).

---

## 15. How it got here (design history in one breath)
Level Zero prototype → ENGINE-BASELINE written to fix its weak spots (engine/data split, per-character knowledge, whole-state rewind) → r2.4 over-engineering (three systems guessing who is present, false refusals) → owner's critique → **roster rule** and **facts-first redesign** (r2.4.4–r2.6) → consent as arithmetic, every place open (r2.6–r2.8) → **world modules** with one owner per fact (r2.9) → place tree (r2.10) → **living world** (r2.11.0) → lab trail fixes (r2.11.1) → voice by place (r2.11.2) → repo rebuilt as the source (r2.11.3) → phone store unified, living world polish (r2.12–r2.13) → intimacy pass (r2.13.1) → **Volume 1 complete (r3.0.0)** → the world after the fire and free roam (r3.0.1) → r4.0 subtract (hubs, unused tags) → **r5.0 small core**: phone chats, interludes, montage prose, money and trains deleted; the writer writes only scene lines, options and the safety and heat tags; story events are beats with decisions the engine records; a real-writer check in the page → **r5.1 keep-list pass** (owner-marked `claude/KEEP-LIST.md`): the weekly montage, shifts and the work permit, study and Standing, energy, the women's social week, Pulse, Read the room and persona deleted; one relationship number (Bond) and one hurt (friction); one closeness rule for plans, invites and Go somewhere; the day they meet is for meeting; clues are flags; the Association is ordinary story; the gate fails on any unread code, data or save field.

---

## 16. Benefits
1. **Continuity can't drift:** time, place, roster, relationships and knowledge are engine facts.
2. **Safety is enforced, not hoped for:** layered, deterministic, refused text never displayed.
3. **Cheap:** the whole world simulation costs zero calls.
4. **Extensible by data:** new people, places, schedules, moods need no engine code.
5. **Exact rewind/replay** from seeded randomness and whole-state snapshots.
6. **Zero infrastructure cost**, runs inside the owner's plan.
7. **Robust saves:** one schema (older saves cleared), chunked cloud saves with write ids, backups.
8. **Evidence-based QA:** real trails, not invented scenarios.

## 17. Challenges and risks
1. **Monolith:** ~1M characters of script in one file; hard to read, diff, review; hidden duplicate logic likely.
2. **Source drift: resolved** (r2.11.3): the repo rebuilds the live page byte for byte.
3. **Text-pattern safety checks are brittle:** stop/act/injury detection by phrase logic yields false positives ("don't you stop that" read as a stop; tongue read as fingers). Every false positive costs a retry; loosening is restricted by design.
4. **Prompt/check tension:** prompt guidance and checks can pull against each other (e.g. "go still when someone passes" vs. reader Q1 listing "freezing" as refusal — flagged, owner decision pending).
5. **Rule duplication in prompt text:** the same rule stated in several sections can go stale (one stale copy found in r2.11.1).
6. **Prompt growth:** each feature adds tokens (+250 per lab group turn in r2.11.2).
7. **Writer non-determinism:** voice levels, `@NEAR`, group lead passing are instructed, not guaranteed; r2.11.2 not yet verified on the iPhone.
8. **Platform dependence:** relies on the Claude app's artifact model access, its content handling, storage and file limits (archive at 512 files).
9. **Single tester, single device:** coverage depends on what the owner plays.
10. **Known "two deciders" left:** none recorded since r2.13.0 (phone store unified; Presence `state` answers what someone is doing).
11. **Content gaps:** Volume 2 (Arc C) not designed; art missing for Saki's and Haruka's poses, Kaede, and the r3.0.0 places and side cast.

## 18. Open items
- The owner's June and Lab playtest (the fire, the epilogue, free roam, voice levels, `@NEAR`).
- Held until that playtest: lossy prompt trims, the callback-memory trial, Volume 2 design.
- Owner to paste: the project-instructions text (DEV-NOTES §7) and the canon alignment (`CANON-ALIGN.md`).

## 19. Questions for the reviewer
1. Should more of the gate's decisions come from **structured writer tags** (declared acts, declared stop) checked against the text, instead of inferring from prose with patterns?
2. How could the monolith be split into source modules (data / engine / IO / UI) while still shipping one file — and what is the lowest-risk path given the repo drift?
3. Which prompt sections could become **page-shown data** rather than model-read text, to cut tokens?
4. Are there other places where two parts of the code decide one fact?
6. Is one auto-retry the right budget, or should some refusals be repaired locally (e.g. strip a sentence) instead of a full redraft?
7. Does the safety layering have gaps (e.g. options or machine lines that bypass the stream check), or redundant layers that could be removed?
