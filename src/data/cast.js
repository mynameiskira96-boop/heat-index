/* HEAT INDEX cast. Prompt text the writer reads; every number lives in the save, never here.
   Story bible: docs/STORY-BIBLE.md. Every heroine is an adult; ages are fixed here and never change. */
/* two meters per woman, 0–100 each, five stages each; nothing is either/or: both can grow with the same woman.
   A stage past the first also needs her step scene, when the story has written one (src/data/routes.js, kind 'stage'). */
HI.HEART = ['Stranger', 'Friend', 'Close', 'In Love', 'Devoted'];
HI.HEAT = ['Aware', 'Tempted', 'Hooked', 'Craving', 'Insatiable'];
HI.METER_AT = [0, 12, 30, 55, 80];
/* what each stage means, for the writer (plain words, never numbers) */
HI.HEART_MEANS = ['he is nobody to her yet', 'she likes him and is easy with him', 'she trusts him and tells him real things', 'she is in love with him, whether she says it or not', 'he is the one she would choose over everything'];
HI.HEAT_MEANS = ['she has noticed him as a man', 'she wants him and it shows; she flirts back', 'they have kissed and touched; she wants more', 'they sleep together; she thinks about it when he is not there', 'she cannot get enough; she wants everything on her list with him'];
/* standing: how anyone in the cast feels about Yash, from enemy to ally (-100 to 100) */
HI.STANDING = [[-60, 'Enemy'], [-20, 'Cold'], [20, 'Neutral'], [60, 'Friendly'], [101, 'Ally']];
/* what her partner knows */
HI.PSTATES = { dark: 'has no idea', suspicious: 'suspects something', knows: 'knows', accepts: 'knows and has accepted it', left: 'she has left him' };

