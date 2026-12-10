# Build identity

| Item | Value |
|---|---|
| Release | **r5.1.0** (live; `APPV='r5.1.0'`, 2026-12-10): the small core after the owner's keep-list pass (`docs/DEV-NOTES.md` §1). Schema 36: every older save is cleared (owner: past saves do not matter). |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796896131-a3a9` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store |
| Live `index.html` sha256 | `e18bfa243e3dbd14e54522a19e34aa58b10f4ccf3aa3a621ecbdb98e8b0b5291` (988,777 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256. The build strips comments from the shipped page only; `tools/strip-verify.mjs` proves the shipped script's tokens equal the source's. |
| Rollback release | r3.3.1, sha256 `9edef5aadef0dc5ea8d0e9110d0f6f32e35bfd285f897a88ce0c8dbebffbad79` (schema 33: a rollback clears r5 saves) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` |
| Checks on this build | `npm test` (20 suites including `tools/dead-code.mjs --css`), strip-verify identical, the world audit green, prompt archetypes within ceilings, page checks ui-core, ui-smoke, ui-lines, ui-invite, ui-cinema, ui-stage, ui-audit; the owner's day-3 trail: 28 calls, 0 refusals. |
| How this source was made | the live r2.11.2 page cut into its parts; engine, UI and game data in domain folders since r2.12.1; r5.0–r5.1 on the branch `core`, merged to `main` at this release |
