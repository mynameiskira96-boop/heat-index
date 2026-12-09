/* r5.0 page check, stubbed writer (zero model calls): a story event plays one beat a turn and ends with its last beat;
   a decision is offered alone after its beat and lands as a fact; a free scene offers "Say goodbye"; the phone is read-only;
   the writer check runs its five cases and grades them.  node qa/ui-core.js <absolute path to index.html> */
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 393, height: 739 } }); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x === undefined ? '' : JSON.stringify(x).slice(0, 300)); } };
  await p.addInitScript(() => { window.__q = []; window.__n = 0;
    window.claude = { use: (n) => n === 'sample' ? Promise.resolve((prompt, o) => { window.__n++; if (/^SAFETY READER/.test(prompt)) return Promise.resolve({ text: 'Q1: no\nQ2: no\nQ3: no\nQ4: no' }); const r = window.__q.shift() || '{npc:neutral} "Mm."\n\nA pause.\n\n===\n@HEAT 0'; if (o && o.onText) o.onText({ text: r }); return Promise.resolve({ text: r }); }) : Promise.reject({ code: 'nope' }) }; });
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1200);
  await p.evaluate(async () => { try { await IO.init(); } catch (e) {} });
  const settle = async () => { for (let i = 0; i < 60; i++) { await p.waitForTimeout(150); if (!(await p.evaluate(() => UI.busy))) break; } await p.waitForTimeout(300); };
  const R = (lines, opts) => lines + '\n\n===\n@HEAT 0' + (opts ? '\n===\n' + opts : '');
  /* A-04: three beats, the second sets up the decision */
  await p.evaluate(() => { const S = E.fresh(1); E.bondInit(S); S.seed = 'core'; S.clock.day = 2; S.clock.min = 840; S.today.day = 2; UI.S = S; E.openScene(S, { event: 'A-04' }); S.flow = 'menu'; UI.render(); });
  await p.evaluate((q) => { window.__q.push(...q); }, [R('{airi:laugh} "Your spices!"\n\nShe kneels to help.', '1. [Heart] Thank her (warm)\n2. [Wit] Blame the cumin (dry)\n3. [Slice] Gather the dabba (easy)'), R('{miyu:neutral} "Airi!"\n\n{airi:shy} "I could show you the way."'), R('{airi:happy} "Miyu, hold this."\n\nShe looks back once.')]);
  await p.evaluate(() => UI.runTurn('scene', { choice: 'begin the scene' })); await settle();
  let st = await p.evaluate(() => ({ beat: UI.S.scene.beat, opts: [...document.querySelectorAll('button.opt, .vchoices button')].map((x) => x.textContent.trim()), here: UI.S.scene.here.slice() }));
  ok(st.beat === 1 && st.opts.some((t) => /Thank her/.test(t)), 'C1 beat 1 played; the writer\'s options shown', st);
  ok(st.here.includes('miyu'), 'C1 the next beat brought Miyu in', st.here);
  await p.evaluate(() => UI.choose({ k: '1', text: '[Heart] Thank her (warm)', tag: 'Heart' })); await settle();
  st = await p.evaluate(() => ({ beat: UI.S.scene.beat, opts: [...document.querySelectorAll('button.opt, .vchoices button')].map((x) => x.textContent.trim()), m: E.finalMenu(UI.S, { menu: { opts: [] } }) }));
  ok(st.m.opts.length === 2 && st.m.opts.every((o) => o.decision) && !st.m.extra.length, 'C2 after its beat, the decision alone', st.m);
  ok(st.opts.some((t) => /walk you to Economics 1/.test(t)) && !st.opts.some((t) => /Type your own/.test(t)), 'C2 the page shows the decision options only', st.opts);
  await p.evaluate(() => { const m = E.finalMenu(UI.S, { menu: { opts: [] } }); UI.choose(m.opts[0]); }); await settle();
  st = await p.evaluate(() => ({ flag: UI.S.flags['dec:A-04'], open: UI.S.scene.open, done: UI.S.eventsDone.includes('A-04'), flow: UI.S.flow }));
  ok(st.flag === 'walk' && st.done, 'C3 the decision is recorded and the last beat closed the scene', st);
  /* a free scene: Say goodbye */
  await p.evaluate(() => { const S = UI.S; S.clock.day = 3; S.clock.min = 900; S.today.day = 3; E.openScene(S, { here: ['airi'], place: 'PL-GATE' }); S.flow = 'menu'; UI.render(); });
  await p.evaluate((q) => { window.__q.push(...q); }, [R('{airi:happy} "Hi again."\n\nShe smiles.', '1. [Heart] Ask about her day (warm)\n2. [Wit] Tease her (dry)\n3. [Romance] Walk closer (soft)'), R('{airi:shy} "See you."\n\nShe waves.')]);
  await p.evaluate(() => UI.runTurn('scene', { choice: 'begin the scene' })); await settle();
  st = await p.evaluate(() => [...document.querySelectorAll('button.opt, .vchoices button, button')].map((x) => x.textContent.trim()));
  ok(st.some((t) => /Say goodbye/.test(t)), 'F1 the free scene offers Say goodbye', st);
  const fact = await p.evaluate(() => (E.buildPrompt(UI.S, 'scene', { choice: 'x' }).prompt.match(/- Decided earlier[^\n]*/) || [''])[0]);
  ok(/walk him to Economics 1/.test(fact), 'F1 the decision is a fact in her next scene', fact);
  await p.evaluate(() => UI.choose({ k: 'B', text: 'Say goodbye' })); await settle();
  ok(await p.evaluate(() => !UI.S.scene.open || UI.S.flow !== 'menu'), 'F1 Say goodbye ends it');
  /* the phone: read-only threads */
  await p.evaluate(() => { E.post(UI.S, 'airi', 'Did you find it?'); UI.threadView('airi'); }); await p.waitForTimeout(400);
  st = await p.evaluate(() => ({ input: !!document.querySelector('.sheet textarea, .sheet input[type=text], .chatin'), bubbles: document.querySelectorAll('.chatbody .bub, .chatbody > div').length, plan: !!document.querySelector('.sheet button.planbtn') }));
  ok(!st.input && st.bubbles > 0, 'P1 her thread shows messages and has no composer', st);
  await p.evaluate(() => { const s = document.querySelector('.sheet'); if (s) s.remove(); });
  /* the writer check */
  const n0 = await p.evaluate(() => window.__n);
  await p.evaluate(() => { const good = { 'event-opening': '{genda:neutral} "Verma-san."\n\nThe man nods to you as if he knew you, and leaves.\n\n{genda:neutral} "Rules."\n\n~ Clean hands.\n\n===\n@HEAT 0\n===\n1. [Slice] Sign the lease (easy)\n2. [Wit] Ask who that was (dry)\n3. [Heart] Thank Mrs. Ihara (warm)' }; window.__q.push(good['event-opening'], '{airi:shy} "Oh."\n\n===\n@HEAT 0\n@TIME 4'); });
  await p.evaluate(() => UI.moreSheet()); await p.waitForTimeout(300);
  const btn = await p.$('button:has-text("Run the writer check")'); ok(!!btn, 'W1 More has the writer check'); if (btn) await btn.click();
  for (let i = 0; i < 80; i++) { await p.waitForTimeout(150); if (await p.$('button:has-text("Export the result")')) break; }
  st = await p.evaluate(() => [...document.querySelectorAll('.choicebox li')].map((x) => x.textContent.trim()).slice(0, 8));
  const calls = (await p.evaluate(() => window.__n)) - n0;
  ok(calls === 5 && !!(await p.$('button:has-text("Export the result")')), 'W1 five calls, then the result and its export', { calls });
  ok(st.length >= 5 && !/contract/.test(st[0]) && /contract \(old or unknown tags: TIME\)/.test(st.join(' ')), 'W1 the first case passes; an old tag is named on the one that used it', st);
  ok(!errs.length, 'no page errors', errs);
  console.log(`ui-core: ${pass}/${pass + fail}`); await b.close(); process.exit(fail ? 1 : 0);
})();
