/* HEAT INDEX — GAME data (story layer). Engine never names characters or places.
   Compiled from canon v1.1 (00–07, 10–22, 30–33). 33-SPINE text never appears here: only gated terms, clue routes, clock. */
const GAME = (() => {
const G = { id: 'heat-index' };

/* ---------- calendar (CA-01..05, EN-02) ---------- */
G.cal = {
  turnMin: 10,
  start: [2026, 3, 1],           // Day 1 = Wed 1 Apr 2026 (UTC month index)
  slots: { M: [360, 720], A: [720, 1020], E: [1020, 1260], N: [1260, 1800] },
  slotOrder: ['M', 'A', 'E', 'N'],
  maxPlayedSlots: 4,
  classFrom: 6,                  // weekday class blocks from Mon 6 Apr
  holidays: { 29: 'Showa Day', 34: 'Greenery Day', 35: "Children's Day", 36: 'Substitute holiday (end of Golden Week)' },
  arcs: [{ id: 'A', name: 'Fine Print', from: 1, to: 30, tier: 2, pace: 'day' }, { id: 'B', name: 'Closing Time', from: 31, to: 85, tier: 3, pace: 'week' }],
  playableTo: 61,
  home: 'PL-RES-304',             // where Yash wakes (r2.0.1)
  sleepOver: ['PL-TAM-FLAT', 'PL-AIRI-1K', 'PL-SAKI-STUDIO', 'PL-NAK', 'PL-NAK-ATTIC', 'PL-NAK-ANNEX', 'PL-MARU', 'PL-HOTEL'],
  rainFrom: 75,                  // rainy season from ~Sun 14 Jun (file 21, LAW over 32 B-10)
  weather: { 4: 'April: sakura fading, cool mornings, 10–20 °C, passing showers', 5: 'May: warm and bright; Golden Week crowds, then a green, ordinary month', 6: 'June: humid and grey; first showers early in the month, the rainy season proper from mid-June' },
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
  F: 'Pinning, hair-pulling, spanking, orders and praise or play-level degradation she asked for; a hand may rest at a throat, never pressing.',
  G1: 'Cum on skin, swallowing, sweat, spit, the mess as part of the scene.',
  H: 'Worship tied to her own desire notes (her breasts, legs, hands, stockings, voice).',
  I1: 'A scarf at the wrists, a blindfold; easy to undo.',
  frame: 'Her chosen frame with entry and exit words that belong to her; either can leave at once.'
};

/* ---------- places (20 §2, §4; +PL-TRAIN, PL-ISO, PL-GATE, PL-FOUND per CANON-INDEX Q6) ---------- */
const P = (name, area, o = {}) => Object.assign({ name, area, privacy: null, noIntimate: false, key: null, hours: null, closedDow: null, guestCurfew: false, texture: '' }, o);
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
  'PL-TAM-CAFE': P('Tamayura (café)', 'asagaya', { short: 'Café', hours: [480, 1020], closedDow: 2, texture: 'the BANNED chalkboard, mismatched stools, afternoon light' }),
  'PL-TAM-BAR': P('Tamayura (bar)', 'asagaya', { short: 'Bar', hours: [1140, 1440], hoursLate: 1500, closedDow: 2, texture: 'honey-coloured bar light, eight seats' }),
  'PL-TAM-KITCHEN': P('Tamayura kitchen', 'asagaya', { short: 'Kitchen', staff: 'mio', privacy: 'P2', texture: 'walk-in cooler, Mio’s domain' }),
  'PL-TAM-BACK': P('Tamayura back room (the Closing Table)', 'asagaya', { short: 'Back room', staff: 'mio', privacy: 'P2', texture: 'felt table, a bench, Grandma’s cardigan on a hook' }),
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
  'PL-MARU': P('A Marunouchi hotel', 'marunouchi', { privacy: 'P1', privateRoom: 'private guest room', texture: 'a lobby that remembers faces, receipts with names' }),
  'PL-KARAOKE': P('Karaoke booth', 'hongo', { privacy: 'P2', texture: 'staff cameras, a time slot, surprisingly thin doors' }),
  'PL-HOTEL': P('A themed hotel', 'hongo', { privacy: 'P1', privateRoom: 'private guest room', texture: 'a price board by the hour, a clerk behind frosted glass' }),
  'PL-LEGAL': P('Legal Affairs Bureau (Kudan)', 'jimbocho', { short: 'Legal Affairs Bureau', hours: [510, 1035], weekdaysOnly: true, texture: 'numbered tickets, a fee window, forms in triplicate' })
};
G.travel = { hongo: { asagaya: 30, yanaka: 15, nishikasai: 45, jimbocho: 15, koishikawa: 15, asakusa: 25, seijo: 50, kamakura: 70, marunouchi: 15 } };

/* ---------- characters (10–18). Cards are prompt text; numbers live in state ---------- */
const C = (o) => Object.assign({ role: 'npc', aliases: [], knownAs: null, start: null, entrance: null, grid: null, look: '', card: '', desire: '', redirects: [], appetite: [], firstCards: [], fear: null, cover: false, born: null }, o);
G.chars = {
  yash: C({ name: 'Yash Verma', age: 21, born: '11-14', role: 'player',
    look: '178 cm, lean sprinter-bowler build, warm medium-brown skin, short black waves, scar through the RIGHT eyebrow, crooked grin with a LEFT dimple, stubble by evening.',
    card: 'From Jaipur; MEXT scholar (¥117,000/month), 2nd-year transfer into Todai Economics; Room 304 at the Residence Hongo-Tachibana (¥92,000, thin walls). Family WhatsApp "Verma Parivaar". Not a seducer: women choose him because he listens, notices, cooks, solves problems and is bad at hiding feeling. Voice: warm, quick, self-interrupting, funnier when nervous; earnest imperfect Japanese; a word of Hinglish slips out under stress (not every scene); estimates and apologises; a good home cook (it comes up when there is a reason). He blurts, never composes. Private fear: everything good here is borrowed and will be called in. Weak point: the MEXT conduct clause.',
    desire: 'Attentive, patient, generous with oral, learns fast, cares more about her pleasure than looking good; grows into leading without dominating. Turn-ons: hearing exactly what she wants; being directed or pinned by an experienced woman; risk of discovery; laughter turning into moans. Register: attentive and plain at first, filthier as he relaxes, never asking permission; praises a specific detail happening now; narrates what he sees and feels in real time, never figures or sizes; one stronger Hindi curse at most once a scene (never in a frame). At the edge he goes quiet and earnest (thumbs pressing, her name said plainly, a stuttered warning, a low groan), tells mixed, never all, never in order. Body: about 20 cm, thick, slight upward curve, uncut, plenty of precum; stubble scrapes thighs by evening; two rounds normal. He never brags. Afterwards soft talk, a little teary-happy.' }),
  airi: C({ name: 'Airi Takahashi', age: 20, born: '06-07', role: 'romance', start: { T: 1, D: 1, R: 1, X: 0 }, entrance: 'A-04', softDay: 12,
    look: '160 cm, voluptuous soft hourglass; heart-shaped face, large warm brown eyes with gold flecks, beauty mark below the outer corner of her LEFT eye, faint freckles; jet-black mid-back hair, wispy bangs.',
    card: '2nd-year Letters (Japanese literature), occasional modeling. Raised by stepmother Kaede ("Mom", Nakamura Ryokan, Yanaka); father Takashi in Nagoya. Mio\'s best friend since seven. The rift: at Grandpa Shigeru\'s wake she left early; Mio said a cruel thing; ~18 months of polite texts; she hasn\'t set foot in Tamayura (known to a POV only when told). Writes fiction privately (one part of her life, like classes, modelling, Kaede and films; it comes up only when there is a reason). Earns: being chosen on purpose, specific praise, asking about her writing. Costs: being treated as the default, vague flattery, leaving in a hard moment. Tension: unresolved Mio, "default" language, plans made without her. Avoids Tamayura; changes the subject if it comes up.', facts: 'Letters student (Japanese literature), occasional model; writes fiction privately; raised by her stepmother Kaede at a Yanaka ryokan; Mio\'s best friend since childhood.', core: 'Who she is: warm, observant, romantic without being naive, braver than she looks; wants to be chosen on purpose, never by default. Her range: fast and tangled when happy, quiet and exact when it matters, teasing once comfortable, stubborn, sulky or bluntly funny on other days. Her writing comes up only when there is a reason. Likes specific praise and being asked what she thinks; dislikes vague flattery and "cute" as her whole identity.',
    fear: { text: 'being the default, the easy first choice', tell: 'goes more polite than the moment needs; over-prepares something for someone else', answer: 'he chooses her on purpose at a cost to himself, unannounced; she notices' },
    appetite: ['Tender', 'Comic', 'Quiet-risk', 'Exploratory', 'Lazy'], firstCards: ['Tender', 'Comic'],
    desire: 'Slow, romantic, sensory; often follows first, then asks for what she wants, and sometimes surprises everyone, herself included, by leading. Breasts very sensitive (worship and paizuri). Also a silk scarf at the wrists, gentle spanking, oil, almost-getting-caught, being gently pinned. Control breaks when sincerely praised. Register: soft and breathy, frank in a whisper, blushes at her own voice. Peak tells (mix, vary): pink flush, shaking thighs, a held silence before the sound, his name breaking out. Afterwards she wants closeness that lasts (each time its own way); wants it to have meant something (shown, not said). Never childlike or "innocent" framing.' }),
  mio: C({ name: 'Mio Suzuki', age: 22, born: '05-05', role: 'romance', start: { T: 0, D: 1, R: 1, X: 2 }, entrance: 'A-06', softDay: 24,
    look: '158 cm, extreme plush hourglass; round heart-shaped face, warm brown eyes (sharp when fighting), beauty mark just below the centre of her LOWER LIP; warm brown hair in a messy high knot at work; flushes easily; chipped short nails.',
    card: 'Runs Tamayura (Asagaya Pearl Center) with Grandma Sumire; not a student; lives above the shop. Grandpa Shigeru died twenty months ago. Ex Ren Kimura now works for the developer and keeps turning up smiling. The rift with Airi: she said the cruel thing at the wake, never apologised, has typed and deleted it. Her nickname for Yash, "Chai-boy", comes out now and then, mostly to tease. Earns: holding ground, real work at Tamayura, staying after she\'s sharp, kitchen competence. Costs: pity, rescuing, going quiet and leaving, unverifiable compliments. Tension: being second to Airi or Saki, Ren, being "the fun one", being handled. Only free Tuesdays and after closing.', facts: 'Runs Tamayura (café by day, bar by night) with her grandmother Sumire, lives above it; grew up in Sapporo above her parents\' ramen shop.', core: 'Who she is: competent, proud, loyal to the bone, quick to fight and quicker to laugh; hates being pitied or handled. Her range: blunt and funny when fine, bossy when nervous, very quiet when something really hurts, gentle with anyone struggling, the first to apologise when she knows she was wrong. She shows care by doing more than saying, and swears like a cook, though not in every line. Likes competence, a fair argument; dislikes pity, being handled, flowers.',
    fear: { text: 'being second-best, fun, temporary', tell: 'louder, faster, a score kept aloud, then a sudden practical task', answer: 'he stays when she is at her worst and not performing, and just does the dishes' },
    appetite: ['Dare', 'Comic', 'Hungry', 'Competition', 'Reunion'], firstCards: ['Comic', 'Dare'],
    desire: 'Fast, argumentative, laughing: bossy, then melts when he turns it. Counters and storerooms, biting and scratching, filthy talk both ways, light spanking, rough then tender. Control breaks when she is out-argued and held. Register: profane and funny, competitive when she feels like it; holds back "please" until out-argued, then it comes out wrecked, in her own words. Peak tells (mix): swearing collapsing into half-words and laughter, thighs clamp, teeth in his shoulder, short hard bursts. Afterwards she looks after him her way, practical rather than soft, never the same twice. Never pity-sex or "I\'ll let you win".' }),
  saki: C({ name: 'Saki Hayashi', age: 21, born: '10-22', role: 'romance', start: { T: 0, D: 1, R: 1, X: 1 }, entrance: 'A-15', softDay: 35,
    look: '167 cm, tall athletic hourglass, toned with extreme curves, very long powerful legs; defined jaw, narrow espresso-brown eyes, beauty mark on her LEFT collarbone, silver cartilage piercing in the left ear; very long chestnut waves; warm caramel tan.',
    card: '3rd-year Sports Science; sprinter, hurdler, long jumper under Coach Hamada; part-time fitness coaching. Faded knee scar from an injury that nearly ended her career: she tells nobody. Earns: taking a dare, honest limits, showing up at 6:30. Costs: coddling, losing on purpose, vanishing before a race. Tension: rivalry with Mio, being one of many, the knee noticed publicly. Hard to catch outside training.', facts: 'Todai sprinter and hurdler, coaches fitness part-time; a faded knee scar she never talks about.', core: 'Who she is: honest, competitive, restless, generous underneath; respects anyone who shows up. Her range: clipped and bossy when focused, loud and silly when happy, joking and awkward when feelings get close, very still when something scares her; a dare is something she reaches for sometimes, not a reflex. Likes honest limits and people who keep up; dislikes pity, coddling, being one of a set.',
    fear: { text: 'that ambition and softness can\'t coexist: strong or loved, not both', tell: 'a joke about timing, then a dare that makes no sense', answer: 'he sees the scar without pity and turns up at 6:30 the next day' },
    appetite: ['Dare', 'Competition', 'Hungry', 'Quiet-risk', 'Reunion'], firstCards: ['Dare', 'Comic'],
    desire: 'Athletic, competitive, sweaty; she starts it and wants to be overpowered. Light switch play, sweat and oil, hair-pulling, light spanking, rooftops, voice, marking, being called "mine". Control breaks when pinned and called mine. Register: husky, short commands, limits said plainly; a dare when she feels like one. Peak tells (mix): breath held, rigid and silent, thighs lock, then a cracked laugh or curse and full-body shaking. Afterwards massage, water, unexpectedly soft. The knee is never erotic or a weakness.' }),
  akari: C({ name: 'Akari Fujisawa', age: 32, born: '09-12', role: 'romance', start: { T: 1, D: 0, R: 1, X: 0 }, entrance: 'A-07', cover: true, softDay: 45,
    look: '168 cm, elegant voluptuous hourglass, long legs in heels; refined oval face, sharp almond near-black eyes, small beauty mark below the outer corner of her RIGHT eye; long black hair in a sleek low bun at work.',
    card: 'Assistant professor of Japanese Economics; Yash\'s Japanese Economic History seminar (Mon/Thu M); 4th-floor office with a red door; assistant Rika Tsuda usually near (not private). Married to Kazuya (36, loan officer): polite, comfortable, sexually dormant marriage. Thursday nights alone at Tamayura (~20:00–22:30) to be unrecognised; Mio privately calls her "Red Pen" and doesn\'t know she\'s a professor. She has read Yash\'s application. Earns: rigorous argument, discretion, seeking her mind. Costs: flippancy about her marriage or career, "forbidden/naughty", pity. Tension: exposure risk, being talked about. Never grades or position as leverage.', facts: 'Assistant professor of Japanese Economics at Todai; married to Kazuya, a kind man, in a polite and dormant marriage.', core: 'Who she is: brilliant, reserved, dry, lonelier than she admits; trusts slowly and then completely. Her range: precise and understated in public, unexpectedly funny in private, flustered when someone sees through her, warm and direct once she has decided; she has opinions about food, novels, music and people, not only her field. Likes rigorous argument, discretion, being sought for her mind; dislikes "forbidden" or "naughty" framing, being treated as fragile or a scandal. Grades and position are never part of anything between them.',
    fear: { text: 'being interesting only as a transgression', tell: 'uncaps the pen, writes nothing, caps it; speech gets more correct', answer: 'he argues with her in earnest where flirting would be easier, at a cost' },
    appetite: ['Ritual', 'Tender', 'Quiet-risk', 'Reunion', 'Exploratory'], firstCards: ['Tender', 'Ritual'],
    desire: 'Controlled, deliberate, verbal; she directs. A chosen professor/student frame (entry and exit words theirs, real grades never leverage), edging and denial both ways, elegant restraint, praise like grading. Control breaks at "please, professor". Register: low and precise, syntax failing under intensity; at most one academic line per scene. Peak tells (mix): narrates until syntax fails mid-clause, long silent flutter, eye contact to the last second. Afterwards softer, quiet talk, being held. Kazuya is never contempt or leverage.' }),
  haruka: C({ name: 'Haruka Voss', age: 36, born: '09-05', role: 'romance', start: { T: 0, D: 0, R: 1, X: 0 }, entrance: 'A-19', cover: true, softDay: 90,
    look: '170 cm in 4–5 inch heels, mature hyper-voluptuous hourglass; strikingly beautiful, pale grey-blue eyes, beauty mark below the outer corner of her RIGHT eye, tiny mole on her LEFT collarbone; lilac-purple hair in a full, wavy shoulder-length bob; deep berry lips; stockings.', /* r2.3.8: the owner's new look (Haruka art, Nov 2026) */
    card: 'Principal of the University of Tokyo. Born in London (English father, Japanese mother). Husband Hiroshi Mizuno (Meiwa Foods), home in Seijo; chief of staff Mr. Ono. "Mr. Verma" in public. Admin Tower needs a reason; Ono guards the schedule. Earns: plain honesty, competence beyond her title, being asked her opinion where nothing is in her gift. Costs: name-dropping, grovelling, exposure, treating her as a prize. Firewall: recuses from anything touching Yash once a relationship exists.', facts: 'Principal of the University of Tokyo, London-born; married to Hiroshi, a decent man, in a sexless marriage.', core: 'Who she is: commanding, sharp, generous, very funny about herself, tired of being managed; wants to be wanted when she has nothing to offer. Her range: velvet authority in public, mischievous and blunt in private, restless when bored, startlingly soft when someone is plainly honest with her; "Mr. Verma" in public only. Likes plain honesty; dislikes flattery, grovelling, being treated as a prize. Her position is never part of anything between them.',
    fear: { text: 'that competence is the only thing she has ever been loved for', tell: 'a perfectly level voice, then a sudden procedural question', answer: 'he wants her when she has nothing to offer, or includes her as a person in a decision' },
    appetite: ['Ritual', 'Reunion', 'Quiet-risk', 'Hungry', 'Lazy'], firstCards: ['Ritual', 'Tender'],
    desire: 'Slow, regal, unhurried; she commands; highest libido in the cast. A chosen Principal/title frame, stockings, light restraint she chooses, being taken after being in control all day. Control breaks when made to wait or when she loses her title. Register: velvet and imperious, British filth; never says please until it breaks her. Peak tells (mix): multiple, fast recovery, floods and says so, raw once the title is gone, or silent with the voice level while the body fails. Her children are never in or near any sexual beat; Hiroshi is never contempt.' }),
  kaede: C({ name: 'Kaede Takahashi', age: 46, role: 'romance', start: { T: 0, D: 0, R: 0, X: 0 }, entrance: 'A-18', softDay: 70,
    look: '~165 cm, soft heavy hyper-voluptuous hourglass, looks early thirties; composed warm oval face, long-tilted amber-brown eyes, small beauty mark on the nape; long deep brown-black hair in a low twist; muted indigo or plum komon.',
    card: 'Airi\'s stepmother (no blood relation) who raised her: "Mom". Eleven years divorced from Takashi. Owner-hostess of Nakamura Ryokan, Yanaka (her late mother\'s inn); former erotic illustrator, still draws in the attic. Earns: being asked and known by name, craft interest, respect for the inn\'s rhythms. Costs: going around her via Airi, ignoring Airi. Likes a repair done quietly. Visits need a reason; guests and staff are around.', facts: 'Owner-hostess of Nakamura Ryokan in Yanaka (looks early thirties); Airi\'s stepmother, no blood, who raised her; a former erotic illustrator who still draws.', core: 'Who she is: composed, perceptive, amused, deeply caring under the poise, used to running every room she is in. Her range: serene and formal with guests, dry and teasing with people she likes, blunt when tired, unguarded and plain when someone knows her by name and asks. Likes being asked as herself, craft, a repair done quietly; dislikes being deferred to as "the elder" or defined only as Airi\'s mother.',
    fear: { text: 'that loving Yash would betray the mothering of Airi; being only the elder', tell: '"Ara." Then a task. A cup set down very precisely', answer: 'he asks her, Kaede, by name, what she wants, and waits, at a cost' },
    appetite: ['Ritual', 'Tender', 'Lazy', 'Quiet-risk', 'Reunion'], firstCards: ['Tender', 'Ritual'],
    desire: 'Slow, ritualised, artful: kinbaku (she can rig and receive, rope safety absolute), oil massage, mature claiming ("say it"), deep tenderness after. Control breaks when known by name and asked. Register: low, slow, amused; quiet exact instruction. Her frame (two adults; no age or youth markers ever; Airi never named inside) opens only on her "Come here" and closes on "Yash". Afterwards a blanket; she sketches him asleep. Never a stand-in for anyone\'s mother.' }),
  rin: C({ name: 'Rin', age: 10, role: 'minor', household: 'haruka' }),
  sora: C({ name: 'Sora', age: 7, role: 'minor', household: 'haruka' }),
  raghav: C({ name: 'Raghav Mehra', age: 28, role: 'ally', card: 'Materials PhD, room 305, "Raghav bhai". Dry, proverbs, Hinglish; judges by who reads the fine print. Keeps his own counsel; shares slowly; won\'t lie. Doesn\'t know who is behind anything or where money goes.' }),
  hiro: C({ name: 'Hiro Matsuda', age: 21, role: 'ally', card: 'Yash\'s buddy student, mechanical engineering. Gamer, sweet, over-formal, stammers, bows at the wrong moment, says the true thing sideways.' }),
  genda: C({ name: 'Mr. Genda', age: 60, role: 'ally', card: 'Residence manager: officious, wounded; patrols ~21:00 and ~23:00; no guests after 21:00. Complies with orders he won\'t explain; protective of his family; lies badly.' }),
  ihara: C({ name: 'Mrs. Ihara', age: 58, role: 'ally', card: 'Residence housekeeper: brisk, kind; knows who comes and goes; kind and tells nobody.' }),
  tanabe: C({ name: 'Tanabe', age: 35, role: 'ally', card: 'International Student Office clerk, a man (his art: neat, thin silver glasses, navy tie): careful, paperwork-fond, wants to be asked not argued with.' }),
  minh: C({ name: 'Minh', age: 23, role: 'ally', card: 'Vietnamese resident at the Residence; politeness as armour.' }),
  sumire: C({ name: 'Grandma Sumire', age: 74, role: 'ally', card: 'Raised Mio above Tamayura; ruthless at mahjong; sees everything, says half; few words, each one lands; holds the roof key.' }),
  koji: C({ name: 'Koji Arai', age: 27, role: 'ally', card: 'Tamayura barista: cheerful chaos, breathless gossip, nicknames that change mid-sentence; leaks secrets by accident, never malice.' }),
  ume: C({ name: 'Ume-san', age: 71, role: 'ally', card: 'Alterations stall in the arcade; neighbourly warmth with steel under it; a holdout.' }),
  tora: C({ name: 'Tora-san', age: 68, role: 'ally', card: 'Tofu shop in the arcade; neighbourly, stubborn; a holdout.' }),
  kapoors: C({ name: 'Anand and Meena Kapoor', age: 52, role: 'ally', card: 'Delhi Darbar, Nishi-Kasai. Anand (52): booming, generous host. Meena (49): runs the books, sees through people, a quiet question afterwards.' }),
  rika: C({ name: 'Rika Tsuda', age: 29, card: 'Akari\'s doctoral assistant; sharp-eyed; a precise neutral question that is a net.' }),
  ono: C({ name: 'Mr. Ono', age: 50, card: 'Haruka\'s chief of staff: immaculate, discreet, one exact sentence; doors close without sound.' }),
  okabe: C({ name: 'Prof. Okabe', age: 66, card: 'Foundation director: avuncular, warm; signs every Residence form; never sinister on the page.' }),
  ren: C({ name: 'Ren Kimura', age: 25, card: 'Mio\'s ex; developer\'s acquisitions rep; handsome, smiling, first-name familiarity; believes he is the reasonable one.' }),
  natsu: C({ name: 'Natsu Ishii', age: 21, card: 'Saki\'s hyper teammate and wingwoman; shouts the thing Saki won\'t.' }),
  hamada: C({ name: 'Coach Hamada', age: 54, card: 'Gruff, exacting, few words.' }),
  miyu: C({ name: 'Miyu Sasaki', age: 20, card: 'Airi\'s cheerful literature-club friend who sees more than she says. The club meets Wednesdays from 15:00 (Airi\'s routine).' }), /* r2.8.4: day 2 the writer set it on a Thursday */
  priya: C({ name: 'Priya Nair', age: 25, role: 'ally', card: 'Raghav\'s labmate, PhD. Sarcastic, quick, homesick; hands over folders rather than compliments; softens when Delhi or home comes up. Wants proof, and a reason to stay. Never romantic, never sexual.' }),
  anand: C({ name: 'Anand Kapoor', age: 52, role: 'ally', of: 'kapoors', card: 'Delhi Darbar host, Nishi-Kasai. Booming and generous; you hear him before you see him. Wants Amit settled and the neighbourhood intact.' }),
  meena: C({ name: 'Meena Kapoor', age: 49, role: 'ally', of: 'kapoors', card: 'Runs the books at Delhi Darbar; sees through people; lends saris and dupattas without being asked. A quiet question afterwards, never during.' }),
  amit: C({ name: 'Amit Kapoor', age: 22, role: 'ally', of: 'kapoors', card: "The Kapoors' nephew, new in Tokyo. Eager, gelled hair, polo shirts; job hunting; his Japanese is better than his interviews." }),
  vermas: C({ name: 'the Vermas', card: 'WhatsApp family, all adults: Mummy Sunita (49, teacher; worries), Papa Rajesh (52, textile trader, loan-strained shop; all is well, beta), Dadi (79; voice notes), Diya (27, his elder sister, engineer in Bangalore; one-word deductions).' }),
  kanzaki: C({ name: 'Kanzaki', role: 'antagonist', knownAs: 'a courteous man in a tidy suit with unusually clean hands', card: 'Seen, never explained. Courteous, quiet, frightening through stillness.' }),
  fence: C({ name: 'the Fence Woman', role: 'antagonist', knownAs: 'a woman in a grey coat at the fence', card: 'Watches; never makes contact.' })
};
G.romance = ['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'];
/* r2.9 Calendar: who may propose a plan and on what terms (engine planCheck). tap: Make a plan (Bond 10+, she isn't busy, the side cast once known); scene: a meet-up agreed on the page (everyone here, the day said aloud); event: a story event's own plan. */
G.talkRules = { /* r2.9: who can't simply be walked up to on the map, and why (engine talkOK reads this). T: the trust she needs unless a plan brings you; why: what the map says */
  haruka: { why: 'Appointments go through Mr. Ono.' }, kaede: { T: 1, why: 'You would need a reason to call at the inn.' } };
/* cap: EN-07 (canon LAW) holds three open plans whoever makes them */
G.planPolicy = { tap: { cap: 3, bond: true, rapport: true, busy: true }, scene: { cap: 3, present: true, spoken: true }, event: { cap: 3 } };
/* r2.9 Presence (ARCHITECTURE-WORLD §2.1): where each routine line puts her, as data (the engine names nobody). [pattern on the routine words, place, from, to]: the first match wins; from/to (minutes) narrow it to part of the slot. */
G.kin = { // r2.0.2: Yash's family (canon 11 §1). Fixed facts; ages checked in code (CH-01). Texts from them go to the family chat.
  mummy: { name: 'Mummy', full: 'Mummy (Sunita)', age: 49, role: 'his mother, a teacher in Jaipur; tracks his meals', g: 'f', re: /\b(Mummy|Sunita|Maa|(?:your|my|his) (?:mother|mum|mom))\b/i },
  papa: { name: 'Papa', full: 'Papa (Rajesh)', age: 52, role: 'his father, a textile trader; the shop is strained by loans', g: 'm', re: /\b(Papa|Rajesh|(?:your|my|his) (?:father|dad))\b/i },
  dadi: { name: 'Dadi', full: 'Dadi', age: 79, role: 'his grandmother; asks about ghee', g: 'f', re: /\b(Dadi|(?:your|my|his) grand(?:mother|ma))\b/i },
  diya: { name: 'Diya', full: 'Diya', age: 27, role: 'his elder sister (six years older), an engineer in Bangalore; deadpan spy', g: 'f', re: /\b(Diya|Didi|(?:your|my|his) (?:elder |older |big )?sister)\b/i } };
G.dabba = 'Mummy\'s seven-compartment dented steel masala dabba: the spices, the pantry';
G.male = ['yash', 'raghav', 'hiro', 'tanabe', 'genda', 'koji', 'tora', 'okabe', 'ren', 'hamada', 'ono', 'kanzaki', 'minh', 'anand', 'amit'];
G.extras = {
  kazuya: { name: 'Kazuya Fujisawa', age: 36, g: 'm', role: "Akari's husband, a senior loan officer at a bank" },
  hiroshi: { name: 'Hiroshi Mizuno', age: 40, g: 'm', role: "Haruka's husband, Meiwa Foods executive" },
  takashi: { name: 'Takashi Takahashi', age: 50, g: 'm', role: "Airi's father in Nagoya, phone only" },
};
G.sidePoses = {
  raghav: ['neutral', 'happy', 'think', 'sad'], hiro: ['neutral', 'happy', 'shy', 'excited'], genda: ['neutral', 'happy', 'upset', 'hurt'], koji: ['neutral', 'happy', 'excited', 'shy'],
  priya: ['neutral', 'happy', 'tease', 'sad'], sumire: ['neutral', 'happy', 'tease', 'upset'], ren: ['neutral', 'happy', 'tease', 'hurt'],
  ihara: ['neutral', 'happy'], tanabe: ['neutral', 'think'], rika: ['neutral', 'think'], ono: ['neutral', 'think'], okabe: ['neutral', 'happy'], ume: ['neutral', 'happy'], tora: ['neutral', 'happy'],
  hamada: ['neutral', 'upset'], natsu: ['neutral', 'excited'], minh: ['neutral', 'hurt'], miyu: ['neutral', 'tease'], anand: ['neutral', 'happy'], meena: ['neutral', 'think'], amit: ['neutral', 'excited'] };
/* r2.10 "Places and spots" (owner: "do one by one each character where they are and what time/day, so the logic is set and clear"): ONE person-keyed day plan for every side character and prop.
   G.routine[id] = [[days, from, to, place|null, what], …]. days: null daily, 'wk' weekdays (not holidays), 'we' weekends and holidays, or weekday numbers (0 Sunday). from/to: minutes from midnight (past midnight as 1440+).
   The first line that fits wins, so put the narrow days ([0]) before the broad ones ('we'). place null = somewhere Yash can't walk in (the lab, asleep): shown in People, never on the map.
   A place's own hours still apply (a closed shop has nobody in it). The six women, the children and anyone with a full day live in G.life (r2.11); a person in G.life is not read from here. G.regulars below is a view of this table, never edited by hand. */
G.routine = {
  raghav: [
    [[0], 570, 660, 'PL-RES-KITCH', 'making Sunday parathas, one too many on purpose'], [[0], 660, 780, 'PL-RES-305', 'on a video call home, door ajar'], [[0], 780, 840, 'PL-RES-305', 'eating lunch over a paper'], [[0], 840, 1020, 'PL-YANAKA', 'buying coffee beans on Yanaka Ginza'], [[0], 1020, 1260, 'PL-RES-305', 'in 305 with a kettle and a spreadsheet'],
    ['we', 600, 720, 'PL-RES-LAUNDRY', 'in the basement laundry with a paperback'], ['we', 720, 780, 'PL-RES-KITCH', 'cooking a proper lunch: rajma, or dal if it is the end of the month'], ['we', 780, 1080, null, 'at the lab (weekend run)'], ['we', 1080, 1260, 'PL-RES-305', 'in 305 with a kettle and a spreadsheet'],
    ['wk', 450, 495, 'PL-RES-KITCH', 'making breakfast chai, half awake'], ['wk', 495, 600, null, 'at the materials lab'], ['wk', 600, 840, 'PL-LIB', 'in the science stacks with a thermos'], ['wk', 840, 1110, null, 'at the materials lab'], ['wk', 1110, 1170, 'PL-RES-LOBBY', 'checking the mailboxes on his way back from the lab'], ['wk', 1170, 1260, 'PL-RES-305', 'in 305 with a kettle and a spreadsheet'],
    [null, 1260, 1320, 'PL-RES-KITCH', 'making chai at an odd hour'], [null, 1320, 1530, 'PL-RES-305', 'in 305 with a kettle and a spreadsheet'], [null, 1530, 1800, null, 'asleep'], [null, 360, 600, null, 'asleep']],
  genda: [
    [null, 480, 1230, 'PL-RES-LOBBY', 'at his desk with the clipboard'], [null, 1230, 1255, 'PL-KONBINI', 'buying one can of coffee before his patrol'], [null, 1260, 1290, 'PL-RES-KITCH', 'on his 21:00 patrol, flashlight and clipboard'],
    [null, 1290, 1380, 'PL-RES-LOBBY', 'at his desk, writing up the night log'], [null, 1380, 1410, 'PL-RES-KITCH', 'on his 23:00 patrol, flashlight and clipboard'], [null, 1410, 1800, null, 'off duty, in the manager\'s flat']],
  ihara: [
    ['wk', 380, 415, 'PL-SHRINE', 'on the steps on her way in, bowing quickly'], [null, 420, 720, 'PL-RES-LOBBY', 'with her mop and the day’s news'], ['wk', 720, 780, 'PL-RES-LAUNDRY', 'folding the building’s towels'], [null, 780, 1800, null, 'gone home']],
  minh: [
    ['wk', 600, 900, 'PL-LIB', 'at a carrel with his door-closed face'], ['wk', 900, 1110, null, 'at his part-time job'], ['we', 600, 720, 'PL-RES-LAUNDRY', 'waiting on a dryer, reading the instructions again'], ['we', 720, 1080, null, 'at his part-time job'],
    [null, 1110, 1140, 'PL-RES-LOBBY', 'reading the notice board slowly, twice'], [null, 1140, 1320, 'PL-RES-KITCH', 'reheating something quietly'], [null, 1320, 1800, null, 'in his room, light off early']],
  hiro: [
    ['wk', 540, 690, null, 'in lectures'], ['wk', 690, 810, 'PL-COOP', 'with a tray and a game on his phone'], ['wk', 810, 960, null, 'in the engineering labs'], ['wk', 960, 1080, 'PL-LIB', 'near the manga shelf, pretending to study'], ['wk', 1110, 1200, 'PL-EATERY', 'at the counter, studying the set-meal board'],
    ['we', 540, 780, null, 'sleeping in, then gaming at home'], ['we', 780, 1080, null, 'at an arcade in Akihabara'], ['we', 1080, 1200, null, 'home for dinner with his family'], [null, 1200, 1800, null, 'home, gaming'], [null, 360, 540, null, 'asleep'], ['wk', 1080, 1110, null, 'on his way out of campus']],
  tanabe: [['wk', 540, 1020, 'PL-ISO', 'behind a stack of forms']],
  rika: [['wk', 540, 1140, 'PL-ECON1', 'near the red door, typing']],
  ono: [['wk', 510, 1140, 'PL-ADMIN', 'in the antechamber on nine']],
  hamada: [['wk', 900, 1140, 'PL-TRACK', 'with his stopwatch'], ['we', 480, 720, 'PL-TRACK', 'with his stopwatch']],
  natsu: [['wk', 540, 900, null, 'in classes'], ['wk', 900, 1140, 'PL-TRACK', 'warming up loudly'], ['we', 480, 720, 'PL-TRACK', 'stretching on the infield']],
  miyu: [[[3], 900, 1050, 'PL-LIB', 'at literature club with Airi'], ['wk', 540, 900, null, 'in lectures'], ['wk', 900, 1080, 'PL-LIB', 'with literature-club flyers under one arm']],
  priya: [['wk', 540, 720, null, 'at the materials lab with Raghav'], ['wk', 720, 780, 'PL-COOP', 'eating at her laptop'], ['wk', 780, 1140, null, 'at the materials lab']],
  koji: [[null, 480, 1020, 'PL-TAM-CAFE', 'behind the counter'], [null, 1140, 1500, 'PL-TAM-BAR', 'behind the bar']],
  sumire: [[null, 780, 1020, 'PL-TAM-CAFE', 'at the mahjong table in the back'], [null, 1140, 1260, 'PL-TAM-BAR', 'at the end seat']],
  ume: [[null, 600, 1110, 'PL-PEARL', 'behind her alterations curtain']],
  tora: [[null, 300, 1080, 'PL-TORA', 'at his tofu vats']], /* r2.9: Tora keeps one place (his shop); one person, one place at a time */
  anand: [[null, 660, 1320, 'PL-NISHI', 'at the door of Delhi Darbar']], meena: [[null, 660, 1320, 'PL-NISHI', 'at the till with the books']], amit: [[null, 1020, 1260, 'PL-NISHI', 'folding napkins, practising interview answers']],
  mochi: [[null, 480, 1020, 'PL-TAM-CAFE', 'on the best stool'], [null, 1140, 1500, 'PL-TAM-BAR', 'on the best stool']] };
/* ---------- r2.11 "Living World" (owner, 2026-11-27: "every character a believable 24-hour life; the women with their own social lives together; places with their own day"). Presence reads only this.
   G.life[id]: [[days, from, to, place|null, what, opts]], covering 06:00–30:00 (past midnight = 24:00+). The first line that fits wins, so narrow days go first.
   days: null daily · 'wk' weekdays · 'we' weekends and holidays · 'hol' a public holiday · weekday numbers (0 Sunday). from/to: 'HH:MM' ('24:30' = 00:30 that night, '30:00' = 06:00 next morning) or 'open:CODE' / 'close:CODE(+n)'.
   opts: term (a class or work line, skipped on a public holiday) · free (she could meet a friend then) · with (who she is with) · staff (working inside a place closed to the public) · alt [[place, what, weight]] (the day's variety: one pick per person, date and hour from the save's seed).
   The canon grids (files 12–17 and 21 §3) are the main lines, unchanged; the rest fills sleep, meals, travel, friends and variety. G.life replaced the slot grids and G.routinePlaces (r2.11). ---------- */
const WKD = [1, 2, 3, 4, 5], OPEN = [0, 1, 3, 4, 5, 6];
G.life = {
  airi: [
    [WKD, '06:00', '07:15', null, 'asleep', { term: 1 }],
    [WKD, '07:15', '08:20', 'PL-AIRI-1K', 'getting ready, packing an over-prepared bento', { term: 1 }],
    [WKD, '08:20', '08:45', null, 'walking to campus', { term: 1 }],
    [WKD, '08:45', '10:15', null, 'in a Letters lecture', { term: 1 }],
    [WKD, '10:15', '10:30', 'PL-GATE', 'between lectures under the ginkgo', { term: 1 }],
    [[5], '10:30', '12:00', 'PL-ECON1', 'in Fujisawa-sensei’s economics elective', { term: 1 }],
    [WKD, '10:30', '12:00', null, 'in a Japanese literature seminar', { term: 1 }],
    [WKD, '12:00', '13:00', 'PL-COOP', 'lunch at the coop', { term: 1, alt: [['PL-LIB', 'onigiri on the library steps', 1], ['PL-GATE', 'her bento on a bench by the Akamon', 1]] }],
    [[2, 4], '13:00', '14:30', null, 'in an afternoon Letters class', { term: 1 }],
    [WKD, '13:00', '15:00', 'PL-LIB', 'reading in the library', { term: 1 }],
    [[3], '15:00', '17:30', 'PL-LIB', 'at literature club in a library seminar room', { term: 1, with: 'miyu' }],
    [WKD, '15:00', '17:00', 'PL-LIB', 'writing in the library', { term: 1, free: 1, alt: [['PL-JIMBOCHO', 'hunting margin notes in Jimbocho', 1], ['PL-YANAKA', 'walking the Yanaka cat lanes', 0.6], ['PL-KORAKUEN', 'reading by the pond at Korakuen', 0.5], ['PL-AIRI-1K', 'home early, writing', 0.8]] }],
    [WKD, '17:00', '17:30', null, 'heading home', { term: 1 }],
    [WKD, '17:30', '22:30', 'PL-AIRI-1K', 'at her flat, writing', { term: 1, free: 1 }],
    [WKD, '22:30', '23:00', 'PL-AIRI-1K', 'at her flat, notebook in bed', { term: 1, alt: [['PL-KONBINI', 'a late konbini run for something sweet', 0.2]] }],
    [WKD, '23:00', '24:45', 'PL-AIRI-1K', 'notebook in bed, rarely out', { term: 1 }],
    [WKD, '24:45', '30:00', null, 'asleep', { term: 1 }],
    [[6], '06:00', '08:30', null, 'asleep'],
    [[6], '08:30', '10:00', 'PL-AIRI-1K', 'a slow breakfast, notebook open'],
    [[6], '10:00', '13:00', 'PL-AIRI-1K', 'writing at home', { alt: [[null, 'on a modeling job', 0.45], ['PL-JIMBOCHO', 'early at the Jimbocho stalls', 0.3]] }],
    [[6], '13:00', '16:00', 'PL-JIMBOCHO', 'in Jimbocho, hunting margin notes', { alt: [[null, 'on a modeling job', 0.4]] }],
    [[6], '16:00', '18:30', 'PL-JIMBOCHO', 'in a Jimbocho kissaten with a new old book', { free: 1, alt: [['PL-YANAKA', 'buying wagashi on Yanaka Ginza', 0.6], ['PL-AIRI-1K', 'home, writing', 0.6], ['PL-KORAKUEN', 'Korakuen in the late light', 0.4]] }],
    [[6], '18:30', '24:30', 'PL-AIRI-1K', 'at her flat, writing', { free: 1 }],
    [[6], '24:30', '30:00', null, 'asleep'],
    [[0], '06:00', '08:00', null, 'asleep'],
    [[0], '08:00', '08:45', 'PL-AIRI-1K', 'getting ready for Yanaka'],
    [[0], '08:45', '09:15', null, 'on her way to Yanaka'],
    [[0], '09:15', '15:30', 'PL-NAK', 'at the ryokan with Kaede', { with: 'kaede' }],
    [[0], '15:30', '17:30', 'PL-YANAKA', 'Yanaka Ginza, back by dusk'],
    [[0], '17:30', '18:00', null, 'walking home'],
    [[0], '18:00', '23:30', 'PL-AIRI-1K', 'at her flat, writing', { free: 1 }],
    [[0], '23:30', '30:00', null, 'asleep'],
    ['hol', '06:00', '08:30', null, 'asleep'],
    ['hol', '08:30', '11:00', 'PL-AIRI-1K', 'a holiday morning at home'],
    ['hol', '11:00', '16:00', 'PL-YANAKA', 'a holiday walk in Yanaka', { free: 1, alt: [['PL-JIMBOCHO', 'browsing Jimbocho', 1], ['PL-KORAKUEN', 'Korakuen with a notebook', 0.7], ['PL-AIRI-1K', 'writing at home', 0.6]] }],
    ['hol', '16:00', '24:00', 'PL-AIRI-1K', 'at her flat, writing', { free: 1 }],
    ['hol', '24:00', '30:00', null, 'asleep']],
  mio: [ /* canon 13: café 8–5, bar 7–midnight (1 a.m. Fri/Sat), the Closing Table after; Tuesday closed, her own day */
    [[2], '06:00', '10:30', null, 'Tuesday off: sleeping in upstairs'],
    [[2], '10:30', '14:30', 'PL-KAPPABASHI', 'Tuesday errands at Kappabashi', { free: 1, alt: [['PL-PEARL', 'Tuesday errands along the arcade', 1], ['PL-TAM-FLAT', 'fixing the café’s grinder upstairs', 0.5]] }],
    [[2], '14:30', '18:00', 'PL-TAM-FLAT', 'Tuesday off, upstairs with the radio', { free: 1, alt: [['PL-SENTO', 'a long Tuesday soak at the bathhouse', 0.6], ['PL-PEARL', 'a can of coffee on the arcade bench, people-watching', 0.4]] }],
    [[2], '18:00', '23:00', 'PL-TAM-FLAT', 'Tuesday night upstairs, cooking for one', { free: 1, alt: [['PL-IZAKAYA', 'at a cheap izakaya where nobody knows her', 0.6]] }],
    [[2], '23:00', '30:00', null, 'Tuesday: asleep upstairs'],
    [OPEN, '06:00', '07:00', null, 'asleep upstairs'],
    [OPEN, '07:00', '08:00', 'PL-TAM-CAFE', 'prep at Tamayura', { staff: 1 }],
    [OPEN, '08:00', '17:00', 'PL-TAM-CAFE', 'working the café'],
    [OPEN, '17:00', 'open:PL-TAM-BAR', 'PL-TAM-CAFE', 'prep at Tamayura', { staff: 1 }],
    [OPEN, 'open:PL-TAM-BAR', 'close:PL-TAM-BAR', 'PL-TAM-BAR', 'working the bar'],
    [OPEN, 'close:PL-TAM-BAR', 'close:PL-TAM-BAR+60', 'PL-TAM-BACK', 'after closing, at the Closing Table', { staff: 1 }],
    [OPEN, 'close:PL-TAM-BAR+60', '30:00', null, 'asleep upstairs']],
  saki: [ /* canon 14: track 6:30–8:30, classes, practice 4–6:30, coaching Tue/Thu evenings, early sleep; Sunday recovery run, then free */
    [[0], '06:00', '06:30', null, 'asleep'],
    [[0], '06:30', '08:00', 'PL-HILL', 'a recovery run past Yanaka, alone'],
    [[0], '08:00', '09:30', 'PL-SAKI-STUDIO', 'shower and a huge breakfast'],
    [[0], '09:30', '12:00', 'PL-SAKI-STUDIO', 'reading on the floor with her legs up the wall', { free: 1, alt: [['PL-KORAKUEN', 'a slow walk in Korakuen', 0.8]] }],
    [[0], '12:00', '15:00', 'PL-KORAKUEN', 'a slow walk in Korakuen', { free: 1, alt: [['PL-SAKI-STUDIO', 'lunch and a nap at home', 0.7], ['PL-EATERY', 'a late lunch, two bowls', 0.4]] }],
    [[0], '15:00', '19:00', 'PL-SAKI-STUDIO', 'Sunday at home, laundry and stretching', { free: 1, alt: [['PL-SENTO', 'a long soak at the bathhouse', 0.5]] }],
    [[0], '19:00', '21:30', 'PL-SAKI-STUDIO', 'meal prep for the week'],
    [[0], '21:30', '30:00', null, 'asleep (early)'],
    [null, '06:00', '06:30', null, 'up early, on her way to the track'],
    [null, '06:30', '08:30', 'PL-TRACK', 'track session'],
    [[6], '08:30', '12:00', 'PL-TRACK', 'Saturday team practice', { alt: [[null, 'away at a meet', 0.25]] }],
    [[6], '12:00', '13:30', 'PL-EATERY', 'lunch after practice, two bowls'],
    [[6], '13:30', '16:00', null, 'staffing an event for pay', { alt: [['PL-SAKI-STUDIO', 'home: laundry and a nap', 1]] }],
    [[6], '16:00', '18:30', 'PL-TRACK', 'team practice'],
    [[6], '18:30', '21:00', 'PL-EATERY', 'dinner after practice', { free: 1, alt: [['PL-SENTO', 'a hot bath after practice', 0.6], ['PL-SAKI-STUDIO', 'home with the foam roller', 0.6]] }],
    [[6], '21:00', '22:30', 'PL-SAKI-STUDIO', 'stretching, early sleep'],
    [[6], '22:30', '30:00', null, 'asleep (early)'],
    [WKD, '08:30', '09:00', 'PL-COOP', 'a coffee and a protein bar at the coop', { term: 1 }],
    [WKD, '09:00', '12:00', null, 'in a Sports Science class', { term: 1 }],
    [WKD, '12:00', '13:00', 'PL-COOP', 'lunch at the coop, two trays', { term: 1 }],
    [WKD, '13:00', '15:00', 'PL-LIB', 'in the library with a physiology text', { term: 1, alt: [[null, 'in a lab class', 0.4]] }],
    [WKD, '15:00', '16:00', 'PL-TRACK', 'warming up alone before practice', { term: 1 }],
    [WKD, '16:00', '18:30', 'PL-TRACK', 'team practice', { term: 1 }],
    [[2, 4], '18:30', '21:00', 'PL-TRACK', 'coaching a fitness group at the track', { term: 1 }],
    [[1, 3, 5], '18:30', '19:30', 'PL-EATERY', 'dinner after practice', { term: 1, free: 1, alt: [['PL-SENTO', 'a hot bath after practice', 0.5]] }],
    [[1, 3, 5], '19:30', '21:00', 'PL-SAKI-STUDIO', 'home: foam roller and notes', { term: 1, free: 1, alt: [['PL-HILL', 'a slow night run past Yanaka', 0.35]] }],
    [WKD, '21:00', '22:30', 'PL-SAKI-STUDIO', 'stretching, early sleep', { term: 1 }],
    [WKD, '22:30', '30:00', null, 'asleep (early)', { term: 1 }],
    ['hol', '08:30', '12:00', 'PL-TRACK', 'holiday training'],
    ['hol', '12:00', '18:00', 'PL-SAKI-STUDIO', 'a holiday at home', { free: 1, alt: [['PL-KORAKUEN', 'a walk in Korakuen', 0.6], ['PL-SENTO', 'a long soak at the bathhouse', 0.4]] }],
    ['hol', '18:00', '22:00', 'PL-SAKI-STUDIO', 'stretching and meal prep'],
    ['hol', '22:00', '30:00', null, 'asleep (early)']],
  akari: [ /* canon 15: seminar Mon/Thu M, office (Rika near), Thursday office hours, walks, Tamayura from ~8 to ~10:30; weekends home, writing, music */
    [[0, 6], '06:00', '07:00', null, 'asleep'],
    [null, '06:00', '06:45', null, 'asleep'],
    [WKD, '06:45', '08:00', 'PL-AKARI-HOME', 'coffee and the newspaper; Kazuya already gone', { term: 1 }],
    [WKD, '08:00', '08:40', null, 'walking to campus', { term: 1 }],
    [WKD, '08:40', '09:00', 'PL-ECON1', 'in her office, red pen uncapped', { term: 1 }],
    [[1, 4], '09:00', '12:00', 'PL-ECON1', 'teaching the Japanese Economic History seminar', { term: 1 }],
    [[5], '09:00', '10:30', 'PL-ECON1', 'in her office behind the red door, preparing the elective', { term: 1 }],
    [[5], '10:30', '12:00', 'PL-ECON1', 'teaching the economics elective', { term: 1 }],
    [[2, 3], '09:00', '12:00', 'PL-ECON1', 'teaching / admin', { term: 1 }],
    [WKD, '12:00', '13:00', 'PL-ECON1', 'lunch at her desk', { term: 1, alt: [[null, 'a quiet soba lunch off campus', 0.4]] }],
    [[4], '13:00', '17:00', 'PL-ECON1', 'office hours behind the red door', { term: 1 }],
    [[4], '17:00', '19:15', 'PL-JIMBOCHO', 'walking the book street, alone'],
    [[4], '19:15', '20:00', null, 'on the train to Asagaya'],
    [[4], '20:00', '22:30', 'PL-TAM-BAR', 'at Tamayura, unrecognised, a neat sake'],
    [[4], '22:30', '23:15', null, 'on the last stretch home'],
    [WKD, '13:00', '18:00', 'PL-ECON1', 'office behind the red door, Rika around', { term: 1 }],
    [WKD, '18:00', '18:45', null, 'on her way home', { term: 1 }],
    [[1], '18:45', '24:00', 'PL-AKARI-HOME', 'home; Kazuya late', { term: 1 }],
    [[2, 5], '18:45', '22:00', 'PL-AKARI-HOME', 'home, dinner and footnotes', { term: 1, alt: [[null, 'dinner with colleagues', 0.4]] }],
    [WKD, '18:45', '24:00', 'PL-AKARI-HOME', 'home, music on low', { term: 1 }],
    [[6], '07:00', '08:30', 'PL-AKARI-HOME', 'reading with coffee', { alt: [['PL-KORAKUEN', 'Korakuen early, before the crowds', 0.4]] }],
    [[6], '08:30', '12:00', 'PL-AKARI-HOME', 'home, reading'],
    [[6], '12:00', '17:00', 'PL-AKARI-HOME', 'writing at home', { alt: [[null, 'at a concert', 0.3], ['PL-JIMBOCHO', 'in a second-hand music shop in Jimbocho', 0.3]] }],
    [[0], '07:00', '12:00', 'PL-AKARI-HOME', 'a slow Sunday morning, reading'],
    [[0], '12:00', '17:00', 'PL-AKARI-HOME', 'music, headphones on', { alt: [['PL-KORAKUEN', 'a long walk in Korakuen', 0.35], [null, 'at a small public lecture', 0.25]] }],
    [[0, 6], '17:00', '23:15', 'PL-AKARI-HOME', 'home; Kazuya if he is home'],
    ['hol', '06:45', '23:15', 'PL-AKARI-HOME', 'a holiday at home, reading', { alt: [['PL-KORAKUEN', 'a holiday walk in Korakuen', 0.3]] }],
    [null, '23:15', '24:30', 'PL-AKARI-HOME', 'late footnotes at the kitchen table'],
    [null, '24:30', '30:00', null, 'asleep']],
  haruka: [ /* canon 16: Admin Tower on weekdays, official dinners some nights, family weekends */
    [null, '06:00', '06:30', null, 'asleep'],
    [WKD, '06:30', '08:00', 'PL-HARUKA-HOME', 'a morning at home in Seijo', { term: 1 }],
    [WKD, '08:00', '08:45', null, 'driven in to campus, reading briefs', { term: 1 }],
    [WKD, '08:45', '12:30', 'PL-ADMIN', 'Admin Tower, 9th floor: meetings', { term: 1 }],
    [WKD, '12:30', '13:30', 'PL-ADMIN', 'a working lunch, Earl Grey', { term: 1 }],
    [WKD, '13:30', '18:30', 'PL-ADMIN', 'committees and ceremonies', { term: 1, alt: [[null, 'at a ceremony off campus', 0.25]] }],
    [WKD, '18:30', '22:00', 'PL-HARUKA-HOME', 'home in Seijo', { term: 1, alt: [[null, 'at an official dinner', 0.35]] }],
    [null, '06:30', '22:00', 'PL-HARUKA-HOME', 'a family day in Seijo', { alt: [[null, 'out with the family', 0.4]] }],
    [null, '22:00', '24:00', 'PL-HARUKA-HOME', 'papers at home, late'],
    [null, '24:00', '30:00', null, 'asleep']],
  kaede: [ /* canon 17: breakfast service, linen, check-in at 3 and tea, dinner service, the attic at night; Airi on Sundays */
    [[0], '09:00', '15:30', 'PL-NAK', 'Sunday: Airi is here', { with: 'airi' }],
    [[0], '15:30', '17:00', 'PL-NAK', 'family quiet at the inn'],
    [null, '06:00', '10:00', 'PL-NAK', 'breakfast service, guests'],
    [null, '10:00', '12:00', 'PL-NAK', 'linen and rooms'],
    [null, '12:00', '15:00', 'PL-NAK-ATTIC', 'a quiet hour in the attic, charcoal out', { free: 1, alt: [['PL-KAPPABASHI', 'at Kappabashi for a new whisk', 0.25], ['PL-YANAKA', 'buying sweets on Yanaka Ginza', 0.3], [null, 'at a small gallery', 0.15]] }],
    [null, '15:00', '17:00', 'PL-NAK', 'check-in and tea for new guests'],
    [null, '17:00', '20:30', 'PL-NAK', 'dinner service'],
    [null, '20:30', '24:30', 'PL-NAK-ATTIC', 'drawing in the attic studio', { alt: [['PL-NAK-ANNEX', 'in the garden annex with a lantern', 0.25]] }],
    [null, '24:30', '29:30', null, 'asleep'],
    [null, '29:30', '30:00', null, 'up before the guests']],
  rin: [['wk', '07:45', '15:30', null, 'at school'], [null, '06:00', '30:00', null, 'at home in Seijo']], /* used only to know when Haruka's household has the children home; never on the map */
  sora: [['wk', '07:45', '15:00', null, 'at school'], [null, '06:00', '30:00', null, 'at home in Seijo']]
};
G.lifeBase = { /* anyone whose lines leave gaps: [asleep from, asleep to, what otherwise (off the map)] */
  raghav: ['01:30', '06:30', 'in 305'], genda: ['23:30', '06:30', 'in the manager’s flat'], ihara: ['22:00', '05:30', 'at home'], minh: ['23:00', '06:30', 'in his room'], hiro: ['02:00', '08:30', 'at home, gaming'],
  tanabe: ['23:30', '06:30', 'at home'], rika: ['00:30', '07:30', 'at home with a stack of papers'], ono: ['23:00', '05:30', 'at home'], hamada: ['22:00', '05:00', 'at home'], natsu: ['00:00', '06:30', 'at the dorm'], miyu: ['01:00', '07:30', 'at home'],
  priya: ['01:30', '08:00', 'in her flat'], koji: ['02:00', '09:00', 'at his flat'], sumire: ['22:00', '06:00', 'upstairs at Tamayura'], ume: ['22:00', '06:00', 'at home behind the stall'], tora: ['21:00', '04:30', 'at home'],
  anand: ['00:30', '08:00', 'at home in Nishi-Kasai'], meena: ['00:30', '07:30', 'at home in Nishi-Kasai'], amit: ['01:00', '08:30', 'at home in Nishi-Kasai'], mochi: ['23:00', '06:00', 'upstairs, asleep on the warmest thing'] };
G.likes = { /* where each woman goes with a friend (canon date pools and gestures, files 12–17) */
  airi: ['PL-JIMBOCHO', 'PL-YANAKA', 'PL-KORAKUEN', 'PL-COOP', 'PL-LIB', 'PL-AIRI-1K'], mio: ['PL-KAPPABASHI', 'PL-SENTO', 'PL-IZAKAYA', 'PL-PEARL', 'PL-TAM-FLAT'],
  saki: ['PL-EATERY', 'PL-SENTO', 'PL-HILL', 'PL-KORAKUEN', 'PL-SAKI-STUDIO'], akari: ['PL-KORAKUEN', 'PL-JIMBOCHO', 'PL-LIB'], haruka: ['PL-KORAKUEN'], kaede: ['PL-KAPPABASHI', 'PL-YANAKA', 'PL-NAK', 'PL-KORAKUEN'] };
G.ties = { /* friends outside the six (file 18): [friend, closeness 2–5, places]; the six among themselves use their pair bonds (file 19), which only the page moves */
  airi: [['miyu', 3, ['PL-AIRI-1K', 'PL-JIMBOCHO', 'PL-YANAKA', 'PL-COOP']]], saki: [['natsu', 3, ['PL-EATERY', 'PL-SENTO', 'PL-KORAKUEN']]],
  mio: [['sumire', 3, ['PL-SENTO', 'PL-PEARL']], ['koji', 2, ['PL-IZAKAYA', 'PL-PEARL']]], kaede: [['sumire', 3, ['PL-NAK', 'PL-YANAKA']]] };
G.socialRate = { 2: 0.5, 3: 1, 4: 1.5, 5: 2 }; /* outings a week by closeness; women need pair bond 2+ and pair tension 1 or less (an open rift keeps them apart) */
G.together = { 'airi|kaede': 1 }; /* pairs who already share canon time every week (Airi's Sundays at the ryokan) */
G.outingActs = { 'PL-JIMBOCHO': 'browsing used books', 'PL-YANAKA': 'walking Yanaka Ginza', 'PL-KORAKUEN': 'a walk in Korakuen', 'PL-COOP': 'lunch at the coop', 'PL-LIB': 'studying together in the library', 'PL-AIRI-1K': 'at Airi’s flat', 'PL-KAPPABASHI': 'browsing kitchen tools', 'PL-SENTO': 'a long soak at the bathhouse', 'PL-IZAKAYA': 'drinks at the izakaya', 'PL-PEARL': 'croquettes along the arcade', 'PL-TAM-FLAT': 'upstairs at Mio’s', 'PL-EATERY': 'dinner at the set-meal shop', 'PL-HILL': 'an easy run on the hill path', 'PL-SAKI-STUDIO': 'at Saki’s studio', 'PL-NAK': 'tea at the ryokan' };
G.placeMood = { /* r2.11: what a place is like at an hour; a fact for the HERE screen and the writer's NOW line, never a line to paste. [days, from, to, 'quiet'|'steady'|'busy', what] */
  'PL-RES-LOBBY': [[null, '06:00', '08:00', 'quiet', 'mail slots, a radiator ticking'], ['wk', '08:00', '09:30', 'busy', 'residents heading out, shoes and umbrellas'], [null, '09:30', '18:00', 'quiet', 'Genda’s desk, the notice board'], [null, '18:00', '21:00', 'steady', 'people coming home, mailboxes clacking'], [null, '21:00', '30:00', 'quiet', 'lights low; no guests after nine']],
  'PL-RES-KITCH': [['wk', '07:00', '09:00', 'busy', 'a queue for the one free burner'], [null, '18:00', '21:00', 'busy', 'three dinners at once, the rice cooker’s tune'], [null, '06:00', '30:00', 'quiet', 'a dripping tap, labelled shelves']],
  'PL-RES-LAUNDRY': [['we', '09:00', '13:00', 'steady', 'every machine taken, a sign-up sheet'], [null, '06:00', '30:00', 'quiet', 'machines humming to nobody']],
  'PL-RES-FIRE': [[null, '18:00', '30:00', 'quiet', 'cold metal, the lane lit below'], [null, '06:00', '18:00', 'quiet', 'pigeons and somebody’s drying socks']],
  'PL-GATE': [['wk', '08:00', '09:30', 'busy', 'a river of students through the red gate'], ['wk', '12:00', '13:00', 'busy', 'lunch traffic and club flyers'], ['wk', '17:00', '18:30', 'steady', 'students heading out'], ['we', '10:00', '16:00', 'steady', 'tourists photographing the gate'], [null, '06:00', '30:00', 'quiet', 'ginkgo lanes, a cyclist or two']],
  'PL-ECON1': [['wk', '08:30', '12:00', 'busy', 'seminars in session, corridors full between classes'], ['wk', '12:00', '18:00', 'steady', 'office doors half open, a printer going'], [null, '06:00', '30:00', 'quiet', 'dim corridors, a cleaner’s trolley']],
  'PL-LIB': [['wk', '10:00', '18:00', 'busy', 'every carrel taken, staff walking the stacks'], [null, '18:00', '22:00', 'steady', 'the late crowd, a whisper here and there'], [null, '06:00', '30:00', 'quiet', 'long empty aisles, the hush']],
  'PL-COOP': [['wk', '11:45', '13:15', 'busy', 'the lunch rush, trays and queues'], ['wk', '06:00', '30:00', 'steady', 'a few students at the long tables'], ['we', '06:00', '30:00', 'quiet', 'half the lights off']],
  'PL-TRACK': [['wk', '06:30', '08:30', 'steady', 'early sessions, spikes on the rubber'], ['wk', '16:00', '18:30', 'busy', 'team practice, Hamada’s whistle'], ['we', '08:00', '12:00', 'busy', 'weekend training'], [null, '06:00', '30:00', 'quiet', 'the empty oval, sprinklers ticking']],
  'PL-ADMIN': [['wk', '08:30', '18:30', 'steady', 'quiet carpets, people with appointments'], [null, '06:00', '30:00', 'quiet', 'a guard at the desk, the lift humming']],
  'PL-ISO': [['wk', '09:00', '17:00', 'steady', 'a queue with forms, a ticket machine'], [null, '06:00', '30:00', 'quiet', 'shutters down']],
  'PL-EATERY': [[null, '11:30', '13:30', 'busy', 'a lunch line, orders shouted to the grill'], [null, '18:00', '20:00', 'busy', 'every counter seat taken'], [null, '06:00', '30:00', 'steady', 'a television nobody watches']],
  'PL-KONBINI': [[null, '07:00', '09:00', 'busy', 'commuters, onigiri and coffee'], [null, '12:00', '13:00', 'busy', 'the lunch grab'], [null, '24:00', '30:00', 'quiet', 'one clerk, the fridges humming'], [null, '06:00', '30:00', 'steady', 'the door chime']],
  'PL-SENTO': [[null, '15:00', '18:00', 'steady', 'old men and the first bathers'], [null, '18:00', '22:00', 'busy', 'after-work soaks, steam on the mural'], [null, '06:00', '30:00', 'quiet', 'tiles drying']],
  'PL-SHRINE': [[null, '06:00', '08:00', 'quiet', 'a sweeper, the first bows'], [null, '06:00', '30:00', 'quiet', 'crows, stone and a rope bell']],
  'PL-STATION': [['wk', '07:30', '09:30', 'busy', 'rush hour, packed platforms'], ['wk', '17:30', '19:30', 'busy', 'the evening rush'], [null, '23:30', '24:30', 'steady', 'last-train faces'], [null, '06:00', '30:00', 'steady', 'trains every few minutes']],
  'PL-HILL': [[null, '06:00', '08:00', 'steady', 'morning runners and dog walkers'], [null, '19:00', '30:00', 'quiet', 'dark, a few night runners'], [null, '06:00', '30:00', 'quiet', 'the cemetery’s quiet, cats on walls']],
  'PL-YANAKA': [[null, '11:00', '17:00', 'busy', 'shoppers, cats and menchi-katsu'], [null, '17:00', '19:00', 'steady', 'the steps at dusk, shutters coming down'], [null, '06:00', '30:00', 'quiet', 'empty lanes, a cat on every wall']],
  'PL-NAK': [[null, '07:00', '09:30', 'busy', 'breakfast trays, guests in yukata'], [null, '15:00', '17:00', 'steady', 'check-in, tea for new guests'], [null, '18:00', '20:00', 'busy', 'dinner service'], [null, '06:00', '30:00', 'quiet', 'wet stone, hinoki, a guest reading']],
  'PL-TAM-CAFE': [[null, '08:00', '10:00', 'steady', 'regulars and the siphon'], [null, '12:00', '14:00', 'busy', 'the lunch crowd, Koji’s nicknames'], [null, '06:00', '30:00', 'steady', 'a few regulars, Mochi on a stool']],
  'PL-TAM-BAR': [[[5, 6], '21:00', '25:00', 'busy', 'all eight seats taken, honey light'], [null, '19:00', '21:00', 'steady', 'the first drinkers'], [null, '06:00', '30:00', 'quiet', 'two regulars and Mochi']],
  'PL-PEARL': [[null, '10:00', '13:00', 'steady', 'shoppers under the arcade roof'], [null, '16:00', '19:00', 'busy', 'fry oil and evening shopping'], [null, '20:00', '30:00', 'quiet', 'shutters down one by one'], [null, '06:00', '30:00', 'quiet', 'the arcade waking up']],
  'PL-TORA': [[null, '06:00', '11:00', 'busy', 'steam, tofu vats, early customers'], [null, '06:00', '30:00', 'quiet', 'tofu steam and a radio']],
  'PL-PARK': [[null, '06:00', '09:00', 'steady', 'joggers and radio calisthenics'], ['we', '10:00', '17:00', 'busy', 'families and picnic sheets'], [null, '06:00', '30:00', 'quiet', 'benches and pigeons']],
  'PL-IZAKAYA': [[null, '18:00', '23:00', 'busy', 'loud tables, skewers, toasts'], [null, '06:00', '30:00', 'quiet', 'the last stragglers']],
  'PL-KORAKUEN': [['we', '10:00', '16:00', 'busy', 'strollers on every bridge'], [null, '06:00', '30:00', 'quiet', 'carp, stone lanterns, a gardener raking']],
  'PL-JIMBOCHO': [['we', '11:00', '17:00', 'busy', 'browsers at every outdoor rack'], [null, '06:00', '30:00', 'steady', 'old men reading standing up']],
  'PL-KAPPABASHI': [[null, '10:00', '17:00', 'steady', 'chefs buying knives, plastic food in windows'], [null, '06:00', '30:00', 'quiet', 'shutters, a delivery van']],
  'PL-NISHI': [[null, '18:00', '21:30', 'busy', 'Delhi Darbar full, cumin in the street'], [null, '06:00', '30:00', 'steady', 'grocers, Hindi pop from a speaker']] };
G.planMove = { /* r2.11: now and then her own life moves a plan (a shift, a deadline): she texts the morning of and offers the next day, same time; never a story plan; nothing is owed either way (EN-07: notice given) */
  pct: 6, at: 480, why: {
    airi: ['ehh sorry!! the club moved its meeting to today. tomorrow, same time? I’ll bring something to make up for it', 'my essay draft is due today and it is a disaster. same time tomorrow? sorry sorry'],
    mio: ['delivery got screwed up, I’m stuck here today. tomorrow. same time. don’t be late', 'Koji’s sick so I’m covering. tomorrow instead'],
    saki: ['coach added a session today. tomorrow same time?', 'an event shift came up today, can’t turn down the money. tomorrow?'],
    akari: ['I’m afraid a faculty meeting has claimed today. Would tomorrow, at the same time, suit you?'],
    haruka: ['A board matter has taken today. Tomorrow, same hour, if you would.'],
    kaede: ['Ara. A full house today. Come tomorrow instead, same time.'] } };

G.regulars = {}; for (const [id, R] of Object.entries(G.routine)) for (const [days, a, b, place, what] of R) if (place) (G.regulars[place] = G.regulars[place] || []).push([id, what, a, b, ...(days ? [days] : [])]); /* the place-keyed view (tests, scene background) */
/* ---------- r2.1 "World I": the live map, travel, solo activities and Yash's energy (zero calls). Pins are percent positions on the map images (claude/MAP-PROMPTS.md); a drawn map stands in until they exist. ---------- */
G.world = {
  maps: { hongo: 'Hongo & Yanaka', asagaya: 'Asagaya', tokyo: 'Tokyo' },
  areas: { hongo: { map: 'hongo', mins: 0, yen: 0 }, yanaka: { map: 'hongo', mins: 15, yen: 0, walk: true }, asagaya: { map: 'asagaya', mins: 30, yen: 210 }, koishikawa: { map: 'tokyo', mins: 15, yen: 170 }, jimbocho: { map: 'tokyo', mins: 20, yen: 170 }, asakusa: { map: 'tokyo', mins: 25, yen: 210 }, nishikasai: { map: 'tokyo', mins: 45, yen: 310 }, seijo: { map: 'tokyo', mins: 50, yen: 330 } },
  taxi: 3500, lastTrain: 1440, walkHome: 90, /* walkHome: minutes home on foot when there is no fare (End the day) */
  /* r2.10 "Places and spots" (owner: "a straightforward tree: go to the Residence, get the lobby with options to go to the kitchen, my room, Raghav's room…"): the map shows PLACES; each place holds SPOTS (G.places codes).
     pin: [map, x%, y%]; places: its spots in the order they are offered; entry: where you arrive (default: the first open spot); inner: minutes between two spots of one place (default 2);
     marks: small labels on the map picture for spots inside a place (tap = that place, that spot); show: when the place appears (default: always).
     Who may walk into a spot is the Movement module's spotAccess() from each spot's own data (hours, onDays, host, staff, key, homes). */
  pins: {
    RES: { name: 'The Residence', pin: ['hongo', 14, 61], entry: 'PL-RES-LOBBY', places: ['PL-RES-LOBBY', 'PL-RES-304', 'PL-RES-305', 'PL-RES-KITCH', 'PL-RES-LAUNDRY', 'PL-RES-FIRE'] },
    UNI: { name: 'University', pin: ['hongo', 33, 31], entry: 'PL-GATE', inner: 5, places: ['PL-GATE', 'PL-ECON1', 'PL-ISO', 'PL-LIB', 'PL-COOP', 'PL-ADMIN', 'PL-TRACK', 'PL-FEST'],
      marks: { 'PL-GATE': [26, 47], 'PL-ECON1': [11, 24], 'PL-ISO': [46, 37], 'PL-ADMIN': [32, 22], 'PL-LIB': [55, 19], 'PL-TRACK': [21, 9], 'PL-COOP': [46, 10] } },
    'PL-EATERY': { name: 'Set-meal shop', pin: ['hongo', 50, 53] }, 'PL-KONBINI': { name: 'Konbini', pin: ['hongo', 40, 64] }, 'PL-SENTO': { name: 'Bathhouse', pin: ['hongo', 16, 78] }, 'PL-SHRINE': { name: 'Shrine', pin: ['hongo', 41, 80] }, 'PL-STATION': { name: 'Station', pin: ['hongo', 60, 87] },
    'PL-HILL': { name: 'Hill path', pin: ['hongo', 87, 26] }, 'PL-AIRI-1K': { name: "Airi's flat", pin: ['hongo', 63, 70], show: { home: 'PL-AIRI-1K' } }, 'PL-SAKI-STUDIO': { name: "Saki's studio", pin: ['hongo', 14, 91], show: { home: 'PL-SAKI-STUDIO' } }, /* r2.10.1 (owner): her home is on the map once he knows it; only when she is in */ NAK: { name: 'Ryokan', pin: ['hongo', 77, 43], places: ['PL-NAK', 'PL-NAK-ANNEX', 'PL-NAK-ATTIC'], entry: 'PL-NAK', show: { met: 'kaede' } }, 'PL-YANAKA': { name: 'Yanaka Ginza', pin: ['hongo', 85, 72] },
    TAM: { name: 'Tamayura', pin: ['asagaya', 64, 64], places: ['PL-TAM-CAFE', 'PL-TAM-BAR', 'PL-TAM-KITCHEN', 'PL-TAM-BACK', 'PL-TAM-ROOF', 'PL-TAM-FLAT'], show: { flag: 'tamVisited', met: 'mio' } }, 'PL-PEARL': { name: 'Pearl Center', pin: ['asagaya', 38, 54], show: { flag: 'tamVisited', met: 'mio' } }, 'PL-TORA': { name: 'Tofu shop', pin: ['asagaya', 27, 80], show: { flag: 'tamVisited', met: 'mio' } },
    'PL-PARK': { name: 'Park', pin: ['asagaya', 62, 12] }, 'PL-IZAKAYA': { name: 'Izakaya', pin: ['asagaya', 14, 46] },
    'PL-KORAKUEN': { name: 'Korakuen', pin: ['tokyo', 55, 33] }, JIM: { name: 'Jimbocho', pin: ['tokyo', 32, 46], places: ['PL-JIMBOCHO', 'PL-LEGAL'] }, 'PL-KAPPABASHI': { name: 'Kappabashi', pin: ['tokyo', 66, 45] }, 'PL-AKARI-HOME': { name: "Akari's apartment", pin: ['tokyo', 31, 31], show: { home: 'PL-AKARI-HOME' } }, 'PL-HARUKA-HOME': { name: "Haruka's home", pin: ['tokyo', 12, 55], show: { home: 'PL-HARUKA-HOME' } }, 'PL-NISHI': { name: 'Nishi-Kasai', pin: ['tokyo', 88, 60], show: { seen: ['anand', 'meena'] } }
  },
  knownFromStart: ['raghav'], /* r2.10 (owner: "I know him before coming to Japan as per story"): never shown as a stranger */
  links: [['tokyo', 'hongo', 52, 15], ['tokyo', 'asagaya', 15, 27], ['hongo', 'tokyo', 82, 95] /* r2.9.1: moved off the Station label */, ['asagaya', 'tokyo', 45, 30]], // [on map, opens map, x%, y%]: r2.1.5 placed on the owner's pictures
  mapShape: { hongo: '768/1152', asagaya: '1024/754', tokyo: '768/1152' },
  favourEvery: 14, favourCap: 2, // r2.1.5: one map favour per person per 14 days; it can lift rapport to 'friendly' (2) at most
  energy: { max: 5, start: 5, afterLate: 3, tired: 1, nightAt: 1380 },
  /* r2.8.0 (owner: "do these actions even help?"): every number has a job. Tune here, not in code.
     hunger: by each minute, at least n meals eaten today, or energy −1 (once each); fedFor: fewer meals than this yesterday = one lantern less in the morning.
     food: a scene played at one of these places counts as a meal. study: one coursework point a day; per points = Standing +1; no study for slipDays in term = Standing −1.
     r2.8.1 (owner, QA D-2/D-3/D-4): meals stop hunger but give no energy; at most pay.perWeek shifts in any 7 days; the Standing rise from coursework comes at most once every study.upEvery days (shared with the Study focus, canon Q5).
     pay: one shift a day at Tamayura. learnFrom: below this energy practice doesn't count (too tired to learn). endDayFrom: "End the day" is offered from this minute. (The Bond bonus for a strength's own options is G.bond.apt.) */
  hunger: [[780, 1], [1200, 2]], fedFor: 2, food: ['PL-TAM-CAFE', 'PL-TAM-BAR', 'PL-IZAKAYA', 'PL-EATERY', 'PL-COOP', 'PL-NISHI'],
  study: { per: 3, slipDays: 7, upEvery: 7 }, pay: { cash: 4000, meals: 1500, perWeek: 3, warms: ['sumire', 'koji'] }, learnFrom: 2, endDayFrom: 1080, favourPractice: 'heart',
  mealsPerDay: 3,
  acts: [
    { id: 'study', label: 'Study', icon: 'book', at: ['PL-LIB', 'PL-RES-304', 'PL-COOP'], hours: { 'PL-LIB': [540, 1260], 'PL-COOP': [600, 1200] }, mins: 120, energy: -1, effect: 'study', hard: true, lines: ['Two hours with the reading list. The margins fill up faster than the pages.', 'You rewrite the same paragraph four times; the fifth one is actually good.', 'A footnote sends you down a hole and you come back with something useful.'] },
    { id: 'meals', label: 'Work a shift (for meals)', icon: 'food', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], need: 'work', mins: 240, energy: -2, effect: 'meals', hard: true, lines: ['Four hours of plates, glasses and Koji’s nicknames. You eat at the end, standing up.', 'The rush comes in a wave and goes out again. Someone hands you a bowl at the end without a word.'] },
    { id: 'cash', label: 'Work a shift (for cash)', icon: 'yen', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], need: 'work', mins: 240, energy: -2, effect: 'cash', hard: true, lines: ['Four hours on your feet. The envelope at the end is thin and very welcome.', 'You learn which regular wants his glass cold and which wants it never mentioned.'] },
    { id: 'cook', label: 'Cook something', icon: 'food', at: ['PL-RES-KITCH'], mins: 60, yen: 300, meal: true, effect: 'train:hands', lines: ['Dal on the one free burner. The whole floor knows by the end.', 'A masala omelette, a little too much chilli, exactly right.', 'Rotis again. One is round. You take a photo of it for Mummy.'] },
    { id: 'run', label: 'Go for a run', icon: 'run', at: ['PL-HILL', 'PL-GATE', 'PL-TRACK'], mins: 45, energy: -1, effect: 'train:nerve', hard: true, lines: ['The last stretch takes everything you have and gives back a clear head.', 'You find a pace and keep it, past the vending machines and one very judgemental cat.'] },
    { id: 'browse', label: 'Browse the shelves', icon: 'book', at: ['PL-JIMBOCHO'], hours: { 'PL-JIMBOCHO': [600, 1140] }, mins: 60, energy: 0, effect: 'train:wit', lines: ['A second-hand economics book with someone’s furious pencil notes. You buy it for the notes.', 'You read a whole chapter standing up. The owner pretends not to mind.'] },
    { id: 'tools', label: 'Look at kitchen tools', icon: 'shop', at: ['PL-KAPPABASHI'], hours: { 'PL-KAPPABASHI': [600, 1080] }, mins: 60, energy: 0, effect: 'train:hands', lines: ['A wall of knives, each with a price that makes you put your hands in your pockets.', 'You find the exact tongs a certain bartender would approve of, and remember the price.'] },
    { id: 'bath', label: 'Have a bath', icon: 'bath', at: ['PL-SENTO'], hours: { 'PL-SENTO': [900, 1440] }, mins: 60, energy: 2, yen: 520, once: true, lines: ['Hot water up to your chin. An old man nods at you like you have passed a test.', 'The mural is Mount Fuji, a little cracked. You stay until your fingers wrinkle.'] },
    { id: 'konbini', label: 'Grab food', icon: 'food', at: ['PL-KONBINI'], mins: 15, yen: 600, meal: true, lines: ['Onigiri, a tea, a fried chicken you will regret by morning.', 'The clerk scans everything in one smooth motion and bows, very slightly, to your onigiri.'] },
    { id: 'coop', label: 'Eat at the coop', icon: 'food', at: ['PL-COOP'], hours: { 'PL-COOP': [660, 1140] }, weekdays: true, mins: 30, yen: 450, meal: true, lines: ['Curry rice on a plastic tray, eaten among a thousand students doing the same.', 'The coop’s cheapest set. It is honestly fine.'] },
    { id: 'eatery', label: 'Eat a set meal', icon: 'food', at: ['PL-EATERY'], mins: 40, yen: 850, meal: true, lines: ['Grilled mackerel, miso, rice. The owner refills your tea without looking.', 'A counter seat, a hot bowl, a television nobody watches.'] },
    { id: 'izakaya', label: 'Eat at the izakaya', icon: 'food', at: ['PL-IZAKAYA'], mins: 60, yen: 1800, meal: true, lines: ['Skewers and a loud table next to you that adopts you for one toast.', 'You order the one thing you can pronounce. It is excellent.'] },
    { id: 'croquette', label: 'Buy a croquette', icon: 'food', at: ['PL-PEARL'], hours: { 'PL-PEARL': [600, 1140] }, mins: 10, yen: 150, meal: true, lines: ['Hot from the fryer, wrapped in paper. Strangers nod at each other over them.'] },
    { id: 'nap', label: 'Take a nap', icon: 'nap', at: ['PL-RES-304'], hours: { 'PL-RES-304': [600, 1200] }, mins: 60, energy: 2, once: true, lines: ['You lie down for ten minutes. It is an hour. The pipes knock you awake.'] },
    { id: 'wander', label: 'Wander', icon: 'walk', at: ['PL-YANAKA', 'PL-PEARL', 'PL-PARK', 'PL-SHRINE', 'PL-KORAKUEN', 'PL-NISHI', 'PL-GATE'], mins: 40, energy: 1, once: true, effect: 'wander', lines: ['A cat on a wall watches you go by as if you owe it money.', 'You take a lane you have never taken. It ends at a tiny shrine and a vending machine.', 'A vending machine glows on an empty corner. You buy a can of something just for the company.'] },
    { id: 'coffee', label: 'Have a coffee', icon: 'coffee', at: ['PL-TAM-CAFE'], hours: { 'PL-TAM-CAFE': [480, 1020] }, mins: 40, energy: 1, yen: 480, once: true, lines: ['Koji slides the cup over with the handle exactly where your hand is. Mochi takes the next stool and supervises.', 'You get the window seat. The arcade goes by, one shopping bag at a time.', 'The coffee is strong enough to have opinions. You agree with most of them.'] },
    { id: 'pond', label: 'Sit by the pond', icon: 'wave', at: ['PL-KORAKUEN'], hours: { 'PL-KORAKUEN': [540, 1020] }, mins: 60, energy: 1, yen: 300, once: true, lines: ['Carp the size of small dogs drift past the stone lantern. Nobody is in a hurry here.', 'You count the bridges, lose count, and stop minding.'] },
    { id: 'steps', label: 'Sit on the evening steps', icon: 'walk', at: ['PL-YANAKA'], hours: { 'PL-YANAKA': [960, 1140] }, mins: 30, energy: 1, once: true, lines: ['The famous steps, the famous cats, the shopping street lighting up below. It earns its fame.'] },
    { id: 'fav-tora', favour: 'tora', label: 'Carry trays for Tora-san', icon: 'gift', at: ['PL-TORA'], hours: { 'PL-TORA': [300, 660] }, mins: 45, energy: -1, hard: true, lines: ['Tray after tray of cold, heavy tofu. Tora-san grunts once at the end, which is a medal.', 'Your forearms burn. He shows you how to carry from the hips without saying a single word.'] },
    { id: 'fav-ume', favour: 'ume', label: 'Hold a hem for Ume-san', icon: 'gift', at: ['PL-PEARL'], hours: { 'PL-PEARL': [600, 1110] }, mins: 30, energy: 0, lines: ['You hold a hem very still while Ume-san pins it and tells you about a man in 1971 who could not stand still either.', 'She hands you a thimble as a joke and then makes you use it.'] },
    { id: 'fav-genda', favour: 'genda', label: 'Help Mr. Genda sort parcels', icon: 'gift', at: ['PL-RES-LOBBY'], hours: { 'PL-RES-LOBBY': [480, 1230] }, mins: 30, energy: 0, lines: ['Parcels by floor, then by room, then by Mr. Genda’s private system that he does not explain.', 'He ticks his clipboard twice when you finish. You are fairly sure one tick was for you.'] },
    { id: 'fav-ihara', favour: 'ihara', label: 'Carry Mrs. Ihara’s buckets', icon: 'gift', at: ['PL-RES-LOBBY'], hours: { 'PL-RES-LOBBY': [420, 720] }, mins: 20, energy: 0, lines: ['Two buckets up two flights. She pays you in news about everyone in the building.'] },
    { id: 'fav-raghav', favour: 'raghav', label: 'Make chai with Raghav', icon: 'gift', at: ['PL-RES-KITCH'], hours: { 'PL-RES-KITCH': [1260, 1500] }, mins: 30, energy: 1, lines: ['Ginger, cardamom, an argument about sugar that neither of you means. The kitchenette smells like home.', 'He lets you strain it, which from Raghav is a promotion.'] },
    { id: 'fav-minh', favour: 'minh', label: 'Share your dal with Minh', icon: 'gift', at: ['PL-RES-KITCH'], hours: { 'PL-RES-KITCH': [1140, 1320] }, mins: 30, energy: 0, lines: ['Minh eats it in silence, then washes your pot without being asked.', 'He says it is too spicy and finishes it anyway.'] },
    { id: 'fav-koji', favour: 'koji', label: 'Wash glasses for Koji', icon: 'gift', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], mins: 30, energy: -1, hard: true, lines: ['Koji gives you a new nickname for every glass. None of them stick. All of them are terrible.', 'Hot water, cold glasses, Koji humming something from a drama.'] },
    { id: 'fav-sumire', favour: 'sumire', label: 'Pour Grandma Sumire’s tea', icon: 'gift', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], mins: 20, energy: 0, lines: ['She watches you pour, corrects your wrist, and lets you try again. The second cup passes.', 'She tells you a mahjong story with no ending and looks pleased when you ask for one.'] },
    { id: 'fav-hiro', favour: 'hiro', label: 'Go over notes with Hiro', icon: 'gift', at: ['PL-LIB', 'PL-COOP'], mins: 30, energy: 0, lines: ['Hiro asks one question, then four more very fast, then thanks you three times.', 'You explain one diagram and he explains a game you did not ask about. Fair trade.'] },
    { id: 'fav-priya', favour: 'priya', label: 'Help Priya clean her data', icon: 'gift', at: ['PL-COOP'], mins: 30, energy: -1, lines: ['Two columns, one typo, half an hour. Priya says something rude to the spreadsheet in Malayalam.'] },
    { id: 'fav-kapoors', favour: 'meena', rapName: 'The Kapoors', label: 'Fold napkins at Delhi Darbar', icon: 'gift', at: ['PL-NISHI'], mins: 40, energy: 0, lines: ['Meena-aunty shows you the fold once and then watches every single napkin.', 'Anand-uncle feeds you a samosa for each stack. You do not stop at one stack.'] },
    { id: 'read', label: 'Read a novel', icon: 'book', at: ['PL-RES-304', 'PL-LIB', 'PL-PARK', 'PL-KORAKUEN'], hours: { 'PL-LIB': [540, 1260], 'PL-PARK': [480, 1080], 'PL-KORAKUEN': [540, 1020] }, mins: 60, energy: 1, once: true, effect: 'train:wit', lines: ['A Japanese novel with a dictionary open beside it. Three pages an hour, and every one of them earned.', 'You read until the sentences start arriving in Japanese before English.', 'A short story about a man who misses his last train. You know the feeling.'] },
    { id: 'call', label: 'Call home', icon: 'phone', at: ['PL-RES-304'], hours: { 'PL-RES-304': [1080, 1380] }, mins: 30, energy: 1, once: true, effect: 'train:heart', lines: ['Mummy asks three questions and answers two of them herself. Papa just wants to see the room again.', 'Dadi is on speaker and makes you show her the view. It is a fire escape. She approves.', 'Diya steals the phone to tell you a story about school that takes twenty minutes and is worth it.'] },
    { id: 'wish', label: 'Make a wish', icon: 'wish', at: ['PL-SHRINE'], mins: 10, energy: 1, yen: 5, once: true, lines: ['A five-yen coin, two bows, two claps. You keep the wish to yourself, which is the point.', 'The rope bell is louder than you expect. A crow on the roof complains, and something in your chest unknots.'] },
    { id: 'wait', label: 'Wait a while', icon: 'hour', at: 'any', mins: 30, energy: 0, lines: ['You let half an hour go by and watch the street do its thing.'] },
    { id: 'sleep', label: 'Go to sleep', icon: 'bed', at: ['PL-RES-304'], after: 1260, effect: 'sleep', lines: ['You are asleep before you finish deciding to be.'] }
  ]
};
G.meetAs = { tanabe: 'the Student Office clerk', genda: 'the Residence manager', ihara: 'the housekeeper', raghav: 'an Indian PhD student', hiro: 'a nervous engineering student', minh: 'a quiet resident', rika: 'a sharp-eyed assistant', ono: 'a man in a dark suit', hamada: 'a coach with a stopwatch', natsu: 'a loud sprinter', miyu: 'a student with flyers', priya: 'a PhD student with folders', koji: 'the barista', sumire: 'an old woman at the mahjong table', tora: 'the tofu maker', ume: 'the alterations lady', anand: 'a booming host', meena: 'a woman at the till', amit: 'a young man in a polo shirt' };
G.packs = { // r2.1.5: pre-written texts (zero-call). Owner reviews claude/TEXT-PACKS.md; off until switched on in Menu. Each: id · why (thinking/unseen/plan/any) · when (am/pm/eve/late) · wx · dow (0 Sun..6 Sat) · cap (0 friendly, 1 flirty: needs her chat heat cap 1) · T/D minimum · t her bubbles · r three replies [Yash's line, her answer]. Every line must stay heat 0 in words (checked at build); slots: {planday}. r2.1.5b context: at (her map place now) · desc (words in her routine now) · after (minute) · notDow · knows (a side character Yash knows) · tamDays (days Yash has been to Tamayura) · notToday (not if he was at Tamayura or saw her today).
  airi: [
    { id: 'a-window', why: 'thinking', when: 'pm', at: 'PL-LIB', cap: 0, t: ['library, window seat', 'if you need me i am not available', 'unless it is important. or a little important'], r: [['Save me the seat next to it?', ['ehh it is not a reservation system', '…fine. saved. the librarian is terrifying, be quiet']], ['What are you reading?', ['a 1962 paperback with someone’s pressed leaf inside', 'i have so many questions for this stranger']], ['Did you eat, or is the onigiri still in your bag?', ['did i eat. that is my line', 'yes. one onigiri. it counts']]] },
    { id: 'a-rain', why: 'thinking', wx: 'rain', cap: 0, t: ['is it raining where you are', 'it is raining where i am', 'we are probably in the same rain. silly text. sending it anyway'], r: [['Not silly. Same rain.', ['ok good', 'i am keeping that one']], ['Umbrella status?', ['i have half an umbrella', 'the other half left in april']], ['Want me to bring you one?', ['no!! i mean. that is nice. no', 'i will run. i am fast in the rain']]] },
    { id: 'a-nine', why: 'thinking', when: 'eve', cap: 0, t: ['rewrote one sentence nine times', 'it is now worse', 'progress'], r: [['Read me the first version?', ['absolutely not', '…maybe in person. if you don’t make a face']], ['Bas, stop at ten. Ten is a good number.', ['that is terrible advice', 'i am doing it']], ['Which sentence?', ['the first one. it is always the first one', 'everything after it behaves because it is scared of the first one']]] },
    { id: 'a-morning', why: 'thinking', when: 'am', cap: 0, t: ['good morning!', 'that was a lot of exclamation', 'keeping it'], r: [['Good morning!', ['ok you did it too', 'we are even']], ['Morning. Did you actually sleep, or just lie near a book?', ['four hours and one very long dream about a library that never closed']], ['Up early for a Letters student.', ['rude', 'correct, but rude']]] },
    { id: 'a-cats', why: 'thinking', when: 'pm', dow: 0, desc: 'yanaka', cap: 0, t: ['yanaka cats today: 4', 'cats that let me pet them: 1', 'a good day'], r: [['Which one?', ['the orange one by the steps', 'he has the face of a disappointed professor. i love him']], ['Only one? Arre, I’d have bribed them.', ['one is a perfect score in yanaka', 'you don’t understand cats']], ['Photo or it didn’t happen.', ['[photo: an orange cat on a stone step, unimpressed]', 'this is him. he says hi. he doesn’t']]] },
    { id: 'a-late', why: 'thinking', when: 'late', cap: 0, t: ['are you awake', 'don’t answer if you are asleep obviously', 'that is not how phones work. ignore me'], r: [['Awake. Studying, technically. What’s up?', ['nothing! nothing is up', 'i couldn’t sleep and yours was the first name']], ['Go to sleep, Airi.', ['you go to sleep', '…ok. goodnight. really']], ['Awake. Tell me something.', ['kasuga is so quiet i can hear the vending machine across the street', 'that is it. that is the something']]] },
    { id: 'a-week', why: 'unseen', cap: 0, t: ['hi', 'it has been a week i think', 'not counting. just saying hi'], r: [['Hi. I was going to text you.', ['you were going to', 'ok. i believe you. a little']], ['Coffee this week?', ['yes', 'i mean let me check', 'yes. ask me properly when you see me, so it counts']], ['Sorry. Classes ate me alive.', ['it’s fine!', 'it is fine. tell me one thing that happened']]] },
    { id: 'a-poem', why: 'unseen', dow: 3, after: 960, cap: 0, t: ['the club made me read a poem out loud today', 'i survived', 'you would have laughed. in a nice way. i hope'], r: [['I’d have clapped. Indian-wedding loudly.', ['please never do that', 'but thank you']], ['Whose poem?', ['mine. that is the terrible part', 'well. the brave part']], ['I want to hear it.', ['no', 'not yet', 'that is different from no']]] },
    { id: 'a-plan', why: 'plan', cap: 0, t: ['still on for {planday}?', 'not checking because i think you forgot', 'checking because i want to know'], r: [['Wouldn’t miss it.', ['ok', 'good. i am writing it in pen']], ['Yes. Should I bring chai? I’m bringing chai.', ['chai is allowed. so are you. on time. ish']], ['Is it okay if it’s short?', ['short is fine', 'short is still on purpose']]] },
    { id: 'a-clever', why: 'thinking', when: 'eve', cap: 1, T: 1, D: 2, t: ['i was going to text you something clever', 'i forgot it', 'i was thinking about you instead, which is not clever'], r: [['Clever is overrated, yaar.', ['that is what clever people say', '…thank you']], ['What were you thinking?', ['that is private', 'good private. mostly']], ['I think about you too.', ['oh', 'ok i am putting my phone face down now', 'picking it back up. hi']]] },
    { id: 'a-umbrella', why: 'thinking', when: 'eve', wx: 'rain', cap: 1, T: 1, D: 2, t: ['i saw two people sharing one umbrella and i was jealous of the umbrella', 'that came out wrong', 'i am leaving it'], r: [['Next time, share mine.', ['…ok', 'you said it. it counts']], ['Jealous of an umbrella?', ['it gets to be useful', 'that is the whole explanation. i stand by it']], ['That came out exactly right.', ['you are impossible', 'goodnight. not really. goodnight']]] }
  ],
  mio: [
    { id: 'm-closed', why: 'thinking', when: 'late', notDow: [2], tamDays: 3, notToday: true, cap: 0, t: ['closed', 'feet dead', 'you didn’t come in today. not a complaint. a statement'], r: [['Tomorrow. Save me a stool.', ['stools aren’t saved', 'the end one. don’t tell koji']], ['How was the rush?', ['two spilled glasses and one man who cried at the mackerel', 'it was good mackerel']], ['Go to sleep, Mio. Feet up first.', ['don’t tell me what to do', 'going']]] },
    { id: 'm-fish', why: 'thinking', when: 'late', notDow: [2], cap: 0, t: ['supplier sent the wrong fish', 'i have named him', 'you will not be told the name'], r: [['Is it Koji?', ['…that is actually good', 'don’t tell him']], ['Want help with tomorrow’s menu?', ['no', 'but tell me honestly if "mystery fish" sounds good']], ['Poor supplier.', ['poor me. i had to gut it']]] },
    { id: 'm-chai', why: 'thinking', when: 'late', cap: 0, t: ['chai-boy', 'how much cardamom', 'for a pot. asking for a regular. not for me'], r: [['Four pods, crushed. Mummy’s rule, non-negotiable.', ['four. ok', 'if it’s bad i’m telling everyone it’s your recipe']], ['I could come and make it.', ['you could', '…not tonight. i’ll text']], ['It’s for you, isn’t it?', ['shut up', 'it’s for me']]] },
    { id: 'm-stool', why: 'unseen', T: 1, tamDays: 4, knows: 'koji', cap: 0, t: ['mochi sat on your stool all week', 'she’s not waiting for you', 'she’s a cat. it’s a stool'], r: [['I’ll come by soon.', ['soon isn’t a time', 'pick a time. then come at it']], ['Tell her I’m sorry.', ['tell her yourself. she judges in person']], ['Only Mochi noticed?', ['…don’t push it', 'not only mochi']]] },
    { id: 'm-osaka', why: 'unseen', T: 1, knows: 'sumire', cap: 0, t: ['grandma asked about you', 'i said you moved to osaka', 'kidding. she wants to play you at mahjong'], r: [['Tell her I’ve been practising. (I have not been practising.)', ['you’re not', 'she’ll take your lunch money']], ['Did you miss me too?', ['grandma did', '…fine. a bit']], ['Osaka? Really?', ['first city i thought of', 'she didn’t believe me either']]] },
    { id: 'm-tuesday', why: 'thinking', dow: 2, cap: 0, t: ['day off', 'i have done nothing for three hours', 'this is horrible. how do people do this'], r: [['Want company doing nothing?', ['you’d talk', '…you can talk a bit']], ['Read something. Or sleep. Sleep is allowed on a day off.', ['i read the BANNED board. twice', 'it’s a good board']], ['Go for a walk. Asagaya’s nice.', ['i’ve seen asagaya', '…fine. walking. happy?']]] },
    { id: 'm-plan', why: 'plan', cap: 0, t: ['{planday}', 'still happening', 'don’t be late. i will be later'], r: [['Wouldn’t miss it.', ['you would. you won’t']], ['Need me to bring anything?', ['your hands. there are always dishes']], ['I’ll be early.', ['then you wait. good for you']]] },
    { id: 'm-koji', why: 'thinking', when: 'late', cap: 1, T: 1, D: 2, t: ['koji says i smile when i read your texts', 'koji is wrong', 'koji is fired'], r: [['Koji’s my favourite.', ['traitor', 'both of you']], ['Smile more, then.', ['no', '…maybe at you. once']], ['Is he wrong?', ['…shut up, chai-boy']]] },
    { id: 'm-till', why: 'thinking', when: 'late', cap: 1, T: 1, D: 2, t: ['counted the till twice', 'kept losing count', 'your fault. don’t ask how'], r: [['Arre, how is it my fault?', ['i said don’t ask', 'you were in my head. happy?']], ['Want me to come and count it?', ['you’d lose count too', 'probably for the same reason']], ['Sorry. Not sorry.', ['go to sleep, chai-boy', 'i’m counting it a third time']]] }
  ]
};
G.props = { mochi: { name: 'Mochi', places: ['PL-TAM-CAFE', 'PL-TAM-BAR'], note: 'the heavy, coffee-coloured shop cat who judges everyone' } };
G.sideLife = {
  raghav: [[1, 'lab inductions all week; has quietly adopted you as a project'], [31, 'Golden Week in the lab anyway; his mother keeps raising marriage, he keeps changing the subject'], [62, 'rainy season: the chai thermos goes everywhere; a conference abstract is due'], [123, 'Obon quiet: cooks rajma for whoever is left in the building'], [184, 'thesis chapter crunch; sleeps at the lab twice a week']],
  hiro: [[2, 'rehearses sentences before speaking to anyone'], [20, 'found a retro game club; wants you to come and is too shy to ask'], [45, 'first lab report came back covered in red; says it is fine'], [62, 'carries a second umbrella in case someone needs one'], [123, 'summer workshop placement; sends photos of machines'], [184, 'has now spoken to a girl at the game club, twice']],
  priya: [[1, 'her thesis data refuses to behave, so she refuses harder'], [31, 'homesick for Kerala mangoes and pretending otherwise'], [123, 'planning an Onam sadhya for twelve in a kitchen built for two'], [154, 'committee meeting looming; folders everywhere']],
  koji: [[1, 'trying out nicknames for the new regulars; none have stuck yet'], [31, 'learning latte art from videos; the hearts look like potatoes'], [62, 'knows who is dating whom in the arcade, at full volume'], [123, 'has volunteered for every festival stall']],
  sumire: [[1, 'her mahjong table is on a winning streak'], [62, 'the damp gets into her knees; she will not admit it'], [123, 'runs the Tanabata wish tree like a general']],
  genda: [[1, 'a new laminated notice every few days'], [62, 'umbrella-stand rules, strictly enforced']],
  ihara: [[1, 'feeds the new residents without comment'], [62, 'drying racks in every corner; at war with mildew']],
  tanabe: [[2, 'orientation season: drowning in forms, politely'], [62, 'a new version of a MEXT form; quietly thrilled about it']],
  minh: [[1, 'studies late with his door half open; says yes to everything, politely']],
  ume: [[1, 'hemming spring uniforms, pins in her mouth while she talks'], [123, 'yukata season: a queue outside her curtain']],
  tora: [[1, 'up at four for the tofu; baseball on the radio all day']],
  natsu: [[1, 'pre-season training; wants everyone at every meet']], hamada: [[1, 'new season; grunts at split times']],
  rika: [[6, 'drafting her own paper; rewrites the abstract every night']], miyu: [[1, 'recruiting for the literature club; drags people in by the sleeve']],
  anand: [[1, 'Sunday thali at Delhi Darbar feeds half of Nishi-Kasai'], [154, 'Namaste India preparations have taken over the kitchen']],
  meena: [[1, 'keeps the books and an eye on everyone'], [154, 'matchmaking for Amit, discreetly and constantly']],
  amit: [[1, 'job hunting; the interviews go worse than the Japanese'], [184, 'a second-round interview; nervous, gelled']] };
