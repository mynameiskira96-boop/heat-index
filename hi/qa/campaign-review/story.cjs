const { begin, copy, draft, meet } = require('./harness.cjs');

function reviewStory({ E, G }) {
  function fresh(day = 20, here = ['airi', 'mio'], place = 'PL-LIB', min = 900) {
    const state = begin(E, { day, min, seed: 'campaign-review' });
    meet(state, G.romance, { T: 2, R: 2, D: 1, X: 0 });
    E.openScene(state, { place, here: here.slice() });
    return state;
  }

  function finishEvent(event, prose, tags = []) {
    const state = fresh(event === 'B-03' ? 39 : 20);
    E.openScene(state, { event });
    const result = draft(E, state, prose, [...tags, '@END scene'], { repair: true });
    if (result.ok) E.closeScene(state);
    return {
      accepted: result.ok,
      airiQuest: state.quests['Q-AIRI-1'] || 0,
      mioQuest: state.quests['Q-MIO-1'] || 0,
      outcome: state.flags['qout:Q-AIRI-1'] ?? null,
      done: state.eventsDone.includes(event),
      airiCanEnterTamayuraAtNight: E.avoidOK(state, 'airi', 'PL-TAM-BACK', 'N')
    };
  }

  function mayNotice(choice) {
    const state = fresh(30);
    state.log = [
      { kind: 'scene', choice: 'begin the scene', d: 30, prose: 'You reach the table.' },
      { kind: 'scene', choice, d: 30, prose: 'Mio sets the papers down.' }
    ];
    const outcome = E.recordA24(state);
    state.clock.day = 31;
    E.openHub(state);
    const prompt = E.buildPrompt(state, 'hub', { choice: 'open the hub' }).prompt;
    return { outcome, noticeIncluded: prompt.includes(G.a24[outcome]) };
  }

  const weekly = fresh(38);
  weekly.pace = 'week';
  E.setWeekPick(weekly, 42, null);
  const supperDate = {
    may9: E.isOpenDay(weekly, 39),
    may10: E.isOpenDay(weekly, 40),
    may12WithoutReservation: E.isOpenDay(weekly, 42)
  };
  weekly.plans.push({
    id: 'p-review', day: 42, who: 'mio', slot: 'N', where: 'PL-TAM-BACK', what: 'Meet the holdouts'
  });
  supperDate.may12WithReservation = E.isOpenDay(weekly, 42);

  const planInvitation = 'Can we meet at the library tomorrow afternoon?';
  const planAgreement = 'Yes, let’s meet at the library tomorrow afternoon.';
  const planDestinations = [];
  for (const route of ['scene', 'chat']) {
    for (const place of ['PL-LIB', 'PL-GATE']) {
      const state = fresh(20, ['mio']);
      const tag = `@PLAN 21 A mio ${place} "${planAgreement}"`;
      if (route === 'scene') {
        const reply = `{yash} "${planInvitation}"\n{mio} "${planAgreement}"`;
        draft(E, state, reply, [tag], { repair: true });
      } else {
        E.chatThread(state, 'mio').m.push({ f: 'yash', t: planInvitation, d: 20, min: state.clock.min });
        state.knows['num:mio'] = ['yash', 'mio'];
        const raw = [planAgreement, '===', '@MOOD neutral', tag, '===', 'QUICK', '1. See you.'].join('\n');
        const proposal = E.parseChat(raw, false);
        const staged = E.stageTurn(state, proposal, 'chat', { who: 'mio' });
        if (staged.result.ok) E.commitTurn(state, staged);
      }
      planDestinations.push({ route, taggedPlace: place, savedPlace: state.plans[0]?.where ?? null });
    }
  }

  function expirePlan(where) {
    const state = fresh(20, ['mio'], where, 1000);
    state.plans.push({
      id: 'p-1', day: 20, slot: 'A', who: 'mio', where: 'PL-LIB', what: 'Meet at library', notice: false
    });
    state.clock.min = 1020;
    E.closeScene(state);
    return { remaining: state.plans.length, trust: state.rel.mio.T, outcome: state.planLog[0]?.outcome ?? null };
  }

  function inventedReconciliation(here) {
    const state = fresh(20, here);
    state.bond['airi|mio'] = 1;
    state.pairX['airi|mio'] = 2;
    const invented = 'Ren cancelled the inspection.';
    draft(E, state, '{mio} "The notice is crooked."', [
      '@BOND airi|mio +1 "The two made up at the gate"',
      '@PX airi|mio -1 repair=1 "The two made up at the gate"',
      `@CHRONICLE "${invented}"`,
      `@MEM who=yash,mio "${invented}"`
    ], { repair: true });
    return {
      bond: state.bond['airi|mio'],
      tension: state.pairX['airi|mio'],
      diary: state.chronicle.map((item) => item.line),
      ordinaryMemories: state.mem.length,
      inNextPrompt: E.buildPrompt(state, 'scene', { choice: 'Read the notice' }).prompt.includes(invented)
    };
  }

  return {
    playableTo: G.cal.playableTo,
    playableDate: E.isoDate(G.cal.playableTo),
    plannedEndingDate: E.isoDate(85),
    eventCount: G.events.length,
    questCounts: Object.entries(G.quests).map(([id, steps]) => ({ id, steps: steps.length })),
    supperDate,
    associationQuiet: finishEvent('B-03', '{mio} "The shelf is dusty."'),
    wake: {
      unsupported: finishEvent('A-14', '{mio} "The shelf is dusty."', ['@QUEST Q-AIRI-1 5 full']),
      withoutTag: finishEvent('A-14', '{mio} "The shelf is dusty."'),
      shown: finishEvent('A-14', [
        '{airi} "I missed you. I’d like to try again."',
        '{mio} "Then let’s try."',
        'They take each other by the hand.'
      ].join('\n'), ['@QUEST Q-AIRI-1 5 full'])
    },
    plainChoices: [
      'Go to the police', 'Speak to Prof. Okabe', 'Keep it quiet and keep looking',
      'Ask Mio what she wants', 'Bring it to Tanabe'
    ].map(mayNotice),
    combinedChoice: mayNotice('Don’t go to the police. Ask Mio what she wants.'),
    planDestinations,
    wrongPlace: expirePlan('PL-GATE'),
    rightPlace: expirePlan('PL-LIB'),
    pairTogether: inventedReconciliation(['airi', 'mio']),
    pairApart: inventedReconciliation(['mio'])
  };
}

