#!/usr/bin/env node
// Offline May 6–16 fixture. Drives the same map, calendar and scene commands as the UI.
const assert = require('node:assert/strict');
const { readFileSync, writeFileSync, mkdirSync } = require('node:fs');
const { join } = require('node:path');
const { begin, copy, meet, withGame } = require('./campaign-review/harness.cjs');

const [candidatePath, baselinePath, outDir] = process.argv.slice(2);
if (!candidatePath || !baselinePath || !outDir) throw Error('Usage: node hi/qa/association-flow.cjs preview.html baseline-preview.html evidence-directory');
mkdirSync(outDir, { recursive: true });
const wait = () => new Promise((resolve) => setImmediate(resolve));
const reply = (prose, tags = [], menu = 'MENU open') => [prose, '===', '@HEAT 0', ...tags, '===', menu].join('\n');
const dispute = '{ume} "If my name goes in the window, I cannot help."\n{mio} "Then let us talk about what we can actually do."\n{tora} "What would you be asking us to put up?"';
const checks = {
  public: { role: 'leaflet', decision: 'leaflet', kind: 'public' },
  private: { role: 'meal', decision: 'private', kind: 'private' },
  delay: { role: 'invitations', decision: 'listen', kind: 'delay' },
  decline: { role: 'decline', kind: 'delay', skipMeeting: true },
  uninvolved: { kind: 'delay', skipMeeting: true },
  kept: { role: 'appointment', plan: 'kept', decision: 'leaflet', kind: 'public' },
  cancelled: { role: 'appointment', plan: 'called off', decision: 'listen', kind: 'delay' },
  missed: { role: 'appointment', plan: 'missed', decision: 'listen', kind: 'delay' },
  noShow: { role: 'meal', kind: 'delay' },
  pass: { role: 'meal', pass: true, kind: 'delay' },
  forged: { role: 'leaflet', decision: 'leaflet', kind: 'public', forged: true }
};

