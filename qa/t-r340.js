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


/* ---------- M2 the Director ---------- */
const sceneAt = (who, o = {}) => { const S = E.fresh(1); E.bondInit(S); S.seed = o.seed || 'r340'; S.clock.day = o.day || 9; S.clock.min = o.min || 900; for (const w of who) { S.rel[w].met = true; if (o.bond != null) { S.rel[w].bond = o.bond; E.syncRel ? E.syncRel(S, w) : 0; } } E.openScene(S, { place: o.place || 'PL-LIB' }); S.scene.here = ['yash', ...who]; S.scene.turn = o.turn || 0; if (o.burn) S.set.burn = o.burn; return S; };
const sect = (p, name) => (p.split(name)[1] || '').split('\n\n')[0];
/* D1 a family call: three turns, Mummy's side of the day, no REST or PACE */
{ const S = room(); S.scene.turn = 0; const p = P(E.buildPrompt(S, 'scene', { choice: '[Heart] Call home and tell Mummy what you ate' }));
  const b = sect(p, 'BEAT (');
  ok(/Turn 1 of about 3/.test(b), 'D1 a call home is budgeted at three turns', b.slice(0, 200));
  ok(/Mummy \(on the call\): /.test(b), 'D1 Mummy brings today\'s facet', b);
  ok(!/REST THESE|PACE \(/.test(p), 'D1 REST THESE and PACE are gone');
  const S3 = room(); S3.scene.turn = 2; ok(/This is the last turn/.test(sect(P(E.buildPrompt(S3, 'scene', { choice: 'Call Mummy' })), 'BEAT (')), 'D1 turn three is told to land it'); }
/* D2 facets: stable within a day, rotate across days, every side person has some */
{ const S = room(); const a = E.facetOf(S, 'mummy'), b = E.facetOf(S, 'mummy'); S.clock.day = 2; const c = E.facetOf(S, 'mummy');
  ok(a && a === b && a !== c, 'D2 the facet holds for the day and changes the next', [a, c]);
  const seen = new Set(); for (let d = 1; d <= 8; d++) { S.clock.day = d; seen.add(E.facetOf(S, 'raghav')); } ok(seen.size === G.facets.raghav.length, 'D2 every facet comes round within a week or so', seen.size);
  ok(Object.keys(G.facets).every((id) => G.chars[id] || G.kin[id]), 'D2 every facet belongs to a known person'); }
/* D3 wants for the women, by closeness */
{ const S = sceneAt(['mio'], { bond: 20 }); const w = E.wantOf(S, 'mio'); ok(G.wants.mio[0].includes(w), 'D3 a new acquaintance wants something early', w);
  const S2 = sceneAt(['mio'], { bond: 60 }); ok(G.wants.mio[1].includes(E.wantOf(S2, 'mio')), 'D3 a close one wants something closer');
  ok(G.romance.every((id) => G.wants[id] && G.wants[id][0].length && G.wants[id][1].length && G.initiative[id]), 'D3 all six have wants and an initiative style');
  ok(/Mio wants /.test(sect(P(E.buildPrompt(S2, 'scene', { choice: 'x' })), 'BEAT (')), 'D3 her want is in BEAT'); }
/* D4 her move: the engine decides, never past her will or the safety core */
{ let fired = 0; for (let t = 0; t < 6; t++) { const S = sceneAt(['mio'], { bond: 60, turn: t }); if (E.herMove(S, 'mio')) fired++; } ok(fired >= 1 && fired <= 4, 'D4 a close woman makes the move on some turns, not all', fired);
  const at = (f) => { const S = sceneAt(['mio'], { bond: 60, turn: 1 }); f(S); let any = false; for (let t = 0; t < 6; t++) { S.scene.turn = t; if (E.herMove(S, 'mio')) any = true; } return any; };
  ok(!at((S) => { S.scene.closed.mio = 'stop'; }), 'D4 never after her stop');
  ok(!at((S) => { S.today.drinks.mio = 3; }), 'D4 never when she has been drinking');
  ok(!at((S) => { S.set.burn = 'Slow'; }), 'D4 never on Slow burn');
  ok(!at((S) => { S.rel.mio.bond = 10; E.syncRel(S, 'mio'); }), 'D4 never before desire is there');
  ok(!at((S) => { S.scene.here.push('rin'); }), 'D4 never with a child near');
  { const S = sceneAt(['mio'], { bond: 60, turn: 1, burn: 'Hot' }); S.scene.here.push('koji'); let line = ''; for (let t = 0; t < 6 && !line; t++) { S.scene.turn = t; const b = sect(P(E.buildPrompt(S, 'scene', { choice: 'x' })), 'BEAT ('); line = (b.match(/Mio MAKES THE MOVE[^\n]*/) || [''])[0]; }
    ok(/only what nobody else sees/.test(line) && /gate line/.test(line), 'D4 with others there: only what nobody sees, and the gate decides how far', line); } }
/* D5 the engine hub: no model call, only facts */
{ const S = room(); S.clock.min = 1037; E.openHub(S); const h = E.hubScript(S); const Pp = E.parseReply(h); E.repair(S, Pp);
  ok(E.buildPrompt(S, 'hub', {}).local, 'D5 a hub has no prompt');
  ok(Pp.menu.kind === 'hub' && Pp.menu.opts.length >= 3 && Pp.menu.opts.length <= 6, 'D5 three to six options', Pp.menu.opts.length);
  ok(/A-02R/.test(h) && /Still ahead today: 7:00 p\.m\.: Raghav/.test(h), 'D5 the dinner leads, and the day ahead is said', h);
  ok(!/\[Heat\]|\{yash|\{raghav/.test(h), 'D5 nobody speaks and nothing charged is offered');
  const st = E.stageTurn(S, Pp, 'hub', { choice: 'open the hub' }); ok(st.result.ok, 'D5 the hub passes every check', st.result.fails);
  const S2 = room(); S2.clock.day = 9; S2.clock.min = 800; S2.rel.mio.met = true; S2.knows['num:mio'] = ['yash', 'mio']; E.openHub(S2); const h2 = E.hubScript(S2);
  ok(/Find Mio at|Message Mio/.test(h2), 'D5 a met woman is findable or textable from the hub', h2); }
/* D6 phone: side people bring their day */
{ const S = room(); S.knows['num:raghav'] = ['yash', 'raghav']; E.chatThread(S, 'raghav').m.push({ d: 1, min: 1154, f: 'yash', t: 'hey' });
  ok(/ON THEIR MIND TODAY[^\n]*/.test(P(E.chatPrompt(S, 'raghav', 'reply'))), 'D6 Raghav\'s texts carry today\'s facet'); }

console.log(`t-r340: ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
