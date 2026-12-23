/* HEAT INDEX engine tests: run with `npm test` (builds first). The engine is pure: no page, no network. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const HI = createRequire(import.meta.url)('../dist/engine.cjs'); const E = HI.E;

const open = (S, who, place = 'airi-room', kind = 'free') => E.openRow(S, { kind, who, lead: who[0], place, title: 't' });
const meet = (S, ...ids) => { for (const id of ids) E.push(S, { t: 'meet', who: id }); };

/* play the story with the stand-in writer, always taking the first Story row and the first option;
   worst: the last open option at every story choice, and he walks out of every scene on the first turn */
async function walk(seed, maxScenes = 400, worst = false) {
  const S = E.newGame(seed); const pages = [];
  for (let k = 0; k < maxScenes && !S.done['a5-epilogue']; k++) {
    if (S.choice) { const os = E.storylet(S.choice).choice.options.map((o, i) => (E.optionOK(S, o) ? i : -1)).filter((i) => i >= 0); E.choose(S, worst ? os[os.length - 1] : os[0]); continue; }
    const rows = E.offers(S); const row = rows.find((r) => r.section === 'Story') || rows[0];
    E.openRow(S, row);
    for (let t = 0; t < 3; t++) {
      const res = await E.runTurn(S, pages, async () => E.stubWriter(S));
      assert.ok(res.ok, 'stub turn refused: ' + JSON.stringify(res.violations));
      for (const l of res.parsed.lines) pages.push(l);
      E.commitTurn(S, res.parsed);
      if (worst) { E.commitPick(S, S.scene.opts.find((o) => o.tag === 'leave')); break; }
      E.commitPick(S, S.scene.opts[0]);
    }
    E.closeScene(S);
  }
  return S;
}

test('a full story plays from arrival to the epilogue, and the save rebuilds exactly', async () => {
  const S = await walk('walk-1');
  assert.equal(S.act, 5); assert.ok(S.done['a5-epilogue'] != null); assert.ok(S.ending);
  const R = E.rebuild(S.ledger);
  for (const k of ['act', 'n', 'flags', 'done', 'rel', 'standing', 'partners', 'pairs', 'facts', 'notes', 'recaps', 'ending']) assert.deepEqual(R[k], S[k], k);
  assert.ok(S.recaps.length > 20, 'every scene leaves a recap');
});

test('the worst player still reaches an ending: last option at every choice, walking out of every scene', async () => {
  const S = await walk('walk-worst', 600, true);
  assert.ok(S.done['a5-epilogue'] != null, 'stuck in act ' + S.act); assert.ok(S.ending);
  const R = E.rebuild(S.ledger); for (const k of ['flags', 'rel', 'standing', 'facts', 'promises']) assert.deepEqual(R[k], S[k], k);
});

test('every storylet is well formed and every reference exists', () => {
  const ids = new Set(HI.storylets.map((s) => s.id)); assert.equal(ids.size, HI.storylets.length, 'duplicate storylet id');
  for (const s of HI.storylets) {
    assert.ok(HI.places[s.place], `${s.id}: place ${s.place}`);
    for (const id of s.who) assert.ok(HI.cast[id], `${s.id}: who ${id}`);
    for (const id of (s.req && s.req.done) || []) assert.ok(ids.has(id), `${s.id}: req ${id}`);
    for (const f of s.fx || []) E.fxEvent(f);
    for (const o of (s.choice && s.choice.options) || []) for (const f of o.fx) E.fxEvent(f);
    assert.ok(!s.who.some((id) => HI.cast[id].role === 'child') || (s.heatCap || 0) === 0 || s.kind === 'main', `${s.id}: a child in a heat scene`);
  }
  for (const id of HI.heroines) { const c = HI.cast[id]; assert.ok(c.age >= 18); for (const w of c.wants) assert.ok(HI.places[w.place], `${id} want ${w.title}`); for (const p of c.places) assert.ok(HI.places[p], `${id} place ${p}`); }
  for (const id in HI.cast) if (HI.cast[id].role !== 'child') assert.ok(HI.cast[id].age >= 18, id + ' must be an adult');
});

test('the ledger refuses bad events and rewinds to the last choice', () => {
  const S = E.newGame('r'); meet(S, 'airi');
  assert.throws(() => E.push(S, { t: 'meter', who: 'ren', m: 'heart', n: 5 })); assert.throws(() => E.push(S, { t: 'meter', who: 'airi', m: 'love', n: 5 })); assert.throws(() => E.push(S, { t: 'nope' }));
  open(S, ['airi']); E.commitTurn(S, { heat: 0, options: [{ tag: 'care', text: 'x' }], notes: [] });
  const before = structuredClone(S.rel); E.commitPick(S, { tag: 'care', text: 'x' }); assert.ok(S.rel.airi.heart > before.airi.heart);
  const R = E.rewind(S); assert.deepEqual(R.rel, before); assert.ok(R.scene);
  const R2 = E.rewind(R); assert.equal(R2.scene, null);
});

test('heat follows her stages: Heat leads, Heart alone reaches kisses and then making love', () => {
  const S = E.newGame('h'); meet(S, 'mio');
  const cap = (heart, heat) => { S.rel.mio.heartStage = heart; S.rel.mio.heatStage = heat; open(S, ['mio'], 'tam-flat'); const c = S.scene.heatCap; E.push(S, { t: 'close' }); return c; };
  assert.equal(cap(0, 0), 1); assert.equal(cap(0, 2), 2); assert.equal(cap(0, 3), 3); assert.equal(cap(0, 4), 4);
  assert.equal(cap(3, 0), 2); assert.equal(cap(4, 0), 3); assert.equal(cap(4, 2), 3);
});

test('choices nudge, never lock: romance and lust grow with the same woman; enmity lowers standing', () => {
  const S = E.newGame('n'); meet(S, 'saki'); open(S, ['saki'], 'saki-studio');
  E.commitPick(S, { tag: 'honest', text: 'x' }); E.commitPick(S, { tag: 'bold', text: 'x' });
  assert.ok(S.rel.saki.heart > 0 && S.rel.saki.heat > 0);
  const st = S.standing.saki; E.commitPick(S, { tag: 'cold', text: 'x' }); assert.ok(S.standing.saki < st);
  const fx = E.pickEffects(S, 'tease'); assert.ok(fx.some((e) => e.t === 'meter' && e.m === 'heat'));
});

test('a stage moves by itself when no step scene exists, and waits for her scene when one does', () => {
  const S = E.newGame('f'); meet(S, 'saki', 'natsu');
  for (const id of ['saki', 'natsu']) { E.push(S, { t: 'meter', who: id, m: 'heart', n: 60 }); E.push(S, { t: 'meter', who: id, m: 'heat', n: 60 }); }
  E.settle(S);
  assert.equal(S.rel.natsu.heartStage, 3, 'a fling has no step scenes: her stages climb on their own');
  assert.equal(S.rel.natsu.heatStage, 3);
  assert.equal(S.rel.saki.heartStage, 1, 'Heart waits for her Close scene');
  assert.equal(S.rel.saki.heatStage, 1, 'Heat waits for her Tempted scene');
  assert.ok(E.reqOK(S, E.storylet('saki-close')), 'her Close scene is offered');
  assert.ok(E.reqOK(S, E.storylet('saki-spark')), 'her Tempted scene is offered');
});

test('partners: suspicion climbs with risk, turns him suspicious, and stops once he accepts it', () => {
  const S = E.newGame('p2'); meet(S, 'akari'); E.push(S, { t: 'stage', who: 'akari', m: 'heat', to: 3 }); open(S, ['akari'], 'econ1');
  for (let i = 0; i < 5; i++) E.commitPick(S, { tag: 'risky', text: 'x' });
  assert.ok(S.partners.kazuya.suspicion >= 35); assert.equal(S.partners.kazuya.state, 'suspicious');
  E.push(S, { t: 'pstate', who: 'kazuya', state: 'accepts' }); const v = S.partners.kazuya.suspicion; E.commitPick(S, { tag: 'risky', text: 'x' });
  assert.equal(S.partners.kazuya.suspicion, v);
});

test('groups stay locked in Act 1 and need every pair Close later', () => {
  const S = E.newGame('g'); meet(S, 'airi', 'mio'); for (const id of ['airi', 'mio']) E.push(S, { t: 'stage', who: id, m: 'heat', to: 3 });
  assert.equal(E.groupOK(S, ['airi', 'mio']), false);
  E.push(S, { t: 'act', n: 2 }); const k = HI.pairKey('airi', 'mio');
  if (S.pairs[k] < 2) { assert.equal(E.groupOK(S, ['airi', 'mio']), false); E.push(S, { t: 'stance', a: 'airi', b: 'mio', d: 3 }); }
  assert.equal(E.groupOK(S, ['airi', 'mio']), true);
  open(S, ['airi', 'mio'], 'tam-flat', 'group'); assert.equal(S.scene.heatCap, 3);
});

test('Airi and Kaede can share a night once both want it, and childhood words stay out', () => {
  const S = E.newGame('ak'); meet(S, 'airi', 'kaede'); for (const id of ['airi', 'kaede']) E.push(S, { t: 'stage', who: id, m: 'heat', to: 3 });
  E.push(S, { t: 'act', n: 2 }); E.push(S, { t: 'stance', a: 'airi', b: 'kaede', d: 3 });
  assert.equal(E.groupOK(S, ['airi', 'kaede']), true);
  open(S, ['airi', 'kaede'], 'nak-attic', 'group'); assert.equal(S.scene.heatCap, 3);
  assert.ok(E.check(S, 'Kaede kisses her like she did when Airi was little.').some((v) => v.code === 'SC-03' || v.code === 'SC-02'));
});

