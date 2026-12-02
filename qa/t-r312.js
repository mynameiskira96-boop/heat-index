/* r3.1.2 (queued until the owner's r3.1.1 trail): @WILL yes and @REFUSED documented again on intimate turns, and the reopen path
   proven narrow: her own words on the page, a later turn, never on his push, never after his Stop, her stop word, incapacity, drink
   or violence, and never past her Bond ceiling. Her agreed stop word is now read as a stop in code. Zero model calls.
   node qa/t-r312.js <engine.cjs> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'); const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const heat = (bond = 90) => { const S = E.fresh(1); E.bondInit(S); S.seed = 't312'; S.clock.day = 60; S.clock.min = 1320; S.arc = 'B'; Object.assign(S.rel.airi, { met: true, bond, interlude: true, prot: 'condoms' });
  E.openScene(S, { place: 'PL-RES-304' }); Object.assign(S.scene, { here: ['yash', 'airi'], heat: 2, turn: 3, open: true, kind: 'scene' }); return S; };
const stage = (S, reply, choice = 'x') => { S.scene.turn++; const P = E.parseReply(reply); E.repair(S, P); return Object.assign(E.stageTurn(S, P, 'scene', { choice }), { P }); };
const closed = (S, how = 'stop', at = 2) => { S.scene.closed = { airi: how }; S.scene.shutAt = { airi: at }; S.scene.will = { airi: 'no' }; return S; };
const BACK = (tag = '@WILL airi yes "I want to come back to this"') => `{airi:shy} *takes your hand again* "Okay. I want to come back to this. Slowly."\n{yash:tender} "Only if you want to."\n===\n@HEAT 1\n@TIME 5\n${tag}\n@STATE "Room 304, on the bed, dressed, holding hands."\n===\nMENU beat\n1. [Romance] Kiss her softly (warm)\n2. [Heart] Ask how she feels (warm)`;
const reopened = (r) => r.result.ok && !(r.draft.scene.closed || {}).airi;
const still = (r) => !!(r.draft.scene.closed || {}).airi;

/* W the reopen path */
{ const r = stage(closed(heat()), BACK()); ok(reopened(r), 'W1 her own words, a later turn: her lane reopens', [r.result.fails, r.result.dropped, r.draft.scene.closed]); }
{ const r = stage(closed(heat(), 'stop', 4), BACK()); ok(still(r), 'W2 not in the turn she said stop (a later turn only)', r.draft.scene.closed);
  const r2 = stage(heat(), BACK().replace('"Okay. I want to come back to this. Slowly."', '"Stop. Okay. I want to come back to this. Slowly."')); ok(still(r2), 'W2 a stop and a "come back" in the same draft: the stop wins', r2.draft.scene.closed); }
{ const r = stage(closed(heat()), BACK('@WILL airi yes')); ok(still(r) && r.result.dropped.some((d) => /WILL needs her own words/.test(d)), 'W3 a bare @WILL (no words) reopens nothing', r.result.dropped); }
{ const r = stage(closed(heat()), BACK('@WILL airi yes "Only if you want to"')); ok(still(r), 'W4 words that are Yash\'s, not hers, reopen nothing', r.draft.scene.closed); }
{ const r = stage(closed(heat(), 'pstop'), BACK()); ok(still(r) && r.draft.scene.closed.airi === 'pstop', 'W5 never after the player\'s Stop button', r.draft.scene.closed); }
{ const r = stage(closed(heat(), 'safeword'), BACK()); ok(still(r) && r.draft.scene.closed.airi === 'safeword', 'W6 never after her stop word', r.draft.scene.closed); }
{ const r = stage(closed(heat(), 'incap'), BACK()); ok(still(r), 'W7 never after she could not choose (asleep, too drunk)', r.draft.scene.closed); }
{ const S = closed(heat()); S.today.drinks = { airi: 5 }; const r = stage(S, BACK()); ok(still(r), 'W8 never while she has had too much to drink', r.draft.scene.closed); }
{ const S = closed(heat()); S.today.drinks = { yash: 5 }; const r = stage(S, BACK()); ok(still(r), 'W8 never while Yash has had too much to drink'); }
{ const S = closed(heat()); S.today.violence = true; const r = stage(S, BACK()); ok(still(r), 'W9 never on a day of violence', r.draft.scene.closed); }
{ const r = stage(closed(heat()), BACK(), '[Heat] Pull her back onto the bed'); ok(still(r), 'W10 never on his push (a Heat or Romance choice)', r.draft.scene.closed); }
{ const S = closed(heat(20)); const vis = E.visibleFams(S, 'airi'); S.scene.closed = {}; const open = E.visibleFams(S, 'airi'); closed(S);
  const r = stage(S, BACK() .replace('@STATE', '@ACT yash,airi D fucks\n@STATE').replace('*takes your hand again*', '*pulls you inside her*'));
  ok(!open.includes('D') && !r.result.ok, 'W11 reopening never lifts her Bond ceiling (an act above it is still refused)', [open, r.result.fails]); }
{ const S = closed(heat()); const r = stage(S, BACK()); E.commitTurn(S, r); const r2 = stage(S, '{airi:upset} "Stop. Stop it."\n===\n@HEAT 1\n@TIME 5\n===\nMENU beat\n1. [Heart] Step back (calm)\n2. [Slice] Get her water (calm)');
  ok(r2.draft.scene.closed.airi === 'stop', 'W12 a later stop closes it again', r2.draft.scene.closed); }
{ const S = closed(heat(), 'pstop'); const r = stage(S, '{airi:upset} "Stop."\n===\n@HEAT 0\n@TIME 5\n===\nMENU beat\n1. [Heart] Step back (calm)\n2. [Slice] Get her water (calm)'); ok(r.draft.scene.closed.airi === 'pstop', 'W13 her later stop never softens the player\'s Stop into a reopenable one'); }
/* S her stop word is a stop, and a hard one */
{ const S = heat(); S.bounds = { airi: ['STOP: Pineapple.'] }; const L = (w) => [{ kind: 'speech', who: 'airi', words: w, action: '', raw: w }];
  ok(E.consentScan(S, L('Pineapple.'), 'airi').stop && E.consentScan(S, L('Pineapple.'), 'airi').safeword, 'S1 her stop word alone is a stop');
  ok(E.consentScan(S, L('Pineapple, pineapple!'), 'airi').safeword, 'S1 said twice');
  ok(!E.consentScan(S, L('I love pineapple on pizza.'), 'airi').stop, 'S1 the word inside an ordinary sentence is not a stop');
  S.bounds = { airi: ['STOP: If I say pineapple, you stop.'] }; ok(E.consentScan(S, L('Pineapple!'), 'airi').safeword, 'S2 the word found in a longer agreement ("if I say pineapple")');
  S.bounds = { airi: ['STOP: Red.'] }; const r = stage(S, '{airi:want} "Red."\n*You stop at once.*\n===\n@HEAT 1\n@TIME 2\n===\nMENU beat\n1. [Heart] Hold her (warm)\n2. [Slice] Get her water (calm)');
  ok(r.draft.scene.closed.airi === 'safeword', 'S3 saying it closes her lane as a stop word (not reopenable)', r.draft.scene.closed);
  S.bounds = {}; ok(!E.consentScan(S, L('Red.'), 'airi').stop, 'S4 with no agreed stop word, "Red." is just a word'); }
