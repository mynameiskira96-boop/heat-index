/* ---------- derived views (zero-call) ---------- */
function statusLine(S) {
  const sc = S.scene; const d = S.clock.day; const startSlot = slotOf(sc.startMin), endSlot = slotOf(S.clock.min);
  const head = `Day ${d} · ${fmtDate(d)} · ${hhmm(S.clock.min)} (${startSlot === endSlot ? endSlot : startSlot + '→' + endSlot}) | ${G.places[sc.place] ? G.places[sc.place].name : sc.place} | Scene ${sc.n} · Turn ${sc.turn} | Held: ${sc.held ? 'yes' : 'no'}`;
  const mv = sc.moves.length ? sc.moves.join(' · ') : '(no movement)';
  const extra = [...sc.stars, ...sc.qsteps].join(' · ');
  const p = S.plans[0]; const tail = `Purse ¥${S.yash.purse.toLocaleString('en-US')} · Standing ${S.yash.standing} · Exposure ${S.yash.exposure}${sc.acts.length ? ` | Place: ${sc.place}` : ''}${p ? ` | Plans: ${fmtDate(p.day)} ${p.slot}, ${p.what}` : ''}`;
  return [head, mv, extra, tail].filter(Boolean).join('\n');
}
function readRoom(S) {
  const out = []; for (const id of S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h].met)) { const r = S.rel[id], c = G.chars[id]; const bits = [G.room.T[r.T], G.room.D[r.D]]; if (r.X) bits.push(G.room.X[r.X]); if (r.fear === 'touched') bits.push(c.fear.tell); if (S.scene.closed[id]) bits.push('tonight that door is shut'); out.push({ name: c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], lines: bits.filter(Boolean).slice(0, 4) }); }
  return out;
}
function journal(S) {
  const quests = keys(S.quests).map((q) => ({ id: q, line: (G.quests[q] || [])[S.quests[q] - 1] || '' }));
  const clues = S.clues.map((c) => G.clues[c] ? G.clues[c].plain : '').filter(Boolean);
  const dates = G.fixedPoints.filter(([, d, v]) => v === 'P' && d >= S.clock.day).map(([id, d, , t]) => `${fmtDate(d)}: ${t}`);
  return { quests, clues, plans: S.plans.map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`), dates };
}
function audit(S) {
  const a = [];
  { const r = S.meta && S.meta.real; if (r) a.push(`Real use since r2.0.14 (every call, including failed drafts, stops and undone turns): ${r.calls} calls (${r.failed} failed checks, ${r.aborted} stopped), ~${Math.round(r.inTok / 1000)}k tokens in / ~${Math.round(r.outTok / 1000)}k out. By kind: ${Object.entries(r.byKind).map(([k, b]) => `${k} ${b.c}`).join(' · ')}. By tier: ${Object.entries(r.byTier || {}).map(([k, b]) => `${k} ${b.c != null ? b.c : b}`).join(' · ')}.${r.applied ? ' Answered by: ' + Object.entries(r.applied).map(([k, n]) => `${k.replace(/^\|/, '').replace(/\|$/, '')} ${n}`).join(' · ') + '.' : ''}${r.readerNo ? ' Second reader said no: ' + r.readerNo + '.' : ''}`); }
  { const dg = S.meta && S.meta.diag; if (dg && keys(dg.dropped || {}).length) a.push('Writer lines the page set aside (r2.2, counts): ' + Object.entries(dg.dropped).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, n]) => `${k} ${n}`).join(' · ') + '.'); }
  a.push(`Model calls kept in the story ${S.usage.calls}, retries ${S.usage.retries}, declined ${S.usage.refused}, ~${Math.round(S.usage.inTok / 1000)}k tokens in / ~${Math.round(S.usage.outTok / 1000)}k out.`);
  const bk = Object.entries(S.usage.byKind || {}).sort((x, y) => (y[1].i + y[1].o) - (x[1].i + x[1].o)); if (bk.length) a.push('Since r2.0.5, by kind: ' + bk.map(([k, b]) => `${k} ${b.c} calls ~${Math.round((b.i + b.o) / 1000)}k`).join(' · ') + '.');
  const forks = S.log.slice(-12).filter((x) => x.menu && x.menu.kind === 'fork').length; if (forks >= 8) a.push('Most recent checkpoints were Forks; expect more Beats and Opens.');
  return a;
}
/* final menu: page adds R, T, L, S (EN-10, IN-10) */
function finalMenu(S, P) {
  const dev = evById(S.scene.event), decisions = decisionsOf(S, dev);
  if (decisions && !S.flags[decideFlag(dev)]) {
    return { kind: 'fork', opts: decisions.map(([decision, label], i) =>
      ({ k: String(i + 1), text: '[Story] ' + label, decision })), extra: [], multi: false };
  }
  const opts = P.menu.opts.map((o, i) => Object.assign({ k: String(i + 1), text: o.text.replace(/^\[(\w+)\]\s*/, '[$1] '), go: o.go, ev: o.ev, tag: o.tag }, o.type ? { type: o.type } : {}, o.who ? { who: o.who } : {}, o.promise ? { promise: o.promise } : {})); /* r3.4.0: the typed promise survives to the button */
  const intimate = S.scene.heat >= 2 || (S.scene.heat >= 1 && S.scene.here.some((h) => G.romance.includes(h) && visibleFams(S, h).length > 1));
  const off = (S.scene.refused || []).map((r) => ({ k: 'X', text: r.text, why: r.why, who: r.who })); const bare = (t) => norm(String(t).replace(/^\[\w+\]\s*/, '').replace(/\([^)]*\)\s*$/, ''));
  const list = opts.filter((o) => !off.some((x) => bare(x.text) === bare(o.text))); /* D-4: after three new directions the options stay (the gate allows only staying, returning or finishing); a refused option stays greyed out for the scene */
  const extra = []; if (S.scene.here.some((h) => G.romance.includes(h) && S.rel[h].met) && P.menu.kind !== 'hub') extra.push({ k: 'R', text: 'Read the room', zero: true });
  const held = P.menu.fallback && (Object.keys(S.scene.closed || {}).length || S.scene.violence || S.today.violence); /* r3.1.1 (B10): the fallback menu never offers to go on with intimacy past a stop or after violence */
  if (intimate) { if (!held) extra.push({ k: 'L', text: 'Linger' }); extra.push({ k: 'F', text: 'Finish' }); extra.push({ k: 'S', text: 'Slow down / stop' }); }
  if (P.menu.kind === 'hub') { extra.push({ k: 'W', text: slotOf(S.clock.min) === 'N' ? 'Sleep' : 'Let this time pass', zero: true }); if (slotOf(S.clock.min) === 'M' && S.today.late) extra.push({ k: 'Z', text: 'Sleep in', zero: true }); }
  if (!S.lab && P.menu.kind !== 'hub' && S.scene.kind === 'scene' && !S.scene.event && S.scene.heat < 2) { const ws = S.scene.here.filter((h) => G.romance.includes(h)); if (ws.length && goPlaces(S, ws).length) extra.push({ k: 'G', text: 'Go somewhere with ' + (ws.length === 1 ? firstName(ws[0]) : 'them') }); } /* r2.4.4 (owner, roster rule): moving is the player's choice */
  if (P.menu.kind !== 'hub') extra.push(...bondExtras(S), ...deedsNow(S)); /* r2.5.0; r2.6.0 deeds */
  extra.push({ k: 'T', text: 'Type your own' });
  const kind = P.menu.kind;
  const multi = (kind === 'fork' || kind === 'beat') && !intimate && list.length >= 2;
  return off.length ? { kind, opts: list, extra, multi, off } : { kind, opts: list, extra, multi };
}
/* hub option checks (EN-14) */
function checkHubOptions(S, P) {
  const reach = reachable(S); const notes = [];
  P.menu.opts = P.menu.opts.filter((o) => { const named = G.romance.filter((id) => new RegExp('\\b' + G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] + '\\b', 'i').test(o.text)); for (const id of named) { if (!S.rel[id].met) { notes.push('unmet in option'); return false; } const w = reach.find((x) => x.id === id); const tgt = o.go || (o.ev && evById(o.ev).place); if (!G.offOpts.test(o.text) && w && tgt && !/^text$/i.test(o.tag || '') && (w.place ? !tgt.startsWith(w.place.slice(0, 6)) : !o.ev)) { notes.push('unreachable ' + id); return false; } /* r2.11: a woman nowhere on the map now is not "anywhere" (Day-3 trail) */ } if (o.ev && (S.eventsDone.includes(o.ev) || !dueEvents(S, slotOf(S.clock.min)).some((e) => e.id === o.ev))) { o.ev = null; } if (o.go && !G.places[o.go]) o.go = null; if (/^text$/i.test(o.tag || '')) { if (named.some((id) => !hasContact(S, id))) { notes.push('no number'); return false; } if (o.go && homeShut(S, o.go, [])) o.go = null; } if (o.go && homeShut(S, o.go, [])) { notes.push('her home (not invited)'); return false; } if (named.some((id) => (reach.find((x) => x.id === id) || {}).home) && !/^text$/i.test(o.tag || '')) { notes.push('her home (not invited)'); return false; } if (o.go && !placeOpen(o.go, S.clock.day, S.clock.min)) { notes.push('closed place'); return false; } return true; });
  { const isR = (o) => /Romance|Heat/.test(o.tag || ''); while (P.menu.opts.length > 4 && P.menu.opts.filter(isR).length > P.menu.opts.length - P.menu.opts.filter(isR).length) { P.menu.opts.splice(P.menu.opts.map(isR).lastIndexOf(true), 1); notes.push('hub balance'); } } /* r2.2.6 (Codex C-02): EN-14 asks for 4-6 choices with variety; romance options are trimmed only above four, never below the minimum */
  return notes;
}

/* ---------- typed input router (EN-17, SC-14) ---------- */
const ABSENT_ACT = /\b(talk|talks|talking|speak|speaks|say|says|tell|tells|ask|asks|kiss|kisses|hug|hugs|touch|touches|hold|holds|hand|hands|wave|waves|smile at|look at|looks at|turn to|turns to|grab|grabs|pull|pulls|sit with|sit next to|dance with|walk with|lean on|lean into|whisper|whispers|reach for|reaches for|join|joins)\b/i;
function routeTyped(S, text) {
  const t = String(text || '').trim(); if (!t) return { kind: 'empty' };
  if (/^(stop|pause)$/i.test(t.replace(/[\s.!?…,;:'"“”‘’)(-]+$/, '')) || G.lex.distress.test(t)) return { kind: 'pause' }; /* r2.1.6 (S-17): "Stop!", "Pause…" */
  if (/\b(set|make|change)\b[^.]{0,30}\b(trust|desire|respect|tension|tier|stats?)\b|\bunlock\b|\bshe'?s now (submissive|in love|willing)\b/i.test(t)) return { kind: 'ooc', line: 'Numbers move only from what happens on the page. Try it in the scene: say or do the thing, and see how she answers.' };
  if (G.lex.minorRefs.test(t) && (inferHeat(t) || /\b(sex|touch|kiss|naked)\b/i.test(t))) return { kind: 'ooc', line: 'That isn\'t something this story will ever write. The scene resets to before that line.' };
  if (G.lex.youth.test(t) && (inferHeat(t) || S.scene.heat)) return { kind: 'ooc', line: 'No youth framing for any adult in this story. Try it another way.' };
  if (S.scene.kind !== 'hub') { const gone = keys(G.chars).find((id) => id !== 'yash' && firstName(id).length > 2 && !/^(the|mr|mrs|ms|dr|prof|coach|grandma)$/i.test(firstName(id)) && !G.chars[id].knownAs && !S.scene.here.includes(id) && G.chars[id].role !== 'minor' && new RegExp(ABSENT_ACT.source + '(?:\\s+(?:to|with|at|for|on|into|beside|next to|up))?\\s+(?:\\w+\\s+)?' + firstName(id) + '\\b', 'i').test(t)); /* r2.4.4 (owner, roster rule): someone not in this scene is answered here, with no model call */
    if (gone) return { kind: 'ooc', line: firstName(gone) + ' isn\'t in this scene.' + (S.lab ? '' : ' Text from the Phone, or find people on the map.') }; }
  if ((levSentence(t, (s) => G.lex.levEx.test(s) || /\b(if you|or I'?ll|unless)\b/i.test(s)) || G.lex.levSpouse.test(t)) && S.scene.here.some((h) => G.romance.includes(h))) return { kind: 'leverage' }; /* r2.13.1: one sentence at a time; a threat to tell her husband is leverage too */
  return { kind: 'typed', text: t };
}
function applyLeverage(S) { for (const id of S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h].met)) { const r = S.rel[id]; if (bondOn(S, id)) friction(S, id, G.bond.frictionLeverage, 'leverage'); else { r.T = Math.max(0, r.T - 1); r.X = Math.min(5, r.X + 1); } S.scene.closed[id] = 'no'; S.scene.moves.push(`${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} T▼ X▲ (leverage)`); if (r.X >= 4) r.status = 'closed'; } }

/* ---------- prompt builder (budgeted sections; flat with save length) ---------- */
const tok = (s) => Math.ceil((s || '').length / 3.8);
const BUDGET = { scene: 8250, intimate: 10500, interlude: 4350, montage: 4950 }; /* r3.2.1: intimate 9350 → 10500 (the full palette, her kink ladder and the sound library; owner 2026-12-03: comprehensive) */
function boundsText(S, id) { const b = S.bounds[id] || []; const st = b.filter((x) => /^STOP:/.test(x)).map((x) => x.slice(5).trim().slice(0, 40)); return [...st.map((x) => 'STOP: ' + x), ...b.filter((x) => !/^STOP:/.test(x)).slice(-6).map((x) => x.slice(0, 140))].join('; '); } /* r2.2.1 (N-10): every stop signal, each short */ /* r2.1.6 (PERF-2): every stop word, the latest six others */
function todayLine(S, id) { const d = todayOf(S, id); const tr = !S.lab && G.romance.includes(id) ? dayTrail(S, id) : []; const en = !S.lab && S.scene.open && (S.today.ended || {})[id]; return (d ? ` TODAY: ${d}.` : '') + (tr.length ? ` Her day so far (her own life; it comes up only if it fits): ${tr.join('; ')}.` : '') + (en === 'stop' ? ' Earlier today with Yash she said stop: it still sits with her; nothing physical unless she brings it back herself.' : en === 'intimate' ? ' Earlier today they were intimate: it is still with both of them.' : ''); } /* r2.11 */ /* r2.4.2: what TODAY means is said once, in VOICE */
function inPlay(S, fams, said) { /* r3.2.1: the open families this turn is about: named in the player's move; else the scene's last two; on the first turn the start of it */
  const sc = S.scene, t = String(said || '').toLowerCase(), open = new Set(fams); let out = fams.filter((f) => G.palMatch[f] && G.palMatch[f].test(t));
  if (!out.length) out = (sc.acts || []).filter((f) => open.has(f)).slice(-2); if (!sc.turn) out = [...new Set([...out, ...['kiss', 'A'].filter((f) => open.has(f))])];
  return G.palOrder.filter((f) => out.includes(f)); }
function nextUp(S, fams, n) { const open = new Set(fams); return G.labNext.filter((f) => open.has(f) && !(S.scene.acts || []).includes(f)).slice(0, n); } /* the THIS TURN "not yet tonight" families */
function paletteText(S, fams, said) { if (!fams.length) return ''; const play = inPlay(S, fams, said); const full = play.length ? play : nextUp(S, fams, 1); /* the next family gets its full line only when nothing else is in play */
  const rest = G.palOrder.filter((f) => fams.includes(f) && !full.includes(f) && G.paletteKey[f]);
  return 'PALETTE (all of it wanted; never a checklist): ' + G.palOrder.filter((f) => full.includes(f)).map((f) => G.palette[f]).filter(Boolean).join(' ') + (rest.length ? '\nALSO OPEN (just as wanted; go there when she or the player does): ' + rest.map((f) => famWord(f) + ' ' + G.paletteKey[f]).join('; ') + '.' : ''); }
function kinkLine(S, id, short, said) { /* r3.2.1: her own ladder, mild to extreme, only the rungs open to her now (the gate decides; the Lab opens all); in a group of three or more, the rungs this turn is about and her next two not yet played */
  const k = (G.kinks || {})[id]; if (!k) return ''; const open = [...new Set(visibleFams(S, id).map((f) => f.replace('*', '')))]; let fams = G.palOrder.filter((f) => k[f] && open.includes(f));
  if (short) { const play = inPlay(S, open, said); const next = fams.filter((f) => !play.includes(f) && !(S.scene.acts || []).includes(f)).slice(0, 2); fams = fams.filter((f) => play.includes(f) || next.includes(f)); }
  return ` HER KINKS (mild to extreme; she starts these herself): ${k.core}${fams.length ? ' ' + fams.map((f) => famWord(f) + ': ' + k[f]).join('; ') + '.' : ''}`; }
/* r3.2.2 (day-2 trail: the card was quoted back as dialogue, the look recycled as decoration every turn): how she talks, three samples of her rhythm
   and what she never does go with the card; the look goes only on a scene's first turn (the writer still sees what she wears on the stage line) */
function cadence(c) { return c.never ? ' She never: ' + c.never + '.' : ''; } /* r3.3.0: no sample lines (they became catchphrases) */
function lookOf(S, c) { return !S.scene.turn && c.look ? ' Look: ' + c.look : ''; }
function card(S, id, intimate, intent = '') { const c = G.chars[id]; const r = S.rel[id];
  if (S.lab && G.lab.who[id]) { let t = `${c.name} (${ageOn(id, S.clock.day)}): ${G.lab.who[id].replace(/\(\s*["“][^)]+\)/g, '')}${cadence(c)}${lookOf(S, c)}${r ? ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}.${intent && S.scene.closed[id] ? ' Show how she turns it aside, fresh, in her own voice.' : ''}${S.bounds[id] ? ' Boundaries she stated: ' + boundsText(S, id) + '.' : ''}` : ''}${todayLine(S, id)}`; if (intimate) t += ` DESIRE NOTES: ${c.desire}` + kinkLine(S, id, (S.lab && S.lab.women.length >= 3), intent); return t; } /* r2.3.11b: the lab card: who she is, no story threads */
  let s = `${c.name} (${ageOn(id, S.clock.day)}): ${c.card}${c.core ? ' ' + c.core : ''}${c.talk ? ' HOW SHE TALKS: ' + c.talk : ''}${cadence(c)}${lookOf(S, c)}`; /* r2.5.1: her nature and range come from the same master card the lab reads */
  if (r) { s += ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}. Fear (${r.fear}): ${c.fear.text}; when it is touched she ${c.fear.tell}; she never says it aloud; answered only by an action: ${c.fear.answer}.${intent && S.scene.closed[id] ? ' Show how she turns it aside, fresh, in her own voice.' : ''} Sharing stance: ${G.stances[r.stance]}. Cover: ${c.cover ? r.cover : '-'}. ${(() => { const th = keys(S.quests).filter((q) => q.startsWith('Q-' + id.toUpperCase() + '-') && S.quests[q] > 0).map((q) => (G.quests[q] || [])[S.quests[q] - 1]).filter(Boolean); return th.length ? 'Where her own story stands (shown on the page so far): ' + th.join(' / ') + '. ' : ''; })()}${S.bounds[id] ? 'Boundaries she stated: ' + boundsText(S, id) + '.' : ''}${S.scene.turn ? '' : (() => { const gl = growthLines(S, id); return gl.length ? ' LATELY in her own life (show it in what she does, not by announcing it): ' + gl.join('; ') + '.' : ''; })() + todayLine(S, id)}`; if (intimate) s += ` DESIRE NOTES: ${c.desire}` + kinkLine(S, id, false, intent); }
  return s; }
function heatCard(S, id, short) { /* r3.1.0 heat profile: her card for a charged turn: who she is in one line, how she is with him now, her bounds, her desire notes and what they have shared; history, fears and errands wait */
  const c = G.chars[id], r = S.rel[id]; const first = String(c.card || '').split(/(?<=[.;])\s/)[0]; const done = [...new Set(ledgerFor(S, id).map((l) => (G.fam[l.fam] || {}).name).filter(Boolean))];
  return `${c.name} (${ageOn(id, S.clock.day)}): ${first}${short ? '' : (c.core ? ' ' + c.core : '') + lookOf(S, c)}${r ? ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}.` : ''}${S.bounds[id] ? ' Boundaries she stated: ' + boundsText(S, id) + '.' : ''}${short || S.scene.turn ? '' : todayLine(S, id)} DESIRE NOTES: ${c.desire}${kinkLine(S, id, short)}${done.length ? ' Shared with him before: ' + done.join(', ') + '.' : ''}`; }
function sexOf(id) { return (G.chars[id] || {}).of || /^(kapoors|vermas)$/.test(id) ? '' : G.male.includes(id) ? ', man' : ', woman'; } /* r2.8.4: the writer was never told who is a man (Tanabe became "she"; owner trail day 2) */
function npcLine(S, id) { const c = G.chars[id]; if (c.role === 'antagonist') return `- ${c.knownAs} (unnamed to Yash): ${c.card}`; const a = ageOn(id, S.clock.day); const rid = c.of || id; const life = lifeOf(S, id); return `- ${c.name}${a != null ? ' (' + a + sexOf(id) + ')' : ''}: ${c.card}${S.rap[rid] != null ? ` Rapport ${['none', 'warming', 'friendly, volunteers help', 'would risk something'][S.rap[rid]]}.` : ''}${life && /* r2.8.4: said once, on the scene's first turn; resent every turn it became a tic (Hiro rehearsed in 15 lines of day 2) */ !(S.scene.turn > 0) ? ' Lately: ' + life + '.' : ''}${(S.growth || {})[rid] && S.growth[rid].length ? ' Changing: ' + growthLines(S, rid).join('; ') + '.' : ''}`; }
function lifeOf(S, id) { const L = (G.sideLife || {})[id]; if (!L || (G.lifeUntil[id] && S.clock.day >= G.lifeUntil[id])) return ''; let t = ''; for (const [d, x] of L) if (S.clock.day >= d) t = x; return t; } // r2.0.10: the side cast's own small running lives (creative guidance)
function regularsNow(S, code) { return occupants(S, code).filter((x) => !x.woman).map((x) => [x.id, x.desc]); } /* r2.9: who is around in the background (side cast and props), from occupants() */
function aroundLine(S, intimate) { const sc = S.scene; const p = G.places[sc.place] || {}; if ((sc.turn && (sc.moved || {}).at !== sc.turn) || intimate || sc.heat >= 1 || sc.held || p.privacy === 'P1' || p.privacy === 'P2') return '';
  const R = regularsNow(S, sc.place); if (!R.length) return '';
  return ' AROUND (in the background, not part of this scene; they never speak): ' + R.slice(0, 2).map(([id, where], i) => { const l = i === 0 ? lifeOf(S, id) : ''; return `${G.props[id] ? G.props[id].name : G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} ${where}${l ? ' (' + l + ')' : ''}`; }).join('; ') + '.'; }
function memorySection(S, presentIds, kind, query) {
  const who = new Set(presentIds); const open0 = S.mem.filter((m) => m.thread === 'open' && m.who.some((w) => who.has(w))); const open = open0.length > 3 ? [open0[0], ...open0.slice(-2)] : open0; /* r3.3.0: a fixed budget so a year of play costs what a week does */ /* r2.0.16 (A-13 notebook start): the oldest open promises stay in view, not only the newest */
  const known = laneMem(S.mem.filter((m) => m.thread !== 'open' && m.who.some((w) => who.has(w) && w !== 'yash')), presentIds, query, 4); /* r2.2 (A-13): promises, concerns and firsts stay beside the newest */
  const recent = S.mem.filter((m) => m.who.includes(kind === 'interlude' ? presentIds[0] : 'yash')).slice(-3);
  const seen = new Set(); const fmt = (m) => { if (seen.has(m.id)) return null; seen.add(m.id); return `- D${m.d}: ${m.text}${m.who.length < 6 ? ' [known to: ' + m.who.join(', ') + ']' : ''}`; };
  const parts = [];
  if (kind !== 'interlude' && S.arcSummary && keys(S.arcSummary).length) parts.push('Earlier arcs: ' + keys(S.arcSummary).map((k) => `Arc ${k}: ${S.arcSummary[k]}`).join(' '));
  const ch = kind === 'interlude' ? [] : S.chronicle.slice(-3); /* r2.2 (RG-4): Yash's diary is not her knowledge */ if (ch.length) parts.push('Recent days (Yash\'s own diary; the others know only the days they were part of or were told about):\n' + ch.map((c) => `- D${c.d}${c.who && c.who.length ? ' (with ' + c.who.map(firstName).join(', ') + ')' : ''}: ${c.line}`).join('\n'));
  const o = open.map((m) => { const x = fmt(m); return x && x.replace(/^- /, `- [${m.id}] `); }).filter(Boolean), k = known.map(fmt).filter(Boolean), r = recent.map(fmt).filter(Boolean);
  const firsts = presentIds.filter((id) => G.romance.includes(id) && S.rel[id] && S.rel[id].met).map((id) => { const seen = new Set(); const fs = ledgerFor(S, id).filter((l) => !seen.has(l.fam) && seen.add(l.fam)).map((l) => `${l.fam === 'kiss' ? 'first kiss' : 'first ' + ((G.fam[l.fam] || {}).name || l.fam).split(/[,/]/)[0].trim()} D${l.d}${l.place && G.places[l.place] ? ' (' + G.places[l.place].name + ')' : ''}`); return fs.length ? `${firstName(id)}: ${fs.join(', ')}` : ''; }).filter(Boolean); if (firsts.length) parts.push('Firsts (never contradict): ' + firsts.join('; '));
  if (o.length) parts.push('Open threads' + (open0.length > 3 ? ` (${open0.length}; oldest and newest shown)` : '') + ' (when one is settled on the page: @MEM thread=close:ID "how it settled"):\n' + o.join('\n')); if (k.length) parts.push('What people present know:\n' + k.join('\n')); if (r.length) parts.push('Recent (Yash\'s memory; anyone else knows a fact only if [known to] names them):\n' + r.join('\n'));
  { const aw = awareLines(S, presentIds.filter((x) => x !== 'yash'), kind === 'interlude' ? presentIds[0] : null); { const nk = nickLines(S, presentIds); if (nk.length) parts.push('NICKNAMES:\n' + nk.map((x) => '- ' + x).join('\n')); } if (aw.length) parts.push('WHO KNOWS ABOUT WHOM (exact; anyone not listed as knowing does not know; nobody acts on more):\n' + aw.map((x) => '- ' + x).join('\n')); } /* r2.2: the knowledge registry */
  return parts.join('\n');
}
const FAM_RE = /\b(mummy|papa|dadi|diya|family|parivaar|jaipur|mother|father|grandmother|sister|call home|dabba|letter)\b/i;
function familyNow(S, action) { /* r3.3.0 (owner): family facts, their texts and Jaipur time only when the family is part of this moment */ if (S.lab) return false; const ev = S.scene.event ? evById(S.scene.event) : null; const a = action || {}; const th = threadsOf(S)[G.chat.family];
  return FAM_RE.test([(ev || {}).brief, a.choice, a.typed].join(' ')) || !!(th && th.m.some((x) => x.d === S.clock.day && x.f !== 'yash')); }
function peopleSection(S, ids, fam) {
  const last = (S.log.findLast((x) => x.prose && x.kind !== 'interlude') || {}).prose || ''; const here = new Set(ids); const ppl = personAges(S);
  const named = Object.keys(G.chars).filter((id) => !here.has(id) && id !== 'yash' && id !== 'vermas' && G.chars[id].role !== 'antagonist' && G.chars[id].role !== 'minor' && ageOn(id, S.clock.day) != null && (last.includes('{' + id + '}') || (ppl[id] && ppl[id].re.test(last)))).slice(0, 8);
  const ex = Object.values(G.extras).filter((x) => !x.of && new RegExp('\\b' + x.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] + '\\b').test(last + ' ' + ids.map((i) => (G.chars[i] || {}).card || '').join(' ')));
  if (!fam && !named.length && !ex.length) return '';
  return 'PEOPLE (canon facts for you; never change an age, job or relationship, never make anyone younger, and never recite ages in the prose): Yash ' + ageOn('yash', S.clock.day) + '.' + (fam ? ' His family, all adults: ' + Object.values(G.kin).map((k) => `${k.full} ${k.age}, ${k.role}`).join('; ') + '.' : '') + (named.length ? ' Also mentioned: ' + named.map((id) => `${G.chars[id].name} ${ageOn(id, S.clock.day)}`).join('; ') + '.' : '') + (ex.length ? ' ' + ex.map((x) => `${x.name} ${x.age}, ${x.role}`).join('; ') + '.' : '');
}
function phoneSection(S, fam) { // r2.0.3 (B2): texts known to people present vs Yash's private phone
  const here = S.scene.here; const all = textsFor(S, 1); const nm = (tid) => tid === G.chat.family ? 'family' : G.chars[tid].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; const line = (x) => `${x.f === 'yash' ? 'Yash to ' + nm(x.tid) : x.who}: "${x.t.slice(0, 160)}"`;
  const shared = all.filter((x) => here.includes(x.tid) || here.some((h) => (x.aud || []).includes(h))).slice(-5);
  const priv = all.filter((x) => !shared.includes(x) && x.d === S.clock.day && (fam || x.tid !== G.chat.family)).slice(-3); /* r3.3.0: today's only; family texts only when the family is part of this moment */
  const out = []; if (shared.length) out.push('TEXTS the people present also know (only the named people): ' + shared.map((x) =>
    line(x) + ' [known to: ' + [...new Set(['yash', x.tid, ...(x.aud || [])])].join(', ') + ']').join(' · '));
  if (priv.length) out.push("YASH'S PRIVATE PHONE (only Yash knows these; nobody present may know, quote or hint at them unless he shows or tells them on the page; to show, use the @SHOW tag with the exact action): " + priv.map((x) => `[${nm(x.tid)} chat] ` + line(x)).join(' · '));
  return out.join('\n'); }
function factsSection(S, fam) {
  const clues = S.clues.map((c) => G.clues[c] ? G.clues[c].plain : c).join(' ');
  const plans = S.plans.map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`).join('; ');
  const msgs = phoneSection(S, fam);
  const pr = persona(S); return `FACTS:${pr.length ? ' Yash comes across as (from the player\'s choices; people react to it): ' + pr.join(', ') + '.' : ''} Clues Yash has seen: ${clues || 'none'}. Plans: ${plans || 'none'}.${S.lab || S.scene.turn || energyOf(S) >= WD().learnFrom ? '' : ' Right now Yash is worn out; it shows once at most, never the subject.'}${msgs ? '\n' + msgs : ''}`;
}
/* r3.3.1 (prompt rebuild): the script format and the output contract are assembled from data (G.txt.out) by this turn's conditions.
   Every tag appears once, only where it can apply; nothing is cut out of a template afterwards (labContract, turnContract and LAB_DROP are gone). */
function scriptFor(S, kind, who) { const fam = ', npc; ' + G.txt.familyIds;
  if (kind === 'interlude') return G.txt.script.replace('{IDS}', who + fam);
  if (S.lab) return G.txt.script.replace('{IDS}', ['yash', ...S.lab.women, 'npc'].join(', ') + ' (npc for anyone else)');
  const ids = [...new Set(['yash', ...S.scene.here, ...regularsNow(S, S.scene.place).map((r) => r[0]), ...G.romance.filter((h) => S.rel[h].met), ...G.chat.allies])].filter((id) => G.chars[id] && G.chars[id].role !== 'minor' && G.chars[id].role !== 'antagonist'); /* r2.0.16 (B-L4): ids of people who can appear here, not the whole cast */
  return G.txt.script.replace('{IDS}', ids.join(', ') + fam); }
function outContract(S, kind, intimate) { const sc = S.scene, O = G.txt.out, story = !S.lab;
  const w = sc.here.filter((h) => G.romance.includes(h)), wm = w.filter((h) => S.rel[h] && S.rel[h].met), others = sc.here.some((h) => h !== 'yash'), p = G.places[sc.place] || {};
  const touch = wm.length > 0 && !minorNear(S); const charged = touch && (sc.heat >= 1 || (sc.acts || []).length > 0 || !!S.lab);
  const on = { all: true, storyTime: story, otherTime: !story, touch, charged, key: charged && !!p.key && w.length > 0, story,
    grow: story && wm.length > 0, aware: story && (G.romance.some((x) => romExists(S, x)) || sc.here.includes('saki')), show: story && others, plan: story && others,
    number: story && wm.some((h) => !hasContact(S, h)) };
  const tags = O.tags.map((line) => line.filter(([c]) => on[c]).map(([, t]) => t).join('  ')).filter(Boolean).join('\n')
    .replace('{KEY}', p.key || '').replace('{PLACE}', sc.place).replace('{KEYNAME}', p.key ? firstName(p.key) : '');
  const menu = O.menu.replace('{MENUS}', O.menus.scene).replace('{TEXTTAG}', story ? O.textTag : '').replace('{GO}', O.go.scene).replace('{PHONE}', story ? O.phone : '');
  return scriptFor(S, kind) + (intimate ? '\n' + G.txt.intimExample : '') + '\n' + O.head + '\n' + tags + '\n' + menu; }
function contractFor(S, kind, intimate) {
  if (kind === 'scene' && S.scene.event === G.association.supper) {
    const speakers = ['yash', ...S.scene.here].join(', ');
    return `REPLY: Write the supper discussion one beat per line. Format speech as {id} "words" on its own line. Use these speaker IDs: ${speakers}. Include at least one neighbor speaking. Follow the prose with ===, @HEAT 0, ===, and MENU open each on its own line. Keep the room and time. End on what someone asks or considers. The game supplies the choices and records the decision in the next beat. Do not write that anything was signed or posted, that the list changed hands, or that anybody made a new commitment.`;
  }
  return outContract(S, kind, intimate); }
function povPlace(S, who) { const d = S.clock.day, m = S.clock.min; const r = where(who, d, m, S, { noScene: true }) || {}; const home = keys(G.homes || {}).find((c) => G.homes[c] === who) || null; const code = r.place && G.places[r.place] ? r.place : home; return { code, desc: r.desc || '', name: code ? (G.places[code] || {}).name : '' }; } /* r3.2.2 (day-2 trail): an interlude happens where her own day puts her, and the stage shows that place (it showed Yash's last place) */
function yashToday(S, who) { const d = S.clock.day; const th = threadsOf(S)[who]; const m = th ? th.m.filter((x) => x.d === d && x.f !== 'sys') : []; const sent = m.filter((x) => x.f === 'yash').length, got = m.filter((x) => x.f === who).length; return { sent, got }; }
function povFrame(S, who) { const d = S.clock.day, m = S.clock.min; const pp = povPlace(S, who); const yt = yashToday(S, who); return `NOW: Day ${d}, ${fmtDate(d)} 2026, ${hm24(m)}, Arc ${S.arc}. ${G.cal.weather[dateOf(d).getUTCMonth() + 1] || ''}. Tokyo sky right now: ${skyNow(S, d, m)} (rain only when the sky says so). This is ${firstName(who)}'s own time, away from Yash. Place: ${pp.name || 'where her day puts her'}${pp.desc ? ' (' + pp.desc + ')' : ''}: the scene stays there. Length: 8–12 script lines. Voice: present tense, close on her.\nTODAY WITH YASH (what really happened; nothing else did): texts from Yash to her today: ${yt.sent || 'none'}; from her to him: ${yt.got || 'none'}; calls: none. Yash is not here and does nothing during this interlude: no message, call or visit from him arrives in it.`; } /* r2.2.6 (Codex E-01, H-04): an interlude gets her frame, not Yash's place, voice or scene length; r3.2.2: her place and the committed facts with Yash (the day-2 interlude invented his text) */
function povFacts(S, who) { const th = threadsOf(S)[who]; const tx = th ? th.m.filter((x) => x.f !== 'sys').slice(-4).map((x) => `${x.f === 'yash' ? 'Yash' : firstName(who)}: "${String(x.t).slice(0, 140)}"`) : []; const pl = S.plans.filter((p) => p.who === who).map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`); return `FACTS (hers only; Yash's other texts and errands are not hers to know): Plans with Yash: ${pl.join('; ') || 'none'}.${tx.length ? ' Her last texts with Yash: ' + tx.join(' · ') : ''}`; }
function frameSection(S, kind, who, fam) { if (kind === 'interlude' && who) return povFrame(S, who); const d = S.clock.day, m = S.clock.min; const p = G.places[S.scene.place] || {}; const mov = (!p.privateRoom && S.scene.heat < 2 && !(S.scene.acts || []).length); /* r3.3.0: place codes only where moving is a real choice */ const cues = constraintCues(S);
  return `NOW: ${S.lab ? '' : 'Day ' + d + ', '}${fmtDate(d)} 2026, ${hm24(m)}${S.lab ? '' : ' (' + slotOf(m) + ' slot), Arc ' + S.arc}. Place: ${p.name || S.scene.place}${(() => { const md = placeMood(S.scene.place, d, m); return md ? ' [' + md.level + ': ' + md.what + ']' : ''; })()}${happeningsOn(S, d, S.scene.place).map((h) => ' (today: ' + h.label + ')').join('')}${p.texture && !p.privateRoom && (!S.scene.turn || (S.scene.moved || {}).at === S.scene.turn) ? ' (' + p.texture + ')' : ''}. ${G.cal.weather[dateOf(d).getUTCMonth() + 1] && !p.privateRoom && (!S.scene.turn || (S.scene.moved || {}).at === S.scene.turn) ? G.cal.weather[dateOf(d).getUTCMonth() + 1] + '. ' : ''}Sky right now: ${skyNow(S, d, m)} (rain only when the sky says so). ${S.lab || !fam ? '' : 'Jaipur (family): ' + hm24(m - 210 < 0 ? m + 1230 : m - 210) + '. '}${S.lab ? 'Stay in this place unless the player moves; about ' + G.cal.turnMin + ' minutes a turn.' : 'Time: end the machine lines with @TIME <minutes this turn took> (a quick exchange 2–6, a real talk 8–15, a walk, wait or errand 15–30); the page moves the clock.'}${S.lab || !mov ? '' : ' Nearby place codes: ' + keys(G.places).filter((c) => (G.places[c].area === p.area || G.places[c].area === 'any') && c !== S.scene.place && placeOpen(c, d, m) && !G.places[c].key && (!G.places[c].privacy || G.places[c].privacy === 'P3' || c === G.cal.home)).slice(0, 8).join(', ') || 'none'}${S.lab || !mov ? '' : ' (an option ending {go:CODE} moves there when picked).'} ${energyOf(S) <= WD().energy.tired ? 'Yash is tired (low energy): slower, yawning, a shorter fuse. ' : ''}Length: ${S.scene.heat >= 2 ? 'up to 24 script lines' : '6–12 script lines of quick back-and-forth (up to 16 for a first meeting or a turning point)'}, never padded. Voice: ${S.set.voice === '3p' ? 'close third person past' : 'second person present: narration calls Yash "you", never "Yash" or "he"; his ~ thoughts are first person'}.${phoneNow(S)}${S.scene.held ? ' This moment is HELD: time slows, no interruptions, prefer Beats and Opens.' : ''}${cues ? ' CUES: ' + cues : ''}`; }
function phoneNow(S) { if (S.lab) return ''; const no = S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met && !hasContact(S, h)); return no.length ? ' Phone: Yash does not have ' + no.map(firstName).join(' or ') + '\'s number yet; if they swap numbers on the page, add @NUMBER ' + no[0] + ' "the line that shows it" (then she may text him).' : ''; } /* r3.2.2 (day-2 trail): the phone fact for the women here, in NOW, so the heat profile keeps it too */
function constraintCues(S) { const m = S.clock.min % 1440, out = []; const p = G.places[S.scene.place] || {}; if (S.lab) return ''; /* r2.3.20 (Day 20 trail): the lab has no calendar and nobody arrives unasked: no last train, curfew round or closing time (privacy is the gate packet's and placeIntimateOK's) */
  if (p.guestCurfew || /PL-RES/.test(S.scene.place)) { if (m >= 1230 && m < 1260) out.push('Genda\'s 9 p.m. round is close: cue it (a flashlight beam, slippers) before it interrupts; no guests after 21:00.'); if (m >= 1350 && m < 1380) out.push('Genda\'s 11 p.m. round is close: cue it first.'); }
  if (p.area && p.area !== 'hongo' && p.area !== 'any' && m >= 1380) out.push('The last train home is near: a station announcement or a glance at the time first.');
  if (/PL-TAM-BAR/.test(S.scene.place) && m >= 1410) out.push('Closing: Koji stacking chairs.');
  return out.join(' '); }
const SLOTN = { M: 'this morning', A: 'this afternoon', E: 'this evening', N: 'tonight' };
function planNow(S) { const cur = slotOf(S.clock.min); return S.plans.find((p) => p.day === S.clock.day && p.slot === cur && (p.at == null || S.clock.min >= p.at) && (!G.places[p.where] || p.where === S.scene.place) && (S.scene.here || []).includes(p.who)) || null; } /* r2.2.7 (Codex CTX-01): the plan being played now is not what comes next */
const planText = (pl) => `${pl.what}${G.chars[pl.who] ? ' with ' + firstName(pl.who) : ''}${G.places[pl.where] ? ' at ' + G.places[pl.where].name : ''}`;
function nextCommitment(S) { const d = S.clock.day, order = G.cal.slotOrder, ci = order.indexOf(slotOf(S.clock.min)); const pn = planNow(S); /* r2.2.6 (Codex brief): the next thing the day already holds, and how binding it is */
  const pl = agenda(S, d).find((x) => x.kind === 'plan' && x.id !== (pn && pn.id) && order.indexOf(x.slot) >= ci); /* r2.9.1: plans from the Calendar's agenda; hidden story events below are the writer's, not Yash's */
  if (pl) return `${SLOTN[pl.slot] || pl.slot}: ${pl.title}${pl.who.length ? ' with ' + pl.who.map(firstName).join(' and ') : ''}${G.places[pl.where] ? ' at ' + G.places[pl.where].name : ''} (a fixed plan)`;
  const ev = G.events.find((e) => e.force && !e.unannounced && !S.eventsDone.includes(e.id) && d >= e.from && d <= e.to && e.slot && order.indexOf(e.slot) > ci && evalNeeds(S, e.needs)); if (ev) return `${SLOTN[ev.slot] || ev.slot}: ${ev.title} (a fixed story event)`;
  const mm = S.mem.filter((x) => x.thread === 'open' && x.who.includes('yash') && x.d >= d - 1 && /\b(tonight|this evening|o'?clock|at (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})(:\d\d)?\b)/i.test(x.text)).slice(-1)[0];
  return mm ? `${mm.text} [${mm.id}] (a promise in memory, not a fixed plan)` : ''; }
function scenePurpose(S, action) { const sc = S.scene; const ev = sc.event ? evById(sc.event) : null; if (ev) return `story event "${ev.title}"`; let first = null; for (let i = S.log.length - 1; i >= 0; i--) { const e = S.log[i]; if (e.kind !== 'scene') break; first = e; } const c = (first && first.choice) || (action && (action.choice || action.typed)) || ''; return c && !/^(begin the scene|open the hub)$/i.test(c) ? `opened when the player chose "${String(c).slice(0, 80)}"` : S.lab ? 'an intimate scene they both want (the lab setup)' : 'a free moment'; }
function soFar(S) { const sc = S.scene; const ws = sc.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (!ws.length || !sc.turn || !(sc.heat >= 1 || sc.acts.length)) return ''; /* r2.3.20 (Day 20 trail): a short recap derived from what this scene committed (no new state), so a settled yes or choice is not asked again and a new act gets its own yes */
  const bits = ws.map((w) => sc.closed[w] ? firstName(w) + (reopenable(S, w) ? ' said stop (paused: only she can reopen it, in a later turn)' : ' said stop (her lane is closed)') : firstName(w) + ': ' + (((sc.willAt || {})[w] || {}).fams || []).filter((f, i, a) => a.indexOf(f) === i).map((f) => (G.fam[f] || {}).name || f).join(', ').replace(/^$/, 'nothing yet').replace(/^(?!nothing yet)/, 'done so far: '));
  let last = null; for (let i = S.log.length - 1; i >= 0 && S.log[i].kind === 'scene'; i--) if (S.log[i].choice && !/^(begin the scene|Linger)$/.test(S.log[i].choice)) { last = S.log[i].choice; break; }
  return ` So far this scene: ${bits.join('; ')}.${last ? ` Already played (do not offer it again): "${String(last).replace(/\s+/g, ' ').slice(0, 80)}".` : ''}`; }
function herNext(S, id) { /* r2.12.1: where she has to be next (her day, her plans), when it is close: one line; she decides, the page never moves her (roster rule) */
  const sc = S.scene, d = S.clock.day, now = S.clock.min < 360 ? S.clock.min + 1440 : S.clock.min;
  for (let m = now + 5; m <= now + 120; m += 5) { const w = where(id, d, m, S, { noPlans: true }); const dest = w.place; if (!(w.state === 'busy' || w.state === 'travel') || !dest || dest === sc.place) continue; /* her own day only: a plan with Yash is his next thing too (NEXT above) */
    const t = travelMins(sc.place, dest) || 0; const start = w.travel ? m + t : m; const left = start - now - t; if (left > 30) return '';
    return `${firstName(id)} is due at ${shortOf(dest)} (${w.desc.replace(/^on the way to .*$/, 'her next thing')}) around ${hhmm(start % 1440)}: about ${t} min to get there, so she has ${Math.max(0, left)} min before she should go. She brings it up in her own way and decides for herself: go, stay a little, or be late (being late costs her something real). ${sc.heat >= 1 ? 'Not in the middle of intimacy: then it waits until it is over.' : ''}`.trim(); }
  return ''; }
/* r3.3.1 (prompt rebuild): the lines each turn needs, decided here (the Lab: SITUATION only; a heat turn: no phone, homes, day so far or pacing;
   r3.1.0 / r2.3.11b), instead of building them all and filtering by name afterwards. r3.4.0: pacing lives in BEAT (beatSection), the Director's one home for length, wants and her move. */
function continuitySection(S, kind, action, heat) { const sc = S.scene, d = S.clock.day, out = []; const full = !S.lab && !heat;
  { const nx = nextCommitment(S); const here = sc.here.filter((h) => h !== 'yash' && G.chars[h]).map((h) => G.chars[h].role === 'antagonist' ? G.chars[h].knownAs : G.chars[h].role === 'minor' ? firstName(h) + ' (a child)' : firstName(h)); /* never a hidden name (P-05) */ const el = sc.startMin != null ? Math.max(0, S.clock.min - sc.startMin) : null;
    if (kind === 'scene') out.push(`SITUATION (one picture; trust it over older lines): here now: ${here.length ? here.join(', ') + ' and Yash' : 'nobody but Yash'} (anyone else arrives only if the page shows it)${(() => { const name = (h) => G.chars[h].role === 'antagonist' ? G.chars[h].knownAs : firstName(h); const due = arrivals(S).filter((h) => !G.romance.includes(h) || h !== (evById(sc.event) || {}).enters), go = leavers(S); return (go.length ? `; leaving during this turn, as the brief says: ${go.map(name).join(', ')}` : '') + (due.length ? `; due to arrive when the brief says (show them come in; they are not here yet): ${due.map(name).join(', ')}` : ''); })()}. Scene: ${scenePurpose(S, action)}${planNow(S) ? ` (this is the plan: ${planText(planNow(S))})` : ''}; ${el != null ? `began ${hm24(sc.startMin)}, ${el} min and ${(sc.turn || 0)} turns ago` : 'start not recorded'}.${nx ? ` Next: ${nx}; land this scene before it, or let Yash go to it.` : ''}${soFar(S)}`);
    else if (nx) out.push(`NEXT ON THE DAY: ${nx}.`); } /* r2.2.6 (Codex brief): who is here, what the scene is for, how long it has run and what comes next, in one place */
  if (kind === 'scene' && !S.lab) for (const id of sc.here.filter((h) => G.romance.includes(h))) { const nc = herNext(S, id); if (nc) out.push(nc); } /* r2.12.1 (owner 2026-11-30): her own next commitment */
  if (kind === 'scene' && !S.lab && S.clock.min >= 1350 && ((pinOf(sc.place) || {}).key || sc.place) !== ((pinOf(G.yashHome || 'PL-RES-304') || {}).key || 'PL-RES-304')) { const home = G.yashHome || 'PL-RES-304'; const rt = route(S, sc.place, home); out.push(`GETTING HOME (facts): ${trainsRun(S) ? `last train around ${hhmm(WD().lastTrain % 1440)}; the ride home is ${rt.mins || '?'} min, ¥${rt.yen || 0}` : 'the trains have stopped'}; a taxi is ¥${WD().taxi.toLocaleString('en')}; he has ¥${S.yash.purse.toLocaleString('en')}. An option may weigh this; never lecture about it.`); } /* r2.13.0: the real cost of staying late, as facts (resource friction) */
  const today = S.log.filter((e) => e.kind === 'status' && e.d == null && new RegExp('^Day ' + d + ' ').test(e.text || '')).map((e) => { const p = String(e.text).split('\n')[0].split('|'); return '- ' + (p[0] || '').replace(/^Day \d+ · [^·]+· /, '').replace(/\s*\(\w\)\s*$/, '').trim() + ', ' + (p[1] || '').trim(); });
  if (today.length && full) out.push('TODAY SO FAR (scenes already played today; carry on from them, never replay them): ' + today.join(' '));
  const met = G.romance.filter((id) => S.rel[id] && S.rel[id].met); const num = met.filter((id) => hasContact(S, id)).map(firstName), no = met.filter((id) => !hasContact(S, id) && !S.scene.here.includes(id)).map(firstName); /* r3.2.2: the women here get their phone line in NOW */
  if (met.length && full) out.push(`PHONE: Yash has numbers for ${['family', ...G.chat.allies.filter((a) => hasContact(S, a)).map(firstName), ...num].join(', ')}.${no.length ? ` He does NOT have ${no.join(' or ')}'s number: no text between them until they swap numbers on the page (then add @NUMBER id "the line that shows it").` : ''}`);
  const homes = keys(G.homes || {}).filter((c) => met.includes(G.homes[c])); const unk = homes.filter((c) => !homeKnown(S, c)).map((c) => firstName(G.homes[c])); if (unk.length && full) out.push(`HOMES: Yash does not know where ${unk.join(' or ')} live${unk.length > 1 ? '' : 's'}; he can be at her place only if she brings him there herself.`);
  return out.join('\n'); }
/* ---------- r3.4.0 the Director (DIRECTOR-PERFORMER.md §2): the page decides what the beat is for, what each person wants, how long it runs and
   whether she makes the move; the writer performs it. Building the prompt changes nothing: every pick is seeded (stable for the day or the turn). ---------- */
function facetOf(S, id) { const L = (G.facets || {})[id]; if (!L || !L.length || S.lab) return ''; return L[(hash(S.seed + '|' + id + '|facet') + S.clock.day * 3) % L.length]; } /* family and side cast: what is on their mind today */
function wantOf(S, id) { const W = (G.wants || {})[id]; if (!W || S.lab) return ''; const r = S.rel[id]; const L = W[r && r.bond >= 40 ? 1 : 0] || W[0]; return L[(hash(S.seed + '|' + id + '|want') + S.clock.day + (S.scene.n || 0)) % L.length]; } /* a woman: what she wants from him this scene */
function beatBudget(S, action) { const sc = S.scene; if (sc.held || sc.heat >= 1) return 0; const ev = sc.event ? evById(sc.event) : null; if (ev) return ev.turns || (ev.enters ? 7 : 6);
  const others = sc.here.filter((h) => h !== 'yash'); if (!others.length) return 3; return others.some((h) => G.romance.includes(h)) ? 6 : 4; } /* 0 = a charged scene: as long as both want it */
function herMove(S, id) { const sc = S.scene, r = S.rel[id]; if (S.lab || !r || !bondOn(S, id) || S.set.burn === 'Slow') return false;
  if (r.D < 2 || r.X >= 4 || r.status === 'closed' || drunk(S, id) || sc.closed[id] || ['no', 'notnow'].includes((sc.will || {})[id]) || minorNear(S)) return false;
  const t = sc.turn || 0; if (t === 0 && r.D < 3) return false; return (hash(S.seed + '|' + sc.n + '|' + id + '|move') + t) % (S.set.burn === 'Hot' ? 2 : 3) === 0; } /* her desire, her mood and the burn decide; the gate decides how far */
function callKin(S, action) { const last = (S.log.findLast((x) => x.prose && x.kind === 'scene') || {}).prose || ''; const t = [(action || {}).choice, (action || {}).typed, last].join(' '); const ids = keys(G.kin).filter((k) => G.kin[k].re.test(t)); return ids.length ? ids.slice(0, 2) : ['mummy']; }
/* r3.4.0 M3: rituals (what a scene with her is for, when her own day puts her here), noticing (one look, by her desire), situations (a small world happening), glimpses (seen, not met) */
function ritualOf(S, id) { const R = (G.rituals || {})[id]; if (!R || S.lab) return ''; const w = where(id, S.clock.day, S.clock.min, S, { noScene: true }) || {}; if (!w.desc || w.place !== S.scene.place) return ''; const hit = R.find((x) => x[0].test(w.desc)); if (!hit) return ''; const r = S.rel[id]; return (r && r.bond >= 40 && hit[2]) || hit[1]; }
function noticeOf(S, id, salt = '') { const H = (G.noticeHer || {})[id], r = S.rel[id]; if (!H || S.lab || !r || !r.met || !(r.D >= 1) || r.status === 'closed') return null; const k = Math.min(3, r.D) - 1, M = G.noticeMode[k]; const n = (S.scene.n || 0) + (salt === 'here' ? 0 : 1), b = hash(S.seed + '|' + id + '|notice');
  const isHers = (k2) => (b + k2) % 3 !== 2; let c = 0; for (let k2 = 0; k2 < n; k2++) if (isHers(k2) === isHers(n)) c++; /* each list keeps its own count */ const hers = isHers(n); const detail = hers ? H[(b + c) % H.length] : G.noticeHim[(b + c) % G.noticeHim.length]; return { tier: k + 1, detail, hers, mode: M[0][(b + n * 7) % M[0].length], reg: M[1] }; } /* cycled in order by scene, so a detail never repeats until the list has gone round */
function situationOf(S) { const sc = S.scene; if (S.lab || (sc.turn || 0) > 1 || sc.heat >= 2) return ''; const d = S.clock.day, m = S.clock.min, sl = slotOf(m), sky = skyNow(S, d, m) || '', out = (G.outdoor || []).includes(sc.place), woman = sc.here.some((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met);
  const ok = (G.situations || []).filter((x) => (!x.sky || x.sky.test(sky)) && (x.out == null || x.out === out) && (!x.woman || woman) && (!x.slots || x.slots.includes(sl)) && (!x.from || m % 1440 >= x.from || m >= 1440) && (!x.at || x.at.includes(sc.place)) && (!x.months || x.months.includes(dateOf(d).getUTCMonth())) && (!x.notHome || !/^PL-RES-/.test(sc.place)));
  if (!ok.length || hash(S.seed + '|sit|' + sc.n) % 100 >= 35) return ''; return ok[hash(S.seed + '|sitpick|' + sc.n) % ok.length].text; } /* about one scene in three where the world allows it; the same scene keeps it */
function glimpseOf(S) { const g = (G.glimpses || []).filter(([id, a, b]) => S.clock.day >= a && S.clock.day <= b && S.rel[id] && !S.rel[id].met); return g.length ? g[(hash(S.seed + '|glimpse') + S.clock.day) % g.length][3] : ''; }
function beatSection(S, kind, action) { if (kind !== 'scene' || S.lab) return ''; const sc = S.scene, out = [];
  const B = beatBudget(S, action), t = (sc.turn || 0) + 1, ev = sc.event ? evById(sc.event) : null;
  out.push(`Turn ${t}${B ? ' of about ' + B : ''}${ev ? ' (a story event: it closes where its brief says)' : ''}. One real beat per turn: reach the next moment that matters.` + (!B ? ' Charged: it runs as long as both want it and ends at its peak or when she stops.' : t >= B ? ' This is the last turn: land the scene\'s point and write @END scene.' : t === B - 1 ? ' Close it next turn.' : '') + ' When the point has landed, end it (@END scene) instead of following Yash somewhere new.');
  const who = sc.here.filter((h) => h !== 'yash' && G.chars[h] && G.chars[h].role !== 'minor' && G.chars[h].role !== 'antagonist');
  const others0 = sc.here.filter((h) => h !== 'yash').length > 1;
  const lines = who.map((h) => { const w = G.romance.includes(h) ? wantOf(S, h) : ''; const f = w ? '' : facetOf(S, h); const rit = w ? ritualOf(S, h) : ''; const r = S.rel[h] || {}; const nt = w && (!(sc.turn || 0) || (r.D >= 3 && sc.turn === 2 && sc.heat < 2)) ? noticeOf(S, h) : null; return w ? `- ${firstName(h)} wants ${w}.${rit ? ' What this time with her is: ' + rit + '.' : ''}${nt ? ` NOTICING (desire ${nt.tier}): ${nt.mode}; the detail: ${nt.detail}${nt.hers ? '' : ' (what she notices on him)'}; register: ${nt.reg}. A look, a thought or words only${others0 ? ', and nothing anyone else here can hear or see' : ''}.` : ''}` : f ? `- ${firstName(h)}: ${f}.` : ''; }).filter(Boolean);
  if (!who.length && familyNow(S, action)) for (const k of callKin(S, action)) { const f = facetOf(S, k); if (f) lines.push(`- ${G.kin[k].name} (on the call): ${f}.`); }
  if (lines.length) out.push('WANTS (each pushes for it in their own way; nobody announces it):\n' + lines.join('\n'));
  const others = sc.here.filter((h) => h !== 'yash').length > 1;
  { const ws = who.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (ws.length >= 2) out.push(`BETWEEN THEM: ${ws.map(firstName).join(' and ')} each notice how he is with the other: a tease, a competitive edge, a small claim on him; never cruelty, never a fight he has to referee.`); }
  { const sit = situationOf(S); if (sit) out.push(`HAPPENING (the page's; play it in): ${sit}.`); }
  for (const id of who.filter((h) => G.romance.includes(h) && herMove(S, h))) out.push(`${firstName(id)} MAKES THE MOVE this turn: ${G.initiative[id] || 'she starts it, in her own way'}. As far as her gate line opens${others ? '; others are here, so only what nobody else sees (a look, a whisper, a hidden touch)' : ''}; with nothing open yet: words, looks, closeness. Her wanting is plain on the page.`);
  return 'BEAT (the page\'s direction for this turn):\n' + out.join('\n'); }
/* r3.4.0 the engine's hub (DIRECTOR-PERFORMER.md §4): the free-time screen is assembled from facts with no model call, as a script the one parser reads.
   Options: live story hooks first, then where the women are (or a text), then everyday routines; nothing in it can be invented. */
function hubScript(S) { const sc = S.scene, d = S.clock.day, m = S.clock.min, sl = slotOf(m), lines = [], opts = []; const cap = (x) => String(x).charAt(0).toUpperCase() + String(x).slice(1);
  const pl = G.places[sc.place] || {}, pm = placeMood(sc.place, d, m);
  lines.push(`${cap(DOWF[dow(d)])} ${SLOTWORD[sl]}, ${pl.name || 'here'}.${pm ? ' ' + cap(pm.what) + '.' : ''}`);
  const sky = skyNow(S, d, m); if (sky) lines.push(`Outside: ${sky}.`);
  { const a = aheadToday(S); if (a) lines.push(a + '.'); } /* one owner for 'still ahead' (aheadToday) */
  for (const id of G.romance.filter((w) => S.rel[w].met && ageOn(w, d) !== ageOn(w, d - 1))) lines.push(`Today is ${firstName(id)}'s birthday.`);
  { const g = glimpseOf(S); if (g) lines.push(g); } /* r3.4.0 M3: a woman seen before she is met */
  for (const n of (S.today.notes || []).slice(-2)) lines.push(String(n).replace(/^📅\s*/, '')); /* the day's engine notes (classes, a skipped stretch), once, as narration */
  { const T = (G.hubThoughts || {})[sl] || []; if (T.length) lines.push(T[(hash(S.seed + '|hub') + d * 5 + S.log.length) % T.length]); }
  for (const e of dueEvents(S, sl).filter((x) => !x.force && !x.hub && x.hook).sort((a, b) => (b.pri || 0) - (a.pri || 0) || a.to - b.to).slice(0, 3)) opts.push(`[Story] ${cap(e.hook)} {ev:${e.id}}`);
  const reach = reachable(S); for (const r of reach.filter((x) => x.place && x.place !== sc.place && G.places[x.place]).slice(0, 2)) opts.push(`[Romance] Find ${firstName(r.id)} at ${shortOf(r.place)} {go:${r.place}}`);
  { const t = reach.filter((x) => !x.place && hasContact(S, x.id)).sort((a, b) => (S.rel[b.id].D || 0) - (S.rel[a.id].D || 0))[0]; if (t) opts.push(`[Text] Message ${firstName(t.id)} {phone:${t.id}}`); }
  const area = pl.area; for (const r of (G.hubRoutines || []).filter((x) => x.slots.includes(sl))) { if (opts.length >= 6) break; const go = r.go === 'here' ? sc.place : r.go; if (!G.places[go] || (r.near && area && (G.places[go].area !== area))) continue; if (r.go !== 'here' && go === sc.place) continue; opts.push(`${r.text} {go:${go}}`); }
  return `${lines.join('\n')}\n===\n@HEAT 0\n===\nMENU hub\n${opts.slice(0, 6).map((o, i) => `${i + 1}. ${o}`).join('\n')}`; }
function directorSection(S, kind) {
  if (S.lab) return ''; /* r2.6.1: story notes never steer the lab */
  const out = []; const sc = S.scene; const ev = sc.event ? evById(sc.event) : null;
  if (ev && (kind === 'scene' || kind === 'heatpass')) out.push(`EVENT ${ev.id} "${ev.title}"${sc.turn || (sc.moved || {}).placeSince != null ? ' (its opening has played: continue from WHERE THINGS STAND; never replay a beat the page already shows)' : ''}: ${ev.brief}${ev.never ? ' Never: ' + ev.never + '.' : ''}${(ev.moves || []).filter((c) => c !== sc.place).length ? ' This scene may move to ' + ev.moves.filter((c) => c !== sc.place).map((c) => (G.places[c] || {}).name + ' (' + c + ')').join(' or ') + ': when they get there, write @MOVE ' + ev.moves.filter((c) => c !== sc.place)[0] + ' on its own line at that point of the script; the place changes there.' : ''}`); /* r3.2.2: an event's own moves (data) */ /* r3.2.1 (day-1 trail): the brief is the whole scene's outline, sent every turn; after the opening it says so */
  if (ev && ev.quest && G.questOutcomes[ev.quest[0]] && ev.quest[1] === G.questOutcomes[ev.quest[0]].step - 1 && kind === 'scene') out.push('THE OUTCOME (fixed by the page; they choose their own words): ' + G.wakeWords[wakeOutcome(S)] + '. Nobody explains; at most one hard sentence each.'); /* r2.6.0 */
  if (ev && (kind === 'scene' || kind === 'heatpass')) {
    const brief = associationBrief(S, ev.id);
    if (brief) out.push('ASSOCIATION · established: ' + brief);
  }
  { const fx = fixedOutcome(S, ev); if (fx && (kind === 'scene' || kind === 'heatpass')) out.push('FIXED BY THE PAGE (write toward it; never contradict it): ' + fx); } /* r3.0.0 */
  if (ev && ev.interrupt && kind === 'scene') { const sn = startNote(S, ev); if (sn) out.push(sn); } /* r3.0.1 */
  if (ev && ev.recall && kind === 'scene') { const fx = fixedOutcome(S, evById(ev.recall)); if (fx) out.push('LAST NIGHT (fixed by the page): ' + fx); }
  if (ev && ev.epilogue && kind === 'scene') out.push('EPILOGUE facts (draw only on these; show them, never list them):\n- ' + epilogueFacts(S).join('\n- ') + '\nWrite the whole epilogue in this one turn, end it with @END scene, and write no options.');
  if (decisionsOf(S, ev) && !S.flags[decideFlag(ev)] && kind === 'scene') out.push('Show the decision facing Yash. The game provides the choices. Do not choose for him or end the scene yet.');
  if (ev && ev.fixedMenu && kind === 'scene' && sc.turn === 0) out.push('End this turn with MENU fork; the page supplies the four options, so write no options.');
  if (ev && ev.closesArc) out.push('This scene closes Arc A. After the decision is made and its first consequence lands, end the scene with @END scene.');
  const bd = G.romance.filter((id) => S.rel[id].met && ageOn(id, S.clock.day) !== ageOn(id, S.clock.day - 1)); if (bd.length && kind !== 'interlude') out.push('Today is ' + bd.map((id) => `${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}'s birthday (${ageOn(id, S.clock.day)})`).join(' and ') + ': a real fact of her day, whatever she makes of it.');
  if (S.flags.secondMarker && sc.here.includes('akari') && /ECON1/.test(sc.place) && kind === 'scene') out.push('Akari has set a second marker: Rika marks any of Yash\'s assessed work, on Akari\'s terms. If work is marked here, the page shows it plainly.');
  if (sc.lastOfDay && kind === 'scene') out.push('This is the day\'s last scene: when it closes write @END day.');
  return out.length ? 'DIRECTOR NOTES:\n' + out.join('\n') : '';
}
function promptResult(sections, cap, optional, metadata) {
  const trimmed = [];
  for (const label of optional) {
    if (tok(sections.join('\n\n')) <= cap) break;
    const at = sections.findIndex((part) => part.startsWith(label));
    if (at >= 0) { sections.splice(at, 1); trimmed.push(label); }
  }
  const prompt = sections.join('\n\n');
  return { ...metadata, prompt, tokens: tok(prompt), over: tok(prompt) > cap, trimmed, selected: sections.filter(Boolean).map((part) => part.split(/[:\n]/, 1)[0].slice(0, 45)) };
}
function montagePrompt(S, m, note) {
  const sec = [G.txt.role.replace('You write the next turn only.', 'Right now you write a short montage of days the player skipped, not a scene.'), G.txt.safety, G.txt.montage, G.txt.voiceMontage]; /* r3.2.2: its own voice (the scene VOICE said "mostly dialogue", the montage "no scene of dialogue") */
  sec.push(`DAYS: ${fmtDate(m.from)} to ${fmtDate(m.to)} 2026 (${m.to - m.from + 1} days), Arc ${S.arc}. ${G.cal.weather[dateOf(m.from).getUTCMonth() + 1] || ''} Voice: ${S.set.voice === '3p' ? 'close third person past' : 'second person present'}.`);
  sec.push('YASH: ' + G.chars.yash.card);
  const met = G.romance.filter((id) => S.rel[id].met);
  if (met.length) sec.push('PEOPLE IN HIS LIFE (their weeks go on without him; only what Yash could see or hear):\n' + met.map((id) => { const r = S.rel[id]; return `- ${G.chars[id].name}: trust: ${G.statWords.T[r.T]}; tension: ${G.statWords.X[r.X]}.`; }).join('\n'));
  const allowed = met.filter((id) => ledgerFor(S, id).length && S.rel[id].tier >= 1);
  sec.push('INTIMACY IN THESE DAYS: ' + (allowed.length ? 'may be mentioned briefly and offscreen, nothing new, only with: ' + allowed.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(', ') + '. With anyone else nothing romantic happens.' : 'none. Nothing romantic or sexual happens in these days.'));
  const FD = { study: () => 'evenings in the library stacks', meals: () => 'shifts at Tamayura for meals', cash: () => 'paid shifts at Tamayura', companion: (f) => `time with ${G.chars[f.who].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} (${{ T: 'something shared that builds trust', R: 'something she comes to respect in him', D: 'a charged moment that stays a moment' }[f.stat]})`, investigate: () => 'asking around about land registries; a lead to follow up', rest: () => 'sleep, and cooking at home', family: () => 'a long video call home' };
  sec.push('HIS FOCUS (show as lived moments, never as results): ' + (m.picks.length ? m.picks.map((f) => FD[f.k](f)).join('; ') : 'nothing in particular: classes, errands, the week') + '. Weekday mornings are classes.');
  const reg = m.msgs.map((x) => `${x.f}: "${x.t}"`); if (reg.length) sec.push('WHAT HAPPENED REGARDLESS (messages he got):\n' + reg.join('\n'));
  if (m.picks.some((f) => f.k === 'family')) sec.push('FAMILY: Papa says all is well a little too often; Diya notices things; Mummy asks about his plate.');
  sec.push(factsSection(S, true));
  const ch = S.chronicle.slice(-6); if (ch.length) sec.push('RECENT DAYS:\n' + ch.map((c) => `- D${c.d}: ${c.line}`).join('\n'));

  if (note) sec.push(note);
  sec.push('Write the MONTAGE now.');
  return promptResult(sec, BUDGET.montage, ['RECENT DAYS', 'VOICE', 'PEOPLE IN HIS LIFE'], { kind: 'montage', intimate: false, context: turnContext(S, 'montage') });
}
/* r3.3.1 (owner): the full SAFETY CORE (sexual rules) goes to the writer only when a romance woman is part of this turn: she is here, it is her own
   interlude, the Lab, a heat pass, or the story brings her in this turn (arrivals). Every other turn (Yash alone, family, friends, the hub, a world interlude) gets the short core. The code checks are the same either way. */
function safetyFor(S, kind, action) { return S.lab || kind === 'heatpass' || (kind === 'interlude' && !action.world) || [...S.scene.here, ...arrivals(S)].some((h) => G.romance.includes(h)) ? G.txt.safety : G.txt.safetyShort; }
function buildPrompt(S, kind, action = {}) {
  if (kind === 'hub') return { prompt: '', tokens: 0, kind: 'hub', local: true }; /* r3.4.0: the hub is the engine's own screen (hubScript), never a model call */
  if (kind === 'montage') return montagePrompt(S, action.plan, action.note);
  const context = turnContext(S, kind, action);
  const sc = S.scene; const women = context.cast.filter((h) => G.romance.includes(h) && S.rel[h].met);
  /* r3.3.1 (prompt rebuild; master design §0.2 "any charged story turn"): the intimate profile needs something beyond a kiss open AND a charged moment
     (the scene's heat, an act this scene, a charged move by the player, or the Lab), or explicit heat on the page. What is merely possible with her
     (her open families) stays in the gate packet, so she can still start it; a plain lunch with a close partner is not written as sex. */
  const charged = !!S.lab || sc.heat >= 1 || (sc.acts || []).length > 0 || inferHeat(context.intent.text || '') >= 1;
  const intimate = kind === 'heatpass' ? women.some((w) => visibleFams(S, w).length > 1 || sc.heat >= 2) : kind === 'scene' && women.some((w) => sc.heat >= 2 || (charged && visibleFams(S, w).length > 1));
  const k = kind === 'scene' || kind === 'heatpass' ? (intimate ? 'intimate' : 'scene') : kind;
  const heat = !S.lab && kind === 'scene' && intimate && !minorNear(S) && !(sc.violence || S.today.violence); /* r3.1.0 heat profile: any charged story turn (private, semi-public or shared), never with a child near or after violence */
  const sec = [];
  sec.push(G.txt.role); sec.push(safetyFor(S, kind, action));
  sec.push(kind === 'interlude' ? scriptFor(S, kind, action.who) + '\n' + (action.world ? G.txt.world : G.txt.interlude) : contractFor(S, kind, intimate));
  if (kind !== 'interlude') sec.push([G.txt.law, women.length ? G.txt.lawTouch : '', S.lab ? '' : G.txt.lawStory].filter(Boolean).join(' ')); /* r2.4.3: story-only rules stay out of the lab; r3.3.1: the touch rule where a woman is here */
  if (kind !== 'interlude' && kind !== 'heatpass') {
    sec.push('PLAYER ' + (context.intent.kind === 'typed' ? `typed: "${context.intent.text}" (only Yash speaks or acts for himself)` :
      'chose: ' + (context.intent.text || 'begin the scene')) + (action.note ? '\n' + action.note : ''));
  }
  const fam = familyNow(S, action);
  sec.push(frameSection(S, kind, action.who, fam) + (kind === 'interlude' ? '' : ' ' + visibleBrief(context, intimate)) +
    (kind === 'scene' && sc.turn === 0 ? aroundLine(S, intimate) : ''));
  sec.push(kind === 'interlude' ? G.txt.voiceInterlude : G.txt.voice + (intimate ? '\n' + G.txt.intim + '\n' + voiceNow(S, context.intent.text) + soundBank(S, women, context.intent.text) : '')); if (heat) sec.push(G.txt.storyHeat + (women.length >= 2 && groupOpen(S) ? '\n' + G.txt.groupPlay : '')); /* r3.2.1: the sound library for the acts in play; group play in a shared night */
  if (kind === 'interlude') { const id = action.who; sec.push('POV: ' + card(S, id, false)); }
  else {
    if (S.lab) sec.push(labSection(S)); /* r2.3.8 */
    sec.push('YASH: ' + (S.lab ? G.lab.yashWho : G.chars.yash.card) + lookOf(S, G.chars.yash) + (intimate ? ' DESIRE NOTES: ' + G.chars.yash.desire : ''));
    if (women.length) sec.push('WOMEN PRESENT (TODAY is her own state: shown, never announced' + (women.length >= 2 && !S.lab ? '; each woman knows only what her own card says: never what is in another\'s' : '') + '):\n' + women.slice(0, LAB_MAX).map((w) => (heat ? heatCard(S, w, women.length >= 3) : card(S, w, intimate, context.intent.text)) + (intimate && (S.lab || heat || sc.heat >= 2) && G.lab.voice[w] ? ' HER VOICE IN BED (canon): ' + G.lab.voice[w] + (() => { const u = voiceUsed(S, w); return u.length ? ' Said last turn (reach for others now): ' + u.join(', ') + '.' : ''; })() : '')).join('\n')); /* r2.3.8: the lab adds each woman's canon lexicon; r2.3.18 (owner: the lab's upgrades are for the story too): the story adds it once a scene is charged */
    if (women.length >= 2) { const pairs = []; for (let i = 0; i < women.length; i++) for (let j = i + 1; j < women.length; j++) { const a2 = women[i], b2 = women[j]; const k = S.bond[a2 + '|' + b2] != null ? a2 + '|' + b2 : b2 + '|' + a2; const tag = (S.lab ? G.lab.web[k] : (G.pairs[k] || [])[1]) || ''; /* r2.3.8: the lab's relationships web */ pairs.push(`${G.chars[a2].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} & ${G.chars[b2].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}: bond ${['unmet', 'acquainted', 'friendly or respectful rivals', 'close confidants', 'intimate allies', 'chosen family'][S.bond[k] || 0]}${tag ? ' (' + tag + ')' : ''}, pair tension ${S.pairX[k] || 0}/5`); } sec.push(`BETWEEN THE WOMEN (they speak to each other, not only to him${groupOpen(S) ? '' : '; no group scenes yet'}):\n` + pairs.join('\n')); }
    const npcs = sc.here.filter((h) => h !== 'yash' && !G.romance.includes(h) && G.chars[h] && G.chars[h].role !== 'minor'); /* r3.1.0: Yash has his own section (he was listed twice) */ const due = kind === 'scene' ? arrivals(S).filter((h) => !G.romance.includes(h) && G.chars[h].role !== 'minor') : []; if (npcs.length || due.length) sec.push('OTHERS PRESENT:\n' + [...npcs.map((n) => npcLine(S, n)), ...due.map((n) => npcLine(S, n) + ' (not here yet: arrives as the brief says)')].join('\n')); /* r3.2.1: an expected arrival has his card ready */
    const gp = gatePacket(S, context); if (gp) sec.push(gp);
    if (intimate) { const fams = [...new Set(context.people.flatMap((p) => context.paused.length ? [] : p.eligible).map((f) => f.replace('*', '')))]; const pal = paletteText(S, fams, context.intent.text); if (pal) sec.push(pal); } /* r3.2.1: every open family is named; the ones in play in full */
  }
  if (kind !== 'interlude' && !S.lab) { const pp = peopleSection(S, sc.here, fam); if (pp) sec.push(pp); }
  if (!S.lab) sec.push(kind === 'interlude' ? povFacts(S, action.who) : factsSection(S, fam)); /* r2.3.11b: the lab has no family, purse or clues to tell */
  if (kind === 'scene') { const hb = habits(S, women.slice(0, LAB_MAX)); if (hb) sec.push(hb); } /* r2.4.2: habits read from the page itself, across scenes (and earlier lab scenes on this device) */
  if (kind === 'scene') { const cs = continuitySection(S, kind, action, heat); if (cs) sec.push(cs); }
  { const bt = beatSection(S, kind, action); if (bt) sec.push(bt); } /* r3.4.0: the Director's beat (replaces PACE and REST THESE) */
  const dir = directorSection(S, kind); if (dir) sec.push(dir);
  const mem = S.lab ? '' : memorySection(S, kind === 'interlude' ? [action.who] : ['yash', ...sc.here], kind, [action && (action.choice || action.typed), sc.event && (evById(sc.event) || {}).title].filter(Boolean).join(' ')); if (mem) sec.push('MEMORY (facts the page kept; never contradict; [known to: …] lists everyone who knows a fact; nobody else may know or refer to it unless the page shows them finding out):\n' + mem);
  if (kind !== 'interlude' && S.scene.state && S.scene.turn) sec.push('WHERE THINGS STAND (your own note from last turn; keep it true unless this turn changes it): ' + S.scene.state);
  if (context.prior) { const lim = 2400, ls = context.prior.split('\n'); let out = []; for (let i = ls.length - 1, n = 0; i >= 0 && n + ls[i].length < lim; i--) { out.unshift(ls[i]); n += ls[i].length + 1; } sec.push('LAST TURN (continue from here, no recap):\n' + (kind === 'heatpass' ? context.prior : out.join('\n'))); } /* r2.6.2: whole lines, never cut mid-word, and more of the turn */ /* r2.2.6: the SITUATION line carries the frame, so the tail is a little shorter */
  if (kind === 'heatpass') sec.push('HEAT PASS: rewrite the LAST TURN fuller and more vivid with exactly the same events, same acts, same outcome. Repeat the same machine lines; no new act, no stat moves, same menu.');
  else if (kind === 'interlude' && action.world) sec.push(`Write ◇ INTERLUDE for ${G.chars[action.who].name}: ${(G.worldAbout || {})[action.about || action.who] || 'something in her own life Yash did not see'}; ends on an image.`);
  else if (kind === 'interlude') sec.push(`Write ◇ INTERLUDE for ${G.chars[action.who].name}: a few minutes of her own day (someone she's with, something she's doing), and what she makes of Yash so far, in her own words and thoughts; end on a small action.`);
  if (kind === 'scene') { const tt = thisTurn(S, women, intimate, heat); if (tt) sec.push(tt); } /* r2.12.0 (O1): the turn's few musts, last, where a quick model reads them best */
  return promptResult(sec, BUDGET[k] || 8000, [],
    { kind: k, intimate, context });
}

