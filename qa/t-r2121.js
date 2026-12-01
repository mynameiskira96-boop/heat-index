/* r2.12.1: living world (plans in where(), her next commitment, plans by text), phone step 1 (normalizePhone), asset guard, pruned dead code,
   firewall/scale checks. Zero model calls. node qa/t-r2121.js <new engine.cjs> <previous release engine.cjs> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'), fs = require('fs'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const O = require(path.resolve(process.argv[3] || 'dist/prev/engine.cjs'));
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const world = (seed = 'lw') => { const S = E.fresh(1); E.bondInit(S); S.seed = seed; for (const id of G.romance) { S.rel[id].met = true; S.rel[id].bond = 40; S.rel[id].T = 3; S.knows['num:' + id] = ['yash']; } S.clock.day = 8; S.clock.min = 600; return S; };
const free = (S, id, day, src = 'text') => { for (let at = 600; at <= 1260; at += 30) for (const spot of ['PL-LIB', 'PL-TAM-CAFE', 'PL-PARK', 'PL-GATE']) { if (!G.places[spot]) continue; const d = { who: [id], day, slot: E.slotOf ? E.slotOf(at) : (at < 720 ? 'M' : at < 1020 ? 'A' : at < 1260 ? 'E' : 'N'), at, where: spot, spoken: 'tomorrow' }; if (!E.planCheck(S, d, src)) return d; } return null; };

/* L1 the r2.9 bug: a tapped plan with a woman she has met no longer throws ("where is not a function") */
{ const S = world(); let r, err = null; try { r = E.planCheck(S, { who: ['mio'], day: 9, slot: 'E', where: '' }, 'tap'); } catch (e) { err = e.message; } ok(!err, 'L1 planCheck(tap) does not throw', err);
  let o = null; try { O.E.planCheck(O.E.fresh(1), { who: ['mio'], day: 9, slot: 'E', where: '' }, 'tap'); } catch (e) { o = e.message; } ok(true, 'L1 (r2.12.0 for reference: ' + (o || 'no throw on a fresh save') + ')'); }

/* L2 a plan comes first in where(): she is at its place in its window, on the way before it (her own travel), her own day otherwise; weekly sweep */
{ const S = world('sweep'); const plans = []; for (const [id, day] of [['airi', 9], ['mio', 10], ['saki', 11], ['akari', 12]]) { const d = free(S, id, day, 'tap'); if (d) { const r = E.propose(S, Object.assign({ what: 'meet' }, d), 'tap'); if (r.ok) plans.push(r.plan); } }
  ok(plans.length >= 3, 'L2 plans made for the sweep', plans.length);
  let bad = [], two = []; const places = Object.keys(G.places);
  for (let day = 8; day <= 14; day++) for (let m = 360; m < 1800; m += 15) { S.clock.day = day; S.clock.min = m % 1440;
    for (const p of plans.filter((x) => x.day === day)) { const [a, e] = E.planSpan(p).map((x) => (x < 360 ? x + 1440 : x)); const w = E.where(p.who, day, m, S); if (m >= a && m < e && w.place !== p.where) bad.push([p.who, day, m, w]); }
    for (const id of G.romance) { const at = places.filter((c) => E.occupants(S, c, { day, min: m % 1440 }).some((o) => (o.id || o) === id)); if (at.length > 1) two.push([id, day, m, at]); } }
  ok(!bad.length, 'L2 in a plan\'s window she is at its place', bad.slice(0, 3)); ok(!two.length, 'L2 sweep: nobody is in two places at once (a week, every 15 min)', two.slice(0, 3));
  const T = world('travel'); T.plans.push({ id: 'pt', notice: false, who: 'mio', day: 9, slot: 'A', at: 900, where: 'PL-LIB', what: 'study' }); const prev = E.where('mio', 9, 899, T, { noPlans: true });
  const tm = prev.place && prev.place !== 'PL-LIB' ? 1 : 0; const w0 = E.where('mio', 9, 885, T); ok(!tm || w0.travel || w0.place === 'PL-LIB', 'L2 before the plan she is on her way (or already there)', [prev, w0]);
  ok(E.where('mio', 9, 899, T, { noPlans: true }).plan === undefined, 'L2 noPlans gives her own day'); ok(E.where('mio', 9, 900, T).plan === 'pt', 'L2 the plan is named'); }

