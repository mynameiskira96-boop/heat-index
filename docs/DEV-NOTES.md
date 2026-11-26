# HEAT INDEX HTML GAME: DEV NOTES (v83)

Read this first in every build chat. Then read **`claude/OWNER-DIRECTIVES.md`**, which is binding (§5: consent is arithmetic, and the lab has no concept of No; §6: every place is open). Then read `claude/REDESIGN-FACTS-FIRST.md`. The latest findings are in §0 below and in **`claude/QA-r2.8.1.md`** (the full QA pass of 2026-11-26; copy in the repo as `docs/REVIEW-r2.8.1.md`); older findings files were deleted once they shipped.

- The repo keeps the record: `docs/DEV-HISTORY.md` (up to r2.4.2), `docs/REVIEW-*.md` up to r2.4.3 plus `docs/REVIEW-r2.8.1.md`, and `docs/RECONSTRUCTION-r2.6.5.md`. `REVIEW-r2.4.4` … `REVIEW-r2.6.2` (the r2.6.2 one holds the data-flow audit) exist only inside the archive's r2.6.2 source bundle.
- Claude rewrites this file at the end of every session.

## 0. Status right now
- **Live game r2.8.1 "QA pass": https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z** (published 2026-11-26)
  - Artifact: slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795700385-9dba`.
  - index.html: sha256 `203fee3d5365299f1357957b3402af190c16cf3fa8c0c91865dfcde023ada95c`, 1,025,650 bytes (+3,393 on r2.8.0). **Read back: the sha matches.**
  - Files: 510 (only index.html changed). Asset store unchanged (111 sheets + 14 music tracks).
  - Save: one additive field `yash.shiftDays` (ADDED r2.8.1); r2.8.0 reads, rewinds and plays r2.8.1 saves and vice versa (gate:quick).
- **Release archive:** slug `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795700411-036c`, 511 files: `releases/heat-index-r2.8.1.html` (live), `releases/heat-index-r2.8.0.html` (rollback), `qa/t-qa281-r2.8.1.txt`, `qa/t-world-r2.8.1.txt`, `source/src-r2.6.5-to-r2.8.0.patch.txt`, `source/src-r2.8.0-to-r2.8.1.patch.txt`, `source/heat-index-r2.6.2.json`, art. Deleted: r2.7.0 and its tests, t-world r2.8.0.
- **GitHub:** `main` is r2.8.1 (commit "r2.7.0–r2.8.1: world map, every number counts, QA pass", pushed 2026-11-26). Both archive patches applied cleanly; the rebuild matched the live sha; `t-world` 6,246/6,246 and `t-qa281` 73/73. `hi/releases/` holds r2.8.1 and r2.8.0. `BUILD-IDENTITY.md`, `AGENTS.md` (safety list per OWNER-DIRECTIVES §7), `docs/REVIEW-r2.8.1.md` and this file updated. AGENTS.md's "frozen snapshot of r2.6.5" line and its "This pass" section still describe the r2.6.5 review.
- **What r2.8.1 did** (full list and tests: `claude/QA-r2.8.1.md` §2 and §6):
  - Fixes: QA-01 End the day / exhausted sleep skipped later fixed points (Foundation Tea, The Lane, Principal's Tea) → `forcedAhead`; QA-04 a sentence of hers that is only a stop ("Stop." "No, don't.") now stops (`plainStop`); QA-02 Read a novel once a day; QA-05 week focus "Time with someone" says Bond +3 and is offered only while Bond can rise; QA-03 Late and the night energy cost both shown.
  - Owner decisions (OWNER-DIRECTIVES §7): meals give no energy; at most 3 Tamayura shifts in any 7 days; the Standing rise at most once a week (shared with the Study focus); Family focus = Heart practice; Akari's home is a P2 home (was noIntimate); the lab no longer assumes agreed-internal protection. Choking (D-6) asked for and not built (SC-10).
- **Checks run (r2.8.1):** `npm run check` OK; `t-qa281` 73/73 (r2.8.0 fails 49); `t-world` 6,246/6,246; sims PASS; gate:quick vs r2.8.0 422/597, only new failure J4 (intended: it used Akari's home as its not-intimate example), H62-3 and J21g now pass, **save compatibility PASS both ways**; random map play 30 seeds × 55 days: nothing out of range, no fixed point skipped; Playwright 393×740, 393×852, 360×640: no page errors; prompt size unchanged.
- **Docs updated this session:** `claude/QA-r2.8.1.md` (new), `claude/OWNER-DIRECTIVES.md` §7, `claude/CANON-INDEX.md` v6 (owner overrides marked on SC-07, SC-10, SC-11, SC-12, IN-12, PE-04, CH-08, RL-23, RL-24, EN-06, EN-18, Q5, Q12), this file.
- **Owner to do:** the project instructions' safety paragraph still says "her own yes, shown on the page" and "group intimacy only when every woman passes the group readiness checklist"; Claude can't edit project instructions. Suggested wording is in `claude/QA-r2.8.1.md` §6. OWNER-DIRECTIVES §7 wins until then.
- **Not verified (needs the iPhone):** the new map balance over a real week (energy without meal refills, 3 shifts a week, the weekly Standing rise); the stop rule (QA-04) against real scenes; the Story peek inside the Claude app; the scholarship review scene as written; music from the asset store; the choice cards in real scenes; close-ups in public places, peak shot, moods, haze fix, a public story scene at ordinary hours.
- **Next step:** owner plays two or three in-game days on the map (eat, study, train, shifts, end the day from Asagaya, a fixed-point day such as Day 10) and says what feels off.

## 1. Start here (new chat)
1. Read this file, `claude/OWNER-DIRECTIVES.md`, `claude/REDESIGN-FACTS-FIRST.md`, `claude/CAMPAIGN-V1.md`, `claude/CANON-INDEX.md`, `claude/QA-r2.8.1.md` and `02-ENGINE-BASELINE.md`.
2. Set up the workspace:
   - `add_repo` `mynameiskira96-boop/heat-index` (read, or push when you will commit), then `git clone --depth 1`. `main` is r2.8.1: no patches to apply.
   - `node tools/prepare-art.js && cd hi && npm install && npm run build`. The sha must equal §0. `hi/releases/` already holds r2.8.1 and r2.8.0 as baselines.
   - **Fallback without the repo:** save the live page, cut the harness at the end of `const E = (() => {…})();`; `hi/qa/t-world.js` shows how to load it in a `vm` context.
3. Check that the live version equals §0's (`get_artifact`).
4. Publish `index.html` only. Call `list_files` before the first publish of a chat.
5. Node 24 is at `/opt/node24/bin/node`; Chrome at `/usr/bin/google-chrome`, Playwright at `/opt/npm-tools/node_modules/playwright`.
6. Keep owner trails at `/home/claude/trails/` (never committed).

## 2. What this is
- Adult interactive erotic romance set in Tokyo, Apr 2026 – Apr 2027, in one HTML page.
- Player: Yash Verma (21).
- Romance cast (adults): Airi, Mio, Saki, Akari, Haruka, Kaede. Rin and Sora are minors and never near any heat.
- Claude writes live (`sample`); the page owns all state.
- Scene Lab is a sandbox.
- Single player: the owner, on an iPhone.
- Volume 1 is playable to May 31 (`G.cal.playableTo` 61); June (B-10, B-11, B-16, B-17, epilogue) is not built yet.

## 3. Architecture (r2.8.x)
- **Roles:**
  - **Master data:** `G` (game-data.js: canon, rules, prompt texts, `G.bond`, `G.deeds`, `G.milestones`, `G.lab`, `G.world`) and `S` (the save).
  - **Feeder:** `buildPrompt`, made of these sections: role, safety, format, turn laws, player choice, NOW (with cast and outfits), voice, lab or director notes, YASH, WOMEN PRESENT, GATE PACKET, PALETTE, PEOPLE, FACTS (with Yash's condition when worn out or hungry), SITUATION, WHERE THINGS STAND, LAST TURN.
  - **Writer:** Claude. Words, options and `@STATE`. It may restrict only by STOP, BOUND, DRINK, VIOLENCE or END.
  - **Gate:** `applyReply`. Who, ceiling, stop or incapacity; writer grant tags are filtered. `detectFams` reads acts from the prose; `NOT_D` keeps finger/tongue lines out of D.
  - **Reader:** a quick call on charged turns, Q1–Q4.
- **World (map, zero calls):** `G.world` holds acts, energy, hunger, food places, study, pay, learnFrom, endDayFrom. Engine: `actView` (what an act does now, shown as pills) → `mapAct` (does exactly that); `studyView`/`studyDo`, `courseOf`/`courseCheck` (in `startDay`), `reviewDue`, `hungerCheck` (in `mapAdvance` and `closeScene`), `hungry`, `shiftPay`, `mapEndDay`; `forcedAhead` (r2.8.1: a fixed point still due today plays before End the day or sleep); `travelTo` gives 2 min between rooms of one pin. UI: `drawMap` (chips, hooks, rooms, act pills, sticky footer), `mapPeek`/`mapBack`, `mapEnd`, `roomName`.
- **Places:** privacy levels (P1/P2/P3/none) shape only the writer's guidance, whether a passer-by may speak, and the o5 lingerie outfit (`o5Gate`, private only). Locks that remain: a household with children, and `@KEY` for someone else's home. (`noIntimate` on Akari's home is read by nothing since r2.6.3: see D-1.)
- **Close-ups (IC):** `icPick` → class open/kiss/heat/peak/after, then `icList` from `G.ics[w]`. Solo: 5 per scene, the last for the peak. Group: 3 per woman.
- **Strengths:** `G.strength` (need 4 then 8; once a day per strength, shared by options and map; map training counts 2, week training 2; no practice below `learnFrom` energy); `practiceView`/`practise` are the only code that moves `yash.apt`. `G.bond.apt` adds Bond on a strength's own options by level.
- **Music:** `MUS` + `musicCue()` (ui.js), `G.music`, `G.musicCredits`. Ambient noise (`SND`) separate, off by default.
- **Voice:** `VO`, off by default; `voiceCue` → `voiceGate`. Peak clips use `G.icPeak`.
- **Art loader:** tiers pv → md → full per four-pose sheet. UI icon atlas names starting with `_` are skipped at build.
- **No prewritten content in prompts:** no example scenes, texture lines or sample sounds. Canon "HER VOICE IN BED" ranges remain.
- **Consent:** `visibleFams` (Bond ceiling plus locks; the lab opens everything), `consentScan` (`PLAIN_NO`, r2.8.1 `plainStop` for a sentence that is only a stop, plus incapacity), `reopenable`.
- **Saves:** additive only. Latest: `yash.shiftDays` (r2.8.1); `yash.course`, `today.hunger` (r2.8.0; `today.hunger` has no default in `fresh()`, read as `|| 0`); `yash.practiced` (r2.7.0).
- **`build.js`:** never put `*/` in a regex, and never a mid-line `//`. Always run `npm run check`.

