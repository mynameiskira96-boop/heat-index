# Heat Index — source of the live game

Heat Index is an adult interactive-fiction visual novel shipped as **one self-contained HTML page** plus its own art. Scenes are written live by Claude through the host platform's `sample` capability; the page owns all state and enforces the safety and canon rules in code. **This repository is the source of truth for code** (since r2.11.2, 2026-12-01): `node build.mjs` rebuilds the live page byte for byte (since r3.1.1 it strips comments from the shipped page only; `src/` keeps them). See `BUILD-IDENTITY.md`.

**New chat or new Claude project:** start with `docs/START-HERE.md` (and `CLAUDE.md`). Every project doc lives in `docs/` (index: `docs/README.md`).

## Layout
```
build.mjs            zero-dependency bundler: src/ → dist/index.html, comments stripped (--check: must equal releases/LIVE.sha256); runs the asset budget first
src/
  shell.html         the page shell (/*CSS*/ and /*JS*/ slots)
  ui.css             all styles
  game-data/         GAME, in domain files: 01-rules, 02-cast, 03-world, 04-events, 05-prompts-lexicon, 06-phone-ui
  art-index.js       generated art line (sprites, places, UI art, sheets, close-ups, voices) — tools/art-index.js
  engine/            E, pure logic, testable in Node: 01-core, 02-presence, 03-gate, 04-parse-apply, 05-facts-bond,
                     06-calendar, 07-lab-montage, 08-world-map, 09-views-prompt, 10-phone-knowledge, 11-voice-stage, 12-save-validate
  io.js              platform layer (model tiers, device + cloud saves, backups, trail)
  art.js, pics.js    art loading (files and asset-store sheets)
  ui/                screens: 01-base, 02-screens, 03-turn, 04-map, 05-sheets-phone, 06-vn, 07-sound-polish
  (a part is one file or a folder; build.mjs joins a folder's files in name order with nothing between them)
  VERSION            APPV (must match the release)
releases/            live release + one rollback, SHA256SUMS, LIVE.sha256, LIVE-FILES.txt (the live artifact's 510 files)
qa/                  extract.mjs (page → page-script.js + engine.cjs; adds validate-game.js, the data check that is not shipped),
                     module and replay tests t-r2110 … t-r311 (real-text cases from owner trails), compat.js (saves both ways),
                     sim-week.js, ui-smoke.js (incl. the retry flow) / ui-keep.js / ui-invite.js / ui-audit.js (Playwright,
                     stubbed writer; ui-audit measures taps, contrast, thumb zone and the iOS keyboard at 393×739 and 393×852),
                     audit-60.js (zero-call world audit over all 122 days), tests-<release>.txt (live and rollback release logs)
tools/               asset-guard.mjs (no new files in the live artifact; new sheets ≤ 2048² in the asset store), measure-sections.js (prompt size per section, 9 archetypes, ceilings), strip-verify.mjs (the shipped
                     page's tokens equal the source's), css-lean.mjs (the r3.1.1 CSS clean), art-index.js, prepare-art.js (placeholder art from art-manifest.json),
                     art_pack.py / art_cells.py / face_find.py / ui_art.py (art pipeline), voice_cut.py, asset-grandfather.json
voice/               the women's voice clips (one MP3 each) and voices.json
art-manifest.json    every published art file with size and sha256; art-pics.json: packed sheets (some in the asset store)
art-maps/, art-src/  real map/UI images and atlas sources
docs/                DEV-NOTES, ARCHITECTURE-OVERVIEW, ARCHITECTURE-WORLD, STORY-MASTER-C-TO-F, CAMPAIGN-V1, CANON-INDEX, CANON-GUIDE (see docs/README.md)
```

## Build and test (Node 22+; no npm install needed)
```
npm run check      # build, sha must equal the live release, node --check on the script
npm test           # every engine suite and the week simulation, one line each (qa/run.mjs)
npm run measure    # prompt size per section; fails if an archetype crosses its ceiling
npm run art        # placeholder art + art index regenerated and compared
```
