# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.20 "Same page" (Day 20 lab trail: the prompt and the checks read one group; a no to leaving and an echoed "Don't." are not stops, a no about him still is; a yes must answer the moment; acts the page shows are recorded; no story cues in the lab; one woman's cutaway in an agreed group, never after her stop; the player's Stop survives rollback)** (live; `APPV='r2.3.20'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795127957-1bda` (published and read back) · 510 files (cap 512) |
| Live `index.html` sha256 | `6a90f5077be98a10ee34e967ca23928f4c529a9f5ad39f7ebfc8e3b3fe67dcfa` (942,815 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.19, sha256 `868fd940e059ca3d99febcdea1035afdd8e0b261759946a3848aff8e6d158cee` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795127946-d2dd` (`source/heat-index-r2.3.20.json` bundle incl. hi/voice; releases r2.3.20 + r2.3.19; the live page art) · 507 files |
| Art | **r2.3.8:** 42 more sheets (Akari stage, close-ups and faces; Haruka close-ups and faces; 111 files with tiers) live in the live artifact's asset store, addressed by `u` in `art-pics.json`. 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **544/544 tests · 767/767 mutants** · baseline r2.3.19 PASS both ways · Node 24.22.3 (170 s) and Node 22.23.5 · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.20.md` · `docs/REVIEW-r2.3.19.md` · `docs/REVIEW-r2.3.18.md` · `docs/REVIEW-r2.3.17.md` |
