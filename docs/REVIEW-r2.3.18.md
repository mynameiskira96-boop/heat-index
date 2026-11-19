# r2.3.18 "Frozen" (Codex consistency and presentation brief, 19 November 2026)

The owner asked for the brief's recommendations where they make sense, no major presentation or animation changes, the lab's upgrades in the story too, and a frozen production build to play. No save-format change, no new model call.

## Step 1: the r2.3.17 baseline, rerun independently (brief §7)

Rebuilt from GitHub `main` (sha256 `351b34ac…`, matches the live page). `npm run check`, `npm run gate` (Node 22, 2 workers), `npm run sims`:

- **525/526 tests**, every mutant caught, baseline r2.3.16 PASS both ways, SIMS PASS.
- The one failure was real and in the published snapshot: **H27-A5b** read `releases/heat-index-r2.3.15.html`, which r2.3.17 deleted, so the committed gate could not pass as published (the release gate passed only because the file was still on that machine). Fixed: H27-A5b now reads the rollback release r2.3.17.
- The ten r2.3.16 findings (H43-1…9) pass.

## Step 2: boundaries (brief §1–3, §6)

| Brief item | Found in r2.3.17 | r2.3.18 |
|---|---|---|
| A genuine refusal can stop something starting; not a phase flag | A quiet-turn no before any yes was read only if the prose happened to name an act ("I don't want to kiss you"). "No." after a Romance choice, or "Don't touch me." after a Slice choice, left nothing recorded | Before anything has started, her stop is read when the player's choice was a **[Heat]/[Romance] advance** or **her words refuse being touched** (`G.lex.touchNo`). A stop she laughs through ("Stop it, you're making me laugh") still closes nothing. Decided by activity (the advance), speaker (`herSide`) and context, not by the word "stop" alone |
| Same meaning through typography | A stammered "S-stop." passed as a kiss turn (curly quotes, stars, capitals, voice marks and missing separators were already read correctly) | `leadOff` reads "S-stop", "N-no", "I-I don't want this" as the word itself; consent, styling and sound share it |
| One boundary explanation in the writer contract | The "consenting adults / stop only when meant" sentence was in the lab's text only; the story writer never got it | One sentence in `G.txt.intim` (story and lab): wanting words are wanting words; stop/no/wait only when meant; the act ends, the next beat is care, space or humour; later needs her fresh yes; a direction is not a yes to something new. Removed from `G.txt.lab` (no duplicate) |
| Agreement → withdrawal → later act; quiet untagged withdrawal; someone else's words; absent quote; group negation; neutral touch; rejected event residue | Already correct (H43-*, earlier SC tests) | Covered again in the paired corpus (H44-1, H44-2) |

Not built, by decision: per-participant state objects and stable line ids (the brief's §2 consolidation). The existing `sc.closed` / `sc.will` / `consentScan` already hold not-established / willing / withdrawn per woman, and r2.3.15 made one reading of the reply shared by checks, styling and sound. Rebuilding that boundary now would reopen the frozen core for no failing case; it waits for a demonstrated blocker (owner rule, 18 Nov).

## Step 3: presentation (brief §4–5), small and only where worth it

- **Stop pre-empts cosmetics at once:** the Slow down / stop choice silences her voice, removes the cutaway and drops the heat glow before the reply arrives (it used to wait for the next page). The pause card silences her voice. Backgrounding the app silences it; returning never replays (each page sounds once).
- **Quiet speech readable:** whispers, the °whispered° mark, shy and sad moods keep full size and contrast (no dimming, no smaller text); excitement is bolder, not bigger (no reflow); action cues brighter (alpha .64 → .80).
- **No continuous text motion:** a ~drawn-out~ word waves twice, not forever. The cutaway camera, the jolt and the heat glow are unchanged (owner-requested; Motion off and Reduce Motion still stop them).
- **Screen readers:** a cried or drawn-out word is read once (letters hidden from assistive technology, one visually hidden copy), not letter by letter.
- **Story parity:** every lab visual (voice marks, glow, jolt, cutaways, sounds) already ran in the story. The one lab-only upgrade was in the writing: each woman's canon bed voice. The story now gets it once a scene is charged (heat ≥ 2).

Not built: a three-way Subtle / Expressive / Still setting (Motion off is Still; a new setting is a presentation change the owner did not ask for).

## Cost

No new call. Prompt: story intimate turns +99 tokens (the consent sentence) and, in a charged scene, her canon voice (~90 tokens per woman); lab +29 tokens. Four-woman lab turn 8,073 / 9,350 tokens (measured at turn 6). Page 928,243 → 930,146 bytes.

## Tests

H44-1 (refusal before the first act, joking, a no about something else, continuation, a direction), H44-2 (typography, someone else's words, absent quote, no residue), H44-3 (Stop pre-emption before the reply, backgrounding, screen reader, one consent sentence in both writers, story bed voice). Mutants M743–M751; M734 retargeted. H27-A5b reads r2.3.17.

## Not verified

The live writer and reader with the new sentence; how often a real "No." after an advance appears in play (false closes are possible if the writer uses a bare "No." playfully right after a Romance choice); iPhone (feel of the quieter styling, VoiceOver).