async function run(html, pace, name, baseline = false) {
  const route = checks[name];
  return withGame(html, async (game) => {
    const { UI, E, IO, w } = game;
    const S = begin(E, { day: 35, min: 1320, seed: 'association-may-matched-fixture' });
    S.flow = 'dayEnd';
    S.pace = pace;
    S.set.motion = false;
    S.flags.a24 = 'mio';
    S.yash.knack = 'wit';
    S.flags.a24Interlude = true;
    S.flags['C08-ARC-B-OPEN'] = true;
    S.eventsDone = ['A-24', 'B-01', 'B-02'];
    S.quests['Q-MIO-1'] = 3;
    meet(S, ['mio'], { T: 2, R: 2, D: 0, X: 0 });
    w.localStorage.setItem('hi:r1:s1', 'live test sentinel');
    assert.equal(IO.cloudOK(), false, 'preview cannot use cloud saves');
    if (!baseline) assert.equal(IO.local.getItem('hi:r1:s1'), null, 'preview ignores live saves');
    const calls = [];
    const seen = [];
    let injected = false;
    let reload = false;
    let undo = false;
    let savedHome = 0;
    game.writer = async (prompt) => {
      const state = UI.S;
      const id = state.scene.event;
      if (id !== 'B-03s') assert.ok(!prompt.includes('Ume-san gives the sheet to Mio'), 'private supper prose escaped the scene');
      const kind = prompt.includes('This is a HUB') ? 'hub' : prompt.includes('Write ◇ INTERLUDE') ? 'interlude' :
        prompt.includes('This is a MONTAGE') ? 'montage' : 'scene';
      calls.push({ kind, day: state.clock.day, event: id, estimate: E.tok(prompt), retry: Boolean(state.pending?.retried),
        context: prompt.split('\n').filter((l) => /^(EVENT B-0[36]|ASSOCIATION · established|REPLY: Write the supper|PLAYER |NOW:)/.test(l)) });
      if (kind === 'hub') {
        const festival = prompt.includes('B-06: the May Festival') ? '\n3. [Story] See the May Festival {ev:B-06}' : '';
        return reply('The Residence is quiet.', [],
          'MENU hub\n1. [Slice] Go to the library {go:PL-LIB}\n2. [Slice] Stay in your room {go:PL-RES-304}' + festival);
      }
      if (kind === 'montage') return reply('Classes and chores fill the time.');
      if (kind === 'interlude') return reply('◇ INTERLUDE — Mio\nShe puts the till away and folds her apron.');
      if (id === 'B-03') return reply('Mio and Ume sign the Association leaflet.', ['@END scene']);
      if (id === 'B-03s') {
        if (route.forged && !injected) {
          injected = true;
          assert.equal(state.association.result, undefined);
          return reply(dispute, ['@ASSOCIATION public']);
        }
        assert.equal(state.association.result, undefined, 'a rejected writer draft cannot finish the event');
        return reply(dispute);
      }
      if (id === 'B-06') return reply('You pass the stalls and look at the festival programme.', ['@END scene']);
      throw Error('Unexpected writer route ' + id + ', ' + kind + ', day ' + state.clock.day);
    };
    UI.REC.setOn(true);
    UI.S = S;
    UI.REC.begin(S, 'May 6–16 benchmark');
    UI.render();
    const button = (selector, match) => [...w.document.querySelectorAll(selector)].find((b) => match.test(b.textContent));
    for (let i = 0; i < 550; i++) {
      await wait();
      const state = UI.S;
      const day = state.clock.day;
      if (UI.busy) continue;
      if (day > 46) throw Error('went past end of fixture');
      const extra = button('.cardov button', /No extra day/);
      if (extra) { extra.click(); continue; }
      const focus = button('.sheet button', /Nothing in particular/);
      if (focus) { focus.click(); continue; }
      const generic = w.document.querySelector('.cardov');
      if (generic) throw Error('Unexpected card on ' + day + ' ' + state.clock.min + ': ' + generic.textContent);
      if (day === 46 && state.flow === 'dayEnd') break;
      if (state.flow === 'dayEnd') {
        seen.push(day);
        await UI.nextDay();
        continue;
      }
      if (day === 46 && state.scene.kind === 'hub' && state.flow === 'menu' && !state.eventsDone.includes('B-06')) {
        const event = state.log.findLast((x) => x.menu)?.menu.opts.find((o) => o.ev === 'B-06');
        assert.ok(event, 'festival must be reachable through the existing hub');
        await UI.choose(event);
        continue;
      }
      if (!baseline && state.scene.event === 'B-03s' && state.scene.open && state.flow === 'menu') {
        const options = state.log.findLast((x) => x.menu).menu.opts;
        const decision = options.find((o) => o.association === route.decision);
        assert.ok(decision, 'missing authored choice ' + route.decision);
        await UI.choose(decision);
        assert.equal(UI.S.association.result.kind, route.kind);
        const decided = copy(UI.S.association.result);
        if (!undo) {
          undo = true;
          UI.restoreTo(UI.S.log.findLastIndex((x) => x.menu?.opts.some((o) => o.association)));
          assert.equal(UI.S.association.result, undefined);
          assert.ok(!UI.S.eventsDone.includes('B-03s'));
          await UI.choose(decision);
          assert.deepEqual(copy(UI.S.association.result), decided);
        }
        continue;
      }
      if (!(state.mapOn || E.mapMode(state)) || (state.flow === 'closed' && (state.interludeQueue.length || state.worldQueue.length))) {
        await UI.next();
        continue;
      }
      const min = state.clock.min;
      const move = (action) => UI.mapOp(action);
      const waitMap = () => move(['act', 'wait']);
      if (!baseline && day === 36 && route.role && !state.association?.role) {
        if (state.scene.place !== 'PL-TAM-CAFE') {
          if (min < 660) { await waitMap(); continue; }
          await move(['go', 'PL-TAM-CAFE']);
        } else await move(['association', 'prepare', route.role]);
        continue;
      }
      if (!baseline && day === 38 && state.plans.some((p) => p.id === 'p-association-leaflet')) {
        if (route.plan === 'called off') await move(['association', 'cancel']);
        else if (route.plan === 'kept' && E.slotOf(min) === 'A') await move(['plan']);
        else await waitMap();
        continue;
      }
      if (day === 39 && !route.skipMeeting && !state.eventsDone.includes('B-03')) {
        if (E.mapEvents(state).some((ev) => ev.id === 'B-03' && ev.slot === E.slotOf(min))) await move(['event', 'B-03']);
        else await waitMap();
        continue;
      }
      if (!baseline && day === 42 && !state.association?.result && (route.decision || route.pass) && !state.association.passed) {
        if (route.pass) await move(['association', 'pass']);
        else if (E.mapEvents(state).some((ev) => ev.id === 'B-03s' && ev.slot === E.slotOf(min))) await move(['event', 'B-03s']);
        else await waitMap();
        continue;
      }
      if (!baseline && day >= 43 && !reload) {
        const old = copy(state.association);
        assert.ok(old.result, 'supper deadline must resolve across sleeps and skips');
        await UI.cont(1);
        assert.deepEqual(copy(UI.S.association), old);
        reload = true;
        continue;
      }
      if (E.actsAt(state, state.scene.place).some((a) => a.id === 'sleep' && !a.why)) await move(['act', 'sleep']);
      else if (min >= 1020 && state.scene.place !== 'PL-RES-304' && savedHome !== day) {
        savedHome = day;
        await move(['go', 'PL-RES-304']);
      } else await waitMap();
    }
    const end = UI.S;
    assert.equal(end.clock.day, 46, pace + '/' + name + ' did not finish: ' + JSON.stringify(end.clock));
    assert.equal(end.flow, 'dayEnd');
    assert.equal(w.localStorage.getItem('hi:r1:s1'), 'live test sentinel');
    if (!route.skipMeeting) assert.equal(end.quests['Q-MIO-1'], 4);
    assert.ok(end.eventsDone.includes('B-06'), 'played May Festival');
    const callback = calls.find((call) => call.kind === 'scene' && call.event === 'B-06');
    const established = callback.context.find((l) => l.startsWith('ASSOCIATION · established:'));
    if (!baseline) {
      assert.ok(reload, 'save and reload happened');
      assert.equal(end.association.result.kind, route.kind);
      assert.equal(end.association.result.witnesses.includes('yash'), !!route.decision);
      assert.equal(end.eventsDone.filter((id) => id === 'B-03s').length, route.decision ? 1 : 0);
      assert.equal(end.log.filter((e) => e.text?.includes('May Festival programme')).length, 1);
      assert.equal(end.log.some((e) => e.prose?.includes('pins it inside')), route.kind === 'public');
      assert.equal(end.association.role?.outcome, route.plan);
      assert.equal(end.planLog.filter((p) => p.who === 'mio').length, route.plan ? 1 : 0);
      assert.equal(end.rel.mio.T, route.plan === 'missed' ? 1 : 2);
      assert.ok(established?.includes(game.G.association.outcomes[route.kind].programme));
      assert.ok(!established.includes('Ume') && !established.includes('drawer'));
      assert.ok(!callback.context.some((line) => line.includes('Ume-san gives the sheet')));
      assert.ok(!calls.some((call) => call.kind === 'hub' && call.context.some((line) => line.includes('Ume-san gives the sheet'))));
      const offTopic = E.buildPrompt(end, 'hub', { choice: 'Open the map' });
      assert.ok(!offTopic.prompt.includes(game.G.association.outcomes[route.kind].programme));
      if (route.decision) assert.ok(undo, 'Undo restored the supper before the authored decision');
      if (route.forged) assert.ok(injected && calls.filter((call) => call.kind === 'scene' && call.event === 'B-03s').length === 2);
      const record = UI.REC.rec;
      assert.ok(record?.steps.some((step) => step.a === 'reload') && record.steps.some((step) => step.s));
      writeFileSync(join(outDir, name + '-' + pace + '.recording.json'), JSON.stringify(copy(record)));
    } else assert.equal(established, undefined);
    return { pace, route: name, calls, daysPlayed: seen.concat(46), writer: calls.length,
      readers: UI.REC.rec?.steps.filter((step) => step.m === 'reader').length ?? 0,
      outcome: copy(end.association?.result) ?? null, planLog: copy(end.planLog),
      callback: established ?? null, estimatedCallback: callback.estimate,
      remainingPurse: end.yash.purse, quest: end.quests['Q-MIO-1'] };
  });
}