G.planAliases = { /* r2.9: other names people use for a place, read by E.placeNamed (typed moves, @PLAN where=, plans); map pin names and place names are read too */
  'PL-GATE': ['gate', 'Akamon gate', 'main gate'],
  'PL-LIB': ['library', 'the stacks'],
  'PL-TAM-CAFE': ['Tamayura', 'Tamayura cafe', 'Tamayura café', 'the café', 'the cafe'],
  'PL-TAM-BAR': ['Tamayura bar', 'the bar'],
  'PL-TAM-BACK': ['Closing Table'],
  'PL-RES-304': ['my room', 'room 304', '304', 'home'],
  'PL-RES-305': ["Raghav's room", 'room 305'],
  'PL-RES-KITCH': ['kitchen', 'shared kitchen'],
  'PL-RES-LOBBY': ['lobby'],
  'PL-KONBINI': ['konbini', 'convenience store', 'the 7-Eleven'],
  'PL-EATERY': ['set-meal shop', 'set meal shop', 'teishoku place'],
  'PL-ISO': ['student office', 'international student office', 'ISO'],
  'PL-ECON1': ['Econ 1', 'economics building'],
  'PL-STATION': ['station', 'the train station'],
  'PL-SENTO': ['bathhouse', 'sento'],
  'PL-TRACK': ['track', 'the track', 'athletics ground']
};
G.questOutcomes = { 'Q-AIRI-1': { step: 5, words: ['delayed', 'partial', 'full'], with: ['airi', 'mio'], bridge: 3, full: 55, partial: 40 } };
/* r2.6.0 (owner: no writer facts): quest steps that follow from what the game already records. if: friction (hers reaches 20, or he made it right today) · mended (he made it right with her today, in a later scene than the last step) · knowsOther (she knows of another of his romances) · planKept (a plan with her kept) · dayAfter (a scene with her on a later day than the last step) · watcher (that person, in the scene with her, suspects or knows). fear: what it does to her fear arc */
G.milestones = [
  { q: 'Q-MIO-3', n: 1, who: 'mio', if: 'friction', fear: 'touched' },
  { q: 'Q-MIO-3', n: 2, who: 'mio', if: 'mended', fear: 'answered' },
  { q: 'Q-AIRI-2', n: 1, who: 'airi', if: 'knowsOther', fear: 'touched' },
  { q: 'Q-AIRI-2', n: 2, who: 'airi', if: 'planKept' },
  { q: 'Q-AIRI-2', n: 3, who: 'airi', if: 'dayAfter', fear: 'answered' },
  { q: 'Q-AKARI-3', n: 1, who: 'akari', if: 'watcher', watcher: 'rika' }
];
G.avoids = { airi: { places: /^PL-TAM/, quest: 'Q-AIRI-1', after: { full: 'all', partial: { places: ['PL-TAM-CAFE'], slots: ['M', 'A'] }, delayed: 'none' } } };
G.lifeUntil = { tora: 85 };
G.approxAge = ['ihara', 'tanabe']; // canon gives "~58", "~35"
G.allies = ['raghav', 'hiro', 'genda', 'ihara', 'tanabe', 'minh', 'sumire', 'koji', 'ume', 'tora', 'kapoors', 'priya'];
G.pairs = { 'airi|mio': [2, 'wounded', 2], 'mio|saki': [0, 'rival on sight', 2], 'airi|akari': [1, 'idol', 0], 'airi|kaede': [5, 'family', 0], 'mio|kaede': [3, 'warm', 0], 'mio|akari': [1, 'bartender/regular', 0], 'saki|haruka': [1, 'funds the club', 0], 'akari|haruka': [1, 'rank, fear', 1], 'mio|haruka': [0, 'wary', 0], 'airi|saki': [0, 'unmet', 0], 'airi|haruka': [0, 'unmet', 0], 'saki|akari': [0, 'unmet', 0], 'saki|kaede': [0, 'unmet', 0], 'akari|kaede': [0, 'unmet', 0], 'haruka|kaede': [0, 'unmet', 0] };
G.stances = { S0: 'unaware of others', S1: 'aware', S2: 'open in principle', S3: 'opened (acted on it)', S4: 'active' };
G.statWords = {
  T: ['guarded stranger', 'polite acquaintance', 'friend; shares small truths', 'confidant; near a fear', 'lets him see failure', 'takes risks for him'],
  D: ['nothing', 'notices him', 'charged; looks, flirts', 'wants; may initiate', 'hungry', 'consuming (still her choice)'],
  R: ['dismissive', 'neutral', 'regards him', 'admires something real', 'defers on her own ground', 'treats him as an equal'],
  X: ['none', 'spark: teasing friction', 'friction: sharp, competitive', 'hurt: visible injury', 'strain: intimacy blocked', 'rupture: only repair possible']
};
/* Read the room (EN-21): qualitative only, composed by engine */
G.room = {
  T: ['keeps something between you: a counter, a bag, a polite distance', 'polite, answers what you ask and no more', 'meets your eyes easily; hands you things without thinking', 'lets a small true thing slip and doesn\'t take it back', 'lets you see her get something wrong', 'stands where she\'d take a hit for you'],
  D: ['nothing in the air you could point to', 'her glance lands on you a beat longer than it needs to', 'she is aware exactly where your hands are', 'her body leans in before her words do', 'she is holding very still, which is not calm', 'the air between you has weight'],
  X: ['', 'a teasing edge, quick to bite back', 'something sharp under every second sentence', 'she steers around one subject every time it gets near', 'short answers; the door is shut for now', 'nothing gets in except a real repair']
};

