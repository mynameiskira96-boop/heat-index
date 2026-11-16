// Phone screenshots (393×852) of the r2 screens: arc handoff, week pick, focus, montage, May calendar, map, menu pace, end of May.
// node qa/shots-r2.js <build.html> <outdir>
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
const fs = require('fs'); const html = fs.readFileSync(process.argv[2], 'utf8'); const out = process.argv[3];
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 393, height: +(process.env.VH || 852) }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pg = await ctx.newPage(); const errs = []; pg.on('pageerror', (e) => errs.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(() => { localStorage.setItem('hi:adult', '1');
    const inter = '◇ INTERLUDE — Mio, 12:40 a.m.\nThe felt still smelled of Raghav\'s chai. Mio wiped it twice, the second time for no reason, and put the stamped envelope in the drawer with the takeout menus, where nobody would think to look and she would never stop thinking about it.\n\nUpstairs Mochi was asleep on the receipt book. Grandma\'s cardigan was on its hook.\n\nShe turned the sign to CLOSED, although it already was.\n===\n@MEM who=mio "Mio kept the stamped envelope"\n===\nMENU open';
    const mont = 'Monday is rain and a lecture hall that smells of wet coats. Tuesday the library\'s silent floor takes you in for four hours and gives you back with a headache and three pages of notes you are almost proud of. Wednesday Mummy sends a photo of rajma, no caption.\n\nBy Wednesday night the stacks know your name, or at least your shoes.\n===\n@CHRONICLE "three evenings in the stacks before the midterm"\n===\nMENU open';
    const hub = 'Golden Week has emptied Hongo of everyone with somewhere to be. A notice is taped inside the lobby glass, dated, polite.\n\nYour phone buzzes: Koji, three exclamation marks, no words yet.\n===\n@HEAT 0\n@CLOCK 12:10\n===\nMENU hub\n1. [Story] Read the notice properly {go:PL-RES-LOBBY}\n2. [Slice] Day trip to Kamakura {ev:B-01k}\n3. [Hands] Help out at Tamayura {go:PL-TAM-CAFE}\n4. [Slice] Walk Yanaka and Nezu {go:PL-YANAKA}';
    const sample = (input, o) => new Promise((res) => { const t = /This is a MONTAGE/.test(input) ? mont : /Write ◇ INTERLUDE/.test(input) ? inter : hub; let i = 0; const step = () => { i = Math.min(t.length, i + 40); o.onText && o.onText({ text: t.slice(0, i) }); if (i < t.length) setTimeout(step, 4); else setTimeout(() => res({ text: t }), 200); }; step(); });
    window.claude = { use: async (n) => ({ sample, user: { id: async () => 'u1' }, downloads: { save: async () => {} } })[n] || null }; });
  await pg.goto('file://' + require('path').resolve(process.argv[2])); await pg.waitForTimeout(1200);
  const shot = async (n, full) => { await pg.waitForTimeout(450); await pg.screenshot({ path: `${out}/${n}.png`, fullPage: !!full }); };
  const W = (f, ...a) => pg.evaluate(f, ...a);
  await W(() => { const E = window.eval('E'), UI = window.eval('UI'); const S = E.fresh(1); S.clock.day = 30; S.clock.min = 1400; S.eventsDone = ['A-24']; S.flags['C08-ARC-B-OPEN'] = true; S.flow = 'arcEnd'; S.scene.place = 'PL-TAM-BACK';
    for (const [id, st] of Object.entries({ airi: { T: 2, D: 2, R: 2 }, mio: { T: 2, D: 2, R: 2, X: 1 }, akari: { T: 2, D: 1, R: 2 }, saki: { T: 1, D: 2, R: 1, X: 1 }, kaede: { T: 1, R: 1 } })) Object.assign(S.rel[id], st, { met: true, status: 'active', lastSeen: 29 });
    S.flags['AKARI-SECRET'] = true; S.rap.raghav = 2; S.quests = { 'Q-MIO-1': 3, 'Q-AIRI-1': 5, 'Q-SAKI-1': 2, 'Q-YASH-PERM': 5 };
    S.log.push({ kind: 'scene', d: 30, min: 1300, choice: 'begin the scene', prose: '{sumire} "So it isn\'t a landlord."\n\nThe tile goes down. Nobody picks it up.' }, { kind: 'scene', d: 30, min: 1330, choice: '[Heart] Ask Mio what she wants to do', prose: '{mio} "I want to fight. Badly. Loudly."' }, { kind: 'status', text: 'Day 30 · Thu 30 Apr · 11:20 p.m. (N) | Tamayura back room (the Closing Table) | Scene 88 · Turn 3 | Dial Full | Held: no\nMio R▲ (asked what she wants)\n\nPurse ¥4,200 · Standing 3 · Exposure 0' }, { kind: 'note', text: 'End of Arc A: Fine Print.' });
    UI.S = S; UI.render(); UI.showFlow(); window.scrollTo(0, document.body.scrollHeight); });
  await shot('r2-01-arc-handoff');
  await W(() => { [...document.querySelectorAll('#menu button')].find((x) => /Weekly/.test(x.textContent)).click(); }); await pg.waitForTimeout(2200); await W(() => window.scrollTo(0, document.body.scrollHeight)); await shot('r2-02-aftermath-interlude');
  await W(() => window.eval('UI').nextDay()); await pg.waitForTimeout(2200); await W(() => window.scrollTo(0, document.body.scrollHeight)); await shot('r2-03-may1-hub');
  await W(() => { const S = window.eval('UI').S; S.clock.day = 40; S.clock.min = 1400; S.flow = 'dayEnd'; S.week = null; window.eval('UI').showFlow(); window.eval('UI').nextDay(); }); await pg.waitForTimeout(500); await shot('r2-04-week-pick');
  await W(() => [...document.querySelectorAll('.cardov button')].find((b) => /Thu 14 May/.test(b.textContent)).click()); await pg.waitForTimeout(400); await shot('r2-05-focus-sheet');
  await W(() => [...document.querySelectorAll('.sheet .opt')].find((b) => /Time with/.test(b.textContent)).click()); await pg.waitForTimeout(300); await shot('r2-06-focus-who');
  await W(() => document.querySelector('.sheet .opt').click()); await pg.waitForTimeout(300); await shot('r2-07-focus-what');
  await W(() => document.querySelector('.sheet .opt').click()); await pg.waitForTimeout(2600); await W(() => window.scrollTo(0, document.body.scrollHeight)); await shot('r2-08-montage');
  await W(() => { const UI = window.eval('UI'); UI.journalSheet(); document.querySelector('.tabseg button:nth-child(2)').click(); }); await shot('r2-09-calendar-may');
  await W(() => { const S = window.eval('UI').S; S.scene.place = 'PL-KAMAKURA'; document.querySelector('.tabseg button:nth-child(3)').click(); }); await shot('r2-10-map-kamakura');
  await W(() => document.querySelector('.tabseg button:nth-child(1)').click()); await shot('r2-11-journal', false);
  await W(() => { document.querySelector('.sheet') && document.querySelector('.sheet').remove(); window.eval('UI').moreSheet(); const p = [...document.querySelectorAll('.sheet h3')].find((x) => /Pace/.test(x.textContent)); p && p.scrollIntoView(); }); await shot('r2-12-menu-pace');
  await W(() => { document.querySelector('.sheet') && document.querySelector('.sheet').remove(); const UI = window.eval('UI'); UI.S.clock.day = 61; UI.S.flow = 'dayEnd'; UI.showFlow(); UI.nextDay(); window.scrollTo(0, document.body.scrollHeight); }); await shot('r2-13-end-of-may');
  console.log('errors', JSON.stringify(errs)); await b.close();
})();
