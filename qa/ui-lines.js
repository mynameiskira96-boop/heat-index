/* r3.2.2: the five line types on the page (speech, sound, thought, action, narration) and the day-2 interlude: narration is never
   anyone's speech box, her thoughts are hers, the stage shows her place. node qa/ui-lines.js <abs path to dist/index.html> [shots dir] */
const { chromium } = require('/opt/npm-tools/node_modules/playwright');
(async () => {
  const page_ = process.argv[2]; const out = process.argv[3] || 'dist/shots'; require('fs').mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const p = await b.newPage({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await p.addInitScript(() => { window.__calls = []; window.claude = { use: (n) => n === 'sample' ? Promise.resolve((prompt, o) => { window.__calls.push(o.effort || '-'); if (window.__refuse && o.effort === 'medium') return Promise.reject({ code: 'some_new_code' }); return Promise.resolve({ text: 'ok' }); }) : Promise.reject(new Error('no')) }; });
  await p.goto('file://' + page_); await p.waitForTimeout(1200);
  let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 300) : ''); } };
  await p.evaluate(() => { const S = E.fresh(1); E.bondInit(S); S.seed = 'lines'; S.clock.day = 2; S.clock.min = 731; S.rel.airi.met = true; S.today.day = 2; E.openScene(S, { event: 'A-04' }); UI.S = S; UI.render(); });
  const kinds = async (prose, kind = 'scene', loc) => p.evaluate(([prose, kind, loc]) => { const sm = E.stripMoods(E.normalizeScript(prose)); /* r3.3.0: the engine normalizes every reply before the page sees it */ const e = { n: 1, d: 2, min: 731, kind, prose: sm.prose, md: sm.md, ...(loc ? { loc } : {}) }; UI.S.log.push(e); UI.vnPlay(e); const res = [];
    const vnRoot = document.querySelector('.vn'); for (let i = 0; i < 20; i++) { const box = vnRoot.querySelector('.vbox'); if (!box) break; res.push({ cls: box.className, name: (box.querySelector('.vname') || {}).textContent || '', face: !!box.querySelector('.vface'), lab: (box.querySelector('.vtlab') || {}).textContent || '', text: (box.querySelector('.vtext') || {}).textContent || '' }); const next = box.querySelector('.vfoot .vnext'); if (!next) break; box.click(); box.click(); }
    return res; }, [prose, kind, loc]);
  const scene = await kinds('{airi:happy} "This way. Stay on my left."\n{airi:shy} *rocks on her heels*\n~ She wants me to be the one who writes.\n♪ A bike bell, somewhere behind you.\nThe lane opens onto a wider path.\n{airi:want} "Mm— ah—"\nAiri: "Permissive speech still reads."');
  const k = scene.map((x) => (/k-(\w+)/.exec(x.cls) || [])[1]);
  ok(JSON.stringify(k.slice(0, 7)) === JSON.stringify(['speech', 'action', 'thought', 'sound', 'narr', 'speech', 'speech']), 'L1 seven lines, five kinds in order', k);
  ok(scene[0].face && /airi/i.test(scene[0].name), 'L1 speech: her face and name', scene[0]);
  ok(!scene[1].face && /airi/i.test(scene[1].name), 'L1 action: her name, no face box', scene[1]);
  ok(!scene[2].face && scene[2].lab === 'Yash · Thought', 'L1 thought: no face, "Yash · Thought"', scene[2]);
  ok(!scene[4].face && !scene[4].name, 'L1 narration: nobody\'s box', scene[4]);
  ok(/vocal/.test(scene[5].cls), 'L1 a wordless line shows as sound', scene[5].cls);
  ok(/airi/i.test(scene[6].name), 'L1 "Name: \\"words\\"" is read as her speech', scene[6]);
  await p.screenshot({ path: out + '/lines-scene.png' });
  const inter = await kinds('◇ INTERLUDE — Airi, 12:16\nThe coop is loud. Airi has a table by the window.\n{airi:happy} "Narrators who lie." *under her breath*\n~ He answered straight away. Nobody does that.\nShe turns the phone over. No message yet.', 'interlude', 'PL-COOP');
  ok(inter.length === 5 && /k-action/.test((inter[2] || {}).cls) && !inter[0].face && !inter[0].name, 'I1 interlude narration is never Airi\'s speech box; her trailing *action* gets its own line (r3.3.0)', inter[0]);
  ok(inter[3] && inter[3].lab === 'Airi · Thought', 'I1 her ~ thought is hers', inter[3]);
  ok(!inter.some((x) => /INTERLUDE/.test(x.text)), 'I1 the header is a label, not a line');
  const bg = await p.evaluate(() => { const i = document.querySelector('.vstage img[data-pic], .vstage .vbg img'); return i ? (i.getAttribute('data-pic') || i.src) : ''; });
  ok(/coop/i.test(bg), 'I1 the stage shows her place (the co-op), not the gate', bg);
  await p.screenshot({ path: out + '/lines-interlude.png' });
  const ef = await p.evaluate(() => { const S = UI.S; const r = {}; S.scene.heat = 0; S.scene.here = ['yash', 'airi']; S.scene.event = null;
    S.set.effort = undefined; r.smartRoutine = E.effortFor(S, 'scene', {}); r.smartHub = E.effortFor(S, 'hub', {}); r.smartInter = E.effortFor(S, 'interlude', {}); r.smartChat = E.effortFor(S, 'chat', {}); S.scene.heat = 1; r.smartCharged = E.effortFor(S, 'scene', {}); S.scene.heat = 0; S.scene.here = ['yash', 'airi', 'mio']; r.smartDuo = E.effortFor(S, 'scene', {});
    S.scene.here = ['yash', 'airi']; S.scene.event = 'A-04'; r.smartEvent = E.effortFor(S, 'scene', {}); S.scene.event = null;
    S.set.effort = 'fast'; r.fast = E.effortFor(S, 'interlude', {}); S.set.effort = 'rich'; r.richRoutine = E.effortFor(S, 'scene', {}); r.richHub = E.effortFor(S, 'hub', {}); r.richReader = E.effortFor(S, 'reader', {}); S.set.effort = undefined; return r; });
  ok(ef.smartRoutine === 'low' && ef.smartHub === 'low' && ef.smartChat === 'low' && ef.smartInter === 'medium' && ef.smartCharged === 'low' && ef.smartDuo === 'medium' && ef.smartEvent === 'medium', 'E1 Smart (the default): medium on interludes, shared and fixed-event turns; the writer\'s heat 1 alone stays low (r3.3.0)', ef);
  ok(ef.fast === 'low' && ef.richRoutine === 'medium' && ef.richHub === 'low' && ef.richReader === 'low', 'E1 Fast is low everywhere; Rich is medium on story turns, the reader stays quick', ef);
  await p.evaluate(() => UI.moreSheet()); await p.waitForTimeout(300); const effRow = await p.evaluate(() => { const g = document.querySelector('.sheet [aria-label="Effort"]'); return g ? [...g.querySelectorAll('button')].map((b) => b.textContent + ':' + b.getAttribute('aria-pressed')) : null; });
  ok(effRow && effRow.join() === 'Fast:false,Smart:true,Rich:false', 'E1 the Effort setting shows Smart for a game that never set it', effRow);
  const fb = await p.evaluate(async () => { await IO.init(); window.__refuse = true; window.__calls = []; const r1 = await IO.write('x', { tier: 'balanced', effort: 'medium' }); const r2 = await IO.write('y', { tier: 'balanced', effort: 'medium' }); return { r1: r1.text, r2: r2.text, calls: window.__calls.slice() }; });
  ok(fb.r1 === 'ok' && fb.r2 === 'ok' && fb.calls.join() === 'medium,low,low', 'E1 a refused medium call is retried at low once, then low is used directly', fb);
  const om = await p.evaluate(async () => { const S = E.fresh(1); E.bondInit(S); S.seed = 'open'; E.openScene(S, { event: 'A-00' }); S.scene.turn = 1; S.flow = 'menu'; UI.S = S;
    const ev = GAME.events.find((e) => e.id === 'A-00'); return { fixed: !!ev.fixedMenu, n: ev.fixedMenu.length, knack: typeof S.yash.knack, apt: typeof S.yash.apt }; });
  ok(om.fixed && om.n === 4 && om.knack === 'undefined' && om.apt === 'undefined', 'O1 Day 1 keeps its four opening choices as flavour; no knack or aptitudes in the save', om);
  ok(!errs.length, 'no page errors', errs);
  console.log(`ui-lines: ${pass} passed, ${fail} failed`); await b.close(); if (fail) process.exitCode = 1;
})();
