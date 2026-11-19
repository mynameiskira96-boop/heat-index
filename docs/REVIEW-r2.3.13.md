# r2.3.13 "Her voice" (2026-11-19)

Owner: make intimacy a craft — vocalisation (mm, nngh, kiss sounds), formatting that shows intensity (bold, size, animation), talk that gets dirtier as the scene and the player's choices get bolder, image motion and shake by act, transitions; clean tagging, no bloat. Codex r2.3.9 SL-02/03/04 in the same release.

## The writer (prompt, +~165 tokens on intimate turns only)
- `G.txt.intim` gains SOUND AND HEAT: a sound ladder (breath and "mm…" → "ah—", "nnh…", "hah—" → broken words, his name, her own swearing at the peak; never the same cry twice), audible kisses, filth that grows with her want and the player's boldness in her own register, and four voice marks inside her quoted words, at most three a turn, never on hesitation, a no or a stop.
- `VOICE NOW` (derived each turn, never stored, `voiceNow`): sounds quiet / building / loud / spent from the acts this scene and the heat; talk tender / frank / dirty / filthy from how deep the scene is and how bold the player is (persona over 40 choices plus this choice). "Climb from here; ease off only when she or the player changes the mood."

## Voice marks (one rule for checks and page)
- `+stressed+` bold, `^cried out^` bigger, letters pop then shiver, `~drawn out~` letters wave, `°whispered°` small and faded. Marks need a non-space inside and a non-word edge outside, so "2+2", "~ four ~" and Yash's "~ thought" lines are not marks.
- **Every check reads clean text.** `parseReply` returns `prose` unmarked (`unmark`) and keeps `styled`; the streaming check unmarks too. Found while building: "~little~ girl" slipped past the youth-wording phrase check before this (a mark splits a multi-word phrase). Now caught in the stream and at apply.
- **The page gets marks back only where safe** (`restyle`): a line keeps its marks only if the checks passed it unchanged, and never if it holds a refusal or a hesitation. `unmark(page) === prose` always.

## Intensity on the page (CSS, no new assets)
- The dialogue box warms with the turn (`log[].hx`: 2 heat, 3 a deeper act): a glow in the speaker's colour, pulsing at 3; the sprite breathes faster.
- A cry (`^…^`) or a peak line pulses her name and jolts the stage once.
- Cutaways: up to five per scene (was three; the last still waits for the peak). The camera moves with the act (`log[].ic[4]`): ride (sex, anal, rough), bob (oral, worship), tremble (hands, toys, ties), at the scene's pace (Rough/Hungry/Dare faster; Tender/Lazy/Aftercare/Ritual slower). A new cutaway blurs in like a blink.
- Motion off or Reduce Motion stops all of it.

## Codex r2.3.9
- SL-02: Lab Continue re-attaches the replay recorder like a story Continue.
- SL-03: in the lab, Akari's second marker, Haruka's recusal and every @QUEST are not applied (dropped, noted); safety checks unchanged.
- SL-04: the lab box says it keeps the latest 150 pages on this device (the same budget as a story game; never the cloud).

## Save compatibility
Additive only (`ADDED['r2.3.13']`): `log[].hx`, `log[].ic[4]`, marks inside scene pages. The rollback release r2.3.12 shows marks as plain characters; nothing breaks.

Tests: H39-1…H39-4; H20-IC3 updated for five cutaways. Mutants M696–M704; M38 retargeted.
