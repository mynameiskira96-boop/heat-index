/* HEAT INDEX world: the things that make a year feel lived in, with no clock. Each act is a season; its festivals open while you play it.
   In After the Blossoms (Act 5) the year turns again and again: everything here comes back every 40 scenes.
   {her} = the woman, {them} = everyone who came. who: 'one' (you choose her), 'any' (one or several), or a fixed list.
   after: the after-dark version, played instead when every woman who came is open to sex with him (and, for two or more, the group gate holds). */
HI.SEASONS = [null, 'spring', 'summer', 'autumn into winter', 'winter into spring', 'every season'];

HI.events = [
  /* Act 1: spring */
  { id: 'hanami', act: 1, title: 'Hanami', place: 'park', mood: 'day', who: 'any', heatCap: 2,
    teaser: 'Cherry blossoms in Ueno, a blue tarp, too much food.',
    beats: ['Ueno park under full cherry blossom, a blue tarp claimed since dawn, strangers singing two tarps over. {them} with Yash, petals in everyone\'s bento.', 'The afternoon does its work: secrets, dares, someone lying in someone\'s lap.', 'Dusk; the lanterns come on in the trees and the party gets quieter and closer.'],
    after: { place: 'res-304', teaser: 'Night falls on the blossoms. {them} walk him home the long way and do not go home themselves.', beats: ['His room, petals still in everyone\'s hair. {them} decide the party is not over.', 'Slow at first, laughing, a blossom tucked behind an ear; then not slow at all, the window open to the cherry trees.', 'They fall asleep to the sound of petals on the glass.'] } },
  { id: 'holi', act: 1, title: 'Holi at Delhi Darbar', place: 'nishi', mood: 'day', who: 'any', heatCap: 2,
    teaser: 'Anand throws Holi in the car park. Colour, music, and nobody stays clean.',
    beats: ['Anand\'s Holi party in the Delhi Darbar car park: dhol drums, bhang lassi (Yash steers {them} to the plain one), fistfuls of coloured powder.', 'Yash teaches {them} the rule: nobody stays clean. Pink on cheeks, green down collars, hands that linger.', 'Washing it off at the back tap, shirts soaked through and still laughing.'] },
  { id: 'goldenweek', act: 1, title: 'Golden Week', place: 'kamakura', mood: 'day', who: 'one', heatCap: 3,
    teaser: 'The whole city leaves Tokyo for a week. {her} wants to leave with him.',
    beats: ['Golden Week: Tokyo empties. {her} borrows a car and drives Yash to the coast for a day with no plan.', 'Temples, a cliff path, shaved ice, one cheap room by the sea for a rest that is not a rest.', 'The drive back in holiday traffic, her bare feet on the dashboard, neither of them wanting to arrive.'],
    after: { place: 'kamakura', teaser: 'The cheap room by the sea has thin walls and no curtains. {her} does not care.', beats: ['The cheap room by the sea: a futon, a fan, no curtains, the sound of the surf. {her} drops her bag and locks the door.', 'All afternoon, with the window open and the sea loud and nobody in the world knowing where they are.', 'They miss the last train on purpose and stay a second night.'] } },
  /* Act 2: summer */
  { id: 'tanabata', act: 2, title: 'Tanabata', place: 'shrine', mood: 'night', who: 'one', heatCap: 2,
    teaser: 'Wishes on paper strips, tied to bamboo. {her} will not show him hers.',
    beats: ['Tanabata at the Yanaka shrine: bamboo heavy with paper wishes. {her} writes hers and hides it from him.', 'The story of the two lovers allowed to meet one night a year. {her} says that sounds like an affair.', 'He finds her wish later, tied high on the bamboo. It is about him.'],
    after: { place: 'res-304', teaser: '{her} wrote a wish on the bamboo. She wants to make it come true tonight.', beats: ['Back in his room, {her} unties her yukata and tells him what she wrote on the paper strip, word for word.', 'She wants him to make the wish come true, exactly as written, and it was very specific.', 'She writes a new wish on his chest in lipstick and says that one is for next year.'] } },
  { id: 'obon', act: 2, title: 'Bon Odori', place: 'fest', mood: 'night', who: 'any', heatCap: 2,
    teaser: 'The summer dance in a circle of lanterns. Everyone dances; nobody is good.',
    beats: ['The Bon dance: a tower of drums, a circle of lanterns, the whole neighbourhood in yukata. {them} drag Yash into the circle.', 'He gets the steps wrong in front of everyone, and {them} make it worse on purpose.', 'Sweat, cold ramune from a cooler, the ancestors\' lanterns floating off down the river.'],
    after: { place: 'res-304', teaser: '{them} wore yukata to the dance. Nothing under them. They want him to find out.', beats: ['Walking home from the dance, {them} tell Yash, quite casually, that they wore nothing under their yukata.', 'In his room the obi come undone one by one, lantern light through the window; the drums are still going in the distance.', 'Hours later, still in tangled cotton, they argue about who danced worst.'] } },
  { id: 'beachday', act: 2, title: 'Beach Day', place: 'beach', mood: 'day', who: 'any', heatCap: 2,
    teaser: 'Swimsuits, sunscreen, a cooler, and a whole day.',
    beats: ['Kamakura beach. {them} in swimsuits, each of them very aware of the others\' and of his eyes.', 'Sunscreen on backs nobody can reach, a volleyball game with no rules, salt everywhere.', 'Sunset; a towel big enough for two, or three.'],
    after: { place: 'beach', teaser: 'The beach empties at sunset. {them} want a night swim. Without swimsuits.', beats: ['The beach after dark, the villa lights far behind. {them} strip off at the waterline and dare Yash to follow.', 'The sea is warm and black and nobody can see a thing; it goes from splashing to something else in the shallows, and then on the warm sand.', 'They walk back wrapped in one towel each, sand everywhere, laughing about it the whole way up.'] } },
  /* Act 3: autumn into winter */
  { id: 'tsukimi', act: 3, title: 'Moon Viewing', place: 'tam-roof', mood: 'night', who: 'one', heatCap: 3,
    teaser: 'The harvest moon, rice dumplings, and {her} on a rooftop.',
    beats: ['The harvest moon over Tokyo. {her} and Yash on a rooftop with rice dumplings and a borrowed blanket.', 'She says the old poets only ever wrote about the moon when they meant someone.', 'The blanket gets smaller; the moon gets ignored.'],
    after: { place: 'tam-roof', teaser: 'The moon is up. The blanket is big enough. {her} has stopped looking at the moon.', beats: ['The rooftop, the blanket, the harvest moon. {her} says the old poets were cowards and she is not.', 'Under the blanket and then on top of it, the moon on her skin, the city humming below.', 'She recites a moon poem afterwards, badly, and changes the last line to his name.'] } },
  { id: 'halloween', act: 3, title: 'Shibuya Halloween', place: 'street', mood: 'night', who: 'any', heatCap: 2,
    teaser: 'A million people in costume in Shibuya, and {them} picked theirs to tease him.',
    beats: ['Shibuya on Halloween: a million people in costume. {them} chose costumes for one reason, and it was him.', 'The crowd presses everyone together; a hand in his back pocket, a whisper about what is under the costume.', 'The last train home, still in costume, makeup smudged.'],
    after: { place: 'res-304', teaser: '{them} chose those costumes for one reason. Now they want him to take them off.', beats: ['After Shibuya, still in costume, {them} pull him into his room and announce he has to guess what is under the costumes before he is allowed to find out.', 'He guesses wrong on purpose. The costumes come off piece by piece, the makeup smears, someone keeps the cat ears on throughout.', 'They leave the costumes in a heap on his floor and refuse to say whose is whose.'] } },
  { id: 'diwali', act: 3, title: 'Diwali', place: 'res-kitch', mood: 'night', who: 'any', heatCap: 2,
    teaser: 'Yash cooks for Diwali, lights diyas in the scholar house, and Dadi is on video.',
    beats: ['Diwali in the scholar house kitchen: Yash cooking Dadi\'s recipes, diyas on every windowsill. {them} came to help and mostly eat.', 'Dadi on a video call inspecting everyone. She has opinions about {them}, out loud, in Hindi; Yash refuses to translate.', 'The lamps burn down. Sweets, sticky fingers, one more lamp lit for Grandpa Dev.'] },
  { id: 'christmas', act: 3, title: 'Christmas Eve', place: 'street', mood: 'night', who: 'one', heatCap: 3, gift: true,
    teaser: 'In Japan, Christmas Eve is for lovers. {her} has been waiting to be asked.',
    beats: ['Christmas Eve, the couples\' night in Tokyo: illuminations, a reservation that took weeks. {her} dressed for it.', 'The lights, the cold, her hand in his coat pocket. She asks if he got her something.', 'A hotel room booked for later. Everyone in Tokyo is doing the same thing tonight.'],
    after: { place: 'hotel', teaser: 'The hotel room is booked. Everyone in Tokyo is doing the same thing tonight. {her} intends to do it better.', beats: ['The hotel room he booked weeks ago: a small tree, a city of illuminations below. {her} has a present for him and she is wearing it.', 'She makes him unwrap it slowly, ribbon by ribbon, and then there is nothing slow about the rest of the night.', 'At midnight church bells from somewhere; she says merry Christmas into his neck and does not let him sleep.'] } },
  { id: 'bonenkai', act: 3, title: 'Year-End Party', place: 'izakaya', mood: 'night', who: 'any', heatCap: 1,
    teaser: 'Forget-the-year party: everyone else drinks to forget it. Yash, on oolong tea, remembers everything.',
    beats: ['A year-end party at the izakaya: Raghav, Koji, Hiro and {them} at one long table.', 'Toasts to forgetting the year. Everyone says something they meant to keep secret.', 'Out in the cold street, {them} find a reason to walk the long way home with him.'] },
  /* Act 4: winter into spring */
  { id: 'valentine', act: 4, title: 'Valentine\'s Day', place: 'tam-cafe', mood: 'day', who: 'one', heatCap: 2,
    teaser: 'In Japan the women give the chocolate. {her} made hers herself.',
    beats: ['Valentine\'s Day: the women give chocolate. {her} hands Yash a box she clearly made herself and pretends it is nothing.', 'He tastes it in front of her. She watches his face like it is an exam.', 'She tells him White Day is in a month and he had better remember.'],
    after: { place: 'tam-flat', teaser: 'The chocolate was only the first course. {her} is the second.', beats: ['That night {her} melts the last of her chocolate and announces that she is the real present.', 'She wants it everywhere, and wants him to take his time finding it; it is messy and ridiculous and she will not stop laughing.', 'They need two showers and a new set of sheets. She says White Day had better beat this.'] } },
  { id: 'whiteday', act: 4, title: 'White Day', place: 'yanaka', mood: 'night', who: 'one', heatCap: 3, gift: true,
    teaser: 'A month after Valentine\'s: his turn to give, and it has to be better.',
    beats: ['White Day: his turn. {her} pretends she forgot and has clearly not forgotten.', 'He gives her his answer to her chocolate.', 'She says it had better be three times better, the rule says so, and decides to collect the difference herself.'],
    after: { place: 'hotel', teaser: 'Three times better, the rule says. {her} is collecting.', beats: ['{her} has booked a room herself to collect the White Day difference, and she has written down the exchange rate.', 'Three times better, she says, and counts out loud, and loses count, and starts again.', 'She tells him the debt is settled, then reopens the account.'] } },
  { id: 'hatsumode', act: 4, title: 'First Shrine Visit', place: 'shrine', mood: 'day', who: 'any', heatCap: 1,
    teaser: 'The first shrine visit of the year, fortunes, and a long queue in the cold.',
    beats: ['The first shrine visit of the year: a long cold queue, {them} in winter coats, amazake in paper cups.', 'Everyone draws a fortune. One of them gets a terrible one and makes Yash tie it to the rack with her.', 'They pray. Nobody says what for.'],
    after: { place: 'nak', teaser: 'The first night of the year. A kotatsu, a blanket, and {them}.', beats: ['After the shrine, the inn\'s kotatsu, the heater on, the blanket over all their legs. {them} have cold hands and a plan to warm them.', 'Under the kotatsu blanket, nobody quite admitting what is going on beneath it, until they do.', 'The first sunrise of the year comes up while they are still tangled under the blanket. Someone says it is a good omen.'] } }
];

