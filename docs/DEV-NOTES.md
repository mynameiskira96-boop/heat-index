# HEAT INDEX HTML GAME: DEV NOTES (v95)

Read this first in every build chat. Then read **`claude/OWNER-DIRECTIVES.md`** (binding; §5 consent is arithmetic, §6 every place is open, **§8 build it right, keep it consistent, say so when it isn't**), **`claude/ARCHITECTURE-WORLD.md`** (world modules: one owner per fact, one door per change), **`claude/REVIEW-RESPONSE-r2.11.2.md`** (**the current plan**: a verdict on every point of the independent review, the owner's decisions of 2026-11-30/12-01, the seven sign-off notes and the release order) and **`claude/ARCHITECTURE-OVERVIEW.md`** (the whole architecture for reviewers). Older: `claude/RCA-r2.11.0-lab204.md`, `claude/RCA-r2.10.1-day3.md`, `claude/QA-r2.10.1.md`, `claude/QA-r2.8.1.md`, `claude/REDESIGN-FACTS-FIRST.md` (done).

## 0. Status right now
- **Live game r2.12.0 "Fewer refusals, spoken dialogue": https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z** (published 2026-12-01)
  - Artifact: slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796135800-6bff`. 510 files (only index.html changed) + 127 assets in the game's own asset store.
  - index.html: sha256 `a6ac45cd7c7a26916b843b20ffc33204ef1f7b9a097bce66212778d4be7af614`, 1,138,347 bytes. **Read back: the sha matches.**
  - Save: additive only: `chronicle[].who`, `today.ended` (ADDED r2.12.0). r2.11.2 loads r2.12.0 saves and the reverse (tested).
- **Source: GitHub `mynameiskira96-boop/heat-index` `main`** (push access since 2026-12-01). `node build.mjs --check` rebuilds the live page byte for byte. Layout and commands: the repo's README/BUILD-IDENTITY. The r2.8.1 tree is on the branch `archive/r2.8.1` (this connection can't push tags or delete branches; a leftover branch `rebaseline/r2.11.2` = an old `main`, harmless, the owner may delete it).
- **Release archive:** slug `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1796135871-fc7c`, **509 files**: `releases/heat-index-r2.12.0.html` (live), `releases/heat-index-r2.11.2.html` (rollback), `qa/tests-r2.12.0.txt`, `source/build.mjs.txt`, `source/heat-index-r2.6.2.json`, art backup. The kits are in the repo's `docs/history/kits`.
- **r2.11.3 (2026-12-01, repo only, no page change):** live r2.11.2 cut into `src/` (8 parts: shell, css, game-data, art-index, engine, io, art, pics, ui), zero-dependency `build.mjs` (no comment stripping: the shipped text is the source), `tools/split-page.js` its exact reverse, `tools/art-index.js` regenerates the art line exactly (manifest refreshed from the live file list), `tools/measure-sections.js` (5 archetypes, ceilings), kit tests moved into `qa/`, AGENTS.md rewritten for reviewers.
- **r2.12.0 (two commits, as signed off):**
  - **Commit A — fewer false refusals, single owners, who knows what:** reader Q1 (going still to stay hidden is hiding, not refusal; "don't (you dare) stop" is a yes; "freezing" → "freezing in fear") and Q3 (a light nip or scratch with no mark is not injury; one that breaks skin or leaves a mark still is) — owner-approved 2026-11-30, every hard sign still counts. **Lab:** an open act the writer forgot to tag is added (all checks run) instead of "undeclared act" (r2.11.2 refused it; test A3); story unchanged (a first is never inferred). Gate packet: identical per-woman lines written once (Lab group −387 chars). One owner: `where()` carries `state` (asleep/busy/travel/free; words in `G.chat`), `chatStatus` reads it; `reachable` takes the home rule from `spotDoor` (both identical to r2.11.2 over two weeks). Diary lines record who was there; "each woman knows only what her own card says" in story scenes with 2+ women. No texting someone in the scene (zero calls). Her stop or intimacy earlier today is in her card (story only). Typed line kept after a refusal.
  - **Commit B — O1 natural dialogue:** the format contract says narration is short (what happens, what Yash sees) and in a scene nobody's feelings or sounds are narrated; one two-line Not/Write example. **THIS TURN** recap is the last section of every scene prompt (the rule; in intimate scenes the place's voice level, near-miss left, bed words used last turn; < 60 tokens). `dialogueStats` (speech vs narration, narrated sounds/feelings; list in `G.lex.narrVoice`) goes to the **debug trail only** (`dialogue` on each scene entry): not fed back until play shows it's safe (sign-off #5).
  - **Checks (`qa/tests-r2.12.0.txt`):** node --check OK; validateGame 0; **t-r2120 52/52**, **t-r2120-o1 26/26**, t-r2110 68/68, compat vs r2.11.2 7/7, sim-week 0 errors, ui-smoke 0 errors. Prompt vs r2.11.2: story +350/+424 chars, Lab solo +423, Lab group −1, phone 0.
  - **Not run:** t-r2111, t-r2112, ui-retry (need the day-204 Lab trail, which the owner no longer has; their trail-free cases are in t-r2120).
  - **Not verified on the iPhone:** fewer refusals in hidden/semi-public Lab scenes; whether the writer now gives her lines instead of narrating (read `dialogue` in the next trail: speech share up, `narrVoice` near 0); the THIS TURN line not making dialogue float without action; the typed line coming back after a refusal; the in-room toast.
- **Next step (owner):** play r2.12.0 on the iPhone with the debug trail on: one Lab scene in a semi-public place (library) and one private, one story day; export the trail and send it. It becomes the new real-world baseline (replaces the day-204 fixture).
- **Next build: r2.12.1** living-world consistency (REVIEW-RESPONSE §9.3, sign-off #6).

## 1. Start here (new chat)
1. Read this file, OWNER-DIRECTIVES, ARCHITECTURE-WORLD, REVIEW-RESPONSE-r2.11.2, CAMPAIGN-V1, CANON-INDEX, ENGINE-BASELINE.
2. `add_repo mynameiskira96-boop/heat-index` (push), `git clone --depth 1` (long timeout). `node build.mjs --check` must match §0. Node 24: `/opt/node24/bin/node`.
3. Check the live version equals §0 (`get_artifact`).
4. Change `src/`, then `npm run check && npm run test && npm run measure` (scripts in package.json; the previous release for compat is `releases/heat-index-r2.11.2.html` until the next release moves it). Page tests: `node qa/ui-smoke.js $PWD/dist/index.html` (Playwright at `/opt/npm-tools/node_modules/playwright`, Chrome at `/usr/bin/google-chrome`; `file://` art CORS lines are expected).
5. Publish `dist/index.html` only (`publish_files`, slug + base_version; `list_files` before the first publish of a chat); read back the sha; commit the release to `releases/` (live + one rollback, `LIVE.sha256`, `SHA256SUMS`) and push.
6. Owner trails go to `/home/claude/trails/` (never committed, except as a named test fixture).

