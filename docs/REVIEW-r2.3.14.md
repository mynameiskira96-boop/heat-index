# r2.3.14 "Her voice, heard" (2026-11-19)

Owner sent a sound pack (26 WAV takes from one adult voice actor, MagicalMysticVA: moans, breathing, kissing, licking, giggles) and asked for it in the lab and the game, matched to the women where it fits, generic otherwise.

## The files (tools/voice_cut.py → hi/voice/)
- **Screen:** I cannot listen. Median voiced pitch was measured per take (YIN); the five highest (above ~470 Hz: the "Cute"/"Kawaii" medium-rough, muffled, plain and giggling moans) are left out so nothing reads as young. The rest needs the owner's ear.
- **Cut:** each take split at its pauses (continuous takes at their quietest moments) into 0.7–4.5 s clips, graded by loudness inside each woman's own takes: soft, mid, loud, peak, after; plus breath, oral, kiss, laugh. One MP3 per woman (64 kbps mono, 31–58 s, 0.25–0.47 MB; 2.2 MB in all) with a clip map (`GAME.voices`).
- **Who sounds like whom** (canon voice notes): Airi breathy and light (Mystic breathy, soft breathing); Mio raspy and loud (raspy, "sexy" 1); Saki the tomboy takes, panting breath, the only giggles; Akari closed-mouth and calm (held back); Haruka the long "sexy" moans 2/4/5; Kaede the mature takes. The one kissing take is shared.
- **Where they live:** files of the live page (`art/vo-*.mp3`, 510/512): the asset store refuses audio. The archive keeps them inside the source bundle.

## The rule (engine `voiceGate`, `voiceCue`)
At most one sound per page, chosen from what the page shows and what the scene committed; the page only plays it.
- Gates: the close-ups' (her alone with Yash, or a lab group that passes `groupOpen`; no child near, including a household place; no violence; sober; her yes this scene; a private place, not noIntimate).
- Never on a line with a refusal or hesitation; never at heat 0; at heat 1 only where the page names a sound (kiss, breath, gasp…); from heat 2 her own lines sound too, and narration that names a sound or shows her mouth on him.
- Kind: kiss, laugh, peak (a cry mark or peak line in a deeper turn), oral, after (pages after the peak), breath, loud (a cry mark), else mid at intensity 3, soft at 2; a missing kind steps down (peak→loud→mid…), a laugh she has no clip for is silent. In a group, the woman the line names first.

## The player (ui.js `VO`)
Web Audio; unlocked by a tap; her file fetched and decoded only while she is in a heated scene, dropped when she leaves; each page plays once, on its first showing; Stop, Title, a slot switch and closing the reader stop it. Menu → "Sounds in intimate scenes" (off by default; this device only, `hi:voice`; not in the save, not in replays). iPhone's silent switch may mute it (the page asks for playback mode where Safari allows).

## Harness
`--probe` used to start the whole gate beside its own tests and leave mutant workers running; it now runs only its tests (found when a probe "hung").

Tests H40-1…H40-3. Mutants M705–M712. Gate: one run, Node 22, 508/508 · 689/689 · baseline r2.3.13 both ways · 241 s · SIMS PASS.
