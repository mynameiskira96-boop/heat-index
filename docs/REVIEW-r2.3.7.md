# r2.3.7 "Foundation, proven" — Codex r2.3.6 recheck (NO-GO, R235-SV1 PARTIAL)

## The finding
r2.3.6 decided whether the phone copy holds an uploaded game from the **order of device writes**: if any phone write was stored after the upload began, the copy was stamped with the upload's save number and write id. Codex showed that a stored write of an **older game** satisfies that: the phone refuses a turn, the upload is held, the player reopens the older phone copy (load timeout, about 3 s) and reads its page; the read mark is stored; the upload commits and stamps the old copy as revision 2; Continue then opens it and Save and quit publishes revision 3 without the turn (¥24,900 back to ¥25,000).

While fixing it, Claude found a second path in the same family that Codex had not reported: playing a **new turn** in the reopened older game during the upload. r2.3.6 fails it the same way (H34-SV1 "play").

## The fix (`hi/src/io.js`)
The write counter (`devSeq`, `devLast`, `devGood`, `devNeed`, `F.dvNeed`) is removed. A commit stamps the phone copy only with **proof from the payload** (`devHolds`):
1. **Same game:** the phone copy's state (without `meta`) and its pages (without undo points) equal the frozen upload's, at the same place in the whole history (`gameSig`). This is the normal case: the phone copy is written just before the upload starts (H32-SV).
2. **Played on from it:** every upload gives the open game a lineage token (`S.meta.ack = F.ack`, page-unique: `ackPage.n`) and remembers the token the game carried before (`ackUp`). A phone copy written from that game later (more turns, Undo, settings) carries the token or a later one whose chain leads back to it (`ackFrom`). A game reopened from an older phone copy carries an earlier token or none, so nothing it writes counts.

Otherwise the copy keeps its own older number; on load the cloud save wins, and saving the older game meets "Newer game elsewhere" (the player chooses). The cloud copy never holds the token (stripped at freeze).

## Saves
`ADDED['r2.3.7']`: device copy only, `st.meta.ack`. r2.3.6 keeps it as saved and ignores it (gate: baseline r2.3.6 PASS both ways). Rollback is r2.3.6 (it brings back R235-SV1's slow-read path).

## Evidence
- Codex's probes rerun on r2.3.7: `save-ack-slow-read` (cold reader after the normal save: new page, ¥24,900), `save-ack-quota` (both variants), `save-ack-normal`, `save-continuations` (7 pages; Undo 3 pages), `read-scenarios`, `conflict-choices` (all four).
- Tests: **H34-SV1** (codex / save at once / play a new turn in the older game), **H34-SV2** (identical copy; two queued uploads with the copy played on from both; Undo during an upload; an older game with the same pages but a different purse; an older game from this page; no token in the cloud copy). All four fail on r2.3.6.
- Mutants **M652–M657** (new meanings; the r2.3.6 ones are gone with the counter); M650 retargeted. One candidate mutant (read marks inside the comparison) could not change any outcome, so that code was removed instead.
- Cost: a 400-page save takes about 0.3 ms longer (one comparison per cloud commit).

## Known behaviour (not a loss)
If an upload is still on its way after the 3 s load wait, Continue may open the phone's older copy. Its next save asks the player ("Newer game elsewhere"); the uploaded turn stays in the cloud.
