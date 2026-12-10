/* r5.2 free time is the What now card: every row is a fact the page owns (a due story scene, his class, a plan, where each woman will be, a favour),
   a tap travels, waits if it must and opens the scene; class mornings are a choice; idle activities are gone; group nights still work.
   Zero model calls.  node qa/t-r520.js [engine.cjs] */
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key() {}, length: 0 };
const path = require('path');
const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const mk = (day, min, seed = 'r520') => { const S = E.fresh(1); S.seed = seed; S.clock.day = day; S.clock.min = min; S.today.day = day; S.today.freeOpen = true; S.mapOn = true; return S; };
const meet = (S, id, o = {}) => Object.assign(S.rel[id], { met: true, status: 'active', metDay: 1, lastSeen: S.clock.day }, o);
const rows = (S, k) => E.whatNow(S).filter((r) => !k || r.k === k);

/* C1 class mornings are a choice: a class with a woman he knows is a scene, lectures just pass; none before term or in the summer break */
{ ok(E.dow(13) === 1 && E.dow(14) === 2 && E.dow(16) === 4 && E.dow(17) === 5, 'C1 calendar: 13 Apr Mon, 14 Tue, 16 Thu, 17 Fri');
  const S = mk(13, 480); meet(S, 'akari'); const c = rows(S, 'class')[0];
  ok(c && c.place === 'PL-ECON1' && c.who.includes('akari') && c.at === 540 && /seminar/.test(c.title), 'C1 Monday: Fujisawa-sensei\'s seminar at 09:00 with her', c);
  const r = E.act(S, { type: 'class' }); ok(r.ok && r.open && /^CLASS: /.test(r.open.note) && S.scene.place === 'PL-ECON1' && S.scene.here.includes('akari') && S.clock.min === 540 && !S.mapOn, 'C1 taking it opens the class scene at 09:00 (one writer turn, the engine\'s note)', [r, S.scene.here, S.clock.min]);
  const T = mk(14, 480); meet(T, 'akari'); const l = rows(T, 'class')[0]; ok(l && !l.place && l.title === 'Lectures', 'C1 Tuesday: lectures', l);
  const r2 = E.act(T, { type: 'class' }); ok(r2.ok && !r2.open && T.clock.min === 720 && T.today.notes.some((n) => /lectures/.test(n)), 'C1 lectures pass the morning with no call', [r2, T.clock.min]);
  const F = mk(17, 480); meet(F, 'akari'); meet(F, 'airi'); const e = rows(F, 'class')[0]; ok(e && e.at === 630 && e.who.includes('airi') && e.who.includes('akari'), 'C1 Friday: the elective at 10:30 with Airi and her teacher', e);
  ok(!rows(F, 'her').some((x) => x.who === 'airi' || x.who === 'akari'), 'C1 the women in his class are not listed twice');
  const late = mk(13, 600); meet(late, 'akari'); ok(!rows(late, 'class').length, 'C1 not offered once the class has started');
  ok(!rows(mk(3, 480), 'class').length && !rows(mk(118, 480), 'class').length && !rows(mk(13, 800), 'class').length, 'C1 no class before term, in the summer break, or in the afternoon');
  const N = mk(13, 360); meet(N, 'akari'); ok(E.nextSlot(Object.assign(N, { today: Object.assign(N.today, { freeOpen: false, played: [] }) })) !== 'dayEnd' && E.slotOf(N.clock.min) === 'M', 'C1 nextSlot no longer skips a class morning', [E.hhmm(N.clock.min)]); }

/* N1 the card: story first, then class and plan, then the women (soonest first, the ones he can't reach last), then favours */
{ const S = mk(3, 360); meet(S, 'airi', { bond: 20 }); const R = E.whatNow(S); const ks = R.map((r) => r.k);
  ok(ks[0] === 'story' && ks.lastIndexOf('story') < ks.indexOf('her'), 'N1 story rows come first', ks);
  const st = R.find((r) => r.id === 'A-06'); ok(st && st.at === 480, 'N1 the Tamayura scene is offered from 08:00 (the café\'s hours), not hidden until he wanders in', st);
  const her = R.filter((r) => r.k === 'her'); ok(her.every((r, i) => i === 0 || !!r.why >= !!her[i - 1].why), 'N1 women he can reach come before the ones he can\'t', her);
  const r = E.act(S, { type: 'story', id: 'A-06' }); ok(r.ok && r.event === 'A-06' && S.clock.min === 480 && S.scene.place === 'PL-TAM-CAFE', 'N1 one tap: travel, wait for opening, the scene', [r, E.hhmm(S.clock.min)]);
  ok(!E.act(mk(3, 360), { type: 'story', id: 'A-07' }).ok, 'N1 a scene that is not due now cannot be taken'); }

