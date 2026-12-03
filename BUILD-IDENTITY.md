# Build identity

| Item | Value |
|---|---|
| Release | **r3.2.2 "Day 2"** (live; `APPV='r3.2.2'`, 2026-12-03): the systemic pass from the owner's day-2 trail in two commits: declared facts (@NUMBER, @MOVE) opened before dependent checks, typed options, interludes rebuilt (her place, her frame, the Yash-agency firewall), five line types on the page, the clock bridge, validateGame invariants; then the cast cards rewritten (how she talks, rhythm samples, taboo fears, Yash in three rails, the look on turn 0), per-mode voice blocks, fact-first memory, the engine-owned diary and the Fast/Smart/Rich Effort setting. Details: DEV-NOTES v107 §0 |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796299969-9f51` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `38327b5e989db479eaa48037db409769d894b125d32d055094462d3401982b96` (1,191,444 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). Since r3.1.1 the build strips comments from the shipped page only; `tools/strip-verify.mjs` proves the shipped script's tokens equal the source's. |
| Rollback release | r3.2.1, sha256 `ee87b4a5e91f12991752b142023f42a663ff41dc4422264bcaaea982a7a3990d` (r3.2.2 adds only today.got, today.bridge, log[].loc on interludes and set.effort when picked; r3.2.1 ignores them) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` |
| Checks on this build | `qa/tests-r3.2.2.txt` (t-r322 64/64, t-r321 87/87, t-r310 65/65, t-r311 50/50, t-r302 31/31, t-r301 67/67, t-r300 150/150, t-r2131 140/140, t-r2130 43/43, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r3.2.1 7/7, sim-week 0 errors, ui-lines 16/16, ui-smoke 0 errors, ui-keep 5/5, ui-invite 9/9, ui-stage ok, ui-cinema ok, strip-verify identical, the world audit a–g green, 9 prompt archetypes within ceilings) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts; engine, UI and game data in domain folders since r2.12.1 |
