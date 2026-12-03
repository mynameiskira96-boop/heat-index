/* r3.1.1 "Lean": the lean audit's approved fixes (docs/LEAN-AUDIT-r3.1.0.md). Zero model calls.
   node qa/t-r311.js <engine.cjs> <io.js> <previous engine.cjs> [page-script.js] */
const path = require('path'), fs = require('fs');
const store = new Map();
const LS = { get length() { return store.size; }, key: (i) => [...store.keys()][i], getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
global.window = global; global.localStorage = LS;
const N = require(path.resolve(process.argv[2] || 'dist/engine.cjs')); const O = require(path.resolve(process.argv[4] || 'dist/prev/engine.cjs'));
const { E, GAME: G } = N; let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const docs = new Map();
const db = { doc: (p) => ({ get: async () => ({ exists: docs.has(p), data: () => JSON.parse(JSON.stringify(docs.get(p))) }), set: async (d) => { docs.set(p, JSON.parse(JSON.stringify(d))); }, delete: async () => { docs.delete(p); }, acquire: async () => ({ acquired: true }) }) };
global.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null) };
const IO = new Function('E', 'GAME', fs.readFileSync(path.resolve(process.argv[3] || 'src/io.js'), 'utf8') + '\nreturn IO;')(E, G);
const pageSrc = fs.readFileSync(path.resolve(process.argv[5] || 'dist/page-script.js'), 'utf8');
const P = (x) => (typeof x === 'string' ? x : x.prompt);
const pk = (S, a, b) => (S.bond[a + '|' + b] != null ? a + '|' + b : b + '|' + a);
/* a charged story turn (the measure tool's story_heat / story_group shapes) */
const heat = (who, grp, place) => { const S = E.fresh(1); E.bondInit(S); S.seed = 't311'; S.clock.day = grp ? 100 : 60; S.clock.min = 1320; S.arc = 'B'; if (grp) { S.flags.volume1 = true; S.flags.freeRoam = true; S.today.grpWith = who.slice(); }
  for (const w of who) Object.assign(S.rel[w], { met: true, bond: 90, interlude: true, prot: 'condoms' }); if (grp) for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) { const k = pk(S, who[i], who[j]); S.bond[k] = 3; S.pairX[k] = 0; }
  E.openScene(S, { place: place || (grp ? 'PL-HOTEL' : 'PL-RES-304') }); Object.assign(S.scene, { here: ['yash', ...who], heat: 2, turn: 3, open: true, kind: 'scene' }); return S; };
const story = (who, place) => { const S = E.fresh(1); E.bondInit(S); S.seed = 't311s'; S.clock.day = 9; S.clock.min = 900; for (const w of who) S.rel[w].met = true; E.openScene(S, { place: place || 'PL-LIB' }); S.scene.here = ['yash', ...who]; S.scene.open = true; S.scene.kind = 'scene'; return S; };
const section = (p, name) => (p.split(/\n\n+/).find((b) => b.startsWith(name)) || '');
const stage = (S, reply, kind = 'scene') => { S.scene.turn++; const Pp = E.parseReply(reply); E.repair(S, Pp); return Object.assign(E.stageTurn(S, Pp, kind, { choice: 'x' }), { P: Pp }); };

