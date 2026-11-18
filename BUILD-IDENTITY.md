# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.6 "Faces"** (tiered art loader + centred face square + the Codex r2.2.3 items r2.2.5 did not cover, on top of r2.2.5; live; `APPV='r2.2.6'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794979491-250e` (published and read back 2026-11-18) · 439 files (cap 512) |
| Live `index.html` sha256 | `43584aefc75220f793c29def1f306fcb0c970ad42aee67b648f6b57ab6a229e1` (788,398 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.2.5, sha256 `ee3bd03d4ed71bcc9751a2275b7c7e5ad7621953beac6f675358f192d386f154` (its character pictures are no longer published: drawn portraits after a rollback) |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1794979671-7f9b` (`source/heat-index-r2.2.6.json` bundle, `tools/bundle-source.js`; releases r2.2.6 + r2.2.5; the live art) |
| Art | 440 entries in `art-manifest.json` (438 published + 2 atlas JSONs). Character art: 139 packed sheets + 114 `pv/` + 60 `md/` tiers, index in `art-pics.json` (copied to `hi/art/pics.json` by `prepare-art.js`; made by `tools/art_pack.py` from cells cut by `tools/art_cells.py`; face crops from `tools/face-boxes.json`). Real files in `art-maps/`: maps, grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/`. Place and character photos are placeholders. |
| Last full gate (release runs, 2026-11-17) | **388/388 tests · 468/468 mutants** · baseline r2.2.3 PASS both ways · Node 22.23.4 (190 s) and Node 24.22.1 (190 s) · `npm run sims` SIMS PASS |
| What changed | r2.2.6: see `docs/REVIEW-r2.2.6.md`. r2.2.5: `docs/REVIEW-r2.2.5.md`. r2.2.4: `docs/REVIEW-r2.2.4.md`. r2.2.3: `docs/REVIEW-r2.2.3.md`. |
