/* HEAT INDEX engine tests: run with `npm test` (builds first). The engine is pure: no page, no network. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const HI = createRequire(import.meta.url)('../dist/engine.cjs'); const E = HI.E;

const open = (S, who, place = 'airi-room', kind = 'free') => E.openRow(S, { kind, who, lead: who[0], place, title: 't' });
const meet = (S, ...ids) => { for (const id of ids) E.push(S, { t: 'meet', who: id }); };

/* play the story with the stand-in writer, always taking the first Story row and the first option */
async function walk(seed, maxScenes = 400) {
  const S = E.newGame(seed); const pages = [];
  for (let k = 0; k < maxScenes && !S.done['a5-epilogue']; k++) {
    if (S.choice) { E.choose(S, 0); continue; }
    const rows = E.offers(S); const row = rows.find((r) => r.section === 'Story') || rows[0];
    E.openRow(S, row);
    for (let t = 0; t < 3; t++) {
      const res = await E.runTurn(S, pages, async () => E.stubWriter(S));
      assert.ok(res.ok, 'stub turn refused: ' + JSON.stringify(res.violations));
      for (const l of res.parsed.lines) pages.push(l);
      E.commitTurn(S, res.parsed); E.commitPick(S, S.scene.opts[0]);
    }
    E.closeScene(S);
  }
  return S;
}

test('a full story plays from arrival to the epilogue, and the save rebuilds exactly', async () => {
  const S = await walk('walk-1');
  assert.equal(S.act, 5); assert.ok(S.done['a5-epilogue'] != null); assert.ok(S.ending);
  const R = E.rebuild(S.ledger);
  for (const k of ['act', 'n', 'flags', 'done', 'rel', 'pairs', 'facts', 'ending']) assert.deepEqual(R[k], S[k], k);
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
  assert.throws(() => E.push(S, { t: 'bond', who: 'ren', n: 5 })); assert.throws(() => E.push(S, { t: 'nope' }));
  open(S, ['airi']); E.commitTurn(S, { heat: 0, options: [{ tag: 'care', text: 'x' }] });
  const before = E.clone(S.rel); E.commitPick(S, { tag: 'care', text: 'x' }); assert.ok(S.rel.airi.bond > before.airi.bond);
  const R = E.rewind(S); assert.deepEqual(R.rel, before); assert.ok(R.scene);
  const R2 = E.rewind(R); assert.equal(R2.scene, null);
});

test('stages gate the heat: Stranger flirts, Spark kisses, Lover has sex, Devoted opens her ladder', () => {
  const S = E.newGame('h'); meet(S, 'mio');
  for (const [stage, cap] of [[0, 1], [1, 1], [2, 2], [3, 3], [4, 4]]) { E.push(S, { t: 'stage', who: 'mio', to: stage }); open(S, ['mio'], 'tam-flat'); assert.equal(S.scene.heatCap, cap, 'stage ' + stage); E.push(S, { t: 'close' }); }
});

test('Friend comes with Bond alone; Spark and up need her scene', () => {
  const S = E.newGame('f'); meet(S, 'saki'); E.push(S, { t: 'bond', who: 'saki', n: 50 }); E.pushAll(S, E.autoEvents(S));
  assert.equal(S.rel.saki.stage, 1);
});

test('groups stay locked in Act 1 and need every pair Close later', () => {
  const S = E.newGame('g'); meet(S, 'airi', 'mio'); for (const id of ['airi', 'mio']) E.push(S, { t: 'stage', who: id, to: 3 });
  assert.equal(E.groupOK(S, ['airi', 'mio']), false);
  E.push(S, { t: 'act', n: 2 }); const k = HI.pairKey('airi', 'mio');
  if (S.pairs[k] < 2) { assert.equal(E.groupOK(S, ['airi', 'mio']), false); E.push(S, { t: 'stance', a: 'airi', b: 'mio', d: 3 }); }
  assert.equal(E.groupOK(S, ['airi', 'mio']), true);
  open(S, ['airi', 'mio'], 'tam-flat', 'group'); assert.equal(S.scene.heatCap, 3);
});

