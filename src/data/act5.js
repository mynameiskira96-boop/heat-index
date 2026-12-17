/* HEAT INDEX, content wave 5: Act 5, After the Blossoms, and the endgame.
   The vote is cast. What is left: each woman's own dream, the Verma Haveli, and the household: whether the women
   who are his choose to be a family with him and with each other. The epilogue is told from the save:
   the vote ({ending}), the harem ({harem}) and every success he earned ({success}). Then Year Two, which never ends.
   Same shape as src/data/storylets.js. Every scene's beats are fixed; the writer only plays them. */

/* the harem, as the epilogue tells it ({names}: the women who are his) */
HI.haremEndings = {
  none: 'None of the women stayed his. He kept his friends, his work and a box of letters, and learned what Seiji learned too late.',
  one: 'One woman stayed: {names}. It is not the life he planned. It is a good one, and it is hers as much as his.',
  some: 'Some of them stayed: {names}. Each has her own door and her own key to his; a few evenings a month the doors open onto the same table.',
  most: 'Most of them stayed: {names}. They argue about calendars, share his shirts, and have started meeting without him.',
  household: 'All six stayed: {names}. A household nobody planned: six women who chose him and then chose each other, and a table long enough for everyone.'
};
/* what he set out to save, and what saved means (a flag each, set by the scenes that earn it) */
HI.successes = {
  'haveli-saved': 'The Verma Haveli in Jaipur is open, its loans paid, its stepwell full.',
  'arcade-saved': 'The Pearl Center arcade stands; Tamayura\'s lights are on.',
  'raghav-cleared': 'Raghav has his Fellowship and his name back.',
  'airi-book': 'Airi\'s novel is in the shops under her own name.',
  'saki-final': 'Saki ran the national final on a knee everyone wrote off.',
  'akari-essays': 'Akari\'s essays carry her own name now, and the Tachibana board reads them.',
  'haruka-free': 'Haruka is nobody\'s wife and runs a Foundation nobody can take from her.',
  'kaede-show': 'Kaede\'s drawings hang in a gallery under the name she was shamed for.'
};
HI.totalSuccess = 'Everything he set out to save is saved, and everyone he loves is home. Dev would have laughed.';

