// r2.2.6 PIC: the one way character and place pictures reach the screen.
// - Pictures are named logically (art/airi-o1-p3.webp, art/bg-gate-night.webp); the engine never knows about sheets or tiers.
// - Character pictures live in packed sheets (GAME.pics); each sheet may have a tiny preview (pv/) and a half-size (md/) copy.
//   The best copy available is shown at once and upgraded in place when a better one arrives.
// - Downloads go through one queue with two lanes (previews never wait behind a big file), most urgent first.
// - Every downloaded file is kept on the phone (IndexedDB), keyed by its content hash, so it downloads once.
// - A sheet cell is cut out on a canvas into its own small image: no huge layers on screen (the Claude app refuses to paint them).
// - Any <img> that h() is given an art path, or that carries data-pic, is handled here; nothing else changes.
const PIC = (() => {
  const P = (typeof GAME !== 'undefined' && GAME.pics) || { sheets: {} }; const HASH = (typeof GAME !== 'undefined' && GAME.artHash) || {}; const DIR = (typeof GAME !== 'undefined' && GAME.artDir) || 'art/';
  const idx = {}; for (const f in P.sheets) P.sheets[f].n.forEach((n, i) => { idx[n] = [f, i]; });
  const TIER = { pv: 1, md: 2, full: 3 };
  const key = (src) => String(src || '').replace(/^.*\//, '').replace(/\.webp$/, '');
  const fileOf = (src) => { const k = key(src); if (idx[k]) return idx[k]; return /^bg-/.test(k) ? [k + '.webp', 0, true] : null; };
  const owns = (src) => typeof src === 'string' && src.startsWith(DIR) && !!fileOf(src);
  const tiersOf = (f) => [...((P.sheets[f] || {}).t || []), 'full'];
  const urlOf = (f, t) => DIR + (t === 'full' ? '' : t + '/') + f;
  const hashOf = (f) => (P.sheets[f] || {}).h8 || HASH[f] || '';
  const canNet = typeof fetch === 'function' && typeof URL !== 'undefined' && !!URL.createObjectURL;
  const stats = { net: 0, phone: 0, kb: 0, fail: 0 };
  /* ---------- phone storage ---------- */
  let db = null;
  function idb() { if (db !== null) return Promise.resolve(db); return new Promise((ok) => { let done = false; const fin = (v) => { if (!done) { done = true; ok(db = v); } }; setTimeout(() => fin(false), 2500); try { const r = indexedDB.open('hi-art', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => fin(r.result); r.onerror = () => fin(false); r.onblocked = () => fin(false); } catch (e) { fin(false); } }); }
  async function idbGet(k) { const d = await idb(); if (!d) return null; return new Promise((ok) => { try { const q = d.transaction('f').objectStore('f').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch (e) { ok(null); } }); }
  async function idbPut(k, v) { const d = await idb(); if (!d) return; try { d.transaction('f', 'readwrite').objectStore('f').put(v, k); } catch (e) { /* full or unavailable: the game still works, it just downloads again next time */ } }
  async function idbDel(k) { const d = await idb(); if (!d) return; try { d.transaction('f', 'readwrite').objectStore('f').delete(k); } catch (e) {} }
  /* ---------- download queue: two lanes, lowest number first ---------- */
  const files = {}; // 'f|t' -> {url, w, h, img} once decoded
  const pend = {}, waiters = {}, queue = [], fails = {}; let lanePv = null, laneMain = null;
  function want(f, t, prio) { const id = f + '|' + t; if (files[id]) return Promise.resolve(files[id]); const p = new Promise((ok, no) => (waiters[id] = waiters[id] || []).push([ok, no])); const q = queue.find((x) => x.id === id); if (q) q.prio = Math.min(q.prio, prio); else if (!pend[id]) queue.push({ id, f, t, prio }); pump(); return p; }
  function settle(id, val, err) { for (const [ok, no] of waiters[id] || []) err ? no(err) : ok(val); delete waiters[id]; }
  function pump() { for (const lane of ['pv', 'main']) { if (lane === 'pv' ? lanePv : laneMain) continue; let bi = -1; for (let k = 0; k < queue.length; k++) { if ((queue[k].t === 'pv') !== (lane === 'pv')) continue; if (bi < 0 || queue[k].prio < queue[bi].prio) bi = k; } if (bi < 0) continue; const job = queue.splice(bi, 1)[0]; if (lane === 'pv') lanePv = job; else laneMain = job;
      load(job).then((v) => settle(job.id, v), (e) => { fails[job.id] = (fails[job.id] || 0) + 1; if (fails[job.id] < 3) queue.push(job); else { stats.fail++; settle(job.id, null, e); } }).finally(() => { if (lane === 'pv') lanePv = null; else laneMain = null; pump(); }); } }
  function load(job) { const id = job.id; if (pend[id]) return pend[id]; return pend[id] = (async () => { try {
    const u = urlOf(job.f, job.t), k = u + '#' + hashOf(job.f); let blob = await idbGet(k), from = 'phone';
    if (!blob) { if (!canNet) throw new Error('offline'); const ac = typeof AbortController === 'function' ? new AbortController() : null; const tm = ac ? setTimeout(() => ac.abort(), 90000) : 0; try { const r = await fetch(u + (hashOf(job.f) ? '?h=' + hashOf(job.f) : ''), ac ? { signal: ac.signal } : {}); if (!r.ok) throw new Error('http ' + r.status); blob = await r.blob(); } finally { clearTimeout(tm); } from = 'net'; stats.net++; stats.kb += blob.size / 1024; idbPut(k, blob); } else stats.phone++;
    const url = URL.createObjectURL(blob); const img = new Image(); img.src = url; try { await img.decode(); } catch (e) {}
    if (!img.naturalWidth) { URL.revokeObjectURL(url); idbDel(k); throw new Error('decode ' + u); }
    return files[id] = { url, w: img.naturalWidth, h: img.naturalHeight, img, from }; } finally { delete pend[id]; } })(); }
  /* ---------- cells: cut out of the decoded sheet once per tier ---------- */
  const cells = {}; // logical|t -> url
  const cellOrder = [];
  function cellURL(k, t) { const id = k + '|' + t; if (cells[id]) return Promise.resolve(cells[id]); const [f, i] = idx[k]; const S = P.sheets[f];
    return want(f, t, 0).then((x) => { if (S.n.length === 1) return cells[id] = x.url; const sc = x.w / S.w, c = i % S.cols, r = Math.floor(i / S.cols); const cw = Math.round(S.cw * sc), ch = Math.round(S.ch * sc), sx = Math.round(c * (S.cw + S.gut) * sc), sy = Math.round(r * (S.ch + S.gut) * sc);
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext && cv.getContext('2d'); if (!g) throw new Error('no canvas'); g.drawImage(x.img, sx, sy, cw, ch, 0, 0, cw, ch);
      return new Promise((ok, no) => cv.toBlob((b) => { if (!b) return no(new Error('crop')); const u = URL.createObjectURL(b); cells[id] = u; cellOrder.push(id); trim(); ok(u); }, 'image/png')); }); }
  function trim() { const keep = { 1: 80, 2: 30, 3: 18 }; const by = { 1: [], 2: [], 3: [] }; for (const id of cellOrder) by[TIER[id.split('|')[1]]].push(id);
    for (const t of [1, 2, 3]) while (by[t].length > keep[t]) { const id = by[t].shift(); const u = cells[id]; if (document.querySelector(`img[src="${u}"]`)) continue; URL.revokeObjectURL(u); delete cells[id]; cellOrder.splice(cellOrder.indexOf(id), 1); } }
  const pictureURL = (src, t) => { const k = key(src); if (idx[k]) return cellURL(k, t); const fo = fileOf(src); return want(fo[0], t, 0).then((x) => x.url); };
  function bestNow(src) { const k = key(src), fo = fileOf(src); if (!fo) return null; for (const t of ['full', 'md', 'pv']) { if (!tiersOf(fo[0]).includes(t)) continue; const u = idx[k] ? cells[k + '|' + t] : (files[fo[0] + '|' + t] || {}).url; if (u) return { url: u, tier: TIER[t] }; } return null; }
  /* ---------- binding an <img> ---------- */
  const owner = (src) => key(src).replace(/-(o\d-p\d+|[ef]\d+)$/, '');
  function set(img, src, prio, hold) { if (!img) return; if (!owns(src)) { img.removeAttribute('data-pic'); if (src) img.src = src; return; } const prev = img.getAttribute('data-pic'); img.setAttribute('data-pic', src);
    const b = bestNow(src), st = b ? null : (hold || []).map(bestNow).find(Boolean); if (b) { img.src = b.url; img.dataset.tier = b.tier; } else if (st) { img.src = st.url; img.dataset.tier = 0; } /* a fresh element: the caller's stand-in (already through every gate) until this picture arrives */ else if (!prev || owner(prev) !== owner(src)) { img.removeAttribute('src'); img.dataset.tier = 0; } else img.dataset.tier = 0; /* same person, new pose not here yet: keep the old pose until it is */
    if (!canNet && !b) return; const fo = fileOf(src); const p = prio == null ? 1 : prio;
    for (const t of tiersOf(fo[0])) { if (b && TIER[t] <= b.tier) continue; want(fo[0], t, t === 'full' ? p + 1 : p).then(() => pictureURL(src, t)).then((u) => { if (img.getAttribute('data-pic') === src && TIER[t] > (+img.dataset.tier || 0)) { img.src = u; img.dataset.tier = TIER[t]; } }).catch(() => {}); } }
  /* ---------- prefetch: [[src, prio], ...] from the engine (E.artNeeds) and the stream ---------- */
  function prefetch(list) { if (!canNet) return; for (const [src, prio] of list || []) { const fo = fileOf(src); if (!fo) continue; for (const t of tiersOf(fo[0])) if (!files[fo[0] + '|' + t]) want(fo[0], t, t === 'full' ? prio + 1 : prio).catch(() => {}); } }
  function probe(src) { const t0 = Date.now(); const fo = fileOf(src); if (!fo) return Promise.resolve({ ok: false }); return want(fo[0], 'full', 0).then((x) => ({ ok: true, ms: Date.now() - t0, from: x.from }), () => ({ ok: false, ms: Date.now() - t0 })); }
  /* any <img data-pic> that appears in the page is bound (placeHTML builds HTML strings) */
  if (typeof MutationObserver === 'function' && typeof document !== 'undefined') new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const list = n.matches && n.matches('img[data-pic]:not([data-tier])') ? [n] : []; for (const e of n.querySelectorAll ? n.querySelectorAll('img[data-pic]:not([data-tier])') : []) list.push(e); for (const e of list) set(e, e.getAttribute('data-pic')); } }).observe(document.documentElement, { childList: true, subtree: true });
  return { owns, set, prefetch, probe, has: (src) => !!fileOf(src), stats, get queued() { return queue.length + (lanePv ? 1 : 0) + (laneMain ? 1 : 0); } };
})();
