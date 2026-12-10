/* ---------- "World I": places, travel, the clock and free time (the What now card); zero calls. The clock moves only when the player acts. ---------- */
const WD = () => G.world;
/* Rapport changes in one place */
function rapport(S, id, d, cap = 3) { const rid = (G.chars[id] && G.chars[id].of) || id; if (!(rid in S.rap)) return false; const was = S.rap[rid] || 0; const v = d > 0 ? Math.min(cap, Math.max(was, was + d)) : clamp(was + d, 0, 3); if (d > 0 && was >= cap) return false; S.rap[rid] = v; return v !== was; }
function pinOf(code) { for (const [k, p] of Object.entries(WD().pins)) if (k === code || (p.places || []).includes(code)) return Object.assign({ key: k }, p); return null; }
function placeArea(code) { const a = (G.places[code] || {}).area; if (a && a !== 'any') return a; const p = pinOf(code); return p ? (p.pin[0] === 'tokyo' ? 'hongo' : p.pin[0]) : 'hongo'; }
function curArea(S) { const a = (G.places[S.scene.place] || {}).area; return a && a !== 'any' && WD().areas[a] ? a : (S.yash.lastArea || placeArea(S.scene.place)); }
function pinShown(S, key) { const p = WD().pins[key]; if (!p) return false; const sh = p.show; if (!sh) return true; return (sh.flag && !!S.flags[sh.flag]) || (sh.met && !!(S.rel[sh.met] || {}).met) || (sh.seen || []).some((id) => seenOnPage(S, id)) || (!!sh.home && !homeShut(S, sh.home, [])); } /* a home pin once he knows the home */ /* a pin appears on what the data says (a flag, someone met, someone seen) */
function pinPlace(S, key) { const p = WD().pins[key]; if (!p) return null; if (!p.places) return key; if (p.places.includes(S.scene.place)) return S.scene.place; return entryOf(S, key); }
/* ---------- Places and spots (Movement): the map shows places (pins); a place holds spots (G.places codes). One owner for "may he walk in": spotDoor. ---------- */
function isDoor(code) { const p = G.places[code] || {}; return !!(p.host || p.staff || p.key || homeOwner(code)); } /* a spot behind someone's door */
function entryOf(S, key, min) { const p = WD().pins[key]; if (!p) return null; if (!p.places) return key; const m = min ?? S.clock.min, ok = (c) => !isDoor(c) && placeOpen(c, S.clock.day, m);
  if (p.entry && ok(p.entry)) return p.entry; return p.places.find(ok) || p.entry || p.places[0]; } /* Tamayura: the café by day, the bar by night */
function pinOpen(S, key, min) { const p = WD().pins[key]; if (!p) return false; return (p.places || [key]).some((c) => !isDoor(c) && placeOpen(c, S.clock.day, min ?? S.clock.min)); }
function opensText(code, day) { const p = G.places[code] || {}; if (p.closedFrom != null && day >= p.closedFrom) return 'Closed for good'; if (p.closedDow != null && dow(day) === p.closedDow) return 'Closed today'; if (p.closedOn && p.closedOn.includes(day)) return 'Closed today (after the fire)'; if (p.weekdaysOnly && !isWeekday(day)) return 'Closed at weekends'; if (p.onDays && !p.onDays.includes(day)) return 'Not today'; return p.hours ? 'Closed · ' + hm24(p.hours[0]) + '–' + hm24(closeAt(code, day) % 1440) : 'Closed'; }
function spotDoor(S, code, o = {}) { /* {ok, why, hidden, knock}: may Yash walk into this spot now (o.min: at arrival). Data on the spot decides: onDays, homes, hours, host, staff, key */
  const p = G.places[code]; if (!p) return { ok: false, hidden: true, why: 'Unknown place.' }; const day = S.clock.day, min = o.min ?? S.clock.min; const pin = pinOf(code); const inPin = !!pin && (pin.places || [pin.key]).includes(S.scene.place);
  if (p.onDays && !p.onDays.includes(day)) return { ok: false, hidden: true, why: 'Not today.' };
  if (homeOwner(code) && homeShut(S, code, [])) return { ok: false, hidden: true, home: true, why: 'You don\'t know where she lives yet.' };
  if (!placeOpen(code, day, min)) return { ok: false, why: opensText(code, day) };
  const at = (id) => where(id, day, min, S).place; const known = (id) => G.romance.includes(id) ? !!(S.rel[id] || {}).met : knownSide(S, id);
  if (p.host) { if (at(p.host) === code && known(p.host)) return { ok: true, knock: true, why: 'Knock' }; return { ok: false, why: firstName(p.host) + (known(p.host) ? ' is out' : '’s room') }; }
  if (p.staff) { const there = pin && (pin.places || []).includes(at(p.staff)) && known(p.staff); if (there && (inPin || pinOpen(S, pin.key, min))) return { ok: true, why: 'With ' + firstName(p.staff) }; return { ok: false, why: 'Staff only' }; }
  if (p.key && !(S.keys || {})[code]) return { ok: false, why: 'By invitation (' + firstName(p.key) + ')' };
  return { ok: true }; }
