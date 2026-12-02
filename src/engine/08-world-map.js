/* ---------- r2.1 "World I": the live map (zero calls). The clock moves only when the player acts. ---------- */
const WD = () => G.world;
function energyOf(S) { const e = S.yash.energy; return e == null ? WD().energy.start : e; }
/* r2.9.1: Standing and Rapport each change in one place (clamped; the review clears itself at Standing 2+) */
function setStanding(S, v) { S.yash.standing = clamp(v, 0, 5); const c = courseOf(S); if (S.yash.standing >= 2 && c.review === 'due') c.review = null; return S.yash.standing; }
function rapport(S, id, d, cap = 3) { const rid = (G.chars[id] && G.chars[id].of) || id; if (!(rid in S.rap)) return false; const was = S.rap[rid] || 0; const v = d > 0 ? Math.min(cap, Math.max(was, was + d)) : clamp(was + d, 0, 3); if (d > 0 && was >= cap) return false; S.rap[rid] = v; return v !== was; }
/* ---------- r2.9.1 Money: the one way the purse changes. He never spends money he lacks (EN-17). Callers keep their own note wording. ---------- */
function canPay(S, yen) { return !yen || S.yash.purse >= yen; }
function pay(S, yen) { if (!yen) return true; if (S.yash.purse < yen) return false; S.yash.purse -= yen; return true; }
function earn(S, yen) { if (yen > 0) S.yash.purse += yen; }
function setEnergy(S, d) { S.yash.energy = clamp(energyOf(S) + d, 0, WD().energy.max); }
function pinOf(code) { for (const [k, p] of Object.entries(WD().pins)) if (k === code || (p.places || []).includes(code)) return Object.assign({ key: k }, p); return null; }
function placeArea(code) { const a = (G.places[code] || {}).area; if (a && a !== 'any') return a; const p = pinOf(code); return p ? (p.pin[0] === 'tokyo' ? 'hongo' : p.pin[0]) : 'hongo'; }
function curArea(S) { const a = (G.places[S.scene.place] || {}).area; return a && a !== 'any' && WD().areas[a] ? a : (S.yash.lastArea || placeArea(S.scene.place)); }
function pinShown(S, key) { const p = WD().pins[key]; if (!p) return false; const sh = p.show; if (!sh) return true; return (sh.flag && !!S.flags[sh.flag]) || (sh.met && !!(S.rel[sh.met] || {}).met) || (sh.seen || []).some((id) => seenOnPage(S, id)) || (!!sh.home && !homeShut(S, sh.home, [])); } /* r2.10.1: a home pin once he knows the home */ /* r2.9: a pin appears on what the data says (a flag, someone met, someone seen) */
function pinPlace(S, key) { const p = WD().pins[key]; if (!p) return null; if (!p.places) return key; if (p.places.includes(S.scene.place)) return S.scene.place; return entryOf(S, key); }
/* ---------- r2.10 Places and spots (Movement): the map shows places (pins); a place holds spots (G.places codes). One owner for "may he walk in": spotDoor. ---------- */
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
function spotsOf(S, key) { /* the spots of a place as Yash would see them now: [{code, door, here, people}] (hidden ones left out) */
  const p = WD().pins[key]; if (!p) return []; return (p.places || [key]).map((code) => ({ code, door: spotDoor(S, code), here: code === S.scene.place })).filter((x) => !x.door.hidden).map((x) => Object.assign(x, { people: whoAt(S, x.code) })); }
function knownNow(S) { /* r2.10 Presence view: everyone Yash knows and where they are right now ({id, place|null, desc, woman}); place null = somewhere he can't walk in. Women by their routines (homes stay hers), side cast by G.routine; never a child, an antagonist or a stranger */
  const out = reachable(S).map((r) => ({ id: r.id, place: r.place && pinOf(r.place) && pinShown(S, pinOf(r.place).key) ? r.place : null, desc: r.home ? 'at home' : r.desc, woman: true }));
  for (const id of keys(G.routine || {})) { const c = G.chars[id]; if (!c || G.props[id] || c.role === 'minor' || c.role === 'antagonist' || G.romance.includes(id) || !knownSide(S, id)) continue; const w = where(id, S.clock.day, S.clock.min, S); const pin = w.place && pinOf(w.place); out.push({ id, place: pin && pinShown(S, pin.key) ? w.place : null, desc: w.desc || '' }); }
  return out; }
