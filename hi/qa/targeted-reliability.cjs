const assert = require('node:assert/strict');
const { begin, copy, draft, meet } = require('./campaign-review/harness.cjs');

const seed = 'targeted-reliability-fixture';
const reply = (prose, tags = [], menu = 'MENU open') => [prose, '===', '@HEAT 0', ...tags, '===', menu].join('\n');
const button = (w, selector, label) => Array.from(w.document.querySelectorAll(selector))
  .find((item) => item.textContent.trim().startsWith(label));
async function click(game, selector, label) {
  const found = button(game.w, selector, label);
  assert(found && !found.disabled, 'Missing enabled button: ' + label);
  found.click();
  for (let i = 0; game.UI.busy && i < 100; i++) await new Promise((resolve) => setTimeout(resolve, 10));
  assert(!game.UI.busy, 'UI did not settle after ' + label);
}
function sceneCalls(game, prose = 'You look across the courtyard.') {
  const calls = [];
  game.writer = async (prompt) => {
    calls.push({ id: game.UI.S.scene.event, prompt, at: copy(game.UI.S.clock), place: game.UI.S.scene.place });
    return reply(prose);
  };
  return calls;
}
function state(game, day, min = 780, pace = 'day') {
  const S = begin(game.E, { day, min, seed });
  S.pace = pace;
  S.set.motion = false;
  if (pace === 'week') game.E.setWeekPick(S, day + 1, null);
  game.UI.S = S;
  return S;
}

async function track(game) {
  const { E, UI, w } = game;
  const calls = sceneCalls(game, '{saki} "Hamada changed the session today."');
  for (const pace of ['day', 'week']) {
    const S = state(game, 38, 780, pace);
    meet(S, ['mio', 'saki']);
    S.scene.place = 'PL-TAM-CAFE';
    assert(E.associationStep(S, { step: 'prepare', choice: 'leaflet' }).ok);
    while (S.clock.day < 41) E.startDay(S);
    S.flow = 'dayEnd';
    if (pace === 'week') E.setWeekPick(S, 42, null);
    await UI.nextDay();
    assert.equal(S.clock.day, 42);
    assert(S.mapOn);
    assert(button(w, '.wmap button', 'Invited supper'));
    assert(!w.document.querySelector('.wmap').textContent.includes('The Knee'));
    const detail = UI.calendarView().querySelector('.cal-detail');
    assert(detail.textContent.includes('Visit the track'));
    assert(!detail.textContent.includes('The Knee'));
    const missed = calls.length;
    assert(!S.eventsDone.includes('B-04'), 'Showing the map must not auto-complete the track scene');
    await click(game, '.wmap button', 'Visit the track');
    assert.equal(calls.length, missed + 1);
    assert.equal(calls.at(-1).id, 'B-04');
    assert.equal(calls.at(-1).place, 'PL-TRACK');
    assert.equal(calls.at(-1).at.day, 42);
    assert(S.log.at(-1).prose.includes('changed the session'));
    assert.equal(E.turnContext(S, 'display').place, 'PL-TRACK');
  }

  const S = state(game, 42);
  UI.showMap();
  assert(!button(w, '.wmap button', 'Visit the track'));
  await UI.mapOp(['event', 'B-04']);
  assert.equal(calls.length, 2);
  assert.deepEqual(copy(S.clock), { day: 42, min: 780 });
}

async function festival(game, record) {
  const { E, UI, w } = game;
  const calls = sceneCalls(game);
  for (const [day, shown] of [[45, false], [46, true], [47, true], [48, false]]) {
    const S = state(game, day, 780);
    UI.showMap();
    assert.equal(!!button(w, '.wmap button', 'May Festival'), shown);
    if (!shown) {
      const n = calls.length;
      await UI.mapOp(['event', 'B-06']);
      assert.equal(calls.length, n);
      assert.equal(S.clock.min, 780);
    }
  }
  const S = state(game, 46);
  UI.showMap();
  UI.REC.setOn(true);
  UI.REC.begin(S, 'Targeted Festival map launch');
  const arrival = S.clock.min + E.travelTo(S, 'PL-FEST').mins;
  await click(game, '.wmap button', 'May Festival');
  assert.equal(calls.length, 1);
  assert.equal(calls[0].id, 'B-06');
  assert.equal(calls[0].place, 'PL-FEST');
  assert.equal(S.scene.startMin, arrival);
  assert.equal(E.turnContext(S, 'display').place, 'PL-FEST');
  assert(UI.REC.rec.steps.some((step) => step.a === 'map'));
  if (record) record(copy(UI.REC.rec));

  S.eventsDone.push('B-06');
  UI.showMap();
  assert(!button(w, '.wmap button', 'May Festival'));
}

