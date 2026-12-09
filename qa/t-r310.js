/* r3.1.0: fast burn (Burn pace, no arc cap, the top families' personal beat), the heat profile (charged story turns, stealth, shared nights),
   invites (solo, multi, gates S1–S7 / M1–M4, plans, Presence, no bilocation) and shared nights in free roam (M3; Airi and Kaede allowed; Kaede's frame
   never with Airi). Zero model calls. node qa/t-r310.js <engine.cjs> <previous engine.cjs> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const O = require(path.resolve(process.argv[3] || 'dist/prev/engine.cjs'));
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const text = (p) => (typeof p === 'string' ? p : (p.system || '') + (p.user || p.prompt || ''));
const pk = (a, b) => (G.pairs[a + '|' + b] ? a + '|' + b : b + '|' + a);
const roam = (day = 100, min = 1290, bond = 90) => { const S = E.fresh(1); E.bondInit(S); S.seed = 't310'; for (const id of G.romance) Object.assign(S.rel[id], { met: true, bond, interlude: true, prot: 'condoms' }); S.clock.day = day; S.clock.min = min; S.arc = 'B'; S.flags.volume1 = true; S.flags.freeRoam = true; S.today.day = day; S.today.hubWritten = true; S.yash.purse = 60000; for (const id of G.romance) E.syncRel && E.syncRel(S, id); return S; };
const close = (S, ws, b = 3, x = 0) => { for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) { S.bond[pk(ws[i], ws[j])] = b; S.pairX[pk(ws[i], ws[j])] = x; } };
const scene = (S, place, here, heat = 2) => { E.openScene(S, { place }); Object.assign(S.scene, { here: ['yash', ...here], heat, turn: 3, open: true, kind: 'scene' }); return S.scene; };

/* F fast burn */
{ const S = roam(); for (const [b, d, sc] of [['Slow', 6, 2], ['Standard', 10, 3], ['Hot', 16, 4]]) { S.set.burn = b; const p = E.bondPace(S); ok(p.daily === d && p.scene === sc, 'F1 pace ' + b, p); }
  S.set.burn = 'Hot'; S.rel.mio.bond = 60; S.rel.mio.bday = null; let got = 0; for (let i = 0; i < 6; i++) { const n = E.bump(S, 'mio', 5, 't'); if (n) got += +/([+-]\d+)/.exec(n)[1]; } ok(got === 16 && S.rel.mio.bond === 76, 'F1 Hot: 16 a day, then enough for today', { got, b: S.rel.mio.bond });
  const B = roam(); B.arc = 'B'; B.set.burn = 'Standard'; B.rel.airi.bond = 95; B.rel.airi.bday = null; E.bump(B, 'airi', 5, 't'); ok(B.rel.airi.bond === 100, 'F2 no Bond cap by arc (B: 95 → 100)', B.rel.airi.bond);
  const C = roam(); C.arc = 'C'; C.rel.saki.bond = 88; C.rel.saki.bday = null; E.bump(C, 'saki', 5, 't'); ok(C.rel.saki.bond === 93, 'F2 Arc C past 90', C.rel.saki.bond); }
{ const S = roam(60, 1320, 100); S.flags.freeRoam = false; S.quests = {}; S.doors.airi = { F: { kind: 'signal', scene: 1, turn: 1, quote: 'harder' } }; S.ledger = []; scene(S, 'PL-RES-304', ['airi']);
  ok(!E.bondBeat(S, 'airi') && !E.visibleFams(S, 'airi').includes('F'), 'F3 Tier 5 waits for one personal beat', E.visibleFams(S, 'airi'));
  ok(E.visibleFams(S, 'airi').includes('D'), 'F3 the rest stays open');
  S.quests['Q-AIRI-1'] = 1; ok(E.bondBeat(S, 'airi') && E.visibleFams(S, 'airi').includes('F'), 'F3 any step of her own quest, ever (no order soft-lock)');
  S.quests = { 'Q-MIO-1': 3 }; ok(!E.bondBeat(S, 'airi'), 'F3 another woman\'s quest does not count');
  S.doors.airi['Ctoy'] = { kind: 'talk', scene: 1, turn: 1, quote: 'we talked' }; ok(E.bondBeat(S, 'airi'), 'F3 a talk with her counts (free roam deep talk)'); delete S.doors.airi.Ctoy;
  S.ledger.push({ who: ['yash', 'airi'], fam: 'Ctoy', scene: 1, d: 50 }); ok(E.bondBeat(S, 'airi'), 'F3 a Tier 4 night already shared counts'); }