function spotName(code) { const p = G.places[code] || {}; const n = p.short || (p.name || code).replace(/\s*\(.*\)$/, '').replace(/^A |^The /, ''); return n[0].toUpperCase() + n.slice(1); }
function worldBeats(S, code) { /* r2.13.0 (zero calls): one or two facts about this place in the next hour or so, from Presence, the place's hours and the sky; never prewritten lines */
  const out = [], d = S.clock.day, m = S.clock.min, later = m + 60;
  for (const id of G.romance.filter((x) => S.rel[x] && S.rel[x].met)) { const now = where(id, d, m, S); if (now.place === code) continue; for (const t of [m + 20, m + 45]) { const soon = where(id, d, Math.min(t, 1439), S); if (soon.place === code || soon.to === code) { out.push(`${firstName(id)} is due here soon`); break; } } if (out.length) break; }
  if (later < 1440 && placeOpen(code, d, m) && !placeOpen(code, d, later)) out.push('it closes within the hour');
  { const a = skyNow(S, d, m), b = skyNow(S, d, Math.min(m + 120, 1439)); if (a && b && a !== b && /rain|snow|storm|shower/i.test(b)) out.push(`${b} later`); }
  if (m >= 1350 && !trainsRun(S)) out.push('the trains have stopped: a taxi is ¥' + WD().taxi.toLocaleString('en')); else if (m >= 1350) out.push(`last train around ${hhmm(WD().lastTrain % 1440)}`);
  return [...happeningsOn(S, d, code).map((h) => h.label), ...out].slice(0, 2); } /* r3.0.0: a happening here comes first */
function spottedOnWay(S, from, to) { /* r2.13.0 serendipity (zero calls): on his way across town he may see a woman he knows on her own way somewhere; once a day each, seeded */
  S.today.spotted = S.today.spotted || {}; const fa = placeArea(from), ta = placeArea(to);
  for (const id of G.romance.filter((x) => S.rel[x] && S.rel[x].met && !S.today.spotted[x])) { const w = where(id, S.clock.day, S.clock.min, S); if (!w.travel || !w.to || w.to === to) continue; const areas = [placeArea(w.to), w.from ? placeArea(w.from) : null]; if (!areas.includes(fa) && !areas.includes(ta)) continue;
    if (rr(S, 'spot|' + S.clock.day + '|' + id) >= (WD().spotChance || 0.4)) continue; S.today.spotted[id] = true; return { id, to: w.to, desc: w.desc }; }
  return null; }
function trainsRun(S) { const m = S.clock.min; return m < WD().lastTrain; }
function route(S, from, code) { /* r2.9 Movement (ARCHITECTURE-WORLD §2.3): the one travel model ({mins, yen, how} or {no}); the map, scene moves, plans and turn timing all use it */
  from = from || S.scene.place; if (code === from) return { mins: 0, yen: 0, how: 'here' }; { const pa = pinOf(code), pb = pinOf(from); if (pa && pb && pa.key === pb.key) return { mins: pa.inner || 2, yen: 0, how: 'walk', inner: true }; } /* r2.8.0: another room in the same building; r2.10: a place's own inner minutes (the campus is bigger) */ const a = from === S.scene.place ? curArea(S) : placeArea(from), b = placeArea(code); const lg = areaLeg(a, b); /* r2.11: the one area rule, shared with everyone's travel (travelMins) */
  if (lg.walk) return { mins: lg.mins, yen: 0, how: 'walk' };
  const mins = lg.mins, yen = lg.yen;
  if (!trainsRun(S)) return S.yash.purse >= WD().taxi ? { mins: Math.round(mins * 0.8), yen: WD().taxi, how: 'taxi' } : { no: `The last train has gone, and a taxi is ¥${WD().taxi.toLocaleString('en')}.` };
  if (S.yash.purse < yen) return { no: 'Not enough for the fare.' }; return { mins, yen, how: 'train' }; }
