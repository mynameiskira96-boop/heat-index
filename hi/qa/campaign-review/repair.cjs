const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { begin, copy, draft, meet, withGame } = require('./harness.cjs');
const { reviewExperience } = require('./experience.cjs');
const { reviewMemory } = require('./memory.cjs');
const { reviewQuests, reviewStory } = require('./story.cjs');

const bedtime = ['You reach for the lamp.', '===', '@HEAT 0', '@END day', '===', 'MENU open'].join('\n');

async function routeCases(game) {
  const { E, UI, w } = game;
  function onMap(day, min) {
    const state = begin(E, { day, min, seed: 'campaign-integrity-route' });
    state.yash.knack = 'hands';
    state.set.motion = false;
    meet(state, ['mio'], { T: 2 });
    E.openScene(state, { place: 'PL-RES-304', here: [] });
    state.flow = 'closed';
    state.today.hubWritten = true;
    UI.S = state;
    UI.render();
    return state;
  }

  const meeting = onMap(39, 1250);
  await UI.showMap();
  const associationButton = () => [...w.document.querySelectorAll('.wmap button')].find((x) => /The Association/.test(x.textContent));
  assert.equal(associationButton()?.disabled, true, 'CR-02a the map shows the meeting before it opens');
  await UI.mapOp(['act', 'wait']);
  assert.equal(UI.S.clock.min, 1280);
  assert.equal(associationButton()?.disabled, false, 'CR-02a the meeting is selectable after waiting');
  UI.journalSheet();
  [...w.document.querySelectorAll('.sheet button')].find((b) => b.textContent === 'Calendar').click();
  assert.match(w.document.querySelector('.cal-detail').textContent, /The Association/, 'calendar lists the eligible event');
  w.document.querySelector('.sheet .sh-head button, .sheet button[aria-label="Close"]')?.click();
  assert.ok(E.mapEvents(meeting, 40).some((entry) => entry.id === 'B-03'), 'calendar next scheduled day');
  assert.ok(!E.mapEvents(meeting, 42).some((entry) => entry.id === 'B-03'), 'do not advertise an unauthored date');
  meeting.rel.mio.met = false;
  assert.ok(!E.mapEvents(meeting, 40).some((entry) => entry.id === 'B-03'), 'hidden when prerequisite is unmet');
  meeting.rel.mio.met = true;
  game.writer = async () => [
    'Mio and Ume sign the Association leaflet.', '===', '@HEAT 0', '@END scene', '===', 'MENU open'
  ].join('\n');
  await UI.mapOp(['event', 'B-03']);
  assert.equal(UI.S.scene.event, 'B-03', 'CR-02a actual map entry opens the scheduled scene');
  assert.equal(UI.S.quests['Q-MIO-1'], 4, 'grounded milestone at the existing event');

  const finale = onMap(30, 1245);
  finale.yash.energy = 0;
  game.writer = async () => bedtime;
  await UI.showMap();
  await UI.mapOp(['act', 'sleep']);
  assert.equal(UI.S.scene.event, 'A-24', 'CR-03a Sleep routes to the finale');
  assert.ok(UI.S.scene.open);
  assert.equal(UI.S.clock.day, 30);
  assert.equal(UI.S.flags.a24, undefined, 'CR-03b the draft cannot choose or close the finale');
  assert.equal(UI.S.eventsDone.includes('A-24'), false);
  const entry = UI.S.log.findLast((item) => item.menu);
  const choice = entry.menu.opts.find((opt) => opt.decision === 'mio');
  assert.ok(choice, 'CR-03b canonical ID is in the rendered choices');
  await UI.choose({ ...choice, text: 'Don’t go to the police. Ask what she wants.' });
  assert.equal(UI.S.flags.a24, 'mio', 'CR-03b the chosen ID wins over words');
  assert.equal(UI.S.flags['C08-ARC-B-OPEN'], true);
  assert.equal(UI.S.flow, 'arcEnd');
  UI.S = E.load(copy(UI.S));
  assert.equal(E.recordA24(UI.S), 'mio', 'the decision survives save and load');
  const restored = copy(UI.S);
  const checkpoint = restored.log.find((item) => item.snap).snap;
  E.restore(restored, checkpoint);
  assert.equal(restored.flags.a24, undefined, 'undo returns to before the decision');
  await UI.nextDay();
  assert.equal(UI.S.clock.day, 31);
  assert.ok(E.buildPrompt(UI.S, 'hub').prompt.includes('Yash asked Mio what she wanted'));

  const old = onMap(30, 1250);
  old.flow = 'dayEnd';
  old.mapOn = false;
  await UI.nextDay();
  assert.equal(UI.S.clock.day, 30, 'CR-03a direct day advance on an old save cannot bypass the finale');
  assert.equal(UI.S.scene.event, 'A-24');
  return ['CR-02a', 'CR-03a', 'CR-03b'];
}