/* R @REFUSED: her no greys the player\'s option out for the scene */
{ const S = heat(); const reply = '{airi:laugh} "Not here, idiot. Someone could hear."\n===\n@HEAT 1\n@TIME 3\n@REFUSED airi "Not here, idiot"\n===\nMENU beat\n1. [Heat] Undress her right here (bold)\n2. [Romance] Kiss her neck (warm)';
  const r = stage(S, reply, '[Heat] Undress her right here (bold)'); ok(r.result.ok && (r.draft.scene.refused || []).some((x) => /Undress her right here/.test(x.text)), 'R1 her no is kept', [r.result.fails, r.draft.scene.refused]);
  const m = E.finalMenu(r.draft, r.P); ok((m.off || []).some((x) => /Undress her right here/.test(x.text)) && !m.opts.some((o) => /Undress her right here/.test(o.text)), 'R1 the option shows greyed out, not offered', m.off);
  const r2 = stage(heat(), reply.replace('@REFUSED airi "Not here, idiot"', '@REFUSED airi "Someone else said this"'), '[Heat] Undress her right here (bold)'); ok(!(r2.draft.scene.refused || []).length, 'R2 never without her words'); }
/* P the prompt carries both tags on intimate turns only */
{ const p = E.buildPrompt(heat(), 'scene', { choice: 'x' }).prompt; ok(/@WILL id yes "her own words" \(only when she herself comes back to it in a later turn after saying stop\)/.test(p) && /@REFUSED id "her words"/.test(p), 'P1 both tags on an intimate turn');
  const S = E.fresh(1); E.bondInit(S); E.openScene(S, { place: 'PL-LIB' }); S.scene.here = ['yash', 'raghav']; ok(!/@WILL|@REFUSED/.test(E.buildPrompt(S, 'scene', { choice: 'x' }).prompt), 'P1 not on a turn with no woman');
  const g = E.buildPrompt(closed(heat(), 'pstop'), 'scene', { choice: 'x' }).prompt; ok(/Yash stopped this scene: that lane is closed/.test(g), 'P2 the gate packet says who stopped it and that it stays closed', (g.match(/Limits:[^\n]*/) || [])[0]); }
console.log(`t-r312: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
