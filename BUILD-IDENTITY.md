# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.13 "Her voice" (voice marks and VOICE NOW in intimate turns, intensity on the page, act camera on cutaways; Codex SL-02/03/04)** (live; `APPV='r2.3.13'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795078522-71a0` (published and read back) · 504 files (cap 512) |
| Live `index.html` sha256 | `2717b007798a23462baaeb5d8c26e9a9d91c097c439ad976dc57f53ab2b330a4` (908,244 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.12, sha256 `deaa7b8481841f3219b33ac3475180b5f6115fa02f14e318fc05f0d59dd06f68` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795078473-e223` (`source/heat-index-r2.3.13.json` bundle; releases r2.3.13 + r2.3.12; the live page art) · 507 files |
| Art | **r2.3.8:** 42 more sheets (Akari stage, close-ups and faces; Haruka close-ups and faces; 111 files with tiers) live in the live artifact's asset store, addressed by `u` in `art-pics.json`. 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **505/505 tests · 681/681 mutants** · baseline r2.3.12 PASS both ways · Node 22.23.5 (499 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.13.md` · `docs/REVIEW-r2.3.12.md` · `docs/REVIEW-r2.3.11.md` · `docs/REVIEW-r2.3.10.md` |
