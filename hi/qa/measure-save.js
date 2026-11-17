// r2.2.4: save size over a long game (projection). node qa/measure-save.js page.html [days...]
// Grows a state the way play does (pages, memories, chronicle, texts, ledger, flags), takes 13 undo points the way a turn does,
// then measures the rewind copy, the device copy, how many undo points survive, and whether three long games fit a Safari-size quota.
const fs = require('fs'), { JSDOM } = require('jsdom'); const html = fs.readFileSync(process.argv[2], 'utf8');
const DAYS = process.argv.slice(3).map(Number).filter(Boolean); if (!DAYS.length) DAYS.push(30, 120, 365);
const QUOTA = 2.5e6; // characters (Safari: 5 MB of UTF-16)
const words = 'rain library window seat tea dabba train station Hongo Yanaka shrine bar counter lecture notes kettle umbrella festival lantern laughed promised asked quiet late letter phone message tomorrow coffee walk bridge river night morning'.split(' ');
let seedN = 7; const rnd = () => { seedN = (seedN * 1103515245 + 12345) % 2147483648; return seedN / 2147483648; };
const say = (n) => Array.from({ length: n }, () => words[Math.floor(rnd() * words.length)]).join(' ');
const ROM = ['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'];
function grow(E, days, slot) {
  const S = E.fresh(slot); for (const id of ROM) Object.assign(S.rel[id], { met: true, status: 'active', T: 3, D: 2, R: 2 });
  for (let d = 1; d <= days; d++) {
    S.clock.day = d;
    for (let p = 0; p < 12; p++) S.log.push({ n: S.log.length, d, min: 480 + p * 60, kind: 'scene', choice: say(6), prose: ('{airi} "' + say(12) + '"\n' + say(40) + '\n').repeat(6), heat: 0, menu: { kind: 'beat', opts: [1, 2, 3, 4].map((k) => ({ k: String(k), text: '[Heart] ' + say(6) })), extra: [{ k: 'T', text: 'Type your own' }] }, notes: [], md: [['airi', 'happy', 1]] });
    for (let m = 0; m < 10; m++) S.mem.push({ id: 'm' + S.mem.length, d, scene: d * 4 + (m % 4), text: say(16), who: ['yash', ROM[m % 6], ROM[(m + d) % 6]], thread: m === 0 ? 'open' : null, kind: m === 3 ? 'promise' : undefined });
    S.chronicle.push({ d, text: say(30) });
    if (d % 3 === 0) S.ledger.push({ d, scene: d * 4, who: [ROM[d % 6]], fam: 'kiss', act: 'kiss', place: 'PL-GATE' });
    S.msgs.push({ d, from: ROM[d % 6], text: say(18), shown: true });
    for (let c = 0; c < 6; c++) { const th = E.chatThread(S, ROM[(d + c) % 6]); th.m.push({ d, min: 600 + c, f: c % 2 ? 'yash' : ROM[(d + c) % 6], t: say(14) }); th.m = th.m.slice(-80); }
    S.flags['day:' + d] = d; if (d % 3 === 0) S.knows['fact:' + d] = ['yash', ROM[d % 6]];
    S.eventsDone.length < 60 && d % 5 === 0 && S.eventsDone.push('E-' + d);
  }
  return S;
}
function undoTurns(E, S, ui) { // 13 turns, each with an undo point, the way runTurn keeps them
  for (let i = 0; i < 13; i++) { S.mem.push({ id: 'u' + i, d: S.clock.day, scene: 9000 + i, text: say(16), who: ['yash', 'airi'], thread: null }); S.rel.airi.T = 3 + (i % 2); S.clock.min = 600 + i * 20;
    S.log.push({ n: S.log.length, d: S.clock.day, min: S.clock.min, kind: 'scene', choice: 'x', prose: say(300), menu: { kind: 'beat', opts: [] }, snap: E.snapshot(S) });
    if (E.packUndo) E.packUndo(S); else ui(S); }
}
const oldTrim = (S) => { let n = 0, size = 0; for (let i = S.log.length - 1; i >= 0; i--) if (S.log[i].snap) { n++; size += JSON.stringify(S.log[i].snap).length; if (n > 12 || (n > 3 && size > 1.6e6)) delete S.log[i].snap; } };
const win = () => new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://hi.test/', storageQuota: QUOTA, beforeParse(w) { w.scrollTo = () => {}; w.claude = { use: async () => null }; } });
(async () => {
  const out = []; for (const days of DAYS) {
    const dom = win(); await new Promise((r) => setTimeout(r, 300)); const w = dom.window, E = w.eval('E'), IO = w.eval('IO');
    const S = grow(E, days, 1); const stateChars = JSON.stringify(Object.assign({}, S, { log: undefined })).length;
    let t = Date.now(); undoTurns(E, S, oldTrim); const turnMs = Math.round((Date.now() - t) / 13);
    const pts = S.log.filter((e) => e.snap || e.snapD).length;
    t = Date.now(); const r = IO.deviceSave(S); const saveMs = Date.now() - t; const dev = (w.localStorage.getItem('hi:r1:s1') || '').length;
    const back = JSON.parse(JSON.stringify(S)); let devPts = 0; try { const L = await IO.loadSlot(1); devPts = L ? L.log.filter((e) => e.snap || e.snapD).length : 0; } catch (e) { devPts = 'error ' + e.message; }
    // three long games in one browser
    const S2 = grow(E, days, 2), S3 = grow(E, days, 3); undoTurns(E, S2, oldTrim); undoTurns(E, S3, oldTrim);
    const r2 = IO.deviceSave(S2); const r3 = IO.deviceSave(S3); const r1b = IO.deviceSave(S);
    out.push({ days, stateChars, undoKeptInPlay: pts, msPerTurnSnapshot: turnMs, deviceCopyChars: dev, deviceSaveMs: saveMs, deviceTrimmed: r.trimmed, undoAfterReload: devPts,
      threeSlots: [r1b, r2, r3].map((x) => (x.ok ? (x.trimmed ? 'trimmed' : x.packed ? 'packed' : 'ok') : 'FAILED')).join('/'), storageUsedChars: Math.round(IO.lsUsage() / 2) });
    dom.window.close();
  }
  console.log(JSON.stringify(out, null, 1)); process.exit(0);
})();