HI.storylets.push(
  /* ======================= THE STORY: after the vote ======================= */
  { id: 'a5-morning', act: 5, kind: 'main', auto: true, title: 'The Morning After', place: 'res-304', mood: 'day', who: [], heatCap: 0,
    teaser: 'The vote is cast. Tokyo does not care. His phone does.',
    beats: ['The morning after the blossoms. What the vote did: {ending} Yash wakes up to forty-one messages and one cherry petal stuck to his collar.', 'He reads them in order. Some are from the women; some from men who are now his enemies or his debtors; one is from Mummy asking whether the Japanese have good dentists.', 'He goes out for coffee and the city is exactly the same. That is the strangest part.'],
    fx: [['flag', 'after-vote']] },
  { id: 'a5-dadi', act: 5, kind: 'main', title: 'Dadi Comes to Tokyo', place: 'park', mood: 'day', req: { done: ['a5-morning'] }, who: ['dadi', 'sumire'], lead: 'dadi', heatCap: 0,
    teaser: 'Dadi has flown to Tokyo for the first time in her life. She wants to see the blossoms, and Sumire.',
    beats: ['Dadi, seventy-six, has flown alone to Tokyo for the first time in her life with a suitcase of pickles. She wants to see the cherry trees Seiji wrote to Dev about in 1979, and she wants to meet Sumire.', 'The two old women sit on a bench in Ueno park, the last petals falling. They share nothing but a few words of English and an opinion of Seiji Tachibana. They laugh until Dadi has to borrow Sumire\'s handkerchief.', 'Then Dadi turns to Yash about the Haveli and the bank. "Your grandfather would have said: a house is the people who come back to it. What are you going to do?"'],
    choice: { q: 'What does Yash do about the Verma Haveli?', options: [
      { label: 'Use the trust\'s dividend to pay the loans', fx: [['flag', 'haveli-saved'], ['standing', 'dadi', 10], ['fact', 'yash', 'Yash paid the Haveli\'s loans with the Verma trust dividend.']] },
      { label: 'Ask the women to help him do it properly', req: { harem: 3 }, fx: [['flag', 'haveli-saved'], ['harem', 1], ['flag', 'haveli-household'], ['fact', 'yash', 'Akari restructured the Haveli\'s debt, Haruka\'s Foundation funded the stepwell, Mio planned the café.']] },
      { label: 'It is already done: the stepwell is back', req: { ending: ['break'] }, fx: [['flag', 'haveli-saved'], ['standing', 'dadi', 15]] },
      { label: 'Let Papa sell it, and build something new', fx: [['flag', 'haveli-sold'], ['fact', 'yash', 'The Haveli was sold; the family will build something new.']] }
    ] } },
  { id: 'a5-household', act: 5, kind: 'main', title: 'Everyone at Once', place: 'tam-bar', mood: 'night', req: { done: ['a5-morning'] }, who: [], heatCap: 0,
    teaser: 'Tamayura is closed for a private party. Every woman who is his is there.',
    beats: ['Mio has closed Tamayura for a private party and not told Yash who is invited. Where things stand: {harem}', 'Whoever is there has come on purpose, and each of them says, out loud, in front of the others, what she wants the next year to look like. Some of it is funny. Some of it makes Sumire leave the room for a handkerchief.', 'Then they all look at him.'],
    choice: { q: 'What does Yash ask of them?', options: [
      { label: 'Nothing. He tells them what he will give', fx: [['harem', 1], ['flag', 'gave-word'], ['fact', 'yash', 'At Tamayura Yash asked the women for nothing and told them what he would give each of them.']] },
      { label: 'That they be a family, all of them', req: { household: true }, fx: [['harem', 1], ['flag', 'asked-family'], ['fact', 'yash', 'At Tamayura Yash asked all six to be a family together. They said yes, loudly, over each other.']] },
      { label: 'That they let him earn it, one by one', fx: [['flag', 'one-by-one'], ['fact', 'yash', 'At Tamayura Yash asked each woman to let him earn her, one at a time.']] }
    ] } },
  { id: 'a5-finale', act: 5, kind: 'finale', title: 'Under One Roof', place: 'nak', mood: 'night', req: { done: ['a5-dadi', 'a5-household'], mainDone: 3 }, who: ['kaede', 'dadi'], lead: 'kaede', heatCap: 0,
    teaser: 'The inn is for sale, or for keeps. Kaede has a question for him.',
    beats: ['The Nakamura ryokan, where the year began with Kaede feeding the Fellows. She has had an offer for the inn, a very good one, and a different idea, and she puts both on the table in front of Yash and Dadi.', 'Dadi tells Kaede in broken English that she cooks better than Mummy and must never tell Mummy. Kaede says "Ara" and refills her bowl.', 'Kaede asks Yash, by name, what he wants his life to look like. And waits.'],
    choice: { q: 'How will they live?', options: [
      { label: 'Each in her own home, his door always open', fx: [['flag', 'open-doors'], ['fact', 'yash', 'They live in their own homes; his door is always open.']] },
      { label: 'One house in Yanaka for all of them', req: { household: true }, fx: [['flag', 'one-roof'], ['harem', 1], ['flag', 'household'], ['fact', 'yash', 'The inn becomes their house: all six, and Yash, under one roof in Yanaka.']] },
      { label: 'Start again, with whoever stays', fx: [['flag', 'start-again'], ['fact', 'yash', 'Yash starts again with whoever stays.']] }
    ] } },

  /* ======================= HER DREAM: what she wanted before him ======================= */
  { id: 'd-airi', kind: 'dream', act: 5, title: 'The Book', place: 'jimbocho', mood: 'day', req: { heart: { airi: 2 }, flags: ['airi-free'] }, who: ['airi'], lead: 'airi', heatCap: 2,
    teaser: 'A publisher in Jimbocho has read Airi\'s novel. She wants him in the room.',
    beats: ['A small publisher in Jimbocho has read Airi\'s novel and wants to meet. She makes Yash come and wait in the bookshop below, and comes down after an hour unable to speak.', 'They want it. Under her own name, with the family in it, cat and all. She reads him the contract in the street like a love letter.', 'She buys every copy of the publisher\'s last book to "make room on the shelf", and kisses him in the middle of the Jimbocho crossing while the lights change twice.'],
    fx: [['flag', 'airi-book'], ['heart', 'airi', 6], ['fact', 'airi', 'Her novel was accepted by a Jimbocho publisher under her own name.']] },
  { id: 'd-mio', kind: 'dream', act: 5, title: 'Tamayura Stays', place: 'pearl', mood: 'day', req: { heart: { mio: 2 } }, who: ['mio', 'sumire', 'tora', 'ume'], lead: 'mio', heatCap: 0,
    teaser: 'The arcade has one last fight in it. So does Mio.',
    beats: ['The Pearl Center arcade meeting: every shopkeeper, Tora-san with his arms folded, Ume-san with her pins, Sumire in the front row. Mio stands on a crate to speak and forgets her speech.', 'She tells them what the arcade is, instead: the place that raised her, the place where nobody is temporary. Half the room is in tears. Tora-san pretends it is the tofu.', 'Then the question is how they win.'],
    choice: { q: 'How does the arcade win?', options: [
      { label: 'The vote already freed it', req: { ending: ['airi', 'break', 'kazuya'] }, fx: [['flag', 'arcade-saved'], ['heart', 'mio', 6], ['fact', 'mio', 'The arcade was freed by the vote; Mio cried on a crate.']] },
      { label: 'Haruka blocks it at the planning committee', req: { flags: ['haruka-lease'] }, fx: [['flag', 'arcade-saved'], ['heart', 'mio', 6], ['stance', 'haruka', 'mio', 1], ['fact', 'mio', 'Haruka blocked the hotel at the planning committee; the arcade stays.']] },
      { label: 'The shopkeepers buy the lease together', req: { flags: ['mio-tore'] }, fx: [['flag', 'arcade-saved'], ['heart', 'mio', 5], ['standing', 'tora', 10], ['standing', 'ume', 10], ['fact', 'mio', 'The shopkeepers bought the arcade lease together after Mio tore up the contract.']] },
      { label: 'They lose, and open somewhere new', fx: [['heart', 'mio', 3], ['flag', 'tamayura-moves'], ['fact', 'mio', 'The arcade was sold; Tamayura will open again somewhere new.']] }
    ] } },
  { id: 'd-saki', kind: 'dream', act: 5, title: 'The Final', place: 'track', mood: 'day', req: { heart: { saki: 2 } }, who: ['saki', 'hamada'], lead: 'saki', heatCap: 0,
    teaser: 'The national final. The knee. Coach Hamada wants a decision.',
    beats: ['The national championship is in three weeks. The knee is holding, just. Coach Hamada lays out the scans on the bench and says it is her decision, which no coach has ever said to her before.', 'Saki asks Yash not what she should do, but whether he will be at the finish line either way. Then she laughs at herself for asking.', 'She decides.'],
    choice: { q: 'What does Saki decide?', options: [
      { label: 'Race it, with him at the finish', req: { flags: ['saki-scholarship'] }, fx: [['flag', 'saki-final'], ['heart', 'saki', 6], ['fact', 'saki', 'Saki ran the national final on her knee, with Yash at the finish.']] },
      { label: 'Race it anyway, sponsor be damned', req: { flags: ['saki-free'] }, fx: [['flag', 'saki-final'], ['heat', 'saki', 4], ['fact', 'saki', 'Saki ran the national final without a sponsor, free.']] },
      { label: 'Heal, and race next year', fx: [['flag', 'saki-next'], ['heart', 'saki', 4], ['fact', 'saki', 'Saki chose to heal the knee and race the final next year.']] }
    ] } },
  { id: 'd-akari', kind: 'dream', act: 5, title: 'Her Own Name', place: 'econ1', mood: 'night', req: { heart: { akari: 2 } }, who: ['akari'], lead: 'akari', heatCap: 2,
    teaser: 'Akari\'s anonymous essays have a book deal. They want her real name.',
    beats: ['A publisher wants Akari\'s anonymous essays on the Tachibana hotels as a book, with her real name on it. Her career, her marriage, her family-in-law: all of it on the cover.', 'She asks Yash to argue the case against, properly, because she can\'t trust anyone who just agrees with her. He does. She wins.', 'She signs with her red pen, caps it, and says she has never been so frightened or so happy, and that he must never repeat that.'],
    fx: [['flag', 'akari-essays'], ['heart', 'akari', 6], ['fact', 'akari', 'Akari signed to publish her essays under her own name.']] },
  { id: 'd-haruka', kind: 'dream', act: 5, title: 'Nobody\'s Wife', place: 'found', mood: 'day', req: { heart: { haruka: 2 }, anyFlag: ['haruka-signed', 'haruka-waits'] }, who: ['haruka'], lead: 'haruka', heatCap: 2,
    teaser: 'The Foundation\'s board meets to choose its chair. Haruka is not on the agenda. She is putting herself on it.',
    beats: ['The Foundation\'s board meets to decide whether the Foundation stays in the family. Haruka walks in with her own plan: independent, with her as chair, her name, not Hiroshi\'s.', 'She presents it without a single note, level and exact, and then says one sentence that is not procedural at all, about why she wants it. The room goes quiet.', 'She wins by one vote. In the lift, alone with Yash, she leans her forehead on his chest and stays there for eleven floors.'],
    fx: [['flag', 'haruka-free'], ['heart', 'haruka', 6], ['pstate', 'hiroshi', 'left'], ['fact', 'haruka', 'Haruka won the Foundation for herself and left Hiroshi.']] },
  { id: 'd-kaede', kind: 'dream', act: 5, title: 'The Exhibition', place: 'yanaka', mood: 'night', req: { heart: { kaede: 2 } }, who: ['kaede', 'airi'], lead: 'kaede', heatCap: 0,
    teaser: 'A gallery in Yanaka wants Kaede\'s drawings. All of them. Under the name they shamed her for.',
    beats: ['A small gallery in Yanaka asks to show Kaede\'s drawings under her old pen name, the one the Tachibana divorced her for. Opening night: Airi at the door, half the neighbourhood, two of Seiji\'s old friends pretending not to recognise the name.', 'The drawings of Yash hang in the back room. Every woman who comes in stands in front of them a little too long.', 'Kaede, in her best kimono, gives a speech of one word, "Ara", and the room applauds as if it were a long one.'],
    fx: [['flag', 'kaede-show'], ['heart', 'kaede', 6], ['fact', 'kaede', 'Kaede showed her drawings under her old pen name in a Yanaka gallery.']] },

  /* ======================= ALL OF THEM ======================= */
  { id: 'g-six', kind: 'harem', act: 5, title: 'All of Them', place: 'nak', mood: 'night', req: { household: true }, who: ['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'], lead: 'kaede', heatCap: 4,
    teaser: 'The inn is closed to guests tonight. Six women. One of him.',
    beats: ['The inn closed to guests for one night. All six women, who have spent a year finding each other, have planned this together and told Yash nothing except the time.', 'Kaede asks each of them by name what she wants, and waits for every answer; Mio keeps score; Akari keeps notes; Saki keeps going; Haruka keeps order; Airi keeps saying his name. It lasts all night and nobody is left out.', 'At dawn they lie in a heap of futons and limbs in the big room, and someone starts laughing, and then all of them are.'],
    fx: [['harem', 1], ['flag', 'all-six'], ['fact', 'yash', 'All six women, one night at the inn, planned together.']] },
  { id: 'j-calendar', kind: 'harem', act: 5, title: 'The Calendar', place: 'tam-cafe', mood: 'day', req: { harem: 3, flags: ['after-vote'] }, who: ['mio', 'akari', 'haruka'], lead: 'mio', heatCap: 0,
    teaser: 'Mio has made a shared calendar. It is colour-coded. There is already a war.',
    beats: ['Mio has made a shared online calendar for the women, colour-coded, with a legend. Within an hour Haruka has proposed governance rules and Akari has filed a dissent.', 'The fight over Fridays nearly ends a friendship. The fight over who gets him on his birthday ends with an agreement to share it, then a fight about how.', 'Yash is not consulted at any point and is informed by text. The text has an emoji he does not understand.'],
    fx: [['harem', 1], ['flag', 'calendar'], ['fact', 'yash', 'The women run a shared calendar; Fridays were contested.']] }
);

