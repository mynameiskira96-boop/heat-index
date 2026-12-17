# HEAT INDEX: WORLD ARCHITECTURE (built in r2.9.0, extended in r2.9.1, r2.10.0, r2.10.1, r2.11.0, r2.13.0, r3.0.0 and r3.0.1; updated 2026-12-02)

Why this exists: the owner asked for modules that are built logically, so any future decision (a tap, a written option, a typed sentence, a text) goes through the same rules. This file names one owner per fact, the API each module gives, and how to extend it. It is binding on build chats until replaced.

## 1. The audit that started it (r2.8.4, summary)
Who is where was decided in six places (`whereIs`, `mapWhere`, `reachable`, `rosterAt`, `regularsNow`, `whoAt`, plus `openScene`'s own loop, with per-woman regex hacks in engine code); plans were made by four paths with four sets of checks; the map and scenes used two travel models; engine messages and chats lived in two stores; typed input changed no engine fact. r2.9.0–r2.9.1 rebuilt these as the modules below; r2.10 added the place tree; r2.11 gave everyone a whole day; r2.13.0 made the phone one store; r3.0.x added the story's page-fixed world (dated days, happenings, free roam).

## 2. Design: one owner per fact, one door per change

```
 sources                     action layer                 modules (own the facts)
 map tap ─┐                                              ┌─ Presence  (who is where, when; outings; dated days)
 option ──┤                                              ├─ Calendar  (what is on a day; commitments; happenings)
 typed ───┼──► intent ──► E.act(S, action, src) ──►──────┼─ Movement  (routes, travel, change place)
 writer @ ┤               (one validator per action,     ├─ Phone     (threads, posts, pings)
 phone ───┘                one effect, notes back)       └─ Activities (map acts: study, work, eat…, happenings)
 views (map, calendar, people, phone, prompt) only READ the modules.
```
- **Presence:** `E.where(id, day, min, S)` → `{place, desc, state, to/from when travelling}`; `E.occupants(S, place, {day, min})`; visibility rules (met, known, stranger, minors and antagonists never) live here once.
- **Calendar:** `agenda`, `propose` → `planCheck` (shared rules, then `G.planPolicy[src]`), `cancel`, `planDue`.
- **Movement:** `route(S, from, to)` for Yash (minutes, fare, taxi, last trains); `travelMins(from, to)` for everyone else; both use `areaLeg` (one rule).
- **Phone:** `post(S, thread, from, text, {min})` is the only writer of messages; reads go through `threadsOf`/`inbox` on `S.phone`.
- **Actions and intents:** `act(S, action, src)` with `go`, `do`, `talk`, `endDay`, `plan`, `cancel`; `intentOf` turns clear typed commands into the same actions.

## 3. Status (table from r3.0.1; see the note under it)
| Module | Code | Data | Left for later |
|---|---|---|---|
| Presence | `where` (scene lock at the current minute → plans and travel to them → **dated days** → the week's outings → the day plan's line with its seeded variety → `G.lifeBase`; travel as "on the way to …"), `lifeAt`, `datedAt`, `occupants`, `reachable` (with `next`), `knownNow`, `socialWeek`/`socialItems`, `placeMood`, `lifeWeek`, `dayTrail`, `nextFindable`, `lifeCheck` (in `validateGame`); `inBreak`/`offDay` (the summer break) | **`G.life`** (the six women, the children), **`G.lifeDated`** (r3.0.1), `G.routine` (side cast), `G.lifeBase`, `G.lifeUntil`, `G.ties`, `G.likes`, `G.socialRate`, `G.together`, `G.outingActs`, `G.placeMood`, `G.cal.summerBreak` | — |
| Calendar | `agenda` (+ happenings on their first day and today), `agendaLine`, `propose`, `planCheck`, `eventPlan`, `birthdaysOn`, `planMoves`, `classDay`, `lastDay`/`startRoam` (free roam) | `G.planPolicy`, `G.planMove`, `G.cal` (holidays, `playableTo`, `roamTo`, `weatherFixed`, `rainFrom`/`rainTo`) | the association plans keep their own code (story-specific) |
| Movement | `route`, `travelMins`, `areaLeg`; places and spots: `pinOf`, `pinShown` (a pin can wait for a flag: the hospital after the fire), `entryOf`, `pinOpen`, `spotsOf`, `spotName`, **`spotDoor`**; `placeOpen` (hours, `closedDow`, `closedFrom`, **`closedOn`**) | `G.world.pins`, `G.places`, `G.world.areas` | scene moves with company use `planCheck`/@KEY, not `spotDoor` |
| Actions | `act` with `go`, `plan`, `cancel`, `invite`, and the What now rows `story`, `meet`, `class`, `keep`, `favour`, `skip`, `endDay` (r5.2, §9) | `ACTIONS` | — |
| Typed intents | `intentOf`, `placeNamed`, `personNamed`; UI `typedIntent` | patterns | more verbs as play asks |
| Phone | one store `S.phone {v, threads, seq, lh}`; `post`, `threadsOf`, `inbox`; `mirrorPhone` saves the old stores empty with `lh` over them (r3.1.1; r3.0.2 then keeps the phone; `normalizePhone` still reads saves that have only the old stores); dated messages from `G.pings` at their minute (r3.0.0) | `G.chat`, `G.pings` | — |
| Free time (r5.2) | `whatNow`, `storyNow`, `classNow`, `herTrip`, `favourTrip`, `goAt` (§9); happenings are data for the calendar and the writer's place line (`happeningsOn`) | `G.cal.classes`, `G.world.favours`, `G.happenings` | — |
| Clock | `timePasses`: late-evening energy, hunger, Late, the slot tick, the morning's texts; scene turns take the writer's `@TIME` (2–45 min, default 10); weather from `weatherOf` (fixed days first) | `G.cal.turnMin` | sleep and `mapEndDay` still set the clock directly |
| Money, Standing, Rapport | `pay`/`earn`/`canPay`, `setStanding`, `rapport`; no coursework week in the summer break | `G.cal.income` | — |
| Story (scheduler) | `dueEvents`, `forcedEvent` (an `interrupt` event waits for its minute), `forcedAhead`, `interruptDue`, `openScene` (`onOpen` page-fixed outcomes via `OPENERS`, `startCompany` for interrupts, `violence` day lock), `decisionsOf`/`decideFlag`, `epilogueFacts`/`endState` | `G.events`, `G.deeds` (`flag`, `before`), `G.fire`, `G.inspect`, `G.endWords` | Volume 2 |
| Roster (gate) | before `turnProposal`, lines for a named person not in the scene, a passer-by with a cast name, and third-person writer notes are stripped | — | — |


**Since this table (r5.0–r5.2):** money, Standing, Exposure, energy, hunger, Late, shifts, the social week (`socialWeek`), Pulse, phone chats and idle activities were deleted (owner keep-list, `docs/KEEP-LIST.md`). Rapport stays (favours). The current core is described in `docs/ARCHITECTURE-OVERVIEW.md` §6.2–6.2.1; free time is §9 below. Where a row above names a deleted function, the function is gone.

Tests: `qa/t-r301.js` (dated days, the fire's handoff, cutoffs, free roam), `qa/t-r300.js` (June, page-fixed outcomes, decisions, happenings, the walk to the epilogue), `qa/t-r2110.js` (whole days, outings, travel), `qa/t-r2130.js` (phone store), `qa/compat.js`, `qa/sim-week.js`, `qa/audit-60.js` (the zero-call world audit, now 122 days), `qa/ui-smoke.js` (all in the repo).

## 4. Order of work
Done: Presence, Calendar, Movement, Actions + intents, Phone (one store), the place tree, the living world, dated days, happenings, free roam. Next: what the owner's playtest asks for; Volume 2's world (Arc C) after it.

## 5. Rules for future work
- A new world fact gets one owner module and a query; views never compute it.
- A new way to change the world is a new `act` type with one validator; every source (tap, option, typed, writer tag) calls it.
- No character or place names in engine code; they go in data (`G.life`, `G.lifeDated`, `G.routine`, `G.places`, `G.planPolicy`, `G.happenings`).
- Every module change ships with a behaviour test, and an equivalence run when behaviour changes on purpose (differences listed as intended).
- This is OWNER-DIRECTIVES §8 applied to code.

## 6. Places and spots (r2.10.0, owner: "a straightforward tree, for all places; one character and one place at a time")
- **Data.** `G.world.pins` are the map's places. A place lists its spots (`places`), an `entry`, `inner` minutes between its spots (default 2; the campus 5) and `marks`; a pin may wait for something (`show`: a flag, someone met or seen, a home known). A spot carries its own rules: `short`, `hours`/`closedDow`/`weekdaysOnly`/`onDays`/`closedFrom`/`closedOn`, `host`, `staff`, `key` (@KEY), homes (`G.homes`, hidden until known), `appointment` (the Admin Tower).
- **One owner each:** where people are = Presence; whether he may walk in = `spotDoor`; how long = `route`; a place's entry = `entryOf`. The UI only reads them and changes the world only through `act`.
- **Screens.** HERE (photo, the place's hour and live notes, who is here, the other spots, things to do, Leave · Map) and the MAP (places; a place opens a sheet of its spots; Who's where).
- **Adding a place or spot:** a `G.places` entry, then list it in a pin's `places` (or its own pin); a mood in `G.placeMood` if people go there; a picture, or a borrowed one in `G.bgAs` until the art exists.
- **r2.10.1:** homes are places once known; story is found by place (`placeEvents`, `storyEvents`).

## 7. The living world (r2.11.0, owner 2026-11-27: whole days, the women's own social lives, places with their own hours)
- **Day plans.** `G.life[id]` is a list of lines `[days, from, to, place|null, what, opts]` covering 06:00–30:00; the first line that fits wins (narrow days first). days: `null`, `'wk'`, `'we'`, `'hol'`, weekday numbers. Times `'HH:MM'` (`'24:30'` = 00:30 that night, `'30:00'` = 06:00 next morning) or `open:`/`close:CODE(+n)`. opts: `term` (skipped on a public holiday or in the person's summer break), `free`, `with`, `staff`, `alt` (seeded variety). The canon grids are the main lines.
- **Everyone else:** `G.routine[id]` lines plus `G.lifeBase[id] = [asleep from, asleep to, what otherwise]`.
- **Travel:** at the start of a line at a new place, the person is "on the way to …" for `travelMins(prev, next)` minutes.
- **Outings.** `socialWeek(S)` plans the rest of the week once, stored in `S.social`. Pairs of the six with pair bond ≥ 2 and pair tension ≤ 1, and each woman's friends (`G.ties`); both free ≥ 90 minutes at a shared liked, pinned, open place; a plan with Yash wins. Outings move no number and are never intimate.
- **Place moods.** `G.placeMood[code] = [[days, from, to, level, what]]`.
- **Her day so far:** `dayTrail` in her prompt card, only for story.
- **Children:** `G.life.rin`/`sora` feed `occupiedByMinor`; a household with children is never a place for intimacy.
- **Plan moves:** `planMoves` (Clock, 08:00); never a story plan.
- **Checks:** `lifeCheck` runs in `validateGame` (both in `qa/validate-game.js` since r3.1.1; the tests run them, the page does not ship them).
- **Adding someone's day:** lines in `G.life[id]` (or `G.routine[id]` + `G.lifeBase[id]`); a friend in `G.ties`; outing places in `G.likes`. No engine code.

## 8. The story's world (r3.0.0–r3.0.1)
- **Dated days (`G.lifeDated`).** `[[first, last], from, to, place|null, what, { fx: [event, [outcomes]] }]`, checked before outings and the ordinary day; `fx` holds a line only for a page-fixed outcome. Used after the fire: Mio, Koji and Grandma on 24–25 Jun; Tora-san in hospital (pin after the fire, visiting 13:00–20:00) for 3/6/11 days by outcome, then at Tamayura's counter; Ume-san's stall by outcome. `G.lifeUntil` still takes someone off the map unless a dated line places him.
- **Happenings (`G.happenings`).** `{id, from, to, place, label, needs?, act?}`: the place's first live note, a calendar line, a thing to do, a phrase in the writer's place line; `needs` for story facts (the fire's aftermath).
- **Fixed weather and seasons.** `G.cal.weatherFixed` (a storm rains all day), `rainFrom`/`rainTo`, monthly weather words.
- **Free roam.** `startRoam` after the Volume 1 epilogue; `lastDay(S)` is `roamTo` (122) instead of `playableTo` (85) for the calendar, the weekly pace and the end card; story events stay bounded by `playableTo`, so nothing in the story moves.
- **The summer break.** `G.cal.summerBreak {from, who}`: the listed people's weekdays run like holidays; Yash has no class block and no study week.

## 9. Free time: the What now card (r5.2, owner 2026-12-10)
The owner found the open map meant waiting and wandering. Free time is now one card of real choices; the map is a picture of who is where (nothing on it to tap).
- **Rows (engine `whatNow(S)`, 08-world-map.js), in order:** story scenes due now (`storyNow`: the event's window, the spot's door at arrival, and for a scene found at a place the place open and its women nearby by their own routines; an invitation needs neither); his class on a term weekday morning (`classNow`, data `G.cal.classes`: a class with a woman he has met in it is a scene, otherwise lectures pass with no call); the plan due now (`planDue`); each woman he has met (`herTrip`: the soonest minute in this slot he can be where her own day puts her, her door open; the talk rules give the reason when not); favours (`favourTrip`: the person there on arrival, within its hours, once per `favourEvery` days, up to `favourCap`).
- **One tap = one `E.act`:** `story` (travel, wait, the event), `meet` (travel, wait, a free scene with her), `class`, `keep` (the plan), `favour` (rapport, no call), `skip` (to the next slot; the night ends the day), `endDay`. `goAt` = go, then wait there until the minute. A scene opened from the card gets its first note from the engine (`G.txt.open`), never from the UI.
- **Kept:** plans, invites and group nights (a night-together invite in the post-epilogue weeks becomes a plan row that opens the shared scene; master design §0.3 M3 unchanged). The post-epilogue weeks stay because group nights live only there while Volume 1's story stays locked.
- **Tests:** `qa/t-r520.js`; the audit's section h takes every row offered on every day.

