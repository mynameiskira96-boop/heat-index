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

/* N1 the natural draft (trail call 2, refused in r3.2.1): she swaps numbers and texts him in the same turn; now kept, the number saved, her text in his phone */
{ const S = welcome(); ok(!E.hasContact(S, 'airi'), 'N1 before: no number');
  const st = stage(S, R(1)); ok(st.result.ok, 'N1 the natural draft is kept', st.result.fails);
  ok(E.commitTurn(S, st) && E.hasContact(S, 'airi'), 'N1 Airi\'s number is saved');
  ok(thread(S, 'airi').some((m) => m.f === 'airi' && /This is Airi/.test(m.t)), 'N1 her first text is in his phone', thread(S, 'airi'));
  ok((S.today.got || []).some((g) => g.k === 'num' && g.w === 'airi'), 'N1 today records the swap (for the diary)'); }

/* N2 the retry (trail call 3) handed the phone over in prose only: the prose is never read for it; with @NUMBER the swap is kept */
{ const S = welcome(); const st = stage(S, R(2)); ok(st.result.ok && E.commitTurn(S, st) && !E.hasContact(S, 'airi'), 'N2 prose alone never gives a number (no scraping)');
  const S2 = welcome(); const txt = R(2).replace('@STATE', '@NUMBER airi "Phone."\n@STATE'); const st2 = stage(S2, txt); ok(st2.result.ok && E.commitTurn(S2, st2) && E.hasContact(S2, 'airi'), 'N2 @NUMBER keeps the swap', st2.result);
  ok(!/number/i.test(S2.scene.state || ''), 'N2 the STATE note keeps no phone claim', S2.scene.state);
  const S3 = welcome(); const st3 = stage(S3, '{yash:happy} "Hi."\n\n===\n@HEAT 0\n@NUMBER mio "Hi."\n@TIME 2\n===\nMENU open'); E.commitTurn(S3, st3); ok(!E.hasContact(S3, 'mio') && st3.result.dropped.some((d) => /NUMBER needs her here/.test(d)), 'N2 @NUMBER for someone not here is refused', st3.result.dropped);
  const S4 = welcome(); const st4 = stage(S4, '{airi:happy} "Here."\n\n===\n@HEAT 0\n@MSG airi "Hello!"\n@NUMBER airi "Here."\n@TIME 2\n===\nMENU open'); ok(st4.result.ok && E.commitTurn(S4, st4) && E.hasContact(S4, 'airi'), 'N2 order does not matter: @NUMBER after the text still opens it first (two passes)', st4.result.fails); }

