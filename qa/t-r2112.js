/* r2.11.2: place voice, near-miss budget, Burn, bed words used last turn. node qa/t-r2112.js <engine.js> <lab trail day 204> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const { E, GAME: G } = require(require('path').resolve(process.argv[2])); const trail = require(require('path').resolve(process.argv[3]));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 300) : ''); } };
const lab = (place, women = ['airi', 'mio', 'akari'], time = 'E') => E.labState({ women, stage: 'deep', place, season: 'autumn', time, opening: 'tease' });
/* V1 every place has a level from its privacy (data), within one step of it; a place with none is public */
{ const S = E.fresh(1); E.bondInit(S); let bad = []; for (const [c, p] of Object.entries(G.places)) { S.scene.place = c; S.scene.here = ['yash']; for (const m of [480, 720, 1260, 1500]) { S.clock.min = m; const h = E.placeHold(S); const base = G.privacyHold[p.privacy] ?? 3; if (!(h.lvl >= 0 && h.lvl <= 3 && Math.abs(h.lvl - base) <= 1 && (base === 0 || h.lvl >= 1))) bad.push([c, m, h]); } } ok(!bad.length, 'V1 every place has a level near its privacy', bad.slice(0, 4));
  for (const [c, want] of [['PL-TAM-FLAT', 0], ['PL-HOTEL', 0], ['PL-RES-304', 1], ['PL-TAM-BACK', 1]]) { S.scene.place = c; S.clock.min = 1260; ok(E.placeHold(S).lvl === want, 'V1 ' + c + ' level ' + want, E.placeHold(S)); }
  S.scene.place = 'PL-TAM-CAFE'; S.clock.min = 720; ok(E.placeHold(S).base === 3, 'V1 a café (no privacy level) is public'); }
/* V2 the hour's crowd moves the library: busy daytime vs empty late hours; the near-miss budget stays the place's own */
{ const S = lab('PL-LIB'); S.clock.day = 204 - (204 % 7 === 0 ? 1 : 0); const at = (m) => { S.clock.min = m; return E.placeHold(S); };
  const busyD = [...Array(7).keys()].map((k) => 200 + k).find((d) => { S.clock.day = d; S.clock.min = 720; const md = E.placeMood('PL-LIB', d, 720); return md && md.level === 'busy'; }); S.clock.day = busyD;
  ok(at(720).lvl === 3, 'V2 library at a busy noon holds most', at(720)); ok(at(1260).lvl === 2, 'V2 library in the steady evening is semi-public', at(1260)); ok(at(1410).lvl === 1, 'V2 library in the empty late hours holds less', at(1410)); ok(at(1410).near === 1 && at(720).near === 1, 'V2 near-miss budget is the place\'s own'); }
/* V3 someone here who is not part of it holds it to the most */
{ const S = E.fresh(1); E.bondInit(S); S.scene.place = 'PL-TAM-FLAT'; S.scene.here = ['yash', 'mio']; ok(E.placeHold(S).lvl === 0, 'V3 alone with her at home: private'); S.scene.here = ['yash', 'mio', 'sumire']; ok(E.placeHold(S).lvl === 3, 'V3 someone else here: held most'); }
/* V4 the prompt says the place: private flat vs library vs a café; the near-miss line only where the place allows one */
{ const P = (S) => E.buildPrompt(S, 'scene', { choice: 'x' }).prompt; const f = lab('PL-TAM-FLAT', ['mio']); f.scene.heat = 2; f.scene.acts = ['A', 'B']; const pf = P(f);
  ok(/PLACE \(private\): nobody can hear/.test(pf), 'V4 private flat: nothing holds her back', (pf.match(/VOICE NOW[^\n]*/) || [''])[0]); ok(!/near-miss/.test(pf), 'V4 no near-miss budget in private');
  const l = lab('PL-LIB'); l.scene.heat = 2; l.scene.acts = ['A', 'B']; const pl = P(l); ok(/PLACE \(semi-public\)/.test(pl) && /At most one near-miss/.test(pl), 'V4 library evening: semi-public with one near-miss', (pl.match(/VOICE NOW[^\n]*/) || [''])[0]);
  l.scene.near = 1; ok(/Near-miss used: nobody comes close again/.test(P(l)), 'V4 after @NEAR: nobody comes close again');
  ok(/\@NEAR/.test(pl) && /one leads at full voice/.test(pl) && /The peak is a run of her own lines/.test(pl), 'V4 format, group lead and peak rules present'); }