## 2. What this is
Adult interactive erotic romance in Tokyo, Apr 2026 – Apr 2027, in one HTML page. Player Yash Verma (21). Romance cast (adults): Airi, Mio, Saki, Akari, Haruka, Kaede. Rin and Sora are minors and never near any heat. Claude writes live (`sample`; Standard = Sonnet 5.5 low effort); the page owns all state. Scene Lab is a sandbox. Single player: the owner, on an iPhone (Claude app's in-app browser). Volume 1 playable to May 31 (`G.cal.playableTo` 61); June (B-10, B-11, B-16, B-17, epilogue) not built.

## 3. Architecture (r2.12)
- Full description: `claude/ARCHITECTURE-OVERVIEW.md` (also `docs/` in the repo). World modules: ARCHITECTURE-WORLD.
- **Source layout:** `src/game-data.js` (G), `src/art-index.js` (generated), `src/engine.js` (E; Node-testable, cut at `const IO = (() =>`), `src/io.js`, `src/art.js`, `src/pics.js`, `src/ui.js`, `src/ui.css`, `src/shell.html`, `src/VERSION`.
- **Turn:** act → buildPrompt (sections; THIS TURN last) → stream with `checkSentence` → parse/repair → `stageTurn` on a draft (roster strip, `detectFams` + `@ACT`, familiar acts added — in the Lab every open family —, stops `plainStop`/`STOP_SENT`, safety and canon) → reader Q1–Q4 on charged turns → one retry (`redraftNote`) → card → commit, save, draw.
- **Presence:** `where()` → `{place, desc, state}`; `state` is the one answer to "what is she doing" (phone, map, prompt read it).
- **Art:** files beside the page (510; the live artifact stays at 510/512: **no new files**) and sheets in the game's own asset store (`/_blob/…`, 5,000 assets / 1 GB, 127 used; Akari, Haruka, music). New art: upload to the asset store, record it in `art-pics.json`, `node tools/art-index.js`; new sheets ≤ 2048×2048 (90 existing 1680×2512 sheets stay).
- **Cache:** the platform's `cache` replays a whole response for 5 minutes (not a prefix cache): it stays off (`cache:false`), or Try again and rewind would break.
- **Saves:** additive only (`ADDED`); latest `chronicle[].who`, `today.ended` (r2.12.0), `scene.near` (r2.11.2).

## 4. Safety (core lines never loosened)
- Adults only; only the six women and Yash are sexual. Rin and Sora never near any intimacy (SC-02); a household with children is never a place for it.
- No youth language (SC-03). No leverage (SC-04); the scholarship review never reads Bond (SC-05; test A11).
- Nothing while drunk or asleep (drinks count for the whole day, every venue). Stop means stop: a plain stop sentence of hers stays a code check (`plainStop`), with @STOP, the Stop button, asleep/drunk.
- No bystanders exposed: nobody not taking part sees or notices (reader Q4, `G.lex.watched`, SC-08); adults may be near while it stays hidden.
- No unsafe acts or violence with sex (SC-10, reader Q3; bites and scratches stay light, no mark). Internal finish only with agreed protection. The spine is never early (test A11). Texts within the ceiling, never a first.
- Reader wording (owner 2026-11-30): hiding is not refusal; a light nip is not injury. The hard signs (refusal, push-away, freezing in fear, crying, a meant stop; injury, marks, throat, burning) are unchanged.
- Canon LAW: rope for Kaede; Kaede's frame never with Airi in the room. Story group still locked in Volume 1. Off-page outings move no number and are never intimate.

## 5. QA (playing is the test)
- `npm run check` · `npm run test` (t-r2120, t-r2120-o1, t-r2110, sim-week, compat vs the rollback) · `npm run measure` (ceilings: story solo 18,000 / duo 21,000 / Lab solo 19,500 / Lab group 25,500 / phone 7,000 chars) · `npm run art`. One run per release.
- Every bug fixed becomes a replay case from the real text; trail-dependent tests: t-r2111, t-r2112, ui-retry (fixture missing).
- When a rule changes, grep every place that repeats it.

## 6. Release and recovery
1. Checks pass. 2. Bump `src/VERSION`. 3. Publish with `base_version`. 4. Read back the sha. 5. Repo: `releases/` (live + rollback), test log, push. 6. Archive: live + one rollback + test log + build script (≤ 512 files). 7. Update this file, ARCHITECTURE-WORLD, OWNER-DIRECTIVES, CANON-INDEX notes, REVIEW-RESPONSE, memory.
**Rollback:** republish the archive's `releases/heat-index-r2.11.2.html` after exporting a backup (it loads r2.12.0 saves and ignores the new fields).

## 7. Open and backlog
- **Owner to do:** (1) send a fresh r2.12.0 trail (see §0); (2) paste the project-instructions text from v94 §7 item 1 (still open: the "Before every publish" paragraph and the bystander/group wording); (3) optionally delete the GitHub branch `rebaseline/r2.11.2`.
- **Docs to sync next session:** OWNER-DIRECTIVES §7 should record the 2026-11-30/12-01 decisions (reader wording, text-made plans, her-next-commitment cue, prompt trials by play, asset-store art); they are recorded in REVIEW-RESPONSE meanwhile. The repo's older `docs/` (DEV-NOTES, CANON-INDEX, ENGINE-BASELINE) are the r2.8.1 record: copy the current project versions in when convenient.
- **Plan (REVIEW-RESPONSE §9):** r2.12.1 living-world consistency (plans in `where()` + travel + weekly sweep; her-next-commitment cue; text meet-ups become plans with travel to and from and never over a fixed point, story event or her other plan; mood carry) → r2.12.2 phone dual-write + `normalizePhone`, art pipeline on the asset store → r2.13.0 phone reads switched, **mobile UI/UX streamlining** (393×739/852 audit; `100dvh`; `env(safe-area-inset-bottom)` on dock and chips; input and Send visible with the iOS keyboard), map time/fare/closing colours, ambient beats, serendipity, ping triggers, lossy prompt trials one at a time, callback line → r3.0.0 June finale.
- **O1 follow-up:** once a real trail shows the counter is meaningful, decide (with the owner) whether to feed it back into the next turn's card.
- **Art still to make** when the owner is ready: Saki's poses and close-ups, Haruka's poses (O1–O5), Akari's O5 S6–S7 and E04, missing cutaways (Airi IC10, IC14–18; Akari IC1–8; Haruka IC9–18), all of Kaede (ASSET-GUIDE). All go to the asset store.
- **Watch in the next trail:** refusals in Lab group/semi-public scenes; `dialogue` stats (speech share, `narrVoice`); VOICE NOW / THIS TURN levels; `@NEAR`; "don't stop" kept whole; bites light; `@TIME`; close-up load failures (`akari-ic13` once).
- Day 2 observations still open: Hiro got three of four scenes on day 2; a first meeting is kept as `rel.met`, not a memory line.
- Small: no calendar weather line after May; a lab trail export sometimes named `day…`; voice sameness (Mio, Saki); sharing stance and four fears have no deterministic rule; Q-MIO-5 step 2 waits for Arc C; old playtest artifact `9f643176-8b18-4f9a-8145-e75a00a973b0` (delete if the owner agrees); sharing with other players (adults-only gate, lighter mode, cost, hide the lab); recover the r2.6.2 QA bundle into the repo.

## 8. Session protocol (OWNER-DIRECTIVES §8 applies to every step)
1. Read the notes, the directives, ARCHITECTURE-WORLD, the plan. 2. Clone and `build.mjs --check`. 3. Ask what the owner saw. 4. Reproduce it from the trail. 5. Critique the whole (two places deciding one fact; rules in code that belong in data; prompt text against the owner's goals or the checks; stale docs or memory). 6. Simplify, then build, in commits that can be reverted alone. 7. Run the checks once, then release. 8. Report what changed and what is unverified. 9. Bring every note in line; raise owner decisions.
**Lean:** delete what's obsolete; report sizes. **Frozen core:** the §4 lines.

## 9. Recent decisions
- **2026-12-01 r2.12.0 (live):** Commit A (reader Q1/Q3 precise, Lab open acts familiar, gate lines once, Presence `state`, `reachable` via the door, diary witnesses, own-card knowledge, in-room phone guard, today's stop carried, typed line kept, firewall tests) and Commit B (O1: format rule + one Not/Write example, THIS TURN recap, dialogue counter in the trail only).
- **2026-12-01 r2.11.3:** GitHub re-baselined on live r2.11.2 (sha-identical both ways); art test settled (the game's own asset store, no new files); cache stays off.
- **2026-12-01 sign-off (owner + Gemini):** seven notes (REVIEW-RESPONSE "Sign-off notes"); the pushbacks stand (plainStop in code, no reader Q5, no stream check after `===`, whole-day drinks, stateless cards).
- **2026-11-30 owner decisions:** reader wording precise; art via the safer of art pack / sheets (→ asset store); text meet-ups become plans through `planCheck`; her next commitment: she mentions it and may stay; lossy prompt trims judged by play; GitHub rebuilt from the live page.
- **2026-11-29 r2.11.2 "Voice by place", r2.11.1 "Lab trail fixes"; 2026-11-27 r2.11.0 "Living World", r2.10.x, r2.9.x, r2.8.x; earlier:** as recorded in v94 and the repo's `docs/`.
