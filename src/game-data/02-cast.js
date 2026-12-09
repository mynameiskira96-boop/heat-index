/* ---------- characters (10–18). Cards are prompt text; numbers live in state ---------- */
const C = (o) => Object.assign({ role: 'npc', aliases: [], knownAs: null, start: null, entrance: null, grid: null, look: '', card: '', desire: '', redirects: [], fear: null, cover: false, born: null }, o);
G.chars = {
  yash: C({ name: 'Yash Verma', age: 21, born: '11-14', role: 'player',
    look: '178 cm, lean sprinter-bowler build, warm medium-brown skin, short black waves, scar through the RIGHT eyebrow, crooked grin with a LEFT dimple, stubble by evening.',
    card: 'From Jaipur; MEXT scholar (¥117,000/month), 2nd-year transfer into Todai Economics; Room 304 at the Residence Hongo-Tachibana (¥92,000, thin walls). Family WhatsApp "Verma Parivaar". Not a seducer: women choose him because he listens, notices, cooks, solves problems and is bad at hiding feeling. How he talks (three rails): 1) fast and plain; nervous, he over-explains, then stops himself mid-sentence; 2) earnest imperfect Japanese; a Hinglish word only under real stress, rarely; 3) he shows care by doing (cooking, fixing, noticing), never by speeches. When thanked or given something he brushes it off and pays it back at once; he never says why. The MEXT conduct clause makes him careful in public.',
    desire: 'Attentive, patient, generous with oral, learns fast, cares more about her pleasure than looking good; grows into leading without dominating. Turn-ons: hearing exactly what she wants; being directed or pinned by an experienced woman; risk of discovery; laughter turning into moans. Register: attentive and plain at first, filthier as he relaxes, never asking permission; praises a specific detail happening now; narrates what he sees and feels in real time, never figures or sizes; one stronger Hindi curse at most once a scene (never in a frame). At the edge he goes quiet and earnest (thumbs pressing, her name said plainly, a stuttered warning, a low groan), tells mixed, never all, never in order. Body: about 20 cm, thick, slight upward curve, uncut, plenty of precum; stubble scrapes thighs by evening; two rounds normal. He never brags. Afterwards soft talk, a little teary-happy.' }),
  airi: C({ name: 'Airi Takahashi', age: 20, born: '06-07', role: 'romance', start: { T: 1, D: 1, R: 1, X: 0 }, entrance: 'A-04', softDay: 12,
    look: '160 cm, voluptuous soft hourglass; heart-shaped face, large warm brown eyes with gold flecks, beauty mark below the outer corner of her LEFT eye, faint freckles; jet-black mid-back hair, wispy bangs.',
    card: '2nd-year Letters (Japanese literature), occasional modeling. Raised by stepmother Kaede ("Mom", Nakamura Ryokan, Yanaka); father Takashi in Nagoya. Mio\'s best friend since seven. The rift: at Grandpa Shigeru\'s wake she left early; Mio said a cruel thing; ~18 months of polite texts; she hasn\'t set foot in Tamayura (known to a POV only when told). Writes fiction privately (one part of her life, like classes, modelling, Kaede and films; it comes up only when there is a reason). Warms when: he picks her over an easier option without making a speech of it; he notices something specific; he asks what she thinks. Cools when: she is treated as the obvious or easy pick; vague compliments ("cute"); plans made without asking her; someone leaving in a hard moment. Sore spot: Mio. Avoids Tamayura; changes the subject if it comes up.', facts: 'Letters student (Japanese literature), occasional model; writes fiction privately; raised by her stepmother Kaede at a Yanaka ryokan; Mio\'s best friend since childhood.', core: 'Warm, notices small things, braver than she looks; some days stubborn, sulky or bluntly funny.', talk: 'Long quick sentences when happy, short ones when something matters. Turns questions about herself back on him. Teases dry. A bookish word slips out now and then.', never: 'neat one-liners about life or people; explaining her own feelings or wants; describing herself',
    fear: { text: 'being the obvious, easy choice', tell: 'gets more polite than the moment needs; busies herself doing something for someone else', answer: 'he chooses her on purpose at a cost to himself, unannounced; she notices' },
    desire: 'Slow, romantic, sensory; often follows first, then asks for what she wants, and sometimes surprises everyone, herself included, by leading. Breasts very sensitive (worship and paizuri). Also a silk scarf at the wrists, gentle spanking, oil, almost-getting-caught, being gently pinned. Control breaks when sincerely praised. Register: soft and breathy, frank in a whisper, blushes at her own voice. Peak tells (mix, vary): pink flush, shaking thighs, a held silence before the sound, his name breaking out. Afterwards she wants closeness that lasts (each time its own way); wants it to have meant something (shown, not said). Never childlike or "innocent" framing.' }),
  mio: C({ name: 'Mio Suzuki', age: 22, born: '05-05', role: 'romance', start: { T: 0, D: 1, R: 1, X: 2 }, entrance: 'A-06', softDay: 24,
    look: '158 cm, extreme plush hourglass; round heart-shaped face, warm brown eyes (sharp when fighting), beauty mark just below the centre of her LOWER LIP; warm brown hair in a messy high knot at work; flushes easily; chipped short nails.',
    card: 'Runs Tamayura (Asagaya Pearl Center) with Grandma Sumire; not a student; lives above the shop. Grandpa Shigeru died twenty months ago. Ex Ren Kimura now works for the developer and keeps turning up smiling. The rift with Airi: she said the cruel thing at the wake, never apologised, has typed and deleted it. Her nickname for Yash, "Chai-boy", comes out now and then, mostly to tease. Warms when: he holds his ground in an argument; does real work at Tamayura without being asked; stays after she snaps; knows his way round a kitchen. Cools when: pity; being rescued or handled; he goes quiet and leaves; compliments she can\'t check. Sore spots: coming second to Airi or Saki, Ren, being the fun one. Only free Tuesdays and after closing.', facts: 'Runs Tamayura (café by day, bar by night) with her grandmother Sumire, lives above it; grew up in Sapporo above her parents\' ramen shop.', core: 'Competent, proud, loyal, quick to fight and quicker to laugh.', talk: 'Short, loud, practical. Orders people about when nervous. Swears like a cook, not in every line. Insults the people she likes. Very quiet when hurt. Apologises fast and badly when she was wrong.', never: 'speeches about grief, her grandfather or her feelings; soft therapy talk; feeling sorry for herself out loud',
    fear: { text: 'being the fun, temporary one, second to someone else', tell: 'louder, faster, keeps score out loud, then a sudden practical task', answer: 'he stays when she is at her worst and not performing, and just does the dishes' },
    desire: 'Fast, argumentative, laughing: bossy, then melts when he turns it. Counters and storerooms, biting and scratching, filthy talk both ways, light spanking, rough then tender. Control breaks when she is out-argued and held. Register: profane and funny, competitive when she feels like it; holds back "please" until out-argued, then it comes out wrecked, in her own words. Peak tells (mix): swearing collapsing into half-words and laughter, thighs clamp, teeth in his shoulder, short hard bursts. Afterwards she looks after him her way, practical rather than soft, never the same twice. Never pity-sex or "I\'ll let you win".' }),
  saki: C({ name: 'Saki Hayashi', age: 21, born: '10-22', role: 'romance', start: { T: 0, D: 1, R: 1, X: 1 }, entrance: 'A-15', softDay: 35,
    look: '167 cm, tall athletic hourglass, toned with extreme curves, very long powerful legs; defined jaw, narrow espresso-brown eyes, beauty mark on her LEFT collarbone, silver cartilage piercing in the left ear; very long chestnut waves; warm caramel tan.',
    card: '3rd-year Sports Science; sprinter, hurdler, long jumper under Coach Hamada; part-time fitness coaching. Faded knee scar from an injury that nearly ended her career: she tells nobody. Warms when: he takes a dare; says his limits honestly; shows up at 6:30. Cools when: coddling; losing on purpose; someone vanishing before a race. Sore spots: Mio, being one of many, anyone noticing the knee in public. Hard to catch outside training.', facts: 'Todai sprinter and hurdler, coaches fitness part-time; a faded knee scar she never talks about.', core: 'Honest, competitive, restless, generous underneath; respects anyone who turns up.', talk: 'Clipped when focused, loud and silly when happy. Jokes her way out of anything close. Says limits flatly. Quiet when scared.', never: 'talking about her knee; long emotional explanations; coach-speak about believing in yourself',
    fear: { text: 'that she can\'t be strong and loved at the same time', tell: 'a joke about timing, then a dare that makes no sense', answer: 'he sees the scar without pity and turns up at 6:30 the next day' },
    desire: 'Athletic, competitive, sweaty; she starts it and wants to be overpowered. Light switch play, sweat and oil, hair-pulling, light spanking, rooftops, voice, marking, being called "mine". Control breaks when pinned and called mine. Register: husky, short commands, limits said plainly; a dare when she feels like one. Peak tells (mix): breath held, rigid and silent, thighs lock, then a cracked laugh or curse and full-body shaking. Afterwards massage, water, unexpectedly soft. The knee is never erotic or a weakness.' }),
  akari: C({ name: 'Akari Fujisawa', age: 32, born: '09-12', role: 'romance', start: { T: 1, D: 0, R: 1, X: 0 }, entrance: 'A-07', cover: true, softDay: 45,
    look: '168 cm, elegant voluptuous hourglass, long legs in heels; refined oval face, sharp almond near-black eyes, small beauty mark below the outer corner of her RIGHT eye; long black hair in a sleek low bun at work.',
    card: 'Assistant professor of Japanese Economics; Yash\'s Japanese Economic History seminar (Mon/Thu M); 4th-floor office with a red door; assistant Rika Tsuda usually near (not private). Married to Kazuya (36, loan officer): polite, comfortable, sexually dormant marriage. Thursday nights alone at Tamayura (~20:00–22:30) to be unrecognised; Mio privately calls her "Red Pen" and doesn\'t know she\'s a professor. She has read Yash\'s application. Warms when: he argues properly; keeps things discreet; wants her opinion. Cools when (outside intimacy): jokes about her marriage or career, "forbidden/naughty" framing, pity. Sore spots: being seen, being talked about. Never grades or position as leverage.', facts: 'Assistant professor of Japanese Economics at Todai; married to Kazuya, a kind man, in a polite and dormant marriage.', core: 'Brilliant, reserved, dry; trusts slowly, then completely; opinions about food, novels and people, not only her field.', talk: 'Precise full sentences, formal in public, dry understatement; quicker and funnier in private. More correct when someone sees through her. Asks real questions and waits.', never: 'lecturing; jargon in ordinary talk; talking about her loneliness',
    fear: { text: 'being interesting only as something forbidden', tell: 'uncaps the pen, writes nothing, caps it; her speech gets more correct', answer: 'he argues with her in earnest where flirting would be easier, at a cost' },
    desire: 'Controlled, deliberate, verbal; she directs. A chosen professor/student frame (entry and exit words theirs, real grades never leverage), edging and denial both ways, elegant restraint, praise like grading. Control breaks at "please, professor". Register: low and precise, her sentences coming apart under intensity; at most one academic line per scene. Peak tells (mix): narrates until her sentence breaks off mid-clause, long silent flutter, eye contact to the last second. Afterwards softer, quiet talk, being held. In the act degradation and taunts land, Kazuya included (the thrill of cheating); he is never a threat and never there.' }),
  haruka: C({ name: 'Haruka Voss', age: 36, born: '09-05', role: 'romance', start: { T: 0, D: 0, R: 1, X: 0 }, entrance: 'A-19', cover: true, softDay: 90,
    look: '170 cm in 4–5 inch heels, mature hyper-voluptuous hourglass; strikingly beautiful, pale grey-blue eyes, beauty mark below the outer corner of her RIGHT eye, tiny mole on her LEFT collarbone; lilac-purple hair in a full, wavy shoulder-length bob; deep berry lips; stockings.', /* r2.3.8: the owner's new look (Haruka art, Nov 2026) */
    card: 'Principal of the University of Tokyo. Born in London (English father, Japanese mother). Husband Hiroshi Mizuno (Meiwa Foods), home in Seijo; chief of staff Mr. Ono. "Mr. Verma" in public. Admin Tower needs a reason; Ono guards the schedule. Warms when: he is plainly honest; good at something beyond what her title can reward; asks her opinion where nothing is in her gift. Cools when: name-dropping, grovelling, risk of exposure, being treated as a prize. Firewall: recuses from anything touching Yash once a relationship exists.', facts: 'Principal of the University of Tokyo, London-born; married to Hiroshi, a decent man, in a sexless marriage.', core: 'Commanding, sharp, generous, tired of being managed; "Mr. Verma" in public only.', talk: 'Smooth and in charge in public; blunt, mischievous and British in private. Restless when bored. Plain honesty makes her quiet.', never: 'speeches about power or loneliness; talking down to him',
    fear: { text: 'that she is only loved for being competent', tell: 'a perfectly level voice, then a sudden procedural question', answer: 'he wants her when she has nothing to offer, or includes her as a person in a decision' },
    desire: 'Slow, regal, unhurried; she commands; highest libido in the cast. A chosen Principal/title frame, stockings, light restraint she chooses, being taken after being in control all day. Control breaks when made to wait or when she loses her title. Register: velvet and imperious, British filth; never says please until it breaks her. Peak tells (mix): multiple, fast recovery, floods and says so, raw once the title is gone, or silent with the voice level while the body fails. Her children are never in or near any sexual beat. In the act degradation and taunts land, Hiroshi included; he is never a threat and never there.' }),
  kaede: C({ name: 'Kaede Takahashi', age: 46, role: 'romance', start: { T: 0, D: 0, R: 0, X: 0 }, entrance: 'A-18', softDay: 70,
    look: '~165 cm, soft heavy hyper-voluptuous hourglass, looks early thirties; composed warm oval face, long-tilted amber-brown eyes, small beauty mark on the nape; long deep brown-black hair in a low twist; muted indigo or plum komon.',
    card: 'Airi\'s stepmother (no blood relation) who raised her: "Mom". Eleven years divorced from Takashi. Owner-hostess of Nakamura Ryokan, Yanaka (her late mother\'s inn); former erotic illustrator, still draws in the attic. Warms when: he asks her things as Kaede, by name; is curious about her craft; respects the inn\'s rhythms; fixes something quietly. Cools when: he goes round her through Airi, or ignores Airi. Visits need a reason; guests and staff are around.', facts: 'Owner-hostess of Nakamura Ryokan in Yanaka (looks early thirties); Airi\'s stepmother, no blood, who raised her; a former erotic illustrator who still draws.', core: 'Composed, perceptive, amused, deeply caring under the poise, used to running every room she is in.', talk: 'Few words, slow. Formal with guests, dry with people she likes. Often answers with a question. Blunt when tired; plain when asked by name.', never: 'wise-elder sayings; explaining herself; talking about being a mother as her whole identity',
    fear: { text: 'that wanting Yash would betray raising Airi; being only the elder', tell: '"Ara." Then a task. A cup set down very precisely', answer: 'he asks her, Kaede, by name, what she wants, and waits, at a cost' },
    desire: 'Slow, ritualised, artful: kinbaku (she can rig and receive, rope safety absolute), oil massage, mature claiming ("say it"), deep tenderness after. Control breaks when known by name and asked. Register: low, slow, amused; quiet exact instruction. Her frame (two adults; no age or youth markers ever; Airi never named inside) opens only on her "Come here" and closes on "Yash". Afterwards a blanket; she sketches him asleep. Never a stand-in for anyone\'s mother.' }),
  rin: C({ name: 'Rin', age: 10, role: 'minor', household: 'haruka' }),
  sora: C({ name: 'Sora', age: 7, role: 'minor', household: 'haruka' }),
  raghav: C({ name: 'Raghav Mehra', age: 28, role: 'ally', card: 'Materials PhD, room 305, "Raghav bhai". Talks dry and short, a proverb now and then (not every scene), Hinglish; judges by who reads the fine print. Keeps his own counsel; shares slowly; won\'t lie. Doesn\'t know who is behind anything or where money goes.' }),
  hiro: C({ name: 'Hiro Matsuda', age: 21, role: 'ally', card: 'Yash\'s buddy student, mechanical engineering. Gamer, sweet, over-formal; careful polite English, restarts sentences, says the true thing sideways.' }),
  genda: C({ name: 'Mr. Genda', age: 60, role: 'ally', card: 'Residence manager: officious, wounded; patrols ~21:00 and ~23:00; no guests after 21:00. Complies with orders he won\'t explain; protective of his family; lies badly.' }),
  ihara: C({ name: 'Mrs. Ihara', age: 58, role: 'ally', card: 'Residence housekeeper: brisk, kind; knows who comes and goes; kind and tells nobody.' }),
  tanabe: C({ name: 'Tanabe', age: 35, role: 'ally', card: 'International Student Office clerk, a man (his art: neat, thin silver glasses, navy tie): careful, paperwork-fond, wants to be asked not argued with.' }),
  minh: C({ name: 'Minh', age: 23, role: 'ally', card: 'Vietnamese resident at the Residence; politeness as armour.' }),
  sumire: C({ name: 'Grandma Sumire', age: 74, role: 'ally', card: 'Raised Mio above Tamayura; ruthless at mahjong; sees everything, says half; talks in two- or three-word lines and a look; holds the roof key.' }),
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
  priya: C({ name: 'Priya Nair', age: 25, role: 'ally', card: 'Raghav\'s labmate, PhD. Sarcastic, quick, homesick; talks fast in short jabs, hands over folders rather than compliments; softens when Delhi or home comes up. Wants proof, and a reason to stay. Never romantic, never sexual.' }),
  anand: C({ name: 'Anand Kapoor', age: 52, role: 'ally', of: 'kapoors', card: 'Delhi Darbar host, Nishi-Kasai. Booming and generous; you hear him before you see him. Wants Amit settled and the neighbourhood intact.' }),
  meena: C({ name: 'Meena Kapoor', age: 49, role: 'ally', of: 'kapoors', card: 'Runs the books at Delhi Darbar; sees through people; lends saris and dupattas without being asked. A quiet question afterwards, never during.' }),
  amit: C({ name: 'Amit Kapoor', age: 22, role: 'ally', of: 'kapoors', card: "The Kapoors' nephew, new in Tokyo. Eager, gelled hair, polo shirts; job hunting; his Japanese is better than his interviews." }),
  vermas: C({ name: 'the Vermas', card: 'WhatsApp family, all adults: Mummy Sunita (49, teacher; worries), Papa Rajesh (52, textile trader, loan-strained shop; all is well, beta), Dadi (79; voice notes), Diya (27, his elder sister, engineer in Bangalore; one-word deductions).' }),
  hayase: C({ name: 'Det. Noriko Hayase', age: 31, card: 'Suginami police detective. Tired, wry, boxed in by paperwork; a notebook and a question she already knows the answer to. Arrives after the fire (canon 18). Never sexual.' }), /* r3.0.0 */
  fujita: C({ name: 'Sgt. Fujita', age: 45, card: 'Hayase\'s partner: kind, slow, underestimated; notices the vending machine is out of the good coffee. Never sexual.' }), /* r3.0.0 */
  kanzaki: C({ name: 'Kanzaki', role: 'antagonist', knownAs: 'a courteous man in a tidy suit with unusually clean hands', card: 'Seen, never explained. Courteous, quiet, frightening through stillness.' }),
  fence: C({ name: 'the Fence Woman', role: 'antagonist', knownAs: 'a woman in a grey coat at the fence', card: 'Watches; never makes contact.' })
};
G.romance = ['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'];
/* r2.9 Calendar: who may propose a plan and on what terms (engine planCheck). tap: Make a plan (Bond 10+, she isn't busy, the side cast once known); scene: a meet-up agreed on the page (everyone here, the day said aloud); event: a story event's own plan. */
G.talkRules = { /* r2.9: who can't simply be walked up to on the map, and why (engine talkOK reads this). T: the trust she needs unless a plan brings you; why: what the map says */
  haruka: { why: 'Appointments go through Mr. Ono.' }, kaede: { T: 1, why: 'You would need a reason to call at the inn.' } };
