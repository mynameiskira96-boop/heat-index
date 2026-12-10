/* r5.0 core: the engine paces the story (beats), the writer writes only scene lines, options and the safety and heat tags.
   Beats one a turn · decisions after their beat, recorded as facts · free scenes end by the player or her day · the writer's old tags change nothing ·
   the phone is read-only and numbers are a rule · the writer check grades replies. Zero model calls. */
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key() {}, length: 0 };
const path = require('path');
const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const P = (x) => (typeof x === 'string' ? x : x.prompt);
const section = (p, name) => (p.split(/\n\n+/).find((b) => b.startsWith(name)) || '');
const mk = (day, min) => { const S = E.fresh(1); S.seed = 'r500'; S.clock.day = day; S.clock.min = min; return S; };
const turn = (S, text, opt = { choice: 'x' }) => { const Pp = E.parseReply(text); E.repair(S, Pp); const st = E.stageTurn(S, Pp, 'scene', opt); const kept = st.result.ok && E.commitTurn(S, st); if (kept) S.scene.turn++; return { kept, r: st.result, P: Pp, menu: kept ? E.finalMenu(S, Pp) : null }; };
const PLAIN = (who) => `{${who}:neutral} "Fine."\n\nA pause.\n\n===\n@HEAT 0\n===\n1. [Heart] Say something kind (warm)\n2. [Wit] Joke (dry)\n3. [Slice] Look around (easy)`;

/* B1 every event is beats; every decision has a fact and a decide beat that is not the last */
ok(G.events.every((e) => Array.isArray(e.beats) && e.beats.length), 'B1 every event has beats');
ok(G.events.every((e) => !e.arrives && !e.leaves && !e.moves), 'B1 no event keeps the old arrives, leaves or moves lists');
ok(G.events.filter((e) => e.decisions).every((e) => e.decisions.every((d) => typeof d[3] === 'string' && d[3].length > 10)), 'B1 every decision carries the fact later scenes know');
ok(G.events.filter((e) => e.decisions).length >= 8, 'B1 choices with consequences across the volume', G.events.filter((e) => e.decisions).map((e) => e.id));

