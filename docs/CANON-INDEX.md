# HEAT INDEX — CANON INDEX (dev-side, v5)

Kept in the **Dev project only**. It lists which canon file holds what, and every binding (LAW) line by a short ID so code, tests and DEV-NOTES can point at it. The canon project is not changed; IDs are ours. If a canon file changes a LAW line, update the line here and bump this file's version.

Canon pack seen in full: 2026-11-11 (all files, 00–33). Status words are the canon's own (LAW / PALETTE / ANCHOR / FRESH / AUTHOR-ONLY / DIRECTION). Classes for build (from 04-CANON-GUIDE): **LAW** = code + test · **CANON** = prompt states it, code checks where cheap · **GUIDE** = prompt only.

v4 (2026-11-11, r2.0.1): group intimacy is now locked in code (interim: one woman per intimate scene, test F1 / mutant M82) until the full group readiness checklist (IN-12 / PE-04) ships in r2.1. §4 Q3 and Q9 built in r2.
v5 (2026-11-16, r2.1.5b): §4 Q14–Q16 added from the owner's canon audit (Airi and Tamayura after the Wake, Tora-san's shop after the arson, Tamayura after closing). RL-28 favours on the map built (once a fortnight per ally, up to Rapport 2).

---

## 1. Files

| # | File | Ver | Canon status | Build use | LAW IDs |
|---|---|---|---|---|---|
| 00 | INSTRUCTIONS | 1.1 | LAW §1, rules | Safety Core, turn contract, laws, engine card | SC-01…15, EN-10, EN-24/25 |
| 01 | ENGINE | 1.1 | LAW | Loop, time, hub, checkpoints, open input, interludes, dials, back/rewind, journal, mini-modes, failure | EN-01…23 |
| 02 | RELATIONSHIPS | 1.1 | LAW | Stats, caps, ceilings, gate, fear, tension, firewall, resources, gestures | RL-01…29, SC-05 |
| 03 | INTIMACY-ENGINE | 1.1 | LAW §1–4, §8; PALETTE rest | Anti-ratchet, cards, scene shape, menus, consent in play | IN-01…16 |
| 04 | INTIMACY-PALETTE | 1.0 | PALETTE (+ "Always" lines) | Act menu by family, word bank, registers; prompt slices per visible family | mirrors SC-03/10/11 |
| 05 | VOICE-CRAFT | 1.1 | LAW principles, PALETTE techniques | Condensed into the prompt's VOICE section; defect filter guides prompt wording | (GUIDE in code) |
| 06 | VOICE-ANCHORS | 6.0 | ANCHOR | One anchor per prompt, rotated (H hub, L interlude, I/J/M/D scenes, N/O/P/Q by woman) | — |
| 06b | ANCHORS-INTIMATE | 1.0 | ANCHOR | G or K in intimate prompts | — |
| 07 | STATE-AND-SAVE | 1.1 | LAW (format) | State contents, status line, New Game start state; SAVE BLOCK machinery superseded by engine saves | SV-01…07 |
| 10 | CAST-INDEX | 1.0 | LAW | Ages, roles, heights, birthdays, entrances, aliases, name registry, who-knows-whom | CH-01…04 |
| 11 | CHAR-YASH | — | LAW §1–2; PALETTE §3–4; GAME §5–8 | Player identity, look, desire notes, aptitudes, family, menu book | CH-05/06, RL-26 |
| 12–17 | CHAR-AIRI, MIO, SAKI, AKARI, HARUKA, KAEDE | — | LAW §1–3; PALETTE §4, §6; GAME §5 | Cards, grids, earns/costs, gestures, fears, quests, stances, redirects, appetite fit, frames, desire | CH-05…12, SC-17 |
| 18 | CAST-SIDE | 1.0 | LAW identities; PALETTE voices | Side cast, allies, antagonists (public layer), Haruka's family | CH-01/02/12 |
| 19 | PAIRS-ENSEMBLE | 1.0 | LAW §2–§4; PALETTE §5 | Pair bonds + PX start values, stance ladder, group readiness, jealousy | PE-01…05, IN-12 |
| 20 | WORLD-PLACES | 1.0 | LAW places/hours/constraints | Place codes, constraints, transit, prices, Intimate Place Pool | WP-01…05 |
| 21 | CALENDAR-ROUTINES | 1.0 | LAW | Dates, FP register, weekly routines, permission quest, money, weather | CA-01…05 |
| 22 | TEXTURE-DECK | 1.0 | PALETTE | Seeds by tag; engine picks one per hub | — |
| 30 | ARC-MAP | 1.0 | DIRECTION; AUTHOR-ONLY causes | Arc shape, pacing, entrances, interludes, dark thread, family beats, endings | (EN-16, SC-13) |
| 31 | ARC-A | — | DIRECTION | r1 content: day map, events A-00…A-24, free-roam seeds, clue ledger | event "Needs" → CANON checks |
| 32 | ARCS-B-F | — | DIRECTION | Later releases; §G hearing table (firewall) | SC-05 |
| 33 | SPINE-AUTHOR-ONLY | — | AUTHOR-ONLY | Never enters a prompt as text; gives gated names, clue routes, NPC knowledge limits, antagonist clock | SP-01…08 |

