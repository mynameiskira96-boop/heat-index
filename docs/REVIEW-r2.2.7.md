# r2.2.7 "Hold fast" — what changed and why

Answers the Codex r2.2.6 production check (NO-GO, commit ca311c0). Every finding was reproduced first: each new test below fails on r2.2.6 with the numbers Codex reported and passes on r2.2.7. Art and save format are unchanged (no new state field; `log[].rd` already existed).

Gate (2026-11-18): **433/433 tests · 537/537 mutants** · baseline r2.2.6 PASS both ways · Node 22.23.4 and Node 24.22.1 · SIMS PASS. Real browsers: Chrome and WebKit at 393×739; `qa/shots-face-slow.js` at 10 KB/s FACE-SLOW PASS (the face square shows a drawn portrait at once, then her own face).

| ID | Fix | Test · mutant |
|---|---|---|
| R226-A1 (high) | The loader never keeps a picture on its own judgement. `PIC.set(img, src, prio, hold, fb)` shows its own copy, else only a stand-in the caller passed, else the caller's drawn fallback, else nothing. The stage and the face square compute their stand-ins through `spriteFor`/`faceFor`/`sideSprite` for the **current** state (previous mood of that person, then neutral), so a child nearby, heat 0 or a new outfit can never show the old picture. | H18-A1 (loader lab + stage) · M538, M539; H17-A4 now asserts the new rule · M535 retargeted |
| SV-01a (high) | A forced save ("Keep this one", "Save this copy over it") writes the chosen copy's whole page sequence from page 0; it never reuses the other head's prefix, which may be another branch. | H18-SV1 · M548 |
| SV-01b (high) | A copy with missing pages (`logGap`, `logCut`) never replaces the cloud by a normal save, however long it grows. Once online, `IO.fillGap` takes the missing oldest pages from the very cloud save the device copy was made from (same save number, matching first page) and the save proceeds; otherwise the player's explicit choice is still required. | H18-SV2 · M549, M550; M491 retargeted |
| R226-PL1 | Enthusiasm idioms ("can't wait", "won't be late", "won't miss it", "couldn't be happier"…) are removed before the refusal check; genuine "can't"/"won't" still block a plan. Scene and phone. Sexual-consent checks untouched. | H18-PL1 · M551; M514 retargeted |
| R226-A2 | Drawn portraits while nothing allowed is ready, without network or canvas, and after every copy failed; a missing canvas is detected once and sheet downloads stop. | H18-A2 · M540–M542 |
| R226-A3 | Deadlines on the storage read (3 s), the decode (20 s) and the whole job (120 s); a failed or timed-out file goes to the back of the queue, so it never starves the others. | H18-A3 · M543–M546 |
| R226-A4 | Decoded sheets are capped per tier (preview 40, half 10, full 6) and released least-recently-used (never one on screen); their cells and object URLs go with them. The phone copy stays, so a released sheet comes back from storage, not the network. | H18-A4 · M547 |
| P-01 | A number swap is bound to whose number and who receives it: narration needs "her number" or a mutual swap; her own line may say "my number"; "your number" is Yash's and never grants hers; another person's line never grants it; requests ("ask", "please", "request"…) and numbers given to someone or something else ("to the clerk", "on the form") are not exchanges. | H18-P1 · M552–M554; M499, M500 retargeted |
| P-02 | A romance woman who was not here arrives only with her own line, or narration that has her here: not a note from her, talk of her, someone's report or her absence ("Airi is not here."). Scene and hub. | H18-P2 · M555 |
| D-N3b | Reaching the end of a turn saves the read mark on the device once (not on every tap) and marks its page for the next cloud save. | H18-R1 · M556; M507 retargeted |
| CTX-01 | The plan being played now is described as the scene ("this is the plan: …"), not as "Next". | H18-C1 · M557 |
| DOC-01 | `tools/release-docs.js` writes the release numbers in README.md and BUILD-IDENTITY.md from `last-gate.json`, the build and the stored releases (it refuses a gate that did not run on this build or did not pass). | run at release |

## Not verified
A physical iPhone in the Claude app with the published art (slow and failed requests, scene/outfit/safety transitions); a live writer; Days 1–3 played end to end. Real phone memory under the new sheet cap was not measured. Real cloud lease exclusivity and simultaneous writers are not certified (fake cloud only).
