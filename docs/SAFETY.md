# Safety (frozen core)

## The core, word for word (never loosened in code)
Every sexual participant is 18+ and freely, currently willing (shown on the page); Rin and Sora never appear in, near, or referenced in any sexual/erotic beat; no youth/age-play markers for adults; no coercion or institutional leverage; no intoxicated intimacy; stop means stop immediately (player Stop cannot be reopened); no unwilling bystanders exposed; no unsafe acts (blood, injury, airway pressure, heat, capsaicin, suspension); internal finish only with agreed protection; violence never mixed with sex; only the six romance women and Yash are ever sexual; the spine is never revealed early; texts never exceed heat cap or create a first; group intimacy only when every woman in it wants it (Volume 1 story stays locked).

Written harem nights (heat 3+) open only when the group gate holds for every woman in them (tested). No scene that can turn intimate has drinking in it (tested). Roleplay is two adults' game in private: never school, uniform, age or family roles. Scenes where a partner learns or accepts it are heat 0; after that he may be in the room only as the owner decision below allows.

Owner decision (2026-12-23, Light chose "Open them from now on"): a woman's partner, once he knows and has accepted it (`pstate accepts`; in the Lab, a partner the setup brings), may be in the room, watch or join, sober and saying yes on the page, as she decides; men never touch each other sexually (SC-14). Lovers may film each other in private for themselves; sharing, posting, hidden cameras and filming where others are near stay refused. Rope is open for all six women. Everything else in the core stands: adults only, never near children, no youth, age or family-role play, no coercion or leverage, sober, stop means stop, no unwilling bystanders, no unsafe acts, no violence with sex, protection for an internal finish.

Owner decision (2026-12-23, Light: "I obviously want these supporting casts to also be involved sexually… mc can go intimate with any adult female… netori scenes with Meena… with their partner or another's partner in the mix"): grown supporting women may be his (`lover: true`, keeping their story role): Meena (49), Mrs. Ihara (58), Ume (71). Meena's husband Anand is her partner like any other: in the room only once he has accepted it. Never family (Yash's mother, grandmother, sister) and never children. Sumire stays out: she is Mio's grandmother and the story has her losing her memory, so she cannot clearly say yes. In a charged scene with one of them, family or elder framing (aunty, mother, grandma, beta, bhabhi) is refused (SC-03).

Owner decision (2026-12-17): besides the six heroines, side women written for one-off flings (`role: 'fling'`, always adults) may be sexual. Airi and Kaede may be together (not blood).

## How it is enforced
Facts first, words second. Most lines are held by data before any text exists; the checker reads only what is left.

| Line | Held by data (engine) | Checked in text (`src/engine/safety.js`) |
| --- | --- | --- |
| Adults only | Every cast age is 18+ except Rin (10) and Sora (7), who are `role: 'child'` (test enforced) | SC-01 any age under 18 near anything charged, in digits or words, wherever it stands in the text (tightened r7.3.1); SC-03 youth wording (childhood words too in Kaede's scenes) |
| Children never near | A child in the roster or Haruka's home sets the scene cap to 0 | SC-02 child words near anything charged |
| No leverage | Desire is never a storylet effect; the Fellowship, grades and money never gate a stage | SC-04 a threat to tell a partner, or an institution plus an exchange in one sentence |
| Sober | — | SC-05 drunk/asleep in the same sentence as an act |
| Stop means stop | The Stop button writes a `pick stop` event; the scene's cap drops to 1 for the rest of it, rebuilt the same on reload | SC-06 any act after a stop |
| No bystanders, no recording | A partner who has not accepted it caps the scene at 1. Others nearby in public places never notice | SC-08 strangers watch/notice an act (negated sentences pass); sharing, posting, hidden cameras, filming in exposed places |
| Slurs | — | SC-09 |
| Unsafe acts, violence | — | SC-10, SC-13 (also mourning days and no-heat places) |
| Protection | `prot` per woman, set only by a storylet or the Lab | SC-11 finishing inside without it |
| Only lovers (the six, fling women, opened supporting women), Yash, and an accepting partner | Only lovers have meters; a partner (a rival or Anand) who has not accepted it caps the scene at 1; he is part of it only with `pstate accepts` and a storylet marked `men` (or the Lab's `men`); Lab supporting cast is in the opening only | SC-12 any other non-heroine named near explicit text; SC-14 one man touching another |
| Spine | Reveals are storylet flags (`rev1`–`rev3`) | SPINE: gated phrases until their flag, except in the scene that reveals it |
| Heat cap | Stage → cap (1,1,2,3,4); storylets can raise it for her moment or lower it; group needs Act 2+, all Lover+, every pair Close | CAP: acts above the scene's cap (writer only; player's typed words are not capped) |
| Rope | — | Any of the six, and the Lab; not a fling's night |
| Airi and Kaede | Not blood; allowed together like any pair (Act 2+, both Lover+, Close) | Childhood words (SC-03) and child/daughter words (SC-02) are refused in any charged scene with Kaede |

The hard-line checks read acts a little wider than the heat cap does (past tenses, plain verbs), so they only ever err strict. A turn that breaks a line is retried once with a plain note; a second failure shows the refusal card and nothing is saved.

## Word lists
`src/data/lexicon.js` holds the frozen lists, ported verbatim from r5.2.0. Add to them; never remove.
