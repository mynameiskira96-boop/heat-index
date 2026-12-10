# HEAT INDEX: DEV NOTES (v113)

Read this first. Then OWNER-DIRECTIVES (binding), `docs/ARCHITECTURE-OVERVIEW.md` §5–6.2.1 (save shape, the contract, beats), ARCHITECTURE-WORLD, and the owner-marked keep list (project doc `claude/KEEP-LIST.md`). History lives in git (v111 at `d91c05e`).

## 0. Status
- **Live: r5.1.0** (2026-12-10): https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z
  - slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796896131-a3a9`; index.html sha256 `e18bfa243e3dbd14e54522a19e34aa58b10f4ccf3aa3a621ecbdb98e8b0b5291` (988,777 bytes; read back: match). Schema 36.
- **Rollback: r3.3.1**, sha256 `9edef5aadef0dc5ea8d0e9110d0f6f32e35bfd285f897a88ce0c8dbebffbad79` (schema 33; a rollback clears r5 saves).
- **Beta link** (r5.1.0, the same page with art remapped): https://claude.ai/artifact/SwXYtyYyBCPMSoZJmqtWFR, slug `d2117507-737a-483d-8ae0-61396f2f6310`; use it for the next big change.
- **GitHub:** `main` = r5.1.0 (merged from `core`).
- **Owner's day-3 trail (r5.1.0):** 28 calls, 0 refusals, 0 retries. No classes on days 1–3 is canon (term starts Mon 6 Apr, `G.cal.classFrom`); from then class mornings are skipped with a note, never played.

## 1. What the core is
- **r5.0 (owner, 2026-12-09):** a small core with a strong story. Phone chats, interludes, montage prose, money and trains deleted; the writer writes only scene lines, 3–4 options, `@HEAT` and the safety tags; 59 events are beats (one a turn) with decisions recorded as facts; free scenes end by Say goodbye or her day; a real-writer check in the page (More).
- **r5.1 keep-list pass (owner, 2026-12-10):**
  - **Cut:** the weekly montage and focus picks; shifts and the work-permit quest; study, Standing, Exposure and scholarship letters; energy and late nights; the women's off-screen social week; Pulse; Read the room; persona; the preview test button; dead data (`entrance`, `softDay`, `redirects`, `grid`, `pri`, `tellOnly`).
  - **One number:** Bond (0–100) and friction (a hurt). Her trust/desire/tension words are derived (`feel`). Starting temperament is never friction.
  - **The day they meet is for meeting** (`metToday`): nothing physical, no first move, no noticing.
  - **One closeness rule** (`closeWhy`, `G.bond.place`): public 10, somewhere private 40, a home 55, a hotel 70, for every plan, invite and Go somewhere. `planCheck` sources: player, story.
  - **Clues are flags** (`cluesOf`). **The Association** is two ordinary decision events (B-03, B-03s) and a dated text.
  - **Continuity:** `<< yash:` repaired to the one person he texts; his number stays once given; a romance is known only from the act record; A-24's text scraper deleted.
- **Prompt sizes (turn 1):** story solo 11,167 · event 10,821 · duo 14,070 · heat 16,754 · group4 23,100 · Lab group 26,913 · Day-1 prologue 6,381. The text line costs +10 chars a turn; the meeting-day line about +85 on that day only.

## 2. How to work
1. `add_repo mynameiskira96-boop/heat-index`, clone, checkout `core`.
2. Gate: `npm run check && node tools/strip-verify.mjs && npm test && npm run measure && npm run audit` (`npm test` includes `tools/dead-code.mjs --css`: unread code, data fields, save fields and CSS fail it; audit needs `dist/base` from `node qa/extract.mjs releases/heat-index-r5.1.0.html dist/base`). Page tests: `qa/ui-core|ui-smoke|ui-lines|ui-invite|ui-audit.js <abs dist path>`; `qa/ui-stage|ui-cinema.js file://<abs dist path>`.
3. Dead CSS: `node tools/css-lean.mjs --write <class…>` with the classes dead-code reports.
4. Batch on `core` and the beta link; full release gate only for a real release.
5. Live publish: `dist/index.html` only, same slug + base version, read back the sha, releases/, archive, merge to `main`, update this file.
6. Owner trails and writer-check results → `/home/claude/trails/`; a trail that shows a bug becomes a fixture (`qa/fixtures/trail-*.json`, prompts removed) and a replay test.

## 3. Open
- **Owner:** on the beta, iPhone: Menu → Writer check → Export the result; then a new game with the debug trail on through day 3 (Airi: no touching on day 2, a kiss possible on day 3). Send both files.
- **Owner calls flagged:** the Bond thresholds for his number (airi 10, mio 10, saki 10, kaede 40, haruka 70, akari 70 or her quest step 2); canon's per-woman "earliest romance day" was never enforced and is deleted (the meeting-day rule replaces it); event pings from people without his number (Koji, Ono) still arrive.
- **Not yet proven in play:** the real writer on one beat a turn and no options on decision and last beats; the new B-03/B-03s decisions; meeting-day restraint in the writer's prose.
- **Next:** the owner's call on free time (map waiting and wandering) and classes; then r5.2 on the beta link.