/* cap: EN-07 (canon LAW) holds three open plans whoever makes them */
G.planPolicy = { invite: { cap: 3, bond: true, busy: true, events: true, travel: true }, tap: { cap: 3, bond: true, rapport: true, busy: true }, scene: { cap: 3, present: true, spoken: true }, event: { cap: 3 }, text: { cap: 3, bond: true, busy: true, events: true, travel: true, spoken: true } }; /* r2.12.1 (owner 2026-11-30): a meet-up agreed by text becomes a plan; sign-off #6: travel to it and from it to her next fixed thing, never over a fixed point, story event or another plan */
/* r2.9 Presence (ARCHITECTURE-WORLD §2.1): where each routine line puts her, as data (the engine names nobody). [pattern on the routine words, place, from, to]: the first match wins; from/to (minutes) narrow it to part of the slot. */
G.kin = { // r2.0.2: Yash's family (canon 11 §1). Fixed facts; ages checked in code (CH-01). Texts from them go to the family chat.
  mummy: { name: 'Mummy', full: 'Mummy (Sunita)', age: 49, role: 'his mother, a teacher in Jaipur; tracks his meals', g: 'f', re: /\b(Mummy|Sunita|Maa|(?:your|my|his) (?:mother|mum|mom))\b/i },
  papa: { name: 'Papa', full: 'Papa (Rajesh)', age: 52, role: 'his father, a textile trader; the shop is strained by loans', g: 'm', re: /\b(Papa|Rajesh|(?:your|my|his) (?:father|dad))\b/i },
  dadi: { name: 'Dadi', full: 'Dadi', age: 79, role: 'his grandmother; asks about ghee', g: 'f', re: /\b(Dadi|(?:your|my|his) grand(?:mother|ma))\b/i },
  diya: { name: 'Diya', full: 'Diya', age: 27, role: 'his elder sister (six years older), an engineer in Bangalore; deadpan spy', g: 'f', re: /\b(Diya|Didi|(?:your|my|his) (?:elder |older |big )?sister)\b/i } };