function storyCases(game) {
  const { E } = game;
  const story = copy(reviewStory(game));
  const quests = copy(reviewQuests(game));
  assert.ok(quests.firstSteps.every((step) => step.step === 0), 'CR-04a models cannot start quests on unrelated prose');
  assert.deepEqual(quests.letter, [1, 1, 2], 'CR-04c the letter must be completed');
  assert.deepEqual(quests.permission.map((item) => item.outcome), [null, 'approved', 'conditional', 'denied']);
  assert.equal(story.wake.unsupported.airiQuest, 4, 'CR-04b only the encounter is recorded');
  assert.equal(story.wake.unsupported.outcome, null);
  assert.equal(story.wake.unsupported.airiCanEnterTamayuraAtNight, false);
  assert.equal(story.wake.withoutTag.airiQuest, 4);
  assert.equal(story.wake.shown.outcome, 'full');
  assert.equal(story.wake.shown.airiCanEnterTamayuraAtNight, true);
  assert.equal(story.associationQuiet.mioQuest, 2, 'the existing event alone does not prove its consequence');
  for (const pair of [story.pairTogether, story.pairApart]) {
    assert.deepEqual(pair.diary, [], 'CR-04d an invented diary item is discarded');
    assert.equal(pair.inNextPrompt, false);
    assert.equal(pair.ordinaryMemories, 0);
    assert.equal(pair.bond, 1, 'CR-04e quote belongs to the actual pair');
    assert.equal(pair.tension, 2, 'an unshown or offstage repair changes nothing');
  }
  assert.deepEqual(story.plainChoices.map((choice) => choice.outcome), ['police', 'okabe', 'quiet', 'mio', 'principal']);
  assert.equal(story.combinedChoice.outcome, 'mio');

  const state = begin(E, { day: 20, min: 1270, seed: 'campaign-integrity-records' });
  meet(state, ['airi', 'mio'], { T: 2 });
  E.openScene(state, { place: 'PL-LIB', here: ['airi', 'mio'] });
  state.pairX['airi|mio'] = 2;
  const approved = 'Airi and Mio apologise to each other and agree to start over.';
  const line = 'You set the atlas on the shelf.';
  const result = draft(E, state, [approved, line].join('\n'), [
    `@BOND airi|mio +1 "${approved}"`, `@PX airi|mio -1 repair=1 "${approved}"`,
    `@CHRONICLE "${line}"`, '@END day'
  ]);
  assert.ok(result.ok);
  assert.equal(state.pairX['airi|mio'], 1, 'grounded repair applies');
  const refused = begin(E, { day: 20, min: 900, seed: 'campaign-integrity-rollback' });
  meet(refused, ['mio'], { T: 2 });
  E.openScene(refused, { place: 'PL-LIB', here: ['mio'] });
  const proposal = E.parseReply('You take the notebook.\n===\n@MEM who=yash "You take the notebook."\n===\nMENU open');
  const candidate = E.stageTurn(refused, proposal, 'scene');
  assert.ok(candidate.draft.mem.length === 1 && !refused.mem.length, 'an abandoned draft cannot write memory');
  assert.ok(E.load(copy(refused)).mem.length === 0, 'an abandoned draft stays absent after reload');
  assert.ok(state.chronicle.some((entry) => entry.line === line), 'public narration enters the diary');
  const privateLine = 'The chart never left the drawer.';
  draft(E, state, privateLine, [`@MEM who=mio,yash "${privateLine}"`, '@KNOW invented who=mio,yash']);
  assert.equal(state.knows.invented, undefined, 'arbitrary knowledge tags cannot create facts');
  draft(E, state, 'She shuts the private folder.', ['@MEM who=mio,yash "She shuts the private folder."'],
    { kind: 'interlude', act: { who: 'mio' } });
  assert.ok(state.mem.some((memory) => memory.text === 'She shuts the private folder.' && String(memory.who) === 'mio'));
  assert.ok(!E.chatPrompt(state, 'airi', 'reply').prompt.includes('She shuts the private folder.'));
  return ['CR-04a', 'CR-04b', 'CR-04c', 'CR-04d', 'CR-04e'];
}

