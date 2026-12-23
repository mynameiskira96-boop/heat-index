/* HEAT INDEX story: the spine. Each act's main scenes and its finale, in the order the acts run, then the endings.
   Every content file (story, routes, secrets, harem, town, dreams) holds storylets of one kind; the shape is the same everywhere:
   id, kind, act, title, place, mood, req, who, lead, heatCap, dress (what the women wear, a key of HI.WARDROBE; optional), teaser, beats (one fixed beat per turn), fx, choice.
   fx: ['heart'|'heat'|'standing', who, n, why] ['flag'|'unflag', key] ['stance', a, b, d] ['fact', who, text] ['suspicion'|'face', partner, n]
       ['pstate', partner, state] ['nerve', who, n] ['estrange', who, scenes] ['prot', who] ['meet', who] ['act', n] ['ending', key] ['harem', d]
   bring: 'harem' (the women who are his join the roster) · learns: true (the women here find out about each other)
   '{lead}' as an fx person = the woman the scene was about when it opened (a3-photos)
   req: acts ([acts it can be offered in]; without it, its act and every later one) · done, any (storylets) · flags, anyFlag, not (flags) · heart, heat ({who: stage}) · standing · met · suspicion, faceBelow, pstate (partners)
        · stance ({'a|b': n}) · harem (n women his) · household · ending ([keys])
        · before ([storylets]: gone once one of them is done).
   Choice options take the same req keys; `why` is the line shown when an option is closed. */
HI.ACTS = [
  null,
  { title: 'Act 1: The Fellow', question: 'Why did Seiji choose him, and who will he become to these women?' },
  { title: 'Act 2: Heat Wave', question: 'Can he keep more than one of them?' },
  { title: 'Act 3: Exposure', question: 'What will each affair cost, and who pays?' },
  { title: 'Act 4: Succession', question: 'What will he do with power he never asked for?' },
  { title: 'After the Blossoms', question: 'The life he built.' }
];

/* the main story, act by act, in the order it is told: the hub offers one next scene, the first here that is open and not done.
   A scene that depends on an earlier choice (the red tassel, Kazuya's two scenes, the wedding) is passed over when it does not apply. */
HI.SPINE = [
  null,
  ['a1-arrival', 'a1-tamayura', 'a1-family', 'a1-dinner', 'a1-mentor', 'a1-track', 'a1-raghav', 'a1-foundation', 'a1-kazuya', 'a1-holdouts', 'a1-ren', 'a1-study', 'a1-rainy', 'a1-hiroshi', 'a1-fitting', 'a1-photo', 'a1-finale'],
  ['a2-villa', 'a2-beach', 'a2-letter', 'a2-fireworks', 'a2-war'],
  ['a3-shadow', 'a3-race', 'a3-courted', 'a3-spy', 'a3-photos'],
  ['a4-newyear', 'a4-out', 'a4-confession', 'a4-kazuya-out', 'a4-kazuya-debt', 'a4-sumire', 'decide-airi', 'a4-farewell', 'a4-finale'],
  ['a5-morning', 'a5-dadi', 'a5-household', 'a5-finale', 'a5-epilogue']
];