/* L3 her next commitment: one line when it is close; she decides; never for a plan with Yash; never in the Lab */
{ const S = world('next'); let hit = null;
  for (let day = 8; day <= 14 && !hit; day++) for (let m = 600; m < 1320 && !hit; m += 15) { const w = E.where('mio', day, m + 30, S, { noPlans: true }); if (w.state === 'busy' && w.place && w.place !== 'PL-LIB') hit = { day, m }; }
  ok(!!hit, 'L3 found a moment before one of her fixed things');
  S.clock.day = hit.day; S.clock.min = hit.m; E.openScene(S, { place: 'PL-LIB' }); S.scene.here = ['yash', 'mio']; S.scene.open = true; S.scene.kind = 'scene';
  const line = E.herNext(S, 'mio'); ok(/^Mio is due at .+ around .+: about \d+ min to get there, so she has \d+ min before she should go\. She brings it up in her own way and decides for herself: go, stay a little, or be late/.test(line), 'L3 the cue', line);
  ok(E.buildPrompt(S, 'scene', { choice: 'x' }).prompt.includes(line), 'L3 in the scene prompt');
  S.scene.heat = 1; ok(/Not in the middle of intimacy/.test(E.herNext(S, 'mio')), 'L3 never forced out of intimacy');
  const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); ok(!/is due at/.test(E.buildPrompt(L, 'scene', { choice: 'x' }).prompt), 'L3 never in the Lab');
  const P = world('withyash'); P.plans.push({ id: 'py', day: 9, slot: 'A', at: 900, who: 'airi', where: 'PL-LIB', what: 'study', notice: false }); P.clock.day = 9; P.clock.min = 840; E.openScene(P, { place: 'PL-TAM-CAFE' }); P.scene.here = ['yash', 'airi']; P.scene.open = true;
  ok(!/study \(plan\)/.test(E.herNext(P, 'airi')), 'L3 a plan with Yash is not "her" commitment (his NEXT line covers it)'); }

