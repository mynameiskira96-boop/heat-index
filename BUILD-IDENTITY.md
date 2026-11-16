# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.1.6 "Hold"** (live; `APPV='r2.1.6'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794798616-3927` (checked 2026-11-16) |
| Live `index.html` sha256 | `02e2d7251b87d4b4917a5d236c2cf42c1512a8898e4cb0e4e707c0b1308e7842` (603,038 bytes) |
| Rebuilt from `hi/src` | `node src/build.js r2.1.6` → same sha256 (verified at export from a clean clone) |
| Rollback / baseline release | r2.1.5b, sha256 `368c67aa8a0a368bbc30218f4c0a548dd57761ef379e1630bc38d7704e0a680b` (the snapshot Codex audited) |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794798637-4e4b` |
| Art | unchanged: 414 WebP files in `art-manifest.json`; 3 maps in `art-maps/` |
| Last full gate (release runs, 2026-11-16) | 289/289 tests · 305/305 mutants · baseline r2.1.5b PASS both ways · Node 22.23.4 (115 s) and Node 24.22.1 (186 s) (`hi/qa/last-gate.json` = Node 22 run) |
| What changed since r2.1.5b | `docs/REVIEW-r2.1.6.md` |
