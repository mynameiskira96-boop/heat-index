# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.1d** (r2.2.1c "Polish" + Codex production-check fixes PC-02…PC-07; live; `APPV='r2.2.1d'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794830690-97b2` (checked 2026-11-16) |
| Live `index.html` sha256 | `aadb149ae363cefcd7ad8cc86983957171ac2cc877a2a8a3bdd096e72acba5a1` (686,445 bytes served; build 685,513 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && node src/build.js r2.2.1d` → same sha256 |
| Rollback / baseline release | r2.2.1c, sha256 `c1bc8d575c3eef145ccdc39ca12b405188fa99c64abcf65891817d9bf1ca751d` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794830688-888a` |
| Art | 415 files in `art-manifest.json` (414 character/place WebP + `ui-tex-grain.webp`); real files in `art-maps/` (3 maps + the grain) |
| Last full gate (release runs, 2026-11-16) | **356/356 tests · 414/414 mutants** · baseline r2.2.1c PASS both ways · Node 22.23.4 (126 s) and Node 24.22.1 (116 s), 2 workers (`hi/qa/last-gate.json` = Node 22 run) · `npm run sims` SIMS PASS |
| What changed | r2.2.1d: Codex PC-02…PC-07 (DEV-NOTES §0, §3; tests H12-PC02…PC07; mutants M426–M434). r2.2.1c: UI only (DEV-NOTES §3 "Polish", H11-UI1/2, M423–M425, `tools/ui_art.py`) |
