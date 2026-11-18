# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3 "Clean slate" (save break + numbers/homes pilot on r2.2.9)** (live; `APPV='r2.3'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795006547-4390` (published and read back) · 505 files (cap 512) |
| Live `index.html` sha256 | `f632d4c188e8d8d0fa4be35562933bd0c064df31d03f6e1f3974a011f9d9938e` (826,416 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.2.9, sha256 `f99e2925ab8924cc73457335af0a83a0fa244ba4ea5a4fc5c72ba0d26610a6dd` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795006540-bf40` (`source/heat-index-r2.3.json` bundle, `tools/bundle-source.js`; releases r2.3 + r2.2.9; the live art incl. the 66 cutaways) · 508 files |
| Art | 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **447/447 tests · 572/572 mutants** · baseline r2.2.9 PASS both ways · Node 24.22.3 (272 s) and Node 22.23.5 (267 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.md` · `docs/REVIEW-r2.2.9.md` · `docs/REVIEW-r2.2.8.md` · `docs/REVIEW-r2.2.7.md` |
