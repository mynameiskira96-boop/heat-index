/* HEAT INDEX director: what can happen now. Reads the save and the storylets, offers the hub rows, opens and closes scenes. */
(function (E) {
  const H = () => HI.heroines;
  const byId = {}; for (const s of HI.storylets) byId[s.id] = s;
  E.storylet = (id) => byId[id];
  const mainDone = (S, act) => HI.storylets.filter((s) => s.act === act && s.kind === 'main' && S.done[s.id] != null).length;

  E.reqOK = function (S, sl) {
    const q = sl.req || {};
    if (S.done[sl.id] != null) return false;
    if (sl.kind === 'main' || sl.kind === 'finale') { if (S.act !== sl.act) return false; } else if (S.act < (sl.act || 1)) return false;
    if (q.done && !q.done.every((id) => S.done[id] != null)) return false;
    if (q.any && !q.any.some((id) => S.done[id] != null)) return false;
    if (q.flags && !q.flags.every((k) => S.flags[k] != null)) return false;
    if (q.not && q.not.some((k) => S.flags[k] != null)) return false;
    if (q.met && !q.met.every((id) => S.rel[id] && S.rel[id].met)) return false;
    for (const id in q.stage || {}) if (!S.rel[id] || S.rel[id].stage < q.stage[id]) return false;
    for (const id in q.bond || {}) if (!S.rel[id] || S.rel[id].bond < q.bond[id]) return false;
    for (const id in q.risk || {}) if (!S.rel[id] || S.rel[id].risk < q.risk[id]) return false;
    if (q.mainDone && mainDone(S, sl.act) < q.mainDone) return false;
    if (sl.kind === 'stage' && S.rel[sl.stage[0]].stage !== sl.stage[1] - 1) return false;
    if (sl.kind !== 'main' && sl.kind !== 'finale' && !sl.who.filter(E.isHeroine).every((id) => S.rel[id].met)) return false;
    return true;
  };

  /* the hub: rows the player can choose from, in sections */
  E.offers = function (S) {
    if (S.scene || S.choice) return [];
    if (S.lab) return [{ kind: 'lab', section: 'Scene Lab', title: 'Begin', who: S.labSetup.who, place: S.labSetup.place }];
    const rows = []; const avail = HI.storylets.filter((s) => E.reqOK(S, s));
    const auto = avail.find((s) => s.auto); if (auto) return [rowOf(S, auto, 'Story')];
    for (const s of avail.filter((s) => s.kind === 'finale' || s.kind === 'main')) rows.push(rowOf(S, s, 'Story'));
    for (const s of avail.filter((s) => s.kind === 'rival')) rows.push(rowOf(S, s, 'Trouble'));
    for (const s of avail.filter((s) => s.kind === 'stage')) rows.push(rowOf(S, s, 'Her moment'));
    for (const s of avail.filter((s) => s.kind === 'harem')) rows.push(rowOf(S, s, 'Two of them'));
    for (const id of H()) { const inv = S.invites[id]; if (inv) rows.push({ kind: 'invite', section: 'Invitations', who: [id], lead: id, place: inv.place, title: inv.missing ? `${E.name(id)} misses you` : `${E.name(id)} is asking`, teaser: inv.text }); }
    for (const id of H()) { const r = S.rel[id]; if (!r.met || r.stage < 1) continue; const w = HI.cast[id].wants[r.want]; rows.push({ kind: 'want', section: 'What they want', who: [id], lead: id, place: w.place, title: w.title, teaser: w.beat, wantOf: id }); }
    for (const id of H()) { const r = S.rel[id]; if (!r.met) continue; const places = HI.cast[id].places; rows.push({ kind: 'free', section: 'Spend time', who: [id], lead: id, place: places[S.n % places.length], title: `Time with ${E.name(id)}`, teaser: `${E.stageName(r.stage)} · ${HI.places[places[S.n % places.length]].name}` }); }
    for (const g of E.groups(S)) rows.push({ kind: 'group', section: 'Together', who: g, lead: g[0], place: groupPlace(g), title: `A night with ${g.map(E.name).join(' and ')}`, teaser: 'They both want it.' });
    return rows;
  };
  function rowOf(S, s, section) { return { kind: 'story', section, sid: s.id, title: s.title, teaser: s.teaser || '', who: s.who, lead: leadOf(S, s), place: s.place }; }
  function leadOf(S, s) { if (s.id === 'a3-photos') return E.riskiest(S) || s.lead; return s.lead; }
  E.riskiest = (S) => { const ws = H().filter((id) => S.rel[id].stage >= 2); if (!ws.length) return null; return ws.sort((a, b) => (S.rel[b].risk - S.rel[a].risk) || (S.rel[b].bond - S.rel[a].bond))[0]; };
  function groupPlace(g) { const home = { mio: 'tam-flat', kaede: 'nak-attic', airi: 'airi-room', saki: 'saki-studio', akari: 'akari-home', haruka: 'hotel' }; return home[g[0]] || 'res-304'; }
  E.groups = function (S) { const out = []; const ws = H().filter((id) => S.rel[id].stage >= 3); for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) if (E.groupOK(S, [ws[i], ws[j]])) out.push([ws[i], ws[j]]); return out; };

  /* open a row: one event, every fact of the scene fixed here (roster rule: nothing in the scene changes who is in it) */
  E.openRow = function (S, row) {
    let ev;
    if (row.kind === 'story') {
      const s = byId[row.sid]; const lead = leadOf(S, s); const who = s.who.slice(); if (s.id === 'a3-photos' && lead && !who.includes(lead)) who.push(lead);
      ev = { t: 'open', kind: s.kind, sid: s.id, title: s.title, place: s.place, mood: s.mood || 'day', who, lead, beats: E.fillBeats(S, s), mourning: !!s.mourning, reveals: s.reveals || null };
    } else if (row.kind === 'lab') {
      const L = S.labSetup; ev = { t: 'open', kind: 'lab', title: 'Scene Lab', place: L.place, mood: L.mood, who: L.who.slice(), lead: L.who[0], beats: L.premise ? [L.premise] : [] };
    } else {
      const beats = row.kind === 'want' ? [row.teaser] : row.kind === 'invite' ? [`She invited him: ${row.teaser}`] : row.kind === 'group' ? ['Both of them chose this night together; the three of them, nobody else.'] : [];
      ev = { t: 'open', kind: row.kind, title: row.title, place: row.place, mood: moodFor(S, row), who: row.who.slice(), lead: row.lead, beats, wantOf: row.wantOf || null };
    }
    const out = [ev]; if (row.kind === 'invite') out.push({ t: 'uninvite', who: row.lead });
    for (const id of ev.who) if (E.isHeroine(id) && !S.rel[id].met && (row.kind === 'story')) { /* introduced by the storylet's own fx at the end */ }
    E.pushAll(S, out); return S;
  };
  function moodFor(S, row) { return (S.n + row.who.length) % 3 === 0 ? 'day' : 'night'; }
  E.fillBeats = function (S, s) {
    return (s.beats || []).map((b) => b.replace('{ending}', S.ending ? HI.endings[S.ending] : 'the vote was never cast.').replace('{women}', H().filter((id) => S.rel[id].met).map((id) => `${E.name(id)} (${E.stageName(S.rel[id].stage)})`).join(', ')));
  };

  /* close the scene: storylet effects, her stage, her want, then the hub moves on one step */
  E.closeScene = function (S) {
    const sc = S.scene; if (!sc) return S; const out = [];
    if (sc.sid) {
      const s = byId[sc.sid];
      for (const f of s.fx || []) out.push(fxEvent(f));
      if (s.stage) out.push({ t: 'stage', who: s.stage[0], to: s.stage[1] });
      out.push({ t: 'done', sid: s.id });
      if (s.choice) out.push({ t: 'ask', sid: s.id });
    }
    if (sc.kind === 'want' && sc.wantOf) out.push({ t: 'bond', who: sc.wantOf, n: 6, why: 'what she wanted' }, { t: 'want', who: sc.wantOf });
    out.push({ t: 'close' });
    E.pushAll(S, out); E.pushAll(S, E.autoEvents(S)); E.tick(S); return S;
  };
  function fxEvent(f) {
    const [t, a, b, c] = f;
    switch (t) {
      case 'bond': return { t, who: a, n: b, why: c || '' };
      case 'flag': return { t, k: a };
      case 'unflag': return { t: 'flag', k: a, on: false };
      case 'stance': return { t, a, b, d: c };
      case 'fact': return { t, who: a, text: b };
      case 'risk': return { t, who: a, n: b };
      case 'prot': return { t, who: a };
      case 'meet': return { t, who: a };
      case 'act': return { t, n: a };
      case 'ending': return { t, k: a };
      default: throw new Error('unknown fx ' + t);
    }
  }
  E.fxEvent = fxEvent;
  E.choose = function (S, i) {
    const s = byId[S.choice]; const o = s && s.choice.options[i]; if (!o) throw new Error('no such option');
    E.pushAll(S, o.fx.map(fxEvent)); E.push(S, { t: 'chose', i }); E.pushAll(S, E.autoEvents(S)); return S;
  };

  /* between scenes: invitations come and go, a neglected lover reaches out */
  E.tick = function (S) {
    E.push(S, { t: 'tick' }); if (S.lab) return S;
    for (const id of H()) {
      const r = S.rel[id]; if (!r.met || r.stage < 1 || S.invites[id]) continue; const neglect = S.n - r.lastSeen; const c = HI.cast[id];
      if (r.stage >= 3 && neglect >= 8) { E.push(S, { t: 'bond', who: id, n: -2, why: 'he has been away' }); E.push(S, { t: 'invite', who: id, text: c.invites[S.n % c.invites.length], place: c.places[0], until: S.n + 4, missing: true }); continue; }
      if (neglect >= 3 && r.bond >= 20 && E.roll(S.seed, 'inv:' + id + ':' + S.n) < 0.5) E.push(S, { t: 'invite', who: id, text: c.invites[Math.floor(E.roll(S.seed, 'txt:' + id + S.n) * c.invites.length)], place: c.places[Math.floor(E.roll(S.seed, 'pl:' + id + S.n) * c.places.length)], until: S.n + 3 });
    }
    return S;
  };

  /* the journal: at most three open threads, each one plain sentence, from flags only */
  E.threads = function (S) {
    const t = [];
    if (S.act === 1 && S.flags['buyout-known'] != null && S.flags['holdouts-united'] == null && S.flags['holdouts-split'] == null) t.push('Ren has put a final offer for the arcade on Mio\'s counter.');
    if (S.act <= 2 && S.flags['heir-announced'] != null && S.flags['rev1'] == null) t.push('Seiji chose you himself. Nobody will say why.');
    if (S.flags['rev2'] != null && S.ending == null) t.push('Twelve percent of the company is yours at the blossoms, if you stay clean.');
    if (S.flags['war'] != null && S.flags['denied-her'] == null && S.flags['stood-by-her'] == null) t.push('Hiroshi wants a scandal. Someone is watching.');
    if (S.flags['airi-why'] != null && S.flags['airi-free'] == null) t.push('Airi is engaged to Ren to protect Kaede\'s ryokan.');
    if (S.flags['rev3'] != null && S.flags['kazuya-exposed'] == null && S.flags['kazuya-saved'] == null) t.push('Kazuya has been stealing from the company.');
    return t.slice(0, 3);
  };
})(HI.E);