async function liveRoutes(game) {
  const { E, UI, w } = game;
  const S = state(game, 46);
  const calls = [];
  game.writer = async (prompt) => {
    calls.push(prompt);
    return calls.length === 1 ? reply('Voices drift beyond the courtyard.', [],
      'MENU hub\n1. [Story] See the Festival {ev:B-06}\n2. [Slice] Visit the library {go:PL-LIB}') :
      reply('You fold the timetable along its old crease.');
  };
  E.openHub(S);
  await UI.runTurn('hub', { choice: 'open the hub' });
  const menu = S.log.at(-1).menu;
  assert(menu.opts.some((o) => o.ev === 'B-06'));
  assert(menu.extra.some((o) => o.k === 'T'));
  await UI.sendTyped('I want to find a quiet bench and check my timetable.');
  assert(calls.at(-1).includes('PLAYER typed: "I want to find a quiet bench and check my timetable."'));

  const atTrack = state(game, 42, 990);
  atTrack.scene.place = 'PL-TRACK';
  meet(atTrack, ['saki']);
  UI.showMap();
  await click(game, '.wmap button', 'Talk');
  assert(calls.at(-1).includes('OPENED FROM THE MAP'));
  assert(atTrack.scene.here.includes('saki'));
  assert.equal(atTrack.scene.event, null);
}

async function offscreen(game) {
  const { E, UI, IO, w } = game;
  for (const [day, event, quest, person, expected] of [
    [59, 'B-07', 'Q-MIO-5', null, false],
    [59, 'B-07', 'Q-MIO-5', 'mio', true],
    [25, 'A-17', 'Q-MIO-1', null, true]
  ]) {
    const S = state(game, day);
    if (person) meet(S, [person]);
    const def = E.evById(event);
    const before = E.snapshot(S);
    for (let i = 0; i < 2; i++) E.tick(S, { notes: [] });
    assert.equal(S.eventsDone.filter((id) => id === event).length, 1);
    assert.equal(S.msgs.filter((m) => m.text === def.offscreen).length, expected ? 1 : 0);
    assert.equal(E.journal(S).quests.some((q) => q.id === quest && q.line), expected);
    UI.journalSheet();
    if (event === 'B-07') {
      assert.equal(w.document.querySelector('.sheet').textContent.includes('more personal offer'), expected);
      const chapter = Array.from(w.document.querySelectorAll('.chapters figcaption'))
        .some((node) => node.textContent === def.title);
      assert.equal(chapter, expected, 'The Chapters still must not reveal an unreported hidden visit');
    }
    assert(IO.deviceSave(S));
    const restored = E.load(await IO.loadSlot(1));
    assert.equal(E.journal(restored).quests.some((q) => q.id === quest && q.line), expected);
    E.restore(S, before);
    assert(!S.eventsDone.includes(event));
    E.tick(S, { notes: [] });
    assert.equal(S.eventsDone.filter((id) => id === event).length, 1);
    assert.equal(S.msgs.filter((m) => m.text === def.offscreen).length, expected ? 1 : 0);
  }
  for (const [day, event, who] of [[36, 'B-02', 'mio'], [48, 'B-06', 'airi']]) {
    for (const met of [false, true]) {
      const S = state(game, day);
      if (met) meet(S, [who], { T: 1 });
      const def = E.evById(event);
      E.tick(S, { notes: [] });
      assert(S.eventsDone.includes(event));
      assert.equal(S.msgs.some((m) => m.text === def.offscreen), met);
      assert.equal(S.quests[def.quest[0]], undefined);
    }
  }
}

