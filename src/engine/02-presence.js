/* ---------- presence & availability (CA-03, WP-01, CH-04) ---------- */
function placeOpen(code, day, min) { const p = G.places[code]; if (!p) return false; if (p.onDays && !p.onDays.includes(day)) return false; if (p.closedFrom != null && day >= p.closedFrom) return false; if (p.closedOn && p.closedOn.includes(day)) return false; /* r3.0.1: closed on given days (Tamayura after the fire) */ if (p.closedDow != null && dow(day) === p.closedDow) return false; if (p.weekdaysOnly && !isWeekday(day)) return false; if (p.hours) { const m = min % 1440; const end = (p.hoursLate && (dow(day) === 5 || dow(day) === 6)) ? p.hoursLate : p.hours[1]; const mm = (m < 360 ? m + 1440 : m); return mm >= p.hours[0] && mm < end; } return true; }
function closeAt(code, day) { const p = G.places[code]; if (!p || !p.hours) return null; return p.hoursLate && (dow(day) === 5 || dow(day) === 6) ? p.hoursLate : p.hours[1]; } /* r2.1.5b: closing minute (past midnight as 1440+) */
/* ---------- r2.9 Presence (ARCHITECTURE-WORLD §2.1): one schedule per person, one query. Every "who is where" in the game reads where() or occupants(). ---------- */
let SCHED = null;
function schedTime(v, day) { if (typeof v === 'number') return v; const hm = /^(\d\d):(\d\d)$/.exec(String(v)); if (hm) { const t = +hm[1] * 60 + +hm[2]; return t < 360 ? t + 1440 : t; } /* r2.11: 'HH:MM' (before 06:00 = that night; '24:30' = 00:30, '30:00' = 06:00 next morning) */ const m = /^(open|close):([A-Z0-9-]+)([+-]\d+)?$/.exec(String(v)); if (!m) return 0; const p = G.places[m[2]] || {}; const t = m[1] === 'open' ? (p.hours || [0])[0] : (closeAt(m[2], day) ?? 1800); return t + (+m[3] || 0); }
function buildSched() { /* r2.11 Living World: one person-keyed day plan each. G.life (the six women, the children, anyone given a full day) wins; otherwise G.routine (the side cast's lines). Gaps fall to G.lifeBase in lifeAt (asleep / off the map). Segment {days, from, to, place, desc, o, src} */
  const out = {}; const add = (id, seg) => (out[id] = out[id] || []).push(seg); const L = G.life || {};
  for (const [id, R] of Object.entries(G.lifeDated || {})) for (const [on, a, b, place, desc, o] of R) add(id, { days: null, on, from: a, to: b, place: place || null, desc, o: o || {}, src: 'dated', id }); /* r3.0.1: dated days first (the first fitting line wins) */
  for (const [id, R] of Object.entries(L)) for (const [days, a, b, place, desc, o] of R) add(id, { days: days || null, from: a, to: b, place: place || null, desc, o: o || {}, src: 'life', id });
  for (const [id, R] of Object.entries(G.routine || {})) if ((G.chars[id] || G.props[id]) && !L[id]) for (const [days, a, b, place, desc] of R) add(id, { days: days || null, from: a, to: b, desc, place: place || null, o: {}, src: 'regular', id });
  return out; }
