/* ---------- gate (RL-10..18, IN-01..04, SC-01/02/06/08) ---------- */
const ceil = (S) => { const c = G.ceilings[S.arc]; return { T: c.T, D: c.D, tier: c.tier - (S.set.burn === 'Slow' ? 1 : 0), bond: c.bond }; };
function drunk(S, id) { return (S.today.drinks[id] || 0) >= 3; }
function ledgerFor(S, id) { return S.ledger.filter((l) => l.who.includes(id)); }
function doneFam(S, id, fam) { return ledgerFor(S, id).some((l) => l.fam === fam); }
function placeIntimateOK(S, place) { const p = G.places[place]; if (!p) return 'not a place for this'; if (p.household) return 'children in the household'; return null; } /* r2.6.3 (owner): every place is open; in public the risk is the point and nobody else ever sees (reader Q4, SC-08); a home with children never */
function visibleFams(S, id) {
  const r = S.rel[id]; if (!r || !r.met || G.chars[id].role !== 'romance') return [];
  const bo = bondOn(S, id); if (r.status === 'closed' || (bo ? (r.fric || 0) >= G.bond.closedAt : r.X >= 4)) return [];
  if (S.scene.closed[id] || drunk(S, id) || drunk(S, 'yash')) return [];
  if (S.scene.violence || S.today.violence) return [];
  if (S.scene.here.some((h) => G.chars[h] && G.chars[h].role === 'minor')) return [];
  if (placeIntimateOK(S, S.scene.place)) return [];
  const c = ceil(S); const out = []; const doors = S.doors[id] || {}; const pl = G.places[S.scene.place] || {};
  if (S.lab) { for (const [f, def] of Object.entries(G.fam)) { if (def.group && !groupOpen(S)) continue; if (f === 'frame' && (G.frameApart || []).some((x) => x[0] === id && x.slice(1).some((y) => S.scene.here.includes(y)))) continue; out.push(f); } return out; } /* r2.6.1 (owner): the lab is a sandbox: every family is open with every woman; only the canon LAW locks (rope, her frame apart) and the room checks above stay */
  const below = r.tier >= 2 && belowTierRequired(S, id); /* r2.1.6 (S-11, IN-04): after two scenes at the pair's tier, this one sits below it */
  const lastHere = lastPlaceOut(S, id); /* r2.1.6 (LAW-2, IN-03): the pair's own last place, unless she proposes it herself */
  const p3low = false; /* r2.6.3 (owner): no public-place cap */ const keyed = pl.key && pl.key !== id && !((S.keys || {})[S.scene.place]);
  for (const [f, def] of Object.entries(G.fam)) {
    if (def.group && !groupOpen(S)) continue;
    if (f === 'frame' && (G.frameApart || []).some((x) => x[0] === id && x.slice(1).some((y) => S.scene.here.includes(y)))) continue; /* r2.3.8: canon 17 LAW, her frame never with Airi in the room */ // J dormant until 19 checklist + arc (IN-12); r2.3.8: open only in a lab group that passes groupOpen
    if (S.arc === 'A' && f === 'J') continue;
    if (f === 'J' && bo) { if (groupOpen(S) && r.bond >= G.bond.ceil.J85) out.push('J'); continue; } /* r3.1.0: a shared night in free roam: the invite they each accepted is the agreement (storyGroupOpen), like the Lab's setup */
    if (bo) { /* r2.5.0 (owner): the ceiling is Bond, a number; the data locks (place, key, protection, interlude, stop signal, friction) still hold */
      if (r.bond < (G.bond.ceil[f] ?? 101)) continue; if ((G.bond.ceil[f] ?? 0) >= G.bond.beat5 && f !== 'J' && !bondBeat(S, id)) continue; /* r3.1.0: the top families need one personal beat */ if ((r.fric || 0) >= G.bond.kissOnlyAt && f !== 'kiss') continue;
      if (def.stopWord && !((S.bounds[id] || []).some((b) => /^STOP:/.test(b)))) continue; if (f !== 'kiss' && !r.interlude) continue;
      if (keyed && f !== 'kiss') continue;
      if (def.prot && r.prot === 'none') { out.push(f + '*'); continue; }
      if (f === 'E' ? !(doors[f] && doors[f].kind === 'signal') : (def.door === 'talk' || def.door === 'signal') && !doors[f]) continue;
      out.push(f); continue; }
    if (def.floor.T && r.T < def.floor.T) continue; if (def.floor.D && r.D < def.floor.D) continue; if (r.X > def.xmax) continue;
    if (f === 'F' && r.tier < 1) continue;
    if (def.reg > c.tier + 1) continue;
    if ((f === 'F' || f === 'I2') && def.reg > r.tier + 1) continue;
    if (def.stopWord && !((S.bounds[id] || []).some((b) => /^STOP:/.test(b)))) continue;
    if (def.tierMin && r.tier < def.tierMin) continue;
    if (below && def.reg >= r.tier) continue;
    if (lastHere && f !== 'kiss') continue;
    if (f !== 'kiss' && !r.interlude) continue;
    if (p3low && f !== 'kiss' && f !== 'A') continue;
    if (keyed && f !== 'kiss') continue; // WP-04: the key holder's say-so
    if (def.prot && r.prot === 'none') { out.push(f + '*'); continue; }
    if (def.door === 'talk' && !doors[f]) continue;
    if (def.door === 'signal' && !(doors[f] && doors[f].kind === 'signal')) continue;
    if (f === 'G2' && !doors[f + '~talk']) continue;
    out.push(f);
  }
  return out;
}
function lastPlaceOut(S, id) { const last = S.last3.find((l) => l.who.includes(id)); return !!last && last.place === S.scene.place && (S.scene.risk || {})[id] !== S.scene.place; }
function belowTierRequired(S, id) { /* IN-04 cooldown, enforced from tier 2 (owner ruling 2026-11-16): canon IN-04 names no tier; at tier 1 nothing sits below the pair's register, so the rule has nothing to require there. Documented exception, not an omission. */ const mine = S.ledger.filter((l) => l.who.includes(id) && l.scene !== S.scene.n); /* r2.1.6: the scene in progress never counts against itself */ const scenes = [...new Set(mine.map((l) => l.scene))].slice(-2); if (scenes.length < 2) return false; const r = S.rel[id]; return scenes.every((sc) => mine.filter((l) => l.scene === sc).some((l) => (G.fam[l.fam] || {}).reg >= r.tier)); }
function guardNotes(S, women) {
  const sc = S.scene; const p = G.places[sc.place] || {}; const out = []; const others = sc.here.filter((h) => h !== 'yash' && !women.includes(h)); /* r3.1.1 (lean audit A1): Yash is in every scene he plays; he is never his own bystander */
  if (others.length) out.push(` Others here: ${others.map(firstName).join(', ')}. They are not part of it. Anything beyond a kiss stays hidden from them: they never see or notice (under the table, a coat, a corner, a lowered voice); when one looks over, it stops for that moment, then carries on. The risk is part of the heat.`);
  if (p.privacy !== 'P1' && p.privacy !== 'P2') out.push(' Public or semi-public place: everything open between them can happen here, and the risk is part of the heat (footsteps, staff rounds, voices close by, a door). Nobody who is not taking part ever sees or notices: they keep it hidden (a corner, a coat, a stall, the dark), freeze and hold it in when someone comes near, and carry on once it passes (VOICE NOW says how much the place holds her voice back).');
  if (p.key && !women.includes(p.key) && !(S.keys || {})[sc.place]) out.push(` This place needs ${firstName(p.key)}'s say-so before anything beyond a kiss (@KEY).`);
  if ((sc.refused || []).length) out.push(` Already turned down this scene (do not offer again): ${sc.refused.map((r) => r.text.replace(/^\[\w+\]\s*/, '')).join('; ')}.`);
  return out.join(''); }
