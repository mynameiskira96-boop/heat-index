# Heat Index narrative turn processing

A turn starts with your choice and the committed game. Claude writes what happens next and suggests game changes. The engine checks those changes on a disposable copy, then commits only the approved differences. The existing safety reader independently reviews qualifying scenes before the game keeps the turn.

```text
Saved scene + player choice
  → shared scene facts and route-specific brief
  → writer prose and tagged proposals
  → attributed evidence and engine checks on a staged copy
  → existing safety reader on qualifying turns
  → accepted facts, page and save
  → wardrobe, cutaway, sound and the next brief
```

A clear Stop is acted on independently of the draft. A Stop can survive a rejected or cancelled reply. Phone and story writes are serialized. A read mark made while the reader is working is preserved. A late result carries a ticket for the game that requested it and is ignored after that game closes or changes.

## Where decisions live

- The engine derives who is physically in the room, who can participate, who has paused, what the game has already kept, and the visible outfit. Studio setup supplies history. Present willingness still needs evidence for the action.
- Prose and tags are proposals. Willingness is attributed to the speaker and action and checked against the full quote. Open promises need a commitment on the page. An inventory change needs a line showing Yash taking or leaving the named item. Plans checked in scenes and texts need an exchange about meeting. Unknown locations, invalid slots and conflicting relative dates are rejected. Older state and existing tag syntax are still readable.
- Prompt construction takes no turns and spends no story facts. Private interludes use the character's own perspective. The writer sees the current choice, outfit, room and relevant history. The approved draft consumes any selected texture. Canon cards stay in the game data. Lab drops certain example lines, public hotel textures and campaign timing cues.
- The review prompt carries the complete proposed beat within a 6,500-character prose limit, with the room, the action participants and any closed lanes separately identified. Overlong drafts fail closed. Existing eligible charged scenes, recorded acts and heat passes can ask the quick reader. An unclear response can be asked once more under the existing policy. A provider rejection and a game reader rejection remain separate. No ordinary chat, hub, interlude or montage receives an additional reader call.
- The stage and writer use the same wardrobe selection. A private hotel evening can use At Home where the asset exists. After Dark still requires the existing eligibility and asset checks. Cutaway diagnostics distinguish request, rejection, failed load, stale load and displayed image. Real asset files are supplied separately, unchanged.
- The preview build namespaces local saves, settings and replay data and disconnects cloud capabilities. Save data does not require a migration. It uses the same writer capability in an Artifact, if available.

## What replaced prior code

Old locations refer to the r2.3.20 base commit `107948b`. New links refer to this branch.

| Prior implementation and retired location | Current implementation | Protection carried forward |
|---|---|---|
| Blanket affirmative matcher and narrow echo exceptions, old `engine.js:281` and `game-data.js` lexicon | Attributed draft lines and scoped reading. [Proposal and agreement](../hi/src/engine.js#L358) | False agreement, refusal, age, capacity and reader controls |
| Mutable prompt texture and raw repeated phrase reinjection, old `engine.js:1095`, `1186` and `1206` | Shared context, pure texture selection and retained route-specific motif reminders. [Shared facts](../hi/src/engine.js#L179) · [Brief](../hi/src/engine.js#L1415) | Private text leak checks still use their own comparison |
| Apply first, then restore live state if the reader objects, old `ui.js:6–8` and `371` | Stage, review, commit. Independently retain attributable Stops and invalidate stale tickets. [Transaction](../hi/src/engine.js#L625) · [UI turn](../hi/src/ui.js#L370) | Rollback, reader refusal, Stop, and stale-save behavior |
| Pair-based reader framing and a clipped prose window, old `engine.js:1616` | Full bounded review input with room, action participants and prior accepted scoped agreement. [Reader](../hi/src/engine.js#L1873) | Same six review questions cover the underlying safety rules |
| Draft-mood prefetch and unchecked late cutaway callback, prior `ui.js:351` and `1057` | Committed presentation with eligibility checked again at load time. [Cutaway](../hi/src/ui.js#L1116) · [Image loader](../hi/src/pics.js#L61) | Closed lanes, setting choice, nearby children and other eligibility still apply |

Existing world rules, saves and tags retain their structure. Several tag handlers still use legacy validation inside the transaction. Heat pass still uses a presentation-only path with its own check. These limits matter when judging whether the replacement meets the complete brief.
