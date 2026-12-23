/* HEAT INDEX dreams: what each woman wanted before him. Each earns a success the epilogue counts (HI.successes). */
HI.storylets.push(
  /* ======================= HER DREAM ======================= */
  { id: 'd-airi', kind: 'dream', act: 5, title: 'The Book', place: 'jimbocho', mood: 'day', req: { heart: { airi: 2 }, any: ['airi-heart4', 'airi-devoted'] }, who: ['airi'], lead: 'airi', heatCap: 2,
    teaser: 'A publisher in Jimbocho has read Airi\'s novel. She wants him in the room.',
    beats: [
      'A small publisher in Jimbocho has read Airi\'s novel and wants to meet. She makes Yash come and wait in the bookshop below, and comes down after an hour unable to speak.',
      'They want it. Under her own name, with the family in it, cat and all. She reads him the contract in the street like a love letter.',
      'She buys every copy of the publisher\'s last book to "make room on the shelf", and kisses him in the middle of the Jimbocho crossing while the lights change twice.'],
    fx: [['flag', 'airi-book'], ['heart', 'airi', 6], ['fact', 'airi', 'Her novel was accepted by a Jimbocho publisher under her own name.']] },
  { id: 'd-mio', kind: 'dream', act: 5, title: 'Tamayura Stays', place: 'pearl', mood: 'day', req: { heart: { mio: 2 } }, who: ['mio', 'sumire', 'tora', 'ume'], lead: 'mio', heatCap: 0,
    teaser: 'The arcade has one last fight in it. So does Mio.',
    beats: [
      'The Pearl Center arcade meeting: every shopkeeper, Tora-san with his arms folded, Ume-san with her pins, Sumire in the front row. Mio stands on a crate to speak and forgets her speech.',
      'She tells them what the arcade is, instead: the place that raised her, the place where nobody is temporary. Half the room is in tears. Tora-san pretends it is the tofu.',
      'Then every shopkeeper turns to Mio and Yash: how do they actually win?'],
    choice: { q: 'How does the arcade win?', options: [
      { label: 'The vote already freed it', req: { ending: ['airi', 'break', 'kazuya'] }, fx: [['flag', 'arcade-saved'], ['heart', 'mio', 6], ['fact', 'mio', 'The arcade was freed by the vote; Mio cried on a crate.']] },
      { label: 'Haruka blocks it at the planning committee', req: { flags: ['haruka-lease'] }, fx: [['flag', 'arcade-saved'], ['heart', 'mio', 6], ['stance', 'haruka', 'mio', 1], ['fact', 'mio', 'Haruka blocked the hotel at the planning committee; the arcade stays.']] },
      { label: 'The shopkeepers buy the lease together', req: { flags: ['mio-tore'] }, fx: [['flag', 'arcade-saved'], ['heart', 'mio', 5], ['standing', 'tora', 10], ['standing', 'ume', 10], ['fact', 'mio', 'The shopkeepers bought the arcade lease together after Mio tore up the contract.']] },
      { label: 'They lose, and open somewhere new', fx: [['heart', 'mio', 3], ['flag', 'tamayura-moves'], ['fact', 'mio', 'The arcade was sold; Tamayura will open again somewhere new.']] }
    ] } },
  { id: 'd-saki', kind: 'dream', act: 5, title: 'The Final', place: 'track', mood: 'day', req: { heart: { saki: 2 } }, who: ['saki', 'hamada'], lead: 'saki', heatCap: 0,
    teaser: 'The national final. The knee. Coach Hamada wants a decision.',
    beats: [
      'The national championship is in three weeks. The knee is holding, just. Coach Hamada lays out the scans on the bench and says it is her decision, which no coach has ever said to her before.',
      'Saki asks Yash not what she should do, but whether he will be at the finish line either way. Then she laughs at herself for asking.',
      'She makes her decision, and tells Yash first.'],
    choice: { q: 'What does Saki decide?', options: [
      { label: 'Race it, with him at the finish', req: { flags: ['saki-scholarship'] }, fx: [['flag', 'saki-final'], ['heart', 'saki', 6], ['fact', 'saki', 'Saki ran the national final on her knee, with Yash at the finish.']] },
      { label: 'Race it anyway, sponsor be damned', req: { pstate: { daichi: ['left', 'knows', 'accepts'] } }, fx: [['flag', 'saki-final'], ['heat', 'saki', 4], ['fact', 'saki', 'Saki ran the national final without a sponsor, free.']] },
      { label: 'Heal, and race next year', fx: [['flag', 'saki-next'], ['heart', 'saki', 4], ['fact', 'saki', 'Saki chose to heal the knee and race the final next year.']] }
    ] } },
  { id: 'd-akari', kind: 'dream', act: 5, title: 'Signed in Red', place: 'econ1', mood: 'night', req: { heart: { akari: 2 } }, who: ['akari'], lead: 'akari', heatCap: 2,
    teaser: 'Akari\'s anonymous essays have a book deal. They want her real name.',
    beats: [
      'A publisher wants Akari\'s anonymous essays on the Tachibana hotels as a book, with her real name on it. Her career, her marriage, her family-in-law: all of it on the cover.',
      'She asks Yash to argue the case against, properly, because she can\'t trust anyone who just agrees with her. He does. She wins.',
      'She signs with her red pen, caps it, and says she has never been so frightened or so happy, and that he must never repeat that.'],
    fx: [['flag', 'akari-signed'], ['heart', 'akari', 6], ['fact', 'akari', 'Akari signed to publish her essays under her own name.']] },
  { id: 'd-haruka', kind: 'dream', act: 5, title: 'The Chair', place: 'found', mood: 'day', req: { heart: { haruka: 2 }, anyFlag: ['haruka-signed', 'haruka-waits'] }, who: ['haruka'], lead: 'haruka', heatCap: 2,
    teaser: 'The Foundation\'s board meets to choose its chair. Haruka is not on the agenda. She is putting herself on it.',
    beats: [
      'The Foundation\'s board meets to decide whether the Foundation stays in the family. Haruka walks in with her own plan: independent, with her as chair, her name, not Hiroshi\'s.',
      'She presents it without a single note, level and exact, and then says one sentence that is not procedural at all: that she wants it because it is the first thing in eleven years that is hers. The room goes quiet.',
      'She wins by one vote. In the lift, alone with Yash, she leans her forehead on his chest and stays there for eleven floors.'],
    fx: [['flag', 'haruka-chair'], ['heart', 'haruka', 6], ['pstate', 'hiroshi', 'left'], ['fact', 'haruka', 'Haruka won the Foundation for herself and left Hiroshi.']] },
  { id: 'd-kaede', kind: 'dream', act: 5, title: 'The Exhibition', place: 'yanaka', mood: 'night', req: { heart: { kaede: 2 } }, who: ['kaede', 'airi'], lead: 'kaede', heatCap: 0,
    teaser: 'A gallery in Yanaka wants Kaede\'s drawings. All of them. Under the name they shamed her for.',
    beats: [
      'A small gallery in Yanaka asks to show Kaede\'s drawings under her old pen name, the one the Tachibana divorced her for. Opening night: Airi at the door, half the neighbourhood, two of Seiji\'s old friends pretending not to recognise the name.',
      'The drawings of Yash hang in the back room. Every woman who comes in stands in front of them a little too long.',
      'Kaede, in her best kimono, gives a speech of one word, "Ara", and the room applauds as if it were a long one.'],
    fx: [['flag', 'kaede-show'], ['heart', 'kaede', 6], ['fact', 'kaede', 'Kaede showed her drawings under her old pen name in a Yanaka gallery.']] },
  { id: 'y2-saki', kind: 'dream', act: 5, title: 'Next Year\'s Final', place: 'track', mood: 'day', req: { done: ['a5-epilogue'], flags: ['saki-next'] }, who: ['saki', 'hamada'], lead: 'saki', heatCap: 2,
    teaser: 'The knee is healed. The final is in a week.',
    beats: [
      'A year later, the knee healed, Saki is in lane four of the national final. Every woman who loves Yash is in the stands, and some of them love Saki too now.',
      'She runs the race of her life. Whatever the clock says, she crosses the line with her arms up, laughing.',
      'She finds him at the fence and kisses him in front of the cameras, and then kisses Coach Hamada on the cheek, who will never recover.'],
    fx: [['flag', 'saki-final'], ['heart', 'saki', 4], ['fact', 'saki', 'Saki ran the national final a year late, on a healed knee.']] }
);
