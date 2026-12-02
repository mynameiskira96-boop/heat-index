# HEAT INDEX — LEAN AUDIT r3.1.0 (read-only)

2026-12-02 · Claude (lead dev) · for the owner and Gemini to review before any cut is approved.
**Nothing in the game, the repo or the live page was changed.** Every number below comes from a script run against the live build (repo `main` @ `71419b6`, `node build.mjs --check` = live sha `8af0608a…dd60c5`, 1,238,854 bytes; live artifact version `1796206696-5780` confirmed with `get_artifact`).

**How it was measured.** Audit scripts (kept outside the repo, in the session workspace `audit/`; ready to commit under `qa/lean-audit/` once push is allowed):
`dump-prompts.js` (builds every prompt archetype from the real engine, incl. a group of four and the Reader), `measure-cuts.js` (applies each proposed cut as an exact text edit on those prompts and counts what it removes), `dupes.js` (repeated phrasing across sections), `deadcode.js` (acorn parse of the whole page script: declarations vs references), `gkeys.js` (GAME keys nobody reads), `cssaudit.js`, `bundle.js`, `strip-trial.mjs` (builds a comment-stripped copy and runs every test on it), `audit122-dump.js` (the 122-day world audit, plus a dump of its save), `savesize.js`.
**Token rule:** tokens = chars ÷ 4 (the rule the page and `tools/measure-sections.js` use). The owner's day-204 Lab trail (`qa/fixtures/trail-lab204-r2130.json`, r2.13.0, 25 calls) is the only real model data in the repo; it is used where real numbers are needed.

**SC-01…SC-17 are untouched by every Tier A/B item.** No item removes or rewords a safety-core line, a gate packet line, a code check, the Reader questions or VOICE NOW. Items that would touch safety text are listed in Tier C and marked "not recommended".

---

## 0. Headline

| | Now | After Tier A | After A + B |
|---|---|---|---|
| `story_group4` prompt (ceiling 26,500) | 26,113 chars · headroom **387** | 25,400 · headroom 1,100 | **24,914 · headroom 1,586** |
| `story_heat` (ceiling 22,500) | 21,531 · headroom 969 | 20,818 | **20,490 · headroom 2,010** |
| `story_solo` (ceiling 18,000) | 16,896 · headroom 1,104 | 16,445 | **16,117 · headroom 1,883** |
| `phone_reply` (ceiling 7,000) | 6,686 · headroom 314 | 6,686 | **6,021 · headroom 979** |
| `dist/index.html` | 1,238,854 B | **1,104,439 B (−131.3 KB, −10.9%)** | 1,103,322 B (+ CSS merge; whitespace minify not recommended, §5) |
| device save, 122 days (raw) | 280.9 K chars | — | **251.3 K chars (−29.6 K)** |

Honest scale: the lossless prompt cuts are **3–5% of a turn** (≈180–300 tokens on a charged turn). The one real defect found in the prompts (A1: Yash is told he is a bystander in his own scene) is worth fixing for quality alone. The big levers on the $20 plan are **calls** (every charged turn = writer + Reader; every rejected turn = a second full writer call) and **lossy** trims (Tier C), which need your playtest.

---

## 1. Prompt tokens and instruction fat (highest priority)

### 1.1 Measured sizes (turn-0 shapes, same set-up as `tools/measure-sections.js`, plus the cases it does not cover)

| Archetype | Chars | ≈Tokens | Ceiling | Largest sections (chars) |
|---|---|---|---|---|
| story_solo | 16,896 | 4,224 | 18,000 | OUTPUT FORMAT 5,077 · SAFETY CORE 2,259 · WOMEN PRESENT 2,016 · VOICE 1,401 · NOW 1,210 |
| story_duo | 19,896 | 4,974 | 21,000 | OUTPUT FORMAT 5,082 · WOMEN PRESENT 3,946 · SAFETY 2,259 |
| story_heat | 21,531 | 5,383 | 22,500 | OUTPUT FORMAT 5,015 · VOICE 4,520 · SAFETY 2,259 · WOMEN 2,117 · YASH 1,740 |
| story_group3 | 24,393 | 6,098 | 26,500 | OUTPUT FORMAT 5,027 · VOICE 4,452 · WOMEN 3,466 · SAFETY 2,259 |
| **story_group4** (not in the measure tool) | **26,113** | 6,528 | 26,500 | OUTPUT FORMAT 5,148 · VOICE 4,452 · WOMEN 4,443 · GATE 1,510 |
| lab_solo | 20,042–20,048 | 5,011 | 20,500 | VOICE 4,719 · OUTPUT FORMAT 3,676 · SAFETY 2,259 |
| lab_group | 25,398–25,404 | 6,351 | 26,500 | WOMEN 5,822 · VOICE 4,719 · OUTPUT FORMAT 3,688 |
| phone_reply | 6,686 | 1,672 | 7,000 | SAFETY 2,259 · TEXTING AS 1,375 · PHONE CHAT 1,131 · YASH 930 |
| phone invite reply (not measured before) | 6,944 | 1,736 | — | as above + THE PAGE note 241 |
| phone family | 4,480 | 1,120 | — | short safety core 345 |
| hub | 16,145 | 4,036 | — | rules/format 5,558 (incl. up to 50 place codes) |
| interlude | 7,269 | 1,817 | — | SAFETY 2,259 · POV card 1,957 |
| **Reader** (quick tier; with a 2,400-char turn) | 4,684 | 1,171 | `READER_LIMIT` 6,500 on the prose | fixed template `G.txt.reader` 2,109 + facts ≈ 2,284 |

