// Drives the real UI from the end of Arc A through all of May (weekly or daily pace) with a scripted writer.
// node qa/flow-sim-may.js dist/heat-index-r2.html [week|day]
const fs = require('fs'), { JSDOM, VirtualConsole } = require('jsdom');
const html = fs.readFileSync(process.argv[2], 'utf8'); const pace = process.argv[3] || 'week';
const R = (p, l = [], m = 'MENU open') => `${p}\n===\n${['@HEAT 0', ...l].join('\n')}\n===\n${m}`;
const calls = []; let clock = 0;
const writer = (input, o) => {
  const kind = /This is a HUB/.test(input) ? 'hub' : /This is a MONTAGE/.test(input) ? 'montage' : /Write ◇ INTERLUDE/.test(input) ? 'interlude' : 'scene';
  const ev = (input.match(/EVENT ([AB]-\w+)/) || [])[1]; const hubEv = (input.match(/HUB ([AB]-\w+)/) || [])[1]; calls.push(kind + (ev ? ':' + ev : '') + (hubEv ? ':' + hubEv : ''));
  const now = (input.match(/NOW: Day \d+, \w+ \d+ \w+ 2026, (\d\d):(\d\d)/) || []); const m0 = now[1] ? (+now[1]) * 60 + (+now[2]) : 600; const end = Math.min(m0 + 90, 1430); const hh = `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
  let txt;
  if (kind === 'hub') txt = R('The day opens. {raghav} "Chai?"', ['@CLOCK ' + hh], 'MENU hub\n1. [Slice] Study in the stacks {go:PL-LIB}\n2. [Slice] Walk the lanes {go:PL-GATE}\n3. [Hands] Cook something {go:PL-RES-KITCH}\n4. [Story] Back to your room {go:PL-RES-304}');
  else if (kind === 'interlude') txt = '◇ INTERLUDE — Someone, night\nA cup set down.\n===\n@MEM "a quiet thing"\n===\nMENU open';
  else if (kind === 'montage') txt = 'The days go by: classes, rain, a message or two.\n===\n@CHRONICLE "the week moved"\n===\nMENU open';
  else txt = R('Something happens. {yash} "Arre."', ['@CLOCK ' + hh, '@MEM who=yash "a thing happened"', '@END scene']);
  return Promise.resolve().then(() => { o.onText && o.onText({ text: txt }); return { text: txt }; });
};
const db = new Map(); const dbapi = { doc: (p) => ({ get: async () => ({ exists: db.has(p), data: () => JSON.parse(JSON.stringify(db.get(p))) }), set: async (d) => { db.set(p, JSON.parse(JSON.stringify(d))); }, delete: async () => db.delete(p), acquire: async () => ({ acquired: true }) }) };
const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', (e) => { if (!/Not implemented/.test(String(e))) errs.push(String(e)); });
const dom = new JSDOM(html, { url: 'https://hi.test/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc, beforeParse(w) { w.scrollTo = () => {}; w.localStorage.setItem('hi:adult', '1'); const caps = { sample: writer, db: dbapi, user: { id: async () => 'u1' }, downloads: { save: async () => {} } }; w.claude = { use: async (n) => caps[n] || null }; } });
const w = dom.window; const sl = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  await sl(100); const UI = w.eval('UI'), IO = w.eval('IO'), E = w.eval('E'); await IO.init();
  const S = E.fresh(1); S.clock.day = 30; S.clock.min = 1400; S.eventsDone = ['A-24']; S.flags['C08-ARC-B-OPEN'] = true; S.flow = 'arcEnd';
  for (const [id, st] of Object.entries({ airi: { T: 2, D: 2, R: 2, X: 0 }, mio: { T: 2, D: 2, R: 2, X: 1 }, akari: { T: 2, D: 1, R: 2, X: 0 }, saki: { T: 1, D: 2, R: 1, X: 1 }, kaede: { T: 1, D: 0, R: 1, X: 0 }, haruka: { T: 0, D: 0, R: 1, X: 0 } })) Object.assign(S.rel[id], st, { met: true, status: 'active', lastSeen: 29 });
  S.flags['AKARI-SECRET'] = true; S.rap.raghav = 2; S.quests['Q-YASH-PERM'] = 5; S.flags.permSubmitDay = 26; S.flags.permExp = 0;
  S.log.push({ kind: 'scene', d: 30, min: 1300, choice: 'begin the scene', prose: 'The table.' }, { kind: 'scene', d: 30, min: 1320, choice: '[Heart] Ask Mio what she wants to do', prose: 'She decides.' });
  UI.S = S; UI.render(); UI.showFlow();
  const btn = [...w.document.querySelectorAll('#menu button')].find((b) => (pace === 'week' ? /Weekly/ : /Day by day/).test(b.textContent)); btn.click(); await sl(80);
  let steps = 0, mapSteps = 0; const flows = {};
  while (steps++ < 4000) {
    if (UI.S.flow === 'releaseEnd') break;
    const card = w.document.querySelector('.cardov'); if (card) { card.querySelector('button').click(); await sl(30); continue; }
    const sheetOpt = w.document.querySelector('.sheet .opt'); if (sheetOpt) { sheetOpt.click(); await sl(30); continue; }
    const m = w.document.querySelector('#menu'); const prim = m.querySelector('button.primary'); if (prim) { flows[UI.S.flow] = (flows[UI.S.flow] || 0) + 1; prim.click(); await sl(40); continue; }
    const o = m.querySelector('.opt'); if (o) { o.click(); await sl(40); continue; }
    const go = [...m.querySelectorAll('button')].find((b) => /Go on|Continue|Let this time pass|Sleep/.test(b.textContent)); if (go) { go.click(); await sl(40); continue; }
    const wm = w.document.querySelector('.wmap'); /* r2.2.1c: since r2.1 the free day is the map; play it like a player who lets the day pass (sleep where possible, else wait) */
    if (wm) { const acts = [...wm.querySelectorAll('button')]; const b = acts.find((x) => /^Go to sleep/.test(x.textContent.trim())) || acts.find((x) => /^Wait a while/.test(x.textContent.trim())); if (b && !b.disabled) { mapSteps++; b.click(); await sl(20); continue; } }
    console.log('STUCK at day', UI.S.clock.day, UI.S.flow, wm ? 'map: ' + [...wm.querySelectorAll('.mact,.mwho button')].map((x) => x.textContent.trim()).join(' | ') : m.textContent.slice(0, 200)); break;
  }
  const L = UI.S; const kinds = {}; for (const c of calls) { const k = c.split(':')[0]; kinds[k] = (kinds[k] || 0) + 1; }
  console.log(JSON.stringify({ pace, endDay: L.clock.day, flow: L.flow, arc: L.arc, steps, mapSteps, calls: calls.length, byKind: kinds, events: L.eventsDone.filter((e) => /^B/.test(e)), montages: L.log.filter((e) => e.kind === 'montage').length, permResult: L.flags.permResult, a24: L.flags.a24, purse: L.yash.purse, standing: L.yash.standing, msgs: L.msgs.map((m) => m.from).join(','), errors: errs.slice(0, 5) }, null, 1));
  process.exit(errs.length || L.flow !== 'releaseEnd' ? 1 : 0);
})().catch((e) => { console.log('THREW', e.stack, errs); process.exit(1); });
