# REVIEW r2.2.9 "Close": intimate cutaways (owner brief, 18 Nov 2026)

The owner asked for the generated IC portraits to appear during kisses and more intimate scenes, with effects that put the reader in Yash's eyes. This is a presentation feature: the engine picks a cutaway from what an accepted turn committed, and the page only shows it. Nothing in the story, the stats or the safety checks depends on a picture.

## What was added
| Part | Where | What it does |
|---|---|---|
| Art | `hi/art/<id>-ic<n>.webp` (66 files), `art-pics.json` (one-cell sheets, `fc` = face centre) | Airi IC1–9, 11–13 · Mio IC1–18 · Saki IC1–18 · Akari IC9–18 · Haruka IC1–8 · none for Kaede yet. Native size, WebP q90 method 6, no sharpening or grain (owner rule). The face centre comes from OpenCV (`face_find`'s cascades); 8 were set by eye where detection missed or picked the wrong place. |
| Data | `game-data.js` `G.icBeats`, `G.icBed`, `G.icPeak` | The 18 beats of the asset keys: kind (kiss / open / heat / peak / after), the writer moods that suit each, bed-only beats (IC11 sheets, IC15 pillow), the reveal (IC17) only while undressing. |
| Build | `build.js` | `<id>-ic<n>.webp` → `GAME.ics`. |
| Engine | `icGate`, `icList`, `icPick`, `icSoon` (after `closeBeatOK`); `applyReply` returns `ic` | At most one cutaway per accepted turn, three per scene (`IC_MAX`), the third kept for the peak or what follows it. Kind from the turn: a deeper act (register ≥ 2) with a peak line on the page is `peak` (then `after` for the rest of the scene); a deeper act is `heat`; undressing is `open`; a kiss is `kiss`. Never the same picture twice in a scene; her last six are tried last. Placed on the first line that shows the peak or the act. |
| Gates | `icGate` + `o5Gate` | Scene or heat pass only (never hubs, texts, interludes, montage) · exactly one woman in the turn's acts, met, here, and nobody else but Yash · no child near (`minorNear`) · no violence in the scene or today · neither of them drunk · her yes (`will` yes/diff) · the setting on. Every IC shows her After Dark set, so it also needs `o5Gate` (heat 2, private P1/P2 place allowed for intimacy). Outside those gates a kiss may show her soft E close-up (no outfit visible) once per scene, only where her close-ups exist (Airi, Mio). |
| State | `scene.ics`, `scene.icPk`, `flags['ic:<id>']`, `set.cg`, log-only `log[].ic` (`ADDED['r2.2.9']`) | All additive. r2.2.8 reads, rewinds and plays r2.2.9 saves and back (gate baseline, both ways). |
| Reader | `ui.js` `vnCG`, `vnParas`, Menu setting "Intimate close-ups" | The cutaway covers the stage from its beat to the end of the turn (the dialogue box stays on top). Shown only with the setting on and no child near now. The picture appears once it has loaded, so reading never waits. |
| Effects | `ui.css` `.vcg` | All variants: focus pull on entry, a slow breath, the heartbeat at the edges (vignette), warm light, the heat loop screen-blended. Kiss: she leans in, the eyes close once (curved lids). Open: slow push. Heat: faster breath and a flush. Peak: the beat races, a bloom of light, then it slows. After: drift, warm haze, a sleepy blink. Android vibrates once for heat and peak. Motion off or Reduce Motion: the still picture. |
| Prefetch | `artNeeds` | In a private, charged scene with her alone, her likely cutaways (two per kind) and her soft close-up download first. |

## Tests and mutants
| Test | Covers | Mutants |
|---|---|---|
| H20-IC1 | An accepted turn gets one open cutaway on the act line, under `o5Gate`, recorded once; prefetch; no act means no cutaway | (control) |
| H20-IC2 | Each gate alone blocks it (someone else here, drunk her/him, violence today/scene, no yes, setting off, heat 1, two women, hub/interlude/montage, child near, child in the room), and `icGate` itself refuses each one | M568–M574, M581, M586 |
| H20-IC3 | heat → peak → after; a peak line with only undressing is not the peak; three at most, though another picture is left (Mio); the third waits for the peak | M575–M577 |
| H20-IC4 | Never twice in a scene; bed beats only where there is a bed; the reveal only with undressing | M578–M580 |
| H20-IC5 | A kiss outside the After Dark gates gets her soft close-up once per scene; Saki (no close-ups yet) gets nothing | M582 |
| H20-IC6 | Through the real reader: the turn's `log[].ic`, a failed first draft counts nothing, not before the beat, holds to the end, still with Motion off, hidden with the setting off or a child near now | M583, M584, M587 |
| H20-IC7 | Cutaways only for the six romance women, each with a beat; a child with one fails the build check | M585 |

Gate: 444/444 tests · 566/566 mutants · baseline r2.2.8 PASS both ways · Node 22.23.5 (242 s) and Node 24.22.3 (245 s) · SIMS PASS.

## Not verified
- On the owner's iPhone in the Claude app: how the effects feel, their speed, and memory with 1024 × 1536 pictures.
- With the real writer: how often the turns reach each kind (the peak needs a peak line on the page), and whether the beat line is the right one.
- Saki, Akari, Haruka and Kaede have no stage art yet; their cutaways show, but the stage around them is drawn portraits.
- Haruka and Kaede are not intimate in Volume 1 (canon windows are in Arc C), so their cutaways will not appear before Volume 2.