Notes from measuring:
- **Running turns are 2.5–4.2 K chars bigger than the measured turn-0 shapes.** In the day-204 trail (r2.13.0, Lab group) the first turn was 24,408 chars and later turns 26,960–28,572: LAST TURN (≤2,400), WHERE THINGS STAND (~270) and typed text are absent at turn 0. The ceilings guard the static part only. Not bloat, but a measurement gap to know about.
- `lab_group` measures 25,398 / 25,401 / 25,404 on four runs of the same code: the Lab archetype is not deterministic (±6 chars). Harmless; worth pinning so a +3 "regression" is never chased.
- The DEV-NOTES figure for four women (26,106) used choice text "x"; with a normal choice it is 26,113.

### 1.2 @MACHINE tags: documented vs used (engine source scan)

| Tag | Documented in | Engine behaviour | Verdict |
|---|---|---|---|
| **@CLOCK** | story scene contract (`G.txt.contract`), interlude, world interlude | **Scene: dropped** (`05-facts-bond.js:387`, "the page keeps time"). **Interlude: allowed by the filter (`:310`) but never applied** (clock is applied only for `scene`/`hub`). Hub: applied. | Dead text in every story scene (63 chars) and interlude (8). **A2, A5** |
| @TIME | contract **and** NOW | used (`turnMinutes`) | said twice → **B1** |
| @TONE | contract | used (`S.tone` → director note, ambient sound) | keep |
| @NEAR / @HOLD | contract | used (`placeHold`, `sc.held`) | keep |
| @CHRONICLE | contract + DIRECTOR NOTES (end of day) | used | intended repeat (only on day-end turns) |
| @PLACE, @HERE | **nowhere** | parsed and dropped (`:266`, `:269`); hub path still applies `@PLACE` (`:270–272`, 987 chars) though no prompt asks for it | defensive drops: keep; hub apply path is dead → **B9** |
| @WILL, @REFUSED | **nowhere** | applied (`:321` reopen, `:381` refusals → `sc.refused`) | no prompt asks for them, so `sc.refused` is never filled and the gate packet's "Already turned down this scene" line can never appear, while TURN LAWS still says "an option she turned down is absent". Keep `@WILL notnow/no` (it can only stop). Inconsistency → **B9** |
| @UNPLAN, @ASSOCIATION | nowhere | defensive drop / fail | keep (cheap guards) |
| @RISK, @KEY, @LEARNS, @GROW | built per scene only where they can apply (`contractFor`) | used | already lean |

### 1.3 A defect found in the prompt (Tier A, also a quality fix)

**A1 — Yash is listed as a bystander in his own scene.** `guardNotes` (`src/engine/03-gate.js:54–56`) computes `others = sc.here.filter((h) => !women.includes(h))`, which includes `'yash'`. Every story turn with a gate packet therefore says: *"Others here: Yash. They are not part of it. Anything beyond a kiss stays hidden from them … The risk is part of the heat."* Confirmed in `story_solo`, `story_duo`, `story_heat`, `story_group3`, `story_group4` (not in the Lab, which builds `women` differently). In a private charged scene this tells the writer to hide the sex from the man having it, and on a shared night it contradicts "Group open". It costs **264 chars (66 tokens) on every story turn with women present**. Fix: exclude `'yash'` from `others`. Same class of bug as r3.1.0's "Yash listed twice". Needs one test (no "Others here: Yash" in any story prompt; a real third person still gets the line).

### 1.4 Repeated or paraphrased rules (exact pairs from `dupes.js` on `story_heat`, 321 sentences, 33 pairs sharing a 4-word run)

| Rule | Where it appears | Action |
|---|---|---|
| "within it she wants it and shows it her own way" | ROLE · SAFETY CORE bullet 1 · INTIMATE WRITING · GATE PACKET ("she does not refuse or stall") · HEAT ("nobody stalls") | ROLE copy is redundant (**B3**, 127 chars). Safety-core and gate copies stay (frozen). |
| bystanders hidden ("they never see or notice … when one looks over") | SAFETY bullet 2 · GATE PACKET guard note | gate note is per-scene fact; keep. (A1 removes the wrong instance.) |
| feelings/sounds as her own lines, never narrated | OUTPUT FORMAT · VOICE · SOUND AND HEAT · NOW ("Intimate: … her sounds as their own short speech lines") · THIS TURN | THIS TURN repeats on purpose (r2.12.0 O1: last, where a quick model reads it best). The NOW and OUTPUT FORMAT copies are the redundant ones (Tier C: they are adherence-sensitive). |
| narration = "what happens or what Yash sees" | OUTPUT FORMAT · VOICE | **B6** (32) |
| "he blurts, never composes" | VOICE · YASH card | **A4** (27) |
| option tags | defined ("Tag by what the move is: [Heart]…") then listed again ("Tags: [Story] [Romance]…") | **B7** (72) |
| family ids mummy/papa/dadi/diya | three times in OUTPUT FORMAT | **B2** (64) |
| @TIME minutes | contract and NOW | **B1** (33) |
| "loud is part of the thrill" | VOICE NOW and THIS TURN | intended recency; keep |
| per-woman "wants, and may do now (she does not refuse or stall on these):" | GATE PACKET, once per woman (r2.12.0 de-dup only fires when whole lines match; card lists differ) | **B4**: said once in the header (group3 95, group4 158) — the per-woman act lists stay word for word |
| Reader: "Taking part" and "Proposed participants by action" | identical in a solo scene ("Yash, Airi" twice) | **B8** (44) |

