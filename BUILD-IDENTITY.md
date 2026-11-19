# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.14 "Her voice, heard" (one short sound per page in intimate scenes from the owner's pack, one voice file per woman, a device setting)** (live; `APPV='r2.3.14'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795086012-b8d4` (published and read back) · 510 files (cap 512) |
| Live `index.html` sha256 | `9e47a4a31ca1cdcd618953477511aa01b29abdbab311e1f23bccf90774cba6f4` (917,378 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.13, sha256 `2717b007798a23462baaeb5d8c26e9a9d91c097c439ad976dc57f53ab2b330a4` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795085998-bd71` (`source/heat-index-r2.3.14.json` bundle incl. hi/voice; releases r2.3.14 + r2.3.13; the live page art) · 507 files |
| Art | **r2.3.8:** 42 more sheets (Akari stage, close-ups and faces; Haruka close-ups and faces; 111 files with tiers) live in the live artifact's asset store, addressed by `u` in `art-pics.json`. 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **508/508 tests · 689/689 mutants** · baseline r2.3.13 PASS both ways · Node 22.23.5 (241 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.14.md` · `docs/REVIEW-r2.3.13.md` · `docs/REVIEW-r2.3.12.md` · `docs/REVIEW-r2.3.11.md` |
