# PLACES · BACKGROUND PROMPTS (ChatGPT)

**Received 2026-11-14: all 47 images, in the game from r2.0.7.** **Batch 2 received 2026-11-15, in the game from r2.0.13** (the station came as `bg-TICKET-MACHINES`, used as the station). Later batch: `-summer`, `-autumn`, `-winter` versions of the outdoor places (see ASSET-GUIDE).

Backgrounds for the stage and VN mode. One image per place; the game itself darkens and warms it for evening and night and adds its own rain. A few places that are mostly seen at night get a second, night image.

## Style decision
**Photorealistic, to match the character photos**, but as a *background plate*: a little soft-focused, calmer colours than her, no people. If the room is sharper and more colourful than she is, she looks pasted on; if it is drawn or painted, she looks like a sticker. Soft, real, slightly muted is what makes a photo cut-out sit inside it.

## How to generate
- **Size:** square (1024 × 1024). The game crops it to fit the phone.
- **One place per chat message.** Paste the STYLE block, then the place's line.
- **Check before keeping:** no people, no readable words or logos, the middle of the floor is empty, the camera is at eye level (not looking down from the ceiling).
- If ChatGPT adds people or signs, reply: `fix: remove every person and blur all text and signs.`
- **Name the files** exactly as listed (`bg-RES-304.png`, `bg-RES-304-night.png`) and send them as a zip, the same way as the Airi pack. Missing ones just keep today's drawn art.

## STYLE (paste first, every time)
```
Photorealistic background plate for a visual novel. Full-frame camera, 35 mm lens, at standing eye level (about 1.5 m), square 1:1. Contemporary Tokyo, spring. No people, no animals, no readable text, no logos or brand names (any signs are blurred or abstract). Believable natural light; slightly soft focus with gentle depth of field; muted, cinematic colour, not oversaturated, no HDR look. Keep the centre and lower middle of the frame as open floor or ground with nothing large in the foreground, because a character will stand there. Eye line about 45% from the top.
```

## Priority 1: Airi's world and the daily loop (start here)
| File | Place | Prompt line (after STYLE) |
|---|---|---|
| bg-RES-304.png | Room 304, the Residence | A small, plain student dormitory room in an old Tokyo residence: single bed against the wall, narrow desk with a lamp and textbooks, exposed pipes along the ceiling, a window looking onto metal fire stairs, a steel door. Late afternoon light. Lived-in, a little cramped. |
| bg-RES-304-night.png | Room 304 at night | Same room at night: only the desk lamp on, warm pool of light, blue dark at the window, fire stairs faintly lit outside. |
| bg-RES-LOBBY.png | Residence lobby | The entrance lobby of an old university residence: a small reception desk with a sliding window, wall of metal mailboxes, cork board covered in laminated notices (unreadable), a lamp on the desk, shoe lockers, linoleum floor. Evening, one warm lamp and cool overhead light. |
| bg-GATE.png | Akamon gate and campus lanes | A red lacquered Edo-era gate at a Tokyo university campus, ginkgo trees, a stone path leading through it, old brick buildings beyond. Spring morning, soft overcast light. |
| bg-LIB.png | Library stacks | Tall rows of old library stacks in a university library, warm reading lamps, a long wooden table at the end of an aisle, dust in the light, polished floor. Quiet afternoon. |
| bg-COOP.png | Campus coop and cafeteria | A big university cafeteria: long tables and plastic chairs, a tray counter and food display case in the background (no words), large windows, lunchtime daylight. |
| bg-AIRI-1K.png | Airi's 1K (Kasuga side) | A tiny one-room Tokyo apartment of a literature student: notebooks and paperbacks stacked everywhere, cherry-scented candles on a low table, an old futon folded against the wall, fairy lights, a small kitchenette, soft pink and cream tones. Evening, candles and warm light. |
| bg-JIMBOCHO.png | Jimbocho book street | A Tokyo used-book street: shopfronts with wooden carts of old books outside, shelves visible through glass doors, a narrow pavement, paper lanterns, signs blurred. Early evening, shop lights coming on. |
| bg-YANAKA.png | Yanaka Ginza and Nezu | A narrow, old-fashioned Tokyo shopping lane at the top of a slope with steps, small wooden shopfronts, potted plants and azaleas, a cat-sized wall, low roofs, blurred signs. Golden late afternoon. |
| bg-NAK.png | Nakamura Ryokan, Yanaka | Inside a small traditional ryokan: polished wooden entrance hall, tatami room beyond open shoji screens, hinoki wood, a stone wash basin and garden glimpsed outside, tea steam from a pot. Soft daylight, wet stone after rain. |
| bg-TAM-CAFE.png | Tamayura (café) | A small, warm neighbourhood café in Asagaya: wooden counter with glass siphon coffee makers, mismatched stools, a chalkboard menu (scribbles only, unreadable), shelves of jars, plants, a cosy worn feel. Morning light through the window. |

