/* ---------- presence & availability ---------- */
function placeOpen(code, day, min) { const p = G.places[code]; if (!p) return false; if (p.onDays && !p.onDays.includes(day)) return false; if (p.closedFrom != null && day >= p.closedFrom) return false; if (p.closedOn && p.closedOn.includes(day)) return false; /* closed on given days (Tamayura after the fire) */ if (p.closedDow != null && dow(day) === p.closedDow) return false; if (p.weekdaysOnly && !isWeekday(day)) return false; if (p.hours) { const m = min % 1440; const end = (p.hoursLate && (dow(day) === 5 || dow(day) === 6)) ? p.hoursLate : p.hours[1]; const mm = (m < 360 ? m + 1440 : m); return mm >= p.hours[0] && mm < end; } return true; }
function closeAt(code, day) { const p = G.places[code]; if (!p || !p.hours) return null; return p.hoursLate && (dow(day) === 5 || dow(day) === 6) ? p.hoursLate : p.hours[1]; } /* closing minute (past midnight as 1440+) */
/* ---------- Presence (ARCHITECTURE-WORLD §2.1): one schedule per person, one query. Every "who is where" in the game reads where or occupants. ---------- */
let SCHED = null;
function schedTime(v, day) { if (typeof v === 'number') return v; const hm = /^(\d\d):(\d\d)$/.exec(String(v)); if (hm) { const t = +hm[1] * 60 + +hm[2]; return t < 360 ? t + 1440 : t; } /* 'HH:MM' (before 06:00 = that night; '24:30' = 00:30, '30:00' = 06:00 next morning) */ const m = /^(open|close):([A-Z0-9-]+)([+-]\d+)?$/.exec(String(v)); if (!m) return 0; const p = G.places[m[2]] || {}; const t = m[1] === 'open' ? (p.hours || [0])[0] : (closeAt(m[2], day) ?? 1800); return t + (+m[3] || 0); }
function buildSched() { /* Living World: one person-keyed day plan each. G.life (the six women, the children, anyone given a full day) wins; otherwise G.routine (the side cast's lines). Gaps fall to G.lifeBase in lifeAt (asleep / off the map). Segment {days, from, to, place, desc, o, src} */
  const out = {}; const add = (id, seg) => (out[id] = out[id] || []).push(seg); const L = G.life || {};
  for (const [id, R] of Object.entries(G.lifeDated || {})) for (const [on, a, b, place, desc, o] of R) add(id, { days: null, on, from: a, to: b, place: place || null, desc, o: o || {}, src: 'dated', id }); /* dated days first (the first fitting line wins) */
  for (const [id, R] of Object.entries(L)) for (const [days, a, b, place, desc, o] of R) add(id, { days: days || null, from: a, to: b, place: place || null, desc, o: o || {}, src: 'life', id });
  for (const [id, R] of Object.entries(G.routine || {})) if ((G.chars[id] || G.props[id]) && !L[id]) for (const [days, a, b, place, desc] of R) add(id, { days: days || null, from: a, to: b, desc, place: place || null, o: {}, src: 'regular', id });
  return out; }
function schedOf(id) { if (!SCHED) SCHED = buildSched(); return SCHED[id] || []; }
function lifeIds() { if (!SCHED) SCHED = buildSched(); return [...new Set([...keys(SCHED), ...keys(G.lifeBase || {})])]; }
function inBreak(id, day) { const b = G.cal.summerBreak; return !!(b && day >= b.from && (b.who || []).includes(id)); } /* the summer break: no classes for students (their weekdays run like holidays) */
function offDay(id, day) { return isHoliday(day) || inBreak(id, day); }
function dayFits(days, day, id) { if (!days) return true; if (days === 'wk') return isWeekday(day) && !offDay(id, day); if (days === 'we') return !(isWeekday(day) && !offDay(id, day)); if (days === 'hol') return offDay(id, day); return days.includes(dow(day)); }
function fxOK(S, fx) { return !fx || (!!S && fx[1].includes(S.flags['fx:' + fx[0]])); } /* a dated line that holds only for a page-fixed outcome */
function segFits(s, day, mm) { return (!s.on || (day >= s.on[0] && day <= s.on[1])) && dayFits(s.days, day, s.id) && !(s.o.term && offDay(s.id, day)) && mm >= schedTime(s.from, day) && mm < schedTime(s.to, day); } /* term: a class or work line, skipped on a public holiday */
function pickAlt(S, id, day, s) { /* the day's variety: one choice per person, date and hour, from the save's seed (undo and reload give the same day) */
  const alts = s.o.alt; if (!alts || !alts.length) return { place: s.place, desc: s.desc };
  const opts = [[s.place, s.desc, s.o.w ?? 1], ...alts]; const tot = opts.reduce((a, x) => a + (x[2] ?? 1), 0); let r = ((hash(((S && S.seed) || '0') + '|' + id + '|' + day + '|' + s.from) % 10000) / 10000) * tot;
  for (const x of opts) { r -= (x[2] ?? 1); if (r < 0) return { place: x[0] || null, desc: x[1] }; } return { place: s.place, desc: s.desc }; }
