# r2.3.15 "Same reading" (2026-11-19)

Codex r2.3.14 production check: NO-GO with five confirmed defects and SL-01 partial. All fixed, each with its exact reproduction as a test (H41-1…H41-6). The principle Codex named: one checked reading of the reply, used by checks, styling and sound alike.

- **R314-M01 (high) marks in side channels.** Voice marks were removed from prose only; a mark split "little girl" in an option and a memory line. Now the machine lines and the menu are unmarked as they are parsed; marks exist only in prose (and only on lines the checks passed unchanged). All four marks tested.
- **SL-01 (high, remaining).** A group signal matched a keyword: "I refuse to join", "I want tea" and "Yes, the kettle is ready" opened a group. Now `groupYesOK`: about the group (together, all of us, both of you, join, share, another woman here by name), affirmative, no refusal (`groupNo`: refuse, rather not, without me…) or negation, not a question. Also: a tagged act the page does not show is never recorded (every check still runs on it first; it is dropped at recording, with its first), and the safety reader now reads every turn that records an act, even at heat 0 (`needsReader` counts `acted`).
- **R314-C01 (high) pleasure exception.** "Airi freezes while Yash laughs" and "…cannot laugh" cancelled her stop. Now `herPleasure`: the cue must be in a clause led by her (or by nobody), not another person, with no negation before it ("stops laughing" too).
- **R314-V01 (high) hesitation styling and sound.** A body hesitation kept its cry mark and played a loud clip, and a quiet turn after a hot one played at the scene's heat. Now `quietLine` (refusal, hesitation, body stop/pause without her own pleasure) decides both the marks and the sound; every new scene page records its own turn's intensity (`log[].hx`, 0 included; older pages fall back to scene heat).
- **R314-A01 (medium) audio after a stop.** A clip already playing kept playing after a committed stop. Now each page draw silences the sound when no woman here is eligible or the page is a quiet line. Tested with an instrumented Web Audio stand-in (a real active source must receive stop).
- **R313-F01 (medium) markup shown.** A cry mark around *emphasis* animated the tag letters. Now tags pass through whole; only letters move.
- Doc: AGENTS.md pass label fixed (it still said r2.3.13).

Adjusted to intended behaviour: R2-09 and H6-S12 fixtures now show the act they tag. Mutants M713–M723; M38, M688, M689, M697, M705 retargeted.
