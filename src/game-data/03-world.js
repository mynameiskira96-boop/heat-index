/* ---------- r2.1 "World I": the live map, travel, solo activities and Yash's energy (zero calls). Pins are percent positions on the map images (claude/MAP-PROMPTS.md); a drawn map stands in until they exist. ---------- */
G.world = {
  maps: { hongo: 'Hongo & Yanaka', asagaya: 'Asagaya', tokyo: 'Tokyo' },
  areas: { hongo: { map: 'hongo', mins: 0, yen: 0 }, yanaka: { map: 'hongo', mins: 15, yen: 0, walk: true }, asagaya: { map: 'asagaya', mins: 30, yen: 210 }, koishikawa: { map: 'tokyo', mins: 15, yen: 170 }, jimbocho: { map: 'tokyo', mins: 20, yen: 170 }, asakusa: { map: 'tokyo', mins: 25, yen: 210 }, nishikasai: { map: 'tokyo', mins: 45, yen: 310 }, seijo: { map: 'tokyo', mins: 50, yen: 330 } },
  taxi: 3500, spotChance: 0.4 /* r2.13.0: the chance to see her on her own way somewhere when crossing town (once a day each) */, lastTrain: 1440, walkHome: 90, /* walkHome: minutes home on foot when there is no fare (End the day) */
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
    'PL-PARK': { name: 'Park', pin: ['asagaya', 62, 12] }, 'PL-KARAOKE': { name: 'Karaoke', pin: ['hongo', 56, 64] }, 'PL-ASAKUSA': { name: 'Asakusa', pin: ['tokyo', 74, 49] }, 'PL-HOSP': { name: 'Hospital', pin: ['asagaya', 86, 82], show: { flag: 'fx:B-16' } }, /* r3.0.1: visiting Tora-san after the fire */ /* r3.0.0 */ 'PL-IZAKAYA': { name: 'Izakaya', pin: ['asagaya', 14, 46] },
    'PL-KORAKUEN': { name: 'Korakuen', pin: ['tokyo', 55, 33] }, JIM: { name: 'Jimbocho', pin: ['tokyo', 32, 46], places: ['PL-JIMBOCHO', 'PL-LEGAL'] }, 'PL-KAPPABASHI': { name: 'Kappabashi', pin: ['tokyo', 66, 45] }, 'PL-AKARI-HOME': { name: "Akari's apartment", pin: ['tokyo', 31, 31], show: { home: 'PL-AKARI-HOME' } }, 'PL-HARUKA-HOME': { name: "Haruka's home", pin: ['tokyo', 12, 55], show: { home: 'PL-HARUKA-HOME' } }, 'PL-NISHI': { name: 'Nishi-Kasai', pin: ['tokyo', 88, 60], show: { seen: ['anand', 'meena'] } }
  },
  knownFromStart: ['raghav'], /* r2.10 (owner: "I know him before coming to Japan as per story"): never shown as a stranger */
  links: [['tokyo', 'hongo', 52, 15], ['tokyo', 'asagaya', 15, 27], ['hongo', 'tokyo', 82, 95] /* r2.9.1: moved off the Station label */, ['asagaya', 'tokyo', 45, 30]], // [on map, opens map, x%, y%]: r2.1.5 placed on the owner's pictures
  mapShape: { hongo: '768/1152', asagaya: '1024/754', tokyo: '768/1152' },
  favourEvery: 14, favourCap: 2, // r2.1.5: one map favour per person per 14 days; it can lift rapport to 'friendly' (2) at most
  energy: { max: 5, start: 5, afterLate: 3, tired: 1, nightAt: 1380 },
  /* r2.8.0 (owner: "do these actions even help?"): every number has a job. Tune here, not in code.
     study: one coursework point a day; per points = Standing +1; no study for slipDays in term = Standing −1.
     r2.8.1 (owner, QA D-2/D-3/D-4): at most pay.perWeek shifts in any 7 days; the Standing rise from coursework comes at most once every study.upEvery days (shared with the Study focus, canon Q5).
     pay: one shift a day at Tamayura. learnFrom: below this energy Yash is worn out. endDayFrom: "End the day" is offered from this minute. */
  study: { per: 3, slipDays: 7, upEvery: 7 }, pay: { cash: 4000, meals: 1500, perWeek: 3, warms: ['sumire', 'koji'] }, learnFrom: 2, endDayFrom: 1080,
  acts: [
    { id: 'study', label: 'Study', icon: 'book', at: ['PL-LIB', 'PL-RES-304', 'PL-COOP'], hours: { 'PL-LIB': [540, 1260], 'PL-COOP': [600, 1200] }, mins: 120, energy: -1, effect: 'study', hard: true, lines: ['Two hours with the reading list. The margins fill up faster than the pages.', 'You rewrite the same paragraph four times; the fifth one is actually good.', 'A footnote sends you down a hole and you come back with something useful.'] },
    { id: 'meals', label: 'Work a shift (for meals)', icon: 'food', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], need: 'work', mins: 240, energy: -2, effect: 'meals', hard: true, lines: ['Four hours of plates, glasses and Koji’s nicknames. You eat at the end, standing up.', 'The rush comes in a wave and goes out again. Someone hands you a bowl at the end without a word.'] },
    { id: 'cash', label: 'Work a shift (for cash)', icon: 'yen', at: ['PL-TAM-CAFE', 'PL-TAM-BAR'], need: 'work', mins: 240, energy: -2, effect: 'cash', hard: true, lines: ['Four hours on your feet. The envelope at the end is thin and very welcome.', 'You learn which regular wants his glass cold and which wants it never mentioned.'] },
    { id: 'cook', label: 'Cook something', icon: 'food', at: ['PL-RES-KITCH'], mins: 60, yen: 300, meal: true, lines: ['Dal on the one free burner. The whole floor knows by the end.', 'A masala omelette, a little too much chilli, exactly right.', 'Rotis again. One is round. You take a photo of it for Mummy.'] },
    { id: 'run', label: 'Go for a run', icon: 'run', at: ['PL-HILL', 'PL-GATE', 'PL-TRACK'], mins: 45, energy: -1, hard: true, lines: ['The last stretch takes everything you have and gives back a clear head.', 'You find a pace and keep it, past the vending machines and one very judgemental cat.'] },
    { id: 'browse', label: 'Browse the shelves', icon: 'book', at: ['PL-JIMBOCHO'], hours: { 'PL-JIMBOCHO': [600, 1140] }, mins: 60, energy: 0, lines: ['A second-hand economics book with someone’s furious pencil notes. You buy it for the notes.', 'You read a whole chapter standing up. The owner pretends not to mind.'] },
    { id: 'tools', label: 'Look at kitchen tools', icon: 'shop', at: ['PL-KAPPABASHI'], hours: { 'PL-KAPPABASHI': [600, 1080] }, mins: 60, energy: 0, lines: ['A wall of knives, each with a price that makes you put your hands in your pockets.', 'You find the exact tongs a certain bartender would approve of, and remember the price.'] },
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
    { id: 'read', label: 'Read a novel', icon: 'book', at: ['PL-RES-304', 'PL-LIB', 'PL-PARK', 'PL-KORAKUEN'], hours: { 'PL-LIB': [540, 1260], 'PL-PARK': [480, 1080], 'PL-KORAKUEN': [540, 1020] }, mins: 60, energy: 1, once: true, lines: ['A Japanese novel with a dictionary open beside it. Three pages an hour, and every one of them earned.', 'You read until the sentences start arriving in Japanese before English.', 'A short story about a man who misses his last train. You know the feeling.'] },
    { id: 'call', label: 'Call home', icon: 'phone', at: ['PL-RES-304'], hours: { 'PL-RES-304': [1080, 1380] }, mins: 30, energy: 1, once: true, lines: ['Mummy asks three questions and answers two of them herself. Papa just wants to see the room again.', 'Dadi is on speaker and makes you show her the view. It is a fire escape. She approves.', 'Diya steals the phone to tell you a story about school that takes twenty minutes and is worth it.'] },
    { id: 'wish', label: 'Make a wish', icon: 'wish', at: ['PL-SHRINE'], mins: 10, energy: 1, yen: 5, once: true, lines: ['A five-yen coin, two bows, two claps. You keep the wish to yourself, which is the point.', 'The rope bell is louder than you expect. A crow on the roof complains, and something in your chest unknots.'] },
    { id: 'laundry', label: 'Do your laundry', icon: 'hour', at: ['PL-RES-LAUNDRY'], mins: 45, energy: 0, yen: 200, once: true, lines: ['The machines run all night whether you need them or not. Yours finishes with a shudder and a beep in a key nobody chose.', 'Someone has left one sock on top of the dryer for a week. It has become a kind of landmark.'] }, /* r3.0.0: more to do (zero calls) */
    { id: 'sing', label: 'Sing a few songs', icon: 'sound', at: ['PL-KARAOKE'], mins: 60, energy: 1, yen: 1000, once: true, lines: ['An hour alone in a booth with a tambourine. You find your key on the fourth song and lose it on the fifth.', 'The scoring machine gives you a 71 and a cartoon bear looks disappointed. You sing the next one louder.'] },
    { id: 'darbar', label: 'Eat at Delhi Darbar', icon: 'food', at: ['PL-NISHI'], hours: { 'PL-NISHI': [690, 1290] }, mins: 50, yen: 1200, meal: true, lines: ['Dal makhani that tastes like a Sunday at home. Anand-uncle refuses to let the bread basket go empty.', 'A thali, a lassi, a television showing a cricket match from six time zones away.'] },
    { id: 'soymilk', label: 'Drink warm soy milk at the counter', icon: 'coffee', at: ['PL-TORA'], mins: 15, yen: 150, energy: 1, once: true, lines: ['Warm, thick, faintly sweet. Tora-san watches you drink it like it is a test, and nods.', 'Steam off the vats, baseball on the radio, a cup of soy milk that tastes of morning.'] },
    { id: 'sensoji', label: 'Visit Senso-ji', icon: 'wish', at: ['PL-ASAKUSA'], hours: { 'PL-ASAKUSA': [360, 1260] }, mins: 50, energy: 1, yen: 100, once: true, lines: ['Incense smoke wafted over your head for luck. You draw a fortune: middling. You tie it to the rack anyway.', 'The big lantern, the crowds, a quiet side hall where an old man is sweeping slowly and well.'] },
    { id: 'river', label: 'Walk along the Sumida', icon: 'wave', at: ['PL-ASAKUSA'], mins: 40, energy: 1, once: true, lines: ['The river is wide and brown and unhurried. A water bus goes by full of people taking photos of you taking photos.', 'The Skytree across the water, a bench, a breeze that smells faintly of the sea.'] },
    { id: 'stretch', label: 'Stretch in the park', icon: 'run', at: ['PL-PARK'], hours: { 'PL-PARK': [360, 1140] }, mins: 25, energy: 1, once: true, lines: ['A radio-exercise group lets you join at the back. The old man in front is more flexible than you.', 'Ten minutes of stretching, five of watching crows argue over a bread roll.'] },
    { id: 'wait', label: 'Wait a while', icon: 'hour', at: 'any', mins: 30, energy: 0, lines: ['You let half an hour go by and watch the street do its thing.'] },
    { id: 'sleep', label: 'Go to sleep', icon: 'bed', at: ['PL-RES-304'], after: 1260, effect: 'sleep', lines: ['You are asleep before you finish deciding to be.'] }
  ]
};
/* r3.0.0 Happenings: the city's seasonal events, as data (zero calls). In range they show in the place's live notes and the calendar, add a thing to do, and the writer is told when a scene is there. */
G.happenings = [
  { id: 'azalea', from: 8, to: 30, place: 'PL-YANAKA', label: 'the azaleas are out at Nezu Shrine', act: { label: 'See the azaleas at Nezu', icon: 'wish', mins: 40, yen: 500, energy: 1, hours: [570, 1050], lines: ['A whole hillside of azaleas in every pink there is. You stop taking photos after the third because none of them are it.', 'Crowds on the paths, an old couple sharing one umbrella for shade, the shrine gates glowing red behind the flowers.'] } },
  { id: 'sanja', from: 45, to: 47, place: 'PL-ASAKUSA', label: 'the Sanja Matsuri: portable shrines through the streets', act: { label: 'Watch the mikoshi go by', icon: 'people', mins: 60, energy: 1, hours: [600, 1200], lines: ['A portable shrine heaves past on forty shoulders, everyone chanting. The street sways with it.', 'Happi coats, sweat, drums, a festival stall selling something on a stick that you eat without asking what it is.'] } },
  { id: 'ajisai', from: 67, to: 75, place: 'PL-SHRINE', label: 'hydrangeas in bloom along the shrine paths', act: { label: 'Walk among the hydrangeas', icon: 'rain', mins: 30, energy: 1, hours: [540, 1080], lines: ['Blue and violet heads of hydrangea, heavy with last night\'s rain. A snail is making its way across a leaf like it has an appointment.', 'Rain season colours: blue, mauve, a white one nobody photographs. You photograph it.'] } },
  /* r3.0.1: after the fire, and July (free roam) */
  { id: 'aftermath', from: 85, to: 99, place: 'PL-PEARL', needs: 'done.B-16', label: 'police tape and soot where the tofu shop stood; the neighbours sweeping' },
  { id: 'tanabata', from: 96, to: 98, place: 'PL-SHRINE', label: 'Tanabata: bamboo hung with paper wishes', act: { label: 'Write a wish and tie it on', icon: 'wish', mins: 20, yen: 100, energy: 1, hours: [540, 1260], lines: ['You write something in English and then, embarrassed, something in Hindi. You tie them both on the same branch.', 'Strips of coloured paper turning in a hot wind, a child\'s wish for a dog next to an office worker\'s wish for a raise.'] } },
  { id: 'hozuki', from: 100, to: 101, place: 'PL-ASAKUSA', label: 'the hozuki market at Senso-ji: lantern plants and wind chimes', act: { label: 'Walk the lantern-plant market', icon: 'wish', mins: 45, energy: 1, hours: [480, 1260], lines: ['Rows of orange lantern plants in pots and glass wind chimes ringing in the heat. One visit today counts as forty-six thousand days of prayer, the sign says.', 'You buy nothing and carry the sound of the wind chimes home anyway.'] } },
  { id: 'fireworks', from: 116, to: 116, place: 'PL-ASAKUSA', label: 'the Sumida River fireworks tonight', act: { label: 'Watch the fireworks from the river bank', icon: 'people', mins: 90, energy: 1, hours: [1110, 1230], lines: ['A million people, the river, the sky going gold and green over the Skytree. Everyone says "tamaya" and you say it too, late.', 'Yukata everywhere, the smell of gunpowder and grilled corn, the last big shell hanging in the air for a second too long.'] } }
];
/* r3.0.0: dated messages as data (a day, a sender, the words); each arrives once, in the morning or at its minute */
G.pings = [
  { day: 76, from: 'vermas', at: 1290, text: 'Mummy: Papa had a small fever, he is fine now. Don\'t call him, he will only say he is fine. Call me instead.' }
];
G.meetAs = { tanabe: 'the Student Office clerk', genda: 'the Residence manager', ihara: 'the housekeeper', raghav: 'an Indian PhD student', hiro: 'a nervous engineering student', minh: 'a quiet resident', rika: 'a sharp-eyed assistant', ono: 'a man in a dark suit', hamada: 'a coach with a stopwatch', natsu: 'a loud sprinter', miyu: 'a student with flyers', priya: 'a PhD student with folders', koji: 'the barista', sumire: 'an old woman at the mahjong table', tora: 'the tofu maker', ume: 'the alterations lady', anand: 'a booming host', meena: 'a woman at the till', amit: 'a young man in a polo shirt', hayase: 'a detective with a notebook', fujita: 'a heavy-set police sergeant' };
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
/* r3.0.1 dated days (Presence): lines for given days that come before anyone's ordinary day, so the world does not snap back after the fire.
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


/* ---------- r3.4.0 the engine's hub (no model call): the free-time screen is assembled from facts. Routines are everyday options by slot;
   thoughts are Yash's one-line asides by slot, rotated by day. Owner may edit freely. ---------- */
