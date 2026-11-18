# REVIEW r2.3.3 (Codex r2.3.2 recheck: GO WITH NOTES, 18 Nov 2026)

Codex confirmed R231-SV1 and R231-SV2 fixed (direct, through the real UI, repeated offline saves with the 150/60/40 fallbacks, an r2.3.1-written copy, and r2.3.1 reading the new copy). One note remained: R231-N1 ownership cases (medium, not a regression; the same in r2.3.1). Reproduced first (H24-N1 fails on r2.3.2), then fixed.

| ID | Fix | Test | Mutants |
|---|---|---|---|
| R231-N1 remainder (medium) | `engine.js` `numObj(c, sp, ws, ln)`: whose number or contact a clause is about is read from the object itself, before the speaker rule: "<Name>'s number/contact" is that person's; "his/their number" is nobody's here; "my number" is the speaker's only in her spoken words; in her spoken words "her contact" is the one other woman named there, else nobody's. Her action text (`*types her number*`, narration in her line) still means her. `numOwner` uses it first, so the swap check (grants) and the notice share one decision. `NUMTO` no longer reads "next to Hiro's" as "given to Hiro". | H24-N1 (14 cases: Codex's four, controls with "my number", a line without quotes, an action line, "Hiro typed a number", Hiro's own "I typed a number") | M611–M615; M609, M552 retargeted to H24-N1 |

Codex's `ordinary-ownership`, `ownership-ui`, `ordinary-pilot` and `pilot` scripts were rerun on r2.3.3: the four reported inputs give no grant and no notice for Airi (`ownership-ui` stops at its own assertion that expected the old unlock); the nine original pilot cases and the five ordinary cases are unchanged.

Gate: 455/455 tests · 594/594 mutants · baseline r2.3.2 PASS both ways · Node 22.23.5 (191 s) and Node 24.22.3 (191 s) · SIMS PASS. No save change, no call, no prompt text.

Not verified: free-form ownership in prose beyond the listed cases (BRIEF-STATUS keeps it **Partial**, by design bounded: new wording variations are not a reason to reopen the foundation unless play shows one).
