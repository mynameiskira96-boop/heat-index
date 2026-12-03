/* HEAT INDEX platform layer: Claude calls (sample), cloud saves (db+user), device copy (localStorage), backups (downloads). */
const IO = (() => {
let sample = null, db = null, user = null, dl = null, uid = null, ready = false;
const preview = typeof PREVIEW !== 'undefined' && PREVIEW;
const storageKey = (key) => preview ? 'hi:association-preview:' + key : key;
const local = {
  getItem: (key) => localStorage.getItem(storageKey(key)),
  setItem: (key, value) => localStorage.setItem(storageKey(key), value),
  removeItem: (key) => localStorage.removeItem(storageKey(key)),
};

const device = (() => { try { let d = local.getItem('hi:device'); if (!d) { d = 'd' + Math.random().toString(36).slice(2, 10); local.setItem('hi:device', d); } return d; } catch (e) { return 'd' + Math.random().toString(36).slice(2, 10); } })();
async function init() {
  const c = window.claude; if (!c || !c.use) { ready = true; return { sample: false, db: false, dl: false, viewer: false }; }
  const get = (n) => c.use(n).catch(() => null);
  [sample, db, user, dl] = await Promise.all([get('sample'), preview ? null : get('db'), preview ? null : get('user'), get('downloads')]);
  if (user && user.id) uid = await user.id().catch(() => null);
  ready = true; return { sample: !!sample, db: !!(db && uid), dl: !!dl, viewer: true };
}
/* ---- model call ---- */
let effortLow = false; const TIERS = { quick: { modelTier: 'quick' }, light: { modelTier: 'quick' }, balanced: { modelTier: 'default', model: 'claude-sonnet-5-5', effort: 'low' }, best: { modelTier: 'complex' } };
function write(prompt, o) { if (!sample) return Promise.reject({ code: 'not_granted', message: 'no sample' }); const opts = { cache: false, onText: o.onText, signal: o.signal }; Object.assign(opts, TIERS[o.tier] || TIERS.balanced); if (o.effort && opts.effort && !effortLow) opts.effort = o.effort; /* r3.2.2: the Effort setting (Standard writer only) */ /* r2.0.16 (B-L1, owner D-1): Light = quick; Standard = the default model at low effort; Best = complex; texts, montage and the reader on quick */ const run = () => sample(prompt, opts).catch((e) => { if (!opts.effort || opts.effort === 'low' || (e && e.code === 'cancelled')) throw e; const o2 = Object.assign({}, opts, { effort: 'low' }); return sample(prompt, o2).then((r) => { effortLow = true; opts.effort = 'low'; return r; }, () => { throw e; }); }); /* r3.2.2: a call refused at medium effort is tried once at low; if low works, medium is not asked again this session */
  if (!trailOn) return run(); const t0 = Date.now(); const ent = { at: new Date().toISOString(), tier: o.tier || 'balanced', effort: opts.effort || '-', kind: o.kind || '', cut: o.cut || null, promptChars: String(prompt).length, prompt: String(prompt).slice(0, TRAIL_PROMPT) };
  return run().then((r) => { ent.ms = Date.now() - t0; ent.effort = opts.effort || '-'; ent.reply = String((r && r.text) || '').slice(0, TRAIL_REPLY); trailPush(ent); return r; }, (e) => { ent.ms = Date.now() - t0; ent.error = (e && e.code) || 'error'; ent.reply = String((e && e.text) || '').slice(0, TRAIL_REPLY); trailPush(ent); throw e; }); }
/* r2.2.6 (Codex C-03/B-01): an opt-in debug trail of the last calls, kept on this device only (never in the save, never sent anywhere); the owner exports it for a review */
const TRAIL_K = 'hi:trail', TRAIL_N = 40, TRAIL_FULL = 6, TRAIL_PROMPT = 34000, TRAIL_REPLY = 8000; /* r2.4.3: a whole lab scene; only the newest six keep their prompts (storage) */ let trailOn = false; try { trailOn = local.getItem('hi:trail:on') === '1'; } catch (e) {}
function trailGet() { try { return JSON.parse(local.getItem(TRAIL_K) || '[]'); } catch (e) { return []; } }
function trailSave(a) { try { while (a.length > TRAIL_N) a.shift(); a.slice(0, Math.max(0, a.length - TRAIL_FULL)).forEach((x) => { if (x && x.prompt) delete x.prompt; }); if (lsUsage() > 3.4e6) { a.splice(0, Math.max(0, a.length - 2)); } local.setItem(TRAIL_K, JSON.stringify(a)); } catch (e) { try { local.removeItem(TRAIL_K); } catch (e2) {} } }
function trailPush(ent) { if (!trailOn) return; const a = trailGet(); a.push(ent); trailSave(a); }
function trailNote(o, kind) { if (!trailOn) return; const a = trailGet(); const l = kind ? a.findLast((entry) => entry.kind === kind) : a[a.length - 1]; if (!l || l.outcome) return; Object.assign(l, o); trailSave(a); }
function trailMedia(o) { if (!trailOn) return; const a = trailGet(); const l = [...a].reverse().find((x) => x.kind === 'scene'); if (!l) return; l.media = Object.assign(l.media || {}, o); const ks = Object.keys(l.media); if (ks.length > 12) delete l.media[ks[0]]; trailSave(a); } /* r2.3.20: what the page showed for the newest scene call (cutaway requested/shown), bounded, device only */
function setTrail(on) { trailOn = !!on; try { if (on) local.setItem('hi:trail:on', '1'); else { local.removeItem('hi:trail:on'); local.removeItem(TRAIL_K); } } catch (e) {} }
/* ---- device copy ---- */
/* r2.2.4 (A-24, ST-6/PERF-4): the device copy holds the state, the last 150 pages and the undo points as differences (small at any length of game).
   When the phone's storage is full, the other slots are packed first (LZW, about a fifth of the size), then this slot. A packed copy starts with ZK. */
const LK = (k) => `hi:r1:s${k}`, ZK = '\u0002hz1';
function lz(s) { /* LZW over UTF-16 units; output 15 bits per character (+32: no control characters, no surrogates) */
  const out = []; let acc = 0, nb = 0; const put = (v, bits) => { for (let b = bits - 1; b >= 0; b--) { acc = (acc << 1) | ((v >>> b) & 1); if (++nb === 15) { out.push(acc + 32); acc = 0; nb = 0; } } };
  const W = (nd) => 32 - Math.clz32(nd - 1); const root = new Map(); let nd = 3, prev = null, i = 0; const n = s.length;
  while (i < n) { const c0 = s.charCodeAt(i); let node = root.get(c0), len = 1, lit = !node;
    if (lit) { put(c0 < 256 ? 0 : 1, W(nd)); put(c0, c0 < 256 ? 8 : 16); } else { let j = i + 1; while (j < n) { const nx = node.k.get(s.charCodeAt(j)); if (!nx) break; node = nx; j++; } len = j - i; put(node.c, W(nd)); }
    if (prev) { if (!prev.k.has(c0)) prev.k.set(c0, { c: nd, k: new Map() }); nd++; }
    if (lit) { node = { c: nd++, k: new Map() }; root.set(c0, node); }
    prev = node; i += len; }
  put(2, W(nd)); if (nb) out.push((acc << (15 - nb)) + 32);
  let r = ''; for (let a = 0; a < out.length; a += 8192) r += String.fromCharCode.apply(null, out.slice(a, a + 8192)); return r;
}
function unlz(s) { let p = 0, cur = 0, left = 0; const get = (bits) => { let v = 0; for (let b = 0; b < bits; b++) { if (!left) { if (p >= s.length) throw new Error('packed copy ends early'); cur = s.charCodeAt(p++) - 32; left = 15; } left--; v = (v << 1) | ((cur >>> left) & 1); } return v; };
  const W = (nd) => 32 - Math.clz32(nd - 1); const dict = []; const parts = []; let nd = 3, prev = null;
  for (;;) { const t = get(W(nd)); if (t === 2) break; let str, lit = false;
    if (t < 2) { str = String.fromCharCode(get(t ? 16 : 8)); lit = true; } else { str = dict[t]; if (str === undefined) throw new Error('packed copy is damaged'); }
    if (prev !== null) dict[nd++] = prev + str[0]; if (lit) dict[nd++] = str; parts.push(str); prev = str; }
  return parts.join('');
}
function lsRaw(k) { try { return local.getItem(LK(k)); } catch (e) { return null; } }
function lsGet(k) { try { const s = local.getItem(LK(k)); return s ? JSON.parse(s.startsWith(ZK) ? unlz(s.slice(ZK.length)) : s) : null; } catch (e) { return null; } }
function lsSet(k, obj, z) { try { const s = JSON.stringify(obj); local.setItem(LK(k), z ? ZK + lz(s) : s); return true; } catch (e) { return false; } }
function lsDel(k) { try { local.removeItem(LK(k)); } catch (e) {} }
function lsUsage() { try { let n = 0; for (let i = 0; i < localStorage.length; i++) { const key = localStorage.key(i); n += key.length + (localStorage.getItem(key) || '').length; } return n * 2; } catch (e) { return 0; } }
function packIdle(except) { let n = 0; for (const k of [1, 2, 3]) { if (k === except) continue; const raw = lsRaw(k); if (!raw || raw.startsWith(ZK)) continue; try { local.setItem(LK(k), ZK + lz(raw)); n++; } catch (e) {} } return n; } /* the slots not being played change only when played, so packing them is a one-off */
const DEVICE_LOG = 150, CHUNK = 20, PART = 180000;
const LAB = 'lab'; /* r2.3.8 "Scene Lab": a lab game is written only to its own device key, a story game never to it, and neither crosses over */
const labMismatch = (S) => !!(S && S.lab) !== (S && S.slot === LAB);
function deviceSave(S) {
  if (labMismatch(S)) return { ok: false, bytes: lsUsage(), trimmed: false, packed: false, refused: 'lab' };
  if (!S.lab) E.mirrorPhone(S); /* r2.13.0 phone step 2: the phone is the store; r3.1.1: the old stores are saved empty, lh over them, so r3.0.2 keeps the phone on rollback */
  const base = Math.max(0, S.log.length - DEVICE_LOG); const undo = E.undoForSave(S).filter((u) => u[0] >= base).map((u) => [u[0] - base, u[1], u[2]]);
  const gap = S.meta.logGap || 0; const st = Object.assign({}, S, { log: undefined, meta: Object.assign({}, S.meta) }); delete st.meta.logGap; /* r2.3.2 (Codex R231-SV1): logBase is where the copy's first page sits in the whole history, so pages already missing stay missing through any number of device saves and reloads (r2.3.1 wrote 0 for a copy that was itself a tail) */
  const obj = { st, logBase: gap + base, log: S.log.slice(base).map(stripSnap), undo, saveNo: S.meta.saveNo, at: Date.now() };
  let ok = lsSet(S.slot, obj), trimmed = false, packed = false;
  if (!ok && packIdle(S.slot)) ok = lsSet(S.slot, obj);
  if (!ok) { packed = true; ok = lsSet(S.slot, obj, true); }
  for (const n of [DEVICE_LOG, 60, 40]) { if (ok) break; trimmed = true; obj.undo = []; obj.log = S.log.slice(-n).map(stripSnap); obj.logBase = gap + S.log.length - obj.log.length; ok = lsSet(S.slot, obj, true); } /* undo points go before story */
  return { ok, bytes: lsUsage(), trimmed, packed };
}
const ackPage = Math.random().toString(36).slice(2, 8), ackUp = {}; let ackN = 0; /* r2.3.7 (Codex R235-SV1, slow read): lineage tokens of this open page; ackUp[t] = the token the game carried when t was given */
const ackFrom = (t, want) => { for (let i = 0; t && i < 10000; i++) { if (t === want) return true; t = ackUp[t]; } return false; }; /* the copy descends from the frozen game: its token is that job's, or a later job's frozen from a game that carried it */
const gameSig = (st, pages) => { const o = Object.assign({}, st); delete o.meta; delete o.log; return JSON.stringify(o) + '\u0001' + JSON.stringify((pages || []).map(stripSnap)); }; /* the game itself: state without meta, pages without undo points */
function devHolds(dv, F) { if (ackFrom(((dv.st || {}).meta || {}).ack, F.ack)) return true; const n = (dv.log || []).length, total = (dv.logBase || 0) + n, fTotal = (F.st.meta.logGap || 0) + F.log.length; if (total !== fTotal || n > F.log.length) return false; return gameSig(dv.st, dv.log) === gameSig(JSON.parse(F.stJson), F.log.slice(F.log.length - n)); } /* r2.3.7: proof is the payload, never the order of writes: the phone copy is the frozen game itself, or a game played on from it (later turns, Undo, settings). A game reopened from an older copy carries neither, so its read mark proves nothing */
function devJoin(k, seed, no, wid, F) { let raw = null; try { raw = local.getItem(LK(k)); } catch (e) {} const dv = raw && lsGet(k); if (!dv || !dv.st || dv.st.seed !== seed || (dv.saveNo || 0) >= no || !devHolds(dv, F)) return; dv.saveNo = no; dv.st.meta = Object.assign({}, dv.st.meta, { saveNo: no, hw: wid }); lsSet(k, dv, raw.startsWith(ZK)); } /* r2.3.5: the device copy of the same game learns the save it just made, so a quick Title → Continue is not read as another device's game; r2.3.7: only a copy that holds that game */
const stripSnap = (e) => { if (!e || !(e.snap || e.snapD || e.snapS)) return e; const o = Object.assign({}, e); delete o.snap; delete o.snapD; delete o.snapS; return o; };
function attachUndo(S, list, off) { for (const u of list || []) { const e = S.log[u[0] + off]; if (!e || !Array.isArray(u) || !u[2]) continue; if (u[1] === 'S') e.snapS = u[2]; else e.snapD = u[2]; } return E.unpackUndo(S); }
/* ---- cloud: head → parts (double-buffered) → chunks ---- */
const path = (k, name) => `data/users/${uid}/s${k}-${name}`;
const dat = (snap) => JSON.parse(JSON.stringify(snap.data())); /* r2.8.2b: the platform can hand back locked (frozen) objects; the game works on its own copy (undo points failed on them: owner, slot 1) */
let queue = Promise.resolve(); const dirty = {}, marks = {};
function markDirty(slot, from) { dirty[slot] = Math.min(dirty[slot] == null ? Infinity : dirty[slot], from); marks[slot] = (marks[slot] || 0) + 1; }
function cloudOK() { return !!(db && uid); }
async function readHead(k) { if (!cloudOK()) return null; const snap = await db.doc(path(k, 'head')).get(); return snap.exists ? dat(snap) : null; }
function cloudSave(S, force) { if (S && (S.lab || S.slot === LAB)) return Promise.resolve({ ok: false, reason: 'lab' }); /* r2.3.8: the lab never reaches the cloud */ E.mirrorPhone(S); /* r2.13.0 phone step 2 */ /* r2.1.7 (ST-3): the job works on one frozen copy (state + log + undo points) taken now; only the save number is read live (the job before it may have moved it) */
  const undo = JSON.parse(JSON.stringify(E.undoForSave(S))); while (undo.length > 1 && JSON.stringify(undo).length > PART) undo.shift(); /* r2.2.4: the undo points travel too, oldest dropped first if they would not fit one document */
  const d0 = dirty[S.slot]; const fz = force || d0 == null ? 0 : Math.floor(Math.max(0, d0) / CHUNK) * CHUNK; /* r2.2.5 (Codex SV-02): the pages this job writes are copied now, so a page changed while it waits is not saved half-changed */
  const F = { mk: marks[S.slot] || 0, slot: S.slot, st: Object.assign({}, S, { log: undefined, meta: Object.assign({}, S.meta) }), log: S.log.map((e, i) => (i >= fz ? JSON.parse(JSON.stringify(stripSnap(e))) : stripSnap(e))), undo, meta: S.meta, day: S.clock.day, place: S.scene.place }; if (force) { delete F.st.meta.logCut; delete F.st.meta.logGap; } /* r2.3.1 (Codex R23-SV2): the history the player chose is whole as written */ delete F.st.meta.ack; F.stJson = JSON.stringify(F.st); F.ack = ackPage + '.' + (++ackN); ackUp[F.ack] = S.meta.ack || null; S.meta.ack = F.ack; /* r2.3.7: the open game (and every phone copy written from it from now on) carries this job's token; the cloud copy never does */
  const job = queue.then(() => doCloudSave(F, force)); queue = job.catch(() => {}); return job;
}
async function doCloudSave(F, force) {
  if (!cloudOK()) return { ok: false, reason: 'offline' };
  const k = F.slot; const head = db.doc(path(k, 'head'));
  const lease = await head.acquire({ holder: device, ttlMs: 20000 }).catch(() => ({ acquired: true }));
  if (lease && lease.acquired === false) return { ok: false, reason: 'busy' };
  const cur = await head.get(); const h = cur.exists ? dat(cur) : null;
  if (h && !force && (h.saveNo !== F.meta.saveNo || !h.w || !F.meta.hw || h.w !== F.meta.hw)) return { ok: false, reason: 'conflict', head: h }; /* r2.3 (owner 2026-11-18: fresh game, clean save break): a cloud save joins only the very history it came from. A head or a game without a write id is unproven and goes to the player's choice, never joined by its save number (r2.2.8 still allowed that for older saves) */
  if (h && !force && (F.st.meta.logCut || F.st.meta.logGap)) return { ok: false, reason: 'partial', head: h }; /* r2.2.7 (Codex SV-01b): missing history stays missing however long the copy grows; only recovery (fillGap) or the player's explicit choice clears it */ /* r2.2.5 (Codex SV-01): a copy missing pages never replaces a longer cloud save without the player's say-so */
  const dv = force ? lsGet(k) : null; /* r2.1.7 (ST-4): "Keep this one" takes a number above the cloud head, this game and the device copy */
  const no = force ? Math.max(F.meta.saveNo || 0, h ? h.saveNo : 0, dv && dv.saveNo != null ? dv.saveNo : 0) + 1 : F.meta.saveNo + 1; const wid = no + ':' + device + ':' + Math.random().toString(36).slice(2, 8); /* r2.2.8: unique, so a slot deleted and saved again never repeats an id */
  const L = F.log; const d0 = dirty[k]; const from = force ? 0 : Math.min(d0 == null ? 0 : d0, h ? h.chunks * CHUNK : 0); /* r2.2.7 (Codex SV-01a): a forced save writes the chosen copy's whole page sequence; the other head's pages may be another branch */
  const nChunks = Math.ceil(L.length / CHUNK); const c0 = Math.floor(from / CHUNK); const cw = [];
  const st = F.stJson;
  const gen = h && (h.gen === 0 || h.gen === 1) ? 1 - h.gen : no % 2; const parts = Math.ceil(st.length / PART) || 1; /* never overwrite the parts the head points to */
  for (let i = 0; i < parts; i++) await db.doc(path(k, `st${gen}-${i}`)).set({ d: st.slice(i * PART, (i + 1) * PART) });
  if (F.undo.length) await db.doc(path(k, `u${gen}`)).set({ w: wid, u: F.undo });
  /* r2.2.5 (Codex SV-01): pages go after the state (an interrupted state write leaves every page as the last save had it), and a page chunk the last save still needs is copied aside (logp-) before it is rewritten, so the last save stays whole whichever write fails */
  for (let c = 0; c < c0 && c < nChunks; c++) cw.push(h && Array.isArray(h.cw) && h.cw[c] != null ? h.cw[c] : null);
  for (let c = c0; c < nChunks; c++) { const was = h && !force && Array.isArray(h.cw) && h.cw[c] != null && Math.min(h.logLen, (c + 1) * CHUNK) <= (d0 == null ? 0 : d0) ? h.cw[c] : null; /* r2.2.4 (A-25, ST-2): each page chunk names the saves whose pages it holds (this one, and the last one when only new pages were added); the head lists them, so pages from an interrupted save after a rewind are never read as the last save's */
    if (!was && h && Array.isArray(h.cw) && h.cw[c] != null && c < h.chunks) { const cur = await db.doc(path(k, 'log-' + c)).get().catch(() => null); const x = cur && cur.exists ? dat(cur) : null; if (x && holds(x, h.cw[c])) await db.doc(path(k, 'logp-' + c)).set(x); }
    await db.doc(path(k, 'log-' + c)).set({ e: L.slice(c * CHUNK, (c + 1) * CHUNK), w: wid, v: was ? [wid, was] : [wid] }); cw.push(wid); }
  const next = { saveNo: no, w: wid, gen, parts, chunks: nChunks, logLen: L.length, at: Date.now(), device, day: F.day, place: F.place, hash: E.sha(st), cw }; if (F.undo.length) next.uw = wid;
  await head.set(next); F.meta.saveNo = next.saveNo; F.meta.hw = wid; devJoin(k, F.st.seed, next.saveNo, wid, F); if (force) { delete F.meta.logCut; delete F.meta.logGap; } dirty[k] = (marks[k] || 0) === F.mk ? L.length : Math.min(dirty[k] == null ? L.length : dirty[k], L.length); /* a rewind or a read mark made after this job froze its copy stays marked (r2.2.8, Codex D-N3b: even at the same page) */ return { ok: true, saveNo: next.saveNo };
}
const holds = (x, id) => !!x && (x.w === id || (Array.isArray(x.v) && x.v.includes(id)));
async function cloudLoad(k, h, pagesOnly) {
  h = h || await readHead(k); if (!h) return null;
  let st = ''; for (let i = 0; i < h.parts; i++) { const p = await db.doc(path(k, `st${h.gen}-${i}`)).get(); if (!p.exists) return null; st += dat(p).d; }
  if (E.sha(st) !== h.hash) return null;
  const S = JSON.parse(st); S.log = [];
  for (let c = 0; c < h.chunks; c++) { const d = await db.doc(path(k, 'log-' + c)).get(); let x = d.exists ? dat(d) : null; const id = Array.isArray(h.cw) ? h.cw[c] : null; if (x && id != null && !holds(x, id)) { const p = await db.doc(path(k, 'logp-' + c)).get().catch(() => null); x = p && p.exists && holds(dat(p), id) ? dat(p) : null; } if (!x) break; S.log.push(...x.e); } /* r2.2.4 (A-25): the log stops at the first chunk this save did not write; r2.2.5 (SV-01): the copy set aside before an interrupted rewrite is read instead */
  S.log = S.log.slice(0, h.logLen); S.meta.saveNo = h.saveNo; if (h.w) S.meta.hw = h.w; else delete S.meta.hw; if (S.log.length < h.logLen) S.meta.logCut = h.logLen - S.log.length; else delete S.meta.logCut; delete S.meta.logGap; /* r2.2.5: pages missing are said, not hidden; r2.3.1 (R23-SV2): a cloud read is judged by its own pages, never by a device copy's old gap */
  if (!pagesOnly && h.uw) { const u = await db.doc(path(k, `u${h.gen}`)).get().catch(() => null); const x = u && u.exists ? dat(u) : null; if (x && x.w === h.uw) attachUndo(S, x.u, 0); }
  return S;
}
async function fillGap(S) { /* r2.2.7 (Codex SV-01b): a device copy loaded offline lacks its oldest pages; once online, take them from the very cloud save it was made from (same save number, matching page), else leave it to the player */
  const k = S.slot, g = S.meta.logGap; if (!g || !cloudOK()) return false; const h = await readHead(k).catch(() => null);
  if (!h || !h.w || h.w !== S.meta.hw) return false; /* r2.2.8 (Codex R227-SV1): only the very save this copy came from, proven by its write id; a matching number and page are not proof, and a copy without the id is left to the player */
  const full = await cloudLoad(k, h, true).catch(() => null); if (!full || full.meta.logCut || full.log.length < g || full.seed !== S.seed) return false;
  const same = (a, b) => JSON.stringify(stripSnap(a)) === JSON.stringify(stripSnap(b)); if (full.log.length > g && S.log.length && !same(full.log[g], S.log[0])) return false;
  S.log = full.log.slice(0, g).map(stripSnap).concat(S.log); delete S.meta.logGap; if (dirty[k] != null) dirty[k] += g; return true; }
async function loadCloud(k) { if (!cloudOK()) return null; const S = await cloudLoad(k).catch(() => null); if (S) markDirty(k, S.log.length); return S; } /* r2.3.2 (Codex R231-SV2): the player chose the cloud game: read the committed cloud head itself, never the ordinary device preference */
async function cloudDelete(k) { if (!cloudOK()) return; const h = await readHead(k); if (!h) return; await db.doc(path(k, 'head')).delete(); }
/* ---- slots ---- */
async function slotInfo() {
  const out = {}; for (const k of [1, 2, 3]) { const dv = lsGet(k); let h = null; try { h = await readHead(k); } catch (e) {} const ds = dv ? dv.saveNo : -1, cs = h ? h.saveNo : -1; out[k] = cs < 0 && ds < 0 ? null : { saveNo: Math.max(cs, ds), day: cs >= ds ? h.day : dv.st.clock.day, place: cs >= ds ? h.place : dv.st.scene.place, src: cs >= ds ? 'cloud' : 'device' }; }
  return out;
}
let loadErr = null; /* r2.8.2: why the last cloud read failed, for the title screen */
async function loadSlot(k) {
  await Promise.race([queue, new Promise((r) => setTimeout(r, 3000))]).catch(() => {}); /* r2.3.5: a save still on its way finishes first (at most 3 s) */
  const dv = lsGet(k); let h = null; try { h = await readHead(k); } catch (e) {}
  const ds = dv ? dv.saveNo : -1, cs = h ? h.saveNo : -1; const devOnly = !!(dv && h && !(((dv.st || {}).meta || {}).hw)); /* r2.3.1 (Codex R23-SV1): a device game never joined to the cloud (a new game started offline here) is not set aside for a cloud game by its number: it opens, and its first save asks the player */
  loadErr = null; if (cs > ds && !devOnly) { const S = await cloudLoad(k, h).catch((e) => { loadErr = e || new Error('cloud read failed'); return null; }); /* r2.8.2: a failed cloud read falls back to this phone's copy and is reported, never a silent stop */ if (S) { markDirty(k, S.log.length); if (dv) keepRead(k, S, dv); return S; } } /* r2.2.5: a mark already lower (a rewind not yet saved) is kept: rewriting a page too many is safe, one too few is not */
  if (!dv) return null;
  const S = dv.st; let older = []; const off = (dv.logBase || 0) + ((S.meta || {}).logGap || 0); /* r2.3.2 (Codex R231-SV1): an r2.3.1 copy kept its gap in the state, beside a base counted from its own first page; newer copies count from the whole history */
  if (off > 0 && h && h.w && h.w === S.meta.hw) { const full = await cloudLoad(k, h, true).catch(() => null); if (full && full.seed === S.seed && full.log.length >= off) older = full.log.slice(0, off).map(stripSnap); } /* r2.3.1 (Codex R23-SV1): older pages come only from the very save this copy belongs to (same write id, same game); otherwise the gap stays and the player decides */ /* r2.2.5: a short cloud read never shifts the device's pages */
  S.log = older.concat(dv.log); attachUndo(S, dv.undo, S.log.length - dv.log.length); if (off > 0 && !older.length) S.meta.logGap = off; else delete S.meta.logGap;  markDirty(k, cs < ds ? 0 : S.log.length); return S;
}
function keepRead(k, S, dv) {
  const base = dv.logBase || 0; let lo = Infinity; const bare = (e) => { const o = Object.assign({}, stripSnap(e)); delete o.rd; return JSON.stringify(o); };
  (dv.log || []).forEach((e, i) => { const c = S.log[base + i]; if (!e || !e.rd || !c || c.rd || bare(c) !== bare(e)) return; c.rd = 1; lo = Math.min(lo, base + i); }); if (lo < Infinity) markDirty(k, lo); }
function labInfo() { const dv = lsGet(LAB); return dv && dv.st && dv.st.lab ? { women: dv.st.lab.women, stage: dv.st.lab.stage, place: dv.st.lab.place } : null; }
function labLoad() { const dv = lsGet(LAB); if (!dv || !dv.st || !dv.st.lab || dv.st.slot !== LAB) return null; const S = dv.st; S.log = dv.log || []; attachUndo(S, dv.undo, 0); return S; }
function labDelete() { lsDel(LAB); }
/* ---- r3.0.2 keepsake: the Volume 1 ending, kept once beside the slot (owner 2026-12-02, master design §4.0). Never part of the save itself, so undo points, cloud saves and older releases are untouched.
   Written at the first save after the epilogue closes while free roam has not begun (S.flags.volume1 && !S.flags.freeRoam); rewritten only if that ending changes (a rewind and a new ending). Packed (lz); device key + cloud parts. */
const KK = (k) => `hi:r1:v1end:s${k}`, KPART = 60000;
function keepOf(S) { const st = Object.assign({}, S, { log: undefined, meta: { saveNo: S.meta.saveNo || 0 } }); const base = Math.max(0, S.log.length - DEVICE_LOG);
  return { v: 1, kind: 'v1end', seed: S.seed, slot: S.slot, day: S.clock.day, min: S.clock.min, logLen: S.log.length, logBase: base, at: Date.now(), st, log: S.log.slice(base).map(stripSnap) }; }
function keepSig(S) { return [S.seed, S.log.length, S.clock.day, S.clock.min].join(':'); }
function keepHead(k) { try { const s = local.getItem(KK(k)); if (!s) return null; const i = s.indexOf('\n'); return JSON.parse(s.slice(0, i)); } catch (e) { return null; } }
function keepDue(S) { return !!(S && !S.lab && S.slot !== LAB && S.flags && S.flags.volume1 && !S.flags.freeRoam && S.log && S.log.length); }
async function keepV1(S) { /* {ok, wrote, device, cloud} */
  if (!keepDue(S)) return { ok: false, wrote: false }; const k = S.slot, sig = keepSig(S); const h = keepHead(k); let device = !!(h && h.sig === sig), cloud = false;
  if (device && (h.cloud || !cloudOK())) return { ok: true, wrote: false, device: true, cloud: !!h.cloud };
  let packed = null; try { const T = Object.assign({}, S, { phone: S.phone ? JSON.parse(JSON.stringify(S.phone)) : S.phone }); E.mirrorPhone(T); packed = lz(JSON.stringify(keepOf(T))); } /* r3.1.1 (B11): the keepsake carries the phone with the old stores empty and lh over them, the same as a save, without touching the save itself */ catch (e) { return { ok: false, wrote: false }; }
  const head = { v: 1, kind: 'v1end', sig, seed: S.seed, day: S.clock.day, logLen: S.log.length, n: packed.length, hash: E.sha(packed), cloud: false };
  if (!device) { const put = () => { try { local.setItem(KK(k), JSON.stringify(head) + '\n' + packed); return true; } catch (e) { return false; } }; device = put() || (packIdle(k) > 0 && put()); }
  if (cloudOK()) { try { const parts = Math.ceil(packed.length / KPART) || 1; for (let i = 0; i < parts; i++) await db.doc(path(k, 'v1end-' + i)).set({ d: packed.slice(i * KPART, (i + 1) * KPART) }); await db.doc(path(k, 'v1end')).set(Object.assign({}, head, { parts, cloud: true, at: Date.now() })); cloud = true; } catch (e) { cloud = false; } }
  if (device && cloud) { try { local.setItem(KK(k), JSON.stringify(Object.assign({}, head, { cloud: true })) + '\n' + packed); } catch (e) {} }
  return { ok: device || cloud, wrote: true, device, cloud };
}
async function keepLoad(k) { /* the kept Volume 1 ending as {head, keep}, from this phone or the cloud; null if none or damaged. A restore must save with force (it is another branch of the game) */
  const read = (head, packed) => { if (!head || !packed || E.sha(packed) !== head.hash) return null; try { const keep = JSON.parse(unlz(packed)); return keep && keep.kind === 'v1end' && keep.seed === head.seed ? { head, keep } : null; } catch (e) { return null; } };
  try { const s = local.getItem(KK(k)); if (s) { const i = s.indexOf('\n'); const r = read(JSON.parse(s.slice(0, i)), s.slice(i + 1)); if (r) return r; } } catch (e) {}
  if (!cloudOK()) return null; try { const hd = await db.doc(path(k, 'v1end')).get(); if (!hd.exists) return null; const head = dat(hd); let packed = ''; for (let i = 0; i < head.parts; i++) { const p = await db.doc(path(k, 'v1end-' + i)).get(); if (!p.exists) return null; packed += dat(p).d; } return read(head, packed); } catch (e) { return null; } }
async function keepDelete(k) { try { local.removeItem(KK(k)); } catch (e) {} if (cloudOK()) await db.doc(path(k, 'v1end')).delete().catch(() => {}); }
async function deleteSlot(k) { lsDel(k); await cloudDelete(k).catch(() => {}); await keepDelete(k); }

function backupObj(slots0) { const slots = {}; for (const [k, v] of Object.entries(slots0 || {})) slots[k] = v && Array.isArray(v.log) ? E.inflateUndo(v) : v;  return { format: 'HEATINDEX-SAVE', game: GAME.id, v: 1, appv: APPV, at: new Date().toISOString(), slots, hash: E.sha(JSON.stringify(slots)) }; }
async function download(name, text) { if (!dl) return { ok: false }; try { await dl.save({ filename: name, data: text }); return { ok: true }; } catch (e) { return { ok: false, code: e && e.code }; } }
return { get loadErr() { return loadErr; }, local, preview, DEVICE_LOG, labInfo, labLoad, labDelete, loadCloud, lz, unlz, packIdle, fillGap, init, write, trailGet, trailNote, trailMedia, setTrail, get trailOn() { return trailOn; }, deviceSave, cloudSave, keepV1, keepLoad, keepHead, keepDelete, loadSlot, slotInfo, deleteSlot, backupObj, download, markDirty, cloudOK, lsUsage, device, readHead, get hasSample() { return !!sample; }, get hasDl() { return !!dl; } };
})();
