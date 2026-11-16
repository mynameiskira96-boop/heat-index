# CANON GUIDE: how to lay out a game's canon for building

Goal: anyone (or any model) can tell at a glance what is **law**, what is **fact**, and what is **taste**.

## Three classes (tag every rule)
- **[LAW]**: must never be broken. The game enforces it in code, and a test proves it. Safety rules, consent rules, age rules, order of scripted beats, unlock conditions, secrets that must not be spoken early.
- **[CANON]**: true facts about the world and characters: names, places, history, relationships, how powers/stats work. The prompt states them; the code enforces the ones that are cheap to check.
- **[GUIDE]**: creative direction: tone, pacing, voice, what a scene should feel like, example lines. Prompt only; the model may vary it.

If a rule could be either, ask: "If the model broke this once, would the game be wrong, or just a bit off?" Wrong → LAW or CANON. A bit off → GUIDE.

## Rules for writing rules
- One rule per line, starting with its tag and an ID: `[LAW S-03] Every character is an adult (stated age ≥ 18 and adult in manner).`
- LAW rules are concrete and checkable: a condition, not a mood. "Kaela arrives only after beat F3" (good) vs "Kaela arrives when it feels right" (that's a GUIDE).
- No contradictions between files. When two files disagree, the lower-numbered file wins, and the conflict goes into the index's Open Questions.
- Version every file (`v1.0`). Change the version when a LAW or CANON line changes.

## Standard file numbering (canon pack)
- `00-SAFETY-CORE.md`: all safety/consent LAW. Always attached to build chats.
- `01-WORLD.md`: setting, places, time, rules of the world.
- `02-CHARACTERS.md`: cast cards: age, look, voice, wants, routines, boundaries, colour.
- `03-SYSTEMS.md`: stats, levels, relationship tiers, economy, injuries.
- `04-STRUCTURE.md`: parts/arcs, scripted beats in order with their conditions, unlocks.
- `05-SECRETS.md`: hidden truths and when each may be revealed (knowledge gates).
- `06-INTIMACY.md`: intimacy beats, tiers and conditions; consent mechanics.
- `07-STYLE.md`: voice, tone, prose rules (mostly GUIDE).
- `08+`: arc-specific detail files as needed.

## CANON-INDEX.md (one page)
- Each file: number, title, version, one-line summary, how many LAW lines.
- All LAW lines listed by ID (one line each), so the Dev project has them without the full files.
- Open Questions: contradictions or gaps found, for the user to decide.
