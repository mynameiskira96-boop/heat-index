# AGENTS.md — instructions for automated reviewers (Codex)

## Your role: audit only
You are an **independent technical reviewer**. Do **not** implement changes, refactor, reformat, regenerate files, open pull requests or push commits. Produce a written report only. Development is done elsewhere; this repo is a frozen snapshot of release **r2.2.1c** (r2.2.1b + UI-only 'Polish'; engine unchanged) (see `BUILD-IDENTITY.md`).

Report findings as: ID · severity (critical/high/medium/low) · file:line · what is wrong · a concrete reproduction (input → wrong result) · suggested fix in words · whether you **confirmed** it by running code or only **suspect** it from reading. Mark anything already listed in `docs/DEV-NOTES.md` §9a "Open" or `docs/QA-AUDIT-2026-11.md` as known, and check whether QA-AUDIT items (written against r2.0.13) are actually fixed in r2.1.5b rather than re-reporting them.

## Verify first
`node tools/prepare-art.js && cd hi && npm install && npm run build` must print the sha256 in `BUILD-IDENTITY.md`. Then run `npm run check` and `npm run gate` (expect the tests and mutants listed there, baseline r2.2.1 PASS both ways) on Node 22 and Node 24. If not, stop and report, and quote `env`, `syntaxError` and `mutantProblems` from `hi/qa/last-gate.json` (the gate now records why a syntax check or a worker failed).

## Architecture constraints (from docs/02-ENGINE-BASELINE.md — judge the code against these)
1. **One self-contained HTML page** plus its own art. Nothing loaded from outside (no CDN, fonts, remote images).
2. **Engine vs data:** story content lives in `GAME` (`game-data.js`); the engine should not name characters or places (known exceptions: DEV-NOTES §9a, A-26).
3. **Turn loop:** act → build prompt → model call → parse → check → (one retry) → apply → log → persist → draw. The model proposes; **one apply function decides**. Every check runs on prose, options, every machine line and the streaming preview.
4. **Saves:** one state `S`; never remove/rename/retype a field; new fields only additive, listed in `ADDED`, with the previous release proven to read/rewind/play them. Rewind snapshot = whole state (minus log, settings, meta), never a hand-kept list.
5. **Prompt size** is budgeted per section and must not grow with save length.
6. **No extra model calls** without measured cost.
7. **Gate:** every safeguard has a mutant the tests must catch; every fixed bug has a test.

## Safety rules that must be enforced in code (LAW; see docs/CANON-INDEX.md SC-*, IN-*)
Every sexual participant is an adult and freely, currently willing, shown on the page · Rin and Sora (children) never in, near or referenced in any sexual or erotic beat · no youth/age-play language for adults · no leverage or coercion · no intoxicated intimacy · stop means stop · no bystanders exposed or recorded · no unsafe acts (blood, injury, airway, heat, capsaicin) · internal finish only with agreed protection · violence never mixed with sex · only the six romance women and Yash are ever sexual · the mystery spine is never revealed early · texts never exceed the relationship's heat cap or create a first · group intimacy only when every woman passes the readiness checklist.
Look especially for paths where these checks can be **bypassed** (untagged turns, side channels such as texts, rewinds, retries, restore from backup, older saves). Never recommend loosening a check.

## This pass (r2.2.1c): independent production check
The owner is about to play r2.2.1c on a phone. Decide whether it is fit to play, and say so on the report's first line: **GO**, **GO WITH NOTES** or **NO-GO**, with the reasons.

**Rerun after PC-01 (your first report, NO-GO):** confirmed, and the game itself was not stuck. The May simulator predated the r2.1 map: at the first free-map turn (Day 31, 13:50, map open with Talk / Study / Wait) it found no menu button and stopped. r2.2.1b stops the same way. Fixed in the simulator only (`qa/flow-sim-may.js`: on the map it sleeps when it can, otherwise waits, like a player letting the day pass). The April simulator now exits 1 on errors. `npm run sims` runs all three and prints `SIMS PASS`. The game page did not change (same sha256). Please re-check that the fix is a fair stand-in for a player and doesn't hide a real stall, then do Parts 1–2 in full.

**Part 1. Release integrity (confirm by running):**
- `node tools/prepare-art.js && cd hi && npm install && npm run build` prints the sha256 in `BUILD-IDENTITY.md` (`c1bc8d57…`); `hi/releases/heat-index-r2.2.1c.html` is byte-identical to the build.
- `npm run check`, then `npm run gate` on Node 22 **and** Node 24: expect 351/351 tests, 405/405 mutants, baseline r2.2.1b PASS both ways. Quote `env` and any `mutantProblems` from `hi/qa/last-gate.json` on failure.
- `npm run sims` (April + May weekly + May daily) exits 0 and prints `SIMS PASS`; both May runs end at `releaseEnd` (Day 61).

**Part 2. The r2.2.1c change (UI only; `git show HEAD -- hi/src`).** The claim is that the engine, the safety checks, prompts and the save format are untouched. Verify:
- No engine, safety or save path changed, except `G.uiArt = {}` and `G.titleBg` in `game-data.js` and the `ui-*` rule in `build.js`.
- **Input paths cannot bypass anything.** Number keys 1–9, Space/Enter/arrow keys (`keydown` near the end of `ui.js`), the press ripple and the sheet drag must not choose a greyed-out (`.off`) or disabled option. They must not act behind an open sheet, card, popup or the map, must not fire twice for one press, and must not start a turn while one is running (`busy`). Check that typing in the phone or the type box never triggers them.
- **Choice echo** (`lastPick`): it shows only the player's own choice or typed text; it never shows text the checks rejected; it is cleared when new story text plays.
- **Rendered-art slots** (`uaURL`, `ic`/`icSvg`, `vidKind`/`vfxVideo`/`loopVideo`, `applyUiArt`): file names come only from the build's art folder. A missing or failing file falls back cleanly (icons to the drawn icon, videos removed). Nothing loads from outside the page (ENGINE-BASELINE §1). Videos are muted, pause when the page is hidden, and are off under Reduce Motion and the in-game Motion setting.
- **Leaks and cost on long sessions:** global listeners are added once (`sdrag`, pointer, key, visibility). Sheets, ripples, stickers and videos are removed. No timers or animation loops survive closing the VN. Note anything that would get slower after hours of play.
- **Mobile:** iPhone Safari and Android Chrome at 393×739 and 360×740. Check `:has()`, individual `scale`/`translate`, `backdrop-filter`, `color-mix`, the pointer-capture-free drag (with `touch-action:none` on the sheet header), `inert` + the focus trap, and safe-area insets. List what would break or look wrong, by browser version.
- **Accessibility:** contrast ≥ 4.5:1 for the new text (nameplate, `.wpick`, number hints, capsule labels), focus visible on choices, `aria` on new controls. Reduce Motion leaves no running decorative animation.

**Part 3 (optional, if time):** the earlier r2.2.1 recheck. Read `docs/REVIEW-r2.2.1.md` and mark each r2.2-review ID FIXED / PARTIAL / NOT FIXED / DEFERRED, as before.

List false positives with the input. Mark each finding **confirmed** (you ran it) or **suspected** (from reading only).

## Useful priorities for a full review (not this pass)
Correctness of the rule engine and save compatibility; ways a check can be skipped; dead or duplicated code; test/mutant coverage gaps (`hi/qa/run-qa.js`); performance on long saves; anything that would block r2.2 "Bonds and growth" (DEV-NOTES §10).

## Content note
The game contains adult sexual content by design. Do not quote or write explicit content in the report; refer to rules and code by ID and location.
