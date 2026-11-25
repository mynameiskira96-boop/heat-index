# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.4.3 "Same side" (owner Day 20 lab trail on r2.4.2: the reader knows the agreed group again and asks about unwillingness; refused drafts never become story; a stop she can come back from herself; "wait, me first" is leading; leaner prompts and code)** (live; `APPV='r2.4.3'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795578840-d142` (published and read back) · 510 files (cap 512) |
| Live `index.html` sha256 | `2a208ed3dd042f22e199d3701141559f1e26fbd944dea0dd0a3bd6919b8be269` (1,009,831 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.4.2, sha256 `2625eb375977f53aea28755d411b8eb671166af4d1f811f7df57545d125c7c21` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795578872-dff5` (`source/heat-index-r2.4.3.json` bundle incl. hi/voice; releases r2.4.3 + r2.4.2; the live page art) · 507 files |
| Art | **r2.3.8:** 42 more sheets (Akari stage, close-ups and faces; Haruka close-ups and faces; 111 files with tiers) live in the live artifact's asset store, addressed by `u` in `art-pics.json`. 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **597/597 tests · 847/847 mutants** · baseline r2.4.2 PASS both ways · Node 24.22.3 (274 s) and Node 22.23.5 (tests 597/597, baseline PASS both ways) · SIMS PASS · gate --workers 1 (machine memory limit) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.4.3.md` · `docs/REVIEW-r2.4.2.md` · `docs/REVIEW-r2.3.20.md` · `docs/REVIEW-r2.3.19.md` |