function planCases(game) {
  const { E } = game;
  const story = copy(reviewStory(game));
  for (const plan of story.planDestinations) {
    assert.equal(plan.savedPlace, plan.taggedPlace === 'PL-LIB' ? 'PL-LIB' : null, 'CR-06a ' + plan.route);
  }
  assert.deepEqual(story.wrongPlace, { remaining: 0, trust: 1, outcome: 'missed' }, 'CR-06b record the missed meeting');
  assert.deepEqual(story.rightPlace, { remaining: 0, trust: 2, outcome: 'kept' });
  const state = begin(E, { day: 20, min: 1000, seed: 'campaign-integrity-plan' });
  meet(state, ['mio'], { T: 2 });
  E.openScene(state, { place: 'PL-LIB', here: ['mio'] });
  const offer = 'Would you meet me at the library tomorrow at 5:35 p.m.?';
  const agreement = 'Yes, that works for me.';
  const prose = `{yash} "${offer}"\n{mio} "${agreement}"`;
  const source = (day, slot) => `@PLAN ${day} ${slot} mio PL-LIB "${agreement}"`;
  draft(E, state, prose, [source(22, 'E'), source(21, 'A')]);
  assert.equal(state.plans.length, 0, 'the latest invitation constrains both date and clock');
  draft(E, state, prose, [source(21, 'E')]);
  assert.equal(state.plans[0]?.at, 1055);
  assert.equal(state.plans[0]?.where, 'PL-LIB');
  const post = 'I have to cancel our library meeting on Thursday.';
  draft(E, state, `{mio} "${post}"`, [`@UNPLAN mio "${post}"`]);
  assert.equal(state.plans.length, 1, 'a cancellation about a different date cannot cancel the only plan');
  const cancel = 'I have to cancel our library meeting tomorrow.';
  draft(E, state, `{mio} "${cancel}"`, [`@UNPLAN mio "${cancel}"`]);
  assert.equal(state.plans.length, 0);
  assert.equal(state.planLog.at(-1).outcome, 'called off');
  assert.equal(state.planLog.at(-1).at, 1055);
  assert.equal(state.rel.mio.T, 2);
  state.plans.push({ id: 'p-late', day: 20, slot: 'A', who: 'mio', where: 'PL-LIB', what: 'Library meeting' });
  state.clock.min = 1010;
  E.openScene(state, { place: 'PL-GATE', here: ['mio'] });
  draft(E, state, 'You reach the library.\n@PLACE PL-LIB', ['@CLOCK 17:10']);
  E.closeScene(state);
  assert.equal(state.planLog.at(-1).outcome, 'missed', 'arriving after the slot cannot count as kept');
  return ['CR-06a', 'CR-06b'];
}

async function memoryCases(game) {
  const memory = copy(await reviewMemory(game));
  for (const day of memory.days) {
    assert.ok(day.saveOK && day.stored && day.story[1] && day.phone && day.mioDoesNotKnowKnee, 'CR-05a Day ' + day.day);
    assert.deepEqual(day.privatePromiseInMio, [true, false, false]);
    assert.deepEqual(day.promise, [true, true, true]);
  }
  assert.deepEqual(memory.dateAfter, memory.dateBefore, 'CR-05b kept date after history rollover');
  assert.deepEqual(memory.dateWithDurableMemory, memory.dateBefore);
  assert.equal(memory.negativeClose.thread, 'open', 'CR-06c a denial does not fulfill the promise');
  assert.equal(memory.unrelatedClose.thread, 'open');
  assert.equal(memory.genuineClose.thread, 'closed');
  return ['CR-05a', 'CR-05b', 'CR-06c'];
}

async function visualCase(game) {
  const { E, UI, w } = game;
  const { visuals } = await reviewExperience(game);
  assert.equal(visuals.first.caption, 'Akamon gate and campus lanes · 4:50 p.m.', 'CR-09 opening time');
  assert.equal(visuals.last.caption, 'Library stacks · 5:10 p.m.', 'CR-09 last page time');
  assert.equal(visuals.first.bg, 'art/bg-gate.webp');
  assert.equal(visuals.last.bg, 'art/bg-lib.webp');
  assert.equal(visuals.endMinute, 1030);
  UI.S.set.motion = false;
  game.writer = async () => [
    'The reading room is quiet.', 'You gained trust with Mio.', '@CLOCK 17:20',
    'The next clock chimes.', 'The blue notebook is on the table.', '===', '@CLOCK 17:30', '===', 'MENU open'
  ].join('\n');
  await UI.runTurn('scene', { typed: 'Read the notebook.' });
  const saved = E.load(copy(UI.S));
  const page = saved.log.findLast((item) => item.prose);
  assert.deepEqual(copy(page.tm), [[0, 1030], [1, 1040], [2, 1050]], 'inline time survives local repairs and reload');
  UI.S = saved;
  UI.vnPlay(page, true);
  assert.match(w.document.querySelector('.vbrow').textContent, /5:30 p\.m\./);
  return ['CR-09'];
}

const cases = { routeCases, storyCases, planCases, memoryCases, visualCase };
module.exports = cases;

if (require.main === module) {
  (async () => {
    const html = readFileSync(process.argv[2], 'utf8');
    assert.match(html, /const PREVIEW=true;/, 'Use the isolated preview HTML for this standalone run');
    const passed = [];
    for (const test of Object.values(cases)) passed.push(...await withGame(html, test));
    console.log(JSON.stringify({ passed, results: passed.length + ' campaign scenarios and comparison controls passed' }, null, 2));
  })().catch((error) => { console.error(error); process.exitCode = 1; });
}