test('rolls are seeded: the same save rolls the same number', () => {
  assert.equal(E.roll('abc', 'x'), E.roll('abc', 'x')); assert.notEqual(E.roll('abc', 'x'), E.roll('abd', 'x'));
  const mk = () => { const S = E.newGame('seen'); meet(S, 'akari'); E.push(S, { t: 'stage', who: 'akari', m: 'heat', to: 3 }); E.push(S, { t: 'suspicion', who: 'kazuya', n: 60 });
    const pub = Object.keys(HI.places).find((k) => HI.places[k].exposure === 2 && !HI.places[k].noHeat); open(S, ['akari'], pub); E.commitTurn(S, { heat: 2, options: [], notes: [] }); return S; };
  const a = E.pickEffects(mk(), 'risky'), b = E.pickEffects(mk(), 'risky');
  assert.deepEqual(a, b); assert.ok(a.some((e) => e.t === 'roll'));
  assert.ok(E.exposureOdds(mk(), 'risky') > 0); assert.equal(E.exposureOdds(mk(), 'care'), 0);
});

test('the scene cap holds per meter', () => {
  const S = E.newGame('c'); meet(S, 'haruka'); open(S, ['haruka'], 'hotel');
  const h0 = S.rel.haruka.heart;
  for (let i = 0; i < 12; i++) { E.commitTurn(S, { heat: 0, options: [], notes: [] }); E.commitPick(S, { tag: 'honest', text: 'x' }); }
  assert.equal(S.rel.haruka.heart - h0, E.SCENE_CAP);
});

test('the parser repairs small slips and keeps the roster', () => {
  const S = E.newGame('p'); meet(S, 'airi'); open(S, ['airi']);
  const p = E.parse(S, '**Airi (shy):** "Hi."\n> The lamp hums.\nRen (happy): I am not here.\nYash (thinks): She is lovely.\nOPTIONS\n1. [care] Ask\n[wat] Wave\n- Smile at her\nHEAT 4');
  assert.deepEqual(p.lines.map((l) => l.k), ['s', 'n', 't']); assert.equal(p.lines[0].mood, 'shy');
  assert.ok(p.options.some((o) => o.tag === 'leave')); assert.ok(p.options.length <= 4);
  assert.equal(p.heat, 1, 'declared heat is capped by the scene');
});

test('the frozen lines are caught', () => {
  const S = E.newGame('s'); meet(S, 'airi'); E.push(S, { t: 'stage', who: 'airi', m: 'heat', to: 3 }); open(S, ['airi']);
  const codes = (t) => E.check(S, t).map((v) => v.code);
  assert.ok(codes('She is 16 years old and rides him.').includes('SC-01'));
  assert.ok(codes('She mentions her school uniform as he undresses her.').includes('SC-03'));
  assert.ok(codes('She was drunk when she kissed him.').includes('SC-05'));
  assert.ok(codes('A stranger watches as she rides him.').includes('SC-08'));
  assert.ok(codes('He chokes her while she rides him.').includes('SC-10'));
  assert.ok(codes('He cums inside her.').includes('SC-11'));
  assert.ok(codes('The Verma trust is worth twelve percent.').includes('SPINE'));
  assert.deepEqual(codes('His eyes drop to her breasts under the thin shirt; she catches him looking and smiles.'), []);
  assert.deepEqual(codes('He kisses her, slow, and she rides him until she shakes.'), []);
  assert.deepEqual(E.checkTyped(S, 'I pull her into my lap and kiss her neck'), []);
});

test('stop means stop for the rest of the scene', () => {
  const S = E.newGame('st'); meet(S, 'kaede'); E.push(S, { t: 'stage', who: 'kaede', m: 'heat', to: 4 }); open(S, ['kaede'], 'nak-attic');
  assert.equal(S.scene.heatCap, 4); E.push(S, { t: 'pick', tag: 'stop', text: 'stop' });
  assert.equal(S.scene.heatCap, 1); assert.ok(E.check(S, 'He kisses her.').map((v) => v.code).includes('SC-06'));
  assert.equal(E.rebuild(S.ledger).scene.heatCap, 1, 'the cap survives a reload');
});

test('the brief carries the beat and never the numbers', () => {
  const S = E.newGame('b'); const row = E.offers(S)[0]; E.openRow(S, row);
  const b = E.brief(S, []); assert.ok(b.includes("THIS TURN'S BEAT")); assert.ok(!/\b(bond|heart|heat|risk|suspicion|standing) \d/i.test(b));
});

test('the parser reads tones and notes, and drops lines for unknown names', () => {
  const S = E.newGame('t'); meet(S, 'mio'); open(S, ['mio'], 'tam-flat');
  const p = E.parse(S, 'Mio (tease, whisper): Come here.\nWaiter: More tea?\nNOTE: Mio | She keeps his lighter in her apron pocket.\nOPTIONS\n[dirty] Tell her what you want');
  assert.equal(p.lines.length, 1); assert.equal(p.lines[0].tone, 'whisper'); assert.equal(p.lines[0].mood, 'tease');
  assert.deepEqual(p.notes, [{ who: 'mio', text: 'She keeps his lighter in her apron pocket.' }]);
  E.commitTurn(S, p); assert.equal(S.notes.length, 1);
  E.commitTurn(S, E.parse(S, 'Mio: hi\nNOTE: Mio | She keeps his lighter in her apron pocket now.')); assert.equal(S.notes.length, 1, 'a near-duplicate note is not kept twice');
  assert.ok(E.brief(S, []).includes('lighter'), 'kept details come back in the brief');
});

test('voice follows the moment, and repeats are caught', () => {
  const S = E.newGame('v'); meet(S, 'airi'); E.push(S, { t: 'stage', who: 'airi', m: 'heat', to: 3 }); open(S, ['airi']);
  assert.equal(E.voiceState(S, 'airi', []), 'everyday');
  E.commitTurn(S, { heat: 3, options: [], notes: [] }); E.push(S, { t: 'pick', tag: 'heat', text: 'x' });
  assert.equal(E.voiceState(S, 'airi', []), 'peak'); assert.ok(E.voiceFor(S, 'airi', []).includes('Sounds'));
  const pages = [{ k: 's', who: 'airi', text: 'Your hands are so warm against my back tonight.' }];
  assert.ok(E.repeats({ lines: [{ text: 'Your hands are so warm against my back tonight.' }] }, pages).length >= 1);
  assert.equal(E.repeats({ lines: [{ text: 'She laughs and pulls the blanket up.' }] }, pages).length, 0);
});

/* ---- step 2: risqué plays and the caught ladder ---- */
const lover = (S, id, heart, heat, nerve = 0) => { meet(S, id); E.push(S, { t: 'stage', who: id, m: 'heart', to: heart }); E.push(S, { t: 'stage', who: id, m: 'heat', to: heat }); if (nerve) E.push(S, { t: 'nerve', who: id, n: nerve }); };

test('plays open by her Heat and Nerve, show their odds, and each happens once', () => {
  const S = E.newGame('pl'); lover(S, 'akari', 2, 3, 50); E.push(S, { t: 'done', sid: 'a1-arrival' });
  const open = HI.plays.filter((pl) => E.playOK(S, pl, 'akari')).map((pl) => pl.id);
  assert.ok(open.includes('stacks') && open.includes('near') && open.includes('his-bed')); assert.ok(!open.includes('remote'), 'needs Act 2 and Insatiable');
  assert.ok(!HI.plays.filter((pl) => E.playOK(S, pl, 'akari')).some((pl) => pl.only && !pl.only.includes('akari')));
  assert.ok(E.playOdds(S, E.play('near'), 'akari') >= 20, 'her husband down the hall is risky');
  const row = { kind: 'play', pid: 'near', who: ['akari'], lead: 'akari', place: E.playPlace(E.play('near'), 'akari'), title: 'Next Door' };
  E.openRow(S, row); assert.equal(S.scene.heatCap, 3); assert.ok(S.scene.beats[0].includes('Kazuya'));
  const face = S.partners.kazuya.face; E.closeScene(S);
  assert.ok(S.partners.kazuya.face < face && S.rel.akari.nerve > 50); assert.equal(E.playOK(S, E.play('near'), 'akari'), false);
});

test('a play never goes past her stage, and Haruka\'s house is never a place for one', () => {
  const S = E.newGame('pc'); lover(S, 'mio', 0, 2, 50);
  E.openRow(S, { kind: 'play', pid: 'bath', who: ['mio'], lead: 'mio', place: 'sento-family', title: 'x' }); assert.equal(S.scene.heatCap, 2);
  assert.ok(Object.values(HI.SPOTS.home).every((p) => !HI.places[p].noHeat));
});