/* birthdays: in which act each one falls; her scene, then the gift you choose */
HI.birthdays = { airi: 1, mio: 2, saki: 2, akari: 3, kaede: 3, haruka: 4, yash: 3 };
HI.birthdayBeats = {
  her: ['{her}\'s birthday. She says she does not want a fuss, which means she wants exactly the right one.', 'The evening she would never plan for herself, and he planned it.', 'The candles, the wish she will not tell him, and his present.'],
  yash: ['Yash\'s birthday. He told nobody. Somehow {them} found out.', 'A cake that is slightly collapsed, a song in three accents, a call from Mummy that goes on too long.', 'When the others leave, one of them stays behind to give him her real present.']
};

/* gifts, for birthdays, Christmas Eve and White Day: what she loves, what is nice, and the one that is for both of them */
HI.gifts = {
  airi: { loves: 'a first edition of the novel her mother loved, found in Jimbocho', likes: 'a fountain pen for her novel', sexy: 'a silk ribbon in her colour, with a note saying what it is for' },
  mio: { loves: 'a Kappabashi knife with her name engraved on the blade', likes: 'a new apron that actually fits', sexy: 'lingerie she would never buy herself, red, with a note: wear it under the apron' },
  saki: { loves: 'a proper knee brace from the best sports clinic, and the appointment booked', likes: 'new running spikes in her size', sexy: 'a massage oil and an hour of his hands, no running allowed' },
  akari: { loves: 'a red fountain pen engraved "for the margins"', likes: 'a novel she mentioned once, months ago', sexy: 'a silk tie of his, for her to use however she grades fit' },
  haruka: { loves: 'a key to a flat in London, rented in her name only', likes: 'a book of London photographs', sexy: 'a pair of handcuffs in a Harrods bag' },
  kaede: { loves: 'a set of old ink brushes and good paper, for drawing again in daylight', likes: 'an antique hairpin from Yanaka', sexy: 'a length of red silk rope, and his permission' }
};

