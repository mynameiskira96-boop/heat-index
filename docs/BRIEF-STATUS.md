# BRIEF STATUS: "Finish a reliable game" (brief of 18 Nov 2026) against what exists

Reconciled 18 Nov 2026 against live release **r2.3.1** (live version `1795010462-fa29`, sha256 `85aad4aa…`), GitHub `main`, and Codex's r2.3 / r2.2.9 production recheck (NO-GO, commit `50dd401`). **Updated for r2.3.2** (live version `1795013532-cb94`, sha256 `a5692a81…`) after Codex's r2.3.1 recheck (NO-GO, commit `a49f9fd`; `docs/REVIEW-r2.3.2.md`). Updated at every milestone.

**Status words.** **Verified** = built and passed both the gate and an independent Codex run. **Built, unverified** = built and gated, but not yet independently checked by Codex or in real play. **Partial** = some of it exists; the missing part is named. **Planned** = not started.
**Evidence** names the tests (`hi/qa/run-qa.js`), code (file → function) and review records (`docs/REVIEW-*.md`).

## Milestones (the brief's work order)

| # | Milestone | State | Exit criteria |
|---|---|---|---|
| M1 | **Foundation**: saves, the commit boundary, the facts pilot, replay | **OPEN** | Codex rechecks r2.3.2: R231-SV1, SV2, N1 pass (r2.3.1 recheck: IC1, IC2, SV2, DOC1 fixed; SV1, N1, N2 partial); F6 (stale results) and F7 (replay recorder) built and tested |
| M2 | **The Association** (B-03) end to end | Planned | The brief's acceptance (goal, meaningful choice, consequence, save / reload / Undo, a later callback without developer help), with replay, save/load and Undo coverage; "Start at Golden Week"; weekly pace checked in play |
| M3 | **Freeze the core interfaces** | Planned | The list in §M3 below is frozen; a change needs a reason and a compatibility step |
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
| Save layer keeps exactly one campaign through device/cloud saves, retries, reload, rewind, restore, rollback | **Partial** | Normal saves, backups, rewind and forced saves were checked by Codex (r2.3 "passed" list). The load and forced-gap paths were fixed in r2.3.1 (H22-SV1/SV2; Codex: forced gap FIXED, load PARTIAL); the device round-trip gap and the cloud-choice button in **r2.3.2** (H23-SV1/SV2), waiting for Codex's recheck |

## First milestone: structural gaps

| Brief item | Status | Evidence |
|---|---|---|
| Read AGENTS, review notes, evidence first | **Verified** | Every release since r2.1.6 has reproduced the Codex findings first (`docs/REVIEW-*`) |
| F1 One provenance rule for ordinary loads, recovery, normal saves, forced saves, legacy copies | **Built, unverified** | Normal save: write ids must match (r2.3, H21-SV1; Codex confirmed). Recovery: `fillGap` (r2.2.8). Ordinary load and offline new games: r2.3.1 `loadSlot` (H22-SV1). Forced save: H22-SV2. Device round-trip and the card's cloud choice: r2.3.2 (H23-SV1/SV2). Legacy saves: unproven, so the player chooses (ENGINE-BASELINE v1.3; the owner starts fresh) |
| F2 Turn steps 1–3: build from committed state; prose plus proposed changes; check the whole proposal | **Verified** | `buildPrompt`; tags; `applyReply`, `checkText`, `checkSentence` on the stream; every SC-* test |
| F3 Turn step 4: accept a coherent result or a bounded repair, never show an event as done while silently refusing it | **Partial** | One content retry; the reader fails closed (S-07). The **no-silent-drop pilot covers numbers and homes only** (r2.3, refined in r2.3.1, H21-N1/H1, H22-N1). Plans, purchases, quests and journeys still drop quietly into `meta.diag` |
| F4 Turn step 5: commit with a turn identity, save, then present | **Partial** | Commit → device save → cloud save → draw (`runTurn`). No explicit turn id |
| F5 Retries never award an event twice | **Verified** | A failed draft is rolled back with `E.restore(S, snapBefore)` before the retry (H20-IC6 checks the cutaway count; the R-03 and RL tests check stats and quests) |
| **F6 Ignore stale results after a slot change, rewind or cancel** | **Partial** | `busy` blocks new actions during a turn and Cancel aborts the request. No check that the game is still the same one when the reply returns. **Planned for M1** |
| Tags may stay tags; native structured output is not assumed | **Verified** | The tag contract; no structured-output API used |

## Facts pilot

