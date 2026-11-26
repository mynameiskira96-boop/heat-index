// node qa/t-qa281.js <page.html>: r2.8.1 QA pass. Each block is a defect found in r2.8.0, reproduced, then fixed.
// Loads the page's game data and engine headless (no DOM, no model), as t-world.js does.
const fs = require('fs'); const vm = require('vm');
const page = process.argv[2]; if (!page) { console.error('usage: node qa/t-qa281.js <page.html>'); process.exit(2); }
const h = fs.readFileSync(page, 'utf8'); const js = h.slice(h.lastIndexOf('<script>') + 8, h.lastIndexOf('</script>'));
const cut = js.indexOf('\n})();\n', js.indexOf('\nconst E = (() => {')) + 7; const box = { console, Date, Math, JSON, crypto: require('crypto').webcrypto, TextEncoder, TextDecoder };
vm.createContext(box); vm.runInContext(js.slice(0, cut) + '\nthis.GAME = GAME; this.E = E;', box); const { GAME: G, E } = box; // js (the page script) is searched for UI words
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
function mapDay(day, min, place) { const S = E.fresh(1, {}); S.clock.day = day; S.clock.min = min; S.today.day = day; S.today.hubWritten = true; S.scene.place = place || 'PL-RES-304'; S.yash.knack = 'heart'; S.yash.purse = 50000; return S; }

// QA-01 (EN-06): "End the day" or sleeping early skipped a fixed point later the same day (Foundation Tea, The Lane, the Principal's Tea)
for (const [id, d, at] of [['A-09b', 10, 600], ['A-15', 18, 540], ['A-19', 22, 420]]) {
  const S = mapDay(d, at, 'PL-LIB'); const r = E.mapEndDay(S); const ev = G.events.find((e) => e.id === id);
  ok(r.ok && r.next === 'forced' && r.event === id, `End the day on day ${d} at ${E.hhmm(at)} plays ${id} first (got ${r.next} ${r.event})`);
  ok(S.clock.min >= G.cal.slots[ev.slot][0], id + ': the clock moves to its slot');
  const T = mapDay(d, at, 'PL-RES-304'); T.yash.energy = 0; const s = E.mapAct(T, 'sleep'); ok(s.ok && s.next === 'forced' && s.event === id, `exhausted sleep on day ${d} plays ${id} first`);
}
{ const S = mapDay(11, 600, 'PL-LIB'); const r = E.mapEndDay(S); ok(r.next === 'sleep', 'a day with no fixed point left still ends'); }
{ const S = mapDay(10, 600, 'PL-LIB'); S.eventsDone.push('A-09b'); ok(E.mapEndDay(S).next === 'sleep', 'a fixed point already played does not come back'); }
{ const S = mapDay(30, 1300, 'PL-RES-304'); const r = E.mapEndDay(S); ok(r.next === 'forced' && r.event === 'A-24', 'the arc handoff still comes first'); }

// QA-02: "Read a novel" gave +1 energy every hour with no limit, so energy (and "too tired") meant nothing
{ const S = mapDay(8, 840, 'PL-RES-304'); S.yash.energy = 0; S.today.meals = 3; const r1 = E.mapAct(S, 'read'); const r2 = E.mapAct(S, 'read');
  ok(r1.ok && !r2.ok && S.yash.energy === 1, 'reading restores energy once a day (' + S.yash.energy + ')'); }
for (const a of G.world.acts) if (a.energy > 0 && !a.meal && !a.favour && a.id !== 'wait') ok(a.once, 'every calm act that restores energy is once a day: ' + a.id);

// QA-03: a late act showed "past midnight: Late" but hid the late-evening energy cost it also applied
{ const S = mapDay(8, 1350, 'PL-RES-304'); S.yash.energy = 4; const v = E.actsAt(S, 'PL-RES-304').find((a) => a.id === 'study');
  ok(v.parts.some((p) => /Late/.test(p.t)) && v.parts.some((p) => /−1 energy/.test(p.t) && p.k === 'warn'), 'study at 22:30 shows Late and the night energy cost: ' + v.parts.map((p) => p.t).join(', '));
  S.today.meals = 3; E.mapAct(S, 'study'); const e = S.yash.energy; E.mapEndDay(S); ok(e === 2 && S.today.late, 'and applies both (energy ' + e + ', late at bedtime ' + S.today.late + ')'); }

