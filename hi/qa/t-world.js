// node qa/t-world.js <page.html>: r2.8.0 "every number counts". Loads the page's game data and engine headless (no DOM, no model),
// then checks that every map activity does exactly what its button shows, and that energy, meals, study and strengths feed each other.
const fs = require('fs'); const vm = require('vm');
const page = process.argv[2]; if (!page) { console.error('usage: node qa/t-world.js <page.html>'); process.exit(2); }
const h = fs.readFileSync(page, 'utf8'); const js = h.slice(h.lastIndexOf('<script>') + 8, h.lastIndexOf('</script>'));
const cut = js.indexOf('\n})();\n', js.indexOf('\nconst E = (() => {')) + 7; const box = { console, Date, Math, JSON, crypto: require('crypto').webcrypto, TextEncoder, TextDecoder };
vm.createContext(box); vm.runInContext(js.slice(0, cut) + '\nthis.GAME = GAME; this.E = E;', box); const { GAME: G, E } = box;
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; if (fail < 40) console.log('FAIL', m); } };
const W = G.world; const ids = new Set(W.acts.map((a) => a.id));
function game(day, min, place) { const S = E.fresh(1, {}); S.clock.day = day; S.clock.min = min; S.scene.place = place; S.today.day = day; S.today.hubWritten = true; S.yash.knack = 'heart'; S.yash.purse = 50000; return S; }
const day = 8; // a Wednesday in term

// 1. removed acts are gone; new ones exist
for (const x of ['laundry', 'tofu']) ok(!ids.has(x), 'removed ' + x);
for (const x of ['read', 'call', 'wish']) ok(ids.has(x), 'new ' + x);

// 2. every act's button = what it does (pills before, state after), over many times and places
let checked = 0;
for (const a of W.acts) { if (a.effect === 'sleep' || a.id === 'wait') continue; const places = a.at === 'any' ? ['PL-RES-304'] : a.at;
  for (const pl of places) for (let m = 360; m < 1500; m += 30) for (const en of [0, 1, 2, 5]) {
    const S = game(day, m, pl); S.yash.energy = en; if (a.favour) { /* favours need the person there */ }
    const av = E.actsAt(S, pl).find((x) => x.id === a.id); if (!av || av.why) continue; checked++;
    const before = JSON.parse(JSON.stringify(S.yash)); const meals0 = S.today.meals || 0; const parts = av.parts.map((p) => p.t + (p.why ? '|' + p.why : ''));
    const r = E.mapAct(S, a.id); ok(r.ok, 'act ok ' + a.id + ' ' + pl + ' ' + m);
    const apt = /^train:/.test(a.effect || '') ? a.effect.slice(6) : a.favour ? W.favourPractice : null;
    if (apt && before.apt[apt] < G.strength.max) { const moved = S.yash.apt[apt] !== before.apt[apt] || (S.yash.ticks[apt] || 0) !== (before.ticks[apt] || 0);
      const shownZero = parts.some((p) => p.startsWith(apt[0].toUpperCase() + apt.slice(1) + ' +0'));
      ok(moved === !shownZero, `practice shown=${!shownZero} moved=${moved} ${a.id} e${en}`); if (en < W.learnFrom) ok(!moved, 'tired: no practice ' + a.id); }
    if (a.yen) ok(parts.includes('¥' + a.yen.toLocaleString('en')), 'cost shown ' + a.id);
    if (a.meal) ok((S.today.meals || 0) === meals0 + 1, 'meal counted ' + a.id);
    if (a.effect === 'study') { const shown = parts.find((p) => /Coursework|Standing/.test(p)); ok(!!shown, 'study shown'); const c = S.yash.course; ok(c.last === day, 'study recorded'); }
  } }
ok(checked > 200, 'acts exercised: ' + checked);