HI.storylets = [];
HI.storylets.push(
  /* ======================= ACT 1: THE FELLOW ======================= */
  { id: 'a1-arrival', kind: 'main', act: 1, auto: true, title: 'The Scholar House', place: 'res-304', mood: 'night', who: ['genda', 'kaede'], lead: 'kaede', heatCap: 1,
    teaser: 'A key, a narrow room, and the woman next door.',
    beats: [
      'Night. Mr. Genda shows Yash his room in the Tachibana scholar house: the rules (no guests after ten, no scandal, Sunday dinner is not optional) and a key on a red tassel. Genda says the Chairman chose this year\'s Fellow himself, then looks as if he wishes he had not said it.',
      'A knock: Kaede, the ryokan owner from next door, in an indigo kimono with a lacquered tray of dinner. She looks him over slowly, as if deciding something. She says she feeds the Fellows; last year\'s, Raghav next door, stopped eating near the end of his year, and she would rather this one did not.',
      'Kaede lingers in the doorway and asks whether his grandfather was Dev Verma of Jaipur. When he says yes, she nods, says Seiji asked her to feed this Fellow well, and goes before he can ask why.'],
    fx: [['meet', 'kaede'], ['heart', 'kaede', 6, 'dinner on a tray'], ['fact', 'kaede', 'She feeds the Fellows most nights; she asked Yash about his grandfather on his first night.']] },
  { id: 'a1-dinner', kind: 'main', act: 1, title: 'Sunday Dinner', place: 'hotel', mood: 'night', req: { done: ['a1-arrival'] }, who: ['seiji', 'hiroshi', 'haruka', 'kazuya', 'akari', 'airi', 'ren'], lead: 'airi', heatCap: 1,
    teaser: 'The whole family at one long table, and every one of them watching the new boy.',
    beats: [
      'The private dining room of the Tachibana Grand. Seiji at the head, thin and sharp-eyed, introduces Yash as "my Fellow". Hiroshi, cold and exact, and his wife Haruka in lilac and heels, who runs the Foundation that pays for Yash. Kazuya, charming, already on his third glass, and his wife Akari, who will be Yash\'s mentor and says nothing.',
      'Airi arrives late with her fiancé Ren and sits opposite Yash. She turns her engagement ring under the table the whole meal. Haruka asks Yash a pointed question about Jaipur; Seiji watches his answer, not his face.',
      'Seiji announces, between courses, that he will name his heir when the cherry blossoms come again. Nobody eats after that. As the table breaks up, Airi passes Yash in the corridor and says, very quietly, "Don\'t let them make you into one of their things."'],
    fx: [['meet', 'haruka'], ['meet', 'akari'], ['meet', 'airi'], ['heart', 'airi', 6, 'a warning in the corridor'], ['heart', 'haruka', 4, 'his answer about Jaipur'], ['heart', 'akari', 3, 'he held his own'], ['fact', 'airi', 'At the first Sunday dinner she warned Yash not to let the family make him one of their things.'], ['flag', 'heir-announced']] },
  { id: 'a1-tamayura', kind: 'main', act: 1, title: 'Tamayura', place: 'tam-cafe', mood: 'day', req: { done: ['a1-arrival'] }, who: ['raghav', 'mio', 'koji', 'sumire'], lead: 'mio', heatCap: 1,
    teaser: 'Raghav drags him to Asagaya for the best curry in Tokyo and the angriest barista.',
    beats: [
      'Raghav, last year\'s Fellow who lives next door, takes Yash to Tamayura in the Pearl Center arcade. Mio Suzuki runs it at full speed in an apron, bossing Koji, trading insults with regulars, beautiful and furious. She clocks the Tachibana Fellowship lanyard and her face shuts.',
      'Ren Kimura walks in smiling with a folder: the company\'s final offer for the arcade. Mio knows him far too well. Grandma Sumire, at her mahjong table, says two words to Ren that make him leave.',
      'Mio slams a plate of curry in front of Yash, "on the house, because you look like you need it, Chai-boy", and asks what the Tachibana want with a boy from Jaipur. She does not believe his answer, and she wants to.'],
    fx: [['meet', 'mio'], ['heart', 'mio', 5, 'he did not run'], ['fact', 'mio', 'Ren brought the company\'s final offer for the arcade while Yash was there.'], ['flag', 'buyout-known']] },
  { id: 'a1-track', kind: 'main', act: 1, title: '6:30', place: 'track', mood: 'day', req: { done: ['a1-dinner'] }, who: ['saki', 'daichi', 'natsu'], lead: 'saki', heatCap: 1,
    teaser: 'A dawn run, a woman who does not slow down, and her boyfriend with a stopwatch.',
    beats: [
      'Dawn at the university track. Yash runs to clear his head. A tall tan woman laps him twice, then a third time just to make a point: Saki Hayashi. She dares him to one more lap and beats him, laughing.',
      'Daichi Tachibana arrives with a stopwatch and calls Saki "babe" like a brand. He knows exactly who Yash is: "Grandpa\'s pet." Saki says nothing, and Yash sees her favour her left knee when Daichi is not looking.',
      'Natsu, Saki\'s teammate, tells Yash loudly that Saki runs here every day at 6:30 and "would never ask anyone to come". Saki throws a water bottle at her.'],
    fx: [['meet', 'saki'], ['heart', 'saki', 6, 'he kept up, nearly'], ['fact', 'saki', 'Yash noticed her favouring her left knee at the track.']] },
  { id: 'a1-mentor', kind: 'main', act: 1, title: 'Red Ink', place: 'econ1', mood: 'day', req: { done: ['a1-dinner'] }, who: ['akari'], lead: 'akari', heatCap: 1,
    teaser: 'His mentor has read everything he has ever written, and marked it.',
    beats: [
      'Akari\'s office behind the red door. She has his application essay marked in red from top to bottom. She tells him the Fellowship requires her signature at the end of the year and that she does not sign things she does not believe.',
      'She tests him with a real argument about family companies and who they are for. When he pushes back properly, she uncaps her pen, writes nothing, caps it.',
      'As he leaves she asks, too casually, whether Seiji said why he chose him. When Yash says no, she looks relieved and worried at the same time.'],
    fx: [['heart', 'akari', 6, 'he argued properly'], ['fact', 'akari', 'She is Yash\'s Fellowship mentor and must sign off on his year.']] },
  { id: 'a1-foundation', kind: 'main', act: 1, title: 'The One Rule', place: 'found', mood: 'day', req: { done: ['a1-mentor'] }, who: ['haruka'], lead: 'haruka', heatCap: 1,
    teaser: 'Haruka explains the Fellowship\'s only rule.',
    beats: [
      'Haruka\'s glass office at the top of the Foundation. She is all command: the Fellowship\'s one rule is that a Fellow brings no scandal on the family. "One photograph, Mr. Verma, and you are on a flight to Jaipur. I would hate that. The paperwork alone."',
      'Off the record, her voice drops into London and dry jokes. She asks what he actually thinks of the family, and his honest answer makes her go very still.',
      'She walks him to the private lift and straightens his tie with slow fingers. "The last Fellow was clever too," she says. "Be cleverer."'],
    fx: [['heart', 'haruka', 6, 'an honest answer'], ['flag', 'rule-known'], ['fact', 'haruka', 'She told Yash the Fellowship\'s one rule: no scandal, or he goes home.']] },
  { id: 'a1-study', kind: 'main', act: 1, title: 'Shogi', place: 'hotel', mood: 'night', req: { done: ['a1-foundation', 'a1-tamayura', 'a1-track'] }, who: ['seiji', 'ono'], lead: 'seiji', heatCap: 0,
    teaser: 'Seiji summons him for a game.',
    beats: [
      'Mr. Ono brings Yash to Seiji\'s private study high in the hotel. Seiji, pale, plays shogi and asks about Jaipur, the heat, Yash\'s father\'s hotel, whether the old haveli still has its stepwell.',
      'Seiji knows things he should not know about the Vermas. He asks whether Yash\'s grandfather ever talked about Japan. When Yash says no, Seiji smiles as if that hurt.',
      'He wins the game and tells Yash that a man shows who he is by what he does when nobody owes him anything. Ono shows Yash out; a framed photograph on the wall has been turned to face it.'],
    fx: [['flag', 'met-seiji'], ['fact', 'yash', 'Seiji asked about Grandpa Dev and the Verma Haveli as if he had seen it.']] },
  { id: 'a1-holdouts', kind: 'main', act: 1, title: 'The Holdouts', place: 'tam-bar', mood: 'night', req: { done: ['a1-tamayura'] }, who: ['mio', 'sumire', 'tora', 'ume', 'koji'], lead: 'mio', heatCap: 1,
    teaser: 'Mio gathers the arcade to decide whether to sell.',
    beats: [
      'After closing, Tamayura is full of arcade shopkeepers: Tora-san from the tofu shop, Ume-san from the alterations stall, others. Mio runs the meeting like a bar fight. The offer is generous and everyone is tired.',
      'Tora-san is ready to sign. Mio turns to Yash in front of everyone: he knows how the Tachibana think, so what would he do?',
      'Whatever he says, Grandma Sumire ends the meeting with one line about a poor boy from this arcade who once promised her it would never be sold. Mio has never heard that story.'],
    fx: [['fact', 'mio', 'Grandma Sumire said a poor boy from the arcade once promised her it would never be sold.']],
    choice: { q: 'What do you tell the holdouts?', options: [
      { label: 'Hold out together', fx: [['flag', 'holdouts-united'], ['heart', 'mio', 6, 'he stood with the arcade']] },
      { label: 'Take the money while it is good', fx: [['flag', 'holdouts-split'], ['heart', 'mio', -4, 'he told them to sell']] }
    ] } },
  { id: 'a1-fitting', kind: 'main', act: 1, title: 'The Dress', place: 'street', mood: 'day', req: { done: ['a1-dinner'] }, who: ['airi'], lead: 'airi', heatCap: 1,
    teaser: 'Airi needs a neutral opinion on her engagement dress.',
    beats: [
      'Airi asks Yash to come to her engagement-party dress fitting because "you are the only person who does not want anything from me". A boutique, a curtain, Airi stepping out in ivory silk that clings everywhere.',
      'She asks him if she looks happy. Not beautiful: happy.',
      'Afterwards, on the street, she tells him why she said yes to Ren: Hiroshi will take Kaede\'s ryokan if she doesn\'t. She makes him promise not to tell Kaede.'],
    fx: [['heart', 'airi', 6, 'he told her the truth about the dress'], ['flag', 'airi-why'], ['fact', 'airi', 'She told Yash she agreed to marry Ren because Hiroshi threatened Kaede\'s ryokan. Kaede must not know.']] },
  { id: 'a1-photo', kind: 'main', act: 1, reveals: 'rev1', title: 'The Photograph', place: 'hotel', mood: 'night', req: { done: ['a1-study'] }, who: ['ono'], lead: 'ono', heatCap: 0,
    teaser: 'The picture on Seiji\'s wall, turned to face it.',
    beats: [
      'Seiji is unwell; Ono asks Yash to wait in the study. Alone, Yash turns the framed photograph around.',
      'Two young men in 1979, squinting in Jaipur sun in front of a half-built haveli: a young Seiji Tachibana and Yash\'s grandfather, Dev Verma, arms around each other\'s shoulders.',
      'Ono returns, sees the photograph in Yash\'s hands, and says only: "The Chairman will tell you when he is ready. Please do not make him do it sooner." He takes it gently and turns it back.'],
    fx: [['flag', 'rev1'], ['fact', 'yash', 'A 1979 photograph shows Seiji and Grandpa Dev as young partners in Jaipur.']] },
  { id: 'a1-finale', kind: 'finale', act: 1, title: 'The Engagement Party', place: 'hotel', mood: 'night', req: { done: ['a1-photo'] }, who: ['airi', 'seiji', 'ren', 'hiroshi', 'haruka', 'akari', 'kaede'], lead: 'airi', heatCap: 2,
    teaser: 'Airi and Ren\'s engagement party. Everyone is there. Something breaks.',
    beats: [
      'The Tachibana Grand ballroom: a string quartet, the whole family, Kaede invited as Airi\'s mother and seated far from Seiji. Airi in ivory silk beside Ren, smiling for photographs like a hostage. Every woman Yash knows is in this room.',
      'Seiji rises to toast the couple, sways, and collapses in front of three hundred guests. Chaos; Hiroshi takes command of the room before anyone takes care of his father; Ono and the doctors carry Seiji out.',
      'On the empty roof terrace, Airi finds Yash. She takes the ring off and sets it on the railing. She says she cannot breathe in that room. What happens next is up to them.'],
    fx: [['flag', 'seiji-collapsed'], ['act', 2]],
    choice: { q: 'On the roof, with the ring on the railing:', options: [
      { label: 'Kiss her', fx: [['flag', 'roof-kiss'], ['heart', 'airi', 8, 'the roof'], ['suspicion', 'ren', 10], ['fact', 'airi', 'On the hotel roof, with her ring off, she kissed Yash the night Seiji collapsed.']] },
      { label: 'Hold her and wait', fx: [['flag', 'roof-held'], ['heart', 'airi', 6, 'he stayed'], ['fact', 'airi', 'On the hotel roof the night Seiji collapsed, Yash held her and asked for nothing.']] }
    ] } },
  { id: 'a1-hiroshi', kind: 'main', act: 1, title: 'The Elder Son', place: 'admin', mood: 'day', req: { done: ['a1-dinner'] }, who: ['hiroshi', 'ono'], lead: 'hiroshi', heatCap: 0,
    teaser: 'Hiroshi Tachibana would like five minutes. He has scheduled four.',
    beats: [
      'The fortieth floor of Tachibana tower. Hiroshi receives Yash at a glass desk with nothing on it, and does not stand.',
      'Perfectly polite, he explains that Fellows come and go, that his father has sentimental whims, and that the Fellowship\'s one rule is enforced by people like him.',
      'He asks how the Verma Haveli in Jaipur is managing its loan payments, which nobody told him about, then thanks Yash for his time.'],
    fx: [['standing', 'hiroshi', -10], ['fact', 'yash', 'Hiroshi knows about the Verma Haveli in Jaipur and made sure Yash knew he knew.']] },
  { id: 'a1-raghav', kind: 'main', act: 1, title: 'The File', place: 'res-305', mood: 'night', req: { done: ['a1-tamayura'] }, who: ['raghav'], lead: 'raghav', heatCap: 0,
    teaser: 'Raghav was thrown out of the Fellowship. He wants Yash to know why.',
    beats: [
      'Raghav\'s room, chess mid-game, chai from the pressure cooker. He tells Yash he lost the Fellowship last year for opening a file he was not meant to see.',
      'He says it was an old partnership paper from India, signed by two men, and the day after he opened it Genda and Ono both watched him leave. He will not say whose names were on it.',
      'He tells Yash to keep his eyes open and his door locked, and checkmates him in two moves.'],
    fx: [['standing', 'raghav', 8], ['flag', 'raghav-file'], ['fact', 'yash', 'Raghav lost the Fellowship for opening an old file from India; he will not say what was in it.']] },
  { id: 'a1-ren', kind: 'main', act: 1, title: 'Ren\'s Offer', place: 'maru', mood: 'day', req: { done: ['a1-holdouts'] }, who: ['ren'], lead: 'ren', heatCap: 0,
    teaser: 'Ren Kimura buys Yash an expensive coffee and makes him an offer.',
    beats: [
      'A glass café in Marunouchi. Ren buys Yash the most expensive coffee on the menu and talks like a friend.',
      'The offer: help convince the arcade holdouts to sell, and Ren will make sure the Fellowship ends with a job at the company.',
      'He mentions Mio once, lightly, and Airi once, more lightly. He smiles the whole time.'],
    choice: { q: 'What do you tell Ren?', options: [
      { label: 'No, and tell him why', fx: [['standing', 'ren', -12], ['heart', 'mio', 3, 'he turned Ren down'], ['flag', 'ren-refused']] },
      { label: 'Say you will think about it', fx: [['standing', 'ren', 4], ['flag', 'ren-stalled']] },
      { label: 'Laugh in his face', fx: [['standing', 'ren', -20], ['heat', 'mio', 3, 'she heard about it'], ['flag', 'ren-refused']] }
    ] } },
  { id: 'a1-kazuya', kind: 'main', act: 1, title: 'Poker Night', place: 'hotel', mood: 'night', req: { done: ['a1-dinner'] }, who: ['kazuya'], lead: 'kazuya', heatCap: 0,
    teaser: 'Kazuya invites the Fellow to his "little game".',
    beats: [
      'A private room at the Tachibana Grand: cigars, cards, men who own things. Kazuya, charming and too loud, pulls Yash into the game.',
      'Kazuya loses, laughs, signs an IOU on a napkin, loses again. Nobody at the table looks surprised; they have seen him sign before.',
      'At the door, slightly drunk, he asks Yash not to mention the game to Akari. "She worries. She is very clever."'],
    fx: [['standing', 'kazuya', 5], ['flag', 'kazuya-cards'], ['fact', 'yash', 'Kazuya gambles heavily at private games and asked Yash not to tell Akari.']] },
  { id: 'a1-rainy', kind: 'main', act: 1, title: 'Rainy Season', place: 'res-lobby', mood: 'night', req: { done: ['a1-dinner'], any: ['airi-close', 'mio-close', 'saki-close', 'akari-close', 'haruka-close', 'kaede-close'] }, who: ['genda'], lead: 'genda', heatCap: 0,
    teaser: 'The rains come. Genda has a new rule.',
    beats: [
      'The rainy season arrives all at once. Mr. Genda posts a new rule in the scholar house lobby: no visitors after nine, by order, and he will be checking.',
      'He questions Yash about a pair of women\'s umbrellas seen at the door, getting the details hilariously wrong.',
      'He confiscates one umbrella "as evidence". Raghav, passing, says it is his.'],
    fx: [['standing', 'genda', -4], ['standing', 'raghav', 4]] },
  { id: 'a1-family', kind: 'main', act: 1, title: 'Voice Notes from Jaipur', place: 'res-304', mood: 'night', req: { done: ['a1-arrival'] }, who: ['mummy', 'papa', 'dadi'], lead: 'mummy', heatCap: 0,
    teaser: 'Eleven voice notes from Mummy. And one call from Papa.',
    beats: [
      'Eleven voice notes from Mummy: is he eating, is it cold, who are these Tachibana people, is he eating.',
      'Then Papa calls, which he never does. The Verma Haveli is behind on its loans again; he says it like a joke and it is not one.',
      'Dadi takes the phone last. She asks only whether the old man, Seiji, has spoken to him yet. When he says not really, she says "he will", and hangs up before he can ask about what.'],
    fx: [['flag', 'haveli-debt'], ['fact', 'yash', 'The family hotel in Jaipur is behind on its loans; Dadi asked if Seiji had spoken to him yet.']] },
  /* ======================= ACT 2: HEAT WAVE ======================= */
  { id: 'a2-villa', kind: 'main', act: 2, auto: true, title: 'The Villa', place: 'kamakura', mood: 'summer', who: ['seiji', 'haruka', 'akari', 'airi', 'kaede', 'mio', 'saki', 'daichi', 'hiroshi'], lead: 'haruka', heatCap: 1,
    teaser: 'Seiji orders the whole family to Kamakura for the summer, and Yash with them.',
    beats: [
      'Summer. Seiji, recovering, orders the family to the Kamakura villa and insists his Fellow come too. Paper doors, a long veranda over the sea, too many bedrooms that are too close together.',
      'Everyone arrives: Haruka and Hiroshi, Akari and Kazuya, Airi and Ren, Kaede as Airi\'s mother, Saki on Daichi\'s arm, and Mio, hired to cook for the summer because the café needs the money. Every woman sees every other woman look at Yash.',
      'First night: the house settles, floors creak, a door slides somewhere. Yash lies awake knowing exactly who sleeps behind each wall.'],
    fx: [['flag', 'villa']] },
  { id: 'a2-beach', kind: 'main', act: 2, title: 'The Cove', place: 'beach', mood: 'summer', req: { done: ['a2-villa'] }, who: ['saki', 'mio', 'airi'], lead: 'saki', heatCap: 2,
    teaser: 'Swimsuits, a race to the rocks, and a hidden cove.',
    beats: [
      'The beach below the villa: Saki in a tiny athletic bikini challenging everyone, Mio in a swimsuit she complains about while knowing exactly what it does, Airi under a parasol pretending to read.',
      'Saki and Mio turn a swim race to the rocks into a war, with Yash as the prize nobody admits to. Whoever wins drags him into the hidden cove past the rocks.',
      'In the cove, wet skin and salt; the others\' voices carry over the rocks.'],
    fx: [['stance', 'mio', 'saki', 1], ['fact', 'saki', 'At the Kamakura cove she and Mio raced for him.']] },
  { id: 'a2-letter', kind: 'main', act: 2, reveals: 'rev2', title: 'Dadi\'s Letter', place: 'kamakura', mood: 'night', req: { done: ['a2-villa'], flags: ['rev1'] }, who: [], heatCap: 0,
    teaser: 'A thick envelope from Jaipur in his grandmother\'s handwriting.',
    beats: [
      'A letter from Dadi, the first she has ever written him. Grandpa Dev and Seiji built the first Tachibana hotel together in 1979 in Jaipur; Seiji left with the plans and the money and never came back.',
      'Dadi writes that Seiji sent a lawyer ten years ago: a trust in the Verma name holding twelve percent of the Tachibana company, to pass to a Verma grandson who lives one year in Tokyo without disgrace. Dev refused to touch it. Dadi kept the papers.',
      'Twelve percent decides who inherits. Yash sits on the villa veranda with the letter while the whole family sleeps around him.'],
    fx: [['flag', 'rev2'], ['fact', 'yash', 'A trust in the Verma name holds 12 percent of the company; it passes to Yash at the blossoms if he stays clean.']] },
  { id: 'a2-fireworks', kind: 'main', act: 2, title: 'Fireworks', place: 'fest', mood: 'night', req: { done: ['a2-beach'] }, who: ['airi', 'kaede', 'haruka', 'akari'], lead: 'kaede', heatCap: 2,
    teaser: 'Yukata, lanterns, and the whole town looking up.',
    beats: [
      'The Kamakura summer festival: lanterns, stalls, everyone in yukata. Kaede dressed Airi and herself; Haruka and Akari, wives in borrowed cotton, look like different women.',
      'The fireworks begin and the group splits in the crowd. In the dark, with everyone looking up, one of them finds Yash\'s hand.',
      'Kaede watches Airi watching Yash, and Yash watching Kaede. She says "Ara." and nothing else.'],
    fx: [['stance', 'airi', 'kaede', -1]] },
  { id: 'a2-war', kind: 'finale', act: 2, title: 'The War Starts', place: 'kamakura', mood: 'night', req: { done: ['a2-letter', 'a2-fireworks'] }, who: ['hiroshi', 'seiji', 'haruka'], lead: 'haruka', heatCap: 0,
    teaser: 'Hiroshi finds out about the twelve percent.',
    beats: [
      'The last night at the villa. Raised voices from Seiji\'s room: Hiroshi has learned about the Verma trust. "You gave a stranger the deciding vote in our family?"',
      'Hiroshi finds Yash on the veranda. Calm, exact, almost kind: the Fellowship\'s rule cuts both ways, and every family has photographers. "Enjoy your summer, Mr. Verma."',
      'Haruka finds Yash after, shaking with anger at her husband. She tells him she will help him, and asks what he will do with twelve percent of the company that owns her life.'],
    fx: [['flag', 'war'], ['act', 3]] },
  /* ======================= ACT 3: EXPOSURE ======================= */
  { id: 'a3-shadow', kind: 'main', act: 3, auto: true, title: 'The Woman With the Notebook', place: 'street', mood: 'night', who: ['hayase'], lead: 'hayase', heatCap: 0,
    teaser: 'Someone is following him.',
    beats: [
      'Back in Tokyo, autumn. The same tired woman in a grey coat appears at the station, the library, outside Tamayura. Noriko Hayase, private investigator.',
      'She stops Yash and is honest about it: Hiroshi hired her to find a scandal. She is very good at her job. She asks him whether there is anything she will find.',
      'She gives him her card. "If you ever want to tell me who you are instead of letting me guess, call."'],
    fx: [['flag', 'hayase']] },
  { id: 'a3-courted', kind: 'main', act: 3, title: 'Everyone Wants Twelve Percent', place: 'hotel', mood: 'night', req: { done: ['a3-shadow'] }, who: ['kazuya', 'ren', 'ono'], lead: 'kazuya', heatCap: 0,
    teaser: 'Suddenly the whole family is very friendly.',
    beats: [
      'Kazuya takes Yash to the hotel bar, charming and drunk, and offers him a future: back me, and the arcade is saved. His hands shake on the glass.',
      'Ren corners Yash in the lobby with a different offer from Hiroshi: sign over the vote quietly, take a fortune, go home. Ren looks tired of his own smile.',
      'Ono, passing, tells Yash that the Chairman would like him to know he may choose no one at all.'],
    fx: [['flag', 'courted']] },
  { id: 'a3-spy', kind: 'main', act: 3, reveals: 'rev3', title: 'Rika\'s Folder', place: 'econ1', mood: 'night', req: { done: ['a3-courted'] }, who: ['akari', 'rika'], lead: 'akari', heatCap: 1,
    teaser: 'Akari finds out who has been reporting on her.',
    beats: [
      'Akari calls Yash to her office late, white with fury. She found a folder in Rika\'s desk: dates, times, Yash\'s visits, sent to Hiroshi\'s office.',
      'And under it, worse: Kazuya\'s transfers. Company money moved to cover his debts. Akari\'s husband is a thief, and his brother knows and is keeping it as leverage.',
      'Akari asks Yash what she should do with a husband she does not love and cannot let drown.'],
    fx: [['flag', 'rev3'], ['fact', 'akari', 'She found Rika reporting to Hiroshi and Kazuya stealing from the company.']],
    choice: { q: 'What do you tell Akari?', options: [
      { label: 'Expose Kazuya', fx: [['flag', 'kazuya-exposed'], ['heart', 'akari', 4, 'the truth first']] },
      { label: 'Help her save him quietly', fx: [['flag', 'kazuya-saved'], ['heart', 'akari', 6, 'he chose mercy']] }
    ] } },
  { id: 'a3-race', kind: 'main', act: 3, title: 'The Meet', place: 'track', mood: 'day', req: { done: ['a3-shadow'], met: ['saki'] }, who: ['saki', 'daichi', 'hamada', 'natsu'], lead: 'saki', heatCap: 1,
    teaser: 'Saki\'s big race, with her sponsor watching and her knee screaming.',
    beats: [
      'The autumn championship. Saki in the blocks, the sponsor\'s logo on her chest, Daichi in the stands with Tachibana executives. Her knee is strapped under the tape where nobody can see.',
      'Whatever Yash has been to her, she looks for him in the crowd before the gun.',
      'After, in the tunnel under the stands, Daichi tells her the sponsor will drop her if she embarrasses the family again. Saki turns to Yash in front of him.'],
    fx: [['flag', 'saki-raced']] },
  { id: 'a3-photos', kind: 'finale', act: 3, title: 'The Photographs', place: 'hotel', mood: 'night', req: { done: ['a3-spy', 'a3-courted'] }, who: ['seiji', 'hiroshi'], lead: 'seiji', heatCap: 0,
    teaser: 'Hayase delivered. The photographs are on Seiji\'s desk.',
    beats: [
      'Winter. Seiji summons Yash. On his desk: photographs. Yash with {lead}, unmistakable.',
      'Hiroshi stands at the window. The rule is the rule: a scandal ends the Fellowship and the trust with it. Unless Yash says it was nothing, and lets her take the blame alone.',
      'Seiji, very tired, asks Yash only one question: "What is she to you?"'],
    fx: [['act', 4]],
    choice: { q: 'What is she to you?', options: [
      { label: 'Everything. Protect her, whatever it costs', fx: [['flag', 'stood-by-her'], ['heart', '{lead}', 8, 'he stood by her'], ['fact', '{lead}', 'When Hiroshi put the photographs on the desk, Yash said she was everything to him and protected her.'], ['fact', 'yash', 'Yash stood by the woman in the photographs, in front of Seiji and Hiroshi. By the rule, that ends his Fellowship.']] },
      { label: 'Say it was nothing', fx: [['flag', 'denied-her'], ['heart', '{lead}', -10, 'he denied her'], ['standing', '{lead}', -15], ['estrange', '{lead}', 4], ['fact', '{lead}', 'When Hiroshi put the photographs on the desk, Yash said she was nothing and let her take the blame alone.'], ['fact', 'yash', 'Yash denied the woman in the photographs, in front of Seiji and Hiroshi, and kept his Fellowship.'], ['fact', 'airi', 'Airi knows Yash called the woman in the photographs nothing. She will never take the company from his hand.']] }
    ] } },
  /* ======================= ACT 4: SUCCESSION ======================= */
  { id: 'a4-newyear', bring: 'harem', learns: true, kind: 'main', act: 4, auto: true, title: 'New Year at the Main House', place: 'hotel', mood: 'night', who: ['seiji', 'airi', 'haruka', 'akari', 'kaede'], lead: 'seiji', heatCap: 1,
    teaser: 'The family\'s last New Year with its patriarch.',
    beats: [
      'New Year at the main house. Seiji insisted everyone come, Kaede and Mio\'s grandmother included. The family eats in a silence everybody fills with manners.',
      'Seiji asks for a toast from his Fellow. Whatever Yash says is the first honest thing said at that table in years.',
      'At midnight the women Yash loves are in one room. They look at him, then at each other, and by the last bell each of them has worked it out.'],
    fx: [['flag', 'newyear']] },
  { id: 'a4-out', kind: 'main', act: 4, auto: true, title: 'The Red Tassel', place: 'res-304', mood: 'day', req: { done: ['a4-newyear'], flags: ['stood-by-her'] }, who: ['genda', 'raghav', 'kaede', 'ono'], lead: 'kaede', heatCap: 0,
    teaser: 'Mr. Genda has a letter from Hiroshi, and his hand out for the key.',
    beats: [
      'The second of January. Mr. Genda stands in the doorway with a letter from Hiroshi: Yash protected the woman in the photographs, so the Fellowship is over, the money stops, and the room must be empty by tonight. Genda holds out his hand for the key on the red tassel and cannot look at him.',
      'Raghav carries the boxes down and, for once, has no proverb. Kaede is waiting at the ryokan gate next door: she has aired the small room over the garden. The rent is helping with breakfast. She will not discuss it.',
      'Ono arrives before the last box. A Fellow who is dismissed loses the Verma vote as well, unless someone the trust names will answer for him: Haruka as head of the Foundation, Akari as his mentor, or Ono himself as its keeper. Whoever signs will be Hiroshi\'s enemy by the evening.'],
    fx: [['flag', 'cast-out'], ['heart', 'kaede', 4, 'the room over the garden'], ['fact', 'yash', 'Yash lost the Fellowship and his room for standing by her. He lives in the small room over the garden at Kaede\'s inn now.']],
    choice: { q: 'Who does Yash ask to answer for him?', options: [
      { label: 'Haruka, against her own husband', req: { heart: { haruka: 2 } }, why: 'Haruka does not trust him enough to sign.', fx: [['flag', 'vote-haruka'], ['heart', 'haruka', 5, 'he asked her for the hard thing'], ['suspicion', 'hiroshi', 15], ['fact', 'haruka', 'Haruka signed for Yash so he kept the Verma vote, openly against Hiroshi.'], ['fact', 'yash', 'Yash kept the vote because Haruka signed for him against Hiroshi.']] },
      { label: 'Akari, with her job on the line', req: { heart: { akari: 2 } }, why: 'Akari does not trust him enough to sign.', fx: [['flag', 'vote-akari'], ['heart', 'akari', 5, 'he trusted her name'], ['suspicion', 'kazuya', 15], ['fact', 'akari', 'Akari signed for Yash as his mentor so he kept the Verma vote, with her job on the line.'], ['fact', 'yash', 'Yash kept the vote because Akari signed for him.']] },
      { label: 'Ono, on Ono\'s one condition', fx: [['flag', 'vote-ono'], ['standing', 'ono', 6], ['fact', 'yash', 'Ono answers for Yash, so he kept the vote, on one condition: it may never be used to break the company up.']] }
    ] } },
  { id: 'a4-kazuya-out', kind: 'main', act: 4, title: 'Kazuya\'s Box', place: 'admin', mood: 'day', req: { done: ['a4-confession'], flags: ['kazuya-exposed'], not: ['seiji-died'] }, who: ['akari', 'kazuya'], lead: 'akari', heatCap: 0,
    teaser: 'The company knows about Kazuya. He is carrying his office out in one box.',
    beats: [
      'The Tachibana tower. Akari gave the board the folder, as Yash advised. Kazuya has resigned and is out of the running for Chairman. He carries his whole office out in one cardboard box while people pretend to read their screens.',
      'Akari waits by the lift. She did the right thing and feels sick. Kazuya stops in front of her and says it is the first night in a year he has slept.',
      'Downstairs there are reporters at the front door. Kazuya has to go out one way or the other, and so does she.'],
    fx: [['fact', 'akari', 'Because Akari exposed him, Kazuya resigned and can never be Chairman.'], ['face', 'kazuya', -20]],
    choice: { q: 'Who does Yash walk out with?', options: [
      { label: 'Akari, through the front door', fx: [['heart', 'akari', 6, 'he walked out beside her'], ['suspicion', 'kazuya', 10], ['fact', 'akari', 'Yash walked Akari out past the reporters the day Kazuya resigned.']] },
      { label: 'Kazuya, by the back stairs, with the box', fx: [['standing', 'kazuya', 15], ['heart', 'akari', 2, 'he was kind to Kazuya'], ['fact', 'yash', 'Yash carried Kazuya\'s box down the back stairs the day he resigned.']] }
    ] } },
  { id: 'a4-kazuya-debt', kind: 'main', act: 4, title: 'Kazuya\'s Debt', place: 'izakaya', mood: 'night', req: { done: ['a4-confession'], flags: ['kazuya-saved'], not: ['seiji-died'] }, who: ['akari', 'kazuya'], lead: 'akari', heatCap: 0,
    teaser: 'Kazuya orders three beers and drinks none. Akari has brought the numbers.',
    beats: [
      'A cheap izakaya far from the Grand. Kazuya orders three beers and drinks none. Akari puts one sheet of paper on the table: everything he took, and the date it has to be back before the auditors look.',
      'Kazuya wants to know how to tell his father before his father dies. He looks very young. Akari says that comes second; the hole in the accounts comes first.',
      'There are two ways to fill it. The Verma trust\'s dividend would cover it in one payment, and leave Yash nothing. Or Kazuya sells the cars, the flat and the watch, and everyone finds out he needed to.'],
    fx: [['fact', 'akari', 'Akari and Yash are covering for Kazuya: the money he took must go back before the audit.']],
    choice: { q: 'How does the money go back?', options: [
      { label: 'Yash pays it with the trust\'s dividend', fx: [['flag', 'dividend-spent'], ['heart', 'akari', 7, 'he paid for Kazuya'], ['standing', 'kazuya', 20], ['fact', 'yash', 'Yash spent the whole Verma trust dividend to put back what Kazuya stole. There is none left for the Haveli.'], ['fact', 'akari', 'Yash gave up his dividend to save Kazuya, for her.']] },
      { label: 'Kazuya sells everything he owns', fx: [['standing', 'kazuya', -8], ['face', 'kazuya', -15], ['heart', 'akari', 3, 'he let Kazuya pay for it himself'], ['fact', 'yash', 'Kazuya sold his cars, his flat and his watch to put the money back, and told Seiji himself.']] }
    ] } },
  { id: 'decide-airi', kind: 'main', act: 4, title: 'The Wedding Day', place: 'chapel', mood: 'day', req: { done: ['a4-confession'], not: ['seiji-died'], pstate: { ren: ['dark', 'suspicious', 'knows'] } }, who: ['airi', 'ren', 'kaede'], lead: 'airi', heatCap: 0,
    teaser: 'The chapel is full. The bride is in the dressing room with her veil in her lap.',
    beats: [
      'The wedding day. Hiroshi moved it forward so that his father could see it, and the chapel at the Grand is full of Tachibana money. In the dressing room Airi sits with her veil in her lap and Kaede beside her, and sends for Yash, which nobody understands.',
      'She does not ask him to choose for her. She says yes to Ren only ever meant one thing: Hiroshi would leave Kaede\'s inn alone. Kaede tells her, for the first time out loud, that she would rather lose the inn.',
      'Out in the chapel the organist starts, stops, starts again. Ren knocks. Airi stands up and asks Yash what he would say if nobody could hear.'],
    fx: [['flag', 'wedding-day']],
    choice: { q: 'What does Airi do?', options: [
      { label: 'Walk out of the chapel, in the dress', req: { heart: { airi: 2 } }, why: 'She does not trust him enough to walk out on his word.', fx: [['pstate', 'ren', 'left'], ['face', 'ren', -30], ['heart', 'airi', 6, 'she walked out'], ['standing', 'hiroshi', -10], ['fact', 'airi', 'Airi walked out of her own wedding in the dress. She is not engaged to anyone.']] },
      { label: 'Tell Ren everything, and call it off together', req: { heat: { airi: 3 } }, why: 'There is not enough to tell.', fx: [['pstate', 'ren', 'accepts'], ['face', 'ren', -20], ['flag', 'airi-told'], ['heart', 'airi', 4, 'the truth before the altar'], ['fact', 'airi', 'On the wedding day Airi told Ren everything about Yash. There was no wedding; Ren knows, accepts it, and has not gone.']] },
      { label: 'Marry him for the inn, and keep Yash', req: { heat: { airi: 4 } }, why: 'She does not want Yash badly enough to live two lives.', fx: [['pstate', 'ren', 'dark'], ['flag', 'airi-front'], ['heat', 'airi', 5], ['fact', 'airi', 'Airi married Ren to protect Kaede\'s inn and kept Yash as her real life.']] },
      { label: 'Marry Ren, and let Yash go', fx: [['flag', 'airi-married'], ['heart', 'airi', -8, 'he let her marry him'], ['estrange', 'airi', 6], ['fact', 'airi', 'Yash said nothing, and Airi married Ren.']] }
    ] } },
  { id: 'a4-confession', kind: 'main', act: 4, title: '1979', place: 'hotel', mood: 'night', req: { done: ['a4-newyear'] }, who: ['seiji', 'ono'], lead: 'seiji', heatCap: 0,
    teaser: 'Seiji is ready to tell it.',
    beats: [
      'Seiji\'s sickroom. He tells Yash everything: Jaipur, 1979, two young men and a half-built haveli; the investor money; the night Seiji took the plans and the money and left Dev to face the debts alone.',
      'He says the trust was never generosity. It was a test of whether a Verma would turn out better than his sons. "You did. That is my punishment."',
      'He asks Yash to visit Tamayura for him, because there is a woman there he promised something to fifty years ago.'],
    fx: [['flag', 'rev4'], ['fact', 'yash', 'Seiji confessed he stole the plans and money in 1979 and left Grandpa Dev with the debts.']] },
  { id: 'a4-sumire', kind: 'main', act: 4, title: 'A Promise in Asagaya', place: 'tam-bar', mood: 'night', req: { done: ['a4-confession'] }, who: ['sumire', 'mio', 'seiji'], lead: 'sumire', heatCap: 0,
    teaser: 'Seiji, in a wheelchair, at Grandma Sumire\'s mahjong table.',
    beats: [
      'Yash brings Seiji to Tamayura after closing. Sumire looks at the old man in the wheelchair for a long time.',
      'They play one hand of mahjong. She wins, of course. He tells her the arcade will not be sold while he lives. She says "Then live." He laughs until he coughs.',
      'Mio watches her grandmother cry for the first time in her life, and takes Yash\'s hand under the counter.'],
    fx: [['heart', 'mio', 6, 'he brought Seiji home'], ['fact', 'mio', 'Yash brought Seiji to Tamayura to keep a promise to Sumire.']] },
  { id: 'a4-farewell', bring: 'harem', kind: 'main', act: 4, mourning: true, title: 'Snow', place: 'hotel', mood: 'night', req: { done: ['a4-sumire'] }, who: ['ono'], lead: 'ono', heatCap: 0,
    teaser: 'Ono calls before dawn.',
    beats: [
      'Ono calls before dawn: the Chairman died in his sleep. It is snowing.',
      'At the hotel, the family in black. Hiroshi composed, Kazuya broken, Airi standing very straight. Ono gives Yash an envelope in Seiji\'s handwriting, to be opened at the blossoms.',
      'Yash walks out into the snow. One by one, the women find him, and none of them wants anything from him tonight except to be near.'],
    fx: [['flag', 'seiji-died']] },
  { id: 'a4-finale', kind: 'finale', act: 4, title: 'The Blossoms', place: 'park', mood: 'day', req: { done: ['a4-farewell'] }, who: ['hiroshi', 'kazuya', 'airi', 'ono', 'haruka', 'akari'], lead: 'airi', heatCap: 0,
    teaser: 'Cherry blossoms. The will. Twelve percent.',
    beats: [
      'Ueno park, cherry blossoms falling. The family meets under the trees as Seiji asked. Ono reads the will: the heir is chosen by the board, and the Verma trust holds the deciding vote, which is Yash\'s.',
      'Yash opens Seiji\'s envelope. One line: "Do what Dev would have done."',
      'Everyone waits for Yash.'],
    fx: [['act', 5]],
    choice: { q: 'Where does the twelve percent go?', options: [
      { label: 'Back Hiroshi', fx: [['ending', 'hiroshi']] },
      { label: 'Back Kazuya', req: { not: ['kazuya-exposed'] }, why: 'Kazuya resigned in disgrace. The board will not have him.', fx: [['ending', 'kazuya']] },
      { label: 'Back Airi', req: { not: ['denied-her'] }, why: 'Airi heard what he said about the woman in the photographs. She will not take it from him.', fx: [['ending', 'airi']] },
      { label: 'Break the company up and free the arcade', req: { not: ['vote-ono'] }, why: 'Ono answered for him on one condition: never this.', fx: [['ending', 'break']] }
    ] } },
  /* ======================= AFTER THE BLOSSOMS ======================= */
  { id: 'a5-epilogue', bring: 'harem', learns: true, kind: 'main', act: 5, auto: true, title: 'After the Blossoms', place: 'park', mood: 'day', req: { done: ['a5-finale'] }, who: [], heatCap: 1,
    teaser: 'What the year made.',
    beats: [
      'What the vote did: {ending} What he saved: {success}',
      'The women: {harem} Each woman, as she now is with him: {women}. One short moment with each who is still his.',
      'End on one image, not a summary. The story goes on.'],
    fx: [['flag', 'epilogue']] },
  { id: 'a5-morning', kind: 'main', act: 5, auto: true, title: 'The Morning After', place: 'res-304', mood: 'day', who: [], heatCap: 0,
    teaser: 'The vote is cast. Tokyo does not care. His phone does.',
    beats: [
      'The morning after the blossoms. What the vote did: {ending} Yash wakes up to forty-one messages and one cherry petal stuck to his collar.',
      'He reads them in order. Some are from the women; some from men who are now his enemies or his debtors; one is from Mummy asking whether the Japanese have good dentists.',
      'He goes out for coffee and the city is exactly the same. That is the strangest part.'],
    fx: [['flag', 'after-vote']] },
  { id: 'a5-dadi', kind: 'main', act: 5, title: 'Dadi Comes to Tokyo', place: 'park', mood: 'day', req: { done: ['a5-morning'] }, who: ['dadi', 'sumire'], lead: 'dadi', heatCap: 0,
    teaser: 'Dadi has flown to Tokyo for the first time in her life. She wants to see the blossoms, and Sumire.',
    beats: [
      'Dadi, seventy-six, has flown alone to Tokyo for the first time in her life with a suitcase of pickles. She wants to see the cherry trees Seiji wrote to Dev about in 1979, and she wants to meet Sumire.',
      'The two old women sit on a bench in Ueno park, the last petals falling. They share nothing but a few words of English and an opinion of Seiji Tachibana. They laugh until Dadi has to borrow Sumire\'s handkerchief.',
      'Then Dadi turns to Yash about the Haveli and the bank. "Your grandfather would have said: a house is the people who come back to it. What are you going to do?"'],
    choice: { q: 'What does Yash do about the Verma Haveli?', options: [
      { label: 'Use the trust\'s dividend to pay the loans', req: { not: ['dividend-spent'] }, why: 'The dividend went to put back what Kazuya took.', fx: [['flag', 'haveli-saved'], ['standing', 'dadi', 10], ['fact', 'yash', 'Yash paid the Haveli\'s loans with the Verma trust dividend.']] },
      { label: 'Ask the women to help him do it properly', req: { harem: 3 }, fx: [['flag', 'haveli-saved'], ['harem', 1], ['flag', 'haveli-household'], ['fact', 'yash', 'Akari restructured the Haveli\'s debt, Haruka\'s Foundation funded the stepwell, Mio planned the café.']] },
      { label: 'It is already done: the stepwell is back', req: { ending: ['break'] }, fx: [['flag', 'haveli-saved'], ['standing', 'dadi', 15]] },
      { label: 'Let Papa sell it, and build something new', fx: [['flag', 'haveli-sold'], ['fact', 'yash', 'The Haveli was sold; the family will build something new.']] }
    ] } },
  { id: 'a5-household', bring: 'harem', learns: true, kind: 'main', act: 5, title: 'Everyone at Once', place: 'tam-bar', mood: 'night', req: { done: ['a5-morning'] }, who: ['mio', 'sumire'], lead: 'mio', heatCap: 0,
    teaser: 'Tamayura is closed for a private party. Every woman who is his is there.',
    beats: [
      'Mio has closed Tamayura for a private party and not told Yash who is invited. Where things stand: {harem}',
      'Whoever is there has come on purpose, and each of them says, out loud, in front of the others, what she wants the next year to look like. Some of it is funny. Some of it makes Sumire leave the room for a handkerchief.',
      'Then they all look at him.'],
    choice: { q: 'What does Yash ask of them?', options: [
      { label: 'Nothing. He tells them what he will give', fx: [['harem', 1], ['flag', 'gave-word'], ['fact', 'yash', 'At Tamayura Yash asked the women for nothing and told them what he would give each of them.']] },
      { label: 'That they be a family, all of them', req: { household: true }, fx: [['harem', 1], ['flag', 'asked-family'], ['fact', 'yash', 'At Tamayura Yash asked all six to be a family together. They said yes, loudly, over each other.']] },
      { label: 'That they let him earn it, one by one', fx: [['flag', 'one-by-one'], ['fact', 'yash', 'At Tamayura Yash asked each woman to let him earn her, one at a time.']] }
    ] } },
  { id: 'a5-finale', kind: 'finale', act: 5, title: 'Under One Roof', place: 'nak', mood: 'night', req: { done: ['a5-dadi', 'a5-household'] }, who: ['kaede', 'dadi'], lead: 'kaede', heatCap: 0,
    teaser: 'The inn is for sale, or for keeps. Kaede has a question for him.',
    beats: [
      'The Nakamura ryokan, where the year began with Kaede feeding the Fellows. She has had an offer for the inn, a very good one, and a different idea, and she puts both on the table in front of Yash and Dadi.',
      'Dadi tells Kaede in broken English that she cooks better than Mummy and must never tell Mummy. Kaede says "Ara" and refills her bowl.',
      'Kaede asks Yash, by name, what he wants his life to look like. And waits.'],
    choice: { q: 'How will they live?', options: [
      { label: 'Each in her own home, his door always open', fx: [['flag', 'open-doors'], ['fact', 'yash', 'They live in their own homes; his door is always open.']] },
      { label: 'One house in Yanaka for all of them', req: { household: true }, fx: [['flag', 'one-roof'], ['harem', 1], ['flag', 'household'], ['fact', 'yash', 'The inn becomes their house: all six, and Yash, under one roof in Yanaka.']] },
      { label: 'Start again, with whoever stays', fx: [['flag', 'start-again'], ['fact', 'yash', 'Yash starts again with whoever stays.']] }
    ] } }
);

