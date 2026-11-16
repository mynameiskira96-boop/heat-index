# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2 "Bonds and growth"** (live; `APPV='r2.2'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794806476-b4ff` (checked 2026-11-16) |
| Live `index.html` sha256 | `ad26d6afe3e3cc7b3798344c3c3efacf34ffcfb43a58efbfc149e52c53f55db6` (644,481 bytes served; build 643,550 bytes) |
| Rebuilt from `hi/src` | `node src/build.js r2.2` → same sha256 |
| Rollback / baseline release | r2.1.7, sha256 `b25f47b607531968fed165fe469c935a0183e03bbfa1def55fac589a782d58e6` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794806499-001e` |
| Art | unchanged: 414 WebP files in `art-manifest.json`; 3 maps in `art-maps/` |
| Last full gate (release runs, 2026-11-16) | **327/327 tests · 368/368 mutants** · baseline r2.1.7 PASS both ways · Node 22.23.4 (112 s) and Node 24.22.1 (105 s), 2 workers (`hi/qa/last-gate.json` = Node 22 run) |
| What changed | `docs/REVIEW-r2.2.md` (since r2.1.7), `docs/REVIEW-r2.1.7.md`, `docs/REVIEW-r2.1.6.md` |