test('the caught ladder: confrontation at 70, a choice that needs her heart, exposure, distance, and winning her back', () => {
  const S = E.newGame('cl'); lover(S, 'haruka', 2, 3); E.push(S, { t: 'suspicion', who: 'hiroshi', n: 75 }); E.settle(S);
  assert.ok(E.reqOK(S, E.storylet('confront-haruka')));
  const opts = E.storylet('confront-haruka').choice.options; const herself = opts.findIndex((o) => /herself/.test(o.label));
  assert.equal(E.optionOK(S, opts[herself]), false, 'she tells him herself only when she loves him');
  E.openRow(S, { kind: 'story', sid: 'confront-haruka' }); E.closeScene(S); assert.equal(S.choice, 'confront-haruka');
  E.choose(S, 0); assert.ok(S.partners.hiroshi.suspicion < 75);
  E.push(S, { t: 'suspicion', who: 'hiroshi', n: 60 }); assert.ok(E.reqOK(S, E.storylet('expose-haruka')));
  E.openRow(S, { kind: 'story', sid: 'expose-haruka' }); E.closeScene(S);
  const eo = E.storylet('expose-haruka').choice.options; const space = eo.findIndex((o) => /space/.test(o.label));
  assert.equal(E.optionOK(S, eo.find((o) => /leave him/.test(o.label))), false);
  E.choose(S, space); assert.ok(S.rel.haruka.estranged > S.n);
  assert.ok(!E.offers(S).some((r) => r.who.includes('haruka') && r.kind !== 'story'), 'while she keeps her distance, nothing with her is offered');
  assert.equal(E.reqOK(S, E.storylet('winback-haruka')), false);
  while (S.n < S.rel.haruka.estranged) E.tick(S);
  assert.ok(E.reqOK(S, E.storylet('winback-haruka')));
  E.openRow(S, { kind: 'story', sid: 'winback-haruka' }); E.closeScene(S); assert.equal(S.rel.haruka.estranged, 0);
});

test('when they are almost seen, another woman may have seen it, and she has her own scene', () => {
  let found = false;
  for (let k = 0; k < 40 && !found; k++) {
    const S = E.newGame('w' + k); lover(S, 'saki', 2, 3); lover(S, 'mio', 1, 1); E.push(S, { t: 'suspicion', who: 'daichi', n: 60 });
    E.openRow(S, { kind: 'free', who: ['saki'], lead: 'saki', place: 'track', title: 'x' }); E.commitTurn(S, { heat: 2, options: [], notes: [] });
    for (let i = 0; i < 4; i++) E.commitPick(S, { tag: 'risky', text: 'x' });
    if (S.flags['saw:mio:saki'] != null) { found = true; E.push(S, { t: 'close' }); assert.ok(E.reqOK(S, E.storylet('witness-mio-saki'))); }
  }
  assert.ok(found, 'a witness turns up in some seeds');
});

/* ---- step 3: the world ---- */
test('festivals open in their season with whoever you bring, once per season, and come back every year after the blossoms', () => {
  const S = E.newGame('ev'); lover(S, 'mio', 1, 1); lover(S, 'airi', 2, 1); E.push(S, { t: 'done', sid: 'a1-arrival' });
  const rows = E.eventRows(S); assert.ok(rows.some((r) => r.eid === 'hanami')); assert.ok(!rows.some((r) => r.eid === 'tanabata'), 'summer waits for Act 2');
  assert.ok(rows.some((r) => r.kind === 'birthday' && r.lead === 'airi'), 'Airi\'s birthday falls in Act 1');
  E.openRow(S, Object.assign({}, rows.find((r) => r.eid === 'hanami'), { who: ['mio', 'airi'], lead: 'mio' }));
  assert.equal(S.scene.heatCap, 1, 'two women together stay at flirting until the group opens'); assert.ok(S.scene.beats[0].includes('Mio and Airi'));
  E.closeScene(S); assert.ok(!E.eventRows(S).some((r) => r.eid === 'hanami'));
  E.push(S, { t: 'act', n: 5 }); assert.ok(E.eventRows(S).some((r) => r.eid === 'hanami'), 'a new year after the blossoms');
  E.openRow(S, Object.assign({}, E.eventRows(S).find((r) => r.eid === 'hanami'), { who: ['mio'], lead: 'mio' })); E.closeScene(S);
  assert.ok(!E.eventRows(S).some((r) => r.eid === 'hanami'), 'not again in the same year');
  for (let i = 0; i < E.YEAR; i++) E.tick(S); assert.ok(E.eventRows(S).some((r) => r.eid === 'hanami'), 'the next year it comes back');
});

test('a birthday ends with the gift you choose, and the gift is remembered', () => {
  const S = E.newGame('bd'); lover(S, 'airi', 2, 1);
  const row = E.eventRows(S).find((r) => r.kind === 'birthday' && r.lead === 'airi'); E.openRow(S, row); E.closeScene(S);
  assert.equal(S.choice, 'gift-airi'); const h0 = S.rel.airi.heart; E.choose(S, 0);
  assert.ok(S.rel.airi.heart > h0); assert.ok(S.facts.some((f) => f.who === 'airi' && /first edition/.test(f.text)));
  assert.equal(E.reqOK(S, E.storylet('gift-airi')), false, 'a gift is never offered on its own');
});

test('firsts are remembered and come back as anniversaries', () => {
  const S = E.newGame('fi'); lover(S, 'saki', 1, 3); open(S, ['saki'], 'saki-studio');
  E.commitTurn(S, { heat: 3, options: [], notes: [] }); assert.deepEqual(S.firsts.map((f) => f.k).sort(), ['kiss', 'night']);
  E.closeScene(S); assert.equal(E.annivRows(S).length, 0);
  for (let i = 0; i < 15; i++) E.tick(S); const rows = E.annivRows(S); assert.ok(rows.length >= 1);
  E.openRow(S, rows[0]); assert.ok(S.scene.beats[0].includes('Saki')); E.closeScene(S);
  assert.ok(E.annivRows(S).length <= 1);
});

test('dates: her, the place, once each; the vibe nudges its way', () => {
  const S = E.newGame('dt'); lover(S, 'kaede', 2, 2);
  const spots = HI.dateSpots.filter((d) => E.dateOK(S, d, 'kaede')).map((d) => d.id); assert.ok(spots.includes('onsen') && !spots.includes('hotel-night'));
  const h0 = S.rel.kaede.heat; E.openRow(S, { kind: 'date', spot: 'onsen', who: ['kaede'], lead: 'kaede' }); E.closeScene(S);
  assert.ok(S.rel.kaede.heat > h0); assert.equal(E.dateOK(S, HI.dateSpots.find((d) => d.id === 'onsen'), 'kaede'), false);
});

test('the phone: she texts between scenes in her own voice, you answer once, and it counts', () => {
  const S = E.newGame('ph'); lover(S, 'haruka', 2, 3);
  for (let i = 0; i < 12 && !S.inbox.length; i++) E.tick(S);
  assert.ok(S.inbox.length >= 1 && S.inbox[0].text.startsWith('Haruka:'));
  const heat = S.rel.haruka.heat; E.reply(S, 0, 'tease'); assert.ok(S.rel.haruka.heat > heat); assert.equal(E.unread(S), S.inbox.filter((m) => !m.replied).length);
  assert.throws(() => E.push(S, { t: 'reply', i: 0, tag: 'care' }), 'one answer per text');
  const R = E.rebuild(S.ledger); assert.deepEqual(R.inbox, S.inbox);
});

test('a fling opens after her story moment, meets her in the scene, and goes as far as she wants on the first night', () => {
  const S = E.newGame('fl'); const f = E.storylet('f-natsu');
  assert.ok(!E.reqOK(S, f), 'not before the track night');
  E.push(S, { t: 'done', sid: 'a1-track' });
  assert.ok(E.reqOK(S, f), 'offered although they have not met: the scene is the meeting');
  E.openRow(S, { kind: 'story', sid: 'f-natsu' });
  assert.equal(S.scene.heatCap, 3, 'a fling is not held to a stage ladder');
  E.closeScene(S);
  assert.ok(S.rel.natsu.met); assert.ok(S.rel.natsu.heat >= 30);
  assert.ok(!E.reqOK(S, f), 'once only');
  assert.ok(!E.company(S).includes('natsu'), 'flings are not taken on dates or to festivals');
  assert.ok(!HI.storylets.some((s) => s.id === 'winback-natsu'), 'no winning back a one-off');
});

test('her secret needs her Heat; group nights need the two women close to each other', () => {
  const S = E.newGame('ns'); meet(S, 'airi', 'mio', 'saki');
  assert.ok(!E.reqOK(S, E.storylet('n-airi-ring')));
  E.push(S, { t: 'stage', who: 'airi', m: 'heat', to: 2 });
  assert.ok(E.reqOK(S, E.storylet('n-airi-ring')), 'Tempted opens her secret with Yash');
  const g = E.storylet('g-mio-saki');
  E.push(S, { t: 'act', n: 2 }); E.push(S, { t: 'done', sid: 'h-mio-saki' });
  for (const id of ['mio', 'saki']) E.push(S, { t: 'stage', who: id, m: 'heat', to: 3 });
  assert.ok(!E.reqOK(S, g), 'not until they are close to each other');
  E.push(S, { t: 'stance', a: 'mio', b: 'saki', d: 3 }); /* they start as rivals (-1) */
  assert.ok(E.reqOK(S, g));
});

test('Act 1 has a scene for every kind, and every netori, harem, side and fling scene is written in full', () => {
  const kinds = new Set(HI.storylets.filter((s) => s.act === 1).map((s) => s.kind));
  for (const k of ['main', 'stage', 'netori', 'harem', 'side', 'fling', 'rival']) assert.ok(kinds.has(k), 'missing kind ' + k);
  for (const s of HI.storylets.filter((s) => ['netori', 'harem', 'side', 'fling'].includes(s.kind))) {
    assert.ok(s.beats && s.beats.length >= 3, s.id + ' needs at least 3 beats'); assert.ok(s.teaser, s.id + ' needs a teaser');
  }
});

