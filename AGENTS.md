# AGENTS.md — instructions for automated reviewers (Codex)

## Your role: audit only
You are an **independent technical reviewer**. Do **not** implement changes, refactor, reformat, regenerate files, open pull requests or push commits. Produce a written report only. Development is done elsewhere; this repo is a frozen snapshot of release **r2.2.2** (r2.2.1f + the owner's world art pack) (see `BUILD-IDENTITY.md`).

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

## This pass (r2.2.2): review of the world pack
Snapshot **r2.2.2** = r2.2.1f + the owner's art batch 2 and UI art 2, wired in. Presentation and art only: no engine rule, prompt, model call or save field changed, except `bgFor` (a season's own photo now beats the spring night photo at night). What changed and why: `docs/REVIEW-r2.2.2.md`. `git diff HEAD~1 -- hi/src tools` shows the code.
1. Verify: the build sha256 matches `BUILD-IDENTITY.md`; `npm run check`; `npm run gate` on Node 22 and 24 (expect 364/364, 427/427, baseline r2.2.1f PASS both ways); `npm run sims` prints `SIMS PASS`.
2. **Atlas** (`ui.js` `uaURL`, `atlasPos`, `atlasEl`, `atlasHTML`, `atlasFail`, `applyUiArt`; `build.js`; CSS `.at`): check every icon and sticker path (dock, tabs, choices, sheet titles, cards, map actions, pins, lanterns, banner, arrows, stickers) draws the right cell, and that a failed atlas leaves a drawn icon or drawn dot everywhere, including pictures created after the failure. Check nothing else can show a whole atlas as an `<img>`.
3. **New overlays**: the story card (`vnCard`, `.vcard.cg`) and the day card (`dayCardShow`, `.daycard`) take pointer input and sit over the story or the map for ~3–4 s. Look for any way they block a control, trap focus, leave `inert` behind, hide a forced event's card, or keep running under Reduce Motion / Motion off in a way that matters. Check keyboard play while one is up.
4. **bgFor / tint**: season vs night choice (H13-ART1), tint + weather CSS (H13-ART6), `OUTDOOR` additions (H13-ART5).
5. Real browsers if you can (Chromium + WebKit at 393×739): title with logo and loop, an event opening (B-02), a night place on a cloudy day, the map (pins, lanterns, place card frames), Journal (chapters strip, paper diary), a phone thread, a scene with each loop kind.
6. Mark each finding confirmed or suspected, as before. Report's first line: **GO**, **GO WITH NOTES** or **NO-GO**.

## Useful priorities for a full review (not this pass)
Correctness of the rule engine and save compatibility; ways a check can be skipped; dead or duplicated code; test/mutant coverage gaps (`hi/qa/run-qa.js`); performance on long saves; anything that would block r2.2 "Bonds and growth" (DEV-NOTES §10).

## Content note
The game contains adult sexual content by design. Do not quote or write explicit content in the report; refer to rules and code by ID and location.
