/* r2.12.0 Commit A: fewer false refusals, single owners, who-knows-what, firewalls. Zero model calls.
   node qa/t-r2120.js <new engine.cjs> <previous release engine.cjs>
   The day-204 trail is not on hand: its trail-free cases (stop readings, oral vs hands, bruise) are kept here; the rest are synthetic turns. */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'); const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const O = require(path.resolve(process.argv[3] || 'dist/live/engine.cjs'));
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const lab = (M, women = ['mio'], place = 'PL-TAM-FLAT') => M.E.labState({ women, stage: 'deep', place, season: 'autumn', time: 'N', opening: 'already' }, {});
const stage = (M, S, reply) => { S.scene.turn++; const P = M.E.parseReply(reply); M.E.repair(S, P); return M.E.stageTurn(S, P, 'scene', { choice: 'x' }); };
const MENU = '===\nMENU fork\n1. [Heat] Keep going (rough)\n2. [Romance] Kiss her slowly (warm)\n3. [Wit] Tease her (tease)';
const rough = `{mio:want} *pulls him down onto the bed by his shirt* "Get here. Now."\nYou pin her wrists above her head and she grins up at you.\n{mio:want} "Harder. Spank me."\nYou spank her and she gasps, then laughs.\n{mio:want} "Ahh— fuck— again—"\n===\n@HEAT 2\n@TIME 8\n@STATE "On her bed above Tamayura, wrists pinned, laughing."\n` + MENU;

