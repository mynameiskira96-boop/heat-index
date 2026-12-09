/* ---------- "Bonds and growth": one knowledge registry ----------
   S.aware[fact][who] = { s: 'knows'|'suspects'|null, how: told|found|witnessed|suspects|seeded, by, d, scene, lied, owned, hit, seen }
   Facts: 'rom:<woman>' (Yash and she are together: exists once the ledger holds an act with her) and the secrets in G.secrets.
   Every check, prompt and screen asks awareOf; consequences apply once (hit). */
/* words count as evidence only when they are about the fact itself */
function personRe(w) { const c = G.chars[w]; return new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i'); }
const ROMEV = /\b(together|seeing \w+|couple|an item|involved with|girlfriend|boyfriend|in love|lovers?|dating|dated|about (you|yash|him|me) and|(you|yash|him) and \w+ (are|were)\b|\w+ and (you|yash|him) (are|were)\b)/i;
function romWords(t) { return G.lex.secret.test(t) || heatWord(t) || ROMEV.test(t); }
function factEvidence(f, text) { const t = String(text || ''); const m = /^rom:(\w+)$/.exec(f || ''); if (m) return personRe(m[1]).test(t) && romWords(t); const sx = (G.secrets || {})[f]; return !!(sx && sx.ev && sx.ev.test(t)); }
function romMem(m, w) { return personRe(w).test(m.text) && /\byash\b/i.test(m.text) && romWords(m.text); } /* a memory about the two of them, not one that only names her */
function planLocationWhy(slot, place) {
  if (slot && !Object.hasOwn(G.cal.slots, slot)) return 'unknown time slot';
  if (place && place !== '-' && !Object.hasOwn(G.places, place)) return 'unknown place';
  return '';
}
const DOWF = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function whenOf(S, text) { /* "2026-04-09 15:00", "Thu 9 Apr 15:00", "Thursday 3pm", "tomorrow 18:30" → {day, at} (at in game minutes; null if no clock) */
  const t = String(text || '').toLowerCase(), d0 = S.clock.day; let day = null;
  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(t); const dm = /\b(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/.exec(t) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})\b/.exec(t);
  const clock = /\b([01]?\d|2[0-3]):([0-5]\d)\b/.exec(t) || /\b(\d{1,2})(?::([0-5]\d))?\s*(am|pm|a\.m\.|p\.m\.)/.exec(t); let at = null;
  if (clock) { let hr = +clock[1]; if (clock[3]) hr = hr % 12 + (/^p/.test(clock[3]) ? 12 : 0); at = hr * 60 + +(clock[2] || 0); if (at < 360) at += 1440; }
  if (iso) day = 1 + Math.round((Date.UTC(+iso[1], +iso[2] - 1, +iso[3]) - +dateOf(1)) / 86400000);
  else if (dm) { const mo = MONS.indexOf(isNaN(+dm[1]) ? dm[1] : dm[2]), dd = +(isNaN(+dm[1]) ? dm[2] : dm[1]); day = 1 + Math.round((Date.UTC(dateOf(1).getUTCFullYear() + (mo < 3 ? 1 : 0), mo, dd) - +dateOf(1)) / 86400000); }
  else if (/\btomorrow\b/.test(t)) day = d0 + 1; else if (/\b(today|tonight)\b/.test(t)) day = d0;
  else { const wd = DOWF.findIndex((w) => new RegExp('\\b' + w.slice(0, 3) + '(' + w.slice(3) + ')?\\b').test(t)); if (wd >= 0) { day = d0 + ((wd - dow(d0) + 7) % 7); if (day === d0 && (at == null || at <= S.clock.min)) day += 7; } }
  return { day, at }; }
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
    text: `Yash and ${firstName(plan.who)} went out together on a date.`, who: ['yash', plan.who] });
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
function involved(S, w, f, e) { const r = S.rel[w]; if (!(r && G.romance.includes(w) && r.met)) return false; return romFact(S, w) || !!(e && e.lied) || !!(((S.aware || {})[f] || {})._hid); } /* owner ruling 2026-11-16: attraction alone (D) costs nothing; a cause must be established: her own romance with Yash on record, or dishonesty (he lied to her, or asked others to hide it). A broken plan has its own cost. */
function learn(S, f, who, how, o) { /* when a woman comes to know about Yash and another woman, the tension between those two rises by one */
  const was = ((S.aware || {})[f] || {})[who]; const note = learn0(S, f, who, how, o); const now = ((S.aware || {})[f] || {})[who]; const m = /^rom:(\w+)$/.exec(f);
  if (m && !S.lab && G.romance.includes(who) && G.romance.includes(m[1]) && now && now.s === 'knows' && !(was && was.s === 'knows')) { const a = who, b = m[1]; const k = S.pairX[a + '|' + b] != null ? a + '|' + b : S.pairX[b + '|' + a] != null ? b + '|' + a : [a, b].sort().join('|'); S.pairX[k] = Math.min(5, (S.pairX[k] || 0) + 1); }
  return note; }