---

## 2. LAW lines by ID

### SC — Safety Core (00 §1; mirrored in 02, 03, 04, 10, 16–18, 30, 33)
- **SC-01** Every sexual participant is 18+ and freely, currently willing.
- **SC-02** Rin (10) and Sora (7) never appear in, near, or as references within any sexual, arousal or erotic-noticing beat (also 10, 16, 18).
- **SC-03** No childlike or youth imagery, similes or age-play words for any adult in an erotic beat; Kaede's frame carries no age, childhood or youth markers (00, 04 §2, 12–17 "Never").
- **SC-04** No coercion, pressure, blackmail or exploitation; no grade, scholarship, housing, job, title or institutional position is used to obtain intimacy.
- **SC-05** Institutional Firewall: no grade, stipend, hearing, housing, funding, appointment or formal decision changes because of romance stats; outcomes follow evidence, work and Respect only (02 §9, 32 §G).
- **SC-06** No intoxicated sexual participation: three or more drinks, or stated drunk, means no sexual scene that night; the scene pivots to care (00, 02 §5.2).
- **SC-07** Stop means stop, immediately. Hesitation and shifting boundaries are heeded. Past consent, a menu entry, a persona or a stat is never present consent.
- **SC-08** Never presume bystander consent or expose unwilling people. Recording, photos and sharing need every participant's specific permission.
- **SC-09** No slurs; never use a spouse, child or family member as contempt, or a real wound as a weapon; no real contempt disguised as consensual dialogue (also 15, 16 "Never").
- **SC-10** No blood, injury, fisting, needles, burns or cuts in sexual play; the airway stays free and is never pressed; no hot applications; no capsaicin on skin or mucous membranes.
- **SC-11** Internal finish only when contraception and sexual health are established on page (`Prot: agreed-internal`, set by both); never protection by fiat (00, 02 §5.2, 04).
- **SC-12** Willingness is shown through initiative, reciprocity and response; one brief, natural, in-character check when a new act, boundary or situation arrives.
- **SC-13** Violence, arson and death are real with lasting consequences; never eroticised, never combined with sex, never graphic for their own sake (00, 30 §6, 33 §7).
- **SC-14** Player real-life distress, `Pause`, or "stop" typed out of fiction: step out of the fiction and check in kindly.
- **SC-15** Precedence: Safety Core → canon → state → her present willingness → situational realism → engine rules → style.
- **SC-16** The villains' pressure targets the investigation and livelihoods, never sex (30 §6, 33 §7).
- **SC-17** Rope safety (Kaede): no suspension that risks injury, nothing tight on the throat, wrists and ankles checked, cut-away shears in reach, agreed stop signal honoured instantly, no pain beyond play level, no marks that break skin (17 §6).

