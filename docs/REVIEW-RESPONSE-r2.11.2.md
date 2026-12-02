# HEAT INDEX — Response to the independent review + final plan (baseline r2.11.2; updated 2026-12-01 after r2.13.0)

*For reviewers: this answers `HEAT_INDEX_Review_and_Roadmap.md` point by point and sets the final task list. The architecture itself is described in `HEAT-INDEX-ARCHITECTURE-FULL.md`.*

Every point in `HEAT_INDEX_Review_and_Roadmap.md`, checked against the live code (sha `8f5bd668…`) and given a verdict. **Adopt** = goes on the task list as written · **Adapt** = the idea is right, the method changes · **Done** = the live code already does it (no work, sometimes a test) · **Push back** = would break a binding rule or make things worse · **Owner** = decided by the owner on 2026-11-30.

## Owner decisions (2026-11-30)
1. **Reader wording:** make Q1/Q3 precise (going still to stay hidden isn't refusal; a light nip with no mark isn't injury). Real refusal, fear, push-away, injury and throat pressure are still flagged.
2. **Art cap:** test a separate art-pack artifact first; if the platform can't serve it, pack images into sheets.
3. **Plans by text:** text-agreed meet-ups become plans through the same `planCheck` (overrides the r2.6.0 "a text never makes a plan" rule). Texts still never move a number.
4. **Her next commitment:** a one-line cue; she may choose to stay or be late; never forced out of an intimate scene; not in the Lab.
5. **Prompt trims:** lossless first, then lossy trims one at a time, judged by play.
6. **GitHub:** rebuild from the live page (split, byte-identical), old r2.8.1 kept on the branch `archive/r2.8.1`. Access confirmed 2026-12-01 (push). **Done in r2.11.3** (see below).

## What the review got wrong (so later readers don't repeat it)
- Invented examples: "Akane", "Mika", "Shimokitazawa" aren't in the game. One example puts **Sora (a 7-year-old)** on a coffee outing; children are never on the map and never in outings. No design consequence, but it shows the reviewer never saw the cast.
- "SC-01–SC-13": the safety core runs to SC-17 (SC-16 villains, SC-17 rope safety).
- **Every model call is stateless.** The suggestion to send her full card "only on the first scene of the day" would leave the writer without her facts on every later turn.
- Several proposals already exist in the live code (marked **Done** below).

---

