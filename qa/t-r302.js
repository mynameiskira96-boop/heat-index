/* r3.0.2: the Volume 1 ending keepsake (IO.keepV1 / keepLoad / keepDelete). Runs the real io.js against an in-memory phone storage
   and an in-memory cloud. Zero model calls. node qa/t-r302.js <engine.cjs> <io.js> <previous engine.cjs> */
const path = require('path'), fs = require('fs');
const store = new Map(); let full = null; /* full: a key prefix whose writes fail (a full phone) */
const LS = { get length() { return store.size; }, key: (i) => [...store.keys()][i], getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { if (full && k.startsWith(full)) throw new Error('QuotaExceeded'); store.set(k, String(v)); }, removeItem: (k) => store.delete(k) };
global.window = global; global.localStorage = LS;
const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const O = require(path.resolve(process.argv[4] || 'dist/prev/engine.cjs'));
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 300) : ''); } };
/* in-memory cloud: doc(path).get/set/delete/acquire */
const docs = new Map(); let online = true;
const db = { doc: (p) => ({ get: async () => { if (!online) throw new Error('offline'); return { exists: docs.has(p), data: () => JSON.parse(JSON.stringify(docs.get(p))) }; }, set: async (d) => { if (!online) throw new Error('offline'); docs.set(p, JSON.parse(JSON.stringify(d))); }, delete: async () => { docs.delete(p); }, acquire: async () => ({ acquired: true }) }) };
global.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null) };
const src = fs.readFileSync(path.resolve(process.argv[3] || 'src/io.js'), 'utf8');
const IO = new Function('E', 'GAME', src + '\nreturn IO;')(E, G);
const prose = (() => { try { const T = require('./fixtures/trail-lab204-r2130.json'); return T.map((t) => t.reply || '').filter(Boolean).join(' '); } catch (e) { return 'She laughs and the rain keeps on against the window. '.repeat(200); } })();
const ending = (pages = 420) => { const S = E.fresh(1); E.bondInit(S); S.seed = 'k302'; for (const id of G.romance) { S.rel[id].met = true; S.rel[id].bond = 70; } S.clock.day = 85; S.clock.min = 1320; S.arc = 'B';
  S.eventsDone.push('B-16', 'B-17', 'V1-EPI'); S.flags['fx:B-16'] = 'warned'; S.flags.volume1 = true; S.flow = 'volumeEnd';
  for (let i = 0; i < pages; i++) { const o = (i * 977) % Math.max(1, prose.length - 1400); S.log.push({ kind: i % 7 ? 'scene' : 'note', d: 1 + Math.floor(i / 5), text: prose.slice(o, o + 600 + (i % 5) * 160) }); }
  S.meta.saveNo = 37; return S; };

