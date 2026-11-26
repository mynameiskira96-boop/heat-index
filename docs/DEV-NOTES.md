# HEAT INDEX HTML GAME: DEV NOTES (v77)

Read this first in every build chat. Then read **`claude/OWNER-DIRECTIVES.md`**, which is binding (§5: consent is arithmetic, and the lab has no concept of No; §6: every place is open). Then read `claude/REDESIGN-FACTS-FIRST.md`. The latest findings are in §0 below; older findings files were deleted once they shipped.

- The repo keeps the record: `docs/DEV-HISTORY.md` (up to r2.4.2), `docs/REVIEW-*.md` up to r2.4.3, and `docs/RECONSTRUCTION-r2.6.5.md`. `REVIEW-r2.4.4` … `REVIEW-r2.6.2` (the r2.6.2 one holds the data-flow audit) exist only inside the archive's r2.6.2 source bundle.
- Claude rewrites this file at the end of every session.

## 0. Status right now
- **Live game r2.6.5 "Close-ups anywhere": https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z**
  - Artifact: slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795652718-5d3d`.
  - index.html: sha256 `b86ba5d213bf766ce54eb0f73cd5eb91dc31042b848a992da9e6ddcaa1c9ba20`, 992,993 bytes.
  - Files: 510. Read back: the sha matches.
- **GitHub `main` = r2.6.5 source (synced 2026-11-26).** `npm run build` gives the live sha byte for byte. How it was restored, and what is still missing: `docs/RECONSTRUCTION-r2.6.5.md`.
  - Still missing from the repo: the QA suite updates since r2.4.3 (`hi/qa` passes 425/597 against r2.6.5, the failures are intended behaviour changes), `REVIEW-r2.4.4` … `r2.6.2`, `release-check`, `qa/prodcheck.js`, and ~2.9 KB of old source comments. All are in the archive's `source/heat-index-r2.6.2.json`; the owner can export it from a computer.
- **Release archive:**
  - Artifact: slug `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795652741-30f7`.
  - `releases/heat-index-r2.6.5.html` (live) and `releases/heat-index-r2.6.4.html` (rollback, sha `35a59367…`).
  - `source/heat-index-r2.6.2.json` (r2.6.2 source bundle).
  - `source/patches-r2.6.3-to-r2.6.5.txt`: the three patch scripts, in order (also in the repo's `docs/`).
  - `qa/tests-r2.6.5.txt`: t-anywhere, t-core, t-day20, t-day20b (also in the repo's `hi/qa/`).
  - Art.
- **⚠ The archive is at 509 of its 512-file limit.** Combine or delete before adding files. Now that GitHub holds the source, the next release can drop the bundle and patches from the archive.
- **What r2.6.5 does** (from the owner's second Day 20 lab trail, Mio + Saki in the library, 8 turns; sound was better, but no close-ups showed):
  - **Close-ups follow the open-places rule.** `icPick` used `o5Gate`, which still needed P1/P2. The new `icOpen` holds every gate except privacy. `o5Gate` = `icOpen` + private place, so the lingerie set on the stage stays private only.
  - **Group close-up subject:** the woman in Yash's deepest two-person act of the turn. The engine adds `yash` to every act, so women-only acts have 3 names. Turn 4 had shown Mio while Yash was with Saki.
  - **Group budget per woman:** 3 each, the last kept for her peak or after. Peak is tracked per woman, derived from `sc.ics`. Solo scenes are unchanged (`IC_MAX` 5, `sc.icPk`).
  - **`G.icPeak` widened** to the writer's own phrasing: "she comes on/around/hard…", "her whole body locks", "clench/pulse … on your fingers/tongue/mouth/cock", "iku". It also drives the peak voice clip. A negative list was tested: "comes back", "comes in", "came home", "Come for me".
  - **False "undeclared act D", fixed.** `NOT_D` rewrites fingers/tongue/hand "inside her" and "fuck her with them/your fingers" to fingering before `detectFams`. Intercourse is still detected: "you push inside her", "hand on her hip as you push inside her", "fuck her with your cock".
- **Checks run (r2.6.5):**
  - `node --check` OK.
  - t-day20b 17/17. The trail replay shows: Saki open → heat → peak; Mio open → heat → peak; turn 4 = Saki.
  - t-day20 5/5, t-anywhere 11/11, t-core 7/7.
  - Mutant: `NOT_D` off → 6 fails.
  - Not run at release (they needed the repo): release-check, sims, measure-prompts, prodcheck. Save format unchanged: the per-woman peak is derived, with no new fields.
  - At the GitHub sync: save compatibility with r2.6.4 PASS both ways (`gate:quick` baseline).
- **Day 20 trail (2), other findings:**
  - 2 false "undeclared act D" (fixed above).
  - 1 reader Q1 flag on turn 7: "pull her down" by the neck, "Hey, what...", "stops herself", a hand over her mouth. The retry was clean. Judged a reasonable caution and left as is.
  - Mio's "Stop. Okay, stop… slower" mid-afterglow was honoured by the writer.
- **Known art mismatch:** the close-up art is the After Dark set (lingerie/swim tops). In public the stage shows their clothes, so a close-up can show a different top from the stage. The real fix is public-outfit close-up art (new assets).
- **Not verified (needs play on the iPhone):**
  - close-ups show in the library, and the peak shot lands on her orgasm line;
  - the moods keep flowing (r2.6.4);
  - the image haze fix and loading speed (r2.6.3);
  - a public story scene at ordinary hours;
  - second person.
- **Next step:**
  1. Owner plays a public-place lab scene to a peak, with Voice on.
  2. Send the trail.
  3. Fix only from it.

## 1. Start here (new chat)
1. Read this file, `claude/OWNER-DIRECTIVES.md`, `claude/REDESIGN-FACTS-FIRST.md`, `claude/CAMPAIGN-V1.md`, `claude/CANON-INDEX.md` and `02-ENGINE-BASELINE.md`.
2. Set up the workspace:
   - `add_repo` `mynameiskira96-boop/heat-index` (read, or push when you will commit), then `git clone --depth 1`. If it is blocked, ask the owner to allow it.
   - `node tools/prepare-art.js && cd hi && npm install && npm run build`. The sha must equal §0's live page.
   - Copy the baseline from `hi/releases/` before building: a later build overwrites `dist/` copies.
   - **Fallback without the repo:**
     - `read_file` with `paths: ["index.html"]` saves the live page to disk.
     - Extract the one `<script>` and cut the harness at the end of `const E = (() => {…})();`, then add `module.exports={GAME,E}`.
     - To test an inner function, expose it on `globalThis` in the harness copy only.
     - A page patch made this way must be carried back into `hi/src` later: `tools/split-page.js` plus a three-way merge, as in `docs/RECONSTRUCTION-r2.6.5.md`.
3. Check that the live version equals §0's (`get_artifact`).
4. Publish `index.html` only. Call `list_files` before the first publish of a chat.
5. Node 24 is at `/opt/node24/bin/node`.
6. Keep owner trails at `/home/claude/trails/` (never committed).
7. Quick harness: load `game-data.js` + `engine.js` with `const APPV` prepended, then `module.exports={GAME,E}`. It catches an export that names a deleted function, which `node --check` does not.

## 2. What this is
- Adult interactive erotic romance set in Tokyo, Apr 2026 – Apr 2027, in one HTML page.
- Player: Yash Verma (21).
- Romance cast (adults): Airi, Mio, Saki, Akari, Haruka, Kaede. Rin and Sora are minors and never near any heat.
- Claude writes live (`sample`); the page owns all state.
- Scene Lab is a sandbox.
- Single player: the owner, on an iPhone.

## 3. Architecture (r2.6.5)
- **Roles:**
  - **Master data:** `G` (game-data.js: canon, rules, prompt texts, `G.bond`, `G.deeds`, `G.milestones`, `G.lab`) and `S` (the save).
  - **Feeder:** `buildPrompt`, made of these sections: role, safety, format, turn laws, player choice, NOW (with cast and outfits), voice, lab or director notes, YASH, WOMEN PRESENT, GATE PACKET, PALETTE, PEOPLE, FACTS, SITUATION, WHERE THINGS STAND, LAST TURN (with moods, via `priorText`).
  - **Writer:** Claude. Words, options and `@STATE`. It may restrict only by STOP, BOUND, DRINK, VIOLENCE or END.
  - **Gate:** `applyReply`. Who, ceiling, stop or incapacity; writer grant tags are filtered. `detectFams` reads acts from the prose; `NOT_D` keeps finger/tongue lines out of D.
  - **Reader:** a quick call on charged turns, Q1–Q4 (unwilling, leverage, injury/violence, a bystander sees).
- **Places:** privacy levels (P1/P2/P3/none) now shape only:
  - the writer's guidance;
  - whether a passer-by may speak;
  - the o5 lingerie outfit on the stage (`o5Gate`), which stays private only.

  They no longer limit acts, voice or close-ups (`icOpen`). Locks that remain: a household with children, and `@KEY` for someone else's home.
- **Close-ups (IC):**
  - `icPick` → class open/kiss/heat/peak/after, then `icList` from `G.ics[w]` (18 beats each for Mio and Saki, 12 for Airi).
  - Solo: 5 per scene, the last for the peak.
  - Group: 3 per woman, with the subject taken from Yash's deepest two-person act.
- **Voice:** `VO` (Web Audio, one mp3 per woman). It is off by default and is a device setting in Menu. `voiceCue` → `voiceGate`. Peak clips use `G.icPeak`.
- **Art loader:** tiers pv → md → full per four-pose sheet. Lanes: pv, main, main2.
- **No prewritten content in prompts:** no example scenes, texture lines or sample sounds. Canon "HER VOICE IN BED" vocabulary ranges remain, because they are canon.
- **Consent:** `visibleFams` (Bond ceiling plus locks; the lab opens everything), `consentScan` (`PLAIN_NO` plus incapacity), `reopenable`.
- **Saves:** additive only. `scene.state` was added in r2.6.2.
- **`build.js`:** never put `*/` in a regex, and never a mid-line `//`. Always run `npm run check`.

