// r2.0.16: prompt tokens in everyday situations (first turn, later turn, no woman, chats). node qa/measure-lean.js page.html
const fs = require('fs'), { JSDOM } = require('jsdom'); const html = fs.readFileSync(process.argv[2], 'utf8');
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://hi.test/', beforeParse(w) { w.scrollTo = () => {}; w.claude = { use: async () => null }; } });
setTimeout(() => { const E = dom.window.eval('E'); const out = {};
  const st = (here, place, turn) => { const S = E.fresh(1); S.clock.day = 20; S.clock.min = 1200; for (const id of ['airi', 'mio']) Object.assign(S.rel[id], { met: true, status: 'active', T: 2, D: 2, R: 2, interlude: true }); for (let i = 0; i < 120; i++) S.mem.push({ id: 'm' + i, d: 1 + (i % 19), scene: i, text: 'A remembered fact number ' + i + ' about April at Tamayura.', who: ['yash', 'mio', 'airi'], thread: i % 30 ? null : 'open' }); S.log.push({ n: 0, kind: 'scene', d: 20, min: 1180, prose: '{mio} "You came."\nShe slides a glass across the bar.\n~ Don\'t say anything weird.', menu: null }); Object.assign(S.scene, { n: 9, kind: 'scene', place, here, open: true, turn, startMin: 1180 }); return S; };
  out.scene_mio_first = E.buildPrompt(st(['mio', 'koji'], 'PL-TAM-BAR', 0), 'scene', { choice: 'x' }).tokens;
  out.scene_mio_later = E.buildPrompt(st(['mio', 'koji'], 'PL-TAM-BAR', 3), 'scene', { choice: 'x' }).tokens;
  out.scene_raghav_later = E.buildPrompt(st(['raghav'], 'PL-RES-304', 3), 'scene', { choice: 'x' }).tokens;
  { const S = st([], 'PL-GATE', 0); S.today.played = ['M']; E.openHub(S); out.hub_later = E.buildPrompt(S, 'hub', { choice: 'x' }).tokens; }
  out.chat_airi = E.chatPrompt(st([], 'PL-GATE', 0), 'airi', 'reply').tokens; out.chat_family = E.chatPrompt(st([], 'PL-GATE', 0), 'vermas', 'reply').tokens; out.chat_raghav = E.chatPrompt(st([], 'PL-GATE', 0), 'raghav', 'reply').tokens;
  console.log(JSON.stringify(out)); process.exit(0); }, 300);