/* ---------- Arc A events (31 §3). brief = safe hook; never spine text ---------- */
const EV = (o) => Object.assign({ slot: null, force: false, hidden: false, who: [], needs: 'true', never: '', sets: [], quest: null, enters: null }, o);
G.events = [
  EV({ id: 'A-00', from: 1, to: 1, slot: 'M', force: true, place: 'PL-TRAIN', who: [], title: 'Hold Baggage',
    brief: 'Prologue on the Skyliner from the airport: the dabba on Yash\'s lap, Raghav\'s "survival folder" open on his phone, Mummy\'s messages stacking, Tokyo flowing by. The player chooses a Knack. Close as the train slows: the city bigger than the map.',
    fixedMenu: [['heart', '[Heart] Reread the letter Dadi dictated and Mummy folded into the dabba.'], ['wit', '[Wit] Rehearse your self-introduction in Japanese. With jokes, which is the mistake.'], ['hands', '[Hands] Check each of the dabba\'s seven compartments against Mummy\'s labels.'], ['nerve', '[Nerve] Close the folder, look out the window, and decide not to apologise before noon.']],
    never: 'a stat dump' }),
  EV({ id: 'A-01', from: 1, to: 1, slot: 'A', force: true, place: 'PL-RES-LOBBY', who: ['genda', 'ihara', 'kanzaki'], title: 'Rules Are Rules',
    brief: 'The sign over the door reads HONGO-TACHIBANA. Genda with clipboard and flashlight, the rules sheet, keys, the lease. A courteous man in a tidy suit with unusually clean hands is finishing a quiet word with Genda; Genda stiffens; the man nods to Yash as if he knew him, and leaves (a plant only, never explained). Branches: charm Genda; sign and unpack; carry a box for Genda (reading the lease closely is a page button). Raghav knocks at the end: dry welcome, "I\'ll take you to eat".',
    sets: ['C01', 'K-GLIMPSE'], never: 'explaining the man; naming him' }),
  EV({ id: 'A-02', from: 1, to: 1, slot: 'E', place: 'PL-RES-304', title: 'First Evening', hub: true,
    brief: 'Evening hub. Offer: Raghav\'s welcome dinner at Delhi Darbar (the Kapoors; Raghav pays); cook first dinner on the one-burner kitchenette (Mrs. Ihara watching, Hiro texts); walk Hongo and Yanaka at dusk; call home (Mummy\'s plate; Diya\'s deduction). Raghav may ask "Did you read the back?": only honest answers about what Yash did.',
    plan: { day: 19, slot: 'E', who: 'raghav', where: 'PL-RES-KITCH', what: 'you cook for Raghav' } }),
  EV({ id: 'A-03', from: 2, to: 2, slot: 'M', at: 540, force: true, place: 'PL-ISO', who: ['tanabe', 'hiro'], title: 'Orientation',
    brief: 'International Student Office: forms, stamps, a survival lecture. Tanabe ("That would need a stamp"); Hiro with a laminated map and a stammer. The handbook\'s section on outside activities (permission needed) is in a font that wants to be skimmed. Branches: ask Tanabe a real question, befriend Hiro, skip to explore (reading the handbook is a page button).', never: 'a lecture' }),
  EV({ id: 'A-04', from: 2, to: 2, slot: 'A', force: true, place: 'PL-GATE', who: ['airi'], enters: 'airi', title: 'The Welcome Desk',
    brief: 'A spring shower; the Letters volunteers\' welcome tent. Yash is lost; his dabba falls open on the pavement and cardamom and cumin stop three people. A young woman with an open-book pendant and a clipboard of maps laughs, then kneels to help. She\'s on her break; her friend Miyu is calling her back. She offers to walk him to Economics 1. Live question: does he let her? She does not mention Tamayura; she avoids the direction of Asagaya if Suginami comes up.',
    never: 'the pod, palm, umbrella or blush-to-pink images' }),
  EV({ id: 'A-06', alsoQuest: [['Q-MIO-1', 1]], from: 3, to: 12, place: 'PL-TAM-CAFE', who: ['mio', 'sumire', 'koji'], enters: 'mio', title: 'Tamayura, First Visit', needs: 'dow!=2', mapHook: 'A café in Asagaya: Tamayura', /* r2.10.1: reachable from the map, not only from a morning hub */
    hook: 'Koji\'s flyer / Raghav\'s tip: the only decent coffee in Suginami, run by a woman who insults you',
    brief: 'The BANNED chalkboard, Mochi on the best stool, honey-coloured light. Mio\'s first look at Yash is an invoice. On the shelf behind the bar, a mug hand-lettered AI, dusted weekly, never used (Mio notices him noticing). Live question: who holds ground? Branches: order chai and critique her ratio; make the chai himself; ask about the mug (she shuts it); quietly help Koji with a rush.',
    never: 'Mio explaining the rift', quest: ['Q-AIRI-1', 1] }),
  EV({ id: 'A-07', quest: ['Q-AKARI-1', 1], from: 6, to: 6, slot: 'M', force: true, place: 'PL-ECON1', who: ['akari', 'rika'], enters: 'akari', title: 'First Seminar',
    brief: 'Japanese Economic History; the syllabus marked in red. Introductions: Yash must say who he is. Akari asks a precise question about postwar industrial groups that has no safe answer. Branches: bluff; admit he doesn\'t know and say what he\'d read; argue with what he does know; ask her to clarify the premise. Rika notes who looks at whom.',
    never: 'the "scholarship itself" line or the Pink City joke' }),
  EV({ id: 'A-08', from: 9, to: 23, slot: 'A', place: 'PL-ECON1', who: ['akari', 'rika'], title: 'Office Hours', needs: 'dow==4 && met.akari',
    hook: 'Fujisawa-sensei\'s office hours, the red door', brief: 'The red door ajar; Rika in the corridor; the pen uncapped. A question about his paper; she mentions in passing that she doesn\'t take meetings after five on Thursdays. Branches: push his thesis; ask about her research; mention the permission rule; fumble.', repeat: true }),
  EV({ id: 'A-09', quest: ['Q-AKARI-1', 2], from: 9, to: 30, slot: 'N', place: 'PL-TAM-BAR', who: ['akari', 'mio'], title: 'Red Pen at the Bar', needs: 'dow==4 && flag.tamVisited && met.akari && !flag.AKARI-SECRET',
    hook: 'Tamayura on a Thursday night',
    brief: 'At the end of the bar, a woman in a grey coat with a red pen she isn\'t using: Fujisawa-sensei. Mio calls her "Red Pen" and serves her sake without a word. Neither reacts for exactly one second. Live question: what does he do with a secret he didn\'t ask for? Branches: pretend not to know; greet her formally (costs her cover); sit two stools away and order chai; leave quietly; tease (a mistake). Mio does not know she is a professor.',
    sets: ['AKARI-SECRET'] }),
  EV({ id: 'A-09b', from: 10, to: 10, slot: 'E', force: true, place: 'PL-FOUND', who: ['okabe', 'genda', 'minh'], title: 'Foundation Tea',
    brief: 'A welcome tea. Prof. Okabe, avuncular: "Please call me sensei-ji." A pile of forms including the Resident Conduct Acknowledgement (clause 14). "If anything troubles you, come to me directly; it\'s a family." Residents at a table: Minh, polite as armour. Branches: sign at once; befriend Minh (reading the form first is a page button). Okabe\'s signature is on everything.',
    sets: ['C07', 'K-OKABE'], never: 'making Okabe sinister' }),
  EV({ id: 'A-10', from: 11, to: 19, place: 'PL-YANAKA', who: ['airi'], title: "Airi's Sunday", needs: 'met.airi && (dow==6||dow==0)',
    hook: 'Airi texts: a bookshop or a cat lane, her choice',
    brief: 'Saturday Jimbocho or Sunday Yanaka lanes after her ryokan morning. She\'s brave in bursts, hand to her mouth when she\'s said too much; talks about what she writes; not about Tamayura. Live question: the first charged moment: will she step closer, will he? A kiss may happen only if the gate allows it; if it doesn\'t, quiet is a good scene.', never: 'a script; let her not be ready' }),
  EV({ id: 'A-11', from: 13, to: 17, place: 'PL-RES-LOBBY', who: ['genda', 'minh', 'raghav'], title: 'Clause Nine',
    hook: 'a notice slid under every door at the Residence',
    brief: 'A notice under every door: complaints go through the office. Minh asks for help with an envelope he can\'t read: his heater has been broken six weeks, he complained, and today he got a conduct warning. Branches: ask Genda why; ask Raghav what pattern this fits; tell Minh to wait it out.' }),
  EV({ id: 'A-12', from: 14, to: 30, place: 'PL-RES-305', who: ['raghav'], title: 'The Spreadsheet', needs: 'day==14 || rap.raghav>=1',
    hook: 'Raghav, a laptop he angles away',
    brief: 'After testing him, Raghav shows a spreadsheet: fourteen names, dates, a column called "stated reason". One row has no name. "I can\'t delete that one." Branches: join his quiet watching; ask what he wants done; bring food and don\'t ask; leave the nameless row alone.',
    sets: ['C06', 'C07'], never: 'naming the nameless row' }),
  EV({ id: 'A-13', from: 13, to: 24, place: 'PL-TAM-BAR', who: ['mio', 'koji'], title: 'The Stamp', needs: 'flag.tamVisited && dow!=2',
    hook: 'Tamayura; Koji hands you the day\'s post to put on the bar',
    brief: 'A registered envelope for Mio with a stamp on the back flap. At the same moment Yash\'s rent receipt slips out of his wallet. The two stamps sit side by side, the same. Live question: he\'s seen it; does he say? Branches: ask Mio plainly; ask Raghav later; say nothing and keep looking; drop the receipt on the bar with a joke. Mio is private about the letter.',
    sets: ['C03', 'C04'], never: 'a briefing; one face going blank' }),
  EV({ id: 'A-14', from: 20, to: 26, place: 'PL-TAM-BACK', who: ['airi', 'mio', 'sumire'], title: 'The Wake', questOnPlay: true, alsoQuest: [['Q-MIO-2', 1]], needs: 'met.airi && met.mio && (rel.airi.T>=2 || rel.mio.T>=1)',
    hook: 'a bridge between Airi and Tamayura, if you dare build one',
    brief: 'The rift is the centre of Tamayura\'s silence. Paths: bring Airi to Tamayura (needs her yes; she may stop at the door); get Mio to Airi (she may refuse). The encounter is carried by objects (the lettered mug, an unsent message draft, whatever each kept), never a recap. Nobody explains. At most one hard sentence each. The page fixes the outcome (below); write toward it.',
    never: 'the towel, counting months, the flinch, "Worse", the purin', quest: ['Q-AIRI-1', 4] }),
  EV({ id: 'A-15', from: 18, to: 18, slot: 'A', place: 'PL-TRACK', who: ['saki', 'natsu', 'hamada', 'fence'], enters: 'saki', title: 'The Lane', force: true,
    brief: 'Natsu recruits Yash as a pacer because a runner didn\'t turn up; he has a sprinter-bowler\'s build and no idea. Saki dares him to run a hundred with her at "seventy percent"; she is very polite about passing him. At the fence a woman in a grey coat is watching him, not the race. Branches: take the dare; admit his limit and run anyway; walk up to the woman at the fence; ask Saki about the stopwatch. A standing Sunday run may become a plan.',
    sets: ['FENCE-SEEN'], quest: ['Q-SAKI-1', 1], never: 'lane four, decorative white lines, the scarf, the hand between the shoulder blades' }),
  EV({ id: 'A-16', from: 19, to: 19, slot: 'E', place: 'PL-RES-KITCH', who: ['raghav', 'hiro', 'ihara', 'genda'], title: 'Cooking Disaster',
    hook: 'the dinner you promised Raghav', brief: 'Pure fun. The promised dish, the one-burner, the rotis. A smoke alarm; Genda\'s flashlight at 21:00; Mrs. Ihara saves dinner with rice and no comment. Branches: commit to the rotis; switch to dal and rice; salvage (Hands 2+); charm Genda.', never: 'romance' }),
  EV({ id: 'A-17', from: 24, to: 24, slot: 'E', place: 'PL-TAM-BAR', who: ['ren', 'mio', 'sumire', 'koji'], title: 'The Offer', hidden: true,
    hook: 'Tamayura on a Friday evening',
    brief: 'Ren Kimura, smooth, first names, a glossy folder, a smile that has never been told no: the developer\'s offer for Tamayura, deadline 30 April. Mio\'s jaw has her whole opinion. Yash is present; Mio hates being rescued. Branches: stay and say nothing; defuse with a joke; stand with her without speaking for her; get Sumire into the room.',
    offscreen: 'a guy in a good suit came in with an offer for Tamayura!! Mio threw the folder in the bin. then took it out again.', offFrom: 'koji', quest: ['Q-MIO-1', 2] }),
  EV({ id: 'A-18', from: 19, to: 30, place: 'PL-YANAKA', who: ['kaede'], enters: 'kaede', title: 'Yanaka, By Name', needs: 'met.airi && (dow==0 || day>=26)',
    hook: 'Yanaka on a Sunday: wagashi, or Airi\'s invitation to tea',
    brief: 'Either Airi invites him to tea (if she has chosen to), or he is buying wagashi in Yanaka and a woman in indigo with a lacquered hairpin asks, with perfect courtesy, whether he is the one who reads the backs of things. She has been told; she notices; she uses his name correctly the first time. Branches: be honest; be charming; ask about the inn; notice the stained roof tarp. Airi\'s reaction if present: formal, over-prepared.',
    never: 'intimacy; Kaede as a mother figure to Yash', quest: ['Q-KAEDE-1', 1] }),
  EV({ id: 'A-19', from: 22, to: 22, slot: 'A', force: true, place: 'PL-ADMIN', who: ['haruka', 'ono', 'okabe'], enters: 'haruka', title: "The Principal's Tea",
    brief: 'The Principal\'s welcome for scholarship students: crisp, British-inflected, unexpectedly funny. Ono at her elbow. Okabe at the edge, smiling at her; she isn\'t smiling at him. She asks each student one question. A glimpse only. Branches: answer carefully; ask her a real question; stay in the crowd; one dry line.',
    never: 'a power play', quest: ['Q-HARUKA-1', 1] }),
  EV({ id: 'A-20', from: 29, to: 29, slot: 'A', place: 'PL-PEARL', who: ['ume', 'tora', 'koji', 'mio'], title: 'Showa Day',
    hook: 'the arcade\'s holiday sale', brief: 'Shutters up, a rare crowd; Tamayura has a stall. Fun, busy, public; everyone Yash has met is somewhere. The Wake may arrive by accident here if it hasn\'t happened. Branches: work the stall; carry for Ume-san; watch Mio work; wander.' }),
  EV({ id: 'A-21', from: 29, to: 29, slot: 'N', place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'ume', 'tora', 'koji'], title: 'The Closing Table', needs: 'met.mio',
    hook: 'the Closing Table, the night before Mio answers',
    brief: 'The back room, the felt table, Sumire presiding. Mio will answer the offer tomorrow. The holdouts talk; the table decides nothing; Mio decides (refuse by default; sign or stall only if trust was damaged). Branches: cook for the table; listen; stay after. Yash can inform, not decide.', quest: ['Q-MIO-1', 3] }),
  EV({ id: 'A-22', from: 27, to: 28, place: 'PL-RES-LOBBY', who: ['minh', 'raghav', 'genda'], title: 'Minh',
    hook: 'something under Minh\'s door', brief: 'Minh receives an eviction notice, the fifteenth. Raghav\'s face; Genda\'s flashlight; Minh\'s quiet. Branches: help Minh reply; ask Raghav what comes next; ask Genda directly; tell the Kapoors (a place for Minh).' }),
  EV({ id: 'A-23', from: 30, to: 30, slot: 'A', place: 'PL-PEARL', who: ['ren', 'mio', 'sumire', 'ume'], title: 'Thirty April',
    hook: 'Ren is coming back at five', brief: 'Ren returns at five. Mio refuses (or doesn\'t, per what she decided). The smile that has never been told no learns a new face. Sumire sets a tile down like a decision. Ume-san lifts her shutter and keeps it up. Branches: watch; stand near Mio; follow Ren out; ask Ren one plain question.',
    offscreen: 'ren came. I answered him. come eat.', offFrom: 'mio', offNeeds: 'met.mio' }),
  EV({ id: 'A-24', from: 30, to: 30, slot: 'N', force: true, place: 'PL-TAM-BACK', who: ['raghav', 'mio', 'sumire'], title: 'The Match', closesArc: true,
    brief: 'The Closing Table covered in paper: Raghav\'s spreadsheet, Yash\'s lease and receipt, Mio\'s envelope, the Foundation notice. Two stamps. A name over a door: Hongo-Tachibana. Raghav\'s face going blank; Mio\'s silence; Sumire sets a tile down: "So it isn\'t a landlord." If Yash hasn\'t gathered the pieces, Raghav made the match and Yash learns it by message; fewer options; the reversal still lands. Decision: take it to the police (Ume-san keeps a detective\'s card); go to Okabe politely; keep it quiet and keep looking; ask Mio what she wants; take it to the Principal\'s office through Tanabe. This closes Arc A.',
    sets: ['C03', 'C04', 'C06', 'C07', 'C08-ARC-B-OPEN'], decisions: [
      ['police', 'Take it to the police'], ['okabe', 'Speak to Prof. Okabe'],
      ['quiet', 'Keep it quiet and keep looking'], ['mio', 'Ask Mio what she wants'],
      ['principal', 'Bring it to Tanabe']
    ] }),
  /* ---------- Arc B, May (32 §B; r2). Days: May 1 = 31 … May 31 = 61 ---------- */
  EV({ id: 'B-01', from: 31, to: 34, place: 'PL-RES-304', title: 'Golden Week', hub: true,
    brief: 'First hub of May: the offer lapsed, so the pressure changes shape. A notice arrives (see the director note for which one, from what Yash chose at the Closing Table). Golden Week: the city on holiday, crowds everywhere, the arcade holding its breath. Offer: a Kamakura day trip (with Airi if she would come, or with Hiro); a Tamayura marathon (busy, useful, Mio watching); digging at the Residence (what is Genda nervous about?); Yanaka and Nezu. A notice is a piece of paper and a face, never a briefing.' }),
  EV({ id: 'B-01k', fee: 2000, from: 31, to: 36, place: 'PL-KAMAKURA', title: 'Kamakura', who: [], needs: 'dow==0 || dow==6 || day>=34',
    hook: 'a Golden Week day trip to Kamakura (about ¥2,000 return; the whole slot)',
    brief: 'A day trip in Golden Week crowds: the Great Buddha, Komachi-dori, the sea, a bamboo garden. Whoever came with him (Airi if invited and willing, or Hiro) is the point; the place is the texture. Trains cost about ¥2,000 return (the page charges it). Something small and specific is noticed. The live question belongs to the company he keeps.', never: 'a travel guide; listing sights' }),
  EV({ id: 'B-02', from: 35, to: 35, place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'koji'], title: "Mio's Birthday", needs: 'met.mio && rel.mio.T>=1',
    hook: 'Mio\'s birthday (Tamayura closed; she has said no party)',
    ping: { day: 33, from: 'koji', text: 'Tuesday is Mio\'s birthday. She says NO PARTY. So: not a party. 7pm, back room. Bring nothing she can return. Do not tell her I told you. (She knows I told you.)', needs: 'met.mio && rel.mio.T>=1' },
    brief: 'Tuesday 5 May, Tamayura closed, Mio turns 23 and has refused a party; Koji and Sumire have conspired anyway. She hates gifts she can\'t verify (no flowers, nothing "cute", never a tip). The question for Yash: what does he give that isn\'t a gift? Quiet, warm, funny, sometimes charged. She orders first, then softens if she softens at all. Her fear (second-best, the fun one) sits close to the surface on a birthday.', never: 'a speech; a surprise party that works perfectly', quest: ['Q-MIO-4', 1],
    offscreen: 'there was no party. there was cake. you missed nothing.', offFrom: 'mio', offNeeds: 'met.mio && rel.mio.T>=1' }),
  EV({ id: 'B-03', from: 39, to: 40, slot: 'N', place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'ume', 'tora', 'koji'], title: 'The Association', mapHook: true, needs: 'met.mio',
    hook: 'the holdouts meet at the Closing Table', quest: ['Q-MIO-1', 4],
    brief: 'After closing, the holdouts organise: Ume-san, Tora-san, Mio, Sumire, Koji (and Anand Kapoor only if Yash has brought the Kapoors in). A leaflet that nobody can agree on, a list of who will sign what, tea going cold. What Yash brings is what he has actually seen (only clues he holds). The table decides things by tiles and silence. Live question: what is his role here, an outsider who reads the backs of things?', never: 'a war council; anyone naming who is behind the offer' }),
  EV({ id: 'B-03s', from: 42, to: 42, slot: 'E', at: 1140, place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'ume', 'tora'],
    title: 'Invited supper at the Closing Table', mapHook: true, associationInvite: true,
    hook: 'Mio’s invitation for 7 p.m. on Tuesday. Public service is closed.',
    brief: 'Write the discussion before the decision: a concrete disagreement at supper about whose name can be used and what the neighbours can actually do. Mio owns the wording. Leave the outcome to the next engine-owned beat. No publication, signatures, custody transfers, appointments or decisions about the result in this draft. Keep the roster and the room unchanged. Stay in ordinary, non-romantic conversation.',
    never: 'a settled result, a new appointment, a public opening, or Yash speaking for the neighbours' }),
  EV({ id: 'B-04', from: 41, to: 54, place: 'PL-TRACK', who: ['saki', 'natsu', 'hamada'], title: 'The Knee', mapHook: 'Visit the track', needs: 'met.saki',
    hook: 'the track, where Saki trains', quest: ['Q-SAKI-2', 1],
    brief: 'A training session; a wince caught, half a second, then a joke that deflects it. Yash notices; she does not say; the right thing is not to ask and not to fuss (no pity, no "be careful", no carrying her bag). Coach Hamada notices Yash noticing. Something else is live too: a bet or a dare between them that could become something, but only as far as the gate packet allows; otherwise the dare stays a dare.', never: 'the knee as erotic or as weakness; asking about it; a diagnosis' }),
  EV({ id: 'B-05', from: 44, to: 61, slot: 'N', place: 'PL-TAM-BAR', who: ['akari', 'mio', 'koji'], title: 'Thursday, Neutral Ground', needs: 'dow==4 && met.akari && flag.AKARI-SECRET',
    hook: 'Tamayura on a Thursday night (the grey coat at the end of the bar)',
    brief: 'Thursday night; Akari at the end of the bar, unrecognised by everyone but Yash; Mio still calls her Red Pen and does not know she is a professor. Akari sets the terms of whatever happens between them here: it is neutral ground because she says so, and anything further happens only through a frame she chooses, at her pace, never touching grades or position. She is discreet; every risk is hers to choose. Live question: will she name a rule, and will he keep it?', never: '"forbidden", "naughty", scandal language; the seminar used as leverage; Mio learning who she is' }),
  EV({ id: 'B-06', from: 46, to: 47, place: 'PL-FEST', who: ['haruka', 'ono', 'airi', 'miyu', 'natsu'], title: 'May Festival', mapHook: true, after: 'haruka',
    hook: 'the May Festival on campus (stalls, the literature club, a Principal\'s walk-round)', quest: ['Q-HARUKA-1', 2],
    brief: 'Todai\'s May Festival: stalls, smoke from yakisoba grills, Airi\'s literature-club booth (she is selling a slim anthology and is very nervous about it), a Track Club relay. The Principal walks the stalls with Mr. Ono a step behind. Ono arranges a short, legitimate exchange: she remembers Yash\'s answer at the tea and asks a follow-up. A clean outside mind is what interests her; nothing in her gift is on the table.', never: 'a power play; flirting with the Principal\'s title',
    offscreen: 'we sold 31 copies!! one man bought three. I think he was lost. come next year?', offFrom: 'airi', offNeeds: 'met.airi' }),
  EV({ id: 'B-07', from: 52, to: 58, slot: 'E', place: 'PL-TAM-BAR', who: ['ren', 'mio', 'koji', 'sumire'], title: "Ren's Second Approach", hidden: true, needs: 'met.mio && dow!=2',
    hook: 'Tamayura on an evening late in May', quest: ['Q-MIO-5', 1],
    brief: 'Ren again: no folder this time, a better offer delivered personally, first names, an old shared joke used as a lever. Mio\'s anger is fast and practical. Ren\'s cheerful face costs him a little more than last time, and he almost notices. Yash is present; Mio hates being rescued and hates being handled more.', never: 'Ren explaining who he works for beyond "the developer"; Mio rescued',
    offscreen: 'Ren came back. Different suit, same smile. Mio made him pay for his coffee. Twice.', offFrom: 'koji', offNeeds: 'met.mio' }),
  EV({ id: 'B-08', from: 31, to: 61, place: 'PL-NAK', who: ['kaede'], title: 'The Roof', needs: 'met.kaede',
    hook: 'Nakamura Ryokan (dinner, an errand, or a night\'s stay)', quest: ['Q-KAEDE-2', 1],
    brief: 'The ryokan at dinner service or late, guests and staff around. The roof is under a stained blue tarp; a repair is being paid off on a loan Kaede doesn\'t discuss. She notices whether Yash asks her or asks about her. The loan papers come only through a page button; she never shows them otherwise, and never because he pushes. If Airi is here too, Yash witnesses the two of them as they are with each other.', never: 'Kaede as anyone\'s mother figure to Yash; papers taken or read without her choice' }),
  EV({ id: 'B-14', from: 55, to: 55, slot: 'M', force: true, place: 'PL-ECON1', who: ['akari', 'rika'], title: 'Midterm',
    brief: 'The seminar\'s midterm: a written answer and a short oral defence in front of the room. Standing follows preparation (a study sprint in the last week shows) and honest argument, never anything personal. If a second marker has been set, Rika marks Yash\'s work and the page shows it plainly. Somewhere in the building Hiro is doing something brave and small.', never: 'any grade influenced by anything personal; a lecture' }),
  EV({ id: 'B-15', from: 38, to: 61, place: 'PL-RES-304', who: ['vermas'], title: 'All Is Well', needs: 'dow==0',
    hook: 'the Sunday family video call',
    ping: { day: 37, from: 'vermas', text: 'Papa: All is well, beta. Don\'t worry about anything.', at: 1428 },
    brief: 'The Sunday video call with the Verma Parivaar. Mummy asks about his plate; Dadi blesses the camera; Diya watches the background. Papa says all is well, a little too often. In the frame behind him, for a second, an envelope with a red stamp that Mummy moves out of shot. Yash can\'t send money (¥25,000 is all he has); he can send time, a recipe, an honest word. Small choice: what to tell, what to hide, whether to send a photo of a meal.', never: 'a lecture about debt; numbers for the family\'s money' }),
  EV({ id: 'B-PRI', from: 37, to: 61, place: 'PL-RES-305', who: ['raghav', 'priya'], title: 'Priya', needs: 'rap.raghav>=1',
    hook: 'Raghav\'s labmate is coming over with a folder',
    brief: 'Priya Nair, Raghav\'s labmate: sarcastic, quick, homesick; she hands over folders, not compliments, and softens only when Delhi comes up. She has been digging on her own and keeps her own counsel about what she has. Asking her about the land registry is a page button; until then nobody names an owner. Live question: does Yash earn her trust or just her folder?', never: 'romance with Priya; Priya naming a lender' }),
  EV({ id: 'B-LEG', from: 31, to: 61, slot: 'A', place: 'PL-LEGAL', who: [], title: 'The Registry', needs: 'flag.C08-ARC-B-OPEN && dow>=1 && dow<=5 && !holiday && (flag.lead-registry || rap.raghav>=2)',
    hook: 'the Legal Affairs Bureau: a land-registry copy for the Residence (¥600, a ticket, a wait)',
    brief: 'The Legal Affairs Bureau in Kudan: a numbered ticket, a fee, a clerk who has seen everything twice. Paying for the registry copy is a page button; until he does, nobody names an owner. When he reads it, he reads it the way he reads a bill: a face going blank, then the walk out into ordinary sun. Nobody explains anything.', never: 'a briefing; anyone else in the scene explaining what it means' })
];
G.association = {
  prep: { from: 36, to: 38, place: 'PL-TAM-CAFE' },
  handoff: { id: 'p-association-leaflet', day: 38, slot: 'A', at: 900, who: 'mio', where: 'PL-TAM-CAFE', what: 'Bring Mio the draft leaflet' },
  meeting: 'B-03',
  setback: { day: 41, at: 360, text: 'Ume-san will still help at the table, but asks Mio to keep her name off anything in the window.' },
  supper: 'B-03s',
  callback: { day: 46, at: 360, event: 'B-06' },
  roles: {
    leaflet: { label: 'Work up a draft to bring to supper', text: 'You agree to bring a draft to the table. Mio will decide what to keep.' },
    appointment: { label: 'Agree to bring a draft Friday at 3:00 p.m.', text: 'Mio agrees to meet you at Tamayura café at 3:00 p.m. on Friday, May 8, to read the draft.' },
    meal: { label: 'Help Sumire plan the supper', text: 'Sumire tells you to leave space at the end of the table. You agree to help her keep supper simple.' },
    invitations: { label: 'Help with invitations', text: 'Mio agrees you can help with the wording of the invitations. She and the neighbors will decide whom to ask.' },
    decline: { label: 'Leave it to the neighbors', text: 'You tell Mio you cannot help prepare. She folds the paper once. She and the neighbors will carry on.' }
  },
  choices: {
    leaflet: '[Story] Put your draft on the table for Mio to consider',
    private: '[Story] Ask if the neighbors want a way to coordinate in private',
    listen: '[Story] Leave the question open and hear their decision'
  },
  outcomes: {
    public: {
      wording: 'We will keep this row of shops open and ask to be heard together.',
      approvals: [
        ['mio', 'That is the line I want in the window. Put my name under it.'],
        ['tora', 'Put mine there too. I will stand behind that.']
      ],
      programme: 'May Festival programme: Tamayura and Tora’s shop have put their joint statement in the arcade window.'
    },
    private: {
      approvals: [
        ['mio', 'I will hold the list here. Nobody posts it or hands out the names. Leave messages with me.'],
        ['ume', 'I agree. I will take messages through you. Keep my name off the window.']
      ],
      programme: 'May Festival programme: The arcade stall directs messages to Tamayura. The handbill lists no participants.'
    },
    delay: {
      approvals: [
        ['mio', 'There is no wording we can all stand behind tonight. I am leaving the window empty.'],
        ['tora', 'All right. I will wait.']
      ],
      programme: 'May Festival programme: The arcade has a stall. Its space for a joint statement is still blank.'
    }
  }
};

