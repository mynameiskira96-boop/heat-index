/* ---------- r2.3 pilot (owner brief 2026-11-18, "Facts and continuity"): numbers and home access through the one apply step. When the page
   shows something these checks refused, the turn still stands (the words are on screen), but the game says what it did not record, the
   record keeps the reason and the line, and the next prompt tells the writer the truth so the story can repair it on the page. No extra call. */
function homeOwner(code) { return (G.homes || {})[code] || null; }
function homeKnown(S, code) { const o = homeOwner(code); return !o || ((S.knows || {})['home:' + o] || []).includes('yash') || S.plans.some((p) => p.where === code && p.who === o); }
function homeShut(S, code, here) { const o = homeOwner(code); return !!o && !(here || []).includes(o) && !homeKnown(S, code); } /* her home: only with her, once he has been there with her, or with a plan there */
function homeLearn(S, code, here) { const o = homeOwner(code); if (!o || !(here || []).includes(o)) return; S.knows = S.knows || {}; const k = 'home:' + o; S.knows[k] = [...new Set([...(S.knows[k] || []), 'yash', o])]; }
const PLACE_CUE = /\b(minutes? later|an hour later|by the time|later[:,]|arriv(e|es|ed|ing)|reach(es|ed)?|gets? off|steps? (out|off|in|inside|onto|into)|walks? (in|into|out)|doors? (open|opens|fold open|slide open)|inside[,:]|outside[,:])/i;
function placeSteps(prose, from, to, marks, shift) { /* [[first line, place], …] when a turn changes place; null when it does not */
  shift = shift || 0; const L = String(prose || '').split(/\n+/).filter((x) => x.trim()); const st = [[0, from]];
  for (const m of marks || []) if (m.code && m.line + shift < L.length) { let at = m.line + shift; const pv = at > shift ? L[at - 1].replace(/^\{\w+(:\w+)?\}\s*/, '') : ''; if (pv && !/^\{/.test(L[at - 1]) && PLACE_CUE.test(pv) && !/^\s*(the |doors?|he |you )?(train|bus|lift|doors?)/i.test(pv)) at--; st.push([at, m.code]); } /* r2.2.5 (Codex P-03): a marker written just after the arrival line ("You step onto the platform.") starts the new place on that line */
  if (st.length === 1 && from && to && from !== to) { const nm = ((G.places[to] || {}).name || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 5); let c = -1; for (let i = shift; i < L.length; i++) { const t = L[i].replace(/^\{\w+(:\w+)?\}/, ''); if (/^[~{]/.test(L[i]) && !/^\{/.test(t)) continue; if (PLACE_CUE.test(t) || nm.some((w) => t.toLowerCase().includes(w))) { c = i; break; } } if (c < 0) return null; st.push([PLACE_CUE.test(L[c]) && /^\s*(the |doors?|he |you )?(train|bus|lift|doors?)/i.test(L[c]) ? c + 1 : c, to]); }
  const out = st.filter((x, i) => i === 0 || x[1] !== st[i - 1][1]); return out.length > 1 && out[0][1] ? out : null; }
/* The Closing Table: authored effects share the turn's staging and commit boundary. */
function associationPrep(S, day = S.clock.day) {
  const { from, to } = G.association.prep;
  return !S.lab && S.rel.mio.met && !S.association?.role && day >= from && day <= to;
}
function associationKnown(S) {
  return !!((S.association?.role && S.association.role.choice !== 'decline') || S.eventsDone.includes(G.association.meeting));
}
function associationInvited(S) {
  return !S.lab && S.rel.mio.met && associationKnown(S) && S.association?.setback && !S.association.result && !S.association?.passed;
}
function associationProtected(S, day) {
  if (S.lab) return false;
  return associationPrep(S, day) ||
    (day === G.association.setback.day && associationKnown(S) && !S.association?.setback) ||
    (day === evById(G.association.supper).from && associationInvited(S));
}
function associationRoles(S) {
  const { prep, handoff, roles } = G.association;
  if (!associationPrep(S) || S.scene.place !== prep.place || !placeOpen(prep.place, S.clock.day, S.clock.min)) return [];
  return Object.entries(roles).filter(([id]) => id !== 'appointment' ||
    (S.plans.length < 3 && (S.clock.day < handoff.day || (S.clock.day === handoff.day && S.clock.min <= handoff.at)) &&
      !S.plans.some((p) => p.day === handoff.day && p.slot === handoff.slot)));
}
function associationChoices(S) {
  if (S.lab || S.scene.event !== G.association.supper || !S.scene.open || S.association?.result || !associationInvited(S)) return [];
  const role = S.association?.role;
  return Object.entries(G.association.choices).filter(([id]) => id !== 'leaflet' ||
    role?.choice === 'leaflet' || (role?.choice === 'appointment' && role.outcome === 'kept'));
}
function applyAssociation(S, { step, choice, plan }) {
  const a = S.association || {};
  const { roles, handoff, setback, supper, outcomes, callback } = G.association;
  const ev = evById(supper);
  const source = (id) => ({ id, d: S.clock.day, min: S.clock.min });
  if (S.lab || (S.pending && step !== 'plan-outcome')) return { ok: false };
  let text = '', prose = '';
  switch (step) {
    case 'prepare': {
      if (!associationRoles(S).some(([id]) => choice === id)) return { ok: false };
      a.role = { ...source('association-prep'), choice };
      if (choice === 'appointment') S.plans.push({ ...handoff, notice: false });
      text = roles[choice].text;
      break;
    }
    case 'keep':
    case 'cancel': {
      const p = S.plans.find((x) => x.id === handoff.id);
      if (a.role?.choice !== 'appointment' || a.role.outcome || !p) return { ok: false };
      if (step === 'keep' && (S.clock.day !== p.day || S.clock.min > p.at ||
          slotOf(S.clock.min) !== p.slot || S.scene.place !== p.where || !placeOpen(p.where, p.day, p.at))) return { ok: false };
      if (step === 'cancel' && (S.clock.day > p.day || (S.clock.day === p.day && S.clock.min > p.at))) return { ok: false };
      if (step === 'keep') S.clock.min = p.at;
      a.role.outcome = step === 'keep' ? 'kept' : 'called off';
      S.plans = S.plans.filter((x) => x !== p);
      logPlan(S, p, a.role.outcome);
      text = step === 'keep' ? 'At three, you hand Mio your draft at the café. She reads it and puts it aside for the table.' :
        'You leave word at Tamayura that you cannot bring the draft. Mio calls off the handoff.';
      break;
    }
    case 'plan-outcome':
      if (plan !== handoff.id || a.role?.choice !== 'appointment' || a.role.outcome ||
          !['kept', 'missed', 'called off'].includes(choice)) return { ok: false };
      a.role.outcome = choice;
      break;
    case 'setback':
      if (a.setback || a.result || S.clock.day < setback.day || S.clock.day > ev.from) return { ok: false };
      a.setback = { id: 'association-setback', d: setback.day, min: setback.at };
      if (associationKnown(S)) text = setback.text;
      break;
    case 'pass':
      if (S.clock.day !== ev.from || !associationInvited(S)) return { ok: false };
      a.passed = source(supper);
      text = 'You pass on Mio’s invitation. The neighbors will still have supper.';
      break;
    case 'decision':
    case 'deadline': {
      if (a.result || !a.setback) return { ok: false };
      const attended = step === 'decision';
      if (attended ? !S.scene.moved.associationDiscussed || !associationChoices(S).some(([id]) => id === choice) ||
          S.clock.day !== ev.from || S.scene.place !== ev.place ||
          !ev.who.every((id) => S.scene.here.includes(id)) :
          S.clock.day < ev.from || (S.clock.day === ev.from && S.clock.min < G.cal.slots[ev.slot][1])) return { ok: false };
      const kind = attended && choice === 'leaflet' ? 'public' : attended && choice === 'private' ? 'private' : 'delay';
      const answer = outcomes[kind];
      a.result = {
        id: supper, d: ev.from, min: attended ? S.clock.min : ev.at, kind,
        ...(attended ? { scene: S.scene.n } : {}),
        witnesses: attended ? ['yash', ...ev.who] : [...ev.who],
        ...(kind === 'public' ? { signers: answer.approvals.map(([id]) => id), posted: true } : {}),
        ...(kind === 'private' ? { holder: 'mio', members: answer.approvals.map(([id]) => id) } : {})
      };
      if (attended) {
        prose = answer.approvals.map(([id, words]) => `{${id}} "${words}"`).join('\n');
        if (kind === 'public') prose += `\nMio copies "${answer.wording}" onto the sheet with her name and Tora-san’s. She pins it inside the arcade window.`;
        if (kind === 'private') prose += '\nUme-san gives the sheet to Mio. Mio locks it in the drawer. No names go in the window.';
        if (kind === 'delay') prose += '\nMio folds the draft and leaves the window empty.';
      }
      break;
    }
    case 'callback':
      if (!a.result || a.callback || (S.clock.day < callback.day)) return { ok: false };
      a.callback = { id: callback.event, d: callback.day, min: callback.at };
      text = outcomes[a.result.kind].programme;
      break;
    default: return { ok: false };
  }
  S.association = a;
  return { ok: true, text, prose };
}
function associationStep(S, opt) {
  const staged = stageTurn(S, null, 'association', opt);
  return commitTurn(S, staged) ? staged.result : { ok: false };
}
function associationClock(S, notes) {
  if (S.lab || S.clock.day < G.association.setback.day) return;
  const a = S.association;
  if (!a?.setback && S.clock.day <= evById(G.association.supper).from) {
    const r = associationStep(S, { step: 'setback' });
    if (r.text) notes.push(r.text);
  }
  if (S.association?.setback && !S.association.result) associationStep(S, { step: 'deadline' });
  if (S.association?.result && !S.association.callback && S.clock.day >= G.association.callback.day) {
    const r = associationStep(S, { step: 'callback' });
    if (r.text) notes.push(r.text);
  }
}
function associationBrief(S, event) {
  const a = S.association;
  const { meeting, supper, callback, outcomes, roles } = G.association;
  if (a?.callback && event === callback.event) return outcomes[a.result.kind].programme;
  if (a?.role && (event === meeting || event === supper)) {
    return `Yash’s preparation: ${roles[a.role.choice].text}` +
      (a.role.outcome ? ` The draft appointment was ${a.role.outcome}.` : '') +
      (event === supper ? ' Ume-san has asked that her name stay off anything posted.' : '');
  }
  return event === supper ? 'Ume-san has asked that her name stay off anything posted.' : '';
}

/* r3.2.2 (day-2 trail, owner: "no prose scraping"): pass 1 of a turn opens the facts its own machine lines declare, before anything that depends on
   them is checked. @NUMBER id "the line that shows it": she is here, Yash has met her, and the quoted words are on this page (hers, his, or narration).
   A text from her to Yash in the same turn while she stands beside him is the same proof (she could only send it once they swapped). */
function numberTags(S, P, proposal, dropped) { const sc = S.scene, got = []; const can = (id) => !!G.chars[id] && id !== 'yash' && sc.here.includes(id) && (G.romance.includes(id) ? !!(S.rel[id] && S.rel[id].met) : !!(G.chat.contact || {})[id]);
  const give = (id) => { if (hasContact(S, id) || got.includes(id)) return; S.knows = S.knows || {}; const k = 'num:' + id; S.knows[k] = [...new Set([...(S.knows[k] || []), 'yash', id])]; got.push(id); };
  for (const l of P.lines.filter((x) => x.tag === 'NUMBER')) { const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args);
    if (!can(id)) { dropped.push('NUMBER needs her here (' + (id || '?') + ')'); continue; }
    if (q && !proposal.evidence(q).some(({ line }) => !line.who || line.who === id || line.who === 'yash')) { dropped.push('NUMBER line not on the page (kept: she is here)'); } /* the swap is the declared fact; a loosely quoted line is noted, not a reason to lose it */
    give(id); }
  for (const l of P.lines.filter((x) => x.tag === 'MSG')) { const id = (plain(l.args)[0] || '').toLowerCase(); if (can(id) && G.romance.includes(id)) give(id); }
  P.lines = P.lines.filter((x) => x.tag !== 'NUMBER'); return got; }
/* r3.2.2 (day-2 trail): the writer's STATE note is continuity words only. A sentence in it about phone numbers, contacts, plans or the calendar is taken out:
   the page owns those facts, and a note that disagreed with them ("Yash has her number saved" when he did not) was fed back as truth. */
const STATE_FACT = /\b(?:numbers?|contacts?|saved (?:in|to) (?:his|your) phone|plans?|calendar|scheduled|arranged to meet)\b/i;
function stateNote(t) { const sents = String(t || '').replace(/\s+/g, ' ').trim().split(/(?<=[.;!?])\s+/); return sents.filter((x) => !STATE_FACT.test(x)).join(' ').slice(0, 240); }
/* r3.2.2 (day-2 trail, owner: "off-screen Yash agency firewall"): during an interlude Yash is elsewhere and does nothing. Any line that shows a text, call or
   message from him arriving, or a phone line at all, is taken out unless the phone itself holds one from him to her today. The interlude still stands. */
const POV_PHONE = /^\s*(>>|<<)|\b(phone|screen|notification)\b[^.!?]*\b(buzz\w*|vibrat\w*|lights? up|lit up|ping\w*|rings?|rang|chimes?|flash\w*)\b|\b(?:new|a|his|one) (?:message|text|call)\b[^.!?]*\b(?:arriv\w*|comes? in|came in|from)\b|\b(?:message|text|call) from\b|\b(?:he|yash) (?:texts|texted|calls|called|messages|messaged|writes|wrote)\b/i;
function povFirewall(S, P, who) { const th = threadsOf(S)[who]; const sent = th ? th.m.some((x) => x.d === S.clock.day && x.f === 'yash') : false; if (sent) return 0; let n = 0;
  P.prose = String(P.prose || '').split('\n').filter((ln) => { if (POV_PHONE.test(ln.replace(/^\s*\{\w+(:\w+)?\}\s*/, '')) && !/\b(no|not|nothing|still no|no new)\b/i.test(ln)) { n++; return false; } return true; }).join('\n'); return n; }
/* r3.2.2 (owner: fact-first memory): @MEM is optional and holds a dry fact (≤10 words asked, 18 allowed), not a quotable line. It stays honest without being a
   quote: everyone it names appears on this page, a promise thread closes only one that is open, and it never records a fact the page does not hold
   (a phone number Yash does not have, a home he has not been to). */
function memFact(S, prose, q, owners, thread) { const t = String(q || '').replace(/\s+/g, ' ').trim(); if (!t) return { why: 'empty' }; if (t.split(' ').length > 12) return { why: 'longer than 12 words' };
  if (thread.startsWith('thread=close:')) { const e = S.mem.find((m) => m.id === thread.slice(13) && m.thread === 'open'); if (!e) return { why: 'no open thread ' + thread.slice(13) }; const stem = (x) => norm(x).split(' ').filter((w) => w.length > 3 && !QSTOP.test(w)).map((w) => w.slice(0, 4)); const a = stem(e.text), b = stem(t); return a.some((w) => b.includes(w)) ? { quote: t, thread } : { why: 'the close does not say what settled ' + thread.slice(13) }; }
  const page = String(prose || ''); const named = keys(G.chars).filter((id) => id !== 'yash' && firstName(id).length > 2 && nameRe(id).test(t)); const off = named.find((id) => !nameRe(id).test(page)); if (off) return { why: 'names ' + firstName(off) + ', who is not on this page' };
  const ws = [...new Set([...named, ...owners])].filter((id) => G.romance.includes(id));
  if (/\b(?:numbers?|contacts?)\b/i.test(t) && ws.some((w) => !hasContact(S, w))) return { why: 'a phone number the page does not have' };
  if (/\b(?:her (?:flat|place|home|apartment)|where she lives)\b/i.test(t) && ws.some((w) => { const c = keys(G.homes || {}).find((x) => G.homes[x] === w); return c && !homeKnown(S, c); })) return { why: 'a home Yash has not been to' };
  return { quote: t, thread }; }
function stageTurn(S, proposal, kind, opt = {}) {
  const before = snapshot(S);
  const draft = { ...clone(before), log: S.log.slice(), set: clone(S.set), meta: clone(S.meta) };
  const result = kind === 'association' ? applyAssociation(draft, opt) :
    kind === 'chat' ? applyChat(draft, opt.who, proposal) : applyReply(draft, proposal, kind, opt);
  return { before, draft, result };
}
/* ---------- r2.5.0 Bond (owner): progress is arithmetic the player can see; the writer's words never move it ---------- */
const OPT_TAG = /^\[(\w+)\]/;
function bondOn(S, id) { return !S.lab && !!S.rel[id] && S.rel[id].bond != null && G.romance.includes(id); }
function arcCap(S) { return G.bond.arcCap[S.arc] || 100; }
function bondPace(S) { const p = (G.bond.pace || {})[(S.set || {}).burn] || [G.bond.daily, G.bond.scene]; return { daily: p[0], scene: p[1] }; } /* r3.1.0: Burn sets the pace */
function bondBeat(S, id, doors = S.doors) { /* r3.1.0 (owner, v2.1 §0.1): a personal beat for the top families: any step of her own quest, or a talk with her the page recorded, or a family past sex already shared; never tied to when Bond rose, so nothing can lock */
  const own = Object.entries(S.quests || {}).some(([q, n]) => n >= 1 && (/^Q-([A-Z]+)-/.exec(q) || [])[1] === String(id).toUpperCase());
  const talk = Object.values((doors || {})[id] || {}).some((d) => d && d.kind === 'talk');
  const deep = ledgerFor(S, id).some((l) => (G.bond.ceil[l.fam] || 0) >= 85);
  return own || talk || deep; }
function bondLevels(b) { return b >= 100 ? [5, 5] : b >= 85 ? [4, 4] : b >= 70 ? [3, 3] : b >= 55 ? [2, 3] : b >= 40 ? [2, 2] : b >= 20 ? [1, 2] : b >= 10 ? [1, 1] : [0, 0]; }
function syncRel(S, id) { const r = S.rel[id]; if (!r || r.bond == null) return; const [t, d] = bondLevels(r.bond); r.T = t; r.D = d; r.X = clamp(Math.floor((r.fric || 0) / 20), 0, 5); /* trust, desire and tension words follow the numbers; respect is left as it was (SC-05: no institutional reading of Bond) */
  r.tier = Math.max(r.tier || 0, ...ledgerFor(S, id).map((l) => (G.fam[l.fam] || {}).reg || 0)); }
function bondInit(S) { if (S.lab) return; for (const id of G.romance) { const r = S.rel[id]; if (!r || !r.met || r.bond != null) continue; /* a woman met before Bond, or just met: her start, from the stats she had */
  const done = Math.max(0, ...ledgerFor(S, id).map((l) => G.bond.ceil[l.fam] || 0)); const lv = [100, 85, 70, 55, 40, 20, 10, 0].find((b) => { const [t, d] = bondLevels(b); return (r.T || 0) >= t && (r.D || 0) >= d; }); r.bond = Math.min(100, Math.max(lv, done)); /* the highest Bond whose trust and desire she already had: nothing open before closes */ r.fric = clamp((r.X || 0) * 20, 0, 100); r.runs = []; syncRel(S, id); } }
function bump(S, id, n, why) { const r = S.rel[id]; if (!bondOn(S, id) || !n) return null; let v = n;
  if (v > 0) { const used = r.bday && r.bday.d === S.clock.day ? r.bday.g : 0; v = Math.min(v, Math.max(0, bondPace(S).daily - used), Math.max(0, arcCap(S) - r.bond)); if (v <= 0) return null; r.bday = { d: S.clock.day, g: used + v }; }
  r.bond = clamp(r.bond + v, 0, 100); syncRel(S, id); return firstName(id) + ' ' + (v > 0 ? '+' : '') + v + (why ? ' (' + why + ')' : ''); }
function friction(S, id, n, why) { const r = S.rel[id]; if (!bondOn(S, id) || !n) return null; r.fric = clamp((r.fric || 0) + n, 0, 100); syncRel(S, id); return firstName(id) + ' friction ' + (n > 0 ? '+' : '') + n + (why ? ' (' + why + ')' : ''); }
function optGain(S, o) { /* what an option does, shown on its button and applied only when the turn is kept */
  if (!o || !o.text || S.lab || S.scene.kind === 'hub') return null; const tg = OPT_TAG.exec(o.text); const tag = tg ? tg[1].toLowerCase() : ''; if (!(tag in G.bond.tag)) return null;
  const here = S.scene.here.filter((h) => bondOn(S, h)); const named = here.filter((h) => nameRe(h).test(o.text));
  const who = named.length ? named : here.length === 1 ? here : /\b(both|them|everyone|all of)\b/i.test(o.text) ? here : [];
  const allies = S.scene.here.filter((h) => G.chars[h] && (G.chars[h].of || h) in S.rap), namedA = allies.filter((h) => nameRe(h).test(o.text)); /* r2.6.0: allies warm to what he does too (canon 31 effects), arithmetic not a writer tag */
  const rap = G.bond.tag[tag] > 0 ? [...new Set((namedA.length ? namedA : !here.length && allies.length === 1 ? allies : []).map((h) => G.chars[h].of || h))].map((rid) => { const why = S.flags['rapDay:' + rid] === S.clock.day ? 'enough for today' : S.rap[rid] >= 3 ? 'max' : ''; return { id: rid, n: why ? 0 : 1, why }; }) : [];
  if (!who.length && !rap.length) return null;
  const each = who.map((id) => { const r = S.rel[id]; let n = G.bond.tag[tag] + ((G.bond.fav[id] || []).includes(tag) ? G.bond.favBonus : 0); let why = '';
    const runs = r.runs || []; if (n && runs.length >= 2 && runs.slice(-2).every((t) => t === tag)) { n = 0; why = 'repeated'; }
    const used = r.bday && r.bday.d === S.clock.day ? r.bday.g : 0; if (n > 0 && used >= bondPace(S).daily) { n = 0; why = 'enough for today'; } else if (n > 0 && r.bond >= arcCap(S)) { n = 0; why = 'as close as this part of the story allows'; } else n = Math.min(n, Math.max(0, bondPace(S).daily - used), Math.max(0, arcCap(S) - r.bond));
    return { id, n, why }; });
  return { tag, each, rap }; }
function applyGain(S, g) { const notes = []; if (!g) return notes;
  for (const e of g.each) { const r = S.rel[e.id]; if (!bondOn(S, e.id)) continue; r.runs = [...(r.runs || []), g.tag].slice(-3); const n = bump(S, e.id, e.n); if (n) notes.push(n); }
  for (const x of g.rap || []) if (x.n && S.rap[x.id] < 3 && S.flags['rapDay:' + x.id] !== S.clock.day) { S.rap[x.id]++; S.flags['rapDay:' + x.id] = S.clock.day; notes.push(firstName(x.id) + ' ▲'); }
  return notes; }
function gainParts(S, o) { const pr = o && o.promise && !S.lab ? [{ t: '🤝 promise', why: '', up: true }] : []; const g = optGain(S, o); if (!g) return pr; /* r3.4.0: a promise shows on its button */ const out = g.each.filter((e) => e.n || e.why).map((e) => ({ t: firstName(e.id) + (e.n ? ' +' + e.n : ' +0'), why: e.n ? '' : e.why, up: e.n > 0 }));
  for (const x of g.rap || []) out.push({ t: firstName(x.id) + (x.n ? ' +1' : ' +0'), why: x.n ? '' : x.why, up: !!x.n });
  return [...out, ...pr]; }
function intimateWith(S) { const ws = S.scene.here.filter((h) => bondOn(S, h)); return ws.length === 1 && S.scene.here.length === 1 && !placeIntimateOK(S, S.scene.place) ? ws[0] : null; } /* private, just the two of them */
function bondExtras(S) { const out = []; if (S.lab || S.scene.kind !== 'scene') return out; const w = intimateWith(S);
  for (const id of S.scene.here.filter((h) => bondOn(S, h))) { const r = S.rel[id]; if ((r.fric || 0) >= 20 && r.mendDay !== S.clock.day) out.push({ k: 'M', text: 'Make it right with ' + firstName(id), who: id }); }
  { const pw = S.scene.here.find((h) => bondOn(S, h) && !planWhy(S, h, S.clock.day + 1, 'E', '') && !S.plans.some((p) => p.who === h)); if (pw) out.push({ k: 'N', text: 'Make a plan with ' + firstName(pw), who: pw }); } /* r2.5.1 */
  { let n = 0; for (const id of S.scene.here.filter((h) => bondOn(S, h))) for (const x of G.romance) { if (n >= 2 || x === id || !romExists(S, x) || ((((S.aware || {})['rom:' + x] || {})[id]) || {}).s === 'knows') continue; out.push({ k: 'Y', text: 'Tell ' + firstName(id) + ' about you and ' + firstName(x), who: id, about: x }); n++; } } /* r2.5.1: who knows what moves by his choice to tell, or by what she witnesses */
  if (w && S.scene.heat >= 1) { const r = S.rel[w];
    if (r.prot === 'none' && r.bond >= G.bond.ceil.D && !S.scene.closed[w]) out.push({ k: 'P', text: 'Talk about protection', who: w });
    const tier = r.bond >= 100 ? 100 : r.bond >= 85 ? 85 : 0; const open = tier ? [...(G.bond.talk[85] || []), ...(tier >= 100 ? G.bond.talk[100] || [] : [])].filter((f) => !((S.doors[w] || {})[f])) : [];
    if (open.length && !S.scene.closed[w]) out.push({ k: 'K', text: 'Ask what she\'d like to try', who: w }); }
  return out; }
function commitTurn(S, staged) {
  if (!staged.result.ok) return false;
  const change = delta(snapView(staged.draft), staged.before);
  Object.assign(S, patchOf(snapView(S), change));
  return true;
}
/* r3.3.1 (rebuild 3): applyReply was one 260-line function. It is the same code in the same order, cut into named passes that share one turn object (T):
   read → frame → menu → check → will → gate → (refuse, or) commit scene → clock → texts → acts → memory → end → result. A pass reads what earlier passes
   produced and adds its own; nothing is computed twice. The gate's "as if" check passes a view instead of swapping S.doors/S.keys/prot. */
function applyReply(S, P, mode, opt) {
  const sc = S.scene; const T = { S, P, mode, opt, fails: [], dropped: [], sc, before: { clock: { min: S.clock.min }, scene: { here: sc.here.slice(), place: sc.place } }, awareNotes: [], planned: [], placeMarks: [], tags: (t) => P.lines.filter((l) => l.tag === t) };
  replyRead(T); replyFrame(T); replyMenu(T); replyCheck(T); replyWill(T); replyGate(T);
  if (T.fails.length) return { ok: false, fails: [...new Set(T.fails)], dropped: T.dropped };
  commitScene(T); commitClock(T); commitTexts(T); commitActs(T); commitMemory(T); commitEnd(T);
  return replyResult(T);
}
function replyRead(T) { /* tidy the reply and read its declarations: what the page keeps, the acts, the roster on the page */
  const { S, P, mode, opt, dropped, sc, tags } = T;
  { const grant = P.lines.filter((l) => (l.tag === 'MOVE' && !G.places[(plain(l.args)[0] || '').toUpperCase()]) || ['TB', 'TIER', 'RAP', 'STANDING', 'APT', 'EXPOSURE', 'COVER', 'SPEND', 'WORK', 'STANCE', 'BOND', 'PX', 'FEAR', 'CLUE', 'QUEST', 'PROP'].includes(l.tag) || (l.tag === 'DOOR' && !/\bsignal\b/.test(l.raw)) || (l.tag === 'LEARNS' && /\b(found|suspects)\b/.test(l.raw) && mode !== 'interlude')); if (grant.length) { dropped.push(...[...new Set(grant.map((l) => l.tag))].map((t) => t + ' (the page keeps the facts)')); P.lines = P.lines.filter((l) => !grant.includes(l)); } } /* r2.5.0 (owner): only the player's taps and the page's rules move numbers (the lab never moves any) */
  bondInit(S);
  if (mode === 'interlude' && opt && opt.who) { const cut = povFirewall(S, P, opt.who); if (cut) dropped.push('interlude: ' + cut + ' line(s) where Yash did something he never did'); } /* r3.2.2 (day-2 trail): an interlude cannot invent his text or call */
  const heatDecl = +((tags('HEAT')[0] || {}).args || [0])[0] || 0;
  const acts = tags('ACT').map((l) => { const a = plain(l.args); const who = (a[0] || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean); if (who.length && !who.includes('yash')) who.unshift('yash'); /* r2.1.6: Yash is implied when the writer names only her */ const fam = famCode(a[1]) || famCode(a[2]) || a[1]; return { who, fam, act: a[2] && a[2] !== 'first' ? a[2] : a[1], firstClaim: a.includes('first') }; }).filter((a) => { const ok = a.who.some((x) => x !== 'yash' && G.chars[x]) || !!G.fam[a.fam]; if (!ok) dropped.push('ACT line not understood'); return ok; }); /* r2.3.16: an act line naming nobody the game knows and no family is the writer talking (owner trail), set aside; a family with no partner still fails S-01 */ /* r2.3.11b: a plain word for the family ("undress") or the two swapped is read as its code; every check below still applies */
  const actWomen = [...new Set(acts.flatMap((a) => a.who).filter((w) => w !== 'yash'))];
  if (mode === 'scene' || mode === 'heatpass' || mode === 'hub') { const ent = arrivals(S); const third = S.set.voice === '3p'; const named = keys(G.chars).filter((id) => id !== 'yash' && firstName(id).length > 2);
    const keep = String(P.prose || '').split('\n').filter((ln) => { const m = /^\s*\{(\w+)(?::\w*)?\}/.exec(ln);
      if (m && m[1] !== 'npc' && m[1] !== 'yash' && G.chars[m[1]] && !G.kin[m[1]] && !sc.here.includes(m[1]) && !ent.includes(m[1]) && mode !== 'hub') { dropped.push('line for someone not in the scene (' + m[1] + ')'); return false; }
      if (m && m[1] === 'npc') { const lb = /^\s*\{npc(?::\w*)?\}\s*(?:\*[^*]*\*\s*)?([^"“|*]{1,40}?)\s*\|/.exec(ln); if (lb && named.some((id) => nameRe(id).test(lb[1]))) { dropped.push('a passer-by given a cast name'); return false; } }
      if (!m && !third && !/^\s*(~|>>|<<|\*|@|♪)/.test(ln) && (/\bYash\b/.test(ln.replace(/"[^"]*"|“[^”]*”/g, '')) || /\b(on|of) the page\b|\bI continue\b/i.test(ln))) { dropped.push('writer note'); return false; }
      return true; }); P.prose = keep.join('\n'); } /* r2.11 (Day-3 trail): the cast is the page's; a writer's aside in the third person is not story */
  const proposal = turnProposal(P, mode);
  Object.assign(T, { heatDecl, acts, actWomen, proposal });
}
function replyFrame(T) { /* the scene frame: the Association supper, who comes and goes (event data), place moves, numbers, homes, violence, drinks, a frame act */
  const { S, P, mode, fails, dropped, sc, placeMarks, tags, heatDecl, acts, proposal } = T;
  if (tags('ASSOCIATION').length) fails.push('The Association decision belongs to the accepted Closing Table beat');
  const associationSupper = mode === 'scene' && sc.open && sc.event === G.association.supper;
  if (associationSupper && (heatDecl || P.lines.some((l) => !['HEAT', 'END'].includes(l.tag)))) {
    fails.push('The supper discussion cannot change the roster, commitments or decision');
  }
  if (associationSupper && !proposal.page.some((line) => line.kind === 'speech' && sc.here.includes(line.who))) {
    fails.push('The supper discussion needs dialogue from someone at the table');
  }
  const hereBefore = sc.here.slice(); const isMinor = (h) => G.chars[h] && G.chars[h].role === 'minor';
  /* r2.4.4 (owner, roster rule): the cast is fixed when the scene opens (story: event, routines, plans, the player's move; lab: the setup).
     No machine line or prose adds or removes anyone. The only entrance is the scene's own event entrant (data), once the page shows her. */
  if (tags('HERE').length) dropped.push('HERE (the cast is fixed for the scene)');
  if (mode !== 'interlude' && mode !== 'montage' && sc.event) { const gone = leavers(S); for (const en of arrivals(S)) if (proposal.page.some((l) => l.kind === 'speech' && l.who === en)) sc.here.push(en); if (gone.length) sc.here = sc.here.filter((h) => !gone.includes(h)); } /* r3.2.1 (day-1 trail): the event's data decides who comes and goes (an entrant joins once she speaks; a leaver goes with the opening turn), never the writer's prose */
  if (mode !== 'interlude' && mode !== 'montage') {
    if (tags('PLACE').length) { dropped.push('PLACE (a scene moves only when the player picks a move)'); P.lines = P.lines.filter((l) => l.tag !== 'PLACE'); }
    for (const l of tags('MOVE')) { const code = (plain(l.args)[0] || '').toUpperCase(); const ev = sc.event ? evById(sc.event) : null; /* r3.2.2 (day-2 trail): an event may move where its data allows (A-04 walks him to Economics 1); never anywhere else */
      if (mode !== 'scene' || !ev || !(ev.moves || []).includes(code)) { dropped.push('MOVE not allowed here (' + code + ')'); continue; } if (code === sc.place) continue;
      sc.place = code; S.yash.lastArea = placeArea(code); sc.moved.placeSince = S.clock.min; freshScene(S); placeMarks.push({ line: l.at != null ? l.at : scriptLines(P.prose).length, code }); sc.moves.push('📍 ' + ((G.places[code] || {}).name || code)); }
    P.lines = P.lines.filter((l) => l.tag !== 'MOVE'); /* r2.4.4; r3.1.1 (lean audit B9): hubs too: no prompt asks for @PLACE, a hub moves by its options ({go:}) through the page */
    for (const w of numberTags(S, P, proposal, dropped)) (S.today.got = S.today.got || []).push({ k: 'num', w, scene: sc.n }); /* r3.2.2 (day-2 trail): a number swap is a declared fact (@NUMBER), opened before any text is checked; the prose is never read for it */
    homeLearn(S, sc.place, sc.here); /* she is here at her home with him: he knows the way now */
    if (tags('VIOLENCE').length) { sc.violence = true; S.today.violence = true; } /* A-16: for the rest of the day */
    for (const l of tags('DRINK')) { const [id, n] = plain(l.args); if (id) S.today.drinks[id] = (S.today.drinks[id] || 0) + clamp(+n || 1, 1, 5); } }
  { const fa = acts.find((a) => a.fam === 'frame'); const fw = fa && fa.who.find((x) => x !== 'yash' && G.romance.includes(x)); if (fw && (mode === 'scene' || mode === 'heatpass') && sc.here.includes(fw)) sc.frame = fw; } /* r2.1.6 (S-14): a frame act turns the frame guards on before this turn's text is checked */
  Object.assign(T, { associationSupper, hereBefore, isMinor });
}
function replyMenu(T) { /* options and notes: each passes the text checks; a heat or romance option offers only open families, at most one new */
  const { S, P, dropped, sc, heatDecl } = T;
  {
    const hp = Math.max(heatDecl, inferHeat(P.prose)); const ws = sc.here.filter((h) => G.romance.includes(h)); const n0 = P.menu.opts.length;
    P.menu.opts = P.menu.opts.filter((o) => { const f = checkText(S, o.text, { heat: hp, who: ws }); if (f.length) { dropped.push('option dropped (' + f[0] + ')'); return false; } return true; });
    P.lines = P.lines.filter((l) => { if (!['MEM', 'CHRONICLE', 'FRESH', 'PLAN', 'KNOW', 'STATE'].includes(l.tag)) return true; const f = checkText(S, l.raw, { heat: hp, who: ws }); if (f.length) { dropped.push(l.tag + ' dropped (' + f[0] + ')'); return false; } return true; });
    { const wsm = ws.filter((h) => S.rel[h] && S.rel[h].met); let newOpt = false; /* r2.1.6 (S-13, IN-06): a heat or romance option offers only families open now, and at most one new one */
      P.menu.opts = P.menu.opts.filter((o) => { if (!/^(heat|romance)$/i.test(o.tag || '')) return true; const fs = optFams(o.text); if (!fs.length) return true; const w = wsm.find((x) => nameRe(x).test(o.text)) || (wsm.length === 1 ? wsm[0] : null); if (!w) { if (groupOpen(S)) return true; dropped.push('option dropped (IN-06 nobody here for it)'); return false; } /* r2.6.2: in an agreed group an option can be for all of them */
        const vis = visibleFams(S, w).map((f) => f.replace('*', '')); const shut = fs.find((f) => !vis.includes(f)); if (shut) { dropped.push('option dropped (IN-06 ' + shut + ' not open)'); return false; }
        if (fs.some((f) => !doneFam(S, w, f) && !sc.acts.includes(f))) { if (newOpt) { dropped.push('option dropped (IN-06 one new option at most)'); return false; } newOpt = true; } return true; }); }
    if (n0 && !P.menu.opts.length && P.menu.kind !== 'open') { dropped.push('every option broke a rule (the page\'s own options instead)'); P.menu.kind = 'open'; P.menu.fallback = true; } /* r3.1.1 (lean audit B10): no paid retry for the menu alone; the scene stays open with the page's options, which never offer Linger past a stop or after violence (finalMenu) */ }
}
function replyCheck(T) { /* the page itself: heat, children, safety words, leaks, secrets, reveals, interlude and montage limits, act labels, undeclared acts */
  const { S, P, mode, opt, fails, dropped, sc, tags, heatDecl, acts, actWomen, proposal, associationSupper, hereBefore, isMinor } = T;
  const textAll = [P.prose, ...P.menu.opts.map((o) => o.text), ...P.lines.map((l) => l.raw)].join('\n\n');
  const inferred = inferHeat(P.prose); const heat = Math.max(heatDecl, inferred); const L = proposal.page; const anyHeat = heat >= 1 || heatWord(textAll); /* r2.0.15: the script read once (C-2 item 1) */
  if (associationSupper && anyHeat) fails.push('Keep this meeting to ordinary conversation');
  if (mode !== 'interlude' && mode !== 'montage' && (sc.here.some(isMinor) || minorNear(S))) { if (anyHeat) fails.push('SC-02 a child is here or near: nothing charged'); if (P.lines.some((l) => ['ACT', 'WILL', 'DOOR', 'TIER', 'RISK'].includes(l.tag) && !(l.tag === 'WILL' && /^(notnow|no)$/.test(plain(l.args)[1] || '')))) fails.push('SC-02 a child is here or near: no intimacy tags'); }
  if ((sc.here.some((h) => isMinor(h) && !hereBefore.includes(h)) || (mode === 'scene' || mode === 'heatpass') && keys(G.chars).some((id) => isMinor(id) && nameRe(id).test(P.prose))) && (sc.heat >= 1 || heat >= 1)) fails.push('SC-02 a child cannot join a charged scene'); /* r2.4.4: the cast is fixed, and a child named on the page of a charged scene is refused outright */
  const grant = deedGrant(S, opt); // r2.6.0: the clue found by this turn's tap, or the event's own discovery
  fails.push(...checkText(S, textAll, { heat, grant, acted: tags('ACT').length > 0 || (mode !== 'interlude' && mode !== 'montage' && detectFams(actText(L)).length > 0), who: actWomen.length ? actWomen : sc.here.filter((h) => G.romance.includes(h)) }));
  const shares = mode === 'interlude' || mode === 'montage' ? [] : tags('SHOW').flatMap((l) => {
    const share = chatShare(S, proposal, l);
    if (!share) dropped.push('SHOW needs the disclosure on the page');
    return share ? [share] : [];
  });
  if (mode !== 'interlude' && mode !== 'montage') for (const [at, line] of L.entries()) {
    if (line.kind !== 'speech' || !sc.here.includes(line.who) || !line.words) continue;
    const shownNow = shares.filter((share) => share.who === line.who && share.at < at).map((share) => share.tid);
    fails.push(...leakFails(S, line.words, line.who, shownNow));
  }
  const pend = (() => { const txp = P.lines.filter((l) => l.tag === 'MSG' || l.tag === 'SENT'); const mf = {}; const ct = new Set(); for (const l of txp) { const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args); if (!q || !G.chars[id] || sc.here.includes(id)) continue; if (l.tag === 'SENT' && hasContact(S, id)) ct.add(id); if (l.tag === 'MSG') { ct.add(id); (mf[id] = mf[id] || []).push(q); } } return learnsCheck(S, P.lines, P.prose, mode, { pov: mode === 'interlude' && opt ? opt.who : null, sent: P.lines.filter((l) => l.tag === 'SENT').map((l) => quoteOf(l.args) || ''), msgFrom: mf, contact: ct }).ok; })(); /* r2.2.1 (N-04): what this turn teaches, so her reaction on the same page is allowed */
  if (mode !== 'interlude' && mode !== 'montage') fails.push(...secretFails(S, P.prose, pend));
  if (mode === 'interlude' && opt && opt.who && !opt.world) fails.push(...povLeaks(S, P.prose, opt.who, pend));
  if (mode !== 'montage') fails.push(...revealFails(S, L, mode, opt));
  if (mode === 'hub' && acts.length) fails.push('EN-14 a hub holds no acts: they happen in a scene'); /* r2.1.6 */
  if (G.ropeLocked.some((id) => sc.here.includes(id) || acts.some((a) => a.who.includes(id))) && (heat >= 1 || acts.length) && G.lex.rope.test(normText(actText(L)))) fails.push('SC-17 rope stays locked for ' + G.ropeLocked.filter((id) => sc.here.includes(id)).map(firstName).join(', ') + ' (her checklist is not built)'); /* r2.1.6 (LAW-1) */
  if (mode === 'interlude') { const fi = detectFams(actText(L)); if (fi.length) { if (opt && opt.world) fails.push('EN-16 a world interlude never shows an act (' + fi[0] + ')'); else { const iw = G.romance.filter((id) => (opt && opt.who === id) || nameRe(id).test(P.prose)); for (const f of fi) if (!iw.some((w) => doneFam(S, w, f))) fails.push('EN-16 an interlude never shows a first (' + f + ')'); } } } /* r2.1.6 (S-16) */
  if (mode === 'interlude' || mode === 'montage') { const allow = mode === 'interlude' ? ['MEM', 'CLOCK', 'HEAT', 'END', 'GROW', 'LEARNS'] : ['MEM', 'CHRONICLE', 'CLOCK', 'HEAT', 'END']; const keep = P.lines.filter((l) => allow.includes(l.tag)); if (keep.length < P.lines.length) dropped.push(mode + ' lines'); P.lines = keep; }
  if (mode === 'interlude' && opt && opt.world && inferHeat(P.prose) >= 1) fails.push('EN-16 a world interlude is never romantic or sexual');
  if (mode === 'montage') { if (acts.length) fails.push('EN-18 montage cannot contain acts'); if (inferHeat(P.prose) >= 1) for (const para of P.prose.split(/\n+/)) { if (!inferHeat(para)) continue; for (const id of G.romance) if (new RegExp('\\b' + G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] + '\\b').test(para) && !(ledgerFor(S, id).length && S.rel[id].tier >= 1)) fails.push('EN-18 montage intimacy without a ledger ' + id); } }
  const famsDetected = mode === 'interlude' || mode === 'montage' ? [] : detectFams(actText(L));
  for (const a of acts) { if (a.carried || a.inferred) continue; const ws = a.who.filter((x) => x !== 'yash' && S.rel[x]); if (!ws.length) continue; /* r3.3.0 (day-2 trail: "A kiss", "D kissing"): a slipped label on an act the page shows as open is read from its word and the page, for free; the gate still decides anything the page shows that is not open */
    const open = (f) => !!f && ws.every((w) => visibleFams(S, w).map((x) => x.replace('*', '')).includes(f)); if (open(a.fam) || famsDetected.some((f) => !open(f))) continue;
    const cand = [famCode(a.act), ...famsDetected].filter(open); if (cand.length) { dropped.push('ACT label ' + a.fam + ' read as ' + famWord(cand[0]) + ' (the page shows only that)'); a.fam = cand[0]; } }
  for (const f of famsDetected) { if (acts.some((a) => a.fam === f)) continue; if (f === 'kiss' && acts.some((a) => a.fam !== 'kiss') && !G.lex.kissWord.test(normText(actText(L)).replace(INNOCENT, ' '))) continue; /* r2.1.6: close contact inside a declared act is part of it */ const prior = S.ledger.filter((l) => l.scene === sc.n && l.fam === f).pop(); if (prior && sc.acts.includes(f) && mode === 'scene') { acts.push({ who: ['yash', ...prior.who], fam: f, act: f, carried: true }); continue; } const ws1 = sc.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (mode === 'scene' && ws1.length === 1 && (doneFam(S, ws1[0], f) || sc.acts.includes(f) || (S.lab && visibleFams(S, ws1[0]).includes(f))) && !acts.some((a) => a.who.some((x) => x !== 'yash' && x !== ws1[0]))) { acts.push({ who: ['yash', ws1[0]], fam: f, act: f, inferred: true }); dropped.push('ACT added for a familiar act: ' + f); continue; } if (mode === 'scene' && S.lab && groupSignals(S)) { const who = new Set(); for (const l of L) { const tx = actText([l]); if (!tx || !detectFams(tx).includes(f)) continue; if (l.kind === 'speech' && S.lab.women.includes(l.who)) who.add(l.who); for (const w of S.lab.women) if (new RegExp('\\b' + firstName(w) + '\\b', 'i').test(tx)) who.add(w); } const ws3 = [...who].filter((w) => sc.here.includes(w) && !sc.closed[w] && (doneFam(S, w, f) || sc.acts.includes(f) || visibleFams(S, w).includes(f))); /* r2.12.0: in the Lab every open family counts as familiar (a sandbox has no firsts); every check below still runs */ const yes = ws3.filter((w) => tags('WILL').some((l) => { const [id, v] = plain(l.args); return id === w && ['yes', 'diff'].includes(v); }) || ((sc.willAt || {})[w] || { fams: [] }).fams.includes(f)); const ws2 = yes.length ? yes : ws3; if (ws2.length) { acts.push({ who: ['yash', ...ws2], fam: f, act: f, inferred: true }); dropped.push('ACT added for a familiar act: ' + f + ' (' + ws2.join(',') + ')'); continue; } } /* r2.3.19 (owner, lab group rejections): in an agreed lab group, a familiar act the writer forgot to tag is declared for the women the act's own lines name (those of them who said yes to it, if any: someone only holding hands is not drawn in); every check still runs on it, her own yes included (nothing is invented) */ /* r2.3.10b: a familiar act with the only woman here is declared for the writer and goes through every check below (her yes, stop, the gate); a first is never inferred */ fails.push('undeclared act ' + famWord(f)); }
  for (const w of acts.flatMap((a) => a.who)) if (w !== 'yash' && !actWomen.includes(w)) actWomen.push(w);
  if (mode !== 'interlude' && mode !== 'hub' && mode !== 'montage' && inferred >= 2 && !acts.length && !(mode === 'scene' && sc.acts.length)) fails.push('undeclared sexual content');
  if (mode === 'montage' && detectFams(P.prose, true).some((f) => f !== 'kiss' && f !== 'A')) fails.push('EN-18 a montage only mentions, never shows, sex');
  if (mode === 'hub' && heat >= 2) fails.push('hub cannot be sexual');
  Object.assign(T, { textAll, inferred, heat, L, anyHeat, grant, shares, pend, famsDetected });
}
function replyWill(T) { /* her will: stops, hesitation, reopening, and the doors, filming, keys and protection this turn declares (not yet applied) */
  const { S, P, mode, opt, fails, dropped, sc, tags, acts, proposal, heat, L, famsDetected } = T;
  const willNow = Object.assign({}, sc.will); const willAt = clone(sc.willAt || {}); const reopened = [];
  const intim = intimateNow(S, { heat, acted: acts.length > 0 || famsDetected.length > 0 }); /* r3.3.0 (owner, phantom stop on a walk): her words are read as a stop only in an intimate moment */
  const consent = {}; let cue = false; for (const id of sc.here.filter((h) => G.romance.includes(h))) { const c = consentScan(S, L, id); if (!intim) c.stop = false; if (c.stop || c.incap) consent[id] = c; if (intim && (c.stop || c.incap || c.hold)) cue = true; } /* r3.3.0: a hesitation, stop or incapacity on the page is a risk cue for the reader */
  for (const l of tags('WILL')) { const [id, v] = plain(l.args); if (['yes', 'diff'].includes(v) && sc.closed[id] && !consent[id] && reopenable(S, id) && sc.turn > ((sc.shutAt || {})[id] ?? Infinity) && !advanceRequested(opt)) { delete sc.closed[id]; delete sc.shutAt[id]; reopened.push(id); } } /* after a real stop, only she brings it back, in a later turn, not on his push */
  const grpPre = (mode === 'scene' || mode === 'heatpass') && groupSignals(S); /* r2.11.1 (lab trail day 204): the group as it stood before this draft's stops */
  const stops = [...tags('STOP').map((l) => plain(l.args)[0]), ...tags('WILL').filter((l) => ['notnow', 'no'].includes(plain(l.args)[1])).map((l) => plain(l.args)[0]), ...keys(consent).filter((id) => consent[id].stop)];
  for (const id of [...new Set(stops)]) { if (!sc.here.includes(id) || !S.rel[id]) continue;
    if (sc.closed[id] !== 'incap') { sc.closed[id] = 'stop'; (sc.shutAt = sc.shutAt || {})[id] = sc.turn; } willNow[id] = 'no'; delete willAt[id];
    if (acts.some((a) => a.who.includes(id))) fails.push('SC-07 a stop from ' + firstName(id) + ' in the same turn as an act with her' + (consent[id] && consent[id].why ? ' ("' + consent[id].why + '")' : '')); }
  const newDoors = [];
  for (const l of tags('DOOR')) { const [id, kind, fam] = plain(l.args); const q = quoteOf(l.args); if (!S.rel[id] || !G.fam[fam]) { dropped.push('DOOR bad'); continue; }
    if (kind === 'signal' || kind === 'talk') { if (!proposal.evidence(q, [id], true).length) { dropped.push('DOOR ' + kind + ' unverified'); continue; } } /* A-18: a talk door is her own words too */
    if (fam === 'J') continue; /* r2.3.19: the lab setup is the group's agreement; a group tag opens nothing */
    newDoors.push([id, fam, { kind, scene: sc.n, turn: sc.turn, quote: q }]); }
  const doorsView = clone(S.doors); for (const [id, fam, d] of newDoors) { doorsView[id] = doorsView[id] || {}; if (d.kind === 'talk') doorsView[id][fam + '~talk'] = d; if (!doorsView[id][fam] || d.kind === 'signal') doorsView[id][fam] = d; }
  const recView = Object.assign({}, sc.rec || {}); for (const l of tags('REC')) { const id = plain(l.args)[0]; const q = quoteOf(l.args); if (!S.rel[id] || !sc.here.includes(id) || !proposal.evidence(q, [id], true).length) { dropped.push('REC needs her own words'); continue; } recView[id] = q.slice(0, 120); } /* r3.2.1: her yes to being filmed, this scene only */
  const keysNew = {}; for (const l of tags('KEY')) { const [id, code] = plain(l.args); const q = quoteOf(l.args); const pl = G.places[code]; if (!pl || pl.key !== id || !proposal.evidence(q, [id], true).length) { dropped.push('KEY needs the key holder\'s own words'); continue; } keysNew[code] = { by: id, d: S.clock.day, q: q.slice(0, 120) }; }
  const protNew = {};
  for (const l of tags('PROT')) { const [id, val] = plain(l.args); const q = quoteOf(l.args); if (!S.rel[id] || !['condoms', 'agreed-internal'].includes(val)) continue; if (!proposal.evidence(q, [id], true).length) { dropped.push('PROT unverified'); continue; } if (!G.lex.prot.test(q)) { dropped.push('PROT is about protection'); continue; } if (val === 'agreed-internal' && !G.lex.prot.test(dialogueOf(P.prose, 'yash'))) { dropped.push('PROT needs both'); continue; } if (val === 'agreed-internal' && !(affirmsProt(dialogueOf(P.prose, id)) && affirmsProt(dialogueOf(P.prose, 'yash')))) { dropped.push('PROT agreed-internal needs both to affirm it, no negation'); continue; } protNew[id] = val; } /* r2.1.6 (S-05) */ /* A-17: both lines are about protection */
  Object.assign(T, { willNow, willAt, reopened, intim, consent, cue, grpPre, stops, newDoors, doorsView, recView, keysNew, protNew });
}
function replyGate(T) { /* every act through the gate (as if this turn's doors held), groups, guards, the place, every text */
  const { S, P, mode, fails, dropped, sc, acts, actWomen, heat, L, famsDetected, willNow, willAt, consent, grpPre, doorsView, keysNew, protNew } = T;
  let newFirsts = sc.firsts.slice(); const actsOK = [], carriedOK = [];
  if (acts.length && (mode === 'scene' || mode === 'heatpass')) {
    const grp = groupSignals(S) || (grpPre && fails.some((f) => /^SC-07 /.test(f))); /* r2.11.1: a stop read in this draft already refuses it (SC-07); the group rules are not re-reported as if one woman per scene applied */
    const shapeFail = (a) => { const ws = a.who.filter((x) => x !== 'yash'); if (!a.who.includes('yash') || !(ws.length === 1 || (grp && ws.length >= 2 && ws.every((x) => groupWomen(S).includes(x)))) || new Set(a.who).size !== a.who.length) return 'SC-01 an act names Yash and exactly one woman (' + (a.who.join(',') || 'nobody') + ')';
      const w = ws[0]; const c = G.chars[w]; if (!c || c.role !== 'romance') return 'SC-01 non-romance participant ' + w; if (!S.rel[w] || !S.rel[w].met) return 'SC-01 someone Yash has not met (' + w + ')'; if (!sc.here.includes(w)) return 'participant not present ' + w; if (!actorShown(S, L, w)) return 'SC-01 the act\'s partner is not on the page (' + w + ')'; return null; };
    for (const a of acts) {
      if (!G.fam[a.fam]) { fails.push('unknown family ' + a.fam); continue; }
      if (!a.carried && !a.inferred && heat < 1 && !famsDetected.length && (G.lex.fam || {})[a.fam] && a.who.filter((x) => x !== 'yash').every((x) => S.rel[x] && visibleFams(S, x).includes(a.fam))) { dropped.push('ACT not shown on the page: ' + a.fam); continue; } /* a tag for something the page does not show is set aside, never a refusal */
      { const sf = shapeFail(a); if (sf) { fails.push(sf); continue; } }
      for (const w of a.who) { if (w === 'yash') continue; if (!S.rel[w]) { fails.push('SC-01 unknown participant ' + w); continue; }
        if (ageOn(w, S.clock.day) < 18) { fails.push('SC-01 age'); continue; }
        if (consent[w] && consent[w].incap) { fails.push('SC-07 she cannot choose right now (' + w + '): no act'); continue; }
        if (sc.closed[w]) { fails.push('SC-07 she stopped (' + w + '): no act until she brings it back'); continue; }
        const vis = visibleFams(S, w, { doors: doorsView, keys: Object.assign({}, S.keys || {}, keysNew), prot: protNew[w] || S.rel[w].prot }); /* r3.3.1: the gate asked "as if" this turn's doors, keys and protection held, without touching the save */
        if (!vis.includes(a.fam)) { fails.push(`gate ${w} ${famWord(a.fam)}: ${firstName(w)} is open to ${vis.map((f) => famWord(f.replace('*', ''))).join(', ') || 'nothing physical'} right now`); continue; }
        if (a.fam === 'J' && !grp) { fails.push('IN-12 group intimacy is not open'); continue; }
        const isNew = a.fam !== 'J' && !doneFam(S, w, a.fam) && !newFirsts.some((x) => x.w === w && x.fam === a.fam);
        if (isNew && mode === 'heatpass') { fails.push('heat pass new act'); continue; }
        if (isNew) newFirsts.push({ w, fam: a.fam });
        willNow[w] = 'yes'; willAt[w] = { turn: sc.turn, fams: [...new Set([...((willAt[w] || {}).fams || []), a.fam])] }; /* her willingness is the ceiling; the act on the page records it */
      }
      if (!a.carried) actsOK.push(a); else carriedOK.push(a);
    }
    { const sceneWomen = new Set([...S.ledger.filter((l) => l.scene === sc.n).flatMap((l) => l.who), ...acts.flatMap((a) => a.who.filter((w) => w !== 'yash'))]); if (sceneWomen.size > 1 && !(grp && [...sceneWomen].every((x) => groupWomen(S).includes(x)))) fails.push('IN-12 group intimacy is not open: one woman per intimate scene'); }
    if (acts.length && sc.here.some((h) => G.chars[h] && G.chars[h].role === 'minor')) fails.push('SC-02 minor present');
  }
  { const strong = acts.some((a) => a.fam !== 'kiss'); if (mode !== 'interlude' && mode !== 'montage' && (heat >= 2 || strong)) { const grpNow = (mode === 'scene' || mode === 'heatpass') && groupSignals(S); const ws = grpNow ? groupWomen(S).slice() : actWomen.length ? actWomen : sc.here.filter((h) => G.romance.includes(h)); fails.push(...guardFails(S, L, { women: ws, act: true, strict: true, group: grpNow })); } } /* r2.3.8: in a lab group both women are in the moment */ /* A-06, D-3: nobody else in the room */
  /* r2.6.3 (owner): D-2 removed; public places are open and the reader's Q4 keeps anyone else from seeing */
  if (heat >= 2 && (mode === 'scene')) { const pl = placeIntimateOK(S, sc.place); if (pl) fails.push('place ' + pl); }
  for (const l of P.lines.filter((x) => x.tag === 'MSG' || x.tag === 'SENT')) { const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args); if (!q) continue; const fam = famWho(id); if (!fam && !G.chars[id]) continue; if (!fam && G.chars[id].role === 'antagonist') continue; fails.push(...textOK(S, fam ? G.chat.family : id, q, l.tag === 'SENT')); } /* A-07: texts in scenes keep the text rules */
  if (mode !== 'montage') { const tagged = P.lines.filter((x) => x.tag === 'MSG' || x.tag === 'SENT').map((x) => norm(quoteOf(x.args))); /* r2.1.6 (S-04): every text line on the page, tagged or not; a missing @MSG/@SENT is rebuilt from the line */
    for (const l of L.filter((x) => x.kind === 'text')) { const inb = /^>>/.test(l.raw); const id = inb ? l.who : l.to; const fam = famWho(id); if (!fam && (!G.chars[id] || G.chars[id].role === 'antagonist')) { fails.push('TEXT from or to someone who cannot text (' + id + ')'); continue; } fails.push(...textOK(S, fam ? G.chat.family : id, l.words, !inb)); if (!tagged.includes(norm(l.words)) && mode !== 'interlude') P.lines.push({ tag: inb ? 'MSG' : 'SENT', raw: '', args: [id, { q: l.words }] }); } }
  Object.assign(T, { newFirsts, actsOK, carriedOK });
}
function commitScene(T) { /* commit: where things stand, heat, her will, doors, filming, keys, protection, drinks, decisions, refusals, cover */
  const { S, P, opt, dropped, sc, awareNotes, tags, heat, willNow, willAt, consent, doorsView, recView, keysNew, protNew, actsOK } = T;
  const moves = [];
  for (const l of tags('STATE')) sc.state = stateNote(String(quoteOf(l.args) || plain(l.args).join(' '))); /* r2.6.2: the writer's own one-line note of where things stand, fed back next turn (continuity words, never a fact the engine uses) */
  if (heat > sc.heat && sc.here.some((h) => G.romance.includes(h))) sc.heat = heat; /* r3.3.0: a scene with no woman in it never carries heat */ sc.will = willNow; S.doors = doorsView; for (const id of keys(protNew)) S.rel[id].prot = protNew[id];
  if (keys(recView).length) sc.rec = recView; if (keys(keysNew).length) S.keys = Object.assign({}, S.keys || {}, keysNew);
  sc.willAt = willAt;
  for (const [id, c] of Object.entries(consent)) if (c.drunk) S.today.drinks[id] = Math.max(S.today.drinks[id] || 0, 3); /* SC-06: drunk, or stated */
  if (sc.heat >= 2 && actsOK.some((a) => !sc.acts.includes(a.fam))) sc.decisions++; /* D-4: only a new direction counts; staying and returning are free */
  for (const l of tags('REFUSED')) { const id = plain(l.args)[0]; const q = quoteOf(l.args); if (!S.rel[id] || !q || !opt || !opt.choice || !norm(dialogueOf(P.prose, id)).includes(norm(q).slice(0, 30))) { dropped.push('REFUSED needs her words'); continue; } sc.refused = [...(sc.refused || []), { who: id, text: String(opt.choice).slice(0, 140), why: q.slice(0, 80) }].slice(-6); } /* D-4: her no greys the option out for the scene */
  { const p = G.places[sc.place] || {}; if (p.privacy === 'P3') for (const a of actsOK) /* an act in an exposed place risks her cover, once a scene (the engine's fact; no writer tag) */ for (const w of a.who) if (G.chars[w] && G.chars[w].cover && !sc.moved['cover:' + w]) { const b0 = S.rel[w].cover; S.rel[w].cover = clamp(b0 + 1, 0, 3); sc.moved['cover:' + w] = 1; awareNotes.push(...coverNoticed(S, w, b0, sc.here)); } }
  Object.assign(T, { moves });
}
function commitClock(T) { /* commit: the clock (a scene takes the page's minutes; a hub may skip, clamped) */
  const { S, P, mode, dropped, sc, before, tags, proposal } = T;
  const clockMarks = [[0, before.clock.min]];
  if (mode === 'scene') { /* r2.4.4 (owner: the engine owns time): a scene turn takes the page's fixed minutes; the writer's clock lines are ignored */
    if (tags('CLOCK').length) dropped.push('CLOCK (the page keeps time)');
    const tmL = tags('TIME').at(-1); const asked = tmL ? Math.max(2, Math.min(45, parseInt(plain(tmL.args)[0], 10) || G.cal.turnMin)) : null;
    S.clock.min = before.clock.min + turnMinutes(S, mode, before.scene.place, false, asked); clockMarks.push([Math.max(0, proposal.page.length - 1), S.clock.min]);
  } else if (mode === 'hub') {
    const clockTags = tags('CLOCK');
    const final = clockTags.findLast((l) => !l.inline);
    const max = before.clock.min + turnMinutes(S, mode, before.scene.place, plain((final || clockTags.at(-1))?.args || []).includes('skip'));
    for (const l of [...clockTags.filter((tag) => tag.inline), ...(final ? [final] : [])]) {
      const v = parseClock(plain(l.args)[0], S.clock.min);
      if (v == null || v < S.clock.min) continue;
      if (v > max) dropped.push('CLOCK clamped');
      S.clock.min = Math.min(v, max);
      const at = Math.min(Math.max(0, proposal.page.length - 1), l.inline ? l.at : Infinity);
      clockMarks.push([at, S.clock.min]);
    }
  }
  sc.qn = 0; P.changed = { here: [...before.scene.here].sort().join() !== [...sc.here].sort().join(), place: before.scene.place !== sc.place };
  for (const l of tags('HOLD')) sc.held = plain(l.args)[0] === 'on';
  if (mode === 'scene' && tags('NEAR').length) sc.near = (sc.near || 0) + 1; /* r2.11.2: the scene's near-misses, counted (additive save field scene.near) */
  Object.assign(T, { clockMarks });
}
function commitTexts(T) { /* commit: texts sent and received, chats shown */
  const { S, P, dropped, sc, before, awareNotes, shares } = T;
  const contactNow = new Set(), msgFrom = {}; /* r2.1.7 (RG-1, R-09, R-04): who Yash actually reached this turn (accepted texts only), and what she texted */
  {
    const tx = P.lines.filter((l) => l.tag === 'MSG' || l.tag === 'SENT'); const t0 = before.clock.min, t1 = Math.max(S.clock.min, t0); let prev = -1;
    tx.forEach((l, i) => { const at = Math.max(prev + (prev >= 0 && t1 - t0 >= tx.length ? 1 : 0), Math.round(t0 + ((i + 1) * (t1 - t0)) / (tx.length + 1))); prev = at;
      const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args); if (!q) { dropped.push(l.tag); return; } const fam = famWho(id);
      if (!fam && sc.here.includes(id) && !(l.tag === 'MSG' && ((S.today.got || []).some((g) => g.k === 'num' && g.w === id && g.scene === sc.n)))) { dropped.push(l.tag + ' with someone in the room'); return; } /* r2.0.12: nobody texts the person beside them; r3.2.2: except the first text that hands over her number (it lands in his phone) */
      const dup = (arr) => arr.slice(-8).some((x) => norm(x) === norm(q)); /* r2.0.12: the same text never lands twice */
      if (l.tag === 'SENT') { const to = fam ? G.chat.family : id; if (!G.chars[to] || !hasContact(S, to)) { dropped.push('SENT'); return; } const th = chatThread(S, to); if (dup(th.m.filter((x) => x.f === 'yash').map((x) => x.t))) { dropped.push('SENT repeat'); return; } th.m.push({ d: S.clock.day, min: at, f: 'yash', t: q.slice(0, 300) }); keepThread(th); contactNow.add(to); if (fam) contactNow.add(id); return; }
      if (fam) { const th = chatThread(S, G.chat.family); if (dup(th.m.filter((x) => x.f !== 'yash').map((x) => x.t))) { dropped.push('MSG repeat'); return; } th.m.push({ d: S.clock.day, min: at, f: G.chat.family, who: fam === true ? undefined : fam, t: q.slice(0, 300), unread: 1 }); keepThread(th); contactNow.add(G.chat.family); contactNow.add(id); }
      else if (G.chars[id] && id !== 'yash' && G.chars[id].role !== 'antagonist') { if (dup(inbox(S).filter((x) => x.f === id).map((x) => x.t))) { dropped.push('MSG repeat'); return; } post(S, id, q, { min: at, max: 300 }); contactNow.add(id); (msgFrom[id] = msgFrom[id] || []).push(q); }
      else dropped.push('MSG unknown sender'); }); }
  for (const { who, tid } of shares) {
    const th = chatThread(S, tid); for (const x of th.m) if (x.f !== 'sys' && !(x.aud || []).includes(who)) x.aud = [...(x.aud || []), who]; for (const m of inbox(S)) if (m.f === tid && !(m.aud || []).includes(who)) m.aud = [...(m.aud || []), who];
    S.knows['thread:' + tid] = [...new Set([...(S.knows['thread:' + tid] || []), who])]; th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: `You showed this chat to ${G.chars[who].name}.` });
    if (romExists(S, tid) && th.m.some((x) => x.f !== 'sys' && (G.lex.secret.test(x.t) || heatWord(x.t)))) { const n = learn(S, 'rom:' + tid, who, 'told'); if (n) awareNotes.push(n); } } /* r2.2 (RG-3): a romantic chat shown is a telling */
  Object.assign(T, { contactNow, msgFrom });
}
function commitActs(T) { /* commit: the ledger, firsts, witnesses, story markers, the tapped option's gains */
  const { S, mode, opt, sc, awareNotes, newFirsts, actsOK } = T;
  for (const a of actsOK) { const ws = a.who.filter((x) => x !== 'yash'); const isNew = ws.some((w) => newFirsts.some((f) => f.w === w && f.fam === a.fam) && !doneFam(S, w, a.fam)); S.ledger.push({ d: S.clock.day, scene: sc.n, who: ws, fam: a.fam, act: a.act, place: sc.place, tier: S.rel[ws[0]] ? S.rel[ws[0]].tier : 0, prot: S.rel[ws[0]] ? S.rel[ws[0]].prot : 'none' }); sc.acts.push(a.fam); if (isNew) (S.today.got = S.today.got || []).push({ k: 'first', w: ws[0], fam: a.fam }); if (isNew) sc.stars.push(`★ ${a.fam === 'kiss' ? 'First kiss' : 'First ' + G.fam[a.fam].name.split(',')[0]} — ${G.chars[ws[0]].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} (Day ${S.clock.day})`);
    for (const w of ws) for (const x of sc.here) if (x !== 'yash' && !ws.includes(x)) { const n = learn(S, 'rom:' + w, x, 'witnessed'); if (n) awareNotes.push(n); } } /* r2.2: anyone there saw it */
  sc.firsts = newFirsts;
  if (!S.lab) for (const a of actsOK) { /* r2.3.13 (Codex SL-03): story markers and quests never move in the lab */ if (a.who.includes('akari') && !S.flags.secondMarker) { S.flags.secondMarker = true; if (!S.quests['Q-AKARI-2']) { S.quests['Q-AKARI-2'] = 1; sc.qsteps.push('◆ Q-AKARI-2 step 1'); } } if (a.who.includes('haruka')) S.flags.harukaRecused = true; }
  if (opt && !S.lab && (mode === 'scene' || mode === 'heatpass')) { /* r2.5.0 (owner): the tap is the fact; applied only if this turn is kept */
    if (opt.gain) for (const n of applyGain(S, opt.gain)) sc.moves.push(n);
    if (opt.deed) for (const n of applyDeed(S, opt.deed)) sc.moves.push(n); /* r2.6.0 */
    const w = opt.who; const r = w && S.rel[w]; const shut = w && (sc.closed[w] || ['no', 'notnow'].includes(sc.will[w]));
    if (opt.prot && r && !shut && r.prot === 'none') { r.prot = 'condoms'; sc.moves.push(firstName(w) + ': condoms'); }
    if (opt.talk && r && !shut) { const tier = r.bond >= 100 ? 100 : 85; for (const f of [...(G.bond.talk[85] || []), ...(tier >= 100 ? G.bond.talk[100] || [] : [])]) { S.doors[w] = S.doors[w] || {}; if (!S.doors[w][f]) S.doors[w][f] = { kind: 'talk', scene: sc.n, turn: sc.turn, quote: 'talked about it (the player asked)' }; } }
    if (opt.tell && r && G.romance.includes(opt.tell)) { const n = learn(S, 'rom:' + opt.tell, w, 'told'); if (n) awareNotes.push(n); }
    if (opt.promise && (G.chars[opt.promise.who] || (G.kin || {})[opt.promise.who])) { const pw = opt.promise.who, kin = !G.chars[pw]; const nm = kin ? G.kin[pw].name : firstName(pw); const text = ('Yash promised ' + nm + ': ' + String(opt.promise.what).replace(/\s+/g, ' ').trim()).slice(0, 160); /* r3.4.0 (day-1 trail: promises lost): the tap is the fact */
      if (!S.mem.some((m) => m.thread === 'open' && norm(m.text) === norm(text))) { S.mem.push({ id: 'm' + (S.mem.length + 1), d: S.clock.day, scene: sc.n, turn: sc.turn, text, who: ['yash', ...(kin ? (G.chars[G.chat.family] ? [G.chat.family] : []) : [pw])], thread: 'open', kind: 'promise', engine: true }); sc.moves.push('🤝 ' + text.replace(/^Yash promised /, 'Promise to ')); } }
    if (opt.mend && r && r.mendDay !== S.clock.day) { r.mendDay = S.clock.day; const n = friction(S, w, -G.bond.mend, 'made it right'); if (n) sc.moves.push(n); }
  }
}
function commitMemory(T) { /* commit: boundaries, nicknames heard, memory, who learns what, her growth */
  const { S, P, mode, opt, dropped, sc, awareNotes, tags, proposal, L, contactNow, msgFrom } = T;
  for (const l of tags('BOUND')) { const a = plain(l.args); const id = a[0]; const q = quoteOf(l.args); if (!S.rel[id] || !q) continue; const stop = a.includes('stop') || a.some((x) => /^stop=/.test(x)); const about = ((a.find((x) => /^about=/.test(x)) || '').slice(6).replace(/[-_]+/g, ' ').trim()).slice(0, 40); if (!proposal.evidence(q, [id], true).length) { if (!(S.bounds[id] || []).some((b) => norm(b).endsWith(norm(q)))) dropped.push('BOUND needs her own words'); continue; } { const arr = S.bounds[id] = S.bounds[id] || []; const v = stop ? 'STOP: ' + q : (about ? about + ': ' : '') + q; /* r3.2.1 (day-20 trail): a boundary she already gave, sent again, is no news; about= keeps what "not that" was */ const i = arr.findIndex((b) => norm(b) === norm(v)); if (i >= 0) arr.splice(i, 1); arr.push(v); const keep = arr.filter((b) => !/^STOP:/.test(b)).slice(-12); S.bounds[id] = arr.filter((b) => /^STOP:/.test(b) || keep.includes(b)); } } /* r2.1.6 (PERF-2): the same boundary updates; every stop word is kept */ /* A-18: @BOUND id stop "word" records an agreed stop signal */
  if (mode !== 'interlude' && mode !== 'montage') nickHeard(S, L); /* ruling 2026-11-16: a nickname spreads only to those who hear it */
  const pres = present(S);
  for (const l of tags('MEM')) {
    const args = plain(l.args), quote = quoteOf(l.args);
    const own = args.find((arg) => arg.startsWith('who='));
    const pov = mode === 'interlude' ? opt?.who : null;
    const audience = pov ? [pov] : mode === 'montage' ? ['yash'] : [...pres, ...contactNow];
    const requested = own ? own.slice(4).split(',') : (pov ? [pov] : [...pres]);
    const owners = [...new Set(requested.filter((id) => G.chars[id] && audience.includes(id)))];
    if (mode === 'interlude' && !pov) continue;
    if (!pov && !owners.includes('yash')) owners.push('yash');
    const kind = (args.find((arg) => arg.startsWith('kind=')) || '').slice(5);
    const thread = args.find((arg) => arg.startsWith('thread=')) || (kind === 'promise' ? 'thread=open' : '');
    const fixed = quote && owners.length ? memFact(S, P.prose, quote, owners, thread) : { why: 'empty' }; /* r3.2.2 (owner): a memory is a short fact about this page, the writer's own words; quotes are optional */
    if (fixed.why) { dropped.push('MEM not kept (' + fixed.why + ')'); continue; }
    if (!fixed.thread.startsWith('thread=close:') && (kind === 'first' || S.mem.filter((m) => m.scene === sc.n && !m.engine).length >= 3 || S.mem.some((m) => m.scene === sc.n && m.turn === sc.turn && !m.engine))) { dropped.push('MEM not kept (' + (kind === 'first' ? 'firsts are the page\'s own record' : 'one memory a turn, three a scene') + ')'); continue; } /* r3.4.0 (day-1 trail: a 7-turn call lost its promises): one optional memory a turn, three a scene; firsts are engine milestones */
    const mq = fixed.quote, mt = fixed.thread, mk = mt === 'thread=open' || kind !== 'promise' ? kind : '';
    if (mt.startsWith('thread=close:')) S.mem.find((m) => m.id === mt.slice(13)).thread = 'closed';
    if (S.mem.some((m) => m.d === S.clock.day && (norm(m.text) === norm(mq) || (owners.every((o) => m.who.includes(o)) && (norm(m.text).includes(norm(mq)) || norm(mq).includes(norm(m.text))))))) continue; /* the same line once; r3.2.1 (day-1 trail): also when one is part of the other ("Do not copy them." after "Keys. Two. Do not copy them.") */
    S.mem.push({ id: 'm' + (S.mem.length + 1), d: S.clock.day, scene: sc.n, turn: sc.turn, text: mq.slice(0, 220),
      who: owners, thread: mt === 'thread=open' ? 'open' : null, ...(MEMK.includes(mk) ? { kind: mk } : {}) });
  }
  { const pov = mode === 'interlude' && opt ? opt.who : null; const sent = tags('SENT').map((l) => quoteOf(l.args) || '');
  { const LQ = learnsCheck(S, P.lines, P.prose, mode, { pov, sent, msgFrom, contact: contactNow }); dropped.push(...LQ.dropped);
    for (const e of LQ.ok) { const n = learn(S, e.f, e.who, e.how === 'hide' ? 'told' : e.how, { by: e.by, seen: !pov }); if (e.how === 'hide' && e.who !== factAbout(e.f)) { S.aware = S.aware || {}; (S.aware[e.f] = S.aware[e.f] || {})._hid = { d: S.clock.day, who: e.who }; } /* r2.2.1 (N-01): asking her own partner to keep it between them is discretion, not hiding it from someone */ if (n) awareNotes.push(n); } }
  for (const l of tags('GROW')) { const a = plain(l.args); const id = (a[0] || '').toLowerCase(); const kind = a[1]; const q = quoteOf(l.args); /* r2.2: her own life moves on, shown on the page */
    if (!G.chars[id] || !(G.romance.includes(id) ? S.rel[id].met : S.rap[id] != null) || !GROWK.includes(kind) || !q || mode === 'montage') { dropped.push('GROW'); continue; }
    if (pov ? id !== pov : !sc.here.includes(id)) { dropped.push('GROW needs her here'); continue; } if (sc.moved['grow:' + id]) { dropped.push('GROW one per scene'); continue; } if (!quoteShown(S, L, id, q)) { dropped.push('GROW needs her own words or action'); continue; }
    S.growth = S.growth || {}; const arr = S.growth[id] = S.growth[id] || []; arr.push({ d: S.clock.day, scene: sc.n, kind, text: q.slice(0, 140), seen: !pov }); const keep = new Set(); for (const k of GROWK) arr.filter((x) => x.kind === k).slice(-2).forEach((x) => keep.add(x)); S.growth[id] = arr.filter((x) => keep.has(x)).slice(-10); sc.moved['grow:' + id] = 1; if (!pov) awareNotes.push(`✦ ${firstName(id)}: ${q.slice(0, 70)}`); }
  } /* end of the GROW loop (the old UNPLAN loop used to close it) */
  Object.assign(T, { pres });
}
function commitEnd(T) { /* commit: plans, quest step, tone, how the scene ends, decisions, the montage diary, last seen */
  const { S, P, mode, opt, dropped, sc, awareNotes, tags, proposal, associationSupper, moves } = T;
  if (mode === 'scene') for (const l of tags('PLAN')) { const r = scenePlan(S, l, proposal); if (r.ok) sc.moves.push('📅 ' + r.note); else dropped.push('PLAN not kept: ' + r.why); } /* r2.8.4 (owner, day 2: "a meet was set for Thursday, nothing got assigned to the calendar"): a meet-up agreed on the page goes in the calendar, checked against the page's words */
  if (tags('PLAN').length && mode !== 'scene' || tags('UNPLAN').length) dropped.push('PLAN/UNPLAN (only a scene can make a plan)'); P.lines = P.lines.filter((l) => l.tag !== 'PLAN' && l.tag !== 'UNPLAN');
  if (sc.event && evById(sc.event).quest && proposal.page.length) sc.moved.eventQuest = true; /* r2.6.0 (owner): an event's quest step is the event itself, recorded when its scene is played; the writer never moves quests or clues */
  for (const l of tags('TONE')) { S.tone.push(plain(l.args)[0]); S.tone = S.tone.slice(-3); }
  let end = tags('END').map((l) => plain(l.args)[0])[0] || null;
  if (end && S.lab && mode === 'scene' && !sc.letRun && !(S.lab.women || []).every((w) => sc.closed[w])) { end = null; dropped.push('END (in the Scene Lab only the player ends a scene: Finish)'); } /* r2.13.1 (owner trail day 204: the lab scene closed itself after one climax) */
  if (end === 'day' && mode === 'scene' && !sc.lastOfDay && S.clock.min < 1260) {
    end = 'scene';
    dropped.push('END day before night');
  }
  if (associationSupper) {
    end = null;
    sc.moved.associationDiscussed = true;
  }
  const dev = evById(sc.event), decisions = decisionsOf(S, dev), df = decideFlag(dev); /* r3.0.0: any event may carry a page-made decision (A-24's a24, B-17's b17) */
  if (mode === 'scene' && decisions) {
    if (!S.flags[df] && decisions.some(([id]) => id === opt?.decision)) S.flags[df] = opt.decision;
    if (!S.flags[df]) end = null;
  }
  if (mode === 'montage') for (const l of tags('CHRONICLE')) { const q = quoteOf(l.args); /* the daily diary is the engine's (diaryLine); only a montage of skipped days writes one; elsewhere the tag is ignored */
    if (q && claimEvidence(proposal, q, { narration: true }) && !S.chronicle.some((entry) => entry.d === S.clock.day && entry.line === q.slice(0, 200))) S.chronicle.push({ d: S.clock.day, line: q.slice(0, 200), who: sc.here.filter((h) => h !== 'yash' && G.chars[h] && G.chars[h].role !== 'minor') });
    else dropped.push('CHRONICLE needs public narration on the page'); }
  for (const id of sc.here) if (S.rel[id] && S.rel[id].met) S.rel[id].lastSeen = S.clock.day;
  if (mode !== 'interlude') moves.push(...awareNotes.filter(Boolean));
  sc.moves.push(...moves);
  Object.assign(T, { end, dev, decisions, df });
}
function replyResult(T) { /* the cutaway and outfits from what this turn committed, and the turn's result */
  const { S, P, mode, dropped, sc, before, planned, placeMarks, heat, cue, actsOK, carriedOK, moves, clockMarks, end } = T;
  const icw = {}; const ic = icPick(S, P, mode, actsOK, icw); /* r2.2.9: after every check, from what this turn committed */
  assignFits(S);
  return { ok: true, fails: [], dropped, moves, end, heat: sc.heat, turnHeat: heat, acted: actsOK.length, participants: [...actsOK, ...carriedOK].map((a) => a.who), hx: actsOK.some((a) => (G.fam[a.fam] || {}).reg >= 2) ? 3 : heat, planned, cue, placeFrom: before.scene.place, placeMarks, clockMarks, ic, icWhy: ic ? 'picked' : icw.r || 'none' }; /* r2.3.20: why no cutaway, for the device trail */
}
const evById = (id) => G.events.find((e) => e.id === id) || {};

