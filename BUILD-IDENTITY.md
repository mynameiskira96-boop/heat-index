# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.1 "Mend"** (live; `APPV='r2.2.1'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794818863-3a92` (checked 2026-11-16) |
| Live `index.html` sha256 | `cb76414841ad5c881364899fb05eee4f47521af74f80cb236e6a5e6b6d0f77b8` (655,658 bytes served; build 654,503 bytes) |
| Rebuilt from `hi/src` | `node src/build.js r2.2.1` → same sha256 |
| Rollback / baseline release | r2.2, sha256 `ad26d6afe3e3cc7b3798344c3c3efacf34ffcfb43a58efbfc149e52c53f55db6` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794818847-9c2c` |
| Art | unchanged: 414 WebP files in `art-manifest.json`; 3 maps in `art-maps/` |
| Last full gate (release runs, 2026-11-16) | **346/346 tests · 397/397 mutants** · baseline r2.2 PASS both ways · Node 22.23.4 (134 s) and Node 24.22.1 (128 s), 2 workers (`hi/qa/last-gate.json` = Node 22 run) |
| What changed | `docs/REVIEW-r2.2.1.md` (since r2.2); earlier: `docs/REVIEW-r2.2.md`, `REVIEW-r2.1.7.md`, `REVIEW-r2.1.6.md` |
