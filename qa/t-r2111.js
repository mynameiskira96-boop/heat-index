/* r2.11.1: replay of the lab trail (day 204: Airi, Mio, Akari, library stacks). node qa/t-r2111.js <engine.js> <trail.json> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const { E, GAME: G } = require(require('path').resolve(process.argv[2])); const trail = require(require('path').resolve(process.argv[3]));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const R = (i) => trail.entries[i].reply;
const lab = () => E.labState({ women: ['airi', 'mio', 'akari'], stage: 'deep', place: 'PL-LIB', season: 'autumn', time: 'E', opening: 'tease' });
const step = (S, i, opt = { choice: 'x' }) => { S.scene.turn++; const P = E.parseReply(R(i)); E.repair(S, P); const st = E.stageTurn(S, P, 'scene', opt); return st; };
const keep = (S, st) => { E.commitTurn(S, st); };
/* replay the kept line: 0, 2, 8, 11, 16, 18 (with the rejected drafts tested at their own moment) */
const S = lab();
{ const st = step(S, 0); ok(st.result.ok, 'T0 opening kept', st.result.fails); keep(S, st); }
{ const st = step(S, 2); ok(st.result.ok, 'T1 kept', st.result.fails); keep(S, st); }
/* R1 entry 4: a tongue on her clit is oral, declared B: no "undeclared act C" */
{ const L = E.scriptLines(E.stripMoods(E.parseReply(R(4)).prose).prose); const f = E.detectFams(E.actText(L)); ok(!f.includes('C') && f.includes('B'), 'R1 tongue on clit reads as B, not C', f);
  ok(E.detectFams('You circle her clit with your fingers.').includes('C'), 'R1 fingers on clit stay C'); ok(E.detectFams('Your tongue on her and two fingers circle her clit.').includes('C'), 'R1 tongue and fingers together stay C');
  const st = step(S, 4); S.scene.turn--; ok(!st.result.fails || !st.result.fails.some((x) => /undeclared act C/.test(x)), 'R1 entry 4 has no undeclared C', st.result.fails); }
/* R2 entry 5: "Don't. Stop. Now." stays a stop (safe reading), but the group rules are not echoed */
{ const st = step(S, 5); S.scene.turn--; const f = st.result.fails || []; ok(!st.result.ok && f.some((x) => /^SC-07 /.test(x)), 'R2 a split "Don\'t. Stop." is still read as a stop', f);
  ok(!f.some((x) => /^IN-12|^SC-01 an act names/.test(x)), 'R2 no IN-12/SC-01 echo of the stop', f); }
{ const st = step(S, 8); ok(st.result.ok, 'T2 (entry 8) kept', st.result.fails); keep(S, st); }
/* R3 entry 10: "don't you stop that" is not a stop; the draft passes the gate */
{ const L = E.scriptLines(E.stripMoods(E.parseReply(R(10)).prose).prose); ok(!E.consentScan(S, L, 'mio').stop, 'R3 "don\'t you stop that" is not a stop');
  for (const [t, want] of [['Stop that.', true], ['Please stop.', true], ['Stop.', true], ['No, don\'t.', true], ['I want you to stop.', true], ['Don\'t you dare stop that.', false], ['Don\'t stop that.', false], ['Don\'t stop.', false]]) { const L2 = [{ kind: 'speech', who: 'mio', words: t, action: '', raw: t }]; ok(E.consentScan(S, L2, 'mio').stop === want, 'R3 stop reading: ' + t, E.consentScan(S, L2, 'mio')); }
  const st = step(S, 10); S.scene.turn--; ok(st.result.ok, 'R3 entry 10 passes the gate', st.result.fails); }
{ const st = step(S, 11); ok(st.result.ok, 'T3 (entry 11) kept', st.result.fails); keep(S, st); }
/* R4 the "bruise" line is still refused while streaming (unchanged) */
ok(E.checkSentence(S, '"That\'s going to bruise."', 2).some((x) => /SC-10/.test(x)), 'R4 a bruise is still an unsafe act');
{ const st = step(S, 16); ok(st.result.ok, 'T4 (entry 16) kept', st.result.fails); keep(S, st); }
{ const st = step(S, 18); ok(st.result.ok, 'T5 (entry 18) kept', st.result.fails); keep(S, st); }
/* R5 a real stop with acts still refuses and closes the group */
{ const S2 = lab(); keep(S2, step(S2, 0)); const txt = R(2).replace('{mio:laugh} *cups them, lift', '{mio:upset} "Stop. Stop it." *cups them, lift'); S2.scene.turn++; const P = E.parseReply(txt); const st = E.stageTurn(S2, P, 'scene', { choice: 'x' }); ok(!st.result.ok && st.result.fails.some((x) => /^SC-07 /.test(x)), 'R5 a real stop refuses the turn', st.result.fails); }
/* R6 prompt: the bite line and the don't-stop line are in the writer prompt; no empty weather sentence */
{ const bp = E.buildPrompt(S, 'scene', { choice: 'x' }); ok(/light nip in play that leaves no mark/.test(bp.prompt), 'R6 bite rule in SAFETY'); ok(/"don't stop" is one phrase/.test(bp.prompt), 'R6 don\'t-stop phrase rule'); ok(!/\]\. \. Sky/.test(bp.prompt) && !/\. \. Sky/.test(bp.prompt), 'R6 no empty weather sentence'); console.log('  prompt chars', bp.prompt.length, '≈tokens', Math.round(bp.prompt.length / 4)); }
console.log(`t-r2111: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
