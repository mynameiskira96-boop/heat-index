# HEAT INDEX HTML GAME: DEV NOTES (v30)

Read this first in every build chat. It is the memory of the project. Claude updates it at the end of every session.

## 0. Status right now
- **Live game r2.1.7 "Steady" (Codex audit, state and rules half): https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z**
  slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc` · live version `1794803122-479c` · index.html sha256 `b25f47b607531968fed165fe469c935a0183e03bbfa1def55fac589a782d58e6` · 614,302 bytes · + `art/` **414** WebP files (unchanged; maps `868d02cf…` hongo, `f43c9338…` asagaya, `6ec048ab…` tokyo) · contract 0.2.96 · capabilities unchanged (sample, db, user, downloads)
- **Release archive (private): https://claude.ai/artifact/PtiiiMcTzCS9k8Mzckpigm**
  slug `b961b172-8ca7-4bd7-b238-5474a3c08aee` · version `1794803117-9954` · `releases/heat-index-r2.1.7.html` (live) + `releases/heat-index-r2.1.6.html` (rollback, sha256 `02e2d725…`) · `art/*.webp` (414) · `src/*.txt` · `qa/*.txt` · `tools/art_build.py.txt` · `qa/last-gate.json` (Node 22 run; catcher-first order). r2.1.5b deleted.
- Gate (2026-11-16, r2.1.7, release runs): syntax OK · version OK · **309/309 tests · 337/337 mutants** · baseline r2.1.6 **PASS both ways** · **Node 22.23.4: 98 s · Node 24.22.1: 104 s** (both PASS, 2 workers). Read-back: live sha256 = build; 414 art files, maps unchanged. Flow sims: May identical to r2.1.6; Day 1–2 differs only in that Day 3 (Fri Apr 3, before classes) now opens its morning (R-07). Prompt cost: hub +3, scene +1, chats +9 tokens (plan wording): hub 4,482 · scene 4,976 · Mio first 4,063 · chat Airi 1,935.
- **Ready-made texts stay in PREVIEW** (unchanged).
- **Not verified (needs real play):** r2.1.6's stricter rules with the real writer and reader (retry rate, re-asks); r2.1.7: how often the writer's `@PLAN`/`@QUEST`/`@STANCE` lines are now dropped for lacking her words or the on-page item (dropped lines cost no call, but plans may silently not form); weekend mornings in play; the "Not saved on this device" card on a real phone; iPhone Safari. Screens not re-shot (one new card, no layout change).
- **Owner to do:** play r2.1.7 (you have not played r2.1.6 yet: one session covers both); watch for "That turn didn't come out right" and "Not saved on this device"; check plans you agree in a scene appear in the Journal; decide Chai-boy speakers (§13); review `claude/SIDE-ROUTINES.md` if not done; check Saki's coaching end time against canon 14 (§13).
- **GitHub:** `mynameiskira96-boop/heat-index`, Claude has push access in build chats (add_repo). `main` = r2.1.7 snapshot (clean-copy rebuild = `b25f47b6…`). `AGENTS.md` asks Codex to re-check its r2.1.5b findings against **both** REVIEW-r2.1.6 and REVIEW-r2.1.7 (its r2.1.6 recheck stopped at verification) and to assess Claude's calls. Codex stays audit-only.
- **Codex r2.1.6 recheck (2026-11-16):** stopped at "Verify first": on Codex's Node 22.23.5 the gate said syntax false, 0/305 mutants, workers crashed. Not reproduced here (also not with both gates at once). Gate made independent of its surroundings and self-reporting (§9). No finding was marked PARTIAL/NOT FIXED/false positive.
- **Next step:** ask Codex for the recheck (owner pastes the AGENTS.md pass). Then r2.2 "Bonds and growth" per §10, after the owner's first play report.

## 0a. Start here (new chat)
1. Read this file, `claude/QA-AUDIT-2026-11.md` (Part C, Part E), `claude/CANON-INDEX.md` (v5, §4 Q14–16), `claude/BUILD-PLAN-r2.1.6.md` and `claude/ASSET-GUIDE.md` (only if art changes).
2. Recreate the workspace from the archive: one `read_file` with `paths` (src, qa, both releases, tools: ~2 MB) → `hi/src/<name without .txt>`, `hi/qa/…`, `hi/releases/`, `tools/art_build.py`. `npm i jsdom@24` in `hi/`. `git init`, commit.
   Art: the build needs only the **file names** (empty placeholders from the archive's `list_files`). Never publish `dist/art`; publish index.html only (and new real art files). The three maps are real in the archive; copy them for screenshots. Files for `publish_files` must live under /home/claude.
3. Fingerprints: the live slug's version must be §0's; `node src/build.js r2.1.7` must give §0's sha256. Simplest workspace: clone the GitHub repo (add_repo) — it holds src, qa, both releases, docs and `tools/prepare-art.js` (placeholder art); `node tools/prepare-art.js && cd hi && npm install`.
4. Node 24 lives at `/opt/node24/bin/node` (default `node` is 22).
5. Ask the owner what they saw in play.
6. Canon is attached by the owner when needed (CANON-INDEX). Attached 2026-11-16: 00, 02, 03, 21 + the Codex reproduction file (r2.1.6); 01, 21 (r2.1.7).

## 1. What this is
Heat Index: adult interactive erotic romance, Tokyo, Apr 2026 – Apr 2027, played as a visual novel. Player: Yash Verma (21, MEXT scholar, Todai). Romance cast (adults): Airi, Mio, Saki, Akari, Haruka, Kaede. Rin and Sora (Haruka's children) are minors and never near any heat. Yash's family (all adults): Papa Rajesh 52, Mummy Sunita 49, Dadi 79, elder sister Diya 27. Mystery spine on dates. Scenes and texts written live by Claude via `sample`; the page owns all state and enforces the Safety Core in code. Single player: the owner.

## 2. Where things live
Live game + archive: §0. Canon: separate project (00–33); dev rule IDs: `claude/CANON-INDEX.md` (v5). This project keeps ENGINE-BASELINE (02, v1.1), CANON-GUIDE (04), DEV-NOTES, CANON-INDEX, QA-AUDIT-2026-11, CODEX-AUDIT-2026-11, BUILD-PLAN-r2.1.6 (both halves done), MAP-PROMPTS (done), TEXT-PACKS, SIDE-ROUTINES, BUILD-PLAN-r2 (historical), BUILD-PLAN-r2.0.5 (superseded), ASSET-GUIDE, PLACES-PROMPTS, SIDE-CAST-PROMPTS, CROWD-PROMPTS, ASSET-KEY/PROMPTS for the six and Yash. Design mockups: https://claude.ai/artifact/HzD5WsSAXSMZX44GJnbGgJ · Vision board: https://claude.ai/artifact/6wyjC8vibthkP29BDkAQoB.
Workspace keeps only: the GitHub clone (`hi/` src, qa, releases r2.1.6 + r2.1.7; `tools/`; `docs/`).

## 3. Architecture (as built)
- Source: `game-data.js` · `engine.js` · `io.js` · `art.js` · `ui.js` · `ui.css` · `shell.html` · `build.js`. `build.js` strips comments: never put `*/` inside a regex and never put a `//` comment mid-line. Comments containing quote characters are NOT stripped (they ship). Watch `if … else` chains when inserting statements.
- r2 … r2.1.5b: as v28.
- **r2.1.6 "Hold"** (Codex audit, 2026-11-16) — all in `applyReply` unless noted:
  - *Act shape (S-01):* `@ACT` names Yash plus exactly one woman who is romance, met, present and shown on the page (`actorShown`: her line, her name in the action, or "she/her" when she is the only woman here). Yash is implied when the writer names only her (`@ACT airi kiss` works). Empty, unknown, duplicate, two-woman or Yash-only → turn fails. Contract now reads `@ACT yash,id fam actword`.
  - *Contact (S-02):* `G.lex.fam.kiss` and the kiss heat category include close contact (lips to/on, pulls close, hand on waist/hips/thighs, holds close, presses against, nuzzles). Contact inside another declared act counts as part of it (`G.lex.kissWord`). A hub holds no acts (`EN-14`). TURN LAWS gained one sentence telling the writer.
  - *Interludes (S-16):* family detection runs; a personal interlude never shows a family the pair has not done; a world interlude never shows an act. `opt.who` is passed by the UI.
  - *Refusal first (S-03):* `refusalOf` reads clause by clause (punctuation, "please", "sorry" set aside; a "don't stop"/"keep going" clause cancels a preceding no). Consent is scanned before `@WILL`; a yes beside her stop or hesitation is dropped; a `@WILL` quote with a refusal or negation (`negQuote`) is dropped.
  - *Texts on the page (S-04):* every `>>`/`<<` line runs `textOK`; a missing `@MSG`/`@SENT` is rebuilt from the line (scene/hub), so it lands on the phone too.
  - *Protection (S-05):* `agreed-internal` also needs her line and his line to affirm (`G.lex.protYes`) in a sentence with no negation (`G.lex.protNeg`, incl. "positive", "ran out", "closed").
  - *Same-turn state (S-06):* `@PLACE`, `@DRINK`, `@VIOLENCE` apply right after `@HERE`, before any option, act or text check (scene/hub/heatpass). The reader prompt gets a facts line (place + privacy, drinks today, violence today).
  - *Reader fails closed (S-07):* `readerCheck` needs exactly one yes/no for each Q1–Q6. Unclear → one re-ask (quick tier, counted in `meta.real`); still unclear, or the call errors → turn not kept, the try-again card says the safety check gave no clear answer (no writer retry). Cancel stays cancel. A yes still gets the usual one rewrite.
  - *Reserved names (S-08):* `G.gatedNames` registry → `GATED_RE` (any case; letters split by - . _ for short names, any separator for 6+ letters; words joined by any or no separator). Old `G.gated`/`gatedSquash` kept (squash catches glued names).
  - *Identities (S-09):* `G.reveals` + `revealFails`: Red Pen ↔ Akari (Mio, flag `K-MIO-REDPEN`), courteous man ↔ Kanzaki (`K-NAMED`), the grey-coat woman's identity (`K-FENCE`), "Chai-boy" (speakers mio, yash, koji, sumire; flag `K-CHAIBOY`). Said by or in front of a POV without the flag → fail; Yash's own narration is fine; in an interlude the POV's narration counts.
  - *One new thing (S-10):* a new place for the pair (prior ledger, all at other places) is the scene's new thing (`place:<code>` in `scene.firsts`); new place + new act fails; the pair's first scene is exempt; ledger entries without a place don't count.
  - *Tier rhythm (S-11):* at tier ≥ 2, after two scenes at the pair's tier, families at that register are not visible (`belowTierRequired` now ignores the scene in progress).
  - *Card (S-12):* no `@CARD` → `pickCard` (valid, non-repeating, seeded by `rr`); `closeScene` falls back to it before Tender.
  - *Options (S-13):* `[Heat]`/`[Romance]` options with a detected family (`optFams`, incl. `G.lex.optA` for undressing) are dropped unless visible for the woman named or the only woman here; at most one new-family option.
  - *Frame (S-14):* a frame `@ACT` sets `scene.frame` before the turn's text checks.
  - *Repeat (S-15):* the same family as her last two ledger entries → every `@MOVE` for her dropped that turn.
  - *Pause (S-17):* `routeTyped` strips end punctuation ("Stop!", "Pause…").
  - *Rope (LAW-1):* `G.ropeLocked = ['kaede']`; rope words in a charged or act turn with her → `SC-17`; gate packet says "No rope (locked)".
  - *Last place (LAW-2):* `lastPlaceOut`: the pair's own last intimate place (`last3`) shows nothing beyond a kiss unless she proposes it herself with `@RISK` this scene (contract offers `@RISK` there; gate packet says so).
  - *Streaming (PERF-1):* `checkSentence` grants clues whose route is valid now (and the event's own sets); apply still needs the `@CLUE` line.
  - *Boundaries (PERF-2):* same `@BOUND` statement updates (moves to the end); storage keeps every STOP plus the latest 12 others; prompts show every STOP plus the latest 6 (`boundsText`). `buildPrompt` enforces its cap on every path (last-turn tail → reminders → memory); `chatPrompt` likewise (what she knows → history).
  - *Neutral words (PERF-3):* INNOCENT adds a kiss on a thing (cup, rim, card, photo…) and "breast" beside cancer/screening/exam/clinic/leaflet. Controls sit beside the unsafe probes.

- **r2.1.7 "Steady"** (Codex audit, state and rules, 2026-11-16):
  - *Saves:* map Undo entries carry slot+seed, cleared on title/new/continue/conflict load (ST-1). `cloudSave` freezes state+log at call time; live save number only; rewind marks during a job kept (ST-3). Forced save number = max(game, cloud head, device) + 1; parts written to the buffer the head does not point to (ST-4). Restore closes the open game (`S = null`) (ST-5). Failed device write → card "Not saved on this device" + backup (ST-6). `schemaErr` + slot numbers in `validateBackup`; import loads all slots before writing any (ST-7).
  - *Stats:* Turning Beat replaces the stat's ±1 (±2 max per stat per scene), ceiling+1 but never 5, counts in today's gain, one past that stat's daily cap only; MOVE no longer gets the +1 for other stats after a TB (R-01/02). Repeat window n−1…n−3 (R-12). MOVE/TB for someone absent only with an accepted text with her this turn (`contactNow`) (R-09).
  - *Quests:* one step per quest per turn; `G.questNeed` (Q-YASH-PERM items on the page; step 6 never from a tag); Q-AIRI-1 outcome in A-14 or with Airi and Mio both there (`questOutcomes.with`); in an event scene a line for the event's own step is ignored (R-03).
  - *Plans:* her words in her line or text this turn, her here or texting, not in interludes; phone plans need her words in her bubbles and `avoidOK` (R-04). Kept only with her here at the agreed place (`placeMatch`: same pin counts) during the slot (R-11).
  - *Time:* `workShift` (R-05). `nightClose` for Sleep and the automatic bedtime (R-06). `nextSlot` opens an untouched first slot (R-07). `grid.seg` minute segments, Saki first, validated at build (R-08). `today.slotFull` after a scene with >1 Fork or held; second scene in a slot is `scene.short` (Fork cap 1) (R-10).
  - *Knowledge:* memory audiences from accepted texts and people present only (RG-1). Stance: one stage per turn, `quoteShown`, S3 needs the other woman there and speaking, recorded `flags['s3:<id>']` (RG-8, gap d).
  - *Gate:* syntax checks run `process.execPath` (no shell; the old gate checked syntax with whatever `node` the shell found — on this machine Node 22 even in the "Node 24" run); per-process temp folders; workers report via files; crashes record exit code/signal/stderr; JSON has `env`, `syntaxError`; default workers min(4, CPUs).

## 4. State fields (S v1)
As v28. **r2.1.6 and r2.1.7 add no top-level field** (`ADDED` unchanged). r2.1.7 adds inside existing objects: `today.slotFull` ({slot: true}), `scene.short` (bool), `flags['s3:<id>']` ({d, scene, with}); older releases ignore them. Behaviour changes on existing fields: `scene.firsts` may hold `{w, fam:'place:<code>'}`; `scene.frame` is set by a frame act; `bounds[id]` is deduplicated and capped (stop words never dropped). r2.1.6 reads, rewinds and plays r2.1.7 saves and the other way (gate).

## 5. Model contracts
- Contract text: `@ACT yash,id fam actword [first]`; TURN LAWS: close contact is an act. r2.1.7: `@PLAN … "her own words agreeing"` (scene) / `"her words agreeing, as she texted them"` (phone).
- Reader: one extra quick call (~700 tokens) only when its answer is unclear. No other new calls.

## 6. Enforcement
As v28, plus **r2.1.6:** H6-S01…S17, H6-LAW1/2, H6-PERF1/2/3 (24 tests built from the Codex reproductions; all 24 failed on r2.1.5b). Mutants **M300–M325** (one per new safeguard, each names its test). Adjusted to intended behaviour: J21h (incomplete reader answer = failure), SC-11b ("Tested last month" affirms), SC-01a (asserts the named reason), F3 (charged-only world interlude, named reason), J20c (a quote she never said), V-05 (assertion, not TypeError), J22b (QA-0).
**r2.1.7:** H7-ST1/3/4/5/6/7, H7-R01/R03/R04/R04b/R05/R06/R07/R08/R09/R10/R11/R12, H7-RG1/RG8 (21 tests; all failed on r2.1.6). Mutants **M326–M357**. Adjusted to intended behaviour: PB-03 (+ presence case for M187), R2-08, J25c, J26c. Patterns moved: M07, M21b, M22, M37, M53.

## 7. Content built / not built
As v28.

## 8. UI
As v28. The try-again card has a second wording for an unclear safety check.

## 9. QA
`node qa/run-qa.js dist/heat-index-rN.html --expect rN --baseline releases/<previous>.html` (catcher-first). Dev: `--no-mutants`, `--mut <regex>`, `--probe none --only <regex>` (run some tests). **Pre-check mutants:** `node qa/mutcheck.js dist/<page> qa/run-qa.js` (every pattern once + `node --check`). Run the gate on Node 22 **and** `/opt/node24/bin/node` (as Codex does: `PATH=<node dir>:$PATH npm run check && npm run gate`). r2.1.7: the gate uses the Node it runs on for syntax checks; a failure writes `syntaxError`, `env` and per-worker crash reasons into the JSON.
**r2.1.6 rules (QA-1…3):** `ok()` throws `QAFail`; a mutant counts only when a test fails on an assertion — runtime errors (TypeError, page errors) never count. A mutant with a 4th field runs **only** that test (prefix match). `settle` fails on timeout. V-02 compares against an independent copy with every top-level field changed. New mutants: `void 0;`-style replacements that keep control flow, always with a named test.
Blind spots: real writer/reader compliance with the stricter rules; how a day on the map feels; Safari/iOS.

## 9a. Verified defects
- Fixed r2 … r2.1.5b: as v28.
- **r2.1.6 (Codex audit, all reproduced first):** S-01 actorless/partner-less acts · S-02 contact wording with no act · S-16 interlude firsts · S-03 refusal as a yes ("I do not consent", "Yes. Stop, please.") · S-04 untagged text bubbles · S-05 "The clinic is closed" as agreed-internal · S-06 same-turn drink/violence/place checked too late · S-07 reader fail-open · S-08 lowercase reserved names · S-09 Red Pen told to Mio · S-10 new place not counted · S-11 IN-04 prompt-only · S-12 no card → unchecked Tender · S-13 locked heat options shown · S-14 frame guards off on entry · S-15 repeated act earned stats · S-17 "Stop!" sent to the writer · LAW-1 rope · LAW-2 last place · PERF-1 clue stream rejection (2 calls) · PERF-2 boundary growth past budgets · PERF-3 cup/leaflet retries · QA-0 J22b flake · QA-1 M176/M30 and five more mutants caught for the wrong reason (M21b, M83, M50, M284; M313/M323/M325 new) · QA-2 V-02 self-oracle · QA-3 settle silent timeout.
- **r2.1.7 (Codex audit, all reproduced first):** ST-1 map Undo across slots · ST-3 cloud save read live state mid-job · ST-4 forced save lowered the counter · ST-5 stale game after restore · ST-6 silent device-save failure · ST-7 malformed backup passed validation · R-01/02 Turning Beat D6 and +3 · R-03 quests without evidence, Q-AIRI-1 outcome anywhere · R-04/11 plans without agreement or place · R-05 scene work anywhere, ¥0 with permission · R-06 auto bedtime skipped Late · R-07 weekend mornings skipped · R-08 Saki at the track after practice · R-09 stats for absent women · R-10 two full scenes in a slot · R-12 distance-3 repeat · RG-1 refused SHOW taught memories · RG-8 stance jumps · gate: shell `node` and fixed temp paths.
- Open: none of r2.1.7's list. Deferred: RG-2…RG-7/A-23 (r2.2), ST-2/A-25 (needs a compatibility step), A-24, A-26…A-28. QA-2's SC-05 behavioural test not done.

## 10. Backlog
1. **Codex recheck** of r2.1.6 + r2.1.7 (AGENTS.md pass ready); fix anything PARTIAL/NOT FIXED/false positive first in the next build chat.
2. **r2.2 "Bonds and growth"** (high), owner principles §13 (as v28). Includes RG-2…RG-7/A-23 (awareness model).
3. Owner review of ready-made texts in play → default on. Packs for the other four later.
4. Minute segments for the other five women's grids (R-08 did Saki); ST-2/A-25 with a compatibility step.
5. r2.2.5 Stage, r2.3 June + ensemble (canon 01, 04–07, 22, 30–32; group checklist; Kaede's rope checklist SC-17), r2.4+ art.

## 11. Release and recovery
Gate PASS (Node 22 + 24) → archive (live + one rollback + src + qa; delete the older release) → publish index.html to the live slug with base_version → `list_files` sha256 = build → record here. Rollback: republish `releases/heat-index-r2.1.6.html` as index.html to the live slug (gate-checked: it plays r2.1.7 saves). Art unchanged. Then push the snapshot to GitHub `main` (BUILD-IDENTITY, REVIEW, AGENTS pass).

## 12. Session protocol
Read notes → rebuild workspace → check fingerprints → ask what the owner saw → build (reproduction tests first) → gate → release → tell the owner what changed and what's unverified → update this file.
**Lean principle (owner):** every release deletes what it made obsolete. r2.1.7 deleted: release r2.1.5b (archive, workspace, GitHub). Size: 603,038 → 614,302 bytes.

## 13. Decisions log
- 2026-11-11 (r1) … r2.1.5b: as v28.
- **2026-11-16 r2.1.6 "Hold"** (build plan settled earlier the same day: Turning Beat per 02 §2, repeat window n−3, reader fails closed). Claude's calls this release: Yash implied in `@ACT` when only she is named (avoids wasted calls on the writer's old habit); a plain kiss stays allowed at the pair's last place (a goodnight kiss is not an intimate scene; everything beyond needs her `@RISK`); a hub holds no acts; close contact inside a declared act needs no separate kiss tag; a reader **error** is not re-asked (only an unclear answer is); IN-04 enforced from tier 2 (nothing sits below tier 1); refusal clauses close her lane only in charged/act turns (banter "Stop it" outside heat is untouched); "Chai-boy" may be said by Mio, Yash, Koji and Sumire — **owner/canon to confirm**; grey-coat woman identity pattern is generic (canon 33 not attached). Gate tool: mutants count only on assertions; named mutants run only their test.
- **2026-11-16 r2.1.7 "Steady"** (BUILD-PLAN-r2.1.6 second table; canon 01 and 21 attached; owner had not played r2.1.6). Codex's r2.1.6 recheck had no PARTIAL/NOT FIXED/false positives (it stopped at the Node 22 gate); the gate was made environment-proof instead. Claude's calls this release: S3 qualifying event = the other romance woman in the scene and speaking (gap d's other events are locked anyway); Saki's Tue/Thu coaching runs to 21:00 (canon 21 gives no end; **owner/canon 14 to confirm**); weekday mornings before classes begin (Apr 1–5) open; a falling Turning Beat also replaces a −1; work once a day covers cash and meals together; in an event scene a line for the event's own quest step is ignored; plan "same place" = same map pin, a plan with no place is kept anywhere she is; Q-YASH-PERM evidence words (permission/clause/rule/MEXT · letter + Sumire/Mio/Koji · forms/stamp + Tanabe · endorse/sign + Akari · submit/MEXT).