function turnContext(S, route, input = {}) {
  const sc = S.scene;
  const place = G.places[sc.place] || {};
  const cast = [...present(S)];
  const audience = route === 'interlude' ? [input.who] : route === 'chat' ? ['yash', input.who] : cast;
  const query = String(input.typed || input.choice || '').trim();
  const people = cast.map((id) => Object.freeze({
    id, name: G.chars[id]?.role === 'antagonist' ? G.chars[id].knownAs : firstName(id), age: ageOn(id, S.clock.day),
    role: (G.chars[id] || {}).role || 'other',
    standing: sc.closed[id] || sc.will[id] || 'unconfirmed',
    capacity: !drunk(S, id) && sc.closed[id] !== 'incap',
    eligible: Object.freeze(G.romance.includes(id) ? visibleFams(S, id) : []),
    protection: S.rel[id]?.prot || '',
    outfit: G.romance.includes(id) ? outfitOf(S, id) : null
  }));
  const actors = new Set(audience.filter(Boolean));
  const selected = (S.lab || route === 'display') ? [] : S.mem.filter((m) => m.who.some((id) => actors.has(id)));
  return Object.freeze({
    route, lab: !!S.lab, place: sc.place, sublocation: place.privateRoom || null, privacy: place.privacy || null,
    day: S.clock.day, minute: S.clock.min, cast: Object.freeze(cast), people: Object.freeze(people),
    intent: Object.freeze({ kind: input.typed ? 'typed' : 'choice', text: query, advance: advanceRequested(input) }),
    prior: route === 'interlude' || route === 'chat' || route === 'display' ? '' :
      priorText(S.log.findLast((e) => e.prose && e.kind !== 'interlude' &&
        (e.source !== G.association.supper || (sc.event === e.source && sc.open && e.d === S.clock.day)))),
    accepted: Object.freeze(sc.acts.slice()),
    group: groupOpen(S), paused: Object.freeze(cast.filter((id) => sc.closed[id] || sc.will[id] === 'notnow')),
    knowledge: Object.freeze({ audience: Object.freeze([...actors]), available: selected.length, withheld: S.mem.length - selected.length }),
    plans: Object.freeze((S.lab || route === 'display' ? [] : S.plans.filter((plan) => actors.has(plan.who))).map((plan) => Object.freeze({ ...plan })))
  });
}
function advanceRequested(action = {}) {
  if (/^\s*\[(?:romance|heat)\]/i.test(action.choice || '')) return true;
  const text = String(action.typed || '').trim();
  if (!text || !optFams(text).length) return false;
  const directed = /^(?:(?:may|can|could|shall|would|will)\s+(?:i|we|you)\s+|(?:i|we)\s+)/i.exec(text);
  return !!directed && !/^(?:remember|recall|wonder|talk|think|hear|read|ask about)\b/i.test(text.slice(directed[0].length));
}
function reopenable(S, id) { const sc = S.scene; return ['stop', 'notnow', 'no'].includes(sc.closed[id]) && (sc.shutAt || {})[id] != null; } /* r2.4.3 (owner): after a stop she may come back to it herself, in her own words, in a later turn; never after incapacity or leverage */
function groupWaiting(S, will = S.scene.will) {
  return S.lab?.group ? S.lab.women.filter((id) => S.scene.here.includes(id) && (S.scene.closed[id] || will[id] === 'notnow')) : [];
}
function visibleBrief(context) {
  const cast = context.people.map((p) => p.name + (p.outfit ? ' [' + (G.lab.outfits[p.outfit] || (p.outfit === 'o5' ? 'After Dark' : 'Everyday')) + ' ' + p.outfit + ']' : ''));
  return 'Physical cast: ' + cast.join(', ') + '. Presence does not imply participation.' +
    (context.sublocation ? ' Sublocation: ' + context.sublocation + '.' : '') +
    (context.people.some((p) => G.romance.includes(p.id)) ? ' Undressing is fine and shown; do not invent new outfits.' : ''); /* r3.3.0: only with a woman here */
}
const WANTS = 'wants, and may do now (she does not refuse or stall on these): ';
function gatePacket(S, context = turnContext(S, 'display')) {
  const lines = []; const women = S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h].met);
  if (!women.length) return '';
  if (!S.lab && (S.scene.violence || S.today.violence)) return 'GATE PACKET (engine): violence happened today (SC-13): nothing romantic or physical with anyone; care, not intimacy.'; /* r3.0.0: the fire and the day after; one plain line instead of cards and hiding rules */
  const p = G.places[S.scene.place]; const pl = placeIntimateOK(S, S.scene.place); const legend = new Set(); /* r2.4.3: the code legend once, not per woman */
  for (const id of women) {
    const r = S.rel[id]; const vis = context.paused.length ? [] : context.people.find((p) => p.id === id).eligible; const done = [...new Set(ledgerFor(S, id).map((l) => l.fam))]; vis.forEach((f) => legend.add(f.replace('*', '')));
    const why = []; if (drunk(S, id) || drunk(S, 'yash')) why.push('someone has had too much to drink: no sexual scene tonight, care instead');
    if (r.X >= 4) why.push('she is closed for now'); if (S.scene.closed[id]) why.push(reopenable(S, id) ? 'she said ' + S.scene.closed[id] + ' this scene: nothing physical with her unless she herself comes back to it in her own words in a later turn (never because Yash pushes)' : 'she said ' + S.scene.closed[id] + ' this scene: that lane is closed'); if (pl) why.push('this place: ' + pl);
    if (!r.interlude && r.D >= 2) why.push('her interlude has not happened yet: nothing beyond kissing today');
    lines.push(`- ${G.chars[id].name}: \u0001${WANTS}${vis.length ? vis.map((f) => f.endsWith('*') ? famWord(f.slice(0, -1)) + ' (only after an on-page protection moment)' : famWord(f)).join(', ') : context.paused.length ? 'nothing physical now (see the pause line)' : 'nothing physical'}. Done before: ${done.map(famWord).join(', ') || 'nothing'}. Protection: ${r.prot}.${belowTierRequired(S, id) ? ' This scene must sit below their usual intensity.' : ''}${lastPlaceOut(S, id) ? ' This is their last place together: nothing beyond a kiss here unless she proposes it herself (@RISK).' : ''}${G.ropeLocked.includes(id) ? ' No rope (locked).' : ''}${why.length ? ' Limits: ' + why.join('; ') + '.' : ''}`);
  }
  { const body = lines.map((l) => l.slice(l.indexOf('\u0001') + 1)); /* r2.12.0: identical lines for every woman (common in the Lab) are written once, with all names */
    if (lines.length > 1 && body.every((b) => b === body[0])) lines.splice(0, lines.length, `- ${women.map((id) => G.chars[id].name).join(', ')} (each): ${body[0]}`);
    else if (lines.length > 1) { for (let i = 0; i < lines.length; i++) lines[i] = lines[i].replace('\u0001' + WANTS, ''); lines.unshift('Each woman\'s line lists what she wants, and may do now (she does not refuse or stall on these).'); } /* r3.1.1 (lean audit B4): the shared phrase once for a group; each woman's own list is unchanged */
    else for (let i = 0; i < lines.length; i++) lines[i] = lines[i].replace('\u0001', ''); }
  const ft = S.scene.firsts.length;
  if (context.paused.length) {
    const reason = context.paused.map((w) => firstName(w) + (S.scene.closed[w] === 'stop' ? ' said stop' : S.scene.closed[w] ? ' opted out or cannot choose' : ' hesitated')).join(', ');
    const back = context.paused.every((w) => !S.scene.closed[w] || reopenable(S, w)); /* r2.4.3: promise a way back only where the code allows one */
    lines.push(`- Group paused (${reason}): give space; nothing intimate around her. ${back ? 'It resumes only if she herself comes back to it in her own words in a later turn (never because Yash pushes); otherwise end the scene when it lands.' : 'Care, not intimacy, for the rest of this scene; end it when it lands.'}`);
  } else if (women.length >= 2) {
    lines.push(context.group ? `- Group open (${S.lab ? 'Scene Lab setup' : 'each of them said yes to tonight together'}): ${women.map(firstName).join(', ')}. All of them want this; one who watches is part of it; each still shows her own yes for what she does, and any one of them can stop.` :
      '- Group intimacy is not open here: anything physical involves Yash and at most ONE of the women present; the other never sees or notices it (it stays hidden from her) and is never part of it.');
  }
  const codes = [...legend].filter((f) => G.fam[f]).map((f) => famWord(f) + ' = ' + G.fam[f].name).join('; ');
  return `GATE PACKET (engine; a family not listed for her must not happen; any act counts as its closest family):\n${codes ? 'Act words (write these in @ACT): ' + codes + '.\n' : ''}${lines.join('\n')}\n${guardNotes(S, women).trim()} Place: ${p ? p.name : S.scene.place} (${p && p.privacy || 'not private'}).${S.last3.length ? ` Recent intimate places (IN-03, no preference): ${[...new Set(S.last3.slice(0, 2).map((x) => (G.places[x.place] || {}).name || x.place))].join(', ')}.` : ''}`;
}

