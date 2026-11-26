// r2.2.6 PIC: the one way character and place pictures reach the screen.
// r2.2.7 (Codex R226-A1…A4): no picture is ever kept on the loader's own judgement: only the caller's stand-ins (computed through the
// gates for the current state) or its drawn fallback; every job has a deadline (storage, download, decode); decoded sheets are capped.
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
  const urlOf = (f, t) => { const u = P.sheets[f] && P.sheets[f].u; return u && u[t] ? u[t] : DIR + (t === 'full' ? '' : t + '/') + f; }; /* r2.3.8: a sheet in the artifact's asset store has its own address per tier */
  const hashOf = (f) => (P.sheets[f] || {}).h8 || HASH[f] || '';
  const canNet = typeof fetch === 'function' && typeof URL !== 'undefined' && !!URL.createObjectURL;
  const stats = { net: 0, phone: 0, kb: 0, fail: 0 };
  /* ---------- phone storage ---------- */
  let db = null;
  function idb() { if (db !== null) return Promise.resolve(db); return new Promise((ok) => { let done = false; const fin = (v) => { if (!done) { done = true; ok(db = v); } }; setTimeout(() => fin(false), 2500); try { const r = indexedDB.open('hi-art', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => fin(r.result); r.onerror = () => fin(false); r.onblocked = () => fin(false); } catch (e) { fin(false); } }); }
  async function idbGet(k) { const d = await idb(); if (!d) return null; return new Promise((ok) => { setTimeout(() => ok(null), 3000); /* a read that never answers counts as a miss */ try { const q = d.transaction('f').objectStore('f').get(k); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); } catch (e) { ok(null); } }); }
  async function idbPut(k, v) { const d = await idb(); if (!d) return; try { d.transaction('f', 'readwrite').objectStore('f').put(v, k); } catch (e) { /* full or unavailable: the game still works, it just downloads again next time */ } }
  async function idbDel(k) { const d = await idb(); if (!d) return; try { d.transaction('f', 'readwrite').objectStore('f').delete(k); } catch (e) {} }
  /* ---------- download queue: two lanes, lowest number first ---------- */
  const files = {}; // 'f|t' -> {url, w, h, img, at} once decoded; at most FILES_MAX per tier stay decoded (A4)
  const FILES_MAX = { pv: 40, md: 10, full: 6 }; let useN = 0;
  const within = (p, ms, why) => new Promise((ok, no) => { const tm = setTimeout(() => no(new Error(why)), ms); p.then((v) => { clearTimeout(tm); ok(v); }, (e) => { clearTimeout(tm); no(e); }); });
  const shown = (u) => !!(u && typeof document !== 'undefined' && document.querySelector(`img[src="${u}"]`));
  function shrink(t) { const ids = Object.keys(files).filter((id) => id.endsWith('|' + t)).sort((a, b) => files[a].at - files[b].at); let n = ids.length;
    for (const id of ids) { if (n <= FILES_MAX[t]) break; const x = files[id]; if (shown(x.url)) continue; for (const c in cells) if (cells[c] === x.url) { delete cells[c]; const i = cellOrder.indexOf(c); if (i >= 0) cellOrder.splice(i, 1); } URL.revokeObjectURL(x.url); delete files[id]; n--; } } /* the phone copy stays: an evicted sheet comes back from storage, not the network */
  const pend = {}, waiters = {}, queue = [], fails = {}; const lanes = { pv: null, main: null, main2: null };
  function want(f, t, prio) { const id = f + '|' + t; if (files[id]) { files[id].at = ++useN; return Promise.resolve(files[id]); } const p = new Promise((ok, no) => (waiters[id] = waiters[id] || []).push([ok, no])); const q = queue.find((x) => x.id === id); if (q) q.prio = Math.min(q.prio, prio); else if (!pend[id]) queue.push({ id, f, t, prio }); pump(); return p; }
  function settle(id, val, err) { for (const [ok, no] of waiters[id] || []) err ? no(err) : ok(val); delete waiters[id]; }
  function pump() { for (const lane of ['pv', 'main', 'main2']) { if (lanes[lane]) continue; let bi = -1; for (let k = 0; k < queue.length; k++) { if ((queue[k].t === 'pv') !== (lane === 'pv')) continue; if (bi < 0 || queue[k].prio < queue[bi].prio) bi = k; } if (bi < 0) continue; const job = queue.splice(bi, 1)[0]; lanes[lane] = job;
      load(job).then((v) => settle(job.id, v), (e) => { fails[job.id] = (fails[job.id] || 0) + 1; if (fails[job.id] < 3) { job.prio += 10; queue.push(job); } /* a failed or timed-out file goes to the back: it never starves the rest */ else { stats.fail++; settle(job.id, null, e); } }).finally(() => { lanes[lane] = null; pump(); }); } }
  function load(job) { const id = job.id; if (pend[id]) return pend[id]; const run = (async () => {
    const u = urlOf(job.f, job.t), k = u + '#' + hashOf(job.f); let blob = await idbGet(k), from = 'phone';
    if (!blob) { if (!canNet) throw new Error('offline'); const ac = typeof AbortController === 'function' ? new AbortController() : null; const tm = ac ? setTimeout(() => ac.abort(), 90000) : 0; try { const r = await fetch(u + (hashOf(job.f) ? '?h=' + hashOf(job.f) : ''), ac ? { signal: ac.signal } : {}); if (!r.ok) throw new Error('http ' + r.status); blob = await r.blob(); } finally { clearTimeout(tm); } from = 'net'; stats.net++; stats.kb += blob.size / 1024; idbPut(k, blob); } else stats.phone++;
    const url = URL.createObjectURL(blob); const img = new Image(); img.src = url; try { await within(img.decode(), 20000, 'decode slow'); } catch (e) {}
    if (!img.naturalWidth) { URL.revokeObjectURL(url); idbDel(k); throw new Error('decode ' + u); }
    files[id] = { url, w: img.naturalWidth, h: img.naturalHeight, img, from, at: ++useN }; shrink(job.t); return files[id]; })();
    const guard = within(run, 120000, 'job slow'); pend[id] = guard; guard.then(() => { delete pend[id]; }, () => { delete pend[id]; }); return guard; } /* A3: the whole job (storage read, download, decode) has a deadline, so a lane is always released */
  /* ---------- cells: cut out of the decoded sheet once per tier ---------- */
  const cells = {}; // logical|t -> url
  let noCanvas = false; const cuttable = (src) => !noCanvas || !idx[key(src)] || P.sheets[idx[key(src)][0]].n.length === 1; /* A2: no canvas = sheet cells can never be cut; stop trying */
  const cellOrder = [];
  function cellURL(k, t) { const id = k + '|' + t; if (cells[id]) return Promise.resolve(cells[id]); const [f, i] = idx[k]; const S = P.sheets[f];
    return want(f, t, 0).then((x) => { if (S.n.length === 1) return cells[id] = x.url; const sc = x.w / S.w, c = i % S.cols, r = Math.floor(i / S.cols); const cw = Math.round(S.cw * sc), ch = Math.round(S.ch * sc), sx = Math.round(c * (S.cw + S.gut) * sc), sy = Math.round(r * (S.ch + S.gut) * sc);
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext && cv.getContext('2d'); if (!g) { noCanvas = true; throw new Error('no canvas'); } g.drawImage(x.img, sx, sy, cw, ch, 0, 0, cw, ch);
      return new Promise((ok, no) => cv.toBlob((b) => { if (!b) return no(new Error('crop')); const u = URL.createObjectURL(b); cells[id] = u; cellOrder.push(id); trim(); ok(u); }, 'image/png')); }); }
  function trim() { const keep = { 1: 80, 2: 30, 3: 18 }; const by = { 1: [], 2: [], 3: [] }; for (const id of cellOrder) by[TIER[id.split('|')[1]]].push(id);
    for (const t of [1, 2, 3]) while (by[t].length > keep[t]) { const id = by[t].shift(); const u = cells[id]; if (document.querySelector(`img[src="${u}"]`)) continue; URL.revokeObjectURL(u); delete cells[id]; cellOrder.splice(cellOrder.indexOf(id), 1); } }
  const pictureURL = (src, t) => { const k = key(src); if (idx[k]) return cellURL(k, t); const fo = fileOf(src); return want(fo[0], t, 0).then((x) => x.url); };
  function bestNow(src) { const k = key(src), fo = fileOf(src); if (!fo) return null; for (const t of ['full', 'md', 'pv']) { if (!tiersOf(fo[0]).includes(t)) continue; const u = idx[k] ? cells[k + '|' + t] : (files[fo[0] + '|' + t] || {}).url; if (u) return { url: u, tier: TIER[t] }; } return null; }
  /* ---------- binding an <img> ---------- */
  function set(img, src, prio, hold, fb, failed) { if (!img) return; if (!owns(src)) { img.removeAttribute('data-pic'); delete img.dataset.fb; if (src) img.src = src; return; } img.setAttribute('data-pic', src);
    const showFb = () => { if (fb) { img.src = fb; img.dataset.fb = '1'; } else img.removeAttribute('src'); img.dataset.tier = 0; };
    const b = bestNow(src), st = b ? null : (hold || []).filter(owns).map(bestNow).find(Boolean);
    if (b) { img.src = b.url; img.dataset.tier = b.tier; delete img.dataset.fb; } else if (st) { img.src = st.url; img.dataset.tier = 0; delete img.dataset.fb; } /* only the caller's stand-ins (already through every gate for the current state) */ else showFb(); /* never a picture kept on the loader's own judgement (R226-A1): the drawn fallback, or nothing */
    if (!canNet || !cuttable(src)) { if (!b && failed) failed(); return; } const fo = fileOf(src); const p = prio == null ? 1 : prio; let left = 0;
    for (const t of tiersOf(fo[0])) { if (b && TIER[t] <= b.tier) continue; left++; const stage = img.classList && img.classList.contains('vactor'); want(fo[0], t, t === 'full' && !stage ? p + 1 : p).then(() => pictureURL(src, t)).then((u) => { if (stage && t === 'pv' && img.getAttribute('src') && !img.dataset.fb) return; /* r2.6.3: keep the last sharp picture until a sharp one arrives */ if (img.getAttribute('data-pic') === src && TIER[t] > (+img.dataset.tier || 0)) { img.src = u; img.dataset.tier = TIER[t]; delete img.dataset.fb; } }).catch(() => { if (--left === 0 && img.getAttribute('data-pic') === src && !(+img.dataset.tier)) { showFb(); if (failed) failed(); } /* every copy failed: the drawn fallback stays, not a stand-in */ }); } }
  /* ---------- prefetch: [[src, prio], ...] from committed engine state (E.artNeeds) ---------- */
  function prefetch(list) { if (!canNet || noCanvas) return; for (const [src, prio] of list || []) { const fo = fileOf(src); if (!fo) continue; for (const t of tiersOf(fo[0])) if (!files[fo[0] + '|' + t]) want(fo[0], t, t === 'full' ? prio + 1 : prio).catch(() => {}); } }
  function probe(src) { const t0 = Date.now(); const fo = fileOf(src); if (!fo) return Promise.resolve({ ok: false }); return want(fo[0], 'full', 0).then((x) => ({ ok: true, ms: Date.now() - t0, from: x.from }), () => ({ ok: false, ms: Date.now() - t0 })); }
  /* any <img data-pic> that appears in the page is bound (placeHTML builds HTML strings) */
  if (typeof MutationObserver === 'function' && typeof document !== 'undefined') new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1) continue; const list = n.matches && n.matches('img[data-pic]:not([data-tier])') ? [n] : []; for (const e of n.querySelectorAll ? n.querySelectorAll('img[data-pic]:not([data-tier])') : []) list.push(e); for (const e of list) set(e, e.getAttribute('data-pic')); } }).observe(document.documentElement, { childList: true, subtree: true });
  return { owns, set, prefetch, probe, has: (src) => !!fileOf(src), stats, get decoded() { return Object.keys(files).length; }, get cellCount() { return Object.keys(cells).length; }, get queued() { return queue.length + Object.values(lanes).filter(Boolean).length; } };
})();
