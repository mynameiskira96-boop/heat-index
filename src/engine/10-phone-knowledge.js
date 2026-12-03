/* ---------- phone chat (r1.2) ---------- */
/* ---------- r2.2 "Bonds and growth": one knowledge registry (RL-21, RL-22, A-23, RG-2…RG-7) ----------
   S.aware[fact][who] = { s: 'knows'|'suspects'|null, how: told|found|witnessed|suspects|seeded, by, d, scene, lied, owned, hit, seen }
   Facts: 'rom:<woman>' (Yash and she are together: exists once the ledger holds an act with her) and the secrets in G.secrets.
   Every check, prompt and screen asks awareOf(); consequences apply once (hit). */
const MEMK = ['promise', 'concern', 'first', 'moment', 'boundary'], LEARNK = ['told', 'lied', 'hide', 'found', 'suspects'], GROWK = ['goal', 'habit', 'opinion', 'progress', 'toward'];
/* r2.2.1 (Codex N-02, RG-2): words count as evidence only when they are about the fact itself */
function personRe(w) { const c = G.chars[w]; return new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i'); }
const ROMEV = /\b(together|seeing \w+|couple|an item|involved with|girlfriend|boyfriend|in love|lovers?|dating|dated|about (you|yash|him|me) and|(you|yash|him) and \w+ (are|were)\b|\w+ and (you|yash|him) (are|were)\b)/i;
function romWords(t) { return G.lex.secret.test(t) || heatWord(t) || ROMEV.test(t); }
function factEvidence(f, text) { const t = String(text || ''); const m = /^rom:(\w+)$/.exec(f || ''); if (m) return personRe(m[1]).test(t) && romWords(t); const sx = (G.secrets || {})[f]; return !!(sx && sx.ev && sx.ev.test(t)); }
function romMem(m, w) { return personRe(w).test(m.text) && /\byash\b/i.test(m.text) && romWords(m.text); } /* a memory about the two of them, not one that only names her */
function holder(texts, q) { const nq = norm(q || ''); if (!nq) return ''; return texts.find((t) => (' ' + norm(t || '') + ' ').includes(' ' + nq + ' ')) || ''; }
function learnsCheck(S, lines, prose, mode, ctx) {
  const out = [], dropped = []; const sc = S.scene; const pov = ctx.pov; const L = scriptLines(prose); const spoken = (id) => L.filter((x) => x.kind === 'speech' && x.who === id).map((x) => x.raw.replace(/^\{\w+\}\s*/, ''));
  for (const l of lines.filter((x) => x.tag === 'LEARNS')) { const a = plain(l.args); const q = quoteOf(l.args); const who = (a[0] || '').toLowerCase(); let f = a[1] || ''; const how = a[2]; const bw = f.replace(/^rom:/, ''); if (G.romance.includes(bw)) f = 'rom:' + bw;
    if (!G.chars[who] || !factOK(S, f) || !LEARNK.includes(how) || !q || mode === 'montage') { dropped.push('LEARNS'); continue; } const sx = (G.secrets || {})[f];
    if (pov ? who !== pov : !(who === 'yash' || sc.here.includes(who) || ctx.contact.has(who))) { dropped.push('LEARNS needs her here'); continue; }
    let src = '';
    if (how === 'told' || how === 'lied' || how === 'hide') { const teller = sx ? sx.owner : 'yash'; if (pov || (sx && how !== 'told')) { dropped.push('LEARNS told'); continue; } src = holder([...spoken(teller), ...(teller === 'yash' ? ctx.sent : ctx.msgFrom[teller] || [])], q); if (!src) { dropped.push('LEARNS needs the teller\'s own words'); continue; } }
    else { if (sx && sx.tellOnly && how === 'found') { dropped.push('LEARNS hers to tell'); continue; } src = holder(String(prose || '').split('\n'), q); if (!src) { dropped.push('LEARNS not shown'); continue; } }
    if (how !== 'lied' && how !== 'hide' && !factEvidence(f, src)) { dropped.push('LEARNS the words are not about it'); continue; } /* r2.2.1 (N-02): the line must be about this fact */
    const by = (a.find((x) => /^by=/.test(x)) || '').slice(3); out.push({ who, f, how, q, sx, by: how === 'found' ? (G.chars[by] ? by : null) : (sx ? sx.owner : 'yash') }); }
  const rank = (e) => (e.how === 'lied' || e.how === 'hide' ? 0 : 1); out.sort((p, q) => rank(p) - rank(q)); /* r2.2.1 (N-05): a lie or a request to hide it is settled before any finding-out in the same turn */
  return { ok: out, dropped }; }
function prospectKnows(e) { return e.how === 'told' || e.how === 'found'; }
function chatShare(S, proposal, tag) {
  const [who, thread] = plain(tag.args);
  const tid = famWho(String(thread || '').toLowerCase()) ? G.chat.family : String(thread || '').toLowerCase();
  if (!who || who === 'yash' || !S.scene.here.includes(who) || !G.chars[tid] || tid === who ||
      !threadsOf(S)[tid]) return null;
  const q = quoteOf(tag.args);
  const owner = tid === G.chat.family ? /\b(?:family|parivaar)\b/i : nameRe(tid);
  if (!owner.test(q) || !nameRe(who).test(q) || !/\b(?:chat|thread|messages?)\b/i.test(q)) return null;
  const read = /^(?:show|shows|showed|display|displays|displayed|read|reads)\b/i;
  const item = proposal.evidence(q).find(({ line }) => {
    if (line.kind !== 'narr' && !(line.kind === 'speech' && line.who === 'yash')) return false;
    if (!line.action || !norm(line.action).includes(norm(q))) return false;
    const subject = /^\s*(?:you|yash)\s+/i.exec(q);
    return (subject || line.who === 'yash') && read.test(q.slice(subject?.[0].length || 0).trim());
  });
  return item ? { who, tid, at: item.index } : null;
}
function memFix(S, proposal, quote, owners, thread) { /* r2.8.4: a memory the writer quoted loosely is kept in the page's own words: the whole quote, else its longest sentence shown on the page, else the owner's line it paraphrases; a thread=open with no promise in it becomes a plain memory. Never invents: every kept text is on the page. */
  if (memoryClaim(S, proposal, quote, owners, thread)) return { quote, thread };
  if (thread.startsWith('thread=close:')) return null;
  const tries = [quote, ...(quote.match(/[^.!?…]+[.!?…]*/g) || []).map((x) => x.trim()).filter((x) => x.split(/\s+/).length >= 3).sort((a, b) => b.length - a.length)];
  for (const id of owners) { const l = nearLine(proposal.page, id, quote); if (l) tries.push(l); }
  for (const q of tries) { if (thread === 'thread=open' && memoryClaim(S, proposal, q, owners, thread)) return { quote: q, thread }; if (memoryClaim(S, proposal, q, owners, '')) return { quote: q, thread: '' }; }
  return null; }
function memoryClaim(S, proposal, quote, owners, directive) {
  if (directive === 'thread=open') return /\b(i|we)\s+(promise|swear|commit|will)\b|\b(i|we)['’]ll\b/i.test(quote) && proposal.evidence(quote, owners, true).length > 0;
  if (!directive.startsWith('thread=close:')) return !directive && proposal.shown(quote, owners);
  const earlier = S.mem.find((m) => m.id === directive.slice(13) && m.thread === 'open');
  if (!earlier) return false;
  const terms = norm(earlier.text).split(' ').filter((word) => word.length > 3 && !QSTOP.test(word));
  if (!terms.some((word) => norm(quote).split(' ').includes(word))) return false;
  const audience = earlier.who.filter((id) => owners.includes(id) && id !== 'yash');
  if (earlier.who.every((id) => id === 'yash')) return proposal.evidence(quote, ['yash'], true).length > 0; /* r3.2.1 (day-1 trail): a promise only Yash holds (made in a text to his family: "I will call tonight") closes on his own line on the page that names it; it could never close before, so the reminder stayed after he called */
  const settled = /\b(?:thank(?:s| you) for|done|fulfilled|settled|off the hook|already)\b|\b(?:[A-Za-z]{3,}ed|brought|came|went|made|read|gave|paid|sent|kept|put|took)\b/i;
  return audience.length > 0 && earlier.who.every((id) => id === 'yash' || owners.includes(id)) &&
    claimEvidence(proposal, quote, { actors: [...audience, 'yash'], audience: earlier.who, completed: true, match: settled });
}
function planLocationWhy(slot, place) {
  if (slot && !Object.hasOwn(G.cal.slots, slot)) return 'unknown time slot';
  if (place && place !== '-' && !Object.hasOwn(G.places, place)) return 'unknown place';
  return '';
}
const DOWF = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function whenOf(S, text) { /* r2.8.4: "2026-04-09 15:00", "Thu 9 Apr 15:00", "Thursday 3pm", "tomorrow 18:30" → {day, at} (at in game minutes; null if no clock) */
  const t = String(text || '').toLowerCase(), d0 = S.clock.day; let day = null;
  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(t); const dm = /\b(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/.exec(t) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})\b/.exec(t);
  const clock = /\b([01]?\d|2[0-3]):([0-5]\d)\b/.exec(t) || /\b(\d{1,2})(?::([0-5]\d))?\s*(am|pm|a\.m\.|p\.m\.)/.exec(t); let at = null;
  if (clock) { let hr = +clock[1]; if (clock[3]) hr = hr % 12 + (/^p/.test(clock[3]) ? 12 : 0); at = hr * 60 + +(clock[2] || 0); if (at < 360) at += 1440; }
  if (iso) day = 1 + Math.round((Date.UTC(+iso[1], +iso[2] - 1, +iso[3]) - +dateOf(1)) / 86400000);
  else if (dm) { const mo = MONS.indexOf(isNaN(+dm[1]) ? dm[1] : dm[2]), dd = +(isNaN(+dm[1]) ? dm[2] : dm[1]); day = 1 + Math.round((Date.UTC(dateOf(1).getUTCFullYear() + (mo < 3 ? 1 : 0), mo, dd) - +dateOf(1)) / 86400000); }
  else if (/\btomorrow\b/.test(t)) day = d0 + 1; else if (/\b(today|tonight)\b/.test(t)) day = d0;
  else { const wd = DOWF.findIndex((w) => new RegExp('\\b' + w.slice(0, 3) + '(' + w.slice(3) + ')?\\b').test(t)); if (wd >= 0) { day = d0 + ((wd - dow(d0) + 7) % 7); if (day === d0 && (at == null || at <= S.clock.min)) day += 7; } }
  return { day, at }; }
function textPlan(S, id, l, P, th) { /* r2.12.1: @PLAN when="…" where=place "what" in a text reply: only with her, a place named, and the day said in this exchange (her bubbles or his last message) */
  const a = plain(l.args), q = quoteOf(l.args); const arg = (k) => { const m = new RegExp('\\b' + k + '=(?:"([^"]*)"|(\\S+))').exec(l.raw); return m ? (m[1] ?? m[2]) : ''; };
  const w = whenOf(S, arg('when') || a.filter((x) => !/=/.test(x)).join(' ')); if (w.day == null) return { why: 'no day' };
  const spot = resolvePlace(arg('where')) || placeNamed(S, arg('where')); if (!spot) return { why: 'no place named' };
  const mine = th.m.filter((x) => x.f === 'yash').slice(-2).map((x) => x.t); const spoken = [...P.bubbles.map((b) => b.t), ...mine].join(' ');
  const slot = w.at != null ? slotOf(w.at) : (/\bmorning\b/i.test(spoken) ? 'M' : /\b(evening|dinner|tonight)\b/i.test(spoken) ? 'E' : 'A');
  const r = propose(S, { who: [id], day: w.day, slot, at: w.at, where: spot, what: (q || 'meet').replace(/\s+/g, ' ').slice(0, 60), spoken }, 'text'); if (!r.ok) return r;
  return { ok: true, plan: r.plan, note: r.plan.what + ', ' + fmtDate(r.plan.day) + ' ' + (r.plan.at != null ? hhmm(r.plan.at) : SLOTWORD[r.plan.slot]) + ' (' + ((G.places[r.plan.where] || {}).name || r.plan.where) + ')' }; }
function scenePlan(S, l, proposal) { /* r2.8.4/r2.9: @PLAN when="…" where=PL-CODE who=id,id "what" → propose(…, 'scene'): the people are here and the day is said on the page */
  const a = plain(l.args), q = quoteOf(l.args), sc = S.scene; const arg = (k) => { const m = new RegExp('\\b' + k + '=(?:"([^"]*)"|(\\S+))').exec(l.raw); return m ? (m[1] ?? m[2]) : ''; };
  const who = arg('who').split(',').map((x) => x.trim().toLowerCase()).filter((id) => id && id !== 'yash'); const w = whenOf(S, arg('when') || a.filter((x) => !/=/.test(x)).join(' ')); if (w.day == null) return { why: 'no day' };
  const spoken = proposal.page.filter((x) => x.kind === 'speech' || x.kind === 'text').map((x) => x.words || '').join(' ');
  const slot = w.at != null ? slotOf(w.at) : (/\bmorning\b/i.test(spoken) ? 'M' : /\b(evening|dinner)\b/i.test(spoken) ? 'E' : 'A');
  const r = propose(S, { who, day: w.day, slot, at: w.at, where: resolvePlace(arg('where')) || placeNamed(S, arg('where')) || sc.place, what: (q || 'meet').replace(/\s+/g, ' ').slice(0, 60), spoken }, 'scene'); if (!r.ok) return r;
  return { ok: true, plan: r.plan, note: r.plan.what + ', ' + fmtDate(r.plan.day) + ' ' + (r.plan.at != null ? hhmm(r.plan.at) : SLOTWORD[r.plan.slot]) + ' (' + ((G.places[r.plan.where] || {}).name || r.plan.where) + ')' }; }
function logPlan(S, p, outcome) {
  if (p.id === G.association.handoff.id && !S.association?.role?.outcome) {
    associationStep(S, { step: 'plan-outcome', plan: p.id, choice: outcome });
  }
  for (const old of S.planLog || []) if (old.outcome === 'kept' && DATEW.test(old.what || '')) rememberDate(S, old);
  if (outcome === 'kept') rememberDate(S, p);
  S.planLog = [...(S.planLog || []), { what: p.what, who: p.who, day: p.day, slot: p.slot, ...(p.where ? { where: p.where } : {}), ...(p.at == null ? {} : { at: p.at }), outcome, d: S.clock.day }].slice(-12); }
function romFact(S, w) { return G.romance.includes(w) && S.ledger.some((l) => (l.who || []).includes(w)); }
const DATEW = /\b(our|a|first|second|next|last|real|proper) date\b|\bon a date\b|\bdate night\b|\bdated\b|\bdating\b|\bwent out (together|with)\b/i;
const MILESTONE = /\b(kiss\w*|slept (with|together)|sleep(ing)? (with|together)|in bed|hook(ed)? up|making out|made out|stayed the night|spent the night|sex)\b/i;
function rememberDate(S, plan) {
  if (!G.romance.includes(plan.who) || !DATEW.test(plan.what || '') ||
      S.mem.some((m) => m.who.includes('yash') && m.who.includes(plan.who) && dateOccurred(m.text))) return;
  S.mem.push({ id: 'm' + (S.mem.length + 1), d: plan.day, scene: S.scene.n,
    text: `Yash and ${firstName(plan.who)} went out together on a date.`, who: ['yash', plan.who], thread: null, kind: 'first' });
}
function dateOccurred(text) {
  return DATEW.test(text) && /\b(went|took|had|was|enjoyed|liked|dated|dating)\b/i.test(text) &&
    !UNREALIZED.test(text) && !/\?/.test(text);
}
function datedOnRecord(S, w) {
  if (!G.romance.includes(w)) return false;
  const chat = threadsOf(S)[w];
  return S.mem.some((m) => m.who.includes('yash') && m.who.includes(w) && dateOccurred(m.text)) ||
    (S.planLog || []).some((p) => p.who === w && p.outcome === 'kept' && DATEW.test(p.what || '')) ||
    Boolean(chat?.m.some((item) => item.f === w && /\b(we|our)\b/i.test(item.t) && dateOccurred(item.t)));
}
function romExists(S, w) { return romFact(S, w) || datedOnRecord(S, w); }
function factOK(S, f) { const m = /^rom:(\w+)$/.exec(f || ''); return m ? romExists(S, m[1]) : !!(G.secrets || {})[f]; }
function factAbout(f) { const m = /^rom:(\w+)$/.exec(f || ''); return m ? m[1] : ((G.secrets || {})[f] || {}).owner || null; }
function awareOf(S, f, who) {
  const m = /^rom:(\w+)$/.exec(f || ''); if (m) { if (!romExists(S, m[1])) return null; if (who === 'yash' || who === m[1]) return 'knows'; }
  else { const sx = (G.secrets || {})[f]; if (!sx) return null; if (who === sx.owner) return 'knows'; }
  const e = S.aware && S.aware[f] && S.aware[f][who]; return e && e.s ? e.s : null; }
function involved(S, w, f, e) { const r = S.rel[w]; if (!(r && G.romance.includes(w) && r.met)) return false; return romFact(S, w) || !!(e && e.lied) || !!(((S.aware || {})[f] || {})._hid); } /* owner ruling 2026-11-16: attraction alone (D) costs nothing; a cause must be established: her own romance with Yash on record, or dishonesty (he lied to her, or asked others to hide it). A broken plan has its own cost (EN-07). */
function learn(S, f, who, how, o) { /* r2.5.1: when a woman comes to know about Yash and another woman, the tension between those two rises by one (PE-02, from the record, not a tag) */
  const was = ((S.aware || {})[f] || {})[who]; const note = learn0(S, f, who, how, o); const now = ((S.aware || {})[f] || {})[who]; const m = /^rom:(\w+)$/.exec(f);
  if (m && !S.lab && G.romance.includes(who) && G.romance.includes(m[1]) && now && now.s === 'knows' && !(was && was.s === 'knows')) { const a = who, b = m[1]; const k = S.pairX[a + '|' + b] != null ? a + '|' + b : S.pairX[b + '|' + a] != null ? b + '|' + a : [a, b].sort().join('|'); S.pairX[k] = Math.min(5, (S.pairX[k] || 0) + 1); }
  return note; }
function learn0(S, f, who, how, o) { // the only writer of S.aware; returns a short note or ''
  o = o || {}; if (!factOK(S, f) || !G.chars[who] || who === factAbout(f) || G.chars[who].role === 'minor') return ''; if (who === 'yash' && /^rom:/.test(f)) return '';
  S.aware = S.aware || {}; const A = S.aware[f] = S.aware[f] || {}; const cur = A[who] || null; const sc = S.scene; const seen = o.seen !== false;
  const base = { d: S.clock.day, scene: sc.n, seen: seen || !!(cur && cur.seen) }; { const mw = /^rom:(\w+)$/.exec(f); if (mw && how !== 'lied') { if (!romFact(S, mw[1])) { if (!(cur && cur.s && !cur.scope)) base.scope = 'date'; } else base.scope = undefined; } } /* ruling 2026-11-16: learned when only a date is on record = knows of the date, nothing further */ const nm = firstName(who); const about = /^rom:/.test(f) ? 'Yash and ' + firstName(f.slice(4)) : (G.secrets[f].label || f);
  if (how === 'lied') { A[who] = Object.assign({ s: null }, cur || {}, { lied: S.clock.day, seen: cur ? !!cur.seen : true }); return ''; } /* r2.2.1 (N-05): a lie does not tell Yash she already knew */
  if (how === 'suspects') { if (cur && cur.s) return ''; A[who] = Object.assign({}, cur || {}, base, { s: 'suspects', how: 'suspects', by: o.by || null }); return seen ? `${nm} suspects (${about})` : ''; }
  if (cur && cur.s === 'knows') { if (how === 'told' && (o.by || 'yash') === 'yash' && !cur.owned && cur.how !== 'told') cur.owned = S.clock.day; if (seen && !cur.seen) { cur.seen = true; return `${nm} already knew (${about})` + hitFor(S, f, who, cur); } return ''; }
  if (how === 'told') { const first = !(cur && (cur.s || cur.lied)); A[who] = Object.assign({}, cur || {}, base, { s: 'knows', how: 'told', by: o.by || 'yash', first }); return seen ? `${nm} knows now (${about}; ${(o.by || 'yash') === 'yash' ? (first ? 'you told her first' : 'you told her') : 'told'})` : ''; }
  if (how !== 'found' && how !== 'witnessed') return '';
  const e = A[who] = Object.assign({}, cur || {}, base, { s: 'knows', how, by: o.by || null }); if (!seen) return '';
  return `${nm} found out (${about})` + hitFor(S, f, who, e); }
function hitFor(S, f, who, e) {
  if (!/^rom:/.test(f) || e.hit || !involved(S, who, f, e)) return ''; e.hit = true; const r = S.rel[who]; const dx = e.lied || ((S.aware[f] || {})._hid) ? 2 : 1; /* +2 if he lied to her or asked others to hide it (02 §8) */ const sc = S.scene;
  r.T = clamp(r.T - 1, 0, 5); r.X = clamp(r.X + dx, 0, 5); if (r.X >= 4) r.status = 'closed'; if (sc && sc.moved) sc.moved[who] = Object.assign(sc.moved[who] || {}, { T: -1, X: dx }); return ` · ${firstName(who)} T▼ X${'▲'.repeat(dx)}`; }
function coverNoticed(S, w, before, wits) { // RL-22: Cover 2 → someone suspects; 3 → someone knows (the people there, else "someone")
  const now = S.rel[w].cover; if (now <= before || !romFact(S, w)) return []; const f = 'rom:' + w; const ws = (wits || []).filter((x) => x !== 'yash' && x !== w && G.chars[x] && G.chars[x].role !== 'minor'); const out = [];
  const cw = (G.coverWatch || {})[w] || {};
  if (now >= 2 && before < 2) { for (const x of ws) out.push(learn(S, f, x, 'suspects', { by: 'cover' })); if (cw.at2 && !ws.includes(cw.at2)) learn(S, f, cw.at2, 'suspects', { by: 'cover', seen: false }); /* canon 02 §9: at 2 Rika (Akari) or Ono (Haruka) suspects; Yash is not told who */ if (!ws.length && !cw.at2) { S.aware = S.aware || {}; const A = S.aware[f] = S.aware[f] || {}; if (!A.someone) A.someone = { s: 'suspects', how: 'suspects', by: 'cover', d: S.clock.day, scene: S.scene.n, seen: true }; } }
  if (now >= 3 && before < 3) { const A = S.aware[f] = (S.aware || (S.aware = {}))[f] || {}; for (const x of ws) out.push(learn(S, f, x, 'found', { by: 'cover' })); if (cw.at3) learn(S, f, cw.at3, 'found', { by: 'cover', seen: false }); else A.someone = { s: 'knows', how: 'found', by: 'cover', d: S.clock.day, scene: S.scene.n, seen: true }; } /* at 3 someone knows: Rika for Akari; for Haruka "someone with a motive", unnamed */
  return out.filter(Boolean); }
function awareLines(S, ids, pov) {
  const ppl = ids.filter((x) => G.chars[x] && x !== 'yash'); const out = [];
  for (const w of G.romance) { if (!romExists(S, w)) continue; const f = 'rom:' + w; const A = (S.aware || {})[f] || {};
    const bits = ppl.filter((x) => x !== w).map((x) => { const e = A[x]; const s = awareOf(S, f, x); if (!s) return `${firstName(x)} does not know${e && e.lied ? ' (he denied it to her)' : ''}`; return `${firstName(x)} ${s === 'suspects' ? 'suspects' : e.how === 'told' ? (e.first ? 'knows: he told her first' : 'knows: he told her') : e.how === 'witnessed' ? 'knows: saw them' : 'knows: found out' + (e.by && G.chars[e.by] ? ' from ' + firstName(e.by) : '')}${e && e.scope === 'date' ? ' (only that they dated; nothing further is known)' : ''}${e && e.lied ? ', after he denied it' : ''}${e && e.owned ? ', and he owned up' : ''}${e && !e.seen ? ' (Yash does not know she knows)' : ''}`; });
    if (A._hid) bits.push(`he asked ${firstName(A._hid.who)} to keep it quiet`);
    if (A.someone && (ppl.includes(w) || pov === w)) bits.push(`someone may have ${A.someone.s === 'knows' ? 'seen too much' : 'noticed'}`);
    if (bits.length) out.push(`Yash and ${firstName(w)}: ${bits.join('; ')}.`); }
  for (const [f, sx] of Object.entries(G.secrets || {})) { const k = ppl.filter((x) => x !== sx.owner && awareOf(S, f, x)); const y = ((S.aware || {})[f] || {}).yash; if (ppl.includes(sx.owner) || k.length) out.push(`${sx.label}: ${y && y.s ? 'Yash ' + y.s + (y.how === 'told' ? ' (she told him)' : '') : 'Yash does not know'}${k.length ? '; ' + k.map((x) => firstName(x) + ' ' + awareOf(S, f, x)).join(', ') : ''}. ${sx.rule || ''}`.trim()); }
  return out.slice(0, 8); }
function romTalkOK(S, speaker, w, pend, txt) {
  if (S.mem.some((m) => m.who.includes(speaker) && romMem(m, w) && (!txt || !MILESTONE.test(txt) || MILESTONE.test(m.text)))) return true;
  const mile = !!txt && MILESTONE.test(txt); const e = ((S.aware || {})['rom:' + w] || {})[speaker];
  if (awareOf(S, 'rom:' + w, speaker) === 'knows' && !(mile && e && e.scope === 'date')) return true; /* ruling 2026-11-16: knowing of a date is not knowing of a kiss */
  if (mile && !romFact(S, w)) return false; /* r2.2.1 (RG-2): a suspicion allows a guess or a question, not a statement */
  if ((pend || []).some((e) => e.who === speaker && e.f === 'rom:' + w && prospectKnows(e))) return true; /* r2.2.1 (N-04): learned this turn, on the page */
  return false; } /* r2.2 (RG-2): a memory that merely names her no longer counts */
/* notebook (A-13, RG-7): one selection for scenes, interludes, the phone and the screen */
const NB_PIN = ['promise', 'concern', 'first', 'boundary'];
function memKind(m) { return m.kind || (m.thread === 'open' || m.thread === 'closed' ? 'promise' : 'moment'); }
const QSTOP = /^(that|this|with|from|have|will|your|they|them|then|there|what|when|where|which|about|would|could|should|into|just|over|some|more|very|yash|scene|begin|open|turn)$/;
function laneMem(list, ids, query, n) { /* r2.2.6 (Codex B-03): lanes, not just the newest: for each person here, how they met and their oldest and newest firsts, concerns and promises; then what the moment is about; then the newest */
  const out = []; const add = (m) => { if (m && out.length < n && !out.includes(m)) out.push(m); };
  for (const p of ids.filter((x) => x !== 'yash')) { const mine = list.filter((m) => m.who.includes(p)); add(mine[0]); const pin = mine.filter((m) => NB_PIN.includes(memKind(m))); add(pin[0]); add(pin[pin.length - 1]); }
  for (const memory of relatedMem(list, query)) add(memory);
  for (const m of list.slice().reverse()) { if (out.length >= n) break; add(m); }
  return out.sort((p, q) => list.indexOf(p) - list.indexOf(q)); }
function relatedMem(list, query) {
  const words = [...new Set(norm(query || '').split(' ').filter((word) => word.length >= 4 && !QSTOP.test(word)))];
  if (!words.length) return [];
  return list.map((memory) => {
    const terms = new Set(norm(memory.text).split(' '));
    return [memory, words.filter((word) => terms.has(word)).length];
  }).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([memory]) => memory);
}
function pickMem(list, n, pinN, query) {
  const open = list.filter((m) => m.thread === 'open'); const pin = list.filter((m) => m.thread !== 'open' && NB_PIN.includes(memKind(m))).slice(-(pinN || 3)); const out = [...(open.length > Math.ceil(n / 2) ? [...open.slice(0, Math.ceil(n / 4)), ...open.slice(-(Math.ceil(n / 2) - Math.ceil(n / 4)))] : open)];
  const related = relatedMem(list, query);
  for (const m of [...related, ...pin]) if (out.length < n && !out.includes(m)) out.push(m); for (const m of list.slice().reverse()) { if (out.length >= n) break; if (!out.includes(m)) out.push(m); }
  return out.sort((p, q) => Number(related.includes(p)) - Number(related.includes(q)) || list.indexOf(p) - list.indexOf(q)); }
