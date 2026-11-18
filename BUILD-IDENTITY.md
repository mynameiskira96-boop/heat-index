# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.4 "Foundation" (M1 acceptance A2–A8)** (live; `APPV='r2.3.4'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795021569-59d1` (published and read back) · 505 files (cap 512) |
| Live `index.html` sha256 | `6839e5db8f1dbf6103aff2c6448fa9cd00aad429601472fdf9b00221bff003a8` (845,702 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.3, sha256 `6505947e5557cce82ba2ccadccb4990f64fa703e4612c1abfa9e3b237a3e32d4` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795021567-ff5a` (`source/heat-index-r2.3.4.json` bundle; releases r2.3.4 + r2.3.3; the live art incl. the 66 cutaways) · 508 files |
| Art | 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **469/469 tests · 618/618 mutants** · baseline r2.3.3 PASS both ways · Node 24.22.3 (226 s) and Node 22.23.5 (226 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.4.md` · `docs/REVIEW-r2.3.3.md` · `docs/REVIEW-r2.3.2.md` · `docs/REVIEW-r2.3.1.md` |
