# HEAT INDEX: DEV NOTES (v110)

Read this first. Then OWNER-DIRECTIVES (binding), `docs/ARCHITECTURE-OVERVIEW.md` §6.2 (the r5.0 contract and beats), ARCHITECTURE-WORLD. History lives in git (v109 at `2e3472e`).

## 0. Status
- **Live: r3.3.1** (2026-12-08, untouched): https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z
  - slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796746506-8ebd`; index.html sha256 `9edef5aadef0dc5ea8d0e9110d0f6f32e35bfd285f897a88ce0c8dbebffbad79`.
- **Rollback: r3.3.0**, sha256 `a38a6f723f44b20f96ce7a03db4a970555c0824de7ca2d5cf695ca3785da0bd0`.
- **Beta: r5.0.0 "core"** (2026-12-09): https://claude.ai/artifact/SwXYtyYyBCPMSoZJmqtWFR, slug `d2117507-737a-483d-8ae0-61396f2f6310`, version `1796846058-523b`, index.html sha256 `36ddc6c5a46ec5ed5a9db2672870c27e9d61181f713fb8db86f5dba3c44b7ab2` (1,057,116 bytes; art URLs remapped to the beta's store with `/home/claude/beta/map.txt`: live `/_blob/<id>` → beta id, 127 ids). **Read back: match.** Schema 35 (a new game).
- **GitHub:** `main` = r3.3.1. Branch `core` = r5.0.0 (`47f20e3`).

## 1. What r5.0 is (owner, 2026-12-09: simplify, keep the Lab and group nights, a strong story)
- **Deleted:** live phone chats (the phone is read-only; numbers by trust rule `G.chat.contact`), interludes, montage prose, the keepsake, money and trains, MENU kinds, writer-owned time, state, memory, plans, numbers and endings.
- **Writer:** scene lines, 3–4 options, `@HEAT` and the safety tags. Any other @ line is not read.
- **Story:** 59 events are beats (one a turn; the engine moves cast and place and ends the scene); 12 decisions with facts later scenes, the diary and her notebook receive. Free scenes end by Say goodbye or her schedule. Intimacy pauses the story; Finish lands it.
- **Writer check** (More): five fixed scenes, real calls, graded, a result file. Nothing is called ready without it.
- **Prompt sizes (turn 1):** story solo 11,026 · event 10,588 · duo 13,965 · heat 16,460 · group4 22,737 · Lab group 27,110 · Day-1 prologue 6,204.

## 2. How to work
1. `add_repo mynameiskira96-boop/heat-index`, clone, checkout `core`.
2. Gate: `npm run check && node tools/dead-code.mjs --css && node tools/strip-verify.mjs && npm test && npm run measure && npm run audit` (audit needs `dist/base` from `node qa/extract.mjs releases/heat-index-r3.3.0.html dist/base`). Page tests: `qa/ui-core|ui-smoke|ui-lines|ui-invite|ui-audit.js <abs dist path>`; `qa/ui-stage|ui-cinema.js file://<abs dist path>`.
3. Batch on `core` and the beta link; full release gate only for a real release.
4. Live publish: `dist/index.html` only, same slug + base version, read back the sha, releases/, archive, merge to `main`, update this file.
5. Owner trails and writer-check results → `/home/claude/trails/`.

## 3. Open
- **Owner:** on the beta, iPhone: Menu → Writer check → Export the result; then a new game with the debug trail on through day 2. Send both files.
- **Owner calls flagged:** number rules for airi T1 (meeting gives it), mio T1, saki T1, kaede T2, haruka T3, akari T3 or her quest step 2; group nights still need a scene alone with each woman (`alone`, which replaced the interlude).
- **Not yet proven in play:** the real writer keeping to one beat a turn and to no options on decision and last beats (the writer check measures it); the free-scene goodbye pacing; her-schedule endings.
- **Next:** merge `core` to `main` and publish live only after the owner's writer check and trail pass.