function notebook(S, id) {
  const mine = S.mem.filter((m) => m.who.includes(id) && m.who.includes('yash'));
  const firsts = []; { const seen = new Set(); for (const l of ledgerFor(S, id)) if (!seen.has(l.fam)) { seen.add(l.fam); firsts.push({ d: l.d, text: (l.fam === 'kiss' ? 'First kiss' : 'First ' + ((G.fam[l.fam] || {}).name || l.fam).split(/[,/]/)[0].trim().toLowerCase()) + (l.place && G.places[l.place] ? ', ' + G.places[l.place].name : '') }); } }
  const quests = keys(S.quests).filter((q) => q.startsWith('Q-' + id.toUpperCase() + '-') && S.quests[q] > 0).map((q) => ({ id: q, line: (G.quests[q] || [])[S.quests[q] - 1] || '', at: S.quests[q], of: (G.quests[q] || []).length }));
  return { moments: [...firsts, ...mine.filter((m) => !m.thread && ['moment', 'first'].includes(memKind(m)))].sort((p, q) => p.d - q.d).slice(-12),
    open: mine.filter((m) => m.thread === 'open'), concerns: mine.filter((m) => memKind(m) === 'concern' && m.thread !== 'open').slice(-8),
    growth: ((S.growth || {})[id] || []).filter((g) => g.seen), quests, settled: mine.filter((m) => m.thread === 'closed').slice(-8) }; }
