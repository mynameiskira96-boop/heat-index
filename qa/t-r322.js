/* r3.2.2: the systemic pass from the owner's day-2 trail (qa/fixtures/trail-day2-r321.json, prompts removed). Zero model calls.
   node qa/t-r322.js <engine.cjs> */
const path = require('path');
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key() {}, length: 0 };
const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
const trail = require(path.resolve(__dirname, 'fixtures/trail-day2-r321.json'));
let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const P = (x) => (typeof x === 'string' ? x : x.prompt);
const section = (p, name) => (p.split(/\n\n+/).find((b) => b.startsWith(name)) || '');
const R = (i) => trail.entries[i].reply;
const stage = (S, text, kind = 'scene', opt = { choice: 'x' }) => { const Pp = E.parseReply(text); E.repair(S, Pp); const st = E.stageTurn(S, Pp, kind, opt); return Object.assign(st, { P: Pp }); };
const welcome = (turn = 2) => { const S = E.fresh(1); E.bondInit(S); S.seed = 't322'; S.clock.day = 2; S.clock.min = 731; E.openScene(S, { event: 'A-04' }); S.rel.airi.met = true; E.bondInit(S); S.scene.turn = turn; return S; };
const thread = (S, id) => (E.threadsOf(S)[id] || { m: [] }).m;

/* N1 r5.0: his number is the page's rule (her trust, or her story), never the writer's */
{ const S = welcome(); ok(E.hasContact(S, 'airi'), 'N1 Airi starts at trust 1: meeting her gives him her number (G.chat.contact)');
  const st = stage(S, R(1)); ok(st.result.ok && E.commitTurn(S, st), 'N1 the trail\'s natural draft (she texts him) is kept', st.result.fails);
  const M = E.fresh(1); E.bondInit(M); M.clock.day = 9; M.clock.min = 900; M.rel.mio.met = true; E.openScene(M, { place: 'PL-TAM-CAFE' }); M.scene.here = ['mio']; M.scene.open = true;
  ok(!E.hasContact(M, 'mio'), 'N1 Mio at trust 0: no number');
  const sm = stage(M, '{mio:neutral} "Fine."\n\n>> mio: here\n\n===\n@HEAT 0\n@NUMBER mio "Fine."'); ok(!sm.result.ok && sm.result.fails.some((f) => /^TEXT Yash has no number for mio/.test(f)) && !E.hasContact(M, 'mio'), 'N1 her text before the number is refused; @NUMBER is not read', sm.result.fails);
  M.rel.mio.T = 1; ok(E.hasContact(M, 'mio'), 'N1 at trust 1 the number is his');
  ok(G.romance.every((w) => G.chat.contact[w] && G.chat.contact[w].T >= 1), 'N1 every woman has a trust rule for her number'); }