| Brief item | Status | Evidence |
|---|---|---|
| Numbers and home access through the shared apply step | **Built, unverified** | r2.3 + r2.3.1: `numberSwap`, `numMissed`, `numCand`, home refusal in `@PLACE`; notice, record (`log[].unk`), writer told (`unkeptLine`). H21-N1, H21-H1, H22-N1, H23-N1 (r2.3.2: ordinary "to your phone" / "You save" wording, onlookers, reports). Codex rechecks r2.3.2 |
| Truth, character knowledge, scene state and history kept apart | **Verified** | `S.aware` registry (r2.2/r2.2.1), `S.knows`, `S.ledger`, `S.log`; H8-K*, H9-N* |
| Each fact type has one owner and its own validation | **Partial** | Knowledge (`learnsCheck`), numbers (`numClause`/`numOwner`), homes, plans (`planAgreed`), quests (`questNeed`). Not catalogued as one table |
| Giver/recipient vs observer; presence vs a photo, an object or a memory | **Partial** (tested cases only) | `numOwner`, `otherNamed` (r2.2.8, P-01), onlookers set aside and reports of someone else's contact (r2.3.2, R231-N1: H19-P1, H23-N1, finite cases); `shownHere`, `SH_MEDIA`/`SH_POSS` (P-02). Free-form ownership in prose is not proven in general (Codex r2.3.1 recheck) |
| Never two editable authorities | **Verified** | The record views are derived (`notebook`, `bondSummary`, `awareLines`) |
| Legacy facts marked as migrated | Not needed | The owner starts a fresh game (ENGINE-BASELINE v1.3) |
| A missing claim is recorded with its reason and a recovery path | **Partial** | Pilot: the reason and the line are recorded, and the writer repairs it on the page. There is no player-side "fix it" action, by design (no extra call) |
| Contradictions about a purchase, promise, journey or access get a coherent repair | **Partial** | Access (homes) and numbers only. Promise (plans), purchase (SPEND) and journey (PLACE) are planned after M2, once the pilot holds in play |
| Every LAW check on every channel and the streaming preview | **Verified** | SC-*, H6-S04 (texts), PERF-1 (stream), H20-IC2 (cutaways) |
| No added confirmation calls | **Verified** | None added (r2.2.9, r2.3, r2.3.1, r2.3.2 add no call) |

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
| Keep unit, mutation, safety and compatibility checks | **Verified** | 454 tests, 589 mutants, baseline both ways, Node 22 and 24 (r2.3.2) |
| Journey tests that inspect what was shown and what changed | **Partial** | Flow tests through the real reader (H19-R1, H20-IC6, H22-IC1); `npm run sims` is a smoke test (Codex G-01). No Day 1–3 journey yet |
| **F7 Recorded writer outputs replayed for free** | **Planned (M1)** | The debug trail keeps only 10 calls and no starting state (Codex). Needs a recorder: starting state plus every accepted reply, exported in one file |
| Opening through Day 3 | Planned | Needs F7 and the owner's run |
| A later day with memories and overlapping plans | Planned | M2 fixture |
| A complete personal story (opportunity → choice → consequence → callback → resolution) | Planned | The Association (M2) |
| Agreeing, refusing and cancelling a plan, by phone and in a scene | **Partial** | H7-R04/R11, H9-N06, H18-PL1 (unit level). No journey |
| Save/load/Undo at those points; slow or failed cloud writes | **Partial** | H15-*, H16-*, H19-R1, H22-SV* (unit and flow level). Not inside a story journey |
| Different campaigns in one slot; same-seed branches; missing-ID saves; rollback and return | **Built, unverified** | H19-SV1, H21-SV1, H22-SV1, H23-SV1/SV2; the gate's baseline both ways. Codex rechecks r2.3.2 |
| The visible beat's place, time and cast match its art and scene header | **Partial** | H14-P1/P2, H13-ART*. Not on a device |
| Deterministic campaign walk to the ending | Planned | M4 |
| Budgeted live-writer evaluation | Planned | After M2 |

## Cost so far (the brief's report rule)

r2.2.9 adds no call and no prompt text. r2.3 / r2.3.1 add no call and one prompt line, only on the turn after something was not kept. The page grew from 798,519 to 829,479 bytes (mostly the 66-entry picture index and the cutaway effects). r2.3.2 adds no call and no prompt text (831,652 bytes).

## M3: interfaces to freeze after M2
`applyReply(S, P, mode, opt)` and its result shape (`ok, fails, dropped, moves, end, heat, planned, placeFrom, placeMarks, ic, unkept`) · the tag contract (DEV-NOTES §5) · the save format and `ADDED` · the event data schema (`G.events`: window, needs, purpose, outcomes, cooldown, `force`, `enters`) · `PIC.set`/`prefetch` · `icPick`/`vnCG` · `IO.cloudSave`/`loadSlot`/`fillGap`.

## Next actions, in order
1. **Codex recheck of r2.3.2** (AGENTS.md has the pass). M1 stays open until it passes.
2. **F6** stale-result guard and **F7** replay recorder (with their tests).
3. **M2 the Association**: the event data for B-01…B-03 and the callback, "Start at Golden Week", replay, save/load and Undo journeys.
4. The owner plays the Association slice and Days 1–3 with the recorder on.
