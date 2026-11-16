# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.2 "World pack"** (owner art batch 2 + UI art 2; live; `APPV='r2.2.2'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794853235-890e` (checked 2026-11-16) · 482 files (cap 512) |
| Live `index.html` sha256 | `8d7c780383b0401e490780ac0be8969ca21a100522fc352dc59b55df237da374` (build 706,816 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.2.1f, sha256 `d4d38752e75ea6adb286974839fc48b3f42805b32711bbc78d8398f2036dd424` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794853418-d536` (`source/heat-index-r2.2.2.json` bundle) |
| Art | 483 entries in `art-manifest.json` (481 published + 2 atlas JSONs that are build inputs). Real files in `art-maps/`: the 3 maps, the grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/` (repack: `python3 tools/ui_art.py atlas art-src/icons ic`). Place and character photos are placeholders. |
| Last full gate (release runs, 2026-11-16) | **364/364 tests · 427/427 mutants** · baseline r2.2.1f PASS both ways · Node 22.23.4 (192 s) and Node 24.22.1 (175 s) · `npm run sims` SIMS PASS |
| What changed | r2.2.2: see `docs/REVIEW-r2.2.2.md`. r2.2.1f: first video loop. r2.2.1e: rendered icons/stickers. r2.2.1d: Codex PC-02…PC-07. |
