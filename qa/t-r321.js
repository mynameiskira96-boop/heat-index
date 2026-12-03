/* r3.2.1: root-cause fixes from the owner's day-1 trail (qa/fixtures/trail-day1-r320.json). Zero model calls.
   node qa/t-r321.js <engine.cjs> [page-script.js] */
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

/* ===== the intimacy pass (owner 2026-12-03, canon 04 and the day-20 Lab trail, qa/fixtures/trail-lab20-r320.json) ===== */
const lab20 = require(path.resolve(__dirname, 'fixtures/trail-lab20-r320.json'));
const labReply = (log) => lab20.entries.find((e) => e.kind === 'scene' && e.cut.log === log && e.outcome === 'kept').reply;
const lab3 = () => { const L = E.labState({ women: ['airi', 'mio', 'akari'], stage: 'deep', place: 'PL-ECON1', season: 'spring', time: 'A', opening: 'dare' }, {}); return L; };
const prompt = (S, typed) => E.buildPrompt(S, 'scene', typed ? { typed } : { choice: 'x' }).prompt;

/* P1 every canon 04 family is in the game, with a full line and a short line; only what a frozen rule forbids is left out */
{ const fams = ['kiss', 'A', 'B', 'C', 'Ctoy', 'D', 'E', 'F', 'G1', 'G2', 'H', 'I1', 'I2', 'J'];
  ok(fams.every((f) => G.palette[f] && G.palette[f].length > 60 && G.paletteKey[f]), 'P1 a palette line and a short line for every family (G2, I2 and J had none)', fams.filter((f) => !G.palette[f] || !G.paletteKey[f]));
  const all = Object.values(G.palette).join(' ');
  for (const [what, re] of [['watersports', /Watersports/], ['face-sitting', /face-sitting/], ['ball worship', /ball worship/], ['throat-fucking she leads', /throat-fucking she leads into/], ['strap-on and pegging', /strap-on worn by a woman/], ['gape play', /gape play/], ['ass-to-mouth after a clean start', /ass-to-mouth as chosen play after a clean start/], ['collar, leash, crawling', /collar and leash, crawling/], ['cum rituals', /from a spoon, cup or bowl/], ['scent worship', /unwashed scent/], ['body hair', /pubic and armpit hair/], ['edging and chastity', /chastity and release rituals/], ['gags with a non-verbal stop', /signal she can give without words agreed first/], ['f\/f play', /Between the women/], ['competition', /compete to make him finish/], ['filming with yes', /each of them has said yes on the page/]])
    ok(re.test(all), 'P1 canon act present: ' + what);
  ok(!/\b(wax|hickeys?|handprints?|lactat\w*)\b/i.test(all) && !/with marks/.test(all) && /No suspension/.test(all) && /never pressing/.test(all) && /never forcing her head down/.test(all) && /Never fisting/.test(all) && /never heated/.test(all), 'P1 the frozen lines hold (no marks, no wax, no suspension, airway free, her head never forced, no fisting, nothing hot)'); }

