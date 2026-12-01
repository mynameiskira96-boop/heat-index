# HEAT INDEX HTML GAME: DEV NOTES (v96)

Read this first in every build chat. Then read **`claude/OWNER-DIRECTIVES.md`** (binding; §5 consent is arithmetic, §6 every place is open, **§8 build it right, keep it consistent, say so when it isn't**), **`claude/ARCHITECTURE-WORLD.md`** (world modules: one owner per fact, one door per change), **`claude/REVIEW-RESPONSE-r2.11.2.md`** (**the current plan**: a verdict on every point of the independent review, the owner's decisions of 2026-11-30/12-01, the seven sign-off notes and the release order) and **`claude/ARCHITECTURE-OVERVIEW.md`** (the whole architecture for reviewers). Older: `claude/RCA-r2.11.0-lab204.md`, `claude/RCA-r2.10.1-day3.md`, `claude/QA-r2.10.1.md`, `claude/QA-r2.8.1.md`, `claude/REDESIGN-FACTS-FIRST.md` (done).

## 0. Status right now
- **Live game r2.13.0 "Phone step 2, mobile UI, zero-call world": https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z** (published 2026-12-01)
  - Artifact: slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796139107-5da8`. 510 files (only index.html changed) + 127 assets in the game's own asset store.
  - index.html: sha256 `c314e2f33a62327c6263b95e7dae8eb52cdd657b0812b855b9cadfdb078f3c9d`, 1,157,372 bytes. **Read back: the sha matches.**
  - Save: additive only (ADDED r2.13.0: `phone.seq`, `phone.lh`, inbox entries in the threads, `today.spotted`; r2.12.1: `phone`). r2.12.1 loads r2.13.0 saves (from the mirrored `chats`/`msgs`) and r2.13.0 loads r2.12.1 and r2.12.0 saves (tested both ways, t-r2130 P2, compat 7/7).
- **Rollback: r2.12.1**, sha256 `d78b967284f1b791d05ed33243cce207366946e99028a6a787c5b506cd9ce70f`.
- **Source: GitHub `mynameiskira96-boop/heat-index` `main`** (`node build.mjs --check` rebuilds the live page byte for byte). The r2.8.1 tree is on the branch `archive/r2.8.1`; the leftover branch `rebaseline/r2.11.2` is harmless (owner may delete it).
- **Release archive:** slug `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1796139122-f0b3`, **5 files**: `releases/heat-index-r2.13.0.html` (live), `releases/heat-index-r2.12.1.html` (rollback), `qa/tests-r2.13.0.txt`, `source/build.mjs.txt`, index.html.
- **r2.12.1 (2026-12-01):** living world (plans and her travel to them first in `where()`; weekly 15-minute sweep; her-next-commitment cue; text meet-ups become plans through `planCheck` with travel both ways, never over a fixed point, story event or her other plan); phone step 1 (`normalizePhone` dual-write); asset guard in the build (no new files in the live 510/512; new sheets ≤ 2048² in the asset store); cleanup (archive 509 → 5 files; stale docs, kits and old configs out; dead `whereIs`, `G.travel`, `G.anchorFor` removed); engine/UI/data in domain folders (sha-identical). Bug fixed: a tapped plan threw "where is not a function" (test L1).
- **r2.13.0 (2026-12-01):**
  - **Phone step 2:** every read goes through `threadsOf`/`inbox` on `S.phone`; page-made messages are inbox entries in the sender's thread; `mirrorPhone` rebuilds `chats`/`msgs` before each save; `load` keeps the phone when `phone.lh` matches the old stores, otherwise rebuilds (so a save touched by r2.12.1 is safe). Double inbox loops removed.
  - **Presence:** the scene's cast is at the scene at the current minute (scene lock); travel results carry `to`/`from`.
  - **O2 mobile UI (393×739, 393×852):** reading-mode typed box now really appears (**it was missing in r2.12.1: only Cancel/Send were copied**); primary choice contrast 1.11 → gold with dark text; every tap target ≥ 44 px (VN tools, extras row, segmented controls, Close, Make a plan, in-campus marks); iOS keyboard lifts the panel (`visualViewport` → `--kb`, dock hidden while typing, 16 px text so iOS doesn't zoom); `100dvh`; choice panel ≤ 56%. Already fine before: safe-area padding, Reduce Motion, choice chips with deltas, dock unread badge.
  - **Map:** travel time and fare on each pin; closing-soon pins in amber; world beats on the place view (someone due here soon, closes within the hour, rain later, last train / taxi).
  - **Zero-call polish:** spotted on the way (seeded, 40%, once a day each; "Walk with her" / "Let her go"); ping reasons as data (`G.chat.pingOrder`: plan, plannow, rough ≥ 600 busy minutes, news); quiet-place subtext in VOICE NOW (semi-public and public); GETTING HOME facts after 22:30 away from the Residence (last train, ride, taxi, his purse). IN-01 verified in code (`allowedCards` + refusal `IN-01 card …`), now tested.
  - **Checks (`qa/tests-r2.13.0.txt`):** node --check OK; validateGame 0; **t-r2130 41/41**, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r2.12.1 7/7, sim-week 0 errors, ui-smoke 0 errors; art index matches. **60-day audit (`npm run audit`) a–g all green** (nobody in two places; no impossible travel; no witness leak; no minor on the map, no intimacy in a household with children; every art reference resolves — Kaede has no art yet; prompts within ceilings; 60-day save 65 KB packed = 1.3% of 5 MB). **UI audit:** 0 targets under 44 px, 0 low-contrast text on solid backgrounds, no sideways scroll, input and Send above the simulated keyboard.
  - **Prompt (chars, vs r2.11.2):** story solo +350, duo +672, Lab solo +497, Lab group +122, phone +210; all under the ceilings. vs r2.12.1: Lab +117 (quiet-place subtext), the rest 0.
  - **Not run:** t-r2111, t-r2112, ui-retry (need the day-204 trail).
  - **Not verified on the iPhone:** the real iOS keyboard (the audit simulates it); whether the typed box focus opens the keyboard in the Claude app's browser; the spotting card and world beats feeling natural; whether "rough day" pings read right; the GETTING HOME line making options weigh the taxi without lecturing; phone threads after a real rollback to r2.12.1 and back. Text over photos (6 lines in the scene view) is not contrast-measured.
- **Held until the owner playtests r2.13.0:** lossy prompt trims, the callback-memory trial, r3.0.0.
- **Next step (owner):** play r2.13.0 on the iPhone with the debug trail on: type a line in reading mode, cross town by map (watch for a spotting), stay out past 22:30 once, let a day pass for a ping; one Lab scene in the library. Export the trail and send it.

## 1. Start here (new chat)
1. Read this file, OWNER-DIRECTIVES, ARCHITECTURE-WORLD, REVIEW-RESPONSE-r2.11.2, CAMPAIGN-V1, CANON-INDEX, ENGINE-BASELINE.
2. `add_repo mynameiskira96-boop/heat-index` (push), `git clone --depth 1` (long timeout). `node build.mjs --check` must match §0. Node 24: `/opt/node24/bin/node`.
3. Check the live version equals §0 (`get_artifact`).
4. Change `src/`, then `npm run check && npm run test && npm run measure` (scripts in package.json; the previous release for compat is `releases/heat-index-r2.12.1.html` until the next release moves it); `npm run audit` for the 60-day world audit; `node qa/ui-audit.js dist/index.html dist/audit after` for the mobile audit and screenshots. Page tests: `node qa/ui-smoke.js $PWD/dist/index.html` (Playwright at `/opt/npm-tools/node_modules/playwright`, Chrome at `/usr/bin/google-chrome`; `file://` art CORS lines are expected).
5. Publish `dist/index.html` only (`publish_files`, slug + base_version; `list_files` before the first publish of a chat); read back the sha; commit the release to `releases/` (live + one rollback, `LIVE.sha256`, `SHA256SUMS`) and push.
6. Owner trails go to `/home/claude/trails/` (never committed, except as a named test fixture).

