/* HEAT INDEX risqué plays: risky scenes as data. Each one opens for any woman who meets its needs, once per woman.
   {her} = her name, {partner} = her partner's name, {place} = the place's name. The engine fills them, checks the needs and shows the odds.
   place: a place id, or 'turf' (where she works), 'home' (her bed), 'bed' (the bed her partner sleeps in), 'partner' (where her partner is near).
   needs: heat = her Heat stage, nerve = her Nerve (how bold she has become), act, faceBelow = her partner's face must be under this.
   partnered: only women with a partner she has not left. near: her partner is close by, unaware (never in the room, never sees).
   fx: ['nerve', n] her boldness · ['heat', n] her Heat · ['face', n] her partner's face · ['suspicion', n] his suspicion. */
HI.SPOTS = {
  turf: { airi: 'lib', mio: 'tam-bar', saki: 'saki-studio', akari: 'econ1', haruka: 'found', kaede: 'nak', meena: 'nishi' },
  home: { airi: 'airi-room', mio: 'tam-flat', saki: 'saki-studio', akari: 'akari-home', haruka: 'hotel', kaede: 'nak-attic' },
  bed: { airi: 'ren-flat', saki: 'daichi-flat', akari: 'akari-home', haruka: 'penthouse' }
};

HI.plays = [
  /* ---- in public, strangers all around, nobody notices ---- */
  { id: 'train', title: 'Rush Hour', place: 'train', mood: 'day', needs: { heat: 2 }, heatCap: 2,
    teaser: 'A packed train, {her} pressed against him, and nowhere to look but each other.',
    beats: ['Rush hour. The carriage packs tight and {her} ends up pressed flat against Yash, face to his chest, a hundred strangers glued to their phones.', 'The train sways; her hand finds his under his coat, then lower. Neither of them looks at the other. Nobody notices a thing.', 'Their stop. She pushes out ahead of him, flushed, and does not look back until the platform.'],
    fx: [['nerve', 8]] },
  { id: 'stacks', title: 'The Stacks', place: 'lib', mood: 'day', needs: { heat: 3, nerve: 15 }, heatCap: 3,
    teaser: '{her}, the back stacks of the library, and footsteps two aisles over.',
    beats: ['The farthest aisle of the library stacks. {her} pulls him in by his collar between the shelves of old journals.', 'Footsteps two aisles over; a cart squeaks past. She bites her own wrist to stay quiet and does not let him stop.', 'They come out separately, ten minutes apart. She has a book under her arm she has not read a word of.'],
    fx: [['nerve', 10]] },
  { id: 'fitting', title: 'Fitting Room', place: 'fitting', mood: 'day', needs: { heat: 2, nerve: 10 }, heatCap: 3,
    teaser: '{her} wants his opinion on something. Inside the curtain.',
    beats: ['A department store. {her} drags him into the fitting room "for a second opinion" and draws the curtain.', 'The clerk hums outside and asks if the sizes are all right. {her} answers in a perfectly normal voice while she is anything but.', 'She buys the thing she tried on and tells him he is paying for the next one.'],
    fx: [['nerve', 8]] },
  { id: 'karaoke', title: 'Booth Seven', place: 'karaoke', mood: 'night', needs: { heat: 2 }, heatCap: 3,
    teaser: 'A karaoke booth with a window in the door, and {her} has stopped singing.',
    beats: ['A karaoke booth, two hours paid. {her} sings one song badly on purpose and then sits in his lap.', 'The staff knock with the fries; she does not move off him, only fixes her face and smiles at the door until it closes.', 'The timer phone rings for the last ten minutes. She picks the longest song in the machine and ignores it.'],
    fx: [['nerve', 6]] },
  { id: 'festival', title: 'Behind the Stalls', place: 'fest', mood: 'night', acts: [2, 5], needs: { heat: 2, nerve: 15 }, heatCap: 3,
    teaser: 'Yukata, lanterns, a crowd, and the dark space behind the food stalls.',
    beats: ['The summer festival. {her} in a yukata, a candy apple, the crowd thick and loud.', 'Behind the stalls, between generators and stacked crates, she pulls the yukata open just enough. Taiko drums cover every sound she makes.', 'They rejoin the crowd for the fireworks. She holds his hand where anyone could see, and dares him to let go.'],
    fx: [['nerve', 10]] },
  { id: 'park', title: 'After the Last Train', place: 'park', mood: 'night', needs: { heat: 3, nerve: 25 }, heatCap: 3,
    teaser: 'Ueno park after midnight, {her}, and a bench under the trees.',
    beats: ['They miss the last train on purpose. Ueno park after midnight, a bench under the cherry trees.', 'A security guard\'s torch sweeps the path; she goes perfectly still in his lap until it passes, then laughs into his neck and keeps going.', 'Dawn comes up grey. She says that was the stupidest thing she has ever done, and asks when they are doing it again.'],
    fx: [['nerve', 12]] },
  { id: 'turf', title: 'Her Own Ground', place: 'turf', mood: 'night', needs: { heat: 3, nerve: 20 }, heatCap: 3,
    teaser: '{her} wants him at {place}, where everyone knows her.',
    beats: ['{place}, after hours but not empty. {her} wants him here, where everyone knows who she is.', 'Someone she knows calls her name from the next room. She answers, steady, while he does not stop.', 'Afterwards she straightens everything back exactly where it was and tells him she will never see this place the same way.'],
    fx: [['nerve', 12]] },
  { id: 'lift', title: 'Forty Floors', place: 'lift', mood: 'night', needs: { heat: 2, nerve: 10 }, heatCap: 3,
    teaser: 'The private lift of the Tachibana Grand, and {her} pressing the stop button.',
    beats: ['The mirrored private lift of the Tachibana Grand. {her} watches the floor numbers climb, then reaches past him and presses stop.', 'The emergency phone buzzes; she answers it, tells the desk it was an accident, and hangs up with his hand still on her.', 'The lift starts again. They walk out onto the top floor like strangers.'],
    fx: [['nerve', 8]] },
  { id: 'bath', title: 'The Family Bath', place: 'sento-family', mood: 'night', needs: { heat: 3, nerve: 15 }, heatCap: 4,
    teaser: 'A rented private bath, steam, and a door that does not lock properly.',
    beats: ['A rented private bath at the old sento. Steam, cedar, {her} undressing slowly with her back to him.', 'The attendant\'s slippers pass outside the thin door twice. The water hides nothing; the steam hides everything.', 'They lie in the cooling water, her head on his shoulder, and she says the attendant definitely knew.'],
    fx: [['nerve', 10]] },
  { id: 'table', title: 'Under the Table', place: 'izakaya', mood: 'night', needs: { heat: 2, nerve: 30 }, heatCap: 2,
    teaser: 'Drinks with friends, a long low table, and {her} sitting right next to him.',
    beats: ['An izakaya with a group of friends, everyone loud and laughing. {her} sits next to Yash at the long low table.', 'Under the table her hand is on his thigh, then his on hers, higher; she keeps telling a story the whole table is listening to.', 'She excuses herself to the bathroom and texts him one word.'],
    fx: [['nerve', 12]] },
  { id: 'nothing-under', title: 'A Dare', place: 'maru', mood: 'day', needs: { heat: 2, nerve: 30 }, heatCap: 2,
    teaser: '{her} has a secret for him at a very proper café.',
    beats: ['A very proper café in Marunouchi. {her} leans across the table and tells him she is wearing nothing under her skirt.', 'She crosses her legs slowly; the waiter refills their water and notices nothing. She makes Yash describe, quietly, what he would do.', 'She leaves first and makes him wait five minutes, just to watch him try.'],
    fx: [['nerve', 12], ['heat', 4]] },
  { id: 'remote', title: 'Remote Control', place: 'hotel', mood: 'night', act: 2, needs: { heat: 4, nerve: 45 }, heatCap: 4,
    teaser: 'A Foundation gala. {her} hands him a tiny remote.',
    beats: ['A Foundation gala at the Tachibana Grand. {her} in an evening dress presses a tiny remote into his palm, then walks into the crowd.', 'She makes small talk with donors while he plays with the buttons from across the room. Her smile never slips. Her knees nearly do.', 'She finds him by the coats, takes the remote back, and tells him he is coming upstairs.'],
    fx: [['nerve', 15]] },
  { id: 'beach', title: 'The Far Rocks', place: 'beach', mood: 'day', acts: [2, 5], needs: { heat: 3, nerve: 20 }, heatCap: 3,
    teaser: 'A crowded beach, and the rocks at the far end where nobody goes.',
    beats: ['Kamakura beach in the heat. {her} in a swimsuit, salt on her skin, half of Tokyo on the sand.', 'Behind the far rocks, waist-deep in the sea, the swimsuit stops being in the way. A boat passes; they wave.', 'They swim back slowly. She says she has sand somewhere unforgivable.'],
    fx: [['nerve', 10]] },

  /* ---- netori: her partner, his ring, his name ---- */
  { id: 'ring', title: 'His Ring', place: 'home', mood: 'night', partnered: true, needs: { heat: 3 }, heatCap: 3,
    teaser: '{her} kept {partner}\'s ring on tonight. On purpose.',
    beats: ['{her}\'s room. She does not take {partner}\'s ring off tonight; she makes sure Yash sees it.', 'She holds his face with that hand. The ring is cold on his cheek and she says that is the point.', 'Afterwards she turns it on her finger and says it has never once felt like this with {partner}.'],
    fx: [['face', -10], ['nerve', 8]] },
  { id: 'call', title: 'He Calls', place: 'home', mood: 'night', partnered: true, needs: { heat: 3, nerve: 30 }, heatCap: 3,
    teaser: '{partner} calls in the middle of it. {her} answers.',
    beats: ['In bed with {her}. Her phone lights up: {partner}. She looks at Yash and answers it.', 'She talks to {partner} about nothing, dinner, tomorrow, while Yash does not stop. {partner} hears nothing but a tired voice.', 'She hangs up, throws the phone across the room, and pulls Yash back down.'],
    fx: [['face', -12], ['suspicion', 4], ['nerve', 12]] },
  { id: 'near', title: 'Next Door', place: 'partner', mood: 'night', partnered: true, near: true, needs: { heat: 3, nerve: 40 }, heatCap: 3,
    teaser: '{partner} is just down the hall. {her} wants it anyway.',
    beats: ['{place}. {partner} is close by, one wall and a closed door away, unaware. {her} locks the door and turns to Yash.', 'A cough from down the hall, his footsteps passing and fading. She presses her mouth to Yash\'s shoulder to swallow every sound.', 'She fixes her hair in the dark window and walks out to {partner} with a perfectly normal face.'],
    fx: [['face', -15], ['suspicion', 6], ['nerve', 15]] },
  { id: 'his-bed', title: 'Their Bed', place: 'bed', mood: 'day', partnered: true, needs: { heat: 3, nerve: 35 }, heatCap: 4,
    teaser: '{partner} is away. {her} wants it in their bed.',
    beats: ['{partner} is away for the night. {her} leads Yash past the couch, past the guest room, into the bed she shares with {partner}.', 'His side of the bed. His pillow. She wants Yash to know exactly where he is.', 'In the morning she changes the sheets and hums.'],
    fx: [['face', -15], ['nerve', 12]] },
  { id: 'dinner', title: 'Dinner for Three', place: 'izakaya', mood: 'night', partnered: true, needs: { heat: 2, nerve: 25 }, heatCap: 1, withPartner: true,
    teaser: '{her} invites Yash to dinner. With {partner}.',
    beats: ['Dinner for three: {her}, {partner} and Yash. {partner} talks about himself; {her} keeps refilling Yash\'s glass.', 'Her foot finds Yash\'s under the table while she laughs at {partner}\'s story. She texts Yash a line he cannot read in front of anyone.', '{partner} pays and tells Yash to visit more often. {her} says she will make sure of it.'],
    fx: [['face', -8], ['suspicion', 5], ['nerve', 10]] },
  { id: 'compare', title: 'Not Even Close', place: 'home', mood: 'night', partnered: true, needs: { heat: 3, faceBelow: 70 }, heatCap: 3,
    teaser: '{her} has started comparing. Out loud.',
    beats: ['Tangled up with Yash, {her} starts talking about {partner}: what he never does, what he never noticed.', 'She tells Yash, very precisely, every way he is better, and makes him prove it.', 'She laughs, a little cruelly, and says she does not even feel guilty any more.'],
    fx: [['face', -12], ['heat', 4]] },

  /* ---- away from everyone: rooms that exist for it ---- */
  { id: 'lovehotel', title: 'Pick a Theme', place: 'lovehotel', mood: 'night', needs: { heat: 3, nerve: 20 }, heatCap: 4,
    teaser: 'A love hotel, a touch screen of themed rooms, and {her} choosing.',
    beats: ['A love hotel in Uguisudani. {her} scrolls the touch screen of themed rooms like a menu: the classroom is out, the spaceship, the jungle, the mirror room. She picks the mirror room and pays in cash.', 'Mirrors on every wall and the ceiling. She wants to watch all of it from every angle, and she turns him to make sure he watches too; the jacuzzi changes colour the whole time.', 'The front desk calls with ten minutes left. She extends by two hours without asking him.'],
    fx: [['nerve', 10], ['heat', 4]] },
  { id: 'sleeper', title: 'The Night Train', place: 'sleeper', mood: 'night', act: 2, needs: { heat: 3, nerve: 20 }, heatCap: 4,
    teaser: 'A two-berth compartment on the overnight train west. {her} has the top bunk. She will not be using it.',
    beats: ['The overnight sleeper west, a private compartment with two narrow bunks. {her} latches the door and says the bottom bunk is for both of them.', 'The rocking of the rails sets the rhythm. At midnight the conductor knocks for tickets; she slides the door open a hand\'s width, hands them out, thanks him, and latches it again.', 'Dawn over the Inland Sea through the window. She says she has never slept less on a train in her life.'],
    fx: [['nerve', 10], ['heat', 3]] },
  { id: 'capsule', title: 'One Capsule', place: 'capsule', mood: 'night', needs: { heat: 3, nerve: 35 }, heatCap: 3,
    teaser: 'A capsule hotel. Two people in one capsule. Strangers snoring on every side.',
    beats: ['A capsule hotel after a missed last train: a wall of plastic pods, a blind for a door. {her} climbs into his capsule after lights out, which is against every rule printed on the wall.', 'There is no room to do anything and they do it anyway, in total silence, strangers snoring a hand\'s width away above and below; every creak of the plastic is a crisis.', 'At six she slips back to the women\'s floor before the cleaners come, and texts him "never again" and then "next week?"'],
    fx: [['nerve', 14]] },
  { id: 'onsen', title: 'Snow on the Water', place: 'onsen', mood: 'night', act: 3, needs: { heat: 3, nerve: 15 }, heatCap: 4,
    teaser: 'A mountain onsen inn, a private outdoor bath, snow falling into the steam. {her} booked it under his name.',
    beats: ['An old onsen inn in the mountains, a private open-air bath behind a bamboo fence. Snow falling into the steam. {her} undresses at the edge without hurry and steps in.', 'Hot water, freezing air, her skin pink, the stars out. She wants him on the warm stones at the edge with the snow landing on both of them.', 'They eat dinner in their yukata, hair wet, and she says this is the first time in her life she has been entirely warm.'],
    fx: [['nerve', 8], ['heat', 4]] },

  /* ---- her rules: the deepest end of her list, in private ---- */
  { id: 'her-rules', title: 'Her Rules', place: 'home', mood: 'night', needs: { heat: 4, nerve: 40 }, heatCap: 4,
    teaser: 'Tonight {her} writes the rules, and there are no limits on the list.',
    beats: ['{her} has written tonight down. Every rule is hers; everything on her list is on the table.', 'She asks for exactly what she wants, the filthiest version of it, and he gives it to her.', 'After, she is soft and shaking and wants to be held for a very long time.'],
    fx: [['nerve', 10]] }
];