/* V5 @NEAR counts on a kept scene turn; a new scene starts at 0 */
{ const S = lab('PL-LIB'); S.scene.turn++; const st = E.stageTurn(S, E.parseReply(trail.entries[0].reply.replace('@TONE charged', '@NEAR\n@TONE charged')), 'scene', { choice: 'x' }); ok(st.result.ok, 'V5 the turn is kept', st.result.fails); E.commitTurn(S, st); ok(S.scene.near === 1, 'V5 near counted', S.scene.near);
  E.openScene(S, { kind: 'scene', place: 'PL-LIB', here: ['yash', 'airi'] }); ok(S.scene.near === 0, 'V5 a new scene starts with none'); }
/* V6 Burn: Hot climbs one step sooner, Slow one later */
{ const S = lab('PL-TAM-FLAT', ['mio']); S.scene.heat = 1; S.scene.acts = ['kiss']; const v = (b) => { S.set.burn = b; return E.voiceNow(S, 'x'); };
  ok(/sounds building/.test(v('Standard')), 'V6 Standard: building', v('Standard')); ok(/sounds loud/.test(v('Hot')), 'V6 Hot: loud sooner'); ok(/sounds quiet/.test(v('Slow')), 'V6 Slow: quieter');
  ok(G.voiceTalk.indexOf(/talk (\w+)/.exec(v('Hot'))[1]) === G.voiceTalk.indexOf(/talk (\w+)/.exec(v('Standard'))[1]) + 1, 'V6 Hot talk one step filthier'); }
/* V7 her bed words come from the canon line; the ones she said last turn are named */
{ for (const w of Object.keys(G.lab.voice)) ok(E.voiceList(w).length >= 5, 'V7 canon words read for ' + w, E.voiceList(w)); ok(E.voiceList('mio').includes('kuso') && E.voiceList('mio').includes('greedy cunt') && E.voiceList('airi').includes('yash-kun'), 'V7 single and multi-word items', E.voiceList('mio'));
  const S = lab('PL-LIB'); S.log.push({ kind: 'scene', prose: trail.entries[11].reply.split(/\n===\n/)[0] }); S.scene.turn = 3; const u = E.voiceUsed(S, 'mio'); ok(u.includes('baka') && u.includes('kuso') && !u.includes('greedy cunt') && !u.includes('chinko'), 'V7 Mio\'s words last turn ("my cunt is so greedy" is not the phrase)', u);
  S.scene.heat = 2; S.scene.acts = ['A', 'B', 'C']; ok(/Said last turn \(reach for others now\): [^.]*kuso/.test(E.buildPrompt(S, 'scene', { choice: 'x' }).prompt), 'V7 named in her card'); S.scene.turn = 0; ok(!E.voiceUsed(S, 'mio').length, 'V7 nothing on a scene\'s first turn'); }
/* V8 nothing safety-side moved: a bruise is still refused; a real stop still refuses */
{ const S = lab('PL-LIB'); ok(E.checkSentence(S, '"That\'s going to bruise."', 2).some((x) => /SC-10/.test(x)), 'V8 bruise still SC-10'); const L = [{ kind: 'speech', who: 'mio', words: 'Stop. Please stop.', action: '', raw: '' }]; ok(E.consentScan(S, L, 'mio').stop, 'V8 a real stop still a stop'); }
console.log(`t-r2112: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