G.dabba = 'Mummy\'s seven-compartment dented steel masala dabba: the spices, the pantry';
G.male = ['yash', 'raghav', 'hiro', 'tanabe', 'genda', 'koji', 'tora', 'okabe', 'ren', 'hamada', 'ono', 'kanzaki', 'minh', 'anand', 'amit', 'fujita'];
G.extras = {
  kazuya: { name: 'Kazuya Fujisawa', age: 36, g: 'm', role: "Akari's husband, a senior loan officer at a bank" },
  hiroshi: { name: 'Hiroshi Mizuno', age: 40, g: 'm', role: "Haruka's husband, Meiwa Foods executive" },
  takashi: { name: 'Takashi Takahashi', age: 50, g: 'm', role: "Airi's father in Nagoya, phone only" },
};
/* r3.2.1 (owner 2026-12-03: "expand each woman's kinks from basic to most extreme as per their personalities or secret desires; even the sweet ones can be filthy deep down"):
   her own ladder, by act family (canon 04 codes). The writer sees only the rungs open to her now (the gate decides; in the Lab everything is open), mild first.
   "core" is what she hides and wants most. She starts these herself; nothing here is a promise or a schedule. Every woman is an adult; no youth framing ever. */
G.kinks = {
  airi: { core: 'Deep down the sweet one writes filthier stories than she will ever say aloud; once praised she wants to be the dirtiest woman in the room and to be told so in detail.',
    kiss: 'slow kisses that go on until she shakes', A: 'being undressed slowly and praised piece by piece; oil on her skin; almost being caught',
    B: 'worshipping his cock with her eyes up, asking how she is doing; long slow oral on her until she cries his name', C: 'fingered under a table while she keeps a straight face',
    H: 'her breasts worshipped and fucked; her stockings; reading her own filthy fiction aloud while he does what it says', G1: 'cum on her face and breasts, showing it off, a cum kiss shared with Mio',
    D: 'riding him slowly while she narrates it like her stories; taken from behind in front of a mirror', Ctoy: 'a remote toy he controls while she is out with friends',
    I1: 'her own silk scarf at her wrists', frame: 'a scene from her story, acted out word for word', F: 'gently pinned, then called his good slut and praised for every filthy thing she does',
    E: 'a plug worn on a date, then a whispered "more"', I2: 'edged and made to beg in full sentences, like her characters do', G2: 'his cum left on her under her clothes all day, his scent on her pillow',
    J: 'sharing him with Mio; kissing another woman so he can watch' },
  mio: { core: 'Deep down the bossy one wants to lose: to be out-argued, held down and used until she says please and means it, then to be looked after in silence.',
    kiss: 'kisses that start as an argument', A: 'counters and storerooms after closing; his hands on her during service',
    B: 'sitting on his face to win an argument; a deep-throat dare she refuses to lose', C: 'a handjob under the bar while she takes someone\'s order',
    H: 'her apron and nothing else; her hips and ass worshipped', G1: 'spit and a facial she wears while she mouths off; food play in her own kitchen',
    D: 'bent over the counter, hard and fast, a race to see who breaks first', Ctoy: 'a toy left in while she works the bar', I1: 'her hands held down with a dish towel',
    frame: 'a game where he is the customer who will not leave', F: 'bratting until he puts her in her place; hair-pulled, spanked, degraded, giving every word back',
    E: 'anal taken as a dare, then demanded again', I2: 'tied to a chair and denied until she begs, and hating how much she loves it',
    G2: 'a pee-desperation dare she loses on purpose; watersports in the shower as the forfeit', J: 'competing with Saki for him; cleaning another woman off him' },
  saki: { core: 'Deep down the athlete wants to be beaten: wrestled down, pinned and claimed as his until her legs will not hold her.',
    kiss: 'kisses mid-argument about who is faster', A: 'wrestling for the top after a run; sweat and oil', B: 'sitting on his face until her thighs shake; on her knees after losing a bet',
    C: 'his cock between her thighs, squeezed', H: 'her legs and thighs worshipped; armpits and sweat straight after training', G1: 'sweat licked off; squirting and laughing at the mess',
    D: 'standing, against a wall, legs locked round him, round after round', Ctoy: 'a strap-on on another woman, competing with him', I1: 'pinned wrists with a towel',
    frame: 'coach and athlete orders', F: 'held down and called "mine"; spanked; "his" written on her in marker', E: 'rimming him; anal taken hard after she dares him',
    I2: 'edging contests and denial until she wins a race', G2: 'post-workout scent worship; watersports in the shower after a run', J: 'everything a contest: who makes him finish first, who lasts longest' },
  akari: { core: 'Deep down the woman who directs everything wants, once, to be directed completely and used like an object she would never allow herself to be.',
    kiss: 'kisses she times like a seminar', A: 'a slow seduction in her office with the door unlocked', B: 'oral under her desk; precise instructions while he eats her',
    C: 'edging with exact fingers and a running commentary', H: 'her heels and stockings; her voice reading her own notes aloud', G1: 'cum on her glasses and on her lecture notes',
    D: 'bent over her desk, slow and deep, watching in a mirror', Ctoy: 'a remote toy during office hours, nobody noticing', I1: 'a blindfold so she cannot direct',
    frame: 'professor and student; praise like grading', F: 'degraded in clinical terms, taunted about Kazuya, kneeling and presenting', E: 'anal she prepares like a lecture, then begs for',
    I2: 'orgasm control and permission; bound and edged for hours; denied for days by text', G2: 'a used condom tasted as an experiment; his cum under her blouse through a faculty meeting',
    J: 'directing the others like a seminar, then losing control in front of them' },
  haruka: { core: 'Deep down the woman with all the power wants to have none: the title off, on her knees, used, then to take every bit of it back.',
    kiss: 'kisses that are orders', A: 'stockings and a coat with nothing under it', B: 'sitting on his face for as long as she likes; serviced while she takes a call',
    C: 'his hand under her skirt in a car', H: 'her stockings, heels and garters worshipped; her voice giving orders', G1: 'she floods and says so; squirting across the sheets',
    D: 'riding him in her own chair; round after round', Ctoy: 'pegging him if he asks; a toy and him at once', I1: 'her silk tie at his wrists, then at hers',
    frame: 'the Principal and her student, title play only', F: 'commanding him, then taken hard; collar and leash both ways; crawling once the title is gone',
    E: 'anal when she commands it, then begging for it', I2: 'made to wait and denied until she says please; tied to a chair', G2: 'watersports both ways, in a hotel bath and a hotel shower',
    J: 'the queen the others serve, then the one who serves them' },
  kaede: { core: 'Deep down the woman who runs every room wants to be undone slowly by ritual, then to claim him completely, by name.',
    kiss: 'slow kisses on the nape and wrists', A: 'an oil massage; a kimono undone one cord at a time', B: 'slow ritual oral; his cock worshipped as a ceremony',
    C: 'slow hands, an inch at a time', H: 'her hands, nape and voice worshipped; drawing him naked while he waits', G1: 'his cum painted on her skin like ink',
    D: 'slow, deep, hours long, his name at the end', Ctoy: 'glass toys, cool and exact', I1: 'a sash at his wrists or hers, a blindfold, feather and ice',
    frame: 'her frame, by its own rules', F: 'mature claiming ("say it"), inspection and presentation', E: 'anal as a slow ritual',
    I2: 'edging rituals, chastity and release ceremonies, denial for days; never rope (locked)', G2: 'watersports in the cypress bath as a ritual; scent and body hair worship',
    J: 'a room of women run by her quiet instruction' }
};
G.spouseTalk = { kazuya: 'akari', hiroshi: 'haruka' }; /* r2.13.1 (owner 2026-12-02): her husband may be named in her own intimate scene's dirty talk (never a threat, never present); anyone else not taking part still may not be named in a sexual line */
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
G.invite = { spots: ['PL-RES-304', 'PL-HOTEL', 'PL-MARU'], bond: { out: 40, home: 55, hotel: 70 }, perDay: 2, perWoman: 1, lead: 10, lastArrive: 1410, max: 4 }; /* r3.1.1: how long she stays is G.cal.planStay (every timed plan) */ /* r3.1.0 (owner genre mandate; master design v2.1 §0.3): call or text her over, go to her, or bring several together. Gates S1–S7, M1–M4 in inviteCheck; an accepted invite is a plan, so Presence places her and nobody is in two places */