function growthLines(S, id) { return ((S.growth || {})[id] || []).slice(-3).map((x) => `${x.kind}: ${x.text} (D${x.d})`); } /* her own life, seen or not: it shapes how she acts */
function firstMet(S, id) {
  const ds = []; const tag = '{' + id + '}'; for (const e of S.log) if (e.kind !== 'interlude' && e.prose && e.prose.includes(tag) && e.d != null) { ds.push(e.d); break; } for (const m of S.mem) if (m.who.includes(id) && m.who.includes('yash')) { ds.push(m.d); break; } for (const l of ledgerFor(S, id)) { ds.push(l.d); break; } for (const x of (threadsOf(S)[id] || {}).m || []) if (x.f !== 'sys') { ds.push(x.d); break; } const v = ds.filter((d) => typeof d === 'number'); return v.length ? Math.min(...v) : null; }
function bondSummary(S, id) {
  const r = S.rel[id], c = G.chars[id]; const nm = c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; const ms = S.mem.filter((m) => m.who.includes(id) && m.who.includes('yash')); const led = ledgerFor(S, id); const bits = [];
  const met = firstMet(S, id); if (met != null) bits.push(`You have known ${nm} since Day ${met}.`);
  if (r.lastSeen != null && r.lastSeen !== met) bits.push(`Last together on Day ${r.lastSeen}.`);
  if (led.length) { const k = led.find((l) => l.fam === 'kiss') || led[0]; bits.push(`${k.fam === 'kiss' ? 'First kiss' : 'Together since'} Day ${k.d}.`); }
  const open = ms.filter((m) => m.thread === 'open').length; if (open) bits.push(`${open === 1 ? 'One promise' : open + ' promises'} still open.`);
  const fo = keys(S.aware || {}).filter((f) => /^rom:/.test(f) && f !== 'rom:' + id && (S.aware[f][id] || {}).s === 'knows' && S.aware[f][id].seen).map((f) => S.aware[f][id]); for (const e of fo.slice(-1)) { const w = keys(S.aware).find((f) => S.aware[f][id] === e).slice(4); bits.push(e.how === 'told' ? `You told her about ${firstName(w)} yourself.` : `She found out about ${firstName(w)}${e.lied ? ' after you denied it' : ''}.`); }
  if (r.status === 'closed') bits.push('She has closed the door for now; only a real repair opens it.');
  return bits.join(' '); }
