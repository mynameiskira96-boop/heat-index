/* r2.13.0: phone step 2 (every read from S.phone, the old stores mirrored for rollback), the scene lock in where(), zero-call polish
   (world beats, spotting, ping reasons, getting home), IN-01 in code, the reading-mode typed box. Zero model calls.
   node qa/t-r2130.js <new engine.cjs> <previous release engine.cjs> [page-script.js] */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'), fs = require('fs'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const O = require(path.resolve(process.argv[3] || 'dist/prev/engine.cjs'));
const PAGE = process.argv[4] || 'dist/page-script.js';
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const world = (M = N, seed = 'p2') => { const S = M.E.fresh(1); M.E.bondInit(S); S.seed = seed; for (const id of M.GAME.romance) { S.rel[id].met = true; S.rel[id].bond = 40; S.rel[id].T = 3; S.knows['num:' + id] = ['yash']; } S.clock.day = 8; S.clock.min = 600; return S; };
const save = (M, S) => { if (M.E.mirrorPhone) M.E.mirrorPhone(S); return JSON.parse(JSON.stringify(S)); };
const MENU = '===\nMENU fork\n1. [Heart] Ask about her day (warm)\n2. [Wit] Tease her about the coffee (tease)\n3. [Slice] Look out at the rain (quiet)';
const stage = (S, reply) => { S.scene.turn++; const P = E.parseReply(reply); E.repair(S, P); return E.stageTurn(S, P, 'scene', { choice: 'x' }); };

/* P1 a page-made message lives in the sender's thread as an inbox entry; inbox() lists it once; the old shape comes back out for rollback */
{ const S = world(); const m = E.post(S, 'mio', 'Library at six?'); const th = E.threadsOf(S).mio;
  ok(m && m.inbox === 1 && m.seq === 1 && th.m.includes(m), 'P1 post goes into her thread as an inbox entry', m);
  E.post(S, 'airi', 'Did you eat?'); ok(E.inbox(S).map((x) => x.text).join('|') === 'Library at six?|Did you eat?', 'P1 inbox() oldest first', E.inbox(S));
  E.mirrorPhone(S); ok(Array.isArray(S.msgs) && S.msgs.length === 0 && JSON.stringify(S.chats) === '{}' && S.phone.lh === E.hash(JSON.stringify([{}, []])), 'P1 mirror (r3.1.1 B11): the old stores are saved empty, lh over them', [S.msgs, S.chats, S.phone.lh]);
  ok(E.inbox(S).length === 2 && E.threadsOf(S).mio.m.length === 1, 'P1 mirror leaves the phone as it is');
  const o = O.E.load(JSON.parse(JSON.stringify(S))); ok(O.E.inbox(o).map((x) => x.text).join('|') === 'Library at six?|Did you eat?', 'P1 the rollback (' + O.GAME.id + ' engine) keeps the phone from a lean save', O.E.inbox(o)); }

