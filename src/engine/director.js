/* HEAT INDEX director: what can happen now. Reads the save and the storylets, offers the hub rows, opens and closes scenes. */
(function (E) {
  const H = () => HI.lovers;
  const byId = {}; for (const s of HI.storylets) byId[s.id] = s;
  E.storylet = (id) => byId[id];
  /* the main story is one line: the next fixed scene of this act (HI.SPINE), or null while none is open */
  E.nextMain = (S) => (HI.SPINE[S.act] || []).map((id) => byId[id]).find((s) => E.reqOK(S, s)) || null;

  /* the harem: the core six who are his now (In Love or Hooked and up, not keeping her distance) */
  E.harem = (S) => HI.heroines.filter((id) => { const r = S.rel[id]; return r.met && !r.estranged && (r.heartStage >= 3 || r.heatStage >= 3); });
  /* the household: all six are his and no two of them are still rivals or wary */
  E.household = (S) => { const h = E.harem(S); if (h.length < HI.heroines.length) return false; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) if (S.pairs[HI.pairKey(h[i], h[j])] < 1) return false; return true; };
  E.haremTier = (S) => { const n = E.harem(S).length; return E.household(S) ? 'household' : n >= 4 ? 'most' : n >= 2 ? 'some' : n === 1 ? 'one' : 'none'; };
  E.successes = (S) => Object.keys(HI.successes).filter((k) => S.flags[k] != null);
  const shared = (S, q) => {
    if (q.harem != null && E.harem(S).length < q.harem) return false;
    if (q.household && !E.household(S)) return false;
    if (q.ending && !q.ending.includes(S.ending)) return false;
    if (q.flags && !q.flags.every((k) => S.flags[k] != null)) return false;
    if (q.anyFlag && !q.anyFlag.some((k) => S.flags[k] != null)) return false;
    if (q.not && q.not.some((k) => S.flags[k] != null)) return false;
    if (q.before && q.before.some((id) => S.done[id] != null)) return false;
    for (const p in q.pstate || {}) if (!S.partners[p] || !q.pstate[p].includes(S.partners[p].state)) return false;
    return true;
  };

  /* what must still be true for a scene the player can pick up at any time: nobody in it has died, no woman in it is keeping her distance,
     and a secret behind her partner's back needs a partner who has not left or accepted it (unless the scene names his state itself) */
  const GONE = { seiji: 'seiji-died' };
  const stillTrue = function (S, sl) {
    if (sl.kind === 'main' || sl.kind === 'finale') return true;
    if (sl.who.some((id) => GONE[id] && S.flags[GONE[id]] != null)) return false;
    if (sl.kind !== 'rival' && !sl.winback && sl.who.some((id) => S.rel[id] && S.rel[id].estranged)) return false;
    const p = sl.kind === 'netori' && E.partnerOf(sl.lead);
    return !p || !!(sl.req && sl.req.pstate && sl.req.pstate[p]) || !['left', 'accepts'].includes(S.partners[p].state);
  };

  E.reqOK = function (S, sl) {
    const q = sl.req || {};
    if (!shared(S, q)) return false;
    if (sl.kind === 'gift') return false;
    if (S.done[sl.id] != null && !sl.repeat) return false;
    if (q.acts && !q.acts.includes(S.act)) return false;
    if (!stillTrue(S, sl)) return false;
    if (sl.winback) { const r = S.rel[sl.winback]; if (!r.estranged || S.n < r.estranged) return false; }
    if (sl.kind === 'main' || sl.kind === 'finale') { if (S.act !== sl.act) return false; } else if (S.act < (sl.act || 1)) return false;
    if (q.done && !q.done.every((id) => S.done[id] != null)) return false;
    if (q.any && !q.any.some((id) => S.done[id] != null)) return false;
    if (q.met && !q.met.every((id) => S.rel[id] && S.rel[id].met)) return false;
    for (const m of ['heart', 'heat']) for (const id in q[m] || {}) if (!S.rel[id] || S.rel[id][m + 'Stage'] < q[m][id]) return false;
    for (const id in q.nights || {}) if (E.nights(S, id) < q.nights[id]) return false;
    for (const id in q.standing || {}) if (S.standing[id] == null || (q.standing[id] >= 0 ? S.standing[id] < q.standing[id] : S.standing[id] > q.standing[id])) return false;
    for (const p in q.suspicion || {}) if (!S.partners[p] || S.partners[p].suspicion < q.suspicion[p]) return false;
    for (const p in q.faceBelow || {}) if (!S.partners[p] || S.partners[p].face >= q.faceBelow[p]) return false;
    if (sl.kind === 'stage' && sl.step) { const [id, m, to] = sl.step; const r = S.rel[id]; if (r[m + 'Stage'] !== to - 1 || r[m] < HI.METER_AT[to]) return false; }
    for (const k in q.stance || {}) if (S.pairs[k] == null || S.pairs[k] < q.stance[k]) return false;
    /* a written night of two or more: only when every woman wants it and every pair is Close (the same gate as any group night) */
    if (sl.kind === 'harem' && (sl.heatCap || 0) >= 3) { const ws = sl.who.filter(E.isLover); if (ws.length > 1 && !E.groupOK(S, ws)) return false; }
    /* while she is making him wait (a denial game), her written nights wait too */
    if ((sl.heatCap || 0) >= 3 && E.denied(S, sl.who)) return false;
    if (sl.kind !== 'main' && sl.kind !== 'finale' && !sl.who.filter((id) => HI.heroines.includes(id)).every((id) => S.rel[id].met)) return false;
    return true;
  };

  /* the hub: rows the player can choose from, in sections */
  E.offers = function (S) {
    if (S.scene || S.choice) return [];
    if (S.lab) return [{ kind: 'lab', section: 'Scene Lab', title: 'Begin', who: S.labSetup.who.concat(S.labSetup.men || [], S.labSetup.cast || []), place: S.labSetup.place }];
    const rows = []; const avail = HI.storylets.filter((s) => E.reqOK(S, s));
    const main = E.nextMain(S); if (main) rows.push(rowOf(S, main, 'Story')); if (main && main.auto) return rows;
    for (const s of avail.filter((s) => s.kind === 'rival')) rows.push(rowOf(S, s, 'Trouble'));
    for (const s of avail.filter((s) => s.kind === 'stage')) rows.push(rowOf(S, s, 'Her moment'));
    for (const s of avail.filter((s) => s.kind === 'netori')) rows.push(rowOf(S, s, 'Her secret'));
    for (const s of avail.filter((s) => s.kind === 'harem')) rows.push(rowOf(S, s, s.who.filter(E.isLover).length > 2 ? 'All of them' : 'Two of them'));
    for (const s of avail.filter((s) => s.kind === 'dream')) rows.push(rowOf(S, s, 'Her dream'));
    for (const s of avail.filter((s) => s.kind === 'fantasy')) rows.push(rowOf(S, s, 'Her fantasy'));
    for (const s of avail.filter((s) => s.kind === 'kink')) rows.push(rowOf(S, s, 'Her kinks'));
    for (const s of avail.filter((s) => s.kind === 'shared')) rows.push(rowOf(S, s, 'With him there'));
    rows.push(...E.eventRows(S), ...E.playRows(S), ...E.gameRows(S), ...E.annivRows(S));
    const away = (id) => !!S.rel[id].estranged;
    for (const id of H()) { const inv = S.invites[id]; if (inv && !away(id)) rows.push({ kind: 'invite', section: 'Invitations', who: [id], lead: id, place: inv.place, title: inv.missing ? `${E.name(id)} misses you` : `${E.name(id)} is asking`, teaser: inv.text }); }
    for (const id of H()) { const r = S.rel[id]; const c = HI.cast[id]; if (!r.met || away(id) || !c.wants || (r.heartStage < 1 && r.heatStage < 1)) continue; const w = c.wants[r.want]; rows.push({ kind: 'want', section: 'What they want', who: [id], lead: id, place: w.place, title: w.title, teaser: w.beat, wantOf: id }); }
    for (const id of H()) { const r = S.rel[id]; if (!r.met || away(id) || !HI.cast[id].places) continue; const places = HI.cast[id].places; rows.push({ kind: 'free', section: 'Spend time', who: [id], lead: id, place: places[S.n % places.length], title: `Time with ${E.name(id)}`, teaser: `${E.heartName(r.heartStage)} · ${E.heatName(r.heatStage)} · ${HI.places[places[S.n % places.length]].name}` }); }
    for (const s of avail.filter((s) => s.kind === 'side')) rows.push(rowOf(S, s, 'Around town'));
    for (const s of avail.filter((s) => s.kind === 'fling')) rows.push(rowOf(S, s, 'Someone new'));
    rows.push(...E.dateRow(S));
    rows.push(...E.groupRows(S));
    return rows;
  };
  /* what the hub shows first: the main story's next scene and up to six suggestions, urgent ones first, then one from each kind and a new
     face where it can, moving on as the story does. Everything else waits behind More. */
  const URGENT = ['Trouble', 'Her moment', 'Invitations', 'Remember'], SUGGEST = 6;
  E.suggest = function (S, rows) {
    if (S.lab || rows.length <= SUGGEST + 1) return rows;
    const main = rows.find((r) => r.section === 'Story'), rest = rows.filter((r) => r.section !== 'Story');
    const kinds = [...new Set(rest.map((r) => r.section))]; const later = kinds.filter((k) => !URGENT.includes(k)); const turn = later.length ? S.n % later.length : 0;
    const order = URGENT.filter((k) => kinds.includes(k)).concat(later.slice(turn), later.slice(0, turn)); const out = [];
    for (const fresh of [true, false]) for (let i = 0; i < SUGGEST && out.length < SUGGEST; i++) for (const k of order) {
      if (out.length >= SUGGEST) break;
      const r = rest.find((x) => x.section === k && !out.includes(x) && !(fresh && out.some((o) => o.lead === x.lead))); if (r) out.push(r);
    }
    return (main ? [main] : []).concat(out);
  };
  function rowOf(S, s, section) { return { kind: 'story', section, sid: s.id, title: s.title, teaser: s.teaser || '', who: whoOf(S, s), lead: leadOf(S, s), place: s.place }; }
  /* the storylet's roster, plus the women who are his now when the scene brings them */
  function whoOf(S, s) { return s.bring === 'harem' ? [...new Set(s.who.concat(E.harem(S)))] : s.who.slice(); }
  function leadOf(S, s) { if (s.id === 'a3-photos') return E.riskiest(S) || s.lead; return s.lead; }
  E.riskiest = (S) => { const sus = (id) => { const p = E.partnerOf(id); return p && S.partners[p] ? S.partners[p].suspicion : 0; }; const ws = HI.heroines.filter((id) => S.rel[id].heatStage >= 2 || S.rel[id].heartStage >= 3); const pool = ws.length ? ws : HI.heroines.filter((id) => S.rel[id].met); if (!pool.length) return null; return pool.sort((a, b) => (sus(b) - sus(a)) || (S.rel[b].heat + S.rel[b].heart - S.rel[a].heat - S.rel[a].heart))[0]; };

  /* open a row: one event, every fact of the scene fixed here (roster rule: nothing in the scene changes who is in it) */
  E.openRow = function (S, row) {
    let ev;
    if (row.kind === 'story') {
      const s = byId[row.sid]; const lead = leadOf(S, s); const who = whoOf(S, s); if (s.id === 'a3-photos' && lead && !who.includes(lead)) who.push(lead);
      ev = { t: 'open', kind: s.kind, sid: s.id, title: s.title, place: s.place, mood: s.mood || 'day', who, lead, beats: E.fillBeats(S, s), mourning: !!s.mourning, reveals: s.reveals || null, men: !!s.men };
    } else if (row.kind === 'play') {
      const pl = E.play(row.pid); const id = row.lead; const p = E.partnerOf(id);
      const who = [id].concat(pl.withPartner && p ? [p] : []);
      ev = { t: 'open', kind: 'play', pid: pl.id, title: row.title, place: row.place, mood: pl.mood || 'night', who, lead: id, beats: E.playBeats(pl, id, row.place), playCap: pl.heatCap, near: !!pl.near };
    } else if (row.kind === 'event' || row.kind === 'birthday') { ev = E.openEvent(S, row);
    } else if (row.kind === 'anniv') { ev = E.openAnniv(S, row);
    } else if (row.kind === 'game') { ev = E.openGame(S, row);
    } else if (row.kind === 'group') { ev = E.openGroup(S, row);
    } else if (row.kind === 'date') { ev = E.openDate(S, row);
    } else if (row.kind === 'lab') {
      const L = S.labSetup; ev = { t: 'open', kind: 'lab', title: 'Scene Lab', place: L.place, mood: L.mood, who: L.who.concat(L.men || [], L.cast || []), lead: L.who[0], beats: L.premise ? [L.premise] : [] };
    } else {
      const beats = row.kind === 'want' ? [row.teaser] : row.kind === 'invite' ? [`She invited him: ${row.teaser}`] : [];
      ev = { t: 'open', kind: row.kind, title: row.title, place: row.place, mood: moodFor(S, row), who: row.who.slice(), lead: row.lead, beats, wantOf: row.wantOf || null };
    }
    if (ev.place === 'res-304' && S.flags['cast-out'] != null) ev.place = 'inn-room'; /* he lost his room for standing by her */
    const out = [ev]; if (row.kind === 'invite') out.push({ t: 'uninvite', who: row.lead });
    E.pushAll(S, out); return S;
  };
  function moodFor(S, row) { return (S.n + row.who.length) % 3 === 0 ? 'day' : 'night'; }
  E.fillBeats = function (S, s) {
    const h = E.harem(S);
    const haremLine = HI.haremEndings[E.haremTier(S)].replace('{names}', h.map(E.name).join(', ') || 'nobody');
    const done = E.successes(S); const succ = done.map((k) => HI.successes[k]).join(' ') + (done.length === Object.keys(HI.successes).length && E.household(S) ? ' ' + HI.totalSuccess : '');
    return (s.beats || []).map((b) => b.replace('{harem}', haremLine).replace('{success}', succ || 'Nothing else he set out to save was saved.').replace('{ending}', S.ending ? HI.endings[S.ending] : 'the vote was never cast.').replace('{lead}', E.name(leadOf(S, s) || 'yash')).replace('{women}', HI.heroines.filter((id) => S.rel[id].met).map((id) => `${E.name(id)} (${HI.HEART_MEANS[S.rel[id].heartStage]})`).join(', ')));
  };

  /* close the scene: storylet effects, her stage, her want, then the hub moves on one step */
  E.closeScene = function (S) {
    const sc = S.scene; if (!sc) return S; const out = [];
    if (sc.sid) {
      const s = byId[sc.sid];
      for (const f of s.fx || []) out.push(...[].concat(fxEvent(f, S)));
      if (s.step) out.push({ t: 'stage', who: s.step[0], m: s.step[1], to: s.step[2] });
      out.push({ t: 'done', sid: s.id });
      if (s.choice) out.push({ t: 'ask', sid: s.id });
    }
    if (sc.pid) { const pl = E.play(sc.pid); for (const f of E.absFx(pl.fx, sc.lead, E.partnerOf(sc.lead))) out.push(fxEvent(f, S)); out.push({ t: 'flag', k: `play:${sc.pid}:${sc.lead}` }); }
    if (sc.kind === 'want' && sc.wantOf) out.push({ t: 'meter', who: sc.wantOf, m: 'heart', n: 6, why: 'what she wanted' }, { t: 'want', who: sc.wantOf });
    out.push(...E.worldClose(S, sc), ...E.gameClose(S, sc), ...E.groupClose(S, sc), ...E.learnClose(S, sc));
    if (!S.lab && sc.heat >= 3) for (const id of E.present(S)) out.push({ t: 'night', who: id, appetite: E.appetite(S, id) }); /* a night together: the next one differs */
    const recap = E.recapOf(S); if (recap) out.push(recap);
    out.push({ t: 'close' });
    E.pushAll(S, out); E.settle(S); E.tick(S); return S;
  };
  function fxEvent(f, S) {
    const [t, a, b, c] = f;
    switch (t) {
      case 'heart': case 'heat': return { t: 'meter', who: a, m: t, n: b, why: c || '' };
      case 'standing': return { t, who: a, n: b };
      case 'suspicion': return { t, who: a, n: b };
      case 'pstate': return { t, who: a, state: b };
      case 'nerve': return { t, who: a, n: b };
      case 'face': return { t, who: a, n: b };
      case 'estrange': return { t, who: a, until: b ? (S ? S.n : 0) + b : 0 };
      case 'flag': return { t, k: a };
      case 'unflag': return { t: 'flag', k: a, on: false };
      case 'stance': return { t, a, b, d: c };
      case 'fact': return { t, who: a, text: b };
      case 'prot': return { t, who: a };
      case 'meet': return { t, who: a };
      case 'act': return { t, n: a };
      case 'ending': return { t, k: a };
      /* ['harem', n]: every two women who are his now grow closer (or cooler) to each other by n */
      case 'harem': { const h = S ? E.harem(S) : []; const ev = []; for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) ev.push({ t: 'stance', a: h[i], b: h[j], d: a }); return ev; }
      default: throw new Error('unknown fx ' + t);
    }
  }
  E.fxEvent = fxEvent;
  /* what a story choice decided, in words, for everyone in that scene: later briefs carry it, so the cast remembers his answer */
  E.outcomeLine = (s, o) => `In "${s.title}" the question was "${s.choice.q.replace(/[:?]\s*$/, '')}?" and Yash chose "${o.label}".`;
  E.choose = function (S, i) {
    const s = byId[S.choice]; const o = s && s.choice.options[i]; if (!o || !E.optionOK(S, o)) throw new Error('no such option');
    const opened = S.ledger.filter((e) => e.t === 'open').pop(); const lead = opened && E.isLover(opened.lead) ? opened.lead : null;
    const ev = [].concat(...o.fx.filter((f) => lead || f[1] !== '{lead}').map((f) => fxEvent(f[1] === '{lead}' ? [f[0], lead, ...f.slice(2)] : f, S)));
    if (!o.fx.some((f) => f[0] === 'fact')) for (const id of (s.who || []).filter((w) => w !== 'yash' && HI.cast[w])) ev.push({ t: 'fact', who: id, text: E.outcomeLine(s, o) });
    E.pushAll(S, ev); E.push(S, { t: 'chose', i }); E.settle(S); return S;
  };

  /* a story choice can need something (her Heart, his broken face); options that are not open now are not shown */
  E.optionOK = function (S, o) {
    const q = o.req; if (!q) return true;
    if (!shared(S, q)) return false;
    for (const m of ['heart', 'heat']) for (const id in q[m] || {}) if (S.rel[id][m + 'Stage'] < q[m][id]) return false;
    for (const p in q.faceBelow || {}) if (S.partners[p].face >= q.faceBelow[p]) return false;
    return true;
  };

  /* risqué plays: which are open for whom, how they read on the hub (with the odds), and their beats */
  const playById = {}; for (const pl of HI.plays) playById[pl.id] = pl;
  /* the Scene Lab's memory: a setup's key and name, and what has been tried so far (pairs of heroines, places) */
  E.labKey = (p) => p.who.slice().sort().join('+') + '@' + p.place;
  E.labName = (p) => `${p.who.map(E.name).join(' & ')} · ${(HI.places[p.place] || {}).name || p.place} · ${p.mood}${p.premise ? ' · ' + p.premise.slice(0, 40) : ''}`;
  E.labCoverage = function (tried) {
    const sets = tried.map((k) => k.split('@')); const pairs = Object.keys(HI.pairs); const places = new Set(sets.map((s) => s[1]));
    const done = pairs.filter((k) => sets.some(([w]) => k.split('|').every((id) => w.split('+').includes(id))));
    const left = pairs.filter((k) => !done.includes(k)).slice(0, 3).map((k) => k.split('|').map(E.name).join(' & '));
    const all = Object.keys(HI.places).filter((k) => !HI.places[k].noHeat).length;
    return `Tried so far: ${done.length} of ${pairs.length} pairs, ${places.size} of ${all} places.${left.length ? ' Not yet: ' + left.join(', ') + '.' : ''}`;
  };
  E.play = (id) => playById[id];
  E.playPlace = (pl, id) => E.spot(pl.place, id);
  E.playOK = function (S, pl, id) {
    const r = S.rel[id]; const c = HI.cast[id]; const n = pl.needs || {}; const p = c.partner; const P = p && S.partners[p];
    if (!r.met || r.estranged || S.flags[`play:${pl.id}:${id}`] != null) return false;
    if ((pl.act && S.act < pl.act) || (pl.acts && !pl.acts.includes(S.act))) return false;
    if (pl.partnered && (!P || ['left', 'accepts'].includes(P.state))) return false;
    if (n.heat && r.heatStage < n.heat) return false;
    if (n.nerve && r.nerve < n.nerve) return false;
    if (n.faceBelow && (!P || P.face >= n.faceBelow)) return false;
    const place = E.playPlace(pl, id); return !!(place && HI.places[place] && !HI.places[place].noHeat);
  };
  E.playBeats = (pl, id, place) => { const p = E.partnerOf(id); const m = { her: E.name(id), partner: p ? E.name(p) : 'him', place: HI.places[place].name }; return pl.beats.map((b) => E.fill(b, m)); };
  E.playOdds = function (S, pl, id) { if (S.lab) return 0; const p = E.partnerOf(id); const ps = p && S.partners[p] && S.partners[p].state !== 'accepts' && S.partners[p].state !== 'left' ? [p] : []; return E.odds(S, ps, (HI.places[E.playPlace(pl, id)] || {}).exposure || 0, pl.near, false); };
  E.playRows = function (S) {
    const rows = [];
    for (const id of H()) {
      const open = HI.plays.filter((pl) => E.playOK(S, pl, id)); if (!open.length) continue;
      const pl = open[Math.floor(E.roll(S.seed, 'play:' + id + ':' + S.n) * open.length)]; const place = E.playPlace(pl, id); const p = E.partnerOf(id);
      const odds = E.playOdds(S, pl, id); const m = { her: E.name(id), partner: p ? E.name(p) : '', place: HI.places[place].name };
      rows.push({ kind: 'play', section: 'Risqué', pid: pl.id, who: [id], lead: id, place, title: `${pl.title} · ${E.name(id)}`, teaser: E.fill(pl.teaser, m), odds });
    }
    return rows.slice(0, 4);
  };

  /* between scenes: invitations come and go, a neglected lover reaches out */
  E.tick = function (S) {
    E.push(S, { t: 'tick' }); if (S.lab) return S;
    E.pushAll(S, E.textEvents(S)); E.pushAll(S, E.gameEvents(S));
    for (const id of H()) {
      const r = S.rel[id]; const c = HI.cast[id]; if (!r.met || !c.invites || Math.max(r.heartStage, r.heatStage) < 1 || S.invites[id]) continue; const neglect = S.n - r.lastSeen;
      if (Math.max(r.heartStage, r.heatStage) >= 3 && neglect >= 8) { E.push(S, { t: 'meter', who: id, m: r.heartStage >= r.heatStage ? 'heart' : 'heat', n: -2, why: 'he has been away' }); E.push(S, { t: 'invite', who: id, text: c.invites[S.n % c.invites.length], place: c.places[0], until: S.n + 4, missing: true }); continue; }
      if (neglect >= 3 && Math.max(r.heart, r.heat) >= 20 && E.roll(S.seed, 'inv:' + id + ':' + S.n) < 0.5) E.push(S, { t: 'invite', who: id, text: c.invites[Math.floor(E.roll(S.seed, 'txt:' + id + S.n) * c.invites.length)], place: c.places[Math.floor(E.roll(S.seed, 'pl:' + id + S.n) * c.places.length)], until: S.n + 3 });
    }
    return S;
  };

  /* the journal: at most three open threads, each one plain sentence, from flags only */
  E.threads = function (S) {
    const t = [];
    if (S.act === 1 && S.flags['buyout-known'] != null && S.flags['holdouts-united'] == null && S.flags['holdouts-split'] == null) t.push('Ren has put a final offer for the arcade on Mio\'s counter.');
    if (S.act <= 2 && S.flags['heir-announced'] != null && S.flags['rev1'] == null) t.push('Seiji chose you himself. Nobody will say why.');
    if (S.flags['rev2'] != null && S.ending == null) t.push(S.flags['vote-ono'] != null ? 'Your vote stands because Ono answers for you. He will not let it break the company up.' : S.flags['cast-out'] != null ? `Your vote stands because ${S.flags['vote-haruka'] != null ? 'Haruka' : 'Akari'} signed for you.` : S.act >= 4 ? 'Twelve percent of the company is yours at the blossoms.' : 'Twelve percent of the company is yours at the blossoms, if you stay clean.');
    if (S.flags['war'] != null && S.flags['denied-her'] == null && S.flags['stood-by-her'] == null) t.push('Hiroshi wants a scandal. Someone is watching.');
    if (S.flags['airi-why'] != null && S.partners.ren.state !== 'left' && S.flags['wedding-day'] == null) t.push('Airi is engaged to Ren to protect Kaede\'s ryokan.');
    if (S.flags['rev3'] != null && S.flags['kazuya-exposed'] == null && S.flags['kazuya-saved'] == null) t.push('Kazuya has been stealing from the company.');
    for (const id of H()) if (S.rel[id].estranged) t.push(`${E.name(id)} is keeping her distance${S.n >= S.rel[id].estranged ? '; it may be time to go to her' : ''}.`);
    for (const p in S.partners) { const P = S.partners[p]; if (P.suspicion >= 60 && P.state !== 'accepts' && P.state !== 'left') t.push(`${E.name(p)} is close to working it out.`); }
    return t.slice(0, 3);
  };
})(HI.E);