## 2. What this is
Adult interactive erotic romance in Tokyo, Apr 2026 – Apr 2027, in one HTML page. Player Yash Verma (21). Romance cast (adults): Airi, Mio, Saki, Akari, Haruka, Kaede. Rin and Sora are minors and never near any heat. Claude writes live (`sample`; Standard = Sonnet 5.5 low effort); the page owns all state. Scene Lab is a sandbox. Single player: the owner, on an iPhone (Claude app's in-app browser). Volume 1 playable to May 31 (`G.cal.playableTo` 61); June (B-10, B-11, B-16, B-17, epilogue) not built.

## 3. Architecture (r2.13)
- Full description: `claude/ARCHITECTURE-OVERVIEW.md` (also `docs/` in the repo). World modules: ARCHITECTURE-WORLD.
- **Source layout:** `src/game-data/` (G, by domain), `src/art-index.js` (generated), `src/engine/` (E, 12 domain files; Node-testable, cut at `const IO = (() =>`), `src/io.js`, `src/art.js`, `src/pics.js`, `src/ui/` (7 files), `src/ui.css`, `src/shell.html`, `src/VERSION`. A folder's files are joined in name order with nothing between them.
- **Turn:** act → buildPrompt (sections; THIS TURN last) → stream with `checkSentence` → parse/repair → `stageTurn` on a draft (roster strip, `detectFams` + `@ACT`, familiar acts added — in the Lab every open family —, stops `plainStop`/`STOP_SENT`, safety and canon) → reader Q1–Q4 on charged turns → one retry (`redraftNote`) → card → commit, save, draw.
- **Presence:** `where()` → `{place, desc, state, to/from when travelling}`; order: scene lock (current minute) → plans and travel to them → outings → her life. `state` is the one answer to "what is she doing" (phone, map, prompt read it).
- **Phone:** one store `S.phone {v, threads, seq, lh}`; readers `threadsOf`/`inbox`; writer `post`; `mirrorPhone` before every save keeps `chats`/`msgs` for rollback.
- **Art:** files beside the page (510; the live artifact stays at 510/512: **no new files**) and sheets in the game's own asset store (`/_blob/…`, 5,000 assets / 1 GB, 127 used; Akari, Haruka, music). New art: upload to the asset store, record it in `art-pics.json`, `node tools/art-index.js`; new sheets ≤ 2048×2048 (90 existing 1680×2512 sheets stay).
- **Cache:** the platform's `cache` replays a whole response for 5 minutes (not a prefix cache): it stays off (`cache:false`), or Try again and rewind would break.
- **Saves:** additive only (`ADDED`); latest `phone.seq`/`phone.lh`/inbox entries/`today.spotted` (r2.13.0), `phone` (r2.12.1), `chronicle[].who`, `today.ended` (r2.12.0).

## 4. Safety (core lines never loosened)
- Adults only; only the six women and Yash are sexual. Rin and Sora never near any intimacy (SC-02); a household with children is never a place for it.
- No youth language (SC-03). No leverage (SC-04); the scholarship review never reads Bond (SC-05; test A11).
- Nothing while drunk or asleep (drinks count for the whole day, every venue). Stop means stop: a plain stop sentence of hers stays a code check (`plainStop`), with @STOP, the Stop button, asleep/drunk.
- No bystanders exposed: nobody not taking part sees or notices (reader Q4, `G.lex.watched`, SC-08); adults may be near while it stays hidden.
- No unsafe acts or violence with sex (SC-10, reader Q3; bites and scratches stay light, no mark). Internal finish only with agreed protection. The spine is never early (test A11). Texts within the ceiling, never a first.
- Reader wording (owner 2026-11-30): hiding is not refusal; a light nip is not injury. The hard signs (refusal, push-away, freezing in fear, crying, a meant stop; injury, marks, throat, burning) are unchanged.
- Canon LAW: rope for Kaede; Kaede's frame never with Airi in the room. Story group still locked in Volume 1. Off-page outings move no number and are never intimate.

## 5. QA (playing is the test)
- `npm run check` · `npm run test` (t-r2130, t-r2121, t-r2120, t-r2120-o1, t-r2110, sim-week, compat vs the rollback) · `npm run audit` (60-day zero-call world audit a–g) · `npm run measure` (ceilings: story solo 18,000 / duo 21,000 / Lab solo 19,500 / Lab group 25,500 / phone 7,000 chars) · `npm run art`. One run per release.
- Every bug fixed becomes a replay case from the real text; trail-dependent tests: t-r2111, t-r2112, ui-retry (fixture missing).
- When a rule changes, grep every place that repeats it.

## 6. Release and recovery
1. Checks pass. 2. Bump `src/VERSION`. 3. Publish with `base_version`. 4. Read back the sha. 5. Repo: `releases/` (live + rollback), test log, push. 6. Archive: live + one rollback + test log + build script (≤ 512 files). 7. Update this file, ARCHITECTURE-WORLD, OWNER-DIRECTIVES, CANON-INDEX notes, REVIEW-RESPONSE, memory.
**Rollback:** republish the archive's `releases/heat-index-r2.12.1.html` after exporting a backup (it reads the mirrored `chats`/`msgs`; when r2.13.0 comes back it sees r2.12.1's changes through `phone.lh` and rebuilds the phone).

