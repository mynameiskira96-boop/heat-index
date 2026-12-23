/* HEAT INDEX heat memory: one job. From the ledger, how this intimate moment should differ from the last ones: the scene's shape
   (first time, growing, established, by nights together), her appetite this time (never the same as her last night), her dirty talk
   (one step higher per night together, up to her ceiling), the sound ladder and sound effects for the moment, and what he notices
   this scene and how she answers a look (rotating). Everything is computed and seeded; the writer only reads it. */
(function (E) {
  const pick = (S, tag, list) => list[Math.floor(E.roll(S.seed, tag) * list.length)];
  E.nights = (S, id) => (S.rel[id] && S.rel[id].nights) || 0;
  E.appetite = function (S, id) { const last = S.rel[id] && S.rel[id].appetite; return pick(S, `app:${id}:${S.n}`, Object.keys(HI.APPETITES).filter((k) => k !== last)); };
  /* her talk ceiling: her own, one step higher for each kink night she has had (up to total); the Lab sets it outright */
  E.talkTop = (S, id) => { const t = (HI.voices[id] || {}).talk || [1, 3]; return Math.min(5, t[1] + Object.keys(HI.KINKS).filter((f) => S.flags[`kink:${f}:${id}`] != null).length); };
  E.talkNow = function (S, id) { if (S.lab && S.labSetup && S.labSetup.talk) return S.labSetup.talk; const t = (HI.voices[id] || {}).talk || [1, 3]; return Math.min(E.talkTop(S, id), t[0] + E.nights(S, id)); };
  const SHAPE = (n) => (n === 0 ? 'first time together: slower, nervous, discovering each other; gentle pacing, plain words'
    : n <= 3 ? `growing (${n} night${n > 1 ? 's' : ''} together): she takes more of the lead; new positions, a rougher streak, something they talked about`
      : `established (${n} nights together): familiar bodies, in-jokes mid-act, a favourite with a twist, the far end of what they have built to`);

  /* the palette families she has opened: her own from the start, the rest by her kink nights; the Lab opens what its setup asks */
  E.kinksOpen = function (S, id) {
    if (S.lab) return (S.labSetup && S.labSetup.kinks && S.labSetup.kinks.length) ? S.labSetup.kinks : Object.keys(HI.KINKS).filter((f) => f !== 'J' || S.labSetup.who.length > 1 || (S.labSetup.men || []).length);
    const P = HI.KINK_PROFILE[id]; if (!P) return ['A', 'B', 'D'];
    return P.open.concat(Object.keys(HI.KINKS).filter((f) => S.flags[`kink:${f}:${id}`] != null && !P.open.includes(f)));
  };
  /* two items for tonight from her open families (seeded per scene, never two from the same family); a menu, never a checklist */
  E.menuFor = function (S, id) {
    const men = E.menIn(S); const fams = E.kinksOpen(S, id).filter((f) => f !== 'J' || (S.scene && S.scene.who.filter(E.isLover).length > 1)); if (!fams.length) return [];
    const out = men.length ? [pick(S, `km:${id}:${S.n}`, HI.KINKS_MEN)] : []; const order = fams.slice().sort((a, b) => E.roll(S.seed, `kf:${id}:${S.n}:${a}`) - E.roll(S.seed, `kf:${id}:${S.n}:${b}`));
    for (const f of order.slice(0, men.length ? 1 : 2)) out.push(pick(S, `ki:${id}:${S.n}:${f}`, HI.KINKS[f]));
    return out;
  };

  /* her lines for the brief when the scene can turn intimate */
  E.heatLines = function (S, id) {
    const now = E.talkNow(S, id); const top = S.lab ? now : E.talkTop(S, id);
    return [`  In bed with him: ${SHAPE(E.nights(S, id))}.`, `  Tonight's feel: ${HI.APPETITES[E.appetite(S, id)]}.`,
      `  Her dirty talk now: ${HI.TALK[now]}${now < top ? ' (it will go further on later nights)' : ''}.`,
      ...(S.scene && S.scene.heatCap >= 4 ? [`  Her list (${(HI.KINK_PROFILE[id] || {}).flavour || 'her own way'}): ${E.kinksOpen(S, id).map((f) => HI.KINK_FAMILIES[f]).join(', ')}. Tonight, if it fits (a menu, never a checklist): ${E.menuFor(S, id).join('; ')}.`] : [])];
  };
  /* the sound ladder for her state: it climbs, it never starts at the top */
  E.ladderFor = (state) => (state === 'peak' ? HI.LADDER.slice(5, 11) : state === 'aroused' ? HI.LADDER.slice(1, 6) : []);
  /* sound effects for what is happening now */
  E.sfxFor = function (S) {
    const sc = S.scene; const now = Math.max(sc.heatNow || 0, sc.push ? Math.min(sc.heatCap, (sc.heatNow || 0) + 1) : 0);
    const fam = now >= 4 ? ['skin', 'bed', 'wet'] : now >= 3 ? ['wet', 'touch', 'room'] : now >= 2 ? ['kiss', 'heart', 'room'] : [];
    return fam.map((f) => `${f}: ${HI.SFX[f]}`);
  };
  /* what he notices about her this scene, and how she answers a look: rotates by scene, so it never lands the same way twice */
  E.noticeFor = function (S, id) {
    const items = String((HI.cast[id] || {}).notice || '').replace(/\.$/, '').split(/,\s+/).filter(Boolean); if (!items.length) return null;
    const k = S.n + id.length; const ans = HI.LOOK_ANSWERS.slice(0, S.lab || (S.rel[id] && S.rel[id].heartStage) ? HI.LOOK_ANSWERS.length : 4);
    return { what: [items[k % items.length], items[(k + 3) % items.length]].filter((v, i, a) => a.indexOf(v) === i), answer: pick(S, `look:${id}:${S.n}`, ans) };
  };
})(HI.E);