/* P2 saves both ways: r2.13.0 → r2.12.1 → r2.13.0 (with and without a change by the older release) */
{ const S = world(); E.post(S, 'mio', 'Library at six?'); E.chatThread(S, 'airi').m.push({ d: 8, min: 610, f: 'yash', t: 'Morning!' }); E.threadsOf(S).airi.note = 'kept';
  const s1 = save(N, S); const o = O.E.load(s1); ok(O.E.inbox(o).length === 1 && O.E.inbox(o)[0].text === 'Library at six?' && O.E.threadsOf(o).airi.m[0].t === 'Morning!' && O.E.threadsOf(o).airi.note === 'kept', 'P2 the rollback opens a lean save with its messages and thread state', O.E.threadsOf(o).airi);
  const back = E.load(s1); ok(back.phone.threads.airi.note === 'kept' && E.inbox(back).length === 1, 'P2 untouched by an older release: the phone is kept as written (lh matches)', back.phone.threads.airi);
  O.E.post(o, 'saki', 'Studio is freezing'); const s2 = JSON.parse(JSON.stringify(o)); const re = E.load(s2);
  ok(E.inbox(re).map((x) => x.text).join('|') === 'Library at six?|Studio is freezing', 'P2 changed by r2.12.1: the phone is rebuilt and holds the new message', E.inbox(re));
  ok(E.inbox(re).filter((x) => x.text === 'Library at six?').length === 1, 'P2 no double after the rebuild');
  { const t = JSON.parse(JSON.stringify(o)); if (O.E.mirrorPhone) O.E.mirrorPhone(t); const s3 = JSON.parse(JSON.stringify(t)); const back3 = E.load(s3); ok(E.inbox(back3).map((x) => x.text).join('|') === 'Library at six?|Studio is freezing' && back3.phone.threads.airi.note === 'kept', 'P2 saved by the rollback itself (its full old stores) and opened again here: nothing lost, nothing doubled', E.inbox(back3)); E.mirrorPhone(back3); ok(back3.msgs.length === 0 && JSON.stringify(back3.chats) === '{}', 'P2 the next save here is lean again'); }
  const old = O.E.fresh(1); O.E.bondInit(old); old.msgs.push({ d: 3, min: 500, from: 'haruka', text: 'Welcome to the building.' }); const fromOld = E.load(JSON.parse(JSON.stringify(old)));
  ok(E.inbox(fromOld).length === 1 && E.threadsOf(fromOld).haruka.m[0].text === 'Welcome to the building.', 'P2 an r2.12.0-era save (no phone) is rebuilt on load', E.threadsOf(fromOld).haruka); }

/* P3 keepThread trims chat only; page-made messages stay; texts are counted once */
{ const S = world(); const th = E.chatThread(S, 'mio'); E.post(S, 'mio', 'first page message', { day: 2, min: 600 });
  for (let i = 0; i < 100; i++) th.m.push({ d: 3 + Math.floor(i / 20), min: 600 + i, f: i % 2 ? 'mio' : 'yash', t: 'chat ' + i }); E.keepThread(th);
  ok(th.m.filter((x) => !x.inbox).length === 80 && th.m.some((x) => x.inbox && x.text === 'first page message'), 'P3 keepThread: last 80 chat messages, inbox kept', th.m.length);
  S.clock.day = 7; S.clock.min = 900; E.post(S, 'mio', 'unique-ping-7731');
  const tf = E.textsFor(S, 3).filter((x) => /unique-ping-7731/.test(x.t || x.text || '')); ok(tf.length === 1, 'P3 textsFor lists it once', tf);
  const cp = E.chatPrompt(S, 'mio', 'reply'); const p = typeof cp === 'string' ? cp : cp.prompt; ok((p.match(/unique-ping-7731/g) || []).length === 1, 'P3 her chat prompt carries it once'); }

/* S1 the scene lock: the scene's cast is where the scene is at this minute; her own day after */
{ const S = world(); S.clock.day = 9; S.clock.min = 840; E.openScene(S, { place: 'PL-TAM-CAFE' }); S.scene.here = ['yash', 'akari']; S.scene.open = true; S.scene.kind = 'scene';
  const w = E.where('akari', 9, 840, S); ok(w.place === 'PL-TAM-CAFE' && w.scene === true, 'S1 in the scene, she is at the scene', w);
  ok(!E.where('akari', 9, 841, S).scene, 'S1 only at the current minute'); ok(!E.where('akari', 9, 840, S, { noScene: true }).scene, 'S1 noScene gives her own day');
  ok(E.occupants(S, 'PL-TAM-CAFE', { day: 9, min: 840 }).some((o) => (o.id || o) === 'akari'), 'S1 the map shows her there too');
  const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); ok(!E.where('mio', L.clock.day, L.clock.min, L).scene, 'S1 never in the Lab'); }

