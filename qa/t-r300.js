/* r3.0.0 "Closing Time": Volume 1 to the epilogue (June events, the fire, the morning after), page-fixed outcomes, decisions on any event,
   story conditions (rain, wake, done, q, seen), fixed weather, happenings, new activities and places, dated messages, the walk from Apr 1 to the epilogue.
   Zero model calls. node qa/t-r300.js <new engine.cjs> <previous release engine.cjs> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const O = require(path.resolve(process.argv[3] || 'dist/prev/engine.cjs'));
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const world = (day = 70, min = 600, seed = 'v1') => { const S = E.fresh(1); E.bondInit(S); S.seed = seed; for (const id of G.romance) { S.rel[id].met = true; S.rel[id].bond = 40; S.rel[id].T = 3; S.knows['num:' + id] = ['yash']; } S.clock.day = day; S.clock.min = min; S.arc = 'B'; S.flags.tamVisited = true; return S; };
const scene = (S, o) => { E.openScene(S, o); S.scene.open = true; S.scene.kind = 'scene'; return S.scene; };
const GATED = /\b(Daikoku|Kanzaki|Mei|Kuroda|Sera|Daigo|Yui|Sakurazaka|Mirai Trust)\b|Tachibana Land|Land (and|&) Development|Fence Woman/;

/* V1 the release reaches the end of Volume 1 (Wed 24 Jun); the calendar agrees with canon */
{ ok(G.cal.playableTo === 85, 'V1 playable to day 85'); ok(E.dow(68) === 0 && E.dow(84) === 2 && E.dow(85) === 3 && E.dow(72) === 4, 'V1 Jun 7 Sun, Jun 23 Tue, Jun 24 Wed, Jun 11 Thu');
  ok(JSON.stringify(E.validateGame()) === '[]', 'V1 validateGame clean', E.validateGame());
  for (const id of ['B-09', 'B-10', 'B-11', 'B-12', 'B-13', 'B-16', 'B-17', 'V1-EPI']) ok(!!E.evById(id), 'V1 event ' + id); }

/* C1 story conditions read rain, the Wake, finished events, quest steps and who was seen; anything else still fails closed */
{ const S = world(74); ok(E.evalNeeds(S, 'rain'), 'C1 a fixed storm is rain'); S.clock.day = 84; ok(!E.evalNeeds(S, 'rain'), 'C1 a fixed clear night is not');
  S.flags['qout:Q-AIRI-1'] = 'partial'; ok(E.evalNeeds(S, "wake=='full' || wake=='partial'"), 'C1 wake'); ok(!E.evalNeeds(S, "wake=='full'"), 'C1 wake exact');
  ok(!E.evalNeeds(S, 'done.A-22'), 'C1 done false'); S.eventsDone.push('A-22'); ok(E.evalNeeds(S, 'done.A-22 && true'), 'C1 done true');
  S.quests['Q-SAKI-2'] = 1; ok(E.evalNeeds(S, 'q.Q-SAKI-2>=1') && !E.evalNeeds(S, 'q.Q-SAKI-2>=2'), 'C1 quest steps');
  ok(!E.evalNeeds(S, 'seen.anand'), 'C1 not seen'); S.log.push({ kind: 'scene', prose: '{anand} "Eat!"' }); ok(E.evalNeeds(S, 'seen.anand'), 'C1 seen on the page');
  ok(!E.evalNeeds(S, 'process.exit()') && !E.evalNeeds(S, 'flag["x"]'), 'C1 still fails closed on anything else'); }

/* W1 fixed weather: the storm rains all evening (sky, stage and writer agree); the fire's night is clear */
{ const S = world(74); ok(E.weatherOf(S, 74) === 'rain' && [1260, 1300, 1400, 600].every((m) => E.rainNow(S, 74, m)), 'W1 the storm'); ok(E.weatherOf(S, 84) === 'clear' && E.skyNow(S, 84, 1400) === 'clear', 'W1 a clear night for the fire'); }