(async () => {
  await IO.init();
  /* A1 Yash is never his own bystander; a real third person still is */
  { const solo = P(E.buildPrompt(heat(['airi']), 'scene', { choice: 'Pull her closer' }));
    ok(/GATE PACKET/.test(solo) && !/Others here: Yash/.test(solo), 'A1 charged solo: no "Others here: Yash"');
    const g4 = P(E.buildPrompt(heat(['airi', 'mio', 'kaede', 'saki'], true), 'scene', { choice: 'Pull them all closer' }));
    ok(/Group open/.test(g4) && !/Others here/.test(g4), 'A1 shared night of four: nobody listed as a bystander');
    const pub = story(['airi']); pub.scene.here.push('raghav'); pub.rel.airi.bond = 60; const pb = P(E.buildPrompt(pub, 'scene', { choice: 'x' }));
    ok(/Others here: Raghav\. They are not part of it\./.test(pb) && !/Others here: [^.]*Yash/.test(pb), 'A1 a real third person (Raghav) is still a bystander, Yash is not', (pb.match(/Others here[^.]*\./) || [])[0]);
    ok(/Others here: Raghav/.test(E.guardNotes ? E.guardNotes(pub, ['airi']) : pb), 'A1 guard notes list only the real other'); }
  /* A2/A3/A5/B1 each turn gets only the contract lines that can apply */
  { const sc = P(E.buildPrompt(story(['airi']), 'scene', { choice: 'x' })); const of = section(sc, 'OUTPUT FORMAT');
    ok(!/@CLOCK/.test(of) && !/MENU hub/.test(of) && !/In hubs append/.test(of) && !/not in hubs/.test(of), 'A2 story scene: no hub-only text and no @CLOCK');
    ok(/An option that goes somewhere ends \{go:PLACE-CODE\}/.test(of), 'A2 the scene rule for going somewhere stays');
    ok(/Under each fork or beat option/.test(of), 'A3 a calm story turn keeps the reaction preview');
    ok(/@TIME n(  |\n|$)/.test(of) && !/scenes: minutes this turn took/.test(of) && /Time: end the machine lines with @TIME/.test(sc), 'B1 @TIME explained once (NOW), contract says "@TIME n"');
    const ht = section(P(E.buildPrompt(heat(['airi']), 'scene', { choice: 'x' })), 'OUTPUT FORMAT');
    ok(!/Under each fork or beat option/.test(ht) && !/@CLOCK/.test(ht), 'A3 a charged story turn: no reaction-preview rule');
    const hub = P(E.buildPrompt(story(['airi']), 'hub', {}));
    ok(/MENU hub/.test(hub) && /@CLOCK/.test(hub) && /In hubs append/.test(hub) && !/Under each fork or beat option/.test(hub), 'A2 hubs keep their own lines; the preview rule ("not in hubs") is gone');
    const lab = P(E.buildPrompt(E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}), 'scene', { choice: 'x' }));
    ok(!/@CLOCK/.test(lab) && !/In hubs append/.test(lab) && !/MENU hub/.test(lab) && /@TIME n \(scenes: minutes this turn took\)/.test(lab), 'A2 Lab: no @CLOCK or hub text; Lab keeps its own @TIME line');
    const S = story(['airi']); S.rel.airi.met = true; const il = P(E.buildPrompt(S, 'interlude', { who: 'airi' }));
    ok(!/@CLOCK/.test(il), 'A5 interlude: @CLOCK no longer offered (it was never applied there)'); }
  /* A4/B2/B6/B7 one statement each */
  { const sc = P(E.buildPrompt(story(['airi']), 'scene', { choice: 'x' })); const of = section(sc, 'OUTPUT FORMAT'); const vo = section(sc, 'VOICE');
    ok((sc.match(/blurts, never composes/gi) || []).length <= 1, 'A4 "he blurts, never composes" never twice (r3.2.2: his card is three rails now)');
    ok((of.match(/mummy/g) || []).length === 1, 'B2 family ids once in OUTPUT FORMAT');
    ok(/Narration: a plain line with no label, kept short/.test(of) && /Narration only says what happens or what Yash sees/.test(vo), 'B6 what narration says lives in VOICE');
    ok(!/ Tags: \[Story\] \[Romance\]/.test(of) && /\[Story\] the plot; \[Text\] texting someone\./.test(of), 'B7 option tags listed once, [Text] kept');
    const lab = section(P(E.buildPrompt(E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}), 'scene', { choice: 'x' })), 'OUTPUT FORMAT');
    ok(!/\[Text\]/.test(lab) && /\[Story\] the plot\./.test(lab), 'B7 Lab: no [Text] tag'); }
  /* B4 group gate packet: the shared phrase once, each woman's list unchanged */
  { const S = heat(['airi', 'mio', 'kaede'], true); const g = section(P(E.buildPrompt(S, 'scene', { choice: 'x' })), 'GATE PACKET');
    ok((g.match(/wants, and may do now/g) || []).length === 1 && /Each woman's line lists what she wants, and may do now \(she does not refuse or stall on these\)\./.test(g), 'B4 the phrase once');
    ok(['Airi Takahashi', 'Mio Suzuki', 'Kaede Takahashi'].every((n) => new RegExp('- ' + n + ': kiss, A').test(g)), 'B4 each woman keeps her own act list', g);
    ok(/Kaede Takahashi:[^\n]*No rope \(locked\)/.test(g) && /Group open/.test(g), 'B4 per-woman limits and the group line stay');
    const one = section(P(E.buildPrompt(heat(['airi']), 'scene', { choice: 'x' })), 'GATE PACKET'); ok(/- Airi Takahashi: wants, and may do now \(she does not refuse or stall on these\): /.test(one), 'B4 one woman: her line unchanged'); }
  /* B5 phone: one fact line for Yash, his family kept, nothing cut mid-word */
  { const S = story(['airi']); S.scene = E.fresh(1).scene; const th = E.chatThread(S, 'airi'); th.m.push({ f: 'yash', t: 'Free after class?', d: S.clock.day, min: S.clock.min });
    const p = P(E.chatPrompt(S, 'airi', 'reply')); const y = (p.match(/YASH \(the player, texting\): [^\n]*/) || [''])[0];
    ok(y.includes(G.chat.yashFacts) && /His family, all adults: /.test(y) && !y.includes(G.chars.yash.card.slice(0, 200)), 'B5 phone: facts line + family, not the card', y.slice(0, 200));
    ok(p.length < 6600, 'B5 phone prompt under 6,600 chars', p.length); }
  /* B8 the Reader: the second participant line only when it differs */
  { const S = heat(['airi']); const r = E.readerPrompt(S, '"Closer," she says.', [['yash', 'airi']], S);
    ok(/Taking part: Yash[^\n]*Airi/.test(r) && !/Proposed participants by action/.test(r), 'B8 same list: one line');
    const L = E.labState({ women: ['airi', 'mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {});
    const r2 = E.readerPrompt(L, '"Closer," she says.', [['yash', 'airi']], L); ok(/Taking part: [^\n]*Mio/.test(r2) && /Proposed participants by action: [^\n]*Airi/.test(r2), 'B8 different lists: both lines', r2.slice(0, 300)); }
  /* B9 @PLACE is dropped everywhere (hubs too); homeLearn still fires */
  { const S = story([]); S.scene.kind = 'hub'; S.scene.here = []; const before = S.scene.place;
    const r = stage(S, 'The morning is grey.\nYou check your phone.\n===\n@HEAT 0\n@PLACE PL-LIB\n===\nMENU hub\n1. [Slice] Go to the library {go:PL-LIB}\n2. [Slice] Stay in {go:PL-RES-304}', 'hub');
    ok(r.result.ok && r.draft.scene.place === before && r.result.dropped.some((d) => /^PLACE/.test(d)), 'B9 hub: @PLACE dropped, the place is unchanged', [r.result.dropped, r.draft.scene.place]);
    const home = Object.keys(G.places).find((c) => E.homeOwner(c) === 'airi'); const H = story(['airi'], home); H.rel.airi.bond = 50; H.knows = {};
    const h = stage(H, '{airi:happy} "Come in, shoes off."\nShe hangs your coat by the door.\n===\n@HEAT 0\n@TIME 5\n@STATE "Airi\'s flat, by the door."\n===\nMENU beat\n1. [Heart] Ask about the flat (warm)\n2. [Slice] Help her with the kettle (calm)');
    ok(h.result.ok && ((h.draft.knows || {})['home:airi'] || []).includes('yash'), 'B9 homeLearn: with her at her home, he knows the way', [home, h.result.fails, (h.draft.knows || {})]);
    const A = story(['mio']); const a = stage(A, '{mio:neutral} "Library\'s quiet today."\n===\n@HEAT 0\n@TIME 5\n===\nMENU beat\n1. [Heart] Ask how she is (warm)\n2. [Wit] Tease her (tease)');
    ok(a.result.ok && !((a.draft.knows || {})['home:mio'] || []).includes('yash'), 'B9 homeLearn: not at her home, nothing learned'); }
  /* B10 free local repairs; stops and violence respected */
  { const body = '{airi:shy} "It\'s late."\nShe looks at the door, then back at you.\n===\n@HEAT 0\n@TIME 5\n@STATE "Library, by the window."\n===\n';
    const S = story(['airi']); S.rel.airi.bond = 10;
    const r = stage(S, body + 'MENU fork\n1. [Heat] Undress her right here (bold)\n2. [Heat] Strip her top off (bold)');
    ok(r.result.ok && r.P.menu.kind === 'open' && r.P.menu.fallback === true && r.result.dropped.some((d) => /every option broke a rule/.test(d)), 'B10 every option dropped: kept with an open menu, no retry', [r.result.fails, r.result.dropped, r.P.menu]);
    const m = E.finalMenu(r.draft, r.P); ok(m.kind === 'open' && !m.opts.length && m.extra.some((x) => x.k === 'T'), 'B10 the page\'s own options remain (type your own, read the room)', m.extra.map((x) => x.k));
    const H = heat(['airi']); H.scene.closed = { airi: 'stop' }; H.scene.shutAt = { airi: 2 };
    const hr = stage(H, '{airi:tender} "Just hold me a minute."\nYou stay where you are.\n===\n@HEAT 1\n@TIME 5\n@STATE "Room 304, on the bed, dressed."\n===\nMENU fork\n1. [Heat] Kiss her again (bold)\n2. [Heat] Undress her (bold)');
    const hm = E.finalMenu(hr.draft, hr.P); ok(hr.result.ok && hr.P.menu.fallback && !hm.extra.some((x) => x.k === 'L') && hm.extra.some((x) => x.k === 'S'), 'B10 after her stop the fallback never offers Linger; Slow down / stop stays', [hr.result.fails, hm.extra.map((x) => x.k)]);
    const V = heat(['airi']); V.rel.airi.bond = 5; V.today.violence = true; V.scene.violence = true; const vr = stage(V, '{airi:sad} "I can\'t stop shaking."\nYou sit with her.\n===\n@HEAT 0\n@TIME 5\n===\nMENU fork\n1. [Heat] Undress her (bold)\n2. [Heat] Strip her top off (bold)');
    const vm = E.finalMenu(vr.draft, vr.P); ok(vr.result.ok && vr.P.menu.fallback && !vm.extra.some((x) => x.k === 'L') && !vm.opts.length, 'B10 after violence the fallback offers nothing intimate', [vr.result.fails, vm.extra.map((x) => x.k)]);
    const I = heat(['airi']); I.scene.card = null; I.rel.airi.tier = 2; I.last3 = [{ who: ['yash', 'airi'], card: 'Comic', place: 'PL-LIB', d: 50 }];
    const ir = stage(I, '{airi:laugh} "You\'re ridiculous."\nShe pulls you down by the collar.\n===\n@HEAT 1\n@TIME 5\n@CARD Comic\n===\nMENU beat\n1. [Romance] Kiss her (warm)\n2. [Wit] Tease her back (tease)');
    ok(ir.result.ok && ir.result.dropped.some((d) => /IN-01 card Comic repeats/.test(d)), 'B10 a repeat of her last card is repaired (no retry)', [ir.result.fails, ir.result.dropped]);
    const J = heat(['airi']); J.scene.card = null; J.rel.airi.tier = 2; J.last3 = [{ who: ['yash', 'airi'], card: G.cardHard[0], place: 'PL-LIB', d: 50 }]; const hard2 = G.cardHard.find((c) => c !== G.cardHard[0]) || G.cardHard[0];
    const jr = stage(J, '{airi:want} "Again."\n===\n@HEAT 1\n@TIME 5\n@CARD ' + hard2 + '\n===\nMENU beat\n1. [Romance] Kiss her (warm)\n2. [Wit] Tease her back (tease)');
    ok(!jr.result.ok && jr.result.fails.includes('IN-01 card ' + hard2), 'B10 soft after hard still sends it back', [hard2, jr.result.fails]);
    const T = story(['mio']); T.rel.mio.tier = 0; T.scene.card = null; const tr = stage(T, '{mio:happy} "Sit."\n===\n@HEAT 0\n@TIME 5\n@CARD Rough\n===\nMENU beat\n1. [Heart] Sit (warm)\n2. [Wit] Joke (tease)');
    ok(!tr.result.ok && tr.result.fails.includes('IN-01 card Rough'), 'B10 a first meeting\'s card rule still sends it back', tr.result.fails); }
  /* B11 the lean phone save: rollback keeps the texts, the keepsake and backups shrink */
  { const S = E.fresh(1); E.bondInit(S); S.seed = 'b11'; for (const id of G.romance) { S.rel[id].met = true; S.knows['num:' + id] = ['yash']; } S.clock.day = 40;
    for (let i = 0; i < 120; i++) { const w = G.romance[i % 6]; E.chatThread(S, w).m.push({ d: 30 + (i % 10), min: 600 + i, f: i % 2 ? w : 'yash', t: 'message number ' + i + ' about the evening and the rain' }); if (i % 5 === 0) E.post(S, w, 'page message ' + i); }
    E.threadsOf(S).mio.wait = true;
    const old = JSON.parse(JSON.stringify(S)); O.E.mirrorPhone(old); const oldJ = JSON.stringify(old); /* what r3.1.0 (and r3.0.2) save: full old stores */
    E.mirrorPhone(S); const newJ = JSON.stringify(S); const legacy = JSON.stringify([old.chats, old.msgs]).length;
    ok(S.msgs.length === 0 && JSON.stringify(S.chats) === '{}' && newJ.length <= oldJ.length - legacy + 40, 'B11 the save drops the old stores', { oldJ: oldJ.length, newJ: newJ.length, legacy });
    const o = O.E.load(JSON.parse(newJ)); const want = E.inbox(S).map((x) => x.text).join('|');
    ok(O.E.inbox(o).map((x) => x.text).join('|') === want && JSON.stringify(O.E.threadsOf(o).airi.m) === JSON.stringify(E.threadsOf(S).airi.m) && O.E.threadsOf(o).mio.wait === true, 'B11 r3.0.2 (the rollback) opens the lean save with every text and thread state', O.E.inbox(o).length);
    const back = E.load(JSON.parse(newJ)); ok(JSON.stringify(back.phone.threads) === JSON.stringify(S.phone.threads), 'B11 r3.1.1 opens it unchanged');
    const fromOld = E.load(JSON.parse(oldJ)); ok(JSON.stringify(fromOld.phone.threads) === JSON.stringify(S.phone.threads), 'B11 an r3.1.0 save (full old stores) opens unchanged');
    const snap = E.snapshot(S); ok(JSON.stringify(snap.chats) === '{}' && snap.msgs.length === 0, 'B11 undo points (and so backups) carry no old stores after a save');
    /* the Volume 1 keepsake */
    const K = JSON.parse(newJ); Object.assign(K, { slot: 3, flags: { volume1: true }, flow: 'volumeEnd', meta: { saveNo: 9 } }); K.chats = old.chats; K.msgs = old.msgs; K.phone.lh = old.phone.lh; /* a save opened at the ending, last written by r3.1.0 */
    for (let i = 0; i < 30; i++) K.log.push({ kind: 'scene', d: 80, text: 'page ' + i });
    const kr = await IO.keepV1(K); const kl = await IO.keepLoad(3); const ks = kl && kl.keep && kl.keep.st;
    ok(kr.wrote && ks && JSON.stringify(ks.chats) === '{}' && ks.msgs.length === 0 && JSON.stringify(ks.phone.threads) === JSON.stringify(S.phone.threads), 'B11 the keepsake carries the phone, old stores empty', kr);
    ok(K.msgs.length === old.msgs.length && Object.keys(K.chats).length === Object.keys(old.chats).length, 'B11 keeping does not touch the save itself');
    const ko = O.E.load(JSON.parse(JSON.stringify(Object.assign({}, ks, { log: [] })))); ok(O.E.inbox(ko).map((x) => x.text).join('|') === want, 'B11 the rollback reads the keepsake\'s texts');
    const kHeadOld = (() => { const T = Object.assign({}, K); return JSON.stringify(T).length; })(); ok(kl.head.n > 0 && kl.head.n * 2 < kHeadOld, 'B11 keepsake stays packed', kl.head.n); }
  /* B14 one owner for how long a timed plan holds her */
  { const p = { day: 5, at: 1200, where: 'PL-RES-304', who: 'airi', what: 'invite' }; const sp = E.planSpan(p);
    ok(G.cal.planStay === 150 && sp[1] - sp[0] === 150, 'B14 a timed plan (an invite) holds her G.cal.planStay = 150 minutes', sp);
    const keep = G.cal.planStay; G.cal.planStay = 90; const sp2 = E.planSpan(p); G.cal.planStay = keep; ok(sp2[1] - sp2[0] === 90, 'B14 planSpan reads the data value');
    ok(!('stay' in G.invite), 'B14 the unused G.invite.stay is gone'); }
  /* A9/A10 data check moved to qa; unused key gone */
  { ok(!/function validateGame\(/.test(pageSrc) && !/function lifeCheck\(/.test(pageSrc), 'A9 the data check is not shipped in the page');
    ok(typeof E.validateGame === 'function' && JSON.stringify(E.validateGame()) === '[]', 'A9 the tests still run it, clean', E.validateGame && E.validateGame());
    ok(!('members' in G.chat), 'A10 G.chat.members removed'); }
  console.log(`t-r311: ${pass}/${pass + fail}${fail ? ' FAILED' : ''}`); process.exit(fail ? 1 : 0);
})();
