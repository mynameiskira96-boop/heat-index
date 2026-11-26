# Heat Index — source snapshot r2.6.5 (review copy)

Heat Index is an adult interactive-fiction visual novel shipped as **one self-contained HTML page** (plus its own WebP art). Scenes are written live by Claude through the host platform's `sample` capability; the page owns all state and enforces the safety and canon rules in code. This repository is a **read-only snapshot for independent review**; development continues elsewhere. See `BUILD-IDENTITY.md` for the exact version.

## Layout
```
hi/src/          game-data.js, engine.js, io.js, art.js, ui.js, ui.css, shell.html, build.js
hi/qa/           run-qa.js (gate: tests + mutation harness + safety probes + save-compat),
                 flow sims, prompt/size measurements, screenshot scripts, save fixtures,
                 last-gate.json (result of the last release gate), mutcheck.js (mutant pattern pre-check)
hi/releases/     heat-index-r2.6.5.html (live) and heat-index-r2.6.4.html (rollback/baseline)
tools/           art_cells.py + art_pack.py + face_find.py (character art: lossless cells, packed sheets with preview tiers, face crops), art_build.py (older single-file pipeline, kept for rollbacks), ui_art.py (UI art: sheets, stills, loops, atlas), prepare-art.js (placeholder art + packed index for builds), split-page.js (cut a built page back into its parts), bundle-source.js (archive bundle), release-docs.js (release numbers in these docs)
art-manifest.json  every art file with size and sha256 (+ the two atlas JSONs, build inputs)
art-maps/        real map images and every real ui-* file (atlases, stills, loops); place/character photos are placeholders
art-src/icons/   the single icons and stickers the atlases are packed from
docs/            DEV-NOTES (status, architecture, roadmap), ENGINE-BASELINE (architecture rules),
                 CANON-GUIDE, CANON-INDEX (every binding rule by ID), QA-AUDIT-2026-11 (audit of r2.0.13), REVIEW-r2.1.6, REVIEW-r2.1.7, REVIEW-r2.2, REVIEW-r2.2.1 … REVIEW-r2.4.3 (what each release changed), RECONSTRUCTION-r2.6.5 (how the r2.6.5 source was restored), patches-r2.6.3-to-r2.6.5
AGENTS.md        instructions for automated reviewers
```

## Build and test (Node 18+)
```
node tools/prepare-art.js        # creates hi/art/: real maps + zero-byte placeholders + pics.json (build needs names and the packed index)
cd hi
npm install                      # jsdom 24
npm run build                    # → dist/heat-index-r2.6.5.html; prints sha256 (must equal BUILD-IDENTITY)
npm run check                    # node --check on the page's script
npm run gate:quick               # all tests + save compatibility with r2.6.4 (~2 min; the suite is still r2.4.3's, see BUILD-IDENTITY)
npm run gate                     # full gate incl. 847 mutants (~3 min)
```
`build.js` strips comments from the shipped page. The gate loads the page headless in jsdom with a scripted fake model and fake storage.

Optional: `qa/shots-*.js` take phone-size screenshots with Playwright/Chromium; they `require` Playwright from `/opt/npm-tools/node_modules/playwright` (the original build machine). Install Playwright and adjust that path locally if you want them; they are not part of the gate. `tools/art_build.py` needs Python with rembg, pillow and numpy and the original PNG sheets (not included).

## Not included
- The published character and place images (438 files: packed character sheets with `pv/` and `md/` tiers, and place photos). The build and tests only need their names (`art-manifest.json`); placeholders are created by `prepare-art.js`. Drop the real files into `hi/art/` to view the game with art.
- The full canon pack (files 00–33, kept in a separate private project). `docs/CANON-INDEX.md` lists every binding rule by ID.
- Credentials, player saves, caches and build output. `hi/qa/fixture-*.json` are QA test saves used by the compatibility tests.

## Running the page
The page expects the Claude artifact runtime (`sample`, `db`, `user`, `downloads` capabilities). Opened in a plain browser it loads but cannot write scenes; the QA harness provides stand-ins.
