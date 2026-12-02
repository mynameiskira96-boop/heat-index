# Build identity

| Item | Value |
|---|---|
| Release | **r3.0.0 "Closing Time"** (live; `APPV='r3.0.0'`, 2026-12-02), built from this repo: Volume 1 to the epilogue (docs/STORY-V1-EXPANSION.md) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796193071-42a3` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `e595fa2166589a88579be4ecde18feb1ec4c47a94c11af78ae44c2314911d4cd` (1,205,045 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). `tools/split-page.js` on the live page reproduces `src/` exactly. |
| Rollback release | r2.13.1, sha256 `b55ce116eb36732e2cbf793c5cbe2dff492d7ec78f60f36bba39ee17594a7121` (same save format; r3.0.0 adds only flags: `fx:B-13`, `fx:B-16`, `b17`, `fireWarned`, `fireExt`, `fireWatch`, `volume1`, and `arcSummary.B`; r2.13.1 loads them, tested in t-r300 S1) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` (manifest refreshed from the live file list) |
| Checks on this build | `qa/tests-r3.0.0.txt` (t-r300 150/150, t-r2131 107/107, t-r2130 41/41, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r2.13.1 7/7, sim-week and ui-smoke 0 errors, the Volume 1 audit (85 days) a–g green, prompts within ceilings, asset budget ok) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts (no comment stripping: the shipped text is the source); engine, UI and game data in domain folders since r2.12.1 (byte-identical) |
