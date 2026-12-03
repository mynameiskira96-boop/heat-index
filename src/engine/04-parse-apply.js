/* ---------- parse (model contract) ---------- */
function parseReply(raw) {
  const txt = String(raw || '').replace(/\r/g, ''); let parts = txt.split(/\n\s*={3,}\s*\n/);
  const noSep = parts.length === 1; /* r2.2.5 (Codex P-04): without separators the whole script stays story; its @ lines are taken out below (those after the last story line are the machine block) */
  let prose = parts[0] || '', mach = parts[1] || '', menuTxt = parts.slice(2).join('\n');
  if (!menuTxt && /\nMENU\b/.test(mach)) { const i = mach.search(/\nMENU\b|^MENU\b/m); menuTxt = mach.slice(i); mach = mach.slice(0, i); }
  if (!menuTxt && /\nMENU\b/.test(prose)) { const i = prose.search(/\nMENU\b/); menuTxt = prose.slice(i); prose = prose.slice(0, i); }
  prose = prose.replace(/^(\s*\{\w+(?::\w+)?\}\s*(?:\*[^*\n]*\*\s*)?)°([^°"\n]{1,300})°\s*$/gm, (all, pre, w) => pre + (w.length <= 40 ? '"°' + w + '°"' : '"' + w + '"')); /* r2.3.16: a whisper written °like this° without quotes is still her quoted words */
  prose = prose.replace(/^\s*(?:Narration is [^\n]*|(?:Let me|I'll|I will) (?:write|continue|start)[^\n]*|Here(?:'s| is) (?:the |my )?(?:next |opening |first )?(?:turn|scene|reply|response|continuation|script)\b[^\n]*)\n/i, '').replace(/^(\s*)Narration:\s*/gm, '$1'); /* r2.2.3: the writer's own aside and a literal "Narration:" label never reach the page */
  const lines = []; const placeAt = []; { /* r2.2.3: a machine line the writer put inside the script is taken out of the story and applied; an @PLACE there also marks the beat where Yash arrives */ const keep = []; let cut = 0; for (const l of prose.split('\n')) { const m = /^\s*@([A-Z]+)\b\s*(.*)$/.exec(l); if (!m) { keep.push(l); continue; } cut++; const at = keep.filter((x) => x.trim()).length; if (m[1] === 'PLACE') placeAt.push({ line: at, arg: m[2].trim() }); lines.push({ tag: m[1], raw: m[2].trim(), args: splitArgs(m[2].trim()), inline: true, at }); } if (cut) prose = keep.join('\n'); if (noSep) { const tot = keep.filter((x) => x.trim()).length; for (const l of lines) if (l.at >= tot) { delete l.inline; delete l.at; } for (let k = placeAt.length - 1; k >= 0; k--) if (placeAt[k].line >= tot) placeAt.splice(k, 1); } }
  for (const l of mach.split('\n')) { const m = /^\s*@([A-Z]+)\s*(.*)$/.exec(l); if (m) lines.push({ tag: m[1], raw: m[2].trim(), args: splitArgs(m[2].trim()) }); }
  const menu = { kind: 'open', opts: [] }; const mk = /MENU\s+(fork|beat|open|hub)/i.exec(menuTxt); if (mk) menu.kind = mk[1].toLowerCase(); else menu.repaired = true;
  for (const l of menuTxt.split('\n')) { const m = /^\s*(\d+)[.)]\s*(.+)$/.exec(l); if (!m) continue; let t = m[2].trim(); const o = { tag: null, go: null, ev: null };
    t = t.replace(/\{go:([A-Z0-9-]+)\}/g, (_, x) => { o.go = x; return ''; }).replace(/\{ev:([A-Za-z0-9-]+)\}/g, (_, x) => { o.ev = x; return ''; }).trim();
    const tg = /^\[(\w+)\]/.exec(t); if (tg) o.tag = tg[1]; o.text = t; menu.opts.push(o); }
  { let last = null; for (const l of menuTxt.split('\n')) { if (/^\s*\d+[.)]\s*/.test(l)) { last = menu.opts.find((o) => l.includes(o.text.slice(0, 20))) || last; continue; } const m = /^\s*>(?!>)\s?(.+)$/.exec(l); if (m && last) last.react = m[1].split(/\s+\/\s+/).map((x) => x.trim()).filter(Boolean).slice(0, 2); } } /* r2.0.16 (C-4 1c): instant reaction lines */
  for (const l of lines) { l.raw = unmark(l.raw); l.args = splitArgs(l.raw); } for (const o of menu.opts) { o.text = unmark(o.text); if (o.tag == null) { const tg = /^\[(\w+)\]/.exec(o.text); if (tg) o.tag = tg[1]; } if (o.react) o.react = o.react.map(unmark); } /* r2.3.15/17 (Codex R314-M01): voice marks live only in her quoted words; every machine line and option, wherever it was found, is read clean */
  prose = kinNpc(prose); for (const o of menu.opts) if (o.react) o.react = o.react.map(kinNpc); /* r3.2.1 (day-1 trail): family written as a no-name extra is read as the family member */
  const sm = stripMoods(prose.trim()); const clean = unmark(sm.prose);
  return { prose: clean, lines, menu, md: sm.md, placeAt, ...(clean !== sm.prose ? { styled: sm.prose } : {}) }; /* r2.3.13: every check reads the clean text; the marks are kept only for the page */
}
function dropEcho(raw, react) { /* r2.8.4: the writer sometimes repeats the lines already on screen after his choice; they showed twice (owner trail day 2). Leading script lines equal to them are taken out before reading. r3.2.1 (day-1 trail): an echo may start at any of those lines (it began at the second, Genda's, and was missed), and a line that repeats one and then goes on keeps only what is new */
  const who = (l) => (/^\s*\{(\w+)/.exec(String(l || '')) || [])[1] || '';
  const key = (l) => norm(String(l || '').replace(/^\s*\{[^}]*\}\s*/, '').replace(/^\s*\*[^*]*\*\s*/, ''));
  const want = (react || []).map((l) => ({ k: key(l), w: who(l) })).filter((x) => x.k); if (!want.length) return raw;
  const lines = String(raw || '').split('\n'); let i = 0, k = 0, hit = 0;
  while (i < lines.length && k < want.length) { if (!lines[i].trim()) { i++; continue; } const lk = key(lines[i]); const j = want.findIndex((x, n) => n >= k && x.k === lk); if (j >= 0) { lines.splice(i, 1); k = j + 1; hit++; continue; }
    const p = want.findIndex((x, n) => n >= k && x.w && x.w === who(lines[i]) && x.k.length >= 8 && lk.startsWith(x.k + ' ')); if (p >= 0) { const q = /"([^"]*)"\s*$/.exec(lines[i]); const said = q ? q[1] : ''; const rk = want[p].k.split(' ').length; const words = said.split(/\s+/); let cut = 0, seen = 0; while (cut < words.length && seen < rk) { if (norm(words[cut])) seen += norm(words[cut]).split(' ').length; cut++; } const rest = words.slice(cut).join(' ').trim(); if (q && rest && norm(rest)) { lines[i] = lines[i].slice(0, q.index) + '"' + rest + '"'; hit++; } } break; }
  return hit ? lines.join('\n') : raw; }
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
const NUMV = /\b(swap|swaps|swapped|swapping|exchange[sd]?|exchanging|trade[sd]?|trading|gives?|gave|giving|hands?|handed|pass(?:es|ed)?|types?|typed|typing|adds?|added|scans?|scanned|saves?|saved|puts?|punch(?:es|ed)?|writes?|wrote|jots?|jotted|scribbles?|scribbled)\b/i;
const NUMPAIR = /\b(?:numbers|contacts|contact details)\b/i, NUMAPP = /\bLINE\b|\bQR\b/;
const NUMHER = /\bher\s+(?:phone\s+|mobile\s+|cell\s+)?number\b/i, NUMMINE = /\bmy\s+(?:phone\s+|mobile\s+|cell\s+)?number\b/i, NUMSW = /\b(swap|swaps|swapped|swapping|exchange[sd]?|exchanging|trade[sd]?|trading)\b/i;
function numClause(c, who) { /* one clause of a line: a completed swap of HER number to Yash, not asked for, promised, refused, or given to someone or something else. r2.2.7 (Codex P-01): bound to whose number and who receives it */
  const t = String(c || '').trim(); if (!t || /\?\s*$/.test(t)) return false; if (!NUMV.test(t)) return false;
  const swap = NUMSW.test(t) && (NUMPAIR.test(t) || /\bphone\s+numbers\b/i.test(t));
  const ex = swap || (who !== 'yash' && (NUMHER.test(t) || (who === 'her' && NUMMINE.test(t)) || /\bnumber\s+into\s+(?:your|yash'?s?)\s+phone\b/i.test(t))) || (NUMAPP.test(t) && /\b(you|your)\b/i.test(t)); if (!ex) return false; /* "your number" is Yash's own: never hers */
  if (/\b(no|not|never|later|maybe|almost|nearly|forgot|will|shall|gonna|going to|tomorrow|next time|could|would|can|if|might|should|want|wants|wanted)\b|n['’]t\b|['’]ll\b/i.test(t)) return false;
  if (/^\s*(please\s+)?(give|send|let me|tell me|pass)\b|\b(please|ask(?:s|ed|ing)?|request(?:s|ed|ing)?|beg(?:s|ged)?|wonder(?:s|ed)?|hope(?:s|d)?)\b/i.test(t)) return false; /* a request is not an exchange */
  if (/\bto\s+(?!you\b|yash\b)(?:the|a|an|his|their|[A-Z])/.test(t) || /\bon\s+(?:the|a|an)\s+(?:\w+\s+)?(?:form|sheet|list|board|register|application)\b/i.test(t)) return false; /* given to someone or something else */
  return swap ? /\b(you|your|yash|we|us|our)\b/i.test(t) : /\b(you|your|yours|yash)\b/i.test(t); }
const otherNamed = (t, ws) => keys(G.chars).some((x) => x !== 'yash' && !ws.includes(x) && /^[A-Z][a-z]/.test(firstName(x)) && nameRe(x).test(t)); /* a person named in the text who is not one of these women (group names like "the Vermas" are not names) */
const NUMWATCH = /,?\s*\b(?:while|whilst|as)\s+[A-Z][a-z]+\s+(?:watch|look|stand|wait|sit|listen|smil|grin|laugh)\w*(?:\s+on)?\b|\b(?:in front of|beside|next to)\s+[A-Z][a-z]+\b|\bwith\s+[A-Z][a-z]+\s+(?:watching|looking on)\b/g, NUMTHEIRS = /\b(?:his|their)\s+(?:phone\s+|mobile\s+|cell\s+)?(?:number|contact)/i;
const NUMPOSS = /\b(?:([A-Z][a-z]+)['’]s|(my|his|her|their))\s+(?:phone\s+|mobile\s+|cell\s+)?(?:number|contact)\b/g;
function numObj(c, sp, ws, ln) { /* r2.3.3 (Codex R231-N1, remaining): whose number or contact the clause is about, read from the object itself before the speaker: "Hiro's number" and "his number" are not hers, "my number" is the speaker's, and in someone else's line "her contact" is the woman named there. undefined = the object says nothing (the older rules decide) */
  const t = String(c || '').trim(); const qs = String(ln || '').match(/["“][^"”]*["”]/g); const said = !!t && (qs ? qs.some((q) => q.includes(t)) : !(String(ln || '').match(/\*[^*]*\*/g) || []).some((q) => q.includes(t))); const mine = sp && sp !== 'yash' && said; /* only her spoken words are first person; the action around them ("*types her number*") is about her */ NUMPOSS.lastIndex = 0; let m;
  while ((m = NUMPOSS.exec(c))) { if (m[1]) { const id = keys(G.chars).find((x) => x !== 'yash' && nameRe(x).test(m[1])); return id || null; } const p = m[2].toLowerCase();
    if (p === 'my') return mine ? sp : null; if (p === 'his' || p === 'their') return null; if (mine) { const named = ws.filter((x) => x !== sp && nameRe(x).test(c)); return named.length === 1 ? named[0] : null; } }
  return undefined; }
function numOwner(c, sp, ws, ln, here) { /* r2.2.8 (Codex P-01): whose number a swap clause gives: her own line, the woman it names, or "she/her" with nobody else named; another person named makes it theirs. r2.3.2 (Codex R231-N1): the giver, not an onlooker ("while Hiro watches" is set aside); in her own line, someone else's number or contact is a report, not hers */
  c = String(c || '').replace(NUMWATCH, ' '); ln = String(ln || '').replace(NUMWATCH, ' ');
  { const o = numObj(c, sp, ws, ln); if (o !== undefined) return o && ws.includes(o) ? o : null; } /* one decision for the swap check and the notice */
  if (sp && sp !== 'yash') return ws.includes(sp) && !((otherNamed(c, ws) || NUMTHEIRS.test(c)) && !/\b(?:my|mine|I)\b/.test(c)) ? sp : null; if (otherNamed(c, ws)) return null;
  const named = ws.filter((x) => nameRe(x).test(c)); if (named.length) return named.length === 1 ? named[0] : null; const inLine = ws.filter((x) => nameRe(x).test(ln));
  const PRON = /\b(she|her|hers)\b/i; if (PRON.test(c) || (PRON.test(ln) && !otherNamed(ln, ws))) return ws.length === 1 ? ws[0] : inLine.length === 1 ? inLine[0] : null; return ws.length === 1 && (here || []).filter((h) => h !== 'yash').length === 1 ? ws[0] : null; }
function numberSwap(S, prose, here) { /* r2.2.3: Yash has her number only once the page shows them swapping it (or his own text reaching her later). r2.2.5 (Codex P-01): read clause by clause: a phone number exchanged with Yash, completed (not asked, promised, denied, or given to someone else); a room number is not a phone number */ const ws = (here || []).filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (!ws.length) return [];
  const got = []; for (const ln of String(prose || '').split('\n')) { const sp = (/^\{(\w+)/.exec(ln) || [])[1]; const body = ln.replace(/^\s*\{\w+(:\w+)?\}\s*/, ''); const who = !sp ? 'narr' : sp === 'yash' ? 'yash' : 'her'; const cl = body.split(/["“”*]|(?<=[.!;])\s+|\s+(?:and|but|then)\s+(?=(?:she|he|you|they)\b)/i); const w = cl.filter((c) => numClause(c, who)).map((c) => numOwner(c, sp, ws, ln, here)).find(Boolean); if (!w || got.includes(w)) continue; S.knows = S.knows || {}; const k = 'num:' + w; S.knows[k] = [...new Set([...(S.knows[k] || []), 'yash', w])]; got.push(w); } return got; }
