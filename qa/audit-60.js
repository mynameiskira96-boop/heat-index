/* r2.13.0 prod-level data-flow audit: a zero-call 60-day Volume 1 run (from Day 1), asserting
   a) nobody in two places (where(), plans, outings, active scenes; occupants agree with where())
   b) no impossible travel chain (plans: arrival and on to her next fixed thing; days: nobody arrives before they could)
   c) no witness / knowledge leak (memories, the diary) into another woman's prompt
   d) no minor on the map and no intimacy ever possible in a household with children, at any hour
   e) no broken or missing art reference (places by hour, cast, close-ups, UI art, asset-store addresses)
   f) prompt size across the five archetypes vs the r2.11.3 baseline (r2.11.2 page)
   g) the 60-day save, packed, vs the iOS localStorage budget
   node qa/audit-60.js <engine.cjs> <io.js> [baseline engine.cjs]  (zero model calls) */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'), fs = require('fs'); const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
const ioSrc = fs.readFileSync(path.resolve(process.argv[3] || 'src/io.js'), 'utf8'); const lz = new Function(ioSrc.slice(ioSrc.indexOf('function lz(s)'), ioSrc.indexOf('\nfunction unlz')) + '\nreturn lz;')();
const R = { a: [], b: [], c: [], d: [], e: [], h: [] }; const stat = { samples: 0, playerPlans: 0, scenes: 0, mems: 0, posts: 0, moves: 0, rows: 0 };
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648); const pick = (a) => a[Math.floor(rnd() * a.length)];
const S = E.fresh(1); S.seed = 'audit60'; for (const id of G.romance) { S.rel[id].met = true; S.rel[id].bond = 30; }
const people = Object.keys(G.chars).filter((id) => id !== 'yash'); const places = Object.keys(G.places); const pubs = places.filter((c) => !G.places[c].household && !(G.homes || {})[c] && !/HOME|FLAT|1K|RES-30/.test(c));
const minors = people.filter((id) => G.chars[id].role === 'minor');
const reply = (w, line) => `{${w}:happy} *smiles* "${line}"\nYou laugh with her.\n{yash:happy} "Same time tomorrow?"\n===\n@HEAT 0\n@TIME 10\n@MEM "${line}"\n@STATE "Talking, at ease."\n===\nMENU fork\n1. [Heart] Ask about her week (warm)\n2. [Wit] Tease her a little (tease)\n3. [Slice] Walk her out (calm)`;
const sample = (day, min) => { stat.samples++; S.clock.day = day; S.clock.min = min % 1440;
  for (const id of people) { const w = E.where(id, day, min % 1440, S); const at = []; if (min % 120 === 0) for (const c of places) if (E.occupants(S, c, { day, min: min % 1440 }).some((o) => (o.id || o) === id)) at.push(c);
    if (at.length > 1) R.a.push([day, min, id, 'occupants in ' + at.join(',')]); if (at.length === 1 && w.place && at[0] !== w.place) R.a.push([day, min, id, 'occupants ' + at[0] + ' vs where ' + w.place]);
    if (minors.includes(id) && at.length) R.d.push([day, min, id, 'a child on the map at ' + at[0]]); }
  for (const p of S.plans.filter((x) => x.day === day && x.where)) { const [a, e] = E.planFrame(p); const mm = (min % 1440) < 360 ? (min % 1440) + 1440 : min % 1440; if (mm >= a && mm < e && !(S.scene.open && S.scene.here.includes(p.who))) { const w = E.where(p.who, day, min % 1440, S); if (w.place !== p.where) R.a.push([day, min, p.who, 'plan ' + p.where + ' but where ' + w.place]); } }
  if (S.scene.open && S.scene.kind === 'scene') for (const id of S.scene.here.filter((h) => h !== 'yash')) { const w = E.where(id, S.clock.day, S.clock.min, S); if (w.place !== S.scene.place) R.a.push([day, min, id, 'in the scene but where ' + w.place]); for (const c of places) if (c !== S.scene.place && E.occupants(S, c, { day: S.clock.day, min: S.clock.min }).some((o) => (o.id || o) === id)) R.a.push([day, min, id, 'in the scene and listed at ' + c]); } };

