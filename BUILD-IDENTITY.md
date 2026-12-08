# Build identity

| Item | Value |
|---|---|
| Release | **r3.3.1** (live; `APPV='r3.3.1'`, 2026-12-08): the r3.3.0 foundation plus hygiene fixes (pronouns, thoughts, IN-03/IN-04 retired, short safety core without a woman) and four rebuilds: the prompt layer (intimate only when charged, one home per rule, contract as data), one script reader, `applyReply` in 13 passes, the stylesheet consolidated where provably identical. Details: `docs/REVIEW-RESPONSE-r3.3.0.md`, DEV-NOTES v109 |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796746506-8ebd` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store |
| Live `index.html` sha256 | `9edef5aadef0dc5ea8d0e9110d0f6f32e35bfd285f897a88ce0c8dbebffbad79` (1,153,791 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). Since r3.1.1 the build strips comments from the shipped page only; `tools/strip-verify.mjs` proves the shipped script's tokens equal the source's. |
| Rollback release | r3.3.0, sha256 `a38a6f723f44b20f96ce7a03db4a970555c0824de7ca2d5cf695ca3785da0bd0` (saves open and play both ways; same schema 33) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` |
| Checks on this build | `qa/tests-r3.3.1.txt` (t-r331 58/58, t-passes, the full suite, sim-week 0 errors, strip-verify identical, the world audit green, 13 prompt archetypes within ceilings, ui-lines/smoke/keep/invite/stage/cinema green, compat both ways with r3.3.0, publish read-back). `tools/css-eq.js` proved the stylesheet changes render identically (93 screen states) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts; engine, UI and game data in domain folders since r2.12.1 |