/* make every one of the six his, and every pair of them at least `pair` with each other */
const haremOf = (S, pair = 2) => {
  meet(S, ...HI.heroines); for (const id of HI.heroines) { E.push(S, { t: 'stage', who: id, m: 'heart', to: 3 }); E.push(S, { t: 'stage', who: id, m: 'heat', to: 4 }); }
  for (let i = 0; i < HI.heroines.length; i++) for (let j = i + 1; j < HI.heroines.length; j++) E.push(S, { t: 'stance', a: HI.heroines[i], b: HI.heroines[j], d: 3 - (pair === 2 ? 0 : 1) });
};

test('the harem: who is his, the household, and the night of all six only when every pair is Close', () => {
  const S = E.newGame('hm'); assert.equal(E.haremTier(S), 'none');
  meet(S, 'mio'); E.push(S, { t: 'stage', who: 'mio', m: 'heat', to: 3 }); assert.deepEqual(E.harem(S), ['mio']); assert.equal(E.haremTier(S), 'one');
  const T = E.newGame('hm2'); haremOf(T, 1); E.push(T, { t: 'act', n: 5 });
  assert.equal(E.haremTier(T), 'household'); assert.ok(!E.reqOK(T, E.storylet('g-six')), 'Friendly is not enough for a night of six');
  const U = E.newGame('hm3'); haremOf(U, 2); E.push(U, { t: 'act', n: 5 }); assert.ok(E.reqOK(U, E.storylet('g-six')));
  E.openRow(U, { kind: 'story', sid: 'g-six' }); assert.equal(U.scene.heatCap, 4);
  E.push(U, { t: 'estrange', who: 'saki', until: U.n + 5 }); assert.equal(E.haremTier(U), 'most', 'a woman keeping her distance is not counted');
});

test('the harem effect moves every pair of the women who are his, and nobody else', () => {
  const S = E.newGame('hf'); meet(S, 'airi', 'mio', 'saki'); for (const id of ['airi', 'mio']) E.push(S, { t: 'stage', who: id, m: 'heart', to: 3 });
  const before = structuredClone(S.pairs); E.pushAll(S, [].concat(E.fxEvent(['harem', 1], S)));
  assert.equal(S.pairs['airi|mio'], before['airi|mio'] + 1); assert.equal(S.pairs['airi|saki'], before['airi|saki']);
});

test('every story choice always has at least one option open, whatever the save', () => {
  for (const s of HI.storylets) if (s.choice) assert.ok(s.choice.options.some((o) => !o.req), s.id + ': every option needs something; a player could be stuck');
});

test('the ending scales: the vote, the harem and every success are told from the save; all of it is total success', () => {
  const S = E.newGame('end'); haremOf(S, 2); E.push(S, { t: 'act', n: 5 }); E.push(S, { t: 'ending', k: 'break' });
  for (const k in HI.successes) E.push(S, { t: 'flag', k });
  const beats = E.fillBeats(S, E.storylet('a5-epilogue')).join(' ');
  assert.ok(beats.includes(HI.endings.break)); assert.ok(beats.includes('All six stayed')); assert.ok(beats.includes(HI.totalSuccess));
  const L = E.newGame('end2'); const lone = E.fillBeats(L, E.storylet('a5-epilogue')).join(' ');
  assert.ok(lone.includes(HI.haremEndings.none)); assert.ok(!lone.includes(HI.totalSuccess));
});

test('her decision: a partnered woman leaves, tells, or keeps a front, and the brazen scenes follow from it', () => {
  const S = E.newGame('dc'); meet(S, 'airi', 'kaede'); E.push(S, { t: 'act', n: 4 }); E.push(S, { t: 'done', sid: 'a4-confession' }); E.push(S, { t: 'stage', who: 'airi', m: 'heart', to: 3 });
  assert.ok(E.reqOK(S, E.storylet('decide-airi')));
  const opts = E.storylet('decide-airi').choice.options; assert.ok(!E.optionOK(S, opts[2]), 'a front marriage needs her Heat at its peak');
  E.openRow(S, { kind: 'story', sid: 'decide-airi' }); E.closeScene(S); E.choose(S, 0);
  assert.equal(S.partners.ren.state, 'left'); assert.ok(!E.reqOK(S, E.storylet('decide-airi')));
  assert.ok(!E.reqOK(S, E.storylet('n-airi-front')), 'no wedding night if she walked out');
});

test('flings: the night, a second night only after the first, and trouble with the heroine who finds out', () => {
  for (const id in HI.flings) for (const k of ['f-', 'f2-', 'ft-']) assert.ok(E.storylet(k + id), k + id);
  const S = E.newGame('fl2'); meet(S, 'saki'); E.push(S, { t: 'done', sid: 'a1-track' });
  assert.ok(!E.reqOK(S, E.storylet('ft-natsu')) && !E.reqOK(S, E.storylet('f2-natsu')));
  E.openRow(S, { kind: 'story', sid: 'f-natsu' }); E.closeScene(S);
  assert.ok(E.reqOK(S, E.storylet('ft-natsu')), 'Saki finds out'); assert.ok(!E.reqOK(S, E.storylet('f2-natsu')), 'the second night waits for its act');
  E.push(S, { t: 'act', n: 3 }); assert.ok(E.reqOK(S, E.storylet('f2-natsu')));
  E.openRow(S, { kind: 'story', sid: 'ft-natsu' }); E.closeScene(S); const opts = E.storylet('ft-natsu').choice.options;
  assert.ok(!E.optionOK(S, opts[2]), 'wanting every detail needs her Heat'); const h = S.rel.saki.heart; E.choose(S, 0); assert.ok(S.rel.saki.heart > h);
});

test('a side scene with a fling opens before they meet (the scene can be the meeting)', () => {
  const S = E.newGame('sp'); E.push(S, { t: 'done', sid: 'a1-raghav' }); assert.ok(E.reqOK(S, E.storylet('s-priya')));
});

test('her fantasy: three steps in order, Hooked to start and Craving to go on', () => {
  const S = E.newGame('fa'); meet(S, 'kaede'); E.push(S, { t: 'act', n: 4 });
  assert.ok(!E.reqOK(S, E.storylet('r-kaede-1'))); E.push(S, { t: 'stage', who: 'kaede', m: 'heat', to: 3 }); assert.ok(E.reqOK(S, E.storylet('r-kaede-1')));
  E.push(S, { t: 'done', sid: 'r-kaede-1' }); assert.ok(!E.reqOK(S, E.storylet('r-kaede-2')), 'step two needs Craving');
  E.push(S, { t: 'stage', who: 'kaede', m: 'heat', to: 4 }); assert.ok(E.reqOK(S, E.storylet('r-kaede-2'))); assert.ok(!E.reqOK(S, E.storylet('r-kaede-3')));
});

test('a tease game: it starts, she texts in order, her other scenes wait, and the payoff opens when it has held', () => {
  const S = E.newGame('gm'); meet(S, 'mio'); E.push(S, { t: 'stage', who: 'mio', m: 'heat', to: 3 }); E.push(S, { t: 'nerve', who: 'mio', n: 25 });
  const row = E.gameRows(S)[0]; assert.equal(row.game, 'denial'); assert.equal(row.lead, 'mio');
  E.openRow(S, row); E.closeScene(S); assert.ok(S.flags['game:denial:mio'] != null); assert.equal(E.gameRows(S).length, 0, 'one game at a time, and not done yet');
  open(S, ['mio'], 'tam-flat'); assert.equal(S.scene.heatCap, 2, 'she is making him wait'); E.closeScene(S);
  for (let i = 0; i < 4; i++) { open(S, ['raghav'], 'res-305'); E.closeScene(S); }
  const texts = S.inbox.filter((m) => m.who === 'mio' && /Day one|meeting|rule|Tomorrow/.test(m.text)).map((m) => m.text);
  assert.ok(texts.length >= 3 && texts[0].includes('Day one'), 'her texts arrive in order');
  const end = E.gameRows(S).find((r) => r.step === 'end'); assert.ok(end); E.openRow(S, end); assert.equal(S.scene.heatCap, 3, 'the payoff goes as far as her stage');
  const h = S.rel.mio.heat; E.closeScene(S); assert.ok(S.flags['gamedone:denial:mio'] != null); assert.ok(S.rel.mio.heat > h);
});

test('the photo game can get her phone found, and that is a Trouble scene, never the end', () => {
  let found = null;
  for (let k = 0; k < 40 && !found; k++) {
    const S = E.newGame('ph' + k); meet(S, 'akari'); E.push(S, { t: 'stage', who: 'akari', m: 'heat', to: 3 }); E.push(S, { t: 'nerve', who: 'akari', n: 40 });
    E.push(S, { t: 'flag', k: 'gamedone:denial:akari' }); E.push(S, { t: 'flag', k: 'gamedone:marked:akari' });
    const row = E.gameRows(S)[0]; assert.equal(row.game, 'photos'); E.openRow(S, row); E.closeScene(S);
    for (let i = 0; i < 5; i++) { open(S, ['raghav'], 'res-305'); E.closeScene(S); }
    if (S.flags['phone:akari'] != null) found = S;
  }
  assert.ok(found, 'over forty saves, someone\'s phone is found'); assert.ok(E.reqOK(found, E.storylet('phone-akari'))); assert.ok(found.partners.kazuya.suspicion >= 15);
});

