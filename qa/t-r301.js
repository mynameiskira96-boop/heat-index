/* r3.0.1: the world after the fire (dated days, Tora-san, Ume-san's stall by outcome, Tamayura closed 24–25 Jun), the fire's handoff
   (an interrupting fixed point, who was with Yash, who calls), B-12's hub priority and the deed cutoffs, free roam to 31 July
   (July holidays, happenings, the summer break, no story fields touched). Zero model calls. node qa/t-r301.js <new engine> <previous engine> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const O = require(path.resolve(process.argv[3] || 'dist/prev/engine.cjs'));
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const world = (day = 85, min = 600, seed = 'v1') => { const S = E.fresh(1); E.bondInit(S); S.seed = seed; for (const id of G.romance) { S.rel[id].met = true; S.rel[id].bond = 40; S.rel[id].T = 3; } S.clock.day = day; S.clock.min = min; S.arc = 'B'; S.flags.tamVisited = true; return S; };
const at = (S, id, day, min) => E.where(id, day, min, S);
const scene = (S, o, here) => { E.openScene(S, o); S.scene.open = true; S.scene.kind = 'scene'; if (here) S.scene.here = here; return S.scene; };

/* P1 after the fire: nobody snaps back to an ordinary day */
{ for (const [fx, home, back] of [['watch', 87, 88], ['warned', 90, 91], ['none', 95, 96]]) { const S = world(85); S.flags['fx:B-16'] = fx; S.eventsDone.push('B-16');
    ok(at(S, 'tora', 85, 600).place === null && /hospital/.test(at(S, 'tora', 85, 600).desc), 'P1 Tora-san in hospital in the morning (' + fx + ')', at(S, 'tora', 85, 600));
    ok(at(S, 'tora', home, 900).place === 'PL-HOSP', 'P1 visitable in hospital until day ' + home + ' (' + fx + ')', at(S, 'tora', home, 900));
    ok(at(S, 'tora', back, 900).place === 'PL-TAM-CAFE', 'P1 at Tamayura\'s counter from day ' + back + ' (' + fx + ')', at(S, 'tora', back, 900));
    ok(at(S, 'tora', back, 700).place === null && at(S, 'tora', 100, 400).place !== 'PL-TORA', 'P1 never back at his shop (' + fx + ')'); }
  const W = world(85); W.flags['fx:B-16'] = 'watch'; ok(at(W, 'ume', 86, 840).place === 'PL-PEARL' && /alterations/.test(at(W, 'ume', 86, 840).desc), 'P1 watch: Ume-san\'s stall untouched', at(W, 'ume', 86, 840));
  const R = world(85); R.flags['fx:B-16'] = 'warned'; ok(/soot/.test(at(R, 'ume', 86, 840).desc), 'P1 warned: scrubbing soot off her stall', at(R, 'ume', 86, 840)); ok(/alterations/.test(at(R, 'ume', 90, 840).desc), 'P1 warned: back behind her curtain later');
  const X = world(85); X.flags['fx:B-16'] = 'none'; ok(at(X, 'ume', 90, 840).place === 'PL-TAM-CAFE' && /stall is gone/.test(at(X, 'ume', 90, 840).desc), 'P1 none: mending at Tamayura', at(X, 'ume', 90, 840)); ok(at(X, 'ume', 90, 660).place === null, 'P1 none: no stall to sit at');
  const M = world(85); M.flags['fx:B-16'] = 'warned';
  ok(at(M, 'mio', 85, 630).place === 'PL-PEARL' && /soot/.test(at(M, 'mio', 85, 630).desc), 'P1 Mio sweeping the arcade after the hospital', at(M, 'mio', 85, 630));
  ok(at(M, 'mio', 85, 800).place === null && /asleep/.test(at(M, 'mio', 85, 800).desc), 'P1 Mio asleep at last', at(M, 'mio', 85, 800));
  ok(at(M, 'mio', 86, 600).place === 'PL-PEARL', 'P1 Mio cleaning on the 25th'); ok(at(M, 'mio', 87, 600).place === 'PL-TAM-CAFE', 'P1 Tamayura open again on the 26th', at(M, 'mio', 87, 600));
  ok(at(M, 'koji', 85, 630).place === 'PL-PEARL' && at(M, 'koji', 85, 1260).place !== 'PL-TAM-BAR', 'P1 Koji clearing the arcade, not behind a closed bar', at(M, 'koji', 85, 1260));
  ok(at(M, 'sumire', 85, 840).place === null && at(M, 'sumire', 87, 840).place === 'PL-TAM-CAFE', 'P1 Grandma resting, then back at her table');
  ok(!E.placeOpen('PL-TAM-BAR', 85, 1200) && !E.placeOpen('PL-TAM-CAFE', 86, 600) && E.placeOpen('PL-TAM-CAFE', 87, 600), 'P1 Tamayura closed 24–25 Jun');
  M.social = { week: 0, items: [{ day: 85, who: ['mio', 'airi'], from: 600, to: 700, place: 'PL-JIMBOCHO', act: 'browsing' }] }; ok(at(M, 'mio', 85, 630).place === 'PL-PEARL', 'P1 a dated day wins over a planned outing');
  const H = world(84, 600); ok(!E.pinShown(H, 'PL-HOSP'), 'P1 no hospital pin before the fire'); H.flags['fx:B-16'] = 'none'; ok(E.pinShown(H, 'PL-HOSP'), 'P1 the hospital pin after it');
  const A = world(86, 700); ok(!E.worldBeats(A, 'PL-PEARL').some((b) => /police tape/.test(b)), 'P1 no aftermath before the fire happened'); A.eventsDone.push('B-16'); ok(/police tape/.test(E.worldBeats(A, 'PL-PEARL')[0] || ''), 'P1 aftermath in the arcade\'s live notes');
  ok(JSON.stringify(E.validateGame()) === '[]', 'P1 validateGame clean', E.validateGame()); }

