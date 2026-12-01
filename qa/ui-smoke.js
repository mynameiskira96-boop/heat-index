const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const page_ = process.argv[2]; const out = process.argv[3] || 'dist/shots';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FILE_NOT_FOUND|net::|CORS policy/.test(m.text())) errs.push('console: ' + m.text()); });
  await p.goto('file://' + page_); await p.waitForTimeout(1500);
  const r = {};
  r.boot = await p.evaluate(() => !!document.querySelector('#app'));
  // a Day-3 state, Airi met, free map
  await p.evaluate(() => { const S = E.fresh(1); E.bondInit(S); S.seed = 'smoke'; S.clock.day = 3; S.clock.min = 640; S.rel.airi.met = true; S.today.day = 3; S.today.hubWritten = true; S.scene.place = 'PL-RES-304'; UI.S = S; UI.render(); });
  await p.waitForTimeout(400);
  r.tabs = await p.evaluate(() => [...document.querySelectorAll('#tabs button')].map((x) => x.textContent.trim()));
  await p.screenshot({ path: out + '/1-dock.png' });
  // journal: Threads and Calendar only
  await p.evaluate(() => UI.journalSheet()); await p.waitForTimeout(400);
  r.journalSegs = await p.evaluate(() => [...document.querySelectorAll('.sheet .seg button, .sheet [role=tab]')].map((x) => x.textContent.trim()));
  await p.screenshot({ path: out + '/2-journal.png' });
  await p.evaluate(() => { const s = document.querySelector('.sheet'); if (s) s.remove(); });
  // the map, then walk to Econ 1 (Airi is there on Friday 10:40)
  await p.evaluate(() => UI.showMap()); await p.waitForTimeout(600); await p.screenshot({ path: out + '/3-here-304.png' });
  await p.evaluate(() => UI.mapOp(['go', 'PL-ECON1'])); await p.waitForTimeout(2500);
  r.here = await p.evaluate(() => ({ title: (document.querySelector('.hv-title') || {}).textContent, mood: (document.querySelector('.hv-mood') || {}).textContent, who: [...document.querySelectorAll('.wmap .who-card, .wmap [data-who], .hv-who *')].slice(0, 6).map((x) => x.textContent.trim()).filter(Boolean).slice(0, 4), airiAt: E.where('airi', 3, UI.S.clock.min, UI.S).place, clock: E.hhmm(UI.S.clock.min) }));
  await p.screenshot({ path: out + '/4-here-econ1.png' });
  // a scene in progress: the Map tab asks before leaving
  await p.evaluate(() => { const S = UI.S; S.mapOn = false; E.openScene(S, { place: 'PL-LIB' }); S.scene.here = ['yash']; S.flow = 'menu'; document.querySelectorAll('.wmap').forEach((x) => x.remove()); UI.render(); });
  await p.waitForTimeout(400); await p.evaluate(() => { document.body.inert = false; document.querySelectorAll('[inert]').forEach((x) => (x.inert = false)); const b = [...document.querySelectorAll('#tabs button')].find((x) => /Map/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(500);
  r.leaveCard = await p.evaluate(() => (document.querySelector('.card, .ovl, [role=dialog]') || {}).textContent || null);
  await p.screenshot({ path: out + '/5-leave-card.png' });
  await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Leave'); if (b) b.click(); }); await p.waitForTimeout(1500);
  r.afterLeave = await p.evaluate(() => ({ open: UI.S.scene.open, mapOn: UI.S.mapOn }));
  await p.screenshot({ path: out + '/6-after-leave.png' });
  r.small = await p.evaluate(() => [...document.querySelectorAll('button')].filter((x) => { const b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.height < 40 || b.width < 40); }).map((x) => (x.textContent || x.getAttribute('aria-label') || '').trim().slice(0, 20)).slice(0, 10));
  console.log(JSON.stringify(r, null, 1)); console.log('ERRORS', errs.length, errs.slice(0, 10)); await b.close();
})();

