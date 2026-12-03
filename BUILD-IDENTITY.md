# Build identity

| Item | Value |
|---|---|
| Release | **r3.2.0 "Cinema"** (live; `APPV='r3.2.0'`, 2026-12-02): the UI revamp of `docs/UI-REVAMP.md` (light layer, heat grammar, camera, photo mode, smooth swaps, WebGL breathing, inspect pill, trio lanes, @NEAR, choice chips, voice bar, close-up strip, foley and heartbeat, iOS banner, invite ticket, map sky and route arc) plus one full-screen card at a time (`CIN.seq`). UI only: engine, prompts and save format are r3.1.1's |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796239763-b647` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `b8cb3cd97884dbfeb390b8638b295f8bc70b4353dc2d4996f376efa29fb14887` (1,146,436 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). Since r3.1.1 the build strips comments from the shipped page only; `tools/strip-verify.mjs` proves the shipped script's tokens equal the source's. |
| Rollback release | r3.1.1, sha256 `0cd3269997462cf2b82b713c8ae4f7ba9c57c6eee1b74ad32902188f5f465bb5` (same engine and save format; r3.2.0 adds only device settings) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` |
| Checks on this build | `qa/tests-r3.2.0.txt` (t-r310 65/65, t-r311 50/50, t-r302 31/31, t-r301 67/67, t-r300 150/150, t-r2131 140/140, t-r2130 43/43, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r3.1.1 7/7, sim-week 0 errors, ui-smoke 0 errors, ui-keep 5/5, ui-invite 9/9, ui-audit 0 errors, ui-stage ok, ui-cinema ok, strip-verify identical, the world audit a–g green, 9 prompt archetypes within ceilings) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts; engine, UI and game data in domain folders since r2.12.1 |