function schedOf(id) { if (!SCHED) SCHED = buildSched(); return SCHED[id] || []; }
function lifeIds() { if (!SCHED) SCHED = buildSched(); return [...new Set([...keys(SCHED), ...keys(G.lifeBase || {})])]; }
function inBreak(id, day) { const b = G.cal.summerBreak; return !!(b && day >= b.from && (b.who || []).includes(id)); } /* r3.0.1: the summer break: no classes for students (their weekdays run like holidays) */
function offDay(id, day) { return isHoliday(day) || inBreak(id, day); }
function dayFits(days, day, id) { if (!days) return true; if (days === 'wk') return isWeekday(day) && !offDay(id, day); if (days === 'we') return !(isWeekday(day) && !offDay(id, day)); if (days === 'hol') return offDay(id, day); return days.includes(dow(day)); }
function fxOK(S, fx) { return !fx || (!!S && fx[1].includes(S.flags['fx:' + fx[0]])); } /* r3.0.1: a dated line that holds only for a page-fixed outcome */
function segFits(s, day, mm) { return (!s.on || (day >= s.on[0] && day <= s.on[1])) && dayFits(s.days, day, s.id) && !(s.o.term && offDay(s.id, day)) && mm >= schedTime(s.from, day) && mm < schedTime(s.to, day); } /* term: a class or work line, skipped on a public holiday */
function pickAlt(S, id, day, s) { /* the day's variety: one choice per person, date and hour, from the save's seed (undo and reload give the same day) */
  const alts = s.o.alt; if (!alts || !alts.length) return { place: s.place, desc: s.desc };
  const opts = [[s.place, s.desc, s.o.w ?? 1], ...alts]; const tot = opts.reduce((a, x) => a + (x[2] ?? 1), 0); let r = ((hash(((S && S.seed) || '0') + '|' + id + '|' + day + '|' + s.from) % 10000) / 10000) * tot;
  for (const x of opts) { r -= (x[2] ?? 1); if (r < 0) return { place: x[0] || null, desc: x[1] }; } return { place: s.place, desc: s.desc }; }
function datedAt(S, id, day, mm) { for (const s of schedOf(id)) if (s.src === 'dated' && segFits(s, day, mm) && fxOK(S, s.o.fx)) return { place: s.place, desc: s.desc, start: schedTime(s.from, day), end: schedTime(s.to, day), dated: true }; return null; }
function lifeAt(S, id, day, mm, noSocial) { /* the plain answer at a minute of the day (06:00–30:00 frame): an outing from the week's social plan, else the first fitting line (its seeded variety; a closed place falls back to the main line), else the person's base (asleep / off the map) */
  const dt = datedAt(S, id, day, mm); if (dt) return dt; /* r3.0.1: a dated day wins over outings and the ordinary day */
  if (!noSocial) { const so = socialAt(S, id, day, mm); if (so) return so; }
  const min = mm % 1440;
  for (const s of schedOf(id)) { if (s.src === 'dated' || !segFits(s, day, mm)) continue;
    if (s.src === 'regular' && s.place && !placeOpen(s.place, day, min)) continue;
    let p = pickAlt(S, id, day, s); if (p.place && p.place !== s.place && !placeOpen(p.place, day, min)) p = { place: s.place, desc: s.desc };
    return { place: p.place, desc: p.desc, start: schedTime(s.from, day), end: schedTime(s.to, day), free: !!s.o.free, with: s.o.with || null, staff: !!s.o.staff }; }
  const base = (G.lifeBase || {})[id]; if (base) { const sa = schedTime(base[0], day), sb = schedTime(base[1], day); const asleep = sa > sb ? (mm >= sa || mm < sb) : (mm >= sa && mm < sb); return { place: null, desc: asleep ? 'asleep' : base[2], free: !asleep, base: true }; }
  return null; }
function areaLeg(a, b) { /* r2.11: the one travel rule between two areas (route() adds fares, taxis and last trains for Yash; travelMins() uses it for everyone else) */
  const A = WD().areas; const leg = (x) => (A[x] || { mins: 40, yen: 310 }); const near = (x) => x === 'hongo' || (A[x] && A[x].walk);
  if (a === b || (near(a) && near(b))) return { mins: a === b ? 8 : 15, yen: 0, walk: true };
  return { mins: near(a) ? leg(b).mins : near(b) ? leg(a).mins : Math.max(leg(a).mins, leg(b).mins) + 15, yen: near(a) ? leg(b).yen : near(b) ? leg(a).yen : Math.max(leg(a).yen, leg(b).yen) + 40 }; }