/* W1 world beats: closing within the hour, the last train, someone due; never more than two */
{ const S = world(); let code = null, at = null; for (const c of Object.keys(G.places)) { for (let m = 600; m < 1380 && !code; m += 30) if (E.placeOpen(c, 9, m) && !E.placeOpen(c, 9, m + 60)) { code = c; at = m; } if (code) break; }
  S.clock.day = 9; S.clock.min = at; ok(!!code && E.worldBeats(S, code).includes('it closes within the hour'), 'W1 closing soon', [code, at, code && E.worldBeats(S, code)]);
  S.clock.min = 1380; const late = E.worldBeats(S, 'PL-STATION'); ok(late.some((x) => /last train around|trains have stopped/.test(x)), 'W1 late: the trains', late);
  let due = null; for (let m = 480; m < 1320 && !due; m += 15) { S.clock.min = m; for (const id of G.romance) { const now = E.where(id, 9, m, S), soon = E.where(id, 9, m + 20, S); if (soon.place && soon.place !== now.place && !/RES-30|HOME|FLAT|1K/.test(soon.place)) { due = [id, soon.place, m]; break; } } }
  if (due) { S.clock.min = due[2]; ok(E.worldBeats(S, due[1]).some((x) => /is due here soon/.test(x)), 'W1 someone due here soon', [due, E.worldBeats(S, due[1])]); } else ok(false, 'W1 found a woman on her way somewhere');
  let max = 0; for (const c of Object.keys(G.places)) for (const m of [600, 900, 1200, 1400]) { S.clock.min = m; max = Math.max(max, E.worldBeats(S, c).length); } ok(max <= 2, 'W1 never more than two beats', max); }

/* W2 spotted on the way: seeded, at most once a day each, only someone actually travelling */
{ let found = null; for (let day = 8; day <= 20 && !found; day++) for (let m = 480; m < 1320 && !found; m += 10) { const S = world(N, 'spot'); S.clock.day = day; S.clock.min = m; const r = E.spottedOnWay(S, 'PL-RES-304', 'PL-JIMBOCHO'); if (r) found = { S, r, day, m }; }
  ok(!!found, 'W2 a spotting happens somewhere in two weeks');
  if (found) { const { S, r, day, m } = found; const w = E.where(r.id, day, m, S); ok(w.travel && w.to === r.to, 'W2 she really is on her way there', [r, w]);
    const again = E.spottedOnWay(S, 'PL-RES-304', 'PL-JIMBOCHO'); ok(!again || again.id !== r.id, 'W2 not the same woman twice in a day', again);
    const T = world(N, 'spot'); T.clock.day = day; T.clock.min = m; ok(JSON.stringify(E.spottedOnWay(T, 'PL-RES-304', 'PL-JIMBOCHO')) === JSON.stringify(r), 'W2 seeded: same save, same moment, same result'); } }

/* R1 why she texts first follows the data's order */
{ const S = world(); S.clock.day = 8; S.clock.min = 1200; ok(JSON.stringify(G.chat.pingOrder) === '["plan","plannow","rough","news"]', 'R1 order is data', G.chat.pingOrder);
  S.plans.push({ id: 'pp', who: 'haruka', day: 9, slot: 'E', at: 1140, where: 'PL-TAM-CAFE', what: 'meet', notice: false }); ok(E.pingWhy(S, 'haruka') === 'plan', 'R1 a plan tomorrow comes first');
  S.plans[0].day = 12; ok(E.pingWhy(S, 'haruka') === 'plan', 'R1 any plan still counts (plannow)');
  S.plans.length = 0; const why = E.pingWhy(S, 'haruka'); ok(['rough', 'news', 'thinking'].includes(why), 'R1 otherwise rough / news / thinking', why);
  const roughDay = G.romance.map((id) => [id, E.pingWhy(S, id)]).filter((x) => x[1] === 'rough').length; ok(roughDay < G.romance.length, 'R1 not everyone had a rough day (threshold ' + G.chat.roughMins + ' min)', roughDay); }