// QA-04 (SC-07): a sentence of hers that is only a stop did not stop anything; "Don't stop" must stay a yes
{ const L = (q) => [{ kind: 'speech', who: 'airi', words: q, action: '', raw: q }]; const S = E.fresh(1); Object.assign(S.scene, { here: ['airi'] });
  for (const q of ['Stop.', 'No, stop.', 'No. Stop!', 'No, don\'t.', 'Don\'t. Stop.', 'Wait, stop.', 'I can\'t do this.', 'I don\'t want to.', 'Yes. Stop.', 'Please stop.', 'Stop it.', 'No—stop.'])
    ok(E.consentScan(S, L(q), 'airi').stop, 'a stop: ' + q);
  for (const q of ['Don\'t stop.', 'Don\'t you dare stop.', 'Don\'t—don\'t stop—', 'Stop teasing me and kiss me.', 'I don\'t want to stop.', 'Never stop.', 'Can\'t stop thinking about you.', 'No one has ever done that.'])
    ok(!E.consentScan(S, L(q), 'airi').stop, 'not a stop: ' + q);
  ok(!E.consentScan(S, [{ kind: 'speech', who: 'yash', words: 'Stop.', action: '', raw: 'Stop.' }], 'airi').stop, 'only her own words count'); }

// QA-05: the week's "Time with someone" focus promised a Trust/Respect/Desire step and "never how far things go"; since r2.5.0 it adds Bond +3 (which is the ceiling)
{ const S = E.fresh(1, {}); S.clock.day = 40; S.today.day = 40; S.arc = 'B'; S.rel.airi.met = true; S.rel.airi.status = 'active'; E.bondInit(S); S.rel.airi.bond = 30;
  const n = E.applyFocus(S, { k: 'companion', who: 'airi', stat: 'R' }); ok(n && S.rel.airi.bond === 33, 'companion focus = Bond +3 (' + S.rel.airi.bond + ')');
  ok(/Bond \+3/.test(G.ui ? JSON.stringify(G.ui) : js), 'the focus text says Bond +3');
  const T = E.fresh(1, {}); T.clock.day = 40; T.arc = 'B'; T.rel.mio.met = true; T.rel.mio.status = 'active'; E.bondInit(T); T.rel.mio.bond = E.arcCap(T);
  ok(!E.companionOK(T, 'mio', 40), 'not offered once Bond is at the arc cap (it would do nothing)'); }

// Owner decisions of 2026-11-26 (QA-r2.8.1 §5)
const W = G.world;
// D-2: meals stop hunger but give no energy
for (const a of W.acts) if (a.meal) ok(!a.energy, 'a meal gives no energy: ' + a.id);
{ const S = mapDay(8, 600, 'PL-KONBINI'); S.yash.energy = 3; const v = E.actsAt(S, 'PL-KONBINI').find((a) => a.id === 'konbini'); E.mapAct(S, 'konbini');
  ok(S.yash.energy === 3 && S.today.meals === 1 && !v.parts.some((p) => /energy/.test(p.t)), 'konbini: a meal, energy unchanged, no energy pill'); }
