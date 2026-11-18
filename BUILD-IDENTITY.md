# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.7 "Foundation, proven" (Codex r2.3.6 recheck fix)** (live; `APPV='r2.3.7'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795035873-df29` (published and read back) · 505 files (cap 512) |
| Live `index.html` sha256 | `66488fabffb9c8eab7b822d003c133e9cf07c3d98ed91241b75abcbc8ec7752b` (850,843 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.6, sha256 `5d97e247c03d7693ab883275f63019d824bd2c9e1cbd060ddbed88bb1da2968f` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795035913-0e13` (`source/heat-index-r2.3.7.json` bundle; releases r2.3.7 + r2.3.6; the live art incl. the 66 cutaways) · 508 files |
| Art | 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **487/487 tests · 636/636 mutants** · baseline r2.3.6 PASS both ways · Node 22.23.5 (328 s) and Node 24.22.3 (334 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.6.md` · `docs/REVIEW-r2.3.5.md` · `docs/REVIEW-r2.3.4.md` · `docs/REVIEW-r2.3.3.md` |