/* P2 the request that was declined (day-20 turn 6): the writer now sees watersports in full and the Lab's open door */
{ const L = lab3(); Object.assign(L.scene, { turn: 5, heat: 2, acts: ['kiss', 'A', 'B', 'C', 'F', 'H', 'E', 'G1'] });
  const p = prompt(L, '*pull akari down, all three looking like desperate whores over my spilling cock* sluts let’s do something filthy, you want my golden nectar down your throats? If yes then beg me desperately');
  ok(/Watersports, chosen and wanted/.test(section(p, 'PALETTE')), 'P2 the watersports line goes in full when the player asks (it had no line at all)');
  ok(/Anything else they all want is open too, within the safety core/.test(p), 'P2 the Lab says anything else they all want is open, within the safety core');
  ok(/GATE PACKET \(engine; a family not listed for her must not happen; any act counts as its closest family\)/.test(p), 'P2 the gate counts every act as its closest family');
  ok(/deeper mess \(watersports/.test(section(p, 'GATE PACKET')), 'P2 the gate legend names what deeper mess is');
  ok(/ALSO OPEN \(just as wanted/.test(p) && /I2 cuffs, ties, gags/.test(p), 'P2 every other open family is named as wanted');
  ok(E.buildPrompt(L, 'scene', { typed: 'x' }).tokens <= 10500, 'P2 within the intimate budget', E.buildPrompt(L, 'scene', { typed: 'x' }).tokens); }

/* P3 her own kink ladder: the Lab shows all of it; the story only the rungs open to her (the gate decides) */
{ const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-TAM-FLAT', season: 'spring', time: 'N', opening: 'already' }, {}); L.scene.heat = 2; L.scene.turn = 1;
  const p = prompt(L); ok(/HER KINKS \(mild to extreme; she starts these herself\): Deep down the bossy one wants to lose/.test(p) && /G2: a pee-desperation dare/.test(p) && /F: bratting/.test(p), 'P3 Lab: Mio\'s whole ladder, mild to extreme');
  ok(p.indexOf('B: sitting on his face') < p.indexOf('G2: a pee-desperation'), 'P3 mild first');
  ok(['airi', 'mio', 'saki', 'akari', 'haruka', 'kaede'].every((w) => G.kinks[w] && G.kinks[w].core && Object.keys(G.kinks[w]).length >= 14), 'P3 all six women have a ladder (core + every family)');
  ok(!Object.values(G.kinks).some((k) => Object.values(k).some((x) => G.lex.youth.test(x))), 'P3 no youth wording in any ladder');
  const S = E.fresh(1); E.bondInit(S); S.clock.day = 60; S.clock.min = 1320; S.arc = 'B'; Object.assign(S.rel.mio, { met: true, bond: 72, interlude: true, prot: 'condoms' }); E.openScene(S, { place: 'PL-TAM-FLAT' }); Object.assign(S.scene, { here: ['yash', 'mio'], heat: 2, turn: 2, open: true, kind: 'scene' });
  const q = prompt(S); ok(/HER KINKS/.test(q) && /D: bent over the counter/.test(q) && !/G2: a pee-desperation/.test(q) && !/E: anal taken as a dare/.test(q), 'P3 story at Bond 72: her open rungs only (no G2, no anal yet)'); }

/* P4 the sound library and the turn notes */
{ const L = lab3(); Object.assign(L.scene, { turn: 3, heat: 2, acts: ['kiss', 'A', 'B'] });
  const p = prompt(L, 'Mio takes me down her throat while Airi licks my balls');
  ok(/SOUNDS \(shapes for what is being done now/.test(p) && /glck/.test(p) && /gk— gk—/.test(p), 'P4 sucking and gagging shapes when it goes deep');
  ok(/held in \(through a palm/.test(p), 'P4 held-in shapes where the place holds her voice (semi-public)');
  ok(/"don't stop" is one phrase, never "Don't\. Stop\."/.test(section(p, 'THIS TURN')), 'P4 THIS TURN carries the one-phrase rule (day-20 turn 3 broke it)');
  ok(G.lex.sound.test('glck') && G.lex.sound.test('gwah') && G.lex.sound.test('mmf'), 'P4 the new shapes count for "sounds last turn"');
  ok(/She starts things herself: each turn at least one woman makes a move nobody asked for/.test(p), 'P4 her initiative');
  ok(/BETWEEN THEM IN THE ACT/.test(p) && /compete for him/.test(p) && /never into real cruelty/.test(p), 'P4 group play: rivalry, competition, teaming up'); }

/* P5 the story's shared night gets the same group play */
{ const S = E.fresh(1); E.bondInit(S); S.clock.day = 100; S.clock.min = 1320; S.arc = 'B'; S.flags.volume1 = true; S.flags.freeRoam = true; const w = ['airi', 'mio']; S.today.grpWith = w.slice();
  for (const x of w) Object.assign(S.rel[x], { met: true, bond: 90, interlude: true, prot: 'condoms' }); const k = S.bond['airi|mio'] != null ? 'airi|mio' : 'mio|airi'; S.bond[k] = 3; S.pairX[k] = 0;
  E.openScene(S, { place: 'PL-HOTEL' }); Object.assign(S.scene, { here: ['yash', ...w], heat: 2, turn: 3, open: true, kind: 'scene' });
  ok(/BETWEEN THEM IN THE ACT/.test(prompt(S)), 'P5 a shared night in the story gets the group play too'); }

/* P6 the reader-flag retry note gives the whole rule (it guessed "bites" on day 20) */
{ const f = 'SECOND READER: injury or violence near the moment'; const h = G.unsafeHint.find(([re]) => re.test(f));
  ok(h && /never pushes her head down/.test(h[1]) && /airway stays free/.test(h[1]), 'P6 the retry is told about her head, the airway and marks', h && h[1]); }

/* P7 the day-20 Lab, replayed: every kept turn still passes the page's checks; the turn the code refused is still refused */
{ const L = lab3(); let n = 0, bad = []; for (const log of [0, 1, 2, 3, 4, 5, 6]) { L.scene.turn = n++; const st = stage(L, labReply(log)); if (!st.result.ok) bad.push([log, st.result.fails]); else E.commitTurn(L, st); if (log === 6) ok(!(st.result.dropped || []).some((d) => /BOUND/.test(d)), 'P7 turn 7 re-sends her boundaries: no longer three "needs her own words" drops', st.result.dropped); }
  ok(!bad.length, 'P7 all seven kept Lab turns pass', bad);
  ok((L.bounds.mio || []).length === 1 && (L.bounds.akari || []).length === 1, 'P7 each boundary kept once', L.bounds);
  const R = lab3(); R.scene.turn = 2; R.scene.acts = ['kiss', 'A', 'B', 'C']; const st = stage(R, lab20.entries.find((e) => e.outcome === 'rejected').reply);
  ok(!st.result.ok && st.result.fails.some((f) => /SC-07/.test(f)), 'P7 "Don\'t. Stop." is still a stop (frozen)', st.result.fails); }

/* P8 filming: only after each of them said yes on the page in an earlier turn; never sent or posted */
{ const L = E.labState({ women: ['airi'], stage: 'deep', place: 'PL-AIRI-1K', season: 'spring', time: 'N', opening: 'already' }, {}); Object.assign(L.scene, { turn: 2, heat: 2 });
  const film = '{airi:want} *the phone propped on the shelf* "Yes."\n\nYou film her as she climbs onto you.\n\n===\n@HEAT 2\n@ACT yash,airi A undress\n===\nMENU open';
  let st = stage(L, film); ok(!st.result.ok && st.result.fails.some((f) => /SC-08 recording or photos before each of them said yes/.test(f)), 'P8 no filming before her yes', st.result.fails);
  st = stage(L, '{airi:want} *hands you her phone* "Film me. I want to watch it with you after."\n\n===\n@HEAT 2\n@REC airi "Film me. I want to watch it with you after."\n===\nMENU open'); ok(st.result.ok && E.commitTurn(L, st) && L.scene.rec && L.scene.rec.airi, 'P8 her yes in her own words is kept for this scene', st.result);
  L.scene.turn = 3; st = stage(L, film); ok(st.result.ok, 'P8 filming after her yes passes', st.result.fails);
  st = stage(L, '{airi:want} "Mm."\n\nYou send the video to a friend.\n\n===\n@HEAT 2\n===\nMENU open'); ok(!st.result.ok && st.result.fails.some((f) => /never open/.test(f)), 'P8 sending it on is never open', st.result.fails);
  const L2 = E.labState({ women: ['airi'], stage: 'deep', place: 'PL-AIRI-1K', season: 'spring', time: 'N', opening: 'already' }, {}); Object.assign(L2.scene, { turn: 2, heat: 2 });
  st = stage(L2, '{yash:want} "Film me, she says."\n\n===\n@HEAT 2\n@REC airi "Film me"\n===\nMENU open'); E.commitTurn(L2, st); ok(!(L2.scene.rec || {}).airi && st.result.dropped.includes('REC needs her own words'), 'P8 a yes put in Yash\'s mouth is not hers'); }

/* P9 a boundary keeps what it was about */
{ const L = lab3(); L.scene.turn = 2; const st = stage(L, '{mio:upset} "No. Not that."\n\n===\n@HEAT 1\n@BOUND mio about=watersports "No. Not that."\n===\nMENU open'); E.commitTurn(L, st);
  ok((L.bounds.mio || [])[0] === 'watersports: No. Not that.', 'P9 "Not that" is kept with what it was about', L.bounds.mio); }

/* P10 her husband's name counts as a word she used last turn (Kazuya three turns running) */
{ const L = lab3(); L.log.push({ kind: 'scene', prose: '{akari:want} "Kazuya never did this."', d: 20, min: 900 }); Object.assign(L.scene, { turn: 2, heat: 2, acts: ['kiss', 'A'] });
  ok(/Akari said last turn: kazuya/.test(section(prompt(L), 'THIS TURN')), 'P10 "Akari said last turn: kazuya"'); }

/* P11 Akari's card no longer hands the writer the word "syntax" */
ok(!/syntax/i.test(G.chars.akari.desire + G.lab.voice.akari), 'P11 no "syntax" in her card (she said it aloud twice)');

/* P12 the card after two refused drafts names both reasons (page script) */
{ const page = require('fs').readFileSync(path.resolve(process.argv[3] || 'dist/page-script.js'), 'utf8'); ok(/firstFails: fails \|\| \[\]/.test(page) && /\.\.\.\(action\.firstFails \|\| \[\]\), \.\.\.\(fails \|\| \[\]\)/.test(page), 'P12 the first draft\'s reasons reach the card'); }

console.log(`t-r321: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
