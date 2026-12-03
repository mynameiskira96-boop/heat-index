/* r3.2.1: root-cause fixes from the owner's day-1 trail (qa/fixtures/trail-day1-r320.json). Zero model calls.
   node qa/t-r321.js <engine.cjs> */
const path = require('path');
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key() {}, length: 0 };
const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
const trail = require(path.resolve(__dirname, 'fixtures/trail-day1-r320.json'));
let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const P = (x) => (typeof x === 'string' ? x : x.prompt);
const section = (p, name) => (p.split(/\n\n+/).find((b) => b.startsWith(name)) || '');
const reply = (log) => trail.entries.find((e) => e.cut.log === log).reply;
const stage = (S, text, kind = 'scene', react) => { const Pp = E.parseReply(react ? E.dropEcho(text, react) : text); E.repair(S, Pp); const st = E.stageTurn(S, Pp, kind, { choice: 'x' }); return Object.assign(st, { P: Pp }); };
const day1 = (min) => { const S = E.fresh(1); E.bondInit(S); S.seed = 't321'; S.clock.day = 1; S.clock.min = min; return S; };

/* R1 the roster follows the event's own data: the man leaves with the opening; Raghav may come in */
{ const S = day1(720); E.openScene(S, { event: 'A-01' });
  ok(S.scene.here.includes('kanzaki') && !S.scene.here.includes('raghav'), 'R1 A-01 opens with the man, without Raghav', S.scene.here);
  const p0 = P(E.buildPrompt(S, 'scene', { choice: 'begin the scene' })); const sit0 = section(p0, 'SITUATION');
  ok(/leaving during this turn, as the brief says: a courteous man/.test(sit0), 'R1 opening turn: the writer is told the man leaves now', sit0.slice(0, 400));
  ok(/due to arrive[^:]*: Raghav/.test(sit0), 'R1 Raghav is due to arrive', sit0.slice(0, 400));
  ok(/Raghav Mehra[^\n]*not here yet: arrives as the brief says/.test(section(p0, 'OTHERS PRESENT')), 'R1 Raghav\'s card is ready before he arrives');
  ok(!/Kanzaki/i.test(p0), 'R1 the man is never named in the prompt');
  const st = stage(S, '{genda:neutral} "Verma-san. Sign here."\n\nThe man nods to you and leaves.\n\n===\n@HEAT 0\n@STATE "Lobby: Genda, Ihara; the man has gone."\n@TIME 4\n===\nMENU beat\n1. [Slice] Sign the lease (easy)\n  > {yash:neutral} "Okay." / {genda:neutral} "Here."\n2. [Heart] Ask Genda how he is (gentle)\n  > {yash:tender} "Are you okay?" / {genda:upset} "Sign."');
  ok(st.result.ok && E.commitTurn(S, st), 'R1 opening turn kept', st.result.fails);
  ok(!S.scene.here.includes('kanzaki'), 'R1 after the opening the man is gone from the roster', S.scene.here);
  S.scene.turn = 1; const p1 = P(E.buildPrompt(S, 'scene', { choice: '[Slice] Sign the lease' })); const sit1 = section(p1, 'SITUATION');
  ok(/here now: Genda, Ihara and Yash/.test(sit1) && !/courteous man/.test(section(p1, 'OTHERS PRESENT')), 'R1 turn 2: the man is not "here now" and has no card (the trail replayed him at turn 4)', sit1.slice(0, 300));
  ok(/EVENT A-01 "Rules Are Rules" \(its opening has played/.test(p1), 'R1 after the opening the brief says it has played');
  ok(!/EVENT A-01 "Rules Are Rules" \(its opening/.test(p0), 'R1 the opening turn reads the brief plainly');
  S.scene.turn = 2; const st2 = stage(S, 'A knock at the glass door.\n\n{raghav:neutral} *in the doorway, a folder under his arm* "Verma. Welcome. I\'ll take you to eat tonight."\n\n{yash:happy} "Raghav bhai!"\n\n===\n@HEAT 0\n@STATE "Lobby: Raghav at the door."\n@TIME 3\n===\nMENU open');
  ok(st2.result.ok && E.commitTurn(S, st2), 'R1 Raghav\'s turn kept', st2.result.fails);
  ok(S.scene.here.includes('raghav'), 'R1 Raghav joins once he speaks', S.scene.here);
  ok(/Verma\. Welcome/.test(st2.P.prose), 'R1 his line stays on the page (it was taken out before)'); }

/* R2 nobody else gets in: a cast member the event does not name is still cut */
{ const S = day1(720); E.openScene(S, { event: 'A-01' }); S.scene.turn = 1;
  const Pp = E.parseReply('{hiro:shy} "Hello?"\n\n{genda:neutral} "Sign."\n\n===\n@HEAT 0\n@TIME 2\n===\nMENU open'); const cut = E.rosterTrim(S, Pp, 'scene');
  ok(cut.length === 1 && !/hiro/.test(Pp.prose), 'R2 Hiro (not in this event) is still taken out', cut); }

/* R3 every event's brief agrees with its roster (the data class behind R1) */
{ const verbs = /\b(knocks|arrives|arrive|walks in|comes in|turns up|shows up|bursts in|drops by)\b/i; const bad = [];
  for (const ev of G.events) { const cast = new Set([...(ev.who || []), ...(ev.arrives || []), ev.enters].filter(Boolean));
    for (const id of Object.keys(G.chars)) { if (id === 'yash') continue; const nm = G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr|Det|Sgt)\.? /, '').split(' ')[0]; if (nm.length < 3) continue;
      for (const sent of (ev.brief || '').split(/[.;]/)) { const at = sent.search(new RegExp('\\b' + nm + '\\b')); if (at < 0) continue; const after = sent.slice(at, at + nm.length + 40); if (verbs.test(after) && !cast.has(id)) bad.push(ev.id + ':' + id); } }
    for (const id of ev.arrives || []) if ((ev.who || []).includes(id)) bad.push(ev.id + ':' + id + ' both here and arriving');
    for (const id of ev.leaves || []) if (!(ev.who || []).includes(id)) bad.push(ev.id + ':' + id + ' leaves but never here'); }
  ok(!bad.length, 'R3 no brief has someone arrive who is not in its cast', bad);
  for (const [id, a] of [['A-01', 'raghav'], ['B-13', 'genda'], ['B-17', 'hayase'], ['S-HIRO', 'natsu']]) { const ev = G.events.find((e) => e.id === id); ok((ev.arrives || []).includes(a) && !(ev.who || []).includes(a), 'R3 ' + id + ': ' + a + ' arrives, not here from the start'); } }