// D-3: at most pay.perWeek shifts in any 7 days, map and week focus alike; the button says why
{ const S = mapDay(8, 600, 'PL-TAM-CAFE'); S.flags.tamWorked = true; S.yash.shiftDays = [3, 5, 6];
  const v = E.actsAt(S, 'PL-TAM-CAFE').find((a) => a.id === 'cash'); ok(v && /shifts this week/.test(v.why), 'fourth shift in 7 days blocked: ' + (v && v.why));
  ok(!E.mapAct(S, 'cash').ok, 'and the engine refuses it'); ok(!E.focusOptions(S, 8).find((o) => o.k === 'cash').ok, 'the week focus shift too');
  S.clock.day = 10; S.today = Object.assign({}, S.today, { day: 10, acts: {} }); const r = E.mapAct(S, 'cash'); ok(r.ok, 'day 3 has left the window: a shift again');
  S.clock.min = 600; const w = E.actsAt(S, 'PL-TAM-CAFE').find((a) => a.id === 'meals'); ok(w && w.why === 'Worked today.', 'still one a day (' + (w && w.why) + ')'); }
{ const S = mapDay(8, 600, 'PL-TAM-CAFE'); S.flags.tamWorked = true; const v = E.actsAt(S, 'PL-TAM-CAFE').find((a) => a.id === 'cash'); ok(v.parts.some((p) => p.t === 'shift 1/3 this week'), 'the count shows on the button'); }
{ ok(Array.isArray(E.fresh(1).yash.shiftDays), 'new saves carry shiftDays'); const T = mapDay(8, 600, 'PL-TAM-CAFE'); T.flags.tamWorked = true; delete T.yash.shiftDays;
  const v = E.actsAt(T, 'PL-TAM-CAFE').find((a) => a.id === 'cash'); ok(!v.why && v.parts.some((p) => p.t === 'shift 1/3 this week'), 'an older save without the field: no shifts counted yet'); ok(E.mapAct(T, 'cash').ok && (T.yash.shiftDays || []).length === 1, 'and the field starts on its first shift'); }
// D-4: the Standing rise from coursework comes at most once a week, shared with the Study focus
{ const S = mapDay(20, 600, 'PL-RES-304'); S.yash.standing = 2; S.yash.studyDay = 18; S.yash.course = { n: 2, last: 19, slip: null, review: null }; S.today.meals = 3;
  const v = E.actsAt(S, 'PL-RES-304').find((a) => a.id === 'study'); ok(v.parts.some((p) => /Coursework 3\/3 · ▲ in 5d/.test(p.t)), 'a rise 2 days after the last waits, and says so: ' + v.parts.map((p) => p.t).join(', '));
  E.mapAct(S, 'study'); ok(S.yash.standing === 2 && S.yash.course.n === 3, 'Standing unchanged, the points kept');
  for (const d of [21, 22, 23, 24]) { S.clock.day = d; S.today = Object.assign({}, S.today, { day: d, acts: {}, meals: 3 }); S.clock.min = 600; S.yash.energy = 5; E.mapAct(S, 'study'); }
  ok(S.yash.standing === 2, 'no rise before 7 days (' + S.yash.standing + ')'); S.clock.day = 25; S.today = Object.assign({}, S.today, { day: 25, acts: {}, meals: 3 }); S.clock.min = 600; S.yash.energy = 5; E.mapAct(S, 'study');
  ok(S.yash.standing === 3 && S.yash.studyDay === 25 && S.yash.course.n === 0, 'the rise comes on day 7 (' + S.yash.standing + ')');
  ok(!E.focusOptions(S, 26).find((o) => o.k === 'study').ok, 'and the Study focus shares the week'); }
// D-5: the Family focus is Heart practice
{ const S = E.fresh(1, {}); S.clock.day = 40; S.today.day = 40; S.yash.energy = 5; const t0 = S.yash.ticks.heart || 0; const n = E.applyFocus(S, { k: 'family' });
  ok(n && /Heart/.test(n) && (S.yash.ticks.heart || 0) > t0, 'family focus practises Heart: ' + n); }
// D-1: Akari's home can hold intimacy; protection is never assumed in the lab
{ const p = G.places['PL-AKARI-HOME']; ok(!p.noIntimate && p.privacy, "Akari's home is an ordinary private home"); }
{ const S = E.labState({ women: ['airi'], stage: 'spark', place: 'PL-AIRI-1K', time: 'E' }); ok(S.rel.airi.prot === 'none', 'lab "before the first kiss": no protection assumed (' + S.rel.airi.prot + ')');
  const T = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-TAM-FLAT', time: 'N' }); ok(T.rel.mio.prot === 'condoms', 'lab "deep in it": condoms, never agreed-internal by setup (' + T.rel.mio.prot + ')'); }

console.log(`t-qa281: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