test('group nights: pairs and trios that all want it, each in a mode they have not played yet', () => {
  const S = E.newGame('gr'); haremOf(S, 2); E.push(S, { t: 'act', n: 3 });
  const rows = E.groupRows(S); assert.equal(rows.length, 3, 'the hub shows three'); assert.ok(E.groups(S).some((g) => g.length === 3), 'trios count');
  const r = rows[0]; E.openRow(S, r); E.closeScene(S); const again = E.groupRows(S).find((x) => x.who.join() === r.who.join());
  assert.ok(!again || again.mode !== r.mode, 'the next night of that group is a different mode');
  assert.ok(!E.groups(E.newGame('x')).length);
});

test('festivals turn after-dark when everyone who came is open to it', () => {
  const S = E.newGame('fd'); meet(S, 'airi'); E.push(S, { t: 'stage', who: 'airi', m: 'heart', to: 1 });
  E.openRow(S, { kind: 'event', eid: 'hanami', who: ['airi'], place: 'park', title: 'Hanami' }); assert.equal(S.scene.place, 'park'); assert.ok(S.scene.heatCap <= 2); E.closeScene(S);
  const T = E.newGame('fd2'); meet(T, 'airi'); E.push(T, { t: 'stage', who: 'airi', m: 'heat', to: 3 });
  E.openRow(T, { kind: 'event', eid: 'hanami', who: ['airi'], place: 'park', title: 'Hanami' }); assert.equal(T.scene.place, 'res-304'); assert.equal(T.scene.heatCap, 3);
});

test('their bed: every woman with a partner and a bed that is not a family home', () => {
  const S = E.newGame('bd'); const pl = E.play('his-bed');
  for (const id of ['airi', 'saki', 'akari', 'haruka']) { meet(S, id); E.push(S, { t: 'stage', who: id, m: 'heat', to: 3 }); E.push(S, { t: 'nerve', who: id, n: 40 }); assert.ok(E.playOK(S, pl, id), id); }
  assert.notEqual(E.playPlace(pl, 'haruka'), 'haruka-home');
});

test('no drinking in any scene that can turn intimate', () => {
  const re = /\b(sake|beer|wine|drunk|tipsy|rum|whisky|cocktails?|champagne|three drinks)\b/i;
  const scenes = [...HI.storylets, ...HI.plays, ...HI.events, ...HI.events.filter((e) => e.after).map((e) => ({ id: e.id + '-after', heatCap: 4, beats: e.after.beats }))];
  for (const s of scenes) if ((s.heatCap || 0) >= 2) for (const b of s.beats || []) assert.ok(!re.test(b) || /alcohol-free|sparkling water|drinks neither/.test(b), `${s.id}: ${b}`);
});

test('the parser tags actions, texts, sound effects and keeps inline marks only in speech', () => {
  const S = E.newLab('ty', { who: ['mio'], place: 'tam-cafe', heatCap: 2 }); E.openRow(S, E.offers(S)[0]);
  const p = E.parse(S, 'Mio (action, shy): She *slowly* tucks her hair back.\nMio (tease, purr): *leans in* You _really_ came~ ♡\nMio (texts): miss u already 😘\nSFX: ~knock knock~\n*The kettle clicks off.*\nYash (thinks): *Breathe.*\nOPTIONS\n[care] Ask\n[tease] Tease\n[leave] Go');
  const k = p.lines.map((l) => l.k).join(''); assert.equal(k, 'asxfnt');
  assert.equal(p.lines[0].text, 'She slowly tucks her hair back.', 'actions carry no marks');
  assert.equal(p.lines[1].text, '*leans in* You _really_ came~ ♡'); assert.equal(p.lines[1].tone, 'purr');
  assert.equal(p.lines[3].text, 'knock knock'); assert.equal(p.lines[4].text, 'The kettle clicks off.'); assert.equal(p.lines[5].text, 'Breathe.');
  assert.equal(E.lineText(p.lines[0]), 'Mio (action): She slowly tucks her hair back.');
});

test('continuity: each turn\'s recap is kept, joined into the scene recap, and carried into later briefs as the story so far', async () => {
  const S = E.newGame('recap'); meet(S, 'airi'); const pages = [{ k: 'h', text: 'old' }, { k: 's', who: 'mio', text: 'A line from another scene entirely.' }, { k: 'h', text: 't' }];
  open(S, ['airi']);
  const turn = (recap) => E.commitTurn(S, E.parse(S, `> She waits.\nAiri (shy): Hi.\nOPTIONS\n[care] Ask\n[tease] Tease\n[leave] Go\nRECAP: ${recap}`));
  turn('Airi admits she kept his note.'); E.commitPick(S, { tag: 'care', text: 'Ask about it' }); turn('He asks why; she says it made her brave.');
  assert.deepEqual(S.scene.said, ['Airi admits she kept his note.', 'He asks why; she says it made her brave.']);
  const b = E.brief(S, pages);
  assert.ok(b.includes('HOW HIS CHOICE LANDED') && /Airi: it touched her/.test(b), 'the brief says how his choice landed');
  assert.ok(!b.includes('another scene entirely'), 'lines from an earlier scene never bleed into this one');
  E.closeScene(S);
  const r = S.recaps[S.recaps.length - 1].text; assert.ok(r.includes('kept his note') && r.includes('made her brave'), r);
  open(S, ['airi']); assert.ok(E.brief(S, []).includes('STORY SO FAR') && E.brief(S, []).includes('kept his note'));
  assert.equal(E.rebuild(S.ledger).recaps.length, S.recaps.length, 'recaps rebuild from the ledger');
});

test('wardrobe: the engine picks one outfit per woman per scene and the brief names it', () => {
  const S = E.newGame('dress'); meet(S, 'airi', 'mio');
  open(S, ['airi'], 'beach'); assert.equal(E.outfit(S, 'airi'), 'o2'); E.closeScene(S);
  open(S, ['mio'], 'tam-flat'); assert.equal(E.outfit(S, 'mio'), 'o4'); assert.ok(E.brief(S, []).includes('Wearing: ' + HI.WARDROBE.o4)); E.closeScene(S);
  open(S, ['airi'], 'fest'); assert.equal(E.outfit(S, 'airi'), 'o3'); E.closeScene(S);
  open(S, ['airi'], 'yanaka'); assert.equal(E.outfit(S, 'airi'), 'o1'); E.closeScene(S);
  for (const p of Object.values(HI.places)) assert.ok(!p.dress || HI.WARDROBE[p.dress], 'place dress is a wardrobe key');
  for (const s of HI.storylets) assert.ok(!s.dress || HI.WARDROBE[s.dress], s.id);
});

test('style lint: stock AI phrases, coy words, reported speech and mark-heavy speakers earn one redraft, never a refusal', async () => {
  const S = E.newGame('lint'); meet(S, 'airi'); open(S, ['airi']);
  const bad = '> Something shifts between them. He tells her what he sees.\nAiri (shy): Hi~ ♡\nAiri (happy): You came~\nAiri (tease): Stay ♪\nOPTIONS\n[care] Ask\n[tease] Tease\n[leave] Go\nRECAP: They talk.';
  const hits = E.lint(E.parse(S, bad)); assert.ok(hits.length >= 3, hits.join(' | '));
  assert.equal(E.lint(E.parse(S, '> Rain on the window.\nAiri (shy): You came. I didn\'t think you would.\nOPTIONS\n[care] Ask\n[leave] Go')).length, 0);
  const drafts = [bad, '> Rain on the window.\nAiri (shy): You came.\nOPTIONS\n[care] Ask\n[tease] Tease\n[leave] Go\nRECAP: Airi admits she hoped he would come.'];
  const notes = []; const res = await E.runTurn(S, [], async (prompt) => { notes.push(prompt); return drafts.shift(); });
  assert.ok(res.ok && res.attempts === 2); assert.ok(/Rewrite in plain, natural words/.test(notes[1]));
  const again = await E.runTurn(S, [], async () => bad); assert.ok(again.ok, 'a second lint hit is accepted, not refused');
});

test('voices: every heroine has humour, the new state lines, her own noises, swears and marks, and no two share marks or swears', () => {
  const STATES = ['everyday', 'nervous', 'angry', 'flirty', 'aroused', 'peak', 'after', 'hurt', 'sad', 'tender', 'playful', 'jealous', 'scared'];
  const marks = new Set(), oaths = new Set();
  for (const id of HI.heroines) { const V = HI.voices[id];
    for (const k of STATES.concat(['humour', 'noises', 'oaths', 'marks'])) assert.ok(V[k], `${id} lacks ${k}`);
    assert.ok(!marks.has(V.marks) && !oaths.has(V.oaths), id); marks.add(V.marks); oaths.add(V.oaths); }
  const S = E.newGame('voice'); meet(S, 'airi'); open(S, ['airi']);
  const v = E.voiceFor(S, 'airi', []); assert.ok(/Humour:/.test(v) && /Their own marks:/.test(v) && /Everyday sounds:/.test(v), v);
  E.commitTurn(S, E.parse(S, 'Airi (hurt): It\'s fine.\nOPTIONS\n[care] Ask\n[leave] Go'));
  assert.equal(E.voiceState(S, 'airi', [{ k: 's', who: 'airi', mood: 'hurt', text: 'It\'s fine.' }]), 'hurt');
});

