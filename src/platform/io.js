/* HEAT INDEX platform: the writer call, and saves (this device, plus the cloud when the Claude app provides it).
   A save is { v, ledger, pages, at, title }: the ledger is the game; pages are the recent scene lines for the screen and the writer. */
HI.IO = (() => {
  let sample = null, db = null, uid = null; const heads = {};
  const TIERS = { quick: { modelTier: 'quick' }, standard: { modelTier: 'default' }, best: { modelTier: 'complex' } };
  async function init() {
    const c = typeof window !== 'undefined' && window.claude; if (!c || !c.use) return { writer: false, cloud: false };
    const get = (n) => c.use(n).catch(() => null);
    const [s, d, u] = await Promise.all([get('sample'), get('db'), get('user')]); sample = s; db = d;
    if (u && u.id) uid = await u.id().catch(() => null);
    if (db && uid) await Promise.all([1, 2, 3].map(async (k) => { heads[k] = await readHead(k); }));
    return { writer: !!sample, cloud: !!(db && uid) };
  }
  async function write(prompt, tier, signal) {
    if (!sample) throw { code: 'offline', message: 'The writer is only available inside the Claude app.' };
    const opts = Object.assign({ cache: false, signal }, TIERS[tier] || TIERS.standard);
    const r = await sample(prompt, opts);
    return String((r && r.text) || '');
  }
  /* ---- this device ---- */
  const key = (slot) => `hi6:${slot}`;
  const PAGES = 300;
  function pack(S, pages) { return { v: HI.E.SCHEMA, ledger: S.ledger, pages: (pages || []).slice(-PAGES), at: Date.now(), title: summary(S) }; }
  function summary(S) { if (S.lab) return 'Scene Lab'; const act = HI.ACTS[S.act]; const lovers = HI.lovers.filter((id) => S.rel[id].heartStage >= 3 || S.rel[id].heatStage >= 3).map(HI.E.name); return `${act ? act.title : ''}${lovers.length ? ' · ' + lovers.join(', ') : ''}`; }
  function saveLocal(slot, S, pages) { try { localStorage.setItem(key(slot), JSON.stringify(pack(S, pages))); return true; } catch (e) { try { const p = pack(S, (pages || []).slice(-60)); localStorage.setItem(key(slot), JSON.stringify(p)); return true; } catch (e2) { return false; } } }
  function loadLocal(slot) { try { const o = JSON.parse(localStorage.getItem(key(slot)) || 'null'); return o && o.v === HI.E.SCHEMA ? o : null; } catch (e) { return null; } }
  function remove(slot) { try { localStorage.removeItem(key(slot)); } catch (e) {} if (cloudOK() && slot !== 'lab') { heads[slot] = null; db.doc(cpath(slot, 'head')).set({ v: 0 }).catch(() => {}); } }
  /* ---- the cloud (the Lab never goes there) ---- */
  const cloudOK = () => !!(db && uid);
  const cpath = (slot, name) => `data/users/${uid}/hi6-${slot}-${name}`;
  const PART = 180000; let queue = Promise.resolve();
  function saveCloud(slot, S, pages) {
    if (!cloudOK() || slot === 'lab') return Promise.resolve(false);
    const body = JSON.stringify(pack(S, pages));
    /* write the copy the head does not point at, then flip the head: a cut-off save never damages the last good one */
    const job = queue.then(async () => { const parts = Math.ceil(body.length / PART) || 1; const old = heads[slot]; const gen = old && old.gen === 0 ? 1 : 0;
      for (let i = 0; i < parts; i++) await db.doc(cpath(slot, `p${gen}-${i}`)).set({ d: body.slice(i * PART, (i + 1) * PART) });
      const head = { v: HI.E.SCHEMA, gen, parts, at: Date.now(), title: summary(S) }; await db.doc(cpath(slot, 'head')).set(head); heads[slot] = head; return true; });
    queue = job.catch(() => false); return job;
  }
  async function readHead(slot) { const h = await db.doc(cpath(slot, 'head')).get().then((s) => (s.exists ? JSON.parse(JSON.stringify(s.data())) : null)).catch(() => null); return h && h.v === HI.E.SCHEMA ? h : null; }
  async function loadCloud(slot) {
    if (!cloudOK()) return null; const h = await readHead(slot); heads[slot] = h;
    if (!h) return null; let body = '';
    for (let i = 0; i < h.parts; i++) { const p = await db.doc(cpath(slot, `p${h.gen}-${i}`)).get().catch(() => null); if (!p || !p.exists) return null; body += p.data().d; }
    try { return JSON.parse(body); } catch (e) { return null; }
  }
  /* the newer of the two copies wins */
  async function load(slot) { const a = loadLocal(slot); const b = slot === 'lab' ? null : await loadCloud(slot); if (a && b) return (b.at || 0) > (a.at || 0) ? b : a; return a || b; }
  function save(slot, S, pages) { const ok = saveLocal(slot, S, pages); saveCloud(slot, S, pages).catch(() => {}); return ok; }
  /* a slot shows whichever copy is newer, so a save made on another device (or a cleared phone) still appears */
  function list() { return [1, 2, 3].map((k) => { const o = loadLocal(k), c = heads[k]; const w = c && (!o || (c.at || 0) > (o.at || 0)) ? c : o; return { slot: k, title: w ? w.title : null, at: w ? w.at : null }; }); }
  const pref = (k, v) => { try { if (v === undefined) return localStorage.getItem('hi6:pref:' + k); localStorage.setItem('hi6:pref:' + k, v); } catch (e) { return null; } return v; };
  return { init, write, save, load, list, remove, pref, cloudOK };
})();
