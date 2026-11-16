# r2.1.7 "Steady": what changed after the Codex recheck of r2.1.6

Base: r2.1.6 (`02e2d725…`). Candidate: r2.1.7 (sha256 in `BUILD-IDENTITY.md`). No save field added at the top level. Inside existing objects: `today.slotFull` (map of slots), `scene.short` (boolean), `flags['s3:<id>']` (record). r2.1.6 reads, rewinds and plays r2.1.7 saves, and the other way round (gate, both ways). Each fix first got a test built from the Codex reproduction. All 21 new tests fail on r2.1.6 and pass on r2.1.7. Each new safeguard has a mutant (M326–M357) that names its test.

## 0. The r2.1.6 recheck stopped at "Verify first" (Node 22)
Codex's Node 22.23.5 run reported `syntax: false` while `npm run check` passed, 0/305 mutants, and workers 0–2 "crashed". **Not reproduced here**: Node 22.23.4 and 24.22.1 both pass, also when both gates run at the same time. The harness had three ways to depend on its surroundings, now removed (`hi/qa/run-qa.js`, `hi/qa/mutcheck.js`):
- The syntax checks ran `node --check` through the shell, so they used whatever `node` the shell found first, not the Node under test. They now run `process.execPath` with no shell.
- They used fixed files (`/tmp/qa-extract.js`, `/tmp/mc.js`). Each process now has its own `mkdtemp` folder under `os.tmpdir()`.
- Workers returned results by printing to stdout. They now write a file. A crash records its exit code, signal and last error lines. A gate error inside one mutant no longer loses the others.

The gate JSON now has `env` (Node version, path, platform, CPUs, free memory, temp folder, worker count) and `syntaxError` when the syntax check fails. Default workers = min(4, CPUs). **If the gate fails again, please quote `env`, `syntaxError` and `mutantProblems` from the JSON.** Checked here: the gate passes with no `node` on PATH, and a worker killed with SIGKILL is reported as `crashed (exit null, signal SIGKILL)`.

## 1. Fixed in r2.1.7 (please verify)
| Finding | Change | Test |
|---|---|---|
| ST-1 | Map Undo entries carry slot and seed. A mismatch is refused and clears the list. Cleared on title, new game, continue and conflict load (ui.js). | H7-ST1 |
| ST-3 | `cloudSave` freezes state and log when it is called. The job reads only the live save number. A rewind marked during a job stays marked (io.js). | H7-ST3 |
| ST-4 | Forced save number = max(this game, cloud head, device copy) + 1. Parts go to the buffer the head does **not** point to (io.js). | H7-ST4 |
| ST-5 | After a restore, the open game is closed (`S = null`). The title and its backup export read from storage (ui.js). | H7-ST5 |
| ST-6 / PERF-4 (part) | A failed device write shows a card ("Not saved on this device") that offers a backup. It shows once until a write succeeds again (ui.js). | H7-ST6 |
| ST-7 | `validateBackup` checks slot numbers and field types (`schemaErr`: structures exactly, plain values may be null). Import loads every slot in full before writing any. | H7-ST7 |
| R-01, R-02 | A Turning Beat replaces the stat's ±1 this scene (±2 at most), may pass the arc ceiling by one but never 5, counts in today's gain, and may exceed that stat's daily cap by one only. The one-over no longer extends to other stats. X ≥ 4 closes as with MOVE. | H7-R01 |
| R-12 | Repeat window = scenes n−1…n−3 (distance 3 earns 0). | H7-R12 |
| R-03 | One step per quest per turn. `G.questNeed`: Q-YASH-PERM steps need their item on the page (rule, letter + Sumire/Mio/Koji, forms + Tanabe, endorsement + Akari, submission). Step 6 (the answer) never comes from a tag. Q-AIRI-1 outcome only in A-14, or in a later scene with Airi and Mio both present. | H7-R03, J25c, J26c, R2-08 |
| R-04 | Scene plans: her words in her own line (or her text this turn), with her here or texting. Never in interludes. Phone plans: her words in her bubbles, and `avoidOK`. | H7-R04, H7-R04b |
| R-11 | Plan kept only with her here, at the agreed place (same map pin counts; no place = anywhere), during its slot. | H7-R11 |
| R-05 | `workShift`: one resolver for map and scene. At Tamayura (café/bar) while open, once a day (cash or meals), the map's weekly wages. Permission changes Exposure only. | H7-R05 |
| R-06 | `nightClose`: the automatic map bedtime sets Late like Sleep. | H7-R06 |
| R-07 | `nextSlot` opens the current slot when the day is untouched (weekend and holiday mornings). | H7-R07 |
| R-08 | `grid.seg` minute segments (Saki first). Place and words come from the same segment. Data validated at build. | H7-R08 |
| R-09 | `@MOVE` and `@TB` for someone absent only with an accepted `@MSG`/`@SENT` with her this turn (all modes). | H7-R09 |
| R-10 | A scene with more than one Fork, or held, fills its slot (`today.slotFull`). A second scene in a slot is `short` (Fork cap 1). | H7-R10 |
| RG-1 | Memory audiences come only from accepted texts (`contactNow`) and people present. A refused `@SHOW` teaches nothing. | H7-RG1 |
| RG-8 | Stance: one stage per turn, her words or action shown (`quoteShown`), S3 needs the other woman there and speaking (recorded in `flags['s3:<id>']`). | H7-RG8, PB-03 |

Tests adjusted to the intended behaviour: PB-03 (cause must be shown, plus a presence case), R2-08 (submission prose names MEXT), J25c (plan in her words; repair has both women), J26c (later outcome scene has both). Mutant patterns moved with the code: M07, M21b, M22, M37, M53 (same intent).

## 2. Also re-check the r2.1.6 findings
The r2.1.6 recheck did not reach its findings. `docs/REVIEW-r2.1.6.md` still applies: please give FIXED / PARTIAL / NOT FIXED for S-01…S-17, LAW-1/2, PERF-1…3 and QA-0…3 as well.

## 3. Deferred (confirm unchanged)
RG-2…RG-7 / A-23 (r2.2 awareness model), ST-2 / A-25 (needs a planned compatibility step), A-24, A-26…A-28, RG-9, RG-10, QA-2's SC-05 behavioural part.

## 4. Claude's calls Codex may challenge
From r2.1.6 (not yet assessed): Yash implied in `@ACT`; a plain kiss allowed at the pair's last place; a reader error not re-asked; IN-04 from tier 2; refusal clauses only in charged/act turns; Chai-boy speakers unconfirmed.

New in r2.1.7:
1. **S3 qualifying event (owner gap d):** built as "the other romance woman is in the scene and speaks this turn". The other listed events (a kiss between the women, an agreed trio talk) cannot happen while group intimacy is locked.
2. **Saki's segments:** canon 21 gives no end for Tue/Thu coaching. It is kept to 21:00, as the slot rule placed her before. 8:30–16:00 "classes / library" has no fixed place.
3. **Weekday mornings before classes begin (Apr 1–5)** now open too. EN-02 makes weekday mornings a class block, and there is none yet.
4. **Falling Turning Beat** also replaces a −1. The net +2 rule is unchanged: the Turning Beat's stat counts as one of the two.
5. **Work "once a day"** covers cash and meals together. The weekly wage limit is unchanged.
6. **In the A-14 scene**, a line for the event's own step (`@QUEST Q-AIRI-1 4`) is ignored. It does not use up the turn's one step, so the outcome still lands.
7. **Plan place:** "same place group" means places under one map pin.
