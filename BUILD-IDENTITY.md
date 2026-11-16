# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.1c** "Polish" (UI release on top of r2.2.1b; live; `APPV='r2.2.1c'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794826195-cf35` (checked 2026-11-16) |
| Live `index.html` sha256 | `c1bc8d575c3eef145ccdc39ca12b405188fa99c64abcf65891817d9bf1ca751d` (684,588 bytes served; build 683,656 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && node src/build.js r2.2.1c` → same sha256 |
| Rollback / baseline release | r2.2.1b, sha256 `2664230ba4e648d07a779a595caa4b0a69048613f042705da24302d64f20b42e` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794827788-5f9c` |
| Art | 415 files in `art-manifest.json` (414 character/place WebP + `ui-tex-grain.webp`); real files in `art-maps/` (3 maps + the grain) |
| Last full gate (release runs, 2026-11-16) | **351/351 tests · 405/405 mutants** · baseline r2.2.1b PASS both ways · Node 22.23.4 (122 s) and Node 24.22.1 (117 s), 2 workers (`hi/qa/last-gate.json` = Node 22 run) |
| What changed | r2.2.1c: UI only (DEV-NOTES §3 "Polish", tests H11-UI1/2, mutants M423–M425, `tools/ui_art.py`); earlier: `docs/REVIEW-r2.2.1.md`, `REVIEW-r2.2.md`, `REVIEW-r2.1.7.md`, `REVIEW-r2.1.6.md` |