function learn0(S, f, who, how, o) { // the only writer of S.aware; returns a short note or ''
  o = o || {}; if (!factOK(S, f) || !G.chars[who] || who === factAbout(f) || G.chars[who].role === 'minor') return ''; if (who === 'yash' && /^rom:/.test(f)) return '';
  S.aware = S.aware || {}; const A = S.aware[f] = S.aware[f] || {}; const cur = A[who] || null; const sc = S.scene; const seen = o.seen !== false;
  const base = { d: S.clock.day, scene: sc.n, seen: seen || !!(cur && cur.seen) }; { const mw = /^rom:(\w+)$/.exec(f); if (mw && how !== 'lied') { if (!romFact(S, mw[1])) { if (!(cur && cur.s && !cur.scope)) base.scope = 'date'; } else base.scope = undefined; } } /* ruling 2026-11-16: learned when only a date is on record = knows of the date, nothing further */ const nm = firstName(who); const about = /^rom:/.test(f) ? 'Yash and ' + firstName(f.slice(4)) : (G.secrets[f].label || f);
  if (how === 'lied') { A[who] = Object.assign({ s: null }, cur || {}, { lied: S.clock.day, seen: cur ? !!cur.seen : true }); return ''; } /* a lie does not tell Yash she already knew */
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
function romTalkOK(S, speaker, w, txt) {
  if (S.mem.some((m) => m.who.includes(speaker) && romMem(m, w) && (!txt || !MILESTONE.test(txt) || MILESTONE.test(m.text)))) return true;
  const mile = !!txt && MILESTONE.test(txt); const e = ((S.aware || {})['rom:' + w] || {})[speaker];
  if (awareOf(S, 'rom:' + w, speaker) === 'knows' && !(mile && e && e.scope === 'date')) return true; /* ruling 2026-11-16: knowing of a date is not knowing of a kiss */
  if (mile && !romFact(S, w)) return false; /* a suspicion allows a guess or a question, not a statement */
  return false; } /* a memory that merely names her no longer counts */
/* notebook: one selection for scenes, the phone and the screen */
function notebook(S, id) { /* what the two of them share, for the screen: moments (firsts, dates), her own story, the choices Yash made with her */
  const mine = S.mem.filter((m) => m.who.includes(id) && m.who.includes('yash'));
  const firsts = []; { const seen = new Set(); for (const l of ledgerFor(S, id)) if (!seen.has(l.fam)) { seen.add(l.fam); firsts.push({ d: l.d, text: (l.fam === 'kiss' ? 'First kiss' : 'First ' + ((G.fam[l.fam] || {}).name || l.fam).split(/[,/]/)[0].trim().toLowerCase()) + (l.place && G.places[l.place] ? ', ' + G.places[l.place].name : '') }); } }
  const quests = keys(S.quests).filter((q) => q.startsWith('Q-' + id.toUpperCase() + '-') && S.quests[q] > 0).map((q) => ({ id: q, line: (G.quests[q] || [])[S.quests[q] - 1] || '', at: S.quests[q], of: (G.quests[q] || []).length }));
  const choices = G.events.filter((e) => e.decisions && evCast(e).includes(id)).map((e) => { const k = S.flags[decideFlag(e)], d = k && e.decisions.find(([x]) => x === k); return d ? { text: d[3], ev: e.title } : null; }).filter(Boolean);
  return { moments: [...firsts, ...mine].sort((p, q) => p.d - q.d).slice(-12), quests, choices }; }
function firstMet(S, id) {
  const ds = []; const tag = '{' + id + '}'; for (const e of S.log) if (e.prose && e.prose.includes(tag) && e.d != null) { ds.push(e.d); break; } for (const m of S.mem) if (m.who.includes(id) && m.who.includes('yash')) { ds.push(m.d); break; } for (const l of ledgerFor(S, id)) { ds.push(l.d); break; } for (const x of (threadsOf(S)[id] || {}).m || []) if (x.f !== 'sys') { ds.push(x.d); break; } const v = ds.filter((d) => typeof d === 'number'); return v.length ? Math.min(...v) : null; }
function bondSummary(S, id) {
  const r = S.rel[id], c = G.chars[id]; const nm = c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; const led = ledgerFor(S, id); const bits = [];
  const met = firstMet(S, id); if (met != null) bits.push(`You have known ${nm} since Day ${met}.`);
  if (r.lastSeen != null && r.lastSeen !== met) bits.push(`Last together on Day ${r.lastSeen}.`);
  if (led.length) { const k = led.find((l) => l.fam === 'kiss') || led[0]; bits.push(`${k.fam === 'kiss' ? 'First kiss' : 'Together since'} Day ${k.d}.`); }
  const fo = keys(S.aware || {}).filter((f) => /^rom:/.test(f) && f !== 'rom:' + id && (S.aware[f][id] || {}).s === 'knows' && S.aware[f][id].seen).map((f) => S.aware[f][id]); for (const e of fo.slice(-1)) { const w = keys(S.aware).find((f) => S.aware[f][id] === e).slice(4); bits.push(e.how === 'told' ? `You told her about ${firstName(w)} yourself.` : `She found out about ${firstName(w)}${e.lied ? ' after you denied it' : ''}.`); }
  if (r.status === 'closed') bits.push('She has closed the door for now; only a real repair opens it.');
  return bits.join(' '); }
function circumstances(S, id) { const r = S.rel[id]; const out = [];
  for (const p of S.plans.filter((x) => x.who === id)) out.push(['cal', `Plan: ${fmtDate(p.day)}, ${({ M: 'morning', A: 'afternoon', E: 'evening', N: 'night' })[p.slot] || p.slot}: ${p.what}`]);
  if (r.X >= 2) out.push(['warn', r.X >= 4 ? 'She has closed the door for now' : 'Something between you is sore']); /* a spark is flavour, not a circumstance */ if (r.fear === 'touched') out.push(['eye', 'You brushed something she fears']); if (r.fear === 'answered') out.push(['heart', 'You answered her fear']);
  if (G.chars[id].cover && romFact(S, id) && r.cover >= 1) { const A0 = (S.aware || {})['rom:' + id] || {}; const seenKnows = keys(A0).some((x) => G.chars[x] && A0[x].s === 'knows' && A0[x].seen); out.push(['lock', r.cover >= 3 && seenKnows ? 'Someone knows about you two' : r.cover >= 2 ? 'Someone may have noticed you two' : 'You are both being careful']); } /* certainty only from what Yash has seen */
  const A = (S.aware || {})['rom:' + id] || {}; const ks = keys(A).filter((x) => G.chars[x] && A[x].s && A[x].seen); if (ks.length) out.push(['people', 'Who knows about you two: ' + ks.map((x) => firstName(x) + (A[x].s === 'suspects' ? ' (suspects)' : '')).join(', ')]);
  return out; }
const CHAT_KEEP = 80;
const GUESS = /\?\s*$|\b(maybe|probably|i bet|i think|i guess|i hope|are you|did you|do you|have you|will you|you should|go on|admit it)\b/i; const TOYASH = /\b(you|your|yours|yash|you two|the two of you|chai-?boy)\b/i;
function secretFails(S, prose) {
  const page = scriptLines(prose);
  const out = [];
  for (const w of G.romance.filter((id) => S.rel[id]?.met)) {
    const name = personRe(w);
    const fact = 'rom:' + w;
    const disclosed = [];
    for (const line of page) {
      const { who, words } = line;
      if (line.kind === 'speech' && who === 'yash' && romExists(S, w) && factEvidence(fact, words)) disclosed.push(words);
      if (line.kind === 'speech' && who !== 'yash' && who !== w && S.scene.here.includes(who)) {
        const hits = words.split(/(?<=[.!?])\s+/).filter((s) =>
          name.test(s) && (G.lex.secret.test(s) || heatWord(s)) && TOYASH.test(s) && !GUESS.test(s));
        if (hits.some((text) => !disclosed.some((said) => !MILESTONE.test(text) || MILESTONE.test(said)) && !romTalkOK(S, who, w, text))) {
          out.push(`RL-21 ${firstName(who)} speaks of Yash and ${firstName(w)} without having seen or been told anything`);
        }
      }
    }
  }
  return [...new Set(out)];
}
function textsFor(S, days) { // every text on Yash's phone in the last N days: {tid, who, f, t, d, min}
  const out = []; const d0 = S.clock.day - (days || 2);
  for (const [tid, th] of Object.entries(threadsOf(S))) for (const x of th.m || []) if (x.f !== 'sys' && x.d >= d0) out.push({ tid, who: x.f === 'yash' ? 'Yash' : x.who || (G.chars[tid] ? G.chars[tid].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] : tid), f: x.f, t: x.t, d: x.d, min: x.min || 0 }); /* page-made messages are in the threads now (inbox entries) */
  return out.sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min));
}
const shingles = (t) => { const w = norm(t).split(' ').filter(Boolean); const out = []; for (let i = 0; i + 5 <= w.length; i++) { const g = w.slice(i, i + 5); if (g.filter((x) => x.length >= 3 && !G.lex.echoStop.has(x)).length >= 3) out.push(g.join(' ')); } return out; };
function leakFails(S, said, speaker) {
  if (!said || speaker === 'yash') return []; const ns = norm(said);
  for (const x of textsFor(S, 14)) { if (speaker === x.tid) continue; for (const g of shingles(x.t)) if (ns.includes(g)) return [`RL-21 ${speaker} repeats a private text she never saw (${x.tid})`]; }
  return []; }