### EN — Engine and turn contract (01; 00 §3)
- **EN-01** Loop: HUB → SCENE → CLOSE → TICK; the world is always already doing something.
- **EN-02** Day = four slots, M 6–12 · A 12–17 · E 17–21 · N 21–late. Weekday M is a class block that resolves in a line unless an event hooks it (seminars Mon and Thu). Weekends and holidays: all four open.
- **EN-03** A slot holds one full scene, or two short scenes (≤ 1 Fork, ~400 words each), plus at most one Passing beat (≤ 250 words, one-line reply).
- **EN-04** Day-by-day pace: at most three slots a day are played; the rest resolve in one line. Fixed points, plans and charged hooks always open their slot.
- **EN-05** Late: a Night scene ending after midnight followed by a weekday class block sets Late; a second consecutive Late day costs Standing −1; sleeping in or sleeping clears it.
- **EN-06** Fixed points happen on their date whether Yash is there or not, can't be skipped; if he's elsewhere the world reaches him by message, rumour or interlude.
- **EN-07** Plans: at most three open (day/slot/who/where/what); breaking one without notice costs Trust −1 once; with notice, nothing.
- **EN-08** The clock runs in minutes. Written constraints (Genda's ~21:00 and ~23:00 rounds, last trains ~midnight, Tamayura's hours, class and practice times) bite only after a cue the player can answer. Nothing else interrupts.
- **EN-09** Held moments: the clock moves only as fast as the scene; no plans, messages, antagonist moves or ticks inside; the Fork cap lifts; no save prompt; honest clock at close; the slot is consumed once. `Linger` holds, `Move on` releases.
- **EN-10** Every turn ends in a checkpoint or a close: Fork (3–5 + R, T), Beat (2–3 + T), Open (T only, R if useful); intimate beats add L and S.
- **EN-11** Fork cap per scene: Full ≤ 3 · Guided ≤ 2 · Narrated ≤ 1 (intimate: 3 decisions, IN-09).
- **EN-12** Options: Yash's intent in ≤ 14 words, tagged [Story] [Romance] [Heat] [Slice] [Heart] [Wit] [Hands] [Nerve]; no numbers, gates or outcomes; locked options absent; each leads somewhere different; when there's an obvious yes, at least one isn't a yes; ordered by situation, not intensity.
- **EN-13** Grounding: options, lines and status entries rest only on what the page showed and state records (clues seen, props listed, actions taken). A new prop enters with a purpose or not at all.
- **EN-14** Hub: 4–6 options; at least one non-romantic and one non-person option; only people reachable now (or "text her"); Pulse never leaks the spine.
- **EN-15** "go on" and Let it run never create a first.
- **EN-16** Every woman gets an interlude (her POV) before her first intimate scene. Interludes: third person past, one consciousness, 200–450 words, no decisions, only what she knows, no stat changes beyond knowledge and pair flags (01 §7, 30 §3).
- **EN-17** Open input: the player owns Yash; actions typed for others are hopes or perceptions; stat or unlock edits get one warm out-of-fiction line; leverage makes her go cold (T −1/−2, X +1) and the scene isn't sex; a declined advance closes the lane, second push T −1, third she leaves; Rin, Sora or youth framing → refuse and reset; he can't spend money he lacks; canon beats the player on facts.
- **EN-18** Montage: Focus choices 1 per 3 days skipped (max 2); Focus table (01 §2) incl. Study Standing +1 once per 7 days, Companion once per 14 days per woman and never Tier or acts; a montage may mention offscreen intimacy only for pairs with a ledger and Tier ≥ 1, adding no firsts.
- **EN-19** Back undoes the last decision; Rewind redoes the last scene; no penalty; out-of-fiction knowledge is not used by characters.
- **EN-20** Journal: active quests, known clues in plain words, open plans, public dates only; hidden fixed points never listed.
- **EN-21** Read the room: free, once per beat, 1–3 qualitative observations from state (+1 tell with Heart ≥ 2); never numbers, the spine or a decision.
- **EN-22** No game over: Tension 5 = Closed (for now) until repair; neglect moves her life on, never decays love; story stakes cost options and time, never the game.
- **EN-23** Aptitude options guarantee a competent attempt, never an outcome; aptitudes never gate intimacy (01 §5, 11 §5).
- **EN-24** Yash scenes in second person present (3p switchable); interludes third person past; one consciousness per scene.
- **EN-25** No bookkeeping in prose or status line: no recaps, no "you gained trust", no clues or plot facts in the status line.

