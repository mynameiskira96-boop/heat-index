/* HEAT INDEX style: one job. Reads a parsed turn for machine-sounding prose (src/data/style.js) and says what to fix,
   so the turn is redrafted once with a plain note. It never refuses a turn; only the safety check does that. */
(function (E) {
  const low = (s) => ' ' + String(s || '').toLowerCase().replace(/[’]/g, '\'') + ' ';
  E.lint = function (parsed) {
    const X = HI.STYLE; const out = []; const all = low(parsed.lines.map((l) => l.text).join(' \n '));
    for (const [list, why] of [[X.tells, 'stock AI phrase'], [X.stock, 'stock line'], [X.coy, 'coy word']]) for (const w of list) if (all.includes(w)) out.push(`"${w.trim()}" (${why})`);
    for (const l of parsed.lines) { if (l.k === 's' || l.k === 'x') continue; const m = l.text.match(X.reported); if (m) out.push(`"${m[0]}" (write what was said, in their own line)`); }
    const by = {}; for (const l of parsed.lines) if (l.k === 's') (by[l.who] = by[l.who] || []).push(l.text);
    for (const id in by) { const n = by[id].filter((t) => X.marks.test(t)).length; if (by[id].length >= 3 && n / by[id].length > 0.5) out.push(`${E.name(id)} has ~ ♡ ♪ on most lines (keep them for her biggest moment)`); }
    return out;
  };
})(HI.E);
