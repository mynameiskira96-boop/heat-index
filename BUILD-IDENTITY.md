# Build identity

| Item | Value |
|---|---|
| Release | **r2.11.2 "Voice by place"** (live; `APPV='r2.11.2'`), re-baselined into this repo 2026-12-01 (r2.11.3 = repo only, no page change) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795923906-729f` · 510 files + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `8f5bd668480c6960e5ab3e65cb7a985d2cd6b1bee3035eb09c13bddb7e621d1b` (1,133,000 bytes) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3, 2026-12-01). `tools/split-page.js` on the live page reproduces `src/` exactly. |
| Rollback release | r2.11.1, sha256 `45a52aec78fddab13c69154a2431eb9fe28f2c5316b8a665cc6457dd783a8b75` (1,128,049 bytes) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` (manifest refreshed from the live file list) |
| Checks on this build | `node --check` OK · `validateGame` 0 · `t-r2110` 68/68 · `compat` vs r2.11.1 7/7 · `sim-week` 0 errors · `ui-smoke` 0 errors · prompt measure within ceilings. Replay tests `t-r2111`/`t-r2112` need the owner's day-204 Lab trail (not committed). |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live page cut into its parts (no comment stripping: the shipped text is the source) |
