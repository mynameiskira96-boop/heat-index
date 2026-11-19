# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.11 "Real stops only"** (live; `APPV='r2.3.11'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795069299-6c8a` (published and read back) · 504 files (cap 512) |
| Live `index.html` sha256 | `cfd7770ef91f34cb87535b8ab2f5da4a2db786e17f87e20a003af8752b8a6264` (891,838 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.10, sha256 `5287758612507f4fb180e2816e06613dc04b72f6b89a4769cfc1996f7ca553a1` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795063180-1850` (`source/heat-index-r2.3.9.json` bundle; releases r2.3.9 + r2.3.8; the live page art) · 508 files |
| Art | **r2.3.8:** 42 more sheets (Akari stage, close-ups and faces; Haruka close-ups and faces; 111 files with tiers) live in the live artifact's asset store, addressed by `u` in `art-pics.json`. 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **497/497 tests · 668/668 mutants** · baseline r2.3.10 PASS both ways · Node 22.23.5 (461 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.10.md` · `docs/REVIEW-r2.3.9.md` · `docs/REVIEW-r2.3.8.md` · `docs/REVIEW-r2.3.7.md` |