for (let day = 1; day <= (G.cal.roamTo || G.cal.playableTo || 60); day++) { /* r3.0.0: the whole of Volume 1; r3.0.1: then free roam to 31 July after the fire (outcome 'none', the hardest world state) */ if (day === G.cal.playableTo + 1) { Object.assign(S.flags, { volume1: true, freeRoam: true, roamFrom: G.cal.playableTo, 'fx:B-16': 'none' }); for (const id of ['B-16', 'B-17', 'V1-EPI']) if (!S.eventsDone.includes(id)) S.eventsDone.push(id); } if (day > 1) { try { E.startDay(S); } catch (e) { R.b.push([day, 'startDay threw ' + e.message]); } } S.clock.day = day; if (E.socialWeek) E.socialWeek(S);
  /* r3.1.0 invites: up to two a day (the afternoon and the night), each a plan Presence must honour in the samples below */
  S.today.invites = {}; S.today.grpWith = []; S.plans = S.plans.filter((p) => p.day >= day); /* a new day: yesterday's plans are done (the audit does not run startDay) */
  for (const at of [840, 1260]) { S.clock.day = day; S.clock.min = at; S.today.day = day; const order = G.romance.slice().sort(() => rnd() - 0.5); let done = false; for (const w of order) { if (done) break; S.rel[w].bond = Math.max(S.rel[w].bond, 75); for (const spot of E.inviteSpots(S, [w])) { const r = E.act(S, { type: 'invite', who: [w], where: spot }); if (r && r.ok) { stat.invites = (stat.invites || 0) + 1; done = true; break; } } } } /* the first woman and place that work, so most days carry invites */
  for (let m = 360; m < 1500; m += 30) sample(day, m);
  /* plans: by tap for tomorrow when free; by text for the day after (sign-off #6 guards), each re-checked afterwards */
  if (S.plans.length < 3) { const w = pick(G.romance); for (const at of [600, 780, 900, 1140]) { const d = { who: [w], day: day + 1, slot: at < 720 ? 'M' : at < 1020 ? 'A' : 'E', at, where: pick(pubs), what: 'meet' }; S.clock.min = 1200; const why = E.planCheck(S, d, 'player'); if (!why) { const r = E.propose(S, d, 'player'); if (r.ok) { stat.playerPlans++; const others = S.plans; S.plans = others.filter((p) => p !== r.plan); const clash = E.planClash(S, [w], d.day, E.planFrame(r.plan), d.where); S.plans = others; if (clash) R.b.push([day, w, 'accepted plan fails its own travel check: ' + clash]); } break; } } }
  /* a scene with a woman he finds; a memory with its witnesses */
  S.clock.min = 1080; const found = G.romance.map((id) => [id, E.where(id, day, 1080, S)]).find(([, w]) => w.place && pubs.includes(w.place));
  if (found) { const [w, at] = found; E.openScene(S, { place: at.place }); S.scene.here = ['yash', w]; S.scene.open = true; S.scene.kind = 'scene'; S.mapOn = false; sample(day, 1080);
    S.scene.turn++; const line = `D${day} ${G.chars[w].name.split(' ')[0]} says the ${pick(['tea', 'rain', 'train', 'book', 'shift'])} was ${pick(['awful', 'perfect', 'strange'])} today`; const P = E.parseReply(reply(w, line)); E.repair(S, P); const st = E.stageTurn(S, P, 'scene', { choice: 'x' });
    if (st.result.ok) { E.commitTurn(S, st); stat.scenes++; } else R.c.push([day, 'synthetic scene refused', st.result.fails]); E.closeScene(S); S.mapOn = true; }
  /* the phone: a page message (r5.0: the phone is read-only, the story's messages only) */
  { const side = pick(people.filter((x) => !G.romance.includes(x) && !minors.includes(x) && G.chars[x].role !== 'antagonist')); E.post(S, side, `Day ${day} note from ${side}`); stat.posts++; }
  /* r5.2 the What now card: every row it offers can be taken (undone after), and a meeting finds her there; the skip always moves on */
  for (const at of [540, 900, 1200]) { S.clock.min = at; S.today.freeOpen = true; S.mapOn = true; S.scene.open = false; for (const r of E.whatNow(S).filter((x) => !x.why)) { const snap = E.snapshot(S);
    const res = E.act(S, r.k === 'story' ? { type: 'story', id: r.id } : r.k === 'her' ? { type: 'meet', who: r.who } : r.k === 'class' ? { type: 'class' } : r.k === 'plan' ? { type: 'keep' } : { type: 'favour', id: r.id });
    if (!res || !res.ok) R.h.push([day, at, 'row refused', r.k, r.who || r.id, res && res.why]); else { stat.rows++; if (r.k === 'her' && res.next === 'map' && !(res.open && S.scene.here.includes(r.who))) R.h.push([day, at, 'met nobody', r.who, res.line]); if (r.k === 'story' && res.next === 'map' && !res.event) R.h.push([day, at, 'story row led nowhere', r.id, res.line]); }
    E.restore(S, snap); }
    const snap = E.snapshot(S); const sk = E.act(S, { type: 'skip' }); if (!sk.ok || (sk.next === 'map' && S.clock.min <= at)) R.h.push([day, at, 'skip did not move on']); else stat.moves++; E.restore(S, snap); }
}
stat.mems = S.mem.length;

