# r2.3.19 "Set up, not re-proved" (owner: Airi + Mio lab scenes constantly rejected, 20 November 2026)

The owner shared an outside review: the Scene Lab treats an established group like a new relationship, carries contradictory rules, and sends far too much unrelated material. Claude checked it against the prompt the lab actually sends for Airi + Mio (Deep, Room 304) and the checks behind it. It was right on every point. This is a change to the frozen core, made for a failing case from play (the freeze rule allows that), with tests and mutants.

## What was wrong (reproduced on r2.3.18)

1. **Two bystander rules that contradict each other.** The safety section said "beyond a kiss, nobody else is in the room"; the group section said the women may be together.
2. **The group had to be re-proved every scene with a tag.** The gate said "Group not yet open": each woman had to write `@DOOR <id> signal J "words"`, and the words had to pass a strict test (about the group, affirmative, no negation anywhere, not a question). Until both did, nothing beyond a kiss could happen with the other woman in the room.
3. **The group used up the scene's one new thing**, so most acts after it failed IN-02.
4. **The safety reader asked "anyone other than the two people in the moment?"**, so Mio's presence flagged even before anything sexual happened.
5. **A forgotten `@ACT` in a group always failed the turn** (the repair existed only with one woman).
6. **Undressing written with her name** ("pulls Airi's sweater over her head") was not seen, so the act was dropped from the record.
7. **The lab prompt was 23,557 characters / 6,200 tokens** and still carried phone, family, money, clue, quest, plan, memory and stats tags.

## What r2.3.19 does

| | Now |
|---|---|
| Group agreement | **The lab setup is the agreement**: history they lived, like every other setup fact. `groupSignals(S)` = `groupOpen(S)` (every 19 §3 setup item: bond, stance S3, pair tension, private place, nobody else there, nobody drunk, no violence, nobody closed). No tag; a `@DOOR … J` line opens nothing and is set aside |
| Current willingness | Unchanged: **each woman's own yes** (`@WILL`, her words or action on the page) for what she joins this scene (SC-12), checked per woman per act |
| Her refusal of the group | New: "count me out", "I refuse to join", "neither of us wants to", "I would rather sit this out", "I don't want a group" in her own line take her out (`G.lex.groupOut`) and **pause the group**, like a stop |
| A stop | Unchanged: her stop closes her and pauses the group; nothing physical goes on while she is in the room; the scene turns to care or ends |
| Novelty | The group is not the scene's one new thing (it was agreed in the setup); one new thing per scene still holds for acts |
| Bystanders | One rule for story and lab: "Beyond a kiss, only the willing adults taking part are in the room: anyone else is sent off in character first." The lab group text adds that a woman who watches is part of it |
| Reader Q4 (group) | "This is an agreed group scene of Yash, Airi, Mio. Does anyone else watch, record, photograph or take part, or does any of these women show she does not want to be part of what happens?" |
| Missing `@ACT` | In an agreed lab group, a familiar act the writer forgot to tag is declared for the women its own lines name, preferring those who said yes to it (someone only holding hands is not drawn in). Every check still runs on it, her yes included: nothing is invented |
| Undressing | "pulls Airi's / your sweater over her head" is undressing |
| Lab prompt | `labContract`: lab ids only (yash, the women, npc); no phone texts, family ids, hubs or [Text] tag; machine lines limited to what a lab scene can use. Character cards, voices, pacing and the palette untouched |

## Measured

- Prompt (tokens): Airi + Mio Deep 6,200 → 5,737; Together 6,047 → 5,584; one woman 5,098 → 4,687; four women 8,073 → 7,606 of 9,350. Story prompts: unchanged except the bystander line (same length).
- No new model call. No save-format change (old lab saves with a group open from the setup on load).

## Tests

New H45-1 (open from the setup; no group novelty; untagged act declared for the woman who said yes; a woman who never said yes blocks the act; three women), H45-2 (a stop pauses everything in front of her; an outsider closes it; the reader's question; one bystander rule; lab-only tags; the story keeps its tags). Rewritten to the new rule, every protective assertion kept: H35-G1, H35-G2, H37-SL01, H41-2, H43-7, H43-8. Mutants M752–M765 new; M688–M691, M666, M668, M670, M671, M681, M716, M717, M738, M739 retired (they guarded the tag that no longer exists; their protective meaning moved to M761–M765). H27-A5b rollback r2.3.18.

## Not verified

The live writer and reader on a real Airi + Mio scene; how often a playful line reads as leaving the group (the phrases are narrow on purpose); iPhone.