/* dates you plan: pick her, pick the spot. vibe says which way it leans. needs: her Heart or Heat stage (the higher counts). */
HI.dateSpots = [
  { id: 'aquarium', title: 'The Aquarium', place: 'street', vibe: 'heart', needs: 1, beats: ['The aquarium at night: blue light, jellyfish, couples everywhere. {her} presses her hand flat on the glass next to his.', 'In the dark tunnel under the shark tank she stops walking.', 'The gift shop; she buys him something stupid and makes him keep it.'] },
  { id: 'arcade', title: 'Game Centre', place: 'street', vibe: 'friend', needs: 1, beats: ['A loud game centre in Akihabara. {her} is terrible at the claw machine and furious about it.', 'A rhythm game duel with a bet on it.', 'Purikura photo booth: four poses, the last one not suitable for anyone.'] },
  { id: 'cooking', title: 'He Cooks', place: 'res-kitch', vibe: 'heart', needs: 1, beats: ['Yash cooks for {her} in the scholar house kitchen: Dadi\'s dal, too much ghee.', 'She tries to help and is banned from the stove; she sits on the counter instead.', 'Dinner on the floor of his room, knees touching.'] },
  { id: 'onsen', title: 'Day Trip to the Onsen', place: 'sento-family', vibe: 'heat', needs: 2, beats: ['A day trip to a hot spring town. A private outdoor bath, steam, snow on the rocks. {her} goes in first.', 'The water is very hot and she is very close.', 'Yukata after, cold beer, a long nap that is not a nap.'] },
  { id: 'rooftop', title: 'Rooftop Bar', place: 'hotel', vibe: 'heat', needs: 2, beats: ['A rooftop bar forty floors up. {her} in something that makes the bartender look twice.', 'Alcohol-free cocktails she chooses for him because she wants to remember all of it; a game of truths with the city underneath.', 'The lift down takes a very long time.'] },
  { id: 'movie', title: 'Late Movie', place: 'street', vibe: 'heat', needs: 2, beats: ['A late horror film in a nearly empty cinema. {her} picked it and now regrets it.', 'The back row; she stops watching the screen.', 'Ramen at 1 a.m., her legs over his under the counter.'] },
  { id: 'museum', title: 'Museum Afternoon', place: 'park', vibe: 'heart', needs: 1, beats: ['The national museum in Ueno on a rainy afternoon. {her} has opinions about every painting.', 'A quiet room of old erotic woodblock prints. She reads the captions aloud, deadpan.', 'Tea in the museum café, steamed windows, an hour that feels like five minutes.'] },
  { id: 'karaoke-date', title: 'Just the Two of Them', place: 'karaoke', vibe: 'friend', needs: 1, beats: ['Karaoke, two hours, just them. {her} picks a love song and sings it straight at him.', 'He picks something worse. She cries laughing.', 'The last song neither of them sings.'] },
  { id: 'night-walk', title: 'Night Walk in Yanaka', place: 'yanaka', vibe: 'heart', needs: 1, beats: ['A long walk through Yanaka after dark, the old cemetery, cats on every wall. {her} talks more than she has ever talked.', 'Something true about her family that she has never said aloud.', 'The cat steps at the end; she sits on one and pulls him down next to her.'] },
  { id: 'hotel-night', title: 'A Room for the Night', place: 'hotel', vibe: 'heat', needs: 3, beats: ['A room booked under a fake name. {her} arrives ten minutes after him, as agreed.', 'No talking, not at first.', 'Room service at midnight, the city through the window, round two.'] },
  { id: 'shopping', title: 'Shopping Trip', place: 'street', vibe: 'friend', needs: 1, beats: ['A shopping trip in Ginza. {her} makes him carry the bags and judge everything.', 'She makes him choose one thing for her. It has to be honest.', 'Coffee, sore feet, her shoes kicked off under the table.'] },
  { id: 'stargaze', title: 'Stars Outside the City', place: 'beach', vibe: 'heart', needs: 2, act: 2, beats: ['A last train out of the city and a long walk to a dark beach. {her} has never seen this many stars.', 'A blanket on the sand, the sea loud, her head on his chest.', 'A shooting star; she makes him wish first.'] }
];