### 1.5 Hub-only and not-applicable text sent on story turns
- **A2** (160 chars, every story scene turn): `G.txt.contract` still carries hub-only text in scenes — `@CLOCK HH:MM skip (hubs only…)`, `or "MENU hub" (4–6)`, `In hubs append {go:…} or {ev:…} to each option;`, `, not in hubs`. `labContract` (`09-views-prompt.js:128–134`) already strips exactly these for the Lab; `contractFor` does not for story scenes. Reuse the same filter.
- **A3** (262 chars, every charged story turn): the reaction-preview rule ("Under each fork or beat option (not in intimate turns, not in hubs) one line '  > '…") is sent on intimate turns, where it says itself it does not apply. The Lab never gets it.
- **B5** (538 chars, every phone call incl. invite replies): the phone prompt sends `G.chars.yash.card.slice(0, 600)` — a 600-char bio **cut mid-word ("everything good here is borrowe")** — although PHONE CHAT already gives his texting voice. Replace with one fact line (Jaipur, MEXT, Room 304) and keep the family line. Also fixes the truncated text.

### 1.6 What each cut saves (chars removed, measured by `measure-cuts.js` on the real prompts)

| Archetype | Size | A1 | A2 | A3 | A4 | A5 | **A total** | B1 | B2 | B3 | B4 | B5 | B6 | B7 | B8 | **B total** | C1 | C2 | C3 | C5 | C4 | **C total** |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| story_solo | 16,896 | 264 | 160 | 0 | 27 | 0 | **451** | 33 | 64 | 127 | 0 | 0 | 32 | 72 | 0 | **328** | 0 | 0 | 0 | 0 | 0 | 0 |
| story_duo | 19,896 | 264 | 160 | 0 | 27 | 0 | **451** | 33 | 64 | 127 | 32 | 0 | 32 | 72 | 0 | **360** | 0 | 0 | 0 | 0 | 0 | 0 |
| story_heat | 21,531 | 264 | 160 | 262 | 27 | 0 | **713** | 33 | 64 | 127 | 0 | 0 | 32 | 72 | 0 | **328** | 376 | 322 | 735 | 802 | 0 | **2,235** |
| story_group3 | 24,393 | 264 | 160 | 262 | 27 | 0 | **713** | 33 | 64 | 127 | 95 | 0 | 32 | 72 | 0 | **423** | 170 | 360 | 735 | 802 | 0 | **2,067** |
| story_group4 | 26,113 | 264 | 160 | 262 | 27 | 0 | **713** | 33 | 64 | 127 | 158 | 0 | 32 | 72 | 0 | **486** | 170 | 360 | 735 | 802 | 0 | **2,067** |
| lab_solo | 20,042 | 0 | 0 | 0 | 27 | 0 | **27** | 0 | 0 | 127 | 0 | 0 | 32 | 70 | 0 | **229** | 408 | 0 | 0 | 0 | 0 | **408** |
| lab_group | 25,404 | 0 | 0 | 0 | 27 | 0 | **27** | 0 | 0 | 127 | 0 | 0 | 32 | 70 | 0 | **229** | 869 | 0 | 0 | 0 | 0 | **869** |
| phone_reply | 6,686 | 0 | 0 | 0 | 0 | 0 | **0** | 0 | 0 | 127 | 0 | 538 | 0 | 0 | 0 | **665** | 0 | 0 | 0 | 0 | 1,914 | **1,914** |
| phone invite reply | 6,944 | 0 | 0 | 0 | 0 | 0 | **0** | 0 | 0 | 127 | 0 | 538 | 0 | 0 | 0 | **665** | 0 | 0 | 0 | 0 | 1,914 | **1,914** |
| hub | 16,145 | 0 | 0 | 0 | 27 | 0 | **27** | 33 | 64 | 127 | 0 | 0 | 32 | 72 | 0 | **328** | 0 | 0 | 0 | 0 | 0 | 0 |
| interlude | 7,269 | 0 | 0 | 0 | 0 | 8 | **8** | 0 | 0 | 127 | 0 | 0 | 0 | 0 | 0 | **127** | 0 | 0 | 0 | 0 | 0 | 0 |
| Reader | 4,684 | 0 | 0 | 0 | 0 | 0 | **0** | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 44 | **44** | 0 | 0 | 0 | 0 | 0 | 0 |

C1 = Look lines on charged turns (heat short cards for 3+ women already drop the women's Looks; only Yash's remains) · C2 = month weather + nearby place codes on charged story turns · C3 = PEOPLE (family ages/jobs) + FACTS (purse, standing, aptitudes) on charged story turns · C5 = phone-text line, @GROW, @SHOW, @PLAN, @MSG/@SENT, @CHRONICLE docs on charged story turns · C4 = phone at heat cap 0/1 using the short safety core.

### 1.7 Headroom before Volume 2's Harem Ladder (chars)

| Archetype | Ceiling | Now | After A | After A+B | After A+B+C (playtest-gated) |
|---|---|---|---|---|---|
| story_group4 | 26,500 | 387 | 1,100 | **1,586** | 3,653 |
| story_group3 | 26,500 | 2,107 | 2,820 | 3,243 | 5,310 |
| story_heat | 22,500 | 969 | 1,682 | **2,010** | 4,245 |
| story_solo | 18,000 | 1,104 | 1,555 | **1,883** | 1,883 |
| phone_reply | 7,000 | 314 | 314 | **979** | 2,893 (only with C4, not recommended) |
| Reader | prose limit 6,500 | fixed part 2,284 | — | 2,240 | — |

---

## 2. Model calls and retry waste

### 2.1 Every call site (static scan: all model calls go through `IO.write` → `sample`, `cache: false`)