/* N2 the writer is told the phone fact, and the retry note asks for no text yet */
{ const S = welcome(); S.rel.airi.T = 0; const p = P(E.buildPrompt(S, 'scene', { choice: '[Romance] Ask for her number' }));
  ok(/Yash does not have Airi's number yet: no texts between them\./.test(section(p, 'STATE')), 'N2 STATE carries her phone state', section(p, 'STATE').slice(-300));
  ok(!/@NUMBER/.test(p), 'N2 the format has no @NUMBER');
  const hint = G.fixHints.find(([re]) => re.test('TEXT Yash has no number for airi')); ok(hint && /no text between them/.test('TEXT Yash has no number for airi'.replace(hint[0], hint[1])), 'N2 the retry note says there is no text between them yet'); }

/* T1 r5.0: an option is plain text: a place or phone code the writer adds is stripped, never followed */
{ const Pp = E.parseReply('{airi:happy} "Hi."\n\n===\n@HEAT 0\n===\n1. [Text] Write Airi a note {phone:airi}\n2. [Slice] Head to class {go:PL-ECON1}');
  ok(Pp.menu.opts.length === 2 && Pp.menu.opts.every((o) => !/\{/.test(o.text) && Object.keys(o).join() === 'tag,text'), 'T1 options carry only their tag and text', Pp.menu.opts); }

/* M1 r5.0: the place moves only by a beat's at (data); a writer's @MOVE is not read */
{ const ev = G.events.find((e) => e.id === 'A-04'); const keep = ev.beats[2]; ev.beats[2] = { t: keep, at: 'PL-ECON1' };
  const S = welcome(1); S.scene.beat = 1; const st = stage(S, '{airi:happy} "This way."\n\n@MOVE PL-LIB\n\n===\n@HEAT 0', 'scene');
  ok(st.result.ok && E.commitTurn(S, st) && S.scene.place === 'PL-ECON1', 'M1 the next beat\'s at moves the scene between turns; @MOVE ignored', [st.result.fails, S.scene.place]);
  ev.beats[2] = keep; }

/* C1 the clock cliff (12:16 → 17:00): a scene ending with most of its slot left opens the hub now; a long jump is said in one line */
{ const S = welcome(); E.closeScene(S); S.eventsDone.push('A-03', 'A-04'); S.clock.min = 736; S.today.played = ['M', 'A']; const r = E.nextSlot(S);
  ok(r === 'free' && S.clock.min === 736, 'C1 the afternoon stays playable: free time opens at 12:16', [r, S.clock.min]);
  const T = welcome(); E.closeScene(T); T.eventsDone.push('A-03', 'A-04'); T.clock.min = 990; T.today.played = ['M', 'A']; const r2 = E.nextSlot(T);
  ok(r2 === 'free' && T.clock.min === 1020 && !T.today.bridge, 'C1 near the end of a slot: on to the next (under an hour, no line)', [r2, T.clock.min, T.today.bridge]);
  const U = welcome(); E.closeScene(U); U.eventsDone.push('A-03', 'A-04'); U.clock.min = 900; U.today.freeOpen = true; U.today.played = ['M', 'A']; E.nextSlot(U);
  ok(/^15:00–17:00 · the rest of the afternoon/.test(U.today.bridge || ''), 'C1 a jump of an hour or more is said', U.today.bridge); }

/* V1 the data can't regress: validateGame is clean, and catches each class of beat mistake */
{ ok(JSON.stringify(E.validateGame()) === '[]', 'V1 validateGame clean', E.validateGame());
  const ev = G.events.find((e) => e.id === 'A-04'); const keep = JSON.stringify(ev.beats); const back = () => { ev.beats = JSON.parse(keep); };
  ev.beats[0] = 'They walk to Economics 1.'; ok(E.validateGame().some((x) => /beat moves the scene without at A-04 1/.test(x)), 'V1 a beat that moves without at is caught'); back();
  ev.beats.push({ t: 'x', decide: true }); ok(E.validateGame().some((x) => /exactly one decide beat A-04/.test(x)), 'V1 two decide beats are caught'); back();
  ev.beats[1] = { t: ev.beats[1].t, enter: ['airi'], decide: true }; ok(E.validateGame().some((x) => /already here A-04 airi/.test(x)), 'V1 bringing in someone already here is caught'); back();
  ev.beats[2] = { t: ev.beats[2], exit: ['mio'] }; ok(E.validateGame().some((x) => /sends away someone not here A-04 mio/.test(x)), 'V1 sending away someone not here is caught'); back();
  ev.beats.pop(); ok(E.validateGame().some((x) => /decide beat cannot be the last A-04/.test(x)), 'V1 a decision with no beat after it is caught'); back();
  ev.beats[0] = 'Write @END scene.'; ok(E.validateGame().some((x) => /beat names the format A-04/.test(x)), 'V1 a beat that names the format is caught'); back();
  const b = G.events.find((e) => e.id === 'B-12'); const kb = b.brief; b.brief = 'A downpour. ' + kb; ok(E.validateGame().some((x) => /claims rain the sky may not have/.test(x)), 'V1 rain the sky may not have is caught', b.id); b.brief = kb;
  ok(JSON.stringify(E.validateGame()) === '[]', 'V1 clean again after the probes'); }

/* K1 the cast cards (commit 2): behaviour, rhythm and taboo; nothing quotable left from the profile; the look goes only on a scene's first turn */
{ const bad = /chosen on purpose|quiet and exact|romantic without being naive|never by default/i;
  for (const id of G.romance) { const c = G.chars[id]; ok(c.talk && !c.samples && c.never && c.fear && c.fear.tell, 'K1 ' + id + ': how she talks, no sample lines (r3.3.0), what she never does, her tell'); ok(!bad.test([c.card, c.core, c.talk, c.fear.text].join(' ')), 'K1 ' + id + ': no profile phrases to quote'); }
  ok(!/funnier when nervous|blurts, never composes/.test(G.chars.yash.card) && /three rails/.test(G.chars.yash.card), 'K1 Yash: three rails, no trait list');
  const S = welcome(0); let p = P(E.buildPrompt(S, 'scene', { choice: 'x' })); ok(/Airi Takahashi[^\n]*Look: 160 cm/.test(p) && /Yash:[^\n]*Look: 178 cm/.test(p), 'K1 turn 0: her look and his');
  ok(/HOW SHE TALKS: Long quick sentences/.test(p) && !/Her rhythm/.test(p) && /She never: neat one-liners/.test(p), 'K1 the card carries how she talks, no sample lines');
  ok(/Fear \([^)]*never said aloud\): [^;]*; touched, she gets more polite than the moment needs/.test(p), 'K1 her fear is a behaviour with a taboo');
  S.scene.turn = 1; p = P(E.buildPrompt(S, 'scene', { choice: 'x' })); ok(!/Look: 160 cm/.test(p) && !/Look: 178 cm/.test(p), 'K1 turn 1+: no look (it was recycled as decoration)');
  const st = stage(welcome(), R(2)); ok(st.result.ok, 'K1 an echo never fails a turn (telemetry only)'); }

/* P1 the modes no longer contradict each other; the anti-AI rule and the pacing */
{ const S = welcome(1); const p = P(E.buildPrompt(S, 'scene', { choice: 'x' }));
  ok(/his ~ thoughts are first person/.test(section(p, 'NOW')) && /6–12 script lines of quick back-and-forth/.test(section(p, 'NOW')), 'P1 thoughts first person (NOW said "you"); 6–12 lines');
  ok(/VOICE: Talk like people/.test(p) && /never explained/.test(p) && /Vary the shape/.test(p) && !/no ledger words|at most one small image/i.test(p), 'P1 the anti-AI rule (VOICE: one rule against the same shape every turn)');
  ok(!/@CHRONICLE/.test(p) && !/@MEM/.test(p), 'P1 r5.0: no diary or memory line for the writer (both are the page\'s)'); }

/* D1 the diary is the engine's: built from what the page committed, never stitched quotes */
{ const S = welcome(1); S.today.got = [{ k: 'met', w: 'airi' }]; const st = stage(S, R(1)); E.commitTurn(S, st); E.closeScene(S);
  const d = E.diaryLine(S); ok(/^Met Airi\./.test(d) && /The Welcome Desk \(Akamon gate\) with Airi/.test(d) && !/"/.test(d), 'D1 diary from facts, in the order they happened', d);
  const S2 = welcome(); const st2 = stage(S2, '{airi:happy} "Bye."\n\n===\n@HEAT 0\n@CHRONICLE "Bye."\n@END day\n===\nMENU open'); E.commitTurn(S2, st2); ok(!S2.chronicle.some((c) => c.line === 'Bye.'), 'D1 a scene\'s @CHRONICLE writes no diary'); }

/* D2 r5.0: memory is the page's: a writer's @MEM changes nothing */
{ const S = welcome(); const n = S.mem.length; const st = stage(S, '{airi:happy} "Text me first."\n\n===\n@HEAT 0\n@MEM who=yash,airi kind=promise "Yash promised to text Airi today"');
  ok(st.result.ok && E.commitTurn(S, st) && S.mem.length === n, 'D2 @MEM is not read', S.mem); }

console.log(`t-r322: ${pass} passed, ${fail} failed`); if (fail) process.exitCode = 1;