/* N3 the writer is told the phone fact in NOW (the heat profile drops PHONE, never NOW) and how to record a swap */
{ const S = welcome(); const p = P(E.buildPrompt(S, 'scene', { choice: '[Romance] Ask for her number' }));
  ok(/Phone: Yash does not have Airi's number yet; if they swap numbers on the page, add @NUMBER airi/.test(section(p, 'NOW')), 'N3 NOW carries her phone state', section(p, 'NOW').slice(-300));
  ok(/@NUMBER id "the line where they swap numbers"/.test(p), 'N3 the format lists @NUMBER');
  const hint = G.fixHints.find(([re]) => re.test('TEXT Yash has no number for airi')); ok(hint && /add @NUMBER airi/.test('TEXT Yash has no number for airi'.replace(hint[0], hint[1])), 'N3 a retry note asks to add the swap, not to delete the text'); }

/* T1 every option resolves to one handler before it is shown (trail call 6: "[Text] Write Airi…" {go:PL-GATE}) */
{ const S = welcome(); E.closeScene(S); S.clock.min = 1020; E.openHub(S);
  const hub = (t) => { const Pp = E.parseReply(t); const n = E.typeOptions(S, Pp, 'hub'); return { o: Pp.menu.opts, n }; };
  let r = hub(R(5)); ok(!r.o.some((o) => /Write Airi/.test(o.text)) && r.n.some((x) => /no number for airi/.test(x)), 'T1 no number: the text option is not offered', r.n);
  ok(r.o.every((o) => o.type === 'go' && o.go), 'T1 every other hub option is a go with a place', r.o.map((o) => [o.type, o.go]));
  S.knows['num:airi'] = ['yash', 'airi']; r = hub(R(5)); const tx = r.o.find((o) => /Write Airi/.test(o.text)); ok(tx && tx.type === 'phone' && tx.who === 'airi' && !tx.go, 'T1 with her number: the text option opens her chat, no place', tx);
  r = hub('A.\n===\n@HEAT 0\n===\nMENU hub\n1. [Text] Message Airi {phone:airi}\n2. [Slice] Stay here a while\n3. [Slice] Go nowhere {go:PL-NOWHERE}\n4. [Story] Something {ev:NOPE}'); ok(r.o[0].type === 'phone' && r.o[1].type === 'go' && r.o[1].go === S.scene.place && r.o.length === 3 && r.o[2].type === 'go', 'T1 {phone:id}; an untargeted hub option is "here"; an unknown place is dropped; an unknown event falls back', r.o.map((o) => [o.type, o.go, o.ev]));
  const S2 = welcome(); const Pp = E.parseReply(R(0)); E.typeOptions(S2, Pp, 'scene'); ok(Pp.menu.opts.every((o) => o.type === 'act'), 'T1 scene options continue the scene (act)', Pp.menu.opts.map((o) => o.type)); }

/* I1 the interlude (trail call 5 + the screenshot): her own place, her own frame, no Yash scene note, and no invented text from him */
{ const S = welcome(); const st = stage(S, R(2)); E.commitTurn(S, st); E.closeScene(S); S.clock.min = 736;
  const pp = E.povPlace(S, 'airi'); ok(pp.code && pp.code !== 'PL-GATE' && G.places[pp.code], 'I1 her place comes from her own day, not Yash\'s', pp);
  const p = P(E.buildPrompt(S, 'interlude', { who: 'airi' }));
  ok(/TODAY WITH YASH \(what really happened; nothing else did\): texts from Yash to her today: none/.test(p), 'I1 the committed facts with Yash are given');
  ok(/Voice: present tense, close on her/.test(p) && !/third person past/.test(p), 'I1 present tense, no novel voice');
  ok(!/WHERE THINGS STAND/.test(p) && !/VOICE \(visual novel, not a novel\)/.test(p), 'I1 no Yash scene note and no scene VOICE block (the two contradictions)');
  const Pp = E.parseReply(R(4)); const st2 = E.stageTurn(S, Pp, 'interlude', { who: 'airi' }); ok(st2.result.ok && !/phone buzzed/i.test(Pp.prose) && /No message yet/.test(Pp.prose), 'I1 the invented buzz is cut, "No message yet" stays', st2.result.dropped);
  ok(st2.result.dropped.some((d) => /interlude: 1 line/.test(d)), 'I1 the cut is noted', st2.result.dropped);
  const S2 = welcome(); E.chatThread(S2, 'airi').m.push({ d: 2, min: 735, f: 'yash', t: 'Hi, it\'s Yash' }); S2.knows['num:airi'] = ['yash', 'airi']; const P2 = E.parseReply(R(4)); E.stageTurn(S2, P2, 'interlude', { who: 'airi' }); ok(/phone buzzed/i.test(P2.prose), 'I1 a text he really sent may arrive'); }

/* M1 an event moves only where its data allows (A-04: to Economics 1) */
{ const S = welcome(1); const p = P(E.buildPrompt(S, 'scene', { choice: 'x' })); ok(/This scene may move to Economics Building 1 \(PL-ECON1\): when they get there, write @MOVE PL-ECON1/.test(p), 'M1 the writer is told the allowed move');
  const st = stage(S, '{airi:happy} "This way."\n\nYou walk the lane together.\n\n@MOVE PL-ECON1\n\n{airi:happy} "Economics 1. Told you."\n\n===\n@HEAT 0\n@TIME 6\n===\nMENU open');
  ok(st.result.ok && E.commitTurn(S, st) && S.scene.place === 'PL-ECON1', 'M1 @MOVE PL-ECON1 moves the scene', [st.result.fails, S.scene.place]);
  ok((st.result.placeMarks || []).length === 1 && st.result.placeMarks[0].line === 2, 'M1 the stage changes on the arrival line', st.result.placeMarks);
  const S2 = welcome(1); const st2 = stage(S2, 'You walk.\n\n===\n@HEAT 0\n@MOVE PL-LIB\n@TIME 6\n===\nMENU open'); E.commitTurn(S2, st2); ok(S2.scene.place === 'PL-GATE' && st2.result.dropped.some((d) => /MOVE not allowed here \(PL-LIB\)/.test(d)), 'M1 a move the event does not list is refused', st2.result.dropped); }

/* C1 the clock cliff (12:16 → 17:00): a scene ending with most of its slot left opens the hub now; a long jump is said in one line */
{ const S = welcome(); E.closeScene(S); S.eventsDone.push('A-03', 'A-04'); S.clock.min = 736; S.today.played = ['M', 'A']; const r = E.nextSlot(S);
  ok(r === 'hub' && S.clock.min === 736, 'C1 the afternoon stays playable: the hub opens at 12:16', [r, S.clock.min]);
  const T = welcome(); E.closeScene(T); T.eventsDone.push('A-03', 'A-04'); T.clock.min = 990; T.today.played = ['M', 'A']; const r2 = E.nextSlot(T);
  ok(r2 === 'hub' && T.clock.min === 1020 && !T.today.bridge, 'C1 near the end of a slot: on to the next (under an hour, no line)', [r2, T.clock.min, T.today.bridge]);
  const U = welcome(); E.closeScene(U); U.eventsDone.push('A-03', 'A-04'); U.clock.min = 900; U.today.hubWritten = true; U.today.played = ['M', 'A']; E.nextSlot(U);
  ok(/^15:00–17:00 · the rest of the afternoon/.test(U.today.bridge || ''), 'C1 a jump of an hour or more is said', U.today.bridge); }

/* V1 the data can't regress: the new validateGame rules are clean, and catch each class */
{ ok(JSON.stringify(E.validateGame()) === '[]', 'V1 validateGame clean', E.validateGame());
  const ev = G.events.find((e) => e.id === 'A-04'); const keep = [ev.moves, ev.brief];
  ev.moves = []; ok(E.validateGame().some((x) => /brief moves the scene without moves data A-04/.test(x)), 'V1 a brief that moves without data is caught');
  ev.moves = keep[0]; ev.brief = 'A thunderstorm. ' + keep[1]; ok(!E.validateGame().some((x) => /claims rain/.test(x)), 'V1 day 2 has fixed rain, so a storm word passes');
  const b = G.events.find((e) => e.id === 'B-12') || G.events.find((e) => !e.needs && e.to > e.from); const kb = b.brief; b.brief = 'A downpour. ' + kb; ok(E.validateGame().some((x) => /claims rain the sky may not have/.test(x)), 'V1 rain the sky may not have is caught', b.id); b.brief = kb; ev.brief = keep[1]; }

console.log(`t-r322: ${pass} passed, ${fail} failed`); if (fail) process.exitCode = 1;