function travelTo(S, code) { return route(S, S.scene.place, code); }
/* ---------- r2.9 Actions (ARCHITECTURE-WORLD §2.5): one door for every change to the world. Map taps, scene options, typed commands and plans call act(); each type has one validator and one effect. ---------- */
const ACTIONS = {
  go: (S, a) => (S.mapOn || S.scene.kind !== 'scene' || !S.scene.open) ? mapGo(S, a.place, { door: a.src === 'tap' || a.src === 'typed' }) : sceneMove(S, a.place, a.who || []), /* r2.10: the player's own walk (a tap, a typed line) goes through the spot's door; plans and story events keep their own checks */
  do: (S, a) => mapAct(S, a.act), talk: (S, a) => mapTalk(S, a.place || S.scene.place, a.who), endDay: (S) => mapEndDay(S),
  plan: (S, a) => propose(S, a.plan, a.src || 'tap'), invite: (S, a) => invite(S, a), cancel: (S, a) => (a.id && callOff(S, a.id) ? { ok: true } : { ok: false, why: 'no plan like that' }) };
function act(S, a) { const f = a && ACTIONS[a.type]; if (!f) return { ok: false, why: 'not something the game can do' }; return f(S, a) || { ok: false, why: 'not now' }; }
function placeNamed(S, text) { /* a place from the words people use: codes, place names, map pin names, aliases; one clear answer or null */
  const t = norm(String(text || '').replace(/^\s*(the|my|our|a)\s+/i, '').replace(/[.!?]+$/, '')); if (!t) return null; if (G.places[String(text).trim()]) return String(text).trim();
  const names = []; for (const [c, p] of Object.entries(G.places)) { names.push([norm(p.name), c]); if (p.short) names.push([norm(p.short.replace(/\s*\(.*\)$/, '')), c]); for (const x of (G.planAliases[c] || [])) names.push([norm(x.replace(/^(the|my) /i, '')), c]); }
  for (const [k, pin] of Object.entries(WD().pins)) if (pinShown(S, k)) names.push([norm(pin.name), pinPlace(S, k)]);
  const exact = [...new Set(names.filter(([n]) => n === t).map(([, c]) => c))]; if (exact.length === 1) return exact[0];
  const part = [...new Set(names.filter(([n]) => n.length > 2 && (t.includes(n) || n.startsWith(t))).sort((a, b) => b[0].length - a[0].length).map(([, c]) => c))]; return part.length ? part[0] : null; }
function personNamed(S, text) { const t = String(text || '').toLowerCase(); return keys(G.chars).filter((id) => id !== 'yash' && G.chars[id].role !== 'minor' && !G.chars[id].knownAs && new RegExp('\\b' + firstName(id).toLowerCase() + '\\b').test(t)); }
function intentOf(S, text) { /* a typed line that is a clear command becomes an action; spoken words (in quotes) and everything else go to the writer. Proposals to meet are noted for the writer, whose @PLAN goes through propose() if she agrees on the page. */
  const t = String(text || '').trim(), lt = t.toLowerCase().replace(/[.!]+$/, ''); if (!t || S.lab) return null; const spoken = /["“”]/.test(t);
  if (!spoken) { let m = /^(?:i\s+|let'?s\s+)?(?:call off|cancel)\b(.*)$/.exec(lt);
    if (m) { const rest = m[1], w = whenOf(S, rest); const ids = personNamed(S, rest); const p = S.plans.find((pl) => ids.some((id) => id === pl.who || (pl.also || []).includes(id)) || (w.day != null && w.day === pl.day)) || (S.plans.length === 1 && /\b(plan|it|meet|date|that)\b/.test(rest) ? S.plans[0] : null); return { type: 'cancel', id: p ? p.id : null, plan: p || null }; }
    m = /^(?:text|message|send a text to|ping)\s+([a-z]+)\b[:,]?\s*(.*)$/i.exec(t); if (m) { const id = personNamed(S, m[1])[0]; if (id) return { type: 'text', who: id, draft: m[2] }; }
    m = /^(?:i\s+|we\s+|let'?s\s+)?(?:go|head|walk|run|move|get|come|wander)(?:\s+(?:back|over|out|down|up))?\s+(?:to|into|toward|towards)\s+(.+)$/.exec(lt) || /^(?:i\s+)?(?:take|bring)\s+(.+?)\s+(?:to|into|back to)\s+(.+)$/.exec(lt);
    if (m) { const dest = m[2] || m[1], whoTxt = m[2] ? m[1] : ''; const place = placeNamed(S, dest.replace(/\s+(with|and)\s+.*$/, '')); if (place) { const named = personNamed(S, whoTxt + ' ' + (dest.match(/\s+with\s+(.*)$/) || ['', ''])[1]).filter((id) => S.scene.here.includes(id)); const who = named.length ? named : /\b(her|them|everyone|us|both)\b/.test(whoTxt) || /\bwith (her|them|everyone)\b/.test(dest) ? S.scene.here.filter((h) => h !== 'yash') : []; return { type: 'go', place, who }; } } }
  const w = whenOf(S, lt); if (w.day != null && /\b(meet|see you|let'?s|come|join|grab|date|dinner|lunch|coffee|drinks?|hang out|study together)\b/.test(lt)) return { type: 'propose', day: w.day, at: w.at, place: placeNamed(S, (lt.match(/\b(?:at|in)\s+(?:the\s+)?([a-z0-9 '-]{3,30})/) || [])[1] || '') };
  return null; }