async function reviewRoutes({ E, G, UI, w }) {
  function fresh(day, min) {
    const state = begin(E, { day, min, seed: 'review-campaign-routes' });
    state.yash.knack = 'hands';
    state.set.motion = false;
    state.rel.mio.met = true;
    state.rel.mio.T = 2;
    E.openScene(state, { place: 'PL-RES-304', here: [] });
    state.flow = 'closed';
    state.today.hubWritten = true;
    return state;
  }

  UI.S = fresh(39, 1250);
  UI.render();
  await UI.showMap();
  UI.mapOp(['act', 'wait']);
  const map = w.document.querySelector('.wmap');
  const night = {
    minute: UI.S.clock.min,
    onMap: UI.S.mapOn && !!map,
    due: E.dueEvents(UI.S, 'N').map((entry) => entry.id),
    associationOffered: /The Association|holdouts meet/i.test(map?.textContent || '')
  };

  const directHub = copy(UI.S);
  E.openHub(directHub);
  const parsed = E.parseReply([
    'You unfold the leaflet.', '===', '@HEAT 0', '===', 'MENU hub',
    '1. [Story] Attend the Closing Table {ev:B-03}'
  ].join('\n'));
  E.repair(directHub, parsed);
  E.checkHubOptions(directHub, parsed);
  const nightHub = {
    briefing: E.buildPrompt(directHub, 'hub', { choice: 'open the hub' }).prompt.includes('B-03'),
    option: parsed.menu.opts.some((item) => item.ev === 'B-03')
  };

  const tired = fresh(30, 1245);
  tired.yash.energy = 0;
  const awake = copy(tired);
  awake.yash.energy = 1;
  const canSleep = (state) => E.actsAt(state, state.scene.place).some((item) => item.id === 'sleep' && !item.why);
  const sleepAtZero = canSleep(tired);
  const sleepAtOne = canSleep(awake);
  const wait = E.mapAct(awake, 'wait');
  UI.S = tired;
  UI.render();
  await UI.showMap();
  UI.mapOp(['act', 'sleep']);
  const afterSleep = { day: UI.S.clock.day, flow: UI.S.flow };
  await UI.nextDay();
  const afterAdvance = {
    day: UI.S.clock.day,
    arc: UI.S.arc,
    investigationUnlocked: Boolean(UI.S.flags['C08-ARC-B-OPEN']),
    matchPlayed: UI.S.eventsDone.includes('A-24'),
    registryDue: E.dueEvents(UI.S, 'A').some((entry) => entry.id === 'B-LEG')
  };

  const calendar = G.events.map((event) => {
    for (let day = event.from; day <= event.to; day++) {
      for (const [slot, [min]] of Object.entries(G.cal.slots)) {
        const probe = fresh(day, min);
        meet(probe, G.romance, { T: 3 });
        probe.rap.raghav = 2;
        probe.flags.tamVisited = true;
        probe.flags['C08-ARC-B-OPEN'] = true;
        probe.flags['lead-registry'] = true;
        if (event.id !== 'A-09') probe.flags['AKARI-SECRET'] = true;
        if (E.dueEvents(probe, slot).some((item) => item.id === event.id)) {
          return { id: event.id, day, slot };
        }
      }
    }
    return { id: event.id, day: null, slot: null };
  });

  return {
    night, nightHub, sleepAtZero, sleepAtOne, afterSleep, afterAdvance,
    waitNext: wait.next, waitEvent: E.forcedEvent(awake)?.id, calendar
  };
}