// 3. study: one session a day; three sessions = Standing +1; a week without = −1; 0 = review
{ const S = game(day, 600, 'PL-RES-304'); const st0 = S.yash.standing;
  ok(E.mapAct(S, 'study').ok, 'study 1'); ok(!E.mapAct(S, 'study').ok, 'second study the same day refused');
  ok(E.actsAt(S, 'PL-RES-304').find((x) => x.id === 'study').why === 'Studied today.', 'shown as studied today');
  for (let d = 1; d <= 2; d++) { S.clock.day++; S.clock.min = 600; S.today = Object.assign({}, S.today, { day: S.clock.day, acts: {} }); E.mapAct(S, 'study'); }
  ok(S.yash.standing === st0 + 1 && S.yash.course.n === 0, 'three sessions = Standing +1'); }
{ const S = game(12, 1300, 'PL-RES-304'); S.yash.course.last = 9; S.yash.standing = 2; let notes = [];
  for (let i = 0; i < 4; i++) notes.push(...E.startDay(S)); ok(S.yash.standing === 1 && notes.some((n) => /week without study/.test(n)), 'a week without study: −1');
  for (let i = 0; i < 6; i++) E.startDay(S); ok(S.yash.standing === 1, 'no second drop within the week');
  for (let i = 0; i < 2; i++) notes.push(...E.startDay(S)); ok(S.yash.standing === 0 && E.reviewDue(S), 'Standing 0: review due');
  // the review scene: closing a scene with the office there
  S.scene = Object.assign(S.scene, { kind: 'scene', turn: 2, here: [G.warnings.from], place: 'PL-ISO', acts: [], n: 9, startMin: 600 }); S.clock.min = 700; const out = E.closeScene(S);
  ok(S.yash.standing === 1 && !E.reviewDue(S) && out.notes.some((n) => /review done/.test(n)), 'review resolves to 1/5'); }
{ const S = game(3, 600, 'PL-RES-304'); E.startDay(S); E.startDay(S); E.startDay(S); ok(S.yash.standing === 3, 'no study pressure before classes'); }
{ const S = game(day, 600, 'PL-RES-304'); delete S.yash.course; E.startDay(S); ok(S.yash.course && S.yash.course.last === day + 1 && S.yash.standing === 3, 'older save: a week of grace'); }

// 4. hunger and food
{ const S = game(day, 700, 'PL-LIB'); S.yash.energy = 5; E.mapAct(S, 'read'); ok(S.yash.energy === 5, 'read before 13:00 at 5: capped, not hungry yet (' + S.yash.energy + ')');
  S.clock.min = 760; E.mapAct(S, 'wait'); ok(S.yash.energy === 4 && S.today.hunger === 1, 'skipped lunch: −1 once');
  E.mapAct(S, 'wait'); ok(S.yash.energy === 4, 'not twice'); ok(E.hungry(S), 'shown hungry'); }
{ const S = game(day, 720, 'PL-KONBINI'); E.mapAct(S, 'konbini'); S.clock.min = 770; const e = S.yash.energy; E.mapAct(S, 'wait'); ok(S.yash.energy === e && !E.hungry(S), 'ate lunch: no penalty'); }
{ const S = game(day, 1300, 'PL-RES-304'); S.today.meals = 1; S.today.late = false; E.startDay(S); ok(S.yash.energy === W.energy.start - 1, 'underfed yesterday: one lantern less'); }
{ const S = game(day, 1300, 'PL-RES-304'); S.today.meals = 2; E.startDay(S); ok(S.yash.energy === W.energy.start, 'fed yesterday: full'); }
{ const S = game(day, 1100, 'PL-TAM-BAR'); S.today.meals = 1; S.today.hunger = 1; S.scene = Object.assign(S.scene, { kind: 'scene', turn: 3, here: [], place: 'PL-TAM-BAR', acts: [], n: 4, startMin: 1100 }); S.clock.min = 1230; const e = S.yash.energy; E.closeScene(S);
  ok(S.today.meals === 2 && S.yash.energy === e, 'a scene at Tamayura is a meal (no 20:00 penalty)'); }