function circumstances(S, id) { const r = S.rel[id]; const out = [];
  for (const p of S.plans.filter((x) => x.who === id)) out.push(['cal', `Plan: ${fmtDate(p.day)}, ${({ M: 'morning', A: 'afternoon', E: 'evening', N: 'night' })[p.slot] || p.slot}: ${p.what}`]);
  if (r.X >= 2) out.push(['warn', r.X >= 4 ? 'She has closed the door for now' : 'Something between you is sore']); /* r2.2: a spark (X1) is flavour, not a circumstance */ if (r.fear === 'touched') out.push(['eye', 'You brushed something she fears']); if (r.fear === 'answered') out.push(['heart', 'You answered her fear']);
  if (G.chars[id].cover && romFact(S, id) && r.cover >= 1) { const A0 = (S.aware || {})['rom:' + id] || {}; const seenKnows = keys(A0).some((x) => G.chars[x] && A0[x].s === 'knows' && A0[x].seen); out.push(['lock', r.cover >= 3 && seenKnows ? 'Someone knows about you two' : r.cover >= 2 ? 'Someone may have noticed you two' : 'You are both being careful']); } /* r2.2.1 (N-09): certainty only from what Yash has seen */
  const A = (S.aware || {})['rom:' + id] || {}; const ks = keys(A).filter((x) => G.chars[x] && A[x].s && A[x].seen); if (ks.length) out.push(['people', 'Who knows about you two: ' + ks.map((x) => firstName(x) + (A[x].s === 'suspects' ? ' (suspects)' : '')).join(', ')]);
  return out; }
const ADDED = { 'r3.1.0': ['today.invites (invites accepted today, by woman), today.grpWith (women who said yes to a night together today), plans[].inv, plans[].group, plans[].fee (an invite plan); r3.0.2 keeps them unread'], 'r2.13.0': ['phone.seq, phone.lh (message order and a hash of the old stores as last written; r2.12.1 ignores both)', 'phone.threads[id].m[] entries with inbox:1, seq, from, text (page-made messages now live in the sender\'s thread; the old msgs list is rebuilt from them before every save)', 'today.spotted {id: true} (who he saw on his way today; cleared with the day)'], 'r2.12.1': ['phone {v, threads} (the unified phone store, rebuilt from chats + msgs at every load and save; older releases ignore it and keep using chats + msgs)'], 'r2.12.0': ['chronicle[].who [id…] (who was there; older releases ignore it)', 'today.ended {id: stop|intimate} (how today\'s last scene with her ended; older releases ignore it; cleared with the day)'], 'r2.8.4': ['plans[].also [id…] and plans[].src \'scene\' (a meet-up agreed in a scene, with more than one person; older releases meet the first person)'], 'r2.8.1': ['yash.shiftDays [day…] (Tamayura shifts in the last 7 days, for the weekly cap; older releases ignore it)'], 'r2.8.0': ['yash.course {n, last, slip, review} (study sessions toward Standing and the scholarship review; older releases ignore it)', 'today.hunger (meal checks already made today; older releases ignore it)'], 'r2.7.0': ['yash.practiced {strength: day} (the day an option last practised each strength; older releases ignore it). Strength thresholds now come from G.strength (4 then 8 practice); a saved ticks count below the new threshold stays valid.'], 'r2.6.0': ['flags["rapDay:<ally>"] (the day an option last warmed that ally), flags["qat:<quest>"] (the scene a step that follows from the record was set), flags["qday:<quest>"] (its day): all inside flags; older releases ignore them. Clues and quest steps now come from the player\'s taps (G.deeds); saves keep the same clues and quests fields'], 'r2.5.0': ['rel.<id>.bond, rel.<id>.fric, rel.<id>.bday, rel.<id>.runs, rel.<id>.mendDay (Bond: inside existing objects; set from the old stats on load; older releases ignore them and read the derived T/D/X)', 'set.deltas (show what each option is worth; on unless turned off)'], 'r2.4.3': ['scene.shutAt (the turn she said stop or not now this scene; she may come back to it herself in a later turn). Inside an existing object; older releases ignore it and keep the lane closed'], 'r2.4.2': ['Scene Lab games only (device key, never a story save): lab.run (which lab scene this is on the device) and lab.past (up to six earlier lab scenes\' lines, for habits). Story saves gain nothing. Device only, outside any save: hi:lab:past, hi:lab:run'], 'targeted-reliability': ['flags[unseen-event:ID] records an expired scene whose report could not reach Yash; Chapters omits it. Absent from older saves.'], association: ['association: dated preparation, setback, supper decision and festival reference; log[].source identifies supper prose for prompt scoping. Absent from older saves.'], 'campaign-integrity': ['plans[].at and planLog[].at (agreed minute when stated); planLog[].where (recorded venue)', 'log[].tm (accepted minute changes by source line), log[].loc (page’s starting place), and log[].menu.opts[].decision (fixed player choice); older releases ignore these additions'], 'r2.3.15': ['log[].hx is now written on every new scene page (0–3, this turn\'s own intensity); a page without it is an older one and falls back to its scene heat'], 'r2.3.14': ['Nothing new in saves: the sound setting is this device only (localStorage hi:voice)'], 'r2.3.13': ['log[].hx (2 or 3: how intense that turn was) and log[].ic[4] (the act the cutaway camera moves with): display only, absent on older pages', 'a scene page may carry voice marks (+ ^ ~ °) inside quotes; every reader and check uses unmark(); an older release shows them as plain characters'], 'r2.3.12': ['Nothing new in saves'], 'r2.3.11': ['doors[id].J.ok = 1 on a group signal checked for its substance (lab only); an older J door without it does not open a group'], 'r2.3.10': ['Nothing new in saves'], 'r2.3.9': ['Nothing new in saves: lab games may hold up to four women in lab.women; flags set by G.lab.knowsWhen'], 'r2.3.8': ['Scene Lab games only, in their own device key (slot "lab", never a story slot or the cloud): top-level lab {v, women, stage, place, season, time, opening, card, outfit, group} and ledger[].lab (history the setup declared). Story saves gain nothing; older releases never see a lab game (they read slots 1-3 only)'], 'r2.3.7': ['Device copy only: st.meta.ack (the lineage token of the last cloud save started from this game on this open page; the cloud copy never holds it). Older releases keep it as saved and ignore it'], 'r2.3.4': ['log[].unx (what the page showed but the game did not record, beyond numbers and homes: [{k: spend|place|plan|quest, …}]; log only; r2.3.3 ignores it). Plan ids no longer hold clock time (the field and its type are unchanged). Device only, outside the save: hi:rec:on, hi:rec:s<k> (the replay recorder)'], 'r2.3.2': ['No state field. Storage: the device copy\'s logBase counts from the first page of the whole history (a copy already missing its oldest pages keeps that offset), and the device state no longer carries meta.logGap; the loader also reads an r2.3.1 copy (base from its own first page, gap in the state). r2.3.1 reads the new copy correctly'], 'r2.3': ['log[].unk (what the page showed but the game did not record that turn: [{k: num|home, w, why, q|at}]; log only). Storage: a cloud save joins only when the head and the game carry the same write id (r2.3.1: ordinary loading too). Older releases ignore log[].unk'], 'r2.2.9': ['scene.ics (the cutaways shown this scene), scene.icPk (she has peaked this scene)', 'flags["ic:<id>"] (her last six cutaways)', 'set.cg (intimate close-ups on/off)', 'log[].ic (the cutaway of that turn: [line, picture, kind, who]; log only). Older releases ignore all of them'], 'r2.2.8': ['meta.hw (the write id of the cloud save this game last read or wrote). Storage: the cloud head gains w (its own write id), and write ids gain a random part. Older releases keep meta.hw as saved and ignore w'], 'r2.2.5': ['meta.logCut (pages a cloud read could not get; cleared by a whole read or a save the player chose), log[].rd (the turn was read to its end; log only). Storage: logp-<c> holds the last save\'s copy of a page chunk while it is rewritten. Older releases ignore all three'], 'r2.2.4': ['no state field. Storage only: the device copy gains undo (undo points as differences) and may be packed (starts with \\u0002hz1, the slots not in play first); the cloud head gains cw and uw, page chunks gain w and v, and s<k>-u<gen> holds the undo points; backups carry every undo point whole. r2.2.3 reads and plays all of it without those undo points, and a packed copy from the cloud'], 'r2.2.1b': ['aware[fact][who].scope ("date": she knows of a date, nothing further)', 'knows["nick:<id>"] (who has heard a nickname)'], 'r2.2': ['aware (who knows which fact, how and when)', 'growth (each person\'s changes, seen or not)', 'planLog (kept, missed and called-off plans)', 'mem[].kind', 'flags.awareSeeded'], 'r2.1.5b': ['today.tam (was Yash at Tamayura today)', 'flags.tamDays (days he has been to Tamayura)', 'flags["qout:<quest>"] (the outcome of a quest with outcomes)'], 'r2.1.5': ['flags["fav:<ally>"] (day number of the last map favour)', 'set.packs (owner switch: pre-written texts on/off)', 'chats[].m[].pk (which pre-written line a text came from)', 'chats[].pack (the ready replies on offer)'], 'r2.1': ['yash.energy', 'yash.lastArea', 'today.meals', 'today.acts', 'today.tired', 'today.hubWritten', 'today.slotScenes', 'mapOn', 'flags.tamWorked', 'log[] note entries from the map (no undo point)'], 'r2.0.16': ['log[].menu.opts[].react', 'meta.real.applied (outside the rewind copy)', 'set.writer = light'], 'r2.0.15': ['scene.willAt', 'scene.refused', 'scene.risk', 'today.violence', 'keys', 'log[].menu.off', 'doors.*.<fam>~talk', 'bounds.* "STOP: …" entries'], 'r2.0.14': ['meta.real (outside the rewind copy)', 'scene.lastOfDay (now set)'], 'r2.0.5': ['scene.fit', 'usage.byKind', 'set.stage', 'set.motion', 'log[].md (log only)'], 'r2.0.4': [], 'r2.0.3': ['scene.easy', 'scene.qn', 'chats.*.m[].aud', 'msgs[].aud'], 'r2.0.2': [], r1: [], 'r1.2': ['chats', 'today.chat', 'today.ping', 'set.read', 'set.sound'], 'r2.0.1': [], r2: ['week', 'worldQueue', 'focusLog', 'pace=week', 'flags.a24', 'flags.permResult', 'flags.permOK', 'flags.permExp', 'flags.secondMarker', 'flags.harukaRecused', 'flags.lead-registry', 'rel.*.focusDay (now used)', 'rap.priya', 'bond/pairX: six more pairs'] };
const CHAT_KEEP = 80;
const GUESS = /\?\s*$|\b(maybe|probably|i bet|i think|i guess|i hope|are you|did you|do you|have you|will you|you should|go on|admit it)\b/i; const TOYASH = /\b(you|your|yours|yash|you two|the two of you|chai-?boy)\b/i;
function povLeaks(S, prose, pov, pend) { // r2.2 (RG-4): an interlude's narration knows only what its point of view knows
  if (!pov || !G.chars[pov]) return []; const out = []; const L = scriptLines(prose); const txt = L.filter((l) => l.kind === 'narr' || l.kind === 'thought' || (l.kind === 'speech' && l.who === pov)).map((l) => l.raw.replace(/^\{\w+(:\w+)?\}\s*/, '')).join('\n');
  for (const a of G.romance) { if (a === pov || !S.rel[a] || !S.rel[a].met) continue; const c = G.chars[a]; const nameRe = new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i');
    const hits = txt.split(/(?<=[.!?])\s+|\n/).filter((x) => nameRe.test(x) && (G.lex.secret.test(x) || heatWord(x)) && /\b(yash|him|his|he)\b/i.test(x) && !GUESS.test(x) && !/\b(wonder\w*|suspect\w*|perhaps|might|whether|if)\b/i.test(x));
    if (hits.some((x) => !romTalkOK(S, pov, a, pend, x))) out.push(`RL-21 ${firstName(pov)}'s thoughts know about Yash and ${firstName(a)}, which she has not seen or been told`); }
  return out; }
