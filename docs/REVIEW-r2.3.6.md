# REVIEW r2.3.6 "Foundation, acknowledged" (Codex r2.3.5 recheck: NO-GO on one new finding; 19 Nov 2026)

Codex confirmed all four r2.3.4 findings fixed (R234-RE1, RE2, F6, N1) and the kept-plan journey (A7), and confirmed the normal first-save fix. It found one new high-severity regression, introduced by r2.3.5's own save-acknowledgement change. Claude agreed, reproduced it first with Codex's probe (`save-ack-quota`) and fixed it within the current save layer. No saved field, no model call, no prompt change.

| Finding | What was wrong | Fix | Tests | Mutants |
|---|---|---|---|---|
| **R235-SV1** (high) an old phone copy labelled as the newer cloud save | r2.3.5's `devJoin` stamped the phone copy with a new cloud save's number and write id whenever the seed matched and the copy's number was older. If the phone had **refused** to store the turn (storage full), the copy on disk was still the previous save, yet it was stamped as the new one. Title → Continue then opened that old copy (equal numbers, device preferred), and the next ordinary save (Save and quit, then the page-hide save) wrote it to the cloud: the accepted page vanished and the purse went back from ¥24,900 to ¥25,000. Same with space freed before reopening. | Every device write attempt is numbered in `io.js` (`devSeq`, `devLast[k]`, `devGood[k]` = the last attempt that was actually stored). When a cloud save freezes its copy it records `dvNeed`: the last write's number if that write was stored (the copy on disk is this game), otherwise "a later stored write". At commit, `devJoin` acknowledges the phone copy only if `devGood[k] >= dvNeed`, i.e. the copy holds the saved game or a later continuation of it. Otherwise the copy keeps its true older number, so loading takes the newer cloud save. | H33-SV1 (Codex's lifecycle through the real screen with the real JSDOM storage quota: refused write, cloud save 2, the old copy stays at save 1, Title → Continue opens save 2 with the page and ¥24,900, Save and quit + page hide, a fresh device still reads the turn; storage still full and space freed first). Fails on r2.3.5, passes on r2.3.6. H32-SV (the normal first-save case) still passes. | M652, M653; M650 retargeted |

## Gate
483/483 tests · 632/632 mutants · baseline r2.3.5 PASS both ways · Node 24.22.3 (285 s) and Node 22.23.5 (278 s, final files) · `npm run sims` SIMS PASS. Codex's probes rerun on the new build: `save-ack-quota` (r2.3.6 keeps the turn in both variants; r2.3.5 loses it; r2.3.4 control keeps it), `save-ack-normal` (still waits, reads save 1 with its id, next save ok), `kept-plan-journey`, `read-scenarios`, `conflict-choices` (all four), `save-roundtrip`, `save-ui-roundtrip`, `gap-positive`.

## Limits (honest)
- The proof is the order of device writes within one open page. After a reload nothing is known about earlier writes, so the first cloud save after a reload acknowledges the phone copy only once a device write in that page has been stored (every choice writes one first; the direct cloud saves are the conflict and missing-pages cards, made right after such a write).
- B1–B3 (iPhone, real cloud, live writer) remain the owner's checks.

## Removed
Release r2.3.4 (rollback is now r2.3.5), bundle r2.3.5.
