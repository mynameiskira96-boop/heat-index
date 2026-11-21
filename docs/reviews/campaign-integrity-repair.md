# Campaign integrity and continuity repair

Scope is the 14 defects documented at `55943782d2090cfede7c435934187e6bd9d97f2b`. The baseline evidence and its pinned runner are unchanged. This repairs the existing April finale and the existing B-03 window on May 9–10. June and the approved Association project and supper still need the original canon. [Baseline evidence and reproductions](campaign-review.md)

| ID | Before | Repaired offline result |
| --- | --- | --- |
| CR-02a | B-03 was due after Wait but absent from the map. | The map and Calendar display the available Association meeting. Wait reaches its existing night slot. Choosing it travels to the event and opens the scene. Unmet prerequisites and dates outside the authored window stay hidden. |
| CR-03a | Zero-energy Sleep moved directly into May and skipped A-24. | Sleep opens A-24. Advancing a legacy Day 30 day-end save also opens it before May. The writer cannot close it without a player choice. |
| CR-03b | A negated police suggestion overrode the Mio choice in the log. | The engine supplies the five existing choices and commits the selected ID with the accepted turn. Mio’s outcome survives load and reaches the May brief. The older prose fallback ignores negated clauses. |
| CR-04a | Unrelated text with a first-step tag advanced 16 quests. | It advances none. The engine checks the step and its subject on the current page. Author-defined encounter credit is distinct from evidence of an outcome. |
| CR-04b | An unsupported full Wake outcome opened Tamayura at night. | The played encounter records step 4. The full outcome requires both participants and appropriate evidence on the page. The positive case still opens night access. |
| CR-04c | Saying the letter had not been written advanced MEXT. | Unrelated and negated lines stay on step 1. The written letter advances to 2. The existing three settlement outcomes still depend on Exposure at submission. |
| CR-04d | A fabricated Chronicle entry reached the next writer prompt. | Only grounded public narration from an accepted day ending or montage enters the diary. The ordinary memory check still rejects the fabricated item. |
| CR-04e | Unshown repair moved Bond and Tension, even with one participant absent for Tension. | Both stay at their original values. An evidenced repair with the pair present can still reduce Tension. |
| CR-05a | The phone writer missed a shared memory even when asked about the exact thing. | The phone uses the current outgoing text to find relevant eligible memories after save and reload on Days 20, 60, 120 and 160. Private material stays out. |
| CR-05b | A kept pre-kiss date disappeared after 12 later plan outcomes. | A kept date creates a shared, save-compatible memory. Date truth and the fact that Mio was told survive history rollover. A wish or question is insufficient. |
| CR-06a | Both scene and phone stored the gate after an explicit agreement to the library. | The conflicting gate plan is refused in both. The agreed library plan is saved. An explicit time and date constrain the proposal even when the answer simply agrees. |
| CR-06b | Meeting at the wrong place erased the plan without an outcome. | The Journal records missed and the existing Trust consequence applies. An on-time library meeting is kept. Arrival after the slot and a cancellation about a different date receive separate controls. |
| CR-06c | Saying the promise had yet to be fulfilled closed it. | The promise stays open. The fulfillment closes it. An abandoned draft leaves no memory even after reload. |
| CR-09 | The gate displayed 5:10 p.m. above the 4:50 p.m. opening page. | The gate page displays 4:50 p.m. The last page shows the library at 5:10 p.m. The final game clock remains 5:10 p.m. |

## Implementation and compatibility

Claims reuse the parsed page and staged commit. Quest and repair checks use the existing canon subjects and compare them with the evidence in the accepted reply. The notes belong to their proven audience. The bare `@KNOW` write path was removed. Number, home, nickname, chat disclosure and canon-secret records retain their existing dedicated paths. No safety rule, Stop behavior, media interface, or routine model-call policy changed.

The additive fields are `plans[].at`, `planLog[].at`, `planLog[].where`, `log[].loc`, `log[].tm`, and `log[].menu.opts[].decision`. Kept dates use ordinary shared memory rows. An older page falls back to its existing saved minute. Save versions and storage keys are unchanged.

A recorded page clock comes from the accepted turn’s starting minute and its clock checkpoints. A final-only clock applies at the final story line. The writer can place an inline clock before a mid-turn change. The regression verifies the opening and final timestamps and the corresponding background selection.

## Commands and fingerprints

Run from the repository root with the existing dependencies installed.

```sh
node tools/prepare-art.js
npm --prefix hi ci
npm --prefix hi run build
npm --prefix hi run build -- --preview
npm --prefix hi run check
node hi/qa/campaign-review/repair.cjs hi/dist/heat-index-r2.3.20-preview.html
npm --prefix hi run sims
node hi/qa/run-qa.js hi/dist/heat-index-r2.3.20.html --expect r2.3.20 --baseline hi/releases/heat-index-r2.3.19.html
node hi/qa/run-qa.js hi/dist/heat-index-r2.3.20.html --expect r2.3.20 --baseline hi/releases/heat-index-r2.3.20.html
```

| Build | Bytes | SHA-256 |
| --- | ---: | --- |
| Normal | 972,997 | `93afc46824950e49625614601416d560435a639925656c5b7546f5b5e5b522f5` |
| Isolated preview | 973,017 | `5b192a5610c7c205872d38e085fb2c23a2cdf3e49aadaa0d4c79e82dd7730885` |

## Verification

| Runtime | Full suite | Mutations caught | Archived release in the read, rewind and continue gate |
| --- | ---: | ---: | --- |
| Node 22.23.5 | 569/569 | 805/805 | r2.3.19, both directions |
| Node 24.22.1 | 569/569 | 805/805 | r2.3.20, both directions |

The mutation checks ran in resumable shards using the existing worker. Two plan controls now prove their intended branch using an otherwise valid appointment. The engine no longer has the bare `@KNOW` mutation targets. The new campaign tests still assert that such tags do not write knowledge.

All 14 scenarios passed on both runtimes. A separate backup round trip through each archived release preserved an accepted 5:35 p.m. plan, page location, and beat clock checkpoints on both runtimes. The opening and the daily and weekly May simulations passed. The existing replay and Stop checks passed, and the archived Lab replay preserved the accepted multi-participant follow-up.

The isolated preview opened in Chromium and WebKit at 393 × 739 with a scripted writer and stub art. Both preserved a production storage key, disabled the cloud, and retained a Stop after a reload.

The isolated preview requires the existing art and audio at their original paths and the existing asset-store bindings. Production storage is separate and cloud saving is off in the preview. Live Claude writing, real-device behavior, and complete production media loading are outside the offline results. [Media requirements](../VERIFICATION.md#L91)
