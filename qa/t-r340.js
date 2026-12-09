/* r3.4.0 M1 (Director → Performer, engine core), from the owner's day-1 r3.3.1 trail. Zero model calls.
   P promise verb: parsed, kept on the option, recorded by the engine only when the turn is kept · H a hosted invite (A-02R) is on the map,
   the agenda and the host's chat · K Raghav is never a stranger by text · C a chat memory may name the texter · M one memory a turn, three a scene.
   node qa/t-r340.js <engine.cjs> */
const path = require('path');
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const P = (x) => (typeof x === 'string' ? x : x.prompt);
const stage = (S, text, opt = { choice: 'x' }) => { const Pp = E.parseReply(text); E.repair(S, Pp); const st = E.stageTurn(S, Pp, 'scene', opt); return Object.assign(st, { P: Pp }); };
const room = () => { const S = E.fresh(1); E.bondInit(S); S.seed = 'r340'; S.clock.day = 1; S.clock.min = 1050; E.openScene(S, { place: 'PL-RES-304' }); S.scene.here = ['yash']; S.scene.turn = 2; return S; };
const CALL = '{mummy:tender} "Go. Bye, beta."\n{yash:neutral} "Bye, Mummy."\n===\n@HEAT 0\n@STATE "Yash alone in 304."\n@TIME 4\n===\nMENU fork\n1. [Heart] Tell Mummy you\'ll call Papa tomorrow {promise:mummy|call Papa tomorrow, keep it light} (warm)\n2. [Slice] Hang up and cook {go:PL-RES-KITCH} (warm)\n3. [Wit] Joke about the almirah {say} (tease)';