function travelMins(from, code) { if (!from || !code || from === code) return 0; const pa = pinOf(code), pb = pinOf(from); if (pa && pb && pa.key === pb.key) return pa.inner || 2; return areaLeg(placeArea(from), placeArea(code)).mins; }
function shortOf(code) { const p = G.places[code] || {}; return p.short || (p.name || code).replace(/\s*\(.*\)$/, ''); }
function where(id, day, min, S, o = {}) { /* {place, desc} for anyone; place null when nowhere Yash could walk in (asleep, at work off the map, travelling). r2.11: the week's outings, the day's variety, and travel between places ("on the way to …"). r2.12.1: a plan with Yash comes first (o.noPlans: her own day without plans, for planCheck) */
  const m0 = ((min % 1440) + 1440) % 1440, mm = m0 < 360 ? m0 + 1440 : m0;
  if (S && !o.noPlans && !o.noScene && S.scene && S.scene.open && S.scene.kind === 'scene' && !S.lab && day === S.clock.day && m0 === S.clock.min && (S.scene.here || []).includes(id)) return { place: S.scene.place, desc: 'with Yash', state: 'busy', scene: true }; /* r2.13.0: the scene's cast is where the scene is, right now (roster rule); her own day resumes after it */
  if (S && !o.noPlans) { const pw = planWhere(S, id, day, mm); if (pw) return pw; }
  if (G.lifeUntil[id] && day >= G.lifeUntil[id] && !G.romance.includes(id) && !datedAt(S, id, day, mm)) return { desc: '', place: null }; /* r3.0.1: a dated day still places him (Tora-san in hospital) */
  const r = lifeAt(S, id, day, mm); if (!r) return { desc: G.romance.includes(id) ? 'busy' : '', place: null, state: G.romance.includes(id) ? 'busy' : 'free' };
  if (r.place && r.start != null && r.start > 360 && mm < r.start + 60) { const prev = lifeAt(S, id, day, r.start - 1); if (prev && prev.place && prev.place !== r.place && mm < r.start + travelMins(prev.place, r.place)) return { place: null, desc: 'on the way to ' + shortOf(r.place), travel: true, state: 'travel', to: r.place, from: prev.place }; }
  return { place: r.place, desc: r.desc, state: lifeState(r.desc), ...(r.with ? { with: r.with } : {}), ...(r.free ? { free: true } : {}) }; }
function planFrame(p) { const [a, e] = planSpan(p); const f = (x) => (x < 360 ? x + 1440 : x); return [f(a), f(a) + (e - a)]; } /* a plan's window in the 06:00–30:00 frame */
function plansOf(S, id, day) { return (S.plans || []).filter((p) => p.day === day && p.where && G.places[p.where] && (p.who === id || (p.also || []).includes(id))); }
function planWhere(S, id, day, mm) { /* r2.12.1 (Presence): inside a plan's window she is at its place; before it she is on the way for her own travel time */
  for (const p of plansOf(S, id, day)) { const [a, e] = planFrame(p);
    if (mm >= a && mm < e) return { place: p.where, desc: (p.what || 'meeting Yash') + ' (plan)', state: 'busy', plan: p.id };
    if (mm < a && mm >= a - 120) { const prev = lifeAt(S, id, day, a - 1); const tm = prev && prev.place && prev.place !== p.where ? travelMins(prev.place, p.where) : 0; if (tm && mm >= a - tm) return { place: null, desc: 'on the way to ' + shortOf(p.where), travel: true, state: 'travel', plan: p.id }; } }
  return null; }