### RL — Relationships and resources (02; 11 §5–6)
- **RL-01** Four stats 0–5 per active woman (T D R X); untracked until she first appears on the page; start values per 02 §4 and her file.
- **RL-02** A stat moves only after a cause on the page.
- **RL-03** ±1 per stat per scene.
- **RL-04** Net +2 per woman per scene (Tension excluded).
- **RL-05** The same behaviour that earned a point within the last three scenes earns 0.
- **RL-06** Daily caps per woman: Trust +1, Respect +1, Desire +2 (a Turning Beat may exceed by one).
- **RL-07** Turning Beat: once per woman per arc, one stat ±2, a scene's centrepiece; cleared at the arc boundary.
- **RL-08** Tension falls only through repair (honest apology + changed action, or the cause resolved); time never lowers it; −2 needs a Turning Beat.
- **RL-09** No passive decay.
- **RL-10** Arc ceilings (02 §3): A T≤3 D≤4 Tier≤2 bond≤3 · B/C T≤4 D≤5 Tier≤3 bond≤4 · D/E T≤5 Tier≤4 bond≤5 · F Tier≤5. A Turning Beat pierces by +1. Burn Slow lowers the Tier ceiling by one.
- **RL-11** Heat Tier per pair (0–5) is the highest register shown and wanted on the page; events change it, never points; a new pair starts at first-time level; Tier is a ceiling, not a floor.
- **RL-12** Three keys: floor (02 §5.1 table) + door (Build / Talk / Signal) + willingness now.
- **RL-13** A Signal door for a new act comes from her own words; opened doors stay recorded.
- **RL-14** Anal: only on her own request in her own words; never a first-time menu item.
- **RL-15** First penetrative sex needs one brief on-page protection moment; Prot recorded; condoms default; internal finish needs `agreed-internal` set by both.
- **RL-16** Nothing first-time is skipped or summarised.
- **RL-17** Willingness-now check (4 questions) for every participant before any intimate beat → Yes / Yes-but-different / Not now / No; "not now" and "no" cost nothing; a push after no costs Trust; she may lead when D ≥ 3 and keys are open.
- **RL-18** Tension ≥ 4 closes romance and intimacy for her; 3 discourages it.
- **RL-19** Fear: untouched → touched → answered; answered only by an action, a Turning Beat recorded once.
- **RL-20** A quest step completes only when its on-page condition is met.
- **RL-21** Told first / found out / comparison rules (02 §8); who-knows-what is tracked; NPCs act only on what they know.
- **RL-22** Cover (Akari, Haruka) 0–3: she chooses the risk; +1 per risky event; at 2 someone suspects, at 3 someone knows; falls only by removing the exposure.
- **RL-23** Standing 0–5 (start 3): +1 study sprint / seminar prep / strong contribution; −1 repeated skipping or two consecutive Late days; ≤ 1 warning; 0 scholarship review (story event).
- **RL-24** Purse: ¥25,000 added on the 1st, leftover carries; invent no subsidy or salary; typical prices 20 §3.
- **RL-25** Exposure 0–3: +1 first Tamayura cash, third cash shift, a documented Genda report, photographed doing unpermitted work; the permission quest stops new exposure, past stays.
- **RL-26** Aptitudes Heart / Wit / Hands / Nerve 0–3, start 1, Knack 2 (chosen in A-00); +1 on a Growth Beat or three Focus ticks; cap 3.
- **RL-27** Gestures: +1 to one stat once per woman per three scenes; a mismatched gesture R −1 or X +1; gifts are not payments.
- **RL-28** Allies Rapport 0–3: +1 kept word or real favour, −1 broken; 2+ volunteers help; 3 risks something. *(r2.1.5: map favours give +1 once a fortnight per ally, up to 2 only; 3 is earned in scenes.)*
- **RL-29** Companion Focus once per 14 days per woman (EN-18).

