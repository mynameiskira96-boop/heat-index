# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.1b** (owner rulings on top of r2.2.1 "Mend"; live; `APPV='r2.2.1b'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794821328-2638` (checked 2026-11-16) |
| Live `index.html` sha256 | `2664230ba4e648d07a779a595caa4b0a69048613f042705da24302d64f20b42e` (659,528 bytes served; build 658,596 bytes) |
| Rebuilt from `hi/src` | `node src/build.js r2.2.1b` → same sha256 |
| Rollback / baseline release | r2.2.1, sha256 `cb76414841ad5c881364899fb05eee4f47521af74f80cb236e6a5e6b6d0f77b8` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794821326-0f62` |
| Art | unchanged: 414 WebP files in `art-manifest.json`; 3 maps in `art-maps/` |
| Last full gate (release runs, 2026-11-16) | **349/349 tests · 402/402 mutants** · baseline r2.2.1 PASS both ways · Node 22.23.4 (138 s) and Node 24.22.1 (132 s), 2 workers (`hi/qa/last-gate.json` = Node 22 run) |
| What changed | `docs/REVIEW-r2.2.1.md` (since r2.2, incl. the r2.2.1b rulings section); earlier: `docs/REVIEW-r2.2.md`, `REVIEW-r2.1.7.md`, `REVIEW-r2.1.6.md` |
