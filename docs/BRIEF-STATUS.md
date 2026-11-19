# BRIEF STATUS: "Finish a reliable game" (brief of 18 Nov 2026) against what exists

Reconciled 18 Nov 2026 against live release **r2.3.1** (live version `1795010462-fa29`, sha256 `85aad4aa…`), GitHub `main`, and Codex's r2.3 / r2.2.9 production recheck (NO-GO, commit `50dd401`). **Updated for r2.3.2** (live version `1795013532-cb94`, sha256 `a5692a81…`) after Codex's r2.3.1 recheck (NO-GO, commit `a49f9fd`; `docs/REVIEW-r2.3.2.md`). **Updated for r2.3.3** (live version `1795015967-4708`, sha256 `6505947e…`) after Codex's r2.3.2 recheck (GO WITH NOTES, commit `378fd70`; `docs/REVIEW-r2.3.3.md`), and given a finite acceptance table for M1 (below). **Updated for r2.3.4 "Foundation"** (live version `1795021569-59d1`, sha256 `6839e5db…`; `docs/REVIEW-r2.3.4.md`): every implementation row of M1 is built and gated; the device rows wait for the owner (`docs/DEVICE-CHECKS.md`). **Updated for r2.3.5** (live version `1795028043-6dc1`, sha256 `c6307cc7…`; `docs/REVIEW-r2.3.5.md`) after Codex's r2.3.4 recheck (NO-GO, commit `2584531`: R234-RE1/RE2, F6, N1, A7 coverage; all fixed). **Updated for r2.3.6** (live version `1795031454-e197`, sha256 `5d97e247…`; `docs/REVIEW-r2.3.6.md`) after Codex's r2.3.5 recheck (NO-GO, commit `3d10a49`: the four R234 findings and A7 confirmed fixed; one new save regression R235-SV1, fixed). **Updated for r2.3.7** (live version `1795035873-df29`, sha256 `66488fab…`; `docs/REVIEW-r2.3.7.md`) after Codex's r2.3.6 recheck (NO-GO, commit `495ca05`: R235-SV1 PARTIAL through a slow read; fixed at the root: acknowledgement by payload, not write order). Updated at every milestone.

**Status words.** **Verified** = built and passed both the gate and an independent Codex run. **Built, unverified** = built and gated, but not yet independently checked by Codex or in real play. **Partial** = some of it exists; the missing part is named. **Planned** = not started.
**Evidence** names the tests (`hi/qa/run-qa.js`), code (file → function) and review records (`docs/REVIEW-*.md`).

## Milestones (the brief's work order)

