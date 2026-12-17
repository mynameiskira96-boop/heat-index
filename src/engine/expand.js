/* HEAT INDEX expand: turns the caught-ladder templates (src/data/plays.js) into ordinary storylets, one set per woman with a partner,
   and one "she saw something" scene per pair. Runs once at load, before the director indexes the storylets. */
(function (E) {
  const fill = (t, m) => String(t).replace(/\{(\w+)\}/g, (_, k) => (m[k] != null ? m[k] : '{' + k + '}'));
  const where = (key, id) => (key === 'turf' ? HI.SPOTS.turf[id] : key === 'home' ? HI.SPOTS.home[id] : key === 'partner' ? HI.cast[id].partnerPlace : key);
  /* a template's fx, relative to her (and her partner, and another woman), made absolute */
  E.absFx = function (fx, id, p, other) {
    return (fx || []).map(([k, a]) => {
      if (k === 'heart' || k === 'heat' || k === 'nerve') return [k, id, a];
      if (k === 'estrange') return [k, id, a];
      if (k === 'face' || k === 'suspicion') return p ? [k, p, a] : null;
      if (k === 'standing') return [k, id, a];
      if (k === 'pstate') return p ? [k, p, a] : null;
      if (k === 'stance') return other ? ['stance', id, other, a] : null;
      if (k === 'flag') return ['flag', `${a}:${id}:${other || ''}`];
      return null;
    }).filter(Boolean);
  };
  const absReq = (q, id, p) => { if (!q) return null; const r = {}; if (q.heart != null) r.heart = { [id]: q.heart }; if (q.heat != null) r.heat = { [id]: q.heat }; if (q.faceBelow != null && p) r.faceBelow = { [p]: q.faceBelow }; return r; };

  const C = HI.caught; const out = [];
  for (const id of HI.lovers) {
    const p = HI.cast[id].partner; if (!p) continue;
    const m = { her: E.name(id), partner: E.name(p) };
    const conf = C.confront; const cPlace = where(conf.place, id);
    out.push({ id: `confront-${id}`, kind: 'rival', act: 1, title: fill(conf.title, m), teaser: fill(conf.teaser, m), place: cPlace, mood: conf.mood,
      req: { met: [id], suspicion: { [p]: conf.suspicion }, pstate: { [p]: ['dark', 'suspicious'] } }, who: [p], lead: p, heatCap: 0,
      beats: conf.beats.map((b) => fill(b, Object.assign({ place: HI.places[cPlace].name }, m))),
      choice: { q: `What do you tell ${m.partner}?`, options: conf.options.map((o) => ({ label: fill(o.label, m), req: absReq(o.req, id, p), fx: E.absFx(o.fx, id, p).map((f) => (f[0] === 'standing' ? ['standing', p, f[2]] : f)) })) } });
    const ex = C.expose; const ePlace = where(ex.place, id);
    out.push({ id: `expose-${id}`, kind: 'rival', act: 1, title: fill(ex.title, m), teaser: fill(ex.teaser, m), place: ePlace, mood: ex.mood,
      req: { done: [`confront-${id}`], suspicion: { [p]: ex.suspicion }, pstate: { [p]: ['dark', 'suspicious', 'knows'] } }, who: [id], lead: id, heatCap: 1,
      beats: ex.beats.map((b) => fill(b, Object.assign({ place: HI.places[ePlace].name }, m))),
      choice: { q: `What happens with ${m.her}?`, options: ex.options.map((o) => ({ label: fill(o.label, m), req: absReq(o.req, id, p), fx: E.absFx(o.fx, id, p) })) } });
  }
  /* flings have no turf or home of their own: only the core six are won back or walk in on you (a fling can be the one they saw) */
  for (const id of HI.heroines) {
    const m = { her: E.name(id) }; const wb = C.winback; const wPlace = where(wb.place, id);
    out.push({ id: `winback-${id}`, kind: 'stage', winback: id, repeat: true, act: 1, title: fill(wb.title, m), teaser: fill(wb.teaser, m), place: wPlace, mood: wb.mood,
      who: [id], lead: id, heatCap: 2, beats: wb.beats.map((b) => fill(b, Object.assign({ place: HI.places[wPlace].name }, m))), fx: E.absFx(wb.fx, id) });
    for (const other of HI.lovers) {
      if (other === id) continue; const w = C.witness; const mm = { her: E.name(id), other: E.name(other) }; const pl = where(w.place, id);
      out.push({ id: `witness-${id}-${other}`, kind: 'rival', act: 1, title: fill(w.title, mm), teaser: fill(w.teaser, mm), place: pl, mood: w.mood,
        req: { met: [id], flags: [`saw:${id}:${other}`] }, who: [id], lead: id, heatCap: 1,
        beats: w.beats.map((b) => fill(b, mm)),
        choice: { q: `What do you say to ${mm.her}?`, options: w.options.map((o) => ({ label: fill(o.label, mm), req: absReq(o.req, id), fx: E.absFx(o.fx, id, null, other) })) } });
    }
  }
  /* the gift you choose (birthdays, Christmas Eve, White Day): never offered on its own, only asked after those scenes */
  for (const id in HI.gifts) {
    const g = HI.gifts[id];
    out.push({ id: 'gift-' + id, kind: 'gift', act: 1, title: `A gift for ${E.name(id)}`, place: HI.SPOTS.home[id], who: [id], lead: id,
      choice: { q: `What do you give ${E.name(id)}?`, options: [
        { label: g.loves, fx: [['heart', id, 8, 'the perfect gift'], ['fact', id, `Yash gave her ${g.loves}.`]] },
        { label: g.likes, fx: [['heart', id, 4, 'a good gift'], ['fact', id, `Yash gave her ${g.likes}.`]] },
        { label: g.sexy, fx: [['heat', id, 8, 'a gift for both of them'], ['heart', id, 2], ['fact', id, `Yash gave her ${g.sexy}.`]] }
      ] } });
  }
  HI.storylets.push(...out);
  E.fill = fill; E.spot = where;
})(HI.E);