G.hubRoutines = [
  { slots: 'EN', text: '[Hands] Cook something in the shared kitchen', go: 'PL-RES-KITCH', near: 'RES' },
  { slots: 'MAE', text: '[Heart] Call home: Mummy and the family', go: 'here' },
  { slots: 'AE', text: '[Slice] Walk toward Yanaka and see what\'s on', go: 'PL-YANAKA' },
  { slots: 'MA', text: '[Slice] Get some studying done at the library', go: 'PL-LIB' },
  { slots: 'EN', text: '[Slice] A long soak at the bathhouse', go: 'PL-SENTO' },
  { slots: 'AE', text: '[Slice] Laundry in the basement', go: 'PL-RES-LAUNDRY', near: 'RES' },
  { slots: 'N', text: '[Slice] A late konbini run', go: 'PL-KONBINI' },
  { slots: 'MA', text: '[Slice] A run on the hill path', go: 'PL-HILL' },
];
G.hubThoughts = {
  M: ['~ A whole morning. Don\'t waste it.', '~ Coffee first. Then decisions.', '~ Tokyo is already awake. I should be too.', '~ Somebody out there is having a better morning. Go find out who.'],
  A: ['~ Half the day gone. The good half is left.', '~ The light\'s going gold already.', '~ I could sit here all afternoon. I shouldn\'t.', '~ Something has to happen today. Might as well be me.'],
  E: ['~ Evening already. Where did the day go?', '~ The city switches its lights on one window at a time.', '~ Dinner, then whatever the night has.', '~ Nobody in this city is staying in tonight.'],
  N: ['~ Late. Too late to start something. Probably.', '~ The building creaks like it\'s thinking.', '~ One more thing, then sleep. Maybe.', '~ Quiet out there. Not the sleeping kind.'],
};
