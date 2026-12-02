# Build identity

| Item | Value |
|---|---|
| Release | **r3.1.1 "Lean"** (live; `APPV='r3.1.1'`, 2026-12-02), built from this repo: the owner-approved fixes of `docs/LEAN-AUDIT-r3.1.0.md` (Yash no longer listed as his own bystander; leaner prompts; comment-free shipped page; lean phone save; dead CSS gone) on top of r3.1.0 "Heat" (master design v2.1 §0.1–§0.3) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796218603-f901` · 510 files (releases/LIVE-FILES.txt; the build refuses a new one) + 127 assets in the asset store (limit 5,000 assets, 1 GB) |
| Live `index.html` sha256 | `0cd3269997462cf2b82b713c8ae4f7ba9c57c6eee1b74ad32902188f5f465bb5` (1,101,583 bytes; read back from the live link: match) |
| Rebuilt from `src/` | `node build.mjs --check` → same sha256 (Node 24.22.3). Since r3.1.1 the build strips comments from the shipped page only; `tools/strip-verify.mjs` proves the shipped script's tokens equal the source's. |
| Rollback release | r3.0.2, sha256 `4097ace6261d027f1f29c76c83366f345cfe0fc4812b82cb08a2a22babf13100` (same save format; r3.1.1 saves the old phone stores empty with `lh` over them, so r3.0.2 keeps every text: t-r311 B11, t-r2130 P1/P2) |
| Art index | `tools/prepare-art.js && tools/art-index.js --check` → matches `src/art-index.js` |
| Checks on this build | `qa/tests-r3.1.1.txt` (t-r310 65/65, t-r311 50/50, t-r302 31/31, t-r301 67/67, t-r300 150/150, t-r2131 140/140, t-r2130 43/43, t-r2121 37/37, t-r2120 52/52, t-r2120-o1 26/26, t-r2110 68/68, compat vs r3.0.2 and vs r3.1.0 7/7, sim-week 0 errors, ui-smoke 0 errors with the retry flow, ui-keep 5/5, ui-invite 9/9, ui-audit 0 errors, strip-verify identical, the world audit (122 days, 51 invites) a–g green, 9 prompt archetypes within ceilings, art index matches) |
| Previous source | r2.8.1 tree (hi/src, the r2.4.3 QA suite, mutants) kept on the branch `archive/r2.8.1` (tags cannot be pushed from here) |
| How this source was made | the live r2.11.2 page cut into its parts; engine, UI and game data in domain folders since r2.12.1 |
