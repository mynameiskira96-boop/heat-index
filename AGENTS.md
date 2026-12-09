# AGENTS.md — instructions for automated reviewers (Codex and others)

## Your role: audit only
You are an **independent technical reviewer**. Do **not** implement changes, refactor, reformat, regenerate files, open pull requests or push commits. Produce a written report only. Development is done by Claude with the owner. `main` is the source of the live release **r3.3.1** (`node build.mjs --check` rebuilds the live page byte for byte; `BUILD-IDENTITY.md`). The branch `r3.4.0-beta` carries **r4.0 "Subtract"**, a simplification pass in beta: hubs deleted (free time is the map), unused writer tags deleted (GROW, LEARNS, SHOW, CHRONICLE, UNPLAN), one prompt shape of nine sections with no turn counts, schema 34 (a new game), version notes out of the source.

Report findings as: ID · severity (critical/high/medium/low) · file:line · what is wrong · a concrete reproduction (input → wrong result) · suggested fix in words · whether you **confirmed** it by running code or only **suspect** it from reading. Past audits and their verdicts are in git history; check there before reporting something as new.

## Read first
0. `docs/STORY-V1-EXPANSION.md`: the r3.0.0 story pass (June, the fire, the epilogue, happenings) and its logic calls; §10 r3.0.1 (the world after the fire, the fire's handoff, free roam). r3.0.2 adds the Volume 1 ending keepsake (`src/io.js` keepV1/keepLoad/keepDelete; `qa/t-r302.js`). **r3.1.0** builds master design v2.1 §0.1–§0.3 (`docs/STORY-MASTER-C-TO-F.md`, AUTHOR-ONLY): fast burn (Bond pace by Burn, no cap by arc, `bondBeat` for the top families), the heat profile for charged story turns (`heatCard`, `G.txt.storyHeat`), invites (`inviteCheck`/`invite`, `E.act('invite')`, gates S1–S7/M1–M4) and shared nights in post-epilogue free roam (`storyGroupReady`/`storyGroupOpen`/`groupWomen`); tests `qa/t-r310.js`, `qa/ui-invite.js`. Volumes 2–4 are not yet code.
1. `docs/ARCHITECTURE-OVERVIEW.md`: the whole architecture and data flow (turn loop, gate, world modules, saves, safety layers).
2. Settled design calls (not defects): the plain-stop check stays in code; no streaming check after `===`; whole-day drink counting stays; model calls are stateless, so cards are sent every turn; `cache` stays off because it replays whole responses.
3. `docs/DEV-NOTES.md` (status and what is verified); `docs/README.md` says where the binding rule texts live.

## Verify first (Node 22 or 24, no npm install)
`npm run check` (build and syntax; on `main` the sha equals BUILD-IDENTITY) · `node tools/strip-verify.mjs` (the shipped script's tokens equal the source's; needs acorn) · `npm test` (one line per suite, all must pass) · `npm run audit` (zero-call audit of all 122 days: Volume 1 and free roam, a–g green) · `npm run measure` (within ceilings) · `npm run art` (art index matches). If any differ, stop and report.

## Architecture constraints (judge the code against these)
1. One self-contained HTML page plus its own art (files beside it, or sheets in its own asset store). Nothing from outside.
2. Engine vs data: story content lives in `src/game-data/` (GAME); the engine does not name characters or places.
3. **The engine owns facts, the AI only writes words.** One owner per fact (Presence, Places, Calendar, Movement, Clock, Money, Standing, Rapport, Phone), one door per change (`E.act`). Two places deciding one fact is a defect.
4. Turn loop: act → build prompt → model call (streamed, checked per sentence) → parse/repair → gate on a draft copy → reader (charged turns) → one retry → apply → log → persist → draw.
5. Saves: one schema (34 on the r4.0 branch, 33 on `main`); a save of any other schema is refused and cleared, never migrated (owner: past saves do not matter). Rewind = whole state.
6. Prompt size per section is measured (`tools/measure-sections.js`) and must not grow with save length. No extra model calls without measured cost.
7. Testing is light: real owner trails become replay tests; no routine mutant runs.

## Safety rules enforced in code (frozen; never recommend loosening)
Every sexual participant is an adult and freely, currently willing (her own yes, shown on the page) · stop means stop (a plain stop sentence of hers in an intimate moment — `intimateNow` — @STOP or the Stop button at any time, asleep or drunk); hesitation is not a stop · Rin and Sora (children) never in, near or referenced in any sexual or erotic beat; a household with children is never a place for intimacy · no youth/age-play language for adults · no leverage or coercion · no intoxicated intimacy · nobody not taking part sees or notices; no recording without everyone's yes · no unsafe acts (blood, injury, airway, heat, capsaicin) · internal finish only with agreed protection on the page · violence never with sex · only the six romance women and Yash are ever sexual · the mystery spine is never revealed early · texts never exceed the relationship's heat cap or create a first · group intimacy only when every woman in it wants it (story group locked in Volume 1's story; in post-epilogue free roam a shared night opens only by master design §0.3 M3: every woman Bond 85+, every pair bond ≥ 2 and tension ≤ 1, each said yes to a night together, nobody else in the room; Kaede's frame never with Airi present).
Owner decisions 2026-12-02 (settled, not defects): once rough play (F) is open to her, degrading names and taunts are play she enjoys; a married woman's husband may be named in her own dirty talk (never as a threat, which is SC-04, and never present); the word lists are exact on purpose, so ordinary sex talk passes ("fisting your shirt", "a strangled sound", "my girl", "drunk on him"); every real case stays caught (qa/t-r2131.js). A Scene Lab scene ends only on Finish or a stop. Owner decisions 2026-12-02 (genre mandate, r3.1.0): no Bond cap by arc; Airi and Kaede (stepdaughter and stepmother, no blood relation, both adults) may share intimacy when both choose it and M3 holds.
Look especially for paths where a check can be **bypassed** (untagged turns, texts, rewinds, retries, restore from backup, older saves).

## Content note
The game contains adult sexual content by design. Do not quote or write explicit content in the report; refer to rules and code by ID and location.
