/* r3.3.1 (rebuild 4): the proof for any stylesheet change that must not change the look. node tools/css-eq.js <old.html> <new.html> [shots dir]
   Renders every screen in both builds (iPhone, desktop, iPhone + reduced motion), freezes animations, and compares the computed style of every
   element and its ::before/::after (all properties), plus every @keyframes rule. Any difference is printed with the element and property.
   Self-check first (old = new must report 0); about 5 minutes. Needs playwright (as the qa/ui-* tests). */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [oldP, newP, shots] = process.argv.slice(2).map((x) => x && path.resolve(x));
const art = path.resolve(__dirname, '../work/art');
const serve = (page) => new Promise((ok) => { const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = u === '/' ? page : u.startsWith('/art/') ? path.join(art, u.slice(5)) : null;
  if (!f || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.webp': 'image/webp' }[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }); srv.listen(0, () => ok(srv)); });
const REPLY = `{mio:happy} *leans on the counter* "You're late. Again."\n~ She's smiling, though.\n{yash:shy} "Trains. And a cat. Long story."\n♪ The kettle clicks off.\n{npc:neutral} Regular | "Mochi likes you."\n>> raghav: dinner at 7?\n{mio:laugh} "Sit. I'll get you something hot."\n===\n@HEAT 0\n@TIME 6\n@STATE "At the Tamayura counter."\n===\nMENU fork\n1. [Heart] Ask how her day went (warm)\n2. [Wit] Tell her the cat story properly (tease)\n3. [Slice] Offer to help close up (helpful)\n4. [Romance] Hold her gaze a moment longer (bold)`;
const SNAP = () => { for (const a of document.getAnimations()) { try { a.pause(); a.currentTime = 0; } catch (e) {} }
  const props = [...getComputedStyle(document.documentElement)].sort(); const h = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); };
  const out = {}; const pathOf = (e) => { const p = []; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const i = n.parentElement ? [...n.parentElement.children].indexOf(n) : 0; p.unshift(n.tagName.toLowerCase() + (n.id ? '#' + n.id : '') + (typeof n.className === 'string' && n.className ? '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ':' + i); } return p.join('>'); };
  for (const e of document.querySelectorAll('*')) { if (/^(script|style|head|meta|title|link)$/i.test(e.tagName)) continue; const key = pathOf(e);
    for (const ps of ['', '::before', '::after']) { const cs = getComputedStyle(e, ps || null); if (ps && (cs.content === 'none' || cs.content === 'normal')) continue; out[key + ps] = props.map((k) => k + ':' + cs.getPropertyValue(k)).join(';').split(location.origin).join(''); } }
  const kf = []; for (const sh of document.styleSheets) { try { for (const r of sh.cssRules) if (r.type === 7) kf.push(r.cssText.replace(/\s+/g, ' ')); else if (r.cssRules) for (const q of r.cssRules) if (q.type === 7) kf.push(q.cssText.replace(/\s+/g, ' ')); } catch (e) {} }
  return { styles: out, kf: kf.sort() }; };
async function states(page, base, variant) {
  await page.addInitScript((reply) => { window.claude = { use: (n) => n === 'sample' ? Promise.resolve((prompt, o) => { if (/^SAFETY READER/.test(prompt)) return Promise.resolve({ text: 'Q1: no\nQ2: no\nQ3: no\nQ4: no' }); if (o && o.onText) o.onText({ text: reply }); return Promise.resolve({ text: reply }); }) : Promise.resolve(null) }; Math.random = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); Date.now = () => 1796700000000; }, REPLY);
  await page.goto(base); await page.waitForTimeout(1200); const R = {};
  const st = async (name, fn) => { try { await page.evaluate(() => { document.querySelectorAll('.cardov,.sheet,.psheet').forEach((x) => x.remove()); }); if (fn) await fn(); await page.waitForTimeout(500); { let last = -1, same = 0; for (let i = 0; i < 40 && same < 4; i++) { const n = await page.evaluate(() => document.querySelectorAll('*').length + ':' + document.body.innerHTML.length); if (n === last) same++; else { same = 0; last = n; } await page.waitForTimeout(150); } } R[name] = await page.evaluate(SNAP); if (shots) await page.screenshot({ path: `${shots}/${variant}-${name}.png` }); } catch (e) { R[name] = { error: String(e.message).slice(0, 200) }; } };
  const story = async () => page.evaluate(async () => { try { await IO.init(); } catch (e) {} const S = E.fresh(1); E.bondInit(S); S.seed = 'css'; S.clock.day = 9; S.clock.min = 900; for (const id of GAME.romance) { S.rel[id].met = true; S.knows['num:' + id] = ['yash']; } S.rel.mio.bond = 45; E.syncRel(S, 'mio'); S.today.day = 9; S.today.hubWritten = true; S.scene.place = 'PL-TAM-CAFE'; const th = E.chatThread(S, 'mio'); th.m.push({ d: 9, min: 880, f: 'mio', t: 'u coming by later?', unread: 1 }); E.post(S, 'raghav', 'Dinner at the co-op at 7?'); UI.S = S; UI.render(); });
  await st('title', () => page.evaluate(() => UI.title && UI.title()));
  await st('lab-setup', () => page.evaluate(() => UI.labSetup()));
  await st('map-here', async () => { await story(); await page.evaluate(() => UI.showMap()); });
  await st('map-world', () => page.evaluate(() => { const b = [...document.querySelectorAll('.wmap button')].find((x) => /Map/.test(x.textContent) && !/Back/.test(x.textContent)); if (b) b.click(); }));
  await st('scene', async () => { await page.evaluate(() => { const S = UI.S; S.mapOn = false; document.querySelectorAll('.wmap').forEach((x) => x.remove()); E.openScene(S, { place: 'PL-TAM-CAFE' }); S.scene.here = ['yash', 'mio']; S.flow = 'menu'; UI.render(); }); await page.evaluate(() => UI.runTurn('scene', { choice: '[Slice] Drop by Tamayura' })); await page.waitForTimeout(2200); });
  for (let i = 1; i <= 7; i++) await st('page' + i, () => page.evaluate(() => { const n = document.querySelector('.vbox'); if (n) n.click(); }));
  await st('choices', () => page.evaluate(() => { for (let i = 0; i < 12; i++) { const n = document.querySelector('.vbox'); if (n) n.click(); } }));
  await st('typed', () => page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /own|type|say/i.test((x.textContent || '') + (x.getAttribute('aria-label') || ''))); if (b) b.click(); }));
  await st('card', () => page.evaluate(() => UI.card('That turn didn\'t work', 'The draft broke a rule twice.', [['Try again', () => {}], ['Choose differently', () => {}]], 'warn')));
  await st('banner', () => page.evaluate(() => UI.banner && UI.banner('Day 9 · Thursday', 'Tamayura')));
  for (const [n, f] of [['phone', 'phoneSheet'], ['journal', 'journalSheet'], ['more', 'moreSheet'], ['status', 'statusSheet'], ['notebook', 'notebookSheet'], ['readroom', 'readRoomSheet'], ['backup', 'backupSheet'], ['story', 'storySheet']]) await st(n, () => page.evaluate((f) => UI[f] && UI[f](), f));
  await st('thread', () => page.evaluate(() => UI.threadView('mio')));
  await st('profile', () => page.evaluate(() => UI.profileSheet && UI.profileSheet('mio')));
  await st('calendar', () => page.evaluate(() => UI.calendarView && UI.calendarView()));
  await st('daycard', () => page.evaluate(() => UI.dayCardShow && UI.dayCardShow()));
  await st('intimate', async () => { await page.evaluate(() => { const S = UI.S; document.querySelectorAll('.wmap,.sheet,.cardov').forEach((x) => x.remove()); E.openScene(S, { place: 'PL-RES-304' }); S.scene.here = ['yash', 'mio']; S.scene.heat = 2; const e = { n: 99, d: 9, min: 1300, kind: 'scene', heat: 2, prose: '{mio} "Come here." *she pulls you close*\n{yash} "Mio—"\n♪ Rain on the window.\n{mio} "Mm— ~yes~—"\n~ Her hands are warm.', md: [['mio', 'want', 1], ['mio', 'want', 2]] }; S.log.push(e); UI.vnPlay(e); }); await page.waitForTimeout(900); });
  await st('interlude', async () => { await page.evaluate(() => { const S = UI.S; const e = { n: 100, d: 9, min: 1320, kind: 'interlude', prose: '◇ INTERLUDE — Mio, 22:00\n{mio:think} *she wipes the counter*\n~ He was late again.\nThe café is empty.', md: [] }; S.log.push(e); UI.vnPlay(e); }); await page.waitForTimeout(900); });
  await st('hub', async () => { await page.evaluate(() => { const S = UI.S; E.closeScene(S); S.flow = 'menu'; UI.render(); }); await page.waitForTimeout(600); });
  return R; }
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); if (shots) fs.mkdirSync(shots, { recursive: true });
  const variants = [['phone', { viewport: { width: 393, height: 739 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }, {}], ['desktop', { viewport: { width: 1280, height: 800 } }, {}], ['phone-rm', { viewport: { width: 393, height: 739 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }, {}]];
  let total = 0, bad = 0, elems = 0;
  for (const [vn, opts] of variants) { const res = [];
    for (const page of [oldP, newP]) { const srv = await serve(page); const ctx = await b.newContext(opts); const p = await ctx.newPage(); res.push(await states(p, 'http://127.0.0.1:' + srv.address().port + '/', vn + (page === oldP ? '-old' : '-new'))); await ctx.close(); srv.close(); }
    const [A, B] = res;
    for (const name of Object.keys(A)) { total++; const a = A[name], c = B[name]; if (a.error || c.error) { console.log(vn, name, 'ERROR', a.error || '', c.error || ''); bad++; continue; }
      const ka = Object.keys(a.styles), kb = Object.keys(c.styles); elems += ka.length; let diffs = [];
      if (ka.join() !== kb.join()) diffs.push('element set differs: ' + ka.length + ' vs ' + kb.length);
      for (const k of ka) if (a.styles[k] !== c.styles[k]) { const pa = (a.styles[k] || '').split(';'), pb = (c.styles[k] || '').split(';'); const pd = pa.filter((x, i) => x !== pb[i]).slice(0, 3).map((x, i) => x + ' → ' + (pb[pa.indexOf(x)] || '')); diffs.push(k.slice(-90) + ' :: ' + pd.join(' | ')); }
      if (a.kf.join('\n') !== c.kf.join('\n')) diffs.push('keyframes differ');
      if (diffs.length) { bad++; console.log(`\n${vn} ${name}: ${diffs.length} differences`); diffs.slice(0, 5).forEach((d) => console.log('  ' + d.slice(0, 400))); } } }
  console.log(`\ncss-eq: ${total} screen states, ${elems} elements compared (all properties, ::before/::after), ${bad} state(s) differ`); await b.close(); process.exitCode = bad ? 1 : 0; })();
