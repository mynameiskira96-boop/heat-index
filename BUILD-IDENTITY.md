# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.3 (Codex r2.3.2 recheck note on r2.3.2)** (live; `APPV='r2.3.3'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795015967-4708` (published and read back) · 505 files (cap 512) |
| Live `index.html` sha256 | `6505947e5557cce82ba2ccadccb4990f64fa703e4612c1abfa9e3b237a3e32d4` (833,126 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.2, sha256 `a5692a819ea0a4fac55b469dc65f8882fd52b2d2e293274ce27b10082ab724c8` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795015966-29bd` (`source/heat-index-r2.3.3.json` bundle; releases r2.3.3 + r2.3.2; the live art incl. the 66 cutaways) · 508 files |
| Art | 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **455/455 tests · 594/594 mutants** · baseline r2.3.2 PASS both ways · Node 24.22.3 (191 s) and Node 22.23.5 (191 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.3.md` · `docs/REVIEW-r2.3.2.md` · `docs/REVIEW-r2.3.1.md` · `docs/REVIEW-r2.3.md` |