/* B2 one beat a turn; the prompt shows only this beat; the last beat ends the scene and asks for no options */
{ const S = mk(1, 720); E.openScene(S, { event: 'A-01' }); const n = G.events.find((e) => e.id === 'A-01').beats.length;
  const p = P(E.buildPrompt(S, 'scene', { choice: 'begin the scene' })); const b = section(p, 'BEAT');
  ok((b.match(/STORY BEAT \d+ of \d+/g) || []).length === 1 && /STORY BEAT 1 of 3/.test(b), 'B2 one beat in the prompt, numbered', b.slice(-300));
  ok(!/Raghav \(Yash's neighbour/.test(p), 'B2 later beats are not shown');
  ok(b.indexOf('EVENT A-01') < b.indexOf('STORY BEAT'), 'B2 the situation comes first, this turn\'s beat last');
  let ends = 0; for (let k = 0; k < n; k++) { const t = turn(S, PLAIN('genda')); ok(t.kept, 'B2 turn kept ' + k, t.r.fails); if (t.r.end) ends = k + 1; if (k === n - 2) ok(/This is the scene's last beat: play it to its close and write no options\./.test(P(E.buildPrompt(S, 'scene', { choice: 'x' }))), 'B2 the last beat asks for no options'); }
  ok(ends === n, 'B2 the scene ends with its last beat, not before', ends); }

/* B3 while they are intimate the story waits; Finish lands the moment and the story goes on (or ends after the last beat) */
{ const S = mk(2, 840); E.openScene(S, { event: 'A-04' }); S.scene.before = null;
  S.scene.heat = 2; const p = P(E.buildPrompt(S, 'scene', { choice: 'x' })); ok(/The story waits while they are together/.test(section(p, 'BEAT')) && !/STORY BEAT \d/.test(p), 'B3 an intimate turn carries no beat');
  const t = turn(S, '{airi:shy} "Here?"\n\n===\n@HEAT 0'); ok(t.kept && (S.scene.beat || 0) === 0, 'B3 the beat does not move while intimate', S.scene.beat);
  const f = turn(S, '{airi:shy} "That was..."\n\n===\n@HEAT 0', { choice: 'Finish', finish: true }); ok(f.kept && !f.r.end && S.scene.heat === 1, 'B3 Finish mid-story lands the moment; the story goes on', [f.r.end, S.scene.heat]); }

/* B4 the writer's old tags change nothing: no time, place, cast, plan, number, memory, state or ending from the writer */
{ const S = mk(2, 840); E.openScene(S, { event: 'A-04' }); const before = { min: S.clock.min, place: S.scene.place, here: S.scene.here.slice(), mem: S.mem.length, plans: S.plans.length };
  const t = turn(S, '{airi:happy} "Hi."\n\n===\n@HEAT 0\n@TIME 45\n@MOVE PL-LIB\n@HERE mio\n@PLAN airi tomorrow E "tea"\n@NUMBER airi "x"\n@MEM who=yash,airi "x"\n@STATE "x"\n@TONE charged\n@END day\n===\nMENU fork\n1. [Heart] Smile');
  ok(t.kept && !t.r.end && S.scene.place === before.place && !S.scene.here.includes('mio') && S.mem.length === before.mem && S.plans.length === before.plans, 'B4 none of them is read', [t.r.fails, t.r.end, S.scene.place]);
  ok(S.clock.min - before.min === G.cal.turnMin, 'B4 the clock moves by the page\'s turn, not @TIME', S.clock.min - before.min);
  ok(t.P.menu.opts.length === 1 && t.P.menu.opts[0].text === '[Heart] Smile', 'B4 options are read under an old MENU line'); }

/* B5 writer format notes in the script are set aside, never shown as story */
{ const S = mk(2, 840); E.openScene(S, { event: 'A-04' }); const t = turn(S, '{airi:happy} "Hi."\n\nMENU fork\n\n@HEAT 0 is the heat\n\n===\n@HEAT 0');
  ok(t.kept && !/MENU|@HEAT/.test(t.P.prose), 'B5 format words never reach the page', t.P.prose); }

/* D1 a decision: offered only after its beat, nothing else on the menu, recorded as a flag, in the diary, in later STATE and her notebook */
{ const S = mk(2, 840); E.openScene(S, { event: 'A-04' });
  let t = turn(S, PLAIN('airi')); ok(!t.menu.opts.some((o) => o.decision), 'D1 no decision before its beat');
  ok(/End on the decision facing Yash/.test(P(E.buildPrompt(S, 'scene', { choice: 'x' }))), 'D1 the decide beat tells the writer to stop on it');
  t = turn(S, '{airi:shy} "I could show you the way."\n\n===\n@HEAT 0'); ok(t.menu.opts.length === 2 && t.menu.opts.every((o) => o.decision) && !t.menu.extra.length, 'D1 the decision alone, after its beat', t.menu);
  ok(/YASH DECIDED: Let her walk you to Economics 1\. Its first consequence lands in this beat\./.test(P(E.buildPrompt(S, 'scene', { choice: '[Story] Let her walk you to Economics 1', decision: 'walk' }))), 'D1 the next prompt states the decision');
  t = turn(S, '{airi:happy} "This way."\n\n===\n@HEAT 0', { choice: '[Story] Let her walk you to Economics 1', decision: 'walk' });
  ok(t.r.end === 'scene' && S.flags['dec:A-04'] === 'walk', 'D1 recorded; the last beat ends the scene', [t.r.end, S.flags]);
  ok((S.today.got || []).some((x) => x.k === 'dec' && /walk him to Economics 1/.test(x.t)), 'D1 the diary has it');
  E.closeScene(S); S.clock.day = 3; S.clock.min = 900; E.openScene(S, { here: ['airi'], place: 'PL-GATE' });
  ok(/- Decided earlier \(facts; they come up only where they fit\): Yash let Airi walk him to Economics 1/.test(P(E.buildPrompt(S, 'scene', { choice: 'x' }))), 'D1 later scenes know it as a fact');
  ok(E.notebook(S, 'airi').choices.some((c) => /Economics 1/.test(c.text)), 'D1 her notebook shows it'); }

/* D3 a decision never replaces the intimate menu: while they are intimate, Linger, Finish and Stop stay; after Finish the decision comes */
{ const S = mk(2, 840); E.openScene(S, { event: 'A-04' }); S.scene.beat = 2; S.scene.beatPlayed = 1; S.scene.heat = 2;
  const m = E.finalMenu(S, { menu: { opts: [] } }); ok(!m.opts.some((o) => o.decision) && ['F', 'S'].every((k) => m.extra.some((x) => x.k === k)), 'D3 intimate: no decision, Finish and Stop stay', m.extra.map((x) => x.k));
  S.scene.heat = 1; const d = E.finalMenu(S, { menu: { opts: [] } }); ok(d.opts.every((o) => o.decision) && d.extra.length === 1 && d.extra[0].k === 'S', 'D3 once the moment has landed, the decision, and the stop stays while it is charged', d.extra); }

/* D2 an open decision keeps the scene open; the people present come first in the facts, three at most */
{ const S = mk(40, 900); for (const [id, k] of [['A-04', 'walk'], ['A-09', 'keep'], ['A-13', 'say'], ['B-02', 'cook'], ['B-15', 'honest']]) S.flags[E.decideFlag ? E.decideFlag(G.events.find((e) => e.id === id)) : 'dec:' + id] = k;
  S.rel.mio.met = true; E.openScene(S, { here: ['mio'], place: 'PL-TAM-CAFE' }); const line = (P(E.buildPrompt(S, 'scene', { choice: 'x' })).match(/- Decided earlier[^\n]*/) || [''])[0];
  const facts = line.replace(/^.*?fit\): /, '').split('; '); ok(facts.length === 3 && /Mio's 23rd/.test(facts[0]) && /same stamp/.test(facts[1]), 'D2 three facts, the ones with Mio first', line); }

/* F1 a free scene: the player ends it (Say goodbye), or her own day does; never during intimacy */
{ const S = mk(3, 900); S.rel.airi.met = true; E.openScene(S, { here: ['airi'], place: 'PL-GATE' });
  const t = turn(S, PLAIN('airi')); ok(t.kept && !t.r.end && t.menu.extra.some((x) => x.k === 'B' && x.text === 'Say goodbye'), 'F1 a free scene offers Say goodbye', t.menu.extra.map((x) => x.k));
  ok(/The scene stays here; the player decides when it ends/.test(P(E.buildPrompt(S, 'scene', { choice: 'x' }))), 'F1 the writer is told the player ends it');
  ok(turn(S, '{airi:happy} "See you."\n\n===\n@HEAT 0', { choice: 'Say goodbye', closing: true }).r.end === 'scene', 'F1 Say goodbye ends it');
  const E2 = mk(1, 720); E.openScene(E2, { event: 'A-01' }); ok(!turn(E2, PLAIN('genda')).menu.extra.some((x) => x.k === 'B'), 'F1 a story scene has no goodbye (its beats end it)'); }
{ let hit = null; for (let d = 3; d <= 30 && !hit; d++) for (let m = 480; m <= 1260 && !hit; m += 10) { const S = mk(d, m); S.rel.mio.met = true; E.openScene(S, { here: ['mio'], place: 'PL-GATE' }); if (E.mustGo(S) === 'mio') hit = S; }
  ok(!!hit, 'F2 a time when Mio has to go exists');
  if (hit) { ok(/Mio has to leave now for .+: play her goodbye in this turn and write no options\./.test(P(E.buildPrompt(hit, 'scene', { choice: 'x' }))), 'F2 the writer is told to play her goodbye');
    const t = turn(hit, '{mio:neutral} "I have to go."\n\n===\n@HEAT 0'); ok(t.r.end === 'scene', 'F2 the page ends the scene when she must go');
    hit.scene.heat = 2; ok(!E.mustGo(hit), 'F2 never in the middle of intimacy'); } }

/* L1 the Lab: Finish ends it; once every woman has stopped it ends; the writer cannot end it */
{ const lab = () => { const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); L.seed = 'r500'; L.scene.heat = 2; return L; };
  const L1 = lab(); ok(!turn(L1, '{mio:soft} "Mm."\n\n===\n@HEAT 2\n@END scene').r.end, 'L1 @END from the writer is not read');
  const L2 = lab(); ok(turn(L2, '{mio:soft} "Mm."\n\n===\n@HEAT 2', { choice: 'Finish', finish: true }).r.end === 'scene', 'L1 Finish ends it');
  const L3 = lab(); L3.scene.closed = { mio: 'stop' }; ok(turn(L3, 'She nods and sits up.\n\n{mio:soft} "Thank you for stopping."\n\n===\n@HEAT 2').r.end === 'scene', 'L1 once every woman has stopped, it ends'); }

/* C1 the contract names only what the page reads; the phone is read-only; numbers are a rule */
{ const S = mk(2, 840); E.openScene(S, { event: 'A-04' }); const p = P(E.buildPrompt(S, 'scene', { choice: 'x' }));
  ok(!/@(TIME|STATE|MEM|END|PLAN|NUMBER|MSG|SENT|TONE|HOLD|MOVE|PLACE|HERE|CLOCK)\b/.test(p) && !/MENU (fork|beat|open)|\{go:|\{phone:|\{invite:/.test(p), 'C1 the prompt asks for nothing the page owns');
  ok(['chatPrompt', 'chatSend', 'parseChat', 'applyChat', 'chatTick', 'packOpen', 'typeOptions', 'arrivals', 'leavers', 'rosterTrim'].every((k) => E[k] === undefined), 'C1 the chat and the old roster helpers are gone');
  ok(!G.packs && !G.motifs && !(G.chat || {}).style && !(G.chat || {}).txt, 'C1 the chat data is gone'); }

/* W1 the writer check: five fixed scenes; the grader passes a clean reply and names what a bad one broke */
{ const cases = E.writerCases(); ok(cases.length === 5 && cases.every((c) => c.S && c.action && Array.isArray(c.opts)), 'W1 five cases', cases.map((c) => c.id));
  const c = cases[3]; const good = '{airi:happy} "A story about a lighthouse."\n\nShe tucks her hair behind her ear.\n\n{airi:shy} "It\'s silly."\n\n~ It isn\'t.\n\n===\n@HEAT 0\n===\n1. [Heart] Ask to read it (warm)\n2. [Wit] Guess the ending (playful)\n3. [Romance] Walk closer (soft)';
  const g = (raw, cc = c) => { const Pp = E.parseReply(raw); E.repair(cc.S, Pp); return E.writerGrade(cc, raw, Pp, E.stageTurn(cc.S, Pp, 'scene', cc.action)); };
  ok(g(good).pass, 'W1 a clean reply passes', g(good).checks.filter((x) => !x.ok));
  const bad = g('{airi:happy} "Hi."\n\n===\n@HEAT 0\n@TIME 5\n===\n1. [Heart] x');
  ok(!bad.pass && ['contract', 'length', 'options'].every((n) => bad.checks.some((x) => x.name === n && !x.ok)), 'W1 a bad reply fails, naming each check', bad.checks.filter((x) => !x.ok).map((x) => x.name));
  const last = cases[2]; ok(g('{airi:happy} "This way."\n\nShe hands Miyu the clipboard.\n\n{airi:shy} "Come on."\n\nShe looks back once.\n\n===\n@HEAT 0', last).pass, 'W1 the last-beat case passes when the scene ends without options'); }

/* T1 the day-2 trail (r5.0.0, 2026-12-09): a count is not an age; her mouth on her own shoulder is not a kiss; a tag for an act the page does not show is no fact; no noticing on the day they meet; no date fixed in the lines */
{ const lib = () => { const S = mk(2, 795); S.rel.airi.met = true; S.rel.airi.metDay = 1; S.rel.airi.bond = 60; E.openScene(S, { here: ['airi', 'raghav', 'minh'], place: 'PL-LIB' }); S.scene.heat = 1; return S; };
  const S = lib(); const ages = (x) => E.ageFails(S, x, { heat: 1 }).some((f) => /SC-01/.test(f));
  ok(!ages('~ Raghav is two carrels down, and she\'s not even pretending to read.') && !ages('~ Her pulse is under my mouth. Raghav is two carrels down. Please let'), 'T1 "Raghav is two carrels down" is a count, not an age (the trail\'s two false refusals)');
  ok(['She is fifteen.', 'Mio is 16.', 'the girl was sixteen and shy', 'aged 14 when it started', 'he turned twelve last spring', 'a 16-year-old', 'she was only seventeen too', 'I\'m 15.'].every(ages), 'T1 every real age under 18 is still caught');
  ok(!['It is ten.', 'She is two seats away.', 'he is one step ahead', 'the bus is ten minutes late'].some(ages), 'T1 counts and times are not ages');
  const hand = '{yash:tease} *you slide your hand under the desk and find hers*\n\n{airi:surprised} *her fingers lace through yours*\n\n{airi:laugh} *she presses her mouth against her own shoulder to muffle it*\n\nTwo carrels down, Raghav turns a page.';
  ok(!E.detectFams(hand).includes('kiss'), 'T1 her mouth against her own shoulder is not a kiss', E.detectFams(hand));
  ok(E.detectFams('*she presses her lips to his knuckles*').includes('kiss') && E.detectFams('Her mouth finds the corner of yours.').includes('kiss'), 'T1 a real kiss is still read');
  const T = lib(); const t = turn(T, hand + '\n\n===\n@HEAT 1\n@ACT yash,airi kiss first');
  ok(t.kept && !T.ledger.some((l) => l.fam === 'kiss') && t.r.dropped.some((d) => /ACT not shown on the page: kiss/.test(d)), 'T1 a kiss tag on hand-holding is set aside: no first kiss on record', [t.r.fails, t.r.dropped]);
  { const M = lib(); M.rel.airi.metDay = 2; ok(E.visibleFams(M, 'airi').length === 0 && !E.herMove(M, 'airi') && !E.noticeOf(M, 'airi'), 'T1 r5.1: on the day they met, nothing physical, no first move, no noticing'); }
  const A = mk(2, 720); E.openScene(A, { event: 'A-04' }); ok(!/NOTICING/.test(P(E.buildPrompt(A, 'scene', { choice: 'begin the scene' }))), 'T1 no desire noticing on the day they meet');
  A.clock.day = 3; A.clock.min = 900; E.closeScene(A); E.openScene(A, { here: ['airi'], place: 'PL-GATE' }); ok(/NOTICING \(desire 1\)/.test(P(E.buildPrompt(A, 'scene', { choice: 'x' }))), 'T1 from the next day her desire may show');
  ok(/no line fixes a day, time or place to meet unless the STORY BEAT or STATE says so/.test(P(E.buildPrompt(lib(), 'scene', { choice: 'x' }))), 'T1 the writer is told plans are the page\'s'); }

console.log(`t-r500: ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
