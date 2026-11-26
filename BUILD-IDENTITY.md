# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.6.5 "Close-ups anywhere"** (live; `APPV='r2.6.5'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795652718-5d3d` · 510 files |
| Live `index.html` sha256 | `b86ba5d213bf766ce54eb0f73cd5eb91dc31042b848a992da9e6ddcaa1c9ba20` (992,993 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm run build` → same sha256 (checked 2026-11-26, Node 24.22.3) |
| Rollback / baseline release | r2.6.4, sha256 `35a593675f87fb7b41d729867bdd8835f92968e472880f4d545e397b65f614cf` |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795652741-30f7` (releases r2.6.5 + r2.6.4, r2.6.2 source bundle, r2.6.3–r2.6.5 patches, `qa/tests-r2.6.5.txt`, art) · 509 files |
| Art | Unchanged since r2.4.3: the page's generated art line is identical, so `art-manifest.json` and `art-pics.json` are current. |
| How this source was made | Rebuilt from the live page onto the commented r2.4.3 source: see `docs/RECONSTRUCTION-r2.6.5.md`. |
| QA in this repo | `npm run check` passes. `gate:quick`: save compatibility with r2.6.4 PASS both ways; tests 425/597, because `hi/qa` is still the r2.4.3 suite (see the reconstruction doc). The r2.6.3–r2.6.5 checks that ran at release are listed in `docs/DEV-NOTES.md` §0. |
| What changed | r2.4.4 – r2.6.5: `docs/DEV-NOTES.md` §9; r2.6.3 – r2.6.5 edits: `docs/patches-r2.6.3-to-r2.6.5.txt` |
