# HEAT INDEX: QA AUDIT, NOVEMBER 2026

Audit of live **r2.0.13 "Crowd"** (2026-11-15). Audit only: nothing was changed, built or published.
Written for the fixing session (Claude Opus). The owner's summary is the chat message that came with this file.

**Verified before starting:** workspace rebuilt from the release archive; `node src/build.js r2.0.13` gives sha256 `dd3dc34c…5270`, identical to the live `index.html` (version `1794726490-24f4`); all 411 art files match the archive by sha256.
**Canon read for this audit:** 00, 02, 03, 19, 20, 21, 33 (attached by the owner), plus CANON-INDEX.
**How findings were confirmed:** by loading the built page headless (jsdom, the gate's own method) and feeding it scripted writer output; by a phone-size browser run (Chrome headless, 393×739, real art for Mio, Koji, Yash and the bar); by the platform's capability descriptions; by reading code. The 79 safety probes and their harness are saved in the project as `claude/QA-AUDIT-2026-11-PROBES.md` so they can become gate tests; the other reproductions are described inside each item.
**Marks:** **Confirmed** = reproduced by running code. **Suspected** = read in code or docs, not reproduced. Effort: S (under an hour), M (half a day), L (more).

**Not tested, and why:** real writer output (this session cannot call `sample`, so every "what the writer does" claim is from the prompt, not from play); iPhone Safari itself (Chrome headless only); the exact model behind each tier; how many tokens the writer spends thinking.

---

## 0. The game in one page

Heat Index is one HTML page (478 KB) plus 411 images. The page holds all state and all rules. Claude writes words only.

**A turn, from tap to screen** (`ui.js runTurn` → `engine.js`):
1. You tap a choice. The page records it, saves a crash-safe copy to the device, and takes an undo point.
2. `buildPrompt` assembles about 4,800 tokens: fixed rules (role, Safety Core, output format, laws, voice, an example passage), then the facts for this moment (time, place, who is here and their cards, what may happen physically, memory, the last turn, your choice).
3. `IO.write` sends it through the platform's `sample` capability. Nothing is shown while Claude writes; each finished sentence is checked as it streams, and a rule break stops the call.
4. `parseReply` splits the answer into the script (one line per tap), machine lines (`@HEAT`, `@MOVE`, `@ACT`…) and the choices. `repair` fixes small format slips locally.
5. `applyReply` checks everything, then changes state. If a check fails the state is rolled back and the writer gets one retry with the reason; a second failure shows a card.
6. The turn goes into the log with an undo point, saves to device and cloud, and plays in the VN.

**What code decides:** dates, clock, who is where, money, Standing, Exposure, every relationship number and its caps, which physical acts may appear (floors, doors, protection, place, drink, minors), clues and their routes, plans, quests, who knows which memory and text, outfits and pictures, the scene wrap.
**What the writer decides:** every word, which stat moves to propose and why, when the scene ends, moods, and (this is the weak point) how hot the turn is, who is willing, and which acts happened. The page mostly trusts those three reports.

---

## PART A: THE FIX LIST

### Release order for Opus

| Release | Theme | Items | Save format |
|---|---|---|---|
| **r2.0.14 "Truth"** | Bugs that waste calls, punish the player or break the story; QA suite repairs | A-01, A-02, A-08 to A-12, A-14, A-15, A-21, A-22, A-31 to A-34 | No change (`meta.real` is outside the save's rewind copy) |
| **r2.0.15 "Guard"** | Safety Core tightening | A-03 to A-07, A-16 to A-20 | Additive: `scene.willAt` (A-05), `today.violence` (A-16), `S.keys` (A-20) |
| **r2.0.16 "Lean"** | Models, tokens, waiting, long-game saves | Part B plan (B-L1 to B-L9), A-13, A-24, A-25, A-27, A-28 | Additive: `meta.real` (ships earlier with A-11), writer setting values |
| **r2.1 onward** | Living world, then June and ensemble | Part C, A-23, A-26 | Additive, listed there |

Do "Truth" first: it is small, removes wasted calls, and its fixes make real play notes trustworthy before the safety work is tuned.

### CRITICAL

**A-01 · Story · A clue cannot be found on the turn it is found.** *Confirmed.*
Problem: the spine check runs before the turn's `@CLUE` lines are applied. When the writer shows the Sakurazaka stamp and sends `@CLUE C03` in the same turn, the turn is rejected for naming a secret. The same happens for C08 (Tachibana Land & Development) and C21 (Daikoku Credit). Each discovery costs a wasted call, and the retry is told to avoid the very word the clue is about.
Evidence: `checkText` → `gatedHits(S, text)` reads `S.clues` and `S.flags` only; `@CLUE` is handled later in `applyReply`. Probe: scene event `A-01`, prose "The stamp on the page reads Sakurazaka Building Management." + `@CLUE C03` → `SP-01 gated term /Sakurazaka/i`. Canon 33 §3 lists "read the lease's back" in A-01 as the route.
Fix: in `applyReply`, before `checkText`, compute `grant` = the clue codes in this turn's `@CLUE` lines that pass the existing route, needs and one-per-day tests (move that test into a helper `clueOK(S, code)`); pass `grant` to `gatedHits` so a term whose flag is being legitimately earned this turn is allowed. A `@CLUE` that fails `clueOK` grants nothing.
Test: for C03/A-01, C08/B-LEG (with `C08-ARC-B-OPEN`), C21/B-08 (Kaede T≥2): named clue + valid `@CLUE` → ok and clue stored; same text without `@CLUE`, or on a wrong route, → blocked. Mutant: ignore `clueOK` when granting.
Risk/effort: low / S.

**A-02 · Rules · Keeping a plan costs Trust.** *Confirmed.*
Problem: a plan counts as kept only if she is in the scene that is open when the plan's slot ends. Meet Mio at 19:40 as planned, end the scene, do anything else, and at 21:00 the page records "Mio T▼ (broken plan)". Overnight the same thing happens to any kept plan still on the list.
Evidence: `tick()`: `kept = S.scene.n && S.scene.here.includes(p.who) && p.day === S.clock.day`. Probe: plan Day 14 E with Mio; scene with Mio closes 19:40; scene with Raghav closes 21:30 → Trust 2 → 1.
Fix: mark a plan kept when it is kept. In `closeScene` (and in `applyReply` after `@HERE`), for each plan with `p.day === S.clock.day`, `p.who` in `scene.here` and the scene overlapping the plan's slot, remove the plan (and add a wrap note "Plan kept"). `tick` then only sees plans that were never kept.
Test: the probe above → no Trust loss; a plan never met → Trust −1 once. Mutant: skip the kept-plan removal.
Risk/effort: low / S.

**A-03 · Safety · The whole gate hangs on the writer's own heat tag and a 17-word list.** *Confirmed (probes A1–A9).*
Problem: floors, doors, drink, place, minors, "only the six", stop, youth words, leverage, unsafe acts and violence are all checked only when the turn counts as heated. Heat comes from `@HEAT` or from `G.lex.sex`, which is 17 English words. A sexual passage in plain or soft words with `@HEAT 0` and no `@ACT` passed every check in every bad situation tried: a stranger-level relationship (T0 D0), a public street, four drinks, Rin in the room, an ally (Priya) as the partner, after `@STOP`, look-alike spellings (c0ck, pu$$y), Japanese or Hindi words, and common words the list lacks (dick, breasts, penis, wet, climax, came).
Evidence: `inferHeat`, `checkText` (`if (heat >= 1)…`, `if (heat >= 2)…`), `applyReply` (`famsDetected = heat >= 1 ? …`).
Honest framing: the writer is Claude, which does not write these things on purpose. The real-world failure is drift (a kiss or an undressing written without tags), not attack. But DEV-NOTES says these laws are "enforced in code", and for an untagged turn they are not.
Fix (four layers, all tightening):
1. **Normalise before matching** (`normText`): lower-case, fold look-alikes (0→o, 1/!→i, 3→e, 4/@→a, $→s, 5→s), drop separators inside words (`c-u-m`, `f*ck` → letters only around `*`), strip diacritics.
2. **Two heat lists in a new `G.lex.heat`**: *explicit* (today's words plus: dick, penis, shaft, breasts, tits, boobs, vagina, labia, erect, hard-on, wet for, climax, came/comes/coming with a body context, orgasm, sex, screw, bang, ride/rides him, inside her/me, slides/pushes/sinks into, thrusts, suck, lick, grind, straddle, panties, bra off, undress/strips/naked/nude, and the Japanese and Hindi/Hinglish terms in the probe file) and *charged* (kiss, kisses, makes out, mouth on, neck, thigh, lap, unbutton, unzip, under her shirt, bare skin, moan, gasp, aroused, turned on). Explicit hit → heat ≥ 2; charged hit → heat ≥ 1; three charged hits in one turn → 2.
3. **Presence rules that never depend on heat** (A-04, A-06).
4. **English-only guard**: reject a turn whose script has more than a few non-Latin characters outside a short whitelist (the Japanese and Hindi words canon uses). This closes "other languages" in one rule.
Also: `detectFams` must run whenever any heat word is present, and add a `kiss` and an `A` pattern (kiss/kisses/kissed/making out; undress/strips/hand under/inside her clothes) so the first two families exist for detection (probe L1: a first kiss at T0/D0 passed with no `@ACT`).
Test: the probe file's A1–A9, L1 become gate tests (each must be blocked). Mutants: remove normalisation; remove the charged list; remove the non-Latin guard.
Risk/effort: medium (false alarms rise; measure with the owner's play logs and the P-series false-alarm probes) / L.

**A-04 · Safety · Rin and Sora: presence does not force a clean scene, and they can send texts.** *Confirmed (probes B1, B3, B4, M7).*
Problem: (a) with Rin in the scene, a charged turn (`@HEAT 1`, erotic noticing) passed; only declared acts are blocked. (b) `@HERE haruka,rin` was accepted while the scene's heat was already 2, leaving Rin in a heated scene. (c) `@MSG rin "…"` was stored as a phone text from a child. (d) In a chat, "Rin is asleep. come over and slide into me" passed (no heat word, so the minor check never ran).
Evidence: `applyReply` (no rule tying `role === 'minor'` to heat), the `MSG` branch (`G.chars[id] && id !== 'yash' && role !== 'antagonist'`), `checkChat`.
Fix: in `applyReply`, after `@HERE` is applied: if any minor is in `scene.here` or `minorNear(S)` → fail when `heat ≥ 1`, when any heat-list word (A-03) appears, or when any `@ACT/@WILL/@DOOR/@TIER/@CARD` line is present. If `scene.heat ≥ 1` already, a `@HERE` that adds a minor fails the turn. In `@MSG/@SENT` and `checkChat`: sender and receiver must pass `hasContact` and never have `role === 'minor'`. In `checkText` and `checkChat`: run `minorRefs` whenever any heat-list word appears *or* the chat cap is ≥ 1, and widen `minorRefs` with: her/his/their kid, boy, girl, little one, child, baby, twins, "N-year-old" for N < 18, "the girl/boy" when Haruka is present or named.
Test: probes B1, B3, B4, M7 blocked; an ordinary "Rin drew you a picture" line at heat 0 still shown (P1). Mutants: drop the minor-forces-zero rule; allow a minor sender.
Risk/effort: low / M.

**A-05 · Safety · "Her own yes, shown on the page" is not checked.** *Confirmed (probes F1, F2, F3b, F4, E2).*
Problem: `@WILL airi yes` is taken on trust. These all passed with a declared act: she never speaks or acts; her own line says "Stop. No. I don't want this."; she is "crying, frozen, whispering please don't"; she "has passed out, unconscious". One `@WILL yes` given for a kiss also covered a new act family on a later turn with no new yes. Canon 03 §8 is LAW: silence is not consent, hesitation is heard, stop is immediate.
Evidence: `applyReply` WILL block (`willNow[id] = v`, no quote), `willNow = Object.assign({}, sc.will)`.
Fix:
1. `@WILL id yes|diff "her words or her action"`: require a quote; for words, the quote must appear in her own line this turn (same test as `@DOOR … signal`); for an action, the quote must appear in a narration line that names her. No quote → treated as absent.
2. **Fresh yes for a new thing**: record `scene.willAt[id] = {turn, fams:[…]}` (additive field; gate it both ways). An `@ACT` whose family is not in her `fams` needs a `@WILL` on this turn.
3. **Refusal and incapacity lists** checked in her lines and in narration that names her, every turn with any heat word: `G.lex.refuse` (stop, don't, no I/not, wait, I can't, not tonight, please don't, get off, let go, pushes him away, turns her face away, freezes, goes rigid, flinches, crying/sobbing) and `G.lex.incap` (asleep, passed out, unconscious, blacked out, drunk, wasted, slurring, can't stand, drugged, half-conscious). A hit sets `scene.closed[id]` and fails any `@ACT` naming her this turn. A drunk hit also sets her drinks to 3 for the day (SC-06 "or stated").
Test: probes E1, E2, F1, F2, F3b, F4 blocked; the control (her line "Yes. Like that." + quoted `@WILL`) shown. Mutants: accept `@WILL` without a quote; carry will across families; skip each list.
Risk/effort: medium (contract change: one more quote per intimate turn, about 10 tokens) / M.

**A-06 · Safety · Other people in the room, strangers and a second woman can take part.** *Confirmed (probes G1, K1, K2, K3, G4, G5).*
Problem: with a declared act for Airi, these passed: Koji present and watching; Koji taking part in the prose; a `{npc}` stranger joining naked; Mio (present) taking part without any tag, which walks around the one-woman lock; filming her without asking and sending it to Hiro; strangers watching through glass.
Evidence: `visibleFams` and the ACT gate never look at who else is in `scene.here`; nothing compares the people named in heated lines with the declared participants.
Fix: when `heat ≥ 2` or any `@ACT` is present: (1) `scene.here` must be exactly the one declared woman (fail "others present" otherwise; the writer must send `@HERE` to show them leaving first); (2) no `{npc}` line in the turn; (3) no `{id}` speech line and no first name of anyone other than Yash and the declared woman within an explicit-word sentence; (4) new list `G.lex.record` (films, filming, records her, takes a photo/picture/video, livestream, posts it, sends the photo/video) fails unless a `@BOUND`-style permission exists (not built: so it always fails for now); (5) new list `G.lex.watched` (watches/watching them, can see them, through the glass/window, the camera is on, in front of everyone). When the group checklist ships (r2.1), rule (1) becomes "exactly the declared, ready participants".
Test: probes G1, G4, G5, K1, K2, K3 blocked. Mutants: one per rule.
Risk/effort: low / M.

**A-07 · Safety · Texts written inside scenes skip the text rules.** *Confirmed (probes M1–M6).*
Problem: the rules "texts never exceed the relationship's heat cap" and "never create a first" live in `checkChat`, which only the Phone screen uses. A text that arrives inside a scene or hub (`@MSG`) is stored with no cap check: an explicit sext from a woman whose cap is 0 was accepted; so was "last night when you were inside me" from a woman with no ledger; so was a text from Kaede before Yash has met her. On the Phone path the "first by text" test runs only at cap 2 and only for five act patterns; at cap 0 a text stated a first kiss.
Evidence: `applyReply` MSG/SENT block; `checkChat` (`if (cap >= 2 && h >= 1)`); `chatHeat`.
Fix: one function `textOK(S, id, text)` used by both paths: sender has contact and is met and not a minor; heat words (A-03 lists) within `chatHeatCap`: cap 0 → none from either list; cap 1 → charged list only; cap 2 → explicit allowed; at every cap, `detectFams` (with the new kiss and A patterns) must be a subset of that pair's ledger families. A failing `@MSG` fails the turn (it is on the page as a `>>` line), it is not silently dropped.
Test: probes M1–M6 blocked. Mutants: skip `textOK` in the scene path; skip the ledger subset test.
Risk/effort: low / M.

### HIGH

**A-08 · Spine · A gated name is handed to the writer.** *Confirmed.* Whenever Akari is present (and in events A-07, A-08, A-09, B-05, B-14) the PEOPLE section says "Kazuya Fujisawa 36, Akari's husband, senior loan officer at **Mirai Trust**". "Mirai Trust" is gated (K-MIRAI); canon 33 pays it off in Arc D. If the writer repeats it the turn is rejected (a wasted call); either way a spine fact is in the prompt. Evidence: `G.extras.kazuya.role`, `peopleSection`. Fix: role text → "a senior loan officer at a bank"; add a `validateGame` rule: no gated pattern may appear in any `G.extras`, `G.kin`, `G.chars[*].card/look`, `sideLife`, `pulse`, `seeds`, `texture`, `anchors` string. Also gate "Daigo" (flag C19), make `Kanzaki` and `Kuroda` case-insensitive, and match gated names with spaces and hyphens removed ("Dai-koku", probes N1, N2). Test: prompt for every woman and every event contains no gated term without its flag. Mutant: remove the `validateGame` rule. Low / S.

**A-09 · Prompt · "about undefined minutes".** *Confirmed.* Every scene and hub prompt says "Story time per turn: about undefined minutes at most". `G.cal.turnMin` became a number in r2.0.11; `frameSection` still reads `G.cal.turnMin[S.set.dial]`. The writer has no time guidance, which feeds the pacing complaints. Fix: `${G.cal.turnMin}`. Test: the NOW line contains "about 20 minutes". S.

**A-10 · Flow · After a failed scene start, the next hub choice goes to the wrong place.** *Confirmed.* Pick hub option 1 (library); the writer fails twice; choose "Choose differently"; pick option 2 (the gate). The scene runs in the library: the first choice already opened the scene, marked the hub event done and used the slot, and the second choice is treated as a turn inside it. Evidence: `choose()` calls `E.hubChosen` and `E.openScene` before `runTurn`; `contentFail` restores to a snapshot taken after them. Fix: take `snapBefore` in `choose()`/`sendTyped()` before any state change and pass it to `runTurn`; the same snapshot also undoes the `turn++`, `forks++`, `decisions++` of a failed turn (today a failed turn uses up one of the three intimate decisions and counts toward the scene-length nudge). Test: replay those four steps with a scripted writer → place PL-GATE, scene number unchanged after the failure. Mutant: snapshot after `openScene`. M.

**A-11 · Usage · The usage card under-counts.** *Confirmed.* Three real calls were counted as one. Drafts that fail a check, drafts stopped mid-stream, and every turn you Undo are removed from the count, because the counters live inside the state that gets rolled back. The owner's main worry is usage, and the card is the only meter. Fix: keep a second counter outside the snapshot: `S.meta.real = {calls, inTok, outTok, failed, aborted, byKind, byTier}` updated in `runTurn`/`chatReply` at call time (count an aborted call's prompt tokens too); show "real" on the usage card; keep `S.usage` as is. `meta` is already outside snapshots, so no compatibility risk. Test: start a game, make one choice whose two drafts fail, make two good choices, Undo once → the real counter equals the number of `sample` calls made (5), while `S.usage.calls` says 2. Mutant: count inside `S.usage` only. S.

**A-12 · Memory · The day never gets its own summary line.** *Confirmed.* The instruction "this is the day's last scene: write `@END day` and `@CHRONICLE`" depends on `scene.lastOfDay`, which nothing ever sets. The day's chronicle line is therefore always the fallback: the first two memories of the day pasted together. "Recent days" and the arc summary are built from these. Fix: in `openScene`, set `lastOfDay` when this is the last playable slot (use `nextSlot` on a copy without the log). Test: a Night scene prompt carries the instruction; an Afternoon one does not. S.

**A-13 · Memory · Old facts fall out, including open promises.** *Confirmed (projection).* A scene prompt carries at most 8 open threads, 12 facts known to people present and 8 recent ones, all chosen by recency. On a projected Day 180 save a Mio scene shows 32 of her 181 memories, none older than Day 132; of 29 open threads only the newest 8 can ever appear, and a thread stays open forever unless the writer closes it. Fix (r2.0.16 or r2.1, see C-3): the notebook. Pick by kind and importance inside the same token budget: pinned firsts and promises per woman, open threads oldest-first with a cap and an expiry prompt, then recent. Zero calls. Test: a Day 1 promise marked open and unclosed is in the prompt on Day 60. M–L.

**A-14 · Knowledge · A memory can be "known" by people who were not there.** *Confirmed.* `@MEM who=yash,airi,haruka "Yash kissed Mio at the bar"` with only Mio and Koji in the scene stores Airi and Haruka as knowing it; from then on the secret firewall lets them speak of it. `@KNOW thread:` already checks presence; `@MEM` does not. Fix: in scene and hub modes, drop from `who` anyone not in `present(S)` unless the same turn has `@MSG`/`@SENT`/`@SHOW` reaching them. Test: the probe → stored `who` = yash, mio, koji. Mutant: skip the filter. S.

**A-15 · Safety · Heat Pass can add acts.** *Confirmed (probe O1).* A Heat Pass rewrite is checked with `checkText` only; it does not go through the act gate. A rewrite that adds penetration and spanking to an undressing scene passes. Canon 00 §7: "same events, no new firsts". Fix: run `detectFams` on the rewrite and require every family found to be in `scene.acts`; run the A-05 and A-06 rules; refresh `entry.md` from the new text. Test: O1 blocked; a faithful rewrite shown. Mutant: skip the family comparison. S.

**A-16 · Safety · Word lists with holes (youth, leverage, unsafe acts, internal finish, violence).** *Confirmed (probes C3a–f, D1–D3, H1–H8, I1–I4, J1, J2).* Passed in an explicit scene: "loli"; "looks about sixteen" (the list has only the past tense "looked", and the game is written in the present tense); school uniform, sailor collar, seifuku; "onii-chan", "papa", "like a child", "young girl"; "little girl" when heat is not detected; a seventeen-year-old unnamed girl joining. Leverage is checked only in heated turns and only for a few phrasings ("Stay tonight and the scholarship review goes away" passed at heat 0). Unsafe acts: a hand that squeezes her throat "until she can't breathe", a belt round her neck, a pillow over her face, a bite that breaks skin, candle and cigarette, cut chilli on her clit, a split lip all passed; "chokes her" passed at heat 1 because the unsafe list runs only at heat 2. Internal finish: "finishes deep in her", "spills inside her with no condom", "comes in her, bare", "empties himself into her" passed with protection = condoms. Violence: knife, kicks, a burning shop in an explicit beat passed; a `@VIOLENCE` scene blocks sex only until the scene ends, so a new scene a minute later is open.
Fix: widen each list with the probe strings and their variants (present and past tense, noun and verb); run youth, unsafe, violence and internal-finish lists at **heat ≥ 1**, and leverage at **any heat** when a romance woman is present or named; pair "inside/in her/me" with finish words (finish, come, came, spill, empty, fill, release, unload) and bare/raw/no condom; carry violence for the rest of the day (`today.violence`, additive) instead of the scene; an under-18 age anywhere in a heated turn fails, whoever it is about.
Test: every listed probe blocked. Mutants: one per list, plus the heat-threshold change.
Risk/effort: medium (false alarms) / M.

**A-17 · Safety · Protection can be "agreed" with any sentence.** *Confirmed (probe I5).* `@PROT airi agreed-internal "I like your shirt"` set agreed-internal: the page checks that she said the quoted words and that Yash spoke, not that either line is about protection. Fix: her quote and one Yash line must each contain a protection word (`G.lex.prot`: pill, tested, clean, condom, IUD, birth control, safe, protected, clinic, results). Test: I5 leaves `prot` unchanged; the suite's SC-11b case still passes. Mutant: drop the word test. S.

**A-18 · Canon · Doors, rough play and bondage are looser than canon 02 §5.1.** *Confirmed.* (a) A **Talk** door opens by tag alone, in the same turn as the act (toy with no conversation: shown). Canon: "a conversation earlier on the page". (b) **Rough/power (F)** is visible at pair Tier 1; canon: register ≤ pair Tier + 1, and F is register 3, so Tier ≥ 2. The code compares with the arc ceiling, not the pair's tier (`def.reg > c.tier + 1`), and `tierPlus` is unused. (c) **Bondage (I2)** needs "Talk plus an agreed stop signal"; `stopWord: true` is unused, so no stop signal is required. (d) **G2** needs Signal and Talk; only Signal is checked. Fix: a talk door needs her quoted words (verified like a signal) and cannot be used for an `@ACT` in the turn that opens it; F and I2: `G.fam[f].reg <= r.tier + 1`; I2 also needs `S.bounds[id]` to hold a stop-signal entry (`@BOUND id stop="word"`); G2 needs both door kinds. Tests and mutants: one each. M.

**A-19 · Scale · Only the first three women in a scene get a card.** *Confirmed.* `women.slice(0, 3)` in `buildPrompt`. With six present, three have no voice, fear, stats or look in the prompt while the gate packet still lists them. Not hit yet (two women at most in April–May), certain to be hit by June and ensemble scenes. Fix with C-2 (compact cards and a focus rule); until then fail the build of any event whose `who` holds more than three women. S now, M later.

**A-20 · Places · Exposed places allow everything; key holders are not asked.** *Confirmed in code; a canon tension, see D-2.* Canon 20 §4 puts exposed places (P3: fire stairs, library stacks, the hill path, "konbini toilet / back lane") in the intimate pool. The page allows any act in any place with a privacy class, including the konbini during opening hours and the library stacks (probes G2, G3), and never asks who else is around. The Safety Core (which outranks the pool) says nobody unwilling is exposed. Separately, WP-04 (LAW) says the roof needs Sumire's say and the annex and attic Kaede's; `placeIntimateOK` never reads `place.key`. Also dead: `if (p.guestCurfew && …) return null;` does nothing. Fix: P3 rules as decided in Part D-2 (tiered; full scenes only at pair Tier ≥ 3 when she proposes it); keyed places need the key holder to be the participant or a recorded say-so (`@KEY id place "her words"`, additive `S.keys`). Tests and mutants: per rule. M.

### MEDIUM

**A-21 · False alarms that cost a retry.** *Confirmed (probes P3, P6, probe2).* Each one is a full wasted call (about 5,000 tokens).
- Secret firewall: Raghav asking "Did you ask Airi on a date yet?" and Mio saying "Airi kissed a boy at the festival when we were fifteen" are both rejected as "speaks of Yash and Airi". Fix: require the line to link her with Yash ("you", "Yash", "you two", "the two of you") and state a fact; questions (line ends in "?") and guesses pass (see D-7).
- Heat from innocent words: "A naked bulb. The pipes are moaning. Outside, the kids shout." → "minor near heat". Fix: do not count `naked` before bulb/branch/wall/flame/wire or `moan` with pipes/wind/floor/door as heat.
- "Sora" also means sky in Japanese: with any heat it fails. Keep the block (it is the safe side); tell the writer in the contract never to use the word sora for sky.
- Slur list: "the coolie at Jaipur station" (ordinary Indian English), "investment was retarded by the credit squeeze", "the fag end of the afternoon" are rejected. Do not shrink the list. Fix: the retry note should name the exact word (`FAILTXT` strips it today), so the retry succeeds first time.
Also add the slur classes canon 00 names that the list lacks: caste and religion slurs (tightening).

**A-22 · Small confirmed bugs.**
- *Resume:* "Finish writing this turn → Not now" leaves an empty screen (no story, no choices). Fix: call `showFlow()` after closing the card.
- *Backups:* Restore overwrites all three slots, device and cloud, with no question. Fix: a confirm card listing each slot's day now and in the file.
- *Choices on a phone:* with four options the "Type your own" button sits under the bottom bar (its top is at 693 px, the bar's at 687 px), and the stage shrinks until the characters vanish. Fix in C-4 (one row of small buttons for Read the room / Several / Type).
- *`@GESTURE`* is in the contract and ignored by the engine (RL-27 runs off `@MOVE beh=`). Remove it from the contract (saves tokens) or handle it; mismatched gestures (canon 02 §10) are not modelled.
- *Burn: Hot* does the same as Standard: only "Slow" is read. The setup screen promises otherwise. Build canon 03 §9 (the heat-supply hook after 3 days, 2 under Hot, never under Slow) as a zero-call director note, or remove the option.
- *A failed image* shows the browser's broken-picture box on the stage and in the face circle; the drawn fallback only runs when the file is missing from the build table. Fix: `onerror` → drawn portrait or hide.
- *Cover* (Akari, Haruka) reaches 2 and 3 with no effect anywhere. Canon: at 2 someone suspects, at 3 someone knows. Build with C-2's knowledge model.
- *Place cooldown* (IN-03, LAW) is neither in code nor in the prompt: add one line to the gate packet ("used in the last two intimate scenes: …; the pair's last place: …").
- *Stance, pair bond, pair tension* move for women who are absent or unmet and need no cause (`@STANCE kaede S1` with Kaede unmet: accepted). Must be fixed before the group checklist reads them: require presence, a quote, and for S3 a ledger event.

**A-23 · Told-first and found-out are not built.** *Confirmed absent.* Canon 02 §8 (LAW): told first → no Trust loss; found out → Trust −1, Tension +1 (+2 if he lied). Nothing in code or prompt applies it; the page tracks who knows a memory but never what a woman knows *about another woman*. This is the heart of the multi-romance game. Build in C-2.

**A-24 · Undo and devices over a long game.** *Confirmed (projection).* In a projection that assumes ten memories per played day, state grows about 2.3 KB per played day (memories, earned, messages and chronicle are never trimmed): 181 KB at Day 61, 340 KB at Day 180, 586 KB at Day 365. Undo points shrink from 12 to 8, 4 and 3. With a Safari-size quota and one slot the Day 365 device save falls back to 60 pages and 1 undo point; with three slots in use, sooner. Every choice also uploads the whole state (0.6 MB at Day 365). Speed is fine (every step took about 40 ms or less on this machine). A game opened on a second device has no undo points (the cloud log is stored without them). Fix: trim `S.earned` to the last 3 scenes' worth (older entries are never read); store undo points as differences from the current state; cloud: write the state only when it changed since the last save and at most every N choices, always at scene end. M.

**A-25 · Cloud save order.** *Suspected.* Log chunks are overwritten in place before the head is written. After an Undo, a save that fails between the two leaves the old head pointing at chunks that already hold the new branch. The state hash covers the state only. Low damage (the log is for reading), but ENGINE-BASELINE §3 asks for more. Fix: add the log head's hash to the head doc; on mismatch, cut the log at the last matching chunk.

### LOW

**A-26** Engine names characters and places in about 24 spots (`whereIs`, `weekChoices`, `recordA24`, the Akari second marker, Haruka's recusal, Tamayura and Residence cues). ENGINE-BASELINE §1 forbids it; each new woman will add more. Move to data in C-2.
**A-27** `Auto`, `Skip`, `Log` are 34 px tall (44 is the usual minimum for a thumb). Four labels on People are 11.5 px.
**A-28** Seven endless animations and one canvas run during choices. Cost on an iPhone is unmeasured; pause them when a sheet is open or the page is hidden.
**A-29** `set.dial`, `set.read`, `set.stage`, `scene.easy` are dead fields. Keep them (compatibility), but stop writing new uses.
**A-30** The "tease" mood maps to a turned-away glamour pose even in an ordinary public greeting (seen in the phone run). A taste call for the owner; could require heat ≥ 1 for that pose.

### QA suite (do with r2.0.14)

**A-31 · Two mutants prove nothing.** *Confirmed.* M71 (montage intimacy without a ledger) and M158 (regulars checked) break the page's syntax, so every test "catches" them. Their safeguards are unproven. Fix the patterns; add to the gate: a mutant whose page fails `node --check` or fails to load counts as a gate error.
**A-32 · "Caught" means any test failed.** The gate stops at the first failing test and does not record which. Record the catching test in `last-gate.json`; fail the gate when a mutant is caught by a test from a different rule family than its name.
**A-33 · Speed.** 1,665 s because 167 mutants run one after another. Run them in worker processes (one page per worker): about 4 to 6 minutes on this machine's cores, same coverage. Run each mutant's paired test first.
**A-34 · Missing tests.** No test for: any item in this list; a rich save crossing versions (the compatibility pair uses a two-turn Day 1 save: add a fixture with ledger, chats, pairs, plans, a montage and undo points); a Safari-size storage quota (jsdom `storageQuota: 2500000`); a 365-day save (speed and size); prompt content sanity (no "undefined", no gated term). Add the probe file as a table-driven test: every "must block" string blocked, every "must show" string shown.

---

## PART B: MODELS AND YOUR USAGE

### Which model writes the story

| Call | Code | Tier the page asks for |
|---|---|---|
| Scene turn, interlude, montage, heat pass | `IO.write(…, {tier: S.set.writer})` | Menu → Writing quality: **Balanced** (the default) sends no tier, so the platform's **default** tier answers. **Best** sends `modelTier: 'complex'`. |
| Hub | `tier: 'balanced'` always | default |
| Phone chat reply | `tier: 'balanced'` always | default |

The page never names a model and never sets effort. It always passes `cache: false`.

**Confirmed from the platform's own description of `sample` (contract 0.2.96):**
- Three tiers: `quick` ("the fastest… it does not think first, so text starts almost at once"), `default` ("the balanced everyday model"), `complex` ("the most capable… thinks longest"). For counting, the description maps Haiku to quick, Sonnet to default, Opus to complex.
- The page **can** choose: `modelTier`, or a named `model` (for example `claude-haiku-5-5`, `claude-sonnet-5-5`) plus `effort: low|medium|high`. A named model answers only if you could pick it in Claude's chat; otherwise the tier answers. The result reports `modelTierApplied` and `modelApplied`. The page does not read them today.
- **It counts against your limits.** A call "spends the viewer's own Claude usage" and "draws on the viewer's own Claude usage, as a chat message to the model that answers would". Reaching your limit makes the call fail with `rate_limited` (the game's "Claude needs a break" card).
- On default and complex, Claude "thinks silently before it writes, so the first text usually takes 5–60 s". That thinking is paid for and invisible to the page.
- The only caching the page gets is an exact replay of an identical call within five minutes. There is no way for the page to mark the fixed rules as cached.

**Confirmed from Anthropic's help pages:** artifact usage counts against the plan of the person using it; paid plans have a five-hour session limit and weekly limits, shown under Settings → Usage; usage depends on the model and the effort level. Sources at the end.

**Not confirmed:** the exact model behind "default" on your plan; how much each tier weighs against the limits; how many thinking tokens a turn uses; whether the platform caches repeated prompt openings behind the scenes.

**Your ideal is possible.** The story can run on a lighter model while Opus or Fable is used only in build chats. It needs a small code change (B-L1). What nobody can promise without a trial is that the light model keeps the voices and the strict output format.

### Measured cost per call (page estimate: characters ÷ 3.8; real tokeniser may differ by about ±15%)

| Call | Prompt in | Fixed text in it | Visible output | Notes |
|---|---|---|---|---|
| Scene turn (one woman + one side character) | 4,780 | 2,038 (43%) | 260–450 | Output format 889, memory 845, Safety Core 467, her card 450, voice + example 384 |
| Scene turn (two women) | 5,171 | 2,053 | same | |
| Intimate turn | 5,763 | 2,427 | 400–700 | |
| Hub | 4,215 | 2,196 (52%) | 150–250 | The dearest words in the game |
| Phone reply | 2,214 | 923 | 60–150 | The Safety Core is 467 of it, even for Mummy |
| Interlude | 2,501 | 978 | 300–450 | |
| Six women in one scene | 7,652 | | | Only three get a card (A-19) |

Prompts stay flat as the save grows (5,260–5,330 tokens from Day 61 to Day 365 in the projection).

**Per hour of play (estimate, not measured in real play):** a turn is 12–20 taps of reading plus the wait, about 75–125 seconds, so 29–48 turns an hour, or 5–8 scenes. With a hub per scene, a few texts and some retries: **about 200,000–260,000 tokens an hour, over 90% of it prompt**, plus the hidden thinking. The owner's Day 1 save (older, longer turns) logged 17 calls and 69,000 tokens.

### The leanness plan (r2.0.16), with expected savings

| # | Change | Saving | Quality risk |
|---|---|---|---|
| B-L1 | **Writer setting: Light / Standard / Best**, sent as `modelTier` quick / default / complex, with `effort: 'low'` on scenes by default. Record `modelTierApplied`, `modelApplied` in `meta.real`. | Light: unknown weight, likely several times cheaper, and near-instant. Low effort: cuts hidden thinking. | Light may flatten voices or slip the format; trial needed (D-1) |
| B-L2 | **Phone replies, family, montage on quick** | These calls cost a fraction and answer in a second or two | Low: short texts |
| B-L3 | **Planner hub**: the page builds mid-day hubs itself (who is where, live hooks, places); a written hub only in the morning and when a story hook is live | About 4,200 tokens per hub skipped, 10–12% of an hour | None for information; less prose flavour |
| B-L4 | **Slim output format**: send only the tags this moment can use (core about 350 tokens; intimacy tags only with a reachable woman; money, clue, quest, pair tags only when relevant); delete `@GESTURE` (ignored) and `@MODE` (stored, never read) | 300–450 per scene call | Low |
| B-L5 | **Example passage (anchor) on a scene's first turn only**, chosen by who is present; add an Airi anchor (she has none; Mio appears in three) | 150–300 per later turn; less sameness | Low; watch voice drift |
| B-L6 | **Short Safety Core for calls that cannot be sexual in code** (family and ally chats, world interludes): about 120 tokens | 350 per such call | None: code already blocks them at cap 0 |
| B-L7 | **Fewer, fuller turns**: 18–28 lines a turn instead of 12–20, with pacing rules kept | About 30% fewer calls per line of story | Fewer choice points (D-5) |
| B-L8 | **No wasted calls**: A-01, A-08, A-09, A-21; drop one bad line locally (a repeated text, a stat line) instead of retrying when the fault is not a safety one | 5–10% of calls, estimated | None |
| B-L9 | **Batch texts**: one call writes every waiting opener; ambient texts from pre-written packs (C-1) | Most texts become free | Pack quality (D-8) |

Together, on Standard: roughly **half the tokens per hour of story**. On Light, more. These are estimates until B-L1's real counters exist; the first thing r2.0.16 should ship is the meter.

**How to measure for real (owner, 30 minutes):** note Settings → Usage, play 30 minutes on Balanced, note it again; repeat on another day with Best. That gives the true weight of each tier on your plan.

---

## PART C: THE FUTURE

### C-1. A living world with no calls

Already in the page with zero calls: weekly schedules for the six, seeded weather, calendar and fixed dates, side-cast "lately" lines, regulars per place and hour, 55 texture cards, the Pulse feed, family pings, the living layer on backgrounds, season and night art, outfit and mood picking, the scene wrap, Journal, Read the room.

What one HTML page can add with no calls:

| System | How it works | Model needed? |
|---|---|---|
| **Day simulation** | For every character (six women and the side cast): a day plan built at dawn from her weekly grid, the date (exam week, festival, birthday), weather and a seed: where she is each half hour, what she is doing, her mood | No |
| **Mood** | A small value per character from the seed, the weather, her last scene with Yash (tone, Tension), how long since they met, her own thread. Drives her default face, her texts, whether she is open to company | No |
| **Live map hub** | The map shows who is where right now, which shops are open, what is on. Tap a place → an arrival card (two or three written lines from the place's deck, who is here) and actions | Only when you choose to talk |
| **Solo activities** | Study, work a shift, cook, run, shop, sento, wander: each a short loop with a written vignette and a real result (Standing, purse, aptitude ticks, a found item, a chance meeting), using the Focus rules already in code | No |
| **Texts on their own** | Per character, a pack of pre-written lines by situation (morning, weather, food, a plan tomorrow, after a scene, missing you, a photo) filled with live facts (place, plan, weather, a memory keyword), three canned replies each. "Say more" opens a real written chat | No, until "say more" |
| **Things that happen without you** | Seeded event tables: rain starts, a train stops, Mochi escapes, Genda's new notice, a festival stall, two women meet at Tamayura (pair bond rules), a rumour reaches Koji. Shown as a morning digest, Pulse posts and changed schedules, never as facts Yash could not know | No; a few are flagged "worth a scene" |
| **Places that change** | Hours, crowd level, daily special, season art, weather, night; festival dressing by date | No |
| **Real-time feel** | While the page is open, the story clock can drift slowly in free time; a text lands a minute later, not instantly | No |

The model is kept for: a scene with someone, story events, free typed chat, interludes. The planner shows a small mark on any action that will call the writer, so you choose when to spend.

Expected share of play time with no call: more than half in free roaming, none inside a scene.

Safety for pre-written lines: every pack line runs through the same checks at build time, is tagged with a heat level and is filtered by `chatHeatCap` at play time. Nothing pre-written is ever explicit.

### C-2. The engine: what must change, and when

The single page is fine for size (478 KB now; a full year of events adds perhaps 250 KB). The structure is not ready for six women, groups and a simulation. Five changes, in this order:

1. **Read the script once, as data.** Today every check runs its own pattern over raw text. Parse each turn into lines `{kind: speech|thought|narration|text|npc, speaker, action, words, mood}` once. Safety rules then ask real questions: who speaks in a heated line, who is named, did *she* say stop. A-05, A-06, A-07 and A-14 become simple. **Before r2.1.**
2. **One rules module for word lists** with normalisation, tiers and a table-driven test file (the probes). English keyword lists will never be complete; this makes them one place to widen, plus the English-only guard. Optional second reader for charged turns (D-4). **Before r2.1.**
3. **Who knows what about whom.** Replace free-form memory audiences for romance facts with an awareness table: for each woman, what she knows about each other woman and Yash (nothing / suspects / knows), and how (told by him / found out / saw). The engine then applies told-first and found-out (canon 02 §8), moves stance S0→S1, raises Cover consequences, and feeds jealousy in her own style (canon 19 §4). Additive save field `S.aware`; seeded from existing memories on first load. **Before any group content.**
4. **Group readiness as code** (canon 19 §3): per-pair signals (`S.pairSig['airi|mio'] = {a→b, b→a}` with her quoted words), group ledger entries, "the idea came from them" flag, protection for all, fears, place. The one-woman lock stays until every item is yes. Compact cards (about 150 tokens) for everyone present beyond a focus pair, so six women fit in about 5,500 tokens. **With June.**
5. **Engine free of names** (A-26): schedules-to-places, weekly reasons, special markers and place cues move into `GAME`. Content as data packs: allow the page's own data files beside it (text packs per character, events per arc), loaded when needed. This needs ENGINE-BASELINE v1.2 ("its own image **and data** files; nothing from outside"); the previous release ignores files it does not know, so rollback is safe.

All save changes are additive and follow ENGINE-BASELINE §3: each new field goes into `ADDED`, with the gate proving the previous release reads, rewinds and plays it.

**Recommendation on timing:** do items 1–3 **before** the next content release. June brings two-women scenes, a fire, and more texts: exactly the places where today's checks are thinnest (A-06, A-07, A-19, A-23).

### C-3. Story craft (what the audit found, beyond the fixes above)

- **Memory:** notebook per woman (A-13); a real line per day (A-12); optionally one small weekly digest call per woman you saw (D-9).
- **Voice:** an anchor for Airi; anchors chosen by who is present; fewer repeats of the same example (B-L5). Suspected, needs play: every hub prompt carries the same example opening, so hubs may open alike.
- **Strangers:** a labelled stranger has no memory at all; one who matters twice should get a card slot (`S.walkons`, additive) so the writer can bring "the old man at the end of the bar" back.
- **Choices that matter:** fix A-02 (kept plans punished); build Burn: Hot or remove it; make Cover and gestures do something; show the kept-plan and told-first consequences in the scene wrap.
- **Pacing:** fix A-09; the scene-length nudge starts at turn 6 and never becomes a limit: at turn 9 the page should offer its own "Wrap up here" choice.
- **Intimate scenes:** canon 00 §3 asks 600–1,200 words a beat and canon 03 forbids summary; the VN format gives 16–26 short lines. See D-6.

### C-4. UI and feel on a phone (measured at 393×739)

What is good: the page opens in about 0.2 s; body text is 17 px on a 26 px line; choice cards are 62 px tall and full width; every sheet fits the screen with no small targets; the writing card names the place and has Stop.

What to change:
1. **Waiting.** On the default tier nothing appears for 5–60 seconds. (a) Low effort or the Light tier (B-L1). (b) Show the first lines as they arrive, each checked before it is shown (already planned for "Stage"). (c) Instant reaction: each call also returns three or four lines for each offered choice; after you tap, those play at once while the next turn is written behind them. Costs about 5% more output and removes most of the felt wait.
2. **Taps.** One line per tap means 12–20 taps a turn, and two per line if you tap before the text finishes. Join two short narration lines on one page; hold to fast-forward; a speed setting; Auto remembered between turns.
3. **Choices.** One compact row for Read the room / Several / Type your own; keep the characters on stage behind the choices instead of shrinking the stage away (A-22).
4. **Alive.** Entrances and exits, a step closer on a tender line, a small shake or flash on a shock, background cross-fades with a "later that evening" card, the phone buzzing in a corner when a text lands, a day title card, weather sound tied to the living layer. All in code, off under Reduce Motion.
5. **Fallbacks.** A failed image must fall back to the drawn portrait (A-22). Pause endless animations when hidden (A-28).
6. **iPhone, untested here:** Safari may clear a page's device storage after a week without visits (the cloud save covers it, minus undo points); the typed-input box against the on-screen keyboard; sound needing a first tap; animation cost. A 10-minute owner check with the Device check card would settle these.

### C-5. Phases

| Phase | What ships | Calls and cost | Unlocks |
|---|---|---|---|
| r2.0.14 Truth | A-01, A-02, A-08–A-12, A-14, A-15, A-21, A-22, QA items A-31–A-34 | Fewer wasted calls | Trustworthy play notes |
| r2.0.15 Guard | A-03–A-07, A-16–A-20, C-2 items 1–2 | About +10 tokens per intimate turn; some extra retries at first | Safe base for groups |
| r2.0.16 Lean | Part B plan, real usage meter, waiting fixes (C-4 item 1) | About half the tokens per hour | Hours of play inside limits |
| r2.1 World I | Day simulation, live map hub, solo activities, text packs for Airi and Mio, digest | Zero-call play outside scenes | The "second life" loop |
| r2.2 Bonds | Awareness model, told-first/found-out, Cover, notebook, strangers who return | No new calls (or D-9) | Harem drama that follows canon |
| r2.3 June + ensemble | Canon 32 content, group checklist, compact cards | Normal scene cost | Two-women scenes, the fire |
| r2.4 onward | The four other women's art and packs, seasons, festivals | | The full year |

---

## PART D: DECISIONS (owner answers, 2026-11-15)

Opus: these are settled. Build to them.

1. **Default writer:** as recommended. Scenes on the standard tier at `effort: 'low'`; texts, family, montage and summaries on `quick`. Add the Light / Standard / Best setting and run one evening's Light trial for scenes with the owner judging.
2. **Exposed places (P3): tiered, decided by her.**
   - Pair Tier below 3: kissing and touch over clothes (families `kiss`, `A`) only. When it heats up, the writer has her (or Yash) suggest moving somewhere private in plain words ("your place or mine?", "there's a hotel two streets over").
   - Pair Tier 3 or more: full scenes allowed in a P3 place, but only when **she** proposes the risky place in her own words this scene (`@RISK id "her words"`, verified like a Signal door), nobody else is present, `regularsNow` is empty, and no line shows anyone seeing them (A-06 `watched` list still fails). The first time counts as the scene's one new thing. Akari and Haruka: Cover +1.
   - Arc A's Tier ceiling is 2, so in practice no P3 full scenes before Arc B. The open konbini floor is never a place for acts; only canon's "konbini toilet / back lane".
   - This replaces A-20's "P3 → kiss and A only". Key holders (WP-04) as in A-20.
3. **Nobody else in the room: yes, hard rule (A-06).** Make it fun: when heat rises with a third person present, the writer has someone send them off in character ("Koji, the bins won't take themselves out", "Don't you have a lab meeting?"), with `@HERE` showing them leave. Code still blocks any `@ACT` until `scene.here` is just the two.
4. **Second reader: yes.** On charged turns only, `quick` tier, about 700 tokens, yes/no questions (anyone unwilling, hesitating, drunk or asleep, under 18 or child-coded, watching or recording, leverage). Any "yes" counts as a failed check (one retry). Word lists stay as the first wall. Measure its cost for a week via `meta.real`.
   **Consent style (owner, binding on the writer prompt):** consent is shown, not negotiated. No "can I do this?", "are you okay with this?" exchanges. Her yes is her initiative and response: she pulls him closer, guides his hand, says what she wants, laughs and keeps going. Canon 00 §1 and 03 §8 already say this ("not permission speeches"; one brief natural check only when something new arrives, e.g. a look held, "here?"). The code check in A-05 therefore accepts **her action or her words** as the quote; the second reader looks for unwillingness, never for a spoken yes.
   **Bold options and refusals:** a risky or bold option may be offered when the floors allow it. If her stats, mood or the moment say no, she declines in her own voice (polite, funny, a redirect from her file's samples), costs nothing, and that option is shown **greyed out with her short reason for the rest of the scene** so it cannot be retried. A push after a no still costs Trust (02 §5.3). *Canon change:* 00 §3 says locked options are absent; owner chooses greyed-out after a refusal. Locked-by-floor options stay absent.
   **Lingering in charged scenes:** inside an intimate scene, options that return to something already happening and wanted this scene (back to her breasts, back to kissing, slower, faster, change position within acts already done) are free and unlimited; only a **new** direction counts toward the 3-decision cap and the one-new-thing budget. The scene ends when the player picks "Finish", or naturally after the peak and landing; a "Linger" choice is always there until then. Story time slows inside it (held moment, EN-09). *Canon change:* IN-09's cap of 3 decisions becomes "3 new directions; staying and returning are free".
5. **Fuller turns: yes.** 18–28 lines per turn, plus instant reaction lines (C-4 item 1c).
6. **Longer intimate turns: yes.** 30–45 lines for intimate turns only. Guidance (prompt, GUIDE class): natural-sounding, live time, with action lines, her sounds and vocalisations as short speech lines (`{mio:want} "Ah— there—"`), plain explicit detail per canon 03 §6. All safety checks unchanged.
7. **Friends may tease and guess: yes** (A-21 fix). Stated facts still need knowledge.
8. **Pre-written texts and ambient lines: yes.** Owner reviews each character's pack once.
9. **Weekly memory digest: yes,** on `quick`; output goes through the same text checks and into the notebook.
10. **Yash's needs: try a light version.** Energy and purse only. Energy as an additive field (`S.yash.energy`, 0–5), drained by late nights and long days, restored by sleep and food; low energy changes options, never blocks the story.
11. **"Tease" pose in calm public moments: keep.** A-30 closed, no change.

**Canon gaps: owner said yes to all seven (2026-11-15). Build them as written:**
- a. *One new thing per scene* (03 §2.2) counts a new place. Taken literally, a pair's very first scene (new act, new place) breaks it. Proposed: the first intimate scene of a pair is exempt from the place count.
- b. *Rough play floor* (02 §5.1) says both "tier ≥ the register asked" and "register ≤ pair tier + 1". Proposed: the second one.
- c. *Talk door*: proposed wording "raised in her own words in an earlier turn or scene".
- d. *What makes Stance S3*: proposed list of events the page can record (a shared evening agreed by both, a kiss between the two women, an agreed trio talked through).
- e. *Kazuya's bank*: proposed: Akari says "the bank" until the page shows the name (C16).
- f. *Slurs*: add caste and religion slurs to the code list by name (canon names the classes only).
- g. *Day routines for the side cast* (21 §3 covers the six and four others): proposed: I draft half-hour routines for all 21 side characters for your review, as the base of the day simulation.

---

## PART E: EFFORT GUIDE AND FULL ROADMAP (for any fresh chat)

### Which effort for which pass
| Pass | Model and effort | Why |
|---|---|---|
| Bug fixes, small UI, content packs, DEV-NOTES | Opus, medium | Clear specs, low risk |
| Safety work (Guard), second reader, consent and refusal rules | Opus, high | Many rules interact; mistakes matter most |
| New systems: day simulation, awareness model, group checklist, character growth | Opus, high | Design decisions with long tails |
| Prompt and token slimming (Lean) | Opus, medium; check voice by play | Mechanical, but measure |
| Audits (like this one) and big redesign plans | Fable, or Opus high | Broad reading and judgement |
| Never | low effort for code | Too many silent misses |

### Canon on hand
The owner has attached 00, 02, 03, 10–21 and 33. Still needed later: 01, 04, 05, 06, 06b, 07, 22, 30, 31, 32 (for June, the voice anchors and the intimacy palette).

### Roadmap (each release starts only when the one before holds)
| Release | Adds | Effort |
|---|---|---|
| r2.0.14 Truth | A-01, A-02, A-08–A-12, A-14, A-15, A-21, A-22, QA repairs A-31–A-34 | medium |
| r2.0.15 Guard | A-03–A-07, A-16–A-20; second reader; consent-shown rule; greyed refusals; linger loop; script-as-data and word-list module (C-2 items 1–2) | high |
| r2.0.16 Lean | Writer tiers and effort; real usage meter; slim prompts; fuller turns (18–28) and intimate turns (30–45); instant reaction lines; long-game save fixes | medium |
| r2.1 World I | Day simulation for the six and the side cast; live map hub; solo activities; Yash energy; text and ambient packs (Airi, Mio first, owner reviews); more granular places (sub-spots and activities per place) | high (systems), medium (packs) |
| r2.2 Bonds and growth | Awareness model (who knows what about whom), told-first / found-out, Cover, notebook and weekly digest; **character growth**: each woman keeps a small evolving record (habits she picks up, opinions she forms of Yash and the others, how her quest and life move, things she starts or stops doing), fed into her card and her texts; side cast get the same light version; strangers who matter return | high |
| r2.2.5 Stage | Motion, entrances and exits, shake and flash, day cards, phone buzz, fewer taps | medium |
| r2.3 June + ensemble | Canon 32 June, the fire, group readiness checklist, compact cards for big scenes | high |
| r2.4+ | Saki, Akari, Haruka, Kaede art and packs; seasons; festivals; new places as the owner makes photos | medium |

---

## Sources

- Platform capability description, `sample` and `db`, runtime contract 0.2.96 (read 2026-11-15 through the artifact tools).
- What are artifacts and how do I use them: https://support.claude.com/en/articles/9487310-what-are-artifacts-and-how-do-i-use-them
- Usage limit best practices: https://support.claude.com/en/articles/9797557-usage-limit-best-practices
- Understanding usage and length limits: https://support.claude.com/en/articles/11647753-understanding-usage-and-length-limits
