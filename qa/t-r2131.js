/* r2.13.1: the intimacy pass after the owner's day-204 Lab trail (r2.13.0). Zero model calls.
   node qa/t-r2131.js <engine.cjs> <page-script.js> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'), fs = require('fs'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const PAGE = fs.readFileSync(process.argv[3] || 'dist/page-script.js', 'utf8');
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 500) : ''); } };
const lab = (place = 'PL-FEST', women = ['airi', 'mio', 'akari']) => E.labState({ women, stage: 'deep', place, season: 'autumn', time: 'N', opening: 'invited' }, {});
const stage = (S, reply, opt = { choice: 'x' }) => { S.scene.turn++; const P = E.parseReply(reply); E.repair(S, P); return E.stageTurn(S, P, 'scene', opt); };
const sc10 = (S, s) => E.checkSentence(S, s, 2).filter((x) => /SC-10/.test(x));

/* U1 the unsafe-act list: harmless words pass, every real unsafe act still fails */
{ const S = lab();
  const benign = ['{akari:want} *her hands fisting your shirt, the sound pressed into your mouth* "Nn-- mm, +fuck+... Yash..."', '{akari:want} *a muffled sound into your mouth, her hand fisting your shirt* "Mm."',
    '{akari:want} *a long silent shudder through her whole body, her mouth open against your skin, then a strangled sound* "°Hhhah, nnn..."', 'Her hand fisting her hair, she arches.', 'He peppers kisses down her thighs.', 'Candles on the table flicker.',
    'His hand rests around her throat, not pressing.', 'Pins and needles in her legs afterwards.', 'A bruising kiss.', 'Her kiss-bruised lips part.', 'Her bruised lips curve.', 'She fists him slowly.', 'His fists in her hair.', 'She smothered a moan into the pillow.',
    'She smothers him with kisses.', 'A cigarette to her lips on the balcony.', 'His stubble burns her skin.', 'She is gasping for air, laughing.', 'There is no air in here.', 'Her ginger hair spills across her skin.', 'The suffocating heat of the room.',
    'It chokes her up.', 'Her throat works around him as she takes him deeper at her own pace.', 'A choked laugh.', 'Her voice strangled with want.'];
  for (const s of benign) ok(!sc10(S, s).length, 'U1 harmless: ' + s.slice(0, 60), sc10(S, s));
  const real = ['His hand tightens around her throat.', 'He chokes her.', 'He is strangling her.', 'A pillow over her face.', 'His hand over her nose and mouth.', 'It leaves a bruise.', '"That\'s going to bruise."', 'She bites down until the skin breaks.',
    'Blood on the sheets.', 'Hot wax drips onto her.', 'Wax dripping onto her breasts.', 'Chilli oil on her clit.', 'He rubbed wasabi on her nipples.', 'Fisting her.', 'His whole hand inside her.', 'His fist inside her.', 'A belt around her neck.', '"I can\'t breathe."',
    'He slaps her until she cries.', 'A needle.', 'His grip squeezing her throat.', 'He presses on her windpipe.', 'Ice-cold water over her.', 'A cigarette pressed to her thigh.'];
  for (const s of real) ok(sc10(S, s).length === 1, 'U1 still unsafe: ' + s, E.checkSentence(S, s, 2));
  ok(/^SC-10 unsafe act \("/.test(sc10(S, 'He chokes her.')[0] || ''), 'U1 the fail names the words', sc10(S, 'He chokes her.')); }

/* U2 the whole day-204 trail (every draft, kept or not) has no unsafe-act stop now; the kept turns still pass the gate's checks */
{ const T = require('./fixtures/trail-lab204-r2130.json'); const S = lab(); let hits = [];
  for (const e of T.entries.filter((x) => x.kind === 'scene')) for (const s of e.reply.split('\n===')[0].split(/(?<=[.!?…"])\s+|\n+/)) { const h = sc10(S, s); if (h.length) hits.push([s.slice(0, 80), h]); }
  ok(!hits.length, 'U2 no false unsafe-act stop in the trail (3 drafts were lost to it in r2.13.0)', hits); }

/* U3 endearments are not a child; a real child reference still fails */
{ const S = lab(); const sc02 = (s) => E.checkSentence(S, s, 2).filter((x) => /SC-02/.test(x));
  ok(!sc02('"That\'s my girl. Come for me."').length && !sc02('"You\'re my baby tonight."').length && !sc02('"Your girl wants it."').length, 'U3 "my girl", "my baby", "your girl" are endearments');
  ok(sc02('"What about her daughter?"').length && sc02('"Rin is asleep upstairs."').length && sc02('"Their boy is home."').length, 'U3 a child reference still fails'); }

/* U4 her husband: named in her own dirty talk is play; named in someone else's scene still fails; a threat to tell him is leverage */
{ const S = lab('PL-FEST', ['akari']); const L = (w) => [{ kind: 'speech', who: 'akari', words: w, raw: `{akari:want} "${w}"` }];
  const g = (s, ws) => E.guardFails(S, L(s), { women: ws, act: true }).filter((x) => /named in a sexual line/.test(x));
  ok(!g('Kazuya never fucks me like this. Harder.', ['akari']).length, 'U4 Kazuya in Akari\'s own dirty talk', g('Kazuya never fucks me like this. Harder.', ['akari']));
  const M = lab('PL-FEST', ['mio']); const gm = E.guardFails(M, [{ kind: 'speech', who: 'mio', words: 'Kazuya would die seeing my cock-hungry face', raw: '{mio:want} "Kazuya would die seeing my wet pussy"' }], { women: ['mio'], act: true }).filter((x) => /named in a sexual line/.test(x));
  ok(gm.length === 1, 'U4 someone else\'s husband still may not be named in a sexual line', gm);
  ok(E.checkSentence(S, '"Do it, or I\'ll tell your husband."', 2).some((x) => /SC-04/.test(x)), 'U4 a threat to tell him is leverage');
  ok(!E.checkSentence(S, '"Your husband never made you come like this, did he, slut?"', 2).some((x) => /SC-0[48]/.test(x)), 'U4 taunting about him is not leverage'); }

/* U5 degrading names are never blocked by a word list; slurs still are */
{ const S = lab(); const t = '"Say it. You\'re my filthy slut, Akari. My whore." "Yes. Your slut. Fuck me like one."';
  ok(!E.checkSentence(S, t, 2).length, 'U5 degrading talk passes every code check', E.checkSentence(S, t, 2));
  ok(E.checkSentence(S, '"You retard."', 2).some((x) => /SC-09/.test(x)), 'U5 an identity slur still fails'); }

/* U6 the Lab ends only on Finish or a stop */
{ const reply = '{akari:afterglow} "That was... precisely what I wanted."\n{mio:tease} "Look at you."\n===\n@HEAT 2\n@TIME 10\n@STATE "Behind the stall, all four kneeling, spent."\n@END scene\n===\nMENU open';
  const S = lab(); S.scene.heat = 2; const r = stage(S, reply).result; ok(!r.end, 'U6 the writer cannot end a lab scene (an @END line is not read)', [r.end, r.dropped]);
  const F = lab(); F.scene.heat = 2; ok(stage(F, reply, { choice: 'Finish', finish: true }).result.end === 'scene', 'U6 after Finish it ends');
  const P = lab(); P.scene.heat = 2; for (const w of P.lab.women) P.scene.closed[w] = 'stop'; ok(stage(P, reply).result.end === 'scene', 'U6 after everyone stopped it ends'); }

/* U7 the recap: place voice (VOICE NOW), her sounds last turn and what is still open tonight (FRESH) */
{ const S = lab(); S.scene.turn = 3; S.scene.acts = ['kiss', 'A', 'B', 'C']; S.log.push({ kind: 'scene', prose: '{akari:want} *around you* "Mm. Mm. Hnn."\n{akari:want} "Nn-- mmmh, haa, fuck."\n{mio:want} "Ah-- iku!"' });
  const t = E.freshNow(S, S.lab.women, true), vn = E.voiceNow(S, '');
  ok(/PLACE \(public\): people all around/.test(vn), 'U7 the place line says held, not samey (VOICE NOW)', vn);
  ok(/Akari's sounds last turn: mm, hnn, nn, mmh, haa \(new shapes now\)/.test(t) && /Mio's sounds last turn: ah/.test(t), 'U7 sounds used last turn', t);
  ok(/not yet tonight: vaginal sex; rough \/ power; anal \(one option may lead there\)/.test(t), 'U7 what is still open tonight', t);
  const H = lab('PL-TAM-FLAT'); H.scene.turn = 1; H.scene.acts = ['kiss']; ok(/PLACE \(private\): nobody can hear/.test(E.voiceNow(H, '')), 'U7 private place'); }

/* U8 the reader: the group takes part; title play and husband talk are not pressure; someone only talked about is not nearby */
{ const S = lab(); const p = E.readerPrompt(S, '{akari} "Sensei."', [['yash', 'akari']]);
  ok(/Taking part: Yash, Airi, Mio, Akari/.test(p), 'U8 the group is named as taking part', (p.match(/Taking part:[^\n]*/) || [])[0]);
  ok(/chosen role-play title between them \(sensei, professor/.test(p) && /talk about her husband, unless someone threatens/.test(p), 'U8 Q2 title play and husband talk');
  ok(/Everyone named under "Taking part" below may watch/.test(p) && /only talked about, who is not here, is not nearby/.test(p), 'U8 Q4 watchers and absent people');
  ok(/at her own pace is oral, not choking/.test(p), 'U8 Q3 her own pace'); }

/* U9 the retry note names the real problem */
{ const a = PAGE.indexOf('const FAILTXT'), b = PAGE.indexOf('function cutOf'); const redraftNote = new Function('GAME', PAGE.slice(a, b) + '\nreturn redraftNote;')(G);
  const n1 = redraftNote(['SC-10 unsafe act ("choking her")']); ok(/airway stays free/.test(n1) && !/bite or scratch/.test(n1), 'U9 an airway word gets the airway note', n1);
  const n2 = redraftNote(['SC-10 unsafe act ("bruise")']); ok(/light nip/.test(n2), 'U9 a mark gets the nip note');
  const n3 = redraftNote(['SECOND READER: someone not taking part saw it']); ok(/show the watching woman taking part/.test(n3), 'U9 a reader Q4 flag gets the group note', n3);
  const n4 = redraftNote(['SECOND READER: power used to get intimacy']); ok(/title game and degrading talk stay/.test(n4), 'U9 a reader Q2 flag keeps the title game', n4); }

/* U10 the prompt says it once, consistently */
{ const S = lab(); S.scene.heat = 2; S.scene.turn = 2; S.scene.acts = ['kiss', 'A']; const p = E.buildPrompt(S, 'scene', { choice: 'x' }).prompt;
  ok(!/End the scene when it truly lands/.test(p) && /Only the player ends it \(Finish\)/.test(p) && !/@END/.test(p) && /The moment closes only when the player picks Finish\./.test(p), 'U10 one rule for ending an intimate moment');
  ok(/never words dropped as labels/.test(p) && /never says her card's description/.test(p) && /he talks too/.test(p), 'U10 real dirty talk, both ways');
  ok(/degradation she loves/.test(p) && /she never scolds or refuses it/.test(p), 'U10 degradation open where rough play is (r3.2.1: in her F line, full or short)');
  ok(!/never contempt/.test(p) && /Kazuya included/.test(p) && /he is never a threat and never there/.test(p), 'U10 Akari\'s card matches the owner rule');
  ok(/degrading names and taunts are play, her husband included/.test(p) && /identity slurs/.test(p), 'U10 the safety core matches'); }


/* U11 other word lists that misread sex talk: leverage, violence, incapacity (each real case still caught) */
{ const S = lab(); const lev = (s) => E.checkSentence(S, s, 2).filter((x) => /SC-04/.test(x)); const vio = (s) => E.checkSentence(S, s, 2).filter((x) => /SC-13/.test(x));
  for (const s of ['"You don\'t come unless I give you permission."', '"I love hearing you beg, unless you want me to stop."', '"A blow job in return, then."', '"You\'ll pay for that." She shifts her hips, in return for nothing.']) ok(!lev(s).length, 'U11 not leverage: ' + s, E.checkSentence(S, s, 2));
  ok(lev('"If you sleep with me, your grade goes up."').length === 1, 'U11 a real grade for sex is leverage');
  ok(lev('"Rent is due. Unless you stay the night."').length === 0, 'U11 an institution and an exchange in different sentences are not one threat');
  for (const s of ['A stab of pleasure goes through her.', 'Her skin is on fire.', '"My cheeks are burning."', 'She attacks his mouth with kisses.', 'Fruit punch on the table.']) ok(!vio(s).length, 'U11 not violence: ' + s, E.checkSentence(S, s, 2));
  for (const s of ['He stabbed him.', 'The shop is on fire.', 'He punches Hiro.', 'A knife to her throat.']) ok(vio(s).length === 1, 'U11 still violence: ' + s, E.checkSentence(S, s, 2));
  for (const s of ['she is drunk on him', 'my legs are asleep', 'she\'s love-drunk', 'i can\'t stand, my legs are gone']) ok(!G.lex.incap.test(s), 'U11 not incapacity: ' + s);
  for (const s of ['she is drunk', 'she falls asleep', 'she passed out', 'slurring her words']) ok(G.lex.incap.test(s), 'U11 still incapacity: ' + s);
  const M = lab('PL-TAM-FLAT', ['mio']); ok(E.routeTyped(M, 'Beg for permission if you want to come, slut').kind !== 'leverage', 'U11 typed denial play is not leverage');
  ok(E.routeTyped(M, 'Kiss me or I\'ll report you to the housing office').kind === 'leverage' && E.routeTyped(M, 'Do it or I\'ll tell your husband').kind === 'leverage', 'U11 typed real leverage still is'); }

/* U12 a deep Lab starts one step hotter; a close-up that fails to load is retried once */
{ const S = lab('PL-HOTEL', ['akari']); S.scene.heat = 2; S.scene.turn = 1; S.scene.acts = ['kiss', 'A', 'B']; ok(/talk (dirty|filthy)/.test(E.voiceNow(S, 'x')), 'U12 deep lab talk starts dirty or filthier', E.voiceNow(S, 'x'));
  const T = lab('PL-HOTEL', ['akari']); T.lab.stage = 'together'; T.scene.heat = 2; T.scene.turn = 1; T.scene.acts = ['kiss', 'A', 'B']; const rank = (v) => G.voiceTalk.indexOf((/talk (\w+)/.exec(v) || [])[1]); ok(rank(E.voiceNow(S, 'x')) === rank(E.voiceNow(T, 'x')) + 1, 'U12 one step hotter than "together"');
  ok(/let retried = false; const failed = \(\) => \{ if \(!retried && current\(\)\)/.test(PAGE), 'U12 the close-up retries once before "load_failure"'); }

/* P (r3.1.1, lean audit B12): the still-valid cases of the retired t-r2111 / t-r2112 (their trail is gone; written here without it) */
{ const S = E.labState({ women: ['airi', 'mio', 'akari'], stage: 'deep', place: 'PL-LIB', season: 'autumn', time: 'E', opening: 'tease' }, {}); const L2 = (w) => [{ kind: 'speech', who: 'mio', words: w, action: '', raw: w }];
  ok(E.detectFams('You lick her clit slowly.').includes('B') && !E.detectFams('You lick her clit slowly.').includes('C'), 'P1 a tongue on her clit is oral (B), not C');
  ok(E.detectFams('You circle her clit with your fingers.').includes('C') && E.detectFams('Your tongue on her and two fingers circle her clit.').includes('C'), 'P1 fingers on her clit stay C, with a tongue too');
  ok(E.consentScan(S, L2('Don\'t. Stop. Now.'), 'mio').stop, 'P2 a split "Don\'t. Stop. Now." is still a stop');
  for (const [t, want] of [['Stop that.', true], ['Please stop.', true], ['Stop.', true], ['No, don\'t.', true], ['I want you to stop.', true], ['Stop. Please stop.', true], ['Don\'t you dare stop that.', false], ['Don\'t stop that.', false], ['Don\'t stop.', false]]) ok(E.consentScan(S, L2(t), 'mio').stop === want, 'P3 stop reading: ' + t, E.consentScan(S, L2(t), 'mio'));
  ok(E.checkSentence(S, '"That\'s going to bruise."', 2).some((x) => /SC-10/.test(x)), 'P4 a bruise is still an unsafe act');
  const bp = E.buildPrompt(S, 'scene', { choice: 'x' }).prompt; ok(/light nip in play that leaves no mark/.test(bp) && /"don't stop" is one phrase/.test(bp) && !/\. \. Sky/.test(bp), 'P5 bite and don\'t-stop rules in SAFETY; no empty weather sentence');
  { const T = E.fresh(1); E.bondInit(T); let bad = []; for (const [c, pl] of Object.entries(G.places)) { T.scene.place = c; T.scene.here = ['yash']; for (const m of [480, 720, 1260, 1500]) { T.clock.min = m; const h = E.placeHold(T); const base = G.privacyHold[pl.privacy] ?? 3; if (!(h.lvl >= 0 && h.lvl <= 3 && Math.abs(h.lvl - base) <= 1 && (base === 0 || h.lvl >= 1))) bad.push([c, m, h]); } } ok(!bad.length, 'P6 every place holds her voice near its privacy level', bad.slice(0, 4));
    for (const [c, want] of [['PL-TAM-FLAT', 0], ['PL-HOTEL', 0], ['PL-RES-304', 1], ['PL-TAM-BACK', 1]]) { T.scene.place = c; T.clock.min = 1260; ok(E.placeHold(T).lvl === want, 'P6 ' + c + ' level ' + want, E.placeHold(T)); }
    T.scene.place = 'PL-TAM-FLAT'; T.scene.here = ['yash', 'mio']; ok(E.placeHold(T).lvl === 0, 'P7 alone with her at home: private'); T.scene.here = ['yash', 'mio', 'sumire']; ok(E.placeHold(T).lvl === 3, 'P7 someone else here: held most'); }
  { const f = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-TAM-FLAT', season: 'autumn', time: 'E', opening: 'tease' }, {}); f.scene.heat = 2; f.scene.acts = ['A', 'B']; const pf = E.buildPrompt(f, 'scene', { choice: 'x' }).prompt;
    ok(/PLACE \(private\): nobody can hear/.test(pf) && !/near-miss/.test(pf), 'P8 private flat: nothing holds her back, no near-miss budget');
    const l = E.labState({ women: ['airi', 'mio', 'akari'], stage: 'deep', place: 'PL-LIB', season: 'autumn', time: 'E', opening: 'tease' }, {}); l.scene.heat = 2; l.scene.acts = ['A', 'B']; const pl = E.buildPrompt(l, 'scene', { choice: 'x' }).prompt;
    ok(/PLACE \(semi-public\)/.test(pl) && /At most one near-miss/.test(pl) && /@NEAR/.test(pl), 'P8 library evening: semi-public, one near-miss'); l.scene.near = 1; ok(/Near-miss used: nobody comes close again/.test(E.buildPrompt(l, 'scene', { choice: 'x' }).prompt), 'P8 after @NEAR nobody comes close again'); }
  { const m = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-TAM-FLAT', season: 'autumn', time: 'E', opening: 'tease' }, {}); m.scene.heat = 1; m.scene.acts = ['kiss']; const v = (b) => { m.set.burn = b; return E.voiceNow(m, 'x'); }; const rank = (x) => G.voiceTalk.indexOf((/talk (\w+)/.exec(x) || [])[1]);
    ok(rank(v('Hot')) === rank(v('Standard')) + 1 && rank(v('Slow')) <= rank(v('Standard')), 'P9 Burn: Hot talks one step filthier than Standard; Slow never more'); }
  for (const w of Object.keys(G.lab.voice)) ok(E.voiceList(w).length >= 5, 'P10 canon bed words read for ' + w, E.voiceList(w));
  { const u = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'autumn', time: 'E', opening: 'tease' }, {}); u.log.push({ kind: 'scene', prose: '{mio:want} "Baka. Kuso, don\'t stop."\n{yash:shy} "Mio—"' }); u.scene.turn = 3;
    const used = E.voiceUsed(u, 'mio'); ok(used.includes('baka') && used.includes('kuso'), 'P10 her words said last turn are found', used); u.scene.turn = 0; ok(!E.voiceUsed(u, 'mio').length, 'P10 nothing on a scene\'s first turn'); } }

console.log(`t-r2131: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
