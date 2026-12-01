/* r2.11.1: "Try again" after two refused drafts keeps the player's tap (turn count) and the trail records a stopped stream. node qa/ui-retry.js <page> <trail.json> */
const { chromium } = require('/opt/npm-tools/node_modules/playwright'); const trail = require(process.argv[3]);
(async () => { const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); const p = await b.newPage({ viewport: { width: 393, height: 739 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const R = (i) => trail.entries[i].reply;
  await p.addInitScript((replies) => { window.__q = []; window.__replies = replies; localStorage.setItem('hi:trail:on', '1');
    window.claude = { use: (n) => n === 'sample' ? Promise.resolve((prompt, o) => { const r = window.__q.shift() || window.__replies.ok; if (/^SAFETY READER/.test(prompt)) return Promise.resolve({ text: 'Q1: no\nQ2: no\nQ3: no\nQ4: no' });
      if (o.onText) o.onText({ text: r }); if (o.signal && o.signal.aborted) return Promise.reject({ code: 'cancelled' }); return Promise.resolve({ text: r }); }) : Promise.reject(new Error('no')) }; }, { ok: R(2) });
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(1500);
  const out = {};
  await p.evaluate(async () => { await IO.init(); }); await p.evaluate(() => { const S = E.labState({ women: ['airi', 'mio', 'akari'], stage: 'deep', place: 'PL-LIB', season: 'autumn', time: 'E', opening: 'tease' }); UI.S = S; UI.render(); });
  /* turn 0 by the opening reply */
  await p.evaluate((r0) => { window.__q.push(r0); }, R(0)); await p.evaluate(() => UI.runTurn('scene', { choice: 'open' })); await p.waitForTimeout(800);
  out.t0 = await p.evaluate(() => ({ turn: UI.S.scene.turn, log: UI.S.log.length, busy: UI.busy, txt: document.body.innerText.slice(0, 400), tr: IO.trailGet().length })); console.log(JSON.stringify(out.t0));
  /* the player taps option 1; both drafts refused (entry 5 twice) -> card; Try again with a good reply */
  await p.evaluate((bad) => { window.__q.push(bad, bad); }, R(5));
  await p.evaluate(() => { const m = [...UI.S.log].reverse().find((x) => x.menu); UI.choose(m.menu.opts[0]); }); await p.waitForTimeout(1500);
  out.afterFail = await p.evaluate(() => ({ turn: UI.S.scene.turn, card: !!document.querySelector('.card, .sheet, [role=dialog]'), btns: [...document.querySelectorAll('button')].map((x) => x.textContent).filter((t) => /Try again|Choose differently/.test(t)) }));
  await p.evaluate((good) => { window.__q.push(good); }, R(2));
  await p.evaluate(() => { const bt = [...document.querySelectorAll('button')].find((x) => x.textContent === 'Try again'); bt && bt.click(); }); await p.waitForTimeout(1500);
  out.afterRetry = await p.evaluate(() => ({ turn: UI.S.scene.turn, log: UI.S.log.length }));
  /* a stream stopped by the page (the bruise line) is recorded in the trail with its reason */
  await p.evaluate((a) => { window.__q.push(a[0], a[1]); }, [R(13) + '\n', R(8)]); await p.evaluate(() => { const m = [...UI.S.log].reverse().find((x) => x.menu); UI.choose(m.menu.opts[0]); }); await p.waitForTimeout(1500);
  out.trail = await p.evaluate(() => IO.trailGet().filter((x) => x.kind === 'scene').slice(-3).map((x) => ({ outcome: x.outcome, error: x.error, fails: x.fails })));
  console.log(JSON.stringify(out, null, 1)); console.log('ERRORS', errs.length, errs.slice(0, 3)); await b.close(); })();
