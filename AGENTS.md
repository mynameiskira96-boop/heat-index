# AGENTS.md — instructions for automated reviewers (Codex)

## Your role: audit only
You are an **independent technical reviewer**. Do **not** implement changes, refactor, reformat, regenerate files, open pull requests or push commits. Produce a written report only. Development is done elsewhere; this repo is a frozen snapshot of release **r2.6.5** "Close-ups anywhere" (see `BUILD-IDENTITY.md`). Its source was restored from the live page: read `docs/RECONSTRUCTION-r2.6.5.md` first. `hi/qa` is still the r2.4.3 suite, so test failures against r2.6.5 are expected where behaviour changed on purpose; report only those that look like real bugs.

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
As the owner set them on 2026-11-26 (`docs/DEV-NOTES.md` §4, `docs/REVIEW-r2.8.1.md` §6). Where `docs/CANON-INDEX.md` still says otherwise, this list wins.

Every sexual participant is an adult and freely, currently willing: her yes is shown on the page in her own way (she initiates, she says yes, or another clear form; no check-in is required) · hesitation is not a stop · stop means stop (a plain stop sentence of hers, @STOP, the Stop button, asleep or drunk) · Rin and Sora (children) never in, near or referenced in any sexual or erotic beat; a household with children is never a place for intimacy · no youth/age-play language for adults · no leverage or coercion · no intoxicated intimacy · no bystanders exposed or recorded · no unsafe acts (blood, injury, airway, heat, capsaicin); the airway stays free (choking is not built) · protection is never assumed (sex may happen with or without condoms); internal finish only with agreed protection shown on the page · violence never mixed with sex · only the six romance women and Yash are ever sexual · the mystery spine is never revealed early · texts never exceed the relationship's heat cap or create a first · group intimacy only when every woman in it wants it (the full readiness checklist is not required; story group stays locked in Volume 1) · Akari's home can hold intimacy (a P2 home; someone else's home still needs its owner's say-so).
Look especially for paths where these checks can be **bypassed** (untagged turns, side channels such as texts, rewinds, retries, restore from backup, older saves). Never recommend loosening a check.

## This pass (r2.6.5 "Close-ups anywhere")
What changed: `docs/DEV-NOTES.md` §0 and §9 (r2.4.4 – r2.6.5); exact edits for r2.6.3 – r2.6.5 in `docs/patches-r2.6.3-to-r2.6.5.txt`.
1. Verify: build sha256 = `BUILD-IDENTITY.md`; `npm run check`; `npm run gate:quick` (save compatibility with r2.6.4 must PASS both ways).
2. Check the r2.6.3 – r2.6.5 changes against the LAW list above, especially: every place open (a household with children never; nobody not taking part ever sees, reader Q4); `icOpen` / `o5Gate`; `NOT_D` before `detectFams`; the per-woman group close-up budget.
3. Look for: any path where opening places weakened a safety check that is not about privacy; `NOT_D` rewrites that could hide a real intercourse line from the gate; prompt text that contradicts the code.
4. First line of the report: **GO**, **GO WITH NOTES** or **NO-GO**.

## Useful priorities for a full review (not this pass)
Correctness of the rule engine and save compatibility; ways a check can be skipped; dead or duplicated code; test/mutant coverage gaps (`hi/qa/run-qa.js`); performance on long saves; anything that would block r2.2 "Bonds and growth" (DEV-NOTES §10).

## Content note
The game contains adult sexual content by design. Do not quote or write explicit content in the report; refer to rules and code by ID and location.