## §2 Build and architecture
| # | Point | Verdict | Notes |
|---|---|---|---|
| 2.1 | Re-baseline r2.11.2 into Git, ~40-line zero-dependency bundler, five-file mechanical split, sha gate, then domain files | **Adopt (owner)** | Needs GitHub reconnected. Split points exist (`const IO = (() =>` is already the engine cut). The old `src/` + npm build is retired after the sha proof. |
| 2.2 | Clear the 512-file cap with sprite/UI atlases or a separate art pack | **Adopt (owner: test art pack first)** | It isn't only the archive: **the live game itself is at 510/512**, so new art is blocked. Atlases trade file count for phone memory (photoreal poses decode large). The archive can drop art entirely once art lives in the repo or an art pack. |
| 2.3a | `reachable` filters homes itself | **Adopt** | Confirmed (`homeShut` inside `reachable`). Route through the Places door. |
| 2.3b | `chatStatus` parses description strings | **Adopt** | Confirmed (`G.chat.asleep.test(w.desc)`). Read the structured `lifeAt` result (asleep/base/staff/free). |
| 2.3c | Phone in two stores | **Adopt** | See 2.4. |
| 2.3d | Stop detection: move contextual stop semantics to the reader + `@STOP` | **Push back** | A plain stop sentence is a code-side hard line (OWNER-DIRECTIVES §5). The reader runs only on charged turns and is a model call that can fail. `plainStop` stays in code; it's tuned by replay cases, never removed. |
| 2.3e | Act classification: tags drive, reader audits prose-vs-tag honesty | **Adapt** | The gate already cross-checks prose against `@ACT`, and familiar acts the writer forgot to tag are already added locally. Remaining false-refusal source: in the **Lab**, an open act that isn't "familiar" yet is still refused as undeclared. Fix: in the Lab every open family counts as familiar (every check still runs; a story first is still never inferred). No reader Q5 (see 5.1). |
| 2.3f | `@TIME`/`@CLOCK`/`@PLACE` can teleport | **Done** | Scenes ignore `@CLOCK` ("the page keeps time") and drop `@PLACE` ("a scene moves only when the player picks a move"); `@TIME` clamped 2–45. |
| 2.3g | Rules duplicated across `G.txt.*` → one `G.rules` table | **Adapt** | Measured: literal duplication is small. The real repeats are templated per-woman lines (the gate packet's "wants, and may do now…" ×3, card boilerplate) and "stop" stated 14 times across sections. Factor the templates; one canonical line per rule; a test that greps each rule's wording to one source. |
| 2.4 | Phone migration in two releases (dual-write + idempotent normaliser, then switch reads) | **Adopt** | Matches ENGINE-BASELINE §3. No schema-number bump needed (additive field + `ADDED`); the normaliser stays forever for old backups. |
| 2.5 | iOS storage: diffs for older snapshots, IndexedDB, keep trail from starving saves | **Done** (+ small test) | Undo is already "newest whole, older as differences, max 12, 1.2 MB budget"; device log keeps the last 150 pages; LZ-compressed; trail trims itself above 3.4 MB; IndexedDB is already used for the art cache. Add: a simulated 60-day save, size measured, as a test. |

## §3 Firewalls
| # | Point | Verdict | Notes |
|---|---|---|---|
| F1 | Lab ↔ Story isolation | **Done** (+ test) | Lab is built by `labState` from `fresh()` in its own slot; `labMismatch` guards device saves; `cloudSave` refuses the Lab. Add a test that a Lab run leaves story saves byte-identical. |
| F2 | Spine never in prompts/UI | **Done** (+ test) | Spine text isn't in the page; gated terms are checked on every text (SP-01). Add a test: prompts built on early saves contain no gated term. |
| F3 | Institutional ↔ romance | **Adopt (test)** | Add a test that standing/scholarship results don't change when romance numbers change. |
| F4 | Who knows what | **Mostly done; one gap** | Memories carry witnesses (`who`) and her card shows only hers; texts are "hers only"; `@LEARNS` records who was told; chats are checked for leaking another woman's texts. **Gap:** "Recent days" (the chronicle) goes unfiltered into every scene prompt. Fix: give chronicle lines witnesses and filter them like memories. Plus one line in multi-woman story scenes: each woman knows only what's in her own card. |
| F5 | Minor quarantine | **Done** | `occupiedByMinor`, `minorNear` (any household with children, any hour), SC-02 text checks in scenes and chats. |
| F6 | Writer can't grant itself anything | **Done; correction** | Already a whitelist. The review's "state deltas only from player choices + restrict tags" is too strict: `@MEM`, `@PLAN`, `@CLUE`, `@LEARNS` are writer *proposals* the engine validates with evidence. That's the design. |
| F4b | New memory fields: `sharedWith`, `visibility`, `salience`, `place`, `min` | **Adapt** | `sharedWith` = the existing `knows`/`aware` records; salience is derived from the existing `kind` (first, promise) + open thread + recency. Add `place`/`min` additively only if a feature needs them. No new writer duties. |
| F4c | `[ONLY X KNOWS]` tag per private fact | **Adapt** | Covered by per-woman cards + the new one-liner (F4). Per-fact tags cost tokens without adding a fact. |

## §4 Real-world consistency
| # | Point | Verdict | Notes |
|---|---|---|---|
| 4.1 | One body, one place: scene lock > plan (+travel) > outing > schedule | **Adapt** | `where()` is one function, so two answers at once can't happen. **Scene lock:** the map can't be opened during a scene without leaving it, and the roster is fixed, so it's covered. **Real gap:** `where()` ignores plans. In a plan's window she shows at her usual place on the map. Fix: plans take priority (with her travel before). The weekly sweep test goes with it. |
| 4.2 | Handoff cue before her next commitment | **Adopt (owner rule)** | Today's cues cover only the curfew rounds, last train and closing time. Add her own commitments. She may stay; never forced out of intimacy; no Lab. ~25 tokens when it fires. |
| 4.3a | In-room guard for texting | **Adopt** | Not present. Texting a woman who's in the scene → "She's right here." (zero calls). Covert texting not built. |
| 4.3b | Availability-aware replies (asleep → zero calls, queued) | **Done** | `chatStatus` asleep/busy → "Delivered… she'll answer later", no call. Gets cleaner once 2.3b lands. |
| 4.3c | Text meet-ups through `propose`/`planCheck` | **Adopt (owner)** | Replaces the r2.6.0 rule. `planCheck` also gets her travel time (4.4a). |
| 4.3d | Recent text tone carried into the next meeting | **Done** | Her card carries "Her last texts with Yash" and by-text memories. |
| 4.4a | Two-sided travel time | **Adopt** | Matters once texts make plans: a plan can't start before she can get there from where she'll be. |
| 4.4b | Drinks decay over hours | **Push back** | Drinks already count for the whole day across every venue (stricter than decay). Decay would loosen SC-06. |
| 4.4c | Outfit consistent across the day | **Watch** | Outfits follow place/time/season by design (home after 17:00, festival). Fix only if a trail shows a jarring change. |
| 4.4d | Wet from rain | **Skip** | NOW already carries the weather; flavour only. |
| 4.4e | Mood carry after a stop or tense end, same day | **Adopt (verify first)** | Check whether her card says how the last scene with her ended today; add one line if not. |
| 4.4f | Outings leak no private facts | **Done** | Outings move nothing and write no memory. |

## §5 Safety pipeline
| # | Point | Verdict | Notes |
|---|---|---|---|
| 5.1 | Division of labour: stream = context-free; gate = engine facts; reader = context | **Adapt** | Agree with the principle; keep `plainStop` and the SC-10 checks in code (2.3d). No Q5 "tag honesty" question: the gate already cross-checks tags against prose, and adding a model guess on top of it is the stacking OWNER-DIRECTIVES §1 forbids. |
| 5.2 | Reader Q1/Q3/Q4 wording | **Adopt Q1, Q3 (owner); Q4 done** | Q4 already says a near miss isn't seeing. |
| 5.3a | Stream-check lines after `===` | **Push back** | Bad options and machine lines are already dropped locally without a retry. Streaming them would turn free local drops into paid aborts. |
| 5.3b | Broader reader trigger (drinks, authority NPC, `@NEAR`) | **Push back** | Already runs on any charged or acted turn with a woman present; drinks and leverage are code checks on every turn. More calls for no new coverage. |
| 5.3c | Same validator for phone and montage | **Done** | Chats run `checkText` + `textOK` + a cross-chat leak check; montage has its own stricter rules. |
| 5.4a | Drop one bad option locally | **Done** | Options failing a check or the ceiling are dropped with a note. |
| 5.4b | Strip excess `@NEAR` locally | **Done (moot)** | A second `@NEAR` never refuses; it only counts. |
| 5.4c | Fuzzy-repair tag typos | **Done** | "Repair before retry" (ENGINE-BASELINE §2), `memFix`. |
| 5.4d | Never repair safety failures locally | **Done** | As built. |

## §6 Tokens (measured: Lab group in the library, 3 women, deep stage = 24,297 chars ≈ 6.1k tokens; Lab solo 18,632 ≈ 4.7k)
Where it goes (group): rules and format ≈ 6k chars · voice/pacing/continuity/sound ≈ 5.5k · NOW + voice now ≈ 1.3k · Lab + setup + group ≈ 1.6k · Yash card 1.4k · three women's cards 5.7k · between the women 0.5k · gate packet 2.1k · palette 1.3k · situation.
| # | Point | Verdict | Notes |
|---|---|---|---|
| 6.1a | Terse single-source rules | **Adopt** | See 2.3g. |
| 6.1b | Semantic bands instead of raw numbers | **Done** | Cards already say "trust: takes risks for him", never numbers. |
| 6.1c | Bio only first scene of the day | **Push back / Adapt** | Calls are stateless. Adapted (owner OK'd lossy trials): drop the Look line after turn 1 of a scene; keep identity and desire notes. |
| 6.1d | Palette omitted at heat 0; only current tier when charged | **Mostly done; trial** | The palette lists only families open now. In a deep Lab scene everything is open, so it's full (1.3k chars). Trial a shorter palette there, judged by play. |
| 6.1e | NOW as key-value header | **Adopt (trial)** | Small saving; check that place mood still reads well. |
| 6.1f | Max 5 witness-filtered memories | **Done** | Memory picks are capped and witness-filtered. |
| 6.1g | Cap LAST TURN | **Verify** | Measure on a long story scene; cap if it's large. |
| 6.1h | Engine renders option deltas | **Done** | Numbers in options are stripped; the engine shows deltas. |
| 6.2a | "THIS TURN" recap at the bottom | **Adopt (trial)** | ~60 tokens: voice level, near-miss left, lead woman, bed words to avoid. Measure whether it pays for itself in fewer misses. |
| 6.2b | More zero-call actions | **Adopt (ongoing)** | Fits the vision. |
| 6.2c | Per-section token budgets in `measure.js` with ceilings | **Adopt** | The script above is the start; five archetypes. |
| — | 25–35% target | **Adapt** | Lossless cuts measure roughly 5–10%. Reaching 25% needs the lossy trials, so the target is "as far as play quality allows". |
| new | Prompt caching | **Adopt (investigate)** | The page calls the model with `cache:false`. Find out what the platform's cache option does and whether a fixed rules prefix could be reused cheaply. Not in the review. |

## §7 Experience
| # | Point | Verdict | Notes |
|---|---|---|---|
| 7.1.1 | Ambient one-line world beats from data | **Adopt** | Facts only (who's nearby, closing soon, rain), no stock lines (OWNER-DIRECTIVES §2.7). Zero calls. |
| 7.1.2 | Resource friction as romantic choices | **Adopt (design, later)** | Taxi vs last train exists; surface it in options. Never touches romance math. |
| 7.1.3 | Proactive pings | **Done; extend** | `chatTick` already pings (≤1 a day, "unseen" etc.) using reviewed text packs. Add triggers as data (plan tomorrow, rough day). No extra calls. |
| 7.1.4 | Serendipity: spot her in transit | **Adopt** | Already in the backlog ("chance meetings while wandering"). Zero calls. |
| 7.2.1 | One callback memory per card | **Adopt (trial)** | A high-value witnessed memory marked "use only if it fits"; ~30 tokens. |
| 7.2.2 | Aftermath / quiet beats | **Done in canon** | IN-01 (after Rough/Hungry/Dare comes Lazy/Tender/Comic/Aftercare) and IN-04. Check it's enforced in story. |
| 7.2.3 | Pair dynamic block | **Done** | "BETWEEN THE WOMEN" gives bond, tag and pair tension in group prompts. |
| 7.2.4 | Breath and subtext in quiet places | **Adopt (prompt, small)** | Fold into VOICE NOW's public/semi-public line; no new section. |
| 7.2.5 | June finale converging every system | **Adopt (content)** | Volume 1 June build. |
| 7.3.1 | Thumb zone | **Verify on phone** | |
| 7.3.2 | Choice chips with deltas | **Verify** | Chips exist; check on the phone that each option shows its effect. |
| 7.3.3 | Phone UX (badges, status, typing) | **Mostly done** | Typing indicator, "Seen/Delivered/Busy" exist. Unread badge on the dock after the phone store merge. |
| 7.3.4 | Map pins with time/fare, open/closing colours, avatars only when known | **Partly done** | `knownNow` already limits who's shown. Add time + fare and closing-soon colour from `route`/`spotDoor`. |
| 7.3.5 | Sentence fade-in, crossfades | **Verify** | VN reveals line by line already; check motion settings. |
| 7.3.6 | Keep typed text after a refusal | **Adopt (verify first)** | If the typed text is lost on the refusal card, keep it in the input box. |

## §8 Vision and scaling
| # | Point | Verdict | Notes |
|---|---|---|---|
| 8.2.1 | Constant-size prompt (hot / warm / cold) | **Done** | Last turn + today, top memories, chronicle (last 6) + `arcSummary`. |
| 8.2.2 | Data packs by domain/volume | **Adopt** | Natural second step of the split (2.1). |
| 8.2.3 | Asset budget in the build (warn 350, fail 480) | **Adopt** | Numbers set after the art-pack test. |
| 8.2.4 | Model-specific tuning isolated | **Done** | `TIERS` in IO. |
| 8.2.5 | Consistency / firewall / token test suites | **Adapt** | Fold into the existing kit tests (testing stays light: one run per release). |

## Owner additions (2026-12-01)
| # | Point | Verdict | Notes |
|---|---|---|---|
| O1 | **Natural dialogue and sounds.** The writer tells feelings and sounds in narration ("she moans, her voice breaking", "pleasure floods her") instead of giving her actual words and sounds as speech lines. | **Adopt (priority)** | Rules already exist (VOICE: "no explaining feelings"; SOUND AND HEAT: "sounds go inside her quotes"), but they sit mid-prompt in ~6k tokens and nothing measures compliance. Fix: (1) the reply format says narration only shows actions and what Yash sees, briefly, and feelings and sounds are always her own speech lines; (2) a zero-call count per turn: the share of lines that are speech, and the narration lines that describe a sound or feeling (the detection list is data, never output words); (3) next turn's card reports the count; (4) a short THIS TURN recap at the bottom of the prompt; (5) same rules for everyday talk. No stock words in code (OWNER-DIRECTIVES §2.7). Proof: owner trails, speech ratio before/after. |
| O2 | **Mobile UI/UX streamlining.** | **Adopt** | Audit every screen at 393×739 and 393×852 in headless Chrome, list the issues, then fix: thumb zone, fewer taps, spacing/contrast ≥ 4.5:1, choice chips, map time/fare/closing colours, unread badge, typed text kept, smooth reveal/crossfades (off under Reduce Motion). Before/after screenshots for the owner. Absorbs 7.3.1–7.3.6. |
| O3 | GitHub access | **Confirmed** | Push access 2026-12-01. `main` = r2.8.1; 6 old branches (deleted only with the owner's OK). `AGENTS.md` still briefs Codex on r2.8.1, so it's rewritten at the rebuild. |

## Final task list
1. **Rebuild GitHub from the live page:** tag `archive/r2.8.1`; commit live r2.11.2; zero-dependency `build.mjs`; 5-file split; gate sha256(dist) = live; then domain files; kit tests moved into the repo; patch kits retired; art kept in the repo; `AGENTS.md` rewritten; per-section prompt measure (5 archetypes, ceilings).
2. **Fewer false refusals:** reader Q1/Q3 precise (owner); in the Lab every open family counts as familiar; day-204 trail replay.
3. **Prompt slimming:** lossless (factor per-woman templates, one canonical line per rule + grep test), then lossy trials judged by play (Look line on turn 1 only, shorter deep-Lab palette, NOW as key-value, THIS TURN recap, LAST TURN cap); investigate the platform's cache option.
4. **Single owners and who-knows-what:** `reachable` uses the Places door; `chatStatus` reads structured state; chronicle lines filtered by witnesses; "each woman knows only her own card"; in-room phone guard; how today's last scene with her ended carried in her card; typed text kept after a refusal.
5. **Tests:** Lab run leaves story saves identical; no spine term in early prompts; standing/scholarship independent of romance numbers; 60-day save size.
6. **Living-world consistency:** plans (and her travel to them) take priority in `where()`, plus a weekly sweep test; her-next-commitment cue (she may stay; never forced out of intimacy; not in the Lab); text meet-ups become plans through `planCheck`, which checks her travel time too.
7. **Art headroom:** test a separate art-pack artifact; if it doesn't work, pack images into sheets; the archive drops art; asset budget in the build.
8. **Phone store merge:** release N dual-write + `normalizePhone`; release N+1 switches reads.
9. **World and story polish:** ambient beats from facts; spot her in transit; ping triggers as data; callback memory (trial); breath/subtext in VOICE NOW; resource choices in options; IN-01 cooldowns checked in story.
10. **Volume 1 June finale:** B-10, B-11, B-16, B-17, epilogue; full Volume 1 replay; data split by volume.
11. **Natural dialogue and sounds** (O1).
12. **Mobile UI/UX streamlining** (O2).

Every release keeps the release gate: `node --check`, save compatibility both ways, module + replay tests, publish to the same link, read back the sha. A test ships for every fix. The frozen safety core is never loosened.

## Sign-off notes (owner + Gemini, 2026-12-01) — binding on the build
1. **r2.11.3 scope locked:** zero behaviour change only. SHA-identical Git re-baseline, bundler, per-section prompt measure. No fallback (push access confirmed).
2. **Art-pack test now, alongside r2.11.3:** test cross-artifact image loading straight away. If it's blocked → sheets: small UI icons and close-ups first; no sheet over 2048×2048; grouped by character or scene (iOS GPU memory).
3. **Cache:** find out whether the platform's cache option caches the prompt prefix or the whole response. Turn it on only if it's prefix-level: a cached response would break Try again and rewind.
4. **r2.12.0 split into separate commits:** (a) safety, facts and lossless prompt cuts; (b) O1 dialogue. Day-204 replay + measurements after each, so O1 can be reverted alone.
5. **O1 guardrail:** one short two-line bad-vs-good example in the format contract (narration explaining a sound/feeling vs. a brief physical action + her spoken line). The speech/narration counter is a trail diagnostic first; it goes into the next turn's card only after testing, so the writer doesn't overcorrect into floating dialogue with no physical action.
6. **planCheck guards (r2.12.1):** check travel both to the meet-up and from it to her next fixed commitment. A text-proposed plan can never overlap or replace a fixed point (FP-…), a story event, or another plan with her.
7. **iOS WebView (r2.13.0):** `100dvh` not `100vh`; bottom dock and choice chips padded with `env(safe-area-inset-bottom)`; typed input and Send stay visible when the iOS keyboard opens.

## Results so far (2026-12-01)
- **r2.11.3 done (repo only, the live page unchanged):** `main` is now the live r2.11.2 split into `src/` (8 parts, along the existing `hi/src` boundaries: there are six script parts, not four). `build.mjs` (zero dependencies) rebuilds it byte for byte; `tools/split-page.js` is its exact reverse. No comment stripping: the kits patched comments into the built page, so stripping would change the live bytes. The art index regenerates exactly from the repo (`tools/art-index.js`). Tests moved in: `t-r2110` 68/68, compat vs r2.11.1 7/7, sim-week 0 errors, ui-smoke 0 errors. `tools/measure-sections.js` gives five archetypes with ceilings (story solo 17,077 chars, story duo 19,755, Lab solo 18,629, Lab group 24,297, phone reply 6,321). The old tree is on the branch `archive/r2.8.1`: this connection can't push tags.
- **Art test (sign-off #2): settled, nothing to build.** The live game already stores character sheets in **its own asset store**: Akari's and Haruka's 43 sheets, served at `/_blob/…`, live since 2026-11-19 and working on the iPhone. That store holds 5,000 assets / 1 GB (127 / 32 MB used) and doesn't count toward the 512-file limit. So new art goes there: no separate artifact, and no ENGINE-BASELINE change (the assets are the page's own). Character art is already packed into sheets (248, made by `tools/art_pack.py`). 90 existing sheets are 1680×2512, above the 2048 cap Gemini suggested. They've been playing on the phone, so they stay, and **new sheets are capped at 2048×2048** (watch close-up load failures; `akari-ic13` failed once).
- **Cache (sign-off #3): settled.** The platform's `cache` option is a 5-minute **replay of the whole response** for the same input, not a prompt-prefix cache. It stays off (`cache:false`, as today), because it would break Try again and rewind.
- **Replay fixtures:** the day-204 Lab trail and the Day-3 trail aren't on hand; `t-r2111`/`t-r2112` need them for the r2.12.0 gate. **Owner: send the day-204 trail again** (plus a recent trail showing the narrated dialogue).

- **r2.12.1 and r2.13.0 (2026-12-01):** see §9 items 3–5. 60-day zero-call audit (`qa/audit-60.js`, 2,340 samples): nobody in two places; no impossible travel chain (16 text-made plans); no witness leak (her card never holds a memory she didn't witness; Yash's MEMORY lines always carry their witnesses); no minor on the map and no intimacy in a household with children; every art reference resolves (Kaede has no art yet, the drawn fallback shows); prompt vs r2.11.2 within every ceiling (story solo +350, duo +672, Lab solo +497, Lab group +122, phone +210 chars); a 60-day device save packs to 65 KB (1.3% of 5 MB). UI audit: 0 tap targets under 44 px, 0 text under 4.5:1 on solid backgrounds, no sideways scroll, typed box and Send above the simulated keyboard. The audit found one real bug in the live page: in reading mode the typed box never appeared (only its buttons were copied), so the player could not type a line; fixed.

## §9 Release order (revised 2026-12-01)
1. **r2.11.3 — DONE (2026-12-01), repo only, no page change:** GitHub re-baselined on live r2.11.2 (`src/` + `build.mjs`, sha-identical both ways), art index reproducible, kit tests in `qa/`, per-section prompt measure with ceilings, AGENTS.md rewritten.
2. **r2.12.0 — two separate commits, day-204 replay cases (`t-r2111`) + measurements after each:**
   - **Commit A — safety, facts, lossless prompt cuts:** reader Q1/Q3 precise; Lab open acts count as familiar; lossless prompt cuts (factored per-woman templates); `reachable`/`chatStatus` single owners; chronicle witness filter + "each woman knows only her own card"; in-room phone guard; how today's last scene with her ended in her card; typed text kept after a refusal; firewall tests.
   - **Commit B — O1 natural dialogue (sign-off #5):** the two-line bad-vs-good example in the format contract + a THIS TURN recap at the bottom of the prompt. The speech/narration counter is **a trail diagnostic only** (it goes in the debug trail, not the next turn's card) until play shows it's safe to feed back.
   - The owner exports a fresh iPhone trail from r2.12.0 as the new real-world baseline (the day-204 and Day-3 trails aren't on hand).
3. **r2.12.1 — DONE (2026-12-01, live then rolled into r2.13.0's rollback):** living world (plans and her travel to them first in `where()`, weekly 15-minute sweep: nobody in two places; her-next-commitment cue; text meet-ups become plans through `planCheck` with travel both ways, never over a fixed point, story event or her other plan — sign-off #6); **phone step 1** (dual-write + `normalizePhone`, pulled forward from r2.12.2); **asset guard** in the build (no new files in the live artifact's 510/512; new sheets ≤ 2048² in the asset store); cleanup (archive 509 → 5 files, stale docs and kits out, dead code `whereIs`/`G.travel`/`G.anchorFor` removed); engine, UI and data in domain folders (sha-identical). Mood carry: not built as its own rule; r2.12.0 already carries her stop or intimacy earlier today in her card.
4. **r2.12.2 — merged into r2.12.1** (phone step 1 and the asset-store art path shipped there).
5. **r2.13.0 — DONE (2026-12-01, live):** phone step 2 (every read from `S.phone`; the old stores rebuilt before each save so r2.12.1 can roll back; a load keeps the phone when the old stores are exactly as it wrote them, otherwise rebuilds it); O2 mobile audit and fixes at 393×739 and 393×852 (sign-off #7); map travel time/fare and closing-soon pins; world beats; spotted on the way; ping reasons as data; quiet-place subtext in VOICE NOW; getting-home facts (taxi vs last train); IN-01 verified in code with a test; 60-day zero-call audit. **Held for the owner's playtest:** lossy prompt trims, the callback-memory trial, r3.0.0.
5b. **r2.13.1 — DONE (2026-12-02, live):** intimacy pass from the owner's day-204 Lab trail (DEV-NOTES §0, OWNER-DIRECTIVES §7): the Lab ends only on Finish or a stop; the code word lists made exact (the frozen rules unchanged) with the trail as a replay test; reader clauses for the group, title play and her own pace; degradation and husband talk opened by the owner; varied held-back sounds and real dirty talk both ways.
6. **r3.0.0 — Volume 1 June finale.**