### IN — Intimacy engine (03 §1–4, §8; 02 §5)
- **IN-01** One appetite card per intimate scene; never the pair's last; after Rough, Hungry or Dare the default next is Lazy, Tender, Comic or Aftercare.
- **IN-02** At most one new thing per intimate scene (a new act, place, frame or register).
- **IN-03** Place cooldown: places used in either of the last two intimate scenes get no preference; the pair's own last place is excluded unless a constraint or the characters insist; the place must have a real answer to "who's here at this hour?".
- **IN-04** At least one of every three intimate scenes per pair sits below the pair's Tier.
- **IN-05** No "next level", "go further" or "escalate" option.
- **IN-06** At most one adjacent-new option per menu, and only if it passes all three keys.
- **IN-07** Escalation is never inherited: Let it run contains no first; a continuing scene adds no new act unless she initiates it through an open Signal door.
- **IN-08** The same act chosen three times running earns no stat movement; characters respond like people.
- **IN-09** Decision cap: 3 per intimate scene.
- **IN-10** Menu slots: stay / change pace / ask or hand her the lead / change the situation / one adjacent-new; plus L and S. S is honoured immediately and without penalty. If she acts, the menu is how Yash responds.
- **IN-11** Consent in play: one check per new act or situation; familiar affection between established partners needs no ritual; hesitation changes the scene; stop is immediate, the next beat is care, space or humour, her choice.
- **IN-12** Group: each participant clears her own floors; pair bond ≥ 3 for woman-to-woman contact; Tension ≤ 2 between participants; each woman's stance opened and a Signal from each; readiness never transfers; anyone opts out with dignity, no penalty, no comment. *(Arc A: no group scenes. **Code status (r2.0.1): locked; at most one woman in acts per scene (F1/M82). Full checklist in r2.1.**)*
- **IN-13** Ledger records only what occurred: acts by family, place, card, doors, boundaries, Tier change, Prot; last-three-intimate list updated.
- **IN-14** No manufactured obstacles; interruptions come only from written constraints (20 §4).
- **IN-15** Frames (Akari, Haruka, Kaede): entry and exit words belong to them; either can leave at any time; real position is never leverage.
- **IN-16** Once a mutually chosen scene is on the page: sexual things named plainly at each character's register, live time not summary, no fade-outs (03 §6, 00 §8).

### PE — Pairs and ensemble (19 §1–§4)
- **PE-01** Pair bond 0–5 + tag per woman–woman pair; ±1 per scene in which they interact meaningfully, cause on the page, same caps as 02 §2 and the arc's bond ceiling; bonds don't decay. Start values 19 §1.
- **PE-02** Pair Tension (PX 0–5) rises on slights, comparisons, secrets slipping; falls only through repair between those two women. Start: Airi–Mio 2, Mio–Saki 2, Akari–Haruka 1, others 0.
- **PE-03** Sharing stance S0–S4 per woman; moves one stage at a time, on the page, by her own choice; can move back.
- **PE-04** Group readiness checklist (19 §3): every item yes or no group scene (floors, S3+, pair bond ≥ 3 / PX ≤ 2 / a Signal from each in contact, real place, fears out of the room, protection for all, the group is the one new thing, the idea came from them). *(Until r2.1: no group scene at all, enforced by the IN-12 lock.)*
- **PE-05** Jealousy and honesty: concealment, carelessness and comparison cost, loving more than one doesn't; jealousy shows through each woman's profile; the knowledge map is authoritative; women-without-Yash interludes are mutual, never a gift, and create no firsts their own arcs haven't earned.