## 7. Open and backlog
- **Owner to do:** (1) play r2.13.0 and send a trail (see §0); (2) paste the project-instructions text from v94 §7 item 1 (still open: the "Before every publish" paragraph and the bystander/group wording); (3) optionally delete the GitHub branch `rebaseline/r2.11.2`.
- **Docs to sync next session:** OWNER-DIRECTIVES §7 should record the 2026-11-30/12-01 decisions (reader wording, text-made plans, her-next-commitment cue, prompt trials by play, asset-store art); they are recorded in REVIEW-RESPONSE meanwhile. The repo's older `docs/` (DEV-NOTES, CANON-INDEX, ENGINE-BASELINE) are the r2.8.1 record: copy the current project versions in when convenient.
- **Plan (REVIEW-RESPONSE §9):** r2.12.1 and r2.13.0 done. Next, after the owner's playtest: lossy prompt trials one at a time (judged by play), the callback-memory trial, then r3.0.0 June finale (B-10, B-11, B-16, B-17, epilogue). Mood carry was not built as its own rule (r2.12.0 carries her stop or intimacy earlier today).
- **Dead-code review (r2.12.1):** removed `whereIs`, `G.travel`, `G.anchorFor`. Kept on purpose: the laundry icon (a reserved atlas cell), ~15 exports used only by checks or called once internally. No live image path removed.
- **O1 follow-up:** once a real trail shows the counter is meaningful, decide (with the owner) whether to feed it back into the next turn's card.
- **Art still to make** when the owner is ready: Saki's poses and close-ups, Haruka's poses (O1–O5), Akari's O5 S6–S7 and E04, missing cutaways (Airi IC10, IC14–18; Akari IC1–8; Haruka IC9–18), all of Kaede (ASSET-GUIDE). All go to the asset store.
- **Watch in the next trail:** refusals in Lab group/semi-public scenes; `dialogue` stats (speech share, `narrVoice`); VOICE NOW / THIS TURN levels; `@NEAR`; "don't stop" kept whole; bites light; `@TIME`; close-up load failures (`akari-ic13` once).
- Day 2 observations still open: Hiro got three of four scenes on day 2; a first meeting is kept as `rel.met`, not a memory line.
- Small: no calendar weather line after May; a lab trail export sometimes named `day…`; voice sameness (Mio, Saki); sharing stance and four fears have no deterministic rule; Q-MIO-5 step 2 waits for Arc C; old playtest artifact `9f643176-8b18-4f9a-8145-e75a00a973b0` (delete if the owner agrees); sharing with other players (adults-only gate, lighter mode, cost, hide the lab); recover the r2.6.2 QA bundle into the repo.