function knownNow(S) { /* Presence view: everyone Yash knows and where they are right now ({id, place|null, desc, woman}); place null = somewhere he can't walk in. Women by their routines (homes stay hers), side cast by G.routine; never a child, an antagonist or a stranger */
  const out = reachable(S).map((r) => ({ id: r.id, place: r.place && pinOf(r.place) && pinShown(S, pinOf(r.place).key) ? r.place : null, desc: r.home ? 'at home' : r.desc, woman: true }));
  for (const id of keys(G.routine || {})) { const c = G.chars[id]; if (!c || G.props[id] || c.role === 'minor' || c.role === 'antagonist' || G.romance.includes(id) || !knownSide(S, id)) continue; const w = where(id, S.clock.day, S.clock.min, S); const pin = w.place && pinOf(w.place); out.push({ id, place: pin && pinShown(S, pin.key) ? w.place : null, desc: w.desc || '' }); }
  return out; }
function spotName(code) { const p = G.places[code] || {}; const n = p.short || (p.name || code).replace(/\s*\(.*\)$/, '').replace(/^A |^The /, ''); return n[0].toUpperCase() + n.slice(1); }
function route(S, from, code) { /* Movement (ARCHITECTURE-WORLD §2.3): the one travel model ({mins, how}); the map, scene moves, plans and turn timing all use it */
  from = from || S.scene.place; if (code === from) return { mins: 0, how: 'here' }; { const pa = pinOf(code), pb = pinOf(from); if (pa && pb && pa.key === pb.key) return { mins: pa.inner || 2, how: 'walk', inner: true }; } /* another room in the same building; a place's own inner minutes (the campus is bigger) */
  const lg = areaLeg(from === S.scene.place ? curArea(S) : placeArea(from), placeArea(code)); return { mins: lg.mins, how: lg.walk ? 'walk' : 'train' }; }
function travelTo(S, code) { return route(S, S.scene.place, code); }
/* ---------- Actions (ARCHITECTURE-WORLD §2.5): one door for every change to the world. Map taps, scene options, typed commands and plans call act; each type has one validator and one effect. ---------- */
const ACTIONS = {
  go: (S, a) => (S.mapOn || S.scene.kind !== 'scene' || !S.scene.open) ? mapGo(S, a.place, { door: a.src === 'tap' || a.src === 'typed' }) : sceneMove(S, a.place, a.who || []), /* the player's own walk (a tap, a typed line) goes through the spot's door; plans and story events keep their own checks */
  story: (S, a) => storyGo(S, a.id), meet: (S, a) => meetGo(S, a.who), class: (S) => classGo(S), keep: (S) => planGo(S), favour: (S, a) => favourGo(S, a.id), skip: (S) => skipSlot(S), endDay: (S) => mapEndDay(S), /* the What now card's rows */
  plan: (S, a) => propose(S, a.plan, a.src || 'tap'), invite: (S, a) => invite(S, a), cancel: (S, a) => (a.id && callOff(S, a.id) ? { ok: true } : { ok: false, why: 'no plan like that' }) };
