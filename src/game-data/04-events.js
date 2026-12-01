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