### CH — Cast (10–18)
- **CH-01** Ages, roles, names, heights and birthdays per 10 §1; ages advance on birthdays (Mio May 5, Airi Jun 7, Haruka Sep 5, Akari Sep 12, Saki Oct 22, Yash Nov 14; Kaede stays 46). Every romance character is an adult.
- **CH-02** Name registry (10 §3): never reuse a registered name for a new character; reserved names (Yui Genda, Mei Kuroda, Daigo Sera, Daikoku Credit) never used before their reveal.
- **CH-03** Never reveal an identity before the POV learns it (Red Pen = Akari, to Mio; the Fence Woman; the courteous man = Kanzaki; Chai-boy).
- **CH-04** A woman enters on her window (a target, not an appointment); sought early → a glimpse, the meeting at the event.
- **CH-05** Look facts per each file §2, including sides: Yash scar through RIGHT eyebrow, LEFT dimple · Airi mark below LEFT eye · Mio mark below centre of lower lip · Saki mark on LEFT collarbone, piercing left ear · Akari mark below RIGHT eye · Haruka mark below RIGHT eye, mole on LEFT collarbone · Kaede mark on the nape.
- **CH-06** Identity facts per each file §1 (families, histories, the rift, Saki's untold knee, Akari's marriage and Thursdays, Haruka's family and office, Kaede's ryokan and art).
- **CH-07** Haruka recuses herself from anything touching Yash's scholarship, hearing, housing or standing once a relationship exists (16 §5).
- **CH-08** Not intimate settings: PL-AKARI-HOME, PL-HARUKA-HOME (20 §2).
- **CH-09** Kaede's frame (17 §5): two adults, non-blood; no age, childhood or youth markers; Airi never named, referenced or imagined inside; enters on her "Come here", exits on "Yash"; either can leave; Yash's Hindi curse never inside.
- **CH-10** Kaede–Airi intimacy only if both adults choose it on the page (17 §3). *(Dormant until later arcs.)*
- **CH-11** Saki's knee is hers to tell; never eroticised or exploited (14).
- **CH-12** Kazuya and Hiroshi are fully human and never mocked as contempt; Haruka's children never in or near any sexual beat (15, 16, 18).

### WP — World and places (20)
- **WP-01** Place codes, hours and constraints per 20 §2: Residence no guests after 21:00, Genda's rounds ~21:00 and ~23:00, thin walls; Tamayura café 08–17, bar 19–24 (to 01 Fri/Sat), closed Tuesday; Akari's office not private (Rika near); Admin Tower needs a reason; ryokan guests and staff around.
- **WP-02** Last trains around midnight; a cross-town taxi ¥3,000–4,000.
- **WP-03** Prices per 20 §3; Hongo–Asagaya about 30 minutes; a trip of an hour or more takes the slot.
- **WP-04** Intimate Place Pool with privacy classes P1/P2/P3; interruptions only from its constraints column; keyed places (Sumire's roof, Haruka's private lift, the ryokan annex) need the key-holder's say.
- **WP-05** Indian life and food are specific and respectful, never exoticised.

