# REVIEW r2.2 "Bonds and growth" (since r2.1.7)

Built from the owner's r2.2 brief (knowledge, notebook, visible progress, growth, commitments). Canon checked against 02 §8–§9, 11–21, 31, 32 (attached 2026-11-16). The playable slice (shared project + organised evening) is **not** in this release (next: r2.2.1).

## What changed

| Area | Change | Tests |
|---|---|---|
| Knowledge registry (A-23, RG-2…RG-6) | `S.aware[fact][who] = {s: knows/suspects, how: told/found/witnessed/suspects/seeded, by, d, scene, lied, owned, hit, seen}`. Facts: `rom:<woman>` (exists once the ledger has an act with her) and `G.secrets` (Saki's knee). One reader, `awareOf`, one writer, `learn`. | H8-K1…K9 |
| Disclosure consequences (02 §8) | Told first: nothing. Found out / witnessed: Trust −1, Tension +1; +2 if he lied to her (`@LEARNS id rom:w lied`) or asked someone to hide it (`hide`). Applied once (`hit`), only to a woman involved with Yash (met and with her own romance or D ≥ 2). Knowledge learned off-page (interlude) is `seen:false`: no visible cost until Yash sees she knows. | H8-K1, K7, M358, M377, M380, M388 |
| Evidence for learning | `@LEARNS id fact told\|lied\|hide\|found\|suspects "words"`: told/lied/hide need the teller's own words (Yash's line or sent text; for a secret, its owner's); found/suspects need the words on the page; the person must be here, texting, or the interlude POV; Saki's knee is hers to tell. An accepted act teaches everyone present (witnessed). A shown romantic chat is a telling (RG-3). | H8-K3, K6, K8, M359–M361, M372, M373, M381 |
| Cover (02 §9, 15, 16) | Cover 2: people there suspect, plus Rika (Akari) / Ono (Haruka), unseen. Cover 3: they know; for Haruka "someone with a motive", unnamed. `G.coverWatch` holds the names. | H8-K5, M366, M383, M387 |
| One authority for romance talk | `secretFails` (scenes), the new chat check (texts) and `povLeaks` (interlude narration) all ask `romTalkOK`: registry, or a memory of hers that is romantic about the two. A memory that only names her no longer counts (RG-2). Interludes no longer get Yash's diary or arc summary (RG-4). | H8-K2, K4, K9, M362–M364, M371 |
| Notebook (A-13, RG-7) | `@MEM … kind=promise\|concern\|first`. `pickMem`: open threads (oldest and newest), pinned kinds, then newest, inside the same budget; used by scenes and the phone. `notebook()` for the screen: only memories with Yash in them; open, shared moments (firsts from the ledger), what she trusted him with, her own story (quests + seen growth), settled. | H8-N1, N2, M369, M370 |
| Growth | `S.growth[id]` (latest 2 per kind, max 10). `@GROW id goal\|habit\|opinion\|progress\|toward "her words or action"`: her here (or interlude POV, unseen), shown on the page, once per scene. Her card, the phone and ally lines carry "Lately"; a recent goal/progress makes her first text a "news" text (no new call type). | H8-G1, M367, M368, M382 |
| People screen | Profile: "Between you" (event-grounded summary, no score, no ladder), T/D/R/X in words; with Numbers: bars and values and a separate Intimacy row; circumstances (plans, soreness X ≥ 2, fear, cover, who knows, only seen entries); "Recently"; Her notebook. People list: "Recently" line. | H8-UI1, M374, M384 |
| Journal | Plans: confirmed upcoming; earlier kept / missed / called off (`S.planLog`, 12). `@UNPLAN id "words"` (scene or text) calls a plan off with notice, no cost (EN-07). "Plan noted" toast. Writer lines the page set aside are counted in `meta.diag` and shown in Audit only. | H8-J1, H8-X1, M375, M376, M386 |
| Saves | Additive: `aware`, `growth`, `planLog`, `mem[].kind`, `flags.awareSeeded`, `meta.diag` (outside rewind). Older saves are seeded once from romantic memories with `hit:true` (no retroactive cost). **`restore()` now merges this release's defaults** into an older undo point (an r2.1.7 snapshot rewound in r2.2 crashed the next prompt). | H8-S1, H8-S2, M378, M379; baseline both ways |
| Gate | Page errors and unhandled rejections are now named in the compatibility result. M180 and M233 patterns follow the changed lines. | — |

## Cost (game estimator)
Ordinary: scene +33 tokens, hub +7, chat +12; interludes −109…−189 (no diary). Romance on record, someone present who knows, growth: scene +152, chat +54. No new model calls (H8-X1).

## Claude's calls (please agree or disagree)
1. Found-out cost applies only to a woman involved with Yash (met, and with her own romance or D ≥ 2); friends learn without stat cost.
2. Hidden knowledge (interlude) costs nothing visible until a scene shows she knows; then once.
3. Saki's knee is the only secret in the registry for now; others join as canon facts are added.
4. Cover 2/3 watchers are hidden from Yash's screens; the profile says "someone may have noticed".
5. `rom:<woman>` exists from the first ledger act (a kiss), not from a date without one.
6. Told-first may still raise Tension or Trust through the writer's own `@MOVE` (02 §8 "may"); the code adds nothing.

## Not verified
Real writer compliance with `@LEARNS` / `@GROW` / `@UNPLAN` (how often they are set aside: Audit now counts this); phone layout of the new cards on iPhone Safari.
