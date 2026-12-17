# Build identity

| Item | Value |
|---|---|
| Release | **r5.2.0** (live; `APPV='r5.2.0'`, 2026-12-17): free time is the What now card; class mornings are a choice; idle activities cut (`docs/DEV-NOTES.md` §1). Schema 36, unchanged: r5.1 saves load. |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1797510793-d26f` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store |
| Live `index.html` sha256 | `9815da549b890de17e0f019ec404a71c53f854ad5380d21885e4677a04e979bf` (956,510 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256. The build strips comments from the shipped page only; `tools/strip-verify.mjs` proves the shipped script's tokens equal the source's. |
| Rollback release | r5.1.0, sha256 `e18bfa243e3dbd14e54522a19e34aa58b10f4ccf3aa3a621ecbdb98e8b0b5291` (schema 36: saves carry over) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` |
| Checks on this build | `npm test` (21 suites including `qa/t-r520.js` and `tools/dead-code.mjs --css`), strip-verify identical, the world audit green (a–h; h takes every What now row), prompt archetypes +0 vs r5.1.0, page checks ui-core, ui-smoke, ui-lines, ui-invite, ui-cinema, ui-stage, ui-audit. |
| How this source was made | the live r2.11.2 page cut into its parts; engine, UI and game data in domain folders since r2.12.1; r5.0–r5.2 on the branch `core`, merged to `main` at each release |