function datedAt(S, id, day, mm) { for (const s of schedOf(id)) if (s.src === 'dated' && segFits(s, day, mm) && fxOK(S, s.o.fx)) return { place: s.place, desc: s.desc, start: schedTime(s.from, day), end: schedTime(s.to, day), dated: true }; return null; }
function lifeAt(S, id, day, mm) { /* the plain answer at a minute of the day (06:00–30:00 frame): a dated line, else the first fitting line (its seeded variety; a closed place falls back to the main line), else the person's base (asleep / off the map) */
  const dt = datedAt(S, id, day, mm); if (dt) return dt; /* a dated day wins over outings and the ordinary day */
  const min = mm % 1440;
  for (const s of schedOf(id)) { if (s.src === 'dated' || !segFits(s, day, mm)) continue;
    if (s.src === 'regular' && s.place && !placeOpen(s.place, day, min)) continue;
    let p = pickAlt(S, id, day, s); if (p.place && p.place !== s.place && !placeOpen(p.place, day, min)) p = { place: s.place, desc: s.desc };
    return { place: p.place, desc: p.desc, start: schedTime(s.from, day), end: schedTime(s.to, day), free: !!s.o.free, with: s.o.with || null, staff: !!s.o.staff }; }
  const base = (G.lifeBase || {})[id]; if (base) { const sa = schedTime(base[0], day), sb = schedTime(base[1], day); const asleep = sa > sb ? (mm >= sa || mm < sb) : (mm >= sa && mm < sb); return { place: null, desc: asleep ? 'asleep' : base[2], free: !asleep, base: true }; }
  return null; }
function areaLeg(a, b) { /* the one travel rule between two areas (Yash's route and everyone else's travelMins) */
  const A = WD().areas; const leg = (x) => (A[x] || { mins: 40 }); const near = (x) => x === 'hongo' || (A[x] && A[x].walk);
  if (a === b || (near(a) && near(b))) return { mins: a === b ? 8 : 15, walk: true };
  return { mins: near(a) ? leg(b).mins : near(b) ? leg(a).mins : Math.max(leg(a).mins, leg(b).mins) + 15 }; }
function travelMins(from, code) { if (!from || !code || from === code) return 0; const pa = pinOf(code), pb = pinOf(from); if (pa && pb && pa.key === pb.key) return pa.inner || 2; return areaLeg(placeArea(from), placeArea(code)).mins; }
function shortOf(code) { const p = G.places[code] || {}; return p.short || (p.name || code).replace(/\s*\(.*\)$/, ''); }
function where(id, day, min, S, o = {}) { /* {place, desc} for anyone; place null when nowhere Yash could walk in (asleep, at work off the map, travelling). the week's outings, the day's variety, and travel between places ("on the way to …"). a plan with Yash comes first (o.noPlans: her own day without plans, for planCheck) */
  const m0 = ((min % 1440) + 1440) % 1440, mm = m0 < 360 ? m0 + 1440 : m0;
  if (S && !o.noPlans && !o.noScene && S.scene && S.scene.open && S.scene.kind === 'scene' && !S.lab && day === S.clock.day && m0 === S.clock.min && (S.scene.here || []).includes(id)) return { place: S.scene.place, desc: 'with Yash', state: 'busy', scene: true }; /* the scene's cast is where the scene is, right now (roster rule); her own day resumes after it */
  if (S && !o.noPlans) { const pw = planWhere(S, id, day, mm); if (pw) return pw; }
  if (G.lifeUntil[id] && day >= G.lifeUntil[id] && !G.romance.includes(id) && !datedAt(S, id, day, mm)) return { desc: '', place: null }; /* a dated day still places him (Tora-san in hospital) */
  const r = lifeAt(S, id, day, mm); if (!r) return { desc: G.romance.includes(id) ? 'busy' : '', place: null, state: G.romance.includes(id) ? 'busy' : 'free' };
  if (r.place && r.start != null && r.start > 360 && mm < r.start + 60) { const prev = lifeAt(S, id, day, r.start - 1); if (prev && prev.place && prev.place !== r.place && mm < r.start + travelMins(prev.place, r.place)) return { place: null, desc: 'on the way to ' + shortOf(r.place), travel: true, state: 'travel', to: r.place, from: prev.place }; }
  return { place: r.place, desc: r.desc, state: lifeState(r.desc), ...(r.with ? { with: r.with } : {}), ...(r.free ? { free: true } : {}) }; }
