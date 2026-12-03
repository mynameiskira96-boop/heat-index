/* HEAT INDEX UI controller (r1.1 "Thermal" UI). Turn logic unchanged from r1; drawing, screens and sheets rebuilt. */
const UI = (() => {
const $ = (s, r = document) => r.querySelector(s);
const h = (tag, attrs = {}, ...kids) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === 'class') el.className = v; else if (k === 'style') el.setAttribute('style', v); else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'src' && tag === 'img' && typeof PIC !== 'undefined' && PIC.owns(v)) PIC.set(el, v); /* r2.2.6: character and place pictures go through the loader */ else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v); } for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c))); return el; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let epoch = 0; /* r2.3.4 (F6, M1 A2): every model request carries a ticket for the game and generation it was asked for; loading, a new game, the title, a rewind, a restore, a conflict choice or Stop starts a new generation, so an older reply changes nothing */
const ticket = () => ({ S, e: epoch }); const live = (t) => !!t && t.S === S && t.e === epoch;
function newEpoch() { epoch++; VO.stop(); if (ctl) try { ctl.abort(); } catch (e) {} ctl = null; busy = false; chatBusy = null; turnBase = null; curBase = null; }
function stopTurn() { return REC.act('stop', [], () => stopTurn_()); }
function stopTurn_() { if (!busy) return;
  if (S?.scene.kind === 'scene' && (S.scene.heat >= 1 || E.advanceRequested(S.pending?.action) || Object.values(S.scene.will).some((v) => ['yes', 'diff'].includes(v)))) {
    const stops = Object.fromEntries(S.scene.here.filter((id) => GAME.romance.includes(id)).map((id) => [id, 'stop']));
    retainBoundaries(stops);
  }
  newEpoch(); if (S) showFlow(); toast('Stopped.'); } /* the reply may still arrive; its ticket is stale */
/* r2.3.4 (F7, M1 A3): the replay recorder. One recording per slot on this device: the starting state, every player action, every writer and
   safety-reader reply in order, and a state fingerprint after every save. A replay (qa/run-qa.js --replay) feeds the replies back with no model
   call, repeats the actions and compares the fingerprints, so a run can be repeated as a test. Off unless the player turns it on. */
/* r2.3.14 voices: one short sound per page, chosen by the engine (E.voiceCue); Web Audio, unlocked by a tap, one file per woman decoded only
   while she is in a heated scene; off by default, a device setting (not in the save). */