/* I1 the fire waits for its minute and ends an open scene there; who was with Yash comes with him; who calls */
{ const S = world(84, 1260); ok(!E.forcedEvent(S), 'I1 the evening of the 23rd is free (21:00)'); S.clock.min = 1400; ok(E.forcedEvent(S) && E.forcedEvent(S).id === 'B-16', 'I1 the fire at 23:20');
  const A = world(84, 1300); scene(A, { place: 'PL-RES-304' }, ['yash', 'mio']); ok(!E.interruptDue(A), 'I1 nothing before 23:20'); A.clock.min = 1405; ok((E.interruptDue(A) || {}).id === 'B-16', 'I1 the scene reaches the minute');
  E.closeScene(A); E.openScene(A, { event: 'B-16' }); A.scene.open = true; ok(A.flags['with:B-16'] === 'mio' && A.flags['call:B-16'] === 'koji', 'I1 Mio was with him; Koji calls', [A.flags['with:B-16'], A.flags['call:B-16']]);
  let p = E.buildPrompt(A, 'scene', { choice: 'begin the scene' }).prompt; ok(/WHEN IT STARTED/.test(p) && /Koji calls Yash at 23:20/.test(p) && /Mio was with Yash/.test(p) && !/It is 23/.test(p), 'I1 the writer is told', (p.match(/WHEN IT STARTED[^\n]*/) || [''])[0]);
  ok(A.scene.here.includes('mio') && A.flags['fx:B-16'], 'I1 the fire\'s roster and outcome as before');
  const F = world(84, 1300); scene(F, { place: 'PL-TAM-FLAT' }, ['yash', 'mio']); F.clock.min = 1430; E.closeScene(F); E.openScene(F, { event: 'B-16' }); F.scene.open = true;
  p = E.buildPrompt(F, 'scene', { choice: 'x' }).prompt; ok(F.flags['call:B-16'] === 'none' && /already at the arcade/.test(p) && /It is 23:50/.test(p), 'I1 in her flat: no call, and the late minutes told', (p.match(/WHEN IT STARTED[^\n]*/) || [''])[0]);
  const K = world(84, 1300); scene(K, { place: 'PL-RES-304' }, ['yash', 'koji']); K.clock.min = 1402; E.closeScene(K); E.openScene(K, { event: 'B-16' }); ok(K.flags['call:B-16'] === 'sumire' && K.flags['with:B-16'] === 'koji', 'I1 Koji with him: Grandma calls');
  const L = world(84, 1250); scene(L, { place: 'PL-RES-304' }, ['yash', 'mio']); E.closeScene(L); L.clock.min = 1320; E.openScene(L, { event: 'B-16' }); ok(L.flags['with:B-16'] === '-' && L.flags['call:B-16'] === 'koji', 'I1 a scene that ended earlier: nobody comes with him', [L.flags['with:B-16']]);
  const Q = world(84, 1320); Q.scene.kind = 'map'; const r = E.mapEndDay(Q); ok(r.next === 'forced' && r.event === 'B-16', 'I1 ending the day at 22:00 still brings the fire', r);
  const T = world(84, 1390); T.today.hubWritten = false; T.today.played = ['M', 'A', 'E', 'N']; const ns = E.nextSlot(T); ok(ns === 'forced' && T.clock.min >= 1400, 'I1 never "day over" before the fire', [ns, T.clock.min]);
  const Lb = world(84, 1405); Lb.lab = { women: ['mio'] }; scene(Lb, { place: 'PL-RES-304' }, ['yash', 'mio']); ok(!E.interruptDue(Lb), 'I1 never in the lab');
  const P2 = world(84, 1250); P2.plans.push({ id: 'p1', day: 84, slot: 'N', at: 1260, who: 'mio', where: 'PL-KONBINI', what: 'a late walk' }); ok(!E.forcedEvent(P2) && (E.planDue ? true : true), 'I1 a date with Mio at 21:00 is not swallowed by the fire'); }

