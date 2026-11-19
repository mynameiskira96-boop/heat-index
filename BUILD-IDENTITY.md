# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.8 "Scene Lab"** (live; `APPV='r2.3.8'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795060423-a92c` (published and read back) · 505 files (cap 512) |
| Live `index.html` sha256 | `211dfb62873420e0ca97f7216afbfd6b74fbd4fdf2c68ced6df22aff40c0bc61` (884,215 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.7, sha256 `66488fabffb9c8eab7b822d003c133e9cf07c3d98ed91241b75abcbc8ec7752b` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795060536-d1f0` (`source/heat-index-r2.3.8.json` bundle; releases r2.3.8 + r2.3.7; the live page art) · 508 files |
| Art | **r2.3.8:** 42 more sheets (Akari stage, close-ups and faces; Haruka close-ups and faces; 111 files with tiers) live in the live artifact's asset store, addressed by `u` in `art-pics.json`. 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **493/493 tests · 657/657 mutants** · baseline r2.3.7 PASS both ways · Node 22.23.5 (321 s) and Node 24.22.3 (319 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.8.md` · `docs/REVIEW-r2.3.7.md` · `docs/REVIEW-r2.3.6.md` · `docs/REVIEW-r2.3.5.md` |
