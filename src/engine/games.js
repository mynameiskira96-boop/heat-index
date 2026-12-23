/* HEAT INDEX games: tease games that run across scenes, and group nights in modes (src/data/games.js).
   A game is three facts in the save: the flag game:<id>:<who> (set when its start scene closes, valued at that scene count),
   the texts it sends while it holds, and gamedone:<id>:<who> when its payoff scene closes. Nothing else is stored. */
(function (E) {
  const byId = {}; for (const g of HI.games) byId[g.id] = g; E.game = (id) => byId[id];
  const started = (S, g, id) => S.flags[`game:${g.id}:${id}`];
  const ended = (S, g, id) => S.flags[`gamedone:${g.id}:${id}`] != null;
  /* the games running now: [{ g, who, at }] */
  E.activeGames = (S) => { const out = []; for (const g of HI.games) for (const id of HI.heroines) { const at = started(S, g, id); if (at != null && !ended(S, g, id)) out.push({ g, who: id, at }); } return out; };
  /* while a denial game runs, her other scenes stop at heat 2 */
  E.denied = (S, ids) => E.activeGames(S).some((a) => a.g.deny && ids.includes(a.who));
  const eligible = (S, g, id) => { const r = S.rel[id]; return r.met && !r.estranged && r.heatStage >= g.needs.heat && r.nerve >= (g.needs.nerve || 0) && started(S, g, id) == null && !ended(S, g, id); };

  /* hub rows: each game once per woman; at most one new game offered at a time, to the woman with the most Heat; payoffs when due */
  E.gameRows = function (S) {
    if (S.lab) return []; const rows = []; const active = E.activeGames(S);
    for (const a of active) if (S.n >= a.at + a.g.hold && !S.rel[a.who].estranged) rows.push(row(a.g, a.who, 'end'));
    if (!active.length) for (const g of HI.games) { const ws = HI.heroines.filter((id) => eligible(S, g, id)).sort((x, y) => S.rel[y].heat - S.rel[x].heat); if (ws.length) { rows.push(row(g, ws[0], 'start')); break; } }
    return rows;
  };
  function row(g, id, step) { const part = g[step]; return { kind: 'game', section: 'Games', game: g.id, step, who: [id], lead: id, place: E.spot(part.place, id), title: g.title, teaser: E.fill(part.teaser, { her: E.name(id) }) }; }
  E.openGame = (S, row) => { const g = byId[row.game]; const part = g[row.step]; return { t: 'open', kind: 'game', game: `${g.id}:${row.step}`, title: g.title, place: row.place, mood: 'night', who: [row.lead], lead: row.lead, beats: part.beats.map((b) => E.fill(b, { her: E.name(row.lead) })), playCap: row.step === 'start' ? 2 : 4 }; };
  E.gameClose = function (S, sc) {
    if (!sc.game) return []; const [gid, step] = sc.game.split(':'); const g = byId[gid]; const id = sc.lead;
    if (step === 'start') return [{ t: 'flag', k: `game:${gid}:${id}` }];
    return [{ t: 'flag', k: `gamedone:${gid}:${id}` }].concat(g.fx.map(([k, n, why]) => (k === 'nerve' ? { t: 'nerve', who: id, n } : { t: 'meter', who: id, m: k, n, why: why || g.title })));
  };
  /* between scenes: the next text of each running game, in order, and the risk that her partner finds her phone */
  E.gameEvents = function (S) {
    const out = [];
    for (const a of E.activeGames(S)) {
      const k = S.n - a.at - 1; if (k >= 0 && k < (a.g.texts || []).length && !S.flags[`gtext:${a.g.id}:${a.who}:${k}`]) out.push({ t: 'text', who: a.who, text: E.fill(a.g.texts[k], { her: E.name(a.who) }) }, { t: 'flag', k: `gtext:${a.g.id}:${a.who}:${k}` });
      const p = E.partnerOf(a.who); const ps = p && S.partners[p];
      if (a.g.risk && ps && ['dark', 'suspicious'].includes(ps.state) && S.flags[`phone:${a.who}`] == null && E.roll(S.seed, `phone:${a.who}:${S.n}`) < a.g.risk)
        out.push({ t: 'suspicion', who: p, n: 15 }, { t: 'flag', k: `phone:${a.who}` });
    }
    return out;
  };

  /* group nights: two or three women who all want it (the group gate), offered in the first mode that group has not played yet */
  E.groups = function (S) {
    const ws = HI.heroines.filter((id) => S.rel[id].met && !S.rel[id].estranged && E.capOf(S, id) >= 3); const out = [];
    for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) {
      if (E.groupOK(S, [ws[i], ws[j]])) out.push([ws[i], ws[j]]);
      for (let k = j + 1; k < ws.length; k++) if (E.groupOK(S, [ws[i], ws[j], ws[k]])) out.push([ws[i], ws[j], ws[k]]);
    }
    return out;
  };
  const modeKey = (g, m) => `mode:${g.join('+')}:${m.id}`;
  const modesFor = (g) => HI.groupModes.filter((m) => g.length >= (m.min || 2));
  E.groupRows = function (S) {
    const rows = [];
    for (const g of E.groups(S)) {
      const ms = modesFor(g); const m = ms.find((x) => S.flags[modeKey(g, x)] == null) || ms[S.n % ms.length];
      const f = { a: E.name(g[0]), b: E.name(g[1]), c: g[2] ? E.name(g[2]) : '', them: E.names(g) };
      rows.push({ kind: 'group', section: 'Together', mode: m.id, who: g, lead: g[0], place: HI.SPOTS.home[g[0]], title: E.fill(m.title, f), teaser: E.fill(m.teaser, f) });
    }
    /* the hub shows the three groups that have waited longest for a night */
    const last = (r) => Math.max(...r.who.map((id) => S.rel[id].lastSeen)); return rows.sort((x, y) => last(x) - last(y)).slice(0, 3);
  };
  E.openGroup = (S, row) => { const m = HI.groupModes.find((x) => x.id === row.mode) || HI.groupModes[0]; const g = row.who; const f = { a: E.name(g[0]), b: E.name(g[1]), c: g[2] ? E.name(g[2]) : '', them: E.names(g) };
    return { t: 'open', kind: 'group', mode: m.id, title: row.title, place: row.place || HI.SPOTS.home[g[0]], mood: 'night', who: g.slice(), lead: g[0], beats: m.beats.map((b) => E.fill(b, f)) }; };
  E.groupClose = (S, sc) => (sc.mode ? [{ t: 'flag', k: modeKey(sc.who, { id: sc.mode }) }] : []);
})(HI.E);
