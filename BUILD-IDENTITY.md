# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.1f** (r2.2.1e + Sora night bokeh loop; live; `APPV='r2.2.1f'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794836900-b457` (checked 2026-11-16) |
| Live `index.html` sha256 | `d4d38752e75ea6adb286974839fc48b3f42805b32711bbc78d8398f2036dd424` (build 687,340 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && node src/build.js r2.2.1f` → same sha256 |
| Rollback / baseline release | r2.2.1e, sha256 `9a33717799934a7c6557c5f91854a3e9381be2ead58e8e26dbdd59a9c4fcb647` |
| Source | private release archive `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794836902-ffb0` |
| Art | 467 files in `art-manifest.json`; real files in `art-maps/` (3 maps, the grain, 42 icons, 9 stickers, `ui-v-bokeh.mp4`) |
| Last full gate (release runs, 2026-11-16) | **356/356 tests · 414/414 mutants** · baseline r2.2.1e PASS both ways · Node 22.23.4 (128 s) and Node 24.22.1 (121 s) · `npm run sims` SIMS PASS |
| What changed | r2.2.1f: first video loop (ENGINE-BASELINE v1.2). r2.2.1e: rendered icons/stickers. r2.2.1d: Codex PC-02…PC-07. r2.2.1c: UI Polish |