/* R4 the echo of the lines already on screen is removed wherever it starts (trail log 5, log 7) */
{ const t5 = reply(5); const out5 = E.dropEcho(t5, ['{yash:tease} "After this, can I carry something for you? Boxes? Clipboard?"', '{genda:upset} "The clipboard stays with me."']);
  ok(!/The clipboard stays with me/.test(out5.split('\n').slice(0, 2).join('\n')) && /A flashlight/.test(out5), 'R4 log 5: Genda\'s repeated line is gone, the rest stays');
  const t7 = reply(7); const out7 = E.dropEcho(t7, ['{yash:neutral} *low, at the stair rail* "Ihara-san, sorry. That man..."', '{ihara:neutral} "Carton first, Verma-san."']);
  const first = out7.split('\n').find((l) => l.trim());
  ok(/^\{ihara:neutral\} \*sets the letter down[^*]*\* "Then questions\."$/.test(first), 'R4 log 7: "Carton first, Verma-san." is not said twice; "Then questions." stays', first);
  ok(E.dropEcho('{genda:neutral} "Fine."', ['{yash:neutral} "Okay."']) === '{genda:neutral} "Fine."', 'R4 a reply that does not echo is untouched'); }

/* R5 a quote inside a machine line's text no longer cuts it */
{ const Pp = E.parseReply('{yash:neutral} "Reply when you see this. Not "later", now."\n\n===\n@HEAT 0\n@MEM who=yash "Reply when you see this. Not "later", now."\n@TIME 2\n===\nMENU open');
  const mem = Pp.lines.find((l) => l.tag === 'MEM'); const q = (mem.args.find((a) => typeof a === 'object') || {}).q;
  ok(q === 'Reply when you see this. Not "later", now.', 'R5 the whole text is read', q);
  const P2 = E.parseReply('x\n\n===\n@MEM who=yash,ihara "A man who comes to see the manager." kind=concern\n===\nMENU open'); const m2 = P2.lines[0].args;
  ok(m2.includes('kind=concern') && m2.some((a) => a.q === 'A man who comes to see the manager.'), 'R5 an argument after the quote still reads', m2); }