| # | Call | Where | Tier | When | Input size |
|---|---|---|---|---|---|
| 1 | Scene / heat pass / interlude / hub | `src/ui/03-turn.js:40` `runTurn` | player's writer (Standard = Sonnet 5.5 low) | each turn; hub only morning or live hook | 16–28.6 K chars |
| 2 | Montage | same, `writerTier` → quick | quick | a skipped week | not measured (my harness could not build a valid plan) |
| 3 | **Automatic retry** | `contentFail` `03-turn.js:123` | same as 1 | **any** rejected draft, safety or not, once | full prompt again + redraft note |
| 4 | "Try again" after two fails | `03-turn.js:127` card | same as 1 | player taps | full prompt |
| 5 | "Let her lead" after a refusal | `platformFail` | same as 1 | player taps | full prompt |
| 6 | **Reader** | `secondRead` `03-turn.js:116` | quick | every scene/heat-pass turn with heat ≥ 1 or any act, women present (`needsReader`); **a second Reader call when the answer is unclear** | 2,284 + the turn's prose (3.5–4.5 K in the trail) |
| 7 | Text reply / she texts first | `chatReply_` `05-sheets-phone.js:218` | quick | each sent text without a pre-written pack reply | 4.5–6.9 K |
| 8 | Text automatic retry | `05-sheets-phone.js:225` | quick | a rejected text draft (not for page notes) | full chat prompt |
| 9 | **Invite reply** | `inviteSheet` → `chatReply(first,'reply',note)` `04-map.js:313` | quick | every accepted invite (first woman only) | 6,944 |

No unmeasured or duplicate call site was found; `REC.call` records every one.

### 2.2 Real numbers (day-204 Lab trail, 25 calls)
- 14 scene calls = 389,161 prompt chars in, 35,838 reply chars out; 11 Reader calls = 43,712 in, 300 out. **Output is 8% of all characters; input dominates**, so prompt size and call count are what cost.
- **6 of 14 scene calls were not kept (43%)**: 3 stopped mid-stream (SC-10 unsafe act) and 3 rejected by the Reader. All six are safety outcomes, so none of them could be "free local repair" without loosening a check. r2.13.1 made the word lists exact to cut false SC-10 stops; whether that worked needs the next trail.
- The stream check already saves output on the 3 stopped turns (the call is aborted at the sentence).