(async () => {
  await IO.init();
  /* K1 nothing kept before the ending, or in the lab */
  { const S = E.fresh(1); S.log.push({ kind: 'note', text: 'x' }); const r = await IO.keepV1(S); ok(!r.wrote && !IO.keepHead(1), 'K1 nothing kept before the epilogue');
    const L = ending(); L.lab = { women: ['mio'] }; L.slot = 'lab'; ok(!(await IO.keepV1(L)).wrote, 'K1 never for a Scene Lab game'); }
  /* K2 kept at the ending: this phone and the cloud */
  const S = ending(); const keys0 = Object.keys(S).sort().join(); const r = await IO.keepV1(S);
  ok(r.ok && r.wrote && r.device && r.cloud, 'K2 kept on the phone and in the account', r);
  ok(Object.keys(S).sort().join() === keys0 && !JSON.stringify(S.flags).includes('v1end'), 'K2 the save itself is not touched (no new field)');
  const h = IO.keepHead(1); ok(h && h.day === 85 && h.logLen === 420 && h.cloud === true, 'K2 the phone copy says day, length and that the cloud has it', h);
  const raw = LS.getItem('hi:r1:v1end:s1'); const bytes = raw.length * 2; ok(bytes < 400000, 'K2 packed size is small', bytes); console.log('  K2 size: ' + Math.round(bytes / 1024) + ' KB on the phone (' + raw.length + ' chars), state+150 pages unpacked ' + Math.round(JSON.stringify(S).length / 1024) + ' KB whole game');
  ok(docs.has('data/users/u1/s1-v1end') && docs.get('data/users/u1/s1-v1end').parts >= 1, 'K2 the cloud head and parts exist');
  /* K3 kept once: the same ending is not written again */
  { const n = docs.size; const r2 = await IO.keepV1(S); ok(!r2.wrote && r2.ok, 'K3 the same ending is not written again', r2); ok(docs.size === n, 'K3 no new cloud writes'); }
  /* K4 read back: the ending as it was, and it loads as a game */
  { const k = await IO.keepLoad(1); ok(k && k.keep.seed === 'k302' && k.keep.day === 85 && k.keep.min === 1320, 'K4 read back from the phone', k && k.head);
    ok(k.keep.log.length === IO.DEVICE_LOG && k.keep.logBase === 420 - IO.DEVICE_LOG && k.keep.log[k.keep.log.length - 1].text === S.log[S.log.length - 1].text, 'K4 the last pages kept, numbered from the whole history');
    ok(!k.keep.log.some((e) => e.snap || e.snapD || e.snapS), 'K4 no undo points inside');
    const st = Object.assign({}, k.keep.st, { log: k.keep.log }); const L = E.load(JSON.parse(JSON.stringify(st)));
    ok(L.flags.volume1 && !L.flags.freeRoam && L.flow === 'volumeEnd' && L.clock.day === 85 && L.rel.mio.bond === 70, 'K4 the kept ending loads as a game at the volume\'s end', { f: L.flags.volume1, fl: L.flow, d: L.clock.day });
    const L2 = O.E.load(JSON.parse(JSON.stringify(st))); ok(L2.flags.volume1 && L2.clock.day === 85, 'K4 the previous release loads it too'); }
  /* K5 free roam never touches the kept ending */
  { ok(E.startRoam(S) && S.flags.freeRoam, 'K5 roam begins'); S.clock.day = 110; S.log.push({ kind: 'note', text: 'a July day' }); const r3 = await IO.keepV1(S); ok(!r3.wrote, 'K5 nothing written in free roam');
    const k = await IO.keepLoad(1); ok(k.keep.day === 85 && !k.keep.st.flags.freeRoam && k.keep.logLen === 420, 'K5 the copy is still the ending, not July'); }
  /* K6 from the cloud when the phone lost it */
  { LS.removeItem('hi:r1:v1end:s1'); const k = await IO.keepLoad(1); ok(k && k.keep.day === 85 && k.keep.logLen === 420, 'K6 read back from the account'); }
  /* K7 a damaged copy is refused, never half-read */
  { const p = 'data/users/u1/s1-v1end-0'; const d = docs.get(p).d; docs.set(p, { d: d.slice(0, -40) + 'x'.repeat(40) }); ok((await IO.keepLoad(1)) === null, 'K7 a damaged copy is refused'); docs.set(p, { d }); ok(!!(await IO.keepLoad(1)), 'K7 restored part reads again'); }
  /* K8 rewind and a new ending (still before roam) replaces it */
  { const T = ending(); await IO.keepV1(T); T.log.splice(400); T.clock.min = 1290; const r4 = await IO.keepV1(T); ok(r4.wrote && r4.ok, 'K8 a changed ending is kept again'); const k = await IO.keepLoad(1); ok(k.keep.logLen === 400 && k.keep.min === 1290, 'K8 the new ending replaced the old', k && k.head); }
  /* K9 a full phone: the account still keeps it; offline and full: said, not silent */
  { await IO.deleteSlot(1); ok(!IO.keepHead(1) && !docs.has('data/users/u1/s1-v1end'), 'K9 deleting the slot deletes the kept ending (phone and account)');
    full = 'hi:r1:v1end'; const T = ending(); const r5 = await IO.keepV1(T); ok(r5.ok && !r5.device && r5.cloud, 'K9 full phone: kept in the account', r5);
    await IO.keepDelete(1); online = false; const r6 = await IO.keepV1(ending()); ok(r6.wrote && !r6.ok, 'K9 full and offline: reported as not kept', r6); full = null;
    const r7 = await IO.keepV1(ending()); ok(r7.ok && r7.device && !r7.cloud, 'K9 offline: kept on the phone', r7);
    online = true; const r8 = await IO.keepV1(ending()); ok(r8.wrote && r8.cloud && r8.device, 'K9 back online: the account gets its copy', r8); ok(IO.keepHead(1).cloud === true, 'K9 the phone copy now says the account has it'); }
  /* K10 slots stay apart */
  { const T = ending(); T.slot = 2; T.seed = 'other'; await IO.keepV1(T); const a = await IO.keepLoad(1), b = await IO.keepLoad(2); ok(a.keep.seed === 'k302' && b.keep.seed === 'other', 'K10 each slot keeps its own ending'); }
  /* K11 the regular saves are unchanged by r3.0.2 (format) */
  { const T = ending(); const d = IO.deviceSave(T); ok(d.ok, 'K11 device save still works'); const dv = JSON.parse(LS.getItem('hi:r1:s1')); ok(!('v1end' in dv) && !('keep' in dv.st), 'K11 no keepsake inside the regular save'); }
  console.log(`t-r302: ${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log('  CRASH', e && e.stack); process.exit(1); });
