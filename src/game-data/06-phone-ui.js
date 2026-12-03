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
  ['asking whether he has eaten', /\bhave you eaten\b|\bdid you eat\b|\beat something\b|\blunch photo\b|\bwith (a )?vegetable\b/i],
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
  get who() { return Object.fromEntries(['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'].map((id) => [id, G.chars[id].facts + ' ' + G.chars[id].core + (G.chars[id].talk ? ' HOW SHE TALKS: ' + G.chars[id].talk : '')])); }, /* r3.2.2: how she talks, from the same master card */
  yashWho: '21, from Jaipur, a Todai economics student on a scholarship. Not a seducer: women choose him because he listens, notices, cooks and is bad at hiding feeling. How he talks (three rails): 1) fast and plain; nervous, he over-explains, then stops himself mid-sentence; 2) earnest imperfect Japanese; a Hinglish word only under real stress, rarely; 3) he shows care by doing, never by speeches.', /* r2.3.11b: Yash in the lab, without his story threads */
  famAlias: { kissing: 'kiss', kisses: 'kiss', makeout: 'kiss', undress: 'A', undressing: 'A', strip: 'A', touch: 'A', touching: 'A', grope: 'A', groping: 'A', foreplay: 'A', grind: 'A', grinding: 'A', breasts: 'A', oral: 'B', blowjob: 'B', cunnilingus: 'B', lick: 'B', licking: 'B', fingering: 'C', fingers: 'C', handjob: 'C', hands: 'C', toy: 'Ctoy', toys: 'Ctoy', vibrator: 'Ctoy', sex: 'D', vaginal: 'D', penetration: 'D', intercourse: 'D', anal: 'E', rough: 'F', spanking: 'F', cum: 'G1', mess: 'G1', worship: 'H', scarf: 'I1', blindfold: 'I1', ties: 'I1', bondage: 'I2', denial: 'I2', roleplay: 'frame', group: 'J' }, /* r2.3.11b: the writer's plain word for a family; it then goes through every check like the code */ /* together in the lab, Mio knows who "Red Pen" is */
  voice: { /* canon 12–17 §6 condensed: lexicon, filth signature, aftermath (only in intimate lab turns) */
    airi: 'words in her range (a few, never all; vary every scene): pussy, tits, oppai, manko (a whisper that shocks her), iku, motto, kimochii, daisuki, dripping, "fill me", "cum inside me" whispered; "Yash-kun" when she wants his attention. Shy first, then asks for more in her own words.',
    mio: 'words in her range (a few, never all; vary every scene): chinko, manko, kuso, baka, iku; tits, rack, dick, load, wet, dripping, greedy cunt; a kitchen verdict on him now and then, not every scene. Orders first, melts when he turns it; praise is what breaks her.',
    saki: 'words in her range (a few, never all; vary every scene): kuso, yabai, mō dame, motto tsuyoku; dick, tits, ass, pussy, wet; "faster", "pin me", "again", "mine". Starts it and wants to be overpowered; can laugh mid-filth; breaks when pinned and called mine.',
    akari: 'words in her range (a few, never all; vary every scene): exact nouns first (clit, labia, nipples, cock; "cunt" said like a clinical noun), short crude ones as her sentences come apart (wet, fuck, come, fill me); onegai shimasu, sensei, dame desu; she swears rarely, so it lands. She directs; breaks at "please, professor".',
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
G.txt.groupPlay = `BETWEEN THEM IN THE ACT (r3.2.1): they want him and each other, and it shows as play: they compete for him (who makes him finish, who he takes next, who he can't resist, who lasts longest), steal the lead, bicker and tease, team up on him or on one of them, show off for each other, direct each other, bet and pay forfeits, kiss and touch each other, and pull him by the hair or the shirt to where they want him. Jealousy flashes, is said aloud and turns into wanting more, never into real cruelty. Each pair plays it their own way (BETWEEN THE WOMEN: rivals fight for him, old friends share, an idol is worshipped). In a menu, one option comes from one of them wanting him for herself.`;
G.txt.voiceStory = `A discovery is a face going blank, not a briefing; withholding is silent. No ledger words (audit, receipt as account, inventory, record, information).`;
G.txt.lawStory = `A stat move needs a cause shown this turn. Interruptions come only from the constraints cued below; no new secrets; NPCs know only what they know.`;
G.txt.lab = `SCENE LAB (a standalone scene outside the story): no plot, clues, quests, events, plans, money or calendar; nobody else arrives unless the player asks. The setup is history they lived: build on it, never contradict it. Write them as the people their cards describe, never as a list of traits. A sandbox: everything is open between them, nothing is off the table, and nobody refuses or stalls; they want it and show it plainly. Anything else they all want is open too, within the safety core, even an act the palette does not name (tag it with its closest family). The first touch comes in the first turn and each turn goes further unless the player slows it; talk is short. Every spoken line in quotes; every act on the page gets its @ACT line, after "===". Only the player ends it (Finish; never @END scene here): after a peak, a short landing, then the next round.`;
G.labNext = ['D', 'F', 'E', 'Ctoy', 'H', 'I1', 'G2', 'I2', 'frame']; /* r2.13.1 (owner trail day 204: a deep lab scene never reached sex): the THIS TURN line names up to three open families not yet played tonight, in this order, so one menu option can lead there */
G.warnings = { place: 'PL-ISO', perm: { approved: 'Your permission for outside work came back from MEXT: approved. The stamp is very round. Congratulations.', conditional: 'Your permission for outside work came back from MEXT: approved with conditions (hours limited, monthly report). That would need a stamp each month.', denied: 'I am sorry. MEXT did not approve the outside work. Cash work stays a risk. If anything changes, we can apply again.' }, from: 'tanabe', standing: 'Mr. Verma, the scholarship office asked me to check in. Your attendance and coursework flags need attention this month. Please come by the office. — Tanabe', exposure: 'Mr. Verma, a routine reminder: scholarship students may only work with a permit. If anything is unclear, please ask me before it becomes a problem. — Tanabe' };
return G;
})();