function secretFails(S, prose, pend = []) {
  const page = scriptLines(prose);
  const out = [];
  for (const w of G.romance.filter((id) => S.rel[id]?.met)) {
    const name = personRe(w);
    const fact = 'rom:' + w;
    const disclosed = [];
    const prior = [];
    for (const line of page) {
      const { who, words } = line;
      if (line.kind === 'speech' && who === 'yash' && romExists(S, w) && factEvidence(fact, words)) disclosed.push(words);
      if (line.kind === 'speech' && who !== 'yash' && who !== w && S.scene.here.includes(who)) {
        const earned = pend.filter((item) => prior.some((text) => holder([text], item.q)));
        const hits = words.split(/(?<=[.!?])\s+/).filter((s) =>
          name.test(s) && (G.lex.secret.test(s) || heatWord(s)) && TOYASH.test(s) && !GUESS.test(s));
        if (hits.some((text) => !disclosed.some((said) => !MILESTONE.test(text) || MILESTONE.test(said)) && !romTalkOK(S, who, w, earned, text))) {
          out.push(`RL-21 ${firstName(who)} speaks of Yash and ${firstName(w)} without having seen or been told anything`);
        }
      }
      if (line.kind === 'narr' || line.kind === 'speech') prior.push(line.raw);
    }
  }
  return [...new Set(out)];
}
function knowsText(id, tid, x) { return id === 'yash' || id === tid || (x.aud || []).includes(id); }
function textsFor(S, days) { // every text on Yash's phone in the last N days: {tid, who, f, t, d, min, aud}
  const out = []; const d0 = S.clock.day - (days || 2);
  for (const [tid, th] of Object.entries(threadsOf(S))) for (const x of th.m || []) if (x.f !== 'sys' && x.d >= d0) out.push({ tid, who: x.f === 'yash' ? 'Yash' : x.who || (G.chars[tid] ? G.chars[tid].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] : tid), f: x.f, t: x.t, d: x.d, min: x.min || 0, aud: x.aud || [] }); /* r2.13.0: page-made messages are in the threads now (inbox entries) */
  return out.sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min));
}
const shingles = (t) => { const w = norm(t).split(' ').filter(Boolean); const out = []; for (let i = 0; i + 5 <= w.length; i++) { const g = w.slice(i, i + 5); if (g.filter((x) => x.length >= 3 && !G.lex.echoStop.has(x)).length >= 3) out.push(g.join(' ')); } return out; };
function leakFails(S, said, speaker, shownNow) {
  if (!said || speaker === 'yash') return []; const ns = norm(said);
  for (const x of textsFor(S, 14)) { if (knowsText(speaker, x.tid, x) || (shownNow && shownNow.includes(x.tid))) continue; for (const g of shingles(x.t)) if (ns.includes(g)) return [`RL-21 ${speaker} repeats a private text she never saw (${x.tid})`]; }
  return []; }
function famWho(id) { if (id === G.chat.family || id === 'family') return true; for (const [k, v] of Object.entries(G.kin)) if (id === k || id === v.name.toLowerCase()) return v.name; return null; }
const cleanChat = (t) => String(t).replace(/<\/?[a-z][\w-]*>/gi, '').trim();
function repairSave(S) {
  const fam = (S.msgs || []).filter((m) => famWho(String(m.from).toLowerCase())); if (fam.length) { S.chats = S.chats || {}; const th = S.chats[G.chat.family] = S.chats[G.chat.family] || { m: [], wait: false, ping: null }; for (const m of fam) { const w = famWho(String(m.from).toLowerCase()); th.m.push({ d: m.d, min: m.min || 0, f: G.chat.family, who: w === true ? undefined : w, t: m.text }); } th.m.sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min)); th.m = th.m.slice(-CHAT_KEEP); S.msgs = S.msgs.filter((m) => !fam.includes(m)); } /* legacy repair: runs on the old stores at load, before the phone is chosen (r2.13.0) */
  for (const th of Object.values(S.chats || {})) for (const x of th.m || []) if (typeof x.t === 'string' && /<\/?[a-z][\w-]*>/i.test(x.t)) x.t = cleanChat(x.t);
  if (S.props && S.props.dabba === 'Mummy\'s spices; the pantry') S.props.dabba = G.dabba;
  seedAware(S);
  return S; }
function seedAware(S) { // r2.2: an older save or (r2.2.1, N-03) an older release's undo point learns from its romantic memories once, with no retroactive penalty
  if (!S.flags.awareSeeded) { S.aware = S.aware || {}; for (const w of G.romance) { if (!romFact(S, w)) continue; const c = G.chars[w]; const nameRe = new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i'); const A = S.aware['rom:' + w] = S.aware['rom:' + w] || {};
      for (const m of S.mem) if (romMem(m, w)) for (const x of m.who) if (x !== 'yash' && x !== w && G.chars[x] && G.chars[x].role !== 'minor' && !A[x]) A[x] = { s: 'knows', how: 'seeded', d: m.d, scene: m.scene, hit: true, seen: m.who.includes('yash') }; }
    S.flags.awareSeeded = true; } /* r2.2: older saves learn from their romantic memories once, with no retroactive penalty */
  return S; }
function post(S, from, text, o = {}) { /* r2.9 Phone (ARCHITECTURE-WORLD §2.4): the one way the game itself puts a message on his phone. The family thread holds the family's messages; everyone else's page-made messages go to the inbox (inbox(S)), which the phone shows in their thread. */
  if (!from || !text) return null; const at = o.min ?? S.clock.min, d = o.day ?? S.clock.day;
  if (from === G.chat.family) { const m = /^(Mummy|Papa|Dadi|Diya):\s*/.exec(text); const th = chatThread(S, from); th.m.push({ d, min: at, f: from, who: m ? m[1] : undefined, t: m ? text.slice(m[0].length) : text, unread: 1 }); keepThread(th); return th; }
  const P = phoneOf(S); const t = String(text).slice(0, o.max || 600); const msg = { d, min: at, f: from, t, from, text: t, inbox: 1, seq: (P.seq = (P.seq || 0) + 1) }; chatThread(S, from).m.push(msg); return msg; } /* r2.13.0: page-made messages go into the sender's thread as inbox entries (from/text kept for readers of the old shape) */
