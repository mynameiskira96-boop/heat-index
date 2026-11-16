# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.1.5b** (live; `APPV='r2.1.5b'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794786772-50d3` (checked 2026-11-16) |
| Live `index.html` sha256 | `368c67aa8a0a368bbc30218f4c0a548dd57761ef379e1630bc38d7704e0a680b` (583,713 bytes) |
| Rebuilt from `hi/src` | `node src/build.js r2.1.5b` → same sha256 (verified at export) |
| Rollback release | r2.1.5, sha256 `9c6770dff4bad6d8a72b8f134dbf4144a3b12ade2b92543bb8008cbf8c8763c3` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794786770-4894`; every file matched its archive sha256 |
| Art | 414 WebP files, listed with sha256 in `art-manifest.json`; 3 map images included in `art-maps/` |
| Last full gate (release run, 2026-11-16) | 265/265 tests · 279/279 mutants · baseline r2.1.5 PASS both ways (`hi/qa/last-gate.json`) |
| Export check (2026-11-16) | build sha256 match · `node --check` OK · tests 265/265, baseline PASS both ways (mutants not re-run) |
