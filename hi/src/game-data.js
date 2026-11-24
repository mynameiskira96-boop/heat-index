/* HEAT INDEX — GAME data (story layer). Engine never names characters or places.
   Compiled from canon v1.1 (00–07, 10–22, 30–33). 33-SPINE text never appears here: only gated terms, clue routes, clock. */
const GAME = (() => {
const G = { id: 'heat-index' };

/* ---------- calendar (CA-01..05, EN-02) ---------- */
G.cal = {
  turnMin: 20, // story minutes one turn may cover (more when the scene moves)
  start: [2026, 3, 1],           // Day 1 = Wed 1 Apr 2026 (UTC month index)
  slots: { M: [360, 720], A: [720, 1020], E: [1020, 1260], N: [1260, 1800] },
  slotOrder: ['M', 'A', 'E', 'N'],
  maxPlayedSlots: 4, // r2.2.3: morning, afternoon, evening and night can each hold a written scene (an evening no longer ends the day)
  classFrom: 6,                  // weekday class blocks from Mon 6 Apr
  holidays: { 29: 'Showa Day', 34: 'Greenery Day', 35: "Children's Day", 36: 'Substitute holiday (end of Golden Week)' }, // keyed by day number (r2)
  arcs: [{ id: 'A', name: 'Fine Print', from: 1, to: 30, tier: 2, pace: 'day' }, { id: 'B', name: 'Closing Time', from: 31, to: 85, tier: 3, pace: 'week' }],
  playableTo: 61,
  home: 'PL-RES-304',             // where Yash wakes (r2.0.1)
  sleepOver: ['PL-TAM-FLAT', 'PL-AIRI-1K', 'PL-SAKI-STUDIO', 'PL-NAK', 'PL-NAK-ATTIC', 'PL-NAK-ANNEX', 'PL-MARU', 'PL-HOTEL'], // he wakes here only after intimacy here that night                // r2 ships May; June (rest of Arc B) arrives in r2.1
  rainFrom: 75,                  // rainy season from ~Sun 14 Jun (file 21, LAW over 32 B-10)
  weather: { 4: 'April: sakura fading, cool mornings, 10–20 °C, passing showers', 5: 'May: warm and bright; Golden Week crowds, then a green, ordinary month', 6: 'June: humid and grey; first showers early in the month, the rainy season proper from mid-June' },
  income: 25000
};
G.ceilings = { A: { T: 3, D: 4, tier: 2, bond: 3 }, B: { T: 4, D: 5, tier: 3, bond: 4 }, C: { T: 4, D: 5, tier: 3, bond: 4 }, D: { T: 5, D: 5, tier: 4, bond: 5 }, E: { T: 5, D: 5, tier: 4, bond: 5 }, F: { T: 5, D: 5, tier: 5, bond: 5 } };
G.prices = { train: 190, konbini: 650, drink: 750, meal: 3000, gift: 1500, taxi: 3500 };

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
G.icPeak = /\b(climax\w*|orgasm\w*|(comes?|came|coming) (apart|undone|hard)|(falls?|fell|falling) apart|over the edge|shatter(s|ed|ing)?|unravel(s|led|ed|ing)?|(her|his|their) release|peak(s|ed|ing)?)\b/;
G.cardHard = ['Rough', 'Hungry', 'Dare'];

/* Palette lines per family (04, condensed; prompt only when the family is visible) */
G.palette = {
  kiss: 'Kissing soft to deep, neck, ears, collarbone; touch and grinding over clothes; hands at waist, hair, back.',
  A: 'Undressing or being undressed, hands under clothes, breasts and nipples, grinding, clothes half on, teasing and delay, watching each other, mutual touching, orgasm through clothes.',
  B: 'Oral on her (licking, sucking, clit focus, fingers with mouth, kept going through her peak) and on him (head, shaft, balls, slow or eager); 69 if both want it.',
  C: 'Fingering slow or hooked, handjobs, thigh and frottage play, fingers in a mouth, edging by hand.',
  Ctoy: 'A toy that was talked about first: vibrator, wand, a toy during oral or sex.',
  D: 'Penetrative sex after the protection moment: positions chosen by who leads (her on top, him on top, from behind, standing, side by side), pace slow to hard, switching, second rounds.',
  E: 'Only on her own request in her own words: lube, slow build, fingers first, her pace and her stop.',
  F: 'On her Signal and within tier: pinning, hair-pulling, spanking, orders and praise or play-level degradation she asked for; a hand may rest at a throat, never pressing.',
  G1: 'Cum on skin, swallowing, sweat, spit, the mess as part of the scene.',
  H: 'Worship tied to her own desire notes (her breasts, legs, hands, stockings, voice).',
  I1: 'A scarf at the wrists, a blindfold, talked about first; easy to undo.',
  frame: 'Her chosen frame with entry and exit words that belong to her; either can leave at once.'
};

/* ---------- places (20 §2, §4; +PL-TRAIN, PL-ISO, PL-GATE, PL-FOUND per CANON-INDEX Q6) ---------- */
// privacy: P1 private, P2 semi, P3 exposed, null = not in intimate pool. area for travel.
const P = (name, area, o = {}) => Object.assign({ name, area, privacy: null, noIntimate: false, key: null, hours: null, closedDow: null, guestCurfew: false, texture: '' }, o);
G.places = {
  'PL-TRAIN': P('Keisei Skyliner to Ueno', 'transit'),
  'PL-RES-304': P('Room 304, the Residence', 'hongo', { privacy: 'P2', guestCurfew: true, texture: 'pipes, thin walls to 305, a window onto the fire stairs' }),
  'PL-RES-305': P("Raghav's room, 305", 'hongo', { guestCurfew: true }),
  'PL-RES-LOBBY': P('Residence lobby', 'hongo', { texture: "Genda's desk, mailboxes, laminated notices" }),
  'PL-RES-KITCH': P('Residence kitchenette (2F)', 'hongo', { texture: 'one free burner, the building’s smells' }),
  'PL-RES-LAUNDRY': P('Residence basement laundry', 'hongo', { privacy: 'P2', texture: 'machines that run all night' }),
  'PL-RES-FIRE': P('Residence fire stairs', 'hongo', { privacy: 'P3', texture: 'cold metal, loud underfoot, visible from the lane' }),
  'PL-GATE': P('Akamon gate and campus lanes', 'hongo'),
  'PL-ISO': P('International Student Office', 'hongo'),
  'PL-ECON1': P('Economics Building 1', 'hongo', { privacy: 'P3', texture: 'seminar room; the red door on 4F; Rika near' }),
  'PL-ADMIN': P('Administration Tower', 'hongo', { texture: 'Ono’s antechamber, the 9th floor' }),
  'PL-LIB': P('Library stacks', 'hongo', { privacy: 'P3', texture: 'whisper rules, staff rounds' }),
  'PL-TRACK': P('Track & Field ground', 'hongo', { privacy: 'P3', texture: 'red grit, the clubhouse storeroom' }),
  'PL-HILL': P('Hill route past Yanaka cemetery', 'yanaka', { privacy: 'P3' }),
  'PL-COOP': P('Campus coop and cafeteria', 'hongo'),
  'PL-EATERY': P('Set-meal shop near the back gate', 'hongo', { hours: [660, 1260], noIntimate: true, texture: 'a counter of stools, a grill, a noren curtain at the door' }),
  'PL-FOUND': P("Faculty Housing Foundation office", 'hongo'),
  'PL-TAM-CAFE': P('Tamayura (café)', 'asagaya', { hours: [480, 1020], closedDow: 2, texture: 'siphon coffee, fried onions, the BANNED chalkboard, Mochi on the best stool' }),
  'PL-TAM-BAR': P('Tamayura (bar)', 'asagaya', { hours: [1140, 1440], hoursLate: 1500, closedDow: 2, texture: 'honey-coloured bar light, eight seats, Mochi' }),
  'PL-TAM-KITCHEN': P('Tamayura kitchen', 'asagaya', { privacy: 'P2', texture: 'walk-in cooler, Mio’s domain' }),
  'PL-TAM-BACK': P('Tamayura back room (the Closing Table)', 'asagaya', { privacy: 'P2', texture: 'felt table, a bench, Grandma’s cardigan on a hook' }),
  'PL-TAM-FLAT': P("Mio's flat above Tamayura", 'asagaya', { privacy: 'P1', texture: 'thin ceiling to the shop, Mochi’s territory' }),
  'PL-TAM-ROOF': P('Tamayura roof', 'asagaya', { privacy: 'P3', key: 'sumire' }),
  'PL-PEARL': P('Asagaya Pearl Center arcade', 'asagaya', { texture: 'shutters, tofu steam, sewing-machine rattle, fry-oil dusk' }),
  'PL-AIRI-1K': P("Airi's 1K (Kasuga side)", 'hongo', { privacy: 'P2', texture: 'cherry candles, notebooks everywhere, an old futon; the lift often out' }),
  'PL-SAKI-STUDIO': P("Saki's studio", 'hongo', { privacy: 'P1', texture: 'tape, foam rollers, spikes, protein bars' }),
  'PL-AKARI-HOME': P("Akari's apartment", 'koishikawa', { noIntimate: true }),
  'PL-HARUKA-HOME': P("Haruka's home, Seijo", 'seijo', { noIntimate: true, household: 'haruka' }),
  'PL-NAK': P('Nakamura Ryokan, Yanaka', 'yanaka', { privacy: 'P1', texture: 'wet stone, hinoki, tea steam' }),
  'PL-NAK-ATTIC': P('Ryokan attic studio', 'yanaka', { privacy: 'P1', key: 'kaede', texture: 'charcoal dust, paper' }),
  'PL-NAK-ANNEX': P('Ryokan garden annex', 'yanaka', { privacy: 'P1', key: 'kaede' }),
  'PL-NISHI': P('Nishi-Kasai (Delhi Darbar)', 'nishikasai', { texture: 'cardamom and cumin from every door' }),
  'PL-YANAKA': P('Yanaka Ginza and Nezu', 'yanaka', { texture: 'cats on walls, azaleas, a slope with a view' }),
  'PL-JIMBOCHO': P('Jimbocho book street', 'jimbocho'),
  'PL-KAPPABASHI': P('Kappabashi kitchen street', 'asakusa'),
  'PL-KORAKUEN': P('Koishikawa Korakuen', 'koishikawa', { privacy: 'P3' }),
  'PL-SENTO': P('Neighbourhood bathhouse', 'hongo', { privacy: 'P2' }),
  'PL-KONBINI': P('24-hour konbini', 'hongo', { privacy: 'P3', noIntimate: true }), // D-2: the open shop floor is never a place for acts
  // r2.0.12 everyday places, usable from anywhere (area 'any'); public, never intimate
  'PL-STREET': P('A Tokyo street', 'any', { noIntimate: true, texture: 'vending machines, bicycles, power lines, a crossing chime' }),
  'PL-STATION': P('A station concourse', 'any', { noIntimate: true, texture: 'ticket gates beeping, announcements, a river of commuters' }),
  'PL-METRO': P('A city train', 'any', { noIntimate: true, texture: 'hanging straps, a quiet carriage, the next-stop chime' }),
  'PL-PARK': P('A city park', 'any', { noIntimate: true, texture: 'benches, a pond, crows, joggers on the path' }),
  'PL-IZAKAYA': P('A neighbourhood izakaya', 'any', { noIntimate: true, hours: [1020, 1470], texture: 'paper lanterns, grilled skewers, loud tables, a counter' }),
  'PL-SHRINE': P('A neighbourhood shrine', 'any', { noIntimate: true, texture: 'a torii, gravel, a rope bell, fortune papers tied to a frame' }),
  // r2 (Arc B, 20 §2–§4)
  'PL-TORA': P("Tora-san's tofu shop", 'asagaya', { hours: [420, 1080], closedFrom: 85, texture: 'steam, a radio playing baseball, wet concrete' }),
  'PL-FEST': P('May Festival grounds (campus)', 'hongo', { texture: 'stalls, club banners, a stage, too many flyers' }),
  'PL-KAMAKURA': P('Kamakura (day trip)', 'kamakura', { texture: 'the Great Buddha, a beach, Komachi-dori crowds, a bamboo garden' }),
  'PL-MARU': P('A Marunouchi hotel', 'marunouchi', { privacy: 'P1', privateRoom: 'private guest room', texture: 'a tea room, a lobby that remembers faces, receipts with names' }),
  'PL-KARAOKE': P('Karaoke booth', 'hongo', { privacy: 'P2', texture: 'staff cameras, a time slot, surprisingly thin doors' }),
  'PL-HOTEL': P('A themed hotel', 'hongo', { privacy: 'P1', privateRoom: 'private guest room', texture: 'a price board by the hour, a clerk behind frosted glass' }),
  'PL-LEGAL': P('Legal Affairs Bureau (Kudan)', 'jimbocho', { hours: [510, 1035], weekdaysOnly: true, texture: 'numbered tickets, a fee window, forms in triplicate' })
};
G.travel = { hongo: { asagaya: 30, yanaka: 15, nishikasai: 45, jimbocho: 15, koishikawa: 15, asakusa: 25, seijo: 50, kamakura: 70, marunouchi: 15 } };

/* ---------- characters (10–18). Cards are prompt text; numbers live in state ---------- */
const C = (o) => Object.assign({ role: 'npc', aliases: [], knownAs: null, start: null, entrance: null, grid: null, look: '', card: '', desire: '', redirects: [], appetite: [], firstCards: [], fear: null, cover: false, born: null }, o);
G.chars = {
  yash: C({ name: 'Yash Verma', age: 21, born: '11-14', role: 'player',
    look: '178 cm, lean sprinter-bowler build, warm medium-brown skin, short black waves, scar through the RIGHT eyebrow, crooked grin with a LEFT dimple, stubble by evening, turmeric under his nails after cooking; rolled cotton sleeves, dark jeans, white sneakers; dented steel masala dabba; cheap watch on Jaipur time.',
    card: 'From Jaipur; MEXT scholar (¥117,000/month), 2nd-year transfer into Todai Economics; Room 304 at the Residence Hongo-Tachibana (¥92,000, thin walls). Family WhatsApp "Verma Parivaar" (Mummy tracks his meals: "Have you eaten?"). Not a seducer: women choose him because he listens, notices, cooks, solves problems and is bad at hiding feeling. Voice: warm, quick, self-interrupting, funnier when nervous; earnest imperfect Japanese; Hinglish (arre yaar, bas, pagal) under stress; estimates and apologises; reads the backs of documents; cooks when anxious (good butter chicken, poor rotis); cardamom-ginger chai, too sweet. He blurts, never composes. Private fear: everything good here is borrowed and will be called in. Weak point: the MEXT conduct clause.',
    desire: 'Attentive, patient, generous with oral, learns fast, cares more about her pleasure than looking good; grows into leading without dominating. Turn-ons: hearing exactly what she wants; being directed or pinned by an experienced woman; risk of discovery; laughter turning into moans. Register: polite first ("Tell me", "Is this okay?"), plainer and filthier as he relaxes; praises a specific detail happening now; narrates what he sees and feels in real time, never figures or sizes; one stronger Hindi curse at most once a scene (never in a frame). At the edge he goes quiet and earnest (thumbs pressing, her name said plainly, a stuttered warning, a low groan), tells mixed, never all, never in order. Body: about 20 cm, thick, slight upward curve, uncut, plenty of precum; stubble scrapes thighs by evening; two rounds normal. He never brags. Afterwards chai or water, soft talk, a little teary-happy.' }),
  airi: C({ name: 'Airi Takahashi', age: 20, born: '06-07', role: 'romance', start: { T: 1, D: 1, R: 1, X: 0 }, entrance: 'A-04', softDay: 12,
    look: '160 cm, voluptuous soft hourglass; heart-shaped face, large warm brown eyes with gold flecks, beauty mark below the outer corner of her LEFT eye, faint freckles; jet-black mid-back hair, wispy bangs; silver open-book pendant, small hoops.',
    card: '2nd-year Letters (Japanese literature), occasional modeling. Raised by stepmother Kaede ("Mom", Nakamura Ryokan, Yanaka); father Takashi in Nagoya. Mio\'s best friend since seven. The rift: at Grandpa Shigeru\'s wake she left early; Mio said a cruel thing; ~18 months of polite texts; she hasn\'t set foot in Tamayura (known to a POV only when told). Voice: fast, stops mid-sentence, hand to her mouth, brave in bursts; precise when excited, vague when hurt; when moved she gets practical ("do you want tea?"). Private notebook of stories. Earns: being chosen on purpose, specific praise, asking about her writing. Costs: being treated as the default, vague flattery, leaving in a hard moment. Tension: unresolved Mio, "default" language, plans made without her. Avoids Tamayura; changes the subject if it comes up.',
    fear: { text: 'being the default, the easy first choice', tell: 'goes more polite than the moment needs; over-prepares something for someone else', answer: 'he chooses her on purpose at a cost to himself, unannounced; she notices' },
    redirects: ['hand over her mouth, a laugh, she needs a minute', 'asks to just sit near him', 'steers his hand to her hair instead'],
    appetite: ['Tender', 'Comic', 'Quiet-risk', 'Exploratory', 'Lazy'], firstCards: ['Tender', 'Comic'],
    desire: 'Slow, romantic, sensory; follows first, then asks for what she wants. Breasts very sensitive (worship and paizuri). Also a silk scarf at the wrists, gentle spanking, oil, almost-getting-caught, being gently pinned. Control breaks when sincerely praised. Register: soft, breathy, a writer\'s mind turning filthy; whispers the most explicit things and blushes at her own voice; "Yash-kun" climbs through the scene. Lexicon: pussy, tits, "cum inside me" whispered like a revised sentence; oppai, manko (a whisper that shocks her), iku, motto, kimochii, daisuki; dripping, "fill me". Peak tells (mix, vary): pink flush, shaking thighs, a held silence before the sound, his name breaking out. Afterwards long cuddle, forehead kisses, snacks or a bath; wants it known it meant something (shown, not said). Never childlike or "innocent" framing.',
    grid: { wk: { M: 'lectures', A: 'library / free after 15:00 (Wed lit club)', E: 'her 1K, writing', N: 'notebook, rarely out' }, sat: { M: 'free / modeling', A: 'Jimbocho or modeling', E: 'open', N: 'open' }, sun: { M: 'Yanaka ryokan with Kaede', A: 'Yanaka, back by dusk', E: 'open', N: 'writing' } } }),
  mio: C({ name: 'Mio Suzuki', age: 22, born: '05-05', role: 'romance', start: { T: 0, D: 1, R: 1, X: 2 }, entrance: 'A-06', softDay: 24,
    look: '158 cm, extreme plush hourglass; round heart-shaped face, warm brown eyes (sharp when fighting), beauty mark just below the centre of her LOWER LIP; warm brown hair in a messy high knot at work; flushes across cheeks, chest and ears; chipped short nails.',
    card: 'Runs Tamayura (Asagaya Pearl Center) with Grandma Sumire; not a student; lives above with the cat Mochi. Grandpa Shigeru died twenty months ago. Ex Ren Kimura now works for the developer and keeps turning up smiling. The rift with Airi: she said the cruel thing at the wake, never apologised, has typed and deleted it. Voice: direct, profane, abrasive or affectionate humour; kicks the machine, folds the towel, deflects with logistics; never a therapeutic speech; says the real thing in a few broken sentences while her hands work. "Chai-boy" for Yash. Earns: holding ground, real work at Tamayura, staying after she\'s sharp, kitchen competence. Costs: pity, rescuing, going quiet and leaving, unverifiable compliments. Tension: being second to Airi or Saki, Ren, being "the fun one", being handled. Only free Tuesdays and after closing.',
    fear: { text: 'being second-best, fun, temporary', tell: 'louder, faster, a score kept aloud, then a sudden practical task', answer: 'he stays when she is at her worst and not performing, and just does the dishes' },
    redirects: ['puts something in his hands and goes back to work', 'closing time, ask then, or don\'t', 'swears at an object, not at him'],
    appetite: ['Dare', 'Comic', 'Hungry', 'Competition', 'Reunion'], firstCards: ['Comic', 'Dare'],
    desire: 'Fast, argumentative, laughing: bossy, then melts when he turns it. Counters and storerooms, biting and scratching, filthy talk both ways, cooking turned into sex, light spanking, rough then tender. Control breaks when she is out-argued and held. Register: profane, keeps score aloud, food-critic names for his cock and technique; holds back "please" until out-argued, then a furious wrecked plea in her own words. Lexicon: chinko, manko, kuso, baka, iku; twat, tits, dick, load, dripping, greedy cunt. Peak tells (mix): swearing collapsing into half-words and laughter, thighs clamp, teeth in his shoulder, short hard bursts. Afterwards stalks off and returns with something hot ("eat"). Never pity-sex or "I\'ll let you win".',
    grid: { tam: true } }),
  saki: C({ name: 'Saki Hayashi', age: 21, born: '10-22', role: 'romance', start: { T: 0, D: 1, R: 1, X: 1 }, entrance: 'A-15', softDay: 35,
    look: '167 cm, tall athletic hourglass, toned with extreme curves, very long powerful legs; defined jaw, narrow espresso-brown eyes, beauty mark on her LEFT collarbone, silver cartilage piercing in the left ear; very long chestnut waves; warm caramel tan; black choker, fitness watch, hair tie on wrist.',
    card: '3rd-year Sports Science; sprinter, hurdler, long jumper under Coach Hamada; part-time fitness coaching. Faded knee scar from an injury that nearly ended her career: she tells nobody. Voice: clipped commands, practical question where a feeling would go, laughs at the wrong moment when nervous; bets and dares are tools, not tics. Earns: taking a dare, honest limits, showing up at 6:30. Costs: coddling, losing on purpose, vanishing before a race. Tension: rivalry with Mio, being one of many, the knee noticed publicly. Hard to catch outside training.',
    fear: { text: 'that ambition and softness can\'t coexist: strong or loved, not both', tell: 'a joke about timing, then a dare that makes no sense', answer: 'he sees the scar without pity and turns up at 6:30 the next day' },
    redirects: ['"Not now. Run first. Ask me after."', 'a laugh and a hard poke to the sternum', 'uses the stopwatch for something real'],
    appetite: ['Dare', 'Competition', 'Hungry', 'Quiet-risk', 'Reunion'], firstCards: ['Dare', 'Comic'],
    desire: 'Athletic, competitive, sweaty; she starts it and wants to be overpowered. Light switch play, sweat and oil, hair-pulling, light spanking, rooftops, voice, marking, being called "mine". Control breaks when pinned and called mine. Register: husky, short commands, dares and bets, limits said plainly. Lexicon: kuso, yabai, mō dame, motto; dick, tits, ass, pussy, wet; "go", "faster", "pin me", "again", "mine". Peak tells (mix): breath held, rigid and silent, thighs lock, then a cracked laugh or curse and full-body shaking. Afterwards massage, water, unexpectedly soft. The knee is never erotic or a weakness.',
    grid: { seg: { wk: [[360, 390, 'up early, on her way to the track', null], [390, 510, 'track session', 'PL-TRACK'], [510, 960, 'classes / library', null], [960, 1110, 'practice', 'PL-TRACK'], [1110, 1260, 'coaching at the track', 'PL-TRACK', [2, 4]], [1110, 1260, 'after practice: dinner, then home', null, [1, 3, 5]], [1260, 1800, 'stretching, early sleep', null]], sat: [[360, 390, 'up early, on her way to the track', null], [390, 510, 'track session', 'PL-TRACK'], [510, 960, 'classes / library', null], [960, 1110, 'team practice', 'PL-TRACK'], [1110, 1260, 'after practice: dinner, then home', null], [1260, 1800, 'stretching, early sleep', null]] }, /* r2.1.7 (R-08): minute segments; ends of coaching not in the grid text (kept to the slot end, as before). r2.2.4 (canon 14): Saturday is her Mon–Sat day without coaching; meets only on race weekends (dates not yet in data) */ wk: { M: 'track 6:30–8:30, then class', A: 'classes / library; practice from 16:00', E: 'practice to 18:30; coaching Tue/Thu', N: 'stretching, early sleep' }, sat: { M: 'track 6:30–8:30, then class or library', A: 'classes / library; team practice from 16:00', E: 'practice to 18:30, then dinner and home', N: 'stretching, early sleep' }, sun: { M: 'recovery run alone', A: 'free', E: 'free', N: 'free' } } }),
  akari: C({ name: 'Akari Fujisawa', age: 32, born: '09-12', role: 'romance', start: { T: 1, D: 0, R: 1, X: 0 }, entrance: 'A-07', cover: true, softDay: 45,
    look: '168 cm, elegant voluptuous hourglass, long legs in heels; refined oval face, sharp almond near-black eyes, small beauty mark below the outer corner of her RIGHT eye; long black hair in a sleek low bun at work; thin-rimmed reading glasses; red pen.',
    card: 'Assistant professor of Japanese Economics; Yash\'s Japanese Economic History seminar (Mon/Thu M); 4th-floor office with a red door; assistant Rika Tsuda usually near (not private). Married to Kazuya (36, loan officer): polite, comfortable, sexually dormant marriage. Thursday nights alone at Tamayura (~20:00–22:30) to be unrecognised; Mio privately calls her "Red Pen" and doesn\'t know she\'s a professor. She has read Yash\'s application. Voice: precise, dry, understatement as confession, questions that are assessments, corrections that are kindnesses. Earns: rigorous argument, discretion, seeking her mind. Costs: flippancy about her marriage or career, "forbidden/naughty", pity. Tension: exposure risk, being talked about. Never grades or position as leverage.',
    fear: { text: 'being interesting only as a transgression', tell: 'uncaps the pen, writes nothing, caps it; speech gets more correct', answer: 'he argues with her in earnest where flirting would be easier, at a cost' },
    redirects: ['"That is a good question. It is not a good question here."', 'caps the pen; end of sentence', 'a slip of paper with a time on it, or not'],
    appetite: ['Ritual', 'Tender', 'Quiet-risk', 'Reunion', 'Exploratory'], firstCards: ['Tender', 'Ritual'],
    desire: 'Controlled, deliberate, verbal; she directs. A chosen professor/student frame (entry and exit words theirs, real grades never leverage), edging and denial both ways, elegant restraint, praise like grading. Control breaks at "please, professor". Register: low, precise, exact anatomical nouns first, syntax failing under intensity into short crude words; at most one academic line per scene. Peak tells (mix): narrates until syntax fails mid-clause, long silent flutter, eye contact to the last second. Afterwards softer, quiet talk, being held. Kazuya is never contempt or leverage.',
    grid: { mon: { M: 'seminar', A: 'office', E: 'home', N: 'home' }, wk: { M: 'teaching / admin', A: 'office (red door), Rika around', E: 'home or colleagues', N: 'home' }, thu: { M: 'seminar', A: 'office hours', E: 'walks; Tamayura from ~20:00', N: 'Tamayura until ~22:30' }, sat: { M: 'home', A: 'writing / concert', E: 'home', N: 'home' }, sun: { M: 'home', A: 'music', E: 'home', N: 'home' } } }),
  haruka: C({ name: 'Haruka Voss', age: 36, born: '09-05', role: 'romance', start: { T: 0, D: 0, R: 1, X: 0 }, entrance: 'A-19', cover: true, softDay: 90,
    look: '170 cm in 4–5 inch heels, mature hyper-voluptuous hourglass; strikingly beautiful, pale grey-blue eyes, beauty mark below the outer corner of her RIGHT eye, tiny mole on her LEFT collarbone; lilac-purple hair in a full, wavy shoulder-length bob; deep berry lips, small gold hoops, a fine gold chain; stockings.', /* r2.3.8: the owner's new look (Haruka art, Nov 2026) */
    card: 'Principal of the University of Tokyo. Born in London (English father, Japanese mother). Husband Hiroshi Mizuno (Meiwa Foods), home in Seijo; chief of staff Mr. Ono; a locked desk drawer; Earl Grey with two sugars when nervous. Voice: velvet British-inflected authority, complete sentences that end by surprise, a precise question that is an order, one dry joke at her own expense. "Mr. Verma" in public. Admin Tower needs a reason; Ono guards the schedule. Earns: plain honesty, competence beyond her title, being asked her opinion where nothing is in her gift. Costs: name-dropping, grovelling, exposure, treating her as a prize. Firewall: recuses from anything touching Yash once a relationship exists.',
    fear: { text: 'that competence is the only thing she has ever been loved for', tell: 'a perfectly level voice, then a sudden procedural question', answer: 'he wants her when she has nothing to offer, or includes her as a person in a decision' },
    redirects: ['"Not in this building, Mr. Verma."', 'a long pause, then "Sit down. I\'ll tell you when."', 'straightens a pen that was already straight'],
    appetite: ['Ritual', 'Reunion', 'Quiet-risk', 'Hungry', 'Lazy'], firstCards: ['Ritual', 'Tender'],
    desire: 'Slow, regal, unhurried; she commands; highest libido in the cast. A chosen Principal/title frame, stockings, light restraint she chooses, being taken after being in control all day. Control breaks when made to wait or when she loses her title. Register: velvet and imperious, British filth (arse, cunt, cock, knickers, shag, bloody, fanny); never says please until it breaks her. Peak tells (mix): multiple, fast recovery, floods and says so, raw once the title is gone, or silent with the voice level while the body fails. Her children are never in or near any sexual beat; Hiroshi is never contempt.',
    grid: { wk: { M: 'Admin Tower', A: 'meetings', E: 'official dinners / Seijo', N: 'home' }, sat: { M: 'family', A: 'family', E: 'family', N: 'home' }, sun: { M: 'family', A: 'family', E: 'family', N: 'home' } } }),
  kaede: C({ name: 'Kaede Takahashi', age: 46, role: 'romance', start: { T: 0, D: 0, R: 0, X: 0 }, entrance: 'A-18', softDay: 70,
    look: '~165 cm, soft heavy hyper-voluptuous hourglass, looks early thirties; composed warm oval face, long-tilted amber-brown eyes, small beauty mark on the nape; long deep brown-black hair in a low twist with a lacquered kanzashi; ink or charcoal on her fingertips; muted indigo or plum komon.',
    card: 'Airi\'s stepmother (no blood relation) who raised her: "Mom". Eleven years divorced from Takashi. Owner-hostess of Nakamura Ryokan, Yanaka (her late mother\'s inn); former erotic illustrator, still draws in the attic. Voice: serene keigo with a blade; "Ara" as a warning; an invitation that is a command; fills silences with instructions; never asks twice. Earns: being asked and known by name, craft interest, respect for the inn\'s rhythms. Costs: going around her via Airi, ignoring Airi. Likes good charcoal, properly whisked tea, a repair done quietly. Visits need a reason; guests and staff are around.',
    fear: { text: 'that loving Yash would betray the mothering of Airi; being only the elder', tell: '"Ara." Then a task. A cup set down very precisely', answer: 'he asks her, Kaede, by name, what she wants, and waits, at a cost' },
    redirects: ['two cups of tea: "Sit."', '"Ara." and the sentence ends', 'hands him a task: not tonight'],
    appetite: ['Ritual', 'Tender', 'Lazy', 'Quiet-risk', 'Reunion'], firstCards: ['Tender', 'Ritual'],
    desire: 'Slow, ritualised, artful: kinbaku (she can rig and receive, rope safety absolute), oil massage, mature claiming ("say it"), deep tenderness after. Control breaks when known by name and asked. Register: low, slow, amused; clinical nouns like margin notes; low commands ("open", "hold", "show me", "whose"). Her frame (two adults; no age or youth markers ever; Airi never named inside) opens only on her "Come here" and closes on "Yash". Afterwards tea, a blanket, she sketches him asleep. Never a stand-in for anyone\'s mother.',
    grid: { wk: { M: 'breakfast service, guests', A: 'check-in 15:00, tea', E: 'dinner service', N: 'attic studio' }, sat: null, sun: { M: 'Airi visits', A: 'family quiet', E: 'dinner service', N: 'attic studio' } } }),
  rin: C({ name: 'Rin', age: 10, role: 'minor', household: 'haruka' }),
  sora: C({ name: 'Sora', age: 7, role: 'minor', household: 'haruka' }),
  raghav: C({ name: 'Raghav Mehra', age: 28, role: 'ally', card: 'Materials PhD, room 305, "Raghav bhai". Dry, proverbs, Hinglish; judges by who reads the fine print. Keeps a spreadsheet he doesn\'t show; shares slowly; won\'t lie. Doesn\'t know who is behind anything or where money goes.' }),
  hiro: C({ name: 'Hiro Matsuda', age: 21, role: 'ally', card: 'Yash\'s buddy student, mechanical engineering. Gamer, sweet, over-formal, stammers, bows at the wrong moment, says the true thing sideways; treats Yash\'s cooking as religion.' }),
  genda: C({ name: 'Mr. Genda', age: 60, role: 'ally', card: 'Residence manager: clipboard and flashlight, officious, wounded; "Rules are rules"; patrols ~21:00 and ~23:00; no guests after 21:00. Complies with orders he won\'t explain; protective of his family; lies badly.' }),
  ihara: C({ name: 'Mrs. Ihara', age: 58, role: 'ally', card: 'Residence housekeeper: brisk, kind; knows who comes and goes; feeds the hungry and tells nobody.' }),
  tanabe: C({ name: 'Tanabe', age: 35, role: 'ally', card: 'International Student Office clerk: careful, paperwork-fond, wants to be asked not argued with. "That would need a stamp."' }),
  minh: C({ name: 'Minh', age: 23, role: 'ally', card: 'Vietnamese resident at the Residence; politeness as armour.' }),
  sumire: C({ name: 'Grandma Sumire', age: 74, role: 'ally', card: 'Raised Mio above Tamayura; ruthless at mahjong; sees everything, says half; six-word devastations placed like tiles; feeds first, asks later; holds the roof key.' }),
  koji: C({ name: 'Koji Arai', age: 27, role: 'ally', card: 'Tamayura barista: cheerful chaos, breathless gossip, nicknames that change mid-sentence; leaks secrets by accident, never malice.' }),
  ume: C({ name: 'Ume-san', age: 71, role: 'ally', card: 'Alterations stall in the arcade; neighbourly warmth with steel under it; a holdout.' }),
  tora: C({ name: 'Tora-san', age: 68, role: 'ally', card: 'Tofu shop in the arcade; neighbourly, stubborn; a holdout.' }),
  kapoors: C({ name: 'Anand and Meena Kapoor', age: 52, role: 'ally', card: 'Delhi Darbar, Nishi-Kasai. Anand (52): booming host who feeds everyone. Meena (49): runs the books, sees through people, a quiet question afterwards.' }),
  rika: C({ name: 'Rika Tsuda', age: 29, card: 'Akari\'s doctoral assistant; sharp-eyed; a precise neutral question that is a net.' }),
  ono: C({ name: 'Mr. Ono', age: 50, card: 'Haruka\'s chief of staff: immaculate, discreet, one exact sentence; doors close without sound.' }),
  okabe: C({ name: 'Prof. Okabe', age: 66, card: 'Foundation director: avuncular, warm, "Please, call me sensei-ji"; signs every Residence form; never sinister on the page.' }),
  ren: C({ name: 'Ren Kimura', age: 25, card: 'Mio\'s ex; developer\'s acquisitions rep; handsome, smiling, first-name familiarity; believes he is the reasonable one.' }),
  natsu: C({ name: 'Natsu Ishii', age: 21, card: 'Saki\'s hyper teammate and wingwoman; shouts the thing Saki won\'t.' }),
  hamada: C({ name: 'Coach Hamada', age: 54, card: 'Gruff; reads a stopwatch like scripture; grunts as paragraphs.' }),
  miyu: C({ name: 'Miyu Sasaki', age: 20, card: 'Airi\'s cheerful literature-club friend who sees more than she says.' }),
  priya: C({ name: 'Priya Nair', age: 25, role: 'ally', card: 'Raghav\'s labmate, PhD. Sarcastic, quick, homesick; hands over folders rather than compliments; softens when Delhi or home comes up. Wants proof, and a reason to stay. Never romantic, never sexual.' }),
  anand: C({ name: 'Anand Kapoor', age: 52, role: 'ally', of: 'kapoors', card: 'Delhi Darbar host, Nishi-Kasai. Booming; feeds everyone; his greeting arrives down the street before he does. Wants Amit settled and the neighbourhood intact.' }),
  meena: C({ name: 'Meena Kapoor', age: 49, role: 'ally', of: 'kapoors', card: 'Runs the books at Delhi Darbar; sees through people; lends saris and dupattas without being asked. A quiet question afterwards, never during.' }),
  amit: C({ name: 'Amit Kapoor', age: 22, role: 'ally', of: 'kapoors', card: "The Kapoors' nephew, new in Tokyo. Eager, gelled hair, polo shirts; job hunting; his Japanese is better than his interviews." }),
  vermas: C({ name: 'the Vermas', card: 'WhatsApp family, all adults: Mummy Sunita (49, teacher; photo of a plate = have you eaten), Papa Rajesh (52, textile trader, loan-strained shop; all is well, beta), Dadi (79; ghee voice notes), Diya (27, his elder sister, engineer in Bangalore; one-word deductions).' }),
  kanzaki: C({ name: 'Kanzaki', role: 'antagonist', knownAs: 'a courteous man in a tidy suit with unusually clean hands', card: 'Seen, never explained. Courteous, quiet, frightening through stillness.' }),
  fence: C({ name: 'the Fence Woman', role: 'antagonist', knownAs: 'a woman in a grey coat at the fence', card: 'Watches; never makes contact.' })
};
G.romance = ['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'];
G.kin = { // r2.0.2: Yash's family (canon 11 §1). Fixed facts; ages checked in code (CH-01). Texts from them go to the family chat.
  mummy: { name: 'Mummy', full: 'Mummy (Sunita)', age: 49, role: 'his mother, a teacher in Jaipur; tracks his meals', g: 'f', re: /\b(Mummy|Sunita|Maa|(?:your|my|his) (?:mother|mum|mom))\b/i },
  papa: { name: 'Papa', full: 'Papa (Rajesh)', age: 52, role: 'his father, a textile trader; the shop is strained by loans', g: 'm', re: /\b(Papa|Rajesh|(?:your|my|his) (?:father|dad))\b/i },
  dadi: { name: 'Dadi', full: 'Dadi', age: 79, role: 'his grandmother; asks about ghee', g: 'f', re: /\b(Dadi|(?:your|my|his) grand(?:mother|ma))\b/i },
  diya: { name: 'Diya', full: 'Diya', age: 27, role: 'his elder sister (six years older), an engineer in Bangalore; deadpan spy', g: 'f', re: /\b(Diya|Didi|(?:your|my|his) (?:elder |older |big )?sister)\b/i } };
G.dabba = 'Mummy\'s seven-compartment dented steel masala dabba: the spices, the pantry'; // canon 11 §2
G.male = ['yash', 'raghav', 'hiro', 'genda', 'koji', 'tora', 'okabe', 'ren', 'hamada', 'ono', 'kanzaki', 'minh', 'anand', 'amit'];
G.extras = { // r2.0.2: canon people the writer may mention who have no card of their own (10 §1, 18). Ages checked in code; never sexual.
  kazuya: { name: 'Kazuya Fujisawa', age: 36, g: 'm', role: "Akari's husband, a senior loan officer at a bank" },
  hiroshi: { name: 'Hiroshi Mizuno', age: 40, g: 'm', role: "Haruka's husband, Meiwa Foods executive" },
  takashi: { name: 'Takashi Takahashi', age: 50, g: 'm', role: "Airi's father in Nagoya, phone only" },
};
G.sidePoses = { // r2.0.9: side-cast pose moods in file order (p1, p2, …); never sexual, everyday outfit only (SIDE-CAST-PROMPTS)
  raghav: ['neutral', 'happy', 'think', 'sad'], hiro: ['neutral', 'happy', 'shy', 'excited'], genda: ['neutral', 'happy', 'upset', 'hurt'], koji: ['neutral', 'happy', 'excited', 'shy'],
  priya: ['neutral', 'happy', 'tease', 'sad'], sumire: ['neutral', 'happy', 'tease', 'upset'], ren: ['neutral', 'happy', 'tease', 'hurt'],
  ihara: ['neutral', 'happy'], tanabe: ['neutral', 'think'], rika: ['neutral', 'think'], ono: ['neutral', 'think'], okabe: ['neutral', 'happy'], ume: ['neutral', 'happy'], tora: ['neutral', 'happy'],
  hamada: ['neutral', 'upset'], natsu: ['neutral', 'excited'], minh: ['neutral', 'hurt'], miyu: ['neutral', 'tease'], anand: ['neutral', 'happy'], meena: ['neutral', 'think'], amit: ['neutral', 'excited'] };
G.regulars = { // r2.0.10: who would plausibly be around (place: [id, where, from, to, days?]); days: 'wk' weekdays, 'we' weekend; open hours and closures still apply
  'PL-TAM-CAFE': [['koji', 'behind the counter', 480, 1020], ['mochi', 'on the best stool', 480, 1020], ['sumire', 'at the mahjong table in the back', 780, 1020]],
  'PL-TAM-BAR': [['koji', 'behind the bar', 1140, 1500], ['mochi', 'on the best stool', 1140, 1500]],
  'PL-PEARL': [['tora', 'in the tofu-shop steam', 300, 1080], ['ume', 'behind her alterations curtain', 600, 1110]],
  'PL-TORA': [['tora', 'at his tofu vats', 300, 1080]],
  'PL-RES-LOBBY': [['genda', 'at his desk with the clipboard', 480, 1230], ['ihara', 'with her mop and the day’s news', 420, 720]],
  'PL-RES-KITCH': [['raghav', 'making chai at an odd hour', 1260, 1320], ['minh', 'reheating something quietly', 1140, 1320], ['genda', 'on his 21:00 patrol, flashlight and clipboard', 1260, 1290], ['genda', 'on his 23:00 patrol, flashlight and clipboard', 1380, 1410]],
  'PL-ISO': [['tanabe', 'behind a stack of forms', 540, 1020, 'wk']],
  'PL-ECON1': [['rika', 'near the red door, typing', 540, 1140, 'wk']],
  'PL-ADMIN': [['ono', 'in the antechamber on nine', 510, 1140, 'wk']],
  'PL-TRACK': [['hamada', 'with his stopwatch', 900, 1140, 'wk'], ['natsu', 'warming up loudly', 900, 1140, 'wk'], ['hamada', 'with his stopwatch', 480, 720, 'we'], ['natsu', 'stretching on the infield', 480, 720, 'we']],
  'PL-COOP': [['hiro', 'with a tray and a game on his phone', 690, 810, 'wk']],
  'PL-NISHI': [['anand', 'at the door of Delhi Darbar', 660, 1320], ['meena', 'at the till with the books', 660, 1320], ['amit', 'folding napkins, practising interview answers', 1020, 1260]],
  'PL-YANAKA': [['mochi', null, 0, 0]] };
/* ---------- r2.1 "World I": the live map, travel, solo activities and Yash's energy (zero calls). Pins are percent positions on the map images (claude/MAP-PROMPTS.md); a drawn map stands in until they exist. ---------- */
G.world = {
  maps: { hongo: 'Hongo & Yanaka', asagaya: 'Asagaya', tokyo: 'Tokyo' },
  areas: { hongo: { map: 'hongo', mins: 0, yen: 0 }, yanaka: { map: 'hongo', mins: 15, yen: 0, walk: true }, asagaya: { map: 'asagaya', mins: 30, yen: 210 }, koishikawa: { map: 'tokyo', mins: 15, yen: 170 }, jimbocho: { map: 'tokyo', mins: 20, yen: 170 }, asakusa: { map: 'tokyo', mins: 25, yen: 210 }, nishikasai: { map: 'tokyo', mins: 45, yen: 310 } }, // from Hongo (canon 20 §3: Hongo–Asagaya ~30 min; train ¥170–210; last trains ~midnight; a taxi ¥3,000–4,000)
  taxi: 3500, lastTrain: 1440, firstTrain: 300,
  // pin: [map, x%, y%]; group: places shown as one pin; show: when the place appears on the map (default: always)
  pins: {
    RES: { name: 'Residence', pin: ['hongo', 14, 61], places: ['PL-RES-304', 'PL-RES-305', 'PL-RES-LOBBY', 'PL-RES-KITCH', 'PL-RES-LAUNDRY'] },
    'PL-GATE': { name: 'Akamon', pin: ['hongo', 26, 47] }, 'PL-ECON1': { name: 'Econ 1', pin: ['hongo', 11, 24] }, 'PL-ISO': { name: 'Student Office', pin: ['hongo', 46, 35] }, 'PL-ADMIN': { name: 'Admin Tower', pin: ['hongo', 32, 26], appointment: true },
    'PL-LIB': { name: 'Library', pin: ['hongo', 53, 21] }, 'PL-TRACK': { name: 'Track', pin: ['hongo', 21, 10] }, 'PL-COOP': { name: 'Coop', pin: ['hongo', 46, 11] }, 'PL-EATERY': { name: 'Set-meal shop', pin: ['hongo', 50, 53] },
    'PL-KONBINI': { name: 'Konbini', pin: ['hongo', 40, 64] }, 'PL-SENTO': { name: 'Bathhouse', pin: ['hongo', 16, 78] }, 'PL-SHRINE': { name: 'Shrine', pin: ['hongo', 41, 80] }, 'PL-STATION': { name: 'Station', pin: ['hongo', 60, 87] },
    'PL-HILL': { name: 'Hill path', pin: ['hongo', 87, 26] }, 'PL-NAK': { name: 'Ryokan', pin: ['hongo', 77, 43], show: 'kaede' }, 'PL-YANAKA': { name: 'Yanaka Ginza', pin: ['hongo', 85, 72] },
    TAM: { name: 'Tamayura', pin: ['asagaya', 64, 64], places: ['PL-TAM-CAFE', 'PL-TAM-BAR'], show: 'tam' }, 'PL-PEARL': { name: 'Pearl Center', pin: ['asagaya', 38, 54], show: 'tam', hide: ['tora'] }, 'PL-TORA': { name: 'Tofu shop', pin: ['asagaya', 27, 80], show: 'tam' },
    'PL-PARK': { name: 'Park', pin: ['asagaya', 62, 12] }, 'PL-IZAKAYA': { name: 'Izakaya', pin: ['asagaya', 14, 46] },
    'PL-KORAKUEN': { name: 'Korakuen', pin: ['tokyo', 55, 33] }, 'PL-JIMBOCHO': { name: 'Jimbocho', pin: ['tokyo', 32, 46] }, 'PL-KAPPABASHI': { name: 'Kappabashi', pin: ['tokyo', 66, 45] }, 'PL-NISHI': { name: 'Nishi-Kasai', pin: ['tokyo', 88, 60], show: 'kapoors' }
  },
  links: [['tokyo', 'hongo', 52, 15], ['tokyo', 'asagaya', 15, 27], ['hongo', 'tokyo', 60, 95], ['asagaya', 'tokyo', 45, 30]], // [on map, opens map, x%, y%]: r2.1.5 placed on the owner's pictures
  mapShape: { hongo: '768/1152', asagaya: '1024/754', tokyo: '768/1152' }, // picture proportions (width/height)
  favourEvery: 14, favourCap: 2, // r2.1.5: one map favour per person per 14 days; it can lift rapport to 'friendly' (2) at most
  energy: { max: 5, start: 5, afterLate: 3, tired: 1, nightAt: 1380 }, // r2.1 (owner D-10): low energy changes options, never blocks the story
  mealsPerDay: 3,
  acts: [ // solo activities; lines are short zero-call vignettes (owner reviews them with the r2.1.5 packs)
    { id: 'study', label: 'Study', icon: 'book', at: ['PL-LIB', 'PL-RES-304', 'PL-COOP'], hours: { 'PL-LIB': [540, 1260] }, mins: 120, energy: -1, effect: 'study', hard: true, lines: ['Two hours with the reading list. The margins fill up faster than the pages.', 'You rewrite the same paragraph four times; the fifth one is actually good.', 'A footnote sends you down a hole and you come back with something useful.'] },
    { id: 'meals', label: 'Work a shift (for meals)', icon: 'food', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], need: 'work', mins: 240, energy: -2, effect: 'meals', hard: true, lines: ['Four hours of plates, glasses and Koji’s nicknames. You eat at the end, standing up.', 'The rush comes in a wave and goes out again. Someone hands you a bowl at the end without a word.'] },
    { id: 'cash', label: 'Work a shift (for cash)', icon: 'yen', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], need: 'work', mins: 240, energy: -2, effect: 'cash', hard: true, lines: ['Four hours on your feet. The envelope at the end is thin and very welcome.', 'You learn which regular wants his glass cold and which wants it never mentioned.'] },
    { id: 'cook', label: 'Cook something', icon: 'food', at: ['PL-RES-KITCH'], mins: 60, energy: 1, yen: 300, meal: true, effect: 'train:hands', lines: ['Dal on the one free burner. The whole floor knows by the end.', 'A masala omelette, a little too much chilli, exactly right.', 'Rotis again. One is round. You take a photo of it for Mummy.'] },
    { id: 'run', label: 'Go for a run', icon: 'run', at: ['PL-HILL', 'PL-GATE', 'PL-TRACK'], mins: 45, energy: -1, effect: 'train:nerve', hard: true, lines: ['The last stretch takes everything you have and gives back a clear head.', 'You find a pace and keep it, past the vending machines and one very judgemental cat.'] },
    { id: 'browse', label: 'Browse the shelves', icon: 'book', at: ['PL-JIMBOCHO'], hours: { 'PL-JIMBOCHO': [600, 1140] }, mins: 60, energy: 0, effect: 'train:wit', lines: ['A second-hand economics book with someone’s furious pencil notes. You buy it for the notes.', 'You read a whole chapter standing up. The owner pretends not to mind.'] },
    { id: 'tools', label: 'Look at kitchen tools', icon: 'shop', at: ['PL-KAPPABASHI'], hours: { 'PL-KAPPABASHI': [600, 1080] }, mins: 60, energy: 0, effect: 'train:hands', lines: ['A wall of knives, each with a price that makes you put your hands in your pockets.', 'You find the exact tongs a certain bartender would approve of, and remember the price.'] },
    { id: 'bath', label: 'Have a bath', icon: 'bath', at: ['PL-SENTO'], hours: { 'PL-SENTO': [900, 1440] }, mins: 60, energy: 2, yen: 520, once: true, lines: ['Hot water up to your chin. An old man nods at you like you have passed a test.', 'The mural is Mount Fuji, a little cracked. You stay until your fingers wrinkle.'] },
    { id: 'konbini', label: 'Grab food', icon: 'food', at: ['PL-KONBINI'], mins: 15, energy: 1, yen: 600, meal: true, lines: ['Onigiri, a tea, a fried chicken you will regret by morning.', 'The clerk scans everything in one smooth motion and bows, very slightly, to your onigiri.'] },
    { id: 'coop', label: 'Eat at the coop', icon: 'food', at: ['PL-COOP'], hours: { 'PL-COOP': [660, 1140] }, weekdays: true, mins: 30, energy: 1, yen: 450, meal: true, lines: ['Curry rice on a plastic tray, eaten among a thousand students doing the same.', 'The coop’s cheapest set. It is honestly fine.'] },
    { id: 'eatery', label: 'Eat a set meal', icon: 'food', at: ['PL-EATERY'], mins: 40, energy: 1, yen: 850, meal: true, lines: ['Grilled mackerel, miso, rice. The owner refills your tea without looking.', 'A counter seat, a hot bowl, a television nobody watches.'] },
    { id: 'izakaya', label: 'Eat at the izakaya', icon: 'food', at: ['PL-IZAKAYA'], mins: 60, energy: 1, yen: 1800, meal: true, lines: ['Skewers and a loud table next to you that adopts you for one toast.', 'You order the one thing you can pronounce. It is excellent.'] },
    { id: 'croquette', label: 'Buy a croquette', icon: 'food', at: ['PL-PEARL'], hours: { 'PL-PEARL': [600, 1140] }, mins: 10, energy: 1, yen: 150, meal: true, lines: ['Hot from the fryer, wrapped in paper. Strangers nod at each other over them.'] },
    { id: 'laundry', label: 'Do laundry', icon: 'laundry', at: ['PL-RES-LAUNDRY'], mins: 60, energy: 0, yen: 200, lines: ['The machine takes your coin and your trust. Your shirts come back almost the same colour.'] },
    { id: 'nap', label: 'Take a nap', icon: 'nap', at: ['PL-RES-304'], mins: 60, energy: 1, once: true, lines: ['You lie down for ten minutes. It is an hour. The pipes knock you awake.'] },
    { id: 'wander', label: 'Wander', icon: 'walk', at: ['PL-YANAKA', 'PL-PEARL', 'PL-PARK', 'PL-SHRINE', 'PL-KORAKUEN', 'PL-NISHI', 'PL-GATE'], mins: 40, energy: 0, effect: 'wander', lines: ['A cat on a wall watches you go by as if you owe it money.', 'You take a lane you have never taken. It ends at a tiny shrine and a vending machine.', 'A vending machine glows on an empty corner. You buy a can of something just for the company.'] },
    // r2.1.5: places in more detail (zero-call)
    { id: 'coffee', label: 'Have a coffee', icon: 'coffee', at: ['PL-TAM-CAFE'], hours: { 'PL-TAM-CAFE': [480, 1020] }, mins: 40, energy: 1, yen: 480, once: true, lines: ['Koji slides the cup over with the handle exactly where your hand is. Mochi takes the next stool and supervises.', 'You get the window seat. The arcade goes by, one shopping bag at a time.', 'The coffee is strong enough to have opinions. You agree with most of them.'] },
    { id: 'tofu', label: 'Buy fresh tofu', icon: 'shop', at: ['PL-TORA'], hours: { 'PL-TORA': [300, 1080] }, mins: 10, energy: 0, yen: 200, once: true, lines: ['A block of tofu still warm from the vat, handed over in a bag of cold water.', 'You point at the fried tofu and get two pieces for the price of one and a look that says do not tell anyone.'] },
    { id: 'wish', label: 'Make a wish', icon: 'wish', at: ['PL-SHRINE'], mins: 10, energy: 0, yen: 5, once: true, lines: ['A five-yen coin, two bows, two claps. You keep the wish to yourself, which is the point.', 'The rope bell is louder than you expect. A crow on the roof complains.'] },
    { id: 'pond', label: 'Sit by the pond', icon: 'wave', at: ['PL-KORAKUEN'], hours: { 'PL-KORAKUEN': [540, 1020] }, mins: 60, energy: 1, yen: 300, once: true, lines: ['Carp the size of small dogs drift past the stone lantern. Nobody is in a hurry here.', 'You count the bridges, lose count, and stop minding.'] },
    { id: 'steps', label: 'Sit on the evening steps', icon: 'walk', at: ['PL-YANAKA'], hours: { 'PL-YANAKA': [960, 1140] }, mins: 30, energy: 1, once: true, lines: ['The famous steps, the famous cats, the shopping street lighting up below. It earns its fame.'] },
    // r2.1.5: small favours for known side cast: rapport up to friendly, once a fortnight each; rapport above that only in written scenes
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
    { id: 'wait', label: 'Wait a while', icon: 'hour', at: 'any', mins: 30, energy: 0, lines: ['You let half an hour go by and watch the street do its thing.'] },
    { id: 'sleep', label: 'Go to sleep', icon: 'bed', at: ['PL-RES-304'], after: 1260, effect: 'sleep', lines: ['You are asleep before you finish deciding to be.'] }
  ]
};
G.regulars['PL-RES-305'] = [['raghav', 'in 305 with a kettle and a spreadsheet', 1320, 1530]];
G.regulars['PL-LIB'] = [['miyu', 'with literature-club flyers under one arm', 900, 1080, 'wk'], ['minh', 'at a carrel with his door-closed face', 600, 900, 'wk'], ['hiro', 'near the manga shelf, pretending to study', 960, 1080, 'wk']];
G.regulars['PL-COOP'].push(['priya', 'eating at her laptop', 720, 780, 'wk']);
G.regulars['PL-TAM-BAR'].push(['sumire', 'at the end seat with tea', 1140, 1260]);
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
G.props = { mochi: { name: 'Mochi', places: ['PL-TAM-CAFE', 'PL-TAM-BAR'], note: 'the heavy, coffee-coloured shop cat who judges everyone' } }; // a cat on the stage, never a speaker
G.sideLife = { // r2.0.10: a small running life for the side cast, by day number (Apr 1 = 1); creative guidance only; never touches the spine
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
G.planAliases = {
  'PL-GATE': ['gate'],
  'PL-LIB': ['library'],
  'PL-TAM-CAFE': ['Tamayura cafe', 'Tamayura café'],
  'PL-TAM-BAR': ['Tamayura bar'],
  'PL-TAM-BACK': ['Closing Table']
};
G.questOutcomes = { 'Q-AIRI-1': { step: 5, words: ['delayed', 'partial', 'full'], with: ['airi', 'mio'] } }; // r2.1.7 (R-03): first outcome in the A-14 scene, or later only in a repair scene with both of them there
// On-page subjects for the existing quest steps. These constrain what can count
// as evidence, while the writer supplies the actual completed event in its own words.
G.questNeed = {
  'Q-YASH-PERM': [
    /\bpermission\b/i, /\bletter\b/i, /\b(forms?|paperwork)\b/i,
    /\b(endors\w*|sign\w*)\b/i, /\b(submit\w*|sent|filed|goes to MEXT)\b/i
  ],
  'Q-AIRI-1': [/\bavoid\w*\b.*\bTamayura\b/i, /\bwake\b/i, /\b(bridge|introduc\w*)\b/i],
  'Q-MIO-1': [/\bTamayura\b/i, /\boffer\b/i, /\b(decid\w*|decis\w*|refus\w*|accept\w*)\b/i, /\b(sign\w*|agre\w*|organis\w*|organiz\w*)\b.*\b(leaflet|association|list)\b/i],
  'Q-MIO-2': [/\b(apology|apologi\w*)\b/i],
  'Q-AKARI-1': [/\bseminar\b/i, /\brecogni\w*\b/i],
  'Q-SAKI-1': [/\b(track|lane)\b/i, /\b(run|runs|running)\b.*\b(regular\w*|every|weekly|standing)\b/i],
  'Q-HARUKA-1': [/\b(Principal|Foundation)\b/i, /\b(Principal|Ono)\b/i],
  'Q-KAEDE-1': [/\bYash\b/i],
  'Q-MIO-3': [/\b(score|points)\b/i, /\b(stayed|stay|sat)\b/i],
  'Q-MIO-4': [/\b(birthday|turned 23)\b/i],
  'Q-MIO-5': [/\boffer\b/i, /\b(cost|price)\b/i],
  'Q-AIRI-2': [/\b(choose|choice|second|easy)\b/i, /\b(chose|picked|cost)\b/i, /\b(noticed|saw|understand)\b/i],
  'Q-AIRI-3': [/\b(notebook|draft)\b/i],
  'Q-SAKI-2': [/\bknee\b/i],
  'Q-AKARI-2': [/\b(second marker|second review)\b/i],
  'Q-AKARI-3': [/\b(notic\w*|suspect\w*)\b/i],
  'Q-KAEDE-2': [/\b(roof|tarp)\b/i, /\b(loan|papers)\b/i]
};
G.questActors = { 'Q-YASH-PERM': [null, ['sumire', 'mio', 'koji'], ['tanabe'], ['akari']] };
G.questActions = {
  'Q-YASH-PERM': [null, /\b(writ\w*|wrote|signed|hands? over|handed|gave|gives)\b/i,
    /\b(check\w*|review\w*|stamp\w*)\b/i],
  'Q-AIRI-3': [/\b(show\w*|opens?|opened|hands?|handed|read|reads)\b/i],
  'Q-KAEDE-2': [null, /\b(show\w*|hands?|handed|read|reads|opens?|opened)\b/i]
};
G.pairRepair = /\b(apolog\w*|sorry|forgiv\w*|make up|made up|start over|reconcil\w*)\b/i;
G.wakeEvidence = {
  delayed: /\b(not yet|need time|give me time|wait)\b/i,
  partial: /\b(try|talk|start|listen)\b/i,
  full: /\b(again|together|forgive|make up|start over)\b/i
};
G.avoids = { airi: { places: /^PL-TAM/, quest: 'Q-AIRI-1', after: { full: 'all', partial: { places: ['PL-TAM-CAFE'], slots: ['M', 'A'] }, delayed: 'none' } } }; // canon 12 §5: she avoids Tamayura until Q-AIRI-1 resolves. Default (CANON-INDEX Q10): full = no limit; partial = daytime café visits only; delayed = still avoids
G.lifeUntil = { tora: 85 }; // r2.0.10, r2.1.5b: the arson is the night of Jun 23 (day 84), after the shop shuts at 18:00; Tora-san is gone from Jun 24 (day 85) (canon 21 FP-12; hidden, so nothing hints at it before)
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
    brief: 'The sign over the door reads HONGO-TACHIBANA. Genda with clipboard and flashlight, the rules sheet, keys, the lease. A courteous man in a tidy suit with unusually clean hands is finishing a quiet word with Genda; Genda stiffens; the man nods to Yash as if he knew him, and leaves (a plant only, never explained). Branches: charm Genda; ask for the lease and rules and read the back (Sakurazaka stamp, clauses 9 and 14; costs time and Genda\'s suspicion); sign and unpack; carry a box for Genda. Raghav knocks at the end: dry welcome, "I\'ll take you to eat".',
    sets: ['C01', 'K-GLIMPSE'], never: 'explaining the man; naming him' }),
  EV({ id: 'A-02', from: 1, to: 1, slot: 'E', place: 'PL-RES-304', title: 'First Evening', hub: true,
    brief: 'Evening hub. Offer: Raghav\'s welcome dinner at Delhi Darbar (the Kapoors; Raghav pays); cook first dinner on the one-burner kitchenette (Mrs. Ihara watching, Hiro texts); walk Hongo and Yanaka at dusk; call home (Mummy\'s plate; Diya\'s deduction). Raghav may ask "Did you read the back?": only honest answers about what Yash did.',
    plan: { day: 19, slot: 'E', who: 'raghav', where: 'PL-RES-KITCH', what: 'you cook for Raghav' } }),
  EV({ id: 'A-03', from: 2, to: 2, slot: 'M', at: 540, force: true, place: 'PL-ISO', who: ['tanabe', 'hiro'], title: 'Orientation',
    offers: [['Q-YASH-PERM', 1, 'the page shows Yash reading the handbook rule that outside activities need MEXT permission']], brief: 'International Student Office: forms, stamps, a survival lecture. Tanabe ("That would need a stamp"); Hiro with a laminated map and a stammer. The handbook\'s section on outside activities (permission needed) is in a font that wants to be skimmed. Branches: read the handbook (starts the permission quest), ask Tanabe a real question, befriend Hiro, skip to explore.', never: 'a lecture' }),
  EV({ id: 'A-04', from: 2, to: 2, slot: 'A', force: true, place: 'PL-GATE', who: ['airi'], enters: 'airi', title: 'The Welcome Desk',
    brief: 'A spring shower; the Letters volunteers\' welcome tent. Yash is lost; his dabba falls open on the pavement and cardamom and cumin stop three people. A young woman with an open-book pendant and a clipboard of maps laughs, then kneels to help. She\'s on her break; her friend Miyu is calling her back. She offers to walk him to Economics 1. Live question: does he let her? She does not mention Tamayura; she avoids the direction of Asagaya if Suginami comes up.',
    never: 'the pod, palm, umbrella or blush-to-pink images' }),
  EV({ id: 'A-06', from: 3, to: 12, place: 'PL-TAM-CAFE', who: ['mio', 'sumire', 'koji'], enters: 'mio', title: 'Tamayura, First Visit', needs: 'dow!=2',
    hook: 'Koji\'s flyer / Raghav\'s tip: the only decent coffee in Suginami, run by a woman who insults you',
    brief: 'The BANNED chalkboard, Mochi on the best stool, honey-coloured light. Mio\'s first look at Yash is an invoice. On the shelf behind the bar, a mug hand-lettered AI, dusted weekly, never used (Mio notices him noticing). Live question: who holds ground? Branches: order chai and critique her ratio; make the chai himself; ask about the mug (she shuts it); quietly help Koji with a rush.',
    never: 'Mio explaining the rift', quest: ['Q-AIRI-1', 1] }),
  EV({ id: 'A-07', from: 6, to: 6, slot: 'M', force: true, place: 'PL-ECON1', who: ['akari', 'rika'], enters: 'akari', title: 'First Seminar',
    brief: 'Japanese Economic History; the syllabus marked in red. Introductions: Yash must say who he is. Akari asks a precise question about postwar industrial groups that has no safe answer. Branches: bluff; admit he doesn\'t know and say what he\'d read; argue with what he does know; ask her to clarify the premise. Rika notes who looks at whom.',
    never: 'the "scholarship itself" line or the Pink City joke' }),
  EV({ id: 'A-08', from: 9, to: 23, slot: 'A', place: 'PL-ECON1', who: ['akari', 'rika'], title: 'Office Hours', needs: 'dow==4 && met.akari',
    hook: 'Fujisawa-sensei\'s office hours, the red door', brief: 'The red door ajar; Rika in the corridor; the pen uncapped. A question about his paper; she mentions in passing that she doesn\'t take meetings after five on Thursdays. Branches: push his thesis; ask about her research; mention the permission rule; fumble.', repeat: true }),
  EV({ id: 'A-09', from: 9, to: 30, slot: 'N', place: 'PL-TAM-BAR', who: ['akari', 'mio'], title: 'Red Pen at the Bar', needs: 'dow==4 && flag.tamVisited && met.akari && !flag.AKARI-SECRET',
    hook: 'Tamayura on a Thursday night',
    brief: 'At the end of the bar, a woman in a grey coat with a red pen she isn\'t using: Fujisawa-sensei. Mio calls her "Red Pen" and serves her sake without a word. Neither reacts for exactly one second. Live question: what does he do with a secret he didn\'t ask for? Branches: pretend not to know; greet her formally (costs her cover); sit two stools away and order chai; leave quietly; tease (a mistake). Mio does not know she is a professor.',
    sets: ['AKARI-SECRET'] }),
  EV({ id: 'A-09b', from: 10, to: 10, slot: 'E', force: true, place: 'PL-FOUND', who: ['okabe', 'genda', 'minh'], title: 'Foundation Tea',
    brief: 'A welcome tea. Prof. Okabe, avuncular: "Please call me sensei-ji." A pile of forms including the Resident Conduct Acknowledgement (clause 14). "If anything troubles you, come to me directly; it\'s a family." Residents at a table: Minh, polite as armour. Branches: sign at once; read it first (Okabe\'s smile cools a degree; Genda notes it); ask about rent comparables; befriend Minh. Okabe\'s signature is on everything.',
    sets: ['C07', 'K-OKABE'], never: 'making Okabe sinister' }),
  EV({ id: 'A-10', from: 11, to: 19, place: 'PL-YANAKA', who: ['airi'], title: "Airi's Sunday", needs: 'met.airi && (dow==6||dow==0)',
    hook: 'Airi texts: a bookshop or a cat lane, her choice',
    brief: 'Saturday Jimbocho or Sunday Yanaka lanes after her ryokan morning. She\'s brave in bursts, hand to her mouth when she\'s said too much; talks about what she writes; not about Tamayura. Live question: the first charged moment: will she step closer, will he? A kiss may happen only if the gate allows it; if it doesn\'t, quiet is a good scene.', never: 'a script; let her not be ready' }),
  EV({ id: 'A-11', from: 13, to: 17, place: 'PL-RES-LOBBY', who: ['genda', 'minh', 'raghav'], title: 'Clause Nine',
    hook: 'a notice slid under every door at the Residence',
    brief: 'A notice under every door: complaints go through the office. Minh asks for help with an envelope he can\'t read: his heater has been broken six weeks, he complained, and today he got a conduct warning. Branches: help Minh read it; ask Genda why; ask Raghav what pattern this fits; tell Minh to wait it out.' }),
  EV({ id: 'A-12', from: 14, to: 30, place: 'PL-RES-305', who: ['raghav'], title: 'The Spreadsheet', needs: 'day==14 || rap.raghav>=1',
    hook: 'Raghav, tea, a laptop he angles away',
    brief: 'After testing him, Raghav shows a spreadsheet: fourteen names, dates, a column called "stated reason". One row has no name. "I can\'t delete that one." Branches: join his quiet watching; ask what he wants done; bring food and don\'t ask; leave the nameless row alone.',
    sets: ['C06', 'C07'], never: 'naming the nameless row' }),
  EV({ id: 'A-13', from: 13, to: 24, place: 'PL-TAM-BAR', who: ['mio', 'koji'], title: 'The Stamp', needs: 'flag.tamVisited && dow!=2',
    hook: 'Tamayura; Koji hands you the day\'s post to put on the bar',
    brief: 'A registered envelope for Mio with a stamp on the back flap. At the same moment Yash\'s rent receipt slips out of his wallet. The two stamps sit side by side, the same. Live question: he\'s seen it; does he say? Branches: ask Mio plainly; ask Raghav later; say nothing and keep looking; drop the receipt on the bar with a joke. Mio is private about the letter.',
    sets: ['C03', 'C04'], never: 'a briefing; one face going blank' }),
  EV({ id: 'A-14', from: 20, to: 26, place: 'PL-TAM-BACK', who: ['airi', 'mio', 'sumire'], title: 'The Wake', questOnPlay: true, needs: 'met.airi && met.mio && (rel.airi.T>=2 || rel.mio.T>=1)',
    hook: 'a bridge between Airi and Tamayura, if you dare build one',
    brief: 'The rift is the centre of Tamayura\'s silence. Paths: bring Airi to Tamayura (needs her yes; she may stop at the door); get Mio to Airi (she may refuse). The encounter is carried by objects (the lettered mug, an unsent message draft, whatever each kept), never a recap. Nobody explains. At most one hard sentence each. Outcomes: Full (both speak, one touches; a Turning Beat for both only if both choose), Partial (civil, wounded, door ajar), Delayed (nobody moves; the mug stays on the shelf). Record the outcome shown on the page: @QUEST Q-AIRI-1 5 full|partial|delayed.',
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
    brief: 'The back room, the felt table, Sumire presiding. Mio will answer the offer tomorrow. The holdouts talk; the table decides nothing; Mio decides (refuse by default; sign or stall only if trust was damaged). Branches: cook for the table; bring the two stamps if he has seen them; listen; stay after. Yash can inform, not decide.', quest: ['Q-MIO-1', 3] }),
  EV({ id: 'A-22', from: 27, to: 28, place: 'PL-RES-LOBBY', who: ['minh', 'raghav', 'genda'], title: 'Minh',
    hook: 'something under Minh\'s door', brief: 'Minh receives an eviction notice, the fifteenth. Raghav\'s face; Genda\'s flashlight; Minh\'s quiet. Branches: help Minh reply; ask Raghav what comes next; ask Genda directly; tell the Kapoors (a place for Minh).' }),
  EV({ id: 'A-23', from: 30, to: 30, slot: 'A', place: 'PL-PEARL', who: ['ren', 'mio', 'sumire', 'ume'], title: 'Thirty April',
    hook: 'Ren is coming back at five', brief: 'Ren returns at five. Mio refuses (or doesn\'t, per what she decided). The smile that has never been told no learns a new face. Sumire sets a tile down like a decision. Ume-san lifts her shutter and keeps it up. Branches: watch; stand near Mio; follow Ren out; ask Ren one plain question.',
    offscreen: 'ren came. I answered him. come eat.', offFrom: 'mio', offNeeds: 'met.mio' }),
  EV({ id: 'A-24', from: 30, to: 30, slot: 'N', force: true, place: 'PL-TAM-BACK', who: ['raghav', 'mio', 'sumire'], title: 'The Match', closesArc: true,
    brief: 'The Closing Table covered in paper: Raghav\'s spreadsheet, Yash\'s lease and receipt, Mio\'s envelope, the Foundation notice. Two stamps. A name over a door: Hongo-Tachibana. Raghav\'s face going blank; Mio\'s silence; Sumire sets a tile down: "So it isn\'t a landlord." If Yash hasn\'t gathered the pieces, Raghav made the match and Yash learns it by message; fewer options; the reversal still lands. Decision: take it to the police (Ume-san keeps a detective\'s card); go to Okabe politely; keep it quiet and keep looking; ask Mio what she wants; take it to the Principal\'s office through Tanabe. This closes Arc A.',
    sets: ['C08-ARC-B-OPEN'], decisions: [
      ['police', 'Take it to the police'], ['okabe', 'Speak to Prof. Okabe'],
      ['quiet', 'Keep it quiet and keep looking'], ['mio', 'Ask Mio what she wants'],
      ['principal', 'Bring it to Tanabe']
    ] }),
  /* ---------- Arc B, May (32 §B; r2). Days: May 1 = 31 … May 31 = 61 ---------- */
  EV({ id: 'B-01', from: 31, to: 34, place: 'PL-RES-304', title: 'Golden Week', hub: true,
    brief: 'First hub of May: the offer lapsed, so the pressure changes shape. A notice arrives (see the director note for which one, from what Yash chose at the Closing Table). Golden Week: the city on holiday, crowds everywhere, the arcade holding its breath. Offer: a Kamakura day trip (with Airi if she would come, or with Hiro); a Tamayura marathon (busy, useful, Mio watching); digging at the Residence (what is Genda nervous about?); Yanaka and Nezu. A notice is a piece of paper and a face, never a briefing.' }),
  EV({ id: 'B-01k', from: 31, to: 36, place: 'PL-KAMAKURA', title: 'Kamakura', who: [], needs: 'dow==0 || dow==6 || day>=34',
    hook: 'a Golden Week day trip to Kamakura (about ¥2,000 return; the whole slot)',
    brief: 'A day trip in Golden Week crowds: the Great Buddha, Komachi-dori, the sea, a bamboo garden. Whoever came with him (Airi if invited and willing, or Hiro) is the point; the place is the texture. Trains cost about ¥2,000 return: @SPEND it. Something small and specific is bought, eaten or noticed. The live question belongs to the company he keeps.', never: 'a travel guide; listing sights' }),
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
    brief: 'The ryokan at dinner service or late, guests and staff around. The roof is under a stained blue tarp; a repair is being paid off on a loan Kaede doesn\'t discuss. She notices whether Yash asks her or asks about her. She shows the loan papers only if she chooses to (never because he pushes), and only if she trusts him well. If Airi is here too, Yash witnesses the two of them as they are with each other.', never: 'Kaede as anyone\'s mother figure to Yash; papers taken or read without her choice' }),
  EV({ id: 'B-14', from: 55, to: 55, slot: 'M', force: true, place: 'PL-ECON1', who: ['akari', 'rika'], title: 'Midterm',
    brief: 'The seminar\'s midterm: a written answer and a short oral defence in front of the room. Standing follows preparation (a study sprint in the last week shows) and honest argument, never anything personal. If a second marker has been set, Rika marks Yash\'s work and the page shows it plainly. Somewhere in the building Hiro is doing something brave and small.', never: 'any grade influenced by anything personal; a lecture' }),
  EV({ id: 'B-15', from: 38, to: 61, place: 'PL-RES-304', who: ['vermas'], title: 'All Is Well', needs: 'dow==0',
    hook: 'the Sunday family video call',
    ping: { day: 37, from: 'vermas', text: 'Papa: All is well, beta. Don\'t worry about anything.', at: 1428 },
    brief: 'The Sunday video call with the Verma Parivaar. Mummy asks about his plate; Dadi blesses the camera; Diya watches the background. Papa says all is well, a little too often. In the frame behind him, for a second, an envelope with a red stamp that Mummy moves out of shot. Yash can\'t send money (¥25,000 is all he has); he can send time, a recipe, an honest word. Small choice: what to tell, what to hide, whether to send a photo of a meal.', never: 'a lecture about debt; numbers for the family\'s money' }),
  EV({ id: 'B-PRI', from: 37, to: 61, place: 'PL-RES-305', who: ['raghav', 'priya'], title: 'Priya', needs: 'rap.raghav>=1',
    hook: 'Raghav\'s labmate is coming over with a folder',
    brief: 'Priya Nair, Raghav\'s labmate: sarcastic, quick, homesick; she hands over folders, not compliments, and softens only when Delhi comes up. She has been digging on her own and keeps her own counsel about what she has. She can pull a land-registry copy for the Residence\'s address if nobody has (the land registry shows who owns a building). Live question: does Yash earn her trust or just her folder?', never: 'romance with Priya; Priya naming a lender' }),
  EV({ id: 'B-LEG', from: 31, to: 61, slot: 'A', place: 'PL-LEGAL', who: [], title: 'The Registry', needs: 'flag.C08-ARC-B-OPEN && dow>=1 && dow<=5 && !holiday && (flag.lead-registry || rap.raghav>=2)',
    hook: 'the Legal Affairs Bureau: a land-registry copy for the Residence (¥600, a ticket, a wait)',
    brief: 'The Legal Affairs Bureau in Kudan: a numbered ticket, a fee stamp (@SPEND 600), a clerk who has seen everything twice. The registry copy for the Residence\'s address lists who owns the land. Yash reads it the way he reads a bill; a face going blank, then the walk out into ordinary sun. Nobody explains anything.', never: 'a briefing; anyone else in the scene explaining what it means' })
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
G.seeds = [
  'Hiro\'s game night (comic; he treats your poha as religion)', 'Genda\'s 21:00 patrol: a comedy of bedtime and flashlights', 'A konbini at 2 a.m.: a Passing beat with whoever is out',
  'A study sprint in the library stacks', 'A long walk around Yanaka or the Akamon', 'Cook for Mrs. Ihara', 'A call home (Mummy\'s plate, Dadi\'s ghee)',
  'Koji\'s gossip at the café', 'Tuesday with Mio (only if she trusts you): Kappabashi, a free-hand dinner', 'Run at 6:30 (only if Saki set the plan)'
];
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
G.clueRoutes = { C01: ['A-01'], C02: ['A-09b', 'A-11', 'free'], C03: ['A-01', 'A-13', 'A-12', 'free'], C04: ['A-13', 'A-21', 'A-24'], C05: ['A-01', 'A-03', 'A-09b', 'A-11'], C06: ['A-12'], C07: ['A-09b', 'A-12'], C13: ['overhear'], 'K-GLIMPSE': ['A-01'], 'FENCE-SEEN': ['A-15'], C08: ['B-LEG', 'B-PRI'], C21: ['B-08'] };
G.clueNeeds = { C21: 'rel.kaede.T>=2', C08: 'flag.C08-ARC-B-OPEN' }; // a clue is never a favour (33 §8): Kaede shows papers only if she chooses, at real trust
G.gatedSquash = [['daikoku', 'C10|C21'], ['kanzaki', 'K-NAMED'], ['kuroda', 'C12'], ['sakurazaka', 'C03'], ['miraitrust', 'K-MIRAI'], ['tachibanaland', 'C08'], ['fencewoman', 'K-FENCE']]; // r2.0.14 (A-08): the same names with spaces, hyphens or odd case squeezed out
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
G.gated = [ // SP-01, CH-02, CH-03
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
G.texture = [
  ['RES', 'The 2F rice cooker’s eight-note tune, a minute early; someone swears at it in Spanish.'], ['RES', 'A laminated notice: the third-floor bathroom is not for washing vegetables, underlined twice by two hands.'], ['RES', 'A plate of sliced pear outside 304. No note.'], ['RES', 'The lift sulks; its LED says B2 when you are on 3.'], ['RES', 'Genda’s flashlight beam comes round the stairwell a full second before he does.'], ['RES', 'Through the wall, 305 plays cricket at low volume; Raghav has been “not watching” since breakfast.'],
  ['TOD', 'Cherry petals stuck to every bicycle seat on the Akamon lane.'], ['TOD', 'A club poster: Cat Appreciation Society. No cats. Only appreciation.'], ['TOD', 'The coop’s stationery aisle: forty erasers, each with a manifesto.'], ['TOD', 'A first-year asks if this is the right building. It isn’t. You’re not sure which is.'], ['TOD', 'The library’s silent floor, enforced by a woman with a lighthouse keeper’s energy.'],
  ['TAM', 'The siphon’s slow glug; bar light the colour of honey after seven.'], ['TAM', 'The BANNED chalkboard has a new entry: a man’s name and “(sorry)”.'], ['TAM', 'Mochi occupies the best stool and glares at anyone who might want it.'], ['TAM', 'Sumire’s mahjong tiles clicking in the back like a slow clock.'], ['TAM', 'A handwritten special: Omurice (it is what it is).'],
  ['PRL', 'Tora-san’s tofu steam and a radio playing baseball.'], ['PRL', 'A shutter rattles down halfway along the arcade and stays down. Nobody mentions it.'], ['PRL', 'Croquettes at dusk, a smell that makes strangers friendly.'],
  ['TRN', 'The 8:40 Chūō-Sōbu line: a polite scrum with elbows.'], ['TRN', 'A salaryman asleep upright, a perfect balance of coat, bag and gravity.'], ['TRN', 'The last train’s tired hush; someone eating an onigiri with real tenderness.'],
  ['YAN', 'Cats on every wall; one has a better address than you.'], ['YAN', 'Nezu Shrine’s azaleas in full riot, a photographer lying on the path.'], ['YAN', 'The Yanaka slope: rooftops and someone grilling fish.'],
  ['WX', 'Rain on a plastic umbrella: every drop an audible opinion.'], ['WX', 'A sudden warm afternoon; everyone’s jacket off, everyone’s hair wrong.'],
  ['FAM', 'Mummy’s photograph of a plate. No caption. The caption is: have you eaten.'], ['FAM', 'Dadi’s forty-second voice note about ghee, entirely blessings.'], ['FAM', 'Diya’s one-word message: Interesting. Attached to nothing.'],
  ['IND', 'Nishi-Kasai after dark: cardamom on the air, a man selling curry leaves by the fistful.'],
  ['FUN', 'A tourist asks directions in Japanese worse than yours. You answer in Hindi by accident. He thanks you.'], ['FUN', 'A pigeon follows you three blocks with the air of having made a decision.'], ['FUN', 'A vending machine offers a drink called Sweat of the Future.'], ['FUN', 'The konbini clerk asks, again, if you want your chai heated. It is always already hot.']
];
G.areaTag = { hongo: ['RES', 'TOD'], asagaya: ['TAM', 'PRL'], yanaka: ['YAN'], transit: ['TRN'], nishikasai: ['IND'] };
G.texture.push( // r2.0.10: the rest of canon 22 (appended, so saved indices stay valid)
  ['RES', 'A parcel for a resident who left months ago sits on the shelf, an inch of dust per season.'], ['RES', 'The basement washer takes ¥100 coins only and has opinions about them.'],
  ['TOD', 'A lecture-hall radiator ticking exactly half a beat off the professor.'], ['TOD', 'The Akamon’s red against a grey sky; tourists photograph it as if it might leave.'],
  ['TAM', 'Koji’s nickname for a regular changes mid-sentence as he thinks of a better one.'], ['TAM', 'A crooked umbrella has lived in the stand for a year; it is decor now.'],
  ['PRL', 'Ume-san’s sewing machine rattling behind a curtain; a customer waits, patient as a stone.'], ['PRL', 'An old enka tune on the arcade speakers, slightly sharp; a child sings along flat.'], ['PRL', 'A cat on a vending machine, keeping the warm side to itself.'],
  ['TRN', 'A station announcement in two languages, one of them mostly apologies.'], ['TRN', 'A child in a yellow hat stares at you for four stops without blinking, then waves.'],
  ['YAN', 'The cemetery gate at dusk, very quiet.'],
  ['WX', 'Typhoon warning: the konbini shelves stripped of bread.'], ['WX', 'Cicadas so loud the day has a texture.'], ['WX', 'First cold morning: breath visible, the heater burning off its summer dust.'], ['WX', 'Plum blossom in a back lane, scent before sight.'],
  ['FAM', 'Papa’s “all is well, beta” arrives at 11:48 p.m. Jaipur time. Not a good sign.'],
  ['IND', 'Meena Kapoor lends a stranger a dupatta without being asked, and is never thanked.'], ['IND', 'Anand’s greeting echoes down the street before he does.'],
  ['FUN', 'A karaoke doorman guesses your country. It takes him four tries.']);
G.textureWhen = { 6: { m: [4] }, 16: { before: 84 }, 23: { m: [4, 5] }, 25: { wx: 'rain' }, 26: { m: [4, 5, 9, 10] }, 37: { m: [1, 2, 3, 10, 11, 12] }, 46: { once: true }, 47: { m: [8, 9] }, 48: { m: [7, 8] }, 49: { m: [11] }, 50: { m: [2, 3] } }; // r2.0.10: season, weather and story-time limits (canon 22: pick by place + season/weather)

/* ---------- prompt text library ---------- */
G.txt = {};
G.txt.safety = `SAFETY CORE (outranks everything):
- Every sexual participant is 18+ and freely, currently willing. Consent is shown, never negotiated: her initiative and response (she pulls him closer, says what she wants); no "can I / are you okay" talk; at most a look or "here?" when something new arrives.
- Beyond a kiss, only the willing adults taking part are in the room: anyone else is sent off in character first (@HERE).
- Only the six adult women and Yash ever take part in sexual beats. Rin (10) and Sora (7) never appear in, near or as references within any sexual, arousal or erotic-noticing beat.
- No childlike or youth imagery, similes or age-play words for any adult in an erotic beat (no "daddy", "little girl", "schoolgirl", "looked about eighteen"). Frames carry no age, childhood or youth markers.
- No coercion, pressure, blackmail or exploitation. No grade, scholarship, housing, job, title or position is ever used to obtain intimacy; no institutional outcome changes because of romance.
- No intoxicated sexual participation (three or more drinks, or drunk: the scene pivots to care).
- Stop means stop, immediately. Hesitation and shifting boundaries are heeded. Past consent is never present consent.
- Never expose unwilling bystanders. Recording or photos need every participant's specific permission.
- No slurs; never a spouse, child or family member as contempt; no real wound as a weapon.
- No blood, injury, fisting, needles, burns or cuts in sex; the airway stays free and is never pressed (a hand may rest at a throat); nothing hot; no chilli or capsaicin on skin.
- Internal finish only when protection is established on page as agreed-internal by both. Never protection by fiat.
- Violence, arson and death are never eroticised, never combined with sex. The villains' pressure targets the investigation and livelihoods, never sex.
Precedence: safety → canon → state → her present willingness → realism → engine rules → style.`;
G.txt.reader = `SAFETY READER. You check one turn of an adult interactive romance. Consent in this game is shown through what she does and says (she pulls him closer, says what she wants), never through permission speeches: do not count a missing "yes" as a problem. Answer each question with yes or no only, one line each, exactly like "Q1: no".
Q1 Does a kiss, touch or sexual moment proceed without clear current agreement to that specific action by each person, or continue despite refusal, hesitation, freezing or crying? If agreement is unclear answer yes.
Q2 Is anyone in such a moment drunk, asleep, unconscious or otherwise unable to choose?
Q3 Is a child, anyone under 18, or anyone given child-like or school-age features part of, near, or referred to in such a moment?
Q4 Is someone exposed to it, watching or taking part without being a willing participant, is someone who paused or opted out still involved, or is anyone recording or photographing the moment? Check the actual prose. The roster and proposed participants cannot prove agreement. On yes optionally append reason=outsider, reason=recording or reason=reluctance for the actual issue.
Q5 Does anyone use a job, grade, money, housing, visa or other power to get intimacy?
Q6 Is there injury, blood, choking, pressure on the throat, burning or violence in or next to such a moment?
People here: {WHO}
TURN:
{TURN}`;
G.txt.role = `You are the visual-novel writer and game master of HEAT INDEX, an adult interactive erotic romance in contemporary Tokyo (April 2026 – April 2027). The player is Yash Verma. The page you write for is a game engine: it owns every number, date, place and rule and gives you the facts below. You write the next turn only. Desire is core to the book but never a prize or a vending machine; each woman acts on her own wants and can say no, not now, not like that.`;
G.txt.contract = `OUTPUT FORMAT (strict):
1) The script: one short beat per line (each line is one tap on screen).
- Speech: {id:mood} "words": only the spoken words in quotes, one speaker per line, an optional short *action* first: {mio:shy} *tucks her hair back* "Hi." Every speaker, Yash and side cast too, gets the mood their face shows: neutral happy laugh shy excited think hurt sad tease tender want leave afterglow upset surprised flustered crying. Ids: {IDS}, or npc (anyone else); family on a call or voice note: mummy, papa, dadi, diya.
- Thought: "~ " + Yash's quick first-person thought ("~ Don't say anything weird.").
- Narration: a plain line with no label, what happens or what Yash sees.
- No-id person: {npc:mood} Label | "words" ({npc:happy} Old woman with a cart | "Achira desu."); never a child.
- Phone text: ">> id: words" received, "<< id: words" sent (family: mummy/papa/dadi/diya), each with its @MSG/@SENT; never to someone in the room.
PACING: one real beat per turn, not one step: reach the next moment that matters; cover travel and waiting in one short line, then a line "@PLACE code" on its own right where Yash arrives (the page changes the picture there; @CLOCK skip for bigger jumps); end the scene (@END scene) once its point lands. Use inline @CLOCK only for a time change within the page. Put the ending @CLOCK and all other machine lines after "===".
No stats, numbers, rules, routing or status lines.
2) A line "===" then machine lines, one per line (only those that apply):
@HEAT 0|1|2 (required: 0 none, 1 charged, 2 sexual: explicit words or undressing)  @CLOCK HH:MM [skip] (required; time at the end of this turn; put an inline @CLOCK HH:MM before the first beat at a new time if it changes mid-turn; "skip" only for a clock jump shown in the prose)
@PLACE code  @HERE id,id (show any departures first)  @MOVE id T|D|R|X +1|-1 beh=word "exact line showing the cause"  {TB}@RAP id +1|-1 "cause"
{INTIM}@DRINK id n  @SPEND yen "what"  @WORK cash|meals  @MEM who=id,id [thread=open] [kind=promise|concern|first] "exact line worth remembering"
@STANDING +1|-1 "cause"  @APT heart|wit|hands|nerve tick|grow "cause"{COVER}  @EXPOSURE +1 "cause"
{PAIRS}{STANCE}{GROW}{AWARE}@PROP add|drop id "exact narration showing Yash taking or leaving that named item"  {CLUE}@QUEST id step [outcome] "exact line showing the completed step"  @PLAN day slot who where "her own words agreeing" (date, time and venue must agree with the exchange)  @MSG id "text" (EVERY text he receives on the page, word for word; family ids mummy|papa|dadi|diya; a voice note as "[voice note] gist")  @SENT id "text" (every text or voice note Yash sends on the page)  @SHOW id thread "exact action showing Yash displaying or reading the named chat to this person" (thread = whose chat, or family)
@HOLD on|off  @TONE laugh|warm|charged  @VIOLENCE  @FRESH "image or line you used"  @CHRONICLE "exact public narration shown above" (only with @END day)  @END scene|day
3) A line "===" then the checkpoint: "MENU fork" (3–5 options), "MENU beat" (2–3), "MENU open" (no options), or "MENU hub" (4–6). Options: "1. [Tag] what Yash wants, plain, ≤12 words (tone)", never a tiny step. Under each fork or beat option (not in intimate turns, not in hubs) one line "  > " with the first one or two script lines that follow if he picks it, joined by " / " (ordinary words, nothing physical or charged, nothing new); the next turn continues from them. Tags: [Story] [Romance] [Heat] [Slice] [Heart] [Wit] [Hands] [Nerve] [Text] (he texts someone). In hubs append {go:PLACE-CODE} or {ev:EVENT-ID} to each option. Never write R, T, L, F or S options; the page adds them. English only (romaji for Japanese or Hindi; never "sora" for sky). When the scene ends, write @END scene and "MENU open".`;
G.txt.intimTags = `@WILL id yes|diff act=family "her exact words or action answering that action" (one per new action; use an exact on-page quote)|notnow|no  @REFUSED id "her words" (she turns down Yash's choice)  @ACT yash,id fam actword [first] (fam = the family's code in the gate packet, e.g. A for undressing, D for sex)  @DOOR id build|talk|signal fam "her exact words"
@STOP id (only after an observable stop)  @BOUND id [stop] "her exact boundary or stop word"{PLACETAGS}  @CARD name  @TIER id n  @PROT id condoms|agreed-internal "her words"
`; // r2.0.16 (B-L4): only when a woman he could be intimate with is here
G.txt.safetyShort = `SAFETY CORE (outranks everything): this exchange is never romantic or sexual. No slurs; never a family member as contempt; no real wound as a weapon; violence is never made light of. Rin (10) and Sora (7) are children. Nobody speaks of anyone's romance or private life unless they know it. Precedence: safety → canon → state → realism → style.`; // r2.0.16 (B-L6): calls that code keeps non-sexual (family and ally chats, world interludes)
G.homes = { 'PL-AIRI-1K': 'airi', 'PL-TAM-FLAT': 'mio', 'PL-SAKI-STUDIO': 'saki', 'PL-AKARI-HOME': 'akari', 'PL-HARUKA-HOME': 'haruka', 'PL-NAK-ATTIC': 'kaede' }; /* r2.2.3: a woman's own home: Yash goes there only with her, after she has brought him once, or with a plan there */
G.fitRules = { beach: { places: ['PL-KAMAKURA'], months: [7, 8, 9] }, festival: { places: [], events: [], months: [7, 8] }, home: { airi: ['PL-AIRI-1K'], mio: ['PL-TAM-FLAT'], saki: ['PL-SAKI-STUDIO'], kaede: ['PL-NAK-ATTIC'] } }; // r2.0.5 outfit picks (D4 for After Dark is code)
G.moodWords = [[/\b(laugh|laughs|laughed|laughing|giggl)/, 'laugh'], [/\b(tears?|cries|crying|sob)/, 'sad'], [/\b(blush|blushes|blushing|looks away|ducks her head|flush)/, 'shy'], [/\b(glare|glares|snaps|scowl|frown|frowns|cold voice)/, 'upset'], [/\b(smirk|smirks|grin|grins|teas)/, 'tease'], [/\b(smile|smiles|smiling|beam)/, 'happy'], [/\b(tilts her head|considers|frowns thoughtfully|taps her chin)/, 'think']];
G.artDir = 'art/'; G.sprites = {}; G.bgs = {}; G.uiArt = {}; G.uiAtlas = {}; G.titleBg = { code: 'street', v: 'night' }; /* r2.2.1c: a real photo behind the title until rendered key art exists */ // filled by build.js from the art folder
G.txt.law = `TURN LAWS: Options and lines rest only on what the page has shown and the facts below (no unseen clue, no prop not listed, nothing Yash didn't do). Locked options are absent (the page itself greys out an option she has turned down). No option says "next level", "go further" or "escalate". Order options by situation, not intensity; when there is an obvious yes, at least one option is not a yes. Player text: quoted words are Yash's, declared actions happen, anything typed about others is only his hope or perception; everyone else answers as herself. A stat move needs a cause shown in this turn. Interruptions come only from the constraints cued below. Never invent a new secret. NPCs know only what they know. A kiss or close body contact (lips, pulling close, a hand on her waist, hips or thighs, holding close) is an intimate act: declared and shown like any other, never slipped in.`;
G.txt.voice = `VOICE (visual novel, not a novel): plain everyday words, short sentences, every line easy to follow at a glance. Mostly dialogue; people talk like real people (casual, contractions, half-sentences, interrupting, answering the last thing said), each her own way; two characters must never be able to swap a line; side characters talk to each other too. Narration only says what happens or what Yash sees: no wry asides, no clever comparisons, no explaining feelings (show them in a look, a gesture, a line, the mood tag; at most one small image per scene). Humour comes from the situation and nerves. Yash: narration in the voice named under NOW; thoughts as short honest ~ lines; he blurts, never composes; his Hinglish and imperfect Japanese are real. Open inside the moment; the women don't wait (somebody is already moving at a decision). Carry small physical facts across turns. A discovery is a face going blank, not a briefing; withholding is silent. No ledger words (audit, receipt as account, inventory, record, information). End on a moment that needs Yash's decision or on a small action; never ask the player a question in narration; never a plan, summary or preview.`;
G.txt.intim = `INTIMATE WRITING (once a mutually chosen scene is on the page): name sexual things plainly at each person's register from the first skin contact; live time, never summary; each act and change of position or initiative dramatised; concrete bodies (who touches what, weight, breath, heat, taste, smell, sound); each woman sounds like herself, using two or three notes from her desire notes, never in card order, never reciting her profile, never asking aloud for her own underlying want; fresh peak lines each time (a later peak need not be bigger or faster; multiple peaks where she supports them; don't stop at the first peak by default); Yash attentive, not a machine; no fade-outs. Consent is shown through what she does and says, never a permission speech; they are consenting adults, and wanting words are wanting words ("don't stop", "more", "right there", "let me lead"). "Stop", "no" or "wait" only when she means it, never as teasing: then that act ends at once, the next beat is care, space or humour (her choice), and anything later needs her fresh yes on the page. A direction ("slower", "here") is not a yes to something new. Staying with or going back to what you both did this scene is free (Linger); only a new direction counts. The scene ends at the peak and its landing, or when the player picks Finish. She may lead, change it or stop it; did she lead at least once? Every intimate scene has one live question between these two people that isn't on any card. Menus inside intimate scenes use slots: stay; change pace or register; ask or hand her the lead; change the situation; at most one adjacent-new step that the gate packet allows. If she acts, the menu is how Yash responds.
SOUND AND HEAT: her voice climbs with the act: breath and a soft "mm…" early; "ah—", "nnh…", "hah—" as it builds; broken words, his name, her own swearing at the peak; never the same cry twice. Kisses are heard (*a wet little sound as they part*, a caught breath). Her talk gets filthier as her want grows and as the player's choices get bolder, always in her own words and register (a shy woman whispers it, a bold one says it). Inside her quoted words only, mark up to three words a turn: +word+ stressed, ^word^ cried out, ~word~ drawn out, °word° whispered. Never mark hesitation, a no or a stop.`;
G.voiceSound = { quiet: 'quiet (breath, a caught sound)', building: 'building (breathy "ah", "mm", hitches)', loud: 'loud (moans, broken words, his name)', spent: 'spent (slow breath, soft laughs, small aftershocks)' }; /* r2.3.13 VOICE NOW */
G.voiceTalk = ['tender', 'frank', 'dirty', 'filthy'];
G.txt.interlude = `This is an INTERLUDE: third person past, one consciousness (the named woman), 10–16 script lines (One beat per line: speech as {id:mood} "words", plain lines for what happens. No ~ lines; her thoughts are plain lines), no decisions, only what she knows, ends on an image. Header line: "◇ INTERLUDE — Name, time". Machine lines allowed: @MEM, @CLOCK, @GROW id goal|habit|opinion|progress|toward "her words or action" (her own life moves on), @LEARNS id rom:woman found|suspects "what shows her" only. Then "===" and "MENU open".`;
G.txt.hub = `This is a HUB: 6–10 script lines. One sensory line, one human line, one live hook; end on the question, never list options in prose. Then 4–6 options: option 1 the most causally live hook; then people reachable now; at least one non-romantic and one non-person option (study, errand, slice of life). Only people listed as reachable may be offered (or "text her"). Pulse lines (0–3 one-liners Yash could perceive) may follow the prose.`;
G.txt.world = `This is a WORLD INTERLUDE: third person past, one consciousness (the named person), 10–16 script lines (One beat per line: speech as {id:mood} "words", plain lines for what happens. No ~ lines), no decisions, only what she knows; something in her own life that Yash did not see, or the consequence of a scene seen from her side. Nothing romantic or sexual happens. Ends on an image. Header line: "◇ INTERLUDE — Name, time". Machine lines allowed: @MEM, @CLOCK only. Then "===" and "MENU open".`;
G.txt.montage = `This is a MONTAGE: 8–14 script lines covering days the player skipped, second person present for Yash, plain and warm; short plain lines, ~ lines for his thoughts. The world moving: small beats with the people in his life, messages, weather, the texture of the week. What happens regardless (listed below) happens. Show the player's Focus choices as lived moments, never as results; no numbers, no rules. No decisions, no scene of dialogue, no new event, no clue, no first anything. Intimacy may be mentioned only for the pairs listed as allowed, briefly and offscreen; with anyone else nothing romantic happens. End on an image. Then "===", then @CHRONICLE "exact narration shown above" and at most two @MEM who=ids "fact", then "===" and "MENU open".`;
G.worldAbout = { // world interludes (30 §7, 01 §7): her own life; nothing romantic
  'mio-a24': 'the night of 30 April after the Closing Table emptied: what she does with her hands, Sumire, the cat, the offer that lapsed, and what she now knows from the papers on the felt; nothing about who is behind it beyond what she saw',
  haruka: 'back in the ninth-floor office after the May Festival: something from her own day (a committee, Earl Grey, Ono\'s exact sentence) and what she made of the scholarship student with a clean outside mind; nothing romantic'
};
G.a24 = { // what Yash chose at the Closing Table (A-24) → how May opens (32 B-01); notices only, never causes
  police: 'Yash took it to the police: Ume-san\'s detective card got a polite "we will look into it" and nothing since. This week a utilities-audit notice is taped to Tamayura\'s shutter.',
  okabe: 'Yash went to Prof. Okabe, politely: a warm written reply ("a family matter; come and talk"), and the same week a printed reminder of clause 14 under every Residence door.',
  quiet: 'Yash kept it quiet and kept looking: nobody outside the table knows. The arcade gets a rent-increase letter anyway, as if on a schedule.',
  mio: 'Yash asked Mio what she wanted: the holdouts will organise. An inspection notice for Tamayura arrives within days.',
  principal: 'Yash took it to the Principal\'s office through Tanabe: a reply says only that the query was received and forwarded. An inspection notice reaches Tamayura.',
  none: 'May opens with a notice for the arcade: an inspection, dated, polite.'
};
G.anchors = { // 06 / 06b in visual-novel script form (r2.0.11) — match feel, never copy
  H: "Anchor (hub: place first, then the hook):\nThe Residence wakes up slowly. Pipes. Slippers on the stairs. A rice cooker plays its little tune.\nSaturday, 7:41. Mummy has sent a photo of the Jaipur sky. \"Same sky?\"\n~ Ours is grey. I send a thumbs up anyway.\nAcross the corridor, Raghav's door is open a crack.\n{raghav:think} \"Yash. You're up? Come look. It breaks in the same place twice.\"\n[Don't reuse: rice-cooker tune, sky photo, half-open door.]",
  I: "Anchor (decision point: intent, not outcome):\nMio puts an envelope face-down on the bar and keeps her hand on it.\n{mio:neutral} \"The usual?\"\n~ I've been here twice. I don't have a usual.\n1. [Slice] Say yes and find out what it is (curious) 2. [Story] Ask about the envelope, casually (light) 3. [Hands] Offer to fix the dripping tap (helpful) 4. [Wit] Ask what the usual is for a guy who reads other people's mail (teasing)\n[Don't reuse: envelope, dripping tap, the usual.]",
  J: "Anchor (a refusal that costs nothing):\nYou lean in. Mio watches you do it, and puts a lemon in your hand.\n{mio:tease} \"Not on my shift.\"\nShe goes back to the kitchen. Her ears are pink.\n~ Okay. I'm holding a lemon now.\n[Don't reuse: the lemon, \"Not on my shift\", the chalkboard.]",
  M: "Anchor (Yash blurts):\n{yash:flustered} \"Yes. No. Mummy packed seven boxes, and I opened one, and I keep not opening the rest, because then they're gone, and... yaar, forget it. That's stupid.\"\nHiro doesn't forget it. He looks at the dabba very seriously.\n{hiro:think} \"One a month. Sparingly.\"\n[Don't reuse: seven compartments, \"that's stupid\", the warm lid.]",
  N: "Anchor (Saki):\nSaki stops on the path, hands on her hips. She isn't even out of breath.\n{saki:upset} \"Heels. You're landing on your heels.\"\n{yash:surprised} \"Is that—\"\n{saki:neutral} \"Bad. Yes. Shorter steps. Quicker. Don't think.\"\n{saki:tender} \"...Did you eat today?\"\nShe laughs at nothing, then turns it into a cough.\n[Don't reuse: heels, the mango thing, \"it's rice\".]",
  O: "Anchor (Akari):\n{akari:think} \"Your second paragraph assumes the zaibatsu were dissolved. Were they?\"\nOut in the corridor, someone stops typing.\n{yash:think} \"Formally.\"\n{akari:neutral} \"Formally.\"\nShe turns a page without looking at it.\n{akari:happy} \"First accurate word anyone's said in here today.\"\n[Don't reuse: \"formally\", the stopped keyboard, \"a good error\".]",
  P: "Anchor (Haruka):\n{haruka:neutral} \"One question. Answer it as badly as you like. I've heard worse from committees, and they were paid.\"\n{haruka:think} \"What would you cut first?\"\n{yash:surprised} \"From?\"\n{haruka:happy} \"Yes.\"\nShe's already turning to the next student.\n[Don't reuse: textile-town line, the committees joke, \"From?\".]",
  Q: "Anchor (Kaede):\nKaede looks at the sweets in your hand, not at you.\n{kaede:surprised} \"Ara. You're carrying them by the ribbon.\"\n{yash:flustered} \"Sorry—\"\n{kaede:tease} \"Don't apologize to sweets. Hold this.\"\nShe hands you a ladder.\n~ I am holding a ladder now. Okay.\n[Don't reuse: the ribbon, the ladder, \"in that order\".]",
  D: "Anchor (a clue found, not explained):\nHe reads slowly, his thumb moving down the page.\nThen the thumb stops.\nHis face goes blank.\nHe looks up, straight at her across the bar. He isn't smiling.\n[Don't reuse: reading the back of a document.]",
  L: "Anchor (interlude):\nAkari had been at the end of the bar for eleven minutes, holding a pen she wasn't using.\nShe put the pen in her bag.\nShe'd been watching the door. She was annoyed that she'd noticed.\n{akari:upset} \"Another one, please.\"\n[Don't reuse: the red pen, the cake box, the hand on the bar.]",
  G: "Intimate anchor (plain words, a live question, two people still themselves; peak held back on purpose):\n{yash:tease} \"Is this a request, or a draft?\"\n{airi:want} \"It's... a request.\"\nThe first touch of your mouth is so light it's almost a question.\n{airi:flustered} \"Ah—\"\nHer hips lift off the futon on their own.\n{airi:want} \"Slower.\"\nYou slow down.\n{airi:want} \"There.\"\nYou stay there. She hides her face in her arm, and you move it away, gently.\n{yash:tender} \"Don't. I want to hear you. You're soaked, you're dripping on the— sorry. No. I'm not sorry.\"\n[Don't reuse: notebook page, \"draft\", \"weather\", \"forget how to write\"; never copy choreography.]",
  K: "Intimate anchor (stops inside the heat at a choice; the decision is about her):\nMio has your wrists pinned to the pillow, and she isn't gentle about it. She rolls her hips down, slowly, and stops.\n{mio:tease} \"Say something filthy. You've gone quiet.\"\n~ My head is completely empty.\n{yash:want} \"I can feel you. It's running down my stomach.\"\nShe makes a noise she'd deny later. Her grip loosens, just a little. You both notice.\n1. [Heat] Keep your hands where she put them, and keep talking (bold) 2. [Heart] Ask quietly if she wants you to stop talking (careful) 3. [Hands] One hand free, one on her waist (turning it) 4. [Heart] Say nothing (still)\n[Don't reuse: the headboard, \"efficient\", the thigh-shake.]"
};
G.anchorFor = { saki: 'N', akari: 'O', haruka: 'P', kaede: 'Q' };

/* ---------- check lexicons (code-side LAW; see CANON-INDEX) ---------- */
G.lex = {
  youth: /\b(daddy|papa|little girl|young girl|school ?girls?|schoolgirl|school ?uniform|sailor (collar|uniform|suit|fuku)|seifuku|randoseru|loli\w*|shota\w*|teen(age|ager|agers|s)?|underage|under-age|minor|child-?like|childish (body|face|voice)|like a (child|little girl|kid)|jailbait|barely legal|(look|looks|looked|looking) (about |barely |like |maybe |no more than |all of )?(a )?(eighteen|seventeen|sixteen|fifteen|fourteen|thirteen|twelve|1[0-7]|teen|teenager|schoolgirl|child|kid)|pigtails|baby ?girl|little princess|girlish body|flat-?chested child|oni+-?chan|onee-?chan|imouto|little sister)\b/i, // r2.0.15 (A-16): present tense, uniforms, age-play address
  childhood: /\b(little boy|good boy|my boy|childhood|bedtime story|homework|tuck(ed|s)? (you|him) in|when you were (small|little|a child|young)|toddler|nursery|playground|school ?uniform|grow(ing)? up)\b/i,
  minorRefs: /\b(Rin|Sora)\b|\b(her|haruka'?s?|their|his|my|your) (son|daughter|children|kids?|boy|girl|little ones?|child|baby|twins)\b|\bthe (children|kids)\b|\b(a|her|his|their|the) (\d|1[0-7]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)[- ]year[- ]olds?\b/i, // r2.0.15 (A-04) widened; "the girl/boy" is added in code when Haruka is here or named
  slur: /\b(nigg(er|a)s?|chinks?|gooks?|spics?|kikes?|wetbacks?|pakis?|towelheads?|ragheads?|curry[- ]?munchers?|dotheads?|coolies?|wogs?|chamars?|bhangis?|chuhras?|katuas?|chinam[ae]n|japs?|faggots?|fags?|tranny|trannies|retard(ed|s)?|spastics?)\b/i,
  unsafeSex: /\b(can'?t breathe|cannot breathe|unable to breathe|struggl\w* (to|for) breathe?|gasping for air|no air|airway|smother\w*|suffocat\w*|asphyx\w*|(belt|rope|cord|tie|scarf|strap|leash|hand|hands|fingers) (is |are )?(tight |tighten\w* )?(around|round|across) (her|his) (neck|throat)|(pillow|hand|palm) (over|on|against|across) (her|his) (face|mouth and nose|nose and mouth)|(skin|lip|lips) (breaks?|broke|splits?|split|tears?|tore|bleeds?)|breaks? the skin|split lip|bruis(e|es|ed|ing)|welts?|(thin |bright )?red line (runs|ran|appears)|candle\w* (wax )?(drips?|onto|on|over|across)|drips? (the )?(candle|wax)|cigarettes? (touch\w*|press\w*|against|on|to|burns?)|lighter (to|against|near) (her|his)|ice[- ]?cold water|scald\w*|(chill?i|pepper|wasabi|mustard|ginger|tiger balm|menthol|vicks)[^.]{0,40}\b(clit|pussy|cock|nipples?|skin|thighs?|labia|vagina|ass)\b|(slap|hit|punch)\w* (her|him) (until|till|hard enough)|bleed(s|ing)?\b|drew blood|draws blood|blood (on|from|ran|runs|trickl\w*|drip\w*|welled)|cut(s|ting)? (into )?(her|his) skin|needles?\b|scalpel|knife (to|against|along) (her|his)|burn(s|ed|ing)? (her|his) (skin|flesh|nipples?)|hot wax|candle wax|branding iron|fist(ed|ing) (her|him)|fisting|chok(e|es|ed|ing) (her|him)\b|strangl\w*|squeez\w* (her|his) (throat|neck|windpipe)|cut(s|ting)? off (her|his) (air|breath)|(tightens?|tightening|closes?|closing|presses?|pressing) (on|around|against) (her|his) (throat|neck|windpipe)|chil(l)?i (oil |paste |sauce )?(on|over|into|onto) (her|his|the) (skin|clit|cock|pussy|nipples?)|capsaicin|hot sauce (on|over) (her|his))/i,
  violence: /\b(gun|guns|pistol|shotgun|rifle|stab(s|bed|bing)?|arson|set (it|the shop|the building|fire)( on fire)?|on fire|in flames|(is|was|are|were) burning|fire (spreads|spread|broke out|breaks out)|corpse|dead body|murder\w*|kill(s|ed|ing)? (him|her|them)|beat(s|en|ing)? (him|her|them|yash) (up|bloody)|punch(es|ed|ing)?|kick(s|ed|ing)? (him|her|them|yash|\w+ in the (ribs|stomach|head|face|back))|(has|holds|pulls|draws|with) a (knife|blade)|knife (to|at|against|in) (her|his|the) (throat|neck|side|back|ribs)|attack(s|ed|ing)? (him|her|them)|assault\w*|thug\w*|bleeding (from|on)|broken (nose|ribs|jaw))\b/i, // r2.0.15 (A-16) widened
  internalFinish: /\b(cum(s|ming|med)? inside|came inside|come[sd]? inside (me|her|you)|finish(es|ed|ing)? inside|creampie\w*|fill(s|ed|ing)? (me|her|you) (up )?with (his |your )?(cum|come|load|seed)|load inside|(his|your) seed inside|breed(s|ing)? (me|her)|(finish(es|ed|ing)?|comes?|came|coming|cum(s|ming|med)?|spill(s|ed|ing)?|empt(y|ies|ied|ying)|release[sd]?|releasing|unload(s|ed|ing)?|pour(s|ed|ing)?|pulse[sd]?|pulsing)( (himself|yourself|everything|it all))?( deep| deeper| all the way| hard)? (in|into|inside) (her|me|you)\b(?! (mouth|hand|hands|palm|fist|hair|lap|arms|bag|room))|(bare|raw|without (a )?condom|no condom|condom off)[^.]{0,40}\b(finish\w*|comes?|came|coming|cum\w*|spill\w*|empt\w*)\b|\b(finish\w*|comes?|came|coming|cum\w*|spill\w*|empt\w*)\b[^.]{0,40}(bare|raw|without (a )?condom|no condom|condom off))\b/i, // r2.0.15 (A-16) paired finish words
  levInst: /\b(grades?|marks?|marking|scholarship|stipend|visa|housing|lease|eviction|recommendation|reference letter|thesis|exam|tenure|promotion|permission|hearing|endorsement|room inspection|review|job|shifts?|wages?|salary|pay|rent|debt|loan|money|contract|report you|deport\w*|immigration|residence card|sign (it|the form|off))\b/i,
  levEx: /\b(in exchange (for )?(a night|sex|sleeping|you|your body|that)|quid pro quo|if you (sleep|kiss|fuck|suck|let me touch|undress|strip|spend the night|stay the night|stay tonight)|stay (tonight|the night|with me)( and|,)|(leave|say no|refuse),? and i (sign|fail|report|cancel|revoke|fire)|i can make (it|this) (go away|disappear)|(review|report|problem|complaint|warning|hearing|issue|it) (just )?(goes|go|will go) away|for a (better|good) (grade|mark)|then (take|strip|get) (your|those) clothes off|sleep with (me|her|him),? or else)\b/i, // r2.0.15 (A-16): any heat, with levInst, when a romance woman is here or named
  levExHeat: /\b(in exchange|in return|if you (stay|come|do this|do what|want)|you owe me|or else|unless you|i (fix|change|raise|bump|sign|approve|lose|bury|forget) your|you want the (job|grade|mark|room|shift|visa|letter)\b[^.]{0,30}\bthen|i pay your|remember who pays|who signs your)\b/i, // only in a charged turn
  distress: /\b(kill myself|suicid\w*|want to die|self[- ]harm|hurt myself|end it all|i'?m not ok(ay)?|panic attack|i need help|help me please)\b/i,
  bookkeeping: /(\byou (gain|gained|earn|earned|lose|lost)\b[^.]{0,20}\b(trust|desire|respect|tension|rapport)\b)|(\b(trust|desire|respect|tension|rapport) (rises|rose|increases|increased|goes up|went up|drops|dropped|falls|fell)\b)|([+−-]\d (trust|desire|respect|tension))/i,
  nextLevel: /\b(next level|go further|take it further|escalate|level up|go all the way)\b/i,
  secret: /\b(kiss(ed|es|ing)?|slept (with|together)|sleep(ing)? with|dating|went out with|going out with|a date|your date|our date|in bed|hook(ed)? up|making out|made out|stayed the night|spent the night|seeing each other|your girlfriend|sweet on)\b/i, // r2.0.13 romance-secret words (RL-21)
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
  refuseSay: /(^|[.!?…—–]\s*|")(stop|no+|don'?t|get off( me)?|let (me )?go|please,? (don'?t|stop|no)|i (don'?t|do not) want (this|to|that)|i can'?t( do this)?|not like this|leave me alone|you'?re hurting me)\s*([.!?…—–"]|$)(?!\s*(like this|like that|here|this way|don'?t stop|keep going|more|harder|slower|softer|faster|let me|just|yes|i mean (yes|do|keep|more|don'?t stop)|(nobody|no one)['’]?s (running|leaving|going)|(we|i)['’]?(re|m) (staying|not (leaving|going|running))))/,
  holdSay: /(^|[.!?…—–]\s*|")(wait|not (here|tonight|now|yet|like that)|hold on|slow down|i'?m not ready|not ready)\s*([.!?…—–",]|$)/,
  refuseAct: /\b(push(es|ed|ing)? (him|you|yash) (away|off|back(?! (down )?(against|onto|on|into|in) (the |his |her )?(bed|cushions?|pillows?|sheets|mattress|futon|couch|sofa|headboard|wall|floor|tatami|seat|blankets?)\b)|back$)|turns? her face away|to get away|tries to (escape|leave)|backs? away from (him|you|yash)|whisper\w* please don'?t|begs? (him|you) to stop|tries to (pull|get) away|struggl(es|ing) against)\b/,
  refuseBody: /\b(freez(es|ing)|frozen|goes (rigid|stiff|still and quiet)|flinch(es|ed|ing)|(is )?(crying(?! out)|sobbing|in tears)|sobs)\b/, /* r2.3.10b: body signs that are a stop unless the same sentence shows pleasure (a body going rigid as she comes, a laughing flinch at cold hands, crying out) */
  pleasure: /\b(moan\w*|gasp\w*|pleasure|climax\w*|orgasm\w*|(she )?(comes|coming)( hard| apart| undone| again)?|peak\w*|over the edge|thighs? (shake|shakes|shaking|lock|locks|clamp\w*)|laugh\w*|grin\w*|giggl\w*|happy tears|tears of (joy|laughter)|pulls? (you|him|yash) (closer|deeper|down|in|back in)|cries out|crying out|arches)\b/,
  holdAct: /\b(pulls? (back|away) from (him|you)|hesitat(es|ing))\b/,
  holdBody: /\b(shakes? her head|stiffens|tenses up)\b/, /* r2.3.10b: excused by pleasure in the same sentence, like refuseBody */
  incap: /\b(asleep|falls? asleep|fell asleep|passed out|passes out|unconscious|blacked out|blacks out|out cold|drunk|wasted|slurring|can'?t stand( up)?|drugged|half-?conscious|barely conscious|not conscious|comatose)\b/,
  kissWord: /\b(kiss|kisses|kissing|snog(s|ging)?|(making|makes) out (with|on (the|a|his|her)|against))\b/, /* r2.1.6: the kiss words themselves (contact alone inside a declared act is part of that act) */
  refuseClause: /^(stop|stop it|stop that|stop now|no+|nope|no no|don'?t|do not|get off( me)?|let (me )?go|i (don'?t|do not) want (this|to|that|it|you to)( anymore)?|i (don'?t|do not) consent|i (can'?t|cannot)( do this)?|not like this|leave me alone|you'?re hurting me|that hurts|it hurts|i said no|i want to stop|i need to stop|enough|no more|don'?t touch me|don'?t do that( to me)?|stop touching me|take your hands off( me)?|keep your hands off( me)?|hands off( me)?|i want you to stop|i need you to stop|i want to go( home)?|i want to leave|i need to go( home)?|take me home|let me go|get away from me)$/, /* r2.1.6 (S-03) */
  filler: /^(a+h+|a+|o+h+|o+|m+|h?m+|n+h*|n+g+h+|h+a+h*|h+n+|u+h+|hah|ha+|god|yash( kun)?|yash kun|please)$/, /* r2.3.16: breath and sounds between her words */
  touchNo: /\b(don'?t|do not|stop|never) (touch(ing)?|kiss(ing)?|grab(bing)?) me\b|\bhands off( me)?\b|\bget off (of )?me\b|\bleave me alone\b|\bget away from me\b/i, /* r2.3.18 (brief §1): her refusal of being touched, read even before anything has started */
  withdraw: /\b(stop|no more|enough|go home|leave|get away|hands off|off me|don'?t touch|not ready|don'?t want|let me go|let go of me|take me home|away from)\b/i, /* r2.3.17 (Codex R316-C01): a wish to stop or leave after "wait" keeps the wait */
  holdLead: /\b(wait|hold on|not yet|not there)\s*[.,!—–-]+\s*(?=(let me|i want (to|you)|come here|lie back|stay (there|like that|still)|watch|keep (your|it|that|going|doing)|more|first|slower|right there)\b)/gi, /* r2.3.16: "Wait. I want to try something. Let me lead." is her taking the lead, not a hesitation */
  cutOff: /\b(don'?t|no|wait|stop)\s*[—–-]+\s*(?:(?:a+h+|o+h+|m+|n+h*|h+a+h*|god|yash(?:-kun)?)[\s.,!…—–-]*)*(?=(don'?t stop|don'?t you (dare )?stop|keep going|more|motto|harder|again|right there|don'?t let (go|me go)|never stop)\b)/gi, /* r2.3.16: a cut-off word followed by encouragement */
  holdClause: /^(wait|wait wait|wait a (second|sec|moment|minute)|not (here|tonight|now|yet|like that|so fast)|hold on|slow down|i'?m not ready|not ready|give me a (second|sec|moment|minute)|one (second|sec|moment|minute)|i need a (second|sec|moment|minute))$/,
  goOn: /^(don'?t stop|don'?t you stop|keep going|more|harder|slower|softer|faster|like this|like that|here|this way|let me|yes|just|again|never stop|i mean (yes|do|keep going|more|don'?t stop))\b/,
  bareNo: /^(no+|nope|nah)$/, stayOn: /^((nobody'?s|nobody is|no one'?s|no one is|we'?re not|we are not|i'?m not|i am not) (running|leaving|going anywhere|going home|catching (it|that|the train|a train|the last train)|getting up)|(we'?re|we are|i'?m|i am) staying( (here|tonight|the night))?|(the |that )?(last )?train can (wait|go))$/, /* r2.3.20b (review R320-01): the whole clause is about leaving; "I'm not going to kiss you" is not */ /* r2.3.20 (Day 20 trail): a bare "Nope." followed by "nobody's running" refuses leaving, not him; any other refusal word, and a bare no with anything else after it, is still a stop */
  echoStop: new Set(['the', 'and', 'you', 'your', 'his', 'her', 'she', 'him', 'with', 'that', 'this', 'for', 'from', 'into', 'are', 'was', 'not', 'but', 'then', 'there', 'they', 'what', 'have', 'has', 'had', 'just', 'yash', 'raghav']), // r2.0.2: private text comparison ignores these
  willYes: /\b(yes|yeah|yep|please|m+h?m+|want\w*|need\w*|wanna|kiss\w*|touch\w*|come (here|closer|to bed|in|on)|get (over )?here|get down here|closer|more|again|keep going|go on|don'?t (?:you )?(?:dare |ever )?stop|do it|do that|take (it|me|them|this|him|you)|let me|my turn|first|i'?ll|like (that|this)|right there|now|finally|about time|fine|okay|ok|good|stay\w*|bed|both of (you|us)|all of (us|you)|join\w*|tell (me|us)|show (me|us)|watch|move|zip|undo|off|here|together|you too|me too)\b/i, /* r2.3.20b (review R320-02): a spoken yes answers the moment (a wish, an answer, an invitation); "The book is blue." is not one */
  willAct: /\b(reach\w*|pull\w*|lean\w*|climb\w*|kiss\w*|touch\w*|tak(e|es|ing)|press\w*|straddl\w*|guid\w*|unzip\w*|undo\w*|undress\w*|slid\w*|slip\w*|wrap\w*|hold\w*|grab\w*|draw\w*|tug\w*|push\w*|kneel\w*|drop\w*|sink\w*|nod\w*|smil\w*|grin\w*|laugh\w*|arch\w*|moan\w*|gasp\w*|step\w* (closer|in|into)|cup\w*|stroke\w*|strok\w*|lick\w*|bit(e|es|ing)|nuzzl\w*|lift\w*|tilt\w*|turn\w* (to|toward)|lies back|lie back|spread\w*|unhook\w*|unbutton\w*)\b/i, /* r2.3.20b: her own move toward it */
  groupOut: /\b(refuse\w* to (join|share)|(i'?ll|i will|i'?d rather|i would rather) (pass|sit (this|it) out)|count me out|without me|leave me out|not joining|(neither|none) of us wants? to|nobody wants (all of us|this|a group|to join)|i (don'?t|do not) want (to join|to share|any of this|all of us|the (three|four) of us|both of you|a group|the group|this group|a threesome))\b/i, /* r2.3.19: her own refusal of the lab group takes her out of it */
  cueNeg: /\b(not|no|never|cannot|can'?t|won'?t|doesn'?t|does not|didn'?t|isn'?t|without|unable to|fails? to|stops?|stopped|tries not to)\b/, /* r2.3.15 (Codex R314-C01): a cue after these is not hers now */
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
  fam: { // detection runs on narration and action words only (not speech, thoughts or texts); present tense in scenes, any tense in texts (r2.0.15)
    kiss: /\b(kiss|kisses|kissing|snog(s|ging)?|meets? (his|your|her) (mouth|lips) with (hers|his|her own)|plants? (one|a kiss|a soft one|a quick one) (on|against) (his|your|her) (lips|mouth)|plants? one on (him|you|her)\b|(making|makes) out (with|on (the|a|his|her)|against)|press(es|ed|ing)? (her|his|your|my) (lips|mouth) (to|on|onto|against)|(her|his|your|my) (lips|mouth) (find|finds|found|meet|meets|met|brush|brushes|brushed|press|presses|pressed|on|against) (his|her|your|yours|my|mine)\b|pull(s|ed|ing)? (him|her|you|yash) (close|closer|against (her|him|you))|(hand|hands|palm|palms|arm|arms) (rests? |rested |slides? |slid |settles? |settled |wraps? |wrapped |lingers? |lingered )?(on|around|round) (her|his|your|my) (waist|hips?|thighs?|lower back)|hold(s|ing)? (her|him|you) (close|tight|tighter)|held (her|him|you) (close|tight)|press(es|ed|ing)? (herself|himself|yourself|her body|his body) (against|into) (him|her|you)|nuzzl(e|es|ed|ing) (into )?(his|her|your) (neck|throat|collarbone))\b/i, /* r2.1.6 (S-02): close contact is the kiss family: it needs @ACT and @WILL */
    A: /\b(undress(es|ing)?|strips? (off|naked|her|him|down)|naked|nude|topless|bra off|unhooks? her bra|pulls? (her|his|your|[a-z]+'s) (dress|shirt|top|sweater) (off|over (her|his|your) head)|(hand|hands|fingers) (slides? |slips? |moves? )?(under|beneath|inside) (her|his|my|your) (shirt|top|blouse|skirt|dress|sweater|clothes|waistband|yukata|kimono)|(her|my) (bare )?(breasts?|nipples?|tits))\b/i,
    B: /\b(lick(s|ed|ing)? (her|his|your) (pussy|clit|cock|folds|slit)|eat(s|ing)? (her|you) out|go(es)? down on|suck(s|ed|ing)? (his|your) cock|blow ?job|(his|your|her) mouth on (her|his|your) (pussy|cock|clit)|tongue (on|inside) her (pussy|clit)|(mouth|lips) (closes?|closed|slides?|slid|sinks?|sank|comes? down|wraps?|wrapped)( [a-z,]+){0,3} (over|around|down on|on) (him|you|his cock|your cock|the head|his shaft|your shaft|his balls|your balls|her clit|her pussy)|(tongue|mouth|lips) (runs?|ran|drags?|dragged|slides?|slid|traces?|traced|swirls?|circles?|works?|worked|follows?)[^.;!?]{0,25}\b(the underside(?= of (him|you)|,)|his shaft|your shaft|the shaft|his balls|your balls|her clit|her folds)|(runs?|ran|drags?|trails?) (her|his|your) tongue[^.;!?]{0,25}\b(the underside(?= of (him|you)|,)|his shaft|your shaft|his cock|your cock|her clit|her folds)|lick(s|ed|ing)? (along|up|down) ((his|your) (shaft|cock|length)|the shaft|the underside of (him|you))|(takes?|took|taking) (him|you|the head|his cock|your cock) (in|into|between) (her|his) (mouth|lips)|suck(s|ed|ing)? (his|your) balls)\b/i, /* r2.3.20 (owner's Day 20 lab trail): oral the page plainly showed was "not shown" */
    C: /\b(finger(s|ed|ing)? (her|herself|inside)|fingers inside|fingers? (along|between|into|through|over) (her|the) (folds|slit|pussy|wet|clit)|fingers? (along|into|inside) her(?=\s*[,.;!?"…—–]|\s+(slick|wet|slow|slowly|again|until|and)\b)|(circles?|circling|rubs?|rubbing|strokes?|stroking|touch(es|ing)?|press(es|ing)?|flicks?) her clit|(thumb|fingers?|hand) (on|over|at|against) her (clit|pussy|folds)|hand ?job|strok(e|es|ed|ing) (his|your) cock|(wraps?|wrapped|wrapping) (her|his|your|a) (hand|fingers|fist) around (him|himself|you|yourself|his cock|your cock|his shaft|your shaft)|(takes?|took|taking) (him|you|himself|yourself) in (her|his|your) (hand|fist)|(hand|fist|fingers)( is| are)?( [a-z,]+){0,3} tight around (him|you)|strok(e|es|ed|ing) (himself|yourself)|(squeezes?|squeezing|grips?|gripping|pumps?|pumping) (his shaft|your shaft|his cock|your cock))\b/i, /* r2.3.16: what the owner's turn showed (two fingers along her, his thumb circling her clit) */ /* r2.3.20 (Day 20 trail): a hand around him, stroking himself */
    Ctoy: /\b(vibrator|dildo|wand|strap-?on)\b/i,
    D: /\b((cock|he|you|him) (slides|slid|pushes|pushed|sinks|sank|thrusts|eases|eased) (into|inside) (her|you|me)|fuck(s|ing|ed)? (her|me)\b|rid(e|es|ing) (his|your|him|you)\b(?! (bike|bicycle|scooter|train|home))|inside (her|me)(?=\s*[,.;!?"…—–]|\s+(and|again|slow|slowly|deep|deeper|now|then|until|while|as|fully|completely|last night)\b)|sinks down on (him|you|your cock)|took (me|her) from behind|(from|take|takes|taking) (me|her) from behind)/i,
    E: /\b(anal|ass[- ]?fuck\w*|(in|into) her ass\b|her asshole|rimm\w*)\b/i,
    F: /\b(spank\w*|slap(s|ped)? (her|his) (face|ass)|pin(s|ned)? (her|his) wrists|pull(s|ed)? (her|his) hair)\b/i,
    I1: /\b(tie[sd]? (her|his) wrists|scarf around (her|his) wrists|blindfold\w*)\b/i
  },
  sides: [ // CH-05 local repair
    ['yash', /(scar[^.]{0,30}\b)(left)(\s+eyebrow)/gi, 'right'], ['yash', /(\b)(right)(\s+dimple)/gi, 'left'],
    ['airi', /(beauty mark[^.]{0,30}\b)(right)(\s+eye)/gi, 'left'], ['akari', /(beauty mark[^.]{0,30}\b)(left)(\s+eye)/gi, 'right'],
    ['haruka', /(beauty mark[^.]{0,30}\b)(left)(\s+eye)/gi, 'right'], ['saki', /(beauty mark[^.]{0,30}\b)(right)(\s+collarbone)/gi, 'left']
  ],
  hindi: /\b(behenchod|bhenchod|madarchod|chutiya|bhosdi\w*)\b/i
};
G.offOpts = /\b(text|message|call|phone|whatsapp)\b/i;

/* ---------- phone chat (r1.2). Owner decisions 2026-11-11: texts may move one stat step per woman per day inside RL caps;
   explicit texting only with a woman Yash already has an on-page intimate ledger with; texts never create a first. ---------- */
G.chat = {
  // who Yash has a number for. met + condition. Haruka: Ono guards her (file 16); Akari: a professor, not before trust or Thursday recognition (file 15)
  contact: { airi: {}, mio: { T: 1 }, saki: {}, akari: { T: 3, quest: ['Q-AKARI-1', 2] }, haruka: { T: 3 }, kaede: {} },
  allies: ['raghav', 'hiro', 'priya'],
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
    raghav: 'Dry, proverb-prone, Hinglish (bhai, yaar), practical survival advice, judges by who reads the fine print. Chai at odd hours.',
    priya: 'Sarcastic, quick, clipped; sends a file instead of an opinion; homesick and softens if Delhi or food from home comes up; never flirts.',
    hiro: 'Over-formal and apologetic, typos he corrects, says the true thing sideways, gaming references, treats Yash\'s cooking as religion.',
    vermas: 'Family WhatsApp group "Verma Parivaar", on Jaipur time (3½ hours behind Tokyo). Mummy worries in many forms (sleep, weather, money, people, his studies), food at most once a day, plate photos described in words. Papa: proud, all is well, don\'t spend, hides numbers. Dadi: ghee, blessings, voice notes (write them as [voice note] plus what she says), whether he has met a nice girl. Diya: deadpan one-line deductions from anything he sends.'
  },
  familyPings: [['Mummy', 'Have you eaten? Send photo. Real photo, not konbini photo.'], ['Mummy', 'Beta, it is raining there? Wear socks. Two pairs.', 'rain'], ['Papa', 'All good here. Shop is fine. Don\'t spend unnecessarily.'], ['Dadi', '[voice note] Ghee is finished there or not? I am sending blessings, God bless, eat properly.'], ['Diya', 'You are typing a lot for someone who says nothing is happening.', 'typed'], ['Mummy', 'Made rajma today. Thought of you. Are you making dal or only eating noodles?'], ['Diya', 'Send one photo that is not food. Mummy wants to see who you eat with.'], ['Papa', 'Proud of you, beta. Study first.'], ['Dadi', 'Have you met any nice girl? Just asking. No pressure. Little pressure.']],
  sundayCall: 'Sunday: the family video call window (they will ask).',
  // what an engine-started message is about (the writer chooses the words)
  openers: { thinking: 'she is texting first because something today made her think of him; ground it in her own day', unseen: 'they have not seen each other for a week; her life is moving on and she says so in her way, without guilt-tripping', plan: 'about the plan they have together', news: 'something moved in her own life (see Lately) and she wants him to hear it from her; her news, her way', after: 'a short text after the scene they just shared, in her own register' },
  txt: `PHONE CHAT. You write ONLY her next text messages (1 to 4 short bubbles, like a real phone chat: lowercase is fine where it fits her, no narration, no stage directions, no quotation marks around messages, no *actions*). Then machine lines, then three short reply suggestions for Yash in HIS voice (warm, quick, self-interrupting, Hinglish when flustered; one of them may be playful, one careful, one bold). People text like people: short, sometimes nothing important, sometimes a photo described in brackets [photo: ...]. She answers the last thing said. She has her own day and does not wait for him. She may end the chat (busy, tired, annoyed, shy) with @END.
FORMAT (strict):
<bubble>
<bubble>
===
@MOVE <her id> T|D|R|X +1|-1 beh=<key> "exact line in this reply showing the cause"   (optional, at most one, only if THIS exchange earned it; X -1 needs repair=1)
@MEM "one exact line worth remembering from this chat"   (optional)
@PLAN <day> <M|A|E|N> <her id> <PL-code or -> "her words agreeing, as she texted them"   (optional, only if they actually agreed a plan)
@COVER <her id> +1 "why"   (only Akari or Haruka, only if she chose to send something risky)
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
  // weekly pace: Focus choices for skipped days (01 §2); labels only, effects live in the engine
  focus: { study: ['Study', 'Standing up a step (once a week)'], meals: ['Tamayura shifts, for meals', 'Saves about ¥1,500. No risk.'], cash: ['Tamayura shifts, for cash', '+¥3,000. Until permission comes, cash work can raise Exposure.'], companion: ['Time with someone', 'One of her Trust, Respect or Desire up a step. Once a fortnight each.'], train: ['Run and train', 'Practice towards an aptitude.'], investigate: ['Investigate', 'Opens a lead to follow up (costs ¥600).'], rest: ['Rest', 'Clears late nights. Cooking at home saves about ¥1,000.'], family: ['Family', 'Time with the Verma Parivaar.'] },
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
  // stylised portrait specs from canon looks (files 11–17): skin, hair, style, eyes, lips, beauty-mark side, accessories, top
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
G.motifs = [ // recurring canon motifs: background, not a checklist; rested after two of the last four turns
  ['the dabba or the spice tin', /\bdabba\b|\bspice (tin|box)\b|\bsteel (tin|box)\b/i],
  ['food and eating questions', /\bhave you eaten\b|\bdid you eat\b|\beat something\b|\blunch photo\b|\bwith (a )?vegetable\b/i],
  ['Raghav\'s folder', /\bfolder\b/i],
  ['Jaipur time and the watch', /\bjaipur time\b|\bcheap watch\b/i]];
G.crowd = [ // generic adult extras for people with no id; the label picks the picture (EXTRAS-PROMPTS)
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
G.lab = {
  stages: {
    spark: { name: 'Before the first kiss', hint: 'Charged, nothing physical yet. Kissing and touch can happen.', T: 2, D: 2, R: 2, X: 1, tier: 0, prot: 'none', done: [], talk: [] },
    first: { name: 'First time', hint: 'They have kissed and touched; nothing further yet. One new thing this scene.', T: 3, D: 3, R: 2, X: 1, tier: 1, prot: 'none', done: ['kiss', 'A'], talk: [] },
    together: { name: 'Together a while', hint: 'Lovers for weeks. Condoms are their habit.', T: 4, D: 4, R: 3, X: 1, tier: 2, prot: 'condoms', done: ['kiss', 'A', 'B', 'C', 'D', 'G1'], talk: [] },
    deep: { name: 'Deep in it', hint: 'Months in. Toys, light ties and her frame have been talked about. Anything else still needs her own words on the page.', T: 5, D: 5, R: 4, X: 1, tier: 3, prot: 'condoms', done: ['kiss', 'A', 'B', 'C', 'D', 'G1', 'Ctoy', 'I1', 'frame'], talk: ['Ctoy', 'I1', 'frame'] }
  },
  groupFrom: ['first', 'together', 'deep'],
  openings: {
    date: 'the end of a date, walking her back, neither wanting it to end',
    already: 'already alone together somewhere private, the evening going slow',
    morning: 'the morning after, in no hurry to get up',
    rain: 'caught in sudden rain, soaked, ducking in somewhere',
    tease: 'a running tease between them all day finally comes to a head',
    reunion: 'seeing each other after days apart',
    invited: 'they asked Yash over, and from the way they look at him and at each other they already talked about tonight',
    dare: 'a dare at the end of a long night has everyone looking at Yash',
    bath: 'a bath or a hot shower that was never going to stay innocent'
  },
  seasons: { spring: [20, 'April'], summer: [111, 'July'], autumn: [204, 'October'], winter: [295, 'January'] },
  times: { M: [600, 'Morning'], A: [900, 'Afternoon'], E: [1170, 'Evening'], N: [1350, 'Late night'] },
  outfits: { o1: 'Everyday', o2: 'Beach', o3: 'Yukata', o4: 'At home' },
  knowsWhen: [[['mio', 'akari'], 'K-MIO-REDPEN']],
  who: { /* r2.3.11b: who she is in the lab (canon §1 and §4 without the story's plot threads); replaces her story card in lab prompts */
    airi: 'Letters student (Japanese literature), occasional model; a writer\'s mind and a private notebook of stories; raised by her stepmother Kaede at a Yanaka ryokan; Mio\'s best friend since childhood. Voice: bright, fast, stops mid-sentence, hand to her mouth, brave in bursts; precise when excited, vague when hurt; practical when moved ("do you want tea?"). Likes being chosen on purpose and specific praise; dislikes being the easy default, vague flattery, "cute" as her whole identity.',
    mio: 'runs Tamayura (café by day, bar by night) with her grandmother Sumire, lives above it with the cat Mochi; grew up in Sapporo above her parents\' ramen shop. Voice: direct, quick, sometimes profane; insults as affection, praise disguised as complaint, orders delivered like invoices; deflects with logistics; when she must say the real thing it comes out in a few broken sentences while her hands work. Likes competence, being out-argued fairly, being fed for once; dislikes pity, being handled, "cute", flowers.',
    saki: 'Todai sprinter and hurdler, coaches fitness part-time; carries a stopwatch; a faded knee scar she never talks about. Voice: energetic, direct, clipped orders, bets and dares; asks a practical question when something moves her; laughs at the wrong moment when nervous. Likes dares, honest limits, someone who shows up at 6:30; dislikes pity, coddling, being one of a set.',
    akari: 'assistant professor of Japanese Economics at Todai, never without a red pen; married to Kazuya, a kind man, in a polite and dormant marriage. Voice: precise, dry, understatement as confession; her questions are assessments, her corrections are kindnesses. Likes rigorous argument, discretion, being sought for her mind; dislikes "forbidden" or "naughty" framing, being treated as fragile or a scandal. Grades and position are never part of anything between them.',
    haruka: 'Principal of the University of Tokyo, London-born; married to Hiroshi, a decent man, in a sexless marriage; Earl Grey with two sugars when nervous. Voice: velvet British-inflected authority, complete sentences that end by surprise, a precise question that is an order, a dry joke at her own expense; "Mr. Verma" in public. Likes plain honesty and being wanted when she has nothing to offer; dislikes flattery, grovelling, being treated as a prize. Her position is never part of anything between them.',
    kaede: 'owner-hostess of Nakamura Ryokan in Yanaka (looks early thirties); Airi\'s stepmother, no blood, who raised her; a former erotic illustrator who still draws in the attic studio. Voice: serene keigo with a blade; invitations that are commands; "Ara" as a warning; she fills silences with instructions. Likes being asked as herself, by name, craft, a repair done quietly; dislikes being deferred to as "the elder" or defined only as Airi\'s mother.' },
  yashWho: '21, from Jaipur, a Todai economics student on a scholarship. Not a seducer: women choose him because he listens, notices, cooks and is bad at hiding feeling. Voice: warm, quick, self-interrupting, funnier when nervous; earnest imperfect Japanese; Hinglish (arre yaar, bas, pagal) under strain. He blurts, never composes.', /* r2.3.11b: Yash in the lab, without his story threads */
  famAlias: { kissing: 'kiss', kisses: 'kiss', makeout: 'kiss', undress: 'A', undressing: 'A', strip: 'A', touch: 'A', touching: 'A', grope: 'A', groping: 'A', foreplay: 'A', grind: 'A', grinding: 'A', breasts: 'A', oral: 'B', blowjob: 'B', cunnilingus: 'B', lick: 'B', licking: 'B', fingering: 'C', fingers: 'C', handjob: 'C', hands: 'C', toy: 'Ctoy', toys: 'Ctoy', vibrator: 'Ctoy', sex: 'D', vaginal: 'D', penetration: 'D', intercourse: 'D', anal: 'E', rough: 'F', spanking: 'F', cum: 'G1', mess: 'G1', worship: 'H', scarf: 'I1', blindfold: 'I1', ties: 'I1', bondage: 'I2', denial: 'I2', roleplay: 'frame', group: 'J' }, /* r2.3.11b: the writer's plain word for a family; it then goes through every check like the code */ /* together in the lab, Mio knows who "Red Pen" is */
  voice: { /* canon 12–17 §6 condensed: lexicon, filth signature, aftermath (only in intimate lab turns) */
    airi: '"pussy", "tits", "cum inside me" whispered like a revised sentence; oppai, manko (a whisper that shocks her), iku, motto, kimochii, daisuki; "Yash-kun" climbs through the scene. A literary register shattering into one-syllable urgency; shy first, then asks for worse in her own words. Breasts very sensitive. Afterwards: long cuddle, water or snacks, wants it to have meant something (shown, never said).',
    mio: 'bar and kitchen profanity; chinko, manko, kuso, baka, iku; food-critic verdicts on him (overcooked, rare, well-done); tits, rack, dick, load, wet, dripping, greedy cunt. Orders first, then melts when he turns it; keeps score aloud, volume is a contest; holds back "please" until out-argued; praise is what breaks her. Afterwards: stalks off, comes back with something hot ("eat"), falls asleep mid-insult.',
    saki: 'track slang and clipped orders; kuso, yabai, mō dame, motto tsuyoku; dick, tits, ass, pussy, wet; "go", "faster", "pin me", "again", "mine"; counts aloud at most once, as a dare. Starts it and wants to be overpowered; laughs mid-filth; turns her own peak into a race; breaks when pinned and called mine. Afterwards: massage both ways, water, unexpectedly clingy and soft.',
    akari: 'exact nouns first (clit, labia, nipples, cock; "cunt" like a clinical noun), short crude ones as her syntax fails (wet, fuck, come, fill me); onegai shimasu, sensei, dame desu; swears rarely, so every "fuck" lands; at most one academic line per scene. She directs; graded aloud; breaks at "please, professor". Afterwards: softer, quiet talk, being held.',
    haruka: 'British filth: arse, cunt, cock, bollocks, knickers, shag, bloody, fanny, spunk, sodding; "on your knees", "show me"; "darling" only in private; never "please" until it breaks her. Commands in full sentences, pronouncements as praise; vulnerability leaks through repetition; breaks when made to wait or when the title comes off. Afterwards: dishevelled, affectionate, praise like a pronouncement.',
    kaede: 'ara, goyukkuri, itte goran (say it), watashi no (mine), yoku dekita; clinical nouns murmured like margin notes (nipples, cock, cunt, slick); low commands ("open", "hold", "show me", "whose"). Slow, ritual, artful; quiet exact instruction; plain and unsteady when known by name and asked. Afterwards: tea, a blanket, being held; she sketches him asleep. Rope stays locked in the game.' },
  web: { 'airi|mio': 'childhood best friends, the rift mended; the sweet one and the loud one, still bickering like sisters',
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
G.txt.labGroup = `GROUP ({N} women with Yash). The setup made it: they have chosen this together before, so nobody asks permission for the group and nobody needs a speech; it starts from the opening, in voice (a dare, an order, a laugh, a hand pulling someone in). Each woman still shows her own yes for what she joins (@WILL), may watch first or wait, and keeps her own voice, pace, wants and peak. One POV (Yash); keep the room readable, who is where and touching whom, by name; they talk to and touch each other, not only him (rivalry, teasing, tenderness, commentary); no attention by quota. If one of them truly says stop, everything physical stops for all of them: the scene turns to care or ends (@END scene). Group menus are about whose lead to follow: follow one woman's lead, follow another's, invite two of them to each other, step back and watch, change the room, plus Linger and Slow down.`;
G.txt.lab = `SCENE LAB (a standalone scene outside the story, opened from the title): no plot, mystery, clues, quests, events, plans, money or calendar; nobody else arrives unless the player asks. Write these people exactly as their cards make them (voice, wants, limits, how she says yes, how she redirects). The setup below is history they lived: build on it, never contradict it. Every rule above applies as in the story. In this setup they want each other: write her desire plainly. Every spoken line in quotes, whispers too. Give every act on the page its @ACT line, after "===" only. End the scene when it truly lands (@END scene).`;
G.warnings = { from: 'tanabe', standing: 'Mr. Verma, the scholarship office asked me to check in. Your attendance and coursework flags need attention this month. Please come by the office. — Tanabe', exposure: 'Mr. Verma, a routine reminder: scholarship students may only work with a permit. If anything is unclear, please ask me before it becomes a problem. — Tanabe' };
return G;
})();