(async () => {
  const candidate = readFileSync(candidatePath, 'utf8');
  const baseline = readFileSync(baselinePath, 'utf8');
  await withGame(candidate, async ({ UI, E, IO, w }) => {
    w.localStorage.setItem('hi:r1:s1', 'production test sentinel');
    await UI.title();
    const start = [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Start the May 6 playtest');
    assert.ok(start && !start.disabled, 'isolated title provides a blank May test slot');
    start.click();
    for (let i = 0; i < 20 && !UI.S; i++) await wait();
    assert.equal(UI.S?.clock.day, 36);
    assert.equal(UI.S.scene.place, 'PL-TAM-CAFE');
    assert.ok(E.isHoliday(36) && UI.S.pace === 'week');
    assert.ok(await IO.loadSlot(1));
    assert.equal(w.localStorage.getItem('hi:r1:s1'), 'production test sentinel');
    assert.equal(IO.cloudOK(), false);
  });
  const results = { before: [], after: [] };
  const selected = process.env.ASSOCIATION_ROUTE ? [process.env.ASSOCIATION_ROUTE] : Object.keys(checks);
  for (const pace of ['day', 'week']) {
    if (!process.env.ASSOCIATION_ROUTE) results.before.push(await run(baseline, pace, 'public', true));
    for (const path of selected) {
      const scenario = await run(candidate, pace, path);
      results.after.push(scenario);
      console.log('PASS', path, pace, scenario.writer, scenario.outcome.kind);
    }
  }
  for (const path of selected) {
    const pair = results.after.filter((run) => run.route === path);
    for (const key of ['outcome', 'planLog', 'callback', 'quest']) {
      const story = (value) => key === 'outcome' && value ? Object.fromEntries(Object.entries(value).filter(([field]) => field !== 'scene')) : value;
      assert.deepEqual(story(pair[0][key]), story(pair[1][key]), path + ' lost state in Story Pace: ' + key);
    }
  }
  writeFileSync(join(outDir, 'may-call-evidence.json'), JSON.stringify(results, null, 2));
})().catch((error) => { console.error(error); process.exitCode = 1; });