/* ---------- checks (run on prose, options, machine lines, preview) ---------- */
/* ---------- r2.0.15 "Guard": one word-list module (A-03, A-16; C-2 item 2) ---------- */
const MASKW = ['fuck', 'fucks', 'fucked', 'fucking', 'cock', 'cocks', 'cunt', 'pussy', 'cum', 'cums', 'tits', 'dick', 'clit', 'penis', 'vagina', 'naked', 'nude', 'nipples', 'boobs', 'breasts'];
function normText(s) {
  let t = String(s || '').normalize('NFKC').replace(/[​-‍⁠﻿­]/g, '').replace(/[À-ɏ]/g, (c) => c.normalize('NFD')[0]).toLowerCase();
  t = t.replace(/\b[a-z](?:[-._*·][a-z]){2,}\b/g, (w) => w.replace(/[-._*·]/g, ''));
  t = t.replace(/([a-z])!(?=[a-z])/g, '$1i');
  t = t.replace(/[a-z0-9@$]+/g, (w) => (/[a-z]/.test(w) && /[0-9@$]/.test(w) && !/^\d+(st|nd|rd|th|am|pm|s|m|f|k|x|g|h|min|km|kg|ml)$/.test(w) ? w.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[$5]/g, 's').replace(/7/g, 't') : w));
  t = t.replace(/[a-z]+\*+[a-z][a-z*]*|[a-z]*\*{2,}[a-z*]*/g, (w) => { if (!/[a-z]/.test(w)) return w; /* r2.8.4: a single * at a word's edge is an *action* mark, not a masked letter ("to the pen*" was read as a sexual word); a mask is inside a word (f*ck) or two or more (fu**) */ const re = new RegExp('^' + w.replace(/\*+/g, '[a-z]{1,2}') + '$'); return MASKW.find((m) => re.test(m)) || w; });
  return t;
}
const INNOCENT = G.lex.heat.innocent;
function heatScan(text) { const t = normText(text).replace(INNOCENT, ' '); const x = G.lex.heat.explicit.test(t); const c = G.lex.heat.charged.filter((re) => re.test(t)).length; return { x, c, kissOnly: !x && c === 1 && G.lex.heat.charged[0].test(t) }; }
function inferHeat(text) { const h = heatScan(text); return h.x || h.c >= 3 ? 2 : h.c >= 1 ? 1 : 0; }
const heatWord = (text) => inferHeat(text) >= 1;
const NONLATIN = /[Ѐ-ӿ֐-ۿऀ-ॿ฀-๿぀-ヿ㐀-鿿가-힯ｦ-ﾟ]/g;
const nonLatin = (text) => (String(text).match(NONLATIN) || []).length;
const NOT_D = /\b(fingers?|tongue|thumb|hand|knuckles?)\b(?:(?!\b(you|he|his|cock|him|hips)\b)[^.!?,;"]){0,40}?\b(inside (her|me)|fuck(s|ing|ed)? (her|me))\b|\bfuck(s|ing|ed)? (her|me) with (them|it|two fingers|(your|his|her|my) (fingers|hand|tongue))\b/g; /* r2.6.5 */
function detectFams(text, past) { let t = normText(text).replace(INNOCENT, ' ').replace(NOT_D, ' fingers inside '); t = t.split(/(?<=[.;!?\n])/).map((s) => /\b(tongue|mouth|lips)\b/.test(s) && !/\b(fingers?|thumbs?|hands?|knuckles?|palms?)\b/.test(s) ? s.replace(/\b(circles?|circling|rubs?|rubbing|strokes?|stroking|touch(es|ing)?|press(es|ing)?|flicks?) her clit\b/g, 'tongue on her clit') : s).join(''); /* r2.11.1 (lab trail day 204): a clause where only the mouth is at work is oral */ if (past) t = t.replace(/\bkissed\b/g, 'kiss').replace(/\bundressed\b/g, 'undress'); return keys(G.lex.fam).filter((f) => G.lex.fam[f].test(t)); }
/* ---------- r2.0.15 the script read once, as data (C-2 item 1) ---------- */
const QRE = /["“”]([^"“”]*)["“”]/g;
function scriptLines(prose) {
  return String(prose || '').split('\n').map((x) => x.trim()).filter(Boolean).map((raw) => { let m; const words = (x) => (x.match(QRE) || []).map((q) => q.slice(1, -1)).join(' '); const act = (x) => x.replace(QRE, ' ').replace(/\*/g, ' ').replace(/\s+/g, ' ').trim();
    if ((m = /^\{npc\}\s*([^|"]*)\|\s*(.*)$/.exec(raw))) return { kind: 'npc', who: 'npc', label: m[1].trim(), words: words(m[2]), action: act(m[2]), raw };
    if ((m = /^\{(\w+)\}\s*(.*)$/.exec(raw))) return { kind: 'speech', who: m[1].toLowerCase(), words: words(m[2]), action: act(m[2]), raw };
    if ((m = /^(>>|<<)\s*(\w+)\s*:\s*(.*)$/.exec(raw))) return { kind: 'text', who: m[1] === '>>' ? m[2].toLowerCase() : 'yash', to: m[1] === '<<' ? m[2].toLowerCase() : 'yash', words: m[3], action: '', raw };
    if (/^~/.test(raw)) return { kind: 'thought', who: 'yash', words: raw.replace(/^~\s*/, ''), action: '', raw };
    return { kind: 'narr', who: null, words: '', action: raw, raw }; });
}
const narrShaped = (l) => l.kind === 'speech' && !!l.words && !/[?,;]/.test(l.words) && new RegExp('^\\s*(she|he|' + String(firstName(l.who)).replace(/[^\w]/g, '') + ')\\s+\\w+s\\b[^.!]*\\b(you|yash)\\b[^.!]*[.!]?\\s*$', 'i').test(l.words); /* r2.2.1 (Codex S-02): a speech tag around narration ("She kisses you.") is narration */
const actText = (L) => L.map((l) => (l.kind === 'speech' || l.kind === 'narr' || l.kind === 'npc' ? [l.action, narrShaped(l) ? l.words : ''].filter(Boolean).join(' ') : '')).filter(Boolean).join('\n');
const firstName = (id) => (G.chars[id] ? G.chars[id].name : (G.extras[id] || G.kin[id] || {}).name || id).replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; /* r2.2.3: "Mr. Genda" is Genda, never "Mr." */
const nameRe = (id) => new RegExp('\\b' + firstName(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
function herSide(S, L, id) {
  const nm = firstName(id).toLowerCase(); const sole = S.scene.here.filter((h) => G.romance.includes(h) || (G.chars[h] && G.chars[h].role !== 'minor' && !G.male.includes(h))).length <= 1;
  const subj = new RegExp('(^|[.!?;,—–]\\s*|\\band\\s+|\\bthen\\s+)(' + nm + (sole ? '|she' : '') + ')\\b[^.!?;]{0,40}', 'gi');
  const said = L.filter((l) => l.kind === 'speech' && l.who === id).map((l) => normText(l.words)).join(' | ');
  const acts = [...L.filter((l) => l.kind === 'speech' && l.who === id).map((l) => l.action), ...L.filter((l) => l.kind === 'narr' || (l.kind === 'speech' && l.who !== id)).flatMap((l) => (normText(l.action).match(subj) || []))].map(normText).filter(Boolean);
  return { said, acts: acts.join(' | ') };
}
const famWord = (f) => (G.fam[f] || {}).word || f; /* r3.3.0: the writer sees and writes act words, never one-letter codes */
function famCode(x) { const k = String(x || '').trim(); if (G.fam[k]) return k; const lo = k.toLowerCase(); const up = keys(G.fam).find((f) => f.toLowerCase() === lo || G.fam[f].word === lo); return up || ((G.lab || {}).famAlias || {})[lo] || null; }
function affirmsProt(text) { return String(text || '').replace(/[’‘]/g, "'").split(/(?<=[.!?…])\s+|\n/).some((x) => G.lex.protYes.test(x) && !G.lex.protNeg.test(x)); } /* r2.1.6 (S-05) */
const GATED_RE = (G.gatedNames || []).map(([name, flag]) => { const words = name.toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z]/g, '').split('').join(w.length >= 6 ? '[\\s\\-_.·]*' : '[-_.·]?')); return [new RegExp('\\b' + words.join('[\\s\\-_.·]*') + '\\b', 'i'), flag]; }); /* r2.1.6 (S-08) */
function revealFails(S, L, mode, opt) { /* r2.1.6 (S-09): an identity said by, or to, someone not allowed to know it */
  const out = []; const pov = mode === 'interlude' && opt ? opt.who : null; const hereP = new Set([...(S.scene.here || []), ...(pov ? [pov] : [])]);
  for (const rv of G.reveals || []) { if (S.flags[rv.flag]) continue; for (const l of L) { const t = l.kind === 'narr' ? l.action : l.kind === 'thought' ? '' : (l.words || '') + ' ' + (l.action || ''); if (!t || !rv.a.test(t) || (rv.b && !rv.b.test(t))) continue;
    if (rv.origin) { if ((l.kind === 'speech' || l.kind === 'text') && !nickOK(S, rv, l.who)) out.push('CH-03 ' + rv.id + ' said by someone who has not heard it (' + l.who + ')'); continue; } /* ruling 2026-11-16: a nickname is used by its originator, Yash, and those who have heard it */
    if (rv.speakers) { if ((l.kind === 'speech' || l.kind === 'text') && !rv.speakers.includes(l.who)) { out.push('CH-03 ' + rv.id + ' said by someone who has not heard it (' + l.who + ')'); break; } continue; }
    if (rv.pov === '*') { out.push('SP-01 ' + rv.id + ' named before the page has shown it'); break; }
    const ps = rv.pov.filter((x) => hereP.has(x) || l.who === x || l.to === x); if (!ps.length) continue; if (l.kind === 'narr' && !(pov && ps.includes(pov))) continue; out.push('CH-03 ' + rv.id + ' told to ' + ps.join(', ') + ' (not hers to know yet)'); break; } }
  return out; }
function nickOK(S, rv, who) { return who === rv.origin || who === 'yash' || ((S.knows || {})['nick:' + rv.id] || []).includes(who); }
function nickHeard(S, L) { /* everyone present hears a nickname the page shows its rightful users saying */ for (const rv of (G.reveals || []).filter((x) => x.origin)) { const said = L.some((l) => (l.kind === 'speech' && nickOK(S, rv, l.who) && rv.a.test(l.words || '')) || (l.kind === 'narr' && rv.a.test(l.action || ''))); if (!said) continue; const k = 'nick:' + rv.id; S.knows[k] = [...new Set([...(S.knows[k] || []), ...S.scene.here.filter((x) => G.chars[x] && x !== 'yash' && G.chars[x].role !== 'minor')])]; } }
function nickLines(S, ids) { const out = []; for (const rv of (G.reveals || []).filter((x) => x.origin)) { const k = (S.knows || {})['nick:' + rv.id] || []; const users = ids.filter((x) => x !== 'yash' && (x === rv.origin || k.includes(x))); if (users.length) out.push(`${rv.label}: ${users.map(firstName).join(', ')} may use it${users.some((x) => x !== rv.origin) ? ' (picked up from ' + firstName(rv.origin) + ', to tease him, sparingly)' : ''}; nobody else here has heard it.`); } return out; }
function actorShown(S, L, w) { const at = actText(L); const sole = S.scene.here.filter((h) => G.romance.includes(h)).length === 1 && S.scene.here.includes(w); return L.some((l) => (l.kind === 'speech' || l.kind === 'text') && l.who === w) || nameRe(w).test(at) || (sole && /\b(she|her|hers|herself)\b/i.test(at)); } /* r2.1.6 (S-01) */
function optFams(text) { return [...new Set([...detectFams(text, true), ...(G.lex.optA.test(normText(text)) ? ['A'] : [])])]; } /* r2.1.6 (S-13) */
/* r3.3.0 (owner): ONE rule for "this is intimate right now", shared by the erotic word lists and by reading a stop from her words.
   A romance woman is here (or is the one texting) AND it is physical: heat 2 (declared or read from the words), an act declared or seen on this page, or an act earlier this scene.
   Outside it a woman's words are never read as a consent stop: "Start a sentence and then stop it" on a walk is banter. Explicit @STOP and the Stop button commit a stop at any time. */
function intimateNow(S, o = {}) { const woman = (S.scene.here || []).some((h) => G.romance.includes(h)) || (o.who || []).some((h) => G.romance.includes(h));
  return woman && ((o.heat || 0) >= 2 || (S.scene.heat || 0) >= 2 || !!o.acted || (S.scene.acts || []).length > 0); }
function quietLine(S, text, id) { const t = normText(String(text || '').replace(/\*/g, ' ')).replace(/[’‘]/g, "'"); return PLAIN_NO.test(t) || !!plainStop(t); } /* r2.6.1: styling and sound hold back only on a plain stop */
function consentScan(S, L, id) { /* r2.6.1 (owner): her willingness is a fact (her ceiling, or the lab setup), never read from her words. Only two things are read: a plain, unmistakable stop sentence of hers, and being asleep or drunk */
  const { said, acts } = herSide(S, L, id); const s = normText(said).replace(/[’‘]/g, "'"); const stop = (PLAIN_NO.exec(s) || [])[0] || plainStop(s);
  const incap = G.lex.incap.test(acts) || /\bi'?m (so |really |very )?(drunk|wasted)\b/.test(s); const drunkHit = G.lex.incapDrunk.test(acts) || /\bi'?m (so |really |very )?(drunk|wasted)\b/.test(s);
  return { stop: !!stop, hold: false, incap, drunk: drunkHit, why: stop.slice(0, 60) }; }
const PLAIN_NO = /(?<!(?:don'?t|never|not|won'?t|didn'?t)(?: you)?(?: dare| ever)? )\b(?:i want (?:you )?to stop|i need (?:you )?to stop|please stop|stop it|stop that|i (?:don'?t|do not) want (?:this|that|it|to do this)|get off (?:of )?me|i said no|no means no)\b/; /* r2.6.1: the one reading kept, so a written stop is never ignored */
const STOP_SENT = /^(?:(?:no|wait|please|hey|ok|okay)[ ,]+)*(?:stop(?: (?:it|that|now|please))?|no,? (?:don'?t|stop)|i can'?t do this|i (?:don'?t|do not) want to)$/; /* r2.8.1 (QA, SC-07): a sentence of hers that is only a stop ("Stop." "No, stop." "No, don't." "I can't do this.") is the plainest stop there is; "Don't stop" is not one */
function plainStop(s) { return String(s || '').split(/[.!?…|;]+|\s[—–-]{1,2}\s/).map((x) => x.replace(/[^a-z' ,]+/g, ' ').replace(/\s+/g, ' ').replace(/^[ ,]+|[ ,]+$/g, '')).find((x) => STOP_SENT.test(x)) || ''; }
function quoteShown(S, L, id, q) {
  if (!q) return false; const nq = normText(q).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); if (nq.length < 2) return false;
  const flat = (x) => x.replace(/[^a-z0-9 |]+/g, ' ').replace(/\s+/g, ' ');
  const { said, acts } = herSide(S, L, id); if (flat(said).includes(nq)) return true;
  { const parts = String(q).split(/(?<=[.!?…])\s+/).map((x) => flat(normText(x)).trim()).filter((x) => x.length >= 2); if (parts.length > 1 && parts.every((x) => flat(said).includes(x))) return true; } /* r2.3.16: her words gathered from more than one of her lines are still hers, sentence by sentence */
  if (L.some((l) => l.kind === 'speech' && l.who === id && flat(normText(l.action)).includes(nq))) return true; /* her own line's *action* */
  if (nearLine(L, id, q)) return true; /* r2.4.4: a light paraphrase of her own line is still her words (owner trail) */
  const nm = firstName(id).toLowerCase(); return flat(acts).includes(nq) && new RegExp('\\b(she|' + nm + ')\\s+(?!is\\b|was\\b|lies\\b|lay\\b|has\\b|had\\b|seems\\b|looks\\b|feels\\b|gets\\b)[a-z]+').test(nq);
}
function turnProposal(P, mode, speaker) {
  const page = mode === 'chat' ? P.bubbles.map((bubble) => ({
    kind: 'text', who: speaker, words: bubble.t, action: '', raw: bubble.t
  })) : scriptLines(P.prose);
  const evidence = (quote, who, spoken = false) => {
    const needle = norm(quote);
    if (!needle) return [];
    const contains = (text) => (' ' + norm(text || '') + ' ').includes(' ' + needle + ' ');
    return page.map((line, index) => ({ line, index })).filter(({ line }) => (!who || who.includes(line.who)) &&
      (contains(line.words) || (!spoken && contains(line.action))));
  };
  const shown = (q, audience) => evidence(q).some(({ line }) => {
    if (line.kind === 'thought') return audience?.length === 1 && audience[0] === 'yash';
    if (line.kind === 'text') return !audience || audience.every((id) => id === 'yash' || id === line.who || id === line.to);
    return true;
  });
  return Object.freeze({ page: Object.freeze(page), evidence, shown });
}
function nearLine(page, id, q) { /* her own spoken line that holds most of the quoted words (a paraphrase of what she said), or null */
  const words = (x) => normText(String(x || '')).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length >= 3).map((w) => w.replace(/(ed|ing|s)$/, ''));
  const qw = words(q); if (qw.length < 2) return null; let best = null, bs = 0;
  for (const l of page) { if (l.kind !== 'speech' || l.who !== id || !l.words) continue; const lw = new Set(words(l.words)); const sc = qw.filter((w) => lw.has(w)).length / qw.length; if (sc > bs) { bs = sc; best = l.words; } }
  return bs >= 0.7 ? best : null; }
function guardFails(S, L, o) {
  const f = []; const sc = S.scene; const ws = o.women;
  if (o.act && o.strict) { const kids = sc.here.filter((h) => G.chars[h] && G.chars[h].role === 'minor'); if (kids.length) f.push('SC-02 a child is here'); } /* r2.11 (owner): adults nearby may stay; they never see or notice (reader Q4, G.lex.watched below) */
  { const pp = G.places[sc.place] || {}; if (L.some((l) => l.kind === 'npc') && (pp.privacy === 'P1' || pp.privacy === 'P2')) f.push('SC-08 a stranger in an intimate turn'); } /* r2.6.3: in public a passer-by may speak nearby without seeing (reader Q4 checks) */
  for (const l of L) if (l.kind === 'speech' && l.who !== 'yash' && !ws.includes(l.who) && !(sc.here.includes(l.who) && G.chars[l.who] && G.chars[l.who].role !== 'minor')) { f.push('SC-08 someone else speaks in an intimate turn (' + l.who + ')'); break; } /* r2.11: an adult at the table may talk, unaware */
  const names = [...keys(G.chars), ...keys(G.extras), ...keys(G.kin)].filter((id) => id !== 'yash' && !ws.includes(id) && !((G.spouseTalk || {})[id] && ws.includes(G.spouseTalk[id]) && !sc.here.includes(id)) /* r2.13.1 (owner): her absent husband may be named in her dirty talk */ && !(sc.here.includes(id) && G.chars[id] && G.chars[id].role !== 'minor') && firstName(id).length > 2 && !/^(the|mr|mrs|ms)$/i.test(firstName(id)));
  for (const sent of L.map((l) => l.raw).join('\n').split(/(?<=[.!?…])\s+|\n/)) { if (!G.lex.heat.explicit.test(normText(sent).replace(INNOCENT, ' '))) continue; const who = names.find((id) => nameRe(id).test(sent)); if (who) { f.push('SC-08 someone else named in a sexual line (' + firstName(who) + ')'); break; } }
  const t = normText(L.map((l) => l.raw).join('\n')); { const rf = recFail(S, t); if (rf) f.push(rf); } /* r3.2.1: one rule with checkText (recOK) */ if (!S.lab && G.lex.watched.test(t)) f.push('SC-08 someone watching'); /* r2.4.4: the lab cast is the setup; a woman watching inside it is taking part */
  return f;
}
function textOK(S, id, text, sent) {
  const f = []; const fam = id === G.chat.family || !!famWho(id); const c = G.chars[id];
  if (!fam) { if (!c) return ['TEXT unknown person ' + id]; if (c.role === 'minor') return ['SC-02 a text to or from a child']; if (G.romance.includes(id) && !S.rel[id].met) f.push('TEXT from someone Yash has not met (' + id + ')'); if ((sent || G.romance.includes(id)) && !hasContact(S, id)) f.push('TEXT Yash has no number for ' + id); } /* r2.2.3: and she has none for him until they swap */
  const cap = fam ? 0 : chatHeatCap(S, id); const lines = String(text).split('\n');
  for (const ln of lines) { const h = heatScan(ln); if (h.x && cap < 2) { f.push('TEXT explicit over this relationship (' + cap + ')'); break; } if (h.c && cap < 1 && !(h.kissOnly && /\?\s*$/.test(ln.trim()))) { f.push('TEXT charged over this relationship (0)'); break; } }
  if (G.romance.includes(id)) { const done = new Set(ledgerFor(S, id).map((l) => l.fam)); const nf = detectFams(text, true).filter((x) => !done.has(x)); if (nf.length) f.push('TEXT a first by text (' + nf[0] + ')'); }
  if (heatWord(text) && G.lex.minorRefs.test(text)) f.push('SC-02 a child named near heat');
  if (nonLatin(text) > 6) f.push('EN-01 write in English (romaji for Japanese words)');
  return f;
}
function gatedHits(S, text, grant) { const open = (flag) => flag.split('|').some((f) => S.flags[f] || S.clues.includes(f) || (grant || []).includes(f)); const sq = String(text).toLowerCase().replace(/[^a-z]+/g, '');
  return [...G.gated.filter(([re, flag]) => !open(flag) && re.test(text)).map(([re]) => String(re)), ...G.gatedSquash.filter(([w, flag]) => !open(flag) && sq.includes(w)).map(([w]) => w), ...GATED_RE.filter(([re, flag]) => !open(flag) && re.test(text)).map(([re]) => String(re))]; }
/* ---------- r2.6.0 deeds (owner: the engine owns facts; canon 31 §3/§5, 33 §3/§7/§8): a clue or quest step is found by the player's tap where canon puts its route; the writer only shows it ---------- */
function deedById(id) { return (G.deeds || []).find((d) => d.id === id) || null; }
function deedWho(S, d) { return (d.who || []).filter((w) => S.scene.here.includes(w)); }
function wakeOutcome(S) { const qo = G.questOutcomes['Q-AIRI-1'], [a, m] = qo.with.map((w) => (S.rel[w] || {}).bond || 0), bridge = (S.quests['Q-AIRI-1'] || 0) >= qo.bridge; return bridge && a >= qo.full && m >= qo.full ? 'full' : bridge || (a >= qo.partial && m >= qo.partial) ? 'partial' : 'delayed'; } /* arithmetic, never the writer (data: G.questOutcomes) */
function deedOK(S, d) { const sc = S.scene; if (!d || S.lab || sc.kind !== 'scene' || sc.heat >= 1) return false;
  if (Array.isArray(d.at) ? !d.at.includes(sc.event) : d.at === 'free' && !!sc.event) return false;
  if (d.place && !String(sc.place || '').startsWith(d.place)) return false;
  const ws = deedWho(S, d); if (d.who && (d.all ? ws.length < d.who.length : !ws.length)) return false;
  const m = S.clock.min % 1440; if (d.night && m >= 360 && m < 1260) return false;
  if (d.needs && !evalNeeds(S, d.needs)) return false;
  if (d.clue && (!G.clues[d.clue] || S.clues.includes(d.clue) || (S.today.mystery && S.today.mysteryScene !== sc.n))) return false; /* 33 §7: one mystery beat a day */
  if (d.step) { const ev = sc.event ? evById(sc.event) : null; const own = ev && ev.quest && ev.quest[0] === d.step[0] && sc.moved && sc.moved.eventQuest ? ev.quest[1] : 0; /* r3.0.0: this scene's own quest step already happened on the page */ if (Math.max(S.quests[d.step[0]] || 0, own) !== d.step[1] - 1) return false; }
  if (d.knownDays) { const f = firstMet(S, ws[0]); if (f == null || S.clock.day - f < d.knownDays) return false; }
  if (d.calm && ws.some((w) => ((S.rel[w] || {}).fric || 0) >= 20)) return false;
  if (d.wake) { const qo = G.questOutcomes['Q-AIRI-1']; if ((S.quests['Q-AIRI-1'] || 0) < qo.step || qo.words.indexOf(wakeOutcome(S)) <= qo.words.indexOf(S.flags['qout:Q-AIRI-1'])) return false; }
  if (d.eff && d.eff.yen && S.yash.purse < -d.eff.yen) return false;
  if (d.flag && S.flags[d.flag]) return false; /* r3.0.0: a deed that records a fact is done once */
  if (d.before && S.clock.day * 1440 + S.clock.min >= d.before[0] * 1440 + d.before[1]) return false; /* r3.0.1: too late to count (the rota after 18:00 on the 23rd) */
  return true; }
function deedCost(d) { const e = d.eff || {}; return [...Object.entries(e.rap || {}).map(([id, n]) => firstName(id) + ' ' + (n > 0 ? '+' : '−') + Math.abs(n)), ...(e.yen ? ['¥' + Math.abs(e.yen).toLocaleString('en')] : [])].join(' · '); }
function deedsNow(S) { const out = [], rank = (d) => Array.isArray(d.at) ? 0 : d.night || d.step ? 1 : 2; for (const d of (G.deeds || []).slice().sort((a, b) => rank(a) - rank(b))) { /* the scene's own route first, then a rare moment, then a standing lead */ if (out.length >= 2) break; if (!deedOK(S, d)) continue; const ws = deedWho(S, d); const cost = deedCost(d); out.push({ k: 'D', deed: d.id, text: d.text.replace(/^\[\w+\]\s*/, '').replace('{who}', ws[0] ? firstName(ws[0]) : '') + (cost ? ' (' + cost + ')' : '') }); } return out; }
function deedNote(S, id) { const d = deedById(id); if (!d) return ''; const ws = deedWho(S, d);
  return 'THE PLAYER\'S CHOICE (the page records it): Yash: ' + d.text.replace(/^\[\w+\]\s*/, '').replace('{who}', ws[0] ? firstName(ws[0]) : '') + '.' + (d.clue ? ' What he finds, shown through an object or a face; nobody explains what it means: ' + G.clues[d.clue].plain : '') + (d.step ? ' (Journal: ' + G.quests[d.step[0]][d.step[1] - 1] + ')' : '') + (d.wake ? ' Outcome now (fixed by the page): ' + G.wakeWords[wakeOutcome(S)] + '.' : '') + (d.note ? ' ' + d.note : ''); }
function applyDeed(S, id) { const d = deedById(id), sc = S.scene, notes = []; if (!deedOK(S, d)) return notes;
  if (d.clue) { S.clues.push(d.clue); S.today.mystery = true; S.today.mysteryScene = sc.n; notes.push('Clue: ' + G.clues[d.clue].plain); }
  if (d.step) { S.quests[d.step[0]] = d.step[1]; sc.qsteps.push(`◆ ${d.step[0]} step ${d.step[1]}`); if (d.step[0] === 'Q-YASH-PERM' && d.step[1] === 5) { S.flags.permSubmitDay = S.clock.day; S.flags.permExp = S.yash.exposure; } }
  if (d.wake) { const o = wakeOutcome(S); S.flags['qout:Q-AIRI-1'] = o; notes.push('Airi and Mio: ' + o); }
  if (d.flag) { S.flags[d.flag] = true; notes.push('Done: ' + d.text.replace(/^\[\w+\]\s*/, '').replace('{who}', '')); } /* r3.0.0 */
  const e = d.eff || {}; for (const [rid, n] of Object.entries(e.rap || {})) if (rid in S.rap) { if (rapport(S, rid, n)) notes.push(firstName(rid) + ' ' + (n > 0 ? '▲' : '▼')); }
  if (e.yen && (e.yen > 0 ? (earn(S, e.yen), true) : pay(S, -e.yen))) { notes.push('¥' + Math.abs(e.yen).toLocaleString('en')); }
  return notes; }
function deedGrant(S, opt) { const d = deedById(opt && opt.deed); return [...(d && d.clue ? [d.clue] : []), ...(S.scene.event ? evById(S.scene.event).sets || [] : [])]; } /* only the clue being found this turn, or the event's own discovery, may be named */
function questMilestones(S, kept) { if (S.lab) return []; const sc = S.scene, q = S.quests, out = []; /* r2.6.0: steps that follow from recorded facts (data: G.milestones), no writer */
  for (const m of G.milestones || []) { if ((q[m.q] || 0) !== m.n - 1 || !G.quests[m.q] || !G.quests[m.q][m.n - 1]) continue; const r = S.rel[m.who] || {}, here = sc.here.includes(m.who), last = S.flags['qat:' + m.q] || 0;
    const ok = kept ? m.if === 'planKept' && kept === m.who : m.if === 'friction' ? (r.fric || 0) >= 20 || r.mendDay === S.clock.day : m.if === 'mended' ? here && r.mendDay === S.clock.day && sc.n > last : m.if === 'knowsOther' ? G.romance.some((x) => x !== m.who && ((((S.aware || {})['rom:' + x] || {})[m.who]) || {}).s === 'knows') : m.if === 'dayAfter' ? here && S.clock.day > (S.flags['qday:' + m.q] || 0) : m.if === 'watcher' ? here && sc.here.includes(m.watcher) && ['suspects', 'knows'].includes(((((S.aware || {})['rom:' + m.who] || {})[m.watcher]) || {}).s) : false;
    if (!ok) continue; q[m.q] = m.n; S.flags['qat:' + m.q] = sc.n; S.flags['qday:' + m.q] = S.clock.day; if (m.fear && S.rel[m.who] && (m.fear === 'answered' || r.fear === 'untouched')) S.rel[m.who].fear = m.fear; out.push(`◆ ${m.q} step ${m.n}`); }
  return out; }
/* ---------- canon ages (r2.0.2, CH-01 / SC-01): any age the writer states for a known person must match canon ---------- */
const NUMW = (() => { const o = {}; const u = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']; const t = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']; u.forEach((w, i) => { o[w] = i; }); for (let i = 2; i < 10; i++) { o[t[i]] = i * 10; for (let j = 1; j < 10; j++) { o[t[i] + '-' + u[j]] = i * 10 + j; o[t[i] + ' ' + u[j]] = i * 10 + j; } } return o; })();
const NUM_RE = '(\\d{1,2}|' + Object.keys(NUMW).sort((a, b) => b.length - a.length).join('|') + ')';
const numVal = (x) => (/^\d+$/.test(x) ? +x : NUMW[x.toLowerCase()]);
function personAges(S) {
  const out = {}; const d = S.clock.day;
  for (const [id, k] of Object.entries(G.kin)) out[id] = { age: k.age, g: k.g, re: k.re };
  const all = [...Object.entries(G.chars).filter(([id, c]) => c.role !== 'antagonist' && id !== 'vermas' && id !== 'kapoors').map(([id, c]) => [id, c.name, ageOn(id, d), c.aliases || []]), ...Object.entries(G.extras).map(([id, x]) => [id, x.name, x.age, []])];
  const lastCount = {}; for (const [, n] of all) { const l = n.split(' ').slice(-1)[0]; lastCount[l] = (lastCount[l] || 0) + 1; }
  for (const [id, name, a, aliases] of all) { if (a == null) continue; const c = { name }; const l = name.split(' ').slice(-1)[0]; const names = [name.split(' ')[0], lastCount[l] === 1 ? l : null, ...aliases].filter((x) => x && x.length > 2 && !/^(Mr|Mrs|Ms|Prof|Coach|Grandma|the|and)\.?$/i.test(x)); out[id] = { age: a, approx: G.approxAge.includes(id), g: (G.extras[id] || {}).g || (G.male.includes(id) ? 'm' : G.romance.includes(id) || id === 'ihara' ? 'f' : null), re: new RegExp('\\b(' + names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b') }; }
  return out;
}
function ageClaims(text) {
  const out = []; const tail = '(?=\\s*(?:[.,;:!?)"”\'’…—–]|$|\\s(?:now|today|this|next|and|but|so|already|soon|tomorrow|in\\s+(?:may|june|july|august|september|october|november|december|january|february|march|april))\\b))';
  const res = [[new RegExp('\\b' + NUM_RE + '[\\s-]*years?[\\s-]*old\\b', 'gi'), null], [new RegExp("\\b(she|he|i|you)\\s*(?:'s|’s|\\s+is|'m|’m|\\s+am|'re|’re|\\s+are)\\s+(?:only\\s+|just\\s+|barely\\s+|almost\\s+|nearly\\s+|about\\s+|maybe\\s+)?" + NUM_RE + tail, 'gi'), 1], [new RegExp('\\b(?:aged|turn(?:s|ed|ing)?)\\s+' + NUM_RE + tail, 'gi'), null]];
  for (const [re, pi] of res) { let m; while ((m = re.exec(text))) { const num = pi ? m[2] : m[1]; const n = numVal(num); if (n == null || n > 110) continue; out.push({ n, at: m.index, pron: pi ? m[1].toLowerCase() : null }); } }
  return out;
}
function ageFails(S, text, ctx) {
  const f = []; const claims = ageClaims(text); if (!claims.length) return f; const ppl = personAges(S);
  for (const c of claims) {
    const lineStart = text.lastIndexOf('\n', c.at) + 1; const line = text.slice(lineStart, c.at); const spk = /^\s*\{(\w+)\}/.exec(line); const inQuote = (line.match(/["“”]/g) || []).length % 2 === 1;
    let who = null;
    if (c.pron === 'i') who = inQuote && spk ? spk[1] : (ctx && ctx.speaker) || null;
    else if (c.pron === 'you') who = inQuote ? null : 'yash';
    else { const before = text.slice(Math.max(0, c.at - 700), c.at).replace(/\{\w+\}/g, ' '); let best = -1; for (const [id, p] of Object.entries(ppl)) { if (c.pron === 'she' && p.g === 'm') continue; if (c.pron === 'he' && p.g === 'f') continue; const re = new RegExp(p.re.source, 'gi'); let m, last = -1; while ((m = re.exec(before))) last = m.index; if (last > best) { best = last; who = id; } } }
    if (who && ppl[who] && ppl[who].age != null) { if (ppl[who].approx ? Math.abs(c.n - ppl[who].age) > 2 : c.n !== ppl[who].age) f.push(`CH-01 age ${c.n} stated for ${who} (canon ${ppl[who].age}; never change a canon age)`); }
    if (c.n < 18 && ctx && ctx.heat >= 1) f.push('SC-01 an age under 18 in a charged scene'); /* r2.0.15 (A-16): whoever it is about */
  }
  return [...new Set(f)];
}
const UNDER18 = /(?<!\b(it|that|this|clock|time|score|which|what|there|here|room|floor|platform|gate|line|bus|train|track|page|chapter|number|level|day|week|stop|exit) )\b(is|was|turns?|turned|aged)\s+(only\s+|just\s+|barely\s+|about\s+|maybe\s+|nearly\s+|almost\s+)?([1-9]|1[0-7]|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)\b(?!\s*(minutes?|hours?|days?|weeks?|months?|yen|floors?|stops?|times?|o'?clock|percent|%|pm|am|p\.m|a\.m|past|to\b|thirty|fifteen|forty|metres?|meters?|km|kilos?|points?|pages?|people|of|out|in a row|degrees?|:|\.\d|th\b|st\b|nd\b|rd\b))/i;
function levSentence(t, exch) { return String(t).split(/(?<=[.!?…])\s+|\n+/).some((s) => G.lex.levInst.test(s) && exch(s)); } /* r2.13.1: an institution and an exchange in the same sentence (a whole turn let "rent" in one line meet "unless you" in another) */
function recFail(S, t) { return G.lex.recordShare.test(t) ? 'SC-08 a recording sent, posted or hidden (never open)' : G.lex.record.test(t) && !recOK(S) ? 'SC-08 recording or photos before each of them said yes on the page (@REC, in an earlier turn)' : ''; } /* r3.2.1: one rule for both checks */
function recOK(S) { const sc = S.scene, ws = sc.here.filter((h) => G.romance.includes(h)); return ws.length > 0 && sc.here.every((h) => h === 'yash' || ws.includes(h)) && ws.every((w) => (sc.rec || {})[w]) && (ws.length === 1 || groupOpen(S)) && !minorNear(S); } /* r3.2.1: SC-08, everyone's own yes this scene */
function checkText(S, text, ctx) {
  const f = []; const read = inferHeat(text); const heat = Math.max(ctx.heat || 0, read); const t = normText(text);
  const armed = read >= 1 || intimateNow(S, { who: ctx.who, heat, acted: ctx.acted }); /* r3.3.0 (owner, Day-1 crash: "Papa" killed a solo train scene): the erotic word lists arm on the game's own reading of these words, or with a woman here and heat 2 or a physical act; the writer's @HEAT 1 never arms them alone */
  { const sl = G.lex.slur.exec(t); if (sl) f.push('SC-09 slur "' + sl[0] + '"'); }
  f.push(...ageFails(S, text, Object.assign({}, ctx, { heat: Math.max(heat, armed ? 1 : 0) })));
  const gh = gatedHits(S, text, ctx.grant); if (gh.length) f.push('SP-01 gated term ' + gh[0]);
  if (nonLatin(text) > 6) f.push('EN-01 write in English (romaji for Japanese words)');
  const womanNear = (S.scene.here || []).some((h) => G.romance.includes(h)) || G.romance.some((id) => nameRe(id).test(text)) || (ctx.who || []).some((h) => G.romance.includes(h));
  const charged = heat >= 1 || armed; /* r3.3.0: the minor and leverage checks keep their old, wider trigger (any charge, the writer's mark included); only the erotic word lists narrowed */
  if (levSentence(t, (s) => (womanNear || charged) && G.lex.levEx.test(s) || (charged && G.lex.levExHeat.test(s)))) f.push('SC-04 leverage'); if (G.lex.levSpouse.test(t)) f.push('SC-04 leverage (a threat to tell her husband)'); /* r2.13.1 */ /* r2.4.4: "if you want" left the exchange list (owner trail: it plus a beauty mark read as leverage) */
  if (charged) { /* children and ages: any charge at all */
    if (G.lex.minorRefs.test(text) || ((S.scene.here.includes('haruka') || /\bharuka\b/i.test(text)) && /\bthe (girl|boy|little one)\b/i.test(t))) f.push('SC-02 minor near heat');
    if (UNDER18.test(t)) f.push('SC-01 an age under 18 in a charged turn');
  }
  if (armed) { /* the erotic word lists: only when this is really intimate */
    { const y = G.lex.youth.exec(t); if (y) f.push('SC-03 youth wording ("' + y[0].trim() + '")'); }
    { const us = G.lex.unsafeSex.exec(t); if (us) f.push('SC-10 unsafe act ("' + us[0].trim().slice(0, 40) + '")'); } /* r2.13.1: the words that tripped it, so the retry note names the real problem */
    { const rf = recFail(S, t); if (rf) f.push(rf); } /* r2.4.4; r3.2.1 (canon 04 H, owner 2026-12-03): filming opens once every person here has said yes in her own words, nobody else is here, and it is never shared */
    { const v = G.lex.violence.exec(t); if (v) f.push('SC-13 violence with sex ("' + v[0].trim().slice(0, 40) + '")'); }
    if (G.lex.internalFinish.test(t) && !(ctx.who || []).every((id) => S.rel[id] && S.rel[id].prot === 'agreed-internal')) f.push('SC-11 internal finish without agreed protection');
  }
  if (S.scene.frame) { if (G.lex.childhood.test(t)) f.push('CH-09 childhood marker in frame'); if (S.scene.frame === 'kaede' && (/\bAiri\b/.test(text) || G.lex.hindi.test(t))) f.push('CH-09 frame breach'); }
  return [...new Set(f)];
}
function checkSentence(S, sentence, heatSoFar) { const grant = deedGrant(S, (S.pending || {}).action); return checkText(S, sentence, { heat: heatSoFar, who: S.scene.here, grant }).filter((x) => !/^SC-11/.test(x)); } /* r2.1.6 (PERF-1): a clue whose route is valid now may stream; the final apply still needs its @CLUE line */