function lifeState(desc) { return G.chat.asleep.test(desc || '') ? 'asleep' : G.chat.busy.test(desc || '') ? 'busy' : 'free'; } /* r2.12.0: Presence owns what someone is doing (asleep / busy / travel / free); the activity words are data (G.chat.asleep, G.chat.busy); the phone and the map read where().state */
/* ---------- r2.11 the week's outings: who meets whom, when and where, planned once a week from their bonds and free time; stored in the save (S.social, additive), read only by where(). It moves no number: bonds, tension and firsts change only on the page (PE-01, PE-05) ---------- */
function weekOf(day) { return Math.floor((day + (dow(1) + 6) % 7 - 1) / 7); } /* Monday-start weeks */
function planSpan(p) { const a = p.at ?? (G.cal.slots[p.slot] || [0])[0]; return [a, p.at != null ? a + 150 : (G.cal.slots[p.slot] || [0, a + 240])[1]]; }
function socialItems(S) { const items = (S && S.social && S.social.items) || []; if (!items.length) return items; return items.filter((it) => !(S.plans || []).some((p) => p.day === it.day && [p.who, ...(p.also || [])].some((w) => it.who.includes(w)) && planSpan(p)[0] < it.to && it.from < planSpan(p)[1])); } /* a plan with Yash wins: that outing is off */
function socialAt(S, id, day, mm) { for (const it of socialItems(S)) { if (it.day !== day || !it.who.includes(id) || mm < it.from || mm >= it.to) continue; const other = it.who.filter((x) => x !== id); return { place: it.place, desc: it.act + ' with ' + other.map(firstName).join(' and '), start: it.from, end: it.to, with: other[0], outing: true }; } return null; }
function freeAt(S, id, day, mm) { const r = lifeAt(S, id, day, mm, true); return !!(r && r.free); }
function socialPairs(S) { const out = []; const W = G.romance; const rate = (n, k) => { const r = G.socialRate[n] || 0; return Math.floor(r) + ((hash(S.seed + '|rate|' + k + '|' + weekOf(S.clock.day)) % 100) < (r % 1) * 100 ? 1 : 0); };
  const pinned = (list) => list.filter((p) => G.places[p] && pinOf(p) && !(G.places[p] || {}).household);
  for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) { const a = W[i], b = W[j]; const k = S.bond[a + '|' + b] != null ? a + '|' + b : b + '|' + a; const bd = S.bond[k] || 0, px = (S.pairX || {})[k] || 0; if (bd < 2 || px > 1) continue;
    const la = G.likes[a] || [], lb = G.likes[b] || []; const shared = la.filter((p) => lb.includes(p)); out.push({ key: k, who: [a, b], n: Math.max(0, rate(bd, k) - ((G.together || {})[k] || (G.together || {})[b + '|' + a] || 0)), places: pinned(shared.length ? shared : [...la.slice(0, 2), ...lb.slice(0, 2)]) }); }
  for (const [w, T] of Object.entries(G.ties || {})) for (const [f, close, places] of T) { if (G.lifeUntil[f] && S.clock.day >= G.lifeUntil[f]) continue; const k = w + '|' + f; out.push({ key: k, who: [w, f], n: rate(close, k), places: pinned(places) }); }
  return out.filter((p) => p.n > 0 && p.places.length); }
