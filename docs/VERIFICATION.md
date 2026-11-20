# Heat Index unified turn pipeline

Offline candidate based on r2.3.20 production commit `107948b08c630ab02c01d8bdd223e76f9e6aff0b`. Tested code commit `a7e6943f9d7d40f5862ef5b284efc734e3a97bbf`. Test-only follow-up `df234a79280dd4808ed34ed9091a82bb69a6e703`. Branch `refactor/heat-index-unified-turn-pipeline`. [Draft PR #2](https://github.com/mynameiskira96-boop/heat-index/pull/2)

## A. Architecture verdict

The core change is where truth becomes permanent. The writer proposes a page and changes. The engine checks them on a disposable copy. Qualifying pages go to the same independent reader as before. Only accepted changes are committed, and presentation uses the committed scene. A clear Stop takes effect immediately and survives a failed turn. An unverified command alone cannot create a refusal, expunge someone from a room, establish a secret, or authorize a new action.

The main story, Lab, hubs and phone now use the same commit mechanism. Cast and participation have separate representations. Some older judgement still exists under validation. Heat pass also retains a specific presentation-only path because it replaces a page without applying its machine tags. These are meaningful limits on how much interpretation was moved out of the engine. [Turn context](../hi/src/engine.js#L179) · [Staging and commit](../hi/src/engine.js#L648) · [UI and heat pass](../hi/src/ui.js#L370)

## B. What changed or disappeared

Old locations are from `107948b`.

| Old mechanism | Replacement and preserved coverage |
|---|---|
| `willEvidence`, `engine.js:281`, and `echoNo` and `selfNeg`, `game-data.js:735` | Removed. `turnProposal` indexes the page and `actionScope` binds agreement to the speaker and proposed action. The existing refusal and safety reader coverage stays in force. |
| `echoes`, `engine.js:1095`, and reinjection of raw repeated phrases | Removed. `restMotifs` retains a short reminder when subjects recur. Reuse of five-word matches is confined to the existing private-text check. |
| `pendRestore`, `ui.js:6–8`, and apply-before-review at `ui.js:371` | Removed. `stageTurn` and `commitTurn` also cover phone replies. `sceneBoundaries` and `retainBoundaries` preserve verified Stops, and active request tickets guard against late responses. Accepted commits preserve unrelated read marks. |
| `streamArt`, `ui.js:358`, and callbacks approving an image against a stale scene | Removed or consolidated. The writer and stage use the same outfit selection. A private hotel evening can select At Home when the outfit exists. After Dark uses the same current-willingness and media gates on stage and in the cutaway. Late images recheck the active page and eligibility. Ineligible, absent, failed and displayed media have distinct outcomes. |
| Pair-specific reader and clipped prose, `engine.js:1616` | Consolidated in `readerPrompt`. The room, the proposed participants and closed lanes are named separately. The reader sees the literal draft within 6,500 characters. Longer drafts fail closed. |
| Mutable texture selection, `engine.js:1186` | Consolidated in `textureSeed`, `useTexture` and `promptResult`. A seed is spent only if it was sent and its page was accepted. |
| Group withdrawal directly mutating state, ungrounded tag writes, and short-prefix quote checks | Group context and opt-outs now feed the same boundary scan. Authoritative tags for memories, stat changes, plans, props, disclosures, protection, room permissions and boundaries require the appropriate page evidence. Current knowledge prevents another person from using a private event. |

Added production helpers by responsibility. `turnContext`, `advanceRequested`, `groupBoundaryContext`, `groupWaiting`, `visibleBrief` and `promptResult` build current context. `turnProposal`, `actionScope`, `chatShare`, `memoryClaim`, `propClaim`, `planGrounded`, `planLocationWhy` and `shownDeparture` bind proposed changes to engine rules or the page. `stageTurn`, `commitTurn`, `sceneBoundaries`, `retainBoundaries` and `useTexture` manage acceptance and immediate Stops. No save schema, framework, canonical character card or asset manifest changed.

## C. What remains hardcoded

| Classification | Judgment and where it lives |
|---|---|
| **ESSENTIAL** | Known identities, age and capacity, actual presence, relationship and place eligibility, group checklist, protection, closed lanes and Stop, bounded counters, valid save lineage, exact quote ownership and stale media. Machine-tag syntax and action family IDs are deterministic protocol. [Engine rules](../hi/src/engine.js#L224) · [Text and safety gates](../hi/src/engine.js#L495) |
| **REPLACE** | Broad affirmative matches and sentence exceptions used to grant or cancel permission. Exact action anchors replaced the old affirmative helper. Scoped text interpretation still uses `refusalOf`, `herSide`, `consentScan` and `actionScope`. Some use `G.lex` phrase families, including hesitation, echo, body motion and opt-out. These are compatibility checks and conservative fallbacks. The reader supplies independent judgment on its existing route. [Consent scan and evidence](../hi/src/engine.js#L286) |
| **REPLACE** | Story progress keywords, arrival and departure phrasing, number exchanges, item transfers, promise and plan phrasing, relationship fact terms, the early reveal language filter and body/action detection still involve natural-language matching. Assertions need an anchor and permission. A quote match alone cannot establish all semantic details. [Place and contact](../hi/src/engine.js#L577) · [Fact and plan evidence](../hi/src/engine.js#L1550) |
| **REMOVE** | Unscoped affirmative quote guessing, pair-only reader framing, repeated prose nudges, phone-audience shortcuts, ungrounded Stops and memory writes, prospective media and rollback of provisional story state. These paths were retired or replaced above. |
| **UNCERTAIN** | Wider refusal and willingness phrasing, pacing cues, the six-turn gentle end suggestion, motif and mood detectors, and dormant examples in the long character cards still need a real-writing control before further simplification. None is evidence of agreement. |

## D. What Claude sees

| Route | Current context and boundaries |
|---|---|
| Story and Lab | Selected option or exact free input, actual cast, room and sublocation, time, visible outfit, eligibility, prior accepted scene and a short tail. Story also receives active plans and bounded continuity, including some private Yash facts explicitly labelled by audience. Lab omits campaign logistics, hotel lobby texture and unrelated world deadlines. |
| Hub | Reachable locations and people, immediate hooks and a due plan. Offered routes are checked before they become choices. |
| Phone | Same thread, last player text, her context and permitted knowledge, open promises, plans and explicitly shared messages. Latest thread and actor remain the focus. Long prompts drop older messages and selected notebook lines. |
| Interludes | Point-of-view card, that woman’s memories, own life and relevant facts. Yash’s diary and private texts stay out. World interludes use a shorter contract and cannot introduce romantic acts. |
| Montage and heat pass | Montage gets the date span, established actions and what happened during the selected focus. Heat pass gets the full last scene page, may rephrase it after existing checks, and cannot keep proposed machine changes. |
| Retry and reader | Retry sees the original choice and a specific rejection reason. The reader sees the full candidate beat, opening and proposed cast when they differ, proposed participants, earlier accepted agreement and current restrictions. Host moderation is separate from the game’s reader. |

Prompt creation repeated byte for byte without changing state. The 20-, 120- and 365-day fixtures kept the oldest open promise and left Airi’s private text out of Mio’s phone and interlude. Sample story prompts stayed between 6,645 and 6,653 estimated tokens. Scene anchors, texture, motif reminders and pacing prompts can be trimmed. Mixed-room narrative state still relies on correct audience attribution and a targeted leak check. It does not isolate each character in its own model request.

All six Lab cards were inspected with the same atlas-route request. Each sent a distinct identity card, 398–472 estimated tokens, and the same requested action. Existing canon, character beliefs and relationships were preserved. Sample phrasing and recurring food, lateness and competitive motifs remain in portions of the canon. The scripted journey demonstrates distinct character decisions, while live variation and recurrence rates are unverified. [Scene prompt selection](../hi/src/engine.js#L1492) · [Phone prompt selection](../hi/src/engine.js#L1889)

## E. Offline verification

| Node | QA | Mutants caught | r2.3.19 saves | r2.3.20 saves | Flow simulations |
|---|---:|---:|---|---|---|
| v22.23.5 | 564/564 | 792/792 | Both directions PASS | Both directions PASS | PASS |
| v24.22.1 | 564/564 | 792/792 | Both directions PASS | Both directions PASS | PASS |

The archived Day 20 Lab replay previously closed Airi’s lane during unrelated dialogue and left the group action unrecorded. The candidate kept all three physical people in the room, left her lane open, and recorded the approved follow-up. Writer and reader calls moved from **3 + 1 to 2 + 2**. The approved follow-up received its existing required reader. The private trail was kept outside GitHub.

Against the prior draft branch, a page that only said “The window sticks” could keep a hidden memory and raise Trust from 2 to 3. The same reply now keeps Trust at 2 and records zero memories. A hidden chat-share tag also used to carry a private line into Mio’s next prompt. The revised build leaves that line out until Yash visibly shares it.

The new eight-turn Lab journey exercised menu choices, free typing, ordinary conversation and different character choices, an approved shared beat, a pause without removing anyone, Stop, and device reload. It used one reader. Independent positive and negative cases also covered an unrelated No and Yes, action-specific approval, ambiguity and refusal, late and failed media, abandoned drafts, false promises, offstage stats, and a disclosure spoken too late to justify an earlier line. A hidden roster could previously erase a child. A handoff involving an item now leaves her present, a next charged turn still rejects, and an on-page departure updates the room. [Tests H49–H50](../hi/qa/run-qa.js#L2274)

Chromium and WebKit at 393×739 verified the isolated preview’s startup, At Home wardrobe, refusal, reload, test storage and absence of horizontal overflow. Writer and image responses were stubbed. Both HTML builds were reproduced byte for byte from a fresh checkout on Node 22 and 24. The QA harness exercised rewind, save recovery, retries and cancellation against deterministic local fixtures. The heat-pass regression was strengthened to propose a valid stat change, which would be applied if the presentation-only path started processing story tags.

## F. Size and calls

Compared with production, source in `hi/src` added **642 lines** and removed **176**, a net **+466** excluding tests. The normal build grew **942,815 → 961,032 bytes**. Extra code includes the shared evidence, staged commit, explicit review context and preview isolation. No additional routine model calls or API requirements were introduced.

| Matched request | Input characters, before → after | Estimated tokens, before → after |
|---|---:|---:|
| Story | 22,934 → 22,986 | 6,036 → 6,049 |
| Group Lab | 21,784 → 21,119 | 5,733 → 5,558 |
| Reader | 1,304 → 1,592 | 344 → 419 |
| Phone | 6,843 → 6,712 | 1,801 → 1,767 |
| Interlude | 6,993 → 6,837 | 1,841 → 1,800 |
| Montage | 6,143 → 6,143 | 1,617 → 1,617 |
| Hub | 12,798 → 13,084 | 3,368 → 3,444 |

Counts use fixed-seed inputs and the game’s character-based token estimate. Provider billing and cache behavior were outside the offline measurement.

## G. What remains unproven

Live Claude writing, reader judgment, and sustained campaign quality. Full production art and audio loading and decoding, and iPhone or VoiceOver behavior. Pair bond and tension tags still check who is involved and require a cause field. They do not verify the cause against the exact page. Growth and plan cancellation still have older quote checks. Media may use a mood cue to choose a pose after eligibility is established. These are remaining judgement paths outside the verified core scenarios. [Legacy tag handlers](../hi/src/engine.js#L929) · [Mood selection](../hi/src/engine.js#L2160)

## H. Isolated test build

Preview **961,052 bytes**. SHA-256 `63b1d991405082c58048dcfbb4d2c1dadacae3c124b3e62e86c96dfafe6395f8`. Normal HTML SHA-256 `84e3d273a928a84a3193f7e57b2e8fc1c1b8d99b1626df3f204efe85ba2fba17`.

Use a fresh Claude Artifact and the preview as `index.html`. It needs the existing 503 art and six voice files at their original paths, including the existing asset-store bindings where referenced. The repo contains placeholders for most media. The **Isolated playtest** footer identifies the build. Its test storage is namespaced and cloud saves are off. The Artifact must grant its existing Claude writer capability. [Art manifest](../art-manifest.json) · [Voice manifest](../hi/voice/voices.json)

**READY FOR OWNER PLAYTEST**
