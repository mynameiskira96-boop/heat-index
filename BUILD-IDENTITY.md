# Build identity

| Item | Value |
|---|---|
| Release | **r3.2.1 "Arrivals" + the intimacy pass** (live; `APPV='r3.2.1'`, 2026-12-03): event arrivals and exits as data (A-01 Raghav, A-02R Welcome Dinner), the checker fixes from the day-1 trail, and the intimacy pass (canon 04 in full, six kink ladders, the sound library, group play, filming with everyone's yes) from the day-20 Lab trail. Details: DEV-NOTES v105 §0 |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796269754-e3cc` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `ee87b4a5e91f12991752b142023f42a663ff41dc4422264bcaaea982a7a3990d` (1,176,011 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). Since r3.1.1 the build strips comments from the shipped page only; `tools/strip-verify.mjs` proves the shipped script's tokens equal the source's. |
| Rollback release | r3.2.0, sha256 `b8cb3cd97884dbfeb390b8638b295f8bc70b4353dc2d4996f376efa29fb14887` (r3.2.1 adds only `scene.rec` and an "about: " boundary prefix, which r3.2.0 ignores) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` |
| Checks on this build | `qa/tests-r3.2.1.txt` (t-r321 87/87, t-r310 65/65, t-r311 50/50, t-r302 31/31, t-r301 67/67, t-r300 150/150, t-r2131 140/140, t-r2130 43/43, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r3.2.0 7/7, sim-week 0 errors, ui-smoke 0 errors, ui-keep 5/5, ui-invite 9/9, strip-verify identical, the world audit a–g green, 9 prompt archetypes within the r3.2.1 ceilings) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts; engine, UI and game data in domain folders since r2.12.1 |