const VO = (() => { let ctx = null, on = false, vol = 0.8, cur = null; const buf = {}, pend = {}; const AC = () => window.AudioContext || window.webkitAudioContext;
  try { on = IO.local.getItem('hi:voice') === '1'; const v = +IO.local.getItem('hi:voicevol'); if (v > 0 && v <= 1) vol = v; } catch (e) {}
  function unlock() { if (!on || !AC()) return; if (!ctx) try { ctx = new (AC())(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { ctx = null; return; } if (ctx.state === 'suspended') ctx.resume().catch(() => {}); }
  function load(w) { if (buf[w] || pend[w] || !ctx || typeof fetch !== 'function') return; pend[w] = fetch(GAME.artDir + 'vo-' + w + '.mp3').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((a) => new Promise((res, rej) => ctx.decodeAudioData(a, res, rej))).then((b) => { buf[w] = b; }).catch(() => {}).then(() => { delete pend[w]; }); }
  function stop() { if (cur) try { cur.stop(); } catch (e) {} cur = null; }
  return { get on() { return on; }, set(v) { on = !!v; try { IO.local.setItem('hi:voice', on ? '1' : '0'); } catch (e) {} if (on) unlock(); else { stop(); for (const k of Object.keys(buf)) delete buf[k]; } }, unlock, stop,
    keep(ws) { if (!on) return; for (const w of Object.keys(buf)) if (!ws.includes(w)) delete buf[w]; for (const w of ws) if ((GAME.voices || {})[w]) load(w); },
    play(w, k, seed) { if (!on || !ctx || document.hidden) return; const c = ((GAME.voices[w] || {}).clips || {})[k] || []; if (!buf[w]) { load(w); return; } if (!c.length) return; const [t, d] = c[Math.abs(seed) % c.length]; stop(); const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = vol; s.buffer = buf[w]; s.connect(g); g.connect(ctx.destination); s.start(0, t, d); cur = s; MUS.duck(d); try { document.dispatchEvent(new CustomEvent('hi:vo', { detail: { w, d } })); } catch (e) {} } }; })(); /* r3.2.0: the voice bar listens for hi:vo */
document.addEventListener('pointerdown', () => VO.unlock(), { capture: true, passive: true });
const REC = (() => { const ZP = '\u0002hz1', CAP = 1.6e6; let on = false, r = null, depth = 0, dirty = false, why = '';
  try { on = IO.local.getItem('hi:rec:on') === '1'; } catch (e) {}
  const key = (k) => 'hi:rec:s' + k; const clone = (x) => JSON.parse(JSON.stringify(x));
  const PAGEF = ['kind', 'choice', 'prose', 'text', 'menu', 'heat', 'items', 'unk', 'unx', 'from', 'to'];
  const page = (e) => PAGEF.map((k) => e[k] === undefined ? null : e[k]); /* what a page shows and offers; read marks and undo points are not story */
  const canon = (x) => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((j) => [j, v[j]])) : v); /* key order is not part of the game (a flag set at load or later is the same flag) */
  const marks = (G) => { const L = E.load(clone(G)); return { h: E.sha(canon(E.snapshot(L))) + ':' + L.log.length, s: E.sha(canon([L.set, L.log.map(page)])) }; }; /* the game as it would load from storage. r2.3.5 (Codex R234-RE1/RE2): h = the rewind state + page count; s = every page's words, choice and menu, and the settings */
  const fp = (G) => marks(G).h;
  function read(k) { try { const t = IO.local.getItem(key(k)); return t ? JSON.parse(t.startsWith(ZP) ? IO.unlz(t.slice(ZP.length)) : t) : null; } catch (e) { return null; } }
  function save() { if (!r || !dirty) return; dirty = false; try { const t = ZP + IO.lz(JSON.stringify(r)); if (t.length * 2 > CAP || IO.lsUsage() + t.length * 2 > 4.4e6) { on = false; why = 'full'; try { IO.local.setItem('hi:rec:on', '0'); } catch (e) {} toast('The recording is full and has stopped. Export it from Menu.'); return; } IO.local.setItem(key(r.slot), t); } catch (e) { on = false; why = 'not stored'; toast('The recording could not be stored and has stopped. Export it from Menu.'); } } /* never at the cost of the save itself */
  function begin(G, why) { if (!on || !G) return; save(); /* the last game's recording is stored before another begins */ const st = clone(G); /* undo points included: a rewind behind the start replays the same */ r = { format: 'HEATINDEX-REC', v: 2, game: GAME.id, build: APPV, slot: G.slot, seed: G.seed, at: new Date().toISOString(), why: why || '', start: st, steps: [marks(G)] }; dirty = true; save(); }
  function attach(G) { if (!on || !G) return; save(); const old = read(G.slot); if (old && old.seed === G.seed) { r = old; push({ a: 'reload' }); cp(G); } else begin(G, 'opened'); }
  function push(x) { if (!on || !r) return; r.steps.push(clone(x)); dirty = true; }
  function act(name, args, fn) { if (!on || !r || depth) return fn(); push({ a: name, x: args || [] }); depth++; try { return fn(); } finally { depth--; } } /* a nested call made by an action is part of that action */
  function call(kind, p, T) { if (!on || !r) return p; const st = { m: kind }; r.steps.push(st); dirty = true; return p.then((res) => { st.t = res.text; if (res.truncated) st.tr = 1; if (!live(T)) st.late = 1; dirty = true; return res; }, (e) => { st.err = (e && e.code) || 'error'; if (e && e.text) st.t = String(e.text); dirty = true; throw e; }); }
  function cp(G) { if (!on || !r || !G || G.slot !== r.slot || G.seed !== r.seed) return; const k = marks(G); const last = [...r.steps].reverse().find((x) => x.h); if (!last || last.h !== k.h || last.s !== k.s) push(k); save(); }
  return { get on() { return on; }, get why() { return why; }, get rec() { return r; }, setOn(v) { on = !!v; why = ''; try { IO.local.setItem('hi:rec:on', on ? '1' : '0'); } catch (e) {} if (on && S) begin(S, 'turned on'); }, begin, attach, push, act, call, cp, read, fp, marks, clear(k) { try { IO.local.removeItem(key(k)); } catch (e) {} if (r && r.slot === k) r = null; } };
})();
const write = (p, o) => REC.call(o.kind, IO.write(p, o), ticket()); /* every model request goes through the recorder */
let S = null, busy = false, ctl = null, caps = { viewer: false }, menu = null, storyLimit = 120, turnBase = null, curBase = null; // r2.0.14 (A-10): the state before the player's choice, so a failed turn undoes the choice too
const U = GAME.ui || {};

