/* ---------- Arc A events (31 §3). brief = safe hook; never spine text ---------- */
const EV = (o) => Object.assign({ slot: null, force: false, hidden: false, who: [], needs: 'true', never: '', sets: [], quest: null, enters: null }, o); /* brief: the scene's situation, sent every turn. beats: its ordered moments, one per turn (a string, or { t, enter, exit, at, mins, decide }); the last one ends the scene. decisions: [id, label, needs, fact]: offered after the decide beat; the fact is what later scenes know */
G.events = [
  EV({ id: 'A-00', from: 1, to: 1, slot: 'M', force: true, place: 'PL-TRAIN', who: [], title: 'Hold Baggage',
    brief: 'Prologue on the Skyliner from the airport: the dabba on Yash\'s lap, Raghav\'s "survival folder" open on his phone, Mummy\'s messages stacking, Tokyo flowing by.',
    beats: [
      'The Skyliner pulls out of the airport: the dabba warm on his lap, the folder open on his phone, the first of Mummy\'s messages arriving.',
      'Tokyo flows past the window, bigger at every stop; Mummy\'s messages stack up; the folder\'s advice stops matching what he sees.',
      'The train slows: the city is bigger than the map. He gathers the dabba and stands.'],
    never: 'a stat dump' }),
  EV({ id: 'A-01', from: 1, to: 1, slot: 'A', force: true, place: 'PL-RES-LOBBY', who: ['genda', 'ihara', 'kanzaki'], title: 'Rules Are Rules', /* the brief's own entrance and exit are data, so the roster agrees with it */
    brief: 'The Residence Hongo-Tachibana lobby, Yash\'s first afternoon: Genda with clipboard and flashlight, the rules sheet, keys, the lease; Mrs. Ihara at the edge. The man in the tidy suit is a plant only, never explained. The scene stays in the lobby.',
    beats: [
      'The sign over the door reads HONGO-TACHIBANA. A courteous man in a tidy suit with unusually clean hands is finishing a quiet word with Genda; Genda stiffens; the man nods to Yash as if he knew him, and leaves.',
      { t: 'Genda processes Yash by the rules: the rules sheet, the keys, the lease to sign, the 21:00 round. Mrs. Ihara watches and says little.', exit: ['kanzaki'] },
      { t: 'Raghav (Yash\'s neighbour in 305, an old friend from home) knocks: a dry welcome, then "Delhi Darbar tonight, seven. I\'m paying, don\'t argue."', enter: ['raghav'] }],
    sets: ['C01', 'K-GLIMPSE'], never: 'explaining the man; naming him' }),
  EV({ id: 'A-02R', from: 1, to: 1, slot: 'E', at: 1140, host: 'raghav', place: 'PL-NISHI', who: ['raghav', 'anand', 'meena'], title: 'Welcome Dinner', /* an invitation (host) is sticky: map, agenda, his chat; 19:00 so A-01 and his texts agree on one time */
    hook: 'Raghav\'s welcome dinner at Delhi Darbar (he insists on paying)',
    brief: 'Delhi Darbar in Nishi-Kasai, the first evening: Raghav brings Yash to the Kapoors. Raghav pays and will not discuss it.',
    beats: [
      'Anand-uncle\'s enormous welcome; food arrives before anyone has ordered; Meena-aunty at the till, watching.',
      'Over the food Raghav asks, "Did you read the back?" of the lease: only honest answers about what Yash actually did.',
      'Raghav pays and will not discuss it. The evening closes on a small promise: Yash will cook for Raghav one Sunday soon.'], never: 'Raghav explaining anything about the building',
    plan: { day: 19, slot: 'E', who: 'raghav', where: 'PL-RES-KITCH', what: 'you cook for Raghav' } }),
  EV({ id: 'A-03', from: 2, to: 2, slot: 'M', at: 540, force: true, place: 'PL-ISO', who: ['tanabe', 'hiro'], title: 'Orientation',
    brief: 'The International Student Office on Yash\'s first morning of term: forms, stamps, advice nobody asked for.',
    beats: [
      'A queue, forms in triplicate, Tanabe behind the counter: "That would need a stamp."',
      'Hiro, with a laminated map and a stammer, attaches himself to Yash and tries hard to be useful.',
      'The handbook\'s section on outside activities (permission needed) is in a font that wants to be skimmed. The session ends; Hiro offers his map.'], never: 'a lecture' }),
  EV({ id: 'A-04', from: 2, to: 2, slot: 'A', force: true, place: 'PL-GATE', who: ['airi'], enters: 'airi', title: 'The Welcome Desk',
    brief: 'A showery spring day at the main gate, the pavement wet; the Letters volunteers\' welcome tent. She does not mention Tamayura; she avoids the direction of Asagaya if Suginami comes up.',
    beats: [
      'Yash is lost; his dabba falls open on the wet pavement and cardamom and cumin stop three people. A young woman with an open-book pendant and a clipboard of maps laughs, then kneels to help.',
      { t: 'She is on her break; her friend Miyu calls her back from the tent. She offers to show him the way to Economics 1 herself.', enter: ['miyu'], decide: true },
      'His answer plays out at the tent: she hands Miyu the clipboard and they set off together, or she draws him the way on a map and goes back to work. Either way, she looks back once.'],
    decisions: [['walk', 'Let her walk you to Economics 1', null, 'Yash let Airi walk him to Economics 1 on his first day'], ['alone', 'Thank her and find it yourself', null, 'Yash thanked Airi and found Economics 1 alone on his first day']],
    never: 'the pod, palm, umbrella or blush-to-pink images' }),
  EV({ id: 'A-06', alsoQuest: [['Q-MIO-1', 1]], from: 3, to: 12, place: 'PL-TAM-CAFE', who: ['mio', 'sumire', 'koji'], enters: 'mio', title: 'Tamayura, First Visit', needs: 'dow!=2', mapHook: 'A café in Asagaya: Tamayura', /* reachable from the map */
    hook: 'Koji\'s flyer / Raghav\'s tip: the only decent coffee in Suginami, run by a woman who insults you',
    brief: 'Tamayura in Asagaya: the BANNED chalkboard, Mochi the cat on the best stool, honey-coloured light. Live question: who holds ground?',
    beats: [
      'Yash comes in off the arcade. Mio\'s first look at him is an invoice; the chalkboard says what is banned.',
      'Ordering is a negotiation: Mio tests him, Koji enjoys it from his stool, Sumire watches from the back.',
      'On the shelf behind the bar, a mug hand-lettered AI, dusted weekly, never used. Mio notices him noticing.',
      'The visit ends on Mio\'s terms: the last word is hers.'],
    never: 'Mio explaining the rift', quest: ['Q-AIRI-1', 1] }),
  EV({ id: 'A-07', quest: ['Q-AKARI-1', 1], from: 6, to: 6, slot: 'M', at: 630, force: true, place: 'PL-ECON1', who: ['akari', 'rika'], enters: 'akari', title: 'First Seminar',
    brief: 'Japanese Economic History in Economics 1; the syllabus marked in red. Rika notes who looks at whom.',
    beats: [
      'Introductions around the table: Yash must say who he is, to strangers and a professor who listens closely.',
      'Fujisawa-sensei (Akari) asks him a precise question about postwar industrial groups that has no safe answer.',
      'His answer lands however it lands; she moves on without comment and the seminar closes.'],
    never: 'the "scholarship itself" line or the Pink City joke' }),
  EV({ id: 'A-08', from: 9, to: 23, slot: 'A', place: 'PL-ECON1', who: ['akari', 'rika'], title: 'Office Hours', needs: 'dow==4 && met.akari',
    hook: 'Fujisawa-sensei\'s office hours, the red door', brief: 'Fujisawa-sensei\'s office hours behind the red door; the pen uncapped.',
    beats: [
      'Rika in the corridor; the red door ajar. Akari looks up from her uncapped pen.',
      'A precise question about his paper; she listens to how he answers, not only to what he says.',
      'In passing she mentions that she doesn\'t take meetings after five on Thursdays. The hour is up.'], repeat: true }),
  EV({ id: 'A-09', quest: ['Q-AKARI-1', 2], from: 9, to: 30, slot: 'N', place: 'PL-TAM-BAR', who: ['akari', 'mio'], title: 'Red Pen at the Bar', needs: 'dow==4 && flag.tamVisited && met.akari && !flag.AKARI-SECRET',
    hook: 'Tamayura on a Thursday night',
    brief: 'Tamayura on a Thursday night. Mio does not know Akari is a professor, and does not learn it here.',
    beats: [
      'At the end of the bar, a woman in a grey coat with a red pen she isn\'t using: Fujisawa-sensei. Mio calls her "Red Pen" and serves her sake without a word.',
      { t: 'Akari sees Yash. Neither reacts for exactly one second. What does he do with a secret he didn\'t ask for?', decide: true },
      'His choice plays out between the two of them, quietly, while Mio pours and knows nothing.'],
    decisions: [['keep', 'Say nothing; treat her as a stranger here', null, 'At Tamayura Yash treated Akari as a stranger and kept her secret'], ['nod', 'Let her see, privately, that you know her', null, 'At Tamayura Yash let Akari see, privately, that he knew who she was']],
    sets: ['AKARI-SECRET'] }),
  EV({ id: 'A-09b', from: 10, to: 10, slot: 'E', force: true, place: 'PL-FOUND', who: ['okabe', 'genda', 'minh'], title: 'Foundation Tea',
    brief: 'The Foundation\'s welcome tea. Okabe is avuncular, never sinister on the page.',
    beats: [
      'Prof. Okabe greets each resident: "Please call me sensei-ji." Tea, cakes, a pile of forms.',
      'The forms include the Resident Conduct Acknowledgement (clause 14). Okabe\'s signature is on everything.',
      'Minh at a residents\' table, polite as armour. Okabe to Yash: "If anything troubles you, come to me directly; it\'s a family."'],
    sets: ['C07', 'K-OKABE'], never: 'making Okabe sinister' }),
  EV({ id: 'A-10', from: 11, to: 19, place: 'PL-YANAKA', who: ['airi'], title: "Airi's Sunday", needs: 'met.airi && (dow==6||dow==0)',
    hook: 'Airi texts: a bookshop or a cat lane, her choice',
    brief: 'Saturday Jimbocho or Sunday Yanaka lanes after her ryokan morning. She is brave in bursts, hand to her mouth when she has said too much; she talks about what she writes, not about Tamayura. A kiss happens only if the gate allows it; if it doesn\'t, quiet is a good scene.',
    beats: [
      'They meet after her ryokan morning and walk the lanes; she shows him a shop she loves and over-explains it.',
      'She talks about what she writes, brave in bursts, hand to her mouth when she has said too much.',
      'A quiet stretch of lane: the first charged moment. Will she step closer, will he?',
      'The afternoon lands where it lands; at a corner she says one small true thing before she goes.'], never: 'a script; let her not be ready' }),
  EV({ id: 'A-11', from: 13, to: 17, place: 'PL-RES-LOBBY', who: ['genda', 'minh', 'raghav'], title: 'Clause Nine',
    hook: 'a notice slid under every door at the Residence',
    brief: 'The residence lobby: a notice under every door says complaints go through the office.',
    beats: [
      'The notice is under every door; Genda pins a copy to the board.',
      'Minh asks Yash for help with an envelope he can\'t read.',
      'It says what it says: his heater has been broken six weeks, he complained, and today he got a conduct warning. Raghav reads it over Yash\'s shoulder and says nothing.'] }),
  EV({ id: 'A-12', from: 14, to: 30, place: 'PL-RES-305', who: ['raghav'], title: 'The Spreadsheet', needs: 'day==14 || rap.raghav>=1',
    hook: 'Raghav, a laptop he angles away',
    brief: 'Raghav\'s room, 305. He tests Yash before he shows him anything.',
    beats: [
      'Raghav asks questions that sound casual and aren\'t: what Yash signed, what he read, who he has told.',
      'He opens a spreadsheet: fourteen names, dates, a column called "stated reason".',
      'One row has no name. "I can\'t delete that one." He closes the laptop.'],
    sets: ['C06', 'C07'], never: 'naming the nameless row' }),
  EV({ id: 'A-13', from: 13, to: 24, place: 'PL-TAM-BAR', who: ['mio', 'koji'], title: 'The Stamp', needs: 'flag.tamVisited && dow!=2',
    hook: 'Tamayura; Koji hands you the day\'s post to put on the bar',
    brief: 'Tamayura by day. Mio is private about her letter.',
    beats: [
      'A registered envelope arrives for Mio; she signs for it and turns it face down on the bar.',
      { t: 'Yash\'s rent receipt slips out of his wallet and lands beside it. The two stamps sit side by side, the same. He has seen it.', decide: true },
      'His choice plays out; either way, Mio puts the envelope away.'],
    decisions: [['say', 'Tell Mio the stamps match', null, 'Yash told Mio that her registered envelope and his rent receipt carry the same stamp'], ['keep', 'Say nothing for now', null, 'Yash saw that Mio\'s envelope and his rent receipt carry the same stamp, and kept it to himself']],
    sets: ['C03', 'C04'], never: 'a briefing; one face going blank' }),
  EV({ id: 'A-14', from: 20, to: 26, place: 'PL-TAM-BACK', who: ['airi', 'mio', 'sumire'], title: 'The Wake', questOnPlay: true, alsoQuest: [['Q-MIO-2', 1]], needs: 'met.airi && met.mio && (rel.airi.T>=2 || rel.mio.T>=1)',
    hook: 'a bridge between Airi and Tamayura, if you dare build one',
    brief: 'Tamayura\'s back room: the rift is the centre of its silence. Paths: Airi brought to Tamayura (her yes; she may stop at the door) or Mio brought to Airi (she may refuse). Carried by objects (the lettered mug, an unsent message draft, whatever each kept), never a recap. Nobody explains. The page fixes the outcome (below); write toward it.',
    beats: [
      'Airi and Mio in the same room for the first time in years; Sumire makes tea nobody asked for.',
      'The objects do the talking: the lettered mug comes down off the shelf, or an unsent message draft is shown.',
      'One hard sentence each, no more.',
      'The outcome the page fixed lands, plainly, and the room holds it.'],
    never: 'the towel, counting months, the flinch, "Worse", the purin', quest: ['Q-AIRI-1', 4] }),
  EV({ id: 'A-15', from: 18, to: 18, slot: 'A', place: 'PL-TRACK', who: ['saki', 'natsu', 'hamada', 'fence'], enters: 'saki', title: 'The Lane', force: true,
    brief: 'The university track, an afternoon session. At the fence a woman in a grey coat watches Yash, not the race (never explained).',
    beats: [
      'Natsu recruits Yash as a pacer because a runner didn\'t turn up; he has a sprinter-bowler\'s build and no idea.',
      'Saki dares him to run a hundred with her at "seventy percent"; she is very polite about passing him.',
      'Catching his breath, he sees the woman in the grey coat at the fence, watching him, not the race.',
      'Saki floats a standing Sunday run, as a dare.'],
    sets: ['FENCE-SEEN'], quest: ['Q-SAKI-1', 1], never: 'lane four, decorative white lines, the scarf, the hand between the shoulder blades' }),
  EV({ id: 'A-16', from: 19, to: 19, slot: 'E', place: 'PL-RES-KITCH', who: ['raghav', 'hiro'], title: 'Cooking Disaster',
    hook: 'the dinner you promised Raghav', brief: 'The residence\'s shared kitchen. Pure fun.',
    beats: [
      'The promised dish on the one burner: Raghav supervising with proverbs, Hiro taking photos.',
      'The rotis go wrong; the smoke alarm goes off.',
      { t: 'Genda\'s flashlight in the doorway at 21:00; Mrs. Ihara saves dinner with rice and no comment.', enter: ['genda', 'ihara'] }], never: 'romance' }),
  EV({ id: 'A-17', from: 24, to: 24, slot: 'E', place: 'PL-TAM-BAR', who: ['ren', 'mio', 'sumire', 'koji'], title: 'The Offer', hidden: true,
    hook: 'Tamayura on a Friday evening',
    brief: 'Tamayura. Ren Kimura: smooth, first names, a glossy folder, a smile that has never been told no. Yash is present; Mio hates being rescued.',
    beats: [
      'Ren comes in like he holds the lease: first names, praise for the coffee, the glossy folder under his arm.',
      'The developer\'s offer for Tamayura, deadline 30 April. Mio\'s jaw has her whole opinion.',
      'Ren leaves the folder on the bar and goes, cheerful. The café is very quiet after him.'],
    offscreen: 'a guy in a good suit came in with an offer for Tamayura!! Mio threw the folder in the bin. then took it out again.', offFrom: 'koji', quest: ['Q-MIO-1', 2] }),
  EV({ id: 'A-18', from: 19, to: 30, place: 'PL-YANAKA', who: ['kaede'], enters: 'kaede', title: 'Yanaka, By Name', needs: 'met.airi && (dow==0 || day>=26)',
    hook: 'Yanaka on a Sunday: wagashi, or Airi\'s invitation to tea',
    brief: 'Yanaka. Either Airi invites him to tea (if she has chosen to), or he is buying wagashi and a woman in indigo with a lacquered hairpin asks, with perfect courtesy, whether he is the one who reads the backs of things. If Airi is here: formal, over-prepared.',
    beats: [
      'The meeting: Kaede in indigo with a lacquered hairpin. She has been told about him, and uses his name correctly the first time.',
      'She notices things and says so, courteously; she asks what he finds on the backs of things.',
      'She closes the meeting with an invitation that is really an instruction.'],
    never: 'intimacy; Kaede as a mother figure to Yash', quest: ['Q-KAEDE-1', 1] }),
  EV({ id: 'A-19', from: 22, to: 22, slot: 'A', force: true, place: 'PL-ADMIN', who: ['haruka', 'ono', 'okabe'], enters: 'haruka', title: "The Principal's Tea",
    brief: 'The Principal\'s welcome for scholarship students: crisp, British-inflected, unexpectedly funny. A glimpse only.',
    beats: [
      'A room of scholarship students; the Principal arrives with Mr. Ono at her elbow. Okabe at the edge, smiling at her; she isn\'t smiling at him.',
      'She asks each student one question; Yash\'s turn comes.',
      'She moves on; the tea ends on time to the minute.'],
    never: 'a power play', quest: ['Q-HARUKA-1', 1] }),
  EV({ id: 'A-20', from: 29, to: 29, slot: 'A', place: 'PL-PEARL', who: ['ume', 'tora', 'koji', 'mio'], title: 'Showa Day',
    hook: 'the arcade\'s holiday sale', brief: 'Showa Day in the arcade: shutters up, a rare crowd, Tamayura with a stall. Fun, busy, public.',
    beats: [
      'The arcade full for once: Tamayura\'s stall, Ume-san and Tora-san working their shutters like stages.',
      'Mio puts Yash to work at the stall without asking.',
      'A lull: the neighbours talk about the street the way people talk about family.',
      'The crowd thins at dusk; the shutters stay up a little longer than usual.'] }),
  EV({ id: 'A-21', from: 29, to: 29, slot: 'N', place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'ume', 'tora', 'koji'], title: 'The Closing Table', needs: 'met.mio',
    hook: 'the Closing Table, the night before Mio answers',
    brief: 'Tamayura\'s back room, the felt table, Sumire presiding. Yash can inform, not decide.',
    beats: [
      'Sumire calls the table to order with a tile. Mio will answer the offer tomorrow.',
      'The holdouts talk, Ume-san, Tora-san, Koji: what each of them stands to lose.',
      'The table decides nothing; Mio decides (refuse by default; sign or stall only if trust was damaged), and says it once.'], quest: ['Q-MIO-1', 3] }),
  EV({ id: 'A-22', from: 27, to: 28, place: 'PL-RES-LOBBY', who: ['minh', 'raghav', 'genda'], title: 'Minh',
    hook: 'something under Minh\'s door', brief: 'The residence lobby.',
    beats: [
      'Minh receives an eviction notice: the fifteenth.',
      'Raghav\'s face; Genda\'s flashlight; Minh\'s quiet.',
      'The lobby empties; the notice stays on the board.'] }),
  EV({ id: 'A-23', from: 30, to: 30, slot: 'A', place: 'PL-PEARL', who: ['ren', 'mio', 'sumire', 'ume'], title: 'Thirty April',
    hook: 'Ren is coming back at five', brief: 'The Pearl Centre arcade, 30 April, five o\'clock.',
    beats: [
      'Ren returns at five, on the dot, cheerful.',
      'Mio gives her answer (refuse, or not, as she decided at the Closing Table).',
      'The smile that has never been told no learns a new face. Sumire sets a tile down like a decision; Ume-san lifts her shutter and keeps it up.'],
    offscreen: 'ren came. I answered him. come eat.', offFrom: 'mio', offNeeds: 'met.mio' }),
  EV({ id: 'A-24', from: 30, to: 30, slot: 'N', force: true, place: 'PL-TAM-BACK', who: ['raghav', 'mio', 'sumire'], title: 'The Match', closesArc: true, decideFlag: 'a24',
    brief: 'The Closing Table covered in paper: Raghav\'s spreadsheet, Yash\'s lease and receipt, Mio\'s envelope, the Foundation notice. If Yash hasn\'t gathered the pieces, Raghav made the match and Yash learns it by message; the reversal still lands. This closes Arc A.',
    beats: [
      'The papers go down on the felt one by one, Raghav\'s spreadsheet open beside them.',
      { t: 'The match: two stamps, and a name over a door: Hongo-Tachibana. Raghav\'s face goes blank; Mio is silent; Sumire sets a tile down: "So it isn\'t a landlord." What does Yash do with it?', decide: true },
      'Yash\'s decision takes its first step, and its first consequence lands at the table. Arc A closes on it.'],
    decisions: [['police', 'Take it to the police', null, 'After the Match Yash took it to the police'], ['okabe', 'Speak to Prof. Okabe', null, 'After the Match Yash went to Prof. Okabe, politely'], ['quiet', 'Keep it quiet and keep looking', null, 'After the Match Yash kept it quiet and kept looking'], ['mio', 'Ask Mio what she wants', null, 'After the Match Yash asked Mio what she wanted'], ['principal', 'Bring it to Tanabe', null, 'After the Match Yash took it to the Principal\'s office through Tanabe']],
    sets: ['C03', 'C04', 'C06', 'C07', 'C08-ARC-B-OPEN'] }),
  /* ---------- Arc B, May (32 §B; r2). Days: May 1 = 31 … May 31 = 61 ---------- */
  EV({ id: 'B-01k', from: 31, to: 36, place: 'PL-KAMAKURA', title: 'Kamakura', who: [], needs: 'dow==0 || dow==6 || day>=34',
    hook: 'a Golden Week day trip to Kamakura (the whole slot)',
    brief: 'A Golden Week day trip to Kamakura in the crowds. Whoever came with him (Airi if invited and willing, or Hiro) is the point; the place is the texture. The live question belongs to the company he keeps.',
    beats: [
      { t: 'The Great Buddha in the holiday crowd; something small and specific is noticed.', mins: 60 },
      { t: 'Komachi-dori, food in hand, shoulder to shoulder with everyone else.', mins: 45 },
      { t: 'The sea, then a bamboo garden, suddenly quiet.', mins: 60 },
      'The train back, tired, the day in their legs.'], never: 'a travel guide; listing sights' }),
  EV({ id: 'B-02', from: 35, to: 35, place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'koji'], title: "Mio's Birthday", needs: 'met.mio && rel.mio.T>=1',
    hook: 'Mio\'s birthday (Tamayura closed; she has said no party)',
    ping: { day: 33, from: 'koji', text: 'Tuesday is Mio\'s birthday. She says NO PARTY. So: not a party. 7pm, back room. Bring nothing she can return. Do not tell her I told you. (She knows I told you.)', needs: 'met.mio && rel.mio.T>=1' },
    brief: 'Tuesday 5 May, Tamayura closed: Mio turns 23 and has refused a party; Koji and Sumire have conspired anyway. She hates gifts she can\'t verify (no flowers, nothing "cute", never a tip). Her fear (second-best, the fun one) sits close to the surface on a birthday.',
    beats: [
      'Koji and Sumire\'s not-a-party in the closed café; Mio furious about it and pretending not to be pleased.',
      'She orders everyone about; then the room thins and it is quieter, warm, funny.',
      { t: 'Late, just the two of them near the counter. What does Yash give that isn\'t a gift?', decide: true },
      'His answer lands; she softens if she softens at all, in her own way.'],
    decisions: [['cook', 'Cook her something from home', null, 'For Mio\'s 23rd birthday Yash cooked her something from home'], ['work', 'Do her closing chores so she can sit', null, 'On Mio\'s 23rd birthday Yash did her closing chores so she could sit down'], ['stay', 'Just stay and keep her company', null, 'On Mio\'s 23rd birthday Yash stayed and kept her company']], never: 'a speech; a surprise party that works perfectly', quest: ['Q-MIO-4', 1],
    offscreen: 'there was no party. there was cake. you missed nothing.', offFrom: 'mio', offNeeds: 'met.mio && rel.mio.T>=1' }),
  EV({ id: 'B-03', from: 39, to: 40, slot: 'N', place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'ume', 'tora', 'koji'], title: 'The Association', mapHook: true, needs: 'met.mio',
    hook: 'the holdouts meet at the Closing Table', quest: ['Q-MIO-1', 4],
    brief: 'After closing, the holdouts organise (Anand Kapoor too only if Yash has brought the Kapoors in). What Yash brings is only what he has actually seen (clues he holds). The table decides by tiles and silence.',
    beats: [
      'A leaflet nobody can agree on; tea going cold.',
      'A list of who will sign what; Ume-san and Tora-san disagree about whose name goes first.',
      'They turn to Yash, the outsider who reads the backs of things: what does he bring?',
      'The table decides what it decides by tiles and silence; the leaflet is still unfinished.'], never: 'a war council; anyone naming who is behind the offer' }),
  EV({ id: 'B-03s', from: 42, to: 42, slot: 'E', at: 1140, place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'ume', 'tora'],
    title: 'Invited supper at the Closing Table', mapHook: true, associationInvite: true,
    hook: 'Mio’s invitation for 7 p.m. on Tuesday. Public service is closed.',
    brief: 'Write the discussion before the decision. Leave the outcome to the next engine-owned beat. No publication, signatures, custody transfers, appointments or decisions about the result in this draft. Keep the roster and the room unchanged. Stay in ordinary, non-romantic conversation.',
    beats: [
      'A concrete disagreement at supper about whose name can be used and what the neighbours can actually do; Mio owns the wording.'],
    never: 'a settled result, a new appointment, a public opening, or Yash speaking for the neighbours' }),
  EV({ id: 'B-04', from: 41, to: 54, place: 'PL-TRACK', who: ['saki', 'natsu', 'hamada'], title: 'The Knee', mapHook: 'Visit the track', needs: 'met.saki',
    hook: 'the track, where Saki trains', quest: ['Q-SAKI-2', 1],
    brief: 'A training session at the track. The right thing is not to ask and not to fuss (no pity, no "be careful", no carrying her bag). A dare between them can become something only as far as the gate packet allows; otherwise it stays a dare.',
    beats: [
      'Drills: Saki runs them hard and makes Yash do half of them.',
      'A wince caught, half a second, then a joke that deflects it. Yash notices; she does not say. Coach Hamada notices Yash noticing.',
      'A bet or a dare between them, for after practice.',
      'The session ends; she makes the dare a plan, or lets it stay a dare.'], never: 'the knee as erotic or as weakness; asking about it; a diagnosis' }),
  EV({ id: 'B-05', from: 44, to: 83, slot: 'N', place: 'PL-TAM-BAR', who: ['akari', 'mio', 'koji'], title: 'Thursday, Neutral Ground', needs: 'dow==4 && met.akari && flag.AKARI-SECRET',
    hook: 'Tamayura on a Thursday night (the grey coat at the end of the bar)',
    brief: 'Thursday night at Tamayura: Akari at the end of the bar, unrecognised by everyone but Yash; Mio still calls her Red Pen. Anything further happens only through a frame Akari chooses, at her pace, never touching grades or position; every risk is hers to choose.',
    beats: [
      'Akari at the end of the bar, her red pen capped. Yash takes the stool one away.',
      'She sets the terms: this is neutral ground because she says so.',
      'Will she name a rule, and will he keep it?',
      'The night closes on her terms.'], never: '"forbidden", "naughty", scandal language; the seminar used as leverage; Mio learning who she is' }),
  EV({ id: 'B-06', from: 46, to: 47, place: 'PL-FEST', who: ['airi', 'miyu', 'natsu'], title: 'May Festival', mapHook: true,
    hook: 'the May Festival on campus (stalls, the literature club, a Principal\'s walk-round)', quest: ['Q-HARUKA-1', 2],
    brief: 'Todai\'s May Festival: stalls, smoke from yakisoba grills. A clean outside mind is what interests the Principal; nothing in her gift is on the table.',
    beats: [
      'Airi\'s literature-club booth: she is selling a slim anthology and is very nervous about it.',
      'The Track Club relay; Natsu yelling the splits.',
      { t: 'The Principal walks the stalls with Mr. Ono a step behind; Ono arranges a short, legitimate exchange.', enter: ['haruka', 'ono'] },
      'She remembers Yash\'s answer at the tea, asks a follow-up, and walks on.'], never: 'a power play; flirting with the Principal\'s title',
    offscreen: 'we sold 31 copies!! one man bought three. I think he was lost. come next year?', offFrom: 'airi', offNeeds: 'met.airi' }),
  EV({ id: 'B-07', from: 52, to: 58, slot: 'E', place: 'PL-TAM-BAR', who: ['ren', 'mio', 'koji', 'sumire'], title: "Ren's Second Approach", hidden: true, needs: 'met.mio && dow!=2',
    hook: 'Tamayura on an evening late in May', quest: ['Q-MIO-5', 1],
    brief: 'Tamayura. Yash is present; Mio hates being rescued and hates being handled more.',
    beats: [
      'Ren again: no folder this time, a better offer delivered personally, first names.',
      'An old shared joke used as a lever; Mio\'s anger is fast and practical.',
      'Ren\'s cheerful face costs him a little more than last time, and he almost notices. He goes.'], never: 'Ren explaining who he works for beyond "the developer"; Mio rescued',
    offscreen: 'Ren came back. Different suit, same smile. Mio made him pay for his coffee. Twice.', offFrom: 'koji', offNeeds: 'met.mio' }),
  EV({ id: 'B-08', from: 31, to: 83, place: 'PL-NAK', who: ['kaede'], title: 'The Roof', needs: 'met.kaede',
    hook: 'Nakamura Ryokan (dinner, an errand, or a night\'s stay)', quest: ['Q-KAEDE-2', 1],
    brief: 'The ryokan at dinner service or late, guests and staff around. The roof is under a stained blue tarp; a repair is being paid off on a loan Kaede doesn\'t discuss. The loan papers come only through a page button. If Airi is here too, Yash sees the two of them as they are with each other.',
    beats: [
      'Dinner service: Kaede everywhere at once, courteous to every guest; she finds Yash a corner and a cup.',
      { t: 'Through the window, the stained blue tarp over the roof. She sees him see it.', decide: true },
      'His question lands; she answers what she chooses to, and nothing more.'],
    decisions: [['her', 'Ask how she is', null, 'At the ryokan Yash asked Kaede how she was, not about the roof'], ['roof', 'Ask about the roof', null, 'At the ryokan Yash asked Kaede about the roof']], never: 'Kaede as anyone\'s mother figure to Yash; papers taken or read without her choice' }),
  EV({ id: 'B-14', from: 55, to: 55, slot: 'M', at: 630, force: true, place: 'PL-ECON1', who: ['akari', 'rika'], title: 'Midterm',
    brief: 'The seminar\'s midterm in Economics 1. Standing follows preparation and honest argument, never anything personal. If a second marker has been set, Rika marks Yash\'s work and the page shows it plainly.',
    beats: [
      'The written answer; the room silent but for pens.',
      'The short oral defence in front of the room; Akari asks the question that matters.',
      'Done. Somewhere in the building Hiro is doing something brave and small.'], never: 'any grade influenced by anything personal; a lecture' }),
  EV({ id: 'B-15', from: 38, to: 85, place: 'PL-RES-304', who: ['vermas'], title: 'All Is Well', needs: 'dow==0',
    hook: 'the Sunday family video call',
    ping: { day: 37, from: 'vermas', text: 'Papa: All is well, beta. Don\'t worry about anything.', at: 1428 },
    brief: 'The Sunday video call with the Verma Parivaar from Room 304. Yash cannot send money; he can send time, a recipe, an honest word.',
    beats: [
      'Mummy asks about his plate; Dadi blesses the camera; Diya watches the background.',
      'Papa says all is well, a little too often. In the frame behind him, for a second, an envelope with a red stamp that Mummy moves out of shot.',
      { t: 'They wait for his news. What does he tell them, and what does he keep?', decide: true },
      'The call ends the way family calls end: everyone talking at once, the screen frozen on Dadi\'s blessing.'],
    decisions: [['ask', 'Ask Papa about the envelope', null, 'On the family call Yash asked Papa about the red-stamped envelope'], ['honest', 'Tell them honestly how Tokyo is going', null, 'On the family call Yash told them honestly how Tokyo is going'], ['well', 'Say all is well too, and send a photo of dinner', null, 'On the family call Yash said all is well and sent a photo of his dinner']], never: 'a lecture about debt; numbers for the family\'s money' }),
  EV({ id: 'B-PRI', from: 37, to: 83, place: 'PL-RES-305', who: ['raghav', 'priya'], title: 'Priya', needs: 'rap.raghav>=1',
    hook: 'Raghav\'s labmate is coming over with a folder',
    brief: 'Raghav\'s room, 305. Asking Priya about the land registry is a page button; until then nobody names an owner.',
    beats: [
      'Raghav introduces Priya Nair, his labmate: sarcastic, quick; she hands Yash a folder, not a compliment.',
      'Delhi comes up; she softens for a moment, then catches herself.',
      'She has been digging on her own and keeps her own counsel. Does Yash earn her trust, or just her folder?'], never: 'romance with Priya; Priya naming a lender' }),
  EV({ id: 'B-LEG', from: 31, to: 83, slot: 'A', place: 'PL-LEGAL', who: [], title: 'The Registry', needs: 'flag.C08-ARC-B-OPEN && dow>=1 && dow<=5 && !holiday && (flag.lead-registry || rap.raghav>=2)',
    hook: 'the Legal Affairs Bureau: a land-registry copy for the Residence (a ticket, a wait)',
    brief: 'The Legal Affairs Bureau in Kudan. Asking for the registry copy is a page button; until he has it, nobody names an owner. Nobody explains anything.',
    beats: [
      'A numbered ticket, a long wait, a clerk who has seen everything twice.',
      'The counter: forms, a stamp, the clerk\'s patience.',
      'If he has the copy, he reads it the way he reads a bill: a face going blank, then the walk out into ordinary sun.'], never: 'a briefing; anyone else in the scene explaining what it means' }),
  /* ---------- Volume 1: May fill-ins and June (Arc B to the fire). Days: Jun 1 = 62 … Jun 24 = 85. Design: docs/STORY-V1-EXPANSION.md ---------- */
  EV({ id: 'B-09', from: 48, to: 80, slot: 'A', place: 'PL-TAM-CAFE', who: ['airi', 'mio', 'sumire'], title: 'Three at the Table', mapHook: 'Tamayura with Airi (café hours)', needs: "met.airi && met.mio && dow!=2 && (wake=='full' || wake=='partial')",
    hook: 'Airi at Tamayura by daylight, Mio behind the counter',
    brief: 'Tamayura by daylight, after the Wake. It stays a conversation and a joke: nothing physical, nobody deciding what they are.',
    beats: [
      'Airi back at the counter by daylight; Mio pretending this is ordinary; Sumire pretending not to watch.',
      'The old rhythm half returns: Mio finishes Airi\'s sentences wrong on purpose.',
      'Mio makes a joke about "the three of us" (a dare with nothing behind it yet); Airi laughs into her hand and goes very polite; Yash has to answer it somehow.',
      'The afternoon goes on around them; nobody acts on it, and that is a good scene.'], never: 'anything physical between the women or as a three; a speech about the rift; deciding what they are' }),
  EV({ id: 'B-10', from: 68, to: 68, slot: 'E', at: 1080, place: 'PL-YANAKA', who: ['airi'], title: "Airi's Birthday", mapHook: 'Airi’s birthday (Yanaka, evening)', needs: 'met.airi && rel.airi.bond>=20', quest: ['Q-AIRI-2', 1],
    hook: 'Airi turns 21: breakfast was at the inn with Kaede; the evening is still open',
    ping: { day: 65, from: 'airi', text: 'Sunday I turn 21. Mom is making breakfast at the inn (she always makes too much). The evening is still a blank page. No pressure. Some pressure.', needs: 'met.airi && rel.airi.bond>=20' },
    brief: 'Sunday 7 June, Airi is 21. Breakfast at the ryokan with Kaede (too much food, a present she won\'t describe). Her fear sits close on a birthday: being the easy plan, the afterthought, the person nobody had to choose. What matters is whether she was chosen on purpose, not what he spent.',
    beats: [
      'Evening on the Yanaka steps, wet from a passing shower, lanterns coming on.',
      'She talks about her day, brave in bursts, then practical ("do you want tea?").',
      { t: 'The moment for whatever he brought her.', decide: true },
      'His answer lands; by now every lantern on the steps is lit.'],
    decisions: [['book', 'Give her a book with your margin notes', null, 'For Airi\'s 21st Yash gave her a book with his own margin notes'], ['pen', 'Give her a good pen', null, 'For Airi\'s 21st Yash gave her a good pen'], ['self', 'Bring nothing but the whole evening', null, 'For Airi\'s 21st Yash brought nothing but the whole evening for her']], never: 'a surprise party; an expensive gift; a speech about how special she is',
    offscreen: '21 today. Mom made breakfast for six. It rained on the steps all afternoon and I liked it anyway.', offFrom: 'airi', offNeeds: 'met.airi && rel.airi.bond>=20' }),
  EV({ id: 'B-11', from: 74, to: 74, slot: 'N', place: 'PL-TAM-BACK', who: ['mio', 'sumire', 'koji'], title: 'The Blackout', mapHook: 'Tamayura, the night of the storm', needs: 'flag.tamVisited && met.mio',
    hook: 'the storm over Asagaya; Tamayura still open',
    brief: 'Saturday 13 June, a thunderstorm parked over Asagaya. Pure fun: rain on the arcade roof, the cat on the warmest lap, nobody going home. Small truths come out easier in the dark.',
    beats: [
      'Around half past nine the arcade\'s power dies. The bar empties except for the stubborn.',
      'Candles in old sake glasses, Koji\'s phone torch, Mio swearing at the breaker box by name.',
      { t: 'Sumire decides it is a mahjong night and teaches everyone by candlelight, then beats them all.', mins: 40 },
      'Late, the rain still loud: a small truth comes out easier in the dark.'], never: 'danger; the fire foreshadowed; anyone hurt',
    offscreen: 'POWER WENT OUT. we played mahjong by candle. grandma won everything. EVERYTHING. you missed history', offFrom: 'koji', offNeeds: 'met.mio' }),
  EV({ id: 'B-12', from: 70, to: 82, pri: 1, place: 'PL-PEARL', who: [], title: 'Shutters', /* the fire's preparation depends on it */ needs: 'flag.tamVisited && met.mio',
    hook: 'the arcade in the late light, half the shutters down',
    brief: 'A quiet hour in the arcade. Nobody else notices. It is a small wrong thing, nothing more on the page.',
    beats: [
      'A man in a delivery uniform and cap is photographing the shutter locks, one by one.',
      'He photographs the gap above the back door of Tora-san\'s tofu shop. No van, no parcel.',
      'If Yash watches or asks, the man says he is "measuring for a delivery", smiles with the bottom half of his face only, and walks off at an ordinary pace.'], sets: ['K-SHUTTERS'], never: 'his face; a name; who sent him; a chase; anyone explaining what it means' }),
  EV({ id: 'B-13', from: 72, to: 72, slot: 'A', at: 960, force: true, place: 'PL-RES-304', who: ['genda', 'ihara'], title: 'Inspection', onOpen: 'inspection',
    brief: 'Thursday 11 June, 16:00, Room 304: a room inspection under the conduct clause, "routine". The page fixes what Genda finds and writes (the director note): write toward it.',
    beats: [
      'Mr. Genda knocks with his clipboard, Mrs. Ihara at the door as the witness the rules require.',
      'He opens the cupboard, reads the notice board, looks at the rice cooker as if it owes rent.',
      'He writes what the page fixed; Mrs. Ihara\'s face says more than either man does. They leave.'], never: 'Genda as a villain; anything explained about who asked for inspections' }),
  EV({ id: 'B-MS', from: 48, to: 83, slot: 'E', place: 'PL-TAM-BAR', who: ['mio', 'saki', 'natsu', 'koji'], title: 'Two Alphas', mapHook: 'Tamayura: Natsu drags the Track Club in', needs: 'met.mio && met.saki && dow!=2 && dow!=0', quest: ['Q-MIO-3', 1],
    hook: 'Natsu\'s idea: the Track Club after practice, at "that café-bar with the scary owner"',
    brief: 'Tamayura after practice. Yash is in the middle of it and cannot win by flattering either woman.',
    beats: [
      'Natsu brings Saki to Tamayura after practice, loudly. Mio and Saki dislike each other on sight: two people used to winning a room.',
      'A contest nobody admits is one: who knows Yash\'s order, a bet over something stupid, a spice dare. Koji keeps commentary.',
      'Mio gets compared and her fear is touched: louder, faster, keeping score aloud, then suddenly practical. Saki laughs at the wrong moment.',
      'The night settles into an uneasy truce over the bar.'], never: 'a catfight; either woman humiliated; Yash choosing between them as a prize' }),
  EV({ id: 'B-MK', from: 49, to: 83, slot: 'A', place: 'PL-KAPPABASHI', who: ['mio'], title: 'Kappabashi Tuesday', mapHook: 'Mio’s Tuesday at Kappabashi', needs: 'met.mio && rel.mio.bond>=30 && dow==2',
    hook: 'Mio\'s one free day: Kappabashi, a knife stone and good tongs',
    brief: 'Kappabashi kitchen street on a Tuesday, Tamayura closed. If something charged happens, it happens her way: orders first, then she melts or she doesn\'t.',
    beats: [
      'Mio off duty, visibly unsure what to do with her hands; Yash is the mule.',
      'She tests every knife in the street with her thumb while insulting it.',
      'She bargains for a knife stone and tongs like a sport; off her own ground she is funnier and less armoured.',
      'Bags heavy, she checks, her way, whether he was bored.'], never: 'a romantic montage; Mio being "cute"' }),
  EV({ id: 'B-ST', from: 74, to: 82, slot: 'M', place: 'PL-TRACK', who: ['saki', 'hamada', 'natsu', 'fence'], title: 'Time Trial', mapHook: 'Saki’s timed hundred (the track, morning)', needs: 'met.saki && q.Q-SAKI-2>=1 && (dow==6 || dow==0)', quest: ['Q-SAKI-2', 2],
    hook: 'Saki is running a timed hundred this weekend; Hamada has the stopwatch',
    brief: 'A weekend time trial on a damp track. The right thing is to be at the line, not filming, not cheering what she didn\'t ask for, and to say nothing about the knee.',
    beats: [
      'Hamada holds the stopwatch like scripture and says nothing; Natsu fusses with the blocks.',
      'Saki runs her timed hundred on the knee she has never mentioned. Yash is at the line.',
      'Whatever the time, she makes a joke about it, then is very quiet.',
      'At the fence the woman in grey is watching Yash again; she leaves before anyone can walk over.'], never: 'the knee named by anyone but Saki; pity; the watcher explained' }),
  EV({ id: 'B-RK', from: 62, to: 82, slot: 'A', place: 'PL-ECON1', who: ['rika'], title: "Rika's Question", needs: 'met.akari && flag.AKARI-SECRET && (rel.akari.cover>=1 || rel.akari.tier>=1) && dow>=1 && dow<=5', quest: ['Q-AKARI-3', 1],
    hook: 'Economics 1, the corridor by the red door',
    brief: 'The corridor near the red door, an ordinary afternoon. Rika is not a villain: she wants to understand people, and her own paper.',
    beats: [
      'Rika with a stack of graded papers, falling into step with Yash.',
      'She asks one precise, neutral question that is really a net (a time, a day of the week, which train he takes) and watches his face.',
      'She thanks him and goes; she writes nothing down where he can see it.'], never: 'Rika threatening anyone; Akari present; anything explained' }),
  EV({ id: 'B-HB', from: 63, to: 82, slot: 'A', at: 900, place: 'PL-ADMIN', who: ['haruka', 'ono'], title: 'The Board', mapHook: 'Ninth floor: Mr. Ono’s appointment', needs: 'met.haruka && q.Q-HARUKA-1>=2 && dow>=1 && dow<=5', quest: ['Q-HARUKA-2', 1],
    hook: 'fifteen minutes on the ninth floor, arranged by Mr. Ono',
    ping: { day: 64, from: 'ono', text: 'Mr. Verma. The Principal would value fifteen minutes on the scholarship students\' experience. Any weekday afternoon this fortnight, 15:00, ninth floor. Ono', needs: 'met.haruka && q.Q-HARUKA-1>=2' },
    brief: 'The Principal\'s office on the ninth floor. A legitimate meeting: nothing in her gift is on the table, no favour, no promise, no talk of his own case.',
    beats: [
      'Earl Grey; Mr. Ono closing the door without a sound.',
      'The board sends her managed answers; she wants one plain one from a scholarship student in Foundation housing: what is it actually like?',
      'She listens like a person, not an institution, and notices when he is careful.',
      'She ends it with one dry thing at her own expense; Ono opens the door.'], never: 'flirting with the title; any favour or promise; names of firms or lenders; his scholarship or housing case discussed' }),
  EV({ id: 'B-LK', from: 75, to: 83, slot: 'E', place: 'PL-NAK-ATTIC', who: ['kaede'], title: 'The Leak', mapHook: 'The ryokan in the first heavy rain', needs: 'met.kaede && rain && q.Q-KAEDE-2>=1',
    hook: 'the first heavy rain of the season, and a blue tarp on an old roof',
    brief: 'The ryokan\'s attic studio in the rainy season. If Kaede decides to say anything about the roof or its money, it is entirely her choice.',
    beats: [
      'The season\'s first real downpour; the tarp gives; water comes through into the attic studio.',
      'Kaede in an old shirt, sleeves tied up, moving drawings off the floor with charcoal-marked hands; buckets; a guest\'s footsteps below. She fills the silence with instructions.',
      'Yash is useful with his hands or he isn\'t; the water slows.',
      'Afterwards, tea in the wrecked room, the rain loud.'], never: 'Kaede as anyone\'s mother figure to Yash; papers taken or read without her choice; the loan pushed for' }),
  EV({ id: 'B-16', from: 84, to: 84, slot: 'N', at: 1400, force: true, unannounced: true, violence: true, interrupt: true, callers: ['koji', 'sumire', 'ume', 'mio'], near: ['PL-PEARL', 'PL-TORA', 'PL-TAM-CAFE', 'PL-TAM-BAR', 'PL-TAM-BACK', 'PL-TAM-KITCHEN', 'PL-TAM-FLAT', 'PL-TAM-ROOF'], place: 'PL-PEARL', who: ['mio', 'koji', 'sumire', 'ume', 'tora'], title: 'Tuesday Night', onOpen: 'fire',
    brief: 'Tuesday 23 June, about 23:20, a clear night: the back of Tora-san\'s tofu shop is burning. How Yash hears and who was with him are fixed by the page (WHEN IT STARTED, below): write exactly that. Mio comes down from the flat upstairs unless the page says she was with Yash. The page fixes what happens and who is hurt (the director note): write toward it. Fire is real and frightening and never graphic: no burned bodies described, no gore, nobody dies.',
    beats: [
      'How Yash hears, exactly as the page fixed it; he gets to the arcade.',
      'Sirens, neighbours in pyjamas, the arcade roof full of smoke; Sumire in her cardigan refusing to go back inside.',
      'Yash helps, carries, calls, holds someone back, or freezes; what the page fixed happens.',
      'The fire is out. The arcade smells of wet ash; someone hands out water.'], never: 'anyone dying; graphic injury; the cause explained or anyone named; romance or anything physical; a hero speech' }),
  EV({ id: 'B-17', from: 85, to: 85, slot: 'M', at: 480, force: true, violence: true, place: 'PL-HOSP', who: ['mio', 'sumire', 'ren'], title: 'Paper Cup', quest: ['Q-MIO-5', 2], decideFlag: 'b17', recall: 'B-16',
    brief: 'Wednesday 24 June, early morning, the hospital corridor: vinyl benches, a vending machine humming, hydrangeas in a lobby vase. Tora-san is behind a curtain somewhere (last night\'s result holds).',
    beats: [
      'Mio has not slept; Sumire has. Ren Kimura sits on a bench with a paper cup he has not drunk from, in yesterday\'s suit.',
      'For once Ren\'s face is costing him something; he almost says something true.',
      { t: 'Det. Hayase (tired, wry, a notebook) and Sgt. Fujita (kind, slow) arrive: the fire is being treated as suspicious. Hayase asks Yash what he knows.', enter: ['hayase', 'fujita'], decide: true },
      'Yash\'s answer goes into Hayase\'s notebook; she closes it. The corridor goes on humming.'],
    decisions: [['saw', 'Tell Det. Hayase about the man photographing the shutters', 'flag.K-SHUTTERS', 'At the hospital Yash told Det. Hayase about the man photographing the shutters'], ['arcade', 'Tell her about the offers and the Association', null, 'At the hospital Yash told Det. Hayase about the offers and the Association'], ['sheet', 'Tell her about Raghav\'s spreadsheet', 'flag.C06', 'At the hospital Yash told Det. Hayase about Raghav\'s spreadsheet'], ['later', 'Take her card and say you need a day', null, 'At the hospital Yash took Det. Hayase\'s card and asked for a day']], never: 'the cause named; any firm, lender or person behind it named; Ren forgiven; a confession' }),
  EV({ id: 'V1-EPI', from: 85, to: 85, slot: 'E', at: 1160, force: true, violence: true, epilogue: true, place: 'PL-RES-304', who: [], title: 'Closing Time',
    brief: 'The evening of 24 June, Room 304, the window open onto the fire stairs and the city. The Volume 1 epilogue: Yash alone with the day, his phone, the dabba. Built only from the EPILOGUE facts below. Show, never list: a message that arrives or doesn\'t, a name he types and deletes, the smell of the dal he didn\'t finish. Three months since the Skyliner.',
    beats: [
      'The whole epilogue, in one page, ending on one image, not a summary.'], never: 'a list of the women; numbers; anything not in the EPILOGUE facts; a cliffhanger explained; anything physical' }),
  /* side cast (slice of life; no romance) */
  EV({ id: 'S-HIRO', from: 40, to: 80, slot: 'E', place: 'PL-KARAOKE', who: ['hiro'], title: "Hiro's Question", mapHook: 'Karaoke: Hiro needs a wingman', needs: 'met.saki && rap.hiro>=1 && (dow==5 || dow==6)',
    hook: 'Hiro has booked a karaoke room and will not say why',
    brief: 'A karaoke room Hiro booked as a plan. Pure fun.',
    beats: [
      'Hiro\'s laminated list of songs; Yash briefed as wingman: Hiro has decided to ask Natsu to the Track Club\'s summer barbecue, as a person.',
      { t: 'Natsu arrives at full volume and shouts the thing Hiro can\'t.', enter: ['natsu'] },
      'Hiro sings badly and bravely; Yash has to sing too.',
      'As the room\'s time runs out, Hiro says one accidentally profound thing.'], never: 'romance for Yash; mocking Hiro' }),
  EV({ id: 'S-MINH', from: 31, to: 45, slot: 'A', place: 'PL-RES-LOBBY', who: ['minh', 'raghav', 'ihara'], title: 'Boxes', needs: 'done.A-22 && (dow==6 || dow==0 || holiday)',
    hook: 'Minh is moving out today',
    brief: 'The residence lobby: Minh, the fifteenth, moves out.',
    beats: [
      'Four boxes, a rice cooker, a heater he never got fixed.',
      'Raghav carries without speaking. Mrs. Ihara has made onigiri for the road and pretends she hasn\'t.',
      'At the door Minh is polite as armour, and then he isn\'t.'], never: 'a speech about injustice; anyone named as responsible' }),
  EV({ id: 'S-KAP', from: 8, to: 85, slot: 'A', place: 'PL-NISHI', who: ['anand', 'meena', 'amit'], title: 'Sunday at Delhi Darbar', needs: 'dow==0 && seen.anand',
    hook: 'Sunday lunch at Delhi Darbar (Anand-uncle insists)',
    brief: 'Sunday lunch at Delhi Darbar: Hindi pop through the speaker.',
    beats: [
      'Anand-uncle\'s enormous welcome, too much food.',
      'Amit has a job interview tomorrow and is pretending he doesn\'t.',
      'Afterwards Meena-aunty, at the till, asks Yash one quiet question about home that he answers more honestly than he meant to.'], never: 'exoticising Indian food or life; a lecture' }),
  EV({ id: 'S-SUM', from: 14, to: 83, slot: 'N', place: 'PL-TAM-BACK', who: ['sumire', 'koji'], title: 'Mahjong Lesson', needs: 'flag.tamVisited && rap.sumire>=1 && dow!=2',
    hook: 'Grandma Sumire\'s table after closing',
    brief: 'Tamayura after closing, the felt table.',
    beats: [
      'Grandma Sumire decides Yash will learn mahjong properly. Koji kibitzes and is ignored.',
      'She plays to win and teaches by beating him. Six-word devastations.',
      'She tells a story about Shigeru\'s hands (he could fix anything except his temper) and stops before the end.'], never: 'Sumire explaining the arcade\'s troubles; sentimentality' }),
  EV({ id: 'S-IHA', from: 62, to: 80, slot: 'A', place: 'PL-RES-LAUNDRY', who: ['ihara'], title: 'Plum Season', needs: 'rap.ihara>=1 && (dow==6 || dow==0)',
    hook: 'the basement smells of green plums',
    brief: 'The residence basement in plum season, beside the machines that run all night. Mrs. Ihara is brisk, kind, feeds the hungry, tells nobody.',
    beats: [
      'Mrs. Ihara salting green ume in a crock; she hands Yash the salt without asking whether he wants to help.',
      'She talks about the building\'s comings and goings in general (who leaves early, who never gets post, which light is always on) and explains nothing.',
      'The crock is full; she feeds him, and tells nobody.'], never: 'Mrs. Ihara revealing anything she couldn\'t have seen; anything explained' }),
  EV({ id: 'S-PRI', from: 50, to: 83, slot: 'E', place: 'PL-RES-KITCH', who: ['priya', 'raghav'], title: 'Appam', needs: 'done.B-PRI',
    hook: 'Priya is attempting appam in the Residence kitchenette (badly)',
    brief: 'The residence\'s shared kitchen: Priya is homesick.',
    beats: [
      'Priya trying to make appam on the one free burner with the wrong pan and the wrong rice.',
      'The batter is a disaster; Raghav offers proverbs.',
      'Yash fixes it with his hands, or eats the failures with her; she softens when home comes up.',
      'She catches herself and hands him a folder about something unrelated.'], never: 'romance with Priya; exoticising food' }),
  EV({ id: 'S-KOJI', from: 36, to: 83, slot: 'A', place: 'PL-TAM-CAFE', who: ['koji', 'mio', 'sumire'], title: 'Volume', needs: 'flag.tamVisited && met.mio && dow!=2',
    hook: 'Koji has a theory about you',
    brief: 'Tamayura, a full café.',
    beats: [
      'Koji has decided Yash has a girlfriend and announces his theory at the wrong volume.',
      'He is confidently wrong about who; Mio keeps score of Yash\'s denials.',
      'Sumire says six words that end it.'], never: 'Koji naming any real relationship or secret; anyone humiliated' })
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