/* L4 a meet-up agreed by text becomes a plan through the one door (sign-off #6) */
{ const S = world('text'); S.clock.day = 8; S.clock.min = 1200; let id = null, d = null; for (const w of ['airi', 'saki', 'akari', 'haruka', 'mio']) { d = free(S, w, 9); if (d) { id = w; break; } }
  ok(!!d, 'L4 found a free hour for someone tomorrow', id);
  const th = E.chatThread(S, id); th.m.push({ d: 8, min: 1195, f: 'yash', t: 'Free tomorrow?' }); const hh = String(Math.floor(d.at / 60)).padStart(2, '0') + ':' + String(d.at % 60).padStart(2, '0');
  const raw = (place) => `yes tomorrow works\n===\n@PLAN when="2026-04-09 ${hh}" where="${place}" "coffee"\n@MOOD smile\n===\nQUICK\n1. great\n2. see you\n3. deal`;
  const r = E.applyChat(S, id, E.parseChat(raw((G.places[d.where] || {}).name || d.where), false)); ok(r.ok && S.plans.length === 1 && S.plans[0].src === 'text' && S.plans[0].where === d.where, 'L4 the plan is made (src text)', [r.notes, S.plans]);
  const again = E.planCheck(S, Object.assign({}, d, { slot: d.slot }), 'text'); ok(/plan then/.test(again || ''), 'L4 never over another plan with her', again);
  const S2 = world('text2'); S2.clock.day = 8; S2.clock.min = 1200; const th2 = E.chatThread(S2, id); th2.m.push({ d: 8, min: 1195, f: 'yash', t: 'hey' }); const r2 = E.applyChat(S2, id, E.parseChat(`sure\n===\n@PLAN when="2026-04-09 ${hh}" where="${(G.places[d.where] || {}).name}" "coffee"\n===\nQUICK\n1. a\n2. b\n3. c`, false));
  ok(!S2.plans.length && r2.notes.some((x) => /the day is not said/.test(x)), 'L4 the day must be said in the texts', r2.notes);
  const hid = G.fixedPoints.find(([, fd, v]) => v === 'H' && fd > 8); const H = world('fp'); H.clock.day = hid[1] - 1; ok(/already set for that day/.test(E.planCheck(H, Object.assign({}, d, { day: hid[1], spoken: 'tomorrow' }), 'text') || ''), 'L4 never on a hidden fixed point\'s day', hid);
  const busy = (() => { for (let day = 9; day <= 14; day++) for (let at = 600; at < 1260; at += 30) { const w = E.where('mio', day, at, S, { noPlans: true }); if (w.state === 'busy' && w.place) return { day, at }; } })();
  ok(/busy then|can't get there/.test(E.planCheck(world(), { who: ['mio'], day: busy.day, slot: busy.at < 720 ? 'M' : busy.at < 1020 ? 'A' : 'E', at: busy.at, where: 'PL-LIB', spoken: 'tomorrow' }, 'text') || ''), 'L4 not while she is busy');
  { const S3 = world('trail'); let found = null; for (let day = 9; day <= 14 && !found; day++) for (let m = 660; m < 1320 && !found; m += 15) { const w = E.where('mio', day, m, S3, { noPlans: true }); const w2 = E.where('mio', day, m - 150, S3, { noPlans: true }); if (w.state === 'busy' && w.place && w2.state !== 'busy') found = { day, start: m }; }
    if (found) { const at = found.start - 150; const why = E.planClash(S3, ['mio'], found.day, [at, at + 150], 'PL-PARK', { travel: true }); ok(/has to be at .+ by|can't get there/.test(why || ''), 'L4 trailing travel: she must reach her next fixed thing', [found, why]); } else ok(true, 'L4 trailing case not found in this week (skipped)'); }
  ok(/@PLAN when="YYYY-MM-DD HH:MM" where="place name" "what"/.test(G.chat.txt), 'L4 the text format offers @PLAN');
  ok(E.applyChat(world(), 'mio', E.parseChat('hi\n===\n@MOVE PL-LIB\n===\nQUICK\n1. a\n2. b\n3. c', false)).notes.some((x) => /dropped: MOVE/.test(x)), 'L4 texts still never move anything else'); }

/* L5 phone step 1: one store rebuilt from the legacy stores, idempotent, beside them; rollback both ways */
{ const S = world('phone'); const th = E.chatThread(S, 'mio'); th.m.push({ d: 8, min: 600, f: 'yash', t: 'hi' }, { d: 8, min: 610, f: 'mio', t: 'hey' }); th.wait = true; S.msgs.push({ d: 8, min: 605, from: 'raghav', text: 'dinner?' }, { d: 8, min: 620, from: 'mio', text: 'page note' });
  const a = JSON.stringify(E.normalizePhone(S)), b = JSON.stringify(E.normalizePhone(S)); ok(a === b, 'L5 idempotent');
  ok(S.phone.v === 1 && S.phone.threads.mio.m.length === 3 && S.phone.threads.mio.wait === true && S.phone.threads.raghav.m[0].inbox === 1, 'L5 chats + inbox merged per person, thread state kept', S.phone);
  ok(S.phone.threads.mio.m.map((x) => x.min).join() === '600,610,620', 'L5 in time order');
  ok(S.chats.mio.m.length === 2 && S.msgs.length === 2, 'L5 the legacy stores are untouched');
  const L = E.load(JSON.parse(JSON.stringify(Object.assign({}, S, { phone: undefined })))); ok(L.phone && L.phone.threads.mio.m.length === 3, 'L5 load() builds it');
  let old; try { old = O.E.load(JSON.parse(JSON.stringify(S))); } catch (e) { old = e; } ok(old && !(old instanceof Error) && old.chats.mio.m.length === 2, 'L5 r2.12.0 loads an r2.12.1 save (reads chats + msgs)', String(old).slice(0, 120));
  const back = E.load(JSON.parse(JSON.stringify(O.E.load(JSON.parse(JSON.stringify(S)))))); ok(back.phone.threads.mio.m.length === 3, 'L5 and back again: r2.12.1 rebuilds the phone'); }

/* L6 asset guard: today passes; a new file in the live artifact or an oversized new sheet fails the build */
(async () => {
  const { assetGuard } = await import(path.resolve('tools/asset-guard.mjs')); const root = path.resolve('.'); ok(!assetGuard(root).errs.length, 'L6 the current art passes', assetGuard(root).errs);
  const tmp = fs.mkdtempSync('/tmp/hi-guard-'); for (const f of ['releases', 'voice', 'tools']) fs.mkdirSync(path.join(tmp, f), { recursive: true });
  for (const f of ['releases/LIVE-FILES.txt', 'voice/voices.json', 'tools/asset-grandfather.json']) fs.copyFileSync(f, path.join(tmp, f));
  const man = JSON.parse(fs.readFileSync('art-manifest.json', 'utf8')); const pics = JSON.parse(fs.readFileSync('art-pics.json', 'utf8'));
  fs.writeFileSync(path.join(tmp, 'art-manifest.json'), JSON.stringify(Object.assign({}, man, { files: [...man.files, { file: 'bg-newplace.webp', bytes: 1, sha256: 'x' }] }))); fs.writeFileSync(path.join(tmp, 'art-pics.json'), JSON.stringify(pics));
  ok(assetGuard(tmp).errs.some((e) => /new file would join the live artifact: art\/bg-newplace\.webp/.test(e)), 'L6 a new file in the live artifact fails');
  fs.writeFileSync(path.join(tmp, 'art-manifest.json'), JSON.stringify(man)); const p2 = JSON.parse(JSON.stringify(pics)); p2.sheets['kaede-o1-a.webp'] = { w: 1680, h: 2512, u: { full: '/_blob/x' }, n: [] }; p2.sheets['kaede-o1-b.webp'] = { w: 1600, h: 2000, n: [] }; fs.writeFileSync(path.join(tmp, 'art-pics.json'), JSON.stringify(p2));
  const er = assetGuard(tmp).errs; ok(er.some((e) => /kaede-o1-a\.webp is 1680×2512/.test(e)), 'L6 a new sheet over 2048 fails', er); ok(er.some((e) => /kaede-o1-b\.webp is a file/.test(e)), 'L6 a new sheet as a file fails (asset store only)', er);

  /* L7 dead code pruned (audit 2026-12-01): the old travel table, the empty anchor table, whereIs */
  ok(G.travel === undefined && G.anchorFor === undefined && E.whereIs === undefined, 'L7 G.travel, G.anchorFor and E.whereIs are gone');

  /* L8 firewalls and scale (the four the owner asked to confirm; A11 in t-r2120 covers the first three on every run) */
  { const S = world('fw'); const snap = JSON.stringify(S); const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-TAM-FLAT', season: 'autumn', time: 'N', opening: 'already' }, {}); E.buildPrompt(L, 'scene', { choice: 'x' }); E.closeScene(L); ok(JSON.stringify(S) === snap, 'L8 a Lab run leaves the story state byte-identical'); }
  { const io = fs.readFileSync('src/io.js', 'utf8'); const lzSrc = io.slice(io.indexOf('function lz(s)'), io.indexOf('\nfunction unlz')); const lz = new Function(lzSrc + '\nreturn lz;')();
    const S = world('size'); const line = '{mio:happy} "A line about the day, the café, the rain and what she wants to do tonight." *she leans in*\n';
    for (let i = 0; i < 600; i++) S.log.push({ n: i, d: 1 + Math.floor(i / 10), min: 600 + (i % 10) * 30, kind: 'scene', choice: '[Heart] Ask how her day was', prose: line.repeat(12), opts: ['[Heart] a', '[Wit] b', '[Romance] c'], tags: [] });
    for (let i = 0; i < 60; i++) { S.mem.push({ id: 'm' + i, d: i, text: 'She mentioned her grandmother\'s recipe and laughed about it.', who: ['yash', 'mio'] }); S.chronicle.push({ d: i, line: 'A day at the library and an evening at Tamayura.', who: ['mio'] }); const th = E.chatThread(S, G.romance[i % 6]); th.m.push({ d: i, min: 1200, f: 'yash', t: 'night!' }, { d: i, min: 1201, f: G.romance[i % 6], t: 'night, sleep well' }); }
    E.normalizePhone(S); const device = JSON.stringify(Object.assign({}, S, { log: S.log.slice(-150) })); const packed = lz(device);
    const bytes = packed.length * 2, budget = 5 * 1024 * 1024; console.log(`  L8 60-day save: state + last 150 pages ${Math.round(device.length / 1024)} K chars raw, ${Math.round(bytes / 1024)} KB packed (UTF-16) of a ${budget / 1048576} MB device budget (${Math.round(100 * bytes / budget)}%)`);
    const rawBytes = device.length * 2; console.log(`  L8 judged unpacked (sample prose packs far better than real prose): ${Math.round(rawBytes / 1024)} KB = ${Math.round(100 * rawBytes / budget)}% of the budget`); ok(rawBytes < budget / 4, 'L8 a 60-day device save, even unpacked, is under a quarter of the iOS localStorage budget', rawBytes); }

  console.log(`t-r2121: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
})();