{ const S = game(day, 760, 'PL-ISO'); S.today.hubWritten = false; const e = S.yash.energy; E.hungerCheck(S, []); ok(S.yash.energy === e && !E.hungry(S), 'a story-only day: no hunger penalty'); S.today.meals = 0; E.startDay(S); ok(S.yash.energy === W.energy.start, 'nor the next morning'); }
// 5. strengths shape Bond; tired blocks practice on options too
{ const S = game(day, 900, 'PL-LIB'); S.rel.airi.met = true; E.bondInit(S); S.rel.airi.bond = 30; S.scene = Object.assign(S.scene, { kind: 'scene', here: ['airi'], turn: 1 });
  const g1 = E.optGain(S, { text: '[Wit] Tease her about the book' }); S.yash.apt.wit = 3; const g3 = E.optGain(S, { text: '[Wit] Tease her about the book' });
  ok(g1 && g3 && g3.each[0].n === g1.each[0].n + G.bond.apt[3], 'Wit 3 adds ' + G.bond.apt[3] + ' Bond (' + (g1 && g1.each[0].n) + '→' + (g3 && g3.each[0].n) + ')');
  S.yash.apt.wit = 1; S.yash.energy = 1; const parts = E.gainParts(S, { text: '[Wit] Tease her about the book' }); ok(parts.some((p) => p.why === 'too tired to learn'), 'tired shown on option');
  const before = S.yash.ticks.wit || 0; E.applyGain(S, E.optGain(S, { text: '[Wit] Tease her about the book' })); ok((S.yash.ticks.wit || 0) === before, 'tired: option practice not counted'); }

// 6. shifts: once a day, paid each time, at most pay.perWeek in any 7 days (r2.8.1, owner D-3); cash before permission raises Exposure on the 1st and every 3rd
{ const S = game(day, 600, 'PL-TAM-CAFE'); S.flags.tamWorked = true; let paid = 0;
  const days = []; for (let d = 0; d < 14; d++) { S.clock.day = day + d; S.clock.min = 600; S.today = Object.assign({}, S.today, { day: S.clock.day, acts: {} }); S.yash.energy = 5; const y = S.yash.purse; const r = E.mapAct(S, 'cash'); if (r.ok) { paid += S.yash.purse - y; days.push(S.clock.day); } ok(!E.mapAct(S, 'meals').ok, 'one shift a day'); }
  ok(paid === 2 * W.pay.perWeek * W.pay.cash, 'fourteen days, ' + (2 * W.pay.perWeek) + ' paid shifts (' + days.map((x) => x - day).join(',') + ')'); ok(days.every((x) => days.filter((y) => y <= x && x - y < 7).length <= W.pay.perWeek), 'never more than ' + W.pay.perWeek + ' in any 7 days'); ok(S.yash.exposure === 3, 'Exposure from cash work: ' + S.yash.exposure); }

// 7. rooms in one building; End the day from anywhere
{ const S = game(day, 900, 'PL-RES-304'); ok(E.travelTo(S, 'PL-RES-KITCH').mins === 2, 'another room: 2 min'); ok(E.mapGo(S, 'PL-RES-KITCH').ok && S.scene.place === 'PL-RES-KITCH', 'kitchenette reachable');
  ok(E.actsAt(S, 'PL-RES-KITCH').some((a) => a.id === 'cook' && !a.why), 'cook available'); }
{ const S = game(day, 1290, 'PL-PARK'); S.yash.purse = 0; const r = E.mapEndDay(S); ok(r.ok && r.next === 'sleep' && S.scene.place === G.cal.home, 'end the day from Asagaya with no money: walk home, sleep'); }
{ const S = game(day, 1438, 'PL-RES-304'); const nap = E.actsAt(S, 'PL-RES-304').find((a) => a.id === 'nap'); ok(!nap, 'no nap at 23:58');
  const st = E.actsAt(S, 'PL-RES-304').find((a) => a.id === 'study'); ok(st && st.parts.some((p) => /Late/.test(p.t)), 'study at 23:58 warns: Late'); }

// 8. the writer hears it only when it matters
{ const S = game(day, 900, 'PL-LIB'); S.today.meals = 1; const f = E.buildPrompt ? null : null; ok(!E.hungry(S), 'fed: not hungry'); S.yash.energy = 1; S.today.meals = 0; S.clock.min = 800; ok(E.hungry(S), 'hungry after 12:00 with no meal'); }

console.log(`t-world: ${pass} pass, ${fail} fail`); process.exit(fail ? 1 : 0);