/* ======================= YEAR TWO: the story goes on ======================= */
HI.storylets.push(
  { id: 'y2-fellow', kind: 'side', act: 5, title: 'The New Fellow', place: 'res-lobby', mood: 'day', req: { done: ['a5-epilogue'] }, who: ['raghav', 'genda'], lead: 'raghav', heatCap: 0,
    teaser: 'A new Fellow arrives at the scholar house. He looks terrified.',
    beats: ['A new Fellow arrives at the scholar house with two suitcases and an expression Yash recognises from a mirror a year ago. Genda, retired, has come back "to see the door".', 'Yash shows him round. Raghav tells him a proverb about floors moving. Kaede feeds him until he cannot stand.', 'At the end of the tour the new Fellow asks, quietly, whether it is true what they say about Yash. Yash says it depends who is saying it.'],
    fx: [['flag', 'y2-fellow']] },
  { id: 'y2-holi', kind: 'side', act: 5, title: 'Holi at the Haveli', place: 'haveli', mood: 'day', req: { done: ['a5-epilogue'], flags: ['haveli-saved'], harem: 2 }, who: ['mummy', 'papa', 'dadi', 'diya'], lead: 'mummy', heatCap: 0,
    teaser: 'Holi in Jaipur. The women are coming. Mummy has been cooking for nine days.',
    beats: ['Holi at the Verma Haveli in Jaipur, the stepwell full. Every woman who is his has flown in, and Mummy has been cooking for nine days and still thinks it is not enough.', 'Colour everywhere. Papa is drenched by Saki in the first minute. Dadi and Kaede sit in the shade judging everyone. Diya teaches Mio to swear in Hindi; Mio is a natural.', 'Mummy takes Yash aside, pink powder in her hair, and asks only: are they eating. Then she hugs him for a long time.'],
    fx: [['harem', 1], ['flag', 'y2-holi'], ['fact', 'yash', 'Holi at the Haveli with his family and the women; Mummy cooked for nine days.']] },
  { id: 'y2-wedding', kind: 'side', act: 5, title: 'Koji\'s Wedding', place: 'tam-cafe', mood: 'day', req: { done: ['a5-epilogue'], flags: ['koji-engaged'] }, who: ['koji', 'hiro', 'mio'], lead: 'koji', heatCap: 0,
    teaser: 'Koji and Tetsu are getting married at Tamayura. The pigeon has been found.',
    beats: ['Koji and Tetsu\'s wedding at Tamayura. Hiro is best man and has a speech on index cards he drops twice. Yui the lifeguard picks them up.', 'In the middle of the vows a pigeon lands on the counter. Koji declares it the same pigeon. Nobody can prove otherwise.', 'Mio, crying into a dishcloth, says it is the best day the café has ever had, and then corrects herself: second best.'],
    fx: [['standing', 'koji', 6], ['standing', 'hiro', 4], ['flag', 'y2-wedding']] },
  { id: 'y2-saki', kind: 'dream', act: 5, title: 'Next Year\'s Final', place: 'track', mood: 'day', req: { done: ['a5-epilogue'], flags: ['saki-next'] }, who: ['saki', 'hamada'], lead: 'saki', heatCap: 0,
    teaser: 'The knee is healed. The final is in a week.',
    beats: ['A year later, the knee healed, Saki is in lane four of the national final. Every woman who loves Yash is in the stands, and some of them love Saki too now.', 'She runs the race of her life. Whatever the clock says, she crosses the line with her arms up, laughing.', 'She finds him at the fence and kisses him in front of the cameras, and then kisses Coach Hamada on the cheek, who will never recover.'],
    fx: [['flag', 'saki-final'], ['heart', 'saki', 4], ['fact', 'saki', 'Saki ran the national final a year late, on a healed knee.']] },
  { id: 'y2-ren', kind: 'side', act: 5, title: 'Ren Moves On', place: 'station', mood: 'day', req: { done: ['a5-epilogue'], flags: ['ren-peace'] }, who: ['ren'], lead: 'ren', heatCap: 0,
    teaser: 'Ren is leaving Tokyo. He asked Yash to see him off.',
    beats: ['Ren has quit the Tachibana and taken a job in Fukuoka nobody chose for him. He asks Yash, of all people, to see him off at the station.', 'They talk about nothing for ten minutes, then about Mio and Airi for one, honestly. Ren says he is glad they have someone who looks at them properly.', 'The train comes. Ren bows, then, awkwardly, offers his hand. It is the first thing he has done all year that nobody told him to.'],
    fx: [['standing', 'ren', 10], ['flag', 'y2-ren']] },
  { id: 'y2-sunday', kind: 'harem', act: 5, repeat: true, title: 'Sunday at the House', place: 'nak', mood: 'night', req: { done: ['a5-epilogue'], flags: ['one-roof'], household: true }, who: ['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'], lead: 'mio', heatCap: 4,
    teaser: 'Sunday night at the house in Yanaka. Whoever is home.',
    beats: ['A Sunday night at the house in Yanaka. Whoever is home is in the big room: dinner was loud, someone burned something, and the calendar has been ignored.', 'It starts as an argument about a film and ends somewhere else entirely, all of them, unhurried, the way people are with each other when there is no reason to hide anything any more.', 'They fall asleep wherever they are. In the morning there are six cups of tea going cold and nobody is in a hurry.'],
    fx: [['harem', 1]] }
);
