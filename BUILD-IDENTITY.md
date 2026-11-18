# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.7 "Hold fast" (Codex r2.2.6 prod-check fixes)** (live; `APPV='r2.2.7'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794986849-85d3` (published and read back) · 439 files (cap 512) |
| Live `index.html` sha256 | `9ab7485c86afbb92253f8d71bf862ce0a29a06c693dc90a3cb1827c9da6514e6` (795,024 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.2.6, sha256 `43584aefc75220f793c29def1f306fcb0c970ad42aee67b648f6b57ab6a229e1` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794986841-5935` (`source/heat-index-r2.2.7.json` bundle, `tools/bundle-source.js`; releases r2.2.7 + r2.2.6; the live art) · 442 files |
| Art | 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate | **433/433 tests · 537/537 mutants** · baseline r2.2.6 PASS both ways · Node 22.23.4 (222 s) and Node 24.22.1 (223 s) · `npm run sims` SIMS PASS |
| What changed | this release: `docs/REVIEW-r2.2.7.md` · `docs/REVIEW-r2.2.6.md` · `docs/REVIEW-r2.2.5.md` · `docs/REVIEW-r2.2.4.md` |