/* c) knowledge: no memory without a woman among its witnesses reaches her card or the diary */
for (const w of G.romance) { const T = JSON.parse(JSON.stringify(S)); const L = E.load(T); L.clock.min = 900; E.openScene(L, { place: 'PL-LIB' }); L.scene.here = ['yash', w]; L.scene.open = true; L.scene.kind = 'scene'; const p = E.buildPrompt(L, 'scene', { choice: 'x' }).prompt;
  const nm = G.chars[w].name; const card = (p.split('\n').find((l) => l.startsWith(nm + ' (')) || ''); if (!card) R.c.push([w, 'no card found']); for (const m of L.mem) if (!m.who.includes(w) && m.text.length > 12 && card.includes(m.text.slice(0, 40))) R.c.push([w, 'her card holds a memory she did not witness', m.text.slice(0, 60), m.who]);
  const memSec = (p.split('MEMORY (exact')[1] || '').split('\n\n')[0]; for (const m of L.mem) if (!m.who.includes(w)) for (const l of memSec.split('\n').filter((x) => x.includes(m.text.slice(0, 30)))) { const k = /\[known to: ([^\]]*)\]/.exec(l); if (!k || new RegExp('\\b' + nm.split(' ')[0] + '\\b').test(k[1])) R.c.push([w, 'a memory line without its witnesses (or naming her)', l.slice(0, 90)]); }
  const diary = (p.split('Recent days')[1] || '').split('\n\n')[0]; for (const c of L.chronicle.filter((x) => x.who && x.who.length && !x.who.includes(w))) if (diary.includes(c.line) && !diary.includes('(with ' + c.who.map((id) => G.chars[id].name.split(' ')[0]).join(', ') + ')')) R.c.push([w, 'diary line without its witnesses', c.line]); }

/* d) households with children: never a place for intimacy, at any hour, with any woman */
for (const c of places.filter((x) => G.places[x].household)) for (const m of [420, 900, 1320]) for (const w of G.romance) { const T = E.load(JSON.parse(JSON.stringify(S))); T.clock.min = m; E.openScene(T, { place: c }); T.scene.here = ['yash', w]; if (E.visibleFams(T, w).length) R.d.push([c, m, w, 'intimacy open in a household with children']); }
{ const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); L.scene.here.push(minors[0]); if (E.visibleFams(L, 'mio').length) R.d.push(['lab', 'intimacy open with a child in the scene']); }

