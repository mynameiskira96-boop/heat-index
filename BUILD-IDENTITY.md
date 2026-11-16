# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.1.7 "Steady"** (live; `APPV='r2.1.7'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794803122-479c` (checked 2026-11-16) |
| Live `index.html` sha256 | `b25f47b607531968fed165fe469c935a0183e03bbfa1def55fac589a782d58e6` (614,302 bytes) |
| Rebuilt from `hi/src` | `node src/build.js r2.1.7` → same sha256 (verified from a clean clone) |
| Rollback / baseline release | r2.1.6, sha256 `02e2d7251b87d4b4917a5d236c2cf42c1512a8898e4cb0e4e707c0b1308e7842` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794803117-9954` |
| Art | unchanged: 414 WebP files in `art-manifest.json`; 3 maps in `art-maps/` |
| Last full gate (release runs, 2026-11-16) | **309/309 tests · 337/337 mutants** · baseline r2.1.6 PASS both ways · Node 22.23.4 (98 s) and Node 24.22.1 (104 s), 2 workers (`hi/qa/last-gate.json` = Node 22 run) |
| What changed | `docs/REVIEW-r2.1.7.md` (since r2.1.6) and `docs/REVIEW-r2.1.6.md` (since r2.1.5b) |
