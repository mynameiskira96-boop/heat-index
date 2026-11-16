# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.1e** (r2.2.1d + rendered icons and mood stickers; live; `APPV='r2.2.1e'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794834869-44c0` (checked 2026-11-16) |
| Live `index.html` sha256 | `9a33717799934a7c6557c5f91854a3e9381be2ead58e8e26dbdd59a9c4fcb647` (build 687,324 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && node src/build.js r2.2.1e` → same sha256 |
| Rollback / baseline release | r2.2.1d, sha256 `aadb149ae363cefcd7ad8cc86983957171ac2cc877a2a8a3bdd096e72acba5a1` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794834910-95f7` |
| Art | 466 files in `art-manifest.json`; real files in `art-maps/` (3 maps, the grain, 42 `ui-ic-*`, 9 `ui-fx-*`) |
| Last full gate (release runs, 2026-11-16) | **356/356 tests · 414/414 mutants** · baseline r2.2.1d PASS both ways · Node 22.23.4 (130 s) and Node 24.22.1 (119 s) · `npm run sims` SIMS PASS |
| What changed | r2.2.1e: rendered icons shown only at large sizes (`ri2` wrapper), stickers placed beside the head, `ui_art.py` sliver removal. r2.2.1d: Codex PC-02…PC-07. r2.2.1c: UI Polish |
