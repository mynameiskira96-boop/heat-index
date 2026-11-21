const { begin, copy, draft, meet } = require('./harness.cjs');

const atlas = 'We hid the violet atlas under the loose floorboard after the argument.';
const questions = [
  'How are things?',
  'What happened to the violet atlas?',
  'Tell me what happened with the purple map book.'
];

async function reviewMemory({ E, G, IO }) {
  function fresh(day, here = ['mio'], min = 940) {
    const state = begin(E, { day, min, seed: 'memory-campaign' });
    meet(state, G.romance, { T: 2, R: 2, D: 1 });
    E.openScene(state, { place: 'PL-LIB', here });
    state.knows['num:mio'] = ['yash', 'mio'];
    state.knows['num:saki'] = ['yash', 'saki'];
    return state;
  }

  function remember(state, day, text, extras = {}) {
    state.mem.push({
      id: 'm' + (state.mem.length + 1),
      d: day,
      scene: day,
      text,
      who: ['yash', 'mio'],
      thread: null,
      ...extras
    });
  }

  const days = [];
  for (const day of [20, 60, 120, 160]) {
    const state = fresh(day);
    remember(state, 1, 'I still keep the first brochure.', { kind: 'concern' });
    remember(state, 2, atlas, { kind: 'concern' });
    remember(state, 3, 'I promise to return the cedar music box.', { thread: 'open', kind: 'promise' });
    remember(state, 3, 'I promise to repair the red theatre curtain.', {
      thread: 'open', kind: 'promise', who: ['yash', 'airi']
    });
    remember(state, 4, 'I wonder who fixed the staircase.', { kind: 'concern' });
    for (let d = 5; d <= day; d++) {
      remember(state, d, 'The reception desk issued schedule number ' + d + '.', {
        kind: d % 2 ? 'promise' : 'moment'
      });
    }
    E.learn(state, 'saki-knee', 'yash', 'told', { by: 'saki' });
    E.chatThread(state, 'mio').m.push({
      f: 'yash', t: 'What happened with the violet atlas after our argument?', d: day, min: 920
    });

    const saved = IO.deviceSave(state);
    const loaded = await IO.loadSlot(1);
    const [generic, exact, paraphrase] = questions.map((typed) => E.buildPrompt(loaded, 'scene', { typed }));
    const phone = E.chatPrompt(loaded, 'mio', 'reply');
    const pov = E.buildPrompt(loaded, 'interlude', { who: 'mio' });
    days.push({
      day,
      saveOK: saved.ok,
      stored: loaded.mem.some((item) => item.text === atlas),
      memCount: loaded.mem.length,
      story: [generic, exact, paraphrase].map((item) => item.prompt.includes(atlas)),
      phone: phone.prompt.includes(atlas),
      pov: pov.prompt.includes(atlas),
      promise: [generic, phone, pov].map((item) => item.prompt.includes('return the cedar music box')),
      privatePromiseInMio: [generic, phone, pov].map((item) => item.prompt.includes('repair the red theatre curtain')),
      secretKnownToYash: E.awareOf(loaded, 'saki-knee', 'yash'),
      mioDoesNotKnowKnee: !phone.prompt.includes("Saki's old knee injury"),
      tokens: [generic, exact, phone, pov].map((item) => item.tokens)
    });
  }

  function closePromise(line) {
    const state = fresh(20);
    remember(state, 5, 'I promise to return the blue atlas before Friday.', { thread: 'open', kind: 'promise' });
    const result = draft(E, state, '{mio} "' + line + '"', ['@MEM who=yash,mio thread=close:m1 "' + line + '"']);
    return { accepted: result.ok, thread: state.mem[0].thread, dropped: result.dropped };
  }

  function relationship(state) {
    return {
      truth: E.romExists(state, 'airi'),
      awareRaw: state.aware['rom:airi']?.mio?.s ?? null,
      awareProjected: E.awareOf(state, 'rom:airi', 'mio'),
      prompt: E.chatPrompt(state, 'mio', 'reply').prompt.includes('Yash and Airi: Mio knows')
    };
  }

  const date = fresh(20);
  E.logPlan(date, { id: 'p-old', who: 'airi', what: 'Go on a date at the river.', day: 5, slot: 'A' }, 'kept');
  E.learn(date, 'rom:airi', 'mio', 'told', { by: 'yash' });
  const dateBefore = relationship(date);
  for (let k = 0; k < 12; k++) {
    date.clock.day = 21 + k * 2;
    E.logPlan(date, { id: 'p' + k, who: 'saki', what: 'Read together', day: date.clock.day, slot: 'A' }, 'kept');
  }
  date.clock.day = 60;
  const dateAfter = relationship(E.load(copy(date)));
  remember(date, 5, 'We went out together on a date at the river.', { who: ['yash', 'airi'] });
  const dateWithDurableMemory = relationship(E.load(copy(date)));

  return {
    days,
    negativeClose: closePromise('I haven’t returned the blue atlas yet.'),
    unrelatedClose: closePromise('The window sticks.'),
    genuineClose: closePromise('Here, I returned the blue atlas.'),
    dateBefore,
    dateAfter,
    dateWithDurableMemory
  };
}

module.exports = { reviewMemory };