function mapWhere(S, id) { return where(id, S.clock.day, S.clock.min, S); } /* r2.9: the map and the scenes read one schedule */
function knownSide(S, id) { const rid = (G.chars[id] && G.chars[id].of) || id; return (WD().knownFromStart || []).includes(rid) || (S.rap[rid] || 0) > 0 || seenOnPage(S, id); } /* r2.1.5 fix: the Kapoors' rapport is shared */ /* seen on the page, or rapport above none */
function whoAt(S, code) { return occupants(S, code).filter((x) => !x.prop && (x.known || x.stranger)); } /* r2.9: people Yash would see at a place right now */
function scenesLeft(S) { const sl = slotOf(S.clock.min); const n = (S.today.slotScenes || {})[sl] || 0; return S.today.played.includes(sl) ? n < 2 && !(S.today.slotFull || {})[sl] : S.today.played.length < G.cal.maxPlayedSlots; }
function talkOK(S, id, code) { const p = Object.assign({}, WD().pins[(pinOf(code) || {}).key] || {}, G.places[code] || {}); const plan = (planDue(S) || {}).who === id; /* r2.10: a spot's own rule (the Admin Tower's appointments) */
  if (p.appointment) return { ok: false, why: 'Appointments go through Mr. Ono.' };
  { const tr = (G.talkRules || {})[id]; if (tr && !(tr.T != null && (plan || (S.rel[id] || {}).T >= tr.T))) return { ok: false, why: tr.why }; } /* r2.9: data */
  if (!scenesLeft(S) && !plan) return { ok: false, why: 'A full day already: the rest of it passes quietly.' };
  return { ok: true }; }
/* r3.0.0 Happenings (data G.happenings): the city's seasonal events. One reader for the map, the place's live notes, the calendar and the writer's place line. */
function happeningsOn(S, day, code) { if (S.lab) return []; return (G.happenings || []).filter((h) => day >= h.from && day <= h.to && (!code || h.place === code) && (!h.needs || evalNeeds(S, h.needs))); } /* r3.0.1: a happening may need a story fact (the fire's aftermath) */
function allActs(S) { return [...WD().acts, ...happeningsOn(S, S.clock.day).filter((h) => h.act).map((h) => Object.assign({ once: true }, h.act, { id: 'h-' + h.id, at: [h.place], hours: h.act.hours ? { [h.place]: h.act.hours } : null }))]; }
function actsAt(S, code) {
  const e = energyOf(S), m = S.clock.min % 1440, mm = m < 360 ? m + 1440 : m; const t = S.today; const out = [];
  for (const a of allActs(S)) { if (a.at !== 'any' && !a.at.includes(code)) continue; if (!placeOpen(code, S.clock.day, S.clock.min) && a.id !== 'sleep' && a.id !== 'wait') continue;
    const h = a.hours && a.hours[code]; if (h && !(mm >= h[0] && mm < h[1])) continue; if (a.weekdays && (!isWeekday(S.clock.day) || isHoliday(S.clock.day))) continue;
    if (a.need === 'work' && !(S.flags.tamWorked || S.yash.cashShifts > 0)) continue; if (a.after && mm < a.after && e > 0) continue;
    if (a.favour && !whoAt(S, code).some((p) => p.id === a.favour && !p.stranger)) continue;
    { const c = closeAt(code, S.clock.day); if (c != null && a.id !== 'sleep' && a.id !== 'wait' && mm + (a.mins || 0) > c) continue; } /* r2.1.5b: nothing runs past closing */
    const v = actView(S, a); out.push({ id: a.id, label: a.label, icon: a.icon, mins: a.mins || 0, yen: a.yen || 0, energy: a.energy || 0, why: v.why, parts: v.parts }); }
  return out; }
