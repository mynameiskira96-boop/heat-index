# r2.4.1b: Claude's review of the Codex branches (2026-11-24)

Base: `fix/heat-index-targeted-reliability` (r2.4.1a, which carries the unified turn pipeline and Association Milestone A).

## Verdict
Keep the branch, with three fixes. The story-consistency repairs are real: three of Codex's reproductions (a quest advanced by "The book is blue.", a promise closed by "I haven't returned the blue atlas yet.", a plan stored at the wrong venue) fail on live r2.3.20 and pass here. Story prompts are the same size; the lab prompt is 2–6% smaller; the safety reader is about 110 tokens larger because it now reads the whole beat.

## Fixed
1. **The writer's stop is honoured again (fail closed).** r2.4.1a ignored `@STOP` / `@WILL no|notnow` unless her words also said stop, so "She steps back." with `@STOP airi` left her lane open and the next intimate act passed. r2.3.20 closed the lane. Restored (`engine.js`, negative tags). H50-1's first assertion now expects the lane closed; M835 (which guarded the removed rule) retired.
2. **"Don't stop" is not a no.** `negQuote` read "don't stop", "don't you dare stop", "never let go", "I can't wait" as refusals (also true in r2.3.20). Those phrases are set aside before the negation test only; refusals ("No, don't.", "Don't. Stop.", "I can't do this.", "Not like that.", "Yes. Stop.") are unchanged. `G.lex.willYes` reads "don't you dare stop" as a yes.
3. **A general yes covers two familiar acts in one turn.** r2.4.1a set aside "Yes. Like that." when a turn tagged two acts. Now it covers them only when every pending act is familiar with her (in the ledger); a first still needs a yes aimed at it.

Tests H60-1…3; mutants M920–M924.

## Gate
585/585 tests, 823/823 mutants, baseline r2.3.20 PASS both ways (Node 24; tests on Node 22 too), SIMS PASS, Codex's targeted checks PASS.

## Watch in play
- Stat moves now need their reason on the page (Codex's evidence rule): relationship progress may feel slower if the writer paraphrases.
- Nonverbal withdrawal with no tag ("she pulls away, arms crossed") is still not read as a stop by code in either build; the safety reader is the backstop.