## Priority 2: Tamayura, Mio's world, outings
| File | Place | Prompt line |
|---|---|---|
| bg-TAM-BAR.png | Tamayura (bar) | The same small café turned bar at night: honey-coloured light over an eight-seat wooden counter, bottles on shelves behind, glasses, dim corners. |
| bg-TAM-BACK.png | Tamayura back room | A small private back room behind a café: a felt-covered table, a wooden bench, an old cardigan on a wall hook, shelves of supplies, one hanging lamp. Night. |
| bg-TAM-FLAT.png | Mio's flat above Tamayura | A compact flat above a café: kitchen corner with good knives and pans, a sofa, a window over the street, cat toys on the floor, plants. Evening. |
| bg-TAM-KITCHEN.png | Tamayura kitchen | A small professional café kitchen: steel counters, a walk-in cooler door, hanging pans, an order rail. Bright work light. |
| bg-EATERY.png | Set-meal shop near the back gate | A tiny Japanese set-meal restaurant: a counter of stools facing a grill, a noren curtain at the door, steam, wooden walls. Lunchtime. |
| bg-KORAKUEN.png | Koishikawa Korakuen | A traditional Japanese stroll garden: a pond with a round stone bridge, pines, maples, stone lanterns, a gravel path in front. Spring afternoon. |
| bg-HILL.png | Hill route past Yanaka cemetery | A quiet path between old stone graves and cherry trees on a slope, a low stone wall, temple roofs in the distance. Overcast, calm. |
| bg-KAMAKURA.png | Kamakura (day trip) | A temple approach in Kamakura: stone steps, old cedar trees, a large bronze Buddha statue visible in the distance, a bamboo grove at one side. Bright day. |
| bg-KAMAKURA-beach.png | Kamakura beach | A wide sandy beach at Kamakura with gentle surf, the bay curving to green hills, a clear summer sky. (Used for the beach outfit in summer.) |
| bg-FEST.png | May Festival grounds | A university campus festival: rows of food stalls with tents and banners (no readable words), paper lanterns, a small stage in the distance. Afternoon. |
| bg-PEARL.png | Asagaya Pearl Center arcade | A covered shopping arcade at dusk: shutters half down, glowing shop lights, a tofu shop's steam, decorations hanging from the roof, blurred signs. |
| bg-RES-KITCH.png | Residence kitchenette (2F) | A shared dormitory kitchenette: two gas burners, a small sink, a fridge with notes stuck on it, a window, fluorescent light. Evening. |
| bg-RES-FIRE-night.png | Residence fire stairs | Outdoor metal fire stairs on an old building at night, cold railings, a lane lit by one street lamp below, neighbouring windows glowing. |
| bg-KONBINI-night.png | 24-hour konbini | Inside a Japanese convenience store at night: bright shelves of snacks and drinks, a fridge wall glowing, glass front with the dark street outside. No logos. |
| bg-SENTO.png | Neighbourhood bathhouse | The changing-room side of an old neighbourhood bathhouse: wooden lockers, woven baskets, a tiled mural of a mountain on the far wall, steam. (Changing room only, empty.) |

