/* ---------- parse (model contract) ---------- */
function parseReply(raw) {
  const txt = String(raw || '').replace(/\r/g, ''); let parts = txt.split(/\n\s*={3,}\s*\n/);
  const noSep = parts.length === 1; /* r2.2.5 (Codex P-04): without separators the whole script stays story; its @ lines are taken out below (those after the last story line are the machine block) */
  let prose = parts[0] || '', mach = parts[1] || '', menuTxt = parts.slice(2).join('\n');
  if (!menuTxt && /\nMENU\b/.test(mach)) { const i = mach.search(/\nMENU\b|^MENU\b/m); menuTxt = mach.slice(i); mach = mach.slice(0, i); }
  if (!menuTxt && /\nMENU\b/.test(prose)) { const i = prose.search(/\nMENU\b/); menuTxt = prose.slice(i); prose = prose.slice(0, i); }
  prose = prose.replace(/^(\s*\{\w+(?::\w+)?\}\s*(?:\*[^*\n]*\*\s*)?)°([^°"\n]{1,300})°\s*$/gm, (all, pre, w) => pre + (w.length <= 40 ? '"°' + w + '°"' : '"' + w + '"')); /* r2.3.16: a whisper written °like this° without quotes is still her quoted words */
  prose = prose.replace(/^\s*(?:Narration is [^\n]*|(?:Let me|I'll|I will) (?:write|continue|start)[^\n]*|Here(?:'s| is) (?:the |my )?(?:next |opening |first )?(?:turn|scene|reply|response|continuation|script)\b[^\n]*)\n/i, '').replace(/^(\s*)Narration:\s*/gm, '$1'); /* r2.2.3: the writer's own aside and a literal "Narration:" label never reach the page */
  prose = normalizeScript(prose); /* r3.3.0: one format for every mode; dialects are read here, once */
  const lines = []; const placeAt = []; { /* r2.2.3: a machine line the writer put inside the script is taken out of the story and applied; an @PLACE there also marks the beat where Yash arrives */ const keep = []; let cut = 0; for (const l of prose.split('\n')) { const m = /^\s*@([A-Z]+)\b\s*(.*)$/.exec(l); if (!m) { keep.push(l); continue; } cut++; const at = keep.filter((x) => x.trim()).length; if (m[1] === 'PLACE') placeAt.push({ line: at, arg: m[2].trim() }); lines.push({ tag: m[1], raw: m[2].trim(), args: splitArgs(m[2].trim()), inline: true, at }); } if (cut) prose = keep.join('\n'); if (noSep) { const tot = keep.filter((x) => x.trim()).length; for (const l of lines) if (l.at >= tot) { delete l.inline; delete l.at; } for (let k = placeAt.length - 1; k >= 0; k--) if (placeAt[k].line >= tot) placeAt.splice(k, 1); } }
  for (const l of mach.split('\n')) { const m = /^\s*@([A-Z]+)\s*(.*)$/.exec(l); if (m) lines.push({ tag: m[1], raw: m[2].trim(), args: splitArgs(m[2].trim()) }); }
  const menu = { kind: 'open', opts: [] }; const mk = /MENU\s+(fork|beat|open|hub)/i.exec(menuTxt); if (mk) menu.kind = mk[1].toLowerCase(); else menu.repaired = true;
  for (const l of menuTxt.split('\n')) { const m = /^\s*(\d+)[.)]\s*(.+)$/.exec(l); if (!m) continue; let t = m[2].trim(); const o = { tag: null, go: null, ev: null };
    t = t.replace(/\{go:([A-Z0-9-]+)\}/g, (_, x) => { o.go = x; return ''; }).replace(/\{ev:([A-Za-z0-9-]+)\}/g, (_, x) => { o.ev = x; return ''; }).replace(/\{(phone|invite):\s*([a-z]+)\}/gi, (_, k, x) => { o[k.toLowerCase()] = x.toLowerCase(); return ''; }).replace(/\{promise:\s*([a-z]+)\s*\|\s*([^}]{1,90})\}/gi, (_, w, x) => { o.promise = { who: w.toLowerCase(), what: x.trim() }; return ''; }).replace(/\{[a-z]+(?::[^}]*)?\}/gi, '').trim(); /* r3.4.0: {promise:id|what} is a typed verb (the page records it when picked); any other brace tag is never shown */ /* r3.2.2: {phone:id} opens her chat; {invite:id} the invite sheet */
    const tg = /^\[(\w+)\]/.exec(t); if (tg) o.tag = tg[1]; o.text = t; menu.opts.push(o); }
  for (const l of lines) { l.raw = unmark(l.raw); l.args = splitArgs(l.raw); } for (const o of menu.opts) { o.text = unmark(o.text); if (o.tag == null) { const tg = /^\[(\w+)\]/.exec(o.text); if (tg) o.tag = tg[1]; } } /* r2.3.15/17 (Codex R314-M01): voice marks live only in her quoted words; every machine line and option, wherever it was found, is read clean */
  prose = kinNpc(prose); /* r3.2.1 (day-1 trail): family written as a no-name extra is read as the family member */
  const sm = stripMoods(prose.trim()); const clean = unmark(sm.prose);
  return { prose: clean, lines, menu, md: sm.md, placeAt, ...(clean !== sm.prose ? { styled: sm.prose } : {}) }; /* r2.3.13: every check reads the clean text; the marks are kept only for the page */
}
/* ---------- r3.3.0 the Bridge: ONE normalizer (owner: "one format, one parser, one normalizer"). Every mode's script passes through it once, here;
   the page and every check read only its canonical lines: {id:mood} "words" · {id:mood} *action* · ~ thought · plain narration · ♪ sound · >> / << texts. ---------- */