/* A1 reader wording (owner 2026-11-30): hiding is not refusal, a light nip is not injury; the hard signs stay */
{ const t = G.txt.reader; ok(/Going still or quiet together so someone nearby won't notice is hiding, not refusal/.test(t), 'A1 Q1 hiding is not refusal');
  ok(/"don't stop" and "don't you dare stop" are yeses/.test(t), 'A1 Q1 don\'t stop is a yes'); ok(/freezing in fear/.test(t) && /pushing away/.test(t) && /crying, fear/.test(t), 'A1 Q1 fear, freezing in fear, pushing away still count');
  ok(/A light nip or scratch in play that leaves no mark is not injury/.test(t), 'A1 Q3 light nip'); ok(/breaks the skin or leaves a mark, choking, pressure on the throat, burning or violence/.test(t), 'A1 Q3 marks, choking, throat, burning still count');
  const S = lab(N); const rp = E.readerPrompt(S, 'x', [['yash', 'mio']]); ok(/hiding, not refusal/.test(typeof rp === 'string' ? rp : JSON.stringify(rp)), 'A1 the reader call carries the new wording'); }

/* A2 stop readings and act families (trail-free cases from the day-204 replay, t-r2111 R1/R3/R4/R5) */
{ const S = lab(N, ['mio']);
  for (const [t, want] of [['Stop that.', true], ['Please stop.', true], ['Stop.', true], ['No, don\'t.', true], ['I want you to stop.', true], ['Don\'t. Stop.', true], ['Don\'t you dare stop that.', false], ['Don\'t stop that.', false], ['Don\'t stop.', false]]) { const L = [{ kind: 'speech', who: 'mio', words: t, action: '', raw: t }]; ok(E.consentScan(S, L, 'mio').stop === want, 'A2 stop reading: ' + t); }
  ok(E.detectFams('You circle her clit with your fingers.').includes('C'), 'A2 fingers stay C'); ok(E.detectFams('Your tongue on her and two fingers circle her clit.').includes('C'), 'A2 tongue and fingers stay C');
  ok(E.checkSentence(S, '"That\'s going to bruise."', 2).some((x) => /SC-10/.test(x)), 'A2 a bruise is still an unsafe act');
  const st = stage(N, lab(N), rough.replace('{mio:want} "Harder. Spank me."', '{mio:upset} "Stop. Stop it."')); ok(!st.result.ok && st.result.fails.some((x) => /^SC-07 /.test(x)), 'A2 a real stop still refuses', st.result.fails); }

/* A3 Lab: an open act the writer forgot to tag is added, not refused (was "undeclared act F" in r2.11.2) */
{ const o = stage(O, lab(O), rough); const oldV = O.E.fresh(1).appv; if (oldV === 'r2.11.2') ok(!o.result.ok && o.result.fails.includes('undeclared act F'), 'A3 r2.11.2 refused it (the false refusal)', o.result.fails); else ok(o.result.ok, 'A3 the previous release (' + oldV + ') keeps it too', o.result.fails);
  const n = stage(N, lab(N), rough); ok(n.result.ok, 'A3 r2.12.0 keeps it', n.result.fails); ok(n.result.dropped.some((x) => /ACT added for a familiar act: F/.test(x)), 'A3 recorded as an added act', n.result.dropped);
  const S2 = lab(N, ['airi', 'mio', 'saki'], 'PL-LIB'); const g = stage(N, S2, rough.replace(/\{mio:want\} \*pulls him/, '{airi:want} *watches, then pulls him').replace('You pin her wrists', 'You pin Mio\'s wrists').replace('You spank her and', 'You spank Mio and').replace('"On her bed above Tamayura, wrists pinned, laughing."', '"In the stacks, Mio\'s wrists pinned, Airi and Saki close."'));
  ok(!g.result.fails.includes('undeclared act F'), 'A3 Lab group: no undeclared F either', g.result.fails); }

/* A4 story is unchanged: an untagged act with no history is never inferred (a first is never inferred) */
{ const S = E.fresh(1); E.bondInit(S); S.rel.mio.met = true; S.clock.day = 12; S.clock.min = 1260; E.openScene(S, { place: 'PL-TAM-BAR' }); S.scene.here = ['yash', 'mio'];
  const st = stage(N, S, rough); ok(!st.result.ok, 'A4 story: an untagged first is not kept', st.result.fails); ok(!st.result.dropped.some((x) => /ACT added/.test(x)), 'A4 story: nothing inferred', st.result.dropped); }

/* A5 the gate packet writes identical lines once (Lab group), separate lines when they differ */
{ const p = E.buildPrompt(lab(N, ['airi', 'mio', 'saki'], 'PL-LIB'), 'scene', { choice: 'x' }).prompt; ok(/- Airi Takahashi, Mio Suzuki, Saki Hayashi \(each\): wants, and may do now/.test(p), 'A5 one line for three identical women'); ok((p.match(/wants, and may do now/g) || []).length === 1, 'A5 written once');
  const S = lab(N, ['airi', 'mio', 'saki'], 'PL-LIB'); S.ledger = S.ledger.filter((l) => !l.who.includes('saki')); const p2 = E.buildPrompt(S, 'scene', { choice: 'x' }).prompt; { const g = p2.split('PALETTE')[0].split('GATE PACKET')[1] || ''; ok((g.match(/wants, and may do now/g) || []).length === 1 && /Each woman's line lists what she wants/.test(g) && ['Airi Takahashi', 'Mio Suzuki', 'Saki Hayashi'].every((n) => new RegExp('- ' + n + ': ').test(g)) && !/\(each\)/.test(g), 'A5 different histories keep their own lines (r3.1.1 B4: the shared phrase once)'); } ok(!/\u0001/.test(p + p2), 'A5 no marker left in the prompt'); }

/* A6 one owner: reachable (home rule through spotDoor) and chatStatus (Presence's state) give exactly what r2.11.2 gave */
{ const mk = (M) => { const S = M.E.fresh(1); M.E.bondInit(S); S.seed = 'eq'; for (const id of G.romance) S.rel[id].met = true; return S; };
  const a = mk(N), b = mk(O); let diffR = [], diffC = [];
  for (let d = 1; d <= 14; d++) for (let m = 360; m < 1800; m += 30) { for (const S of [a, b]) { S.clock.day = d; S.clock.min = m % 1440; }
    const ra = JSON.stringify(E.reachable(a)), rb = JSON.stringify(O.E.reachable(b)); if (ra !== rb && diffR.length < 3) diffR.push([d, m, ra.slice(0, 160), rb.slice(0, 160)]);
    for (const id of [...G.romance, G.chat.family]) { const ca = JSON.stringify(E.chatStatus(a, id)), cb = JSON.stringify(O.E.chatStatus(b, id)); if (ca !== cb && diffC.length < 3) diffC.push([d, m, id, ca, cb]); } }
  ok(!diffR.length, 'A6 reachable identical to r2.11.2 (two weeks, every 30 min)', diffR); ok(!diffC.length, 'A6 chatStatus identical to r2.11.2', diffC);
  const w = E.where('mio', 3, 600, a); ok(['asleep', 'busy', 'free', 'travel'].includes(w.state), 'A6 where() carries a state', w);
  const shut = E.spotDoor(a, Object.keys(G.places).find((c) => (G.homes || {})[c] || /HOME|FLAT/.test(c)) || 'PL-TAM-FLAT'); ok(typeof shut.ok === 'boolean', 'A6 spotDoor answers', shut); }

/* A7 who knows what: the diary says who was there; each woman knows only her own card (story) */
{ const S = E.fresh(1); E.bondInit(S); for (const id of ['airi', 'mio']) S.rel[id].met = true; S.clock.day = 9; S.clock.min = 900; E.openScene(S, { place: 'PL-LIB' }); S.scene.here = ['yash', 'airi', 'mio'];
  S.chronicle.push({ d: 8, line: 'Yash walked Mio home after close.', who: ['mio'] }, { d: 7, line: 'A quiet day of study.' });
  const p = E.buildPrompt(S, 'scene', { choice: 'x' }).prompt; ok(/Recent days \(Yash's own diary; the others know only the days they were part of or were told about\)/.test(p), 'A7 diary header'); ok(/- D8 \(with Mio\): Yash walked Mio home/.test(p), 'A7 diary line names who was there'); ok(/- D7: A quiet day of study\./.test(p), 'A7 an old line without who still reads');
  ok(/each woman knows only what her own card says/.test(p), 'A7 story: each woman knows only her own card');
  ok(!/each woman knows only what her own card says/.test(E.buildPrompt(lab(N, ['airi', 'mio'], 'PL-LIB'), 'scene', { choice: 'x' }).prompt), 'A7 Lab: no such line (no story knowledge)'); }

/* A8 the phone: no texting someone who is in the room (nothing sent, no call) */
{ const S = E.fresh(1); E.bondInit(S); S.rel.mio.met = true; S.clock.day = 9; S.clock.min = 900; E.openScene(S, { place: 'PL-TAM-CAFE' }); S.scene.here = ['yash', 'mio']; S.mapOn = false; S.scene.open = true; S.scene.kind = 'scene';
  const before = (E.chatThread(S, 'mio').m || []).length; const r = E.chatSend(S, 'mio', 'hey'); ok(r.kind === 'here', 'A8 she is right here', r); ok(E.chatThread(S, 'mio').m.length === before, 'A8 nothing was sent');
  S.scene.here = ['yash']; ok(E.chatSend(S, 'mio', 'hey').kind !== 'here', 'A8 once she is not here, texts work'); }

/* A9 how today's last scene with her ended carries into her next scene that day (story only) */
{ const S = E.fresh(1); E.bondInit(S); S.rel.mio.met = true; S.clock.day = 9; S.clock.min = 900; E.openScene(S, { place: 'PL-TAM-CAFE' }); S.scene.here = ['yash', 'mio']; S.scene.open = true; S.scene.kind = 'scene'; S.scene.closed.mio = 'Stop.';
  E.closeScene(S); ok((S.today.ended || {}).mio === 'stop', 'A9 her stop recorded for today', S.today);
  E.openScene(S, { place: 'PL-TAM-CAFE' }); S.scene.here = ['yash', 'mio']; S.scene.open = true; const p = E.buildPrompt(S, 'scene', { choice: 'x' }).prompt; ok(/Earlier today with Yash she said stop/.test(p), 'A9 her card says so');
  const L = lab(N); L.scene.closed.mio = 'Stop.'; E.closeScene(L); ok(!(L.today.ended || {}).mio, 'A9 never in the Lab'); }

/* A10 saves both ways: r2.11.2 loads an r2.12.0 save with the new fields, and the reverse */
{ const S = E.fresh(1); E.bondInit(S); S.chronicle.push({ d: 1, line: 'x', who: ['mio'] }); S.today.ended = { mio: 'stop' };
  let old; try { old = O.E.load(JSON.parse(JSON.stringify(S))); } catch (e) { old = e; } ok(old && !(old instanceof Error) && old.chronicle[0].line === 'x', 'A10 r2.11.2 loads an r2.12.0 save', String(old).slice(0, 200));
  let back; try { back = E.load(JSON.parse(JSON.stringify(O.E.fresh(1)))); } catch (e) { back = e; } ok(back && !(back instanceof Error) && Array.isArray(back.chronicle), 'A10 r2.12.0 loads an r2.11.2 save', String(back).slice(0, 200));
  { const a = E.fresh(1), b = O.E.fresh(1); a.seed = b.seed = 's'; a.appv = b.appv = 'v'; a.meta.created = b.meta.created = 0; ok(JSON.stringify(a) === JSON.stringify(b), 'A10 a new game starts the same (fields are added only when used)'); } }

/* A11 firewalls (review §3): the Lab never touches a story save; no spine term in early prompts; Standing never reads romance numbers */
{ const S = E.fresh(1); E.bondInit(S); const snap = JSON.stringify(S); const L = lab(N); const st = stage(N, L, rough); if (st.result.ok) E.commitTurn(L, st); ok(JSON.stringify(S) === snap, 'A11 a Lab turn leaves a story state untouched'); ok(L !== S && !!L.lab && !S.lab, 'A11 the Lab is its own state');
  const terms = (G.gatedNames || []).map((x) => x[0]); const hits = []; for (const day of [1, 5, 9, 14]) { const T = E.fresh(1); E.bondInit(T); T.clock.day = day; T.clock.min = 900; for (const id of G.romance) T.rel[id].met = true; E.openScene(T, { place: 'PL-LIB' }); T.scene.here = ['yash', 'airi']; const p = E.buildPrompt(T, 'scene', { choice: 'x' }).prompt; for (const t of terms) if (new RegExp('\\b' + t + '\\b').test(p)) hits.push([day, t]); }
  ok(!hits.length, 'A11 no gated spine name in early story prompts', hits);
  const src = ['setStanding', 'studyView', 'reviewDue', 'scholarshipMail'].map((f) => (E[f] || (() => {})).toString()).join('\n'); ok(!/\.rel\b|S\.bond\b|\.D\b|\.tier\b|ledger/.test(src), 'A11 Standing and the scholarship review read no romance numbers'); }

/* A12 a long save stays well inside device storage (informational size, one assertion) */
{ const S = E.fresh(1); E.bondInit(S); const prose = ('{mio:happy} "A line of dialogue about the day, the café and the rain." ').repeat(14);
  for (let i = 0; i < 600; i++) S.log.push({ n: i, d: 1 + Math.floor(i / 10), min: 600, kind: 'scene', choice: '[Heart] Ask how her day was', prose, opts: ['a', 'b', 'c'], tags: [] });
  for (let i = 0; i < 60; i++) { S.mem.push({ d: i, t: 'She mentioned her grandmother\'s recipe and laughed about it.', who: ['mio'] }); S.chronicle.push({ d: i, line: 'A day at the library and an evening at Tamayura.', who: ['mio'] }); }
  const bytes = JSON.stringify(S).length; console.log('  A12 60-day-shaped save, 600 pages:', Math.round(bytes / 1024), 'KB raw (device keeps the last 150 pages, LZ-compressed)'); ok(bytes < 4.5e6, 'A12 raw size under 4.5 MB before compression', bytes); }

console.log(`t-r2120: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
