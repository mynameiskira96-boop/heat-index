/* HEAT INDEX platform layer: Claude calls (sample), cloud saves (db+user), device copy (localStorage), backups (downloads). */
const IO = (() => {
let sample = null, db = null, user = null, dl = null, uid = null, ready = false;
const device = (() => { try { let d = localStorage.getItem('hi:device'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10); localStorage.setItem('hi:device', d); } return d; } catch (e) { return 'd' + Math.random().toString(36).slice(2, 10); } })();
async function init() {
  const c = window.claude; if (!c || !c.use) { ready = true; return { sample: false, db: false, dl: false, viewer: false }; }
  const get = (n) => c.use(n).catch(() => null);
  [sample, db, user, dl] = await Promise.all([get('sample'), get('db'), get('user'), get('downloads')]);
  if (user && user.id) uid = await user.id().catch(() => null);
  ready = true; return { sample: !!sample, db: !!(db && uid), dl: !!dl, viewer: true };
}
/* ---- model call ---- */
const TIERS = { quick: { modelTier: 'quick' }, light: { modelTier: 'quick' }, balanced: { modelTier: 'default', model: 'claude-sonnet-5-5', effort: 'low' }, best: { modelTier: 'complex' } };
function write(prompt, o) { if (!sample) return Promise.reject({ code: 'not_granted', message: 'no sample' }); const opts = { cache: false, onText: o.onText, signal: o.signal }; Object.assign(opts, TIERS[o.tier] || TIERS.balanced); /* r2.0.16 (B-L1, owner D-1): Light = quick; Standard = the default model at low effort; Best = complex; texts, montage and the reader on quick */ return sample(prompt, opts); }
/* ---- device copy ---- */
const LK = (k) => `hi:r1:s${k}`;
function lsGet(k) { try { const s = localStorage.getItem(LK(k)); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function lsSet(k, obj) { try { localStorage.setItem(LK(k), JSON.stringify(obj)); return true; } catch (e) { return false; } }
function lsDel(k) { try { localStorage.removeItem(LK(k)); } catch (e) {} }
function lsUsage() { try { let n = 0; for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); n += key.length + (localStorage.getItem(key) || '').length; } return n * 2; } catch (e) { return 0; } }
const DEVICE_LOG = 150, CHUNK = 20, PART = 180000;
function deviceSave(S) {
  const base = Math.max(0, S.log.length - DEVICE_LOG);
  const st = Object.assign({}, S, { log: undefined }); const obj = { st, logBase: base, log: S.log.slice(base), saveNo: S.meta.saveNo, at: Date.now() };
  let ok = lsSet(S.slot, obj), trimmed = false; // r2.0.5: shed old undo points before shedding story (F1)
  for (const [n, keep] of [[150, 3], [60, 1], [40, 0]]) { if (ok) break; trimmed = true; const tail = S.log.slice(-n); let k = 0; obj.log = tail.slice().reverse().map((e) => (e.snap && k++ < keep ? e : stripSnap(e))).reverse(); obj.logBase = S.log.length - obj.log.length; ok = lsSet(S.slot, obj); }
  return { ok, bytes: lsUsage(), trimmed };
}
const stripSnap = (e) => { const o = Object.assign({}, e); delete o.snap; return o; };
/* ---- cloud: head → parts (double-buffered) → chunks ---- */
const path = (k, name) => `data/users/${uid}/s${k}-${name}`;
let queue = Promise.resolve(); const dirty = {}; // slot → first dirty log index
function markDirty(slot, from) { dirty[slot] = Math.min(dirty[slot] == null ? Infinity : dirty[slot], from); }
function cloudOK() { return !!(db && uid); }
async function readHead(k) { if (!cloudOK()) return null; const snap = await db.doc(path(k, 'head')).get(); return snap.exists ? snap.data() : null; }
function cloudSave(S, force) { /* r2.1.7 (ST-3): the job works on one frozen copy (state + log) taken now; only the save number is read live (the job before it may have moved it) */
  const F = { slot: S.slot, st: Object.assign({}, S, { log: undefined, meta: Object.assign({}, S.meta) }), log: S.log.map(stripSnap), meta: S.meta, day: S.clock.day, place: S.scene.place }; F.stJson = JSON.stringify(F.st);
  const job = queue.then(() => doCloudSave(F, force)); queue = job.catch(() => {}); return job;
}
async function doCloudSave(F, force) {
  if (!cloudOK()) return { ok: false, reason: 'offline' };
  const k = F.slot; const head = db.doc(path(k, 'head'));
  const lease = await head.acquire({ holder: device, ttlMs: 20000 }).catch(() => ({ acquired: true }));
  if (lease && lease.acquired === false) return { ok: false, reason: 'busy' };
  const cur = await head.get(); const h = cur.exists ? cur.data() : null;
  if (h && !force && h.saveNo !== F.meta.saveNo) return { ok: false, reason: 'conflict', head: h };
  const L = F.log; const d0 = dirty[k]; const from = Math.min(d0 == null ? 0 : d0, h ? h.chunks * CHUNK : 0);
  const nChunks = Math.ceil(L.length / CHUNK);
  for (let c = Math.floor(from / CHUNK); c < nChunks; c++) await db.doc(path(k, 'log-' + c)).set({ e: L.slice(c * CHUNK, (c + 1) * CHUNK) });
  const st = F.stJson; const dv = force ? lsGet(k) : null; /* r2.1.7 (ST-4): "Keep this one" takes a number above the cloud head, this game and the device copy */
  const no = force ? Math.max(F.meta.saveNo || 0, h ? h.saveNo : 0, dv && dv.saveNo != null ? dv.saveNo : 0) + 1 : F.meta.saveNo + 1;
  const gen = h && (h.gen === 0 || h.gen === 1) ? 1 - h.gen : no % 2; const parts = Math.ceil(st.length / PART) || 1; /* never overwrite the parts the head points to */
  for (let i = 0; i < parts; i++) await db.doc(path(k, `st${gen}-${i}`)).set({ d: st.slice(i * PART, (i + 1) * PART) });
  const next = { saveNo: no, gen, parts, chunks: nChunks, logLen: L.length, at: Date.now(), device, day: F.day, place: F.place, hash: E.sha(st) };
  await head.set(next); F.meta.saveNo = next.saveNo; dirty[k] = dirty[k] === d0 ? L.length : Math.min(dirty[k] == null ? L.length : dirty[k], L.length); /* a rewind marked during this job stays marked */ return { ok: true, saveNo: next.saveNo };
}
async function cloudLoad(k, h) {
  h = h || await readHead(k); if (!h) return null;
  let st = ''; for (let i = 0; i < h.parts; i++) { const p = await db.doc(path(k, `st${h.gen}-${i}`)).get(); if (!p.exists) return null; st += p.data().d; }
  if (E.sha(st) !== h.hash) return null;
  const S = JSON.parse(st); S.log = [];
  for (let c = 0; c < h.chunks; c++) { const d = await db.doc(path(k, 'log-' + c)).get(); if (d.exists) S.log.push(...d.data().e); }
  S.log = S.log.slice(0, h.logLen); S.meta.saveNo = h.saveNo; return S;
}
async function cloudDelete(k) { if (!cloudOK()) return; const h = await readHead(k); if (!h) return; await db.doc(path(k, 'head')).delete(); }
/* ---- slots ---- */
async function slotInfo() {
  const out = {}; for (const k of [1, 2, 3]) { const dv = lsGet(k); let h = null; try { h = await readHead(k); } catch (e) {} const ds = dv ? dv.saveNo : -1, cs = h ? h.saveNo : -1; out[k] = cs < 0 && ds < 0 ? null : { saveNo: Math.max(cs, ds), day: cs >= ds ? h.day : dv.st.clock.day, place: cs >= ds ? h.place : dv.st.scene.place, src: cs >= ds ? 'cloud' : 'device' }; }
  return out;
}
async function loadSlot(k) {
  const dv = lsGet(k); let h = null; try { h = await readHead(k); } catch (e) {}
  const ds = dv ? dv.saveNo : -1, cs = h ? h.saveNo : -1;
  if (cs > ds) { const S = await cloudLoad(k, h); if (S) { dirty[k] = S.log.length; return S; } }
  if (!dv) return null;
  const S = dv.st; let older = [];
  if (dv.logBase > 0 && h) { const full = await cloudLoad(k, h).catch(() => null); if (full) older = full.log.slice(0, dv.logBase); }
  S.log = older.concat(dv.log); if (dv.logBase > 0 && !older.length) S.meta.logGap = dv.logBase; dirty[k] = cs < ds ? 0 : S.log.length; return S;
}
async function deleteSlot(k) { lsDel(k); await cloudDelete(k).catch(() => {}); }
/* ---- backups ---- */
function backupObj(slots) { return { format: 'HEATINDEX-SAVE', game: GAME.id, v: 1, appv: APPV, at: new Date().toISOString(), slots, hash: E.sha(JSON.stringify(slots)) }; }
async function download(name, text) { if (!dl) return { ok: false }; try { await dl.save({ filename: name, data: text }); return { ok: true }; } catch (e) { return { ok: false, code: e && e.code }; } }
return { init, write, deviceSave, cloudSave, loadSlot, slotInfo, deleteSlot, backupObj, download, markDirty, cloudOK, lsUsage, device, readHead, get hasSample() { return !!sample; }, get hasDl() { return !!dl; } };
})();