/* H1 happenings: a thing to do at the place in range, first in the live notes, on the calendar; gone out of range; never in the lab */
{ const S = world(70, 600); S.scene.place = 'PL-SHRINE'; const a = E.actsAt(S, 'PL-SHRINE').find((x) => x.id === 'h-ajisai'); ok(!!a && a.mins === 30, 'H1 hydrangeas to walk among', E.actsAt(S, 'PL-SHRINE').map((x) => x.id));
  ok(/hydrangea/.test(E.worldBeats(S, 'PL-SHRINE')[0] || ''), 'H1 first in the live notes', E.worldBeats(S, 'PL-SHRINE'));
  const r = E.mapAct(S, 'h-ajisai'); ok(r && r.ok !== false, 'H1 the activity runs', r);
  ok(E.agenda(S, 67).some((it) => /hydrangea/i.test(it.title)), 'H1 on the calendar on its first day');
  S.clock.day = 76; ok(!E.actsAt(S, 'PL-SHRINE').some((x) => x.id === 'h-ajisai'), 'H1 over after the 14th');
  const T = world(46, 700); ok(E.actsAt(T, 'PL-ASAKUSA').some((x) => x.id === 'h-sanja'), 'H1 Sanja Matsuri in Asakusa');
  const L = world(70, 600); L.lab = { women: ['airi'] }; ok(E.happeningsOn(L, 70).length === 0, 'H1 never in the lab');
  const P = world(70, 600); P.scene.place = 'PL-SHRINE'; scene(P, { place: 'PL-SHRINE' }); ok(/today: hydrangeas/.test(E.buildPrompt(P, 'scene', { choice: 'x' }).prompt), 'H1 the writer is told in the place line'); }

/* A1 new activities and places (zero calls) */
{ const S = world(70, 700); ok(E.actsAt(S, 'PL-RES-LAUNDRY').some((x) => x.id === 'laundry'), 'A1 laundry');
  ok(E.actsAt(S, 'PL-KARAOKE').some((x) => x.id === 'sing'), 'A1 karaoke'); ok(E.actsAt(S, 'PL-NISHI').some((x) => x.id === 'darbar'), 'A1 Delhi Darbar');
  ok(E.actsAt(S, 'PL-ASAKUSA').some((x) => x.id === 'sensoji'), 'A1 Senso-ji'); ok(E.actsAt(S, 'PL-TORA').some((x) => x.id === 'soymilk'), 'A1 soy milk at Tora-san\'s');
  S.clock.day = 85; ok(!E.actsAt(S, 'PL-TORA').some((x) => x.id === 'soymilk'), 'A1 no soy milk after the fire');
  ok(!!G.world.pins['PL-ASAKUSA'] && !!G.world.pins['PL-KARAOKE'] && !E.pinShown(S, 'PL-HOSP'), 'A1 Asakusa and karaoke on the map; the hospital only after the fire (r3.0.1)'); }

/* D1 preparation is page buttons: each deed records a fact once; the fire reads only those facts */
{ const S = world(78, 900); scene(S, { place: 'PL-TORA' }); S.scene.here = ['yash', 'tora'];
  ok(!E.deedsNow(S).some((d) => d.deed === 'warn-tora'), 'D1 nothing to warn about before the shutters');
  S.clues.push('K-SHUTTERS'); const ds = E.deedsNow(S).map((d) => d.deed); ok(ds.includes('warn-tora') && ds.includes('extinguisher'), 'D1 offered once he has seen it', ds);
  const r0 = S.rap.tora; E.applyDeed(S, 'warn-tora'); ok(S.flags.fireWarned && S.rap.tora === r0 + 1, 'D1 warning recorded, Tora-san +1');
  ok(!E.deedsNow(S).some((d) => d.deed === 'warn-tora'), 'D1 not offered twice');
  const y = S.yash.purse; E.applyDeed(S, 'extinguisher'); ok(S.flags.fireExt && S.yash.purse === y - 3000, 'D1 extinguisher ¥3,000');
  const P = world(78, 900); P.clues.push('K-SHUTTERS'); P.yash.purse = 1000; scene(P, { place: 'PL-TORA' }); P.scene.here = ['yash', 'tora']; ok(!E.deedsNow(P).some((d) => d.deed === 'extinguisher'), 'D1 never when he cannot pay');
  const R = world(78, 1200); R.clues.push('K-SHUTTERS'); scene(R, { place: 'PL-TAM-BAR' }); R.scene.here = ['yash', 'mio', 'koji']; ok(!E.deedsNow(R).some((d) => d.deed === 'night-rota'), 'D1 no rota before the Association met');
  R.eventsDone.push('B-03'); ok(E.deedsNow(R).some((d) => d.deed === 'night-rota'), 'D1 rota after it'); }