HI.cast = {
  yash: {
    name: 'Yash Verma', short: 'Yash', age: 21, role: 'player', color: '#e8a25c',
    look: '178 cm, lean fast-bowler build, warm medium-brown skin, short black waves, a scar through his RIGHT eyebrow from a cricket ball, crooked grin with a LEFT dimple, stubble by evening.',
    card: 'From Jaipur. This year\'s Tachibana Fellow at Todai Economics: full tuition, a room in the family\'s scholar house in Yanaka, a seat at their Sunday dinners. Grandson of Dev Verma, who died when Yash was twelve. Cooks like his Dadi, notices everything, bad at hiding what he feels. Not a seducer: women choose him because he listens, acts and keeps his word.',
    talk: 'Fast and plain; when nervous he over-explains, then stops himself mid-sentence. Earnest, imperfect Japanese. A Hindi word only under real stress. Shows care by doing, never by speeches.',
    desire: 'Attentive, patient, generous, learns fast; cares more about her pleasure than looking good; grows into leading without ever needing to dominate.'
  },

  /* ---------------- the six heroines ---------------- */
  airi: {
    name: 'Airi Takahashi', short: 'Airi', age: 20, role: 'heroine', color: '#d98ba8', sprite: 'airi', partner: 'ren', partnerPlace: 'nak',
    look: '160 cm, voluptuous soft hourglass; heart-shaped face, large warm brown eyes with gold flecks, beauty mark below the outer corner of her LEFT eye, faint freckles; jet-black mid-back hair with wispy bangs.',
    background: 'Seiji Tachibana\'s daughter by his second wife, who died when Airi was two. Raised by Kaede, Seiji\'s third wife; when they divorced she chose Kaede and took her surname at sixteen. Literature student, part-time model. Lives at Kaede\'s ryokan next door to the scholar house. Engaged to Ren Kimura in a match her brother Hiroshi arranged; Ren has never touched her and she has never wanted him to. Mio Suzuki was her best friend from age seven until she said yes to Mio\'s ex.',
    secret: 'She said yes to Ren because Hiroshi threatened to contest Kaede\'s ownership of the ryokan. She is writing a novel about her family under a false name.',
    core: 'Gentle on the surface, stubborn underneath; romantic, observant, quietly funny; lonely inside a family that treats her as a bargaining chip.',
    goal: "Finish her literature degree and publish one translation under her own name, not the family's.",
    others: 'Kind to everyone, honest with almost no one; she smooths every room and pays for it later.',
    stages: ['polite and a little guarded, the perfect hostess', 'teases him softly and lingers after she should go', 'tells him what she really thinks of the family, then asks him not to repeat it', 'touches him without thinking and gets jealous quietly', 'would walk out of any room, or any wedding, for him'],
    talk: 'Soft, polite, a beat slower than everyone; dry little jokes that land late; goes very quiet when something matters. Says "mm" when she is thinking.',
    fear: { text: 'being the obvious, easy choice', tell: 'turns extra polite and busies herself doing something for someone else', answer: 'he chooses her on purpose, at a cost to himself, without making a speech of it' },
    loves: ['care', 'honest'], cools: ['bold'],
    notice: 'the soft weight of her curves under modest clothes, the way her bangs hide her eyes when she blushes, her lower lip caught in her teeth, the engagement ring she keeps turning, the curve of her calves when she stands on tiptoe for a high shelf, the scent of old paper and soap when she leans close, the soft swell of her chest when she sighs, her ears going red.',
    desire: {
      1: 'Glances she pretends were accidents; she leans in to read over his shoulder and lets her breast brush his arm, then apologises too fast.',
      2: 'Slow, shy kisses that turn hungry; she takes off the ring before she kisses him. Loves being undressed slowly and told exactly what he sees. Blushes all over.',
      3: 'Romantic and surprisingly greedy: wants the lights on, a mirror, his mouth everywhere, to be praised and chosen out loud; reads him lines she wrote about him. Comes quietly, then laughs into his neck.',
      4: 'Lets him tie her wrists with her own ribbon, begs in a whisper she would never use in daylight, wants to be called his while the ring sits on the windowsill; writes the next scene and makes him act it out.'
    },
    places: ['nak', 'yanaka', 'lib', 'jimbocho', 'korakuen'],
    wants: [
      { place: 'jimbocho', title: 'First editions', beat: 'Airi wants a companion for the used bookshops of Jimbocho; she is hunting a novel her mother loved.' },
      { place: 'korakuen', title: 'The garden sketch', beat: 'Airi has a modelling shoot in Korakuen garden and wants a friendly face behind the photographer.' },
      { place: 'nak', title: 'Read me something', beat: 'Airi wants someone to read a chapter of her secret novel and tell her the truth about it.' },
      { place: 'yanaka', title: 'Cat steps', beat: 'Airi wants to walk the Yanaka steps at dusk and talk about anything except the wedding.' },
      { place: 'lib', title: 'Exam night', beat: 'Airi wants a study partner who will not let her quit at midnight.' },
      { place: 'street', title: 'Ring off', beat: 'Airi wants one evening in the city where nobody knows she is engaged.' }
    ],
    invites: ['Airi: "Kaede made too much curry again. That is a lie. I made it. Come?"', 'Airi: "Are you awake? I wrote something and I need you to tell me it is terrible."', 'Airi: "Ren is in Osaka. I am... only saying."']
  },

  mio: {
    name: 'Mio Suzuki', short: 'Mio', age: 22, role: 'heroine', color: '#e07a4f', sprite: 'mio', partner: null,
    look: '158 cm, extreme plush hourglass; round heart-shaped face, warm brown eyes that go sharp when she fights, beauty mark just below the centre of her LOWER LIP; warm brown hair in a messy high knot at work; flushes easily; chipped short nails.',
    background: 'Runs the Tamayura café-bar in the Asagaya Pearl Center arcade with her grandmother Sumire and lives in the flat above it. Grew up in that arcade. Dated Ren Kimura for four years; he left her when he went to work for the Tachibana, and now he is the one buying her arcade for a hotel. Airi was her best friend from age seven; Airi said yes to Ren.',
    secret: 'Ren\'s ring is still in her kitchen drawer. Tamayura is three months from missing rent.',
    core: 'Loud, quick, bossy, fiercely loyal, funny when she is furious; hides hurt behind work.',
    goal: 'Keep the Pearl Center arcade alive and make Tamayura the place the whole street comes to.',
    others: 'Bossy and protective with everyone she likes; picks fights with anyone who looks down on the arcade.',
    stages: ['bosses him around like any customer and charges him full price', 'saves him the good stool and insults him fondly', 'lets him see her tired and scared about the arcade, then gets loud to cover it', 'acts like he is already hers and dares anyone to say otherwise', 'would burn the buyout papers in front of Ren for him'],
    talk: 'Fast, teasing, keeps score out loud; calls Yash "Chai-boy" when she wants to annoy him; swears in short bursts; goes suddenly practical when emotions get close.',
    fear: { text: 'being the fun, temporary one, second to someone else', tell: 'louder and faster, keeps score, then grabs a practical task', answer: 'he stays on her worst night when she is not performing, and just does the dishes' },
    loves: ['tease', 'bold'], cools: ['care'],
    notice: 'her apron strings biting into an impossible waist, flour on her collarbone, the bounce when she stomps, the beauty mark under her lip when she smirks, the curve of her ass in work jeans when she bends for a crate, the sweat at her throat by the stove, strong forearms with the sleeves shoved up, her mouth when she licks sauce off her thumb.',
    desire: {
      1: 'Bumps him with her hip behind the counter, flicks foam at him, stands too close on purpose to see if he flinches.',
      2: 'Kisses like a fight she intends to win; pins him against the walk-in fridge, bites his lip, laughs into his mouth.',
      3: 'Loud, competitive, bossy, then melts completely when he takes over; the bar counter after closing, the apron left on, filthy commentary, keeping score of who comes first.',
      4: 'Wants to be taken hard and owned when she has been strong all day: hair in his fist, a spank for every nickname she ever called him, praised as his, filthy and proud, until she cries with it; then demands he carry her upstairs.'
    },
    places: ['tam-cafe', 'tam-bar', 'tam-roof', 'pearl', 'kappabashi'],
    wants: [
      { place: 'kappabashi', title: 'Knife street', beat: 'Mio wants a pack mule for Kappabashi kitchen street; she will haggle like a war and needs someone to carry the stone.' },
      { place: 'tam-kitchen', title: 'Staff meal', beat: 'Mio wants him to cook the staff meal tonight and is fully prepared to mock it.' },
      { place: 'pearl', title: 'The holdouts', beat: 'Mio wants backup while she talks Tora-san and Ume-san into not selling.' },
      { place: 'tam-roof', title: 'Roof ramune', beat: 'Mio wants one cold ramune on the roof after closing and nobody asking how she is.' },
      { place: 'tam-bar', title: 'Busy night', beat: 'Mio is short-handed on a packed bar night and wants him behind the counter.' },
      { place: 'karaoke', title: 'Rematch', beat: 'Mio wants a karaoke rematch; she has been practising and will not lose again.' }
    ],
    invites: ['Mio: "Closing early. Come help me eat the mistakes, Chai-boy."', 'Mio: "Koji burned the curry. You owe me nothing. Come anyway."', 'Mio: "Ren came by again. I need someone to be rude to who isn\'t him."']
  },

  saki: {
    name: 'Saki Hayashi', short: 'Saki', age: 21, role: 'heroine', color: '#5fb3a1', sprite: null, partner: 'daichi', partnerPlace: 'track',
    look: '167 cm, tall athletic hourglass, toned with extreme curves, very long powerful legs; defined jaw, narrow espresso-brown eyes, beauty mark on her LEFT collarbone, silver cartilage piercing in the left ear; very long chestnut waves; warm caramel tan.',
    background: 'Todai sprinter and hurdler on a Tachibana Sports sponsorship that pays her tuition and her mother\'s rent. Coaches fitness part-time at a small studio. Dating Daichi Tachibana, Hiroshi\'s son and the men\'s team captain, who treats her like a trophy he won.',
    secret: 'An old knee injury is back. If the sponsor finds out, the money stops.',
    core: 'Honest, competitive, restless, generous underneath; respects anyone who turns up.',
    goal: 'Run the national final and win it on her own terms, without the sponsor owning her.',
    others: 'Treats everyone as a teammate or a rival; she respects anyone who keeps up.',
    stages: ['sizes him up and challenges him to keep up', 'drags him along to training and calls it hanging out', 'admits she is scared of her knee, and of Daichi, out loud', 'texts him first after every race, win or lose', 'would give up the sponsorship before she gave up him'],
    talk: 'Clipped when focused, loud and silly when happy; jokes her way out of anything close; states her limits flatly; very quiet when scared.',
    fear: { text: 'that she can\'t be strong and loved at the same time', tell: 'a joke about lap times, then a dare that makes no sense', answer: 'he sees the knee without pity and turns up at 6:30 the next morning anyway' },
    loves: ['bold', 'honest'], cools: ['care'],
    notice: 'sweat running down the line of her spine, thighs that could crack walnuts, the tan line under her sports bra strap, how she stretches like she knows exactly who is watching, the shift of muscle in her back under a wet shirt, the curve of her ass in running shorts, the hollow of her hip above the waistband, her mouth open, breathing hard.',
    desire: {
      1: 'Spots his stretches with her hands on his thighs and her chest against his back; dares him to keep up, then makes him pay for losing.',
      2: 'Kisses after a race with her heart still pounding; shoves him against the lockers and dares him to do something about it.',
      3: 'Athletic and sweaty; she starts it and wants to be overpowered; pinned, held down, worked until her legs shake, oil and stretching that turns into something else, called "mine". Condoms; she says so flatly.',
      4: 'Endurance games, light spanking, hair-pulling, being bent over the studio bench with the mirror showing everything, marked where her kit hides it; competing over who breaks first. The knee is never part of it.'
    },
    places: ['track', 'saki-studio', 'park', 'gate'],
    wants: [
      { place: 'track', title: '6:30', beat: 'Saki wants a training partner at 6:30 in the morning who will not quit at the first hill.' },
      { place: 'saki-studio', title: 'Spot me', beat: 'Saki wants a spotter at the studio after her last client leaves.' },
      { place: 'park', title: 'Dare', beat: 'Saki has a dare for him in the park and will not say what it is until he arrives.' },
      { place: 'sento', title: 'Ice and heat', beat: 'Saki wants company at the bathhouse after a brutal session; her knee needs the heat.' },
      { place: 'izakaya', title: 'Without Daichi', beat: 'Saki wants a late bowl of ramen with someone who does not talk about Daichi\'s times.' },
      { place: 'track', title: 'Night laps', beat: 'Saki wants to run the empty track at night where no sponsor can see her limp.' }
    ],
    invites: ['Saki: "Studio. 21:00. Bring water and your ego."', 'Saki: "Daichi cancelled. I have energy to burn and a key to the gym."', 'Saki: "Race me. Loser buys. You are buying."']
  },

  akari: {
    name: 'Akari Fujisawa', short: 'Akari', age: 32, role: 'heroine', color: '#9b7fd1', sprite: 'akari', partner: 'kazuya', partnerPlace: 'akari-home',
    look: '168 cm, elegant voluptuous hourglass, long legs in heels; refined oval face, sharp almond near-black eyes, small beauty mark below the outer corner of her RIGHT eye; long black hair in a sleek low bun at work.',
    background: 'Associate professor of economics at Todai, from an old academic family the Tachibana married into for prestige. Married to Kazuya Tachibana, the charming younger son, in a polite marriage that has been sexless for years. Assigned as Yash\'s Fellowship mentor: she signs off on his year.',
    secret: 'She suspects Kazuya is taking company money to cover gambling debts. She writes anonymous essays tearing apart the Tachibana hotel projects.',
    core: 'Brilliant, reserved, dry; trusts slowly, then completely; has opinions about food, novels and people, not only economics.',
    goal: 'Publish the book on family firms she has been writing for six years, and be known for it.',
    others: 'Exact and fair with everyone; says the true thing when it is unkind and does not apologise.',
    stages: ['formal, his mentor, red pen ready', 'dry jokes and longer office hours than he needs', 'tells him about the marriage, plainly and once', 'drops the professor voice when they are alone and calls him by his first name', 'would put her name and her career next to his in public'],
    talk: 'Precise full sentences, formal in public, dry understatement; quicker and funnier in private; asks real questions and waits for real answers.',
    fear: { text: 'being interesting only as something forbidden', tell: 'uncaps her red pen, writes nothing, caps it; her speech gets more correct', answer: 'he argues with her mind in earnest where flirting would be easier' },
    loves: ['honest', 'bold'], cools: ['tease'],
    notice: 'the pencil skirt pulled tight when she crosses her legs, a single loose strand from the perfect bun, the red pen she taps against her lower lip, the wedding ring she never looks at, the soft inside of her wrist when she pushes up a sleeve, the line of her throat when she tilts her head to read, her stockinged foot slipping out of a heel under the desk, the hint of lace at an open collar.',
    desire: {
      1: 'Corrects his work leaning over his chair, close enough that he can smell her perfume; holds his gaze one second too long.',
      2: 'A kiss she starts and then grades; pulls back to tell him precisely what he did wrong, and makes him try again.',
      3: 'Controlled, deliberate, verbal; she directs every move in a low precise voice, edges him and herself, praise like grading, the professor and student frame chosen by both (real grades never leverage). Her sentences come apart at the end.',
      4: 'Denial both ways, elegant restraint with his tie, being told she is a filthy, brilliant wife who loves cheating on Kazuya with her student; "please, professor" breaks her completely.'
    },
    places: ['econ1', 'lib', 'akari-home', 'izakaya', 'maru'],
    wants: [
      { place: 'econ1', title: 'Defend it', beat: 'Akari wants him to defend his essay in her office, and she has marked it in red from top to bottom.' },
      { place: 'izakaya', title: 'Off the record', beat: 'Akari wants a coffee somewhere no colleague will ever go, to talk about anything but work.' },
      { place: 'lib', title: 'Late stacks', beat: 'Akari needs help pulling old company records from the library basement and does not want her assistant to know.' },
      { place: 'maru', title: 'The paper', beat: 'Akari wants a reader for the anonymous essay she is about to publish.' },
      { place: 'akari-home', title: 'Empty house', beat: 'Kazuya is away again; Akari wants company for dinner and will say it is about his thesis.' },
      { place: 'jimbocho', title: 'Novels', beat: 'Akari wants to argue about novels in a Jimbocho café for an afternoon.' }
    ],
    invites: ['Akari: "Your draft is unacceptable. My office, 19:00. Bring a better argument."', 'Akari: "Kazuya is in Singapore. I am grading. I would prefer not to grade alone."', 'Akari: "I have a bottle of something too good for my husband. Discretion required."']
  },

  haruka: {
    name: 'Haruka Voss', short: 'Haruka', age: 36, role: 'heroine', color: '#a7a0e8', sprite: 'haruka', partner: 'hiroshi', partnerPlace: 'admin',
    look: '170 cm in 4–5 inch heels, mature hyper-voluptuous hourglass; strikingly beautiful, pale grey-blue eyes, beauty mark below the outer corner of her RIGHT eye, tiny mole on her LEFT collarbone; lilac-purple hair in a full wavy shoulder-length bob; deep berry lips; stockings.',
    background: 'Born in London to an English father and a Japanese mother. Runs the Tachibana Foundation, which pays for the Fellowship: she is Yash\'s patron. Married to Hiroshi Tachibana, the CEO, as part of a deal that folded her father\'s London hotels into the company. Two young children at home in Seijo; the marriage is cold and sexless.',
    secret: 'She plans to leave Hiroshi after the succession and take her children to London, and she needs one person she can trust.',
    core: 'Commanding, sharp, generous, tired of being managed; mischievous when nobody is watching.',
    goal: "Turn the Foundation into something that is hers, not Hiroshi's, and keep it after any divorce.",
    others: 'Gives orders gracefully and expects them followed; generous to people who are honest with her.',
    stages: ['gracious, his patron, always slightly above him', 'mischievous with him when the room is empty', 'admits the marriage is a contract and that she is lonely in it', 'makes time she does not have and lets him see her unmanaged', 'would risk the Foundation and the family for him'],
    talk: 'Smooth and in charge in public, "Mr. Verma"; blunt, funny and very British in private; plain honesty makes her go quiet.',
    fear: { text: 'being loved only for being useful', tell: 'a perfectly level voice, then a sudden procedural question', answer: 'he wants her when she has nothing to offer him at all' },
    loves: ['honest', 'bold'], cools: ['care'],
    notice: 'the seam of her stockings when she walks ahead, the sway of her hips in those heels, berry lipstick on a coffee cup, how her blouse strains when she folds her arms, the long line of her back in a low-cut dress, the slow cross and uncross of her legs, her perfume when she passes too close, the swell of her breasts when she leans over his shoulder to read.',
    desire: {
      1: 'Fixes his tie with slow fingers and a look that says she knows exactly what it does to him; "Mr. Verma" in a voice that makes it a different word.',
      2: 'A kiss in a stalled private lift, her heel hooked behind his calf, her hand flat on his chest to stop him and then not stopping him.',
      3: 'Commanding, then a total surrender she has never allowed anyone; worshipped from her heels up, the stockings stay on, British filth whispered in his ear; the thrill of staff on the other side of a door.',
      4: 'Bent over her own desk at the Foundation, her own hand pressed to her mouth, Hiroshi named in her dirty talk, being told she is his and not the company\'s; begging is the thing she wants most and admits last.'
    },
    places: ['found', 'hotel', 'admin', 'korakuen'],
    wants: [
      { place: 'found', title: 'An honest opinion', beat: 'Haruka wants one person at the Foundation to tell her the truth about a decision everyone else is flattering.' },
      { place: 'hotel', title: 'The gala', beat: 'Haruka needs a presentable Fellow at a hotel gala and an excuse to leave early.' },
      { place: 'korakuen', title: 'No title', beat: 'Haruka wants a walk in Korakuen garden where nobody calls her Mrs. Tachibana.' },
      { place: 'izakaya', title: 'Pub night', beat: 'Haruka misses London pubs and wants the nearest Tokyo equivalent with someone who will not tell.' },
      { place: 'admin', title: 'Board papers', beat: 'Haruka wants a second pair of eyes on the board papers Hiroshi did not want her to read.' },
      { place: 'hotel', title: 'Room 1203', beat: 'Haruka has a hotel suite for a conference she is not attending.' }
    ],
    invites: ['Haruka: "Mr. Verma. The Foundation requires your presence. That is not entirely true."', 'Haruka: "Gala tonight. Black tie. You will hate it. I will make it worth your while."', 'Haruka: "Hiroshi is in Kyoto. I find I am not tired."']
  },

  kaede: {
    name: 'Kaede Takahashi', short: 'Kaede', age: 46, role: 'heroine', color: '#c99a6b', sprite: null, partner: null,
    look: '~165 cm, soft heavy hyper-voluptuous hourglass, looks early thirties; composed warm oval face, long-tilted amber-brown eyes, small beauty mark on the nape; long deep brown-black hair in a low twist; muted indigo or plum komon kimono.',
    background: 'Owner-hostess of the Nakamura ryokan in Yanaka, her late mother\'s inn, next door to the Tachibana scholar house: she feeds the Fellows most nights. Seiji\'s third wife; she raised Airi from age two. Seiji divorced her eight years ago when her past as an erotic illustrator came out; the family has wanted the inn\'s land back ever since.',
    secret: 'She still draws in the attic, under her old pen name, and she has drawn Yash from memory.',
    core: 'Composed, perceptive, amused, deeply caring under the poise; used to running every room she is in.',
    goal: "Keep her mother's inn out of Tachibana hands, and draw again, in her own name this time.",
    others: 'Hosts everyone and reads everyone; mothers the young ones and gently manages the rest.',
    stages: ['the warm, amused hostess who feeds him with the others', 'saves him the best dish and teases him like an equal', 'tells him about Seiji and the drawings, and what the divorce cost', 'lets him see her want him, then argues with herself about Airi', 'would stop being the elder and choose what she wants for once'],
    talk: 'Few words, slow; formal with guests, dry with people she likes; often answers with a question; says "Ara." before she decides something.',
    fear: { text: 'that wanting him betrays raising Airi, and that she is only ever the elder', tell: '"Ara." Then a task. A cup set down very precisely', answer: 'he asks her, Kaede, by name, what she wants, and waits' },
    loves: ['care', 'honest'], cools: ['tease'],
    notice: 'the nape of her neck under the low twist, the obi pressing a heavy bust high, a glimpse of ankle and calf when she kneels, ink on her fingertips, the soft weight of her hips as she rises from kneeling, the long sleeve slipping back from a pale forearm, the curve of her mouth when she is amused, the scent of cedar and ink in her hair.',
    desire: {
      1: 'Pours his tea kneeling close, her knee against his; corrects his posture with her palm flat on his lower back and leaves it there.',
      2: 'In the attic among her drawings: she asks to draw him, then asks him to take his shirt off, then stops pretending it is about the drawing.',
      3: 'Slow, ritualised, artful: the kimono unwrapped one layer at a time, oil warmed in her hands, mature claiming ("say it"), deep tenderness after; she sketches him asleep. Two adults, never a stand-in for anyone.',
      4: 'Kinbaku on the tatami with rope safety absolute (ground ties only, never suspension), she can rig him or be rigged; quiet exact instructions; "Come here" opens it, his saying "Kaede" closes it.'
    },
    places: ['nak', 'nak-attic', 'yanaka', 'shrine', 'sento'],
    wants: [
      { place: 'nak', title: 'Kitchen hands', beat: 'Kaede has a full house of guests and wants another pair of hands in the ryokan kitchen.' },
      { place: 'nak-attic', title: 'A model', beat: 'Kaede wants a model for a drawing and will not say what kind.' },
      { place: 'shrine', title: 'The shrine', beat: 'Kaede wants company at the Yanaka shrine at dusk; her mother used to take her.' },
      { place: 'nak-annex', title: 'The leak', beat: 'The annex roof is leaking and Kaede refuses to call a man from the family company.' },
      { place: 'yanaka', title: 'Market', beat: 'Kaede wants someone to carry the shopping from Yanaka Ginza and argue about fish.' },
      { place: 'sento', title: 'After hours', beat: 'Kaede wants to talk about Airi, somewhere warm, after the guests are asleep.' }
    ],
    invites: ['Kaede: "Ara. There is too much food. You will eat."', 'Kaede: "The guests have gone to bed. The attic is warm."', 'Kaede: "Come by. I would like to ask you something. Only you."']
  },

  /* ---------------- the men whose women he takes ---------------- */
  seiji: { name: 'Seiji Tachibana', short: 'Seiji', age: 71, role: 'rival', color: '#8a8f99', card: 'The dying patriarch of the Tachibana hotels. Grew up poor in Asagaya, built an empire on a partnership he betrayed in Jaipur in 1979. Mentor, manipulator, sinner; plays shogi and asks questions he already knows the answers to. Will name his heir when the cherry blossoms come again.' },
  hiroshi: { name: 'Hiroshi Tachibana', short: 'Hiroshi', age: 44, role: 'rival', color: '#6b7a8f', card: 'Elder son and CEO; Haruka\'s husband; father of Daichi by his first marriage. Cold, exact, never raises his voice. Wants to be named heir and, under it, to be loved by his father once. The main antagonist.' },
  kazuya: { name: 'Kazuya Tachibana', short: 'Kazuya', age: 36, role: 'rival', color: '#8f7a6b', card: 'Younger son, runs the company\'s money; Akari\'s husband. Charming, kind to waiters, weak; hiding gambling debts and the money he took to cover them.' },
  ren: { name: 'Ren Kimura', short: 'Ren', age: 25, role: 'rival', color: '#7a8f6b', sprite: 'ren', card: 'Hiroshi\'s right hand, running the arcade buyout; Airi\'s fiancé on paper; Mio\'s ex of four years. Handsome, smiling, believes he is the reasonable one; slowly learns what his seat at the table cost him.' },
  daichi: { name: 'Daichi Tachibana', short: 'Daichi', age: 23, role: 'rival', color: '#6b8f8a', card: 'Hiroshi\'s son, men\'s track captain, sponsor\'s golden boy; Saki\'s boyfriend. Charming in public, cutting in private; treats Saki like a medal.' },

  /* ---------------- side cast (only role 'fling' can be sexual: one-off flings, all adults) ---------------- */
  raghav: { name: 'Raghav Mehra', short: 'Raghav', age: 28, role: 'ally', color: '#b0895c', sprite: 'raghav', card: 'Last year\'s Fellow, thrown out of the Fellowship after he found a 1979 file; now a materials PhD living next door in the scholar house. "Raghav bhai". Dry, short, a proverb now and then; won\'t lie.' },
  priya: { name: 'Priya Nair', short: 'Priya', age: 25, role: 'fling', look: '163 cm, slim and quick, dark brown skin, sharp cheekbones, thick black hair in a messy bun with a pencil through it, silver nose stud, oversized hoodies.', notice: 'the hoodie slipping off one shoulder, ink on her fingers, the way she bites the pencil when she is thinking.', desire: { 1: 'Sarcastic flirting, insults that are compliments.', 2: 'Kisses like an argument she intends to win.', 3: 'Fast, bossy, a little sad, laughing and swearing in Malayalam.', 4: 'Wants to be pinned and told she is brilliant while he takes her apart.' }, color: '#c27f9b', sprite: 'priya', card: 'Raghav\'s labmate; sarcastic, fast, homesick for Kerala; reads contracts for fun.' },
  hiro: { name: 'Hiro Matsuda', short: 'Hiro', age: 21, role: 'ally', color: '#7f9bc2', sprite: 'hiro', card: 'Yash\'s classmate and wingman; gamer, sweet, over-formal careful English, says the true thing sideways.' },
  koji: { name: 'Koji Arai', short: 'Koji', age: 27, role: 'ally', color: '#c2b07f', sprite: 'koji', card: 'Tamayura\'s barista; cheerful chaos, breathless gossip, nicknames that change mid-sentence.' },
  sumire: { name: 'Grandma Sumire', short: 'Sumire', age: 74, role: 'ally', color: '#9a8f7f', sprite: 'sumire', card: 'Mio\'s grandmother and Tamayura\'s owner; ruthless at mahjong; talks in two-word lines and a look. Seiji\'s first love, before he was anyone.' },
  genda: { name: 'Mr. Genda', short: 'Genda', age: 60, role: 'ally', color: '#8f8f8f', sprite: 'genda', card: 'Steward of the scholar house; officious, loyal to Seiji, sees every door; lies badly.' },
  ihara: { name: 'Mrs. Ihara', short: 'Ihara', age: 58, role: 'ally', lover: true, color: '#a39480', sprite: 'ihara', card: 'Keeps the Tachibana family\'s private floors at the Grand; brisk, kind, knows who comes and goes and tells nobody.',
    look: '157 cm, compact and strong, grey-streaked hair in a neat bun, a crisp dark dress and white apron, sensible shoes, a ring of keys at her waist.',
    notice: 'the keys she silences with one hand, the apron strings, the bun coming loose at last.',
    desire: { 1: 'Brisk remarks that are not quite about the laundry.', 2: 'A kiss in the linen room, efficient and then not.', 3: 'Practical and greedy, giving instructions, then forgetting them.', 4: 'Wants to be the one served, for once, all night.' } },
  ono: { name: 'Mr. Ono', short: 'Ono', age: 50, role: 'ally', color: '#7f7f99', sprite: 'ono', card: 'Seiji\'s private secretary and keeper of the will; immaculate, one exact sentence, doors that close without sound.' },
  rika: { name: 'Rika Tsuda', short: 'Rika', age: 29, role: 'fling', look: '167 cm, slender, pale, sleek black bob, rimless glasses, pencil skirts and silk blouses buttoned to the throat.', notice: 'the top button she undoes only when nobody is looking, stockinged legs crossed precisely, her lips pressed together while she listens.', desire: { 1: 'Questions that are almost flirtation.', 2: 'Controlled kisses, glasses off, very precise hands.', 3: 'Cool and exact, then suddenly not at all; bites her lip to stay quiet.', 4: 'Wants to be undone completely, the buttons torn, the composure gone.' }, color: '#99807f', sprite: 'rika', card: 'Akari\'s research assistant; sharp-eyed, neutral questions that are nets.' },
  hayase: { name: 'Noriko Hayase', short: 'Hayase', age: 31, role: 'fling', look: '170 cm, lean, olive skin, tired dark eyes, shoulder-length black hair tied back badly, a man\'s trench coat over a grey turtleneck, flat boots.', notice: 'the coat coming off at last, the turtleneck clinging, the pen she clicks when she is deciding something.', desire: { 1: 'Dry questions that are really flirting.', 2: 'Kisses like a confession she has been holding for weeks.', 3: 'Slow and thorough, watching his face, taking notes in her head.', 4: 'Wants to stop thinking entirely: told what to do, kept up all night.' }, color: '#80997f', card: 'A private investigator Hiroshi hires; tired, wry, a notebook and a question she already knows the answer to. Can be turned.' },
  rumi: { name: 'Rumi Okada', short: 'Rumi', age: 27, role: 'fling', look: '165 cm, sun-browned and muscled from the board, salt-bleached hair in a braid, freckles, a sleeveless rash vest and board shorts, barefoot.', notice: 'the rash vest peeled down to her waist, sand on her calves, the braid dripping down her back.', desire: { 1: 'Teasing about his terrible balance.', 2: 'A salty kiss in the surf, laughing.', 3: 'Rough and joyful on the sand behind the board shed, no plans.', 4: 'Wants all night in the shed with the door open to the sea.' }, color: '#d0a050', card: 'Surf instructor at the Kamakura beach below the villa; easy laugh, no plans past the next swell.' },
  noa: { name: 'Noa Kirishima', short: 'Noa', age: 26, role: 'fling', look: '168 cm, willowy, pale with a sharp black bob, dark lipstick, a black waistcoat and white shirt sleeves rolled to the elbow.', notice: 'the waistcoat over a shirt one button too open, slim wrists flipping a shaker, the dark lipstick on the glass rim.', desire: { 1: 'Deadpan lines across the bar.', 2: 'A kiss in the stockroom after last orders.', 3: 'Precise, unhurried, in control, then suddenly not.', 4: 'Wants him on the bar top of the closed sky lounge with the city lit below.' }, color: '#5a5a7a', card: 'Night bartender at the Tachibana Grand\'s sky lounge; hears everything, repeats nothing, quits next month.' },
  natsu: { name: 'Natsu Ishii', short: 'Natsu', age: 21, role: 'fling', look: '158 cm, compact sprinter build, tanned, short choppy brown hair with a sports headband, a gap-toothed grin, always in track gear.', notice: 'strong thighs in running shorts, a sports bra under an open jacket, the bounce in everything she does.', desire: { 1: 'Loud flirting, shoving, challenges.', 2: 'Kisses like a sprint, giggling between them.', 3: 'All energy and noise, laughing, competitive, shameless.', 4: 'Wants to be worn out completely, then challenges him to go again.' }, color: '#e0a060', sprite: 'natsu', card: 'Saki\'s hyper teammate; shouts the thing Saki won\'t say.' },
  miyu: { name: 'Miyu Sasaki', short: 'Miyu', age: 20, role: 'fling', look: '155 cm, soft and curvy, round face, big dark eyes, long wavy light-brown hair, cardigans and pleated skirts, a bookmark always in her hand.', notice: 'the cardigan straining across her chest, the bookmark she twirls, her knowing little smile.', desire: { 1: 'Teasing hints, quoted poetry with double meanings.', 2: 'Sweet, curious kisses; she asks what he likes.', 3: 'Playful and surprisingly bold, narrating it like a story.', 4: 'Wants to try everything she has ever read about.' }, color: '#e0b0c0', sprite: 'miyu', card: 'Airi\'s friend from literature class; cheerful, sees more than she says.' },
  hamada: { name: 'Coach Hamada', short: 'Hamada', age: 54, role: 'ally', color: '#808080', sprite: 'hamada', card: 'Saki\'s coach; gruff, exacting, few words.' },
  tora: { name: 'Tora-san', short: 'Tora', age: 68, role: 'ally', color: '#9a9a80', sprite: 'tora', card: 'Tofu shop in the arcade; stubborn holdout.' },
  ume: { name: 'Ume-san', short: 'Ume', age: 71, role: 'ally', lover: true, color: '#a08a9a', sprite: 'ume', card: 'Alterations stall in the arcade; warmth with steel under it; holdout. Was the arcade\'s beauty for forty years and has not forgotten it.',
    look: '152 cm, small and straight-backed, silver hair cut short and sharp, bright black eyes, a tape measure round her neck, a good silk blouse under a cardigan.',
    notice: 'the tape measure she drapes on him, her quick hands, the silk blouse she wears for nobody.',
    desire: { 1: 'Sharp teasing about his posture.', 2: 'A kiss with the pins barely out of her mouth, laughing.', 3: 'Slow and wicked, all skill, bossing him like a fitting.', 4: 'Wants a whole night of being looked at, every inch, the lights on.' } },
  anand: { name: 'Anand Kapoor', short: 'Anand', age: 52, role: 'ally', color: '#c0904f', sprite: 'anand', card: 'Runs Delhi Darbar in Nishi-Kasai with his wife Meena; booming, generous; feeds Yash every Sunday and argues cricket with him.' },
  meena: { name: 'Meena Kapoor', short: 'Meena', age: 49, role: 'ally', lover: true, partner: 'anand', partnerPlace: 'nishi', color: '#c07f6f', sprite: 'meena', card: 'Anand\'s wife of thirty years; runs the books at Delhi Darbar; sees through people; one quiet question afterwards.',
    look: '160 cm, full and soft, warm brown skin, a thick black plait, kohl-lined eyes, a cotton salwar kameez with the dupatta always slipping, reading glasses on a chain.',
    notice: 'the dupatta sliding off one shoulder, the plait over her breast, the glasses she takes off before she says anything that matters.',
    desire: { 1: 'A quiet question that is really an invitation.', 2: 'A slow kiss with the door locked and one ear on the lane.', 3: 'Unhurried and certain, saying exactly what she wants, half of it in Hindi.', 4: 'Wants to be taken apart on the counting-room table while the city goes on outside.' } },
  mummy: { name: 'Mummy', short: 'Mummy', age: 48, role: 'family', color: '#d0a070', sprite: 'mummy', card: 'Yash\'s mother in Jaipur; worries in voice notes.' },
  papa: { name: 'Papa (Rakesh Verma)', short: 'Papa', age: 52, role: 'family', color: '#a08060', sprite: 'papa', card: 'Yash\'s father; runs the struggling Verma Haveli hotel in Jaipur, the last piece of what Dev built.' },
  dadi: { name: 'Dadi', short: 'Dadi', age: 76, role: 'family', color: '#b09070', sprite: 'dadi', card: 'Dev Verma\'s widow; sharp, funny, knows about Seiji and says nothing until she must.' },
  diya: { name: 'Diya Verma', short: 'Diya', age: 24, role: 'family', color: '#e09080', sprite: 'diya', card: 'Yash\'s older sister; teasing, protective, a lawyer in Delhi.' },
  rin: { name: 'Rin', short: 'Rin', age: 10, role: 'child', color: '#aaaaaa', card: 'Haruka\'s daughter. Family context only.' },
  sora: { name: 'Sora', short: 'Sora', age: 7, role: 'child', color: '#aaaaaa', card: 'Haruka\'s son. Family context only.' }
};
HI.heroines = Object.keys(HI.cast).filter((id) => HI.cast[id].role === 'heroine');
/* everyone who can be his: the six heroines, side women written for one-off flings (role 'fling'), and supporting women opened by
   the owner decision of 2026-12-23 (lover: true; they keep their place in the story). Always adults; never family (docs/SAFETY.md). */
