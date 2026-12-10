# HEAT INDEX: DEV NOTES (v112)

Read this first. Then OWNER-DIRECTIVES (binding), `docs/ARCHITECTURE-OVERVIEW.md` §5–6.2.1 (save shape, the contract, beats), ARCHITECTURE-WORLD, and the owner-marked keep list (project doc `claude/KEEP-LIST.md`). History lives in git (v111 at `d91c05e`).

## 0. Status
- **Live: r3.3.1** (2026-12-08, untouched): https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z
  - slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796746506-8ebd`; index.html sha256 `9edef5aadef0dc5ea8d0e9110d0f6f32e35bfd285f897a88ce0c8dbebffbad79`.
- **Rollback: r3.3.0**, sha256 `a38a6f723f44b20f96ce7a03db4a970555c0824de7ca2d5cf695ca3785da0bd0`.
- **Beta: r5.1.0 "core"** (2026-12-10): https://claude.ai/artifact/SwXYtyYyBCPMSoZJmqtWFR, slug `d2117507-737a-483d-8ae0-61396f2f6310`, version `1796892474-361b`, index.html sha256 `924d251d9ce8c5af3cafe4344722acd0d5f534c1f147251234e043dcae9f5d1b` (988,777 bytes; art remapped to the beta's own files by `/home/claude/beta/map.txt`; read back).
- **GitHub:** `main` = r3.3.1. Branch `core` = r5.1.0. Schema 36 (a new game).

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
2. Gate: `npm run check && node tools/strip-verify.mjs && npm test && npm run measure && npm run audit` (`npm test` includes `tools/dead-code.mjs --css`: unread code, data fields, save fields and CSS fail it; audit needs `dist/base` from `node qa/extract.mjs releases/heat-index-r3.3.0.html dist/base`). Page tests: `qa/ui-core|ui-smoke|ui-lines|ui-invite|ui-audit.js <abs dist path>`; `qa/ui-stage|ui-cinema.js file://<abs dist path>`.
3. Dead CSS: `node tools/css-lean.mjs --write <class…>` with the classes dead-code reports.
4. Batch on `core` and the beta link; full release gate only for a real release.
5. Live publish: `dist/index.html` only, same slug + base version, read back the sha, releases/, archive, merge to `main`, update this file.
6. Owner trails and writer-check results → `/home/claude/trails/`; a trail that shows a bug becomes a fixture (`qa/fixtures/trail-*.json`, prompts removed) and a replay test.

## 3. Open
- **Owner:** on the beta, iPhone: Menu → Writer check → Export the result; then a new game with the debug trail on through day 3 (Airi: no touching on day 2, a kiss possible on day 3). Send both files.
- **Owner calls flagged:** the Bond thresholds for his number (airi 10, mio 10, saki 10, kaede 40, haruka 70, akari 70 or her quest step 2); canon's per-woman "earliest romance day" was never enforced and is deleted (the meeting-day rule replaces it); event pings from people without his number (Koji, Ono) still arrive.
- **Not yet proven in play:** the real writer on one beat a turn and no options on decision and last beats; the new B-03/B-03s decisions; meeting-day restraint in the writer's prose.
- **Next:** merge `core` to `main` and publish live only after the owner's writer check and trail pass.
