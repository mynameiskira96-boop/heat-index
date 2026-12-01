# Build identity

| Item | Value |
|---|---|
| Release | **r2.12.1 "Living world, phone step 1"** (live; `APPV='r2.12.1'`, 2026-12-01), built from this repo |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796137123-eff6` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `d78b967284f1b791d05ed33243cce207366946e99028a6a787c5b506cd9ce70f` (1,146,328 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). `tools/split-page.js` on the live page reproduces `src/` exactly. |
| Rollback release | r2.12.0, sha256 `a6ac45cd7c7a26916b843b20ffc33204ef1f7b9a097bce66212778d4be7af614` (loads r2.12.1 saves; ignores `phone`) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` (manifest refreshed from the live file list) |
| Checks on this build | `qa/tests-r2.12.1.txt` (t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r2.12.0 7/7, sim-week and ui-smoke 0 errors, asset budget ok) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts (no comment stripping: the shipped text is the source); engine, UI and game data in domain folders since r2.12.1 (byte-identical) |
