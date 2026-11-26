# AGENTS.md — instructions for automated reviewers (Codex)

## Your role: audit only
You are an **independent technical reviewer**. Do **not** implement changes, refactor, reformat, regenerate files, open pull requests or push commits. Produce a written report only. Development is done elsewhere; this repo is a snapshot of the live release **r2.8.1** "QA pass" (see `BUILD-IDENTITY.md`). Its source is the r2.6.5 source restored from the live page (`docs/RECONSTRUCTION-r2.6.5.md`) plus the r2.6.5 → r2.8.0 and r2.8.0 → r2.8.1 source patches; the rebuild reproduces the live page byte for byte. `hi/qa` is still the r2.4.3 suite, so legacy test failures are expected where behaviour changed on purpose (known intended: J23d, J23e, J25a, J25f since r2.8.0; J4 since r2.8.1); report only those that look like real bugs.

Report findings as: ID · severity (critical/high/medium/low) · file:line · what is wrong · a concrete reproduction (input → wrong result) · suggested fix in words · whether you **confirmed** it by running code or only **suspect** it from reading. Mark anything already listed in `docs/DEV-NOTES.md` §7 "Open and backlog" or `docs/REVIEW-r2.8.1.md` §3 as known. `docs/QA-AUDIT-2026-11.md` was written against r2.0.13: check whether its items are fixed in r2.8.1 rather than re-reporting them.

## Verify first
`node tools/prepare-art.js && cd hi && npm install && npm run build` must print the sha256 in `BUILD-IDENTITY.md`. Then run, on Node 22 and Node 24:
- `npm run check` (syntax of the page script);
- `node qa/t-world.js dist/heat-index-r2.8.1.html` (expect 6,246/6,246) and `node qa/t-qa281.js dist/heat-index-r2.8.1.html` (expect 73/73);
- `npm run gate:quick` (baseline `hi/releases/heat-index-r2.8.0.html`): save compatibility with r2.8.0 must PASS both ways; legacy tests 422/597 expected.
If any of these differ, stop and report, and quote `env`, `syntaxError` and `mutantProblems` from `hi/qa/last-gate.json`.

## Architecture constraints (from docs/02-ENGINE-BASELINE.md — judge the code against these)
1. **One self-contained HTML page** plus its own art. Nothing loaded from outside (no CDN, fonts, remote images).
2. **Engine vs data:** story content lives in `GAME` (`game-data.js`); the engine should not name characters or places (known exceptions: DEV-NOTES §7, A-26).
3. **Turn loop:** act → build prompt → model call → parse → check → (one retry) → apply → log → persist → draw. The model proposes; **one apply function decides**. Every check runs on prose, options, every machine line and the streaming preview.
4. **Saves:** one state `S`; never remove/rename/retype a field; new fields only additive, listed in `ADDED`, with the previous release proven to read/rewind/play them. Rewind snapshot = whole state (minus log, settings, meta), never a hand-kept list.
5. **Prompt size** is budgeted per section and must not grow with save length.
6. **No extra model calls** without measured cost.
7. **Gate:** every safeguard has a mutant the tests must catch; every fixed bug has a test.

## Safety rules that must be enforced in code (LAW; see docs/CANON-INDEX.md SC-*, IN-*)
As the owner set them on 2026-11-26 (`docs/DEV-NOTES.md` §4, `docs/REVIEW-r2.8.1.md` §6). Where `docs/CANON-INDEX.md` still says otherwise, this list wins.

Every sexual participant is an adult and freely, currently willing: her yes is shown on the page in her own way (she initiates, she says yes, or another clear form; no check-in is required) · hesitation is not a stop · stop means stop (a plain stop sentence of hers, @STOP, the Stop button, asleep or drunk) · Rin and Sora (children) never in, near or referenced in any sexual or erotic beat; a household with children is never a place for intimacy · no youth/age-play language for adults · no leverage or coercion · no intoxicated intimacy · no bystanders exposed or recorded · no unsafe acts (blood, injury, airway, heat, capsaicin); the airway stays free (choking is not built) · protection is never assumed (sex may happen with or without condoms); internal finish only with agreed protection shown on the page · violence never mixed with sex · only the six romance women and Yash are ever sexual · the mystery spine is never revealed early · texts never exceed the relationship's heat cap or create a first · group intimacy only when every woman in it wants it (the full readiness checklist is not required; story group stays locked in Volume 1) · Akari's home can hold intimacy (a P2 home; someone else's home still needs its owner's say-so).
Look especially for paths where these checks can be **bypassed** (untagged turns, side channels such as texts, rewinds, retries, restore from backup, older saves). Never recommend loosening a check.

## This pass (r2.7.0 – r2.8.1: world map, every number counts, QA pass)
What changed: `docs/DEV-NOTES.md` §0 and §9 (r2.7.0 – r2.8.1); the r2.8.1 defects and owner decisions in `docs/REVIEW-r2.8.1.md` §2 and §6; the code diff is commit `1600685` against r2.6.5 (`c622050`).
1. Verify as above: build sha256 = `BUILD-IDENTITY.md`; `npm run check`; `t-world`; `t-qa281`; `gate:quick` (save compatibility with r2.8.0 PASS both ways).
2. Check the stop rule: `plainStop` and `PLAIN_NO` in `consentScan`. A sentence of hers that is only a stop must stop the act; "don't stop" and similar must stay yeses; Yash's words never count. Look for real stop sentences that slip through (punctuation, quoting, streaming preview, retries).
3. Check the r2.8.1 owner decisions against the LAW list: Akari's home as a P2 home (outfits, `o5Gate`, `@KEY`); a household with children still closed everywhere; the lab no longer assumes agreed-internal protection, and internal finish still needs agreement on the page in story and lab; story group still locked in Volume 1.
4. Check the world map arithmetic: `actView` must show exactly what `mapAct` does (energy, hunger, money, Standing, Bond); `forcedAhead` must never let End the day or sleep skip a fixed point; the 3-shifts-in-7-days cap (`yash.shiftDays`) and the weekly Standing rise; nothing goes out of range on long play.
5. Saves: `yash.shiftDays` (r2.8.1), `yash.course`, `today.hunger` (r2.8.0) and `yash.practiced` (r2.7.0) are additive and in `ADDED`; rewind and restore from backup handle them; r2.8.0 reads r2.8.1 saves.
6. Look for prompt text that contradicts the code.
7. First line of the report: **GO**, **GO WITH NOTES** or **NO-GO**.

## Useful priorities for a full review (not this pass)
Correctness of the rule engine and save compatibility; ways a check can be skipped; dead or duplicated code (known: `docs/REVIEW-r2.8.1.md` §3); test/mutant coverage gaps (`hi/qa/run-qa.js`, still the r2.4.3 suite); performance on long saves; anything that would block the Volume 1 June content (DEV-NOTES §7).

## Content note
The game contains adult sexual content by design. Do not quote or write explicit content in the report; refer to rules and code by ID and location.