function act(S, a) { const f = a && ACTIONS[a.type]; if (!f) return { ok: false, why: 'not something the game can do' }; return f(S, a) || { ok: false, why: 'not now' }; }
function placeNamed(S, text) { /* a place from the words people use: codes, place names, map pin names, aliases; one clear answer or null */
  const t = norm(String(text || '').replace(/^\s*(the|my|our|a)\s+/i, '').replace(/[.!?]+$/, '')); if (!t) return null; if (G.places[String(text).trim()]) return String(text).trim();
  const names = []; for (const [c, p] of Object.entries(G.places)) { names.push([norm(p.name), c]); if (p.short) names.push([norm(p.short.replace(/\s*\(.*\)$/, '')), c]); for (const x of (G.planAliases[c] || [])) names.push([norm(x.replace(/^(the|my) /i, '')), c]); }
  for (const [k, pin] of Object.entries(WD().pins)) if (pinShown(S, k)) names.push([norm(pin.name), pinPlace(S, k)]);
  const exact = [...new Set(names.filter(([n]) => n === t).map(([, c]) => c))]; if (exact.length === 1) return exact[0];
  const part = [...new Set(names.filter(([n]) => n.length > 2 && (t.includes(n) || n.startsWith(t))).sort((a, b) => b[0].length - a[0].length).map(([, c]) => c))]; return part.length ? part[0] : null; }