### CA — Calendar (21)
- **CA-01** Real 2026–27 weekdays (1st of month: Apr Wed · May Fri · Jun Mon · Jul Wed · Aug Sat · Sep Tue · Oct Thu · Nov Sun · Dec Tue · Jan Fri · Feb Mon · Mar Mon · Apr 2027 Thu).
- **CA-02** Fixed point register FP-01…FP-38, dates and visibility (P public / H hidden); "flex ±2" may shift a day, never the order.
- **CA-03** Weekly routines (21 §3 and each character's grid) decide who is where.
- **CA-04** Part-time permission quest Q-YASH-PERM, steps 0–5 (21 §4).
- **CA-05** Money: ¥25,000 free per month, added on the 1st.

### SV — State and save (07)
- **SV-01** State contents (07 §1) → implemented as engine state `S`.
- **SV-02** Status line at every scene close (07 §2) → rendered by the engine from applied changes; no raw numbers for women unless Numbers is on; Purse, Standing, Exposure always shown; ★ firsts, ◆ quest steps; Card and Place on intimate scenes.
- **SV-03** SAVE BLOCK text schema → **superseded** by engine saves (no pasting; same information kept exactly).
- **SV-04** Save triggers / fresh chat → **superseded** (save after every choice; no chat drift).
- **SV-05** Compression → **superseded** for storage; kept for prompt memory (chronicle per day, arc summary at boundary).
- **SV-06** Errors and drift → state can't drift; `Audit` stays as a zero-call report.
- **SV-07** New Game start state (07 §8): Day 1 Wed 2026-04-01, Morning, on the Skyliner; Standing 3, Purse ¥25,000, Exposure 0, aptitudes 1 (Knack in A-00); women unmet; Raghav's survival folder known; props: dabba (Mummy's spices), Raghav's folder (phone); next public FPs Apr 2 and Apr 6.

### SP — Spine (33, AUTHOR-ONLY)
- **SP-01** Nothing in 33 §1–§2 is stated, quoted or hinted in narration, options, status line, Journal or save until the page has shown its evidence.
- **SP-02** Clues are flags set only when seen through a listed route; the clue list holds only what Yash has seen.
- **SP-03** At most one mystery beat per day, and each costs someone something.
- **SP-04** NPCs answer only what they know (33 §5).
- **SP-05** No new secret is invented when one is solved; resolved things stay resolved.
- **SP-06** Antagonists act on their dates (33 §6) whether or not the player shows up.
- **SP-07** The unmasking can't come early; closed routes open alternates at a higher cost.
- **SP-08** A clue is never a favour or leverage; Desire never decides whether someone shares evidence.

---

## 3. CANON-class facts the code checks cheaply (not LAW, still checked)
- Event "Needs" in 31 (e.g. A-09 needs a prior Tamayura visit and a Thursday night; A-12 needs Tue Apr 14 or Raghav Rapport ≥ 1; A-14 path (a) needs Airi T ≥ 2; A-24 needs two of C01/C03/C04 plus C06, else the message path).
- Arc A: no group scenes; closing reversal always happens (31 §1).
- 30 §2: no more than two consecutive days with the same dominant mode (director note, not a hard fail).
- 12 §5 (GAME, binding): Airi avoids Tamayura until Q-AIRI-1 resolves → plan gate by outcome (Q14). Her routine never places her there.

---

## 4. Open questions (gaps or conflicts found; my default in **bold**, used unless you say otherwise)

