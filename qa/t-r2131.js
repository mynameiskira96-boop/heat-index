/* r2.13.1: the intimacy pass after the owner's day-204 Lab trail (r2.13.0). Zero model calls.
   node qa/t-r2131.js <engine.cjs> <page-script.js> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'), fs = require('fs'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const PAGE = fs.readFileSync(process.argv[3] || 'dist/page-script.js', 'utf8');
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 500) : ''); } };
const lab = (place = 'PL-FEST', women = ['airi', 'mio', 'akari']) => E.labState({ women, stage: 'deep', place, season: 'autumn', time: 'N', opening: 'invited' }, {});
const stage = (S, reply) => { S.scene.turn++; const P = E.parseReply(reply); E.repair(S, P); return E.stageTurn(S, P, 'scene', { choice: 'x' }); };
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
  const S = lab(); S.scene.heat = 2; const r = stage(S, reply).result; ok(!r.end && (r.dropped || []).some((x) => /only the player ends/.test(x)), 'U6 the writer cannot end a lab scene', [r.end, r.dropped]);
  const F = lab(); F.scene.heat = 2; F.scene.letRun = true; ok(stage(F, reply).result.end === 'scene', 'U6 after Finish it ends');
  const P = lab(); P.scene.heat = 2; for (const w of P.lab.women) P.scene.closed[w] = 'stop'; ok(stage(P, reply).result.end === 'scene', 'U6 after everyone stopped it ends'); }

/* U7 the recap: place voice, her sounds last turn, and what is still open tonight */
{ const S = lab(); S.scene.turn = 3; S.scene.acts = ['kiss', 'A', 'B', 'C']; S.log.push({ kind: 'scene', prose: '{akari:want} *around you* "Mm. Mm. Hnn."\n{akari:want} "Nn-- mmmh, haa, fuck."\n{mio:want} "Ah-- iku!"' });
  const t = E.thisTurn(S, S.lab.women, true);
  ok(/voice public: volume held, never the heat or the variety/.test(t), 'U7 the place line says held, not samey', t);
  ok(/Akari's sounds last turn: mm, hnn, nn, mmh, haa \(new shapes now\)/.test(t) && /Mio's sounds last turn: ah/.test(t), 'U7 sounds used last turn', t);
  ok(/not yet tonight: vaginal sex; rough \/ power; anal \(one option may lead there\)/.test(t), 'U7 what is still open tonight', t);
  const H = lab('PL-TAM-FLAT'); H.scene.turn = 1; H.scene.acts = ['kiss']; ok(/voice private: as loud as it goes/.test(E.thisTurn(H, H.lab.women, true)), 'U7 private place'); }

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
  ok(!/End the scene when it truly lands/.test(p) && /Only the player ends it \(Finish; never @END scene here\)/.test(p) && /\(the Scene Lab: only Finish\)/.test(p), 'U10 one rule for ending a lab scene');
  ok(/never words dropped as labels/.test(p) && /never says her card's description/.test(p) && /he talks too/.test(p), 'U10 real dirty talk, both ways');
  ok(/degradation she loves \(slut, whore/.test(p) && /she never scolds or refuses it/.test(p), 'U10 degradation open where rough play is');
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

console.log(`t-r2131: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