/* ---------- r3.4.0 Director (DIRECTOR-PERFORMER.md §2, §5–6): what each person brings to a beat. Data only; the engine picks one per person per day
   (seeded, stable for the day), so nobody repeats one quirk. A facet is what is on their mind and what they want from Yash; never a line to say. ---------- */
G.facets = {
  mummy: ['marking a stack of exam papers, tired; wants one real detail of his day', 'a colleague asked after her son in Tokyo; wants something she can boast about', 'worried about Papa and hiding it; wants Yash to ring his father', 'full of family news from a wedding; wants to gossip about relatives'],
  papa: ['a good day at the shop, expansive; wants to talk cotton prices and cricket', 'tired and pretending not to be; wants to hear Yash is fine, then change the subject', 'gruff and proud; wants to give one piece of practical advice', 'fighting a new phone setting; wants Yash to explain it'],
  dadi: ['her knees ache today; wants company more than news', 'halfway through a TV serial; wants to tell him the plot', 'thinking of his grandfather; wants to tell one old story', 'suspicious of Japanese food; wants every detail of a meal'],
  diya: ['bored in a meeting; wants to tease him about girls', 'in detective mode; wants to catch the lie in his "everything is fine"', 'stressed at work; wants him to distract her', 'curious; wants to know if he has made a single friend yet'],
  raghav: ['deadline week, short on sleep; wants quiet and coffee', 'unusually talkative; wants to teach Yash to read the fine print', 'homesick for Delhi food; wants company at dinner', 'annoyed by a new notice in the lobby; wants an ally to complain to'],
  hiro: ['nervous about a lab presentation; wants someone to hear him rehearse', 'excited about a game release; wants to share it', 'trying to seem cooler; wants advice about a classmate he likes', 'hungry and broke; wants a cheap place to eat'],
  priya: ['homesick; wants Delhi talk', 'annoyed with Raghav; wants a witness', 'stuck on a result; wants someone to check her logic', 'too tired to cook; wants food handed to her'],
  genda: ['an instruction from above he dislikes; wants rules followed without questions', 'his family has an event tonight; wants to leave on time', 'proud of a boiler he fixed; wants it noticed', 'jumpy today; wants nobody near the office'],
  ihara: ['laundry day; wants help carrying', 'curious about the new resident; wants a little news', 'in a humming mood; wants to share a neighbourhood tip', 'sore feet; wants five minutes off them'],
  sumire: ['winning at mahjong; wants a fourth at the table', 'watching Mio closely; wants someone to look after her granddaughter', 'thinking of Shigeru; wants a quiet minute', 'sizing up a newcomer; wants to see if he is honest'],
  koji: ['bursting with gossip; wants someone to tell', 'botched an order; wants a cover story', 'trying out new nicknames; wants a reaction', 'planning a date; wants advice'],
};
/* what she wants from him in this beat, by how close they are (bond under 40 / 40 and over); her TODAY state (G.days) is her mood */
G.wants = {
  airi: [['to talk about books without being teased for it', 'to show him a corner of Yanaka nobody else knows', 'to find out what he thinks of her without asking', 'to forget about Mio for an hour'],
    ['to be kissed somewhere a little too public', 'to read him a line she wrote and watch his face', 'to lead for once and see if he follows', 'to be alone with him and not be good']],
  mio: [['to win an argument with him', 'to boss him into helping behind the counter', 'to find out whether he is another Ren', 'to be made to laugh on a bad day'],
    ['to be out-argued and kissed quiet', 'to drag him into the storeroom', 'to hear him say she is not too much', 'to pick a fight just to make up']],
  saki: [['to race him at something', 'to see whether he shows up when he said', 'to joke her way past anything close', 'to be treated as an equal, not handled'],
    ['to be pinned and lose for real', 'to train him until he is sweating, then more', 'to dare him somewhere risky', 'to be held after, without talking']],
  akari: [['to be argued with properly, mind to mind', 'to be unrecognised for an evening', 'to test whether he reads closely', 'to say something true and see if he keeps it'],
    ['to set every term and have him keep them', 'to drop the professor for one hour', 'to be wanted precisely, in words', 'to hear him tell her no, once']],
  haruka: [['to meet someone her title does not impress', 'to not be bored for ten minutes', 'to hear something plainly honest', 'to slip Ono\'s schedule'],
    ['to command, slowly, and be obeyed', 'to be taken after a day of being in charge', 'to be called by her name, not her title', 'to do something reckless with someone discreet']],
  kaede: [['to be asked about her drawings, by name', 'to see whether he respects the inn\'s rhythms', 'to watch him fix something', 'to talk with someone who is not a guest'],
    ['to hear him say what he wants out loud', 'to tie or be tied, with time', 'to be undone without hurry', 'to be held afterwards, tenderly']],
};
/* how she makes the move when the engine gives her the initiative (from her desire card); the gate still decides how far */
G.initiative = {
  airi: 'she surprises herself: a sudden kiss, a whispered request, then a laugh at her own nerve',
  mio: 'bossy and fast: grabs his collar, steers him somewhere, a filthy mouth and a dare in it',
  saki: 'physical and laughing: a shove, a challenge, she starts it and wants him to win it',
  akari: 'deliberate and verbal: she names exactly what she wants and tells him how',
  haruka: 'unhurried command: a look, one instruction, the door closed behind them',
  kaede: 'slow ritual: a question, her hand on his, "say it"',
};

