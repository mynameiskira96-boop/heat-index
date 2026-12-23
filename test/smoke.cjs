/* Headless phone-size play-through of dist/index.html with the stand-in writer. Fails on any page error. */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '../dist/index.html'));
  await p.click('text=I am 18 or older'); await p.click('text=New story'); await p.click('text=Slot 1');
  const LINE = '.box.line:not(.still):not(.wait) .ln'; /* a line waiting for a tap */
  for (let k = 0; k < 700; k++) {
    try {
      if (await p.$(LINE)) { await p.click(LINE, { timeout: 2000 }); continue; }
      if (await p.$('.opt')) { await p.click(k % 5 === 4 ? '.opt >> nth=-1' : '.opt >> nth=0', { timeout: 2000 }); continue; }
      if (await p.$('.choice .row')) { await p.click('.choice .row:not([disabled])', { timeout: 2000 }); continue; }
      if (await p.$('.offer.story')) { await p.click('.offer.story', { timeout: 2000 }); continue; }
      if (await p.$('.offer')) { await p.click('.offer', { timeout: 2000 }); continue; }
    } catch (e) { /* the screen redrew under the click; try again */ }
    await p.waitForTimeout(80);
  }
  const st = await p.evaluate(() => ({ act: HI.UI.app.S.act, scenes: Object.keys(HI.UI.app.S.done).length }));
  for (const t of ['People', 'Journal', 'Menu']) await p.click(`.tabs >> text=${t}`).catch(() => {});
  await b.close();
  console.log(`reached act ${st.act}, ${st.scenes} story scenes done, ${errs.length} page errors`);
  if (errs.length || st.act < 5) { console.error(errs.slice(0, 5)); process.exit(1); }
})();
