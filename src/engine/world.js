/* HEAT INDEX world: festivals, birthdays, anniversaries of firsts, dates, the phone. No clock: an act is a season,
   and in After the Blossoms the year turns every 40 scenes, so everything comes back. */
(function (E) {
  const L = () => HI.lovers;
  E.YEAR = 40;
  E.cycle = (S) => (S.act < 5 ? 'a' + S.act : 'y' + Math.floor((S.n - (S.actAt || 0)) / E.YEAR));
  const inSeason = (S, act) => S.act >= 5 || S.act === act;
  const close = (S, id) => Math.max(S.rel[id].heartStage, S.rel[id].heatStage);
  /* flings are one-offs: they are not taken to festivals, on dates, or remembered on anniversaries */
  E.company = (S) => HI.heroines.filter((id) => S.rel[id].met && !S.rel[id].estranged && close(S, id) >= 1);
  const them = (ids) => (ids.length ? E.names(ids) : 'his friends');

  /* ---- festivals and holidays ---- */
  const evById = {}; for (const ev of HI.events) evById[ev.id] = ev; E.event = (id) => evById[id];
  E.eventRows = function (S) {
    if (S.lab) return []; const rows = []; const cy = E.cycle(S); const comp = E.company(S);
    for (const ev of HI.events) if (inSeason(S, ev.act) && S.flags[`ev:${ev.id}:${cy}`] == null && comp.length) rows.push({ kind: 'event', section: 'This season', eid: ev.id, pick: ev.who, title: ev.title, teaser: E.fill(ev.teaser, { her: 'She', them: 'everyone' }), who: [], place: ev.place });
    for (const id of L()) if (HI.birthdays[id] && inSeason(S, HI.birthdays[id]) && S.flags[`bday:${id}:${cy}`] == null && comp.includes(id)) rows.push({ kind: 'birthday', section: 'This season', who: [id], lead: id, place: HI.SPOTS.home[id], title: `${E.name(id)}'s birthday`, teaser: 'She says she does not want a fuss.' });
    if (inSeason(S, HI.birthdays.yash) && S.flags[`bday:yash:${cy}`] == null && comp.some((id) => S.rel[id].heartStage >= 2)) rows.push({ kind: 'birthday', section: 'This season', who: comp.filter((id) => S.rel[id].heartStage >= 2).slice(0, 3), lead: null, yash: true, place: 'res-kitch', title: 'Your birthday', teaser: 'You told nobody. Somebody found out.' });
    return rows;
  };
  E.openEvent = function (S, row) {
    const who = row.who.slice(); const m = { her: who.length ? E.name(who[0]) : 'she', them: them(who) };
    if (row.kind === 'event') {
      const ev = evById[row.eid];
      /* the after-dark version: every woman who came is open to sex with him, and two or more pass the group gate */
      const dark = ev.after && who.length && who.every((id) => E.capOf(S, id) >= 3) && (who.length < 2 || E.groupOK(S, who));
      const v = dark ? ev.after : ev;
      return { t: 'open', kind: 'event', eid: ev.id, title: ev.title, place: v.place, mood: dark ? 'night' : ev.mood, who, lead: who[0], beats: v.beats.map((b) => E.fill(b, m)), playCap: dark ? 4 : ev.heatCap };
    }
    if (row.yash) return { t: 'open', kind: 'birthday', bday: 'yash', title: 'Your birthday', place: row.place, mood: 'night', who, lead: who[0], beats: HI.birthdayBeats.yash.map((b) => E.fill(b, m)), playCap: 3 };
    return { t: 'open', kind: 'birthday', bday: who[0], title: row.title, place: row.place, mood: 'night', who, lead: who[0], beats: HI.birthdayBeats.her.map((b) => E.fill(b, m)), playCap: 4 };
  };

  /* ---- firsts and their anniversaries ---- */
  const FIRST = { kiss: 'your first kiss', night: 'your first night', caught: 'the first time you were nearly caught' };
  E.firstEvents = function (S) {
    const sc = S.scene; if (!sc || S.lab) return []; const out = [];
    for (const id of E.present(S)) { const has = (k) => S.firsts.some((f) => f.who === id && f.k === k);
      if ((sc.heatNow || 0) >= 2 && !has('kiss')) out.push({ t: 'first', who: id, k: 'kiss' });
      if ((sc.heatNow || 0) >= 3 && !has('night')) out.push({ t: 'first', who: id, k: 'night' });
      if (sc.caught && S.rel[id].heatStage >= 1 && !has('caught')) out.push({ t: 'first', who: id, k: 'caught' }); }
    return out;
  };
  E.annivRows = function (S) {
    if (S.lab) return [];
    return S.firsts.filter((f) => HI.heroines.includes(f.who) && S.n >= f.n + 15 && S.flags[`anniv:${f.who}:${f.k}`] == null && S.rel[f.who].met && !S.rel[f.who].estranged).slice(0, 2)
      .map((f) => ({ kind: 'anniv', section: 'Remember', who: [f.who], lead: f.who, first: f.k, place: HI.SPOTS.home[f.who], title: `Since ${FIRST[f.k]}`, teaser: `${E.name(f.who)} has not forgotten ${FIRST[f.k]}.` }));
  };
  E.openAnniv = function (S, row) {
    const id = row.lead; const f = S.firsts.find((x) => x.who === id && x.k === row.first); const rc = S.recaps.filter((r) => r.who.includes(id) && r.n >= f.n).slice(0, 1)[0];
    const then = rc ? rc.text : FIRST[row.first];
    return { t: 'open', kind: 'anniv', first: row.first, title: row.title, place: row.place, mood: 'night', who: [id], lead: id,
      beats: [`${E.name(id)} brings up ${FIRST[row.first]} out of nowhere; she remembers it exactly (it was: ${then}).`, 'She asks what he remembers, and tells him what she has never told him about that night.', 'She wants to mark it somehow, her way.'] };
  };

  /* ---- dates you plan ---- */
  E.dateOK = (S, spot, id) => { const r = S.rel[id]; return !S.lab && r.met && !r.estranged && close(S, id) >= spot.needs && (!spot.act || S.act >= spot.act) && S.flags[`date:${spot.id}:${id}`] == null; };
  E.dateRow = (S) => (S.lab || !E.company(S).length ? [] : [{ kind: 'dateplan', section: 'Ask her out', who: [], title: 'Plan a date', teaser: 'Pick her, pick the place.' }]);
  E.openDate = function (S, row) {
    const spot = HI.dateSpots.find((d) => d.id === row.spot); const id = row.lead;
    return { t: 'open', kind: 'date', spot: spot.id, title: `${spot.title} with ${E.name(id)}`, place: spot.place, mood: 'night', who: [id], lead: id, beats: spot.beats.map((b) => E.fill(b, { her: E.name(id) })) };
  };

  /* ---- closing a world scene: what it leaves behind ---- */
  E.worldClose = function (S, sc) {
    const out = []; const cy = E.cycle(S);
    if (sc.eid) { const ev = evById[sc.eid]; out.push({ t: 'flag', k: `ev:${ev.id}:${cy}` }); for (const id of sc.who.filter(E.isLover)) out.push({ t: 'meter', who: id, m: 'heart', n: 3, why: ev.title }); if (ev.gift && sc.who.length === 1 && HI.gifts[sc.who[0]]) out.push({ t: 'ask', sid: 'gift-' + sc.who[0] }); }
    if (sc.bday) { out.push({ t: 'flag', k: `bday:${sc.bday}:${cy}` }); if (sc.bday === 'yash') { for (const id of sc.who) out.push({ t: 'meter', who: id, m: 'heart', n: 4, why: 'his birthday' }); } else if (HI.gifts[sc.bday]) out.push({ t: 'ask', sid: 'gift-' + sc.bday }); }
    if (sc.first) out.push({ t: 'flag', k: `anniv:${sc.lead}:${sc.first}` }, { t: 'meter', who: sc.lead, m: 'heart', n: 5, why: 'she remembered' });
    if (sc.spot) { const spot = HI.dateSpots.find((d) => d.id === sc.spot); out.push({ t: 'flag', k: `date:${spot.id}:${sc.lead}` }); if (spot.vibe === 'friend') out.push({ t: 'standing', who: sc.lead, n: 4 }); else out.push({ t: 'meter', who: sc.lead, m: spot.vibe, n: 4, why: spot.title }); }
    return out;
  };

  /* ---- the phone: she texts between scenes; you reply with a direction ---- */
  E.textEvents = function (S) {
    if (S.lab) return []; const out = [];
    for (const id of L()) {
      const r = S.rel[id]; const T = HI.texts[id]; if (!T || !r.met || r.estranged || close(S, id) < 1) continue;
      if (S.inbox.some((m) => m.who === id && !m.replied)) continue;
      if (E.roll(S.seed, 'txt:' + id + ':' + S.n) > 0.35) continue;
      const p = E.partnerOf(id); const sus = p && S.partners[p] && S.partners[p].state === 'suspicious';
      const band = sus && T.careful && E.roll(S.seed, 'care:' + id + S.n) < 0.5 ? 'careful' : r.heatStage >= 3 ? 'heat' : r.heartStage >= 2 ? 'heart' : 'friend';
      const used = new Set(S.inbox.filter((m) => m.who === id).slice(-6).map((m) => m.text)); const pool = T[band].filter((x) => !used.has(x)); const list = pool.length ? pool : T[band];
      out.push({ t: 'text', who: id, text: list[Math.floor(E.roll(S.seed, 'pick:' + id + S.n) * list.length)] });
    }
    return out;
  };
  E.REPLIES = [['care', '♥ Sweet'], ['tease', '🔥 Flirt'], ['warm', '☺ Friendly'], ['cold', '✖ Brush off']];
  E.reply = function (S, i, tag) {
    const msg = S.inbox[i]; if (!msg || msg.replied) return []; const id = msg.who; const out = [{ t: 'reply', i, tag }];
    if (tag === 'care') out.push({ t: 'meter', who: id, m: 'heart', n: 2, why: 'his reply' });
    if (tag === 'tease') out.push({ t: 'meter', who: id, m: 'heat', n: S.rel[id].heatStage >= 1 ? 2 : 1, why: 'his reply' });
    if (tag === 'warm') out.push({ t: 'standing', who: id, n: 2 });
    if (tag === 'cold') out.push({ t: 'standing', who: id, n: -3 });
    E.pushAll(S, out); return out.concat(E.settle(S));
  };
  E.unread = (S) => S.inbox.filter((m) => !m.replied).length;
})(HI.E);