/* G1 getting home after 22:30 away from the Residence; never at home or in the Lab */
{ const S = world(); S.clock.day = 9; S.clock.min = 1380; E.openScene(S, { place: 'PL-TAM-BAR' }); S.scene.here = ['yash', 'mio']; S.scene.open = true; S.scene.kind = 'scene';
  const p = E.buildPrompt(S, 'scene', { choice: 'x' }).prompt; ok(/GETTING HOME \(facts\): (last train around [^;]+; the ride home is \d+ min, ¥\d+|the trains have stopped); a taxi is ¥[\d,]+; he has ¥[\d,]+\. An option may weigh this; never lecture about it\./.test(p), 'G1 the facts line', (p.match(/GETTING HOME[^\n]*/) || [])[0]);
  const H = world(); H.clock.day = 9; H.clock.min = 1380; E.openScene(H, { place: 'PL-RES-304' }); H.scene.here = ['yash']; H.scene.open = true; H.scene.kind = 'scene'; ok(!/GETTING HOME/.test(E.buildPrompt(H, 'scene', { choice: 'x' }).prompt), 'G1 not at home');
  const D = world(); D.clock.day = 9; D.clock.min = 1200; E.openScene(D, { place: 'PL-TAM-BAR' }); D.scene.here = ['yash', 'mio']; D.scene.open = true; D.scene.kind = 'scene'; ok(!/GETTING HOME/.test(E.buildPrompt(D, 'scene', { choice: 'x' }).prompt), 'G1 not before 22:30');
  const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-TAM-BAR', season: 'spring', time: 'N', opening: 'already' }, {}); L.clock.min = 1380; ok(!/GETTING HOME/.test(E.buildPrompt(L, 'scene', { choice: 'x' }).prompt), 'G1 never in the Lab'); }

/* I1 IN-01 in code: a first meeting only takes her first cards; after a hard card only a soft one */
{ const S = world(); S.rel.mio.tier = 0; S.clock.day = 9; S.clock.min = 900; E.openScene(S, { place: 'PL-TAM-CAFE' }); S.scene.here = ['yash', 'mio']; S.scene.open = true; S.scene.kind = 'scene'; S.scene.card = null;
  ok(JSON.stringify(E.allowedCards(S, 'mio')) === JSON.stringify(G.chars.mio.firstCards), 'I1 tier 0: only her first cards', E.allowedCards(S, 'mio'));
  const body = '{mio:happy} "You came back. Sit, the window seat is free."\nShe sets a cup down in front of you.\n{mio:smirk} "On the house. Don\'t tell Mama."\n===\n@TIME 5\n@STATE "At the window seat in Tamayura, Mio pouring coffee."\n';
  const bad = stage(S, body + '@CARD Rough\n' + MENU); ok(!bad.result.ok && bad.result.fails.includes('IN-01 card Rough'), 'I1 a card she may not take is refused (one retry follows)', bad.result.fails);
  const S2 = world(); S2.rel.mio.tier = 0; S2.clock.day = 9; S2.clock.min = 900; E.openScene(S2, { place: 'PL-TAM-CAFE' }); S2.scene.here = ['yash', 'mio']; S2.scene.open = true; S2.scene.kind = 'scene'; S2.scene.card = null;
  const good = stage(S2, body + '@CARD Comic\n' + MENU); ok(!good.result.fails.some((x) => /IN-01/.test(x)), 'I1 an allowed card passes', good.result.fails);
  const S3 = world(); S3.rel.mio.tier = 2; S3.last3 = [{ who: ['mio'], card: 'Rough', d: 8 }]; const a = E.allowedCards(S3, 'mio'); ok(a.every((c) => G.cardSoft.includes(c)) && !a.includes('Rough'), 'I1 after Rough: only a soft card', a); }

/* U1 the reading-mode typed box: the real textarea goes into the panel (r2.12.1 only cloned Cancel and Send) */
{ const src = fs.existsSync(PAGE) ? fs.readFileSync(PAGE, 'utf8') : ''; ok(/classList\.add\('typing'\)/.test(src) && /getElementById\('typed'\)[^]{0,120}ch\.append\(ta\)/.test(src), 'U1 the page moves the typed box into the reading panel (the browser check is qa/ui-audit.js)');
  ok(/visualViewport/.test(src) && /--kb/.test(src), 'U1 the keyboard lifts the panel (--kb)'); }

console.log(`t-r2130: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