/* ---------- icons (inline SVG, stroke) ---------- */
const ICONS = {
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', warn: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>', up: '<path d="M4 17l6-6 4 4 6-7"/><path d="M15 8h5v5"/>', down: '<path d="M4 7l6 6 4-4 6 7"/><path d="M15 16h5v-5"/>',
  wit: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  hands: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V5.5a1.5 1.5 0 0 1 3 0V12M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.5A6.5 6.5 0 0 1 5 16l-1.4-3a1.5 1.5 0 0 1 2.6-1.5L7 13"/>',
  nerve: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  slice: '<path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 2.5c-.6 1 .6 2 0 3M12 2.5c-.6 1 .6 2 0 3"/>',
  story: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  heat: '<path d="M12 22a7 7 0 0 0 7-7c0-4-3-6.5-4-10-2 1.5-3 3.5-3 5.5C10.5 9 9.5 8 9 6.5 6.5 8.5 5 11.5 5 15a7 7 0 0 0 7 7z"/>',
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  journal: '<path d="M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM5 17a2 2 0 0 1 2-2h12M9 7h6M9 10.5h4"/>',
  phone: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M11 18.5h2"/>',
  undo: '<path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  menu: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  yen: '<path d="M6 3l6 8 6-8M12 11v10M7.5 13h9M7.5 16.5h9"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  rise: '<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v4M5.6 9.6l1.4 1.4M18.4 9.6 17 11M2 22h20"/>',
  dusk: '<path d="M3 17h18M7 17a5 5 0 0 1 10 0M5 21h14M12 3v4M9.5 5.5 12 8l2.5-2.5"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  type: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10"/>',
  stop: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V5.5a1.5 1.5 0 0 1 3 0V13M17 8.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-1a7 7 0 0 1-5.6-2.8L4 15.5a1.5 1.5 0 0 1 2.3-2L8 15"/>',
  wave: '<path d="M2 12c2.5-4 5-4 7.5 0s5 4 7.5 0 3.5-3 5-2"/><path d="M2 17c2.5-4 5-4 7.5 0s5 4 7.5 0 3.5-3 5-2" opacity=".5"/>',
  hour: '<path d="M6 2h12M6 22h12M7 2c0 6 10 6 10 10S7 16 7 22M17 2c0 2-2 3.5-5 4.5"/>',
  bed: '<path d="M3 18V7M3 13h18v5M21 13a4 4 0 0 0-4-4h-6v4M7 11a1.5 1.5 0 1 0 0-.01"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  quest: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  rewind: '<path d="M11 18 4 12l7-6zM20 18l-7-6 7-6z"/>',
  hold: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-1.5v14c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-14c-3-.5-6 0-8 1.5zM12 6v14"/>',
  save: '<path d="M5 3h11l3 3v15H5zM8 3v5h7V3M8 21v-7h8v7"/>',
  quit: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  door: '<path d="M5 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18M13.5 12h.01"/>',
  cake: '<path d="M4 21h16v-8H4zM4 16c2 1.5 4 1.5 6 0s4-1.5 6 0 4 1.5 4 0M12 13V9M12 6.5c-.8-1 .2-2.2 0-3.5 1.4 1 1.6 2.6 0 3.5z"/>',
  rain: '<path d="M7 15a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.5 3.5 0 0 1 17.5 15zM8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
  send: '<path d="M4 12 20 4l-4 16-4-7zM12 13l8-9"/>',
  chev: '<path d="M15 5l-7 7 7 7"/>',
  sound: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  mute: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>',
  mapi: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>'
};
/* r2.2.1c: rendered UI art (art/ui-*.webp|mp4) wins where it exists; the drawn icon stays as the fallback if a file fails */
function uaURL(k) { const e = (GAME.uiArt || {})[k]; if (!e) return ''; if (e === 'atlas') { const kind = k.split('-')[0]; return atlasBad[kind] ? '' : uaURL('atlas-' + kind); } return `${GAME.artDir}ui-${k}.${e}`; }
/* r2.2.2: icons (ic-*) live in one atlas (the fx-* sticker atlas was removed in r2.3.10), drawn as a background cell; if an atlas fails, every picture from it falls back as a failed file would */
const atlasBad = {}, atlasSeen = {}, atlFb = new WeakMap();
function atlasPos(k) { if ((GAME.uiArt || {})[k] !== 'atlas') return null; const kind = k.split('-')[0]; const A = (GAME.uiAtlas || {})[kind]; if (!A || atlasBad[kind]) return null; const i = A.names.indexOf(k.slice(kind.length + 1)); return i < 0 ? null : { kind, c: i % A.cols, r: Math.floor(i / A.cols) }; }
function atlasEl(k, cls) { const p = atlasPos(k); const el = document.createElement('span'); el.className = (cls ? cls + ' ' : '') + 'at at-' + p.kind; el.style.setProperty('--c', String(p.c)); el.style.setProperty('--r', String(p.r)); el.setAttribute('aria-hidden', 'true'); el.dataset.atl = k; return el; }
const atlasHTML = (k, cls) => { const p = atlasPos(k); return `<span class="${cls ? cls + ' ' : ''}at at-${p.kind}" style="--c:${p.c};--r:${p.r}" aria-hidden="true" data-atl="${k}"></span>`; };
function atlasFail(kind) { if (atlasBad[kind]) return; atlasBad[kind] = true; document.querySelectorAll('.at-' + kind).forEach((el) => { const w = el.parentNode; if (w && w.classList && w.classList.contains('ri2')) { w.classList.add('nf'); el.remove(); return; } const fb = atlFb.get(el); const f = fb ? fb() : null; if (f) el.replaceWith(f); else el.remove(); }); }
function ic(name, cls) { const u = uaURL('ic-' + name); if (!u) return icSvg(name, cls); const w = document.createElement('span'); w.className = 'ri2'; if (atlasPos('ic-' + name)) { w.append(atlasEl('ic-' + name, 'i ri' + (cls ? ' ' + cls : '')), icSvg(name, cls)); return w; } const im = document.createElement('img'); im.className = 'i ri' + (cls ? ' ' + cls : ''); im.src = u; im.alt = ''; im.setAttribute('aria-hidden', 'true'); im.dataset.ic = name; w.append(im, icSvg(name, cls)); return w; } /* r2.2.1e: the rendered icon shows only where icons are large (CSS); small inline spots keep the drawn one */
const IC_ALIAS = { run: 'nerve', walk: 'pin', nap: 'bed', bath: 'rain', coffee: 'slice', food: 'slice', wish: 'star', shop: 'yen', gift: 'cake', ticket: 'cal', envelope: 'chat', lantern: 'spark', 'lantern-off': 'spark' }; /* r2.2.2: rendered-only names keep the drawn icon they replaced */
const icPath = (name) => ICONS[name] || ICONS[IC_ALIAS[name]] || ICONS.spark;
function icSvg(name, cls) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i' + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true'); s.innerHTML = icPath(name); return s; }
function rimg(k, cls, fb, alt) { const u = uaURL(k); if (!u) return fb ? fb() : null; if (atlasPos(k)) { const el = atlasEl(k, cls); if (alt) { el.removeAttribute('aria-hidden'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', alt); } if (fb) atlFb.set(el, fb); return el; } const im = h('img', { class: cls || '', src: u, alt: alt || '', 'aria-hidden': alt ? null : 'true', 'data-ua': k }); im.addEventListener('error', () => { const f = fb ? fb() : null; if (f) im.replaceWith(f); else im.remove(); }); return im; } /* r2.2.2: one rendered picture with its fallback; a file that fails swaps itself for the fallback */
const cgKey = (id) => { const k = 'cg-' + String(id || '').toLowerCase().replace(/[^a-z0-9]/g, ''); return uaURL(k) ? k : ''; }; /* r2.2.2: story card for event B-01k is art/ui-cg-b01k.webp */
const icH = (name) => atlasPos('ic-' + name) ? `<span class="ri2">${atlasHTML('ic-' + name, 'i ri')}<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icPath(name)}</svg></span>` : uaURL('ic-' + name) ? `<span class="ri2"><img class="i ri" src="${uaURL('ic-' + name)}" alt="" aria-hidden="true" data-ic="${name}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icPath(name)}</svg></span>` : `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icPath(name)}</svg>`;
const TAGICON = { text: 'phone', heart: 'heart', wit: 'wit', hands: 'hands', nerve: 'nerve', slice: 'slice', story: 'story', heat: 'heat', romance: 'heart' };

/* ---------- names & colours ---------- */
function colorOf(id) { const c = GAME.chars[id]; if (U.colors && U.colors[id]) return U.colors[id]; const k = (GAME.kin || {})[id]; if (k) return famColor(k.name) || 'var(--c-fam)'; if (!c) return 'var(--c-npc)'; if ((U.family || []).includes(id)) return 'var(--c-fam)'; if (c.role === 'antagonist') return 'var(--c-shadow)'; if (c.role === 'ally') return 'var(--c-ally)'; return 'var(--c-npc)'; }
function nameOf(id) { if (/^x:/.test(id || '')) return (XL[id] || {}).label || 'Someone'; const c = GAME.chars[id]; if (!c) return ((GAME.kin || {})[id] || {}).name || ''; if (c.knownAs && id !== 'yash') return 'Stranger'; if (U.short && U.short[id]) return U.short[id]; return c.name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; }
const initial = (id) => (nameOf(id).replace(/^(Mr\.|Mrs\.|Prof\.|Coach|Grandma|The)\s+/, '')[0] || '?').toUpperCase();
const av = (id, cls) => h('span', { class: 'av' + (cls ? ' ' + cls : ''), style: `--c:${colorOf(id)}`, 'aria-hidden': 'true' }, initial(id));
function idByFirst(first) { return Object.keys(GAME.chars).find((k) => GAME.chars[k].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] === first && !GAME.chars[k].knownAs) || null; }
const yen = (n) => '¥' + Number(n || 0).toLocaleString('en-US');
const phaseIcon = (min) => { const m = ((min % 1440) + 1440) % 1440; return m >= 300 && m < 600 ? 'rise' : m < 1020 && m >= 600 ? 'sun' : m >= 1020 && m < 1170 ? 'dusk' : 'moon'; };

/* ---------- formatting ---------- */
function inline(t) {
  return t.replace(/\*([^*\n]{1,240})\*/g, '<em>$1</em>').replace(E.MARK_RE, markHTML);
}
const SND_RE = /\b(a+h+|o+h+|o{2,}|m{2,}|h?m{2,}|n{2,}h*|n+g+h+|h+a+h+|ha{2,}|h+n{2,}|u+h+|ya+n+|hya+)\b(?![^<]*<\/i>)/gi, BED_RE = /\b(kimochii|kimochi|iku|motto|daisuki|suki|ikuu+)\b/gi;
function voiceAuto(html, quiet) { /* r2.3.16: her sounds and her bed words are drawn as voice, on every spoken line that is not a no or a hesitation */ if (quiet) return html;
  const lt = (w) => { let i = 0; return w.replace(/[^\s]/g, (ch) => `<i style="--i:${i++}">${ch}</i>`); }; /* r2.6.1: sounds move letter by letter; a shout shakes; the page styles them, the writer only writes them */
  return html.replace(/(<[^>]*>)|([^<]+)/g, (all, tag, txt) => tag || txt.replace(SND_RE, (m) => `<b class="k ks">${lt(m)}</b>`).replace(BED_RE, '<b class="k k0">$1</b>').replace(SHOUT_RE, (m) => `<b class="k kc">${m}</b>`)); }
const SHOUT_RE = /\b[A-Z][A-Z'’]{2,}(?:[ ,!-]+[A-Z][A-Z'’]+)*\b(?![^<]*<\/i>)/g;
function markHTML(all, pre, k, w) { /* r2.3.13: a voice mark the engine kept (E.restyle); a cry or a drawn-out word moves letter by letter */ const c = '+^~°'.indexOf(k);
  let i = 0; if (c !== 1 && c !== 2) return `${pre}<b class="k k${c}">${w}</b>`; return `${pre}<b aria-hidden="true" class="k k${c}">${w.replace(/(<[^>]*>)|(&[#\w]+;|[^<&])/g, (all, tag, ch) => (tag || (ch === ' ' ? ' ' : `<i style="--i:${i++}">${ch}</i>`)))}</b><span class="sr">${w.replace(/<[^>]*>/g, '')}</span>`; } /* r2.3.18 (brief §5): a screen reader hears the word once, never letter by letter */ /* r2.3.15 (Codex R313-F01): tags already made (an *emphasis*) pass through whole; only letters move */
function quoteSpans(t) { /* r3.3.0: spoken words always wear curly quotes; a quote is wrapped only when its tags balance inside it, so an *action* or a voice mark never breaks the markup */
  return t.replace(/&quot;([^]*?)&quot;/g, '“$1”').replace(/“[^”]*”/g, (m) => ((m.match(/<[a-z]/g) || []).length === (m.match(/<\//g) || []).length ? `<span class="q">${m}</span>` : m)); }
function fmtProse(t, md) {
  const seen = {}; let cb = false;
  return esc(t || '').split(/\n{1,}/).filter((p) => p.trim()).map((p) => {
    if (/^◇\s*INTERLUDE/.test(p)) return `<p class="ih">${icH('moon')}${p.replace(/^◇\s*/, '')}</p>`;
    if (/^\s*~/.test(p)) return `<p class="th">${inline(p.replace(/^\s*~\s*/, ''))}</p>`; // r2.0.11: Yash's thought
    { const t = /^\s*(&gt;&gt;|&lt;&lt;)\s*(\w+)\s*:\s*(.+)$/.exec(p); if (t) { const nm0 = nameOf(t[2].toLowerCase()) || t[2]; return `<p class="txt${t[1] === '&lt;&lt;' ? ' out' : ''}"><span class="who">${icH('phone')}${t[1] === '&lt;&lt;' ? 'You → ' + esc(nm0) : esc(nm0)}</span>${inline(t[3])}</p>`; } }
    p = p.replace(/^\{npc(?::\w*)?\}\s*([^&*|]{1,40}?)\s*\|\s*/, (all, lb) => `{npc}<b class="npcl">${lb}</b> `); // r2.0.12: a stranger's label
    const m = /^\{(\w+)\}\s*/.exec(p); let body = p;
    if (!m) return `<p>${inline(body.replace(/\{(\w+)\}\s*/g, ''))}</p>`;
    const id = m[1], c = GAME.chars[id], kin = (GAME.kin || {})[id]; body = inline(body.slice(m[0].length).replace(/\{(\w+)\}\s*/g, ''));
    const col = kin ? famColor(kin.name) : colorOf(id), nm = kin ? kin.name : c ? ((U.chatName && U.chatName[id]) || nameOf(id)) : '';
    if (kin || (U.family || []).includes(id)) return `<p class="dl chat" data-w="${id}" style="--c:${col}"><span class="who">${esc(nm)}</span><span class="bub">${body.replace(/^&quot;|&quot;$/g, '')}</span></p>`;
    let mood = ''; if (E.hasSprites(id)) { seen[id] = (seen[id] || 0) + 1; const hit = (md || []).find((x) => x[0] === id && x[2] === seen[id]); mood = hit ? hit[1] : (E.guessMood(p.slice(m[0].length)) || FMAP[moodOf(id)] || 'neutral'); }
    const beat = mood && !cb && hitClose(mood) ? (cb = true) : false;
    return `<p class="dl" data-w="${id}" style="--c:${col}"${mood ? ` data-m="${mood}"` : ''}${beat ? ' data-cb="1"' : ''}>${nm ? `<span class="who">${ART.has(id) && !(c.knownAs && id !== 'yash') ? `<img class="mini" src="${miniURL(id, mood)}" alt="">` : ''}${esc(nm)}</span>` : ''}${voiceAuto(quoteSpans(body), S && E.quietLine(S, p, id))}</p>`;
  }).join('');
}
function cutAtSentence(txt, n) { const re = /[.!?…]["”’)\]]*(\s+|$)|\n/g; let m, last = 0, count = 0; const ends = []; while ((m = re.exec(txt))) { if (m.index + m[0].length > txt.length - 1 && !/\s$/.test(m[0]) && m[0] !== '\n') break; ends.push(m.index + m[0].length); } return ends; }
function parseOpt(text) { const m = /^\[(\w+)\]\s*([^]*?)(?:\s*\(([^()]{1,24})\))?\s*$/.exec(text || ''); return m ? { tag: m[1], text: m[2], tone: m[3] || '' } : { tag: '', text: text || '', tone: '' }; }

/* ---------- persistence ---------- */
let trimWarned = false; let cloudSkips = 0; let devFailShown = false;
function devFailCard() { card('Not saved on this device', IO.cloudOK() ? 'This device refused to store your last choice (its storage is full or blocked). Your cloud save keeps going. Make a backup so nothing is lost if the cloud is unreachable later.' : 'This device refused to store your last choice (its storage is full or blocked), and cloud saves are unavailable here. Make a backup now, or progress since your last save may be lost.', [['Make a backup', () => { closeCard(); backupSheet(); }], ['Not now', closeCard]], 'warn'); }
try { document.addEventListener('visibilitychange', () => { if (document.hidden && cloudSkips && S) persist(true); }); window.addEventListener('pagehide', () => { if (cloudSkips && S) persist(true); }); } catch (e) {}
let keepToasted = false; /* r3.0.2: the Volume 1 ending keepsake (IO.keepV1); its packing and device write happen before keepV1 first waits, so the copy is the state at this call */
function keepNow() { if (!S || !S.flags || !S.flags.volume1 || S.flags.freeRoam || S.lab) return Promise.resolve(null); return IO.keepV1(S).then((r) => { if (r && r.wrote && !keepToasted) { keepToasted = true; toast(r.ok ? 'Volume 1 ending kept' + (r.device && r.cloud ? ' on this phone and in your account.' : r.cloud ? ' in your account.' : ' on this phone.') : 'Couldn\u2019t keep a copy of the Volume 1 ending (storage full). Your save itself is fine.'); } return r; }).catch(() => null); }
async function persist(force) { /* r2.0.16 (A-24): the device copy every choice; the cloud every third choice, at every scene or day end, and when the page is hidden */
  if (!S) return; try { if (!S.lab) IO.local.setItem('hi:last', String(S.slot)); } catch (e) {} const dv = IO.deviceSave(S); keepNow(); REC.cp(S); /* r2.3.4 (F7): a fingerprint at every save */ if (!dv.ok) { if (!devFailShown) { devFailShown = true; devFailCard(); } } else devFailShown = false; /* r2.1.7 (ST-6): a failed device write is never silent */ if (dv.trimmed && !trimWarned) { trimWarned = true; toast(IO.cloudOK() ? 'Device storage is full, so older pages and undo points stay only in your cloud save. Make a backup from the menu.' : 'Device storage is full, so this device keeps fewer pages and no undo points. Make a backup from the menu.'); } else if (dv.bytes > 4.2e6) toast('Device storage is nearly full. Your cloud save is safe; make a backup from the menu.');
  const due = force || cloudSkips >= 2 || !S.scene.open || S.flow !== 'menu' || S.scene.kind === 'hub';
  if (IO.cloudOK() && !due) cloudSkips++; else if (IO.cloudOK()) { cloudSkips = 0; try { const r = await IO.cloudSave(S); if (r && r.reason === 'conflict') conflictCard(r.head); if (r && r.reason === 'partial' && S.meta.logGap && await IO.fillGap(S).catch(() => false)) { const r2 = await IO.cloudSave(S); if (r2 && r2.ok) toast('Older pages recovered from your cloud save.'); } else if (r && r.reason === 'partial' && !partialAsked) { partialAsked = true; partialCard(r.head); } } catch (e) { cloudSkips = 2; toast('Cloud save failed this time; your device copy is kept. It retries on your next choice.'); } }
  drawTabs();
}
let partialAsked = false;
function partialCard(head) { card('Some pages are missing', `This copy of the game is missing ${S.meta.logCut || S.meta.logGap || 'some'} story pages that your cloud save still has (Day ${head.day}). Your cloud save is left as it is; this device keeps saving its own copy.`, [['Keep the cloud save', () => closeCard()], ['Save this copy over it', async () => { closeCard(); await IO.cloudSave(S, true); toast('Saved this copy.'); }]], 'save'); } /* r2.2.5 (Codex SV-01): a shortened copy is never promoted silently */
function conflictCard(head) { card('Newer game elsewhere', `This slot was saved from another tab or device (Day ${head.day}). Which one do you want?`, [['Load the newer one', async () => { closeCard(); const s = await IO.loadCloud(S.slot); if (!s) return toast('Couldn\'t read the cloud game; this one stays open.'); newEpoch(); wmUndo = []; S = E.load(s); try { IO.deviceSave(S); } catch (e) {} render(); resume(); }], ['Keep this one', async () => { closeCard(); await IO.cloudSave(S, true); toast('Kept this game.'); }]], 'save'); }