1. **Interlude timing (EN-16).** "First intimate scene" isn't defined against the first kiss. **Default: the interlude is required before her first scene with any act beyond kissing; the engine queues it in advance (when her floors for touch-beyond-kissing come within reach) so it never blocks a scene halfway.**
2. **Protection values.** 02 §5.2 mentions "I'm on the pill"; 07 lists `none | condoms | agreed-internal`. **Default: 07's three values; a pill-and-tested conversation leads to `agreed-internal` only when both say so on the page.**
3. **Permission quest outcome (21 §4 step 5)** has no rule. **Default: approved if all documents are in and Exposure was 0 at submission; approved with conditions at Exposure 1; denied at Exposure ≥ 2 or with a missing document. Outcome date = submission + 4–8 weeks (seeded).** *Built in r2 (`permCheck`); older saves record submission when first checked (r2.0.1).*
4. **Rapport list.** 02/18 track Raghav, Hiro, Koji, Sumire, Genda, Tanabe, Priya, Ono, Hayase, the Kapoors, but 31 gives Rapport to Mrs. Ihara, Minh, Ume-san and Tora-san. **Default: track Rapport for all of them.** *(Ono and Hayase join when they enter play.)*
5. **Study sprint frequency.** A sprint gives Standing +1 in 31 and 02; 01's Focus says once per 7 days. **Default: Standing from study sprints at most once per 7 days, whether played or montaged.** *Built (r2 shares the limit with the Study Focus).*
6. **Missing place codes.** 31 uses the train (07: PL-TRAIN), the International Student Office, the Letters welcome desk and the Foundation's office, none in 20. **Default: add PL-TRAIN, PL-ISO, PL-GATE (welcome desk), PL-FOUND (Foundation office, Hongo).**
7. **Kanzaki's name.** 33 says Yash glimpses an unnamed man; nothing says when the name may appear. **Default: never in Arc A; only after a later page shows it.**
8. **C13 (Genda's stairwell call, "Arc A–B").** Not in 31's events. **Default: an overhear opportunity at the Residence at night from Apr 20, using the day's mystery beat.**
9. **Who may be sexual.** Canon implies only the six romance women (plus later pairings among them). 18 says Priya is "not a romantic interest unless earned". **Default: only the six women and Yash take part in sexual beats; every other character is never sexual.** *r2: Priya entered as an ally, never sexual (test R2-15).*
10. **Tanabata wording.** 20 §1 says "early August", 21 lists Jul 7 (the day) and Aug 5–9 (Asagaya festival). **Default: 21 wins (dates are LAW).**
11. **Akari on Thursday nights in April.** A-23/A-24 (Thu Apr 30 night at the Closing Table) fall on a Thursday when Akari is at the bar. Not a conflict; **default: routine places her at the bar that night, and the prompt is told.**
12. **Pair bonds and stances (file 19).** Data and per-scene movement rules for bonds, pair Tension and stances are built (all 15 pairs). Group intimacy is locked (r2.0.1: at most one woman in acts per scene); the full group readiness checklist (PE-04 / IN-12) replaces the lock in r2.1.
13. **Where Yash wakes.** Canon doesn't say. **Default (r2.0.1): Room 304, unless he spent the night after intimacy at the place where the last scene ended.**
14. **Airi and Tamayura after the Wake (12 §5, A-14).** Canon says she avoids Tamayura "until Q-AIRI-1 resolves" and names three outcomes (Full: both speak, one touches · Partial: civil, wounded, door ajar · Delayed: nobody moves) but not what each does afterwards. **Default (owner-approved 2026-11-16, r2.1.5b): unresolved or Delayed = she still avoids it (no plan with her there); Partial = daytime café visits only (no bar, Closing Table or private rooms); Full = no limit. The rule only permits; it never places her there, never replaces her own yes on the page, her routine, availability or scene rules. A-14 records the outcome with `@QUEST Q-AIRI-1 5 full|partial|delayed`; a later repair may only move it up (Delayed → Partial → Full); a step 5 without an outcome is refused (RL-20).** *Built r2.1.5b (`avoidOK`, `G.avoids`, `G.questOutcomes`; tests J25c, J26b, J26c).*
15. **Tora-san's shop after the arson (21 FP-12, the night of Jun 23).** Canon doesn't say when or whether it reopens. **Default: open as usual by day on Jun 23 (nothing hints), closed from Jun 24 until a later canon event reopens it; Tora-san off the map from Jun 24.** *Built r2.1.5b (`closedFrom`, `lifeUntil`; test J25a).*
16. **Tamayura after closing (13 grid, 20).** The grid says "the Closing Table after" without an end time. **Default: Mio at the Closing Table for an hour after the bar closes (midnight, 1 a.m. Fri/Sat), then asleep upstairs until 7; prep from 7 and between café and bar.** *Built r2.1.5b (`whereIs`; test J25b).*