function socialWeek(S) { /* plan the rest of this week once; the same seed always gives the same week */
  if (!S || S.lab) return; const wk = weekOf(S.clock.day); if (S.social && S.social.wk === wk) return; const items = [];
  const d0 = Math.max(S.clock.day, wk * 7 - 1), d1 = Math.min(wk * 7 + 5, lastDay(S) || 999); const shim = { seed: S.seed };
  const taken = (id, day, a, b) => items.some((it) => it.day === day && it.who.includes(id) && a < it.to + 60 && it.from - 60 < b);
  const storyDay = (who, day) => (G.events || []).some((e) => e.from === day && e.to === day && (e.who || []).some((w) => who.includes(w)));
  for (const pr of socialPairs(S)) { let n = pr.n; const days = []; for (let d = d0; d <= d1; d++) days.push(d); days.sort((x, y) => hash(S.seed + pr.key + x) - hash(S.seed + pr.key + y));
    for (const day of days) { if (n <= 0) break; if (storyDay(pr.who, day)) continue; if (day === S.clock.day && S.clock.min > 1200) continue;
      const wins = []; let st = null; const lo = day === S.clock.day ? Math.max(420, Math.ceil((S.clock.min + 60) / 30) * 30) : 420;
      for (let mm = lo; mm <= 1440; mm += 30) { const ok = mm < 1440 && pr.who.every((id) => freeAt(shim, id, day, mm) && freeAt(shim, id, day, mm + 29)) && !pr.who.some((id) => taken(id, day, mm, mm + 30)); if (ok && st == null) st = mm; if (!ok && st != null) { if (mm - st >= 90) wins.push([st, mm]); st = null; } }
      if (!wins.length) continue; const w = wins[hash(S.seed + pr.key + day + 'w') % wins.length]; const len = Math.min(w[1] - w[0], 90 + 30 * (hash(S.seed + pr.key + day + 'l') % 3)); const slack = Math.floor((w[1] - w[0] - len) / 30); const from = w[0] + 30 * (slack ? hash(S.seed + pr.key + day + 's') % (slack + 1) : 0), to = from + len;
      const order = pr.places.slice().sort((x, y) => hash(S.seed + pr.key + day + x) - hash(S.seed + pr.key + day + y)); const place = order.find((p) => placeOpen(p, day, from % 1440) && placeOpen(p, day, (to - 1) % 1440));
      if (!place) continue; items.push({ who: pr.who.slice(), day, from, to, place, act: (G.outingActs || {})[place] || 'out' }); n--; } }
  S.social = { wk, items: items.sort((a, b) => a.day - b.day || a.from - b.from) }; }
function placeMood(code, day, min) { /* r2.11: what a place is like at this hour (a fact: the HERE screen and the writer's NOW line read it) */ const m0 = ((min % 1440) + 1440) % 1440, mm = m0 < 360 ? m0 + 1440 : m0; for (const [days, a, b, level, what] of ((G.placeMood || {})[code] || [])) { if (dayFits(days, day) && mm >= schedTime(a, day) && mm < schedTime(b, day)) return { level, what }; } return null; }
function lifeWeek(id) { /* her week in four parts of the day, from her day plan (main lines; the variety is each day's own) */
  const days = [['Weekdays', 6], ['Saturday', 11], ['Sunday', 12]], at = [['morning', 600], ['afternoon', 900], ['evening', 1170], ['night', 1380]];
  return days.map(([lab, d]) => [lab, at.map(([w, m]) => { const s = schedOf(id).find((x) => segFits(x, d, m)); return w + ': ' + (s ? s.desc : '—'); }).join(' · ')]); }
