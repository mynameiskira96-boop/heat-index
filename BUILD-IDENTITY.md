# Build identity of this snapshot

| Item | Value |
|---|---|
| Release | **r2.8.1 "QA pass"** (live; `APPV='r2.8.1'`) |
| Live artifact | slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1795700385-9dba` · 510 files |
| Live `index.html` sha256 | `203fee3d5365299f1357957b3402af190c16cf3fa8c0c91865dfcde023ada95c` (1,025,650 bytes) |
| Rebuilt from `hi/src` | `node tools/prepare-art.js && cd hi && npm install && npm run build` → same sha256 (checked 2026-11-26, Node 24.22.3) |
| Rollback / baseline release | r2.8.0, sha256 `d3affa359f797371778f61d681627f353edd6e0c098a309b47baee0a8d4bb364` (1,022,257 bytes) |
| Source archive | private artifact `b961b172-8ca7-4bd7-b238-5474a3c08aee`, version `1795700411-036c` (releases r2.8.1 + r2.8.0, r2.6.5 → r2.8.0 and r2.8.0 → r2.8.1 source patches, r2.6.2 source bundle, `qa/t-qa281-r2.8.1.txt`, `qa/t-world-r2.8.1.txt`, art) · 511 files |
| Art | Asset store unchanged (111 sheets + 14 music tracks); r2.8.0 changed only `art-maps/ui-atlas-ic.json`. |
| How this source was made | `main` r2.6.5 (see `docs/RECONSTRUCTION-r2.6.5.md`) plus the archive's two source patches, applied 2026-11-26. |
| QA in this repo | `npm run check` passes. `node qa/t-world.js dist/heat-index-r2.8.1.html` 6,246/6,246; `node qa/t-qa281.js dist/heat-index-r2.8.1.html` 73/73. `gate:quick` against r2.8.0 (run at release): save compatibility PASS both ways; tests 422/597, because `hi/qa` is still the r2.4.3 suite. Known intended failures: J23d, J23e, J25a, J25f (since r2.8.0), J4 (since r2.8.1). |
| What changed | r2.7.0 – r2.8.1: `docs/DEV-NOTES.md` §0 and §9; the r2.8.1 QA pass: `docs/REVIEW-r2.8.1.md` |
