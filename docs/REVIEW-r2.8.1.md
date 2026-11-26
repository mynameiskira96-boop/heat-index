# HEAT INDEX: QA PASS r2.8.0 → r2.8.1 candidate (2026-11-26)

Full independent QA of live r2.8.0 (sha `d3affa35…`). The r2.8.1 candidate fixes five confirmed defects and carries out the owner's answers to D-1…D-6 (§6). **Published 2026-11-26** (live version `1795700385-9dba`, sha read back and matched); archived with r2.8.0 as rollback. **Not committed to GitHub** (push access refused this session). Candidate sha `203fee3d5365299f1357957b3402af190c16cf3fa8c0c91865dfcde023ada95c`, 1,025,650 bytes (+3,393). Source patch: `src-r2.8.0-to-r2.8.1.patch` (sent in chat; applies to r2.8.0 source and rebuilds that exact sha). Save change: one additive field, `yash.shiftDays` (ADDED r2.8.1); r2.8.0 reads, rewinds and plays r2.8.1 saves and vice versa.

## 1. What was inspected
- Docs: DEV-NOTES, OWNER-DIRECTIVES, REDESIGN-FACTS-FIRST, CAMPAIGN-V1, CANON-INDEX, ENGINE-BASELINE, AGENTS.md, project instructions.
- Code: the r2.8.0 world/map (every act, energy, hunger, study, Standing, shifts, End the day, rooms), the scheduler (forced fixed points), Bond/option gains, the week focus, the consent gate (stop detection, ceiling, places, minors, group, texts), saves/backup validation, prompt safety text.
- Runs: build reproduces live sha; `npm run check`; legacy gate:quick; `t-world` (6,237 checks); flow sims (Apr + May week/day); a new random-play run (30 seeds × 55 days of map play, invariants on energy, purse, Standing, Exposure, clock, fixed points); eslint (undefined names, dead code); Playwright at 393×740, 393×852 and 360×640 (map, rooms, Story peek and back, all four sheets, End-the-day card, focus sheets, VN menus).

## 2. Defects fixed in r2.8.1 (each has a test in `hi/qa/t-qa281.js`; r2.8.0 fails 24 of its 48 checks, r2.8.1 passes all)
| ID | Severity | What was wrong | Fix |
|---|---|---|---|
| QA-01 | High | **"End the day" (new in r2.8.0) and sleeping while exhausted skipped fixed points later that day, forever**: Foundation Tea (Day 10), The Lane (Day 18), the Principal's Tea (Day 22). Breaks EN-06 and two Volume 1 milestones. Random play hit it in normal use. | `forcedAhead(S)`: any fixed point still due today plays first (clock moves to its slot). The End-the-day card says so. |
| QA-04 | Medium-high (safety) | A sentence of hers that is only a stop ("Stop." "No, stop." "No, don't." "I can't do this." "I don't want to.") did not stop anything; only phrases like "please stop" / "stop it" did. OWNER-DIRECTIVES §5 says a plain, unmistakable stop sentence stops. | `plainStop`: a whole sentence of her own speech that is only a stop counts. "Don't stop", "Don't you dare stop", "Stop teasing me and kiss me", "I don't want to stop" stay yeses. Yash's words never count. |
| QA-02 | Medium | "Read a novel" gave +1 energy every hour with no limit, so energy and "too tired" meant nothing (every other calm act is once a day). | `once: true`. |
| QA-05 | Medium | Week focus "Time with someone" promised a Trust/Respect/Desire step and said it "never changes how far things go physically"; since r2.5.0 it adds **Bond +3** (Bond is the intimacy ceiling), and was offered even when Bond was capped (did nothing). | Text says "Bond +3"; no stat picker under Bond; offered only while Bond can still rise. |
| QA-03 | Low | A late act showed "past midnight: Late" but hid the late-evening −1 energy it also applied. | Both pills show. |

## 3. Found, not changed (owner decision or low value)
**Needs the owner (see §5):** D-1 safety documents vs code; D-2 energy barely binds; D-3 money; D-4 Standing pace vs canon; D-5 Family focus does nothing; D-6 "a hand may rest at a throat".