/* R6 the call home keeps its promise (trail log 12): the open thread closes; the family's next lines survive */
{ const S = day1(1020); S.mem.push({ id: 'm2', d: 1, scene: 1, text: 'I will call tonight, promise.', who: ['yash'], thread: 'open', kind: 'promise' });
  E.openScene(S, { place: 'PL-RES-304' }); const st = stage(S, reply(12));
  ok(st.result.ok && E.commitTurn(S, st), 'R6 the call turn is kept', st.result.fails);
  ok(S.mem.find((m) => m.id === 'm2').thread === 'closed', 'R6 "I will call tonight" closes once he has called', st.result.dropped);
  const opts = st.P.menu.opts; ok(opts.length === 3 && opts.every((o) => o.react && o.react.length === 2), 'R6 the three next-line previews on the call are kept (all three were dropped)', opts.map((o) => o.react));
  ok(/^\{dadi:happy\} "Hmm\. Show me properly\."/.test(((opts[0] || {}).react || [])[1]), 'R6 "{npc} Dadi |" is read as Dadi', opts[0].react);
  const S2 = day1(1020); S2.mem.push({ id: 'm9', d: 1, scene: 1, text: 'I will call tonight, promise.', who: ['yash'], thread: 'open', kind: 'promise' }); E.openScene(S2, { place: 'PL-RES-304' });
  const st3 = stage(S2, 'You look at the phone.\n\n{yash:think} "Later. After a nap."\n\n===\n@HEAT 0\n@MEM who=yash thread=close:m9 "Later. After a nap."\n@TIME 2\n===\nMENU open'); E.commitTurn(S2, st3);
  ok(S2.mem.find((m) => m.id === 'm9').thread === 'open', 'R6 his line that does not name the promise does not close it'); }

/* R7 a memory that is part of one already kept today is not kept twice (trail: "Do not copy them.") */
{ const S = day1(740); E.openScene(S, { event: 'A-01' }); S.scene.turn = 3; S.scene.here = ['genda', 'ihara'];
  S.mem.push({ id: 'm3', d: 1, scene: S.scene.n, text: 'Keys. Two. Do not copy them.', who: ['yash', 'genda'], thread: null });
  const st = stage(S, '{genda:neutral} *holds out the keys* "Two. Do not copy them."\n\n===\n@HEAT 0\n@MEM who=yash,genda "Keys. Two. Do not copy them."\n@TIME 2\n===\nMENU open'); E.commitTurn(S, st);
  ok(S.mem.filter((m) => /Do not copy them/.test(m.text)).length === 1, 'R7 one memory of the keys', S.mem.map((m) => m.text)); }

/* R8 the first evening: the dinner is a real hook, the plan comes only from the dinner, and resting a nag never blocks the brief */
{ const S = day1(1020); E.openScene(S, { kind: 'hub', place: 'PL-RES-LOBBY' }); S.scene.hubEvent = 'A-02';
  const ph = P(E.buildPrompt(S, 'hub', { choice: 'open the hub' }));
  ok(/LIVE HOOKS[^]*- A-02R: Raghav's welcome dinner at Delhi Darbar/.test(ph), 'R8 the hub lists the dinner as a live hook');
  ok(!/Hiro texts/.test(ph), 'R8 Hiro (not met until day 2) does not text on day 1');
  ok(!/end on the question/.test(ph) && /not a question to the player/.test(ph), 'R8 the hub no longer asks for a closing question');
  E.hubChosen(S); ok(!S.plans.some((p) => p.who === 'raghav'), 'R8 any hub tap (the trail: "call home") adds no plan with Raghav', S.plans);
  const S2 = day1(1080); E.openScene(S2, { event: 'A-02R' }); S2.scene.turn = 2; E.closeScene(S2);
  ok(S2.plans.some((p) => p.who === 'raghav' && p.day === 19 && p.where === 'PL-RES-KITCH'), 'R8 the dinner sets the plan to cook for Raghav', S2.plans);
  const S3 = day1(760); S3.log.push({ prose: 'Mummy: have you eaten?', kind: 'scene' }, { prose: '{ihara:tender} "Eat something, sleep early."', kind: 'scene' }); E.openScene(S3, { kind: 'hub', place: 'PL-RES-LOBBY' }); S3.scene.hubEvent = 'A-02';
  const rest = section(P(E.buildPrompt(S3, 'hub', { choice: 'open the hub' })), 'REST THESE');
  ok(/asking whether he has eaten/.test(rest) && /or the DIRECTOR NOTES ask for them/.test(rest), 'R8 resting "have you eaten" says the brief still stands', rest); }

/* R9 the cast rule in the contract allows the arrivals SITUATION names */
ok(/nobody arrives or leaves unless SITUATION names them/.test(G.txt.contract || JSON.stringify(G.txt)), 'R9 contract: arrivals only as SITUATION names them');

console.log(`t-r321: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
