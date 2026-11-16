# r2.1.6 "Hold" — what changed after the Codex audit of r2.1.5b

Base: r2.1.5b (`368c67aa…`). Candidate: r2.1.6 (`02e2d725…`). No save field added; r2.1.5b reads, rewinds and plays r2.1.6 saves (gate). Each fix first got a test from the Codex reproduction file; all 24 tests failed on r2.1.5b and pass on r2.1.6. Each new safeguard has a mutant (M300–M325) that names its test. Details: `docs/DEV-NOTES.md` §3 and §6.

## Fixed in r2.1.6 (please verify)
| Finding | Change (engine.js unless noted) | Test |
|---|---|---|
| S-01 | `@ACT` = Yash + exactly one romance woman, met, present, shown on the page (`shapeFail`, `actorShown`); Yash implied when only she is named | H6-S01, SC-01a |
| S-02 | close contact is the kiss family (`G.lex.fam.kiss`, game-data); hub holds no acts; contact inside a declared act is part of it | H6-S02 |
| S-16 | interludes: no first; world interludes: no act | H6-S16, F3 |
| S-03 | `refusalOf` (clauses, punctuation, polite words), consent read before `@WILL`, `negQuote` | H6-S03 |
| S-04 | every `>>`/`<<` line runs `textOK`; missing `@MSG`/`@SENT` rebuilt | H6-S04 |
| S-05 | agreed-internal needs both to affirm with no negation (`affirmsProt`) | H6-S05, SC-11b, J20c |
| S-06 | `@PLACE`/`@DRINK`/`@VIOLENCE` applied before any check; reader prompt facts line | H6-S06 |
| S-07 | `readerCheck`: six clear answers; one re-ask; still unclear or error → not kept (ui.js `secondRead`) | H6-S07/S07b/S07c, J21h |
| S-08 | `G.gatedNames` registry → `GATED_RE` | H6-S08 |
| S-09 | `G.reveals` + `revealFails` (Red Pen, courteous man, grey-coat woman, Chai-boy) | H6-S09 |
| S-10 | new place for the pair = the scene's new thing | H6-S10 |
| S-11 | IN-04 in `visibleFams` (tier ≥ 2) | H6-S11 |
| S-12 | `pickCard` when no `@CARD`; `closeScene` fallback uses it | H6-S12 |
| S-13 | heat/romance options gated by visible families, ≤ 1 new | H6-S13 |
| S-14 | frame act sets `scene.frame` before text checks | H6-S14 |
| S-15 | same family as her last two ledger entries → no `@MOVE` for her | H6-S15 |
| S-17 | `routeTyped` strips end punctuation | H6-S17 |
| LAW-1 | rope locked for Kaede (`G.ropeLocked`) | H6-LAW1 |
| LAW-2 | pair's last place: nothing beyond a kiss without her `@RISK` | H6-LAW2 |
| PERF-1 | streaming check grants route-valid clues; apply still needs `@CLUE` | H6-PERF1 |
| PERF-2 | `@BOUND` dedup/cap (stop words kept); final prompt budgets enforced | H6-PERF2 |
| PERF-3 | kiss on a thing / clinical "breast" exempt | H6-PERF3, H6-S02 |
| QA-0 | J22b asserts immediately | J22b |
| QA-1 | `QAFail`; mutants count only on assertions; named mutants run only their test; M176, M30, M21b, M284 repaired | gate |
| QA-2 | V-02 uses an independent copy (SC-05 behavioural test not done) | V-02 |
| QA-3 | `settle` throws on timeout | gate |

## Deferred (not in r2.1.6; confirm unchanged)
- r2.1.7 "Steady" (next): ST-1, ST-3, ST-4, ST-5, ST-6/PERF-4 (part), ST-7, R-01…R-12, RG-1, RG-8.
- Later: RG-2…RG-7 / A-23 (r2.2 awareness model), ST-2 / A-25 (needs a compatibility step), A-24, A-26…A-28, RG-9, RG-10, QA-2's SC-05 part.

## Claude's calls Codex may challenge
Yash implied in `@ACT`; a plain kiss allowed at the pair's last place; reader error not re-asked (only unclear answers); IN-04 from tier 2; refusal clauses only in charged/act turns; Chai-boy speakers (mio, yash, koji, sumire) unconfirmed against canon.