const MOODMAP = { teasing: 'tease', playful: 'tease', smirk: 'tease', smug: 'tease', calm: 'neutral', serious: 'neutral', quiet: 'neutral', nervous: 'flustered', embarrassed: 'flustered', awkward: 'flustered', blushing: 'shy', angry: 'upset', annoyed: 'upset', irritated: 'upset', cold: 'upset', smiling: 'happy', cheerful: 'happy', warm: 'happy', glad: 'happy', giggling: 'laugh', laughing: 'laugh', curious: 'think', thoughtful: 'think', pensive: 'think', soft: 'tender', gentle: 'tender', loving: 'tender', fond: 'tender', aroused: 'want', lustful: 'want', hungry: 'want', heated: 'want', startled: 'surprised', shocked: 'surprised', tearful: 'crying', eager: 'excited' };
const moodOk = (m) => { const x = String(m || '').toLowerCase(); return MOODS.includes(x) ? x : MOODMAP[x] || ''; };
function personId(name) { const n = String(name || '').toLowerCase(); if (G.chars[n]) return n; if (G.kin[n]) return n; return keys(G.chars).find((id) => firstName(id).toLowerCase() === n) || keys(G.kin).find((k) => (G.kin[k].name || '').toLowerCase() === n) || null; }
const YOU_VERB = { is: 'are', was: 'were', has: 'have', does: 'do', "isn't": "aren't", "wasn't": "weren't", "hasn't": "haven't", "doesn't": "don't", goes: 'go' };
const unS = (v) => YOU_VERB[v] || (/ies$/.test(v) ? v.slice(0, -3) + 'y' : /(ss|sh|ch|x|z|o)es$/.test(v) ? v.slice(0, -2) : /[^s]s$/.test(v) ? v.slice(0, -1) : v);
/* Yash's own action beats say "you" (EN-24). A beat already in the second person is left as written: its he/him/his are other people
   ("you hand him his goggles"). Only a beat the writer slipped into the third person about Yash is turned ("He hands her the cup"). */