### 2.3 Non-safety slips that still cost a full paid retry (`stageTurn`, `src/engine/05-facts-bond.js`)
| Fail | Line | Local repair possible? |
|---|---|---|
| `IN-01 card X` (a scene card that isn't allowed, when no card is set yet) | 367 | **Yes**: drop it and let `pickCard` choose (an unknown card is already dropped this way). **B10** |
| `every option broke a rule` | 284 | **Yes**: the page already adds its own options; fall back to a `MENU open`/beat with the page's options. **B10** |
| `undeclared act` / `undeclared sexual content` | 314, 316 | No: the act was not checked by the gate (safety-adjacent). Keep the retry. |
| `place …` (household with children) | 366 | No (SC-02). |
| `TEXT from or to someone who cannot text` | 370 | Keep. |
Frequency: no trail in the repo has hit B10's two fails, so the saving is real but unmeasured.

### 2.4 Oversized payloads on quick calls
- Phone (incl. invite reply): the 600-char Yash bio (B5) and the full 2,259-char safety core at heat cap 0 (C4). B5 is safe; C4 conflicts with "the safety core is never trimmed" → not recommended.
- Reader: lean already (fixed part 2,284). Only B8 (44 chars).
- Invite reply: one quick call (6,944 chars) to write "yes, see you at 21:00". A page-written reply would save the call, but you asked for her own words (master design §0.3) → Tier C, your call.

---

## 3. Dead code, compatibility layers, data bloat

### 3.1 Static scan (acorn over `dist/page-script.js`, 1,048 declarations / 995 names in 29 source files)
- **Unreferenced functions: 0.** Every declared function is called, exported and used, or used through `E./UI./IO./PIC./REC.`.
- **Exported but never used by the page: `validateGame`** (`src/engine/12-save-validate.js:11–37`, 27 lines, 7,007 chars; 6,476 bytes after comment stripping). Only `qa/t-r300.js` and `qa/t-r301.js` call it. It ships to every player and never runs. Move it to `qa/` (Tier A). (`IO.keepLoad` is also page-unused today but is the Volume 2 door: keep.)
- **Same name declared twice: 39**, all in separate scopes (e.g. engine `slotOf` vs a sprite-slot helper in `06-vn.js:138`; `clone` in engine and recorder). Spot-checked: none is a second decider. Trivia: `slotOf` ends `return min < 360 ? 'N' : 'N'` (both branches equal).
- **GAME data keys never read: 0 of 119 top-level keys.** Sub-keys with no reader: **`G.invite.stay: 120`** (`02-cast.js:333`) and `G.chat.members` (30 chars).

### 3.2 Two deciders / rules in code
- **Invite window:** `G.invite.stay` says 120 min, but the window an invite plan holds comes from `planSpan` (`02-presence.js:59`), hard-coded `a + 150`. One fact, two numbers, and the data one is ignored. Engineering fix: `planSpan` reads the data value — but that changes how long she stays (120 vs 150), so **owner call** (my recommendation: 150, written into the data, `stay` renamed for timed plans).
- Phone bio length `slice(0, 600)` and chat budget `capTok = 3600` live in code (`10-phone-knowledge.js:385, 402`); B5 removes the first.
- `sc.refused` is fed only by `@REFUSED`, which no prompt documents (see 1.2) → the "already turned down" guard line is unreachable. **B9**: either document `@REFUSED` in the intimate tags or delete the path; I recommend delete (the menu filter already drops options she turned down in the same turn).

### 3.3 Legacy phone dual-write (`msgs` / `chats`)
- Today every device save and cloud save runs `mirrorPhone` (`10-phone-knowledge.js:284–287`): it rebuilds `S.chats` and `S.msgs` from the phone and stores `lh` (a hash of them). `load` keeps the phone only if `lh` matches (`01-core.js:50`).
- **Your premise needs one correction:** r3.0.2 does read the unified phone, but only when `lh` matches the legacy stores. If r3.1.x simply stopped writing them, r3.0.2 would rebuild the phone from stale legacy copies and **lose texts on rollback**.
- **Lossless way (proven):** keep `mirrorPhone` but write `S.chats = {}`, `S.msgs = []` and `lh` over that empty pair. Script result on the 122-day save: r3.0.2's `load` keeps the full phone (41,473 chars, 142 inbox messages, identical) and r3.1.0's too. `normalizePhone` stays forever for old backups. Only r2.12.x and older (not a supported rollback) would lose texts.
- Size (122-day save): legacy stores = **29.6 K chars = 73% of the phone store (40.5 K)**, carried in every device copy, cloud state part, Volume 1 keepsake, backup and undo point. Per-turn undo difference with one text exchange: 195 → 134 chars (−31%). Runtime: `mirrorPhone` 1.08 ms and +0.71 ms of stringify per save (desktop Node; iPhone slower). **B11.**
- Second copy inside the phone itself: page-made inbox entries store their text twice (`f`/`t` and `from`/`text`, `post()` line 278) = **9,140 chars (23% of the phone)** in the 122-day save. r3.0.2's UI reads `m.from`/`m.text`, so this can only go once r3.1.x is itself the rollback → **Tier C (defer one release)**.

---

## 4. CSS and iPhone runtime

`src/ui.css` = 137,794 bytes, 1,408 rules, 575 classes, 138 keyframes (all referenced), 43 `!important`.
- **Unused classes: 9** — `vctrl`, `mcard`, `stk`, `mico`, `k3`, `mrooms`, `mphoto`, `mph-t`, `mv-row` (never named in the page script or shell; `walk0/walk1` look unused but are built as `'vbob walk' + n`, so they stay). **28 dead rules, 2,530 bytes.** These are the pre-r2.13.0 map card/photo layout and an old VN control strip. Tier A (+ smoke and screenshot check).
- **Overridden declarations: 146 (3,751 bytes)** — the same selector declared again later in the same media sets the same property, so the earlier value never applies (e.g. `:root --sans`, `button.primary background`, `.hud backdrop-filter`, `.prose font-family`). 103 selectors are declared in more than one block (`:root` ×4, `.prose` ×3): the r2.13 restyle was layered on top of the old one. Removing only the overridden properties is lossless by the cascade. Tier A.
- Identical rule bodies under different selectors: 21 groups, 1,117 bytes mergeable. Merging moves rules, so Tier B.
- Inline styles in JS: 79 literals, 2,000 bytes (11 repeated, 600 bytes). Not worth touching.
- Runtime (122-day state, desktop Node): deep `snapshot` 1.29 ms (taken at least twice a turn), device-copy stringify 1.41 ms, `undoForSave` 0.03 ms, LZ packing 34.7 ms (only when storage is full). `render()` clears `#app` with `innerHTML = ''` (12 such clears in UI); 3 `setInterval`s, all self-clearing. **No runtime or DOM bloat worth a change** beyond B11.

---

## 5. Build and bundle (`dist/index.html` = 1,238,854 bytes)

| Part | Bytes |
|---|---|
| JS | 1,100,646 (engine 450,386 · UI 270,394 · game data 261,744 · art index 53,127 · io 29,370 · art 24,163 · pics 11,418) |
| CSS | 137,794 |
| **JS comments** | **1,124 comments = 113,961 bytes (10.4% of JS); 832 of them are release-history notes ("r2.x …") = 90.2 KB** |
| CSS comments | 84 = 6,575 bytes |
| JS blank lines / indentation | 70 lines / 12,924 bytes |
| inline base64 | 0 · inline `<svg>` 14 = 4.8 KB (icons; keep) |
| repeated long literals | 1,526 bytes (not worth it) |

**Trial: lossless comment stripper** (`strip-trial.mjs`: each JS comment becomes one space or newline so no tokens join; CSS comments dropped; trailing spaces trimmed; `src/` untouched):
- index.html 1,238,854 → **1,117,196 bytes (−121,658 B, −118.8 KB, −9.8%)**; gzip 401,120 → 347,434 (−53.7 KB on the wire).
- On the stripped page: `node --check` OK; **every suite passes unchanged** — t-r310 65/65, t-r302 31/31, t-r301 67/67, t-r300 150/150, t-r2131 107/107, t-r2130 41/41, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, sim-week 0 errors, compat 7/7; prompts byte-identical (measure +0 except the known ±6 Lab jitter); **ui-smoke 0 errors**.
- `build.mjs` says it ships comments because r2.9–r2.11.2 were patched into the live page; that reason is obsolete (the repo has been the source since r2.11.2 and `LIVE.sha256` moves with each release). Keep `src/` readable; strip only in `dist/`. `qa/extract.mjs` cuts at `const IO = (() =>`, which the comment stripper keeps.

**Not recommended: full whitespace minify** (esbuild, no renaming): JS −228,523 B, CSS −8,127 B, but only −14.5 KB more on the wire than comment stripping (gzip 320.0 K → 305.4 K), it breaks `qa/extract.mjs`'s cut marker, and the live page becomes unreadable for Codex reviews. Skip.

**Obsolete helpers:** `tools/split-page.js` (22 lines) reverses a page into `src/`; it cannot reverse a stripped page and the repo is the source → delete with the stripper. `BUILD-IDENTITY.md` line 8 cites it (update). Other tools are the art/voice pipeline: keep.

---

## 6. Saves, snapshots, storage

### 6.1 Simulated 122-day save (the zero-call world audit, 51 invites; 240 log pages, device keeps 150)
Device copy = **280.9 K chars raw (561.8 KB in localStorage unpacked), 77.1 KB packed**.

| Key | Raw K chars | % | Packed KB |
|---|---|---|---|
| log (last 150 pages) | 176.3 | 62.9 | 44.8 |
| phone | 40.5 | 14.5 | 11.7 |
| mem | 27.7 | 9.9 | 6.4 |
| **chats (legacy)** | **17.8** | 6.3 | 4.9 |
| **msgs (legacy)** | **11.8** | 4.2 | 3.9 |
| planLog | 1.5 | 0.5 | 0.7 |
| rel | 1.4 | 0.5 | 0.8 |
| everything else (26 keys) | < 0.6 each | | |

Log pages are 89% prose (156.5 K of 176.3 K): the story itself, not overhead.
Caveat: the audit's text is synthetic and packs better than real prose (real ≈ 0.23 of raw per r3.0.2's day-204 measurement), so packed figures are optimistic; raw figures are exact.

