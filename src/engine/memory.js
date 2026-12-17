/* HEAT INDEX memory: what the writer adds gets kept, checked and fed back, so nothing is forgotten, contradicted or repeated.
   - Notes: concrete details the writer introduced (a gift, a nickname, a promise, what she likes). Kept per person; never change numbers.
   - Recaps: one plain sentence per finished scene, written by the page from the ledger (never by the writer).
   - Repeats: phrases the new turn copies from recent lines; the turn is redrafted once. */
(function (E) {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const words = (s) => norm(s).split(' ').filter(Boolean);
  const STOP = new Set('the a an and or but to of in on at is it he she his her him they them you i me my we be was were for with as that this so just not no'.split(' '));

  /* notes from a parsed turn → events. Only for people in the scene (or Yash); short; new. */
  E.noteEvents = function (S, notes) {
    const sc = S.scene; if (!sc || S.lab) return []; const out = []; const here = new Set(sc.who.concat('yash'));
    for (const n of (notes || []).slice(0, 2)) {
      if (!n.who || !here.has(n.who) || !n.text || n.text.length > 160) continue;
      if (/\b(bond|heart|heat|risk|suspicion|stage|points?|level)\s*\d|\d+\s*%/i.test(n.text)) continue; /* no numbers, ever */
      const w = new Set(words(n.text)); const dup = S.notes.concat(out.map((e) => ({ who: e.who, text: e.text }))).some((o) => { if (o.who !== n.who) return false; const v = words(o.text); const same = v.filter((x) => w.has(x)).length; return same / Math.max(1, Math.min(v.length, w.size)) > 0.7; });
      if (!dup) out.push({ t: 'note', who: n.who, text: n.text.trim() });
    }
    return out;
  };

  /* the recap of the scene that is closing, from the ledger since it opened */
  const DIRWORD = { heart: 'tender', heat: 'hungry', friend: 'easy and friendly', enemy: 'cold', risk: 'reckless' };
  E.recapOf = function (S) {
    const sc = S.scene; if (!sc || S.lab) return null; let i = S.ledger.length - 1; while (i > 0 && S.ledger[i].t !== 'open') i--;
    const since = S.ledger.slice(i); const picks = since.filter((e) => e.t === 'pick' && e.tag !== 'stop');
    const ws = sc.who.filter(E.isLover); const place = (HI.places[sc.place] || {}).name || sc.place;
    const dirs = {}; for (const p of picks) { const d = (E.TAGS[p.tag] || {}).dir; if (d && DIRWORD[d]) dirs[d] = (dirs[d] || 0) + 1; }
    const top = Object.keys(dirs).sort((a, b) => dirs[b] - dirs[a]).slice(0, 2).map((d) => DIRWORD[d]);
    const parts = [`${sc.title} (${place})${ws.length ? ', with ' + ws.map(E.name).join(' and ') : ''}`];
    if (sc.heat >= 2) parts.push(`it went as far as ${E.HEAT[Math.min(sc.heat, 4)].split(':')[0]}`);
    if (top.length) parts.push(`he was ${top.join(' and ')}`);
    if (since.some((e) => e.t === 'roll' && e.hit)) parts.push('they were almost caught');
    if (sc.stopped) parts.push('they stopped');
    return { t: 'recap', who: sc.who.slice(), text: parts.join('; ') + '.' };
  };

  /* what the brief carries: details already established and the last times with each person here */
  E.memoryFor = function (S, ids) {
    const out = [];
    const notes = S.notes.filter((n) => ids.includes(n.who) || n.who === 'yash').slice(-12);
    if (notes.length) out.push('ESTABLISHED DETAILS (true; use them when they fit, never contradict them):', ...notes.map((n) => `- ${E.name(n.who)}: ${n.text}`));
    const recaps = S.recaps.filter((r) => r.who.some((id) => ids.includes(id) && E.isLover(id))).slice(-3);
    if (recaps.length) out.push('LAST TIMES (what already happened; do not replay it):', ...recaps.map((r) => '- ' + r.text));
    return out;
  };

  /* phrases of 4+ words this turn copies from the recent lines (only phrases with real words in them) */
  E.repeats = function (parsed, pages) {
    const recent = (pages || []).filter((p) => p.k !== 'h' && p.k !== 'p').slice(-30).map((p) => words(p.text));
    const seen = new Set(); for (const w of recent) for (let i = 0; i + 4 <= w.length; i++) seen.add(w.slice(i, i + 4).join(' '));
    const lines = new Set((pages || []).slice(-30).map((p) => norm(p.text)).filter((t) => t.length > 18));
    const hits = [];
    for (const l of parsed.lines) {
      if (lines.has(norm(l.text))) { hits.push(l.text.slice(0, 60)); continue; }
      const w = words(l.text); for (let i = 0; i + 4 <= w.length; i++) { const g = w.slice(i, i + 4); if (g.filter((x) => !STOP.has(x)).length < 2) continue; const k = g.join(' '); if (seen.has(k) && !hits.includes(k)) hits.push(k); }
    }
    return hits;
  };
})(HI.E);
