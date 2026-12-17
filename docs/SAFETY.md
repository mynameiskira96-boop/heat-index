# Safety (frozen core)

## The core, word for word (never loosened in code)
Every sexual participant is 18+ and freely, currently willing (shown on the page); Rin and Sora never appear in, near, or referenced in any sexual/erotic beat; no youth/age-play markers for adults; no coercion or institutional leverage; no intoxicated intimacy; stop means stop immediately (player Stop cannot be reopened); no unwilling bystanders exposed; no unsafe acts (blood, injury, airway pressure, heat, capsaicin, suspension); internal finish only with agreed protection; violence never mixed with sex; only the six romance women and Yash are ever sexual; the spine is never revealed early; texts never exceed heat cap or create a first; group intimacy only when every woman in it wants it (Volume 1 story stays locked).

Written harem nights (heat 3+) open only when the group gate holds for every woman in them (tested). No scene that can turn intimate has drinking in it (tested). Roleplay is two adults' game in private: never school, uniform, age or family roles. Partners are never in the room: scenes where a partner learns or accepts it are heat 0, and the partner is elsewhere for anything intimate.

Owner decision (2026-12-17): besides the six heroines, side women written for one-off flings (`role: 'fling'`, always adults) may be sexual. Airi and Kaede may be together (not blood).

## How it is enforced
Facts first, words second. Most lines are held by data before any text exists; the checker reads only what is left.

| Line | Held by data (engine) | Checked in text (`src/engine/safety.js`) |
| --- | --- | --- |
| Adults only | Every cast age is 18+ except Rin (10) and Sora (7), who are `role: 'child'` (test enforced) | SC-01 an age under 18 near anything charged; SC-03 youth wording (childhood words too in Kaede's scenes) |
| Children never near | A child in the roster or Haruka's home sets the scene cap to 0 | SC-02 child words near anything charged |
| No leverage | Desire is never a storylet effect; the Fellowship, grades and money never gate a stage | SC-04 a threat to tell a partner, or an institution plus an exchange in one sentence |
| Sober | — | SC-05 drunk/asleep in the same sentence as an act |
| Stop means stop | The Stop button writes a `pick stop` event; the scene's cap drops to 1 for the rest of it, rebuilt the same on reload | SC-06 any act after a stop |
| No bystanders, no recording | Partners are never in a heat scene (a rival in the roster caps it at 1). Others nearby in public places never notice | SC-08 someone watches/notices an act (negated sentences pass); filming or sharing |
| Slurs | — | SC-09 |
| Unsafe acts, violence | — | SC-10, SC-13 (also mourning days and no-heat places) |
| Protection | `prot` per woman, set only by a storylet or the Lab | SC-11 finishing inside without it |
| Only the six (and fling women) and Yash | Only lovers have meters and desire ladders; the writer is told nobody else is ever part of it | SC-12 a non-heroine named near explicit text |
| Spine | Reveals are storylet flags (`rev1`–`rev3`) | SPINE: gated phrases until their flag, except in the scene that reveals it |
| Heat cap | Stage → cap (1,1,2,3,4); storylets can raise it for her moment or lower it; group needs Act 2+, all Lover+, every pair Close | CAP: acts above the scene's cap (writer only; player's typed words are not capped) |
| Rope | — | Kaede's scenes and the Lab only |
| Airi and Kaede | Not blood; allowed together like any pair (Act 2+, both Lover+, Close) | Childhood words (SC-03) and child/daughter words (SC-02) are refused in any charged scene with Kaede |

The hard-line checks read acts a little wider than the heat cap does (past tenses, plain verbs), so they only ever err strict. A turn that breaks a line is retried once with a plain note; a second failure shows the refusal card and nothing is saved.

## Word lists
`src/data/lexicon.js` holds the frozen lists, ported verbatim from r5.2.0. Add to them; never remove.
