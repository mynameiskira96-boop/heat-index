/* HEAT INDEX rules: the arithmetic. Stages, heat caps, what a choice changes, risk and the seeded rolls, the harem gate. */
(function (E) {
  const H = () => HI.heroines;
  E.present = (S) => (S.scene ? S.scene.who.filter(E.isHeroine) : []);
  E.stageName = (n) => HI.STAGES[n] || HI.STAGES[0];

  /* heat each stage allows: Stranger and Friend flirt and notice, Spark kisses, Lover has sex, Devoted opens her whole ladder */
  const STAGE_CAP = [1, 1, 2, 3, 4];
  E.capOf = (S, id) => (S.lab ? 4 : STAGE_CAP[S.rel[id].stage]);

  /* group: two or more heroines may share intimacy only from Act 2, each at Lover or more, every pair Close (and in the Lab by setup) */
  /* pairs that are never together in intimacy, in the story or the Lab: Kaede raised Airi */
  E.NEVER_TOGETHER = ['airi|kaede'];
  E.groupOK = function (S, ids) {
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (E.NEVER_TOGETHER.includes(HI.pairKey(ids[i], ids[j]))) return false;
    if (S.lab) return true;
    if (S.act < 2) return false;
    if (!ids.every((id) => S.rel[id].stage >= 3)) return false;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (S.pairs[HI.pairKey(ids[i], ids[j])] < 2) return false;
    return true;
  };

  /* the scene's heat cap, from facts only: the women here, the place, who else is in the room, the storylet */
  E.sceneCap = function (S, sc) {
    sc = sc || S.scene; if (!sc) return 0;
    const place = HI.places[sc.place] || {}; const ws = sc.who.filter(E.isHeroine);
    if (place.noHeat || sc.mourning || S.flags['seiji-died'] === S.n) return 0;
    if (sc.who.some((id) => HI.cast[id] && HI.cast[id].role === 'child')) return 0;
    if (!ws.length) return 0;
    let cap = Math.min(...ws.map((id) => E.capOf(S, id)));
    if (sc.sid) { const sl = E.storylet(sc.sid); if (sl && sl.heatCap != null) cap = sl.kind === 'stage' ? Math.max(cap, sl.heatCap) : Math.min(cap, sl.heatCap); }
    if (ws.length > 1 && !E.groupOK(S, ws)) cap = Math.min(cap, 1);
    if (sc.who.some((id) => HI.cast[id] && HI.cast[id].role === 'rival')) cap = Math.min(cap, 1); /* partners are never present */
    if (sc.stopped) cap = Math.min(cap, 1); /* stop means stop: words and closeness only, for the rest of the scene */
    return cap;
  };

  /* who a choice is aimed at: the lead if she is a heroine, else the first heroine here */
  E.target = (S) => { const sc = S.scene; if (!sc) return null; if (sc.lead && E.isHeroine(sc.lead) && sc.who.includes(sc.lead)) return sc.lead; return E.present(S)[0] || null; };

  /* the odds of being seen, shown before the player chooses */
  E.exposureOdds = function (S, tag) {
    const sc = S.scene; if (!sc || S.lab) return 0;
    if (tag !== 'heat' && tag !== 'risky') return 0;
    const place = HI.places[sc.place] || {}; const ws = E.present(S).filter((id) => HI.cast[id].partner);
    if (!ws.length || !place.exposure || sc.heat < 1) return 0;
    const risk = Math.max(...ws.map((id) => S.rel[id].risk));
    return E.clamp(Math.round(5 + risk / 3 + place.exposure * 8 + (tag === 'risky' ? 10 : 0)), 5, 60);
  };

  /* what a choice changes: a list of events, the same list the option chips preview */
  E.pickEffects = function (S, tag, opts) {
    opts = opts || {}; const sc = S.scene; const out = []; if (!sc) return out;
    const T = E.TAGS[tag] ? tag : 'warm'; const who = E.target(S);
    const ws = E.present(S);
    if (who && !S.lab && T !== 'leave') {
      const c = HI.cast[who]; let n = E.TAGS[T].bond + ((c.loves || []).includes(T) ? 2 : 0) - ((c.cools || []).includes(T) ? 3 : 0);
      const room = E.SCENE_BOND_CAP - (sc.gain[who] || 0); if (n > room) n = Math.max(0, room);
      if (n) out.push({ t: 'bond', who, n, why: E.TAGS[T].label.toLowerCase(), scene: true });
      for (const o of ws) if (o !== who && n > 0) out.push({ t: 'bond', who: o, n: Math.ceil(n / 2), why: 'shared scene', scene: true });
    }
    if (!S.lab) {
      const partnered = ws.filter((id) => HI.cast[id].partner);
      if (T === 'risky') for (const id of partnered) out.push({ t: 'risk', who: id, n: 8 });
      if (T === 'cover') for (const id of partnered) out.push({ t: 'risk', who: id, n: -5 });
      const odds = E.exposureOdds(S, T);
      if (odds && !opts.preview) { const r = E.roll(S.seed, 'seen:' + S.ledger.length); const hit = r * 100 < odds; out.push({ t: 'roll', p: odds, r: Math.round(r * 100), hit }); if (hit) for (const id of partnered) out.push({ t: 'risk', who: id, n: 10 }); }
    }
    return out;
  };

  /* after any change: Friend comes with Bond alone (Spark and up need her stage scene) */
  E.autoEvents = function (S) {
    const out = []; if (S.lab) return out;
    for (const id of H()) { const r = S.rel[id]; if (r.met && r.stage === 0 && r.bond >= HI.BOND_AT[1]) out.push({ t: 'stage', who: id, to: 1 }); }
    return out;
  };

  /* a short line of what changed, for the screen (never for the writer) */
  E.deltaLine = function (events) {
    const parts = [];
    for (const e of events) {
      if (e.t === 'bond' && e.n) parts.push(`${E.name(e.who)} ${e.n > 0 ? '+' : ''}${e.n}`);
      if (e.t === 'risk' && e.n) parts.push(`Risk ${E.name(e.who)} ${e.n > 0 ? '+' : ''}${e.n}`);
      if (e.t === 'stage') parts.push(`${E.name(e.who)}: ${E.stageName(e.to)}`);
      if (e.t === 'roll') parts.push(e.hit ? `Almost seen (${e.p}%)` : `Unseen (${e.p}%)`);
      if (e.t === 'stance') parts.push(`${E.name(e.a)} and ${E.name(e.b)} ${e.d > 0 ? 'closer' : 'cooler'}`);
    }
    return parts.join(' · ');
  };
})(HI.E);
