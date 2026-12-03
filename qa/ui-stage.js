// r3.2.0 "Stage & bodies" page test (claude/UI-REVAMP.md). node qa/ui-stage.js <page URL> [outDir]
// Serve the page over http with real art beside it if you want WebGL breathing checked (file:// images cannot be uploaded to WebGL).
// Checks at 393x852 and 393x739: the light layer, the heat grammar, trio lanes, the persistent dock, tap-to-inspect, photo mode, smooth swaps, breathing, 0 page errors.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const url = process.argv[2]; const out = process.argv[3] || 'dist/shots-stage';
const TRIO = '{airi:tease} *slides into the seat beside you* "You found us."\n{mio:smirk} "Took him long enough."\n{akari:laugh} "Be nice, he brought snacks."\n{airi:shy} "…He did?"\n{mio:happy} "Then he can stay."\n===\n@HEAT 0\n@TIME 5\n@STATE "Library, the four of them at one table, dressed."\n===\nMENU fork\n1. [Romance] Sit closer to Airi (warm)\n2. [Wit] Tease Mio back (tease)';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const res = {}; let fails = 0;
  for (const [w, hh] of [[393, 852], [393, 739]]) {
    const tag = `${w}x${hh}`; const p = await b.newPage({ viewport: { width: w, height: hh }, deviceScaleFactor: 2, hasTouch: false });
    const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FILE_NOT_FOUND|net::|CORS policy/.test(m.text())) errs.push('console: ' + m.text()); });
    await p.addInitScript((ok) => { window.__q = [];
      window.claude = { use: (n) => n === 'sample' ? Promise.resolve((prompt, o) => { if (/^SAFETY READER/.test(prompt)) return Promise.resolve({ text: 'Q1: no\nQ2: no\nQ3: no\nQ4: no' }); const r = window.__q.shift() || ok; if (o && o.onText) o.onText({ text: r }); return Promise.resolve({ text: r }); }) : Promise.reject(new Error('no')) }; }, TRIO);
    await p.goto(url); await p.waitForTimeout(1500);
    await p.evaluate(async () => { await IO.init(); const S = E.labState({ women: ['airi', 'mio', 'akari'], stage: 'spark', place: 'PL-LIB', season: 'autumn', time: 'E', opening: 'tease' }); UI.S = S; UI.render(); });
    await p.evaluate(() => UI.runTurn('scene', { choice: 'open' })); await p.waitForTimeout(2500);
    const page = () => p.evaluate(() => { const b = document.querySelector('.vn .vbox'); if (b) { b.click(); b.click(); } });
    const r = {};
    r.vn = await p.evaluate(() => !!document.querySelector('.vn .vstage'));
    await p.evaluate(() => { const d = document.querySelector('.vn .vdock'); if (d) d.dataset.mark = 'kept'; });
    for (let i = 0; i < 3; i++) { await page(); await p.waitForTimeout(700); }
    r.dockKept = await p.evaluate(() => (document.querySelector('.vn .vdock') || {}).dataset?.mark === 'kept');
    r.light = await p.evaluate(() => { const L = document.querySelector('.vn .vlight'); return L ? (L.dataset.l === undefined ? null : L.dataset.l || 'day') : null; });
    r.grade = await p.evaluate(() => document.querySelector('.vn').dataset.g || null);
    r.lanes = await p.evaluate(() => [...document.querySelectorAll('.vn .vfig')].map((f) => (f.className.match(/\bt-[lcr]\b/) || [''])[0] + (f.classList.contains('fore') ? '*' : '')).filter(Boolean).sort());
    await p.waitForTimeout(1800);
    r.glOn = await p.evaluate(() => document.querySelectorAll('.vn .vfig.glon').length);
    r.ghost = await p.evaluate(() => document.querySelectorAll('.vn .vghost').length);
    await p.screenshot({ path: `${out}/${tag}-1-trio.png` });
    // heat grammar: raise the turn's heat on the page's own entry and redraw
    await p.evaluate(() => { const e = [...UI.S.log].reverse().find((x) => x.kind === 'scene'); e.hx = 3; UI.vnPlay(e, true); }); await p.waitForTimeout(1600);
    r.grade4 = await p.evaluate(() => document.querySelector('.vn').dataset.g || null);
    await p.screenshot({ path: `${out}/${tag}-2-heat4.png` });
    // tap the fore woman's face: the inspect pill
    const pt = await p.evaluate(() => { const f = document.querySelector('.vn .vfig.fore') || document.querySelector('.vn .vfig.d-front') || [...document.querySelectorAll('.vn .vfig')].find((x) => !x.classList.contains('s-gone')); if (!f) return null; const R = f.getBoundingClientRect(); return { x: R.left + R.width / 2, y: R.top + R.height * 0.14 }; });
    if (pt) { await p.mouse.click(pt.x, Math.max(pt.y, 120)); await p.waitForTimeout(600); }
    r.inspect = await p.evaluate(() => { const v = document.querySelector('.vn .vinsp'); return v ? [...v.querySelectorAll('b,.ib')].map((x) => x.textContent.trim()) : null; });
    await p.screenshot({ path: `${out}/${tag}-3-inspect.png` });
    { const c = await p.evaluate(() => { const R = document.querySelector('.vn .vstage').getBoundingClientRect(); return { x: R.left + 24, y: R.bottom - 24 }; }); await p.mouse.click(c.x, c.y); await p.waitForTimeout(400); }
    r.inspectClosed = await p.evaluate(() => !document.querySelector('.vn .vinsp'));
    // photo mode: long-press, then a tap brings the chrome back
    const sp = await p.evaluate(() => { const R = document.querySelector('.vn .vstage').getBoundingClientRect(); return { x: R.left + 30, y: R.top + Math.min(90, R.height / 2) }; });
    await p.mouse.move(sp.x, sp.y); await p.mouse.down(); await p.waitForTimeout(800); await p.mouse.up(); await p.waitForTimeout(500);
    r.photo = await p.evaluate(() => document.querySelector('.vn').classList.contains('pmode'));
    await p.screenshot({ path: `${out}/${tag}-4-photo.png` });
    await p.mouse.click(sp.x, sp.y); await p.waitForTimeout(400);
    r.photoOff = await p.evaluate(() => !document.querySelector('.vn').classList.contains('pmode'));
    // reduce motion: no breathing, plain dissolves
    await p.evaluate(() => { UI.S.set.motion = false; const e = [...UI.S.log].reverse().find((x) => x.kind === 'scene'); UI.vnPlay(e, true); }); await p.waitForTimeout(800);
    r.rmGlOff = await p.evaluate(() => document.querySelectorAll('.vn .vfig.glon').length === 0);
    r.small = await p.evaluate(() => [...document.querySelectorAll('.vn button')].filter((x) => { const b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0 && (b.height < 40 || b.width < 40); }).map((x) => (x.getAttribute('aria-label') || x.textContent || '').trim().slice(0, 24)));
    r.errors = errs;
    const ok = r.vn && r.dockKept && r.light !== null && r.grade && r.lanes.length === 3 && r.lanes.some((x) => x.endsWith('*')) && r.grade4 === '4' && r.inspect && r.photo && r.photoOff && r.rmGlOff && !errs.length;
    if (!ok) fails++; res[tag] = r; await p.close();
  }
  console.log(JSON.stringify(res, null, 1)); console.log(fails ? `ui-stage: FAIL (${fails} viewport(s))` : 'ui-stage: ok at 393x852 and 393x739');
  await b.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
