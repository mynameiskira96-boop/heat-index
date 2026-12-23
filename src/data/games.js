/* HEAT INDEX games: tease games that run across several scenes (src/engine/games.js).
   A game starts in one scene with one woman, holds for `hold` scenes while she texts him (texts, in order), and ends in a payoff scene.
   needs: her Heat stage and Nerve to be offered. While a game with `deny` runs, her other scenes stop at heat 2: she is making him wait.
   risk: while it runs, a seeded chance each scene that her partner finds her phone (suspicion, and a Trouble scene). {her} = her name. */
HI.games = [
  { id: 'denial', title: 'Not Yet', needs: { heat: 3, nerve: 20 }, hold: 4, deny: true,
    start: { place: 'home', teaser: '{her} has a new rule. He is not going to like it. Then he is.',
      beats: ['{her} pushes him back onto the bed, then gets up and dresses again, slowly, in front of him. New rule: nothing more until she says so. She will be in touch.', 'She lets him touch her for exactly one minute by the clock on her phone and then stops him mid-kiss, delighted with herself.', 'At the door she says the rule is also hers; she has no intention of making it easy on herself either.'] },
    texts: ['{her}: "Day one. Thinking about you. Not allowed."', '{her}: "I am in a meeting and I am thinking about your hands. This is your fault."', '{her}: "I nearly broke my own rule last night. Alone. I didn\'t."', '{her}: "Tomorrow. Clear your whole night. Eat something."'],
    end: { place: 'home', teaser: '{her} says the wait is over. She sounds like she has been counting.',
      beats: ['{her} opens the door before he knocks. She has been counting the hours and she tells him the number.', 'All the waiting comes out at once: no patience at all, no slowness, both of them past caring about anything, again and again.', 'Hours later she says the rule worked so well she will be using it again, and he is not allowed to complain.'] },
    fx: [['heat', 8, 'the wait'], ['nerve', 6]] },
  { id: 'marked', title: 'Signed', needs: { heat: 3, nerve: 30 }, hold: 3,
    start: { place: 'home', teaser: '{her} hands him a marker pen. She wants his name on her. Somewhere nobody will see.',
      beats: ['{her} hands him a fine black marker and lies back: she wants his initials on her skin, somewhere no one else will see, and she wants to wear them all week under her clothes.', 'She picks the spot, then changes her mind twice, and makes him write them slowly, and then once more, somewhere even more private.', 'She dresses over the ink and says she will send proof that it is still there.'] },
    texts: ['{her}: "Still there. Under the good blouse. Nobody knows."', '{her}: [a photo: the letters at the edge of lace, nothing else in frame] "Faded a little. Come and fix it."', '{her}: "Sat through a whole dinner thinking about it. Re-ink me tonight."'],
    end: { place: 'home', teaser: '{her} wants the ink checked. Thoroughly.',
      beats: ['{her} undresses to show him the letters, faded after a week, and asks him to inspect them.', 'He re-inks them, then makes them smudge; she wants to be signed everywhere this time, and laughs at the mess they make.', 'In the shower afterwards she refuses to let him wash off the first two letters.'] },
    fx: [['heat', 6, 'signed'], ['nerve', 8]] },
  { id: 'photos', title: 'A Photo a Day', needs: { heat: 3, nerve: 35 }, hold: 5, risk: 0.1,
    start: { place: 'home', teaser: '{her} has an idea. It involves her phone. And no one else, ever.',
      beats: ['{her} has an idea: one photo a day, for five days, only for him. She will choose what; he will reply with what he would do. Nobody else ever sees them. She shows him the hidden album.', 'She takes the first one right there, of him, and the second of herself, and shows him neither until he is home.', 'She reminds him that the most dangerous thing in Tokyo is now her phone, and she seems to like that.'] },
    texts: ['{her}: [photo] "One. Bathroom mirror at work. Delete this."', '{her}: [photo] "Two. You can guess what I\'m wearing. I am not."', '{her}: [photo] "Three. My favourite so far. Tell me what you would do."', '{her}: [photo] "Four. Took this in a place you will never guess."', '{her}: "Five is not a photo. Five is in person. Tonight."'],
    end: { place: 'home', teaser: '{her} says photo five is in person.',
      beats: ['{her} hands him her phone and makes him scroll the hidden album while she undresses in front of him: one to four, then the real thing.', 'She wants to recreate every photo, one by one, in order, and then improve on all of them.', 'Afterwards she deletes the album in front of him, then hesitates and does not empty the trash.'] },
    fx: [['heat', 8, 'the photos'], ['nerve', 10]] }
];

/* group nights: whenever two or three women all want the same night (the group gate), the hub offers it in a mode they have not played yet.
   {a} {b} {c} = the women (in hub order), {them} = all of them. Modes with min 3 need three women. */
HI.groupModes = [
  { id: 'share', title: 'A Night with {them}', teaser: 'They both want it. Tonight they share.',
    beats: ['{them} chose this night together and told him only where to be.', 'Nobody keeps score and nobody waits their turn; it is generous and greedy and very funny in places.', 'They fall asleep in a tangle, and in the morning they argue about breakfast like old friends.'] },
  { id: 'watch', title: '{a} Watches', teaser: '{a} wants to watch him with {b} first. Then she wants in.',
    beats: ['{a} sits in the chair across the room, legs crossed, and tells {b} and Yash she only wants to watch. For now.', 'She narrates what she sees, low and filthy, and {b} performs for her as much as for him. {a} lasts less time in the chair than she promised.', 'Afterwards {a} says watching was the best seat in the house, and {b} says next time she gets the chair.'] },
  { id: 'direct', title: '{a} Directs', teaser: '{a} is in charge tonight. Of both of them.',
    beats: ['{a} announces the rules: tonight she directs, and {b} and Yash do exactly what she says, when she says it, and nothing she has not said.', 'She is precise and merciless and in no hurry, making them wait and beg and start again; {b} loves every instruction.', 'When {a} finally takes her own turn, she gives herself no instructions at all.'] },
  { id: 'contest', title: 'Who Breaks First', teaser: '{them} have a bet. He is the judge, and the prize.',
    beats: ['{them} have made a bet over something stupid, and the stakes are simple: whoever makes him lose control first wins.', 'They compete without shame, trash-talking each other, sabotaging, cheating; he is outnumbered and loses repeatedly, which they count as a draw each time.', 'They agree the result was inconclusive and book the rematch before they have caught their breath.'] },
  { id: 'serve', title: 'Loser Serves', teaser: 'Last week\'s loser owes the others a night. {b} lost.',
    beats: ['{b} lost last week\'s bet, and the forfeit is agreed: tonight she serves, and {a} and Yash are served, in every sense.', '{b} plays it to the hilt, eager and teasing, and is rewarded and denied in turns; {a} invents new terms of service as they go.', 'By the end nobody can say who was serving whom, and {b} demands to lose again.'] },
  { id: 'rank', title: 'Ranking Night', min: 3, teaser: '{them} want him to rank them. He will regret it either way.',
    beats: ['{them} demand that tonight he settles it: he must rank them. Each makes her case, in turn, in the most persuasive way she can think of.', 'The cases get longer and filthier; each one tries to top the last; whatever he says next will start a fight, and they all know it.', 'He refuses to rank them. They decide that means they all tied for first, and punish him for it together.'] }
];
