/* r2.13.0: phone step 2 (every read from S.phone, the old stores mirrored for rollback), the scene lock in where(), zero-call polish
   (world beats, spotting, ping reasons, getting home), IN-01 in code, the reading-mode typed box. Zero model calls.
   node qa/t-r2130.js <new engine.cjs> <previous release engine.cjs> [page-script.js] */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'), fs = require('fs'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
const PAGE = process.argv[4] || 'dist/page-script.js';
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const world = (M = N, seed = 'p2') => { const S = M.E.fresh(1); S.seed = seed; for (const id of M.GAME.romance) { S.rel[id].met = true; S.rel[id].bond = 40; S.knows['num:' + id] = ['yash']; } S.clock.day = 8; S.clock.min = 600; return S; };
const save = (M, S) => { if (M.E.mirrorPhone) M.E.mirrorPhone(S); return JSON.parse(JSON.stringify(S)); };
const MENU = '===\nMENU fork\n1. [Heart] Ask about her day (warm)\n2. [Wit] Tease her about the coffee (tease)\n3. [Slice] Look out at the rain (quiet)';
const stage = (S, reply) => { S.scene.turn++; const P = E.parseReply(reply); E.repair(S, P); return E.stageTurn(S, P, 'scene', { choice: 'x' }); };

/* P1 a page-made message lives in the sender's thread as an inbox entry; inbox() lists it once (r3.3.0: one shape, {d,min,f,t}) */
{ const S = world(); const m = E.post(S, 'mio', 'Library at six?'); const th = E.threadsOf(S).mio;
  ok(m && m.inbox === 1 && m.seq === 1 && th.m.includes(m) && m.f === 'mio' && m.t === 'Library at six?' && !('text' in m) && !('from' in m), 'P1 post goes into her thread as one inbox entry, no duplicate fields', m);
  E.post(S, 'airi', 'Did you eat?'); ok(E.inbox(S).map((x) => x.t).join('|') === 'Library at six?|Did you eat?', 'P1 inbox() oldest first', E.inbox(S)); }

/* P2 a save round-trips the phone */
{ const S = world(); E.post(S, 'mio', 'Library at six?'); E.chatThread(S, 'airi').m.push({ d: 8, min: 610, f: 'yash', t: 'Morning!' }); E.threadsOf(S).airi.note = 'kept';
  const back = E.load(save(N, S)); ok(back.phone.threads.airi.note === 'kept' && E.inbox(back).length === 1 && back.phone.threads.airi.m[0].t === 'Morning!', 'P2 the phone is kept as written', back.phone.threads.airi);
  }

/* P3 keepThread trims chat only; page-made messages stay; texts are counted once */
{ const S = world(); const th = E.chatThread(S, 'mio'); E.post(S, 'mio', 'first page message', { day: 2, min: 600 });
  for (let i = 0; i < 100; i++) th.m.push({ d: 3 + Math.floor(i / 20), min: 600 + i, f: i % 2 ? 'mio' : 'yash', t: 'chat ' + i }); E.keepThread(th);
  ok(th.m.filter((x) => !x.inbox).length === 80 && th.m.some((x) => x.inbox && x.t === 'first page message'), 'P3 keepThread: last 80 chat messages, inbox kept', th.m.length);
  S.clock.day = 7; S.clock.min = 900; E.post(S, 'mio', 'unique-ping-7731');
  const tf = E.textsFor(S, 3).filter((x) => /unique-ping-7731/.test(x.t || x.text || '')); ok(tf.length === 1, 'P3 textsFor lists it once', tf);
  }

/* S1 the scene lock: the scene's cast is where the scene is at this minute; her own day after */
{ const S = world(); S.clock.day = 9; S.clock.min = 840; E.openScene(S, { place: 'PL-TAM-CAFE' }); S.scene.here = ['yash', 'akari']; S.scene.open = true; S.scene.kind = 'scene';
  const w = E.where('akari', 9, 840, S); ok(w.place === 'PL-TAM-CAFE' && w.scene === true, 'S1 in the scene, she is at the scene', w);
  ok(!E.where('akari', 9, 841, S).scene, 'S1 only at the current minute'); ok(!E.where('akari', 9, 840, S, { noScene: true }).scene, 'S1 noScene gives her own day');
  ok(E.occupants(S, 'PL-TAM-CAFE', { day: 9, min: 840 }).some((o) => (o.id || o) === 'akari'), 'S1 the map shows her there too');
  const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); ok(!E.where('mio', L.clock.day, L.clock.min, L).scene, 'S1 never in the Lab'); }


/* U1 the reading-mode typed box: the real textarea goes into the panel (r2.12.1 only cloned Cancel and Send) */
{ const src = fs.existsSync(PAGE) ? fs.readFileSync(PAGE, 'utf8') : ''; ok(/classList\.add\('typing'\)/.test(src) && /getElementById\('typed'\)[^]{0,120}ch\.append\(ta\)/.test(src), 'U1 the page moves the typed box into the reading panel (the browser check is qa/ui-audit.js)');
  ok(/visualViewport/.test(src) && /--kb/.test(src), 'U1 the keyboard lifts the panel (--kb)'); }

console.log(`t-r2130: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