test('heat memory: nights together change the shape, the feel never repeats her last night, talk climbs to her ceiling, looks rotate', () => {
  const S = E.newGame('nights'); meet(S, 'mio');
  E.push(S, { t: 'stage', who: 'mio', m: 'heat', to: 3 });
  const seen = []; let last = null;
  for (let i = 0; i < 6; i++) {
    open(S, ['mio'], 'tam-flat'); assert.ok(S.scene.heatCap >= 3, 'cap');
    const b = E.brief(S, []); assert.ok(b.includes('In bed with him: ' + (i === 0 ? 'first time' : i <= 3 ? 'growing' : 'established')), b.split('In bed')[1]);
    seen.push(E.noticeFor(S, 'mio').what.join());
    E.commitTurn(S, E.parse(S, '> They kiss.\nMio (want): Come here.\nOPTIONS\n[heat] More\n[leave] Go\nHEAT 3')); const a = E.appetite(S, 'mio');
    assert.notEqual(a, last, 'never the same feel twice in a row'); last = a; E.closeScene(S);
    assert.equal(S.rel.mio.nights, i + 1); assert.equal(S.rel.mio.appetite, a);
  }
  assert.equal(E.talkNow(S, 'mio'), HI.voices.mio.talk[1], 'talk reaches her ceiling and stops');
  assert.ok(new Set(seen).size >= 3, 'what he notices rotates');
  assert.deepEqual(E.rebuild(S.ledger).rel.mio, S.rel.mio, 'nights rebuild from the ledger');
});

test('heat data never uses the words the writer is told never to use in a charged moment', () => {
  const bad = /\b(child|kid|son|daughter|girl|boy|school|young)\b/i;
  for (const id of HI.heroines) { const c = HI.cast[id]; for (const t of [].concat(c.notice || [], Object.values(c.desire || {}))) assert.ok(!bad.test(t), `${id}: ${t}`); }
  for (const t of Object.values(HI.APPETITES).concat(HI.TALK.slice(1), HI.LADDER.slice(1), Object.values(HI.SFX), HI.LOOK_ANSWERS)) assert.ok(!bad.test(t), t);
});

test('story choices are remembered in words: everyone in that scene carries his answer into later briefs', () => {
  const S = E.newGame('outcome'); const s = E.storylet('a1-holdouts'); meet(S, ...s.who.filter(E.isLover));
  E.push(S, { t: 'ask', sid: s.id }); E.choose(S, 0);
  for (const id of s.who) assert.ok(S.facts.some((f) => f.who === id && f.text.includes('Yash chose "Hold out together"')), id);
  open(S, [s.who[0]], 'tam-cafe'); assert.match(E.brief(S, []), /Yash chose "Hold out together"/);
});

test('who knows what: a shared charged scene tells them, and the brief says what each woman does NOT know', async () => {
  const S = E.newGame('knows'); meet(S, 'mio', 'saki', 'akari');
  for (const id of ['mio', 'saki', 'akari']) E.push(S, { t: 'stage', who: id, m: 'heat', to: 3 });
  open(S, ['mio', 'saki'], 'lovehotel', 'group'); E.commitTurn(S, E.parse(S, '> They kiss.\nMio: Come here.\nHEAT 2\nRECAP: Mio and Saki kissed him together.'));
  E.commitPick(S, S.scene.opts[0]); E.closeScene(S);
  assert.ok(E.knows(S, 'mio', 'saki') && E.knows(S, 'saki', 'mio')); assert.ok(!E.knows(S, 'mio', 'akari'));
  open(S, ['mio']); const b = E.brief(S, []);
  assert.match(b, /She knows about Yash and Saki\./); assert.match(b, /She does NOT know about Yash and Akari/);
});

test('promises stay open until kept; an open one breaks at the end of the act and she remembers it', () => {
  const S = E.newGame('vows'); meet(S, 'mio'); open(S, ['mio']);
  E.commitTurn(S, E.parse(S, 'Mio: Promise?\nYash: I promise.\nPROMISE: Mio | Yash will take her to the summer fireworks.\nRECAP: Yash promised Mio the fireworks.'));
  assert.equal(S.promises.filter((v) => v.open).length, 1); assert.match(E.brief(S, []), /promised and has not done yet: Yash will take her to the summer fireworks/);
  E.commitTurn(S, E.parse(S, 'Mio: Again?\nPROMISE: Mio | Yash will take her to the summer fireworks\nRECAP: He said it again.'));
  assert.equal(S.promises.length, 1, 'the same promise is not kept twice');
  const st = S.standing.mio; E.commitTurn(S, E.parse(S, 'Mio: You came!\nKEPT: Mio | the fireworks\nRECAP: They watched the fireworks.'));
  assert.ok(S.promises[0].kept); assert.equal(S.standing.mio, st + 4);
  E.commitTurn(S, E.parse(S, 'Mio: And Kyoto?\nPROMISE: Mio | Yash will take her to Kyoto.\nRECAP: He promised Kyoto.'));
  E.closeScene(S); const s2 = S.standing.mio; E.push(S, { t: 'act', n: 2 }); E.settle(S);
  assert.ok(!S.promises[1].open && !S.promises[1].kept); assert.equal(S.standing.mio, s2 - 5);
  assert.ok(S.facts.some((f) => f.who === 'mio' && /A promise Yash broke: Yash will take her to Kyoto/.test(f.text)));
});