| # | Milestone | State | Exit criteria |
|---|---|---|---|
| M1 | **Foundation**: saves, the commit boundary, the facts pilot, replay | **OPEN: Codex's r2.3.6 recheck kept A2–A9; A1 PARTIAL on R235-SV1 (slow read; fixed at the root in r2.3.7: acknowledgement by payload, not write order); waiting for one Codex recheck of A1 and the owner's device checks (B1–B3)** | Every row of **M1 acceptance** (below) passes or has a limitation the owner accepts |
| M2 | **The Association** (B-03) end to end | Planned | The brief's acceptance (goal, meaningful choice, consequence, save / reload / Undo, a later callback without developer help), with replay, save/load and Undo coverage; "Start at Golden Week"; weekly pace checked in play |
| M3 | **Freeze the core interfaces** | **Frozen at r2.3.18 (owner, 19 Nov 2026: "freeze and finish prod so I can play")**, ahead of M2 by the owner's choice | The list in §M3 below is frozen; a change needs a reason (a failing case from play or a Codex finding), a test and a compatibility step |
| M4 | **Arc B to the fire + Volume 1 epilogue** | Planned | A deterministic walk from Apr 1 reaches the epilogue; the owner plays to the end without help |
| M5 | Polish and accessibility | Partial (cutaways shipped early at the owner's request) | After M4 |

Rule from the brief: further infrastructure or presentation work serves M1–M4, or it waits.

## Architecture and ownership

| Brief item | Status | Evidence |
|---|---|---|
| Keep the browser game, build, art pipeline, Claude-hosted writer, platform adapter | **Verified** | `hi/src/build.js`, `io.js` (`IO.write` via `sample`); gate on Node 22 and 24 |
| Hybrid: engine world, small story events selected from state, one writer | **Partial** | Arc A events with windows and needs (`G.events`, `dueEvents`, `forcedEvent`), `scenePurpose`/`nextCommitment` in the prompt. Arc B events are not built (M2/M4) |
| Engine owns clock, money, schedules, places, transitions, gates, quests, canon locks, LAW | **Verified** | `engine.js` (`applyReply`, `tick`, `placeOpen`, `permCheck`, `GATED_RE`); SC-*, IN-*, H6–H19 tests; Codex runs |
| Story director as code and data, no per-turn director call | **Partial** | Code only, no extra call. Arc B director data is missing |
| Writer composes, proposes changes through tags | **Verified** | Contract in DEV-NOTES §5; `parseReply`; the gate's checks on prose, options, machine lines and the stream |
| One apply step; nothing else grants important facts | **Partial** | `applyReply` is the only writer of state for turns. Numbers and homes come from the page (`numberSwap`, `homeLearn`); `@KNOW num:/home:` is refused (H14-N1). Chat has its own apply (`applyChat`) under the same checks. Not yet audited across every fact family |
| Presentation shows each beat's place, time, cast, outfit and weather | **Built, unverified** | `placeSteps`/`vnParas` (H14-P1/P2), `outfitOf`/`o5Gate`, `wxNow`. Unverified on a real iPhone |
| Save layer keeps exactly one campaign through device/cloud saves, retries, reload, rewind, restore, rollback | **Verified (unit and flow)**; journeys built (M1 A6/A7, r2.3.4) | Normal saves, backups, rewind and forced saves were checked by Codex (r2.3 "passed" list). The load and forced-gap paths (r2.3.1) and the device round-trip gap and cloud-choice button (r2.3.2, H23-SV1/SV2) were confirmed by Codex's r2.3.2 recheck. Inside story journeys: H28-A6, H29-A7 |

## First milestone: structural gaps

| Brief item | Status | Evidence |
|---|---|---|
| Read AGENTS, review notes, evidence first | **Verified** | Every release since r2.1.6 has reproduced the Codex findings first (`docs/REVIEW-*`) |
| F1 One provenance rule for ordinary loads, recovery, normal saves, forced saves, legacy copies | **Built, unverified** | Normal save: write ids must match (r2.3, H21-SV1; Codex confirmed). Recovery: `fillGap` (r2.2.8). Ordinary load and offline new games: r2.3.1 `loadSlot` (H22-SV1). Forced save: H22-SV2. Device round-trip and the card's cloud choice: r2.3.2 (H23-SV1/SV2). Legacy saves: unproven, so the player chooses (ENGINE-BASELINE v1.3; the owner starts fresh) |
| F2 Turn steps 1–3: build from committed state; prose plus proposed changes; check the whole proposal | **Verified** | `buildPrompt`; tags; `applyReply`, `checkText`, `checkSentence` on the stream; every SC-* test |
| F3 Turn step 4: accept a coherent result or a bounded repair, never show an event as done while silently refusing it | **Built, unverified** | One content retry; the reader fails closed (S-07). Notices for numbers and homes (r2.3–r2.3.3) and for payments, closed places, plans (scene and text) and quest steps (r2.3.4, H27-A5/A5b/A5c). Journeys run by the engine (map travel) are paid and timed by the engine itself (H29-A7) |
| F4 Turn step 5: commit with a turn identity, save, then present | **Partial** | Commit → device save → cloud save → draw (`runTurn`). No explicit turn id |
| F5 Retries never award an event twice | **Verified** | A failed draft is rolled back with `E.restore(S, snapBefore)` before the retry (H20-IC6 checks the cutaway count; the R-03 and RL tests check stats and quests) |
| **F6 Ignore stale results after a slot change, rewind or cancel** | **Built, unverified** | Ticket + generation on every model path (r2.3.4, H25-F6a…f); the safety reader's own ticket, game and controller (r2.3.5, H31-F6; Codex R234-F6) |
| Tags may stay tags; native structured output is not assumed | **Verified** | The tag contract; no structured-output API used |

## Facts pilot

| Brief item | Status | Evidence |
|---|---|---|
| Numbers and home access through the shared apply step | **Built, unverified** | r2.3 + r2.3.1: `numberSwap`, `numMissed`, `numCand`, home refusal in `@PLACE`; notice, record (`log[].unk`), writer told (`unkeptLine`). H21-N1, H21-H1, H22-N1, H23-N1, H24-N1 (r2.3.3: whose number the words name decides grants and notices together). Codex: r2.3.2 save fixes confirmed, ownership rechecks r2.3.3 |
| Truth, character knowledge, scene state and history kept apart | **Verified** | `S.aware` registry (r2.2/r2.2.1), `S.knows`, `S.ledger`, `S.log`; H8-K*, H9-N* |
| Each fact type has one owner and its own validation | **Partial** | Knowledge (`learnsCheck`), numbers (`numClause`/`numOwner`), homes, plans (`planAgreed`), quests (`questNeed`). Not catalogued as one table |
| Giver/recipient vs observer; presence vs a photo, an object or a memory | **Partial** (tested cases only) | `numOwner`, `otherNamed` (r2.2.8, P-01), onlookers set aside and reports of someone else's contact (r2.3.2, R231-N1: H19-P1, H23-N1), the number's own owner first (`numObj`, r2.3.3, H24-N1; finite cases); `shownHere`, `SH_MEDIA`/`SH_POSS` (P-02). Free-form ownership in prose is not proven in general (Codex r2.3.1 recheck) |
| Never two editable authorities | **Verified** | The record views are derived (`notebook`, `bondSummary`, `awareLines`) |
| Legacy facts marked as migrated | Not needed | The owner starts a fresh game (ENGINE-BASELINE v1.3) |
| A missing claim is recorded with its reason and a recovery path | **Partial** | Pilot: the reason and the line are recorded, and the writer repairs it on the page. There is no player-side "fix it" action, by design (no extra call) |
| Contradictions about a purchase, promise, journey or access get a coherent repair | **Built, unverified** | Access (homes), numbers, payments (SPEND), closed places (PLACE), plans (scene and text) and quest steps are said, recorded and told to the writer (r2.3.4, H27-A5/A5b/A5c); map journeys are paid and timed by the engine (H29-A7) |
| Every LAW check on every channel and the streaming preview | **Verified** | SC-*, H6-S04 (texts), PERF-1 (stream), H20-IC2 (cutaways) |
| No added confirmation calls | **Verified** | None added (r2.2.9 … r2.3.4 add no call) |

## Situation brief and memory

| Brief item | Status | Evidence |
|---|---|---|
| Where/when, who, how we arrived, the scene's purpose, prior events, what each knows, commitments, weather, progress, the next appointment | **Built, unverified** | `continuitySection` (TODAY SO FAR, PHONE, HOMES, PACE), SITUATION (`nextCommitment`, `scenePurpose`, `planNow`), `memorySection` lanes, WHO KNOWS, `skyNow`. Not yet tested with the live writer |
| Replace duplicate prompt material; enforce budgets | **Partial** | Budgets enforced (`buildPrompt` caps, `over` refuses; `qa/measure-prompts.js`). No duplicate audit done |
| Keep defining moments and open commitments | **Verified** | `pickMem` pinned kinds (`first`, `promise`, `concern`); H8 tests |
| The summary is context, not authority | **Verified** | Gates read the state, never the summary |

## Story to an ending

| Brief item | Status | Evidence |
|---|---|---|
| The campaign mapped from opening to ending; Volume 1 bounded | **Verified (owner-approved)** | `claude/CAMPAIGN-V1.md`: Arcs A + B, ending at the fire and the epilogue |
| Durable milestones and consequences in code | **Planned** | V1-01…V1-13 exist on paper only (M2/M4) |
| Flexible opportunities, essential progress never blocked, cooldowns | **Partial** | Arc A windows and fail-safes (A-24 message path), `eventsDone`. Arc B is not built |
| Quiet days pass quickly | **Built, unverified** | Weekly pace and montage (`weekChoices`, `runMontage`); the May simulator reaches Day 61 (Codex). Not played by the owner |
| The Association as the first integration example | **Planned** | M2 |

## Proving playability

| Brief item | Status | Evidence |
|---|---|---|
| Keep unit, mutation, safety and compatibility checks | **Verified** | 481 tests, 630 mutants, baseline both ways, Node 22 and 24 (r2.3.5) |
| Journey tests that inspect what was shown and what changed | **Built, unverified** | H28-A6 (Days 1–3, the reader's page checked at every stop), H29-A7 (later day: Journal and status line checked), plus the flow tests |
| **F7 Recorded writer outputs replayed for free** | **Built, unverified** | The replay recorder (r2.3.4, Menu; `qa/run-qa.js --replay`), H26-F7a/b/c; page, menu and settings evidence in every checkpoint, montage replay (r2.3.5, H30-RE1/RE2; Codex R234-RE1/RE2); the journeys replay their own recordings (H28-A6, H29-A7, H32-A7b) |
| Opening through Day 3 | **Built, unverified** (scripted writer) | H28-A6; the owner's live recording (B3) becomes the permanent check |
| A later day with memories and overlapping plans | **Built, unverified** | H29-A7 |
| A complete personal story (opportunity → choice → consequence → callback → resolution) | Planned | The Association (M2) |
| Agreeing, refusing and cancelling a plan, by phone and in a scene | **Built, unverified** | H29-A7 (scene: made, Undo, called off, reload), H32-A7b (kept), H27-A5c and H32-N1 (every refused plan by text is said and told to the chat writer); unit tests H7-R04/R11, H9-N06, H18-PL1 |
| Save/load/Undo at those points; slow or failed cloud writes | **Built, unverified** | Inside the journeys H28-A6/H29-A7 (reload, Undo, Stop, slot switch, failed write, conflict), plus H15–H23 |
| Different campaigns in one slot; same-seed branches; missing-ID saves; rollback and return | **Built, unverified** | H19-SV1, H21-SV1, H22-SV1, H23-SV1/SV2 (Codex confirmed on r2.3.2), H28-A6 (slot switch in a journey); the gate's baseline both ways |
| The visible beat's place, time and cast match its art and scene header | **Partial** | H14-P1/P2, H13-ART*. Not on a device |
| Deterministic campaign walk to the ending | Planned | M4 |
| Budgeted live-writer evaluation | Planned | After M2 |

## Cost so far (the brief's report rule)

r2.2.9 adds no call and no prompt text. r2.3 / r2.3.1 add no call and one prompt line, only on the turn after something was not kept. The page grew from 798,519 to 829,479 bytes (mostly the 66-entry picture index and the cutaway effects). r2.3.2 and r2.3.3 add no call and no prompt text (833,126 bytes). r2.3.4 adds no call; the writer's NOT KEPT line covers the new kinds only on the turn after one (845,702 bytes: the guard, the recorder, the notices). r2.3.5 adds no call; a chat prompt gains at most two notice lines after a refused phone plan (849,000 bytes). r2.3.6 adds no call and no prompt text (849,718 bytes).

## M3: frozen interfaces (r2.3.18)
Frozen on 19 Nov 2026 at the owner's request, before M2. The consent boundary is part of the freeze: `consentScan` → `sc.closed` / `sc.will` → SC-07/SC-12 in `applyReply`, `quietLine` for styling and sound, `readerPrompt`'s earlier-stop line, and the one consent sentence in `G.txt.intim`. Changes after the freeze only for a failing case from play or a Codex finding, each with a test, a mutant and the baseline both ways.
`applyReply(S, P, mode, opt)` and its result shape (`ok, fails, dropped, moves, end, heat, planned, placeFrom, placeMarks, ic, unkept`) · the tag contract (DEV-NOTES §5) · the save format and `ADDED` · the event data schema (`G.events`: window, needs, purpose, outcomes, cooldown, `force`, `enters`) · `PIC.set`/`prefetch` · `icPick`/`vnCG` · `IO.cloudSave`/`loadSlot`/`fillGap`.

## M1 acceptance (the finish line for the foundation)

Agreed target (owner, from Codex's advice, 18 Nov 2026): an unexpected writer reply cannot corrupt the campaign; a cancelled or outdated reply cannot change the game; an important refused change has a clear recovery path; a reported failure becomes a repeatable test; normal play continues without developer help. No new database, framework or general facts system. Once every row passes, the core is frozen (M3) and the Association begins; new wording variations do not reopen it unless play shows lost or corrupted state.

**A. Implementation (Claude)**

| # | Requirement | Evidence | Status | Remaining limitation |
|---|---|---|---|---|
| A1 | One campaign per slot through offline/online loads, device round-trips, conflicts (both choices), forced saves, rewind, restore, rollback | H15–H23 SV tests; Codex r2.3.2: SV1/SV2 FIXED, gap lifecycle incl. 150/60/40 fallbacks and r2.3.1 reading the new copy; r2.3.5 first-save join (H32-SV, Codex confirmed); r2.3.6 the join only after a stored device write (Codex R235-SV1, H33-SV1); r2.3.7 the join only with proof from the payload: the same game or one played on from it (Codex slow read + Claude's play-on variant, H34-SV1/SV2; M652–M657) | **Fixed in r2.3.7, waiting for Codex** | Fake cloud only (B2); not yet inside a story journey (A6/A7) |
| A2 | **F6** a reply proves it belongs to the current game and turn before changing anything; slot switch, rewind, title, restore and Cancel invalidate older requests; every async model path (scene/hub turn, retry, reader re-ask, chat, montage, interlude) | `newEpoch`/`ticket`/`live` (r2.3.4); the safety reader's own ticket, game and controller (r2.3.5, Codex R234-F6); H25-F6a…f, H31-F6; M616–M622, M639, M644–M645 | **Pass** (Codex r2.3.5 recheck) | — |
| A3 | **F7** replay recorder: starting state, every player action and every accepted writer/reader reply in one exported file; replay reproduces the pages shown and the stored state with no model call | `REC` (r2.3.4), `--replay`; checkpoints with page, menu and settings evidence, sorted-key hashing, montage `[plan, picks]` (r2.3.5, Codex R234-RE1/RE2); H26-F7a/b/c, H30-RE1/RE2; M623–M630, M637, M640–M643 | **Pass** (Codex r2.3.5 recheck; r2.3.4 recordings are limited) | A conflict card from another device cannot recur in a replay (skipped and noted; a state it changed shows as a difference) |
| A4 | Contact ownership: one shared decision for grants and notices | `numObj`/`numOwner` (r2.3.3), H24-N1, Codex's probes rerun | **Pass** for the supplied cases (Codex r2.3.5 recheck) | Free-form prose beyond the tested cases (bounded, see above) |
| A5 | Plans, purchases, quest steps and journeys: a refused-but-shown change is said, recorded and told to the writer, or proven not to happen silently, in the A7 journey | Payments, closed places, plans (scene and text), quest steps (r2.3.4, `log[].unx`); every refused phone plan said with its reason and told to the next chat writer, one day rule for scene and phone plans (r2.3.5, Codex R234-N1); H27-A5/A5b/A5c, H29-A7, H32-N1/N1b; M631–M636, M638, M646–M649 | **Pass** for the supplied cases (Codex r2.3.5 recheck) | Map travel is paid and timed by the engine (no tag to refuse) |
| A6 | Journey: opening through Day 3, replayed from a recording, with save/reload, Undo, Cancel, slot switch, an interrupted write and a conflict at set points; checks what the screen shows as well as the state | H28-A6 (r2.3.4) | **Pass** for the scripted journey (Codex r2.3.5 recheck) | Scripted writer; the owner's live recording (B3) replaces it |
| A7 | Journey: a later day with existing memories and plans: plan kept and cancelled, travel, a quest step, spending, through the same save/Undo/cancel points | H29-A7 (r2.3.4); H32-A7b a plan **kept** through Undo, a reload and the scene end, Journal, fresh device and replay (r2.3.5) | **Pass** (Codex r2.3.5 recheck) | — |
| A8 | Campaign-size limits documented: save size and device pages by Day 30/120/365, cloud parts and chunks, prompt size plateau, the three-slot quota | `docs/REVIEW-r2.3.4.md` (measured on r2.3.4) | **Pass** | Real phone quota and real cloud limits: B1/B2 |
| A9 | Every safety LAW and save compatibility kept | Gate each release (LAW tests and mutants; baseline both ways) | **Pass** | — |

**B. Needs the owner's device or live play**

| # | Check | Status |
|---|---|---|
| B1 | Real iPhone in the Claude app: a session offline then online, the conflict card, cutaways (speed and memory) | Not done (checklist: `docs/DEVICE-CHECKS.md`) |
| B2 | Two clients on the real cloud (phone and desktop, same slot): both conflict choices | Not done (checklist: `docs/DEVICE-CHECKS.md`) |
| B3 | Live writer, opening through Day 3, with the recorder on (becomes A6's recording) | Ready (r2.3.4): steps in `docs/DEVICE-CHECKS.md` |

## r2.3.18 "Frozen" (19 Nov 2026)
Codex's consistency and presentation brief, adopted where it found a gap (`docs/REVIEW-r2.3.18.md`): the r2.3.17 baseline rerun (525/526: H27-A5b pointed at a deleted rollback, fixed); a genuine no before anything started now closes her lane (advance or touch refusal; a laughed-through joke does not); stammered stops; one consent sentence for story and lab writers; Stop pre-empts sound, cutaway and glow at once; quiet lines readable; marked words read once by screen readers; the story gets each woman's canon bed voice in charged scenes. Gate 529/529, 728/728, baseline r2.3.17 both ways, Node 22 and 24, SIMS PASS. Per-participant state objects and line ids (brief §2) not built: no failing case.

## r2.3.19 "Set up, not re-proved" (20 Nov 2026)
A failing case from play reopened the frozen consent boundary for the lab group only (`docs/REVIEW-r2.3.19.md`): the lab setup is the group agreement; each woman's own yes per act, her stop and her refusal of the group still close it; one bystander rule; the reader asks about anyone unwilling; lab-only prompt tags. Gate 531/531, 729/729, baseline r2.3.18 both ways, Node 22 and 24, SIMS PASS. Frozen again at r2.3.19.

## Next actions, in order
1. **Owner:** ask Codex for the r2.3.7 recheck (A1); B3 (record Days 1–3 and send the file), B1, B2 (`docs/DEVICE-CHECKS.md`).
2. **Claude:** replay the owner's recording as the opening's permanent check (it replaces H28's scripted writer); fix only what it or B1/B2 show.
3. **Codex:** recheck of A1 after the r2.3.7 fix (AGENTS.md has the pass).
4. M1 closes, M3 freezes the core, then **M2 the Association**.