/* N2 meeting her: the row is where her own day puts her when he gets there; a tap opens the scene with the engine's note */
{ let found = null; for (let day = 9; day <= 30 && !found; day++) for (const m of [600, 900, 1200]) { const S = mk(day, m); meet(S, 'mio', { bond: 20 }); const r = rows(S, 'her').find((x) => x.who === 'mio' && !x.why); if (r) { found = { S, r }; break; } }
  ok(!!found, 'N2 Mio can be found on the card within three weeks');
  if (found) { const { S, r } = found; ok(E.where('mio', S.clock.day, r.at, S).place === r.place, 'N2 she is there at the minute he arrives', r);
    const res = E.act(S, { type: 'meet', who: 'mio' }); ok(res.ok && res.open && /^OPENED BY THE PLAYER: /.test(res.open.note) && S.scene.here.includes('mio') && S.scene.place === r.place && S.clock.min === r.at, 'N2 the scene opens with her at that place and time', [res, S.scene.here, E.hhmm(S.clock.min)]); }
  const H = mk(20, 1300); meet(H, 'mio', { bond: 20 }); ok(rows(H, 'her').filter((x) => x.who === 'mio').every((x) => !x.place || !E.homeShut(H, x.place, [])), 'N2 never at a home he does not know');
  const X = mk(20, 900); ok(!rows(X, 'her').length, 'N2 only women he has met'); }

/* N3 skip and end the day: the slot moves on; the night ends the day */
{ const S = mk(14, 800); const r = E.act(S, { type: 'skip' }); ok(r.ok && S.clock.min === G.cal.slots.E[0] && r.next === 'map', 'N3 skip goes to the evening', [r, S.clock.min]);
  const T = mk(14, 1300); const n = E.act(T, { type: 'skip' }); ok(n.ok && n.next === 'sleep', 'N3 skipping the night ends the day', n); }

/* N4 a plan is a row: it waits for the meeting time and opens the scene with everyone in it */
{ const S = mk(12, 700); meet(S, 'airi', { bond: 30 }); const pl = E.propose(S, { who: ['airi'], day: 12, slot: 'A', where: 'PL-COOP', at: 780 }, 'player');
  ok(pl.ok, 'N4 plan made', pl); S.clock.min = 760; const row = rows(S, 'plan')[0]; ok(row && row.who[0] === 'airi', 'N4 the plan is on the card', row);
  const r = E.act(S, { type: 'keep' }); ok(r.ok && r.open && /^PLAN: /.test(r.open.note) && S.scene.here.includes('airi') && S.clock.min >= 780, 'N4 keeping it opens the scene at the meeting time', [r, E.hhmm(S.clock.min)]); }

/* N5 idle activities are gone; favours stay (the person there, once a fortnight, up to friendly) */
{ ok(!('acts' in G.world) && G.world.favours.every((f) => G.chars[f.favour] && f.lines.length), 'N5 no idle activities; favours only');
  ok(G.happenings.every((h) => !('act' in h)), 'N5 happenings are things in the world, not chores');
  let found = null; for (let day = 9; day <= 20 && !found; day++) for (const m of [480, 900, 1200, 1320]) { const S = mk(day, m); S.rap.genda = 1; S.rap.raghav = 1; const f = rows(S, 'favour')[0]; if (f) { found = { S, f }; break; } }
  ok(!!found, 'N5 a favour turns up on the card');
  if (found) { const { S, f } = found; const fav = G.world.favours.find((x) => x.id === f.id); const rid = G.chars[fav.favour].of || fav.favour; const was = S.rap[rid];
    const r = E.act(S, { type: 'favour', id: f.id }); ok(r.ok && !r.open && S.rap[rid] === was + 1 && S.flags['fav:' + rid] === S.clock.day, 'N5 a favour lifts rapport with no call', [r, was, S.rap[rid]]);
    ok(!rows(S, 'favour').some((x) => x.id === f.id), 'N5 not offered again for a fortnight'); } }

/* N6 group nights still work after the epilogue: a night together is an invite, then the plan row opens it with all of them */
{ const pk = (a, b) => (G.pairs[a + '|' + b] ? a + '|' + b : b + '|' + a); let got = null;
  for (let day = 100; day <= 110 && !got; day++) for (const [a, b] of [['mio', 'kaede'], ['airi', 'akari'], ['saki', 'mio'], ['airi', 'saki']]) { const S = mk(day, 1260); for (const id of G.romance) meet(S, id, { bond: 90, alone: true, prot: 'condoms' }); S.flags.volume1 = true; S.flags.freeRoam = true; S.arc = 'B'; S.yash.purse = 60000;
    S.bond[pk(a, b)] = 3; S.pairX[pk(a, b)] = 0; const c = E.inviteCheck(S, { who: [a, b], where: 'PL-HOTEL', together: true }); if (c.ok && c.group) { got = { S, w: [a, b] }; break; } }
  ok(!!got, 'N6 a night together can be invited in free roam');
  if (got) { const { S, w } = got; const r = E.act(S, { type: 'invite', who: w, where: 'PL-HOTEL', together: true }); ok(r.ok, 'N6 invited', r); const p = S.plans[0]; if (p && p.at) S.clock.min = Math.max(S.clock.min, p.at - 30);
    const row = rows(S, 'plan')[0]; ok(row && w.every((x) => row.who.includes(x)), 'N6 the night is a plan row', [row, S.plans]); const k = E.act(S, { type: 'keep' }); ok(k.ok && k.open && w.every((x) => S.scene.here.includes(x)) && S.today.grpWith.length === 2, 'N6 both are in the scene, and it is a night together', [k, S.scene.here, S.today.grpWith]); } }

/* N7 the lab has no card rows from the story world */
{ const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); ok(!E.storyNow(L).length && !E.classNow(L), 'N7 no story or class rows in the lab'); }

console.log(`t-r520: ${pass}/${pass + fail}`); if (fail) process.exit(1);
