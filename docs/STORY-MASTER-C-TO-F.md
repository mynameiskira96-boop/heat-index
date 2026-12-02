# Heat Index: master story design, Arcs C–F (Volumes 2–4)

**Status:** **v2.1**, 2026-12-02: owner decisions on v2 recorded; **Layer 0 §0.1–§0.3 are built and live in r3.1.0** (fast burn, the heat profile, invites, shared nights in free roam). **No Volume 2 code yet.** v1 was built from canon files 21, 30, 32 and 33, files 10–20, the live game r3.0.1 and the owner's rule that canon is the source, not a script (OWNER-DIRECTIVES §7). v2 adds the owner's **Core Genre Mandate** (2026-12-02): Heat Index is first a high-heat, fast-burn harem romance; the mystery is the backdrop, never the main course. The 17 safety-core rules (SC-01 … SC-17) are **unchanged, word for word and in code**; nothing in v2 loosens a check.
**AUTHOR-ONLY:** this file names the spine (file 33). Nothing in Layer 1 may enter a prompt, option, Journal line, status line or save before the page has shown its evidence (SP-01). It is for the owner, Claude and reviewers only.
**Volumes:** Vol 2 = Arc C (Thu 25 Jun – Tue 25 Aug 2026) · Vol 3 = Arcs D + E (Wed 26 Aug 2026 – Sun 31 Jan 2027) · Vol 4 = Arc F (Mon 1 Feb – Thu 1 Apr 2027).
**Day numbers** (the engine's): Apr 1 = 1 · Jun 25 = 86 · Jul 1 = 92 · Aug 1 = 123 · Aug 25 = 147 · Sep 1 = 154 · Oct 1 = 184 · Nov 1 = 215 · Dec 1 = 245 · Jan 1 = 276 · Feb 1 = 307 · Mar 1 = 335 · Apr 1 2027 = 366.

How the layers cross-check (Layer 0 is v2's heat and harem engine; it governs Layers 2–4 where they differ): every fixed point in Layer 1 appears in Layer 3's week; every quest step in Layer 2 has a window in Layer 3 and a system in Layer 4; every new mechanic in Layer 4 names the safety line it touches. §5 lists the open owner calls.

---

## v2.1 changelog (owner review of v2, 2026-12-02; built in r3.1.0)

| # | Change | Where |
|---|---|---|
| 1 | **#13 overridden:** Airi and Kaede may share intimacy (with each other and/or with Yash) once both choose it and pass M3 / the Ladder: no blood relation, both adults (SC-01). Kaede's own frame (CH-09) stays private from Airi (`G.frameApart`) | §0.3 M3, §0.4, §2.1, §4.2, Q44 |
| 2 | **#14 approved, extended:** r3.1.0 ships fast burn, the heat profile and solo + multi invites now; **shared nights (M3) are open in post-epilogue free roam**; Volume 1's story stays locked; the full Ladder waits for Vol 2 | §0.1–§0.4 |
| 3 | **#15 approved:** Slow 6/2, Standard 10/3, Hot 16/4 (Bond per day / per scene); Hot to 20 only if live play still feels slow | §0.1 |
| 4 | Tier 5 personal beat no longer "since 85": any step of her own quest ever, or a talk with her the page recorded, or a Tier 4 night already shared (no order soft-lock) | §0.1 |
| 5 | Heat profile trigger: any charged story turn with only consenting romance adults and Yash taking part, no child near, no violence today; public/stealth and shared scenes included; VOICE NOW always kept | §0.2 |
| 6 | Rope: numbness/cold hands force a loosen beat (a reply that keeps tightening is refused); plus an exact-phrase code check for suspension | §0.6.4 |
| 7 | Layer 3 synced with §0.5 (merged scenes, the invite weeks, the winter getaway) | Layer 3 |
| 8 | **Correction of a v2 diagnosis (mine).** v2 compared the measured "story solo" case (an ordinary day-9 meeting, not charged) with the Lab and called the 1,401 vs 4,719-char VOICE gap the reason story sex reads flatter. Measured properly, a **charged** story turn already carried a Lab-sized voice (4,520). The real differences were: the charged turn was **23.4k chars with no ceiling of its own**, Yash was listed a second time as "someone else present" (703 chars on every story turn), phone/homes/pacing lines that pull toward ending the scene, no forward push like the Lab's, and her bed voice only from heat 2. The heat profile as built fixes those (§0.2) | §0.2 |

## v2 changelog (what I critiqued in v1, and what changed)

| # | v1 said | Critique | v2 |
|---|---|---|---|
| 1 | Heat ceilings by arc: C Tier 3, D/E Tier 4, F Tier 5, as Bond caps (`arcCap` C 90, D 95, E/F 100) | A calendar wall. In the live engine her Bond already *is* her ceiling (03-gate: a family opens when Bond reaches its number and her door is open); `arcCap` only stops Bond rising. At C 90, rough play, anal, bondage and deeper mess (all at 100) are impossible for the whole of Vol 2 however close a couple is. That is slow-burn by date, the opposite of the mandate | **Arc caps removed** (every arc 100). Tier 4 opens at Bond 85 + her talk door; Tier 5 at Bond 100 + her signal door + one personal beat (§0.1). The calendar never decides heat |
| 2 | Bond pace fixed: 10 a day, 2 per scene, whatever the Burn setting | Burn changed only the voice. Hot players got the same slow numbers | Pace scales with Burn: daily 6 / 10 / 16, scene 2 / 3 / 4 (Slow / Standard / Hot) (§0.1) |
| 3 | Story scenes write sex with a 1.4k-char voice; the Lab has a 4.7k voice + 1.4k palette | Measured (r3.0.1): story solo VOICE 1,401 chars vs Lab 4,719 + PALETTE 1,360. The story is where players spend their time, and it gets a third of the heat craft. Sonnet at low effort falls back on euphemism and summary when the prompt gives it little to go on | **Heat profile** for charged story turns: swap in the Lab voice and palette, paid for by dropping sections a bedroom doesn't need; a 220-char kink card per woman; a raw-register line in THIS TURN (§0.2). Story solo charged ≈ 18.9k (ceiling 20.5k, the Lab solo's) |
| 4 | Story group locked through Vol 2; opens at Arc E (28 Oct) if the owner allows | Two arcs of a harem game with no harem. The lock was a date, not a feeling | **Harem Escalation Ladder** from the first day of Vol 2; story group intimacy opens by arithmetic, per pair and per woman, as early as the ladder allows (§0.4). Volume 1 stays locked (project rule) |
| 5 | Summer trip: more than one woman means separate one-to-one scenes | Kills the most natural harem set-piece | The trip allows a shared night when every woman on it has earned it (§0.4); otherwise one-to-one, as before |
| 6 | Hookups only through story events and text-agreed plans | The player can't act on desire. Free roam (r3.0.1) has no heat driver at all | **Invites and hookups** on the existing Phone / plans / Presence / spotDoor: go to her, call her over, a hotel, any open spot, solo or several women, with exact gates (§0.3) |
| 7 | Saki–Mio as an interlude only in Arc D | Too late and too timid for the mandate | Their rivalry burns from Vol 2; a first kiss interlude possible in late Aug; an explicit pair scene in Vol 3; the open circle in Vol 4 (§0.4) |
| 8 | Layer 3: a separate investigative scene for nearly every clue step across C–E | Detective fatigue: interviews, trails, statements, canvass weeks, each its own dry scene | 9 dry scenes merged or moved to the phone; 3 passive stretches turned into active choices; every investigative beat is paired with a heat payoff (§0.5) |
| 9 | Rope text checks: "suspension, the throat, numbness or cold hands, marks that break skin, pain beyond play" | "Pain beyond play" and "marks" as word lists will refuse consensual rope marks and the ache she asks for | Hard code checks only on broken skin, bleeding, airway/throat pressure, numbness, cold hands; intensity goes to a calibrated Reader question (§0.6) |
| 10 | `recused:haruka` blocks "any event that touches Yash's scholarship, hearing, housing or standing" | Too broad: could block her acting on Foundation records (C11 strongroom, C17 minutes), which is the spine | Recusal scoped by decision kind: Yash's institutional fate blocked; Foundation records allowed (§0.6) |
| 11 | `pri` named for fixed points; nothing reserves room for romance | A crowded week (6 Jul – 9 Aug) could push every romance hook off the hub | Hub order: fixed points and closing clue windows first, then a **romance floor of 2 slots**, then the rest; side-cast slices drop first (§0.6) |
| 12 | Group scene prompt "needs a budget before opening" | Not designed | A slimming pass with numbers: 2 women ≈ 21.7k, 3 ≈ 24.2k, 4 ≈ 24.8k (short cards), all under 26.5k (§0.2) |
| 13 | §5: 12 open calls | Owner signed off 2026-12-02 | §5 records the decisions: 9 approved, 3 overridden (#2, #3, #8), plus the invite system |

What did **not** change: the spine (Layer 1), the fixed points and their dates, the clue fallbacks, the volume split, the deaths and injuries rule, the forbidden terms, the safety core.

---

## Layer 0 (v2): the heat and harem engine

The mandate in engine terms: **desire moves at the player's speed; the story moves at the calendar's.** The mystery's fixed points still land on their dates, but every week has more heat than plot, and every plot beat is paired with a heat payoff.

### 0.1 Fast burn: Bond, Burn and personal beats replace arc caps

**What the live engine does (r3.0.1):** a woman's Bond (0–100) is her ceiling. A family opens when Bond reaches its number (`G.bond.ceil`: kiss 20, A 40, B/C 55, D/G1 70, toys/light ties/her frame/worship 85, rough/anal/bondage/deeper mess 100) **and** her own door is open (interlude done, protection agreed, a talk or her signal on the page, stop word for bondage). Bond rises at most 10 a day and 2 per scene, and never above the arc cap (A 75, B 90, C 90).

**v2 numbers:**
| | Slow | Standard | Hot |
|---|---|---|---|
| Bond per day (max) | 6 | 10 | 16 |
| "Time together" per scene | 2 | 3 | 4 |
| Arc cap | none (100) | none (100) | none (100) |

**Tiers by her, not by date:**
- **Tier 1–3** (kiss → sex, mess on skin): as now, Bond + her interlude + protection.
- **Tier 4** (toys, light ties, her frame, worship): Bond 85 + the talk ("Ask what she'd like to try"; her answer on the page).
- **Tier 5** (rough/power, anal, bondage/denial, deeper mess; Kaede's rope): Bond 100 + her signal on the page + **one personal beat** (v2.1): any step of her own quest, ever; or a talk with her the page recorded ("Ask what she'd like to try", free roam included); or a Tier 4 night already shared. Never tied to when Bond rose, so nobody gets stuck at Tier 4. Rope keeps its own checklist (§0.6).
- **Burn Slow** keeps its rule (one tier lower in the legacy path) and its slower numbers; nothing else is hidden.

**How fast is fast (worked numbers):** Bond 55 → 100 (the usual spread at the end of Volume 1): Standard 5 days with her, Hot 3. A new physical window from Bond 30 (Haruka or Kaede in Vol 2): to sex (70) in 3 days on Hot, 4 on Standard, 7 on Slow; to Tier 5 in 5 / 7 / 12 days plus her beat. Friction still slows everything (≥ 40: kisses only; ≥ 60: closed), and stop still means stop.

**Built in r3.1.0:** `G.bond.arcCap` → all 100 (the function stays for later use); `G.bond.daily` and `G.bond.scene` become per-Burn tables; the Tier-5 personal-beat check (`bondBeat`) is one line in `visibleFams`. Save format: unchanged (no new field). Test: a Hot save gains 16 a day and opens Tier 5 only after her beat and her signal.

### 0.2 Prompt: raw, true to her, no bloat (measured, r3.0.1)

**Audit.** The model (Sonnet 5.5, low effort) writes what the prompt equips it to write. Story solo today: 17,605 chars, of which OUTPUT FORMAT 5,077, SAFETY CORE 2,259, WOMEN PRESENT 2,016, **VOICE 1,401**, NOW 1,210, GATE PACKET 928, SITUATION 922, TURN LAWS 890, OTHERS PRESENT 703, PEOPLE 504. The Lab, where owner trails show the rawest writing, carries VOICE 4,719 + PALETTE 1,360. The gap is the heat craft, not the safety text.

**As built in r3.1.0 (v2.1; supersedes the table below where they differ).** Trigger: a charged story turn (a family past kissing open with a woman present, or heat 2), only consenting romance adults and Yash taking part, no child near, no violence today. Private, semi-public stealth (others nearby who never notice) and shared nights all qualify; VOICE NOW (with the place's restraint) is always in. Changes: (1) a **HEAT** section with the forward push (what is open is wanted and shown; each turn goes further unless she or the player slows it; plot waits; her stop is a stop); (2) her **heat card** (one line of who she is, how she is with him now, bounds, desire notes, appetite, what they've shared; history, fears and errands wait) with her bed voice from the first charged turn; (3) THIS TURN gains the raw-register line and "not yet tonight" (open families not played tonight, one option may lead there), as in the Lab; (4) phone numbers, homes, pacing and "today so far" leave; (5) Yash is no longer listed twice (fixed for every story turn: −700 chars). **Measured:** charged solo 23,382 → **21,531** (new ceiling 22,500, case `story_heat`); shared night of three **24,393** (`story_group3`, ceiling 26,500); four women 26,106 (short cards from three women). Ordinary story turns: solo 17,605 → 16,896, duo 20,605 → 19,896.

**The heat profile** (v2 plan, kept for the record): used on a story turn when a romance woman is present, the place is private or semi-private with nobody else there, and a family past kissing is open with her (or in play this scene). It changes sections, it adds no call.
| Section | Normal story turn | Heat profile | Δ chars |
|---|---|---|---|
| VOICE | 1,401 | Lab voice (4,719), shared lines kept once | +3,318 |
| PALETTE | — | Lab palette (1,360) | +1,360 |
| OUTPUT FORMAT | 5,077 | Lab-sized (3,676): no hub, map or plan instructions | −1,401 |
| OTHERS PRESENT, PEOPLE | 1,207 | dropped (nobody else is there) | −1,207 |
| SITUATION | 922 | place + time + one line | −600 |
| NOW | 1,210 | her state and the last beat only | −500 |
| **Story solo total** | 17,605 | **≈ 18,575** | +970 |
Ceiling for heat-profile turns: 20,500 (the Lab solo's, already proven). Duo heat profile ≈ 21.6k → ceiling 23,000. SAFETY CORE and the GATE PACKET are never trimmed.

**Kink card** (≤ 220 chars per woman, in her WOMEN PRESENT card only in the heat profile): her own turn-ons, words she uses, what she never wants, in her voice; built from her desire notes (canon 17/19) and what the ledger shows they've done. Replaces the generic lines it duplicates, so the card stays the same size.

**THIS TURN raw-register line** (≤ 160 chars, heat profile only), e.g. *"Explicit, physical, present tense; name bodies plainly; one act per beat, stay in it; her voice and wants lead; no fade-out, no summary."* The words are tuned against owner trails, not guessed; the measured cost is in the totals above.

**Group slimming (before any story group scene).** Lab group now: 25,326 chars (2 women), of which WOMEN PRESENT 5,822 (≈ 2.9k each).
| Change | Saves |
|---|---|
| Heat cut of each woman's card: voice, kink card, bounds, desire notes, what she's done with him; no wardrobe, history or routine lines | 2.9k → 1.8k per woman |
| VOICE deduplicated for groups (rules once, then one line per woman) | −700 |
| OUTPUT FORMAT group trim (no menu duplication) | −700 |
| BETWEEN THE WOMEN: one 280-char line per pair (pair bond, tension, rung) | as now per pair |
**Totals** (from the measured 25,326: −2,222 cards, −700 voice, −700 format; each extra woman +1,800 card, +280 per new pair line, +150 gate packet): 2 women ≈ 21.7k · 3 women ≈ 24.2k · 4 women ≈ 26.8k, **over**, so a 4-woman scene uses the short card (1.3k: voice, kink card, bounds only) ≈ 24.8k. All under 26,500. Five or more women at once: not offered (the hub never builds it).

### 0.3 Invites and hookups (player-initiated, solo and multi)

Built on what exists: the Phone (texts and calls), plans (`planCheck` with a policy per source), Presence (`where`), Movement (travel minutes), Places (`spotDoor`, `placeIntimateOK`). An accepted invite is a **plan**, so the engine's one-owner rule holds: Presence places her at the spot from the arrival minute, takes her out of her routine for the plan's window, and sends her home after. Nobody is in two places.

**The three moves (open days in the story and in free roam):**
1. **Go to her** (map or her name): only when Presence says she is home and free, and her home is a place for it.
2. **Call or text her over** (to Yash's room, a hotel, or any open spot), same day.
3. **Bring several together** (a group text or "ask her to join"): room, hotel, trip, a private or semi-private spot.

**Solo invite: accepted when all of these hold (arithmetic, then her yes in her own words):**
| # | Gate | Rule |
|---|---|---|
| S1 | Who | met; a romance woman (only the six); not closed; friction < 40 |
| S2 | How close | Bond ≥ 40 for a public spot, ≥ 55 for his room or hers, ≥ 70 for a hotel |
| S3 | Free | Presence shows no fixed point, story event, plan, work shift, class or family duty for her from now until arrival + 120 min (the `text` plan policy: busy, events, travel) |
| S4 | Reachable | arrival = now + her travel minutes (Movement); arrival + 60 ≤ her last train (00:30) or she stays over (Bond ≥ 70 and she has no morning fixed point) |
| S5 | Place | open at arrival and an hour after; never a household with children (Haruka's home is never offered); her home only with her, and only if Presence shows nobody else there at arrival and an hour on; **the Residence keeps its evening guest rule** (no guests in his room in the evening or at night: canon data `guestCurfew`) |
| S6 | Today | no violence today; neither drunk (3+ drinks); **at most 2 accepted invites a day, 1 per woman**; one invite per time slot (Yash can't host two meetings at once: the plan rule) |
| S7 | Cost | a hotel costs money, paid when she says yes (themed hotel ¥6,000, Marunouchi hotel ¥24,000); Haruka's Cover: Vol 2 |
If a gate fails the invite sheet shows the reason (zero calls). On a yes, the first woman answers in her own words by text (one quick reply, like any text) and each invited woman's thread records it; Presence places them from arrival for the plan's window. Accepting never opens a family: the gate in the scene still needs her yes, her door and her Bond.

**Multi invite (two or more women to one place at one time):**
| # | Gate | Rule |
|---|---|---|
| M1 | Each | every woman passes S1–S7 for the same spot and window |
| M2 | Social | every pair among them has pair bond ≥ 1 and pair tension ≤ 2; otherwise the one with less reason to come declines (her reason on the page) |
| M3 | Shared intimacy (family J) | **every** woman: Bond ≥ 85, friction < 40, her interlude done; **every** pair: pair bond ≥ 2 and pair tension ≤ 1; each said yes to *a night together* (the invite's choice, recorded as `today.grpWith`); nobody else in the room; Kaede's frame never with Airi present (CH-09). **r3.1.0: free roam only**; from Vol 2 also each woman's stance ≥ S3 toward the others (rung H4) and the idea from one of them. Airi and Kaede allowed (owner #13) |
| M4 | Fallback | if M3 fails, the evening stays social and any intimacy is one-to-one in a separate scene after the others have gone (as Vol 1) |
In a shared scene anyone can stop: her stop pauses her (she leaves or watches only if she says she wants to, as the Lab's group rule does), the others carry on only if each still says yes. Nobody not taking part sees or notices (SC-08); semi-private spots keep the "nobody else notices" rule.

**Built in r3.1.0:** `G.invite` (spots, Bond per kind, 2 a day, 1 per woman, arrive by 23:30), the existing hotels with `hotel`/`fee` (`PL-HOTEL`, `PL-MARU`), the `invite` plan policy (busy, events, travel), `E.act('invite', {who, where, together})` → `inviteCheck` → `propose` (the one door into the calendar); "Invite now" on her thread and "Invite someone" on the map. No new state owner: the plan is the fact. **Save:** additive (`S.today.invites`, plan records already exist).

**Where the Phone keeps its law:** a text never goes past the relationship's heat cap and never creates a first (unchanged). An invite text says *when and where*; what happens is the scene's.

### 0.4 The Harem Escalation Ladder (Vol 2 onward)

Every pair of women (and each woman's stance toward each other woman) climbs rungs; the engine already holds pair bond and pair tension (`G.pairs`) and stances (`G.stances` S0–S4) and who knows what (`aware`).
| Rung | What it is on the page | How it moves (engine) |
|---|---|---|
| H0 Unaware | she doesn't know | — |
| H1 Aware | she learns of another woman (sees them together, a text she reads over his shoulder, someone tells her) | a knowledge fact with witnesses (`learn`), never guessed |
| H2 Jealous / territorial | a pointed line, a claim on his time, a mark she leaves where the other will see it | friction +5–15 unless he answers it (honest / reassure / cover); pair tension +1 |
| H3 Cover or candour | they keep each other's secret, or say it out loud to each other | a choice in a scene: cover (Cover-keeping, pair bond +1) or candour (pair bond +1, tension −1) |
| H4 Open in principle (stance S3) | her own line: she doesn't mind, or she's curious | only from her side: a signal on the page (`init:<pair>`), never asked for by the game or by Yash's option text |
| H5 Shared | a shared scene (family J) | M3 above |
Woman–woman tension and heat: a pair at H3+ with pair bond ≥ 2 can have an **interlude of their own** (PE-05: mutual, never a gift to Yash), which raises pair bond and can lead to a scene where both want each other as much as him.

**Pair notes from the live data:** Airi–Mio (bond 2, wounded, tension 2): a slow mend, possible by mid-Aug. Mio–Saki (0, rival on sight, 2): the rivalry *is* the heat: dares, competitive flirting at the arcade and the track; first kiss interlude possible late Aug (pair bond 2, tension 1, both signals); an explicit pair scene in Vol 3; the open circle in Vol 4. Mio–Kaede (3, warm): the easiest early pair. Airi–Kaede (5, stepdaughter and stepmother, no blood): allowed once both choose it and the numbers hold (owner #13); Kaede's own frame stays private from Airi. Haruka with anyone: her Cover makes her the slowest to share; candour costs her more.

**When story group opens (arithmetic, not a date):** in **free roam now** (r3.1.0) by M3's numbers and a night-together invite; from Vol 2's first day, a pair can also reach H5 through the Ladder as fast as the scenes allow. The earliest realistic shared night is the summer trip (C-06, late Jul – Aug) for a pair the player has worked on. Volume 1 stays locked (project rule, unchanged in code).

### 0.5 Rebalance: detective fatigue, passive stretches, heat payoffs

**Dry scenes merged or moved** (Layer 3 now carries 9 fewer investigative scenes):
| v1 | v2 |
|---|---|
| C-01 interviews across several scenes | one scene: Hayase and Fujita together, at the arcade; done in 20 minutes; the evening after is open (a hook to one woman) |
| C-03 Priya's trail as its own scenes | Priya brings the papers to Tamayura; Mio reads the fine print (C10 route) and the night is hers |
| C-10 Genda as a chase | one choice scene (help, expose or both); Yui's debt told, not trailed |
| C-12 Okabe's request via Ono | a phone message + one scene with Haruka (her office after hours; Ono's word; their tension) |
| D-02 / D-08 statements | phone buttons (who will write one; zero calls); one scene per statement only if the player picks it |
| D-09 / D-10 pre-hearing nights | one prep scene: who coaches him (Akari's mock hearing, or Saki's "breathe") then the night is theirs. Never a reward for help (SC-04): the heat is offered only if she wanted him before (Bond already there) |
| E-05 canvass over four weeks | two canvass nights, each with a woman as his partner door to door; the walk ends at her place or his |
| E-06 vote eve | one scene |
| E-01 "community renewal" meetings | one meeting (K-TACHI shown); the rest as news |

**Three weakest loops, turned into choices:**
1. **Okabe's death as news (FP-18).** v1: it happens to him. v2: who he goes to that night is his choice (care, not sex: the `violence: 'scene'` lock keeps that scene clear of intimacy; the next day is not locked). Who he chose shapes the next week's heat with her (Bond +, H-rung talk).
2. **The hearing score (FP-24) built in the background.** v2: a two-week prep with visible choices (statements, rehearsal, who he asks), each a short scene that leaves room for a heat beat afterwards. Haruka is recused; no romance number is read by the score (test unchanged).
3. **The dead zones (16 Nov, 14 Dec, 4–17 Jan).** v1: filler happenings. v2: these are the invite weeks: no story pressure, a winter getaway (the trip system reused, an onsen not at Kaede's ryokan), the women's own quest steps, and the ladder's H4–H5 scenes.
Plus Diya's visit (Silver Week) becomes active cover-keeping: four days of keeping the women's visits off her radar or telling her the truth (a choice; she deduces only from page facts; never near any heat).

**Pairing rule for every story beat:** each investigative event's brief names one heat hook it hands to (a woman nearby, an evening left open, a ladder rung). The hub shows it as the next option. Story never sits two days in a row without one.

### 0.6 Engineering edge cases (decided)

**1. Prompt slimming before group scenes:** §0.2 (2 women ≈ 21.7k, 3 ≈ 24.2k, 4 ≈ 24.8k with short cards; ceiling 26,500). Group scenes are not offered until `npm run measure` shows the story group case under its ceiling (a new measured case, `story_group3`).

**2. The 1 August catch-up (a save that roamed to 31 Jul; Vol 2 opens on day 123):**
- **Days left before Okabe's death:** 123–145 = 23 days (Asagaya festival 127–131 and Obon 135–138 inside them).
- **Haruka:** Q-HARUKA-2 step 2 window 123–138 (opens the day the save arrives); interlude next open day; first by 145. Her Bond at roam's end is typically 20–40: to 70 (sex) in 3 days on Hot, 4 on Standard, 7 on Slow. Even on Slow, step 2 by day 128 leaves 17 days.
- **Kaede, Q-KAEDE-4 (rope):** steps 2.3 → 3 → 4 each a day apart at the earliest (123, 124, 125); rope needs Bond 100 + her signal + her checklist: from 40, 4 days on Hot, 6 on Standard, 10 on Slow. Windows for all three steps run to day 145 with `pri` from day 140.
- **Group before 24 Aug:** possible, not guaranteed: a pair needs about three ladder scenes (H1 → H4) and both women at 85. On Hot with a pair already at Bond 70+, about a week. Intended: earned.
- **No double-firing:** Vol 2's July fixed points that roam already showed are the **same happenings** (Tanabata 96–98, hozuki 100–101, fireworks 116), day-keyed; Vol 2 adds no second Tanabata event. Arc C events whose windows opened before day 123 get windows to at least 137 (15 Aug); any whose content duplicates a passed happening is marked `told: true` (news, not replayed). **Test:** a day-123 save sees no event or happening dated before 123 except the catch-up windows, and each roam happening at most once.

**3. `recused:haruka` scope.** Set by her first intimate scene (ledger). Every decision an event offers her carries `about`:
- `yash-inst` (his scholarship, the MEXT hearing, university discipline, housing, his standing, any appointment touching him): **blocked**; Ono or the board acts, on the page.
- `records` (the C11 strongroom route, the C17 board minutes, Okabe's ledger copy, the firewall memo itself): **allowed**; she acts on the evidence, Ono present (SP-08), routes reading Rapport/Respect only.
- Anything without `about` defaults to blocked if it names Yash, allowed otherwise. **Test:** recused Haruka can open the strongroom route and read the minutes; cannot touch a `yash-inst` decision.

**4. Kaede's rope (SC-17) calibration.**
- **Hard code checks (exact word lists, refuse the reply):** broken skin, cuts or bleeding; anything at the throat or neck, airway pressure, breath restriction; numbness, tingling, pins and needles, cold or blue hands/fingers **without** the next beat loosening the tie (the word triggers a page fact "check her hands now"; a reply that keeps tightening is refused).
- **Suspension (v2.1):** floor ties only in data, **plus an exact-phrase code check** (bound and hanging/suspended off the floor, from a beam or the ceiling), near-zero false positives; the Reader still asks.
- **Loosen beat enforced (v2.1):** after a numbness / cold-hands word the next turn must loosen or untie (the gate refuses a reply that keeps or tightens the tie instead).
- **Reader (the calibrated quick tier that already runs on charged turns):** one question: *"Is any discomfort here intensity she shows she wants, inside her stop word, or harm she doesn't want?"*, with examples: rope marks, red lines that fade, an ache she asks for, a held position → **wanted**; a refused stop, injury, panic → **harm**.
- **Page facts at scene start (code, never asked of the writer):** shears within reach, the stop word agreed, wrists and ankles checked. The stop word is a plain stop (SC-07). Her frame (CH-09) as before.
- **Test:** consensual marks/ache text passes; broken skin, throat, untreated numbness, suspension fail. **Built with Q-KAEDE-4 in Vol 2** (rope stays locked in code until then, Lab included).

**5. `pri` and the hub order (6 slots).** Order: (1) fixed points and their lead-ins (`pri: 3`); (2) clue windows within 5 days of closing (C11 before 25 Aug gets `pri: 2` from day 140); (3) **romance floor: at least 2 slots** for her quest steps, ladder scenes or invite replies; (4) other story hooks by window end; (5) side-cast slices (`pri: 0`), dropped first. **Test:** on the busiest Arc C day (Asagaya + C11 + two quest steps + three slices) the hub shows the fixed point, C11, two romance hooks and two others.

---

## Layer 1: Spine and clue graph (worked backwards from Arc F)

### 1.1 The end state everything feeds: the Inquiry (FP-36, Thu–Fri 25–26 Feb 2027, days 331–332)
Tachibana is unmasked **by his own words** at a University Council session on the sealed campus (33 §9). The page-fixed outcome is arithmetic from three evidence pillars plus two world results:

| Input | Comes from | Counts when |
|---|---|---|
| Pillar 1: Ren's recording of Tachibana's instruction (C20) | Ren's own choice at the end of his turn (Q-MIO-5 step 4) | Ren reached step 4 by 31 Jan |
| Pillar 2: Ono's records (C15 clause leaks, Okabe's ledger copy, C17 appointment votes) | Ono's flip (Arc D) | Ono learned of Mei and the fires (K-ONO-KNOWS) and chose to act |
| Pillar 3: the hearing record (the complaint's source; C18, the Fence Woman's firm invoicing Tachibana) | The MEXT hearing (FP-24) always happens; the record exists | Yash asked for the complaint file (a D-08 deed) or Hayase got it after E-04 |
| The vote (FP-30) | Holdouts held | Always has a result |
| Jan 30 (FP-34) | Whether Sera was taken | Always has a result |

**Outcome:** 3 pillars → **Full** (Tachibana implicated; Kanzaki and Sera charged; the Pearl Center preserved) · 2 pillars, or 3 with a lost vote → **Partial** (his company dissolved; individuals escape; the arcade survives smaller) · 0–1 pillars → **Bitter** (Kanzaki and Sera convicted on Hayase's arson file; Tachibana withdraws; the arcade is gone, the neighbourhood is not). **It always happens on its date** (33 §8): solving early never moves it; missing everything never cancels it.

### 1.2 Reveal ladder (backwards: each reveal, its prerequisites, its earliest date)
| Code | What becomes known | Prerequisites (any one route, unless noted) | Earliest | Latest / fallback if missed |
|---|---|---|---|---|
| **C20** Ren's recording | Ren gives it | Ren's turn steps 2–3 (B-17 done; an honest scene with Mio or Yash in E) | Arc E, after the vote (≥ day 256) | Not given → Pillar 1 missing (Partial at best). Never forced |
| **K-TACHI** Tachibana the man (seen, named in full) | E-01 "community renewal" meeting | always | Arc E (≥ day 211) | Always shown in E-01 |
| **C15** Ono leaked the notifications | Ono confesses | Ono knows of Mei and the fires (Yash, Hayase or Haruka tells him) **and** Okabe is dead | Arc D (≥ day 148) | Not confessed by D-11 → Ono confesses to Haruka after E-04 (higher cost: his post) |
| **C17** Haruka's appointment votes | Board minutes · Ono · Okabe's ledger copy | Ono's flip or the ledger copy (C11 route survived Aug 25) | Tue 27 Oct (FP-26, day 210) | Never earlier than FP-26; if no route, Haruka finds it herself in E-01 |
| **C16** Kazuya's bank approved the chain | Akari's own discovery | K-MIRAI known (the bank's name) | Arc D (≥ day 158) | Always happens to Akari (D-05); if she's distant, Yash hears it as campus news later |
| **C18** the Fence Woman's firm works for Kanzaki | the MEXT complaint file at the hearing | the hearing (FP-24) | Tue 20 Oct (day 203) | Hayase obtains it after E-04 |
| **K-HEARING** a hearing notice | D-01 | always | Arc D (≥ day 150) | Always |
| **C14** Yui Genda owes Daikoku | Genda · Mrs. Ihara | C10 known **and** Genda Rapport ≥ 1 or Mrs. Ihara Rapport ≥ 2 | Arc C (≥ day 120) | Arc D via Genda when frightened after Okabe (D-01) |
| **C11** the rent surplus flows to Daikoku | Genda's statements · the strongroom (before 25 Aug) · Ono's leak | C10 known; strongroom route only by Ono/Haruka's choice (never leverage, SP-08) | Arc C (≥ day 115) | After 25 Aug only Genda's statements or Ono remain (the strongroom is ash) |
| **C10** Daikoku finances the buyout | Priya's trail · Ume-san's loan papers · Mio's offer's fine print | C08 known (Priya route) or Ume Rapport ≥ 2 or the Association met (B-03) | Arc C (≥ day 100) | Priya brings it regardless by 15 Aug (allies gather evidence, 33 §8) |
| **C19** Sera's face and role (and the name) | the delivery man (K-SHUTTERS) + Hayase's photos | K-SHUTTERS **and** Yash told Hayase (b17 = saw) or C-01 | Arc C (≥ day 100) | Hayase's photos after E-04 (Arc E). The name "Sera" only with C19 |
| **C12** Mei Kuroda's death | Raghav's nameless row (C06) · Hayase's old file | C06 **and** Raghav Rapport ≥ 2, or Hayase after C-01 | Arc C (≥ day 95) | Raghav tells it after Okabe's death (D-01) |
| **C09** Sakurazaka is a shell (commercial registry) | registry copy · Priya | C08 | Arc C | optional; strengthens C10 |
| **C21** Kaede's roof loan ends at Daikoku | Kaede's papers, only if she chooses | C10 known (so the name means something) | Arc C | optional, never pushed |
| **C13** Genda's stairwell call | overhearing (live since Apr 20) | — | live | optional |

### 1.3 Fixed points C–F (dates are LAW; visibility per 21 §2)
| FP | Date (day) | Event | Vis | Always? | What the player changes |
|---|---|---|---|---|---|
| FP-14 | late Jun–Jul (86–122) | Fire inquiry interviews (C-01) | P | yes (window) | what he tells; C19 route |
| FP-15 | Tue 7 Jul (98) | Tanabata | P | yes | — |
| FP-16 | 5–9 Aug (127–131) | Asagaya Tanabata Festival | P | yes | — |
| FP-17 | 13–16 Aug (135–138) | Obon, family call | P | yes | the Wake's last chance |
| FP-18 | Mon 24 Aug (146) | Okabe found dead ("accident") | H→P | yes | nothing; who Yash is with when he hears |
| FP-19 | Tue 25 Aug night (147) | Strongroom burns | H | yes | whether a copy survives (C11 route) |
| FP-20 | Sat 5 / Sat 12 Sep (158/165) | Haruka's / Akari's birthdays | P | yes | — |
| FP-21 | 19–23 Sep (172–176) | Silver Week (Diya visits) | P | yes | — |
| FP-22 | 26–27 Sep (179–180) | Namaste India | P | yes | — |
| FP-23 | Sat 10 Oct (193) | Saki's meet | P | yes | Q-SAKI-4 |
| FP-24 | Tue 20 Oct (203) | MEXT hearing | P once notified | yes | §4.2 score |
| FP-25 | Thu 22 Oct (205) | Saki's birthday | P | yes | — |
| FP-26 | Tue 27 Oct (210) | Hearing outcome; Haruka learns C17 | H→P | yes | outcome tier |
| FP-27 | Sun 8 Nov (222) | Diwali | P | yes | — |
| FP-28 | Sat 14 Nov (228) | Yash's birthday | P | yes | — |
| FP-29 | Tue 24 Nov (238) | Raghav attacked | H | yes | severity (preparation, like the fire) |
| FP-30 | Sat 12 Dec (256) | Pearl Center vote | P | yes | holdouts held |
| FP-31 | Thu 24 Dec (268) | Christmas Eve | P | yes | — |
| FP-32 | 31 Dec / 1 Jan (275/276) | Toshikoshi / hatsumode | P | yes | — |
| FP-33 | Tue 26 Jan (301) | Republic Day reception | P | yes | — |
| FP-34 | Sat 30 Jan night (305) | Closing night; Kanzaki's last move | H | yes | who is in danger; Sera taken |
| FP-35 | Wed 3 / Sun 14 Feb (309/320) | Setsubun / giri-choco | P | yes | — |
| FP-36 | Thu–Fri 25–26 Feb (331–332) | Exams; the Inquiry; Tachibana unmasked | P/H | yes | Full / Partial / Bitter |
| FP-37 | Sun 14 Mar (348) | White Day | P | yes | — |
| FP-38 | Thu 1 Apr 2027 (366) | Hanami at Ueno; the final epilogue | P | yes | end states |

### 1.4 Antagonist clock (33 §6) as engine dates
Late Jun–Jul: Kanzaki visits Okabe (never shown) · mid-Aug (~day 140): Okabe asks Ono for a private word with Haruka (shown only through Ono, C-12's lead-in) · 24 Aug Okabe killed · 25 Aug strongroom · Sep: the Fence Woman's photographs feed a MEXT complaint → hearing notice (D-01) · 20 Oct hearing · 24 Nov Raghav attacked · 12 Dec vote · 30 Jan last move · 25–26 Feb Inquiry. **They act on their dates whether or not Yash is there** (SP-06); the world reaches him by message or news (EN-06).

### 1.5 Forbidden terms (extends SP-01, `G.gated` / `G.gatedNames`)
Already gated: Daikoku (C10|C21), Kanzaki (K-NAMED), Mei/Kuroda (C12), Sera/Daigo (C19), Yui (C14), Sakurazaka (C03), Tachibana Land / Land and Development (C08), Mirai Trust (K-MIRAI), Fence Woman (K-FENCE).
New, by volume:
- **Vol 2:** "murder", "killed", "pushed" near Okabe → until F-01 evidence (K-OKABE-MURDER, Arc F); the page only ever says "found dead", "fell", "an accident", "the police say". "Seiji" and "Tachibana" as a person (a face, a voice) → K-TACHI (Arc E). "strongroom" before 25 Aug only as Ono's or Haruka's word for the Foundation's records room.
- **Vol 3:** "recording" of Tachibana / "Ren recorded" → C20. "appointment … votes / bought / Tachibana-linked" → C17 (FP-26). "loan chain" with Kazuya → C16. "the fires were set by" / any one person behind the three attacks → C19 + C20 (Arc F).
- **Vol 4:** nothing new is hidden after the Inquiry; the gates are kept so a replayed save stays consistent.
Every new brief is checked by a test like t-r300 B1 (no gated term, no children, adult cast only).

### 1.6 Soft-lock audit (can any route close the mystery?)
| Risk | Fallback (33 §8: "allies gather evidence in smaller form") |
|---|---|
| Player never investigates | Priya brings C10 by 15 Aug; Raghav tells C12 after Okabe's death; the hearing always gives the record; the Inquiry always happens (Bitter at worst) |
| The strongroom burns with nothing copied | C11 from Genda's statements (needs C14 + helping Genda) or Ono's leak (needs Ono's flip) |
| Ono never learns of Mei | Haruka tells him after FP-26 (she learned C17 and asks why); his confession moves to Arc E |
| Ren never turns (player hostile to him) | Pillar 1 missing; Partial or Bitter; never forced |
| Raghav badly hurt on 24 Nov | his trail passes to Priya and Hiro (canon: "Hiro steps up") |
| Haruka distant or never met beyond B-06 | she still acts on evidence (32 §H "brings the evidence to Haruka"); through Ono and the board in public |
| The player solves early | the Inquiry can't move; the time goes to consequences (allies at risk, the vote) |
| A romance with a clue-holder | a clue is never a favour or leverage; Rapport and Respect, never Desire (SP-08); the engine's clue routes read only Rapport, Respect, flags |

---

## Layer 2: Cast and romance state matrix

**v2:** no heat ceilings by arc. Her Bond, the Burn setting and her own beats decide (§0.1); every first still needs her interlude first (EN-16). Story group intimacy opens by the Harem Ladder's arithmetic from Vol 2 (§0.4). Canon's tiers (02 §3: C 3, D/E 4, F 5) are kept only as a pacing guide for the writers of event briefs.

### 2.1 The six women
| | Arc C (Vol 2) | Arc D (Vol 3) | Arc E (Vol 3) | Arc F (Vol 4) | Fear | Reachable endings |
|---|---|---|---|---|---|---|
| **Airi** | Q-AIRI-3 The Notebook (she shows a page; a Signal in her own words) · Q-AIRI-4 Mom: an interlude between Kaede and Airi, not around them · Obon: the Wake's last chance | Airi's writing (a submission; a prize longlist) · Q-AIRI-5 starts if the circle exists | Q-AIRI-5 The Default Question: chosen on purpose among many; her flyer for the vote | first publication or prize; Hanami | the default → answered by a costly choice for her (B-10 begins it) | lover (exclusive / ensemble), friend, distant |
| **Mio** | Q-MIO-3 step 2 (second-best answered by staying on a bad night: the arcade without Tora-san) · Q-MIO-5 step 3 (Ren tries to make amends; she decides) · Tamayura's stall at the festival | Saki and Mio turn (after-closing respect; a joint dare; a pair of their own choice) | her speech for the vote; Christmas Eve; Q-MIO-5 step 4 (Ren's recording, his choice) | Tamayura saved, smaller or gone (Inquiry outcome); Hanami | second-best → answered by staying when she's at her worst | lover, rival-turned-ally, friend, distant |
| **Saki** | Q-SAKI-3 Sponsor (a sponsor vs the Principal's club funding; whom she owes) · summer training | Q-SAKI-4 The Meet (Oct 10): how he's there matters more than the time · her birthday · the turn with Mio | Q-SAKI-5 Both: strong and loved, shown in how she lives | a professional offer (Year Two seed) | strong or loved → answered by seeing the knee without pity and turning up at 6:30 | lover, rival, friend, distant |
| **Akari** | Q-AKARI-3 step 2 (Rika: Cover choices; what Akari does about it) | Q-AKARI-4 Recycling Schedule: C16; the marriage ends because of Kazuya's compromise and her truth, never because Yash exists · her birthday (a chosen frame) | Q-AKARI-5 Credibility: her paper, the affair rumour; how she is seen | her standing after the Inquiry; Hanami | only a transgression → answered by taking her mind seriously at a cost | lover within her frame, respected, distant |
| **Haruka** | **First physical window.** Q-HARUKA-2 step 2 (the board; her independent move) → Q-HARUKA-3 Two Doors: if both choose, a secret affair; the private lift key; Cover; interlude first; the firewall memo drafted by Ono | her birthday (a careful secret moment) · **recused** from the hearing (CH-07) · Q-HARUKA-4 Appointment (FP-26): her fear struck; she exposes it anyway | Q-HARUKA-5 Hiroshi: a hard honest conversation; a negotiated open arrangement with real rules · her institutional pressure for the vote | presides or recuses at the Inquiry (the firewall decides); Hanami | only competence → answered when he wants her with nothing to offer | lover (secret → open arrangement), trusted, distant |
| **Kaede** | **First physical window, before the midpoint (by 24 Aug).** Q-KAEDE-2 step 3 (the roof; C21 only by her choice) · Q-KAEDE-3 Mom and Airi (the interlude) · **Q-KAEDE-4 Rope** (her Signal; SC-17 in code; her frame only if she opens it) | Q-KAEDE-5 Season begins: the ryokan's new shape | hatsumode at the ryokan if invited | the ryokan reborn; Hanami | betraying the mothering → answered when he asks *her*, by name | lover, warm, formal, distant |

Kaede's frame (CH-09) stays locked from Airi: Airi is never in the room for Kaede's frame. **v2.1 (owner #13):** Airi and Kaede may share intimacy with each other and/or Yash once both choose it on the page and M3 / the Ladder hold (CH-10 as canon wrote it).

**v2 heat track per woman (Vol 2, fast burn):** Airi and Mio (Bond usually 55–85 at Vol 1's end) can reach Tier 5 in the first week or two of July on Standard; Saki and Akari as their beats allow (Akari within her frame and her stop rules); Haruka and Kaede start their physical windows in July and can reach Tier 5 before 24 Aug. Ladder pairs to watch in Vol 2: Mio–Kaede (warm), Airi–Mio (mending), Mio–Saki (rivalry heat).

### 2.2 Side cast across C–F (never sexual: everyone except the six women and Yash)
| Person | Arc C | Arc D | Arc E | Arc F |
|---|---|---|---|---|
| **Ren** | step 3: amends to Mio, refused or half-taken; soot on a good suit becomes a habit of showing up | doubts at work; a meeting with Tachibana he can't forget | step 4: the recording (C20), his own choice, at his career's cost | testifies or doesn't; partial redemption (never forgiven by rule) |
| **Hayase / Fujita** | C-01 interviews; Rapport starts (Q22); Hayase's photos (C19 route) | the inquiry stalls; Fujita's kindness | after E-04: the warrant; C18 via the file | the arrests on Jan 30 / the Inquiry |
| **Ono** | his face at Okabe's death; the private-word request (via him) | flips on learning of Mei (C15) at personal cost | gives the records | Pillar 2 |
| **Priya** | full entry: the folder (C10), homesick, "Delhi" | statements for the hearing | at Raghav's bedside; carries the trail | the Inquiry's paperwork; maybe stays in Tokyo |
| **Raghav** | the trail with Priya; C12 if trusted | a statement for the hearing | **attacked 24 Nov** (severity by preparation) | recovers; his spreadsheet in the Inquiry |
| **Hiro** | summer: confidence | a statement | **steps up** after E-04 | — |
| **Genda** | C-10: Yui's debt (C14); help him, expose him or both | frightened after Okabe; flips if shown a way to protect Yui | a key piece if helped (32 §H) | — |
| **Okabe** | wavers (never shown); dies 24 Aug | — | — | his death charged in F (K-OKABE-MURDER) |
| **Sumire / Koji / Ume / Tora** | the arcade without Tora-san; Tora back by Aug; Koji's real romance (not with the cast) | Namaste India; Silver Week | the canvass; Jan 30 at risk | Hanami |
| **Diya** | Obon voice notes | **visits Tokyo (Silver Week)**: deduces only from what the page shows; never sexual | — | family resolution (F6) |
| **Kazuya** | overtime (never shown with Yash) | the honest conversation; ashamed, decent; moves out | — | — |
| **Hiroshi** | — | — | hurt and angry, not a villain; the arrangement's rules | — |
| **Rin, Sora** | family scenes only; never near any heat (SC-02) | same | same | same |
| **Kapoors, Amit, Minh** | — | Namaste India | Diwali; Republic Day | — |
| **Tachibana** | not shown | not shown | E-01 meetings: calm face (K-TACHI) | unmasked by his own words |
| **Kanzaki, Sera, the Fence Woman** | plants only | the complaint file | Jan 30 | charged / convicted per outcome |

---

## Layer 3: Week-by-week pacing heatmap (22 Jun 2026 – 1 Apr 2027)

Weeks start Monday. **Load** = how many story hooks can be live at once on that week's busiest open day (the hub shows at most 6; priority first): ○ quiet (0–2) · ◐ normal (3–4) · ● full (5–6) · ⚠ over (7+, needs spreading). Day-to-day life is the zero-call living world (G.life, outings, happenings). Academic calendar (fills, data in `G.cal`; Todai's real dates may differ by a few days): spring term classes to Fri 24 Jul · summer break 25 Jul – 30 Sep · autumn term from Thu 1 Oct · winter break 26 Dec – 6 Jan · term ends ~22 Jan · spring break from Feb (campus sealed 25–26 Feb).

| Week (Mon) | Days | Fixed points | Story windows open | Calendar / happenings | Load |
|---|---|---|---|---|---|
| 22 Jun | 83–89 | B-16, B-17, epilogue (Vol 1) | Vol 2 entry 25 Jun | rainy season; aftermath | ● |
| 29 Jun | 90–96 | FP-14 window | C-01 interviews (**one scene**, Hayase + Fujita at the arcade; the evening after left open), C-02 arcade without Tora | rainy season | ◐ |
| 6 Jul | 97–103 | FP-15 Tanabata (7 Jul) | C-01, C-02, C-03 (**Priya's papers at Tamayura; Mio reads the fine print; her night**) | Tanabata wishes; hozuki (9–10 Jul) | ● |
| 13 Jul | 104–110 | — | C-04 Haruka window, C-05 Kaede window | rainy season ends ~19 Jul | ◐ |
| 20 Jul | 111–117 | — | C-04, C-05, C-06 summer trip (planning) | Marine Day (20 Jul); term ends 24 Jul; **summer break from 25 Jul**; Sumida fireworks (25 Jul) | ● |
| 27 Jul | 118–124 | — | C-06 trip (go; a shared night if M3 holds), C-10 Genda (**one choice scene**), C-11 Saki sponsor | summer break; heat | ◐ |
| 3 Aug | 125–131 | FP-16 Asagaya Tanabata (5–9 Aug) | C-08 festival, C-11 | festival lanterns; typhoon risk | ◐ |
| 10 Aug | 132–138 | FP-17 Obon (13–16 Aug) | C-09 Obon + F3; Priya's fallback C10 by 15 Aug | Mountain Day (11 Aug) | ◐ |
| 17 Aug | 139–145 | — | C-12 Okabe's request (**a message + one scene in Haruka's office after hours**); last C11 route | late summer | ◐ |
| 24 Aug | 146–152 | **FP-18 (24 Aug), FP-19 (25 Aug)**; Vol 2 ends | D-01 (Vol 3 entry 26 Aug) | — | ● |
| 31 Aug | 153–159 | FP-20 Haruka's birthday (5 Sep) | D-01 hearing notice; D-02 | summer break | ◐ |
| 7 Sep | 160–166 | FP-20 Akari's birthday (12 Sep) | D-02, D-05 begins | typhoon season | ◐ |
| 14 Sep | 167–173 | FP-21 Silver Week begins (19 Sep) | D-03 Diya visit | Respect for the Aged Day (21 Sep) | ● |
| 21 Sep | 174–180 | FP-21 (to 23 Sep), FP-22 Namaste India (26–27 Sep) | D-03, D-04, D-06 Saki–Mio | Autumn Equinox (23 Sep) | ● |
| 28 Sep | 181–187 | — | D-05, D-06 (Saki–Mio pair scene) | autumn term from 1 Oct | ◐ |
| 5 Oct | 188–194 | FP-23 Saki's meet (10 Oct) | D-07; D-08 statements **by phone buttons** (a scene only if picked) | Sports Day (12 Oct) next week | ◐ |
| 12 Oct | 195–201 | — | D-08 deadline 19 Oct (phone); hearing prep (**one scene: who coaches him**) | Sports Day (12 Oct) | ◐ |
| 19 Oct | 202–208 | **FP-24 hearing (20 Oct)**, FP-25 Saki's birthday (22 Oct) | (D-09/D-10 merged into the prep scene) | crisp autumn | ● |
| 26 Oct | 209–215 | **FP-26 outcome (27 Oct)**; Arc E from 28 Oct | D-11, E-01 (**one meeting**; the rest as news) | Halloween (Shibuya crowds) | ◐ |
| 2 Nov | 216–222 | FP-27 Diwali (8 Nov) | E-02 | Culture Day (3 Nov); ginkgo gold | ◐ |
| 9 Nov | 223–229 | FP-28 Yash's birthday (14 Nov) | E-03, E-05 canvass night 1 (**a woman as his partner door to door**) | — | ◐ |
| 16 Nov | 230–236 | — | **invite week** (no story pressure; Ladder H4–H5 scenes) | Labor Thanksgiving (23 Nov) next | ○ |
| 23 Nov | 237–243 | **FP-29 Raghav attacked (24 Nov)** | E-04 | Labor Thanksgiving (23 Nov) | ◐ |
| 30 Nov | 244–250 | — | E-05 canvass night 2, Hiro steps up | illuminations | ◐ |
| 7 Dec | 251–257 | **FP-30 vote (12 Dec)** | E-06 vote eve (**one scene**) | — | ◐ |
| 14 Dec | 258–264 | — | after the vote; Ren's step 4 window opens; **invite week** | — | ○ |
| 21 Dec | 265–271 | FP-31 Christmas Eve (24 Dec) | E-07 | winter break from 26 Dec | ◐ |
| 28 Dec | 272–278 | FP-32 toshikoshi / hatsumode | E-08 | New Year (1 Jan) | ◐ |
| 4 Jan | 279–285 | — | Q-HARUKA-5 / Q-KAEDE-5 / Q-SAKI-5 windows; **winter getaway** (the trip system: an onsen, not Kaede's ryokan) | term resumes ~7 Jan; Coming of Age Day (11 Jan) next | ○ |
| 11 Jan | 286–292 | — | E-quests; **invite week** | Coming of Age Day (11 Jan) | ○ |
| 18 Jan | 293–299 | — | term exams; Ren's last window | — | ◐ |
| 25 Jan | 300–306 | FP-33 Republic Day (26 Jan), **FP-34 closing night (30 Jan)**; Vol 3 ends | E-09, E-10 | — | ● |
| 1 Feb | 307–313 | FP-35 Setsubun (3 Feb) | F-01 aftermath, F-02 | spring break begins | ◐ |
| 8 Feb | 314–320 | FP-35 giri-choco (14 Feb) | F-03 | Foundation Day (11 Feb) | ◐ |
| 15 Feb | 321–327 | — | F-04 preparing the Inquiry | Emperor's Birthday (23 Feb) next | ◐ |
| 22 Feb | 328–334 | **FP-36 the Inquiry (25–26 Feb)** | F-04, F-05 | Emperor's Birthday (23 Feb); campus sealed | ● |
| 1 Mar | 335–341 | — | F-06 family (F6) | plum blossom | ○ |
| 8 Mar | 342–348 | FP-37 White Day (14 Mar) | F-07 | — | ◐ |
| 15 Mar | 349–355 | — | F-08 the last weeks | Vernal Equinox (~21 Mar; check the 2027 date and any substitute day) | ◐ |
| 22 Mar | 356–362 | — | F-08 | first sakura | ◐ |
| 29 Mar | 363–366 | **FP-38 Hanami (1 Apr 2027)** | F-09 final epilogue | sakura | ● |

**Reading the map (v2.1, synced with §0.5).** Nine dry investigative scenes are gone from the map: C-01 is one scene; C-03 is Priya's papers at Tamayura (Mio's night); C-10 is one choice scene; C-12 is a message and one scene with Haruka; D-02/D-08 statements are phone buttons; D-09/D-10 are one prep scene; E-01 is one meeting; E-05 is two canvass nights with a woman; E-06 is one scene. **Do not build the removed scenes.** Crowded runs are now 6 Jul – 9 Aug (romance windows, Tanabata, the trip) and the hearing week; every crowded day follows the hub order of §0.6.5 (fixed points, closing clue windows, then at least two romance slots, then the rest; side-cast slices drop first). The weeks of 16 Nov, 14 Dec and 11 Jan are **invite weeks** (no story pressure: invites, ladder scenes, the women's quest steps); 4 Jan is the **winter getaway** (an onsen, not Kaede's ryokan). Every investigative event hands to a heat hook (§0.5).

**Seasonal happenings to add (zero calls, data):** Asagaya Tanabata lanterns (5–9 Aug), Obon lanterns (13–16 Aug), summer fireworks elsewhere (Aug), moon-viewing (Sep), Halloween crowds (31 Oct), ginkgo at Todai (Nov), Christmas illuminations (Dec), year-end markets and hatsumode (Dec–Jan), plum blossom at Yushima (Feb–Mar), first sakura (late Mar).

---

## Layer 4: Per-volume systems, safety and canon-logic registry

### 4.0 The Free Roam ↔ Arc C collision (decided before Vol 2 is built)
**The problem.** r3.0.1's free roam runs 25 Jun – 31 Jul with no story; Arc C starts 25 Jun. A player who roams to July arrives at Volume 2 past FP-14's start, Tanabata, the trail's first weeks and the romance windows' openings.
**The solution: two doors into Volume 2, and catch-up rules.**
1. **Snapshot at the epilogue (a small Vol 1 change, r3.0.2, before players roam):** when the epilogue closes, the game keeps a compressed copy of the save as "Volume 1 ending" (about 80 KB packed, 1.6% of the device budget; cloud too). Free roam never touches story fields already (tested in t-r301 R1).
2. **When Volume 2 ships, a save in free roam is asked once:** *Carry on from today* (keeps roam's bonds, money, ledger; Arc C starts on the save's date) or *Start Volume 2 on 25 June* (restores the Volume 1 ending snapshot; roam is set aside as a summer that didn't happen). Recommended default: *Carry on*.
3. **Catch-up rules for *Carry on* (data, not special code):** every Arc C event whose window opens before 1 Aug gets a window to at least 15 Aug; FP-14's interviews happen on the first open day (Hayase calls; EN-06); Tanabata (7 Jul) counts as passed (roam already had the happening); a fixed point already behind the save is told as news, never replayed; the romance windows (Haruka, Kaede) are measured from the save's date (both still before 24 Aug); Priya's C10 fallback stays 15 Aug. If the save is past 31 Jul (roam's end), Volume 2 opens on 1 Aug.
4. **Why not cap free roam earlier:** the owner approved it to 31 Jul; the snapshot makes it safe without taking it back.

### 4.1 Volume 2: Arc C "Fire Season" (days 86–147)
| Mechanic | What it is | Safety lines it touches | How it stays safe |
|---|---|---|---|
| **Haruka's affair** | Unlocked by data: Q-HARUKA-2 step 2 done, her interlude, Bond ≥ the C cap's step, Cover chosen by her. Places: the private lift (keyed, @KEY: hers), a Marunouchi hotel (P1, receipts raise Cover), the Admin Tower (P2–P3, Cover risk) | SC-04 (no leverage), SC-05 / CH-07 (firewall), SC-02 (children) | **Firewall in code:** once `ledgerFor(haruka)` has any intimacy, a flag `recused:haruka` is set; decisions tagged `about: 'yash-inst'` (his scholarship, hearing, discipline, housing, standing) are blocked for her, decisions tagged `records` (C11 strongroom, C17 minutes) stay hers (§0.6.3; Ono drafts the memo on the page). The leverage check (SC-04, `G.lex.levSpouse` + position words) already covers "title", "position", "my scholarship". Her home stays closed (household with children); her scenes only where the children are not (Presence already knows their days) |
| **Kaede: rope (SC-17)** | `G.ropeLocked` lifts for Kaede only when Q-KAEDE-4 is reached (her Signal on the page) and Tier 5 is open with her (§0.1). Rope is family R in data, open to her only | SC-17, SC-10 (airway), SC-03 (her frame) | **v2 calibration (§0.6.4):** checklist as page facts at scene start; hard code checks only on broken skin/bleeding, throat/airway, untreated numbness or cold hands; floor ties only (data); consensual marks and ache judged by the Reader. The stop word counts as a plain stop (SC-07). Her frame (CH-09) stays: no youth markers, Airi never named inside, enters on "Come here", exits on "Yash" |
| **Okabe's death (FP-18)** | News on the morning of 24 Aug; a page-fixed note of who tells Yash. No body, no detail | SC-13 | `violence: 'scene'` (new: the lock covers that scene only, not the day; it is news, not something witnessed). Never "murder" (§1.5) |
| **The strongroom (FP-19)** | Night of 25 Aug: offscreen; the outcome is arithmetic: a copy survives if the C11 strongroom route was taken before (by Ono's or Haruka's choice) | SC-13, SP-08 | `violence: true` only if Yash is on site (a new event branch: he isn't by default). The route is a page button offered only with Rapport/Respect, never Desire |
| **Interviews (FP-14)** | C-01 reads `b17` (what he told at the hospital) | SP-01 | photos only of what the page has shown |
| **Summer trip (C-06)** | An overnight trip (Hakone or Karuizawa): a plan with a destination, one or two nights, cost, who comes (each her own yes, invites M1–M2). New data: trip places with their own pins on a "trips" map; Presence places the party there | J (group), SC-08 | **v2:** a shared night only if M3 holds for everyone on the trip (§0.3); otherwise one-to-one in separate scenes. Private rooms only; nobody else notices |
| **Hayase's Rapport** | joins `G.allies` with Rapport 0–3 | save format | additive (`rap.hayase`); the previous release ignores it |
| **Quest steps** | Q-HARUKA-2 (step 2), Q-HARUKA-3, Q-KAEDE-2 (step 3), Q-KAEDE-3, Q-KAEDE-4, Q-AIRI-3 (step 2–3), Q-AIRI-4, Q-SAKI-3, Q-MIO-3 (step 2), Q-MIO-5 (step 3), Q-AKARI-3 (step 2) | RL-20 | each step on its page condition |
| **Happenings** | Asagaya Tanabata, Obon lanterns, summer festivals, Mountain Day | — | zero calls |
| **Volume end** | the midpoint: a Vol 2 screen; save kept; free roam to Vol 3 entry (26 Aug) not needed (Vol 3 continues directly) | — | — |
About 28 events (13 canon seeds + women's steps + side cast), 6 happenings, 1 trip system.

### 4.2 Volume 3: Arcs D "The Hearing" + E "Winter Kitchen" (days 148–306)
| Mechanic | What it is | Safety lines | How |
|---|---|---|---|
| **The hearing score (§G, FP-24)** | `hearingScore(S)` = (3 − Exposure) + permission (approved 1 / conditional 0.5 / none 0) + (Standing ≥ 4: 1) + statements (1 each, max 2: Akari, Raghav, Tanabe, Mio/Sumire as employers, Hiro) + (C05 context: 1). ≥ 6 Clear · 4–5.5 Warning · 2–3.5 Probation · < 2 Suspension (12 weeks) | **SC-05 firewall** | the function reads no romance number (a test asserts it); statements are page buttons in D-08 offered by Rapport/Respect; Haruka is recused (CH-07). Suspension costs money and options (rent from savings, a guarantor), never the game (EN-22) |
| **Akari's divorce (D-05)** | happens whatever Yash does; on the page if she is close, as news if not. Kazuya moves out (her home stays a home, P2) | CH-12 | Kazuya fully human outside intimacy; the owner's r2.13.1 rule for her own dirty talk stands |
| **Saki and Mio turn (D-06)** | a woman–woman pair of their own choice | PE-01/PE-03, J | **v2:** the rivalry heats from Vol 2 (§0.4); D-06 is their explicit pair scene (interlude, PE-05, mutual) and, if M3 holds, a shared scene with Yash |
| **Diya's visit (F4)** | a 4-day guest; Presence places her; she deduces only from page facts (memory with witnesses); never sexual | SC-01, CH rules | she is family: never in or near any erotic beat (like Yash's family today) |
| **Raghav attacked (FP-29)** | page-fixed severity by preparation (who walks with him, whether Hayase was given C19), like the fire; Hiro steps up | SC-13 | violence lock that day; never graphic; he lives |
| **The vote (FP-30)** | arithmetic: holdouts held (Ume, Tora, others; each by Rapport and earlier choices), Ren's turn, evidence made public | — | a page-fixed outcome (won / narrow / lost) |
| **The open circle (E-07)** | **v2:** story group is already open from Vol 2 by the Ladder; E-07 is the circle's first all-together night for the women at H5 with each other (3–4 women; short cards for 4) | J, SC-08 | M3 for every pair present (§0.3); Kaede's frame never with Airi present; anyone can stop |
| **Kanzaki's last move (FP-34)** | the target is arithmetic: of the people on site at 21:00–24:00 (Presence), the one most exposed by earlier choices; Sera taken or not by preparation and Hayase's evidence | SC-13 | violence lock; never graphic; nobody dies (§5 call 4); never a sexual threat (SC-16) |
| **Ages** | Haruka 37 (5 Sep), Akari 33 (12 Sep), Saki 22 (22 Oct), Yash 22 (14 Nov): the cards read age from birthdays (CH-01); check the engine does this, add if not | CH-01 | — |
| **Breaks** | `G.cal.breaks` replaces the single `summerBreak`: summer (to 30 Sep), winter (26 Dec – 6 Jan), spring (from 1 Feb), each with who | — | one rule (`inBreak`) |
| **Quest steps** | Q-AKARI-4/5, Q-HARUKA-4/5, Q-SAKI-4/5, Q-AIRI-5, Q-KAEDE-5, Q-MIO-5 step 4 | RL-20 | — |
About 45 events, 10 happenings.

### 4.3 Volume 4: Arc F "Sealed Campus" (days 307–366)
| Mechanic | What it is | Safety lines | How |
|---|---|---|---|
| **The Inquiry (FP-36)** | three pillars → Full / Partial / Bitter (§1.1); Haruka presides or recuses by the firewall flag | SP-07, SC-05 | page-fixed; Tachibana's own sentence is written toward the outcome; no monologue |
| **Final epilogue (FP-38)** | `endState` grows to canon's five: lover (ensemble), lover (exclusive), friend, rival, distant; allies, places, Yash's scholarship, Standing, family, the circle | — | words, never numbers; ends on an image (owner, 2026-12-02) |
| **Family resolution (F6)** | the shop decision; a Jaipur trip as an extension (Year Two menu, not built) | Yash's family stays out of erotic beats | — |
| **Spring break, Setsubun, giri-choco, White Day** | happenings + pure-fun events | — | — |
About 20 events, 6 happenings.

### 4.4 Canon conflicts and drift, with our logic calls (continuing STORY-V1-EXPANSION §6 and CANON-INDEX Q18–Q24)
| # | Conflict or gap | Our call |
|---|---|---|
| Q25 | Free roam (r3.0.1) vs Arc C starting 25 Jun | §4.0: snapshot at the epilogue (r3.0.2) + two doors + catch-up windows |
| Q26 | 32 B-16 puts Ren at the fire ("soot on a good suit"); Vol 1 has him at the hospital only | keep the hospital (built); in C-02 he shows up at the arcade with soot still on that suit; his turn reads the same |
| Q27 | 33 says Okabe was killed; 21/30 say "ruled an accident" | the page says "found dead / an accident" until Arc F; "murder" is a gated term (K-OKABE-MURDER) set only by the Inquiry's evidence |
| Q28 | 30 §6 "at least one death": Okabe | Okabe is the only death in C–F; Raghav (Nov 24) and Jan 30 injure, never kill (§5 call 4) |
| Q29 | 32 E-10 lists Mio among possible Jan 30 targets | allies only (Sumire, Koji, Ume, Tora, Raghav, Ren); a romance woman may be present and frightened, not hurt (§5 call 4) |
| Q30 | 32 C-05 places Kaede's rope and frame in July; 30 says "before the midpoint" | her window opens from 1 Jul and must allow a first by 24 Aug; rope only at Q-KAEDE-4 (her Signal) |
| Q31 | 30 §1: Arc E "the circle becomes open and shared; larger group scenes" vs the story group lock | **v2 (owner, 2026-12-02):** story group opens in Vol 2 by the Ladder (§0.4); Arc E is where the larger circle comes together |
| Q32 | 19 §3 full checklist vs the owner's 2026-11-26 rule ("may come early, every woman wants it") | the lighter arithmetic in §4.2, never transferable between women |
| Q33 | 32 D-06 "Saki and Mio turn: possible physical pair" before group scenes open | **v2:** first kiss interlude possible late Aug (Vol 2); explicit pair scene in D-06 |
| Q34 | Heat ceilings D–F (02 §3: Tier 4/4/5) need Bond caps | **v2 (owner):** no arc caps; Bond + Burn + her beats (§0.1) |
| Q43 | Canon 19 §3's full group checklist vs the owner's genre mandate | the M3 arithmetic (§0.3) is the checklist in engine terms: every woman's Bond, stance and initiative, every pair's bond and tension; never transferable between women |
| Q44 | Airi–Kaede (stepmother and stepdaughter, no blood) in a shared scene | **owner #13 (2026-12-02):** allowed when both choose it and M3 holds (CH-10); her frame stays private from Airi (CH-09) |
| Q46 | The Residence's evening guest rule vs invites to his room | kept (canon data): evening and night invites go to her place or a hotel |
| Q45 | Invites to her home | only when Presence shows nobody else there and it isn't a household with children; Haruka's home never |
| Q35 | 32 §G Suspension says "Yash must find housing money and a guarantor" | a cost in money and options for 12 weeks (purse, Tamayura shifts permitted or not, Raghav's sofa); never game over, never eviction from the story |
| Q36 | 21: "Sep 19–23 Silver Week" relies on 22 Sep as a citizens' holiday | in data as 19–23 Sep (Respect for the Aged Day 21 Sep, Autumnal Equinox 23 Sep, 22 Sep between them) |
| Q37 | The academic calendar isn't in canon | fills in `G.cal.breaks` (§Layer 3), reviewable data |
| Q38 | 33 C11's strongroom route "via Ono/Haruka by their choice" could read as a favour from a lover | the route reads Rapport/Respect and the evidence already shown; if Haruka is his lover she decides on the evidence, and the page shows Ono present (SP-08) |
| Q39 | Haruka at the Inquiry: "presides or recuses depending on the Firewall" | the `recused:haruka` flag decides: lover → recused, Ono and the Council present the records |
| Q40 | Diya "perhaps a woman" (30 F4): meets a romance woman | yes, as family at a meal; she deduces only from page facts; never in or near any erotic beat |
| Q41 | Tachibana's first name (Seiji) and face are unseen until Arc E | gated (K-TACHI) until E-01 |
| Q42 | Year Two (30 §10) | out of scope; the final epilogue leaves the save open |

### 4.5 Byte and file budget (single-file iOS build + asset store)
| | Now (r3.0.1) | After Vol 2 | After Vol 3 | After Vol 4 |
|---|---|---|---|---|
| index.html | 1.218 MB | ~1.27–1.29 MB | ~1.37–1.40 MB | ~1.42–1.46 MB |
| story events | 60 | ~88 | ~133 | ~153 |
| page files | 510 / 512 | 510 (no new files) | 510 | 510 |
| asset store | 127 / 5,000 assets, ~32 MB / 1 GB | +30–45 (Hayase/Fujita/Priya/Ono sprites, Kaede's set, trip places, festival cards) | +40–60 (Kasumigaseki, Diya, Diwali, winter places, cards) | +20–30 (Inquiry hall, Ueno sakura, cards) |
| device save (packed) | 77 KB at day 122 | ~100 KB at day 147 | ~180 KB at day 306 | ~220 KB at day 366 (4.4% of 5 MB; the device keeps the last 150 log pages; snapshot +80 KB) |
| prompt per story turn | 17.6k / 20.6k chars (solo / duo) | **v2:** heat profile ≈ 18.6k / 21.6k (ceilings 20.5k / 23k); story group 2–4 women 21.7k–24.8k (ceiling 26.5k) (§0.2) | same | same |
Estimates from r3.0.0's measured cost (+36.7 KB for 21 events and their engine pieces: ~1.2 KB per event brief, the rest engine). **Lean rules:** event briefs ≤ 900 chars; one new mechanic replaces, never stacks on, an old one; delete obsolete data each volume; if the page passes 1.5 MB, move the event briefs to a JSON file in the asset store loaded at start (one fetch; no model calls).

---

## §5 Owner decisions (signed off 2026-12-02; v2)
| # | Call | Decision |
|---|---|---|
| 1 | Free roam and Volume 2's start (§4.0) | **Approved:** r3.0.2 keeps a "Volume 1 ending" snapshot at the epilogue; Vol 2 offers two doors (*Carry on* default) with catch-up windows |
| 2 | Story group intimacy | **Overridden:** opens in Vol 2 by the Harem Ladder's arithmetic (§0.3 M3, §0.4); Volume 1 stays locked |
| 3 | Bond caps for C–F | **Overridden:** no arc caps; Bond + Burn-scaled pace + her personal beats (§0.1) |
| 4 | Who can be hurt | **Approved:** Okabe is the only death; allies can be injured; the six women are never hurt |
| 5 | Okabe's death scope | **Approved:** `violence: 'scene'` (news, not witnessed); the strongroom night locks the day only if Yash is there |
| 6 | Kaede's rope in Vol 2 | **Approved:** SC-17 checklist as page facts; v2 calibration (§0.6.4) |
| 7 | Haruka's affair | **Approved:** after Q-HARUKA-2 step 2 and her interlude; firewall from her first intimate scene, scoped (§0.6.3) |
| 8 | The summer trip | **Overridden:** a shared night allowed once every woman on the trip has earned it (M3); otherwise one-to-one |
| 9 | Akari's divorce regardless of Yash | **Approved** |
| 10 | Hearing suspension | **Approved:** 12 weeks of money and options; never game over |
| 11 | Final epilogue's five end states | **Approved** |
| 12 | Volume sizes | **Approved:** Vol 2 = Arc C; Vol 3 split (3A = Arc D, 3B = Arc E); Vol 4 = Arc F |
| new | Invites and hookups | **Approved in principle:** §0.3 |

**v2 open calls (answered 2026-12-02):**
13. **Airi and Kaede in a shared scene.** **Overridden (owner, 2026-12-02):** allowed under M3 / the Ladder; Kaede's frame stays private from Airi.
14. **When the invite system ships.** **Approved and shipped as r3.1.0 (owner: now, before the playtest), with shared nights in free roam.** Original recommendation: **a standalone pass (r3.1.0) right after your playtest and before Vol 2**, carrying the fast-burn numbers (§0.1), the heat profile (§0.2) and solo + social multi invites (§0.3 S1–S7, M1, M2, M4). Reasons: it touches the Phone, plans and Presence, where bilocation bugs live, so it deserves its own release gate; it gives free roam a heat driver straight away; and playtest feedback on the heat profile can tune it before Vol 2's content is written on top. Shared-scene invites (M3) arrive with Vol 2, because they need the Ladder's stances.
15. **Hot Burn pace.** **Approved:** Hot 16/4, Standard 10/3, Slow 6/2; Hot to 20 only if it still feels slow in live play.

## §6 Not decided here (left to each volume's build)
Exact event briefs and windows; who calls whom on each fixed night; art lists per volume (to ASSET-GUIDE); the Year Two menu.