/* F1 the fire: unannounced, arithmetic outcome, violence lock, only Tora-san hurt, nobody dies */
{ const out = {}; for (const [k, set] of [['none', {}], ['warned', { fireWarned: true }], ['warned', { fireExt: true }], ['watch', { fireWatch: true, fireWarned: true }]]) {
    const S = world(84, 1400); Object.assign(S.flags, set); scene(S, { event: 'B-16' }); out[k] = S.flags['fx:B-16']; ok(S.flags['fx:B-16'] === k, 'F1 outcome ' + k, S.flags['fx:B-16']);
    ok(S.scene.violence && S.today.violence && G.romance.every((w) => E.visibleFams(S, w).length === 0), 'F1 no intimacy at the fire (' + k + ')');
    const p = E.buildPrompt(S, 'scene', { choice: 'begin the scene' }).prompt; ok(p.includes('FIXED BY THE PAGE') && p.includes(G.fire[k].slice(0, 40)), 'F1 the writer is told the result'); ok(p.includes('violence happened today') && !p.includes('Cards allowed') && !/stays hidden from them/.test(p), 'F1 the gate is one plain line (no cards, no hiding rules)');
    ok(!/\b(dies|died|dead|killed)\b/i.test(G.fire[k]) && !GATED.test(G.fire[k]), 'F1 nobody dies; no spine name'); }
  const S = world(84, 1200); scene(S, { place: 'PL-TAM-BAR' }); S.scene.here = ['yash', 'mio']; const p = E.buildPrompt(S, 'scene', { choice: 'x' }).prompt; ok(!/Tuesday Night|fixed story event/.test(p), 'F1 never named ahead in an earlier scene');
  const Q = world(84, 1400); scene(Q, { event: 'B-16' }); const fx = Q.flags['fx:B-16']; E.openScene(Q, { event: 'B-16' }); ok(Q.flags['fx:B-16'] === fx, 'F1 computed once'); }

/* I1 the inspection: arithmetic from cash shifts, permission and Genda's rapport (canon RL-25) */
{ const run = (shifts, rap, perm) => { const S = world(72, 960); S.yash.cashShifts = shifts; S.rap.genda = rap; S.flags.permOK = perm; const x = S.yash.exposure; scene(S, { event: 'B-13' }); return [S.flags['fx:B-13'], S.yash.exposure - x]; };
  ok(JSON.stringify(run(0, 0, false)) === '["clean",0]', 'I1 nothing to find', run(0, 0, false)); ok(JSON.stringify(run(2, 0, false)) === '["report",1]', 'I1 a documented report', run(2, 0, false));
  ok(JSON.stringify(run(2, 2, false)) === '["spared",0]', 'I1 Genda at rapport 2 writes no findings'); ok(JSON.stringify(run(2, 0, true)) === '["clean",0]', 'I1 permitted work is not a finding'); }

/* K1 the morning after: decisions offered only from what Yash saw; recorded in b17; the night's result recalled; no intimacy all day */
{ const S = world(85, 480); scene(S, { event: 'B-17' }); const m = E.finalMenu(S, { menu: { kind: 'fork', opts: [] } }); ok(m.opts.length === 2 && m.opts.every((o) => o.decision), 'K1 two choices with nothing seen', m.opts.map((o) => o.decision));
  const T = world(85, 480); T.clues.push('K-SHUTTERS', 'C06'); T.flags['fx:B-16'] = 'warned'; scene(T, { event: 'B-17' }); const n = E.finalMenu(T, { menu: { kind: 'fork', opts: [] } }); ok(n.opts.map((o) => o.decision).join() === 'saw,arcade,sheet,later', 'K1 four with both seen');
  const p = E.buildPrompt(T, 'scene', { choice: 'begin the scene' }).prompt; ok(p.includes('LAST NIGHT (fixed by the page)') && p.includes('Show the decision facing Yash'), 'K1 recall and decision told');
  ok(T.today.violence && G.romance.every((w) => E.visibleFams(T, w).length === 0), 'K1 no intimacy the morning after');
  T.flags.b17 = 'saw'; const out = E.closeScene(T); ok(T.eventsDone.includes('B-17'), 'K1 closes once decided', out);
  const U = world(85, 480); scene(U, { event: 'B-17' }); E.closeScene(U); ok(!U.eventsDone.includes('B-17'), 'K1 never closes undecided'); }