### 6.2 Volume 1 keepsake (r3.0.2)
`IO.keepV1` packs the same state (meta reduced) + last 150 pages, no undo points, so its make-up is the device copy above. No real ending save exists in the repo (the test save is synthetic, 9 KB). B11 removes the same 29.6 K raw chars from it before packing.

### 6.3 Undo points, backups, cloud
- Undo points: up to 12 (`UNDO_KEEP`), newest whole, older as differences. With legacy stores the per-turn difference is 195 chars, without 134 (−31%).
- **Backups** carry every undo point whole (`inflateUndo`): 12 × the state = **1,252 K chars per slot at 122 days, 896 K without the legacy stores (−356 K)**.
- Cloud: state part + 20-page chunks; the legacy stores are in the state part every save.
- Stale label: `qa/audit-60.js` prints "60-day device save" for its 122-day run.

---

## 7. Repo, docs, art

### 7.1 Repo (209 tracked files; pack 7.95 MiB)
| Item | Size | Verdict |
|---|---|---|
| `docs/history/kits/` (4 files; `src-r2.8.1-to-r2.10.1.patch.txt` 766,589 B, three kits 116,728 B) | 883,317 B, 5,194 lines | superseded by `src/` and git history (+ branch `archive/r2.8.1`) → delete (Tier A) |
| `qa/t-r2111.js`, `qa/t-r2112.js`, `qa/ui-retry.js` | 14,511 B, 94 lines | not in `npm test`; run against the current fixture they **fail** 3/27 and 4/36 (rules changed since by owner decision). Port the still-valid real-text cases into t-r2131 or delete (Tier B) |
| `hi/` | `.gitkeep` only | delete (Tier A) |
| remote branches | **8 besides main** (DEV-NOTES knows 2): `archive/r2.8.1`, `rebaseline/r2.11.2`, `claude/r2.4.1b-review-fixes`, `feat/heat-index-association-milestone-a`, `fix/heat-index-core-repairs`, `fix/heat-index-targeted-reliability`, `refactor/heat-index-unified-turn-pipeline`, `release/r2.6.5` | keep `archive/r2.8.1`; owner may delete the other 7 (old Codex/Claude branches) |
| `releases/` | 2 pages (live + rollback), as the release rule asks | keep |
| `voice/`, `art-maps/`, `art-src/` | 2.2 MB / 4.4 MB / 440 KB | sources of live files and used by `prepare-art`; keep |
| stale doc lines | `docs/README.md` says DEV-NOTES "v99 for r3.0.1" and CANON-INDEX "v9" (they are v101, v10); `AGENTS.md` calls REVIEW-RESPONSE-r2.11.2 "the current plan" five releases later | fix (Tier A) |

### 7.2 Project docs (knowledge 165,682 of 2,000,000 = 8.3%)
Superseded, kept only as history: `QA-r2.8.1.md` (measured 8.4 K chars), `QA-r2.10.1.md`, `RCA-r2.10.1-day3.md`, `RCA-r2.11.0-lab204.md`, `REDESIGN-FACTS-FIRST.md` (marked done in DEV-NOTES). Sizes of the other four not measured (reading each costs tokens). Recommendation: delete from the project (they are in the chat history and the facts live on in DEV-NOTES/CANON-INDEX) — owner call, since project docs are your space. The art prompt/asset-key docs are working references for ChatGPT art: keep.

### 7.3 Art
- Live artifact: 510 files (509 art + index.html); manifest 504 art files = 72.9 MB; 248 sheets, 90 over 2,048 px (all grandfathered). Asset store: 43 sheets ≈ 127 files with their pv/md tiers, of 5,000 (4,873 left by file count).
- **Unused live files: none found.** Every root file is named by the art index (`GAME.uiArt`, sprites, places, voices); the world audit's reverse check (every reference resolves) is green; `npm run art` matches.
- **Migrating the 509 root files into the asset store: not worth it.** Reward: free slots under the 512 cap, which nothing needs (new art already goes to the store; 4,873 store slots left). Cost/risk: re-uploading ~73 MB, re-pointing every art reference, and the one live link players' saves depend on. It does not change index.html size or tokens. **Leave untouched.**

---

## 8. Every finding by tier

