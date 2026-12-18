/* HEAT INDEX heat memory: one job. From the ledger, how this intimate moment should differ from the last ones: the scene's shape
   (first time, growing, established, by nights together), her appetite this time (never the same as her last night), her dirty talk
   (one step higher per night together, up to her ceiling), the sound ladder and sound effects for the moment, and what he notices
   this scene and how she answers a look (rotating). Everything is computed and seeded; the writer only reads it. */
(function (E) {
  const pick = (S, tag, list) => list[Math.floor(E.roll(S.seed, tag) * list.length)];
  E.nights = (S, id) => (S.rel[id] && S.rel[id].nights) || 0;
  E.appetite = function (S, id) { const last = S.rel[id] && S.rel[id].appetite; return pick(S, `app:${id}:${S.n}`, Object.keys(HI.APPETITES).filter((k) => k !== last)); };
  E.talkNow = function (S, id) { const t = (HI.voices[id] || {}).talk || [1, 3]; return Math.min(t[1], t[0] + E.nights(S, id)); };
  const SHAPE = (n) => (n === 0 ? 'first time together: slower, nervous, discovering each other; gentle pacing, plain words'
    : n <= 3 ? `growing (${n} night${n > 1 ? 's' : ''} together): she takes more of the lead; new positions, a rougher streak, something they talked about`
      : `established (${n} nights together): familiar bodies, in-jokes mid-act, a favourite with a twist, the far end of what they have built to`);

  /* her lines for the brief when the scene can turn intimate */
  E.heatLines = function (S, id) {
    const t = (HI.voices[id] || {}).talk || [1, 3]; const now = E.talkNow(S, id);
    return [`  In bed with him: ${SHAPE(E.nights(S, id))}.`, `  Tonight's feel: ${HI.APPETITES[E.appetite(S, id)]}.`,
      `  Her dirty talk now: ${HI.TALK[now]}${now < t[1] ? ' (it will go further on later nights)' : ''}.`];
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
