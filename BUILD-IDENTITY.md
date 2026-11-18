# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.2.5 "Mend the keep"** (Codex r2.2.4 recheck: SV-01…04, D-N2…5, P-01…06, WP-03/04; live; `APPV='r2.2.5'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1794963209-dde7` (published and read back 2026-11-18) · 482 files (cap 512) |
| Live `index.html` sha256 | `ee3bd03d4ed71bcc9751a2275b7c7e5ad7621953beac6f675358f192d386f154` (741,190 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked from a fresh copy) |
| Rollback / baseline release | r2.2.4, sha256 `310e9bebe3708e0f4aabb1e4242e4ae6b5d56cf05f30b60f4ba06e0c817121fc` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee` (`source/heat-index-r2.2.5.json` bundle, `tools/bundle-source.js`) |
| Art | 483 entries in `art-manifest.json` (481 published + 2 atlas JSONs that are build inputs). Real files in `art-maps/`: the 3 maps, the grain, both atlases + JSONs, every `ui-*` still and loop. Single icons in `art-src/icons/` (repack: `python3 tools/ui_art.py atlas art-src/icons ic`). Place and character photos are placeholders. |
| Last full gate (release runs, 2026-11-17) | **388/388 tests · 468/468 mutants** · baseline r2.2.3 PASS both ways · Node 22.23.4 (190 s) and Node 24.22.1 (190 s) · `npm run sims` SIMS PASS |
| What changed | r2.2.5: see `docs/REVIEW-r2.2.5.md`. r2.2.4: see `docs/REVIEW-r2.2.4.md`. r2.2.3: see `docs/REVIEW-r2.2.3.md`. r2.2.2: see `docs/REVIEW-r2.2.2.md`. |