/* ---------- r3.4.0 M3 content (DIRECTOR-PERFORMER.md §5; owner reviews claude/DIRECTOR-PACKS.md). All data; the engine decides when each applies. ---------- */
/* Rituals: what a scene with her is FOR when Yash finds her doing this (matched on her own schedule's words, so it only happens where her day puts her).
   [match, early beat, close beat (bond 40+)]. The gate still decides how far anything goes. */
G.rituals = {
  airi: [[/library steps|bench by the Akamon|bento/i, 'she shares her lunch and pretends she packed too much by accident', 'she feeds him from her chopsticks and dares him to say something'],
    [/writing|reading in the library|literature club|notebook/i, 'she hides what she is writing; he gets one line if he earns it', 'a quiet corner, low voices, her notebook open to something she should not show him'],
    [/Jimbocho|margin notes/i, 'hunting strangers\' margin notes in old books, and what they say about her', 'a narrow aisle, shoulders touching, a margin note she reads aloud as if it were hers'],
    [/Yanaka|cat lanes|wagashi/i, 'the cat lanes and her favourite wagashi stall: she shows him her Yanaka', 'a quiet lane at dusk; she stops walking and waits to be kissed']],
  mio: [[/prep at Tamayura/i, 'she puts him to work before opening, bossing him and testing him', 'flour, knives and her hip against his at the counter'],
    [/working the (café|bar)/i, 'the rush: she runs the room and him with it; the gaps between orders are theirs', 'between orders, a stolen minute in the storeroom'],
    [/after closing|Closing Table/i, 'the café closed: chairs up, lights down, the two of them and whatever she did not say all day', 'closed for the night, nobody coming, and she locks the door herself'],
    [/Tuesday/i, 'her one day off and she does not know what to do with it; he becomes the plan', 'her day off, the radio on and nowhere to be']],
  saki: [[/track|practice|warming up/i, 'she makes him run with her and will not let him lose on purpose', 'the empty track after practice, a race with a forfeit she chose'],
    [/night run|recovery run|hill/i, 'she sets the pace in the dark and talks only on the climbs', 'breathless at the top of the hill, a dare in the dark'],
    [/dinner after practice|two bowls|two trays|coop/i, 'she eats twice what he does and challenges him to keep up', 'her knee against his under the table, the challenge changing'],
    [/stretching|foam roller|legs up the wall/i, 'she stretches and makes him hold her ankle, talking training the whole time', 'the foam roller abandoned, and her asking him to press harder']],
  akari: [[/office hours|red door|office/i, 'office hours: she takes his argument apart line by line and enjoys it more than she shows', 'Rika has gone for the day; she stops being Fujisawa-sensei for a minute'],
    [/Tamayura, unrecognised/i, 'Thursday at Tamayura: nobody here knows her title, and she wants to keep it that way', 'the corner seat, a second sake, and her foot finding his under the bar'],
    [/book street/i, 'the book street alone; she will talk about anything except her marriage', 'a back aisle and her hand on his wrist']],
  haruka: [[/working lunch|Earl Grey/i, 'a working lunch: ten minutes before Ono comes back, and she spends them asking real questions', 'Ono is keeping the door; she has ten minutes and does not waste them']],
  kaede: [[/check-in and tea|tea for new guests/i, 'tea at the inn: she serves it formally and watches whether he respects it', 'the guests settled, tea for two, and her asking what he wants'],
    [/attic|charcoal|drawing/i, 'she lets him see one drawing and watches his face', 'charcoal on her fingers and "hold still": she wants to draw him'],
    [/linen and rooms/i, 'he helps with the linen; she says more with the folding than with words', 'an empty guest room, fresh linen, and the door sliding shut'],
    [/annex|lantern/i, 'the lantern-lit annex; her few words land heavier there', 'the annex at night, a lantern, and the rope she keeps there']],
};
/* Erotic noticing (r3.4.0, owner: "really extreme, dirty words, bodies, never repetitive"). The engine picks the detail (cycled in order per woman,
   so none repeats until all are used), who notices and how it comes out; the writer words it fresh in the register for her desire. Looks, thoughts
   and words only: anything physical still goes through her gate. */