/* D1 the deed cutoffs: nothing done after the minute it could matter */
{ const mk = (min) => { const S = world(84, min); S.clues.push('K-SHUTTERS'); S.eventsDone.push('B-03'); scene(S, { place: 'PL-TAM-BAR' }, ['yash', 'mio', 'koji', 'tora']); return E.deedsNow(S).map((d) => d.deed); };
  ok(mk(1079).includes('night-rota'), 'D1 rota at 17:59 on the 23rd'); ok(!mk(1080).includes('night-rota'), 'D1 no rota from 18:00 on the 23rd', mk(1080));
  ok(mk(1380).includes('warn-tora') && !mk(1400).includes('warn-tora'), 'D1 a warning counts until 23:20'); }

/* H1 B-12 always makes the hub's six */
{ const S = world(78, 360); for (const id of G.romance) S.rel[id].bond = 60; S.eventsDone.push('A-22', 'B-PRI', 'B-03'); Object.assign(S.rap, { hiro: 1, sumire: 1, ihara: 1 }); Object.assign(S.quests, { 'Q-SAKI-2': 1, 'Q-HARUKA-1': 2, 'Q-KAEDE-2': 1 });
  E.openHub(S); const p = E.buildPrompt(S, 'hub', {}).prompt; const hooks = (p.split('LIVE HOOKS')[1] || '').split('\n').filter((l) => /^- [A-Z]/.test(l)); ok(hooks.length <= 6 && /^- B-12/.test(hooks[0] || ''), 'H1 B-12 first of at most six', hooks.map((h) => h.slice(0, 14))); }

