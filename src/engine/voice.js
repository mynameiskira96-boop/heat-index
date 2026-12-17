/* HEAT INDEX voice: picks the part of a person's voice that fits this moment, from facts the page holds
   (the scene's heat now, the last choice, her last mood), and a few of her sounds the recent lines have not used yet. */
(function (E) {
  const MOOD_STATE = { shy: 'nervous', flustered: 'nervous', surprised: 'nervous', upset: 'angry', angry: 'angry', hurt: 'angry', afterglow: 'after', tease: 'flirty', want: 'flirty' };
  E.lastLineOf = (pages, id) => { for (let i = (pages || []).length - 1; i >= 0; i--) { const p = pages[i]; if (p.k === 'h') return null; if (p.k === 's' && p.who === id) return p; } return null; };

  E.voiceState = function (S, id, pages) {
    const sc = S.scene; if (!sc) return 'everyday';
    const last = sc.last ? sc.last.tag : null; const now = sc.heatNow || 0; const mine = E.lastLineOf(pages, id);
    if (now >= 3 && (last === 'heat' || last === 'dirty' || last === 'risky')) return 'peak';
    if (now >= 3) return 'aroused';
    if (now >= 2 || (sc.heatCap >= 2 && (last === 'heat' || last === 'dirty'))) return 'aroused';
    if (mine && MOOD_STATE[mine.mood]) return MOOD_STATE[mine.mood];
    if (last === 'tease' || last === 'bold') return 'flirty';
    return 'everyday';
  };

  /* sounds she has not made in the recent lines, rotated by the save's seed so they vary */
  function freshSounds(S, id, state, pages) {
    const V = HI.voices[id]; if (!V || !V.sounds) return [];
    const pool = state === 'peak' ? V.sounds.peak : state === 'aroused' ? V.sounds.build.concat(V.sounds.soft) : [];
    if (!pool.length) return [];
    const used = (pages || []).slice(-12).filter((p) => p.who === id).map((p) => p.text).join(' ');
    const fresh = pool.filter((s) => !used.includes(s)); const list = fresh.length >= 2 ? fresh : pool;
    const k = Math.floor(E.roll(S.seed, 'snd:' + id + ':' + S.ledger.length) * list.length);
    return [list[k], list[(k + 1) % list.length], list[(k + 2) % list.length]].filter((v, i, a) => a.indexOf(v) === i);
  }

  /* one or two lines for the brief */
  E.voiceFor = function (S, id, pages) {
    const V = HI.voices[id]; if (!V) return '';
    if (!V.everyday) return `  Voice: ${V.level}.`;
    const st = E.voiceState(S, id, pages); const snd = freshSounds(S, id, st, pages);
    return `  Voice: ${V.level}. Right now (${st}): ${V[st]}.${snd.length ? ` Sounds to vary from: ${snd.join('  ')} (write them in her lines, never the same twice in a row).` : ''}`;
  };
})(HI.E);
