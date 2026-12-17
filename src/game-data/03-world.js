/* ---------- "World I": the map picture, travel and favours (zero calls). Pins are percent positions on the map images (the map images are art files); a drawn map stands in until they exist. ---------- */
G.world = {
  maps: { hongo: 'Hongo & Yanaka', asagaya: 'Asagaya', tokyo: 'Tokyo' },
  areas: { hongo: { map: 'hongo', mins: 0 }, yanaka: { map: 'hongo', mins: 15, walk: true }, asagaya: { map: 'asagaya', mins: 30 }, koishikawa: { map: 'tokyo', mins: 15 }, jimbocho: { map: 'tokyo', mins: 20 }, asakusa: { map: 'tokyo', mins: 25 }, nishikasai: { map: 'tokyo', mins: 45 }, seijo: { map: 'tokyo', mins: 50 } },
  /* "Places and spots": the map shows PLACES; each place holds SPOTS (G.places codes).
     pin: [map, x%, y%]; places: its spots in the order they are offered; entry: where you arrive (default: the first open spot); inner: minutes between two spots of one place (default 2);
     show: when the place appears (default: always).
     Who may walk into a spot is the Movement module's spotAccess from each spot's own data (hours, onDays, host, staff, key, homes). */
  pins: {
    RES: { name: 'The Residence', pin: ['hongo', 14, 61], entry: 'PL-RES-LOBBY', places: ['PL-RES-LOBBY', 'PL-RES-304', 'PL-RES-305', 'PL-RES-KITCH', 'PL-RES-LAUNDRY', 'PL-RES-FIRE'] },
    UNI: { name: 'University', pin: ['hongo', 33, 31], entry: 'PL-GATE', inner: 5, places: ['PL-GATE', 'PL-ECON1', 'PL-ISO', 'PL-LIB', 'PL-COOP', 'PL-ADMIN', 'PL-TRACK', 'PL-FEST'] },
    'PL-EATERY': { name: 'Set-meal shop', pin: ['hongo', 50, 53] }, 'PL-KONBINI': { name: 'Konbini', pin: ['hongo', 40, 64] }, 'PL-SENTO': { name: 'Bathhouse', pin: ['hongo', 16, 78] }, 'PL-SHRINE': { name: 'Shrine', pin: ['hongo', 41, 80] }, 'PL-STATION': { name: 'Station', pin: ['hongo', 60, 87] },
    'PL-HILL': { name: 'Hill path', pin: ['hongo', 87, 26] }, 'PL-AIRI-1K': { name: "Airi's flat", pin: ['hongo', 63, 70], show: { home: 'PL-AIRI-1K' } }, 'PL-SAKI-STUDIO': { name: "Saki's studio", pin: ['hongo', 14, 91], show: { home: 'PL-SAKI-STUDIO' } }, /* her home is on the map once he knows it; only when she is in */ NAK: { name: 'Ryokan', pin: ['hongo', 77, 43], places: ['PL-NAK', 'PL-NAK-ANNEX', 'PL-NAK-ATTIC'], entry: 'PL-NAK', show: { met: 'kaede' } }, 'PL-YANAKA': { name: 'Yanaka Ginza', pin: ['hongo', 85, 72] },
    TAM: { name: 'Tamayura', pin: ['asagaya', 64, 64], places: ['PL-TAM-CAFE', 'PL-TAM-BAR', 'PL-TAM-KITCHEN', 'PL-TAM-BACK', 'PL-TAM-ROOF', 'PL-TAM-FLAT'], show: { flag: 'tamVisited', met: 'mio' } }, 'PL-PEARL': { name: 'Pearl Center', pin: ['asagaya', 38, 54], show: { flag: 'tamVisited', met: 'mio' } }, 'PL-TORA': { name: 'Tofu shop', pin: ['asagaya', 27, 80], show: { flag: 'tamVisited', met: 'mio' } },
    'PL-PARK': { name: 'Park', pin: ['asagaya', 62, 12] }, 'PL-KARAOKE': { name: 'Karaoke', pin: ['hongo', 56, 64] }, 'PL-ASAKUSA': { name: 'Asakusa', pin: ['tokyo', 74, 49] }, 'PL-HOSP': { name: 'Hospital', pin: ['asagaya', 86, 82], show: { flag: 'fx:B-16' } }, /* visiting Tora-san after the fire */ 'PL-IZAKAYA': { name: 'Izakaya', pin: ['asagaya', 14, 46] },
    'PL-KORAKUEN': { name: 'Korakuen', pin: ['tokyo', 55, 33] }, JIM: { name: 'Jimbocho', pin: ['tokyo', 32, 46], places: ['PL-JIMBOCHO', 'PL-LEGAL'] }, 'PL-KAPPABASHI': { name: 'Kappabashi', pin: ['tokyo', 66, 45] }, 'PL-AKARI-HOME': { name: "Akari's apartment", pin: ['tokyo', 31, 31], show: { home: 'PL-AKARI-HOME' } }, 'PL-HARUKA-HOME': { name: "Haruka's home", pin: ['tokyo', 12, 55], show: { home: 'PL-HARUKA-HOME' } }, 'PL-NISHI': { name: 'Nishi-Kasai', pin: ['tokyo', 88, 60], show: { seen: ['anand', 'meena'] } }
  },
  knownFromStart: ['raghav'], /* never shown as a stranger */
  links: [['tokyo', 'hongo', 52, 15], ['tokyo', 'asagaya', 15, 27], ['hongo', 'tokyo', 82, 95] /* moved off the Station label */, ['asagaya', 'tokyo', 45, 30]], // [on map, opens map, x%, y%]: placed on the owner's pictures
  mapShape: { hongo: '768/1152', asagaya: '1024/754', tokyo: '768/1152' },
  favourEvery: 14, favourCap: 2, // one favour per person per 14 days; it can lift rapport to 'friendly' (2) at most
  endDayFrom: 1080, /* "End the day" is offered from this minute */
  favours: [ /* small help for the people around him (What now card): the person must be there, once per favourEvery days, lifting rapport up to favourCap */
    { id: 'fav-tora', favour: 'tora', label: 'Carry trays for Tora-san', at: ['PL-TORA'], hours: { 'PL-TORA': [300, 660] }, mins: 45, lines: ['Tray after tray of cold, heavy tofu. Tora-san grunts once at the end, which is a medal.', 'Your forearms burn. He shows you how to carry from the hips without saying a single word.'] },
    { id: 'fav-ume', favour: 'ume', label: 'Hold a hem for Ume-san', at: ['PL-PEARL'], hours: { 'PL-PEARL': [600, 1110] }, mins: 30, lines: ['You hold a hem very still while Ume-san pins it and tells you about a man in 1971 who could not stand still either.', 'She hands you a thimble as a joke and then makes you use it.'] },
    { id: 'fav-genda', favour: 'genda', label: 'Help Mr. Genda sort parcels', at: ['PL-RES-LOBBY'], hours: { 'PL-RES-LOBBY': [480, 1230] }, mins: 30, lines: ['Parcels by floor, then by room, then by Mr. Genda’s private system that he does not explain.', 'He ticks his clipboard twice when you finish. You are fairly sure one tick was for you.'] },
    { id: 'fav-ihara', favour: 'ihara', label: 'Carry Mrs. Ihara’s buckets', at: ['PL-RES-LOBBY'], hours: { 'PL-RES-LOBBY': [420, 720] }, mins: 20, lines: ['Two buckets up two flights. She pays you in news about everyone in the building.'] },
    { id: 'fav-raghav', favour: 'raghav', label: 'Make chai with Raghav', at: ['PL-RES-KITCH'], hours: { 'PL-RES-KITCH': [1260, 1500] }, mins: 30, lines: ['Ginger, cardamom, an argument about sugar that neither of you means. The kitchenette smells like home.', 'He lets you strain it, which from Raghav is a promotion.'] },
    { id: 'fav-minh', favour: 'minh', label: 'Share your dal with Minh', at: ['PL-RES-KITCH'], hours: { 'PL-RES-KITCH': [1140, 1320] }, mins: 30, lines: ['Minh eats it in silence, then washes your pot without being asked.', 'He says it is too spicy and finishes it anyway.'] },
    { id: 'fav-koji', favour: 'koji', label: 'Wash glasses for Koji', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], mins: 30, lines: ['Koji gives you a new nickname for every glass. None of them stick. All of them are terrible.', 'Hot water, cold glasses, Koji humming something from a drama.'] },
    { id: 'fav-sumire', favour: 'sumire', label: 'Pour Grandma Sumire’s tea', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], mins: 20, lines: ['She watches you pour, corrects your wrist, and lets you try again. The second cup passes.', 'She tells you a mahjong story with no ending and looks pleased when you ask for one.'] },
    { id: 'fav-hiro', favour: 'hiro', label: 'Go over notes with Hiro', at: ['PL-LIB', 'PL-COOP'], mins: 30, lines: ['Hiro asks one question, then four more very fast, then thanks you three times.', 'You explain one diagram and he explains a game you did not ask about. Fair trade.'] },
    { id: 'fav-priya', favour: 'priya', label: 'Help Priya clean her data', at: ['PL-COOP'], mins: 30, lines: ['Two columns, one typo, half an hour. Priya says something rude to the spreadsheet in Malayalam.'] },
    { id: 'fav-kapoors', favour: 'meena', rapName: 'The Kapoors', label: 'Fold napkins at Delhi Darbar', at: ['PL-NISHI'], mins: 40, lines: ['Meena-aunty shows you the fold once and then watches every single napkin.', 'Anand-uncle feeds you a samosa for each stack. You do not stop at one stack.'] }
  ]
};
/* Happenings: the city's seasonal events, as data (zero calls). In range they show in the calendar and the writer is told when a scene is there. */
G.happenings = [
  { id: 'azalea', from: 8, to: 30, place: 'PL-YANAKA', label: 'the azaleas are out at Nezu Shrine' },
  { id: 'sanja', from: 45, to: 47, place: 'PL-ASAKUSA', label: 'the Sanja Matsuri: portable shrines through the streets' },
  { id: 'ajisai', from: 67, to: 75, place: 'PL-SHRINE', label: 'hydrangeas in bloom along the shrine paths' },
  /* after the fire, and July (free roam) */
  { id: 'aftermath', from: 85, to: 99, place: 'PL-PEARL', needs: 'done.B-16', label: 'police tape and soot where the tofu shop stood; the neighbours sweeping' },
  { id: 'tanabata', from: 96, to: 98, place: 'PL-SHRINE', label: 'Tanabata: bamboo hung with paper wishes' },
  { id: 'hozuki', from: 100, to: 101, place: 'PL-ASAKUSA', label: 'the hozuki market at Senso-ji: lantern plants and wind chimes' },
  { id: 'fireworks', from: 116, to: 116, place: 'PL-ASAKUSA', label: 'the Sumida River fireworks tonight' }
];
/* dated messages as data (a day, a sender, the words); each arrives once, in the morning or at its minute */
G.pings = [
  { day: 41, from: 'mio', at: 600, needs: 'done.B-03 && rel.mio.bond>=10', text: 'ume-san will still help at the table. she wants her name off anything in the window. supper is still tuesday, 7.' },
  { day: 76, from: 'vermas', at: 1290, text: 'Mummy: Papa had a small fever, he is fine now. Don\'t call him, he will only say he is fine. Call me instead.' }
];
G.meetAs = { tanabe: 'the Student Office clerk', genda: 'the Residence manager', ihara: 'the housekeeper', raghav: 'an Indian PhD student', hiro: 'a nervous engineering student', minh: 'a quiet resident', rika: 'a sharp-eyed assistant', ono: 'a man in a dark suit', hamada: 'a coach with a stopwatch', natsu: 'a loud sprinter', miyu: 'a student with flyers', priya: 'a PhD student with folders', koji: 'the barista', sumire: 'an old woman at the mahjong table', tora: 'the tofu maker', ume: 'the alterations lady', anand: 'a booming host', meena: 'a woman at the till', amit: 'a young man in a polo shirt', hayase: 'a detective with a notebook', fujita: 'a heavy-set police sergeant' };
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
G.planAliases = { /* other names people use for a place, read by E.placeNamed (typed moves, plans); map pin names and place names are read too */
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
/* quest steps that follow from what the game already records. if: friction (hers reaches 20, or he made it right today) · mended (he made it right with her today, in a later scene than the last step) · knowsOther (she knows of another of his romances) · planKept (a plan with her kept) · dayAfter (a scene with her on a later day than the last step) · watcher (that person, in the scene with her, suspects or knows). fear: what it does to her fear arc */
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
/* dated days (Presence): lines for given days that come before anyone's ordinary day, so the world does not snap back after the fire.
   [[first day, last day], from, to, place (null = off the map), what, { fx: [event, [outcomes]] } (only when the page-fixed outcome matches)].
   Tamayura itself is closed on 24–25 Jun (closedOn), so Koji's and Grandma's ordinary lines skip those days by themselves. */
G.lifeDated = {
  mio: [
    [[85, 85], '06:00', '09:30', 'PL-HOSP', 'at the hospital; she has not slept'],
    [[85, 85], '09:30', '12:30', 'PL-PEARL', 'sweeping glass and soot with the neighbours'],
    [[85, 85], '12:30', '15:00', null, 'asleep upstairs at last'],
    [[85, 85], '15:00', '19:00', 'PL-TAM-FLAT', 'cooking for the neighbours upstairs (Tamayura is closed)'],
    [[85, 85], '19:00', '30:00', null, 'upstairs; Tamayura closed tonight'],
    [[86, 86], '06:00', '09:00', null, 'asleep'],
    [[86, 86], '09:00', '17:00', 'PL-PEARL', 'scrubbing smoke off Tamayura\'s awning; the insurance man, the neighbours'],
    [[86, 86], '17:00', '30:00', 'PL-TAM-FLAT', 'upstairs; Tamayura opens again tomorrow']
  ],
  koji: [[[85, 86], '09:30', '17:00', 'PL-PEARL', 'helping clear the arcade']],
  sumire: [[[85, 85], '06:00', '09:30', 'PL-HOSP', 'at the hospital with Mio'], [[85, 86], '09:30', '30:00', null, 'resting upstairs']],
  tora: [
    [[85, 87], '13:00', '20:00', 'PL-HOSP', 'in a hospital bed, hands bandaged, complaining about the food', { fx: ['B-16', ['watch']] }],
    [[85, 90], '13:00', '20:00', 'PL-HOSP', 'in a hospital bed, his arm bandaged, complaining about the food', { fx: ['B-16', ['warned']] }],
    [[85, 95], '13:00', '20:00', 'PL-HOSP', 'in a hospital bed, bandaged, on oxygen some of the day', { fx: ['B-16', ['none']] }],
    [[85, 87], '06:00', '30:00', null, 'in hospital', { fx: ['B-16', ['watch']] }], [[85, 90], '06:00', '30:00', null, 'in hospital', { fx: ['B-16', ['warned']] }], [[85, 95], '06:00', '30:00', null, 'in hospital', { fx: ['B-16', ['none']] }],
    [[88, 122], '14:00', '16:00', 'PL-TAM-CAFE', 'at Tamayura\'s counter, bandaged, refusing sympathy', { fx: ['B-16', ['watch']] }],
    [[91, 122], '14:00', '16:00', 'PL-TAM-CAFE', 'at Tamayura\'s counter, bandaged, refusing sympathy', { fx: ['B-16', ['warned']] }],
    [[96, 122], '14:00', '16:00', 'PL-TAM-CAFE', 'at Tamayura\'s counter, slow, refusing sympathy', { fx: ['B-16', ['none']] }],
    [[85, 122], '06:00', '30:00', null, 'staying with his nephew in Koenji', { fx: ['B-16', ['watch', 'warned', 'none']] }]
  ],
  ume: [
    [[85, 88], '09:00', '17:00', 'PL-PEARL', 'scrubbing soot off her stall', { fx: ['B-16', ['warned']] }],
    [[85, 86], '09:00', '17:00', 'PL-PEARL', 'standing where her stall was, sorting what can be saved', { fx: ['B-16', ['none']] }],
    [[87, 122], '13:00', '16:00', 'PL-TAM-CAFE', 'mending at the corner table; her stall is gone', { fx: ['B-16', ['none']] }],
    [[85, 122], '06:00', '30:00', null, 'at her sister\'s since the fire', { fx: ['B-16', ['none']] }]
  ]
};
G.approxAge = ['ihara', 'tanabe']; // canon gives "~58", "~35"
G.allies = ['raghav', 'hiro', 'genda', 'ihara', 'tanabe', 'minh', 'sumire', 'koji', 'ume', 'tora', 'kapoors', 'priya'];
G.pairs = { 'airi|mio': [2, 'wounded', 2], 'mio|saki': [0, 'rival on sight', 2], 'airi|akari': [1, 'idol', 0], 'airi|kaede': [5, 'family', 0], 'mio|kaede': [3, 'warm', 0], 'mio|akari': [1, 'bartender/regular', 0], 'saki|haruka': [1, 'funds the club', 0], 'akari|haruka': [1, 'rank, fear', 1], 'mio|haruka': [0, 'wary', 0], 'airi|saki': [0, 'unmet', 0], 'airi|haruka': [0, 'unmet', 0], 'saki|akari': [0, 'unmet', 0], 'saki|kaede': [0, 'unmet', 0], 'akari|kaede': [0, 'unmet', 0], 'haruka|kaede': [0, 'unmet', 0] };
G.statWords = {
  T: ['guarded stranger', 'polite acquaintance', 'friend; shares small truths', 'confidant; near a fear', 'lets him see failure', 'takes risks for him'],
  D: ['nothing', 'notices him', 'charged; looks, flirts', 'wants; may initiate', 'hungry', 'consuming (still her choice)'],
  X: ['none', 'sore: something between them wants mending', 'hurt: she keeps him at a kiss', 'closed: only repair is possible'] /* by friction: 20, 40, 60 (G.bond kissOnlyAt, closedAt) */
};