function actApt(a) { const fx = a.effect || ''; return /^train:/.test(fx) ? fx.slice(6) : a.favour ? WD().favourPractice : null; }
function actView(S, a) { /* r2.8.0: what a solo activity does right now, shown on its button; mapAct applies exactly this (one source, like practiceView). r2.8.1: Late and the late-evening energy cost both show when both apply */
  const e = energyOf(S), t = S.today, fx = a.effect || '', parts = [], W = WD(); let why = '';
  if ((fx === 'meals' || fx === 'cash') && (t.acts || {}).work) why = 'Worked today.'; else if ((fx === 'meals' || fx === 'cash') && shiftsThisWeek(S) >= W.pay.perWeek) why = W.pay.perWeek + ' shifts this week.';
  else if (a.favour && favourDue(S, a.favour) > S.clock.day) why = 'Helped lately.'; else if (a.hard && e <= W.energy.tired) why = 'Too tired.'; else if (a.yen && S.yash.purse < a.yen) why = 'Not enough money.';
  else if (a.meal && (t.meals || 0) >= W.mealsPerDay) why = 'Not hungry.'; else if (a.once && (t.acts || {})[a.id]) why = 'Done today.'; else if (fx === 'study' && studyView(S).done) why = 'Studied today.';
  if (why || fx === 'sleep') return { why, parts };
  if (a.yen) parts.push({ t: '¥' + a.yen.toLocaleString('en'), k: 'cost' });
  if (fx === 'cash' || fx === 'meals') { parts.push({ t: '+¥' + W.pay[fx].toLocaleString('en'), k: 'up' }, { t: 'shift ' + Math.min(W.pay.perWeek, shiftsThisWeek(S) + 1) + '/' + W.pay.perWeek + ' this week', k: 'up' }); const n = S.yash.cashShifts + 1; if (fx === 'cash' && !S.flags.permOK && (n === 1 || n % 3 === 0) && S.yash.exposure < 3) parts.push({ t: 'Exposure ▲', k: 'warn' }); }
  if (a.meal || fx === 'meals') parts.push({ t: 'meal ' + Math.min(W.mealsPerDay, (t.meals || 0) + 1) + '/' + W.mealsPerDay, k: 'up' });
  if (a.energy) parts.push({ t: (a.energy > 0 ? '+' : '−') + Math.abs(a.energy) + ' energy', k: a.energy > 0 ? 'up' : 'cost' });
  if (fx === 'study') { const v = studyView(S); parts.push(v.top ? { t: 'Standing stays 5/5', k: 'up' } : v.up ? { t: 'Standing ▲ ' + (S.yash.standing + 1) + '/5', k: 'lvl' } : { t: 'Coursework ' + v.n + '/' + v.per + (v.wait ? ' · ▲ in ' + v.wait + 'd' : ''), k: 'up' }); }
  const apt = actApt(a); if (apt) { const n = a.favour ? 1 : G.strength.train, v = practiceView(S, apt, true); if (v && !v.max) parts.push(v.today || v.tired ? { t: capS(apt) + ' +0', why: v.today ? 'practised today' : 'too tired to learn', k: 'zero' } : v.t + n >= v.need ? { t: capS(apt) + ' ▲ ' + (v.lv + 1) + '/' + G.strength.max, k: 'lvl' } : { t: capS(apt) + ' practice ' + (v.t + n) + '/' + v.need, k: 'up' }); }
  if (a.favour) { const rid = G.chars[a.favour].of || a.favour; if (rid in S.rap && S.rap[rid] < W.favourCap) parts.push({ t: (a.rapName || firstName(rid)) + ' +1', k: 'up' }); }
  { const end = S.clock.min + (a.mins || 0), nd = S.clock.day + 1; if (S.clock.min < 1440 && end >= 1440 && classDay(nd) && !S.today.late) parts.push({ t: 'past midnight: Late', k: 'warn' }); if (S.clock.min < W.energy.nightAt && end >= W.energy.nightAt && !S.today.tired) parts.push({ t: 'into the night: −1 energy', k: 'warn' }); }
  return { why, parts }; }
