/* r3.1.0 page check: "Invite someone" on the map → who → where (times, fees) → yes; the plan is made, the room paid, the thread says so; "Invite now" on her thread.
   node qa/ui-invite.js <absolute path to index.html> */
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 393, height: 739 } }); const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto('file://' + process.argv[2]); await p.waitForTimeout(800); let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x === undefined ? '' : JSON.stringify(x)); } };
  await p.evaluate(async () => { try { await IO.init(); } catch (e) {} const S = E.fresh(1); E.bondInit(S); S.seed = 'inv'; for (const id of GAME.romance) { Object.assign(S.rel[id], { met: true, bond: 90, interlude: true }); S.knows['num:' + id] = ['yash']; }
    S.clock.day = 100; S.clock.min = 1290; S.arc = 'B'; S.flags.volume1 = true; S.flags.freeRoam = true; S.today.day = 100; S.today.hubWritten = true; S.yash.purse = 40000; S.scene.place = 'PL-RES-304'; UI.S = S; UI.showMap(); });
  await p.waitForTimeout(500);
  const btn = await p.$('button:has-text("Invite someone")'); ok(!!btn, 'U1 the map offers "Invite someone"'); if (btn) await btn.click(); await p.waitForTimeout(300);
  const airi = await p.$('.cardov button:has-text("Airi")'); ok(!!airi, 'U1 a card lists the women with numbers'); if (airi) await airi.click(); await p.waitForTimeout(300);
  const solo = await p.$('.cardov button:has-text("all")'); ok(!!solo, 'U2 "Anyone else?" can be answered with no'); if (solo) await solo.click(); await p.waitForTimeout(300);
  const spot = await p.$('.cardov button:has-text("Themed hotel")'); ok(!!spot, 'U2 the places come with times and fees'); if (spot) await spot.click(); await p.waitForTimeout(1200);
  const st = await p.evaluate(() => ({ plans: UI.S.plans.map((x) => [x.who, x.where, x.inv]), purse: UI.S.yash.purse, sys: E.chatThread(UI.S, 'airi').m.filter((m) => m.f === 'sys').map((m) => m.t), yash: E.chatThread(UI.S, 'airi').m.filter((m) => m.f === 'yash').map((m) => m.t) }));
  ok(st.plans.some((x) => x[0] === 'airi' && x[1] === 'PL-HOTEL' && x[2]), 'U3 the invite is a plan', st.plans); ok(st.purse === 34000, 'U3 the room is paid', st.purse);
  ok(st.sys.some((t) => /Invite: .*Yes\./.test(t)) && st.yash.some((t) => /Come over\?/.test(t)), 'U3 her thread records it', st);
  await p.evaluate(() => { document.querySelectorAll('.cardov').forEach((x) => x.remove()); UI.threadView('mio'); }); await p.waitForTimeout(400);
  ok(!!(await p.$('button:has-text("Invite now")')), 'U4 "Invite now" on her thread');
  ok(!errs.length, 'U5 no page errors', errs);
  console.log(`ui-invite: ${pass}/${pass + fail}`); await b.close(); process.exit(fail ? 1 : 0);
})();