function youAction(t) { if (/\b(you|your|yours|yourself)\b/i.test(t) || !/\b(he|him|his|himself)\b/i.test(t)) return t;
  if (/\b[Hh]e\b/.test(t)) t = t.replace(/\b(and|then|but) ([a-z]{3,}s)\b/g, (all, c, v) => c + ' ' + unS(v)); /* "He stands and stretches" → "and stretch" */
  return t.replace(/\b(He|he)('s)?\s+([a-z']+)/g, (all, he, s, v) => (he === 'He' ? 'You' : 'you') + (s ? "'re " + v : ' ' + unS(v)))
    .replace(/\bhimself\b/g, 'yourself').replace(/\bhis\b/g, 'your').replace(/\bHis\b/g, 'Your').replace(/\bhim\b/g, 'you'); }
function normalizeScript(prose) { const out = [];
  for (let ln of String(prose || '').split('\n')) { if (!ln.trim()) { out.push(ln); continue; } ln = ln.replace(/\s+$/, '');
    ln = ln.replace(/^(\s*)(?:Narration(?: line)?|Narrator|Action|Speech|Scene)\s*:\s*/i, '$1').replace(/^\s*Thought\s*:\s*/i, '~ ').replace(/^\s*(?:Sound|SFX)\s*:\s*/i, '♪ '); /* r3.3.0 (Day-1 trail: "Narration line:" printed): a copied format label is dropped */
    { const nm = /^(\s*)\{npc(?::(\w+))?\}\s*([^|"“*]{1,40}?)\s*\|\s*(.*)$/.exec(ln); const id = nm && (personId(nm[3]) || personId(nm[3].split(/[\s-]/)[0])); if (id && G.chars[id] && !G.kin[id]) ln = nm[1] + '{' + id + ':' + (nm[2] || 'neutral') + '} ' + nm[4]; } /* r3.3.0 (owner, day 1: "Anand" dropped as a passer-by): a cast name on a no-id line is that person; the roster rule then keeps it if they are in the scene */
    { const lb = /^(\s*\{(\w+)(?::\w+)?\})\s*([^|"“*]{1,40}?)\s*\|\s*/.exec(ln); if (lb && lb[2] !== 'npc' && G.chars[lb[2]] && personId(lb[3].split(/[\s-]/)[0]) === lb[2]) ln = lb[1] + ' ' + ln.slice(lb[0].length); } /* {meena:neutral} Meena | "…" → {meena:neutral} "…" */
    let m = /^\s*([A-Z][\w'-]{1,20})\s*(?:\{(\w+)\}|\((\w+)\))?\s*:\s*((?:\*[^*]+\*\s*)?["“].*)$/.exec(ln) || /^\s*([A-Z][\w'-]{1,20})\s*(?:\{(\w+)\}|\((\w+)\))\s*((?:\*[^*]+\*\s*)?["“].*)$/.exec(ln); /* "Airi {happy}: …", "Airi (happy): …", "Airi: …" */
    if (m && !/^(Note|Narration|Scene|Place|Time)$/i.test(m[1])) { const id = personId(m[1]); const md = moodOk(m[2] || m[3]); ln = id ? '{' + id + (md ? ':' + md : '') + '} ' + m[4] : '{npc' + (md ? ':' + md : '') + '} ' + m[1] + ' | ' + m[4]; }
    ln = ln.replace(/^(\s*)\{([A-Za-z]+)(?::(\w*))?\}/, (all, sp, id, md) => { const i = id.toLowerCase(); const mm = moodOk(md); return sp + '{' + i + (mm ? ':' + mm : '') + '}'; });
    if (/^\s*\([^()]{2,300}\)\s*$/.test(ln)) ln = '~ ' + ln.trim().slice(1, -1).trim(); /* (a thought) */
    ln = ln.replace(/\*\*([^*\n]{1,60})\*\*/g, '+$1+'); /* **word** is the stress mark the page draws in bold */
    const pm = /^(\s*\{(\w+)(?::\w+)?\}\s*)(.*)$/.exec(ln); if (!pm) { out.push(ln); continue; } const pre = pm[1], who = pm[2]; let body = pm[3];
    /* One speaker line becomes its canonical lines: an action after the words, or between two quotes, gets its own line;
       a ~ outside the quotes starts a thought, which is always its own ~ line (the page draws it in the thought panel, never in a speech box). */
    const segs = body.match(/\*[^*]+\*|"[^"]*"|“[^”]*”|[^*"“”]+/g) || [body]; const lines = []; let cur = '', quoted = false, acted = false, thought = '';
    const flush = () => { if (cur.trim()) lines.push(pre + cur.replace(/\s+/g, ' ').trim()); if (thought.trim()) lines.push('~ ' + thought.replace(/\s+/g, ' ').trim()); cur = ''; thought = ''; quoted = false; acted = false; };
    for (const sg of segs) {
      if (thought) { if (!/^["“*]/.test(sg)) { thought += sg; continue; } flush(); } /* a thought runs to the next spoken words or action */
      if (/^\*/.test(sg)) { const a = who === 'yash' ? youAction(sg) : sg; if (!quoted && !acted) { cur += a + ' '; acted = true; } else { flush(); lines.push(pre + a); } }
      else if (/^["“]/.test(sg)) { if (quoted) flush(); cur += sg + ' '; quoted = true; }
      else { const k = sg.search(/(?:^|\s)~(?=\s|$)/); if (k < 0) cur += sg; else { cur += sg.slice(0, k); thought = sg.slice(k).replace(/^\s*~/, '') || ' '; } } }
    flush(); out.push(...(lines.length ? lines : [ln])); }
  return out.join('\n'); }
/* r3.3.1 (rebuild 2): ONE reader of a canonical script line, for every check (scriptLines) and for the page (vnParas draws only).
   Kinds and fields are the checks' own, unchanged: speech / npc (words = quoted words, action = the rest), text, thought, narr.
   For the page it adds: act (a leading action, "*smiles*" or "whispers" before the quote), body (what follows it), actOnly, sound (♪), dir.
   Words written without quotes are both: the page shows them as her speech, so they are her words (stop and consent read them), and they stay
   in action as before (act detection still reads them); unquoted text shaped like narration is never counted as her words. A ♪ line keeps its kind (narr, or speech with an id) so act detection still sees it. */
const lineWords = (x) => (x.match(QRE) || []).map((q) => q.slice(1, -1)).join(' ');
const lineAct = (x) => x.replace(QRE, ' ').replace(/\*/g, ' ').replace(/\s+/g, ' ').trim();
function spokenLine(o, text) { const body0 = String(text || '').replace(/\{\w+(?::\w*)?\}\s*/g, ''), t = body0.trim();
  o.words = lineWords(body0); o.action = lineAct(body0);
  if (/^♪/.test(t)) return Object.assign(o, { sound: true, body: t.replace(/^♪\s*/, '') });
  if (/^\*[^*]+\*$/.test(t)) return Object.assign(o, { actOnly: true, act: t.slice(1, -1), body: '' });
  let act = '', body = body0; const a = /^\*([^*\n]{1,240})\*\s*/.exec(body0);
  if (a && body0.slice(a[0].length).trim()) { act = a[1]; body = body0.slice(a[0].length); }
  else { const lead = /^([a-z][^"“*]{0,60}?)[,:]?\s+(["“].*)$/.exec(body0); if (lead) { act = lead[1].trim(); body = lead[2]; } } /* "whispers "…"" without asterisks is an action too */
  { const said = body.replace(/\*/g, ' ').replace(/\s+/g, ' ').trim(); const nm = G.chars[o.who] ? firstName(o.who).replace(/[^\w]/g, '') : '';
    if (said && !/["“”]/.test(body) && !new RegExp('^(she|he|they|you|your|it|the|her|his' + (nm ? '|' + nm : '') + ')\\b', 'i').test(said)) o.words = [o.words, said].filter(Boolean).join(' '); } /* unquoted words the page shows as speech are words; narration-shaped text ("she pulls him close") stays action only */
  return Object.assign(o, { act, body }); }
function scriptLine(raw, pov) { raw = String(raw || '').trim(); let m;
  if ((m = /^\{npc\}\s*([^|"]*)\|\s*(.*)$/.exec(raw))) return spokenLine({ kind: 'npc', who: 'npc', label: m[1].trim(), raw }, m[2]);
  if ((m = /^\{(\w+)\}\s*(.*)$/.exec(raw))) return spokenLine({ kind: 'speech', who: m[1].toLowerCase(), raw }, m[2]);
  if ((m = /^(>>|<<)\s*(\w+)\s*:\s*(.*)$/.exec(raw))) return { kind: 'text', dir: m[1] === '>>' ? 'in' : 'out', who: m[1] === '>>' ? m[2].toLowerCase() : 'yash', to: m[1] === '<<' ? m[2].toLowerCase() : 'yash', words: m[3], action: '', raw };
  if (/^~/.test(raw)) return { kind: 'thought', who: pov || 'yash', words: raw.replace(/^~\s*/, ''), action: '', raw };
  const n = { kind: 'narr', who: null, words: '', action: raw, raw }; if (/^♪/.test(raw)) return Object.assign(n, { sound: true, body: raw.replace(/^♪\s*/, '') });
  return /^\*[^*]+\*$/.test(raw) ? Object.assign(n, { actOnly: true, act: raw.slice(1, -1) }) : n; } /* a line that is only *an action* is drawn as an action */
/* r3.2.2 (owner: typed action contracts): every option the writer offers resolves to exactly one handler before it is shown:
   go (a place), ev (an event), phone (her chat, no model call), invite (the invite sheet), act (continue the scene), pass (let time pass).
   An option that cannot resolve is dropped with a note, so nothing falls through to "stay where you are". */
function typeOptions(S, P, kind) { const notes = []; const sc = S.scene; const textable = (id) => !!G.chars[id] && id !== 'yash' && !sc.here.includes(id) && hasContact(S, id) && (!G.romance.includes(id) || !!(S.rel[id] && S.rel[id].met));
  const namedIn = (t) => keys(G.chars).filter((id) => id !== 'yash' && G.chars[id].role !== 'minor' && G.chars[id].role !== 'antagonist' && firstName(id).length > 2 && nameRe(id).test(t));
  P.menu.opts = P.menu.opts.filter((o) => { const t = o.text || '';
    if (o.phone || /^text$/i.test(o.tag || '')) { const who = o.phone || namedIn(t)[0] || null; if (!who || !textable(who)) { notes.push('option dropped (no number for ' + (who || 'anyone named') + ')'); return false; } o.type = 'phone'; o.who = who; o.go = null; o.ev = null; return true; }
    if (o.invite) { if (!textable(o.invite)) { notes.push('option dropped (cannot invite ' + o.invite + ')'); return false; } o.type = 'invite'; o.who = o.invite; o.go = null; return true; }
    if (o.promise && !(G.chars[o.promise.who] || (G.kin || {})[o.promise.who]) || (o.promise && o.promise.who === 'yash')) { notes.push('promise tag dropped (unknown ' + o.promise.who + ')'); delete o.promise; } /* r3.4.0: the option stays; only a promise to someone the page knows is recorded */
    if (o.ev) { if (G.events.some((e) => e.id === o.ev)) { o.type = 'ev'; return true; } o.ev = null; }
    if (o.go) { if (G.places[o.go]) { o.type = 'go'; return true; } notes.push('option dropped (unknown place ' + o.go + ')'); return false; }
    if (kind === 'hub') { o.type = 'go'; o.go = sc.place; return true; } /* a hub option with no target is a scene right here, said explicitly */
    o.type = /^(wait|let time pass)\b/i.test(t.replace(/^\[\w+\]\s*/, '')) ? 'pass' : 'act'; return true; });
  return notes; }
function splitArgs(s) { const out = []; let rest = String(s || ''); /* r3.2.1 (day-1 trail): the quoted text runs to the last quote mark on the line, so a quote inside it ("Not "later"") no longer cuts it short (a memory was kept as "Reply when you see this. Not") */
  for (;;) { rest = rest.replace(/^\s+/, ''); if (!rest) break;
    if (rest[0] === '"') { const end = rest.lastIndexOf('"'); if (end > 0) { out.push({ q: rest.slice(1, end) }); rest = rest.slice(end + 1); continue; } out.push(rest); break; }
    const m = /^\S+/.exec(rest); out.push(m[0]); rest = rest.slice(m[0].length); }
  return out; }
function kinNpc(t) { return String(t || '').replace(/^(\s*)\{npc(:\w+)?\}\s*(\*[^*\n]*\*\s*)?([A-Za-z]+)\s*\|\s*/gm, (all, sp, mood, act, label) => { const id = Object.keys(G.kin || {}).find((k) => G.kin[k].name.toLowerCase() === label.toLowerCase()); return id ? sp + '{' + id + (mood || '') + '} ' + (act || '') : all; }); } /* r3.2.1: "{npc} Dadi | ..." is Dadi */
const quoteOf = (args) => (args.find((a) => typeof a === 'object') || {}).q || '';
const plain = (args) => args.filter((a) => typeof a === 'string');
function dialogueOf(prose, id) { const out = []; const re = new RegExp('\\{' + id + '\\}\\s*([^\\n]+)', 'g'); let m; while ((m = re.exec(prose))) out.push(m[1]); return out.join(' '); }
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9ぁ-んァ-ン一-龯 ]/g, ' ').replace(/\s+/g, ' ').trim();

/* ---------- local repair (no extra call) ---------- */
function repair(S, P) {
  const notes = [];
  const offsets = [0];
  let visible = 0;
  P.prose = P.prose.split('\n').map((para) => {
    const kept = para.split(/(?<=[.!?])\s+/).filter((line) => {
      if (!G.lex.bookkeeping.test(line)) return true;
      notes.push('removed bookkeeping');
      return false;
    }).join(' ');
    if (para.trim()) {
      if (kept.trim()) visible++;
      offsets.push(visible);
    }
    return kept;
  }).join('\n');
  for (const tag of P.lines) if (tag.inline) tag.at = offsets[tag.at];
  for (const [id, re, side] of G.lex.sides) if (S.scene.here.includes(id) || id === 'yash') P.prose = P.prose.replace(re, (all, a, wrong, b) => { notes.push('side fixed ' + id); return a + (wrong[0] === wrong[0].toUpperCase() ? side[0].toUpperCase() + side.slice(1) : side) + b; });
  if (P.menu.kind === 'fork' && !S.scene.held && S.scene.forks >= (S.scene.short ? 1 : 3)) { P.menu.kind = 'beat'; P.menu.opts = P.menu.opts.slice(0, 3); notes.push('fork cap'); }
  if (P.menu.kind === 'fork' && S.scene.held) P.menu.kind = 'beat';
  if (P.menu.kind === 'hub') P.menu.opts = P.menu.opts.slice(0, 6); else if (P.menu.kind === 'fork') P.menu.opts = P.menu.opts.slice(0, 5); else if (P.menu.kind === 'beat') P.menu.opts = P.menu.opts.slice(0, 3);
  P.menu.opts = P.menu.opts.filter((o) => { if (G.lex.nextLevel.test(o.text) || /\d+\s*(trust|desire|respect)|\(\+|requires/i.test(o.text)) { notes.push('option stripped'); return false; } return true; });
  if (P.menu.kind === 'open') P.menu.opts = [];
  return notes;
}

/* ---------- apply (the only place state changes) ---------- */
function present(S) { return new Set(['yash', ...S.scene.here]); }
function turnMinutes(S, mode, placeBefore, skip, asked) {
  if (mode === 'hub' || skip) return 180; if (asked != null) { if (!placeBefore || placeBefore === S.scene.place) return asked; } else if (S.scene.held) return G.cal.turnMin;
  const base = asked != null ? asked : G.cal.turnMin + 10 * Math.min(2, S.scene.qn || 0); /* r2.11: @TIME from the writer (2–45 minutes); otherwise the page's default */ if (!placeBefore || placeBefore === S.scene.place) return base;
  const rt = route(S, placeBefore, S.scene.place); return base + (rt.no ? 40 : Math.max(5, rt.mins)); } /* r2.9: the same route as the map */
function workShift(S, k, code) { /* r2.1.7 (R-05): one work resolver for map and scene: at Tamayura while it is open, once a day, the map's weekly wages; permission changes Exposure only */
  if (k !== 'cash' && k !== 'meals') return { ok: false, why: 'kind' }; if (!/^PL-TAM-(CAFE|BAR)$/.test(code || '') || !placeOpen(code, S.clock.day, S.clock.min)) return { ok: false, why: 'only at Tamayura while open' };
  S.flags.tamWorked = true; if ((S.today.acts || {}).work) return { ok: false, why: 'once a day' }; if (shiftsThisWeek(S) >= WD().pay.perWeek) return { ok: false, why: 'shifts this week' }; const note = shiftPay(S, k); /* r2.8.0: one shift a day, paid every time */
  S.today.acts = Object.assign({}, S.today.acts, { work: 1 }); return { ok: true, note }; }
const UNREALIZED = /\b(no|not|never|if|maybe|might|could|would|will|tomorrow|hope|plan to|going to)\b|n['’]t\b|['’]ll\b/i;
function claimEvidence(proposal, quote, options = {}) {
  const { audience, actors, match, verb, completed, narration } = options;
  if (quote && !proposal.shown(quote, audience)) return false;
  const lines = quote ? proposal.evidence(quote) : proposal.page.map((line) => ({ line }));
  return lines.some(({ line }) => {
    if (narration ? line.kind !== 'narr' : !['narr', 'speech'].includes(line.kind)) return false;
    return [line.action, line.words].filter(Boolean).some((body) => {
      if (quote && !holder([body], quote)) return false;
      return (body.match(/[^.!?;]+[.!?;]*/g) || []).some((clause) =>
        (!quote || Boolean(holder([clause], quote))) &&
        (!actors || actors.some((id) => line.who ? line.who === id :
          G.chars[id].name.split(/\s+/).filter((word) => word.length > 2 && !/^(grandma|coach|professor)$/i.test(word))
            .some((word) => holder([clause], word)))) &&
        (!match || match.test(clause)) && (!verb || verb.test(clause)) && (!completed || !(/[?]/.test(clause) || UNREALIZED.test(clause))));
    });
  });
}
/* r2.2.3: places by code or by name; homes; where in a turn the place changes */
function resolvePlace(arg) { const a = String(arg || '').trim().replace(/^["']|["']$/g, ''); if (!a || /^here$/i.test(a)) return null; const c0 = a.split(/\s+/)[0]; if (G.places[c0]) return c0; const up = c0.toUpperCase(); if (G.places[up]) return up; if (G.places['PL-' + up]) return 'PL-' + up;
  const words = a.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w.length >= 4 && !/^(the|that|this|with|room|place|floor|building|tokyo)$/.test(w)); if (!words.length) return null;
  const hits = keys(G.places).filter((c) => { const n = G.places[c].name.toLowerCase(); return words.every((w) => n.includes(w)); }); return hits.length === 1 ? hits[0] : null; }
