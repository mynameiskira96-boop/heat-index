# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.3.2 (Codex r2.3.1 recheck fixes on r2.3.1)** (live; `APPV='r2.3.2'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795013532-cb94` (published and read back) · 505 files (cap 512) |
| Live `index.html` sha256 | `a5692a819ea0a4fac55b469dc65f8882fd52b2d2e293274ce27b10082ab724c8` (831,652 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.3.1, sha256 `85aad4aae13c0658aa8d785c3ed2bc1662bbd7930783bb30a4a111fd6190cde8` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795013526-45d9` (`source/heat-index-r2.3.2.json` bundle; releases r2.3.2 + r2.3.1; the live art incl. the 66 cutaways) · 508 files |
| Art | 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **454/454 tests · 589/589 mutants** · baseline r2.3.1 PASS both ways · Node 24.22.3 (196 s) and Node 22.23.5 (200 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.3.2.md` · `docs/REVIEW-r2.3.1.md` · `docs/REVIEW-r2.3.md` · `docs/REVIEW-r2.2.9.md` |
