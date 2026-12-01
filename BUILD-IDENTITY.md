# Build identity

| Item | Value |
|---|---|
| Release | **r2.13.0 "Phone step 2, mobile UI, zero-call world"** (live; `APPV='r2.13.0'`, 2026-12-01), built from this repo |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796138971-7a2f` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `aaac9f1fa09779fcb5f2dc42a79958f423e0e3c53b57e15626d7a8ee9d52a805` (1,156,998 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). `tools/split-page.js` on the live page reproduces `src/` exactly. |
| Rollback release | r2.12.1, sha256 `d78b967284f1b791d05ed33243cce207366946e99028a6a787c5b506cd9ce70f` (loads r2.13.0 saves from the mirrored old phone stores; r2.13.0 rebuilds its phone if r2.12.1 changed them) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` (manifest refreshed from the live file list) |
| Checks on this build | `qa/tests-r2.13.0.txt` (t-r2130 41/41, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r2.12.1 7/7, sim-week and ui-smoke 0 errors, 60-day audit a–g green, UI audit 0 small targets / 0 low contrast at 393×739 and 393×852, asset budget ok) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts (no comment stripping: the shipped text is the source); engine, UI and game data in domain folders since r2.12.1 (byte-identical) |