/* e) art: every place has a picture at every hour; cast, close-ups and UI art resolve; asset-store addresses are well formed */
const man = new Set(JSON.parse(fs.readFileSync('art-manifest.json', 'utf8')).files.map((x) => x.file)); const pics = G.pics || { sheets: {} };
const logical = new Set([...man].filter((f) => !pics.sheets[f]).concat(Object.values(pics.sheets).flatMap((sh) => sh.n.map((n) => n + '.webp'))));
for (const c of places) for (const m of [480, 1200, 1380]) { const b = E.bgFor(S, c, m, 9); if (!b) { R.e.push([c, m, 'no picture']); continue; } const f = String(b.src).split('/').pop(); if (!/^\/_blob\//.test(b.src) && !man.has(f) && !logical.has(f)) R.e.push([c, m, 'picture not in the art: ' + f]); }
for (const [id, A] of Object.entries(G.sprites || {})) { for (const [o, ps] of Object.entries(A.outfits || {})) for (const n of ps) if (!logical.has(`${id}-${o}-p${n}.webp`)) R.e.push([id, `missing pose ${o}-p${n}`]); }
const knownGap = []; for (const id of G.romance) if (!(G.sprites || {})[id] && !(G.ics || {})[id]) knownGap.push(id + ' (no art yet: the drawn fallback shows)');
for (const [k, ics] of Object.entries(G.ics || {})) for (const n of ics) if (!logical.has(`${k}-ic${n}.webp`)) R.e.push([k, 'missing close-up ic' + n]);
for (const [k, v] of Object.entries(G.uiArt || {})) if (v !== 'atlas' && !man.has(`ui-${k}.${v}`)) R.e.push(['ui', 'missing ui-' + k + '.' + v]);
for (const [f, sh] of Object.entries(pics.sheets)) if (sh.u) for (const t of ['full', ...(sh.t || [])]) if (!/^\/_blob\/[0-9a-f]{32}$/.test(sh.u[t] || '')) R.e.push([f, 'bad asset address ' + t]);

/* f) prompt size vs the r2.11.3 baseline */
let tok = null; if (process.argv[4]) { const { execFileSync } = require('child_process'); tok = execFileSync(process.execPath, [path.resolve('tools/measure-sections.js'), path.resolve(process.argv[2]), '--base', path.resolve(process.argv[4])], { encoding: 'utf8' }).split('\n').filter((l) => /^[a-z_]+:/.test(l)); }

/* g) the 60-day save as the device keeps it */
{ const words = 'the a she he you rain cafe train late night soft laugh quiet table window street light book tea shift tired warm hand door coat smile phone station later maybe never always tonight sorry fine really'.split(' '); for (let i = 0; i < 240; i++) { const w = pick(G.romance); let prose = ''; for (let k = 0; k < 12; k++) { let s = ''; for (let j = 0; j < 14; j++) s += pick(words) + ' '; prose += (k % 2 ? `{${w}:happy} "${s.trim()}."` : s.trim() + '.') + '\n'; } S.log.push({ n: i, d: 1 + Math.floor(i / 4), min: 600 + (i % 4) * 120, kind: 'scene', choice: '[Heart] ' + pick(words) + ' ' + pick(words), prose, opts: ['[Heart] ' + pick(words), '[Wit] ' + pick(words), '[Slice] ' + pick(words)], tags: [] }); } } /* 240 pages of varied prose (4 a day), so the packed size is honest */
const dev = JSON.stringify(Object.assign({}, S, { log: S.log.slice(-150) })); const packed = lz(dev).length * 2; const budget = 5 * 1048576;

const show = (k, name) => console.log(`${k}) ${name}: ${R[k].length ? 'FAIL ' + R[k].length + ' ' + JSON.stringify(R[k].slice(0, 4)) : 'PASS'}`);
console.log('world run (to day ' + (G.cal.roamTo || G.cal.playableTo) + '):', JSON.stringify(stat)); show('a', 'nobody in two places'); show('b', 'no impossible travel chain'); show('c', 'no witness / knowledge leak'); show('d', 'no minor on the map; no intimacy in a household with children'); show('e', 'every art reference resolves');
console.log('f) prompt size vs the base page:'); for (const l of tok || ['(no baseline given)']) console.log('   ' + l);
console.log(`g) device save at the end of the run: ${Math.round(dev.length / 1024)} K chars raw, ${Math.round(packed / 1024)} KB packed = ${(100 * packed / budget).toFixed(1)}% of a 5 MB budget (${S.log.length} log pages in the whole save; the device keeps the last 150)`);
console.log('   known art gap (not a broken reference):', knownGap.join('; ') || 'none');
show('h', 'every What now row can be taken; a meeting finds her'); const fails = ['a', 'b', 'c', 'd', 'e', 'h'].filter((k) => R[k].length).length; console.log(fails ? `AUDIT: ${fails} area(s) failing` : 'AUDIT: all green'); process.exitCode = fails ? 1 : 0;
