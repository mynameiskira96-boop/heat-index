/* r3.0.2 page check: a save at the Volume 1 ending keeps its copy when opened, says so, and "Keep living" leaves the copy as the ending.
   node qa/ui-keep.js <absolute path to index.html> */
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 393, height: 739 } }); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(800); let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };
  await p.evaluate(async () => { try { await IO.init(); } catch (e) {} const S = E.fresh(1); E.bondInit(S); S.seed = 'keep'; for (const id of GAME.romance) S.rel[id].met = true; S.clock.day = 85; S.clock.min = 1320; S.arc = 'B';
    S.eventsDone.push('B-16', 'B-17', 'V1-EPI'); S.flags['fx:B-16'] = 'warned'; S.flags.volume1 = true; S.flow = 'volumeEnd'; S.today.day = 85; S.today.hubWritten = true; S.scene.place = 'PL-RES-304';
    for (let i = 0; i < 60; i++) S.log.push({ kind: 'note', d: 85, text: 'page ' + i }); IO.deviceSave(S); localStorage.removeItem('hi:r1:v1end:s1'); });
  await p.evaluate(() => UI.cont(1)); await p.waitForTimeout(1500);
  const a = await p.evaluate(() => ({ head: IO.keepHead(1), toast: (document.querySelector('.toast') || {}).textContent || '', flow: UI.S && UI.S.flow }));
  ok(a.head && a.head.day === 85 && a.head.logLen === 60, 'U1 opening a save at the ending keeps its copy', a.head);
  ok(/Volume 1 ending kept on this phone/.test(a.toast), 'U1 the player is told', a.toast);
  const btn = await p.$('button:has-text("Keep living")'); ok(!!btn, 'U2 the Keep living button is there'); if (btn) { await btn.click(); await p.waitForTimeout(1200); }
  const c = await p.evaluate(async () => { const k = await IO.keepLoad(1); return { roam: UI.S.flags.freeRoam, day: k && k.keep.day, kr: k && k.keep.st.flags.freeRoam, sig: IO.keepHead(1).sig }; });
  ok(c.roam === true && c.day === 85 && !c.kr, 'U2 roam begins; the kept copy is still the ending', c);
  ok(!errs.length, 'U3 no page errors', errs);
  console.log(`ui-keep: ${pass}/${pass + fail}`); await b.close(); process.exit(fail ? 1 : 0);
})();
