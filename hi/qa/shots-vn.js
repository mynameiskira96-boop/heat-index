// VN-mode sweep at 393×739 (and 393×600). node qa/shots-vn.js <build> <outdir>
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const path = require('path');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] });
  const errs = []; const out = process.argv[3];
  for (const [vh, tag] of [[739, ''], [600, '-short']]) {
    const ctx = await b.newContext({ viewport: { width: 393, height: vh }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    await pg.addInitScript(() => { localStorage.setItem('hi:adult', '1'); }); await pg.goto('file://' + path.resolve(process.argv[2])); await pg.waitForTimeout(600);
    const setup = async (o) => { await pg.evaluate((o) => { const S = E.fresh(1); S.clock.day = 35; S.clock.min = o.min || 1140; Object.assign(S.rel.airi, { met: true, status: 'active', T: 3, D: 2, R: 2, X: 0, interlude: true });
      Object.assign(S.scene, { n: 5, kind: o.kind || 'scene', place: o.place || 'PL-JIMBOCHO', here: o.here || ['airi'], open: true, startMin: S.clock.min, heat: 0 }); S.set.read = 'vn';
      const opts = [{ k: '1', text: '[Story] Ask Genda quietly who the man in the tidy suit was.', tone: 'careful' }, { k: '2', text: '[Slice] Say goodnight, thank him for the key, and go up the stairs.', tone: 'warm' }, { k: '3', text: '[Wit] Ask Genda, lightly, which of the two identical notices is the real one.', tone: 'funny' }, { k: '4', text: '[Heart] Ask whether the empty hook near the top of the rack is meant for someone.', tone: 'curious' }];
      S.log = [{ n: o.n || 0, d: 35, min: S.clock.min, kind: o.kind || 'scene', choice: 'begin', prose: o.prose, md: o.md, menu: { kind: 'fork', opts, extra: [{ k: 'M', text: 'Choose several' }, { k: 'T', text: 'Type your own' }] } }]; S.flow = 'menu'; UI.S = S; UI.render(); UI.showFlow(); }, o); await pg.waitForTimeout(900); };
    const long = 'You could ask him now, while the lobby is empty and the only witness is a lamp. Or you could say goodnight and carry the question up the stairs with you, one more thing in the pocket that you have not declared. The lamp hums. Somewhere above, a door closes, and the building settles around the sound like a held breath let go.';
    await setup({ kind: 'hub', here: [], place: 'PL-RES-LOBBY', prose: long }); await pg.evaluate(() => { for (let i = 0; i < 3; i++) document.querySelector('.vbox') && document.querySelector('.vbox').click(); }); await pg.waitForTimeout(500); await pg.screenshot({ path: `${out}/vn1-hub-menu${tag}.png` });
    await setup({ n: 7, prose: 'Rain ticks on the bookshop window. Airi waves from the doorway.\n{airi} "Over here! You actually came."\n{airi} "I saved the window seat. Well. I put my bag on it and glared at anyone who looked."\nShe leans in closer, voice dropping.\n{airi} "…You were looking at me. Not the page."\n{yash} "Was I?"\n{airi} "Anyway! Coffee. You are buying."', md: [['airi', 'happy', 1], ['airi', 'tease', 2], ['airi', 'flustered', 3], ['airi', 'happy', 4]] });
    const tap = async (name) => { await pg.evaluate(() => document.querySelector('.vbox').click()); await pg.waitForTimeout(1100); await pg.screenshot({ path: `${out}/${name}${tag}.png` }); };
    await pg.evaluate(() => UI.vnPlay(UI.S.log[0])); await pg.waitForTimeout(600); await pg.screenshot({ path: `${out}/vn2-narr${tag}.png` });
    await tap('vn3-full'); await tap('vn4-mid'); await tap('vn5-lean'); await tap('vn6-close');
    if (!tag) { await pg.evaluate(() => document.querySelector('.vface').click()); await pg.waitForTimeout(600); await pg.screenshot({ path: `${out}/vn7-popup.png` }); await pg.evaluate(() => document.querySelector('.vpx').click()); }
    await tap('vn8-yash'); await tap('vn9-stepback-menu');
    console.log(tag, 'shots', await pg.evaluate(() => [...document.querySelectorAll('.vfig')].map((f) => f.className).join(',')), 'box h', await pg.evaluate(() => document.querySelector('.vbox').getBoundingClientRect().height | 0));
    await ctx.close();
  }
  console.log('errors:', errs.length ? errs.slice(0, 5).join(' | ') : 'none'); await b.close();
})();
