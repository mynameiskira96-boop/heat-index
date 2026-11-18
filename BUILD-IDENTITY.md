# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.8 "Same story" (Codex r2.2.7 verification fixes on r2.2.7)** (live; `APPV='r2.2.8'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794992548-de75` (published and read back) · 439 files (cap 512) |
| Live `index.html` sha256 | `1827ea196ab54d29a298e4ac3fc5c435df0559570bcd120bf39e30a37fb08dcc` (798,519 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.2.7, sha256 `9ab7485c86afbb92253f8d71bf862ce0a29a06c693dc90a3cb1827c9da6514e6` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794992535-a022` (`source/heat-index-r2.2.8.json` bundle, `tools/bundle-source.js`; releases r2.2.8 + r2.2.7; the live art) · 442 files |
| Art | 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **437/437 tests · 546/546 mutants** · baseline r2.2.7 PASS both ways · Node 24.22.3 (229 s) and Node 22.23.5 (221 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.2.8.md` · `docs/REVIEW-r2.2.7.md` · `docs/REVIEW-r2.2.6.md` · `docs/REVIEW-r2.2.5.md` |