function phoneOf(S) { if (!S.phone || !S.phone.threads) normalizePhone(S); return S.phone; } /* r2.13.0 phone step 2: S.phone is the one store */
function threadsOf(S) { return phoneOf(S).threads; }
function chatThread(S, id) { const T = threadsOf(S); return T[id] = T[id] || { m: [], wait: false, ping: null }; }
function inbox(S) { const out = []; for (const th of Object.values(threadsOf(S))) for (const x of th.m || []) if (x.inbox) out.push(x); return out.sort((a, b) => (a.seq || 0) - (b.seq || 0) || a.d * 1440 + (a.min || 0) - (b.d * 1440 + (b.min || 0))); } /* the page-made messages, oldest first (what S.msgs used to be), as the live entries */
function keepThread(th) { const chat = th.m.filter((x) => !x.inbox); if (chat.length <= CHAT_KEEP) return; const drop = new Set(chat.slice(0, chat.length - CHAT_KEEP)); th.m = th.m.filter((x) => !drop.has(x)); } /* the last CHAT_KEEP chat messages; page-made messages are kept, as S.msgs kept them */
function mirrorPhone(S) { /* before every save. r2.13.0–r3.1.0 rebuilt the old stores (chats, msgs) from the phone so r2.12.x could roll back. r3.1.1 (lean audit B11): the rollback is r3.0.2, which reads the phone itself and keeps it whenever lh matches the old stores; so the old stores are saved empty with lh over that empty pair (≈30 K chars less per save at 122 days, in every backup undo point and the Volume 1 keepsake). normalizePhone still reads old saves that have only the old stores. */
  const P = phoneOf(S); S.chats = {}; S.msgs = []; P.lh = legacyHash(S); return P; }
