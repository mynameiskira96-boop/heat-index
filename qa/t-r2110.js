/* r2.11.0 "Living World" + Day-3 fixes: module tests on the engine (node qa/t-r2110.js <engine.js> [trail.json]) */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const { E, GAME: G } = require(require('path').resolve(process.argv[2] || 'dist/engine.cjs'));
const trail = process.argv[3] ? require(process.argv[3]) : null;
let pass = 0, fail = 0; const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log('  FAIL', name, extra !== undefined ? JSON.stringify(extra).slice(0, 300) : ''); } };
const newS = (seed = 'qa') => { const S = E.fresh(1); E.bondInit(S); S.seed = seed; return S; };
const ids = [...new Set([...Object.keys(G.life), ...Object.keys(G.routine), ...Object.keys(G.lifeBase)])];

/* L1 every person has an answer every 10 minutes for two weeks; never a child or antagonist on the map; a place on the map is open (staff lines aside) */
{ const S = newS(); let unknown = 0, onMapKid = 0, closed = []; for (let d = 6; d <= 19; d++) for (const id of ids) for (let m = 360; m < 1800; m += 10) { const w = E.where(id, d, m, S); const c = G.chars[id] || {};
    if (!w.desc && !(G.lifeUntil[id] && d >= G.lifeUntil[id])) unknown++;
    if (w.place && (c.role === 'minor' || c.role === 'antagonist')) onMapKid++;
    if (w.place && !E.placeOpen(w.place, d, m % 1440)) { const r = E.lifeAt(S, id, d, m < 360 ? m + 1440 : m); if (!(r && r.staff)) closed.push([id, d, m, w.place]); } }
  ok(unknown === 0, 'L1 nobody is ever unknown', unknown); ok(onMapKid === 0, 'L1 no child or antagonist on the map'); ok(closed.length === 0, 'L1 nobody at a closed place', closed.slice(0, 5)); }
/* L2 the women sleep, and their week varies (more than three distinct day patterns for each core woman over two weeks; Kaede at least two) */
{ const S = newS(); for (const id of G.romance) { const sigs = new Set(); let asleep = false; for (let d = 6; d <= 19; d++) { let sig = ''; for (let m = 360; m < 1800; m += 30) { const w = E.where(id, d, m, S); sig += (w.place || '-') + '|'; if (/asleep/.test(w.desc)) asleep = true; } sigs.add(sig); }
    ok(asleep, 'L2 ' + id + ' sleeps'); ok(sigs.size >= ({ kaede: 2, haruka: 2, mio: 3 }[id] || 4), 'L2 ' + id + ' has a varied week', sigs.size); /* Mio works six identical days by canon; her variety is Tuesday and her outings */ } }
/* L3 canon anchors hold (files 12–17, 21 §3) */
{ const S = newS(); const at = (id, d, hm) => E.where(id, d, hm, S);
  ok(at('mio', 7, 600).place === null && /Tuesday/.test(at('mio', 7, 600).desc), 'L3 Mio is off on Tuesday morning');
  ok(at('mio', 6, 600).place === 'PL-TAM-CAFE', 'L3 Mio works the café Monday 10:00'); ok(at('mio', 6, 1260).place === 'PL-TAM-BAR', 'L3 Mio at the bar Monday 21:00');
  ok(at('akari', 9, 1230).place === 'PL-TAM-BAR', 'L3 Akari at Tamayura Thursday 20:30', at('akari', 9, 1230)); ok(at('akari', 6, 600).place === 'PL-ECON1', 'L3 Akari teaches Monday morning');
  ok(at('airi', 12, 720).place === 'PL-NAK', 'L3 Airi at the ryokan on Sunday'); ok(at('kaede', 12, 720).place === 'PL-NAK', 'L3 Kaede at the ryokan on Sunday');
  ok(at('saki', 6, 420).place === 'PL-TRACK', 'L3 Saki at the track 07:00'); ok(at('saki', 6, 1020).place === 'PL-TRACK', 'L3 Saki at practice 17:00');
  ok(at('haruka', 6, 660).place === 'PL-ADMIN', 'L3 Haruka in the Tower'); ok(/school/.test(at('rin', 6, 600).desc) && at('rin', 6, 600).place === null, 'L3 Rin at school, off the map'); }
