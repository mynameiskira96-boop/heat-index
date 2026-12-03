// r3.2.0 "Cinema" page test (claude/UI-REVAMP.md). node qa/ui-cinema.js <page URL> [outDir]
// At 393x852 and 393x739, through the game's own paths (no preview buttons):
//  - choice chips with intent; a drawn stand-in sprite never breathes through WebGL (it painted a black box); @NEAR from a writer reply that carries the tag; the scene card's flipped time;
//  - smooth shots: a sprite's distance change and the heat push glide (transform and scale both transition, mid-way values differ);
//  - the card queue: a day card, an arrival, a scene card, a ticket and a text banner never share the screen (sampled every 60 ms);
//  - the iOS text banner; Menu > Breathing and Sound effects; the map's sky header and route arc; 0 page errors.
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const url = process.argv[2]; const out = process.argv[3] || 'dist/shots-cinema';
const TRIO = '{airi:tease} *slides into the seat beside you* "You found us."\n{mio:smirk} "Took him long enough."\n{akari:laugh} "Be nice, he brought snacks."\n===\n@HEAT 0\n@TIME 5\n@STATE "Library, the four of them at one table, dressed."\n===\nMENU fork\n1. [Romance] Sit closer to Airi (warm)\n2. [Wit] Tease Mio back (tease)\n3. [Heart] Ask Akari about her day (kind)';
const NEAR = '{airi:shy} *Footsteps in the hallway. She goes still against the shelf.* "Hold still."\n{mio:smirk} "They passed."\n===\n@HEAT 0\n@TIME 5\n@NEAR\n@STATE "Library, the four of them at one table, dressed."\n===\nMENU fork\n1. [Romance] Stay close to Airi (warm)\n2. [Wit] Joke about it (tease)';
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const res = {}; let fails = 0;
  for (const [w, hh] of [[393, 852], [393, 739]]) {
    const tag = `${w}x${hh}`; const p = await b.newPage({ viewport: { width: w, height: hh }, deviceScaleFactor: 2 });
    const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FILE_NOT_FOUND|net::|CORS policy/.test(m.text())) errs.push('console: ' + m.text()); });
    await p.addInitScript(([a, n]) => { window.__q = [a, n];
      window.claude = { use: (k) => k === 'sample' ? Promise.resolve((prompt, o) => { if (/^SAFETY READER/.test(prompt)) return Promise.resolve({ text: 'Q1: no\nQ2: no\nQ3: no\nQ4: no' }); const r = window.__q.shift() || a; if (o && o.onText) o.onText({ text: r }); return Promise.resolve({ text: r }); }) : Promise.reject(new Error('no')) }; }, [TRIO, NEAR]);
    await p.goto(url); await p.waitForTimeout(1500);
    const r = {}; const shot = (n) => p.screenshot({ path: `${out}/${tag}-${n}.png` });
    const turnPages = async (n) => { for (let i = 0; i < n; i++) { await p.evaluate(() => { const x = document.querySelector('.vn .vbox'); if (x) { x.click(); x.click(); } }); await p.waitForTimeout(500); } };
    await p.evaluate(async () => { await IO.init(); const S = E.labState({ women: ['airi', 'mio', 'akari'], stage: 'spark', place: 'PL-LIB', season: 'autumn', time: 'E', opening: 'tease' }); UI.S = S; UI.render(); });
    await p.evaluate(() => UI.runTurn('scene', { choice: 'open' })); await p.waitForTimeout(400);
    r.sceneCard = await p.evaluate(() => { const t = document.querySelector('.vn .vcard .cnt'); return t ? [t.textContent, getComputedStyle(t).animationName] : null; });
    await p.waitForTimeout(1800); await turnPages(4); await p.waitForTimeout(1000);
    r.chips = await p.evaluate(() => [...document.querySelectorAll('.vchoices .vopt')].map((x) => (x.className.match(/in-(\w+)/) || [])[1]).filter(Boolean)); await shot('1-chips');
    r.svgGl = await p.evaluate(() => [...document.querySelectorAll('.vn .vfig.glon')].filter((f) => /^data:image\/svg/.test(f.querySelector('img.vactor').currentSrc)).length); /* bug fix: a drawn stand-in never goes to WebGL (it painted black) */
    // smooth shots: the computed transitions, then a real distance change sampled mid-way
    r.trans = await p.evaluate(() => { const f = document.querySelector('.vn .vfig'), g = document.querySelector('.vn .vstage .vbg'); const tf = getComputedStyle(f).transitionProperty, tg = getComputedStyle(g).transitionProperty; return [/transform/.test(tf) && /scale/.test(tf), /transform/.test(tg) && /scale/.test(tg)]; });
    r.glide = await p.evaluate(async () => { const f = [...document.querySelectorAll('.vn .vfig')].find((x) => !x.classList.contains('s-gone')); if (!f) return null; const shotNow = ['s-full', 's-mid', 's-close', 'd-front', 'd-back', 't-l', 't-c', 't-r'].find((c) => f.classList.contains(c)); const to = shotNow === 's-close' ? 's-full' : 's-close';
      const m0 = getComputedStyle(f).transform; f.classList.remove(shotNow, 'fore', 'dim'); f.classList.add(to); await new Promise((k) => setTimeout(k, 220)); const mid = getComputedStyle(f).transform; await new Promise((k) => setTimeout(k, 1200)); const m1 = getComputedStyle(f).transform; f.classList.remove(to); f.classList.add(shotNow); return { from: shotNow, to, moving: mid !== m0 && mid !== m1, settled: m0 !== m1 }; });
    r.push = await p.evaluate(async () => { const v = document.querySelector('.vn'), f = [...document.querySelectorAll('.vn .vfig')].find((x) => !x.classList.contains('s-gone')); const s0 = getComputedStyle(f).scale; v.dataset.g = '5'; await new Promise((k) => setTimeout(k, 300)); const mid = getComputedStyle(f).scale; await new Promise((k) => setTimeout(k, 1300)); const s1 = getComputedStyle(f).scale; v.dataset.g = '1'; return { s0, mid, s1, glides: mid !== s0 && mid !== s1 }; });
    // @NEAR from the writer's tag
    await p.evaluate(() => { const o = [...document.querySelectorAll('.vchoices .vopt')][0]; if (o) o.click(); });
    for (let i = 0; i < 40 && !r.near; i++) { await p.waitForTimeout(150); r.near = await p.evaluate(() => !!document.querySelector('.cnwhisper')); if (i % 6 === 5 && !r.near) await turnPages(1); }
    r.nearCount = await p.evaluate(() => UI.S.scene.near || 0); await shot('3-near'); await p.waitForTimeout(1600);
    // the card queue, sampled: no two full-screen cards at once
    r.queue = await p.evaluate(async () => {
      const seen = [], bad = []; const vis = () => ['.dayov', '.arrive:not(.out)', '.cnticket', '.vcard', '.banner'].filter((s) => [...document.querySelectorAll(s)].some((el) => el.isConnected));
      const t = setInterval(() => { const v = vis(); seen.push(v.join('+')); if (v.length > 1) bad.push(v.join('+')); }, 60);
      const S = UI.S; S.clock.day = 1; while (E.dateOf(S.clock.day).getUTCMonth() !== 3) S.clock.day++; /* April: the morning card has art */
      S.scene.place = 'PL-RES-304'; UI.dayCardShow('morning'); const hadDay = !!document.querySelector('.dayov');
      await new Promise((k) => setTimeout(k, 600)); S.scene.n++; const e = [...S.log].reverse().find((x) => x.kind === 'scene'); UI.vnPlay(e, true); const cardWaited = !document.querySelector('.vn .vcard');
      await new Promise((k) => setTimeout(k, 4800)); /* the day card ends, the scene card plays */
      UI.dayCardShow('night'); UI.CIN.ticket('PL-MARU', 1290, 24000, ['airi']); const ticketWaited = !document.querySelector('.cnticket'); UI.banner('mio', null, 'You up?'); const bannerWaited = !document.querySelector('.banner');
      await new Promise((k) => setTimeout(k, 12500)); clearInterval(t); document.querySelectorAll('.banner').forEach((x) => x.remove());
      const order = []; for (const x of seen) if (x && order[order.length - 1] !== x) order.push(x);
      return { hadDay, cardWaited, ticketWaited, bannerWaited, order, bad: [...new Set(bad)] }; });
    // the iOS banner
    await p.evaluate(() => UI.banner('airi', null, 'Still awake? Come over.')); await p.waitForTimeout(800); r.banner = await p.evaluate(() => !!document.querySelector('.banner.ios')); await shot('6-banner'); await p.evaluate(() => document.querySelectorAll('.banner').forEach((x) => x.remove()));
    // Menu: Breathing and Sound effects
    await p.evaluate(() => UI.moreSheet()); await p.waitForTimeout(500);
    r.menu = await p.evaluate(() => ['Breathing', 'Sound effects'].filter((t) => [...document.querySelectorAll('.setrow b')].some((x) => x.textContent === t)));
    await p.evaluate(() => { const row = [...document.querySelectorAll('.setrow')].find((x) => x.querySelector('b').textContent === 'Breathing'); row.querySelectorAll('button')[1].click(); }); await p.waitForTimeout(300);
    r.breathOff = await p.evaluate(() => { try { return localStorage.getItem('hi:breath') === '0' || IO.local.getItem('hi:breath') === '0'; } catch (e) { return false; } });
    await p.evaluate(() => { const row = [...document.querySelectorAll('.setrow')].find((x) => x.querySelector('b').textContent === 'Breathing'); row.querySelectorAll('button')[0].click(); }); await p.keyboard.press('Escape');
    // the map: a story save, the world map, a pin
    await p.evaluate(async () => { document.querySelectorAll('.vn,.sheetov,.cardov,.dayov,.cnticket,.arrive').forEach((x) => x.remove()); const S = E.fresh(1); E.bondInit(S); S.seed = 'map'; S.clock.day = 74; S.clock.min = 1390; S.rel.mio.met = true; E.openScene(S, { place: 'PL-RES-304' }); S.scene.here = ['yash']; UI.S = S; UI.render(); UI.showMap(); });
    await p.waitForTimeout(900); await p.evaluate(() => { const b2 = [...document.querySelectorAll('.wmap button')].find((x) => /map/i.test(x.textContent) && !/back/i.test(x.textContent)); if (b2) b2.click(); }); await p.waitForTimeout(900);
    r.sky = await p.evaluate(() => { const m = document.querySelector('.mhead'); return m ? [m.dataset.sky, m.classList.contains('rainy')] : null; });
    await p.evaluate(() => { const pin = [...document.querySelectorAll('.mapbox .mpin')].find((x) => !x.classList.contains('here') && !x.classList.contains('link') && !x.classList.contains('closed')); if (pin) pin.click(); }); await p.waitForTimeout(1600);
    r.route = await p.evaluate(() => { const s = document.querySelector('.cnroute'); const l = document.querySelector('.cnrtlbl'); return s ? (l ? l.textContent : 'arc') : null; }); await shot('8-map');
    r.gone = await p.evaluate(() => typeof UI.CIN.look === 'undefined' && typeof UI.CIN.flip === 'undefined' && !document.querySelector('.cnlook,.cnflip'));
    r.errors = errs;
    const q = r.queue; const ok = r.sceneCard && r.sceneCard[1] === 'cntflip' && r.chips.length >= 2 && r.svgGl === 0 && r.trans[0] && r.trans[1] && r.glide && r.glide.moving && r.glide.settled && r.push.glides && r.near && r.nearCount >= 1
      && q.hadDay && q.cardWaited && q.ticketWaited && q.bannerWaited && q.order.includes('.banner') && !q.bad.length && q.order.includes('.cnticket') && q.order.includes('.vcard') && r.banner && r.menu.length === 2 && r.breathOff && r.sky && r.route && r.gone && !errs.length;
    if (!ok) fails++; res[tag] = r; await p.close();
  }
  console.log(JSON.stringify(res, null, 1)); console.log(fails ? `ui-cinema: FAIL (${fails} viewport(s))` : 'ui-cinema: ok at 393x852 and 393x739');
  await b.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
