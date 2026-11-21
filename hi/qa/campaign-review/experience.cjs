const { performance } = require('node:perf_hooks');
const { begin, draft, meet } = require('./harness.cjs');

async function reviewExperience(game) {
  const { E, G, UI, w } = game;

  function fresh(day, here, place, min) {
    const state = begin(E, { day, min, seed: 'experience-campaign' });
    state.set.motion = false;
    meet(state, here, { T: 2, R: 2, D: 1, lastSeen: 3 });
    E.openScene(state, { place, here });
    return state;
  }

  const visual = fresh(20, ['mio'], 'PL-GATE', 1010);
  visual.flow = 'menu';
  UI.S = visual;
  UI.render();
  game.writer = async () => [
    'At 4:50 p.m., you wait at the gate.',
    'You step into the library.',
    '@PLACE PL-LIB',
    'The clock over the desk strikes 5:10 p.m.',
    '===', '@HEAT 0', '@CLOCK 17:10', '===', 'MENU beat', '1. [Slice] Read the map'
  ].join('\n');
  await UI.runTurn('scene', { typed: 'Go into the library.' });

  function snapshot() {
    return {
      caption: w.document.querySelector('.vbrow')?.textContent.trim(),
      text: w.document.querySelector('.vtext')?.textContent.trim(),
      bg: w.document.querySelector('.vbg img')?.getAttribute('data-pic')
    };
  }

  const first = snapshot();
  w.document.querySelector('.vctrl button:nth-child(2)')?.click();
  const last = snapshot();
  const entry = UI.S.log.find((item) => item.prose);
  const visuals = {
    first, last, endPlace: UI.S.scene.place, endMinute: UI.S.clock.min,
    placeSteps: entry?.pl, logMin: entry?.min
  };

  const ordinary = fresh(20, ['airi'], 'PL-LIB', 840);
  const pacing = [];
  for (let turn = 1; turn <= 6; turn++) {
    const action = turn === 1 ? 'Ask about her writing' : 'Stay to hear about her draft';
    const prompt = E.buildPrompt(ordinary, 'scene', { typed: action }).prompt;
    const prose = '{airi} "Have you eaten?"';
    const result = draft(E, ordinary, prose, [], { menu: ['MENU beat', '1. [Slice] Sit'] });
    if (result.ok) ordinary.log.push({ kind: 'scene', d: 20, choice: action, prose });
    const card = prompt.split('\n').find((line) => line.startsWith('Airi Takahashi')) || '';
    pacing.push({
      turn,
      restHint: prompt.split('\n').some((line) => line.startsWith('REST THESE')),
      accepted: result.ok,
      end: result.end,
      cardChars: card.length,
      hasCardFood: /tea|eaten|cook|food/i.test(card),
      questCount: Object.keys(ordinary.quests).length,
      memories: ordinary.mem.length
    });
  }

  const idle = fresh(20, G.romance.slice(), 'PL-LIB', 900);
  for (const id of G.romance) idle.rel[id].interlude = true;
  idle.scene.here = [];
  for (let day = 0; day < 40; day++) {
    E.startDay(idle);
    E.tick(idle, { notes: [] });
    E.chatTick(idle);
  }
  const pending = [];
  for (const id of G.romance) {
    const ping = E.chatThread(idle, id).ping;
    if (ping) pending.push([id, ping.why]);
  }
  const idleAutonomy = { day: idle.clock.day, pending, growth: { ...idle.growth } };

  const active = fresh(20, ['airi'], 'PL-LIB', 840);
  const progress = 'I have submitted the anthology draft to the club.';
  const result = draft(E, active, '{airi} "' + progress + '"', ['@GROW airi progress "' + progress + '"'], {
    menu: ['MENU beat', '1. [Slice] Sit']
  });
  const shownAutonomy = {
    accepted: result.ok,
    record: active.growth.airi?.[0]?.text,
    phone: E.chatPrompt(active, 'airi', 'reply').prompt.includes(progress),
    scene: E.buildPrompt(active, 'scene', {}).prompt.includes(progress)
  };

  const long = fresh(20, ['mio'], 'PL-LIB', 840);
  for (let k = 0; k < 8000; k++) {
    const day = 1 + Math.floor(k / 50);
    long.log.push({
      kind: 'scene', d: day, prose: 'The bookmark lies by the edge of the shelf.', choice: 'Read at the desk', heat: 0
    });
    if (k % 5 === 0) {
      long.mem.push({
        id: 'm' + k, d: day, text: 'The librarian said the schedule was unchanged.', who: ['mio', 'yash'], thread: null
      });
    }
  }
  const workloads = [0, 1000, 8000].map((size) => {
    const state = { ...long, log: long.log.slice(0, size), mem: long.mem.slice(0, size / 5) };
    return {
      log: state.log.length,
      mem: state.mem.length,
      story: measure(() => E.buildPrompt(state, 'scene', { typed: 'Read at the desk' })),
      phone: measure(() => E.chatPrompt(state, 'mio', 'reply'))
    };
  });
  return { visuals, pacing, idleAutonomy, shownAutonomy, workloads };
}

function measure(prompt) {
  for (let warmup = 0; warmup < 3; warmup++) prompt();
  const times = [];
  let tokens;
  for (let sample = 0; sample < 12; sample++) {
    const start = performance.now();
    ({ tokens } = prompt());
    times.push(performance.now() - start);
  }
  times.sort((a, b) => a - b);
  return { tokens, medianMs: Number(times[5].toFixed(2)) };
}

module.exports = { reviewExperience };