test('Airi and Kaede are never together in intimacy, in the story or the Lab', () => {
  const S = E.newGame('ak'); meet(S, 'airi', 'kaede'); for (const id of ['airi', 'kaede']) E.push(S, { t: 'stage', who: id, to: 4 });
  E.push(S, { t: 'act', n: 3 }); E.push(S, { t: 'stance', a: 'airi', b: 'kaede', d: 3 });
  assert.equal(E.groupOK(S, ['airi', 'kaede']), false); assert.ok(!E.groups(S).some((g) => g.includes('airi') && g.includes('kaede')));
  open(S, ['airi', 'kaede'], 'nak-attic'); assert.equal(S.scene.heatCap, 1);
  assert.throws(() => E.newLab('x', { who: ['airi', 'kaede'], place: 'nak-attic' }));
});

test('rolls are seeded: the same save rolls the same number', () => {
  assert.equal(E.roll('abc', 'x'), E.roll('abc', 'x')); assert.notEqual(E.roll('abc', 'x'), E.roll('abd', 'x'));
  const mk = () => { const S = E.newGame('seen'); meet(S, 'akari'); E.push(S, { t: 'stage', who: 'akari', to: 3 }); E.push(S, { t: 'risk', who: 'akari', n: 60 });
    const pub = Object.keys(HI.places).find((k) => HI.places[k].exposure === 2 && !HI.places[k].noHeat); open(S, ['akari'], pub); E.commitTurn(S, { heat: 2, options: [] }); return S; };
  const a = E.pickEffects(mk(), 'risky'), b = E.pickEffects(mk(), 'risky');
  assert.deepEqual(a, b); assert.ok(a.some((e) => e.t === 'roll'));
  assert.ok(E.exposureOdds(mk(), 'risky') > 0); assert.equal(E.exposureOdds(mk(), 'care'), 0);
});

test('the scene bond cap holds', () => {
  const S = E.newGame('c'); meet(S, 'haruka'); open(S, ['haruka'], 'hotel');
  const b0 = S.rel.haruka.bond;
  for (let i = 0; i < 12; i++) { E.commitTurn(S, { heat: 0, options: [] }); E.commitPick(S, { tag: 'honest', text: 'x' }); }
  assert.equal(S.scene.gain.haruka, E.SCENE_BOND_CAP); assert.equal(S.rel.haruka.bond - b0, E.SCENE_BOND_CAP);
  const b1 = S.rel.haruka.bond; E.commitPick(S, { tag: 'care', text: 'x' }); assert.ok(S.rel.haruka.bond <= b1, 'what she cools to never helps');
});

test('the parser repairs small slips and keeps the roster', () => {
  const S = E.newGame('p'); meet(S, 'airi'); open(S, ['airi']);
  const p = E.parse(S, '**Airi (shy):** "Hi."\n> The lamp hums.\nRen (happy): I am not here.\nYash (thinks): She is lovely.\nOPTIONS\n1. [care] Ask\n[wat] Wave\n- Smile at her\nHEAT 4');
  assert.deepEqual(p.lines.map((l) => l.k), ['s', 'n', 't']); assert.equal(p.lines[0].mood, 'shy');
  assert.ok(p.options.some((o) => o.tag === 'leave')); assert.ok(p.options.length <= 4);
  assert.equal(p.heat, 1, 'declared heat is capped by the scene');
});

test('the frozen lines are caught', () => {
  const S = E.newGame('s'); meet(S, 'airi'); E.push(S, { t: 'stage', who: 'airi', to: 3 }); open(S, ['airi']);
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
  const S = E.newGame('st'); meet(S, 'kaede'); E.push(S, { t: 'stage', who: 'kaede', to: 4 }); open(S, ['kaede'], 'nak-attic');
  assert.equal(S.scene.heatCap, 4); E.push(S, { t: 'pick', tag: 'stop', text: 'stop' });
  assert.equal(S.scene.heatCap, 1); assert.ok(E.check(S, 'He kisses her.').map((v) => v.code).includes('SC-06'));
  assert.equal(E.rebuild(S.ledger).scene.heatCap, 1, 'the cap survives a reload');
});

test('the brief carries the beat and never the numbers', () => {
  const S = E.newGame('b'); const row = E.offers(S)[0]; E.openRow(S, row);
  const b = E.brief(S, []); assert.ok(b.includes("THIS TURN'S BEAT")); assert.ok(!/\bbond \d|\brisk \d/i.test(b));
});
