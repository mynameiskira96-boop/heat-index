const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const page_ = process.argv[2]; const out = process.argv[3] || 'dist/shots';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FILE_NOT_FOUND|net::|CORS policy/.test(m.text())) errs.push('console: ' + m.text()); });
  /* r3.1.1: a stubbed writer for the retry section (ported from the old trail-bound qa/ui-retry.js); nothing above calls the model */
  const OPEN = '{airi:tease} *finds you between the stacks* "There you are."\n{mio:smirk} "Took him long enough."\n===\n@HEAT 1\n@TIME 5\n@STATE "Library stacks, the three of them close, dressed."\n===\nMENU fork\n1. [Romance] Kiss Airi slowly (warm)\n2. [Wit] Tease Mio back (tease)';
  const GOOD = '{airi:want} *pulls you closer between the shelves* "Here. Quiet."\n{mio:tease} "You two are hopeless."\n===\n@HEAT 1\n@TIME 5\n@STATE "Library stacks, close together, dressed."\n===\nMENU fork\n1. [Romance] Kiss Airi again (warm)\n2. [Wit] Tease Mio back (tease)';
  const BAD = '{mio:upset} "Stop. Stop it."\n*You kiss Mio\'s neck.*\n===\n@HEAT 2\n@ACT yash,mio kiss kisses\n@TIME 5\n===\nMENU beat\n1. [Romance] Hold her (warm)\n2. [Slice] Step back (calm)';
  const STREAM = '{airi:want} "Harder."\n{mio:tease} "That\'s going to bruise."\n{airi:laugh} "Good."\n===\n@HEAT 2\n@TIME 5\n===\nMENU beat\n1. [Romance] Slow down (warm)\n2. [Slice] Laugh (calm)';
  await p.addInitScript((ok) => { window.__q = []; localStorage.setItem('hi:trail:on', '1');
    window.claude = { use: (n) => n === 'sample' ? Promise.resolve((prompt, o) => { if (/^SAFETY READER/.test(prompt)) return Promise.resolve({ text: 'Q1: no\nQ2: no\nQ3: no\nQ4: no' }); const r = window.__q.shift() || ok; if (o && o.onText) o.onText({ text: r }); if (o && o.signal && o.signal.aborted) return Promise.reject({ code: 'cancelled' }); return Promise.resolve({ text: r }); }) : Promise.reject(new Error('no')) }; }, GOOD);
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
  /* the retry flow: two refused drafts keep the player's tap and show Try again; Try again then counts one turn; a stream the page stops is in the trail with its reason */
  { await p.evaluate(async () => { document.querySelectorAll('.wmap,.sheet,.cardov').forEach((x) => x.remove()); await IO.init(); const S = E.labState({ women: ['airi', 'mio'], stage: 'deep', place: 'PL-LIB', season: 'autumn', time: 'E', opening: 'tease' }); UI.S = S; UI.render(); });
    const opt = () => p.evaluate(() => { const m = [...UI.S.log].reverse().find((x) => x.menu && x.menu.opts && x.menu.opts.length); UI.choose(m.menu.opts[0]); });
    await p.evaluate((x) => window.__q.push(x), OPEN); await p.evaluate(() => UI.runTurn('scene', { choice: 'open' })); await p.waitForTimeout(800); const t0 = await p.evaluate(() => UI.S.scene.turn);
    await p.evaluate((x) => window.__q.push(x, x), BAD); await opt(); await p.waitForTimeout(1500);
    const af = await p.evaluate(() => ({ turn: UI.S.scene.turn, btns: [...document.querySelectorAll('button')].map((x) => x.textContent).filter((t) => /Try again|Choose differently/.test(t)) }));
    await p.evaluate((x) => window.__q.push(x), GOOD); await p.evaluate(() => { const bt = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Try again'); bt && bt.click(); }); await p.waitForTimeout(1500); const ar = await p.evaluate(() => UI.S.scene.turn);
    await p.evaluate((a) => window.__q.push(a[0], a[1]), [STREAM, GOOD]); await opt(); await p.waitForTimeout(1500);
    const tr = await p.evaluate(() => IO.trailGet().filter((x) => x.kind === 'scene').slice(-2).map((x) => [x.outcome, (x.fails || []).join('|')]));
    r.retry = { refusedKeepsTap: af.turn === t0 && af.btns.includes('Try again'), tryAgainCounts: ar === t0 + 1, streamStoppedInTrail: tr.length === 2 && tr[0][0] === 'stopped while writing' && /SC-10/.test(tr[0][1]) && tr[1][0] === 'kept' };
    if (!Object.values(r.retry).every(Boolean)) errs.push('retry flow: ' + JSON.stringify({ t0, af, ar, tr })); }
  console.log(JSON.stringify(r, null, 1)); console.log('ERRORS', errs.length, errs.slice(0, 10)); await b.close();
})();

