/* HEAT INDEX lab catalogue: one job. Turns the hand-written Lab scenes (src/data/labs.js) into setups E.newLab accepts, and adds
   the story's own intimate scenes (stage, secret, group, fling, fantasy, kink and partner nights) from their own teaser and beats.
   Nothing is multiplied: every entry has a reason for these people in this place. Built once, on first use. */
(function (E) {
  const TIER_FAMS = [['A'], ['A', 'B', 'D'], ['A', 'B', 'C', 'D'], ['A', 'B', 'C', 'D', 'F', 'H'], ['A', 'B', 'C', 'D', 'E', 'F', 'H']];
  const KIND = { kink: 'Her kinks', shared: 'With him there' };
  const fams = (t, x, many) => Array.from(new Set(TIER_FAMS[t].concat((x || '').split('')).concat(many && t ? ['J'] : []))).filter((f) => HI.KINK_FAMILIES[f]);
  const premise = (p) => [p.led, p.why, p.here, p.do].filter(Boolean).join(' ');

  let cache = null;
  E.labCatalog = function () {
    if (cache) return cache;
    const out = [];
    for (const s of HI.LAB_SCENES) {
      const men = s.m || [], many = s.w.length + men.length > 1;
      out.push({ id: 'L' + out.length, cat: s.k, tier: s.t, canon: false, who: s.w, men, cast: s.c || [], place: s.p, mood: s.mood || 'night', talk: s.t + 1, kinks: fams(s.t, s.x, many),
        title: s.title, led: s.led, why: s.why, here: s.here, do: s.do || '', premise: premise(s) });
    }
    const seen = new Set(out.map((p) => p.title + '|' + p.who.join('+')));
    for (const s of HI.storylets) {
      if ((s.heatCap || 0) < 3 || !s.place || !HI.places[s.place] || HI.places[s.place].noHeat) continue;
      const ws = (s.who || []).filter(E.isLover); if (!ws.length || ws.length > 6 || /\{/.test(s.title + s.teaser + (s.beats || []).join(' ')) || seen.has(s.title + '|' + ws.join('+'))) continue;
      seen.add(s.title + '|' + ws.join('+'));
      const men = s.men ? ws.map(E.partnerOf).filter(Boolean) : []; const t = Math.min(4, 2 + ws.length - 1 + (s.kind === 'kink' || s.men ? 1 : 0));
      out.push({ id: 'L' + out.length, cat: KIND[s.kind] || 'Story moments', tier: t, canon: true, who: ws, men, cast: [], place: s.place, mood: s.mood || 'night', talk: Math.min(5, t + 1),
        kinks: fams(t, s.kind === 'kink' ? HI.kinkNights[ws[0]][+s.id.split('-').pop() - 1].fam : '', ws.length + men.length > 1),
        title: s.title, led: s.teaser || '', why: '', here: (s.beats || [])[0] || '', do: '', premise: [s.teaser].concat((s.beats || []).slice(0, 2)).filter(Boolean).join(' ') });
    }
    cache = out; return out;
  };
  /* everyone who appears in a ready-made scene, women first, for the people filter */
  E.labPeople = () => { const c = E.labCatalog(); const seen = new Set(); for (const p of c) for (const id of p.who.concat(p.men, p.cast)) seen.add(id); return HI.lovers.filter((id) => seen.has(id)).concat([...seen].filter((id) => !HI.lovers.includes(id))); };
  /* the catalogue, filtered: every chosen person in it, a tier (or all) and a kind (or all) */
  E.labFind = function (q) {
    q = q || {}; const ppl = q.people || [];
    return E.labCatalog().filter((p) => ppl.every((id) => p.who.includes(id) || p.men.includes(id) || p.cast.includes(id)) && (q.tier == null || p.tier === q.tier) && (!q.cat || p.cat === q.cat));
  };
  E.labCats = () => Array.from(new Set(E.labCatalog().map((p) => p.cat)));
})(HI.E);
