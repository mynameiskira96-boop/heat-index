# Build identity

| Item | Value |
|---|---|
| Release | **r2.12.0 "Fewer refusals, spoken dialogue"** (live; `APPV='r2.12.0'`, 2026-12-01), built from this repo. r2.11.3 (2026-12-01) was the repo re-baseline on r2.11.2, no page change |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796135800-6bff` · 510 files + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `a6ac45cd7c7a26916b843b20ffc33204ef1f7b9a097bce66212778d4be7af614` (1,138,347 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). `tools/split-page.js` on the live page reproduces `src/` exactly. |
| Rollback release | r2.11.2, sha256 `8f5bd668480c6960e5ab3e65cb7a985d2cd6b1bee3035eb09c13bddb7e621d1b` (1,133,000 bytes; loads r2.12.0 saves) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` (manifest refreshed from the live file list) |
| Checks on this build | `qa/tests-r2.12.0.txt`: `node --check` OK · `validateGame` 0 · `t-r2120` 52/52 · `t-r2120-o1` 26/26 · `t-r2110` 68/68 · `compat` vs r2.11.2 7/7 · `sim-week` 0 errors · `ui-smoke` 0 errors · prompt measure within ceilings. `t-r2111`/`t-r2112`/`ui-retry` need the owner's day-204 Lab trail (not committed). |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live page cut into its parts (no comment stripping: the shipped text is the source) |
