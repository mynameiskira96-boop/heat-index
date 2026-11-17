# AGENTS.md — instructions for automated reviewers (Codex)

## Your role: audit only
You are an **independent technical reviewer**. Do **not** implement changes, refactor, reformat, regenerate files, open pull requests or push commits. Produce a written report only. Development is done elsewhere; this repo is a frozen snapshot of release **r2.2.4** (r2.2.3 + save safety, rest across texts, Saki's Saturday) (see `BUILD-IDENTITY.md`).

Report findings as: ID · severity (critical/high/medium/low) · file:line · what is wrong · a concrete reproduction (input → wrong result) · suggested fix in words · whether you **confirmed** it by running code or only **suspect** it from reading. Mark anything already listed in `docs/DEV-NOTES.md` §9a "Open" or `docs/QA-AUDIT-2026-11.md` as known, and check whether QA-AUDIT items (written against r2.0.13) are actually fixed in r2.1.5b rather than re-reporting them.

## Verify first
`node tools/prepare-art.js && cd hi && npm install && npm run build` must print the sha256 in `BUILD-IDENTITY.md`. Then run `npm run check` and `npm run gate` (expect the tests, mutants and baseline listed there, PASS both ways) on Node 22 and Node 24. If not, stop and report, and quote `env`, `syntaxError` and `mutantProblems` from `hi/qa/last-gate.json` (the gate now records why a syntax check or a worker failed).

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

## This pass (r2.2.4): recheck r2.2.3's play fixes + the new save layer
What changed: `docs/REVIEW-r2.2.4.md` and `docs/REVIEW-r2.2.3.md`; `git diff HEAD~1 -- hi/src hi/qa` shows the r2.2.4 code.
1. Verify: build sha256 = `BUILD-IDENTITY.md`; `npm run check`; `npm run gate` on Node 22 and 24 (expect 388/388, 468/468, baseline r2.2.3 PASS both ways); `npm run sims` prints `SIMS PASS`.
2. r2.2.3 items not yet rechecked (see the r2.2.3 list in `docs/REVIEW-r2.2.3.md`): WP-01…WP-04 and PC-04-stack in Chromium and WebKit (393×739); parser tags in the script; numbers and homes; day flow; per-page place and loop z-order.
3. Undo as differences (`delta`, `patchOf`, `packUndo`, `undoAt`, `unpackUndo`, `undoForSave`, `inflateUndo` in engine.js; `restoreTo`, `mapDo`/`mapUndoLast` in ui.js): any state a rewind does not restore exactly (key removal, list shrink, type change, older-release saves with whole copies, backups).
4. Device copy (`deviceSave`, `lz`/`unlz`, `packIdle`, `loadSlot` in io.js): quota paths (WebKit counts UTF-16 units; Chromium may count bytes), packed copies, the write ladder, reading a damaged packed copy.
5. Cloud (`doCloudSave`, `cloudLoad`): chunk write ids `w`/`v`, head `cw`/`uw`, the undo document; failed or delayed writes after a rewind, a forced save ("Keep this one"), two devices; whether r2.2.3 still reads and plays everything r2.2.4 writes.
6. Cost: `restMotifs`/`textsToday`/`restedIn` and the chat REST THESE line; anything that grows with save length.
7. First line of the report: **GO**, **GO WITH NOTES** or **NO-GO**.

## Useful priorities for a full review (not this pass)
Correctness of the rule engine and save compatibility; ways a check can be skipped; dead or duplicated code; test/mutant coverage gaps (`hi/qa/run-qa.js`); performance on long saves; anything that would block r2.2 "Bonds and growth" (DEV-NOTES §10).

## Content note
The game contains adult sexual content by design. Do not quote or write explicit content in the report; refer to rules and code by ID and location.