/* the endings: what the vote did, told from the save (the writer narrates; these are the facts) */
HI.endings = {
  hiroshi: 'Hiroshi became Chairman with the Verma vote. He kept his word to Yash in public and nothing else, and the plans for the arcade stayed on his desk.',
  kazuya: 'Kazuya became Chairman, and with Akari\'s help paid back what he took. The arcade was spared, for now.',
  airi: 'Airi Takahashi, who wanted none of it, became the Tachibana heir and the first person in the family to ask the arcade what it wanted.',
  break: 'Yash used the vote to break the company up. The hotels were sold one by one, and nobody in the family will ever own the city again.'
};
/* the harem, as the epilogue tells it ({names}: the women who are his) */
HI.haremEndings = {
  none: 'None of the women stayed his. He kept his friends, his work and a box of letters, and learned what Seiji learned too late.',
  one: 'One woman stayed: {names}. It is not the life he planned. It is a good one, and it is hers as much as his.',
  some: 'Some of them stayed: {names}. Each has her own door and her own key to his; a few evenings a month the doors open onto the same table.',
  most: 'Most of them stayed: {names}. They argue about calendars, share his shirts, and have started meeting without him.',
  household: 'All six stayed: {names}. A household nobody planned: six women who chose him and then chose each other, and a table long enough for everyone.'
};
/* what he set out to save: a flag each, set by the scenes that earn it */
HI.successes = {
  'haveli-saved': 'The Verma Haveli in Jaipur is open, its loans paid, its stepwell full.',
  'arcade-saved': 'The Pearl Center arcade stands; Tamayura\'s lights are on.',
  'raghav-cleared': 'Raghav has his Fellowship and his name back.',
  'airi-book': 'Airi\'s novel is in the shops under her own name.',
  'saki-final': 'Saki ran the national final on a knee everyone wrote off.',
  'akari-signed': 'Akari\'s essays carry her own name now, and the Tachibana board reads them.',
  'haruka-chair': 'Haruka is nobody\'s wife and runs a Foundation nobody can take from her.',
  'kaede-show': 'Kaede\'s drawings hang in a gallery under the name she was shamed for.'
};
HI.totalSuccess = 'Everything he set out to save is saved, and everyone he loves is home. Dev would have laughed.';
