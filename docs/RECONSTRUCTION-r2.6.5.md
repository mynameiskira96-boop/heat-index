# How the r2.6.5 source got back into this repo (2026-11-26)

## Why it was needed
`main` stopped at r2.4.3. Releases r2.4.4 – r2.6.5 were built in sessions with no GitHub access:
- r2.4.4 – r2.6.2 from a source bundle kept in the private release archive (`source/heat-index-r2.6.2.json`, 6.5 MB on one line);
- r2.6.3 – r2.6.5 by patching the built page directly (`docs/patches-r2.6.3-to-r2.6.5.txt`).

The bundle is too big for the artifact read tool (one 6.5 MB line, the limit is ~1 MB a line), so it could not be restored here.

## What was done instead
1. `tools/split-page.js` cuts a built page back into its parts (`game-data.js`, `engine.js`, `io.js`, `art.js`, `pics.js`, `ui.js`, `ui.css`, the generated `GAME.*` art line). Checked first on r2.4.3: every part equals `strip(src/<file>)` exactly, and the parts reassemble to the page byte for byte.
2. The live r2.6.5 page (`hi/releases/heat-index-r2.6.5.html`, sha256 `b86ba5d2…ba20`) was split the same way.
3. For each changed file, a three-way merge (`git merge-file`): base = stripped r2.4.3, ours = the commented r2.4.3 source, theirs = the stripped r2.6.5 part. Code changes land on the commented source; where a change touched a commented line, the r2.6.5 code wins.
4. Unchanged since r2.4.3: `io.js`, `art.js`, `shell.html`, the art line (so `art-manifest.json` and `art-pics.json` are still current).

## Verified
- `strip(merged file)` equals the live page's part for all seven files.
- `node tools/prepare-art.js && cd hi && npm run build` gives **sha256 `b86ba5d213bf766ce54eb0f73cd5eb91dc31042b848a992da9e6ddcaa1c9ba20`, byte-identical to the live page** (and to the archive's `releases/heat-index-r2.6.5.html`).
- `npm run check` passes.
- Save compatibility with r2.6.4 (`gate:quick` baseline): PASS both ways.

## Not recovered (still only in the archive's r2.6.2 bundle)
- **QA suite updates since r2.4.3.** `hi/qa/run-qa.js` here is still the r2.4.3 suite: against r2.6.5 it passes 425/597. The failures are behaviour that changed on purpose (for example open places: a test still expects "Library stacks" where the game now opens at "Akamon gate"). The r2.6.3 – r2.6.5 replay tests are in `hi/qa/tests-r2.6.5.txt`; they need owner trails that are not committed.
- **Review docs** `REVIEW-r2.4.4` … `REVIEW-r2.6.2`, and the scripts `release-check` and `qa/prodcheck.js`.
- **About 2.9 KB of source comments** (of ~16 KB) on lines whose code changed after r2.4.3, in `game-data.js` and `engine.js`. Comments are stripped from the shipped page, so the game is unaffected.

To recover these: export `source/heat-index-r2.6.2.json` from the archive artifact on a computer and commit its `hi/qa`, `docs` and `tools` parts.
