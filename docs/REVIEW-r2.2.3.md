# r2.2.3 "Flow" — what changed and why (2026-11-17)

Source: the owner's play-through of Days 1–2 on r2.2.2 (log, backup, 12 screenshots) and the Codex r2.2.2 review (NO-GO: WP-01…WP-04, PC-04-stack).

## Owner play-through: root causes and fixes
| Seen in play | Root cause | Fix (code) | Test / mutants |
|---|---|---|---|
| `@PLACE PL-ADMIN`, `@END scene`, `@HEAT…` shown as story text; prologue ran 10 turns across Ueno, bus and gate; wrong place names in scene wraps | `parseReply` only read machine lines after `===`; tags the writer put in the script were displayed and never applied, so scenes did not end and places never changed | Machine lines anywhere in the script are taken out and applied; `@PLACE` there marks the arrival beat | H14-P1 · M448 |
| "Narration:" printed on screen; "Narration is second person present. Let me write the prologue." | Contract said `- Narration: a plain line`; writer aside not filtered | Label and opening aside stripped; contract says "no label" | H14-P1 · M449 |
| `@PLACE here`, `@PLACE` (empty) | writer had no code | `resolvePlace` finds a place by name; "here"/empty ignored | H14-P2 · M450 |
| Background wrong for the beat (concourse during the train ride, train during the bakery) | stage drew `S.scene.place` for the whole turn | log entry `pl` (log only) = place per line: inline marker, else first arrival cue; VN switches picture and shows a place card on that page | H14-P2, H14-UI1 · M451, M463 |
| Day 1 ended at 5:50 p.m. (Raghav's dinner never happened); Day 2 ended on the Airi scene's first turn | `maxPlayedSlots: 3` + `lastOfDay` after the third slot told the writer to `@END day` in the evening | cap 4 (night slot); only a night scene is the last; `@END day` before 21:00 ends the scene | EN-04, J23c (adjusted), H14-D1 · M457, M458 |
| Orientation at 6:20 a.m. | forced event opened at the slot start | `ev.at` (A-03: 9:00) | H14-E1 · M459 |
| Airi texted before any number swap; hub offered "Go to Airi's place" on the day they met | contact rule `{}` = number on meeting; homes not gated | Number only when the page shows a swap (`numberSwap`; questions/negations don't count; `@KNOW num:` refused); her texts need it too; `G.homes`: a home is reachable only with her, once she has brought him, or with a plan there (hub, @PLACE, map) | C-07 (adjusted), H14-N1, H14-H1 · M452–M456, M469 |
| Hub line "Mr. in the antechamber on nine"; status "Mr. ▼" | `name.split(' ')[0]` of "Mr. Ono"/"Mr. Genda" | honorifics dropped from first names | H14-UI1 · M464 |
| Rain loop over the characters, everywhere, all day | `.vvid`/`.vamb` z-index 1 (above sprites); rain = whole day | loops behind people (z 0, rain .42); `rainNow` showers by 3-hour block; writer told "Sky right now" | J12 (adjusted), H14-W1 · M461, M462 |
| Phone header "library / free after 15:00 (Wed lit …" | routine text shown | "Online" / "Busy right now" / "probably asleep" | H14-UI5 · M468 |
| Writer lacked context (pace, what happened today, numbers, homes) | — | `continuitySection`: TODAY SO FAR, PHONE, HOMES, PACE (judgement, not a turn count) | H14-C1 · M460 |

## Codex r2.2.2
- **WP-01 / WP-04**: the r2.2.2 overlay CSS used `.daycard`, the same class as the Journal's day cards (end of Arc A Moment → fixed invisible overlay; old `margin:1.4rem` = the 19 px gaps). Overlay renamed `.dayov`. H14-UI2 · M465.
- **WP-02 / WP-03**: a key while a day or story card is up dismisses the card and nothing else; a story card clears any day card. H14-UI3 · M466.
- **PC-04-stack**: one `syncInert()` decides reachability (card > sheet > popup); every open/close calls it. H14-UI4 · M467; M408, M428–M430 retargeted.

## Cost
Prompt +~140 tokens (hub) / +~260 (scene) on a long save (`qa/measure-prompts.js`). No new model call. No save field (new keys inside `knows`: `num:<id>`, `home:<id>`; log-only `pl`).
