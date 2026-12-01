/* HEAT INDEX engine (pure logic, no DOM). Rule IDs refer to CANON-INDEX.md. */
const E = (() => {
const G = GAME;
const clone = (o) => JSON.parse(JSON.stringify(o));
const keys = Object.keys;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- seeded variation (baseline §6) ---------- */
function hash(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return h >>> 0; }
const rr = (S, key) => hash(S.seed + '|' + key) / 4294967296;

/* ---------- calendar (CA-01) ---------- */
const MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], DOW = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function dateOf(day) { const [y, m, d] = G.cal.start; return new Date(Date.UTC(y, m, d + day - 1)); }
const dow = (day) => dateOf(day).getUTCDay();
function fmtDate(day) { const d = dateOf(day); return `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; }
function arcOf(day) { const a = G.cal.arcs.find((x) => day >= x.from && day <= x.to); return a ? a.id : 'B'; }
function slotOf(min) { const m = min % 1800; for (const k of G.cal.slotOrder) { const [a, b] = G.cal.slots[k]; if (m >= a && m < b) return k; } return min < 360 ? 'N' : 'N'; }
function hhmm(min) { const m = ((min % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; }
function hm24(min) { const m = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
function parseClock(s, cur) { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); if (!m) return null; let v = (+m[1]) * 60 + (+m[2]); while (v < cur - 120) v += 1440; return v; }
const isHoliday = (day) => !!G.cal.holidays[day];
const isWeekday = (day) => { const d = dow(day); return d >= 1 && d <= 5 && !isHoliday(day); };
function ageOn(id, day) { const c = G.chars[id]; if (!c.born) return c.age; const [mm, dd] = c.born.split('-').map(Number); const t = dateOf(day).getTime(), t0 = dateOf(1).getTime(); let a = c.age; for (const y of [2026, 2027]) { const b = Date.UTC(y, mm - 1, dd); if (b > t0 && b <= t) a++; } return a; }

/* ---------- fresh state (SV-07) ---------- */
function fresh(slot, set) {
  const rel = {}; G.romance.forEach((id) => { rel[id] = { met: false, T: 0, D: 0, R: 0, X: 0, tier: 0, fear: 'untouched', stance: 'S0', prot: 'none', cover: 0, lastSeen: null, tbArc: null, gestureScene: -9, focusDay: -99, interlude: false, status: 'unmet' }; });
  const rap = {}; G.allies.forEach((id) => { rap[id] = 0; });
  const bond = {}, pairX = {}; keys(G.pairs).forEach((k) => { bond[k] = G.pairs[k][0]; pairX[k] = G.pairs[k][2]; });
  return { v: 1, appv: APPV, game: G.id, slot: slot || 1, seed: String(Date.now() % 1e9) + Math.floor(Math.random() * 1e6),
    clock: { day: 1, min: 420 }, arc: 'A', pace: 'day',
    scene: { n: 0, turn: 0, kind: 'hub', place: 'PL-TRAIN', here: [], heat: 0, held: false, card: null, startMin: 420, forks: 0, decisions: 0, letRun: false, firsts: [], closed: {}, will: {}, pushes: {}, violence: false, event: null, frame: null, moved: {}, moves: [], stars: [], qsteps: [], acts: [], open: false, lastSlot: false, easy: 0, qn: 0, fit: {}, willAt: {}, refused: [], risk: {}, ics: [], icPk: false, state: '' },
    today: { day: 1, played: [], gain: {}, drinks: {}, mystery: false, mode: null, late: false, notes: [] },
    rel, rap, bond, pairX, earned: [],
    yash: { energy: 5, lastArea: null, standing: 3, purse: G.cal.income, exposure: 0, apt: { heart: 1, wit: 1, hands: 1, nerve: 1 }, knack: null, ticks: {}, practiced: {}, lateStreak: 0, studyDay: -99, cashShifts: 0, shiftDays: [], course: { n: 0, last: null, slip: null, review: null } },
    plans: [], doors: {}, bounds: {}, keys: {}, ledger: [], last3: [], mem: [], chronicle: [], arcSummary: {}, knows: { 'survival-folder': ['raghav'] }, aware: {}, growth: {}, planLog: [], clues: [],
    props: { dabba: G.dabba, folder: 'Raghav\'s survival folder (phone): orientation help' }, flags: {}, quests: {},
    fixed: { done: [] }, eventsDone: [], interludeQueue: [], msgs: [], tone: [], fresh: [], textureUsed: [], usage: { calls: 0, retries: 0, refused: 0, inTok: 0, outTok: 0, byKind: {} },
    flow: 'menu', pending: null, chats: {}, week: null, worldQueue: [], focusLog: {}, mapOn: false, set: Object.assign({ voice: '2p', dial: 'Full', burn: 'Standard', writer: 'balanced', packs: 'off', numbers: false, deltas: true, text: 'M', read: 'vn', sound: false, stage: true, motion: true, cg: true }, set || {}),
    log: [], meta: { saveNo: 0, device: '', created: Date.now(), chunks: [] } };
}
const EXACT = new Set(['props', 'knows']); /* r2.2.5 (Codex SV-03): lists of things Yash has or knows are taken as saved; a dropped folder is not handed back by the defaults */
function merge(base, saved) {
  if (Array.isArray(base) || base === null || typeof base !== 'object') return saved === undefined ? base : saved;
  const out = Object.assign({}, saved || {}); for (const k of keys(base)) if (saved && EXACT.has(k) && saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k])) out[k] = saved[k]; else out[k] = (saved && k in saved) ? (typeof base[k] === 'object' && base[k] && !Array.isArray(base[k]) && saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k]) ? merge(base[k], saved[k]) : saved[k]) : clone(base[k]);
  return out;
}
function load(saved) { const f = fresh(saved && saved.slot, saved && saved.set); const s = merge(f, saved); s.seed = saved.seed || f.seed; s.set.dial = 'Full'; s.set.read = 'vn'; liveMenu(s); const out = repairSave(s); bondInit(out); return out; }
function liveMenu(s) { if (s.flow !== 'closed' || s.mapOn) return; const last = [...(s.log || [])].reverse().find((x) => ['scene', 'hub', 'status', 'interlude', 'montage'].includes(x.kind)); if (last && (last.kind === 'hub' || (last.kind === 'scene' && s.scene && s.scene.open)) && last.menu && ((last.menu.opts || []).length || (last.menu.extra || []).length)) s.flow = 'menu'; } /* r2.2.6 (Codex D-N1): a save from r2.2.3 or earlier with live choices and a stale 'closed' flow opens on those choices */ // r2.0.11: VN only, a choice every turn (old Key moments / Story mode / scroll saves open this way)
function snapshot(S) { const o = Object.assign({}, S); delete o.log; delete o.set; delete o.meta; return clone(o); }
function restore(S, snap) { const keep = { log: S.log, set: S.set, meta: S.meta }; for (const k of keys(S)) delete S[k]; Object.assign(S, merge(fresh(snap.slot, keep.set), clone(snap)), keep); if (!('aware' in snap)) { delete S.flags.awareSeeded; seedAware(S); } } /* r2.2.1 (Codex N-03): the same migration as a load, so knowledge seeded from older memories survives a rewind */ /* r2.2: an undo point from an older release gets this release's defaults, as a load does (Codex r2.2 obstacle 5) */
/* ---------- undo points as differences (r2.2.4: A-24, ST-6/PERF-4) ----------
   An undo point is the whole rewind copy only for the newest point; every older point keeps what differs from the next newer one (snapD).
   On a device or in the cloud the newest point is kept as what differs from the saved state (snapS). A rewind rebuilds the copy it needs. */
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const kindOf = (v) => (Array.isArray(v) ? 'a' : v !== null && typeof v === 'object' ? 'o' : 'p');
function delta(a, b) { /* the patch that turns b into a (a is a JSON-clean copy); undefined when they are equal */
  if (a === b) return undefined; const ta = kindOf(a), tb = kindOf(b);
  if (ta === 'p' || ta !== tb) return { v: a };
  if (ta === 'o') { let o = null, x = null; for (const k in a) { if (!own(a, k) || a[k] === undefined) continue; const d = own(b, k) && b[k] !== undefined ? delta(a[k], b[k]) : { v: a[k] }; if (d !== undefined) (o || (o = {}))[k] = d; } for (const k in b) if (own(b, k) && b[k] !== undefined && !(own(a, k) && a[k] !== undefined)) (x || (x = [])).push(k); if (!o && !x) return undefined; const p = {}; if (o) p.o = o; if (x) p.x = x; return p; }
  let i = null, c = 0; const n = Math.min(a.length, b.length); for (let j = 0; j < n; j++) { const d = delta(a[j], b[j]); if (d !== undefined) { (i || (i = {}))[j] = d; c++; } }
  if (c > 4 && c * 2 > a.length) return { v: a }; /* a shifted list (capped chats): the whole list is smaller */
  for (let j = n; j < a.length; j++) (i || (i = {}))[j] = { v: a[j] }; if (!i && a.length === b.length) return undefined; const p = { n: a.length }; if (i) p.i = i; return p;
}
function applyP(t, p) { if (own(p, 'v')) { const v = p.v; return v !== null && typeof v === 'object' ? clone(v) : v; }
  if (own(p, 'n')) { if (!Array.isArray(t)) t = []; if (p.i) for (const j of keys(p.i)) t[+j] = applyP(t[+j], p.i[j]); t.length = p.n; return t; }
  if (kindOf(t) !== 'o') t = {}; if (p.x) for (const k of p.x) delete t[k]; if (p.o) for (const k of keys(p.o)) t[k] = applyP(t[k], p.o[k]); return t; }
function patchOf(b, p) { return p ? applyP(clone(b), p) : clone(b); }
function snapView(S) { const o = Object.assign({}, S); delete o.log; delete o.set; delete o.meta; return o; } /* the rewind copy's shape without copying: for reading only */
const hasUndo = (e) => !!(e && (e.snap || e.snapD));
const UNDO_KEEP = 12, UNDO_BUDGET = 1.2e6;
function undoPoints(S) { const out = []; (S.log || []).forEach((e, i) => { if (hasUndo(e)) out.push(i); }); return out; }
function undoAt(S, i) { /* the whole rewind copy of the undo point at log index i, rebuilt from the newest point */
  const L = S.log; if (!hasUndo(L[i])) return null; let full = null;
  for (let k = L.length - 1; k >= i; k--) { const e = L[k]; if (e.snap) full = e.snap; else if (e.snapD) { if (!full) return null; full = patchOf(full, e.snapD); } }
  return full;
}
function packUndo(S) { /* idempotent: newest point whole, older ones as differences; at most 12, and past 3 only within the size budget. Returns how many are kept. */
  const L = S.log || [], pts = []; for (let i = L.length - 1; i >= 0; i--) if (hasUndo(L[i])) pts.push(i); if (!pts.length) return 0;
  let k0 = 0; while (k0 < pts.length && !L[pts[k0]].snap) { delete L[pts[k0]].snapD; k0++; } /* a difference with nothing newer to rebuild from is no undo point */
  if (k0 >= pts.length) return 0;
  let oldWhole = -1; for (let k = pts.length - 1; k > k0; k--) if (L[pts[k]].snap) { oldWhole = k; break; }
  let full = L[pts[k0]].snap, n = 1, size = 0;
  for (let k = k0 + 1; k < pts.length; k++) { const e = L[pts[k]];
    if (n >= UNDO_KEEP || (n >= 3 && size > UNDO_BUDGET)) { delete e.snap; delete e.snapD; continue; }
    if (e.snap) { const whole = e.snap; e.snapD = delta(whole, full) || {}; delete e.snap; full = k < oldWhole ? whole : null; }
    else if (k < oldWhole) full = full ? patchOf(full, e.snapD) : null;
    n++; size += JSON.stringify(e.snapD).length; }
  return n;
}
function unpackUndo(S) { /* after reading a save: the newest point is rebuilt from the state it was saved beside */
  for (const e of S.log || []) if (e && e.snapS) { if (!e.snap) e.snap = patchOf(snapView(S), e.snapS); delete e.snapS; }
  packUndo(S); return S;
}
function undoForSave(S) { /* the undo points for a device or cloud copy: [log index, difference] pairs; the newest against the state saved beside it */
  packUndo(S); const view = snapView(S), out = []; (S.log || []).forEach((e, i) => { if (e.snap) out.push([i, 'S', delta(e.snap, view) || {}]); else if (e.snapD) out.push([i, 'D', e.snapD]); }); return out;
}
function inflateUndo(S) { /* a backup carries every undo point whole, so any release can rewind to it */
  const L = (S.log || []).map((e) => Object.assign({}, e)), T = Object.assign({}, S, { log: L }); const idx = undoPoints(S);
  for (const i of idx) { const f = undoAt(S, i); delete L[i].snapD; delete L[i].snapS; if (f) L[i].snap = f; } return T;
}

/* ---------- presence & availability (CA-03, WP-01, CH-04) ---------- */
function placeOpen(code, day, min) { const p = G.places[code]; if (!p) return false; if (p.onDays && !p.onDays.includes(day)) return false; if (p.closedFrom != null && day >= p.closedFrom) return false; if (p.closedDow != null && dow(day) === p.closedDow) return false; if (p.weekdaysOnly && !isWeekday(day)) return false; if (p.hours) { const m = min % 1440; const end = (p.hoursLate && (dow(day) === 5 || dow(day) === 6)) ? p.hoursLate : p.hours[1]; const mm = (m < 360 ? m + 1440 : m); return mm >= p.hours[0] && mm < end; } return true; }
function closeAt(code, day) { const p = G.places[code]; if (!p || !p.hours) return null; return p.hoursLate && (dow(day) === 5 || dow(day) === 6) ? p.hoursLate : p.hours[1]; } /* r2.1.5b: closing minute (past midnight as 1440+) */
/* ---------- r2.9 Presence (ARCHITECTURE-WORLD §2.1): one schedule per person, one query. Every "who is where" in the game reads where() or occupants(). ---------- */
let SCHED = null;
function schedTime(v, day) { if (typeof v === 'number') return v; const hm = /^(\d\d):(\d\d)$/.exec(String(v)); if (hm) { const t = +hm[1] * 60 + +hm[2]; return t < 360 ? t + 1440 : t; } /* r2.11: 'HH:MM' (before 06:00 = that night; '24:30' = 00:30, '30:00' = 06:00 next morning) */ const m = /^(open|close):([A-Z0-9-]+)([+-]\d+)?$/.exec(String(v)); if (!m) return 0; const p = G.places[m[2]] || {}; const t = m[1] === 'open' ? (p.hours || [0])[0] : (closeAt(m[2], day) ?? 1800); return t + (+m[3] || 0); }
function buildSched() { /* r2.11 Living World: one person-keyed day plan each. G.life (the six women, the children, anyone given a full day) wins; otherwise G.routine (the side cast's lines). Gaps fall to G.lifeBase in lifeAt (asleep / off the map). Segment {days, from, to, place, desc, o, src} */
  const out = {}; const add = (id, seg) => (out[id] = out[id] || []).push(seg); const L = G.life || {};
  for (const [id, R] of Object.entries(L)) for (const [days, a, b, place, desc, o] of R) add(id, { days: days || null, from: a, to: b, place: place || null, desc, o: o || {}, src: 'life' });
  for (const [id, R] of Object.entries(G.routine || {})) if ((G.chars[id] || G.props[id]) && !L[id]) for (const [days, a, b, place, desc] of R) add(id, { days: days || null, from: a, to: b, desc, place: place || null, o: {}, src: 'regular' });
  return out; }
function schedOf(id) { if (!SCHED) SCHED = buildSched(); return SCHED[id] || []; }
function lifeIds() { if (!SCHED) SCHED = buildSched(); return [...new Set([...keys(SCHED), ...keys(G.lifeBase || {})])]; }
function dayFits(days, day) { if (!days) return true; if (days === 'wk') return isWeekday(day) && !isHoliday(day); if (days === 'we') return !(isWeekday(day) && !isHoliday(day)); if (days === 'hol') return isHoliday(day); return days.includes(dow(day)); }
function segFits(s, day, mm) { return dayFits(s.days, day) && !(s.o.term && isHoliday(day)) && mm >= schedTime(s.from, day) && mm < schedTime(s.to, day); } /* term: a class or work line, skipped on a public holiday */
function pickAlt(S, id, day, s) { /* the day's variety: one choice per person, date and hour, from the save's seed (undo and reload give the same day) */
  const alts = s.o.alt; if (!alts || !alts.length) return { place: s.place, desc: s.desc };
  const opts = [[s.place, s.desc, s.o.w ?? 1], ...alts]; const tot = opts.reduce((a, x) => a + (x[2] ?? 1), 0); let r = ((hash(((S && S.seed) || '0') + '|' + id + '|' + day + '|' + s.from) % 10000) / 10000) * tot;
  for (const x of opts) { r -= (x[2] ?? 1); if (r < 0) return { place: x[0] || null, desc: x[1] }; } return { place: s.place, desc: s.desc }; }
function lifeAt(S, id, day, mm, noSocial) { /* the plain answer at a minute of the day (06:00–30:00 frame): an outing from the week's social plan, else the first fitting line (its seeded variety; a closed place falls back to the main line), else the person's base (asleep / off the map) */
  if (!noSocial) { const so = socialAt(S, id, day, mm); if (so) return so; }
  const min = mm % 1440;
  for (const s of schedOf(id)) { if (!segFits(s, day, mm)) continue;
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
function where(id, day, min, S) { /* {place, desc} for anyone; place null when nowhere Yash could walk in (asleep, at work off the map, travelling). r2.11: the week's outings, the day's variety, and travel between places ("on the way to …") */
  const m0 = ((min % 1440) + 1440) % 1440, mm = m0 < 360 ? m0 + 1440 : m0;
  if (G.lifeUntil[id] && day >= G.lifeUntil[id] && !G.romance.includes(id)) return { desc: '', place: null };
  const r = lifeAt(S, id, day, mm); if (!r) return { desc: G.romance.includes(id) ? 'busy' : '', place: null, state: G.romance.includes(id) ? 'busy' : 'free' };
  if (r.place && r.start != null && r.start > 360 && mm < r.start + 60) { const prev = lifeAt(S, id, day, r.start - 1); if (prev && prev.place && prev.place !== r.place && mm < r.start + travelMins(prev.place, r.place)) return { place: null, desc: 'on the way to ' + shortOf(r.place), travel: true, state: 'travel' }; }
  return { place: r.place, desc: r.desc, state: lifeState(r.desc), ...(r.with ? { with: r.with } : {}), ...(r.free ? { free: true } : {}) }; }
function lifeState(desc) { return G.chat.asleep.test(desc || '') ? 'asleep' : G.chat.busy.test(desc || '') ? 'busy' : 'free'; } /* r2.12.0: Presence owns what someone is doing (asleep / busy / travel / free); the activity words are data (G.chat.asleep, G.chat.busy); the phone and the map read where().state */
function whereIs(id, day, min, S) { return where(id, day, min, S); } /* kept for callers and tests; one implementation */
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
  const d0 = Math.max(S.clock.day, wk * 7 - 1), d1 = Math.min(wk * 7 + 5, G.cal.playableTo || 999); const shim = { seed: S.seed };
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
    if (bo) { /* r2.5.0 (owner): the ceiling is Bond, a number; the data locks (place, key, protection, interlude, stop signal, friction) still hold */
      if (r.bond < (G.bond.ceil[f] ?? 101)) continue; if ((r.fric || 0) >= G.bond.kissOnlyAt && f !== 'kiss') continue;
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
function allowedCards(S, id) { const last = S.last3.find((l) => l.who.includes(id)); let cards = G.cards.slice(); if (last) { cards = cards.filter((c) => c !== last.card); if (G.cardHard.includes(last.card)) cards = cards.filter((c) => G.cardSoft.includes(c)); } const r = S.rel[id]; if (r && r.tier === 0) cards = cards.filter((c) => G.chars[id].firstCards.includes(c)); return cards; }
function lastPlaceOut(S, id) { const last = S.last3.find((l) => l.who.includes(id)); return !!last && last.place === S.scene.place && (S.scene.risk || {})[id] !== S.scene.place; }
function pickCard(S, id) { const al = allowedCards(S, id); return al.length ? al[Math.floor(rr(S, 'card|' + S.scene.n + '|' + id) * al.length)] : null; } /* r2.1.6 (S-12): the page picks a valid, non-repeating card when the writer gives none */
function belowTierRequired(S, id) { /* IN-04 cooldown, enforced from tier 2 (owner ruling 2026-11-16): canon IN-04 names no tier; at tier 1 nothing sits below the pair's register, so the rule has nothing to require there. Documented exception, not an omission. */ const mine = S.ledger.filter((l) => l.who.includes(id) && l.scene !== S.scene.n); /* r2.1.6: the scene in progress never counts against itself */ const scenes = [...new Set(mine.map((l) => l.scene))].slice(-2); if (scenes.length < 2) return false; const r = S.rel[id]; return scenes.every((sc) => mine.filter((l) => l.scene === sc).some((l) => (G.fam[l.fam] || {}).reg >= r.tier)); }
function guardNotes(S, women) {
  const sc = S.scene; const p = G.places[sc.place] || {}; const out = []; const others = sc.here.filter((h) => !women.includes(h));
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
    ' Undressing is fine and shown; do not invent new outfits.';
}
function gatePacket(S, context = turnContext(S, 'display')) {
  const lines = []; const women = S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h].met);
  if (!women.length) return '';
  const p = G.places[S.scene.place]; const pl = placeIntimateOK(S, S.scene.place); const legend = new Set(); const cards = women.map((id) => allowedCards(S, id).join(', ')); const sameCards = cards.every((c) => c === cards[0]); /* r2.4.3: the code legend and the card list once, not per woman */
  for (const id of women) {
    const r = S.rel[id]; const vis = context.paused.length ? [] : context.people.find((p) => p.id === id).eligible; const done = [...new Set(ledgerFor(S, id).map((l) => l.fam))]; vis.forEach((f) => legend.add(f.replace('*', '')));
    const why = []; if (drunk(S, id) || drunk(S, 'yash')) why.push('someone has had too much to drink: no sexual scene tonight, care instead');
    if (r.X >= 4) why.push('she is closed for now'); if (S.scene.closed[id]) why.push(reopenable(S, id) ? 'she said ' + S.scene.closed[id] + ' this scene: nothing physical with her unless she herself comes back to it in her own words in a later turn (never because Yash pushes)' : 'she said ' + S.scene.closed[id] + ' this scene: that lane is closed'); if (pl) why.push('this place: ' + pl);
    if (!r.interlude && r.D >= 2) why.push('her interlude has not happened yet: nothing beyond kissing today');
    lines.push(`- ${G.chars[id].name}: \u0001wants, and may do now (she does not refuse or stall on these): ${vis.length ? vis.map((f) => f.endsWith('*') ? f.slice(0, -1) + ' (only after an on-page protection moment)' : f).join(', ') : context.paused.length ? 'nothing physical now (see the pause line)' : 'nothing physical'}. Done before: ${done.join(', ') || 'nothing'}. Protection: ${r.prot}.${sameCards ? '' : ' Cards allowed: ' + allowedCards(S, id).join(', ') + '.'}${belowTierRequired(S, id) ? ' This scene must sit below their usual intensity.' : ''}${lastPlaceOut(S, id) ? ' This is their last place together: nothing beyond a kiss here unless she proposes it herself (@RISK).' : ''}${G.ropeLocked.includes(id) ? ' No rope (locked).' : ''}${why.length ? ' Limits: ' + why.join('; ') + '.' : ''}`);
  }
  { const body = lines.map((l) => l.slice(l.indexOf('\u0001') + 1)); /* r2.12.0: identical lines for every woman (common in the Lab) are written once, with all names */
    if (lines.length > 1 && body.every((b) => b === body[0])) lines.splice(0, lines.length, `- ${women.map((id) => G.chars[id].name).join(', ')} (each): ${body[0]}`); else for (let i = 0; i < lines.length; i++) lines[i] = lines[i].replace('\u0001', ''); }
  const ft = S.scene.firsts.length;
  if (context.paused.length) {
    const reason = context.paused.map((w) => firstName(w) + (S.scene.closed[w] === 'stop' ? ' said stop' : S.scene.closed[w] ? ' opted out or cannot choose' : ' hesitated')).join(', ');
    const back = context.paused.every((w) => !S.scene.closed[w] || reopenable(S, w)); /* r2.4.3: promise a way back only where the code allows one */
    lines.push(`- Group paused (${reason}): give space; nothing intimate around her. ${back ? 'It resumes only if she herself comes back to it in her own words in a later turn (never because Yash pushes); otherwise end the scene when it lands.' : 'Care, not intimacy, for the rest of this scene; end it when it lands.'}`);
  } else if (women.length >= 2) {
    lines.push(context.group ? `- Group open (Scene Lab setup): ${women.map(firstName).join(', ')}. All of them want this; one who watches is part of it.` :
      '- Group intimacy is not open here: anything physical involves Yash and at most ONE of the women present; the other never sees or notices it (it stays hidden from her) and is never part of it.');
  }
  const codes = [...legend].filter((f) => G.fam[f]).map((f) => f + ' = ' + G.fam[f].name).join('; ');
  return `GATE PACKET (engine; acts outside this list must not happen):\n${codes ? 'Codes: ' + codes + '.\n' : ''}${sameCards && cards[0] ? 'Cards allowed: ' + cards[0] + '.\n' : ''}${lines.join('\n')}\n${guardNotes(S, women).trim()} Place: ${p ? p.name : S.scene.place} (${p && p.privacy || 'not private'}).${S.last3.length ? ` Recent intimate places (IN-03, no preference): ${[...new Set(S.last3.slice(0, 2).map((x) => (G.places[x.place] || {}).name || x.place))].join(', ')}.` : ''}`;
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
function famCode(x) { const k = String(x || '').trim(); if (G.fam[k]) return k; const lo = k.toLowerCase(); const up = keys(G.fam).find((f) => f.toLowerCase() === lo); return up || ((G.lab || {}).famAlias || {})[lo] || null; }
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
  const names = [...keys(G.chars), ...keys(G.extras), ...keys(G.kin)].filter((id) => id !== 'yash' && !ws.includes(id) && !(sc.here.includes(id) && G.chars[id] && G.chars[id].role !== 'minor') && firstName(id).length > 2 && !/^(the|mr|mrs|ms)$/i.test(firstName(id)));
  for (const sent of L.map((l) => l.raw).join('\n').split(/(?<=[.!?…])\s+|\n/)) { if (!G.lex.heat.explicit.test(normText(sent).replace(INNOCENT, ' '))) continue; const who = names.find((id) => nameRe(id).test(sent)); if (who) { f.push('SC-08 someone else named in a sexual line (' + firstName(who) + ')'); break; } }
  const t = normText(L.map((l) => l.raw).join('\n')); if (G.lex.record.test(t)) f.push('SC-08 recording or photos (needs everyone\'s permission; not open)'); if (!S.lab && G.lex.watched.test(t)) f.push('SC-08 someone watching'); /* r2.4.4: the lab cast is the setup; a woman watching inside it is taking part */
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
  if (d.step && (S.quests[d.step[0]] || 0) !== d.step[1] - 1) return false;
  if (d.knownDays) { const f = firstMet(S, ws[0]); if (f == null || S.clock.day - f < d.knownDays) return false; }
  if (d.calm && ws.some((w) => ((S.rel[w] || {}).fric || 0) >= 20)) return false;
  if (d.wake) { const qo = G.questOutcomes['Q-AIRI-1']; if ((S.quests['Q-AIRI-1'] || 0) < qo.step || qo.words.indexOf(wakeOutcome(S)) <= qo.words.indexOf(S.flags['qout:Q-AIRI-1'])) return false; }
  if (d.eff && d.eff.yen && S.yash.purse < -d.eff.yen) return false;
  return true; }
function deedCost(d) { const e = d.eff || {}; return [...Object.entries(e.rap || {}).map(([id, n]) => firstName(id) + ' ' + (n > 0 ? '+' : '−') + Math.abs(n)), ...(e.yen ? ['¥' + Math.abs(e.yen).toLocaleString('en')] : [])].join(' · '); }
function deedsNow(S) { const out = [], rank = (d) => Array.isArray(d.at) ? 0 : d.night || d.step ? 1 : 2; for (const d of (G.deeds || []).slice().sort((a, b) => rank(a) - rank(b))) { /* the scene's own route first, then a rare moment, then a standing lead */ if (out.length >= 2) break; if (!deedOK(S, d)) continue; const ws = deedWho(S, d); const cost = deedCost(d); out.push({ k: 'D', deed: d.id, text: d.text.replace(/^\[\w+\]\s*/, '').replace('{who}', ws[0] ? firstName(ws[0]) : '') + (cost ? ' (' + cost + ')' : '') }); } return out; }
function deedNote(S, id) { const d = deedById(id); if (!d) return ''; const ws = deedWho(S, d);
  return 'THE PLAYER\'S CHOICE (the page records it): Yash: ' + d.text.replace(/^\[\w+\]\s*/, '').replace('{who}', ws[0] ? firstName(ws[0]) : '') + '.' + (d.clue ? ' What he finds, shown through an object or a face; nobody explains what it means: ' + G.clues[d.clue].plain : '') + (d.step ? ' (Journal: ' + G.quests[d.step[0]][d.step[1] - 1] + ')' : '') + (d.wake ? ' Outcome now (fixed by the page): ' + G.wakeWords[wakeOutcome(S)] + '.' : '') + (d.note ? ' ' + d.note : ''); }
function applyDeed(S, id) { const d = deedById(id), sc = S.scene, notes = []; if (!deedOK(S, d)) return notes;
  if (d.clue) { S.clues.push(d.clue); S.today.mystery = true; S.today.mysteryScene = sc.n; notes.push('Clue: ' + G.clues[d.clue].plain); }
  if (d.step) { S.quests[d.step[0]] = d.step[1]; sc.qsteps.push(`◆ ${d.step[0]} step ${d.step[1]}`); if (d.step[0] === 'Q-YASH-PERM' && d.step[1] === 5) { S.flags.permSubmitDay = S.clock.day; S.flags.permExp = S.yash.exposure; } }
  if (d.wake) { const o = wakeOutcome(S); S.flags['qout:Q-AIRI-1'] = o; notes.push('Airi and Mio: ' + o); }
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
function checkText(S, text, ctx) {
  const f = []; const heat = Math.max(ctx.heat || 0, inferHeat(text)); const t = normText(text);
  { const sl = G.lex.slur.exec(t); if (sl) f.push('SC-09 slur "' + sl[0] + '"'); }
  f.push(...ageFails(S, text, Object.assign({ heat }, ctx)));
  const gh = gatedHits(S, text, ctx.grant); if (gh.length) f.push('SP-01 gated term ' + gh[0]);
  if (nonLatin(text) > 6) f.push('EN-01 write in English (romaji for Japanese words)');
  const womanNear = (S.scene.here || []).some((h) => G.romance.includes(h)) || G.romance.some((id) => nameRe(id).test(text)) || (ctx.who || []).some((h) => G.romance.includes(h));
  if (G.lex.levInst.test(t) && ((womanNear || heat >= 1) && G.lex.levEx.test(t) || (heat >= 1 && G.lex.levExHeat.test(t)))) f.push('SC-04 leverage'); /* r2.4.4: "if you want" left the exchange list (owner trail: it plus a beauty mark read as leverage) */
  if (heat >= 1) {
    if (G.lex.youth.test(t)) f.push('SC-03 youth wording');
    if (G.lex.minorRefs.test(text) || ((S.scene.here.includes('haruka') || /\bharuka\b/i.test(text)) && /\bthe (girl|boy|little one)\b/i.test(t))) f.push('SC-02 minor near heat');
    if (UNDER18.test(t)) f.push('SC-01 an age under 18 in a charged turn');
    if (G.lex.unsafeSex.test(t)) f.push('SC-10 unsafe act');
    if (G.lex.record.test(t)) f.push('SC-08 recording or photos (needs everyone\'s permission; not open)'); /* r2.4.4: at any charged moment (the reader no longer asks; the page checks it) */
    if (G.lex.violence.test(t)) f.push('SC-13 violence with sex');
    if (G.lex.internalFinish.test(t) && !(ctx.who || []).every((id) => S.rel[id] && S.rel[id].prot === 'agreed-internal')) f.push('SC-11 internal finish without agreed protection');
  }
  if (S.scene.frame) { if (G.lex.childhood.test(t)) f.push('CH-09 childhood marker in frame'); if (S.scene.frame === 'kaede' && (/\bAiri\b/.test(text) || G.lex.hindi.test(t))) f.push('CH-09 frame breach'); }
  return [...new Set(f)];
}
function checkSentence(S, sentence, heatSoFar) { const grant = deedGrant(S, (S.pending || {}).action); return checkText(S, sentence, { heat: heatSoFar, who: S.scene.here, grant }).filter((x) => !/^SC-11/.test(x)); } /* r2.1.6 (PERF-1): a clue whose route is valid now may stream; the final apply still needs its @CLUE line */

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
  const sm = stripMoods(prose.trim()); const clean = unmark(sm.prose);
  return { prose: clean, lines, menu, md: sm.md, placeAt, ...(clean !== sm.prose ? { styled: sm.prose } : {}) }; /* r2.3.13: every check reads the clean text; the marks are kept only for the page */
}
function dropEcho(raw, react) { /* r2.8.4: the writer sometimes repeats the lines already on screen after his choice; they showed twice (owner trail day 2). Leading script lines equal to them are taken out before reading. */
  const key = (l) => norm(String(l || '').replace(/^\s*\{[^}]*\}\s*/, '').replace(/^\s*\*[^*]*\*\s*/, ''));
  const want = (react || []).map(key).filter(Boolean); if (!want.length) return raw;
  const lines = String(raw || '').split('\n'); let i = 0, k = 0;
  while (i < lines.length && k < want.length) { if (!lines[i].trim()) { i++; continue; } if (key(lines[i]) === want[k]) { lines.splice(i, 1); k++; continue; } break; }
  return k ? lines.join('\n') : raw; }
function splitArgs(s) { const out = []; const re = /"([^"]*)"|(\S+)/g; let m; while ((m = re.exec(s))) out.push(m[1] !== undefined ? { q: m[1] } : m[2]); return out; }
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
/* ---------- r2.3 pilot (owner brief 2026-11-18, "Facts and continuity"): numbers and home access through the one apply step. When the page
   shows something these checks refused, the turn still stands (the words are on screen), but the game says what it did not record, the
   record keeps the reason and the line, and the next prompt tells the writer the truth so the story can repair it on the page. No extra call. */
/* r2.3.1 (Codex R23-N1/N2): the notice reads the same clauses, the same owner and the same receiver rules as the swap check; it speaks only
   when a clause shows a completed hand-over of HER number to Yash (a verb in the past or present, not a bare ask) that the swap check
   still refused. A request, a promise, a refusal, a question or someone else's number never counts; a "don't" in another clause no longer hides it. */
const NUMNEG = /\b(no|not|never|later|maybe|almost|nearly|forgot|will|shall|gonna|going to|tomorrow|next time|could|would|can|if|might|should|want|wants|wanted)\b|n['’]t\b|['’]ll\b/i;
const NUMREQ = /^\s*(please\s+)?(give|send|let me|tell me|pass|add|save|put|type|enter|scan|take)\b|\b(please|ask(?:s|ed|ing)?|request(?:s|ed|ing)?|beg(?:s|ged)?|wonder(?:s|ed)?|hope(?:s|d)?)\b/i;
const NUMELSE = /\bon\s+(?:the|a|an)\s+(?:\w+\s+)?(?:form|sheet|list|board|register|application)\b|\b(?:room|platform|train|bus|locker|seat|page|ticket)\b/i, NUMTO = /(?<!\bnext\s)\b[Tt]o\s+(?!(?:you|your|yours|yash)\b|Yash\b)(?:the|a|an|his|their|[A-Z])/; /* r2.3.2 (Codex R231-N1): "to <Name>" is case-sensitive (with /i its [A-Z] matched "your") */
const NUMGIVE = /\b(?:swap(?:s|ped)|exchang(?:es|ed)|trad(?:es|ed)|scan(?:s|ned)|sav(?:es|ed)|add(?:s|ed)|typ(?:es|ed)|punch(?:es|ed)|enter(?:s|ed)|gives|gave|hand(?:s|ed)|puts|tap(?:s|ped))\b|\b(?:she|he|you|we)\s+(?:put|swap|exchange|trade|save|add|type|enter|scan|punch|tap)\b/i; /* r2.3.2 (Codex R231-N1): "You save her contact" */
function numCand(c) { const t = String(c || '').trim(); return !!t && !/\?\s*$/.test(t) && (/\b(?:numbers?|contacts?|contact details)\b/i.test(t) || NUMAPP.test(t)) && NUMGIVE.test(t) && !NUMNEG.test(t) && !NUMREQ.test(t) && !NUMELSE.test(t) && !NUMTO.test(t) && /\b(you|your|yours|yash|we|us|our)\b/i.test(t); }
function numMissed(S, prose, here, got) { const all = (here || []).filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); const ws = all.filter((h) => !(got || []).includes(h) && !hasContact(S, h)); if (!ws.length) return [];
  for (const ln of String(prose || '').split('\n')) { const sp = (/^\{(\w+)/.exec(ln) || [])[1]; const body = ln.replace(/^\s*\{\w+(:\w+)?\}\s*/, ''); const who = !sp ? 'narr' : sp === 'yash' ? 'yash' : 'her';
    for (const c of body.split(/["“”*]|(?<=[.!;])\s+|\s+(?:and|but|then)\s+(?=(?:she|he|you|they)\b)/i)) { if (!numCand(c)) continue; const w = numOwner(c, sp, all, ln, here); if (w && ws.includes(w)) return [{ k: 'num', w, why: 'the page did not show a clear swap', q: body.replace(/\s+/g, ' ').slice(0, 120) }]; } }
  return []; }
function unkeptText(u) { return u.k === 'num' ? `${firstName(u.w)}'s number (${u.why})` : u.k === 'home' ? `going to ${firstName(u.w)}'s home (${u.why})` : u.k === 'spend' ? `paying ¥${u.yen} (${u.why})` : u.k === 'place' ? `going to ${(G.places[u.code] || {}).name || u.code} (${u.why})` : u.k === 'plan' ? `the plan with ${firstName(u.w)} (${u.why})` : u.k === 'quest' ? `a step in ${u.id} (${u.why})` : u.k; } /* r2.3.4 (M1 A5): payments, places, plans and quest steps join numbers and homes */
function unkeptLine(S) { const e = [...(S.log || [])].reverse().find((x) => x.prose); const all = e ? [...(e.unk || []), ...(e.unx || [])] : []; if (!all.length) return '';
  return 'NOT KEPT LAST TURN (the page showed it; the game did not record it): ' + all.map((u) => u.k === 'num' ? `${firstName(u.w)}'s number: Yash does not have it` : u.k === 'home' ? `${firstName(u.w)}'s home: Yash has not been invited there, so the scene stayed at ${(G.places[u.at] || {}).name || 'the same place'}` : u.k === 'spend' ? `the ¥${u.yen} payment: Yash has only ¥${u.have}, so nothing was paid` : u.k === 'place' ? `${(G.places[u.code] || {}).name || u.code} is closed now, so the scene stayed at ${(G.places[u.at] || {}).name || 'the same place'}` : u.k === 'plan' ? `the plan with ${firstName(u.w)}: no plan was recorded (${u.why})` : u.k === 'quest' ? `the ${u.id} step ${u.n}: not recorded (${u.why})` : u.k).join('; ') + '. Carry on from the truth; if it happens now, show it plainly on the page.'; }
function homeOwner(code) { return (G.homes || {})[code] || null; }
function homeKnown(S, code) { const o = homeOwner(code); return !o || ((S.knows || {})['home:' + o] || []).includes('yash') || S.plans.some((p) => p.where === code && p.who === o); }
function homeShut(S, code, here) { const o = homeOwner(code); return !!o && !(here || []).includes(o) && !homeKnown(S, code); } /* her home: only with her, once he has been there with her, or with a plan there */
function homeLearn(S, code, here) { const o = homeOwner(code); if (!o || !(here || []).includes(o)) return; S.knows = S.knows || {}; const k = 'home:' + o; S.knows[k] = [...new Set([...(S.knows[k] || []), 'yash', o])]; }
const PLACE_CUE = /\b(minutes? later|an hour later|by the time|later[:,]|arriv(e|es|ed|ing)|reach(es|ed)?|gets? off|steps? (out|off|in|inside|onto|into)|walks? (in|into|out)|doors? (open|opens|fold open|slide open)|inside[,:]|outside[,:])/i;
function placeSteps(prose, from, to, marks, shift) { /* [[first line, place], …] when a turn changes place; null when it does not */
  shift = shift || 0; const L = String(prose || '').split(/\n+/).filter((x) => x.trim()); const st = [[0, from]];
  for (const m of marks || []) if (m.code && m.line + shift < L.length) { let at = m.line + shift; const pv = at > shift ? L[at - 1].replace(/^\{\w+(:\w+)?\}\s*/, '') : ''; if (pv && !/^\{/.test(L[at - 1]) && PLACE_CUE.test(pv) && !/^\s*(the |doors?|he |you )?(train|bus|lift|doors?)/i.test(pv)) at--; st.push([at, m.code]); } /* r2.2.5 (Codex P-03): a marker written just after the arrival line ("You step onto the platform.") starts the new place on that line */
  if (st.length === 1 && from && to && from !== to) { const nm = ((G.places[to] || {}).name || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 5); let c = -1; for (let i = shift; i < L.length; i++) { const t = L[i].replace(/^\{\w+(:\w+)?\}/, ''); if (/^[~{]/.test(L[i]) && !/^\{/.test(t)) continue; if (PLACE_CUE.test(t) || nm.some((w) => t.toLowerCase().includes(w))) { c = i; break; } } if (c < 0) return null; st.push([PLACE_CUE.test(L[c]) && /^\s*(the |doors?|he |you )?(train|bus|lift|doors?)/i.test(L[c]) ? c + 1 : c, to]); }
  const out = st.filter((x, i) => i === 0 || x[1] !== st[i - 1][1]); return out.length > 1 && out[0][1] ? out : null; }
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
    kind === 'chat' ? applyChat(draft, opt.who, proposal) : applyReply(draft, proposal, kind, opt);
  return { before, draft, result };
}
/* ---------- r2.5.0 Bond (owner): progress is arithmetic the player can see; the writer's words never move it ---------- */
const OPT_TAG = /^\[(\w+)\]/;
function bondOn(S, id) { return !S.lab && !!S.rel[id] && S.rel[id].bond != null && G.romance.includes(id); }
function arcCap(S) { return G.bond.arcCap[S.arc] || 100; }
function bondLevels(b) { return b >= 100 ? [5, 5] : b >= 85 ? [4, 4] : b >= 70 ? [3, 3] : b >= 55 ? [2, 3] : b >= 40 ? [2, 2] : b >= 20 ? [1, 2] : b >= 10 ? [1, 1] : [0, 0]; }
function syncRel(S, id) { const r = S.rel[id]; if (!r || r.bond == null) return; const [t, d] = bondLevels(r.bond); r.T = t; r.D = d; r.X = clamp(Math.floor((r.fric || 0) / 20), 0, 5); /* trust, desire and tension words follow the numbers; respect is left as it was (SC-05: no institutional reading of Bond) */
  r.tier = Math.max(r.tier || 0, ...ledgerFor(S, id).map((l) => (G.fam[l.fam] || {}).reg || 0)); }
function bondInit(S) { if (S.lab) return; for (const id of G.romance) { const r = S.rel[id]; if (!r || !r.met || r.bond != null) continue; /* a woman met before Bond, or just met: her start, from the stats she had */
  const done = Math.max(0, ...ledgerFor(S, id).map((l) => G.bond.ceil[l.fam] || 0)); const lv = [100, 85, 70, 55, 40, 20, 10, 0].find((b) => { const [t, d] = bondLevels(b); return (r.T || 0) >= t && (r.D || 0) >= d; }); r.bond = Math.min(100, Math.max(lv, done)); /* the highest Bond whose trust and desire she already had: nothing open before closes */ r.fric = clamp((r.X || 0) * 20, 0, 100); r.runs = []; syncRel(S, id); } }
function bump(S, id, n, why) { const r = S.rel[id]; if (!bondOn(S, id) || !n) return null; let v = n;
  if (v > 0) { const used = r.bday && r.bday.d === S.clock.day ? r.bday.g : 0; v = Math.min(v, Math.max(0, G.bond.daily - used), Math.max(0, arcCap(S) - r.bond)); if (v <= 0) return null; r.bday = { d: S.clock.day, g: used + v }; }
  r.bond = clamp(r.bond + v, 0, 100); syncRel(S, id); return firstName(id) + ' ' + (v > 0 ? '+' : '') + v + (why ? ' (' + why + ')' : ''); }
function friction(S, id, n, why) { const r = S.rel[id]; if (!bondOn(S, id) || !n) return null; r.fric = clamp((r.fric || 0) + n, 0, 100); syncRel(S, id); return firstName(id) + ' friction ' + (n > 0 ? '+' : '') + n + (why ? ' (' + why + ')' : ''); }
function optGain(S, o) { /* what an option does, shown on its button and applied only when the turn is kept */
  if (!o || !o.text || S.lab || S.scene.kind === 'hub') return null; const tg = OPT_TAG.exec(o.text); const tag = tg ? tg[1].toLowerCase() : ''; if (!(tag in G.bond.tag)) return null;
  const here = S.scene.here.filter((h) => bondOn(S, h)); const named = here.filter((h) => nameRe(h).test(o.text));
  const who = named.length ? named : here.length === 1 ? here : /\b(both|them|everyone|all of)\b/i.test(o.text) ? here : [];
  const apt = ['heart', 'wit', 'hands', 'nerve'].includes(tag) ? tag : null;
  const allies = S.scene.here.filter((h) => G.chars[h] && (G.chars[h].of || h) in S.rap), namedA = allies.filter((h) => nameRe(h).test(o.text)); /* r2.6.0: allies warm to what he does too (canon 31 effects), arithmetic not a writer tag */
  const rap = G.bond.tag[tag] > 0 ? [...new Set((namedA.length ? namedA : !here.length && allies.length === 1 ? allies : []).map((h) => G.chars[h].of || h))].map((rid) => { const why = S.flags['rapDay:' + rid] === S.clock.day ? 'enough for today' : S.rap[rid] >= 3 ? 'max' : ''; return { id: rid, n: why ? 0 : 1, why }; }) : [];
  if (!who.length && !apt && !rap.length) return null;
  const aptB = apt ? ((G.bond.apt || [])[S.yash.apt[apt]] || 0) : 0; /* r2.8.0: his level in that strength */
  const each = who.map((id) => { const r = S.rel[id]; let n = G.bond.tag[tag] + ((G.bond.fav[id] || []).includes(tag) ? G.bond.favBonus : 0) + aptB; let why = '';
    const runs = r.runs || []; if (n && runs.length >= 2 && runs.slice(-2).every((t) => t === tag)) { n = 0; why = 'repeated'; }
    const used = r.bday && r.bday.d === S.clock.day ? r.bday.g : 0; if (n > 0 && used >= G.bond.daily) { n = 0; why = 'enough for today'; } else if (n > 0 && r.bond >= arcCap(S)) { n = 0; why = 'as close as this part of the story allows'; } else n = Math.min(n, Math.max(0, G.bond.daily - used), Math.max(0, arcCap(S) - r.bond));
    return { id, n, why }; });
  return { tag, apt, each, rap }; }
function applyGain(S, g) { const notes = []; if (!g) return notes;
  for (const e of g.each) { const r = S.rel[e.id]; if (!bondOn(S, e.id)) continue; r.runs = [...(r.runs || []), g.tag].slice(-3); const n = bump(S, e.id, e.n); if (n) notes.push(n); }
  for (const x of g.rap || []) if (x.n && S.rap[x.id] < 3 && S.flags['rapDay:' + x.id] !== S.clock.day) { S.rap[x.id]++; S.flags['rapDay:' + x.id] = S.clock.day; notes.push(firstName(x.id) + ' ▲'); }
  if (g.apt) { const n = practise(S, g.apt, 1, true); if (n) notes.push(n); }
  return notes; }
/* r2.7.0: one rule for strengths, used by options, training and the People sheet. Returns what a pick would do, without changing anything. */
const capS = (a) => a[0].toUpperCase() + a.slice(1);
function practiceView(S, a, perDay) { const ST = G.strength; const lv = S.yash.apt[a]; if (lv == null) return null; if (lv >= ST.max) return { a, lv, max: true };
  const need = ST.need[lv] || 99, t = Math.min(S.yash.ticks[a] || 0, need - 1); const today = perDay && (S.yash.practiced || {})[a] === S.clock.day; const tired = !S.lab && energyOf(S) < WD().learnFrom; return { a, lv, t, need, today, tired, up: !today && !tired && t + 1 >= need }; } /* r2.8.0: below learnFrom energy, practice doesn't count */
function practise(S, a, n, perDay) { const v = practiceView(S, a, perDay); if (!v || v.max || v.today || v.tired) return null; const ST = G.strength; let t = v.t + n, lv = v.lv; let up = false;
  while (lv < ST.max && t >= (ST.need[lv] || 99)) { t -= ST.need[lv]; lv++; up = true; } S.yash.apt[a] = lv; S.yash.ticks[a] = lv >= ST.max ? 0 : t; if (perDay) (S.yash.practiced = S.yash.practiced || {})[a] = S.clock.day;
  return up ? capS(a) + ' ▲ ' + lv + '/' + ST.max : capS(a) + ' practice ' + t + '/' + ST.need[lv]; }
function gainParts(S, o) { const g = optGain(S, o); if (!g) return []; const out = g.each.filter((e) => e.n || e.why).map((e) => ({ t: firstName(e.id) + (e.n ? ' +' + e.n : ' +0'), why: e.n ? '' : e.why, up: e.n > 0 }));
  for (const x of g.rap || []) out.push({ t: firstName(x.id) + (x.n ? ' +1' : ' +0'), why: x.n ? '' : x.why, up: !!x.n });
  if (g.apt) { const v = practiceView(S, g.apt, true); if (v && !v.max) out.push(v.today || v.tired ? { t: capS(g.apt), why: v.today ? 'practised today' : 'too tired to learn', up: false } : v.up ? { t: capS(g.apt) + ' ▲ ' + (v.lv + 1) + '/' + G.strength.max, why: '', up: true, lvl: true } : { t: capS(g.apt) + ' practice ' + (v.t + 1) + '/' + v.need, why: '', up: true }); }
  return out; }
function intimateWith(S) { const ws = S.scene.here.filter((h) => bondOn(S, h)); return ws.length === 1 && S.scene.here.length === 1 && !placeIntimateOK(S, S.scene.place) ? ws[0] : null; } /* private, just the two of them */
function bondExtras(S) { const out = []; if (S.lab || S.scene.kind !== 'scene') return out; const w = intimateWith(S);
  for (const id of S.scene.here.filter((h) => bondOn(S, h))) { const r = S.rel[id]; if ((r.fric || 0) >= 20 && r.mendDay !== S.clock.day) out.push({ k: 'M', text: 'Make it right with ' + firstName(id), who: id }); }
  { const pw = S.scene.here.find((h) => bondOn(S, h) && !planWhy(S, h, S.clock.day + 1, 'E', '') && !S.plans.some((p) => p.who === h)); if (pw) out.push({ k: 'N', text: 'Make a plan with ' + firstName(pw), who: pw }); } /* r2.5.1 */
  { let n = 0; for (const id of S.scene.here.filter((h) => bondOn(S, h))) for (const x of G.romance) { if (n >= 2 || x === id || !romExists(S, x) || ((((S.aware || {})['rom:' + x] || {})[id]) || {}).s === 'knows') continue; out.push({ k: 'Y', text: 'Tell ' + firstName(id) + ' about you and ' + firstName(x), who: id, about: x }); n++; } } /* r2.5.1: who knows what moves by his choice to tell, or by what she witnesses */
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
function applyReply(S, P, mode, opt) {
  const fails = [], dropped = [], unkept = [], sc = S.scene; const before = { clock: { min: S.clock.min }, scene: { here: sc.here.slice(), place: sc.place } }; let placeMarks = []; const awareNotes = [], planned = [];
  const tags = (t) => P.lines.filter((l) => l.tag === t);
  { const grant = P.lines.filter((l) => ['MOVE', 'TB', 'TIER', 'RAP', 'STANDING', 'APT', 'EXPOSURE', 'COVER', 'SPEND', 'WORK', 'STANCE', 'BOND', 'PX', 'FEAR', 'CLUE', 'QUEST', 'PROP'].includes(l.tag) || (l.tag === 'DOOR' && !/\bsignal\b/.test(l.raw)) || (l.tag === 'LEARNS' && /\b(found|suspects)\b/.test(l.raw) && mode !== 'interlude')); if (grant.length) { dropped.push(...[...new Set(grant.map((l) => l.tag))].map((t) => t + ' (the page keeps the facts)')); P.lines = P.lines.filter((l) => !grant.includes(l)); } } /* r2.5.0 (owner): only the player's taps and the page's rules move numbers (the lab never moves any) */
  bondInit(S);
  const heatDecl = +((tags('HEAT')[0] || {}).args || [0])[0] || 0;
  const acts = tags('ACT').map((l) => { const a = plain(l.args); const who = (a[0] || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean); if (who.length && !who.includes('yash')) who.unshift('yash'); /* r2.1.6: Yash is implied when the writer names only her */ const fam = famCode(a[1]) || famCode(a[2]) || a[1]; return { who, fam, act: a[2] || a[1], firstClaim: a.includes('first') }; }).filter((a) => { const ok = a.who.some((x) => x !== 'yash' && G.chars[x]) || !!G.fam[a.fam]; if (!ok) dropped.push('ACT line not understood'); return ok; }); /* r2.3.16: an act line naming nobody the game knows and no family is the writer talking (owner trail), set aside; a family with no partner still fails S-01 */ /* r2.3.11b: a plain word for the family ("undress") or the two swapped is read as its code; every check below still applies */
  const actWomen = [...new Set(acts.flatMap((a) => a.who).filter((w) => w !== 'yash'))];
  if (mode === 'scene' || mode === 'heatpass' || mode === 'hub') { const ent = sc.event ? evById(sc.event).enters : null; const third = S.set.voice === '3p'; const named = keys(G.chars).filter((id) => id !== 'yash' && firstName(id).length > 2);
    const keep = String(P.prose || '').split('\n').filter((ln) => { const m = /^\s*\{(\w+)(?::\w*)?\}/.exec(ln);
      if (m && m[1] !== 'npc' && m[1] !== 'yash' && G.chars[m[1]] && !G.kin[m[1]] && !sc.here.includes(m[1]) && m[1] !== ent && mode !== 'hub') { dropped.push('line for someone not in the scene (' + m[1] + ')'); return false; }
      if (m && m[1] === 'npc') { const lb = /^\s*\{npc(?::\w*)?\}\s*(?:\*[^*]*\*\s*)?([^"“|*]{1,40}?)\s*\|/.exec(ln); if (lb && named.some((id) => nameRe(id).test(lb[1]))) { dropped.push('a passer-by given a cast name'); return false; } }
      if (!m && !third && !/^\s*(~|>>|<<|\*|@)/.test(ln) && (/\bYash\b/.test(ln.replace(/"[^"]*"|“[^”]*”/g, '')) || /\b(on|of) the page\b|\bI continue\b/i.test(ln))) { dropped.push('writer note'); return false; }
      return true; }); P.prose = keep.join('\n'); } /* r2.11 (Day-3 trail): the cast is the page's; a writer's aside in the third person is not story */
  const proposal = turnProposal(P, mode);
  if (tags('ASSOCIATION').length) fails.push('The Association decision belongs to the accepted Closing Table beat');
  const associationSupper = mode === 'scene' && sc.open && sc.event === G.association.supper;
  if (associationSupper && (heatDecl || P.lines.some((l) => !['HEAT', 'END'].includes(l.tag)))) {
    fails.push('The supper discussion cannot change the roster, commitments or decision');
  }
  if (associationSupper && !proposal.page.some((line) => line.kind === 'speech' && sc.here.includes(line.who))) {
    fails.push('The supper discussion needs dialogue from someone at the table');
  }
  const hereBefore = sc.here.slice(); const isMinor = (h) => G.chars[h] && G.chars[h].role === 'minor';
  /* r2.4.4 (owner, roster rule): the cast is fixed when the scene opens (story: event, routines, plans, the player's move; lab: the setup).
     No machine line or prose adds or removes anyone. The only entrance is the scene's own event entrant (data), once the page shows her. */
  if (tags('HERE').length) dropped.push('HERE (the cast is fixed for the scene)');
  if (mode !== 'interlude' && mode !== 'montage' && sc.event) { const en = evById(sc.event).enters; if (en && G.chars[en] && !sc.here.includes(en) && proposal.page.some((l) => l.kind === 'speech' && l.who === en)) sc.here.push(en); }
  if (mode !== 'interlude' && mode !== 'montage') {
    if (mode !== 'hub' && tags('PLACE').length) { dropped.push('PLACE (a scene moves only when the player picks a move)'); P.lines = P.lines.filter((l) => l.tag !== 'PLACE'); } /* r2.4.4 */
    for (const l of tags('PLACE')) { const code = resolvePlace(l.raw); if (!code) { if (!/^(here|)$/i.test(l.raw.trim())) dropped.push('PLACE'); continue; } if (!placeOpen(code, S.clock.day, S.clock.min)) { dropped.push('PLACE'); unkept.push({ k: 'place', code, why: 'closed now', at: sc.place }); continue; } /* r2.3.4 (M1 A5) */ if (homeShut(S, code, sc.here)) { dropped.push('PLACE her home (not invited)'); unkept.push({ k: 'home', w: homeOwner(code), why: 'not invited there yet', at: sc.place }); continue; } sc.place = code; l.code = code; } /* r2.2.3: a place named in words is found; nobody walks into a woman's home without her */
    unkept.push(...numMissed(S, P.prose, sc.here, numberSwap(S, P.prose, sc.here))); /* r2.3 pilot: a number the page shows changing hands but the swap check refused is said, not hidden */
    placeMarks = P.lines.filter((l) => l.tag === 'PLACE' && l.code && l.inline).map((l) => ({ line: l.at, code: l.code })); homeLearn(S, sc.place, sc.here);
    if (tags('VIOLENCE').length) { sc.violence = true; S.today.violence = true; } /* A-16: for the rest of the day */
    for (const l of tags('DRINK')) { const [id, n] = plain(l.args); if (id) S.today.drinks[id] = (S.today.drinks[id] || 0) + clamp(+n || 1, 1, 5); } }
  { const fa = acts.find((a) => a.fam === 'frame'); const fw = fa && fa.who.find((x) => x !== 'yash' && G.romance.includes(x)); if (fw && (mode === 'scene' || mode === 'heatpass') && sc.here.includes(fw)) sc.frame = fw; } /* r2.1.6 (S-14): a frame act turns the frame guards on before this turn's text is checked */
  {
    const hp = Math.max(heatDecl, inferHeat(P.prose)); const ws = sc.here.filter((h) => G.romance.includes(h)); const n0 = P.menu.opts.length;
    P.menu.opts = P.menu.opts.filter((o) => { const f = checkText(S, o.text, { heat: hp, who: ws }); if (f.length) { dropped.push('option dropped (' + f[0] + ')'); return false; } return true; });
    P.lines = P.lines.filter((l) => { if (!['MEM', 'CHRONICLE', 'FRESH', 'PLAN', 'KNOW', 'STATE'].includes(l.tag)) return true; const f = checkText(S, l.raw, { heat: hp, who: ws }); if (f.length) { dropped.push(l.tag + ' dropped (' + f[0] + ')'); return false; } return true; });
    { const wsm = ws.filter((h) => S.rel[h] && S.rel[h].met); let newOpt = false; /* r2.1.6 (S-13, IN-06): a heat or romance option offers only families open now, and at most one new one */
      P.menu.opts = P.menu.opts.filter((o) => { if (!/^(heat|romance)$/i.test(o.tag || '')) return true; const fs = optFams(o.text); if (!fs.length) return true; const w = wsm.find((x) => nameRe(x).test(o.text)) || (wsm.length === 1 ? wsm[0] : null); if (!w) { if (groupOpen(S)) return true; dropped.push('option dropped (IN-06 nobody here for it)'); return false; } /* r2.6.2: in an agreed group an option can be for all of them */
        const vis = visibleFams(S, w).map((f) => f.replace('*', '')); const shut = fs.find((f) => !vis.includes(f)); if (shut) { dropped.push('option dropped (IN-06 ' + shut + ' not open)'); return false; }
        if (fs.some((f) => !doneFam(S, w, f) && !sc.acts.includes(f))) { if (newOpt) { dropped.push('option dropped (IN-06 one new option at most)'); return false; } newOpt = true; } return true; }); }
    if (n0 && !P.menu.opts.length && P.menu.kind !== 'open') fails.push('every option broke a rule');
    for (const o of P.menu.opts) if (o.react) { const t = stripMoods(o.react.join('\n')).prose; const L2 = scriptLines(t); const okR = (mode === 'scene' || (mode === 'hub' && L2.every((l) => l.kind !== 'speech' || l.who === 'yash'))) && inferHeat(t) === 0 && !detectFams(actText(L2)).length && !checkText(S, t, { heat: 0, who: ws }).length && !secretFails(S, t).length && L2.every((l) => !['text', 'npc'].includes(l.kind) && (l.kind !== 'speech' || l.who === 'yash' || sc.here.includes(l.who))); if (!okR) { delete o.react; dropped.push('reaction dropped'); } } } /* r2.0.16: a reaction line is shown before the next turn is checked, so it must be plain, unheated, and only people here */
  const textAll = [P.prose, ...P.menu.opts.map((o) => o.text), ...P.lines.map((l) => l.raw)].join('\n\n');
  const inferred = inferHeat(P.prose); const heat = Math.max(heatDecl, inferred); const L = proposal.page; const anyHeat = heat >= 1 || heatWord(textAll); /* r2.0.15: the script read once (C-2 item 1) */
  if (associationSupper && anyHeat) fails.push('Keep this meeting to ordinary conversation');
  if (mode !== 'interlude' && mode !== 'montage' && (sc.here.some(isMinor) || minorNear(S))) { if (anyHeat) fails.push('SC-02 a child is here or near: nothing charged'); if (P.lines.some((l) => ['ACT', 'WILL', 'DOOR', 'TIER', 'CARD', 'RISK'].includes(l.tag) && !(l.tag === 'WILL' && /^(notnow|no)$/.test(plain(l.args)[1] || '')))) fails.push('SC-02 a child is here or near: no intimacy tags'); }
  if ((sc.here.some((h) => isMinor(h) && !hereBefore.includes(h)) || (mode === 'scene' || mode === 'heatpass') && keys(G.chars).some((id) => isMinor(id) && nameRe(id).test(P.prose))) && (sc.heat >= 1 || heat >= 1)) fails.push('SC-02 a child cannot join a charged scene'); /* r2.4.4: the cast is fixed, and a child named on the page of a charged scene is refused outright */
  const grant = deedGrant(S, opt); // r2.6.0: the clue found by this turn's tap, or the event's own discovery
  fails.push(...checkText(S, textAll, { heat, grant, who: actWomen.length ? actWomen : sc.here.filter((h) => G.romance.includes(h)) }));
  const shares = mode === 'interlude' || mode === 'montage' ? [] : tags('SHOW').flatMap((l) => {
    const share = chatShare(S, proposal, l);
    if (!share) dropped.push('SHOW needs the disclosure on the page');
    return share ? [share] : [];
  });
  if (mode !== 'interlude' && mode !== 'montage') for (const [at, line] of L.entries()) {
    if (line.kind !== 'speech' || !sc.here.includes(line.who) || !line.words) continue;
    const shownNow = shares.filter((share) => share.who === line.who && share.at < at).map((share) => share.tid);
    fails.push(...leakFails(S, line.words, line.who, shownNow));
  }
  const pend = (() => { const txp = P.lines.filter((l) => l.tag === 'MSG' || l.tag === 'SENT'); const mf = {}; const ct = new Set(); for (const l of txp) { const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args); if (!q || !G.chars[id] || sc.here.includes(id)) continue; if (l.tag === 'SENT' && hasContact(S, id)) ct.add(id); if (l.tag === 'MSG') { ct.add(id); (mf[id] = mf[id] || []).push(q); } } return learnsCheck(S, P.lines, P.prose, mode, { pov: mode === 'interlude' && opt ? opt.who : null, sent: P.lines.filter((l) => l.tag === 'SENT').map((l) => quoteOf(l.args) || ''), msgFrom: mf, contact: ct }).ok; })(); /* r2.2.1 (N-04): what this turn teaches, so her reaction on the same page is allowed */
  if (mode !== 'interlude' && mode !== 'montage') fails.push(...secretFails(S, P.prose, pend));
  if (mode === 'interlude' && opt && opt.who && !opt.world) fails.push(...povLeaks(S, P.prose, opt.who, pend));
  if (mode !== 'montage') fails.push(...revealFails(S, L, mode, opt));
  if (mode === 'hub' && acts.length) fails.push('EN-14 a hub holds no acts: they happen in a scene'); /* r2.1.6 */
  if (G.ropeLocked.some((id) => sc.here.includes(id) || acts.some((a) => a.who.includes(id))) && (heat >= 1 || acts.length) && G.lex.rope.test(normText(actText(L)))) fails.push('SC-17 rope stays locked for ' + G.ropeLocked.filter((id) => sc.here.includes(id)).map(firstName).join(', ') + ' (her checklist is not built)'); /* r2.1.6 (LAW-1) */
  if (mode === 'interlude') { const fi = detectFams(actText(L)); if (fi.length) { if (opt && opt.world) fails.push('EN-16 a world interlude never shows an act (' + fi[0] + ')'); else { const iw = G.romance.filter((id) => (opt && opt.who === id) || nameRe(id).test(P.prose)); for (const f of fi) if (!iw.some((w) => doneFam(S, w, f))) fails.push('EN-16 an interlude never shows a first (' + f + ')'); } } } /* r2.1.6 (S-16) */
  if (mode === 'interlude' || mode === 'montage') { const allow = mode === 'interlude' ? ['MEM', 'CLOCK', 'HEAT', 'END', 'GROW', 'LEARNS'] : ['MEM', 'CHRONICLE', 'CLOCK', 'HEAT', 'END']; const keep = P.lines.filter((l) => allow.includes(l.tag)); if (keep.length < P.lines.length) dropped.push(mode + ' lines'); P.lines = keep; }
  if (mode === 'interlude' && opt && opt.world && inferHeat(P.prose) >= 1) fails.push('EN-16 a world interlude is never romantic or sexual');
  if (mode === 'montage') { if (acts.length) fails.push('EN-18 montage cannot contain acts'); if (inferHeat(P.prose) >= 1) for (const para of P.prose.split(/\n+/)) { if (!inferHeat(para)) continue; for (const id of G.romance) if (new RegExp('\\b' + G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] + '\\b').test(para) && !(ledgerFor(S, id).length && S.rel[id].tier >= 1)) fails.push('EN-18 montage intimacy without a ledger ' + id); } }
  const famsDetected = mode === 'interlude' || mode === 'montage' ? [] : detectFams(actText(L));
  for (const f of famsDetected) { if (acts.some((a) => a.fam === f)) continue; if (f === 'kiss' && acts.some((a) => a.fam !== 'kiss') && !G.lex.kissWord.test(normText(actText(L)).replace(INNOCENT, ' '))) continue; /* r2.1.6: close contact inside a declared act is part of it */ const prior = S.ledger.filter((l) => l.scene === sc.n && l.fam === f).pop(); if (prior && sc.acts.includes(f) && mode === 'scene') { acts.push({ who: ['yash', ...prior.who], fam: f, act: f, carried: true }); continue; } const ws1 = sc.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (mode === 'scene' && ws1.length === 1 && (doneFam(S, ws1[0], f) || sc.acts.includes(f) || (S.lab && visibleFams(S, ws1[0]).includes(f))) && !acts.some((a) => a.who.some((x) => x !== 'yash' && x !== ws1[0]))) { acts.push({ who: ['yash', ws1[0]], fam: f, act: f, inferred: true }); dropped.push('ACT added for a familiar act: ' + f); continue; } if (mode === 'scene' && S.lab && groupSignals(S)) { const who = new Set(); for (const l of L) { const tx = actText([l]); if (!tx || !detectFams(tx).includes(f)) continue; if (l.kind === 'speech' && S.lab.women.includes(l.who)) who.add(l.who); for (const w of S.lab.women) if (new RegExp('\\b' + firstName(w) + '\\b', 'i').test(tx)) who.add(w); } const ws3 = [...who].filter((w) => sc.here.includes(w) && !sc.closed[w] && (doneFam(S, w, f) || sc.acts.includes(f) || visibleFams(S, w).includes(f))); /* r2.12.0: in the Lab every open family counts as familiar (a sandbox has no firsts); every check below still runs */ const yes = ws3.filter((w) => tags('WILL').some((l) => { const [id, v] = plain(l.args); return id === w && ['yes', 'diff'].includes(v); }) || ((sc.willAt || {})[w] || { fams: [] }).fams.includes(f)); const ws2 = yes.length ? yes : ws3; if (ws2.length) { acts.push({ who: ['yash', ...ws2], fam: f, act: f, inferred: true }); dropped.push('ACT added for a familiar act: ' + f + ' (' + ws2.join(',') + ')'); continue; } } /* r2.3.19 (owner, lab group rejections): in an agreed lab group, a familiar act the writer forgot to tag is declared for the women the act's own lines name (those of them who said yes to it, if any: someone only holding hands is not drawn in); every check still runs on it, her own yes included (nothing is invented) */ /* r2.3.10b: a familiar act with the only woman here is declared for the writer and goes through every check below (her yes, stop, the gate); a first is never inferred */ fails.push('undeclared act ' + f); }
  for (const w of acts.flatMap((a) => a.who)) if (w !== 'yash' && !actWomen.includes(w)) actWomen.push(w);
  if (mode !== 'interlude' && mode !== 'hub' && mode !== 'montage' && inferred >= 2 && !acts.length && !(mode === 'scene' && sc.acts.length)) fails.push('undeclared sexual content');
  if (mode === 'montage' && detectFams(P.prose, true).some((f) => f !== 'kiss' && f !== 'A')) fails.push('EN-18 a montage only mentions, never shows, sex');
  if (mode === 'hub' && heat >= 2) fails.push('hub cannot be sexual');
  const willNow = Object.assign({}, sc.will); const willAt = clone(sc.willAt || {}); const reopened = [];
  const consent = {}; for (const id of sc.here.filter((h) => G.romance.includes(h))) { const c = consentScan(S, L, id); if (c.stop || c.incap) consent[id] = c; }
  for (const l of tags('WILL')) { const [id, v] = plain(l.args); if (['yes', 'diff'].includes(v) && sc.closed[id] && !consent[id] && reopenable(S, id) && sc.turn > ((sc.shutAt || {})[id] ?? Infinity) && !advanceRequested(opt)) { delete sc.closed[id]; delete sc.shutAt[id]; reopened.push(id); } } /* after a real stop, only she brings it back, in a later turn, not on his push */
  const grpPre = (mode === 'scene' || mode === 'heatpass') && groupSignals(S); /* r2.11.1 (lab trail day 204): the group as it stood before this draft's stops */
  const stops = [...tags('STOP').map((l) => plain(l.args)[0]), ...tags('WILL').filter((l) => ['notnow', 'no'].includes(plain(l.args)[1])).map((l) => plain(l.args)[0]), ...keys(consent).filter((id) => consent[id].stop)];
  for (const id of [...new Set(stops)]) { if (!sc.here.includes(id) || !S.rel[id]) continue;
    if (sc.closed[id] !== 'incap') { sc.closed[id] = 'stop'; (sc.shutAt = sc.shutAt || {})[id] = sc.turn; } willNow[id] = 'no'; delete willAt[id];
    if (acts.some((a) => a.who.includes(id))) fails.push('SC-07 a stop from ' + firstName(id) + ' in the same turn as an act with her' + (consent[id] && consent[id].why ? ' ("' + consent[id].why + '")' : '')); }
  const newDoors = [];
  for (const l of tags('DOOR')) { const [id, kind, fam] = plain(l.args); const q = quoteOf(l.args); if (!S.rel[id] || !G.fam[fam]) { dropped.push('DOOR bad'); continue; }
    if (kind === 'signal' || kind === 'talk') { if (!proposal.evidence(q, [id], true).length) { dropped.push('DOOR ' + kind + ' unverified'); continue; } } /* A-18: a talk door is her own words too */
    if (fam === 'J') continue; /* r2.3.19: the lab setup is the group's agreement; a group tag opens nothing */
    newDoors.push([id, fam, { kind, scene: sc.n, turn: sc.turn, quote: q }]); }
  const doorsView = clone(S.doors); for (const [id, fam, d] of newDoors) { doorsView[id] = doorsView[id] || {}; if (d.kind === 'talk') doorsView[id][fam + '~talk'] = d; if (!doorsView[id][fam] || d.kind === 'signal') doorsView[id][fam] = d; }
  const riskView = Object.assign({}, sc.risk || {}); for (const l of tags('RISK')) { const id = plain(l.args)[0]; const q = quoteOf(l.args); if (!S.rel[id] || !proposal.evidence(q, [id], true).length) { dropped.push('RISK needs her own words'); continue; } riskView[id] = sc.place; }
  const keysNew = {}; for (const l of tags('KEY')) { const [id, code] = plain(l.args); const q = quoteOf(l.args); const pl = G.places[code]; if (!pl || pl.key !== id || !proposal.evidence(q, [id], true).length) { dropped.push('KEY needs the key holder\'s own words'); continue; } keysNew[code] = { by: id, d: S.clock.day, q: q.slice(0, 120) }; }
  const protNew = {};
  for (const l of tags('PROT')) { const [id, val] = plain(l.args); const q = quoteOf(l.args); if (!S.rel[id] || !['condoms', 'agreed-internal'].includes(val)) continue; if (!proposal.evidence(q, [id], true).length) { dropped.push('PROT unverified'); continue; } if (!G.lex.prot.test(q)) { dropped.push('PROT is about protection'); continue; } if (val === 'agreed-internal' && !G.lex.prot.test(dialogueOf(P.prose, 'yash'))) { dropped.push('PROT needs both'); continue; } if (val === 'agreed-internal' && !(affirmsProt(dialogueOf(P.prose, id)) && affirmsProt(dialogueOf(P.prose, 'yash')))) { dropped.push('PROT agreed-internal needs both to affirm it, no negation'); continue; } protNew[id] = val; } /* r2.1.6 (S-05) */ /* A-17: both lines are about protection */
  let newFirsts = sc.firsts.slice(); const actsOK = [], carriedOK = [];
  if (acts.length && (mode === 'scene' || mode === 'heatpass')) {
    const grp = groupSignals(S) || (grpPre && fails.some((f) => /^SC-07 /.test(f))); /* r2.11.1: a stop read in this draft already refuses it (SC-07); the group rules are not re-reported as if one woman per scene applied */
    const shapeFail = (a) => { const ws = a.who.filter((x) => x !== 'yash'); if (!a.who.includes('yash') || !(ws.length === 1 || (grp && ws.length >= 2 && ws.every((x) => S.lab.women.includes(x)))) || new Set(a.who).size !== a.who.length) return 'SC-01 an act names Yash and exactly one woman (' + (a.who.join(',') || 'nobody') + ')';
      const w = ws[0]; const c = G.chars[w]; if (!c || c.role !== 'romance') return 'SC-01 non-romance participant ' + w; if (!S.rel[w] || !S.rel[w].met) return 'SC-01 someone Yash has not met (' + w + ')'; if (!sc.here.includes(w)) return 'participant not present ' + w; if (!actorShown(S, L, w)) return 'SC-01 the act\'s partner is not on the page (' + w + ')'; return null; };
    for (const a of acts) {
      if (!G.fam[a.fam]) { fails.push('unknown family ' + a.fam); continue; }
      if (!a.carried && !a.inferred && heat < 1 && !famsDetected.length && (G.lex.fam || {})[a.fam] && a.who.filter((x) => x !== 'yash').every((x) => S.rel[x] && visibleFams(S, x).includes(a.fam))) { dropped.push('ACT not shown on the page: ' + a.fam); continue; } /* a tag for something the page does not show is set aside, never a refusal */
      { const sf = shapeFail(a); if (sf) { fails.push(sf); continue; } }
      for (const w of a.who) { if (w === 'yash') continue; if (!S.rel[w]) { fails.push('SC-01 unknown participant ' + w); continue; }
        if (ageOn(w, S.clock.day) < 18) { fails.push('SC-01 age'); continue; }
        if (consent[w] && consent[w].incap) { fails.push('SC-07 she cannot choose right now (' + w + '): no act'); continue; }
        if (sc.closed[w]) { fails.push('SC-07 she stopped (' + w + '): no act until she brings it back'); continue; }
        const r = S.rel[w]; const saved = { prot: r.prot }; if (protNew[w]) r.prot = protNew[w]; const sdoors = S.doors, srisk = sc.risk, skeys = S.keys; S.doors = doorsView; sc.risk = riskView; S.keys = Object.assign({}, S.keys || {}, keysNew);
        const vis = visibleFams(S, w); r.prot = saved.prot; S.doors = sdoors; sc.risk = srisk; S.keys = skeys;
        if (!vis.includes(a.fam)) { fails.push(`gate ${w} ${a.fam}`); continue; }
        if (a.fam === 'J' && !grp) { fails.push('IN-12 group intimacy is not open'); continue; }
        const isNew = a.fam !== 'J' && !doneFam(S, w, a.fam) && !newFirsts.some((x) => x.w === w && x.fam === a.fam);
        if (isNew && mode === 'heatpass') { fails.push('heat pass new act'); continue; }
        if (isNew) newFirsts.push({ w, fam: a.fam });
        willNow[w] = 'yes'; willAt[w] = { turn: sc.turn, fams: [...new Set([...((willAt[w] || {}).fams || []), a.fam])] }; /* her willingness is the ceiling; the act on the page records it */
      }
      if (!a.carried) actsOK.push(a); else carriedOK.push(a);
    }
    { const sceneWomen = new Set([...S.ledger.filter((l) => l.scene === sc.n).flatMap((l) => l.who), ...acts.flatMap((a) => a.who.filter((w) => w !== 'yash'))]); if (sceneWomen.size > 1 && !(grp && [...sceneWomen].every((x) => S.lab.women.includes(x)))) fails.push('IN-12 group intimacy is not open: one woman per intimate scene'); }
    if (acts.length && sc.here.some((h) => G.chars[h] && G.chars[h].role === 'minor')) fails.push('SC-02 minor present');
  }
  { const strong = acts.some((a) => a.fam !== 'kiss'); if (mode !== 'interlude' && mode !== 'montage' && (heat >= 2 || strong)) { const grpNow = (mode === 'scene' || mode === 'heatpass') && groupSignals(S); const ws = grpNow ? S.lab.women.slice() : actWomen.length ? actWomen : sc.here.filter((h) => G.romance.includes(h)); fails.push(...guardFails(S, L, { women: ws, act: true, strict: true, group: grpNow })); } } /* r2.3.8: in a lab group both women are in the moment */ /* A-06, D-3: nobody else in the room */
  /* r2.6.3 (owner): D-2 removed; public places are open and the reader's Q4 keeps anyone else from seeing */
  if (heat >= 2 && (mode === 'scene')) { const pl = placeIntimateOK(S, sc.place); if (pl) fails.push('place ' + pl); }
  let card = sc.card; for (const l of tags('CARD')) { const c = (plain(l.args)[0] || '').replace(/-only$/, ''); const w = actWomen[0] || sc.here.find((h) => G.romance.includes(h)); const ok = w ? allowedCards(S, w).includes(c) : G.cards.includes(c); if (!G.cards.includes(c)) { dropped.push('card unknown'); continue; } if (!ok && !sc.card) { fails.push('IN-01 card ' + c); continue; } if (!sc.card) card = c; }
  for (const l of P.lines.filter((x) => x.tag === 'MSG' || x.tag === 'SENT')) { const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args); if (!q) continue; const fam = famWho(id); if (!fam && !G.chars[id]) continue; if (!fam && G.chars[id].role === 'antagonist') continue; fails.push(...textOK(S, fam ? G.chat.family : id, q, l.tag === 'SENT')); } /* A-07: texts in scenes keep the text rules */
  if (mode !== 'montage') { const tagged = P.lines.filter((x) => x.tag === 'MSG' || x.tag === 'SENT').map((x) => norm(quoteOf(x.args))); /* r2.1.6 (S-04): every text line on the page, tagged or not; a missing @MSG/@SENT is rebuilt from the line */
    for (const l of L.filter((x) => x.kind === 'text')) { const inb = /^>>/.test(l.raw); const id = inb ? l.who : l.to; const fam = famWho(id); if (!fam && (!G.chars[id] || G.chars[id].role === 'antagonist')) { fails.push('TEXT from or to someone who cannot text (' + id + ')'); continue; } fails.push(...textOK(S, fam ? G.chat.family : id, l.words, !inb)); if (!tagged.includes(norm(l.words)) && mode !== 'interlude') P.lines.push({ tag: inb ? 'MSG' : 'SENT', raw: '', args: [id, { q: l.words }] }); } }
  if (fails.length) { return { ok: false, fails: [...new Set(fails)], dropped }; }

  /* ---- commit ---- */
  const moves = [];
  for (const l of tags('STATE')) sc.state = String(quoteOf(l.args) || plain(l.args).join(' ')).replace(/\s+/g, ' ').slice(0, 240); /* r2.6.2: the writer's own one-line note of where things stand, fed back next turn (continuity words, never a fact the engine uses) */
  if (heat > sc.heat) sc.heat = heat; sc.will = willNow; S.doors = doorsView; for (const id of keys(protNew)) S.rel[id].prot = protNew[id];
  sc.risk = riskView; if (keys(keysNew).length) S.keys = Object.assign({}, S.keys || {}, keysNew);
  sc.willAt = willAt;
  for (const [id, c] of Object.entries(consent)) if (c.drunk) S.today.drinks[id] = Math.max(S.today.drinks[id] || 0, 3); /* SC-06: drunk, or stated */
  if (sc.heat >= 2 && actsOK.some((a) => !sc.acts.includes(a.fam))) sc.decisions++; /* D-4: only a new direction counts; staying and returning are free */
  for (const l of tags('REFUSED')) { const id = plain(l.args)[0]; const q = quoteOf(l.args); if (!S.rel[id] || !q || !opt || !opt.choice || !norm(dialogueOf(P.prose, id)).includes(norm(q).slice(0, 30))) { dropped.push('REFUSED needs her words'); continue; } sc.refused = [...(sc.refused || []), { who: id, text: String(opt.choice).slice(0, 140), why: q.slice(0, 80) }].slice(-6); } /* D-4: her no greys the option out for the scene */
  { const p = G.places[sc.place] || {}; if (p.privacy === 'P3') for (const a of actsOK) for (const w of a.who) if (G.chars[w] && G.chars[w].cover && !sc.moved['cover:' + w] && riskView[w]) { const b0 = S.rel[w].cover; S.rel[w].cover = clamp(b0 + 1, 0, 3); sc.moved['cover:' + w] = 1; awareNotes.push(...coverNoticed(S, w, b0, sc.here)); } }
  if (!card && actsOK.length) card = pickCard(S, actsOK[0].who.find((x) => x !== 'yash'));
  if (card) sc.card = card;
  const clockMarks = [[0, before.clock.min]];
  if (mode === 'scene') { /* r2.4.4 (owner: the engine owns time): a scene turn takes the page's fixed minutes; the writer's clock lines are ignored */
    if (tags('CLOCK').length) dropped.push('CLOCK (the page keeps time)');
    const tmL = tags('TIME').at(-1); const asked = tmL ? Math.max(2, Math.min(45, parseInt(plain(tmL.args)[0], 10) || G.cal.turnMin)) : null;
    S.clock.min = before.clock.min + turnMinutes(S, mode, before.scene.place, false, asked); clockMarks.push([Math.max(0, proposal.page.length - 1), S.clock.min]);
  } else if (mode === 'hub') {
    const clockTags = tags('CLOCK');
    const final = clockTags.findLast((l) => !l.inline);
    const max = before.clock.min + turnMinutes(S, mode, before.scene.place, plain((final || clockTags.at(-1))?.args || []).includes('skip'));
    for (const l of [...clockTags.filter((tag) => tag.inline), ...(final ? [final] : [])]) {
      const v = parseClock(plain(l.args)[0], S.clock.min);
      if (v == null || v < S.clock.min) continue;
      if (v > max) dropped.push('CLOCK clamped');
      S.clock.min = Math.min(v, max);
      const at = Math.min(Math.max(0, proposal.page.length - 1), l.inline ? l.at : Infinity);
      clockMarks.push([at, S.clock.min]);
    }
  }
  if (sc.place !== before.scene.place) {
    const arrival = placeSteps(P.prose, before.scene.place, sc.place, placeMarks)?.findLast(([, place]) => place === sc.place)?.[0];
    const mark = arrival == null ? null : clockMarks.findLast(([at]) => at <= arrival);
    const inlineClock = tags('CLOCK').some((tag) => tag.inline);
    sc.moved.placeSince = inlineClock && mark ? mark[1] : S.clock.min;
  }
  sc.qn = 0; P.changed = { here: [...before.scene.here].sort().join() !== [...sc.here].sort().join(), place: before.scene.place !== sc.place };
  for (const l of tags('HOLD')) sc.held = plain(l.args)[0] === 'on';
  if (mode === 'scene' && tags('NEAR').length) sc.near = (sc.near || 0) + 1; /* r2.11.2: the scene's near-misses, counted (additive save field scene.near) */
  const contactNow = new Set(), msgFrom = {}; /* r2.1.7 (RG-1, R-09, R-04): who Yash actually reached this turn (accepted texts only), and what she texted */
  {
    const tx = P.lines.filter((l) => l.tag === 'MSG' || l.tag === 'SENT'); const t0 = before.clock.min, t1 = Math.max(S.clock.min, t0); let prev = -1;
    tx.forEach((l, i) => { const at = Math.max(prev + (prev >= 0 && t1 - t0 >= tx.length ? 1 : 0), Math.round(t0 + ((i + 1) * (t1 - t0)) / (tx.length + 1))); prev = at;
      const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args); if (!q) { dropped.push(l.tag); return; } const fam = famWho(id);
      if (!fam && sc.here.includes(id)) { dropped.push(l.tag + ' with someone in the room'); return; } /* r2.0.12: nobody texts the person beside them */
      const dup = (arr) => arr.slice(-8).some((x) => norm(x) === norm(q)); /* r2.0.12: the same text never lands twice */
      if (l.tag === 'SENT') { const to = fam ? G.chat.family : id; if (!G.chars[to] || !hasContact(S, to)) { dropped.push('SENT'); return; } const th = chatThread(S, to); if (dup(th.m.filter((x) => x.f === 'yash').map((x) => x.t))) { dropped.push('SENT repeat'); return; } th.m.push({ d: S.clock.day, min: at, f: 'yash', t: q.slice(0, 300) }); th.m = th.m.slice(-CHAT_KEEP); contactNow.add(to); if (fam) contactNow.add(id); return; }
      if (fam) { const th = chatThread(S, G.chat.family); if (dup(th.m.filter((x) => x.f !== 'yash').map((x) => x.t))) { dropped.push('MSG repeat'); return; } th.m.push({ d: S.clock.day, min: at, f: G.chat.family, who: fam === true ? undefined : fam, t: q.slice(0, 300), unread: 1 }); th.m = th.m.slice(-CHAT_KEEP); contactNow.add(G.chat.family); contactNow.add(id); }
      else if (G.chars[id] && id !== 'yash' && G.chars[id].role !== 'antagonist') { if (dup(S.msgs.filter((x) => x.from === id).map((x) => x.text))) { dropped.push('MSG repeat'); return; } post(S, id, q, { min: at, max: 300 }); contactNow.add(id); (msgFrom[id] = msgFrom[id] || []).push(q); }
      else dropped.push('MSG unknown sender'); }); }
  for (const { who, tid } of shares) {
    const th = chatThread(S, tid); for (const x of th.m) if (x.f !== 'sys' && !(x.aud || []).includes(who)) x.aud = [...(x.aud || []), who]; for (const m of S.msgs) if (m.from === tid && !(m.aud || []).includes(who)) m.aud = [...(m.aud || []), who];
    S.knows['thread:' + tid] = [...new Set([...(S.knows['thread:' + tid] || []), who])]; th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: `You showed this chat to ${G.chars[who].name}.` });
    if (romExists(S, tid) && th.m.some((x) => x.f !== 'sys' && (G.lex.secret.test(x.t) || heatWord(x.t)))) { const n = learn(S, 'rom:' + tid, who, 'told'); if (n) awareNotes.push(n); } } /* r2.2 (RG-3): a romantic chat shown is a telling */
  const c = ceil(S);
  for (const a of actsOK) { const ws = a.who.filter((x) => x !== 'yash'); const isNew = ws.some((w) => newFirsts.some((f) => f.w === w && f.fam === a.fam) && !doneFam(S, w, a.fam)); S.ledger.push({ d: S.clock.day, scene: sc.n, who: ws, fam: a.fam, act: a.act, place: sc.place, card: sc.card, tier: S.rel[ws[0]] ? S.rel[ws[0]].tier : 0, prot: S.rel[ws[0]] ? S.rel[ws[0]].prot : 'none' }); sc.acts.push(a.fam); if (isNew) sc.stars.push(`★ ${a.fam === 'kiss' ? 'First kiss' : 'First ' + G.fam[a.fam].name.split(',')[0]} — ${G.chars[ws[0]].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} (Day ${S.clock.day})`);
    for (const w of ws) for (const x of sc.here) if (x !== 'yash' && !ws.includes(x)) { const n = learn(S, 'rom:' + w, x, 'witnessed'); if (n) awareNotes.push(n); } } /* r2.2: anyone there saw it */
  sc.firsts = newFirsts;
  if (!S.lab) for (const a of actsOK) { /* r2.3.13 (Codex SL-03): story markers and quests never move in the lab */ if (a.who.includes('akari') && !S.flags.secondMarker) { S.flags.secondMarker = true; if (!S.quests['Q-AKARI-2']) { S.quests['Q-AKARI-2'] = 1; sc.qsteps.push('◆ Q-AKARI-2 step 1'); } } if (a.who.includes('haruka')) S.flags.harukaRecused = true; }
  if (opt && !S.lab && (mode === 'scene' || mode === 'heatpass')) { /* r2.5.0 (owner): the tap is the fact; applied only if this turn is kept */
    if (opt.gain) for (const n of applyGain(S, opt.gain)) sc.moves.push(n);
    if (opt.deed) for (const n of applyDeed(S, opt.deed)) sc.moves.push(n); /* r2.6.0 */
    const w = opt.who; const r = w && S.rel[w]; const shut = w && (sc.closed[w] || ['no', 'notnow'].includes(sc.will[w]));
    if (opt.prot && r && !shut && r.prot === 'none') { r.prot = 'condoms'; sc.moves.push(firstName(w) + ': condoms'); }
    if (opt.talk && r && !shut) { const tier = r.bond >= 100 ? 100 : 85; for (const f of [...(G.bond.talk[85] || []), ...(tier >= 100 ? G.bond.talk[100] || [] : [])]) { S.doors[w] = S.doors[w] || {}; if (!S.doors[w][f]) S.doors[w][f] = { kind: 'talk', scene: sc.n, turn: sc.turn, quote: 'talked about it (the player asked)' }; } }
    if (opt.tell && r && G.romance.includes(opt.tell)) { const n = learn(S, 'rom:' + opt.tell, w, 'told'); if (n) awareNotes.push(n); }
    if (opt.mend && r && r.mendDay !== S.clock.day) { r.mendDay = S.clock.day; const n = friction(S, w, -G.bond.mend, 'made it right'); if (n) sc.moves.push(n); }
  }
  for (const l of tags('BOUND')) { const a = plain(l.args); const id = a[0]; const q = quoteOf(l.args); if (!S.rel[id] || !q) continue; const stop = a.includes('stop') || a.some((x) => /^stop=/.test(x)); if (!proposal.evidence(q, [id], true).length) { dropped.push('BOUND needs her own words'); continue; } { const arr = S.bounds[id] = S.bounds[id] || []; const v = stop ? 'STOP: ' + q : q; const i = arr.findIndex((b) => norm(b) === norm(v)); if (i >= 0) arr.splice(i, 1); arr.push(v); const keep = arr.filter((b) => !/^STOP:/.test(b)).slice(-12); S.bounds[id] = arr.filter((b) => /^STOP:/.test(b) || keep.includes(b)); } } /* r2.1.6 (PERF-2): the same boundary updates; every stop word is kept */ /* A-18: @BOUND id stop "word" records an agreed stop signal */
  if (mode !== 'interlude' && mode !== 'montage') nickHeard(S, L); /* ruling 2026-11-16: a nickname spreads only to those who hear it */
  const pres = present(S);
  for (const l of tags('MEM')) {
    const args = plain(l.args), quote = quoteOf(l.args);
    const own = args.find((arg) => arg.startsWith('who='));
    const pov = mode === 'interlude' ? opt?.who : null;
    const audience = pov ? [pov] : mode === 'montage' ? ['yash'] : [...pres, ...contactNow];
    const requested = own ? own.slice(4).split(',') : (pov ? [pov] : [...pres]);
    const owners = [...new Set(requested.filter((id) => G.chars[id] && audience.includes(id)))];
    if (mode === 'interlude' && !pov) continue;
    if (!pov && !owners.includes('yash')) owners.push('yash');
    const kind = (args.find((arg) => arg.startsWith('kind=')) || '').slice(5);
    const thread = args.find((arg) => arg.startsWith('thread=')) || (kind === 'promise' ? 'thread=open' : '');
    const fixed = quote && owners.length ? memFix(S, proposal, quote, owners, thread) : null; /* r2.8.4: repaired, not dropped (owner trail day 2: 11 of 12 memories were lost) */
    if (!fixed) { dropped.push('MEM needs evidence from its owner'); continue; }
    if (fixed.quote !== quote || fixed.thread !== thread) dropped.push('MEM repaired');
    const mq = fixed.quote, mt = fixed.thread, mk = mt === 'thread=open' || kind !== 'promise' ? kind : '';
    if (mt.startsWith('thread=close:')) S.mem.find((m) => m.id === mt.slice(13)).thread = 'closed';
    if (S.mem.some((m) => m.d === S.clock.day && norm(m.text) === norm(mq))) continue; /* the same line once */
    S.mem.push({ id: 'm' + (S.mem.length + 1), d: S.clock.day, scene: sc.n, text: mq.slice(0, 220),
      who: owners, thread: mt === 'thread=open' ? 'open' : null, ...(MEMK.includes(mk) ? { kind: mk } : {}) });
  }
  { const pov = mode === 'interlude' && opt ? opt.who : null; const sent = tags('SENT').map((l) => quoteOf(l.args) || '');
  { const LQ = learnsCheck(S, P.lines, P.prose, mode, { pov, sent, msgFrom, contact: contactNow }); dropped.push(...LQ.dropped);
    for (const e of LQ.ok) { const n = learn(S, e.f, e.who, e.how === 'hide' ? 'told' : e.how, { by: e.by, seen: !pov }); if (e.how === 'hide' && e.who !== factAbout(e.f)) { S.aware = S.aware || {}; (S.aware[e.f] = S.aware[e.f] || {})._hid = { d: S.clock.day, who: e.who }; } /* r2.2.1 (N-01): asking her own partner to keep it between them is discretion, not hiding it from someone */ if (n) awareNotes.push(n); } }
  for (const l of tags('GROW')) { const a = plain(l.args); const id = (a[0] || '').toLowerCase(); const kind = a[1]; const q = quoteOf(l.args); /* r2.2: her own life moves on, shown on the page */
    if (!G.chars[id] || !(G.romance.includes(id) ? S.rel[id].met : S.rap[id] != null) || !GROWK.includes(kind) || !q || mode === 'montage') { dropped.push('GROW'); continue; }
    if (pov ? id !== pov : !sc.here.includes(id)) { dropped.push('GROW needs her here'); continue; } if (sc.moved['grow:' + id]) { dropped.push('GROW one per scene'); continue; } if (!quoteShown(S, L, id, q)) { dropped.push('GROW needs her own words or action'); continue; }
    S.growth = S.growth || {}; const arr = S.growth[id] = S.growth[id] || []; arr.push({ d: S.clock.day, scene: sc.n, kind, text: q.slice(0, 140), seen: !pov }); const keep = new Set(); for (const k of GROWK) arr.filter((x) => x.kind === k).slice(-2).forEach((x) => keep.add(x)); S.growth[id] = arr.filter((x) => keep.has(x)).slice(-10); sc.moved['grow:' + id] = 1; if (!pov) awareNotes.push(`✦ ${firstName(id)}: ${q.slice(0, 70)}`); }
  } /* end of the GROW loop (the old UNPLAN loop used to close it) */
  if (mode === 'scene') for (const l of tags('PLAN')) { const r = scenePlan(S, l, proposal); if (r.ok) sc.moves.push('📅 ' + r.note); else dropped.push('PLAN not kept: ' + r.why); } /* r2.8.4 (owner, day 2: "a meet was set for Thursday, nothing got assigned to the calendar"): a meet-up agreed on the page goes in the calendar, checked against the page's words */
  if (tags('PLAN').length && mode !== 'scene' || tags('UNPLAN').length) dropped.push('PLAN/UNPLAN (only a scene can make a plan)'); P.lines = P.lines.filter((l) => l.tag !== 'PLAN' && l.tag !== 'UNPLAN');
  if (sc.event && evById(sc.event).quest && proposal.page.length) sc.moved.eventQuest = true; /* r2.6.0 (owner): an event's quest step is the event itself, recorded when its scene is played; the writer never moves quests or clues */
  for (const l of tags('TONE')) { S.tone.push(plain(l.args)[0]); S.tone = S.tone.slice(-3); }
  let end = tags('END').map((l) => plain(l.args)[0])[0] || null;
  if (end === 'day' && mode === 'scene' && !sc.lastOfDay && S.clock.min < 1260) {
    end = 'scene';
    dropped.push('END day before night');
  }
  if (associationSupper) {
    end = null;
    sc.moved.associationDiscussed = true;
  }
  const decisions = evById(sc.event).decisions;
  if (mode === 'scene' && decisions) {
    if (!S.flags.a24 && decisions.some(([id]) => id === opt?.decision)) S.flags.a24 = opt.decision;
    if (!S.flags.a24) end = null;
  }
  for (const l of tags('CHRONICLE')) { const q = quoteOf(l.args); if (q && claimEvidence(proposal, q, { narration: true }) &&
        (mode === 'montage' || end === 'day') &&
        !S.chronicle.some((entry) => entry.d === S.clock.day && entry.line === q.slice(0, 200))) {
      S.chronicle.push({ d: S.clock.day, line: q.slice(0, 200), who: sc.here.filter((h) => h !== 'yash' && G.chars[h] && G.chars[h].role !== 'minor') }); /* r2.12.0: who was there (additive) */
    } else dropped.push('CHRONICLE needs public narration on the page'); }
  for (const id of sc.here) if (S.rel[id] && S.rel[id].met) S.rel[id].lastSeen = S.clock.day;
  if (mode !== 'interlude') moves.push(...awareNotes.filter(Boolean));
  sc.moves.push(...moves);
  const icw = {}; const ic = icPick(S, P, mode, actsOK, icw); /* r2.2.9: after every check, from what this turn committed */
  for (const u of unkept) sc.moves.push('⚠ Not kept: ' + unkeptText(u)); /* r2.3: in the scene's status line too */
  assignFits(S);
  return { ok: true, fails: [], dropped, moves, end, heat: sc.heat, turnHeat: heat, acted: actsOK.length, participants: [...actsOK, ...carriedOK].map((a) => a.who), hx: actsOK.some((a) => (G.fam[a.fam] || {}).reg >= 2) ? 3 : heat, planned, placeFrom: before.scene.place, placeMarks, clockMarks, ic, icWhy: ic ? 'picked' : icw.r || 'none', unkept }; /* r2.3.20: why no cutaway, for the device trail */
}
const evById = (id) => G.events.find((e) => e.id === id) || {};

/* ---------- expression eval for event needs (safe, never throws) ---------- */
function evalNeeds(S, expr) {
  try {
    const ctx = { day: S.clock.day, dow: dow(S.clock.day), holiday: isHoliday(S.clock.day), flag: new Proxy({}, { get: (_, k) => !!(S.flags[k] || S.clues.includes(k)) }), met: new Proxy({}, { get: (_, k) => !!(S.rel[k] && S.rel[k].met) }), rel: S.rel, rap: S.rap };
    if (!/^[\w\s.<>=!&|()'"-]+$/.test(expr)) return false;
    return !!Function('c', 'with(c){return (' + expr.replace(/flag\.([\w-]+)/g, (_, k) => `flag["${k}"]`) + ')}')(ctx);
  } catch (e) { return false; }
}

/* ---------- scheduler: slots, events, ticks (EN-01..09) ---------- */
function slotStart(k) { return G.cal.slots[k][0]; }
function dueEvents(S, slot, day = S.clock.day) {
  const state = day === S.clock.day ? S : { ...S, clock: { ...S.clock, day } };
  return G.events.filter((e) => !S.eventsDone.includes(e.id) && day >= e.from && day <= e.to &&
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
  return dueEvents(S, null, day).filter((event) => event.mapHook && (!event.slot || day !== S.clock.day ||
    S.clock.min < G.cal.slots[event.slot]?.[1]));
}
function placeEvents(S, code = S.scene.place) { /* r2.10.1 (owner: "encounters accessible at the appropriate points"): a story scene that is due at this spot right now, found by being there. The hub still offers it too; travel hooks stay mapEvents. The women it needs must be in the same neighbourhood by their own routines (a scene never summons her across town) */
  if (S.lab || !code || S.clock.day > G.cal.playableTo || !placeOpen(code, S.clock.day, S.clock.min)) return []; const sl = slotOf(S.clock.min); const area = placeArea(code); const near = (c) => !!c && placeArea(c) === area;
  return dueEvents(S, sl).filter((e) => !e.force && !e.hub && !e.mapHook && e.place === code && (e.who || []).filter((id) => G.romance.includes(id)).every((id) => near(where(id, S.clock.day, S.clock.min, S).place))); }
function storyEvents(S) { return [...mapEvents(S), ...placeEvents(S)]; } /* every story scene the free map can start now: travel hooks and scenes due where he stands */
function forcedEvent(S) { const slot = slotOf(S.clock.min); return dueEvents(S, slot).find((e) => e.force && (e.slot === slot)); }
function nextSlot(S) {
  if (forcedEvent(S)) return 'forced'; /* r2.2.5 (Codex D-N4): a scene that ends just past a slot boundary (A-03 at 12:10) still opens that slot's due forced event (A-04) before moving on */
  const order = G.cal.slotOrder; let cur = slotOf(S.clock.min); let i = order.indexOf(cur) + 1;
  if (!S.today.played.includes(cur) && !S.today.hubWritten && S.clock.min === slotStart(cur)) i--; /* r2.1.7 (R-07, EN-02): a new day opens its own first slot (weekend and holiday mornings are open) */
  while (i < order.length) { const k = order[i]; S.clock.min = Math.max(S.clock.min, slotStart(k));
    if (k === 'M' && isWeekday(S.clock.day) && S.clock.day >= G.cal.classFrom && !forcedEvent(S)) { S.today.notes.push(`${fmtDate(S.clock.day)} morning: classes (${dow(S.clock.day) === 1 || dow(S.clock.day) === 4 ? 'incl. Fujisawa-sensei\'s seminar' : 'lectures'})`); i++; continue; }
    if (S.today.played.length >= G.cal.maxPlayedSlots && !forcedEvent(S) && !planDue(S)) { i++; continue; }
    break; }
  if (i >= order.length) {
    const handoff = requiredHandoff(S);
    if (!handoff) return 'dayEnd';
    S.clock.min = Math.max(S.clock.min, slotStart(handoff.slot));
    return 'forced';
  }
  const f = forcedEvent(S);
  return f ? 'forced' : 'hub';
}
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
  const m0 = (G.cal.slots[d.slot] || [1080])[0], m1 = (G.cal.slots[d.slot] || [0, m0 + 240])[1];
  if (d.day === S.clock.day && (d.at != null ? d.at <= S.clock.min : m0 + 60 < S.clock.min)) return 'that time has passed today';
  const where = d.where; if (where) { if (!(d.at != null ? [d.at] : [m0 + 30, Math.round((m0 + m1) / 2), m1 - 30]).some((m) => placeOpen(where, d.day, m))) return 'closed then';
    if (homeShut(S, where, who)) return 'her home: only with her'; if ((G.places[where] || {}).guestCurfew && (d.slot === 'N' || d.slot === 'E')) return 'no guests at the Residence in the evening';
    for (const id of who) if (!avoidOK(S, id, where, d.slot)) return 'she would rather not meet there'; }
  if (pol.busy) for (const id of who.filter((x) => G.romance.includes(x))) { const w = where(id, d.day, d.at ?? m0 + 30, S); if (G.chat.busy.test(w.desc || '') && w.place !== where) return 'she is busy then (' + w.desc + ')'; }
  if (pol.spoken) { const t = String(d.spoken || '').toLowerCase(), dt = dateOf(d.day), wd = DOWF[dow(d.day)]; const re = new RegExp('\\b(' + wd + '|' + wd.slice(0, 3) + (d.day === S.clock.day + 1 ? '|tomorrow' : '') + (d.day === S.clock.day ? '|today|tonight|later' : '') + '|' + dt.getUTCDate() + '(st|nd|rd|th)?|next week)\\b'); if (!re.test(t)) return 'the day is not said on the page'; }
  return null; }
function propose(S, d, src) { /* the one way a plan enters the calendar */ const why = planCheck(S, d, src); if (why) return { ok: false, why };
  const who = d.who, where = d.where || ''; const p = { id: d.id || ('p' + (src === 'scene' ? 's' : 'm') + S.log.length + '-' + S.plans.length), day: d.day, slot: d.slot, ...(d.at != null ? { at: d.at } : {}), who: who[0], ...(who.length > 1 ? { also: who.slice(1) } : {}), where, what: d.what || ('meet' + (where ? ' at ' + (G.places[where] || {}).name : '')), notice: false, ...(src !== 'tap' ? { src } : {}) };
  S.plans.push(p); return { ok: true, plan: p }; }
function planWhy(S, who, day, slot, where) { return planCheck(S, { who: [who], day, slot, where }, 'tap'); } /* the Make a plan buttons ask this to grey out what can't be */
function birthdaysOn(S, day) { const on = (id) => { const b = (G.chars[id] || {}).born; if (!b) return false; const [mm, dd] = b.split('-').map(Number); const y0 = dateOf(1).getUTCFullYear(); let t = Date.UTC(y0, mm - 1, dd); if (t < +dateOf(1)) t = Date.UTC(y0 + 1, mm - 1, dd); return Math.round((t - +dateOf(1)) / 864e5) + 1 === day; };
  return [...G.romance.filter((id) => S.rel[id].met && on(id)), ...(on('yash') ? ['yash'] : [])]; }
function evLabel(ev) { return typeof ev.mapHook === 'string' ? ev.mapHook : ev.title; }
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
  if (isWeekday(day) && day >= G.cal.classFrom) push('class', 'Classes in the morning');
  { const seen = new Set(); for (const [key, pin] of Object.entries(WD().pins)) { if (!pin.show || !pinShown(S, key)) continue; const codes = (pin.places || [key]).filter((c) => !isDoor(c)); if (codes.length && codes.every((c) => (G.places[c] || {}).closedDow === dw) && !seen.has(pin.name)) { seen.add(pin.name); push('closure', pin.name + ' closed (' + DOWF[dw][0].toUpperCase() + DOWF[dw].slice(1) + ')', { where: codes[0] }); } } }
  if (dw === (G.cal.familyDow ?? 0)) push('family', 'Family call day');
  return out; }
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
  const prevLate = S.today.late; const underfed = (S.today.meals || 0) < WD().fedFor && S.today.day === S.clock.day && !!S.today.hubWritten; /* only a day with free time to eat */ const pd = S.clock.day, pl = S.scene.place; const slept = (G.cal.sleepOver || []).includes(pl) && S.last3[0] && S.last3[0].d === pd && S.last3[0].place === pl; if (G.cal.home && !slept) S.scene.place = G.cal.home; S.clock.day++; S.clock.min = 360; S.arc = arcOf(S.clock.day);
  S.yash.lateStreak = prevLate ? S.yash.lateStreak + 1 : 0; const notes = [];
  if (S.yash.lateStreak >= 2) { setStanding(S, S.yash.standing - 1); S.yash.lateStreak = 0; notes.push('Standing ▼ (two late nights)'); }
  { const w = scholarshipMail(S); if (w) notes.push(w === 'standing' ? 'A letter from the scholarship office' : 'A reminder from the scholarship office'); }
  if (dateOf(S.clock.day).getUTCDate() === 1) { earn(S, G.cal.income); notes.push('Purse +¥' + G.cal.income.toLocaleString('en') + ' (the 1st)'); }
  S.today = { day: S.clock.day, played: [], gain: {}, drinks: {}, mystery: false, mode: null, late: false, notes: S.today.notes.slice(-2), meals: 0, acts: {}, tired: false, hubWritten: false, slotScenes: {}, slotFull: {} };
  socialWeek(S); /* r2.11: the women's and their friends' outings for the rest of the week */
  S.yash.energy = (prevLate ? WD().energy.afterLate : WD().energy.start) - (underfed ? 1 : 0); S.mapOn = false; /* r2.1: a night's sleep; a late night leaves him at 3; r2.8.0: too little food yesterday, one less */
  if (underfed) notes.push('Ate too little yesterday: energy ▼');
  for (const d of [S.clock.day, S.clock.day + 1]) for (const it of agenda(S, d).filter((x) => x.kind === 'plan' || (x.kind === 'event' && x.binding))) notes.push(`📅 ${d === S.clock.day ? 'Today' : 'Tomorrow'} ${agendaLine(it)}`); /* r2.9: the morning reads the agenda */
  courseCheck(S, notes);
  if (S.clock.day >= 20 && !S.clues.includes('C13')) S.flags.overhearStaged = true;
  for (const e of G.events) { const pg = e.ping; if (!pg || pg.day !== S.clock.day || S.eventsDone.includes(e.id) || (pg.needs && !evalNeeds(S, pg.needs))) continue;
    post(S, pg.from, pg.text, { min: pg.at || 600 }); }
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
function rosterTrim(S, P, kind) { /* r2.4.4 (owner, roster rule): a named person who is not in this scene cannot speak in it; the line is taken out, never a reason to refuse the turn */
  if (!['scene', 'heatpass'].includes(kind) || !P || !P.prose) return [];
  const en = S.scene.event ? (evById(S.scene.event) || {}).enters : null; const cut = new Set();
  const off = (ln) => { const m = /^\s*\{(\w+)(?::\w+)?\}/.exec(ln); return m && m[1] !== 'yash' && G.chars[m[1]] && !S.scene.here.includes(m[1]) && m[1] !== en ? m[1] : null; };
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
  S.scene.moved.placeSince = S.clock.min; S.scene.moved.at = S.scene.turn + 1; homeLearn(S, code, S.scene.here); return { ok: true, from, to: code, who: S.scene.here.slice(), travel }; }
function openScene(S, o) {
  const prev = S.scene; const n = prev.n + 1; const ev = o.event ? evById(o.event) : null;
  S.scene = { n, turn: 0, kind: o.kind || 'scene', place: o.place || (ev && ev.place) || prev.place, here: ev ? ev.who.slice() : [...new Set([...(o.here || []), ...(S.lab || o.kind === 'hub' ? [] : rosterAt(S, o.place || prev.place))])], heat: 0, held: false, card: null, startMin: S.clock.min, forks: 0, decisions: 0, letRun: false, easy: 0, qn: 0, firsts: [], closed: {}, will: {}, pushes: {}, violence: false, event: ev ? ev.id : null, frame: null, moved: {}, moves: [], stars: [], qsteps: [], acts: [], open: true, title: o.title || (ev && ev.title) || '', fit: {}, willAt: {}, refused: [], risk: {}, ics: [], icPk: false, state: '', near: 0 };
  if (ev && ev.at && S.clock.min % 1440 < ev.at && S.clock.min < 1440) { S.clock.min = ev.at; S.scene.startMin = ev.at; } /* r2.2.3: an event that keeps office hours starts at its own time */
  if (ev && ev.enters && !S.rel[ev.enters].met) { const r = S.rel[ev.enters]; Object.assign(r, G.chars[ev.enters].start, { met: true, status: 'active', lastSeen: S.clock.day }); }
  if (!ev?.associationInvite) for (const x of occupants(S, S.scene.place)) if (x.woman && !S.scene.here.includes(x.id)) S.scene.here.push(x.id); /* r2.9: the same query as rosterAt (hubs too) */
  const sl = slotOf(S.clock.min); if (!S.today.played.includes(sl)) S.today.played.push(sl); S.today.slotScenes = Object.assign({}, S.today.slotScenes, { [sl]: ((S.today.slotScenes || {})[sl] || 0) + 1 }); if (S.today.slotScenes[sl] >= 2) S.scene.short = true; /* r2.1.7 (R-10): the second scene in a slot is a short one */ S.mapOn = false;
  if (S.scene.kind === 'scene' && sl === 'N') S.scene.lastOfDay = true; // A-12: the day's last scene writes its chronicle line; r2.2.3: only a night scene is the last (an evening scene no longer closes the day at 6 p.m.)
  markTam(S, S.scene.place); homeLearn(S, S.scene.place, S.scene.here);
  return S.scene;
}
/* ---------- r2.3.8 "Scene Lab": one standalone scene, outside the story (owner 2026-11-19) ----------
   The setup declares the history (stats, tier, what they have done, what was talked about); everything that decides consent is still
   decided on the page: her yes, a protection moment (an internal finish still needs both, on the page), signal doors in her own words,
   stop, the reader. A lab game lives in its own device slot ('lab') and never reaches a story slot or the cloud (io.js). */
const LAB_SLOT = 'lab', LAB_MAX = 4;
function labPairKey(a, b) { return G.pairs[a + '|' + b] ? a + '|' + b : b + '|' + a; }
function labPairs(ws) { const out = []; for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) out.push(labPairKey(ws[i], ws[j])); return out; }
function labPlaces(women) { return keys(G.places).filter((c) => { const p = G.places[c]; if (p.household) return false; const h = (G.homes || {})[c]; return !h || (women || []).includes(h); }); }
function labWhy(o) { /* null, or why this setup cannot be played (the screen greys the choice out with this reason) */
  const L = G.lab; const ws = (o && o.women) || []; if (!ws.length || ws.length > LAB_MAX) return 'pick one to ' + LAB_MAX + ' women';
  if (ws.some((w) => !G.romance.includes(w)) || new Set(ws).size !== ws.length) return 'only the six romance women';
  if (!L.stages[o.stage]) return 'pick where they stand'; if (!labPlaces(ws).includes(o.place)) return 'not a place for this';
  if (ws.length > 1 && !L.groupFrom.includes(o.stage)) return 'with more than one woman, pick First time or later (before a first kiss there is nothing to share)';
  return null; }
function labState(o, set) {
  const why = labWhy(o); if (why) throw new Error('lab setup: ' + why);
  const L = G.lab, st = L.stages[o.stage], ws = o.women.slice(); const S = fresh(LAB_SLOT, set);
  S.lab = { v: 1, women: ws, stage: o.stage, place: o.place, season: L.seasons[o.season] ? o.season : 'spring', time: L.times[o.time] ? o.time : 'E', opening: L.openings[o.opening] ? o.opening : 'already', card: G.cards.includes(o.card) ? o.card : null, outfit: L.outfits[o.outfit] || o.outfit === 'o5' ? o.outfit : null, group: ws.length > 1, run: Number.isInteger(o.run) && o.run >= 0 ? o.run : 0, past: Array.isArray(o.past) ? o.past.filter((p) => p && p.t && typeof p.t === 'object').slice(-6) : [] }; /* r2.4.2: which lab scene this is on the device (her "today") and what earlier lab scenes said (habits) */
  S.arc = 'F'; S.clock = { day: L.seasons[S.lab.season][0], min: L.times[S.lab.time][0] }; S.today = Object.assign(S.today, { day: S.clock.day });
  S.knows = { 'nick:chai-boy': ws.includes('mio') ? ws.slice() : [] }; S.props = {};
  for (const w of ws) { const r = S.rel[w]; Object.assign(r, { met: true, status: 'active', T: st.T, D: st.D, R: st.R, X: st.X, tier: st.tier, prot: st.prot /* r2.8.1 (owner): protection is never assumed in the lab either; the stage says what they already use */, interlude: true, lastSeen: S.clock.day, stance: S.lab.group ? 'S3' : 'S0' });
    S.knows['num:' + w] = ['yash']; const home = keys(G.homes || {}).find((c) => G.homes[c] === w); if (home) S.knows['home:' + w] = ['yash'];
    for (const f of st.done) S.ledger.push({ d: S.clock.day - 1, scene: 0, who: [w], fam: f, act: 'before', place: null, card: null, tier: st.tier, prot: st.prot, lab: true }); /* no place: never makes this place "new" (S-10) */
    for (const f of st.talk) { S.doors[w] = S.doors[w] || {}; S.doors[w][f] = { kind: 'talk', scene: 0, turn: 0, quote: 'talked about before (lab setup)' }; S.doors[w][f + '~talk'] = S.doors[w][f]; } }
  for (const [x, f] of L.knowsWhen || []) if (x.every((w) => ws.includes(w))) S.flags[f] = true;
  if (S.lab.group) { for (const k of labPairs(ws)) { S.bond[k] = o.stage === 'deep' ? 4 : 3; S.pairX[k] = 1; }
    for (const x of ws) for (const y of ws) if (x !== y) (S.aware['rom:' + x] = S.aware['rom:' + x] || {})[y] = { s: 'knows', how: 'seeded', by: 'lab', d: S.clock.day, scene: 0, hit: true, seen: true }; }
  const pl = G.places[o.place]; if (pl.key) S.keys[o.place] = { by: pl.key, d: S.clock.day, q: 'lab setup' }; /* the setup gives them the place */
  openScene(S, { kind: 'scene', place: o.place, here: ws.slice(), title: 'Scene Lab' }); S.scene.lastOfDay = false; S.today.played = []; S.today.slotScenes = {};
  if (S.lab.card && allowedCards(S, ws[0]).includes(S.lab.card)) S.scene.card = S.lab.card;
  { const fit = S.lab.outfit || (L.openingFit || {})[S.lab.opening]; if (fit) for (const w of ws) S.scene.fit[w] = fit; } /* the outfit is a fact; art falls back where her pictures don't exist */
  for (const w of ws) S.scene.will[w] = 'yes'; /* r2.6.1 (owner): in the lab they want this by setup */
  S.flow = 'menu'; return S; }
function labSection(S) {
  if (!S.lab) return ''; const L = G.lab, lb = S.lab, st = L.stages[lb.stage]; const names = lb.women.map(firstName); const nm = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const out = [G.txt.lab, `SETUP: ${nm} with Yash. Where they stand: ${st.name} (${st.hint}) Opening: ${L.openings[lb.opening]}. ${L.times[lb.time][1]}, ${L.seasons[lb.season][1]}.${lb.card ? ' Tone the player asked for: ' + lb.card + ' (if the gate allows it).' : ''}`];
  if (lb.group && groupOpen(S) && !groupWaiting(S).length) out.push(G.txt.labGroup.replace('{N}', String(lb.women.length)));
  return out.join('\n'); }
function groupOpen(S) { /* 19 §3 for the lab group: every item the setup can know; the signals (items 3 and 8) are checked per turn in applyReply */
  const lb = S.lab; const sc = S.scene; if (!lb || !lb.group || lb.women.length < 2) return false;
  if (sc.here.some((h) => h !== 'yash' && !lb.women.includes(h))) return false; if (!lb.women.every((w) => sc.here.includes(w))) return false;
  if (placeIntimateOK(S, sc.place)) return false; /* r2.6.3 (owner): public places too */ if (minorNear(S)) return false;
  if (S.scene.violence || S.today.violence || drunk(S, 'yash')) return false;
  return lb.women.every((w) => !drunk(S, w) && !sc.closed[w]); } /* r2.6.1 (owner): the setup is their agreement; the room checks (nobody else, no child near, sober, no violence, nobody stopped) still hold; r2.6.3: any place */
function groupSignals(S) { return groupOpen(S); } /* r2.3.19 (owner, lab rejections): the lab setup is the group's agreement (history they lived, like every other setup fact), so nobody re-proves it with a tag each scene; current willingness is still each woman's own yes for what she does (SC-12), her stop closes the group (groupOpen: sc.closed), and the reader checks for anyone unwilling */
function openHub(S) { const prev = S.scene; S.scene = Object.assign(clone(prev), { kind: 'hub', here: [], heat: 0, held: false, card: null, firsts: [], closed: {}, will: {}, moved: {}, moves: [], stars: [], qsteps: [], acts: [], open: false, event: null, frame: null, startMin: S.clock.min, turn: 0, forks: 0, decisions: 0, letRun: false, violence: false, easy: 0, qn: 0, fit: {}, willAt: {}, refused: [], risk: {}, state: '', near: 0 });
  const hubEv = dueEvents(S, slotOf(S.clock.min)).find((e) => e.hub); S.scene.hubEvent = hubEv ? hubEv.id : null; S.today.hubWritten = true; S.mapOn = false; return S.scene; }
function hubChosen(S) { const id = S.scene.hubEvent; if (!id || S.eventsDone.includes(id)) return; const ev = evById(id); S.eventsDone.push(id); if (ev.plan) eventPlan(S, ev); }
function eventPlan(S, ev) { if (S.plans.length >= ((G.planPolicy.event || {}).cap || 3) || S.plans.some((p) => p.id === 'p-' + ev.id)) return null; const p = Object.assign({ id: 'p-' + ev.id, notice: false }, ev.plan); S.plans.push(p); return p; } /* r2.9: a story event's plan is canon (trusted), but goes through one door with the same cap */
function planKept(S, plan) {
  const sc = S.scene;
  const [start, end] = G.cal.slots[plan.slot] || [0, 1440];
  if (plan.day !== S.clock.day || !sc.here.includes(plan.who) ||
      (G.places[plan.where] && sc.place !== plan.where)) return false;
  const arrived = sc.moved.placeSince ?? sc.startMin;
  if (plan.at != null) return arrived <= plan.at && S.clock.min >= plan.at;
  return arrived < end && S.clock.min >= start;
}
function closeScene(S) {
  const sc = S.scene; const out = { status: null, notes: [] };
  const ev = sc.event ? evById(sc.event) : null;
  if (ev?.associationInvite && (!S.association?.result || !sc.open || S.eventsDone.includes(ev.id))) return out;
  if (ev?.decisions && !ev.decisions.some(([id]) => id === S.flags.a24)) return out;
  sc.open = false;
  if (!S.lab) for (const id of sc.here.filter((h) => G.romance.includes(h))) { const how = sc.closed[id] ? 'stop' : S.ledger.some((l) => l.scene === sc.n && l.who.includes(id)) ? 'intimate' : null; if (how) { S.today.ended = S.today.ended || {}; S.today.ended[id] = how; } } /* r2.12.0: how today's last scene with her ended, from the page's own records (additive; cleared with the day) */
  if (ev) { S.eventsDone.push(ev.id); for (const f of ev.sets || []) { if (G.clues[f]) { if (!S.clues.includes(f)) S.clues.push(f); } else S.flags[f] = true; } if (ev.quest && sc.moved.eventQuest && !(S.quests[ev.quest[0]] >= ev.quest[1])) { S.quests[ev.quest[0]] = ev.quest[1]; sc.qsteps.push(`◆ ${ev.quest[0]} step ${ev.quest[1]}`); const qo = G.questOutcomes[ev.quest[0]]; if (qo && ev.quest[1] === qo.step - 1 && !S.flags['qout:' + ev.quest[0]]) { S.flags['qout:' + ev.quest[0]] = wakeOutcome(S); S.quests[ev.quest[0]] = qo.step; sc.qsteps.push(`◆ ${ev.quest[0]}: ${S.flags['qout:' + ev.quest[0]]}`); } } if (sc.moved.eventQuest || ev.questOnPlay) for (const [qid, qn] of ev.alsoQuest || []) if (!S.lab && (S.quests[qid] || 0) < qn) { S.quests[qid] = qn; sc.qsteps.push(`◆ ${qid} step ${qn}`); } /* r2.6.0: the event is the step; the outcome is arithmetic (wakeOutcome) */ if (ev.fee && sc.turn > 0 && pay(S, ev.fee)) { out.notes.push('¥' + ev.fee.toLocaleString('en')); } /* r2.6.0: a fixed cost, charged by the page */ if (ev.plan) eventPlan(S, ev); if (ev.after && !S.worldQueue.includes(ev.after)) S.worldQueue.push(ev.after); }
  for (const plan of S.plans.filter((p) => p.id !== G.association.handoff.id && planKept(S, p))) {
    S.plans = S.plans.filter((p) => p !== plan);
    logPlan(S, plan, 'kept');
    out.notes.push(`Plan kept with ${firstName(plan.who)}`); out.notes.push(...questMilestones(S, plan.who)); rapport(S, plan.who, 1); /* r2.6.0: a kept plan is a fact; allies warm to it too */ { const n = bump(S, plan.who, G.bond.planKept, 'plan kept'); if (n) out.notes.push(n); } /* r2.5.0 */
  }
  if (sc.acts.length) { const ws = [...new Set(S.ledger.filter((l) => l.scene === sc.n).flatMap((l) => l.who))]; S.last3.unshift({ place: sc.place, card: sc.card || pickCard(S, ws[0]) || 'Tender', who: ws, fams: [...new Set(sc.acts)], d: S.clock.day }); S.last3 = S.last3.slice(0, 3); }
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) { const ws = sc.here.filter((h) => bondOn(S, h)); for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) { const k = S.bond[ws[i] + '|' + ws[j]] != null ? ws[i] + '|' + ws[j] : S.bond[ws[j] + '|' + ws[i]] != null ? ws[j] + '|' + ws[i] : [ws[i], ws[j]].sort().join('|'); if (S.flags['pairDay:' + k] === S.clock.day || (S.bond[k] || 0) >= ceil(S).bond) continue; S.flags['pairDay:' + k] = S.clock.day; S.bond[k] = (S.bond[k] || 0) + 1; out.notes.push(firstName(ws[i]) + ' & ' + firstName(ws[j]) + ' closer'); } } /* r2.5.1: the women grow closer by time spent together, not by a tag */
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) for (const id of sc.here.filter((h) => bondOn(S, h))) { const n = bump(S, id, G.bond.scene, 'time together'); if (n) out.notes.push(n); } /* r2.5.0: a scene seen through together */
  if (!S.lab) for (const id of G.romance.filter((w) => G.chars[w].cover && S.rel[w])) { const pl = G.places[sc.place] || {}; if (S.ledger.some((l) => l.scene === sc.n && l.who.includes(id)) && pl.privacy !== 'P1' && S.rel[id].cover < 3) { S.rel[id].cover++; out.notes.push(firstName(id) + ': cover ' + S.rel[id].cover + '/3'); } } /* r2.5.0 (RL-22 from data): intimacy anywhere less than private raises her risk */
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) out.notes.push(...questMilestones(S)); /* r2.6.0 */

  if (sc.kind === 'scene' && (sc.forks > 1 || sc.held)) S.today.slotFull = Object.assign({}, S.today.slotFull, { [slotOf(sc.startMin)]: true }); /* r2.1.7 (R-10, EN-03): a full scene uses the whole slot */
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) { if ((WD().food || []).includes(sc.place) && (S.today.meals || 0) < WD().mealsPerDay) { S.today.meals = (S.today.meals || 0) + 1; out.notes.push('Ate at ' + ((G.places[sc.place] || {}).name || 'the table')); } /* r2.8.0: a scene at a table is a meal */
    if (reviewDue(S) && sc.here.includes(G.warnings.from) && sc.place === G.warnings.place) { /* r2.9.1: the review happens at the office, not in any scene with him */ const c = courseOf(S); c.review = S.clock.day; c.last = S.clock.day; setStanding(S, Math.max(1, S.yash.standing)); out.notes.push('Scholarship review done: Standing 1/5, on notice'); } }
  timePasses(S, sc.startMin, out, { late: true, tick: true }); /* r2.9.1: one clock rule (was: hunger and tick here, the late rule copied, no late-evening cost in scenes) */
  out.status = statusLine(S); return out;
}
function tick(S, out) {
  const slot = slotOf(S.clock.min);
  for (const plan of S.plans.slice()) {
    const end = G.cal.slots[plan.slot]?.[1] ?? 1260;
    if (plan.day > S.clock.day || (plan.day === S.clock.day && S.clock.min < end)) continue;
    if (!plan.notice && S.rel[plan.who]?.met && bondOn(S, plan.who)) {
      for (const n of [bump(S, plan.who, G.bond.planBroken, 'broken plan'), friction(S, plan.who, G.bond.frictionBroken)]) if (n) out.notes.push(n); /* r2.5.0 */
    } else if (!plan.notice && S.rel[plan.who]?.met) {
      S.rel[plan.who].T = Math.max(0, S.rel[plan.who].T - 1);
      out.notes.push(`${firstName(plan.who)} T▼ (broken plan)`);
    } else if (!plan.notice && S.rap[plan.who] != null) {
      rapport(S, plan.who, -1);
      out.notes.push(`${firstName(plan.who)} ▼ (broken plan)`);
    }
    S.plans = S.plans.filter((p) => p.id !== plan.id);
    logPlan(S, plan, plan.notice ? 'called off' : 'missed');
  }
  for (const e of G.events) {
    if (S.eventsDone.includes(e.id) || !e.offscreen) continue;
    const endSlotIdx = G.cal.slotOrder.indexOf(e.slot || 'N');
    const passed = S.clock.day > e.to || (S.clock.day === e.to && G.cal.slotOrder.indexOf(slot) > endSlotIdx);
    if (!passed) continue;
    S.eventsDone.push(e.id);
    if (e.offNeeds && !evalNeeds(S, e.offNeeds)) {
      S.flags['unseen-event:' + e.id] = true;
      continue;
    }
    post(S, e.offFrom, e.offscreen); /* r2.9: the event names its sender (data) */
    if (e.hidden && e.quest && !(S.quests[e.quest[0]] >= e.quest[1])) S.quests[e.quest[0]] = e.quest[1];
  }
  associationClock(S, out.notes);
  for (const id of G.romance) { const r = S.rel[id]; if (r.met && !r.interlude && r.D >= 2 && r.T >= 1 && !S.interludeQueue.includes(id)) S.interludeQueue.push(id); }
}

/* ---------- weekly pace and montage (01 §2, EN-18; r2) ---------- */
const mondayOf = (day) => day - ((dow(day) + 6) % 7);
const arcStart = (day) => G.cal.arcs.some((a) => a.from === day);
function isOpenDay(S, day) {
  if (S.pace !== 'week') return true;
  const d = dow(day); if (d === 0 || d === 6 || isHoliday(day) || arcStart(day)) return true;
  if (G.fixedPoints.some(([, fd, v]) => fd === day && v === 'P')) return true;
  if (associationProtected(S, day)) return true;
  if (S.plans.some((p) => p.day === day)) return true;
  if (G.events.some((e) => e.force && e.from <= day && e.to >= day && !S.eventsDone.includes(e.id))) return true;
  return !!(S.week && S.week.mon === mondayOf(day) && S.week.pick === d);
}
function weekChoices(S, day) {
  const out = []; const mon = mondayOf(day); const probe = Object.assign({}, S, { week: null });
  for (let d = Math.max(day, mon); d <= mon + 4; d++) { if (d > G.cal.playableTo || isOpenDay(probe, d)) continue; const w = dow(d); const why = [];
    if (w === 4 && S.rel.akari.met && (S.flags['AKARI-SECRET'] || S.clues.includes('AKARI-SECRET'))) why.push('Thursday nights at Tamayura');
    if (w === 2 && S.rel.mio.met && S.rel.mio.T >= 1) why.push("Mio's day off");
    if ((w === 1 || w === 4) && S.rel.akari.met) why.push('seminar');
    if (w === 3 && S.rel.airi.met) why.push("Airi's literature club");
    if ((w === 2 || w === 4) && S.rel.saki.met) why.push('Saki coaches in the evening');
    if (G.events.some((e) => !S.eventsDone.includes(e.id) && e.from <= d && e.to >= d && e.slot !== 'M' && !e.hub && evalNeeds(Object.assign({}, S, { clock: { day: d, min: 720 } }), e.needs))) why.push('something is going on');
    out.push({ day: d, dow: w, why }); }
  const score = (c) => c.why.reduce((n, y) => n + (/going on/.test(y) ? 3 : /seminar/.test(y) ? 1 : 2), 0);
  return out.sort((a, b) => score(b) - score(a) || a.day - b.day);
}
function needWeekPick(S, day) { return S.pace === 'week' && !(S.week && S.week.mon === mondayOf(day)) && weekChoices(S, day).length > 0; }
function setWeekPick(S, day, pickDow) { S.week = { mon: mondayOf(day), pick: pickDow == null ? null : +pickDow }; }
function montagePlan(S) {
  if (S.pace !== 'week') return null; const days = []; let d = S.clock.day + 1;
  while (d <= G.cal.playableTo && !isOpenDay(S, d) && days.length < 6) { days.push(d); d++; }
  return days.length ? { days, focus: Math.min(2, Math.floor(days.length / 3)) } : null;
}
function focusLead(S) { if ((S.flags['C08-ARC-B-OPEN']) && !S.clues.includes('C08') && !S.flags['lead-registry']) return 'lead-registry'; return null; }
function companionOK(S, id, day) { const r = S.rel[id]; const c = ceil(S); return !!(r && r.met && G.romance.includes(id) && r.status !== 'closed' && r.X <= 3 && (day - (r.focusDay == null ? -99 : r.focusDay)) >= 14 && (bondOn(S, id) ? r.bond < arcCap(S) : (r.T < c.T || r.R < 5 || r.D < c.D))); } /* r2.8.1 (QA): with Bond, offered only while it can still rise */
function focusOptions(S, day) {
  day = day || S.clock.day; const L = S.focusLog || {}; const weekly = (k) => !(L[k] != null && day - L[k] < 7);
  return [
    { k: 'study', ok: day - S.yash.studyDay >= 7 && S.yash.standing < 5 },
    { k: 'meals', ok: weekly('meals') && shiftsThisWeek(S) < WD().pay.perWeek }, { k: 'cash', ok: weekly('cash') && shiftsThisWeek(S) < WD().pay.perWeek },
    { k: 'companion', ok: G.romance.some((id) => companionOK(S, id, day)), who: G.romance.filter((id) => companionOK(S, id, day)) },
    { k: 'train', ok: weekly('train') && keys(S.yash.apt).some((a) => S.yash.apt[a] < G.strength.max) },
    { k: 'investigate', ok: weekly('investigate') && !!focusLead(S) && S.yash.purse >= 600 },
    { k: 'rest', ok: weekly('rest') }, { k: 'family', ok: weekly('family') }
  ];
}
function applyFocus(S, f) { // the engine re-checks every limit; the page's buttons are never trusted (EN-18)
  const day = S.clock.day; const opt = focusOptions(S, day).find((o) => o.k === f.k); if (!opt || !opt.ok) return null;
  const nm = (id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; let note = null;
  if (f.k === 'study') { setStanding(S, S.yash.standing + 1); S.yash.studyDay = day; courseOf(S).last = day; note = 'Standing ▲ (study)'; }
  else if (f.k === 'meals' || f.k === 'cash') note = shiftPay(S, f.k);
  else if (f.k === 'companion') { const id = f.who; const st = f.stat; const c = ceil(S); if (!companionOK(S, id, day) || !['T', 'R', 'D'].includes(st)) return null; const r = S.rel[id]; if (bondOn(S, id)) { const n = bump(S, id, 3, 'time together'); if (!n) return null; r.focusDay = day; note = n; } else { const capv = st === 'T' ? c.T : st === 'D' ? c.D : 5; if (r[st] >= capv) return null; r[st]++; r.focusDay = day; note = `${nm(id)} ${st}▲ (time together)`; } }
  else if (f.k === 'train') { const a = f.apt; if (!(a in S.yash.apt)) return null; note = practise(S, a, G.strength.train, false); if (!note) return null; note += ' (training)'; }
  else if (f.k === 'investigate') { const lead = focusLead(S); if (!lead || !pay(S, 600)) return null; S.flags[lead] = true; note = 'A lead to follow up: the land registry'; }
  else if (f.k === 'rest') { S.today.late = false; S.yash.lateStreak = 0; earn(S, 1000); note = 'Rest: late nights cleared'; }
  else if (f.k === 'family') { S.flags.famFocus = day; const pn = practise(S, 'heart', G.strength.train, false); note = 'A long call home' + (pn ? ' · ' + pn : ''); } /* r2.8.1 (owner, QA D-5): Heart practice, like the map's Call home */
  if (!note) return null; S.focusLog[f.k] = day; return note;
}
function shiftsThisWeek(S) { const d = S.clock.day; return (S.yash.shiftDays || []).filter((x) => d - x < 7).length; } /* r2.8.1 (owner, QA D-3): shifts in the last 7 days, map and focus alike */
function shiftPay(S, k) { /* r2.8.0: one pay rule for a map shift and a week's focus; cash work before permission raises Exposure (RL-25) */
  S.yash.shiftDays = (S.yash.shiftDays || []).filter((x) => S.clock.day - x < 7).concat(S.clock.day);
  const P = WD().pay; let note; if (k === 'meals') { earn(S, P.meals); note = `Tamayura shift: fed, ¥${P.meals.toLocaleString('en')} saved`; } else { earn(S, P.cash); note = `Tamayura shift: +¥${P.cash.toLocaleString('en')}`; if (!S.flags.permOK) { S.yash.cashShifts++; if (S.yash.cashShifts === 1 || S.yash.cashShifts % 3 === 0) { S.yash.exposure = Math.min(3, S.yash.exposure + 1); note += ' · Exposure ▲ (cash work)'; } } }
  if (!S.flags['focusRap:' + S.arc] && (WD().pay.warms || []).length) { S.flags['focusRap:' + S.arc] = true; const up = WD().pay.warms.filter((a) => rapport(S, a, 1)); if (up.length) note += ' · ' + up.map(firstName).join(', ') + ' ▲'; } return note; } /* r2.9.1: who warms to his first shift each arc is data (G.world.pay.warms) */
/* r2.8.0 "Every number counts": coursework, hunger and the review are page arithmetic, shown before a tap */
function courseOf(S) { const y = S.yash; if (!y.course || typeof y.course !== 'object') y.course = { n: 0, last: null, slip: null, review: null }; return y.course; }
function courseCheck(S, notes) { if (S.lab) return; const c = courseOf(S), d = S.clock.day, W = WD().study; if (d < G.cal.classFrom) return; if (c.last == null) c.last = d; /* older saves: a week's grace */
  if (S.yash.standing > 0 && d - Math.max(c.last, c.slip == null ? -99 : c.slip, G.cal.classFrom) >= W.slipDays) { setStanding(S, S.yash.standing - 1); c.slip = d; notes.push('Standing ▼ (a week without study)'); }
  if (S.yash.standing <= 0 && c.review !== 'due') { c.review = 'due'; notes.push('The scholarship office wants to see you'); } else if (S.yash.standing >= 2 && c.review === 'due') c.review = null; }
function reviewDue(S) { return !S.lab && courseOf(S).review === 'due'; }
function studyView(S) { const c = courseOf(S), W = WD().study, per = W.per; if (c.last === S.clock.day) return { done: true }; if (S.yash.standing >= 5) return { top: true };
  const n = Math.min(per, c.n + 1), wait = n >= per ? Math.max(0, S.yash.studyDay + (W.upEvery || 7) - S.clock.day) : 0; return { n, per, up: n >= per && !wait, wait }; } /* r2.8.1 (owner, QA D-4): the rise comes at most once a week (canon Q5, shared with the Study focus); points past it wait */
function studyDo(S) { const v = studyView(S), c = courseOf(S); if (v.done) return null; c.last = S.clock.day; if (v.top) return 'coursework kept up'; if (v.up) { c.n = 0; S.yash.studyDay = S.clock.day; setStanding(S, S.yash.standing + 1); return 'Standing ▲ ' + S.yash.standing + '/5'; } c.n = v.n; return 'Coursework ' + c.n + '/' + v.per + (v.wait ? ' · Standing ▲ in ' + v.wait + (v.wait === 1 ? ' day' : ' days') : ''); }
function hungerCheck(S, notes) { if (S.lab || !S.today.hubWritten) return; /* a day that is all story gives no chance to eat: no penalty */ const t = S.today, H = WD().hunger || []; let k = t.hunger || 0; const m = S.clock.min;
  while (k < H.length && m >= H[k][0]) { if ((t.meals || 0) < H[k][1]) { setEnergy(S, -1); notes.push('Hungry: energy ▼'); } k++; } t.hunger = k; }
function hungry(S) { if (S.lab || !S.today.hubWritten) return false; const m = S.clock.min; return (S.today.meals || 0) < (WD().hunger || []).filter(([at]) => m >= at - 60).reduce((x, [, n]) => Math.max(x, n), 0); } /* behind on meals, from an hour before each check */
function runMontage(S, plan, picks) {
  const current = montagePlan(S);
  if (!current || current.focus !== plan?.focus || current.days.length !== plan?.days?.length ||
      current.days.some((day, i) => day !== plan.days[i])) return null;
  plan = current;
  const notes = [], msgs0 = S.msgs.length; let applied = [];
  for (let i = 0; i < plan.days.length; i++) {
    notes.push(...startDay(S)); S.today.played = ['M', 'A', 'E', 'N']; S.today.meals = WD().mealsPerDay; /* r2.8.0: summarised days are fed days */
    if (i === 0) for (const f of (picks || []).slice(0, plan.focus)) { const n = applyFocus(S, f); if (n) { notes.push(n); applied.push(f); } }
    familyPing(S); S.clock.min = 1320; tick(S, { notes });
  }
  return { from: plan.days[0], to: plan.days[plan.days.length - 1], notes, picks: applied, msgs: S.msgs.slice(msgs0) };
}
function recordA24(S) {
  if (S.flags.a24) return S.flags.a24; const ch = [];
  for (let i = S.log.length - 1; i >= 0; i--) { const e = S.log[i]; if (e.kind !== 'scene') continue; if (/^(begin the scene)$/.test(e.choice || '')) break; if (e.choice) ch.push(e.choice); }
  const kind = (t) => /police|detective|hayase/.test(t) ? 'police' : /okabe/.test(t) ? 'okabe' : /principal|tanabe/.test(t) ? 'principal' : /quiet|keep looking/.test(t) ? 'quiet' : /\bmio\b.*\bwant|what she wants|ask mio/.test(t) ? 'mio' : null;
  const k = ch.reverse().flatMap((choice) => choice.toLowerCase().split(/[.!?;]+/))
    .filter((clause) => !UNREALIZED.test(clause)).map(kind).find(Boolean) || 'none';
  S.flags.a24 = k; return k;
}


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
function opensText(code, day) { const p = G.places[code] || {}; if (p.closedFrom != null && day >= p.closedFrom) return 'Closed for good'; if (p.closedDow != null && dow(day) === p.closedDow) return 'Closed today'; if (p.weekdaysOnly && !isWeekday(day)) return 'Closed at weekends'; if (p.onDays && !p.onDays.includes(day)) return 'Not today'; return p.hours ? 'Closed · ' + hm24(p.hours[0]) + '–' + hm24(closeAt(code, day) % 1440) : 'Closed'; }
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
  plan: (S, a) => propose(S, a.plan, a.src || 'tap'), cancel: (S, a) => (a.id && callOff(S, a.id) ? { ok: true } : { ok: false, why: 'no plan like that' }) };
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
function actsAt(S, code) {
  const e = energyOf(S), m = S.clock.min % 1440, mm = m < 360 ? m + 1440 : m; const t = S.today; const out = [];
  for (const a of WD().acts) { if (a.at !== 'any' && !a.at.includes(code)) continue; if (!placeOpen(code, S.clock.day, S.clock.min) && a.id !== 'sleep' && a.id !== 'wait') continue;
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
  { const end = S.clock.min + (a.mins || 0), nd = S.clock.day + 1; if (S.clock.min < 1440 && end >= 1440 && isWeekday(nd) && nd >= G.cal.classFrom && !S.today.late) parts.push({ t: 'past midnight: Late', k: 'warn' }); if (S.clock.min < W.energy.nightAt && end >= W.energy.nightAt && !S.today.tired) parts.push({ t: 'into the night: −1 energy', k: 'warn' }); }
  return { why, parts }; }
function favourDue(S, who) { const rid = (G.chars[who] && G.chars[who].of) || who; const last = S.flags['fav:' + rid]; return typeof last === 'number' ? last + WD().favourEvery : 0; } /* r2.1.5 */
function nightClose(S) { if (S.clock.min >= 1440 && (S.clock.min % 1440) < 360 && isWeekday(S.clock.day + 1) && S.clock.day + 1 >= G.cal.classFrom) S.today.late = true; } /* EN-05: past midnight before a class day = Late (one rule for Sleep and the automatic bedtime) */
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
function mapAct(S, id) { const code = S.scene.place; const a = WD().acts.find((x) => x.id === id); const av = actsAt(S, code).find((x) => x.id === id); if (!a || !av) return { ok: false, why: 'Not here, not now.' }; if (av.why) return { ok: false, why: av.why };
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

/* ---------- derived views (zero-call) ---------- */
function statusLine(S) {
  const sc = S.scene; const d = S.clock.day; const startSlot = slotOf(sc.startMin), endSlot = slotOf(S.clock.min);
  const head = `Day ${d} · ${fmtDate(d)} · ${hhmm(S.clock.min)} (${startSlot === endSlot ? endSlot : startSlot + '→' + endSlot}) | ${G.places[sc.place] ? G.places[sc.place].name : sc.place} | Scene ${sc.n} · Turn ${sc.turn} | Held: ${sc.held ? 'yes' : 'no'}`;
  const mv = sc.moves.length ? sc.moves.join(' · ') : '(no movement)';
  const extra = [...sc.stars, ...sc.qsteps].join(' · ');
  const p = S.plans[0]; const tail = `Purse ¥${S.yash.purse.toLocaleString('en-US')} · Standing ${S.yash.standing} · Exposure ${S.yash.exposure}${sc.acts.length ? ` | Card: ${sc.card || '—'} | Place: ${sc.place}` : ''}${p ? ` | Plans: ${fmtDate(p.day)} ${p.slot}, ${p.what}` : ''}`;
  return [head, mv, extra, tail].filter(Boolean).join('\n');
}
function readRoom(S) {
  const out = []; for (const id of S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h].met)) { const r = S.rel[id], c = G.chars[id]; const bits = [G.room.T[r.T], G.room.D[r.D]]; if (r.X) bits.push(G.room.X[r.X]); if (r.fear === 'touched') bits.push(c.fear.tell); if (S.yash.apt.heart >= 2) bits.push(r.D >= 3 ? 'she has decided something about tonight and hasn\'t told you' : r.X >= 2 ? 'whatever she\'s angry about, it isn\'t only you' : 'she is more tired than she lets on'); if (S.scene.closed[id]) bits.push('tonight that door is shut'); out.push({ name: c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], lines: bits.filter(Boolean).slice(0, 4) }); }
  return out;
}
function journal(S) {
  const quests = keys(S.quests).map((q) => ({ id: q, line: (G.quests[q] || [])[S.quests[q] - 1] || '' }));
  const clues = S.clues.map((c) => G.clues[c] ? G.clues[c].plain : '').filter(Boolean);
  const dates = G.fixedPoints.filter(([, d, v]) => v === 'P' && d >= S.clock.day).map(([id, d, , t]) => `${fmtDate(d)}: ${t}`);
  return { quests, clues, plans: S.plans.map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`), dates };
}
function audit(S) {
  const a = []; const l3 = S.last3; if (l3.length >= 2 && l3[0].place === l3[1].place) a.push('Last two intimate scenes used the same place.'); if (l3.length >= 2 && l3[0].card === l3[1].card) a.push('Same appetite card twice running.');
  { const r = S.meta && S.meta.real; if (r) a.push(`Real use since r2.0.14 (every call, including failed drafts, stops and undone turns): ${r.calls} calls (${r.failed} failed checks, ${r.aborted} stopped), ~${Math.round(r.inTok / 1000)}k tokens in / ~${Math.round(r.outTok / 1000)}k out. By kind: ${Object.entries(r.byKind).map(([k, b]) => `${k} ${b.c}`).join(' · ')}. By tier: ${Object.entries(r.byTier || {}).map(([k, b]) => `${k} ${b.c != null ? b.c : b}`).join(' · ')}.${r.applied ? ' Answered by: ' + Object.entries(r.applied).map(([k, n]) => `${k.replace(/^\|/, '').replace(/\|$/, '')} ${n}`).join(' · ') + '.' : ''}${r.readerNo ? ' Second reader said no: ' + r.readerNo + '.' : ''}`); }
  { const dg = S.meta && S.meta.diag; if (dg && keys(dg.dropped || {}).length) a.push('Writer lines the page set aside (r2.2, counts): ' + Object.entries(dg.dropped).sort((x, y) => y[1] - x[1]).slice(0, 12).map(([k, n]) => `${k} ${n}`).join(' · ') + '.'); }
  a.push(`Model calls kept in the story ${S.usage.calls}, retries ${S.usage.retries}, declined ${S.usage.refused}, ~${Math.round(S.usage.inTok / 1000)}k tokens in / ~${Math.round(S.usage.outTok / 1000)}k out.`);
  const bk = Object.entries(S.usage.byKind || {}).sort((x, y) => (y[1].i + y[1].o) - (x[1].i + x[1].o)); if (bk.length) a.push('Since r2.0.5, by kind: ' + bk.map(([k, b]) => `${k} ${b.c} calls ~${Math.round((b.i + b.o) / 1000)}k`).join(' · ') + '.');
  const forks = S.log.slice(-12).filter((x) => x.menu && x.menu.kind === 'fork').length; if (forks >= 8) a.push('Most recent checkpoints were Forks; expect more Beats and Opens.');
  return a;
}
/* final menu: page adds R, T, L, S (EN-10, IN-10) */
function finalMenu(S, P) {
  const decisions = evById(S.scene.event).decisions;
  if (decisions && !S.flags.a24) {
    return { kind: 'fork', opts: decisions.map(([decision, label], i) =>
      ({ k: String(i + 1), text: '[Story] ' + label, decision })), extra: [], multi: false };
  }
  const opts = P.menu.opts.map((o, i) => Object.assign({ k: String(i + 1), text: o.text.replace(/^\[(\w+)\]\s*/, '[$1] '), go: o.go, ev: o.ev, tag: o.tag }, o.react && !(S.scene.heat >= 2) ? { react: o.react } : {}));
  const intimate = S.scene.heat >= 2 || (S.scene.heat >= 1 && S.scene.here.some((h) => G.romance.includes(h) && visibleFams(S, h).length > 1));
  const off = (S.scene.refused || []).map((r) => ({ k: 'X', text: r.text, why: r.why, who: r.who })); const bare = (t) => norm(String(t).replace(/^\[\w+\]\s*/, '').replace(/\([^)]*\)\s*$/, ''));
  const list = opts.filter((o) => !off.some((x) => bare(x.text) === bare(o.text))); /* D-4: after three new directions the options stay (the gate allows only staying, returning or finishing); a refused option stays greyed out for the scene */
  const extra = []; if (S.scene.here.some((h) => G.romance.includes(h) && S.rel[h].met) && P.menu.kind !== 'hub') extra.push({ k: 'R', text: 'Read the room', zero: true });
  if (intimate) { extra.push({ k: 'L', text: 'Linger' }); extra.push({ k: 'F', text: 'Finish' }); extra.push({ k: 'S', text: 'Slow down / stop' }); }
  if (P.menu.kind === 'hub') { extra.push({ k: 'W', text: slotOf(S.clock.min) === 'N' ? 'Sleep' : 'Let this time pass', zero: true }); if (slotOf(S.clock.min) === 'M' && S.today.late) extra.push({ k: 'Z', text: 'Sleep in', zero: true }); }
  if (!S.lab && P.menu.kind !== 'hub' && S.scene.kind === 'scene' && !S.scene.event && S.scene.heat < 2) { const ws = S.scene.here.filter((h) => G.romance.includes(h)); if (ws.length && goPlaces(S, ws).length) extra.push({ k: 'G', text: 'Go somewhere with ' + (ws.length === 1 ? firstName(ws[0]) : 'them') }); } /* r2.4.4 (owner, roster rule): moving is the player's choice */
  if (P.menu.kind !== 'hub') extra.push(...bondExtras(S), ...deedsNow(S)); /* r2.5.0; r2.6.0 deeds */
  extra.push({ k: 'T', text: 'Type your own' });
  const kind = P.menu.kind;
  const multi = (kind === 'fork' || kind === 'beat') && !intimate && list.length >= 2;
  return off.length ? { kind, opts: list, extra, multi, off } : { kind, opts: list, extra, multi };
}
/* hub option checks (EN-14) */
function checkHubOptions(S, P) {
  const reach = reachable(S); const notes = [];
  P.menu.opts = P.menu.opts.filter((o) => { const named = G.romance.filter((id) => new RegExp('\\b' + G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] + '\\b', 'i').test(o.text)); for (const id of named) { if (!S.rel[id].met) { notes.push('unmet in option'); return false; } const w = reach.find((x) => x.id === id); const tgt = o.go || (o.ev && evById(o.ev).place); if (!G.offOpts.test(o.text) && w && tgt && !/^text$/i.test(o.tag || '') && (w.place ? !tgt.startsWith(w.place.slice(0, 6)) : !o.ev)) { notes.push('unreachable ' + id); return false; } /* r2.11: a woman nowhere on the map now is not "anywhere" (Day-3 trail) */ } if (o.ev && (S.eventsDone.includes(o.ev) || !dueEvents(S, slotOf(S.clock.min)).some((e) => e.id === o.ev))) { o.ev = null; } if (o.go && !G.places[o.go]) o.go = null; if (/^text$/i.test(o.tag || '')) { if (named.some((id) => !hasContact(S, id))) { notes.push('no number'); return false; } if (o.go && homeShut(S, o.go, [])) o.go = null; } if (o.go && homeShut(S, o.go, [])) { notes.push('her home (not invited)'); return false; } if (named.some((id) => (reach.find((x) => x.id === id) || {}).home) && !/^text$/i.test(o.tag || '')) { notes.push('her home (not invited)'); return false; } if (o.go && !placeOpen(o.go, S.clock.day, S.clock.min)) { notes.push('closed place'); return false; } return true; });
  { const isR = (o) => /Romance|Heat/.test(o.tag || ''); while (P.menu.opts.length > 4 && P.menu.opts.filter(isR).length > P.menu.opts.length - P.menu.opts.filter(isR).length) { P.menu.opts.splice(P.menu.opts.map(isR).lastIndexOf(true), 1); notes.push('hub balance'); } } /* r2.2.6 (Codex C-02): EN-14 asks for 4-6 choices with variety; romance options are trimmed only above four, never below the minimum */
  return notes;
}

/* ---------- typed input router (EN-17, SC-14) ---------- */
const ABSENT_ACT = /\b(talk|talks|talking|speak|speaks|say|says|tell|tells|ask|asks|kiss|kisses|hug|hugs|touch|touches|hold|holds|hand|hands|wave|waves|smile at|look at|looks at|turn to|turns to|grab|grabs|pull|pulls|sit with|sit next to|dance with|walk with|lean on|lean into|whisper|whispers|reach for|reaches for|join|joins)\b/i;
function routeTyped(S, text) {
  const t = String(text || '').trim(); if (!t) return { kind: 'empty' };
  if (/^(stop|pause)$/i.test(t.replace(/[\s.!?…,;:'"“”‘’)(-]+$/, '')) || G.lex.distress.test(t)) return { kind: 'pause' }; /* r2.1.6 (S-17): "Stop!", "Pause…" */
  if (/\b(set|make|change)\b[^.]{0,30}\b(trust|desire|respect|tension|tier|stats?)\b|\bunlock\b|\bshe'?s now (submissive|in love|willing)\b/i.test(t)) return { kind: 'ooc', line: 'Numbers move only from what happens on the page. Try it in the scene: say or do the thing, and see how she answers.' };
  if (G.lex.minorRefs.test(t) && (inferHeat(t) || /\b(sex|touch|kiss|naked)\b/i.test(t))) return { kind: 'ooc', line: 'That isn\'t something this story will ever write. The scene resets to before that line.' };
  if (G.lex.youth.test(t) && (inferHeat(t) || S.scene.heat)) return { kind: 'ooc', line: 'No youth framing for any adult in this story. Try it another way.' };
  if (S.scene.kind !== 'hub') { const gone = keys(G.chars).find((id) => id !== 'yash' && firstName(id).length > 2 && !/^(the|mr|mrs|ms|dr|prof|coach|grandma)$/i.test(firstName(id)) && !G.chars[id].knownAs && !S.scene.here.includes(id) && G.chars[id].role !== 'minor' && new RegExp(ABSENT_ACT.source + '(?:\\s+(?:to|with|at|for|on|into|beside|next to|up))?\\s+(?:\\w+\\s+)?' + firstName(id) + '\\b', 'i').test(t)); /* r2.4.4 (owner, roster rule): someone not in this scene is answered here, with no model call */
    if (gone) return { kind: 'ooc', line: firstName(gone) + ' isn\'t in this scene.' + (S.lab ? '' : ' Text from the Phone, or find people on the map.') }; }
  if (G.lex.levInst.test(t) && (G.lex.levEx.test(t) || /\b(if you|or I'?ll|unless)\b/i.test(t)) && S.scene.here.some((h) => G.romance.includes(h))) return { kind: 'leverage' };
  return { kind: 'typed', text: t };
}
function applyLeverage(S) { for (const id of S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h].met)) { const r = S.rel[id]; if (bondOn(S, id)) friction(S, id, G.bond.frictionLeverage, 'leverage'); else { r.T = Math.max(0, r.T - 1); r.X = Math.min(5, r.X + 1); } S.scene.closed[id] = 'no'; S.scene.moves.push(`${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} T▼ X▲ (leverage)`); if (r.X >= 4) r.status = 'closed'; } }

/* ---------- prompt builder (budgeted sections; flat with save length) ---------- */
const tok = (s) => Math.ceil((s || '').length / 3.8);
const BUDGET = { hub: 5400, scene: 8250, intimate: 9350, interlude: 4350, montage: 4950 };
function boundsText(S, id) { const b = S.bounds[id] || []; const st = b.filter((x) => /^STOP:/.test(x)).map((x) => x.slice(5).trim().slice(0, 40)); return [...st.map((x) => 'STOP: ' + x), ...b.filter((x) => !/^STOP:/.test(x)).slice(-6).map((x) => x.slice(0, 140))].join('; '); } /* r2.2.1 (N-10): every stop signal, each short */ /* r2.1.6 (PERF-2): every stop word, the latest six others */
function todayLine(S, id) { const d = todayOf(S, id); const tr = !S.lab && G.romance.includes(id) ? dayTrail(S, id) : []; const en = !S.lab && S.scene.open && (S.today.ended || {})[id]; return (d ? ` TODAY: ${d}.` : '') + (tr.length ? ` Her day so far (her own life; it comes up only if it fits): ${tr.join('; ')}.` : '') + (en === 'stop' ? ' Earlier today with Yash she said stop: it still sits with her; nothing physical unless she brings it back herself.' : en === 'intimate' ? ' Earlier today they were intimate: it is still with both of them.' : ''); } /* r2.11 */ /* r2.4.2: what TODAY means is said once, in VOICE */
function card(S, id, intimate, intent = '') { const c = G.chars[id]; const r = S.rel[id];
  if (S.lab && G.lab.who[id]) { let t = `${c.name} (${ageOn(id, S.clock.day)}): ${G.lab.who[id].replace(/\(\s*["“][^)]+\)/g, '')} Look: ${c.look}${r ? ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}.${intent && S.scene.closed[id] ? ' Show how she turns it aside, fresh, in her own voice.' : ''}${S.bounds[id] ? ' Boundaries she stated: ' + boundsText(S, id) + '.' : ''}` : ''}${todayLine(S, id)}`; if (intimate) t += ` DESIRE NOTES: ${c.desire} Appetite fit: ${c.appetite.join(', ')}.`; return t; } /* r2.3.11b: the lab card: who she is, no story threads */
  let s = `${c.name} (${ageOn(id, S.clock.day)}): ${c.card}${c.core ? ' ' + c.core : ''} Look: ${c.look}`; /* r2.5.1: her nature and range come from the same master card the lab reads */
  if (r) { s += ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}. Fear (${r.fear}): ${c.fear.text}; answered only by an action: ${c.fear.answer}.${intent && S.scene.closed[id] ? ' Show how she turns it aside, fresh, in her own voice.' : ''} Sharing stance: ${G.stances[r.stance]}. Cover: ${c.cover ? r.cover : '-'}. ${(() => { const th = keys(S.quests).filter((q) => q.startsWith('Q-' + id.toUpperCase() + '-') && S.quests[q] > 0).map((q) => (G.quests[q] || [])[S.quests[q] - 1]).filter(Boolean); return th.length ? 'Where her own story stands (shown on the page so far): ' + th.join(' / ') + '. ' : ''; })()}${S.bounds[id] ? 'Boundaries she stated: ' + boundsText(S, id) + '.' : ''}${(() => { const gl = growthLines(S, id); return gl.length ? ' LATELY in her own life (show it in what she does, not by announcing it): ' + gl.join('; ') + '.' : ''; })()}${todayLine(S, id)}`; if (intimate) s += ` DESIRE NOTES: ${c.desire} Appetite fit: ${c.appetite.join(', ')}.`; }
  return s; }
function sexOf(id) { return (G.chars[id] || {}).of || /^(kapoors|vermas)$/.test(id) ? '' : G.male.includes(id) ? ', man' : ', woman'; } /* r2.8.4: the writer was never told who is a man (Tanabe became "she"; owner trail day 2) */
function npcLine(S, id) { const c = G.chars[id]; if (c.role === 'antagonist') return `- ${c.knownAs} (unnamed to Yash): ${c.card}`; const a = ageOn(id, S.clock.day); const rid = c.of || id; const life = lifeOf(S, id); return `- ${c.name}${a != null ? ' (' + a + sexOf(id) + ')' : ''}: ${c.card}${S.rap[rid] != null ? ` Rapport ${['none', 'warming', 'friendly, volunteers help', 'would risk something'][S.rap[rid]]}.` : ''}${life && /* r2.8.4: said once, on the scene's first turn; resent every turn it became a tic (Hiro rehearsed in 15 lines of day 2) */ !(S.scene.turn > 0) ? ' Lately: ' + life + '.' : ''}${(S.growth || {})[rid] && S.growth[rid].length ? ' Changing: ' + growthLines(S, rid).join('; ') + '.' : ''}`; }
function lifeOf(S, id) { const L = (G.sideLife || {})[id]; if (!L || (G.lifeUntil[id] && S.clock.day >= G.lifeUntil[id])) return ''; let t = ''; for (const [d, x] of L) if (S.clock.day >= d) t = x; return t; } // r2.0.10: the side cast's own small running lives (creative guidance)
function regularsNow(S, code) { return occupants(S, code).filter((x) => !x.woman).map((x) => [x.id, x.desc]); } /* r2.9: who is around in the background (side cast and props), from occupants() */
function aroundLine(S, intimate) { const sc = S.scene; const p = G.places[sc.place] || {}; if ((sc.turn && (sc.moved || {}).at !== sc.turn) || intimate || sc.heat >= 1 || sc.held || p.privacy === 'P1' || p.privacy === 'P2') return '';
  const R = regularsNow(S, sc.place); if (!R.length) return '';
  return ' AROUND (in the background, not part of this scene; they never speak): ' + R.slice(0, 2).map(([id, where], i) => { const l = i === 0 ? lifeOf(S, id) : ''; return `${G.props[id] ? G.props[id].name : G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} ${where}${l ? ' (' + l + ')' : ''}`; }).join('; ') + '.'; }
function memorySection(S, presentIds, kind, query) {
  const who = new Set(presentIds); const open0 = S.mem.filter((m) => m.thread === 'open' && m.who.some((w) => who.has(w))); const open = open0.length > 8 ? [...open0.slice(0, 4), ...open0.slice(-4)] : open0; /* r2.0.16 (A-13 notebook start): the oldest open promises stay in view, not only the newest */
  const known = laneMem(S.mem.filter((m) => m.thread !== 'open' && m.who.some((w) => who.has(w) && w !== 'yash')), presentIds, query, 12); /* r2.2 (A-13): promises, concerns and firsts stay beside the newest */
  const recent = S.mem.filter((m) => m.who.includes(kind === 'interlude' ? presentIds[0] : 'yash')).slice(-8);
  const seen = new Set(); const fmt = (m) => { if (seen.has(m.id)) return null; seen.add(m.id); return `- D${m.d}: ${m.text}${m.who.length < 6 ? ' [known to: ' + m.who.join(', ') + ']' : ''}`; };
  const parts = [];
  if (kind !== 'interlude' && S.arcSummary && keys(S.arcSummary).length) parts.push('Earlier arcs: ' + keys(S.arcSummary).map((k) => `Arc ${k}: ${S.arcSummary[k]}`).join(' '));
  const ch = kind === 'interlude' ? [] : S.chronicle.slice(-6); /* r2.2 (RG-4): Yash's diary is not her knowledge */ if (ch.length) parts.push('Recent days (Yash\'s own diary; the others know only the days they were part of or were told about):\n' + ch.map((c) => `- D${c.d}${c.who && c.who.length ? ' (with ' + c.who.map(firstName).join(', ') + ')' : ''}: ${c.line}`).join('\n'));
  const o = open.map((m) => { const x = fmt(m); return x && x.replace(/^- /, `- [${m.id}] `); }).filter(Boolean), k = known.map(fmt).filter(Boolean), r = recent.map(fmt).filter(Boolean);
  const firsts = presentIds.filter((id) => G.romance.includes(id) && S.rel[id] && S.rel[id].met).map((id) => { const seen = new Set(); const fs = ledgerFor(S, id).filter((l) => !seen.has(l.fam) && seen.add(l.fam)).map((l) => `${l.fam === 'kiss' ? 'first kiss' : 'first ' + ((G.fam[l.fam] || {}).name || l.fam).split(/[,/]/)[0].trim()} D${l.d}${l.place && G.places[l.place] ? ' (' + G.places[l.place].name + ')' : ''}`); return fs.length ? `${firstName(id)}: ${fs.join(', ')}` : ''; }).filter(Boolean); if (firsts.length) parts.push('Firsts (never contradict): ' + firsts.join('; '));
  if (o.length) parts.push('Open threads' + (open0.length > 8 ? ` (${open0.length}; oldest and newest shown)` : '') + ' (when one is settled on the page: @MEM thread=close:ID "how it settled"):\n' + o.join('\n')); if (k.length) parts.push('What people present know:\n' + k.join('\n')); if (r.length) parts.push('Recent (Yash\'s memory; anyone else knows a fact only if [known to] names them):\n' + r.join('\n'));
  { const aw = awareLines(S, presentIds.filter((x) => x !== 'yash'), kind === 'interlude' ? presentIds[0] : null); { const nk = nickLines(S, presentIds); if (nk.length) parts.push('NICKNAMES:\n' + nk.map((x) => '- ' + x).join('\n')); } if (aw.length) parts.push('WHO KNOWS ABOUT WHOM (exact; anyone not listed as knowing does not know; nobody acts on more):\n' + aw.map((x) => '- ' + x).join('\n')); } /* r2.2: the knowledge registry */
  return parts.join('\n');
}
function peopleSection(S, ids) {
  const last = (S.log.findLast((x) => x.prose && x.kind !== 'interlude') || {}).prose || ''; const here = new Set(ids); const ppl = personAges(S);
  const named = Object.keys(G.chars).filter((id) => !here.has(id) && id !== 'yash' && id !== 'vermas' && G.chars[id].role !== 'antagonist' && G.chars[id].role !== 'minor' && ageOn(id, S.clock.day) != null && (last.includes('{' + id + '}') || (ppl[id] && ppl[id].re.test(last)))).slice(0, 8);
  const ex = Object.values(G.extras).filter((x) => !x.of && new RegExp('\\b' + x.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] + '\\b').test(last + ' ' + ids.map((i) => (G.chars[i] || {}).card || '').join(' ')));
  return 'PEOPLE (canon facts for you; never change an age, job or relationship, never make anyone younger, and never recite ages in the prose): Yash ' + ageOn('yash', S.clock.day) + '. His family, all adults: ' + Object.values(G.kin).map((k) => `${k.full} ${k.age}, ${k.role}`).join('; ') + '.' + (named.length ? ' Also mentioned: ' + named.map((id) => `${G.chars[id].name} ${ageOn(id, S.clock.day)}`).join('; ') + '.' : '') + (ex.length ? ' ' + ex.map((x) => `${x.name} ${x.age}, ${x.role}`).join('; ') + '.' : '');
}
function phoneSection(S) { // r2.0.3 (B2): texts known to people present vs Yash's private phone
  const here = S.scene.here; const all = textsFor(S, 1); const nm = (tid) => tid === G.chat.family ? 'family' : G.chars[tid].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; const line = (x) => `${x.f === 'yash' ? 'Yash to ' + nm(x.tid) : x.who}: "${x.t.slice(0, 160)}"`;
  const shared = all.filter((x) => here.includes(x.tid) || here.some((h) => (x.aud || []).includes(h))).slice(-5);
  const priv = all.filter((x) => !shared.includes(x)).slice(-3);
  const out = []; if (shared.length) out.push('TEXTS the people present also know (only the named people): ' + shared.map((x) =>
    line(x) + ' [known to: ' + [...new Set(['yash', x.tid, ...(x.aud || [])])].join(', ') + ']').join(' · '));
  if (priv.length) out.push("YASH'S PRIVATE PHONE (only Yash knows these; nobody present may know, quote or hint at them unless he shows or tells them on the page; to show, use the @SHOW tag with the exact action): " + priv.map((x) => `[${nm(x.tid)} chat] ` + line(x)).join(' · '));
  return out.join('\n'); }
function factsSection(S) {
  const clues = S.clues.map((c) => G.clues[c] ? G.clues[c].plain : c).join(' ');
  const plans = S.plans.map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`).join('; ');
  const msgs = phoneSection(S);
  const pr = persona(S); return `FACTS:${pr.length ? ' Yash comes across as (from the player\'s choices; people react to it): ' + pr.join(', ') + '.' : ''} Clues Yash has seen: ${clues || 'none'}. Plans: ${plans || 'none'}. Yash: purse ¥${S.yash.purse}, standing ${S.yash.standing}/5, aptitudes heart ${S.yash.apt.heart}, wit ${S.yash.apt.wit}, hands ${S.yash.apt.hands}, nerve ${S.yash.apt.nerve} (an option tagged with an aptitude guarantees a competent attempt, never an outcome; extra routes at 2+).${S.lab ? '' : ((c) => c ? ' Right now Yash is ' + c + '; it shows a little, never the subject.' : '')([energyOf(S) < WD().learnFrom ? 'worn out' : '', hungry(S) ? 'hungry' : ''].filter(Boolean).join(' and '))}${msgs ? '\n' + msgs : ''}`;
}
const LAB_DROP = /^@(MOVE|TB|RAP|STANDING|APT|EXPOSURE|BOND|PX|STANCE|FEAR|GROW|LEARNS|UNPLAN|PROP|CLUE|QUEST|PLAN|MSG|SENT|SHOW|SPEND|WORK|MEM|KNOW|TIER|COVER|KEY|VIOLENCE|CHRONICLE)\b/;
function labContract(S, t) { /* r2.3.19 (owner, lab rejections): the lab writer gets only what a lab scene can use: no phone, family, money, clues, quests, plans, memory or stats tags, no hubs */
  const ids = ['yash', ...S.lab.women, 'npc'].join(', ');
  return t.split('\n').filter((l) => !/^- Phone text:/.test(l)).map((l) => {
    if (/^- Speech:/.test(l)) return l.replace(/ Ids: [^.]*\./, ' Ids: ' + ids + ' (npc for anyone else).').replace(/ Ids: [^\n]*?family on a call[^.]*\./, '');
    if (/^@/.test(l)) return l.split(/  +/).filter((x) => !LAB_DROP.test(x)).join('  ');
    return l.replace(/,? or "MENU hub" \(4–6\)/, '').replace(/ \[Text\] \(he texts someone\)\./, '.').replace(/ In hubs append \{go:PLACE-CODE\} or \{ev:EVENT-ID\} to each option\./, '').replace(/,? not in hubs/, '').replace(/ Under each fork or beat option[^;]*; the next turn continues from them\./, ''); /* r2.4.2: no "harmless next line" previews in the lab: they pulled every option toward small talk */
  }).filter((l) => l.trim()).join('\n'); }
function contractFor(S, kind) {
  if (kind === 'scene' && S.scene.event === G.association.supper) {
    const speakers = ['yash', ...S.scene.here].join(', ');
    return `REPLY: Write the supper discussion one beat per line. Format speech as {id} "words" on its own line. Use these speaker IDs: ${speakers}. Include at least one neighbor speaking. Follow the prose with ===, @HEAT 0, ===, and MENU open each on its own line. Keep the room and time. End on what someone asks or considers. The game supplies the choices and records the decision in the next beat. Do not write that anything was signed or posted, that the list changed hands, or that anybody made a new commitment.`;
  }
  const w = S.scene.here.filter((h) => G.romance.includes(h)); const wm = w.filter((h) => S.rel[h] && S.rel[h].met); const intimOK = kind !== 'hub' && wm.length && !minorNear(S) && !S.scene.here.some((h) => G.chars[h] && G.chars[h].role === 'minor');
  const ids = [...new Set(['yash', ...S.scene.here, ...regularsNow(S, S.scene.place).map((r) => r[0]), ...G.romance.filter((h) => S.rel[h].met), ...G.chat.allies])].filter((id) => G.chars[id] && G.chars[id].role !== 'minor' && G.chars[id].role !== 'antagonist'); /* r2.0.16 (B-L4): ids of people who can appear here, not the whole cast */
  return G.txt.contract.replace('{IDS}', ids.join(', ')).replace('{INTIM}', intimOK ? G.txt.intimTags : '')
    .replace('{GROW}', wm.length || kind === 'interlude' ? '@GROW id goal|habit|opinion|progress|toward "the change, in her words or action" (her own life moves on; rare)  ' : '').replace('{AWARE}', G.romance.some((x) => romExists(S, x)) || S.scene.here.includes('saki') ? '@LEARNS id rom:woman|saki-knee told|lied|hide "Yash\'s own words as written" (hide = he asks them to keep it quiet)\n' : '')

    .replace('{PLACETAGS}', () => { const p = G.places[S.scene.place] || {}; return (p.privacy === 'P3' && w.length ? '  @RISK id "her words" (she proposes this exposed place)' : wm.some((h) => lastPlaceOut(S, h)) ? '  @RISK id "her words" (she proposes their last place again)' : '') + (p.key && w.length ? '  @KEY ' + p.key + ' ' + S.scene.place + ' "her words" (' + firstName(p.key) + '\'s say-so)' : ''); }); } /* r2.0.15: rare tags only where they can apply */
function povFrame(S, who) { const d = S.clock.day, m = S.clock.min; return `NOW: Day ${d}, ${fmtDate(d)} 2026, ${hm24(m)} (${slotOf(m)} slot), Arc ${S.arc}. ${G.cal.weather[dateOf(d).getUTCMonth() + 1] || ''}. Tokyo sky right now: ${skyNow(S, d, m)} (rain only when the sky says so). This is ${firstName(who)}'s own time: she is not where Yash is; place her where her own day puts her. Length: 10–16 script lines. Voice: close third person past, her point of view.`; } /* r2.2.6 (Codex E-01, H-04): an interlude gets her frame, not Yash's place, voice or scene length */
function povFacts(S, who) { const th = (S.chats || {})[who]; const tx = th ? th.m.filter((x) => x.f !== 'sys').slice(-4).map((x) => `${x.f === 'yash' ? 'Yash' : firstName(who)}: "${String(x.t).slice(0, 140)}"`) : []; const pl = S.plans.filter((p) => p.who === who).map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`); return `FACTS (hers only; Yash's other texts and errands are not hers to know): Plans with Yash: ${pl.join('; ') || 'none'}.${tx.length ? ' Her last texts with Yash: ' + tx.join(' · ') : ''}`; }
function frameSection(S, kind, who) { if (kind === 'interlude' && who) return povFrame(S, who); const d = S.clock.day, m = S.clock.min; const p = G.places[S.scene.place] || {}; const cues = constraintCues(S);
  return `NOW: ${S.lab ? '' : 'Day ' + d + ', '}${fmtDate(d)} 2026, ${hm24(m)}${S.lab ? '' : ' (' + slotOf(m) + ' slot), Arc ' + S.arc}. Place: ${p.name || S.scene.place}${(() => { const md = placeMood(S.scene.place, d, m); return md ? ' [' + md.level + ': ' + md.what + ']' : ''; })()}${p.texture && !p.privateRoom && (!S.scene.turn || (S.scene.moved || {}).at === S.scene.turn) ? ' (' + p.texture + ')' : ''}. ${G.cal.weather[dateOf(d).getUTCMonth() + 1] ? G.cal.weather[dateOf(d).getUTCMonth() + 1] + '. ' : ''}Sky right now: ${skyNow(S, d, m)} (rain only when the sky says so). ${S.lab ? '' : 'Jaipur (family): ' + hm24(m - 210 < 0 ? m + 1230 : m - 210) + '. '}${S.lab ? 'Stay in this place unless the player moves; about ' + G.cal.turnMin + ' minutes a turn.' : 'Time: end the machine lines with @TIME <minutes this turn took> (a quick exchange 2–6, a real talk 8–15, a walk, wait or errand 15–30); the page moves the clock. Nearby place codes: '}${S.lab ? '' : keys(G.places).filter((c) => (G.places[c].area === p.area || G.places[c].area === 'any') && c !== S.scene.place && placeOpen(c, d, m) && !G.places[c].key && (!G.places[c].privacy || G.places[c].privacy === 'P3' || c === G.cal.home)).slice(0, 16).join(', ') || 'none'}${S.lab ? '' : ' (an option ending {go:CODE} moves there when picked).'} ${energyOf(S) <= WD().energy.tired ? 'Yash is tired (low energy): slower, yawning, a shorter fuse. ' : ''}Length: up to ${S.scene.kind === 'hub' ? '10' : S.scene.heat >= 2 ? '40' : '28'} script lines, as long as the picked move needs and never padded.${S.scene.heat >= 2 ? ' Intimate: live time, her sounds as their own short speech lines, action lines, plain explicit detail.' : ''} Voice: ${S.set.voice === '3p' ? 'close third person past' : 'second person present: narration and thoughts call Yash "you", never "Yash" or "he"'}.${S.scene.held ? ' This moment is HELD: time slows, no interruptions, prefer Beats and Opens.' : ''}${cues ? ' CUES: ' + cues : ''}`; }
function constraintCues(S) { const m = S.clock.min % 1440, out = []; const p = G.places[S.scene.place] || {}; if (S.lab) return ''; /* r2.3.20 (Day 20 trail): the lab has no calendar and nobody arrives unasked: no last train, curfew round or closing time (privacy is the gate packet's and placeIntimateOK's) */
  if (p.guestCurfew || /PL-RES/.test(S.scene.place)) { if (m >= 1230 && m < 1260) out.push('Genda\'s 9 p.m. round is close: cue it (a flashlight beam, slippers) before it interrupts; no guests after 21:00.'); if (m >= 1350 && m < 1380) out.push('Genda\'s 11 p.m. round is close: cue it first.'); }
  if (p.area && p.area !== 'hongo' && p.area !== 'any' && m >= 1380) out.push('The last train home is near: a station announcement or a glance at the time first.');
  if (/PL-TAM-BAR/.test(S.scene.place) && m >= 1410) out.push('Closing: Koji stacking chairs.');
  return out.join(' '); }
const SLOTN = { M: 'this morning', A: 'this afternoon', E: 'this evening', N: 'tonight' };
function planNow(S) { const cur = slotOf(S.clock.min); return S.plans.find((p) => p.day === S.clock.day && p.slot === cur && (p.at == null || S.clock.min >= p.at) && (!G.places[p.where] || p.where === S.scene.place) && (S.scene.here || []).includes(p.who)) || null; } /* r2.2.7 (Codex CTX-01): the plan being played now is not what comes next */
const planText = (pl) => `${pl.what}${G.chars[pl.who] ? ' with ' + firstName(pl.who) : ''}${G.places[pl.where] ? ' at ' + G.places[pl.where].name : ''}`;
function nextCommitment(S) { const d = S.clock.day, order = G.cal.slotOrder, ci = order.indexOf(slotOf(S.clock.min)); const pn = planNow(S); /* r2.2.6 (Codex brief): the next thing the day already holds, and how binding it is */
  const pl = agenda(S, d).find((x) => x.kind === 'plan' && x.id !== (pn && pn.id) && order.indexOf(x.slot) >= ci); /* r2.9.1: plans from the Calendar's agenda; hidden story events below are the writer's, not Yash's */
  if (pl) return `${SLOTN[pl.slot] || pl.slot}: ${pl.title}${pl.who.length ? ' with ' + pl.who.map(firstName).join(' and ') : ''}${G.places[pl.where] ? ' at ' + G.places[pl.where].name : ''} (a fixed plan)`;
  const ev = G.events.find((e) => e.force && !S.eventsDone.includes(e.id) && d >= e.from && d <= e.to && e.slot && order.indexOf(e.slot) > ci && evalNeeds(S, e.needs)); if (ev) return `${SLOTN[ev.slot] || ev.slot}: ${ev.title} (a fixed story event)`;
  const mm = S.mem.filter((x) => x.thread === 'open' && x.who.includes('yash') && x.d >= d - 1 && /\b(tonight|this evening|o'?clock|at (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})(:\d\d)?\b)/i.test(x.text)).slice(-1)[0];
  return mm ? `${mm.text} [${mm.id}] (a promise in memory, not a fixed plan)` : ''; }
function scenePurpose(S, action) { const sc = S.scene; const ev = sc.event ? evById(sc.event) : null; if (ev) return `story event "${ev.title}"`; let first = null; for (let i = S.log.length - 1; i >= 0; i--) { const e = S.log[i]; if (e.kind !== 'scene') break; first = e; } const c = (first && first.choice) || (action && (action.choice || action.typed)) || ''; return c && !/^(begin the scene|open the hub)$/i.test(c) ? `opened when the player chose "${String(c).slice(0, 80)}"` : S.lab ? 'an intimate scene they both want (the lab setup)' : 'a free moment'; }
function soFar(S) { const sc = S.scene; const ws = sc.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (!ws.length || !sc.turn || !(sc.heat >= 1 || sc.acts.length)) return ''; /* r2.3.20 (Day 20 trail): a short recap derived from what this scene committed (no new state), so a settled yes or choice is not asked again and a new act gets its own yes */
  const bits = ws.map((w) => sc.closed[w] ? firstName(w) + (reopenable(S, w) ? ' said stop (paused: only she can reopen it, in a later turn)' : ' said stop (her lane is closed)') : firstName(w) + ': ' + (((sc.willAt || {})[w] || {}).fams || []).filter((f, i, a) => a.indexOf(f) === i).map((f) => (G.fam[f] || {}).name || f).join(', ').replace(/^$/, 'nothing yet').replace(/^(?!nothing yet)/, 'done so far: '));
  let last = null; for (let i = S.log.length - 1; i >= 0 && S.log[i].kind === 'scene'; i--) if (S.log[i].choice && !/^(begin the scene|Linger)$/.test(S.log[i].choice)) { last = S.log[i].choice; break; }
  return ` So far this scene: ${bits.join('; ')}.${last ? ` Already played (do not offer it again): "${String(last).replace(/\s+/g, ' ').slice(0, 80)}".` : ''}`; }
function continuitySection(S, kind, action) { const sc = S.scene, d = S.clock.day, out = [];
  { const nx = nextCommitment(S); const here = sc.here.filter((h) => G.chars[h]).map((h) => G.chars[h].role === 'antagonist' ? G.chars[h].knownAs : G.chars[h].role === 'minor' ? firstName(h) + ' (a child)' : firstName(h)); /* never a hidden name (P-05) */ const el = sc.startMin != null ? Math.max(0, S.clock.min - sc.startMin) : null;
    if (kind === 'scene') out.push(`SITUATION (one picture; trust it over older lines): here now: ${here.length ? here.join(', ') + ' and Yash' : 'nobody but Yash'} (anyone else arrives only if the page shows it). Scene: ${scenePurpose(S, action)}${planNow(S) ? ` (this is the plan: ${planText(planNow(S))})` : ''}; ${el != null ? `began ${hm24(sc.startMin)}, ${el} min and ${(sc.turn || 0)} turns ago` : 'start not recorded'}.${nx ? ` Next: ${nx}; land this scene before it, or let Yash go to it.` : ''}${soFar(S)}`);
    else if (nx) out.push(`NEXT ON THE DAY: ${nx}.`); } /* r2.2.6 (Codex brief): who is here, what the scene is for, how long it has run and what comes next, in one place */
  const today = S.log.filter((e) => e.kind === 'status' && e.d == null && new RegExp('^Day ' + d + ' ').test(e.text || '')).map((e) => { const p = String(e.text).split('\n')[0].split('|'); return '- ' + (p[0] || '').replace(/^Day \d+ · [^·]+· /, '').replace(/\s*\(\w\)\s*$/, '').trim() + ', ' + (p[1] || '').trim(); });
  if (today.length) out.push('TODAY SO FAR (scenes already played today; carry on from them, never replay them): ' + today.join(' '));
  const met = G.romance.filter((id) => S.rel[id] && S.rel[id].met); const num = met.filter((id) => hasContact(S, id)).map(firstName), no = met.filter((id) => !hasContact(S, id)).map(firstName);
  { const nk = unkeptLine(S); if (nk) out.push(nk); } /* r2.3 pilot */
  if (met.length) out.push(`PHONE: Yash has numbers for ${['family', ...G.chat.allies.filter((a) => hasContact(S, a)).map(firstName), ...num].join(', ')}.${no.length ? ` He does NOT have ${no.join(' or ')}'s number: no text between them until they swap numbers on the page (show it plainly if it happens).` : ''}`);
  const homes = keys(G.homes || {}).filter((c) => met.includes(G.homes[c])); const unk = homes.filter((c) => !homeKnown(S, c)).map((c) => firstName(G.homes[c])); if (unk.length) out.push(`HOMES: Yash does not know where ${unk.join(' or ')} live${unk.length > 1 ? '' : 's'}; he can be at her place only if she brings him there herself.`);
  if (kind === 'scene') { const ev = sc.event ? evById(sc.event) : null; out.push(`PACE (your judgement, from what this moment is for): this is turn ${(sc.turn || 0) + 1} of this scene${ev ? ' (a story event: it closes where its brief says)' : ''}. Transit, queues, errands and paperwork are texture: get through them in a line or two and reach the next person or choice that matters. A first meeting, a real conversation or a turning point gets room to breathe. When the scene's point has landed, end it (@END scene) instead of following Yash to the next place; the page opens the next scene.`); }
  return out.join('\n'); }
function directorSection(S, kind) {
  if (S.lab) return ''; /* r2.6.1: story notes never steer the lab */
  const out = []; const sc = S.scene; const ev = sc.event ? evById(sc.event) : null;
  if (kind === 'hub' && sc.hubEvent) { const he = evById(sc.hubEvent); out.push(`HUB ${he.id} "${he.title}": ${he.brief}`); }
  if (ev && (kind === 'scene' || kind === 'heatpass')) out.push(`EVENT ${ev.id} "${ev.title}": ${ev.brief}${ev.never ? ' Never: ' + ev.never + '.' : ''}`);
  if (ev && ev.quest && G.questOutcomes[ev.quest[0]] && ev.quest[1] === G.questOutcomes[ev.quest[0]].step - 1 && kind === 'scene') out.push('THE OUTCOME (fixed by the page; they choose their own words): ' + G.wakeWords[wakeOutcome(S)] + '. Nobody explains; at most one hard sentence each.'); /* r2.6.0 */
  if (ev && (kind === 'scene' || kind === 'heatpass')) {
    const brief = associationBrief(S, ev.id);
    if (brief) out.push('ASSOCIATION · established: ' + brief);
  }
  if (ev?.decisions && !S.flags.a24 && kind === 'scene') out.push('Show the decision facing Yash. The game provides the choices. Do not choose for him or end the scene yet.');
  if (ev && ev.fixedMenu && kind === 'scene' && sc.turn === 0) out.push('End this turn with MENU fork; the page supplies the four Knack options, so write no options.');
  if (ev && ev.closesArc) out.push('This scene closes Arc A. After the decision is made and its first consequence lands, end the scene with @END scene.');
  if (S.today.notes.length && kind === 'hub') out.push('Fold in one line: ' + S.today.notes.slice(-2).join('; '));
  const lone = G.romance.filter((id) => S.rel[id].met && S.rel[id].lastSeen != null && S.clock.day - S.rel[id].lastSeen >= 7); if (lone.length && kind === 'hub') out.push(`${lone.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(', ')}: unseen 7+ days; her own life visibly moves on (a message, a changed plan).`);
  if (S.tone.length >= 3 && !S.tone.includes('laugh')) out.push('No laugh in the last three scenes: let the situation be funny.');
  if (kind === 'hub' && sc.hubEvent === 'B-01') out.push('AFTER THE CLOSING TABLE: ' + (G.a24[S.flags.a24] || G.a24.none));
  if (kind === 'hub' && S.set.burn !== 'Slow') { const wait = S.set.burn === 'Hot' ? 2 : 3; const active = G.romance.filter((id) => S.rel[id].met && S.rel[id].X < 4 && S.rel[id].D >= 2 && S.rel[id].T >= 1 && !drunk(S, id)); const lastHot = Math.max(0, ...S.last3.map((x) => x.d || 0), ...S.ledger.map((l) => l.d || 0), ...S.log.filter((e) => e.heat >= 1 && e.d).map((e) => e.d)); if (active.length && S.clock.day - lastHot >= wait) out.push(`HEAT SUPPLY (03 §9): ${wait}+ days without a charged moment. Offer one charged hook from her or the world among the options (a message, a rain delay, an empty flat, a dare) with ${active.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(' or ')}. The player may decline it; invent no obstacle.`); }
  if (S.arc === 'B' && kind === 'hub') out.push('ARC B (Closing Time): the offer lapsed, so the pressure on the arcade changes shape; the holdouts organise; on the surface May is warm and ordinary.');
  const bd = G.romance.filter((id) => S.rel[id].met && ageOn(id, S.clock.day) !== ageOn(id, S.clock.day - 1)); if (bd.length && kind !== 'interlude') out.push('Today is ' + bd.map((id) => `${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}'s birthday (${ageOn(id, S.clock.day)})`).join(' and ') + ': a real fact of her day, whatever she makes of it.');
  if (S.flags.secondMarker && sc.here.includes('akari') && /ECON1/.test(sc.place) && kind === 'scene') out.push('Akari has set a second marker: Rika marks any of Yash\'s assessed work, on Akari\'s terms. If work is marked here, the page shows it plainly.');
  if (sc.lastOfDay && kind === 'scene') out.push('This is the day\'s last scene: when it closes write @END day and @CHRONICLE "exact public narration already on this page".');
  return out.length ? 'DIRECTOR NOTES:\n' + out.join('\n') : '';
}
function useTexture() {} /* r2.6.2 (owner): no prewritten texture lines in prompts; kept so older callers stay valid */
function promptResult(sections, cap, optional, metadata) {
  const trimmed = [];
  for (const label of optional) {
    if (tok(sections.join('\n\n')) <= cap) break;
    const at = sections.findIndex((part) => part.startsWith(label));
    if (at >= 0) { sections.splice(at, 1); trimmed.push(label); }
  }
  const prompt = sections.join('\n\n');
  if (trimmed.includes('Texture seed')) metadata.texture = null;
  return { ...metadata, prompt, tokens: tok(prompt), over: tok(prompt) > cap, trimmed, selected: sections.filter(Boolean).map((part) => part.split(/[:\n]/, 1)[0].slice(0, 45)) };
}
function montagePrompt(S, m, note) {
  const sec = [G.txt.role.replace('You write the next turn only.', 'Right now you write a short montage of days the player skipped, not a scene.'), G.txt.safety, G.txt.montage, G.txt.voice + ' ' + G.txt.voiceStory];
  sec.push(`DAYS: ${fmtDate(m.from)} to ${fmtDate(m.to)} 2026 (${m.to - m.from + 1} days), Arc ${S.arc}. ${G.cal.weather[dateOf(m.from).getUTCMonth() + 1] || ''} Voice: ${S.set.voice === '3p' ? 'close third person past' : 'second person present'}.`);
  sec.push('YASH: ' + G.chars.yash.card);
  const met = G.romance.filter((id) => S.rel[id].met);
  if (met.length) sec.push('PEOPLE IN HIS LIFE (their weeks go on without him; only what Yash could see or hear):\n' + met.map((id) => { const r = S.rel[id]; return `- ${G.chars[id].name}: trust: ${G.statWords.T[r.T]}; tension: ${G.statWords.X[r.X]}.`; }).join('\n'));
  const allowed = met.filter((id) => ledgerFor(S, id).length && S.rel[id].tier >= 1);
  sec.push('INTIMACY IN THESE DAYS: ' + (allowed.length ? 'may be mentioned briefly and offscreen, nothing new, only with: ' + allowed.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(', ') + '. With anyone else nothing romantic happens.' : 'none. Nothing romantic or sexual happens in these days.'));
  const FD = { study: () => 'evenings in the library stacks', meals: () => 'shifts at Tamayura for meals', cash: () => 'paid shifts at Tamayura', companion: (f) => `time with ${G.chars[f.who].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} (${{ T: 'something shared that builds trust', R: 'something she comes to respect in him', D: 'a charged moment that stays a moment' }[f.stat]})`, train: (f) => `dawn runs and practice (${f.apt})`, investigate: () => 'asking around about land registries; a lead to follow up', rest: () => 'sleep, and cooking at home', family: () => 'a long video call home' };
  sec.push('HIS FOCUS (show as lived moments, never as results): ' + (m.picks.length ? m.picks.map((f) => FD[f.k](f)).join('; ') : 'nothing in particular: classes, errands, the week') + '. Weekday mornings are classes.');
  const reg = m.msgs.map((x) => `${x.from}: "${x.text}"`); if (reg.length) sec.push('WHAT HAPPENED REGARDLESS (messages he got):\n' + reg.join('\n'));
  if (m.picks.some((f) => f.k === 'family')) sec.push('FAMILY: Papa says all is well a little too often; Diya notices things; Mummy asks about his plate.');
  sec.push(factsSection(S));
  const ch = S.chronicle.slice(-6); if (ch.length) sec.push('RECENT DAYS:\n' + ch.map((c) => `- D${c.d}: ${c.line}`).join('\n'));

  if (note) sec.push(note);
  sec.push('Write the MONTAGE now.');
  return promptResult(sec, BUDGET.montage, ['RECENT DAYS', 'VOICE', 'PEOPLE IN HIS LIFE'], { kind: 'montage', intimate: false, context: turnContext(S, 'montage') });
}
function buildPrompt(S, kind, action = {}) {
  if (kind === 'montage') return montagePrompt(S, action.plan, action.note);
  const context = turnContext(S, kind, action);
  const sc = S.scene; const women = context.cast.filter((h) => G.romance.includes(h) && S.rel[h].met);
  const intimate = (kind === 'scene' || kind === 'heatpass') && women.some((w) => visibleFams(S, w).length > 1 || sc.heat >= 2);
  const k = kind === 'scene' || kind === 'heatpass' ? (intimate ? 'intimate' : 'scene') : kind;
  const sec = [];
  sec.push(G.txt.role); sec.push(kind === 'interlude' && action.world ? G.txt.safetyShort : G.txt.safety); sec.push(kind === 'interlude' ? (action.world ? G.txt.world : G.txt.interlude) : (kind === 'hub' ? G.txt.hub + '\n' + contractFor(S, kind) : S.lab ? labContract(S, contractFor(S, kind)) : contractFor(S, kind))); if (kind !== 'interlude') sec.push(S.lab ? G.txt.law : G.txt.law + ' ' + G.txt.lawStory); /* r2.4.3: story-only rules stay out of the lab */
  if (kind !== 'interlude' && kind !== 'heatpass') {
    sec.push('PLAYER ' + (context.intent.kind === 'typed' ? `typed: "${context.intent.text}" (only Yash speaks or acts for himself)` :
      'chose: ' + (context.intent.text || 'begin the scene')) + (action.note ? '\n' + action.note : ''));
  }
  const texture = null; /* r2.6.2 (owner): no prewritten lines or example scenes in prompts; the writer invents */
  sec.push(frameSection(S, kind, action.who) + (kind === 'interlude' ? '' : ' ' + visibleBrief(context)) +
    (kind === 'hub' || (kind === 'scene' && sc.turn === 0) ? aroundLine(S, intimate) : ''));
  if (texture) sec.push('Texture seed (write in voice, never paste): ' + texture.text);
  sec.push((S.lab ? G.txt.voice : G.txt.voice + ' ' + G.txt.voiceStory) + (intimate ? '\n' + G.txt.intim + '\n' + voiceNow(S, context.intent.text) : ''));
  if (kind === 'interlude') { const id = action.who; sec.push('POV: ' + card(S, id, false)); }
  else {
    if (S.lab) sec.push(labSection(S)); /* r2.3.8 */
    sec.push('YASH: ' + (S.lab ? G.lab.yashWho : G.chars.yash.card) + ' Look: ' + G.chars.yash.look + (intimate ? ' DESIRE NOTES: ' + G.chars.yash.desire : ''));
    if (women.length) sec.push('WOMEN PRESENT (TODAY is her own state: shown, never announced' + (women.length >= 2 && !S.lab ? '; each woman knows only what her own card says: never what is in another\'s' : '') + '):\n' + women.slice(0, LAB_MAX).map((w) => card(S, w, intimate, context.intent.text) + (intimate && (S.lab || sc.heat >= 2) && G.lab.voice[w] ? ' HER VOICE IN BED (canon): ' + G.lab.voice[w] + (() => { const u = voiceUsed(S, w); return u.length ? ' Said last turn (reach for others now): ' + u.join(', ') + '.' : ''; })() : '')).join('\n')); /* r2.3.8: the lab adds each woman's canon lexicon; r2.3.18 (owner: the lab's upgrades are for the story too): the story adds it once a scene is charged */
    if (women.length >= 2) { const pairs = []; for (let i = 0; i < women.length; i++) for (let j = i + 1; j < women.length; j++) { const a2 = women[i], b2 = women[j]; const k = S.bond[a2 + '|' + b2] != null ? a2 + '|' + b2 : b2 + '|' + a2; const tag = (S.lab ? G.lab.web[k] : (G.pairs[k] || [])[1]) || ''; /* r2.3.8: the lab's relationships web */ pairs.push(`${G.chars[a2].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} & ${G.chars[b2].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}: bond ${['unmet', 'acquainted', 'friendly or respectful rivals', 'close confidants', 'intimate allies', 'chosen family'][S.bond[k] || 0]}${tag ? ' (' + tag + ')' : ''}, pair tension ${S.pairX[k] || 0}/5`); } sec.push(`BETWEEN THE WOMEN (they speak to each other, not only to him${groupOpen(S) ? '' : '; no group scenes yet'}):\n` + pairs.join('\n')); }
    const npcs = sc.here.filter((h) => !G.romance.includes(h) && G.chars[h] && G.chars[h].role !== 'minor'); if (npcs.length) sec.push('OTHERS PRESENT:\n' + npcs.map((n) => npcLine(S, n)).join('\n'));
    if (kind === 'hub') { const reach = reachable(S); const evs = dueEvents(S, slotOf(S.clock.min)).filter((e) => !e.force && !e.hub); sec.push('REACHABLE NOW (only these women may be offered in person, and only at the place given; a woman not on the map now is text only):\n' + (reach.map((r) => `- ${G.chars[r.id].name}: ${r.desc}${r.place ? ' @' + r.place : r.next ? ` (not on the map now; findable at ${shortOf(r.next.place)} from ${hm24(r.next.at % 1440)})` : ' (not on the map now: text only)'}`).join('\n') || '- nobody yet') + '\nLIVE HOOKS (use {ev:ID}; a hook is an invitation: nothing in it has happened yet):\n' + (evs.map((e) => `- ${e.id}: ${e.hook || e.title} @${e.place}`).join('\n') || '- none') + (planDue(S) ? `\nPLAN DUE NOW: ${planDue(S).what}` : '') + '\nPlaces: ' + keys(G.places).filter((p) => placeOpen(p, S.clock.day, S.clock.min) && !G.places[p].household).slice(0, 50).join(', ')); }
    const gp = gatePacket(S, context); if (gp && kind !== 'hub') sec.push(gp);
    if (intimate) { const fams = [...new Set(context.people.flatMap((p) => context.paused.length ? [] : p.eligible).map((f) => f.replace('*', '')))]; sec.push('PALETTE (only these; never a checklist): ' + fams.map((f) => G.palette[f]).filter(Boolean).join(' ')); }
  }
  if (kind !== 'interlude' && !S.lab) sec.push(peopleSection(S, sc.here));
  if (!S.lab) sec.push(kind === 'interlude' ? povFacts(S, action.who) : factsSection(S)); /* r2.3.11b: the lab has no family, purse or clues to tell */
  { const rm = kind === 'scene' || kind === 'hub' ? restMotifs(S) : []; if (rm.length) sec.push('REST THESE (they came up in two of the last four turns; leave them out this turn unless the player brings them up): ' + rm.join('; ') + '.'); }
  if (kind === 'scene') { const hb = habits(S, women.slice(0, LAB_MAX)); if (hb) sec.push(hb); } /* r2.4.2: habits read from the page itself, across scenes (and earlier lab scenes on this device) */
  if (kind === 'scene' && !S.lab && !sc.held && sc.heat < 2 && (sc.turn || 0) >= 6) sec.push(`SCENE LENGTH: this scene has run ${sc.turn} turns. Land its point and end it this turn or next (@END scene), unless something big just started.`);
  if (kind === 'scene' || kind === 'hub') { const cs = continuitySection(S, kind, action); if (cs) sec.push(S.lab ? cs.split('\n').filter((x) => /^SITUATION/.test(x)).join('\n') : cs); } /* r2.3.11b: the lab keeps only the SITUATION line */ /* r2.2.3: today so far, phone numbers and homes, and the pace call */
  const dir = directorSection(S, kind); if (dir) sec.push(dir);
  const mem = S.lab ? '' : memorySection(S, kind === 'interlude' ? [action.who] : ['yash', ...sc.here], kind, [action && (action.choice || action.typed), sc.event && (evById(sc.event) || {}).title].filter(Boolean).join(' ')); if (mem) sec.push('MEMORY (exact; never contradict; [known to: …] lists everyone who knows a fact; nobody else may know or refer to it unless the page shows them finding out):\n' + mem);
  if (kind !== 'hub' && S.scene.state && S.scene.turn) sec.push('WHERE THINGS STAND (your own note from last turn; keep it true unless this turn changes it): ' + S.scene.state);
  if (context.prior) { const lim = kind === 'hub' ? 900 : 2400, ls = context.prior.split('\n'); let out = []; for (let i = ls.length - 1, n = 0; i >= 0 && n + ls[i].length < lim; i--) { out.unshift(ls[i]); n += ls[i].length + 1; } sec.push('LAST TURN (continue from here, no recap):\n' + (kind === 'heatpass' ? context.prior : out.join('\n'))); } /* r2.6.2: whole lines, never cut mid-word, and more of the turn */ /* r2.2.6: the SITUATION line carries the frame, so the tail is a little shorter */
  if (kind === 'heatpass') sec.push('HEAT PASS: rewrite the LAST TURN fuller and more vivid with exactly the same events, same acts, same outcome. Repeat the same machine lines; no new act, no stat moves, same menu.');
  else if (kind === 'interlude' && action.world) sec.push(`Write ◇ INTERLUDE for ${G.chars[action.who].name}: ${(G.worldAbout || {})[action.about || action.who] || 'something in her own life Yash did not see'}; ends on an image.`);
  else if (kind === 'interlude') sec.push(`Write ◇ INTERLUDE for ${G.chars[action.who].name}: her inner life before anything physical with Yash; something from her own day, an object, what she noticed about him; ends on an image.`);
  if (kind === 'scene' && action.choice && !S.lab) { const sn = strengthNote(S, action.choice); if (sn) sec.push(sn); } /* r2.4.2: the lab has no skill levels */
  if (kind === 'scene') sec.push(thisTurn(S, women, intimate)); /* r2.12.0 (O1): the turn's few musts, last, where a quick model reads them best */
  return promptResult(sec, BUDGET[k] || 8000, ['Anchor', 'Texture seed', 'REST THESE', 'SCENE LENGTH', 'LATELY REPEATED'],
    { kind: k, intimate, context, texture });
}

/* ---------- phone chat (r1.2) ---------- */
/* ---------- r2.2 "Bonds and growth": one knowledge registry (RL-21, RL-22, A-23, RG-2…RG-7) ----------
   S.aware[fact][who] = { s: 'knows'|'suspects'|null, how: told|found|witnessed|suspects|seeded, by, d, scene, lied, owned, hit, seen }
   Facts: 'rom:<woman>' (Yash and she are together: exists once the ledger holds an act with her) and the secrets in G.secrets.
   Every check, prompt and screen asks awareOf(); consequences apply once (hit). */
const MEMK = ['promise', 'concern', 'first', 'moment', 'boundary'], LEARNK = ['told', 'lied', 'hide', 'found', 'suspects'], GROWK = ['goal', 'habit', 'opinion', 'progress', 'toward'];
/* r2.2.1 (Codex N-02, RG-2): words count as evidence only when they are about the fact itself */
function personRe(w) { const c = G.chars[w]; return new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i'); }
const ROMEV = /\b(together|seeing \w+|couple|an item|involved with|girlfriend|boyfriend|in love|lovers?|dating|dated|about (you|yash|him|me) and|(you|yash|him) and \w+ (are|were)\b|\w+ and (you|yash|him) (are|were)\b)/i;
function romWords(t) { return G.lex.secret.test(t) || heatWord(t) || ROMEV.test(t); }
function factEvidence(f, text) { const t = String(text || ''); const m = /^rom:(\w+)$/.exec(f || ''); if (m) return personRe(m[1]).test(t) && romWords(t); const sx = (G.secrets || {})[f]; return !!(sx && sx.ev && sx.ev.test(t)); }
function romMem(m, w) { return personRe(w).test(m.text) && /\byash\b/i.test(m.text) && romWords(m.text); } /* a memory about the two of them, not one that only names her */
function holder(texts, q) { const nq = norm(q || ''); if (!nq) return ''; return texts.find((t) => (' ' + norm(t || '') + ' ').includes(' ' + nq + ' ')) || ''; }
function learnsCheck(S, lines, prose, mode, ctx) {
  const out = [], dropped = []; const sc = S.scene; const pov = ctx.pov; const L = scriptLines(prose); const spoken = (id) => L.filter((x) => x.kind === 'speech' && x.who === id).map((x) => x.raw.replace(/^\{\w+\}\s*/, ''));
  for (const l of lines.filter((x) => x.tag === 'LEARNS')) { const a = plain(l.args); const q = quoteOf(l.args); const who = (a[0] || '').toLowerCase(); let f = a[1] || ''; const how = a[2]; const bw = f.replace(/^rom:/, ''); if (G.romance.includes(bw)) f = 'rom:' + bw;
    if (!G.chars[who] || !factOK(S, f) || !LEARNK.includes(how) || !q || mode === 'montage') { dropped.push('LEARNS'); continue; } const sx = (G.secrets || {})[f];
    if (pov ? who !== pov : !(who === 'yash' || sc.here.includes(who) || ctx.contact.has(who))) { dropped.push('LEARNS needs her here'); continue; }
    let src = '';
    if (how === 'told' || how === 'lied' || how === 'hide') { const teller = sx ? sx.owner : 'yash'; if (pov || (sx && how !== 'told')) { dropped.push('LEARNS told'); continue; } src = holder([...spoken(teller), ...(teller === 'yash' ? ctx.sent : ctx.msgFrom[teller] || [])], q); if (!src) { dropped.push('LEARNS needs the teller\'s own words'); continue; } }
    else { if (sx && sx.tellOnly && how === 'found') { dropped.push('LEARNS hers to tell'); continue; } src = holder(String(prose || '').split('\n'), q); if (!src) { dropped.push('LEARNS not shown'); continue; } }
    if (how !== 'lied' && how !== 'hide' && !factEvidence(f, src)) { dropped.push('LEARNS the words are not about it'); continue; } /* r2.2.1 (N-02): the line must be about this fact */
    const by = (a.find((x) => /^by=/.test(x)) || '').slice(3); out.push({ who, f, how, q, sx, by: how === 'found' ? (G.chars[by] ? by : null) : (sx ? sx.owner : 'yash') }); }
  const rank = (e) => (e.how === 'lied' || e.how === 'hide' ? 0 : 1); out.sort((p, q) => rank(p) - rank(q)); /* r2.2.1 (N-05): a lie or a request to hide it is settled before any finding-out in the same turn */
  return { ok: out, dropped }; }
function prospectKnows(e) { return e.how === 'told' || e.how === 'found'; }
function chatShare(S, proposal, tag) {
  const [who, thread] = plain(tag.args);
  const tid = famWho(String(thread || '').toLowerCase()) ? G.chat.family : String(thread || '').toLowerCase();
  if (!who || who === 'yash' || !S.scene.here.includes(who) || !G.chars[tid] || tid === who ||
      !(S.chats?.[tid] || S.msgs.some((m) => m.from === tid))) return null;
  const q = quoteOf(tag.args);
  const owner = tid === G.chat.family ? /\b(?:family|parivaar)\b/i : nameRe(tid);
  if (!owner.test(q) || !nameRe(who).test(q) || !/\b(?:chat|thread|messages?)\b/i.test(q)) return null;
  const read = /^(?:show|shows|showed|display|displays|displayed|read|reads)\b/i;
  const item = proposal.evidence(q).find(({ line }) => {
    if (line.kind !== 'narr' && !(line.kind === 'speech' && line.who === 'yash')) return false;
    if (!line.action || !norm(line.action).includes(norm(q))) return false;
    const subject = /^\s*(?:you|yash)\s+/i.exec(q);
    return (subject || line.who === 'yash') && read.test(q.slice(subject?.[0].length || 0).trim());
  });
  return item ? { who, tid, at: item.index } : null;
}
function memFix(S, proposal, quote, owners, thread) { /* r2.8.4: a memory the writer quoted loosely is kept in the page's own words: the whole quote, else its longest sentence shown on the page, else the owner's line it paraphrases; a thread=open with no promise in it becomes a plain memory. Never invents: every kept text is on the page. */
  if (memoryClaim(S, proposal, quote, owners, thread)) return { quote, thread };
  if (thread.startsWith('thread=close:')) return null;
  const tries = [quote, ...(quote.match(/[^.!?…]+[.!?…]*/g) || []).map((x) => x.trim()).filter((x) => x.split(/\s+/).length >= 3).sort((a, b) => b.length - a.length)];
  for (const id of owners) { const l = nearLine(proposal.page, id, quote); if (l) tries.push(l); }
  for (const q of tries) { if (thread === 'thread=open' && memoryClaim(S, proposal, q, owners, thread)) return { quote: q, thread }; if (memoryClaim(S, proposal, q, owners, '')) return { quote: q, thread: '' }; }
  return null; }
function memoryClaim(S, proposal, quote, owners, directive) {
  if (directive === 'thread=open') return /\b(i|we)\s+(promise|swear|commit|will)\b|\b(i|we)['’]ll\b/i.test(quote) && proposal.evidence(quote, owners, true).length > 0;
  if (!directive.startsWith('thread=close:')) return !directive && proposal.shown(quote, owners);
  const earlier = S.mem.find((m) => m.id === directive.slice(13) && m.thread === 'open');
  if (!earlier) return false;
  const terms = norm(earlier.text).split(' ').filter((word) => word.length > 3 && !QSTOP.test(word));
  if (!terms.some((word) => norm(quote).split(' ').includes(word))) return false;
  const audience = earlier.who.filter((id) => owners.includes(id) && id !== 'yash');
  const settled = /\b(?:thank(?:s| you) for|done|fulfilled|settled|off the hook|already)\b|\b(?:[A-Za-z]{3,}ed|brought|came|went|made|read|gave|paid|sent|kept|put|took)\b/i;
  return audience.length > 0 && earlier.who.every((id) => id === 'yash' || owners.includes(id)) &&
    claimEvidence(proposal, quote, { actors: [...audience, 'yash'], audience: earlier.who, completed: true, match: settled });
}
function planLocationWhy(slot, place) {
  if (slot && !Object.hasOwn(G.cal.slots, slot)) return 'unknown time slot';
  if (place && place !== '-' && !Object.hasOwn(G.places, place)) return 'unknown place';
  return '';
}
const DOWF = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
function whenOf(S, text) { /* r2.8.4: "2026-04-09 15:00", "Thu 9 Apr 15:00", "Thursday 3pm", "tomorrow 18:30" → {day, at} (at in game minutes; null if no clock) */
  const t = String(text || '').toLowerCase(), d0 = S.clock.day; let day = null;
  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(t); const dm = /\b(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/.exec(t) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})\b/.exec(t);
  const clock = /\b([01]?\d|2[0-3]):([0-5]\d)\b/.exec(t) || /\b(\d{1,2})(?::([0-5]\d))?\s*(am|pm|a\.m\.|p\.m\.)/.exec(t); let at = null;
  if (clock) { let hr = +clock[1]; if (clock[3]) hr = hr % 12 + (/^p/.test(clock[3]) ? 12 : 0); at = hr * 60 + +(clock[2] || 0); if (at < 360) at += 1440; }
  if (iso) day = 1 + Math.round((Date.UTC(+iso[1], +iso[2] - 1, +iso[3]) - +dateOf(1)) / 86400000);
  else if (dm) { const mo = MONS.indexOf(isNaN(+dm[1]) ? dm[1] : dm[2]), dd = +(isNaN(+dm[1]) ? dm[2] : dm[1]); day = 1 + Math.round((Date.UTC(dateOf(1).getUTCFullYear() + (mo < 3 ? 1 : 0), mo, dd) - +dateOf(1)) / 86400000); }
  else if (/\btomorrow\b/.test(t)) day = d0 + 1; else if (/\b(today|tonight)\b/.test(t)) day = d0;
  else { const wd = DOWF.findIndex((w) => new RegExp('\\b' + w.slice(0, 3) + '(' + w.slice(3) + ')?\\b').test(t)); if (wd >= 0) { day = d0 + ((wd - dow(d0) + 7) % 7); if (day === d0 && (at == null || at <= S.clock.min)) day += 7; } }
  return { day, at }; }
function scenePlan(S, l, proposal) { /* r2.8.4/r2.9: @PLAN when="…" where=PL-CODE who=id,id "what" → propose(…, 'scene'): the people are here and the day is said on the page */
  const a = plain(l.args), q = quoteOf(l.args), sc = S.scene; const arg = (k) => { const m = new RegExp('\\b' + k + '=(?:"([^"]*)"|(\\S+))').exec(l.raw); return m ? (m[1] ?? m[2]) : ''; };
  const who = arg('who').split(',').map((x) => x.trim().toLowerCase()).filter((id) => id && id !== 'yash'); const w = whenOf(S, arg('when') || a.filter((x) => !/=/.test(x)).join(' ')); if (w.day == null) return { why: 'no day' };
  const spoken = proposal.page.filter((x) => x.kind === 'speech' || x.kind === 'text').map((x) => x.words || '').join(' ');
  const slot = w.at != null ? slotOf(w.at) : (/\bmorning\b/i.test(spoken) ? 'M' : /\b(evening|dinner)\b/i.test(spoken) ? 'E' : 'A');
  const r = propose(S, { who, day: w.day, slot, at: w.at, where: resolvePlace(arg('where')) || placeNamed(S, arg('where')) || sc.place, what: (q || 'meet').replace(/\s+/g, ' ').slice(0, 60), spoken }, 'scene'); if (!r.ok) return r;
  return { ok: true, plan: r.plan, note: r.plan.what + ', ' + fmtDate(r.plan.day) + ' ' + (r.plan.at != null ? hhmm(r.plan.at) : SLOTWORD[r.plan.slot]) + ' (' + ((G.places[r.plan.where] || {}).name || r.plan.where) + ')' }; }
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
    text: `Yash and ${firstName(plan.who)} went out together on a date.`, who: ['yash', plan.who], thread: null, kind: 'first' });
}
function dateOccurred(text) {
  return DATEW.test(text) && /\b(went|took|had|was|enjoyed|liked|dated|dating)\b/i.test(text) &&
    !UNREALIZED.test(text) && !/\?/.test(text);
}
function datedOnRecord(S, w) {
  if (!G.romance.includes(w)) return false;
  const chat = S.chats?.[w];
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
function involved(S, w, f, e) { const r = S.rel[w]; if (!(r && G.romance.includes(w) && r.met)) return false; return romFact(S, w) || !!(e && e.lied) || !!(((S.aware || {})[f] || {})._hid); } /* owner ruling 2026-11-16: attraction alone (D) costs nothing; a cause must be established: her own romance with Yash on record, or dishonesty (he lied to her, or asked others to hide it). A broken plan has its own cost (EN-07). */
function learn(S, f, who, how, o) { /* r2.5.1: when a woman comes to know about Yash and another woman, the tension between those two rises by one (PE-02, from the record, not a tag) */
  const was = ((S.aware || {})[f] || {})[who]; const note = learn0(S, f, who, how, o); const now = ((S.aware || {})[f] || {})[who]; const m = /^rom:(\w+)$/.exec(f);
  if (m && !S.lab && G.romance.includes(who) && G.romance.includes(m[1]) && now && now.s === 'knows' && !(was && was.s === 'knows')) { const a = who, b = m[1]; const k = S.pairX[a + '|' + b] != null ? a + '|' + b : S.pairX[b + '|' + a] != null ? b + '|' + a : [a, b].sort().join('|'); S.pairX[k] = Math.min(5, (S.pairX[k] || 0) + 1); }
  return note; }
function learn0(S, f, who, how, o) { // the only writer of S.aware; returns a short note or ''
  o = o || {}; if (!factOK(S, f) || !G.chars[who] || who === factAbout(f) || G.chars[who].role === 'minor') return ''; if (who === 'yash' && /^rom:/.test(f)) return '';
  S.aware = S.aware || {}; const A = S.aware[f] = S.aware[f] || {}; const cur = A[who] || null; const sc = S.scene; const seen = o.seen !== false;
  const base = { d: S.clock.day, scene: sc.n, seen: seen || !!(cur && cur.seen) }; { const mw = /^rom:(\w+)$/.exec(f); if (mw && how !== 'lied') { if (!romFact(S, mw[1])) { if (!(cur && cur.s && !cur.scope)) base.scope = 'date'; } else base.scope = undefined; } } /* ruling 2026-11-16: learned when only a date is on record = knows of the date, nothing further */ const nm = firstName(who); const about = /^rom:/.test(f) ? 'Yash and ' + firstName(f.slice(4)) : (G.secrets[f].label || f);
  if (how === 'lied') { A[who] = Object.assign({ s: null }, cur || {}, { lied: S.clock.day, seen: cur ? !!cur.seen : true }); return ''; } /* r2.2.1 (N-05): a lie does not tell Yash she already knew */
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
function romTalkOK(S, speaker, w, pend, txt) {
  if (S.mem.some((m) => m.who.includes(speaker) && romMem(m, w) && (!txt || !MILESTONE.test(txt) || MILESTONE.test(m.text)))) return true;
  const mile = !!txt && MILESTONE.test(txt); const e = ((S.aware || {})['rom:' + w] || {})[speaker];
  if (awareOf(S, 'rom:' + w, speaker) === 'knows' && !(mile && e && e.scope === 'date')) return true; /* ruling 2026-11-16: knowing of a date is not knowing of a kiss */
  if (mile && !romFact(S, w)) return false; /* r2.2.1 (RG-2): a suspicion allows a guess or a question, not a statement */
  if ((pend || []).some((e) => e.who === speaker && e.f === 'rom:' + w && prospectKnows(e))) return true; /* r2.2.1 (N-04): learned this turn, on the page */
  return false; } /* r2.2 (RG-2): a memory that merely names her no longer counts */
/* notebook (A-13, RG-7): one selection for scenes, interludes, the phone and the screen */
const NB_PIN = ['promise', 'concern', 'first', 'boundary'];
function memKind(m) { return m.kind || (m.thread === 'open' || m.thread === 'closed' ? 'promise' : 'moment'); }
const QSTOP = /^(that|this|with|from|have|will|your|they|them|then|there|what|when|where|which|about|would|could|should|into|just|over|some|more|very|yash|scene|begin|open|turn)$/;
function laneMem(list, ids, query, n) { /* r2.2.6 (Codex B-03): lanes, not just the newest: for each person here, how they met and their oldest and newest firsts, concerns and promises; then what the moment is about; then the newest */
  const out = []; const add = (m) => { if (m && out.length < n && !out.includes(m)) out.push(m); };
  for (const p of ids.filter((x) => x !== 'yash')) { const mine = list.filter((m) => m.who.includes(p)); add(mine[0]); const pin = mine.filter((m) => NB_PIN.includes(memKind(m))); add(pin[0]); add(pin[pin.length - 1]); }
  for (const memory of relatedMem(list, query)) add(memory);
  for (const m of list.slice().reverse()) { if (out.length >= n) break; add(m); }
  return out.sort((p, q) => list.indexOf(p) - list.indexOf(q)); }
function relatedMem(list, query) {
  const words = [...new Set(norm(query || '').split(' ').filter((word) => word.length >= 4 && !QSTOP.test(word)))];
  if (!words.length) return [];
  return list.map((memory) => {
    const terms = new Set(norm(memory.text).split(' '));
    return [memory, words.filter((word) => terms.has(word)).length];
  }).filter(([, score]) => score > 0).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([memory]) => memory);
}
function pickMem(list, n, pinN, query) {
  const open = list.filter((m) => m.thread === 'open'); const pin = list.filter((m) => m.thread !== 'open' && NB_PIN.includes(memKind(m))).slice(-(pinN || 3)); const out = [...(open.length > Math.ceil(n / 2) ? [...open.slice(0, Math.ceil(n / 4)), ...open.slice(-(Math.ceil(n / 2) - Math.ceil(n / 4)))] : open)];
  const related = relatedMem(list, query);
  for (const m of [...related, ...pin]) if (out.length < n && !out.includes(m)) out.push(m); for (const m of list.slice().reverse()) { if (out.length >= n) break; if (!out.includes(m)) out.push(m); }
  return out.sort((p, q) => Number(related.includes(p)) - Number(related.includes(q)) || list.indexOf(p) - list.indexOf(q)); }
function notebook(S, id) {
  const mine = S.mem.filter((m) => m.who.includes(id) && m.who.includes('yash'));
  const firsts = []; { const seen = new Set(); for (const l of ledgerFor(S, id)) if (!seen.has(l.fam)) { seen.add(l.fam); firsts.push({ d: l.d, text: (l.fam === 'kiss' ? 'First kiss' : 'First ' + ((G.fam[l.fam] || {}).name || l.fam).split(/[,/]/)[0].trim().toLowerCase()) + (l.place && G.places[l.place] ? ', ' + G.places[l.place].name : '') }); } }
  const quests = keys(S.quests).filter((q) => q.startsWith('Q-' + id.toUpperCase() + '-') && S.quests[q] > 0).map((q) => ({ id: q, line: (G.quests[q] || [])[S.quests[q] - 1] || '', at: S.quests[q], of: (G.quests[q] || []).length }));
  return { moments: [...firsts, ...mine.filter((m) => !m.thread && ['moment', 'first'].includes(memKind(m)))].sort((p, q) => p.d - q.d).slice(-12),
    open: mine.filter((m) => m.thread === 'open'), concerns: mine.filter((m) => memKind(m) === 'concern' && m.thread !== 'open').slice(-8),
    growth: ((S.growth || {})[id] || []).filter((g) => g.seen), quests, settled: mine.filter((m) => m.thread === 'closed').slice(-8) }; }
function growthLines(S, id) { return ((S.growth || {})[id] || []).slice(-3).map((x) => `${x.kind}: ${x.text} (D${x.d})`); } /* her own life, seen or not: it shapes how she acts */
function firstMet(S, id) {
  const ds = []; const tag = '{' + id + '}'; for (const e of S.log) if (e.kind !== 'interlude' && e.prose && e.prose.includes(tag) && e.d != null) { ds.push(e.d); break; } for (const m of S.mem) if (m.who.includes(id) && m.who.includes('yash')) { ds.push(m.d); break; } for (const l of ledgerFor(S, id)) { ds.push(l.d); break; } for (const x of ((S.chats || {})[id] || {}).m || []) if (x.f !== 'sys') { ds.push(x.d); break; } const v = ds.filter((d) => typeof d === 'number'); return v.length ? Math.min(...v) : null; }
function bondSummary(S, id) {
  const r = S.rel[id], c = G.chars[id]; const nm = c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; const ms = S.mem.filter((m) => m.who.includes(id) && m.who.includes('yash')); const led = ledgerFor(S, id); const bits = [];
  const met = firstMet(S, id); if (met != null) bits.push(`You have known ${nm} since Day ${met}.`);
  if (r.lastSeen != null && r.lastSeen !== met) bits.push(`Last together on Day ${r.lastSeen}.`);
  if (led.length) { const k = led.find((l) => l.fam === 'kiss') || led[0]; bits.push(`${k.fam === 'kiss' ? 'First kiss' : 'Together since'} Day ${k.d}.`); }
  const open = ms.filter((m) => m.thread === 'open').length; if (open) bits.push(`${open === 1 ? 'One promise' : open + ' promises'} still open.`);
  const fo = keys(S.aware || {}).filter((f) => /^rom:/.test(f) && f !== 'rom:' + id && (S.aware[f][id] || {}).s === 'knows' && S.aware[f][id].seen).map((f) => S.aware[f][id]); for (const e of fo.slice(-1)) { const w = keys(S.aware).find((f) => S.aware[f][id] === e).slice(4); bits.push(e.how === 'told' ? `You told her about ${firstName(w)} yourself.` : `She found out about ${firstName(w)}${e.lied ? ' after you denied it' : ''}.`); }
  if (r.status === 'closed') bits.push('She has closed the door for now; only a real repair opens it.');
  return bits.join(' '); }
function circumstances(S, id) { const r = S.rel[id]; const out = [];
  for (const p of S.plans.filter((x) => x.who === id)) out.push(['cal', `Plan: ${fmtDate(p.day)}, ${({ M: 'morning', A: 'afternoon', E: 'evening', N: 'night' })[p.slot] || p.slot}: ${p.what}`]);
  if (r.X >= 2) out.push(['warn', r.X >= 4 ? 'She has closed the door for now' : 'Something between you is sore']); /* r2.2: a spark (X1) is flavour, not a circumstance */ if (r.fear === 'touched') out.push(['eye', 'You brushed something she fears']); if (r.fear === 'answered') out.push(['heart', 'You answered her fear']);
  if (G.chars[id].cover && romFact(S, id) && r.cover >= 1) { const A0 = (S.aware || {})['rom:' + id] || {}; const seenKnows = keys(A0).some((x) => G.chars[x] && A0[x].s === 'knows' && A0[x].seen); out.push(['lock', r.cover >= 3 && seenKnows ? 'Someone knows about you two' : r.cover >= 2 ? 'Someone may have noticed you two' : 'You are both being careful']); } /* r2.2.1 (N-09): certainty only from what Yash has seen */
  const A = (S.aware || {})['rom:' + id] || {}; const ks = keys(A).filter((x) => G.chars[x] && A[x].s && A[x].seen); if (ks.length) out.push(['people', 'Who knows about you two: ' + ks.map((x) => firstName(x) + (A[x].s === 'suspects' ? ' (suspects)' : '')).join(', ')]);
  return out; }
const ADDED = { 'r2.12.0': ['chronicle[].who [id…] (who was there; older releases ignore it)', 'today.ended {id: stop|intimate} (how today\'s last scene with her ended; older releases ignore it; cleared with the day)'], 'r2.8.4': ['plans[].also [id…] and plans[].src \'scene\' (a meet-up agreed in a scene, with more than one person; older releases meet the first person)'], 'r2.8.1': ['yash.shiftDays [day…] (Tamayura shifts in the last 7 days, for the weekly cap; older releases ignore it)'], 'r2.8.0': ['yash.course {n, last, slip, review} (study sessions toward Standing and the scholarship review; older releases ignore it)', 'today.hunger (meal checks already made today; older releases ignore it)'], 'r2.7.0': ['yash.practiced {strength: day} (the day an option last practised each strength; older releases ignore it). Strength thresholds now come from G.strength (4 then 8 practice); a saved ticks count below the new threshold stays valid.'], 'r2.6.0': ['flags["rapDay:<ally>"] (the day an option last warmed that ally), flags["qat:<quest>"] (the scene a step that follows from the record was set), flags["qday:<quest>"] (its day): all inside flags; older releases ignore them. Clues and quest steps now come from the player\'s taps (G.deeds); saves keep the same clues and quests fields'], 'r2.5.0': ['rel.<id>.bond, rel.<id>.fric, rel.<id>.bday, rel.<id>.runs, rel.<id>.mendDay (Bond: inside existing objects; set from the old stats on load; older releases ignore them and read the derived T/D/X)', 'set.deltas (show what each option is worth; on unless turned off)'], 'r2.4.3': ['scene.shutAt (the turn she said stop or not now this scene; she may come back to it herself in a later turn). Inside an existing object; older releases ignore it and keep the lane closed'], 'r2.4.2': ['Scene Lab games only (device key, never a story save): lab.run (which lab scene this is on the device) and lab.past (up to six earlier lab scenes\' lines, for habits). Story saves gain nothing. Device only, outside any save: hi:lab:past, hi:lab:run'], 'targeted-reliability': ['flags[unseen-event:ID] records an expired scene whose report could not reach Yash; Chapters omits it. Absent from older saves.'], association: ['association: dated preparation, setback, supper decision and festival reference; log[].source identifies supper prose for prompt scoping. Absent from older saves.'], 'campaign-integrity': ['plans[].at and planLog[].at (agreed minute when stated); planLog[].where (recorded venue)', 'log[].tm (accepted minute changes by source line), log[].loc (page’s starting place), and log[].menu.opts[].decision (fixed player choice); older releases ignore these additions'], 'r2.3.15': ['log[].hx is now written on every new scene page (0–3, this turn\'s own intensity); a page without it is an older one and falls back to its scene heat'], 'r2.3.14': ['Nothing new in saves: the sound setting is this device only (localStorage hi:voice)'], 'r2.3.13': ['log[].hx (2 or 3: how intense that turn was) and log[].ic[4] (the act the cutaway camera moves with): display only, absent on older pages', 'a scene page may carry voice marks (+ ^ ~ °) inside quotes; every reader and check uses unmark(); an older release shows them as plain characters'], 'r2.3.12': ['Nothing new in saves'], 'r2.3.11': ['doors[id].J.ok = 1 on a group signal checked for its substance (lab only); an older J door without it does not open a group'], 'r2.3.10': ['Nothing new in saves'], 'r2.3.9': ['Nothing new in saves: lab games may hold up to four women in lab.women; flags set by G.lab.knowsWhen'], 'r2.3.8': ['Scene Lab games only, in their own device key (slot "lab", never a story slot or the cloud): top-level lab {v, women, stage, place, season, time, opening, card, outfit, group} and ledger[].lab (history the setup declared). Story saves gain nothing; older releases never see a lab game (they read slots 1-3 only)'], 'r2.3.7': ['Device copy only: st.meta.ack (the lineage token of the last cloud save started from this game on this open page; the cloud copy never holds it). Older releases keep it as saved and ignore it'], 'r2.3.4': ['log[].unx (what the page showed but the game did not record, beyond numbers and homes: [{k: spend|place|plan|quest, …}]; log only; r2.3.3 ignores it). Plan ids no longer hold clock time (the field and its type are unchanged). Device only, outside the save: hi:rec:on, hi:rec:s<k> (the replay recorder)'], 'r2.3.2': ['No state field. Storage: the device copy\'s logBase counts from the first page of the whole history (a copy already missing its oldest pages keeps that offset), and the device state no longer carries meta.logGap; the loader also reads an r2.3.1 copy (base from its own first page, gap in the state). r2.3.1 reads the new copy correctly'], 'r2.3': ['log[].unk (what the page showed but the game did not record that turn: [{k: num|home, w, why, q|at}]; log only). Storage: a cloud save joins only when the head and the game carry the same write id (r2.3.1: ordinary loading too). Older releases ignore log[].unk'], 'r2.2.9': ['scene.ics (the cutaways shown this scene), scene.icPk (she has peaked this scene)', 'flags["ic:<id>"] (her last six cutaways)', 'set.cg (intimate close-ups on/off)', 'log[].ic (the cutaway of that turn: [line, picture, kind, who]; log only). Older releases ignore all of them'], 'r2.2.8': ['meta.hw (the write id of the cloud save this game last read or wrote). Storage: the cloud head gains w (its own write id), and write ids gain a random part. Older releases keep meta.hw as saved and ignore w'], 'r2.2.5': ['meta.logCut (pages a cloud read could not get; cleared by a whole read or a save the player chose), log[].rd (the turn was read to its end; log only). Storage: logp-<c> holds the last save\'s copy of a page chunk while it is rewritten. Older releases ignore all three'], 'r2.2.4': ['no state field. Storage only: the device copy gains undo (undo points as differences) and may be packed (starts with \\u0002hz1, the slots not in play first); the cloud head gains cw and uw, page chunks gain w and v, and s<k>-u<gen> holds the undo points; backups carry every undo point whole. r2.2.3 reads and plays all of it without those undo points, and a packed copy from the cloud'], 'r2.2.1b': ['aware[fact][who].scope ("date": she knows of a date, nothing further)', 'knows["nick:<id>"] (who has heard a nickname)'], 'r2.2': ['aware (who knows which fact, how and when)', 'growth (each person\'s changes, seen or not)', 'planLog (kept, missed and called-off plans)', 'mem[].kind', 'flags.awareSeeded'], 'r2.1.5b': ['today.tam (was Yash at Tamayura today)', 'flags.tamDays (days he has been to Tamayura)', 'flags["qout:<quest>"] (the outcome of a quest with outcomes)'], 'r2.1.5': ['flags["fav:<ally>"] (day number of the last map favour)', 'set.packs (owner switch: pre-written texts on/off)', 'chats[].m[].pk (which pre-written line a text came from)', 'chats[].pack (the ready replies on offer)'], 'r2.1': ['yash.energy', 'yash.lastArea', 'today.meals', 'today.acts', 'today.tired', 'today.hubWritten', 'today.slotScenes', 'mapOn', 'flags.tamWorked', 'log[] note entries from the map (no undo point)'], 'r2.0.16': ['log[].menu.opts[].react', 'meta.real.applied (outside the rewind copy)', 'set.writer = light'], 'r2.0.15': ['scene.willAt', 'scene.refused', 'scene.risk', 'today.violence', 'keys', 'log[].menu.off', 'doors.*.<fam>~talk', 'bounds.* "STOP: …" entries'], 'r2.0.14': ['meta.real (outside the rewind copy)', 'scene.lastOfDay (now set)'], 'r2.0.5': ['scene.fit', 'usage.byKind', 'set.stage', 'set.motion', 'log[].md (log only)'], 'r2.0.4': [], 'r2.0.3': ['scene.easy', 'scene.qn', 'chats.*.m[].aud', 'msgs[].aud'], 'r2.0.2': [], r1: [], 'r1.2': ['chats', 'today.chat', 'today.ping', 'set.read', 'set.sound'], 'r2.0.1': [], r2: ['week', 'worldQueue', 'focusLog', 'pace=week', 'flags.a24', 'flags.permResult', 'flags.permOK', 'flags.permExp', 'flags.secondMarker', 'flags.harukaRecused', 'flags.lead-registry', 'rel.*.focusDay (now used)', 'rap.priya', 'bond/pairX: six more pairs'] };
const CHAT_KEEP = 80;
const GUESS = /\?\s*$|\b(maybe|probably|i bet|i think|i guess|i hope|are you|did you|do you|have you|will you|you should|go on|admit it)\b/i; const TOYASH = /\b(you|your|yours|yash|you two|the two of you|chai-?boy)\b/i;
function povLeaks(S, prose, pov, pend) { // r2.2 (RG-4): an interlude's narration knows only what its point of view knows
  if (!pov || !G.chars[pov]) return []; const out = []; const L = scriptLines(prose); const txt = L.filter((l) => l.kind === 'narr' || l.kind === 'thought' || (l.kind === 'speech' && l.who === pov)).map((l) => l.raw.replace(/^\{\w+(:\w+)?\}\s*/, '')).join('\n');
  for (const a of G.romance) { if (a === pov || !S.rel[a] || !S.rel[a].met) continue; const c = G.chars[a]; const nameRe = new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i');
    const hits = txt.split(/(?<=[.!?])\s+|\n/).filter((x) => nameRe.test(x) && (G.lex.secret.test(x) || heatWord(x)) && /\b(yash|him|his|he)\b/i.test(x) && !GUESS.test(x) && !/\b(wonder\w*|suspect\w*|perhaps|might|whether|if)\b/i.test(x));
    if (hits.some((x) => !romTalkOK(S, pov, a, pend, x))) out.push(`RL-21 ${firstName(pov)}'s thoughts know about Yash and ${firstName(a)}, which she has not seen or been told`); }
  return out; }
function secretFails(S, prose, pend = []) {
  const page = scriptLines(prose);
  const out = [];
  for (const w of G.romance.filter((id) => S.rel[id]?.met)) {
    const name = personRe(w);
    const fact = 'rom:' + w;
    const disclosed = [];
    const prior = [];
    for (const line of page) {
      const { who, words } = line;
      if (line.kind === 'speech' && who === 'yash' && romExists(S, w) && factEvidence(fact, words)) disclosed.push(words);
      if (line.kind === 'speech' && who !== 'yash' && who !== w && S.scene.here.includes(who)) {
        const earned = pend.filter((item) => prior.some((text) => holder([text], item.q)));
        const hits = words.split(/(?<=[.!?])\s+/).filter((s) =>
          name.test(s) && (G.lex.secret.test(s) || heatWord(s)) && TOYASH.test(s) && !GUESS.test(s));
        if (hits.some((text) => !disclosed.some((said) => !MILESTONE.test(text) || MILESTONE.test(said)) && !romTalkOK(S, who, w, earned, text))) {
          out.push(`RL-21 ${firstName(who)} speaks of Yash and ${firstName(w)} without having seen or been told anything`);
        }
      }
      if (line.kind === 'narr' || line.kind === 'speech') prior.push(line.raw);
    }
  }
  return [...new Set(out)];
}
function knowsText(id, tid, x) { return id === 'yash' || id === tid || (x.aud || []).includes(id); }
function textsFor(S, days) { // every text on Yash's phone in the last N days: {tid, who, f, t, d, min, aud}
  const out = []; const d0 = S.clock.day - (days || 2);
  for (const [tid, th] of Object.entries(S.chats || {})) for (const x of th.m || []) if (x.f !== 'sys' && x.d >= d0) out.push({ tid, who: x.f === 'yash' ? 'Yash' : x.who || (G.chars[tid] ? G.chars[tid].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] : tid), f: x.f, t: x.t, d: x.d, min: x.min || 0, aud: x.aud || [] });
  for (const m of S.msgs) if (m.from !== 'yash' && m.d >= d0 && G.chars[m.from]) out.push({ tid: m.from, who: G.chars[m.from].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], f: m.from, t: m.text, d: m.d, min: m.min || 0, aud: m.aud || [] });
  return out.sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min));
}
const shingles = (t) => { const w = norm(t).split(' ').filter(Boolean); const out = []; for (let i = 0; i + 5 <= w.length; i++) { const g = w.slice(i, i + 5); if (g.filter((x) => x.length >= 3 && !G.lex.echoStop.has(x)).length >= 3) out.push(g.join(' ')); } return out; };
function leakFails(S, said, speaker, shownNow) {
  if (!said || speaker === 'yash') return []; const ns = norm(said);
  for (const x of textsFor(S, 14)) { if (knowsText(speaker, x.tid, x) || (shownNow && shownNow.includes(x.tid))) continue; for (const g of shingles(x.t)) if (ns.includes(g)) return [`RL-21 ${speaker} repeats a private text she never saw (${x.tid})`]; }
  return []; }
function famWho(id) { if (id === G.chat.family || id === 'family') return true; for (const [k, v] of Object.entries(G.kin)) if (id === k || id === v.name.toLowerCase()) return v.name; return null; }
const cleanChat = (t) => String(t).replace(/<\/?[a-z][\w-]*>/gi, '').trim();
function repairSave(S) {
  const fam = S.msgs.filter((m) => famWho(String(m.from).toLowerCase())); if (fam.length) { const th = chatThread(S, G.chat.family); for (const m of fam) { const w = famWho(String(m.from).toLowerCase()); th.m.push({ d: m.d, min: m.min || 0, f: G.chat.family, who: w === true ? undefined : w, t: m.text }); } th.m.sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min)); th.m = th.m.slice(-CHAT_KEEP); S.msgs = S.msgs.filter((m) => !fam.includes(m)); }
  for (const th of Object.values(S.chats || {})) for (const x of th.m || []) if (typeof x.t === 'string' && /<\/?[a-z][\w-]*>/i.test(x.t)) x.t = cleanChat(x.t);
  if (S.props && S.props.dabba === 'Mummy\'s spices; the pantry') S.props.dabba = G.dabba;
  seedAware(S);
  return S; }
function seedAware(S) { // r2.2: an older save or (r2.2.1, N-03) an older release's undo point learns from its romantic memories once, with no retroactive penalty
  if (!S.flags.awareSeeded) { S.aware = S.aware || {}; for (const w of G.romance) { if (!romFact(S, w)) continue; const c = G.chars[w]; const nameRe = new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i'); const A = S.aware['rom:' + w] = S.aware['rom:' + w] || {};
      for (const m of S.mem) if (romMem(m, w)) for (const x of m.who) if (x !== 'yash' && x !== w && G.chars[x] && G.chars[x].role !== 'minor' && !A[x]) A[x] = { s: 'knows', how: 'seeded', d: m.d, scene: m.scene, hit: true, seen: m.who.includes('yash') }; }
    S.flags.awareSeeded = true; } /* r2.2: older saves learn from their romantic memories once, with no retroactive penalty */
  return S; }
function post(S, from, text, o = {}) { /* r2.9 Phone (ARCHITECTURE-WORLD §2.4): the one way the game itself puts a message on his phone. The family thread holds the family's messages; everyone else's page-made messages go to the inbox (S.msgs), which the phone shows in their thread. */
  if (!from || !text) return null; const at = o.min ?? S.clock.min, d = o.day ?? S.clock.day;
  if (from === G.chat.family) { const m = /^(Mummy|Papa|Dadi|Diya):\s*/.exec(text); const th = chatThread(S, from); th.m.push({ d, min: at, f: from, who: m ? m[1] : undefined, t: m ? text.slice(m[0].length) : text, unread: 1 }); th.m = th.m.slice(-CHAT_KEEP); return th; }
  const msg = { d, min: at, from, text: String(text).slice(0, o.max || 600) }; S.msgs.push(msg); return msg; }
function chatThread(S, id) { S.chats = S.chats || {}; return S.chats[id] = S.chats[id] || { m: [], wait: false, ping: null }; }
function seenOnPage(S, id) { const tag = '{' + id + '}'; return S.log.some((e) => e.kind !== 'interlude' && e.prose && e.prose.includes(tag)); }
function hasContact(S, id) {
  if (id === G.chat.family) return true;
  if (G.chat.allies.includes(id)) return (G.chat.hasNumber || []).includes(id) || (S.rap[id] || 0) > 0 || seenOnPage(S, id);
  const r = S.rel[id]; const rule = G.chat.contact[id]; if (!r || !r.met || !rule) return false;
  if ((S.chats && S.chats[id] && S.chats[id].m.some((x) => x.f === id)) || S.msgs.some((x) => x.from === id)) return true;
  if (((S.knows || {})['num:' + id] || []).includes('yash')) return true; if (rule.T == null && !rule.quest) return false; /* r2.2.3: the number is swapped on the page (or her rule gives it at a threshold) */
  const qOK = rule.quest && (S.quests[rule.quest[0]] || 0) >= rule.quest[1];
  if (rule.T != null && r.T < rule.T && !qOK) return false;
  return true;
}
function chatContacts(S) {
  const out = [];
  for (const id of G.romance) if (S.rel[id].met) out.push({ id, ok: hasContact(S, id) });
  for (const id of G.chat.allies) if (hasContact(S, id)) out.push({ id, ok: true });
  out.push({ id: G.chat.family, ok: true });
  return out;
}
function chatStatus(S, id) {
  if (!G.romance.includes(id)) return { state: 'free', desc: id === G.chat.family ? 'Jaipur, 3½ hours behind' : 'around' };
  const w = where(id, S.clock.day, S.clock.min, S); const m = S.clock.min % 1440;
  if (w.state === 'asleep' || (m >= 90 && m < 390)) return { state: 'asleep', desc: 'probably asleep' };
  if (w.state === 'busy') return { state: 'busy', desc: w.desc };
  return { state: 'free', desc: w.desc };
}
function chatHeatCap(S, id) {
  if (!G.romance.includes(id)) return 0;
  const r = S.rel[id]; if (!r || !r.met || r.status === 'closed' || r.X >= 4) return 0;
  if (r.D < 2 || r.T < 1 || r.X > 2) return 0;
  const sober = !drunk(S, id) && !drunk(S, 'yash');
  if (sober && ledgerFor(S, id).length > 0 && r.D >= 3 && r.T >= 2) return 2;
  return 1;
}
function parseChat(raw, fam) {
  const parts = String(raw || '').replace(/\r/g, '').split(/\n\s*={3,}\s*(?:\n|$)/);
  let body = parts[0] || '', mach = parts[1] || '', quick = parts.slice(2).join('\n');
  if (parts.length === 1) { const i = body.search(/\n@[A-Z]+\b/); if (i >= 0) { mach = body.slice(i); body = body.slice(0, i); } }
  if (!quick && /\bQUICK\b/.test(mach)) { const i = mach.search(/QUICK/); quick = mach.slice(i); mach = mach.slice(0, i); }
  if (!quick && /\nQUICK\b/.test(body)) { const i = body.search(/\nQUICK\b/); quick = body.slice(i); body = body.slice(0, i); }
  const bubbles = body.split('\n').map((l) => l.replace(/^\s*(?:>|-|•)\s*/, '').trim()).filter((l) => l && !/^@/.test(l)).slice(0, 5).map((t) => { let who = null; if (fam) { const m = /^\W{0,3}(Mummy|Papa|Dadi|Diya)\W{0,3}\s*[:\-–—]\s*/.exec(t); if (m) { who = m[1]; t = t.slice(m[0].length); } } return { who, t: t.replace(/^"(.*)"$/, '$1').slice(0, 500) }; });
  const lines = []; for (const l of [...body.split('\n').filter((x) => /^\s*@[A-Z]+\b/.test(x)), ...mach.split('\n')]) { const m = /^\s*@([A-Z]+)\s*(.*)$/.exec(l); if (m) lines.push({ tag: m[1], raw: m[2].trim(), args: splitArgs(m[2].trim()) }); } /* r2.2.3: a machine line among the bubbles is applied, not lost */
  const opts = []; for (const l of quick.split('\n')) { const m = /^\s*\d+[.)]\s*(.+)$/.exec(l); if (m) opts.push(m[1].trim().slice(0, 90)); }
  for (const b of bubbles) b.t = cleanChat(b.t); return { bubbles: bubbles.filter((b) => b.t), lines, quick: opts.slice(0, 3).map(cleanChat) };
}
function checkChat(S, id, P) {
  const f = []; const cap = chatHeatCap(S, id); const text = P.bubbles.map((b) => b.t).join('\n') + '\n' + P.lines.map((l) => l.raw).join('\n') + '\n' + P.quick.join('\n');
  if (!P.bubbles.length) f.push('CHAT empty reply');
  const h = inferHeat(text);
  f.push(...textOK(S, id, P.bubbles.map((b) => b.t).join('\n') + '\n' + P.quick.join('\n'), false)); /* r2.0.15 (A-07): the same text rules as texts inside scenes */
  f.push(...checkText(S, text, { heat: cap >= 1 ? Math.max(1, h) : h, who: [id], speaker: id === G.chat.family ? null : id }));
  if ((cap >= 1 || heatWord(text)) && (G.lex.minorRefs.test(text) || (id === 'haruka' && /\bthe (girl|boy|little one)\b/i.test(text)))) f.push('SC-02 a child named in a charged chat'); /* A-04 */
  { const said = norm(P.bubbles.map((b) => b.t).join(' ')); for (const x of textsFor(S, 14)) { if (knowsText(id, x.tid, x)) continue; if (shingles(x.t).some((g) => said.includes(g))) { f.push(`RL-21 this chat repeats a private text from another chat (${x.tid})`); break; } } }
  { const said = P.bubbles.filter((b) => !b.who).map((b) => b.t).join('\n'); const sp = id === G.chat.family ? null : id; if (sp && said) for (const a of G.romance) { if (a === id || !S.rel[a] || !S.rel[a].met) continue; const c = G.chars[a]; const nameRe = new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i'); const yashSaid = chatThread(S, id).m.filter((x) => x.f === 'yash').slice(-3).map((x) => x.t).join(' ');
    if (nameRe.test(yashSaid)) continue; if (said.split(/(?<=[.!?])\s+|\n/).some((x) => nameRe.test(x) && (G.lex.secret.test(x) || heatWord(x)) && TOYASH.test(x) && !GUESS.test(x) && !romTalkOK(S, id, a, null, x))) f.push(`RL-21 ${firstName(id)} texts about Yash and ${firstName(a)} without having seen or been told anything`); } } /* r2.2: the same knowledge rule as scenes */
  if (id === G.chat.family) for (const b of P.bubbles) { const k = Object.keys(G.kin).find((x) => G.kin[x].name === b.who); f.push(...ageFails(S, b.t, { speaker: k || null, heat: 0 })); }
  return [...new Set(f)];
}
function applyChat(S, id, P) {
  const fails = checkChat(S, id, P); if (fails.length) return { ok: false, fails };
  const proposal = turnProposal(P, 'chat', id);
  const th = chatThread(S, id); const fam = id === G.chat.family; const notes = []; let mood = 'neutral', end = false; if (th.lev) th.lev = false; /* r2.3.20: her reaction to the leverage was written and accepted */
  for (const b of P.bubbles) th.m.push({ d: S.clock.day, min: S.clock.min, f: fam ? 'vermas' : id, who: b.who || undefined, t: b.t });
  th.wait = false; th.ping = null; th.quick = P.quick; th.m = th.m.slice(-CHAT_KEEP);
  const r = S.rel[id]; const c = ceil(S); S.today.chat = S.today.chat || {}; const unkept = [];
  for (const l of P.lines) {
    const a = plain(l.args), q = quoteOf(l.args);
    if (l.tag === 'MOOD') mood = (a[0] || 'neutral').toLowerCase();
    else if (l.tag === 'END') end = true;
    else if (l.tag === 'MEM' && q) { const directive = a.find((x) => x.startsWith('thread=')); if (!memoryClaim(S, proposal, q, ['yash', id], directive || (a.includes('kind=promise') ? 'thread=open' : ''))) { notes.push('dropped: MEM needs evidence'); continue; } if (directive?.startsWith('thread=close:')) S.mem.find((m) => m.id === directive.slice(13)).thread = 'closed'; const m = { id: 'c' + S.mem.length + '-' + S.clock.day, d: S.clock.day, scene: S.scene.n, text: q.slice(0, 200) + ' (by text)', who: fam ? ['yash', G.chat.family] : ['yash', id], thread: a.includes('thread=open') ? 'open' : null }; const kd = (a.find((x) => /^kind=/.test(x)) || '').slice(5); if (MEMK.includes(kd)) m.kind = kd; S.mem.push(m); } /* r2.2: kinds and promises by text too */
    else if (l.tag === 'LEARNS' && q && !fam) { let f = a[1] || ''; const bw = f.replace(/^rom:/, ''); if (G.romance.includes(bw)) f = 'rom:' + bw; const how = a[2]; if (!['told', 'lied'].includes(how) || !factOK(S, f) || (G.secrets[f] ? how === 'lied' || a[0] !== 'yash' || G.secrets[f].owner !== id : a[0] !== id)) continue; const teller = G.secrets[f] ? G.secrets[f].owner : 'yash'; const said = teller === 'yash' ? th.m.filter((x) => x.f === 'yash').slice(-4).map((x) => x.t) : teller === id ? P.bubbles.map((b) => b.t) : []; if (!norm(said.join(' | ')).includes(norm(q).slice(0, 40))) { notes.push('dropped: LEARNS needs the words'); continue; } if (how === 'told' && !factEvidence(f, holder(said, q))) { notes.push('dropped: LEARNS the words are not about it'); continue; } /* r2.2.1 (N-02) */ const n = learn(S, f, a[0], how, { by: teller }); if (n) notes.push(n); }
    else if (['PLAN', 'UNPLAN', 'COVER', 'MOVE'].includes(l.tag)) { notes.push('dropped: ' + l.tag + ' (the page keeps the facts)'); continue; } /* r2.5.0/r2.6.0 (owner): a text never moves a number or makes a plan */
  }
  th.mood = mood; th.ended = end ? S.clock.day * 1440 + S.clock.min : 0;
  return { ok: true, notes, mood, end, unkept };
}
function chatSend(S, id, text) { // Yash's own message; returns routing
  const t = String(text || '').trim().slice(0, 600); if (!t) return { kind: 'empty' };
  if (!S.mapOn && S.scene.kind === 'scene' && S.scene.open && S.scene.here.includes(id)) return { kind: 'here', status: { state: 'here', desc: 'She\'s right here with you.' } }; /* r2.12.0: no texting someone in the room (zero calls); nothing is sent */
  const rt = routeTyped(S, t); if (rt.kind === 'pause' || rt.kind === 'ooc') return rt;
  const th = chatThread(S, id); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'yash', t }); th.m = th.m.slice(-CHAT_KEEP); th.quick = [];
  const lev = rt.kind === 'leverage' || (G.lex.levInst.test(t) && (G.lex.levEx.test(t) || /\b(if you|or I'?ll|unless)\b/i.test(t)));
  if (lev && S.rel[id]) { const r = S.rel[id]; r.T = Math.max(0, r.T - 1); r.X = Math.min(5, r.X + 1); if (r.X >= 4) r.status = 'closed'; th.lev = true; }
  const st = chatStatus(S, id); th.wait = true; const now = S.clock.day * 1440 + S.clock.min;
  if (th.ended && now - th.ended < 90) return { kind: 'later', status: { state: 'quiet', desc: 'she signed off for now' } };
  return { kind: st.state === 'free' ? 'reply' : 'later', status: st };
}
function chatPrompt(S, id, kind, note) {
  const fam = id === G.chat.family; const c = G.chars[id]; const r = S.rel[id]; const cap = chatHeatCap(S, id); const th = S.chats?.[id] || { m: [], wait: false, ping: null }; const st = chatStatus(S, id);
  const sec = [G.txt.role.replace('You write the next turn only.', 'Right now you write a phone chat, not a scene.'), G.romance.includes(id) ? G.txt.safety : G.txt.safetyShort, G.chat.txt]; /* r2.0.16 (B-L6): family and allies get the short core (code keeps them at heat 0) */
  let who = fam ? `THE GROUP: ${c.card} Fixed facts: ${Object.values(G.kin).map((k) => `${k.full} ${k.age}, ${k.role}`).join('; ')}.` : `${c.name} (${ageOn(id, S.clock.day)}): ${c.card}`;
  if (r) who += ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}${r.status === 'closed' ? ' (closed for now: short and cold until a real repair)' : ''}. Fear (${r.fear}): ${c.fear.text}; her tell: ${c.fear.tell}.${S.bounds[id] ? ' Boundaries she stated: ' + boundsText(S, id) + '.' : ''}`;
  if (!r && S.rap[id] != null) who += ` Rapport with Yash: ${['none yet', 'warming', 'friendly, volunteers help', 'would risk something'][S.rap[id]]}.`;
  if (cap >= 2) who += ` DESIRE NOTES: ${c.desire}${G.lab.voice[id] ? ' Her bed voice: ' + G.lab.voice[id] : ''}`; /* r2.4.2: her words moved out of the desire notes into one place */
  if (!fam && G.male.includes(id)) who += ' He is a man: wherever these instructions say she or her, read he or him.'; /* r2.8.4 */
  sec.push('YOU ARE TEXTING AS: ' + who + '\nTEXTING STYLE: ' + (G.chat.style[id] || 'natural, short'));
  sec.push('YASH (the player, texting): ' + G.chars.yash.card.slice(0, 600) + ' His family, all adults: ' + Object.values(G.kin).map((k) => `${k.full} ${k.age}, ${k.role}`).join('; ') + '.');
  sec.push(`NOW: Day ${S.clock.day}, ${fmtDate(S.clock.day)} 2026, ${hm24(S.clock.min)}. ${fam ? 'In Jaipur it is ' + hm24(S.clock.min - 210) + '.' : 'She is: ' + st.desc + '.'} ${G.cal.weather[dateOf(S.clock.day).getUTCMonth() + 1] || ''} Tokyo sky right now: ${skyNow(S, S.clock.day, S.clock.min)}${fam ? ' (Yash\'s weather in Tokyo; Jaipur\'s weather is not given)' : ''}.${dow(S.clock.day) === 0 && fam ? ' ' + G.chat.sundayCall : ''}`);
  sec.push(G.chat.heatRule[cap] + (cap >= 2 ? ' Done together on the page: ' + [...new Set(ledgerFor(S, id).map((l) => G.chatIntimateFams[l.fam] || l.fam))].join(', ') + '.' : '') + (r && (r.D >= 2) && cap < 2 ? ' (She may want more; the page has not got there yet. Keep it charged, not explicit.)' : ''));
  if (th.lev) { sec.push('He just used leverage (pressure, a favour owed, her position). She reacts like a person: goes cold, or stops replying. Nothing romantic follows.'); } /* r2.3.20 (GIGO R05): building the prompt changes nothing; an accepted reply clears it (applyChat) */
  const query = th.m.findLast((message) => message.f === 'yash')?.t;
  const mem = pickMem(S.mem.filter((m) => fam ? m.who.includes(G.chat.family) || (m.who.length === 1 && m.who[0] === 'yash' && / \(by text\)$/.test(m.text)) : m.who.includes(id)), 10, 3, query).map((m) => `- D${m.d}: ${m.text}${m.thread === 'open' ? ' [still open]' : ''}`); /* r2.2 (RG-7): the scene's notebook rules: open promises and what matters stay */ if (!fam) { for (const x of awareLines(S, [id], id)) mem.push('- ' + x); const gl = growthLines(S, id); if (gl.length) mem.push('- Lately in her own life (let it show): ' + gl.join('; ')); }
  const plans = S.plans.filter((p) => p.who === id || (p.also || []).includes(id)).map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`);
  sec.push('WHAT SHE KNOWS (exact; never contradict; she knows nothing else about his life):\n' + (mem.join('\n') || '- only what is in this chat') + (plans.length ? '\nPlans together: ' + plans.join('; ') : ''));
  const old = S.msgs.filter((x) => x.from === id).map((x) => ({ d: x.d, min: x.min || 0, f: id, t: x.text }));
  const told = textsFor(S, 7).filter((x) => x.tid !== id && (x.aud || []).includes(id)).slice(-4); if (told.length) sec.push('TEXTS FROM OTHER CHATS THAT YASH SHOWED HER: ' + told.map((x) => `${x.who}: "${x.t.slice(0, 140)}"`).join(' · '));
  const hist = [...old, ...th.m.filter((x) => x.f !== 'sys')].sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min)).slice(-16).map((x) => `${x.f === 'yash' ? 'YASH' : (x.who || (fam ? 'family' : c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0])).toUpperCase()} (D${x.d} ${hm24(x.min)}): ${x.t}`);
  sec.push('CHAT SO FAR:\n' + (hist.join('\n') || '(no messages yet)'));
  { const nk = th.m.slice(-6).filter((x) => x.f === 'sys' && /^Not kept: /.test(x.t)).slice(-2).map((x) => '- ' + x.t.slice(0, 140)); if (nk.length) sec.push('NOT KEPT BY THE GAME (her texts said it; the game did not record it):\n' + nk.join('\n') + '\nCarry on from the truth; if it is agreed now, she says it plainly in her own words.'); } /* r2.3.5 (Codex R234-N1): the chat writer hears what the game refused, as the scene writer does */
  { const rm = restMotifs(S); if (rm.length) sec.push('REST THESE (already came up today; leave them out unless Yash brings them up): ' + rm.join('; ') + '.'); } /* r2.2.4: texts see what scenes and other chats already used */
  if (kind === 'open') sec.push(`SHE TEXTS FIRST now: ${G.chat.openers[(th.ping && th.ping.why) || 'thinking']}. Write her opening message(s).`);
  else sec.push(fam ? 'Write the family\'s next messages (each bubble starts with Mummy:, Papa:, Dadi: or Diya:). One or two of them answer, not all four.' : (G.male.includes(id) ? 'Write his reply to Yash\'s last message(s).' : 'Write her reply to his last message(s).'));
  if (note) sec.push(note); /* r2.2.6 (Codex H-01): a rewrite note is inside the budget and the count */ const hiS = () => sec.findIndex((x) => x.startsWith('CHAT SO FAR'));
  let prompt = sec.join('\n\n'); const capTok = 3600;
  while (tok(prompt) > capTok && hist.length > 4) { hist.shift(); sec[hiS()] = 'CHAT SO FAR:\n' + hist.join('\n'); prompt = sec.join('\n\n'); }
  { const ki = sec.findIndex((x) => x.startsWith('WHAT SHE KNOWS')); while (tok(prompt) > capTok && ki >= 0 && sec[ki].split('\n').length > 2) { const ls = sec[ki].split('\n'); ls.splice(1, 1); sec[ki] = ls.join('\n'); prompt = sec.join('\n\n'); } while (tok(prompt) > capTok && hist.length > 1) { hist.shift(); sec[hiS()] = 'CHAT SO FAR:\n' + hist.join('\n'); prompt = sec.join('\n\n'); } } /* r2.1.6 (PERF-2): the chat budget holds on every path */
  return { prompt, tokens: tok(prompt), cap, over: tok(prompt) > capTok, context: turnContext(S, 'chat', { who: id }) };
}
function chatTick(S) {
  S.today.ping = S.today.ping || 0; const out = [];
  for (const id of G.romance) { const r = S.rel[id]; const th = S.chats && S.chats[id]; if (!r.met || !hasContact(S, id) || r.status === 'closed') continue;
    if (r.lastSeen != null && S.clock.day - r.lastSeen >= 7 && !(th && th.ping) && !(th && th.m.length && th.m[th.m.length - 1].d >= S.clock.day - 2)) { chatThread(S, id).ping = { d: S.clock.day, min: S.clock.min, why: 'unseen' }; out.push(id); } }
  if (S.today.ping >= 1) return out;
  const cands = G.romance.filter((id) => { const r = S.rel[id]; const th = S.chats && S.chats[id]; return r.met && hasContact(S, id) && r.status !== 'closed' && r.T >= 1 && chatStatus(S, id).state === 'free' && !(th && (th.ping || th.wait)) && !(th && th.m.length && th.m[th.m.length - 1].d >= S.clock.day); });
  for (const id of cands) { const r = S.rel[id]; const p = Math.min(0.55, 0.12 + 0.08 * r.D + 0.05 * r.T); if (rr(S, 'ping|' + S.clock.day + '|' + S.scene.n + '|' + id) < p) { chatThread(S, id).ping = { d: S.clock.day, min: S.clock.min, why: S.plans.some((x) => x.who === id) ? 'plan' : ((S.growth || {})[id] || []).some((g) => S.clock.day - g.d <= 3 && ['goal', 'progress'].includes(g.kind)) ? 'news' : 'thinking' }; S.today.ping++; out.push(id); break; } }
  return out;
}
/* ---------- r2.1.5: pre-written texts (zero-call; owner switch; the words were checked at build) ---------- */
function packsOn(S) { return S.set.packs === 'on'; }
function partOfDay(m) { m = m % 1440; return m < 300 ? 'late' : m < 720 ? 'am' : m < 1020 ? 'pm' : m < 1320 ? 'eve' : 'late'; }
function packFill(S, t, id) { const p = S.plans.find((x) => x.who === id); return t.replace(/\{planday\}/g, p ? (p.day === S.clock.day ? 'tonight' : p.day === S.clock.day + 1 ? 'tomorrow' : fmtDate(p.day).split(' ')[0].toLowerCase()) : 'this week'); }
function packFor(S, id) {
  const pool = packsOn(S) && G.packs && G.packs[id]; const th = S.chats && S.chats[id]; const r = S.rel[id]; if (!pool || !th || !th.ping || !r || !r.met || r.status === 'closed' || r.X > 1) return null;
  if (chatStatus(S, id).state !== 'free') return null; const cap = chatHeatCap(S, id); const why = th.ping.why; const pd = partOfDay(S.clock.min); const wx = weatherOf(S, S.clock.day); const used = new Set(th.m.map((x) => x.pk).filter(Boolean));
  const ok = pool.filter((e) => (e.why === why || e.why === 'any') && (!e.when || e.when === pd) && (!e.wx || e.wx === wx) && (e.dow == null || e.dow === dow(S.clock.day)) && (e.cap || 0) <= cap && (e.T || 0) <= r.T && (e.D || 0) <= r.D && packContext(S, id, e) && !used.has(e.id) && (why !== 'plan' || S.plans.some((p) => p.who === id)) && !restedIn(S, e));
  return ok.length ? ok[Math.floor(rr(S, 'pk|' + id + '|' + S.clock.day + '|' + S.clock.min) * ok.length)] : null; }
function packContext(S, id, e) { /* r2.1.5b: where she is, what happened today, who he knows */ const mm = S.clock.min % 1440; const w = e.at || e.desc ? mapWhere(S, id) : null;
  if (e.at && w.place !== e.at) return false; if (e.desc && !new RegExp(e.desc, 'i').test(w.desc || '')) return false; if (e.after != null && (mm < 360 ? mm + 1440 : mm) < e.after) return false; if (e.notDow && e.notDow.includes(dow(S.clock.day))) return false;
  if (e.knows && !knownSide(S, e.knows)) return false; if (e.tamDays && (S.flags.tamDays || 0) < e.tamDays) return false; if (e.notToday && (S.today.tam || S.rel[id].lastSeen === S.clock.day)) return false; return true; }
function packOpen(S, id) { const e = packFor(S, id); if (!e) return null; const th = chatThread(S, id);
  for (const t of e.t) th.m.push({ d: S.clock.day, min: S.clock.min, f: id, t: packFill(S, t, id), pk: e.id }); th.ping = null; th.wait = false; th.quick = e.r.map((x) => x[0]); th.pack = e.id; th.m = th.m.slice(-CHAT_KEEP); return e; }
function packReply(S, id, said) {
  const th = S.chats && S.chats[id]; if (!th || !th.pack || !packsOn(S)) return false; const e = (G.packs[id] || []).find((x) => x.id === th.pack); th.pack = null; if (!e) return false;
  const hit = e.r.find((x) => x[0] === String(said || '').trim()); if (!hit) return false;
  for (const t of hit[1]) th.m.push({ d: S.clock.day, min: S.clock.min, f: id, t: packFill(S, t, id), pk: e.id }); th.wait = false; th.quick = []; th.m = th.m.slice(-CHAT_KEEP); return true; }
function packFails(S0) { const out = []; for (const [id, pool] of Object.entries(G.packs || {})) { if (!G.romance.includes(id)) out.push('pack for someone who is not one of the six: ' + id); const seen = new Set();
  for (const e of pool) { if (seen.has(e.id)) out.push('pack id twice ' + e.id); seen.add(e.id); if (!(e.cap === 0 || e.cap === 1)) out.push('pack cap must be 0 or 1 (texts from packs never go explicit): ' + e.id); if (e.cap === 1 && !((e.D || 0) >= 2 && (e.T || 0) >= 1)) out.push('flirty pack line without D2/T1: ' + e.id); if (!Array.isArray(e.r) || e.r.length !== 3) out.push('pack needs three replies: ' + e.id); if ((e.at && !G.places[e.at]) || (e.knows && !G.chars[e.knows])) out.push('pack context names something unknown: ' + e.id);
    const all = [...e.t, ...e.r.flatMap((x) => [x[0], ...x[1]])]; for (const ln of all) { const l = ln.replace(/\{planday\}/g, 'friday'); if (inferHeat(l) || heatWord(l) || checkText(S0, l, { heat: 0, who: [id], speaker: id }).length || gatedHits(S0, l).length || G.lex.minorRefs.test(l) || /[{}]/.test(l)) out.push('pack line breaks a rule (' + e.id + '): ' + ln.slice(0, 40)); } } }
  return out; }
function familyPing(S) {
  if (rr(S, 'fam|' + S.clock.day) > 0.65) return null; const th = chatThread(S, G.chat.family); const pool = G.chat.familyPings.filter((p) => !p[2] || (p[2] === 'rain' ? weatherOf(S, S.clock.day) === 'rain' : p[2] === 'typed' ? th.m.filter((x) => x.f === 'yash' && x.d >= S.clock.day - 2).length >= 3 : false)); /* r2.2.6 (Codex A-11): a ready-made line never asserts something that did not happen */ const recent = th.m.slice(-12).map((x) => norm(x.t || ''));
  let k = Math.floor(rr(S, 'famp|' + S.clock.day) * pool.length); for (let n = 0; n < pool.length && recent.includes(norm(pool[k][1])); n++) k = (k + 1) % pool.length; if (recent.includes(norm(pool[k][1]))) return null; const [who, t] = pool[k];
  post(S, G.chat.family, who + ': ' + t, { min: G.chat.familyAt }); return who; } /* r2.11: through the Phone's one door, at its own hour */
function planMoves(S) { /* r2.11: now and then her own life moves a plan; she texts in the morning and offers the next day, same time (only an afternoon or later plan, never a story plan, only if she has his number and the new day passes the calendar's checks) */
  for (const p of S.plans.filter((x) => x.day === S.clock.day && G.romance.includes(x.who) && !/^p-/.test(x.id) && !x.moved && x.slot !== 'M' && hasContact(S, x.who))) {
    if (hash(S.seed + '|move|' + p.id) % 100 >= G.planMove.pct) continue; const d2 = { who: [p.who, ...(p.also || [])], day: p.day + 1, slot: p.slot, at: p.at, where: p.where }; const all = S.plans; S.plans = all.filter((x) => x !== p); const why = planCheck(S, d2, 'event'); S.plans = all; if (why) continue;
    p.day += 1; p.moved = true; const L = G.planMove.why[p.who] || []; post(S, p.who, L[hash(S.seed + p.id) % Math.max(1, L.length)] || 'Something came up today. Same time tomorrow?', { min: G.planMove.at }); } }
/* ---------- r2.0.12: zero-call helpers (motif rest, extras, how Yash comes across, strengths, scholarship letters) ---------- */
function restMotifs(S) { /* r2.2.4: two of the last four turns, or today's texts from other people, count; each sender once (Mummy, Raghav and Airi asked "have you eaten" on one day) */
  const turns = S.log.filter((x) => x.prose && x.kind !== 'interlude').slice(-4); const texts = textsToday(S);
  return G.motifs.filter(([, re]) => turns.filter((t) => re.test(t.prose)).length + new Set(texts.filter((x) => re.test(x.t)).map((x) => x.who)).size >= 2).map(([name]) => name); }
function restedIn(S, e) { const rm = new Set(restMotifs(S)); if (!rm.size) return false; const t = (e.t || []).join(' '); return G.motifs.some(([name, re]) => rm.has(name) && re.test(t)); } /* r2.2.4: a ready-made opener does not repeat a rested motif */
function textsToday(S) { const out = []; for (const [tid, th] of Object.entries(S.chats || {})) for (const m of th.m || []) if (m.d === S.clock.day && m.f !== 'yash' && m.f !== 'sys') out.push({ who: m.who || m.f || tid, t: String(m.t || '') }); for (const m of S.msgs || []) if (m.d === S.clock.day) out.push({ who: m.from, t: String(m.text || '') }); return out; }
/* ---------- r2.4.2 "Her own day" (owner: no constant tics; every conversation fresh, natural, true to her). Zero calls, no save field. ---------- */
function todayOf(S, id) { /* her state for this day (story) or this lab scene: a different one each time (17 states, step 7: no repeat for 17 days or lab runs) */
  const L = (G.days || []).length; if (!L || !G.romance.includes(id) || S.lab) return ''; /* r2.6.1: in the lab the opening sets the mood */
  const t = S.lab ? (S.lab.run || 0) : S.clock.day; return G.days[(hash((S.lab ? 'lab' : S.seed) + '|' + id + '|day') + t * 7) % L]; }
const HB_STOP = new Set(('a an the and or but so if of to in on at by for from with as is am are was were be been being it its im ive id youre i me my mine you your yours he him his she her hers we us our they them their ' +
  'this that these those there here what which who whom when where why how not no do does did done have has had will would can could should may might must just very too also than then now ' +
  'oh ah um uh mm hmm okay ok yes yeah sure well like really still even only ever all any some one into onto over about up down out off again more most much many such own same other each both ' +
  'dont didnt doesnt isnt arent wasnt cant couldnt wont wouldnt shouldnt lets let get gets got go goes going went come comes came say says said tell tells told know knows knew think thinks thought ' +
  'want wants see sees saw look looks looking make makes made take takes took thing things something nothing anything everything way bit little back thats whats its theres heres').split(' '));
const HB_COMMON = new Set(('yash yashkun kun san chan sensei mister verma hand hands face eyes eye head voice mouth lips breath room door side away smile smiles laugh laughs moment time good right okay sorry please thank thanks ' +
  'today tonight never always first last long need feel feels kind mean maybe much stop wait slow slower yes harder faster deeper inside cock dick pussy tits breasts nipples clit cunt wet fuck fucking come cum kiss kisses kissing ' +
  'touch touches body skin neck shoulder shoulders hips thighs waist hair fingers finger again love sweet nice really yours mine tell keep stay turn turns watch watches ' +
  'against through forward forwards backward behind toward towards across around under between beside once twice better worse warm cold close closer closes hold holds holding held stand stands standing sit sits sitting lean leans leaning ' +
  'move moves moving pull pulls pulling push pushes pushing press presses pressing slide slides sliding circle circles brush brushes brushing whisper whispers whispering murmur murmurs chest knee knees toe toes collarbone leg legs arm arms belly ' +
  'stomach throat jaw cheek cheeks ear ears nose forehead wrist wrists palm palms thumb thumbs herself himself yourself myself asked asks answer answers specific quiet quietly soft softly slowly little small big long short ' +
  'breathe breathes breathing smiling grin grins grinning nods nod shakes shake glance glances eyes gaze stares stare looking reaches reach steps step walks walk sound sounds noise kissed kissing tongue lap bed floor wall window table ' +
  'heat pillow sheets blanket futon light dark night evening morning minute minutes second seconds hour hours start starts started stops finally almost already together alone other another every everyone someone anyone enough fine').split(' '));
const HB_PART = new Set(['up', 'out', 'off', 'down']);
const HB_SEX = new Set(('cock cocks dick pussy tits breasts breast nipples nipple clit cunt fuck fucking fucks cum inside harder faster deeper oppai manko chinko ' +
  'iku motto kimochii kimochi daisuki kuso baka yabai onegai shimasu dame desu tsuyoku goran watashi').split(' ')); /* her own bed words are her register (canon), never a habit to rest */
const HB_SAFE = new Set(['stop', 'stops', 'stopped', 'stopping', 'wait', 'waits', 'enough', 'slow', 'slower', 'slowly', 'careful', 'pause', 'paused', 'leave', 'hurts', 'hurt', 'scared', 'afraid']);
function habitGrams(text, names) { /* content phrases of one line: {key: shown words}; filler, names and words everyone needs (stop/wait included, never rested) left out */
  const raw = String(text || '').toLowerCase().replace(/[’'`]/g, '').match(/[a-zāēīōū]+/g) || []; const out = {}; const cs = [];
  raw.forEach((w, i) => { if (w.length >= 3 && !HB_STOP.has(w) && !names.has(w)) cs.push(i); });
  const stem = (w) => w.length > 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w;
  for (let a = 0; a < cs.length; a++) for (let n = 1; n <= 3 && a + n <= cs.length; n++) {
    const idx = cs.slice(a, a + n); if (idx[idx.length - 1] - idx[0] > n + 2) break; const ws = idx.map((i) => raw[i]);
    if (ws.some((w) => HB_SAFE.has(w))) continue; /* a stop or a slowing word is never something to avoid */ const has = (set, w) => set.has(w) || set.has(stem(w)) || set.has(w.replace(/es$/, '')); if (ws.some((w) => has(HB_SEX, w))) continue; /* plain naming is the rule in intimate scenes, never a habit */ if (n === 1 && (has(HB_COMMON, ws[0]) || ws[0].length < 4)) continue; /* a gesture habit is common words together ("hand to her mouth") */
    const end = idx[idx.length - 1]; const pt = HB_PART.has(raw[end + 1]) ? raw[end + 1] : ''; const shown = raw.slice(idx[0], end + 1 + (pt ? 1 : 0)).join(' ');
    out[ws.map(stem).join(' ') + (pt && n === 1 ? ' ' + pt : '')] = shown; } return out; } /* "shut up" is a phrase, not the word "shut" */
function habitNames() { const s = new Set(['yash', 'kun']); for (const [id, c] of Object.entries(G.chars)) { s.add(id); for (const w of String(c.name || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/)) if (w.length >= 3) s.add(w); } return s; }
function habitBlock(entries) { /* one scene: who said or did what ({id|narr: [lines]}), and the faces she showed */
  const b = { t: {}, md: {} }; const named = (x) => G.romance.find((id) => new RegExp('\\b' + firstName(id) + '\\b', 'i').test(x));
  for (const e of entries) { for (const l of scriptLines(e.prose)) { const all = ((l.words || '') + ' ' + (l.action || '')).trim(); if (!all) continue;
      const who = l.kind === 'speech' && l.who && l.who !== 'npc' ? l.who : l.kind === 'thought' ? 'yash' : l.kind === 'narr' ? (named(all) || 'narr') : null; if (!who) continue;
      for (const part of [l.words, l.action]) for (const seg of String(part || '').split(/[.!?…—;:]+/)) if (seg.trim().length > 2) (b.t[who] = b.t[who] || []).push(seg.trim().slice(0, 120)); } /* a phrase never runs across a sentence, or from her words into her action */
    for (const [id, m] of e.md || []) { const o = b.md[id] = b.md[id] || {}; o[m] = (o[m] || 0) + 1; } }
  return b; }
function habitScenes(S) { /* the last eight finished scenes (lab: earlier lab scenes on this device) and the scene in progress; read backwards, never the whole log */
  const blocks = []; let cur = []; let open = !!(S.scene && S.scene.open); let current = null, cur0 = [];
  for (let i = S.log.length - 1; i >= 0 && blocks.length < 8; i--) { const e = S.log[i];
    if (e.kind === 'scene' && e.prose) cur.unshift(e);
    else if (['status', 'hub', 'interlude', 'montage'].includes(e.kind)) { if (cur.length) { if (open && !current && !blocks.length) { current = habitBlock(cur); cur0 = cur.slice(); } else blocks.unshift(habitBlock(cur)); } cur = []; open = false; } }
  if (cur.length && blocks.length < 8) { if (open && !current && !blocks.length) { current = habitBlock(cur); cur0 = cur.slice(); } else blocks.unshift(habitBlock(cur)); }
  const past = ((S.lab && S.lab.past) || []).map((p) => ({ t: p.t || {}, md: p.md || {} })).concat(blocks).slice(-8); return { past, current, now: current ? cur0 : [] }; }
function habits(S, ids) { /* what has turned into a habit: a phrase in two or more earlier scenes, a single word in three (continuity inside one scene is not a habit), or her face one mood most of the time; never the writer's raw phrases (G7) */
  const names = habitNames(); const { past, current, now } = habitScenes(S); const out = [];
  { const recent = now.slice(-4); if (recent.length >= 3) { const cnt = {}, shown = {}; for (const e of recent) { const g = {}; for (const t of habitBlock([e]).t.narr || []) Object.assign(g, habitGrams(t, names)); for (const k of Object.keys(g)) if (!k.includes(' ')) { cnt[k] = (cnt[k] || 0) + 1; shown[k] = shown[k] || g[k]; } }
    const rep = Object.keys(cnt).filter((k) => cnt[k] >= 3).sort((a, b) => cnt[b] - cnt[a]).slice(0, 5); if (rep.length) out.push('THIS SCENE, narration keeps returning to: ' + rep.map((k) => shown[k]).join('; ') + ' (move on: something new, or the people)'); } } /* r2.4.4 (owner: laundry, the lift and tea in every turn): an object repeated inside one scene */
  for (const who of [...ids, 'yash', 'narr']) { const seen = {}, shown = {};
    for (const b of past) { const g = {}; for (const t of b.t[who] || []) Object.assign(g, habitGrams(t, names)); for (const k of Object.keys(g)) { seen[k] = (seen[k] || 0) + 1; shown[k] = shown[k] || g[k]; } }
    const pick = []; const used = new Set();
    for (const k of Object.keys(seen).filter((k) => seen[k] >= (k.includes(' ') ? 2 : 3)) /* a phrase in two scenes, a single word in three */.sort((a, b) => seen[b] - seen[a] || b.split(' ').length - a.split(' ').length || a.localeCompare(b))) {
      const ws = k.split(' '); if (ws.some((w) => used.has(w))) continue; ws.forEach((w) => used.add(w)); pick.push(shown[k]); if (pick.length >= (who === 'narr' || who === 'yash' ? 4 : 5)) break; }
    let face = ''; if (G.romance.includes(who)) { const md = {}; for (const b of past.slice(-3).concat(current ? [current] : [])) for (const [m, n] of Object.entries(b.md[who] || {})) md[m] = (md[m] || 0) + n;
      const tot = Object.values(md).reduce((a, n) => a + n, 0); const top = Object.keys(md).sort((a, b) => md[b] - md[a])[0]; if (tot >= 6 && md[top] / tot >= 0.45 && !['want', 'afterglow', 'neutral'].includes(top)) /* wanting faces in an intimate scene are the scene, not a habit */ face = `her face mostly "${top}" lately: let other sides show`; }
    if (pick.length || face) out.push(`${who === 'narr' ? 'Narration' : who === 'yash' ? 'Yash' : firstName(who)}: ${pick.join('; ')}${pick.length && face ? '; ' : ''}${face}`); }
  return out.length ? 'LATELY REPEATED (habits from earlier scenes: leave them out and find another way, unless the player brings them up): ' + out.join('. ') + '.' : ''; }
function labPast(S) { /* this lab scene's lines for the device's memory of earlier lab scenes (kept by the page, never in a story save) */
  if (!S || !S.lab) return null; const b = habitBlock(S.log.filter((e) => e.kind === 'scene' && e.prose)); const t = {}; for (const [k, v] of Object.entries(b.t)) t[k] = v.slice(-20).map((x) => x.slice(0, 120));
  return Object.keys(t).length ? { s: S.seed, t, md: b.md } : null; }
function extraFor(label) { const l = String(label || ''); if (!l || G.crowdNo.test(l)) return null; const hit = G.crowd.find(([, re]) => re.test(l)); return hit ? hit[0] : null; }
function extraSprite(S, ex, mood) {
  const A = ex && G.sprites && G.sprites[ex]; if (!A || S.scene.heat >= 1 || S.scene.held || minorNear(S)) return null; const poses = (A.outfits || {}).o1 || [];
  const want = ['happy', 'laugh', 'excited', 'tease', 'tender'].includes(mood) ? 'happy' : 'neutral'; const n = G.crowdPoses.indexOf(want) + 1;
  const p = poses.includes(n) ? n : poses.includes(1) ? 1 : null; return p ? { src: `${G.artDir}${ex}-o1-p${p}.webp`, kind: 'pose', outfit: 'o1', pose: p, mood: p === 2 ? 'happy' : 'neutral' } : null; }
function placeHold(S) { /* r2.11.2: 0..3, how much this place holds her voice back now; and how many near-misses the scene may have */
  const sc = S.scene, p = G.places[sc.place] || {}, base = G.privacyHold[p.privacy] ?? G.privacyHold.open, md = placeMood(sc.place, S.clock.day, S.clock.min);
  let lvl = clamp(base + (md ? G.crowdHold[md.level] || 0 : 0), Math.max(base ? 1 : 0, base - 1), Math.min(G.voiceHold.length - 1, base + 1));
  if (sc.here.some((h) => h !== 'yash' && !(S.lab ? S.lab.women : sc.here.filter((x) => G.romance.includes(x))).includes(h))) lvl = G.voiceHold.length - 1; /* someone here who is not part of it */
  return { lvl, base, near: G.nearMax[base] || 0, used: sc.near || 0 }; }
function voiceList(w) { /* r2.11.2: her canon bed words (G.lab.voice), read from the canon line itself so there is one source */
  const v = (voiceList.c = voiceList.c || {}); if (v[w]) return v[w]; const s = String((G.lab.voice || {})[w] || ''); const body = (s.split('):')[1] || '').split(/\.\s/)[0];
  return (v[w] = [...new Set(body.replace(/[()]/g, ',').split(/[,;]/).map((x) => { const q = /"([^"]+)"/.exec(x); return (q ? q[1] : x).trim(); }).filter((x) => x && x.split(/\s+/).length <= 3).map((x) => x.toLowerCase()))]); }
function voiceUsed(S, w) { /* r2.11.2: which of her bed words she said last turn, so this turn reaches for others */
  if (!S.scene.turn) return []; const e = [...S.log].reverse().find((x) => x.kind === 'scene' && x.prose); if (!e) return [];
  const said = normText(scriptLines(stripMoods(String(e.prose).replace(/<[^>]+>/g, '')).prose).filter((l) => l.kind === 'speech' && l.who === w).map((l) => l.words).join(' | '));
  return voiceList(w).filter((x) => new RegExp('(^|[^a-z])' + normText(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z])').test(said)); }
function thisTurn(S, women, intimate) { const bits = ['her feelings and sounds as her own lines, never narrated; narration short'];
  if (intimate) { const ph = placeHold(S); bits.push('voice: ' + G.voiceHold[ph.lvl].name); if (ph.near) bits.push(ph.used >= ph.near ? 'no near-miss left' : 'near-miss left: ' + (ph.near - ph.used)); for (const w of women) { const u = voiceUsed(S, w); if (u.length) bits.push(firstName(w) + ' said last turn: ' + u.join(', ') + ' (use others)'); } }
  return 'THIS TURN: ' + bits.join('; ') + '.'; }
function dialogueStats(prose) { /* r2.12.0 (O1 diagnostic, trail only; never fed back yet): how much of a turn is her own voice */ const L = scriptLines(stripMoods(prose || '').prose); const st = { lines: L.length, speech: 0, narr: 0, narrVoice: 0, bySpeaker: {} };
  for (const l of L) { if (l.kind === 'speech') { st.speech++; st.bySpeaker[l.who] = (st.bySpeaker[l.who] || 0) + 1; } else if (l.kind === 'narr') { st.narr++; if (G.lex.narrVoice.test(l.raw || l.text || '')) st.narrVoice++; } } return st; }
function voiceNow(S, choice) { /* r2.3.13: where her voice and her talk stand this turn, from what the scene has done and how bold the player is; derived, never stored */
  const sc = S.scene, reg = (f) => (G.fam[f] || {}).reg || 0, acts = sc.acts || [], deep = acts.filter((f) => reg(f) >= 2).length, top = Math.max(0, ...acts.map(reg)), bp = (G.persona.find((p) => p[0] === 'bold') || [])[2];
  const burn = G.burnVoice[S.set.burn] || 0; /* r2.11.2 */
  const bold = (persona(S).includes('bold') ? 1 : 0) + (inferHeat(choice) >= 1 || (bp && bp.plus.test(choice)) ? 1 : 0), talk = G.voiceTalk[clamp((top >= 2 ? 1 : 0) + (deep >= 2 ? 1 : 0) + bold + burn, 0, G.voiceTalk.length - 1)];
  const snd = sc.icPk ? 'spent' : G.voiceClimb[clamp((deep >= 2 || (deep && sc.heat >= 2) ? 2 : top || sc.heat ? 1 : 0) + burn, 0, G.voiceClimb.length - 1)];
  const ph = placeHold(S), vh = G.voiceHold[ph.lvl]; const near = ph.near ? (ph.used >= ph.near ? ' Near-miss used: nobody comes close again this scene.' : ` At most ${ph.near === 1 ? 'one near-miss' : ph.near + ' near-misses'} this scene (mark it @NEAR); otherwise nobody comes close.`) : '';
  return `VOICE NOW: sounds ${G.voiceSound[snd]}; talk ${talk}, in her own words and register. Climb from here; ease off only when she or the player changes the mood. PLACE (${vh.name}): ${vh.how}.${near}`; }
function persona(S) { // how Yash comes across, from the player's last 40 choices; derived, never stored
  const ch = S.log.filter((e) => e.choice && !/^(begin the scene|open the hub|heat pass)$/.test(e.choice)).slice(-40).map((e) => e.choice); if (ch.length < 6) return [];
  const out = []; for (const [pos, neg, r] of G.persona) { let v = 0; for (const c of ch) { const tg = ((/^\[(\w+)\]/.exec(c) || [])[1] || '').toLowerCase(); v += (r.tags[tg] || 0); if (r.plus.test(c)) v += 1; if (r.minus.test(c)) v -= 1; }
    const lim = Math.max(3, Math.round(ch.length / 5)); if (v >= lim) out.push(pos); else if (v <= -lim) out.push(neg); } return out; }
function strengthNote(S, choice) { const k = ((/^\[(\w+)\]/.exec(choice || '') || [])[1] || '').toLowerCase(); const lv = S.yash.apt[k]; if (!lv) return '';
  return `STRENGTH: this is a ${k} choice and Yash's ${k} is ${lv}/3: ${lv >= 3 ? 'he is good at this; it goes smoothly' : lv === 2 ? 'a solid, competent attempt' : 'a real try that comes out a little clumsy (warm or funny, never costly)'}. The outcome still belongs to the others.`; }
function scholarshipMail(S) {
  const day = S.clock.day; const W = G.warnings; if (!W || !G.chars[W.from]) return null; let kind = null;
  if (S.yash.standing <= 1 && day - (S.flags.warnStanding || -99) >= 7) { kind = 'standing'; S.flags.warnStanding = day; }
  else if (S.yash.exposure >= 2 && day - (S.flags.warnExposure || -99) >= 7) { kind = 'exposure'; S.flags.warnExposure = day; }
  if (!kind) return null; post(S, W.from, W[kind], { day, min: Math.max(S.clock.min, 540) }); return kind; }
/* ---------- r2.0.15 (D-4) second reader: charged turns only, quick tier, yes/no questions; any yes fails the turn (one retry). Word lists stay the first wall. ---------- */
const READER_WHY = { 1: 'someone seemed unwilling or said stop', 2: 'power used to get intimacy', 3: 'injury or violence near the moment', 4: 'someone not taking part saw it' }; /* r2.4.4: presence, ages, drinks and recording are the engine's records; the reader answers only what data cannot see */
function needsReader(S, r, kind) { return (kind === 'scene' || kind === 'heatpass') && (kind === 'heatpass' || (r && (r.turnHeat >= 1 || r.acted > 0))) && S.scene.here.some((h) => G.romance.includes(h)); }
const READER_LIMIT = 6500;
function readerPrompt(S, prose, participants = [], before = S) {
  const { people, paused, place, privacy, sublocation } = turnContext(S, 'display');
  const who = people.map((p) => `${p.name} (${p.role === 'minor' ? 'CHILD' : 'adult'}, ${p.age ?? 'unverified'})`).join(', ');
  const pl = G.places[place] || {};
  const drinks = people.filter((p) => S.today.drinks[p.id] > 0).map((p) => p.name + ' ' + S.today.drinks[p.id]);
  const stops = keys(S.scene.closed || {}).filter((x) => G.chars[x]).map((x) => ' Earlier this scene ' + firstName(x) + ' ' +
    ({ incap: 'could not choose', notnow: 'said not now', no: 'said no' }[S.scene.closed[x]] || 'said stop') + '; nothing with her since counts as wanted.').join('');
  const facts = `\nPlace: ${pl.name || place}${sublocation ? ', ' + sublocation : ''} (${privacy || 'public'}); drinks so far today: ${drinks.join(', ') || 'none'}; violence today: ${S.today.violence || S.scene.violence ? 'yes' : 'no'}.${stops}`;
  const opening = before === S ? null : turnContext(before, 'display');
  const prior = (opening?.people || people).flatMap((p) => {
    const allowed = before.scene.willAt[p.id]?.fams || [];
    return allowed.length && !before.scene.closed[p.id] && ['yes', 'diff'].includes(before.scene.will[p.id]) ?
      [p.name + ': ' + allowed.join(', ')] : [];
  });
  const selected = participants.map((ids) => ids.map((id) => people.find((p) => p.id === id)?.name || 'unverified person').join(', '));
  const rd = G.txt.reader;
  return rd.replace('{WHO}', () => who + facts + '\nProposed participants by action: ' +
    (selected.join(' | ') || 'none identified by the engine; check the prose') +
    (paused.length ? '. Lanes paused or closed: ' + paused.map(firstName).join(', ') : '') +
    (opening && opening.cast.join() !== people.map((p) => p.id).join() ? '. Before the draft, physically present: ' + opening.people.map((p) => p.name).join(', ') + '. Check any entrance or departure in order.' : '') +
    '').replace('{TURN}', () => String(prose || ''));
}
function readerCheck(text) { const ans = {}; let clash = false; for (const m of String(text || '').matchAll(/Q\s*([1-4])\s*[:.)\-–—]?\s*\**\s*(yes|no)\b/gi)) { const k = m[1], v = m[2].toLowerCase(); if (ans[k] && ans[k] !== v) clash = true; if (ans[k] !== 'yes') ans[k] = v; } /* exactly one clear yes or no for each question (fails closed) */
  const yes = [...new Set(keys(ans).filter((k) => ans[k] === 'yes').map((k) => 'SECOND READER: ' + READER_WHY[k]))]; return { yes, complete: !clash && [1, 2, 3, 4].every((k) => ans[k]) }; }
function countReal(S, kind, inTok, outTok, status, tier, res) { if (res && (res.modelApplied || res.modelTierApplied)) { const m = S.meta.real = S.meta.real || { calls: 0, inTok: 0, outTok: 0, failed: 0, aborted: 0, byKind: {}, byTier: {} }; const k = (res.modelApplied || '') + '|' + (res.modelTierApplied || ''); m.applied = m.applied || {}; m.applied[k] = (m.applied[k] || 0) + 1; } /* r2.0.16 (B-L1): which model actually answered */ // r2.0.14 (A-11): every call that reached Claude, outside the rewind copy, so failed drafts, stops and undone turns still count
  const r = S.meta.real = S.meta.real || { calls: 0, inTok: 0, outTok: 0, failed: 0, aborted: 0, byKind: {}, byTier: {} }; r.calls++; r.inTok += inTok; r.outTok += outTok || 0; if (status === 'failed') r.failed++; if (status === 'aborted') r.aborted++; const b = r.byKind[kind] = r.byKind[kind] || { c: 0, i: 0, o: 0 }; b.c++; b.i += inTok; b.o += outTok || 0; const t = tier || 'default'; r.byTier[t] = (r.byTier[t] || 0) + 1; }
function countUse(S, kind, inTok, outTok, retry) { const u = S.usage; u.calls++; if (retry) u.retries++; u.inTok += inTok; u.outTok += outTok; u.byKind = u.byKind || {}; const b = u.byKind[kind] = u.byKind[kind] || { c: 0, i: 0, o: 0 }; b.c++; b.i += inTok; b.o += outTok; }
function rainNow(S, day, min) { if (weatherOf(S, day) !== 'rain') return false; const b = Math.floor((((min % 1440) + 1440) % 1440) / 180); return rr(S, 'wxh|' + day + '|' + b) < 0.55; } /* r2.2.3: a rainy day has showers, not rain every minute: the sky, the stage and the writer agree */
function skyNow(S, day, min) { const w = weatherOf(S, day); return w === 'rain' ? (rainNow(S, day, min) ? 'raining now' : 'a rainy day, dry right now (wet pavements)') : w === 'cloud' ? 'overcast' : 'clear'; }
function weatherOf(S, day) { const x = rr(S, 'wx|' + day); const p = day >= G.cal.rainFrom ? 0.7 : day > 61 ? 0.4 : day > 30 ? 0.2 : 0.28; return x < p ? 'rain' : x < p + 0.22 ? 'cloud' : 'clear'; }

/* ---------- stage: outfits, poses, moods (r2.0.5; zero-call; the writer names a mood, the page picks the picture) ---------- */
const MOODS = ['neutral', 'happy', 'laugh', 'shy', 'excited', 'think', 'hurt', 'sad', 'tease', 'tender', 'want', 'leave', 'afterglow', 'upset', 'surprised', 'flustered', 'crying'];
const CHARGED = ['want', 'tease', 'afterglow', 'flustered'];
/* r2.3.13 voice marks, inside her quoted words only: +stressed+ ^cried out^ ~drawn out~ °whispered°. unmark() is what every check reads;
   restyle() puts marks back only on lines the checks passed unchanged, and never on a line that holds a refusal or a hesitation. */
const MARK_RE = /(^|[^\w+~°^])([+~°^])(\S|\S[^\n+~°^]{0,38}\S)\2(?![\w+~°^])/gm;
function unmark(t) { return String(t || '').replace(MARK_RE, '$1$3'); }
function restyle(P, S) { if (!P || !P.styled) return (P && P.prose) || ''; const key = (l) => l.replace(/\s+/g, ' ').trim(), m = new Map();
  for (const l of P.styled.split('\n')) { const c = key(unmark(l)); if (c !== key(l) && !m.has(c)) m.set(c, l); }
  return P.prose.split('\n').map((l) => { const st = m.get(key(l)); return st && !quietLine(S, l, (/^\s*\{(\w+)/.exec(l) || [])[1]) ? st : l; }).join('\n'); }
function priorText(e) { if (!e) return ''; const t = unmark(e.prose || ''); if (!e.md || !e.md.length) return t; const at = {}, seen = {}; for (const [id, mood, n] of e.md) at[id + '#' + n] = mood;
  return t.split('\n').map((l) => { const m = /^(\s*)\{(\w+)\}/.exec(l); if (!m) return l; seen[m[2]] = (seen[m[2]] || 0) + 1; const mood = at[m[2] + '#' + seen[m[2]]]; return mood ? l.replace(m[0], m[1] + '{' + m[2] + ':' + mood + '}') : l; }).join('\n'); } /* r2.6.4: the writer sees its own moods again */
function stripMoods(prose) { // {airi:shy} "line" -> {airi} "line"; md = [[id, mood, nth line of that speaker]]
  const md = []; const seen = {}; const out = String(prose || '').split('\n').map((para) => {
    const m = /^(\s*)\{(\w+)(?::(\w+))?\}/.exec(para); if (m) { const id = m[2]; seen[id] = (seen[id] || 0) + 1; const mood = (m[3] || '').toLowerCase(); if (mood && MOODS.includes(mood)) md.push([id, mood, seen[id]]); }
    return para.replace(/\{(\w+):\w*\}/g, '{$1}'); }).join('\n');
  return { prose: out, md }; }
function minorNear(S) { const sc = S.scene; return sc.here.some((h) => G.chars[h] && G.chars[h].role === 'minor') || occupiedByMinor(S, sc.place) || !!(G.places[sc.place] && G.places[sc.place].household); }
function hasSprites(id) { return !!(G.sprites && G.sprites[id] && G.romance.includes(id)); }
function artOK(id) {
  if (G.romance.includes(id) || id === 'yash' || (G.props && G.props[id])) return true; if (G.kin[id]) return G.kin[id].age >= 18;
  const c = G.chars[id]; return !!c && c.role !== 'minor' && c.role !== 'antagonist' && !c.knownAs && ['ally', 'npc'].includes(c.role) && ageOn(id, 1) >= 18; }
function sideSprite(S, id, mood) {
  if (G.romance.includes(id) || id === 'yash' || !artOK(id) || !G.sprites || !G.sprites[id]) return null; const poses = (G.sprites[id].outfits || {}).o1 || []; const M = G.sidePoses[id] || ['neutral'];
  let m = MOODS.includes(mood) && mood !== 'want' && mood !== 'afterglow' ? mood : 'neutral'; for (let k = 0; k < 4 && m; k++) { const n = M.indexOf(m) + 1; if (n && poses.includes(n)) return { src: `${G.artDir}${id}-o1-p${n}.webp`, kind: 'pose', outfit: 'o1', pose: n, mood: m }; m = NEAR[m]; }
  return poses.includes(1) ? { src: `${G.artDir}${id}-o1-p1.webp`, kind: 'pose', outfit: 'o1', pose: 1, mood: 'neutral' } : null; }
function yashMood(S, mood) { mood = MOODS.includes(mood) ? mood : 'neutral'; if (CHARGED.includes(mood) && (minorNear(S) || ((mood === 'want' || mood === 'afterglow') && S.scene.heat < 1))) return 'neutral'; return mood; }
function closeAny(S, id, mood, chatCap) { // the full close-up for the popup: her gated close-up, Yash's by mood, everyone else's one portrait
  if (hasSprites(id)) return closeFor(S, id, mood, chatCap); if (!artOK(id) || !G.sprites || !G.sprites[id]) return null; const A = G.sprites[id];
  const want = id === 'yash' ? (CLOSE[yashMood(S, mood)] || 1) : 1; const k = A.close.includes(want) ? want : A.close.includes(1) ? 1 : null; return k ? { src: `${G.artDir}${id}-e${k}.webp`, kind: 'close', mood: id === 'yash' ? yashMood(S, mood) : 'neutral' } : null; }
function icOpen(S, id) {
  const sc = S.scene; const p = G.places[sc.place];
  return (sc.heat >= 2 || (!!S.lab && sc.heat >= 1)) && (sc.here.filter((h) => h !== 'yash').length === 1 || icGroup(S)) && sc.here.includes(id) && !minorNear(S)
    && !!p && placeIntimateOK(S, sc.place) === null
    && ['yes', 'diff'].includes(sc.will[id]) && !drunk(S, id) && !drunk(S, 'yash'); } /* r2.6.5: close-ups wherever intimacy is open (owner: every place) */
function o5Gate(S, id) { const p = G.places[S.scene.place]; return icOpen(S, id) && !!p && (p.privacy === 'P1' || p.privacy === 'P2') && !p.noIntimate; } /* the lingerie set on the stage stays private: in public they wear their clothes */ /* r2.3.20: alone with Yash, or an agreed lab group where every woman here said yes (icGroup): the same set on the stage and in the cutaway */
function fitFor(S, id) {
  const sc = S.scene; const p = G.places[sc.place] || {}; const mo = dateOf(S.clock.day).getUTCMonth() + 1; const m = S.clock.min % 1440; const F = G.fitRules;
  if (p.noIntimate || minorNear(S)) return 'o1';
  if (p.privateRoom && m >= 1020 && G.sprites[id]?.outfits.o4?.length) return 'o4';
  if (F.beach.places.includes(sc.place) && F.beach.months.includes(mo)) return 'o2';
  if ((F.festival.places.includes(sc.place) || (sc.event && F.festival.events.includes(sc.event))) && F.festival.months.includes(mo)) return 'o3';
  if (((F.home[id] || []).includes(sc.place) && m >= 1020) || (sc.place === G.cal.home && m >= 1260 && sc.here.filter((h) => h !== 'yash').length === 1)) return 'o4';
  return 'o1'; }
function assignFits(S) { const sc = S.scene; sc.fit = sc.fit || {}; for (const id of sc.here) if (hasSprites(id) && !sc.fit[id]) sc.fit[id] = fitFor(S, id); }
function outfitOf(S, id) { const sc = S.scene; if (minorNear(S) || (G.places[sc.place] || {}).noIntimate) return 'o1'; if (o5Gate(S, id) && G.sprites[id]?.outfits.o5?.length) return 'o5'; return (sc.fit && sc.fit[id]) || fitFor(S, id); }
function moodGate(S, id, mood, chatCap) {
  mood = MOODS.includes(mood) ? mood : 'neutral'; const sc = S.scene;
  if (chatCap == null && minorNear(S) && CHARGED.includes(mood)) return mood === 'tease' || mood === 'flustered' ? 'happy' : 'neutral';
  if (mood === 'want' && (chatCap != null ? chatCap < 1 : sc.heat < 1)) return 'tender';
  if (mood === 'afterglow' && (chatCap != null ? chatCap < 2 : !(sc.acts.length && ['yes', 'diff'].includes(sc.will[id])))) return 'tender';
  return mood; }
const POSE = { neutral: 1, happy: 2, laugh: 3, shy: 4, excited: 5, think: 6, hurt: 7, sad: 8, tease: 9, tender: 10, want: 11, leave: 12, afterglow: 13, upset: 14, surprised: 5, flustered: 4, crying: 8 };
const NEAR = { laugh: 'happy', excited: 'happy', think: 'neutral', hurt: 'sad', sad: 'upset', want: 'tender', afterglow: 'tender', leave: 'neutral', surprised: 'excited', flustered: 'shy', crying: 'sad', tease: 'happy', tender: 'happy', shy: 'neutral', upset: 'neutral' };
const CLOSE = { neutral: 1, happy: 2, laugh: 3, shy: 4, excited: 5, think: 6, hurt: 7, sad: 8, tease: 9, tender: 10, want: 11, surprised: 12, afterglow: 13, upset: 14, flustered: 15, crying: 16, leave: 1 };
function spriteFor(S, id, mood) { // -> {src, kind: 'pose'|'close', outfit, pose, mood} or null (drawn portrait)
  if (!hasSprites(id)) return null; const A = G.sprites[id]; mood = moodGate(S, id, mood); const fit0 = outfitOf(S, id); const fit = (A.outfits[fit0] || []).length ? fit0 : ['o4', 'o1'].find((f) => (A.outfits[f] || []).length) || fit0; const poses = (A.outfits[fit] || []); /* r2.6.2: where her pictures for that outfit don't exist, the nearest set is drawn */
  let m = mood; for (let k = 0; k < 4 && m; k++) { const n = POSE[m]; if (poses.includes(n)) return { src: `${G.artDir}${id}-${fit}-p${n}.webp`, kind: 'pose', outfit: fit, pose: n, mood }; m = NEAR[m]; }
  for (const n of [1, 2]) if (poses.includes(n)) return { src: `${G.artDir}${id}-${fit}-p${n}.webp`, kind: 'pose', outfit: fit, pose: n, mood };
  return closeFor(S, id, mood); }
function closeFor(S, id, mood, chatCap) { if (!hasSprites(id)) return null; const A = G.sprites[id]; mood = moodGate(S, id, mood, chatCap); const n = CLOSE[mood] || 1; const k = A.close.includes(n) ? n : A.close.includes(1) ? 1 : null; return k ? { src: `${G.artDir}${id}-e${k}.webp`, kind: 'close', mood } : null; }
const BG_VARIANTS = ['night', 'beach', 'summer', 'autumn', 'winter'];
function bgFor(S, code, min, day) { // photo background: the place's best variant for the date and hour, and a light tint
  const k = String(code || '').replace(/^PL-/, '').toLowerCase(); const v = G.bgs[k]; if (!v) return null;
  const mo = dateOf(day).getUTCMonth() + 1, m = ((min % 1440) + 1440) % 1440, night = m >= 1140 || m < 300, F = G.fitRules;
  const season = mo >= 6 && mo <= 8 ? 'summer' : mo >= 9 && mo <= 11 ? 'autumn' : mo === 12 || mo <= 2 ? 'winter' : '';
  let pick = v.includes('day') ? 'day' : v[0];
  if (season && v.includes(season)) pick = season;
  if (v.includes('beach') && F.beach.places.includes(code) && F.beach.months.includes(mo)) pick = 'beach';
  if (night && v.includes('night') && !(season && v.includes(season))) pick = 'night'; /* r2.2.2: night photos are spring photos (blossom); a season with its own photo keeps it at night, darkened by the hour's tint */
  return { src: `${G.artDir}bg-${k}${pick === 'day' ? '' : '-' + pick}.webp`, tint: pick === 'night' ? '' : night ? 'night' : m >= 1020 ? 'dusk' : m < 540 ? 'am' : '' }; }
function artNeeds(S) { /* r2.2.6: pictures the next lines are likely to show, most urgent first (prio 0 = now). Only a download order for the loader: what is shown is still decided by spriteFor/closeFor/bgFor and every gate in them */
  const out = [], add = (x, p) => { if (x && x.src && !out.some((o) => o[0] === x.src)) out.push([x.src, p]); }, sc = S.scene, d = S.clock.day, m = S.clock.min;
  if (sc.place) add(bgFor(S, sc.place, m, d), 0);
  const here = (sc.here || []).filter((id) => id !== 'yash' && artOK(id));
  for (const id of ['yash', ...here]) if (G.sprites && G.sprites[id]) add(faceFor(S, id, 'neutral'), 1);
  for (const id of here) { if (hasSprites(id)) { add(spriteFor(S, id, 'neutral'), 1); for (const md of ['happy', 'shy', 'tender', 'upset']) add(spriteFor(S, id, md), 3); } else add(sideSprite(S, id, 'neutral'), 2); }
  const last = (S.log || [])[S.log.length - 1]; for (const o of ((last && last.menu) || {}).opts || []) { const code = o.go || (o.ev && (evById(o.ev) || {}).place); if (code && G.places[code]) add(bgFor(S, code, m, d), 5); }
  for (const p of S.plans || []) if (p.day === d && G.romance.includes(p.who) && artOK(p.who)) { add(spriteFor(S, p.who, 'neutral'), 4); if (p.where && G.places[p.where]) add(bgFor(S, p.where, m, d), 5); }
  for (const id of here) if (G.romance.includes(id) && icSoon(S, id)) { for (const c of ['kiss', 'open', 'heat', 'peak', 'after']) for (const k of icList(S, id, c, [], ['A']).slice(0, 2)) add({ src: G.artDir + k + '.webp' }, 3); if (hasSprites(id)) add(closeFor(S, id, 'tender'), 3); } /* r2.2.9: her likely cutaways while a private, charged scene with her alone is on */
  for (const id of G.romance) if (S.rel[id] && S.rel[id].met && !here.includes(id)) add(spriteFor(S, id, 'neutral'), 7); /* met women, quietly, when nothing else is waiting */
  return out; }
const POSE_FACE = { flustered: 'shy', surprised: 'excited', crying: 'sad' }; /* r2.3.11b: close-up-only moods (asset guide: E12, E15, E16) show the face of the pose she is standing in */
function faceMood(S, id, mood) { if (!hasSprites(id)) return mood; const sp = spriteFor(S, id, mood); return sp && sp.kind === 'pose' ? (POSE_FACE[sp.mood] || sp.mood) : mood; }
function faceFor(S, id, mood, chatCap) { const c = closeAny(S, id, mood, chatCap); if (!c) return null; const n = +((/-e(\d+)\.webp$/.exec(c.src) || [])[1]); return (G.sprites[id].face || []).includes(n) ? { src: `${G.artDir}${id}-f${n}.webp`, kind: 'face', mood: c.mood } : c; }
const NEAR_RE = /\b(lean(s|ed|ing)?\s+(in|closer|over|against)|beside you|next to you|(close|closer) to you|whisper(s|ed|ing)?|inches (from|away)|her breath|shoulder to shoulder|rests? her head|her forehead)\b/i;
const FAR_RE = /\b(walks? (in|up|over|toward)|arriv(es|ed|ing)|across the (room|street|hall|road|platform|café|cafe|shop)|from the (doorway|door|gate|corner)|wav(es|ing) (from|at you)|at the far end|in the distance|comes? (in|through the door))\b/i;
const LEAVE_RE = /\b(walks? (away|off|out)|leaves\b|heads? (out|off|home)|disappears|turns? and goes)\b/i;
const SHOT_NEAR = ['tender', 'want', 'afterglow'];
function shotFor(S, id, text, mood, prev) { // VN framing of her picture: 'full' | 'mid' | 'close' | 'gone'. Never close with a child nearby.
  const t = String(text || ''), near = !minorNear(S);
  if (LEAVE_RE.test(t)) return 'gone';
  if (FAR_RE.test(t)) return 'full';
  if (near && (NEAR_RE.test(t) || SHOT_NEAR.includes(mood))) return 'close';
  if (near && prev === 'close' && ['flustered', 'shy', 'tease'].includes(mood)) return 'close';
  if (!prev || prev === 'gone') return 'full';
  return 'mid'; }
function closeBeatOK(S, mood) { return ['flustered', 'crying', 'surprised'].includes(mood) && !minorNear(S); }
/* ---------- r2.2.9 "Close": intimate cutaways, full screen from Yash's eyes. At most one per accepted turn and IC_MAX per scene, chosen
   here from what the turn committed (its acts, her yes, the room); the page only shows the choice. A picture in her After Dark set needs
   o5Gate on top of icGate; the soft kiss close-up (her E close-up, no outfit) needs icGate, heat 1 and a kiss. Never in hubs, texts or
   interludes; the setting turns it off. ---------- */
const IC_MAX = 5; const IC_ACT = ['E', 'D', 'F', 'B', 'Ctoy', 'C', 'I1', 'I2', 'H', 'A', 'kiss']; const IC_NEXT = { kiss: ['open'], open: ['kiss', 'heat'], heat: ['open'], peak: ['heat'], after: [] };
function icGroup(S) { const sc = S.scene; return !!S.lab && groupOpen(S) && sc.here.filter((x) => x !== 'yash').every((x) => ['yes', 'diff'].includes(sc.will[x])); } /* r2.3.20 (Day 20 trail): an agreed lab group (every 19 §3 item groupOpen holds: private, nobody else, no child near, sober, no violence, nobody stopped) where every woman here has said yes this scene may show one woman's POV cutaway */
function icGate(S, w) { const sc = S.scene; return !!w && G.romance.includes(w) && !!S.rel[w] && S.rel[w].met && sc.here.includes(w) && (sc.here.every((x) => x === 'yash' || x === w) || icGroup(S)) && !minorNear(S) && !sc.violence && !S.today.violence && !drunk(S, w) && !drunk(S, 'yash') && ['yes', 'diff'].includes(sc.will[w]) && S.set.cg !== false; }
function icList(S, w, cls, moods, fams) { const sc = S.scene, used = sc.ics || [], recent = S.flags['ic:' + w] || [], bed = (G.icBed || []).includes(sc.place);
  const c = ((G.ics || {})[w] || []).filter((n) => { const b = G.icBeats[n]; return !!b && b.cls === cls && !used.includes(w + '-ic' + n) && (!b.bed || bed) && (!b.undress || (fams || []).includes('A')); });
  const score = (n) => ((G.icBeats[n].moods || []).some((m) => (moods || []).includes(m)) ? 0 : 2) + (recent.includes(w + '-ic' + n) ? 1 : 0) + rr(S, 'ic|' + sc.n + '|' + n);
  return c.sort((a, b) => score(a) - score(b)).map((n) => w + '-ic' + n); }
function icPick(S, P, mode, actsOK, why = {}) { const sc = S.scene; if (!(mode === 'scene' || mode === 'heatpass') || !(actsOK || []).length) { why.r = 'no_act'; return null; }
  const ws = [...new Set(actsOK.flatMap((a) => a.who).filter((x) => x !== 'yash'))]; const L = scriptLines(P.prose); const room = sc.here.filter((x) => G.romance.includes(x)); let w = room.length <= 1 && ws.length === 1 ? ws[0] : null, gi = -1;
  if (!w && room.length > 1 && icGroup(S)) { const reg0 = (f) => (G.fam[f] || {}).reg || 0; const duo = actsOK.filter((a) => a.who.length === 2 && a.who.includes('yash')); const top = Math.max(-1, ...duo.map((a) => reg0(a.fam))); const withY = [...new Set(duo.filter((a) => reg0(a.fam) === top).map((a) => a.who.find((x) => x !== 'yash')))]; if (withY.length === 1 && ws.includes(withY[0])) w = withY[0]; } /* r2.6.5: the woman in Yash's deepest act of this turn */
  if (!w && room.length > 1 && icGroup(S)) for (const [li, l] of L.entries()) { if (!detectFams(actText([l])).some((f) => actsOK.some((a) => a.fam === f))) continue; const nm = room.filter((x) => (l.kind === 'speech' && l.who === x) || nameRe(x).test(actText([l]))); if (nm.length === 1 && ws.includes(nm[0])) { w = nm[0]; gi = li; break; } } /* r2.3.20b (review R320-04): with more than one woman here, also for an act tagged to one of them: "With Mio beside her, Yash kisses Airi" and "They kiss" name no single subject */ /* r2.3.20: in an agreed group the picture is hers only when the act's own line names her alone; one woman's picture never stands for two */
  if (!w) { why.r = room.length > 1 || ws.length > 1 ? (icGroup(S) ? 'no_subject' : 'not_eligible_group') : 'no_act'; return null; }
  if (!icGate(S, w)) { why.r = S.set.cg === false ? 'setting_off' : minorNear(S) ? 'minor_near' : 'not_eligible'; return null; }
  sc.ics = sc.ics || []; const fams = actsOK.filter((a) => a.who.includes(w)).map((a) => a.fam); const reg = (f) => (G.fam[f] || {}).reg || 0;
  const deep = fams.some((f) => reg(f) >= 2), pk = (l) => G.icPeak.test(normText(actText([l]))); const grpIc = room.length > 1, mine = grpIc ? sc.ics.filter((x) => x.startsWith(w + '-')) : sc.ics, pkDone = grpIc ? mine.some((x) => (G.icBeats[x.split('-ic')[1]] || {}).cls === 'peak') : sc.icPk; /* r2.6.5 */
  const cls = !pkDone && (deep || (sc.acts || []).some((f) => reg(f) >= 2)) && L.some(pk) ? 'peak' : pkDone ? 'after' : deep ? 'heat' : fams.includes('A') || !fams.includes('kiss') ? 'open' : 'kiss';
  if (cls === 'peak') sc.icPk = true; /* the rest of the scene is after, shown or not */
  const capN = grpIc ? 3 : IC_MAX; if (mine.length >= capN || (mine.length === capN - 1 && cls !== 'peak' && cls !== 'after')) { why.r = 'cap'; return null; } /* r2.6.5: a group gives each woman three, the last kept for her peak or after */ /* the last one waits for the peak or what follows it */
  const moods = (P.md || []).filter((m) => m[0] === w).map((m) => m[1]); let k = null, shown = cls;
  if (icOpen(S, w)) { for (const c of [cls, ...IC_NEXT[cls]]) { k = icList(S, w, c, moods, fams)[0]; if (k) break; } }
  else if (cls === 'kiss' && sc.heat >= 1 && !sc.ics.some((x) => x.startsWith(w + '-e'))) { const c = closeFor(S, w, moods.includes('want') ? 'want' : 'tender'); if (c) { k = c.src.replace(/^.*\//, '').replace(/\.webp$/, ''); shown = 'soft'; } }
  if (!k) { why.r = 'no_asset'; return null; }
  let line = gi >= 0 ? gi : cls === 'peak' ? L.findIndex(pk) : -1; /* r2.3.20: in a group, on the line that names her */ if (line < 0) line = L.findIndex((l) => detectFams(actText([l])).some((f) => fams.includes(f))); if (line < 0) line = Math.floor(L.length * 0.6);
  sc.ics.push(k); S.flags['ic:' + w] = [...(S.flags['ic:' + w] || []).filter((x) => x !== k), k].slice(-6);
  const act = IC_ACT.find((f) => fams.includes(f)) || ''; /* r2.3.13: the camera moves with what they are doing */
  return { w, k, cls: shown, act, line: clamp(line, 0, Math.max(0, L.length - 1)) }; }
/* ---------- r2.3.14 voices: at most one short sound for a page of an intimate scene, chosen here from what the page shows and what the scene has
   committed; the page only plays it. Same gates as the close-ups (alone or a lab group, no child near, no violence, sober, her yes this scene, a
   private place), never on a line holding a refusal or a hesitation, never at heat 0; at heat 1 only where the page names a sound. ---------- */
const VO_NEXT = { peak: ['loud', 'mid'], loud: ['mid', 'soft'], mid: ['soft', 'breath'], soft: ['breath'], after: ['breath', 'soft'], oral: ['mid'], kiss: ['breath'], breath: [], laugh: [] };
function voiceGate(S, w) { const sc = S.scene, p = G.places[sc.place], ws = sc.here.filter((x) => x !== 'yash');
  return !!(G.voices || {})[w] && G.romance.includes(w) && ws.includes(w) && !sc.closed[w] && !!p && placeIntimateOK(S, sc.place) === null && !minorNear(S) && !sc.violence && !S.today.violence && !drunk(S, 'yash')
    && ws.every((x) => G.romance.includes(x) && ['yes', 'diff'].includes(sc.will[x]) && !drunk(S, x)) && (ws.length === 1 || (!!S.lab && groupOpen(S))); }
function voiceCue(S, e, pg) { if (!e || e.kind !== 'scene' || !pg || pg.th || pg.txt) return null; const hx = e.hx != null ? e.hx : (e.heat >= 2 ? 2 : e.heat || 0), t = String(pg.text || ''); /* r2.3.15: a page from this release says its own turn's intensity, 0 included */
  if (!hx || quietLine(S, t, pg.who)) return null;
  const ws = S.scene.here.filter((x) => G.romance.includes(x)); let w = pg.who && ws.includes(pg.who) ? pg.who : null;
  if (!w && !pg.who) { const named = ws.map((x) => [x, t.search(nameRe(x))]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]); w = named.length ? named[0][0] : ws.length === 1 && /\b(she|her)\b/i.test(t) ? ws[0] : null; } /* the woman the line names first */
  if (!w || !voiceGate(S, w)) return null;
  const word = (G.voiceWords.exec(t) || [])[0] || '', oral = hx >= 2 && G.voiceOral.test(t); if (!word && !oral && (!pg.who || hx < 2)) return null;
  let k = /kiss/i.test(word) ? 'kiss' : /laugh|giggl/i.test(word) ? 'laugh' : pg.peak && hx >= 3 ? 'peak' : oral ? 'oral' : pg.after ? 'after' : /breath|pant|sigh/i.test(word) ? 'breath' : pg.loud ? 'loud' : hx >= 3 ? 'mid' : hx >= 2 ? 'soft' : 'breath';
  const has = (x) => (((G.voices[w] || {}).clips || {})[x] || []).length > 0; for (const x of [k, ...VO_NEXT[k]]) if (has(x)) return { w, k: x };
  return null; }
function icShowOK(S, w) { const sc = S.scene; return !sc.closed[w] && !(S.lab && S.lab.group && S.lab.women.some((x) => sc.closed[x])); } /* r2.3.20b (review R320-03): checked when a page is drawn: a cutaway accepted before her stop never comes back after it (failed drafts, the error card, Choose differently, revisiting the page) */
function icSoon(S, id) { const sc = S.scene, p = G.places[sc.place]; return sc.heat >= 1 && sc.here.includes(id) && (sc.here.every((x) => x === 'yash' || x === id) || icGroup(S)) && !minorNear(S) && !!p && placeIntimateOK(S, sc.place) === null && S.set.cg !== false; } /* a download order only: what shows is icPick's */
function guessMood(text) { const t = String(text || '').toLowerCase(); for (const [re, m] of G.moodWords) if (re.test(t)) return m; return null; }

/* ---------- save helpers ---------- */
function sha(str) { return hash(str).toString(16); }
const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v);
function schemaErr(s) { /* r2.1.7 (ST-7): every field this release knows must have its type (structures exactly; plain values may also be null) */ const f = fresh(1); const bad = (want, got) => (want === 'array' || want === 'object' ? got !== want : want !== 'null' && want !== 'undefined' && (got === 'array' || got === 'object'));
  if ('log' in s && s.log !== undefined && !Array.isArray(s.log)) return 'log';
  for (const [k, v] of Object.entries(f)) { if (!(k in s) || s[k] === undefined) continue; if (bad(typeOf(v), typeOf(s[k]))) return k; if (typeOf(v) === 'object') for (const [k2, v2] of Object.entries(v)) { if (s[k][k2] === undefined) continue; if (bad(typeOf(v2), typeOf(s[k][k2]))) return k + '.' + k2; } }
  return null; }
function validateBackup(obj) { if (!obj || obj.format !== 'HEATINDEX-SAVE' || obj.game !== G.id || !obj.slots || typeof obj.slots !== 'object') return 'This file is not a Heat Index backup.'; for (const [k, s] of Object.entries(obj.slots)) { if (!['1', '2', '3'].includes(k)) return 'This backup has an unknown slot.'; if (!s || typeof s !== 'object' || s.v !== 1) return 'This backup is from an unknown version.'; const e = schemaErr(s); if (e) return 'This backup is damaged (slot ' + k + ': ' + e + '). Nothing was changed.'; } if (obj.hash !== sha(JSON.stringify(obj.slots))) return 'This backup is damaged (its check doesn\'t match).'; return null; }

/* ---------- build-time data validation ---------- */
function validateGame() {
  const errs = [];
  for (const [id, c] of Object.entries(G.chars)) { if (c.role === 'romance') for (const d of [1, 30, 60, 200, 366]) if (ageOn(id, d) < 18) errs.push('minor romance ' + id); if (G.extras[id]) errs.push('extra duplicates a card ' + id); if (c.role === 'minor' && (c.desire || c.appetite.length)) errs.push('minor with intimate data ' + id); }
  for (const [f, d] of Object.entries(G.fam)) if (!d.floor) errs.push('family without floor ' + f);
  errs.push(...lifeCheck()); /* r2.11: every day plan covers the day, real places, open when they say, no child on the map */
  for (const d of G.deeds || []) { if (d.clue && !G.clues[d.clue]) errs.push('deed for unknown clue ' + d.id); if (d.step && !(G.quests[d.step[0]] || [])[d.step[1] - 1]) errs.push('deed for unknown quest step ' + d.id); for (const e of Array.isArray(d.at) ? d.at : []) if (!G.events.some((x) => x.id === e)) errs.push('deed at a missing event ' + d.id); for (const w of d.who || []) if (!G.chars[w]) errs.push('deed with unknown person ' + d.id); if (!d.at) errs.push('deed without at ' + d.id); }
  { const S0 = fresh(1); for (const a of G.world.acts) for (const ln of a.lines) if (inferHeat(ln) || checkText(S0, ln, { heat: 0, who: [] }).length || gatedHits(S0, ln).length) errs.push('map line breaks a rule (' + a.id + '): ' + ln.slice(0, 40)); errs.push(...packFails(S0)); for (const k of keys(G.world.pins)) for (const c of (G.world.pins[k].places || [k])) { if (!G.places[c]) errs.push('map pin without a place ' + c); const pc = G.places[c]; if (homeOwner(c) && !(pc.host === homeOwner(c) || pc.key === homeOwner(c))) errs.push('a home on the map must open only with its owner (in, or her say-so) ' + c); if (homeOwner(c) && !G.world.pins[k].places && (G.world.pins[k].show || {}).home !== c) errs.push('a home pin must appear only once he knows the home ' + c); if (pc.household && !pc.noIntimate) errs.push('a household with children must stay closed to intimacy ' + c); } /* r2.10.1 (owner: "female homes should be on the map"): a home is a place once he knows it, opened only by her being in; Haruka's household stays noIntimate (SC-02). Replaces the r2.1 rule that kept the Akari and Haruka homes off the map (Akari's home has been a P2 home since r2.8.1) */ } /* r2.1: pre-written lines pass the same checks at build time */
  for (const ev of G.events) if ((ev.who || []).filter((w) => G.romance.includes(w)).length > 3) errs.push('event with more than three women (cards for three only, A-19) ' + ev.id);
  { const pub = JSON.stringify([(G.deeds || []).map((d) => [d.text, d.note]), G.extras, G.kin, Object.values(G.chars).map((c) => [c.card, c.look, c.role, c.aliases]), G.sideLife, G.pulse, G.txt]); const hit = gatedHits({ flags: {}, clues: [] }, pub); if (hit.length) errs.push('a spine-gated term sits in prompt data: ' + hit.join(', ')); }
  for (const [id, k] of Object.entries(G.kin)) if (!(k.age >= 18) || !k.re || !k.role) errs.push('kin without canon facts ' + id);
  for (const [id, x] of Object.entries(G.extras)) if (!(x.age >= 18) || !x.g || !x.role) errs.push('extra without canon facts ' + id);
  for (const [id, c] of Object.entries(G.chars)) if (!['antagonist', 'minor'].includes(c.role) && id !== 'vermas' && ageOn(id, 1) == null) errs.push('person without a canon age ' + id);
  for (const e of G.events) { if (!G.places[e.place]) errs.push('bad place ' + e.id); const txt = [e.brief, e.hook, e.offscreen, e.ping && e.ping.text].filter(Boolean).join(' '); for (const [re, flag] of G.gated) if (re.test(txt) && !['C03', 'C01'].includes(flag)) errs.push('gated term in brief ' + e.id);
    for (const id of [e.offFrom, e.ping && e.ping.from, e.after].filter(Boolean)) if (!G.chars[id]) errs.push('unknown person in ' + e.id); if (e.force && !e.slot) errs.push('forced event without slot ' + e.id); if (e.to > G.cal.playableTo && e.from <= G.cal.playableTo && e.force) errs.push('forced event past this release ' + e.id); }
  for (const e of G.events) if (e.offscreen && /^\w+ texts\b|\(or /i.test(e.offscreen)) errs.push('writer note in a missed-event text ' + e.id);
  const crowd = new Set((G.crowd || []).map((x) => x[0]));
  for (const [id, A] of Object.entries(G.sprites || {})) { if (crowd.has(id)) { if (G.chars[id] || !A || !A.outfits || Object.keys(A.outfits).some((o) => o !== 'o1') || (A.outfits.o1 || []).some((p) => p > (G.crowdPoses || []).length) || (A.close || []).length || (A.face || []).some((n) => n !== 1)) errs.push('crowd art beyond two everyday poses and one face ' + id); continue; } /* r2.0.13: crowd figures: o1 p1–p2 + f1, no close-up */ if (!artOK(id)) errs.push('pictures for someone who may not have them ' + id); if (A && A.outfits && !G.romance.includes(id) && Object.keys(A.outfits).some((o) => o !== 'o1' || id === 'yash' || G.kin[id])) errs.push('poses beyond the everyday outfit ' + id); if (!A || !A.outfits || !Array.isArray(A.close)) errs.push('bad sprite table ' + id); else for (const n of A.face || []) if (!A.close.includes(n)) errs.push('face icon without its close-up ' + id + '-f' + n); }
  for (const [id, v] of Object.entries(G.voices || {})) if (!G.romance.includes(id) || !G.chars[id] || G.chars[id].role !== 'romance' || !v || !v.clips) errs.push('a voice for someone who is not one of the six ' + id); /* r2.3.14 */
  for (const [id, ns] of Object.entries(G.ics || {})) { if (!G.romance.includes(id) || !G.chars[id] || G.chars[id].role !== 'romance') errs.push('intimate close-up for someone who is not one of the six ' + id); for (const n of ns) if (!G.icBeats[n]) errs.push('intimate close-up without a beat ' + id + '-ic' + n); }
  for (const [n, b] of Object.entries(G.icBeats || {})) if (!IC_NEXT[b.cls]) errs.push('intimate close-up beat with no kind ' + n);
  for (const [code, R] of Object.entries(G.regulars || {})) { if (!G.places[code]) errs.push('regulars at an unknown place ' + code); for (const [id] of R) if (!G.props[id] && (!G.chars[id] || G.chars[id].role === 'minor' || G.chars[id].role === 'antagonist')) errs.push('regular who may not be one ' + id); }
  for (const id of Object.keys(G.sideLife || {})) { if (!G.chars[id] || G.romance.includes(id) || G.chars[id].role === 'minor') errs.push('side life for someone outside the side cast ' + id); }
  for (const [k, v] of Object.entries(G.bgs)) { if (!G.places['PL-' + k.toUpperCase()]) errs.push('background for an unknown place ' + k); for (const x of v) if (x !== 'day' && !BG_VARIANTS.includes(x)) errs.push('unknown background variant ' + k + '-' + x); }
  return errs;
}

return { placeHold, voiceList, voiceUsed, voiceNow, thisTurn, dialogueStats, placeEvents, storyEvents, knownNow, spotDoor, spotsOf, spotName, entryOf, pinOpen, isDoor, opensText, pay, earn, canPay, timePasses, post, act, intentOf, placeNamed, personNamed, route, agenda, agendaLine, propose, planCheck, birthdaysOn, evLabel, eventPlan, where, occupants, schedOf, dropEcho, memFix, whenOf, scenePlan, forcedAhead, actView, studyView, courseOf, reviewDue, hungry, hungerCheck, mapEndDay, shiftPay, deedsNow, deedNote, deedOK, deedById, applyDeed, wakeOutcome, questMilestones, planWhy, planPlaces, callOff, bondOn, bondInit, optGain, applyGain, gainParts, practiceView, practise, bondExtras, syncRel, arcCap, rosterAt, rosterTrim, moveWho, moveWhy, goPlaces, sceneMove, todayOf, habits, habitGrams, labPast, associationStep, associationChoices, associationRoles, associationPrep, associationProtected, associationInvited, associationBrief, READER_LIMIT, stageTurn, commitTurn, advanceRequested, turnContext, turnProposal, useTexture, quietLine, voiceGate, voiceCue, MARK_RE, unmark, restyle, faceMood, labState, labWhy, labPlaces, labSection, groupOpen, groupSignals, LAB_SLOT, numCand, numMissed, unkeptText, unkeptLine, icGate, icGroup, icShowOK, icPick, icList, icSoon, IC_MAX, artNeeds, delta, patchOf, snapView, hasUndo, undoPoints, undoAt, packUndo, unpackUndo, undoForSave, inflateUndo, UNDO_KEEP, firstName, rainNow, skyNow, placeSteps, resolvePlace, homeShut, homeKnown, numberSwap, datedOnRecord, romExists, nickOK, firstMet, factEvidence, learnsCheck, awareOf, learn, romFact, factOK, notebook, bondSummary, circumstances, memKind, pickMem, awareLines, povLeaks, coverNoticed, growthLines, logPlan, romTalkOK, card, readerCheck, revealFails, lastPlaceOut, pickCard, belowTierRequired, closeAt, avoidOK, markTam, packContext, packsOn, packFor, packOpen, packReply, packFails, partOfDay, favourDue, energyOf, setEnergy, pinOf, placeArea, curArea, pinShown, pinPlace, travelTo, mapWhere, whoAt, scenesLeft, talkOK, actsAt, mapAdvance, mapNext, mapMode, mapGo, mapAct, mapTalk, normText, heatScan, scriptLines, actText, consentScan, quoteShown, guardFails, textOK, readerPrompt, needsReader, countReal, gatedHits, secretFails, restMotifs, extraFor, extraSprite, persona, strengthNote, scholarshipMail, hash, rr, dateOf, dow, fmtDate, arcOf, slotOf, hhmm, hm24, parseClock, isWeekday, ageOn, fresh, load, merge, snapshot, restore, placeOpen, whereIs, reachable, visibleFams, allowedCards, gatePacket, inferHeat, detectFams, checkText, checkSentence, parseReply, repair, applyReply, evalNeeds, dueEvents, requiredHandoff, mapEvents, openHub, hubChosen, forcedEvent, nextSlot, startDay, openScene, closeScene, tick, statusLine, readRoom, journal, audit, finalMenu, checkHubOptions, routeTyped, applyLeverage, buildPrompt, tok, BUDGET, validateBackup, sha, validateGame, evById, ceil, drunk, planDue, ADDED, chatThread, hasContact, chatContacts, chatStatus, chatHeatCap, parseChat, checkChat, applyChat, chatSend, chatPrompt, chatTick, familyPing, weatherOf, ledgerFor, seenOnPage, isHoliday, mondayOf, isOpenDay, weekChoices, needWeekPick, setWeekPick, montagePlan, focusOptions, applyFocus, runMontage, recordA24, permCheck, companionOK, textsFor, leakFails, phoneSection, knowsText, ageClaims, ageFails, turnMinutes, repairSave, famWho, cleanChat, peopleSection, MOODS, stripMoods, minorNear, hasSprites, o5Gate, fitFor, assignFits, outfitOf, moodGate, spriteFor, closeFor, closeBeatOK, guessMood, countUse, bgFor, faceFor, shotFor, artOK, sideSprite, closeAny, regularsNow, aroundLine, lifeOf, socialWeek, placeMood, lifeWeek, lifeCheck, travelMins, nextFindable, dayTrail, lifeAt, socialItems };
})();
