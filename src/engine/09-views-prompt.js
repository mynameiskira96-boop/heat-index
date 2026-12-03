/* ---------- derived views (zero-call) ---------- */
function statusLine(S) {
  const sc = S.scene; const d = S.clock.day; const startSlot = slotOf(sc.startMin), endSlot = slotOf(S.clock.min);
  const head = `Day ${d} · ${fmtDate(d)} · ${hhmm(S.clock.min)} (${startSlot === endSlot ? endSlot : startSlot + '→' + endSlot}) | ${G.places[sc.place] ? G.places[sc.place].name : sc.place} | Scene ${sc.n} · Turn ${sc.turn} | Held: ${sc.held ? 'yes' : 'no'}`;
  const mv = sc.moves.length ? sc.moves.join(' · ') : '(no movement)';
  const extra = [...sc.stars, ...sc.qsteps].join(' · ');
  const p = S.plans[0]; const tail = `Purse ¥${S.yash.purse.toLocaleString('en-US')} · Standing ${S.yash.standing} · Exposure ${S.yash.exposure}${sc.acts.length ? ` | Card: ${sc.card || '—'} | Place: ${sc.place}` : ''}${p ? ` | Plans: ${fmtDate(p.day)} ${p.slot}, ${p.what}` : ''}`;
  return [head, mv, extra, tail].filter(Boolean).join('\n');
}
function readRoom(S) {
  const out = []; for (const id of S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h].met)) { const r = S.rel[id], c = G.chars[id]; const bits = [G.room.T[r.T], G.room.D[r.D]]; if (r.X) bits.push(G.room.X[r.X]); if (r.fear === 'touched') bits.push(c.fear.tell); if (S.yash.apt.heart >= 2) bits.push(r.D >= 3 ? 'she has decided something about tonight and hasn\'t told you' : r.X >= 2 ? 'whatever she\'s angry about, it isn\'t only you' : 'she is more tired than she lets on'); if (S.scene.closed[id]) bits.push('tonight that door is shut'); out.push({ name: c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], lines: bits.filter(Boolean).slice(0, 4) }); }
  return out;
}
function journal(S) {
  const quests = keys(S.quests).map((q) => ({ id: q, line: (G.quests[q] || [])[S.quests[q] - 1] || '' }));
  const clues = S.clues.map((c) => G.clues[c] ? G.clues[c].plain : '').filter(Boolean);
  const dates = G.fixedPoints.filter(([, d, v]) => v === 'P' && d >= S.clock.day).map(([id, d, , t]) => `${fmtDate(d)}: ${t}`);
  return { quests, clues, plans: S.plans.map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`), dates };
}
function audit(S) {
  const a = []; const l3 = S.last3; if (l3.length >= 2 && l3[0].place === l3[1].place) a.push('Last two intimate scenes used the same place.'); if (l3.length >= 2 && l3[0].card === l3[1].card) a.push('Same appetite card twice running.');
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
  const opts = P.menu.opts.map((o, i) => Object.assign({ k: String(i + 1), text: o.text.replace(/^\[(\w+)\]\s*/, '[$1] '), go: o.go, ev: o.ev, tag: o.tag }, o.react && !(S.scene.heat >= 2) ? { react: o.react } : {}));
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
const BUDGET = { hub: 5400, scene: 8250, intimate: 10500, interlude: 4350, montage: 4950 }; /* r3.2.1: intimate 9350 → 10500 (the full palette, her kink ladder and the sound library; owner 2026-12-03: comprehensive) */
function boundsText(S, id) { const b = S.bounds[id] || []; const st = b.filter((x) => /^STOP:/.test(x)).map((x) => x.slice(5).trim().slice(0, 40)); return [...st.map((x) => 'STOP: ' + x), ...b.filter((x) => !/^STOP:/.test(x)).slice(-6).map((x) => x.slice(0, 140))].join('; '); } /* r2.2.1 (N-10): every stop signal, each short */ /* r2.1.6 (PERF-2): every stop word, the latest six others */
function todayLine(S, id) { const d = todayOf(S, id); const tr = !S.lab && G.romance.includes(id) ? dayTrail(S, id) : []; const en = !S.lab && S.scene.open && (S.today.ended || {})[id]; return (d ? ` TODAY: ${d}.` : '') + (tr.length ? ` Her day so far (her own life; it comes up only if it fits): ${tr.join('; ')}.` : '') + (en === 'stop' ? ' Earlier today with Yash she said stop: it still sits with her; nothing physical unless she brings it back herself.' : en === 'intimate' ? ' Earlier today they were intimate: it is still with both of them.' : ''); } /* r2.11 */ /* r2.4.2: what TODAY means is said once, in VOICE */
function inPlay(S, fams, said) { /* r3.2.1: the open families this turn is about: named in the player's move; else the scene's last two; on the first turn the start of it */
  const sc = S.scene, t = String(said || '').toLowerCase(), open = new Set(fams); let out = fams.filter((f) => G.palMatch[f] && G.palMatch[f].test(t));
  if (!out.length) out = (sc.acts || []).filter((f) => open.has(f)).slice(-2); if (!sc.turn) out = [...new Set([...out, ...['kiss', 'A'].filter((f) => open.has(f))])];
  return G.palOrder.filter((f) => out.includes(f)); }
function nextUp(S, fams, n) { const open = new Set(fams); return G.labNext.filter((f) => open.has(f) && !(S.scene.acts || []).includes(f)).slice(0, n); } /* the THIS TURN "not yet tonight" families */
function paletteText(S, fams, said) { if (!fams.length) return ''; const play = inPlay(S, fams, said); const full = play.length ? play : nextUp(S, fams, 1); /* the next family gets its full line only when nothing else is in play */
  const rest = G.palOrder.filter((f) => fams.includes(f) && !full.includes(f) && G.paletteKey[f]);
  return 'PALETTE (all of it wanted; never a checklist): ' + G.palOrder.filter((f) => full.includes(f)).map((f) => G.palette[f]).filter(Boolean).join(' ') + (rest.length ? '\nALSO OPEN (just as wanted; go there when she or the player does): ' + rest.map((f) => f + ' ' + G.paletteKey[f]).join('; ') + '.' : ''); }
function kinkLine(S, id, short, said) { /* r3.2.1: her own ladder, mild to extreme, only the rungs open to her now (the gate decides; the Lab opens all); in a group of three or more, the rungs this turn is about and her next two not yet played */
  const k = (G.kinks || {})[id]; if (!k) return ''; const open = [...new Set(visibleFams(S, id).map((f) => f.replace('*', '')))]; let fams = G.palOrder.filter((f) => k[f] && open.includes(f));
  if (short) { const play = inPlay(S, open, said); const next = fams.filter((f) => !play.includes(f) && !(S.scene.acts || []).includes(f)).slice(0, 2); fams = fams.filter((f) => play.includes(f) || next.includes(f)); }
  return ` HER KINKS (mild to extreme; she starts these herself): ${k.core}${fams.length ? ' ' + fams.map((f) => f + ': ' + k[f]).join('; ') + '.' : ''}`; }
function card(S, id, intimate, intent = '') { const c = G.chars[id]; const r = S.rel[id];
  if (S.lab && G.lab.who[id]) { let t = `${c.name} (${ageOn(id, S.clock.day)}): ${G.lab.who[id].replace(/\(\s*["“][^)]+\)/g, '')} Look: ${c.look}${r ? ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}.${intent && S.scene.closed[id] ? ' Show how she turns it aside, fresh, in her own voice.' : ''}${S.bounds[id] ? ' Boundaries she stated: ' + boundsText(S, id) + '.' : ''}` : ''}${todayLine(S, id)}`; if (intimate) t += ` DESIRE NOTES: ${c.desire} Appetite fit: ${c.appetite.join(', ')}.` + kinkLine(S, id, (S.lab && S.lab.women.length >= 3), intent); return t; } /* r2.3.11b: the lab card: who she is, no story threads */
  let s = `${c.name} (${ageOn(id, S.clock.day)}): ${c.card}${c.core ? ' ' + c.core : ''} Look: ${c.look}`; /* r2.5.1: her nature and range come from the same master card the lab reads */
  if (r) { s += ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}. Fear (${r.fear}): ${c.fear.text}; answered only by an action: ${c.fear.answer}.${intent && S.scene.closed[id] ? ' Show how she turns it aside, fresh, in her own voice.' : ''} Sharing stance: ${G.stances[r.stance]}. Cover: ${c.cover ? r.cover : '-'}. ${(() => { const th = keys(S.quests).filter((q) => q.startsWith('Q-' + id.toUpperCase() + '-') && S.quests[q] > 0).map((q) => (G.quests[q] || [])[S.quests[q] - 1]).filter(Boolean); return th.length ? 'Where her own story stands (shown on the page so far): ' + th.join(' / ') + '. ' : ''; })()}${S.bounds[id] ? 'Boundaries she stated: ' + boundsText(S, id) + '.' : ''}${(() => { const gl = growthLines(S, id); return gl.length ? ' LATELY in her own life (show it in what she does, not by announcing it): ' + gl.join('; ') + '.' : ''; })()}${todayLine(S, id)}`; if (intimate) s += ` DESIRE NOTES: ${c.desire} Appetite fit: ${c.appetite.join(', ')}.` + kinkLine(S, id, false, intent); }
  return s; }
function heatCard(S, id, short) { /* r3.1.0 heat profile: her card for a charged turn: who she is in one line, how she is with him now, her bounds, her desire notes and what they have shared; history, fears and errands wait */
  const c = G.chars[id], r = S.rel[id]; const first = String(c.card || '').split(/(?<=[.;])\s/)[0]; const done = [...new Set(ledgerFor(S, id).map((l) => (G.fam[l.fam] || {}).name).filter(Boolean))];
  return `${c.name} (${ageOn(id, S.clock.day)}): ${first}${short ? '' : (c.core ? ' ' + c.core : '') + ' Look: ' + c.look}${r ? ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}.` : ''}${S.bounds[id] ? ' Boundaries she stated: ' + boundsText(S, id) + '.' : ''}${short ? '' : todayLine(S, id)} DESIRE NOTES: ${c.desire} Appetite fit: ${c.appetite.join(', ')}.${kinkLine(S, id, short)}${done.length ? ' Shared with him before: ' + done.join(', ') + '.' : ''}`; }
function sexOf(id) { return (G.chars[id] || {}).of || /^(kapoors|vermas)$/.test(id) ? '' : G.male.includes(id) ? ', man' : ', woman'; } /* r2.8.4: the writer was never told who is a man (Tanabe became "she"; owner trail day 2) */
function npcLine(S, id) { const c = G.chars[id]; if (c.role === 'antagonist') return `- ${c.knownAs} (unnamed to Yash): ${c.card}`; const a = ageOn(id, S.clock.day); const rid = c.of || id; const life = lifeOf(S, id); return `- ${c.name}${a != null ? ' (' + a + sexOf(id) + ')' : ''}: ${c.card}${S.rap[rid] != null ? ` Rapport ${['none', 'warming', 'friendly, volunteers help', 'would risk something'][S.rap[rid]]}.` : ''}${life && /* r2.8.4: said once, on the scene's first turn; resent every turn it became a tic (Hiro rehearsed in 15 lines of day 2) */ !(S.scene.turn > 0) ? ' Lately: ' + life + '.' : ''}${(S.growth || {})[rid] && S.growth[rid].length ? ' Changing: ' + growthLines(S, rid).join('; ') + '.' : ''}`; }
function lifeOf(S, id) { const L = (G.sideLife || {})[id]; if (!L || (G.lifeUntil[id] && S.clock.day >= G.lifeUntil[id])) return ''; let t = ''; for (const [d, x] of L) if (S.clock.day >= d) t = x; return t; } // r2.0.10: the side cast's own small running lives (creative guidance)
function regularsNow(S, code) { return occupants(S, code).filter((x) => !x.woman).map((x) => [x.id, x.desc]); } /* r2.9: who is around in the background (side cast and props), from occupants() */
function aroundLine(S, intimate) { const sc = S.scene; const p = G.places[sc.place] || {}; if ((sc.turn && (sc.moved || {}).at !== sc.turn) || intimate || sc.heat >= 1 || sc.held || p.privacy === 'P1' || p.privacy === 'P2') return '';
  const R = regularsNow(S, sc.place); if (!R.length) return '';
  return ' AROUND (in the background, not part of this scene; they never speak): ' + R.slice(0, 2).map(([id, where], i) => { const l = i === 0 ? lifeOf(S, id) : ''; return `${G.props[id] ? G.props[id].name : G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} ${where}${l ? ' (' + l + ')' : ''}`; }).join('; ') + '.'; }
function memorySection(S, presentIds, kind, query) {
  const who = new Set(presentIds); const open0 = S.mem.filter((m) => m.thread === 'open' && m.who.some((w) => who.has(w))); const open = open0.length > 8 ? [...open0.slice(0, 4), ...open0.slice(-4)] : open0; /* r2.0.16 (A-13 notebook start): the oldest open promises stay in view, not only the newest */
  const known = laneMem(S.mem.filter((m) => m.thread !== 'open' && m.who.some((w) => who.has(w) && w !== 'yash')), presentIds, query, 12); /* r2.2 (A-13): promises, concerns and firsts stay beside the newest */
  const recent = S.mem.filter((m) => m.who.includes(kind === 'interlude' ? presentIds[0] : 'yash')).slice(-8);
  const seen = new Set(); const fmt = (m) => { if (seen.has(m.id)) return null; seen.add(m.id); return `- D${m.d}: ${m.text}${m.who.length < 6 ? ' [known to: ' + m.who.join(', ') + ']' : ''}`; };
  const parts = [];
  if (kind !== 'interlude' && S.arcSummary && keys(S.arcSummary).length) parts.push('Earlier arcs: ' + keys(S.arcSummary).map((k) => `Arc ${k}: ${S.arcSummary[k]}`).join(' '));
  const ch = kind === 'interlude' ? [] : S.chronicle.slice(-6); /* r2.2 (RG-4): Yash's diary is not her knowledge */ if (ch.length) parts.push('Recent days (Yash\'s own diary; the others know only the days they were part of or were told about):\n' + ch.map((c) => `- D${c.d}${c.who && c.who.length ? ' (with ' + c.who.map(firstName).join(', ') + ')' : ''}: ${c.line}`).join('\n'));
  const o = open.map((m) => { const x = fmt(m); return x && x.replace(/^- /, `- [${m.id}] `); }).filter(Boolean), k = known.map(fmt).filter(Boolean), r = recent.map(fmt).filter(Boolean);
  const firsts = presentIds.filter((id) => G.romance.includes(id) && S.rel[id] && S.rel[id].met).map((id) => { const seen = new Set(); const fs = ledgerFor(S, id).filter((l) => !seen.has(l.fam) && seen.add(l.fam)).map((l) => `${l.fam === 'kiss' ? 'first kiss' : 'first ' + ((G.fam[l.fam] || {}).name || l.fam).split(/[,/]/)[0].trim()} D${l.d}${l.place && G.places[l.place] ? ' (' + G.places[l.place].name + ')' : ''}`); return fs.length ? `${firstName(id)}: ${fs.join(', ')}` : ''; }).filter(Boolean); if (firsts.length) parts.push('Firsts (never contradict): ' + firsts.join('; '));
  if (o.length) parts.push('Open threads' + (open0.length > 8 ? ` (${open0.length}; oldest and newest shown)` : '') + ' (when one is settled on the page: @MEM thread=close:ID "how it settled"):\n' + o.join('\n')); if (k.length) parts.push('What people present know:\n' + k.join('\n')); if (r.length) parts.push('Recent (Yash\'s memory; anyone else knows a fact only if [known to] names them):\n' + r.join('\n'));
  { const aw = awareLines(S, presentIds.filter((x) => x !== 'yash'), kind === 'interlude' ? presentIds[0] : null); { const nk = nickLines(S, presentIds); if (nk.length) parts.push('NICKNAMES:\n' + nk.map((x) => '- ' + x).join('\n')); } if (aw.length) parts.push('WHO KNOWS ABOUT WHOM (exact; anyone not listed as knowing does not know; nobody acts on more):\n' + aw.map((x) => '- ' + x).join('\n')); } /* r2.2: the knowledge registry */
  return parts.join('\n');
}
function peopleSection(S, ids) {
  const last = (S.log.findLast((x) => x.prose && x.kind !== 'interlude') || {}).prose || ''; const here = new Set(ids); const ppl = personAges(S);
  const named = Object.keys(G.chars).filter((id) => !here.has(id) && id !== 'yash' && id !== 'vermas' && G.chars[id].role !== 'antagonist' && G.chars[id].role !== 'minor' && ageOn(id, S.clock.day) != null && (last.includes('{' + id + '}') || (ppl[id] && ppl[id].re.test(last)))).slice(0, 8);
  const ex = Object.values(G.extras).filter((x) => !x.of && new RegExp('\\b' + x.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] + '\\b').test(last + ' ' + ids.map((i) => (G.chars[i] || {}).card || '').join(' ')));
  return 'PEOPLE (canon facts for you; never change an age, job or relationship, never make anyone younger, and never recite ages in the prose): Yash ' + ageOn('yash', S.clock.day) + '. His family, all adults: ' + Object.values(G.kin).map((k) => `${k.full} ${k.age}, ${k.role}`).join('; ') + '.' + (named.length ? ' Also mentioned: ' + named.map((id) => `${G.chars[id].name} ${ageOn(id, S.clock.day)}`).join('; ') + '.' : '') + (ex.length ? ' ' + ex.map((x) => `${x.name} ${x.age}, ${x.role}`).join('; ') + '.' : '');
}
function phoneSection(S) { // r2.0.3 (B2): texts known to people present vs Yash's private phone
  const here = S.scene.here; const all = textsFor(S, 1); const nm = (tid) => tid === G.chat.family ? 'family' : G.chars[tid].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; const line = (x) => `${x.f === 'yash' ? 'Yash to ' + nm(x.tid) : x.who}: "${x.t.slice(0, 160)}"`;
  const shared = all.filter((x) => here.includes(x.tid) || here.some((h) => (x.aud || []).includes(h))).slice(-5);
  const priv = all.filter((x) => !shared.includes(x)).slice(-3);
  const out = []; if (shared.length) out.push('TEXTS the people present also know (only the named people): ' + shared.map((x) =>
    line(x) + ' [known to: ' + [...new Set(['yash', x.tid, ...(x.aud || [])])].join(', ') + ']').join(' · '));
  if (priv.length) out.push("YASH'S PRIVATE PHONE (only Yash knows these; nobody present may know, quote or hint at them unless he shows or tells them on the page; to show, use the @SHOW tag with the exact action): " + priv.map((x) => `[${nm(x.tid)} chat] ` + line(x)).join(' · '));
  return out.join('\n'); }
function factsSection(S) {
  const clues = S.clues.map((c) => G.clues[c] ? G.clues[c].plain : c).join(' ');
  const plans = S.plans.map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`).join('; ');
  const msgs = phoneSection(S);
  const pr = persona(S); return `FACTS:${pr.length ? ' Yash comes across as (from the player\'s choices; people react to it): ' + pr.join(', ') + '.' : ''} Clues Yash has seen: ${clues || 'none'}. Plans: ${plans || 'none'}. Yash: purse ¥${S.yash.purse}, standing ${S.yash.standing}/5, aptitudes heart ${S.yash.apt.heart}, wit ${S.yash.apt.wit}, hands ${S.yash.apt.hands}, nerve ${S.yash.apt.nerve} (an option tagged with an aptitude guarantees a competent attempt, never an outcome; extra routes at 2+).${S.lab ? '' : ((c) => c ? ' Right now Yash is ' + c + '; it shows a little, never the subject.' : '')([energyOf(S) < WD().learnFrom ? 'worn out' : '', hungry(S) ? 'hungry' : ''].filter(Boolean).join(' and '))}${msgs ? '\n' + msgs : ''}`;
}
const LAB_DROP = /^@(MOVE|TB|RAP|STANDING|APT|EXPOSURE|BOND|PX|STANCE|FEAR|GROW|LEARNS|UNPLAN|PROP|CLUE|QUEST|PLAN|MSG|SENT|SHOW|SPEND|WORK|MEM|KNOW|TIER|COVER|KEY|VIOLENCE|CHRONICLE)\b/;
function labContract(S, t) { /* r2.3.19 (owner, lab rejections): the lab writer gets only what a lab scene can use: no phone, family, money, clues, quests, plans, memory or stats tags, no hubs */
  const ids = ['yash', ...S.lab.women, 'npc'].join(', ');
  return t.split('\n').filter((l) => !/^- Phone text:/.test(l)).map((l) => {
    if (/^- Speech:/.test(l)) return l.replace(/ Ids: [^.]*\./, ' Ids: ' + ids + ' (npc for anyone else).').replace(/ Ids: [^\n]*?family on a call[^.]*\./, '');
    if (/^@/.test(l)) return l.split(/  +/).filter((x) => !LAB_DROP.test(x)).join('  ');
    return l.replace(/; \[Text\] texting someone\./, '.').replace(PREVIEW, ''); /* r2.4.2: no "harmless next line" previews in the lab: they pulled every option toward small talk */
  }).filter((l) => l.trim()).join('\n'); }
const PREVIEW = / Under each fork or beat option[^;]*; the next turn continues from them\./;
function turnContract(t, kind, intimate, lab) { /* r3.1.1 (lean audit A2/A3/B1): each turn gets only the contract lines that can apply to it. Hubs: the preview rule says "not in hubs". Scenes (story and Lab): no hub-only text, and @CLOCK is never applied in a scene. Intimate turns: the preview rule says "not in intimate turns". Story: @TIME is explained in NOW. */
  if (kind === 'hub') return t.replace(PREVIEW, '');
  t = t.replace('  @CLOCK HH:MM skip (hubs only, for a jump shown in the prose)', '').replace(/,? or "MENU hub" \(4–6\)/, '').replace(' In hubs append {go:PLACE-CODE} or {ev:EVENT-ID} to each option; in a scene, an option', ' An option').replace(/,? not in hubs/, '');
  if (intimate) t = t.replace(PREVIEW, '');
  if (!lab) t = t.replace('@TIME n (scenes: minutes this turn took)', '@TIME n');
  return t; }
function contractFor(S, kind) {
  if (kind === 'scene' && S.scene.event === G.association.supper) {
    const speakers = ['yash', ...S.scene.here].join(', ');
    return `REPLY: Write the supper discussion one beat per line. Format speech as {id} "words" on its own line. Use these speaker IDs: ${speakers}. Include at least one neighbor speaking. Follow the prose with ===, @HEAT 0, ===, and MENU open each on its own line. Keep the room and time. End on what someone asks or considers. The game supplies the choices and records the decision in the next beat. Do not write that anything was signed or posted, that the list changed hands, or that anybody made a new commitment.`;
  }
  const w = S.scene.here.filter((h) => G.romance.includes(h)); const wm = w.filter((h) => S.rel[h] && S.rel[h].met); const intimOK = kind !== 'hub' && wm.length && !minorNear(S) && !S.scene.here.some((h) => G.chars[h] && G.chars[h].role === 'minor');
  const ids = [...new Set(['yash', ...S.scene.here, ...regularsNow(S, S.scene.place).map((r) => r[0]), ...G.romance.filter((h) => S.rel[h].met), ...G.chat.allies])].filter((id) => G.chars[id] && G.chars[id].role !== 'minor' && G.chars[id].role !== 'antagonist'); /* r2.0.16 (B-L4): ids of people who can appear here, not the whole cast */
  return G.txt.contract.replace('{IDS}', ids.join(', ')).replace('{INTIM}', intimOK ? G.txt.intimTags : '')
    .replace('{GROW}', wm.length || kind === 'interlude' ? '@GROW id goal|habit|opinion|progress|toward "the change, in her words or action" (her own life moves on; rare)  ' : '').replace('{AWARE}', G.romance.some((x) => romExists(S, x)) || S.scene.here.includes('saki') ? '@LEARNS id rom:woman|saki-knee told|lied|hide "Yash\'s own words as written" (hide = he asks them to keep it quiet)\n' : '')

    .replace('{PLACETAGS}', () => { const p = G.places[S.scene.place] || {}; return (p.privacy === 'P3' && w.length ? '  @RISK id "her words" (she proposes this exposed place)' : wm.some((h) => lastPlaceOut(S, h)) ? '  @RISK id "her words" (she proposes their last place again)' : '') + (p.key && w.length ? '  @KEY ' + p.key + ' ' + S.scene.place + ' "her words" (' + firstName(p.key) + '\'s say-so)' : ''); }); } /* r2.0.15: rare tags only where they can apply */
function povFrame(S, who) { const d = S.clock.day, m = S.clock.min; return `NOW: Day ${d}, ${fmtDate(d)} 2026, ${hm24(m)} (${slotOf(m)} slot), Arc ${S.arc}. ${G.cal.weather[dateOf(d).getUTCMonth() + 1] || ''}. Tokyo sky right now: ${skyNow(S, d, m)} (rain only when the sky says so). This is ${firstName(who)}'s own time: she is not where Yash is; place her where her own day puts her. Length: 10–16 script lines. Voice: close third person past, her point of view.`; } /* r2.2.6 (Codex E-01, H-04): an interlude gets her frame, not Yash's place, voice or scene length */
function povFacts(S, who) { const th = threadsOf(S)[who]; const tx = th ? th.m.filter((x) => x.f !== 'sys').slice(-4).map((x) => `${x.f === 'yash' ? 'Yash' : firstName(who)}: "${String(x.t).slice(0, 140)}"`) : []; const pl = S.plans.filter((p) => p.who === who).map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`); return `FACTS (hers only; Yash's other texts and errands are not hers to know): Plans with Yash: ${pl.join('; ') || 'none'}.${tx.length ? ' Her last texts with Yash: ' + tx.join(' · ') : ''}`; }
function frameSection(S, kind, who) { if (kind === 'interlude' && who) return povFrame(S, who); const d = S.clock.day, m = S.clock.min; const p = G.places[S.scene.place] || {}; const cues = constraintCues(S);
  return `NOW: ${S.lab ? '' : 'Day ' + d + ', '}${fmtDate(d)} 2026, ${hm24(m)}${S.lab ? '' : ' (' + slotOf(m) + ' slot), Arc ' + S.arc}. Place: ${p.name || S.scene.place}${(() => { const md = placeMood(S.scene.place, d, m); return md ? ' [' + md.level + ': ' + md.what + ']' : ''; })()}${happeningsOn(S, d, S.scene.place).map((h) => ' (today: ' + h.label + ')').join('')}${p.texture && !p.privateRoom && (!S.scene.turn || (S.scene.moved || {}).at === S.scene.turn) ? ' (' + p.texture + ')' : ''}. ${G.cal.weather[dateOf(d).getUTCMonth() + 1] ? G.cal.weather[dateOf(d).getUTCMonth() + 1] + '. ' : ''}Sky right now: ${skyNow(S, d, m)} (rain only when the sky says so). ${S.lab ? '' : 'Jaipur (family): ' + hm24(m - 210 < 0 ? m + 1230 : m - 210) + '. '}${S.lab ? 'Stay in this place unless the player moves; about ' + G.cal.turnMin + ' minutes a turn.' : 'Time: end the machine lines with @TIME <minutes this turn took> (a quick exchange 2–6, a real talk 8–15, a walk, wait or errand 15–30); the page moves the clock. Nearby place codes: '}${S.lab ? '' : keys(G.places).filter((c) => (G.places[c].area === p.area || G.places[c].area === 'any') && c !== S.scene.place && placeOpen(c, d, m) && !G.places[c].key && (!G.places[c].privacy || G.places[c].privacy === 'P3' || c === G.cal.home)).slice(0, 16).join(', ') || 'none'}${S.lab ? '' : ' (an option ending {go:CODE} moves there when picked).'} ${energyOf(S) <= WD().energy.tired ? 'Yash is tired (low energy): slower, yawning, a shorter fuse. ' : ''}Length: up to ${S.scene.kind === 'hub' ? '10' : S.scene.heat >= 2 ? '40' : '28'} script lines, as long as the picked move needs and never padded.${S.scene.heat >= 2 ? ' Intimate: live time, her sounds as their own short speech lines, action lines, plain explicit detail.' : ''} Voice: ${S.set.voice === '3p' ? 'close third person past' : 'second person present: narration and thoughts call Yash "you", never "Yash" or "he"'}.${S.scene.held ? ' This moment is HELD: time slows, no interruptions, prefer Beats and Opens.' : ''}${cues ? ' CUES: ' + cues : ''}`; }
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
function continuitySection(S, kind, action) { const sc = S.scene, d = S.clock.day, out = [];
  { const nx = nextCommitment(S); const here = sc.here.filter((h) => h !== 'yash' && G.chars[h]).map((h) => G.chars[h].role === 'antagonist' ? G.chars[h].knownAs : G.chars[h].role === 'minor' ? firstName(h) + ' (a child)' : firstName(h)); /* never a hidden name (P-05) */ const el = sc.startMin != null ? Math.max(0, S.clock.min - sc.startMin) : null;
    if (kind === 'scene') out.push(`SITUATION (one picture; trust it over older lines): here now: ${here.length ? here.join(', ') + ' and Yash' : 'nobody but Yash'} (anyone else arrives only if the page shows it)${(() => { const name = (h) => G.chars[h].role === 'antagonist' ? G.chars[h].knownAs : firstName(h); const due = arrivals(S).filter((h) => !G.romance.includes(h) || h !== (evById(sc.event) || {}).enters), go = leavers(S); return (go.length ? `; leaving during this turn, as the brief says: ${go.map(name).join(', ')}` : '') + (due.length ? `; due to arrive when the brief says (show them come in; they are not here yet): ${due.map(name).join(', ')}` : ''); })()}. Scene: ${scenePurpose(S, action)}${planNow(S) ? ` (this is the plan: ${planText(planNow(S))})` : ''}; ${el != null ? `began ${hm24(sc.startMin)}, ${el} min and ${(sc.turn || 0)} turns ago` : 'start not recorded'}.${nx ? ` Next: ${nx}; land this scene before it, or let Yash go to it.` : ''}${soFar(S)}`);
    else if (nx) out.push(`NEXT ON THE DAY: ${nx}.`); } /* r2.2.6 (Codex brief): who is here, what the scene is for, how long it has run and what comes next, in one place */
  if (kind === 'scene' && !S.lab) for (const id of sc.here.filter((h) => G.romance.includes(h))) { const nc = herNext(S, id); if (nc) out.push(nc); } /* r2.12.1 (owner 2026-11-30): her own next commitment */
  if (kind === 'scene' && !S.lab && S.clock.min >= 1350 && ((pinOf(sc.place) || {}).key || sc.place) !== ((pinOf(G.yashHome || 'PL-RES-304') || {}).key || 'PL-RES-304')) { const home = G.yashHome || 'PL-RES-304'; const rt = route(S, sc.place, home); out.push(`GETTING HOME (facts): ${trainsRun(S) ? `last train around ${hhmm(WD().lastTrain % 1440)}; the ride home is ${rt.mins || '?'} min, ¥${rt.yen || 0}` : 'the trains have stopped'}; a taxi is ¥${WD().taxi.toLocaleString('en')}; he has ¥${S.yash.purse.toLocaleString('en')}. An option may weigh this; never lecture about it.`); } /* r2.13.0: the real cost of staying late, as facts (resource friction) */
  const today = S.log.filter((e) => e.kind === 'status' && e.d == null && new RegExp('^Day ' + d + ' ').test(e.text || '')).map((e) => { const p = String(e.text).split('\n')[0].split('|'); return '- ' + (p[0] || '').replace(/^Day \d+ · [^·]+· /, '').replace(/\s*\(\w\)\s*$/, '').trim() + ', ' + (p[1] || '').trim(); });
  if (today.length) out.push('TODAY SO FAR (scenes already played today; carry on from them, never replay them): ' + today.join(' '));
  const met = G.romance.filter((id) => S.rel[id] && S.rel[id].met); const num = met.filter((id) => hasContact(S, id)).map(firstName), no = met.filter((id) => !hasContact(S, id)).map(firstName);
  { const nk = unkeptLine(S); if (nk) out.push(nk); } /* r2.3 pilot */
  if (met.length) out.push(`PHONE: Yash has numbers for ${['family', ...G.chat.allies.filter((a) => hasContact(S, a)).map(firstName), ...num].join(', ')}.${no.length ? ` He does NOT have ${no.join(' or ')}'s number: no text between them until they swap numbers on the page (show it plainly if it happens).` : ''}`);
  const homes = keys(G.homes || {}).filter((c) => met.includes(G.homes[c])); const unk = homes.filter((c) => !homeKnown(S, c)).map((c) => firstName(G.homes[c])); if (unk.length) out.push(`HOMES: Yash does not know where ${unk.join(' or ')} live${unk.length > 1 ? '' : 's'}; he can be at her place only if she brings him there herself.`);
  if (kind === 'scene') { const ev = sc.event ? evById(sc.event) : null; out.push(`PACE (your judgement, from what this moment is for): this is turn ${(sc.turn || 0) + 1} of this scene${ev ? ' (a story event: it closes where its brief says)' : ''}. Transit, queues, errands and paperwork are texture: get through them in a line or two and reach the next person or choice that matters. A first meeting, a real conversation or a turning point gets room to breathe. When the scene's point has landed, end it (@END scene) instead of following Yash to the next place; the page opens the next scene.`); }
  return out.join('\n'); }
function directorSection(S, kind) {
  if (S.lab) return ''; /* r2.6.1: story notes never steer the lab */
  const out = []; const sc = S.scene; const ev = sc.event ? evById(sc.event) : null;
  if (kind === 'hub' && sc.hubEvent) { const he = evById(sc.hubEvent); out.push(`HUB ${he.id} "${he.title}": ${he.brief}`); }
  if (ev && (kind === 'scene' || kind === 'heatpass')) out.push(`EVENT ${ev.id} "${ev.title}"${sc.turn ? ' (its opening has played: continue from WHERE THINGS STAND; never replay a beat the page already shows)' : ''}: ${ev.brief}${ev.never ? ' Never: ' + ev.never + '.' : ''}`); /* r3.2.1 (day-1 trail): the brief is the whole scene's outline, sent every turn; after the opening it says so */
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
  if (ev && ev.fixedMenu && kind === 'scene' && sc.turn === 0) out.push('End this turn with MENU fork; the page supplies the four Knack options, so write no options.');
  if (ev && ev.closesArc) out.push('This scene closes Arc A. After the decision is made and its first consequence lands, end the scene with @END scene.');
  if (S.today.notes.length && kind === 'hub') out.push('Fold in one line: ' + S.today.notes.slice(-2).join('; '));
  const lone = G.romance.filter((id) => S.rel[id].met && S.rel[id].lastSeen != null && S.clock.day - S.rel[id].lastSeen >= 7); if (lone.length && kind === 'hub') out.push(`${lone.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(', ')}: unseen 7+ days; her own life visibly moves on (a message, a changed plan).`);
  if (S.tone.length >= 3 && !S.tone.includes('laugh')) out.push('No laugh in the last three scenes: let the situation be funny.');
  if (kind === 'hub' && sc.hubEvent === 'B-01') out.push('AFTER THE CLOSING TABLE: ' + (G.a24[S.flags.a24] || G.a24.none));
  if (kind === 'hub' && S.set.burn !== 'Slow') { const wait = S.set.burn === 'Hot' ? 2 : 3; const active = G.romance.filter((id) => S.rel[id].met && S.rel[id].X < 4 && S.rel[id].D >= 2 && S.rel[id].T >= 1 && !drunk(S, id)); const lastHot = Math.max(0, ...S.last3.map((x) => x.d || 0), ...S.ledger.map((l) => l.d || 0), ...S.log.filter((e) => e.heat >= 1 && e.d).map((e) => e.d)); if (active.length && S.clock.day - lastHot >= wait) out.push(`HEAT SUPPLY (03 §9): ${wait}+ days without a charged moment. Offer one charged hook from her or the world among the options (a message, a rain delay, an empty flat, a dare) with ${active.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(' or ')}. The player may decline it; invent no obstacle.`); }
  if (S.arc === 'B' && kind === 'hub') out.push('ARC B (Closing Time): the offer lapsed, so the pressure on the arcade changes shape; the holdouts organise; on the surface May is warm and ordinary.');
  const bd = G.romance.filter((id) => S.rel[id].met && ageOn(id, S.clock.day) !== ageOn(id, S.clock.day - 1)); if (bd.length && kind !== 'interlude') out.push('Today is ' + bd.map((id) => `${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}'s birthday (${ageOn(id, S.clock.day)})`).join(' and ') + ': a real fact of her day, whatever she makes of it.');
  if (S.flags.secondMarker && sc.here.includes('akari') && /ECON1/.test(sc.place) && kind === 'scene') out.push('Akari has set a second marker: Rika marks any of Yash\'s assessed work, on Akari\'s terms. If work is marked here, the page shows it plainly.');
  if (sc.lastOfDay && kind === 'scene') out.push('This is the day\'s last scene: when it closes write @END day and @CHRONICLE "exact public narration already on this page".');
  return out.length ? 'DIRECTOR NOTES:\n' + out.join('\n') : '';
}
function useTexture() {} /* r2.6.2 (owner): no prewritten texture lines in prompts; kept so older callers stay valid */
function promptResult(sections, cap, optional, metadata) {
  const trimmed = [];
  for (const label of optional) {
    if (tok(sections.join('\n\n')) <= cap) break;
    const at = sections.findIndex((part) => part.startsWith(label));
    if (at >= 0) { sections.splice(at, 1); trimmed.push(label); }
  }
  const prompt = sections.join('\n\n');
  if (trimmed.includes('Texture seed')) metadata.texture = null;
  return { ...metadata, prompt, tokens: tok(prompt), over: tok(prompt) > cap, trimmed, selected: sections.filter(Boolean).map((part) => part.split(/[:\n]/, 1)[0].slice(0, 45)) };
}
function montagePrompt(S, m, note) {
  const sec = [G.txt.role.replace('You write the next turn only.', 'Right now you write a short montage of days the player skipped, not a scene.'), G.txt.safety, G.txt.montage, G.txt.voice + ' ' + G.txt.voiceStory];
  sec.push(`DAYS: ${fmtDate(m.from)} to ${fmtDate(m.to)} 2026 (${m.to - m.from + 1} days), Arc ${S.arc}. ${G.cal.weather[dateOf(m.from).getUTCMonth() + 1] || ''} Voice: ${S.set.voice === '3p' ? 'close third person past' : 'second person present'}.`);
  sec.push('YASH: ' + G.chars.yash.card);
  const met = G.romance.filter((id) => S.rel[id].met);
  if (met.length) sec.push('PEOPLE IN HIS LIFE (their weeks go on without him; only what Yash could see or hear):\n' + met.map((id) => { const r = S.rel[id]; return `- ${G.chars[id].name}: trust: ${G.statWords.T[r.T]}; tension: ${G.statWords.X[r.X]}.`; }).join('\n'));
  const allowed = met.filter((id) => ledgerFor(S, id).length && S.rel[id].tier >= 1);
  sec.push('INTIMACY IN THESE DAYS: ' + (allowed.length ? 'may be mentioned briefly and offscreen, nothing new, only with: ' + allowed.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(', ') + '. With anyone else nothing romantic happens.' : 'none. Nothing romantic or sexual happens in these days.'));
  const FD = { study: () => 'evenings in the library stacks', meals: () => 'shifts at Tamayura for meals', cash: () => 'paid shifts at Tamayura', companion: (f) => `time with ${G.chars[f.who].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} (${{ T: 'something shared that builds trust', R: 'something she comes to respect in him', D: 'a charged moment that stays a moment' }[f.stat]})`, train: (f) => `dawn runs and practice (${f.apt})`, investigate: () => 'asking around about land registries; a lead to follow up', rest: () => 'sleep, and cooking at home', family: () => 'a long video call home' };
  sec.push('HIS FOCUS (show as lived moments, never as results): ' + (m.picks.length ? m.picks.map((f) => FD[f.k](f)).join('; ') : 'nothing in particular: classes, errands, the week') + '. Weekday mornings are classes.');
  const reg = m.msgs.map((x) => `${x.from}: "${x.text}"`); if (reg.length) sec.push('WHAT HAPPENED REGARDLESS (messages he got):\n' + reg.join('\n'));
  if (m.picks.some((f) => f.k === 'family')) sec.push('FAMILY: Papa says all is well a little too often; Diya notices things; Mummy asks about his plate.');
  sec.push(factsSection(S));
  const ch = S.chronicle.slice(-6); if (ch.length) sec.push('RECENT DAYS:\n' + ch.map((c) => `- D${c.d}: ${c.line}`).join('\n'));

  if (note) sec.push(note);
  sec.push('Write the MONTAGE now.');
  return promptResult(sec, BUDGET.montage, ['RECENT DAYS', 'VOICE', 'PEOPLE IN HIS LIFE'], { kind: 'montage', intimate: false, context: turnContext(S, 'montage') });
}
function buildPrompt(S, kind, action = {}) {
  if (kind === 'montage') return montagePrompt(S, action.plan, action.note);
  const context = turnContext(S, kind, action);
  const sc = S.scene; const women = context.cast.filter((h) => G.romance.includes(h) && S.rel[h].met);
  const intimate = (kind === 'scene' || kind === 'heatpass') && women.some((w) => visibleFams(S, w).length > 1 || sc.heat >= 2);
  const k = kind === 'scene' || kind === 'heatpass' ? (intimate ? 'intimate' : 'scene') : kind;
  const heat = !S.lab && kind === 'scene' && intimate && !minorNear(S) && !(sc.violence || S.today.violence); /* r3.1.0 heat profile: any charged story turn (private, semi-public or shared), never with a child near or after violence */
  const sec = [];
  sec.push(G.txt.role); sec.push(kind === 'interlude' && action.world ? G.txt.safetyShort : G.txt.safety); sec.push(kind === 'interlude' ? (action.world ? G.txt.world : G.txt.interlude) : (kind === 'hub' ? G.txt.hub + '\n' + turnContract(contractFor(S, kind), kind) : S.lab ? labContract(S, turnContract(contractFor(S, kind), kind, intimate, true)) : turnContract(contractFor(S, kind), kind, intimate, false))); if (kind !== 'interlude') sec.push(S.lab ? G.txt.law : G.txt.law + ' ' + G.txt.lawStory); /* r2.4.3: story-only rules stay out of the lab */
  if (kind !== 'interlude' && kind !== 'heatpass') {
    sec.push('PLAYER ' + (context.intent.kind === 'typed' ? `typed: "${context.intent.text}" (only Yash speaks or acts for himself)` :
      'chose: ' + (context.intent.text || 'begin the scene')) + (action.note ? '\n' + action.note : ''));
  }
  const texture = null; /* r2.6.2 (owner): no prewritten lines or example scenes in prompts; the writer invents */
  sec.push(frameSection(S, kind, action.who) + (kind === 'interlude' ? '' : ' ' + visibleBrief(context)) +
    (kind === 'hub' || (kind === 'scene' && sc.turn === 0) ? aroundLine(S, intimate) : ''));
  if (texture) sec.push('Texture seed (write in voice, never paste): ' + texture.text);
  sec.push((S.lab ? G.txt.voice : G.txt.voice + ' ' + G.txt.voiceStory) + (intimate ? '\n' + G.txt.intim + '\n' + voiceNow(S, context.intent.text) + soundBank(S, women, context.intent.text) : '')); if (heat) sec.push(G.txt.storyHeat + (women.length >= 2 && groupOpen(S) ? '\n' + G.txt.groupPlay : '')); /* r3.2.1: the sound library for the acts in play; group play in a shared night */
  if (kind === 'interlude') { const id = action.who; sec.push('POV: ' + card(S, id, false)); }
  else {
    if (S.lab) sec.push(labSection(S)); /* r2.3.8 */
    sec.push('YASH: ' + (S.lab ? G.lab.yashWho : G.chars.yash.card) + ' Look: ' + G.chars.yash.look + (intimate ? ' DESIRE NOTES: ' + G.chars.yash.desire : ''));
    if (women.length) sec.push('WOMEN PRESENT (TODAY is her own state: shown, never announced' + (women.length >= 2 && !S.lab ? '; each woman knows only what her own card says: never what is in another\'s' : '') + '):\n' + women.slice(0, LAB_MAX).map((w) => (heat ? heatCard(S, w, women.length >= 3) : card(S, w, intimate, context.intent.text)) + (intimate && (S.lab || heat || sc.heat >= 2) && G.lab.voice[w] ? ' HER VOICE IN BED (canon): ' + G.lab.voice[w] + (() => { const u = voiceUsed(S, w); return u.length ? ' Said last turn (reach for others now): ' + u.join(', ') + '.' : ''; })() : '')).join('\n')); /* r2.3.8: the lab adds each woman's canon lexicon; r2.3.18 (owner: the lab's upgrades are for the story too): the story adds it once a scene is charged */
    if (women.length >= 2) { const pairs = []; for (let i = 0; i < women.length; i++) for (let j = i + 1; j < women.length; j++) { const a2 = women[i], b2 = women[j]; const k = S.bond[a2 + '|' + b2] != null ? a2 + '|' + b2 : b2 + '|' + a2; const tag = (S.lab ? G.lab.web[k] : (G.pairs[k] || [])[1]) || ''; /* r2.3.8: the lab's relationships web */ pairs.push(`${G.chars[a2].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} & ${G.chars[b2].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}: bond ${['unmet', 'acquainted', 'friendly or respectful rivals', 'close confidants', 'intimate allies', 'chosen family'][S.bond[k] || 0]}${tag ? ' (' + tag + ')' : ''}, pair tension ${S.pairX[k] || 0}/5`); } sec.push(`BETWEEN THE WOMEN (they speak to each other, not only to him${groupOpen(S) ? '' : '; no group scenes yet'}):\n` + pairs.join('\n')); }
    const npcs = sc.here.filter((h) => h !== 'yash' && !G.romance.includes(h) && G.chars[h] && G.chars[h].role !== 'minor'); /* r3.1.0: Yash has his own section (he was listed twice) */ const due = kind === 'scene' ? arrivals(S).filter((h) => !G.romance.includes(h) && G.chars[h].role !== 'minor') : []; if (npcs.length || due.length) sec.push('OTHERS PRESENT:\n' + [...npcs.map((n) => npcLine(S, n)), ...due.map((n) => npcLine(S, n) + ' (not here yet: arrives as the brief says)')].join('\n')); /* r3.2.1: an expected arrival has his card ready */
    if (kind === 'hub') { const reach = reachable(S); const evs = dueEvents(S, slotOf(S.clock.min)).filter((e) => !e.force && !e.hub).sort((a, b) => (b.pri || 0) - (a.pri || 0) || a.to - b.to).slice(0, 6); /* r3.0.0: at most six live hooks, the soonest to close first (the prompt does not grow with June's extra scenes) */ sec.push('REACHABLE NOW (only these women may be offered in person, and only at the place given; a woman not on the map now is text only):\n' + (reach.map((r) => `- ${G.chars[r.id].name}: ${r.desc}${r.place ? ' @' + r.place : r.next ? ` (not on the map now; findable at ${shortOf(r.next.place)} from ${hm24(r.next.at % 1440)})` : ' (not on the map now: text only)'}`).join('\n') || '- nobody yet') + '\nLIVE HOOKS (use {ev:ID}; a hook is an invitation: nothing in it has happened yet):\n' + (evs.map((e) => `- ${e.id}: ${e.hook || e.title} @${e.place}`).join('\n') || '- none') + (planDue(S) ? `\nPLAN DUE NOW: ${planDue(S).what}` : '') + '\nPlaces: ' + keys(G.places).filter((p) => placeOpen(p, S.clock.day, S.clock.min) && !G.places[p].household).slice(0, 50).join(', ')); }
    const gp = gatePacket(S, context); if (gp && kind !== 'hub') sec.push(gp);
    if (intimate) { const fams = [...new Set(context.people.flatMap((p) => context.paused.length ? [] : p.eligible).map((f) => f.replace('*', '')))]; const pal = paletteText(S, fams, context.intent.text); if (pal) sec.push(pal); } /* r3.2.1: every open family is named; the ones in play in full */
  }
  if (kind !== 'interlude' && !S.lab) sec.push(peopleSection(S, sc.here));
  if (!S.lab) sec.push(kind === 'interlude' ? povFacts(S, action.who) : factsSection(S)); /* r2.3.11b: the lab has no family, purse or clues to tell */
  { const rm = kind === 'scene' || kind === 'hub' ? restMotifs(S) : []; if (rm.length) sec.push('REST THESE (they came up in two of the last four turns; leave them out this turn unless the player brings them up or the DIRECTOR NOTES ask for them): ' + rm.join('; ') + '.'); }
  if (kind === 'scene') { const hb = habits(S, women.slice(0, LAB_MAX)); if (hb) sec.push(hb); } /* r2.4.2: habits read from the page itself, across scenes (and earlier lab scenes on this device) */
  if (kind === 'scene' && !S.lab && !sc.held && sc.heat < 2 && (sc.turn || 0) >= 6) sec.push(`SCENE LENGTH: this scene has run ${sc.turn} turns. Land its point and end it this turn or next (@END scene), unless something big just started.`);
  if (kind === 'scene' || kind === 'hub') { const cs = continuitySection(S, kind, action); if (cs) sec.push(S.lab ? cs.split('\n').filter((x) => /^SITUATION/.test(x)).join('\n') : heat ? cs.split('\n').filter((x) => !/^(PHONE|HOMES|PACE|TODAY SO FAR)\b/.test(x)).join('\n') : cs); } /* r3.1.0 heat profile: phone numbers, homes, pacing and the day so far wait */ /* r2.3.11b: the lab keeps only the SITUATION line */ /* r2.2.3: today so far, phone numbers and homes, and the pace call */
  const dir = directorSection(S, kind); if (dir) sec.push(dir);
  const mem = S.lab ? '' : memorySection(S, kind === 'interlude' ? [action.who] : ['yash', ...sc.here], kind, [action && (action.choice || action.typed), sc.event && (evById(sc.event) || {}).title].filter(Boolean).join(' ')); if (mem) sec.push('MEMORY (exact; never contradict; [known to: …] lists everyone who knows a fact; nobody else may know or refer to it unless the page shows them finding out):\n' + mem);
  if (kind !== 'hub' && S.scene.state && S.scene.turn) sec.push('WHERE THINGS STAND (your own note from last turn; keep it true unless this turn changes it): ' + S.scene.state);
  if (context.prior) { const lim = kind === 'hub' ? 900 : 2400, ls = context.prior.split('\n'); let out = []; for (let i = ls.length - 1, n = 0; i >= 0 && n + ls[i].length < lim; i--) { out.unshift(ls[i]); n += ls[i].length + 1; } sec.push('LAST TURN (continue from here, no recap):\n' + (kind === 'heatpass' ? context.prior : out.join('\n'))); } /* r2.6.2: whole lines, never cut mid-word, and more of the turn */ /* r2.2.6: the SITUATION line carries the frame, so the tail is a little shorter */
  if (kind === 'heatpass') sec.push('HEAT PASS: rewrite the LAST TURN fuller and more vivid with exactly the same events, same acts, same outcome. Repeat the same machine lines; no new act, no stat moves, same menu.');
  else if (kind === 'interlude' && action.world) sec.push(`Write ◇ INTERLUDE for ${G.chars[action.who].name}: ${(G.worldAbout || {})[action.about || action.who] || 'something in her own life Yash did not see'}; ends on an image.`);
  else if (kind === 'interlude') sec.push(`Write ◇ INTERLUDE for ${G.chars[action.who].name}: her inner life before anything physical with Yash; something from her own day, an object, what she noticed about him; ends on an image.`);
  if (kind === 'scene' && action.choice && !S.lab) { const sn = strengthNote(S, action.choice); if (sn) sec.push(sn); } /* r2.4.2: the lab has no skill levels */
  if (kind === 'scene') sec.push(thisTurn(S, women, intimate, heat)); /* r2.12.0 (O1): the turn's few musts, last, where a quick model reads them best */
  return promptResult(sec, BUDGET[k] || 8000, ['Anchor', 'Texture seed', 'REST THESE', 'SCENE LENGTH', 'LATELY REPEATED'],
    { kind: k, intimate, context, texture });
}