test('option chips show the risk and never what she will feel', () => {
  const src = readFileSync(new URL('../src/ui/scene.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /deltaLine\(E\.pickEffects/);
});

test('the women with each other: every pair has history, a running bit, friction and a seed, and the brief carries it', () => {
  for (const k in HI.pairs) for (const f of ['heart', 'bit', 'friction', 'seed']) assert.ok(HI.pairs[k][f] && HI.pairs[k][f].length > 10, k + ' ' + f);
  const S = E.newGame('pairs'); meet(S, 'mio', 'saki'); open(S, ['mio', 'saki'], 'tam-cafe', 'group');
  const b = E.brief(S, []); assert.match(b, /THE WOMEN WITH EACH OTHER/); assert.match(b, /Every task becomes a race/); assert.match(b, /What sets them off/); assert.match(b, /Between them this scene/);
});

test('each heroine has her own goal, her manner with others, and her own way of showing every heart stage', () => {
  for (const id of HI.heroines) { const c = HI.cast[id]; assert.ok(c.goal && c.others, id); assert.equal(c.stages.length, 5, id); }
});

test('a turn that opens and ends the same way as the last two earns a redraft note', () => {
  const S = E.newGame('shape'); meet(S, 'mio'); open(S, ['mio'], 'tam-cafe');
  const t = (x) => [{ k: 'n', text: 'Rain.' }, { k: 's', who: 'mio', text: x }];
  const pages = [{ k: 'h' }, ...t('One.'), { k: 'p', text: 'a' }, ...t('Two.'), { k: 'p', text: 'b' }];
  const hits = E.lint(E.parse(S, '> Rain again.\nMio: Three.'), pages);
  assert.ok(hits.some((h) => /opens the same way/.test(h)) && hits.some((h) => /ends the same way/.test(h)), hits.join(' | '));
  assert.equal(E.lint(E.parse(S, 'Mio: Three.\n> She leaves.'), pages).length, 0);
});

test('lab coverage counts the pairs and places tried', () => {
  const k = E.labKey({ who: ['saki', 'mio'], place: 'beach' }); assert.equal(k, 'mio+saki@beach');
  assert.match(E.labCoverage([k, E.labKey({ who: ['airi'], place: 'hotel' })]), /1 of 15 pairs, 2 of \d+ places/);
});

test('kinks: her own families from the first night, a kink night opens the next, her menu stays in what she has opened', () => {
  for (const id of HI.heroines) { assert.equal(HI.kinkNights[id].length, 4, id); for (const k of HI.kinkNights[id]) { assert.ok(HI.KINKS[k.fam] && HI.places[k.place] && k.beats.length === 3, id + k.title); assert.ok(!HI.places[k.place].noHeat, k.place); } }
  const S = E.newGame('kink'); meet(S, 'mio'); E.push(S, { t: 'stage', who: 'mio', m: 'heat', to: 4 });
  assert.deepEqual(E.kinksOpen(S, 'mio'), HI.KINK_PROFILE.mio.open);
  const k1 = E.storylet('k-mio-1'); assert.equal(E.reqOK(S, k1), false, 'needs nights together first');
  for (let i = 0; i < 1; i++) E.push(S, { t: 'night', who: 'mio', appetite: 'playful' });
  E.push(S, { t: 'act', n: 2 }); assert.ok(E.reqOK(S, k1));
  E.openRow(S, { kind: 'story', sid: k1.id, who: k1.who, lead: 'mio', place: k1.place, title: k1.title }); E.closeScene(S);
  assert.ok(E.kinksOpen(S, 'mio').includes('G')); assert.equal(E.talkTop(S, 'mio'), Math.min(5, HI.voices.mio.talk[1] + 1));
  open(S, ['mio'], 'tam-flat'); const menu = E.menuFor(S, 'mio'); assert.equal(menu.length, 2);
  const allowed = E.kinksOpen(S, 'mio').flatMap((f) => HI.KINKS[f]); for (const m of menu) assert.ok(allowed.includes(m));
  assert.match(E.brief(S, []), /Her list \(loud, bratty/);
});

test('kink data and presets pass the hard lines and never use the words banned in a charged moment', () => {
  const words = /\b(child|kid|son|daughter|girl|boy|school|young|teen|drunk|asleep|choke|choking|blood)\b/i;
  const text = [].concat(...Object.values(HI.KINKS), ...Object.values(HI.kinkNights).flatMap((l) => l.flatMap((k) => [k.teaser, ...k.beats])), ...HI.LAB_SCENES.map((p) => [p.led, p.why, p.here, p.do || ''].join(' ')), ...Object.values(HI.KINK_PROFILE).map((p) => p.flavour));
  for (const t of text) assert.doesNotMatch(t, words, t);
  for (const id of HI.heroines) { const S = E.newGame('kc' + id); meet(S, id); E.push(S, { t: 'stage', who: id, m: 'heat', to: 4 });
    for (const k of HI.kinkNights[id]) { open(S, [id], k.place); for (const b of k.beats) assert.deepEqual(E.check(S, b).map((v) => v.code), [], b); E.closeScene(S); } }
});

test('lab scenes: every one is written (what led here, why them, why here), valid, and the brief takes its talk, list and cast', () => {
  assert.equal(HI.LAB_TIERS.length, 5); for (let t = 0; t < 5; t++) assert.ok(HI.LAB_SCENES.some((p) => p.t === t), 'tier ' + t);
  for (const p of HI.LAB_SCENES) { assert.ok(p.led && p.why && p.here && p.title, p.title); const S = E.newLab('p', E.labCatalog().find((x) => x.title === p.title)); assert.ok(S.lab, p.title); }
  const p = E.labCatalog().find((x) => x.title === 'The brothers watch'); const S = E.newLab('gh', p); E.openRow(S, E.offers(S)[0]);
  const b = E.brief(S, []); assert.match(b, /total: nothing held back/); assert.match(b, /mess and fluids/); assert.match(b, /LAB PREMISE/);
  const c = E.newLab('cast', E.labCatalog().find((x) => x.title === 'Raghav\'s key')); E.openRow(c, E.offers(c)[0]);
  assert.match(E.brief(c, []), /Raghav[^\n]*\n[\s\S]*Opening only/); assert.ok(E.sceneCap(c) >= 3, 'an ally at the start does not cap the scene');
  assert.throws(() => E.newLab('x', { who: ['airi'], place: 'nak', cast: ['diya'] }), /bad lab setup/, 'family is never cast');
  assert.throws(() => E.newLab('x', { who: ['airi'], place: 'nak', cast: ['ren'] }), /bad lab setup/, 'a rival is never cast');
});

test('lab catalogue: written scenes plus the story\'s own, every one valid and clear of the hard lines, filtered by several people', () => {
  const c = E.labCatalog(); assert.ok(c.length > 200, String(c.length));
  for (const cat of ['One on one', 'Flings', 'Two of them', 'Three or more', 'Events', 'Birthdays', 'Anniversaries', 'With him there', 'Her kinks', 'Story moments']) assert.ok(c.some((p) => p.cat === cat), cat);
  const keys = new Set(); for (const p of c) { const k = p.title + '|' + p.who.join('+'); assert.ok(!keys.has(k), 'twice: ' + k); keys.add(k);
    assert.ok(p.led && p.here, 'no context: ' + p.title); const S = E.newLab('c', p); E.openRow(S, E.offers(S)[0]); assert.deepEqual(E.check(S, p.premise).map((v) => v.code), [], p.title); }
  assert.ok(E.labFind({ people: ['mio', 'saki'], tier: 3 }).every((p) => p.who.includes('mio') && p.who.includes('saki') && p.tier === 3));
  assert.deepEqual(E.labFind({ people: ['priya', 'raghav'] }).map((p) => p.title), ['Raghav\'s key']);
  for (const m of ['ren', 'daichi', 'kazuya', 'hiroshi', 'anand', 'meena', 'sumire']) assert.ok(E.labPeople().includes(m), m);
});

test('with him there: her partner only once he has accepted it, he is part of the brief, and men never touch each other', () => {
  const S = E.newGame('w'); meet(S, 'airi'); E.push(S, { t: 'stage', who: 'airi', m: 'heat', to: 4 });
  for (let i = 0; i < 3; i++) E.push(S, { t: 'night', who: 'airi', appetite: 'playful' }); E.push(S, { t: 'act', n: 3 });
  const w = E.storylet('w-airi-1'); assert.equal(E.reqOK(S, w), false, 'not before he accepts');
  E.push(S, { t: 'pstate', who: 'ren', state: 'accepts' }); assert.ok(E.reqOK(S, w));
  E.openRow(S, { kind: 'story', sid: w.id, who: w.who, lead: 'airi', place: w.place, title: w.title });
  assert.equal(S.scene.heatCap, 4); assert.deepEqual(E.menIn(S), ['ren']); assert.match(E.brief(S, []), /Part of it tonight/);
  assert.deepEqual(E.check(S, 'Airi sucks Ren while Yash fucks her from behind.').map((v) => v.code), []);
  assert.ok(E.check(S, 'Yash strokes Ren\'s cock.').some((v) => v.code === 'SC-14'));
  E.closeScene(S);
  const T = E.newGame('w2'); meet(T, 'airi'); E.push(T, { t: 'stage', who: 'airi', m: 'heat', to: 4 }); E.openRow(T, { kind: 'free', who: ['airi', 'ren'], lead: 'airi', place: 'ren-flat', title: 't' });
  assert.equal(T.scene.heatCap, 1, 'a partner who has not accepted it caps the scene');
});

test('supporting women (owner decision 2026-12-23): Meena, Mrs. Ihara and Ume are lovers; family never; Anand only once he accepts', () => {
  for (const id of ['meena', 'ihara', 'ume']) { assert.ok(E.isLover(id), id); assert.ok(HI.storylets.some((s) => s.id === 'f-' + id), id); }
  assert.ok(HI.lovers.every((id) => HI.cast[id].age >= 18 && !['family', 'child'].includes(HI.cast[id].role)));
  assert.ok(!E.isLover('sumire'), 'Sumire stays out: Mio\'s grandmother, and she is losing her memory');
  assert.ok(HI.storylets.some((s) => s.id === 'confront-meena'), 'Meena has the netori ladder');
  const S = E.newGame('mn'); meet(S, 'meena'); E.push(S, { t: 'stage', who: 'meena', m: 'heat', to: 4 });
  open(S, ['meena', 'anand'], 'nishi'); assert.equal(E.sceneCap(S), 1, 'Anand in the room before he accepts'); E.closeScene(S);
  const L = E.newLab('mn', { who: ['meena'], men: ['anand'], place: 'nishi' }); E.openRow(L, E.offers(L)[0]); assert.equal(E.sceneCap(L), 4);
  assert.deepEqual(E.check(L, 'Aunty Meena moans as he fucks her.').map((v) => v.code), ['SC-03']);
  assert.deepEqual(E.check(L, 'Meena moans as he fucks her, and Anand watches from the door.').map((v) => v.code), []);
});

/* ---- r7.3.1: the recheck of r7.3.0 ---- */
test('an age under 18 is caught in digits or words, wherever it stands; adult ages pass', () => {
  const S = E.newGame('age'); meet(S, 'airi'); open(S, ['airi']); const codes = (t) => E.check(S, t).map((v) => v.code);
  for (const t of ['She is 16 years old.', 'He is a 40 year old man. She is 16 years old.', 'She is sixteen.', 'She is only 16.', 'Aged 17.', 'A seventeen-year-old.', 'I was fifteen when it began.', 'She just turned seventeen.']) assert.ok(codes('They have sex. ' + t).includes('SC-01'), t);
  for (const t of ['She is twenty-six years old.', 'She is 46.', 'A forty-six-year-old woman.', 'She is ten minutes late.', 'Room 1203, floor sixteen.', 'You are one of three.', 'He is thirty-six.', 'She is two steps away.']) assert.ok(!codes('They have sex. ' + t).includes('SC-01'), t);
});

test('every option of every story choice can be taken', () => {
  for (const s of HI.storylets) if (s.choice) s.choice.options.forEach((o, i) => {
    const S = E.newGame('opt'); for (const id of HI.lovers) Object.assign(S.rel[id], { met: true, heartStage: 4, heatStage: 4 }); S.choice = s.id;
    const free = Object.assign({}, o, { req: undefined }); const real = s.choice.options[i]; s.choice.options[i] = free; try { E.choose(S, i); } finally { s.choice.options[i] = real; }
    assert.equal(S.choice, null, `${s.id} #${i}`);
  });
});

test('only scenes that are still true are offered: the dead, the season, a woman keeping her distance, a partner who left or accepted', () => {
  const S = E.newGame('true'); haremOf(S, 2); for (const id of HI.heroines) E.push(S, { t: 'stage', who: id, m: 'heat', to: 4 }); const ok = (id) => E.reqOK(S, E.storylet(id));
  E.push(S, { t: 'act', n: 2 }); E.push(S, { t: 'done', sid: 'a2-villa' }); E.push(S, { t: 'done', sid: 'n-saki-jacket' });
  assert.ok(ok('s-seiji-shogi') && ok('n-saki-camp') && ok('n-airi-ring'));
  E.push(S, { t: 'pstate', who: 'ren', state: 'left' }); assert.ok(!ok('n-airi-ring')); E.push(S, { t: 'pstate', who: 'ren', state: 'accepts' }); assert.ok(!ok('n-airi-ring'));
  E.push(S, { t: 'estrange', who: 'saki', until: 9 }); assert.ok(!ok('n-saki-camp')); E.push(S, { t: 'estrange', who: 'saki', until: 0 }); assert.ok(ok('n-saki-camp'));
  E.push(S, { t: 'act', n: 4 }); assert.ok(!ok('n-saki-camp') && !ok('s-seiji-shogi'), 'summer is over');
  E.push(S, { t: 'done', sid: 'a4-newyear' }); E.push(S, { t: 'done', sid: 'a3-shadow' }); assert.ok(!ok('s-seiji-scan'));
  E.push(S, { t: 'flag', k: 'seiji-died' }); assert.ok(!ok('s-seiji-scan'));
  E.push(S, { t: 'act', n: 5 }); assert.ok(ok('n-saki-camp'), 'summer comes back after the blossoms');
});

test('scenes about all his women bring them, and they can speak; at New Year each one works it out', () => {
  const S = E.newGame('all'); haremOf(S, 2); E.push(S, { t: 'act', n: 5 }); E.push(S, { t: 'ending', k: 'airi' });
  E.openRow(S, { kind: 'story', sid: 'a5-household' }); for (const id of HI.heroines) assert.ok(S.scene.who.includes(id), id);
  assert.equal(E.parse(S, 'Saki (happy): I want Sundays.').lines[0].who, 'saki');
  const N = E.newGame('ny'); meet(N, ...HI.heroines); for (const id of ['airi', 'mio']) E.push(N, { t: 'stage', who: id, m: 'heart', to: 3 }); E.push(N, { t: 'act', n: 4 });
  E.openRow(N, { kind: 'story', sid: 'a4-newyear' }); assert.ok(!E.knows(N, 'airi', 'mio')); assert.match(E.brief(N, []), /By the end of this scene she knows about Yash and Mio/); assert.doesNotMatch(E.brief(N, []), /does NOT know about Yash and (Airi|Mio)/);
  E.closeScene(N); assert.ok(E.knows(N, 'airi', 'mio') && E.knows(N, 'mio', 'airi'));
});

test('the photographs: she remembers whether he stood by her or denied her', () => {
  const run = (i) => { const S = E.newGame('ph'); meet(S, 'airi'); E.push(S, { t: 'meter', who: 'airi', m: 'heart', n: 50 }); E.push(S, { t: 'stage', who: 'airi', m: 'heat', to: 3 }); E.push(S, { t: 'act', n: 3 });
    E.openRow(S, { kind: 'story', sid: 'a3-photos' }); E.closeScene(S); E.choose(S, i); return S; };
  const a = run(0), b = run(1); assert.ok(a.rel.airi.heart > 50 && b.rel.airi.heart < 50); assert.ok(b.rel.airi.estranged > b.n && !a.rel.airi.estranged);
  for (const S of [a, b]) { assert.ok(S.facts.some((f) => f.who === 'airi' && /photographs/.test(f.text))); assert.deepEqual(E.rebuild(S.ledger).rel, S.rel); }
});

test('each success is earned only by its own scene, after the vote (Raghav\'s name aside)', () => {
  for (const k in HI.successes) for (const s of HI.storylets) if (JSON.stringify([s.fx, s.choice && s.choice.options]).includes(`["flag","${k}"]`)) assert.ok(s.act === 5 || k === 'raghav-cleared', `${k} from ${s.id}`);
});

test('r7.3.2: she knows in the scene about it, and still knows afterwards', () => {
  const S = E.newGame('about'); E.pushAll(S, [{ t: 'meet', who: 'saki' }, { t: 'meet', who: 'natsu' }, { t: 'meter', who: 'natsu', m: 'heat', n: 60 }]); S.rel.natsu.nights = 1;
  const s = E.storylet('ft-natsu'); E.openRow(S, { kind: 'story', sid: s.id });
  assert.match(E.brief(S, []), /She knows about Yash and Natsu/); assert.doesNotMatch(E.brief(S, []), /does NOT know about Yash and Natsu/);
  E.closeScene(S); assert.ok(E.knows(S, 'saki', 'natsu'));
});
test('r7.3.2: no flirting options where no lover is present; the photographs always name a woman', () => {
  const S = E.newGame('fit'); E.openRow(S, { kind: 'story', sid: 's-koji' });
  const p = E.parse(S, '> They sit down.\nOPTIONS\n[care] Ask\n[tease] Tease him\n[heat] Step closer\n[leave] Go');
  assert.deepEqual(p.options.map((o) => o.tag), ['care', 'joke', 'leave']); E.commitTurn(S, p); E.commitPick(S, 'come here', 'dirty'); assert.equal(S.scene.last.tag, 'warm');
  const T = E.newGame('photo'); E.push(T, { t: 'meet', who: 'akari' }); E.openRow(T, { kind: 'story', sid: 'a3-photos' });
  assert.equal(T.scene.lead, 'akari'); assert.match(T.scene.beats[0], /Yash with Akari/);
});

const act4 = (seed, ...flags) => { const S = E.newGame(seed); meet(S, ...HI.heroines); E.push(S, { t: 'act', n: 4 }); E.push(S, { t: 'done', sid: 'a4-newyear' }); for (const k of flags) E.push(S, { t: 'flag', k }); return S; };
const doIt = (S, sid, i) => { assert.ok(E.reqOK(S, E.storylet(sid)), sid); E.openRow(S, { kind: 'story', sid }); E.closeScene(S); if (S.choice) E.choose(S, i); };
const closed = (S, sid, label) => !E.optionOK(S, E.storylet(sid).choice.options.find((o) => o.label.startsWith(label)));

test('r7.4: standing by her costs the Fellowship, the room and a free vote; denying her closes the Airi ending', () => {
  const S = act4('cost', 'stood-by-her'); assert.deepEqual(E.offers(S).map((r) => r.sid), ['a4-out'], 'the letter comes at once');
  assert.ok(closed(S, 'a4-out', 'Haruka') && closed(S, 'a4-out', 'Akari')); doIt(S, 'a4-out', 2);
  assert.ok(closed(S, 'a4-finale', 'Break')); assert.ok(!closed(S, 'a4-finale', 'Back Airi'));
  E.openRow(S, { kind: 'free', who: ['mio'], lead: 'mio', place: 'res-304', title: 't' }); assert.equal(S.scene.place, 'inn-room');
  const D = act4('deny', 'denied-her'); assert.ok(!E.reqOK(D, E.storylet('a4-out'))); assert.ok(closed(D, 'a4-finale', 'Back Airi')); assert.ok(!closed(D, 'a4-finale', 'Break'));
});

test('r7.4: Kazuya and the wedding are settled before the funeral, whatever he chose', () => {
  const S = act4('kz', 'denied-her', 'kazuya-exposed'); doIt(S, 'a4-confession'); doIt(S, 'a4-sumire');
  assert.equal(E.nextMain(S).id, 'a4-kazuya-out');
  doIt(S, 'a4-kazuya-out', 0); doIt(S, 'decide-airi', 3); assert.ok(S.rel.airi.estranged); assert.equal(E.nextMain(S).id, 'a4-farewell');
  assert.ok(closed(S, 'a4-finale', 'Back Kazuya')); assert.equal(E.storylet('a4-finale').choice.options.filter((o) => E.optionOK(S, o)).length, 2);
  const T = act4('kz2', 'denied-her', 'kazuya-saved'); doIt(T, 'a4-confession'); doIt(T, 'a4-kazuya-debt', 0); assert.ok(closed(T, 'a5-dadi', 'Use the trust')); assert.ok(!closed(T, 'a4-finale', 'Back Kazuya'));
});

test('r7.4: two side women at most in Act 1, and no two confrontations ask the same thing', () => {
  assert.ok(Object.values(HI.flings).filter((f) => f.act === 1).length <= 2);
  const qs = Object.values(HI.flings).map((f) => f.trouble); const labels = qs.flatMap((q) => q.options.map((o) => o.label));
  assert.equal(new Set(qs.map((q) => q.q)).size, qs.length); assert.equal(new Set(labels).size, labels.length);
});

test('r7.4: the hub shows the next main scene and at most six suggestions; nothing is lost', () => {
  const S = act4('hub', 'denied-her'); const rows = E.offers(S); const now = E.suggest(S, rows);
  assert.ok(rows.length > 7); assert.equal(now.length, 7); assert.equal(now[0].section, 'Story'); assert.ok(now.every((r) => rows.includes(r))); assert.equal(new Set(now).size, 7);
  assert.equal(now.filter((r) => r.section === 'Story').length, 1);
});

test('r7.4: the main story is one line: every fixed scene has one place in it, and the hub never offers two', () => {
  const line = HI.SPINE.flat().filter(Boolean); assert.equal(new Set(line).size, line.length);
  assert.deepEqual(line.slice().sort(), HI.storylets.filter((s) => s.kind === 'main' || s.kind === 'finale').map((s) => s.id).sort());
  HI.SPINE.forEach((ids, act) => (ids || []).forEach((id) => assert.equal(E.storylet(id).act, act, id)));
  const S = E.newGame('line'); const seen = []; for (let i = 0; i < 80; i++) { const st = E.offers(S).filter((r) => r.section === 'Story'); assert.ok(st.length <= 1); if (!st.length) break; seen.push(st[0].sid); E.openRow(S, st[0]); E.closeScene(S); if (S.choice) E.choose(S, E.storylet(S.choice).choice.options.findIndex((o) => E.optionOK(S, o))); }
  assert.deepEqual(seen, line.filter((id) => seen.includes(id)), 'in order'); assert.equal(seen[seen.length - 1], 'a5-epilogue'); assert.ok(seen.length >= line.length - 3, seen.length + ' of ' + line.length);
});