**Low, left as is:**
- Dead code/data: `planGrounded`, `planAgreed`, `NUMOBJ` (unused since r2.5.1); `G.world.firstTrain`. (Correction: `noIntimate` is still read by the outfit code, so at Akari's home she could never change out of everyday clothes; fixed with D-1.)
- Stale comments: `groupOpen` still says "private"; DEV-NOTES said `today.hunger` has a default in `fresh()` (it doesn't; harmless, `|| 0`).
- End the day with no money: always a 90-minute walk, even from Asagaya; it skips the 20:00 hunger check (the next morning's underfed penalty still applies).
- The scholarship review resolves in any scene with Tanabe, not only the one opened from the map (then the writer gets no review note).
- Hongo map: the Station label overlaps the "Tokyo ›" link.
- Legacy suite: 423/597 (was 421); no new failures; H62-3 and J21g now pass.

## 4. Not verified
Real model writing (stop rule against real trails: no new trail was supplied), the iPhone Claude app, the cloud save on the real platform, music from the asset store, real character art (local art is placeholders), long-save performance, June content (Volume 1 is playable only to May 31, `playableTo` 61).

## 5. Decisions for the owner
- **D-1 (most important). The written safety rules no longer match the code.** The project instructions, AGENTS.md and CANON-INDEX still say: her own yes shown on the page (SC-01/SC-12); hesitation heeded (SC-07); group only after the full readiness checklist (IN-12/PE-04); Akari's home never intimate (CH-08); protection never by fiat (SC-11). Since r2.6.1/r2.6.3 the code follows OWNER-DIRECTIVES §5–§6 instead: consent is the Bond ceiling (story) or the setup (lab); only a plain stop, @STOP, the Stop button, asleep or drunk stop an act; a lab group is open by setup; Akari's home is open; the lab sets agreed-internal protection for everyone. REDESIGN §10.4 still claims "every SC line keeps its meaning". Recommendation: confirm which wording is binding, then update the project instructions and CANON-INDEX to match (or restore the specific checks you want back). Nothing was changed here.
- **D-2 Energy.** Even after QA-02, three meals (+1 each) and eight once-a-day calm acts (+1/+2) refill energy many times over, so it rarely limits anything. Recommendation: meals stop hunger but don't add energy.
- **D-3 Money.** r2.8.0 made cash shifts daily (¥4,000 each, up to ~¥100k a month against the ¥25,000 canon allowance; after permission, no Exposure). Before r2.8.0 it was one shift a week. Recommendation: cap at two or three shifts a week (the permission itself comes with "hours limited").
- **D-4 Standing pace.** r2.8.0: three study days = Standing +1 (up to +1 every 3 days). CANON-INDEX Q5 (owner-approved) said at most once per 7 days. Recommendation: keep r2.8.0's daily coursework but cap the rise at once a week.
- **D-5 Family focus** had no game effect (correction: it did add a family line to the montage writing). Recommendation: make it Heart practice like the map's "Call home", or remove it.
- **D-6 Safety prompt** allows "a hand may rest at a throat"; SC-10 says the airway is never pressed. Recommendation: remove the parenthesis (prompt-only change).

## 6. Owner answers (2026-11-26) and what r2.8.1 now does
| | Owner's answer | Built |
|---|---|---|
| D-1 her yes | Her own yes can be initiating, saying yes, or another form; hesitation is not a stop | Already how the code works; written into OWNER-DIRECTIVES §7 |
| D-1 group | Group may come early, full readiness not required | Lab already works this way; story group stays locked in Volume 1 (B-09) until the owner opens it; recorded |
| D-1 Akari's home | Can be intimate | `PL-AKARI-HOME` is a P2 home like Airi's (was `noIntimate`); outfits now work there. Legacy test J4 used it as its "not intimate" example and now fails on purpose |
| D-1 protection | Never assumed; with or without | The lab no longer sets "agreed-internal" for every woman; each stage's own value (none / condoms) applies. Internal finish still needs agreement on the page |
| D-2 | Agreed | Meals give no energy (cook, konbini, coop, set meal, izakaya, croquette) |
| D-3 | Agreed | At most 3 Tamayura shifts in any 7 days (map and week focus); the button shows "shift n/3 this week" and says why when full |
| D-4 | Agreed | Coursework still counts daily; the Standing rise comes at most once a week, shared with the Study focus; the button shows "▲ in n d" when it waits |
| D-5 | Agreed | The Family focus is Heart practice (as Call home) |
| D-6 | Hand at a throat or choking allowed | The hand-at-a-throat wording stays. **Choking is not built**: pressure on the airway stays out (SC-10, frozen list); open for discussion |

Checks on the final candidate: `t-qa281` 73/73 (r2.8.0 fails 49); `t-world` 6,246/6,246 (its shift case updated to the weekly cap); sims PASS; gate:quick vs r2.8.0 422/597, save compatibility PASS both ways, the only new failure is J4 (intended, above); random map play clean; phone screens clean at three sizes; prompt size unchanged.

**Still for the owner:** CANON-INDEX v6 now carries these notes. The project instructions' safety paragraph still says "her own yes, shown on the page" and "group intimacy only when every woman passes the group readiness checklist". Suggested wording: *"every sexual participant is an adult and freely, currently willing (her yes shown on the page in her own way: initiating, saying yes or another clear form; hesitation is not a stop) … group intimacy only when every woman in it wants it (the full readiness checklist is not required)"*. OWNER-DIRECTIVES §7 wins until they are reworded.
