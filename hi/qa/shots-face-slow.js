// r2.2.6: the speaker's face on a slow line (10 KB/s). The same person changes expression to one whose atlas has not arrived:
// her previous face must stay (a stand-in) until the new one loads, never a blank square. node qa/shots-face-slow.js <url of the built page> <outdir>
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const errs = [];
  const ctx = await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(String(e)));
  const cdp = await ctx.newCDPSession(pg); await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await pg.addInitScript(() => { localStorage.setItem('hi:adult', '1'); indexedDB.deleteDatabase('hi-art'); }); await pg.goto(process.argv[2]); await pg.waitForTimeout(800);
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 10 * 1024, uploadThroughput: 10 * 1024 });
  await pg.evaluate(() => { const S = E.fresh(1); S.clock.day = 43; S.clock.min = 900; Object.assign(S.rel.mio, { met: true, status: 'active', T: 2, D: 1, R: 1 }); Object.assign(S.scene, { n: 9, kind: 'scene', place: 'PL-TAM-CAFE', here: ['yash', 'mio'], open: true, startMin: 900, heat: 0 });
    const raw = '{mio:shy} "You came back."\n{mio:laugh} "Koji owes me a hundred yen."\n{mio:sad} "Long day, though."\n===\n@HEAT 0\n===\nMENU beat\n1. [Heart] Sit (warm)\n2. [Wit] Ask (teasing)\n3. [Slice] Wait (easy)';
    const P = E.parseReply(raw); const fm = E.finalMenu(S, P); S.log = [{ n: 0, d: 43, min: 900, kind: 'scene', choice: 'begin', prose: P.prose, md: P.md, menu: fm, snap: E.snapshot(S) }]; S.flow = 'menu'; S.set.motion = false; UI.S = S; UI.render(); UI.showFlow(); });
  const face = () => pg.evaluate(() => { const i = document.querySelector('.vn .vbox .vface img'); return i ? { pic: i.getAttribute('data-pic').replace(/^.*\//, ''), shown: !!i.getAttribute('src'), tier: i.dataset.tier } : null; });
  let t0 = Date.now(), f = null; while (Date.now() - t0 < 90000) { f = await face(); if (f && f.shown) break; await pg.waitForTimeout(250); }
  console.log('first face', JSON.stringify(f), 'after', Date.now() - t0, 'ms'); await pg.screenshot({ path: `${process.argv[3]}/s0.png` });
  let blank = 0; for (let k = 1; k <= 2; k++) { await pg.evaluate(() => document.querySelector('.vn .vbox').click()); await pg.waitForTimeout(120); f = await face(); if (!f || !f.shown) blank++; console.log('page', k, 'right after the tap', JSON.stringify(f)); await pg.screenshot({ path: `${process.argv[3]}/s${k}.png` });
    t0 = Date.now(); while (Date.now() - t0 < 90000) { f = await face(); if (f && +f.tier > 0) break; await pg.waitForTimeout(250); } console.log('  its own face after', Date.now() - t0, 'ms', JSON.stringify(f)); }
  console.log(blank ? 'FACE-SLOW FAIL: blank squares ' + blank : 'FACE-SLOW PASS', 'errors', JSON.stringify(errs)); await b.close(); process.exit(blank || errs.length ? 1 : 0); })();