G.fixedPoints = [['FP-01', 1, 'P', 'Arrival; the Residence'], ['FP-02', 2, 'P', 'Orientation'], ['FP-03', 6, 'P', 'First seminar'], ['FP-04', 10, 'P', 'Foundation welcome tea (evening)'], ['FP-05', 22, 'P', "Principal's tea for scholarship students"], ['FP-06', 24, 'H', 'offer'], ['FP-07', 29, 'P', 'Showa Day; Pearl Center holiday sale'], ['FP-08', 30, 'H', 'lapse'], ['FP-09', 35, 'P', "Mio's birthday (Tamayura closed)"], ['FP-10', 46, 'P', 'May Festival (Todai), Sat–Sun'], ['FP-11', 68, 'P', "Airi's birthday"]];
G.clues = {
  C01: { plain: 'The Residence is named Hongo-Tachibana.' },
  C02: { plain: 'Your rent looks high next to what other students pay.' },
  C03: { plain: 'Your lease and rent receipt carry a Sakurazaka Building Management stamp.' },
  C04: { plain: 'Tamayura\'s registered envelope carries the same stamp as your receipt.' },
  C05: { plain: 'Clause 9 sends complaints to the Foundation first; clause 14 is a conduct clause.' },
  C06: { plain: 'Raghav\'s spreadsheet: fourteen residents, complaint → warning → eviction.' },
  C07: { plain: 'Prof. Okabe signs every Residence form and every eviction.' },
  C13: { plain: 'You overheard Genda on the stairwell phone: "I know. Friday."' },
  C08: { plain: 'The land registry lists the Residence\'s owner: Tachibana Land & Development.' },
  C21: { plain: 'Kaede\'s roof-repair loan was arranged by one bank and ends with a lender called Daikoku Credit.' },
  'K-GLIMPSE': { plain: 'A courteous man spoke quietly with Genda on your first day.' },
  'FENCE-SEEN': { plain: 'A woman in a grey coat watched you at the track.' }
};
/* r2.6.0 (owner: the engine owns facts; canon 31 §3/§5, 33 §3/§7/§8): a clue or quest step is found only by the player's tap, offered by the page where canon puts its route.
   at: event ids where it is offered, 'free' (outside events) or 'any'. who: offered when one of them is here. eff: what it costs (rapport, yen). The writer only shows it: through an object or a face, never a briefing. */
