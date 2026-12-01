# Heat Index — source of the live game

Heat Index is an adult interactive-fiction visual novel shipped as **one self-contained HTML page** plus its own art. Scenes are written live by Claude through the host platform's `sample` capability; the page owns all state and enforces the safety and canon rules in code. **This repository is the source of truth for code** (since r2.11.2, 2026-12-01): `node build.mjs` rebuilds the live page byte for byte. See `BUILD-IDENTITY.md`.

## Layout
```
build.mjs            zero-dependency bundler: src/ → dist/index.html (--check: must equal releases/LIVE.sha256)
src/
  shell.html         the page shell (/*CSS*/ and /*JS*/ slots)
  ui.css             all styles
  game-data.js       GAME: canon, cast, places, schedules, rules, prompt texts (no engine logic)
  art-index.js       generated art line (sprites, places, UI art, sheets, close-ups, voices) — tools/art-index.js
  engine.js          E: pure logic (world modules, prompt builder, parser, gate, apply) — testable in Node
  io.js              platform layer (model tiers, device + cloud saves, backups, trail)
  art.js, pics.js    art loading (files and asset-store sheets)
  ui.js              screens (VN, map, phone, journal, settings, cards)
  VERSION            APPV (must match the release)
releases/            live release + one rollback, SHA256SUMS, LIVE.sha256
qa/                  extract.mjs (page → page-script.js + engine.cjs), module tests (t-r2110), replay tests
                     (t-r2111, t-r2112 need the owner's trail fixtures), compat.js (saves both ways), sim-week.js,
                     ui-smoke.js / ui-retry.js (Playwright, stubbed writer), tests-<release>.txt (release logs)
tools/               measure-sections.js (prompt size per section, 5 archetypes, ceilings), art-index.js,
                     prepare-art.js (placeholder art from art-manifest.json), split-page.js (page → src, reverse of build),
                     art_pack.py / art_cells.py / face_find.py / ui_art.py (art pipeline), voice_cut.py
voice/               the women's voice clips (one MP3 each) and voices.json
art-manifest.json    every published art file with size and sha256; art-pics.json: packed sheets (some in the asset store)
art-maps/, art-src/  real map/UI images and atlas sources
docs/                ARCHITECTURE-OVERVIEW (how it all works), REVIEW-RESPONSE-r2.11.2 (current plan), history/ (patch kits
                     r2.10.1→r2.11.2); older files are the r2.8.1-era record (see docs/README.md)
```

## Build and test (Node 22+; no npm install needed)
```
npm run check      # build, sha must equal the live release, node --check on the script
npm run test       # module tests, week simulation, save compatibility with the rollback release
npm run measure    # prompt size per section; fails if an archetype crosses its ceiling
npm run art        # placeholder art + art index regenerated and compared
```
