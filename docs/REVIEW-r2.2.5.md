# r2.2.5 "Mend the keep" — Codex r2.2.4 production recheck (NO-GO) answered

Codex audited r2.2.4 (`310e9beb…`) on 2026-11-17 and returned NO-GO on SV-01 (interrupted cloud save after a rewind) and D-N4 (Airi's introduction skipped after 12:00). Every finding was reproduced first: the 17 new tests (H16-*, plus the stronger H15-SV5) fail on r2.2.4 and pass on r2.2.5, except H16-SV6, a control that passes on both. Codex's own probes (`cloud-recovery.cjs`, `restore-defaults-cost.cjs`) were rerun against the r2.2.5 build and now report the fixed results.

| ID | Fix | Test / mutant |
|---|---|---|
| SV-01 | Cloud save writes the state parts and undo first, then the pages, then the head. Before a page chunk that the committed head still names is rewritten (a rewind, a forced save, an edited page), its current copy is set aside as `logp-<c>`. The loader reads `logp-<c>` when `log-<c>` belongs to a different save. A read that still ends short sets `meta.logCut`. A copy with `logCut` or `logGap` never replaces a longer cloud save unless the player chooses to, via the "Some pages are missing" card. `loadSlot` keeps a lower unsaved mark (`markDirty`), and a short cloud read never shifts the device's pages. | H15-SV5 (45/45 pages after a cut-off state write), H16-SV1 (head write cut off after the chunk rewrite: a fresh device reads 30/30 pages and 12 undo points; resaving that copy keeps them), H16-SV2, H16-SV5, H16-SV6 · M489–M492, M495, M510; M477/M478/M479 retargeted |
| SV-02 | The pages a save job writes are deep-copied when the job is queued (from the first dirty chunk; all pages on a first or forced save). | H16-SV3 · M493, M328 retargeted |
| SV-03 | `merge` takes `props` and `knows` exactly as saved when the save has them. A save without them still gets the defaults. | H16-SV4 · M494 |
| SV-04 | Documentation only: rollback to r2.2.3 is conditional (DEV-NOTES §11). | — |
| D-N4 | `nextSlot` opens a due forced event of the current slot before moving on. | H16-F1 · M496 |
| D-N2 | After an interlude: `flow = closed`, map off, and Continue at the reader's end goes on. | H16-F2 · M505 |
| D-N3 | While the newest turn is unread, Phone, People, Journal and the in-page phone bubble say "Read to the end of this turn first (or tap Skip)". A turn read to its end is marked `log[].rd` (log only), so a reload does not lock it again. | H16-F3 · M506, M507 |
| D-N5 | `@HERE yash` (or none/nobody/alone) means an empty supporting cast. Unknown ids still change nothing. | H16-E1 · M497 |
| P-01 | The number swap is read clause by clause. It needs a phone number (possessive or "phone number", or LINE/QR, or swapped "numbers"/"contacts"), exchanged with Yash. Questions, requests, promises, negation (incl. "didn't") and numbers given to someone else don't count. | H16-P1 · M499, M500; M455 retargeted |
| P-02 | A romance woman who was not here arrives only if the page names her or gives her a line. Her home stays shut otherwise. | H16-P2 · M498 (J20f now names Mio so M81 still tests the interlude rule) |
| P-03 | A marker written right after an arrival line ("You step onto…", not a train/doors line) starts the new place on that line. | H16-P3 · M501 |
| P-04 | A reply with no `===` keeps its whole script. The @ lines inside it are applied, and those after the last story line count as the machine block. | H16-P4 · M502; M448 retargeted |
| P-05 | Only drafting asides ("Here's the next turn…") are removed from the first line. | H16-P5 · M503 |
| P-06 | The map header shows the sky right now, plus "(showers today)" on a rainy day. | H16-P6 · M504 |
| WP-03 | `title()` clears a day card. | H16-UI1 · M508 |
| WP-04 | `.dayov` has margin 0, border 0 and radius 0 (the `.morning` card style no longer leaks into it). | H16-UI1 (computed style) · M509 |

Storage additions (`ADDED['r2.2.5']`): `meta.logCut`, `log[].rd` and cloud docs `s<k>-logp-<c>`. Older releases ignore all three. Gate: 405/405 tests, 490/490 mutants, baseline r2.2.4 PASS both ways (Node 22.23.4 and Node 24.22.1), SIMS PASS.

**Old reader and a cut-off save:** the reordered writes mean that a failed state write now leaves every page untouched for r2.2.3 too (Codex's probe: r2.2.3 reads 30 old pages, with no new-branch pages). If the head write itself fails after a rewritten chunk, r2.2.3 still pairs the new-branch pages with the old state, because it cannot read `logp-`. r2.2.5 reads it correctly. Rollback is an emergency path. Export a backup before rolling back.

Not verified: real phones, real browsers (jsdom computed style only for WP-04), a live writer, and Days 1–3 played end to end.