G.fixedPoints = [['FP-01', 1, 'P', 'Arrival; the Residence'], ['FP-02', 2, 'P', 'Orientation'], ['FP-03', 6, 'P', 'First seminar'], ['FP-04', 10, 'P', 'Foundation welcome tea (evening)'], ['FP-05', 22, 'P', "Principal's tea for scholarship students"], ['FP-06', 24, 'H', 'offer'], ['FP-07', 29, 'P', 'Showa Day; Pearl Center holiday sale'], ['FP-08', 30, 'H', 'lapse'], ['FP-09', 35, 'P', "Mio's birthday (Tamayura closed)"], ['FP-10', 46, 'P', 'May Festival (Todai), Sat–Sun'], ['FP-11', 68, 'P', "Airi's birthday"], ['FP-B13', 72, 'H', 'inspection'], ['FP-12', 84, 'H', 'fire'], ['FP-13', 85, 'H', 'morning after']];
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
  'FENCE-SEEN': { plain: 'A woman in a grey coat watched you at the track.' },
  'K-SHUTTERS': { plain: 'A man in a delivery uniform photographed the arcade\'s shutter locks and the back door of Tora-san\'s shop.' } /* canon C19 as a plant only (no face, name or role) */
};
/* a clue or quest step is found only by the player's tap, offered by the page where canon puts its route.
   at: event ids where it is offered, 'free' (outside events) or 'any'. who: offered when one of them is here. eff: what it costs (rapport). The writer only shows it: through an object or a face, never a briefing. */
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
  { id: 'registry', at: ['B-LEG'], needs: 'flag.C08-ARC-B-OPEN', clue: 'C08', text: '[Story] Pay the fee and ask for the registry copy' },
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
  { id: 'airi-chosen', at: ['B-10'], who: ['airi'], step: ['Q-AIRI-2', 2], text: '[Heart] Give up what you had planned for yourself tonight, and don\'t mention it', note: 'She is not told. Whether she notices is hers.' },
  { id: 'warn-tora', at: 'any', who: ['tora'], needs: 'flag.K-SHUTTERS', flag: 'fireWarned', before: [84, 1400], eff: { rap: { tora: 1 } }, text: '[Story] Tell Tora-san about the man photographing his back door', note: 'Tora-san grunts, looks at his back door for a long moment, and says he will check the lock.' }, /* preparation is a page button; the fire's outcome reads it */
  { id: 'extinguisher', at: 'any', place: 'PL-TORA', who: ['tora'], needs: 'flag.K-SHUTTERS', flag: 'fireExt', before: [84, 1400], text: '[Hands] Buy an extinguisher and mount it by Tora-san\'s back door', note: 'He protests, then holds the bracket while Yash drills.' },
  { id: 'night-rota', at: 'any', who: ['mio', 'koji'], needs: 'flag.K-SHUTTERS && done.B-03', flag: 'fireWatch', before: [84, 1080], /* a rota needs a day to start: not after 18:00 on the 23rd */ text: '[Nerve] Suggest a night rota for the arcade', note: 'It is the neighbours\' call: Mio says yes, grudgingly; Koji takes the first nights and makes a chart.' },
  { id: 'airi-notebook', at: 'any', who: ['airi'], needs: 'rel.airi.bond>=40', step: ['Q-AIRI-3', 1], text: '[Heart] Ask Airi to show you something she has written' }
];
G.wakeWords = { full: 'full: both speak, one touches; something is mended', partial: 'partial: civil and wounded; the door is left ajar', delayed: 'delayed: nobody moves yet; the mug stays on the shelf' };
/* page-fixed outcomes (arithmetic from the save, never the writer). The fire: a rota (fireWatch) > a warning or an extinguisher (fireWarned / fireExt) > nothing. Only Tora-san is hurt; nobody dies (canon). */
G.fire = {
  watch: 'Koji, on the rota, sees smoke early and hammers on Tora-san\'s door; Tora-san gets out, then goes back for his ledger box and burns both hands carrying it. Only the back room is lost; the rest of the row is saved; Ume-san\'s stall is untouched. An ambulance takes Tora-san as a precaution.',
  warned: 'Tora-san wakes to smoke and fights it at the back door himself before anyone arrives; he gets a burned forearm and a lot of smoke. The shop is gutted; Ume-san\'s stall next door is scorched but standing. An ambulance takes him.',
  none: 'Nobody sees it until it is through the back wall. Mio and Koji pull Tora-san out; he has burns and has breathed too much smoke, and leaves in an ambulance. The shop burns, and Ume-san\'s stall with it.'
};
G.inspect = {
  report: 'Genda finds the Tamayura apron and the envelope of shift cash; he writes it down, line by line, and has Mrs. Ihara sign as witness. It is now a documented report.',
  spared: 'Genda sees the Tamayura apron, looks at it for a long second, and writes "no findings". He never mentions it again.',
  clean: 'There is nothing to find. Genda writes "no findings" and looks almost disappointed.'
};
G.endWords = { lover: 'lovers now, in their own way', close: 'close: more than a friend, not yet named', friend: 'a friend', distant: 'distant', hurt: 'hurt and keeping her distance' }; /* the epilogue's words for each woman (from Bond, friction and the ledger) */
G.gatedSquash = [['daikoku', 'C10|C21'], ['kanzaki', 'K-NAMED'], ['kuroda', 'C12'], ['sakurazaka', 'C03'], ['miraitrust', 'K-MIRAI'], ['tachibanaland', 'C08'], ['fencewoman', 'K-FENCE']];
G.gatedNames = [['Daikoku', 'C10|C21'], ['Kanzaki', 'K-NAMED'], ['Mei', 'C12'], ['Kuroda', 'C12'], ['Sera', 'C19'], ['Daigo', 'C19'], ['Yui', 'C14'], ['Sakurazaka', 'C03'], ['Tachibana Land', 'C08'], ['Land and Development', 'C08'], ['Mirai Trust', 'K-MIRAI'], ['Fence Woman', 'K-FENCE']]; /* every reserved name; any case, letters split by a hyphen or dot, words by spaces or hyphens */
/* an identity told only to someone allowed to know it. a and b in one line; pov: who must not hear it without the flag ('*' = nobody); speakers: who may say it */
/* secrets in the knowledge registry (beside the 'rom:<woman>' facts the engine derives from the ledger). owner: whose secret; tellOnly: only she can tell it */
/* (canon 02 §9, 15, 16): who suspects at Cover 2 and who knows at Cover 3; null = "someone with a motive", never named on the page by the engine */
G.coverWatch = { akari: { at2: 'rika', at3: 'rika' }, haruka: { at2: 'ono', at3: null } };
G.secrets = { 'saki-knee': { owner: 'saki', ev: /\b(knee|knees|acl|ligament\w*|injur\w*|surgery|surgeries|tore|torn|rebuilt|operation|rehab)\b/i, label: "Saki's old knee injury", rule: 'Hers to tell (CH-11); never eroticised; nobody tells it for her.', tellOnly: true } };
G.reveals = [
  { id: 'red-pen', a: /\bred pen\b/i, b: /\b(akari|fujisawa|professor|prof|sensei|teaches|lecturer|faculty|economics|seminar|todai|university)\b/i, pov: ['mio'], flag: 'K-MIO-REDPEN' },
  { id: 'courteous-man', a: /\b(courteous man|clean hands|tidy suit)\b/i, b: /\bkanzaki\b/i, pov: '*', flag: 'K-NAMED' },
  { id: 'fence-woman', a: /\b(grey|gray) coat\b|\bfence woman\b|\bwoman (at|by) the fence\b/i, b: /\b(her name is|she'?s called|named|works (for|at)|is from|photographer|investigator|detective|private eye)\b/i, pov: '*', flag: 'K-FENCE' },
  { id: 'chai-boy', a: /\bchai[- ]?boy\b/i, b: null, origin: 'mio', label: 'Chai-boy (Mio\'s nickname for Yash; she coined it)', flag: 'K-CHAIBOY' }
];
G.ropeLocked = ['kaede']; /* rope stays locked until her checklist is built */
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
  'Q-SAKI-2': ['You saw something about Saki\'s knee. She didn\'t say. You didn\'t ask.', 'She ran on it anyway. You were at the line, not filming.'],
  'Q-AKARI-2': ['Akari set a second marker for your work. Her terms.'],
  'Q-AKARI-3': ['Rika noticed something.'],
  'Q-HARUKA-2': ['The Principal asked you a plain question the board wouldn\'t answer.'],
  'Q-KAEDE-2': ['The ryokan roof is under a tarp, and the repair is being paid off.', 'Kaede chose to show you the loan papers.']
};
G.quests['Q-HARUKA-1'].push('A real reason to speak with the Principal.');