/* L4 travel between places: Akari leaves Jimbocho at 20:00 and is on the way to Tamayura for a while */
{ const S = newS(); const w = E.where('saki', 6, 512, S); ok(w.place === null && /on the way/.test(w.desc), 'L4 travel shows as on the way', w); ok(E.where('saki', 6, 520, S).place === 'PL-COOP', 'L4 then she is there'); ok(E.travelMins('PL-JIMBOCHO', 'PL-TAM-BAR') > 15, 'L4 a cross-town trip takes time'); ok(E.travelMins('PL-LIB', 'PL-COOP') <= 5, 'L4 inside the campus is a short walk'); }
/* S1 the week's outings: women with friends and with each other by bond; both are where the outing says; nobody double-booked; places open */
{ const S = newS(); S.clock.day = 6; S.clock.min = 360; E.socialWeek(S); const it = S.social.items; ok(it.length >= 4, 'S1 outings planned', it.length);
  ok(it.some((x) => x.who.includes('mio') && x.who.includes('kaede')), 'S1 Mio and Kaede (bond 3) meet this week', it.map((x) => x.who.join('+')));
  ok(!it.some((x) => x.who.includes('airi') && x.who.includes('mio')), 'S1 Airi and Mio (the rift) do not');
  for (const x of it) { const mid = Math.floor((x.from + x.to) / 2); for (const id of x.who) { const w = E.where(id, x.day, mid, S); ok(w.place === x.place || /on the way/.test(w.desc), 'S1 ' + id + ' is at the outing', [x, w]); }
    ok(E.placeOpen(x.place, x.day, x.from % 1440), 'S1 outing place open', x);
    ok(!it.some((y) => y !== x && y.day === x.day && y.who.some((w) => x.who.includes(w)) && y.from < x.to && x.from < y.to), 'S1 nobody in two outings at once', x); }
  const seed2 = JSON.stringify(S.social); S.social = null; E.socialWeek(S); ok(JSON.stringify(S.social) === seed2, 'S1 the same seed gives the same week');
  /* a plan with Yash wins */ const mk = it.find((x) => x.who.includes('mio')); if (mk) { S.plans.push({ id: 't1', who: 'mio', day: mk.day, at: mk.from, slot: 'A', where: 'PL-TAM-CAFE' }); ok(!E.socialItems(S).includes(mk), 'S1 a plan with Yash calls the outing off'); S.plans.pop(); }
  /* a bond grown on the page brings new outings next week */ const S2 = newS(); S2.clock.day = 13; S2.bond['airi|saki'] = 4; E.socialWeek(S2); ok(S2.social.items.some((x) => x.who.includes('airi') && x.who.includes('saki')), 'S1 a closer pair meets', S2.social.items.map((x) => x.who.join('+'))); }
/* D1 Day-3 trail: Friday 06:00, Airi met. She is not on the map; the hub may not send him to find her; at 10:30 she is in Econ 1 */
{ const S = newS(); S.clock.day = 3; S.clock.min = 360; S.rel.airi.met = true; const r = E.reachable(S).find((x) => x.id === 'airi');
  ok(r && r.place === null && r.next && r.next.place, 'D1 Airi off the map at 06:00 with a next place', r);
  const menu = { opts: [{ text: '[Romance] Head to the lecture hall and find Airi', tag: 'Romance', go: 'PL-ECON1' }, { text: '[Slice] Make chai', tag: 'Slice', go: 'PL-RES-KITCH' }] };
  const P1 = { menu }; E.checkHubOptions(S, P1); const kept = P1.menu.opts; const res = kept; ok(!kept.some((o) => /find Airi/.test(o.text)), 'D1 "find Airi" dropped at 06:00', res);
  S.clock.min = 640; const m2 = { opts: [{ text: '[Romance] Find Airi at Econ 1', tag: 'Romance', go: 'PL-ECON1' }, { text: '[Slice] Make chai', tag: 'Slice', go: 'PL-RES-KITCH' }] }; const P2 = { menu: m2 }; E.checkHubOptions(S, P2); const k2 = P2.menu.opts; const r2 = k2;
  ok(E.where('airi', 3, 640, S).place === 'PL-ECON1', 'D1 Friday 10:40 Airi is in Econ 1 (the elective)'); ok(k2.some((o) => /Airi/.test(o.text)), 'D1 kept when she is there', r2); }
