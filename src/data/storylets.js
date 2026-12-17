/* HEAT INDEX storylets: every scene the story owns. The page decides when each one is offered (req), who is in it, where,
   and what it changes (fx, choice). The writer only dramatizes the beats, one beat per turn, in order.
   fx shorthand: ['bond', who, n, why] ['flag', key] ['unflag', key] ['stance', a, b, delta] ['fact', who, text]
                 ['risk', who, n] ['prot', who] ['meet', who] ['act', n] ['ending', key]
   req: { done: [ids], any: [ids], stage: {who: n}, bond: {who: n}, met: [ids], flags: [keys], not: [keys], mainDone: n, risk: {who: n} }
   kind: main (the act's story), finale (ends the act), stage (her next stage), rival (a partner closes in), harem (two of them), ending. */
HI.ACTS = [
  null,
  { title: 'Act 1: The Fellow', question: 'Why did Seiji choose him, and who will he become to these women?' },
  { title: 'Act 2: Heat Wave', question: 'Can he keep more than one of them?' },
  { title: 'Act 3: Exposure', question: 'What will each affair cost, and who pays?' },
  { title: 'Act 4: Succession', question: 'What will he do with power he never asked for?' },
  { title: 'After the Blossoms', question: 'The life he built.' }
];

HI.storylets = [
  /* ================= ACT 1: THE FELLOW ================= */
  { id: 'a1-arrival', act: 1, kind: 'main', auto: true, title: 'The Scholar House', place: 'res-304', mood: 'night', who: ['genda', 'kaede'], lead: 'kaede', heatCap: 1,
    teaser: 'A key, a narrow room, and the woman next door.',
    beats: [
      'Night. Mr. Genda shows Yash his room in the Tachibana scholar house: the rules (no guests after ten, no scandal, Sunday dinner is not optional) and a key on a red tassel. Genda says the Chairman chose this year\'s Fellow himself, then looks as if he wishes he had not said it.',
      'A knock: Kaede, the ryokan owner from next door, in an indigo kimono with a lacquered tray of dinner. She looks him over slowly, as if deciding something. She says she feeds the Fellows; the last one stopped eating, near the end.',
      'Kaede lingers in the doorway, asks one question about his grandfather, and leaves before he can ask why she knows he had one.'
    ],
    fx: [['meet', 'kaede'], ['bond', 'kaede', 6, 'dinner on a tray'], ['fact', 'kaede', 'She feeds the Fellows most nights; she asked Yash about his grandfather on his first night.']] },

  { id: 'a1-dinner', act: 1, kind: 'main', title: 'Sunday Dinner', place: 'hotel', mood: 'night', req: { done: ['a1-arrival'] },
    who: ['seiji', 'hiroshi', 'haruka', 'kazuya', 'akari', 'airi', 'ren'], lead: 'airi', heatCap: 1,
    teaser: 'The whole family at one long table, and every one of them watching the new boy.',
    beats: [
      'The private dining room of the Tachibana Grand. Seiji at the head, thin and sharp-eyed, introduces Yash as "my Fellow". Hiroshi, cold and exact, and his wife Haruka in lilac and heels, who runs the Foundation that pays for Yash. Kazuya, charming, already on his third glass, and his wife Akari, who will be Yash\'s mentor and says nothing.',
      'Airi arrives late with her fiancé Ren and sits opposite Yash. She turns her engagement ring under the table the whole meal. Haruka asks Yash a pointed question about Jaipur; Seiji watches his answer, not his face.',
      'Seiji announces, between courses, that he will name his heir when the cherry blossoms come again. Nobody eats after that. As the table breaks up, Airi passes Yash in the corridor and says, very quietly, "Don\'t let them make you into one of their things."'
    ],
    fx: [['meet', 'haruka'], ['meet', 'akari'], ['meet', 'airi'], ['bond', 'airi', 6, 'a warning in the corridor'], ['bond', 'haruka', 4, 'his answer about Jaipur'], ['bond', 'akari', 3, 'he held his own'],
      ['fact', 'airi', 'At the first Sunday dinner she warned Yash not to let the family make him one of their things.'], ['flag', 'heir-announced']] },

  { id: 'a1-tamayura', act: 1, kind: 'main', title: 'Tamayura', place: 'tam-cafe', mood: 'day', req: { done: ['a1-arrival'] }, who: ['raghav', 'mio', 'koji', 'sumire'], lead: 'mio', heatCap: 1,
    teaser: 'Raghav drags him to Asagaya for the best curry in Tokyo and the angriest barista.',
    beats: [
      'Raghav, last year\'s Fellow who lives next door, takes Yash to Tamayura in the Pearl Center arcade. Mio Suzuki runs it at full speed in an apron, bossing Koji, trading insults with regulars, beautiful and furious. She clocks the Tachibana Fellowship lanyard and her face shuts.',
      'Ren Kimura walks in smiling with a folder: the company\'s final offer for the arcade. Mio knows him far too well. Grandma Sumire, at her mahjong table, says two words to Ren that make him leave.',
      'Mio slams a plate of curry in front of Yash, "on the house, because you look like you need it, Chai-boy", and asks what the Tachibana want with a boy from Jaipur. She does not believe his answer, and she wants to.'
    ],
    fx: [['meet', 'mio'], ['bond', 'mio', 5, 'he did not run'], ['fact', 'mio', 'Ren brought the company\'s final offer for the arcade while Yash was there.'], ['flag', 'buyout-known']] },

  { id: 'a1-track', act: 1, kind: 'main', title: '6:30', place: 'track', mood: 'day', req: { done: ['a1-dinner'] }, who: ['saki', 'daichi', 'natsu'], lead: 'saki', heatCap: 1,
    teaser: 'A dawn run, a woman who does not slow down, and her boyfriend with a stopwatch.',
    beats: [
      'Dawn at the university track. Yash runs to clear his head. A tall tan woman laps him twice, then a third time just to make a point: Saki Hayashi. She dares him to one more lap and beats him, laughing.',
      'Daichi Tachibana arrives with a stopwatch and calls Saki "babe" like a brand. He knows exactly who Yash is: "Grandpa\'s pet." Saki says nothing, and Yash sees her favour her left knee when Daichi is not looking.',
      'Natsu, Saki\'s teammate, tells Yash loudly that Saki runs here every day at 6:30 and "would never ask anyone to come". Saki throws a water bottle at her.'
    ],
    fx: [['meet', 'saki'], ['bond', 'saki', 6, 'he kept up, nearly'], ['fact', 'saki', 'Yash noticed her favouring her left knee at the track.']] },

  { id: 'a1-mentor', act: 1, kind: 'main', title: 'Red Ink', place: 'econ1', mood: 'day', req: { done: ['a1-dinner'] }, who: ['akari'], lead: 'akari', heatCap: 1,
    teaser: 'His mentor has read everything he has ever written, and marked it.',
    beats: [
      'Akari\'s office behind the red door. She has his application essay marked in red from top to bottom. She tells him the Fellowship requires her signature at the end of the year and that she does not sign things she does not believe.',
      'She tests him with a real argument about family companies and who they are for. When he pushes back properly, she uncaps her pen, writes nothing, caps it.',
      'As he leaves she asks, too casually, whether Seiji said why he chose him. When Yash says no, she looks relieved and worried at the same time.'
    ],
    fx: [['bond', 'akari', 6, 'he argued properly'], ['fact', 'akari', 'She is Yash\'s Fellowship mentor and must sign off on his year.']] },

  { id: 'a1-foundation', act: 1, kind: 'main', title: 'The One Rule', place: 'found', mood: 'day', req: { done: ['a1-mentor'] }, who: ['haruka'], lead: 'haruka', heatCap: 1,
    teaser: 'Haruka explains the Fellowship\'s only rule.',
    beats: [
      'Haruka\'s glass office at the top of the Foundation. She is all command: the Fellowship\'s one rule is that a Fellow brings no scandal on the family. "One photograph, Mr. Verma, and you are on a flight to Jaipur. I would hate that. The paperwork alone."',
      'Off the record, her voice drops into London and dry jokes. She asks what he actually thinks of the family, and his honest answer makes her go very still.',
      'She walks him to the private lift and straightens his tie with slow fingers. "The last Fellow was clever too," she says. "Be cleverer."'
    ],
    fx: [['bond', 'haruka', 6, 'an honest answer'], ['flag', 'rule-known'], ['fact', 'haruka', 'She told Yash the Fellowship\'s one rule: no scandal, or he goes home.']] },

  { id: 'a1-study', act: 1, kind: 'main', title: 'Shogi', place: 'hotel', mood: 'night', req: { done: ['a1-foundation', 'a1-tamayura', 'a1-track'] }, who: ['seiji', 'ono'], lead: 'seiji', heatCap: 0,
    teaser: 'Seiji summons him for a game.',
    beats: [
      'Mr. Ono brings Yash to Seiji\'s private study high in the hotel. Seiji, pale, plays shogi and asks about Jaipur, the heat, Yash\'s father\'s hotel, whether the old haveli still has its stepwell.',
      'Seiji knows things he should not know about the Vermas. He asks whether Yash\'s grandfather ever talked about Japan. When Yash says no, Seiji smiles as if that hurt.',
      'He wins the game and tells Yash that a man shows who he is by what he does when nobody owes him anything. Ono shows Yash out; a framed photograph on the wall has been turned to face it.'
    ],
    fx: [['flag', 'met-seiji'], ['fact', 'yash', 'Seiji asked about Grandpa Dev and the Verma Haveli as if he had seen it.']] },

  { id: 'a1-holdouts', act: 1, kind: 'main', title: 'The Holdouts', place: 'tam-bar', mood: 'night', req: { done: ['a1-tamayura'], stage: { mio: 1 } }, who: ['mio', 'sumire', 'tora', 'ume', 'koji'], lead: 'mio', heatCap: 1,
    teaser: 'Mio gathers the arcade to decide whether to sell.',
    beats: [
      'After closing, Tamayura is full of arcade shopkeepers: Tora-san from the tofu shop, Ume-san from the alterations stall, others. Mio runs the meeting like a bar fight. The offer is generous and everyone is tired.',
      'Tora-san is ready to sign. Mio turns to Yash in front of everyone: he knows how the Tachibana think, so what would he do?',
      'Whatever he says, Grandma Sumire ends the meeting with one line about a poor boy from this arcade who once promised her it would never be sold. Mio has never heard that story.'
    ],
    choice: { q: 'What do you tell the holdouts?', options: [
      { label: 'Hold out together', fx: [['flag', 'holdouts-united'], ['bond', 'mio', 6, 'he stood with the arcade']] },
      { label: 'Take the money while it is good', fx: [['flag', 'holdouts-split'], ['bond', 'mio', -4, 'he told them to sell']] }
    ] },
    fx: [['fact', 'mio', 'Grandma Sumire said a poor boy from the arcade once promised her it would never be sold.']] },

  { id: 'a1-fitting', act: 1, kind: 'main', title: 'The Dress', place: 'street', mood: 'day', req: { done: ['a1-dinner'], stage: { airi: 1 } }, who: ['airi'], lead: 'airi', heatCap: 1,
    teaser: 'Airi needs a neutral opinion on her engagement dress.',
    beats: [
      'Airi asks Yash to come to her engagement-party dress fitting because "you are the only person who does not want anything from me". A boutique, a curtain, Airi stepping out in ivory silk that clings everywhere.',
      'She asks him if she looks happy. Not beautiful: happy.',
      'Afterwards, on the street, she tells him why she said yes to Ren: Hiroshi will take Kaede\'s ryokan if she doesn\'t. She makes him promise not to tell Kaede.'
    ],
    fx: [['bond', 'airi', 6, 'he told her the truth about the dress'], ['flag', 'airi-why'], ['fact', 'airi', 'She told Yash she agreed to marry Ren because Hiroshi threatened Kaede\'s ryokan. Kaede must not know.']] },

  { id: 'a1-photo', reveals: 'rev1', act: 1, kind: 'main', title: 'The Photograph', place: 'hotel', mood: 'night', req: { done: ['a1-study'], mainDone: 7 }, who: ['ono'], lead: 'ono', heatCap: 0,
    teaser: 'The picture on Seiji\'s wall, turned to face it.',
    beats: [
      'Seiji is unwell; Ono asks Yash to wait in the study. Alone, Yash turns the framed photograph around.',
      'Two young men in 1979, squinting in Jaipur sun in front of a half-built haveli: a young Seiji Tachibana and Yash\'s grandfather, Dev Verma, arms around each other\'s shoulders.',
      'Ono returns, sees the photograph in Yash\'s hands, and says only: "The Chairman will tell you when he is ready. Please do not make him do it sooner." He takes it gently and turns it back.'
    ],
    fx: [['flag', 'rev1'], ['fact', 'yash', 'A 1979 photograph shows Seiji and Grandpa Dev as young partners in Jaipur.']] },

  { id: 'a1-finale', act: 1, kind: 'finale', title: 'The Engagement Party', place: 'hotel', mood: 'night', req: { done: ['a1-photo'] }, who: ['airi', 'seiji', 'ren', 'hiroshi', 'haruka', 'akari', 'kaede'], lead: 'airi', heatCap: 2,
    teaser: 'Airi and Ren\'s engagement party. Everyone is there. Something breaks.',
    beats: [
      'The Tachibana Grand ballroom: champagne, the whole family, Kaede invited as Airi\'s mother and seated far from Seiji. Airi in ivory silk beside Ren, smiling for photographs like a hostage. Every woman Yash knows is in this room.',
      'Seiji rises to toast the couple, sways, and collapses in front of three hundred guests. Chaos; Hiroshi takes command of the room before anyone takes care of his father; Ono and the doctors carry Seiji out.',
      'On the empty roof terrace, Airi finds Yash. She takes the ring off and sets it on the railing. She says she cannot breathe in that room. What happens next is up to them.'
    ],
    choice: { q: 'On the roof, with the ring on the railing:', options: [
      { label: 'Kiss her', fx: [['flag', 'roof-kiss'], ['bond', 'airi', 8, 'the roof'], ['risk', 'airi', 10], ['fact', 'airi', 'On the hotel roof, with her ring off, she kissed Yash the night Seiji collapsed.']] },
      { label: 'Hold her and wait', fx: [['flag', 'roof-held'], ['bond', 'airi', 6, 'he stayed'], ['fact', 'airi', 'On the hotel roof the night Seiji collapsed, Yash held her and asked for nothing.']] }
    ] },
    fx: [['flag', 'seiji-collapsed'], ['act', 2]] },

  /* ================= ACT 2: HEAT WAVE ================= */
  { id: 'a2-villa', act: 2, kind: 'main', auto: true, title: 'The Villa', place: 'kamakura', mood: 'summer', who: ['seiji', 'haruka', 'akari', 'airi', 'kaede', 'mio', 'saki', 'daichi', 'hiroshi'], lead: 'haruka', heatCap: 1,
    teaser: 'Seiji orders the whole family to Kamakura for the summer, and Yash with them.',
    beats: [
      'Summer. Seiji, recovering, orders the family to the Kamakura villa and insists his Fellow come too. Paper doors, a long veranda over the sea, too many bedrooms that are too close together.',
      'Everyone arrives: Haruka and Hiroshi, Akari and Kazuya, Airi and Ren, Kaede as Airi\'s mother, Saki on Daichi\'s arm, and Mio, hired to cook for the summer because the café needs the money. Every woman sees every other woman look at Yash.',
      'First night: the house settles, floors creak, a door slides somewhere. Yash lies awake knowing exactly who sleeps behind each wall.'
    ],
    fx: [['flag', 'villa']] },

  { id: 'a2-beach', act: 2, kind: 'main', title: 'The Cove', place: 'beach', mood: 'summer', req: { done: ['a2-villa'] }, who: ['saki', 'mio', 'airi'], lead: 'saki', heatCap: 2,
    teaser: 'Swimsuits, a race to the rocks, and a hidden cove.',
    beats: [
      'The beach below the villa: Saki in a tiny athletic bikini challenging everyone, Mio in a swimsuit she complains about while knowing exactly what it does, Airi under a parasol pretending to read.',
      'Saki and Mio turn a swim race to the rocks into a war, with Yash as the prize nobody admits to. Whoever wins drags him into the hidden cove past the rocks.',
      'In the cove, wet skin and salt; the others\' voices carry over the rocks.'
    ],
    fx: [['stance', 'mio', 'saki', 1], ['fact', 'saki', 'At the Kamakura cove she and Mio raced for him.']] },

  { id: 'a2-letter', reveals: 'rev2', act: 2, kind: 'main', title: 'Dadi\'s Letter', place: 'kamakura', mood: 'night', req: { done: ['a2-villa'], flags: ['rev1'] }, who: [], heatCap: 0,
    teaser: 'A thick envelope from Jaipur in his grandmother\'s handwriting.',
    beats: [
      'A letter from Dadi, the first she has ever written him. Grandpa Dev and Seiji built the first Tachibana hotel together in 1979 in Jaipur; Seiji left with the plans and the money and never came back.',
      'Dadi writes that Seiji sent a lawyer ten years ago: a trust in the Verma name holding twelve percent of the Tachibana company, to pass to a Verma grandson who lives one year in Tokyo without disgrace. Dev refused to touch it. Dadi kept the papers.',
      'Twelve percent decides who inherits. Yash sits on the villa veranda with the letter while the whole family sleeps around him.'
    ],
    fx: [['flag', 'rev2'], ['fact', 'yash', 'A trust in the Verma name holds 12 percent of the company; it passes to Yash at the blossoms if he stays clean.']] },

  { id: 'a2-fireworks', act: 2, kind: 'main', title: 'Fireworks', place: 'fest', mood: 'night', req: { done: ['a2-beach'] }, who: ['airi', 'kaede', 'haruka', 'akari'], lead: 'kaede', heatCap: 2,
    teaser: 'Yukata, lanterns, and the whole town looking up.',
    beats: [
      'The Kamakura summer festival: lanterns, stalls, everyone in yukata. Kaede dressed Airi and herself; Haruka and Akari, wives in borrowed cotton, look like different women.',
      'The fireworks begin and the group splits in the crowd. In the dark, with everyone looking up, one of them finds Yash\'s hand.',
      'Kaede watches Airi watching Yash, and Yash watching Kaede. She says "Ara." and nothing else.'
    ],
    fx: [['stance', 'airi', 'kaede', -1]] },

  { id: 'a2-war', act: 2, kind: 'finale', title: 'The War Starts', place: 'kamakura', mood: 'night', req: { done: ['a2-letter', 'a2-fireworks'], mainDone: 4 }, who: ['hiroshi', 'seiji', 'haruka'], lead: 'haruka', heatCap: 0,
    teaser: 'Hiroshi finds out about the twelve percent.',
    beats: [
      'The last night at the villa. Raised voices from Seiji\'s room: Hiroshi has learned about the Verma trust. "You gave a stranger the deciding vote in our family?"',
      'Hiroshi finds Yash on the veranda. Calm, exact, almost kind: the Fellowship\'s rule cuts both ways, and every family has photographers. "Enjoy your summer, Mr. Verma."',
      'Haruka finds Yash after, shaking with anger at her husband. She tells him she will help him, and asks what he will do with twelve percent of the company that owns her life.'
    ],
    fx: [['flag', 'war'], ['act', 3]] },

  /* ================= ACT 3: EXPOSURE ================= */
  { id: 'a3-shadow', act: 3, kind: 'main', auto: true, title: 'The Woman With the Notebook', place: 'street', mood: 'night', who: ['hayase'], lead: 'hayase', heatCap: 0,
    teaser: 'Someone is following him.',
    beats: [
      'Back in Tokyo, autumn. The same tired woman in a grey coat appears at the station, the library, outside Tamayura. Noriko Hayase, private investigator.',
      'She stops Yash and is honest about it: Hiroshi hired her to find a scandal. She is very good at her job. She asks him whether there is anything she will find.',
      'She gives him her card. "If you ever want to tell me who you are instead of letting me guess, call."'
    ],
    fx: [['flag', 'hayase']] },

  { id: 'a3-courted', act: 3, kind: 'main', title: 'Everyone Wants Twelve Percent', place: 'hotel', mood: 'night', req: { done: ['a3-shadow'] }, who: ['kazuya', 'ren', 'ono'], lead: 'kazuya', heatCap: 0,
    teaser: 'Suddenly the whole family is very friendly.',
    beats: [
      'Kazuya takes Yash to the hotel bar, charming and drunk, and offers him a future: back me, and the arcade is saved. His hands shake on the glass.',
      'Ren corners Yash in the lobby with a different offer from Hiroshi: sign over the vote quietly, take a fortune, go home. Ren looks tired of his own smile.',
      'Ono, passing, tells Yash that the Chairman would like him to know he may choose no one at all.'
    ],
    fx: [['flag', 'courted']] },

  { id: 'a3-spy', reveals: 'rev3', act: 3, kind: 'main', title: 'Rika\'s Folder', place: 'econ1', mood: 'night', req: { done: ['a3-courted'] }, who: ['akari', 'rika'], lead: 'akari', heatCap: 1,
    teaser: 'Akari finds out who has been reporting on her.',
    beats: [
      'Akari calls Yash to her office late, white with fury. She found a folder in Rika\'s desk: dates, times, Yash\'s visits, sent to Hiroshi\'s office.',
      'And under it, worse: Kazuya\'s transfers. Company money moved to cover his debts. Akari\'s husband is a thief, and his brother knows and is keeping it as leverage.',
      'Akari asks Yash what she should do with a husband she does not love and cannot let drown.'
    ],
    choice: { q: 'What do you tell Akari?', options: [
      { label: 'Expose Kazuya', fx: [['flag', 'kazuya-exposed'], ['bond', 'akari', 4, 'the truth first']] },
      { label: 'Help her save him quietly', fx: [['flag', 'kazuya-saved'], ['bond', 'akari', 6, 'he chose mercy']] }
    ] },
    fx: [['flag', 'rev3'], ['fact', 'akari', 'She found Rika reporting to Hiroshi and Kazuya stealing from the company.']] },

  { id: 'a3-race', act: 3, kind: 'main', title: 'The Meet', place: 'track', mood: 'day', req: { done: ['a3-shadow'], met: ['saki'] }, who: ['saki', 'daichi', 'hamada', 'natsu'], lead: 'saki', heatCap: 1,
    teaser: 'Saki\'s big race, with her sponsor watching and her knee screaming.',
    beats: [
      'The autumn championship. Saki in the blocks, the sponsor\'s logo on her chest, Daichi in the stands with Tachibana executives. Her knee is strapped under the tape where nobody can see.',
      'Whatever Yash has been to her, she looks for him in the crowd before the gun.',
      'After, in the tunnel under the stands, Daichi tells her the sponsor will drop her if she embarrasses the family again. Saki turns to Yash in front of him.'
    ],
    fx: [['flag', 'saki-raced']] },

  { id: 'a3-photos', act: 3, kind: 'finale', title: 'The Photographs', place: 'hotel', mood: 'night', req: { done: ['a3-spy', 'a3-courted'], mainDone: 4 }, who: ['seiji', 'hiroshi'], lead: 'seiji', heatCap: 0,
    teaser: 'Hayase delivered. The photographs are on Seiji\'s desk.',
    beats: [
      'Winter. Seiji summons Yash. On his desk: photographs. Yash with the woman he risked most for, unmistakable.',
      'Hiroshi stands at the window. The rule is the rule: a scandal ends the Fellowship and the trust with it. Unless Yash says it was nothing, and lets her take the blame alone.',
      'Seiji, very tired, asks Yash only one question: "What is she to you?"'
    ],
    choice: { q: 'What is she to you?', options: [
      { label: 'Everything. Protect her, whatever it costs', fx: [['flag', 'stood-by-her'], ['flag', 'trust-at-risk']] },
      { label: 'Say it was nothing', fx: [['flag', 'denied-her']] }
    ] },
    fx: [['act', 4]] },

  /* ================= ACT 4: SUCCESSION ================= */
  { id: 'a4-newyear', act: 4, kind: 'main', auto: true, title: 'New Year at the Main House', place: 'hotel', mood: 'night', who: ['seiji', 'airi', 'haruka', 'akari', 'kaede'], lead: 'seiji', heatCap: 1,
    teaser: 'The family\'s last New Year with its patriarch.',
    beats: [
      'New Year at the main house. Seiji insisted everyone come, Kaede and Mio\'s grandmother included. The family eats in a silence everybody fills with manners.',
      'Seiji asks for a toast from his Fellow. Whatever Yash says is the first honest thing said at that table in years.',
      'At midnight the women Yash loves are all in one room, and each of them knows about the others by now.'
    ],
    fx: [['flag', 'newyear']] },

  { id: 'a4-confession', act: 4, kind: 'main', title: '1979', place: 'hotel', mood: 'night', req: { done: ['a4-newyear'] }, who: ['seiji', 'ono'], lead: 'seiji', heatCap: 0,
    teaser: 'Seiji is ready to tell it.',
    beats: [
      'Seiji\'s sickroom. He tells Yash everything: Jaipur, 1979, two young men and a half-built haveli; the investor money; the night Seiji took the plans and the money and left Dev to face the debts alone.',
      'He says the trust was never generosity. It was a test of whether a Verma would turn out better than his sons. "You did. That is my punishment."',
      'He asks Yash to visit Tamayura for him, because there is a woman there he promised something to fifty years ago.'
    ],
    fx: [['flag', 'rev4'], ['fact', 'yash', 'Seiji confessed he stole the plans and money in 1979 and left Grandpa Dev with the debts.']] },

  { id: 'a4-sumire', act: 4, kind: 'main', title: 'A Promise in Asagaya', place: 'tam-bar', mood: 'night', req: { done: ['a4-confession'] }, who: ['sumire', 'mio', 'seiji'], lead: 'sumire', heatCap: 0,
    teaser: 'Seiji, in a wheelchair, at Grandma Sumire\'s mahjong table.',
    beats: [
      'Yash brings Seiji to Tamayura after closing. Sumire looks at the old man in the wheelchair for a long time.',
      'They play one hand of mahjong. She wins, of course. He tells her the arcade will not be sold while he lives. She says "Then live." He laughs until he coughs.',
      'Mio watches her grandmother cry for the first time in her life, and takes Yash\'s hand under the counter.'
    ],
    fx: [['bond', 'mio', 6, 'he brought Seiji home'], ['fact', 'mio', 'Yash brought Seiji to Tamayura to keep a promise to Sumire.']] },

  { id: 'a4-farewell', act: 4, kind: 'main', title: 'Snow', place: 'hotel', mood: 'night', req: { done: ['a4-sumire'] }, who: ['ono'], lead: 'ono', heatCap: 0, mourning: true,
    teaser: 'Ono calls before dawn.',
    beats: [
      'Ono calls before dawn: the Chairman died in his sleep. It is snowing.',
      'At the hotel, the family in black. Hiroshi composed, Kazuya broken, Airi standing very straight. Ono gives Yash an envelope in Seiji\'s handwriting, to be opened at the blossoms.',
      'Yash walks out into the snow. One by one, the women find him, and none of them wants anything from him tonight except to be near.'
    ],
    fx: [['flag', 'seiji-died']] },

  { id: 'a4-finale', act: 4, kind: 'finale', title: 'The Blossoms', place: 'park', mood: 'day', req: { done: ['a4-farewell'] }, who: ['hiroshi', 'kazuya', 'airi', 'ono', 'haruka', 'akari'], lead: 'airi', heatCap: 0,
    teaser: 'Cherry blossoms. The will. Twelve percent.',
    beats: [
      'Ueno park, cherry blossoms falling. The family meets under the trees as Seiji asked. Ono reads the will: the heir is chosen by the board, and the Verma trust holds the deciding vote, if Yash still holds it.',
      'Yash opens Seiji\'s envelope. One line: "Do what Dev would have done."',
      'Everyone waits for Yash.'
    ],
    choice: { q: 'Where does the twelve percent go?', options: [
      { label: 'Back Hiroshi', fx: [['ending', 'hiroshi']] },
      { label: 'Back Kazuya', fx: [['ending', 'kazuya']] },
      { label: 'Back Airi', fx: [['ending', 'airi']] },
      { label: 'Break the company up and free the arcade', fx: [['ending', 'break']] }
    ] },
    fx: [['act', 5]] },

  /* ================= HER STAGE SCENES ================= */
  { id: 'airi-spark', kind: 'stage', stage: ['airi', 2], title: 'Rain on the Steps', place: 'yanaka', mood: 'night', act: 1, req: { stage: { airi: 1 }, bond: { airi: 30 } }, who: ['airi'], lead: 'airi', heatCap: 2,
    teaser: 'One umbrella, the Yanaka steps, and the ring in her pocket.',
    beats: ['Rain on the Yanaka steps at night; one umbrella, Airi pressed against his side. She talks about her novel and admits the hero has his eyebrow scar.', 'Under a temple roof she takes off the ring and puts it in her pocket, and looks at him and waits.', 'Whatever happens, she walks home soaked and smiling and does not put the ring back on until the ryokan gate.'],
    fx: [['fact', 'airi', 'She took off her engagement ring on the Yanaka steps in the rain, with Yash.']] },
  { id: 'airi-lover', kind: 'stage', stage: ['airi', 3], title: 'The Attic Light', place: 'airi-room', mood: 'night', act: 1, req: { stage: { airi: 2 }, bond: { airi: 55 } }, who: ['airi'], lead: 'airi', heatCap: 3,
    teaser: 'Kaede is away for the night. Airi is not.',
    beats: ['Kaede is away overnight. Airi lets Yash into her room at the ryokan, the ring box open and empty on the sill. She has written this scene already and wants to see if it is true.', 'She asks him to undress her slowly and tell her exactly what he sees; she is shaking and certain.', 'Her first night chosen for herself. Afterwards she laughs into his neck and asks him not to be careful with her any more.'],
    fx: [['prot', 'airi'], ['risk', 'airi', 8], ['fact', 'airi', 'Their first night was in her room at the ryokan while Kaede was away; condoms, her choice.']] },
  { id: 'airi-devoted', kind: 'stage', stage: ['airi', 4], title: 'Her Own Name', place: 'airi-room', mood: 'night', act: 3, req: { stage: { airi: 3 }, bond: { airi: 80 } }, who: ['airi'], lead: 'airi', heatCap: 4,
    teaser: 'Airi has decided something.',
    beats: ['Airi has finished her novel and signed it with her own name, Tachibana and Takahashi both crossed out. She gives Yash the last chapter to read in bed.', 'The last chapter is about him; she asks him to do everything in it.', 'She tells him she is breaking the engagement, whatever Hiroshi does.'],
    fx: [['flag', 'airi-free'], ['fact', 'airi', 'She finished her novel under her own name and decided to break the engagement.']] },

  { id: 'mio-spark', kind: 'stage', stage: ['mio', 2], title: 'After Closing', place: 'tam-roof', mood: 'night', act: 1, req: { stage: { mio: 1 }, bond: { mio: 30 } }, who: ['mio'], lead: 'mio', heatCap: 2,
    teaser: 'One beer on the roof, and a bet.',
    beats: ['The roof of Tamayura after closing, fairy lights and trains. Mio, apron still on, bets him a week of dishes that he would not dare.', 'She is the one who doesn\'t dare, for exactly one second.', 'She calls it a draw and says a draw means a rematch.'],
    fx: [['fact', 'mio', 'First kiss on the Tamayura roof after closing, over a bet.']] },
  { id: 'mio-lover', kind: 'stage', stage: ['mio', 3], title: 'Ren\'s Ring', place: 'tam-flat', mood: 'night', act: 1, req: { stage: { mio: 2 }, bond: { mio: 55 } }, who: ['mio'], lead: 'mio', heatCap: 3,
    teaser: 'Mio opens her kitchen drawer.',
    beats: ['Mio\'s flat above the café. She shows Yash Ren\'s ring in the kitchen drawer, then drops it in the bin without ceremony.', 'She shoves him onto the futon and tells him she keeps score, then loses count.', 'Afterwards she makes him instant ramen at 3 a.m. and calls it a date.'],
    fx: [['prot', 'mio'], ['fact', 'mio', 'She threw Ren\'s ring away the night they first slept together; she is on the pill.']] },
  { id: 'mio-devoted', kind: 'stage', stage: ['mio', 4], title: 'The Worst Night', place: 'tam-kitchen', mood: 'night', act: 2, req: { stage: { mio: 3 }, bond: { mio: 80 } }, who: ['mio'], lead: 'mio', heatCap: 4,
    teaser: 'The rent is due and Mio has stopped performing.',
    beats: ['The rent is due and short. Mio is not funny tonight; she is scrubbing a clean pot. Yash just does the dishes beside her.', 'When she finally breaks, she wants to be held down and owned until she stops thinking.', 'She tells him she has never been anyone\'s first choice. She asks him not to lie about it.'],
    fx: [['fact', 'mio', 'On her worst night he stayed and did the dishes; she let herself be first.']] },

  { id: 'saki-spark', kind: 'stage', stage: ['saki', 2], title: 'The Dare', place: 'saki-studio', mood: 'night', act: 1, req: { stage: { saki: 1 }, bond: { saki: 30 } }, who: ['saki'], lead: 'saki', heatCap: 2,
    teaser: 'Saki\'s studio after hours, and a dare.',
    beats: ['Saki\'s studio after her last client. Spotting turns into wrestling on the mats; she pins him and dares him to get out.', 'He sees the knee brace. She waits for pity and does not get it.', 'Daichi texts her mid-moment; she turns the phone face down.'],
    fx: [['risk', 'saki', 6], ['fact', 'saki', 'He saw her knee brace in the studio and didn\'t pity her.']] },
  { id: 'saki-lover', kind: 'stage', stage: ['saki', 3], title: 'Mine', place: 'saki-studio', mood: 'night', act: 1, req: { stage: { saki: 2 }, bond: { saki: 55 } }, who: ['saki'], lead: 'saki', heatCap: 3,
    teaser: 'Saki wants to lose for once.',
    beats: ['The studio, lights low, mirrors everywhere. Saki tells him flatly she wants to be overpowered and called his, and that she brought condoms.', 'Sweat, mats, the mirror; she fights for every inch and wants to lose.', 'After, unexpectedly soft: she massages his shoulders and says Daichi has never once asked what she wanted.'],
    fx: [['prot', 'saki'], ['risk', 'saki', 8], ['fact', 'saki', 'Their first time was on the studio mats; she wanted to be overpowered.']] },
  { id: 'saki-devoted', kind: 'stage', stage: ['saki', 4], title: 'Both', place: 'track', mood: 'night', act: 3, req: { stage: { saki: 3 }, bond: { saki: 80 } }, who: ['saki'], lead: 'saki', heatCap: 4,
    teaser: 'The empty track at night.',
    beats: ['The empty track at night. Saki has decided: she is leaving Daichi and the sponsorship, and she will run anyway.', 'She wants him on the infield grass under the floodlights, fast and rough, to prove she can be strong and wanted at once.', 'She makes him promise to be at the line next season.'],
    fx: [['flag', 'saki-free'], ['fact', 'saki', 'She left Daichi and the sponsorship and decided to run on her own terms.']] },

  { id: 'akari-spark', kind: 'stage', stage: ['akari', 2], title: 'Office Hours', place: 'econ1', mood: 'night', act: 1, req: { stage: { akari: 1 }, bond: { akari: 30 } }, who: ['akari'], lead: 'akari', heatCap: 2,
    teaser: 'A late argument behind the red door.',
    beats: ['Late, behind the red door, the building empty. An argument about his essay gets personal and then very quiet.', 'Akari tells him precisely what would happen if she kissed him, as an academic hypothesis.', 'Rika\'s footsteps in the corridor. Akari smooths her skirt and says, "We will continue this."'],
    fx: [['risk', 'akari', 6], ['fact', 'akari', 'A first kiss in her office, interrupted by Rika in the corridor.']] },
  { id: 'akari-lover', kind: 'stage', stage: ['akari', 3], title: 'The Lesson', place: 'akari-home', mood: 'night', act: 2, req: { stage: { akari: 2 }, bond: { akari: 55 } }, who: ['akari'], lead: 'akari', heatCap: 3,
    teaser: 'Kazuya is in Singapore. Akari has prepared.',
    beats: ['Akari\'s apartment, Kazuya\'s shoes gone from the door. She has set the terms like a syllabus: the frame is theirs, the words to stop are hers and his, real grades are never part of it.', 'She directs every move in a low exact voice until her sentences start coming apart.', 'After, in Kazuya\'s bathrobe, she asks him whether she was interesting only because she was forbidden.'],
    fx: [['prot', 'akari'], ['risk', 'akari', 8], ['fact', 'akari', 'Their first night was at her apartment while Kazuya was in Singapore; she is on the pill.']] },
  { id: 'akari-devoted', kind: 'stage', stage: ['akari', 4], title: 'Please, Professor', place: 'econ1', mood: 'night', act: 3, req: { stage: { akari: 3 }, bond: { akari: 80 } }, who: ['akari'], lead: 'akari', heatCap: 4,
    teaser: 'Akari stops grading herself.',
    beats: ['Akari publishes the anonymous essay under her own name and comes to her office afterwards shaking.', 'She wants to be undone on her own desk, completely, by someone who takes her mind seriously.', 'She tells him she is leaving Kazuya, because of Kazuya and because of her, not because of him.'],
    fx: [['flag', 'akari-free'], ['fact', 'akari', 'She published under her own name and decided to leave Kazuya.']] },

  { id: 'haruka-spark', kind: 'stage', stage: ['haruka', 2], title: 'The Private Lift', place: 'hotel', mood: 'night', act: 1, req: { stage: { haruka: 1 }, bond: { haruka: 30 } }, who: ['haruka'], lead: 'haruka', heatCap: 2,
    teaser: 'After the gala, the private lift stops between floors.',
    beats: ['After a hotel gala, Haruka takes the private lift with Yash. Between floors she presses the stop button.', 'She says she wants to know one thing that is not useful. Her hand on his chest, to stop him, and then not.', 'The lift moves again; the doors open on a security guard. She is "Mrs. Tachibana" again in a heartbeat.'],
    fx: [['risk', 'haruka', 8], ['fact', 'haruka', 'In the stalled private lift after the gala, she and Yash nearly crossed the line.']] },
  { id: 'haruka-lover', kind: 'stage', stage: ['haruka', 3], title: 'Room 1203', place: 'hotel', mood: 'night', act: 2, req: { stage: { haruka: 2 }, bond: { haruka: 55 } }, who: ['haruka'], lead: 'haruka', heatCap: 3,
    teaser: 'A suite for a conference she is not attending.',
    beats: ['A suite at the Tachibana Grand booked under a conference. Haruka in stockings and heels and nothing she has to be.', 'She commands everything, then lets go completely for the first time in her life.', 'After, in the dark, she tells him about London and the children and the plan, and asks him not to say anything useful.'],
    fx: [['prot', 'haruka'], ['risk', 'haruka', 10], ['fact', 'haruka', 'Their first night was in Room 1203 of her husband\'s hotel; she told him her plan to leave.']] },
  { id: 'haruka-devoted', kind: 'stage', stage: ['haruka', 4], title: 'Nothing to Offer', place: 'found', mood: 'night', act: 3, req: { stage: { haruka: 3 }, bond: { haruka: 80 } }, who: ['haruka'], lead: 'haruka', heatCap: 4,
    teaser: 'Haruka has resigned. Tonight she is nobody.',
    beats: ['Haruka has written her resignation from the Foundation and left it unsigned on her desk. Tonight she has nothing to offer anyone.', 'She wants him to take her on that desk as if she were nobody, and to make her beg.', 'She signs the letter afterwards with his pen.'],
    fx: [['flag', 'haruka-free'], ['fact', 'haruka', 'She resigned from the Foundation and chose her own life.']] },

  { id: 'kaede-spark', kind: 'stage', stage: ['kaede', 2], title: 'Sketchbook', place: 'nak-attic', mood: 'night', act: 1, req: { stage: { kaede: 1 }, bond: { kaede: 30 } }, who: ['kaede'], lead: 'kaede', heatCap: 2,
    teaser: 'Kaede wants to draw him.',
    beats: ['Kaede\'s attic under the ryokan roof, drawings everywhere, some of them of him. She asks him to sit for her.', 'Then to take his shirt off. Then she puts the brush down and stops pretending.', 'She sends him home before it goes further and says "Ara" to herself in the dark.'],
    fx: [['fact', 'kaede', 'In her attic she drew him with his shirt off and stopped pretending it was about the drawing.']] },
  { id: 'kaede-lover', kind: 'stage', stage: ['kaede', 3], title: 'Say It', place: 'nak-attic', mood: 'night', act: 2, req: { stage: { kaede: 2 }, bond: { kaede: 55 } }, who: ['kaede'], lead: 'kaede', heatCap: 3,
    teaser: 'Kaede asks what he wants, by name.',
    beats: ['The ryokan asleep. Kaede kneels on the attic tatami and asks him what he wants, and makes him say it with her name in it.', 'The kimono unwrapped one layer at a time; warm oil; slow, ritual, devastating.', 'After, she sketches him half asleep and asks how she will ever tell Airi.'],
    fx: [['prot', 'kaede'], ['fact', 'kaede', 'Their first night was in her attic; she made him say her name.']] },
  { id: 'kaede-devoted', kind: 'stage', stage: ['kaede', 4], title: 'The Rope', place: 'nak-attic', mood: 'night', act: 3, req: { stage: { kaede: 3 }, bond: { kaede: 80 } }, who: ['kaede'], lead: 'kaede', heatCap: 4,
    teaser: 'Kaede shows him the box she has never opened for anyone.',
    beats: ['Kaede opens a lacquered box of soft hemp rope. Ground ties only, safety shears beside the tatami; "Come here" begins it, his saying "Kaede" ends it.', 'She rigs him or lets him rig her, by her own choice tonight, with quiet exact instructions.', 'After, she tells him she has decided to tell Airi the truth.'],
    fx: [['flag', 'kaede-told'], ['fact', 'kaede', 'She opened her rope box for him and decided to tell Airi the truth.']] },

  /* ================= PARTNERS CLOSING IN (by Risk) ================= */
  { id: 'r-ren', kind: 'rival', title: 'Ren Notices', place: 'nak', mood: 'night', act: 1, req: { risk: { airi: 35 }, stage: { airi: 2 } }, who: ['ren', 'airi'], lead: 'airi', heatCap: 1,
    teaser: 'Ren comes to the ryokan unannounced.',
    beats: ['Ren arrives at the ryokan unannounced while Yash is there. He looks at Airi\'s bare ring finger and at Yash.', 'Ren is not angry. He is tired. He says Hiroshi will ask him things and he would rather not know the answers.', 'He leaves, and Airi asks Yash whether Ren is a better man than she thought, or just a better liar.'],
    fx: [['risk', 'airi', -10], ['flag', 'ren-knows']] },
  { id: 'r-daichi', kind: 'rival', title: 'Daichi\'s Phone', place: 'track', mood: 'day', act: 1, req: { risk: { saki: 35 }, stage: { saki: 2 } }, who: ['daichi', 'saki'], lead: 'saki', heatCap: 0,
    teaser: 'Daichi has been reading Saki\'s messages.',
    beats: ['Daichi confronts Saki at the track with her phone in his hand, in front of the team.', 'He calls Yash "the help" and tells Saki the sponsor will hear about this. Saki goes very quiet.', 'When Daichi leaves, Saki tells Yash she is not sorry, and she is scared.'],
    fx: [['risk', 'saki', -10], ['flag', 'daichi-knows']] },
  { id: 'r-kazuya', kind: 'rival', title: 'Kazuya Comes Home Early', place: 'akari-home', mood: 'night', act: 2, req: { risk: { akari: 35 }, stage: { akari: 2 } }, who: ['akari', 'kazuya'], lead: 'akari', heatCap: 0,
    teaser: 'A key in the door.',
    beats: ['A key in the door: Kazuya home a day early, while Yash is there "for his thesis".', 'Kazuya is all charm, pours three drinks, and asks Yash a lot of friendly questions while Akari stands very still.', 'At the door he tells Yash, smiling, that he hopes his wife is being a good mentor.'],
    fx: [['risk', 'akari', -10], ['flag', 'kazuya-suspects']] },
  { id: 'r-hiroshi', kind: 'rival', title: 'Hiroshi\'s Dinner', place: 'hotel', mood: 'night', act: 2, req: { risk: { haruka: 35 }, stage: { haruka: 2 } }, who: ['hiroshi', 'haruka'], lead: 'haruka', heatCap: 0,
    teaser: 'Hiroshi invites the Fellow to dinner with his wife.',
    beats: ['Hiroshi invites Yash to a private dinner with himself and Haruka. Three people, one table, a great deal of silver.', 'Hiroshi talks about loyalty and photographs, never once looking at his wife.', 'Under the table Haruka\'s foot finds Yash\'s ankle, and stays.'],
    fx: [['risk', 'haruka', -5], ['flag', 'hiroshi-suspects']] },

  /* ================= TWO OF THEM ================= */
  { id: 'h-airi-mio', kind: 'harem', title: 'Old Friends', place: 'tam-cafe', mood: 'day', act: 1, req: { stage: { airi: 2, mio: 2 }, flags: ['airi-why'] }, who: ['airi', 'mio'], lead: 'mio', heatCap: 1,
    teaser: 'Airi walks into Tamayura for the first time in two years.',
    beats: ['Airi walks into Tamayura for the first time since the engagement. The café goes silent. Mio puts down a tray very carefully.', 'Yash is the only person in the room both of them will look at.', 'If Airi tells Mio why she said yes to Ren, it will change everything between them.'],
    choice: { q: 'Do you help Airi tell Mio the truth?', options: [
      { label: 'Yes, tell her everything', fx: [['stance', 'airi', 'mio', 2], ['bond', 'airi', 4, 'he stood by her'], ['bond', 'mio', 4, 'the truth at last']] },
      { label: 'No, it is Airi\'s secret', fx: [['stance', 'airi', 'mio', 1]] }
    ] } },
  { id: 'h-airi-kaede', kind: 'harem', title: 'The Drawing', place: 'nak', mood: 'night', act: 2, req: { stage: { airi: 3, kaede: 3 } }, who: ['airi', 'kaede'], lead: 'kaede', heatCap: 1,
    teaser: 'Airi finds a drawing in the attic.',
    beats: ['Airi finds Kaede\'s drawing of Yash in the attic. She brings it down to the kitchen where they are both sitting.', 'The three of them, one kitchen table, every word costing something.', 'Kaede asks Airi, not Yash, what she wants.'],
    choice: { q: 'What do you say?', options: [
      { label: 'Tell them both the truth', fx: [['stance', 'airi', 'kaede', 1], ['flag', 'airi-kaede-open']] },
      { label: 'Leave them to talk alone', fx: [['stance', 'airi', 'kaede', 0]] }
    ] } },
  { id: 'h-mio-saki', kind: 'harem', title: 'Rematch', place: 'karaoke', mood: 'night', act: 2, req: { stage: { mio: 2, saki: 2 } }, who: ['mio', 'saki'], lead: 'saki', heatCap: 2,
    teaser: 'Mio and Saki, a karaoke booth, and a contest about him.',
    beats: ['Mio and Saki end up in the same karaoke booth with Yash and turn it into a competition: songs, dares, then who can make him blush first.', 'The rivalry gets hot, then funny, then something else.', 'They call it a draw and look at each other like it isn\'t.'],
    fx: [['stance', 'mio', 'saki', 1]] },
  { id: 'h-wives', kind: 'harem', title: 'Sisters-in-Law', place: 'izakaya', mood: 'night', act: 3, req: { stage: { akari: 3, haruka: 3 } }, who: ['akari', 'haruka'], lead: 'haruka', heatCap: 1,
    teaser: 'Haruka and Akari both know. They want a drink with him. Together.',
    beats: ['Haruka and Akari, both Tachibana wives, both sleeping with the same young man, sit across from him in an izakaya booth.', 'They expect to hate each other. Instead they discover they hate the same men.', 'By the third drink they are planning, and he is the only one who doesn\'t know what.'],
    fx: [['stance', 'akari', 'haruka', 2]] }
];

/* the endings: what the vote did, told from the save (the writer narrates; these are the facts) */
HI.endings = {
  hiroshi: 'Hiroshi became Chairman with the Verma vote. He kept his word to Yash in public and nothing else. The arcade fell within a year.',
  kazuya: 'Kazuya became Chairman, and with Akari\'s help paid back what he took. The arcade was spared, for now.',
  airi: 'Airi Takahashi, who wanted none of it, became the Tachibana heir and the first person in the family to ask the arcade what it wanted.',
  break: 'Yash used the vote to break the company up. The hotels were sold, the arcade was freed, and the Verma Haveli in Jaipur got its stepwell back.'
};

/* after the blossoms: the epilogue, told from the save ({ending} and {women} are filled by the engine) */
HI.storylets.push({ id: 'a5-epilogue', act: 5, kind: 'main', auto: true, title: 'After the Blossoms', place: 'park', mood: 'day', who: [], heatCap: 1,
  teaser: 'What the year made.',
  beats: ['What the vote did: {ending}', 'Each woman, as she now is with him: {women}. One short moment with each who is still his.', 'End on one image, not a summary. The story goes on.'],
  fx: [['flag', 'epilogue']] });