/* H heat profile */
{ const S = roam(60, 1320); S.flags.freeRoam = false; scene(S, 'PL-RES-304', ['airi']); const p = text(E.buildPrompt(S, 'scene', { choice: 'Pull her closer' }));
  ok(/HEAT \(this scene is charged/.test(p) && /INTIMATE WRITING/.test(p), 'H1 a charged story turn gets the heat profile');
  ok(/VOICE NOW:/.test(p) && /HER VOICE IN BED/.test(p) && /DESIRE NOTES/.test(p), 'H1 VOICE NOW, her bed voice and her desire notes kept');
  ok(!/^PHONE: /m.test(p) && !/^HOMES: /m.test(p) && !/^PACE /m.test(p), 'H1 phone numbers, homes and pacing wait');
  ok(!/Yash, Airi and Yash/.test(p) && /Here now: Airi and Yash/.test(p) && !/^Yash \(/m.test(p), 'H3 Yash is not listed as someone else present (fixed)');
  ok(/GATE PACKET/.test(p) && /SAFETY CORE|SAFETY/.test(p), 'H1 safety core and gate packet never trimmed');
  const Q = roam(60, 900); Q.flags.freeRoam = false; Q.rel.airi.bond = 10; Q.rel.airi.interlude = false; scene(Q, 'PL-LIB', ['airi'], 0); ok(!/HEAT \(this scene/.test(text(E.buildPrompt(Q, 'scene', { choice: 'Say hi' }))), 'H1 not on an ordinary turn');
  const V = roam(60, 1320); V.flags.freeRoam = false; V.today.violence = true; scene(V, 'PL-RES-304', ['airi']); ok(!/HEAT \(this scene/.test(text(E.buildPrompt(V, 'scene', { choice: 'x' }))), 'H1 never after violence');
  const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); ok(!/HEAT \(this scene/.test(text(E.buildPrompt(L, 'scene', { choice: 'x' }))), 'H1 the Lab keeps its own'); }
{ const S = roam(60, 1100); S.flags.freeRoam = false; scene(S, 'PL-TAM-CAFE', ['mio', 'sumire']); const p = text(E.buildPrompt(S, 'scene', { choice: 'Under the counter' }));
  ok(/HEAT \(this scene/.test(p) && /Here now: [^\n]*, [^\n]* and Yash/.test(p) && /VOICE NOW:.*PLACE/.test(p), 'H2 stealth: heat profile with someone nearby, VOICE NOW keeps the place\'s restraint'); }
{ const r = require('child_process').execFileSync(process.execPath, [path.resolve(__dirname, '../tools/measure-sections.js'), path.resolve(process.argv[2] || 'dist/engine.cjs')], { encoding: 'utf8' });
  const sz = (k) => +((new RegExp('^' + k + ': (\\d+) chars', 'm').exec(r) || [])[1] || 0); ok(sz('story_heat') > 0 && sz('story_heat') <= 24500, 'H4 story_heat within its ceiling (r3.2.1: 24,500)', sz('story_heat')); ok(sz('story_group3') > 0 && sz('story_group3') <= 29000, 'H4 story_group3 within 29,000 (r3.2.1)', sz('story_group3'));
  const w = ['airi', 'mio', 'kaede', 'saki']; const S = roam(); S.today.grpWith = w.slice(); close(S, w); scene(S, 'PL-HOTEL', w); ok(text(E.buildPrompt(S, 'scene', { choice: 'x' })).length <= 30500, 'H4 four women under 30,500 (short cards; r3.2.1)'); }

/* I invites */
{ const S = roam(); const r = E.inviteCheck(S, { who: ['airi'], where: 'PL-HOTEL' }); ok(r.ok && r.at > S.clock.min && r.fee === 6000, 'I1 solo invite: arrival time and the room fee', r);
  const a = E.act(S, { type: 'invite', who: ['airi'], where: 'PL-HOTEL' }); ok(a.ok && S.yash.purse === 54000 && S.plans.some((p) => p.inv && p.where === 'PL-HOTEL'), 'I1 the invite is a plan and the room is paid', a);
  ok(E.where('airi', 100, a.at + 5, S).place === 'PL-HOTEL', 'I1 Presence puts her there from arrival', E.where('airi', 100, a.at + 5, S));
  ok(E.where('airi', 100, a.at + 200, S).place !== 'PL-HOTEL', 'I1 and only for the plan\'s window');
  const b = E.inviteCheck(S, { who: ['airi'], where: 'PL-RES-304' }); ok(!b.ok && /already asked Airi/.test(b.why), 'I2 one invite per woman a day', b);
  ok(/already have a plan then/.test(E.inviteCheck(S, { who: ['saki'], where: 'PL-HOTEL' }).why || ''), 'I2 Yash hosts one invite at a time (one plan per slot)');
  const busy = E.inviteCheck(roam(), { who: ['mio'], where: 'PL-HOTEL' }); ok(!busy.ok && /busy/.test(busy.why), 'I3 she is working: her reason, no invite', busy);
  const S2 = roam(100, 900); const a1 = E.act(S2, { type: 'invite', who: ['airi'], where: 'PL-HOTEL' }); S2.clock.min = 1290; const a2 = E.act(S2, { type: 'invite', who: ['saki'], where: 'PL-HOTEL' }); ok(a1.ok && a2.ok, 'I2 a second invite later the same day', [a1.why, a2.why]); const c = E.inviteCheck(S2, { who: ['kaede'], where: 'PL-MARU' }); ok(!c.ok && /two invites today/.test(c.why), 'I2 two invites a day', c);
  for (const id of ['airi']) { const busyNow = S.plans.filter((p) => p.who === id || (p.also || []).includes(id)); ok(busyNow.length === 1, 'I1 no double booking for ' + id); } }
{ const S = roam(); S.rel.kaede.bond = 60; ok(/isn.t that close.*hotel/.test(E.inviteCheck(S, { who: ['kaede'], where: 'PL-HOTEL' }).why || ''), 'I4 a hotel needs Bond 70');
  S.rel.kaede.bond = 50; ok(/isn.t that close.*home/.test(E.inviteCheck(S, { who: ['kaede'], where: 'PL-NAK-ATTIC' }).why || ''), 'I4 a home needs Bond 55');
  ok(/only with her/.test(E.inviteCheck(S, { who: ['airi'], where: 'PL-NAK-ATTIC' }).why || ''), 'I5 her home: only with her');
  ok(!E.inviteSpots(S, ['haruka']).includes('PL-HARUKA-HOME') && /not there/.test(E.inviteCheck(S, { who: ['haruka'], where: 'PL-HARUKA-HOME' }).why || ''), 'I5 a household with children is never offered or accepted');
  ok(/no guests at the Residence/.test(E.inviteCheck(S, { who: ['airi'], where: 'PL-RES-304' }).why || ''), 'I6 the Residence keeps its evening guest rule');
  const D = roam(100, 1400); ok(/too late/.test(E.inviteCheck(D, { who: ['airi'], where: 'PL-HOTEL' }).why || ''), 'I7 too late to arrive tonight');
  const M = roam(); M.yash.purse = 3000; ok(/for the room/.test(E.inviteCheck(M, { who: ['airi'], where: 'PL-HOTEL' }).why || ''), 'I5 the room costs money he must have');
  const T = roam(); T.today.violence = true; ok(/not tonight/.test(E.inviteCheck(T, { who: ['airi'], where: 'PL-HOTEL' }).why || ''), 'I5 no invite on a day of violence');
  const R = roam(); R.today.drinks.airi = 3; ok(/too much/.test(E.inviteCheck(R, { who: ['airi'], where: 'PL-HOTEL' }).why || ''), 'I5 not while she is drunk');
  const X = roam(); X.rel.airi.fric = 45; ok(/sore/.test(E.inviteCheck(X, { who: ['airi'], where: 'PL-HOTEL' }).why || ''), 'I5 not while things are sore');
  const P2 = roam(); close(P2, ['airi', 'akari'], 1, 3); ok(/won.t come together/.test(E.inviteCheck(P2, { who: ['airi', 'akari'], where: 'PL-HOTEL' }).why || ''), 'I8 tension between two women: they won\'t come together (M2)');
  const H = roam(100, 1100); for (const m of [1100]) { const day = E.where('airi', 100, m, H); ok(true, 'I9 setup'); } }
{ /* I10 no bilocation across many invites over the summer (Presence answers one place) */ let bad = 0, made = 0;
  for (let d = 92; d <= 122; d++) { const S = roam(d, 1080); for (const w of G.romance) { const list = E.inviteSpots(S, [w]); for (const c of list) { const r = E.act(S, { type: 'invite', who: [w], where: c }); if (r.ok) { made++; const p = r.plan; for (const m of [p.at, p.at + 60, p.at + 140]) { const here = E.where(w, d, m, S); if (here.place && here.place !== c && m < p.at + 150) bad++; }
          for (const x of G.romance) if (x !== w) { const o = E.where(x, d, p.at + 30, S); if (o.place === c && !(S.today.grpWith || []).includes(x) && E.homeOwner && E.homeOwner(c) === x) bad++; } break; } } } }
  ok(made > 30 && bad === 0, 'I10 a month of invites: every woman in one place, the place of her plan', { made, bad }); }

/* G shared nights (free roam) */
{ const S = roam(); ok(E.storyGroupReady(S, ['mio', 'kaede']) === null, 'G1 close women in free roam: a night together is open', E.storyGroupReady(S, ['mio', 'kaede']));
  ok(E.storyGroupReady(S, ['airi', 'kaede']) === null, 'G1 Airi and Kaede allowed (owner #13: no blood relation, both adults)');
  const V1 = roam(); V1.flags.freeRoam = false; ok(/after Volume 1/.test(E.storyGroupReady(V1, ['mio', 'kaede']) || ''), 'G1 Volume 1\'s story stays locked');
  const P = roam(); P.bond[pk('mio', 'kaede')] = 1; ok(/close enough/.test(E.storyGroupReady(P, ['mio', 'kaede']) || ''), 'G1 pair bond 2 needed');
  const X = roam(); X.pairX[pk('mio', 'kaede')] = 2; ok(/tension/.test(E.storyGroupReady(X, ['mio', 'kaede']) || ''), 'G1 pair tension 1 at most');
  const B = roam(); B.rel.kaede.bond = 80; ok(/close to you/.test(E.storyGroupReady(B, ['mio', 'kaede']) || ''), 'G1 each woman at Bond 85'); }
{ const S = roam(100, 1290); close(S, ['airi', 'kaede']); const r = E.act(S, { type: 'invite', who: ['airi', 'kaede'], where: 'PL-HOTEL', together: true }); ok(r.ok && r.group && (S.today.grpWith || []).join() === 'airi,kaede', 'G2 a night together: both said yes to it', r);
  S.clock.min = r.at; scene(S, 'PL-HOTEL', ['airi', 'kaede']); ok(E.groupOpen(S) && E.visibleFams(S, 'airi').includes('J') && E.visibleFams(S, 'kaede').includes('J'), 'G2 the shared family opens for both', [E.groupOpen(S), E.visibleFams(S, 'kaede')]);
  S.doors.kaede = { frame: { kind: 'talk', scene: 1, turn: 1, quote: 'her frame' } }; ok(!E.visibleFams(S, 'kaede').includes('frame'), 'G2 Kaede\'s frame never with Airi in the room (CH-09)');
  const gp = text(E.buildPrompt(S, 'scene', { choice: 'x' })); ok(/Group open \(each of them said yes to tonight together\)/.test(gp) && /any one of them can stop/.test(gp), 'G2 the writer is told, with the stop', gp.slice(0, 0));
  S.scene.closed.kaede = 'stop'; ok(!E.groupOpen(S), 'G5 one stop closes the shared night'); }
{ const S = roam(); close(S, ['mio', 'kaede']); S.today.grpWith = []; scene(S, 'PL-HOTEL', ['mio', 'kaede']); ok(!E.groupOpen(S) && !E.visibleFams(S, 'mio').includes('J'), 'G3 company only: no shared night');
  const V = roam(); V.flags.freeRoam = false; close(V, ['mio', 'kaede']); V.today.grpWith = ['mio', 'kaede']; scene(V, 'PL-HOTEL', ['mio', 'kaede']); ok(!E.groupOpen(V), 'G4 not in Volume 1\'s story');
  const K = roam(); close(K, ['mio', 'kaede']); K.today.grpWith = ['mio', 'kaede']; scene(K, 'PL-HOTEL', ['mio', 'kaede', 'raghav']); ok(!E.groupOpen(K), 'G4 nobody else in the room'); }
{ const stage = (S, reply) => { S.scene.turn++; const P = E.parseReply(reply); E.repair(S, P); return E.stageTurn(S, P, 'scene', { choice: 'x' }); };
  const body = '{mio:happy} "Come here, both of you."\nMio kisses you, then Kaede kisses her, slow.\n{kaede:smile} "Yes. I want this."\n===\n@HEAT 2\n@ACT yash,mio,kaede kiss kiss\n@TIME 5\n';
  const S = roam(); close(S, ['mio', 'kaede']); S.today.grpWith = ['mio', 'kaede']; scene(S, 'PL-HOTEL', ['mio', 'kaede']); const r = stage(S, body); ok(r.result ? r.result.ok : r.ok, 'G6 a shared act in a shared night passes the gate', (r.result || r).fails);
  const T = roam(); close(T, ['mio', 'kaede']); T.today.grpWith = []; scene(T, 'PL-HOTEL', ['mio', 'kaede']); const t = stage(T, body); const tf = (t.result || t); ok(!tf.ok && tf.fails.some((f) => /IN-12|SC-01|gate/.test(f)), 'G6 the same act without the shared night is refused', tf.fails); }

/* S saves */
{ const S = roam(); close(S, ['airi', 'kaede']); E.act(S, { type: 'invite', who: ['airi', 'kaede'], where: 'PL-HOTEL', together: true }); const back = O.E.load(JSON.parse(JSON.stringify(Object.assign(E.snapshot(S), { log: [] }))));
  ok(back.plans.some((p) => p.where === 'PL-HOTEL') && back.today.grpWith, 'S1 the previous release loads a save with an invite plan (extra fields kept)');
  let threw = false; try { E.load(JSON.parse(JSON.stringify(Object.assign(O.E.snapshot(O.E.fresh(1)), { log: [] })))); } catch (e) { threw = /old save/.test(e.message); } ok(threw, 'S1 r3.3.0: a save from before the reset is refused cleanly (owner: past saves do not matter)'); }
console.log(`t-r310: ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