/* D2 roster and writer notes: the trail's turns, with Airi absent */
if (trail) { const S = newS(); S.clock.day = 3; S.clock.min = 400; S.rel.airi.met = true; E.openScene(S, { place: 'PL-ECON1' }); S.scene.here = ['yash'];
  const rep4 = trail.entries.find((e) => e.reply && /Yash steps to the corner himself/.test(e.reply)); const rep5 = trail.entries.find((e) => e.reply && /\{airi:/.test(e.reply));
  for (const [nm, e] of [['meta', rep4], ['airi', rep5]]) { if (!e) { ok(false, 'D2 trail turn found ' + nm); continue; } const P = E.parseReply(e.reply); const out = E.applyReply(S, P, 'scene', {}); const prose = P.prose;
    ok(!/\{airi:/.test(prose), 'D2 ' + nm + ': no line for Airi while she is absent'); ok(!/\|\s*Airi\b/.test(prose.replace(/^.*\{(?!npc).*$/mg, '')) || !/\{npc[^}]*\}\s*Airi\s*\|/.test(prose), 'D2 ' + nm + ': no passer-by named Airi');
    ok(!/Yash steps to the corner himself/.test(prose), 'D2 ' + nm + ': the writer note is gone'); } }
/* P1 phone: the family's morning message comes at 10:30, never before the clock */
{ const S = newS(); S.clock.day = 4; S.clock.min = 360; const th = E.chatThread(S, G.chat.family); const before = th.m.length; let hit = 0;
  for (let k = 0; k < 12 && !hit; k++) { S.seed = 'seed' + k; S.clock.day = 4 + k; S.clock.min = 360; const n0 = th.m.length; E.timePasses(S, 360, { notes: [] }, {}); ok(th.m.length === n0, 'P1 nothing at 06:00'); S.clock.min = 700; E.timePasses(S, 600, { notes: [] }, {}); if (th.m.length > n0) { hit++; const m = th.m[th.m.length - 1]; ok(m.min === 630 && m.d === S.clock.day, 'P1 stamped 10:30 today', m); } }
  ok(hit > 0, 'P1 a family message arrives on some mornings'); }
/* T1 time per turn: the writer's @TIME, clamped; default 10 */
{ const S = newS(); S.scene.place = 'PL-ECON1'; ok(E.turnMinutes(S, 'scene', 'PL-ECON1', false, 4) === 4, 'T1 @TIME 4 is four minutes'); ok(E.turnMinutes(S, 'scene', 'PL-ECON1', false, null) >= 10, 'T1 default 10'); }
/* K1 adults nearby: no "nothing beyond a kiss" refusal; a child still refuses */
{ const S = newS(); S.rel.airi.met = true; E.openScene(S, { place: 'PL-LIB' }); S.scene.here = ['yash', 'airi', 'miyu']; const lines = [{ kind: 'narr', words: 'Under the table, out of Miyu’s sight, you slide your hand up her thigh and she bites her lip.' }];
  const f = E.guardFails(S, lines, { women: ['airi'], act: true, strict: true }) || [];
  ok(!f.some((x) => /others present/.test(x)), 'K1 an adult nearby is not a refusal', f);
  S.scene.here = ['yash', 'haruka', 'rin']; const f2 = E.guardFails(S, lines, { women: ['haruka'], act: true, strict: true }) || []; ok(f2.some((x) => /SC-02/.test(x)), 'K1 a child here still refuses', f2); }
/* V1 the save stays additive: a new save round-trips; the old page's fresh save loads */
{ const S = newS(); S.clock.day = 6; E.socialWeek(S); const j = JSON.parse(JSON.stringify(S)); const L = E.load ? E.load(j) : j; ok(L && L.social && L.social.items.length === S.social.items.length, 'V1 outings survive save and load'); }
console.log(`t-r2110: ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);