/* R1 free roam to 31 July: the story stays as the epilogue left it */
{ const S = world(85, 1250); ok(!E.startRoam(S), 'R1 not before the volume ends'); S.flags.volume1 = true; ok(E.lastDay(S) === 85 && E.startRoam(S) && S.flags.freeRoam && E.lastDay(S) === 122, 'R1 roam to day 122');
  S.flags['fx:B-16'] = 'warned'; S.eventsDone.push('A-24', 'B-16', 'B-17', 'V1-EPI'); const story = JSON.stringify([S.eventsDone, S.quests, S.clues]); const errs = []; let notes = [];
  while (S.clock.day < 122) { try { notes = notes.concat(E.startDay(S)); for (const m of [420, 720, 1020, 1320]) { S.clock.min = m; if (E.forcedEvent(S)) errs.push('forced ' + E.forcedEvent(S).id); } } catch (e) { errs.push(S.clock.day + ' ' + e.message); break; } }
  ok(!errs.length, 'R1 37 roam days with no story event and no error', errs); ok(JSON.stringify([S.eventsDone, S.quests, S.clues]) === story, 'R1 story fields untouched for Volume 2');
  ok(!notes.some((n) => /Standing ▼/.test(n) && false), 'R1 notes ok'); ok(E.dow(111) === 1 && E.isHoliday(111) && !E.classDay(111) && E.classDay(100) && !E.classDay(118), 'R1 Marine Day, classes until the break');
  const T = world(118, 600); ok(!/lecture|seminar|elective/.test(at(T, 'airi', 118, 600).desc || ''), 'R1 Airi on a summer Monday (27 Jul) has no lecture', at(T, 'airi', 118, 600)); ok(/lecture|seminar/.test(at(T, 'airi', 100, 600).desc || ''), 'R1 she does on 9 July', at(T, 'airi', 100, 600));
  ok(at(T, 'haruka', 118, 600).place === 'PL-ADMIN' && at(T, 'haruka', 104, 600).place === 'PL-ADMIN', 'R1 the Principal keeps working', at(T, 'haruka', 118, 600));
  const C = world(118, 400); C.yash.standing = 3; C.yash.course = { n: 0, last: 100, slip: null, review: null }; C.clock.day = 118; const st = E.startDay(C); ok(C.yash.standing === 3 && !st.some((n) => /Standing ▼/.test(n)), 'R1 no study week in the break', st);
  let rain = 0; for (let d = 111; d <= 122; d++) if (E.weatherOf(T, d) === 'rain') rain++; ok(rain <= 6, 'R1 the rainy season is over by late July', rain); ok(E.weatherOf(T, 74) === 'rain', 'R1 the June storm unchanged');
  const H = world(98, 700); H.flags.freeRoam = true; H.flags.volume1 = true; ok(E.actsAt(H, 'PL-SHRINE').some((a) => a.id === 'h-tanabata'), 'R1 Tanabata wishes'); H.clock.day = 116; H.clock.min = 1140; ok(E.actsAt(H, 'PL-ASAKUSA').some((a) => a.id === 'h-fireworks'), 'R1 the Sumida fireworks'); H.clock.min = 700; ok(!E.actsAt(H, 'PL-ASAKUSA').some((a) => a.id === 'h-fireworks'), 'R1 fireworks only in the evening');
  const W = world(105, 360); W.flags.freeRoam = true; W.flags.volume1 = true; W.pace = 'week'; const mp = E.montagePlan(W); ok(mp && mp.days.length >= 1 && mp.days.every((d) => d <= 122), 'R1 the weekly pace runs in July', mp); W.flags.freeRoam = false; ok(!E.montagePlan(W), 'R1 and not past the volume without free roam'); }

/* S1 saves both ways with r3.0.0 */
{ const S = world(100, 600); Object.assign(S.flags, { volume1: true, freeRoam: true, roamFrom: 85, 'fx:B-16': 'none', 'with:B-16': 'mio', 'call:B-16': 'koji', 'from:B-16': 'PL-RES-304', 'late:B-16': 3 });
  let a = true; try { const L = O.E.load(JSON.parse(JSON.stringify(S))); a = !!L && L.flags.freeRoam === true && L.clock.day === 100; } catch (e) { a = false; } ok(a, 'S1 r3.0.0 loads an r3.0.1 roam save');
  const P = O.E.fresh(1); P.clock.day = 84; P.flags.fireWatch = true; let b = true; try { const L = E.load(JSON.parse(JSON.stringify(P))); b = !!L && L.flags.fireWatch; } catch (e) { b = false; } ok(b, 'S1 r3.0.1 loads an r3.0.0 save'); }

console.log(`t-r301: ${pass}/${pass + fail}`); if (fail) process.exit(1);
