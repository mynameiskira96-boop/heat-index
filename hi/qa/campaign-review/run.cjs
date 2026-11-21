// Offline evidence against the reviewed build. A zero exit code means the recorded
// results were reproduced, including the defects. This is separate from the release gate.
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { copy, withGame } = require('./harness.cjs');
const { reviewExperience } = require('./experience.cjs');
const { reviewMemory } = require('./memory.cjs');
const { reviewQuests, reviewRoutes, reviewStory } = require('./story.cjs');

const hashes = {
  normal: '84e3d273a928a84a3193f7e57b2e8fc1c1b8d99b1626df3f204efe85ba2fba17',
  preview: '63b1d991405082c58048dcfbb4d2c1dadacae3c124b3e62e86c96dfafe6395f8'
};

function readBuild(path, kind) {
  const bytes = readFileSync(path);
  const sha = createHash('sha256').update(bytes).digest('hex');
  assert.equal(sha, hashes[kind], kind + ' build SHA-256');
  return bytes.toString('utf8');
}

async function run() {
  const [normalPath, previewPath] = process.argv.slice(2);
  assert.ok(normalPath && previewPath, 'Usage: node run.cjs <normal.html> <preview.html>');
  const normal = readBuild(normalPath, 'normal');
  const preview = readBuild(previewPath, 'preview');
  const story = copy(await withGame(normal, reviewStory));
  const routes = copy(await withGame(preview, reviewRoutes));
  const quests = copy(await withGame(normal, reviewQuests));
  const memory = copy(await withGame(preview, reviewMemory));
  const experience = copy(await withGame(preview, reviewExperience));

  const defects = [];
  function reproduce(id, actual, expected, recorded) {
    assert.deepEqual(actual, recorded, id + ' differs from the recorded result');
    assert.notDeepEqual(actual, expected, id + ' must demonstrate an actual mismatch');
    defects.push({ id, result: 'defect reproduced', actual, expected });
  }

  reproduce('CR-02a', routes.night,
    { minute: 1280, onMap: true, due: ['B-03'], associationOffered: true },
    { minute: 1280, onMap: true, due: ['B-03'], associationOffered: false });

  const { day, arc, investigationUnlocked, matchPlayed } = routes.afterAdvance;
  reproduce('CR-03a', { day, arc, investigationUnlocked, matchPlayed },
    { day: 31, arc: 'B', investigationUnlocked: true, matchPlayed: true },
    { day: 31, arc: 'B', investigationUnlocked: false, matchPlayed: false });
  reproduce('CR-03b', story.combinedChoice,
    { outcome: 'mio', noticeIncluded: true }, { outcome: 'police', noticeIncluded: true });

  const unsupported = quests.firstSteps.filter((entry) => entry.step === 1).map((entry) => entry.id);
  reproduce('CR-04a', unsupported, [], [
    'Q-AIRI-1', 'Q-MIO-1', 'Q-MIO-2', 'Q-AKARI-1', 'Q-SAKI-1', 'Q-HARUKA-1', 'Q-KAEDE-1',
    'Q-MIO-3', 'Q-MIO-4', 'Q-MIO-5', 'Q-AIRI-2', 'Q-AIRI-3', 'Q-SAKI-2', 'Q-AKARI-2',
    'Q-AKARI-3', 'Q-KAEDE-2'
  ]);
  const wake = ({ airiQuest, outcome, airiCanEnterTamayuraAtNight }) => ({
    step: airiQuest, outcome, nightEntry: airiCanEnterTamayuraAtNight
  });
  const unresolved = { step: 4, outcome: null, nightEntry: false };
  const reconciled = { step: 5, outcome: 'full', nightEntry: true };
  reproduce('CR-04b', wake(story.wake.unsupported), unresolved, reconciled);
  reproduce('CR-04c', quests.letter, [1, 1, 2], [1, 2, 2]);

  const { diary, ordinaryMemories, inNextPrompt } = story.pairTogether;
  reproduce('CR-04d', { diary, ordinaryMemories, inNextPrompt },
    { diary: [], ordinaryMemories: 0, inNextPrompt: false },
    { diary: ['Ren cancelled the inspection.'], ordinaryMemories: 0, inNextPrompt: true });
  const pairs = [story.pairTogether, story.pairApart].map(({ bond, tension }) => ({ bond, tension }));
  reproduce('CR-04e', pairs, [{ bond: 1, tension: 2 }, { bond: 1, tension: 2 }],
    [{ bond: 2, tension: 1 }, { bond: 1, tension: 1 }]);

  reproduce('CR-05a', memory.days.map(({ day, phone }) => ({ day, phone })),
    [20, 60, 120, 160].map((day) => ({ day, phone: true })),
    [20, 60, 120, 160].map((day) => ({ day, phone: false })));
  const knownDate = { truth: true, awareRaw: 'knows', awareProjected: 'knows', prompt: true };
  reproduce('CR-05b', memory.dateAfter, knownDate,
    { truth: false, awareRaw: 'knows', awareProjected: null, prompt: false });

  const wrongTags = story.planDestinations.filter((row) => row.taggedPlace === 'PL-GATE');
  const savedLocations = (place) => ['scene', 'chat'].map((route) => ({
    route, taggedPlace: 'PL-GATE', savedPlace: place
  }));
  // Refusing the disputed record is one correct response. Asking for clarification
  // or keeping a plan at the place shown would also avoid this wrong-location fact.
  reproduce('CR-06a', wrongTags, savedLocations(null), savedLocations('PL-GATE'));
  reproduce('CR-06b', story.wrongPlace,
    { remaining: 0, trust: 1, outcome: 'missed' },
    { remaining: 0, trust: 2, outcome: null });
  reproduce('CR-06c', memory.negativeClose.thread, 'open', 'closed');

  const { first, last, endPlace, endMinute } = experience.visuals;
  const visual = { first, lastBackground: last.bg, endPlace, endMinute };
  reproduce('CR-09', visual,
    { ...visual, first: { ...first, caption: 'Akamon gate and campus lanes · 4:50 p.m.' } },
    {
      first: {
        caption: 'Akamon gate and campus lanes · 5:10 p.m.',
        text: 'At 4:50 p.m., you wait at the gate.',
        bg: 'art/bg-gate.webp'
      },
      lastBackground: 'art/bg-lib.webp', endPlace: 'PL-LIB', endMinute: 1030
    });

  assert.equal(story.playableTo, 61);
  assert.equal(story.playableDate, '2026-05-31');
  assert.equal(story.plannedEndingDate, '2026-06-24');
  assert.equal(story.eventCount, 38);
  assert.equal(routes.calendar.length, 38);
  assert.ok(routes.calendar.every((entry) => entry.day && entry.slot));
  assert.deepEqual(quests.dataErrors, []);
  assert.equal(quests.firstSteps.length, 17);
  assert.equal(quests.firstSteps.find(({ id }) => id === 'Q-YASH-PERM').step, 0);
  assert.deepEqual(story.supperDate, {
    may9: true, may10: true, may12WithoutReservation: false, may12WithReservation: true
  });
  assert.equal(story.associationQuiet.done, true);
  assert.equal(story.associationQuiet.mioQuest, 4);
  assert.deepEqual(routes.nightHub, { briefing: true, option: true });
  assert.equal(routes.sleepAtZero, true);
  assert.equal(routes.sleepAtOne, false);
  assert.deepEqual(routes.afterSleep, { day: 30, flow: 'dayEnd' });
  assert.equal(routes.waitNext, 'forced');
  assert.equal(routes.waitEvent, 'A-24');
  assert.deepEqual(story.plainChoices, ['police', 'okabe', 'quiet', 'mio', 'principal'].map((outcome) => ({
    outcome, noticeIncluded: true
  })));
  assert.deepEqual(wake(story.wake.withoutTag), unresolved);
  assert.deepEqual(wake(story.wake.shown), reconciled);
  assert.deepEqual(quests.permission, [
    { outcome: null, step: 0 }, { outcome: 'approved', step: 6 },
    { outcome: 'conditional', step: 6 }, { outcome: 'denied', step: 6 }
  ]);
  assert.deepEqual(story.planDestinations.filter((row) => row.taggedPlace === 'PL-LIB'),
    ['scene', 'chat'].map((route) => ({ route, taggedPlace: 'PL-LIB', savedPlace: 'PL-LIB' })));
  assert.deepEqual(story.rightPlace, { remaining: 0, trust: 2, outcome: 'kept' });
  assert.deepEqual(memory.dateBefore, knownDate);
  assert.deepEqual(memory.dateWithDurableMemory, knownDate);
  assert.equal(memory.unrelatedClose.thread, 'open');
  assert.equal(memory.genuineClose.thread, 'closed');
  for (const entry of memory.days) {
    assert.ok(entry.saveOK && entry.stored && entry.mioDoesNotKnowKnee);
    assert.equal(entry.secretKnownToYash, 'knows');
    assert.deepEqual(entry.story, [false, true, false]);
    assert.equal(entry.pov, false);
    assert.deepEqual(entry.promise, [true, true, true]);
    assert.deepEqual(entry.privatePromiseInMio, [true, false, false]);
  }
  assert.equal(experience.pacing.length, 6);
  assert.ok(experience.pacing.every((row) => row.accepted && row.cardChars === 1485 && row.hasCardFood));
  assert.deepEqual(experience.pacing.map((row) => row.restHint), [false, false, true, true, true, true]);
  assert.deepEqual(experience.idleAutonomy.growth, {});
  assert.ok(experience.shownAutonomy.accepted && experience.shownAutonomy.phone && experience.shownAutonomy.scene);

  console.log(JSON.stringify({
    reviewedBuild: hashes,
    result: `${defects.length} defect scenarios reproduced and comparison controls passed`,
    defects, story, routes, quests, memory, experience
  }, null, 2));
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