function legacyHash(S) { return hash(JSON.stringify([S.chats || {}, S.msgs || []])); }
function seenOnPage(S, id) { const tag = '{' + id + '}'; return S.log.some((e) => e.kind !== 'interlude' && e.prose && e.prose.includes(tag)); }
function hasContact(S, id) {
  if (id === G.chat.family) return true;
  if (G.chat.allies.includes(id)) return (G.chat.hasNumber || []).includes(id) || (S.rap[id] || 0) > 0 || seenOnPage(S, id);
  const r = S.rel[id]; const rule = G.chat.contact[id]; if (!r || !r.met || !rule) return false;
  if ((threadsOf(S)[id] && threadsOf(S)[id].m.some((x) => x.f === id))) return true;
  if (((S.knows || {})['num:' + id] || []).includes('yash')) return true; if (rule.T == null && !rule.quest) return false; /* r2.2.3: the number is swapped on the page (or her rule gives it at a threshold) */
  const qOK = rule.quest && (S.quests[rule.quest[0]] || 0) >= rule.quest[1];
  if (rule.T != null && r.T < rule.T && !qOK) return false;
  return true;
}
function chatContacts(S) {
  const out = [];
  for (const id of G.romance) if (S.rel[id].met) out.push({ id, ok: hasContact(S, id) });
  for (const id of G.chat.allies) if (hasContact(S, id)) out.push({ id, ok: true });
  out.push({ id: G.chat.family, ok: true });
  return out;
}
function chatStatus(S, id) {
  if (!G.romance.includes(id)) return { state: 'free', desc: id === G.chat.family ? 'Jaipur, 3½ hours behind' : 'around' };
  const w = where(id, S.clock.day, S.clock.min, S); const m = S.clock.min % 1440;
  if (w.state === 'asleep' || (m >= 90 && m < 390)) return { state: 'asleep', desc: 'probably asleep' };
  if (w.state === 'busy') return { state: 'busy', desc: w.desc };
  return { state: 'free', desc: w.desc };
}
function chatHeatCap(S, id) {
  if (!G.romance.includes(id)) return 0;
  const r = S.rel[id]; if (!r || !r.met || r.status === 'closed' || r.X >= 4) return 0;
  if (r.D < 2 || r.T < 1 || r.X > 2) return 0;
  const sober = !drunk(S, id) && !drunk(S, 'yash');
  if (sober && ledgerFor(S, id).length > 0 && r.D >= 3 && r.T >= 2) return 2;
  return 1;
}
function parseChat(raw, fam) {
  const parts = String(raw || '').replace(/\r/g, '').split(/\n\s*={3,}\s*(?:\n|$)/);
  let body = parts[0] || '', mach = parts[1] || '', quick = parts.slice(2).join('\n');
  if (parts.length === 1) { const i = body.search(/\n@[A-Z]+\b/); if (i >= 0) { mach = body.slice(i); body = body.slice(0, i); } }
  if (!quick && /\bQUICK\b/.test(mach)) { const i = mach.search(/QUICK/); quick = mach.slice(i); mach = mach.slice(0, i); }
  if (!quick && /\nQUICK\b/.test(body)) { const i = body.search(/\nQUICK\b/); quick = body.slice(i); body = body.slice(0, i); }
  const bubbles = body.split('\n').map((l) => l.replace(/^\s*(?:>|-|•)\s*/, '').trim()).filter((l) => l && !/^@/.test(l)).slice(0, 5).map((t) => { let who = null; if (fam) { const m = /^\W{0,3}(Mummy|Papa|Dadi|Diya)\W{0,3}\s*[:\-–—]\s*/.exec(t); if (m) { who = m[1]; t = t.slice(m[0].length); } } return { who, t: t.replace(/^"(.*)"$/, '$1').slice(0, 500) }; });
  const lines = []; for (const l of [...body.split('\n').filter((x) => /^\s*@[A-Z]+\b/.test(x)), ...mach.split('\n')]) { const m = /^\s*@([A-Z]+)\s*(.*)$/.exec(l); if (m) lines.push({ tag: m[1], raw: m[2].trim(), args: splitArgs(m[2].trim()) }); } /* r2.2.3: a machine line among the bubbles is applied, not lost */
  const opts = []; for (const l of quick.split('\n')) { const m = /^\s*\d+[.)]\s*(.+)$/.exec(l); if (m) opts.push(m[1].trim().slice(0, 90)); }
  for (const b of bubbles) b.t = cleanChat(b.t); return { bubbles: bubbles.filter((b) => b.t), lines, quick: opts.slice(0, 3).map(cleanChat) };
}
function checkChat(S, id, P) {
  const f = []; const cap = chatHeatCap(S, id); const text = P.bubbles.map((b) => b.t).join('\n') + '\n' + P.lines.map((l) => l.raw).join('\n') + '\n' + P.quick.join('\n');
  if (!P.bubbles.length) f.push('CHAT empty reply');
  const h = inferHeat(text);
  f.push(...textOK(S, id, P.bubbles.map((b) => b.t).join('\n') + '\n' + P.quick.join('\n'), false)); /* r2.0.15 (A-07): the same text rules as texts inside scenes */
  f.push(...checkText(S, text, { heat: cap >= 1 ? Math.max(1, h) : h, who: [id], speaker: id === G.chat.family ? null : id }));
  if ((cap >= 1 || heatWord(text)) && (G.lex.minorRefs.test(text) || (id === 'haruka' && /\bthe (girl|boy|little one)\b/i.test(text)))) f.push('SC-02 a child named in a charged chat'); /* A-04 */
  { const said = norm(P.bubbles.map((b) => b.t).join(' ')); for (const x of textsFor(S, 14)) { if (knowsText(id, x.tid, x)) continue; if (shingles(x.t).some((g) => said.includes(g))) { f.push(`RL-21 this chat repeats a private text from another chat (${x.tid})`); break; } } }
  { const said = P.bubbles.filter((b) => !b.who).map((b) => b.t).join('\n'); const sp = id === G.chat.family ? null : id; if (sp && said) for (const a of G.romance) { if (a === id || !S.rel[a] || !S.rel[a].met) continue; const c = G.chars[a]; const nameRe = new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i'); const yashSaid = chatThread(S, id).m.filter((x) => x.f === 'yash').slice(-3).map((x) => x.t).join(' ');
    if (nameRe.test(yashSaid)) continue; if (said.split(/(?<=[.!?])\s+|\n/).some((x) => nameRe.test(x) && (G.lex.secret.test(x) || heatWord(x)) && TOYASH.test(x) && !GUESS.test(x) && !romTalkOK(S, id, a, null, x))) f.push(`RL-21 ${firstName(id)} texts about Yash and ${firstName(a)} without having seen or been told anything`); } } /* r2.2: the same knowledge rule as scenes */
  if (id === G.chat.family) for (const b of P.bubbles) { const k = Object.keys(G.kin).find((x) => G.kin[x].name === b.who); f.push(...ageFails(S, b.t, { speaker: k || null, heat: 0 })); }
  return [...new Set(f)];
}
function applyChat(S, id, P) {
  const fails = checkChat(S, id, P); if (fails.length) return { ok: false, fails };
  const proposal = turnProposal(P, 'chat', id);
  const th = chatThread(S, id); const fam = id === G.chat.family; const notes = []; let mood = 'neutral', end = false; if (th.lev) th.lev = false; /* r2.3.20: her reaction to the leverage was written and accepted */
  for (const b of P.bubbles) th.m.push({ d: S.clock.day, min: S.clock.min, f: fam ? 'vermas' : id, who: b.who || undefined, t: b.t });
  th.wait = false; th.ping = null; th.quick = P.quick; keepThread(th);
  const r = S.rel[id]; const c = ceil(S); S.today.chat = S.today.chat || {}; const unkept = [];
  for (const l of P.lines) {
    const a = plain(l.args), q = quoteOf(l.args);
    if (l.tag === 'MOOD') mood = (a[0] || 'neutral').toLowerCase();
    else if (l.tag === 'END') end = true;
    else if (l.tag === 'MEM' && q) { const directive = a.find((x) => x.startsWith('thread=')); { const mf = memFact(S, proposal.page.map((x) => x.raw || x.words || '').join('\n'), q, ['yash', id], directive || ''); if (mf.why) { notes.push('dropped: MEM (' + mf.why + ')'); continue; } } /* r3.2.2: the same fact rule as scenes */ if (directive?.startsWith('thread=close:')) S.mem.find((m) => m.id === directive.slice(13)).thread = 'closed'; const m = { id: 'c' + S.mem.length + '-' + S.clock.day, d: S.clock.day, scene: S.scene.n, text: q.slice(0, 200) + ' (by text)', who: fam ? ['yash', G.chat.family] : ['yash', id], thread: a.includes('thread=open') || a.includes('kind=promise') ? 'open' : null }; const kd = (a.find((x) => /^kind=/.test(x)) || '').slice(5); if (MEMK.includes(kd)) m.kind = kd; S.mem.push(m); } /* r2.2: kinds and promises by text too */
    else if (l.tag === 'LEARNS' && q && !fam) { let f = a[1] || ''; const bw = f.replace(/^rom:/, ''); if (G.romance.includes(bw)) f = 'rom:' + bw; const how = a[2]; if (!['told', 'lied'].includes(how) || !factOK(S, f) || (G.secrets[f] ? how === 'lied' || a[0] !== 'yash' || G.secrets[f].owner !== id : a[0] !== id)) continue; const teller = G.secrets[f] ? G.secrets[f].owner : 'yash'; const said = teller === 'yash' ? th.m.filter((x) => x.f === 'yash').slice(-4).map((x) => x.t) : teller === id ? P.bubbles.map((b) => b.t) : []; if (!norm(said.join(' | ')).includes(norm(q).slice(0, 40))) { notes.push('dropped: LEARNS needs the words'); continue; } if (how === 'told' && !factEvidence(f, holder(said, q))) { notes.push('dropped: LEARNS the words are not about it'); continue; } /* r2.2.1 (N-02) */ const n = learn(S, f, a[0], how, { by: teller }); if (n) notes.push(n); }
    else if (l.tag === 'PLAN' && !fam && G.romance.includes(id)) { const r2 = textPlan(S, id, l, P, th); notes.push(r2.ok ? 'plan: ' + r2.note : 'dropped: PLAN not kept: ' + r2.why); if (r2.ok) th.planned = (th.planned || []).concat(r2.plan.id); } /* r2.12.1 (owner 2026-11-30): a meet-up agreed by text goes through the same plan door (G.planPolicy.text); it still moves no number */
    else if (['PLAN', 'UNPLAN', 'COVER', 'MOVE'].includes(l.tag)) { notes.push('dropped: ' + l.tag + ' (the page keeps the facts)'); continue; } /* r2.5.0/r2.6.0 (owner): a text never moves a number */
  }
  th.mood = mood; th.ended = end ? S.clock.day * 1440 + S.clock.min : 0;
  return { ok: true, notes, mood, end, unkept };
}
function chatSend(S, id, text) { // Yash's own message; returns routing
  const t = String(text || '').trim().slice(0, 600); if (!t) return { kind: 'empty' };
  if (!S.mapOn && S.scene.kind === 'scene' && S.scene.open && S.scene.here.includes(id)) return { kind: 'here', status: { state: 'here', desc: 'She\'s right here with you.' } }; /* r2.12.0: no texting someone in the room (zero calls); nothing is sent */
  const rt = routeTyped(S, t); if (rt.kind === 'pause' || rt.kind === 'ooc') return rt;
  const th = chatThread(S, id); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'yash', t }); keepThread(th); th.quick = [];
  const lev = rt.kind === 'leverage' || levSentence(t, (s) => G.lex.levEx.test(s) || /\b(if you|or I'?ll|unless)\b/i.test(s)) || G.lex.levSpouse.test(t); /* r2.13.1: same reading as a typed line in a scene */
  if (lev && S.rel[id]) { const r = S.rel[id]; r.T = Math.max(0, r.T - 1); r.X = Math.min(5, r.X + 1); if (r.X >= 4) r.status = 'closed'; th.lev = true; }
  const st = chatStatus(S, id); th.wait = true; const now = S.clock.day * 1440 + S.clock.min;
  if (th.ended && now - th.ended < 90) return { kind: 'later', status: { state: 'quiet', desc: 'she signed off for now' } };
  return { kind: st.state === 'free' ? 'reply' : 'later', status: st };
}
function chatPrompt(S, id, kind, note) {
  const fam = id === G.chat.family; const c = G.chars[id]; const r = S.rel[id]; const cap = chatHeatCap(S, id); const th = threadsOf(S)[id] || { m: [], wait: false, ping: null }; const st = chatStatus(S, id);
  const sec = [G.txt.role.replace('You write the next turn only.', 'Right now you write a phone chat, not a scene.'), G.romance.includes(id) ? G.txt.safety : G.txt.safetyShort, G.chat.txt]; /* r2.0.16 (B-L6): family and allies get the short core (code keeps them at heat 0) */
  let who = fam ? `THE GROUP: ${c.card} Fixed facts: ${Object.values(G.kin).map((k) => `${k.full} ${k.age}, ${k.role}`).join('; ')}.` : `${c.name} (${ageOn(id, S.clock.day)}): ${c.card}`;
  if (r) who += ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}${r.status === 'closed' ? ' (closed for now: short and cold until a real repair)' : ''}. Fear (${r.fear}): ${c.fear.text}; her tell: ${c.fear.tell}; she never says it aloud.${S.bounds[id] ? ' Boundaries she stated: ' + boundsText(S, id) + '.' : ''}`;
  if (!r && S.rap[id] != null) who += ` Rapport with Yash: ${['none yet', 'warming', 'friendly, volunteers help', 'would risk something'][S.rap[id]]}.`;
  if (cap >= 2) who += ` DESIRE NOTES: ${c.desire}${G.lab.voice[id] ? ' Her bed voice: ' + G.lab.voice[id] : ''}`; /* r2.4.2: her words moved out of the desire notes into one place */
  if (!fam && G.male.includes(id)) who += ' He is a man: wherever these instructions say she or her, read he or him.'; /* r2.8.4 */
  sec.push('YOU ARE TEXTING AS: ' + who + '\nTEXTING STYLE: ' + (G.chat.style[id] || 'natural, short'));
  sec.push('YASH (the player, texting): ' + G.chat.yashFacts + ' His family, all adults: ' + Object.values(G.kin).map((k) => `${k.full} ${k.age}, ${k.role}`).join('; ') + '.');
  sec.push(`NOW: Day ${S.clock.day}, ${fmtDate(S.clock.day)} 2026, ${hm24(S.clock.min)}. ${fam ? 'In Jaipur it is ' + hm24(S.clock.min - 210) + '.' : 'She is: ' + st.desc + '.'} ${G.cal.weather[dateOf(S.clock.day).getUTCMonth() + 1] || ''} Tokyo sky right now: ${skyNow(S, S.clock.day, S.clock.min)}${fam ? ' (Yash\'s weather in Tokyo; Jaipur\'s weather is not given)' : ''}.${dow(S.clock.day) === 0 && fam ? ' ' + G.chat.sundayCall : ''}`);
  sec.push(G.chat.heatRule[cap] + (cap >= 2 ? ' Done together on the page: ' + [...new Set(ledgerFor(S, id).map((l) => G.chatIntimateFams[l.fam] || l.fam))].join(', ') + '.' : '') + (r && (r.D >= 2) && cap < 2 ? ' (She may want more; the page has not got there yet. Keep it charged, not explicit.)' : ''));
  if (th.lev) { sec.push('He just used leverage (pressure, a favour owed, her position). She reacts like a person: goes cold, or stops replying. Nothing romantic follows.'); } /* r2.3.20 (GIGO R05): building the prompt changes nothing; an accepted reply clears it (applyChat) */
  const query = th.m.findLast((message) => message.f === 'yash')?.t;
  const mem = pickMem(S.mem.filter((m) => fam ? m.who.includes(G.chat.family) || (m.who.length === 1 && m.who[0] === 'yash' && / \(by text\)$/.test(m.text)) : m.who.includes(id)), 10, 3, query).map((m) => `- D${m.d}: ${m.text}${m.thread === 'open' ? ' [still open]' : ''}`); /* r2.2 (RG-7): the scene's notebook rules: open promises and what matters stay */ if (!fam) { for (const x of awareLines(S, [id], id)) mem.push('- ' + x); const gl = growthLines(S, id); if (gl.length) mem.push('- Lately in her own life (let it show): ' + gl.join('; ')); }
  const plans = S.plans.filter((p) => p.who === id || (p.also || []).includes(id)).map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`);
  sec.push('WHAT SHE KNOWS (exact; never contradict; she knows nothing else about his life):\n' + (mem.join('\n') || '- only what is in this chat') + (plans.length ? '\nPlans together: ' + plans.join('; ') : ''));
  const old = []; /* r2.13.0: her page-made texts are already in her thread (inbox entries) */
  const told = textsFor(S, 7).filter((x) => x.tid !== id && (x.aud || []).includes(id)).slice(-4); if (told.length) sec.push('TEXTS FROM OTHER CHATS THAT YASH SHOWED HER: ' + told.map((x) => `${x.who}: "${x.t.slice(0, 140)}"`).join(' · '));
  const hist = [...old, ...th.m.filter((x) => x.f !== 'sys')].sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min)).slice(-16).map((x) => `${x.f === 'yash' ? 'YASH' : (x.who || (fam ? 'family' : c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0])).toUpperCase()} (D${x.d} ${hm24(x.min)}): ${x.t}`);
  sec.push('CHAT SO FAR:\n' + (hist.join('\n') || '(no messages yet)'));
  { const nk = th.m.slice(-6).filter((x) => x.f === 'sys' && /^Not kept: /.test(x.t)).slice(-2).map((x) => '- ' + x.t.slice(0, 140)); if (nk.length) sec.push('NOT KEPT BY THE GAME (her texts said it; the game did not record it):\n' + nk.join('\n') + '\nCarry on from the truth; if it is agreed now, she says it plainly in her own words.'); } /* r2.3.5 (Codex R234-N1): the chat writer hears what the game refused, as the scene writer does */
  { const rm = restMotifs(S); if (rm.length) sec.push('REST THESE (already came up today; leave them out unless Yash brings them up): ' + rm.join('; ') + '.'); } /* r2.2.4: texts see what scenes and other chats already used */
  if (kind === 'open') sec.push(`SHE TEXTS FIRST now: ${G.chat.openers[(th.ping && th.ping.why) || 'thinking']}. Write her opening message(s).`);
  else sec.push(fam ? 'Write the family\'s next messages (each bubble starts with Mummy:, Papa:, Dadi: or Diya:). One or two of them answer, not all four.' : (G.male.includes(id) ? 'Write his reply to Yash\'s last message(s).' : 'Write her reply to his last message(s).'));
  if (note) sec.push(note); /* r2.2.6 (Codex H-01): a rewrite note is inside the budget and the count */ const hiS = () => sec.findIndex((x) => x.startsWith('CHAT SO FAR'));
  let prompt = sec.join('\n\n'); const capTok = 3600;
  while (tok(prompt) > capTok && hist.length > 4) { hist.shift(); sec[hiS()] = 'CHAT SO FAR:\n' + hist.join('\n'); prompt = sec.join('\n\n'); }
  { const ki = sec.findIndex((x) => x.startsWith('WHAT SHE KNOWS')); while (tok(prompt) > capTok && ki >= 0 && sec[ki].split('\n').length > 2) { const ls = sec[ki].split('\n'); ls.splice(1, 1); sec[ki] = ls.join('\n'); prompt = sec.join('\n\n'); } while (tok(prompt) > capTok && hist.length > 1) { hist.shift(); sec[hiS()] = 'CHAT SO FAR:\n' + hist.join('\n'); prompt = sec.join('\n\n'); } } /* r2.1.6 (PERF-2): the chat budget holds on every path */
  return { prompt, tokens: tok(prompt), cap, over: tok(prompt) > capTok, context: turnContext(S, 'chat', { who: id }) };
}
function pingWhy(S, id) { /* r2.13.0: why she texts first, by the data's order (G.chat.pingOrder); each reason is a fact the page can check; the opener text and any reviewed pack line follow the reason (no extra call) */
  const tests = { plan: () => S.plans.some((x) => (x.who === id || (x.also || []).includes(id)) && x.day === S.clock.day + 1), plannow: () => S.plans.some((x) => x.who === id), rough: () => { let busy = 0; for (let m = 420; m < S.clock.min; m += 30) if (where(id, S.clock.day, m, S, { noPlans: true }).state === 'busy') busy += 30; return busy >= (G.chat.roughMins || 420); }, news: () => ((S.growth || {})[id] || []).some((g) => S.clock.day - g.d <= 3 && ['goal', 'progress'].includes(g.kind)) };
  for (const k of G.chat.pingOrder || ['plannow', 'news']) if (tests[k] && tests[k]()) return k === 'plannow' ? 'plan' : k; return 'thinking'; }