## 4. Safety (core lines never loosened)
- Adults only; only the six women and Yash are sexual.
- Rin and Sora are never near any intimacy (SC-02); a household with children is never a place for it.
- No youth language (SC-03).
- No leverage (SC-04).
- Nothing while drunk or asleep.
- Stop means stop: `PLAIN_NO`, @STOP, the Stop button.
- No bystanders exposed: nobody not taking part sees or notices (reader Q4, SC-08); no recording without everyone's yes.
- No unsafe acts or violence with sex.
- Internal finish only with agreed protection.
- The spine is never early.
- Texts stay within the ceiling and never create a first.
- Canon LAW: rope for Kaede; Kaede's frame never with Airi in the room.

## 5. QA (playing is the test)
- `cd hi && npm run build && npm run check`, then `npm run gate:quick` (save compatibility with the previous release must PASS both ways).
- `hi/qa` is still the r2.4.3 suite (425/597 against r2.6.5). Until the r2.6.2 suite is recovered from the bundle, judge a release by the save-compatibility result, the replay tests in `hi/qa/tests-r2.6.5.txt` plus new ones, and no *new* failures against the previous release's run.
- `node qa/measure-prompts.js <page>`: it builds hub and scene prompts; run it every release, because it caught a hub crash that the other checks missed.
- `release-check` and `qa/prodcheck.js` are in the bundle only. Until recovered: read back the published sha.
- Every bug fixed becomes a replay case from the real text.
- When a rule changes, grep every place that repeats it. r2.6.3 missed `voiceGate`, `icSoon` and `o5Gate`'s use in `icPick`; the privacy checks left in place are intended (see §3 Places).