## Priority 3: the rest
| File | Place | Prompt line |
|---|---|---|
| bg-RES-305.png | Raghav's room | A dormitory room like the one next door but messier: posters (no text), a gaming chair, instant noodles on the desk, cricket bat in the corner. |
| bg-RES-LAUNDRY.png | Residence basement laundry | A basement laundry room: a row of coin washers and dryers, a folding table, bare pipes, one bench. Late night, fluorescent light. |
| bg-ISO.png | International Student Office | A university international office: a service counter, brochure racks (unreadable), a waiting bench, a world map on the wall. Daytime. |
| bg-ECON1.png | Economics Building 1 | A university seminar room: a long table with chairs, a whiteboard with faint marks, a red door at the far end, windows onto trees. Afternoon. |
| bg-ADMIN.png | Administration Tower | A formal waiting room on a high floor of an office tower: leather chairs, a low table, a reception desk, a wide window with the city beyond. |
| bg-FOUND.png | Faculty Housing Foundation office | A small, old-fashioned administrative office: filing cabinets, a counter, a rubber-stamp tray, a calendar (no text). |
| bg-TRACK.png | Track & Field ground | A university athletics track with red surface, white lanes, a small clubhouse and storeroom on one side, trees around. Early morning. |
| bg-TAM-ROOF.png | Tamayura roof | A small flat rooftop above a shop: potted herbs, a washing line, a folding chair, rooftops and power lines around. Dusk. |
| bg-SAKI-STUDIO.png | Saki's studio | A small dance and training studio: wall mirror, a barre, foam rollers and tape on the floor, a bench with protein bars and a water bottle. Daylight. |
| bg-AKARI-HOME.png | Akari's apartment | A tidy, elegant Tokyo apartment of a professional couple: neutral tones, bookshelves, a dining table with two chairs, a balcony door. Evening. |
| bg-HARUKA-HOME.png | Haruka's home, Seijo | A warm, comfortable family living room in a Tokyo suburb house: a sofa, a dining table, a few toys put away tidily in a basket, garden window. Daytime. No people. |
| bg-NAK-ATTIC.png | Ryokan attic studio | An artist's attic studio under a sloped wooden roof: easels, charcoal drawings pinned up, a paper-covered table, a skylight. Daylight, charcoal dust in the light. |
| bg-NAK-ANNEX.png | Ryokan garden annex | A small private garden annex of a ryokan: a tatami room open onto a moss garden, a low table, a paper lantern. Evening. |
| bg-NISHI.png | Nishi-Kasai Indian restaurant | A cosy Indian restaurant in Tokyo: warm lamps, brass serving bowls, patterned cushions, a framed picture (no text). Evening. |
| bg-KAPPABASHI.png | Kappabashi kitchen street | A Tokyo kitchenware street: shopfronts stacked with pots, knives and plastic food models, awnings, blurred signs. Daytime. |
| bg-TORA.png | Tora-san's tofu shop | A tiny old tofu shop: steaming metal vats, wet concrete floor, a small radio on a shelf, white tiles. Early morning. |
| bg-MARU.png | A Marunouchi hotel | An upscale Tokyo hotel room: a large bed with white linens, a window over the lit city skyline, a lounge chair, soft lamps. Night. |
| bg-KARAOKE.png | Karaoke booth | A small karaoke room: a sofa along the wall, a low table with drinks, a big screen glowing (no text), coloured lights. |
| bg-HOTEL.png | A themed hotel | A playful themed hotel room with soft coloured lighting, a large bed, a mirror, a little sofa. Night. |
| bg-LEGAL.png | Legal Affairs Bureau | A government office waiting area: rows of seats, a numbered ticket machine, a fee window, forms on a counter (unreadable). |
| bg-TRAIN.png | Keisei Skyliner to Ueno | Inside a modern airport express train: rows of seats, wide windows with the countryside passing, luggage rack. Daytime. |

## Batch 2 (requested 2026-11-15): everyday places, usable from anywhere
The story kept leaving a place with no picture to show where it went. These eight are the in-between places every day needs (stations, streets, trains, a park, an evening out, a shrine), and they'll be reused all year. Same STYLE block, same rules, same zip.

**Priority A (needed now)**
| File | Place | Prompt line (after STYLE) |
|---|---|---|
| bg-STATION.png | A station concourse | Inside a large Tokyo train station concourse: a row of automatic ticket gates, tiled floor, pillars, overhead signboards (blurred, unreadable), stairs leading down to platforms, bright ceiling lights. Morning. |
| bg-STREET.png | A Tokyo street | A quiet Tokyo neighbourhood street: a narrow road without pavements, a row of glowing vending machines, parked bicycles, power lines overhead, low apartment buildings and small shops with blurred signs. Late afternoon. |
| bg-METRO.png | A city train | Inside a Tokyo commuter train carriage: long bench seats along both sides, hanging hand straps, a route map above the doors (blurred), windows showing the city passing. Daytime, fluorescent light. |
| bg-KONBINI.png | 24-hour konbini (day) | The same Japanese convenience store in daytime: bright shelves of snacks and drinks, a fridge wall, glass front with a sunny street outside. No logos. |

**Priority B (soon)**
| File | Place | Prompt line |
|---|---|---|
| bg-STREET-night.png | A Tokyo street at night | Same street at night: vending machines and one street lamp glowing, windows lit, wet asphalt reflecting the light. |
| bg-PARK.png | A city park | A Tokyo city park: a gravel path with wooden benches, a calm pond, cherry trees and old pines, tall buildings far beyond the trees. Spring afternoon. |
| bg-IZAKAYA.png | A neighbourhood izakaya | A small izakaya: a wooden counter with stools, a charcoal grill behind it, paper lanterns, menu strips on the wall (unreadable), beer glasses, warm light. Evening. |
| bg-SHRINE.png | A neighbourhood shrine | A small Shinto shrine in a Tokyo neighbourhood: a stone torii, a gravel path, stone lanterns, a wooden shrine hall with a rope and bell, a frame of white paper fortunes, big old trees. Morning. |

## Notes
- Real landmarks (the red gate, Korakuen, the Kamakura Buddha) are fine as places; avoid any real shop's name or logo.
- If you want a place to look different from these lines, just change the line; nothing in the game depends on the wording.
- When the zip comes back, Claude: checks each image, crops for the phone, compresses to WebP, and shows the drawn art for anything missing.
