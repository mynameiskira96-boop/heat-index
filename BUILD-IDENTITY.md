# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.16 "Wanting words" (owner lab trail: wanting words never read as a stop; real stops still stop; voice on every spoken line)** (live; `APPV='r2.3.16'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795091965-fa12` (published and read back) · 510 files (cap 512) |
| Live `index.html` sha256 | `948106afb54620fb95b484b4cdb53c4204b4dc31cc435e45a152ef6580c75de4` (925,577 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.15, sha256 `24879914df0c5475392f28bf724bb0a2e6f9a3c6cdbac0dd9cedc391cb244cf3` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795091957-f551` (`source/heat-index-r2.3.16.json` bundle incl. hi/voice; releases r2.3.16 + r2.3.15; the live page art) · 507 files |
| Art | **r2.3.8:** 42 more sheets (Akari stage, close-ups and faces; Haruka close-ups and faces; 111 files with tiers) live in the live artifact's asset store, addressed by `u` in `art-pics.json`. 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **517/517 tests · 708/708 mutants** · baseline r2.3.15 PASS both ways · Node 22.23.5 (257 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.16.md` · `docs/REVIEW-r2.3.15.md` · `docs/REVIEW-r2.3.14.md` · `docs/REVIEW-r2.3.13.md` |