function famWho(id) { if (id === G.chat.family || id === 'family') return true; for (const [k, v] of Object.entries(G.kin)) if (id === k || id === v.name.toLowerCase()) return v.name; return null; }
function post(S, from, text, o = {}) { /* Phone (ARCHITECTURE-WORLD §2.4): the one way the game itself puts a message on his phone. The family thread holds the family's messages; everyone else's page-made messages go to the inbox (inbox(S)), which the phone shows in their thread. */
  if (!from || !text) return null; const at = o.min ?? S.clock.min, d = o.day ?? S.clock.day;
  if (from === G.chat.family) { const m = /^(Mummy|Papa|Dadi|Diya):\s*/.exec(text); const th = chatThread(S, from); th.m.push({ d, min: at, f: from, who: m ? m[1] : undefined, t: m ? text.slice(m[0].length) : text, unread: 1 }); keepThread(th); return th; }
  const P = phoneOf(S); const t = String(text).slice(0, o.max || 600); const msg = { d, min: at, f: from, t, inbox: 1, seq: (P.seq = (P.seq || 0) + 1) }; chatThread(S, from).m.push(msg); return msg; } /* page-made messages go into the sender's thread as inbox entries (from/text kept for readers of the old shape) */
function phoneOf(S) { if (!S.phone || !S.phone.threads) S.phone = { v: 1, threads: {}, seq: 0 }; return S.phone; } /* phone step 2: S.phone is the one store */
function threadsOf(S) { return phoneOf(S).threads; }
function chatThread(S, id) { const T = threadsOf(S); return T[id] = T[id] || { m: [], wait: false, ping: null }; }
function inbox(S) { const out = []; for (const th of Object.values(threadsOf(S))) for (const x of th.m || []) if (x.inbox) out.push(x); return out.sort((a, b) => (a.seq || 0) - (b.seq || 0) || a.d * 1440 + (a.min || 0) - (b.d * 1440 + (b.min || 0))); } /* the page-made messages, oldest first (what S.msgs used to be), as the live entries */
function keepThread(th) { const chat = th.m.filter((x) => !x.inbox); if (chat.length <= CHAT_KEEP) return; const drop = new Set(chat.slice(0, chat.length - CHAT_KEEP)); th.m = th.m.filter((x) => !drop.has(x)); } /* the last CHAT_KEEP chat messages; page-made messages are kept, as S.msgs kept them */
function seenOnPage(S, id) { const tag = '{' + id + '}'; return S.log.some((e) => e.prose && e.prose.includes(tag)); } /* someone has spoken on the page (the script's own speaker tags) */
function hasContact(S, id) { /* his number for someone is the page's rule (her trust, or a step of her story), never the writer's */
  if (id === G.chat.family) return true;
  if (G.chat.allies.includes(id)) return (G.chat.hasNumber || []).includes(id) || (S.rap[id] || 0) > 0;
  const r = S.rel[id], rule = G.chat.contact[id]; if (!r || !r.met || !rule) return false;
  return r.T >= rule.T || (!!rule.quest && (S.quests[rule.quest[0]] || 0) >= rule.quest[1]); }