/* E1 the epilogue: words from the save, never numbers or spine names; a no-intimacy scene; the writer gets the facts */
{ const S = world(85, 1160); S.rel.airi.bond = 70; S.ledger.push({ d: 50, scene: 9, who: ['airi'], fam: 'A', act: 'x', place: 'PL-AIRI-1K' }); S.rel.mio.bond = 55; S.rel.saki.bond = 25; S.rel.akari.bond = 5; S.rel.haruka.met = false; S.rel.kaede.fric = 70;
  S.rap.raghav = 2; S.flags['fx:B-16'] = 'watch'; S.flags.b17 = 'later'; S.flags.permResult = 'conditional'; S.flags['qout:Q-AIRI-1'] = 'full';
  const f = E.epilogueFacts(S); ok(f.includes('Airi: ' + G.endWords.lover) && f.includes('Mio: ' + G.endWords.close) && f.includes('Saki: ' + G.endWords.friend) && f.includes('Akari: ' + G.endWords.distant) && f.includes('Kaede: ' + G.endWords.hurt) && !f.some((l) => /^Haruka/.test(l)), 'E1 each woman in words', f);
  ok(f.some((l) => /Raghav/.test(l)) && f.some((l) => /approved, with conditions/.test(l)) && f.some((l) => /rota caught it/.test(l)), 'E1 allies, permission, the fire');
  ok(!f.some((l) => /\d/.test(l)) && !f.some((l) => GATED.test(l)), 'E1 no numbers, no spine names', f);
  const L = world(85, 1160); L.ledger.push({ d: 40, scene: 0, who: ['saki'], fam: 'B', act: 'before', lab: true }); L.rel.saki.bond = 10; ok(E.endState(L, 'saki') === 'distant', 'E1 the lab never counts');
  scene(S, { event: 'V1-EPI' }); ok(S.today.violence && E.visibleFams(S, 'airi').length === 0, 'E1 no intimacy in the epilogue');
  const p = E.buildPrompt(S, 'scene', { choice: 'begin the scene' }); ok(p.prompt.includes('EPILOGUE facts') && p.prompt.includes('write no options'), 'E1 the writer gets the facts');
  ok(p.prompt.length < 18000, 'E1 epilogue prompt within the story ceiling', p.prompt.length); }

/* P1 prompt size: June's extra hooks never grow the hub past six; the fire and the morning after stay within the story ceilings */
{ const S = world(78, 360); for (const id of G.romance) S.rel[id].bond = 60; S.eventsDone.push('A-22', 'B-PRI', 'B-03'); S.rap.hiro = 1; S.rap.sumire = 1; S.rap.ihara = 1; S.quests['Q-SAKI-2'] = 1; S.quests['Q-HARUKA-1'] = 2; S.quests['Q-KAEDE-2'] = 1;
  E.openHub(S); const hooks = E.hubScript(S).split('\n').filter((l) => /\{ev:/.test(l)).map((l) => '- ' + /\{ev:([^}]+)\}/.exec(l)[1]); ok(hooks.length <= 3, 'P1 at most three story hooks on the engine hub (r3.4.0)', hooks.length);
  const F = world(84, 1400); scene(F, { event: 'B-16' }); ok(E.buildPrompt(F, 'scene', { choice: 'x' }).prompt.length < 21000, 'P1 the fire within the duo ceiling', E.buildPrompt(F, 'scene', { choice: 'x' }).prompt.length);
  const K = world(85, 480); scene(K, { event: 'B-17' }); ok(E.buildPrompt(K, 'scene', { choice: 'x' }).prompt.length < 21000, 'P1 the hospital within the duo ceiling'); }

/* M1 dated messages are data; the birthday text arrives on Thursday; Ono's message only after the May Festival exchange */
{ const S = world(75, 360); E.startDay(S); S.clock.min = 1300; ok(((E.threadsOf(S).vermas || {}).m || []).some((m) => /Papa had a small fever/.test(m.t)), 'M1 the family message on day 76 (the family thread)');
  const A = world(64, 360); A.rel.airi.bond = 25; E.startDay(A); ok(E.inbox(A).some((m) => /turn 21/.test(m.t)), 'M1 Airi texts on Thursday');
  const H = world(63, 360); E.startDay(H); ok(!E.inbox(H).some((m) => /fifteen minutes/.test(m.t)), 'M1 no appointment without a reason'); const H2 = world(63, 360); H2.quests['Q-HARUKA-1'] = 2; E.startDay(H2); ok(E.inbox(H2).some((m) => /fifteen minutes/.test(m.t)), 'M1 Ono\'s message with one'); }