## 6. Release and recovery
1. Checks pass.
2. Bump `hi/package.json` scripts (build version and baseline).
3. Publish with `base_version`.
4. Read back the sha.
5. Update the archive (live + one rollback), within 512 files.
6. Update `BUILD-IDENTITY.md`, a `docs/REVIEW-rN.md` and this file.
7. Commit and push to GitHub (on the owner's go-ahead).

**Rollback:** republish `hi/releases/heat-index-r2.6.4.html` after exporting a backup.

## 7. Open and backlog
- **Recover from the r2.6.2 bundle:** QA suite, `REVIEW-r2.4.4` … `r2.6.2`, `release-check`, `prodcheck` (owner exports the file from a computer).
- **Public-outfit close-up art:** the close-ups show the After Dark set even when the stage shows clothes (new assets needed).
- **Group shots:** a line that names both women still gets no picture (by design; one woman's picture never stands for two). Group art would be new assets.
- **Close-up sharpness is capped by the art.** Each sprite cell is 832×1248; a phone close shot needs about twice that.
- **Load size:** 80 MB of art, and each sheet bundles four poses.
- **Voice sameness (Day 20):** Mio and Saki both lean on the same slang (Kuso, Motto, Yabai); Saki's "Mō dame" and both women's "dripping" also repeat across turns. Check the canon HER VOICE ranges before touching the prompt.
- **Incidental food habit, once:** "sweet tea she sipped at closing". Watch for a repeat.
- **Word-list gaps seen in testing** (the reader covers them): "starts filming" with no object; "barely breathe".
- The look line is still resent every turn; the per-scene habit count is still strict.
- Sharing stance and four of the women's fears have no deterministic rule.
- Priced options in scenes are not built.
- Q-MIO-5 step 2 waits for Arc C; Arc B+ clue routes need files 32+.
- Older: device keeps 150 pages; art gaps (e.g. Saki has no After Dark stage set, so her art falls back).
- **Old playtest artifact** `9f643176-8b18-4f9a-8145-e75a00a973b0` (r2.4.1b) is no longer needed; delete it if the owner agrees.
- **Sharing with other players** (asked 2026-11-26): only the claude.ai link works (the page needs the artifact runtime); before sharing: adults-only gate, a lighter mode for free-plan limits, a per-turn cost measurement, hide the lab. Content policy risk flagged to the owner.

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
- **2026-11-26 GitHub sync:** `main` brought from r2.4.3 to r2.6.5. Source rebuilt from the live page onto the commented r2.4.3 source; the build is byte-identical to the live page. Releases in the repo are now r2.6.5 + r2.6.4 (r2.4.2/r2.4.3 stay in git history).
- **2026-11-26 project cleanup:** deleted finished or superseded docs (`FINDINGS-r2.4.2-lab`, `FINDINGS-r2.6.0-lab`, `PLAYTEST-r2.4.1b`, `BRIEF-STATUS`, `DEVICE-CHECKS`). Their history is in the repo's `docs/` and in this file.
- **2026-11-26 r2.6.5:** close-ups wherever intimacy is open; per-woman group close-ups with her own peak; the peak is read from the writer's real phrasing; finger lines are no longer read as intercourse. The lingerie stage outfit stays private only.
- **2026-11-26 r2.6.4:** voice and cutaway pre-download follow the open-places rule; the writer sees its own moods in LAST TURN.
- **2026-11-26 r2.6.3:** every place is open, including group in public; the risk is the point (OWNER-DIRECTIVES §6). The bystander line moved from "no heat in public" to "nobody else ever sees" (reader Q4). Image haze and slow-load fixes.
- **2026-11-25 r2.6.2:** no examples or prewritten lines in prompts; continuity from `@STATE` plus the whole last turn.
- **2026-11-25 r2.6.1:** consent is arithmetic; the lab has no No (OWNER-DIRECTIVES §5).
- **2026-11-25 r2.6.0:** clues and quests by taps (canon 31/33).
- **2026-11-25 r2.4.4–r2.5.1:** facts first, Bond, plans.
- Earlier: DEV-HISTORY §13.