async function montageScope(game) {
  const { E, UI } = game;
  const S = state(game, 42, 1320, 'week');
  S.flow = 'dayEnd';
  S.scene.event = 'B-03s';
  S.scene.open = false;
  const calls = sceneCalls(game, 'You copy the library notice into your notebook.');
  await UI.montageGo(E.montagePlan(S), []);
  assert.equal(S.clock.day, 45);
  assert.equal(calls.length, 1, 'Closed supper must not reject the first montage draft');
  assert(S.log.some((p) => p.kind === 'montage' && p.prose.includes('library notice')));

  S.scene.open = true;
  S.scene.here = ['mio', 'sumire', 'ume', 'tora'];
  const silent = draft(E, S, 'You hear a chair scrape.');
  assert(!silent.ok && silent.fails.some((f) => f.includes('dialogue')));
  const forbidden = draft(E, S, '{mio} "Please look at the paper."', ['@HERE mio']);
  assert(!forbidden.ok && forbidden.fails.some((f) => f.includes('cannot change')));
  const eligible = draft(E, S, '{mio} "Please look at the paper."');
  assert(eligible.ok);
}

async function montageRetry(game) {
  const { E, UI } = game;
  const S = state(game, 42, 1320, 'week');
  S.flow = 'dayEnd';
  const prompts = [];
  game.writer = async (prompt) => {
    prompts.push(prompt);
    return reply('You spend the evening at your desk.', prompts.length === 1 ? ['@ASSOCIATION posted'] : []);
  };
  await UI.montageGo(E.montagePlan(S), []);
  assert.equal(prompts.length, 2);
  assert(!prompts[0].includes('NOTE FROM THE ENGINE'));
  assert(prompts[1].includes('NOTE FROM THE ENGINE') && prompts[1].includes('Association decision belongs'));
  assert.strictEqual(prompts[1].replace(/\n\nNOTE FROM THE ENGINE:[^\n]+/, ''), prompts[0]);
  assert(S.log.some((p) => p.kind === 'montage' && p.prose.includes('at your desk')));
  assert(!S.association?.result);
}

async function staleMontage(game) {
  const { E, UI, w } = game;
  const S = state(game, 42, 1320, 'week');
  S.flow = 'dayEnd';
  meet(S, ['mio']);
  UI.render();
  await UI.nextDay();
  const plan = E.montagePlan(S);
  assert.deepEqual(copy(plan.days), [43, 44, 45]);
  assert(button(w, '.sheet button', 'Nothing in particular'));
  const sheet = w.document.querySelector('.sheet:not(.out)');
  assert([...w.document.body.children].filter((el) => el !== sheet).every((el) => el.inert));
  // Simulate a commitment after preview creation. The ordinary modal blocks other controls.
  S.plans.push({ id: 'targeted-study', day: 43, slot: 'E', at: 1100, who: 'mio',
    where: 'PL-TAM-BAR', what: 'Compare schedules', notice: false });
  const before = copy(S);
  assert.equal(E.montagePlan(S), null);
  const direct = copy(S);
  assert.equal(E.runMontage(direct, plan, []), null);
  assert.deepEqual(direct, before);
  await click(game, '.sheet button', 'Nothing in particular');
  assert.deepEqual(copy(S.clock), before.clock);
  assert.deepEqual(copy(S.plans), before.plans);
  assert.deepEqual(copy(S.planLog), before.planLog);
  const calls = sceneCalls(game);
  await UI.nextDay();
  assert.equal(UI.S.clock.day, 43);
  assert.equal(UI.S.plans[0].id, 'targeted-study');
  assert.equal(calls.length, 1);
}

module.exports = { track, festival, liveRoutes, offscreen, montageScope, montageRetry, staleMontage };

if (require.main === module) {
  const fs = require('node:fs');
  const { withGame } = require('./campaign-review/harness.cjs');
  const html = fs.readFileSync(process.argv[2], 'utf8');
  (async () => {
    const failures = [];
    for (const [name, test] of Object.entries(module.exports)) {
      try {
        const recorder = process.argv[3] && name === 'festival' ?
          (value) => fs.writeFileSync(process.argv[3], JSON.stringify(value)) : undefined;
        await withGame(html, (game) => test(game, recorder));
        console.log('PASS ' + name);
      }
      catch (error) { console.log('FAIL ' + name + '\n' + error.stack); failures.push(name); }
    }
    if (failures.length) process.exitCode = 1;
  })();
}
