// Crowd figures on the VN stage at the station, the konbini and the street. node qa/shots-crowd.js <index.html with art/ beside it> <outdir>
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const path = require('path');
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--allow-file-access-from-files'] }); const errs = []; const out = process.argv[3];
  const ctx = await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }); const pg = await ctx.newPage(); pg.on('pageerror', (e) => errs.push(String(e)));
  await pg.addInitScript(() => { localStorage.setItem('hi:adult', '1'); }); await pg.goto('file://' + path.resolve(process.argv[2])); await pg.waitForTimeout(700);
  const play = (place, min, raw) => pg.evaluate(([place, min, raw]) => { const S = E.fresh(1); S.clock.day = 1; S.clock.min = min; Object.assign(S.scene, { n: 2, kind: 'scene', place, here: ['yash'], open: true, startMin: min, heat: 0 });
    const P = E.parseReply(raw + '\n===\n@HEAT 0\n===\nMENU beat\n1. [Story] Go on (steady)'); S.log = [{ n: 0, d: 1, min, kind: 'scene', choice: 'begin the scene', prose: P.prose, md: P.md, menu: E.finalMenu(S, P) }]; S.flow = 'menu'; S.set.motion = false; UI.S = S; UI.vnClose(); UI.render(); UI.showFlow(); }, [place, min, raw]);
  const shot = async (n) => { await pg.waitForTimeout(500); await pg.screenshot({ path: `${out}/r${n}.png` }); }; const tap = () => pg.evaluate(() => document.querySelector('.vn .vbox').click());
  await play('PL-STATION', 500, '{npc:neutral} Station attendant | "Ueno-kouen guchi desu."\n{npc:happy} Old woman with a cart | "Erebeta wa achira."'); await shot(1); await tap(); await shot(2);
  await play('PL-KONBINI', 520, '{npc:happy} Konbini clerk | "Irasshaimase!"\n{npc:neutral} Salaryman in line | "Sumimasen."'); await shot(3); await tap(); await shot(4);
  await play('PL-STREET', 1300, '{npc:happy} Student in a windbreaker | "Hongo? Straight up the hill."'); await shot(5);
  console.log('errors', JSON.stringify(errs)); await b.close(); })();