## 8. Session protocol (OWNER-DIRECTIVES §8 applies to every step)
1. Read the notes, the directives, ARCHITECTURE-WORLD, the plan. 2. Clone and `build.mjs --check`. 3. Ask what the owner saw. 4. Reproduce it from the trail. 5. Critique the whole (two places deciding one fact; rules in code that belong in data; prompt text against the owner's goals or the checks; stale docs or memory). 6. Simplify, then build, in commits that can be reverted alone. 7. Run the checks once, then release. 8. Report what changed and what is unverified. 9. Bring every note in line; raise owner decisions.
**Lean:** delete what's obsolete; report sizes. **Frozen core:** the §4 lines.

## 9. Recent decisions
- **2026-12-01 r2.13.0 (live):** phone reads switched to `S.phone` with rollback mirror; O2 mobile audit and fixes (typed box bug, contrast, 44 px taps, keyboard); map time/fare/closing; world beats, spotting, ping reasons, quiet-place subtext, getting home; IN-01 tested; 60-day audit. Owner: hold lossy trims, callback trial and r3.0.0 until the playtest.
- **2026-12-01 r2.12.1:** living world, phone step 1, asset guard, cleanup, domain folders.
- **2026-12-01 r2.12.0:** Commit A (reader Q1/Q3 precise, Lab open acts familiar, gate lines once, Presence `state`, `reachable` via the door, diary witnesses, own-card knowledge, in-room phone guard, today's stop carried, typed line kept, firewall tests) and Commit B (O1: format rule + one Not/Write example, THIS TURN recap, dialogue counter in the trail only).
- **2026-12-01 r2.11.3:** GitHub re-baselined on live r2.11.2 (sha-identical both ways); art test settled (the game's own asset store, no new files); cache stays off.
- **2026-12-01 sign-off (owner + Gemini):** seven notes (REVIEW-RESPONSE "Sign-off notes"); the pushbacks stand (plainStop in code, no reader Q5, no stream check after `===`, whole-day drinks, stateless cards).
- **2026-11-30 owner decisions:** reader wording precise; art via the safer of art pack / sheets (→ asset store); text meet-ups become plans through `planCheck`; her next commitment: she mentions it and may stay; lossy prompt trims judged by play; GitHub rebuilt from the live page.
- **2026-11-29 r2.11.2 "Voice by place", r2.11.1 "Lab trail fixes"; 2026-11-27 r2.11.0 "Living World", r2.10.x, r2.9.x, r2.8.x; earlier:** as recorded in v94 and the repo's `docs/`.
