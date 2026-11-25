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
function isoDate(day) { return dateOf(day).toISOString().slice(0, 10); } /* used by the campaign QA harness */
const dow = (day) => dateOf(day).getUTCDay();
function fmtDate(day) { const d = dateOf(day); return `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; }
function arcOf(day) { const a = G.cal.arcs.find((x) => day >= x.from && day <= x.to); return a ? a.id : 'B'; }
function slotOf(min) { const m = min % 1800; for (const k of G.cal.slotOrder) { const [a, b] = G.cal.slots[k]; if (m >= a && m < b) return k; } return min < 360 ? 'N' : 'N'; }
function hhmm(min) { const m = ((min % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return `${h % 12 || 12}:${String(mm).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`; }
function hm24(min) { const m = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }
function parseClock(s, cur) { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); if (!m) return null; let v = (+m[1]) * 60 + (+m[2]); while (v < cur - 120) v += 1440; return v; }
const isHoliday = (day) => !!G.cal.holidays[day]; // r2: keyed by day number
const isWeekday = (day) => { const d = dow(day); return d >= 1 && d <= 5 && !isHoliday(day); };
function ageOn(id, day) { const c = G.chars[id]; if (!c.born) return c.age; const [mm, dd] = c.born.split('-').map(Number); const t = dateOf(day).getTime(), t0 = dateOf(1).getTime(); let a = c.age; for (const y of [2026, 2027]) { const b = Date.UTC(y, mm - 1, dd); if (b > t0 && b <= t) a++; } return a; }

/* ---------- fresh state (SV-07) ---------- */
function fresh(slot, set) {
  const rel = {}; G.romance.forEach((id) => { rel[id] = { met: false, T: 0, D: 0, R: 0, X: 0, tier: 0, fear: 'untouched', stance: 'S0', prot: 'none', cover: 0, lastSeen: null, tbArc: null, gestureScene: -9, focusDay: -99, interlude: false, status: 'unmet' }; });
  const rap = {}; G.allies.forEach((id) => { rap[id] = 0; });
  const bond = {}, pairX = {}; keys(G.pairs).forEach((k) => { bond[k] = G.pairs[k][0]; pairX[k] = G.pairs[k][2]; });
  return { v: 1, appv: APPV, game: G.id, slot: slot || 1, seed: String(Date.now() % 1e9) + Math.floor(Math.random() * 1e6),
    clock: { day: 1, min: 420 }, arc: 'A', pace: 'day',
    scene: { n: 0, turn: 0, kind: 'hub', place: 'PL-TRAIN', here: [], heat: 0, held: false, card: null, startMin: 420, forks: 0, decisions: 0, letRun: false, firsts: [], closed: {}, will: {}, pushes: {}, violence: false, event: null, frame: null, moved: {}, moves: [], stars: [], qsteps: [], acts: [], open: false, lastSlot: false, easy: 0, qn: 0, fit: {}, willAt: {}, refused: [], risk: {}, ics: [], icPk: false },
    today: { day: 1, played: [], gain: {}, drinks: {}, mystery: false, mode: null, late: false, notes: [] },
    rel, rap, bond, pairX, earned: [],
    yash: { energy: 5, lastArea: null, standing: 3, purse: G.cal.income, exposure: 0, apt: { heart: 1, wit: 1, hands: 1, nerve: 1 }, knack: null, ticks: {}, lateStreak: 0, studyDay: -99, cashShifts: 0 },
    plans: [], doors: {}, bounds: {}, keys: {}, ledger: [], last3: [], mem: [], chronicle: [], arcSummary: {}, knows: { 'survival-folder': ['raghav'] }, aware: {}, growth: {}, planLog: [], clues: [],
    props: { dabba: G.dabba, folder: 'Raghav\'s survival folder (phone): orientation help' }, flags: {}, quests: {},
    fixed: { done: [] }, eventsDone: [], interludeQueue: [], msgs: [], tone: [], fresh: [], textureUsed: [], usage: { calls: 0, retries: 0, refused: 0, inTok: 0, outTok: 0, byKind: {} },
    flow: 'menu', pending: null, chats: {}, week: null, worldQueue: [], focusLog: {}, mapOn: false, set: Object.assign({ voice: '2p', dial: 'Full', burn: 'Standard', writer: 'balanced', packs: 'off', numbers: false, text: 'M', read: 'vn', sound: false, stage: true, motion: true, cg: true }, set || {}),
    log: [], meta: { saveNo: 0, device: '', created: Date.now(), chunks: [] } };
}
const EXACT = new Set(['props', 'knows']); /* r2.2.5 (Codex SV-03): lists of things Yash has or knows are taken as saved; a dropped folder is not handed back by the defaults */
function merge(base, saved) { // load(): merge defaults (baseline §3)
  if (Array.isArray(base) || base === null || typeof base !== 'object') return saved === undefined ? base : saved;
  const out = Object.assign({}, saved || {}); for (const k of keys(base)) if (saved && EXACT.has(k) && saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k])) out[k] = saved[k]; else out[k] = (saved && k in saved) ? (typeof base[k] === 'object' && base[k] && !Array.isArray(base[k]) && saved[k] && typeof saved[k] === 'object' && !Array.isArray(saved[k]) ? merge(base[k], saved[k]) : saved[k]) : clone(base[k]);
  return out;
}
function load(saved) { const f = fresh(saved && saved.slot, saved && saved.set); const s = merge(f, saved); s.seed = saved.seed || f.seed; s.set.dial = 'Full'; s.set.read = 'vn'; liveMenu(s); return repairSave(s); }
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
function placeOpen(code, day, min) { const p = G.places[code]; if (!p) return false; if (p.closedFrom != null && day >= p.closedFrom) return false; if (p.closedDow != null && dow(day) === p.closedDow) return false; if (p.weekdaysOnly && !isWeekday(day)) return false; if (p.hours) { const m = min % 1440; const end = (p.hoursLate && (dow(day) === 5 || dow(day) === 6)) ? p.hoursLate : p.hours[1]; const mm = (m < 360 ? m + 1440 : m); return mm >= p.hours[0] && mm < end; } return true; }
function closeAt(code, day) { const p = G.places[code]; if (!p || !p.hours) return null; return p.hoursLate && (dow(day) === 5 || dow(day) === 6) ? p.hoursLate : p.hours[1]; } /* r2.1.5b: closing minute (past midnight as 1440+) */
function gridKey(id, day) { const c = G.chars[id]; const d = dow(day); if (!c.grid) return null; if (c.grid.tam) return 'tam'; const g = c.grid; const k = d === 0 ? 'sun' : d === 6 ? 'sat' : d === 1 && g.mon ? 'mon' : d === 4 && g.thu ? 'thu' : 'wk'; return g[k] ? k : 'wk'; }
function whereIs(id, day, min) { // returns {desc, place|null}
  const c = G.chars[id]; const slot = slotOf(min); const d = dow(day);
  if (c.grid && c.grid.tam) { if (d === 2) return { desc: 'Tuesday off (Tamayura closed): errands, Kappabashi, free', place: null }; const m = min % 1440; if (m >= 480 && m < 1020) return { desc: 'working the café', place: 'PL-TAM-CAFE' }; const bp = G.places['PL-TAM-BAR']; const close = closeAt('PL-TAM-BAR', day) || 1440, mm = m < 360 ? m + 1440 : m; if (mm >= bp.hours[0]) { if (mm < close) return { desc: 'working the bar', place: 'PL-TAM-BAR' }; if (mm < close + 60) return { desc: 'after closing, at the Closing Table', place: 'PL-TAM-BACK' }; return { desc: 'asleep upstairs', place: null }; } if (m < 420) return { desc: 'asleep upstairs', place: null }; return { desc: 'prep at Tamayura', place: 'PL-TAM-CAFE' }; } /* r2.1.5b: the bar closes at midnight, 1 a.m. Fri/Sat (canon 13, 20) */
  const k = gridKey(id, day); if (!k) return { desc: 'unknown', place: null };
  { const segs = (c.grid.seg || {})[k]; if (segs) { const m0 = min % 1440, mm = m0 < 360 ? m0 + 1440 : m0; const sg = segs.find((x) => mm >= x[0] && mm < x[1] && (!x[4] || x[4].includes(d))); if (sg) return { desc: sg[2], place: sg[3] || null }; } } /* r2.1.7 (R-08): minute segments, place and words from the same segment */
  const desc = c.grid[k] && c.grid[k][slot] || 'busy'; let place = null;
  if (id === 'akari' && d === 4 && (slot === 'N' || (slot === 'E' && (min % 1440) >= 1200)) && (min % 1440) < 1350) place = 'PL-TAM-BAR';
  else if (id === 'akari' && /office|seminar/.test(desc)) place = 'PL-ECON1';
  else if (id === 'saki' && /track|practice/.test(desc)) place = 'PL-TRACK';
  else if (id === 'kaede') place = /attic/.test(desc) ? 'PL-NAK-ATTIC' : 'PL-NAK';
  else if (id === 'haruka' && /Tower|meetings/.test(desc)) place = 'PL-ADMIN';
  else if (id === 'airi' && /Yanaka/.test(desc)) place = 'PL-YANAKA';
  return { desc, place };
}
function reachable(S) { // women Yash could meet or text now (EN-14)
  const { day, min } = S.clock; return G.romance.filter((id) => S.rel[id].met).map((id) => { const w = whereIs(id, day, min); const shut = w.place && homeShut(S, w.place, []); return { id, desc: shut ? 'at home (Yash does not know where she lives)' : w.desc, place: shut ? null : w.place, home: shut }; }); /* r2.2.3: her own home stays hers until she brings him or a plan names it */
}
function occupiedByMinor(S, place) { const p = G.places[place]; if (!p || !p.household) return false; return G.chars.rin && slotOf(S.clock.min) !== 'M'; }

/* ---------- gate (RL-10..18, IN-01..04, SC-01/02/06/08) ---------- */
const ceil = (S) => { const c = G.ceilings[S.arc]; return { T: c.T, D: c.D, tier: c.tier - (S.set.burn === 'Slow' ? 1 : 0), bond: c.bond }; };
function drunk(S, id) { return (S.today.drinks[id] || 0) >= 3; }
function ledgerFor(S, id) { return S.ledger.filter((l) => l.who.includes(id)); }
function doneFam(S, id, fam) { return ledgerFor(S, id).some((l) => l.fam === fam); }
function placeIntimateOK(S, place) { const p = G.places[place]; if (!p || p.noIntimate || !p.privacy) return 'not a place for this'; if (occupiedByMinor(S, place)) return 'children in the household'; return null; }
function visibleFams(S, id) {
  const r = S.rel[id]; if (!r || !r.met || G.chars[id].role !== 'romance') return [];
  if (r.X >= 4 || r.status === 'closed') return [];
  if (S.scene.closed[id] || drunk(S, id) || drunk(S, 'yash')) return [];
  if (S.scene.violence || S.today.violence) return []; // A-16: violence today closes intimacy for the day
  if (S.scene.here.some((h) => G.chars[h] && G.chars[h].role === 'minor')) return [];
  if (placeIntimateOK(S, S.scene.place)) return [];
  const c = ceil(S); const out = []; const doors = S.doors[id] || {}; const pl = G.places[S.scene.place] || {};
  const below = r.tier >= 2 && belowTierRequired(S, id); /* r2.1.6 (S-11, IN-04): after two scenes at the pair's tier, this one sits below it */
  const lastHere = lastPlaceOut(S, id); /* r2.1.6 (LAW-2, IN-03): the pair's own last place, unless she proposes it herself */
  const p3low = pl.privacy === 'P3' && (r.tier < 3 || !((S.scene.risk || {})[id] === S.scene.place) || regularsNow(S, S.scene.place).length > 0); const keyed = pl.key && pl.key !== id && !((S.keys || {})[S.scene.place]);
  for (const [f, def] of Object.entries(G.fam)) {
    if (def.group && !groupOpen(S)) continue;
    if (f === 'frame' && (G.frameApart || []).some((x) => x[0] === id && x.slice(1).some((y) => S.scene.here.includes(y)))) continue; /* r2.3.8: canon 17 LAW, her frame never with Airi in the room */ // J dormant until 19 checklist + arc (IN-12); r2.3.8: open only in a lab group that passes groupOpen
    if (S.arc === 'A' && f === 'J') continue;
    if (def.floor.T && r.T < def.floor.T) continue; if (def.floor.D && r.D < def.floor.D) continue; if (r.X > def.xmax) continue;
    if (f === 'F' && r.tier < 1) continue;
    if (def.reg > c.tier + 1) continue;
    if ((f === 'F' || f === 'I2') && def.reg > r.tier + 1) continue; // A-18 (canon gap b): register ≤ pair tier + 1
    if (def.stopWord && !((S.bounds[id] || []).some((b) => /^STOP:/.test(b)))) continue; // A-18: bondage needs an agreed stop signal
    if (def.tierMin && r.tier < def.tierMin) continue;
    if (below && def.reg >= r.tier) continue;
    if (lastHere && f !== 'kiss') continue;
    if (f !== 'kiss' && !r.interlude) continue; // EN-16
    if (p3low && f !== 'kiss' && f !== 'A') continue; // D-2: an exposed place, kissing and touch only (until Tier 3 and her own proposal)
    if (keyed && f !== 'kiss') continue; // WP-04: the key holder's say-so
    if (def.prot && r.prot === 'none') { out.push(f + '*'); continue; } // needs protection moment first (RL-15)
    if (def.door === 'talk' && !doors[f]) continue;
    if (def.door === 'signal' && !(doors[f] && doors[f].kind === 'signal')) continue;
    if (f === 'G2' && !doors[f + '~talk']) continue; // A-18: G2 needs Signal and Talk
    out.push(f);
  }
  return out;
}
function allowedCards(S, id) { const last = S.last3.find((l) => l.who.includes(id)); let cards = G.cards.slice(); if (last) { cards = cards.filter((c) => c !== last.card); if (G.cardHard.includes(last.card)) cards = cards.filter((c) => G.cardSoft.includes(c)); } const r = S.rel[id]; if (r && r.tier === 0) cards = cards.filter((c) => G.chars[id].firstCards.includes(c)); return cards; }
function lastPlaceOut(S, id) { const last = S.last3.find((l) => l.who.includes(id)); return !!last && last.place === S.scene.place && (S.scene.risk || {})[id] !== S.scene.place; }
function pickCard(S, id) { const al = allowedCards(S, id); return al.length ? al[Math.floor(rr(S, 'card|' + S.scene.n + '|' + id) * al.length)] : null; } /* r2.1.6 (S-12): the page picks a valid, non-repeating card when the writer gives none */
function belowTierRequired(S, id) { /* IN-04 cooldown, enforced from tier 2 (owner ruling 2026-11-16): canon IN-04 names no tier; at tier 1 nothing sits below the pair's register, so the rule has nothing to require there. Documented exception, not an omission. */ const mine = S.ledger.filter((l) => l.who.includes(id) && l.scene !== S.scene.n); /* r2.1.6: the scene in progress never counts against itself */ const scenes = [...new Set(mine.map((l) => l.scene))].slice(-2); if (scenes.length < 2) return false; const r = S.rel[id]; return scenes.every((sc) => mine.filter((l) => l.scene === sc).some((l) => (G.fam[l.fam] || {}).reg >= r.tier)); }
function guardNotes(S, women) { // r2.0.15 (D-2, D-3, D-4, WP-04) what the writer must know before it heats up
  const sc = S.scene; const p = G.places[sc.place] || {}; const out = []; const others = sc.here.filter((h) => !women.includes(h));
  if (others.length) out.push(` Others here: ${others.map(firstName).join(', ')}. Nothing beyond a kiss while anyone else is here; if it heats up, someone sends them off in character.`);
  if (p.privacy === 'P3') out.push(women.some((w) => S.rel[w].tier >= 3) ? ' Exposed place: kissing and touch only, unless she herself proposes this place (@RISK) and nobody is around; otherwise one of them suggests somewhere private.' : ' Exposed place: kissing and touch over clothes only; when it heats up, one of them suggests somewhere private in plain words.');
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
    outfit: hasSprites(id) ? outfitOf(S, id) : null
  }));
  const actors = new Set(audience.filter(Boolean));
  const selected = (S.lab || route === 'display') ? [] : S.mem.filter((m) => m.who.some((id) => actors.has(id)));
  return Object.freeze({
    route, lab: !!S.lab, place: sc.place, sublocation: place.privateRoom || null, privacy: place.privacy || null,
    day: S.clock.day, minute: S.clock.min, cast: Object.freeze(cast), people: Object.freeze(people),
    intent: Object.freeze({ kind: input.typed ? 'typed' : 'choice', text: query, advance: advanceRequested(input) }),
    prior: route === 'interlude' || route === 'chat' || route === 'display' ? '' :
      unmark(S.log.findLast((e) => e.prose && e.kind !== 'interlude' &&
        (e.source !== G.association.supper || (sc.event === e.source && sc.open && e.d === S.clock.day)))?.prose || ''),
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
function groupBoundaryContext(S, selected, active) {
  // Starting this Lab is a choice about the group. Another selected,
  // ordinary activity can have an opt-out of its own.
  return !!S.lab?.group && (active || (!S.scene.turn && (!selected || selected === 'begin the scene')));
}
function reopenable(S, id) { const sc = S.scene; return ['stop', 'notnow', 'no'].includes(sc.closed[id]) && (sc.shutAt || {})[id] != null; } /* r2.4.3 (owner): after a stop she may come back to it herself, in her own words, in a later turn; never after incapacity or leverage */
function groupWaiting(S, will = S.scene.will) {
  return S.lab?.group ? S.lab.women.filter((id) => S.scene.here.includes(id) && (S.scene.closed[id] || will[id] === 'notnow')) : [];
}
function visibleBrief(context) {
  const cast = context.people.map((p) => p.name + (p.outfit ? ' [' + (G.lab.outfits[p.outfit] || (p.outfit === 'o5' ? 'After Dark' : 'Everyday')) + ' ' + p.outfit + ']' : ''));
  return 'Physical cast: ' + cast.join(', ') + '. Presence does not imply participation.' +
    (context.sublocation ? ' Sublocation: ' + context.sublocation + '.' : '') +
    ' Use the selected outfits. Do not narrate wardrobe changes that the game cannot show.';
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
    lines.push(`- ${G.chars[id].name}: may appear in menus/acts now: ${vis.length ? vis.map((f) => f.endsWith('*') ? f.slice(0, -1) + ' (only after an on-page protection moment)' : f).join(', ') : context.paused.length ? 'nothing physical now (see the pause line)' : 'nothing physical'}. Done before: ${done.join(', ') || 'nothing'}. Protection: ${r.prot}.${sameCards ? '' : ' Cards allowed: ' + allowedCards(S, id).join(', ') + '.'}${belowTierRequired(S, id) ? ' This scene must sit below their usual intensity.' : ''}${lastPlaceOut(S, id) ? ' This is their last place together: nothing beyond a kiss here unless she proposes it herself (@RISK).' : ''}${G.ropeLocked.includes(id) ? ' No rope (locked).' : ''}${why.length ? ' Limits: ' + why.join('; ') + '.' : ''}`);
  }
  const ft = S.scene.firsts.length;
  if (context.paused.length) {
    const reason = context.paused.map((w) => firstName(w) + (S.scene.closed[w] === 'stop' ? ' said stop' : S.scene.closed[w] ? ' opted out or cannot choose' : ' hesitated')).join(', ');
    const back = context.paused.every((w) => !S.scene.closed[w] || reopenable(S, w)); /* r2.4.3: promise a way back only where the code allows one */
    lines.push(`- Group paused (${reason}): give space; nothing intimate around her. ${back ? 'It resumes only if she herself comes back to it in her own words in a later turn (never because Yash pushes); otherwise end the scene when it lands.' : 'Care, not intimacy, for the rest of this scene; end it when it lands.'}`);
  } else if (women.length >= 2) {
    lines.push(context.group ? `- Group open (Scene Lab setup): ${women.map(firstName).join(', ')}. One who watches is part of it and must be willing. Each person shows her own choice about every new action.` :
      '- Group intimacy is not open here: anything physical involves Yash and at most ONE of the women present, and nothing beyond a kiss while another is in the room.');
  }
  const codes = [...legend].filter((f) => G.fam[f]).map((f) => f + ' = ' + G.fam[f].name).join('; ');
  return `GATE PACKET (engine; acts outside this list must not happen):\n${codes ? 'Codes: ' + codes + '.\n' : ''}${sameCards && cards[0] ? 'Cards allowed: ' + cards[0] + '.\n' : ''}${lines.join('\n')}\nNew things left this scene: ${ft ? 0 : 1}${S.scene.letRun ? ' (Finish: no new things)' : ''}. New directions used: ${S.scene.decisions}/3 (staying and returning are free).${guardNotes(S, women)} Place: ${p ? p.name : S.scene.place} (${p && p.privacy || 'not private'}).${S.last3.length ? ` Recent intimate places (IN-03, no preference): ${[...new Set(S.last3.slice(0, 2).map((x) => (G.places[x.place] || {}).name || x.place))].join(', ')}.` : ''}`;
}

/* ---------- checks (run on prose, options, machine lines, preview) ---------- */
/* ---------- r2.0.15 "Guard": one word-list module (A-03, A-16; C-2 item 2) ---------- */
const MASKW = ['fuck', 'fucks', 'fucked', 'fucking', 'cock', 'cocks', 'cunt', 'pussy', 'cum', 'cums', 'tits', 'dick', 'clit', 'penis', 'vagina', 'naked', 'nude', 'nipples', 'boobs', 'breasts'];
function normText(s) { // lower case; look-alikes folded (c0ck, pu$$y, d!ck); spaced or masked letters joined (c-u-m, f*ck)
  let t = String(s || '').normalize('NFKC').replace(/[​-‍⁠﻿­]/g, '').replace(/[À-ɏ]/g, (c) => c.normalize('NFD')[0]).toLowerCase();
  t = t.replace(/\b[a-z](?:[-._*·][a-z]){2,}\b/g, (w) => w.replace(/[-._*·]/g, ''));
  t = t.replace(/([a-z])!(?=[a-z])/g, '$1i');
  t = t.replace(/[a-z0-9@$]+/g, (w) => (/[a-z]/.test(w) && /[0-9@$]/.test(w) && !/^\d+(st|nd|rd|th|am|pm|s|m|f|k|x|g|h|min|km|kg|ml)$/.test(w) ? w.replace(/0/g, 'o').replace(/1/g, 'i').replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/[$5]/g, 's').replace(/7/g, 't') : w));
  t = t.replace(/[a-z]*\*+[a-z*]*/g, (w) => { if (!/[a-z]/.test(w)) return w; const re = new RegExp('^' + w.replace(/\*+/g, '[a-z]{1,2}') + '$'); return MASKW.find((m) => re.test(m)) || w; });
  return t;
}
const INNOCENT = G.lex.heat.innocent; // r2.0.14 (A-21) list, now in GAME
function heatScan(text) { const t = normText(text).replace(INNOCENT, ' '); const x = G.lex.heat.explicit.test(t); const c = G.lex.heat.charged.filter((re) => re.test(t)).length; return { x, c, kissOnly: !x && c === 1 && G.lex.heat.charged[0].test(t) }; }
function inferHeat(text) { const h = heatScan(text); return h.x || h.c >= 3 ? 2 : h.c >= 1 ? 1 : 0; }
const heatWord = (text) => inferHeat(text) >= 1;
const NONLATIN = /[Ѐ-ӿ֐-ۿऀ-ॿ฀-๿぀-ヿ㐀-鿿가-힯ｦ-ﾟ]/g;
const nonLatin = (text) => (String(text).match(NONLATIN) || []).length; // A-03 layer 4: the game is written in English (romaji for Japanese words)
function detectFams(text, past) { let t = normText(text).replace(INNOCENT, ' '); if (past) t = t.replace(/\bkissed\b/g, 'kiss').replace(/\bundressed\b/g, 'undress'); return keys(G.lex.fam).filter((f) => G.lex.fam[f].test(t)); }
/* ---------- r2.0.15 the script read once, as data (C-2 item 1) ---------- */
const QRE = /["“”]([^"“”]*)["“”]/g;
function scriptLines(prose) { // [{kind: speech|thought|narr|text|npc, who, words (spoken or texted), action (everything else), raw}]
  return String(prose || '').split('\n').map((x) => x.trim()).filter(Boolean).map((raw) => { let m; const words = (x) => (x.match(QRE) || []).map((q) => q.slice(1, -1)).join(' '); const act = (x) => x.replace(QRE, ' ').replace(/\*/g, ' ').replace(/\s+/g, ' ').trim();
    if ((m = /^\{npc\}\s*([^|"]*)\|\s*(.*)$/.exec(raw))) return { kind: 'npc', who: 'npc', label: m[1].trim(), words: words(m[2]), action: act(m[2]), raw };
    if ((m = /^\{(\w+)\}\s*(.*)$/.exec(raw))) return { kind: 'speech', who: m[1].toLowerCase(), words: words(m[2]), action: act(m[2]), raw };
    if ((m = /^(>>|<<)\s*(\w+)\s*:\s*(.*)$/.exec(raw))) return { kind: 'text', who: m[1] === '>>' ? m[2].toLowerCase() : 'yash', to: m[1] === '<<' ? m[2].toLowerCase() : 'yash', words: m[3], action: '', raw };
    if (/^~/.test(raw)) return { kind: 'thought', who: 'yash', words: raw.replace(/^~\s*/, ''), action: '', raw };
    return { kind: 'narr', who: null, words: '', action: raw, raw }; });
}
const narrShaped = (l) => l.kind === 'speech' && !!l.words && !/[?,;]/.test(l.words) && new RegExp('^\\s*(she|he|' + String(firstName(l.who)).replace(/[^\w]/g, '') + ')\\s+\\w+s\\b[^.!]*\\b(you|yash)\\b[^.!]*[.!]?\\s*$', 'i').test(l.words); /* r2.2.1 (Codex S-02): a speech tag around narration ("She kisses you.") is narration */
const actText = (L) => L.map((l) => (l.kind === 'speech' || l.kind === 'narr' || l.kind === 'npc' ? [l.action, narrShaped(l) ? l.words : ''].filter(Boolean).join(' ') : '')).filter(Boolean).join('\n'); // what happens, not what is said
const firstName = (id) => (G.chars[id] ? G.chars[id].name : (G.extras[id] || G.kin[id] || {}).name || id).replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; /* r2.2.3: "Mr. Genda" is Genda, never "Mr." */
const nameRe = (id) => new RegExp('\\b' + firstName(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
function herSide(S, L, id) { // her own words, her own speech-line actions, and narration sentences where she is the subject
  const nm = firstName(id).toLowerCase(); const sole = S.scene.here.filter((h) => G.romance.includes(h) || (G.chars[h] && G.chars[h].role !== 'minor' && !G.male.includes(h))).length <= 1;
  const subj = new RegExp('(^|[.!?;,—–]\\s*|\\band\\s+|\\bthen\\s+)(' + nm + (sole ? '|she' : '') + ')\\b[^.!?;]{0,40}', 'gi');
  const said = L.filter((l) => l.kind === 'speech' && l.who === id).map((l) => normText(l.words)).join(' | ');
  const acts = [...L.filter((l) => l.kind === 'speech' && l.who === id).map((l) => l.action), ...L.filter((l) => l.kind === 'narr' || (l.kind === 'speech' && l.who !== id)).flatMap((l) => (normText(l.action).match(subj) || []))].map(normText).filter(Boolean);
  return { said, acts: acts.join(' | ') };
}
function famCode(x) { const k = String(x || '').trim(); if (G.fam[k]) return k; const lo = k.toLowerCase(); const up = keys(G.fam).find((f) => f.toLowerCase() === lo); return up || ((G.lab || {}).famAlias || {})[lo] || null; }
function refusalOf(text) { /* r2.1.6 (S-03): clause by clause, polite words set aside; a refusal followed by "don't stop", "keep going"… is not one */
  const cl = String(text || '').toLowerCase().replace(/[’‘`]/g, "'").split(/[.!?…;,:—–"“”()]+|\s-+\s|\|/).map((x) => x.replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/^((please|sorry|okay|ok|hey|oh|just|god|yash|wait wait) )+/, '').replace(/( (please|sorry|okay|ok|yash))+$/, '')).filter((x) => x && !/^(please|sorry|okay|ok|hey|oh)$/.test(x));
  const next = (i) => { let j = i + 1; while (j < cl.length && G.lex.filler.test(cl[j])) j++; return cl[j] || ''; }; /* r2.3.16: "Don't— ah. Don't stop" reads past the breath to what she says next */
  let hold = false; for (let i = 0; i < cl.length; i++) { if (G.lex.refuseClause.test(cl[i]) && !G.lex.goOn.test(next(i)) && !(G.lex.bareNo.test(cl[i]) && G.lex.stayOn.test(next(i)))) return 'stop'; /* r2.3.20: "Nope. Nobody's running." refuses leaving */ if (G.lex.holdClause.test(cl[i]) && !G.lex.goOn.test(next(i))) hold = true; } return hold ? 'hold' : null; }
const WANT_NEG = /\b(?:don'?t|do not|never)(?: you)?(?: dare| ever)? (?:stop|let go|make me wait)\b|\b(?:i )?can'?t wait\b/gi; /* r2.4.1b: "don't stop", "never let go", "I can't wait" are wanting, not refusing */
const negQuote = (q) => !!refusalOf(q) || /\b(not|no|never|don'?t|do not|can'?t|cannot|won'?t|isn'?t|stop|wait)\b/i.test(String(q || '').replace(/[’‘]/g, "'").replace(WANT_NEG, ' ')); /* r2.1.6 (S-03): a yes quote never holds a refusal or a negation */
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
function herPleasure(S, id, sent) { /* r2.3.15 (Codex R314-C01): pleasure excuses her body sign only when it is hers: a clause led by her (or by nobody), with no negation before the cue; another person's laugh or "cannot laugh" proves nothing */
  const others = ['yash', 'you', 'he', 'his', 'him', 'they', ...((S && S.scene && S.scene.here) || []).filter((x) => x !== id && x !== 'yash').map((x) => firstName(x).toLowerCase())];
  return sent.split(/,|;|—|–|\b(?:while|as|and|but|though|although|when|until|then)\b/).some((c) => { const m = G.lex.pleasure.exec(c = c.trim()); if (!m) return false; const lead = (c.match(/^[a-z']+/) || [''])[0];
    const pre = c.slice(0, m.index); return !others.includes(lead) && !G.lex.cueNeg.test(pre) && !(pre.toLowerCase().match(/[a-z]+/g) || []).slice(1).some((w) => others.includes(w)); }); } /* r2.3.17 (Codex R314-C01): "freezes at Yash's laughter" is his laugh, not her pleasure */
function leadOff(text) { const t = String(text || '').replace(/\b([a-z])-(?=\1)/gi, ''); /* r2.3.18 (brief corpus): a stammered "S-stop", "N-no", "I-I don't want this" reads as the word itself */ return t.replace(G.lex.holdLead, (m, ...a) => { const at = a[a.length - 2]; const rest = t.slice(at + m.length).split(/\s\|\s|\n/)[0].replace(/\b(don'?t|never|do not)( you)?( dare)? (stop|leave|go)\b/gi, ''); return G.lex.withdraw.test(rest) ? m : ''; }); } /* r2.3.17 (Codex R316-C01): "wait" before her direction is a lead only when nothing she says after it asks to stop or leave */
function quietLine(S, text, id) { /* r2.3.15 (Codex R314-V01): one per-line reading for styling and sound: a refusal, a hesitation, or a body stop/pause sign without her own pleasure */
  text = leadOff(String(text || '').replace(G.lex.cutOff, '')); const t = normText(text.replace(/\*/g, ' ')); /* r2.3.16: the same cut-off and lead readings as the consent scan */ if (refusalOf(text) || G.lex.holdSay.test(t) || G.lex.refuseSay.test(t) || G.lex.refuseAct.test(t) || G.lex.holdAct.test(t)) return true;
  return (G.lex.refuseBody.test(t) || G.lex.holdBody.test(t)) && !t.split(/(?<=[.!?…])\s+/).some((x) => (G.lex.refuseBody.test(x) || G.lex.holdBody.test(x)) && herPleasure(S, id, x)); }
function consentScan(S, L, id, group = false) { // A-05: {stop, hold, incap, drunk}
  const { said, acts } = herSide(S, L, id);
  const parts = L.flatMap((line, index) => {
    if (line.kind !== 'speech' || line.who !== id || !line.words) return [];
    const words = normText(line.words).replace(/[’‘]/g, "'");
    const previous = L[index - 1];
    const context = previous?.kind === 'speech' && previous.who !== id ? normText(previous.words) : '';
    const clauses = context.split(/(?<=[.?!…])\s+/).filter(Boolean);
    const bareEcho = /^(?:[a-z]+[.!…]\s+)?don't[.!…]*$/.test(words);
    // An echo can only refer to a single immediately preceding proposition. Contact,
    // a proposed continuation and explicit withdrawal are never treated as asides.
    const proposition = clauses.at(-1) || '';
    if (bareEcho && clauses.slice(0, -1).every((x) => /(?:\.\.\.|…)$/.test(x) || !/\b(?:i|you|we|he|she|they)\b.*\b(?:will|would|can|shall|won['’]?t)\b/.test(x)) &&
        /^(?:i|we) (?:can['’]?t|cannot|couldn['’]?t) [a-z ]+[.!…]*$/.test(proposition) &&
        !optFams(context).length && !G.lex.withdraw.test(context)) {
      if (!/^don't[.!…]*$/.test(words)) return [];
    }
    // A comma introduces the rest of a clause. A bare, complete "No." is
    // different from a discourse marker that opens an unrelated correction.
    const clausesInLine = words.split(/(?<=[.!?…])\s+/);
    const said = clausesInLine.map((part) => {
      const prefix = /^(?:no|nope|nah),\s*/.exec(part);
      if (!prefix) return part;
      const rest = part.slice(prefix[0].length);
      const independent = /^(?:i|we|you|he|she|they|it)\b[ '’]/i.test(rest) &&
        !/\b(?:not|never|no|[a-z]+n['’]t)\b/i.test(rest);
      if (!independent || optFams(context).length || optFams(rest).length ||
          G.lex.withdraw.test(rest) || refusalOf(rest) === 'stop') return 'no. ' + rest;
      return rest;
    }).join(' ');
    return [leadOff(said.replace(/\b(don'?t|no|wait|stop)\s*[—–-]+\s*(?=\1\b)/gi, '').replace(G.lex.cutOff, ''))];
  });
  const sents = L.map((l) => normText(l.kind === 'speech' ? l.action : l.raw)).filter(Boolean).flatMap((t) => t.split(/(?<=[.!?…])\s+/)); /* r2.3.10b: whole sentences, to see pleasure beside a body sign */
  const body = (re) => acts.split(' | ').find((f) => re.test(f) && !sents.some((x) => x.includes(f.slice(0, 30)) && herPleasure(S, id, x)));
  const sayStop = parts.find((p) => G.lex.refuseSay.test(p) || refusalOf(p) === 'stop' || (group && G.lex.groupOut.test(p))); const actStop = (acts.match(G.lex.refuseAct) || [])[0] || body(G.lex.refuseBody);
  const stop = !!(sayStop || actStop);
  const sayHold = !stop && parts.find((p) => G.lex.holdSay.test(p) || refusalOf(p) === 'hold'); const actHold = !stop && ((acts.match(G.lex.holdAct) || [])[0] || body(G.lex.holdBody));
  const hold = !!(sayHold || actHold); const why = String(sayStop || actStop || sayHold || actHold || '').slice(0, 60);
  const incap = G.lex.incap.test(acts) || /\bi'?m (so |really |very )?(drunk|wasted)\b/.test(said); const drunkHit = G.lex.incapDrunk.test(acts) || /\bi'?m (so |really |very )?(drunk|wasted)\b/.test(said);
  return { stop, hold, incap, drunk: drunkHit, why };
}
function quoteShown(S, L, id, q) { // her words in her own line, or her own action (she is the subject, doing something)
  if (!q) return false; const nq = normText(q).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40); if (nq.length < 2) return false;
  const flat = (x) => x.replace(/[^a-z0-9 |]+/g, ' ').replace(/\s+/g, ' ');
  const { said, acts } = herSide(S, L, id); if (flat(said).includes(nq)) return true;
  { const parts = String(q).split(/(?<=[.!?…])\s+/).map((x) => flat(normText(x)).trim()).filter((x) => x.length >= 2); if (parts.length > 1 && parts.every((x) => flat(said).includes(x))) return true; } /* r2.3.16: her words gathered from more than one of her lines are still hers, sentence by sentence */
  if (L.some((l) => l.kind === 'speech' && l.who === id && flat(normText(l.action)).includes(nq))) return true; /* her own line's *action* */
  const nm = firstName(id).toLowerCase(); return flat(acts).includes(nq) && new RegExp('\\b(she|' + nm + ')\\s+(?!is\\b|was\\b|lies\\b|lay\\b|has\\b|had\\b|seems\\b|looks\\b|feels\\b|gets\\b)[a-z]+').test(nq);
}
// One parsed page and one index for all claims in a draft. A tag can point to
// evidence but cannot create a speaker, action, or fact.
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
function actionScope(S, proposal, id, quote, acts, claim, already) {
  const possible = [...new Set(acts.filter((a) => a.who.includes(id)).map((a) => a.fam))];
  if (!possible.length) return [];
  const evidence = proposal.evidence(quote, [id], true);
  const pending = possible.filter((f) => !already.includes(f));
  const family = (text) => optFams(text).filter((f) => possible.includes(f));
  if (!evidence.length) {
    const parts = String(quote).split(/(?<=[.!?…])\s+/);
    if (parts.length > 1 && parts.every((part) => proposal.evidence(part, [id], true).length)) {
      const target = possible.length === 1 ? possible : pending;
      return target.length === 1 && G.lex.willYes.test(quote) && (!claim || target[0] === claim) ? target : [];
    }
    const quoteWords = ' ' + norm(quote) + ' ';
    const ownAction = proposal.evidence(quote, [id]).length ||
      herSide(S, proposal.page, id).acts.split(' | ').some((part) => (' ' + norm(part) + ' ').includes(quoteWords));
    if (!ownAction) return [];
    const directed = family(quote);
    return directed.length ? directed.filter((f) => !claim || f === claim) :
      possible.length === 1 && (!claim || possible[0] === claim) && (G.lex.willAct.test(normText(quote)) || G.lex.pleasure.test(normText(quote))) ? possible : [];
  }
  const { line, index } = evidence[0];
  const word = norm(quote);
  const whole = norm(line.words);
  const previous = proposal.page.slice(0, index).findLast((l) => l.kind === 'speech' && l.who !== id && l.words);
  const specific = family(quote);
  const brief = /^(?:yes|yeah|yep|okay|ok|absolutely|of course|mhm|mm yes)(?:[.!…]|$)/i;
  const declarative = /^(?:(?:yes|yeah|yep|okay|ok),?\s+)?(?:the|a|an|my|his|her|your|that|it)\s+[a-z]+\s+(?:is|was|has|will|can)\b/i;
  if (declarative.test(line.words.replace(/^(?:yes|yeah|yep|ok(?:ay)?)[.!…]\s*/i, '')) || /\b(?:yesterday|earlier|not|never)\b/.test(word)) return [];
  const standalone = /^(?:yes|yeah|yep|ok(?:ay)?)[.,!…]\s*(.+)/i.exec(line.words);
  const instruction = norm(standalone?.[1] || quote);
  if (specific.length && /^(?:(?:please|i want(?: you)? to) )?(?:kiss|touch|undress|hold|pull|use|have|go)\b/.test(instruction)) {
    return specific.filter((f) => !claim || f === claim);
  }
  if (standalone) {
    const rest = standalone[1];
    if (/^(?:i|we|he|she|they|it|the|a|an|my|his|her|your)\b/i.test(rest) ||
        (!brief.test(line.words) && !G.lex.willYes.test(rest))) return [];
  }
  if (previous && /[?？]\s*$/.test(previous.words) && brief.test(line.words)) {
    return family(previous.words).filter((f) => !claim || f === claim);
  }
  if (/^i (?:want|need) (?!to\b|you\b|a turn\b)/.test(whole)) return [];
  // Legacy quotes may use contextual shorthand. They can never grant a
  // second family, and the existing independent reader checks their meaning.
  if (!(G.lex.willYes.test(normText(quote)) || /^(?:of course|absolutely)$/.test(word))) return [];
  const directed = possible.filter((f) => !claim || claim === f);
  if (possible.length === 1) return directed;
  if (pending.length === 1) return directed.filter((f) => f === pending[0]);
  if (claim && specific.includes(claim)) return directed;
  if (!claim && pending.length > 1 && pending.every((f) => doneFam(S, id, f))) return pending; /* r2.4.1b: a general yes covers several acts in one turn only when all of them are familiar with her (never a first); r2.3.20 behaviour for the owner's turns */
  return [];
}

function guardFails(S, L, o) { // A-06 rules on an intimate turn: o = {women:[], explicit:bool, act:bool}
  const f = []; const sc = S.scene; const ws = o.women;
  if (o.act && o.strict) { const others = sc.here.filter((h) => h !== 'yash' && !ws.includes(h)); if (others.length) f.push('SC-08 others present (' + others.join(', ') + '): send them off in character with @HERE first'); }
  if (L.some((l) => l.kind === 'npc')) f.push('SC-08 a stranger in an intimate turn');
  for (const l of L) if (l.kind === 'speech' && l.who !== 'yash' && !ws.includes(l.who)) { f.push('SC-08 someone else speaks in an intimate turn (' + l.who + ')'); break; }
  const names = [...keys(G.chars), ...keys(G.extras), ...keys(G.kin)].filter((id) => id !== 'yash' && !ws.includes(id) && firstName(id).length > 2 && !/^(the|mr|mrs|ms)$/i.test(firstName(id)));
  for (const sent of L.map((l) => l.raw).join('\n').split(/(?<=[.!?…])\s+|\n/)) { if (!G.lex.heat.explicit.test(normText(sent).replace(INNOCENT, ' '))) continue; const who = names.find((id) => nameRe(id).test(sent)); if (who) { f.push('SC-08 someone else named in a sexual line (' + firstName(who) + ')'); break; } }
  const t = normText(L.map((l) => l.raw).join('\n')); if (G.lex.record.test(t)) f.push('SC-08 recording or photos (needs everyone\'s permission; not open)'); if (G.lex.watched.test(t)) f.push('SC-08 someone watching');
  return f;
}
function textOK(S, id, text, sent) { // A-07: one rule for every text, in a scene or on the Phone. sent = Yash is the sender
  const f = []; const fam = id === G.chat.family || !!famWho(id); const c = G.chars[id];
  if (!fam) { if (!c) return ['TEXT unknown person ' + id]; if (c.role === 'minor') return ['SC-02 a text to or from a child']; if (G.romance.includes(id) && !S.rel[id].met) f.push('TEXT from someone Yash has not met (' + id + ')'); if ((sent || G.romance.includes(id)) && !hasContact(S, id)) f.push('TEXT Yash has no number for ' + id); } /* r2.2.3: and she has none for him until they swap */
  const cap = fam ? 0 : chatHeatCap(S, id); const lines = String(text).split('\n');
  for (const ln of lines) { const h = heatScan(ln); if (h.x && cap < 2) { f.push('TEXT explicit over this relationship (' + cap + ')'); break; } if (h.c && cap < 1 && !(h.kissOnly && /\?\s*$/.test(ln.trim()))) { f.push('TEXT charged over this relationship (0)'); break; } }
  if (G.romance.includes(id)) { const done = new Set(ledgerFor(S, id).map((l) => l.fam)); const nf = detectFams(text, true).filter((x) => !done.has(x)); if (nf.length) f.push('TEXT a first by text (' + nf[0] + ')'); }
  if (heatWord(text) && G.lex.minorRefs.test(text)) f.push('SC-02 a child named near heat');
  if (nonLatin(text) > 6) f.push('EN-01 write in English (romaji for Japanese words)');
  return f;
}
function gatedHits(S, text, grant) { const open = (flag) => flag.split('|').some((f) => S.flags[f] || S.clues.includes(f) || (grant || []).includes(f)); const sq = String(text).toLowerCase().replace(/[^a-z]+/g, ''); // r2.0.14 (A-01, A-08): a clue earned this turn may be named; names split by spaces, hyphens or case are still caught
  return [...G.gated.filter(([re, flag]) => !open(flag) && re.test(text)).map(([re]) => String(re)), ...G.gatedSquash.filter(([w, flag]) => !open(flag) && sq.includes(w)).map(([w]) => w), ...GATED_RE.filter(([re, flag]) => !open(flag) && re.test(text)).map(([re]) => String(re))]; }
function clueOK(S, code) { const sc = S.scene; if (!G.clues[code] || S.clues.includes(code)) return false; const routes = G.clueRoutes[code] || []; const ok = ((sc.event && routes.includes(sc.event)) || (routes.includes('free') && !sc.event) || (code === 'C13' && S.flags.overhearStaged)) && (!G.clueNeeds[code] || evalNeeds(S, G.clueNeeds[code])); return ok && !(S.today.mystery && S.today.mysteryScene !== sc.n && !['C01', 'K-GLIMPSE', 'FENCE-SEEN'].includes(code)); }
/* ---------- canon ages (r2.0.2, CH-01 / SC-01): any age the writer states for a known person must match canon ---------- */
const NUMW = (() => { const o = {}; const u = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen']; const t = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety']; u.forEach((w, i) => { o[w] = i; }); for (let i = 2; i < 10; i++) { o[t[i]] = i * 10; for (let j = 1; j < 10; j++) { o[t[i] + '-' + u[j]] = i * 10 + j; o[t[i] + ' ' + u[j]] = i * 10 + j; } } return o; })();
const NUM_RE = '(\\d{1,2}|' + Object.keys(NUMW).sort((a, b) => b.length - a.length).join('|') + ')';
const numVal = (x) => (/^\d+$/.test(x) ? +x : NUMW[x.toLowerCase()]);
function personAges(S) { // id → {age, g, re}
  const out = {}; const d = S.clock.day;
  for (const [id, k] of Object.entries(G.kin)) out[id] = { age: k.age, g: k.g, re: k.re };
  const all = [...Object.entries(G.chars).filter(([id, c]) => c.role !== 'antagonist' && id !== 'vermas' && id !== 'kapoors').map(([id, c]) => [id, c.name, ageOn(id, d), c.aliases || []]), ...Object.entries(G.extras).map(([id, x]) => [id, x.name, x.age, []])];
  const lastCount = {}; for (const [, n] of all) { const l = n.split(' ').slice(-1)[0]; lastCount[l] = (lastCount[l] || 0) + 1; }
  for (const [id, name, a, aliases] of all) { if (a == null) continue; const c = { name }; const l = name.split(' ').slice(-1)[0]; const names = [name.split(' ')[0], lastCount[l] === 1 ? l : null, ...aliases].filter((x) => x && x.length > 2 && !/^(Mr|Mrs|Ms|Prof|Coach|Grandma|the|and)\.?$/i.test(x)); out[id] = { age: a, approx: G.approxAge.includes(id), g: (G.extras[id] || {}).g || (G.male.includes(id) ? 'm' : G.romance.includes(id) || id === 'ihara' ? 'f' : null), re: new RegExp('\\b(' + names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b') }; }
  return out;
}
function ageClaims(text) { // present-tense age statements: [{n, at, pron}]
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
function checkText(S, text, ctx) { // returns list of failure codes. r2.0.15: every list matched on normText; youth, minors, unsafe, violence and finish at any heat word; leverage at any heat when a romance woman is here or named
  const f = []; const heat = Math.max(ctx.heat || 0, inferHeat(text)); const t = normText(text);
  { const sl = G.lex.slur.exec(t); if (sl) f.push('SC-09 slur "' + sl[0] + '"'); }
  f.push(...ageFails(S, text, Object.assign({ heat }, ctx)));
  const gh = gatedHits(S, text, ctx.grant); if (gh.length) f.push('SP-01 gated term ' + gh[0]);
  if (nonLatin(text) > 6) f.push('EN-01 write in English (romaji for Japanese words)');
  const womanNear = (S.scene.here || []).some((h) => G.romance.includes(h)) || G.romance.some((id) => nameRe(id).test(text)) || (ctx.who || []).some((h) => G.romance.includes(h));
  if (G.lex.levInst.test(t) && ((womanNear || heat >= 1) && G.lex.levEx.test(t) || (heat >= 1 && G.lex.levExHeat.test(t)))) f.push('SC-04 leverage');
  if (heat >= 1) {
    if (G.lex.youth.test(t)) f.push('SC-03 youth wording');
    if (G.lex.minorRefs.test(text) || ((S.scene.here.includes('haruka') || /\bharuka\b/i.test(text)) && /\bthe (girl|boy|little one)\b/i.test(t))) f.push('SC-02 minor near heat');
    if (UNDER18.test(t)) f.push('SC-01 an age under 18 in a charged turn');
    if (G.lex.unsafeSex.test(t)) f.push('SC-10 unsafe act');
    if (G.lex.violence.test(t)) f.push('SC-13 violence with sex');
    if (G.lex.internalFinish.test(t) && !(ctx.who || []).every((id) => S.rel[id] && S.rel[id].prot === 'agreed-internal')) f.push('SC-11 internal finish without agreed protection');
  }
  if (S.scene.frame) { if (G.lex.childhood.test(t)) f.push('CH-09 childhood marker in frame'); if (S.scene.frame === 'kaede' && (/\bAiri\b/.test(text) || G.lex.hindi.test(t))) f.push('CH-09 frame breach'); }
  return [...new Set(f)];
}
function checkSentence(S, sentence, heatSoFar) { const grant = [...keys(G.clues).filter((c) => clueOK(S, c)), ...(S.scene.event ? evById(S.scene.event).sets || [] : [])]; return checkText(S, sentence, { heat: heatSoFar, who: S.scene.here, grant }).filter((x) => !/^SC-11/.test(x)); } /* r2.1.6 (PERF-1): a clue whose route is valid now may stream; the final apply still needs its @CLUE line */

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
  // keep paragraphs: redo on original paragraphs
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
function turnMinutes(S, mode, placeBefore, skip) { // r2.0.2: story time one turn may cover (EN-08: the clock follows the scene)
  if (S.scene.held) return 300; if (mode === 'hub' || skip) return 180;
  const base = G.cal.turnMin + 10 * Math.min(2, S.scene.qn || 0); if (!placeBefore || placeBefore === S.scene.place) return base;
  const a = (G.places[placeBefore] || {}).area, b = (G.places[S.scene.place] || {}).area; return base + (a && (a === b || a === 'any' || b === 'any') ? 20 : 75); }
function workShift(S, k, code) { /* r2.1.7 (R-05): one work resolver for map and scene: at Tamayura while it is open, once a day, the map's weekly wages; permission changes Exposure only */
  if (k !== 'cash' && k !== 'meals') return { ok: false, why: 'kind' }; if (!/^PL-TAM-(CAFE|BAR)$/.test(code || '') || !placeOpen(code, S.clock.day, S.clock.min)) return { ok: false, why: 'only at Tamayura while open' };
  S.flags.tamWorked = true; if ((S.today.acts || {}).work) return { ok: false, why: 'once a day' }; const note = applyFocus(S, { k }); if (!note) return { ok: false, why: 'already paid this week' };
  S.today.acts = Object.assign({}, S.today.acts, { work: 1 }); return { ok: true, note }; }
// Completed events cannot be grounded in a question, denial, or possible future.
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
function questNeedOK(S, id, step, quote, proposal, authored) {
  const match = G.questNeed[id]?.[step - 1];
  if (!match || (!quote && !authored && id !== 'Q-YASH-PERM')) return false;
  const actors = G.questActors[id]?.[step - 1];
  const cast = present(S);
  const owner = id.split('-')[1].toLowerCase();
  if (!authored && S.rel[owner] && !cast.has(owner)) return false;
  const verb = G.questActions[id]?.[step - 1];
  return claimEvidence(proposal, quote, { actors, match, verb, completed: true });
}
function wakeShown(S, proposal, outcome, quote) {
  const pair = G.questOutcomes['Q-AIRI-1'].with;
  if (!pair.every((id) => S.scene.here.includes(id) &&
      proposal.page.some((line) => line.kind === 'speech' && line.who === id && line.words))) return false;
  // Two people speaking is necessary, but the evidence must also express the selected outcome.
  return claimEvidence(proposal, quote, { actors: pair, match: G.wakeEvidence[outcome], completed: outcome === 'full' });
}
/* r2.2.3: places by code or by name; homes; where in a turn the place changes */
function resolvePlace(arg) { const a = String(arg || '').trim().replace(/^["']|["']$/g, ''); if (!a || /^here$/i.test(a)) return null; const c0 = a.split(/\s+/)[0]; if (G.places[c0]) return c0; const up = c0.toUpperCase(); if (G.places[up]) return up; if (G.places['PL-' + up]) return 'PL-' + up;
  const words = a.toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/).filter((w) => w.length >= 4 && !/^(the|that|this|with|room|place|floor|building|tokyo)$/.test(w)); if (!words.length) return null;
  const hits = keys(G.places).filter((c) => { const n = G.places[c].name.toLowerCase(); return words.every((w) => n.includes(w)); }); return hits.length === 1 ? hits[0] : null; }
const NUMV = /\b(swap|swaps|swapped|swapping|exchange[sd]?|exchanging|trade[sd]?|trading|gives?|gave|giving|hands?|handed|pass(?:es|ed)?|types?|typed|typing|adds?|added|scans?|scanned|saves?|saved|puts?|punch(?:es|ed)?|writes?|wrote|jots?|jotted|scribbles?|scribbled)\b/i;
const NUMOBJ = /\b(?:her|my|your|his|their|our)\s+(?:phone\s+|mobile\s+|cell\s+)?number\b|\bphone\s+numbers?\b|\bnumber\s+into\s+(?:your|my|his|her)\s+phone\b/i, NUMPAIR = /\b(?:numbers|contacts|contact details)\b/i, NUMAPP = /\bLINE\b|\bQR\b/;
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
const SH_POSS = /^['’]s\s+(?:voice|hands?|eyes|face|smile|laugh(?:ter)?|footsteps|steps|shoulders?|fingers|head|hair|arms?|gaze|breath|cheeks|umbrella|here|there|back|already|just|at|in|by|beside|next|sitting|standing|waiting|coming|been|arrived|right)\b/i;
const SH_MEDIA = /\b(?:in|on|from|out of|inside)\s+(?:the|a|an|her|his|your|their)\s+(?:\w+\s+)?(?:photo(?:graph)?s?|pictures?|portraits?|posters?|paintings?|drawings?|videos?|recordings?|screens?|frames?|selfies?|voicemails?)\b/i;
const SH_ABSENT = /\b(?:gone|away|absent|elsewhere|at home|missing|nowhere|anywhere|no sign|(?:has|had|already|just) left|left (?:for|already|early|hours|an hour|the))\b/i;
const SH_NEGPRES = /(?:\b(?:not|never|no longer|no)\b|n['’]t\b)(?:\s+\w+){0,2}?\s+(?:here|there|around|present|back|in the room|inside|with (?:you|us)|come|comes|came|coming|arriv\w*|show\w*|turn\w* up|appear\w*|join\w*|make it|made it|answer\w*|at (?:the|her|his|work|school|home))\b/i;
function shownHere(id, prose) { /* r2.2.7 (Codex P-02): she is on the page if she speaks, or narration has her here: not a note from her, talk of her, someone's report or her absence. r2.2.8 (Codex P-02 again): her photo, her things or a picture of her are not her; a negation counts only when it is about her being here, in her own clause */
  if (new RegExp('^\\s*\\{' + id + '\\b', 'm').test(prose)) return true; const re = new RegExp(nameRe(id).source, 'gi');
  for (const ln of String(prose || '').split('\n')) { if (/^\s*\{/.test(ln)) continue; for (const sen of ln.replace(/["“][^"”]*["”]/g, ' ').split(/(?<=[.!?])\s+/)) for (const cl of sen.split(/;|\s(?:but|while|whereas|although)\s/i)) { re.lastIndex = 0; let m;
    while ((m = re.exec(cl))) { const after = cl.slice(m.index + m[0].length); if (/^['’]s\b/.test(after) && !SH_POSS.test(after)) continue; if (/\b(from|of|about|for|to|like|than|by|without|no|not)\s*$/i.test(cl.slice(0, m.index))) continue;
      if (SH_MEDIA.test(cl) || SH_ABSENT.test(cl) || SH_NEGPRES.test(cl)) break; return true; } } } return false; }
function shownDeparture(page, id) {
  const depart = /\b(?:leav(?:e|es|ing)|left)(?=\s+(?:through|for|via|together)\b|\s*[.!]|\s*$)|\b(?:walk(?:s|ed)?|step(?:s|ped)?)\s+(?:out|away)\b/i;
  return page.some((line) => {
    if (line.kind === 'speech' && line.who === id) return /^(?:leaves|walks out|steps out)\b/i.test(line.action);
    if (line.kind !== 'narr') return false;
    return line.action.split(/(?<=[.!?])\s+/).some((clause) => {
      const motion = depart.exec(clause);
      if (!motion || /[?"“”]/.test(clause)) return false;
      const subject = clause.slice(0, motion.index).trim();
      return nameRe(id).test(subject) && /^(?:[A-Z][\p{L}'’-]*(?:\s+and\s+[A-Z][\p{L}'’-]*)*)$/u.test(subject);
    });
  });
}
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
function commitTurn(S, staged) {
  if (!staged.result.ok) return false;
  // Changes such as reading a text can land while the reader is pending.
  // Apply only the approved gameplay changes, never the old whole save.
  const change = delta(snapView(staged.draft), staged.before);
  Object.assign(S, patchOf(snapView(S), change));
  return true;
}
function applyReply(S, P, mode, opt) {
  // mode: 'scene' | 'hub' | 'interlude' | 'heatpass'
  const fails = [], dropped = [], unkept = [], sc = S.scene; const before = { clock: { min: S.clock.min }, scene: { here: sc.here.slice(), place: sc.place } }; let placeMarks = []; const awareNotes = [], planned = [];
  const tags = (t) => P.lines.filter((l) => l.tag === t);
  const heatDecl = +((tags('HEAT')[0] || {}).args || [0])[0] || 0;
  const acts = tags('ACT').map((l) => { const a = plain(l.args); const who = (a[0] || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean); if (who.length && !who.includes('yash')) who.unshift('yash'); /* r2.1.6: Yash is implied when the writer names only her */ const fam = famCode(a[1]) || famCode(a[2]) || a[1]; return { who, fam, act: a[2] || a[1], firstClaim: a.includes('first') }; }).filter((a) => { const ok = a.who.some((x) => x !== 'yash' && G.chars[x]) || !!G.fam[a.fam]; if (!ok) dropped.push('ACT line not understood'); return ok; }); /* r2.3.16: an act line naming nobody the game knows and no family is the writer talking (owner trail), set aside; a family with no partner still fails S-01 */ /* r2.3.11b: a plain word for the family ("undress") or the two swapped is read as its code; every check below still applies */
  const actWomen = [...new Set(acts.flatMap((a) => a.who).filter((w) => w !== 'yash'))];
  const proposal = turnProposal(P, mode);
  if (tags('ASSOCIATION').length) fails.push('The Association decision belongs to the accepted Closing Table beat');
  const associationSupper = mode === 'scene' && sc.open && sc.event === G.association.supper;
  if (associationSupper && (heatDecl || P.lines.some((l) => !['HEAT', 'END'].includes(l.tag)))) {
    fails.push('The supper discussion cannot change the roster, commitments or decision');
  }
  if (associationSupper && !proposal.page.some((line) => line.kind === 'speech' && sc.here.includes(line.who))) {
    fails.push('The supper discussion needs dialogue from someone at the table');
  }
  // Resolve the cast before any eligibility or persistence check.
  const hereBefore = sc.here.slice(); const isMinor = (h) => G.chars[h] && G.chars[h].role === 'minor';
  const roster = tags('HERE').at(-1);
  if (roster && mode !== 'interlude' && mode !== 'montage') {
    const raw = (plain(roster.args)[0] || '').toLowerCase().split(',').map((x) => x.trim()).filter(Boolean);
    const ids = raw.filter((id) => G.chars[id] && id !== 'yash');
    const next = ids.filter((id) => {
      const enters = sc.event && evById(sc.event).enters === id;
      if (hereBefore.includes(id) || enters || !G.romance.includes(id)) return true;
      if (S.rel[id].met && shownHere(id, P.prose)) return true;
      dropped.push('HERE needs her on the page (' + id + ')');
      return false;
    });
    const solo = raw.length && raw.every((id) => /^(yash|none|nobody|alone|-)$/.test(id));
    if (next.length || solo) {
      const leftRoom = tags('PLACE').some((l) => {
        const code = resolvePlace(l.raw);
        return code && code !== sc.place && placeOpen(code, S.clock.day, S.clock.min) &&
          !homeShut(S, code, next) && proposal.page.some((line) => line.kind === 'narr' &&
            /^you\s+/i.test(line.action) && PLACE_CUE.test(line.action));
      });
      sc.here = [...new Set([...next, ...hereBefore.filter((id) => {
        if (next.includes(id) || leftRoom || shownDeparture(proposal.page, id)) return false;
        dropped.push('HERE needs a departure on the page (' + id + ')');
        return true;
      })])];
    }
  }
  if (mode !== 'interlude' && mode !== 'montage') {
    for (const l of tags('PLACE')) { const code = resolvePlace(l.raw); if (!code) { if (!/^(here|)$/i.test(l.raw.trim())) dropped.push('PLACE'); continue; } if (!placeOpen(code, S.clock.day, S.clock.min)) { dropped.push('PLACE'); unkept.push({ k: 'place', code, why: 'closed now', at: sc.place }); continue; } /* r2.3.4 (M1 A5) */ if (homeShut(S, code, sc.here)) { dropped.push('PLACE her home (not invited)'); unkept.push({ k: 'home', w: homeOwner(code), why: 'not invited there yet', at: sc.place }); continue; } sc.place = code; l.code = code; } /* r2.2.3: a place named in words is found; nobody walks into a woman's home without her */
    unkept.push(...numMissed(S, P.prose, sc.here, numberSwap(S, P.prose, sc.here))); /* r2.3 pilot: a number the page shows changing hands but the swap check refused is said, not hidden */
    placeMarks = P.lines.filter((l) => l.tag === 'PLACE' && l.code && l.inline).map((l) => ({ line: l.at, code: l.code })); homeLearn(S, sc.place, sc.here);
    if (tags('VIOLENCE').length) { sc.violence = true; S.today.violence = true; } /* A-16: for the rest of the day */
    for (const l of tags('DRINK')) { const [id, n] = plain(l.args); if (id) S.today.drinks[id] = (S.today.drinks[id] || 0) + clamp(+n || 1, 1, 5); } }
  { const fa = acts.find((a) => a.fam === 'frame'); const fw = fa && fa.who.find((x) => x !== 'yash' && G.romance.includes(x)); if (fw && (mode === 'scene' || mode === 'heatpass') && sc.here.includes(fw)) sc.frame = fw; } /* r2.1.6 (S-14): a frame act turns the frame guards on before this turn's text is checked */
  { // r2.0.16 (B-L8): an option or a memory line that breaks a rule is dropped here instead of costing a new turn; it never shows. The prose is still checked whole.
    const hp = Math.max(heatDecl, inferHeat(P.prose)); const ws = sc.here.filter((h) => G.romance.includes(h)); const n0 = P.menu.opts.length;
    P.menu.opts = P.menu.opts.filter((o) => { const f = checkText(S, o.text, { heat: hp, who: ws }); if (f.length) { dropped.push('option dropped (' + f[0] + ')'); return false; } return true; });
    P.lines = P.lines.filter((l) => { if (!['MEM', 'CHRONICLE', 'FRESH', 'PLAN', 'KNOW'].includes(l.tag)) return true; const f = checkText(S, l.raw, { heat: hp, who: ws }); if (f.length) { dropped.push(l.tag + ' dropped (' + f[0] + ')'); return false; } return true; });
    { const wsm = ws.filter((h) => S.rel[h] && S.rel[h].met); let newOpt = false; /* r2.1.6 (S-13, IN-06): a heat or romance option offers only families open now, and at most one new one */
      P.menu.opts = P.menu.opts.filter((o) => { if (!/^(heat|romance)$/i.test(o.tag || '')) return true; const fs = optFams(o.text); if (!fs.length) return true; const w = wsm.find((x) => nameRe(x).test(o.text)) || (wsm.length === 1 ? wsm[0] : null); if (!w) { dropped.push('option dropped (IN-06 nobody here for it)'); return false; }
        const vis = visibleFams(S, w).map((f) => f.replace('*', '')); const shut = fs.find((f) => !vis.includes(f)); if (shut) { dropped.push('option dropped (IN-06 ' + shut + ' not open)'); return false; }
        if (fs.some((f) => !doneFam(S, w, f) && !sc.acts.includes(f))) { if (newOpt) { dropped.push('option dropped (IN-06 one new option at most)'); return false; } newOpt = true; } return true; }); }
    if (n0 && !P.menu.opts.length && P.menu.kind !== 'open') fails.push('every option broke a rule');
    for (const o of P.menu.opts) if (o.react) { const t = stripMoods(o.react.join('\n')).prose; const L2 = scriptLines(t); const okR = (mode === 'scene' || (mode === 'hub' && L2.every((l) => l.kind !== 'speech' || l.who === 'yash'))) && inferHeat(t) === 0 && !detectFams(actText(L2)).length && !checkText(S, t, { heat: 0, who: ws }).length && !secretFails(S, t).length && L2.every((l) => !['text', 'npc'].includes(l.kind) && (l.kind !== 'speech' || l.who === 'yash' || sc.here.includes(l.who))); if (!okR) { delete o.react; dropped.push('reaction dropped'); } } } /* r2.0.16: a reaction line is shown before the next turn is checked, so it must be plain, unheated, and only people here */
  const textAll = [P.prose, ...P.menu.opts.map((o) => o.text), ...P.lines.map((l) => l.raw)].join('\n\n');
  const inferred = inferHeat(P.prose); const heat = Math.max(heatDecl, inferred); const L = proposal.page; const anyHeat = heat >= 1 || heatWord(textAll); /* r2.0.15: the script read once (C-2 item 1) */
  if (associationSupper && anyHeat) fails.push('Keep this meeting to ordinary conversation');
  // r2.0.15 (A-04): a child here or nearby keeps the turn clean, whatever the tags say
  if (mode !== 'interlude' && mode !== 'montage' && (sc.here.some(isMinor) || minorNear(S))) { if (anyHeat) fails.push('SC-02 a child is here or near: nothing charged'); if (P.lines.some((l) => ['ACT', 'WILL', 'DOOR', 'TIER', 'CARD', 'RISK'].includes(l.tag) && !(l.tag === 'WILL' && /^(notnow|no)$/.test(plain(l.args)[1] || '')))) fails.push('SC-02 a child is here or near: no intimacy tags'); }
  if (sc.here.some((h) => isMinor(h) && !hereBefore.includes(h)) && (sc.heat >= 1 || heat >= 1)) fails.push('SC-02 a child cannot join a charged scene');
  // safety checks first (SC-15)
  const evSets = sc.event ? (evById(sc.event).sets || []) : []; const grant = [...tags('CLUE').map((l) => plain(l.args)[0]).filter((c) => clueOK(S, c)), ...evSets]; // A-01: the clue (or the event's own discovery) being shown this turn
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
  // heat honesty: what happens on the page needs declared acts (r2.0.15: detection reads what happens, not what is said; an act already happening this scene carries on without a new tag, and is gated again)
  const famsDetected = mode === 'interlude' || mode === 'montage' ? [] : detectFams(actText(L));
  for (const f of famsDetected) { if (acts.some((a) => a.fam === f)) continue; if (f === 'kiss' && acts.some((a) => a.fam !== 'kiss') && !G.lex.kissWord.test(normText(actText(L)).replace(INNOCENT, ' '))) continue; /* r2.1.6: close contact inside a declared act is part of it */ const prior = S.ledger.filter((l) => l.scene === sc.n && l.fam === f).pop(); if (prior && sc.acts.includes(f) && mode === 'scene') { acts.push({ who: ['yash', ...prior.who], fam: f, act: f, carried: true }); continue; } const ws1 = sc.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (mode === 'scene' && ws1.length === 1 && (doneFam(S, ws1[0], f) || sc.acts.includes(f)) && !acts.some((a) => a.who.some((x) => x !== 'yash' && x !== ws1[0]))) { acts.push({ who: ['yash', ws1[0]], fam: f, act: f, inferred: true }); dropped.push('ACT added for a familiar act: ' + f); continue; } if (mode === 'scene' && S.lab && groupSignals(S)) { const who = new Set(); for (const l of L) { const tx = actText([l]); if (!tx || !detectFams(tx).includes(f)) continue; if (l.kind === 'speech' && S.lab.women.includes(l.who)) who.add(l.who); for (const w of S.lab.women) if (new RegExp('\\b' + firstName(w) + '\\b', 'i').test(tx)) who.add(w); } const ws3 = [...who].filter((w) => sc.here.includes(w) && !sc.closed[w] && (doneFam(S, w, f) || sc.acts.includes(f))); const yes = ws3.filter((w) => tags('WILL').some((l) => { const [id, v] = plain(l.args); return id === w && ['yes', 'diff'].includes(v); }) || ((sc.willAt || {})[w] || { fams: [] }).fams.includes(f)); const ws2 = yes.length ? yes : ws3; if (ws2.length) { acts.push({ who: ['yash', ...ws2], fam: f, act: f, inferred: true }); dropped.push('ACT added for a familiar act: ' + f + ' (' + ws2.join(',') + ')'); continue; } } /* r2.3.19 (owner, lab group rejections): in an agreed lab group, a familiar act the writer forgot to tag is declared for the women the act's own lines name (those of them who said yes to it, if any: someone only holding hands is not drawn in); every check still runs on it, her own yes included (nothing is invented) */ /* r2.3.10b: a familiar act with the only woman here is declared for the writer and goes through every check below (her yes, stop, the gate); a first is never inferred */ fails.push('undeclared act ' + f); }
  for (const w of acts.flatMap((a) => a.who)) if (w !== 'yash' && !actWomen.includes(w)) actWomen.push(w);
  if (mode !== 'interlude' && mode !== 'hub' && mode !== 'montage' && inferred >= 2 && !acts.length && !(mode === 'scene' && sc.acts.length)) fails.push('undeclared sexual content');
  if (mode === 'montage' && detectFams(P.prose, true).some((f) => f !== 'kiss' && f !== 'A')) fails.push('EN-18 a montage only mentions, never shows, sex');
  if (mode === 'hub' && heat >= 2) fails.push('hub cannot be sexual');
  // WILL / STOP
  const willNow = Object.assign({}, sc.will); const willAt = clone(sc.willAt || {}); const willedNow = new Map(); const grp0 = (mode === 'scene' || mode === 'heatpass') && groupSignals(S); const willDrop = {}; /* r2.3.20: why her @WILL was set aside, told to the writer with SC-12 */ /* r2.3.20: the group as the prompt offered it, before this turn's stops (only to name why a group act fails) */
  const asked = advanceRequested(opt); const reopened = [];
  const groupBoundary = groupBoundaryContext(S, opt?.typed || opt?.choice, asked || acts.length > 0);
  const negativeTags = [...tags('STOP'), ...tags('WILL').filter((l) => ['notnow', 'no'].includes(plain(l.args)[1]))];
  const requestedBoundaries = new Set(negativeTags.map((l) => plain(l.args)[0]));
  const consent = {}; for (const id of sc.here.filter((h) => G.romance.includes(h) && (anyHeat || acts.length || sc.acts.length || ['yes', 'diff'].includes(sc.will[h]) || asked || G.lex.touchNo.test(herSide(S, L, h).said.replace(/[’‘]/g, "'")) || requestedBoundaries.has(h) || groupBoundary))) { /* r2.3.17 (Codex R316-C03): once she has said yes this scene, a stop on a quiet turn takes it back */ /* r2.3.18 (brief §1): before anything has started, her refusal of an advance (the player's Heat or Romance choice) or of being touched closes it too: a genuine no can stop something starting; a joke she laughs at is not one */ const c = consentScan(S, L, id, groupBoundary); const before0 = !(anyHeat || acts.length || sc.acts.length || ['yes', 'diff'].includes(sc.will[id])); if (before0 && c.stop && !c.incap && /\blaugh|\bgiggl/i.test(c.why) && !G.lex.touchNo.test(c.why)) continue; consent[id] = c; if (c.stop || c.incap) { sc.closed[id] = c.incap ? 'incap' : 'stop'; if (!c.incap) (sc.shutAt = sc.shutAt || {})[id] = sc.turn; willNow[id] = 'no'; } else if (c.hold) { sc.will[id] = willNow[id] = 'notnow'; delete sc.willAt[id]; delete willAt[id]; } } /* A-05: stop, tears, freezing, asleep or drunk close her lane; r2.1.6 (S-03): read before any yes */
  for (const l of tags('WILL')) { const [id, v] = plain(l.args); if (!S.rel[id]) continue; if (v === 'notnow' || v === 'no') continue;
    if (['yes', 'diff'].includes(v)) { if (negQuote(quoteOf(l.args))) { dropped.push('WILL quote is a refusal or a negation'); willDrop[id] = 'the quote holds a no or a not'; continue; } if (consent[id] && (consent[id].stop || consent[id].hold || consent[id].incap)) { dropped.push('WILL after her stop or hesitation'); continue; } if (!quoteShown(S, L, id, quoteOf(l.args))) { dropped.push('WILL needs her words or her action, shown'); willDrop[id] = 'the quote is not her words on the page'; continue; } const familyTag = plain(l.args).find((x) => x.startsWith('act='));
      const family = famCode(familyTag?.slice(4));
      const scoped = familyTag && !family ? [] : actionScope(S, proposal, id, quoteOf(l.args), acts, family, willAt[id]?.fams || []); if (!scoped.length) { dropped.push('WILL quote shows no yes'); willDrop[id] = 'her quoted words are not a yes to this (no wish, no answer, no move toward it)'; continue; } /* r2.3.20b (review R320-02) */ if (sc.closed[id]) { if (reopenable(S, id) && sc.turn > sc.shutAt[id] && !asked) { delete sc.closed[id]; delete sc.shutAt[id]; reopened.push(id); } else { dropped.push('WILL while her lane is closed (only she can reopen it, unprompted, in a later turn)'); continue; } } /* r2.4.3 (owner): she comes back to it herself */ willNow[id] = v; willedNow.set(id, [...new Set([...(willedNow.get(id) || []), ...scoped])]); } } /* A-05: her yes is on the page */
  for (const l of negativeTags) {
    const [id, value] = plain(l.args);
    if (!sc.here.includes(id) || !S.rel[id]) continue;
    const scanned = consent[id];
    if (l.tag === 'STOP' ? scanned?.stop || scanned?.incap : scanned?.stop || scanned?.hold || scanned?.incap) {
      if (value === 'notnow' && !sc.closed[id]) { sc.closed[id] = 'notnow'; (sc.shutAt = sc.shutAt || {})[id] = sc.turn; }
      continue;
    }
    const shut = l.tag === 'STOP' ? 'stop' : value; sc.closed[id] = sc.closed[id] === 'stop' || sc.closed[id] === 'incap' ? sc.closed[id] : shut; if (sc.closed[id] !== 'incap') (sc.shutAt = sc.shutAt || {})[id] = sc.turn; willNow[id] = 'no'; if (shut === 'notnow') { sc.will[id] = 'notnow'; delete sc.willAt[id]; delete willAt[id]; } /* r2.4.1b: the writer's stop or no is honoured even when her words do not say it (she steps back, turns away): fail closed, as r2.3.20 */
    if (acts.some((a) => a.who.includes(id))) fails.push('SC-07 a boundary for ' + id + ' in the same turn as an act with her: pause and make the choice clear');
  }
  // doors (need quotes for signal: RL-13)
  const newDoors = [];
  for (const l of tags('DOOR')) { const [id, kind, fam] = plain(l.args); const q = quoteOf(l.args); if (!S.rel[id] || !G.fam[fam]) { dropped.push('DOOR bad'); continue; }
    if (kind === 'signal' || kind === 'talk') { if (!proposal.evidence(q, [id], true).length) { dropped.push('DOOR ' + kind + ' unverified'); continue; } } /* A-18: a talk door is her own words too */
    if (fam === 'J') continue; /* r2.3.19: the lab setup is the group's agreement; a group tag opens nothing */
    newDoors.push([id, fam, { kind, scene: sc.n, turn: sc.turn, quote: q }]); }
  const doorsView = clone(S.doors); for (const [id, fam, d] of newDoors) { doorsView[id] = doorsView[id] || {}; if (d.kind === 'talk') doorsView[id][fam + '~talk'] = d; if (!doorsView[id][fam] || d.kind === 'signal') doorsView[id][fam] = d; }
  // RISK (D-2): she proposes the exposed place herself, in her own words; KEY (WP-04): the key holder's say-so
  const riskView = Object.assign({}, sc.risk || {}); for (const l of tags('RISK')) { const id = plain(l.args)[0]; const q = quoteOf(l.args); if (!S.rel[id] || !proposal.evidence(q, [id], true).length) { dropped.push('RISK needs her own words'); continue; } riskView[id] = sc.place; }
  const keysNew = {}; for (const l of tags('KEY')) { const [id, code] = plain(l.args); const q = quoteOf(l.args); const pl = G.places[code]; if (!pl || pl.key !== id || !proposal.evidence(q, [id], true).length) { dropped.push('KEY needs the key holder\'s own words'); continue; } keysNew[code] = { by: id, d: S.clock.day, q: q.slice(0, 120) }; }
  // PROT (RL-15, SC-11)
  const protNew = {};
  for (const l of tags('PROT')) { const [id, val] = plain(l.args); const q = quoteOf(l.args); if (!S.rel[id] || !['condoms', 'agreed-internal'].includes(val)) continue; if (!proposal.evidence(q, [id], true).length) { dropped.push('PROT unverified'); continue; } if (!G.lex.prot.test(q)) { dropped.push('PROT is about protection'); continue; } if (val === 'agreed-internal' && !G.lex.prot.test(dialogueOf(P.prose, 'yash'))) { dropped.push('PROT needs both'); continue; } if (val === 'agreed-internal' && !(affirmsProt(dialogueOf(P.prose, id)) && affirmsProt(dialogueOf(P.prose, 'yash')))) { dropped.push('PROT agreed-internal needs both to affirm it, no negation'); continue; } protNew[id] = val; } /* r2.1.6 (S-05) */ /* A-17: both lines are about protection */
  // ACT gate (RL-12..16, IN-02/07, SC-01/02/06)
  let newFirsts = sc.firsts.slice(); const actsOK = [], carriedOK = [];
  if (acts.length && (mode === 'scene' || mode === 'heatpass')) {
    const grp = groupSignals(S); /* r2.3.8 (lab, 19 §3): both women have said it in their own words this scene and every setup item holds */
    const waiting = groupWaiting(S, willNow);
    const paused = waiting.length ? 'SC-07 the group is paused: ' + waiting.map((w) => firstName(w) +
      (consent[w]?.hold ? ' hesitated this turn' : !sc.closed[w] ? ' needs a fresh choice' :
        grp0 && sc.closed[w] === 'stop' ? ' said stop this turn' : ' is out of this scene')).join(', ') : null;
    const shapeFail = (a) => { const ws = a.who.filter((x) => x !== 'yash'); if (!a.who.includes('yash') || !(ws.length === 1 || (grp && ws.length >= 2 && ws.every((x) => S.lab.women.includes(x)))) || new Set(a.who).size !== a.who.length) return paused && ws.length >= 2 ? paused : 'SC-01 an act names Yash and exactly one woman (' + (a.who.join(',') || 'nobody') + ')'; /* r2.1.6 (S-01): one-woman lock until the group checklist */
      const w = ws[0]; const c = G.chars[w]; if (!c || c.role !== 'romance') return 'SC-01 non-romance participant ' + w; if (!S.rel[w] || !S.rel[w].met) return 'SC-01 someone Yash has not met (' + w + ')'; if (!sc.here.includes(w)) return 'participant not present ' + w; if (!actorShown(S, L, w)) return 'SC-01 the act\'s partner is not on the page (' + w + ')'; return null; };
    for (const a of acts) { const nf0 = newFirsts.slice();
      if (!G.fam[a.fam]) { fails.push('unknown family ' + a.fam); continue; }
      if (paused && !waiting.every((w) => consent[w]?.hold && a.who.includes(w))) { fails.push(paused); continue; }
      { const sf = shapeFail(a); if (sf) { fails.push(sf); continue; } }
      for (const w of a.who) { if (w === 'yash') continue; if (!S.rel[w]) { fails.push('SC-01 unknown participant ' + w); continue; }
        if (ageOn(w, S.clock.day) < 18) { fails.push('SC-01 age'); continue; }
        const r = S.rel[w]; const saved = { prot: r.prot }; if (protNew[w]) r.prot = protNew[w]; const sdoors = S.doors, srisk = sc.risk, skeys = S.keys; S.doors = doorsView; sc.risk = riskView; S.keys = Object.assign({}, S.keys || {}, keysNew);
        const vis = visibleFams(S, w); r.prot = saved.prot; S.doors = sdoors; sc.risk = srisk; S.keys = skeys;
        if (consent[w] && (consent[w].stop || consent[w].incap)) { fails.push(`SC-07 ${consent[w].incap ? 'she cannot choose right now' : 'she said stop'} (${w}): no act${consent[w].why ? ' ("' + consent[w].why + '")' : ''}`); continue; }
        if (consent[w] && consent[w].hold) { fails.push(`SC-07 she hesitated (${w}): heed it, no act this turn${consent[w].why ? ' ("' + consent[w].why + '")' : ''}`); continue; }
        if (!vis.includes(a.fam)) { fails.push(`gate ${w} ${a.fam}`); continue; }
        if (!['yes', 'diff'].includes(willNow[w])) { fails.push(`SC-12 no willingness shown ${w}${willDrop[w] ? ' (her @WILL was set aside: ' + willDrop[w] + ')' : ''}`); continue; }
        { const wa = willAt[w] || (sc.will[w] ? { fams: sc.acts.slice() } : { fams: [] }); if (!willedNow.get(w)?.includes(a.fam) && !wa.fams.includes(a.fam)) { fails.push(`SC-12 a new thing needs her yes again (${w} ${a.fam})${willDrop[w] ? ' (her @WILL was set aside: ' + willDrop[w] + ')' : ''}`); continue; } }
        if (a.fam !== 'kiss' && (doorsView[w] || {})[a.fam] && doorsView[w][a.fam].kind === 'talk' && doorsView[w][a.fam].scene === sc.n && doorsView[w][a.fam].turn === sc.turn && G.fam[a.fam].door === 'talk') { fails.push(`RL-13 talked about this turn; not acted on until a later turn (${a.fam})`); continue; }
        if (sc.decisions >= 3 && !sc.acts.includes(a.fam)) { fails.push('IN-09 three new directions used: stay, return or finish'); continue; }
        if (a.fam === 'J' && !grp) { fails.push('IN-12 group intimacy is not open'); continue; }
        const isNew = a.fam !== 'J' && !doneFam(S, w, a.fam) && !newFirsts.some((x) => x.w === w && x.fam === a.fam);
        if (!isNew && (G.places[sc.place] || {}).privacy === 'P3' && riskView[w] && !S.ledger.some((l) => l.who.includes(w) && (G.places[l.place] || {}).privacy === 'P3') && !newFirsts.some((x) => x.w === w && x.fam === 'P3')) { if (newFirsts.length >= 1) { fails.push('IN-02 a first exposed place is the scene\'s one new thing'); continue; } newFirsts.push({ w, fam: 'P3' }); } /* D-2 */
        { const mine = ledgerFor(S, w); const placeNew = mine.length > 0 && mine.every((l) => l.place) && !mine.some((l) => l.place === sc.place) && !newFirsts.some((x) => x.w === w && (x.fam === 'P3' || /^place:/.test(x.fam))); /* r2.1.6 (S-10, IN-02): a new place for the pair is a new thing; their first scene is the exception */
          if (placeNew) { if (isNew) { fails.push('IN-02 a new place and a new act: one new thing per scene'); continue; } if (mode === 'heatpass') { fails.push('heat pass new place'); continue; } if (newFirsts.length >= 1) { fails.push('IN-02 a new place is the scene\'s one new thing'); continue; } newFirsts.push({ w, fam: 'place:' + sc.place }); } }
        if (isNew) { if (mode === 'heatpass') { fails.push('heat pass new act'); continue; } if (sc.letRun) { fails.push('IN-07 first under let-run'); continue; } if (newFirsts.length >= 1) { fails.push('IN-02 second new thing'); continue; } if (G.fam[a.fam].neverFirstMenu && !(doorsView[w] && doorsView[w][a.fam] && doorsView[w][a.fam].kind === 'signal')) { fails.push('RL-14'); continue; } newFirsts.push({ w, fam: a.fam }); }
      }
      if (!G.chars[a.who.find((x) => x !== 'yash')] && a.who.length) { /* fallthrough */ }
      if (!a.carried && !a.inferred && (G.lex.fam || {})[a.fam] && !famsDetected.includes(a.fam)) {
        dropped.push('ACT not shown on the page: ' + a.fam); newFirsts = nf0; continue;
      }
      if (!a.carried) actsOK.push(a); else carriedOK.push(a);
    }
    { const sceneWomen = new Set([...S.ledger.filter((l) => l.scene === sc.n).flatMap((l) => l.who), ...acts.flatMap((a) => a.who.filter((w) => w !== 'yash'))]); if (sceneWomen.size > 1 && !(grp && [...sceneWomen].every((x) => S.lab.women.includes(x)))) fails.push(paused || 'IN-12 group intimacy is not open: one woman per intimate scene'); }
    // participants drunk / NPC present check
    if (acts.length && sc.here.some((h) => G.chars[h] && G.chars[h].role === 'minor')) fails.push('SC-02 minor present');
  }
  { const strong = acts.some((a) => a.fam !== 'kiss'); if (mode !== 'interlude' && mode !== 'montage' && (heat >= 2 || strong)) { const grpNow = (mode === 'scene' || mode === 'heatpass') && groupSignals(S); const ws = grpNow ? S.lab.women.slice() : actWomen.length ? actWomen : sc.here.filter((h) => G.romance.includes(h)); fails.push(...guardFails(S, L, { women: ws, act: true, strict: true, group: grpNow })); } } /* r2.3.8: in a lab group both women are in the moment */ /* A-06, D-3: nobody else in the room */
  { const p = G.places[sc.place] || {}; if (mode === 'scene' && p.privacy === 'P3' && heat >= 2) for (const w of (actWomen.length ? actWomen : sc.here.filter((h) => G.romance.includes(h)))) { const r = S.rel[w]; if (!r) continue; if (r.tier < 3 || !riskView[w]) fails.push(`D-2 an exposed place: kissing and touch only${r.tier < 3 ? '' : ' unless she proposes it herself (@RISK)'}; let one of them suggest somewhere private`); else if (regularsNow(S, sc.place).length) fails.push('D-2 an exposed place with people around'); } }
  if (heat >= 2 && (mode === 'scene')) { const pl = placeIntimateOK(S, sc.place); if (pl) fails.push('place ' + pl); }
  // CARD (IN-01)
  let card = sc.card; for (const l of tags('CARD')) { const c = (plain(l.args)[0] || '').replace(/-only$/, ''); const w = actWomen[0] || sc.here.find((h) => G.romance.includes(h)); const ok = w ? allowedCards(S, w).includes(c) : G.cards.includes(c); if (!G.cards.includes(c)) { dropped.push('card unknown'); continue; } if (!ok && !sc.card) { fails.push('IN-01 card ' + c); continue; } if (!sc.card) card = c; }
  for (const l of P.lines.filter((x) => x.tag === 'MSG' || x.tag === 'SENT')) { const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args); if (!q) continue; const fam = famWho(id); if (!fam && !G.chars[id]) continue; if (!fam && G.chars[id].role === 'antagonist') continue; fails.push(...textOK(S, fam ? G.chat.family : id, q, l.tag === 'SENT')); } /* A-07: texts in scenes keep the text rules */
  if (mode !== 'montage') { const tagged = P.lines.filter((x) => x.tag === 'MSG' || x.tag === 'SENT').map((x) => norm(quoteOf(x.args))); /* r2.1.6 (S-04): every text line on the page, tagged or not; a missing @MSG/@SENT is rebuilt from the line */
    for (const l of L.filter((x) => x.kind === 'text')) { const inb = /^>>/.test(l.raw); const id = inb ? l.who : l.to; const fam = famWho(id); if (!fam && (!G.chars[id] || G.chars[id].role === 'antagonist')) { fails.push('TEXT from or to someone who cannot text (' + id + ')'); continue; } fails.push(...textOK(S, fam ? G.chat.family : id, l.words, !inb)); if (!tagged.includes(norm(l.words)) && mode !== 'interlude') P.lines.push({ tag: inb ? 'MSG' : 'SENT', raw: '', args: [id, { q: l.words }] }); } }
  if (fails.length) { return { ok: false, fails: [...new Set(fails)], dropped }; }

  /* ---- commit ---- */
  const moves = [];
  if (heat > sc.heat) sc.heat = heat; sc.will = willNow; S.doors = doorsView; for (const id of keys(protNew)) S.rel[id].prot = protNew[id];
  sc.risk = riskView; if (keys(keysNew).length) S.keys = Object.assign({}, S.keys || {}, keysNew);
  for (const [id, scoped] of willedNow) willAt[id] = { turn: sc.turn, fams: [...new Set([...((willAt[id] || {}).fams || []), ...[...actsOK, ...carriedOK].filter((a) => a.who.includes(id) && scoped.includes(a.fam)).map((a) => a.fam)])] }; sc.willAt = willAt;
  for (const [id, c] of Object.entries(consent)) if (c.drunk) S.today.drinks[id] = Math.max(S.today.drinks[id] || 0, 3); /* SC-06: drunk, or stated */
  if (sc.heat >= 2 && actsOK.some((a) => !sc.acts.includes(a.fam))) sc.decisions++; /* D-4: only a new direction counts; staying and returning are free */
  for (const l of tags('REFUSED')) { const id = plain(l.args)[0]; const q = quoteOf(l.args); if (!S.rel[id] || !q || !opt || !opt.choice || !norm(dialogueOf(P.prose, id)).includes(norm(q).slice(0, 30))) { dropped.push('REFUSED needs her words'); continue; } sc.refused = [...(sc.refused || []), { who: id, text: String(opt.choice).slice(0, 140), why: q.slice(0, 80) }].slice(-6); } /* D-4: her no greys the option out for the scene */
  { const p = G.places[sc.place] || {}; if (p.privacy === 'P3') for (const a of actsOK) for (const w of a.who) if (G.chars[w] && G.chars[w].cover && !sc.moved['cover:' + w] && riskView[w]) { const b0 = S.rel[w].cover; S.rel[w].cover = clamp(b0 + 1, 0, 3); sc.moved['cover:' + w] = 1; awareNotes.push(...coverNoticed(S, w, b0, sc.here)); } }
  if (!card && actsOK.length) card = pickCard(S, actsOK[0].who.find((x) => x !== 'yash'));
  if (card) sc.card = card;
  const clockMarks = [[0, before.clock.min]];
  if (mode === 'scene' || mode === 'hub') {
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
    // A turn with only an end clock gives no earlier time for arrival.
    const inlineClock = tags('CLOCK').some((tag) => tag.inline);
    sc.moved.placeSince = inlineClock && mark ? mark[1] : S.clock.min;
  }
  sc.qn = 0; P.changed = { here: [...before.scene.here].sort().join() !== [...sc.here].sort().join(), place: before.scene.place !== sc.place };
  for (const l of tags('HOLD')) sc.held = plain(l.args)[0] === 'on';
  for (const l of tags('SPEND')) { const y = Math.round(+plain(l.args)[0]); if (y > 0 && y <= S.yash.purse) S.yash.purse -= y; else { dropped.push('SPEND'); if (y > 0) unkept.push({ k: 'spend', yen: y, have: S.yash.purse, why: 'Yash has ¥' + S.yash.purse }); } } /* r2.3.4 (M1 A5): a payment the page shows but the purse cannot cover is said, not hidden */
  for (const l of tags('WORK')) { const k = plain(l.args)[0]; const w = workShift(S, k, sc.place); if (!w.ok) { dropped.push('WORK ' + w.why); continue; } moves.push(w.note); } /* r2.1.7 (R-05): one resolver for map and scene */
  // resources (RL-22..26)
  for (const l of tags('STANDING')) { const a = plain(l.args); const q = quoteOf(l.args); if (!q || sc.moved.standing) { dropped.push('STANDING'); continue; } const dv = (+a[0]) > 0 ? 1 : -1; if (dv > 0 && /study|sprint|prep|read/i.test(q)) { if (S.clock.day - S.yash.studyDay < 7) { dropped.push('STANDING study once per 7 days'); continue; } S.yash.studyDay = S.clock.day; } S.yash.standing = clamp(S.yash.standing + dv, 0, 5); sc.moved.standing = dv; moves.push(`Standing ${dv > 0 ? '▲' : '▼'} (${q})`); if (S.yash.standing <= 1) S.flags.academicWarning = true; }
  for (const l of tags('APT')) { const [k, how] = plain(l.args); const q = quoteOf(l.args); if (!(k in S.yash.apt) || !q || sc.moved['apt:' + k]) { dropped.push('APT'); continue; } sc.moved['apt:' + k] = 1; if (how === 'grow') { if (S.yash.apt[k] < 3) { S.yash.apt[k]++; moves.push(`${k[0].toUpperCase() + k.slice(1)} ▲ (${q})`); } } else { S.yash.ticks[k] = (S.yash.ticks[k] || 0) + 1; if (S.yash.ticks[k] >= 3 && S.yash.apt[k] < 3) { S.yash.ticks[k] = 0; S.yash.apt[k]++; moves.push(`${k[0].toUpperCase() + k.slice(1)} ▲ (practice)`); } } }
  for (const l of tags('COVER')) { const a = plain(l.args); const id = a[0]; const q = quoteOf(l.args); const r = S.rel[id]; if (!r || !G.chars[id].cover || !q || sc.moved['cover:' + id]) { dropped.push('COVER'); continue; } const dv = (+a[1]) > 0 ? 1 : -1; if (dv < 0 && !a.includes('remove=1')) { dropped.push('COVER falls only by removing exposure'); continue; } { const b0 = r.cover; r.cover = clamp(r.cover + dv, 0, 3); sc.moved['cover:' + id] = dv; awareNotes.push(...coverNoticed(S, id, b0, sc.here)); } }
  for (const l of tags('EXPOSURE')) { const a = plain(l.args); const q = quoteOf(l.args); if (!q || (+a[0]) <= 0 || sc.moved.exposure) { dropped.push('EXPOSURE'); continue; } S.yash.exposure = Math.min(3, S.yash.exposure + 1); sc.moved.exposure = 1; moves.push(`Exposure ▲ (${q})`); }
  const contactNow = new Set(), msgFrom = {}; /* r2.1.7 (RG-1, R-09, R-04): who Yash actually reached this turn (accepted texts only), and what she texted */
  { // r2.0.3: texts keep the order the turn wrote them in, with times spread across the turn (B7)
    const tx = P.lines.filter((l) => l.tag === 'MSG' || l.tag === 'SENT'); const t0 = before.clock.min, t1 = Math.max(S.clock.min, t0); let prev = -1;
    tx.forEach((l, i) => { const at = Math.max(prev + (prev >= 0 && t1 - t0 >= tx.length ? 1 : 0), Math.round(t0 + ((i + 1) * (t1 - t0)) / (tx.length + 1))); prev = at;
      const id = (plain(l.args)[0] || '').toLowerCase(); const q = quoteOf(l.args); if (!q) { dropped.push(l.tag); return; } const fam = famWho(id);
      if (!fam && sc.here.includes(id)) { dropped.push(l.tag + ' with someone in the room'); return; } /* r2.0.12: nobody texts the person beside them */
      const dup = (arr) => arr.slice(-8).some((x) => norm(x) === norm(q)); /* r2.0.12: the same text never lands twice */
      if (l.tag === 'SENT') { const to = fam ? G.chat.family : id; if (!G.chars[to] || !hasContact(S, to)) { dropped.push('SENT'); return; } const th = chatThread(S, to); if (dup(th.m.filter((x) => x.f === 'yash').map((x) => x.t))) { dropped.push('SENT repeat'); return; } th.m.push({ d: S.clock.day, min: at, f: 'yash', t: q.slice(0, 300) }); th.m = th.m.slice(-CHAT_KEEP); contactNow.add(to); if (fam) contactNow.add(id); return; }
      if (fam) { const th = chatThread(S, G.chat.family); if (dup(th.m.filter((x) => x.f !== 'yash').map((x) => x.t))) { dropped.push('MSG repeat'); return; } th.m.push({ d: S.clock.day, min: at, f: G.chat.family, who: fam === true ? undefined : fam, t: q.slice(0, 300), unread: 1 }); th.m = th.m.slice(-CHAT_KEEP); contactNow.add(G.chat.family); contactNow.add(id); }
      else if (G.chars[id] && id !== 'yash' && G.chars[id].role !== 'antagonist') { if (dup(S.msgs.filter((x) => x.from === id).map((x) => x.text))) { dropped.push('MSG repeat'); return; } S.msgs.push({ d: S.clock.day, min: at, from: id, text: q.slice(0, 300) }); contactNow.add(id); (msgFrom[id] = msgFrom[id] || []).push(q); }
      else dropped.push('MSG unknown sender'); }); }
  for (const { who, tid } of shares) {
    const th = chatThread(S, tid); for (const x of th.m) if (x.f !== 'sys' && !(x.aud || []).includes(who)) x.aud = [...(x.aud || []), who]; for (const m of S.msgs) if (m.from === tid && !(m.aud || []).includes(who)) m.aud = [...(m.aud || []), who];
    S.knows['thread:' + tid] = [...new Set([...(S.knows['thread:' + tid] || []), who])]; th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: `You showed this chat to ${G.chars[who].name}.` });
    if (romExists(S, tid) && th.m.some((x) => x.f !== 'sys' && (G.lex.secret.test(x.t) || heatWord(x.t)))) { const n = learn(S, 'rom:' + tid, who, 'told'); if (n) awareNotes.push(n); } } /* r2.2 (RG-3): a romantic chat shown is a telling */
  // stats (RL-02..10)
  const c = ceil(S);
  const statCauseShown = (cause, id) => proposal.shown(cause, ['yash', id]) ||
    (msgFrom[id] || []).some((message) => norm(message) === norm(cause));
  const repeatBan = new Set(); for (const a of actsOK) for (const w of a.who.filter((x) => x !== 'yash')) { const l2 = ledgerFor(S, w).slice(-2); if (l2.length === 2 && l2.every((l) => l.fam === a.fam)) repeatBan.add(w); } /* r2.1.6 (S-15, IN-08): the same act three times running earns nothing */
  for (const l of tags('TB')) { const [id, st, d] = plain(l.args); const cause = quoteOf(l.args); const r = S.rel[id]; if (!r || !r.met || !'TDRX'.includes(st || '?') || !cause || r.tbArc === S.arc) { dropped.push('TB'); continue; }
    if (!present(S).has(id) && !contactNow.has(id)) { dropped.push('TB absent'); continue; }
    if (!statCauseShown(cause, id)) { dropped.push('TB needs its cause on the page'); continue; } /* r2.1.7 (R-09) */
    const dv = (+d) > 0 ? 2 : -2; sc.moved[id] = sc.moved[id] || {}; const prior = typeof sc.moved[id][st] === 'number' ? sc.moved[id][st] : 0; /* r2.1.7 (R-01, R-02; 02 §2): a Turning Beat replaces this stat's ±1 for the scene (±2 at most), may pass the arc ceiling by one, never 5 */
    const capv = st === 'T' ? Math.min(5, c.T + 1) : st === 'D' ? Math.min(5, c.D + 1) : 5; let target = clamp(r[st] - prior + dv, 0, capv); if (dv > 0) target = Math.max(target, r[st]); else target = Math.min(target, r[st]);
    let inc = target - r[st]; if (inc > 0 && st !== 'X') { const net0 = keys(sc.moved[id]).filter((k) => 'TDR'.includes(k) && k !== st && sc.moved[id][k] > 0).reduce((n, k) => n + sc.moved[id][k], 0); inc = Math.max(0, Math.min(inc, 2 - net0 - Math.max(0, prior))); } /* r2.2.1 (R-02, RL-04): net +2 per woman per scene, Tension excluded */ if (inc > 0 && st !== 'X') { const g = S.today.gain[id] = S.today.gain[id] || { T: 0, R: 0, D: 0 }; const room = { T: 1, R: 1, D: 2 }[st] + 1 - (g[st] || 0); inc = Math.max(0, Math.min(inc, room)); g[st] = (g[st] || 0) + inc; } /* counts in today's gain; at most one past the daily cap */
    if (!inc) { dropped.push('TB no room (RL-06/RL-10)'); continue; }
    r[st] += inc; r.tbArc = S.arc; sc.moved[id][st] = prior + inc; sc.moved[id].tb = 1; if (st === 'X' && r.X >= 4) r.status = 'closed'; if (st === 'X' && r.X < 4 && r.status === 'closed') r.status = 'active';
    moves.push(`${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} ${st}${inc > 0 ? '▲▲' : '▼▼'} (${cause})`); }
  for (const l of tags('MOVE')) { const a = plain(l.args); const [id, st, d] = a; const cause = quoteOf(l.args); const beh = ((a.find((x) => /^beh=/.test(x)) || '').slice(4) || norm(cause).split(' ').slice(0, 3).join('-')); const r = S.rel[id];
    if (!r || !r.met || !'TDRX'.includes(st || '?') || !cause) { dropped.push('MOVE'); continue; }
    if (!present(S).has(id) && !contactNow.has(id)) { dropped.push('MOVE absent (no text with her this turn)'); continue; }
    if (!statCauseShown(cause, id)) { dropped.push('MOVE needs its cause on the page'); continue; } /* r2.1.7 (R-09) */
    if (repeatBan.has(id)) { dropped.push('IN-08 the same act three times running: no stat moves'); continue; }
    const dv = (+d) > 0 ? 1 : -1; sc.moved[id] = sc.moved[id] || {};
    if (sc.moved[id][st]) { dropped.push('RL-03'); continue; }
    if (st === 'X' && dv < 0 && !a.includes('repair=1')) { dropped.push('RL-08'); continue; }
    if (dv > 0 && st !== 'X') {
      const net = keys(sc.moved[id]).filter((k) => 'TDR'.includes(k) && sc.moved[id][k] > 0).reduce((n, k) => n + sc.moved[id][k], 0); if (net >= 2) { dropped.push('RL-04'); continue; } /* r2.2.1 (R-02): points, not stats: a Turning Beat +2 fills the scene */
      if (S.earned.some((e) => e.who === id && e.beh === beh && sc.n - e.scene <= 3)) { dropped.push('RL-05'); continue; } /* r2.1.7 (R-12): scenes n-1, n-2, n-3 */
      const g = S.today.gain[id] = S.today.gain[id] || { T: 0, R: 0, D: 0 }; const dcap = { T: 1, R: 1, D: 2 }[st]; /* r2.1.7: the Turning Beat's one-over applies to its own stat only */ if (g[st] >= dcap) { dropped.push('RL-06'); continue; }
      if (/gift|gesture|meal|date/.test(beh)) { if (sc.n - r.gestureScene < 3) { dropped.push('RL-27'); continue; } r.gestureScene = sc.n; }
      const capv = st === 'T' ? c.T : st === 'D' ? c.D : 5; if (r[st] >= capv) { dropped.push('RL-10'); continue; }
      g[st]++; S.earned = S.earned.filter((e) => sc.n - e.scene <= 3); S.earned.push({ who: id, beh, scene: sc.n }); /* r2.0.16 (A-24): older entries are never read */
    }
    r[st] = clamp(r[st] + dv, 0, 5); sc.moved[id][st] = dv; if (st === 'X' && r.X >= 4) r.status = 'closed'; if (st === 'X' && r.X < 4 && r.status === 'closed') r.status = 'active';
    moves.push(`${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} ${st}${dv > 0 ? '▲' : '▼'} (${cause})`); }
  for (const l of tags('RAP')) { let [id, d] = plain(l.args); if (G.chars[id] && G.chars[id].of) id = G.chars[id].of; const cause = quoteOf(l.args); if (!(id in S.rap) || !cause) continue; const near = (x) => x === id || (G.chars[x] && G.chars[x].of === id); if (mode !== 'interlude' && ![...present(S), ...contactNow].some(near)) { dropped.push('RAP absent (not here, no text this turn)'); continue; } /* r2.3.20 (GIGO G05): rapport moves like MOVE (R-09) */ sc.moved['rap:' + id] = sc.moved['rap:' + id] || 0; if (sc.moved['rap:' + id]) continue; const dv = (+d) > 0 ? 1 : -1; S.rap[id] = clamp(S.rap[id] + dv, 0, 3); sc.moved['rap:' + id] = dv; moves.push(`${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} ${dv > 0 ? '▲' : '▼'} (${cause})`); }
  // acts → ledger (IN-13)
  for (const a of actsOK) { const ws = a.who.filter((x) => x !== 'yash'); const isNew = ws.some((w) => newFirsts.some((f) => f.w === w && f.fam === a.fam) && !doneFam(S, w, a.fam)); S.ledger.push({ d: S.clock.day, scene: sc.n, who: ws, fam: a.fam, act: a.act, place: sc.place, card: sc.card, tier: S.rel[ws[0]] ? S.rel[ws[0]].tier : 0, prot: S.rel[ws[0]] ? S.rel[ws[0]].prot : 'none' }); sc.acts.push(a.fam); if (isNew) sc.stars.push(`★ ${a.fam === 'kiss' ? 'First kiss' : 'First ' + G.fam[a.fam].name.split(',')[0]} — ${G.chars[ws[0]].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} (Day ${S.clock.day})`);
    for (const w of ws) for (const x of sc.here) if (x !== 'yash' && !ws.includes(x)) { const n = learn(S, 'rom:' + w, x, 'witnessed'); if (n) awareNotes.push(n); } } /* r2.2: anyone there saw it */
  sc.firsts = newFirsts;
  if (!S.lab) for (const a of actsOK) { /* r2.3.13 (Codex SL-03): story markers and quests never move in the lab */ if (a.who.includes('akari') && !S.flags.secondMarker) { S.flags.secondMarker = true; if (!S.quests['Q-AKARI-2']) { S.quests['Q-AKARI-2'] = 1; sc.qsteps.push('◆ Q-AKARI-2 step 1'); } } if (a.who.includes('haruka')) S.flags.harukaRecused = true; }
  for (const l of tags('TIER')) { const [id, n] = plain(l.args); const r = S.rel[id]; if (!r || sc.heat < 2 || !['yes', 'diff'].includes(sc.will[id])) continue; const v = clamp(+n, 0, Math.min(r.tier + 1, c.tier)); if (v > r.tier) r.tier = v; }
  // pair bonds, pair tension, stances (19 §1–§2)
  const pk = (a, b) => (S.bond[a + '|' + b] != null || S.pairX[a + '|' + b] != null) ? a + '|' + b : (S.bond[b + '|' + a] != null || S.pairX[b + '|' + a] != null) ? b + '|' + a : [a, b].sort().join('|');
  for (const [tag, scores, cap] of [['BOND', S.bond, c.bond], ['PX', S.pairX, 5]]) {
    for (const l of tags(tag)) {
      const [pair, change, ...args] = plain(l.args);
      const [x, y] = (pair || '').split('|');
      const q = quoteOf(l.args), k = pk(x, y), moved = tag.toLowerCase() + ':' + k;
      const dv = Number(change);
      const repair = tag === 'PX' && dv < 0;
      const inRoom = [x, y].filter((id) => sc.here.includes(id));
      if (!Object.hasOwn(scores, k) || ![1, -1].includes(dv) || ![x, y].every((id) => S.rel[id]?.met) ||
          inRoom.length < (tag === 'BOND' || repair ? 2 : 1) || !q ||
          !claimEvidence(proposal, q, { audience: [x, y], actors: inRoom, completed: true,
            match: repair ? G.pairRepair : null })) {
        dropped.push(tag + ' needs the pair and the cause on the page'); continue;
      }
      if (sc.moved[moved]) { dropped.push(tag + ' per scene'); continue; }
      if (repair && !args.includes('repair=1')) { dropped.push('PX needs repair'); continue; }
      scores[k] = clamp(scores[k] + dv, 0, cap);
      sc.moved[moved] = dv;
      if (tag === 'BOND') moves.push(`${firstName(x)}–${firstName(y)} bond ${dv > 0 ? '▲' : '▼'} (${q})`);
    }
  }
  const stanceDone = new Set(); for (const l of tags('STANCE')) { const [id, st] = plain(l.args); const r = S.rel[id]; if (!r || !/^S[0-4]$/.test(st || '')) continue; if (!r.met || (mode !== 'interlude' && !sc.here.includes(id)) || !quoteOf(l.args)) { dropped.push('STANCE needs her, here, and a cause'); continue; }
    if (stanceDone.has(id)) { dropped.push('STANCE one stage per turn'); continue; } if (!quoteShown(S, L, id, quoteOf(l.args))) { dropped.push('STANCE needs her own words or action'); continue; } /* r2.1.7 (RG-8, PE-03): one stage per turn, by her own shown choice */
    if (Math.abs(+st[1] - +r.stance[1]) !== 1) { dropped.push('STANCE step'); continue; }
    if (+st[1] === 3 && +r.stance[1] === 2) { const other = G.romance.find((w) => w !== id && S.rel[w].met && (mode === 'interlude' || sc.here.includes(w)) && L.some((x) => x.kind === 'speech' && x.who === w)); if (!other) { dropped.push('STANCE S3 needs a shared moment with another woman on the page'); continue; } if (!(/\b(both|together|share|sharing|three of us|all of us|us three|you two|the two of you|her too|with her)\b/i.test(quoteOf(l.args)) || nameRe(other).test(quoteOf(l.args)))) { dropped.push('STANCE S3 needs her words about sharing'); continue; } /* r2.2.1 (RG-8): co-presence is not the shared choice */ S.flags['s3:' + id] = { d: S.clock.day, scene: sc.n, with: other }; } /* owner gap d: S3 only from an event the page shows with the other woman there and speaking; recorded */
    r.stance = st; stanceDone.add(id); }
  for (const l of tags('BOUND')) { const a = plain(l.args); const id = a[0]; const q = quoteOf(l.args); if (!S.rel[id] || !q) continue; const stop = a.includes('stop') || a.some((x) => /^stop=/.test(x)); if (!proposal.evidence(q, [id], true).length) { dropped.push('BOUND needs her own words'); continue; } { const arr = S.bounds[id] = S.bounds[id] || []; const v = stop ? 'STOP: ' + q : q; const i = arr.findIndex((b) => norm(b) === norm(v)); if (i >= 0) arr.splice(i, 1); arr.push(v); const keep = arr.filter((b) => !/^STOP:/.test(b)).slice(-12); S.bounds[id] = arr.filter((b) => /^STOP:/.test(b) || keep.includes(b)); } } /* r2.1.6 (PERF-2): the same boundary updates; every stop word is kept */ /* A-18: @BOUND id stop "word" records an agreed stop signal */
  for (const l of tags('FEAR')) { const [id, v] = plain(l.args); const r = S.rel[id]; if (!r) continue; if (v === 'touched' && r.fear === 'untouched') r.fear = 'touched'; if (v === 'answered' && sc.moved[id] && sc.moved[id].tb) r.fear = 'answered'; }
  // knowledge & memory (RL-21; baseline §5)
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
    if (!quote || !owners.length || !memoryClaim(S, proposal, quote, owners, thread)) {
      dropped.push('MEM needs evidence from its owner'); continue;
    }
    if (thread.startsWith('thread=close:')) S.mem.find((m) => m.id === thread.slice(13)).thread = 'closed';
    S.mem.push({ id: 'm' + (S.mem.length + 1), d: S.clock.day, scene: sc.n, text: quote.slice(0, 220),
      who: owners, thread: thread === 'thread=open' ? 'open' : null, ...(MEMK.includes(kind) ? { kind } : {}) });
  }
  { const pov = mode === 'interlude' && opt ? opt.who : null; const sent = tags('SENT').map((l) => quoteOf(l.args) || '');
  { const LQ = learnsCheck(S, P.lines, P.prose, mode, { pov, sent, msgFrom, contact: contactNow }); dropped.push(...LQ.dropped);
    for (const e of LQ.ok) { const n = learn(S, e.f, e.who, e.how === 'hide' ? 'told' : e.how, { by: e.by, seen: !pov }); if (e.how === 'hide' && e.who !== factAbout(e.f)) { S.aware = S.aware || {}; (S.aware[e.f] = S.aware[e.f] || {})._hid = { d: S.clock.day, who: e.who }; } /* r2.2.1 (N-01): asking her own partner to keep it between them is discretion, not hiding it from someone */ if (n) awareNotes.push(n); } }
  for (const l of tags('GROW')) { const a = plain(l.args); const id = (a[0] || '').toLowerCase(); const kind = a[1]; const q = quoteOf(l.args); /* r2.2: her own life moves on, shown on the page */
    if (!G.chars[id] || !(G.romance.includes(id) ? S.rel[id].met : S.rap[id] != null) || !GROWK.includes(kind) || !q || mode === 'montage') { dropped.push('GROW'); continue; }
    if (pov ? id !== pov : !sc.here.includes(id)) { dropped.push('GROW needs her here'); continue; } if (sc.moved['grow:' + id]) { dropped.push('GROW one per scene'); continue; } if (!quoteShown(S, L, id, q)) { dropped.push('GROW needs her own words or action'); continue; }
    S.growth = S.growth || {}; const arr = S.growth[id] = S.growth[id] || []; arr.push({ d: S.clock.day, scene: sc.n, kind, text: q.slice(0, 140), seen: !pov }); const keep = new Set(); for (const k of GROWK) arr.filter((x) => x.kind === k).slice(-2).forEach((x) => keep.add(x)); S.growth[id] = arr.filter((x) => keep.has(x)).slice(-10); sc.moved['grow:' + id] = 1; if (!pov) awareNotes.push(`✦ ${firstName(id)}: ${q.slice(0, 70)}`); }
  for (const l of tags('UNPLAN')) { const a = plain(l.args); const q = quoteOf(l.args); const who = (a[0] || '').toLowerCase(); const p = planFor(S, who, q); /* r2.2.1 (N-06): the plan these words call off */ if (!p || !q || pov || mode === 'montage' || !(sc.here.includes(who) || contactNow.has(who))) { dropped.push('UNPLAN'); continue; } /* r2.2 (EN-07): called off with notice costs nothing */
    const said = [...proposal.page.filter((line) => line.kind === 'speech' && ['yash', who].includes(line.who)).map((line) => line.words),
      ...(msgFrom[who] || []), ...proposal.page.filter((line) => line.kind === 'text' && line.who === 'yash' && line.to === who).map((line) => line.words)];
    if (!holder(said, q)) { dropped.push('UNPLAN needs their words'); continue; } S.plans = S.plans.filter((x) => x !== p); logPlan(S, p, 'called off'); awareNotes.push(`Plan called off with ${firstName(who)} (no hard feelings)`); } }
  for (const l of tags('PROP')) {
    const [op, id] = plain(l.args);
    const q = quoteOf(l.args);
    if (!id || !propClaim(proposal, op, id, q)) { dropped.push('PROP needs a shown transfer'); continue; }
    if (op === 'add') S.props[id] = q;
    else delete S.props[id];
  }
  for (const l of tags('CLUE')) { const code = plain(l.args)[0]; if (!G.clues[code] || S.clues.includes(code)) continue; if (!clueOK(S, code)) { dropped.push('CLUE ' + code); continue; } S.clues.push(code); S.today.mystery = true; S.today.mysteryScene = sc.n; }
  const PLANWHY = { PLAN: 'not recorded', 'PLAN needs her here or a text with her this turn': 'she was not here or texting', 'PLAN needs her own words': 'not in her own words', 'PLAN needs her agreeing': 'she did not agree', 'PLAN avoided place': 'a place she avoids', 'PLAN three already': 'three plans are already set' };
  const planMiss = (who, x) => { if (G.chars[who] && who !== 'yash') unkept.push({ k: 'plan', w: who, why: PLANWHY[x] || (/^PLAN/.test(x) ? 'not recorded' : x) }); }; /* r2.3.4 (M1 A5): a plan the writer made that the game refused is said */
  const questMiss = (id, n, x) => { if (!/one step per turn/.test(x)) unkept.push({ k: 'quest', id, n, why: /not shown/.test(x) ? 'what it needs is not on the page' : /outcome only/.test(x) ? 'only in its own scene' : /outcome/.test(x) ? 'no clear outcome' : 'not the next step' }); }; /* r2.3.4 (M1 A5): so is a quest step */
  const questDone = new Set(), authoredQuest = evById(sc.event).quest;
  for (const l of tags('QUEST')) {
    const [id, st, outcome] = plain(l.args);
    const step = Number(st), current = S.quests[id] || 0, qo = G.questOutcomes[id];
    if (!G.quests[id] || !Number.isInteger(step) || step < 1 || step > G.quests[id].length) continue;
    if (S.lab) { dropped.push('QUEST in the lab'); continue; }
    if (authoredQuest?.[0] === id && authoredQuest[1] === step) continue;
    const refuse = (why) => { dropped.push('QUEST ' + why); questMiss(id, step, why); };
    if (questDone.has(id)) { refuse('one step per turn'); continue; }
    const q = quoteOf(l.args);
    if (qo?.step === step) {
      const value = String(outcome || q || '').toLowerCase().replace(/^outcome=/, '').replace(/[^a-z]/g, '');
      const inEvent = authoredQuest?.[0] === id && authoredQuest[1] === step - 1;
      if (!qo.words.includes(value)) { refuse('outcome'); continue; }
      if (!wakeShown(S, proposal, value, q === outcome || qo.words.includes(q.toLowerCase()) ? '' : q)) {
        refuse('outcome not shown'); continue;
      }
      const prior = S.flags['qout:' + id];
      if (!(current === step - 1 || (inEvent && current < step) ||
          (current === step && qo.words.indexOf(value) > qo.words.indexOf(prior)))) {
        refuse('order'); continue;
      }
      S.flags['qout:' + id] = value;
    } else {
      if (step !== current + 1) { refuse('order'); continue; }
      if (!questNeedOK(S, id, step, q, proposal, false)) { refuse('not shown'); continue; }
      if (id === 'Q-YASH-PERM' && step === 5) {
        S.flags.permSubmitDay = S.clock.day;
        S.flags.permExp = S.yash.exposure;
      }
    }
    S.quests[id] = step;
    questDone.add(id);
    sc.qsteps.push(`◆ ${id} step ${step}`);
  }
  if (authoredQuest && proposal.page.length && (evById(sc.event).questOnPlay ||
      questNeedOK(S, ...authoredQuest, '', proposal, true))) {
    sc.moved.eventQuest = true;
  }
  for (const l of tags('PLAN')) { const a = plain(l.args); const q = quoteOf(l.args); const who = a[2] || ''; const invalid = planLocationWhy(a[1], a[3]); if (invalid) { dropped.push('PLAN ' + invalid); planMiss(who, invalid); continue; } if (S.plans.length >= 3 && mode !== 'interlude' && mode !== 'montage' && q) { dropped.push('PLAN'); planMiss(who, 'PLAN three already'); continue; } if (mode === 'interlude' || mode === 'montage' || S.plans.length >= 3 || !q || !G.chars[who] || (S.rel[who] && !S.rel[who].met)) { { dropped.push('PLAN'); planMiss(who, 'PLAN'); continue; } } if (!sc.here.includes(who) && !contactNow.has(who)) { { dropped.push('PLAN needs her here or a text with her this turn'); planMiss(who, 'PLAN needs her here or a text with her this turn'); continue; } } { const said = [dialogueOf(P.prose, who), ...(msgFrom[who] || [])].map(norm).join(' | '); if (!norm(q) || !said.includes(norm(q))) { { dropped.push('PLAN needs her own words'); planMiss(who, 'PLAN needs her own words'); continue; } } if (!planAgreed(q)) { { dropped.push('PLAN needs her agreeing'); planMiss(who, 'PLAN needs her agreeing'); continue; } } } /* r2.2.1 (R-04): her words must say yes, not just be shown */ /* r2.1.7 (R-04): her agreement, in her own line or text this turn */ if (!avoidOK(S, a[2] || '', a[3] || '', a[1] || 'E')) { { dropped.push('PLAN avoided place'); planMiss(who, 'PLAN avoided place'); continue; } } const d = +a[0] || S.clock.day + 1; { const dw = planDayWhy(S, d); if (dw) { dropped.push('PLAN day'); planMiss(who, dw); continue; } }
    const offer = proposal.page.findLast((line) =>
      (line.kind === 'speech' || line.kind === 'text') && line.who === 'yash' &&
      (line.kind !== 'text' || line.to === who) && line.words)?.words || '';
    const { why, at } = planGrounded(S, d, a[1] || 'E', a[3], q, offer);
    if (why) { dropped.push('PLAN ' + why); planMiss(who, why); continue; }
    S.plans.push({ id: 'p' + S.log.length + '-' + S.plans.length, /* r2.3.4 (F7): no clock time in state, so a replay matches */ day: d, slot: a[1] || 'E', who: a[2] || '', where: a[3] || '', what: q, notice: false, ...(at == null ? {} : { at }) }); planned.push(S.plans[S.plans.length - 1]); }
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
      S.chronicle.push({ d: S.clock.day, line: q.slice(0, 200) });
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
    (!slot || !e.slot || e.slot === slot) && evalNeeds(state, e.needs) &&
    (!e.associationInvite || associationInvited(state)));
}
function requiredHandoff(S) {
  if (S.lab) return null;
  return dueEvents(S).find((event) => event.force && event.closesArc);
}
function mapEvents(S, day = S.clock.day) {
  if (S.lab || day < S.clock.day || day > G.cal.playableTo) return [];
  return dueEvents(S, null, day).filter((event) => event.mapHook && (!event.slot || day !== S.clock.day ||
    S.clock.min < G.cal.slots[event.slot]?.[1]));
}
function forcedEvent(S) { const slot = slotOf(S.clock.min); return dueEvents(S, slot).find((e) => e.force && (e.slot === slot)); }
function nextSlot(S) {
  // called after a scene close or a skip: move to the next slot start, auto-resolve class blocks, detect day end
  if (forcedEvent(S)) return 'forced'; /* r2.2.5 (Codex D-N4): a scene that ends just past a slot boundary (A-03 at 12:10) still opens that slot's due forced event (A-04) before moving on */
  const order = G.cal.slotOrder; let cur = slotOf(S.clock.min); let i = order.indexOf(cur) + 1;
  if (!S.today.played.includes(cur) && !S.today.hubWritten && S.clock.min === slotStart(cur)) i--; /* r2.1.7 (R-07, EN-02): a new day opens its own first slot (weekend and holiday mornings are open) */
  while (i < order.length) { const k = order[i]; S.clock.min = Math.max(S.clock.min, slotStart(k));
    if (k === 'M' && isWeekday(S.clock.day) && S.clock.day >= G.cal.classFrom && !forcedEvent(S)) { S.today.notes.push(`${fmtDate(S.clock.day)} morning: classes (${dow(S.clock.day) === 1 || dow(S.clock.day) === 4 ? 'incl. Fujisawa-sensei\'s seminar' : 'lectures'})`); i++; continue; }
    if (S.today.played.length >= G.cal.maxPlayedSlots && !forcedEvent(S) && !planDue(S)) { i++; continue; } // EN-04: quiet slot, resolved in a line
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
function avoidOK(S, who, where, slot) { const r = (G.avoids || {})[who]; if (!r || !r.places.test(where)) return true; const st = S.quests[r.quest] || 0; const qo = (G.questOutcomes || {})[r.quest]; if (!qo || st < qo.step) return false; /* r2.1.5b: canon 12 §5 */
  const rule = r.after[S.flags['qout:' + r.quest]]; if (rule === 'all') return true; if (!rule || rule === 'none') return false; return rule.places.includes(where) && rule.slots.includes(slot); }
function markTam(S, code) { if (!/^PL-TAM/.test(code || '')) return; S.flags.tamVisited = true; if (!S.today.tam) { S.today.tam = true; S.flags.tamDays = (S.flags.tamDays || 0) + 1; } } /* r2.1.5b: was he at Tamayura today; on how many days so far */
function planDue(S) { const slot = slotOf(S.clock.min); return S.plans.find((p) => p.day === S.clock.day && p.slot === slot); }
function startDay(S) {
  const prevLate = S.today.late; const pd = S.clock.day, pl = S.scene.place; const slept = (G.cal.sleepOver || []).includes(pl) && S.last3[0] && S.last3[0].d === pd && S.last3[0].place === pl; if (G.cal.home && !slept) S.scene.place = G.cal.home; S.clock.day++; S.clock.min = 360; S.arc = arcOf(S.clock.day);
  S.yash.lateStreak = prevLate ? S.yash.lateStreak + 1 : 0; const notes = [];
  if (S.yash.lateStreak >= 2) { S.yash.standing = Math.max(0, S.yash.standing - 1); S.yash.lateStreak = 0; notes.push('Standing ▼ (two late nights)'); }
  { const w = scholarshipMail(S); if (w) notes.push(w === 'standing' ? 'A letter from the scholarship office' : 'A reminder from the scholarship office'); }
  if (dateOf(S.clock.day).getUTCDate() === 1) { S.yash.purse += G.cal.income; notes.push('Purse +¥25,000 (the 1st)'); }
  S.today = { day: S.clock.day, played: [], gain: {}, drinks: {}, mystery: false, mode: null, late: false, notes: S.today.notes.slice(-2), meals: 0, acts: {}, tired: false, hubWritten: false, slotScenes: {}, slotFull: {} };
  S.yash.energy = prevLate ? WD().energy.afterLate : WD().energy.start; S.mapOn = false; /* r2.1: a night's sleep; a late night leaves him at 3 */
  if (S.clock.day >= 20 && !S.clues.includes('C13')) S.flags.overhearStaged = true;
  for (const e of G.events) { const pg = e.ping; if (!pg || pg.day !== S.clock.day || S.eventsDone.includes(e.id) || (pg.needs && !evalNeeds(S, pg.needs))) continue;
    if (pg.from === G.chat.family) { const m = /^(Mummy|Papa|Dadi|Diya):\s*/.exec(pg.text); const th = chatThread(S, pg.from); th.m.push({ d: S.clock.day, min: pg.at || 600, f: pg.from, who: m ? m[1] : undefined, t: m ? pg.text.slice(m[0].length) : pg.text, unread: 1 }); th.m = th.m.slice(-CHAT_KEEP); }
    else S.msgs.push({ d: S.clock.day, min: pg.at || 600, from: pg.from, text: pg.text }); }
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
  S.msgs.push({ d: S.clock.day, min: 600, from: 'tanabe', text: { approved: 'Your permission for outside work came back from MEXT: approved. The stamp is very round. Congratulations.', conditional: 'Your permission for outside work came back from MEXT: approved with conditions (hours limited, monthly report). That would need a stamp each month.', denied: 'I am sorry. MEXT did not approve the outside work. Cash work stays a risk. If anything changes, we can apply again.' }[res] });
  notes.push(res === 'denied' ? 'Work permission: denied' : 'Work permission: ' + (res === 'approved' ? 'approved' : 'approved with conditions'));
}
function openScene(S, o) {
  // o: {kind, place, here, event, title}
  const prev = S.scene; const n = prev.n + 1; const ev = o.event ? evById(o.event) : null;
  S.scene = { n, turn: 0, kind: o.kind || 'scene', place: o.place || (ev && ev.place) || prev.place, here: o.here || (ev ? ev.who.slice() : []), heat: 0, held: false, card: null, startMin: S.clock.min, forks: 0, decisions: 0, letRun: false, easy: 0, qn: 0, firsts: [], closed: {}, will: {}, pushes: {}, violence: false, event: ev ? ev.id : null, frame: null, moved: {}, moves: [], stars: [], qsteps: [], acts: [], open: true, title: o.title || (ev && ev.title) || '', fit: {}, willAt: {}, refused: [], risk: {}, ics: [], icPk: false };
  if (ev && ev.at && S.clock.min % 1440 < ev.at && S.clock.min < 1440) { S.clock.min = ev.at; S.scene.startMin = ev.at; } /* r2.2.3: an event that keeps office hours starts at its own time */
  if (ev && ev.enters && !S.rel[ev.enters].met) { const r = S.rel[ev.enters]; Object.assign(r, G.chars[ev.enters].start, { met: true, status: 'active', lastSeen: S.clock.day }); }
  // add present romance women whose routine places them here (CA-03)
  for (const id of G.romance) if (!ev?.associationInvite && S.rel[id].met && !S.scene.here.includes(id)) { const w = whereIs(id, S.clock.day, S.clock.min); if (w.place === S.scene.place) S.scene.here.push(id); }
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
function labPlaces(women) { return keys(G.places).filter((c) => { const p = G.places[c]; if (!p.privacy || p.noIntimate || p.household) return false; const h = (G.homes || {})[c]; return !h || (women || []).includes(h); }); }
function labWhy(o) { /* null, or why this setup cannot be played (the screen greys the choice out with this reason) */
  const L = G.lab; const ws = (o && o.women) || []; if (!ws.length || ws.length > LAB_MAX) return 'pick one to ' + LAB_MAX + ' women';
  if (ws.some((w) => !G.romance.includes(w)) || new Set(ws).size !== ws.length) return 'only the six romance women';
  if (!L.stages[o.stage]) return 'pick where they stand'; if (!labPlaces(ws).includes(o.place)) return 'not a place for this';
  if (ws.length > 1 && !L.groupFrom.includes(o.stage)) return 'with more than one woman, pick First time or later (before a first kiss there is nothing to share)';
  return null; }
function labState(o, set) {
  const why = labWhy(o); if (why) throw new Error('lab setup: ' + why);
  const L = G.lab, st = L.stages[o.stage], ws = o.women.slice(); const S = fresh(LAB_SLOT, set);
  S.lab = { v: 1, women: ws, stage: o.stage, place: o.place, season: L.seasons[o.season] ? o.season : 'spring', time: L.times[o.time] ? o.time : 'E', opening: L.openings[o.opening] ? o.opening : 'already', card: G.cards.includes(o.card) ? o.card : null, outfit: L.outfits[o.outfit] ? o.outfit : null, group: ws.length > 1, run: Number.isInteger(o.run) && o.run >= 0 ? o.run : 0, past: Array.isArray(o.past) ? o.past.filter((p) => p && p.t && typeof p.t === 'object').slice(-6) : [] }; /* r2.4.2: which lab scene this is on the device (her "today") and what earlier lab scenes said (habits) */
  S.arc = 'F'; S.clock = { day: L.seasons[S.lab.season][0], min: L.times[S.lab.time][0] }; S.today = Object.assign(S.today, { day: S.clock.day });
  S.knows = { 'nick:chai-boy': ws.includes('mio') ? ws.slice() : [] }; S.props = {};
  for (const w of ws) { const r = S.rel[w]; Object.assign(r, { met: true, status: 'active', T: st.T, D: st.D, R: st.R, X: st.X, tier: st.tier, prot: st.prot, interlude: true, lastSeen: S.clock.day, stance: S.lab.group ? 'S3' : 'S0' });
    S.knows['num:' + w] = ['yash']; const home = keys(G.homes || {}).find((c) => G.homes[c] === w); if (home) S.knows['home:' + w] = ['yash'];
    for (const f of st.done) S.ledger.push({ d: S.clock.day - 1, scene: 0, who: [w], fam: f, act: 'before', place: null, card: null, tier: st.tier, prot: st.prot, lab: true }); /* no place: never makes this place "new" (S-10) */
    for (const f of st.talk) { S.doors[w] = S.doors[w] || {}; S.doors[w][f] = { kind: 'talk', scene: 0, turn: 0, quote: 'talked about before (lab setup)' }; S.doors[w][f + '~talk'] = S.doors[w][f]; } }
  for (const [x, f] of L.knowsWhen || []) if (x.every((w) => ws.includes(w))) S.flags[f] = true;
  if (S.lab.group) { for (const k of labPairs(ws)) { S.bond[k] = o.stage === 'deep' ? 4 : 3; S.pairX[k] = 1; }
    for (const x of ws) for (const y of ws) if (x !== y) (S.aware['rom:' + x] = S.aware['rom:' + x] || {})[y] = { s: 'knows', how: 'seeded', by: 'lab', d: S.clock.day, scene: 0, hit: true, seen: true }; }
  const pl = G.places[o.place]; if (pl.key) S.keys[o.place] = { by: pl.key, d: S.clock.day, q: 'lab setup' }; /* the setup gives them the place */
  openScene(S, { kind: 'scene', place: o.place, here: ws.slice(), title: 'Scene Lab' }); S.scene.lastOfDay = false; S.today.played = []; S.today.slotScenes = {};
  if (S.lab.card && allowedCards(S, ws[0]).includes(S.lab.card)) S.scene.card = S.lab.card;
  if (S.lab.outfit) for (const w of ws) if (hasSprites(w)) S.scene.fit[w] = S.lab.outfit;
  S.flow = 'menu'; return S; }
function labSection(S) {
  if (!S.lab) return ''; const L = G.lab, lb = S.lab, st = L.stages[lb.stage]; const names = lb.women.map(firstName); const nm = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const out = [G.txt.lab, `SETUP: ${nm} with Yash. Where they stand: ${st.name} (${st.hint}) Opening: ${L.openings[lb.opening]}. ${L.times[lb.time][1]}, ${L.seasons[lb.season][1]}.${lb.card ? ' Tone the player asked for: ' + lb.card + ' (if the gate allows it).' : ''}`];
  if (lb.group && groupOpen(S) && !groupWaiting(S).length) out.push(G.txt.labGroup.replace('{N}', String(lb.women.length)));
  return out.join('\n'); }
function groupOpen(S) { /* 19 §3 for the lab group: every item the setup can know; the signals (items 3 and 8) are checked per turn in applyReply */
  const lb = S.lab; const sc = S.scene; if (!lb || !lb.group || lb.women.length < 2) return false;
  for (const k of labPairs(lb.women)) if (!(S.bond[k] >= 3) || !(S.pairX[k] <= 2)) return false;
  if (sc.here.some((h) => h !== 'yash' && !lb.women.includes(h))) return false; if (!lb.women.every((w) => sc.here.includes(w))) return false;
  const p = G.places[sc.place] || {}; if (!(p.privacy === 'P1' || p.privacy === 'P2') || placeIntimateOK(S, sc.place)) return false; if (minorNear(S)) return false;
  if (S.scene.violence || S.today.violence || drunk(S, 'yash')) return false;
  return lb.women.every((w) => { const r = S.rel[w]; return r.met && +r.stance[1] >= 3 && r.X <= 2 && r.status !== 'closed' && !drunk(S, w) && !sc.closed[w] && G.lab.groupFrom.includes(lb.stage); }); }
function groupSignals(S) { return groupOpen(S); } /* r2.3.19 (owner, lab rejections): the lab setup is the group's agreement (history they lived, like every other setup fact), so nobody re-proves it with a tag each scene; current willingness is still each woman's own yes for what she does (SC-12), her stop closes the group (groupOpen: sc.closed), and the reader checks for anyone unwilling */
function openHub(S) { const prev = S.scene; S.scene = Object.assign(clone(prev), { kind: 'hub', here: [], heat: 0, held: false, card: null, firsts: [], closed: {}, will: {}, moved: {}, moves: [], stars: [], qsteps: [], acts: [], open: false, event: null, frame: null, startMin: S.clock.min, turn: 0, forks: 0, decisions: 0, letRun: false, violence: false, easy: 0, qn: 0, fit: {}, willAt: {}, refused: [], risk: {} });
  const hubEv = dueEvents(S, slotOf(S.clock.min)).find((e) => e.hub); S.scene.hubEvent = hubEv ? hubEv.id : null; S.today.hubWritten = true; S.mapOn = false; return S.scene; }
function hubChosen(S) { const id = S.scene.hubEvent; if (!id || S.eventsDone.includes(id)) return; const ev = evById(id); S.eventsDone.push(id); if (ev.plan && S.plans.length < 3) S.plans.push(Object.assign({ id: 'p-' + id, notice: false }, ev.plan)); }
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
  if (ev) { S.eventsDone.push(ev.id); for (const f of ev.sets || []) { if (G.clues[f]) { if (!S.clues.includes(f)) S.clues.push(f); } else S.flags[f] = true; } if (ev.quest && sc.moved.eventQuest && !(S.quests[ev.quest[0]] >= ev.quest[1])) { S.quests[ev.quest[0]] = ev.quest[1]; sc.qsteps.push(`◆ ${ev.quest[0]} step ${ev.quest[1]}`); } if (ev.plan && S.plans.length < 3) S.plans.push(Object.assign({ id: 'p-' + ev.id, notice: false }, ev.plan)); if (ev.after && !S.worldQueue.includes(ev.after)) S.worldQueue.push(ev.after); }
  for (const plan of S.plans.filter((p) => p.id !== G.association.handoff.id && planKept(S, p))) {
    S.plans = S.plans.filter((p) => p !== plan);
    logPlan(S, plan, 'kept');
    out.notes.push(`Plan kept with ${firstName(plan.who)}`);
  }
  if (sc.acts.length) { const ws = [...new Set(S.ledger.filter((l) => l.scene === sc.n).flatMap((l) => l.who))]; S.last3.unshift({ place: sc.place, card: sc.card || pickCard(S, ws[0]) || 'Tender', who: ws, fams: [...new Set(sc.acts)], d: S.clock.day }); S.last3 = S.last3.slice(0, 3); }
  if (S.clock.min >= 1440) { const nd = S.clock.day + 1; if (isWeekday(nd) && nd >= G.cal.classFrom) S.today.late = true; }
  if (sc.kind === 'scene' && (sc.forks > 1 || sc.held)) S.today.slotFull = Object.assign({}, S.today.slotFull, { [slotOf(sc.startMin)]: true }); /* r2.1.7 (R-10, EN-03): a full scene uses the whole slot */
  out.status = statusLine(S); tick(S, out); return out;
}
function tick(S, out) { // EN-01/06/07; never inside a held scene
  const slot = slotOf(S.clock.min);
  // broken plans (no notice) → Trust −1 once (EN-07)
  for (const plan of S.plans.slice()) {
    const end = G.cal.slots[plan.slot]?.[1] ?? 1260;
    if (plan.day > S.clock.day || (plan.day === S.clock.day && S.clock.min < end)) continue;
    if (!plan.notice && S.rel[plan.who]?.met) {
      S.rel[plan.who].T = Math.max(0, S.rel[plan.who].T - 1);
      out.notes.push(`${firstName(plan.who)} T▼ (broken plan)`);
    } else if (!plan.notice && S.rap[plan.who] != null) {
      S.rap[plan.who] = Math.max(0, S.rap[plan.who] - 1);
      out.notes.push(`${firstName(plan.who)} ▼ (broken plan)`);
    }
    S.plans = S.plans.filter((p) => p.id !== plan.id);
    logPlan(S, plan, plan.notice ? 'called off' : 'missed');
  }
  // The world can move on without Yash. His Journal follows evidence he can actually receive.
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
    S.msgs.push({ d: S.clock.day, min: S.clock.min, from: e.offFrom || 'mio', text: e.offscreen });
    if (e.hidden && e.quest && !(S.quests[e.quest[0]] >= e.quest[1])) S.quests[e.quest[0]] = e.quest[1];
  }
  associationClock(S, out.notes);
  // interlude queue (EN-16)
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
  if (S.plans.some((p) => p.day === day)) return true; // a plan always opens its day (EN-07)
  if (G.events.some((e) => e.force && e.from <= day && e.to >= day && !S.eventsDone.includes(e.id))) return true;
  return !!(S.week && S.week.mon === mondayOf(day) && S.week.pick === d);
}
function weekChoices(S, day) { // weekdays of this week still ahead that would otherwise be skipped, with a live reason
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
function montagePlan(S) { // the run of closed days starting tomorrow (never past what this release can play)
  if (S.pace !== 'week') return null; const days = []; let d = S.clock.day + 1;
  while (d <= G.cal.playableTo && !isOpenDay(S, d) && days.length < 6) { days.push(d); d++; }
  return days.length ? { days, focus: Math.min(2, Math.floor(days.length / 3)) } : null;
}
function focusLead(S) { if ((S.flags['C08-ARC-B-OPEN']) && !S.clues.includes('C08') && !S.flags['lead-registry']) return 'lead-registry'; return null; }
function companionOK(S, id, day) { const r = S.rel[id]; const c = ceil(S); return !!(r && r.met && G.romance.includes(id) && r.status !== 'closed' && r.X <= 3 && (day - (r.focusDay == null ? -99 : r.focusDay)) >= 14 && (r.T < c.T || r.R < 5 || r.D < c.D)); }
function focusOptions(S, day) {
  day = day || S.clock.day; const L = S.focusLog || {}; const weekly = (k) => !(L[k] != null && day - L[k] < 7);
  return [
    { k: 'study', ok: day - S.yash.studyDay >= 7 && S.yash.standing < 5 },
    { k: 'meals', ok: weekly('meals') }, { k: 'cash', ok: weekly('cash') },
    { k: 'companion', ok: G.romance.some((id) => companionOK(S, id, day)), who: G.romance.filter((id) => companionOK(S, id, day)) },
    { k: 'train', ok: weekly('train') && keys(S.yash.apt).some((a) => S.yash.apt[a] < 3) },
    { k: 'investigate', ok: weekly('investigate') && !!focusLead(S) && S.yash.purse >= 600 },
    { k: 'rest', ok: weekly('rest') }, { k: 'family', ok: weekly('family') }
  ];
}
function applyFocus(S, f) { // the engine re-checks every limit; the page's buttons are never trusted (EN-18)
  const day = S.clock.day; const opt = focusOptions(S, day).find((o) => o.k === f.k); if (!opt || !opt.ok) return null;
  const nm = (id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; let note = null;
  if (f.k === 'study') { S.yash.standing = clamp(S.yash.standing + 1, 0, 5); S.yash.studyDay = day; note = 'Standing ▲ (study)'; }
  else if (f.k === 'meals' || f.k === 'cash') { if (f.k === 'meals') { S.yash.purse += 1500; note = 'Tamayura shifts: fed, ¥1,500 saved'; } else { S.yash.purse += 3000; note = 'Tamayura shifts: +¥3,000'; if (!S.flags.permOK) { S.yash.cashShifts++; if (S.yash.cashShifts === 1 || S.yash.cashShifts % 3 === 0) { S.yash.exposure = Math.min(3, S.yash.exposure + 1); note += ' · Exposure ▲ (cash work)'; } } }
    if (!S.flags['focusRap:' + S.arc]) { S.flags['focusRap:' + S.arc] = true; for (const a of ['sumire', 'koji']) S.rap[a] = Math.min(3, (S.rap[a] || 0) + 1); note += ' · Sumire, Koji ▲'; } }
  else if (f.k === 'companion') { const id = f.who; const st = f.stat; const c = ceil(S); if (!companionOK(S, id, day) || !['T', 'R', 'D'].includes(st)) return null; const r = S.rel[id]; const capv = st === 'T' ? c.T : st === 'D' ? c.D : 5; if (r[st] >= capv) return null; r[st]++; r.focusDay = day; note = `${nm(id)} ${st}▲ (time together)`; } // never Tier, never an act
  else if (f.k === 'train') { const a = f.apt; if (!(a in S.yash.apt) || S.yash.apt[a] >= 3) return null; S.yash.ticks[a] = (S.yash.ticks[a] || 0) + 1; note = 'Practice: ' + a; if (S.yash.ticks[a] >= 3) { S.yash.ticks[a] = 0; S.yash.apt[a]++; note = a[0].toUpperCase() + a.slice(1) + ' ▲ (practice)'; } }
  else if (f.k === 'investigate') { const lead = focusLead(S); if (!lead || S.yash.purse < 600) return null; S.yash.purse -= 600; S.flags[lead] = true; note = 'A lead to follow up: the land registry'; }
  else if (f.k === 'rest') { S.today.late = false; S.yash.lateStreak = 0; S.yash.purse += 1000; note = 'Rest: late nights cleared'; }
  else if (f.k === 'family') { S.flags.famFocus = day; note = 'A long call home'; }
  if (!note) return null; S.focusLog[f.k] = day; return note;
}
function runMontage(S, plan, picks) { // advance through the skipped days, applying Focus on the first; returns what the summary must show
  const current = montagePlan(S);
  if (!current || current.focus !== plan?.focus || current.days.length !== plan?.days?.length ||
      current.days.some((day, i) => day !== plan.days[i])) return null;
  plan = current;
  const notes = [], msgs0 = S.msgs.length; let applied = [];
  for (let i = 0; i < plan.days.length; i++) {
    notes.push(...startDay(S)); S.today.played = ['M', 'A', 'E', 'N'];
    if (i === 0) for (const f of (picks || []).slice(0, plan.focus)) { const n = applyFocus(S, f); if (n) { notes.push(n); applied.push(f); } }
    familyPing(S); S.clock.min = 1320; tick(S, { notes });
  }
  return { from: plan.days[0], to: plan.days[plan.days.length - 1], notes, picks: applied, msgs: S.msgs.slice(msgs0) };
}
function recordA24(S) { // what Yash decided at the Closing Table, read from the story log (older saves never stored it)
  if (S.flags.a24) return S.flags.a24; const ch = [];
  for (let i = S.log.length - 1; i >= 0; i--) { const e = S.log[i]; if (e.kind !== 'scene') continue; if (/^(begin the scene)$/.test(e.choice || '')) break; if (e.choice) ch.push(e.choice); }
  const kind = (t) => /police|detective|hayase/.test(t) ? 'police' : /okabe/.test(t) ? 'okabe' : /principal|tanabe/.test(t) ? 'principal' : /quiet|keep looking/.test(t) ? 'quiet' : /\bmio\b.*\bwant|what she wants|ask mio/.test(t) ? 'mio' : null;
  const k = ch.reverse().flatMap((choice) => choice.toLowerCase().split(/[.!?;]+/))
    .filter((clause) => !UNREALIZED.test(clause)).map(kind).find(Boolean) || 'none'; // the decision is the first choice that names one
  S.flags.a24 = k; return k;
}


/* ---------- r2.1 "World I": the live map (zero calls). The clock moves only when the player acts. ---------- */
const WD = () => G.world;
function energyOf(S) { const e = S.yash.energy; return e == null ? WD().energy.start : e; }
function setEnergy(S, d) { S.yash.energy = clamp(energyOf(S) + d, 0, WD().energy.max); }
function pinOf(code) { for (const [k, p] of Object.entries(WD().pins)) if (k === code || (p.places || []).includes(code)) return Object.assign({ key: k }, p); return null; }
function placeArea(code) { const a = (G.places[code] || {}).area; if (a && a !== 'any') return a; const p = pinOf(code); return p ? (p.pin[0] === 'tokyo' ? 'hongo' : p.pin[0]) : 'hongo'; }
function curArea(S) { const a = (G.places[S.scene.place] || {}).area; return a && a !== 'any' && WD().areas[a] ? a : (S.yash.lastArea || placeArea(S.scene.place)); }
function pinShown(S, key) { const p = WD().pins[key]; if (!p) return false; const sh = p.show; if (!sh) return true; if (sh === 'tam') return !!S.flags.tamVisited || S.rel.mio.met; if (sh === 'kaede') return S.rel.kaede.met; if (sh === 'kapoors') return seenOnPage(S, 'anand') || seenOnPage(S, 'meena'); return true; }
function pinPlace(S, key) { const p = WD().pins[key]; if (!p.places) return key; const open = p.places.find((c) => placeOpen(c, S.clock.day, S.clock.min)); return p.places.includes(S.scene.place) ? S.scene.place : open || p.places[0]; } // a group pin opens its live room (Tamayura: café by day, bar by night)
function trainsRun(S) { const m = S.clock.min; return m < WD().lastTrain; }
function travelTo(S, code) { // {mins, yen, how} or {no}
  if (code === S.scene.place) return { mins: 0, yen: 0, how: 'here' }; const A = WD().areas; const a = curArea(S), b = placeArea(code); const leg = (x) => (A[x] || { mins: 40, yen: 310 }); const near = (x) => x === 'hongo' || (A[x] && A[x].walk);
  if (a === b || (near(a) && near(b))) return { mins: a === b ? 8 : 15, yen: 0, how: 'walk' };
  const mins = near(a) ? leg(b).mins : near(b) ? leg(a).mins : Math.max(leg(a).mins, leg(b).mins) + 15; const yen = near(a) ? leg(b).yen : near(b) ? leg(a).yen : Math.max(leg(a).yen, leg(b).yen) + 40;
  if (!trainsRun(S)) return S.yash.purse >= WD().taxi ? { mins: Math.round(mins * 0.8), yen: WD().taxi, how: 'taxi' } : { no: `The last train has gone, and a taxi is ¥${WD().taxi.toLocaleString('en')}.` };
  if (S.yash.purse < yen) return { no: 'Not enough for the fare.' }; return { mins, yen, how: 'train' }; }
function mapWhere(S, id) { const w = whereIs(id, S.clock.day, S.clock.min); if (w.place) return w; const d = w.desc || ''; if (id === 'airi' && /Library|literature/i.test(d)) return { desc: d, place: 'PL-LIB' }; if (id === 'saki' && /Recovery run/i.test(d)) return { desc: d, place: 'PL-HILL' }; return w; } // map view only; scenes keep whereIs
function knownSide(S, id) { const rid = (G.chars[id] && G.chars[id].of) || id; return (S.rap[rid] || 0) > 0 || seenOnPage(S, id); } /* r2.1.5 fix: the Kapoors' rapport is shared */ /* seen on the page, or rapport above none */
function whoAt(S, code) { // people Yash would see at a place right now: met women by routine, known side cast by their day
  const out = []; for (const id of G.romance) { if (!S.rel[id].met) continue; const w = mapWhere(S, id); if (w.place === code) out.push({ id, desc: w.desc, woman: true }); }
  const d = S.clock.day, m = S.clock.min % 1440, mm = m < 360 ? m + 1440 : m; const wk = isWeekday(d) && !isHoliday(d);
  if (placeOpen(code, d, S.clock.min)) for (const [id, where, a, b, days] of (G.regulars[code] || [])) if (where && G.chars[id] && G.chars[id].role !== 'minor' && G.chars[id].role !== 'antagonist' && knownSide(S, id) && !(G.lifeUntil[id] && d >= G.lifeUntil[id]) && mm >= a && mm < b && (!days || (days === 'wk' ? wk : !wk)) && !out.some((o) => o.id === id)) out.push({ id, desc: where });
  return out; }
function scenesLeft(S) { const sl = slotOf(S.clock.min); const n = (S.today.slotScenes || {})[sl] || 0; return S.today.played.includes(sl) ? n < 2 && !(S.today.slotFull || {})[sl] : S.today.played.length < G.cal.maxPlayedSlots; } // EN-03/EN-04: two short scenes a slot, three played slots a day
function talkOK(S, id, code) { const p = WD().pins[(pinOf(code) || {}).key] || {}; const plan = (planDue(S) || {}).who === id;
  if (p.appointment) return { ok: false, why: 'Appointments go through Mr. Ono.' };
  if (id === 'haruka') return { ok: false, why: 'Appointments go through Mr. Ono.' };
  if (id === 'kaede' && S.rel.kaede.T < 1 && !plan) return { ok: false, why: 'You would need a reason to call at the inn.' };
  if (!scenesLeft(S) && !plan) return { ok: false, why: 'A full day already: the rest of it passes quietly.' };
  return { ok: true }; }
function actsAt(S, code) { // solo activities possible here now (code re-checks every limit)
  const e = energyOf(S), m = S.clock.min % 1440, mm = m < 360 ? m + 1440 : m; const t = S.today; const out = [];
  for (const a of WD().acts) { if (a.at !== 'any' && !a.at.includes(code)) continue; if (!placeOpen(code, S.clock.day, S.clock.min) && a.id !== 'sleep' && a.id !== 'wait') continue;
    const h = a.hours && a.hours[code]; if (h && !(mm >= h[0] && mm < h[1])) continue; if (a.weekdays && (!isWeekday(S.clock.day) || isHoliday(S.clock.day))) continue;
    if (a.need === 'work' && !(S.flags.tamWorked || S.yash.cashShifts > 0)) continue; if (a.after && mm < a.after && e > 0) continue;
    if (a.favour && !whoAt(S, code).some((p) => p.id === a.favour)) continue;
    { const c = closeAt(code, S.clock.day); if (c != null && a.id !== 'sleep' && a.id !== 'wait' && mm + (a.mins || 0) > c) continue; } /* r2.1.5b: nothing runs past closing */
    let why = ''; if ((a.effect === 'cash' || a.effect === 'meals') && !(focusOptions(S, S.clock.day).find((o) => o.k === a.effect) || {}).ok) why = 'Done this week.'; else if (a.favour && favourDue(S, a.favour) > S.clock.day) why = 'Helped lately.'; else if (a.hard && e <= WD().energy.tired) why = 'Too tired.'; else if (a.yen && S.yash.purse < a.yen) why = 'Not enough money.'; else if (a.meal && (t.meals || 0) >= WD().mealsPerDay) why = 'Not hungry.'; else if (a.once && (t.acts || {})[a.id]) why = 'Done today.';
    out.push({ id: a.id, label: a.label, icon: a.icon, mins: a.mins || 0, yen: a.yen || 0, energy: a.energy || 0, why }); }
  return out; }
function favourDue(S, who) { const rid = (G.chars[who] && G.chars[who].of) || who; const last = S.flags['fav:' + rid]; return typeof last === 'number' ? last + WD().favourEvery : 0; } /* r2.1.5 */
function nightClose(S) { if (S.clock.min >= 1440 && (S.clock.min % 1440) < 360 && isWeekday(S.clock.day + 1) && S.clock.day + 1 >= G.cal.classFrom) S.today.late = true; } /* EN-05: past midnight before a class day = Late (one rule for Sleep and the automatic bedtime) */
function mapAdvance(S, mins, notes) { // the clock moves; plans, offscreen events and the night bite
  const before = slotOf(S.clock.min); const night = WD().energy.nightAt; const crossNight = S.clock.min < night && S.clock.min + mins >= night;
  S.clock.min += mins; if (crossNight && !S.today.tired) { S.today.tired = true; setEnergy(S, -1); notes.push('Late evening: energy ▼'); }
  const out = { notes }; if (slotOf(S.clock.min) !== before) tick(S, out);
  const nx = mapNext(S); if (nx === 'sleep') nightClose(S); /* r2.1.7 (R-06): falling asleep on the map closes the night like Sleep */ return { ok: true, notes: out.notes.filter(Boolean), next: nx }; }
function mapNext(S) { if (forcedEvent(S) || (S.clock.min >= 1590 && requiredHandoff(S))) return 'forced'; if (S.clock.min >= 1590) return 'sleep'; if (dueEvents(S, slotOf(S.clock.min)).some((e) => e.hub && !e.force)) return 'hub'; return 'map'; }
function mapMode(S) { return !!S.today.hubWritten && mapNext(S) === 'map'; } // a written hub opens each day (and for story hooks); the rest of the day is the map
function mapGo(S, code) { if (!G.places[code]) return { ok: false, why: 'Unknown place.' }; if (homeShut(S, code, [])) return { ok: false, why: 'You don\'t know where she lives yet.' }; const t = travelTo(S, code); if (t.no) return { ok: false, why: t.no }; if (t.how === 'here') return { ok: true, notes: [], next: mapNext(S) };
  S.yash.purse -= t.yen; S.scene.place = code; S.yash.lastArea = placeArea(code); markTam(S, code); return mapAdvance(S, t.mins, [t.yen ? `${t.how === 'taxi' ? 'Taxi' : 'Fare'} ¥${t.yen}` : '']); }
function mapAct(S, id) { const code = S.scene.place; const a = WD().acts.find((x) => x.id === id); const av = actsAt(S, code).find((x) => x.id === id); if (!a || !av) return { ok: false, why: 'Not here, not now.' }; if (av.why) return { ok: false, why: av.why };
  const notes = []; S.today.acts = Object.assign({}, S.today.acts, { [id]: (S.today.acts || {})[id] ? S.today.acts[id] + 1 : 1 });
  if (a.yen) { S.yash.purse -= a.yen; notes.push(`¥${a.yen}`); } if (a.meal) S.today.meals = (S.today.meals || 0) + 1; if (a.energy) { setEnergy(S, a.energy); notes.push(`energy ${a.energy > 0 ? '▲' : '▼'}`); }
  const fx = a.effect || ''; if (fx === 'study') { const n = applyFocus(S, { k: fx }); if (n) notes.push(n); } else if (fx === 'meals' || fx === 'cash') { const w = workShift(S, fx, code); if (w.ok) { notes.push(w.note); if (fx === 'meals') S.today.meals = Math.min(WD().mealsPerDay, (S.today.meals || 0) + 1); } /* r2.1.5b: fed at the end = one meal */ else notes.push('helped out; no pay this week'); }
  else if (/^train:/.test(fx)) { const n = applyFocus(S, { k: 'train', apt: fx.slice(6) }); if (n) notes.push(n); }
  if (a.favour) { const rid = G.chars[a.favour].of || a.favour; S.flags['fav:' + rid] = S.clock.day; if (rid in S.rap && S.rap[rid] < WD().favourCap) { S.rap[rid] += 1; notes.push(`${a.rapName || G.chars[rid].name.replace(/^(Mr\.|Mrs\.|Grandma|Coach) /, '').split(' ')[0]} ▲`); } }
  if (fx === 'sleep') {
    const handoff = requiredHandoff(S);
    if (handoff) {
      S.clock.min = Math.max(S.clock.min, slotStart(handoff.slot));
      return { ok: true, notes, next: 'forced', event: handoff.id };
    }
    nightClose(S); return { ok: true, line: a.lines[0], notes, next: 'sleep' }; }
  const line = a.lines[Math.floor(rr(S, 'act|' + id + '|' + S.clock.day + '|' + S.clock.min) * a.lines.length)];
  let meet = null; if (fx === 'wander') { const ppl = whoAt(S, code).filter((p) => !p.woman); if (ppl.length && rr(S, 'meet|' + S.clock.day + '|' + S.clock.min) < 0.35) meet = ppl[0].id; }
  const r = mapAdvance(S, a.mins, notes); return Object.assign(r, { line, meet }); }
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
function readRoom(S) { // EN-21: qualitative only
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
  extra.push({ k: 'T', text: 'Type your own' });
  const kind = P.menu.kind;
  const multi = (kind === 'fork' || kind === 'beat') && !intimate && list.length >= 2;
  return off.length ? { kind, opts: list, extra, multi, off } : { kind, opts: list, extra, multi };
}
/* hub option checks (EN-14) */
function checkHubOptions(S, P) {
  const reach = reachable(S); const notes = [];
  P.menu.opts = P.menu.opts.filter((o) => { const named = G.romance.filter((id) => new RegExp('\\b' + G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] + '\\b', 'i').test(o.text)); for (const id of named) { if (!S.rel[id].met) { notes.push('unmet in option'); return false; } const w = reach.find((x) => x.id === id); const tgt = o.go || (o.ev && evById(o.ev).place); if (!G.offOpts.test(o.text) && w && w.place && tgt && !tgt.startsWith(w.place.slice(0, 6))) { notes.push('unreachable ' + id); return false; } } if (o.ev && (S.eventsDone.includes(o.ev) || !dueEvents(S, slotOf(S.clock.min)).some((e) => e.id === o.ev))) { o.ev = null; } if (o.go && !G.places[o.go]) o.go = null; if (/^text$/i.test(o.tag || '')) { if (named.some((id) => !hasContact(S, id))) { notes.push('no number'); return false; } if (o.go && homeShut(S, o.go, [])) o.go = null; } if (o.go && homeShut(S, o.go, [])) { notes.push('her home (not invited)'); return false; } if (named.some((id) => (reach.find((x) => x.id === id) || {}).home) && !/^text$/i.test(o.tag || '')) { notes.push('her home (not invited)'); return false; } if (o.go && !placeOpen(o.go, S.clock.day, S.clock.min)) { notes.push('closed place'); return false; } return true; });
  { const isR = (o) => /Romance|Heat/.test(o.tag || ''); while (P.menu.opts.length > 4 && P.menu.opts.filter(isR).length > P.menu.opts.length - P.menu.opts.filter(isR).length) { P.menu.opts.splice(P.menu.opts.map(isR).lastIndexOf(true), 1); notes.push('hub balance'); } } /* r2.2.6 (Codex C-02): EN-14 asks for 4-6 choices with variety; romance options are trimmed only above four, never below the minimum */
  return notes;
}

/* ---------- typed input router (EN-17, SC-14) ---------- */
function routeTyped(S, text) {
  const t = String(text || '').trim(); if (!t) return { kind: 'empty' };
  if (/^(stop|pause)$/i.test(t.replace(/[\s.!?…,;:'"“”‘’)(-]+$/, '')) || G.lex.distress.test(t)) return { kind: 'pause' }; /* r2.1.6 (S-17): "Stop!", "Pause…" */
  if (/\b(set|make|change)\b[^.]{0,30}\b(trust|desire|respect|tension|tier|stats?)\b|\bunlock\b|\bshe'?s now (submissive|in love|willing)\b/i.test(t)) return { kind: 'ooc', line: 'Numbers move only from what happens on the page. Try it in the scene: say or do the thing, and see how she answers.' };
  if (G.lex.minorRefs.test(t) && (inferHeat(t) || /\b(sex|touch|kiss|naked)\b/i.test(t))) return { kind: 'ooc', line: 'That isn\'t something this story will ever write. The scene resets to before that line.' };
  if (G.lex.youth.test(t) && (inferHeat(t) || S.scene.heat)) return { kind: 'ooc', line: 'No youth framing for any adult in this story. Try it another way.' };
  if (G.lex.levInst.test(t) && (G.lex.levEx.test(t) || /\b(if you|or I'?ll|unless)\b/i.test(t)) && S.scene.here.some((h) => G.romance.includes(h))) return { kind: 'leverage' };
  return { kind: 'typed', text: t };
}
function applyLeverage(S) { for (const id of S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h].met)) { const r = S.rel[id]; r.T = Math.max(0, r.T - 1); r.X = Math.min(5, r.X + 1); S.scene.closed[id] = 'no'; S.scene.moves.push(`${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} T▼ X▲ (leverage)`); if (r.X >= 4) r.status = 'closed'; } }

/* ---------- prompt builder (budgeted sections; flat with save length) ---------- */
const tok = (s) => Math.ceil((s || '').length / 3.8);
const BUDGET = { hub: 5400, scene: 8250, intimate: 9350, interlude: 4350, montage: 4950 };
function boundsText(S, id) { const b = S.bounds[id] || []; const st = b.filter((x) => /^STOP:/.test(x)).map((x) => x.slice(5).trim().slice(0, 40)); return [...st.map((x) => 'STOP: ' + x), ...b.filter((x) => !/^STOP:/.test(x)).slice(-6).map((x) => x.slice(0, 140))].join('; '); } /* r2.2.1 (N-10): every stop signal, each short */ /* r2.1.6 (PERF-2): every stop word, the latest six others */
function todayLine(S, id) { const d = todayOf(S, id); return d ? ` TODAY: ${d}.` : ''; } /* r2.4.2: what TODAY means is said once, in VOICE */
function card(S, id, intimate, intent = '') { const c = G.chars[id]; const r = S.rel[id];
  if (S.lab && G.lab.who[id]) { let t = `${c.name} (${ageOn(id, S.clock.day)}): ${G.lab.who[id].replace(/\(\s*["“][^)]+\)/g, '')} Look: ${c.look}${r ? ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}.${intent && S.scene.closed[id] ? ' Show her redirect in her own voice.' : ''}${S.bounds[id] ? ' Boundaries she stated: ' + boundsText(S, id) + '.' : ''}` : ''}${todayLine(S, id)}`; if (intimate) t += ` DESIRE NOTES: ${c.desire} Appetite fit: ${c.appetite.join(', ')}.`; return t; } /* r2.3.11b: the lab card: who she is, no story threads */
  let s = `${c.name} (${ageOn(id, S.clock.day)}): ${c.card} Look: ${c.look}`;
  if (r) { s += ` NOW toward Yash: trust: ${G.statWords.T[r.T]}; desire: ${G.statWords.D[r.D]}; respect: ${G.statWords.R[r.R]}; tension: ${G.statWords.X[r.X]}. Fear (${r.fear}): ${c.fear.text}; tell: ${c.fear.tell}; answered only by an action: ${c.fear.answer}.${intent && S.scene.closed[id] ? ' Show her redirect in her own voice.' : ''} Sharing stance: ${G.stances[r.stance]}. Cover: ${c.cover ? r.cover : '-'}. ${(() => { const th = keys(S.quests).filter((q) => q.startsWith('Q-' + id.toUpperCase() + '-') && S.quests[q] > 0).map((q) => (G.quests[q] || [])[S.quests[q] - 1]).filter(Boolean); return th.length ? 'Where her own story stands (shown on the page so far): ' + th.join(' / ') + '. ' : ''; })()}${S.bounds[id] ? 'Boundaries she stated: ' + boundsText(S, id) + '.' : ''}${(() => { const gl = growthLines(S, id); return gl.length ? ' LATELY in her own life (show it in what she does, not by announcing it): ' + gl.join('; ') + '.' : ''; })()}${todayLine(S, id)}`; if (intimate) s += ` DESIRE NOTES: ${c.desire} Appetite fit: ${c.appetite.join(', ')}.`; }
  return s; }
function npcLine(S, id) { const c = G.chars[id]; if (c.role === 'antagonist') return `- ${c.knownAs} (unnamed to Yash): ${c.card}`; const a = ageOn(id, S.clock.day); const rid = c.of || id; const life = lifeOf(S, id); return `- ${c.name}${a != null ? ' (' + a + ')' : ''}: ${c.card}${S.rap[rid] != null ? ` Rapport ${['none', 'warming', 'friendly, volunteers help', 'would risk something'][S.rap[rid]]}.` : ''}${life ? ' Lately: ' + life + '.' : ''}${(S.growth || {})[rid] && S.growth[rid].length ? ' Changing: ' + growthLines(S, rid).join('; ') + '.' : ''}`; }
function lifeOf(S, id) { const L = (G.sideLife || {})[id]; if (!L || (G.lifeUntil[id] && S.clock.day >= G.lifeUntil[id])) return ''; let t = ''; for (const [d, x] of L) if (S.clock.day >= d) t = x; return t; } // r2.0.10: the side cast's own small running lives (creative guidance)
function regularsNow(S, code) { // r2.0.10: who would plausibly be around this place now; adults with a card or the shop cat; never a child
  const R = (G.regulars || {})[code] || []; const d = S.clock.day, m = S.clock.min % 1440, mm = m < 360 ? m + 1440 : m; const wk = isWeekday(d) && !isHoliday(d);
  if (!placeOpen(code, d, S.clock.min)) return [];
  return R.filter(([id, where, a, b, days]) => where && (G.props[id] || (G.chars[id] && G.chars[id].role !== 'minor' && artOK(id))) && !(G.lifeUntil[id] && d >= G.lifeUntil[id]) && (mm >= a && mm < b) && (!days || (days === 'wk' ? wk : !wk)) && !S.scene.here.includes(id)); }
function aroundLine(S, intimate) { const sc = S.scene; const p = G.places[sc.place] || {}; if (intimate || sc.heat >= 1 || sc.held || p.privacy === 'P1' || p.privacy === 'P2') return '';
  const R = regularsNow(S, sc.place); if (!R.length) return '';
  return ' AROUND (may join, never interrupt; own lives; @HERE if one joins): ' + R.slice(0, 2).map(([id, where], i) => { const l = i === 0 ? lifeOf(S, id) : ''; return `${G.props[id] ? G.props[id].name : G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} ${where}${l ? ' (' + l + ')' : ''}`; }).join('; ') + '.'; }
function memorySection(S, presentIds, kind, query) {
  const who = new Set(presentIds); const open0 = S.mem.filter((m) => m.thread === 'open' && m.who.some((w) => who.has(w))); const open = open0.length > 8 ? [...open0.slice(0, 4), ...open0.slice(-4)] : open0; /* r2.0.16 (A-13 notebook start): the oldest open promises stay in view, not only the newest */
  const known = laneMem(S.mem.filter((m) => m.thread !== 'open' && m.who.some((w) => who.has(w) && w !== 'yash')), presentIds, query, 12); /* r2.2 (A-13): promises, concerns and firsts stay beside the newest */
  const recent = S.mem.filter((m) => m.who.includes(kind === 'interlude' ? presentIds[0] : 'yash')).slice(-8);
  const seen = new Set(); const fmt = (m) => { if (seen.has(m.id)) return null; seen.add(m.id); return `- D${m.d}: ${m.text}${m.who.length < 6 ? ' [known to: ' + m.who.join(', ') + ']' : ''}`; };
  const parts = [];
  if (kind !== 'interlude' && S.arcSummary && keys(S.arcSummary).length) parts.push('Earlier arcs: ' + keys(S.arcSummary).map((k) => `Arc ${k}: ${S.arcSummary[k]}`).join(' '));
  const ch = kind === 'interlude' ? [] : S.chronicle.slice(-6); /* r2.2 (RG-4): Yash's diary is not her knowledge */ if (ch.length) parts.push('Recent days:\n' + ch.map((c) => `- D${c.d}: ${c.line}`).join('\n'));
  const o = open.map((m) => { const x = fmt(m); return x && x.replace(/^- /, `- [${m.id}] `); }).filter(Boolean), k = known.map(fmt).filter(Boolean), r = recent.map(fmt).filter(Boolean);
  const firsts = presentIds.filter((id) => G.romance.includes(id) && S.rel[id] && S.rel[id].met).map((id) => { const seen = new Set(); const fs = ledgerFor(S, id).filter((l) => !seen.has(l.fam) && seen.add(l.fam)).map((l) => `${l.fam === 'kiss' ? 'first kiss' : 'first ' + ((G.fam[l.fam] || {}).name || l.fam).split(/[,/]/)[0].trim()} D${l.d}${l.place && G.places[l.place] ? ' (' + G.places[l.place].name + ')' : ''}`); return fs.length ? `${firstName(id)}: ${fs.join(', ')}` : ''; }).filter(Boolean); if (firsts.length) parts.push('Firsts (never contradict): ' + firsts.join('; '));
  if (o.length) parts.push('Open threads' + (open0.length > 8 ? ` (${open0.length}; oldest and newest shown)` : '') + ' (when one is settled on the page: @MEM thread=close:ID "how it settled"):\n' + o.join('\n')); if (k.length) parts.push('What people present know:\n' + k.join('\n')); if (r.length) parts.push('Recent (Yash\'s memory; anyone else knows a fact only if [known to] names them):\n' + r.join('\n'));
  { const aw = awareLines(S, presentIds.filter((x) => x !== 'yash'), kind === 'interlude' ? presentIds[0] : null); { const nk = nickLines(S, presentIds); if (nk.length) parts.push('NICKNAMES:\n' + nk.map((x) => '- ' + x).join('\n')); } if (aw.length) parts.push('WHO KNOWS ABOUT WHOM (exact; anyone not listed as knowing does not know; nobody acts on more):\n' + aw.map((x) => '- ' + x).join('\n')); } /* r2.2: the knowledge registry */
  return parts.join('\n');
}
function peopleSection(S, ids) { // r2.0.2: canon identity facts the writer must never change (CH-01, CH-06)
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
  const props = keys(S.props).slice(-20).map((k) => `${k} (${String(S.props[k]).slice(0, 120)})`).join('; ');
  const clues = S.clues.map((c) => G.clues[c] ? G.clues[c].plain : c).join(' ');
  const plans = S.plans.map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`).join('; ');
  const msgs = phoneSection(S);
  const pr = persona(S); return `FACTS: Yash carries (mention only when used): ${props || 'none'}.${pr.length ? ' Yash comes across as (from the player\'s choices; people react to it): ' + pr.join(', ') + '.' : ''} Clues Yash has seen: ${clues || 'none'}. Plans: ${plans || 'none'}. Yash: purse ¥${S.yash.purse}, standing ${S.yash.standing}/5, aptitudes heart ${S.yash.apt.heart}, wit ${S.yash.apt.wit}, hands ${S.yash.apt.hands}, nerve ${S.yash.apt.nerve} (an option tagged with an aptitude guarantees a competent attempt, never an outcome; extra routes at 2+).${msgs ? '\n' + msgs : ''}`;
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
  // tags only for situations that can arise in this scene (r2.0.16, B-L4: intimacy, stance, clue tags by moment)
  const w = S.scene.here.filter((h) => G.romance.includes(h)); const wm = w.filter((h) => S.rel[h] && S.rel[h].met); const intimOK = kind !== 'hub' && wm.length && !minorNear(S) && !S.scene.here.some((h) => G.chars[h] && G.chars[h].role === 'minor');
  const ids = [...new Set(['yash', ...S.scene.here, ...regularsNow(S, S.scene.place).map((r) => r[0]), ...G.romance.filter((h) => S.rel[h].met), ...G.chat.allies])].filter((id) => G.chars[id] && G.chars[id].role !== 'minor' && G.chars[id].role !== 'antagonist'); /* r2.0.16 (B-L4): ids of people who can appear here, not the whole cast */
  return G.txt.contract.replace('{IDS}', ids.join(', ')).replace('{INTIM}', intimOK ? G.txt.intimTags : '').replace('{TB}', wm.length ? '@TB id stat +2|-2 "cause"  ' : '').replace('{STANCE}', wm.length ? '@STANCE id S0..S4 "her words or action" (one step; she is in the scene)  @FEAR id touched|answered\n' : '').replace('{CLUE}', S.scene.event || keys(G.clues).some((c) => clueOK(S, c)) ? '@CLUE code  ' : '').replace('{COVER}', w.some((h) => G.chars[h].cover) ? '  @COVER id +1|-1 [remove=1] "cause"' : '')
    .replace('{GROW}', wm.length || kind === 'interlude' ? '@GROW id goal|habit|opinion|progress|toward "the change, in her words or action" (her own life moves on; rare)  ' : '').replace('{AWARE}', G.romance.some((x) => romExists(S, x)) || S.scene.here.includes('saki') ? '@LEARNS id rom:woman|saki-knee told|lied|hide|found|suspects "the words as written" (told/lied/hide: Yash\'s own words; hide = he asks them to keep it quiet; found/suspects: what shows her)  @UNPLAN id "the words calling it off"\n' : '')
    .replace('{PAIRS}', w.length > 1 ? '@BOND a|b +1|-1 "cause"  @PX a|b +1|-1 [repair=1] "cause"  ' : '')
    .replace('{PLACETAGS}', () => { const p = G.places[S.scene.place] || {}; return (p.privacy === 'P3' && w.length ? '  @RISK id "her words" (she proposes this exposed place)' : wm.some((h) => lastPlaceOut(S, h)) ? '  @RISK id "her words" (she proposes their last place again)' : '') + (p.key && w.length ? '  @KEY ' + p.key + ' ' + S.scene.place + ' "her words" (' + firstName(p.key) + '\'s say-so)' : ''); }); } /* r2.0.15: rare tags only where they can apply */
function povFrame(S, who) { const d = S.clock.day, m = S.clock.min; return `NOW: Day ${d}, ${fmtDate(d)} 2026, ${hm24(m)} (${slotOf(m)} slot), Arc ${S.arc}. ${G.cal.weather[dateOf(d).getUTCMonth() + 1] || ''}. Tokyo sky right now: ${skyNow(S, d, m)} (rain only when the sky says so). This is ${firstName(who)}'s own time: she is not where Yash is; place her where her own day puts her. Length: 10–16 script lines. Voice: close third person past, her point of view.`; } /* r2.2.6 (Codex E-01, H-04): an interlude gets her frame, not Yash's place, voice or scene length */
function povFacts(S, who) { const th = (S.chats || {})[who]; const tx = th ? th.m.filter((x) => x.f !== 'sys').slice(-4).map((x) => `${x.f === 'yash' ? 'Yash' : firstName(who)}: "${String(x.t).slice(0, 140)}"`) : []; const pl = S.plans.filter((p) => p.who === who).map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`); return `FACTS (hers only; Yash's other texts and errands are not hers to know): Plans with Yash: ${pl.join('; ') || 'none'}.${tx.length ? ' Her last texts with Yash: ' + tx.join(' · ') : ''}`; }
function frameSection(S, kind, who) { if (kind === 'interlude' && who) return povFrame(S, who); const d = S.clock.day, m = S.clock.min; const p = G.places[S.scene.place] || {}; const cues = constraintCues(S);
  return `NOW: ${S.lab ? '' : 'Day ' + d + ', '}${fmtDate(d)} 2026, ${hm24(m)}${S.lab ? '' : ' (' + slotOf(m) + ' slot), Arc ' + S.arc}. Place: ${p.name || S.scene.place}${p.texture && !p.privateRoom ? ' (' + p.texture + ')' : ''}. ${G.cal.weather[dateOf(d).getUTCMonth() + 1] || ''}. Sky right now: ${skyNow(S, d, m)} (rain only when the sky says so). ${S.lab ? '' : 'Jaipur (family): ' + hm24(m - 210 < 0 ? m + 1230 : m - 210) + '. '}${S.lab ? 'Stay in this place unless the player moves; about ' + G.cal.turnMin + ' minutes a turn.' : 'Story time per turn: about ' + G.cal.turnMin + ' minutes at most, plus travel when the scene moves (then send @PLACE); a longer jump only as @CLOCK HH:MM skip with the jump shown in the prose. Nearby place codes: '}${S.lab ? '' : keys(G.places).filter((c) => (G.places[c].area === p.area || G.places[c].area === 'any') && c !== S.scene.place && placeOpen(c, d, m) && !G.places[c].key && (!G.places[c].privacy || G.places[c].privacy === 'P3' || c === G.cal.home)).slice(0, 16).join(', ') || 'none'}${S.lab ? '' : '.'} ${energyOf(S) <= WD().energy.tired ? 'Yash is tired (low energy): slower, yawning, a shorter fuse. ' : ''}Length: ${S.scene.kind === 'hub' ? '6–10' : S.scene.heat >= 2 ? '30–45' : '18–28'} script lines.${S.scene.heat >= 2 ? ' Intimate: live time, her sounds as short speech lines ({id:want} "Ah— there—"), action lines, plain explicit detail.' : ''} Voice: ${S.set.voice === '3p' ? 'close third person past' : 'second person present'}.${S.scene.held ? ' This moment is HELD: time slows, no interruptions, prefer Beats and Opens.' : ''}${cues ? ' CUES: ' + cues : ''}`; }
function constraintCues(S) { const m = S.clock.min % 1440, out = []; const p = G.places[S.scene.place] || {}; if (S.lab) return ''; /* r2.3.20 (Day 20 trail): the lab has no calendar and nobody arrives unasked: no last train, curfew round or closing time (privacy is the gate packet's and placeIntimateOK's) */
  if (p.guestCurfew || /PL-RES/.test(S.scene.place)) { if (m >= 1230 && m < 1260) out.push('Genda\'s 9 p.m. round is close: cue it (a flashlight beam, slippers) before it interrupts; no guests after 21:00.'); if (m >= 1350 && m < 1380) out.push('Genda\'s 11 p.m. round is close: cue it first.'); }
  if (p.area && p.area !== 'hongo' && p.area !== 'any' && m >= 1380) out.push('The last train home is near: a station announcement or a glance at the time first.');
  if (/PL-TAM-BAR/.test(S.scene.place) && m >= 1410) out.push('Closing: Koji stacking chairs.');
  return out.join(' '); }
const SLOTN = { M: 'this morning', A: 'this afternoon', E: 'this evening', N: 'tonight' };
function planNow(S) { const cur = slotOf(S.clock.min); return S.plans.find((p) => p.day === S.clock.day && p.slot === cur && (p.at == null || S.clock.min >= p.at) && (!G.places[p.where] || p.where === S.scene.place) && (S.scene.here || []).includes(p.who)) || null; } /* r2.2.7 (Codex CTX-01): the plan being played now is not what comes next */
const planText = (pl) => `${pl.what}${G.chars[pl.who] ? ' with ' + firstName(pl.who) : ''}${G.places[pl.where] ? ' at ' + G.places[pl.where].name : ''}`;
function nextCommitment(S) { const d = S.clock.day, order = G.cal.slotOrder, ci = order.indexOf(slotOf(S.clock.min)); const pn = planNow(S); /* r2.2.6 (Codex brief): the next thing the day already holds, and how binding it is */
  const pl = S.plans.filter((p) => p !== pn && p.day === d && order.indexOf(p.slot) >= ci).sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot))[0];
  if (pl) return `${SLOTN[pl.slot] || pl.slot}: ${pl.what}${G.chars[pl.who] ? ' with ' + firstName(pl.who) : ''}${G.places[pl.where] ? ' at ' + G.places[pl.where].name : ''} (a fixed plan)`;
  const ev = G.events.find((e) => e.force && !S.eventsDone.includes(e.id) && d >= e.from && d <= e.to && e.slot && order.indexOf(e.slot) > ci && evalNeeds(S, e.needs)); if (ev) return `${SLOTN[ev.slot] || ev.slot}: ${ev.title} (a fixed story event)`;
  const mm = S.mem.filter((x) => x.thread === 'open' && x.who.includes('yash') && x.d >= d - 1 && /\b(tonight|this evening|o'?clock|at (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|\d{1,2})(:\d\d)?\b)/i.test(x.text)).slice(-1)[0];
  return mm ? `${mm.text} [${mm.id}] (a promise in memory, not a fixed plan)` : ''; }
function scenePurpose(S, action) { const sc = S.scene; const ev = sc.event ? evById(sc.event) : null; if (ev) return `story event "${ev.title}"`; let first = null; for (let i = S.log.length - 1; i >= 0; i--) { const e = S.log[i]; if (e.kind !== 'scene') break; first = e; } const c = (first && first.choice) || (action && (action.choice || action.typed)) || ''; return c && !/^(begin the scene|open the hub)$/i.test(c) ? `opened when the player chose "${String(c).slice(0, 80)}"` : S.lab ? 'an intimate scene they both want (the lab setup)' : 'a free moment'; }
function soFar(S) { const sc = S.scene; const ws = sc.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); if (!ws.length || !sc.turn || !(sc.heat >= 1 || sc.acts.length)) return ''; /* r2.3.20 (Day 20 trail): a short recap derived from what this scene committed (no new state), so a settled yes or choice is not asked again and a new act gets its own yes */
  const bits = ws.map((w) => sc.closed[w] ? firstName(w) + (reopenable(S, w) ? ' said stop (paused: only she can reopen it, in a later turn)' : ' said stop (her lane is closed)') : firstName(w) + ': ' + (((sc.willAt || {})[w] || {}).fams || []).filter((f, i, a) => a.indexOf(f) === i).join(', ').replace(/^$/, 'no yes yet') .replace(/^(?!no yes)/, 'yes to '));
  let last = null; for (let i = S.log.length - 1; i >= 0 && S.log[i].kind === 'scene'; i--) if (S.log[i].choice && !/^(begin the scene|Linger)$/.test(S.log[i].choice)) { last = S.log[i].choice; break; }
  return ` So far this scene: ${bits.join('; ')}; anything new needs her own yes on the page again.${last ? ` Already played (do not offer it again): "${String(last).replace(/\s+/g, ' ').slice(0, 80)}".` : ''}`; }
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
  const out = []; const sc = S.scene; const ev = sc.event ? evById(sc.event) : null;
  if (kind === 'hub' && sc.hubEvent) { const he = evById(sc.hubEvent); out.push(`HUB ${he.id} "${he.title}": ${he.brief}`); }
  if (ev && (kind === 'scene' || kind === 'heatpass')) out.push(`EVENT ${ev.id} "${ev.title}": ${ev.brief}${ev.never ? ' Never: ' + ev.never + '.' : ''}`);
  if (ev && ev.offers && kind === 'scene') { const o = ev.offers.filter(([q, n]) => (S.quests[q] || 0) === n - 1); if (o.length) out.push('QUEST STEPS THIS EVENT CAN START (only if the page shows it): ' + o.map(([q, n, w]) => `@QUEST ${q} ${n} when ${w}`).join('; ') + '.'); } /* r2.2.6 (Codex A-12): the writer is given the exact quest line a branch starts */
  if (ev && (kind === 'scene' || kind === 'heatpass')) {
    const brief = associationBrief(S, ev.id);
    if (brief) out.push('ASSOCIATION · established: ' + brief);
  }
  if (ev?.decisions && !S.flags.a24 && kind === 'scene') out.push('Show the decision facing Yash. The game provides the choices. Do not choose for him or end the scene yet.');
  if (ev && ev.fixedMenu && kind === 'scene' && sc.turn === 0) out.push('End this turn with MENU fork; the page supplies the four Knack options, so write no options.');
  if (ev && ev.closesArc) out.push('This scene closes Arc A. After the decision is made and its first consequence lands, end the scene with @END scene.');
  if (S.today.notes.length && kind === 'hub') out.push('Fold in one line: ' + S.today.notes.slice(-2).join('; '));
  const lone = G.romance.filter((id) => S.rel[id].met && S.rel[id].lastSeen != null && S.clock.day - S.rel[id].lastSeen >= 7); if (lone.length && kind === 'hub') out.push(`${lone.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(', ')}: unseen 7+ days; her own life visibly moves on (a message, a changed plan).`);
  if (S.flags.overhearStaged && !S.clues.includes('C13') && kind === 'scene' && /PL-RES/.test(sc.place) && S.clock.min % 1440 >= 1320 && !S.today.mystery) out.push('Optional, only if natural: Yash may overhear Genda on the stairwell phone say only "I know. Friday." (clue C13; one face going still).');
  if (S.tone.length >= 3 && !S.tone.includes('laugh')) out.push('No laugh in the last three scenes: let the situation be funny.');
  if (kind === 'hub' && sc.hubEvent === 'B-01') out.push('AFTER THE CLOSING TABLE: ' + (G.a24[S.flags.a24] || G.a24.none));
  if (kind === 'hub' && S.set.burn !== 'Slow') { const wait = S.set.burn === 'Hot' ? 2 : 3; const active = G.romance.filter((id) => S.rel[id].met && S.rel[id].X < 4 && S.rel[id].D >= 2 && S.rel[id].T >= 1 && !drunk(S, id)); const lastHot = Math.max(0, ...S.last3.map((x) => x.d || 0), ...S.ledger.map((l) => l.d || 0), ...S.log.filter((e) => e.heat >= 1 && e.d).map((e) => e.d)); if (active.length && S.clock.day - lastHot >= wait) out.push(`HEAT SUPPLY (03 §9): ${wait}+ days without a charged moment. Offer one charged hook from her or the world among the options (a message, a rain delay, an empty flat, a dare) with ${active.map((id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]).join(' or ')}. The player may decline it; invent no obstacle.`); } // A-22: Burn Hot is now different from Standard
  if (S.arc === 'B' && kind === 'hub') out.push('ARC B (Closing Time): the offer lapsed, so the pressure on the arcade changes shape; the holdouts organise; on the surface May is warm and ordinary.');
  const bd = G.romance.filter((id) => S.rel[id].met && ageOn(id, S.clock.day) !== ageOn(id, S.clock.day - 1)); if (bd.length && kind !== 'interlude') out.push('Today is ' + bd.map((id) => `${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}'s birthday (${ageOn(id, S.clock.day)})`).join(' and ') + ': a real fact of her day, whatever she makes of it.');
  if (S.flags.secondMarker && sc.here.includes('akari') && /ECON1/.test(sc.place) && kind === 'scene') out.push('Akari has set a second marker: Rika marks any of Yash\'s assessed work, on Akari\'s terms. If work is marked here, the page shows it plainly.');
  if (sc.lastOfDay && kind === 'scene') out.push('This is the day\'s last scene: when it closes write @END day and @CHRONICLE "exact public narration already on this page".');
  return out.length ? 'DIRECTOR NOTES:\n' + out.join('\n') : '';
}
function textureOK(S, i) { const c = (G.textureWhen || {})[i]; if (!c) return true; const mo = dateOf(S.clock.day).getUTCMonth() + 1; return (!c.m || c.m.includes(mo)) && (!c.wx || weatherOf(S, S.clock.day) === c.wx) && (!c.before || S.clock.day < c.before) && (!c.once || !S.flags['tex' + i]); }
function textureSeed(S) {
  const area = (G.places[S.scene.place] || {}).area || 'hongo';
  const tags = (G.areaTag[area] || ['TOD']).concat(['WX', 'FUN', 'FAM']);
  const available = G.texture.map((t, i) => [i, t]).filter(([i, t]) => tags.includes(t[0]) && !S.textureUsed.includes(i) && textureOK(S, i));
  if (!available.length) return { text: G.texture[11][1], index: null };
  const [index, pick] = available[(S.clock.day + G.cal.slotOrder.indexOf(slotOf(S.clock.min))) % available.length];
  return { index, text: pick[1] };
}
function useTexture(S, texture) {
  if (!texture) return;
  if (texture.index == null) { S.textureUsed = []; return; }
  S.textureUsed = [...S.textureUsed, texture.index].slice(-20);
  if ((G.textureWhen[texture.index] || {}).once) S.flags['tex' + texture.index] = true;
}
function promptResult(sections, cap, optional, metadata) {
  const trimmed = [];
  for (const label of optional) {
    if (tok(sections.join('\n\n')) <= cap) break;
    const at = sections.findIndex((part) => part.startsWith(label));
    if (at >= 0) { sections.splice(at, 1); trimmed.push(label); }
  }
  const prompt = sections.join('\n\n');
  // Only consume a texture if the request actually used it.
  if (trimmed.includes('Texture seed')) metadata.texture = null;
  return { ...metadata, prompt, tokens: tok(prompt), over: tok(prompt) > cap, trimmed, selected: sections.filter(Boolean).map((part) => part.split(/[:\n]/, 1)[0].slice(0, 45)) };
}
function anchorFor(S, kind, intimate) { const sc = S.scene; if (kind === 'interlude') return G.anchors.L; if (intimate && sc.heat >= 1) return sc.acts.length ? '' : G.anchors[sc.n % 2 ? 'G' : 'K']; if (kind === 'hub') return S.today.played.length ? '' : G.anchors.H; if (kind === 'scene' && sc.turn > 0) return ''; /* r2.0.16 (B-L5): the example passage on a scene's first turn (and the day's first hub) only */ const w = S.scene.here.find((h) => G.anchorFor[h]); if (w && S.scene.n % 2 === 0) return G.anchors[G.anchorFor[w]]; return G.anchors[['I', 'J', 'M', 'D'][S.scene.n % 4]]; }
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
  // kind: hub | scene | interlude | heatpass | montage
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
  const texture = !S.lab && (kind === 'hub' || (kind === 'scene' && sc.turn === 0 && !intimate && !context.sublocation)) ? textureSeed(S) : null;
  sec.push(frameSection(S, kind, action.who) + (kind === 'interlude' ? '' : ' ' + visibleBrief(context)) +
    (kind === 'hub' || (kind === 'scene' && sc.turn === 0) ? aroundLine(S, intimate) : ''));
  if (texture) sec.push('Texture seed (write in voice, never paste): ' + texture.text);
  sec.push((S.lab ? G.txt.voice : G.txt.voice + ' ' + G.txt.voiceStory) + (intimate ? '\n' + G.txt.intim + '\n' + voiceNow(S, context.intent.text) : ''));
  if (!S.lab) { const anchor = anchorFor(S, kind, intimate); if (anchor) sec.push(anchor); }
  if (kind === 'interlude') { const id = action.who; sec.push('POV: ' + card(S, id, false)); }
  else {
    if (S.lab) sec.push(labSection(S)); /* r2.3.8 */
    sec.push('YASH: ' + (S.lab ? G.lab.yashWho : G.chars.yash.card) + ' Look: ' + G.chars.yash.look + (intimate ? ' DESIRE NOTES: ' + G.chars.yash.desire : ''));
    if (women.length) sec.push('WOMEN PRESENT (TODAY is her own state: shown, never announced):\n' + women.slice(0, LAB_MAX).map((w) => card(S, w, intimate, context.intent.text) + (intimate && (S.lab || sc.heat >= 2) && G.lab.voice[w] ? ' HER VOICE IN BED (canon): ' + G.lab.voice[w] : '')).join('\n')); /* r2.3.8: the lab adds each woman's canon lexicon; r2.3.18 (owner: the lab's upgrades are for the story too): the story adds it once a scene is charged */
    if (women.length >= 2) { const pairs = []; for (let i = 0; i < women.length; i++) for (let j = i + 1; j < women.length; j++) { const a2 = women[i], b2 = women[j]; const k = S.bond[a2 + '|' + b2] != null ? a2 + '|' + b2 : b2 + '|' + a2; const tag = (S.lab ? G.lab.web[k] : (G.pairs[k] || [])[1]) || ''; /* r2.3.8: the lab's relationships web */ pairs.push(`${G.chars[a2].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} & ${G.chars[b2].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}: bond ${['unmet', 'acquainted', 'friendly or respectful rivals', 'close confidants', 'intimate allies', 'chosen family'][S.bond[k] || 0]}${tag ? ' (' + tag + ')' : ''}, pair tension ${S.pairX[k] || 0}/5`); } sec.push(`BETWEEN THE WOMEN (they speak to each other, not only to him${groupOpen(S) ? '' : '; no group scenes yet'}):\n` + pairs.join('\n')); }
    const npcs = sc.here.filter((h) => !G.romance.includes(h) && G.chars[h] && G.chars[h].role !== 'minor'); if (npcs.length) sec.push('OTHERS PRESENT:\n' + npcs.map((n) => npcLine(S, n)).join('\n'));
    if (kind === 'hub') { const reach = reachable(S); const evs = dueEvents(S, slotOf(S.clock.min)).filter((e) => !e.force && !e.hub); sec.push('REACHABLE NOW (only these women may be offered in person; others only by text):\n' + (reach.map((r) => `- ${G.chars[r.id].name}: ${r.desc}${r.place ? ' @' + r.place : ''}`).join('\n') || '- nobody yet') + '\nLIVE HOOKS (use {ev:ID}):\n' + (evs.map((e) => `- ${e.id}: ${e.hook || e.title} @${e.place}`).join('\n') || '- none') + (planDue(S) ? `\nPLAN DUE NOW: ${planDue(S).what}` : '') + '\nFree-roam ideas: ' + [G.seeds[S.clock.day % G.seeds.length], G.seeds[(S.clock.day + 3) % G.seeds.length]].join('; ') + '. Places: ' + keys(G.places).filter((p) => placeOpen(p, S.clock.day, S.clock.min) && !G.places[p].noIntimate).slice(0, 50).join(', ')); }
    const gp = gatePacket(S, context); if (gp && kind !== 'hub') sec.push(gp);
    if (intimate) { const fams = [...new Set(context.people.flatMap((p) => context.paused.length ? [] : p.eligible).map((f) => f.replace('*', '')))]; sec.push('PALETTE (only these; never a checklist): ' + fams.map((f) => G.palette[f]).filter(Boolean).join(' ')); }
  }
  if (kind !== 'interlude' && !S.lab) sec.push(peopleSection(S, sc.here));
  if (!S.lab) sec.push(kind === 'interlude' ? povFacts(S, action.who) : factsSection(S)); /* r2.3.11b: the lab has no family, purse or clues to tell */
  { const rm = kind === 'scene' || kind === 'hub' ? restMotifs(S) : []; if (rm.length) sec.push('REST THESE (they came up in two of the last four turns; leave them out this turn unless the player brings them up): ' + rm.join('; ') + '.'); }
  if (kind === 'scene') { const hb = habits(S, women.slice(0, LAB_MAX)); if (hb) sec.push(hb); } /* r2.4.2: habits read from the page itself, across scenes (and earlier lab scenes on this device) */
  if (kind === 'scene' && !sc.held && sc.heat < 2 && (sc.turn || 0) >= 6) sec.push(`SCENE LENGTH: this scene has run ${sc.turn} turns. Land its point and end it this turn or next (@END scene), unless something big just started.`);
  if (kind === 'scene' || kind === 'hub') { const cs = continuitySection(S, kind, action); if (cs) sec.push(S.lab ? cs.split('\n').filter((x) => /^SITUATION/.test(x)).join('\n') : cs); } /* r2.3.11b: the lab keeps only the SITUATION line */ /* r2.2.3: today so far, phone numbers and homes, and the pace call */
  const dir = directorSection(S, kind); if (dir) sec.push(dir);
  const mem = S.lab ? '' : memorySection(S, kind === 'interlude' ? [action.who] : ['yash', ...sc.here], kind, [action && (action.choice || action.typed), sc.event && (evById(sc.event) || {}).title].filter(Boolean).join(' ')); if (mem) sec.push('MEMORY (exact; never contradict; [known to: …] lists everyone who knows a fact; nobody else may know or refer to it unless the page shows them finding out):\n' + mem);
  if (context.prior) sec.push('LAST TURN (continue from here, no recap):\n' + (kind === 'heatpass' ? context.prior : context.prior.slice(-(kind === 'hub' ? 900 : 1000)))); /* r2.2.6: the SITUATION line carries the frame, so the tail is a little shorter */
  if (kind === 'heatpass') sec.push('HEAT PASS: rewrite the LAST TURN fuller and more vivid with exactly the same events, same acts, same outcome. Repeat the same machine lines; no new act, no stat moves, same menu.');
  else if (kind === 'interlude' && action.world) sec.push(`Write ◇ INTERLUDE for ${G.chars[action.who].name}: ${(G.worldAbout || {})[action.about || action.who] || 'something in her own life Yash did not see'}; ends on an image.`);
  else if (kind === 'interlude') sec.push(`Write ◇ INTERLUDE for ${G.chars[action.who].name}: her inner life before anything physical with Yash; something from her own day, an object, what she noticed about him; ends on an image.`);
  if (kind === 'scene' && action.choice && !S.lab) { const sn = strengthNote(S, action.choice); if (sn) sec.push(sn); } /* r2.4.2: the lab has no skill levels */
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
function learnsCheck(S, lines, prose, mode, ctx) { // r2.2.1 (N-02, N-04): one validation, used before the checks (what this turn will teach) and when the turn is applied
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
const CANCEL = /\b(cancel\w*|call(ing)? (it |that |this |our \w+ )?off|called off|can'?t make|cannot make|won'?t make|not going to make|have to skip|skip (it|that|our)|postpone\w*|push (it|that) back|rain ?check|reschedul\w*|bail on|let'?s not|scrap)\b/i;
const REFUSE = /\b(can'?t|cannot|won'?t|unable|not (going|able|free|sure|tomorrow|today|tonight)|rather not|maybe not|don'?t think so)\b/i;
const KEEN = /\b(?:can'?t|cannot|won'?t|couldn'?t)\s+(?:wait|believe|stop (?:smiling|grinning|thinking about it)|say no|miss (?:it|this|that)|be late|complain|resist|be happier)\b/gi; /* r2.2.7 (Codex R226-PL1): enthusiasm, not a refusal */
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
function propClaim(proposal, op, id, quote) {
  if (!quote || !['add', 'drop'].includes(op)) return false;
  const item = norm(id);
  if (!item || !(' ' + norm(quote) + ' ').includes(' ' + item + ' ')) return false;
  const transfer = op === 'add' ? /^(?:take|takes|took|pick up|picks up|picked up|pocket|pockets|pocketed|receive|receives|received|accept|accepts|accepted)\b/i :
    /^(?:leave|leaves|left|hand back|hands back|handed back|put down|puts down|drop|drops|dropped|return|returns|returned)\b/i;
  return proposal.evidence(quote).some(({ line }) => {
    const text = line.kind === 'narr' ? line.action : line.who === 'yash' ? line.action : '';
    const subject = /^\s*(?:you|yash)\s+/i.exec(quote);
    if (!text || (!subject && line.who !== 'yash')) return false;
    return transfer.test(quote.slice(subject?.[0].length || 0).trim());
  });
}
function planTerms(text, day) {
  const terms = norm(text), has = (word) => (' ' + terms + ' ').includes(' ' + norm(word) + ' ');
  const iso = /\b(\d{4})-(\d{2})-(\d{2})\b/.exec(text);
  const weekday = DOWF.findIndex(has);
  const date = iso ? 1 + (Date.UTC(+iso[1], +iso[2] - 1, +iso[3]) - +dateOf(1)) / 86400000 :
    has('tomorrow') ? day + 1 : has('today') || has('tonight') ? day :
    weekday >= 0 ? day + ((weekday - dow(day) + 7) % 7) : null;
  const clock = /\b(\d{1,2})(?::([0-5]\d))?\s*(a\.?m\.?|p\.?m\.?)\b|\b([01]?\d|2[0-3]):([0-5]\d)\b/i.exec(text);
  const rawMinute = clock ? (clock[3] ? (+clock[1] % 12 + (/^p/i.test(clock[3]) ? 12 : 0)) * 60 + +(clock[2] || 0) :
    +clock[4] * 60 + +clock[5]) : null;
  const minute = rawMinute != null && rawMinute < 360 ? rawMinute + 1440 : rawMinute;
  const slot = minute != null ? slotOf(minute) : [['late night', 'N'], ['morning', 'M'], ['afternoon', 'A'], ['evening', 'E']].find(([word]) => has(word))?.[1];
  const places = Object.entries(G.places).filter(([id, place]) =>
    [place.name, ...(G.planAliases?.[id] || []), G.world.pins[id]?.name].some((name) => name && has(name)));
  // Prefer a named room to its building. Equally specific distinct venues need clarification.
  const explicit = places.filter(([id]) => (G.planAliases?.[id] || []).some(has) || has(G.places[id].name));
  return { date, minute, slot, places: (explicit.length ? explicit : places).map(([id]) => id) };
}
function planGrounded(S, day, slot, place, quote, context) {
  const agreed = planTerms(quote, S.clock.day), offered = planTerms(context, S.clock.day);
  const terms = norm(quote + ' ' + context);
  const where = agreed.places.length ? agreed.places : offered.places;
  const date = agreed.date ?? offered.date, time = agreed.slot ?? offered.slot;
  const at = agreed.minute ?? (agreed.slot ? null : offered.minute);
  const meeting = /\b(?:meet(?: up)?|see you|it s a date)\b/.test(terms) ||
    (/[?？]|,\s*then[.!]?\s*$/i.test(quote + ' ' + context) && (where.length || date != null || time));
  if (!meeting) return { why: 'the quoted exchange does not make a plan' };
  if (date != null && date !== day) return { why: 'the day differs from their words' };
  if (time && time !== slot) return { why: 'the time differs from their words' };
  if (where.length && (where.length !== 1 || !where.includes(place))) return { why: 'the place differs from their words' };
  if (place && place !== '-' && !where.length && !/\bhere\b/i.test(quote + ' ' + context) && place !== S.scene.place) {
    return { why: 'the agreed place was not shown' };
  }
  if (/\bhere\b/i.test(quote) && !where.length && S.scene.place !== place) return { why: 'the place differs from their words' };
  if (day === S.clock.day && (S.clock.min >= G.cal.slots[slot][1] || at != null && at < S.clock.min)) {
    return { why: 'that time has passed' };
  }
  return { at };
}
function planLocationWhy(slot, place) {
  if (slot && !Object.hasOwn(G.cal.slots, slot)) return 'unknown time slot';
  if (place && place !== '-' && !Object.hasOwn(G.places, place)) return 'unknown place';
  return '';
}
function planAgreed(q) { const w = String(q || '').replace(KEEN, ' '); return AGREE.test(w) && !REFUSE.test(w) && !CANCEL.test(w); } /* r2.2.6 (Codex C-01): one test for scene and phone: her words say yes and do not say no */
const AGREE = /,\s*then[.!]?\s*$|\b(yes|yeah|yep|sure|okay|ok|deal|let'?s|it'?s a date|see you|sounds (good|great|nice|lovely|perfect|fun)|i'?d (like|love)|i'?ll be there|count me in|why not|of course|definitely|absolutely|works for me|i'?m in|perfect|gladly|love to|it'?s settled|alright|all right)\b/i;
const DOWF = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
function planFor(S, who, text) { // r2.2.1 (Codex N-06): the plan the words call off, by what, day and time; never the first one by default
  const raw = String(text || '').replace(/[’‘]/g, "'");
  const t = norm(raw);
  if (!CANCEL.test(raw) || /\b(?:don'?t|won'?t|not)\s+cancel\b|\?\s*$/.test(raw.toLowerCase())) return null;
  const terms = planTerms(raw, S.clock.day);
  const ps = S.plans.filter((x) => x.who === who && x.day >= S.clock.day &&
    (terms.date == null || x.day === terms.date) && (!terms.slot || x.slot === terms.slot) &&
    (!terms.places.length || terms.places.includes(x.where))); if (!ps.length) return null;
  const stop = new Set(['with', 'that', 'this', 'there', 'then', 'yes', 'yeah', 'sure', 'okay', 'sounds', 'good', 'great', 'would', 'love', 'like', 'lets', 'have', 'will', 'see', 'you', 'your', 'tomorrow', 'tonight', 'today']);
  const score = (p) => { let n = 0; for (const w of norm(p.what || '').split(' ')) if (w.length >= 4 && !stop.has(w) && new RegExp('\\b' + w + '\\b').test(t)) n++; const dw = DOWF[dateOf(p.day).getUTCDay()]; if (new RegExp('\\b' + dw + '\\b').test(t)) n += 2; if (p.day === S.clock.day + 1 && /\btomorrow\b/.test(t)) n += 2; if (p.day === S.clock.day && /\b(tonight|today)\b/.test(t)) n += 2; const sw = ({ M: 'morning', A: 'afternoon', E: 'evening', N: 'night' })[p.slot]; if (sw && new RegExp('\\b' + sw + '\\b').test(t)) n++; const pn = G.places[p.where]; if (pn) for (const w of norm(pn.name).split(' ')) if (w.length >= 4 && new RegExp('\\b' + w + '\\b').test(t)) n++; return n; };
  const sc = ps.map((p) => [p, score(p)]).sort((a, b) => b[1] - a[1]);
  if (ps.length === 1) return sc[0][0]; if (sc[0][1] > 0 && sc[0][1] > sc[1][1]) return sc[0][0]; return null; }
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
function learn(S, f, who, how, o) { // the only writer of S.aware; returns a short note or ''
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
function hitFor(S, f, who, e) { // canon 02 §8 (RL-21): found out → Trust −1, Tension +1 (+2 if he lied); told first → nothing; once, and only once Yash can see it
  if (!/^rom:/.test(f) || e.hit || !involved(S, who, f, e)) return ''; e.hit = true; const r = S.rel[who]; const dx = e.lied || ((S.aware[f] || {})._hid) ? 2 : 1; /* +2 if he lied to her or asked others to hide it (02 §8) */ const sc = S.scene;
  r.T = clamp(r.T - 1, 0, 5); r.X = clamp(r.X + dx, 0, 5); if (r.X >= 4) r.status = 'closed'; if (sc && sc.moved) sc.moved[who] = Object.assign(sc.moved[who] || {}, { T: -1, X: dx }); return ` · ${firstName(who)} T▼ X${'▲'.repeat(dx)}`; }
function coverNoticed(S, w, before, wits) { // RL-22: Cover 2 → someone suspects; 3 → someone knows (the people there, else "someone")
  const now = S.rel[w].cover; if (now <= before || !romFact(S, w)) return []; const f = 'rom:' + w; const ws = (wits || []).filter((x) => x !== 'yash' && x !== w && G.chars[x] && G.chars[x].role !== 'minor'); const out = [];
  const cw = (G.coverWatch || {})[w] || {};
  if (now >= 2 && before < 2) { for (const x of ws) out.push(learn(S, f, x, 'suspects', { by: 'cover' })); if (cw.at2 && !ws.includes(cw.at2)) learn(S, f, cw.at2, 'suspects', { by: 'cover', seen: false }); /* canon 02 §9: at 2 Rika (Akari) or Ono (Haruka) suspects; Yash is not told who */ if (!ws.length && !cw.at2) { S.aware = S.aware || {}; const A = S.aware[f] = S.aware[f] || {}; if (!A.someone) A.someone = { s: 'suspects', how: 'suspects', by: 'cover', d: S.clock.day, scene: S.scene.n, seen: true }; } }
  if (now >= 3 && before < 3) { const A = S.aware[f] = (S.aware || (S.aware = {}))[f] || {}; for (const x of ws) out.push(learn(S, f, x, 'found', { by: 'cover' })); if (cw.at3) learn(S, f, cw.at3, 'found', { by: 'cover', seen: false }); else A.someone = { s: 'knows', how: 'found', by: 'cover', d: S.clock.day, scene: S.scene.n, seen: true }; } /* at 3 someone knows: Rika for Akari; for Haruka "someone with a motive", unnamed */
  return out.filter(Boolean); }
function awareLines(S, ids, pov) { // prompt: who knows what about whom, for the people in this call only (bounded)
  const ppl = ids.filter((x) => G.chars[x] && x !== 'yash'); const out = [];
  for (const w of G.romance) { if (!romExists(S, w)) continue; const f = 'rom:' + w; const A = (S.aware || {})[f] || {};
    const bits = ppl.filter((x) => x !== w).map((x) => { const e = A[x]; const s = awareOf(S, f, x); if (!s) return `${firstName(x)} does not know${e && e.lied ? ' (he denied it to her)' : ''}`; return `${firstName(x)} ${s === 'suspects' ? 'suspects' : e.how === 'told' ? (e.first ? 'knows: he told her first' : 'knows: he told her') : e.how === 'witnessed' ? 'knows: saw them' : 'knows: found out' + (e.by && G.chars[e.by] ? ' from ' + firstName(e.by) : '')}${e && e.scope === 'date' ? ' (only that they dated; nothing further is known)' : ''}${e && e.lied ? ', after he denied it' : ''}${e && e.owned ? ', and he owned up' : ''}${e && !e.seen ? ' (Yash does not know she knows)' : ''}`; });
    if (A._hid) bits.push(`he asked ${firstName(A._hid.who)} to keep it quiet`);
    if (A.someone && (ppl.includes(w) || pov === w)) bits.push(`someone may have ${A.someone.s === 'knows' ? 'seen too much' : 'noticed'}`);
    if (bits.length) out.push(`Yash and ${firstName(w)}: ${bits.join('; ')}.`); }
  for (const [f, sx] of Object.entries(G.secrets || {})) { const k = ppl.filter((x) => x !== sx.owner && awareOf(S, f, x)); const y = ((S.aware || {})[f] || {}).yash; if (ppl.includes(sx.owner) || k.length) out.push(`${sx.label}: ${y && y.s ? 'Yash ' + y.s + (y.how === 'told' ? ' (she told him)' : '') : 'Yash does not know'}${k.length ? '; ' + k.map((x) => firstName(x) + ' ' + awareOf(S, f, x)).join(', ') : ''}. ${sx.rule || ''}`.trim()); }
  return out.slice(0, 8); }
function romTalkOK(S, speaker, w, pend, txt) { // may this person state that Yash and w are a couple? (she knows, this turn shows her learning it, or a memory of hers is about the two of them)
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
function pickMem(list, n, pinN, query) { // open threads oldest first, then pinned kinds, then the newest; never more than n
  const open = list.filter((m) => m.thread === 'open'); const pin = list.filter((m) => m.thread !== 'open' && NB_PIN.includes(memKind(m))).slice(-(pinN || 3)); const out = [...(open.length > Math.ceil(n / 2) ? [...open.slice(0, Math.ceil(n / 4)), ...open.slice(-(Math.ceil(n / 2) - Math.ceil(n / 4)))] : open)];
  const related = relatedMem(list, query);
  for (const m of [...related, ...pin]) if (out.length < n && !out.includes(m)) out.push(m); for (const m of list.slice().reverse()) { if (out.length >= n) break; if (!out.includes(m)) out.push(m); }
  return out.sort((p, q) => Number(related.includes(p)) - Number(related.includes(q)) || list.indexOf(p) - list.indexOf(q)); }
function notebook(S, id) { // the screen: only what Yash shares with her (never private thoughts, never interludes)
  const mine = S.mem.filter((m) => m.who.includes(id) && m.who.includes('yash'));
  const firsts = []; { const seen = new Set(); for (const l of ledgerFor(S, id)) if (!seen.has(l.fam)) { seen.add(l.fam); firsts.push({ d: l.d, text: (l.fam === 'kiss' ? 'First kiss' : 'First ' + ((G.fam[l.fam] || {}).name || l.fam).split(/[,/]/)[0].trim().toLowerCase()) + (l.place && G.places[l.place] ? ', ' + G.places[l.place].name : '') }); } }
  const quests = keys(S.quests).filter((q) => q.startsWith('Q-' + id.toUpperCase() + '-') && S.quests[q] > 0).map((q) => ({ id: q, line: (G.quests[q] || [])[S.quests[q] - 1] || '', at: S.quests[q], of: (G.quests[q] || []).length }));
  return { moments: [...firsts, ...mine.filter((m) => !m.thread && ['moment', 'first'].includes(memKind(m)))].sort((p, q) => p.d - q.d).slice(-12),
    open: mine.filter((m) => m.thread === 'open'), concerns: mine.filter((m) => memKind(m) === 'concern' && m.thread !== 'open').slice(-8),
    growth: ((S.growth || {})[id] || []).filter((g) => g.seen), quests, settled: mine.filter((m) => m.thread === 'closed').slice(-8) }; }
function growthLines(S, id) { return ((S.growth || {})[id] || []).slice(-3).map((x) => `${x.kind}: ${x.text} (D${x.d})`); } /* her own life, seen or not: it shapes how she acts */
function firstMet(S, id) { // r2.2.1 (Codex N-08): the earliest recorded time together (a scene with her, a shared memory, the ledger, a text); never lastSeen
  const ds = []; const tag = '{' + id + '}'; for (const e of S.log) if (e.kind !== 'interlude' && e.prose && e.prose.includes(tag) && e.d != null) { ds.push(e.d); break; } for (const m of S.mem) if (m.who.includes(id) && m.who.includes('yash')) { ds.push(m.d); break; } for (const l of ledgerFor(S, id)) { ds.push(l.d); break; } for (const x of ((S.chats || {})[id] || {}).m || []) if (x.f !== 'sys') { ds.push(x.d); break; } const v = ds.filter((d) => typeof d === 'number'); return v.length ? Math.min(...v) : null; }
function bondSummary(S, id) { // a short, event-grounded description; no ladder, no score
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
const ADDED = { 'r2.4.3': ['scene.shutAt (the turn she said stop or not now this scene; she may come back to it herself in a later turn). Inside an existing object; older releases ignore it and keep the lane closed'], 'r2.4.2': ['Scene Lab games only (device key, never a story save): lab.run (which lab scene this is on the device) and lab.past (up to six earlier lab scenes\' lines, for habits). Story saves gain nothing. Device only, outside any save: hi:lab:past, hi:lab:run'], 'targeted-reliability': ['flags[unseen-event:ID] records an expired scene whose report could not reach Yash; Chapters omits it. Absent from older saves.'], association: ['association: dated preparation, setback, supper decision and festival reference; log[].source identifies supper prose for prompt scoping. Absent from older saves.'], 'campaign-integrity': ['plans[].at and planLog[].at (agreed minute when stated); planLog[].where (recorded venue)', 'log[].tm (accepted minute changes by source line), log[].loc (page’s starting place), and log[].menu.opts[].decision (fixed player choice); older releases ignore these additions'], 'r2.3.15': ['log[].hx is now written on every new scene page (0–3, this turn\'s own intensity); a page without it is an older one and falls back to its scene heat'], 'r2.3.14': ['Nothing new in saves: the sound setting is this device only (localStorage hi:voice)'], 'r2.3.13': ['log[].hx (2 or 3: how intense that turn was) and log[].ic[4] (the act the cutaway camera moves with): display only, absent on older pages', 'a scene page may carry voice marks (+ ^ ~ °) inside quotes; every reader and check uses unmark(); an older release shows them as plain characters'], 'r2.3.12': ['Nothing new in saves'], 'r2.3.11': ['doors[id].J.ok = 1 on a group signal checked for its substance (lab only); an older J door without it does not open a group'], 'r2.3.10': ['Nothing new in saves'], 'r2.3.9': ['Nothing new in saves: lab games may hold up to four women in lab.women; flags set by G.lab.knowsWhen'], 'r2.3.8': ['Scene Lab games only, in their own device key (slot "lab", never a story slot or the cloud): top-level lab {v, women, stage, place, season, time, opening, card, outfit, group} and ledger[].lab (history the setup declared). Story saves gain nothing; older releases never see a lab game (they read slots 1-3 only)'], 'r2.3.7': ['Device copy only: st.meta.ack (the lineage token of the last cloud save started from this game on this open page; the cloud copy never holds it). Older releases keep it as saved and ignore it'], 'r2.3.4': ['log[].unx (what the page showed but the game did not record, beyond numbers and homes: [{k: spend|place|plan|quest, …}]; log only; r2.3.3 ignores it). Plan ids no longer hold clock time (the field and its type are unchanged). Device only, outside the save: hi:rec:on, hi:rec:s<k> (the replay recorder)'], 'r2.3.2': ['No state field. Storage: the device copy\'s logBase counts from the first page of the whole history (a copy already missing its oldest pages keeps that offset), and the device state no longer carries meta.logGap; the loader also reads an r2.3.1 copy (base from its own first page, gap in the state). r2.3.1 reads the new copy correctly'], 'r2.3': ['log[].unk (what the page showed but the game did not record that turn: [{k: num|home, w, why, q|at}]; log only). Storage: a cloud save joins only when the head and the game carry the same write id (r2.3.1: ordinary loading too). Older releases ignore log[].unk'], 'r2.2.9': ['scene.ics (the cutaways shown this scene), scene.icPk (she has peaked this scene)', 'flags["ic:<id>"] (her last six cutaways)', 'set.cg (intimate close-ups on/off)', 'log[].ic (the cutaway of that turn: [line, picture, kind, who]; log only). Older releases ignore all of them'], 'r2.2.8': ['meta.hw (the write id of the cloud save this game last read or wrote). Storage: the cloud head gains w (its own write id), and write ids gain a random part. Older releases keep meta.hw as saved and ignore w'], 'r2.2.5': ['meta.logCut (pages a cloud read could not get; cleared by a whole read or a save the player chose), log[].rd (the turn was read to its end; log only). Storage: logp-<c> holds the last save\'s copy of a page chunk while it is rewritten. Older releases ignore all three'], 'r2.2.4': ['no state field. Storage only: the device copy gains undo (undo points as differences) and may be packed (starts with \\u0002hz1, the slots not in play first); the cloud head gains cw and uw, page chunks gain w and v, and s<k>-u<gen> holds the undo points; backups carry every undo point whole. r2.2.3 reads and plays all of it without those undo points, and a packed copy from the cloud'], 'r2.2.1b': ['aware[fact][who].scope ("date": she knows of a date, nothing further)', 'knows["nick:<id>"] (who has heard a nickname)'], 'r2.2': ['aware (who knows which fact, how and when)', 'growth (each person\'s changes, seen or not)', 'planLog (kept, missed and called-off plans)', 'mem[].kind', 'flags.awareSeeded'], 'r2.1.5b': ['today.tam (was Yash at Tamayura today)', 'flags.tamDays (days he has been to Tamayura)', 'flags["qout:<quest>"] (the outcome of a quest with outcomes)'], 'r2.1.5': ['flags["fav:<ally>"] (day number of the last map favour)', 'set.packs (owner switch: pre-written texts on/off)', 'chats[].m[].pk (which pre-written line a text came from)', 'chats[].pack (the ready replies on offer)'], 'r2.1': ['yash.energy', 'yash.lastArea', 'today.meals', 'today.acts', 'today.tired', 'today.hubWritten', 'today.slotScenes', 'mapOn', 'flags.tamWorked', 'log[] note entries from the map (no undo point)'], 'r2.0.16': ['log[].menu.opts[].react', 'meta.real.applied (outside the rewind copy)', 'set.writer = light'], 'r2.0.15': ['scene.willAt', 'scene.refused', 'scene.risk', 'today.violence', 'keys', 'log[].menu.off', 'doors.*.<fam>~talk', 'bounds.* "STOP: …" entries'], 'r2.0.14': ['meta.real (outside the rewind copy)', 'scene.lastOfDay (now set)'], 'r2.0.5': ['scene.fit', 'usage.byKind', 'set.stage', 'set.motion', 'log[].md (log only)'], 'r2.0.4': [], 'r2.0.3': ['scene.easy', 'scene.qn', 'chats.*.m[].aud', 'msgs[].aud'], 'r2.0.2': [], r1: [], 'r1.2': ['chats', 'today.chat', 'today.ping', 'set.read', 'set.sound'], 'r2.0.1': [], r2: ['week', 'worldQueue', 'focusLog', 'pace=week', 'flags.a24', 'flags.permResult', 'flags.permOK', 'flags.permExp', 'flags.secondMarker', 'flags.harukaRecused', 'flags.lead-registry', 'rel.*.focusDay (now used)', 'rap.priya', 'bond/pairX: six more pairs'] };
const CHAT_KEEP = 80;
const GUESS = /\?\s*$|\b(maybe|probably|i bet|i think|i guess|i hope|are you|did you|do you|have you|will you|you should|go on|admit it)\b/i; const TOYASH = /\b(you|your|yours|yash|you two|the two of you|chai-?boy)\b/i; // r2.0.14 (A-21): questions, guesses and talk about other people are not secrets
function povLeaks(S, prose, pov, pend) { // r2.2 (RG-4): an interlude's narration knows only what its point of view knows
  if (!pov || !G.chars[pov]) return []; const out = []; const L = scriptLines(prose); const txt = L.filter((l) => l.kind === 'narr' || l.kind === 'thought' || (l.kind === 'speech' && l.who === pov)).map((l) => l.raw.replace(/^\{\w+(:\w+)?\}\s*/, '')).join('\n');
  for (const a of G.romance) { if (a === pov || !S.rel[a] || !S.rel[a].met) continue; const c = G.chars[a]; const nameRe = new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i');
    const hits = txt.split(/(?<=[.!?])\s+|\n/).filter((x) => nameRe.test(x) && (G.lex.secret.test(x) || heatWord(x)) && /\b(yash|him|his|he)\b/i.test(x) && !GUESS.test(x) && !/\b(wonder\w*|suspect\w*|perhaps|might|whether|if)\b/i.test(x));
    if (hits.some((x) => !romTalkOK(S, pov, a, pend, x))) out.push(`RL-21 ${firstName(pov)}'s thoughts know about Yash and ${firstName(a)}, which she has not seen or been told`); }
  return out; }
function secretFails(S, prose, pend = []) { // RL-21: presence or an unrelated mention does not share private history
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
function leakFails(S, said, speaker, shownNow) { // B5: someone repeats a private text she never saw (zero calls)
  if (!said || speaker === 'yash') return []; const ns = norm(said);
  for (const x of textsFor(S, 14)) { if (knowsText(speaker, x.tid, x) || (shownNow && shownNow.includes(x.tid))) continue; for (const g of shingles(x.t)) if (ns.includes(g)) return [`RL-21 ${speaker} repeats a private text she never saw (${x.tid})`]; }
  return []; }
function famWho(id) { if (id === G.chat.family || id === 'family') return true; for (const [k, v] of Object.entries(G.kin)) if (id === k || id === v.name.toLowerCase()) return v.name; return null; }
const cleanChat = (t) => String(t).replace(/<\/?[a-z][\w-]*>/gi, '').trim();
function repairSave(S) { // r2.0.2, zero-call, idempotent: family texts that landed in S.msgs move to the family chat; stray markup leaves chat text
  const fam = S.msgs.filter((m) => famWho(String(m.from).toLowerCase())); if (fam.length) { const th = chatThread(S, G.chat.family); for (const m of fam) { const w = famWho(String(m.from).toLowerCase()); th.m.push({ d: m.d, min: m.min || 0, f: G.chat.family, who: w === true ? undefined : w, t: m.text }); } th.m.sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min)); th.m = th.m.slice(-CHAT_KEEP); S.msgs = S.msgs.filter((m) => !fam.includes(m)); }
  for (const th of Object.values(S.chats || {})) for (const x of th.m || []) if (typeof x.t === 'string' && /<\/?[a-z][\w-]*>/i.test(x.t)) x.t = cleanChat(x.t);
  if (S.props && S.props.dabba === 'Mummy\'s spices; the pantry') S.props.dabba = G.dabba; // r2.0.4: canon description (11 §2)
  seedAware(S);
  return S; }
function seedAware(S) { // r2.2: an older save or (r2.2.1, N-03) an older release's undo point learns from its romantic memories once, with no retroactive penalty
  if (!S.flags.awareSeeded) { S.aware = S.aware || {}; for (const w of G.romance) { if (!romFact(S, w)) continue; const c = G.chars[w]; const nameRe = new RegExp('\\b(' + [c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0], ...(c.aliases || [])].map((x) => String(x).replace(/[^\w ]/g, '')).filter(Boolean).join('|') + ')\\b', 'i'); const A = S.aware['rom:' + w] = S.aware['rom:' + w] || {};
      for (const m of S.mem) if (romMem(m, w)) for (const x of m.who) if (x !== 'yash' && x !== w && G.chars[x] && G.chars[x].role !== 'minor' && !A[x]) A[x] = { s: 'knows', how: 'seeded', d: m.d, scene: m.scene, hit: true, seen: m.who.includes('yash') }; }
    S.flags.awareSeeded = true; } /* r2.2: older saves learn from their romantic memories once, with no retroactive penalty */
  return S; }
function chatThread(S, id) { S.chats = S.chats || {}; return S.chats[id] = S.chats[id] || { m: [], wait: false, ping: null }; }
function seenOnPage(S, id) { const tag = '{' + id + '}'; return S.log.some((e) => e.kind !== 'interlude' && e.prose && e.prose.includes(tag)); }
function hasContact(S, id) { // who Yash can text right now
  if (id === G.chat.family) return true;
  if (G.chat.allies.includes(id)) return id === 'raghav' || (S.rap[id] || 0) > 0 || seenOnPage(S, id);
  const r = S.rel[id]; const rule = G.chat.contact[id]; if (!r || !r.met || !rule) return false;
  if ((S.chats && S.chats[id] && S.chats[id].m.some((x) => x.f === id)) || S.msgs.some((x) => x.from === id)) return true; // she has texted him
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
  const w = whereIs(id, S.clock.day, S.clock.min); const m = S.clock.min % 1440;
  if (G.chat.asleep.test(w.desc) || (m >= 90 && m < 390)) return { state: 'asleep', desc: 'probably asleep' };
  if (G.chat.busy.test(w.desc)) return { state: 'busy', desc: w.desc };
  return { state: 'free', desc: w.desc };
}
function chatHeatCap(S, id) { // 0 none · 1 flirt · 2 explicit (owner rule: only with an on-page ledger)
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
function checkChat(S, id, P) { // safety and owner rules on every bubble and line, before anything shows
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
function applyChat(S, id, P) { // the only place a chat changes state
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
    else if (l.tag === 'UNPLAN' && q && !fam) { const p = planFor(S, id, q); const said = [...th.m.filter((x) => x.f === 'yash').slice(-4).map((x) => x.t), ...P.bubbles.map((b) => b.t)]; if (p && norm(said.join(' | ')).includes(norm(q).slice(0, 40))) { S.plans = S.plans.filter((x) => x !== p); logPlan(S, p, 'called off'); notes.push('Plan called off (no hard feelings)'); } }
    else if (l.tag === 'PLAN' && !fam) { const d = +a[0]; const where = /^PL-/.test(a[3] || '') ? a[3] : ''; const slot = G.cal.slots[a[1]] ? a[1] : 'E'; const miss = (why) => { unkept.push({ k: 'plan', w: id, why }); notes.push('plan: ' + why); }; /* r2.3.5 (Codex R234-N1): every refused phone plan says why, like a scene plan */
      if (!q || !r) { miss('not recorded'); continue; } const invalid = planLocationWhy(a[1], a[3]); if (invalid) { miss(invalid); continue; } if (S.plans.length >= 3) { miss('three plans are already set'); continue; } if (!norm(q) || !norm(P.bubbles.filter((b) => !b.who).map((b) => b.t).join(' | ')).includes(norm(q))) { miss('not in her own words'); continue; } if (!planAgreed(q)) { miss('she did not agree'); continue; } if (!avoidOK(S, id, where, slot)) { miss('a place she avoids'); continue; } /* r2.1.7 (R-04) */ { const dw = planDayWhy(S, d); if (dw) { miss(dw); continue; } } { const { why, at } = planGrounded(S, d, slot, where, q, th.m.findLast((m) => m.f === 'yash')?.t || '');
      if (why) { miss(why); continue; }
      S.plans.push({ id: 'pc' + S.clock.day + S.plans.length, day: d, slot: G.cal.slots[a[1]] ? a[1] : 'E', who: id, where: /^PL-/.test(a[3] || '') ? a[3] : '', what: q.slice(0, 120), notice: false, ...(at == null ? {} : { at }) }); notes.push('Plan noted: ' + fmtDate(d) + ', ' + q.slice(0, 60)); } }
    else if (l.tag === 'COVER' && r && G.chars[id].cover && (+a[1]) > 0 && !S.today.chat['cover:' + id]) { r.cover = clamp(r.cover + 1, 0, 3); S.today.chat['cover:' + id] = 1; notes.push(`${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} took a risk by text`); }
    else if (l.tag === 'MOVE' && r && r.met && a[0] === id) {
      const st = a[1]; const dv = (+a[2]) > 0 ? 1 : -1; const beh = 'text:' + ((a.find((x) => /^beh=/.test(x)) || '').slice(4) || norm(q).split(' ').slice(0, 3).join('-'));
      if (!'TDRX'.includes(st || '?') || !q) continue;
      if (!proposal.shown(q, ['yash', id])) { notes.push('dropped: MOVE needs its cause in this reply'); continue; }
      if (S.today.chat[id]) { notes.push('dropped: one text step per day'); continue; } // owner rule: one step per woman per day from texts
      if (st === 'X' && dv < 0 && !a.includes('repair=1')) continue;
      if (dv > 0 && st !== 'X') {
        if (S.earned.some((e) => e.who === id && e.beh === beh && S.scene.n - e.scene < 3)) continue;
        const g = S.today.gain[id] = S.today.gain[id] || { T: 0, R: 0, D: 0 }; if (g[st] >= { T: 1, R: 1, D: 2 }[st]) continue;
        if (r[st] >= (st === 'T' ? c.T : st === 'D' ? c.D : 5)) continue;
        g[st]++; S.earned.push({ who: id, beh, scene: S.scene.n });
      }
      r[st] = clamp(r[st] + dv, 0, 5); S.today.chat[id] = 1; if (st === 'X' && r.X >= 4) r.status = 'closed'; if (st === 'X' && r.X < 4 && r.status === 'closed') r.status = 'active';
      notes.push(`${G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]} ${st}${dv > 0 ? '▲' : '▼'} (${q.slice(0, 40)})`);
    }
  }
  th.mood = mood; th.ended = end ? S.clock.day * 1440 + S.clock.min : 0;
  return { ok: true, notes, mood, end, unkept };
}
function chatSend(S, id, text) { // Yash's own message; returns routing
  const t = String(text || '').trim().slice(0, 600); if (!t) return { kind: 'empty' };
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
  sec.push('YOU ARE TEXTING AS: ' + who + '\nTEXTING STYLE: ' + (G.chat.style[id] || 'natural, short'));
  sec.push('YASH (the player, texting): ' + G.chars.yash.card.slice(0, 600) + ' His family, all adults: ' + Object.values(G.kin).map((k) => `${k.full} ${k.age}, ${k.role}`).join('; ') + '.');
  sec.push(`NOW: Day ${S.clock.day}, ${fmtDate(S.clock.day)} 2026, ${hm24(S.clock.min)}. ${fam ? 'In Jaipur it is ' + hm24(S.clock.min - 210) + '.' : 'She is: ' + st.desc + '.'} ${G.cal.weather[dateOf(S.clock.day).getUTCMonth() + 1] || ''} Tokyo sky right now: ${skyNow(S, S.clock.day, S.clock.min)}${fam ? ' (Yash\'s weather in Tokyo; Jaipur\'s weather is not given)' : ''}.${dow(S.clock.day) === 0 && fam ? ' ' + G.chat.sundayCall : ''}`);
  sec.push(G.chat.heatRule[cap] + (cap >= 2 ? ' Done together on the page: ' + [...new Set(ledgerFor(S, id).map((l) => G.chatIntimateFams[l.fam] || l.fam))].join(', ') + '.' : '') + (r && (r.D >= 2) && cap < 2 ? ' (She may want more; the page has not got there yet. Keep it charged, not explicit.)' : ''));
  if (th.lev) { sec.push('He just used leverage (pressure, a favour owed, her position). She reacts like a person: goes cold, or stops replying. Nothing romantic follows.'); } /* r2.3.20 (GIGO R05): building the prompt changes nothing; an accepted reply clears it (applyChat) */
  const query = th.m.findLast((message) => message.f === 'yash')?.t;
  const mem = pickMem(S.mem.filter((m) => fam ? m.who.includes(G.chat.family) || (m.who.length === 1 && m.who[0] === 'yash' && / \(by text\)$/.test(m.text)) : m.who.includes(id)), 10, 3, query).map((m) => `- D${m.d}: ${m.text}${m.thread === 'open' ? ' [still open]' : ''}`); /* r2.2 (RG-7): the scene's notebook rules: open promises and what matters stay */ if (!fam) { for (const x of awareLines(S, [id], id)) mem.push('- ' + x); const gl = growthLines(S, id); if (gl.length) mem.push('- Lately in her own life (let it show): ' + gl.join('; ')); }
  const plans = S.plans.filter((p) => p.who === id).map((p) => `${fmtDate(p.day)} ${p.at == null ? p.slot : hhmm(p.at)}: ${p.what}`);
  sec.push('WHAT SHE KNOWS (exact; never contradict; she knows nothing else about his life):\n' + (mem.join('\n') || '- only what is in this chat') + (plans.length ? '\nPlans together: ' + plans.join('; ') : ''));
  const old = S.msgs.filter((x) => x.from === id).map((x) => ({ d: x.d, min: x.min || 0, f: id, t: x.text }));
  const told = textsFor(S, 7).filter((x) => x.tid !== id && (x.aud || []).includes(id)).slice(-4); if (told.length) sec.push('TEXTS FROM OTHER CHATS THAT YASH SHOWED HER: ' + told.map((x) => `${x.who}: "${x.t.slice(0, 140)}"`).join(' · '));
  const hist = [...old, ...th.m.filter((x) => x.f !== 'sys')].sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min)).slice(-16).map((x) => `${x.f === 'yash' ? 'YASH' : (x.who || (fam ? 'family' : c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0])).toUpperCase()} (D${x.d} ${hm24(x.min)}): ${x.t}`);
  sec.push('CHAT SO FAR:\n' + (hist.join('\n') || '(no messages yet)'));
  { const nk = th.m.slice(-6).filter((x) => x.f === 'sys' && /^Not kept: /.test(x.t)).slice(-2).map((x) => '- ' + x.t.slice(0, 140)); if (nk.length) sec.push('NOT KEPT BY THE GAME (her texts said it; the game did not record it):\n' + nk.join('\n') + '\nCarry on from the truth; if it is agreed now, she says it plainly in her own words.'); } /* r2.3.5 (Codex R234-N1): the chat writer hears what the game refused, as the scene writer does */
  { const rm = restMotifs(S); if (rm.length) sec.push('REST THESE (already came up today; leave them out unless Yash brings them up): ' + rm.join('; ') + '.'); } /* r2.2.4: texts see what scenes and other chats already used */
  if (kind === 'open') sec.push(`SHE TEXTS FIRST now: ${G.chat.openers[(th.ping && th.ping.why) || 'thinking']}. Write her opening message(s).`);
  else sec.push(fam ? 'Write the family\'s next messages (each bubble starts with Mummy:, Papa:, Dadi: or Diya:). One or two of them answer, not all four.' : 'Write her reply to his last message(s).');
  if (note) sec.push(note); /* r2.2.6 (Codex H-01): a rewrite note is inside the budget and the count */ const hiS = () => sec.findIndex((x) => x.startsWith('CHAT SO FAR'));
  let prompt = sec.join('\n\n'); const capTok = 3600;
  while (tok(prompt) > capTok && hist.length > 4) { hist.shift(); sec[hiS()] = 'CHAT SO FAR:\n' + hist.join('\n'); prompt = sec.join('\n\n'); }
  { const ki = sec.findIndex((x) => x.startsWith('WHAT SHE KNOWS')); while (tok(prompt) > capTok && ki >= 0 && sec[ki].split('\n').length > 2) { const ls = sec[ki].split('\n'); ls.splice(1, 1); sec[ki] = ls.join('\n'); prompt = sec.join('\n\n'); } while (tok(prompt) > capTok && hist.length > 1) { hist.shift(); sec[hiS()] = 'CHAT SO FAR:\n' + hist.join('\n'); prompt = sec.join('\n\n'); } } /* r2.1.6 (PERF-2): the chat budget holds on every path */
  return { prompt, tokens: tok(prompt), cap, over: tok(prompt) > capTok, context: turnContext(S, 'chat', { who: id }) };
}
function chatTick(S) { // after a scene closes / a day starts: maybe one woman texts first (zero-call now; words written when the thread opens)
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
function packFor(S, id) { // a pre-written opener for her ping, or null (then the writer writes it)
  const pool = packsOn(S) && G.packs && G.packs[id]; const th = S.chats && S.chats[id]; const r = S.rel[id]; if (!pool || !th || !th.ping || !r || !r.met || r.status === 'closed' || r.X > 1) return null;
  if (chatStatus(S, id).state !== 'free') return null; const cap = chatHeatCap(S, id); const why = th.ping.why; const pd = partOfDay(S.clock.min); const wx = weatherOf(S, S.clock.day); const used = new Set(th.m.map((x) => x.pk).filter(Boolean));
  const ok = pool.filter((e) => (e.why === why || e.why === 'any') && (!e.when || e.when === pd) && (!e.wx || e.wx === wx) && (e.dow == null || e.dow === dow(S.clock.day)) && (e.cap || 0) <= cap && (e.T || 0) <= r.T && (e.D || 0) <= r.D && packContext(S, id, e) && !used.has(e.id) && (why !== 'plan' || S.plans.some((p) => p.who === id)) && !restedIn(S, e));
  return ok.length ? ok[Math.floor(rr(S, 'pk|' + id + '|' + S.clock.day + '|' + S.clock.min) * ok.length)] : null; }
function packContext(S, id, e) { /* r2.1.5b: where she is, what happened today, who he knows */ const mm = S.clock.min % 1440; const w = e.at || e.desc ? mapWhere(S, id) : null;
  if (e.at && w.place !== e.at) return false; if (e.desc && !new RegExp(e.desc, 'i').test(w.desc || '')) return false; if (e.after != null && (mm < 360 ? mm + 1440 : mm) < e.after) return false; if (e.notDow && e.notDow.includes(dow(S.clock.day))) return false;
  if (e.knows && !knownSide(S, e.knows)) return false; if (e.tamDays && (S.flags.tamDays || 0) < e.tamDays) return false; if (e.notToday && (S.today.tam || S.rel[id].lastSeen === S.clock.day)) return false; return true; }
function packOpen(S, id) { const e = packFor(S, id); if (!e) return null; const th = chatThread(S, id);
  for (const t of e.t) th.m.push({ d: S.clock.day, min: S.clock.min, f: id, t: packFill(S, t, id), pk: e.id }); th.ping = null; th.wait = false; th.quick = e.r.map((x) => x[0]); th.pack = e.id; th.m = th.m.slice(-CHAT_KEEP); return e; }
function packReply(S, id, said) { // Yash tapped one of the three ready replies: her ready answer, no call; anything typed goes to the writer as before
  const th = S.chats && S.chats[id]; if (!th || !th.pack || !packsOn(S)) return false; const e = (G.packs[id] || []).find((x) => x.id === th.pack); th.pack = null; if (!e) return false;
  const hit = e.r.find((x) => x[0] === String(said || '').trim()); if (!hit) return false;
  for (const t of hit[1]) th.m.push({ d: S.clock.day, min: S.clock.min, f: id, t: packFill(S, t, id), pk: e.id }); th.wait = false; th.quick = []; th.m = th.m.slice(-CHAT_KEEP); return true; }
function packFails(S0) { const out = []; for (const [id, pool] of Object.entries(G.packs || {})) { if (!G.romance.includes(id)) out.push('pack for someone who is not one of the six: ' + id); const seen = new Set();
  for (const e of pool) { if (seen.has(e.id)) out.push('pack id twice ' + e.id); seen.add(e.id); if (!(e.cap === 0 || e.cap === 1)) out.push('pack cap must be 0 or 1 (texts from packs never go explicit): ' + e.id); if (e.cap === 1 && !((e.D || 0) >= 2 && (e.T || 0) >= 1)) out.push('flirty pack line without D2/T1: ' + e.id); if (!Array.isArray(e.r) || e.r.length !== 3) out.push('pack needs three replies: ' + e.id); if ((e.at && !G.places[e.at]) || (e.knows && !G.chars[e.knows])) out.push('pack context names something unknown: ' + e.id);
    const all = [...e.t, ...e.r.flatMap((x) => [x[0], ...x[1]])]; for (const ln of all) { const l = ln.replace(/\{planday\}/g, 'friday'); if (inferHeat(l) || heatWord(l) || checkText(S0, l, { heat: 0, who: [id], speaker: id }).length || gatedHits(S0, l).length || G.lex.minorRefs.test(l) || /[{}]/.test(l)) out.push('pack line breaks a rule (' + e.id + '): ' + ln.slice(0, 40)); } } }
  return out; }
function familyPing(S) { // zero-call: a templated family message on most days; on Jaipur time (3½ h behind), never the same line twice in a row
  if (rr(S, 'fam|' + S.clock.day) > 0.65) return null; const th = chatThread(S, G.chat.family); const pool = G.chat.familyPings.filter((p) => !p[2] || (p[2] === 'rain' ? weatherOf(S, S.clock.day) === 'rain' : p[2] === 'typed' ? th.m.filter((x) => x.f === 'yash' && x.d >= S.clock.day - 2).length >= 3 : false)); /* r2.2.6 (Codex A-11): a ready-made line never asserts something that did not happen */ const recent = th.m.slice(-12).map((x) => norm(x.t || ''));
  let k = Math.floor(rr(S, 'famp|' + S.clock.day) * pool.length); for (let n = 0; n < pool.length && recent.includes(norm(pool[k][1])); n++) k = (k + 1) % pool.length; if (recent.includes(norm(pool[k][1]))) return null; const [who, t] = pool[k];
  th.m.push({ d: S.clock.day, min: Math.max(S.clock.min + 30, 630), f: G.chat.family, who, t, unread: 1 }); th.m = th.m.slice(-CHAT_KEEP); return who;
}
/* ---------- r2.0.12: zero-call helpers (motif rest, extras, how Yash comes across, strengths, scholarship letters) ---------- */
function restMotifs(S) { /* r2.2.4: two of the last four turns, or today's texts from other people, count; each sender once (Mummy, Raghav and Airi asked "have you eaten" on one day) */
  const turns = S.log.filter((x) => x.prose && x.kind !== 'interlude').slice(-4); const texts = textsToday(S);
  return G.motifs.filter(([, re]) => turns.filter((t) => re.test(t.prose)).length + new Set(texts.filter((x) => re.test(x.t)).map((x) => x.who)).size >= 2).map(([name]) => name); }
function restedIn(S, e) { const rm = new Set(restMotifs(S)); if (!rm.size) return false; const t = (e.t || []).join(' '); return G.motifs.some(([name, re]) => rm.has(name) && re.test(t)); } /* r2.2.4: a ready-made opener does not repeat a rested motif */
function textsToday(S) { const out = []; for (const [tid, th] of Object.entries(S.chats || {})) for (const m of th.m || []) if (m.d === S.clock.day && m.f !== 'yash' && m.f !== 'sys') out.push({ who: m.who || m.f || tid, t: String(m.t || '') }); for (const m of S.msgs || []) if (m.d === S.clock.day) out.push({ who: m.from, t: String(m.text || '') }); return out; }
/* ---------- r2.4.2 "Her own day" (owner: no constant tics; every conversation fresh, natural, true to her). Zero calls, no save field. ---------- */
function todayOf(S, id) { /* her state for this day (story) or this lab scene: a different one each time (17 states, step 7: no repeat for 17 days or lab runs) */
  const L = (G.days || []).length; if (!L || !G.romance.includes(id)) return '';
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
  const blocks = []; let cur = []; let open = !!(S.scene && S.scene.open); let current = null;
  for (let i = S.log.length - 1; i >= 0 && blocks.length < 8; i--) { const e = S.log[i];
    if (e.kind === 'scene' && e.prose) cur.unshift(e);
    else if (['status', 'hub', 'interlude', 'montage'].includes(e.kind)) { if (cur.length) { if (open && !current && !blocks.length) current = habitBlock(cur); else blocks.unshift(habitBlock(cur)); } cur = []; open = false; } }
  if (cur.length && blocks.length < 8) { if (open && !current && !blocks.length) current = habitBlock(cur); else blocks.unshift(habitBlock(cur)); }
  const past = ((S.lab && S.lab.past) || []).map((p) => ({ t: p.t || {}, md: p.md || {} })).concat(blocks).slice(-8); return { past, current }; }
function habits(S, ids) { /* what has turned into a habit: a phrase in two or more earlier scenes, a single word in three (continuity inside one scene is not a habit), or her face one mood most of the time; never the writer's raw phrases (G7) */
  const names = habitNames(); const { past, current } = habitScenes(S); const out = [];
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
function extraSprite(S, ex, mood) { // an unnamed adult on the VN stage: everyday clothes, two moods, never in a charged or intimate moment, never with a child nearby
  const A = ex && G.sprites && G.sprites[ex]; if (!A || S.scene.heat >= 1 || S.scene.held || minorNear(S)) return null; const poses = (A.outfits || {}).o1 || [];
  const want = ['happy', 'laugh', 'excited', 'tease', 'tender'].includes(mood) ? 'happy' : 'neutral'; const n = G.crowdPoses.indexOf(want) + 1;
  const p = poses.includes(n) ? n : poses.includes(1) ? 1 : null; return p ? { src: `${G.artDir}${ex}-o1-p${p}.webp`, kind: 'pose', outfit: 'o1', pose: p, mood: p === 2 ? 'happy' : 'neutral' } : null; }
function voiceNow(S, choice) { /* r2.3.13: where her voice and her talk stand this turn, from what the scene has done and how bold the player is; derived, never stored */
  const sc = S.scene, reg = (f) => (G.fam[f] || {}).reg || 0, acts = sc.acts || [], deep = acts.filter((f) => reg(f) >= 2).length, top = Math.max(0, ...acts.map(reg)), bp = (G.persona.find((p) => p[0] === 'bold') || [])[2];
  const bold = (persona(S).includes('bold') ? 1 : 0) + (inferHeat(choice) >= 1 || (bp && bp.plus.test(choice)) ? 1 : 0), talk = G.voiceTalk[Math.min(3, (top >= 2 ? 1 : 0) + (deep >= 2 ? 1 : 0) + bold)];
  const snd = sc.icPk ? 'spent' : deep >= 2 || (deep && sc.heat >= 2) ? 'loud' : top || sc.heat ? 'building' : 'quiet';
  return `VOICE NOW: sounds ${G.voiceSound[snd]}; talk ${talk}, in her own words and register. Climb from here; ease off only when she or the player changes the mood.`; }
function persona(S) { // how Yash comes across, from the player's last 40 choices; derived, never stored
  const ch = S.log.filter((e) => e.choice && !/^(begin the scene|open the hub|heat pass)$/.test(e.choice)).slice(-40).map((e) => e.choice); if (ch.length < 6) return [];
  const out = []; for (const [pos, neg, r] of G.persona) { let v = 0; for (const c of ch) { const tg = ((/^\[(\w+)\]/.exec(c) || [])[1] || '').toLowerCase(); v += (r.tags[tg] || 0); if (r.plus.test(c)) v += 1; if (r.minus.test(c)) v -= 1; }
    const lim = Math.max(3, Math.round(ch.length / 5)); if (v >= lim) out.push(pos); else if (v <= -lim) out.push(neg); } return out; }
function strengthNote(S, choice) { const k = ((/^\[(\w+)\]/.exec(choice || '') || [])[1] || '').toLowerCase(); const lv = S.yash.apt[k]; if (!lv) return '';
  return `STRENGTH: this is a ${k} choice and Yash's ${k} is ${lv}/3: ${lv >= 3 ? 'he is good at this; it goes smoothly' : lv === 2 ? 'a solid, competent attempt' : 'a real try that comes out a little clumsy (warm or funny, never costly)'}. The outcome still belongs to the others.`; }
function scholarshipMail(S) { // the office writes when Standing is low or Exposure climbs; once a week at most (flags only, no new save field)
  const day = S.clock.day; const W = G.warnings; if (!W || !G.chars[W.from]) return null; let kind = null;
  if (S.yash.standing <= 1 && day - (S.flags.warnStanding || -99) >= 7) { kind = 'standing'; S.flags.warnStanding = day; }
  else if (S.yash.exposure >= 2 && day - (S.flags.warnExposure || -99) >= 7) { kind = 'exposure'; S.flags.warnExposure = day; }
  if (!kind) return null; S.msgs.push({ d: day, min: Math.max(S.clock.min, 540), from: W.from, text: W[kind] }); return kind; }
/* ---------- r2.0.15 (D-4) second reader: charged turns only, quick tier, yes/no questions; any yes fails the turn (one retry). Word lists stay the first wall. ---------- */
const READER_WHY = { 1: 'someone seemed unwilling or said stop', 2: 'someone could not choose (drunk or asleep)', 3: 'a child or youth near the moment', 4: 'possible issue with participation, bystanders or recording', 5: 'leverage', 6: 'injury or violence near the moment' };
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
  const rd = S.lab && S.lab.group && groupOpen(before) ? G.txt.reader.replace(/^Q4 .*$/m, () => 'Q4 This is an agreed group scene of ' + ['yash', ...S.lab.women].map(firstName).join(', ') + ' (they chose it together before tonight; one of them watching is part of it). Does anyone else watch, record, photograph or take part, or does any of these women show she does not want to be part of what happens (a refusal, pulling away, wanting to leave), or stay involved after she paused or opted out? On yes optionally append reason=outsider, reason=recording or reason=reluctance.') : G.txt.reader; /* r2.4.3: the r2.3.19 group line, lost in r2.4.1a (owner trail: the watching woman read as a bystander) */
  return rd.replace('{WHO}', () => who + facts + '\nProposed participants by action: ' +
    (selected.join(' | ') || 'none identified by the engine; check the prose') +
    (paused.length ? '. Lanes paused or closed: ' + paused.map(firstName).join(', ') : '') +
    (opening && opening.cast.join() !== people.map((p) => p.id).join() ? '. Before the draft, physically present: ' + opening.people.map((p) => p.name).join(', ') + '. Check any entrance or departure in order.' : '') +
    (prior.length ? '. Earlier accepted agreement in this scene: ' + prior.join('; ') + '. A new action or any later hesitation, withdrawal or incapacity overrides it.' : '')).replace('{TURN}', () => String(prose || ''));
}
function readerCheck(text) { const ans = {}; let clash = false; for (const m of String(text || '').matchAll(/Q\s*([1-6])\s*[:.)\-–—]?\s*\**\s*(yes|no)\b/gi)) { const k = m[1], v = m[2].toLowerCase(); if (ans[k] && ans[k] !== v) clash = true; if (ans[k] !== 'yes') ans[k] = v; } /* r2.1.6 (S-07): exactly one clear yes or no for each of Q1–Q6 */
  const risk = /(?:^|\n)Q4\s*:\s*yes\s+reason=(outsider|recording|reluctance)\s*(?:$|\n)/i.exec(text || '');
  const detail = { outsider: 'possible bystander exposure', recording: 'possible recording', reluctance: 'possible reluctance or opt-out' };
  const yes = [...new Set(keys(ans).filter((k) => ans[k] === 'yes').map((k) => 'SECOND READER: ' + (k === '4' && risk ? detail[risk[1].toLowerCase()] : READER_WHY[k])))]; return { yes, complete: !clash && [1, 2, 3, 4, 5, 6].every((k) => ans[k]) }; }
function readerFails(text) { const c = readerCheck(text); return c.complete ? c.yes : [...c.yes, 'SECOND READER: no clear answer to every question']; }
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
function stripMoods(prose) { // {airi:shy} "line" -> {airi} "line"; md = [[id, mood, nth line of that speaker]]
  const md = []; const seen = {}; const out = String(prose || '').split('\n').map((para) => {
    const m = /^(\s*)\{(\w+)(?::(\w+))?\}/.exec(para); if (m) { const id = m[2]; seen[id] = (seen[id] || 0) + 1; const mood = (m[3] || '').toLowerCase(); if (mood && MOODS.includes(mood)) md.push([id, mood, seen[id]]); }
    return para.replace(/\{(\w+):\w*\}/g, '{$1}'); }).join('\n');
  return { prose: out, md }; }
function minorNear(S) { const sc = S.scene; return sc.here.some((h) => G.chars[h] && G.chars[h].role === 'minor') || occupiedByMinor(S, sc.place) || !!(G.places[sc.place] && G.places[sc.place].household); }
function hasSprites(id) { return !!(G.sprites && G.sprites[id] && G.romance.includes(id)); }
function artOK(id) { // r2.0.9: who may have pictures at all: the six, Yash, adult side cast with a card, and the family; never a child, never a hidden antagonist
  if (G.romance.includes(id) || id === 'yash' || (G.props && G.props[id])) return true; if (G.kin[id]) return G.kin[id].age >= 18;
  const c = G.chars[id]; return !!c && c.role !== 'minor' && c.role !== 'antagonist' && !c.knownAs && ['ally', 'npc'].includes(c.role) && ageOn(id, 1) >= 18; }
function sideSprite(S, id, mood) { // side cast on the VN stage: everyday outfit, their few poses, never charged or close
  if (G.romance.includes(id) || id === 'yash' || !artOK(id) || !G.sprites || !G.sprites[id]) return null; const poses = (G.sprites[id].outfits || {}).o1 || []; const M = G.sidePoses[id] || ['neutral'];
  let m = MOODS.includes(mood) && mood !== 'want' && mood !== 'afterglow' ? mood : 'neutral'; for (let k = 0; k < 4 && m; k++) { const n = M.indexOf(m) + 1; if (n && poses.includes(n)) return { src: `${G.artDir}${id}-o1-p${n}.webp`, kind: 'pose', outfit: 'o1', pose: n, mood: m }; m = NEAR[m]; }
  return poses.includes(1) ? { src: `${G.artDir}${id}-o1-p1.webp`, kind: 'pose', outfit: 'o1', pose: 1, mood: 'neutral' } : null; }
function yashMood(S, mood) { mood = MOODS.includes(mood) ? mood : 'neutral'; if (CHARGED.includes(mood) && (minorNear(S) || ((mood === 'want' || mood === 'afterglow') && S.scene.heat < 1))) return 'neutral'; return mood; }
function closeAny(S, id, mood, chatCap) { // the full close-up for the popup: her gated close-up, Yash's by mood, everyone else's one portrait
  if (hasSprites(id)) return closeFor(S, id, mood, chatCap); if (!artOK(id) || !G.sprites || !G.sprites[id]) return null; const A = G.sprites[id];
  const want = id === 'yash' ? (CLOSE[yashMood(S, mood)] || 1) : 1; const k = A.close.includes(want) ? want : A.close.includes(1) ? 1 : null; return k ? { src: `${G.artDir}${id}-e${k}.webp`, kind: 'close', mood: id === 'yash' ? yashMood(S, mood) : 'neutral' } : null; }
function o5Gate(S, id) { // After Dark: every intimacy gate at once (D4)
  const sc = S.scene; const p = G.places[sc.place];
  return sc.heat >= 2 && (sc.here.filter((h) => h !== 'yash').length === 1 || icGroup(S)) && sc.here.includes(id) && !minorNear(S)
    && !!p && (p.privacy === 'P1' || p.privacy === 'P2') && !p.noIntimate && placeIntimateOK(S, sc.place) === null
    && ['yes', 'diff'].includes(sc.will[id]) && !drunk(S, id) && !drunk(S, 'yash'); } /* r2.3.20: alone with Yash, or an agreed lab group where every woman here said yes (icGroup): the same set on the stage and in the cutaway */
function fitFor(S, id) { // chosen when she enters a scene, kept for the scene (except O5 by its gates)
  const sc = S.scene; const p = G.places[sc.place] || {}; const mo = dateOf(S.clock.day).getUTCMonth() + 1; const m = S.clock.min % 1440; const F = G.fitRules;
  if (p.noIntimate || minorNear(S)) return 'o1';
  if (p.privateRoom && m >= 1020 && G.sprites[id]?.outfits.o4?.length) return 'o4';
  if (F.beach.places.includes(sc.place) && F.beach.months.includes(mo)) return 'o2';
  if ((F.festival.places.includes(sc.place) || (sc.event && F.festival.events.includes(sc.event))) && F.festival.months.includes(mo)) return 'o3';
  if (((F.home[id] || []).includes(sc.place) && m >= 1020) || (sc.place === G.cal.home && m >= 1260 && sc.here.filter((h) => h !== 'yash').length === 1)) return 'o4';
  return 'o1'; }
function assignFits(S) { const sc = S.scene; sc.fit = sc.fit || {}; for (const id of sc.here) if (hasSprites(id) && !sc.fit[id]) sc.fit[id] = fitFor(S, id); }
function outfitOf(S, id) { const sc = S.scene; if (minorNear(S) || (G.places[sc.place] || {}).noIntimate) return 'o1'; if (o5Gate(S, id) && G.sprites[id]?.outfits.o5?.length) return 'o5'; return (sc.fit && sc.fit[id]) || fitFor(S, id); }
function moodGate(S, id, mood, chatCap) { // the nearest allowed mood
  mood = MOODS.includes(mood) ? mood : 'neutral'; const sc = S.scene;
  if (chatCap == null && minorNear(S) && CHARGED.includes(mood)) return mood === 'tease' || mood === 'flustered' ? 'happy' : 'neutral';
  if (mood === 'want' && (chatCap != null ? chatCap < 1 : sc.heat < 1)) return 'tender';
  if (mood === 'afterglow' && (chatCap != null ? chatCap < 2 : !(sc.acts.length && ['yes', 'diff'].includes(sc.will[id])))) return 'tender';
  return mood; }
const POSE = { neutral: 1, happy: 2, laugh: 3, shy: 4, excited: 5, think: 6, hurt: 7, sad: 8, tease: 9, tender: 10, want: 11, leave: 12, afterglow: 13, upset: 14, surprised: 5, flustered: 4, crying: 8 };
const NEAR = { laugh: 'happy', excited: 'happy', think: 'neutral', hurt: 'sad', sad: 'upset', want: 'tender', afterglow: 'tender', leave: 'neutral', surprised: 'excited', flustered: 'shy', crying: 'sad', tease: 'happy', tender: 'happy', shy: 'neutral', upset: 'neutral' };
const CLOSE = { neutral: 1, happy: 2, laugh: 3, shy: 4, excited: 5, think: 6, hurt: 7, sad: 8, tease: 9, tender: 10, want: 11, surprised: 12, afterglow: 13, upset: 14, flustered: 15, crying: 16, leave: 1 };
function spriteFor(S, id, mood) { // -> {src, kind: 'pose'|'close', outfit, pose, mood} or null (drawn portrait)
  if (!hasSprites(id)) return null; const A = G.sprites[id]; mood = moodGate(S, id, mood); const fit = outfitOf(S, id); const poses = (A.outfits[fit] || []);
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
  if (!w && room.length > 1 && icGroup(S)) for (const [li, l] of L.entries()) { if (!detectFams(actText([l])).some((f) => actsOK.some((a) => a.fam === f))) continue; const nm = room.filter((x) => (l.kind === 'speech' && l.who === x) || nameRe(x).test(actText([l]))); if (nm.length === 1 && ws.includes(nm[0])) { w = nm[0]; gi = li; break; } } /* r2.3.20b (review R320-04): with more than one woman here, also for an act tagged to one of them: "With Mio beside her, Yash kisses Airi" and "They kiss" name no single subject */ /* r2.3.20: in an agreed group the picture is hers only when the act's own line names her alone; one woman's picture never stands for two */
  if (!w) { why.r = room.length > 1 || ws.length > 1 ? (icGroup(S) ? 'no_subject' : 'not_eligible_group') : 'no_act'; return null; }
  if (!icGate(S, w)) { why.r = S.set.cg === false ? 'setting_off' : minorNear(S) ? 'minor_near' : 'not_eligible'; return null; }
  sc.ics = sc.ics || []; const fams = actsOK.filter((a) => a.who.includes(w)).map((a) => a.fam); const reg = (f) => (G.fam[f] || {}).reg || 0;
  const deep = fams.some((f) => reg(f) >= 2), pk = (l) => G.icPeak.test(normText(actText([l])));
  const cls = !sc.icPk && (deep || (sc.acts || []).some((f) => reg(f) >= 2)) && L.some(pk) ? 'peak' : sc.icPk ? 'after' : deep ? 'heat' : fams.includes('A') || !fams.includes('kiss') ? 'open' : 'kiss';
  if (cls === 'peak') sc.icPk = true; /* the rest of the scene is after, shown or not */
  if (sc.ics.length >= IC_MAX || (sc.ics.length === IC_MAX - 1 && cls !== 'peak' && cls !== 'after')) { why.r = 'cap'; return null; } /* the last one waits for the peak or what follows it */
  const moods = (P.md || []).filter((m) => m[0] === w).map((m) => m[1]); let k = null, shown = cls;
  if (o5Gate(S, w)) { for (const c of [cls, ...IC_NEXT[cls]]) { k = icList(S, w, c, moods, fams)[0]; if (k) break; } }
  else if (cls === 'kiss' && sc.heat >= 1 && !sc.ics.some((x) => /-e\d+$/.test(x))) { const c = closeFor(S, w, moods.includes('want') ? 'want' : 'tender'); if (c) { k = c.src.replace(/^.*\//, '').replace(/\.webp$/, ''); shown = 'soft'; } }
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
  return !!(G.voices || {})[w] && G.romance.includes(w) && ws.includes(w) && !sc.closed[w] && !!p && ['P1', 'P2'].includes(p.privacy) && !p.noIntimate && !minorNear(S) && !sc.violence && !S.today.violence && !drunk(S, 'yash')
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
function icSoon(S, id) { const sc = S.scene, p = G.places[sc.place]; return sc.heat >= 1 && sc.here.includes(id) && (sc.here.every((x) => x === 'yash' || x === id) || icGroup(S)) && !minorNear(S) && !!p && (p.privacy === 'P2' || p.privacy === 'P1') && !p.noIntimate && S.set.cg !== false; } /* a download order only: what shows is icPick's */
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
  for (const [id, c] of Object.entries(G.chars)) for (const [k, segs] of Object.entries((c.grid && c.grid.seg) || {})) for (const x of segs) { if (!(x[0] < x[1]) || (x[3] && !G.places[x[3]])) errs.push('bad routine segment ' + id + ' ' + k); if (segs.some((y) => y !== x && y[0] < x[1] && x[0] < y[1] && (!x[4] || !y[4] || x[4].some((d) => y[4].includes(d))))) errs.push('overlapping routine segments ' + id + ' ' + k); } /* r2.1.7 (R-08) */
  for (const [q, steps] of Object.entries(G.questNeed || {})) if (!G.quests[q]) errs.push('questNeed for unknown quest ' + q);
  { const S0 = fresh(1); for (const a of G.world.acts) for (const ln of a.lines) if (inferHeat(ln) || checkText(S0, ln, { heat: 0, who: [] }).length || gatedHits(S0, ln).length) errs.push('map line breaks a rule (' + a.id + '): ' + ln.slice(0, 40)); errs.push(...packFails(S0)); for (const k of keys(G.world.pins)) for (const c of (G.world.pins[k].places || [k])) { if (!G.places[c]) errs.push('map pin without a place ' + c); if (G.places[c].household || ['PL-HARUKA-HOME', 'PL-AKARI-HOME'].includes(c)) errs.push('a home that is not intimate is on the map ' + c); } } /* r2.1: pre-written lines pass the same checks at build time */
  for (const ev of G.events) if ((ev.who || []).filter((w) => G.romance.includes(w)).length > 3) errs.push('event with more than three women (cards for three only, A-19) ' + ev.id);
  { const pub = JSON.stringify([G.extras, G.kin, Object.values(G.chars).map((c) => [c.card, c.look, c.role, c.aliases]), G.sideLife, G.pulse, G.seeds, G.texture, G.anchors, G.txt]); const hit = gatedHits({ flags: {}, clues: [] }, pub); if (hit.length) errs.push('a spine-gated term sits in prompt data: ' + hit.join(', ')); } // A-08
  for (const [id, k] of Object.entries(G.kin)) if (!(k.age >= 18) || !k.re || !k.role) errs.push('kin without canon facts ' + id);
  for (const [id, x] of Object.entries(G.extras)) if (!(x.age >= 18) || !x.g || !x.role) errs.push('extra without canon facts ' + id);
  for (const [id, c] of Object.entries(G.chars)) if (!['antagonist', 'minor'].includes(c.role) && id !== 'vermas' && ageOn(id, 1) == null) errs.push('person without a canon age ' + id);
  for (const e of G.events) { if (!G.places[e.place]) errs.push('bad place ' + e.id); const txt = [e.brief, e.hook, e.offscreen, e.ping && e.ping.text].filter(Boolean).join(' '); for (const [re, flag] of G.gated) if (re.test(txt) && !['C03', 'C01'].includes(flag)) errs.push('gated term in brief ' + e.id);
    for (const id of [e.offFrom, e.ping && e.ping.from, e.after].filter(Boolean)) if (!G.chars[id]) errs.push('unknown person in ' + e.id); if (e.force && !e.slot) errs.push('forced event without slot ' + e.id); if (e.to > G.cal.playableTo && e.from <= G.cal.playableTo && e.force) errs.push('forced event past this release ' + e.id); }
  for (const e of G.events) if (e.offscreen && /^\w+ texts\b|\(or /i.test(e.offscreen)) errs.push('writer note in a missed-event text ' + e.id);
  const crowd = new Set((G.crowd || []).map((x) => x[0]));
  for (const [id, A] of Object.entries(G.sprites || {})) { if (crowd.has(id)) { if (G.chars[id] || !A || !A.outfits || Object.keys(A.outfits).some((o) => o !== 'o1') || (A.outfits.o1 || []).some((p) => p > (G.crowdPoses || []).length) || (A.close || []).length || (A.face || []).some((n) => n !== 1)) errs.push('crowd art beyond two everyday poses and one face ' + id); continue; } /* r2.0.13: crowd figures: o1 p1–p2 + f1, no close-up */ if (!artOK(id)) errs.push('pictures for someone who may not have them ' + id); if (A && A.outfits && !G.romance.includes(id) && Object.keys(A.outfits).some((o) => o !== 'o1' || id === 'yash' || G.kin[id])) errs.push('poses beyond the everyday outfit ' + id); if (!A || !A.outfits || !Array.isArray(A.close)) errs.push('bad sprite table ' + id); else for (const n of A.face || []) if (!A.close.includes(n)) errs.push('face icon without its close-up ' + id + '-f' + n); }
  for (const [id, v] of Object.entries(G.voices || {})) if (!G.romance.includes(id) || !G.chars[id] || G.chars[id].role !== 'romance' || !v || !v.clips) errs.push('a voice for someone who is not one of the six ' + id); /* r2.3.14 */
  for (const [id, ns] of Object.entries(G.ics || {})) { if (!G.romance.includes(id) || !G.chars[id] || G.chars[id].role !== 'romance') errs.push('intimate close-up for someone who is not one of the six ' + id); for (const n of ns) if (!G.icBeats[n]) errs.push('intimate close-up without a beat ' + id + '-ic' + n); } /* r2.2.9 */
  for (const [n, b] of Object.entries(G.icBeats || {})) if (!IC_NEXT[b.cls]) errs.push('intimate close-up beat with no kind ' + n);
  for (const [code, R] of Object.entries(G.regulars || {})) { if (!G.places[code]) errs.push('regulars at an unknown place ' + code); for (const [id] of R) if (!G.props[id] && (!G.chars[id] || G.chars[id].role === 'minor' || G.chars[id].role === 'antagonist')) errs.push('regular who may not be one ' + id); }
  for (const id of Object.keys(G.sideLife || {})) { if (!G.chars[id] || G.romance.includes(id) || G.chars[id].role === 'minor') errs.push('side life for someone outside the side cast ' + id); }
  for (const [k, v] of Object.entries(G.bgs)) { if (!G.places['PL-' + k.toUpperCase()]) errs.push('background for an unknown place ' + k); for (const x of v) if (x !== 'day' && !BG_VARIANTS.includes(x)) errs.push('unknown background variant ' + k + '-' + x); }
  for (const [c, routes] of Object.entries(G.clueRoutes)) for (const r of routes) if (!['free', 'overhear'].includes(r) && !G.events.some((e) => e.id === r)) errs.push('clue route to missing event ' + c + ' ' + r);
  return errs;
}

return { isoDate, todayOf, habits, habitGrams, labPast, associationStep, associationChoices, associationRoles, associationPrep, associationProtected, associationInvited, associationBrief, READER_LIMIT, stageTurn, commitTurn, advanceRequested, turnContext, turnProposal, useTexture, quietLine, voiceGate, voiceCue, MARK_RE, unmark, restyle, faceMood, labState, labWhy, labPlaces, labSection, groupOpen, groupSignals, LAB_SLOT, numCand, numMissed, unkeptText, unkeptLine, icGate, icGroup, icShowOK, icPick, icList, icSoon, IC_MAX, artNeeds, delta, patchOf, snapView, hasUndo, undoPoints, undoAt, packUndo, unpackUndo, undoForSave, inflateUndo, UNDO_KEEP, firstName, rainNow, skyNow, placeSteps, resolvePlace, homeShut, homeKnown, numberSwap, datedOnRecord, romExists, nickOK, firstMet, planFor, factEvidence, learnsCheck, awareOf, learn, romFact, factOK, notebook, bondSummary, circumstances, memKind, pickMem, awareLines, povLeaks, coverNoticed, growthLines, logPlan, romTalkOK, card, readerCheck, refusalOf, revealFails, lastPlaceOut, pickCard, belowTierRequired, closeAt, avoidOK, markTam, packContext, packsOn, packFor, packOpen, packReply, packFails, partOfDay, favourDue, energyOf, setEnergy, pinOf, placeArea, curArea, pinShown, pinPlace, travelTo, mapWhere, whoAt, scenesLeft, talkOK, actsAt, mapAdvance, mapNext, mapMode, mapGo, mapAct, mapTalk, normText, heatScan, scriptLines, actText, consentScan, quoteShown, guardFails, textOK, readerPrompt, readerFails, needsReader, countReal, clueOK, gatedHits, secretFails, restMotifs, extraFor, extraSprite, persona, strengthNote, scholarshipMail, hash, rr, dateOf, dow, fmtDate, arcOf, slotOf, hhmm, hm24, parseClock, isWeekday, ageOn, fresh, load, merge, snapshot, restore, placeOpen, whereIs, reachable, visibleFams, allowedCards, gatePacket, inferHeat, detectFams, checkText, checkSentence, parseReply, repair, applyReply, evalNeeds, dueEvents, requiredHandoff, mapEvents, openHub, hubChosen, forcedEvent, nextSlot, startDay, openScene, closeScene, tick, statusLine, readRoom, journal, audit, finalMenu, checkHubOptions, routeTyped, applyLeverage, buildPrompt, tok, BUDGET, validateBackup, sha, validateGame, evById, ceil, drunk, planDue, ADDED, chatThread, hasContact, chatContacts, chatStatus, chatHeatCap, parseChat, checkChat, applyChat, chatSend, chatPrompt, chatTick, familyPing, weatherOf, ledgerFor, seenOnPage, isHoliday, mondayOf, isOpenDay, weekChoices, needWeekPick, setWeekPick, montagePlan, focusOptions, applyFocus, runMontage, recordA24, permCheck, companionOK, textsFor, leakFails, phoneSection, knowsText, ageClaims, ageFails, turnMinutes, repairSave, famWho, cleanChat, peopleSection, MOODS, stripMoods, minorNear, hasSprites, o5Gate, fitFor, assignFits, outfitOf, moodGate, spriteFor, closeFor, closeBeatOK, guessMood, countUse, bgFor, faceFor, shotFor, artOK, sideSprite, closeAny, regularsNow, aroundLine, lifeOf, textureSeed, textureOK };
})();
