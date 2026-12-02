/* HEAT INDEX — GAME data (story layer). Engine never names characters or places.
   Compiled from canon v1.1 (00–07, 10–22, 30–33). 33-SPINE text never appears here: only gated terms, clue routes, clock. */
const GAME = (() => {
const G = { id: 'heat-index' };

/* ---------- calendar (CA-01..05, EN-02) ---------- */
G.cal = {
  turnMin: 10,
  planStay: 150, /* r3.1.1 (lean audit B14, owner 2026-12-02): minutes a timed plan holds her (an accepted invite, a meet-up agreed by text); planSpan reads it */
  start: [2026, 3, 1],           // Day 1 = Wed 1 Apr 2026 (UTC month index)
  slots: { M: [360, 720], A: [720, 1020], E: [1020, 1260], N: [1260, 1800] },
  slotOrder: ['M', 'A', 'E', 'N'],
  maxPlayedSlots: 4,
  classFrom: 6,                  // weekday class blocks from Mon 6 Apr
  holidays: { 29: 'Showa Day', 34: 'Greenery Day', 35: "Children's Day", 36: 'Substitute holiday (end of Golden Week)', 111: 'Marine Day' },
  arcs: [{ id: 'A', name: 'Fine Print', from: 1, to: 30, tier: 2, pace: 'day' }, { id: 'B', name: 'Closing Time', from: 31, to: 85, tier: 3, pace: 'week' }],
  playableTo: 85,               // r3.0.0: Volume 1 runs to Wed 24 Jun (the fire, the morning after, the epilogue)
  weatherFixed: { 74: 'storm', 84: 'clear', 85: 'cloud' }, /* r3.0.0: story weather is a calendar fact (the storm of B-11; a clear night for the fire) */
  home: 'PL-RES-304',             // where Yash wakes (r2.0.1)
  sleepOver: ['PL-TAM-FLAT', 'PL-AIRI-1K', 'PL-SAKI-STUDIO', 'PL-NAK', 'PL-NAK-ATTIC', 'PL-NAK-ANNEX', 'PL-MARU', 'PL-HOTEL'],
  rainFrom: 75,
  rainTo: 110,                   // r3.0.1: the rainy season ends ~Sun 19 Jul
  roamTo: 122,                   // r3.0.1: free roam after the Volume 1 epilogue runs to Fri 31 Jul (owner 2026-12-02)
  summerBreak: { from: 116, who: ['yash', 'airi', 'saki', 'akari', 'hiro', 'natsu', 'miyu', 'minh'] }, // r3.0.1: from Sat 25 Jul no classes for these (their weekdays run like holidays); Yash's class blocks and the study week stop too                  // rainy season from ~Sun 14 Jun (file 21, LAW over 32 B-10)
  weather: { 4: 'April: sakura fading, cool mornings, 10–20 °C, passing showers', 5: 'May: warm and bright; Golden Week crowds, then a green, ordinary month', 6: 'June: humid and grey; first showers early in the month, the rainy season proper from mid-June', 7: 'July: the rainy season lingers to mid-month, then hot, bright and humid; cicadas, evening thunder, festivals' },
  income: 25000, familyDow: 0 /* r2.9: the family's call day (Sunday), read by the calendar */
};
G.ceilings = { A: { T: 3, D: 4, tier: 2, bond: 3 }, B: { T: 4, D: 5, tier: 3, bond: 4 }, C: { T: 4, D: 5, tier: 3, bond: 4 }, D: { T: 5, D: 5, tier: 4, bond: 5 }, E: { T: 5, D: 5, tier: 4, bond: 5 }, F: { T: 5, D: 5, tier: 5, bond: 5 } };

/* ---------- families (02 §5.1 verbatim floors) ---------- */
G.fam = {
  kiss:  { name: 'kissing / touch over clothes', floor: { D: 2, T: 1 }, xmax: 2, door: 'build', reg: 1 },
  A:     { name: 'core, foreplay, undressing, touch under clothes', floor: { D: 2, T: 1 }, xmax: 3, door: 'build', reg: 1 },
  B:     { name: 'oral', floor: { T: 2, D: 3 }, xmax: 2, door: 'build', reg: 2 },
  C:     { name: 'hands, fingering, handjobs, non-penetrative', floor: { T: 2, D: 3 }, xmax: 2, door: 'build', reg: 2 },
  Ctoy:  { name: 'toys', floor: { T: 3, D: 3 }, xmax: 5, door: 'talk', reg: 2 },
  D:     { name: 'vaginal sex', floor: { T: 3, D: 3 }, xmax: 2, door: 'build', prot: true, reg: 2 },
  E:     { name: 'anal', floor: { T: 4, D: 3 }, xmax: 2, door: 'signal', neverFirstMenu: true, reg: 3 },
  F:     { name: 'rough / power', floor: { T: 3 }, xmax: 5, door: 'signal', tierPlus: 1, reg: 3 },
  G1:    { name: 'cum on skin, sweat, spit', floor: { T: 3, D: 3 }, xmax: 5, door: 'build', reg: 2 },
  G2:    { name: 'deeper mess', floor: { T: 4 }, tierMin: 3, xmax: 5, door: 'signal', reg: 4 },
  H:     { name: 'worship, fetish (her desire notes)', floor: { D: 3 }, xmax: 5, door: 'signal', reg: 2 },
  I1:    { name: 'light ties (scarf), blindfold', floor: { T: 3 }, xmax: 5, door: 'talk', reg: 2 },
  I2:    { name: 'bondage, denial, control', floor: { T: 4 }, xmax: 5, door: 'talk', stopWord: true, reg: 3 },
  frame: { name: 'a chosen frame (title play, her frame)', floor: { T: 3, D: 3 }, xmax: 5, door: 'talk', reg: 2 },
  J:     { name: 'group', group: true, floor: { T: 3, D: 3 }, xmax: 2, door: 'signal', reg: 3 }
};
G.cards = ['Comic', 'Tender', 'Hungry', 'Dare', 'Quiet-risk', 'Reunion', 'Exploratory', 'Rough', 'Lazy', 'Ritual', 'Competition', 'Aftercare'];
G.cardSoft = ['Lazy', 'Tender', 'Comic', 'Aftercare'];
/* r2.2.9 "Close": intimate cutaways IC1–IC18 (the beats of the asset keys). Every one shows her in her After Dark set, so each needs the
   After Dark gates (engine o5Gate). cls = which turn may show it: kiss (a kiss inside an intimate scene), open (undressing, first touch),
   heat (an act of register 2 or more), peak (the turn she peaks), after (once she has peaked this scene). moods = her writer moods that suit
   it best; bed = only where there is a bed (G.icBed); undress = only on a turn that shows undressing (family A). */
G.icBeats = { 1: { b: 'dare', cls: 'open', moods: ['tease', 'want'] }, 2: { b: 'anticipation', cls: 'open', moods: ['want', 'shy', 'flustered'] }, 3: { b: 'pleasure', cls: 'heat', moods: ['tender', 'want'] },
  4: { b: 'kiss', cls: 'kiss', moods: ['want', 'tender'] }, 5: { b: 'pleading', cls: 'heat', moods: ['flustered', 'want'] }, 6: { b: 'peak', cls: 'peak' }, 7: { b: 'laugh-after', cls: 'after', moods: ['laugh', 'happy'] },
  8: { b: 'pout', cls: 'kiss', moods: ['tease', 'happy'] }, 9: { b: 'trail', cls: 'open', moods: ['tease', 'want'] }, 10: { b: 'strap', cls: 'open', moods: ['tease', 'shy'] }, 11: { b: 'sheets', cls: 'heat', bed: true, moods: ['happy', 'want'] },
  12: { b: 'thumb', cls: 'kiss', moods: ['tease', 'want'] }, 13: { b: 'breathless', cls: 'heat', moods: ['flustered', 'want'] }, 14: { b: 'whisper', cls: 'kiss', moods: ['tease', 'want'] }, 15: { b: 'pillow', cls: 'heat', bed: true, moods: ['flustered', 'shy'] },
  16: { b: 'wrecked', cls: 'after', moods: ['afterglow', 'happy', 'tease'] }, 17: { b: 'reveal', cls: 'open', undress: true, moods: ['tease', 'want'] }, 18: { b: 'arch', cls: 'peak' } };
G.icBed = ['PL-RES-304', 'PL-TAM-FLAT', 'PL-AIRI-1K', 'PL-SAKI-STUDIO', 'PL-NAK', 'PL-NAK-ANNEX', 'PL-MARU', 'PL-HOTEL'];
G.voiceWords = /\b(moan\w*|gasp\w*|whimper\w*|pant(s|ed|ing)?|cr(y|ies|ied) out|groan\w*|breath\w*|sigh\w*|laugh\w*|giggl\w*|kiss\w*|mewl\w*|hum(s|med|ming)? against)/i; /* r2.3.14: a narration page sounds only when it names a sound */
G.voiceOral = /\b(she|her)\b[^.!?]{0,60}\b(mouth|lips|tongue)\b[^.!?]{0,40}\b(cock|shaft|length|him|you)\b|\b(she|her)\b[^.!?]{0,30}\b(sucks?|sucking|licks?|licking)\b[^.!?]{0,20}\b(your|his) (cock|shaft|length)|\bblow ?job/i; /* her mouth on him: the wet sounds, not her moans */
G.icPeak = /\b(climax\w*|orgasm\w*|(comes?|came|coming) (apart|undone|hard)|(falls?|fell|falling) apart|over the edge|shatter(s|ed|ing)?|unravel(s|led|ed|ing)?|(her|his|their) release|peak(s|ed|ing)?|(she|he) (comes|came)(?=\s*(hard|again|apart|undone|on (your|his|her)|around|with|[,.!\u2026]))|(her|his) (whole )?body (locks|locked|seizes|seized|goes rigid|went rigid)|(clench\w*|puls\w*|spasm\w*|flutter\w*) (and \w+ )?(around|on) (your|his) (fingers|cock|tongue|mouth)|iku(iku)*)\b/; /* r2.6.5: also the writer's own words */
G.cardHard = ['Rough', 'Hungry', 'Dare'];

/* Palette lines per family (04, condensed; prompt only when the family is visible) */
G.palette = {
  kiss: 'Kissing soft to deep, neck, ears, collarbone; touch and grinding over clothes; hands at waist, hair, back.',
  A: 'Undressing or being undressed, hands under clothes, breasts and nipples, grinding, clothes half on, teasing and delay, watching each other, mutual touching, orgasm through clothes.',
  B: 'Oral on her (licking, sucking, clit focus, fingers with mouth, kept going through her peak) and on him (head, shaft, balls, slow or eager); 69 if both want it.',
  C: 'Fingering slow or hooked, handjobs, thigh and frottage play, fingers in a mouth, edging by hand.',
  Ctoy: 'Toys: vibrator, wand, a toy during oral or sex.',
  D: 'Penetrative sex after the protection moment: positions chosen by who leads (her on top, him on top, from behind, standing, side by side), pace slow to hard, switching, second rounds.',
  E: 'Anal: lube, slow build, fingers first, her pace.',
  F: 'Pinning, hair-pulling, spanking, orders and praise, degradation she loves (slut, whore, his, with her name; taunts; her husband if she has one), given back; a hand may rest at a throat, never pressing.',
  G1: 'Cum on skin, swallowing, sweat, spit, the mess as part of the scene.',
  H: 'Worship tied to her own desire notes (her breasts, legs, hands, stockings, voice).',
  I1: 'A scarf at the wrists, a blindfold; easy to undo.',
  frame: 'Her chosen frame with entry and exit words that belong to her; either can leave at once.'
};

/* ---------- places (20 §2, §4; +PL-TRAIN, PL-ISO, PL-GATE, PL-FOUND per CANON-INDEX Q6) ---------- */
const P = (name, area, o = {}) => Object.assign({ name, area, privacy: null, noIntimate: false, key: null, hours: null, closedDow: null, guestCurfew: false, texture: '' }, o);
G.bgAs = { 'PL-ASAKUSA': 'PL-KAPPABASHI', 'PL-HOSP': 'PL-ISO' }; /* r3.0.0: until their own pictures are made (prompts in PLACES-PROMPTS): Asakusa borrows its neighbour street, the hospital an institutional interior */
G.places = {
  'PL-TRAIN': P('Keisei Skyliner to Ueno', 'transit'),
  'PL-RES-304': P('Room 304, the Residence', 'hongo', { short: 'My room (304)', privacy: 'P2', guestCurfew: true, texture: 'pipes, thin walls to 305, a window onto the fire stairs' }),
  'PL-RES-305': P("Raghav's room, 305", 'hongo', { short: "Raghav's room (305)", host: 'raghav', guestCurfew: true }),
  'PL-RES-LOBBY': P('Residence lobby', 'hongo', { short: 'Lobby', texture: "Genda's desk, mailboxes, laminated notices" }),
  'PL-RES-KITCH': P('Residence kitchenette (2F)', 'hongo', { short: 'Kitchenette (2F)', texture: 'one free burner, the building’s smells' }),
  'PL-RES-LAUNDRY': P('Residence basement laundry', 'hongo', { short: 'Basement laundry', privacy: 'P2', texture: 'machines that run all night' }),
  'PL-RES-FIRE': P('Residence fire stairs', 'hongo', { short: 'Fire stairs', outdoor: true, privacy: 'P3', texture: 'cold metal, loud underfoot, visible from the lane' }),
  'PL-GATE': P('Akamon gate and campus lanes', 'hongo', { short: 'Akamon gate', outdoor: true }),
  'PL-ISO': P('International Student Office', 'hongo', { short: 'Student Office', hours: [540, 1020], weekdaysOnly: true }), /* r2.9.1: office hours as data (Tanabe's routine and the review note read them) */
  'PL-ECON1': P('Economics Building 1', 'hongo', { short: 'Econ 1', privacy: 'P3', texture: 'seminar rooms below; Fujisawa-sensei’s office behind the red door on 4F, not private' }),
  'PL-ADMIN': P('Administration Tower', 'hongo', { short: 'Admin Tower', appointment: true, texture: 'Ono’s antechamber, the 9th floor' }),
  'PL-LIB': P('Library stacks', 'hongo', { short: 'Library', hours: [480, 1320], /* r2.10.1 (owner): 08:00–22:00 */ privacy: 'P3', texture: 'whisper rules, staff rounds' }),
  'PL-TRACK': P('Track & Field ground', 'hongo', { short: 'Track', outdoor: true, privacy: 'P3', texture: 'red grit, the clubhouse storeroom' }),
  'PL-HILL': P('Hill route past Yanaka cemetery', 'yanaka', { outdoor: true, privacy: 'P3' }),
  'PL-COOP': P('Campus coop and cafeteria', 'hongo', { short: 'Coop cafeteria' }),
  'PL-EATERY': P('Set-meal shop near the back gate', 'hongo', { hours: [660, 1260], noIntimate: true, texture: 'a counter of stools, a grill, a noren curtain at the door' }),
  'PL-FOUND': P("Faculty Housing Foundation office", 'hongo'),
  'PL-TAM-CAFE': P('Tamayura (café)', 'asagaya', { closedOn: [85, 86], short: 'Café', hours: [480, 1020], closedDow: 2, texture: 'the BANNED chalkboard, mismatched stools, afternoon light' }),
  'PL-TAM-BAR': P('Tamayura (bar)', 'asagaya', { closedOn: [85, 86], short: 'Bar', hours: [1140, 1440], hoursLate: 1500, closedDow: 2, texture: 'honey-coloured bar light, eight seats' }),
  'PL-TAM-KITCHEN': P('Tamayura kitchen', 'asagaya', { closedOn: [85, 86], short: 'Kitchen', staff: 'mio', privacy: 'P2', texture: 'walk-in cooler, Mio’s domain' }),
  'PL-TAM-BACK': P('Tamayura back room (the Closing Table)', 'asagaya', { closedOn: [85, 86], short: 'Back room', staff: 'mio', privacy: 'P2', texture: 'felt table, a bench, Grandma’s cardigan on a hook' }),
  'PL-TAM-FLAT': P("Mio's flat above Tamayura", 'asagaya', { short: "Mio's flat", host: 'mio', privacy: 'P1', texture: 'thin ceiling to the shop' }),
  'PL-TAM-ROOF': P('Tamayura roof', 'asagaya', { short: 'Roof', outdoor: true, privacy: 'P3', key: 'sumire' }),
  'PL-PEARL': P('Asagaya Pearl Center arcade', 'asagaya', { texture: 'shutters, tofu steam, sewing-machine rattle, fry-oil dusk' }),
  'PL-AIRI-1K': P("Airi's 1K (Kasuga side)", 'hongo', { short: "Airi's flat", host: 'airi', privacy: 'P2', texture: 'cherry candles, books stacked on every surface, an old futon, laundry drying by the window; the lift often out' }),
  'PL-SAKI-STUDIO': P("Saki's studio", 'hongo', { short: "Saki's studio", host: 'saki', privacy: 'P1', texture: 'tape, foam rollers, spikes' }),
  'PL-AKARI-HOME': P("Akari's apartment", 'koishikawa', { short: "Akari's apartment", host: 'akari', privacy: 'P2' }), // r2.8.1 (owner, QA D-1): her home can hold intimacy, like the other women's homes (was noIntimate, canon CH-08 overridden)
  'PL-HARUKA-HOME': P("Haruka's home, Seijo", 'seijo', { short: "Haruka's home", host: 'haruka', noIntimate: true, household: 'haruka' }),
  'PL-NAK': P('Nakamura Ryokan, Yanaka', 'yanaka', { short: 'Front hall', privacy: 'P1', texture: 'wet stone, hinoki' }),
  'PL-NAK-ATTIC': P('Ryokan attic studio', 'yanaka', { short: 'Attic studio', privacy: 'P1', key: 'kaede', texture: 'charcoal dust, paper' }),
  'PL-NAK-ANNEX': P('Ryokan garden annex', 'yanaka', { short: 'Garden annex', privacy: 'P1', key: 'kaede' }),
  'PL-NISHI': P('Nishi-Kasai (Delhi Darbar)', 'nishikasai', { outdoor: true, texture: 'cardamom and cumin from every door' }),
  'PL-YANAKA': P('Yanaka Ginza and Nezu', 'yanaka', { outdoor: true, texture: 'cats on walls, azaleas, a slope with a view' }),
  'PL-JIMBOCHO': P('Jimbocho book street', 'jimbocho', { short: 'Book street', outdoor: true }),
  'PL-KAPPABASHI': P('Kappabashi kitchen street', 'asakusa', { outdoor: true }),
  'PL-KORAKUEN': P('Koishikawa Korakuen', 'koishikawa', { outdoor: true, privacy: 'P3' }),
  'PL-SENTO': P('Neighbourhood bathhouse', 'hongo', { privacy: 'P2' }),
  'PL-KONBINI': P('24-hour konbini', 'hongo', { privacy: 'P3', noIntimate: true }),
  'PL-STREET': P('A Tokyo street', 'any', { outdoor: true, noIntimate: true, texture: 'vending machines, bicycles, power lines, a crossing chime' }),
  'PL-STATION': P('A station concourse', 'any', { noIntimate: true, texture: 'ticket gates beeping, announcements, a river of commuters' }),
  'PL-METRO': P('A city train', 'any', { noIntimate: true, texture: 'hanging straps, a quiet carriage, the next-stop chime' }),
  'PL-PARK': P('A city park', 'any', { outdoor: true, noIntimate: true, texture: 'benches, a pond, crows, joggers on the path' }),
  'PL-IZAKAYA': P('A neighbourhood izakaya', 'any', { noIntimate: true, hours: [1020, 1470], texture: 'paper lanterns, grilled skewers, loud tables, a counter' }),
  'PL-SHRINE': P('A neighbourhood shrine', 'any', { outdoor: true, noIntimate: true, texture: 'a torii, gravel, a rope bell, fortune papers tied to a frame' }),
  'PL-TORA': P("Tora-san's tofu shop", 'asagaya', { hours: [420, 1080], closedFrom: 85, texture: 'steam, a radio playing baseball, wet concrete' }),
  'PL-FEST': P('May Festival grounds (campus)', 'hongo', { short: 'May Festival', onDays: [46, 47], outdoor: true, texture: 'stalls, club banners, a stage, too many flyers' }),
  'PL-KAMAKURA': P('Kamakura (day trip)', 'kamakura', { outdoor: true, texture: 'the Great Buddha, a beach, Komachi-dori crowds, a bamboo garden' }),
  'PL-MARU': P('A Marunouchi hotel', 'marunouchi', { privacy: 'P1', privateRoom: 'private guest room', hotel: true, fee: 24000, texture: 'a lobby that remembers faces, receipts with names' }),
  'PL-KARAOKE': P('Karaoke booth', 'hongo', { privacy: 'P2', hours: [660, 1740], texture: 'staff cameras, a time slot, surprisingly thin doors' }),
  'PL-HOTEL': P('A themed hotel', 'hongo', { short: 'Themed hotel', privacy: 'P1', privateRoom: 'private guest room', hotel: true, fee: 6000, texture: 'a price board by the hour, a clerk behind frosted glass' }),
  'PL-ASAKUSA': P('Asakusa (Senso-ji)', 'asakusa', { short: 'Asakusa', outdoor: true, texture: 'incense smoke, the big red lantern, rickshaw men, the river beyond' }), /* r3.0.0 */
  'PL-HOSP': P('General hospital (Asagaya)', 'asagaya', { short: 'Hospital', noIntimate: true, hours: [780, 1200], /* r3.0.1: visiting hours 13:00–20:00; the pin appears after the fire */ texture: 'vinyl benches, a humming vending machine, hydrangeas in a lobby vase, night-shift shoes' }), /* r3.0.0: story only (B-17), no pin */
  'PL-LEGAL': P('Legal Affairs Bureau (Kudan)', 'jimbocho', { short: 'Legal Affairs Bureau', hours: [510, 1035], weekdaysOnly: true, texture: 'numbered tickets, a fee window, forms in triplicate' })
};