/* the caught ladder, for every woman with a partner. Generated into storylets by src/engine/expand.js. */
HI.caught = {
  confront: {
    title: '{partner} Wants Answers', place: 'partner', mood: 'night', suspicion: 70,
    teaser: '{partner} has added it up. He wants to talk to Yash.',
    beats: ['{partner} asks Yash to meet him, alone. He has receipts, times, a smell on {her}\'s coat; he lays them out one by one.', 'He asks Yash, straight, whether he is sleeping with {her}.', 'He waits, and it is clear he will not leave without an answer.'],
    options: [
      { label: 'Lie to his face', fx: [['suspicion', -25], ['standing', -5]] },
      { label: 'Turn it on him: his own secrets', fx: [['suspicion', -10], ['face', -20], ['standing', -20]] },
      { label: 'Own it', fx: [['pstate', 'knows'], ['face', -20], ['standing', -30], ['heart', 6]] },
      { label: 'Let her tell him herself', req: { heart: 3 }, fx: [['pstate', 'knows'], ['face', -15], ['heart', 8], ['nerve', 10]] }
    ] },
  expose: {
    title: 'It Comes Out', place: 'turf', mood: 'night', suspicion: 90,
    teaser: 'There is no hiding it any more. {her} has to choose.',
    beats: ['It is out: {partner} knows everything, and now so do the people around them. {her} finds Yash, shaking.', 'She says what it has cost her already, and what it will cost to stay, and what it will cost to go.', 'She looks at Yash and asks what he wants, and what she should do.'],
    options: [
      { label: 'Ask her to leave him for you', req: { heart: 3 }, fx: [['pstate', 'left'], ['heart', 10], ['face', -25]] },
      { label: 'She stays with him, and he knows', req: { heat: 3 }, fx: [['pstate', 'knows'], ['face', -15], ['heat', 6]] },
      { label: '{partner} swallows it and accepts', req: { faceBelow: 40 }, fx: [['pstate', 'accepts'], ['face', -20]] },
      { label: 'Give her space', fx: [['estrange', 6], ['heart', -4]] }
    ] },
  winback: {
    title: 'Win {her} Back', place: 'turf', mood: 'night',
    teaser: '{her} has kept her distance. Long enough.',
    beats: ['{her} has not answered him in days. He goes to {place} and waits until she comes out.', 'She tells him what the distance felt like, angry and honest.', 'She decides, there, whether to let him back in.'],
    fx: [['estrange', 0], ['heart', 10], ['heat', 6]] },
  phone: {
    title: '{partner} Has Her Phone', place: 'turf', mood: 'day',
    teaser: '{partner} picked up {her}\'s phone. The hidden album was not hidden enough.',
    beats: ['{her} calls Yash from a stairwell, whispering: {partner} picked up her phone to check a booking and the hidden album opened. He saw one photograph before she took it back.', 'She does not know how much he understood. She tells Yash exactly what was in the frame.', 'They have to decide, fast, what she tells him.'],
    q: 'What does she tell {partner}?',
    options: [
      { label: 'It was a photo for herself. A new habit', fx: [['suspicion', -5], ['nerve', 6]] },
      { label: 'Delete everything, deny everything', fx: [['suspicion', -10], ['heat', -3]] },
      { label: 'Let him think what he likes', req: { heat: 4 }, fx: [['face', -15], ['suspicion', 10], ['nerve', 10]] },
      { label: 'Tell him the truth', req: { heart: 3 }, fx: [['pstate', 'knows'], ['face', -15], ['heart', 6]] }
    ] },
  witness: {
    title: '{her} Saw Something', place: 'turf', mood: 'day',
    teaser: '{her} saw Yash with {other}. She wants to talk.',
    beats: ['{her} catches Yash alone. She saw him with {other}, closer than friends stand; she thinks it was more, and she wants to hear it from him.', 'Whatever he says, she watches his face more than his words.', 'She decides what she thinks of it, and of him.'],
    options: [
      { label: 'Tell her the truth', fx: [['heart', 3], ['standing', 2], ['stance', -1]] },
      { label: 'Ask her to keep it quiet', fx: [['standing', -3]] },
      { label: 'She wants in', req: { heat: 2 }, fx: [['heat', 8], ['stance', 1], ['flag', 'wants-in']] }
    ] }
};
