/* HEAT INDEX memory: what the writer adds gets kept, checked and fed back, so nothing is forgotten, contradicted or repeated.
   - Notes: concrete details the writer introduced (a gift, a nickname, a promise, what she likes). Kept per person; never change numbers.
   - Turn recaps: each turn the writer sums up what happened in one plain sentence (RECAP); the ledger keeps it with the turn.
   - Scene recaps: when a scene closes, the page joins its turn recaps under a header built from the ledger (place, who, how far,
     how he played it). These are the story so far that every later brief carries.
   - Landing: how the player's last choice moved each woman (from the ledger), in words, so her reaction follows his choice.
   - Who knows: which woman knows about Yash and which other woman (from who was there, who nearly caught them, what he told them).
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

  /* promises Yash makes on the page stay open until a later turn keeps them; at the end of the act an open one is broken (rules.js) */
  E.vowEvents = function (S, vows) {
    const sc = S.scene; if (!sc || S.lab) return []; const out = []; const here = new Set(sc.who);
    for (const v of (vows || []).slice(0, 2)) {
      if (!here.has(v.who) || !v.text || v.text.length > 160) continue;
      if (v.kind === 'promise') { if (!S.promises.some((x) => x.open && x.who === v.who && overlap(x.text, v.text) > 0.6)) out.push({ t: 'promise', who: v.who, text: v.text }); continue; }
      const open = S.promises.map((x, i) => ({ x, i })).filter(({ x }) => x.open && x.who === v.who).sort((a, b) => overlap(b.x.text, v.text) - overlap(a.x.text, v.text));
      if (open.length && !out.some((e) => e.i === open[0].i)) out.push({ t: 'kept', i: open[0].i }, { t: 'standing', who: v.who, n: 4 });
    }
    return out;
  };
  const overlap = (a, b) => { const w = new Set(words(a).filter((x) => !STOP.has(x))); const v = words(b).filter((x) => !STOP.has(x)); return v.filter((x) => w.has(x)).length / Math.max(1, Math.min(v.length, w.size)); };

  /* the recap of the scene that is closing: a header from the ledger, then what the turns said happened */
  const DIRWORD = { heart: 'tender', heat: 'hungry', friend: 'easy and friendly', enemy: 'cold', risk: 'reckless' };
  E.recapOf = function (S) {
    const sc = S.scene; if (!sc || S.lab) return null; let i = S.ledger.length - 1; while (i > 0 && S.ledger[i].t !== 'open') i--;
    const since = S.ledger.slice(i); const picks = since.filter((e) => e.t === 'pick' && e.tag !== 'stop');
    const ws = sc.who.filter(E.isLover); const place = (HI.places[sc.place] || {}).name || sc.place;
    const dirs = {}; for (const p of picks) { const d = (E.TAGS[p.tag] || {}).dir; if (d && DIRWORD[d]) dirs[d] = (dirs[d] || 0) + 1; }
    const top = Object.keys(dirs).sort((a, b) => dirs[b] - dirs[a]).slice(0, 2).map((d) => DIRWORD[d]);
    const head = [`${sc.title} (${place})${ws.length ? ', with ' + ws.map(E.name).join(' and ') : ''}`];
    if (sc.heat >= 2) head.push(`it went as far as ${E.HEAT[Math.min(sc.heat, 4)].split(':')[0]}`);
    if (top.length) head.push(`he was ${top.join(' and ')}`);
    if (since.some((e) => e.t === 'roll' && e.hit)) head.push('they were almost caught');
    if (sc.stopped) head.push('they stopped');
    let told = sc.said.join(' '); if (told.length > 600) told = sc.said.slice(0, 2).join(' ') + ' … ' + sc.said[sc.said.length - 1];
    return { t: 'recap', who: sc.who.slice(), text: head.join('; ') + '.' + (told ? ' ' + told : '') };
  };

  /* how his last choice landed with each woman here, in words (no numbers reach the writer) */
  const LAND = { heart: ['it touched her', 'it hurt her'], heat: ['it turned her on', 'it cooled her off'], standing: ['she liked him better for it', 'it annoyed her'] };
  E.landing = function (S) {
    let i = S.ledger.length - 1; while (i >= 0 && S.ledger[i].t !== 'pick' && S.ledger[i].t !== 'open') i--;
    if (i < 0 || S.ledger[i].t !== 'pick') return [];
    const by = {}; for (const e of S.ledger.slice(i + 1)) {
      const k = e.t === 'meter' ? e.m : e.t === 'standing' ? 'standing' : null; if (!k || !e.n || !LAND[k]) continue;
      (by[e.who] = by[e.who] || []).push(LAND[k][e.n > 0 ? 0 : 1] + (Math.abs(e.n) >= 4 ? ', a lot' : ''));
    }
    return Object.keys(by).map((id) => `${E.name(id)}: ${by[id].join('; ')}.`);
  };

  /* what the brief carries: details already established, and the story so far (the latest scenes, then earlier ones with these women) */
  E.memoryFor = function (S, ids) {
    const out = [];
    const notes = S.notes.filter((n) => ids.includes(n.who) || n.who === 'yash').slice(-12);
    if (notes.length) out.push('ESTABLISHED DETAILS (true; use them when they fit, never contradict them):', ...notes.map((n) => `- ${E.name(n.who)}: ${n.text}`));
    const latest = S.recaps.slice(-3);
    const withHer = S.recaps.filter((r) => !latest.includes(r) && r.who.some((id) => ids.includes(id) && E.isLover(id))).slice(-3);
    const story = withHer.concat(latest);
    if (story.length) out.push('STORY SO FAR (already happened, oldest first; build on it, never replay it):', ...story.map((r) => '- ' + r.text));
    return out;
  };

  /* who knows what: a woman knows about Yash and another woman when she saw them, shared a charged or harem scene with them,
     or he told the household the truth. Nothing else (no gossip from the writer), so the brief can say what she does NOT know. */
  E.affairs = (S) => HI.lovers.filter((id) => { const r = S.rel[id]; return r.met && (r.heatStage >= 2 || r.heartStage >= 3 || r.nights > 0); });
  E.knows = (S, y, x) => S.flags[`knows:${y}:${x}`] != null || S.flags[`saw:${y}:${x}`] != null || E.household(S)
    || (S.flags['harem-truth'] != null && E.harem(S).includes(y) && E.harem(S).includes(x));
  const learns = (sc) => !!(sc && sc.sid && E.storylet(sc.sid).learns);
  /* the trouble after a fling: she has already found out when the scene opens (storylet `about`; its fx keeps it) */
  const about = (sc, x) => !!(sc && sc.sid && E.storylet(sc.sid).about === x);
  E.learnClose = function (S, sc) {
    if (S.lab || !(sc.heat >= 2 || sc.kind === 'harem' || learns(sc))) return [];
    const ws = sc.who.filter(E.isLover); const out = [];
    for (const y of ws) for (const x of ws) if (x !== y && !E.knows(S, y, x)) out.push({ t: 'flag', k: `knows:${y}:${x}` });
    return out;
  };
  E.knowLine = function (S, id) {
    if (S.lab) return ''; const others = E.affairs(S).filter((x) => x !== id);
    const has = (x) => E.knows(S, id, x) || about(S.scene, x); const yes = others.filter(has).map(E.name), finds = learns(S.scene) ? S.scene.who.filter((x) => others.includes(x) && !has(x)) : [];
    const no = others.filter((x) => !finds.includes(x) && !has(x)).map(E.name);
    const out = [];
    if (yes.length) out.push(`She knows about Yash and ${yes.join(', ')}.`);
    if (finds.length) out.push(`By the end of this scene she knows about Yash and ${finds.map(E.name).join(', ')}.`);
    if (no.length) out.push(`She does NOT know about Yash and ${no.join(', ')}: she never mentions, hints at or reacts to it.`);
    return out.length ? '  Who she knows about: ' + out.join(' ') : '';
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