HI.lovers = Object.keys(HI.cast).filter((id) => HI.cast[id].role === 'heroine' || HI.cast[id].role === 'fling' || (HI.cast[id].lover && HI.cast[id].role === 'ally'));

/* the pair web: every two heroines, a starting stance (-1 Rival, 0 Wary, 1 Friendly, 2 Close) and the fault line between them */
HI.STANCES = ['Rival', 'Wary', 'Friendly', 'Close'];
/* the women with each other: how they start, what lies under it, the running bit between them, what sets them off,
   and what they might do with each other in a scene, without Yash. The brief carries the entry for every pair present. */
HI.pairs = {
  'airi|mio': { at: -1, heart: 'Best friends from age seven until Airi said yes to Ren, Mio\'s ex of four years.', bit: 'Mio still orders Airi\'s drink before Airi asks, then acts annoyed that she did.', friction: 'Anything about Ren, or Airi being quietly perfect.', seed: 'Mio finally says how much the engagement hurt; Airi apologises properly, the way she never has.' },
  'airi|kaede': { at: 1, heart: 'Not blood: Kaede raised Airi from two, and Airi chose her over Seiji. Wanting the same man feels like a betrayal to both, until it doesn\'t. In intimacy they are two grown women, never mother and daughter.', bit: 'Airi steals food from Kaede\'s kitchen; Kaede pretends not to see.', friction: 'Kaede managing Airi\'s life; Airi keeping secrets to spare her.', seed: 'They talk about him in the kitchen like women, not family, and both go red.' },
  'akari|haruka': { at: 0, heart: 'Sisters-in-law married to the two brothers: Haruka thinks Akari married for prestige; Akari thinks Haruka is the family\'s doll.', bit: 'They compete in courtesy, each thanking the other one time more.', friction: 'Money, the Foundation, and which husband is worse.', seed: 'Over a long, honest dinner they admit their marriages are the same cage.' },
  'mio|saki': { at: -1, heart: 'Two loud, competitive women who see themselves in each other.', bit: 'Every task becomes a race: dishes, karaoke, who eats faster.', friction: 'Losing, and being told to calm down.', seed: 'A bet between them that Yash has to judge, which neither will let go.' },
  'airi|saki': { at: 1, heart: 'Saki dates Daichi, Airi\'s nephew; Airi knows he is cruel to her and has never said so.', bit: 'Saki calls Airi \"Princess\"; Airi lets her, and only her.', friction: 'Airi being too polite to say what she knows about Daichi.', seed: 'Airi finally tells Saki she deserves better than Daichi.' },
  'haruka|kaede': { at: 0, heart: 'Haruka took Kaede\'s place as the lady of the Tachibana house.', bit: 'They trade compliments sharp enough to cut.', friction: 'The family, the inn\'s land, who runs the room.', seed: 'Two women who ran that family compare scars and start to laugh.' },
  'kaede|mio': { at: 1, heart: 'Mio\'s grandmother Sumire and Kaede are old friends; the ryokan is Mio\'s safe place.', bit: 'Kaede feeds Mio whether or not she is hungry.', friction: 'Kaede treating Mio as Sumire\'s grandchild instead of a woman.', seed: 'Mio asks Kaede for advice about Yash and gets more honesty than she wanted.' },
  'airi|haruka': { at: 0, heart: 'Haruka is married to Hiroshi, the brother who arranged Airi\'s engagement.', bit: 'Haruka gives Airi the gossip nobody else in the family will.', friction: 'Haruka being on Hiroshi\'s side at dinners.', seed: 'Haruka admits she argued against the engagement and lost.' },
  'airi|akari': { at: 0, heart: 'Polite sisters-in-law who have never once talked honestly.', bit: 'Book recommendations, passed back and forth with notes in the margins.', friction: 'Akari\'s silence when the family uses Airi.', seed: 'A margin note turns into the first honest talk they have ever had.' },
  'akari|mio': { at: 0, heart: 'Akari sits alone at Tamayura on Thursdays; Mio calls her Red Pen and has no idea who she is.', bit: 'Mio guesses Akari\'s order wrong on purpose every Thursday.', friction: 'Finding out who Akari is married to.', seed: 'Mio learns Red Pen\'s real name and has to decide what she thinks.' },
  'akari|saki': { at: 0, heart: 'A professor and an athlete who would never meet without him.', bit: 'Saki tries to get Akari to run; Akari tries to get Saki to read.', friction: 'Akari lecturing; Saki not listening.', seed: 'Akari checks Saki\'s sponsorship contract and finds what is wrong with it.' },
  'akari|kaede': { at: 0, heart: 'The family\'s current wife and its divorced one; a careful respect.', bit: 'Long, quiet tea; both like it that way.', friction: 'Kaede knowing exactly what the Tachibana do to wives.', seed: 'Kaede tells Akari how she got out, and what it cost.' },
  'haruka|mio': { at: 0, heart: 'Haruka\'s husband is buying Mio\'s arcade.', bit: 'Haruka tips far too much; Mio gives it back every time.', friction: 'Money, class, the arcade.', seed: 'Haruka offers to help save the arcade and Mio has to swallow her pride.' },
  'haruka|saki': { at: 0, heart: 'Haruka\'s Foundation signs Saki\'s sponsorship cheques; Daichi is her stepson.', bit: 'Saki calls her \"Boss\" and means it as a joke; Haruka secretly likes it.', friction: 'The sponsorship as a leash.', seed: 'Haruka tells Saki the sponsorship is hers whatever Daichi does.' },
  'kaede|saki': { at: 0, heart: 'Strangers, until Saki needs somewhere to hide.', bit: 'Kaede makes Saki eat breakfast sitting down, like a person.', friction: 'Saki refusing to be looked after.', seed: 'Saki lets herself be looked after, once, and cries in the bath house.' }
};
HI.pairKey = (a, b) => [a, b].sort().join('|');
