# CROWD · PROMPTS (8 everyday strangers)

**Received 2026-11-15: all 8, in the game from r2.0.13.**

The story is full of people with no name: the woman on the train, the station attendant, the konbini clerk, a commuter, a classmate. Until now they had no picture, so those scenes were an empty room and a text box. These eight **reusable strangers** fix that for the whole year.

**How the game uses them.** The writer gives each stranger a short label ("Old woman with a cart", "Station attendant"). The game reads the label and picks the closest of the eight. So one picture plays hundreds of small parts, and the name plate makes each one feel specific.
- Never a child: a label like "boy", "girl in a school uniform" or "kid" gets **no picture**, ever.
- Never in a charged or private moment: strangers leave the stage once anything romantic starts.
- Two strangers who share a picture never stand side by side.
- Strangers are never sexual. Everyday clothes, friendly faces.

**Why only eight.** One per role the city actually needs: office (man, woman), student (man, woman), older (man, woman), uniformed staff, shop or café staff. Each is 2 poses (neutral, happy) + 1 face, which comes to 24 small files. Their outfits are mild-weather layers, so they work from spring to autumn. Winter coats can come later if the winter arc needs them.

| Tier | Who | Images |
|---|---|---|
| Crowd | the 8 below | FACE + S1 (neutral, happy) = 2 generations, 3 files after Claude splits them |

Naming: `CROWD-<NAME>-FACE`, `CROWD-<NAME>-S1`. Send them as a zip like the side cast. Claude converts them to the game files (`xoffm-f1`, `xoffm-o1-p1`, `xoffm-o1-p2`, …).

---

## Templates (same as the side cast)

**FACE**
```
CROWD-<NAME>-FACE. Photorealistic portrait photography. <Look>. Head and shoulders, wearing <outfit>, facing camera, calm neutral expression. Soft studio light, 85mm lens, plain flat mid-grey background, vertical 2:3. Only this person in frame, no text, no logos.
```

**S1** (attach CROWD-<NAME>-FACE)
```
CROWD-<NAME>-S1. One landscape 3:2 image: two equal panels side by side, thin white gutter between them, each panel vertical 2:3. Photorealistic catalog photography.
The same person as the attached image in both panels: identical face, hair, age and build.
Outfit in both panels: <outfit>.

Left (neutral): <neutral pose>.
Right (happy): <happy pose>.

Both panels: full body head to shoes with a little space above and below, same scale, same camera, plain flat mid-grey background, no props, no text, no logos or name tags. Clear, friendly expressions.
```

**Fix:** `fix: Keep this image exactly. In the <left / right> panel, change only <what's wrong>.`

---

## The eight

| Name (game id) | Plays | Look | Outfit |
|---|---|---|---|
| OFFM (xoffm) | salaryman, commuter, official, a man in a suit | ordinary Japanese man about 40, average build, short neat black hair, clean-shaven, tired but polite face | charcoal suit, white shirt, plain dark tie, black shoes |
| OFFW (xoffw) | commuter, office worker, receptionist, a woman on the train | ordinary Japanese woman about 32, shoulder-length dark hair, light makeup, composed face | navy blazer over a cream blouse, knee-length grey skirt, low black heels |
| STUM (xstum) | classmate, student, young man in a crowd | slim Japanese man about 20, black hair with a soft fringe, easy face | navy windbreaker over a white tee, beige chinos, white sneakers |
| STUW (xstuw) | classmate, student, young woman in a crowd | Japanese woman about 20, long straight dark hair, natural makeup, bright face | light-blue oversized shirt over a white tee, high-waisted jeans, canvas sneakers |
| OLDW (xoldw) | grandmother, neighbour, older shopkeeper, the old woman with a cart | small Japanese woman about 70, short grey permed hair, kind lined face | beige cardigan over a lavender blouse, dark slacks, flat shoes |
| OLDM (xoldm) | grandfather, neighbour, old man on a bench | thin Japanese man about 72, white hair, round glasses, gentle face | flat cap, brown knitted vest over a checked shirt, grey trousers, brown shoes |
| STAFF (xstaff) | station attendant, conductor, guard, uniformed staff | Japanese man about 35, short tidy hair, upright | dark navy railway-style uniform jacket and matching trousers, peaked cap, white gloves, black shoes (no badge text, no logo) |
| CLERK (xclerk) | konbini clerk, café server, shop assistant, receptionist at a counter | Japanese woman about 25, hair tied back in a low ponytail, friendly face | plain light-blue work shirt, dark green apron, black trousers, black shoes (no logo, no name tag) |

| Name | S1 left: neutral | S1 right: happy |
|---|---|---|
| OFFM | standing straight, hands at his sides, polite neutral face | small relieved smile, a slight polite bow of the head |
| OFFW | standing relaxed, hands folded in front, calm face | warm polite smile, head tilted a little |
| STUM | hands in his pockets, relaxed, mildly curious look | open friendly grin, one hand raised in a casual wave |
| STUW | arms relaxed at her sides, curious look | bright laugh, eyes crinkled, one hand near her mouth |
| OLDW | small and upright, hands clasped in front, gentle neutral face | warm crinkled smile, eyes almost closed |
| OLDM | standing a little stooped, hands behind his back, calm face | kind slow smile, nodding |
| STAFF | standing at attention, one gloved hand raised toward the side as if directing, neutral face | courteous smile, a small bow |
| CLERK | standing behind an invisible counter line, hands together, attentive face | bright service smile, slight bow |

---

## Notes
- Start with **OLDW, STAFF, CLERK, OFFW**: they cover most of Day 1 (train, station, konbini).
- If a face comes out too glamorous or too dramatic, ask for "an ordinary, everyday person"; strangers should never pull focus from the main cast.
- Missing ones are fine: a stranger without a picture still gets a name plate.
