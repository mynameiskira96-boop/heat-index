/* r3.3.0: the dialogue style sheet for the owner: every line type in every romance lead's colour, one picture.
   node tools/style-sheet.js <abs path to dist/index.html> <out.png> */
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const [page_, out] = process.argv.slice(2);
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { window.claude = { use: () => Promise.reject(new Error('no')) }; });
  await p.goto(page_.startsWith('http') ? page_ : 'file://' + page_); await p.waitForTimeout(1200);
  await p.evaluate(() => { const S = E.fresh(1); E.bondInit(S); S.seed = 'sheet'; S.clock.day = 2; S.clock.min = 1180; for (const w of GAME.romance) S.rel[w].met = true; S.today.day = 2; E.openScene(S, { event: 'A-04' }); S.set.motion = false; UI.S = S; UI.render(); });
  const shots = []; const W = ['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'];
  const play = async (w, script) => p.evaluate(([w, script]) => { const sm = E.stripMoods(E.normalizeScript(script)); const e = { n: 1, d: 2, min: 1180, kind: 'scene', prose: sm.prose, md: sm.md }; UI.S.scene.here = [w]; UI.S.log.push(e); UI.vnPlay(e); }, [w, script]);
  for (const w of W) {
    const nm = await p.evaluate((w) => GAME.chars[w].name.split(' ')[0], w);
    await play(w, `{${w}:happy} "You came. I wasn't sure you **would**."\n{${w}:shy} *tucks her hair behind her ear and looks at the river*\n{${w}:want} "Mm— ah—"\n~ ${nm} is waiting for me to say it first.\nThe lanterns along the canal flicker on, one by one.\n♪ A train hums over the bridge.\n{yash:teasing} *you lean on the rail beside her* "Then I'll stay."`);
    for (let i = 0; i < 7; i++) {
      const box = await p.$('.vn .vbox'); if (!box) break; await p.waitForTimeout(450);
      shots.push({ w, i, png: (await box.screenshot()).toString('base64') });
      const nx = await p.$('.vn .vbox .vnext'); if (!nx) break; await p.evaluate(() => { const b = document.querySelector('.vn .vbox'); b.click(); });
    }
  }
  const html = `<body style="margin:0;background:#0b090d;font:12px -apple-system,sans-serif;color:#aaa"><div style="display:grid;grid-template-columns:repeat(7,330px);gap:10px;padding:14px">${['speech + bold', 'action', 'vocal', 'thought', 'narration', 'ambient', 'Yash: action + speech'].map((t) => `<div style="color:#d9b56c">${t}</div>`).join('')}${shots.map((s) => `<img style="width:330px" src="data:image/png;base64,${s.png}">`).join('')}</div></body>`;
  const q = await b.newPage({ viewport: { width: 2420, height: 400 } }); await q.setContent(html); await q.waitForTimeout(300);
  await q.screenshot({ path: out, fullPage: true }); console.log(shots.length, 'boxes', errs.length ? 'ERR ' + errs.join(' | ') : 'no page errors'); await b.close();
})();