### Tier A — 100% lossless, zero quality risk
| ID | Finding | Saving | Proof needed |
|---|---|---|---|
| A1 | Yash not listed as "Others here" (`03-gate.js:54`) — also a quality fix | 264 chars every story turn with women | new test; t-r310 group checks |
| A2 | strip hub-only text from story scene contracts (reuse `labContract`'s filter) | 160 chars every story scene turn | measure; parse tests |
| A3 | no reaction-preview rule on intimate story turns | 262 chars every charged story turn | measure |
| A4 | VOICE: drop the copy of "he blurts, never composes" | 27 chars, scene/hub/Lab | measure |
| A5 | interlude: drop "@CLOCK," (never applied there) | 8 chars | measure |
| A6 | comment stripper in `build.mjs` (dist only) | **−121,658 B index.html** | done in this audit: all suites + ui-smoke pass |
| A7 | dead CSS: 9 classes, 28 rules | −2,530 B | ui-smoke + ui-audit screenshots |
| A8 | overridden CSS declarations | −3,751 B | same |
| A9 | `validateGame` out of the page into `qa/` | −6,476 B (stripped), 27 lines | t-r300/t-r301 import it from qa |
| A10 | `G.chat.members` (unused) | 30 chars | — |
| A11 | delete `docs/history/kits/` (4 files), `hi/`, and `tools/split-page.js` with A6 | 883 KB repo, 6 files, 5,216 lines | — |
| A12 | stale lines: docs/README versions, AGENTS "current plan", BUILD-IDENTITY split-page line, audit "60-day" label | — | — |

### Tier B — low-risk tightening (tests + a quick trail check)
| ID | Finding | Saving |
|---|---|---|
| B1 | @TIME explained once (NOW keeps the ranges) | 33 chars/scene |
| B2 | family ids listed once | 64 |
| B3 | ROLE no longer restates the safety-core consent line (safety core untouched) | 127 every prompt — low value; skip unless Gemini disagrees |
| B4 | gate packet shared phrase once (each woman's act list unchanged) | 95 (3 women) / 158 (4) |
| B5 | phone: one-line Yash facts instead of a 600-char bio cut mid-word | 538 every text call |
| B6 | narration rule once (VOICE keeps it) | 32 |
| B7 | option tags listed once | 72 |
| B8 | Reader: skip "Proposed participants" when equal to "Taking part" | 44 per Reader call |
| B9 | delete dead `@REFUSED` / `@WILL yes\|diff` / hub `@PLACE` apply paths (keep the drops and `@WILL notnow\|no`; line 272 also calls `homeLearn`, so split it with care) | up to 1,801 chars of engine code (lines 270–272, 321, 381) |
| B10 | free local repair for `IN-01 card` and "every option broke a rule" (no paid retry) | one writer call each time they fire (frequency unmeasured) |
| B11 | legacy phone stores written empty (+ `lh` over them); `normalizePhone` kept | −29.6 K chars per save/keepsake/cloud state; −356 K per backup slot; −31% per undo diff; ~1.8 ms per save |
| B12 | port or delete t-r2111 / t-r2112 / ui-retry | 3 files, 94 lines |
| B13 | merge 21 identical CSS bodies | −1,117 B |
| B14 | `G.invite.stay` vs `planSpan` 150: one number in data (**owner picks 120 or 150**) | consistency |

### Tier C — quality-sensitive (hold for a playtest A/B, or your decision)
| ID | Finding | Saving | My view |
|---|---|---|---|
| C1 | drop Look lines on charged turns | 376 (heat), 170 (groups), 408/869 (Lab) | A/B: Looks feed body detail in heat |
| C2 | drop month weather + place codes on charged story turns | 322–360 | A/B |
| C3 | drop PEOPLE + FACTS on charged story turns | 735 | PEOPLE anchors canon ages; keep unless the A/B is clean |
| C5 | drop phone/@PLAN/@GROW/@SHOW/@MSG/@SENT/@CHRONICLE docs on charged story turns | 802 | A/B; a text can still land mid-scene |
| C4 | phone at heat cap 0/1 on the short safety core | 1,914 per text | **not recommended**: "the safety core is never trimmed" |
| C6 | page-written invite reply (no call) | one quick call per invite | your call (you asked for her own words) |
| C7 | phone inbox `from`/`text` duplicate | −9,140 chars per 122-day save | do it one release later, when r3.1.x is the rollback |
| C8 | Reader template wording | — | **not recommended** (tuned on your trails; safety) |
| C9 | migrate 509 root art files to the asset store | none to tokens/HTML | **skip** |
| C10 | full whitespace minify | −113.5 KB more raw, −14.5 KB wire | **skip** (harness + reviewability) |

---

## 9. Total projected savings

| | Tier A | Tier B | Tier C (gated) |
|---|---|---|---|
| **Tokens per turn** (chars ÷ 4) | story_solo 113 · duo 113 · **heat 178 · group3 178 · group4 178** · lab_solo 7 · lab_group 7 · phone 0 · hub 7 · interlude 2 · Reader 0 | solo 82 · duo 90 · heat 82 · group3 106 · group4 122 · lab_solo 57 · lab_group 57 · **phone 166** · hub 82 · interlude 32 · Reader 11 | heat 559 · group3/4 517 · lab_solo 102 · lab_group 217 · phone 479 (C4, not recommended) |
| Per charged solo turn incl. Reader (26,215 chars = 6,554 tokens) | 178 (2.7%) | +93 (A+B 271 = 4.1%) | +559 (A+B+C 830 = 12.7%) |
| **index.html** | **−134,415 B (−131.3 KB, −10.9%)**: strip 121,658 + dead CSS 2,530 + overridden CSS 3,751 + validateGame 6,476 (measured so they do not overlap) | −1,117 B (CSS merge); whitespace minify −114,992 B more if ever wanted | 0 |
| **Save** (122 days) | 0 | device −29.6 K chars raw (−59.2 KB unpacked localStorage, −6.7 KB packed); same off cloud state and keepsake; **backup −356 K chars/slot**; undo diff −31% | −9.1 K chars (C7) |
| **Lines of code removed** | 27 (validateGame, moved) + 28 CSS rules + 22 (split-page) ≈ 77 lines; 146 CSS declarations in place; +≈6 lines of fixes | ≈4 engine lines (B9, 1,801 chars) + 94 test lines; B11 changes 2 lines | — |
| **Files removed** | 6 (4 history kits, `hi/.gitkeep`, `tools/split-page.js`); 883 KB of repo | 3 test files | 0 |

---

## 10. My honest assessment: what to do now vs skip

**Do now, in one lean release (r3.1.1), before Volume 2:**
1. **A1** first — it is a real prompt bug, not just bloat. Then A2–A5 (small, mechanical, already done for the Lab).
2. **A6 comment stripper** — the biggest free win (−119 KB, −10% of the page the iPhone parses), already proven against every suite.
3. **B11 empty legacy phone stores** — proven loss-free for r3.0.2 rollback; trims every save, backup and undo point.
4. A7–A9, A10–A12 and the repo/doc clean-up — cheap and lossless.
5. **B5** (also fixes the bio cut mid-word), B1, B2, B4, B6, B7, B8 — wording only, no rule lost; one `npm run measure` and one look at a trail.
6. B9, B10 with one test each.

Together that takes `story_group4` from 387 to **1,586 chars of headroom**, `story_heat` to 2,010, phone to 979, the page to ~1.10 MB, and saves ~30 K chars per save — without touching a safety line, a gate check, a Reader question or the heat writing.

**Hold for your playtest A/B:** C1, C2, C3, C5 (another ~2,000 chars on charged turns; they remove context the writer may use for heat and continuity).

**Skip:** B3 (127 chars, touches consent framing for almost nothing), C4 (conflicts with your safety-core rule), C8, C9 (art migration: risk with no token or size reward), C10 (whitespace minify).

**Bigger than any text cut:** calls. In the only real trail, 43% of scene calls were not kept, all for safety reasons, and every charged turn pays a Reader call. The next trail will tell us whether r2.13.1's exact word lists cut the false SC-10 stops; if they still fire, that is where the plan's budget goes, and the fix is better word lists, not looser rules.

**Not verified here:** real model behaviour after any wording change (needs your iPhone trail); real packed save sizes (synthetic text); B10's frequency; the montage prompt size; visual effect of the CSS removals on a real iPhone (only the headless smoke test ran).

---

## 11. Outcome: r3.1.1 "Lean" (2026-12-02)

Owner approved Tier A (A1–A12) and Tier B except B3 and B13; Tier C: C1, C2, C3, C5 held for the iPhone playtest A/B; C7 one release later (when r3.1.1 is the rollback); C6 kept (her own invite reply); C4, C8, C9, C10 skipped for good. Built, tested (`qa/tests-r3.1.1.txt`) and published to the live link (sha `0cd32699…5bb5`, read back).

**Measured results (vs r3.1.0):**

| | r3.1.0 | r3.1.1 | Change |
|---|---|---|---|
| story_solo | 16,896 | 16,238 | −658 |
| story_heat | 21,531 | 20,625 | −906 (headroom 1,875) |
| story_group3 | 24,393 | 23,394 | −999 |
| story_group4 | 26,113 | 25,051 | −1,062 (headroom 387 → 1,449) |
| lab_solo / lab_group | 20,048 / 25,404 | 19,781 / 25,137 | −267 each (the Lab also got @CLOCK and the hub line, which its old filter missed) |
| phone_reply / phone invite | 6,686 / — | 6,195 / 6,546 | −491 |
| hub | 16,145 | 15,694 | −451 |
| Reader (2,400-char turn) | 4,684 | 4,640 | −44 |
| `index.html` | 1,238,854 B | 1,101,583 B | −137,271 B (−134.1 KB, −11.1%) |
| 122-day device save | 281 K chars, 77 KB packed | 251 K chars, 70 KB packed | −30 K chars |

**Where the build differs from the audit (corrections, said plainly):**
- **B9 `@REFUSED` and `@WILL yes|diff` were NOT deleted.** The audit called them dead paths. They are the only code for two owner decisions: a bold option she declines stays greyed out for the scene (`@REFUSED` → `sc.refused` → the menu's `off` list), and after a stop she may come back to it herself in a later turn (`@WILL yes`). They never fire today because no prompt documents either tag (the instruction was lost in an earlier compaction), so the owner's two features are currently inactive. **Owner decision needed:** document both tags again (about 150 chars on intimate turns; a model behaviour change, best tried in the playtest), or retire the features. Only the hub `@PLACE` apply path was removed; the drops stay.
- **B9 `placeSteps` kept:** the page uses it to switch the background mid-turn (`src/ui/03-turn.js`), so only the stage's `@PLACE` marks and its dead arrival block went.
- **A9:** `lifeCheck` (only used by `validateGame`) moved to `qa/validate-game.js` with it; `qa/extract.mjs` puts both back inside the tests' engine.
- **B14:** the value lives in `G.cal.planStay = 150`, not `G.invite`: `planSpan` holds every timed plan (an invite, a meet-up agreed by text), so the calendar owns it; `G.invite.stay` is gone.
- **B10:** a repeated card is repaired for free; a card that breaks "soft after hard" or a first meeting's cards still sends the draft back (those are canon IN-01 rules, not repetition). The all-dropped menu becomes an open menu with the page's own options; it never offers Linger past a stop or after violence.
- **A6:** the stripper is dependency-free in `build.mjs`; `tools/strip-verify.mjs` (acorn) proves 260,570 tokens identical.
- **A7/A8:** 28 rules and 141 overridden declarations (the audit's 146 counted 5 inside the removed rules); computed styles of 7,074 elements across 28 screens identical before and after.
- **B12:** the retired tests' trail is gone, so their cases were rewritten without it (t-r2131 P1–P10); `ui-retry.js`'s flow now runs inside `ui-smoke.js` with a stubbed writer.