## 4. Safety (core lines never loosened)
- Adults only; only the six women and Yash are sexual.
- Rin and Sora are never near any intimacy (SC-02); a household with children is never a place for it.
- No youth language (SC-03).
- No leverage (SC-04). The scholarship review is institutional and never reads Bond (SC-05 firewall); its note forbids threats.
- Nothing while drunk or asleep.
- Stop means stop: `PLAIN_NO`, `plainStop` (r2.8.1), @STOP, the Stop button.
- No bystanders exposed (reader Q4, SC-08); no recording without everyone's yes.
- No unsafe acts or violence with sex.
- Internal finish only with agreed protection.
- The spine is never early.
- Texts stay within the ceiling and never create a first.
- Canon LAW: rope for Kaede; Kaede's frame never with Airi in the room.
- **Owner, 2026-11-26 (OWNER-DIRECTIVES §7):** her yes in her own way (initiating, saying yes); hesitation is not a stop; group may come early (lab; story group still locked in Volume 1); Akari's home can be intimate; protection never assumed, with or without, internal finish only when agreed. The airway stays free: choking is not built.

## 5. QA (playing is the test)
- `cd hi && npm run build && npm run check`, then `npm run gate:quick` (save compatibility with the previous release must PASS both ways).
- `hi/qa` is still the r2.4.3 suite (423/597 against r2.8.1). Judge a release by save compatibility, the replay tests, `node qa/t-world.js <page>`, `node qa/t-qa281.js <page>` and new ones, and no *new* failures against the previous release's run. Known intended failures since r2.8.0: J23d, J23e, J25a, J25f; since r2.8.1: J4.
- The legacy (r2.3.4) recording check in H30-RE1 compares `S.flags` as order-sensitive JSON: new per-day markers go in their own field (as `yash.course` and `today.hunger` do).
- `node qa/measure-prompts.js <page>` every release.
- Screens: a Playwright script at 393×740 against `dist/` (art is placeholders except maps and UI art). Load the page with `--allow-file-access-from-files`, or art fetches fail on file://.
- A random map-play run (seeded, many days, invariants plus "no fixed point skipped") caught QA-01 where scripted tests didn't: worth keeping for any change to the map or the clock.
- Every bug fixed becomes a replay case from the real text.
- When a rule changes, grep every place that repeats it.

