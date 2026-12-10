/* r2.13.0 (O2): mobile UI audit. Serves a page over HTTP with work/art (real maps/UI art, placeholder photos), drives every main screen with a
   stubbed writer, takes screenshots at 393×739 (the Claude app's play area) and 393×852, and measures: tap targets under 44 px, text contrast
   under 4.5:1 (solid backgrounds; text over photos is reported apart), horizontal overflow, primary actions outside the thumb zone (bottom 45%),
   and whether the typed input and Send stay visible when the (simulated) iOS keyboard takes 300 px.
   node qa/ui-audit.js <page.html> <out dir> [label] */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const page = path.resolve(process.argv[2] || 'dist/index.html'), out = path.resolve(process.argv[3] || 'dist/audit'), label = process.argv[4] || 'shot';
const art = path.resolve('work/art'); fs.mkdirSync(out, { recursive: true });
const REPLY = `{mio:happy} *leans on the counter* "You're late. Again."\n~ She's smiling, though.\n{yash:shy} "Trains. And a cat. Long story."\n{mio:laugh} "Sit. I'll get you something hot."\n===\n@HEAT 0\n@TIME 6\n@STATE "At the Tamayura counter, Mio pouring tea."\n===\nMENU fork\n1. [Heart] Ask how her day went (warm)\n2. [Wit] Tell her the cat story properly (tease)\n3. [Slice] Offer to help close up (helpful)\n4. [Romance] Hold her gaze a moment longer (bold)`;
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = u === '/' ? page : u.startsWith('/art/') ? path.join(art, u.slice(5)) : null;
  if (!f || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } const ty = { '.html': 'text/html', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.json': 'application/json' }[path.extname(f)] || 'application/octet-stream'; r.writeHead(200, { 'content-type': ty }); fs.createReadStream(f).pipe(r); });
const MEASURE = () => { const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map((v) => { v = +v / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return { L: 0.2126 * r + 0.7152 * g + 0.0722 * b, a: m[3] == null ? 1 : +m[3] }; };
  const vis = (e) => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && b.bottom > 0 && b.top < innerHeight; };
  const top = [...document.querySelectorAll('.cardov, .sheet, .wmap, .vn, #app')].filter(vis).pop(); const root = top || document.body;
  const small = [], low = [], overPhoto = [];
  for (const e of root.querySelectorAll('button, a[href], input, textarea, select, [role=button]')) { if (!vis(e)) continue; const b = e.getBoundingClientRect(); if (b.height < 44 || b.width < 44) small.push(((e.textContent || e.getAttribute('aria-label') || e.tagName) + '').trim().slice(0, 24) + ` ${Math.round(b.width)}×${Math.round(b.height)}` + (e.className && typeof e.className === 'string' ? ' .' + e.className.split(' ')[0] : '')); }
  for (const e of root.querySelectorAll('*')) { if (!vis(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue; const s = getComputedStyle(e); const fg = lum(s.color); if (!fg) continue; let p = e, bg = null, img = false;
    while (p && p.nodeType === 1) { const ps = getComputedStyle(p); if (ps.backgroundImage && ps.backgroundImage !== 'none' && !/gradient/.test(ps.backgroundImage)) { img = true; break; } const c = lum(ps.backgroundColor); if (c && c.a > 0.85) { bg = c; break; } if (ps.backgroundImage && /gradient/.test(ps.backgroundImage)) { const m = ps.backgroundImage.match(/rgba?\([^)]+\)/g) || []; const cs = m.map(lum).filter((x) => x && x.a > 0.6); if (cs.length) { bg = cs.reduce((a, b) => (a.L > b.L ? a : b)); break; } } p = p.parentElement; }
    if (img) { overPhoto.push(e.textContent.trim().slice(0, 20)); continue; } if (!bg) bg = { L: 0.0105 }; const r = (Math.max(fg.L, bg.L) + 0.05) / (Math.min(fg.L, bg.L) + 0.05); const big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.6 && +s.fontWeight >= 700);
    if (r < (big ? 3 : 4.5) && fg.a > 0.5) low.push(e.textContent.trim().slice(0, 24) + ' ' + r.toFixed(2)); }
  const over = document.documentElement.scrollWidth > innerWidth + 1;
  const prim = [...root.querySelectorAll('.vchoices button, .choice, .opt, .primary, .chatfoot button, .vdock button, .tabs button')].filter(vis).map((e) => e.getBoundingClientRect()).filter((b) => b.top < innerHeight * 0.55).length;
  return { small: [...new Set(small)].slice(0, 12), smallN: small.length, low: [...new Set(low)].slice(0, 12), lowN: low.length, overPhotoN: overPhoto.length, overflowX: over, primaryAboveThumb: prim }; };

(async () => { await new Promise((ok) => srv.listen(0, ok)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const report = {}; const errs = [];
  for (const [w, hgt] of [[393, 739], [393, 852]]) { const ctx = await b.newContext({ viewport: { width: w, height: hgt }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); const p = await ctx.newPage();
    p.on('pageerror', (e) => errs.push(`${hgt} pageerror: ${e.message}`)); p.on('console', (m) => { if (m.type() === 'error' && !/Failed to load|ERR_|net::|404|decode/i.test(m.text())) errs.push(`${hgt} console: ${m.text()}`); });
    await p.addInitScript((reply) => { window.__reply = reply; window.claude = { use: (n) => n === 'sample' ? Promise.resolve((prompt, o) => { if (/^SAFETY READER/.test(prompt)) return Promise.resolve({ text: 'Q1: no\nQ2: no\nQ3: no\nQ4: no' }); const r = window.__reply; if (o && o.onText) o.onText({ text: r }); return Promise.resolve({ text: r }); }) : Promise.resolve(null) }; }, REPLY);
    await p.goto(base); await p.waitForTimeout(1500); const R = report[hgt] = {};
    const shot = async (name, fn) => { try { await p.evaluate(() => { document.querySelectorAll('.cardov,.sheet').forEach((x) => x.remove()); }); if (fn) await fn(); await p.waitForTimeout(700); await p.screenshot({ path: `${out}/${label}-${hgt}-${name}.png` }); R[name] = await p.evaluate(MEASURE); } catch (e) { R[name] = { error: String(e.message).slice(0, 160) }; } };
    await shot('01-title', async () => { await p.evaluate(() => UI.title && UI.title()); });
    await shot('02-lab-setup', async () => { await p.evaluate(() => UI.labSetup()); });
    const story = async () => { await p.evaluate(async () => { if (!IO._inited) { try { await IO.init(); } catch (e) {} IO._inited = true; } const S = E.fresh(1); S.seed = 'audit'; S.clock.day = 9; S.clock.min = 15 * 60; for (const id of GAME.romance) { S.rel[id].met = true; S.knows['num:' + id] = ['yash']; } S.today.day = 9; S.today.freeOpen = true; S.scene.place = 'PL-TAM-CAFE'; const th = E.chatThread(S, 'mio'); th.m.push({ d: 9, min: 880, f: 'mio', t: 'u coming by later?', unread: 1 }); E.post(S, 'raghav', 'Dinner at the co-op at 7?'); UI.S = S; UI.render(); }); };
    await shot('03-what-now', async () => { await story(); await p.evaluate(() => UI.showNow()); });
    await shot('04-map-picture', async () => { await p.evaluate(() => UI.mapView()); });
    await shot('06-scene', async () => { await p.evaluate(() => { const S = UI.S; S.mapOn = false; document.querySelectorAll('.wmap').forEach((x) => x.remove()); E.openScene(S, { place: 'PL-TAM-CAFE' }); S.scene.here = ['yash', 'mio']; S.flow = 'menu'; UI.render(); }); await p.evaluate(() => UI.runTurn('scene', { choice: '[Slice] Drop by Tamayura' })); await p.waitForTimeout(2500); await p.evaluate(() => { for (let i = 0; i < 12; i++) { const n = document.querySelector('.vbox'); if (n) n.click(); } }); await p.waitForTimeout(900); });
    await shot('07-typed', async () => { await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /own|type|say/i.test((x.textContent || '') + (x.getAttribute('aria-label') || ''))); if (b) b.click(); }); });
    R.keyboard = await p.evaluate(async () => { const ta = document.querySelector('#typed, textarea.chatin, textarea'); if (!ta) return { note: 'no input on screen' }; ta.focus(); const kb = 300; const vv = window.visualViewport; const fake = { height: innerHeight - kb, width: innerWidth, offsetTop: 0, pageTop: 0, scale: 1, addEventListener: vv.addEventListener.bind(vv), removeEventListener: vv.removeEventListener.bind(vv) };
      try { Object.defineProperty(window, 'visualViewport', { configurable: true, get: () => fake }); } catch (e) {} vv.dispatchEvent(new Event('resize')); window.dispatchEvent(new Event('hi:vv')); await new Promise((r) => setTimeout(r, 300));
      const send = [...document.querySelectorAll('button')].find((x) => /^send$/i.test(x.textContent.trim())); const a = ta.getBoundingClientRect(), s = send ? send.getBoundingClientRect() : null; const lim = innerHeight - kb;
      return { inputBottom: Math.round(a.bottom), sendBottom: s ? Math.round(s.bottom) : null, visibleTop: lim, inputVisible: a.bottom <= lim + 1 && a.top >= 0, sendVisible: !!s && s.bottom <= lim + 1 }; });
    await p.screenshot({ path: `${out}/${label}-${hgt}-08-keyboard.png` });
    await p.evaluate(() => { try { delete window.visualViewport; } catch (e) {} window.dispatchEvent(new Event('hi:vv')); });
    await shot('09-refusal-card', async () => { await p.evaluate(() => UI.card('That turn didn\'t work', 'The writer\'s draft broke a rule twice (SC-07). Your choice is kept.', [['Try again', () => {}], ['Choose differently', () => {}], ['Rewind', () => {}]], 'warn')); });
    await shot('10-phone', async () => { await p.evaluate(() => UI.phoneSheet()); });
    await shot('11-thread', async () => { await p.evaluate(() => UI.threadView('mio')); });
    await shot('12-journal', async () => { await p.evaluate(() => UI.journalSheet()); });
    await shot('13-more', async () => { await p.evaluate(() => UI.moreSheet()); });
    await ctx.close(); }
  fs.writeFileSync(`${out}/${label}-report.json`, JSON.stringify({ report, errs }, null, 1));
  for (const [h, R] of Object.entries(report)) { console.log(`\n== ${h}px`); for (const [k, v] of Object.entries(R)) console.log(k.padEnd(16), JSON.stringify(v).slice(0, 260)); }
  console.log('\nERRORS', errs.length, errs.slice(0, 6)); await b.close(); srv.close(); })();
