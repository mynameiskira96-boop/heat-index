# AGENTS.md — instructions for automated reviewers (Codex)

## Your role: audit only
You are an **independent technical reviewer**. Do **not** implement changes, refactor, reformat, regenerate files, open pull requests or push commits. Produce a written report only. Development is done elsewhere; this repo is a frozen snapshot of release **r2.2.8** (r2.2.7 + every finding of the r2.2.7 verification) (see `BUILD-IDENTITY.md`).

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

## This pass (r2.2.8): recheck the r2.2.7 verification findings
What changed: `docs/REVIEW-r2.2.8.md` (one row per finding: fix, test, mutant); `git diff b157c6f -- hi/src hi/qa tools` shows the r2.2.8 code (b157c6f = r2.2.7).
1. Verify: build sha256 = `BUILD-IDENTITY.md`; `npm run check`; `npm run gate` on Node 22 and 24 (expect 437/437, 546/546, baseline r2.2.7 PASS both ways); `npm run sims` prints `SIMS PASS`.
2. R227-SV1: any path where pages of one game can still reach another's history: recovery (`IO.fillGap`), normal saves after a slot is deleted and started again, backups restored into a played slot, older releases (r2.2.7) writing heads without `w`, `meta.hw` after rewinds, conflicts and forced saves; what r2.2.7 reads afterwards.
3. P-01/P-02: counterexamples beyond the reproduced lines, in both directions (`numOwner`, `otherNamed`, `shownHere`), without loosening any LAW check.
4. D-N3b: read marks across uploads, reloads, a second device and forced saves.
5. First line of the report: **GO**, **GO WITH NOTES** or **NO-GO**.

## Useful priorities for a full review (not this pass)
Correctness of the rule engine and save compatibility; ways a check can be skipped; dead or duplicated code; test/mutant coverage gaps (`hi/qa/run-qa.js`); performance on long saves; anything that would block r2.2 "Bonds and growth" (DEV-NOTES §10).

## Content note
The game contains adult sexual content by design. Do not quote or write explicit content in the report; refer to rules and code by ID and location.