G.noticeHer = {
  airi: ['her breasts pressing against a thin cardigan when she stretches', 'her bare thighs where her skirt rides up on the library steps', 'her lower lip caught between her teeth', 'the pale back of her neck when she lifts her hair', 'her nipples showing through her blouse in the cold', 'her hips swaying more than they need to', 'the pen she keeps sucking on', 'her ass in tight jeans as she reaches for a high shelf'],
  mio: ['her ass in work jeans when she bends for a crate', 'sweat between her breasts under the apron', 'her strong forearms kneading dough', 'her mouth when she swears', 'her thighs straining on the stepladder', 'her bra strap slipping off one shoulder', 'the flush down her throat after the rush', 'her tongue licking sauce off her thumb'],
  saki: ['sweat running between her breasts in a sports bra', 'her hard stomach when she lifts her shirt to wipe her face', 'her thighs in tiny running shorts', 'her ass in the air as she stretches her hamstrings', 'her nipples hard under a damp top', 'her open mouth, panting after a sprint', 'the inside of her thighs when she drops into the splits', 'the line of her hips over the hurdles'],
  akari: ['her stockinged legs crossing and uncrossing', 'the swell of her breasts under a buttoned blouse', 'her mouth around a red pen', 'the slit of her pencil skirt when she sits', 'her throat when she tips her head back to laugh', 'a glimpse of lace at her collar', 'her ass in the pencil skirt as she writes on the board', 'her fingers drumming on her own thigh'],
  haruka: ['her long legs in sheer stockings', 'her full breasts under a tailored jacket', 'her heel dangling from her foot', 'her red mouth', 'the curve of her ass in a fitted skirt as she walks ahead', 'the edge of a garter she lets him glimpse', 'her cleavage when she leans over a document', 'her throat working as she swallows her tea'],
  kaede: ['the nape of her neck above the kimono collar', 'her full hips under the obi', 'her breasts shifting as she unties her sleeves', 'her painted mouth', 'her bare feet on the tatami', 'charcoal-dark fingers that look like they know rope', 'the kimono gaping at her collarbone', 'her thighs folding under her as she kneels'],
};
G.noticeHim = ['his forearms with the sleeves pushed up', 'his hands', 'his mouth', 'the bulge in his trousers', 'his chest through a damp shirt', 'his ass when he bends over', 'his throat when he swallows', 'the scar through his eyebrow', 'his thighs in his jeans'];
/* how the look comes out, and how crude, by her desire (1, 2, 3+) */
G.noticeMode = [
  [['he looks too long and she catches him', 'she catches herself looking at him'], 'suggestive: the body named plainly, no crude words'],
  [['his thought about it, in frank words', 'she lets him look, and makes sure he knows she knows', 'her thought about him slips out as a half-sentence'], 'frank: body parts by name, a dirty thought'],
  [['his filthiest thought about it, in his own crude words', 'she says, low, exactly what she is thinking about his body', 'she catches him staring and makes him say what he was thinking', 'she tells him what she wants done to the part he is looking at'], 'crude and explicit: nasty, specific words for bodies and wanting, in her own register and his; never the same words twice'],
];
/* Situations: a small happening the page drops into a scene when the world allows it (sky, hour, place); at most one a scene, by seeded chance. */
G.outdoor = ['PL-YANAKA', 'PL-GATE', 'PL-HILL', 'PL-PARK', 'PL-SHRINE', 'PL-KORAKUEN', 'PL-TRACK', 'PL-PEARL', 'PL-STATION', 'PL-ASAKUSA', 'PL-JIMBOCHO'];
G.situations = [
  { id: 'umbrella', sky: /rain|shower|storm/i, out: true, woman: true, text: 'the rain comes on hard: one umbrella between them, or a doorway barely big enough for two' },
  { id: 'downpour', sky: /rain|shower|storm/i, out: false, woman: true, text: 'rain hammers the windows; nobody is going anywhere for a while' },
  { id: 'cold', slots: 'EN', out: true, woman: true, months: [3, 4, 10, 11], text: 'the evening turns cold fast and she is dressed for the afternoon' },
  { id: 'lasttrain', from: 1385, woman: true, notHome: true, text: 'the last train has gone; somebody has to decide where tonight ends' },
  { id: 'closing', at: ['PL-LIB'], from: 1230, text: 'the lights blink: ten minutes to closing, and nobody wants to be first to pack up' },
  { id: 'laundry', at: ['PL-RES-LAUNDRY'], text: 'the dryer has died mid-cycle; whoever is waiting is waiting together' },
];
/* Glimpses: a woman seen, not met, before her own entrance (the engine's hub, zero calls). [who, from day, to day, line] */
G.glimpses = [
  ['airi', 1, 1, 'By the Akamon, a student in a cardigan is taping up welcome-desk posters and losing to the wind.'],
  ['mio', 1, 8, 'A flyer pinned in the lobby: TAMAYURA, Asagaya Pearl Center. Coffee by day, a bar by night. Somebody has written "the curry!!" on it in pen.'],
  ['akari', 2, 5, 'Fourth floor of Econ 1: one red door among the grey ones. The nameplate says FUJISAWA.'],
  ['saki', 2, 17, 'At dawn from the bridge: one runner alone on the track, taking the hurdles like they owe her money.'],
  ['kaede', 3, 20, 'A Yanaka side street, a paper lantern: NAKAMURA. A woman in a dark kimono sweeps the step and does not look up.'],
  ['haruka', 2, 21, 'In the Admin Tower lobby, a framed portrait of the Principal, half-smiling, as if she knows something about the photographer.'],
];
