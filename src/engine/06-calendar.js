/* ---------- expression eval for event needs (safe, never throws) ---------- */
function evalNeeds(S, expr) {
  try {
    const ctx = { day: S.clock.day, dow: dow(S.clock.day), holiday: isHoliday(S.clock.day), flag: new Proxy({}, { get: (_, k) => !!(S.flags[k] || S.clues.includes(k)) }), met: new Proxy({}, { get: (_, k) => !!(S.rel[k] && S.rel[k].met) }), rel: S.rel, rap: S.rap,
      /* r3.0.0: a story condition may also read the day's weather, the Wake's recorded outcome, finished events, quest steps and who has been on the page */
      rain: weatherOf(S, S.clock.day) === 'rain', wake: S.flags['qout:Q-AIRI-1'] || '', done: new Proxy({}, { get: (_, k) => S.eventsDone.includes(k) }), q: new Proxy({}, { get: (_, k) => S.quests[k] || 0 }), seen: new Proxy({}, { get: (_, k) => seenOnPage(S, k) }),
      process: undefined, window: undefined, globalThis: undefined, global: undefined, self: undefined, Function: undefined, eval: undefined, require: undefined, constructor: undefined }; /* r3.0.0: conditions are data, but they still cannot reach the page's globals */
    if (!/^[\w\s.<>=!&|()'"-]+$/.test(expr)) return false;
    return !!Function('c', 'with(c){return (' + expr.replace(/\b(flag|done|q|seen)\.([\w-]+)/g, (_, o, k) => `${o}["${k}"]`) + ')}')(ctx);
  } catch (e) { return false; }
}

/* r3.0.0 page-fixed outcomes (docs/STORY-V1-EXPANSION.md §2). Arithmetic from what the player did; the words are data (G.inspect, G.fire); the writer is told and writes toward it. */
const OPENERS = {
  inspection(S) { if (!((S.yash.cashShifts || 0) > 0 && !S.flags.permOK)) return { k: 'clean' }; if ((S.rap.genda || 0) >= 2) return { k: 'spared' };
    S.yash.exposure = Math.min(3, S.yash.exposure + 1); return { k: 'report', note: 'Exposure ▲ (a documented report)' }; }, /* canon RL-25: a documented Genda report */
  fire(S) { return { k: S.flags.fireWatch ? 'watch' : (S.flags.fireWarned || S.flags.fireExt) ? 'warned' : 'none' }; }
};
const OUTCOME_WORDS = () => ({ inspection: G.inspect, fire: G.fire });
/* r3.0.1 (the fire's handoff): computed once, before the new scene replaces the last one. Company = the event's people who were in Yash's scene when the minute came (it was open, or closed at or after the minute). At the arcade nobody calls; otherwise the first caller not with him. */
function startCompany(S, ev, prev) { const d = S.clock.day, together = prev && prev.kind === 'scene' && !prev.event && (prev.open || ((prev.closedDay ?? d) === d && (prev.closedAt ?? -1) >= ev.at - 5));
  const comp = together ? ev.who.filter((id) => (prev.here || []).includes(id)) : []; const there = together && (ev.near || []).includes(prev.place);
  const caller = there ? 'none' : (ev.callers || []).find((id) => !comp.includes(id)) || 'none';
  S.flags['with:' + ev.id] = comp.join(',') || '-'; S.flags['call:' + ev.id] = caller; S.flags['from:' + ev.id] = together ? prev.place : '-'; S.flags['late:' + ev.id] = Math.max(0, S.clock.min - ev.at); }
function startNote(S, ev) { const w = S.flags['with:' + ev.id]; if (!w) return ''; const comp = w === '-' ? [] : w.split(','), call = S.flags['call:' + ev.id], late = S.flags['late:' + ev.id] || 0, from = S.flags['from:' + ev.id];
  const names = comp.map(firstName), list = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const parts = [call === 'none' ? `Yash was already at the arcade (${shortOf(from)}) when the smoke came; nobody needs to call him.` : `${firstName(call)} calls Yash at ${hm24(ev.at)}${from && from !== '-' ? ' (he is at ' + shortOf(from) + ')' : ''}; he gets there.`];
  if (comp.length) parts.push(`${list} ${comp.length > 1 ? 'were' : 'was'} with Yash, so ${comp.length > 1 ? 'they hear' : (G.male || []).includes(comp[0]) ? 'he hears' : 'she hears'} it with him and ${comp.length > 1 ? 'come' : 'comes'} with him, not from upstairs or behind a counter.`);
  if (late > 10) parts.push(`It is ${hm24(S.clock.min)}: the call came at ${hm24(ev.at)} while he was busy; he sees it now and goes.`);
  parts.push('Everyone else in the scene is already there when he arrives.'); return 'WHEN IT STARTED (fixed by the page): ' + parts.join(' '); }
function fixedOutcome(S, ev) { const k = ev && ev.onOpen && S.flags['fx:' + ev.id]; return k ? (OUTCOME_WORDS()[ev.onOpen] || {})[k] || '' : ''; }
/* r3.0.0 Volume end (docs/STORY-V1-EXPANSION.md §2): what each person is to Yash now, in words, from the save (Bond, friction, the ledger). Never numbers, never the spine. */
function endState(S, id) { const r = S.rel[id]; if (!r || !r.met) return null; if ((r.fric || 0) >= G.bond.closedAt) return 'hurt';
  const led = ledgerFor(S, id).filter((l) => !l.lab); if (led.some((l) => l.fam && l.fam !== 'kiss')) return 'lover'; if (led.length || (r.bond || 0) >= 50) return 'close'; return (r.bond || 0) >= 20 ? 'friend' : 'distant'; }
function epilogueFacts(S) { const out = [], fn = (id) => firstName(id);
  for (const id of G.romance) { const st = endState(S, id); if (st) out.push(`${fn(id)}: ${G.endWords[st]}`); }
  if (S.rel.airi.met && S.rel.mio.met) { const w = S.flags['qout:Q-AIRI-1']; out.push('Airi and Mio: ' + (w ? G.wakeWords[w].split(':')[1].trim() : 'nothing mended yet; the mug still on the shelf')); }
  const allies = G.allies.filter((a) => (S.rap[a] || 0) >= 2).map((a) => a === 'kapoors' ? 'the Kapoors' : fn(a)); if (allies.length) out.push('Friends he has earned: ' + allies.join(', '));
  const as = S.association && S.association.result; if (as) out.push('The arcade: ' + ({ public: 'the joint statement is still in the window', private: 'Mio keeps the neighbours\' list behind the bar', delay: 'the window space is still blank' }[as.kind] || ''));
  const fx = S.flags['fx:B-16']; if (fx) out.push('Last night: ' + ({ watch: 'the rota caught it early; only the back of the tofu shop was lost', warned: 'Tora-san fought it himself; the tofu shop is gutted', none: 'the tofu shop and Ume-san\'s stall burned' }[fx]) + '; Tora-san is in hospital and will live');
  const b = S.flags.b17; if (b) out.push('This morning, to Det. Hayase: ' + ({ saw: 'he told her about the man at the shutters', arcade: 'he told her about the offers and the neighbours', sheet: 'he told her about Raghav\'s spreadsheet', later: 'he took her card and asked for a day' }[b] || ''));
  const pr = S.flags.permResult; out.push('MEXT work permission: ' + (pr === 'approved' ? 'approved' : pr === 'conditional' ? 'approved, with conditions' : pr === 'denied' ? 'denied' : (S.quests['Q-YASH-PERM'] || 0) >= 5 ? 'submitted; no answer yet' : 'never applied for'));
  out.push('The seminar: ' + (S.yash.standing >= 4 ? 'going well' : S.yash.standing <= 1 ? 'a letter from the scholarship office in the drawer' : 'keeping up'));
  return out; }
/* r3.0.0: a page-made decision on any event. decisions: [id, label, needs?]; the choice is recorded in S.flags[decideFlag] (A-24 keeps 'a24'). An option whose needs fail is not offered (B-17: only what Yash has actually seen). */
function decideFlag(ev) { return (ev && ev.decideFlag) || 'a24'; }
function decisionsOf(S, ev) { if (!ev || !ev.decisions) return null; const out = ev.decisions.filter((d) => !d[2] || evalNeeds(S, d[2])); return out.length ? out : null; }
/* ---------- scheduler: slots, events, ticks (EN-01..09) ---------- */
function slotStart(k) { return G.cal.slots[k][0]; }
function dueEvents(S, slot, day = S.clock.day) {
  const state = day === S.clock.day ? S : { ...S, clock: { ...S.clock, day } };
  const keptSlots = new Set((S.planLog || []).filter((x) => x.outcome === 'kept' && x.day === day).map((x) => x.slot));
  return G.events.filter((e) => !S.eventsDone.includes(e.id) && day >= e.from && day <= e.to && !(e.slot && !e.force && keptSlots.has(e.slot)) &&
    (!slot || !e.slot || e.slot === slot) && evalNeeds(state, e.needs) && (!e.fee || e.force || canPay(S, e.fee)) && /* r2.9.1: an event with a cost is offered only when he can pay it (EN-17) */
    (!e.associationInvite || associationInvited(state)));
}
function requiredHandoff(S) {
  if (S.lab) return null;
  return dueEvents(S).find((event) => event.force && event.closesArc);
}
function forcedAhead(S) { /* r2.8.1 (QA): a fixed point still due today, now or in a later slot (EN-06: never skipped by ending the day early or sleeping) */
  if (S.lab) return null; const order = G.cal.slotOrder, now = order.indexOf(slotOf(S.clock.min));
  return dueEvents(S).find((e) => e.force && (e.closesArc || order.indexOf(e.slot || 'N') >= now)) || null;
}
function mapEvents(S, day = S.clock.day) {
  if (S.lab || day < S.clock.day || day > G.cal.playableTo) return [];
  return dueEvents(S, null, day).filter((event) => (event.mapHook || event.host) && (!event.slot || day !== S.clock.day ||
    S.clock.min < G.cal.slots[event.slot]?.[1]));
}
function placeEvents(S, code = S.scene.place) { /* r2.10.1 (owner: "encounters accessible at the appropriate points"): a story scene that is due at this spot right now, found by being there. The hub still offers it too; travel hooks stay mapEvents. The women it needs must be in the same neighbourhood by their own routines (a scene never summons her across town) */
  if (S.lab || !code || S.clock.day > G.cal.playableTo || !placeOpen(code, S.clock.day, S.clock.min)) return []; const sl = slotOf(S.clock.min); const area = placeArea(code); const near = (c) => !!c && placeArea(c) === area;
  return dueEvents(S, sl).filter((e) => !e.force && !e.mapHook && e.place === code && evCast(e).filter((id) => G.romance.includes(id)).every((id) => near(where(id, S.clock.day, S.clock.min, S).place))); }
function storyEvents(S) { return [...mapEvents(S), ...placeEvents(S)]; } /* every story scene the free map can start now: travel hooks and scenes due where he stands */
function forcedEvent(S) { const slot = slotOf(S.clock.min); return dueEvents(S, slot).find((e) => e.force && (e.slot === slot) && !(e.interrupt && e.at && S.clock.min < e.at)); } /* r3.0.1: an interrupting fixed point (the fire) waits for its minute; the evening before it is free */
/* r3.0.1 free roam (owner 2026-12-02): after the Volume 1 epilogue the world runs on to G.cal.roamTo with no new story; the story fields stay as the epilogue left them (Volume 2 starts from this save) */
function lastDay(S) { return S && S.flags && S.flags.freeRoam ? (G.cal.roamTo || G.cal.playableTo) : G.cal.playableTo; }
function startRoam(S) { if (S.lab || !S.flags.volume1 || S.flags.freeRoam) return false; S.flags.freeRoam = true; S.flags.roamFrom = S.clock.day; S.today.hubWritten = true; S.flow = 'closed'; return true; }
function interruptDue(S) { if (S.lab || !S.scene.open || S.scene.kind !== 'scene') return null; return G.events.find((e) => e.interrupt && e.force && e.from === S.clock.day && e.at && S.clock.min >= e.at && !S.eventsDone.includes(e.id) && S.scene.event !== e.id) || null; } /* r3.0.1: an open scene that reaches the minute ends there (the fire is never mid-scene) */
function nextSlot(S) {
  if (forcedEvent(S)) return 'forced'; /* r2.2.5 (Codex D-N4): a scene that ends just past a slot boundary (A-03 at 12:10) still opens that slot's due forced event (A-04) before moving on */
  const order = G.cal.slotOrder; let cur = slotOf(S.clock.min); let i = order.indexOf(cur) + 1; const m0 = S.clock.min;
  if (!S.today.played.includes(cur) && !S.today.hubWritten && S.clock.min === slotStart(cur)) i--; /* r2.1.7 (R-07, EN-02): a new day opens its own first slot (weekend and holiday mornings are open) */
  else if (!S.today.hubWritten && G.cal.slots[cur] && G.cal.slots[cur][1] - (S.clock.min % 1800) >= (G.cal.bridgeMin || 90) && !(cur === 'M' && classDay(S.clock.day)) && S.today.played.length < G.cal.maxPlayedSlots && !planDue(S) && !requiredHandoff(S) && !forcedAhead(S)) return 'free'; /* r3.2.2 (day-2 trail: 12:16 jumped to 17:00): a scene that ends with most of its slot left opens the day's hub right now; the free map follows */
  while (i < order.length) { const k = order[i]; S.clock.min = Math.max(S.clock.min, slotStart(k));
    if (k === 'M' && classDay(S.clock.day) && !forcedEvent(S)) { S.today.notes.push(`${fmtDate(S.clock.day)} morning: classes (${dow(S.clock.day) === 1 || dow(S.clock.day) === 4 ? 'incl. Fujisawa-sensei\'s seminar' : 'lectures'})`); i++; continue; }
    if (S.today.played.length >= G.cal.maxPlayedSlots && !forcedEvent(S) && !planDue(S)) { i++; continue; }
    break; }
  if (i >= order.length) {
    const handoff = requiredHandoff(S) || forcedAhead(S); /* r3.0.1: a fixed point still waiting for its minute (the fire) is never skipped */
    if (!handoff) return 'dayEnd';
    S.clock.min = Math.max(S.clock.min, slotStart(handoff.slot), handoff.interrupt ? handoff.at : 0);
    return 'forced';
  }
  const f = forcedEvent(S); bridgeNote(S, m0, f);
  return f ? 'forced' : 'free'; /* r4.0: a new slot opens free time on the map (freeTime); there is no hub screen */
}
/* r3.2.2 (owner: "never silently erase an afternoon"): a jump of an hour or more says what filled it, in one line the page shows and the next hub folds in */
/* r3.2.2 (owner: "the daily diary is 100% engine-owned"): one line per day from committed facts only (people met, scenes played and where, numbers swapped,
   plans made, firsts). Zero model calls; never a stitched quote. */
function diaryLine(S) { const g = (S.today && S.today.got) || []; const nm = (id) => firstName(id); const out = [];
  for (const x of g) { if (x.k === 'met') out.push('Met ' + nm(x.w));
    else if (x.k === 'scene') { const t = x.ev ? (evById(x.ev) || {}).title : ''; const pl = (G.places[x.place] || {}).short || (G.places[x.place] || {}).name || ''; const w = (x.who || []).map(nm); out.push((t ? t + ' (' + pl + ')' : pl || 'Out') + (w.length ? ' with ' + w.join(', ') : '')); }
    else if (x.k === 'num') out.push('Got ' + nm(x.w) + '\'s number');
    else if (x.k === 'plan') out.push('Plan: ' + fmtDate(x.day) + (x.slot ? ' ' + (SLOTWORD[x.slot] || '') : '') + ' with ' + (x.who || []).map(nm).join(', '));
    else if (x.k === 'first') out.push((x.fam === 'kiss' ? 'First kiss' : 'First ' + ((G.fam[x.fam] || {}).name || x.fam).split(',')[0].toLowerCase()) + ' with ' + nm(x.w)); }
  return [...new Set(out)].join('. ').slice(0, 300) + (out.length ? '.' : ''); }
function diaryWho(S) { return [...new Set(((S.today && S.today.got) || []).flatMap((x) => x.who || (x.w ? [x.w] : [])))].filter((h) => G.chars[h] && G.chars[h].role !== 'minor'); }
function bridgeNote(S, m0, f) { const gap = S.clock.min - m0; if (gap < 60) return; const k = slotOf(m0); const why = k === 'M' && classDay(S.clock.day) ? 'classes' : f ? 'until ' + ((evById(f.id) || {}).title || 'the next thing on the calendar') : SLOTWORD[k] ? 'the rest of the ' + SLOTWORD[k] + ', errands and reading' : 'time passes';
  S.today.bridge = hm24(m0 % 1440) + '–' + hm24(S.clock.min % 1440) + ' · ' + why; S.today.notes.push(S.today.bridge); }
function planDayWhy(S, d) { return !(d >= S.clock.day) ? 'that day has passed' : d > S.clock.day + 14 ? 'more than two weeks ahead' : null; } /* r2.3.5 (Codex R234-N1): one day rule for scene and phone plans, with its reason */
/* r2.5.1 (owner): a plan is made by the player's tap and the page's rules (her day, the place, the hour), never read out of the prose */
/* ---------- r2.9 Calendar (ARCHITECTURE-WORLD §2.2): one agenda for every view, one validator and one commit for every plan, whoever proposes it. Per-source rules are data (G.planPolicy). ---------- */
const SLOTWORD = { M: 'morning', A: 'afternoon', E: 'evening', N: 'night' };
function planCheck(S, d, src) { /* d: {who:[ids], day, slot, at?, where?, spoken?}; returns the first reason it can't be, or null */
  const pol = (G.planPolicy || {})[src] || {}; const who = d.who || []; if (!who.length) return 'nobody to meet';
  for (const id of who) { const c = G.chars[id], r = S.rel[id]; if (!c || id === 'yash' || c.role === 'minor' || c.role === 'antagonist') return 'not someone to plan with';
    if (G.romance.includes(id)) { if (!r || !r.met) return 'you have not met'; if (r.status === 'closed') return 'closed for now';
      if (pol.bond && bondOn(S, id) && (r.bond < 10 || (r.fric || 0) >= G.bond.kissOnlyAt)) return r.bond < 10 ? 'you don\'t know each other well enough yet' : 'things are sore between you'; }
    else if (pol.rapport && S.rap[c.of || id] == null) return 'you don\'t know each other well enough yet';
    if (pol.present && !S.scene.here.includes(id)) return 'the people must be here'; }
  if (S.plans.length >= (pol.cap || 3)) return 'three plans already';
  const dw = planDayWhy(S, d.day); if (dw) return dw; const lw = planLocationWhy(d.slot, d.where); if (lw) return lw;
  if (S.plans.some((p) => p.day === d.day && p.slot === d.slot)) return 'you already have a plan then';
  { const ev = slotEvent(S, d.day, d.slot); if (ev) return ev.unannounced ? 'something is already set then' : 'you already have ' + ev.title + ' then'; } /* r3.3.0 (owner, two dinners on day 1): a dated story event owns its slot for every kind of plan */
  const m0 = (G.cal.slots[d.slot] || [1080])[0], m1 = (G.cal.slots[d.slot] || [0, m0 + 240])[1];
  if (d.day === S.clock.day && (d.at != null ? d.at <= S.clock.min : m0 + 60 < S.clock.min)) return 'that time has passed today';
  const spot = d.where; /* r2.12.1: was named `where`, which hid the Presence function and made every tapped plan with a woman throw */ if (spot) { if (!(d.at != null ? [d.at] : [m0 + 30, Math.round((m0 + m1) / 2), m1 - 30]).some((m) => placeOpen(spot, d.day, m))) return 'closed then';
    if (homeShut(S, spot, who)) return 'her home: only with her'; if ((G.places[spot] || {}).guestCurfew && (d.slot === 'N' || d.slot === 'E')) return 'no guests at the Residence in the evening';
    for (const id of who) if (!avoidOK(S, id, spot, d.slot)) return 'she would rather not meet there'; }
  if (pol.busy) for (const id of who.filter((x) => G.romance.includes(x))) { const w = where(id, d.day, d.at ?? m0 + 30, S); if ((w.state === 'busy' || w.plan) && w.place !== spot) return 'she is busy then (' + w.desc + ')'; }
  if (pol.events || pol.travel) { const span = planFrame({ slot: d.slot, ...(d.at != null ? { at: d.at } : {}) }); const hit = planClash(S, who, d.day, span, spot, pol); if (hit) return hit; }
  if (pol.spoken) { const t = String(d.spoken || '').toLowerCase(), dt = dateOf(d.day), wd = DOWF[dow(d.day)]; const re = new RegExp('\\b(' + wd + '|' + wd.slice(0, 3) + (d.day === S.clock.day + 1 ? '|tomorrow' : '') + (d.day === S.clock.day ? '|today|tonight|later' : '') + '|' + dt.getUTCDate() + '(st|nd|rd|th)?|next week)\\b'); if (!re.test(t)) return 'the day is not said on the page'; }
  return null; }
function propose(S, d, src) { /* the one way a plan enters the calendar */ const why = planCheck(S, d, src); if (why) return { ok: false, why };
  const who = d.who, where = d.where || ''; const p = { id: d.id || ('p' + (src === 'scene' ? 's' : 'm') + S.log.length + '-' + S.plans.length), day: d.day, slot: d.slot, ...(d.at != null ? { at: d.at } : {}), who: who[0], ...(who.length > 1 ? { also: who.slice(1) } : {}), where, what: d.what || ('meet' + (where ? ' at ' + (G.places[where] || {}).name : '')), notice: false, ...(src !== 'tap' ? { src } : {}) };
  S.plans.push(p); if (S.today) (S.today.got = S.today.got || []).push({ k: 'plan', who: [].concat(p.who || [], p.also || []), day: p.day, slot: p.slot, what: p.what || '' }); return { ok: true, plan: p }; }
/* ---------- r3.1.0 invites (master design v2.1 §0.3): engine facts first, her words after ---------- */
function inviteKind(code) { const p = G.places[code] || {}; return p.hotel ? 'hotel' : homeOwner(code) || code === G.home ? 'home' : 'out'; }
function inviteSpots(S, who) { const out = [...G.invite.spots]; for (const w of who || []) for (const [code, o] of Object.entries(G.homes || {})) if (o === w && !G.places[code].household && !out.includes(code)) out.unshift(code); return out.filter((c) => G.places[c]); }
function inviteArrive(S, who, spot) { let t = 0; for (const w of who) { const h = where(w, S.clock.day, S.clock.min, S); t = Math.max(t, h.place ? travelMins(h.place, spot) : 30); } const me = S.scene.place === spot ? 0 : travelMins(S.scene.place, spot); t = Math.max(t, me); return Math.ceil((S.clock.min + t + G.invite.lead) / 5) * 5; }
function inviteCheck(S, d) { /* d: {who:[ids], where, together}; {why} or {ok, at, slot, fee, group, groupWhy} */
  const who = [...new Set(d.who || [])], spot = d.where, I = G.invite; if (S.lab) return { why: 'not in the Lab' }; if (!who.length) return { why: 'nobody to invite' }; if (who.length > I.max) return { why: 'four at most' };
  if (!G.places[spot]) return { why: 'unknown place' }; if (G.places[spot].household) return { why: 'not there' }; if (S.today.violence) return { why: 'not tonight, after what happened' };
  if (drunk(S, 'yash')) return { why: 'you\u2019ve had too much to drink' }; const used = S.today.invites || {}; const n = Object.values(used).reduce((a, b) => a + b, 0); if (n >= I.perDay) return { why: 'two invites today already' };
  const kind = inviteKind(spot), need = I.bond[kind];
  for (const w of who) { const r = S.rel[w]; if (!G.romance.includes(w) || !r || !r.met) return { why: 'not someone to invite' }; if (r.status === 'closed') return { why: firstName(w) + ' is closed for now' };
    if (bondOn(S, w) && (r.fric || 0) >= G.bond.kissOnlyAt) return { why: 'things are sore with ' + firstName(w) }; if (bondOn(S, w) && r.bond < need) return { why: firstName(w) + ' isn\u2019t that close to you yet (' + kind + ')' };
    if ((used[w] || 0) >= I.perWoman) return { why: 'you already asked ' + firstName(w) + ' today' }; if (drunk(S, w)) return { why: firstName(w) + ' has had too much to drink' }; }
  const owner = homeOwner(spot); if (owner && owner !== 'yash' && !who.includes(owner)) return { why: 'her home: only with her' }; if (owner && who.length > 1 && owner !== 'yash' && who[0] !== owner) return { why: 'her home: she invites' };
  const at = inviteArrive(S, who, spot); if (at > I.lastArrive) return { why: 'too late tonight: try tomorrow' }; const slot = slotOf(at);
  if (!placeOpen(spot, S.clock.day, at) || !placeOpen(spot, S.clock.day, Math.min(at + 60, 1439))) return { why: 'closed then' };
  if (owner || spot === G.home) { const cast = new Set(who.concat('yash')); for (const id of keys(G.chars)) { if (cast.has(id) || G.chars[id].role === 'antagonist') continue; for (const m of [at, at + 60]) { const w = where(id, S.clock.day, m, S); if (w.place === spot) return { why: G.chars[id].role === 'minor' ? 'not there' : 'someone else is there then' }; } } } /* S5: nobody not taking part */
  for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) { const k = pairOf(who[i], who[j]); if ((S.bond[k] || 0) < 1 || (S.pairX[k] || 0) > 2) return { why: firstName(who[i]) + ' and ' + firstName(who[j]) + ' won\u2019t come together' }; } /* M2 */
  const pc = planCheck(S, { who, day: S.clock.day, slot, at, where: spot }, 'invite'); if (pc) return { why: pc };
  const fee = (G.places[spot] || {}).fee || 0; if (fee && S.yash.purse < fee) return { why: '¥' + fee.toLocaleString('en') + ' for the room; you have ¥' + S.yash.purse.toLocaleString('en') };
  const gw = who.length > 1 && d.together ? storyGroupReady(S, who) : 'one at a time'; return { ok: true, at, slot, fee, kind, group: who.length > 1 && !!d.together && !gw, groupWhy: who.length > 1 ? gw : null }; }
function invite(S, d) { const c = inviteCheck(S, d); if (!c.ok) return { ok: false, why: c.why }; const who = [...new Set(d.who)];
  const r = propose(S, { who, day: S.clock.day, slot: c.slot, at: c.at, where: d.where, what: (who.length > 1 ? 'together' : 'invite') + ' at ' + ((G.places[d.where] || {}).short || G.places[d.where].name) }, 'invite'); if (!r.ok) return r;
  if (c.fee) pay(S, c.fee); r.plan.inv = 1; if (c.fee) r.plan.fee = c.fee; S.today.invites = Object.assign({}, S.today.invites); for (const w of who) S.today.invites[w] = (S.today.invites[w] || 0) + 1;
  if (c.group) { r.plan.group = 1; S.today.grpWith = [...new Set([...(S.today.grpWith || []), ...who])]; }
  return { ok: true, plan: r.plan, at: c.at, fee: c.fee, group: c.group, groupWhy: c.groupWhy }; }
function planClash(S, who, day, [a, e], spot, pol) { /* r2.12.1 (sign-off #6): a text plan never sits on a fixed point, a story event or another plan of hers, and she must be able to get there and on to her next fixed thing */
  if (pol.events) { if (G.fixedPoints.some(([, fd, vis]) => fd === day && vis === 'H')) return 'something is already set for that day'; /* hidden fixed points keep their whole day */
    for (const it of agenda(S, day)) { if (it.kind !== 'event' && it.kind !== 'plan') continue; const sp = it.kind === 'plan' ? planFrame(it.plan || it) : planFrame({ slot: it.slot || 'E', ...(it.at != null ? { at: it.at } : {}) }); if (it.kind === 'event' && !it.slot && it.at == null) continue; if (sp[0] < e && a < sp[1]) return it.kind === 'event' ? 'a story event is set then' : 'you already have a plan then'; }
    for (const id of who) if ((S.plans || []).some((p) => p.day === day && (p.who === id || (p.also || []).includes(id)) && (() => { const sp = planFrame(p); return sp[0] < e && a < sp[1]; })())) return 'she already has a plan then'; }
  if (pol.travel && spot) for (const id of who.filter((x) => G.romance.includes(x))) {
    const prev = where(id, day, a - 1, S, { noPlans: true }); const tin = prev.place && prev.place !== spot ? travelMins(prev.place, spot) : 0;
    for (let m = a - tin; m < a; m += 10) { const w = where(id, day, m, S, { noPlans: true }); if (w.state === 'busy' && w.place !== spot) return 'she can\'t get there by then (' + w.desc + ')'; }
    for (let m = e; m < e + 240; m += 15) { const w = where(id, day, m, S, { noPlans: true }); if (w.state !== 'busy' || !w.place || w.place === spot) continue; if (e + travelMins(spot, w.place) > m) return 'she has to be at ' + shortOf(w.place) + ' by ' + hhmm(m % 1440); break; } }
  return null; }
function planWhy(S, who, day, slot, where) { return planCheck(S, { who: [who], day, slot, where }, 'tap'); } /* the Make a plan buttons ask this to grey out what can't be */
function birthdaysOn(S, day) { const on = (id) => { const b = (G.chars[id] || {}).born; if (!b) return false; const [mm, dd] = b.split('-').map(Number); const y0 = dateOf(1).getUTCFullYear(); let t = Date.UTC(y0, mm - 1, dd); if (t < +dateOf(1)) t = Date.UTC(y0 + 1, mm - 1, dd); return Math.round((t - +dateOf(1)) / 864e5) + 1 === day; };
  return [...G.romance.filter((id) => S.rel[id].met && on(id)), ...(on('yash') ? ['yash'] : [])]; }
function evLabel(ev) { return typeof ev.mapHook === 'string' ? ev.mapHook : (ev.host && ev.hook) || ev.title; } /* r3.4.0 (day-1 trail: Raghav's dinner vanished): a scene someone invited Yash to (data: host) is on the map, the day's agenda and the host's chat until it is played or its window closes, not only in a hub menu */
function agenda(S, day) { /* everything Yash could know is on a day, as typed items; every view reads this (calendar, morning, map, phone) */
  const out = [], dw = dow(day), push = (kind, title, o = {}) => out.push(Object.assign({ kind, day, title }, o));
  for (const [id, d, v, t] of G.fixedPoints) if (d === day && v === 'P') push('public', t, { id });
  for (const ev of mapEvents(S, day)) push('event', evLabel(ev), { id: ev.id, slot: ev.slot, at: ev.at ?? null, where: ev.place, binding: !!ev.force });
  if (associationPrep(S, day)) push('event', 'Association preparations at Tamayura café', { where: G.association.prep.place });
  { const cb = S.association && S.association.callback; if (cb && cb.d === day) push('event', associationBrief(S, cb.id)); }
  for (const p of S.plans.filter((x) => x.day === day).sort((a, b) => (a.at ?? G.cal.slots[a.slot][0]) - (b.at ?? G.cal.slots[b.slot][0]))) push('plan', p.what, { id: p.id, slot: p.slot, at: p.at ?? null, who: [p.who, ...(p.also || [])], where: p.where, binding: true });
  for (const id of birthdaysOn(S, day)) push('birthday', (id === 'yash' ? 'Your' : firstName(id) + '\'s') + ' birthday', { who: [id] });
  if (dateOf(day).getUTCDate() === 1) push('money', '¥' + G.cal.income.toLocaleString('en') + ' allowance arrives');
  if (G.cal.holidays[day]) push('holiday', G.cal.holidays[day]);
  for (const h of happeningsOn(S, day)) if (day === h.from || day === S.clock.day) push('public', h.label[0].toUpperCase() + h.label.slice(1) + ' (' + ((G.places[h.place] || {}).short || (G.places[h.place] || {}).name || h.place) + ')', { id: 'h-' + h.id, where: h.place }); /* r3.0.0: a happening shows on its first day and on today */
  if (classDay(day)) push('class', 'Classes in the morning');
  { const seen = new Set(); for (const [key, pin] of Object.entries(WD().pins)) { if (!pin.show || !pinShown(S, key)) continue; const codes = (pin.places || [key]).filter((c) => !isDoor(c)); if (codes.length && codes.every((c) => (G.places[c] || {}).closedDow === dw) && !seen.has(pin.name)) { seen.add(pin.name); push('closure', pin.name + ' closed (' + DOWF[dw][0].toUpperCase() + DOWF[dw].slice(1) + ')', { where: codes[0] }); } } }
  if (dw === (G.cal.familyDow ?? 0)) push('family', 'Family call day');
  return out; }
function aheadToday(S) { if (S.lab) return ''; const m = S.clock.min, sl = slotOf(m); const it = agenda(S, S.clock.day).find((x) => (x.kind === 'plan' || (x.kind === 'event' && (x.binding || (evById(x.id) || {}).host))) && (x.at != null ? x.at > m : G.cal.slotOrder.indexOf(x.slot || 'N') >= G.cal.slotOrder.indexOf(sl))); return it ? 'Still ahead today: ' + agendaLine(it) : ''; } /* r3.4.0: one line for the HERE screen and the hub */
function agendaLine(it) { return `${it.at != null ? hhmm(it.at) : it.slot ? SLOTWORD[it.slot] : ''}${it.at != null || it.slot ? ': ' : ''}${it.title}${it.where && G.places[it.where] && it.kind === 'plan' ? ', ' + G.places[it.where].name : ''}`; }
function planPlaces(S, who) { /* where a plan with her can be: her home once known, then public places in her part of town and his */ const areas = new Set([curArea(S), (G.places[mapWhere(S, who).place] || {}).area].filter(Boolean));
  const home = keys(G.homes || {}).find((c) => G.homes[c] === who); const pub = keys(G.places).filter((c) => { const p = G.places[c]; return !p.privacy && !p.key && !p.guestCurfew && areas.has(p.area) && !/TRAIN|ISO|ADMIN|GATE|FOUND|LOBBY|KITCH|STATION|METRO/.test(c); });
  return [...(home && homeKnown(S, home) ? [home] : []), ...pub].slice(0, 8); }
function callOff(S, id) { const p = S.plans.find((x) => x.id === id); if (!p) return false; p.notice = true; S.plans = S.plans.filter((x) => x !== p); logPlan(S, p, 'called off'); return true; } /* with notice: no cost (EN-07) */
function avoidOK(S, who, where, slot) { const r = (G.avoids || {})[who]; if (!r || !r.places.test(where)) return true; const st = S.quests[r.quest] || 0; const qo = (G.questOutcomes || {})[r.quest]; if (!qo || st < qo.step) return false; /* r2.1.5b: canon 12 §5 */
  const rule = r.after[S.flags['qout:' + r.quest]]; if (rule === 'all') return true; if (!rule || rule === 'none') return false; return rule.places.includes(where) && rule.slots.includes(slot); }
function markTam(S, code) { if (!/^PL-TAM/.test(code || '')) return; S.flags.tamVisited = true; if (!S.today.tam) { S.today.tam = true; S.flags.tamDays = (S.flags.tamDays || 0) + 1; } } /* r2.1.5b: was he at Tamayura today; on how many days so far */
function planDue(S) { const slot = slotOf(S.clock.min); return S.plans.find((p) => p.day === S.clock.day && p.slot === slot); }
function startDay(S) {
  const prevLate = S.today.late; const pd = S.clock.day, pl = S.scene.place; const slept = (G.cal.sleepOver || []).includes(pl) && S.last3[0] && S.last3[0].d === pd && S.last3[0].place === pl; if (G.cal.home && !slept) S.scene.place = G.cal.home; S.clock.day++; S.clock.min = 360; S.arc = arcOf(S.clock.day);
  S.yash.lateStreak = prevLate ? S.yash.lateStreak + 1 : 0; const notes = [];
  if (S.yash.lateStreak >= 2) { setStanding(S, S.yash.standing - 1); S.yash.lateStreak = 0; notes.push('Standing ▼ (two late nights)'); }
  { const w = scholarshipMail(S); if (w) notes.push(w === 'standing' ? 'A letter from the scholarship office' : 'A reminder from the scholarship office'); }
  if (dateOf(S.clock.day).getUTCDate() === 1) { earn(S, G.cal.income); notes.push('Purse +¥' + G.cal.income.toLocaleString('en') + ' (the 1st)'); }
  S.today = { day: S.clock.day, played: [], gain: {}, drinks: {}, mystery: false, mode: null, late: false, notes: S.today.notes.slice(-2), acts: {}, tired: false, hubWritten: false, slotScenes: {}, slotFull: {} };
  socialWeek(S); /* r2.11: the women's and their friends' outings for the rest of the week */
  S.yash.energy = (prevLate ? WD().energy.afterLate : WD().energy.start); S.mapOn = false; /* r2.1: a night's sleep; a late night leaves him at 3; r2.8.0: too little food yesterday, one less */
  for (const d of [S.clock.day, S.clock.day + 1]) for (const it of agenda(S, d).filter((x) => x.kind === 'plan' || (x.kind === 'event' && x.binding))) notes.push(`📅 ${d === S.clock.day ? 'Today' : 'Tomorrow'} ${agendaLine(it)}`); /* r2.9: the morning reads the agenda */
  courseCheck(S, notes);
  if (S.clock.day >= 20 && !S.clues.includes('C13')) S.flags.overhearStaged = true;
  for (const e of G.events) { const pg = e.ping; if (!pg || pg.day !== S.clock.day || S.eventsDone.includes(e.id) || (pg.needs && !evalNeeds(S, pg.needs))) continue;
    post(S, pg.from, pg.text, { min: pg.at || 600 }); }
  for (const pg of G.pings || []) if (pg.day === S.clock.day && (!pg.needs || evalNeeds(S, pg.needs))) post(S, pg.from, pg.text, { min: pg.at || 600 }); /* r3.0.0: dated messages are data */
  permCheck(S, notes);
  associationClock(S, notes);
  return notes;
}
/* part-time permission outcome (21 §4 step 5; CANON-INDEX Q3). Firewall (SC-05): reads only the paperwork steps and Exposure at submission. */
function permCheck(S, notes) {
  const q = S.quests['Q-YASH-PERM'] || 0; if (q < 5 || S.flags.permResult) return;
  if (S.flags.permSubmitDay == null || S.flags.permExp == null) { S.flags.permSubmitDay = S.clock.day; S.flags.permExp = S.yash.exposure; } // submitted under an older build: record it now, with today's Exposure
  const due = S.flags.permSubmitDay + 28 + Math.floor(rr(S, 'perm') * 29); if (S.clock.day < due) return;
  const x = S.flags.permExp || 0; const res = x === 0 ? 'approved' : x === 1 ? 'conditional' : 'denied';
  S.flags.permResult = res; S.flags.permOK = res !== 'denied'; S.quests['Q-YASH-PERM'] = 6;
  post(S, G.warnings.from, G.warnings.perm[res], { min: 600 }); /* r2.9: the words are data (G.warnings.perm) */
  notes.push(res === 'denied' ? 'Work permission: denied' : 'Work permission: ' + (res === 'approved' ? 'approved' : 'approved with conditions'));
}
/* r2.4.4 (owner, roster rule): a story scene moves only when the player picks it. The people who come are fixed by that tap: the women
   named in the option (or the only woman here), never by what the next page says. Everyone else stays behind. */
const evCast = (e) => [...(e.who || []), ...(e.arrives || [])]; /* r3.2.1: everyone an event's data puts in the scene, now or later */
function arrivals(S) { const ev = S.scene.event ? evById(S.scene.event) : null; if (!ev || S.lab) return []; return [...new Set([ev.enters, ...(ev.arrives || [])])].filter((id) => id && G.chars[id] && !S.scene.here.includes(id)); } /* r3.2.1 (day-1 trail): the one list of who may still come in: her first meeting, or someone the brief has arrive; they join once the page shows them speak */
function leavers(S) { const ev = S.scene.event ? evById(S.scene.event) : null; return ev && !S.lab && (S.scene.turn || 0) === 0 ? (ev.leaves || []).filter((id) => S.scene.here.includes(id)) : []; } /* r3.2.1: who the brief has go during the opening turn */
function rosterTrim(S, P, kind) { /* r2.4.4 (owner, roster rule): a named person who is not in this scene cannot speak in it; the line is taken out, never a reason to refuse the turn */
  if (!['scene', 'heatpass'].includes(kind) || !P || !P.prose) return [];
  const en = arrivals(S); const cut = new Set();
  const off = (ln) => { const m = /^\s*\{(\w+)(?::\w+)?\}/.exec(ln); return m && m[1] !== 'yash' && G.chars[m[1]] && !S.scene.here.includes(m[1]) && !en.includes(m[1]) ? m[1] : null; };
  const trim = (t) => t.split('\n').filter((ln) => { const id = off(ln); if (id) cut.add(id); return !id; }).join('\n');
  P.prose = trim(P.prose); if (P.styled) P.styled = trim(P.styled); if (cut.size && P.md) P.md = P.md.filter(([id]) => !cut.has(id));
  return [...cut].map((id) => 'line by ' + firstName(id) + ' removed (not in this scene)'); }
function rosterAt(S, code) { /* r2.4.4 (owner, roster rule): who is in a story scene when it opens, from data only. r2.9: occupants() */ return occupants(S, code).filter((x) => !x.prop).map((x) => x.id); }
function moveWho(S, text) { const here = S.scene.here.filter((h) => h !== 'yash' && G.chars[h]); const named = here.filter((h) => nameRe(h).test(text || ''));
  if (named.length) return named; const ws = here.filter((h) => G.romance.includes(h)); return ws.length === 1 ? ws : []; }
function moveWhy(S, code, who) { const p = G.places[code], sc = S.scene, m = S.clock.min % 1440;
  if (S.lab) return 'the lab stays where it was set up'; if (!p) return 'no such place'; if (code === sc.place) return 'already here'; if (sc.event) return 'finish this first';
  if (!placeOpen(code, S.clock.day, S.clock.min)) return 'closed now'; if (homeShut(S, code, who)) return 'her home: only with her';
  if (p.key && !who.includes(p.key)) return firstName(p.key) + '\'s place to offer'; if (p.guestCurfew && who.length && (m >= 1260 || m < 360)) return 'no guests after 21:00';
  if (who.some((w) => G.chars[w] && G.chars[w].role === 'minor')) return 'not with a child'; return null; }
function goPlaces(S, who) { /* the private places Yash can take the people with him to right now (Go somewhere) */
  const area = (G.places[S.scene.place] || {}).area; const homes = keys(G.homes || {}).filter((c) => who.includes(G.homes[c]));
  const pool = [...new Set([...homes, G.cal.home, ...keys(G.places).filter((c) => ['P1', 'P2'].includes(G.places[c].privacy))])];
  return pool.filter((c) => !moveWhy(S, c, who) && (!who.length || !placeIntimateOK(S, c)))
    .sort((a, b) => (homes.includes(b) - homes.includes(a)) || (((G.places[b] || {}).area === area) - ((G.places[a] || {}).area === area))).slice(0, 6); }
function sceneMove(S, code, who) { const why = moveWhy(S, code, who); if (why) return { ok: false, why };
  const from = S.scene.place, rt = route(S, from, code); if (rt.no) return { ok: false, why: rt.no.replace(/\.$/, '').toLowerCase() }; const travel = Math.max(rt.mins, 5); /* r2.9: the map's route, fare included */
  if (!pay(S, rt.yen)) return { ok: false, why: 'not enough for the fare' }; S.yash.lastArea = placeArea(code); S.clock.min += travel; S.scene.place = code; S.scene.here = S.scene.here.filter((h) => who.includes(h));
  S.scene.moved.placeSince = S.clock.min; homeLearn(S, code, S.scene.here); freshScene(S); return { ok: true, from, to: code, who: S.scene.here.slice(), travel }; }
/* r3.3.0 (owner): a move to a new place starts the scene afresh there: turn 0, the clock and place it begins from, no stale note; who is with him and what has already happened between them stay */
function freshScene(S) { const sc = S.scene; sc.turn = 0; sc.startMin = S.clock.min; sc.forks = 0; sc.decisions = 0; sc.state = ''; sc.moved.at = 0; sc.since = S.log.length; } /* r3.3.0: a move is a new room: the turn count, pacing and the phrase guard start again (since = first log entry of the new room); acts and stops carry on, it is the same encounter */
/* r3.3.0: the one owner of an evening. A dated story event (one day, one slot, not a hub) owns its slot: no plan can be made on it, a plan already there is set aside when the event opens, and a plan kept in a slot means that slot's optional events have passed. */
function slotEvent(S, day, slot) { return dueEvents(S, slot, day).find((e) => e.slot === slot && (e.force || e.from === e.to)) || null; }
function supersedePlans(S, ev) { if (!ev || !ev.slot) return [];
  for (const m of S.mem) if (m.thread === 'open' && m.d === S.clock.day && m.who.every((w) => w === 'yash' || (ev.who || []).includes(w))) { m.thread = 'closed'; m.closedBy = ev.id; } /* the event is the meal or meet-up they promised today: the promise is kept by it */
  const gone = S.plans.filter((p) => p.day === S.clock.day && p.slot === ev.slot); for (const p of gone) logPlan(S, p, 'superseded'); S.plans = S.plans.filter((p) => !gone.includes(p)); return gone.map((p) => p.what + ' set aside: ' + ev.title + ' took the ' + SLOTWORD[ev.slot]); }
function openScene(S, o) {
  const prev = S.scene; const n = prev.n + 1; const ev = o.event ? evById(o.event) : null;
  if (ev && ev.interrupt && !S.flags['with:' + ev.id]) startCompany(S, ev, prev); /* r3.0.1: who was with Yash when it started, and who calls */
  S.scene = { n, turn: 0, kind: o.kind || 'scene', place: o.place || (ev && ev.place) || prev.place, here: ev ? ev.who.slice() : [...new Set([...(o.here || []), ...(S.lab || o.kind === 'hub' ? [] : rosterAt(S, o.place || prev.place))])], heat: 0, held: false, startMin: S.clock.min, forks: 0, decisions: 0, letRun: false, easy: 0, qn: 0, firsts: [], closed: {}, will: {}, pushes: {}, violence: false, event: ev ? ev.id : null, frame: null, moved: {}, moves: [], stars: [], qsteps: [], acts: [], open: true, title: o.title || (ev && ev.title) || '', fit: {}, willAt: {}, refused: [], risk: {}, ics: [], icPk: false, state: '', near: 0 };
  if (ev) { const gone = supersedePlans(S, ev); if (gone.length) { S.today.bridge = gone.join('; '); (S.today.notes = S.today.notes || []).push(S.today.bridge); } } /* said on the page like a clock jump */
  if (ev && ev.at && S.clock.min % 1440 < ev.at && S.clock.min < 1440) { S.clock.min = ev.at; S.scene.startMin = ev.at; } /* r2.2.3: an event that keeps office hours starts at its own time */
  if (ev && ev.violence) { S.scene.violence = true; S.today.violence = true; } /* r3.0.0 (SC-13): a violent event closes intimacy for the rest of the day (the existing lock) */
  if (ev && ev.onOpen && OPENERS[ev.onOpen] && !S.flags['fx:' + ev.id]) { const r = OPENERS[ev.onOpen](S); S.flags['fx:' + ev.id] = r.k; if (r.note) S.scene.moves.push(r.note); } /* r3.0.0: a page-fixed outcome, computed once from the save */
  if (ev && ev.enters && !S.rel[ev.enters].met) { (S.today.got = S.today.got || []).push({ k: 'met', w: ev.enters }); const r = S.rel[ev.enters]; Object.assign(r, G.chars[ev.enters].start, { met: true, status: 'active', lastSeen: S.clock.day }); }
  if (!ev?.associationInvite) for (const x of occupants(S, S.scene.place)) if (x.woman && !S.scene.here.includes(x.id)) S.scene.here.push(x.id); /* r2.9: the same query as rosterAt (hubs too) */
  const sl = slotOf(S.clock.min); if (!S.today.played.includes(sl)) S.today.played.push(sl); S.today.slotScenes = Object.assign({}, S.today.slotScenes, { [sl]: ((S.today.slotScenes || {})[sl] || 0) + 1 }); if (S.today.slotScenes[sl] >= 2) S.scene.short = true; /* r2.1.7 (R-10): the second scene in a slot is a short one */ S.mapOn = false;
  if (S.scene.kind === 'scene' && sl === 'N') S.scene.lastOfDay = true; // A-12: the day's last scene closes the day (@END day; the engine writes the diary line); r2.2.3: only a night scene is the last (an evening scene no longer closes the day at 6 p.m.)
  markTam(S, S.scene.place); homeLearn(S, S.scene.place, S.scene.here);
  return S.scene;
}
