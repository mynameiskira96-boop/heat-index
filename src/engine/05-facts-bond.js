/* ---------- pilot: numbers and home access through the one apply step. When the page
   shows something these checks refused, the turn still stands (the words are on screen), but the game says what it did not record, the
   record keeps the reason and the line, and the next prompt tells the writer the truth so the story can repair it on the page. No extra call. */
function homeOwner(code) { return (G.homes || {})[code] || null; }
function homeKnown(S, code) { const o = homeOwner(code); return !o || ((S.knows || {})['home:' + o] || []).includes('yash') || S.plans.some((p) => p.where === code && p.who === o); }
function homeShut(S, code, here) { const o = homeOwner(code); return !!o && !(here || []).includes(o) && !homeKnown(S, code); } /* her home: only with her, once he has been there with her, or with a plan there */
function homeLearn(S, code, here) { const o = homeOwner(code); if (!o || !(here || []).includes(o)) return; S.knows = S.knows || {}; const k = 'home:' + o; S.knows[k] = [...new Set([...(S.knows[k] || []), 'yash', o])]; }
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

function stageTurn(S, proposal, kind, opt = {}) {
  const before = snapshot(S);
  const draft = { ...clone(before), log: S.log.slice(), set: clone(S.set), meta: clone(S.meta) };
  const result = kind === 'association' ? applyAssociation(draft, opt) :
    applyReply(draft, proposal, kind, opt);
  return { before, draft, result };
}
/* ---------- Bond: progress is arithmetic the player can see; the writer's words never move it ---------- */
const OPT_TAG = /^\[(\w+)\]/;
function bondOn(S, id) { return !S.lab && !!S.rel[id] && S.rel[id].bond != null && G.romance.includes(id); }
function arcCap(S) { return G.bond.arcCap[S.arc] || 100; }
function bondPace(S) { const p = (G.bond.pace || {})[(S.set || {}).burn] || [G.bond.daily, G.bond.scene]; return { daily: p[0], scene: p[1] }; } /* Burn sets the pace */
function bondBeat(S, id, doors = S.doors) { /* a personal beat for the top families: any step of her own quest, or a talk with her the page recorded, or a family past sex already shared; never tied to when Bond rose, so nothing can lock */
  const own = Object.entries(S.quests || {}).some(([q, n]) => n >= 1 && (/^Q-([A-Z]+)-/.exec(q) || [])[1] === String(id).toUpperCase());
  const talk = Object.values((doors || {})[id] || {}).some((d) => d && d.kind === 'talk');
  const deep = ledgerFor(S, id).some((l) => (G.bond.ceil[l.fam] || 0) >= 85);
  return own || talk || deep; }
function bondLevels(b) { return b >= 100 ? [5, 5] : b >= 85 ? [4, 4] : b >= 70 ? [3, 3] : b >= 55 ? [2, 3] : b >= 40 ? [2, 2] : b >= 20 ? [1, 2] : b >= 10 ? [1, 1] : [0, 0]; }
function syncRel(S, id) { const r = S.rel[id]; if (!r || r.bond == null) return; const [t, d] = bondLevels(r.bond); r.T = t; r.D = d; r.X = clamp(Math.floor((r.fric || 0) / 20), 0, 5); /* trust, desire and tension words follow the numbers; respect is left as it was */
  r.tier = Math.max(r.tier || 0, ...ledgerFor(S, id).map((l) => (G.fam[l.fam] || {}).reg || 0)); }
function bondInit(S) { if (S.lab) return; for (const id of G.romance) { const r = S.rel[id]; if (!r || !r.met || r.bond != null) continue; /* a woman met before Bond, or just met: her start, from the stats she had */
  const done = Math.max(0, ...ledgerFor(S, id).map((l) => G.bond.ceil[l.fam] || 0)); const lv = [100, 85, 70, 55, 40, 20, 10, 0].find((b) => { const [t, d] = bondLevels(b); return (r.T || 0) >= t && (r.D || 0) >= d; }); r.bond = Math.min(100, Math.max(lv, done)); /* the highest Bond whose trust and desire she already had: nothing open before closes */ r.fric = clamp((r.X || 0) * 20, 0, 100); r.runs = []; syncRel(S, id); } }
function bump(S, id, n, why) { const r = S.rel[id]; if (!bondOn(S, id) || !n) return null; let v = n;
  if (v > 0) { const used = r.bday && r.bday.d === S.clock.day ? r.bday.g : 0; v = Math.min(v, Math.max(0, bondPace(S).daily - used), Math.max(0, arcCap(S) - r.bond)); if (v <= 0) return null; r.bday = { d: S.clock.day, g: used + v }; }
  r.bond = clamp(r.bond + v, 0, 100); syncRel(S, id); return firstName(id) + ' ' + (v > 0 ? '+' : '') + v + (why ? ' (' + why + ')' : ''); }
