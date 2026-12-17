/* HEAT INDEX ledger: the save is an append-only list of typed events. The state is rebuilt from it.
   Every change in the game goes through E.push (one door); a bad event is refused before it lands. */
(function (E) {
  const H = () => HI.heroines;
  function blank(seed, lab) {
    const rel = {}; for (const id of H()) rel[id] = { met: false, bond: 0, stage: 0, risk: 0, lastSeen: 0, want: 0, prot: false };
    const pairs = {}; for (const k in HI.pairs) pairs[k] = HI.pairs[k][0];
    return { v: E.SCHEMA, seed, lab: !!lab, act: 1, n: 0, flags: {}, done: {}, rel, pairs, facts: [], invites: {}, choice: null, scene: null, ending: null, labSetup: null };
  }
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const heroine = (id) => E.isHeroine(id);
  const num = (x) => typeof x === 'number' && isFinite(x);

  /* each event type: check(S, ev) returns an error string or '' ; apply(S, ev) changes the state */
  const T = {
    start: { check: (S, e) => (typeof e.seed === 'string' ? '' : 'no seed'), apply: () => {} },
    lab: { check: (S, e) => (Array.isArray(e.who) && e.who.length && e.who.every(heroine) && HI.places[e.place] ? (E.groupOK({ lab: true }, e.who) ? '' : 'those two are never together') : 'bad lab setup'),
      apply: (S, e) => { S.lab = true; S.labSetup = { who: e.who, place: e.place, mood: e.mood || 'night', premise: String(e.premise || '').slice(0, 400) };
        for (const id of e.who) Object.assign(S.rel[id], { met: true, bond: 90, stage: 4, prot: true }); for (const a of e.who) for (const b of e.who) if (a < b) S.pairs[HI.pairKey(a, b)] = 2; } },
    meet: { check: (S, e) => (heroine(e.who) ? '' : 'meet: not a heroine'), apply: (S, e) => { S.rel[e.who].met = true; S.rel[e.who].lastSeen = S.n; } },
    bond: { check: (S, e) => (heroine(e.who) && num(e.n) ? '' : 'bond: bad'), apply: (S, e) => { const r = S.rel[e.who]; r.bond = E.clamp(r.bond + e.n, 0, 100); if (S.scene && e.scene) S.scene.gain[e.who] = (S.scene.gain[e.who] || 0) + Math.max(0, e.n); } },
    stage: { check: (S, e) => (heroine(e.who) && num(e.to) && e.to >= 0 && e.to <= 4 ? '' : 'stage: bad'), apply: (S, e) => { S.rel[e.who].stage = Math.max(S.rel[e.who].stage, e.to); } },
    risk: { check: (S, e) => (heroine(e.who) && num(e.n) ? '' : 'risk: bad'), apply: (S, e) => { if (HI.cast[e.who].partner) S.rel[e.who].risk = E.clamp(S.rel[e.who].risk + e.n, 0, 100); } },
    stance: { check: (S, e) => (has(S.pairs, HI.pairKey(e.a, e.b)) && num(e.d) ? '' : 'stance: bad pair'), apply: (S, e) => { const k = HI.pairKey(e.a, e.b); S.pairs[k] = E.clamp(S.pairs[k] + e.d, -1, 2); } },
    flag: { check: (S, e) => (typeof e.k === 'string' ? '' : 'flag: bad'), apply: (S, e) => { if (e.on === false) delete S.flags[e.k]; else S.flags[e.k] = S.n; } },
    fact: { check: (S, e) => (HI.cast[e.who] && typeof e.text === 'string' ? '' : 'fact: bad'), apply: (S, e) => { S.facts.push({ who: e.who, text: e.text, n: S.n }); } },
    prot: { check: (S, e) => (heroine(e.who) ? '' : 'prot: bad'), apply: (S, e) => { S.rel[e.who].prot = true; } },
    invite: { check: (S, e) => (heroine(e.who) && HI.places[e.place] ? '' : 'invite: bad'), apply: (S, e) => { S.invites[e.who] = { text: e.text, place: e.place, until: e.until, missing: !!e.missing }; } },
    uninvite: { check: () => '', apply: (S, e) => { delete S.invites[e.who]; } },
    open: { check: (S, e) => (S.scene ? 'a scene is already open' : HI.places[e.place] ? '' : 'open: unknown place'),
      apply: (S, e) => { S.scene = { kind: e.kind, sid: e.sid || null, title: e.title, place: e.place, mood: e.mood, who: e.who.slice(), lead: e.lead || null, heatCap: e.heatCap, beats: e.beats || [], turn: 0, heat: 0, gain: {}, stopped: false, push: false, caught: false, wantOf: e.wantOf || null, opts: [], mourning: !!e.mourning, reveals: e.reveals || null }; S.scene.heatCap = E.sceneCap(S); } },
    turn: { check: (S) => (S.scene ? '' : 'turn: no scene'),
      apply: (S, e) => { const sc = S.scene; sc.turn++; sc.heat = Math.max(sc.heat, e.heat || 0); sc.opts = e.options || []; sc.push = false; sc.caught = false; if (e.stop) sc.stopped = true; sc.end = !!e.end; } },
    pick: { check: (S, e) => (S.scene ? '' : 'pick: no scene'), apply: (S, e) => { const sc = S.scene; if (e.tag === 'heat') sc.push = true; if (e.tag === 'stop') { sc.stopped = true; sc.heatCap = E.sceneCap(S); } sc.last = { tag: e.tag, text: e.text, typed: !!e.typed }; } },
    roll: { check: (S) => (S.scene ? '' : 'roll: no scene'), apply: (S, e) => { if (e.hit) S.scene.caught = true; } },
    close: { check: (S) => (S.scene ? '' : 'close: no scene'), apply: (S) => { for (const id of S.scene.who) if (S.rel[id]) S.rel[id].lastSeen = S.n + 1; S.scene = null; } },
    done: { check: (S, e) => (HI.storylets.some((s) => s.id === e.sid) ? '' : 'done: unknown storylet'), apply: (S, e) => { S.done[e.sid] = S.n; } },
    want: { check: (S, e) => (heroine(e.who) ? '' : 'want: bad'), apply: (S, e) => { S.rel[e.who].want = (S.rel[e.who].want + 1) % HI.cast[e.who].wants.length; } },
    ask: { check: (S, e) => (HI.storylets.some((s) => s.id === e.sid && s.choice) ? '' : 'ask: no choice'), apply: (S, e) => { S.choice = e.sid; } },
    chose: { check: (S, e) => (S.choice ? '' : 'chose: nothing to choose'), apply: (S) => { S.choice = null; } },
    act: { check: (S, e) => (num(e.n) && e.n >= 1 && e.n <= 5 ? '' : 'act: bad'), apply: (S, e) => { S.act = Math.max(S.act, e.n); } },
    ending: { check: (S, e) => (HI.endings[e.k] ? '' : 'ending: bad'), apply: (S, e) => { S.ending = e.k; } },
    tick: { check: () => '', apply: (S) => { S.n++; for (const id in S.invites) if (S.invites[id].until < S.n) delete S.invites[id]; } }
  };
  E.EVENT_TYPES = Object.keys(T);

  /* the one door: validate, apply, append */
  E.push = function (S, ev) {
    const t = T[ev && ev.t]; if (!t) throw new Error('unknown event ' + (ev && ev.t));
    const err = t.check(S, ev); if (err) throw new Error(err);
    t.apply(S, ev); S.ledger.push(ev); return S;
  };
  E.pushAll = (S, list) => { for (const ev of list) E.push(S, ev); return S; };
  /* the state, rebuilt from any ledger */
  E.rebuild = function (ledger) {
    const first = ledger[0]; if (!first || first.t !== 'start') throw new Error('a ledger starts with start');
    const S = blank(first.seed); S.ledger = [];
    for (const ev of ledger) { const t = T[ev.t]; if (!t) continue; if (t.check(S, ev)) continue; t.apply(S, ev); S.ledger.push(ev); }
    return S;
  };
  E.newGame = function (seed) { const S = blank(seed); S.ledger = []; E.push(S, { t: 'start', seed }); return S; };
  E.newLab = function (seed, setup) { const S = E.newGame(seed); E.push(S, Object.assign({ t: 'lab' }, setup)); return S; };
  /* rewind: back to just before the last choice in the open scene, or before the scene if nothing was chosen yet */
  E.rewindPoint = function (S) {
    for (let i = S.ledger.length - 1; i > 0; i--) { const t = S.ledger[i].t; if (t === 'pick') return i; if (t === 'open') return i; if (t === 'close' || t === 'tick') return -1; }
    return -1;
  };
  E.rewind = function (S) { const i = E.rewindPoint(S); if (i < 0) return null; return E.rebuild(S.ledger.slice(0, i)); };
})(HI.E);