/* B1 every new brief stays clear of the spine and of the frozen lines */
{ const fresh = G.events.filter((e) => /^(B-09|B-1[0-7]|B-MS|B-MK|B-ST|B-RK|B-HB|B-LK|V1-EPI|S-)/.test(e.id));
  ok(fresh.length >= 20, 'B1 twenty new scenes', fresh.length);
  for (const e of fresh) { const t = [e.brief, e.hook, e.offscreen, e.ping && e.ping.text].filter(Boolean).join(' '); ok(!GATED.test(t), 'B1 no spine name in ' + e.id); ok(!/\b(rin|sora)\b/i.test(t), 'B1 no children in ' + e.id); }
  for (const id of ['hayase', 'fujita']) ok(G.chars[id] && G.chars[id].role !== 'romance' && G.chars[id].age >= 18, 'B1 ' + id + ' adult, never romance'); }

/* S1 saves: the new fields are flags only (fx:*, b17, fire*, volume1); the previous release loads a new save and the new one loads an old save */
{ const S = world(85, 480); Object.assign(S.flags, { 'fx:B-16': 'watch', 'fx:B-13': 'report', b17: 'saw', fireWatch: true, volume1: true }); S.clues.push('K-SHUTTERS');
  let okOld = true; try { const L = O.E.load(JSON.parse(JSON.stringify(S))); okOld = !!L && L.flags.b17 === 'saw'; } catch (e) { okOld = false; } ok(okOld, 'S1 r2.13.1 loads an r3.0.0 save');
  const P = O.E.fresh(1); P.clock.day = 61; let okNew = false; try { E.load(JSON.parse(JSON.stringify(P))); } catch (e) { okNew = /old save/.test(e.message); } ok(okNew, 'S1 r3.3.0: an older save is refused cleanly (saves reset)'); }

/* Z1 the walk: from Apr 1 every fixed point opens and closes without a writer, through the fire and the morning after, to the epilogue */
{ const S = E.fresh(1); E.bondInit(S); S.seed = 'walk'; const errs = []; let guard = 0;
  while (S.clock.day <= 85 && guard++ < 400) {
    for (const k of G.cal.slotOrder) { S.clock.min = Math.max(S.clock.min, G.cal.slots[k][0]); let ev; let n = 0;
      while ((ev = E.forcedEvent(S)) && n++ < 3) { try { E.openScene(S, { event: ev.id }); S.scene.open = true; if (ev.decisions) S.flags[E.decideFlag(ev)] = (E.decisionsOf(S, ev) || ev.decisions)[0][0]; E.closeScene(S); if (!S.eventsDone.includes(ev.id)) { errs.push('stuck ' + ev.id); S.eventsDone.push(ev.id); } } catch (e) { errs.push(ev.id + ' ' + e.message); S.eventsDone.push(ev.id); } } }
    { let h, n = 0; while ((h = E.forcedAhead(S)) && n++ < 3) { S.clock.min = Math.max(S.clock.min, h.at || 0); try { E.openScene(S, { event: h.id }); S.scene.open = true; if (h.decisions) S.flags[E.decideFlag(h)] = (E.decisionsOf(S, h) || h.decisions)[0][0]; E.closeScene(S); if (!S.eventsDone.includes(h.id)) { errs.push('stuck ' + h.id); S.eventsDone.push(h.id); } } catch (e) { errs.push(h.id + ' ' + e.message); S.eventsDone.push(h.id); } } } /* r3.0.1: a fixed point that waits for its minute (the fire) is reached by ending the day */
    if (S.clock.day === 85) break; try { E.startDay(S); } catch (e) { errs.push('day ' + S.clock.day + ' ' + e.message); break; } }
  ok(!errs.length, 'Z1 no errors on the walk', errs);
  for (const id of ['A-24', 'B-13', 'B-16', 'B-17', 'V1-EPI']) ok(S.eventsDone.includes(id), 'Z1 reached ' + id);
  ok(S.flags['fx:B-16'] === 'none' && S.flags.b17 === 'arcade', 'Z1 a player who did nothing: the worst fire, and what he can say', [S.flags['fx:B-16'], S.flags.b17]); }

console.log(`t-r300: ${pass}/${pass + fail}`); if (fail) process.exit(1);