/* texts: what each woman sends him, by how things stand. The page picks one; you reply with a direction. */
HI.texts = {
  airi: {
    friend: ['Airi: Are you awake? Never mind. Goodnight. …Are you?', 'Airi: I found a cat on the steps that looks exactly like you when you are confused.', 'Airi: I wrote a sentence today that was about you. I deleted it. I am telling you so you know.'],
    heart: ['Airi: I keep reading the same page and thinking about your hands.', 'Airi: Kaede asked why I was smiling at breakfast. I said the miso.', 'Airi: Come by tonight? I will pretend it was your idea.'],
    heat: ['Airi: I took the ring off and put it in a drawer and now I cannot sleep. Come and fix that.', 'Airi: I am wearing your shirt and nothing else and writing very badly.', 'Airi: I want you to tell me what you would do. Slowly. In words.'],
    careful: ['Airi: Ren asked where I was on Thursday. Be careful this week.', 'Airi: Do not text me after ten. I will explain.']
  },
  mio: {
    friend: ['Mio: Koji broke the coffee machine AGAIN. Come be useful.', 'Mio: you owe me a rematch, loser', 'Mio: grandma says you\'re too skinny. come eat.'],
    heart: ['Mio: shop\'s closed. I saved you the last slice. Don\'t make it weird.', 'Mio: I think about you at stupid times. Like now. Like during inventory.', 'Mio: stay over tonight? just to sleep. ok not just to sleep.'],
    heat: ['Mio: I\'m in the apron. only the apron. counter\'s clean. you have 20 min.', 'Mio: keeping score btw. you\'re losing. come even it up', 'Mio: can\'t stop thinking about last time. fuck. come over'],
    careful: ['Mio: someone from Ren\'s office was asking about you. weird vibes. keep your head down', 'Mio: not tonight. people around. tomorrow.']
  },
  saki: {
    friend: ['Saki: 6:30. Track. Don\'t be late.', 'Saki: You run like a newborn deer. I can fix that.', 'Saki: Natsu says hi. I said nothing. She says hi anyway.'],
    heart: ['Saki: Knee hurts. Don\'t tell anyone. Talk to me?', 'Saki: Weird. I wanted to tell you about my day first. Before anyone.', 'Saki: Come to the studio. No training. Just come.'],
    heat: ['Saki: Studio. Now. Lock the door behind you.', 'Saki: I keep losing focus in practice. Your fault. Fix it.', 'Saki: Bet you can\'t keep up tonight.'],
    careful: ['Saki: Daichi went through my phone. Delete this.', 'Saki: Not at the track. Too many eyes.']
  },
  akari: {
    friend: ['Akari: Your last essay was adequate. That is a compliment. Do not get used to it.', 'Akari: Rika asked if you were my favourite student. I said I do not have favourites. I lied.', 'Akari: Recommended reading attached. Also, have you eaten?'],
    heart: ['Akari: I wrote a paragraph about you in the margin of a paper on tariffs. I am a professional.', 'Akari: The apartment is very quiet tonight.', 'Akari: Office hours are extended. Indefinitely. For you.'],
    heat: ['Akari: Kazuya is in Singapore until Sunday. Draw your own conclusions.', 'Akari: I have been grading for three hours and thinking about your mouth for all of them.', 'Akari: Come to my office. Bring nothing. Wear less.'],
    careful: ['Akari: Kazuya asked about my Thursdays. Be discreet.', 'Akari: Rika is watching my calendar. Text only this number.']
  },
  haruka: {
    friend: ['Haruka: Gala on Friday. Wear the navy suit. Don\'t argue.', 'Haruka: Someone on the board called you "the Indian boy". He will regret it.', 'Haruka: Tea? I need one honest conversation this week.'],
    heart: ['Haruka: I caught myself telling Rin about you. Just that you were kind. That is all I said.', 'Haruka: The house is cold. The hotel is warmer. Room 1203.', 'Haruka: Tell me one thing about Jaipur. I need to be somewhere else for a minute.'],
    heat: ['Haruka: Room 1203. Ten minutes. Come hard.', 'Haruka: Hiroshi is in Osaka. I am in a very expensive dress and a very bad mood. Fix one.', 'Haruka: I want you on your knees tonight, darling. Then I want to be on mine.'],
    careful: ['Haruka: Hiroshi has hired someone. Assume your phone is read.', 'Haruka: Not the hotel. Not this week.']
  },
  kaede: {
    friend: ['Kaede: Ara. There is too much food again. You know what to do.', 'Kaede: The persimmons are ripe. Come and reach the high ones.', 'Kaede: A guest asked if you were my lover. I did not correct her.'],
    heart: ['Kaede: I drew today. In daylight. That is your fault.', 'Kaede: The guests are asleep and the tea is hot.', 'Kaede: Say my name again sometime. I liked how it sounded.'],
    heat: ['Kaede: The attic. Tonight. I have been patient long enough.', 'Kaede: I am thinking about the rope, and you. Mostly you.', 'Kaede: Come. Slowly. I want to watch you walk up the stairs.'],
    careful: ['Kaede: People talk on this street. Use the garden gate.']
  }
};