function personNamed(S, text) { const t = String(text || '').toLowerCase(); return keys(G.chars).filter((id) => id !== 'yash' && G.chars[id].role !== 'minor' && !G.chars[id].knownAs && new RegExp('\\b' + firstName(id).toLowerCase() + '\\b').test(t)); }
function intentOf(S, text) { /* a typed line that is a clear command becomes an action; spoken words (in quotes) and everything else go to the writer. A proposal to meet opens the plan (the player's tap and the page's rules), never a plan from the writer. */
  const t = String(text || '').trim(), lt = t.toLowerCase().replace(/[.!]+$/, ''); if (!t || S.lab) return null; const spoken = /["“”]/.test(t);
  if (!spoken) { let m = /^(?:i\s+|let'?s\s+)?(?:call off|cancel)\b(.*)$/.exec(lt);
    if (m) { const rest = m[1], w = whenOf(S, rest); const ids = personNamed(S, rest); const p = S.plans.find((pl) => ids.some((id) => id === pl.who || (pl.also || []).includes(id)) || (w.day != null && w.day === pl.day)) || (S.plans.length === 1 && /\b(plan|it|meet|date|that)\b/.test(rest) ? S.plans[0] : null); return { type: 'cancel', id: p ? p.id : null, plan: p || null }; }
    m = /^(?:i\s+|we\s+|let'?s\s+)?(?:go|head|walk|run|move|get|come|wander)(?:\s+(?:back|over|out|down|up))?\s+(?:to|into|toward|towards)\s+(.+)$/.exec(lt) || /^(?:i\s+)?(?:take|bring)\s+(.+?)\s+(?:to|into|back to)\s+(.+)$/.exec(lt);
    if (m) { const dest = m[2] || m[1], whoTxt = m[2] ? m[1] : ''; const place = placeNamed(S, dest.replace(/\s+(with|and)\s+.*$/, '')); if (place) { const named = personNamed(S, whoTxt + ' ' + (dest.match(/\s+with\s+(.*)$/) || ['', ''])[1]).filter((id) => S.scene.here.includes(id)); const who = named.length ? named : /\b(her|them|everyone|us|both)\b/.test(whoTxt) || /\bwith (her|them|everyone)\b/.test(dest) ? S.scene.here.filter((h) => h !== 'yash') : []; return { type: 'go', place, who }; } } }
  const w = whenOf(S, lt); if (w.day != null && /\b(meet|see you|let'?s|come|join|grab|date|dinner|lunch|coffee|drinks?|hang out|study together)\b/.test(lt)) return { type: 'propose' };
  return null; }
function mapWhere(S, id) { return where(id, S.clock.day, S.clock.min, S); } /* the map and the scenes read one schedule */
function knownSide(S, id) { const rid = (G.chars[id] && G.chars[id].of) || id; return (WD().knownFromStart || []).includes(rid) || (S.rap[rid] || 0) > 0 || seenOnPage(S, id); } /* fix: the Kapoors' rapport is shared */ /* seen on the page, or rapport above none */
function whoAt(S, code) { return occupants(S, code).filter((x) => !x.prop && (x.known || x.stranger)); } /* people Yash would see at a place right now */
function scenesLeft(S) { const sl = slotOf(S.clock.min); const n = (S.today.slotScenes || {})[sl] || 0; return S.today.played.includes(sl) ? n < 2 && !(S.today.slotFull || {})[sl] : S.today.played.length < G.cal.maxPlayedSlots; }
function talkOK(S, id, code) { const p = Object.assign({}, WD().pins[(pinOf(code) || {}).key] || {}, G.places[code] || {}); const plan = (planDue(S) || {}).who === id; /* a spot's own rule (the Admin Tower's appointments) */
  if (p.appointment) return { ok: false, why: 'Appointments go through Mr. Ono.' };
  { const tr = (G.talkRules || {})[id]; if (tr && !(tr.T != null && (plan || (S.rel[id] || {}).T >= tr.T))) return { ok: false, why: tr.why }; } /* data */
  if (!scenesLeft(S) && !plan) return { ok: false, why: 'A full day already: the rest of it passes quietly.' };
  return { ok: true }; }
/* Happenings (data G.happenings): the city's seasonal events. One reader for the map, the place's live notes, the calendar and the writer's place line. */
function happeningsOn(S, day, code) { if (S.lab) return []; return (G.happenings || []).filter((h) => day >= h.from && day <= h.to && (!code || h.place === code) && (!h.needs || evalNeeds(S, h.needs))); } /* a happening may need a story fact (the fire's aftermath) */
function favourDue(S, who) { const rid = (G.chars[who] && G.chars[who].of) || who; const last = S.flags['fav:' + rid]; return typeof last === 'number' ? last + WD().favourEvery : 0; }
function timePasses(S, from, out, o = {}) { /* Clock (ARCHITECTURE-WORLD): what passing time does, the same on the card and in scenes: the morning's messages and the slot tick */
  if (!S.lab && from < G.chat.familyAt && S.clock.min >= G.chat.familyAt) familyPing(S); /* the morning's messages come when the clock gets there */ if (o.tick || slotOf(S.clock.min) !== slotOf(from)) tick(S, out); }
function mapAdvance(S, mins, notes) {
  const from = S.clock.min; S.clock.min += mins; const out = { notes }; timePasses(S, from, out);
  return { ok: true, notes: out.notes.filter(Boolean), next: mapNext(S) }; }
function mapNext(S) { if (forcedEvent(S) || (S.clock.min >= 1590 && requiredHandoff(S))) return 'forced'; if (S.clock.min >= 1590) return 'sleep'; return 'map'; }
function mapMode(S) { return !!S.today.freeOpen && mapNext(S) === 'map'; }
function mapGo(S, code, o = {}) { if (!G.places[code]) return { ok: false, why: 'Unknown place.' }; if (homeShut(S, code, [])) return { ok: false, why: 'You don\'t know where she lives yet.' }; const t = travelTo(S, code); if (t.how === 'here') return { ok: true, notes: [], next: mapNext(S) };
  if (o.door) { const d = spotDoor(S, code, { min: S.clock.min + t.mins }); if (!d.ok) return { ok: false, why: d.why || 'Not now.' }; }
  S.scene.place = code; S.yash.lastArea = placeArea(code); markTam(S, code); return mapAdvance(S, t.mins, []); }
function goAt(S, code, at) { const r = mapGo(S, code); if (!r.ok || r.next !== 'map' || S.clock.min >= at) return r; const w = mapAdvance(S, at - S.clock.min, r.notes); return w; } /* go, then wait there until the minute (the café opens, she gets there, the class starts) */
function mapEndDay(S) { /* end the day from anywhere: home, then sleep */
  const home = G.cal.home, notes = []; if (S.scene.place !== home) { const t = travelTo(S, home); S.scene.place = home; S.yash.lastArea = placeArea(home); S.clock.min += t.mins; notes.push('Home'); }
  const handoff = forcedAhead(S); if (handoff) { S.clock.min = Math.max(S.clock.min, slotStart(handoff.slot)); return { ok: true, notes, next: 'forced', event: handoff.id }; } /* a fixed point later today still happens */
  return { ok: true, line: 'You turn in for the night.', notes, next: 'sleep' }; }
function mapTalk(S, code, id) { const ok = talkOK(S, id, code); if (!ok.ok) return ok; if (!whoAt(S, code).some((p) => p.id === id)) return { ok: false, why: 'Not here right now.' };
  S.scene.place = code; openScene(S, { place: code, here: [id] }); S.mapOn = false; return { ok: true }; }
/* ---------- What now (ARCHITECTURE-WORLD §2.4): free time is one card of real choices, never an open map to wander. Each row is a fact the page already owns: a story scene that is due, his class, a plan, where each woman he knows will be, a favour. A tap travels, waits there if it must, and opens the scene. Zero calls until a scene opens. ---------- */
function slotEnd(S) { return G.cal.slots[slotOf(S.clock.min)][1]; }
function firstMin(S, from, ok) { const end = slotEnd(S); for (let m = from; m < end; m = m === from ? Math.ceil((from + 1) / 15) * 15 : m + 15) if (ok(m)) return m; return null; } /* the first minute in this slot that works: the given one, then each quarter hour */
function storyTrip(S, e) { /* {at, mins}: the soonest he can be at a due story scene, or null. Its window and the spot's door at arrival; a scene found at a place (not an invitation) also needs the place open and the women in it nearby by their own routines (a scene never summons her across town) */
  const t = travelTo(S, e.place), end = e.slot ? G.cal.slots[e.slot][1] : 1e9, area = placeArea(e.place), invited = !!(e.mapHook || e.host); const women = evCast(e).filter((id) => G.romance.includes(id));
  const at = firstMin(S, Math.max(S.clock.min + t.mins, e.at || 0), (m) => { if (m >= end) return false; const d = spotDoor(S, e.place, { min: m }); if (!d.ok && !d.hidden) return false;
    return invited || (placeOpen(e.place, S.clock.day, m) && women.every((id) => { const p = where(id, S.clock.day, m, S).place; return !!p && placeArea(p) === area; })); });
  return at == null ? null : { at, mins: t.mins }; }
function storyNow(S) { if (S.lab || S.clock.day > G.cal.playableTo) return []; return dueEvents(S, slotOf(S.clock.min)).filter((e) => !e.force && e.place).map((e) => ({ e, trip: storyTrip(S, e) })).filter((x) => x.trip); }
function classNow(S) { /* his class this morning (G.cal.classes by weekday): a class with a woman he knows in it is a scene; otherwise the lectures just pass */
  if (S.lab || slotOf(S.clock.min) !== 'M' || !classDay(S.clock.day)) return null; const c = G.cal.classes[dow(S.clock.day)]; if (!c || S.clock.min > c.at) return null;
  const who = c.place ? G.romance.filter((w) => S.rel[w].met && where(w, S.clock.day, c.at + 15, S).place === c.place) : []; /* who is in the room once the class has settled */
  return who.length ? { title: c.title, place: c.place, at: Math.max(c.at, S.clock.min + travelTo(S, c.place).mins), mins: travelTo(S, c.place).mins, who } : { title: 'Lectures', at: c.at }; }
function herTrip(S, id) { /* {place, at, mins, desc}: the soonest in this slot he can be where she is, by her own day, her door and the talk rules; or null */
  let best = null; firstMin(S, S.clock.min, (m) => { const w = where(id, S.clock.day, m, S); if (!w.place || homeShut(S, w.place, [])) return false; const t = travelTo(S, w.place), a = Math.max(m, S.clock.min + t.mins); if (a >= slotEnd(S)) return false;
    const w2 = a === m ? w : where(id, S.clock.day, a, S); if (w2.place !== w.place || !spotDoor(S, w.place, { min: a }).ok) return false; best = { place: w.place, at: a, mins: t.mins, desc: w2.desc }; return true; });
  return best; }
function favourTrip(S, f) { /* {place, at, mins}: a favour he can do now (the person there when he arrives, within its hours, not helped lately, and it still lifts rapport), or null */
  const rid = G.chars[f.favour].of || f.favour; if (favourDue(S, f.favour) > S.clock.day || !knownSide(S, f.favour) || !(rid in S.rap) || S.rap[rid] >= WD().favourCap) return null;
  for (const code of f.at) { const t = travelTo(S, code), a = S.clock.min + t.mins, mm = a % 1440 < 360 ? a % 1440 + 1440 : a % 1440, h = (f.hours || {})[code];
    if (h && !(mm >= h[0] && mm + f.mins <= h[1])) continue; if (!placeOpen(code, S.clock.day, a) || where(f.favour, S.clock.day, a, S).place !== code) continue; return { place: code, at: a, mins: t.mins }; }
  return null; }
function whatNow(S) { /* the card's rows in order: story scenes, his class, the plan, each woman he knows, favours. A row with why is shown but can't be taken */
  const out = [], now = S.clock.min; for (const { e, trip } of storyNow(S)) out.push({ k: 'story', id: e.id, title: evLabel(e), place: e.place, at: trip.at, mins: trip.mins });
  const c = classNow(S); if (c) out.push(Object.assign({ k: 'class' }, c));
  const p = planDue(S); if (p) out.push({ k: 'plan', id: p.id, who: [p.who, ...(p.also || [])], place: p.where || S.scene.place, at: Math.max(p.at || 0, now + travelTo(S, p.where || S.scene.place).mins) });
  const busy = [...((c && c.who) || []), ...((p && [p.who, ...(p.also || [])]) || [])]; const her = [];
  for (const id of G.romance.filter((w) => S.rel[w].met && !busy.includes(w))) { const t = herTrip(S, id); const k = t && talkOK(S, id, t.place); const nx = t ? null : nextFindable(S, id); const w = where(id, S.clock.day, now, S);
    her.push(t ? { k: 'her', who: id, place: t.place, at: t.at, mins: t.mins, desc: t.desc, why: k.ok ? null : k.why } : { k: 'her', who: id, desc: w.place && homeShut(S, w.place, []) ? 'at home' : w.desc || 'out', why: nx ? 'from ' + hhmm(nx.at) : 'not today' }); }
  out.push(...her.sort((a, b) => !!a.why - !!b.why || (a.at || 1e9) - (b.at || 1e9)));
  for (const f of WD().favours) { const t = favourTrip(S, f); if (t) out.push({ k: 'favour', id: f.id, label: f.label, who: f.favour, place: t.place, at: t.at, mins: t.mins, len: f.mins }); }
  return out; }
const placeName = (code) => (G.places[code] || {}).name ? G.places[code].name.replace(/\s*\(.*\)$/, '') : code;
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
function storyGo(S, id) { const x = storyNow(S).find((y) => y.e.id === id); if (!x) return { ok: false, why: 'That isn’t happening now.' }; const r = goAt(S, x.e.place, x.trip.at); if (!r.ok || r.next !== 'map') return r;
  if (!storyNow(S).some((y) => y.e.id === id)) return Object.assign(r, { line: 'It doesn’t happen after all.' }); return Object.assign(r, { event: id }); }
function meetGo(S, id) { const t = herTrip(S, id); if (!t) return { ok: false, why: 'Not now.' }; const k = talkOK(S, id, t.place); if (!k.ok) return k; const r = goAt(S, t.place, t.at); if (!r.ok || r.next !== 'map') return r;
  const w = where(id, S.clock.day, S.clock.min, S), m = mapTalk(S, t.place, id); if (!m.ok) return Object.assign(r, { line: m.why });
  return Object.assign(r, { open: { choice: 'Go over to ' + firstName(id), note: fill(G.txt.open.meet, { place: placeName(t.place), name: firstName(id), desc: w.desc ? ' (right now: ' + w.desc + ')' : '' }) } }); }
function classGo(S) { const c = classNow(S); if (!c) return { ok: false, why: 'No class now.' };
  if (!c.place) { S.today.notes.push(fmtDate(S.clock.day) + ' morning: lectures'); return Object.assign(mapAdvance(S, slotEnd(S) - S.clock.min, []), { line: 'Lectures fill the morning.' }); }
  const r = goAt(S, c.place, c.at); if (!r.ok || r.next !== 'map') return r; const cl = G.cal.classes[dow(S.clock.day)];
  const here = [...c.who, ...whoAt(S, c.place).filter((x) => !x.stranger && !G.romance.includes(x.id)).map((x) => x.id)]; openScene(S, { place: c.place, here }); S.mapOn = false;
  return Object.assign(r, { open: { choice: 'Go to ' + c.title, note: fill(G.txt.open.class, { title: c.title, note: cl.note }) } }); }
function planGo(S) { const p = planDue(S); if (!p) return { ok: false, why: 'No plan now.' }; const place = p.where || S.scene.place; const r = goAt(S, place, Math.max(p.at || 0, S.clock.min + travelTo(S, place).mins)); if (!r.ok || r.next !== 'map') return r;
  if (slotOf(S.clock.min) !== p.slot) return Object.assign(r, { line: 'Too late for the plan.' }); const who = [p.who, ...(p.also || [])].filter((id) => G.chars[id]);
  openScene(S, { place, here: who }); S.mapOn = false; /* a plan made in a scene can hold more than one person */
  return Object.assign(r, { open: { choice: 'Meet ' + firstName(p.who) + ' as planned', note: fill(G.txt.open.plan, { who: who.map(firstName).join(' and '), what: p.what || '' }) } }); }
function favourGo(S, id) { const f = WD().favours.find((x) => x.id === id), t = f && favourTrip(S, f); if (!t) return { ok: false, why: 'Not now.' }; const r = goAt(S, t.place, t.at); if (!r.ok || r.next !== 'map') return r;
  const rid = G.chars[f.favour].of || f.favour, notes = r.notes || []; S.flags['fav:' + rid] = S.clock.day; if (rapport(S, rid, 1, WD().favourCap)) notes.push((f.rapName || firstName(rid)) + ' ▲');
  const line = f.lines[Math.floor(rr(S, 'fav|' + id + '|' + S.clock.day) * f.lines.length)]; return Object.assign(mapAdvance(S, f.mins, notes), { line }); }
function skipSlot(S) { const k = slotOf(S.clock.min), nk = G.cal.slotOrder[G.cal.slotOrder.indexOf(k) + 1]; if (!nk) return mapEndDay(S); return Object.assign(mapAdvance(S, G.cal.slots[nk][0] - S.clock.min, []), { line: 'Later: the ' + SLOTWORD[nk] + '.' }); }