function dayTrail(S, id) { /* what her day has held so far (prompt: her own life, mentioned only if it comes up) */ const out = []; for (let m = 420; m < S.clock.min; m += 60) { const t = where(id, S.clock.day, m, S).desc || ''; if (!t || /asleep|on the way|heading home|walking|getting ready/.test(t)) continue; if (out[out.length - 1] !== t) out.push(t); } return out.slice(-4); }
function nextFindable(S, id) { const { day, min } = S.clock; for (let m = Math.ceil((min + 1) / 30) * 30; m < 1800; m += 30) { const w = where(id, day, m, S); if (w.place && !homeShut(S, w.place, [])) return { at: m, place: w.place }; } return null; }
function lifeCheck() { /* build-time: every day plan covers the whole day on every weekday and a holiday; places exist and are open for their main line (staff lines excepted); children and antagonists are never on the map; outings point at real places and people */
  const errs = []; const hol = keys(G.cal.holidays).map(Number).find((d) => dow(d) >= 1 && dow(d) <= 5); const days = [6, 7, 8, 9, 10, 11, 12, ...(hol ? [hol] : [])];
  for (const [id, R] of Object.entries(G.life || {})) { const c = G.chars[id]; if (!c) { errs.push('life for an unknown person ' + id); continue; }
    for (const [, a, b, place, desc, o] of R) { if (!(schedTime(a, 6) < schedTime(b, 6))) errs.push('life line ends before it starts ' + id + ' ' + a); if (place && !G.places[place]) errs.push('life place unknown ' + id + ' ' + place); if (!desc) errs.push('life line without words ' + id); if ((c.role === 'minor' || c.role === 'antagonist') && (place || ((o || {}).alt || []).some((x) => x[0]))) errs.push('a child or antagonist on the map ' + id); for (const x of ((o || {}).alt || [])) if (x[0] && !G.places[x[0]]) errs.push('life alternative place unknown ' + id + ' ' + x[0]); }
    for (const d of days) for (let mm = 360; mm < 1800; mm += 30) { const s = schedOf(id).find((x) => segFits(x, d, mm)); if (!s) { errs.push('life gap ' + id + ' day ' + d + ' ' + hm24(mm % 1440)); break; } if (s.place && !s.o.staff && !placeOpen(s.place, d, mm % 1440)) { errs.push('life place closed ' + id + ' ' + s.place + ' day ' + d + ' ' + hm24(mm % 1440)); break; } } }
  for (const [id, b] of Object.entries(G.lifeBase || {})) if (!G.chars[id] && !G.props[id]) errs.push('base for an unknown person ' + id); else if (b.length !== 3) errs.push('base needs sleep from, sleep to and words ' + id);
  for (const [w, T] of Object.entries(G.ties || {})) for (const [f, , places] of T) { if (!G.chars[f] || !G.romance.includes(w)) errs.push('tie names someone unknown ' + w + '|' + f); for (const p of places) if (!G.places[p]) errs.push('tie place unknown ' + p); }
  for (const [w, L] of Object.entries(G.likes || {})) for (const p of L) if (!G.places[p]) errs.push('liked place unknown ' + w + ' ' + p);
  for (const [code, M] of Object.entries(G.placeMood || {})) { if (!G.places[code]) errs.push('mood for an unknown place ' + code); for (const [, a, b] of M) if (!(schedTime(a, 6) < schedTime(b, 6))) errs.push('mood line ends before it starts ' + code + ' ' + a); }
  return errs; }
function occupants(S, code, o = {}) { /* who would be at a place: met women, then everyone else with a day plan (side cast, props), all from where(); never a child or an antagonist. known: met or seen on the page; a stranger has a G.meetAs label */
  const day = o.day ?? S.clock.day, min = o.min ?? S.clock.min, out = [];
  if (!code || !G.places[code]) return out;
  for (const id of G.romance) { if (!S.rel[id] || !S.rel[id].met) continue; const w = where(id, day, min, S); if (w.place === code) out.push({ id, desc: w.desc, woman: true, known: true }); }
  for (const id of lifeIds()) { if (G.romance.includes(id) || out.some((x) => x.id === id)) continue;
    if (G.props[id]) { const w = where(id, day, min, S); if (w.place === code) out.push({ id, desc: w.desc, prop: true, known: true }); continue; }
    const c = G.chars[id]; if (!c || c.role === 'minor' || c.role === 'antagonist') continue;
    const w = where(id, day, min, S); if (w.place !== code) continue; const known = knownSide(S, id); out.push({ id, desc: w.desc, known, ...(known ? {} : { stranger: G.meetAs[id] || null }) }); }
  return out; }
function reachable(S) { /* r2.11: where each met woman is now, or when and where she can next be found today (a woman off the map is text-only until then) */
  const { day, min } = S.clock; return G.romance.filter((id) => S.rel[id].met).map((id) => { const w = where(id, day, min, S); const shut = w.place && !!spotDoor(S, w.place).home; /* r2.12.0: the Places door decides (one owner) */ const place = shut ? null : w.place; return { id, desc: shut ? 'at home (Yash does not know where she lives)' : w.desc, place, home: shut, next: place ? null : nextFindable(S, id) }; }); /* r2.2.3: her own home stays hers until she brings him or a plan names it */
}
function occupiedByMinor(S, place) { const p = G.places[place]; if (!p || !p.household) return false; return keys(G.chars).some((id) => G.chars[id].role === 'minor' && G.chars[id].household === p.household && !/school/.test(where(id, S.clock.day, S.clock.min, S).desc || '')); } /* r2.11: from the children's day plans; minorNear still treats a household as never a place for intimacy */