function chatHeatCap(S, id) {
  if (!G.romance.includes(id)) return 0;
  const r = S.rel[id]; if (!r || !r.met || r.status === 'closed' || r.X >= 4) return 0;
  if (r.D < 2 || r.T < 1 || r.X > 2) return 0;
  const sober = !drunk(S, id) && !drunk(S, 'yash');
  if (sober && ledgerFor(S, id).length > 0 && r.D >= 3 && r.T >= 2) return 2;
  return 1;
}
function familyPing(S) {
  if (rr(S, 'fam|' + S.clock.day) > 0.65) return null; const th = chatThread(S, G.chat.family); const pool = G.chat.familyPings.filter((p) => !p[2] || (p[2] === 'rain' ? weatherOf(S, S.clock.day) === 'rain' : p[2] === 'typed' ? th.m.filter((x) => x.f === 'yash' && x.d >= S.clock.day - 2).length >= 3 : false)); /* a ready-made line never asserts something that did not happen */ const recent = th.m.slice(-12).map((x) => norm(x.t || ''));
  let k = Math.floor(rr(S, 'famp|' + S.clock.day) * pool.length); for (let n = 0; n < pool.length && recent.includes(norm(pool[k][1])); n++) k = (k + 1) % pool.length; if (recent.includes(norm(pool[k][1]))) return null; const [who, t] = pool[k];
  post(S, G.chat.family, who + ': ' + t, { min: G.chat.familyAt }); return who; } /* through the Phone's one door, at its own hour */
function planMoves(S) { /* now and then her own life moves a plan; she texts in the morning and offers the next day, same time (only an afternoon or later plan, never a story plan, only if she has his number and the new day passes the calendar's checks) */
  for (const p of S.plans.filter((x) => x.day === S.clock.day && G.romance.includes(x.who) && !/^p-/.test(x.id) && !x.moved && x.slot !== 'M' && hasContact(S, x.who))) {
    if (hash(S.seed + '|move|' + p.id) % 100 >= G.planMove.pct) continue; const d2 = { who: [p.who, ...(p.also || [])], day: p.day + 1, slot: p.slot, at: p.at, where: p.where }; const all = S.plans; S.plans = all.filter((x) => x !== p); const why = planCheck(S, d2, 'event'); S.plans = all; if (why) continue;
    p.day += 1; p.moved = true; const L = G.planMove.why[p.who] || []; post(S, p.who, L[hash(S.seed + p.id) % Math.max(1, L.length)] || 'Something came up today. Same time tomorrow?', { min: G.planMove.at }); } }