## 6. Release and recovery
1. Checks pass.
2. Bump `hi/package.json` scripts (build version and baseline).
3. Publish with `base_version`.
4. Read back the sha.
5. Update the archive (live + one rollback, the source patch), within 512 files.
6. Update `BUILD-IDENTITY.md`, a `docs/REVIEW-rN.md` and this file.
7. Commit and push to GitHub (on the owner's go-ahead); `hi/releases/` keeps only the live release and its rollback.

**Rollback:** republish the archive's `releases/heat-index-r2.8.0.html` after exporting a backup (r2.8.0 reads r2.8.1 saves and vice versa: proven by gate:quick).

## 7. Open and backlog
- **Reword the project instructions' safety paragraph and annotate CANON-INDEX** to match OWNER-DIRECTIVES §7.
- **AGENTS.md** still calls the repo a frozen r2.6.5 snapshot and its "This pass" section is the r2.6.5 review: rewrite both before the next Codex review.
- **Small cleanups (QA-r2.8.1 §3):** dead `planGrounded`, `planAgreed`, `NUMOBJ`, `G.world.firstTrain`; stale `groupOpen` comment; End the day with no money walks 90 min from anywhere; the review resolves in any scene with Tanabe; Station label overlaps the Tokyo link.
- **World, possible next steps (only if play asks for them):** chance meetings while wandering that open a scene; priced options in scenes ("buy dinner"); a seminar day that pays coursework; tuning the hunger pace.
- **Volume 1 June content** (B-10, B-11, B-16, B-17, epilogue): not built; `playableTo` is May 31.
- **Music ideas, not built:** a festival cue, per-woman themes, a quiet sting on clues.
- **Recover from the r2.6.2 bundle:** QA suite, `REVIEW-r2.4.4` … `r2.6.2`, `release-check`, `prodcheck`.
- **Public-outfit close-up art;** group shots; close-up sharpness capped by the art (832×1248 cells); 80 MB of art.
- **Voice sameness (Day 20):** Mio and Saki share slang; check canon HER VOICE ranges first.
- **Word-list gaps seen in testing** (the reader covers them): "starts filming" with no object; "barely breathe".
- The look line is still resent every turn; the per-scene habit count is still strict.
- Sharing stance and four of the women's fears have no deterministic rule.
- Q-MIO-5 step 2 waits for Arc C; Arc B+ clue routes need files 32+.
- Old playtest artifact `9f643176-8b18-4f9a-8145-e75a00a973b0` (r2.4.1b): delete if the owner agrees.
- **Sharing with other players:** only the claude.ai link works; before sharing: adults-only gate, a lighter mode for free-plan limits, per-turn cost measurement, hide the lab. Content policy risk flagged to the owner.

## 8. Session protocol
1. Read the notes and the directives.
2. Rebuild.
3. Ask what the owner saw.
4. Reproduce it from the trail.
5. Critique the whole: data-flow gaps, prompt text that works against the owner's goals, examples that anchor.
6. Simplify, then build.
7. Run the small checks, then release.
8. Report.
9. Rewrite this file.

**Lean:** delete what's obsolete; report sizes.
**Frozen core:** the §4 lines.

## 9. Recent decisions
- **2026-11-26 GitHub sync:** `main` brought from r2.6.5 to r2.8.1 (both archive patches, sha matched live).
- **2026-11-26 r2.8.1 "QA pass" (live):** five defects fixed (QA-01…05); owner answered D-1…D-6 and they are built (except choking); findings in `claude/QA-r2.8.1.md`.
- **2026-11-26 r2.8.0 "Every number counts":** map exit (Story, sticky footer, End the day anywhere), reachable rooms, every act shows and does its real effect; energy gates learning and hard acts; hunger costs energy; study builds Standing daily and neglect lowers it; Standing 0 → scholarship review; strengths add Bond on their own options; shifts daily; laundry and tofu acts removed; read and call home added.
- **2026-11-26 r2.7.0:** labelled knack pick; strengths 4/8 practice once a day; option pills; compact choices; grouped settings; 14 CC0 music cues.
- **2026-11-26 GitHub sync:** `main` brought from r2.4.3 to r2.6.5.
- **2026-11-26 project cleanup:** finished docs deleted; history in the repo's `docs/`.
- **2026-11-26 r2.6.3–r2.6.5:** every place open; close-ups anywhere; per-woman group close-ups.
- **2026-11-25 r2.6.2:** no examples or prewritten lines in prompts.
- **2026-11-25 r2.6.1:** consent is arithmetic; the lab has no No.
- **2026-11-25 r2.6.0:** clues and quests by taps.
- **2026-11-25 r2.4.4–r2.5.1:** facts first, Bond, plans.
- Earlier: DEV-HISTORY §13.
