# Build identity

| Item | Value |
|---|---|
| Release | **r3.0.2 "Kept"** (live; `APPV='r3.0.2'`, 2026-12-02), built from this repo: r3.0.1 plus a kept copy of the Volume 1 ending (IO keepsake, beside the save; master design §4.0) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796204795-251f` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `4097ace6261d027f1f29c76c83366f345cfe0fc4812b82cb08a2a22babf13100` (1,222,272 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). `tools/split-page.js` on the live page reproduces `src/` exactly. |
| Rollback release | r3.0.1, sha256 `47440ca85e33d14cd24eb877969d1ecda4531849e0276af728cd5115da8b3972` (same save format: r3.0.2 adds no save field; the keepsake lives under its own phone key `hi:r1:v1end:s<k>` and cloud docs `s<k>-v1end*`, which r3.0.1 ignores) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` (manifest refreshed from the live file list) |
| Checks on this build | `qa/tests-r3.0.2.txt` (t-r302 31/31, t-r301 67/67, t-r300 150/150, t-r2131 107/107, t-r2130 41/41, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r3.0.1 7/7, sim-week, ui-smoke and ui-keep 5/5 with 0 errors, the world audit (122 days) a–g green, prompts within ceilings, art index matches) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts (no comment stripping: the shipped text is the source); engine, UI and game data in domain folders since r2.12.1 (byte-identical) |
