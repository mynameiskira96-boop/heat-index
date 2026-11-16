# HEAT INDEX HTML GAME: DEV NOTES (v26)

Read this first in every build chat. It is the memory of the project. Claude updates it at the end of every session.

## 0. Status right now
- **Live game r2.1.5b (owner's canon audit fixes on top of r2.1.5: maps, favours, ready-made texts in preview): https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z**
  slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc` · live version `1794786772-50d3` · index.html sha256 `368c67aa8a0a368bbc30218f4c0a548dd57761ef379e1630bc38d7704e0a680b` · 583,713 bytes · + `art/` **414** WebP files (411 + `map-hongo` `868d02cf…`, `map-asagaya` `f43c9338…`, `map-tokyo` `6ec048ab…`; unchanged this release) · contract 0.2.96 · capabilities unchanged (sample, db, user, downloads)
- **Release archive (private): https://claude.ai/artifact/PtiiiMcTzCS9k8Mzckpigm**
  slug `b961b172-8ca7-4bd7-b238-5474a3c08aee` · version `1794786770-4894` · `releases/heat-index-r2.1.5b.html` (live) + `releases/heat-index-r2.1.5.html` (rollback, sha256 `9c6770df…`) · `art/*.webp` (414) · `src/*.txt` · `qa/*.txt` · `tools/art_build.py.txt` · `qa/last-gate.json` (also the catcher-first order).
- Gate (2026-11-16, r2.1.5b, release run): syntax OK · version OK · **265/265 tests · 279/279 mutants** · baseline r2.1.5 **PASS both ways** (save carries every r2.1.5b field filled) · 89 s. Read-back: live sha256 = build; 414 art files, maps unchanged. Screens 393×739: no page errors, no tap target under 40 px. Prompt cost unchanged (hub 4,439 · scene 4,928); the A-14 brief gained one line (only in that scene).
- **Ready-made texts stay in PREVIEW** (Menu → Settings → *Ready-made texts (preview)*, off by default) until the owner has tried them in real play. Final wording: `claude/TEXT-PACKS.md` (r2.1.5b).
- **Not verified (needs real play):** whether the writer records the A-14 outcome reliably in a live scene (parsing is tested on representative output); how the reworded texts feel in play; how a whole day on the map feels; favours vs scene-earned rapport; r2.0.16 items (Light vs Standard, reaction lines); iPhone Safari.
- **Owner to do:** play with the preview on and send notes + the device report's usage lines; review `claude/SIDE-ROUTINES.md` if not done.
- **Next step:** r2.2 "Bonds and growth" (see §10 and the owner's principles in §13).

## 0a. Start here (new chat)
1. Read this file, `claude/QA-AUDIT-2026-11.md` (Part C, Part E), `claude/CANON-INDEX.md` (v5, §4 Q14–16) and `claude/ASSET-GUIDE.md`.
2. Recreate the workspace from the archive: one `read_file` with `paths` (src, qa, both releases, tools: ~2 MB) → `hi/src/<name without .txt>`, `hi/qa/…`, `hi/releases/`, `tools/art_build.py`. `npm i jsdom@24` in `hi/`. `git init`, commit.
   Art: the build needs only the **file names**. Placeholders from the archive's `list_files` unless art changes — then **never publish `dist/art`**; publish index.html only (and new real art files). The three map files are real in the archive (`art/map-*.webp`); copy them real into `dist/art` for screenshots. Files for `publish_files` must live under /home/claude.
3. Fingerprints: the live slug's version must be §0's; `node src/build.js r2.1.5b` must give §0's sha256.
4. Ask the owner what they saw in play.
5. Canon is attached by the owner when needed (CANON-INDEX). Attached 2026-11-15/16: 01, 11–18, 20, 21, 22.

## 1. What this is
Heat Index: adult interactive erotic romance, Tokyo, Apr 2026 – Apr 2027, played as a visual novel. Player: Yash Verma (21, MEXT scholar, Todai). Romance cast (adults): Airi, Mio, Saki, Akari, Haruka, Kaede. Rin and Sora (Haruka's children) are minors and never near any heat. Yash's family (all adults): Papa Rajesh 52, Mummy Sunita 49, Dadi 79, elder sister Diya 27. Mystery spine on dates. Scenes and texts written live by Claude via `sample`; the page owns all state and enforces the Safety Core in code. Single player: the owner.

## 2. Where things live
Live game + archive: §0. Canon: separate project (00–33); dev rule IDs: `claude/CANON-INDEX.md` (v5). This project keeps ENGINE-BASELINE (02, v1.1), CANON-GUIDE (04), DEV-NOTES, CANON-INDEX, QA-AUDIT-2026-11, MAP-PROMPTS (done), TEXT-PACKS (preview wording), SIDE-ROUTINES (owner review), BUILD-PLAN-r2 (historical), BUILD-PLAN-r2.0.5 (superseded), ASSET-GUIDE, PLACES-PROMPTS, SIDE-CAST-PROMPTS, CROWD-PROMPTS, ASSET-KEY/PROMPTS for the six and Yash. Design mockups: https://claude.ai/artifact/HzD5WsSAXSMZX44GJnbGgJ · Vision board: https://claude.ai/artifact/6wyjC8vibthkP29BDkAQoB.
Workspace keeps only: `hi/` (src, art placeholders + 3 real maps, qa, releases r2.1.5 + r2.1.5b, dist), `tools/art_build.py`.

## 3. Architecture (as built)
- Source: `game-data.js` · `engine.js` · `io.js` · `art.js` · `ui.js` · `ui.css` · `shell.html` · `build.js`. `build.js` strips comments: never put `*/` inside a regex and never put a `//` comment mid-line. Watch `if … else` chains when inserting statements (r2.1.5b caught one in `mapAct`).
- r2 … r2.0.16: as v23. r2.1 "World I": as v24. r2.1.5: as v25 (owner's maps, favours, place extras, ready-made texts engine `packFor/packOpen/packReply/packFails`, Kapoors rapport fix).
- **r2.1.5b** (owner's canon audit, 2026-11-16):
  - *Places:* `closeAt(code, day)` (closing minute, past midnight as 1440+; Fri/Sat late hours); `actsAt` never offers anything that would run past closing (except wait/sleep). `placeOpen` honours `closedFrom` (Tora-san's shop from day 85). `G.lifeUntil.tora` = 85 (arson the night of day 84 after the shop shuts).
  - *Mio after hours:* `whereIs` (tam grid) uses the bar's own closing: bar until midnight (1 a.m. Fri/Sat) → Closing Table (`PL-TAM-BACK`) for an hour → asleep upstairs (no place) until 7 → prep from 7; prep 17–19. Map never shows her at a closed bar.
  - *Side cast:* Genda patrol rows 21:00–21:30 and 23:00–23:30 (kitchenette); Raghav kitchenette 21:00–22:00, room 22:00–01:30; pins have `hide` (Pearl Center hides Tora, who shows on his shop pin; scenes still list him in the arcade); pin initials de-duplicated (`drawMap`).
  - *Shifts:* past the weekly limit a shift shows "Done this week." (no unpaid four hours); a paid meals shift counts as one meal (+¥1,500), narration matches.
  - *Airi and Tamayura (CANON-INDEX Q14):* `G.questOutcomes['Q-AIRI-1']` (step 5: delayed < partial < full) and `G.avoids.airi` (Tamayura places; after: full = all · partial = café, slots M/A · delayed = none). `@QUEST Q-AIRI-1 5 <outcome>`: outcome read tolerantly (case, punctuation, quotes, `outcome=`); refused when missing/unknown; accepted inside the A-14 scene even from earlier steps; later only upgrades. `avoidOK` gates `@PLAN` only (a plan still needs her quote); routine, availability, events and scene rules untouched. The A-14 brief asks for the outcome line (tokens only in that scene).
  - *Ready-made texts:* `packContext` — `at` (her map place), `desc` (routine words), `after` (minute), `notDow`, `knows` (side character known), `tamDays` (days at Tamayura), `notToday` (not if he was at Tamayura or saw her that business day). No packs while her tension ≥ 2 (Mio starts at 2; her early texts stay live). m-roof cut; commitments reworded; a-late and the konbini line weather/situation-neutral; Airi's apologies → "goes ahead anyway"; two Mio insults softened; one Yash reply per conversation in his voice.
  - *Per-day flag:* `markTam(S, code)` on arrival (`mapGo`) or a scene there (`openScene`) → `today.tam` (resets each morning) and `flags.tamDays` (+1 once a business day).
  - *QA tool:* release names may end in a letter (`r2.1.5b`).

## 4. State fields (S v1)
As v25. **r2.1.5b adds** (`ADDED['r2.1.5b']`): `today.tam`, `flags.tamDays`, `flags["qout:<quest>"]`. All additive; r2.1.5 reads, rewinds and plays a save with them (gate); a save without them reads as "none yet".

## 5. Model contracts
Unchanged; no new calls. Ready-made texts (when the preview is on) remove the opener and tapped-reply calls for Airi and Mio pings.

## 6. Enforcement
As v25 (J1–J24, …, M115–M279), plus **r2.1.5b:** J25a arson closure · J25b overnight closing boundaries (weeknights, Fri/Sat, Tuesday; Koji and Mio on the map) · J25c reconciliation outcomes (unresolved, delayed, partial, full; recorded in A-14; upgrade only; no outcome = refused) · J25d pack context (library, Yanaka Sunday, Wednesday club, Mio visits/familiarity/Sumire, tension 2) · J25e one place per person, patrols, pin labels · J25f closing-time fit, weekly shifts, meals shift = one meal, paid cash note · J25g per-day flag (once a day, reset, rewind, map Undo, older saves) · J25h place/time/weather-neutral lines · J26a m-closed only after closing across midnight · J26b outcome rules only permit · J26c A-14 outcome from representative writer output · J26d a-late/konbini lines. Mutants **M280–M298**; M272 pattern updated (tension > 1). J14 and J23d adjusted to the intended new behaviour.

## 7. Content built / not built
As v25; packs: 11 Airi + 9 Mio (m-roof cut). Not built: packs for the other four; ambient packs; June; art for Saki, Akari, Haruka, Kaede; waist-up close shots; night photos; season variants.

## 8. UI
As v25. Map pins list each person once; a person with his own pin shows only there.

## 9. QA
`node qa/run-qa.js dist/heat-index-rN.html --expect rN --baseline releases/<previous>.html` (catcher-first, ~1.5 min). Dev: `--no-mutants`, `--mut <regex>` (writes `last-gate-dev.json`). Pre-check every mutant pattern matches once and passes `node --check` (`void 0;` for a dangling `if`; M131 matches the page, not the script). When you edit code a mutant targets, update its pattern first. Compat fixture: add every new field filled. Screens: `node qa/shots-map.js <build> <outdir>` (needs the real map files in `dist/art`). Measure: `measure-prompts.js`, `measure-lean.js`. Flow sims.
Blind spots: real model compliance (A-14 outcome line); how a day on the map feels; Safari/iOS.

## 9a. Verified defects
- Fixed r2 … r2.1.5: as v25.
- **r2.1.5b (owner audit):** tofu shop sold tofu after the arson · Mio "working the bar" until 1 a.m. every night (since r2) · Airi plans at Tamayura were never gated · Genda's patrols missing on the map · Raghav in two rooms / Tora on two pins · shifts could start too late to finish before closing · unpaid shift trap · meals shift narration vs reward · place-blind act lines · pack lines ignoring where she is, the day's history, familiarity, the weather · promises the engine can't record · Kapoors note fixed in r2.1.5. Found while fixing: a paid cash shift would have shown "no pay this week" (caught by a new assert before release).
- Open: A-23 told-first/found-out, A-25 cloud save order, A-26 engine names (r2.1 `mapWhere` names Airi and Saki, `talkOK` names Haruka and Kaede — move to data), A-27, A-28; undo points as differences (A-24 second half); ready-made exchanges leave no memory line (r2.2).

## 10. Backlog
1. **r2.2 "Bonds and growth"** (high), with the owner's principles (§13): characters act from personality, routine, relationships and story events, not randomly; meaningful interactions are remembered, routine small talk stays light; texts rotate on long context cooldowns, not exhaustion; emotionally important exchanges get model writing, routine neutral messages do not become calls just because a character is tense. Items: awareness model and told-first / found-out (RL-21), Cover, notebook proper and weekly digest (quick tier), visible behaviour change over time, quest-stage and fear-stage pack unlocks (e.g. after Q-AIRI-1), optional one-line memory on substantive ready replies, ambient neutral texts allowed at higher tension where the content is neutral, engine names into data.
2. Owner review of ready-made texts in play → switch default on (one line: fresh `set.packs`). Packs for Saki/Akari/Haruka/Kaede once their art and arcs exist.
3. r2.2.5 Stage (medium), r2.3 June + ensemble (high; canon 01, 04–07, 22, 30–32; group checklist), r2.4+ art for the other four, seasons, map variants.

## 11. Release and recovery
Gate PASS → archive (live + one rollback + src + qa; delete the older release) → publish index.html (+ changed real art only) to the live slug with base_version → `list_files` sha256 = build → record here. Rollback: republish `releases/heat-index-r2.1.5.html` as index.html to the live slug (gate-checked: it plays r2.1.5b saves). Art unchanged.

## 12. Session protocol
Read notes → rebuild workspace → check fingerprints → ask what the owner saw → build → gate → release → tell the owner what changed and what's unverified → update this file.
**Lean principle (owner):** every release deletes what it made obsolete. r2.1.5b deleted: release r2.1 (archive and workspace). Size: 578,654 → 583,713 bytes (+5 KB: context checks, outcomes, tests are outside the page).

## 13. Decisions log
- 2026-11-11 (r1) … r2.0.16: as v23. r2.1 "World I": as v24. r2.1.5: as v25.
- **2026-11-16 r2.1.5b** (owner audit of TEXT-PACKS / SIDE-ROUTINES against canon 11, 12, 13, 18; owner approved fixes, then final checks, then publish). Owner decisions: reconciliation outcomes must differ (Q14 default approved); text eligibility by real location and event context; Mio's familiarity by Sumire known and Tamayura history, not trust alone; meals narration = reward; packs stay in preview until tried in real play. Owner principles for r2.2: characters independent, not mechanically random; remember meaningful interactions, keep routine ambient exchanges light; long context-based cooldowns instead of exhausting texts and falling back to paid calls; emotionally important exchanges deserve model writing, but routine neutral messages shouldn't become calls just because a character is tense. Claude's calls: favours stay canon RL-28 (no change); Tora-san off the map from Jun 24 (the arson is after closing on Jun 23); Mio at the Closing Table one hour after closing; gate tool accepts a letter suffix. Gate runs this release: one dev run caught a test-tool version check (fixed), one release run before the owner's final checks, one release run after them (all green).