function planFrame(p) { const [a, e] = planSpan(p); const f = (x) => (x < 360 ? x + 1440 : x); return [f(a), f(a) + (e - a)]; } /* a plan's window in the 06:00–30:00 frame */
function plansOf(S, id, day) { return (S.plans || []).filter((p) => p.day === day && p.where && G.places[p.where] && (p.who === id || (p.also || []).includes(id))); }
function planWhere(S, id, day, mm) { /* (Presence): inside a plan's window she is at its place; before it she is on the way for her own travel time */
  for (const p of plansOf(S, id, day)) { const [a, e] = planFrame(p);
    if (mm >= a && mm < e) return { place: p.where, desc: (p.what || 'meeting Yash') + ' (plan)', state: 'busy', plan: p.id };
    if (mm < a && mm >= a - 120) { const prev = lifeAt(S, id, day, a - 1); const tm = prev && prev.place && prev.place !== p.where ? travelMins(prev.place, p.where) : 0; if (tm && mm >= a - tm) return { place: null, desc: 'on the way to ' + shortOf(p.where), travel: true, state: 'travel', plan: p.id }; } }
  return null; }
function lifeState(desc) { return G.chat.asleep.test(desc || '') ? 'asleep' : G.chat.busy.test(desc || '') ? 'busy' : 'free'; } /* Presence owns what someone is doing (asleep / busy / travel / free); the activity words are data (G.chat.asleep, G.chat.busy); the phone and the map read where.state */
function planSpan(p) { const a = p.at ?? (G.cal.slots[p.slot] || [0])[0]; return [a, p.at != null ? a + G.cal.planStay : (G.cal.slots[p.slot] || [0, a + 240])[1]]; }
function placeMood(code, day, min) { /* what a place is like at this hour (a fact: the HERE screen and the writer's NOW line read it) */ const m0 = ((min % 1440) + 1440) % 1440, mm = m0 < 360 ? m0 + 1440 : m0; for (const [days, a, b, level, what] of ((G.placeMood || {})[code] || [])) { if (dayFits(days, day) && mm >= schedTime(a, day) && mm < schedTime(b, day)) return { level, what }; } return null; }
function lifeWeek(id) { /* her week in four parts of the day, from her day plan (main lines; the variety is each day's own) */
  const days = [['Weekdays', 6], ['Saturday', 11], ['Sunday', 12]], at = [['morning', 600], ['afternoon', 900], ['evening', 1170], ['night', 1380]];
  return days.map(([lab, d]) => [lab, at.map(([w, m]) => { const s = schedOf(id).find((x) => segFits(x, d, m)); return w + ': ' + (s ? s.desc : '—'); }).join(' · ')]); }
function dayTrail(S, id) { /* what her day has held so far (prompt: her own life, mentioned only if it comes up) */ const out = []; for (let m = 420; m < S.clock.min; m += 60) { const t = where(id, S.clock.day, m, S).desc || ''; if (!t || /asleep|on the way|heading home|walking|getting ready/.test(t)) continue; if (out[out.length - 1] !== t) out.push(t); } return out.slice(-4); }
function nextFindable(S, id) { const { day, min } = S.clock; for (let m = Math.ceil((min + 1) / 30) * 30; m < 1800; m += 30) { const w = where(id, day, m, S); if (w.place && !homeShut(S, w.place, [])) return { at: m, place: w.place }; } return null; }
function occupants(S, code, o = {}) { /* who would be at a place: met women, then everyone else with a day plan (side cast, props), all from where; never a child or an antagonist. known: met or seen on the page; a stranger has a G.meetAs label */
  const day = o.day ?? S.clock.day, min = o.min ?? S.clock.min, out = [];
  if (!code || !G.places[code]) return out;
  for (const id of G.romance) { if (!S.rel[id] || !S.rel[id].met) continue; const w = where(id, day, min, S); if (w.place === code) out.push({ id, desc: w.desc, woman: true, known: true }); }
  for (const id of lifeIds()) { if (G.romance.includes(id) || out.some((x) => x.id === id)) continue;
    if (G.props[id]) { const w = where(id, day, min, S); if (w.place === code) out.push({ id, desc: w.desc, prop: true, known: true }); continue; }
    const c = G.chars[id]; if (!c || c.role === 'minor' || c.role === 'antagonist') continue;
    const w = where(id, day, min, S); if (w.place !== code) continue; const known = knownSide(S, id); out.push({ id, desc: w.desc, known, ...(known ? {} : { stranger: G.meetAs[id] || null }) }); }
  return out; }
function reachable(S) { /* where each met woman is now, or when and where she can next be found today (a woman off the map is text-only until then) */
  const { day, min } = S.clock; return G.romance.filter((id) => S.rel[id].met).map((id) => { const w = where(id, day, min, S); const shut = w.place && !!spotDoor(S, w.place).home; /* the Places door decides */ const place = shut ? null : w.place; return { id, desc: shut ? 'at home (Yash does not know where she lives)' : w.desc, place, home: shut, next: place ? null : nextFindable(S, id) }; }); /* her own home stays hers until she brings him or a plan names it */
}
function occupiedByMinor(S, place) { const p = G.places[place]; if (!p || !p.household) return false; return keys(G.chars).some((id) => G.chars[id].role === 'minor' && G.chars[id].household === p.household && !/school/.test(where(id, S.clock.day, S.clock.min, S).desc || '')); } /* from the children's day plans; minorNear still treats a household as never a place for intimacy */

