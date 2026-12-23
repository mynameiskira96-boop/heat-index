/* HEAT INDEX rules: the arithmetic. Heart and Heat stages, heat caps, what a choice nudges, partner suspicion and the seeded rolls, the harem gate. */
(function (E) {
  const L = () => HI.lovers;
  E.present = (S) => (S.scene ? S.scene.who.filter(E.isLover) : []);
  E.heartName = (n) => HI.HEART[n] || HI.HEART[0];
  E.heatName = (n) => HI.HEAT[n] || HI.HEAT[0];
  E.standingName = (v) => HI.STANDING.find(([lim]) => v < lim)[1];

  /* the physical heat each stage allows. Heat leads: a lust affair needs no love. Heart alone reaches kisses, then making love. */
  const HEAT_CAP = [1, 1, 2, 3, 4];
  const HEART_CAP = [1, 1, 1, 2, 3];
  E.capOf = (S, id) => (S.lab ? 4 : Math.max(HEAT_CAP[S.rel[id].heatStage], HEART_CAP[S.rel[id].heartStage]));

  /* group: two or more women share intimacy only from Act 2, each open to sex with him, every pair Close (and in the Lab by setup) */
  E.groupOK = function (S, ids) {
    if (S.lab) return true;
    if (S.act < 2) return false;
    if (!ids.every((id) => E.capOf(S, id) >= 3)) return false;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (S.pairs[HI.pairKey(ids[i], ids[j])] < 2) return false;
    return true;
  };

  /* the scene's heat cap, from facts only: the women here, the place, who else is in the room, the storylet */
  /* the men who may be part of it (owner decision 2026-12-23): her partner, once he knows and has accepted it, in a scene with her;
     in the Lab, any partner the setup brings. Never with each other: no man touches another sexually. */
  E.menIn = function (S, sc) {
    sc = sc || S.scene; if (!sc) return [];
    return sc.who.filter((id) => { const P = S.partners[id]; if (!P || !sc.who.includes(P.of)) return false; return S.lab ? (S.labSetup.men || []).includes(id) : P.state === 'accepts' && !!sc.men; });
  };
  E.sceneCap = function (S, sc) {
    sc = sc || S.scene; if (!sc) return 0;
    const place = HI.places[sc.place] || {}; const ws = sc.who.filter(E.isLover);
    if (place.noHeat || sc.mourning || S.flags['seiji-died'] === S.n) return 0;
    if (sc.who.some((id) => HI.cast[id] && HI.cast[id].role === 'child')) return 0;
    if (!ws.length) return 0;
    let cap = Math.min(...ws.map((id) => E.capOf(S, id)));
    if (sc.playCap != null) cap = Math.min(cap, sc.playCap);
    if (!S.lab && ws.some((id) => S.rel[id].estranged)) cap = Math.min(cap, 1); /* she is keeping her distance */
    if (sc.sid) { const sl = E.storylet(sc.sid); if (sl && sl.heatCap != null) cap = sl.kind === 'stage' || sl.kind === 'fling' ? Math.max(cap, sl.heatCap) : Math.min(cap, sl.heatCap); }
    if (ws.length > 1 && !E.groupOK(S, ws)) cap = Math.min(cap, 1);
    { const men = E.menIn(S, sc); if (sc.who.some((id) => HI.cast[id] && (HI.cast[id].role === 'rival' || S.partners[id]) && !men.includes(id))) cap = Math.min(cap, 1); } /* a rival, or a partner who has not accepted it, is never in the room for it */
    if (!S.lab && !(sc.game || '').endsWith(':end') && E.denied(S, ws)) cap = Math.min(cap, 2); /* she is making him wait (a denial game) */
    if (sc.stopped) cap = Math.min(cap, 1); /* stop means stop: words and closeness only, for the rest of the scene */
    return cap;
  };

  /* who a choice is aimed at: the lead, else the first woman here, else anyone here */
  /* what she is wearing in this scene (a key of HI.WARDROBE): once a private scene reaches undressing, lingerie or less;
     else the scene's own dress, the place's, her at-home clothes in her own home, or her everyday clothes. The picture and the brief both read this. */
  E.outfit = function (S, id) {
    const sc = S.scene; if (!sc) return 'o1'; const place = HI.places[sc.place] || {}; const s = sc.sid ? E.storylet(sc.sid) : null;
    if (sc.heat >= 3 && !place.exposure && E.isLover(id)) return 'o5';
    return (s && s.dress) || place.dress || (place.home === id ? 'o4' : 'o1');
  };
  E.target = (S) => { const sc = S.scene; if (!sc) return null; if (sc.lead && sc.who.includes(sc.lead)) return sc.lead; return E.present(S)[0] || sc.who[0] || null; };

  /* the partners whose suspicion a scene can raise: the men of the women here, unless they already accept it or she left */
  E.exposedPartners = (S) => (S.lab ? [] : E.present(S).map(E.partnerOf).filter((p) => p && S.partners[p] && S.partners[p].state !== 'accepts' && S.partners[p].state !== 'left'));

  /* the odds of being seen, shown before the player chooses */
  E.odds = (S, ps, exposure, near, risky) => { if (!ps.length || (!exposure && !near)) return 0; const sus = Math.max(...ps.map((p) => S.partners[p].suspicion)); return E.clamp(Math.round(5 + sus / 3 + exposure * 8 + (near ? 15 : 0) + (risky ? 10 : 0)), 5, 60); };
  E.exposureOdds = function (S, tag) {
    const sc = S.scene; if (!sc || S.lab) return 0;
    if (tag !== 'heat' && tag !== 'risky' && tag !== 'dirty') return 0;
    if (sc.heat < 1) return 0;
    return E.odds(S, E.exposedPartners(S), (HI.places[sc.place] || {}).exposure || 0, sc.near, tag === 'risky');
  };

  /* what a choice nudges: a list of events (the player sees only the risk beforehand) */
  E.pickEffects = function (S, tag) {
    const sc = S.scene; const out = []; if (!sc) return out;
    const T = E.TAGS[tag] ? tag : 'warm'; const D = E.TAGS[T]; if (T === 'leave') return out;
    const who = E.target(S); const ws = E.present(S);
    const room = (id, m) => E.SCENE_CAP - ((sc.gain || {})[id + ':' + m] || 0);
    if (who && !S.lab) {
      const c = HI.cast[who]; const loves = (c.loves || []).includes(T); const cools = (c.cools || []).includes(T);
      for (const m of ['heart', 'heat']) {
        if (!E.isLover(who) || !D[m]) continue;
        let n = D[m] + (loves && D.dir === m ? 2 : 0) - (cools ? 3 : 0); if (n > room(who, m)) n = Math.max(0, room(who, m));
        if (n) out.push({ t: 'meter', who, m, n, scene: true });
        if (n > 0) for (const o of ws) if (o !== who) { const k = Math.min(Math.ceil(n / 2), room(o, m)); if (k > 0) out.push({ t: 'meter', who: o, m, n: k, scene: true }); }
      }
      let st = (D.standing || 0) - (cools ? 1 : 0) + (loves && D.dir === 'friend' ? 1 : 0);
      if (st && Object.prototype.hasOwnProperty.call(S.standing, who) && room(who, 'standing') > 0) out.push({ t: 'standing', who, n: st, scene: true });
    }
    if (!S.lab) {
      const ps = E.exposedPartners(S);
      if (D.sus) for (const p of ps) out.push({ t: 'suspicion', who: p, n: D.sus });
      const odds = E.exposureOdds(S, T);
      if (odds) {
        const r = E.roll(S.seed, 'seen:' + S.ledger.length); const hit = r * 100 < odds; out.push({ t: 'roll', p: odds, r: Math.round(r * 100), hit });
        if (hit) { for (const p of ps) out.push({ t: 'suspicion', who: p, n: 10 }); const w = E.witnessFor(S); if (w) out.push({ t: 'flag', k: `saw:${w}:${who}` }); }
      }
      if (D.dir === 'risk' && T === 'risky' && who && E.isLover(who)) out.push({ t: 'nerve', who, n: 3 });
    }
    return out;
  };

  /* who else almost saw: sometimes one of the other women he is close to (seeded) */
  E.witnessFor = function (S) {
    const sc = S.scene; const who = E.target(S); if (!sc || !who || !E.isLover(who)) return null;
    const cands = HI.heroines.filter((id) => id !== who && !sc.who.includes(id) && S.rel[id].met && Math.max(S.rel[id].heartStage, S.rel[id].heatStage) >= 1 && !S.flags[`saw:${id}:${who}`]);
    if (!cands.length || E.roll(S.seed, 'wit:' + S.ledger.length) > 0.4) return null;
    return cands[Math.floor(E.roll(S.seed, 'witwho:' + S.ledger.length) * cands.length)];
  };

  /* after any change: a stage moves when its meter is high enough, if the story has no step scene for it (else that scene is offered);
     a partner turns suspicious when his suspicion is high enough */
  E.stepScene = (id, m, to) => HI.storylets.find((s) => s.kind === 'stage' && s.step && s.step[0] === id && s.step[1] === m && s.step[2] === to);
  E.autoEvents = function (S) {
    const out = []; if (S.lab) return out;
    for (const id of L()) {
      const r = S.rel[id]; if (!r.met) continue;
      for (const m of ['heart', 'heat']) { const cur = r[m + 'Stage']; const next = cur + 1; if (next > 4 || r[m] < HI.METER_AT[next]) continue; if (next === 1 || !E.stepScene(id, m, next)) out.push({ t: 'stage', who: id, m, to: next }); }
    }
    for (const p in S.partners) { const P = S.partners[p]; if (P.state === 'dark' && P.suspicion >= 35) out.push({ t: 'pstate', who: p, state: 'suspicious' }); }
    S.promises.forEach((v, i) => { if (v.open && v.act < S.act) out.push({ t: 'broke', i }, { t: 'standing', who: v.who, n: -5 }, { t: 'fact', who: v.who, text: `A promise Yash broke: ${v.text.replace(/[.\s]+$/, '')}. He never did it.` }); });
    return out;
  };
  /* keep applying until nothing more moves (a meter can cross two stages in one deed) */
  E.settle = function (S) { const all = []; for (let k = 0; k < 6; k++) { const ev = E.autoEvents(S); if (!ev.length) break; E.pushAll(S, ev); all.push(...ev); } return all; };

  /* a short line of what changed, for the screen (never for the writer) */
  const ICON = { heart: '♥', heat: '🔥' };
  E.deltaLine = function (events) {
    const parts = [];
    for (const e of events) {
      if (e.t === 'meter' && e.n) parts.push(`${E.name(e.who)} ${ICON[e.m]}${e.n > 0 ? '+' : ''}${e.n}`);
      if (e.t === 'standing' && e.n) parts.push(`${E.name(e.who)} ${e.n > 0 ? '☺+' : '✖'}${e.n}`);
      if (e.t === 'suspicion' && e.n) parts.push(`${E.name(e.who)} suspicion ${e.n > 0 ? '+' : ''}${e.n}`);
      if (e.t === 'stage') parts.push(`${E.name(e.who)}: ${e.m === 'heart' ? E.heartName(e.to) : E.heatName(e.to)}`);
      if (e.t === 'pstate') parts.push(`${E.name(e.who)} ${HI.PSTATES[e.state]}`);
      if (e.t === 'nerve' && e.n) parts.push(`${E.name(e.who)} nerve +${e.n}`);
      if (e.t === 'face' && e.n) parts.push(`${E.name(e.who)} loses face`);
      if (e.t === 'estrange') parts.push(e.until ? `${E.name(e.who)} pulls away` : `${E.name(e.who)} is back`);
      if (e.t === 'flag' && /^saw:/.test(e.k)) parts.push(`${E.name(e.k.split(':')[1])} saw something`);
      if (e.t === 'roll') parts.push(e.hit ? `Almost seen (${e.p}%)` : `Unseen (${e.p}%)`);
      if (e.t === 'stance') parts.push(`${E.name(e.a)} and ${E.name(e.b)} ${e.d > 0 ? 'closer' : 'cooler'}`);
    }
    return parts.join(' · ');
  };
})(HI.E);