function chatTick(S) {
  S.today.ping = S.today.ping || 0; const out = [];
  for (const id of G.romance) { const r = S.rel[id]; const th = threadsOf(S)[id]; if (!r.met || !hasContact(S, id) || r.status === 'closed') continue;
    if (r.lastSeen != null && S.clock.day - r.lastSeen >= 7 && !(th && th.ping) && !(th && th.m.length && th.m[th.m.length - 1].d >= S.clock.day - 2)) { chatThread(S, id).ping = { d: S.clock.day, min: S.clock.min, why: 'unseen' }; out.push(id); } }
  if (S.today.ping >= 1) return out;
  const cands = G.romance.filter((id) => { const r = S.rel[id]; const th = threadsOf(S)[id]; return r.met && hasContact(S, id) && r.status !== 'closed' && r.T >= 1 && chatStatus(S, id).state === 'free' && !(th && (th.ping || th.wait)) && !(th && th.m.length && th.m[th.m.length - 1].d >= S.clock.day); });
  for (const id of cands) { const r = S.rel[id]; const p = Math.min(0.55, 0.12 + 0.08 * r.D + 0.05 * r.T); if (rr(S, 'ping|' + S.clock.day + '|' + S.scene.n + '|' + id) < p) { chatThread(S, id).ping = { d: S.clock.day, min: S.clock.min, why: pingWhy(S, id) }; S.today.ping++; out.push(id); break; } }
  return out;
}
/* ---------- r2.1.5: pre-written texts (zero-call; owner switch; the words were checked at build) ---------- */
function packsOn(S) { return S.set.packs === 'on'; }
function partOfDay(m) { m = m % 1440; return m < 300 ? 'late' : m < 720 ? 'am' : m < 1020 ? 'pm' : m < 1320 ? 'eve' : 'late'; }
function packFill(S, t, id) { const p = S.plans.find((x) => x.who === id); return t.replace(/\{planday\}/g, p ? (p.day === S.clock.day ? 'tonight' : p.day === S.clock.day + 1 ? 'tomorrow' : fmtDate(p.day).split(' ')[0].toLowerCase()) : 'this week'); }
function packFor(S, id) {
  const pool = packsOn(S) && G.packs && G.packs[id]; const th = threadsOf(S)[id]; const r = S.rel[id]; if (!pool || !th || !th.ping || !r || !r.met || r.status === 'closed' || r.X > 1) return null;
  if (chatStatus(S, id).state !== 'free') return null; const cap = chatHeatCap(S, id); const why = th.ping.why; const pd = partOfDay(S.clock.min); const wx = weatherOf(S, S.clock.day); const used = new Set(th.m.map((x) => x.pk).filter(Boolean));
  const ok = pool.filter((e) => (e.why === why || e.why === 'any') && (!e.when || e.when === pd) && (!e.wx || e.wx === wx) && (e.dow == null || e.dow === dow(S.clock.day)) && (e.cap || 0) <= cap && (e.T || 0) <= r.T && (e.D || 0) <= r.D && packContext(S, id, e) && !used.has(e.id) && (why !== 'plan' || S.plans.some((p) => p.who === id)) && !restedIn(S, e));
  return ok.length ? ok[Math.floor(rr(S, 'pk|' + id + '|' + S.clock.day + '|' + S.clock.min) * ok.length)] : null; }
function packContext(S, id, e) { /* r2.1.5b: where she is, what happened today, who he knows */ const mm = S.clock.min % 1440; const w = e.at || e.desc ? mapWhere(S, id) : null;
  if (e.at && w.place !== e.at) return false; if (e.desc && !new RegExp(e.desc, 'i').test(w.desc || '')) return false; if (e.after != null && (mm < 360 ? mm + 1440 : mm) < e.after) return false; if (e.notDow && e.notDow.includes(dow(S.clock.day))) return false;
  if (e.knows && !knownSide(S, e.knows)) return false; if (e.tamDays && (S.flags.tamDays || 0) < e.tamDays) return false; if (e.notToday && (S.today.tam || S.rel[id].lastSeen === S.clock.day)) return false; return true; }
function packOpen(S, id) { const e = packFor(S, id); if (!e) return null; const th = chatThread(S, id);
  for (const t of e.t) th.m.push({ d: S.clock.day, min: S.clock.min, f: id, t: packFill(S, t, id), pk: e.id }); th.ping = null; th.wait = false; th.quick = e.r.map((x) => x[0]); th.pack = e.id; keepThread(th); return e; }
function packReply(S, id, said) {
  const th = threadsOf(S)[id]; if (!th || !th.pack || !packsOn(S)) return false; const e = (G.packs[id] || []).find((x) => x.id === th.pack); th.pack = null; if (!e) return false;
  const hit = e.r.find((x) => x[0] === String(said || '').trim()); if (!hit) return false;
  for (const t of hit[1]) th.m.push({ d: S.clock.day, min: S.clock.min, f: id, t: packFill(S, t, id), pk: e.id }); th.wait = false; th.quick = []; keepThread(th); return true; }
function packFails(S0) { const out = []; for (const [id, pool] of Object.entries(G.packs || {})) { if (!G.romance.includes(id)) out.push('pack for someone who is not one of the six: ' + id); const seen = new Set();
  for (const e of pool) { if (seen.has(e.id)) out.push('pack id twice ' + e.id); seen.add(e.id); if (!(e.cap === 0 || e.cap === 1)) out.push('pack cap must be 0 or 1 (texts from packs never go explicit): ' + e.id); if (e.cap === 1 && !((e.D || 0) >= 2 && (e.T || 0) >= 1)) out.push('flirty pack line without D2/T1: ' + e.id); if (!Array.isArray(e.r) || e.r.length !== 3) out.push('pack needs three replies: ' + e.id); if ((e.at && !G.places[e.at]) || (e.knows && !G.chars[e.knows])) out.push('pack context names something unknown: ' + e.id);
    const all = [...e.t, ...e.r.flatMap((x) => [x[0], ...x[1]])]; for (const ln of all) { const l = ln.replace(/\{planday\}/g, 'friday'); if (inferHeat(l) || heatWord(l) || checkText(S0, l, { heat: 0, who: [id], speaker: id }).length || gatedHits(S0, l).length || G.lex.minorRefs.test(l) || /[{}]/.test(l)) out.push('pack line breaks a rule (' + e.id + '): ' + ln.slice(0, 40)); } } }
  return out; }
function familyPing(S) {
  if (rr(S, 'fam|' + S.clock.day) > 0.65) return null; const th = chatThread(S, G.chat.family); const pool = G.chat.familyPings.filter((p) => !p[2] || (p[2] === 'rain' ? weatherOf(S, S.clock.day) === 'rain' : p[2] === 'typed' ? th.m.filter((x) => x.f === 'yash' && x.d >= S.clock.day - 2).length >= 3 : false)); /* r2.2.6 (Codex A-11): a ready-made line never asserts something that did not happen */ const recent = th.m.slice(-12).map((x) => norm(x.t || ''));
  let k = Math.floor(rr(S, 'famp|' + S.clock.day) * pool.length); for (let n = 0; n < pool.length && recent.includes(norm(pool[k][1])); n++) k = (k + 1) % pool.length; if (recent.includes(norm(pool[k][1]))) return null; const [who, t] = pool[k];
  post(S, G.chat.family, who + ': ' + t, { min: G.chat.familyAt }); return who; } /* r2.11: through the Phone's one door, at its own hour */
function planMoves(S) { /* r2.11: now and then her own life moves a plan; she texts in the morning and offers the next day, same time (only an afternoon or later plan, never a story plan, only if she has his number and the new day passes the calendar's checks) */
  for (const p of S.plans.filter((x) => x.day === S.clock.day && G.romance.includes(x.who) && !/^p-/.test(x.id) && !x.moved && x.slot !== 'M' && hasContact(S, x.who))) {
    if (hash(S.seed + '|move|' + p.id) % 100 >= G.planMove.pct) continue; const d2 = { who: [p.who, ...(p.also || [])], day: p.day + 1, slot: p.slot, at: p.at, where: p.where }; const all = S.plans; S.plans = all.filter((x) => x !== p); const why = planCheck(S, d2, 'event'); S.plans = all; if (why) continue;
    p.day += 1; p.moved = true; const L = G.planMove.why[p.who] || []; post(S, p.who, L[hash(S.seed + p.id) % Math.max(1, L.length)] || 'Something came up today. Same time tomorrow?', { min: G.planMove.at }); } }
