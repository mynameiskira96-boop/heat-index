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
const classDay = (day) => isWeekday(day) && day >= G.cal.classFrom && !(G.cal.summerBreak && day >= G.cal.summerBreak.from); /* r3.0.1: Yash's class days (none in the summer break) */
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
function load(saved) { const f = fresh(saved && saved.slot, saved && saved.set); const s = merge(f, saved); s.seed = saved.seed || f.seed; s.set.dial = 'Full'; s.set.read = 'vn'; liveMenu(s); const out = repairSave(s); bondInit(out); if (!out.phone || !out.phone.threads || out.phone.lh == null || out.phone.lh !== legacyHash(out)) normalizePhone(out); return out; } /* r2.13.0: the phone is kept when the old stores are exactly as it last wrote them; otherwise (a save from r2.12.x or older, or one an older release changed) it is rebuilt from them */
function normalizePhone(S) { /* r2.12.1 phone step 1 (ARCHITECTURE-WORLD §4): one store, S.phone = {v, threads: {id: {m, …thread state}}}, rebuilt from the legacy stores (S.chats threads + S.msgs inbox). Pure and idempotent: the same legacy gives the same phone. r2.12.1 still reads the legacy stores; this copy is written beside them at every load and save, so r2.13.0 can switch reads and any release can roll back */
  const threads = {}; const T = (id) => (threads[id] = threads[id] || { m: [] });
  for (const [id, th] of Object.entries(S.chats || {})) { const t = T(id); for (const [k, v] of Object.entries(th)) if (k !== 'm') t[k] = clone(v); for (const x of th.m || []) t.m.push(clone(x)); }
  let seq = 0; for (const x of S.msgs || []) { if (!x || !x.from) continue; const t = T(x.from); t.m.push(Object.assign(clone(x), { d: x.d, min: x.min || 0, f: x.from, t: x.text, inbox: 1, seq: ++seq })); } /* r2.13.0: every field of the old message kept (from/text too), numbered in order */
  for (const t of Object.values(threads)) t.m.sort((a, b) => a.d * 1440 + (a.min || 0) - (b.d * 1440 + (b.min || 0)) || (a.inbox ? 1 : 0) - (b.inbox ? 1 : 0));
  S.phone = { v: 1, threads, seq }; return S.phone; }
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

