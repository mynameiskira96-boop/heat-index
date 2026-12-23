/* HEAT INDEX expand: turns the caught-ladder templates (src/data/plays.js) into ordinary storylets, one set per woman with a partner,
   and one "she saw something" scene per pair. Runs once at load, before the director indexes the storylets. */
(function (E) {
  const fill = (t, m) => String(t).replace(/\{(\w+)\}/g, (_, k) => (m[k] != null ? m[k] : '{' + k + '}'));
  const where = (key, id) => (key === 'partner' ? HI.cast[id].partnerPlace : HI.SPOTS[key] ? HI.SPOTS[key][id] : key);
  /* a template's fx, relative to her (and her partner, and another woman), made absolute */
  E.absFx = function (fx, id, p, other) {
    return (fx || []).map(([k, a]) => {
      if (k === 'heart' || k === 'heat' || k === 'nerve') return [k, id, a];
      if (k === 'estrange') return [k, id, a];
      if (k === 'face' || k === 'suspicion') return p ? [k, p, a] : null;
      if (k === 'standing') return [k, id, a];
      if (k === 'pstate') return p ? [k, p, a] : null;
      if (k === 'stance') return other && HI.pairs[HI.pairKey(id, other)] ? ['stance', id, other, a] : null; /* only the six have a standing with each other */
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
  /* her phone is found during a photo game: one Trouble scene, for each woman with a partner */
  for (const id of HI.heroines) {
    const p = HI.cast[id].partner; if (!p) continue; const ph = C.phone; const m = { her: E.name(id), partner: E.name(p) }; const pl = where(ph.place, id);
    out.push({ id: `phone-${id}`, kind: 'rival', act: 1, title: fill(ph.title, m), teaser: fill(ph.teaser, m), place: pl, mood: ph.mood, req: { flags: [`phone:${id}`], pstate: { [p]: ['dark', 'suspicious'] } }, who: [id], lead: id, heatCap: 0,
      beats: ph.beats.map((b) => fill(b, m)),
      choice: { q: ph.q, options: ph.options.map((o) => ({ label: fill(o.label, m), req: absReq(o.req, id, p), fx: E.absFx(o.fx, id, p) })) } });
  }

  /* flings: the night, the rare second night, the trouble with the heroine who finds out (src/data/flings.js) */
  for (const id in HI.flings) {
    const f = HI.flings[id]; const own = (x) => Object.assign({ kind: 'fling', who: [id], lead: id, mood: 'night' }, x);
    out.push(own({ id: `f-${id}`, act: f.act, title: f.title, teaser: f.teaser, place: f.place, req: f.req, heatCap: 3, beats: f.beats, fx: [['meet', id], ['heat', id, 30], ['standing', id, 6]].concat(f.fx || []) }));
    const a = f.again; out.push(own({ id: `f2-${id}`, act: a.act, title: a.title, teaser: a.teaser, place: a.place, req: Object.assign({ done: [`f-${id}`] }, a.req || {}), heatCap: 4, beats: a.beats, fx: [['heat', id, 10], ['standing', id, 4]] }));
    const t = f.trouble; const m = { her: t.with, fling: id }; const mm = { her: E.name(t.with), fling: E.name(id) };
    out.push({ id: `ft-${id}`, kind: 'rival', act: f.act, title: t.title, teaser: t.teaser, place: t.place, mood: 'day', req: { done: [`f-${id}`], met: [t.with] }, who: [t.with], lead: t.with, heatCap: 0, about: id, fx: [['flag', `knows:${t.with}:${id}`]],
      beats: t.beats.concat(`Whatever Yash says, ${mm.her} decides what ${mm.fling} means to her, and to him.`),
      choice: { q: `What does Yash tell ${mm.her}?`, options: HI.flingTrouble.map((o) => ({ label: fill(o.label, mm), req: o.req ? { heat: { [t.with]: o.req.heat['{her}'] } } : undefined, fx: o.fx.map((x) => x.map((v) => (typeof v === 'string' ? fill(v, m) : v))) })) } });
  }

  /* fantasies: each woman's three-step roleplay route (src/data/fantasies.js) */
  for (const id in HI.fantasies) HI.fantasies[id].steps.forEach((st, i) => out.push({ id: `r-${id}-${i + 1}`, kind: 'fantasy', act: st.act, title: st.title, teaser: st.teaser, place: st.place, mood: 'night',
    req: Object.assign({ heat: { [id]: i ? 4 : 3 } }, i ? { done: [`r-${id}-${i}`] } : {}), who: [id], lead: id, heatCap: 4, beats: st.beats,
    fx: [['heat', id, 5, HI.fantasies[id].title], ['nerve', id, 6], ['fact', id, `${HI.fantasies[id].title}, part ${i + 1}: ${st.title}.`]] }));

  /* kink nights: each woman's fixed points beyond her first nights (src/data/kinks.js); each opens its family for her menu */
  for (const id in HI.kinkNights) HI.kinkNights[id].forEach((k, i) => out.push({ id: `k-${id}-${i + 1}`, kind: 'kink', act: 2, title: k.title, teaser: k.teaser, place: k.place, mood: 'night',
    req: Object.assign({ heat: { [id]: 4 }, nights: { [id]: k.nights } }, i ? { done: [`k-${id}-${i}`] } : {}), who: [id], lead: id, heatCap: 4, beats: k.beats,
    fx: [['flag', `kink:${k.fam}:${id}`], ['heat', id, 5, k.title], ['fact', id, `${k.title}: a night of ${HI.KINK_FAMILIES[k.fam]} she asked for; she wants it again.`]] }));

  /* with him there: her partner, once he has accepted it, watches and then joins (src/data/shared.js) */
  for (const id in HI.sharedNights) { const sh = HI.sharedNights[id]; sh.steps.forEach((st, i) => out.push({ id: `w-${id}-${i + 1}`, kind: 'shared', act: 3, title: st.title, teaser: st.teaser, place: st.place, mood: 'night', men: true,
    req: Object.assign({ heat: { [id]: 4 }, nights: { [id]: 2 }, pstate: { [sh.partner]: ['accepts'] } }, i ? { done: [`w-${id}-${i}`] } : {}), who: [id, sh.partner], lead: id, heatCap: 4, beats: st.beats,
    fx: [['heat', id, 5, st.title], ['fact', id, `${st.title}: ${E.name(sh.partner)} ${i ? 'joined them, as she decided' : 'watched, as she allowed'}.`], ['fact', sh.partner, `${st.title}: he ${i ? 'joined Airi and Yash'.replace('Airi', E.name(id)) : 'watched ' + E.name(id) + ' with Yash'}, because he asked to.`]] })); }

  HI.storylets.push(...out);
  E.fill = fill; E.spot = where;
})(HI.E);
