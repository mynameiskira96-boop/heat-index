# Build identity

| Item | Value |
|---|---|
| Release | **r2.13.1 "Intimacy pass"** (live; `APPV='r2.13.1'`, 2026-12-02), built from this repo |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796183833-46d4` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `b55ce116eb36732e2cbf793c5cbe2dff492d7ec78f60f36bba39ee17594a7121` (1,168,349 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). `tools/split-page.js` on the live page reproduces `src/` exactly. |
| Rollback release | r2.13.0, sha256 `c314e2f33a62327c6263b95e7dae8eb52cdd657b0812b855b9cadfdb078f3c9d` (same save format; r2.13.1 added no field) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` (manifest refreshed from the live file list) |
| Checks on this build | `qa/tests-r2.13.1.txt` (t-r2131 107/107, t-r2130 41/41, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r2.13.0 7/7, sim-week and ui-smoke 0 errors, 60-day audit a–g green, prompts within ceilings, asset budget ok) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts (no comment stripping: the shipped text is the source); engine, UI and game data in domain folders since r2.12.1 (byte-identical) |