function favourDue(S, who) { const rid = (G.chars[who] && G.chars[who].of) || who; const last = S.flags['fav:' + rid]; return typeof last === 'number' ? last + WD().favourEvery : 0; } /* r2.1.5 */
function nightClose(S) { if (S.clock.min >= 1440 && (S.clock.min % 1440) < 360 && classDay(S.clock.day + 1)) S.today.late = true; } /* EN-05: past midnight before a class day = Late (one rule for Sleep and the automatic bedtime) */
function timePasses(S, from, out, o = {}) { /* r2.9.1 Clock (ARCHITECTURE-WORLD): what passing time does, the same on the map and in scenes: the late-evening energy cost once a day, hunger, past midnight before a class day = Late (EN-05), and the slot tick */
  const night = WD().energy.nightAt; if (!S.lab && from < night && S.clock.min >= night && !S.today.tired) { S.today.tired = true; setEnergy(S, -1); out.notes.push('Late evening: energy ▼'); }
  if (!S.lab) hungerCheck(S, out.notes); if (!S.lab && from < G.planMove.at && S.clock.min >= G.planMove.at) planMoves(S); if (!S.lab && from < G.chat.familyAt && S.clock.min >= G.chat.familyAt) familyPing(S); /* r2.11: the morning's messages come when the clock gets there */ if (o.late) nightClose(S); if (o.tick || slotOf(S.clock.min) !== slotOf(from)) tick(S, out); }
function mapAdvance(S, mins, notes) {
  const from = S.clock.min; S.clock.min += mins; const out = { notes }; timePasses(S, from, out);
  const nx = mapNext(S); if (nx === 'sleep') nightClose(S); /* r2.1.7 (R-06): falling asleep on the map closes the night like Sleep */ return { ok: true, notes: out.notes.filter(Boolean), next: nx }; }
function mapNext(S) { if (forcedEvent(S) || (S.clock.min >= 1590 && requiredHandoff(S))) return 'forced'; if (S.clock.min >= 1590) return 'sleep'; if (dueEvents(S, slotOf(S.clock.min)).some((e) => e.hub && !e.force)) return 'hub'; return 'map'; }
function mapMode(S) { return !!S.today.hubWritten && mapNext(S) === 'map'; }
function mapGo(S, code, o = {}) { if (!G.places[code]) return { ok: false, why: 'Unknown place.' }; if (homeShut(S, code, [])) return { ok: false, why: 'You don\'t know where she lives yet.' }; const t = travelTo(S, code); if (t.no) return { ok: false, why: t.no }; if (t.how === 'here') return { ok: true, notes: [], next: mapNext(S) };
  if (o.door) { const d = spotDoor(S, code, { min: S.clock.min + t.mins }); if (!d.ok) return { ok: false, why: d.why || 'Not now.' }; }
  if (!pay(S, t.yen)) return { ok: false, why: 'Not enough for the fare.' }; S.scene.place = code; S.yash.lastArea = placeArea(code); markTam(S, code); return mapAdvance(S, t.mins, [t.yen ? `${t.how === 'taxi' ? 'Taxi' : 'Fare'} ¥${t.yen}` : '']); }