function reviewQuests({ E, G }) {
  function fresh(here = ['mio'], day = 20) {
    const state = begin(E, { day, min: 900, seed: 'quest-review' });
    meet(state, G.romance, { T: 2, R: 2, D: 1 });
    E.openScene(state, { place: 'PL-LIB', here });
    return state;
  }

  const firstSteps = Object.keys(G.quests).map((id) => {
    const state = fresh();
    draft(E, state, '{mio} "The book is blue."', [`@QUEST ${id} 1`]);
    return { id, step: state.quests[id] || 0 };
  });
  const letter = [
    { here: ['mio'], prose: '{mio} "The book is blue."' },
    { here: ['sumire'], prose: '{sumire} "I have not written the letter."' },
    { here: ['sumire'], prose: '{sumire} "I wrote and signed the letter. Here it is."' }
  ].map(({ here, prose }) => {
    const state = fresh(here);
    state.quests['Q-YASH-PERM'] = 1;
    draft(E, state, prose, ['@QUEST Q-YASH-PERM 2']);
    return state.quests['Q-YASH-PERM'];
  });
  const permission = [null, 0, 1, 2].map((exposure) => {
    const state = fresh([], 85);
    if (exposure !== null) {
      state.quests['Q-YASH-PERM'] = 5;
      state.flags.permSubmitDay = 28;
      state.flags.permExp = exposure;
    }
    E.permCheck(state, []);
    return { outcome: state.flags.permResult ?? null, step: state.quests['Q-YASH-PERM'] || 0 };
  });
  return { firstSteps, letter, permission, dataErrors: E.validateGame() };
}

module.exports = { reviewQuests, reviewRoutes, reviewStory };
