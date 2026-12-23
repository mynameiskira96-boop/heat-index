/* HEAT INDEX style: one job. Reads a parsed turn for machine-sounding prose (src/data/style.js) and says what to fix,
   so the turn is redrafted once with a plain note. It never refuses a turn; only the safety check does that. */
(function (E) {
  const low = (s) => ' ' + String(s || '').toLowerCase().replace(/[’]/g, '\'') + ' ';
  /* the shape of a turn: how it opens and how it closes (narration, Yash's thought, or a named speaker) */
  const shapeOf = (ls) => { const k = (l) => (l.k === 's' || l.k === 'a' ? l.k + ':' + l.who : l.k); return ls.length ? [k(ls[0]), k(ls[ls.length - 1])] : null; };
  /* the turns already on the page in this scene, split at his choices */
  const turnsOf = (lines) => { const t = [[]]; for (const l of lines) { if (l.k === 'p') t.push([]); else if (l.k !== 'h') t[t.length - 1].push(l); } return t.filter((x) => x.length); };
  E.lint = function (parsed, pages) {
    const X = HI.STYLE; const out = []; const all = low(parsed.lines.map((l) => l.text).join(' \n '));
    for (const [list, why] of [[X.tells, 'stock AI phrase'], [X.stock, 'stock line'], [X.coy, 'coy word']]) for (const w of list) if (all.includes(w)) out.push(`"${w.trim()}" (${why})`);
    for (const l of parsed.lines) { if (l.k === 's' || l.k === 'x') continue; const m = l.text.match(X.reported); if (m) out.push(`"${m[0]}" (write what was said, in their own line)`); }
    const by = {}; for (const l of parsed.lines) if (l.k === 's') (by[l.who] = by[l.who] || []).push(l.text);
    for (const id in by) { const n = by[id].filter((t) => X.marks.test(t)).length; if (by[id].length >= 3 && n / by[id].length > 0.5) out.push(`${E.name(id)} has ~ ♡ ♪ on most lines (keep them for her biggest moment)`); }
    const now = shapeOf(parsed.lines); const prev = turnsOf(E.sceneLines(pages)).slice(-2).map(shapeOf);
    if (now && prev.length === 2) {
      if (prev.every((s) => s[0] === now[0])) out.push('the turn opens the same way as the last two (open differently)');
      if (prev.every((s) => s[1] === now[1])) out.push('the turn ends the same way as the last two (end differently)');
    }
    return out;
  };
})(HI.E);