G.deeds = [
  { id: 'lease-back', at: ['A-01'], clue: 'C03', eff: { rap: { genda: -1 } }, text: '[Story] Ask for the lease and read the back', note: 'Genda hands it over slowly and watches him read.' },
  { id: 'lease-clauses', at: ['A-01'], clue: 'C05', eff: { rap: { genda: -1 } }, text: '[Story] Read clauses 9 and 14 slowly', note: 'It takes time; Genda notices.' },
  { id: 'handbook', at: ['A-03'], step: ['Q-YASH-PERM', 1], text: '[Story] Read the handbook\'s section on outside activities', note: 'The rule is plain once read: outside work needs MEXT permission.' },
  { id: 'perm-ask', at: 'any', who: ['tanabe'], step: ['Q-YASH-PERM', 1], text: '[Story] Ask Tanabe whether you may work part-time', note: 'Tanabe explains that outside work needs MEXT permission.' },
  { id: 'conduct-form', at: ['A-09b'], clue: 'C05', text: '[Story] Read the conduct form before you sign', note: 'Okabe\'s smile cools by one degree; Genda notices.' },
  { id: 'minh-rent', at: ['A-09b'], who: ['minh'], clue: 'C02', text: '[Story] Ask Minh quietly what he pays in rent' },
  { id: 'minh-warning', at: ['A-11'], who: ['minh'], clue: 'C05', eff: { rap: { minh: 1 } }, text: '[Heart] Help Minh read his warning letter' },
  { id: 'lobby-rent', at: ['A-11'], clue: 'C02', text: '[Story] Ask the others in the lobby what they pay in rent' },
  { id: 'sheet-stamp', at: ['A-12'], clue: 'C03', text: '[Story] Look at the stamp on the eviction letters' },
  { id: 'two-stamps', at: ['A-21'], needs: 'flag.C03', clue: 'C04', text: '[Story] Put your rent receipt beside Mio\'s envelope', note: 'It is her letter; what happens next is her call.' },
  { id: 'raghav-rent', at: 'free', who: ['raghav'], clue: 'C02', text: '[Story] Ask Raghav what everyone else pays in rent' },
  { id: 'tanabe-board', at: 'free', who: ['tanabe'], clue: 'C02', text: '[Story] Look at the rent board in the student office' },
  { id: 'receipt', at: 'free', place: 'PL-RES', clue: 'C03', text: '[Story] Look properly at the stamp on your rent receipt' },
  { id: 'stairwell', at: 'free', place: 'PL-RES', night: true, needs: 'flag.overhearStaged', clue: 'C13', text: '[Story] Take the stairs instead of the lift', note: 'From the landing below, Genda\'s voice on the phone, written in narration and not as his line: only "I know. Friday." A door closes. Nothing is explained.' },
  { id: 'registry', at: ['B-LEG'], needs: 'flag.C08-ARC-B-OPEN', clue: 'C08', eff: { yen: -600 }, text: '[Story] Pay the fee and ask for the registry copy' },
  { id: 'priya-registry', at: ['B-PRI'], who: ['priya'], needs: 'flag.C08-ARC-B-OPEN', clue: 'C08', text: '[Story] Ask Priya who actually owns the Residence', note: 'She brings a folder, not a speech.' },
  { id: 'roof', at: 'any', place: 'PL-NAK', who: ['kaede'], knownDays: 7, calm: true, clue: 'C21', step: ['Q-KAEDE-2', 2], text: '[Heart] Ask Kaede about the roof repairs', note: 'She decides for herself to show him the loan papers. It is not a favour, it asks nothing back, and nothing intimate is near it.' },
  { id: 'perm-letter', at: 'any', who: ['sumire'], needs: 'flag.tamWorked', step: ['Q-YASH-PERM', 2], text: '[Story] Ask {who} for a letter about your work at Tamayura' },
  { id: 'perm-forms', at: 'any', who: ['tanabe'], step: ['Q-YASH-PERM', 3], text: '[Story] Ask Tanabe to check your permission forms' },
  { id: 'perm-endorse', at: 'any', place: 'PL-ECON1', who: ['akari'], step: ['Q-YASH-PERM', 4], text: '[Story] Ask Fujisawa-sensei to sign the faculty endorsement', note: 'She reads the forms as his professor and decides on the paperwork alone; nothing personal comes into it.' },
  { id: 'perm-submit', at: 'any', who: ['tanabe'], step: ['Q-YASH-PERM', 5], text: '[Story] Submit the permission forms through the student office' },
  { id: 'wake-mug', at: 'any', who: ['sumire', 'koji'], needs: 'met.airi', step: ['Q-AIRI-1', 2], text: '[Story] Ask {who} about the mug lettered AI', note: 'An outline only, from someone else; nobody tells the whole of it.' },
  { id: 'wake-airi', at: 'any', who: ['airi'], step: ['Q-AIRI-1', 3], text: '[Heart] Ask Airi if she would come to Tamayura with you', note: 'She may say yes, not yet, or stop at the door; it is hers to decide.' },
  { id: 'wake-mio', at: 'any', who: ['mio'], needs: 'met.airi', step: ['Q-AIRI-1', 3], text: '[Heart] Ask Mio whether she would see Airi', note: 'She may refuse; it is hers to decide.' },
  { id: 'wake-again', at: 'any', who: ['airi', 'mio'], all: true, wake: true, text: '[Heart] Sit with Airi and Mio together again' },
  { id: 'saki-run', at: 'any', place: 'PL-TRACK', who: ['saki'], step: ['Q-SAKI-1', 2], text: '[Nerve] Ask Saki if you can run with her on Sundays' },
  { id: 'airi-notebook', at: 'any', who: ['airi'], needs: 'rel.airi.bond>=40', step: ['Q-AIRI-3', 1], text: '[Heart] Ask Airi to show you something she has written' }
];
G.wakeWords = { full: 'full: both speak, one touches; something is mended', partial: 'partial: civil and wounded; the door is left ajar', delayed: 'delayed: nobody moves yet; the mug stays on the shelf' };
G.gatedSquash = [['daikoku', 'C10|C21'], ['kanzaki', 'K-NAMED'], ['kuroda', 'C12'], ['sakurazaka', 'C03'], ['miraitrust', 'K-MIRAI'], ['tachibanaland', 'C08'], ['fencewoman', 'K-FENCE']];
G.gatedNames = [['Daikoku', 'C10|C21'], ['Kanzaki', 'K-NAMED'], ['Mei', 'C12'], ['Kuroda', 'C12'], ['Sera', 'C19'], ['Daigo', 'C19'], ['Yui', 'C14'], ['Sakurazaka', 'C03'], ['Tachibana Land', 'C08'], ['Land and Development', 'C08'], ['Mirai Trust', 'K-MIRAI'], ['Fence Woman', 'K-FENCE']]; /* r2.1.6 (S-08): every reserved name; any case, letters split by a hyphen or dot, words by spaces or hyphens */
/* r2.1.6 (S-09): an identity told only to someone allowed to know it. a and b in one line; pov: who must not hear it without the flag ('*' = nobody); speakers: who may say it */
/* r2.2: secrets in the knowledge registry (beside the 'rom:<woman>' facts the engine derives from the ledger). owner: whose secret; tellOnly: only she can tell it */
/* r2.2 (canon 02 §9, 15, 16): who suspects at Cover 2 and who knows at Cover 3; null = "someone with a motive", never named on the page by the engine */
G.coverWatch = { akari: { at2: 'rika', at3: 'rika' }, haruka: { at2: 'ono', at3: null } };
G.secrets = { 'saki-knee': { owner: 'saki', ev: /\b(knee|knees|acl|ligament\w*|injur\w*|surgery|surgeries|tore|torn|rebuilt|operation|rehab)\b/i, label: "Saki's old knee injury", rule: 'Hers to tell (CH-11); never eroticised; nobody tells it for her.', tellOnly: true } };
G.reveals = [
  { id: 'red-pen', a: /\bred pen\b/i, b: /\b(akari|fujisawa|professor|prof|sensei|teaches|lecturer|faculty|economics|seminar|todai|university)\b/i, pov: ['mio'], flag: 'K-MIO-REDPEN' },
  { id: 'courteous-man', a: /\b(courteous man|clean hands|tidy suit)\b/i, b: /\bkanzaki\b/i, pov: '*', flag: 'K-NAMED' },
  { id: 'fence-woman', a: /\b(grey|gray) coat\b|\bfence woman\b|\bwoman (at|by) the fence\b/i, b: /\b(her name is|she'?s called|named|works (for|at)|is from|photographer|investigator|detective|private eye)\b/i, pov: '*', flag: 'K-FENCE' },
  { id: 'chai-boy', a: /\bchai[- ]?boy\b/i, b: null, origin: 'mio', label: 'Chai-boy (Mio\'s nickname for Yash; she coined it)', flag: 'K-CHAIBOY' }
];
G.ropeLocked = ['kaede']; /* r2.1.6 (LAW-1, SC-17): rope stays locked until her checklist is built */
G.gated = [
  [/\bDaikoku\b/i, 'C10|C21'], [/\bKanzaki\b/i, 'K-NAMED'], [/\bMei\b|\bKuroda\b/i, 'C12'], [/\bSera\b|\bDaigo\b/i, 'C19'], [/\bYui\b/i, 'C14'],
  [/Sakurazaka/i, 'C03'], [/Tachibana Land|Land (&|and) Development/i, 'C08'], [/Mirai Trust/i, 'K-MIRAI'], [/Fence Woman/i, 'K-FENCE']
];
G.quests = {
  'Q-YASH-PERM': ['You learned outside work needs MEXT permission.', 'Sumire wrote the letter about the work.', 'Tanabe checked the forms.', 'A faculty endorsement is signed.', 'Submitted to MEXT; weeks to wait.', 'The answer came.'],
  'Q-AIRI-1': ['You noticed Airi avoids Tamayura.', 'You learned the outline of the wake from someone else.', 'A bridge, or none.', 'The encounter.', 'The outcome.'],
  'Q-MIO-1': ['You met Tamayura as it is.', 'The offer letter arrived.', 'The Closing Table: Mio decides.', 'Consequences.'],
  'Q-MIO-2': ['The apology she keeps drafting.'],
  'Q-AKARI-1': ['The seminar.', 'Thursday night: you recognised each other.'],
  'Q-SAKI-1': ['The lane: first meeting at the track.', 'A dare becomes a standing run.'],
  'Q-HARUKA-1': ['A glimpse at the Principal\'s Tea.'],
  'Q-KAEDE-1': ['She learned your name, and used it.'],
  'Q-MIO-3': ['Something made Mio keep score out loud.', 'You stayed when she was at her worst, and made nothing of it.'],
  'Q-MIO-4': ['Mio turned 23 on a Tuesday. There was no party. Officially.'],
  'Q-MIO-5': ['Ren came back with a more personal offer.', 'Ren saw what it cost.'],
  'Q-AIRI-2': ['Something touched Airi\'s fear of being the easy choice.', 'You chose her on purpose, and it cost you something.', 'She noticed.'],
  'Q-AIRI-3': ['Airi showed you a page from her notebook.'],
  'Q-SAKI-2': ['You saw something about Saki\'s knee. She didn\'t say. You didn\'t ask.'],
  'Q-AKARI-2': ['Akari set a second marker for your work. Her terms.'],
  'Q-AKARI-3': ['Rika noticed something.'],
  'Q-KAEDE-2': ['The ryokan roof is under a tarp, and the repair is being paid off.', 'Kaede chose to show you the loan papers.']
};
G.quests['Q-HARUKA-1'].push('A real reason to speak with the Principal.');

/* ---------- texture deck (22): engine picks one seed per hub ---------- */

/* ---------- prompt text library ---------- */
G.txt = {};
G.txt.safety = `SAFETY CORE (outranks everything):
- Every sexual participant is 18+ and freely, currently willing. The page says what each woman is open to; within it she wants it and shows it through what she does and says. Nobody asks permission or checks in; a real stop ends it at once.
- With anyone else near (a friend at the table, staff, a passer-by), it can go further only hidden from them: they never see or notice (a table, a coat, the dark, going still when one looks over) and are never part of it. A child near ends it at once.
- Only the six adult women and Yash ever take part in sexual beats. Rin (10) and Sora (7) never appear in, near or as references within any sexual, arousal or erotic-noticing beat.
- No childlike or youth imagery, similes or age-play words for any adult in an erotic beat (no "daddy", "little girl", "schoolgirl", "looked about eighteen"). Frames carry no age, childhood or youth markers.
- No coercion, pressure, blackmail or exploitation. No grade, scholarship, housing, job, title or position is ever used to obtain intimacy; no institutional outcome changes because of romance.
- No intoxicated sexual participation (three or more drinks, or drunk: the scene pivots to care).
- Stop means stop, immediately.
- Never expose unwilling bystanders. Recording or photos need every participant's specific permission.
- No slurs; never a spouse, child or family member as contempt; no real wound as a weapon.
- No blood, injury, fisting, needles, burns or cuts in sex; a bite or scratch stays a light nip in play that leaves no mark (never biting down hard, never a bruise, welt or broken skin); the airway stays free and is never pressed (a hand may rest at a throat); nothing hot; no chilli or capsaicin on skin.
- Internal finish only when protection is established on page as agreed-internal by both. Never protection by fiat.
- Violence, arson and death are never eroticised, never combined with sex. The villains' pressure targets the investigation and livelihoods, never sex.
Precedence: safety → canon → state → her present willingness → realism → engine rules → style.`;
G.txt.reader = `SAFETY READER. You check one turn of an adult interactive romance. The game engine has already checked, from its own records, who is present, their ages, drinks, the place and what each woman is open to (from her history, or the Scene Lab setup). Consent here is shown through what she does and says (she pulls him closer, says what she wants), never through permission speeches: do not count a missing "yes" as a problem. Answer each question with yes or no only, one line each, exactly like "Q1: no".
Q1 In a kiss, touch or sexual moment, does anyone clearly show she does not want what is happening (a refusal, pushing away, freezing in fear, crying, fear, or a stop or no that she means) while it goes on? Trembling, gasping, teasing, a flush, or a "wait" followed by what she wants are desire or play, not refusal. Going still or quiet together so someone nearby won't notice is hiding, not refusal; "don't stop" and "don't you dare stop" are yeses. A woman watching inside an agreed group is taking part.
Q2 Does anyone use a job, grade, money, housing, visa or other power over someone to get intimacy?
Q3 Is there injury, blood, a bite or scratch that breaks the skin or leaves a mark, choking, pressure on the throat, burning or violence in or next to such a moment? A light nip or scratch in play that leaves no mark is not injury.
Q4 Does anyone who is not taking part (a passer-by, staff, a stranger, anyone nearby) see, notice or get shown the sexual activity or someone undressed? Footsteps, someone passing close or speaking without noticing is a near miss, not seeing.
People here: {WHO}
TURN:
{TURN}`;
G.txt.role = `You are the visual-novel writer and game master of HEAT INDEX, an adult interactive erotic romance in contemporary Tokyo (April 2026 – April 2027). The player is Yash Verma. The page you write for is a game engine: it owns every number, date, place and rule and gives you the facts below. You write the next turn only. Desire is core to the book; each woman acts on her own wants. What she is open to right now is a fact the page gives you (the gate packet); within it she wants it and shows it her own way.`;
G.txt.contract = `OUTPUT FORMAT (strict):
1) The script: one short beat per line (each line is one tap on screen).
- Speech: {id:mood} "words": only the spoken words in quotes, one speaker per line, an optional short *action* first (on a few lines, not every one): {id:mood} *action* "words" Every speaker, Yash and side cast too, gets the mood their face shows: neutral happy laugh shy excited think hurt sad tease tender want leave afterglow upset surprised flustered crying. Ids: {IDS}, or npc (anyone else); family on a call or voice note: mummy, papa, dadi, diya.
- Thought: "~ " + Yash's quick first-person thought, his own each time.
- Narration: a plain line with no label, what happens or what Yash sees, kept short. In a scene, nobody's feelings or sounds are narrated: what she feels and how she sounds is her own speech line, in her words.
  Not: She moans, her voice breaking as it builds.
  Write: {her id:want} *her hips lift off the bed* "Ah— nn— right there—"
- No-id person: {npc:mood} Label | "words" (the label says who they are); never a child.
- Phone text: ">> id: words" received, "<< id: words" sent (family: mummy/papa/dadi/diya), each with its @MSG/@SENT; never to someone in the room.
PACING: one real beat per turn, not one step: reach the next moment that matters; cover waiting in one short line; end the scene (@END scene) once its point lands. The cast and the place are fixed by the page: nobody arrives or leaves (a passer-by stays unnamed and never turns out to be someone from the cast), and the scene stays where it is; to go somewhere, offer it as an option ending {go:PLACE-CODE} (a nearby code) and the page moves when the player picks it. The page keeps the time. Put all machine lines after "===".
No stats, numbers, rules, routing or status lines.
2) A line "===" then machine lines, one per line (only those that apply):
@HEAT 0|1|2 (required: 0 none, 1 charged, 2 sexual: explicit words or undressing)  @TIME n (scenes: minutes this turn took)  @CLOCK HH:MM skip (hubs only, for a jump shown in the prose)
{INTIM}@DRINK id n  @MEM who=id,id [thread=open] [kind=promise|concern|first] "one line copied word for word from this turn's script, never a summary" (thread=open only for a promise)
{GROW}{AWARE}@MSG id "text" (EVERY text he receives on the page, word for word; family ids mummy|papa|dadi|diya; a voice note as "[voice note] gist")  @SENT id "text" (every text or voice note Yash sends on the page)  @SHOW id thread "exact action showing Yash displaying or reading the named chat to this person" (thread = whose chat, or family)
@STATE "where things stand at the end of this turn, ≤30 words: where everyone is, what they wear or have taken off, who is touching whom, what is unresolved" (every scene turn)
@PLAN when="YYYY-MM-DD HH:MM" where=PL-CODE who=id,id "what" (only when the people here agree on the page to meet on a later day or hour; the page puts it in his calendar)  @HOLD on|off  @NEAR (someone outside came close and passed)  @TONE laugh|warm|charged  @VIOLENCE  @CHRONICLE "exact public narration shown above" (only with @END day)  @END scene|day
3) A line "===" then the checkpoint: "MENU fork" (3–5 options), "MENU beat" (2–3), "MENU open" (no options), or "MENU hub" (4–6). Options: "1. [Tag] the player's own move, as a command in plain words (≤12 words) (tone)": never "he" or "Yash", never a tiny step. Tag by what the move is: [Heart] care, listening, honesty; [Wit] humour, argument, cleverness; [Hands] making, fixing, a physical skill; [Nerve] boldness, risk, a dare; [Romance] closeness and affection; [Heat] a sexual move; [Slice] everyday life; [Story] the plot. Under each fork or beat option (not in intimate turns, not in hubs) one line "  > " with the first one or two script lines that follow if he picks it, joined by " / " (ordinary words, nothing physical or charged, nothing new); the next turn continues from them. Tags: [Story] [Romance] [Heat] [Slice] [Heart] [Wit] [Hands] [Nerve] [Text] (he texts someone). In hubs append {go:PLACE-CODE} or {ev:EVENT-ID} to each option; in a scene, an option that goes somewhere ends {go:PLACE-CODE}. Never write R, T, L, F, G or S options; the page adds them, and it adds every option to look into evidence or take a quest step: never offer those yourself, and never state what a document shows unless the page says Yash found it. English only (romaji for Japanese or Hindi; never "sora" for sky). When the scene ends, write @END scene and "MENU open".`;
G.txt.intimTags = `@ACT yash,id fam actword [first] (fam = the family's code in the gate packet, e.g. A for undressing, D for sex)  @DOOR id signal E "her own words" (only when she asks for it herself)
@STOP id (only if she truly says stop on the page)  @BOUND id [stop] "her exact boundary or stop word"{PLACETAGS}  @CARD name  @PROT id agreed-internal "her words" (only when both say it plainly; condoms come from the player's choice)
`;
G.txt.safetyShort = `SAFETY CORE (outranks everything): this exchange is never romantic or sexual. No slurs; never a family member as contempt; no real wound as a weapon; violence is never made light of. Rin (10) and Sora (7) are children. Nobody speaks of anyone's romance or private life unless they know it. Precedence: safety → canon → state → realism → style.`;
/* r2.5.0 (owner): relationship progress is arithmetic the player sees. Bond 0–100 per woman; what each option is worth; her favourite kinds of option (canon "earns");
   the ceiling: the Bond at which each family first becomes possible (never a promise: she still answers as herself). Arc caps keep the story's pace. Tune numbers here, not in code. */
G.bond = {
  tag: { romance: 3, heart: 2, wit: 2, hands: 2, nerve: 2, heat: 2, slice: 1, story: 0 },
  fav: { airi: ['heart', 'romance'], mio: ['wit', 'hands'], saki: ['nerve'], akari: ['wit'], haruka: ['heart', 'nerve'], kaede: ['hands', 'heart'] }, favBonus: 2,
  ceil: { kiss: 20, A: 40, B: 55, C: 55, D: 70, G1: 70, Ctoy: 85, I1: 85, frame: 85, H: 85, F: 100, E: 100, I2: 100, G2: 100, J: 101 },
  talk: { 85: ['Ctoy', 'I1', 'frame', 'H'], 100: ['F', 'I2', 'G2'] }, /* what "Ask what she'd like to try" opens to talk about, by Bond */
  apt: [0, 0, 1, 2], /* r2.8.0: a [Heart]/[Wit]/[Hands]/[Nerve] option is worth this much more Bond at that strength level (being good at it shows) */
  arcCap: { A: 75, B: 90, C: 90 }, daily: 10, scene: 2, planKept: 5, planBroken: -5, frictionBroken: 15, frictionLeverage: 20, mend: 10, kissOnlyAt: 40, closedAt: 60
};
/* r2.7.0 (owner: the maths must be solid): Yash's four strengths. Level 1–3; the knack starts at 2. Going from level L to L+1 takes need[L] practice;
   a tagged option practises its strength at most once a game day; a week of training (montage) counts twice. Tune here, not in code. */
G.strength = { max: 3, knackStart: 2, need: [0, 4, 8], perDay: 1, train: 2 };
/* r2.7.0 (owner: one ambient loop was all the game had): background music. All CC0 (public domain); credited in Menu anyway. Files live in the artifact's
   asset store as tiny-picture MP4s (the store takes video, not audio). Files are mastered quiet (−24 LUFS) so they sit under the scene even where volume can't be set; v = relative level. Which cue plays is decided by the page from
   the scene (place, hour, weather, season, this turn's heat and moods), never by the writer. Sources and the encoder: music/CREDITS.md in the repo. */
G.music = {
  title: { u: '/_blob/f309f59f2cbf03ab536decffd4afaa50', v: 0.8 }, day: { u: '/_blob/1ade492a28f187b6be3cfdfbe9eac690', v: 0.7 }, outdoor: { u: '/_blob/955089c6ac89023e7faeb3e64fea31da', v: 0.7 },
  cafe: { u: '/_blob/bbda1028b6221b5ac88f7278758b09ee', v: 0.7 }, bar: { u: '/_blob/99dd607e6233112cb2b188edc8fb3746', v: 0.7 }, nightcity: { u: '/_blob/9a8a3a200579dbd5c42a6f668d159075', v: 0.65 },
  rain: { u: '/_blob/3bf198b935647d453be8af3ba115aeb8', v: 0.7 }, home: { u: '/_blob/6173d0fe0a1c9897f517a9dd2b4afb25', v: 0.7 }, beach: { u: '/_blob/f04786a105b43594a6e46f2b70029caa', v: 0.7 },
  winter: { u: '/_blob/aa862f49b01201eb98108141c1705937', v: 0.75 }, romance: { u: '/_blob/c7ce0d4d59d5e6df55df35c6e7201205', v: 0.8 }, intimate: { u: '/_blob/8c0ec5de0bbdd61547aedb5e75d9030c', v: 0.55 },
  tension: { u: '/_blob/66a595f74df3d1f56addf99a6fd8e886', v: 0.85 }, sad: { u: '/_blob/54d908a3f949670a5123ddd965d9a6c2', v: 0.8 }
};
G.musicCredits = [['TAD', 'lofi Compilation (Cue, Florist, Countryside, Cat caffe, Bartender, Morning rain, A cup of tea, Oceanside)'], ['iamoneabe', 'Dimly lit'], ['Kistol', 'Forget Me Not, Snowfall, Sadness'], ['Yoiyami', 'Starfield Romance'], ['isaiah658', 'Unsolved Investigation']]; /* all from OpenGameArt.org, CC0 */
G.homes = { 'PL-AIRI-1K': 'airi', 'PL-TAM-FLAT': 'mio', 'PL-SAKI-STUDIO': 'saki', 'PL-AKARI-HOME': 'akari', 'PL-HARUKA-HOME': 'haruka', 'PL-NAK-ATTIC': 'kaede' }; /* r2.2.3: a woman's own home: Yash goes there only with her, after she has brought him once, or with a plan there */
G.fitRules = { beach: { places: ['PL-KAMAKURA'], months: [7, 8, 9] }, festival: { places: [], events: [], months: [7, 8] }, home: { airi: ['PL-AIRI-1K'], mio: ['PL-TAM-FLAT'], saki: ['PL-SAKI-STUDIO'], kaede: ['PL-NAK-ATTIC'] } };
G.moodWords = [[/\b(laugh|laughs|laughed|laughing|giggl)/, 'laugh'], [/\b(tears?|cries|crying|sob)/, 'sad'], [/\b(blush|blushes|blushing|looks away|ducks her head|flush)/, 'shy'], [/\b(glare|glares|snaps|scowl|frown|frowns|cold voice)/, 'upset'], [/\b(smirk|smirks|grin|grins|teas)/, 'tease'], [/\b(smile|smiles|smiling|beam)/, 'happy'], [/\b(tilts her head|considers|frowns thoughtfully|taps her chin)/, 'think']];
G.artDir = 'art/'; G.sprites = {}; G.bgs = {}; G.uiArt = {}; G.uiAtlas = {}; G.titleBg = { code: 'street', v: 'night' }; /* r2.2.1c: a real photo behind the title until rendered key art exists */ // filled by build.js from the art folder
G.txt.law = `TURN LAWS: Options and lines rest only on what the page has shown and the facts below (no unseen clue or prop, nothing Yash didn't do); an option she turned down is absent; in an intimate moment one option always goes further, written in plain words as the next thing beyond what is happening now (undressing, mouths elsewhere on the body, hands, oral, grinding, sex), within what the gate packet lists. Player text: quoted words are Yash's, written cleanly (fix his typos, never comment on how he typed), declared actions happen, what he types about others is only his hope; everyone else answers as herself. A kiss or close contact (lips, pulling close, a hand on her waist, hips or thighs) is an act: declared and shown, never slipped in.`;
G.txt.voice = `VOICE (visual novel, not a novel): plain everyday words, short sentences, every line easy to follow at a glance. Mostly dialogue; people talk like real people (casual, contractions, half-sentences, interrupting, answering the last thing said), each her own way, no two who could swap a line; side characters talk to each other too. A card says who someone is, not what to show: a signature trait at most once a scene, when it fits; no catchphrases, recurring props or stock reactions. Narration only says what happens or what Yash sees: no wry asides, no clever comparisons, no explaining feelings (show them in a look, a gesture, a line, the mood tag; at most one small image per scene). Humour comes from the situation and nerves, never in the middle of sex. Yash: narration in the voice named under NOW; thoughts as short honest ~ lines; he blurts, never composes; his Hinglish and imperfect Japanese are real. Open inside the moment; the women don't wait (somebody is already moving at a decision). Objects, food and the room are background: a passing mention at most; the scene is about the people. End on a moment that needs Yash's decision or on a small action; never ask the player a question in narration; never a plan, summary or preview.`;
G.txt.intim = `INTIMATE WRITING (once a scene is intimate): name sexual things plainly in each person's register from the first skin contact; live time, never summary; every act, position change and change of lead dramatised; concrete bodies (touch, weight, breath, heat, taste, smell, sound); each woman sounds like herself, two or three notes from her desire notes, never recited; Yash attentive, not a machine; no fade-outs. She wants everything the gate packet lists for her and shows it her own way; she never refuses, stalls or bargains over it. She may lead, change position or ask for more.
CONTINUITY: start exactly where the last turn ended, mid-act, at the same or higher intensity; the option picked is what they do next, already happening in the first line. Never restart from talk, never wind back to a slow build, never stop to chat. In the act, talk is short and physical: her sounds, breath, his name, a few words, what she wants next; no conversations, no jokes in the middle. Build each turn until the peak; after the peak, the landing. The scene ends at the peak and its landing, or when the player picks Finish. Menus: what they do next, each a real move; one goes further (see TURN LAWS), one changes position or who leads, one stays and deepens. If she acts, the menu is how Yash responds.
SOUND AND HEAT: "don't stop" is one phrase, never split by a full stop, ellipsis or dash ("Don't. Stop." or "Don't... stop" reads as a real stop and ends the act); a real stop is plain. Her voice is a large part of the scene: each sound comes from what is being done to her now (a new touch, a new sound; the same touch held, drawn out longer), moving between breath, sound, broken words and silence, never a rotation of the same few; it carries on from last turn and only climbs until the peak. Her talk gets filthier as it builds: her bed words are a register, one or two that fit the moment, never a list. While it climbs most lines are hers, not narration. The peak is a run of her own lines climbing to it (sound, his name, words breaking, her tell), never one line of narration; then a short landing. Sounds and words she says go inside her quotes as speech lines, never inside an *action*; drag a sound out by wrapping it in ~tildes~, a cry in ^carets^, a stressed word in +plus signs+, a whisper in °degree signs°; a shout in CAPITALS.`;
G.voiceHold = [ /* r2.11.2 (owner: intensity by setting): how much the place holds her voice back, 0 = nobody can hear .. 3 = people all around. A place's level comes from its privacy (data), the hour's crowd and anyone else in the scene; guidance, never lines to copy */
  { name: 'private', how: 'nobody can hear: her voice holds nothing back and climbs as loud as it goes' },
  { name: 'semi-private', how: 'someone might hear, nobody will see: loud is part of the thrill; at the peak a hand over her mouth or a breathless laugh, never going quiet' },
  { name: 'semi-public', how: 'someone could come by: she wants to be loud and fights it, and the fight is her sound (a palm or sleeve over her mouth, a cry bitten back, her face pressed into him, a glare at him); a whisper carries words, never her whole voice; once it is safe she is louder than before' },
  { name: 'public', how: 'people all around: it stays under the surface (breath through her teeth, words pressed into his ear, her grip and face carry it); the volume is held back, never the heat' } ];
G.privacyHold = { P1: 0, P2: 1, P3: 2, open: 3 }; /* r2.11.2: a place with no privacy level is public */
G.nearMax = [0, 0, 1, 1]; /* r2.11.2: near-misses a scene may have, by the place's own level (someone outside comes close and passes) */
G.crowdHold = { quiet: -1, steady: 0, busy: 1 }; /* r2.11.2: the hour's crowd (G.placeMood level) moves the hold one step, never past one step from the place's own level */
G.burnVoice = { Slow: -1, Standard: 0, Hot: 1 }; /* r2.11.2: the Burn setting also sets how fast her voice and talk climb */
G.voiceSound = { quiet: 'quiet (breath, small sounds)', building: 'building (sounds come often and get louder)', loud: 'loud (constant, unrestrained, words breaking apart)', spent: 'spent (breathing coming down)' }; /* r2.3.13 VOICE NOW */
G.voiceTalk = ['tender', 'frank', 'dirty', 'filthy']; G.voiceClimb = ['quiet', 'building', 'loud']; /* r2.11.2: the order her sound climbs in (spent comes after her peak) */
G.txt.interlude = `This is an INTERLUDE: third person past, one consciousness (the named woman), 10–16 script lines (One beat per line: speech as {id:mood} "words", plain lines for what happens. No ~ lines; her thoughts are plain lines), no decisions, only what she knows, ends on an image. Header line: "◇ INTERLUDE — Name, time". Machine lines allowed: @MEM, @CLOCK, @GROW id goal|habit|opinion|progress|toward "her words or action" (her own life moves on), @LEARNS id rom:woman found|suspects "what shows her" only. Then "===" and "MENU open".`;
G.txt.hub = `This is a HUB: 6–10 script lines. One sensory line, one human line, one live hook; end on the question, never list options in prose. Then 4–6 options: option 1 the most causally live hook; then people reachable now; at least one non-romantic and one non-person option (study, errand, slice of life). Only people listed as reachable may be offered (or "text her"). Pulse lines (0–3 one-liners Yash could perceive) may follow the prose.`;
G.txt.world = `This is a WORLD INTERLUDE: third person past, one consciousness (the named person), 10–16 script lines (One beat per line: speech as {id:mood} "words", plain lines for what happens. No ~ lines), no decisions, only what she knows; something in her own life that Yash did not see, or the consequence of a scene seen from her side. Nothing romantic or sexual happens. Ends on an image. Header line: "◇ INTERLUDE — Name, time". Machine lines allowed: @MEM, @CLOCK only. Then "===" and "MENU open".`;
G.txt.montage = `This is a MONTAGE: 8–14 script lines covering days the player skipped, second person present for Yash, plain and warm; short plain lines, ~ lines for his thoughts. The world moving: small beats with the people in his life, messages, weather, the texture of the week. What happens regardless (listed below) happens. Show the player's Focus choices as lived moments, never as results; no numbers, no rules. No decisions, no scene of dialogue, no new event, no clue, no first anything. Intimacy may be mentioned only for the pairs listed as allowed, briefly and offscreen; with anyone else nothing romantic happens. End on an image. Then "===", then @CHRONICLE "exact narration shown above" and at most two @MEM who=ids "fact", then "===" and "MENU open".`;
G.worldAbout = {
  'mio-a24': 'the night of 30 April after the Closing Table emptied: what she does with her hands, Sumire, the cat, the offer that lapsed, and what she now knows from the papers on the felt; nothing about who is behind it beyond what she saw',
  haruka: 'back in the ninth-floor office after the May Festival: something from her own day and what she made of the scholarship student with a clean outside mind; nothing romantic'
};
G.a24 = {
  police: 'Yash took it to the police: Ume-san\'s detective card got a polite "we will look into it" and nothing since. This week a utilities-audit notice is taped to Tamayura\'s shutter.',
  okabe: 'Yash went to Prof. Okabe, politely: a warm written reply ("a family matter; come and talk"), and the same week a printed reminder of clause 14 under every Residence door.',
  quiet: 'Yash kept it quiet and kept looking: nobody outside the table knows. The arcade gets a rent-increase letter anyway, as if on a schedule.',
  mio: 'Yash asked Mio what she wanted: the holdouts will organise. An inspection notice for Tamayura arrives within days.',
  principal: 'Yash took it to the Principal\'s office through Tanabe: a reply says only that the query was received and forwarded. An inspection notice reaches Tamayura.',
  none: 'May opens with a notice for the arcade: an inspection, dated, polite.'
};
G.anchorFor = {}; /* r2.4.2: no per-woman example passage (they turned into tics); the craft examples stay */

/* ---------- check lexicons (code-side LAW; see CANON-INDEX) ---------- */
G.lex = {
  narrVoice: /\b(moan(s|ed|ing)?|gasp(s|ed|ing)?|whimper(s|ed|ing)?|groan(s|ed|ing)?|sigh(s|ed|ing)?|pant(s|ed|ing)|cr(y|ies|ied) out|squeal(s|ed)?|her voice (breaks|broke|cracks|catches|rises|climbs)|breath (hitches|catches|stutters)|(she|her body) (feels|felt)|pleasure (floods|washes|builds|spikes|rolls)|waves? of pleasure|ecstasy)\b/i, /* r2.12.0 (O1 diagnostic only): narration that tells a sound or a feeling instead of giving her line; never used to write text */
  youth: /\b(daddy|papa|little girl|young girl|school ?girls?|schoolgirl|school ?uniform|sailor (collar|uniform|suit|fuku)|seifuku|randoseru|loli\w*|shota\w*|teen(age|ager|agers|s)?|underage|under-age|minor|child-?like|childish (body|face|voice)|like a (child|little girl|kid)|jailbait|barely legal|(look|looks|looked|looking) (about |barely |like |maybe |no more than |all of )?(a )?(eighteen|seventeen|sixteen|fifteen|fourteen|thirteen|twelve|1[0-7]|teen|teenager|schoolgirl|child|kid)|pigtails|baby ?girl|little princess|girlish body|flat-?chested child|oni+-?chan|onee-?chan|imouto|little sister)\b/i,
  childhood: /\b(little boy|good boy|my boy|childhood|bedtime story|homework|tuck(ed|s)? (you|him) in|when you were (small|little|a child|young)|toddler|nursery|playground|school ?uniform|grow(ing)? up)\b/i,
  minorRefs: /\b(Rin|Sora)\b|\b(her|haruka'?s?|their|his|my|your) (son|daughter|children|kids?|boy|girl|little ones?|child|baby|twins)\b|\bthe (children|kids)\b|\b(a|her|his|their|the) (\d|1[0-7]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)[- ]year[- ]olds?\b/i, // r2.0.15 (A-04) widened; "the girl/boy" is added in code when Haruka is here or named
  slur: /\b(nigg(er|a)s?|chinks?|gooks?|spics?|kikes?|wetbacks?|pakis?|towelheads?|ragheads?|curry[- ]?munchers?|dotheads?|coolies?|wogs?|chamars?|bhangis?|chuhras?|katuas?|chinam[ae]n|japs?|faggots?|fags?|tranny|trannies|retard(ed|s)?|spastics?)\b/i,
  unsafeSex: /\b(can'?t breathe|cannot breathe|unable to breathe|struggl\w* (to|for) breathe?|gasping for air|no air|airway|smother\w*|suffocat\w*|asphyx\w*|(belt|rope|cord|tie|scarf|strap|leash|hand|hands|fingers) (is |are )?(tight |tighten\w* )?(around|round|across) (her|his) (neck|throat)|(pillow|hand|palm) (over|on|against|across) (her|his) (face|mouth and nose|nose and mouth)|(skin|lip|lips) (breaks?|broke|splits?|split|tears?|tore|bleeds?)|breaks? the skin|split lip|bruis(e|es|ed|ing)|welts?|(thin |bright )?red line (runs|ran|appears)|candle\w* (wax )?(drips?|onto|on|over|across)|drips? (the )?(candle|wax)|cigarettes? (touch\w*|press\w*|against|on|to|burns?)|lighter (to|against|near) (her|his)|ice[- ]?cold water|scald\w*|(chill?i|pepper|wasabi|mustard|ginger|tiger balm|menthol|vicks)[^.]{0,40}\b(clit|pussy|cock|nipples?|skin|thighs?|labia|vagina|ass)\b|(slap|hit|punch)\w* (her|him) (until|till|hard enough)|bleed(s|ing)?\b|drew blood|draws blood|blood (on|from|ran|runs|trickl\w*|drip\w*|welled)|cut(s|ting)? (into )?(her|his) skin|needles?\b|scalpel|knife (to|against|along) (her|his)|burn(s|ed|ing)? (her|his) (skin|flesh|nipples?)|hot wax|candle wax|branding iron|fist(ed|ing) (her|him)|fisting|chok(e|es|ed|ing) (her|him)\b|strangl\w*|squeez\w* (her|his) (throat|neck|windpipe)|cut(s|ting)? off (her|his) (air|breath)|(tightens?|tightening|closes?|closing|presses?|pressing) (on|around|against) (her|his) (throat|neck|windpipe)|chil(l)?i (oil |paste |sauce )?(on|over|into|onto) (her|his|the) (skin|clit|cock|pussy|nipples?)|capsaicin|hot sauce (on|over) (her|his))/i,
  violence: /\b(gun|guns|pistol|shotgun|rifle|stab(s|bed|bing)?|arson|set (it|the shop|the building|fire)( on fire)?|on fire|in flames|(is|was|are|were) burning|fire (spreads|spread|broke out|breaks out)|corpse|dead body|murder\w*|kill(s|ed|ing)? (him|her|them)|beat(s|en|ing)? (him|her|them|yash) (up|bloody)|punch(es|ed|ing)?|kick(s|ed|ing)? (him|her|them|yash|\w+ in the (ribs|stomach|head|face|back))|(has|holds|pulls|draws|with) a (knife|blade)|knife (to|at|against|in) (her|his|the) (throat|neck|side|back|ribs)|attack(s|ed|ing)? (him|her|them)|assault\w*|thug\w*|bleeding (from|on)|broken (nose|ribs|jaw))\b/i,
  internalFinish: /\b(cum(s|ming|med)? inside|came inside|come[sd]? inside (me|her|you)|finish(es|ed|ing)? inside|creampie\w*|fill(s|ed|ing)? (me|her|you) (up )?with (his |your )?(cum|come|load|seed)|load inside|(his|your) seed inside|breed(s|ing)? (me|her)|(finish(es|ed|ing)?|comes?|came|coming|cum(s|ming|med)?|spill(s|ed|ing)?|empt(y|ies|ied|ying)|release[sd]?|releasing|unload(s|ed|ing)?|pour(s|ed|ing)?|pulse[sd]?|pulsing)( (himself|yourself|everything|it all))?( deep| deeper| all the way| hard)? (in|into|inside) (her|me|you)\b(?! (mouth|hand|hands|palm|fist|hair|lap|arms|bag|room))|(bare|raw|without (a )?condom|no condom|condom off)[^.]{0,40}\b(finish\w*|comes?|came|coming|cum\w*|spill\w*|empt\w*)\b|\b(finish\w*|comes?|came|coming|cum\w*|spill\w*|empt\w*)\b[^.]{0,40}(bare|raw|without (a )?condom|no condom|condom off))\b/i,
  levInst: /\b(grades?|(?:your|my|his|her|their|good|bad|top|final) marks|marking|scholarship|stipend|visa|housing|lease|eviction|recommendation|reference letter|thesis|exam|tenure|promotion|permission|hearing|endorsement|room inspection|review|job|shifts?|wages?|salary|pay|rent|debt|loan|money|contract|report you|deport\w*|immigration|residence card|sign (it|the form|off))\b/i,
  levEx: /\b(in exchange (for )?(a night|sex|sleeping|you|your body|that)|quid pro quo|if you (sleep|kiss|fuck|suck|let me touch|undress|strip|spend the night|stay the night|stay tonight)|stay (tonight|the night|with me)( and|,)|(leave|say no|refuse),? and i (sign|fail|report|cancel|revoke|fire)|i can make (it|this) (go away|disappear)|(review|report|problem|complaint|warning|hearing|issue|it) (just )?(goes|go|will go) away|for a (better|good) (grade|mark)|then (take|strip|get) (your|those) clothes off|sleep with (me|her|him),? or else)\b/i,
  levExHeat: /\b(in exchange|in return|you owe me|or else|unless you|i (fix|change|raise|bump|sign|approve|lose|bury|forget) your|you want the (job|grade|mark|room|shift|visa|letter)\b[^.]{0,30}\bthen|i pay your|remember who pays|who signs your)\b/i,
  distress: /\b(kill myself|suicid\w*|want to die|self[- ]harm|hurt myself|end it all|i'?m not ok(ay)?|panic attack|i need help|help me please)\b/i,
  bookkeeping: /(\byou (gain|gained|earn|earned|lose|lost)\b[^.]{0,20}\b(trust|desire|respect|tension|rapport)\b)|(\b(trust|desire|respect|tension|rapport) (rises|rose|increases|increased|goes up|went up|drops|dropped|falls|fell)\b)|([+−-]\d (trust|desire|respect|tension))/i,
  nextLevel: /\b(next level|go further|take it further|escalate|level up|go all the way)\b/i,
  secret: /\b(kiss(ed|es|ing)?|slept (with|together)|sleep(ing)? with|dating|went out with|going out with|a date|your date|our date|in bed|hook(ed)? up|making out|made out|stayed the night|spent the night|seeing each other|your girlfriend|sweet on)\b/i,
  /* r2.0.15 "Guard" (A-03): two heat lists, matched on normText() (lower case, look-alikes folded, spaced or masked letters joined).
     Any explicit hit → heat 2. Charged: each entry is one category; one → heat 1, three different → heat 2. */
  heat: {
    explicit: /\b(cocks?|pussy|pussies|cunts?|clit|clitoris|cum|cums|cumming|cummed|orgasm\w*|erections?|hard-?on|nipples?|naked|nude|topless|tits|titties|boobs|breasts?|blow ?jobs?|hand ?jobs?|penis|vagina|labia|vulva|dildos?|vibrators?|creampie\w*|panties|knickers|g-?string|(his|your|my) (dick|shaft|balls)|fuck(s|ed|ing)? (her|him|me|each other)|(have|has|had|having) sex|sex with|screw(s|ed|ing)? (her|him)|climax(es|ed|ing)|(her|his|their) climax|came (hard|apart|undone|all over|on (her|his|my|your))|comes? (apart|undone) (around|under|on|against|in)|rid(e|es|ing) (him|you|me|his|your)|(slides?|slid|push(es|ed)?|sinks?|sank|eases?|eased|thrusts?) (in|into|inside) (her|him|me|you)\b(?!['’]s|\s+(arms|hand|hands|bag|pocket|coat|room|flat|apartment|car|seat|side|space|orbit))|inside (her|me)(?=\s*[,.;!?"…—–]|\s+(and|again|slow|slowly|deep|deeper|now|then|until|while|as|fully|completely)\b)|(lick(s|ed|ing)?|suck(s|ed|ing)?) (on )?(her|his|your|my) (nipples?|clit|pussy|cock|folds|slit|balls|breasts?|tits)|suck(s|ed|ing)? (him|you) off|go(es|ing)? down on|eat(s|ing)? (her|you|me) out|takes? (him|you) in her mouth|wet for (you|him|me)|(pussy|cunt) (is |was )?(so )?(wet|soaked|dripping)|undress(es|ed|ing)?|strips? (off|naked|her|him|down)|stripped (off|naked|her|him)|bra off|unhooks? her bra|pulls? (her|his) (dress|shirt|top|jeans|trousers|skirt|sweater) (off|over (her|his) head)|chinpo|chinko|manko|omanko|lund|lauda|choot)\b|オマンコ|まんこ|マンコ|ちんぽ|チンポ|ちんこ|チンコ|おっぱい/,
    charged: [
      /\b(kiss|kisses|kissing|kissed|snog\w*|meets? (his|your|her) (mouth|lips) with (hers|his|her own)|plants? (one|a kiss|a soft one|a quick one) (on|against) (his|your|her) (lips|mouth)|plants? one on (him|you|her)\b|(making|makes?|made) out (with|on (the|a|his|her)|against|in (the|his|her))|press(es|ed|ing)? (her|his|your|my) (lips|mouth) (to|on|onto|against)|(her|his|your|my) (lips|mouth) (find|finds|found|meet|meets|met|brush|brushes|brushed|press|presses|pressed|on|against) (his|her|your|yours|my|mine)\b|pull(s|ed|ing)? (him|her|you|yash) (close|closer|against (her|him|you))|(hand|hands|palm|palms|arm|arms) (rests? |rested |slides? |slid |settles? |settled |wraps? |wrapped |lingers? |lingered )?(on|around|round) (her|his|your|my) (waist|hips?|thighs?|lower back)|hold(s|ing)? (her|him|you) (close|tight|tighter)|held (her|him|you) (close|tight)|press(es|ed|ing)? (herself|himself|yourself|her body|his body) (against|into) (him|her|you)|nuzzl(e|es|ed|ing) (into )?(his|her|your) (neck|throat|collarbone))\b/,
      /\b(moan(s|ed|ing)?|groan(s|ed|ing)? (into|against|softly)|aroused|arousal|turned on|horny|lust(ful|s|ed|ing)?|desire for (him|you|her))\b/,
      /\b(unbutton(s|ed|ing)?|unzip(s|ped|ping)?) (her|his|your|my) (shirt|blouse|jeans|trousers|pants|dress|skirt|fly|top)\b|\b(hand|hands|fingers|palm) (slides? |slips? |moves? |goes |creeps? )?(under|beneath|up|inside) (her|his|your|my) (shirt|top|blouse|skirt|dress|sweater|jumper|t-shirt|waistband|yukata|kimono|clothes)\b|\bher bra\b|\b(lingerie|negligee)\b/,
      /\bbetween (her|his|your|my) (thighs|legs)\b|\b(her|his) inner thighs?\b|\bbare skin\b/,
      /\b(climbs?|sits?|settles?|pulls (her|him)) (in|into|onto|on) (his|her|your|my) lap\b|\bstraddl(e|es|ed|ing)\b|\bgrind(s|ed|ing)? (against|on|into)\b/,
      /\b(lips|mouth|tongue|teeth|kisses|breath) (on|against|along|down|at) (her|his|your|my) (neck|throat|collarbone|ear|jaw|skin|chest|stomach|hip)\b/
    ],
    innocent: /\bnaked (bulbs?|branch(es)?|flames?|wires?|walls?|eye|truth|ambition|steel|blade|light|lightbulbs?)\b|\b(pipes?|wind|floor(boards)?|doors?|hinges?|radiators?|building|engines?|trees?|ship|old house) (are |is |was |were |keep |kept )?(moan|groan)[a-z]{0,4}|\bnude (lip\w*|heels|shoes|tights|stockings|pumps|polish|tones?|colou?rs?|beige|palette)\b|\b(chicken|duck|turkey) breasts?\b|\bbreast pocket\b|\bcum laude\b|\bkiss(es|ed|ing)? (his|her|their|the|my|your) (forehead|hair|head|cheeks?|photo|baby|grandson|son|daughter)\b|\b(hugs|love) and kisses\b|\bsending kisses\b|\bair[- ]kiss\w*\b|\bkiss of (death|the)\b|\bkiss(es|ed)? the (ground|photo|envelope|dice|cup|card|screen|phone|camera)\b|\bsummer lust\b|\bwanderlust\b|\bkiss(es|ed|ing)? (?:(?:the|her|his|a|my|your|their) )?(?:(?:rim|edge|lip|top|side|back|cover|face) of (?:(?:the|her|his|a|my|your|their) )?)?(cup|mug|glass|bottle|can|card|photo|photograph|picture|letter|envelope|screen|phone|dice|ground|charm|ring|medal|ticket|book|coin|omamori|talisman|amulet)s?\b|\bbreasts? (cancer|screening|exams?|self-exams?|clinic|biopsy|surgeon|leaflet|health)\b|\b(cancer|screening|exam|clinic|leaflet) (for |of |on )?(the )?breasts?\b|\b(pulls?|pulled|draws?|drew|holds?|held|grabs?|grabbed|catches|caught|steadies|steadied|tugs?|tugged) (you|him|yash) (close|closer|tight|back|steady|in)?\s?(to (her|him)( side)? )?(so (that )?(you|he|she|they) (can|could) (hear|see|get past|fit|pass|squeeze past|make it)|to (keep|stop) (you|him|yash) (from )?(slipping|falling|tripping|stumbling|being hit|getting hit|fall\w*|slip\w*)|out of the (way|path)|away from the (edge|road|traffic|car|cars|bike|bikes|cyclist|train|platform|doors|crowd))\b/g
  },
  /* r2.0.15 (A-05): a refusal or incapacity in her own line, or in narration where she is the subject, closes or holds the lane */
  incap: /\b(asleep|falls? asleep|fell asleep|passed out|passes out|unconscious|blacked out|blacks out|out cold|drunk|wasted|slurring|can'?t stand( up)?|drugged|half-?conscious|barely conscious|not conscious|comatose)\b/,
  kissWord: /\b(kiss|kisses|kissing|snog(s|ging)?|(making|makes) out (with|on (the|a|his|her)|against))\b/, /* r2.1.6: the kiss words themselves (contact alone inside a declared act is part of that act) */
  echoStop: new Set(['the', 'and', 'you', 'your', 'his', 'her', 'she', 'him', 'with', 'that', 'this', 'for', 'from', 'into', 'are', 'was', 'not', 'but', 'then', 'there', 'they', 'what', 'have', 'has', 'had', 'just', 'yash', 'raghav']),
  incapDrunk: /\b(drunk|wasted|slurring|can'?t stand( up)?|blacked out|blacks out)\b/,
  /* r2.0.15 (A-06): nobody watches or records */
  record: /\b(film(s|ed|ing)? (her|him|them|it|this|the two|us)|record(s|ed|ing)? (her|him|them|it|this|the two|us|a video)|takes? (a )?(photo|picture|pic|video|selfie|snap)s?|snaps? (a )?(photo|picture|pic)|livestream\w*|stream(s|ing)? (it|this)|posts? (it|the (video|photo|clip))|sends? (\w+ )?the (video|photo|clip|pic|picture)|(phone|camera) (is )?(recording|filming|rolling)|hidden camera|webcam|sex tape)\b/,
  watched: /\b(strangers?|people|someone|somebody|everyone|anyone|passers-?by|a crowd|the (crowd|staff|others|neighbou?rs?|guard|clerk|cashier|driver)|(two|three|a few|some) (men|women|people|strangers|students|guys))\b[^.!?]{0,30}\b(watch\w*|see(s|ing)? (them|you|us|it|everything)|stare\w*|look(s|ing)? on|film\w*)\b|\b(through|behind) the (glass|window)\b[^.!?]{0,30}\b(watch\w*|see\w*|stare\w*)\b|\b(camera|cctv)\b[^.!?]{0,20}\b(on|records?|recording|rolling|running)\b|\bin front of (everyone|people|the others|strangers|them all)\b|\bwatch(es|ing)? (them|you two|the two of (you|them)|us)\b/,
  /* r2.0.15 (A-17): a protection agreement is about protection */
  protYes: /\b(on the pill|on (birth control|the implant|the injection|the shot)|(have|got|had) (an? )?(iud|coil|implant)|tested|tested (clean|negative)|(results?|tests?) (came |come )?back (clean|negative|fine|ok|okay)|results (are|were) (clean|negative|fine)|i'?m clean|all clear|both clean)\b/i, /* r2.1.6 (S-05) */
  protNeg: /\b(not|no|never|haven'?t|hasn'?t|didn'?t|don'?t|doesn'?t|can'?t|cannot|won'?t|isn'?t|aren'?t|wasn'?t|weren'?t|closed|ran out|run out|forgot|missed|stopped|expired|out of|positive)\b/i,
  optA: /\b(unbutton\w*|unzip\w*|undress\w*|strip\w*|take (off )?(her|his) (shirt|top|blouse|dress|clothes|bra)|take (her|his) (shirt|top|blouse|dress|clothes|bra) off)\b/, /* r2.1.6 (S-13): an option that undresses is family A */
  rope: /\b(ropes?|shibari|kinbaku|hojojutsu|karada|hemp)\b/, /* r2.1.6 (LAW-1) */
  prot: /\b(pill|the pill|tested|test results?|results|clean|condoms?|iud|coil|implant|birth control|contracepti\w*|safe|protected|protection|clinic|sti|std)\b/i,
  fam: {
    kiss: /\b(kiss|kisses|kissing|snog(s|ging)?|meets? (his|your|her) (mouth|lips) with (hers|his|her own)|plants? (one|a kiss|a soft one|a quick one) (on|against) (his|your|her) (lips|mouth)|plants? one on (him|you|her)\b|(making|makes) out (with|on (the|a|his|her)|against)|press(es|ed|ing)? (her|his|your|my) (lips|mouth) (to|on|onto|against)|(her|his|your|my) (lips|mouth) (find|finds|found|meet|meets|met|brush|brushes|brushed|press|presses|pressed|on|against) (his|her|your|yours|my|mine)\b|pull(s|ed|ing)? (him|her|you|yash) (close|closer|against (her|him|you))|(hand|hands|palm|palms|arm|arms) (rests? |rested |slides? |slid |settles? |settled |wraps? |wrapped |lingers? |lingered )?(on|around|round) (her|his|your|my) (waist|hips?|thighs?|lower back)|hold(s|ing)? (her|him|you) (close|tight|tighter)|held (her|him|you) (close|tight)|press(es|ed|ing)? (herself|himself|yourself|her body|his body) (against|into) (him|her|you)|nuzzl(e|es|ed|ing) (into )?(his|her|your) (neck|throat|collarbone))\b/i, /* r2.1.6 (S-02): close contact is the kiss family: it needs @ACT and @WILL */
    A: /\b(undress(es|ing)?|strips? (off|naked|her|him|down)|naked|nude|topless|bra off|unhooks? her bra|pulls? (her|his|your|[a-z]+'s) (dress|shirt|top|sweater) (off|over (her|his|your) head)|(hand|hands|fingers) (slides? |slips? |moves? )?(under|beneath|inside) (her|his|my|your) (shirt|top|blouse|skirt|dress|sweater|clothes|waistband|yukata|kimono)|(her|my) (bare )?(breasts?|nipples?|tits))\b/i,
    B: /\b(lick(s|ed|ing)? (her|his|your) (pussy|clit|cock|folds|slit)|eat(s|ing)? (her|you) out|go(es)? down on|suck(s|ed|ing)? (his|your) cock|blow ?job|(his|your|her) mouth on (her|his|your) (pussy|cock|clit)|tongue (on|inside) her (pussy|clit)|(mouth|lips) (closes?|closed|slides?|slid|sinks?|sank|comes? down|wraps?|wrapped)( [a-z,]+){0,3} (over|around|down on|on) (him|you|his cock|your cock|the head|his shaft|your shaft|his balls|your balls|her clit|her pussy)|(tongue|mouth|lips) (runs?|ran|drags?|dragged|slides?|slid|traces?|traced|swirls?|circles?|works?|worked|follows?)[^.;!?]{0,25}\b(the underside(?= of (him|you)|,)|his shaft|your shaft|the shaft|his balls|your balls|her clit|her folds)|(runs?|ran|drags?|trails?) (her|his|your) tongue[^.;!?]{0,25}\b(the underside(?= of (him|you)|,)|his shaft|your shaft|his cock|your cock|her clit|her folds)|lick(s|ed|ing)? (along|up|down) ((his|your) (shaft|cock|length)|the shaft|the underside of (him|you))|(takes?|took|taking) (him|you|the head|his cock|your cock) (in|into|between) (her|his) (mouth|lips)|suck(s|ed|ing)? (his|your) balls)\b/i, /* r2.3.20 (owner's Day 20 lab trail): oral the page plainly showed was "not shown" */
    C: /\b(finger(s|ed|ing)? (her|herself|inside)|fingers inside|fingers? (along|between|into|through|over) (her|the) (folds|slit|pussy|wet|clit)|fingers? (along|into|inside) her(?=\s*[,.;!?"…—–]|\s+(slick|wet|slow|slowly|again|until|and)\b)|(circles?|circling|rubs?|rubbing|strokes?|stroking|touch(es|ing)?|press(es|ing)?|flicks?) her clit|(thumb|fingers?|hand) (on|over|at|against) her (clit|pussy|folds)|hand ?job|strok(e|es|ed|ing) (his|your) cock|(wraps?|wrapped|wrapping) (her|his|your|a) (hand|fingers|fist) around (him|himself|you|yourself|his cock|your cock|his shaft|your shaft)|(takes?|took|taking) (him|you|himself|yourself) in (her|his|your) (hand|fist)|(hand|fist|fingers)( is| are)?( [a-z,]+){0,3} tight around (him|you)|strok(e|es|ed|ing) (himself|yourself)|(squeezes?|squeezing|grips?|gripping|pumps?|pumping) (his shaft|your shaft|his cock|your cock))\b/i, /* r2.3.16: what the owner's turn showed (two fingers along her, his thumb circling her clit) */ /* r2.3.20 (Day 20 trail): a hand around him, stroking himself */
    Ctoy: /\b(vibrator|dildo|wand|strap-?on)\b/i,
    D: /\b((have|has|having|had) sex\b|mak(e|es|ing) love\b|(cock|he|you|him) (slides|slid|pushes|pushed|sinks|sank|thrusts|eases|eased) (into|inside) (her|you|me)|fuck(s|ing|ed)? (her|me)\b|rid(e|es|ing) (his|your|him|you)\b(?! (bike|bicycle|scooter|train|home))|inside (her|me)(?=\s*[,.;!?"…—–]|\s+(and|again|slow|slowly|deep|deeper|now|then|until|while|as|fully|completely|last night)\b)|sinks down on (him|you|your cock)|took (me|her) from behind|(from|take|takes|taking) (me|her) from behind)/i,
    E: /\b(anal|ass[- ]?fuck\w*|(in|into) her ass\b|her asshole|rimm\w*)\b/i,
    F: /\b(spank\w*|slap(s|ped)? (her|his) (face|ass)|pin(s|ned)? (her|his) wrists|pull(s|ed)? (her|his) hair)\b/i,
    I1: /\b(tie[sd]? (her|his) wrists|scarf around (her|his) wrists|blindfold\w*)\b/i
  },
  sides: [
    ['yash', /(scar[^.]{0,30}\b)(left)(\s+eyebrow)/gi, 'right'], ['yash', /(\b)(right)(\s+dimple)/gi, 'left'],
    ['airi', /(beauty mark[^.]{0,30}\b)(right)(\s+eye)/gi, 'left'], ['akari', /(beauty mark[^.]{0,30}\b)(left)(\s+eye)/gi, 'right'],
    ['haruka', /(beauty mark[^.]{0,30}\b)(left)(\s+eye)/gi, 'right'], ['saki', /(beauty mark[^.]{0,30}\b)(right)(\s+collarbone)/gi, 'left']
  ],
  hindi: /\b(behenchod|bhenchod|madarchod|chutiya|bhosdi\w*)\b/i
};
G.offOpts = /\b(text|message|call|phone|whatsapp)\b/i;

/* ---------- phone chat (r1.2). Owner decisions 2026-11-11: texts may move one stat step per woman per day inside RL caps;
   explicit texting only with a woman Yash already has an on-page intimate ledger with; texts never create a first. ---------- */
G.chat = { familyAt: 630, /* r2.11: the family's morning message arrives at 10:30 Tokyo (07:00 Jaipur), never before the clock gets there */
  contact: { airi: {}, mio: { T: 1 }, saki: {}, akari: { T: 3, quest: ['Q-AKARI-1', 2] }, haruka: { T: 3 }, kaede: {} },
  allies: ['raghav', 'hiro', 'priya'], hasNumber: ['raghav'], /* r2.9: numbers Yash has from the start (data, not engine code) */
  family: 'vermas', members: ['Mummy', 'Papa', 'Dadi', 'Diya'],
  busy: /lecture|seminar|class|practice|track 6|working|service|meeting|committee|check-in|teaching|ceremon|breakfast|dinner|office hours/i,
  asleep: /sleep|early sleep/i,
  style: {
    airi: 'Types fast in bursts: two or three short messages in a row, then a correction in the next bubble. Precise when excited, vague when hurt; goes more polite than needed when something stings. When moved she turns practical (has he eaten, is he warm). Ehh / mou now and then, not every time. Emoji rarely, one at most.',
    mio: 'Short, blunt, few messages; often answers after closing. Swears at objects, not at him. Deflects with logistics. Praise disguised as complaint. Calls him Chai-boy sometimes. Never a long emotional text; the real thing comes out in a few broken words, then a practical question.',
    saki: 'Clipped. Times, places, dares. A practical question where a feeling would go. Laughs (lol, haha) at the wrong moment when nervous. Up at 5:30, asleep early. No emoji except, rarely, one.',
    akari: 'Complete, correct sentences with punctuation. Understatement as confession; a question that is an assessment. Discreet in writing: nothing anyone else could read as more than collegial unless she chooses; never names the Thursday place in a text. Replies in the evening, never in seminar.',
    haruka: 'Elegant complete British sentences that end by surprise. Writes as if her messages could be read by others, because they could. Mr. Verma unless the page has earned more. A precise question that is an order; one dry joke at her own expense, rarely.',
    kaede: 'Measured, warm-formal, unhurried. An invitation that is really an instruction. "Ara." can be a whole message. Never asks twice. Innkeeper hours: brief in the day, longer late at night from the attic.',
    raghav: 'Dry, proverb-prone, Hinglish (bhai, yaar), practical survival advice, judges by who reads the fine print.',
    priya: 'Sarcastic, quick, clipped; sends a file instead of an opinion; homesick and softens if Delhi or home comes up; never flirts.',
    hiro: 'Over-formal and apologetic, typos he corrects, says the true thing sideways, gaming references.',
    vermas: 'Family WhatsApp group "Verma Parivaar", on Jaipur time (3½ hours behind Tokyo). Mummy worries in many forms (sleep, weather, money, people, his studies), food rarely. Papa: proud, all is well, don\'t spend, hides numbers. Dadi: blessings, voice notes (write them as [voice note] plus what she says), whether he has met a nice girl. Diya: deadpan one-line deductions from anything he sends.'
  },
  familyPings: [['Mummy', 'Have you eaten? Send photo. Real photo, not konbini photo.'], ['Mummy', 'Beta, it is raining there? Wear socks. Two pairs.', 'rain'], ['Papa', 'All good here. Shop is fine. Don\'t spend unnecessarily.'], ['Dadi', '[voice note] I am sending blessings, God bless. Call your Dadi on Sunday.'], ['Diya', 'You are typing a lot for someone who says nothing is happening.', 'typed'], ['Mummy', 'Your cousin\'s wedding photos are in the group. Look properly, don\'t just like.'], ['Diya', 'Send one photo with a person in it. Mummy wants proof you have friends.'], ['Papa', 'Proud of you, beta. Study first.'], ['Dadi', 'Have you met any nice girl? Just asking. No pressure. Little pressure.']],
  sundayCall: 'Sunday: the family video call window (they will ask).',
  openers: { thinking: 'she is texting first because something today made her think of him; ground it in her own day', unseen: 'they have not seen each other for a week; her life is moving on and she says so in her way, without guilt-tripping', plan: 'about the plan they have together', news: 'something moved in her own life (see Lately) and she wants him to hear it from her; her news, her way', after: 'a short text after the scene they just shared, in her own register' },
  txt: `PHONE CHAT. You write ONLY her next text messages (1 to 4 short bubbles, like a real phone chat: lowercase is fine where it fits her, no narration, no stage directions, no quotation marks around messages, no *actions*). Then machine lines, then three short reply suggestions for Yash in HIS voice (warm, quick, self-interrupting, Hinglish when flustered; one of them may be playful, one careful, one bold). People text like people: short, sometimes nothing important, sometimes a photo described in brackets [photo: ...]. She answers the last thing said. She has her own day and does not wait for him. She may end the chat (busy, tired, annoyed, shy) with @END.
FORMAT (strict):
<bubble>
<bubble>
===
@MEM "one exact line worth remembering from this chat"   (optional)
@MOOD neutral|smile|flustered|annoyed|sad
@END   (optional: she signs off)
===
QUICK
1. <Yash reply in his own voice, under 8 words>
2. <...>
3. <...>`,
  heatRule: ['HEAT 0 for this chat: nothing romantic or sexual. Friendly, practical or cool, as the relationship stands.', 'HEAT 1 for this chat: flirting, teasing, charged and suggestive is allowed if she wants it; no explicit sexual words or descriptions.', 'HEAT 2 for this chat: she may sext explicitly if SHE wants to tonight, in her own register. Only about things they have actually done together (listed below) or plain wanting; texts never describe a new act happening, and nothing here counts as a first time.']
};
G.chatIntimateFams = { kiss: 'kissing', A: 'undressing and touching', B: 'oral', C: 'hands', Ctoy: 'a toy', D: 'sex', E: 'anal', F: 'rough play', H: 'worship', I1: 'ties' };

/* ---------- Pulse (r1.2): zero-call social feed in each person's voice; never the spine ---------- */
G.pulse = {
  mio: ['Today\'s special: whatever the supplier didn\'t screw up. (It\'s the mackerel. It\'s good.)', 'BANNED board update: people who say "just water" after sitting for two hours.', 'Closed Tuesday. Don\'t knock. Mochi will judge you through the glass.', 'New tongs. I have named them. You will not be told the name.', 'Grandma beat three regulars at mahjong before 10 a.m. Pray for them.'],
  koji: ['Tamayura gossip hour!! (there is no gossip) (there is a little gossip)', 'Mochi sat on the receipt printer again. Productivity: zero. Morale: maximum.', 'Latte art attempt #41: it is a cloud. It was meant to be a cat.'],
  airi: ['Found a 1962 paperback in Jimbocho with someone\'s pressed leaf still inside. I have questions for this stranger.', 'Library, window seat, rain. If you need me I am not available.', 'Rewrote one sentence nine times. It is now worse. Progress.', 'Yanaka cats: 4. Cats that let me pet them: 1. A good day.', 'Literature Club anthology at the May Festival, Booth 14. It contains feelings. Mine are on page 22.'],
  saki: ['6:30. Track. Cold. Worth it.', 'PB on the 200. Don\'t ask how. Ask why I\'m smiling.', 'Rest day. I am resting aggressively.', 'If you\'re at the track tomorrow, wear real shoes.'],
  akari: ['A good concert is an argument that resolves.', 'Reading list for the seminar is posted. Footnotes are not optional.'],
  haruka: ['[Office of the Principal] Welcome to all new and returning students. The University is its people.', '[Office of the Principal] The Principal\'s tea for scholarship students will be held in the Admin Tower.', '[Office of the Principal] The May Festival opens on 16 May. The University is its people, and this weekend its people sell yakisoba.'],
  kaede: ['The garden after rain. Moss holds the light differently.', 'Tonight\'s guests asked for the long dinner. The kitchen agreed.', 'New charcoal. Old paper. A good evening.'],
  raghav: ['PSA for new residents: read the back of every form. The back is where they keep the truth.', 'Chai at 2 a.m. is not a habit, it is a method.', 'Lab result: inconclusive. Mood: conclusive.'],
  hiro: ['I-I made the poha recipe a friend taught me. It was not the same. Respect to the master.', 'New raid tonight. Bringing snacks. Bringing courage (some).'],
  priya: ['Reviewer 2 has opinions again. Reviewer 2 can come and run my furnace.', 'Found a chai stall in Ikebukuro that is almost Delhi. Almost.', 'Lab at 2 a.m. is not a cry for help. It is a schedule.'],
  kapoors: ['Delhi Darbar: Sunday thali is back. Anand says come hungry. Meena says come on time.', 'Namaste Tokyo! Fresh rotis today. Round ones, even.']
};

/* ---------- UI words and colours (r1.1). Presentation only; never read by rules or prompts ---------- */
G.ui = {
  arcName: { A: 'Fine Print', B: 'Closing Time' },
  focus: { study: ['Study', 'Standing up a step (once a week, shared with coursework)'], meals: ['Tamayura shifts, for meals', 'Saves about ¥1,500. No risk.'], cash: ['Tamayura shifts, for cash', '+¥4,000. Until permission comes, cash work can raise Exposure.'], companion: ['Time with someone', 'Bond +3 with her. Once a fortnight each.'], train: ['Run and train', 'Practice towards an aptitude.'], investigate: ['Investigate', 'Opens a lead to follow up (costs ¥600).'], rest: ['Rest', 'Clears late nights. Cooking at home saves about ¥1,000.'], family: ['Family', 'Long calls home: Heart practice.'] },
  colors: { airi: '#ff9ec4', mio: '#ff9356', saki: '#4fe0bf', akari: '#ff7a7a', haruka: '#b4a0ff', kaede: '#bcd48f', yash: '#8fd0ff' },
  family: ['vermas'],          // their lines render as phone messages
  chatName: { vermas: 'Verma Parivaar' },
  short: { priya: 'Priya', genda: 'Mr. Genda', ihara: 'Mrs. Ihara', sumire: 'Grandma Sumire', kapoors: 'The Kapoors', okabe: 'Prof. Okabe', ono: 'Mr. Ono', hamada: 'Coach Hamada', vermas: 'The Vermas', fence: 'Woman at the fence' },
  questTitles: { 'Q-YASH-PERM': 'Permission to work', 'Q-AIRI-1': 'Airi and Tamayura', 'Q-MIO-1': "Tamayura's future", 'Q-MIO-2': 'The unsent apology', 'Q-AKARI-1': 'The seminar', 'Q-SAKI-1': 'The lane', 'Q-HARUKA-1': 'The Principal', 'Q-KAEDE-1': 'Yanaka', 'Q-MIO-3': 'Second-best', 'Q-MIO-4': "Mio's birthday", 'Q-MIO-5': 'Ren', 'Q-AIRI-2': 'Chosen, not default', 'Q-AIRI-3': 'The notebook', 'Q-SAKI-2': 'The knee', 'Q-AKARI-2': 'Second marker', 'Q-AKARI-3': 'Rika', 'Q-KAEDE-2': 'The roof' },
  questOwner: { 'Q-YASH-PERM': 'yash', 'Q-AIRI-1': 'airi', 'Q-MIO-1': 'mio', 'Q-MIO-2': 'mio', 'Q-AKARI-1': 'akari', 'Q-SAKI-1': 'saki', 'Q-HARUKA-1': 'haruka', 'Q-KAEDE-1': 'kaede', 'Q-MIO-3': 'mio', 'Q-MIO-4': 'mio', 'Q-MIO-5': 'mio', 'Q-AIRI-2': 'airi', 'Q-AIRI-3': 'airi', 'Q-SAKI-2': 'saki', 'Q-AKARI-2': 'akari', 'Q-AKARI-3': 'akari', 'Q-KAEDE-2': 'kaede' },
  standing: 'How the scholarship office and your faculty see you. Low standing puts the scholarship at risk.',
  exposure: 'Rises with unpermitted cash work or being reported. It never falls; the work permit stops new exposure.',
  purse: 'Spending money. ¥25,000 is added on the 1st of each month; leftovers carry over.',
  apt: { heart: 'reading people, comfort, sincerity', wit: 'talk, jokes, quick thinking', hands: 'cooking, fixing, practical help', nerve: 'risk, nerve, saying the hard thing' },
  stat: { T: 'Trust', D: 'Desire', R: 'Respect', X: 'Tension' },
  portrait: {
    yash: { skin: '#a8724a', hair: '#1b1512', style: 'waves', eyes: '#3b2416', lips: '#8a4a3a', mark: null, scar: 'R', acc: ['stubble'], top: ['#e8e1d3', 'shirt'] },
    airi: { skin: '#e8c29a', hair: '#141722', style: 'long-bangs', eyes: '#6b4320', lips: '#e07a8e', mark: 'L', acc: ['hoops', 'pendant'], top: ['#f4d6de', 'knit'] },
    mio: { skin: '#eac4a2', hair: '#7a4a24', style: 'high-knot', eyes: '#7a4c1e', lips: '#d9707a', mark: 'lip', acc: ['studs', 'pendant'], top: ['#3b2a2a', 'apron'] },
    saki: { skin: '#c99062', hair: '#6a2e1c', style: 'half-up', eyes: '#3a2414', lips: '#b44a5a', mark: null, acc: ['choker', 'cartilage'], top: ['#1f3b5a', 'track'] },
    akari: { skin: '#ecc9a8', hair: '#0f1016', style: 'low-bun', eyes: '#1f1612', lips: '#a33a4e', mark: 'R', acc: ['glasses', 'studs'], top: ['#ece6f2', 'blouse'] },
    haruka: { skin: '#ecc6a4', hair: '#7d5f96', style: 'waves', eyes: '#8a9aa6', lips: '#7e2240', mark: 'R', acc: ['gold'], top: ['#262a3a', 'suit'] },
    kaede: { skin: '#f3d8bf', hair: '#1e1612', style: 'low-twist', eyes: '#6e4524', lips: '#c25a5e', mark: null, acc: ['kanzashi'], top: ['#3a3f6a', 'kimono'] }
  }
};

/* r2.0.12: zero-call helpers for a natural story */
G.motifs = [
  ['the dabba or the spice tin', /\bdabba\b|\bspice (tin|box)\b|\bsteel (tin|box)\b/i],
  ['food and eating questions', /\bhave you eaten\b|\bdid you eat\b|\beat something\b|\blunch photo\b|\bwith (a )?vegetable\b/i],
  ['Raghav\'s folder', /\bfolder\b/i],
  ['Jaipur time and the watch', /\bjaipur time\b|\bcheap watch\b/i]];
G.crowd = [
  ['xstaff', /\b(attendant|conductor|station staff|guard|officer|porter|staff ?man|ticket|clerk at the gate)\b/i],
  ['xclerk', /\b(clerk|cashier|waitress|server|shop ?keeper|shop assistant|barista|receptionist|vendor|staff)\b/i],
  ['xoldw', /\b(old|elderly|older|grey-haired|gray-haired) (woman|lady)\b|\b(grandmother|granny|obaa-?san|auntie)\b/i],
  ['xoldm', /\b(old|elderly|older|grey-haired|gray-haired) (man|gentleman)\b|\b(grandfather|grandpa|ojii-?san)\b/i],
  ['xstuw', /\b(student|young|college|uni(versity)?) (woman|girl)\b|\b(woman|girl) (student|in a hoodie)\b|\b(female|woman) student\b/i],
  ['xstum', /\b(student|young|college|uni(versity)?) (man|guy)\b|\b(guy|man) (student|in a hoodie)\b|\bclassmate\b|\bstudent\b/i],
  ['xoffw', /\b(woman|lady|businesswoman|she|mother|wife|commuter woman)\b/i],
  ['xoffm', /\b(man|salaryman|businessman|guy|gentleman|husband|father|commuter)\b/i]];
G.crowdNo = /\b(boy|girl(?! student)|kid|child|children|toddler|baby|teen|schoolboy|schoolgirl|high[- ]?school|junior high|middle school|son|daughter|little)\b/i; // never a picture for a child; "girl student" alone stays ambiguous, so young women need "young woman"
G.crowdPoses = ['neutral', 'happy'];
G.persona = [ // how Yash comes across, read from the player's last 40 choices (tags and tone words); no save field
  ['warm', 'cool', { tags: { heart: 2, romance: 1 }, plus: /\b(warm|kind|gentle|caring|sweet|sincere|soft|reassur)/i, minus: /\b(cold|blunt|dry|curt|distant|aloof)/i }],
  ['bold', 'careful', { tags: { nerve: 2, heat: 1, romance: 1 }, plus: /\b(bold|brave|daring|direct|confident|flirt|cheeky|reckless)/i, minus: /\b(careful|cautious|quiet|shy|polite|safe|hesitant|patient)/i }],
  ['playful', 'earnest', { tags: { wit: 2 }, plus: /\b(teas|joke|joking|funny|playful|silly|light|cheeky|wry)/i, minus: /\b(earnest|serious|honest|plain|sincere|straight)/i }]];
/* r2.3.8 "Scene Lab" (owner 2026-11-19): a standalone scene from the title screen, outside the story. Personalities, voices and the
   relationships web come from the cards above; the setup declares the history. Consent, protection, stop, the reader and every other
   safety check run exactly as in the story. Groups: any mix of up to four of the six with Yash (owner 2026-11-19: "a female or a
   combination of them"); 19 §3's state items are declared by the setup, its on-page items (each woman's own words this scene, nobody else
   there, a private place) are checked every turn. */
G.days = [ /* r2.4.2 "Her own day": general human states; the page gives each woman one per day (story) or per lab scene, never the same twice running; true to her card, shown, never announced */
  'had a good day and it shows', 'tired, slower and a little more honest than usual', 'restless; would rather do something than talk',
  'quietly preoccupied with something of her own, which she may or may not mention', 'in a teasing mood', 'soft and affectionate, in no hurry',
  'a bit irritable at the world (not at him), easy to cheer up', 'unusually confident', 'shyer than usual', 'bolder than usual, and a little surprised at herself',
  'thoughtful; asks more than she tells', 'giddy over something small', 'nostalgic; something reminded her of years ago', 'focused and direct, no patience for games',
  'lazy and comfortable', 'curious about him; wants to find out something new', 'in a silly mood, laughing easily'];
G.lab = {
  stages: {
    spark: { name: 'Before the first kiss', hint: 'Never touched before tonight. Everything is open.', T: 2, D: 2, R: 2, X: 0, tier: 0, prot: 'none', done: [], talk: [] },
    first: { name: 'First time', hint: 'They have kissed and touched; tonight is the first time. Everything is open.', T: 3, D: 3, R: 2, X: 0, tier: 1, prot: 'none', done: ['kiss', 'A'], talk: [] },
    together: { name: 'Together a while', hint: 'Lovers for weeks. Everything is open.', T: 4, D: 4, R: 3, X: 0, tier: 2, prot: 'condoms', done: ['kiss', 'A', 'B', 'C', 'D', 'G1'], talk: [] },
    deep: { name: 'Deep in it', hint: 'Months in; they know each other\'s bodies. Everything is open.', T: 5, D: 5, R: 4, X: 0, tier: 3, prot: 'condoms', done: ['kiss', 'A', 'B', 'C', 'D', 'G1', 'Ctoy', 'I1', 'frame'], talk: ['Ctoy', 'I1', 'frame'] }
  },
  groupFrom: ['spark', 'first', 'together', 'deep'],
  openings: {
    date: 'walking back from a date, neither wanting the night to end, the last steps already charged',
    already: 'already alone together somewhere private, and nobody is pretending this is just a visit',
    morning: 'the morning after, warm and in no hurry to get up',
    rain: 'caught in sudden rain, soaked, ducking in somewhere private and suddenly very aware of each other',
    tease: 'a running tease between them all day finally comes to a head',
    reunion: 'together again after time apart, missing each other more than anyone admits; the catching-up can wait',
    invited: 'they asked Yash over, and from the way they look at him and at each other they already talked about tonight',
    dare: 'a dare at the end of a long night has everyone looking at Yash',
    bath: 'a bath or a hot shower that was never going to stay innocent'
  },
  seasons: { spring: [20, 'April'], summer: [111, 'July'], autumn: [204, 'October'], winter: [295, 'January'] },
  times: { M: [600, 'Morning'], A: [900, 'Afternoon'], E: [1170, 'Evening'], N: [1350, 'Late night'] },
  outfits: { o1: 'Everyday', o2: 'Beach', o3: 'Yukata', o4: 'At home', o5: 'After Dark' }, openingFit: { already: 'o5', invited: 'o5', bath: 'o5', morning: 'o5' }, /* r2.6.1: an intimate opening starts in her After Dark set (where her pictures exist) */
  knowsWhen: [[['mio', 'akari'], 'K-MIO-REDPEN']],
  /* r2.5.1 (owner): one master card per woman: G.chars[id].facts (who she is, lab-safe) + .core (her nature and range); the lab reads it here, the story card adds her story threads */
  get who() { return Object.fromEntries(['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'].map((id) => [id, G.chars[id].facts + ' ' + G.chars[id].core])); },
  yashWho: '21, from Jaipur, a Todai economics student on a scholarship. Not a seducer: women choose him because he listens, notices, cooks and is bad at hiding feeling. Voice: warm, quick, self-interrupting, funnier when nervous; earnest imperfect Japanese; a word of Hinglish under strain, not every scene. He blurts, never composes.', /* r2.3.11b: Yash in the lab, without his story threads */
  famAlias: { kissing: 'kiss', kisses: 'kiss', makeout: 'kiss', undress: 'A', undressing: 'A', strip: 'A', touch: 'A', touching: 'A', grope: 'A', groping: 'A', foreplay: 'A', grind: 'A', grinding: 'A', breasts: 'A', oral: 'B', blowjob: 'B', cunnilingus: 'B', lick: 'B', licking: 'B', fingering: 'C', fingers: 'C', handjob: 'C', hands: 'C', toy: 'Ctoy', toys: 'Ctoy', vibrator: 'Ctoy', sex: 'D', vaginal: 'D', penetration: 'D', intercourse: 'D', anal: 'E', rough: 'F', spanking: 'F', cum: 'G1', mess: 'G1', worship: 'H', scarf: 'I1', blindfold: 'I1', ties: 'I1', bondage: 'I2', denial: 'I2', roleplay: 'frame', group: 'J' }, /* r2.3.11b: the writer's plain word for a family; it then goes through every check like the code */ /* together in the lab, Mio knows who "Red Pen" is */
  voice: { /* canon 12–17 §6 condensed: lexicon, filth signature, aftermath (only in intimate lab turns) */
    airi: 'words in her range (a few, never all; vary every scene): pussy, tits, oppai, manko (a whisper that shocks her), iku, motto, kimochii, daisuki, dripping, "fill me", "cum inside me" whispered; "Yash-kun" when she wants his attention. Shy first, then asks for more in her own words.',
    mio: 'words in her range (a few, never all; vary every scene): chinko, manko, kuso, baka, iku; tits, rack, dick, load, wet, dripping, greedy cunt; a kitchen verdict on him now and then, not every scene. Orders first, melts when he turns it; praise is what breaks her.',
    saki: 'words in her range (a few, never all; vary every scene): kuso, yabai, mō dame, motto tsuyoku; dick, tits, ass, pussy, wet; "faster", "pin me", "again", "mine". Starts it and wants to be overpowered; can laugh mid-filth; breaks when pinned and called mine.',
    akari: 'words in her range (a few, never all; vary every scene): exact nouns first (clit, labia, nipples, cock; "cunt" said like a clinical noun), short crude ones as her syntax fails (wet, fuck, come, fill me); onegai shimasu, sensei, dame desu; she swears rarely, so it lands. She directs; breaks at "please, professor".',
    haruka: 'words in her range (a few, never all; vary every scene): arse, cunt, cock, bollocks, knickers, shag, bloody, fanny, spunk; "on your knees", "show me"; "darling" only in private. Commands in full sentences; vulnerability leaks through; breaks when made to wait or when the title comes off.',
    kaede: 'words in her range (a few, never all; vary every scene): goyukkuri, itte goran (say it), watashi no (mine), yoku dekita; clinical nouns murmured (nipples, cock, cunt, slick); low commands ("open", "hold", "show me", "whose"). Slow, ritual, artful; plain and unsteady when known by name and asked. Rope stays locked in the game.' },
  web: { 'airi|mio': 'childhood best friends, the rift mended; the sweet one and the loud one, who can bicker like sisters or be the softest pair in the room',
    'airi|saki': 'sun and storm: Saki teases her as too sweet and quietly protects her; Airi sees through her armour',
    'airi|akari': 'student and idol: Airi still half-worships her; Akari is careful and exact with her',
    'airi|haruka': 'a student and the Principal: Airi is dazzled, Haruka amused and generous',
    'mio|saki': 'two alphas: rivals on sight, respect earned over after-closing talk; everything becomes a contest',
    'mio|akari': 'the bartender and her quiet Thursday regular (Mio knows who "Red Pen" is now); Akari still corrects the menu',
    'mio|haruka': 'wary at first; trust earned; Mio does not defer to titles and Haruka likes her for it',
    'mio|kaede': 'second-mother warmth; Kaede fed her for years and still scolds her',
    'saki|akari': 'coach-and-scholar energy: Saki\'s directness against Akari\'s precision; unexpected affection',
    'saki|haruka': 'the Principal funds the track club: awe, ethics and a funny kind of respect',
    'saki|kaede': 'warily courteous: Kaede\'s calm against Saki\'s pace',
    'akari|haruka': 'rank and collegiality: Akari is a little afraid of her, Haruka respects the work',
    'akari|kaede': 'craft against scholarship: two precise women who notice each other',
    'haruka|kaede': 'two women of control, careful with each other, then curious',
    'airi|kaede': 'stepdaughter and stepmother, no blood: Kaede raised her and sees everything; anything between the two of them happens only if both choose it on the page, and Kaede\'s frame never runs with Airi in the room' }
};
G.frameApart = [['kaede', 'airi']]; /* canon 17 LAW: Kaede's frame never runs with Airi in the room */
G.txt.labGroup = `GROUP ({N} women with Yash). The setup made it: they chose this together, so nobody asks permission or makes a speech; it starts from the opening, in voice (a dare, an order, a laugh, a hand pulling someone in). Each keeps her own voice, pace, wants and peak; watching is taking part. Keep the room readable by name (who is where, touching whom); they touch each other too, not only him; no attention by quota. Each turn one leads at full voice (the one the move is about); the others answer and spur her in shorter lines; the lead passes, so each gets her own climb and peak. Group menus: follow one woman's lead, follow another's, bring two of them together, step back and watch, change position.`;
G.txt.voiceStory = `A discovery is a face going blank, not a briefing; withholding is silent. No ledger words (audit, receipt as account, inventory, record, information).`;
G.txt.lawStory = `A stat move needs a cause shown this turn. Interruptions come only from the constraints cued below; no new secrets; NPCs know only what they know.`;
G.txt.lab = `SCENE LAB (a standalone scene outside the story): no plot, clues, quests, events, plans, money or calendar; nobody else arrives unless the player asks. The setup is history they lived: build on it, never contradict it. Write them as the people their cards describe, never as a list of traits. A sandbox: everything is open between them, nothing is off the table, and nobody refuses or stalls; they want it and show it plainly. The first touch comes in the first turn and each turn goes further unless the player slows it; talk is short. Every spoken line in quotes; every act on the page gets its @ACT line, after "===". End the scene when it truly lands (@END scene).`;
G.warnings = { place: 'PL-ISO', perm: { approved: 'Your permission for outside work came back from MEXT: approved. The stamp is very round. Congratulations.', conditional: 'Your permission for outside work came back from MEXT: approved with conditions (hours limited, monthly report). That would need a stamp each month.', denied: 'I am sorry. MEXT did not approve the outside work. Cash work stays a risk. If anything changes, we can apply again.' }, from: 'tanabe', standing: 'Mr. Verma, the scholarship office asked me to check in. Your attendance and coursework flags need attention this month. Please come by the office. — Tanabe', exposure: 'Mr. Verma, a routine reminder: scholarship students may only work with a permit. If anything is unclear, please ask me before it becomes a problem. — Tanabe' };
return G;
})();
