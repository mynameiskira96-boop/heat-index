# HEAT INDEX: DEV NOTES (v114)

Read this first (a new project: `docs/START-HERE.md`). Then OWNER-DIRECTIVES (binding), `docs/ARCHITECTURE-OVERVIEW.md` §5–6.2.1 (save shape, the contract, beats), ARCHITECTURE-WORLD, and the owner-marked keep list (`docs/KEEP-LIST.md`). History lives in git (v113 at `f1e204d`).

## 0. Status
- **Live: r5.2.0** (2026-12-17): https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z
  - slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1797510793-d26f`; index.html sha256 `9815da549b890de17e0f019ec404a71c53f854ad5380d21885e4677a04e979bf` (956,510 bytes; read back: match). Schema 36 (r5.1 saves load).
- **Rollback: r5.1.0**, sha256 `e18bfa243e3dbd14e54522a19e34aa58b10f4ccf3aa3a621ecbdb98e8b0b5291` (schema 36).
- **Beta link:** none (deleted 2026-12-17 after r5.2 went live). Make a fresh one for the next big change (`docs/START-HERE.md`).
- **GitHub:** `main` = r5.2.0 (merged from `core`). Every project doc now lives in `docs/` (index: `docs/README.md`); the canon files stay in the owner's canon project. The 12 old branches still exist on GitHub; the proxy refuses deletes, so the owner deletes them on the web.

## 1. What the core is
- **r5.0 (owner, 2026-12-09):** a small core with a strong story. Phone chats, interludes, montage prose, money and trains deleted; the writer writes only scene lines, 3–4 options, `@HEAT` and the safety tags; 59 events are beats (one a turn) with decisions recorded as facts; free scenes end by Say goodbye or her day; a real-writer check in the page (More).
- **r5.1 keep-list pass (owner, 2026-12-10):** one number (Bond) and friction; `metToday` (nothing physical the day they meet); one closeness rule (`closeWhy`); clues are flags; monthly/montage, shifts, study, energy, the social week, Pulse and Read the room cut.
- **r5.2 (owner, 2026-12-10): free time is the What now card.**
  - `whatNow(S)` (08-world-map.js) lists typed rows from facts the page owns: due story scenes (`storyNow`: window, door, place hours, the women nearby by their own routines), his class (`classNow`, data `G.cal.classes`: Mon/Thu seminar with Akari, Fri 10:30 elective with Akari and Airi, Tue/Wed lectures pass with no call), the plan, each woman he has met (`herTrip`: where her own day puts her when he arrives), favours (`favourTrip`).
  - One tap = one `E.act` (`story`, `meet`, `class`, `keep`, `favour`, `skip`, `endDay`): travel, wait there if needed, open the scene with the engine's first note (`G.txt.open`).
  - Deleted: idle activities (`G.world.acts` → `favours`), the HERE screen, place/who sheets, spotted-on-the-way, world beats, route arc, map marks, leaving a scene from the Map tab. The map is a read-only picture (`mapView`).
  - Kept: post-epilogue weeks, because group nights live only there (Volume 1 story stays locked); they run on the same card (an invite becomes a plan row).
- **Prompt sizes (turn 1), unchanged from r5.1:** story solo 11,167 · event 10,821 · duo 14,070 · heat 16,754 · group4 23,100 · Lab group 26,913 · Day-1 prologue 6,381. A class scene's first turn adds about 190 chars.

## 2. How to work
1. `add_repo mynameiskira96-boop/heat-index`, clone, checkout `core`.
2. Gate: `npm run check && node tools/strip-verify.mjs && npm test && npm run measure && npm run audit` (`npm test` includes `tools/dead-code.mjs --css`; audit needs `dist/base` from `node qa/extract.mjs releases/heat-index-r5.2.0.html dist/base`; it takes several minutes). Page tests: `qa/ui-core|ui-smoke|ui-lines|ui-invite|ui-audit.js <abs dist path>`; `qa/ui-stage|ui-cinema.js file://<abs dist path>`.
3. Dead CSS: `node tools/css-lean.mjs --write <class…>` with the classes dead-code reports.
4. Batch on `core` and a beta link; full release gate only for a real release. A beta copy needs its art ids remapped to the beta's own blobs.
5. Live publish: `dist/index.html` only, same slug + base version, read back the sha, releases/, archive, merge to `main`, update this file.
6. Owner trails and writer-check results are files the owner sends in chat; a trail that shows a bug becomes a fixture (`qa/fixtures/trail-*.json`, prompts removed) and a replay test.

## 3. Open
- **Not yet proven in play (iPhone):** the What now card with real art; class scenes staying fresh twice a week; the real writer on one beat a turn; meeting-day restraint in prose.
- **Data:** Airi's schedule puts her "in the economics elective" on Fri 3 Apr, before term (day 6); the card shows that line.
- **Owner calls flagged:** the Bond thresholds for his number (airi 10, mio 10, saki 10, kaede 40, haruka 70, akari 70 or her quest step 2); event pings from people without his number (Koji, Ono) still arrive; whether to cut the post-epilogue weeks after all (group nights would then live only in the Lab).
- **Next:** the owner's playtest of r5.2 (debug trail on); then story and content.