function mapAct(S, id) { const code = S.scene.place; const a = allActs(S).find((x) => x.id === id); const av = actsAt(S, code).find((x) => x.id === id); if (!a || !av) return { ok: false, why: 'Not here, not now.' }; if (av.why) return { ok: false, why: av.why };
  const notes = []; S.today.acts = Object.assign({}, S.today.acts, { [id]: (S.today.acts || {})[id] ? S.today.acts[id] + 1 : 1 }); const fx = a.effect || '';
  { const apt = actApt(a); if (apt) { const n = practise(S, apt, a.favour ? 1 : G.strength.train, true); if (n) notes.push(n); } } /* r2.8.0: before the act changes his energy, as the button showed */
  if (a.yen) { if (!pay(S, a.yen)) return { ok: false, why: 'Not enough money.' }; notes.push(`¥${a.yen}`); } if (a.meal) S.today.meals = (S.today.meals || 0) + 1; if (a.energy) { setEnergy(S, a.energy); notes.push(`energy ${a.energy > 0 ? '▲' : '▼'}`); }
  if (fx === 'study') { const n = studyDo(S); if (n) notes.push(n); } else if (fx === 'meals' || fx === 'cash') { const w = workShift(S, fx, code); if (w.ok) { notes.push(w.note); if (fx === 'meals') S.today.meals = Math.min(WD().mealsPerDay, (S.today.meals || 0) + 1); } /* r2.1.5b: fed at the end = one meal */ else notes.push('helped out; no pay'); }
  if (a.favour) { const rid = G.chars[a.favour].of || a.favour; S.flags['fav:' + rid] = S.clock.day; if (rapport(S, rid, 1, WD().favourCap)) { notes.push(`${a.rapName || G.chars[rid].name.replace(/^(Mr\.|Mrs\.|Grandma|Coach) /, '').split(' ')[0]} ▲`); } }
  if (fx === 'sleep') {
    const handoff = forcedAhead(S); /* r2.8.1: any fixed point still due today, not only the arc's last one */
    if (handoff) {
      S.clock.min = Math.max(S.clock.min, slotStart(handoff.slot));
      return { ok: true, notes, next: 'forced', event: handoff.id };
    }
    nightClose(S); return { ok: true, line: a.lines[0], notes, next: 'sleep' }; }
  const line = a.lines[Math.floor(rr(S, 'act|' + id + '|' + S.clock.day + '|' + S.clock.min) * a.lines.length)];
  let meet = null; if (fx === 'wander') { const ppl = whoAt(S, code).filter((p) => !p.woman && !p.stranger); if (ppl.length && rr(S, 'meet|' + S.clock.day + '|' + S.clock.min) < 0.35) meet = ppl[0].id; }
  const r = mapAdvance(S, a.mins, notes); return Object.assign(r, { line, meet }); }
function mapEndDay(S) { /* r2.8.0: end the day from anywhere: home (fare, taxi or a long walk), then sleep */
  const home = G.cal.home, notes = []; if (S.scene.place !== home) { let t = travelTo(S, home); if (t.no) t = { mins: WD().walkHome || 90, yen: 0, how: 'walk' }; if (!pay(S, t.yen)) t = { mins: WD().walkHome || 90, yen: 0, how: 'walk' }; S.scene.place = home; S.yash.lastArea = placeArea(home); S.clock.min += t.mins; notes.push(t.how === 'taxi' ? `Taxi home ¥${t.yen}` : t.yen ? `Home, fare ¥${t.yen}` : t.mins >= 60 ? 'A long walk home' : 'Home'); }
  const handoff = forcedAhead(S); if (handoff) { S.clock.min = Math.max(S.clock.min, slotStart(handoff.slot)); return { ok: true, notes, next: 'forced', event: handoff.id }; } /* r2.8.1: a fixed point later today still happens (EN-06) */
  nightClose(S); return { ok: true, line: 'You turn in for the night.', notes, next: 'sleep' }; }
function mapTalk(S, code, id) { const ok = talkOK(S, id, code); if (!ok.ok) return ok; if (!whoAt(S, code).some((p) => p.id === id)) return { ok: false, why: 'Not here right now.' };
  S.scene.place = code; openScene(S, { place: code, here: [id] }); S.mapOn = false; return { ok: true }; }

