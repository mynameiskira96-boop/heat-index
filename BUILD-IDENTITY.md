# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.18 "Frozen" (Codex consistency and presentation brief: a genuine no can stop something starting, one consent sentence for both writers, Stop pre-empts every cue; core interfaces frozen)** (live; `APPV='r2.3.18'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795101877-9731` (published and read back) · 510 files (cap 512) |
| Live `index.html` sha256 | `58c71fc68717a8de6944e70f2c5eab5774194fa00abd5464313a3f2fec9dece2` (930,146 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.17, sha256 `351b34ac52bad14b7d679e20eaaf1960b331441e3f701a7cefde1881df23379f` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795101920-ea63` (`source/heat-index-r2.3.18.json` bundle incl. hi/voice; releases r2.3.18 + r2.3.17; the live page art) · 507 files |
| Art | **r2.3.8:** 42 more sheets (Akari stage, close-ups and faces; Haruka close-ups and faces; 111 files with tiers) live in the live artifact's asset store, addressed by `u` in `art-pics.json`. 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **529/529 tests · 728/728 mutants** · baseline r2.3.17 PASS both ways · Node 24.22.3 (173 s) and Node 22.23.5 (176 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.18.md` · `docs/REVIEW-r2.3.17.md` · `docs/REVIEW-r2.3.16.md` · `docs/REVIEW-r2.3.15.md` |