/* P promise verb */
{ const Pp = E.parseReply(CALL); const o = Pp.menu.opts[0];
  ok(o.promise && o.promise.who === 'mummy' && /call Papa tomorrow/.test(o.promise.what), 'P1 {promise:id|what} is read onto the option', o);
  ok(!/\{/.test(o.text) && !/\{/.test(Pp.menu.opts[2].text), 'P2 no brace tag is ever shown on a button', Pp.menu.opts.map((x) => x.text));
  const S = room(); const notes = E.typeOptions(S, Pp, 'fork'); ok(Pp.menu.opts[0].promise && !notes.some((n) => /promise/.test(n)), 'P3 a promise to family is valid', notes);
  const Bad = E.parseReply(CALL.replace('{promise:mummy|', '{promise:nobody|')); E.typeOptions(room(), Bad, 'fork'); ok(!Bad.menu.opts[0].promise && Bad.menu.opts.length === 3, 'P4 a promise to an unknown id drops only the tag, the option stays', Bad.menu.opts[0]); }
{ const S = room(); const before = S.mem.length;
  const st = stage(S, '{mummy:happy} "Good. Tomorrow then."\n===\n@HEAT 0\n@TIME 3\n===\nMENU open', { choice: 'Tell Mummy you\'ll call Papa tomorrow', promise: { who: 'mummy', what: 'call Papa tomorrow, keep it light' } });
  ok(st.result.ok, 'P5 the turn is kept', st.result.fails); ok(S.mem.length === before, 'P6 nothing is recorded before the turn is committed');
  E.commitTurn(S, st); const m = S.mem.find((x) => x.kind === 'promise' && x.engine);
  ok(m && /Mummy: call Papa tomorrow/.test(m.text) && m.thread === 'open' && m.who.includes(G.chat.family), 'P7 the tap is the fact: an open promise the family chat knows', m);
  ok(S.scene.moves.some((x) => /Promise to Mummy/.test(x)), 'P8 the page shows the promise as a move', S.scene.moves);
  const st2 = stage(S, '{yash:neutral} "Right."\n===\n@HEAT 0\n@TIME 2\n===\nMENU open', { choice: 'again', promise: { who: 'mummy', what: 'call Papa tomorrow, keep it light' } }); E.commitTurn(S, st2);
  ok(S.mem.filter((x) => x.kind === 'promise' && x.engine).length === 1, 'P9 the same open promise is kept once'); }

/* H hosted invite: A-02R */
{ const S = room(); S.clock.min = 1050; const evs = E.mapEvents(S).map((e) => e.id);
  ok(evs.includes('A-02R'), 'H1 Raghav\'s dinner is on the map on day 1 evening', evs);
  ok(E.agenda(S, 1).some((it) => it.kind === 'event' && it.id === 'A-02R'), 'H2 and in the day\'s agenda');
  S.eventsDone.push('A-02R'); ok(!E.mapEvents(S).some((e) => e.id === 'A-02R'), 'H3 gone once played');
  const S2 = room(); S2.clock.day = 2; S2.clock.min = 600; ok(!E.mapEvents(S2).some((e) => e.id === 'A-02R'), 'H4 gone once its window closes');
  ok(G.events.filter((e) => e.host).every((e) => G.chars[e.host] && e.hook), 'H5 every host is a known person and every hosted event has a hook'); }

/* K known from start, C chat memory naming the texter */
{ const S = room(); S.clock.min = 1154; S.rap.raghav = S.rap.raghav ?? 0; S.knows['num:raghav'] = ['yash', 'raghav']; E.chatThread(S, 'raghav').m.push({ d: 1, min: 1154, f: 'yash', t: 'We are going now?' });
  const p = P(E.chatPrompt(S, 'raghav', 'reply'));
  ok(/since before Japan/.test(p), 'K1 Raghav knows Yash from before Japan', (p.match(/YOU ARE TEXTING AS:[^\n]*/) || [''])[0]);
  ok(/Delhi Darbar[^\n]*he set this up/.test(p), 'K2 his own dinner is in what he knows', (p.match(/WHAT SHE KNOWS[\s\S]{0,400}/) || [''])[0]);
  ok(!/only what is in this chat/.test(p), 'K3 not "only what is in this chat"');
  const r = E.applyChat(S, 'raghav', E.parseChat ? E.parseChat('seven. delhi darbar. don\'t be late\n===\n@MEM "Raghav said seven at Delhi Darbar."\n@MOOD neutral\n===\nQUICK\n1. On my way.\n2. Five minutes.\n3. Coming.') : null);
  if (r && r.notes) ok(!r.notes.some((n) => /not on this page/.test(n)), 'C1 a chat memory naming the texter is kept', r.notes); }

/* M memory budget */
{ const S = room(); S.scene.here = ['yash', 'raghav']; S.rap.raghav = 1;
  const mem = (q) => '{raghav:neutral} "Fine."\n===\n@HEAT 0\n@MEM who=yash,raghav kind=moment "' + q + '"\n@TIME 2\n===\nMENU open';
  const go = (q) => { const st = stage(S, mem(q)); E.commitTurn(S, st); S.scene.turn++; return st.result.dropped; };
  go('Raghav paid for dinner and refused to discuss it.'); const d2 = go('Raghav asked whether Yash read the lease back.');
  ok(S.mem.filter((m) => !m.engine).length === 2, 'M1 a second memory in a later turn of the same scene is kept', d2);
  const st = stage(S, mem('Raghav admitted he hates the fluorescent lights.').replace('MENU open', 'MENU open').replace('@TIME 2', '@MEM who=yash,raghav kind=moment "Raghav keeps a spare key under the mat."\n@TIME 2')); E.commitTurn(S, st);
  ok(S.mem.filter((m) => !m.engine).length === 3 && st.result.dropped.some((x) => /one memory a turn/.test(x)), 'M2 one a turn', st.result.dropped); S.scene.turn++;
  const d4 = go('Raghav said his thesis is due in June.'); ok(S.mem.filter((m) => !m.engine).length === 3 && d4.some((x) => /three a scene/.test(x)), 'M3 three a scene', d4); }

/* the contract */
{ const S = room(); const p = P(E.buildPrompt ? E.buildPrompt(S, 'scene', { choice: 'x' }) : '');
  if (p) { ok(/\{promise:id\|/.test(p), 'X1 the writer is told the promise verb'); ok(!/No laugh in the last three/.test(p), 'X2 the laugh note is gone'); ok(/at most one a turn/.test(p), 'X3 MEM says one a turn'); } }

console.log(`t-r340: ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