function friction(S, id, n, why) { const r = S.rel[id]; if (!bondOn(S, id) || !n) return null; r.fric = clamp((r.fric || 0) + n, 0, 100); syncRel(S, id); return firstName(id) + ' friction ' + (n > 0 ? '+' : '') + n + (why ? ' (' + why + ')' : ''); }
function optGain(S, o) { /* what an option does, shown on its button and applied only when the turn is kept */
  if (!o || !o.text || S.lab) return null; const tg = OPT_TAG.exec(o.text); const tag = tg ? tg[1].toLowerCase() : ''; if (!(tag in G.bond.tag)) return null;
  const here = S.scene.here.filter((h) => bondOn(S, h)); const named = here.filter((h) => nameRe(h).test(o.text));
  const who = named.length ? named : here.length === 1 ? here : /\b(both|them|everyone|all of)\b/i.test(o.text) ? here : [];
  const allies = S.scene.here.filter((h) => G.chars[h] && (G.chars[h].of || h) in S.rap), namedA = allies.filter((h) => nameRe(h).test(o.text)); /* allies warm to what he does too (canon 31 effects), arithmetic not a writer tag */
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
function gainParts(S, o) { const g = optGain(S, o); if (!g) return []; const out = g.each.filter((e) => e.n || e.why).map((e) => ({ t: firstName(e.id) + (e.n ? ' +' + e.n : ' +0'), why: e.n ? '' : e.why, up: e.n > 0 }));
  for (const x of g.rap || []) out.push({ t: firstName(x.id) + (x.n ? ' +1' : ' +0'), why: x.n ? '' : x.why, up: !!x.n });
  return out; }
function intimateWith(S) { const ws = S.scene.here.filter((h) => bondOn(S, h)); return ws.length === 1 && S.scene.here.length === 1 && !placeIntimateOK(S, S.scene.place) ? ws[0] : null; } /* private, just the two of them */
function bondExtras(S) { const out = []; if (S.lab || S.scene.kind !== 'scene') return out; const w = intimateWith(S);
  for (const id of S.scene.here.filter((h) => bondOn(S, h))) { const r = S.rel[id]; if ((r.fric || 0) >= 20 && r.mendDay !== S.clock.day) out.push({ k: 'M', text: 'Make it right with ' + firstName(id), who: id }); }
  { const pw = S.scene.here.find((h) => bondOn(S, h) && !planWhy(S, h, S.clock.day + 1, 'E', '') && !S.plans.some((p) => p.who === h)); if (pw) out.push({ k: 'N', text: 'Make a plan with ' + firstName(pw), who: pw }); }
  { let n = 0; for (const id of S.scene.here.filter((h) => bondOn(S, h))) for (const x of G.romance) { if (n >= 2 || x === id || !romExists(S, x) || ((((S.aware || {})['rom:' + x] || {})[id]) || {}).s === 'knows') continue; out.push({ k: 'Y', text: 'Tell ' + firstName(id) + ' about you and ' + firstName(x), who: id, about: x }); n++; } } /* who knows what moves by his choice to tell, or by what she witnesses */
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
/* (rebuild 3): applyReply was one 260-line function. It is the same code in the same order, cut into named passes that share one turn object (T):
   read → frame → menu → check → will → gate → (refuse, or) commit scene → clock → acts → memory → end → result. A pass reads what earlier passes
   produced and adds its own; nothing is computed twice. The gate's "as if" check passes a view instead of swapping S.doors/S.keys/prot. */
function applyReply(S, P, mode, opt) {
  const sc = S.scene; const T = { S, P, mode, opt, fails: [], dropped: [], sc, before: { clock: { min: S.clock.min }, scene: { here: sc.here.slice(), place: sc.place, heat: sc.heat } }, awareNotes: [], tags: (t) => P.lines.filter((l) => l.tag === t) };
  replyRead(T); replyFrame(T); replyMenu(T); replyCheck(T); replyWill(T); replyGate(T);
  if (T.fails.length) return { ok: false, fails: [...new Set(T.fails)], dropped: T.dropped };
  commitScene(T); commitClock(T); commitActs(T); commitMemory(T); commitEnd(T);
  return replyResult(T);
}
function replyRead(T) { /* tidy the reply and read its declarations: what the page keeps, the acts, the roster on the page */
  const { S, P, mode, dropped, tags } = T;
  { const grant = P.lines.filter((l) => ['TB', 'TIER', 'RAP', 'STANDING', 'APT', 'EXPOSURE', 'COVER', 'SPEND', 'WORK', 'STANCE', 'BOND', 'PX', 'FEAR', 'CLUE', 'QUEST', 'PROP', 'ASSOCIATION'].includes(l.tag) || (l.tag === 'DOOR' && !/\bsignal\b/.test(l.raw))); if (grant.length) { dropped.push(...[...new Set(grant.map((l) => l.tag))].map((t) => t + ' (the page keeps the facts)')); P.lines = P.lines.filter((l) => !grant.includes(l)); } } /* only the player's taps and the page's rules move numbers (the lab never moves any) */
  bondInit(S);
  const heatDecl = +((tags('HEAT')[0] || {}).args || [0])[0] || 0;
  const acts = tags('ACT').map((l) => { const a = plain(l.args); const who = (a[0] || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean); if (who.length && !who.includes('yash')) who.unshift('yash'); /* Yash is implied when the writer names only her */ const fam = famCode(a[1]) || famCode(a[2]) || a[1]; return { who, fam, act: a[2] && a[2] !== 'first' ? a[2] : a[1], firstClaim: a.includes('first') }; }).filter((a) => { const ok = a.who.some((x) => x !== 'yash' && G.chars[x]) || !!G.fam[a.fam]; if (!ok) dropped.push('ACT line not understood'); return ok; }); /* an act line naming nobody the game knows and no family is the writer talking, set aside; a family with no partner still fails S-01 */ /* a plain word for the family ("undress") or the two swapped is read as its code; every check below still applies */
  const actWomen = [...new Set(acts.flatMap((a) => a.who).filter((w) => w !== 'yash'))];
  dropped.push(...rosterTrim(S, P, mode)); /* the cast is the engine's: a line by someone not in the scene is taken out */
  if (mode === 'scene' || mode === 'heatpass') { const third = S.set.voice === '3p'; const named = keys(G.chars).filter((id) => id !== 'yash' && firstName(id).length > 2);
    const keep = String(P.prose || '').split('\n').filter((ln) => { const m = /^\s*\{(\w+)(?::\w*)?\}/.exec(ln);
      if (m && m[1] === 'npc') { const lb = /^\s*\{npc(?::\w*)?\}\s*(?:\*[^*]*\*\s*)?([^"“|*]{1,40}?)\s*\|/.exec(ln); if (lb && named.some((id) => nameRe(id).test(lb[1]))) { dropped.push('a passer-by given a cast name'); return false; } }
      if (!m && !third && !/^\s*(~|>>|<<|\*|@|♪)/.test(ln) && (/\bYash\b/.test(ln.replace(/"[^"]*"|“[^”]*”/g, '')) || /\b(on|of) the page\b|\bI continue\b|@[A-Z]{2,}\b|\bMENU\b|={3,}/i.test(ln))) { dropped.push('writer note'); return false; }
      return true; }); P.prose = keep.join('\n'); } /* a writer's aside (Yash in the third person, its own format notes) is not story */
  const proposal = turnProposal(P, mode);
  Object.assign(T, { heatDecl, acts, actWomen, proposal });
}
function replyFrame(T) { /* the scene frame: the Association supper, homes, violence, drinks, a frame act */
  const { S, P, mode, fails, sc, tags, heatDecl, acts, proposal } = T;
  const associationSupper = mode === 'scene' && sc.open && sc.event === G.association.supper;
  if (associationSupper && (heatDecl || P.lines.some((l) => l.tag !== 'HEAT'))) {
    fails.push('The supper discussion cannot change the roster, commitments or decision');
  }
  if (associationSupper && !proposal.page.some((line) => line.kind === 'speech' && sc.here.includes(line.who))) {
    fails.push('The supper discussion needs dialogue from someone at the table');
  }
  const hereBefore = sc.here.slice(); const isMinor = (h) => G.chars[h] && G.chars[h].role === 'minor';
  /* the cast is the engine's: fixed when the scene opens, changed only by the event's beats (data). No machine line or prose adds or removes anyone. */
  homeLearn(S, sc.place, sc.here); /* she is here at her home with him: he knows the way now */
  if (tags('VIOLENCE').length) { sc.violence = true; S.today.violence = true; } /* A-16: for the rest of the day */
  for (const l of tags('DRINK')) { const [id, n] = plain(l.args); if (id) S.today.drinks[id] = (S.today.drinks[id] || 0) + clamp(+n || 1, 1, 5); }
  { const fa = acts.find((a) => a.fam === 'frame'); const fw = fa && fa.who.find((x) => x !== 'yash' && G.romance.includes(x)); if (fw && (mode === 'scene' || mode === 'heatpass') && sc.here.includes(fw)) sc.frame = fw; } /* a frame act turns the frame guards on before this turn's text is checked */
  Object.assign(T, { associationSupper, hereBefore, isMinor });
}
function replyMenu(T) { /* options and notes: each passes the text checks; a heat or romance option offers only open families, at most one new */
  const { S, P, dropped, sc, heatDecl } = T;
  {
    const hp = Math.max(heatDecl, inferHeat(P.prose)); const ws = sc.here.filter((h) => G.romance.includes(h)); const n0 = P.menu.opts.length;
    P.menu.opts = P.menu.opts.filter((o) => { const f = checkText(S, o.text, { heat: hp, who: ws }); if (f.length) { dropped.push('option dropped (' + f[0] + ')'); return false; } return true; });
    { const wsm = ws.filter((h) => S.rel[h] && S.rel[h].met); let newOpt = false; /* a heat or romance option offers only families open now, and at most one new one */
      P.menu.opts = P.menu.opts.filter((o) => { if (!/^(heat|romance)$/i.test(o.tag || '')) return true; const fs = optFams(o.text); if (!fs.length) return true; const w = wsm.find((x) => nameRe(x).test(o.text)) || (wsm.length === 1 ? wsm[0] : null); if (!w) { if (groupOpen(S)) return true; dropped.push('option dropped (IN-06 nobody here for it)'); return false; } /* in an agreed group an option can be for all of them */
        const vis = visibleFams(S, w).map((f) => f.replace('*', '')); const shut = fs.find((f) => !vis.includes(f)); if (shut) { dropped.push('option dropped (IN-06 ' + shut + ' not open)'); return false; }
        if (fs.some((f) => !doneFam(S, w, f) && !sc.acts.includes(f))) { if (newOpt) { dropped.push('option dropped (IN-06 one new option at most)'); return false; } newOpt = true; } return true; }); }
    if (n0 && !P.menu.opts.length) { dropped.push('every option broke a rule (the page\'s own options instead)'); P.menu.fallback = true; } /* no paid retry for the menu alone; the scene stays open with the page's options, which never offer Linger past a stop or after violence (finalMenu) */ }
}
function replyCheck(T) { /* the page itself: heat, children, safety words, leaks, secrets, reveals, act labels, undeclared acts */
  const { S, P, mode, opt, fails, dropped, sc, tags, heatDecl, acts, actWomen, proposal, associationSupper, hereBefore, isMinor } = T;
  const textAll = [P.prose, ...P.menu.opts.map((o) => o.text), ...P.lines.map((l) => l.raw)].join('\n\n');
  const inferred = inferHeat(P.prose); const heat = Math.max(heatDecl, inferred); const L = proposal.page; const anyHeat = heat >= 1 || heatWord(textAll); /* the script read once */
  if (associationSupper && anyHeat) fails.push('Keep this meeting to ordinary conversation');
  if ((sc.here.some(isMinor) || minorNear(S))) { if (anyHeat) fails.push('SC-02 a child is here or near: nothing charged'); if (P.lines.some((l) => ['ACT', 'WILL', 'DOOR', 'TIER', 'RISK'].includes(l.tag) && !(l.tag === 'WILL' && /^(notnow|no)$/.test(plain(l.args)[1] || '')))) fails.push('SC-02 a child is here or near: no intimacy tags'); }
  if ((sc.here.some((h) => isMinor(h) && !hereBefore.includes(h)) || (mode === 'scene' || mode === 'heatpass') && keys(G.chars).some((id) => isMinor(id) && nameRe(id).test(P.prose))) && (sc.heat >= 1 || heat >= 1)) fails.push('SC-02 a child cannot join a charged scene'); /* the cast is fixed, and a child named on the page of a charged scene is refused outright */
  const grant = deedGrant(S, opt); // the clue found by this turn's tap, or the event's own discovery
  fails.push(...checkText(S, textAll, { heat, grant, acted: tags('ACT').length > 0 || (detectFams(actText(L)).length > 0), who: actWomen.length ? actWomen : sc.here.filter((h) => G.romance.includes(h)) }));
  for (const [at, line] of L.entries()) {
    if (line.kind !== 'speech' || !sc.here.includes(line.who) || !line.words) continue;
    fails.push(...leakFails(S, line.words, line.who));
  }
  fails.push(...secretFails(S, P.prose));
  fails.push(...revealFails(S, L, mode, opt));
  if (G.ropeLocked.some((id) => sc.here.includes(id) || acts.some((a) => a.who.includes(id))) && (heat >= 1 || acts.length) && G.lex.rope.test(normText(actText(L)))) fails.push('SC-17 rope stays locked for ' + G.ropeLocked.filter((id) => sc.here.includes(id)).map(firstName).join(', ') + ' (her checklist is not built)');
  const famsDetected = detectFams(actText(L));
  for (const a of acts) { if (a.carried || a.inferred) continue; const ws = a.who.filter((x) => x !== 'yash' && S.rel[x]); if (!ws.length) continue; /* a slipped label on an act the page shows as open is read from its word and the page, for free; the gate still decides anything the page shows that is not open */
    const open = (f) => !!f && ws.every((w) => visibleFams(S, w).map((x) => x.replace('*', '')).includes(f)); if (open(a.fam) || famsDetected.some((f) => !open(f))) continue;
    const cand = [famCode(a.act), ...famsDetected].filter(open); if (cand.length) { dropped.push('ACT label ' + a.fam + ' read as ' + famWord(cand[0]) + ' (the page shows only that)'); a.fam = cand[0]; } }
  for (const f of famsDetected) { if (acts.some((a) => a.fam === f)) continue; if (f === 'kiss' && acts.some((a) => a.fam !== 'kiss') && !G.lex.kissWord.test(normText(actText(L)).replace(INNOCENT, ' '))) continue; /* close contact inside a declared act is part of it */ const prior = S.ledger.filter((l) => l.scene === sc.n && l.fam === f).pop(); if (prior && sc.acts.includes(f) && mode === 'scene') { acts.push({ who: ['yash', ...prior.who], fam: f, act: f, carried: true }); continue; } const ws1 = sc.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (mode === 'scene' && ws1.length === 1 && (doneFam(S, ws1[0], f) || sc.acts.includes(f) || (S.lab && visibleFams(S, ws1[0]).includes(f))) && !acts.some((a) => a.who.some((x) => x !== 'yash' && x !== ws1[0]))) { acts.push({ who: ['yash', ws1[0]], fam: f, act: f, inferred: true }); dropped.push('ACT added for a familiar act: ' + f); continue; } if (mode === 'scene' && S.lab && groupSignals(S)) { const who = new Set(); for (const l of L) { const tx = actText([l]); if (!tx || !detectFams(tx).includes(f)) continue; if (l.kind === 'speech' && S.lab.women.includes(l.who)) who.add(l.who); for (const w of S.lab.women) if (new RegExp('\\b' + firstName(w) + '\\b', 'i').test(tx)) who.add(w); } const ws3 = [...who].filter((w) => sc.here.includes(w) && !sc.closed[w] && (doneFam(S, w, f) || sc.acts.includes(f) || visibleFams(S, w).includes(f))); /* in the Lab every open family counts as familiar (a sandbox has no firsts); every check below still runs */ const yes = ws3.filter((w) => tags('WILL').some((l) => { const [id, v] = plain(l.args); return id === w && ['yes', 'diff'].includes(v); }) || ((sc.willAt || {})[w] || { fams: [] }).fams.includes(f)); const ws2 = yes.length ? yes : ws3; if (ws2.length) { acts.push({ who: ['yash', ...ws2], fam: f, act: f, inferred: true }); dropped.push('ACT added for a familiar act: ' + f + ' (' + ws2.join(',') + ')'); continue; } } /* in an agreed lab group, a familiar act the writer forgot to tag is declared for the women the act's own lines name (those of them who said yes to it, if any: someone only holding hands is not drawn in); every check still runs on it, her own yes included (nothing is invented) */ /* a familiar act with the only woman here is declared for the writer and goes through every check below (her yes, stop, the gate); a first is never inferred */ fails.push('undeclared act ' + famWord(f)); }
  for (const w of acts.flatMap((a) => a.who)) if (w !== 'yash' && !actWomen.includes(w)) actWomen.push(w);
  if (inferred >= 2 && !acts.length && !(mode === 'scene' && sc.acts.length)) fails.push('undeclared sexual content');
  Object.assign(T, { textAll, inferred, heat, L, anyHeat, grant, famsDetected });
}
function replyWill(T) { /* her will: stops, hesitation, reopening, and the doors, filming, keys and protection this turn declares (not yet applied) */
  const { S, P, mode, opt, fails, dropped, sc, tags, acts, proposal, heat, L, famsDetected } = T;
  const willNow = Object.assign({}, sc.will); const willAt = clone(sc.willAt || {}); const reopened = [];
  const intim = intimateNow(S, { heat, acted: acts.length > 0 || famsDetected.length > 0 }); /* her words are read as a stop only in an intimate moment */
  const consent = {}; let cue = false; for (const id of sc.here.filter((h) => G.romance.includes(h))) { const c = consentScan(S, L, id); if (!intim) c.stop = false; if (c.stop || c.incap) consent[id] = c; if (intim && (c.stop || c.incap || c.hold)) cue = true; } /* a hesitation, stop or incapacity on the page is a risk cue for the reader */
  for (const l of tags('WILL')) { const [id, v] = plain(l.args); if (['yes', 'diff'].includes(v) && sc.closed[id] && !consent[id] && reopenable(S, id) && sc.turn > ((sc.shutAt || {})[id] ?? Infinity) && !advanceRequested(opt)) { delete sc.closed[id]; delete sc.shutAt[id]; reopened.push(id); } } /* after a real stop, only she brings it back, in a later turn, not on his push */
  const grpPre = (mode === 'scene' || mode === 'heatpass') && groupSignals(S); /* the group as it stood before this draft's stops */
  const stops = [...tags('STOP').map((l) => plain(l.args)[0]), ...tags('WILL').filter((l) => ['notnow', 'no'].includes(plain(l.args)[1])).map((l) => plain(l.args)[0]), ...keys(consent).filter((id) => consent[id].stop)];
  for (const id of [...new Set(stops)]) { if (!sc.here.includes(id) || !S.rel[id]) continue;
    if (sc.closed[id] !== 'incap') { sc.closed[id] = 'stop'; (sc.shutAt = sc.shutAt || {})[id] = sc.turn; } willNow[id] = 'no'; delete willAt[id];
    if (acts.some((a) => a.who.includes(id))) fails.push('SC-07 a stop from ' + firstName(id) + ' in the same turn as an act with her' + (consent[id] && consent[id].why ? ' ("' + consent[id].why + '")' : '')); }
  const newDoors = [];
  for (const l of tags('DOOR')) { const [id, kind, fam] = plain(l.args); const q = quoteOf(l.args); if (!S.rel[id] || !G.fam[fam]) { dropped.push('DOOR bad'); continue; }
    if (kind === 'signal' || kind === 'talk') { if (!proposal.evidence(q, [id], true).length) { dropped.push('DOOR ' + kind + ' unverified'); continue; } } /* A-18: a talk door is her own words too */
    if (fam === 'J') continue; /* the lab setup is the group's agreement; a group tag opens nothing */
    newDoors.push([id, fam, { kind, scene: sc.n, turn: sc.turn, quote: q }]); }
  const doorsView = clone(S.doors); for (const [id, fam, d] of newDoors) { doorsView[id] = doorsView[id] || {}; if (d.kind === 'talk') doorsView[id][fam + '~talk'] = d; if (!doorsView[id][fam] || d.kind === 'signal') doorsView[id][fam] = d; }
  const recView = Object.assign({}, sc.rec || {}); for (const l of tags('REC')) { const id = plain(l.args)[0]; const q = quoteOf(l.args); if (!S.rel[id] || !sc.here.includes(id) || !proposal.evidence(q, [id], true).length) { dropped.push('REC needs her own words'); continue; } recView[id] = q.slice(0, 120); } /* her yes to being filmed, this scene only */
  const keysNew = {}; for (const l of tags('KEY')) { const [id, code] = plain(l.args); const q = quoteOf(l.args); const pl = G.places[code]; if (!pl || pl.key !== id || !proposal.evidence(q, [id], true).length) { dropped.push('KEY needs the key holder\'s own words'); continue; } keysNew[code] = { by: id, d: S.clock.day, q: q.slice(0, 120) }; }
  const protNew = {};
  for (const l of tags('PROT')) { const [id, val] = plain(l.args); const q = quoteOf(l.args); if (!S.rel[id] || !['condoms', 'agreed-internal'].includes(val)) continue; if (!proposal.evidence(q, [id], true).length) { dropped.push('PROT unverified'); continue; } if (!G.lex.prot.test(q)) { dropped.push('PROT is about protection'); continue; } if (val === 'agreed-internal' && !G.lex.prot.test(dialogueOf(P.prose, 'yash'))) { dropped.push('PROT needs both'); continue; } if (val === 'agreed-internal' && !(affirmsProt(dialogueOf(P.prose, id)) && affirmsProt(dialogueOf(P.prose, 'yash')))) { dropped.push('PROT agreed-internal needs both to affirm it, no negation'); continue; } protNew[id] = val; } /* A-17: both lines are about protection */
  Object.assign(T, { willNow, willAt, reopened, intim, consent, cue, grpPre, stops, newDoors, doorsView, recView, keysNew, protNew });
}
function replyGate(T) { /* every act through the gate (as if this turn's doors held), groups, guards, the place, every text */
  const { S, mode, fails, dropped, sc, acts, actWomen, heat, L, famsDetected, willNow, willAt, consent, grpPre, doorsView, keysNew, protNew } = T;
  let newFirsts = sc.firsts.slice(); const actsOK = [], carriedOK = [];
  if (acts.length && (mode === 'scene' || mode === 'heatpass')) {
    const grp = groupSignals(S) || (grpPre && fails.some((f) => /^SC-07 /.test(f))); /* a stop read in this draft already refuses it; the group rules are not re-reported as if one woman per scene applied */
    const shapeFail = (a) => { const ws = a.who.filter((x) => x !== 'yash'); if (!a.who.includes('yash') || !(ws.length === 1 || (grp && ws.length >= 2 && ws.every((x) => groupWomen(S).includes(x)))) || new Set(a.who).size !== a.who.length) return 'SC-01 an act names Yash and exactly one woman (' + (a.who.join(',') || 'nobody') + ')';
      const w = ws[0]; const c = G.chars[w]; if (!c || c.role !== 'romance') return 'SC-01 non-romance participant ' + w; if (!S.rel[w] || !S.rel[w].met) return 'SC-01 someone Yash has not met (' + w + ')'; if (!sc.here.includes(w)) return 'participant not present ' + w; if (!actorShown(S, L, w)) return 'SC-01 the act\'s partner is not on the page (' + w + ')'; return null; };
    for (const a of acts) {
      if (!G.fam[a.fam]) { fails.push('unknown family ' + a.fam); continue; }
      if (!a.carried && !a.inferred && !famsDetected.includes(a.fam) && (G.lex.fam || {})[a.fam] && a.who.filter((x) => x !== 'yash').every((x) => S.rel[x] && visibleFams(S, x).includes(a.fam))) { dropped.push('ACT not shown on the page: ' + a.fam); continue; } /* an act is a fact only when the page shows it: a tag for something open but not shown is set aside, never a refusal (a tag for something not open is still refused below) */
      { const sf = shapeFail(a); if (sf) { fails.push(sf); continue; } }
      for (const w of a.who) { if (w === 'yash') continue; if (!S.rel[w]) { fails.push('SC-01 unknown participant ' + w); continue; }
        if (ageOn(w, S.clock.day) < 18) { fails.push('SC-01 age'); continue; }
        if (consent[w] && consent[w].incap) { fails.push('SC-07 she cannot choose right now (' + w + '): no act'); continue; }
        if (sc.closed[w]) { fails.push('SC-07 she stopped (' + w + '): no act until she brings it back'); continue; }
        const vis = visibleFams(S, w, { doors: doorsView, keys: Object.assign({}, S.keys || {}, keysNew), prot: protNew[w] || S.rel[w].prot }); /* the gate asked "as if" this turn's doors, keys and protection held, without touching the save */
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
  { const strong = acts.some((a) => a.fam !== 'kiss'); if ((heat >= 2 || strong)) { const grpNow = (mode === 'scene' || mode === 'heatpass') && groupSignals(S); const ws = grpNow ? groupWomen(S).slice() : actWomen.length ? actWomen : sc.here.filter((h) => G.romance.includes(h)); fails.push(...guardFails(S, L, { women: ws, act: true, strict: true, group: grpNow })); } } /* in a lab group both women are in the moment */ /* A-06, D-3: nobody else in the room */
  /* D-2 removed; public places are open and the reader's Q4 keeps anyone else from seeing */
  if (heat >= 2 && (mode === 'scene')) { const pl = placeIntimateOK(S, sc.place); if (pl) fails.push('place ' + pl); }
  for (const l of L.filter((x) => x.kind === 'text')) { const inb = /^>>/.test(l.raw); const id = inb ? l.who : l.to; const fam = famWho(id); if (!fam && (!G.chars[id] || G.chars[id].role === 'antagonist')) { fails.push('TEXT from or to someone who cannot text (' + id + ')'); continue; } fails.push(...textOK(S, fam ? G.chat.family : id, l.words, !inb)); } /* A-07: every text on the page keeps the text rules (heat cap, no first by text) */
  Object.assign(T, { newFirsts, actsOK, carriedOK });
}
function commitScene(T) { /* commit: where things stand, heat, her will, doors, filming, keys, protection, drinks, decisions, refusals, cover */
  const { S, P, opt, dropped, sc, awareNotes, tags, heat, willNow, willAt, consent, doorsView, recView, keysNew, protNew, actsOK } = T;
  const moves = [];
  if (heat > sc.heat && sc.here.some((h) => G.romance.includes(h))) sc.heat = heat; /* a scene with no woman in it never carries heat */ sc.will = willNow; S.doors = doorsView; for (const id of keys(protNew)) S.rel[id].prot = protNew[id];
  if (keys(recView).length) sc.rec = recView; if (keys(keysNew).length) S.keys = Object.assign({}, S.keys || {}, keysNew);
  sc.willAt = willAt;
  for (const [id, c] of Object.entries(consent)) if (c.drunk) S.today.drinks[id] = Math.max(S.today.drinks[id] || 0, 3); /* SC-06: drunk, or stated */
  for (const l of tags('REFUSED')) { const id = plain(l.args)[0]; const q = quoteOf(l.args); if (!S.rel[id] || !q || !opt || !opt.choice || !norm(dialogueOf(P.prose, id)).includes(norm(q).slice(0, 30))) { dropped.push('REFUSED needs her words'); continue; } sc.refused = [...(sc.refused || []), { who: id, text: String(opt.choice).slice(0, 140), why: q.slice(0, 80) }].slice(-6); } /* D-4: her no greys the option out for the scene */
  { const p = G.places[sc.place] || {}; if (p.privacy === 'P3') for (const a of actsOK) /* an act in an exposed place risks her cover, once a scene (the engine's fact; no writer tag) */ for (const w of a.who) if (G.chars[w] && G.chars[w].cover && !sc.moved['cover:' + w]) { const b0 = S.rel[w].cover; S.rel[w].cover = clamp(b0 + 1, 0, 3); sc.moved['cover:' + w] = 1; awareNotes.push(...coverNoticed(S, w, b0, sc.here)); } }
  Object.assign(T, { moves });
}
function commitClock(T) { /* commit: the clock (a scene turn takes the page's minutes; a story beat may set its own) */
  const { S, P, mode, sc, before, tags, proposal } = T;
  const clockMarks = [[0, before.clock.min]];
  if (mode === 'scene') { const b = beatNow(S); S.clock.min = before.clock.min + turnMinutes(S, mode, before.scene.place, false, b && b.mins); clockMarks.push([Math.max(0, proposal.page.length - 1), S.clock.min]); }
  sc.qn = 0; P.changed = { here: [...before.scene.here].sort().join() !== [...sc.here].sort().join(), place: before.scene.place !== sc.place };
  if (mode === 'scene' && tags('NEAR').length) sc.near = (sc.near || 0) + 1; /* the scene's near-misses, counted */
  Object.assign(T, { clockMarks });
}
function commitActs(T) { /* commit: the ledger, firsts, witnesses, story markers, the tapped option's gains */
  const { S, mode, opt, sc, awareNotes, newFirsts, actsOK } = T;
  for (const a of actsOK) { const ws = a.who.filter((x) => x !== 'yash'); const isNew = ws.some((w) => newFirsts.some((f) => f.w === w && f.fam === a.fam) && !doneFam(S, w, a.fam)); S.ledger.push({ d: S.clock.day, scene: sc.n, who: ws, fam: a.fam, act: a.act, place: sc.place, tier: S.rel[ws[0]] ? S.rel[ws[0]].tier : 0, prot: S.rel[ws[0]] ? S.rel[ws[0]].prot : 'none' }); sc.acts.push(a.fam); if (isNew) (S.today.got = S.today.got || []).push({ k: 'first', w: ws[0], fam: a.fam }); if (isNew) sc.stars.push(`★ ${a.fam === 'kiss' ? 'First kiss' : 'First ' + G.fam[a.fam].name.split(',')[0]} — ${G.chars[ws[0]].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} (Day ${S.clock.day})`);
    for (const w of ws) for (const x of sc.here) if (x !== 'yash' && !ws.includes(x)) { const n = learn(S, 'rom:' + w, x, 'witnessed'); if (n) awareNotes.push(n); } } /* anyone there saw it */
  sc.firsts = newFirsts;
  if (!S.lab) for (const a of actsOK) { /* story markers and quests never move in the lab */ if (a.who.includes('akari') && !S.flags.secondMarker) { S.flags.secondMarker = true; if (!S.quests['Q-AKARI-2']) { S.quests['Q-AKARI-2'] = 1; sc.qsteps.push('◆ Q-AKARI-2 step 1'); } } if (a.who.includes('haruka')) S.flags.harukaRecused = true; }
  if (opt && !S.lab && (mode === 'scene' || mode === 'heatpass')) { /* the tap is the fact; applied only if this turn is kept */
    if (opt.gain) for (const n of applyGain(S, opt.gain)) sc.moves.push(n);
    if (opt.deed) for (const n of applyDeed(S, opt.deed)) sc.moves.push(n);
    const w = opt.who; const r = w && S.rel[w]; const shut = w && (sc.closed[w] || ['no', 'notnow'].includes(sc.will[w]));
    if (opt.prot && r && !shut && r.prot === 'none') { r.prot = 'condoms'; sc.moves.push(firstName(w) + ': condoms'); }
    if (opt.talk && r && !shut) { const tier = r.bond >= 100 ? 100 : 85; for (const f of [...(G.bond.talk[85] || []), ...(tier >= 100 ? G.bond.talk[100] || [] : [])]) { S.doors[w] = S.doors[w] || {}; if (!S.doors[w][f]) S.doors[w][f] = { kind: 'talk', scene: sc.n, turn: sc.turn, quote: 'talked about it (the player asked)' }; } }
    if (opt.tell && r && G.romance.includes(opt.tell)) { const n = learn(S, 'rom:' + opt.tell, w, 'told'); if (n) awareNotes.push(n); }
    if (opt.mend && r && r.mendDay !== S.clock.day) { r.mendDay = S.clock.day; const n = friction(S, w, -G.bond.mend, 'made it right'); if (n) sc.moves.push(n); }
  }
}
function commitMemory(T) { /* commit: boundaries and nicknames heard */
  const { S, dropped, tags, proposal, L } = T;
  for (const l of tags('BOUND')) { const a = plain(l.args); const id = a[0]; const q = quoteOf(l.args); if (!S.rel[id] || !q) continue; const stop = a.includes('stop') || a.some((x) => /^stop=/.test(x)); const about = ((a.find((x) => /^about=/.test(x)) || '').slice(6).replace(/[-_]+/g, ' ').trim()).slice(0, 40); if (!proposal.evidence(q, [id], true).length) { if (!(S.bounds[id] || []).some((b) => norm(b).endsWith(norm(q)))) dropped.push('BOUND needs her own words'); continue; } { const arr = S.bounds[id] = S.bounds[id] || []; const v = stop ? 'STOP: ' + q : (about ? about + ': ' : '') + q; /* a boundary she already gave, sent again, is no news; about= keeps what "not that" was */ const i = arr.findIndex((b) => norm(b) === norm(v)); if (i >= 0) arr.splice(i, 1); arr.push(v); const keep = arr.filter((b) => !/^STOP:/.test(b)).slice(-12); S.bounds[id] = arr.filter((b) => /^STOP:/.test(b) || keep.includes(b)); } } /* the same boundary updates; every stop word is kept */ /* A-18: @BOUND id stop "word" records an agreed stop signal */
  nickHeard(S, L); /* ruling 2026-11-16: a nickname spreads only to those who hear it */
}
function commitEnd(T) { /* commit: the event's quest step, the page's decision, the next beat or the scene's end (the engine's, never the writer's), last seen */
  const { S, mode, opt, sc, awareNotes, proposal, associationSupper, moves } = T;
  if (sc.event && evById(sc.event).quest && proposal.page.length) sc.moved.eventQuest = true; /* an event's quest step is the event itself, recorded when its scene is played; the writer never moves quests or clues */
  const dev = evById(sc.event), decisions = decisionsOf(S, dev), df = decideFlag(dev); /* any event may carry a page-made decision */
  if (mode === 'scene' && decisions && !S.flags[df] && decisions.some(([id]) => id === opt?.decision)) { S.flags[df] = opt.decision; (S.today.got = S.today.got || []).push({ k: 'dec', t: decisions.find(([id]) => id === opt.decision)[3] }); } /* the decision is a fact: the flag, the diary, later scenes' STATE */
  let end = null; const bs = mode === 'scene' && !S.lab ? beatsOf(dev) : null;
  if (bs && T.before.scene.heat < 2 && !(opt && opt.finish)) { sc.beatPlayed = sc.beat || 0; sc.beat = sc.beatPlayed + 1; } /* the beat this turn played (while they are intimate the story waits) */
  const nextBeat = () => { if (sc.beat < bs.length) applyBeat(S, bs[sc.beat]); else end = 'scene'; };
  if (opt && opt.finish) { if (bs && sc.beat < bs.length) { sc.heat = Math.min(sc.heat, 1); nextBeat(); } else end = 'scene'; } /* Finish lands the moment: the scene ends, or its story goes on */
  else if (bs) { if (sc.heat < 2 && T.before.scene.heat < 2) nextBeat(); } /* one beat a turn; the last one ends the scene */
  else if ((opt && opt.closing) || (mode === 'scene' && mustGo(S, T.before.clock.min) && T.before.scene.heat < 2)) end = 'scene'; /* a free scene ends when the player says goodbye, or when a woman here has to go */
  if (mode === 'scene' && S.lab && S.lab.women.every((w) => sc.closed[w])) end = 'scene'; /* the Lab is for them: once every woman has stopped, it ends */
  if (decisions && !S.flags[df]) end = null; /* never past an open decision */
  if (associationSupper) { end = null; sc.moved.associationDiscussed = true; }
  for (const id of sc.here) if (S.rel[id] && S.rel[id].met) S.rel[id].lastSeen = S.clock.day;
  { const ws = sc.here.filter((h) => h !== 'yash'); const w = ws.length === 1 && G.romance.includes(ws[0]) ? S.rel[ws[0]] : null; if (mode === 'scene' && !S.lab && w && w.met && w.D >= 2 && w.T >= 1) w.alone = true; } /* a scene alone with her, once she trusts and wants him a little: the milestone the gate reads */
  moves.push(...awareNotes.filter(Boolean));
  sc.moves.push(...moves);
  Object.assign(T, { end, dev, decisions, df });
}
function replyResult(T) { /* the cutaway and outfits from what this turn committed, and the turn's result */
  const { S, P, mode, dropped, sc, before, heat, cue, actsOK, carriedOK, moves, clockMarks, end } = T;
  const icw = {}; const ic = icPick(S, P, mode, actsOK, icw); /* after every check, from what this turn committed */
  assignFits(S);
  return { ok: true, fails: [], dropped, moves, end, heat: sc.heat, turnHeat: heat, acted: actsOK.length, participants: [...actsOK, ...carriedOK].map((a) => a.who), hx: actsOK.some((a) => (G.fam[a.fam] || {}).reg >= 2) ? 3 : heat, cue, placeFrom: before.scene.place, clockMarks, ic, icWhy: ic ? 'picked' : icw.r || 'none' }; /* why no cutaway, for the device trail */
}
const evById = (id) => G.events.find((e) => e.id === id) || {};

