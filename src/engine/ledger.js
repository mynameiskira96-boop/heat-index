/* HEAT INDEX ledger: the save is an append-only list of typed events. The state is rebuilt from it.
   Every change in the game goes through E.push (one door); a bad event is refused before it lands. */
(function (E) {
  function blank(seed, lab) {
    const rel = {}; for (const id of HI.lovers) rel[id] = { met: false, heart: 0, heat: 0, heartStage: 0, heatStage: 0, nerve: 0, estranged: 0, lastSeen: 0, want: 0, prot: false };
    const standing = {}; for (const id in HI.cast) if (id !== 'yash' && HI.cast[id].role !== 'child') standing[id] = HI.cast[id].standing || 0;
    const partners = {}; for (const id of HI.lovers) { const p = E.partnerOf(id); if (p) partners[p] = { of: id, suspicion: 0, state: 'dark', face: 100 }; }
    const pairs = {}; for (const k in HI.pairs) pairs[k] = HI.pairs[k].at;
    return { v: E.SCHEMA, seed, lab: !!lab, act: 1, n: 0, flags: {}, done: {}, rel, standing, partners, pairs, facts: [], notes: [], promises: [], recaps: [], firsts: [], inbox: [], actAt: 0, invites: {}, choice: null, scene: null, ending: null, labSetup: null };
  }
  const METER = { heart: 1, heat: 1 };
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const heroine = (id) => E.isLover(id);
  const num = (x) => typeof x === 'number' && isFinite(x);

  /* each event type: check(S, ev) returns an error string or '' ; apply(S, ev) changes the state */
  const T = {
    start: { check: (S, e) => (typeof e.seed === 'string' ? '' : 'no seed'), apply: () => {} },
    lab: { check: (S, e) => (Array.isArray(e.who) && e.who.length && e.who.length <= 6 && e.who.every(heroine) && HI.places[e.place] && (e.talk == null || (e.talk >= 1 && e.talk <= 5)) && (e.kinks == null || (Array.isArray(e.kinks) && e.kinks.every((f) => HI.KINKS[f]))) && (e.men == null || (Array.isArray(e.men) && e.men.every((m) => S.partners[m] && e.who.includes(S.partners[m].of)))) && (e.cast == null || (Array.isArray(e.cast) && e.cast.length <= 3 && e.cast.every((id) => HI.cast[id] && HI.cast[id].role === 'ally'))) ? '' : 'bad lab setup'),
      apply: (S, e) => { S.lab = true; S.labSetup = { who: e.who, place: e.place, mood: e.mood || 'night', premise: String(e.premise || '').slice(0, 700), talk: e.talk || null, kinks: e.kinks || null, men: e.men || [], cast: e.cast || [] };
        for (const id of e.who) Object.assign(S.rel[id], { met: true, heart: 90, heat: 90, heartStage: 4, heatStage: 4, prot: true }); for (const a of e.who) for (const b of e.who) if (a < b) S.pairs[HI.pairKey(a, b)] = 2; } },
    meet: { check: (S, e) => (heroine(e.who) ? '' : 'meet: not a heroine'), apply: (S, e) => { S.rel[e.who].met = true; S.rel[e.who].lastSeen = S.n; } },
    meter: { check: (S, e) => (heroine(e.who) && METER[e.m] && num(e.n) ? '' : 'meter: bad'),
      apply: (S, e) => { const r = S.rel[e.who]; r[e.m] = E.clamp(r[e.m] + e.n, 0, 100); if (S.scene && e.scene) { const g = S.scene.gain; const k = e.who + ':' + e.m; g[k] = (g[k] || 0) + Math.max(0, e.n); } } },
    stage: { check: (S, e) => (heroine(e.who) && METER[e.m] && num(e.to) && e.to >= 0 && e.to <= 4 ? '' : 'stage: bad'), apply: (S, e) => { const k = e.m + 'Stage'; S.rel[e.who][k] = Math.max(S.rel[e.who][k], e.to); } },
    standing: { check: (S, e) => (Object.prototype.hasOwnProperty.call(S.standing, e.who) && num(e.n) ? '' : 'standing: bad'),
      apply: (S, e) => { S.standing[e.who] = E.clamp(S.standing[e.who] + e.n, -100, 100); if (S.scene && e.scene) { const g = S.scene.gain; const k = e.who + ':standing'; g[k] = (g[k] || 0) + Math.abs(e.n); } } },
    suspicion: { check: (S, e) => (S.partners[e.who] && num(e.n) ? '' : 'suspicion: not a partner'), apply: (S, e) => { const p = S.partners[e.who]; if (p.state !== 'accepts' && p.state !== 'left') p.suspicion = E.clamp(p.suspicion + e.n, 0, 100); } },
    pstate: { check: (S, e) => (S.partners[e.who] && HI.PSTATES[e.state] ? '' : 'pstate: bad'), apply: (S, e) => { S.partners[e.who].state = e.state; } },
    nerve: { check: (S, e) => (heroine(e.who) && num(e.n) ? '' : 'nerve: bad'), apply: (S, e) => { S.rel[e.who].nerve = E.clamp(S.rel[e.who].nerve + e.n, 0, 100); } },
    face: { check: (S, e) => (S.partners[e.who] && num(e.n) ? '' : 'face: not a partner'), apply: (S, e) => { S.partners[e.who].face = E.clamp(S.partners[e.who].face + e.n, 0, 100); } },
    estrange: { check: (S, e) => (heroine(e.who) && num(e.until) ? '' : 'estrange: bad'), apply: (S, e) => { S.rel[e.who].estranged = e.until; } },
    first: { check: (S, e) => (heroine(e.who) && typeof e.k === 'string' ? '' : 'first: bad'), apply: (S, e) => { S.firsts.push({ who: e.who, k: e.k, n: S.n }); } },
    text: { check: (S, e) => (heroine(e.who) && typeof e.text === 'string' ? '' : 'text: bad'), apply: (S, e) => { S.inbox.push({ who: e.who, text: e.text, n: S.n, replied: null }); if (S.inbox.length > 60) S.inbox.splice(0, S.inbox.length - 60); } },
    reply: { check: (S, e) => (S.inbox[e.i] && !S.inbox[e.i].replied ? '' : 'reply: nothing to answer'), apply: (S, e) => { S.inbox[e.i].replied = e.tag; } },
    note: { check: (S, e) => (HI.cast[e.who] && typeof e.text === 'string' && e.text.length <= 200 ? '' : 'note: bad'), apply: (S, e) => { S.notes.push({ who: e.who, text: e.text, n: S.n }); } },
    night: { check: (S, e) => (S.rel[e.who] && typeof e.appetite === 'string' ? '' : 'night: bad'), apply: (S, e) => { const r = S.rel[e.who]; r.nights = (r.nights || 0) + 1; r.appetite = e.appetite; } },
    promise: { check: (S, e) => (HI.cast[e.who] && typeof e.text === 'string' && e.text.length <= 160 ? '' : 'promise: bad'), apply: (S, e) => { S.promises.push({ who: e.who, text: e.text, act: S.act, open: true }); } },
    kept: { check: (S, e) => (S.promises[e.i] && S.promises[e.i].open ? '' : 'kept: no open promise'), apply: (S, e) => { S.promises[e.i].open = false; S.promises[e.i].kept = true; } },
    broke: { check: (S, e) => (S.promises[e.i] && S.promises[e.i].open ? '' : 'broke: no open promise'), apply: (S, e) => { S.promises[e.i].open = false; } },
    recap: { check: (S, e) => (Array.isArray(e.who) && typeof e.text === 'string' ? '' : 'recap: bad'), apply: (S, e) => { S.recaps.push({ who: e.who, text: e.text, n: S.n }); } },
    stance: { check: (S, e) => (has(S.pairs, HI.pairKey(e.a, e.b)) && num(e.d) ? '' : 'stance: bad pair'), apply: (S, e) => { const k = HI.pairKey(e.a, e.b); S.pairs[k] = E.clamp(S.pairs[k] + e.d, -1, 2); } },
    flag: { check: (S, e) => (typeof e.k === 'string' ? '' : 'flag: bad'), apply: (S, e) => { if (e.on === false) delete S.flags[e.k]; else S.flags[e.k] = S.n; } },
    fact: { check: (S, e) => (HI.cast[e.who] && typeof e.text === 'string' ? '' : 'fact: bad'), apply: (S, e) => { S.facts.push({ who: e.who, text: e.text, n: S.n }); } },
    prot: { check: (S, e) => (heroine(e.who) ? '' : 'prot: bad'), apply: (S, e) => { S.rel[e.who].prot = true; } },
    invite: { check: (S, e) => (heroine(e.who) && HI.places[e.place] ? '' : 'invite: bad'), apply: (S, e) => { S.invites[e.who] = { text: e.text, place: e.place, until: e.until, missing: !!e.missing }; } },
    uninvite: { check: () => '', apply: (S, e) => { delete S.invites[e.who]; } },
    open: { check: (S, e) => (S.scene ? 'a scene is already open' : HI.places[e.place] ? '' : 'open: unknown place'),
      apply: (S, e) => { S.scene = { kind: e.kind, sid: e.sid || null, title: e.title, place: e.place, mood: e.mood, who: e.who.slice(), lead: e.lead || null, heatCap: e.heatCap, beats: e.beats || [], turn: 0, heat: 0, gain: {}, stopped: false, push: false, caught: false, wantOf: e.wantOf || null, opts: [], mourning: !!e.mourning, reveals: e.reveals || null, men: !!e.men, pid: e.pid || null, playCap: e.playCap != null ? e.playCap : null, near: !!e.near, eid: e.eid || null, bday: e.bday || null, first: e.first || null, spot: e.spot || null, game: e.game || null, mode: e.mode || null, said: [] }; S.scene.heatCap = E.sceneCap(S); } },
    turn: { check: (S, e) => (!S.scene ? 'turn: no scene' : e.recap != null && (typeof e.recap !== 'string' || e.recap.length > 300) ? 'turn: bad recap' : ''),
      apply: (S, e) => { const sc = S.scene; sc.turn++; if (e.recap) sc.said.push(e.recap); sc.heat = Math.max(sc.heat, e.heat || 0); sc.heatNow = e.heat || 0; sc.opts = e.options || []; sc.push = false; sc.caught = false; if (e.stop) sc.stopped = true; sc.end = !!e.end; } },
    pick: { check: (S, e) => (S.scene ? '' : 'pick: no scene'), apply: (S, e) => { const sc = S.scene; if (e.tag === 'heat') sc.push = true; if (e.tag === 'stop') { sc.stopped = true; sc.heatCap = E.sceneCap(S); } sc.last = { tag: e.tag, text: e.text, typed: !!e.typed }; } },
    roll: { check: (S) => (S.scene ? '' : 'roll: no scene'), apply: (S, e) => { if (e.hit) S.scene.caught = true; } },
    close: { check: (S) => (S.scene ? '' : 'close: no scene'), apply: (S) => { for (const id of S.scene.who) if (S.rel[id]) S.rel[id].lastSeen = S.n + 1; S.scene = null; } },
    done: { check: (S, e) => (HI.storylets.some((s) => s.id === e.sid) ? '' : 'done: unknown storylet'), apply: (S, e) => { S.done[e.sid] = S.n; } },
    want: { check: (S, e) => (heroine(e.who) ? '' : 'want: bad'), apply: (S, e) => { S.rel[e.who].want = (S.rel[e.who].want + 1) % HI.cast[e.who].wants.length; } },
    ask: { check: (S, e) => (HI.storylets.some((s) => s.id === e.sid && s.choice) ? '' : 'ask: no choice'), apply: (S, e) => { S.choice = e.sid; } },
    chose: { check: (S, e) => (S.choice ? '' : 'chose: nothing to choose'), apply: (S) => { S.choice = null; } },
    act: { check: (S, e) => (num(e.n) && e.n >= 1 && e.n <= 5 ? '' : 'act: bad'), apply: (S, e) => { if (e.n > S.act) S.actAt = S.n; S.act = Math.max(S.act, e.n); } },
    ending: { check: (S, e) => (HI.endings[e.k] ? '' : 'ending: bad'), apply: (S, e) => { S.ending = e.k; } },
    tick: { check: () => '', apply: (S) => { S.n++; for (const id in S.invites) if (S.invites[id].until < S.n) delete S.invites[id]; } }
  };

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
