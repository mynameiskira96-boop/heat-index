# Build identity

| Item | Value |
|---|---|
| Release | **r3.3.0 "Foundation Reset"** (live; `APPV='r3.3.0'`, 2026-12-03): saves reset to schema 33 (owner); one script format and normalizer for every mode; act words; one dialogue design system (four type tokens); engine-owned effort, reader routing, diary and memory budget; one "intimate now" rule for the erotic word lists and for reading a stop; dated story events own their slot; tone cards, hunger and aptitudes deleted. Details: DEV-NOTES v108 §0 |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796322313-79d7` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store |
| Live `index.html` sha256 | `a38a6f723f44b20f96ce7a03db4a970555c0824de7ca2d5cf695ca3785da0bd0` (1,157,258 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). Since r3.1.1 the build strips comments from the shipped page only; `tools/strip-verify.mjs` proves the shipped script's tokens equal the source's. |
| Rollback release | r3.2.2, sha256 `38327b5e989db479eaa48037db409769d894b125d32d055094462d3401982b96` (opens an r3.3.0 save; saves r3.2.2 writes are cleared when r3.3.0 returns) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` |
| Checks on this build | `qa/tests-r3.3.0.txt` (t-r330 92/92 first, the full suite, sim-week 0 errors, validate-game, strip-verify identical, the world audit a–g green, 11 prompt archetypes within ceilings, ui-lines/smoke/keep/invite/stage/cinema green). compat.js retired: saves reset by the owner |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts; engine, UI and game data in domain folders since r2.12.1 |
