# Build identity

| Item | Value |
|---|---|
| Release | **r3.1.0 "Heat"** (live; `APPV='r3.1.0'`, 2026-12-02), built from this repo: master design v2.1 §0.1–§0.3: fast burn, the heat profile, invites (solo and multi), shared nights in post-epilogue free roam |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796206696-5780` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `8af0608a51761d826076ee3edf1fe04123fcc816c4a5c1c749b5dc6b07dd60c5` (1,238,854 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). `tools/split-page.js` on the live page reproduces `src/` exactly. |
| Rollback release | r3.0.2, sha256 `4097ace6261d027f1f29c76c83366f345cfe0fc4812b82cb08a2a22babf13100` (same save format; r3.1.0 adds only `today.invites`, `today.grpWith`, `plans[].inv/group/fee`, which r3.0.2 keeps unread: t-r310 S1) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` (manifest refreshed from the live file list) |
| Checks on this build | `qa/tests-r3.1.0.txt` (t-r310 65/65, t-r302 31/31, t-r301 67/67, t-r300 150/150, t-r2131 107/107, t-r2130 41/41, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r3.0.2 7/7, sim-week 0 errors, ui-invite 9/9, ui-keep 5/5, ui-smoke 0 errors, the world audit (122 days, 51 invites) a–g green, prompts within ceilings incl. the new `story_heat` and `story_group3`, art index matches) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts (no comment stripping: the shipped text is the source); engine, UI and game data in domain folders since r2.12.1 (byte-identical) |
