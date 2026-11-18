# REVIEW r2.3.2 (Codex r2.3.1 independent recheck: NO-GO, 18 Nov 2026)

Every finding was reproduced first (H23-SV1, H23-SV2 and H23-N1 fail on r2.3.1 with Codex's results), then fixed. Codex's own scripts (`save-roundtrip`, `save-ui-roundtrip`, `conflict-choices`, `ordinary-pilot`, `pilot`, `gap-positive`, `save-extra`) were rerun against r2.3.2 and give the expected results. The foundation milestone stays **open** until Codex rechecks these, and F6/F7 are still to build.

| ID | Fix | Test | Mutants |
|---|---|---|---|
| R231-SV1 (high) | `io.js` `deviceSave`: `logBase` is where the copy's first page sits in the **whole** history (`meta.logGap` + the device trim), on every write, including the read-mark write and the 150/60/40 trimming paths; the device state no longer carries `logGap`. `loadSlot` reads the offset as `logBase` + any `logGap` left in an r2.3.1 copy's state, fetches the missing pages only from the same save (write id + seed), and clears the gap only when they came back or there never was one. A short copy therefore stays "missing pages" through any number of device saves and reloads, and its normal save is refused (`partial`) instead of shortening the cloud. | H23-SV1 (direct round-trip, an r2.3.1-style copy, the real reader path via `UI.cont`) | M602, M603 (M594, M495 retargeted) |
| R231-SV2 (medium) | `io.js` `loadCloud(k)` reads the committed cloud head directly; the card's **Load the newer one** uses it (not the ordinary loader, which prefers the device), writes the chosen game to the device so a reload keeps the choice, and says so if the cloud can't be read (this game stays open). **Keep this one** unchanged. | H23-SV2 (offline-new and same-number branches, both buttons; open game, cloud and device all checked) | M604, M605 |
| R231-N1 (medium) | `engine.js`: "to <Name>" is checked case-sensitively (`NUMTO`; with `/i` its `[A-Z]` matched "your"), and "to your/Yash's phone" is Yash's; `NUMGIVE` counts ordinary "you/she save, add, type, enter, scan" hand-overs; `numOwner` sets onlookers aside ("while/as Hiro watches", "in front of Hiro") and, in her own line, a report of someone else's number or contact is not hers; `numMissed` reads the owner over every met woman here, the same as the swap check, and speaks for any candidate clause whose owner still lacks the number. "Airi types her number into your phone while Hiro watches" now **grants** her number (she is the giver). | H23-N1 (12 cases incl. Codex's 5); H19-P1 gains "She watches you swap numbers with Hiro" | M606–M610 (M600, M552 retargeted) |

Storage note (`ADDED['r2.3.2']`): no state field; the device `logBase` now counts from the whole history. r2.3.1 reads the new copy correctly (it fetches the same pages from the same save, or keeps the gap); r2.3.2 reads r2.3.1 copies, including one written by the bug, as missing those pages.

Codex's reconciliation note is accepted: BRIEF-STATUS's giver/recipient-versus-observer line now says **partial** and names the finite cases tested.

Gate: 454/454 tests · 589/589 mutants · baseline r2.3.1 PASS both ways · Node 22.23.5 (200 s) and Node 24.22.3 (196 s) · SIMS PASS.

Not verified: a physical iPhone; real cloud leases with two writers; a live writer; how often the notice speaks in real play.
