/* HEAT INDEX UI controller (r1.1 "Thermal" UI). Turn logic unchanged from r1; drawing, screens and sheets rebuilt. */
const UI = (() => {
const $ = (s, r = document) => r.querySelector(s);
const h = (tag, attrs = {}, ...kids) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (k === 'class') el.className = v; else if (k === 'style') el.setAttribute('style', v); else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'src' && tag === 'img' && typeof PIC !== 'undefined' && PIC.owns(v)) PIC.set(el, v); /* r2.2.6: character and place pictures go through the loader */ else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v); } for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(String(c))); return el; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let epoch = 0; /* r2.3.4 (F6, M1 A2): every model request carries a ticket for the game and generation it was asked for; loading, a new game, the title, a rewind, a restore, a conflict choice or Stop starts a new generation, so an older reply changes nothing */
const ticket = () => ({ S, e: epoch }); const live = (t) => !!t && t.S === S && t.e === epoch;
function newEpoch() { epoch++; VO.stop(); if (ctl) try { ctl.abort(); } catch (e) {} ctl = null; busy = false; chatBusy = null; turnBase = null; curBase = null; reactNow = null; }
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
    play(w, k, seed) { if (!on || !ctx || document.hidden) return; const c = ((GAME.voices[w] || {}).clips || {})[k] || []; if (!buf[w]) { load(w); return; } if (!c.length) return; const [t, d] = c[Math.abs(seed) % c.length]; stop(); const s = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = vol; s.buffer = buf[w]; s.connect(g); g.connect(ctx.destination); s.start(0, t, d); cur = s; MUS.duck(d); } }; })();
document.addEventListener('pointerdown', () => VO.unlock(), { capture: true, passive: true });
const REC = (() => { const ZP = '\u0002hz1', CAP = 1.6e6; let on = false, r = null, depth = 0, dirty = false, why = '';
  try { on = IO.local.getItem('hi:rec:on') === '1'; } catch (e) {}
  const key = (k) => 'hi:rec:s' + k; const clone = (x) => JSON.parse(JSON.stringify(x));
  const PAGEF = ['kind', 'choice', 'prose', 'text', 'menu', 'heat', 'items', 'unk', 'unx', 'from', 'to'];
  const page = (e) => PAGEF.map((k) => e[k] === undefined ? null : e[k]); /* what a page shows and offers; read marks and undo points are not story */
  const canon = (x) => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((j) => [j, v[j]])) : v); /* key order is not part of the game (a flag set at load or later is the same flag) */
  let legacy = false; /* a replay of an r2.3.4 recording (no page evidence) compares the old fingerprint */
  const marks = (G) => { const L = E.load(clone(G)); if (legacy) return { h: E.sha(JSON.stringify(E.snapshot(L))) + ':' + L.log.length }; return { h: E.sha(canon(E.snapshot(L))) + ':' + L.log.length, s: E.sha(canon([L.set, L.log.map(page)])) }; }; /* the game as it would load from storage. r2.3.5 (Codex R234-RE1/RE2): h = the rewind state + page count; s = every page's words, choice and menu, and the settings */
  const fp = (G) => marks(G).h;
  function read(k) { try { const t = IO.local.getItem(key(k)); return t ? JSON.parse(t.startsWith(ZP) ? IO.unlz(t.slice(ZP.length)) : t) : null; } catch (e) { return null; } }
  function save() { if (!r || !dirty) return; dirty = false; try { const t = ZP + IO.lz(JSON.stringify(r)); if (t.length * 2 > CAP || IO.lsUsage() + t.length * 2 > 4.4e6) { on = false; why = 'full'; try { IO.local.setItem('hi:rec:on', '0'); } catch (e) {} toast('The recording is full and has stopped. Export it from Menu.'); return; } IO.local.setItem(key(r.slot), t); } catch (e) { on = false; why = 'not stored'; toast('The recording could not be stored and has stopped. Export it from Menu.'); } } /* never at the cost of the save itself */
  function begin(G, why) { if (!on || !G) return; save(); /* the last game's recording is stored before another begins */ const st = clone(G); /* undo points included: a rewind behind the start replays the same */ r = { format: 'HEATINDEX-REC', v: 2, game: GAME.id, build: APPV, slot: G.slot, seed: G.seed, at: new Date().toISOString(), why: why || '', start: st, steps: [marks(G)] }; dirty = true; save(); }
  function attach(G) { if (!on || !G) return; save(); const old = read(G.slot); if (old && old.seed === G.seed) { r = old; push({ a: 'reload' }); cp(G); } else begin(G, 'opened'); }
  function push(x) { if (!on || !r) return; r.steps.push(clone(x)); dirty = true; }
  function act(name, args, fn) { if (!on || !r || depth) return fn(); push({ a: name, x: args || [] }); depth++; try { return fn(); } finally { depth--; } } /* a nested call made by an action is part of that action */
  function call(kind, p, T) { if (!on || !r) return p; const st = { m: kind }; r.steps.push(st); dirty = true; return p.then((res) => { st.t = res.text; if (res.truncated) st.tr = 1; if (!live(T)) st.late = 1; dirty = true; return res; }, (e) => { st.err = (e && e.code) || 'error'; if (e && e.text) st.t = String(e.text); dirty = true; throw e; }); }
  function cp(G) { if (!on || !r || !G || G.slot !== r.slot || G.seed !== r.seed) return; const k = marks(G); const last = [...r.steps].reverse().find((x) => x.h); if (!last || last.h !== k.h || last.s !== k.s) push(k); save(); }
  return { get on() { return on; }, get why() { return why; }, get rec() { return r; }, setOn(v) { on = !!v; why = ''; try { IO.local.setItem('hi:rec:on', on ? '1' : '0'); } catch (e) {} if (on && S) begin(S, 'turned on'); }, begin, attach, push, act, call, cp, read, fp, marks, set legacy(v) { legacy = !!v; }, clear(k) { try { IO.local.removeItem(key(k)); } catch (e) {} if (r && r.slot === k) r = null; } };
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
function quoteSpans(t) { return t.replace(/(&quot;[^]*?&quot;|“[^”]*”)/g, '<span class="q">$1</span>'); }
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
async function persist(force) { /* r2.0.16 (A-24): the device copy every choice; the cloud every third choice, at every scene or day end, and when the page is hidden */
  if (!S) return; try { if (!S.lab) IO.local.setItem('hi:last', String(S.slot)); } catch (e) {} const dv = IO.deviceSave(S); REC.cp(S); /* r2.3.4 (F7): a fingerprint at every save */ if (!dv.ok) { if (!devFailShown) { devFailShown = true; devFailCard(); } } else devFailShown = false; /* r2.1.7 (ST-6): a failed device write is never silent */ if (dv.trimmed && !trimWarned) { trimWarned = true; toast(IO.cloudOK() ? 'Device storage is full, so older pages and undo points stay only in your cloud save. Make a backup from the menu.' : 'Device storage is full, so this device keeps fewer pages and no undo points. Make a backup from the menu.'); } else if (dv.bytes > 4.2e6) toast('Device storage is nearly full. Your cloud save is safe; make a backup from the menu.');
  const due = force || cloudSkips >= 2 || !S.scene.open || S.flow !== 'menu' || S.scene.kind === 'hub';
  if (IO.cloudOK() && !due) cloudSkips++; else if (IO.cloudOK()) { cloudSkips = 0; try { const r = await IO.cloudSave(S); if (r && r.reason === 'conflict') conflictCard(r.head); if (r && r.reason === 'partial' && S.meta.logGap && await IO.fillGap(S).catch(() => false)) { const r2 = await IO.cloudSave(S); if (r2 && r2.ok) toast('Older pages recovered from your cloud save.'); } else if (r && r.reason === 'partial' && !partialAsked) { partialAsked = true; partialCard(r.head); } } catch (e) { cloudSkips = 2; toast('Cloud save failed this time; your device copy is kept. It retries on your next choice.'); } }
  drawTabs();
}
let partialAsked = false;
function partialCard(head) { card('Some pages are missing', `This copy of the game is missing ${S.meta.logCut || S.meta.logGap || 'some'} story pages that your cloud save still has (Day ${head.day}). Your cloud save is left as it is; this device keeps saving its own copy.`, [['Keep the cloud save', () => closeCard()], ['Save this copy over it', async () => { closeCard(); await IO.cloudSave(S, true); toast('Saved this copy.'); }]], 'save'); } /* r2.2.5 (Codex SV-01): a shortened copy is never promoted silently */
function conflictCard(head) { card('Newer game elsewhere', `This slot was saved from another tab or device (Day ${head.day}). Which one do you want?`, [['Load the newer one', async () => { closeCard(); const s = await IO.loadCloud(S.slot); if (!s) return toast('Couldn\'t read the cloud game; this one stays open.'); newEpoch(); wmUndo = []; S = E.load(s); try { IO.deviceSave(S); } catch (e) {} render(); resume(); }], ['Keep this one', async () => { closeCard(); await IO.cloudSave(S, true); toast('Kept this game.'); }]], 'save'); }

/* ---------- screens ---------- */
function screen(name) { document.body.dataset.screen = name; window.scrollTo(0, 0); }
async function boot() {
  try { if (!IO.local.getItem('hi:adult')) return gate(); } catch (e) {}
  title();
}
function markEl() { const m = h('h1', { class: 'mark' }, 'Heat Index'); if (!uaURL('logo')) return m; m.textContent = ''; m.classList.add('logo'); m.append(rimg('logo', 'logoimg', () => { m.classList.remove('logo'); return document.createTextNode('Heat Index'); }, 'Heat Index')); return m; } /* r2.2.2: the rendered logo; the lettered mark if it fails */
function gate() {
  screen('gate'); const app = $('#app'); app.innerHTML = '';
  app.append(h('section', { class: 'gate' }, markEl(), h('p', { class: 'tagline' }, 'Tokyo, April 2026 to April 2027'),
    h('p', { class: 'lede' }, 'An interactive romance for adults, with explicit sexual content between consenting adults, a crime thread, and real consequences. Every scene is written live with your own Claude account.'),
    h('button', { class: 'primary wide', onclick: () => { try { IO.local.setItem('hi:adult', '1'); } catch (e) {} title(); } }, 'I am 18 or older: continue')));
}
async function title() {
  if (S) REC.push({ a: 'title' }); newEpoch(); wmUndo = []; /* r2.1.7 (ST-1) */ dayCardClear(); /* r2.2.5 (Codex WP-03): a day card never covers the title */ vnClose(); SND.off(); openId = null; screen('title'); MUS.cue('title'); const app = $('#app'); app.innerHTML = '';
  applyUiArt(); const hero = h('div', { class: 'hero' }); hero.innerHTML = ART.keyArt(); const tb = GAME.titleBg || {}; const tsrc = uaURL('title') || ((GAME.bgs[tb.code] || []).includes(tb.v) ? `${GAME.artDir}bg-${tb.code}${tb.v === 'day' ? '' : '-' + tb.v}.webp` : ''); if (tsrc) hero.append(h('img', { class: 'kimg' + (uaURL('title') ? '' : ' kb'), src: tsrc, alt: '' })); if (uaURL('v-title') && (S ? motionOn() : !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) && !document.body.classList.contains('nomotion')) hero.append(loopVideo('title', 'tvid')); /* r2.2.1c */
  const wrap = h('section', { class: 'title' }, hero, markEl(), h('p', { class: 'tagline' }, `Tokyo, April 2026. Arc A: ${(U.arcName || {}).A || ''}`));
  const list = h('div', { class: 'slots' }, h('p', { class: 'muted' }, 'Loading saves…')); wrap.append(list);
  const lab = h('div', { class: 'labbox' }); wrap.append(lab);
  wrap.append(h('div', { class: 'foot' }, h('button', { class: 'ghost', onclick: backupSheet }, ic('save'), 'Backups'), h('span', { class: 'muted small' }, (IO.preview ? 'Association · isolated playtest · ' : 'Release ') + APPV)));
  app.append(wrap);
  if (!IO._inited) { caps = await IO.init(); IO._inited = true; }
  if (!caps.viewer || !caps.sample) list.before(h('div', { class: 'note warn' }, caps.viewer ? 'This view can\'t reach Claude, so scenes can\'t be written. Allow Claude for this page when asked, or open it from your claude.ai link.' : 'Open this game from its claude.ai link (in Safari or any browser) so scenes can be written and saved to your account.'));
  else if (!caps.db) list.before(h('div', { class: 'note' }, 'Cloud saves are unavailable in this view; progress is kept on this device only. Make backups.'));
  { const li = IO.labInfo(); lab.append(h('h3', {}, 'Scene Lab'), h('p', { class: 'muted small' }, 'One scene with any of them, anywhere, everything open. Outside the story: it never touches your games. Kept on this device only, the latest ' + IO.DEVICE_LOG + ' pages.'), h('div', { class: 'row' }, li ? h('button', { onclick: labCont }, ic('play'), 'Continue: ' + li.women.map(nameOf).join(' & ')) : null, h('button', { class: 'primary', style: 'flex:1', onclick: () => labSetup() }, ic('spark'), 'New lab scene'))); } /* r2.3.8 */
  const info = await IO.slotInfo(); list.innerHTML = '';
  if (IO.preview) {
    const empty = [1, 2, 3].find((k) => !info[k]);
    list.append(h('div', { class: 'choicebox' }, h('h3', {}, 'Milestone A · The Association'),
      h('p', { class: 'muted' }, 'Start on May 6 with a test setup. Stories are device-only and separate from the live game.'),
      h('button', { class: 'primary wide', disabled: !empty, onclick: () => startAssociationTest(empty) }, 'Start the May 6 playtest')));
  }
  let last = 0; try { last = +IO.local.getItem('hi:last') || 0; } catch (e) {}
  if (last && info[last]) list.prepend(h('button', { class: 'primary wide resume', onclick: () => cont(last) }, ic('play'), `Continue: Day ${info[last].day}, ${((GAME.places[info[last].place] || {}).name || '')}`));
  for (const k of [1, 2, 3]) { const i = info[k]; list.append(h('div', { class: 'slot' + (i ? ' full' : '') }, h('span', { class: 'num' }, String(k)),
    h('div', { class: 'meta' }, h('b', {}, i ? `Day ${i.day}, ${E.fmtDate(i.day)}` : 'Empty slot')), h('div', { class: 'muted small' }, i ? ((GAME.places[i.place] || {}).name || '') : 'Start a new story here.'),
    h('div', { class: 'acts' }, i ? h('button', { class: 'primary', onclick: () => cont(k) }, ic('play'), 'Continue') : null, h('button', { onclick: () => i ? confirmCard(`Start over in slot ${k}? The game saved there will be deleted.`, async () => { await IO.deleteSlot(k); setup(k); }) : setup(k) }, i ? 'New game' : 'Start a new game')))); }
}
function setup(slot) {
  screen('setup'); const app = $('#app'); app.innerHTML = ''; const set = { voice: '2p', burn: 'Standard' };
  const choice = (key, label, opts, hint) => h('div', { class: 'choicebox' }, h('h3', {}, label), h('div', { class: 'seg', role: 'group', 'aria-label': label }, opts.map(([v, t]) => h('button', { 'aria-pressed': set[key] === v ? 'true' : 'false', onclick: (e) => { set[key] = v; const b0 = e.currentTarget; b0.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === b0 ? 'true' : 'false')); } }, t))), hint ? h('p', { class: 'hint' }, hint) : null);
  app.append(h('section', { class: 'setup' }, h('h1', { class: 'mark', style: 'font-size:2.6rem' }, 'New game'), h('p', { class: 'tagline' }, `Slot ${slot}. You can change all of this later from the menu.`),
    choice('voice', 'How the story talks to you', [['2p', 'You (2nd person)'], ['3p', 'He (3rd person)']]),
    choice('burn', 'Burn', [['Slow', 'Slow'], ['Standard', 'Standard'], ['Hot', 'Hot']], 'How soon charged moments are offered. It never overrides anyone\'s willingness.'),
    h('div', { class: 'row' }, h('button', { onclick: title }, 'Back'), h('button', { class: 'primary', style: 'flex:1', onclick: () => start(slot, set) }, 'Board the Skyliner'))));
}
async function start(slot, set) {
  newEpoch(); wmUndo = []; S = E.fresh(slot, set); S.meta.device = IO.device; const h0 = await IO.readHead(slot).catch(() => null); if (h0) S.meta.saveNo = h0.saveNo; IO.markDirty(slot, 0);
  render(); const ev = E.forcedEvent(S) || E.requiredHandoff(S); E.openScene(S, { event: ev.id }); REC.begin(S, 'new game'); REC.push({ a: 'runTurn', x: ['scene', { choice: 'begin the scene' }] }); await runTurn('scene', { choice: 'begin the scene' });
}
async function startAssociationTest(slot) {
  if (!IO.preview || !slot || (await IO.slotInfo())[slot]) return;
  newEpoch();
  wmUndo = [];
  S = E.fresh(slot);
  Object.assign(S.clock, { day: GAME.association.prep.from, min: 780 });
  S.today.day = S.clock.day;
  S.arc = 'B';
  S.pace = 'week';
  S.yash.knack = 'wit';
  S.eventsDone = ['A-24', 'B-01'];
  S.flags.a24 = 'mio';
  Object.assign(S.rel.mio, GAME.chars.mio.start, { met: true, status: 'active', T: 2 });
  S.scene.place = GAME.association.prep.place;
  S.today.hubWritten = true;
  render();
  REC.begin(S, 'May 6 Association test setup');
  showMap();
}
const errText = (e) => String((e && (e.name && e.message ? e.name + ': ' + e.message : e.message || e.code || e.name)) || e || 'unknown error').slice(0, 220);
let opening = false; /* r2.8.2: Continue always answers: a card at once, one load at a time, a note when it is slow, and the real reason when it fails (it used to stop silently) */
async function cont(slot) { if (opening) return; opening = true; newEpoch(); const my = epoch; let step = 'reading the save';
  card('Opening your game', 'Reading your save…', [], 'save');
  const slow = setTimeout(() => { if (epoch === my && opening) card('Still opening', 'Your save is still on its way from your account. On a slow connection this can take a while.', [['Stop waiting', () => { epoch++; opening = false; closeCard(); }]], 'hour'); }, 12000);
  try { const s = await IO.loadSlot(slot); if (epoch !== my) return;
    if (!s) return card('Couldn\'t load', 'This save couldn\'t be read' + (IO.loadErr ? ' (' + errText(IO.loadErr) + ')' : '') + '. Try a backup from the Backups screen.', [['OK', closeCard]], 'warn');
    step = 'opening the game'; wmUndo = []; S = E.load(s); REC.attach(S);
    step = 'drawing the screen'; closeCard(); render(); resume();
  } catch (e) { if (epoch === my) card('Couldn\'t open this game', 'Something went wrong while ' + step + ': ' + errText(e) + '. Your save has not been changed. Please send Claude a screenshot of this message.', [['OK', () => { closeCard(); title(); }]], 'warn'); }
  finally { clearTimeout(slow); opening = false; } }
/* ---------- r2.3.8 "Scene Lab" ---------- */
function labDefaults() { let o = null; try { o = JSON.parse(IO.local.getItem('hi:lab:last') || 'null'); } catch (e) {} return Object.assign({ women: ['airi'], stage: 'deep', place: 'PL-RES-304', season: 'spring', time: 'E', opening: 'already', card: null, outfit: null }, o || {}); }
function labSetup(o0) {
  screen('setup'); const app = $('#app'); const L = GAME.lab; const o = o0 || labDefaults();
  const draw = () => { app.innerHTML = ''; const places = E.labPlaces(o.women); if (!places.includes(o.place)) o.place = places[0]; const why = E.labWhy(o);
    const seg = (label, key, opts, hint, multi) => h('div', { class: 'choicebox' }, h('h3', {}, label), h('div', { class: 'seg wrap', role: 'group', 'aria-label': label }, opts.map(([v, t, off]) => h('button', { 'aria-pressed': (multi ? o[key].includes(v) : o[key] === v) ? 'true' : 'false', disabled: off ? true : null, title: off || null, onclick: () => { if (multi) { o[key] = o[key].includes(v) ? o[key].filter((x) => x !== v) : o[key].concat(v).slice(-4); if (!o[key].length) o[key] = [v]; } else o[key] = v; draw(); } }, t))), hint ? h('p', { class: 'hint' }, hint) : null);
    const pair = o.women.length > 1;
    app.append(h('section', { class: 'setup lab' }, h('h1', { class: 'mark', style: 'font-size:2.4rem' }, 'Scene Lab'), h('p', { class: 'tagline' }, 'One scene, outside the story. Their personalities and how they get on stay true; the history is what you pick here.'),
      seg('Who (tap one, or up to four together)', 'women', GAME.romance.map((id) => [id, nameOf(id)]), pair ? 'Together: it turns into a group as soon as each of them says she wants it, in her own words.' : null, true),
      seg('Where they stand with Yash', 'stage', Object.entries(L.stages).map(([k, v]) => [k, v.name, pair && !L.groupFrom.includes(k) ? 'With more than one woman, pick First time or later' : null]), L.stages[o.stage].hint),
      seg('Where', 'place', places.map((c) => [c, GAME.places[c].name])),
      seg('When', 'time', Object.entries(L.times).map(([k, v]) => [k, v[1]])),
      seg('Season', 'season', Object.entries(L.seasons).map(([k, v]) => [k, v[1]])),
      seg('Opening', 'opening', Object.entries(L.openings).map(([k, v]) => [k, v.replace(/,.*$/, '')])),
      seg('Tone', 'card', [[null, 'Let it find its own'], ...GAME.cards.map((c) => [c, c])], 'A wish, not an order: her mood and the rules still decide.'),
      seg('Outfit', 'outfit', [[null, 'As it fits'], ...Object.entries(L.outfits)], 'Only where her pictures exist.'),
      why ? h('p', { class: 'note warn' }, why) : null,
      h('div', { class: 'row' }, h('button', { onclick: title }, 'Back'), h('button', { onclick: () => { labRandom(o); draw(); } }, ic('spark'), 'Surprise me'), h('button', { class: 'primary', style: 'flex:1', disabled: why ? true : null, onclick: () => labStart(o) }, ic('play'), 'Start the scene')))); };
  draw(); }
function labRandom(o) { const L = GAME.lab, pick = (a) => a[Math.floor(Math.random() * a.length)]; const n = Math.random() < 0.55 ? 1 : Math.random() < 0.7 ? 2 : 3; o.women = GAME.romance.slice().sort(() => Math.random() - 0.5).slice(0, n);
  o.stage = o.women.length > 1 ? pick(L.groupFrom) : pick(Object.keys(L.stages)); o.place = pick(E.labPlaces(o.women)); o.time = pick(Object.keys(L.times)); o.season = pick(Object.keys(L.seasons)); o.opening = pick(Object.keys(L.openings)); o.card = null; o.outfit = null; }
async function trailExport() { const t = IO.trailGet(); if (!t.length) return { ok: false }; return IO.download('heat-index-trail-' + (S.lab ? 'lab' : 'day' + S.clock.day) + '.json', JSON.stringify({ format: 'HEATINDEX-TRAIL', game: GAME.id, build: APPV, at: new Date().toISOString(), entries: t }, null, 1)); }
function labMem(o) { /* r2.4.2: the lab remembers its earlier scenes on this device (what was said, for habits) and counts them (her "today"); never in a story save */
  let past = [], run = 0; try { past = JSON.parse(IO.local.getItem('hi:lab:past') || '[]'); if (!Array.isArray(past)) past = []; run = parseInt(IO.local.getItem('hi:lab:run') || '0', 10) || 0; } catch (e) { past = []; }
  try { const prev = IO.labLoad(); const lp = prev ? E.labPast(prev) : null; if (lp && !past.some((p) => p && p.s === lp.s)) past.push(lp); } catch (e) {}
  past = past.filter((p) => p && p.t).slice(-6); run += 1;
  try { IO.local.setItem('hi:lab:past', JSON.stringify(past)); IO.local.setItem('hi:lab:run', String(run)); } catch (e) {}
  return Object.assign({}, o, { run, past }); }
async function labStart(o) {
  if (E.labWhy(o)) return; try { IO.local.setItem('hi:lab:last', JSON.stringify(o)); } catch (e) {}
  if (!IO._inited) { caps = await IO.init(); IO._inited = true; }
  if (!IO.trailOn) IO.setTrail(true); /* r2.3.11b: the lab is the test bench: its last ten requests and replies are kept on this device so a refused turn can be sent for review */ newEpoch(); wmUndo = []; S = E.labState(labMem(o), { voice: '2p' }); S.meta.device = IO.device; IO.labDelete(); render(); REC.begin(S, 'lab'); REC.push({ a: 'runTurn', x: ['scene', { choice: 'begin the scene' }] }); await runTurn('scene', { choice: 'begin the scene' });
}
async function labCont() { if (!IO._inited) { caps = await IO.init(); IO._inited = true; } newEpoch(); const s = IO.labLoad(); if (!s) return card('Couldn\'t load', 'The lab scene couldn\'t be read. Start a new one.', [['OK', closeCard]], 'warn'); wmUndo = []; S = E.load(s); REC.attach(S); render(); resume(); } /* r2.3.13 (Codex SL-02): Continue keeps recording like a story game */
function resume() {
  if (S.pending) return card('Finish writing this turn', 'Your last choice was saved, but its scene wasn\'t finished. Write it now?', [['Write it now', () => { closeCard(); runTurn(S.pending.kind, S.pending.action); }], ['Not now', () => { closeCard(); showFlow(); }]], 'story');
  showFlow();
}

/* ---------- play screen ---------- */
function render() { applyUiArt(); if (S && !S.lab) E.socialWeek(S); /* r2.11 */
  screen('play'); const app = $('#app'); app.innerHTML = '';
  app.append(h('header', { class: 'hud', id: 'bar' }), h('nav', { id: 'menu', 'aria-label': 'Choices' }), h('footer', { class: 'tabs', id: 'tabs' }));
  drawTabs(); drawBar();
}
function unread() { if (!S) return 0; let seen = 0; try { seen = +IO.local.getItem('hi:seen:' + S.slot) || 0; } catch (e) {} return Math.max(0, S.msgs.filter((m) => m.from !== 'yash').length - seen); }
function markRead() { try { IO.local.setItem('hi:seen:' + S.slot, String(S.msgs.filter((m) => m.from !== 'yash').length)); } catch (e) {} }
function drawTabs() {
  const t = $('#tabs'); if (t && S) fillTabs(t); const d = $('.vn .vdock'); if (d && S) fillTabs(d);
}
function readPending() { if (!S || !vn || !vn.e || !vn.paras || busy) return false; const lp = [...S.log].reverse().find((x) => x.prose); return vn.e === lp && !lp.rd && vn.i < vn.paras.length - 1; } /* r2.2.5 (Codex D-N3): the newest turn is still being read */
const afterRead = (fn) => (...a) => { if (readPending()) return toast('Read to the end of this turn first (or tap Skip).'); return fn(...a); }; /* what a turn changed (a number, a note, a goal) is not on the phone or in People before the page shows it */
function fillTabs(t) { t.innerHTML = ''; const n = unread() + chatUnread();
  const tab = (key, icon, label, fn, extra) => h('button', { onclick: fn, 'data-tab': key, 'aria-label': label + (extra ? ` (${extra} new)` : '') }, ic(icon), label, extra ? h('span', { class: 'badge' }, String(extra)) : null);
  if (S.lab) return t.append(tab('people', 'people', 'People', afterRead(statusSheet)), tab('undo', 'undo', 'Undo', back), tab('menu', 'menu', 'Menu', moreSheet)); /* r2.3.8: the lab has no journal or phone */
  t.append(tab('people', 'people', 'People', afterRead(statusSheet)), tab('journal', 'journal', 'Journal', afterRead(journalSheet)), tab('map', 'mapi', 'Map', afterRead(vnMap)), tab('phone', 'phone', 'Phone', afterRead(phoneSheet), n), tab('undo', 'undo', 'Undo', back), tab('menu', 'menu', 'Menu', moreSheet)); }
function drawBar() {
  const b = $('#bar'); if (!b || !S) return; const p = GAME.places[S.scene.place]; const slot = E.slotOf(S.clock.min);
  b.dataset.heat = String(Math.min(2, S.scene.heat || 0));
  const pips = h('span', { class: 'pips', title: 'Parts of the day: morning, afternoon, evening, night', 'aria-label': `Time of day: ${{ M: 'morning', A: 'afternoon', E: 'evening', N: 'night' }[slot] || ''}` }, GAME.cal.slotOrder.map((k) => h('i', { class: k === slot ? 'now' : (S.today.played || []).includes(k) ? 'on' : '' })));
  b.innerHTML = '';
  b.append(h('div', { class: 'r1' }, h('span', { class: 'phase' }, ic(phaseIcon(S.clock.min))), h('span', {}, E.hhmm(S.clock.min)), h('span', { class: 'grow muted', style: 'font-weight:600' }, S.lab ? 'Scene Lab' : `Day ${S.clock.day}, ${E.fmtDate(S.clock.day)}`), S.lab ? null : h('span', { class: 'yen', title: 'Purse' }, yen(S.yash.purse))),
    h('div', { class: 'r2' }, ic('pin'), h('span', { class: 'grow pl' }, p ? p.name : ''), pips, h('button', { class: 'snd', 'aria-label': SND.live ? 'Turn ambient sound off' : 'Turn ambient sound on', onclick: toggleSound }, ic(SND.live ? 'sound' : 'mute'))));
  if (SND.live) SND.set(soundKind()); MUS.cue(musicCue());
  document.documentElement.style.setProperty('--fs', { S: '16px', M: '18px', L: '20px' }[S.set.text] || '18px');
  requestAnimationFrame(() => document.documentElement.style.setProperty('--barh', b.offsetHeight + 'px')); document.body.classList.toggle('nomotion', S.set.motion === false);
}
const isOpener = (e) => e && (e.kind === 'scene' || e.kind === 'hub') && /^(begin the scene|open the hub)$/.test(e.choice || '');
function sceneMeta(i) {
  for (let j = i + 1; j < S.log.length; j++) { const x = S.log[j]; if (x.kind === 'status') { const pl = (x.text.split('\n')[0].split(' | ')[1] || '').trim(); return { place: pl, code: placeByName(pl), live: false }; } if (isOpener(x)) break; }
  const p = GAME.places[S.scene.place]; return { place: p ? p.name : '', code: S.scene.place, title: S.scene.title, live: true };
}
function sceneHead(e, i) {
  const hub = e.kind === 'hub'; const m = hub ? { place: 'Free time' } : sceneMeta(i);
  const code = hub ? (i >= S.log.length - 1 ? S.scene.place : null) : m.code;
  return h('div', { class: 'scenehead' + (code ? ' has-art' : '') }, code ? artEl(code, e.min || 0, e.d || S.clock.day) : null, h('div', { class: 'when' }, ic(phaseIcon(e.min || 0)), `Day ${e.d}, ${E.fmtDate(e.d)}, ${E.hhmm(e.min || 0)}`), h('h2', {}, hub ? 'What now?' : (m.place || 'A new scene')), m.title ? h('div', { class: 'ttl' }, m.title) : null);
}
function wrapCard(text) {
  const lines = text.split('\n'); const head = lines[0].split(' | '); const tail = lines.find((l) => /^Purse /.test(l)) || '';
  const mv = lines[1] && lines[1] !== '(no movement)' && !/^Purse /.test(lines[1]) ? lines[1].split(' · ') : [];
  const extras = lines.filter((l, k) => k > 1 && l !== tail).join(' · ').split(' · ').filter(Boolean);
  const rows = h('div', { class: 'chips' });
  for (const m of mv) {
    const r = /^(\S+) ([TDRX])?([▲▼])\s*(?:\((.*)\))?$/.exec(m.trim());
    if (r) { const id = idByFirst(r[1]); const up = r[3] === '▲'; const good = r[2] === 'X' ? !up : up; const stat = r[2] ? (U.stat || {})[r[2]] : (id && GAME.chars[id].role === 'ally' ? 'Rapport' : ''); rows.append(h('span', { class: 'chip dot', style: `--c:${id ? colorOf(id) : 'var(--muted)'}`, title: r[4] || '' }, `${id ? nameOf(id) : r[1]}${stat ? ' ' + stat : ''}`, h('span', { class: good ? 'up' : 'dn' }, up === good ? rimg(up ? 'ic-up' : 'ic-down', 'arr', () => document.createTextNode(up ? '▲' : '▼')) : (up ? '▲' : '▼')))); } /* r2.2.2: rendered arrows where the direction is the good-or-bad colour they carry (gold up, red down); Exposure keeps the text arrow */
    else rows.append(h('span', { class: 'chip' }, m));
  }
  for (const x of extras) { const q = /^◆\s*(\S+) step (\d+)/.exec(x); if (q) { const own = (U.questOwner || {})[q[1]]; rows.append(h('span', { class: 'chip', style: `--c:${own ? colorOf(own) : 'var(--honey)'}` }, ic('quest'), (U.questTitles || {})[q[1]] || 'A thread moved')); } else rows.append(h('span', { class: 'chip', style: '--c:var(--honey)' }, ic('star'), x.replace(/^★\s*/, ''))); }
  const st = /Purse (¥[\d,]+) · Standing (\d) · Exposure (\d)/.exec(tail);
  return h('div', { class: 'wrap-card' }, h('div', { class: 'top' }, h('span', {}, h('b', {}, 'Scene wrap'), ' ', (head[1] || '').trim()), h('span', {}, (head[0].split(' · ')[2] || '').replace(/\s*\(.*\)/, ''))),
    mv.length || extras.length ? rows : h('div', { class: 'muted small' }, 'Nothing shifted between you and anyone this time.'),
    st ? h('div', { class: 'stats' }, h('span', {}, 'Purse ', h('b', {}, st[1])), h('span', {}, 'Standing ', h('b', {}, st[2] + '/5')), h('span', {}, 'Exposure ', h('b', { style: +st[3] ? 'color:var(--warn)' : '' }, st[3] + '/3'))) : null);
}
function entryEl(e, i) {
  if (e.kind === 'status') return wrapCard(e.text);
  if (e.kind === 'phone') return h('div', { class: 'phonecard' }, ...e.items.map((x) => h('button', { class: 'pc-row', style: `--c:${famColor(x.who) || colorOf(x.id)}`, onclick: () => threadView(x.id) }, face(x.id, null, 'xs'), h('span', { class: 'pc-b' }, h('b', {}, threadName(x.id) + (x.who ? ' · ' + x.who : '')), h('span', { class: 'muted small pc-t' }, x.t)), x.n > 1 ? h('span', { class: 'badge in' }, String(x.n)) : null, ic('chev', 'flip'))));
  if (e.kind === 'msg') { const fid = GAME.chars[e.from] ? e.from : GAME.chat.family; return h('div', { class: 'notif', style: `--c:${colorOf(fid)}` }, av(fid, 'sm'), h('div', {}, h('div', { class: 'from' }, ic('phone'), ' ', (GAME.kin && GAME.kin[e.from]) ? threadName(GAME.chat.family) + ' · ' + GAME.kin[e.from].name : (U.chatName && U.chatName[e.from]) || nameOf(e.from) || e.from), h('div', { class: 'txt' }, e.text))); }
  if (e.kind === 'note') { const dm = /^End of Day (\d+)/.exec(e.text); const am = /^End of Arc/.test(e.text);
    const mm = /^Morning, Day (\d+)/.exec(e.text); if (mm) return morningCard(+mm[1]);
    if (dm) return diaryCard(+dm[1]);
    if (dm || am) return h('div', { class: 'daycard' + (am ? ' arc' : '') }, h('div', { class: 'moon' }, ic(am ? 'star' : 'moon')), h('h3', {}, e.text.replace(/\.$/, '')), dm ? h('div', { class: 'muted small' }, E.fmtDate(+dm[1])) : null);
    return h('div', { class: 'sysnote' }, ic('spark'), h('span', {}, e.text)); }
  const frag = document.createDocumentFragment();
  if (isOpener(e)) frag.append(sceneHead(e, i));
  const d = h('article', { class: 'turn ' + e.kind });
  if (e.kind === 'montage') d.append(h('div', { class: 'mhead' }, ic('cal'), `${E.fmtDate(e.from || e.d)} to ${E.fmtDate(e.to || e.d)}`));
  if (e.kind === 'interlude') { const who = (/◇\s*INTERLUDE\s*[—-]\s*(\w+)/.exec(e.prose || '') || [])[1]; const id = who && idByFirst(who); if (id) d.style.setProperty('--c', colorOf(id)); }
  if (e.choice && e.kind !== 'interlude' && !isOpener(e) && !/^begin/.test(e.choice)) { const o = parseOpt(e.choice); d.append(h('div', { class: 'you' }, h('span', {}, ic(TAGICON[o.tag.toLowerCase()] || 'chat'), o.text))); }
  const p = h('div', { class: 'prose' }); p.innerHTML = fmtProse(e.prose, e.md); d.append(p); frag.append(d); return frag;
}
function addEntry(e) { S.log.push(e); if (e.prose) vnPlay(e); }
function setMenu(nodes) { const m = $('#menu'); if (!m) return; m.innerHTML = ''; nodes.forEach((n) => m.append(n)); if (vn && vn.paras.length && vn.i >= vn.paras.length - 1 && !busy) vnDraw(); }
function showFlow() {
  drawBar(); drawTabs(); const last = [...S.log].reverse().find((x) => x.menu); if (S.mapOn && S.flow === 'closed' && !busy && !wmPeek) { setMenu([]); return drawMap(); } mapClose(); /* r2.8.0: with Story tapped, the scene shows under a Back to the map button */
  if (!busy) { const lp = [...S.log].reverse().find((x) => x.prose); if (lp && (!vn || !vn.e || !S.log.includes(vn.e))) vnPlay(lp, false); } /* r2.0.9: after Continue or a save change, replay the scene from its first page */ // r2.0.6: VN never keeps text from an undone turn or another save
  if (S.mapOn && wmPeek && S.flow === 'closed') return setMenu([h('button', { class: 'primary wide', onclick: mapBack }, ic('mapi'), 'Back to the map')]);
  if (S.flow === 'labEnd' || (S.lab && S.flow !== 'menu')) return setMenu([h('div', { class: 'note' }, 'End of the lab scene.'), h('button', { class: 'primary wide', onclick: () => labStart(labDefaults()) }, ic('rewind'), 'Same setup again'), h('button', { class: 'wide', onclick: () => labSetup() }, ic('spark'), 'Change the setup'), h('button', { class: 'wide', onclick: title }, 'Title screen')]); /* r2.3.8 */
  if (S.flow === 'closed') return setMenu([h('button', { class: 'primary wide', onclick: next }, ic('play'), 'Continue')]);
  if (S.flow === 'dayEnd') return setMenu([h('button', { class: 'primary wide', onclick: nextDay }, ic('rise'), 'Next day')]);
  if (S.flow === 'arcEnd') return setMenu([h('div', { class: 'note' }, 'Arc A, Fine Print, is complete. Next: Arc B, Closing Time (May and June).'), h('p', { class: 'muted small' }, 'From May the story can move a week at a time: weekends, holidays, fixed dates, plans and one weekday you pick are played; the other days pass in a short summary where you choose what Yash focuses on. You can change this any time in Menu.'), h('button', { class: 'primary wide', onclick: () => arcContinue('week') }, ic('cal'), 'Weekly (recommended)'), h('button', { class: 'wide', onclick: () => arcContinue('day') }, ic('rise'), 'Day by day')]);
  if (S.flow === 'releaseEnd') { if (S.clock.day + 1 <= (GAME.cal.playableTo || 1e9)) { S.flow = 'dayEnd'; return showFlow(); } return setMenu([h('div', { class: 'note' }, 'That\'s May. June, the rest of Arc B (Closing Time), arrives in the next release. Your game is saved and will carry on from here.'), h('button', { class: 'wide', onclick: title }, 'Title screen')]); }
  if (last) drawMenu(last.menu); else setMenu([h('button', { class: 'primary wide', onclick: next }, ic('play'), 'Continue')]);
}
const XICON = { R: 'eye', T: 'type', L: 'wave', F: 'star', S: 'stop', W: 'hour', Z: 'bed', G: 'pin', M: 'heart', P: 'shield', K: 'spark', Y: 'people', N: 'cal', D: 'eye' };
function drawMenu(m) {
  menu = m; const nodes = [];
  if (m.kind === 'open' && !m.opts.length) nodes.push(h('p', { class: 'ask' }, 'Answer in your own words, or let the moment move.'));
  if (!m.multi) picks = null;
  if (m.knackPick && S && !S.yash.knack) nodes.push(h('div', { class: 'knackhead' }, h('b', {}, 'Choose Yash\'s knack'), h('span', {}, 'The one thing he is already good at. It starts at ' + GAME.strength.knackStart + ' of ' + GAME.strength.max + '; the other three start at 1. This choice is for good.'))); /* r2.7.0 */
  m.opts.forEach((o) => { const p = parseOpt(o.text); const t = (o.knack || p.tag || '').toLowerCase(); const mine = S && S.yash.knack && t === S.yash.knack; const sel = picks && picks.includes(o);
    const gains = o.knack ? [{ t: 'Knack: ' + p.tag + ' starts at ' + GAME.strength.knackStart + '/' + GAME.strength.max, up: true, lvl: true }] : S && S.set.deltas !== false && !S.lab ? E.gainParts(S, o) : []; /* r2.5.0 (owner): what each option is worth, from the page's own table; r2.7.0 as separate pills */
    nodes.push(h('button', { class: 'opt' + (sel ? ' sel' : '') + (picks && !sel && (!multiOK(o) && picks.length || picks.some((x) => !multiOK(x))) ? ' dim' : ''), 'data-t': t, 'aria-pressed': picks ? String(!!sel) : null, onclick: (e) => (picks ? togglePick(o, e.currentTarget) : choose(o)) }, picks ? h('span', { class: 'pickn' }, sel ? String(picks.indexOf(o) + 1) : '') : null, h('span', { class: 'ic' }, ic(TAGICON[t] || (o.go ? 'pin' : o.ev ? 'star' : 'spark'))),
      h('span', { class: 'body' }, p.tag || p.tone ? h('span', { class: 'tag' }, p.tag, p.tone ? h('span', { class: 'tone' }, p.tone) : null, mine ? h('span', { class: 'knack' }, 'knack') : null) : null, h('span', { class: 'otext' }, p.text), gains.length ? h('span', { class: 'gain' }, gains.map((g) => h('i', { class: 'gp' + (g.up ? ' up' : ' zero') + (g.lvl ? ' lvl' : '') }, g.t + (g.why ? ' · ' + g.why : '')))) : null))); });
  (m.off || []).forEach((o) => { const p = parseOpt(o.text); nodes.push(h('button', { class: 'opt off', disabled: true, 'aria-disabled': 'true' }, h('span', { class: 'ic' }, ic('stop')), h('span', { class: 'body' }, h('span', { class: 'tag' }, (GAME.chars[o.who] ? GAME.chars[o.who].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0] : 'She') + ' said no'), h('span', {}, p.text), h('span', { class: 'why' }, '“' + o.why + '”')))); }); /* D-4: refused for this scene */
  if (m.multi) { if (picks) nodes.push(h('div', { class: 'row' }, h('button', { onclick: () => { picks = null; drawMenu(m); } }, 'Cancel'), h('button', { class: 'primary', style: 'flex:1', disabled: picks.length ? null : true, onclick: choosePicks }, ic('play'), picks.length > 1 ? `Do these (${picks.length})` : picks.length ? 'Do this' : 'Pick up to three'))); }
  const ex = h('div', { class: 'extras' }); if (m.multi && !picks) ex.append(h('button', { class: 'x xs x-multi', onclick: () => { picks = []; drawMenu(m); try { if (!IO.local.getItem('hi:tip:multi')) { IO.local.setItem('hi:tip:multi', '1'); toast('Tap up to three, in the order Yash does them.'); } } catch (e) {} } }, ic('spark'), 'Several'));
  m.extra.forEach((o) => ex.append(h('button', { class: 'x x-' + o.k + (['T', 'R', 'W', 'Z'].includes(o.k) ? ' xs' : ''), onclick: () => choose(o) }, ic(XICON[o.k] || 'spark'), o.k === 'T' ? 'Type' : o.text))); nodes.push(ex);
  if (m.kind === 'open' && !m.opts.length) nodes.push(h('button', { class: 'opt', onclick: () => choose({ k: 'go', text: 'Go on.' }) }, h('span', { class: 'ic' }, ic('play')), h('span', { class: 'body' }, 'Go on')));
  setMenu(nodes);
}
let reactNow = null; function writingNodes() { vnWriting(reactNow); return []; }

/* ---------- the turn ---------- */
const FAILTXT = (f) => f.map((x) => x.replace(/^[A-Z]{2}-\d+\s*/, '')).join('; ');
const CONSENT_FAIL = /^SC-07 |unwilling|said stop|reluctance|opt-out/i, OUTSIDE_FAIL = /bystander|participation|outsider|SC-01 an act names|SC-08|not present/i;
function redraftNote(fails, again) { /* r2.4.3 (owner trail): a refused draft was never shown, so nothing in it happened; the writer gets what to do, never a story fact ("she hesitated") it would then act out */
  const c = fails.filter((f) => CONSENT_FAIL.test(f)), o = fails.filter((f) => !CONSENT_FAIL.test(f) && OUTSIDE_FAIL.test(f)), rest = fails.filter((f) => !c.includes(f) && !o.includes(f));
  return 'NOTE FROM THE ENGINE: ' + (again ? 'earlier drafts of this turn were not used and are not part of the story: nobody in them' : 'the last draft of this turn was not used and is not part of the story: nobody in it') + ' said or did anything. Write the turn fresh from the same moment, keeping every rule and the gate packet.' +
    (c.length ? ' A check read a line as someone not wanting what happened' + (() => { const q = [...new Set(c.map((f) => (/\("([^"]+)"\)/.exec(f) || [])[1]).filter(Boolean))]; return q.length ? ' (the words read as a stop: ' + q.map((x) => '"' + x + '"').join(', ') + '; if she means "don\'t stop", write it as one phrase)' : ''; })() + '. She decides as herself: if she wants it, show it plainly in her own words or actions (no permission speech); if she truly hesitates, no act with her follows in that turn. Do not add a refusal because of this note.' : '') +
    (o.length ? ' A check read someone as outside the moment: in an agreed lab group, show the watching woman taking part by her own choice; anyone else nearby never sees or notices it and is never part of it.' : '') +
    (rest.length ? ' Fix: ' + FAILTXT(rest) + '.' + (rest.some((f) => /SC-10|injury or violence/.test(f)) ? ' Any bite or scratch stays a light nip that leaves no mark (no biting down, no bruise, welt, blood or broken skin).' : '') + (again ? ' If the gate packet does not allow something yet, let the people steer it in character.' : '') : ''); }
function cutOf(kind, retry, G = S) { return { slot: G.slot, day: G.clock.day, min: G.clock.min, scene: G.scene.n, turn: G.scene.turn || 0, log: G.log.length, kind, retry: !!retry, writer: G.set.writer || 'balanced' }; } /* r2.2.6: where a call was made, for the debug trail */
function retainBoundaries(boundaries, before = E.snapshot(S)) {
  let changed = false;
  for (const [id, reason] of Object.entries(boundaries)) {
    if (!GAME.romance.includes(id) || !S.scene.here.includes(id) || S.scene.closed[id]) continue;
    if (reason === 'hold' && S.scene.will[id] === 'notnow') continue;
    const scenes = [S.scene, before.scene, curBase?.scene].filter((scene) => scene?.n === S.scene.n && scene.here.includes(id));
    for (const scene of scenes) {
      if (reason === 'hold') { scene.will[id] = 'notnow'; delete scene.willAt[id]; }
      else { scene.closed[id] ||= reason; if (reason !== 'incap') (scene.shutAt = scene.shutAt || {})[id] = scene.turn; scene.will[id] = 'no'; delete scene.willAt[id]; } /* r2.4.3: a stop she can come back from herself in a later turn */
    }
    changed = true;
  }
  if (changed) { cgClear(); IO.deviceSave(S); } /* the voice already stopped: stopTurn_ ends the generation (newEpoch) */
}
async function runTurn(kind, action, retry) {
  if (busy || chatBusy) return; busy = true; const T = ticket(); if (!retry) reactNow = action.react || null; setMenu(writingNodes()); if (!retry) { curBase = turnBase; turnBase = null; }
  S.pending = { kind, action }; IO.deviceSave(S);
  const snapBefore = E.snapshot(S); const lenBefore = Object.fromEntries(Object.entries(S.chats || {}).map(([k, v]) => [k, v.m.length]));
  const bp = E.buildPrompt(S, kind, action);
  if (bp.over) { busy = false; S.pending = null; persist(); return card('This turn can\'t be written', 'Everything she has asked you to respect no longer fits in one request, and none of it is ever cut. Undo, or start a new scene.', [['OK', () => { closeCard(); showFlow(); }]], 'warn'); } /* r2.2.1 (Codex N-10) */
  let revealed = 0, aborted = null; ctl = new AbortController();
  const myCtl = ctl;
  const onText = ({ text }) => {
    if (!live(T)) return;
    const prose = E.unmark(E.stripMoods(text.split(/\n\s*={3,}/)[0]).prose);
    const complete = prose.split('\n').length - 1;
    const ends = cutAtSentence(prose); const done = /\n\s*={3,}/.test(text) ? [...ends, prose.length] : ends; /* every finished sentence is checked while it streams; a rule break stops the turn (nothing streams to the screen in VN) */
    while (revealed < done.length) { const from = revealed ? done[revealed - 1] : 0; const sent = prose.slice(from, done[revealed]); const heat = Math.max(S.scene.heat, E.inferHeat(prose.slice(0, done[revealed]))); const f = E.checkSentence(S, sent, heat); if (f.length) { aborted = f; myCtl.abort(); return; } revealed++; } };
  let res;
  const tier = writerTier(kind); try { res = await write(bp.prompt, { onText, signal: ctl.signal, tier, kind, cut: cutOf(kind, retry) }); }
  catch (e) { if (!live(T)) return; busy = false; const code = e && e.code; /* r2.3.20 (GIGO R04): building the prompt used a texture; a reply that never came uses nothing */ if (aborted || !/^(not_granted|sampling_disabled|not_declared|capability_disabled|capability_removed|invalid_request|transform_error|queue_overflow)$/.test(code || '')) E.countReal(S, bp.kind, bp.tokens, E.tok((e && e.text) || ''), aborted ? 'failed' : code === 'cancelled' ? 'aborted' : 'error', tier); if (aborted) { IO.trailNote({ outcome: 'stopped while writing', fails: aborted }, kind); return contentFail(kind, action, aborted, retry, snapBefore); } return platformFail(e, kind, action); }
  if (!live(T)) return; /* a stale reply: the game or its generation changed while it was written */
  E.countReal(S, bp.kind, bp.tokens, E.tok(res.text), 'ok', tier, res); E.countUse(S, bp.kind, bp.tokens, E.tok(res.text), retry);
  const P = E.parseReply(kind === 'scene' && action.react ? E.dropEcho(res.text, action.react) : res.text); const notes = E.repair(S, P); { const cut = E.rosterTrim(S, P, kind); if (cut.length && Array.isArray(notes)) notes.push(...cut); } /* r2.4.4: the cast is fixed; an absent person's line is taken out */ if (kind === 'hub') E.checkHubOptions(S, P);
  if (kind === 'heatpass') { const lastE = [...S.log].reverse().find((x) => x.kind === 'scene'); const f = E.checkText(S, P.prose, { heat: 2, who: S.scene.here }); { const had = new Set([...S.scene.acts, ...S.ledger.filter((l) => l.scene === S.scene.n).map((l) => l.fam)]); const L = E.scriptLines(P.prose); const extra = E.detectFams(E.actText(L)).filter((x) => !had.has(x)); if (extra.length) f.push('IN-07 a heat pass adds no new acts (' + extra.join(', ') + ')'); const ws = S.scene.here.filter((x) => GAME.romance.includes(x)); f.push(...E.guardFails(S, L, { women: ws, act: true, strict: true })); for (const w of ws) { const c = E.consentScan(S, L, w); if (c.stop || c.incap || c.hold) f.push('SC-07 a heat pass keeps her yes (' + w + ')'); } } /* A-15: same events, same people, her yes intact */ if (!f.length && lastE) { const rf = await secondRead(P.prose, T); if (!live(T)) return; if (rf === 'cancelled') { busy = false; return platformFail({ code: 'cancelled' }, kind, action); } f.push(...rf); } if (f.length) S.meta.real && S.meta.real.failed++; if (f.length || !lastE) { busy = false; return contentFail(kind, action, f, true, snapBefore); } lastE.prose = E.restyle(P, S); delete lastE.md; delete lastE.pl; delete lastE.ic; S.pending = null; busy = false; vnPlay(lastE); showFlow(); IO.markDirty(S.slot, S.log.indexOf(lastE)); return persist(); }
  let staged;
  try { staged = E.stageTurn(S, P, kind, { world: !!action.world, who: action.who, choice: action.choice || action.typed, typed: action.typed, decision: action.decision, gain: action.gain, prot: action.prot, talk: action.talk, mend: action.mend, tell: action.tell, deed: action.deed }); }
  catch (err) { staged = { result: { ok: false, fails: ['ENGINE could not apply this turn (' + String(err?.message || err).slice(0, 80) + ')'] } }; }
  const r = staged.result;
  if (kind === 'scene' && staged.draft && S.scene.here.some((w) => GAME.romance.includes(w) && ((staged.draft.scene.closed[w] && !S.scene.closed[w]) || (staged.draft.scene.will[w] === 'notnow' && S.scene.will[w] !== 'notnow')))) { VO.stop(); cgClear(); } /* r2.4.3: a stop in the draft silences her voice and the close-up at once (display only; the draft writes nothing into the game unless it is kept) */
  const trace = (outcome) => IO.trailNote({ outcome, fails: r.fails || [], dropped: r.dropped || [], selected: bp.selected, trimmed: bp.trimmed, privacy: bp.context?.knowledge,
    ...(kind === 'scene' ? { dialogue: E.dialogueStats(P.prose) } : {}), /* r2.12.0 (O1 diagnostic): speech vs narration, in the debug trail only */
    ...(outcome === 'kept' && kind === 'scene' ? { ic: r.ic ? r.ic.k + ' (' + r.ic.w + ', ' + r.ic.cls + ')' : ({ no_act: 'no_accepted_beat', no_asset: 'no_matching_asset', not_eligible_group: 'not_eligible', minor_near: 'not_eligible' }[r.icWhy] || r.icWhy) } : {}) }, kind);
  if (!r.ok) {
    trace('rejected');
    if (S.meta.real) S.meta.real.failed++;
    busy = false;
    return contentFail(kind, action, r.fails, retry, snapBefore);
  }
  if (E.needsReader(staged.draft, r, kind)) {
    const rf = await secondRead(P.prose, T, staged.draft, r.participants);
    if (!live(T)) return;
    if (rf === 'cancelled') { busy = false; return platformFail({ code: 'cancelled' }, kind, action); }
    if (rf.length) {
      trace('reader rejected');
      if (S.meta.real) S.meta.real.failed++;
      busy = false;
      return contentFail(kind, action, rf, retry || rf.includes(READER_UNCLEAR), snapBefore);
    }
  }
  E.useTexture(staged.draft, bp.texture);
  { const before = new Set(S.plans.map((p) => p.id)); E.commitTurn(S, staged); const nu = S.plans.filter((p) => !before.has(p.id)); if (nu.length) setTimeout(() => toast('📅 In your calendar: ' + nu.map((p) => `${p.what}, ${E.fmtDate(p.day)}${p.at != null ? ' ' + E.hhmm(p.at) : ''}`).join('; ')), 700); } /* r2.8.4 */
  trace('kept');
  S.pending = null; busy = false; curBase = null;
  if (S.lab && S.set.labChecks !== false && r.dropped && r.dropped.length) setTimeout(() => toast('Lab checks, set aside: ' + [...new Set(r.dropped)].join('; ')), 700); /* r2.3.8: the test bench says what the page refused */
  if (r.dropped && r.dropped.length) { const dg = S.meta.diag = S.meta.diag || { dropped: {} }; for (const x of r.dropped) dg.dropped[x] = (dg.dropped[x] || 0) + 1; } /* r2.2: rejected tags counted for the developer (Audit), never shown in the story */
  if (r.planned && r.planned.length) toast('Plan noted: ' + r.planned.map((p) => `${E.fmtDate(p.day)}, ${(SLOTW[p.slot] || p.slot).toLowerCase()}${GAME.chars[p.who] ? ' with ' + nameOf(p.who) : ''}`).join('; '));
  if (kind === 'interlude') { if (action.world) S.worldQueue = S.worldQueue.filter((x) => x !== (action.about || action.who)); else { S.rel[action.who].interlude = true; S.interludeQueue = S.interludeQueue.filter((x) => x !== action.who); } addEntry({ n: S.log.length, d: S.clock.day, min: S.clock.min, kind: 'interlude', prose: P.prose }); if (S.flow !== 'dayEnd') { S.flow = 'closed'; S.mapOn = false; } persist(); return showFlow(); } /* r2.2.5 (Codex D-N2): the interlude is read first; Continue at its end goes on (map, next interlude or hub) */
  if (kind === 'montage') { addEntry({ n: S.log.length, d: S.clock.day, min: S.clock.min, kind: 'montage', prose: P.prose, from: action.plan.from, to: action.plan.to }); S.flow = 'dayEnd'; drawBar(); showFlow(); return persist(); }
  let fm = E.finalMenu(S, P); const ev = S.scene.event ? E.evById(S.scene.event) : null;
  if (ev?.associationInvite) fm = {
    kind: 'fork',
    opts: E.associationChoices(S).map(([id, text], i) => ({ k: String(i + 1), text, association: id })),
    extra: [{ k: 'T', text: 'Type your own' }]
  };
  if (ev && ev.fixedMenu && !S.yash.knack) fm = { kind: 'fork', knackPick: true, opts: ev.fixedMenu.map(([id, t], i) => ({ k: String(i + 1), text: t, knack: id })), extra: [] }; /* r2.7.0 (owner): the knack pick says what it is, and is not skipped by typing */
  if (action.react && kind === 'scene') { const rs = E.stripMoods(action.react.join('\n')); const cnt = {}; for (const l of rs.prose.split('\n')) { const m = /^\s*\{(\w+)\}/.exec(l); if (m) cnt[m[1]] = (cnt[m[1]] || 0) + 1; } P.md = [...rs.md, ...(P.md || []).map(([id, mood, n]) => [id, mood, n + (cnt[id] || 0)])]; P.prose = rs.prose + '\n' + P.prose; } /* the reaction lines are part of the record; mood order shifted to match */ reactNow = null;
  const entry = { n: S.log.length, d: S.clock.day, min: S.clock.min, kind: kind === 'hub' ? 'hub' : 'scene', choice: action.choice || action.typed || '', prose: E.restyle(P, S), heat: S.scene.heat, menu: fm, notes }; if (P.md && P.md.length) entry.md = P.md; { const rsN = action.react && kind === 'scene' ? E.stripMoods(action.react.join('\n')).prose.split(/\n+/).filter((x) => x.trim()).length : 0; const pl = E.placeSteps(P.prose, r.placeFrom, S.scene.place, r.placeMarks, rsN); if (pl) entry.pl = pl; if (r.ic) entry.ic = [r.ic.line + rsN, r.ic.k, r.ic.cls, r.ic.w, r.ic.act]; if (kind === 'scene') entry.hx = r.hx || 0; /* r2.3.15: this turn's own intensity, 0 included */ } if (r.unkept && r.unkept.length) { { const old = r.unkept.filter((x) => x.k === 'num' || x.k === 'home'), nu = r.unkept.filter((x) => x.k !== 'num' && x.k !== 'home'); if (old.length) entry.unk = old; if (nu.length) entry.unx = nu; } /* r2.3.4: log[].unk keeps the kinds r2.3 defined (an older release reads them); payments, places, plans and quests go in log[].unx */ setTimeout(() => toast('Not kept: ' + r.unkept.map(E.unkeptText).join('; ')), 400); } /* r2.3 pilot: never a silent drop */ /* r2.2.9: the cutaway starts on its beat (reaction lines shift it like the place) */ /* r2.2.3: the picture changes on the beat where Yash arrives, not for the whole turn */
  entry.loc = r.placeFrom;
  if (ev?.associationInvite) entry.source = ev.id;
  if (r.clockMarks.length > 1) {
    const lead = action.react && kind === 'scene' ? action.react.filter((line) => line.trim()).length : 0;
    entry.tm = r.clockMarks.map(([line, min], i) => [i ? line + lead : line, min]);
  }
  if (r.end) { entry.menu = null; addEntry(entry); phoneCard(lenBefore, P.prose); return endScene(r.end); }
  S.flow = 'menu'; draftTyped = null; entry.snap = E.snapshot(S); addEntry(entry); E.packUndo(S); /* r2.2.4 (A-24): older undo points become differences; twelve kept at any length of game. r2.2.6 (Codex D-N1): the flow is set before the undo point is taken, so a rewind lands on the choices */
  phoneCard(lenBefore, P.prose);
  drawMenu(fm); drawBar(); persist();
}
const tnorm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function phoneCard(lenBefore, prose) {
  const items = []; const shownIn = (t) => !!prose && !!tnorm(t) && tnorm(prose).includes(tnorm(t));
  for (const [id, th] of Object.entries(S.chats || {})) { const add = th.m.slice((lenBefore || {})[id] || 0).filter((x) => x.f !== 'yash' && x.f !== 'sys' && !(shownIn(x.t) && delete x.unread)); if (add.length) items.push({ id, n: add.length, who: add[add.length - 1].who || null, t: add[add.length - 1].t }); }
  for (const m of S.msgs.filter((x) => !x.shown)) { m.shown = true; if (shownIn(m.text)) continue; const it = items.find((x) => x.id === m.from); if (it) { it.n++; it.t = m.text; } else items.push({ id: m.from, n: 1, who: null, t: m.text }); }
  if (!items.length) return; addEntry({ kind: 'phone', d: S.clock.day, min: S.clock.min, items }); const last = items[items.length - 1]; banner(last.id, last.who, last.t); drawTabs(); }
function montageFallback(plan) { S.pending = null; addEntry({ kind: 'note', text: `${E.fmtDate(plan.from)} to ${E.fmtDate(plan.to)}: the days pass.` }); S.flow = 'dayEnd'; showFlow(); persist(); }
function writerTier(kind) { const w = S.set.writer || 'balanced'; if (kind === 'montage') return 'quick'; if (kind === 'hub') return w === 'light' ? 'light' : 'balanced'; return w; } /* r2.0.16 (owner D-1): the story on the chosen writer; summaries on quick */
const READER_UNCLEAR = 'SECOND READER: the safety check gave no clear answer';
async function secondRead(prose, T, state = T.S, participants) {
  /* r2.3.5 (Codex R234-F6): the reader belongs to the turn that asked for it: its own game, ticket and controller. Usage is counted on that game;
     once the ticket is stale nothing more is counted on the open game and no second question is sent. */
  const G = T.S, myCtl = ctl;
  if (prose.length > E.READER_LIMIT) return ['SECOND READER: the complete beat exceeds the review limit'];
  const rp = E.readerPrompt(state, prose, participants, G);
  for (let i = 0; i < 2; i++) { let res; try { res = await write(rp, { tier: 'quick', signal: myCtl && myCtl.signal, kind: 'reader', cut: cutOf('reader', false, G) }); }
    catch (e) { E.countReal(G, 'reader', E.tok(rp), 0, e && e.code === 'cancelled' ? 'aborted' : 'error', 'quick'); if (!live(T)) return 'stale'; return e && e.code === 'cancelled' ? 'cancelled' : [READER_UNCLEAR]; }
    E.countReal(G, 'reader', E.tok(rp), E.tok(res.text), 'ok', 'quick', res); if (!live(T)) return 'stale'; const c = E.readerCheck(res.text); IO.trailNote({ outcome: c.yes.length ? 'flagged' : c.complete ? 'clear' : 'unclear' });
    if (c.yes.length) { G.meta.real.readerNo = (G.meta.real.readerNo || 0) + 1; return c.yes; } if (c.complete) return []; }
  return [READER_UNCLEAR]; }
function contentFail(kind, action, fails, retried, snap) {
  if (kind === 'montage' && retried) { E.restore(S, snap); return montageFallback(action.plan); }
  if (!retried) { const note = redraftNote(fails, false); return runTurn(kind, Object.assign({}, action, { note: (action.react && action.note ? action.note + '\n' : '') + note }), true); }
  const base = curBase || snap, tapped = snap; E.restore(S, base); curBase = null; S.pending = null; IO.deviceSave(S); showFlow(); /* r2.11.1 (lab trail day 204): Try again starts from the state after the tap, not before it */
  const why = [...new Set((fails || []).map((x) => x.replace(/^[A-Z]{2}-\d+\s*/, '').replace(/^SECOND READER:\s*/, 'safety check: ')))].slice(0, 3).join('; '); /* r2.3.10: say what the page refused (the owner tests with it) */
  const again = Object.assign({}, action, { note: redraftNote(fails || [], true) });
  card('That turn didn\'t come out right', ((fails || []).includes(READER_UNCLEAR) ? 'The safety check couldn\'t give a clear answer, so this turn wasn\'t kept. Try again or pick another way forward.' : 'The writer twice produced something the rules don\'t allow here. Pick another way forward.') + (why ? ' Why: ' + why + '.' : ''), [['Try again', () => { closeCard(); E.restore(S, tapped); curBase = base; runTurn(kind, again, true); }], ...(S.lab && IO.trailOn ? [['Export details', async () => { const r = await trailExport(); toast(r.ok ? 'Exported. Send the file to Claude.' : 'Could not export.'); }]] : []), ['Choose differently', () => { closeCard(); showFlow(); }], ['Rewind', () => { closeCard(); rewindSheet(); }]], 'warn');
}
function platformFail(e, kind, action) {
  const code = e && e.code;
  if (kind === 'montage') { montageFallback(action.plan); if (code === 'rate_limited') card('Claude needs a break', 'You\'ve reached a usage limit for now. The days were skipped and your game is saved; come back later.', [['OK', closeCard]], 'hour'); return; }
  showFlow();
  if (code === 'cancelled') return toast('Stopped.');
  if (code === 'refused') { S.usage.refused++; return card('The writer declined this turn', 'Claude didn\'t write this one. Nothing was lost.', [['Let her lead', () => { closeCard(); runTurn(kind, Object.assign({}, action, { note: 'Write this beat by following her initiative and her own words; she decides what happens next.' }), true); }], ['Choose differently', () => { closeCard(); if (curBase) { E.restore(S, curBase); curBase = null; S.pending = null; } showFlow(); }], ['Rewind', () => { closeCard(); rewindSheet(); }]], 'warn'); }
  if (code === 'rate_limited') return card('Claude needs a break', 'You\'ve reached a usage limit for now. Your game is saved; come back later and press Continue.', [['OK', closeCard]], 'hour');
  if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(code)) return card('Claude isn\'t available here', 'This page needs permission to use Claude. Open it from your claude.ai link and allow it when asked.', [['OK', closeCard]], 'lock');
  if (code === 'session_expired') return card('Signed out', 'Sign in to Claude again, then press Continue.', [['OK', closeCard]], 'lock');
  card('Connection dropped', 'The scene was interrupted. Your choice is saved.', [['Try again', () => { closeCard(); runTurn(kind, action, true); }], ['Later', closeCard]], 'warn');
}
function endScene(kind) {
  const ev = S.scene.event ? E.evById(S.scene.event) : null; const out = E.closeScene(S); out.notes.forEach((n) => S.scene.moves.push(n));
  addEntry({ kind: 'status', text: E.statusLine(S) });
  for (const m of S.msgs.filter((x) => !x.shown)) { m.shown = true; addEntry({ kind: 'msg', from: m.from, text: m.text }); }
  if (S.lab) { S.flow = 'labEnd'; showFlow(); return persist(); } /* r2.3.8: a lab scene ends here: no day, texts or arcs */
  if (ev && ev.closesArc) { E.recordA24(S); S.arcSummary.A = S.chronicle.filter((c) => c.d <= 30).map((c) => c.line).join(' ').slice(0, 900); S.flow = 'arcEnd'; addEntry({ kind: 'note', text: 'End of Arc A: Fine Print.' }); }
  else S.flow = kind === 'day' ? 'dayEnd' : 'closed';
  if (S.flow === 'closed' && E.nextSlot(Object.assign(E.load(JSON.parse(JSON.stringify(S))), {})) === 'dayEnd') S.flow = 'dayEnd';
  if (S.flow === 'dayEnd') dayWrap();
  const up = S.scene.moves.map((m) => /^(\S+) (?:[TDR]▲|\+\d)/.exec(m)).filter(Boolean).map((m) => m[1]).filter((n) => idByFirst(n) && GAME.romance.includes(idByFirst(n)));
  if (up.length) toast(`${[...new Set(up)].join(' and ')} will remember that.`);
  const pinged = E.chatTick(S); if (pinged.length) setTimeout(() => banner(pinged[0]), 1200);
  showFlow(); persist();
}
function vnMap() { /* r2.11: the map from anywhere: a hub opens free time at the same clock; a scene asks before you walk away (a story scene plays out first) */
  if (busy || chatBusy || !S) return; const sc = S.scene; const inScene = sc.kind === 'scene' && sc.open;
  if (S.mapOn && wmPeek && !inScene) return mapBack();
  if (menu && menu.kind === 'hub' && sc.kind === 'hub') { E.hubChosen(S); return showMap(); }
  if (inScene && !S.lab) { if (sc.event) return toast('This story scene plays out first.'); return card('Leave this scene?', 'You walk away; the moment ends here. You can find them again on the map.', [['Leave', () => { closeCard(); leaveScene(); }], ['Stay', closeCard]], 'pin'); }
  if (E.mapMode(S)) return showMap(); toast('The map opens once the morning is set.'); }
function leaveScene() { turnBase = E.snapshot(S); addEntry({ kind: 'note', text: `${E.hhmm(S.clock.min)} · You leave.` }); endScene('scene'); if (S.flow === 'closed') next(); }
function hubWalk(o, sc) { /* r2.11 (Day-3 trail): a hub move to a place with nobody he knows there is a walk on the map (no writer call), through the one door */
  if (!(menu && menu.kind === 'hub' && sc.kind === 'hub') || o.ev || !o.go || o.k) return false; const tr = E.travelTo(S, o.go); if (tr.no) return false;
  if (E.occupants(S, o.go, { min: S.clock.min + (tr.mins || 0) }).some((x) => x.known && !x.prop)) return false;
  E.hubChosen(S); showMap_(); mapOp(['go', o.go]); return true; }
/* ---------- r2.1 "World I": the live map. Zero calls; a scene (one call a turn) starts only when he talks to someone. ---------- */
let wmSel = null, wmTab = null, wmUndo = [], wmPeek = false;
function mapPeek() { wmPeek = true; mapClose(); showFlow(); }
function mapBack() { wmPeek = false; showFlow(); }
function mapClose() { const m = $('.wmap'); if (m) m.remove(); }
function showMap() { return REC.act('showMap', [], () => showMap_()); }
function showMap_() { S.mapOn = true; S.flow = 'closed'; wmSel = null; wmTab = null; wmPeek = false; wmView = 'here'; setMenu([]); drawMap(); persist(); }
function hoursText(code) { const p = GAME.places[code] || {}; if (!p.hours) return 'any time'; return (p.weekdaysOnly ? 'weekdays ' : '') + E.hm24(p.hours[0]) + '–' + E.hm24(p.hours[1]); } /* r2.9.1: from the place's data */
function placeShort(code) { return (GAME.places[code] || {}).name ? GAME.places[code].name.replace(/\s*\(.*\)$/, '').replace(/, the Residence$/, '').replace(/^A |^The /, '') : code; }
/* ---------- r2.10 "Places and spots" (owner: "a true RPG/VN map: come to the Residence, get the lobby with options to go to the kitchen, my room, Raghav's room…; way easier to navigate, mobile friendly, with transitions").
   Two screens, both views of the engine: HERE (the spot you stand in: who is here, the other spots of this place, things to do, leave) and the MAP (places only; a place opens a sheet of its spots).
   Every walk is E.act go (src 'tap'); every "may he walk in" is E.spotDoor; every face is E.whoAt. UI state only (wmView, wmSel), never saved. */
let wmView = 'here';
function drawMap() { mapClose(); if (!S || !S.mapOn || wmPeek) return; if (wmView === 'map') return drawWorld(); return drawHere(); }
function mapHead() { const W = GAME.world; const en = E.energyOf(S); const lan = !!(uaURL('ic-lantern') && uaURL('ic-lantern-off'));
  const pips = h('span', { class: 'pips' + (lan ? ' lan' : ''), role: 'img', 'aria-label': `Energy ${en} of ${W.energy.max}` }, ...Array.from({ length: W.energy.max }, (_, i) => { const pip = () => h('i', { class: i < en ? 'on' : '' }); return lan ? rimg(i < en ? 'ic-lantern' : 'ic-lantern-off', 'lant' + (i < en ? ' on' : ''), pip) : pip(); }));
  const wx = { rain: 'rain', cloud: 'cloudy', clear: 'clear' }[wxNow(S.clock.day, S.clock.min)] || '';
  return h('div', { class: 'mhead' }, h('div', { class: 'mwhen' }, h('b', {}, E.hhmm(S.clock.min)), h('span', { class: 'muted small' }, E.fmtDate(S.clock.day) + (wx ? ' · ' + wx : '') + (E.weatherOf(S, S.clock.day) === 'rain' && wxNow(S.clock.day, S.clock.min) !== 'rain' ? ' (showers today)' : ''))), h('div', { class: 'mstat' }, pips, h('span', { class: 'yen' }, '¥' + S.yash.purse.toLocaleString('en')))); }
function mapChips() { const W = GAME.world, en = E.energyOf(S), cw = E.courseOf(S), st = S.yash.standing; /* r2.8.0: how he is, in plain chips; the same numbers the engine uses */
  return h('div', { class: 'mchips' }, en < W.learnFrom ? h('span', { class: 'chip warn' }, en ? 'Worn out: no practice counts' : 'Exhausted') : null, E.hungry(S) ? h('span', { class: 'chip warn' }, 'Hungry') : null,
    h('span', { class: 'chip' }, 'Meals ' + (S.today.meals || 0) + '/' + W.mealsPerDay), h('span', { class: 'chip' + (st <= 1 ? ' warn' : '') }, 'Standing ' + st + '/5' + (st < 5 ? ' · study ' + cw.n + '/' + W.study.per : ''))); }
function mapFoot() { return h('div', { class: 'mfoot' }, h('button', { onclick: mapPeek }, ic('story'), 'Story'), h('button', { onclick: statusSheet }, ic('people'), 'People'), h('button', { onclick: phoneSheet }, ic('phone'), 'Phone'), h('button', { onclick: journalSheet }, ic('journal'), 'Journal'), h('button', { onclick: mapUndoLast, disabled: !wmUndo.length }, ic('undo'), 'Undo'), h('button', { onclick: moreSheet }, ic('menu'), 'Menu')); }
function mapHooks(here) { /* the day's plan and story hooks, one list (both screens) */
  const out = []; const plan = E.planDue(S);
  if (plan) out.push(h('button', { class: 'mplan', onclick: () => mapOp(['plan']) }, ic('ticket'), h('span', {}, `Plan ${plan.at == null ? 'now' : E.hhmm(plan.at)}: ${nameOf(plan.who)}${plan.where ? ', ' + placeShort(plan.where) : ''}`), h('b', {}, 'Go')));
  else { const nx = E.agenda(S, S.clock.day).find((it) => (it.kind === 'plan' || it.binding) && (it.at != null ? it.at > S.clock.min : it.slot && GAME.cal.slots[it.slot][1] > S.clock.min)); if (nx) out.push(h('div', { class: 'mplan soon' }, ic('ticket'), h('span', {}, 'Later today ' + E.agendaLine(nx)))); } /* r2.9: from the agenda */
  for (const event of E.mapEvents(S)) { const trip = mapEventTrip(event); out.push(h('button', { class: 'mhook', disabled: !!trip.no, onclick: () => mapOp(['event', event.id]) }, ic('story'), h('span', {}, mapEventLabel(event) + (event.at == null ? '' : ' · ' + E.hhmm(event.at))), h('small', {}, trip.no ? trip.no : trip.mins ? trip.mins + ' min' + (trip.yen ? ' · ¥' + trip.yen : '') : 'here'))); }
  for (const event of E.placeEvents(S)) out.push(h('button', { class: 'mhook here-story', onclick: () => mapOp(['event', event.id]) }, ic('story'), h('span', {}, event.title), h('small', {}, 'here, now'))); /* r2.10.1: a scene due where he stands */
  if (E.reviewDue(S)) { const rv = GAME.warnings.from, there = E.whoAt(S, GAME.warnings.place).some((x) => x.id === rv); out.push(there && here === GAME.warnings.place ? h('button', { class: 'mhook', onclick: () => talkTo(GAME.warnings.place, rv) }, ic('story'), h('span', {}, 'Scholarship review with ' + nameOf(rv))) : there ? h('button', { class: 'mhook', onclick: () => mapOp(['go', GAME.warnings.place]) }, ic('story'), h('span', {}, 'Scholarship review: go to ' + placeShort(GAME.warnings.place))) : h('div', { class: 'note' }, 'The scholarship office wants to see you (' + placeShort(GAME.warnings.place) + ', ' + hoursText(GAME.warnings.place) + ').')); } /* r2.8.0 */
  const roles = E.associationRoles(S);
  if (roles.length) out.push(h('div', { class: 'note' }, 'Mio has one job you can take on before the meeting.'), ...roles.map(([id, role]) => h('button', { class: 'mhook', onclick: () => mapOp(['association', 'prepare', id]) }, ic('story'), h('span', {}, role.label))));
  else if (E.associationPrep(S) && here !== GAME.association.prep.place) { const prep = GAME.association.prep.place; const trip = E.travelTo(S, prep); if (!trip.no && E.placeOpen(prep, S.clock.day, S.clock.min + trip.mins)) out.push(h('button', { class: 'mhook', onclick: () => mapOp(['go', prep]) }, ic('story'), h('span', {}, 'Ask Mio about preparations at the café'))); }
  if (S.clock.day === E.evById(GAME.association.supper).from && E.associationInvited(S)) out.push(h('button', { class: 'mhook', onclick: () => mapOp(['association', 'pass']) }, ic('story'), h('span', {}, 'Pass on the supper invitation')));
  const handoff = S.plans.find((p) => p.id === GAME.association.handoff.id);
  if (handoff && (S.clock.day < handoff.day || (S.clock.day === handoff.day && S.clock.min <= handoff.at))) out.push(h('button', { class: 'mhook', onclick: () => mapOp(['association', 'cancel']) }, ic('story'), h('span', {}, 'Tell Mio you cannot bring the draft')));
  return out; }
function framedFace(x) { const cx = whoColor(x); return uaURL('ic-mpin-frame') ? h('span', { class: 'mfr', style: `--c:${cx}` }, face(x.id, 'neutral', 'sm'), rimg('ic-mpin-frame', 'frm')) : face(x.id, 'neutral', 'sm'); } /* the rendered portrait frame (r2.2.2), the drawn face if it is missing */
const whoName = (x) => x.stranger ? x.stranger[0].toUpperCase() + x.stranger.slice(1) : nameOf(x.id);
const whoColor = (x) => x.stranger ? '#8a8190' : colorOf(x.id);
function faceDots(ppl, n) { return ppl.length ? h('span', { class: 'fdots' }, ...ppl.slice(0, n || 3).map((x) => h('i', { class: x.stranger ? 'new' : null, style: `--c:${whoColor(x)}` }, x.stranger ? '?' : face(x.id, 'neutral', 'xs'))), ppl.length > (n || 3) ? h('b', {}, '+' + (ppl.length - (n || 3))) : null) : null; }
function spotTile(c, from) { /* one spot of a place, as a tile: its photo, who is in it, and whether he can walk in */
  const d = c.door; const tr = E.travelTo(S, c.code); const t = d.ok ? (tr.no ? tr.no : tr.mins + ' min') : d.why;
  return h('button', { class: 'stile' + (d.ok ? '' : ' shut') + (c.people.length ? ' busy' : ''), style: `--i:${from}`, 'aria-label': E.spotName(c.code) + ', ' + t + (c.people.length ? ', ' + c.people.map(whoName).join(', ') : ''), onclick: () => d.ok && !tr.no ? mapOp(['go', c.code]) : toast(d.why || tr.no || 'Not now.') },
    placePhoto(c.code, 'st-ph', null, 3), h('span', { class: 'st-n' }, E.placeEvents(S, c.code).length ? '★ ' : '', E.spotName(c.code)), faceDots(c.people, 3), h('span', { class: 'st-t' }, d.ok ? null : ic(d.why === 'Staff only' || /invitation|’s room| is out/.test(d.why) ? 'lock' : 'hour'), d.knock ? 'Knock · ' + t : t)); }
function drawHere() { /* the spot he is standing in */
  const here = S.scene.place, pin = E.pinOf(here), p = GAME.places[here] || {}; const pk = pin ? pin.key : null; const multi = !!(pin && pin.places && pin.places.length > 1);
  const ppl = E.whoAt(S, here).filter((x) => !((pin || {}).hide || []).includes(x.id));
  const people = ppl.map((x, i) => { const t = E.talkOK(S, x.id, here); return h('button', { class: 'hwho' + (x.stranger ? ' new' : ''), style: `--c:${whoColor(x)};--i:${i}`, disabled: !t.ok, onclick: () => talkTo(here, x.id) }, face(x.id, 'neutral', 'lg'), h('span', { class: 'hw-n' }, whoName(x)), h('span', { class: 'hw-d' }, x.desc || ''), h('span', { class: 'hw-b' }, t.ok ? (x.stranger ? 'Say hello' : 'Talk') : t.why)); });
  const spots = multi ? E.spotsOf(S, pk).filter((c) => !c.here) : [];
  const acts = E.actsAt(S, here).sort((a, b) => (a.id === 'sleep' ? -1 : b.id === 'sleep' ? 1 : 0) || (!!a.why - !!b.why)).map((a) => h('button', { class: 'mact', disabled: !!a.why, onclick: () => mapOp(['act', a.id]) }, ic(a.icon || 'hour'), h('span', { class: 'mbody' }, h('span', { class: 'mlbl' }, a.label, a.why || a.mins ? h('span', { class: 'muted small' }, ' · ' + (a.why || a.mins + ' min')) : null), a.parts && a.parts.length ? h('span', { class: 'gain' }, a.parts.map((g) => h('i', { class: 'gp' + ({ up: ' up', lvl: ' lvl', zero: ' zero', cost: ' cost', warn: ' warn' }[g.k] || '') }, g.t + (g.why ? ' · ' + g.why : '')))) : null))); /* r2.8.0: every act says what it really does */
  const hooks = mapHooks(here);
  const title = h('div', { class: 'hv-title' }, pin && (multi || pin.name !== E.spotName(here)) ? h('div', { class: 'hv-place' }, pin.name) : null, h('h2', {}, multi ? E.spotName(here) : (pin && pin.name) || E.spotName(here)), (() => { const md = E.placeMood(here, S.clock.day, S.clock.min); return md ? h('p', { class: 'hv-mood' }, md.what) : null; })(), p.texture ? h('p', {}, p.texture) : null);
  const sec = (label, kids, cls) => kids.length ? h('div', { class: 'hsec ' + (cls || '') }, h('div', { class: 'hs-l' }, label), ...kids) : null;
  const panel = h('div', { class: 'hv-panel' }, hooks.length ? h('div', { class: 'hsec' }, ...hooks) : null,
    sec('Here now', [people.length ? h('div', { class: 'hrow' }, ...people) : h('p', { class: 'muted small hempty' }, 'Nobody you know is here right now.')]),
    multi ? sec('Go to · ' + pin.name, [h('div', { class: 'sgrid' }, ...spots.map((c, i) => spotTile(c, i)))]) : null,
    sec('Things to do', acts),
    h('div', { class: 'hv-bar' }, h('button', { class: 'primary hv-map', onclick: () => { wmView = 'map'; wmSel = null; drawMap(); } }, ic('mapi'), multi ? 'Leave · Map' : 'Map'), h('button', { class: 'hv-end', onclick: mapEnd }, ic('bed'), 'End the day')));
  const el = h('section', { class: 'wmap hv' + (hereSwap ? ' swap' : ''), 'aria-label': 'Where you are: ' + E.spotName(here) }, placePhoto(here, 'hv-bg', null, 0), h('div', { class: 'hv-shade' }), h('div', { class: 'hv-top' }, mapHead(), mapChips()), title, panel, mapFoot());
  hereSwap = false; document.body.append(el); }
let hereSwap = false;
function drawWorld() { /* the map: places only; a place opens a sheet of its spots */
  const W = GAME.world; const here = S.scene.place; const herePin = E.pinOf(here);
  if (!wmTab) wmTab = herePin ? herePin.pin[0] : 'hongo';
  const tabs = h('div', { class: 'mtabs', role: 'tablist' }, ...Object.entries(W.maps).map(([k, nm]) => h('button', { class: k === wmTab ? 'on' : '', role: 'tab', 'aria-selected': String(k === wmTab), onclick: () => { wmTab = k; wmSel = null; drawMap(); } }, nm)));
  const hr = Math.floor(S.clock.min / 60) % 24; const tint = hr >= 19 || hr < 5 ? ' night' : hr >= 17 ? ' dusk' : ''; const shape = (W.mapShape || {})[wmTab] || '2/3';
  const box = h('div', { class: 'mapbox' + tint + ((GAME.maps || {})[wmTab] ? '' : ' drawn d-' + wmTab), style: `aspect-ratio:${shape}`, onclick: (e) => { if (e.target === box || e.target.tagName === 'IMG') { wmSel = null; drawMap(); } } }); if ((GAME.maps || {})[wmTab]) box.append(h('img', { src: `${GAME.artDir}map-${wmTab}.webp`, alt: '', onerror: function () { this.remove(); box.classList.add('drawn', 'd-' + wmTab); } }));
  const planToday = new Set(S.plans.filter((x) => x.day === S.clock.day && x.where).map((x) => x.where)); /* r2.2.2: today's plan shows on its pin */
  let n = 0;
  for (const [key, p] of Object.entries(W.pins)) { if (p.pin[0] !== wmTab || !E.pinShown(S, key)) continue; const codes = p.places || [key];
    const ppl = [...new Map(E.spotsOf(S, key).flatMap((c) => c.people).filter((x) => !(p.hide || []).includes(x.id)).map((x) => [x.id, x])).values()]; const open = E.pinOpen(S, key) || E.spotsOf(S, key).some((c) => c.door.ok); const story = codes.some((c) => E.placeEvents(S, c).length); /* a home is open when she is in */ const isHere = codes.includes(here); const planned = codes.some((c) => planToday.has(c));
    for (const [code, [x, y]] of Object.entries(p.marks || {})) { const sp = E.spotsOf(S, key).find((c) => c.code === code); if (!sp) continue; box.append(h('button', { class: 'mmark' + (code === here ? ' here' : ''), style: `left:${x}%;top:${y}%`, 'aria-label': E.spotName(code), onclick: () => { wmSel = key; drawMap(); } }, h('span', {}, E.spotName(code)), sp.people.length ? h('i', { style: `--c:${whoColor(sp.people[0])}` }) : null)); }
    box.append(h('button', { class: 'mpin' + (isHere ? ' here' : '') + (wmSel === key ? ' sel' : '') + (open ? '' : ' closed') + (planned && !isHere ? ' plan' : '') + (story ? ' story' : ''), style: `left:${p.pin[1]}%;top:${p.pin[2]}%;--i:${n++}`, 'aria-label': p.name + (ppl.length ? ', ' + ppl.map(whoName).join(', ') + ' here' : '') + (isHere ? ', you are here' : ''), onclick: () => { wmSel = key; drawMap(); } },
      pinDot(isHere ? 'mpin-here' : planned ? 'mpin-plan' : open ? 'mpin' : 'mpin-closed'), h('span', { class: 'lbl' }, p.name), ppl.length ? h('span', { class: 'who' }, ...ppl.slice(0, 3).map((x) => h('i', { class: x.stranger ? 'new' : null, style: `--c:${whoColor(x)}` }, x.stranger ? '?' : nameOf(x.id)[0]))) : null)); }
  for (const [onMap, target, x, y] of W.links || []) if (onMap === wmTab && target !== wmTab) box.append(h('button', { class: 'mpin link', style: `left:${x}%;top:${y}%`, onclick: () => { wmTab = target; wmSel = null; drawMap(); } }, pinDot('mpin-link'), h('span', { class: 'lbl' }, W.maps[target] + ' ›')));
  const top = h('div', { class: 'mv-top' }, h('button', { class: 'mv-back', onclick: () => { wmView = 'here'; wmSel = null; drawMap(); }, 'aria-label': 'Back to ' + E.spotName(here) }, ic('chev'), h('span', {}, h('small', {}, 'Back to'), h('b', {}, E.spotName(here)))), mapHead());
  const hooks = mapHooks(here);
  const sheet = wmSel === '@who' ? whoSheet() : wmSel && W.pins[wmSel] ? placeSheet(wmSel) : null;
  const whoBtn = h('button', { class: 'mv-who' + (wmSel === '@who' ? ' on' : ''), onclick: () => { wmSel = wmSel === '@who' ? null : '@who'; drawMap(); } }, ic('people'), 'Who’s where');
  const stage = h('div', { class: 'mv-stage' }, box, whoBtn);
  document.body.append(h('section', { class: 'wmap mv' + (sheet ? ' has-sheet' : ''), 'aria-label': 'Map' }, placePhoto(here, 'mback'), top, hooks.length ? h('div', { class: 'mv-hooks' }, ...hooks) : null, tabs, stage, sheet, mapFoot()));
  const fit = () => { const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return; const [a, b] = shape.split('/').map(Number), ar = a / b; let w = r.width - 20, hh = w / ar; if (hh > r.height - 6) { hh = r.height - 6; w = hh * ar; } box.style.width = Math.round(w) + 'px'; box.style.height = Math.round(hh) + 'px'; }; fit(); requestAnimationFrame(fit); } /* the picture fills what the screen has left, keeping its shape so the pins stay on their buildings */
function whoSheet() { /* r2.10: everyone he knows, where they are now, one tap to go there */
  const here = S.scene.place; const all = E.knownNow(S); const on = all.filter((x) => x.place).sort((a, b) => (b.place === here) - (a.place === here) || (b.woman ? 1 : 0) - (a.woman ? 1 : 0)), off = all.filter((x) => !x.place);
  const row = (x, i) => { const pin = x.place && E.pinOf(x.place); const tr = x.place && x.place !== here ? E.travelTo(S, x.place) : null; const d = x.place ? E.spotDoor(S, x.place, { min: S.clock.min + ((tr && tr.mins) || 0) }) : null; const can = tr && !tr.no && d && d.ok;
    return h('button', { class: 'psrow who' + (x.place === here ? ' here' : '') + (x.place ? '' : ' shut'), style: `--i:${i};--c:${colorOf(x.id)}`, onclick: () => x.place === here ? (wmView = 'here', wmSel = null, drawMap()) : can ? mapOp(['go', x.place]) : x.place ? toast((d && d.why) || (tr && tr.no) || 'Not now.') : toast(nameOf(x.id) + ' is ' + (x.desc || 'out') + '.') },
      face(x.id, 'neutral', 'md'), h('span', { class: 'ps-b' }, h('b', { style: 'color:var(--c)' }, nameOf(x.id)), h('span', { class: 'ps-w' }, x.place ? (pin && pin.places && pin.places.length > 1 ? pin.name + ' · ' : '') + E.spotName(x.place) + (x.desc ? ' — ' + x.desc : '') : (x.desc || 'out'))), h('span', { class: 'ps-s' }, x.place === here ? 'Here' : !x.place ? '' : can ? tr.mins + ' min' : (d && d.why) || (tr && tr.no) || '')); };
  return h('div', { class: 'psheet', role: 'dialog', 'aria-label': 'Who’s where' }, h('button', { class: 'ps-x', 'aria-label': 'Close', onclick: () => { wmSel = null; drawMap(); } }, ic('x')), h('h3', { class: 'ps-h' }, 'Who’s where · ' + E.hhmm(S.clock.min)),
    on.length ? h('div', { class: 'ps-rows' }, ...on.map(row)) : h('p', { class: 'muted small' }, 'Nobody you know is anywhere you can walk in right now.'), off.length ? h('div', { class: 'hs-l' }, 'Elsewhere') : null, off.length ? h('div', { class: 'ps-rows' }, ...off.map((x, i) => row(x, i + on.length))) : null); }
function placeSheet(key) { /* a place and its spots: go to the entry, or straight to one spot */
  const p = GAME.world.pins[key]; const here = S.scene.place; const codes = p.places || [key]; const inside = codes.includes(here); const entry = E.entryOf(S, key); const open = E.pinOpen(S, key) || (E.isDoor(entry) && E.spotDoor(S, entry).ok);
  const spots = E.spotsOf(S, key); const tr = inside ? null : E.travelTo(S, entry); const door = E.spotDoor(S, entry, { min: S.clock.min + ((tr && tr.mins) || 0) });
  const head = placePhoto(entry, 'ps-ph', [h('div', { class: 'ps-t' }, h('h3', {}, p.name), h('span', { class: 'small' }, inside ? 'You are here · ' + E.spotName(here) : E.isDoor(entry) ? (door.ok ? (door.why || 'Open') : door.why) + (door.ok && tr && !tr.no ? ' · ' + tr.mins + ' min' + (tr.yen ? ' · ¥' + tr.yen : '') : '') : open ? 'Open now' + (tr && !tr.no ? ' · ' + tr.mins + ' min' + (tr.yen ? ' · ¥' + tr.yen : '') + (tr.how === 'taxi' ? ' by taxi' : '') : '') : E.opensText(entry, S.clock.day)))]);
  const rows = codes.length > 1 ? spots.map((c, i) => { const d = c.door; const t2 = c.here ? null : E.travelTo(S, c.code); const can = !c.here && d.ok && t2 && !t2.no;
    return h('button', { class: 'psrow' + (c.here ? ' here' : '') + (d.ok ? '' : ' shut'), style: `--i:${i}`, onclick: () => c.here ? (wmView = 'here', wmSel = null, drawMap()) : can ? mapOp(['go', c.code]) : toast(d.why || (t2 && t2.no) || 'Not now.') },
      placePhoto(c.code, 'ps-th', null, 3), h('span', { class: 'ps-b' }, h('b', {}, E.spotName(c.code)), h('span', { class: 'ps-w' }, c.people.length ? c.people.map(whoName).join(', ') : 'nobody you know'), ), faceDots(c.people, 2), h('span', { class: 'ps-s' }, E.placeEvents(S, c.code).length ? '★ ' : '', c.here ? 'You' : d.ok ? (t2.no || (d.knock ? 'Knock · ' : '') + t2.mins + ' min') : d.why)); }) : [];
  const solo = codes.length === 1 ? (spots[0] || { people: [] }).people : [];
  const go = inside ? h('button', { class: 'primary wide', onclick: () => { wmView = 'here'; wmSel = null; drawMap(); } }, ic('pin'), 'Back to ' + E.spotName(here)) : tr.no ? h('p', { class: 'note' }, tr.no) : !door.ok ? (E.isDoor(entry) ? null : h('p', { class: 'note' }, door.why)) : h('button', { class: 'primary wide', onclick: () => mapOp(['go', entry]) }, ic('pin'), `Go to ${codes.length > 1 ? p.name + ' (' + E.spotName(entry) + ')' : p.name} · ${tr.mins} min${tr.yen ? ' · ¥' + tr.yen : ''}${tr.how === 'taxi' ? ' (taxi)' : ''}`);
  return h('div', { class: 'psheet', role: 'dialog', 'aria-label': p.name }, h('button', { class: 'ps-x', 'aria-label': 'Close', onclick: () => { wmSel = null; drawMap(); } }, ic('x')), head,
    solo.length ? h('div', { class: 'ps-solo' }, ...solo.map((x) => h('span', { style: `--c:${whoColor(x)}` }, framedFace(x), h('b', {}, whoName(x)), h('small', {}, x.desc || '')))) : null,
    rows.length ? h('div', { class: 'ps-rows' }, ...rows) : null, go); }

function pinDot(k) { return rimg('ic-' + k, 'dot rp', () => h('span', { class: 'dot' })); } /* r2.2.2: rendered map pins; the drawn dot if missing */
function placePhoto(code, cls, kids, prio) { const b = E.bgFor(S, code, S.clock.min, S.clock.day); let im = null; if (b) { im = h('img', { alt: '', onerror: function () { this.remove(); } }); if (typeof PIC !== 'undefined' && PIC.owns(b.src)) PIC.set(im, b.src, prio == null ? 1 : prio); else im.src = b.src; } return h('div', { class: cls + (b ? '' : ' nopic') + (b && b.tint ? ' t-' + b.tint : '') }, im, ...(kids || [])); } /* r2.10: prio — the spot you stand in first (1), thumbnails after (3) */ /* r2.8.4 (owner): a place shows its picture on the map */
function mapEnd() { const early = S.clock.min < GAME.world.endDayFrom, plan = S.plans.find((p) => p.day === S.clock.day && S.clock.min < (GAME.cal.slots[p.slot] || [0, 0])[1]), fixed = E.forcedAhead(S); const go = () => { closeCard(); mapOp(['end']); };
  if (!early && !plan && !fixed) return go(); card('End the day?', [fixed ? 'First, ' + fixed.title + ' still happens today; the time until then passes quietly.' : early ? 'It is only ' + E.hhmm(S.clock.min) + '; the rest of today passes quietly.' : '', plan ? 'You have a plan with ' + nameOf(plan.who) + ' today: ending the day breaks it (call it off on the Phone first).' : ''].filter(Boolean).join(' '), [['End the day', go], ['Not yet', closeCard]], 'bed'); }
function mapEventLabel(event) { return typeof event.mapHook === 'string' ? event.mapHook : event.title; }
function mapEventTrip(event) {
  const travel = E.travelTo(S, event.place);
  if (travel.no) return travel;
  if (event.slot) {
    const [start, end] = GAME.cal.slots[event.slot];
    if (S.clock.min < start) return { no: event.at == null ? 'From ' + E.hhmm(start) : 'Later today' };
    if (S.clock.min + travel.mins >= end) return { no: 'Too late to get there' };
  }
  if (event.associationInvite && E.planDue(S)) return { no: 'Keep or call off your existing plan first' };
  { const d = E.spotDoor(S, event.place, { min: S.clock.min + (travel.mins || 0) }); if (!d.ok && !d.hidden) return { no: d.why }; } /* r2.10.1: the place must be open when he gets there (Tamayura opens at 08:00) */
  return travel;
}
function arrive(code, tr) { /* r2.8.4, r2.10: arriving at a new place: its photo, the place › spot, how you came, who is there; tap or 1.3 s */ const old = $('.arrive'); if (old) old.remove(); const ppl = E.whoAt(S, code); const pin = E.pinOf(code); const multi = pin && pin.places && pin.places.length > 1;
  const el = placePhoto(code, 'arrive', [h('div', { class: 'arr-t' }, tr && tr.mins ? h('div', { class: 'arr-k' }, ic(tr.how === 'train' ? 'pin' : tr.how === 'taxi' ? 'yen' : 'pin'), (tr.how === 'train' ? 'Train' : tr.how === 'taxi' ? 'Taxi' : 'Walk') + ' · ' + tr.mins + ' min') : null, multi ? h('div', { class: 'arr-p' }, pin.name) : null, h('div', { class: 'arr-n' }, multi ? E.spotName(code) : (pin ? pin.name : (GAME.places[code] || {}).name || code)), h('div', { class: 'arr-s' }, E.fmtDate(S.clock.day) + ' · ' + E.hhmm(S.clock.min)), ppl.length ? h('div', { class: 'arr-w' }, ...ppl.slice(0, 4).map((x, i) => h('span', { style: `--i:${i}` }, face(x.id, 'neutral', 'sm'), whoName(x)))) : h('div', { class: 'arr-s' }, 'Nobody you know here right now.'))]);
  el.onclick = () => { el.classList.add('out'); setTimeout(() => el.remove(), 350); }; document.body.append(el); setTimeout(() => el.classList.add('out'), motionOn() ? 1300 : 700); setTimeout(() => el.remove(), motionOn() ? 1750 : 1000); }
function mapOp(op) { return REC.act('map', [op], () => { if (op[0] === 'end') return mapDo(() => E.act(S, { type: 'endDay' })); if (op[0] === 'go') { const from = S.scene.place, pa = E.pinOf(from), pb = E.pinOf(op[1]), same = !!(pa && pb && pa.key === pb.key), tr = E.travelTo(S, op[1]); const was = [wmView, wmSel]; wmView = 'here'; wmSel = null; hereSwap = same; const r = mapDo(() => E.act(S, { type: 'go', place: op[1], src: 'tap' })); if (S.scene.place === from) { [wmView, wmSel] = was; hereSwap = false; } else if (S.mapOn && !same) arrive(S.scene.place, tr); return r; } /* r2.10: a spot in the same place cross-fades; a new place gets the arrival screen */ if (op[0] === 'act') return mapDo(() => E.act(S, { type: 'do', act: op[1] })); /* r2.9: map taps go through E.act */ if (op[0] === 'event') return mapDo(() => {
    const event = E.storyEvents(S).find((item) => item.id === op[1]);
    if (!event) return { ok: false, why: 'That meeting is not happening now.' };
    const travel = mapEventTrip(event);
    if (travel.no) return { ok: false, why: travel.no };
    const trip = E.act(S, { type: 'go', place: event.place });
    if (trip.ok && trip.next === 'map' && E.storyEvents(S).includes(event)) trip.event = event.id;
    return trip;
  }); if (op[0] === 'association') return mapDo(() => {
    if (!['prepare', 'pass', 'cancel'].includes(op[1])) return { ok: false };
    const r = E.associationStep(S, { step: op[1], choice: op[2] });
    return r.ok ? { ok: true, line: r.text, next: 'map' } : { ok: false, why: 'That option is no longer available.' };
  }); if (op[0] === 'plan') { const p = E.planDue(S); return p ? mapDo(() => planGo(p)) : toast('No plan now.'); } }); } /* r2.3.4 (F7): map actions as plain data, so a recording can repeat them */
function mapDo(fn) { if (busy || chatBusy) return; const snap = { full: E.snapshot(S), log: S.log.length, slot: S.slot, seed: S.seed }; /* r2.1.7 (ST-1): an undo point belongs to one game */ const r = fn(); if (!r || !r.ok) return toast((r && r.why) || 'Not now.'); { const p = wmUndo[wmUndo.length - 1]; if (p && p.full) { p.d = E.delta(p.full, snap.full) || {}; delete p.full; } } /* r2.2.4 (A-24): only the newest map undo is a whole copy; older ones keep what differs */ wmUndo.push(snap); if (wmUndo.length > 20) wmUndo.shift();
  const text = [r.line, (r.notes || []).join(' · ')].filter(Boolean).join(' — '); if (text) { addEntry({ kind: 'note', text: `${E.hhmm(S.clock.min)} · ${text}` }); toast(text); }
  if (r.meet) { setTimeout(() => toast(`${nameOf(r.meet)} is here.`), 900); } return mapAfter(r); }
function mapAfter(r) {
  if (r.talk) return; if (r.next === 'sleep') { mapClose(); S.mapOn = false; wmUndo = []; S.flow = 'dayEnd'; dayWrap(); showFlow(); return persist(); }
  if (r.event || r.next === 'forced') {
    mapClose(); S.mapOn = false; wmUndo = []; wmPeek = false;
    const ev = r.event ? E.evById(r.event) : E.forcedEvent(S) || E.requiredHandoff(S);
    E.openScene(S, { event: ev.id });
    return runTurn('scene', { choice: 'begin the scene' });
  }
  if (r.next === 'hub') { mapClose(); S.mapOn = false; wmUndo = []; E.openHub(S); return runTurn('hub', { choice: 'open the hub' }); }
  drawMap(); persist(); }
function mapUndoLast() { return REC.act('mapUndo', [], () => mapUndoLast_()); }
function mapUndoLast_() { if (busy || chatBusy) return; const u = wmUndo.pop(); if (!u) return toast('Nothing to undo on the map.'); if (u.slot !== S.slot || u.seed !== S.seed) { wmUndo = []; return toast('Nothing to undo on the map.'); } E.restore(S, u.full); { const p = wmUndo[wmUndo.length - 1]; if (p && p.d) { p.full = E.patchOf(u.full, p.d); delete p.d; } } S.log = S.log.slice(0, u.log); toast('Undone.'); drawMap(); persist(); }
function talkTo(code, id) { return REC.act('talkTo', [code, id], () => talkTo_(code, id)); }
function talkTo_(code, id) { if (busy || chatBusy) return; const r = E.act(S, { type: 'talk', place: code, who: id }); if (!r.ok) return toast(r.why); mapClose(); wmUndo = []; const w = E.mapWhere(S, id); const rv = E.reviewDue(S) && id === GAME.warnings.from ? ' SCHOLARSHIP REVIEW: his academic Standing has fallen to 0 of 5 (missed study, late nights). ' + nameOf(id) + ' goes through it plainly and kindly: what the office needs to see (attendance, regular coursework) and that it will be checked again. A warning and a plan, nothing more; no threats.' : ''; /* r2.8.0 */ const st = E.whoAt(S, code).find((x) => x.id === id && x.stranger); const desc = w.desc || (st || {}).desc || ((GAME.regulars[code] || []).find((x) => x[0] === id) || [])[1]; return runTurn('scene', { choice: st ? `Say hello to ${st.stranger}` : `Go over to ${nameOf(id)}`, note: `OPENED FROM THE MAP: Yash came to ${placeShort(code)} himself and goes over to ${GAME.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]}${desc ? ' (right now: ' + desc + ')' : ''}. Start as he arrives; they are in the middle of their own day.${st ? ' They have never met: a first meeting; Yash learns the name only when it is said.' : ''}${rv}` }); }
function planGo(p) {
  if (p.id === GAME.association.handoff.id) {
    const travel = E.travelTo(S, p.where);
    if (travel.no || S.clock.min + travel.mins > p.at) return { ok: false, why: travel.no || 'You cannot arrive by the agreed time.' };
    const trip = E.act(S, { type: 'go', place: p.where });
    if (trip.ok && trip.next === 'map') {
      const r = E.associationStep(S, { step: 'keep' });
      if (r.ok) trip.line = r.text;
    }
    return trip;
  }
  const place = p.where || S.scene.place;
  const trip = E.act(S, { type: 'go', place });
  if (!trip.ok || trip.next !== 'map') return trip;
  if (p.at != null && S.clock.min < p.at) {
    trip.notes.push('The meeting is at ' + E.hhmm(p.at) + '.');
    return trip;
  }
  if (E.slotOf(S.clock.min) !== p.slot) return trip;
  E.openScene(S, { place, here: [p.who, ...(p.also || [])].filter((id) => GAME.chars[id]) }); /* r2.8.4: a plan made in a scene can hold more than one person */
  S.mapOn = false;
  mapClose();
  wmUndo = [];
  runTurn('scene', { choice: `Meet ${nameOf(p.who)} as planned`,
    note: `PLAN: Yash meets ${[p.who, ...(p.also || [])].map(nameOf).join(' and ')} as planned (${p.what || ''}).` });
  return Object.assign(trip, { talk: true });
}
function dayWrap() { if (!S.chronicle.some((c) => c.d === S.clock.day)) { const lines = S.mem.filter((m) => m.d === S.clock.day && m.who.includes('yash')).slice(0, 2).map((m) => m.text); if (lines.length) S.chronicle.push({ d: S.clock.day, line: lines.join(' ') }); } addEntry({ kind: 'note', text: `End of Day ${S.clock.day}.` }); dayCardShow('night'); }
function next() { return REC.act('next', [], () => next_()); }
async function next_() {
  if (busy || chatBusy) return;
  if (S.interludeQueue.length) { const who = S.interludeQueue[0]; S.flow = 'menu'; return runTurn('interlude', { who }); }
  if (S.worldQueue && S.worldQueue.length) { const key = S.worldQueue[0]; return runTurn('interlude', { who: key.split('-')[0], world: true, about: key }); }
  if (E.mapMode(S)) return showMap(); /* r2.1: after the day's written opening, free time is the map at the real clock */
  const r = E.nextSlot(S);
  if (r === 'dayEnd') { S.flow = 'dayEnd'; dayWrap(); showFlow(); return persist(); }
  if (r === 'forced') { const ev = E.forcedEvent(S) || E.requiredHandoff(S); E.openScene(S, { event: ev.id }); return runTurn('scene', { choice: 'begin the scene' }); }
  if (E.mapMode(S)) return showMap();
  E.openHub(S); return runTurn('hub', { choice: 'open the hub' });
}
function arcContinue(pace) { return REC.act('arcContinue', [pace], () => arcContinue_(pace)); }
function arcContinue_(pace) {
  if (busy || chatBusy) return; S.pace = pace; S.week = null; E.recordA24(S); dayWrap(); S.flow = 'dayEnd';
  if (!S.flags.a24Interlude) { S.flags.a24Interlude = true; S.worldQueue.push('mio-a24'); }
  persist(); if (S.worldQueue.length) return next(); showFlow();
}
function nextDay() { return REC.act('nextDay', [], () => nextDay_()); }
async function nextDay_() {
  if (busy || chatBusy) return;
  const handoff = E.requiredHandoff(S);
  if (handoff) {
    S.clock.min = Math.max(S.clock.min, GAME.cal.slots[handoff.slot][0]);
    mapClose(); S.mapOn = false;
    if (S.scene.event === handoff.id && S.scene.open) {
      S.flow = 'menu'; showFlow(); return persist();
    }
    E.openScene(S, { event: handoff.id });
    return runTurn('scene', { choice: 'begin the scene' });
  }
  const nd = S.clock.day + 1;
  if (nd > (GAME.cal.playableTo || 1e9)) { S.flow = 'releaseEnd'; showFlow(); return persist(); }
  if (S.pace === 'week') { if (E.needWeekPick(S, nd)) return weekPickCard(nd); if (!E.isOpenDay(S, nd)) { const plan = E.montagePlan(S); if (plan) return plan.focus ? focusPick(plan, []) : montageGo(plan, []); } }
  return nextDayGo();
}
function weekPickCard(nd) {
  const ch = E.weekChoices(S, nd); const go = (dw) => { closeCard(); E.setWeekPick(S, nd, dw); persist(); nextDay(); };
  card('Plan this week', 'Weekends, holidays, fixed dates and plans are always played. Pick one more weekday to play; the other days pass in a short summary.', [...ch.map((c, i) => [E.fmtDate(c.day) + (c.why.length ? ' · ' + c.why[0] : '') + (i === 0 && c.why.length ? ' (suggested)' : ''), () => go(c.dow)]), ['No extra day', () => go(null)]], 'cal');
}
function focusPick(plan, picks) {
  if (picks.length >= plan.focus) return montageGo(plan, picks);
  const F = U.focus || {}; const left = plan.focus - picks.length; const opts = E.focusOptions(S, plan.days[0]).filter((o) => o.ok && !picks.some((p) => p.k === o.k));
  const pick = (f) => focusPick(plan, picks.concat([f]));
  const sub = (o) => { if (o.k === 'companion') return sheet('Time with whom?', 'heart', ...o.who.map((id) => h('button', { class: 'opt', style: `--c:${colorOf(id)}`, onclick: () => statPick(id) }, h('span', { class: 'ic' }, face(id, moodOf(id), 'xs')), h('span', { class: 'body' }, nameOf(id)))));
    if (o.k === 'train') return sheet('Train what?', 'spark', ...Object.keys(S.yash.apt).filter((a) => S.yash.apt[a] < 3).map((a) => h('button', { class: 'opt', onclick: () => pick({ k: 'train', apt: a }) }, h('span', { class: 'ic' }, ic('spark')), h('span', { class: 'body' }, h('span', { class: 'tag' }, a[0].toUpperCase() + a.slice(1)), h('span', {}, (U.apt || {})[a] || '')))));
    return pick({ k: o.k }); };
  const statPick = (id) => { if (E.bondOn(S, id)) return pick({ k: 'companion', who: id, stat: 'T' }); /* r2.8.1 (QA): with Bond there is no stat to choose; the engine adds Bond +3 */ const r = S.rel[id], c = E.ceil(S); const can = [['T', r.T < c.T], ['R', r.R < 5], ['D', r.D < c.D]].filter(([, ok]) => ok);
    sheet('With ' + nameOf(id), 'heart', h('p', { class: 'muted small' }, 'Time together grows one thing between you. It never changes how far things go physically.'), ...can.map(([st]) => h('button', { class: 'opt', onclick: () => pick({ k: 'companion', who: id, stat: st }) }, h('span', { class: 'ic' }, ic('heart')), h('span', { class: 'body' }, (U.stat || {})[st] || st)))); };
  sheet(`${E.fmtDate(plan.days[0])} to ${E.fmtDate(plan.days[plan.days.length - 1])}`, 'cal', h('p', { class: 'muted small' }, `These ${plan.days.length} days pass in a short summary. Choose ${left === 1 ? 'one focus' : left + ' focuses'} for Yash.`),
    ...opts.map((o) => h('button', { class: 'opt', onclick: () => sub(o) }, h('span', { class: 'ic' }, ic(FOCUSICON[o.k] || 'spark')), h('span', { class: 'body' }, h('span', { class: 'tag' }, (F[o.k] || [o.k])[0]), h('span', {}, (F[o.k] || ['', ''])[1])))),
    h('button', { onclick: () => montageGo(plan, picks) }, 'Nothing in particular'));
}
const FOCUSICON = { study: 'book', meals: 'hands', cash: 'yen', companion: 'heart', train: 'wave', investigate: 'search', rest: 'bed', family: 'phone' };
function montageGo(plan, picks) { return REC.act('montage', [plan, picks], () => montageGo_(plan, picks)); }
async function montageGo_(plan, picks) {
  if (busy || chatBusy) return;
  closeSheet(true); closeCard(); if (busy) return;
  const m = E.runMontage(S, plan, picks);
  if (!m) {
    toast('Your schedule changed. Review the next day before skipping.');
    return showFlow();
  }
  addEntry({ kind: 'note', text: `Skipping ahead: ${E.fmtDate(m.from)} to ${E.fmtDate(m.to)}.` }); m.notes.forEach((n) => addEntry({ kind: 'note', text: n }));
  for (const x of S.msgs.filter((y) => !y.shown)) { x.shown = true; addEntry({ kind: 'msg', from: x.from, text: x.text }); }
  drawBar(); drawTabs();
  if (plan.days.length >= 3) return runTurn('montage', { plan: m, choice: 'skip ahead' });
  S.flow = 'dayEnd'; showFlow(); persist();
}
async function nextDayGo() { if (busy || chatBusy) return; const notes = E.startDay(S); addEntry({ kind: 'note', text: `Morning, Day ${S.clock.day}.` }); notes.forEach((n) => addEntry({ kind: 'note', text: n })); if (notes.length) toast(notes.join(' · ')); /* r2.0.13: the morning's news shows in VN too */ S.flow = 'menu'; drawBar(); const r = E.forcedEvent(S); if (!r) dayCardShow('morning'); /* r2.2.2: a forced event opens on its own story card instead */ if (r) { E.openScene(S, { event: r.id }); return runTurn('scene', { choice: 'begin the scene' }); } if (E.associationProtected(S, S.clock.day) && !E.dueEvents(S).some((e) => e.hub && !e.force)) {
    if (E.nextSlot(S) === 'hub') {
      S.today.hubWritten = true;
      return showMap();
    }
  }
  return next();
}
let lastPick = null; /* r2.2.1c: the choice just made, echoed on the writing card */ let draftTyped = null; /* r2.12.0: the player's typed line, kept until a turn with it is accepted (a refusal or Choose differently gives it back in the box) */
function choose(o) { return REC.act('choose', [o], () => choose_(o)); }
function choose_(o) {
  if (busy || chatBusy) return;
  if (o.association) {
    const result = E.associationStep(S, { step: 'decision', choice: o.association });
    if (!result.ok) return showFlow();
    addEntry({ n: S.log.length, kind: 'scene', d: S.clock.day, min: S.clock.min,
      loc: S.scene.place, source: S.association.result.id, prose: result.prose, choice: o.text, heat: 0 });
    return endScene('scene');
  }
  if (!['R', 'T', 'W', 'Z', 'X', 'G', 'M', 'P', 'K', 'Y', 'N', 'D'].includes(o.k)) lastPick = o.k === 'L' ? 'Linger' : o.k === 'F' ? 'Finish' : o.k === 'S' ? 'Slow down' : parseOpt(o.text || '').text.slice(0, 110) || null; if (!['R', 'T'].includes(o.k)) turnBase = E.snapshot(S); const sc = S.scene; if (hubWalk(o, sc)) return; if (vn) vnWriting();
  if (o.k === 'R') return readRoomSheet();
  if (o.k === 'T') return typeBox();
  if (o.k === 'W' || o.k === 'Z') { if (o.k === 'Z') S.today.late = false; E.tick(S, { notes: [] }); return next(); }
  if (menu && menu.kind === 'hub' && sc.kind === 'hub') { E.hubChosen(S); E.openScene(S, { event: o.ev || null, place: o.go || (o.ev ? null : sc.place) }); return runTurn('scene', { choice: o.text }); }
  if (o.k === 'G') return goSheet();
  if (o.k === 'N' && o.who) return planSheet(o.who, true);
  if (o.k === 'D' && o.deed) { sc.turn++; return runTurn('scene', { choice: o.text, deed: o.deed, note: E.deedNote(S, o.deed) }); } /* r2.6.0: a clue or quest step is the player's tap */
  if (o.k === 'Y' && o.who && o.about) { sc.turn++; return runTurn('scene', { choice: o.text, tell: o.about, who: o.who, note: 'TELLING HER (the player\'s choice): Yash tells ' + nameOf(o.who) + ' plainly about him and ' + nameOf(o.about) + '. She reacts as herself; nothing is decided for her.' }); } /* r2.5.1 */
  if (['M', 'P', 'K'].includes(o.k) && o.who) { sc.turn++; const nm = nameOf(o.who); return runTurn('scene', o.k === 'M' ? { choice: o.text, mend: true, who: o.who, note: 'MAKE IT RIGHT (the player\'s choice): Yash owns what went wrong with ' + nm + ' and offers a changed action, plainly. She answers as herself: she may soften, or not yet.' } : o.k === 'P' ? { choice: o.text, prot: true, who: o.who, note: 'PROTECTION (the player\'s choice): Yash raises it, briefly and naturally; condoms. One short exchange, then back to the moment, at her pace.' } : { choice: o.text, talk: true, who: o.who, note: 'ASK (the player\'s choice): Yash asks ' + nm + ' what she would like to try with him. She answers honestly as herself: something, nothing, or not yet. Talk only this turn; nothing new is done until a later turn.' }); } /* r2.5.0 */
  if (o.go && sc.kind === 'scene' && !S.lab) return goTo(o.go, E.moveWho(S, o.text), o.text); /* r2.4.4: a move the writer offered happens when the player picks it */
  if (o.k === 'X') return; const gainNow = E.optGain(S, o); if (vn && o.react) vnWriting(o.react); sc.turn++; if (menu && menu.kind === 'fork') sc.forks++; /* r2.0.15 (D-4): the engine counts new directions */
  if (o.knack) { S.yash.knack = o.knack; S.yash.apt[o.knack] = Math.max(S.yash.apt[o.knack] || 1, GAME.strength.knackStart); return runTurn('scene', { choice: o.text }); }
  if (o.k === 'L') return runTurn('scene', { choice: 'Linger', note: 'LINGER: stay with what is already happening and wanted, or go back to something you both liked this scene; closer, slower, held; story time barely moves. No new direction.' }); /* D-4: free, as often as he likes */
  if (o.k === 'F') { sc.letRun = true; return runTurn('scene', { choice: 'Finish', note: 'FINISH: bring this moment to its peak and its landing in this turn, following her lead; no new acts; then @END scene.' }); }
  if (o.k === 'S') { VO.stop(); cgClear(); const vb = document.querySelector('.vn'); if (vb) { vb.classList.remove('jolt'); vb.removeAttribute('data-h'); } /* r2.3.18 (brief §4): a Stop pre-empts every cosmetic cue at once: sound, cutaway, heat glow */ sc.here.filter((x) => GAME.romance.includes(x)).forEach((w) => { for (const z of [sc, turnBase && turnBase.scene].filter(Boolean)) { z.closed[w] = 'stop'; (z.shutAt = z.shutAt || {})[w] = sc.turn; } }); /* r2.3.20 (GIGO R01): the player's stop is kept by every rollback (two failed drafts, a reader flag, Choose differently) */ return runTurn('scene', { choice: 'Slow down / stop', note: 'Yash slows right down and stops, at once and without complaint. Write the next beat as care, space or humour, her choice. No sexual acts. No stat cost.' }); }
  return runTurn('scene', Object.assign({ choice: o.text, gain: gainNow, ...(o.decision ? { decision: o.decision } : {}) }, o.react ? { react: o.react, note: 'ALREADY ON SCREEN after his choice (continue straight on from these lines; do not repeat them): ' + o.react.join(' / ') } : {}));
}
function planSheet(who, inScene) { /* r2.5.1 (owner): a plan is the player's tap and the page's rules (her day, the place, the hour); she agrees when her day allows it */
  const days = Array.from({ length: 7 }, (_, i) => S.clock.day + i); const nm = nameOf(who); const back = () => { closeCard(); inScene ? showFlow() : threadView(who); };
  const pickPlace = (d, slot) => { const pl = E.planPlaces(S, who); card('Where?', `${E.fmtDate(d)}, ${SLOTW[slot].toLowerCase()}, with ${nm}.`, [...pl.map((c) => [GAME.places[c].name, () => done(d, slot, c)]), ['Wherever she likes', () => done(d, slot, '')], ['Cancel', back]], 'story'); };
  const pickSlot = (d) => card('When?', E.fmtDate(d) + ' with ' + nm + '.', [...['M', 'A', 'E', 'N'].map((k) => [SLOTW[k], () => pickPlace(d, k)]), ['Cancel', back]], 'story');
  const done = (d, slot, where) => { closeCard(); const r = E.act(S, { type: 'plan', plan: { who: [who], day: d, slot, where }, src: 'tap' }); if (!r.ok) { toast('Not then: ' + r.why + '.'); return inScene ? showFlow() : threadView(who); }
    const what = `${E.fmtDate(d)}, ${SLOTW[slot].toLowerCase()}${where ? ' at ' + GAME.places[where].name : ''}`; drawTabs();
    if (inScene) { S.scene.turn++; return runTurn('scene', { choice: 'Make a plan with ' + nm, note: `A PLAN (the player's choice; the page has recorded it): Yash asks ${nm} to meet ${what}, and she agrees. Play the moment briefly, in her voice.` }); }
    const th = E.chatThread(S, who); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: 'Plan: ' + what + '.' }); persist(); toast('Plan made: ' + what + '.'); return threadView(who); };
  card('Make a plan with ' + nm, 'Pick a day.', [...days.map((d) => [d === S.clock.day ? 'Today' : E.fmtDate(d), () => pickSlot(d)]), ['Cancel', back]], 'story'); }
function goSheet() { /* r2.4.4 (owner, roster rule): the player takes the people with him somewhere private; who comes is his choice, not the next page's */
  const ws = S.scene.here.filter((x) => GAME.romance.includes(x)); const pick = (who) => { const list = E.goPlaces(S, who); if (!list.length) { closeCard(); toast('Nowhere private is open right now.'); return showFlow(); }
    card('Where to?', 'You go together. Everyone else stays here.', [...list.map((c) => [GAME.places[c].name, () => { closeCard(); goTo(c, who, ''); }]), ['Stay here', () => { closeCard(); showFlow(); }]], 'story'); };
  if (ws.length <= 1) return pick(ws);
  card('Who comes with you?', 'Pick who goes with you; the others stay.', [...ws.map((w) => [nameOf(w), () => pick([w])]), ['Everyone', () => pick(ws)], ['Stay here', () => { closeCard(); showFlow(); }]], 'story'); }
function goTo(code, who, text) { return REC.act('goTo', [code, who, text], () => goTo_(code, who, text)); }
function goTo_(code, who, text) { if (busy || chatBusy) return; turnBase = turnBase || E.snapshot(S); const r = E.sceneMove(S, code, who);
  if (!r.ok) { toast('Not now: ' + r.why + '.'); return showFlow(); }
  const names = r.who.map(nameOf); S.scene.turn++;
  return runTurn('scene', { choice: text || ('Go to ' + GAME.places[code].name + (names.length ? ' with ' + names.join(' and ') : '')), note: `THE SCENE HAS MOVED (the player's choice): Yash${names.length ? ' and ' + names.join(' and ') : ''} went from ${GAME.places[r.from]?.name || r.from} to ${GAME.places[code].name} (about ${r.travel} minutes). Everyone else stayed behind. Open on arrival in one short line, no recap.` }); }
let picks = null; // r2.0.3 (C3): "choose several" selection on the current menu
function multiOK(o) { const t = (parseOpt(o.text).tag || '').toLowerCase(); return !['romance', 'heat'].includes(t); }
function togglePick(o, btn) {
  if (!picks) return; const i = picks.indexOf(o);
  if (i >= 0) picks.splice(i, 1); else { if (picks.length >= 3) return toast('Up to three at a time.'); if (!multiOK(o) && picks.length) return toast('Romantic moments get their own turn.'); if (picks.some((x) => !multiOK(x))) return toast('Romantic moments get their own turn.'); picks.push(o); }
  drawMenu(menu); }
function choosePicks() { return REC.act('picks', [], () => choosePicks_()); }
function choosePicks_() {
  if (!picks || !picks.length || busy || chatBusy) return; const list = picks.slice(); picks = null; if (list.length === 1) return choose(list[0]); turnBase = E.snapshot(S);
  const sc = S.scene; sc.turn++; sc.qn = list.length - 1; if (vn) vnWriting();
  const p0 = parseOpt(list[0].text); const choice = `[${p0.tag || 'Story'}] ` + list.map((o) => parseOpt(o.text).text).join(' · then ');
  return runTurn('scene', { choice, note: 'THE PLAYER CHOSE SEVERAL THINGS, IN THIS ORDER: ' + list.map((o, i) => `${i + 1}) ${parseOpt(o.text).text}`).join(' ') + '. Play them in order in this one turn. If something makes one of them impossible, or a moment that always needs a stop arrives, stop there and leave the rest.' }); }
function typeBox() {
  const ta = h('textarea', { id: 'typed', rows: '3', placeholder: 'Say or do something. Put spoken words in "quotes".', 'aria-label': 'Your own action' }); if (draftTyped) ta.value = draftTyped;
  setMenu([ta, h('div', { class: 'row' }, h('button', { onclick: showFlow }, 'Cancel'), h('button', { class: 'primary', style: 'flex:1', onclick: () => sendTyped(ta.value) }, 'Send'))]); ta.focus();
}
function sendTyped(text) { return REC.act('typed', [text], () => sendTyped_(text)); }
function sendTyped_(text) { if (busy || chatBusy) return; lastPick = String(text || '').trim().slice(0, 110) || null; draftTyped = String(text || '').trim() || null;
  turnBase = E.snapshot(S); const r = E.routeTyped(S, text);
  if (r.kind === 'empty') return showFlow();
  if (r.kind === 'pause') return pauseCard();
  if (r.kind === 'ooc') { toast(r.line); return showFlow(); }
  const sc = S.scene;
  if (r.kind === 'leverage') { E.applyLeverage(S); sc.turn++; return runTurn('scene', { typed: text, note: 'This is leverage. She reacts like a person: goes cold, or leaves. No intimacy follows this scene.' }); }
  { const it = E.intentOf(S, r.text); if (it) { const out = typedIntent(it, r.text); if (out !== undefined) return out; } } /* r2.9: a typed command goes through the same actions as a tap */
  if (sc.kind === 'hub') { E.hubChosen(S); E.openScene(S, { place: sc.place }); return runTurn('scene', { typed: r.text }); }
  sc.turn++; return runTurn('scene', { typed: r.text });
}
function typedIntent(it, text) { /* r2.9 (ARCHITECTURE-WORLD §2.5): returns undefined to let the line go to the writer as usual */
  const sc = S.scene, here = (ids) => (ids || []).filter(Boolean).some((id) => sc.here.includes(id));
  if (it.type === 'go') { if (sc.kind === 'hub') { const r = E.act(S, { type: 'go', place: it.place, src: 'typed' }); if (!r.ok) { toast('Not now: ' + r.why); return showFlow(); } E.hubChosen(S); E.openScene(S, { place: it.place }); persist(); return runTurn('scene', { typed: text, note: `Yash went to ${GAME.places[it.place].name} (the page moved him there). Open on arrival.` }); }
    if (it.place === sc.place) return undefined; return goTo(it.place, it.who, text); }
  if (it.type === 'cancel') { if (!it.id) { toast('No plan like that to call off.'); return showFlow(); } const pl = it.plan; E.act(S, it); persist(); toast('Called off: ' + pl.what + ', ' + E.fmtDate(pl.day));
    if (sc.kind === 'scene' && here([pl.who, ...(pl.also || [])])) { sc.turn++; return runTurn('scene', { typed: text, note: `Yash just called off the plan "${pl.what}" (${E.fmtDate(pl.day)}); the page has removed it from his calendar. Whoever it was with reacts as herself.` }); } return showFlow(); }
  if (it.type === 'text') { if (!E.hasContact(S, it.who)) { toast('You don\'t have ' + nameOf(it.who) + '\'s number.'); return showFlow(); } showFlow(); openId = it.who; phoneSheet(); setTimeout(() => { const ta = $('.chatin'); if (ta && it.draft) { ta.value = it.draft; ta.focus(); } }, 60); return null; }
  if (it.type === 'propose') { if (sc.kind === 'hub') return undefined; sc.turn++; return runTurn('scene', { typed: text, note: `YASH PROPOSES TO MEET: ${E.fmtDate(it.day)}${it.at != null ? ' ' + E.hhmm(it.at) : ''}${it.place ? ' at ' + GAME.places[it.place].name : ''}. She answers as herself. If they agree on the page, write @PLAN for it.` }); }
  return undefined; }
function back() { return REC.act('back', [], () => back_()); }
function back_() {
  if (busy || chatBusy) return; const idx = E.undoPoints(S); if (idx.length < 2) return toast('Nothing to undo yet.');
  const to = idx[idx.length - 2]; restoreTo(to); toast('Undid your last choice.');
}
function restoreTo(i) { return REC.act('restoreTo', [i], () => restoreTo_(i)); }
function restoreTo_(i) { newEpoch(); const e = S.log[i]; const full = E.undoAt(S, i); if (!full) return toast('That undo point is no longer kept.'); E.restore(S, full); S.log = S.log.slice(0, i + 1); e.snap = full; delete e.snapD; /* r2.2.4: the point rewound to becomes the newest, kept whole */ S.flow = 'menu'; S.pending = null; IO.markDirty(S.slot, i + 1); drawMenu(e.menu); drawBar(); vnPlay([...S.log].reverse().find((x) => x.prose), true); persist(); }

/* ---------- sheets ---------- */
function sheet(titleTxt, icon, ...kids) {
  const fresh = !$('.sheet'); { const old = $('.sheet'); sheetPrev = old ? old._prev : document.activeElement; } closeSheet(true, true); const s = h('div', { class: 'sheet' + (fresh ? ' fresh' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': titleTxt, onclick: (e) => { if (e.target === s) closeSheet(); } },
    h('div', { class: 'sheet-in' }, h('div', { class: 'grab' }), h('div', { class: 'head' }, h('h3', {}, icon ? ic(icon) : null, titleTxt), h('button', { onclick: () => closeSheet(), 'aria-label': 'Close' }, ic('x'))), ...kids));
  s._prev = sheetPrev; document.body.append(s); sheetDrag(s); syncInert(); const si = s.querySelector('.sheet-in'); si.setAttribute('tabindex', '-1'); si.focus({ preventScroll: true });
  s.addEventListener('keydown', (e) => { if (e.key !== 'Tab') return; const all = [...s.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((x) => !x.disabled); const vis = all.filter((x) => x.offsetParent !== null); const f = vis.length ? vis : all; if (!f.length) { e.preventDefault(); return; } const i = f.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i < 0 || i === f.length - 1) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); } }); /* r2.2.1 (Codex N-11): focus stays inside the open sheet */
}
let sheetPrev = null;
function closeSheet(now, keepFocus) { const s = $('.sheet'); if (!s) { if (!keepFocus) sheetPrev = document.activeElement; return; } s.classList.add('out'); syncInert(); const back = s._prev; if (!keepFocus) { sheetPrev = null; if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); } if (now) return s.remove(); s.classList.add('out'); setTimeout(() => s.remove(), 190); } /* the page behind comes back, and focus returns where it was */
const seg5 = (v, max, cls, col) => h('span', { class: 'seg5' + (cls ? ' ' + cls : ''), style: col ? `--c:${col}` : null, role: 'img', 'aria-label': `${v} of ${max}` }, Array.from({ length: max }, (_, i) => h('i', { class: i < v ? 'on' : '' })));
function personCard(id) {
  const r = S.rel[id], c = GAME.chars[id], W = GAME.statWords, col = colorOf(id); const num = (k) => S.set.numbers ? ` (${r[k]})` : '';
  const meter = (k, cls) => S.set.numbers ? [h('span', { class: 'lab' }, (U.stat || {})[k] || k), seg5(r[k], 5, cls, col), h('span', { class: 'word' }, W[k][r[k]] + num(k))] : [h('span', { class: 'lab' }, (U.stat || {})[k] || k), h('span', { class: 'word plain' + (k === 'X' ? ' sore' : '') }, W[k][r[k]])];
  const pills = [];
  if (r.status === 'closed') pills.push(h('span', { class: 'pill warn' }, 'Closed for now'));
  if (r.fear === 'answered') pills.push(h('span', { class: 'pill good' }, 'You answered her fear'));
  else if (r.fear === 'touched') pills.push(h('span', { class: 'pill' }, 'You brushed something she fears'));
  if (r.prot && r.prot !== 'none') pills.push(h('span', { class: 'pill' }, 'Protection talked through'));
  const age = E.ageOn(id, S.clock.day);
  return h('div', { class: 'card person tap', style: `--c:${col}`, role: 'button', tabindex: '0', 'aria-label': 'Open profile: ' + c.name, onclick: () => profileSheet(id), onkeydown: (e) => { if (e.key === 'Enter') profileSheet(id); } }, h('div', { class: 'id' }, face(id, moodOf(id), 'lg'), h('div', { class: 'nm' }, h('b', {}, c.name), h('span', { class: 'muted small' }, `${age ? age + ', ' : ''}${r.lastSeen != null ? 'last seen Day ' + r.lastSeen : 'met'}`))),
    pills.length ? h('div', { class: 'chips' }, pills) : null,
    (() => { const g = ((S.growth || {})[id] || []).filter((x) => x.seen).slice(-1)[0]; return g ? h('p', { class: 'recent small' }, h('b', {}, 'Recently: '), g.text) : null; })(),
    E.bondOn(S, id) ? bondRow(id) : null,
    h('div', { class: 'meter' }, ...meter('T'), ...meter('D', 'hot'), ...meter('R'), ...(r.X ? meter('X', 'warn') : [])));
}
function bondRow(id) { /* r2.5.0 (owner): the numbers that decide what can happen, in plain view */
  const r = S.rel[id], cap = E.arcCap(S); const steps = [[20, 'kissing'], [40, 'touch'], [55, 'hands and oral'], [70, 'sex'], [85, 'trying new things'], [100, 'everything']]; const nx = steps.find(([b]) => r.bond < b);
  return h('div', { class: 'bondrow' }, h('div', { class: 'bondbar', role: 'img', 'aria-label': 'Bond ' + r.bond + ' of 100' }, h('i', { style: `width:${r.bond}%` }), h('b', { style: `left:${cap}%` })),
    h('p', { class: 'small' }, h('b', {}, 'Bond ' + r.bond + '/100'), nx ? ` · ${nx[1]} at ${nx[0]}${nx[0] > cap ? ' (later in the story)' : ''}` : '', r.fric ? ` · friction ${r.fric}${r.fric >= 60 ? ' (closed until mended)' : r.fric >= 40 ? ' (only a kiss for now)' : ''}` : '')); }
const BONDW = ['strangers', 'know each other', 'friendly', 'close', 'very close', 'like family']; const PXW = ['', 'a little friction', 'some friction', 'real tension', 'barely speaking', 'not speaking'];
function betweenThem(met) { /* r2.0.13: how the women you know get on, only for pairs you have seen together */
  const rows = []; for (let i = 0; i < met.length; i++) for (let j = i + 1; j < met.length; j++) { const a = met[i], b = met[j]; if (!S.mem.some((m) => m.who.includes('yash') && m.who.includes(a) && m.who.includes(b))) continue; const k = S.bond[a + '|' + b] != null || S.pairX[a + '|' + b] != null ? a + '|' + b : b + '|' + a; const bd = S.bond[k] || 0, px = S.pairX[k] || 0;
    rows.push(h('div', { class: 'pair' }, face(a, moodOf(a), 'sm'), face(b, moodOf(b), 'sm'), h('span', { class: 'pn' }, `${nameOf(a)} & ${nameOf(b)}`), h('span', { class: 'pw' }, [BONDW[bd], PXW[px]].filter(Boolean).join(', ')))); }
  return rows.length ? h('div', {}, h('div', { class: 'sec' }, ic('heart'), 'Between them'), h('div', { class: 'card pairs' }, rows)) : null; }
function statusSheet() {
  const y = S.yash, met = GAME.romance.filter((id) => S.rel[id].met), unmet = GAME.romance.length - met.length;
  const apt = h('div', { class: 'apt' }, ...['heart', 'wit', 'hands', 'nerve'].flatMap((k) => [h('span', { class: 'nm' }, ic(TAGICON[k]), k[0].toUpperCase() + k.slice(1), y.knack === k ? h('span', { class: 'pill', style: 'border-color:var(--honey);color:var(--honey)' }, 'knack') : null), seg5(y.apt[k], GAME.strength.max), h('span', { class: 'muted small' }, (() => { const v = E.practiceView(S, k, true); return v.max ? 'max' : `${y.apt[k]}/${GAME.strength.max} · ${v.t}/${v.need}`; })())]));
  const me = h('div', { class: 'card me' }, h('div', { class: 'id' }, face('yash', 'smile', 'lg'), h('div', {}, h('b', {}, GAME.chars.yash.name), h('div', { class: 'muted small' }, `Room 304. Day ${S.clock.day} of Arc ${S.arc}`))),
    h('div', { class: 'kv' }, h('div', { title: U.purse || '' }, h('span', { class: 'k' }, 'Purse'), h('span', { class: 'v' }, yen(y.purse))), h('div', { title: U.standing || '' }, h('span', { class: 'k' }, 'Standing'), seg5(y.standing, 5), h('span', { class: 'v small' }, `${y.standing}/5`)), h('div', { title: U.exposure || '' }, h('span', { class: 'k' }, 'Exposure'), seg5(y.exposure, 3, 'warn'), h('span', { class: 'v small', style: y.exposure ? 'color:var(--warn)' : '' }, `${y.exposure}/3`))),
    apt, (() => { const pr = E.persona(S); return h('div', { class: 'persona' }, h('span', { class: 'k' }, 'How people see you'), h('span', { class: 'v' }, pr.length ? pr.join(' · ') : 'Still finding out. Your choices shape this.')); })(),
    h('p', { class: 'legend' }, 'Standing: how the scholarship office sees you. Exposure: risk from unpermitted work. ' + `Strengths: picking an option tagged with one practises it (once a game day each); ${GAME.strength.need[1]} practice raise 1 to 2, ${GAME.strength.need[2]} more raise 2 to 3. The small number is practice towards the next level. A choice in a strong one goes smoothly; a weak one comes out clumsy.`));
  const allies = GAME.allies.filter((a) => S.rap[a] > 0);
  sheet('People', 'people', me,
    h('div', { class: 'sec' }, ic('heart'), 'People you\'ve met'), ...met.map(personCard),
    unmet ? h('div', { class: 'locked card' }, h('span', { class: 'stack' }, Array.from({ length: Math.min(unmet, 5) }, () => h('span', { class: 'av sm lock' }, ic('lock')))), `${unmet === GAME.romance.length ? 'You haven\'t met anyone yet.' : unmet + ' more people to meet.'} Tokyo is big.`) : null,
    betweenThem(met),
    h('div', { class: 'sec' }, ic('people'), 'Allies'), allies.length ? h('div', { class: 'allies' }, allies.map((a) => h('div', { class: 'ally' }, av(a, 'sm'), h('span', { class: 'nm' }, nameOf(a)), seg5(S.rap[a], 3, '', 'var(--c-ally)')))) : h('p', { class: 'muted small' }, 'No allies yet. Help people and they remember.'),
    h('p', { class: 'legend' }, `Bond moves only from your choices: each option shows what it is worth, a scene seen through together adds a little, a kept plan more, a broken one costs. Bond decides what can happen; she still answers as herself. Friction shows when something between you is sore; Make it right lowers it.${S.set.numbers ? '' : ' Turn on Numbers in the menu to see levels as bars.'}`));
}
const SLOTW = { M: 'Morning', A: 'Afternoon', E: 'Evening', N: 'Night' };
const calChip = (d) => h('span', { class: 'cal', 'aria-label': E.fmtDate(d) }, h('span', { class: 'm' }, E.fmtDate(d).split(' ')[0]), h('span', { class: 'd' }, E.fmtDate(d).split(' ')[1]));
function readRoomSheet() { const rr = E.readRoom(S); sheet('Read the room', 'eye', h('p', { class: 'muted small' }, 'What you can tell from how she\'s standing. No numbers, just signs.'), ...(rr.length ? rr.map((r) => { const id = idByFirst(r.name); return h('div', { class: 'card person', style: `--c:${id ? colorOf(id) : 'var(--muted)'}` }, h('div', { class: 'id' }, id ? face(id, moodOf(id), 'md') : null, h('b', {}, r.name)), h('ul', { class: 'list' }, r.lines.map((l) => h('li', {}, ic('eye'), h('span', {}, l))))); }) : [h('p', { class: 'muted' }, 'Nobody here to read.')])); }
function storySheet() { const items = S.log.filter((e) => e.prose || e.kind === 'status').slice(-storyLimit); /* r2.0.11: scene wraps (who moved, purse, standing) live in the Log */ const box = h('div', { class: 'storyall' }); let day = 0; for (const e of items) { if (e.d && e.d !== day) { day = e.d; box.append(h('h4', {}, `Day ${day}, ${E.fmtDate(day)}`)); } box.append(entryEl(e, S.log.indexOf(e))); } if (S.meta.logGap) box.prepend(h('p', { class: 'muted small' }, 'Earlier pages are in your cloud save; open this game where cloud saves work to see them.')); if (S.meta.logCut) box.append(h('p', { class: 'muted small' }, `${S.meta.logCut} later pages could not be read from the cloud (an interrupted save). Open this game on the device that made it to get them back.`)); sheet('The story so far', 'book', S.log.filter((e) => e.prose).length > storyLimit ? h('button', { class: 'linkish', onclick: () => { storyLimit += 200; storySheet(); } }, 'Show earlier') : null, box); }
function rewindSheet() { const pts = E.undoPoints(S); sheet('Rewind', 'rewind', h('p', { class: 'muted small' }, 'Go back to an earlier choice. Characters won\'t remember what you undo.'), ...pts.reverse().map((i) => { const e = S.log[i]; return h('button', { class: 'opt', style: 'animation:none', onclick: () => { closeSheet(true); restoreTo(i); } }, h('span', { class: 'ic' }, ic(phaseIcon(e.min))), h('span', { class: 'body' }, h('span', { class: 'tag', style: 'color:var(--muted)' }, `Day ${e.d}, ${E.hhmm(e.min)}`), h('span', {}, (e.prose || '').replace(/\{\w+\}\s*/g, '').slice(0, 90) + '…'))); })); }
function saveSummary() {
  const met = GAME.romance.filter((id) => S.rel[id].met).length; const snaps = E.undoPoints(S).length; const pages = S.log.filter((e) => e.prose).length;
  const row = (icon, k, v) => [ic(icon), h('span', {}, k), h('span', { class: 'v' }, v)];
  return h('div', { class: 'card' }, h('div', { class: 'save-list' },
    ...row('cal', 'Time and place', `Day ${S.clock.day}, ${E.hhmm(S.clock.min)}`), ...row('heart', 'People met', `${met} of ${GAME.romance.length}`), ...row('people', 'Allies and rapport', String(GAME.allies.filter((a) => S.rap[a] > 0).length)),
    ...row('yen', 'Money and standing', yen(S.yash.purse)), ...row('quest', 'Threads, clues, plans', `${Object.keys(S.quests).length} / ${S.clues.length} / ${S.plans.length}`), ...row('chat', 'Messages', String(S.msgs.length)),
    ...row('star', 'Memories', String(S.mem.length)), ...row('book', 'Story pages', String(pages)), ...row('rewind', 'Rewind points', String(snaps)), ...row('spark', 'Settings', `Burn: ${S.set.burn} · Voice: ${S.set.voice === '3p' ? 'He' : 'You'}`),
    ...row(IO.cloudOK() ? 'cloud' : 'save', IO.cloudOK() ? 'Saved to your account and this device' : 'Saved on this device only', `#${S.meta.saveNo}`)),
    h('p', { class: 'legend', style: 'margin:.6rem 0 0' }, 'The game saves after every choice, with every story page in full. People only remember what they saw or were told.'));
}
function recBox() { /* r2.3.4 (F7): the replay recorder's switch and export, beside the debug trail */
  const R = REC.rec && S && REC.rec.slot === S.slot && REC.rec.seed === S.seed ? REC.rec : null; const n = R ? R.steps.filter((x) => x.a).length : 0, m = R ? R.steps.filter((x) => x.m).length : 0;
  const doExport = async () => { if (!R) return toast('Nothing recorded for this game yet.'); const txt = JSON.stringify(R); const name = 'heat-index-recording-slot' + R.slot + '-day' + S.clock.day + '.json'; const r = await IO.download(name, txt); if (r.ok) return toast('Recording saved.'); try { await navigator.clipboard.writeText(txt); toast('Recording copied. Paste it into a file and send it.'); } catch (e) { const ta = h('textarea', { rows: '4', 'aria-label': 'Recording' }); ta.value = txt; box.append(ta); toast('Copy the text in the box.'); } };
  const box = h('div', { class: 'choicebox' }, h('h3', { style: 'font-size:.9rem' }, 'Replay recorder'), h('p', { class: 'muted small' }, 'Records this game from now on (the start, every choice and every reply) on this device, so a run can be replayed as a test without using Claude. Turn it on before you play, export it when you are done.'),
    h('div', { class: 'seg', role: 'group', 'aria-label': 'Replay recorder' }, h('button', { 'aria-pressed': REC.on ? 'true' : 'false', onclick: () => { if (!REC.on) REC.setOn(true); moreSheet(); } }, 'On'), h('button', { 'aria-pressed': REC.on ? 'false' : 'true', onclick: () => { if (REC.on) REC.setOn(false); moreSheet(); } }, 'Off')),
    R ? h('p', { class: 'small' }, `Recorded: ${n} actions, ${m} replies, since ${R.at.slice(0, 10)}.` + (REC.why ? ` Stopped: ${REC.why}.` : '')) : null, R ? h('button', { class: 'wide', onclick: doExport }, ic('save'), 'Export recording') : null); return box; }
function setOpt(key, v) { return REC.act('set', [key, v], () => { S.set[key] = v; persist(); drawBar(); vidSync(); cgSync(); if ($('.sheet')) moreSheet(); }); }
function setPace(v) { return REC.act('pace', [v], () => { if (S.pace !== v) { S.pace = v; S.week = null; persist(); } }); }
function holdScene(on) { return REC.act('held', [on], () => { S.scene.held = !!on; }); }
function moreSheet() {
  const row = (label, hint, opts, isOn, pick) => h('div', { class: 'setrow' }, h('div', { class: 'sl' }, h('b', {}, label), hint ? h('span', {}, hint) : null), h('div', { class: 'seg sseg', role: 'group', 'aria-label': label, style: '--n:' + opts.length }, opts.map(([v, t]) => h('button', { 'aria-pressed': isOn(v) ? 'true' : 'false', onclick: () => pick(v) }, t)))); /* r2.7.0 (owner: the settings looked poor): one row per setting, a plain hint, equal buttons */
  const seg = (label, key, opts, hint) => row(label, hint, opts, (v) => S.set[key] === v, (v) => setOpt(key, v));
  const grp = (icon, title, ...rows) => h('div', { class: 'setgrp' }, h('div', { class: 'sec' }, ic(icon), title), h('div', { class: 'setcard' }, ...rows.filter(Boolean)));
  const lastScene = [...S.log].reverse().find((x) => x.kind === 'scene'); const canHeat = lastScene && lastScene.heat >= 2 && S.flow === 'menu';
  const act = (icon, label, fn) => h('button', { onclick: fn }, ic(icon), label);
  sheet('Menu', 'menu',
    h('div', { class: 'grid3' }, act('rewind', 'Rewind', rewindSheet), act('hold', 'Linger here', () => { holdScene(true); closeSheet(); toast('This moment is held.'); }), act('play', 'Move on', () => { holdScene(false); closeSheet(); toast('Moving on.'); }), canHeat ? act('heat', 'Heat Pass', () => { closeSheet(true); REC.act('runTurn', ['heatpass', { choice: 'heat pass' }], () => runTurn('heatpass', { choice: 'heat pass' })); }) : null, act('book', 'Full story', storySheet), act('shield', 'Pause', pauseCard)),
    grp('book', 'Story',
      seg('Burn', 'burn', [['Slow', 'Slow'], ['Standard', 'Standard'], ['Hot', 'Hot']], 'How quickly romance warms up.'),
      seg('Narration', 'voice', [['2p', 'You'], ['3p', 'He']], 'Yash as "you" or as "he".'),
      row('Pace', 'Play every day, or plan a week and skip ahead.', [['day', 'Daily'], ['week', 'Weekly']], (v) => S.pace === v, (v) => { setPace(v); moreSheet(); }),
      seg('Writer', 'writer', [['light', 'Fast'], ['balanced', 'Standard'], ['best', 'Best']], 'Best writes richer scenes but takes longer.')),
    grp('eye', 'Screen',
      seg('Text size', 'text', [['S', 'Small'], ['M', 'Medium'], ['L', 'Large']]),
      seg('Option values', 'deltas', [[true, 'Show'], [false, 'Hide']], 'What each choice adds, under it.'),
      seg('Relationships', 'numbers', [[false, 'Words'], [true, 'Numbers']], 'How People shows each bond.'),
      seg('Motion', 'motion', [[true, 'On'], [false, 'Off']], 'Moving backgrounds and effects.'),
      seg('Intimate close-ups', 'cg', [[true, 'On'], [false, 'Off']], 'Pictures during intimate moments.')),
    grp('sound', 'Sound', h('p', { class: 'muted small sethint' }, 'The iPhone silent switch can mute sound.'),
      row('Music', 'Soft music that follows the scene. This device only.', [[true, 'On'], [false, 'Off']], (v) => MUS.on === v, (v) => { MUS.set(v); moreSheet(); }),
      row('Ambience', 'Rain, trains, café noise.', [[true, 'On'], [false, 'Off']], (v) => SND.live === v, (v) => { if (SND.live !== v) toggleSound(); moreSheet(); }),
      row('Her voice', 'Sounds in intimate scenes. This device only.', [[true, 'On'], [false, 'Off']], (v) => VO.on === v, (v) => { VO.set(v); moreSheet(); })),
    grp('spark', 'Preview',
      seg('Ready-made texts', 'packs', [['off', 'Off'], ['on', 'On']], 'Some everyday texts come from a written pack (saves Claude use).')),
    h('details', { class: 'credits' }, h('summary', {}, 'Music credits'), h('p', { class: 'muted small' }, 'All tracks are public domain (CC0), from OpenGameArt.org. Thank you to:'), h('ul', { class: 'list small' }, (GAME.musicCredits || []).map(([who, what]) => h('li', {}, h('b', {}, who), ' — ' + what)))),
    h('div', { class: 'sec' }, ic('save'), 'What your save holds'), saveSummary(),
    h('div', { class: 'sec' }, ic('search'), 'Usage'), h('ul', { class: 'list' }, E.audit(S).map((a) => h('li', {}, ic('spark'), h('span', { class: 'small' }, a)))),
    h('div', { class: 'choicebox' }, h('h3', { style: 'font-size:.9rem' }, 'Debug trail (for a review)'), h('p', { class: 'muted small' }, 'Keeps the last 10 writer requests and replies on this device only. Export it when a reviewer asks; turning it off deletes it.'), h('div', { class: 'seg', role: 'group', 'aria-label': 'Debug trail' }, h('button', { 'aria-pressed': IO.trailOn ? 'true' : 'false', onclick: () => { IO.setTrail(true); moreSheet(); } }, 'On'), h('button', { 'aria-pressed': IO.trailOn ? 'false' : 'true', onclick: () => { IO.setTrail(false); moreSheet(); } }, 'Off')), IO.trailOn ? h('button', { class: 'wide', onclick: async () => { const t = IO.trailGet(); if (!t.length) return toast('Nothing recorded yet.'); const r = await IO.download('heat-index-trail-day' + S.clock.day + '.json', JSON.stringify({ format: 'HEATINDEX-TRAIL', game: GAME.id, build: APPV, at: new Date().toISOString(), entries: t }, null, 1)); toast(r.ok ? 'Trail exported.' : 'Could not export the trail.'); } }, ic('save'), 'Export trail (' + IO.trailGet().length + ')') : null), /* r2.2.6 (Codex C-03/B-01) */
    recBox(),
    h('div', { class: 'row wrap mfoot' }, h('button', { onclick: deviceSheet, style: 'flex:1 1 40%' }, ic('search'), 'Device check'), h('button', { onclick: backupSheet, style: 'flex:1 1 40%' }, ic('save'), 'Backups'), h('button', { style: 'flex:1 1 100%', onclick: () => { closeSheet(true); persist(); title(); } }, ic('quit'), 'Save and quit')));
}
function backupSheet() {
  const out = h('textarea', { rows: '4', id: 'bk', placeholder: 'Paste a backup here to restore it.', 'aria-label': 'Backup text' });
  const doExport = async () => { const slots = {}; for (const k of [1, 2, 3]) { const s = (S && S.slot === k) ? S : await IO.loadSlot(k).catch(() => null); if (s) slots[k] = s; } const txt = JSON.stringify(IO.backupObj(slots)); const r = await IO.download(`heat-index-backup-${new Date().toISOString().slice(0, 10)}.json`, txt); if (r.ok) toast('Backup saved.'); else { try { await navigator.clipboard.writeText(txt); toast('Backup copied to the clipboard. Paste it somewhere safe.'); } catch (e) { out.value = txt; toast('Copy the text in the box and keep it somewhere safe.'); } } };
  const doImport = async (txt, sure) => { let obj; try { obj = JSON.parse(txt); } catch (e) { return toast('That isn\'t a backup file.'); } const err = E.validateBackup(obj); if (err) return toast(err); if (!sure) return confirmCard(`This replaces ${Object.keys(obj.slots).map((k) => 'slot ' + k + ' (Day ' + ((obj.slots[k].clock || {}).day || '?') + ' in the backup)').join(', ')} on this device and in the cloud. The games now in those slots will be overwritten.`, () => doImport(txt, true)); /* A-22 */ const staged = []; for (const [k, s] of Object.entries(obj.slots)) { let g; try { g = E.load(JSON.parse(JSON.stringify(s))); g.slot = +k; E.snapshot(g); E.statusLine(g); } catch (e) { return toast('This backup can\'t be read (slot ' + k + ' is damaged). Nothing was changed.'); } staged.push([+k, g]); } /* r2.1.7 (ST-7): every slot is read in full before anything is overwritten */
    newEpoch(); wmUndo = []; S = null; /* r2.1.7 (ST-5): the open game is closed; everything after a restore reads from storage */ for (const [k, g] of staged) { const hh = await IO.readHead(k).catch(() => null); g.meta.saveNo = hh ? hh.saveNo : 0; IO.markDirty(k, 0); const dv = IO.deviceSave(g); if (!dv.ok) toast('Slot ' + k + ' could not be stored on this device.'); if (IO.cloudOK()) await IO.cloudSave(g, true).catch(() => {}); } toast('Backup restored.'); closeSheet(true); title(); };
  const file = h('input', { type: 'file', id: 'bkfile', accept: 'application/json,.json', onchange: async (e) => { const f = e.target.files[0]; if (f) doImport(await f.text()); } });
  sheet('Backups', 'save', h('p', { class: 'small muted' }, 'A backup holds all three slots with the full story.'), h('button', { class: 'primary', onclick: doExport }, ic('save'), 'Make a backup'), h('div', { class: 'sec' }, ic('rewind'), 'Restore'), h('label', { for: 'bkfile', class: 'small' }, 'From a file'), file, out, h('button', { onclick: () => doImport(out.value) }, 'Restore from pasted text'));
}
function pauseCard() { VO.stop(); /* r2.3.18: a pause silences her voice at once */ card('Paused', 'The story will wait. If something real is weighing on you rather than the story, it\'s okay to step away, and talking to someone you trust can help. If you\'re in danger or crisis, please contact local emergency services or a crisis line.', [['Back to the story', () => { closeCard(); showFlow(); }], ['Title screen', () => { closeCard(); title(); }]], 'hold'); }

/* ==================== r1.2 additions ==================== */
let chatBusy = null, openId = null, phoneTab = 'chats', journalTab = 'threads', calSel = null;
const ptCache = {};
function ptURL(id, mood, bare) { const k = id + '|' + (mood || 'neutral') + (bare ? '|b' : ''); if (!(k in ptCache)) { const svg = ART.portrait(id, mood || 'neutral', { bare }); ptCache[k] = svg ? 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) : ''; } return ptCache[k]; }
function face(id, mood, cls) { const ph = iconURL(id, mood); if (ph) return h('img', { class: 'face fphoto' + (cls ? ' ' + cls : ''), src: ph, alt: '', style: `--c:${colorOf(id)}` }); if (!ART.has(id)) return av(id, cls); return h('img', { class: 'face' + (cls ? ' ' + cls : ''), src: ptURL(id, mood), alt: '', style: `--c:${colorOf(id)}` }); }
function moodOf(id) { const r = S && S.rel[id]; if (!r) return 'smile'; if (r.status === 'closed' || r.X >= 3) return 'annoyed'; if (r.D >= 3) return 'flustered'; if (r.T >= 2 || r.D >= 2) return 'smile'; return 'neutral'; }
const placeByName = (nm) => Object.keys(GAME.places).find((k) => GAME.places[k].name === nm) || null;
const monthOf = (d) => E.dateOf(d).getUTCMonth() + 1;
const OUTDOOR = { has: (c) => !!(GAME.places[c] || {}).outdoor }; /* r2.9.1: outdoor is a place fact (data) */
const G_PROP = (typeof GAME !== 'undefined' && GAME.props) || {};
const wxNow = (day, min) => { const w = E.weatherOf(S, day); return w === 'rain' && !E.rainNow(S, day, min) ? 'cloud' : w; }; /* r2.2.3: showers come and go within a rainy day */
function placeHTML(code, min, day) { // the place's photo with the hour's light and the day's weather; drawn art where no photo exists
  const wx = wxNow(day, min); const b = E.bgFor(S, code, min, day);
  if (!b) return ART.place(code, min, day, wx, monthOf(day));
  const w = wx === 'rain' && !OUTDOOR.has(code) ? 'rain-in' : wx; /* r2.0.9: rain falls only where there is sky */
  return `<div class="photo${b.tint ? ' tint-' + b.tint : ''} wx-${w}"><div class="drawnbg">${ART.place(code, min, day, wx, monthOf(day))}</div><img data-pic="${b.src}" alt="" decoding="async"><i class="rainfx"></i></div>`; } /* r2.2.6: the drawn place shows until the photo has arrived (the loader binds data-pic) */
function artEl(code, min, day) { const d = h('div', { class: 'art' }); d.innerHTML = placeHTML(code, min, day); return d; }
const WXI = { rain: 'rain', cloud: 'cloud', clear: 'sun' }, WXW = { rain: 'Showers', cloud: 'Cloudy', clear: 'Clear' };
function dayIndexOf(mm, dd) { const base = Date.UTC(2026, 3, 1); let t = Date.UTC(2026, mm - 1, dd); if (t < base) t = Date.UTC(2027, mm - 1, dd); return Math.round((t - base) / 864e5) + 1; }
function dayInfo(day) { /* r2.9: the calendar view only draws E.agenda (one source for every view) */
  const look = { public: ['star', 'var(--honey)'], event: ['star', 'var(--honey)'], plan: ['cal', null], birthday: ['cake', null], money: ['yen', 'var(--good)'], holiday: ['spark', 'var(--t2)'], class: ['book', 'var(--muted)'], closure: ['door', 'var(--t2)'], family: ['phone', 'var(--c-fam)'] };
  return E.agenda(S, day).map((it) => { const [icon, col] = look[it.kind] || ['cal', 'var(--text)']; const t = it.kind === 'plan' || it.kind === 'event' ? E.agendaLine(it) : it.title; return [icon, t, col || (it.who && it.who[0] ? colorOf(it.who[0]) : 'var(--text)')]; }); }
/* ---------- day cards ---------- */
function dayArt(kind, day, place) { /* r2.2.2: the day cards' own stills. The arc's title card on its first morning; else the dorm stills, which are spring photos (April and May), and only when he wakes or ends the day at the Residence */
  const arc = kind === 'morning' ? GAME.cal.arcs.find((a) => a.from === day && uaURL('arc-' + a.id.toLowerCase())) : null; if (arc) return { k: 'arc-' + arc.id.toLowerCase(), arc };
  const mo = E.dateOf(day).getUTCMonth() + 1; return mo >= 4 && mo <= 5 && /^PL-RES-/.test(place || 'PL-RES-304') && uaURL('day-' + kind) ? { k: 'day-' + kind } : null; }
function dayCardClear() { document.querySelectorAll('.dayov').forEach((x) => x.remove()); } /* r2.2.3 (Codex WP-01/03/04): the full-screen day card has its own class, so the Journal's day cards never become overlays, and a story card clears it */
function dayCardShow(kind) { /* r2.2.2: the VN reader never shows the log's day cards, so a new day and the end of a day get a short card of their own; tap to dismiss */
  if (!S) return; const day = S.clock.day; const da = dayArt(kind, day, S.scene.place); if (!da) return; dayCardClear();
  const wx = E.weatherOf(S, day); const line = kind === 'night' ? S.chronicle.filter((c) => c.d === day).map((c) => c.line).join(' ') : ''; const info = kind === 'morning' && !da.arc ? dayInfo(day).slice(0, 3) : [];
  const txt = da.arc ? [h('div', { class: 'k' }, 'Arc ' + da.arc.id), h('div', { class: 'n' }, da.arc.name), h('div', { class: 's' }, `${E.fmtDate(day)} · Day ${day}`)]
    : kind === 'morning' ? [h('div', { class: 'k' }, `Day ${day}`), h('div', { class: 'n' }, 'Good morning.'), h('div', { class: 's' }, `${E.fmtDate(day)} · ${WXW[wx] || ''}`)]
    : [h('div', { class: 'k' }, `End of Day ${day}`), h('div', { class: 'n' }, E.fmtDate(day)), line ? h('p', { class: 'dl' }, line) : null];
  const c = h('div', { class: 'dayov ' + kind + (da.arc ? ' arc' : ''), 'aria-hidden': 'true', onclick: () => c.remove() }, rimg(da.k, 'dcimg', null), h('div', { class: 'dctext' }, ...txt, info.length ? h('ul', { class: 'mlist' }, info.map(([i, t, col]) => h('li', { style: `--c:${col}` }, ic(i), t))) : null));
  document.body.append(c); setTimeout(() => c.remove(), da.arc ? 4200 : 3400); }
function morningCard(day) {
  const wx = E.weatherOf(S, day); const info = dayInfo(day); const pl = S.scene.place && day === S.clock.day ? S.scene.place : 'PL-RES-304'; const da = dayArt('morning', day, pl);
  const art = da ? h('div', { class: 'art dayart' + (da.arc ? ' arcart' : '') }, rimg(da.k, 'dimg', () => { const a = artEl(pl, 450, day); a.className = 'art dfb'; return a; }), da.arc ? h('div', { class: 'arcband' }, h('span', { class: 'k' }, 'Arc ' + da.arc.id), h('b', {}, da.arc.name)) : null) : artEl(pl, 450, day);
  return h('div', { class: 'morning' }, art,
    h('div', { class: 'mbody' }, h('div', { class: 'mdate' }, h('span', { class: 'big' }, String(E.dateOf(day).getUTCDate())), h('span', {}, h('b', {}, 'Good morning. ' + E.fmtDate(day)), h('div', { class: 'muted small' }, `Day ${day}`)), h('div', { class: 'wx' }, ic(WXI[wx]), WXW[wx])),
      info.length ? h('ul', { class: 'mlist' }, info.map(([i, t, c]) => h('li', { style: `--c:${c}` }, ic(i), t))) : h('p', { class: 'muted small' }, 'Nothing on. The day is yours.')));
}
function diaryCard(day) {
  const ch = S.chronicle.filter((c) => c.d === day).map((c) => c.line); const seen = GAME.romance.filter((id) => S.rel[id].met && S.rel[id].lastSeen === day);
  const da = dayArt('night', day, S.scene.place); return h('div', { class: 'diary' + (da ? ' withart' : '') }, da ? h('div', { class: 'dart' }, rimg(da.k, 'dimg')) : null, h('div', { class: 'dhead' }, ic('moon'), h('span', {}, `End of Day ${day}`), h('span', { class: 'muted small' }, E.fmtDate(day))),
    h('p', { class: 'dline' }, ch.length ? ch.join(' ') : 'A day that will make sense later.'),
    h('div', { class: 'dfoot' }, seen.length ? h('span', { class: 'row' }, seen.map((id) => face(id, 'smile', 'xs')), h('span', { class: 'muted small' }, 'today')) : h('span'), h('span', { class: 'muted small' }, 'Purse ' + yen(S.yash.purse))));
}
/* ---------- phone: messenger + Pulse ---------- */
function msgsFor(id) { const th = (S.chats || {})[id] || { m: [] }; const legacy = S.msgs.filter((x) => x.from === id).map((x) => ({ d: x.d, min: x.min || 0, f: id, t: x.text, legacy: 1 })); return [...legacy, ...th.m].sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min)); }
function chatUnread() { let n = 0; for (const [id, th] of Object.entries(S.chats || {})) { if (th.ping) n++; n += th.m.filter((x) => x.unread).length; } return n; }
function threadIds() { const cs = E.chatContacts(S); const extra = [...new Set(S.msgs.map((m) => m.from))].filter((f) => f !== 'yash' && GAME.chars[f] && !cs.some((c) => c.id === f)).map((id) => ({ id, ok: false, ro: true })); return [...cs, ...extra]; }
function lastLine(id) { const m = msgsFor(id); const x = m[m.length - 1]; return x ? (x.f === 'yash' ? 'You: ' : x.who ? x.who + ': ' : '') + x.t : ''; }
function phoneSheet() { markRead(); drawTabs(); if (openId) return threadView(openId); phoneHome(); }
function phoneHome() {
  openId = null; const seg = h('div', { class: 'seg tabseg' }, [['chats', 'Chats'], ['pulse', 'Pulse']].map(([k, t]) => h('button', { 'aria-pressed': phoneTab === k ? 'true' : 'false', onclick: () => { phoneTab = k; phoneHome(); } }, t)));
  if (phoneTab === 'pulse') return sheet('Phone', 'phone', seg, pulseFeed());
  const rows = threadIds().map(({ id, ok, ro }) => { const th = (S.chats || {})[id] || { m: [] }; const un = (th.ping ? 1 : 0) + th.m.filter((x) => x.unread).length; const st = GAME.romance.includes(id) ? E.chatStatus(S, id) : null; const ll = lastLine(id);
    const sub = chatBusy === id ? h('span', { class: 'typing' }, 'typing…') : th.ping ? h('span', { class: 'new' }, 'New message') : !ok && !ro ? h('span', { class: 'muted' }, 'No number yet') : th.wait ? h('span', { class: 'muted' }, st && st.state !== 'free' ? `Seen. ${st.state === 'asleep' ? 'Asleep' : 'Busy'}: ${st.desc}` : 'Seen') : h('span', { class: 'muted' }, ll || (st ? st.desc : 'Say hello'));
    return h('button', { class: 'thread-row', onclick: () => { threadView(id); } }, face(id, moodOf(id), 'md'), h('span', { class: 'tr-body' }, h('b', {}, (U.chatName && U.chatName[id]) || nameOf(id)), sub), un ? h('span', { class: 'badge in' }, String(un)) : null); });
  const plans = S.plans.length ? h('div', { class: 'card' }, h('div', { class: 'sec', style: 'margin:0 0 .4rem' }, ic('cal'), 'Plans'), ...S.plans.map((p) => h('div', { class: 'plan' }, calChip(p.day), h('span', { class: 'body' }, h('b', {}, p.what), h('div', { class: 'muted small' }, SLOTW[p.slot] || p.slot)), p.notice ? h('span', { class: 'muted small' }, 'cancelled') : h('button', { class: 'x', onclick: () => { E.act(S, { type: 'cancel', id: p.id }); { const m = E.post(S, 'yash', `Sorry, I can't make it: ${p.what}. Can we move it?`); if (m) m.shown = true; } persist(); phoneHome(); } /* r2.9: one cancel path (logged) */ }, 'Send notice')))) : null;
  sheet('Phone', 'phone', seg, h('div', { class: 'threads' }, rows), plans);
  for (const { id, ok } of threadIds()) { const th = (S.chats || {})[id]; if (!ok || !th) continue; if (th.ping || (th.wait && E.chatStatus(S, id).state === 'free' && !th.retry)) { /* answers arrive when you open the chat */ } }
}
const FAMC = { Mummy: '#e8a0bf', Papa: '#8fb8de', Dadi: '#e7c873', Diya: '#9fd4a3' };
function famColor(who) { return who ? FAMC[who] || null : null; }
function threadName(id) { return (U.chatName && U.chatName[id]) || nameOf(id) || id; }
function privacyLine(id) { const fam = id === GAME.chat.family; const seen = (S.knows['thread:' + id] || []).filter((x) => GAME.chars[x]).map((x) => GAME.chars[x].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]);
  return h('div', { class: 'privline' }, ic('lock'), fam ? 'Only you and the family see this chat.' : `Only you and ${nameOf(id).split(' ')[0]} see this chat.`, seen.length ? ` You showed it to ${seen.join(', ')}.` : ''); }
function bubble(x, id, first, last) { if (x.f === 'sys') return h('div', { class: 'sysline' }, x.t); const me = x.f === 'yash'; const col = famColor(x.who) || colorOf(x.f === 'vermas' ? 'vermas' : id);
  return h('div', { class: 'bub' + (me ? ' me' : '') + (first ? '' : ' cont') + (last ? '' : ' mid'), style: me ? null : `--c:${col}` }, x.who && first ? h('span', { class: 'bwho', style: `color:${col}` }, iconURL(String(x.who).toLowerCase()) ? h('img', { class: 'bface', src: iconURL(String(x.who).toLowerCase()), alt: '' }) : null, x.who) : null, x.t, last ? h('span', { class: 'bsp', 'aria-hidden': 'true' }) : null, last ? h('span', { class: 'bt' }, E.hhmm(x.min).replace(' a.m.', 'a').replace(' p.m.', 'p')) : null); }
function threadView(id) {
  { const bn = $('.banner'); if (bn) bn.remove(); } openId = id; const th = E.chatThread(S, id); const ok = E.hasContact(S, id); const ro = !ok && !GAME.romance.includes(id) && id !== GAME.chat.family && !GAME.chat.allies.includes(id);
  th.m.forEach((x) => { delete x.unread; }); drawTabs();
  const st = GAME.romance.includes(id) ? E.chatStatus(S, id) : null; const fam = id === GAME.chat.family;
  if (fam) th.m.forEach((x) => { if (x.f === GAME.chat.family && !x.who) { const m = /^\W{0,3}(Mummy|Papa|Dadi|Diya)\W{0,3}\s*[:\-–—]\s*/.exec(x.t || ''); if (m) { x.who = m[1]; x.t = x.t.slice(m[0].length); } } }); /* r2.0.12: older family texts kept the name inside the text */
  const body = h('div', { class: 'chatbody', id: 'chatbody' }); let lastD = null;
  body.append(privacyLine(id)); const all = msgsFor(id); const key = (x) => x ? (x.f === 'sys' ? 'sys' : x.f + '|' + (x.who || '')) : null; const at = (x) => x.d * 1440 + (x.min || 0);
  all.forEach((x, i) => { if (x.d !== lastD) { lastD = x.d; body.append(h('div', { class: 'ts' }, E.fmtDate(x.d))); } const p = all[i - 1], n = all[i + 1]; const first = !p || p.d !== x.d || key(p) !== key(x) || at(x) - at(p) > 5; const last = !n || n.d !== x.d || key(n) !== key(x) || at(n) - at(x) > 5; body.append(bubble(x, id, first, last)); });
  if (th.wait && chatBusy !== id) body.append(h('div', { class: 'seen' }, st && st.state !== 'free' ? `Delivered. ${st.state === 'asleep' ? 'She\'s probably asleep.' : st.state === 'quiet' ? 'She signed off for now.' : 'She\'s ' + st.desc + '.'} She'll answer later.` : 'Seen'));
  if (chatBusy === id) body.append(h('div', { class: 'bub typingb', style: `--c:${colorOf(id)}` }, h('span', { class: 'dots' }, h('i'), h('i'), h('i'))));
  if (th.retry && chatBusy !== id) body.append(h('button', { class: 'x', style: 'align-self:center', onclick: () => { th.retry = null; chatReply(id, th.ping ? 'open' : 'reply'); } }, ic('rewind'), 'Retry'));
  const ta = h('textarea', { rows: '1', class: 'chatin', placeholder: fam ? 'Message the family' : 'Message', 'aria-label': 'Your message', onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(id, ta.value); } } });
  const foot = ro ? h('div', { class: 'chatfoot muted small' }, 'Read only.') : !ok ? h('div', { class: 'chatfoot muted small' }, ic('lock'), ' You don\'t have her number yet. That happens in person.') :
    h('div', { class: 'chatfoot' }, !fam && E.planWhy(S, id, S.clock.day + 1, 'E', '') !== 'not someone to plan with' ? h('button', { class: 'x planbtn', onclick: () => planSheet(id, false) }, ic('cal'), 'Make a plan') : null, (th.quick || []).length && !th.wait && chatBusy !== id ? h('div', { class: 'quick' }, th.quick.map((q) => h('button', { class: 'qr', onclick: () => sendChat(id, q) }, q))) : null, h('div', { class: 'row' }, ta, h('button', { class: 'primary sendb', 'aria-label': 'Send', onclick: () => sendChat(id, ta.value), disabled: chatBusy || busy ? true : null }, ic('send'))));
  const head = h('div', { class: 'chathead' }, h('button', { class: 'ghost back', 'aria-label': 'Back to chats', onclick: () => phoneHome() }, ic('chev')), face(id, th.mood || moodOf(id), 'md'), h('div', { class: 'ch-n' }, h('b', {}, (U.chatName && U.chatName[id]) || (GAME.chars[id] || {}).name || id), h('span', { class: 'muted small' }, chatBusy === id ? 'typing…' : st ? (st.state === 'free' ? 'Online' : st.state === 'busy' ? 'Busy right now' : st.desc) : fam /* r2.2.3: her timetable is hers; the header shows only what a phone would */ ? 'Mummy, Papa, Dadi, Diya' : '')));
  closeSheet(true); const s = h('div', { class: 'sheet chat', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Chat', onclick: (e) => { if (e.target === s) closeSheet(); } }, h('div', { class: 'sheet-in chatwrap', style: `--c:${colorOf(id)}` }, head, body, foot)); document.body.append(s);
  requestAnimationFrame(() => { body.scrollTop = body.scrollHeight; });
  if (ok && chatBusy == null && !busy && !th.retry) { if (th.ping) { if (E.packOpen(S, id)) { persist(); return threadView(id); } return chatReply(id, 'open'); } if (th.wait && E.chatStatus(S, id).state === 'free' && !(th.ended && S.clock.day * 1440 + S.clock.min - th.ended < 90)) return chatReply(id, 'reply'); }
}
function sendChat(id, text) { return REC.act('chat', [id, text], () => sendChat_(id, text)); }
function sendChat_(id, text) {
  if (chatBusy || busy) return toast('One moment: a reply is being written.');
  const r = E.chatSend(S, id, text); if (r.kind === 'empty') return; if (r.kind === 'pause') return pauseCard(); if (r.kind === 'ooc') { toast(r.line); return; } if (r.kind === 'here') { toast(r.status.desc); return; }
  if (E.packReply(S, id, text)) { persist(); return threadView(id); } /* r2.1.5: a ready reply gets her ready answer, no call */
  persist(); threadView(id); if (r.kind === 'reply') chatReply(id, 'reply');
}
function chatReply(id, kind, note) { return note ? chatReply_(id, kind, note) : REC.act('chatReply', [id, kind], () => chatReply_(id, kind)); }
async function chatReply_(id, kind, note) {
  if ((chatBusy && !note) || busy) return; chatBusy = id; const T = ticket(); if (openId === id && $('.sheet.chat')) threadView(id);
  const bp = E.chatPrompt(S, id, kind, note); let res; let th = E.chatThread(S, id);
  if (bp.over) { chatBusy = null; th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: 'This reply can\'t be written: everything she has asked you to respect no longer fits in one request.' }); if (openId === id && $('.sheet.chat')) threadView(id); return persist(); } /* r2.2.1 (N-10) */
  try { res = await write(bp.prompt, { tier: 'quick', kind: 'chat', cut: cutOf('chat:' + id) }); } /* r2.0.16 (owner D-1): texts on quick */
  catch (e) { if (!live(T)) return; chatBusy = null; const c = e && e.code; if (!/^(not_granted|sampling_disabled|not_declared|capability_disabled|capability_removed|invalid_request)$/.test(c || '')) E.countReal(S, 'chat', bp.tokens, E.tok((e && e.text) || ''), 'error', 'quick'); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: c === 'refused' ? 'Claude declined to write this reply. Try saying it another way.' : c === 'rate_limited' ? 'Claude needs a break. Your messages are saved.' : 'The reply didn\'t come through.' }); th.retry = kind; if (c === 'refused') S.usage.refused++; if (openId === id && $('.sheet.chat')) threadView(id); return persist(); }
  if (!live(T)) return; /* r2.3.4 (F6): a reply to a game that is no longer open changes nothing */
  E.countReal(S, 'chat', bp.tokens, E.tok(res.text), 'ok', 'quick', res); E.countUse(S, 'chat', bp.tokens, E.tok(res.text), note);
  const P = E.parseChat(res.text, id === GAME.chat.family);
  let r;
  try { const staged = E.stageTurn(S, P, 'chat', { who: id }); r = staged.result; if (E.commitTurn(S, staged)) th = E.chatThread(S, id); }
  catch (err) { r = { ok: false, fails: ['ENGINE could not apply this reply'] }; }
  IO.trailNote({ outcome: r.ok ? 'kept' : 'rejected', fails: r.fails || [], notes: r.notes || [] }); if (!r.ok) { chatBusy = null; if (S.meta.real) S.meta.real.failed++; /* r2.2.6 (Codex H-02): a rejected text draft is counted as failed */ if (!note) return chatReply(id, kind, `NOTE FROM THE ENGINE: your previous draft broke these rules: ${FAILTXT(r.fails)}. Rewrite the messages so they keep every rule.`); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: 'No reply came through this time.' }); th.retry = kind; if (openId === id && $('.sheet.chat')) threadView(id); return persist(); }
  chatBusy = null; th.retry = null;
  for (const u of r.unkept || []) th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: 'Not kept: ' + E.unkeptText(u) + '.' }); /* r2.3.4 (M1 A5): a plan by text that the game refused is said in the thread */
  for (const n of r.notes) { const m = /^(\S+) ([TDRX])([▲▼])/.exec(n); if (!m) continue; const good = m[2] === 'X' ? m[3] === '▼' : m[3] === '▲'; th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: good ? `${m[1]} will remember that.` : 'That landed wrong.' }); }
  if (r.end) th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: `${nameOf(id)} has gone quiet for now.` });
  if (openId === id && $('.sheet.chat')) threadView(id); else { const fresh = th.m.filter((x) => x.f !== 'yash' && x.f !== 'sys').slice(-P.bubbles.length); fresh.forEach((x) => { if (x.f !== 'yash' && x.f !== 'sys') x.unread = 1; }); const lst = fresh[fresh.length - 1]; banner(id, lst && lst.who, lst && lst.t); }
  drawTabs(); persist();
}
function banner(id, who, text) { const old = $('.banner'); if (old) old.remove(); const b = h('button', { class: 'banner', style: `--c:${famColor(who) || colorOf(id)}`, onclick: afterRead(() => { b.remove(); threadView(id); }) }, face(id, moodOf(id), 'xs'), rimg('ic-envelope', 'env'), h('span', { class: 'bn-b' }, h('b', {}, who ? `${who} · ${threadName(id)}` : threadName(id) || 'Message'), h('span', { class: 'muted small bn-t' }, text ? ' ' + text.slice(0, 70) : ' sent you a message')), ic('chev', 'flip')); document.body.append(b); setTimeout(() => b.remove(), 6500);
  const pb = $('.vn .vdock [data-tab=phone]'); if (pb && motionOn()) { pb.classList.remove('buzz'); void pb.offsetWidth; pb.classList.add('buzz'); } } /* r2.0.10: the phone in the VN dock buzzes */
function pulseFeed() {
  const authors = Object.keys(GAME.pulse).filter((id) => (S.rel[id] ? S.rel[id].met : E.hasContact(S, id) || E.seenOnPage(S, id)));
  const posts = []; for (let d = S.clock.day; d >= Math.max(1, S.clock.day - 4); d--) for (const id of authors) { if (E.rr(S, 'pp|' + id + '|' + d) > 0.62) continue; const arr = GAME.pulse[id]; posts.push({ id, d, min: 480 + Math.floor(E.rr(S, 'pt|' + id + d) * 780), t: arr[Math.floor(E.rr(S, 'pi|' + id + '|' + d) * arr.length)], likes: 3 + Math.floor(E.rr(S, 'pl|' + id + d) * 60) }); }
  posts.sort((a, b) => b.d * 1440 + b.min - (a.d * 1440 + a.min)); const vis = posts.length ? posts : authors.slice(0, 2).map((id) => ({ id, d: S.clock.day, min: 480, t: GAME.pulse[id][0], likes: 12 }));
  if (!vis.length) return h('p', { class: 'muted small' }, 'Nobody you know has posted yet. Meet people.');
  return h('div', { class: 'pulse' }, vis.slice(0, 18).map((p) => { let liked = false; const lk = h('button', { class: 'like', 'aria-label': 'Like', onclick: () => { liked = !liked; lk.classList.toggle('on', liked); lk.lastChild.textContent = String(p.likes + (liked ? 1 : 0)); } }, ic('heart'), h('span', {}, String(p.likes)));
    return h('div', { class: 'post', style: `--c:${colorOf(p.id)}` }, h('div', { class: 'ph' }, face(p.id, 'smile', 'sm'), h('span', {}, h('b', {}, (U.chatName && U.chatName[p.id]) || (GAME.chars[p.id] || {}).name || p.id), h('span', { class: 'muted small' }, ` · ${p.d === S.clock.day ? 'today' : E.fmtDate(p.d)}`))), h('p', {}, p.t), lk); }));
}
/* ---------- journal: threads / calendar / map ---------- */
function chaptersEl() { /* r2.2.2: the story so far, one card per event played that has its own still */ const done = (S.eventsDone || []).map((id) => E.evById(id)).filter((ev) => ev && !S.flags['unseen-event:' + ev.id] && cgKey(ev.id)); if (!done.length) return null;
  return h('div', {}, h('div', { class: 'sec' }, ic('story'), 'Chapters'), h('div', { class: 'chapters' }, done.slice().reverse().map((ev) => h('figure', { class: 'chap' }, rimg(cgKey(ev.id), 'chimg', null), h('figcaption', {}, ev.title || '')))) ); }
function journalSheet() {
  const seg = h('div', { class: 'seg tabseg' }, [['threads', 'Threads'], ['cal', 'Calendar']].map(([k, t]) => h('button', { 'aria-pressed': journalTab === k ? 'true' : 'false', onclick: () => { journalTab = k; journalSheet(); } }, t)));
  if (journalTab === 'cal') return sheet('Journal', 'journal', seg, calendarView());
  const j = E.journal(S);
  const quests = j.quests.map((q) => { const own = (U.questOwner || {})[q.id], total = (GAME.quests[q.id] || []).length, at = S.quests[q.id] || 0; const col = own ? colorOf(own) : 'var(--honey)';
    return h('div', { class: 'card quest', style: `--c:${col}` }, own ? face(own, 'neutral', 'sm') : ic('quest'), h('div', { class: 'body' }, h('b', {}, (U.questTitles || {})[q.id] || 'A thread'), h('span', { class: 'small' }, q.line), h('span', { class: 'steps', role: 'img', 'aria-label': `step ${at} of ${total}` }, Array.from({ length: total }, (_, i) => h('i', { class: i < at ? 'on' : '' }))))); });
  const li = (icon, a) => h('ul', { class: 'list' }, a.map((x) => h('li', {}, ic(icon), h('span', {}, x))));
  sheet('Journal', 'journal', seg,
    h('div', { class: 'sec' }, ic('cal'), 'Plans'), S.plans.length ? h('div', { class: 'card' }, ...S.plans.map((p) => h('div', { class: 'plan' }, calChip(p.day), h('span', { class: 'body' }, h('b', {}, p.what), h('span', { class: 'muted small' }, `${p.at == null ? SLOTW[p.slot] || p.slot : E.hhmm(p.at)}${GAME.chars[p.who] ? ' · with ' + nameOf(p.who) : ''}${p.where && GAME.places[p.where] ? ' · ' + GAME.places[p.where].name : ''}`)), h('span', { class: 'pill good' }, 'confirmed'), h('button', { class: 'x', 'aria-label': 'Call off this plan', onclick: () => { E.act(S, { type: 'cancel', id: p.id }); persist(); toast('Called off, with notice. No hard feelings.'); journalSheet(); } }, 'Call off')))) : h('p', { class: 'muted small' }, 'No plans yet. Agree a meet-up in a scene, or use Make a plan in a scene or on a phone thread.'),
    (S.planLog || []).length ? h('ul', { class: 'list plog' }, S.planLog.slice(-6).reverse().map((p) => h('li', {}, ic(p.outcome === 'kept' ? 'check' : p.outcome === 'missed' ? 'warn' : 'chev'), h('span', {}, `${p.what}${GAME.chars[p.who] ? ' · ' + nameOf(p.who) : ''}`, h('span', { class: 'muted small' }, ` · ${E.fmtDate(p.day)}`)), h('span', { class: 'pill' + (p.outcome === 'kept' ? ' good' : p.outcome === 'missed' ? ' warn' : '') }, p.outcome)))) : null,
    chaptersEl(),
    h('div', { class: 'sec' }, ic('quest'), 'Threads'), ...(quests.length ? quests : [h('p', { class: 'muted small' }, 'No threads yet. They open as people let you in.')]),
    h('div', { class: 'sec' }, ic('search'), 'What you know'), j.clues.length ? li('search', j.clues) : h('p', { class: 'muted small' }, 'Nothing odd noticed yet. Read the back of the page.'),
    h('div', { class: 'sec' }, ic('book'), 'Your diary'), S.chronicle.length ? h('div', { class: 'diarylist' }, S.chronicle.slice(-7).reverse().map((c) => h('div', { class: 'dl1' }, h('span', { class: 'muted small' }, `Day ${c.d}, ${E.fmtDate(c.d)}`), h('p', {}, c.line)))) : h('p', { class: 'muted small' }, 'Your first diary page is written at the end of a day.'));
}
function calendarView() {
  const d0 = S.clock.day; const dt = E.dateOf(d0); const y = dt.getUTCFullYear(), mo = dt.getUTCMonth(); const start = d0 - (dt.getUTCDate() - 1); const n = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(); const lead = new Date(Date.UTC(y, mo, 1)).getUTCDay();
  const sel = calSel && calSel >= start && calSel < start + n ? calSel : d0;
  const grid = h('div', { class: 'cal-grid', role: 'grid' }, ['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((x) => h('span', { class: 'dow' }, x)), Array.from({ length: lead }, () => h('span')));
  for (let k = 0; k < n; k++) { const day = start + k; const info = dayInfo(day); const big = info.filter(([i]) => ['star', 'cake', 'cal'].includes(i));
    grid.append(h('button', { class: 'cd' + (day === d0 ? ' today' : '') + (day < d0 ? ' past' : '') + (day === sel ? ' sel' : ''), onclick: () => { calSel = day; journalSheet(); } }, h('span', { class: 'n' }, String(k + 1)), h('span', { class: 'dots2' }, big.slice(0, 3).map(([, , c]) => h('i', { style: `background:${c}` })), S.chronicle.some((c) => c.d === day) ? h('i', { class: 'dia' }) : null))); }
  const info = dayInfo(sel); const wx = sel <= d0 + 1 ? E.weatherOf(S, sel) : null; const ch = S.chronicle.filter((c) => c.d === sel);
  return h('div', {}, h('div', { class: 'cal-title' }, h('b', {}, ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][mo] + ' ' + y), h('span', { class: 'muted small' }, `Day ${d0}`)), grid,
    h('div', { class: 'card cal-detail' }, h('div', { class: 'row sp' }, h('b', {}, E.fmtDate(sel) + (sel === d0 ? ' (today)' : '')), wx ? h('span', { class: 'muted small row', style: 'gap:.3rem' }, ic(WXI[wx]), WXW[wx] + (sel > d0 ? ' (forecast)' : '')) : null),
      info.length ? h('ul', { class: 'mlist' }, info.map(([i, t, c]) => h('li', { style: `--c:${c}` }, ic(i), t))) : h('p', { class: 'muted small' }, 'Nothing planned.'), ch.length ? h('p', { class: 'dline' }, ch.map((c) => c.line).join(' ')) : null),
    h('p', { class: 'legend' }, 'Public dates, your plans, birthdays of people you know, allowance day. Only what Yash could know.'));
}
/* ---------- profiles & moments ---------- */
function scenesWith(id) { const out = []; S.log.forEach((e, i) => { if (!isOpener(e)) return; let j = i, has = false, heat = 0; const tag = '{' + id + '}'; for (; j < S.log.length; j++) { const x = S.log[j]; if (j > i && isOpener(x)) break; if (x.prose && x.prose.includes(tag)) has = true; if (x.heat > heat) heat = x.heat; } if (has) { const m = sceneMeta(i); const first = (S.log[i].prose || '').split('\n').find((p) => p.trim() && !/^\{/.test(p)) || ''; out.push({ i, end: j, d: e.d, min: e.min, place: m.place, line: first.replace(/\*/g, '').slice(0, 140), heat }); } }); return out; }
function profileSheet(id) {
  const c = GAME.chars[id], r = S.rel[id]; const mood = moodOf(id); const W = GAME.statWords; const moments = scenesWith(id); const know = S.mem.filter((m) => m.who.includes(id) && m.who.includes('yash')).slice(-10).reverse();
  const bd = c.born ? E.fmtDate(dayIndexOf(...c.born.split('-').map(Number))).replace(/^\w+ /, '') : null;
  const week = r.T >= 2 && GAME.life && GAME.life[id] ? E.lifeWeek(id) : null;
  const firstMet = E.firstMet(S, id); /* r2.2.1 (Codex N-08): the same date as Between you, never lastSeen */
  sheet(c.name, null, h('div', { class: 'prof', style: `--c:${colorOf(id)}` }, h('img', { class: 'pbig' + (photoURL(id, mood) ? ' fphoto' : ''), src: photoURL(id, mood) || ptURL(id, mood), alt: '' }),
      h('div', { class: 'pid' }, h('span', { class: 'muted small' }, `${E.ageOn(id, S.clock.day)}${bd ? ', birthday ' + bd : ''}${firstMet != null ? `. Known since Day ${firstMet}` : ''}`), r.status === 'closed' ? h('div', { class: 'chips' }, h('span', { class: 'pill warn' }, 'Closed for now')) : null), /* r2.2.1: trust and desire are in Between you, right below */
      h('div', { class: 'row wrap pact' }, E.hasContact(S, id) ? h('button', { class: 'primary', onclick: () => threadView(id) }, ic('chat'), 'Message') : h('span', { class: 'muted small' }, ic('lock'), ' No number yet'), r.met ? h('button', { onclick: () => notebookSheet(id), 'aria-label': 'Her notebook' }, ic('book'), 'Notebook') : null)), /* r2.2.1: the notebook one tap from the top */
    bondCard(id),
    h('div', { class: 'sec' }, ic('book'), 'Moments'), moments.length ? h('div', { class: 'moments' }, moments.slice().reverse().map((m) => h('button', { class: 'moment', onclick: () => momentSheet(id, m) }, h('span', { class: 'mh' }, h('b', {}, m.place || 'Somewhere'), m.heat >= 2 ? ic('heat') : null), h('span', { class: 'muted small' }, `Day ${m.d}, ${E.fmtDate(m.d)}`), h('span', { class: 'ml' }, m.line)))) : h('p', { class: 'muted small' }, 'Your scenes together will collect here.'),
    h('div', { class: 'sec' }, ic('search'), 'What you know about her'), know.length ? h('ul', { class: 'list' }, know.map((m) => h('li', {}, ic('spark'), h('span', {}, m.text)))) : h('p', { class: 'muted small' }, 'Not much yet. Listen.'),
    week ? h('div', { class: 'sec' }, ic('cal'), 'Her week, as far as you know') : null, week ? h('ul', { class: 'list' }, week.map(([k, v]) => h('li', {}, h('b', { style: 'min-width:5.5rem' }, k), h('span', { class: 'small' }, v)))) : null);
}
function bondCard(id) { /* r2.2: relationship progress in words, grounded in what happened; Numbers adds the bars; intimacy kept apart from closeness */
  const r = S.rel[id], W = GAME.statWords, col = colorOf(id); const sum = E.bondSummary(S, id); const nb = E.notebook(S, id); const rec = nb.growth.slice(-1)[0]; const circ = E.circumstances(S, id);
  const row = (k) => S.set.numbers ? h('div', { class: 'bstat num' }, h('span', { class: 'lab' }, U.stat[k]), seg5(r[k], 5, k === 'D' ? 'hot' : k === 'X' ? 'warn' : '', col), h('span', { class: 'word' }, `${W[k][r[k]]} (${r[k]})`)) : h('div', { class: 'bstat' }, h('span', { class: 'lab' }, U.stat[k]), h('span', { class: 'word plain' + (k === 'X' && r.X ? ' sore' : '') }, W[k][r[k]]));
  return h('div', {}, h('div', { class: 'sec' }, ic('heart'), 'Between you'), h('div', { class: 'card bond', style: `--c:${col}` }, sum ? h('p', { class: 'bsum' }, sum) : null,
    h('div', { class: 'bstats' }, ...['T', 'D', 'R', 'X'].map(row)),
    S.set.numbers ? h('div', { class: 'bstat tier num' }, h('span', { class: 'lab' }, 'Intimacy'), seg5(r.tier, 5, 'hot', col), h('span', { class: 'word' }, r.tier ? `tier ${r.tier} of 5` : 'nothing physical yet')) : null,
    S.set.numbers ? h('p', { class: 'legend' }, 'Intimacy is how far things have gone physically. It is kept apart from how close you are.') : null,
    circ.length ? h('ul', { class: 'list circ' }, circ.map(([i, t]) => h('li', {}, ic(i), h('span', {}, t)))) : null,
    rec ? h('p', { class: 'recent' }, h('b', {}, 'Recently: '), rec.text) : null,
    h('button', { class: 'nbbtn', onclick: () => notebookSheet(id) }, ic('book'), 'Her notebook', nb.open.length ? h('span', { class: 'pill' }, nb.open.length + ' open') : null))); }
function notebookSheet(id) { /* r2.2: only what Yash shares with her; resolved kept apart from open */
  const nb = E.notebook(S, id); const li = (a, icon, fn) => a.length ? h('ul', { class: 'list nb' }, a.map((m) => h('li', {}, ic(icon), h('span', {}, fn ? fn(m) : m.text), h('span', { class: 'muted small nbd' }, 'Day ' + m.d)))) : null;
  const sec = (icon, t, body, empty) => [h('div', { class: 'sec' }, ic(icon), t), body || h('p', { class: 'muted small' }, empty)];
  sheet(nameOf(id) + ': notebook', 'book', h('p', { class: 'muted small' }, 'What the two of you share. Only what you saw, heard or were told.'),
    ...sec('spark', 'Open promises', li(nb.open, 'spark'), 'Nothing open between you.'),
    ...sec('heart', 'Shared moments', li(nb.moments, 'heart'), 'Your moments together will collect here.'),
    ...sec('eye', 'What she has trusted you with', li(nb.concerns, 'eye'), 'She hasn\'t told you what worries her. Yet.'),
    ...sec('quest', 'Her own story', nb.quests.length || nb.growth.length ? h('div', {}, ...nb.quests.map((q) => h('div', { class: 'card quest', style: `--c:${colorOf(id)}` }, h('div', { class: 'body' }, h('b', {}, (U.questTitles || {})[q.id] || 'A thread'), h('span', { class: 'small' }, q.line), h('span', { class: 'steps', role: 'img', 'aria-label': `step ${q.at} of ${q.of}` }, Array.from({ length: q.of }, (_, i) => h('i', { class: i < q.at ? 'on' : '' })))))), li(nb.growth.slice().reverse(), 'up', (g) => g.text)) : null, 'Her life is moving too. You\'ll see it when she shows you.'),
    ...sec('check', 'Settled', li(nb.settled.slice().reverse(), 'check'), 'Nothing settled yet.'),
    h('button', { onclick: () => profileSheet(id) }, ic('chev'), 'Back to ' + nameOf(id))); }
function momentSheet(id, m) { const box = h('div', { class: 'storyall' }); for (let k = m.i; k < m.end; k++) box.append(entryEl(S.log[k], k)); sheet(m.place || 'Moment', 'book', h('p', { class: 'muted small' }, `Day ${m.d}, ${E.fmtDate(m.d)}`), box, h('button', { onclick: () => profileSheet(id) }, ic('chev'), 'Back to ' + nameOf(id))); }
/* ---------- visual-novel reading mode ---------- */
let vn = null;
function vnSplit(p) {
  if (p.length <= 300) return [p]; const m = /^\{(\w+)\}\s*/.exec(p); const pre = m ? m[0] : ''; const body = p.slice(pre.length);
  const sents = body.match(/[^.!?…]+[.!?…]+["”’)\]]*\s*|[^.!?…]+$/g) || [body]; const out = []; let cur = '';
  for (const x of sents) { if (cur && (cur + x).length > 240) { out.push(cur); cur = ''; } cur += x; } if (cur) out.push(cur);
  let open = false; return out.map((c) => { let t = c.trim(); if (open) t = '"' + t; const n = (t.match(/"/g) || []).length; open = n % 2 === 1; if (open) t += '"'; return pre + t; }); }
const XL = {}; /* r2.0.12: unnamed people on the page: 'x:<label>' → { label, ex } */
const isX = (id) => /^x:/.test(id || '');
const TXT_RE = /^\s*(>>|<<)\s*(\w+)\s*:\s*(.+)$/;
function vnParas(e) { /* r2.0.11–12: one script line = one page. Speech ({id} *action* "words"), npc with a label, a text on the phone (>> / <<), Yash's thought (~), narration. Moods come from the writer's tags. */
  const out = []; const seen = {}; let cb = false; const md = e.md || []; let li = -1, from = 0;
  for (const p of String(e.prose || '').split(/\n+/)) { if (!p.trim()) continue; for (; from < out.length; from++) out[from].li = li; li++;
    if (/^\s*~/.test(p)) { const t = p.replace(/^\s*~\s*/, ''); out.push({ mood: 'think', beat: false, id: 'yash', th: true, raw: t.replace(/\*/g, ''), html: inline(esc(t)) }); continue; }
    const tm = TXT_RE.exec(p); if (tm) { const who = tm[2].toLowerCase(); const kin = (GAME.kin || {})[who]; const tid = kin ? GAME.chat.family : who; if (kin || GAME.chars[who]) { out.push({ id: null, txt: { dir: tm[1] === '>>' ? 'in' : 'out', who, tid, name: kin ? kin.name : nameOf(who) }, raw: tm[3], html: inline(esc(tm[3].replace(/^["“]|["”]$/g, ''))) }); continue; } }
    const m = /^\{(\w+)\}\s*/.exec(p); const id0 = m && m[1]; let mood = '';
    if (id0 && ((GAME.sprites && GAME.sprites[id0] && E.artOK(id0)) || id0 === 'npc')) { seen[id0] = (seen[id0] || 0) + 1; const hit = md.find((x) => x[0] === id0 && x[2] === seen[id0]); mood = hit ? hit[1] : (E.guessMood(p.slice(m[0].length)) || (E.hasSprites(id0) ? FMAP[moodOf(id0)] : '') || 'neutral');
      if (!E.hasSprites(id0) && (mood === 'want' || mood === 'afterglow')) mood = 'neutral'; } /* side cast, Yash and strangers never show a charged face */
    const beat = !!mood && E.hasSprites(id0) && !cb && hitClose(mood); if (beat) cb = true;
    let id = m ? id0 : (e.kind === 'interlude' ? ((/INTERLUDE\s*[—-]\s*(\w+)/.exec(e.prose) || [])[1] ? idByFirst((/INTERLUDE\s*[—-]\s*(\w+)/.exec(e.prose))[1]) : null) : null);
    let body = m ? p.slice(m[0].length).replace(/\{\w+(?::\w*)?\}\s*/g, '') : '';
    if (id0 === 'npc') { const lb = /^([^"“*|]{1,40}?)\s*\|\s*/.exec(body); const label = lb ? lb[1].trim().replace(/^(an?|the)\s+/i, (x) => x.toLowerCase() === 'the ' ? '' : x).replace(/^./, (c) => c.toUpperCase()) : 'Someone'; if (lb) body = body.slice(lb[0].length);
      id = 'x:' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-'); XL[id] = { label, ex: E.extraFor(label) }; }
    const speech = !!m && (isX(id) || !!(GAME.chars[id0] || (GAME.kin || {})[id0])) && !(U.family || []).includes(id0); /* family on a call speak by name too */
    if (!speech) { const raw = p.replace(/^\{\w+\}\s*/, '').replace(/\*/g, ''); vnSplit(p).forEach((q, j) => out.push({ mood, beat: beat && j === 0, id, raw, html: fmtProse(q) })); continue; }
    let act = ''; const a = /^\*([^*\n]{1,240})\*\s*/.exec(body); if (a && body.slice(a[0].length).trim()) { act = a[1]; body = body.slice(a[0].length); }
    else { const lead = /^([a-z][^"“*]{0,60}?)[,:]?\s+(["“].*)$/.exec(body); if (lead) { act = lead[1].trim(); body = lead[2]; } } /* "whispers "…"" without asterisks is an action too */
    const one = /^["“]([^"“”]*)["”]$/.exec(body.trim()); if (one) body = one[1]; /* a single quoted line shows without quote marks, VN style */
    const raw = E.unmark(((act ? act + ' ' : '') + body).replace(/\*/g, '')); const pre = m[0];
    const quiet = !!(S && E.quietLine(S, raw, id0)), wh = /\b(whisper\w*|murmur\w*|under (her|his) breath|barely audible|breath(es)? (the words|it))\b/i.test(act); /* r2.3.16 */
    vnSplit(pre + body).forEach((q, j) => out.push({ mood, beat: beat && j === 0, id, raw, quiet, wh, ex: !quiet && /!["”]?\s*$/.test(q), act: j === 0 ? act : '', html: voiceAuto(quoteSpans(inline(esc(q.slice(pre.length)))), quiet) })); }
  for (; from < out.length; from++) out[from].li = li; if (e.pl) for (const q of out) { let c = null; for (const [at, code] of e.pl) if (q.li >= at) c = code; q.place = c; } /* r2.2.3: the place in force on this page */ if (e.ic) for (const q of out) if (q.li >= e.ic[0]) q.ic = e.ic; /* r2.2.9: the cutaway holds from its beat to the end of the turn */
  for (const page of out) {
    page.place = page.place || e.loc;
    page.min = e.tm?.findLast(([line]) => line <= page.li)?.[1] ?? e.min;
    page.day = e.d;
  }
  return out; }
function vnRoot() { let r = $('.vn'); if (r) return r; r = h('div', { class: 'vn', role: 'dialog', 'aria-label': 'Story' }); document.body.append(r); return r; }
function vnPlay(e, atEnd) { if (!e || !e.prose) return; vst.fxPara = -1; /* r2.0.11: a new turn's first page gets its cue even if the last turn's cue was on the same page number */ vn = { paras: vnParas(e), i: atEnd ? 1e9 : 0, auto: vn && vn.auto, e }; vn.i = Math.min(vn.i, vn.paras.length - 1); vnDraw(); }
function vnClose() { VO.stop(); const r = $('.vn'); if (r) { const pop = r.querySelector('.vpop'); if (pop) popClose(pop); r.remove(); } if (vn && vn.t) clearTimeout(vn.t); vn = null; vst.key = null; AMB.stop(); }
/* r2.0.8: story-flavoured waiting lines, built from the place, the hour, the weather and who is here (no model call) */
const WAIT = { cafe: ['Cups clink behind the counter…', 'Steam curls off the milk jug…', 'Someone laughs two tables over…'], train: ['The carriage sways between stations…', 'The doors chime, and close again…'], room: ['The radiator ticks…', 'Somewhere down the corridor, a door closes…', 'The kettle starts to think about it…'], restaurant: ['Oil hisses on the grill…', 'A server calls an order to the back…'], arcade: ['A machine somewhere plays its victory jingle…'], campus: ['A bike bell rings on the path…', 'Pages turn somewhere nearby…'] };
function waitLines() { if (!S) return ['Writing the scene…']; const L = []; const here = S.scene.here.filter((x) => x !== 'yash' && GAME.chars[x] && !GAME.chars[x].knownAs && GAME.chars[x].role !== 'minor');
  for (const x of here.slice(0, 3)) L.push(`${nameOf(x)} is choosing her words…`);
  L.push(...(WAIT[ART.motifOf(S.scene.place)] || WAIT.campus)); if (wxNow(S.clock.day, S.clock.min) === 'rain') L.push('Rain taps against the glass…'); const m = S.clock.min % 1440; if (m >= 1260 || m < 300) L.push('The city hums outside, late and quiet…');
  return L; }
function waitEl() { const L = waitLines(); let i = 0; const t = h('span', { class: 'wline' }, L[0]); const iv = setInterval(() => { if (!t.isConnected) { clearInterval(iv); return; } i = (i + 1) % L.length; t.textContent = L[i]; t.classList.remove('wl'); void t.offsetWidth; t.classList.add('wl'); }, 3200); return t; }
function vnWriting(react) { const r = vnRoot(); const box = r.querySelector('.vbox'); const pl = GAME.places[S.scene.place]; const card = h('div', { class: 'vwait' }, h('div', { class: 'whead' }, h('span', { class: 'ink', 'aria-hidden': 'true' }), h('div', {}, h('div', { class: 'wtitle' }, 'Writing the next moment'), h('div', { class: 'wsub' }, [pl ? pl.name : '', E.hhmm(S.clock.min)].filter(Boolean).join(' · ')))), lastPick ? h('div', { class: 'wpick' }, h('span', { class: 'wpk' }, 'You'), h('span', { class: 'wpt' }, lastPick)) : null, waitEl(), h('button', { class: 'x wstop', onclick: (ev) => { ev.stopPropagation(); stopTurn(); } }, ic('hold'), 'Stop'));
  card.querySelector('.ink').innerHTML = '<svg viewBox="0 0 120 40"><path d="M4 30 C 20 6, 34 6, 46 22 S 74 38, 86 16 S 110 8, 116 20"/></svg>';
  if (react && react.length) { card.classList.add('quiet'); card.prepend(h('div', { class: 'vreact' }, ...E.scriptLines(E.stripMoods(react.join('\n')).prose).map((l) => l.kind === 'speech' ? h('p', { class: 'rs', style: `--c:${colorOf(l.who)}` }, h('b', {}, nameOf(l.who) + ' '), l.words || l.action) : h('p', { class: l.kind === 'thought' ? 'rt' : 'rn' }, l.kind === 'thought' ? l.words : l.action)))); } /* r2.0.16: the instant reaction plays while the next turn is written */
  if (box) { box.innerHTML = ''; box.className = 'vbox writing'; delete box.dataset.mood; delete box.dataset.h; box.style.removeProperty('--c'); box.append(card); box.scrollTop = box.scrollHeight; /* r2.4.2: a clean box: the last line's face space, mood and box glow do not carry over (the scene's glow on the stage stays; only a Stop clears it) */ r.querySelectorAll('.vchoices').forEach((x) => x.remove()); r.classList.remove('choosing'); } else { vn = { paras: [], i: 0 }; vnDraw(); const b = r.querySelector('.vbox'); if (b) { b.innerHTML = ''; b.className = 'vbox writing'; b.append(card); } } }
/* r2.0.8: the VN stage persists between taps so she can walk up, lean in, step back and leave */
/* r2.0.8–r2.0.10: the VN stage persists between taps. Two figure slots (speaker in front, the last other speaker behind), mood cues, a living ambient layer, the shop cat, and a place card on a new scene. */
const vst = { key: null, slots: null, fxPara: -1 };
const SHOTRANK = { gone: 0, full: 1, mid: 2, close: 3 };
function mkSlot() { const img = h('img', { class: 'vactor', alt: '' }); const mv = h('div', { class: 'vmood' }, img); const bob = h('div', { class: 'vbob' }, mv); const fx = h('div', { class: 'vfx', 'aria-hidden': 'true' }); const el = h('div', { class: 'vfig s-gone' }, bob, fx); return { el, img, bob, mv, fx, id: null, shot: null, src: null, mood: null, par: 0, walk: 0 }; }
function vnPop(id, mood, text) { const c = E.closeAny(S, id, mood); if (!c) return; const ov = h('div', { class: 'vpop', role: 'dialog', 'aria-label': nameOf(id), onclick: (ev) => { if (ev.target === ov) popClose(ov); } }, h('div', { class: 'vpcard', style: `--c:${colorOf(id)}` }, h('div', { class: 'vpimg' }, h('img', { src: c.src, alt: nameOf(id) + ', ' + c.mood }), h('button', { class: 'vpx', 'aria-label': 'Close', onclick: () => popClose(ov) }, ic('x'))), h('div', { class: 'vpbody' }, h('div', { class: 'vphead' }, h('b', {}, nameOf(id)), h('span', {}, c.mood)), text ? h('p', {}, text.length > 160 ? text.slice(0, 157) + '…' : text) : null))); const root = vnRoot(); root.append(ov); syncInert(); const x = ov.querySelector('.vpx'); if (x) x.focus({ preventScroll: true }); }
function popClose(ov) { ov.remove(); syncInert(); }
function syncInert() { /* r2.2.3 (Codex PC-04-stack): one place decides what is reachable: the top card, else the open sheet, else the popup, else everything */ const kids = [...document.body.children]; const root = $('.vn'); const top = $('.cardov') || $('.sheet:not(.out)'); const pop = !top && root && root.querySelector('.vpop');
  for (const el of kids) el.inert = top ? el !== top : pop ? el !== root : false; if (root) for (const el of root.children) el.inert = !!pop && el !== pop; } /* r2.2.1d (Codex PC-04) */
function vnFace(id, mood) { const col = colorOf(id); const xe = isX(id) && XL[id] && XL[id].ex && GAME.sprites[XL[id].ex]; if (xe && (xe.face || []).includes(1)) { const im = h('img', { alt: '' }); PIC.set(im, `${GAME.artDir}${XL[id].ex}-f1.webp`, 0, [], ptURL(id, 'neutral')); return h('div', { class: 'vface', style: `--c:${col}` }, im); } if (id && !isX(id) && E.artOK(id)) { const f = E.faceFor(S, id, E.faceMood(S, id, mood)); /* r2.3.11b: the face square matches the pose on stage */ if (f) { const im = h('img', { alt: '' }); let pm = 'neutral'; for (let k = vn.i - 1; k >= 0; k--) { const q = vn.paras[k]; if (q && q.id === id) { pm = q.mood || E.guessMood(q.raw) || 'neutral'; break; } } PIC.set(im, f.src, 0, [pm, 'neutral'].map((m) => (E.faceFor(S, id, m) || {}).src).filter(Boolean), ptURL(id, f.mood || 'neutral')); /* r2.2.6: while a new expression downloads, her last one stays (each stand-in recomputed through the mood gates now), never a blank */ return h('button', { class: 'vface', style: `--c:${col}`, 'aria-label': `See ${nameOf(id)}'s expression`, onclick: (ev) => { ev.stopPropagation(); vnPop(id, mood, (vn.paras[vn.i] || {}).raw); } }, im); } }
  const nm = id === 'yash' ? 'Y' : (nameOf(id) || '?')[0]; return h('div', { class: 'vface mono', style: `--c:${col}` }, nm); }
const FXSET = ['surprised', 'flustered', 'upset', 'shy', 'think', 'excited', 'laugh', 'tender', 'happy'];
function vnFx(stage, slot, mood) {
  slot.fx.querySelectorAll('.mp').forEach((e) => { if (!motionOn()) return e.remove(); e.classList.add('out'); setTimeout(() => e.remove(), 400); }); stage.classList.remove('bloom');
  if (!motionOn() || !FXSET.includes(mood)) return;
  const add = (html, x, y, w) => { const d = h('div', { class: 'mp pop', style: `left:${x}%;top:${y}%;width:${w}%` }); d.innerHTML = html; slot.fx.append(d); };
  const spark = (c, dl) => `<svg viewBox="0 0 20 20" class="spark" style="animation-delay:${dl}s"><path d="M10 0 12 8 20 10 12 12 10 20 8 12 0 10 8 8z" fill="${c}"/></svg>`;
  const beat = (cls) => { stage.classList.remove(cls); void stage.offsetWidth; stage.classList.add(cls); };
  const lines = (kind) => { const L = stage.querySelector('.vlines'); let p = ''; const cx = 195, cy = 200; for (let i = 0; i < 64; i++) { const a = (i / 64) * 6.283 + ((i * 37) % 7) * 0.01; const r0 = (kind === 'focus' ? 215 : 150) + ((i * 53) % 70); p += `<path d="M${(cx + Math.cos(a) * r0).toFixed(1)},${(cy + Math.sin(a) * r0).toFixed(1)}L${(cx + Math.cos(a) * 560).toFixed(1)},${(cy + Math.sin(a) * 560).toFixed(1)}" stroke-width="${1 + (i % 3)}"/>`; } L.innerHTML = p; L.classList.remove('go', 'pulse'); void L.getBoundingClientRect(); L.classList.add(kind === 'focus' ? 'pulse' : 'go'); };
  /* r2.3.10 (owner): the drawn cues sit on the sprite; the rendered stickers floated beside the head and are gone */
  if (mood === 'happy' || mood === 'laugh') { add(spark('#fff6c8', 0), 66, 3, 6); add(spark('#ffd6e7', 0.35), 29, 6, 4); if (mood === 'laugh') add(spark('#fff', 0.7), 70, 10, 3); }
  if (mood === 'surprised') { add('<svg viewBox="0 0 30 60"><path d="M10 2h10l-2 38h-6z" fill="#fff" stroke="#111" stroke-width="2"/><circle cx="15" cy="51" r="5" fill="#fff" stroke="#111" stroke-width="2"/></svg>', 64, 0, 5); lines('speed'); beat('punch'); const f = stage.querySelector('.vflash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  if (mood === 'flustered') { add('<svg viewBox="0 0 120 30"><g stroke="#ff6b8a" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M8 22l8-14M18 22l8-14M28 22l8-14M84 22l8-14M94 22l8-14M104 22l8-14"/></g></svg>', 37, 8.6, 26); add('<svg viewBox="0 0 40 40" class="puff"><circle cx="20" cy="20" r="12" fill="#fff" opacity=".85"/></svg>', 61, 2, 5); add('<svg viewBox="0 0 40 40" class="puff" style="animation-delay:.5s"><circle cx="20" cy="20" r="10" fill="#fff" opacity=".8"/></svg>', 36, 2, 4); }
  if (mood === 'upset') { add('<svg viewBox="0 0 40 40" class="vein"><g stroke="#ff3b3b" stroke-width="5" fill="none" stroke-linecap="round"><path d="M6 14c6 0 8-2 8-8M26 6c0 6 2 8 8 8M34 26c-6 0-8 2-8 8M14 34c0-6-2-8-8-8"/></g></svg>', 59, 1.5, 6); beat('shake'); }
  if (mood === 'shy') add('<svg viewBox="0 0 20 30" class="drop"><path d="M10 2C6 10 3 15 3 20a7 7 0 0 0 14 0c0-5-3-10-7-18z" fill="#bfe6ff" stroke="#3a6a8a" stroke-width="1.5"/></svg>', 61, 3, 3.5);
  if (mood === 'think') add('<div class="tdots"><i></i><i></i><i></i></div>', 62, 0, 14);
  if (mood === 'excited') { lines('focus'); add(spark('#ffe58a', 0), 68, 2, 5); add(spark('#ffe58a', 0.4), 28, 4, 5); }
  if (mood === 'tender') stage.classList.add('bloom'); }
function vnCard(at, move, page) { const ev = S.scene.event && !move ? E.evById(S.scene.event) : null; const cg = ev ? cgKey(ev.id) : ''; if (!motionOn() && !cg) return; const p = GAME.places[at || S.scene.place] || {}; if (cg) dayCardClear(); const day = page?.day ?? S.clock.day, min = page?.min ?? S.clock.min; const wx = wxNow(day, min); const m = min % 1440; const old = $('.vcard'); if (old) old.remove();
  if (cg) { const c = h('div', { class: 'vcard cg', 'aria-hidden': 'true', onclick: (e) => { e.stopPropagation(); c.remove(); } }, rimg(cg, 'cgimg'), h('i', { class: 'lb t' }), h('i', { class: 'lb b' }), h('div', { class: 'cgtitle' }, h('div', { class: 'k' }, `Day ${day} · ${E.fmtDate(day)}`), h('div', { class: 'n' }, ev.title || ''), h('div', { class: 's' }, [p.name || '', E.hhmm(min)].filter(Boolean).join(' · ')), h('div', { class: 'bar' }))); vnRoot().append(c); setTimeout(() => c.remove(), 2900); return; } /* r2.2.2: a story event opens on its own card (a still, so it shows with Motion off too); a tap dismisses it */
  const c = h('div', { class: 'vcard', 'aria-hidden': 'true' }, h('div', { class: 'ink' }), h('i', { class: 'lb t' }), h('i', { class: 'lb b' }), uaURL('v-wipe') ? loopVideo('wipe', 'cvid') : null, h('div', { class: 'ptitle' }, h('div', { class: 'k' }, `Day ${day} · ${E.fmtDate(day)}`), h('div', { class: 'n' }, p.name || ''), h('div', { class: 's' }, [E.hhmm(min), m >= 1140 || m < 300 ? (wx === 'rain' ? 'rain' : 'night') : wx].join(' · ')), h('div', { class: 'bar' })));
  vnRoot().append(c); setTimeout(() => c.remove(), 1700); }
/* living places: one small canvas, a few soft particles chosen by place, hour, weather and season; pauses when hidden; off under Reduce Motion */
const STEAMY = new Set(['PL-TAM-CAFE', 'PL-TAM-KITCHEN', 'PL-TORA', 'PL-EATERY', 'PL-SENTO', 'PL-RES-KITCH', 'PL-NISHI', 'PL-COOP']);
const NEON = new Set(['PL-TAM-BAR', 'PL-KARAOKE', 'PL-PEARL', 'PL-KONBINI', 'PL-NISHI']);
function ambKinds(code, min, day) { const m = min % 1440, night = m >= 1140 || m < 300, wx = wxNow(day, min), out = OUTDOOR.has(code), mo = monthOf(day), k = [];
  if (STEAMY.has(code) && !(code === 'PL-TORA' && day >= 84) && E.placeOpen(code, day, min)) k.push('steam');
  if (!out && !night && wx !== 'rain') k.push('dust'); if (!out && wx === 'rain') k.push('glass'); if (out && wx === 'rain') k.push('rain');
  if (night && wx !== 'rain' && code !== 'PL-SENTO') k.push('bokeh');
  if (out && wx !== 'rain' && !night && ((mo === 4 && day <= 14) || (mo === 3 && day >= 355))) k.push('petals');
  if (out && mo === 11 && ['PL-GATE', 'PL-HILL', 'PL-KORAKUEN', 'PL-YANAKA', 'PL-FEST'].includes(code)) k.push('ginkgo');
  if (out && night && (mo === 6 || mo === 7) && wx !== 'rain' && ['PL-KORAKUEN', 'PL-HILL', 'PL-YANAKA'].includes(code)) k.push('flies');
  return k.slice(0, 3); }
const AMB = { raf: 0, cv: null, parts: [], key: '',
  set(cv, kinds) { const key = kinds.join(','); this.cv = cv; if (!cv || !cv.getContext || !cv.getContext('2d')) return; const r = cv.getBoundingClientRect(); const dpr = Math.min(window.devicePixelRatio || 1, 1.5); const W = Math.max(1, Math.round((r.width || 390) * dpr)), H = Math.max(1, Math.round((r.height || 520) * dpr)); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; this.key = ''; }
    if (key === this.key && this.raf) return; this.key = key; this.parts = []; const R = (a, b) => a + Math.random() * (b - a); const P = this.parts;
    for (const t of kinds) { const n = { dust: 34, steam: 16, glass: 38, rain: 60, bokeh: 22, petals: 26, ginkgo: 20, flies: 18 }[t] || 0;
      for (let i = 0; i < n; i++) P.push({ t, x: R(0, W), y: R(0, H), r: t === 'glass' ? R(1.2, 3.6) * dpr : t === 'bokeh' ? R(8, 26) * dpr : t === 'petals' || t === 'ginkgo' ? R(4, 7) * dpr : R(0.8, 2.2) * dpr, vx: R(-0.15, 0.15), vy: R(-0.1, 0.1), a: R(0, 6.28), life: Math.random(), stick: R(0, 400), c: Math.random() < 0.5 ? '255,190,120' : '140,170,255', rot: R(0, 6), vr: R(-0.05, 0.05), dpr }); }
    if (!this.raf && kinds.length) this.loop(); if (!kinds.length) this.stop(); },
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.parts = []; this.key = ''; if (this.cv && this.cv.getContext) { const g = this.cv.getContext('2d'); if (g) g.clearRect(0, 0, this.cv.width, this.cv.height); } },
  loop() { const step = () => { const cv = this.cv; if (!cv || !cv.isConnected || !motionOn()) { this.stop(); return; } this.raf = requestAnimationFrame(step); if (document.hidden) return; const g = cv.getContext('2d'); if (!g) { this.stop(); return; } const W = cv.width, H = cv.height; const t = (this.t = (this.t || 0) + 1); g.clearRect(0, 0, W, H);
    for (const q of this.parts) { const d = q.dpr;
      if (q.t === 'dust') { q.x += q.vx * d + Math.sin((t + q.a * 50) / 90) * 0.12 * d; q.y += q.vy * d; if (q.y < 0) q.y = H * 0.7; if (q.y > H * 0.7) q.y = 0; if (q.x < 0) q.x = W; if (q.x > W) q.x = 0; g.fillStyle = `rgba(255,236,200,${0.3 + 0.3 * Math.sin(t / 40 + q.a)})`; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }
      else if (q.t === 'steam') { q.life += 0.004; if (q.life > 1) { q.life = 0; q.x = W * (0.55 + Math.random() * 0.3); } const y = H * 0.72 - q.life * H * 0.32, x = q.x + Math.sin(q.life * 6 + q.a) * 22 * d * q.life, rr = (10 + q.life * 46) * d; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(255,255,255,${0.14 * (1 - q.life)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
      else if (q.t === 'bokeh') { q.x += 0.05 * d; if (q.x > W + 30 * d) q.x = -30 * d; if (q.y > H * 0.6) q.y = Math.random() * H * 0.6; const al = 0.1 + 0.08 * Math.sin(t / 60 + q.a); const gr = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r); gr.addColorStop(0, `rgba(${q.c},${al})`); gr.addColorStop(0.7, `rgba(${q.c},${al * 0.6})`); gr.addColorStop(1, `rgba(${q.c},0)`); g.fillStyle = gr; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); }
      else if (q.t === 'glass') { if (q.stick > 0) q.stick -= 1; else { q.vy = Math.min((q.vy > 0 ? q.vy : 0) + 0.02 * q.r / 4, 3 * d); q.y += q.vy; if (q.vy > 0.5) { g.strokeStyle = 'rgba(200,220,255,.09)'; g.lineWidth = q.r * 0.6; g.beginPath(); g.moveTo(q.x, q.y - 30 * d); g.lineTo(q.x, q.y); g.stroke(); } } if (q.y > H + 10) { q.y = -10; q.x = Math.random() * W; q.vy = 0; q.stick = Math.random() * 500; } g.fillStyle = 'rgba(210,225,255,.13)'; g.beginPath(); g.ellipse(q.x, q.y, q.r * 0.8, q.r, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.arc(q.x - q.r * 0.3, q.y - q.r * 0.35, q.r * 0.25, 0, 7); g.fill(); }
      else if (q.t === 'rain') { q.y += 14 * d; q.x -= 2 * d; if (q.y > H) { q.y = -20 * d; q.x = Math.random() * W * 1.1; } g.strokeStyle = 'rgba(215,228,255,.22)'; g.lineWidth = d; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + 2 * d, q.y - 14 * d); g.stroke(); }
      else if (q.t === 'petals' || q.t === 'ginkgo') { q.x += (0.6 + q.vx) * d + Math.sin(t / 50 + q.a) * 0.6 * d; q.y += (0.8 + q.vy * 3) * d; q.rot += q.vr; if (q.y > H + 10 || q.x > W + 10) { q.y = -10; q.x = Math.random() * W * 0.8; } g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.scale(1, 0.55 + 0.45 * Math.sin(t / 30 + q.a)); g.fillStyle = q.t === 'petals' ? 'rgba(255,196,214,.8)' : 'rgba(240,196,60,.85)'; g.beginPath(); g.ellipse(0, 0, q.r, q.r * 0.6, 0, 0, 7); g.fill(); g.restore(); }
      else if (q.t === 'flies') { q.x += Math.sin(t / 70 + q.a) * 0.4 * d; q.y += Math.cos(t / 90 + q.a) * 0.3 * d; const al = Math.max(0, Math.sin(t / 45 + q.a)); const gr = g.createRadialGradient(q.x, q.y, 0, q.x, q.y, 6 * d); gr.addColorStop(0, `rgba(210,255,140,${0.8 * al})`); gr.addColorStop(1, 'rgba(210,255,140,0)'); g.fillStyle = gr; g.beginPath(); g.arc(q.x, q.y, 6 * d, 0, 7); g.fill(); } } }; this.raf = requestAnimationFrame(step); } };
/* r2.2.1c: a rendered loop (filmed on black, blended in screen mode) replaces the drawn particles of the same kind */
function vidKind(code, min, day) { for (const k of [S.scene.heat >= 1 ? 'heat' : null, ...ambKinds(code, min, day)]) if (k && uaURL('v-' + k)) return k; return null; }
function loopVideo(k, cls) { const v = h('video', { class: cls, muted: true, loop: true, playsinline: true, autoplay: true, preload: 'auto', 'aria-hidden': 'true', 'data-k': k, src: uaURL('v-' + k) }); v.muted = true; v.addEventListener('error', () => v.remove()); requestAnimationFrame(() => { const p = v.play && v.play(); if (p && p.catch) p.catch(() => {}); }); return v; }
function vfxVideo(stage, k) { let v = stage.querySelector('.vvid'); if (v && v.dataset.k === k) return; if (v) v.remove(); if (k) stage.querySelector('.vamb').after(loopVideo(k, 'vvid')); }
document.addEventListener('visibilitychange', () => { if (document.hidden) VO.stop(); /* r2.3.18 (brief §5): backgrounding silences her voice; returning never replays it (each page sounds once) */ if (!document.hidden) vidSync(); document.querySelectorAll('video.vvid,video.tvid,video.cvid,video.cgvid').forEach((v) => { try { if (document.hidden) v.pause(); else { const p = v.play(); if (p && p.catch) p.catch(() => {}); } } catch (e) {} }); });
function vidSync() { if (S && motionOn()) return; document.querySelectorAll('video.vvid,video.tvid,video.cvid,video.cgvid').forEach((v) => { try { v.pause(); } catch (e) {} v.remove(); }); } /* r2.2.1d (Codex PC-07): Reduce Motion or Motion off removes every loop at once */
try { const mq = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)'); if (mq) (mq.addEventListener ? mq.addEventListener('change', vidSync) : mq.addListener && mq.addListener(vidSync)); } catch (e) {}
function vnStage(r, lastFace, P) {
  let stage = r.querySelector('.vstage');
  if (!stage) { vst.slots = [mkSlot(), mkSlot()]; stage = h('div', { class: 'vstage', onclick: () => vnTap() }, h('div', { class: 'vbg' }), h('canvas', { class: 'vamb', 'aria-hidden': 'true' }), h('div', { class: 'vbloom' }), h('img', { class: 'vprop', alt: '' }), vst.slots[1].el, vst.slots[0].el, h('div', { class: 'vdrawn' })); const L = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); L.setAttribute('class', 'vlines'); L.setAttribute('viewBox', '0 0 390 640'); L.setAttribute('preserveAspectRatio', 'none'); stage.append(L, h('div', { class: 'vflash' })); r.prepend(stage); vst.key = null; }
  const mo = motionOn(); const day = P?.day ?? S.clock.day, min = P?.min ?? S.clock.min;
  const code = GAME.places[P?.place] ? P.place : S.scene.place; if (!mo) stage.querySelectorAll('.vfx .mp').forEach((e) => e.remove());
  const bgk = S.scene.n + '|' + code + '|' + (E.bgFor(S, code, min, day) || {}).src; const bg = stage.querySelector('.vbg');
  if (vst.key === bgk) vnBgFirst(bg, true); if (vst.key !== bgk) { const newScene = !vst.key || vst.key.split('|')[0] !== String(S.scene.n); vst.key = bgk; bg.innerHTML = placeHTML(code, min, day); vnBgFirst(bg); if (newScene) { for (const sl of vst.slots) { sl.id = null; sl.shot = null; sl.el.className = 'vfig s-gone'; } vnCard(code, false, P); } else if (P?.place) vnCard(code, true, P); } /* r2.2.3: arriving somewhere new mid-scene gets a short place card */
  stage.classList.toggle('neon', NEON.has(code) && (min % 1440 >= 1140 || min % 1440 < 300));
  const cv = stage.querySelector('.vamb'); const vk = mo ? vidKind(code, min, day) : null; vfxVideo(stage, vk); if (mo) requestAnimationFrame(() => AMB.set(cv, ambKinds(code, min, day).filter((k) => k !== vk))); else AMB.stop();
  const prop = stage.querySelector('.vprop'); const cat = G_PROP.mochi && G_PROP.mochi.places.includes(code) && E.placeOpen(code, day, min) && !S.scene.heat && GAME.sprites && GAME.sprites.mochi; if (cat) { const n = 1 + (day % 2); PIC.set(prop, `${GAME.artDir}mochi-o1-p${n}.webp`, 2); prop.className = 'vprop on p' + n; } else prop.className = 'vprop';
  const drawn = stage.querySelector('.vdrawn'); drawn.innerHTML = ''; const old = stage.querySelector('.vclose'); if (old) old.remove();
  const goneAll = () => { for (const sl of vst.slots) { sl.el.className = 'vfig s-gone'; sl.shot = 'gone'; } stage.className = stage.className.replace(/\bsh-\w+/g, '').trim(); };
  if (!lastFace) { goneAll(); return stage; }
  const moodFor = (id) => { const side = !E.hasSprites(id); for (let k = vn.i; k >= 0; k--) { const q = vn.paras[k]; if (q && q.id === id) return q.mood || (side ? E.guessMood(q.raw) : '') || 'neutral'; } return 'neutral'; };
  const sprOf = (id) => (isX(id) ? E.extraSprite(S, (XL[id] || {}).ex, moodFor(id)) : !S.scene.here.includes(id) ? null : E.hasSprites(id) ? E.spriteFor(S, id, moodFor(id)) : E.sideSprite(S, id, moodFor(id)));
  const spr = sprOf(lastFace);
  if (!spr) { goneAll(); drawn.append(h('img', { class: 'vactor' + (P.id === lastFace ? ' talk' : ''), src: ptURL(lastFace, vn.e && vn.e.heat >= 2 ? 'flustered' : moodOf(lastFace), true), alt: '' })); return stage; }
  let other = null; for (let k = vn.i - 1, seen = 0; k >= 0 && seen < 8; k--, seen++) { const q = vn.paras[k]; if (q && q.id && q.id !== lastFace && q.id !== 'yash' && !(isX(q.id) && isX(lastFace) && (XL[q.id] || {}).ex === (XL[lastFace] || {}).ex) && sprOf(q.id)) { other = q.id; break; } } /* r2.0.12: two strangers who share a picture never stand side by side */
  const side = !E.hasSprites(lastFace);
  const slotOf = (id, avoid) => vst.slots.find((sl) => sl.id === id) || vst.slots.find((sl) => !sl.id) || vst.slots.find((sl) => sl.id !== avoid && sl.id !== other) || vst.slots.find((sl) => sl.id !== avoid) || vst.slots[0];
  const main = slotOf(lastFace, other); if (main.id !== lastFace) { main.id = lastFace; main.shot = null; main.src = null; main.mood = null; }
  const first = (isX(lastFace) ? '' : GAME.chars[lastFace].name || '').split(' ')[0]; const solo = S.scene.here.filter((x) => x !== 'yash').length === 1; const mine = P.id === lastFace || (!P.id && ((first && new RegExp('\\b' + first + '\\b').test(P.raw || '')) || (solo && /\b(she|her)\b/i.test(P.raw || '')))); /* narration about her: her name, or she/her when she is the only one here */
  const prev = main.shot; let shot = mine ? E.shotFor(S, lastFace, P.raw, P.id === lastFace ? moodFor(lastFace) : '', prev) : (prev || 'full');
  if (shot === 'gone' && P.id === lastFace) shot = prev && prev !== 'gone' ? prev : 'full'; if (side && shot === 'close') shot = 'mid'; /* side cast never framed close */
  const duo = !!other && shot !== 'close' && shot !== 'gone'; /* two on stage: the speaker in front, the other behind; a close moment is always one person */
  const sprAt = (id, md) => (isX(id) ? E.extraSprite(S, (XL[id] || {}).ex, md) : E.hasSprites(id) ? E.spriteFor(S, id, md) : E.sideSprite(S, id, md)); /* r2.2.7 (R226-A1): stand-ins are recomputed through the gates for the current state, never the picture the slot happened to hold */
  const paint = (sl, sp, cls, enterFrom) => { const isNew = !sl.shot || sl.shot === 'gone'; if (sp.src !== sl.src) PIC.set(sl.img, sp.src, 0, [sl.mood, 'neutral'].filter(Boolean).map((m) => (sprAt(sl.id, m) || {}).src).filter(Boolean), ptURL(sl.id, sp.mood || 'neutral', true)); if (sp.mood !== sl.mood || sp.src !== sl.src) { sl.par ^= 1; sl.mv.className = 'vmood' + (mo ? ' m-' + sp.mood + '-' + sl.par : ''); } sl.src = sp.src; sl.mood = sp.mood; if (isNew && mo && enterFrom) { sl.el.className = 'vfig ' + enterFrom; void sl.el.offsetWidth; } sl.el.className = 'vfig ' + cls; };
  const fxNow = P.id === lastFace && vst.fxPara !== vn.i && moodFor(lastFace) !== main.lastFx;
  if (duo) { const o = slotOf(other, lastFace); if (o === main) { /* both slots were busy: free the one that is neither */ } else { if (o.id !== other) { o.id = other; o.shot = null; o.src = null; } paint(o, sprOf(other), 'd-back dim', 's-offl'); o.shot = 'duo'; }
    paint(main, spr, 'd-front', 's-offr'); main.shot = 'duo'; stage.className = stage.className.replace(/\bsh-\w+/g, '').trim() + ' sh-duo';
    for (const sl of vst.slots) if (sl !== main && sl.id !== other) { sl.el.className = 'vfig s-gone'; sl.shot = 'gone'; sl.id = null; } }
  else { for (const sl of vst.slots) if (sl !== main && sl.shot && sl.shot !== 'gone') { sl.el.className = 'vfig s-gone'; sl.shot = 'gone'; sl.id = null; }
    const pr = prev === 'duo' ? 'mid' : prev; const up = SHOTRANK[shot] > SHOTRANK[pr || 'gone'], down = SHOTRANK[shot] < SHOTRANK[pr || 'gone'];
    if (mo && (up || shot === 'gone') && shot !== pr) { main.walk ^= 1; main.bob.className = 'vbob walk' + main.walk; } else if (shot !== pr) main.bob.className = 'vbob';
    paint(main, spr, 's-' + shot + (down && shot !== 'gone' ? ' back' : ''), 's-offr'); main.shot = shot; stage.className = stage.className.replace(/\bsh-\w+/g, '').trim() + ' sh-' + shot; }
  if (fxNow) { vst.fxPara = vn.i; main.lastFx = moodFor(lastFace); const fm = moodFor(lastFace); vnFx(stage, main, side ? (['want', 'afterglow', 'tender'].includes(fm) ? 'neutral' : fm) : (spr.mood || fm)); }
  if (P.beat && P.id === lastFace && E.closeBeatOK(S, P.mood) && !(vn.i >= vn.paras.length - 1 && !busy && $('#menu') && $('#menu').querySelector('button'))) { /* r2.0.6: no close-up over the choices */ const c = E.closeFor(S, lastFace, P.mood); if (c) stage.append(h('div', { class: 'vclose' + (mo ? ' on' : '') }, h('img', { src: c.src, alt: '' }))); }
  return stage; }
/* r2.2.9 "Close": the intimate cutaway, full screen over the stage from the beat the engine chose (log[].ic) to the end of that turn.
   The engine already decided it under every gate; here it is only shown, never while a child is near now, never with the setting off.
   POV: the eyes adjust (focus pull), she comes closer, a breath, a heartbeat at the edges; a kiss closes the eyes once; the peak blooms
   and then slows; afterwards the picture drifts and the beat calms. Motion off or Reduce Motion: the still picture only. */
function cgClear(root) { (root || document).querySelectorAll('.vcg').forEach((e) => { const im = e.querySelector('img'); if (im) { im.removeAttribute('data-pic'); im.removeAttribute('src'); } e.remove(); }); } /* r2.3.1: removed now, its picture unbound so a late load lands nowhere */
function cgSync() { if (!S || S.set.cg === false || E.minorNear(S)) cgClear(); } /* r2.3.1 (Codex R23-IC2): the Menu's Off takes effect at once, without waiting for a redraw */
const CG_MOVE = { E: 'ride', D: 'ride', F: 'ride', B: 'bob', H: 'bob', C: 'tremble', Ctoy: 'tremble', I1: 'tremble', I2: 'tremble' }; const CG_BUZZ = { heat: [10, 120, 14], peak: [14, 90, 14, 90, 30, 260, 70] };
function vnCG(stage, P) { if (!stage) return; const want = P && P.ic && S.set.cg !== false && !E.minorNear(S) && E.icShowOK(S, P.ic[3]) ? P.ic : null; /* r2.3.20b (review R320-03) */ const cur = stage.querySelector('.vcg:not(.out)');
  if (cur && want && cur.dataset.k === want[1]) return; /* same picture, same beat: the effect keeps running */
  if (!want) { cgClear(stage); return; } /* r2.3.1 (Codex R23-IC1): when no picture is allowed now (a stop, a child near, a new scene, the setting off) every cutaway goes at once, fading ones included */
  if (cur) { if (!motionOn()) cur.remove(); else { cur.classList.add('out'); setTimeout(() => cur.remove(), 700); } } /* a fade only between two allowed pictures */
  const [, k, cls] = want; const mo = motionOn(); const sh = ((GAME.pics || {}).sheets || {})[k + '.webp'] || {}; const [fx, fy] = sh.fc || [0.5, 0.36]; const pos = `${Math.round(fx * 100)}% ${Math.round(fy * 100)}%`;
  const img = h('img', { class: 'cgimg', alt: '', style: `object-position:${pos};transform-origin:${pos}` }); const cam = h('div', { class: 'cgcam', style: `transform-origin:${pos}` }, h('div', { class: 'cgmo' }, img));
  const card = S.scene.card || (S.lab && S.lab.card) || ''; const pace = /^(Rough|Hungry|Competition|Dare)/.test(card) ? 'fast' : /^(Tender|Lazy|Aftercare|Ritual)/.test(card) ? 'slow' : null; /* r2.3.13: the camera moves with the act, at the scene's pace */
  const el = h('div', { class: 'vcg fx-' + cls + (mo ? '' : ' still'), 'data-k': k, 'data-act': CG_MOVE[want[4]] || null, 'data-pace': pace, 'aria-hidden': 'true' }, cam, h('div', { class: 'cgwarm' }), h('div', { class: 'cgflush' }), h('div', { class: 'cgvig' }), h('div', { class: 'cgflash' }), h('i', { class: 'cglid t' }), h('i', { class: 'cglid b' }));
  if (mo && uaURL('v-heat') && cls !== 'soft') el.append(loopVideo('heat', 'cgvid'));
  const T = ticket();
  const current = () => live(T) && stage.isConnected && stage.contains(el) && !el.classList.contains('out') && S.set.cg !== false && E.icShowOK(S, want[3]);
  const show = () => {
    if (!current()) { IO.trailMedia({ [k]: 'stale' }); return; }
    if (el.classList.contains('on') || !img.naturalWidth) return;
    el.classList.add('on'); IO.trailMedia({ [k]: 'displayed' });
    if (mo && CG_BUZZ[cls] && navigator.vibrate) try { navigator.vibrate(CG_BUZZ[cls]); } catch (e) {}
  };
  const failed = () => IO.trailMedia({ [k]: current() ? 'load_failure' : 'stale' });
  img.addEventListener('error', failed, { once: true });
  img.addEventListener('load', show, { once: true });
  IO.trailMedia({ [k]: 'requested' }); stage.append(el); PIC.set(img, GAME.artDir + k + '.webp', 0, null, null, failed);
  if (img.complete && img.naturalWidth) show(); }
function vnTap() { if (!vn || !vn.paras) return; const box = $('.vn .vbox'); if (vn.revealEnd && Date.now() < vn.revealEnd) { vn.revealEnd = 0; if (box) box.classList.add('done'); return; } if (vn.i < vn.paras.length - 1) { vn.i++; vnDraw(); } else if (box) box.classList.toggle('peek'); }
function typeIn(tx) { /* words fade in at reading speed; a tap shows the rest at once (r2.0.10) */ if (!motionOn() || (vn.seen && vn.seen[vn.i])) return 0; vn.seen = vn.seen || {}; vn.seen[vn.i] = 1; let n = 0;
  const walk = (node) => { for (const c of [...node.childNodes]) { if (c.nodeType === 3) { const parts = c.textContent.split(/(\s+)/); const frag = document.createDocumentFragment(); for (const p of parts) { if (!p) continue; if (/^\s+$/.test(p)) frag.append(p); else { const sp = document.createElement('span'); sp.className = 'tw'; sp.style.animationDelay = (n++ * 0.045).toFixed(3) + 's'; sp.textContent = p; frag.append(sp); if (/(…|\.\.\.|[—–])$/.test(p)) n += 5; else if (/[.!?,]$/.test(p)) n += 2; /* r2.3.16: the reveal breathes at her pauses */ } } c.replaceWith(frag); } else if (c.nodeType === 1) walk(c); } };
  walk(tx); return n * 45 + 250; }
function vnBgFirst(bg, retry) { const bi = bg && bg.querySelector('img[data-pic]'); if (bi && (!retry || !(+bi.dataset.tier))) PIC.set(bi, bi.getAttribute('data-pic'), 0); } /* r2.11 (Day-3 trail): the scene's place photo downloads before faces and poses, and is asked for again until it arrives */
function vnDraw() { if (S) try { PIC.prefetch(E.artNeeds(S)); } catch (e) {} /* r2.2.6: what this scene is likely to show next starts downloading */
  if (vn && vn.paras && vn.paras.length) lastPick = null;
  const r = vnRoot(); { const pop = r.querySelector('.vpop'); if (pop) popClose(pop); } /* r2.2.1d: a redraw (Auto, a new page) closes the popup properly, so nothing stays inert */ [...r.children].forEach((c) => { if (!c.classList.contains('vstage') && !c.classList.contains('vcard')) c.remove(); }); r.classList.remove('choosing'); r.classList.toggle('rm', !motionOn());
  const P = vn.paras[vn.i] || { id: null, html: '', raw: '' }; const sp = P.id; let lastFace = null; for (let k = vn.i; k >= 0; k--) { const q = vn.paras[k]; if (q && q.id && q.id !== 'yash' && (ART.has(q.id) || (isX(q.id) ? E.extraSprite(S, (XL[q.id] || {}).ex, 'neutral') : S.scene.here.includes(q.id) && E.sideSprite(S, q.id, 'neutral')))) { lastFace = q.id; break; } }
  vnCG(vnStage(r, lastFace, P) || r.querySelector(".vstage"), P);
  const atEnd = vn.i >= vn.paras.length - 1; if (atEnd && vn.e && !busy && !vn.e.rd) { vn.e.rd = 1; if (S && S.log) { const li = S.log.indexOf(vn.e); if (li >= 0) { IO.markDirty(S.slot, li); try { IO.deviceSave(S); } catch (e) {} } } } /* r2.2.5: read to its end (log-only mark); r2.2.7 (Codex D-N3b): kept on the device at once and sent with the next cloud save, once per page, not on every tap */ const col = sp ? colorOf(sp) : null; const prevP = vn.i > 0 ? vn.paras[vn.i - 1] : null; const box = h('div', { class: 'vbox' + (P.th ? ' thought' : sp ? ' said' : ' narr') + (prevP && prevP.id === P.id ? ' same' : ' swap') + (atEnd ? ' last' : ''), style: col ? `--c:${col}` : null, onclick: () => vnTap() }); /* r2.0.9: at the choices, tap opens the full text (scrollable) */
  { const e = vn.e || {}, hx0 = e.kind === 'scene' ? (e.hx != null ? e.hx : e.heat >= 2 ? 2 : 0) : 0, hx = hx0 >= 2 ? hx0 : 0, pk = hx >= 2 && (/class="k k1"/.test(P.html) || GAME.icPeak.test(String(P.raw || '').toLowerCase())); if (hx) box.dataset.h = r.dataset.h = hx; else delete r.dataset.h; box.classList.toggle('pk', pk); if (P.mood && sp && !P.quiet) box.dataset.mood = P.mood; else delete box.dataset.mood; /* r2.3.17 (Codex R316-V01): no wanting glow on a no or a hesitation */ box.classList.toggle('wh', !!P.wh); box.classList.toggle('ex', !!P.ex); /* r2.3.16: the line's voice: a whisper, an exclamation, her mood */ { const ws = S.scene.here.filter((x) => GAME.romance.includes(x)); if (!ws.some((w) => E.voiceGate(S, w)) || E.quietLine(S, P.raw, P.id)) VO.stop(); } /* r2.3.15 (Codex R314-A01): a stop, a pause or lost eligibility silences what is playing */ if (VO.on) { if (S.scene.heat >= 1) VO.keep(S.scene.here.filter((x) => GAME.romance.includes(x))); vn.vo = vn.vo || {}; if (!vn.vo[vn.i]) { vn.vo[vn.i] = 1; const peakOf = (q) => /class="k k1"/.test(q.html) || GAME.icPeak.test(String(q.raw || '').toLowerCase()); const cue = E.voiceCue(S, e, { who: P.id && !isX(P.id) ? P.id : null, text: P.raw, th: !!P.th, txt: !!P.txt, peak: peakOf(P), loud: /class="k k1"/.test(P.html), after: vn.paras.slice(0, vn.i).some(peakOf) }); if (cue) VO.play(cue.w, cue.k, (e.n || 0) * 31 + vn.i); } } /* r2.3.14 */ r.classList.remove('jolt'); if (pk && motionOn() && !(vn.seen && vn.seen[vn.i])) { void r.offsetWidth; r.classList.add('jolt'); } } /* r2.3.13: the box warms with the scene; a cry or a peak jolts the stage once */
  const tx = h('div', { class: 'vtext prose' }); tx.innerHTML = P.html.replace(/<span class="who">.*?<\/span>/, '');
  if (P.txt) { const T = P.txt; box.classList.add('texted'); box.style.setProperty('--c', famColor(T.name) || colorOf(T.who)); box.append(h('div', { class: 'vphone' + (T.dir === 'out' ? ' out' : ''), onclick: (ev) => { ev.stopPropagation(); afterRead(threadView)(T.tid); } }, h('div', { class: 'vph-h' }, ic('phone'), T.dir === 'out' ? `You → ${T.name}` : T.name, h('span', { class: 'vph-o' }, 'open')), h('div', { class: 'vph-b' }, tx))); }
  else if (sp && (GAME.chars[sp] || (GAME.kin || {})[sp] || isX(sp))) { const mood = P.mood || ''; const fm = mood || E.guessMood(P.raw) || 'neutral'; box.classList.add('hasface'); box.append(h('div', { class: 'vrow' }, vnFace(sp, fm), h('div', { class: 'vbody' }, h('div', { class: 'vhead' }, h('span', { class: 'vname' }, sp === 'yash' ? 'You' : nameOf(sp)), P.th ? h('span', { class: 'vmoodtag' }, 'thinking') : null), P.act ? h('div', { class: 'vact' }, P.act) : null, tx))); }
  else { const pl = GAME.places[GAME.places[P.place] ? P.place : S.scene.place], min = P.min ?? S.clock.min;
    if (!prevP || prevP.id || prevP.place !== P.place || prevP.min !== P.min) {
      box.append(h('div', { class: 'vbrow' }, ic(min % 1440 >= 1140 || min % 1440 < 300 ? 'moon' : 'pin'),
        [pl ? pl.name : '', E.hhmm(min)].filter(Boolean).join(' · ')));
    } box.append(tx); }
  const n = vn.paras.length; const pips = h('div', { class: 'vpips' }); if (n <= 9) for (let k = 0; k < n; k++) pips.append(h('i', { class: k === vn.i ? 'on' : k < vn.i ? 'seen' : '' })); else pips.append(`${Math.min(vn.i + 1, n)}/${n}`);
  const tool = (label, icon, on, fn) => h('button', { class: 'vt' + (on ? ' on' : ''), 'aria-label': label, title: label, 'aria-pressed': on == null ? null : String(!!on), onclick: (ev) => { ev.stopPropagation(); fn(); } }, icon); /* r2.8.4 (owner): Auto, Skip and Log sit in the text box as small icons, not over the art */
  const tools = h('span', { class: 'vtools' }, tool(vn.auto ? 'Auto on' : 'Auto', ic(vn.auto ? 'hold' : 'play'), !!vn.auto, () => { vn.auto = !vn.auto; vnDraw(); }), atEnd ? null : tool('Skip to the end of this turn', ic('rewind', 'flip'), null, () => { vn.revealEnd = 0; vn.i = vn.paras.length - 1; vnDraw(); }), tool('Log', ic('book'), null, storySheet));
  box.append(h('div', { class: 'vfoot' }, vn.i > 0 ? h('button', { class: 'vback', 'aria-label': 'Back a page', onclick: (ev) => { ev.stopPropagation(); vn.revealEnd = 0; vn.i--; vnDraw(); } }, ic('chev')) : null, pips, tools, atEnd ? null : h('span', { class: 'vnext', 'aria-hidden': 'true' }, ic('chev', 'dn'))));
  r.append(box);
  const dur = typeIn(tx); vn.revealEnd = dur ? Date.now() + dur : 0;
  if (atEnd && !busy) { const ch = h('div', { class: 'vchoices' }); if (['closed', 'dayEnd', 'arcEnd'].includes(S.flow)) { const li = S.log.indexOf(vn.e); const st = li >= 0 ? S.log.slice(li + 1).find((x) => x.kind === 'status') : null; if (st) ch.append(h('div', { class: 'vwrap' }, wrapCard(st.text))); } /* r2.0.13: what this scene changed, at its end */ const m = $('#menu'); const xrow = h('div', { class: 'vxrow' }); /* A-22: Several / Read the room / Type sit in one small row */ { const kh = m && m.querySelector('.knackhead'); if (kh) ch.append(kh.cloneNode(true)); } if (m) for (const b of m.querySelectorAll('button')) { if (b.classList.contains('x') && /Stop/.test(b.textContent)) continue; const small = b.classList.contains('xs'); /* r2.7.0: only the short tools sit in the small row; a clue, a plan or making it right is a full row */ const cl = h('button', { class: 'vopt' + (small ? ' vx' : '') + (b.classList.contains('x') && !small ? ' vsec' : '') + (b.classList.contains('opt') ? ' optlike' : '') + (b.classList.contains('primary') ? ' primary' : '') + (b.disabled ? ' off' : ''), disabled: b.disabled ? true : null, 'data-t': b.getAttribute('data-t'), 'aria-label': b.textContent.trim() === 'Type' ? 'Type your own' : null, onclick: () => { b.click(); } }); cl.innerHTML = b.innerHTML; (small ? xrow : ch).append(cl); } if (xrow.childElementCount) ch.append(xrow); r.append(ch); if (ch.childElementCount) { r.classList.add('choosing'); ch.scrollTop = 0; const more = () => ch.classList.toggle('more', ch.scrollHeight - ch.scrollTop - ch.clientHeight > 4); ch.addEventListener('scroll', more, { passive: true }); requestAnimationFrame(more); } } /* r2.4.2: choices start at the top and fade only when more sit below */ // r2.0.6: keep the picture visible while choosing
  const dock = h('div', { class: 'vdock', role: 'navigation', 'aria-label': 'Game' }); fillTabs(dock); r.append(dock); /* r2.0.10: Phone, People, Journal, Undo and Menu stay reachable in VN */
  if (vn.auto && !atEnd) vn.t = setTimeout(() => { if (vn && !busy) { vn.revealEnd = 0; vn.i++; vnDraw(); } }, Math.max(2200, (tx.textContent || '').length * 45) + dur);
}
/* ---------- r2.7.0 music (owner): CC0 tracks in the asset store, one per kind of moment, cross-faded at turn boundaries ---------- */
const MUS = (() => { let ctx = null, on = true, cur = null, want = null, vol = 0.8, duckT = null, plain = false; const decks = [];
  try { on = IO.local.getItem('hi:music') !== '0'; } catch (e) {}
  const AC = () => window.AudioContext || window.webkitAudioContext;
  function deck() { const el = new Audio(); el.loop = true; el.preload = 'auto'; el.setAttribute('playsinline', ''); const d = { el, g: null, cue: null }; if (ctx && !plain) try { const src = ctx.createMediaElementSource(el); d.g = ctx.createGain(); d.g.gain.value = 0; src.connect(d.g); d.g.connect(ctx.destination); d.an = ctx.createAnalyser(); d.an.fftSize = 256; d.g.connect(d.an); } catch (e) { d.g = null; } return d; }
  function probe(d, k) { if (!d.an) return; setTimeout(() => { if (plain || d.cue !== k || d.el.paused || d.el.currentTime < 1) return; const a = new Uint8Array(d.an.fftSize); d.an.getByteTimeDomainData(a); if (a.every((x) => x === 128)) { plain = true; for (const x of decks) try { x.el.pause(); } catch (e) {} decks.length = 0; decks.push(deck(), deck()); const c = cur; cur = null; go(c); } }, 2500); } /* if the browser routes this file silently through Web Audio, play it plainly instead */
  function level(d, v, secs) { if (d.g) { const t = ctx.currentTime; d.g.gain.cancelScheduledValues(t); d.g.gain.setValueAtTime(d.g.gain.value, t); d.g.gain.linearRampToValueAtTime(v, t + secs); } else d.el.volume = Math.max(0, Math.min(1, v)); }
  function unlock() { if (!on) return; if (!ctx && AC()) try { ctx = new (AC())(); } catch (e) { ctx = null; } if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); if (!decks.length) decks.push(deck(), deck()); if (want && want !== cur) go(want); }
  function go(k) { const t = (GAME.music || {})[k]; if (!on || !t || !decks.length || document.hidden) return; if (k === cur) return; const prev = cur; cur = k;
    const a = (prev && decks.find((d) => d.cue === prev)) || (decks[0].el.paused ? decks[1] : decks[0]), b = a === decks[0] ? decks[1] : decks[0]; /* a was playing (fades out), b takes the new cue */
    level(a, 0, 2.5); setTimeout(() => { if (a.cue !== cur) try { a.el.pause(); } catch (e) {} }, 2700);
    b.cue = k; if (b.el.getAttribute('src') !== t.u) b.el.src = t.u; level(b, 0, 0.01); const p = b.el.play(); if (p && p.catch) p.catch(() => { if (cur === k && b.cue === k) cur = null; }); /* blocked before a tap: the next tap retries */ level(b, vol * (t.v || 0.7), 2.5); probe(b, k); }
  return { get on() { return on; }, get state() { return decks.map((d) => ({ cue: d.cue, t: +d.el.currentTime.toFixed(1), paused: d.el.paused, g: d.g ? +d.g.gain.value.toFixed(2) : d.el.volume })); },
    set(v) { on = !!v; try { IO.local.setItem('hi:music', on ? '1' : '0'); } catch (e) {} if (on) unlock(); else { cur = null; for (const d of decks) { level(d, 0, 0.4); setTimeout(() => { try { d.el.pause(); } catch (e) {} }, 500); } } },
    cue(k) { want = k; if (on && decks.length) go(k); }, unlock,
    duck(secs) { const d = decks.find((x) => x.cue === cur); if (!d || !cur) return; const t = GAME.music[cur]; level(d, vol * (t.v || 0.7) * 0.35, 0.15); clearTimeout(duckT); duckT = setTimeout(() => { if (d.cue === cur) level(d, vol * (t.v || 0.7), 1.2); }, Math.max(400, secs * 1000)); },
    hide(h) { for (const d of decks) { if (h) try { d.el.pause(); } catch (e) {} } if (!h && on && cur) { const k = cur; cur = null; go(k); } } }; })();
document.addEventListener('pointerdown', () => MUS.unlock(), { capture: true, passive: true });
document.addEventListener('visibilitychange', () => MUS.hide(document.hidden));
function musicCue() { /* the page decides from what is on record; the writer never picks music */
  if (!S || document.body.dataset.screen === 'title') return 'title'; const sc = S.scene, m = S.clock.min % 1440, night = m >= 1110 || m < 300, mo = E.dateOf ? E.dateOf(S.clock.day).getUTCMonth() + 1 : 4;
  const e = [...S.log].reverse().find((x) => x.kind === 'scene' || x.kind === 'hub'); const motif = ART.motifOf(sc.place), here = sc.here || [];
  if (sc.kind === 'scene' && e && e.kind === 'scene') { const hx = e.hx != null ? e.hx : e.heat >= 2 ? 2 : 0; if (hx >= 2) return 'intimate'; if (sc.violence) return 'tension';
    const md = (e.md || []).map((x) => x[1]); const n = (re) => md.filter((x) => re.test(x)).length; if (md.length && n(/^(sad|crying)$/) * 2 >= md.length) return 'sad'; if (md.length && n(/^(upset|angry|annoyed)$/) * 2 >= md.length) return 'tension';
    if ((hx >= 1 || S.tone[S.tone.length - 1] === 'charged') && here.some((h) => GAME.romance.includes(h))) return 'romance'; }
  if (sc.place === 'PL-KAMAKURA' && mo >= 7 && mo <= 9 && !night) return 'beach';
  if (['PL-IZAKAYA', 'PL-TAM-BAR', 'PL-NISHI', 'PL-KARAOKE'].includes(sc.place) && m >= 1080) return 'bar';
  if (['cafe', 'restaurant', 'konbini', 'books'].includes(motif)) return 'cafe';
  if (motif !== 'room' && wxNow(S.clock.day, S.clock.min) === 'rain') return 'rain';
  if (['room', 'residence', 'sento'].includes(motif)) return [12, 1, 2].includes(mo) && !night ? 'winter' : 'home';
  if (night) return 'nightcity'; if ([12, 1, 2].includes(mo)) return 'winter';
  if (['garden', 'temple', 'track'].includes(motif)) return 'outdoor'; return 'day'; }
/* ---------- ambient sound (generated in the page, no files) ---------- */
const SND = (() => { let ctx = null, out = null, cur = null, nodes = [], timers = [];
  const noise = () => { const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = b.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = cur === 'room' || cur === 'cafe' || cur === 'train' ? last * 3.5 : w; } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; return s; };
  const filt = (type, f) => { const x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; return x; };
  function stop() { nodes.forEach((n) => { try { n.stop && n.stop(); n.disconnect(); } catch (e) {} }); nodes = []; timers.forEach(clearInterval); timers = []; }
  function ping(f, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.value = 0; o.connect(g); g.connect(out); const t = ctx.currentTime; g.gain.linearRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.start(t); o.stop(t + 0.4); }
  function play(k) { if (!ctx) return; if (k === cur) return; stop(); cur = k; const n = noise(); const g = ctx.createGain();
    if (k === 'rain') { const a = filt('highpass', 900), b = filt('lowpass', 7000); g.gain.value = 0.05; n.connect(a); a.connect(b); b.connect(g); }
    else if (k === 'train') { const a = filt('lowpass', 220); g.gain.value = 0.16; n.connect(a); a.connect(g); timers.push(setInterval(() => { ping(70, 0.08); setTimeout(() => ping(66, 0.07), 140); }, 1100)); }
    else if (k === 'cafe') { const a = filt('bandpass', 500); g.gain.value = 0.12; n.connect(a); a.connect(g); timers.push(setInterval(() => { if (Math.random() < 0.5) ping(2200 + Math.random() * 1600, 0.012); }, 1700)); }
    else { const a = filt('lowpass', 380); g.gain.value = 0.07; n.connect(a); a.connect(g); }
    g.connect(out); n.start(); nodes.push(n); }
  return { on(k) { try { if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); play(k); return true; } catch (e) { return false; } }, off() { stop(); cur = null; }, get live() { return !!(ctx && cur); }, set(k) { if (ctx && cur) play(k); } };
})();
function soundKind() { const m = ART.motifOf(S.scene.place); if (m === 'train') return 'train'; if (['cafe', 'arcade', 'restaurant'].includes(m)) return 'cafe'; if (wxNow(S.clock.day, S.clock.min) === 'rain' && m !== 'room') return 'rain'; return 'room'; }
function toggleSound() { if (SND.live) { SND.off(); S.set.sound = false; } else { S.set.sound = SND.on(soundKind()); if (!S.set.sound) toast('Sound isn\'t available in this browser.'); } drawBar(); persist(); }

/* ---------- pictures: the writer names a mood, the engine picks the picture ---------- */
const FMAP = { smile: 'happy', annoyed: 'upset', flustered: 'shy', neutral: 'neutral', sad: 'sad' };
const hitClose = (m) => ['flustered', 'crying', 'surprised'].includes(m);
function photoURL(id, mood) { if (!S || !E.artOK(id)) return ''; const m = FMAP[mood] || mood || 'neutral'; const c = E.hasSprites(id) ? E.closeFor(S, id, m, E.chatHeatCap(S, id)) : E.closeAny(S, id, m); return c ? c.src : ''; }
function iconURL(id, mood) { if (!S || !E.artOK(id)) return ''; const f = E.faceFor(S, id, FMAP[mood] || mood || 'neutral', E.hasSprites(id) ? E.chatHeatCap(S, id) : undefined); return f ? f.src : ''; } /* r2.0.9: small face icon for anyone with art */
function miniURL(id, mood) { return iconURL(id, mood) || ptURL(id, 'neutral'); } /* r2.0.8: a small face icon, never the full close-up */
const motionOn = () => !!S && S.set.motion !== false && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function deviceSheet() {
  const A = Object.values(GAME.sprites || {})[0]; const id = Object.keys(GAME.sprites || {})[0]; const test = h('span', { class: 'small' }, A ? 'loading…' : 'no art in this build');
  if (A) { PIC.probe(`${GAME.artDir}${id}-e${A.close[0]}.webp`).then((r) => { test.textContent = r.ok ? `loaded (${r.from === 'phone' ? 'from this phone' : 'downloaded'}, ${r.ms} ms)` : 'FAILED'; }); }
  const li = (k, v) => h('li', {}, ic('spark'), h('span', { class: 'small' }, h('b', {}, k + ': '), v));
  sheet('Device check', 'search', h('p', { class: 'muted small' }, 'Screenshot this and send it to Claude when something looks wrong.'), h('ul', { class: 'list' },
    li('Version', APPV), li('Window', `${innerWidth}×${innerHeight} · pixel ratio ${devicePixelRatio}`), li('Device storage used', `${(IO.lsUsage() / 2 / 1e6).toFixed(2)}M characters`), li('Cloud save', IO.cloudOK() ? 'on' : 'off'), li('Writer', IO.hasSample ? 'available' : 'unavailable'), li('Pictures', test), li('Motion', motionOn() ? 'on' : 'off (setting or phone)'), li('Undo points kept', String(S.log.filter((e) => e.snap).length)), li('Browser', navigator.userAgent.slice(0, 120))));
}

/* ---------- cards & toasts ---------- */
function card(t, body, btns, icon) { closeCard(); closeSheet(true); const c = h('div', { class: 'cardov', role: 'alertdialog', 'aria-modal': 'true', 'aria-label': t }, h('div', { class: 'cardbox' }, h('h3', {}, icon ? ic(icon) : null, t), h('p', {}, body), h('div', { class: 'row wrap' }, btns.map(([l, f], i) => h('button', { class: i === 0 ? 'primary' : '', style: 'flex:1 1 auto', onclick: () => REC.act('card', [t, l], f) }, l))))); document.body.append(c); syncInert(); /* r2.2.1d (Codex PC-04): nothing behind a card can be reached or pressed */ const b = c.querySelector('button'); if (b) b.focus({ preventScroll: true }); }
function closeCard() { const c = $('.cardov'); if (!c) return; c.remove(); syncInert(); }
function confirmCard(q, yes) { card('Are you sure?', q, [['Yes', () => { closeCard(); yes(); }], ['Cancel', closeCard]], 'warn'); }
function toast(t) { document.querySelectorAll('.toast').forEach((x) => x.remove()); const d = h('div', { class: 'toast', role: 'status' }, t); document.body.append(d); setTimeout(() => d.remove(), 4200); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('.sheet')) closeSheet(); } });
/* ---------- r2.2.1c Polish: textures, press ripple, a light tap on phones, keys on desktop, drag a sheet down to close ---------- */
function applyUiArt() { const r = document.documentElement; for (const [kind, A] of Object.entries(GAME.uiAtlas || {})) { const u = uaURL('atlas-' + kind); if (!u) continue; r.style.setProperty('--atl-' + kind, `url("${u}")`); r.style.setProperty('--atl-' + kind + '-c', String(A.cols)); r.style.setProperty('--atl-' + kind + '-r', String(A.rows)); if (!atlasSeen[kind] && typeof Image === 'function') { atlasSeen[kind] = true; const im = new Image(); im.onerror = () => atlasFail(kind); im.src = u; } } for (const k of ['tex-panel', 'tex-grain', 'tex-paper', 'tex-title', 'tex-phone']) { const u = uaURL(k); if (u) r.style.setProperty('--' + k, `url("${u}")`); r.classList.toggle('has-' + k, !!u); } } /* r2.2.2: has-tex-* lets a surface change its ink only when its texture exists */
document.addEventListener('error', (e) => { const t = e.target; if (t && t.dataset && t.dataset.ic && t.parentNode) { t.parentNode.classList.add('nf'); t.remove(); } }, true); /* a rendered icon that fails leaves the drawn one showing */
const RIPPLE = '.opt,.vopt,button.primary,.slot button,.wmap .mact,.wmap .mwho button,.grid3 button,.cardbox button,.seg button,.tabseg button';
document.addEventListener('pointerdown', (e) => { const b = e.target && e.target.closest && e.target.closest('button'); if (!b || b.disabled || !b.matches(RIPPLE) || !S || !motionOn()) return; const r = b.getBoundingClientRect(); const d = Math.max(r.width, r.height) * 2.2; const s = document.createElement('span'); s.className = 'rip'; s.setAttribute('aria-hidden', 'true'); s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`; b.append(s); setTimeout(() => s.remove(), 650); if (b.matches('.opt,.vopt') && navigator.vibrate) { try { navigator.vibrate(8); } catch (x) {} } }, { passive: true });
document.addEventListener('keydown', (e) => { if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; const t = e.target; if (t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.isContentEditable)) return; if (!vn || !$('.vn') || $('.sheet') || $('.cardov') || $('.vpop') || $('.wmap')) return; { const ov = $('.dayov') || $('.vcard.cg'); if (ov) { if (/^[1-9]$/.test(e.key) || e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') { e.preventDefault(); ov.remove(); } return; } } /* r2.2.3 (Codex WP-02): a key first dismisses a story or day card; it never plays a choice hidden behind it */
  if (busy || chatBusy) { return; } /* r2.2.1d (Codex PC-03): no story navigation while a page is being written; the waiting card and Stop stay */
  if (/^[1-9]$/.test(e.key)) { const o = [...document.querySelectorAll('.vn .vchoices .vopt:not(.vx):not(.off)')][+e.key - 1]; if (o && !o.disabled) { e.preventDefault(); o.click(); } return; }
  if ((e.key === ' ' || e.key === 'Enter') && t && t.closest && t.closest('button,a,[role=button],summary')) return; /* PC-02: a focused control keeps its own Space/Enter */
  if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); vnTap(); }
  else if (e.key === 'ArrowLeft' && vn.i > 0 && vn.paras) { e.preventDefault(); vn.revealEnd = 0; vn.i--; vnDraw(); } });
let sdrag = null;
function sheetDrag(s) { const si = s.querySelector('.sheet-in'); if (!si) return; for (const el of si.querySelectorAll(':scope > .grab, :scope > .head')) { el.style.touchAction = 'none'; el.addEventListener('pointerdown', (e) => { if (e.button > 0 || (e.target.closest && e.target.closest('button')) || si.scrollTop > 2) return; sdrag = { s, si, y0: e.clientY, id: e.pointerId, dy: 0 }; }); } }
window.addEventListener('pointermove', (e) => { const d = sdrag; if (!d || e.pointerId !== d.id) return; if (!d.s.isConnected) { sdrag = null; return; } d.dy = Math.max(0, e.clientY - d.y0); if (d.dy > 4) { d.si.style.transition = 'none'; d.si.style.transform = `translateY(${d.dy}px)`; d.s.style.setProperty('--drag', Math.min(1, d.dy / 260).toFixed(3)); } }, { passive: true });
const sdragEnd = () => { const d = sdrag; if (!d) return; sdrag = null; if (!d.s.isConnected) return; if (d.dy > 90) { d.si.style.transition = 'transform .2s cubic-bezier(.4,0,1,1)'; d.si.style.transform = 'translateY(110%)'; d.s.style.setProperty('--drag', '1'); setTimeout(() => { if (d.s.isConnected) closeSheet(true); }, 190); } else { d.si.style.transition = ''; d.si.style.transform = ''; d.s.style.removeProperty('--drag'); } };
window.addEventListener('pointerup', sdragEnd); window.addEventListener('pointercancel', sdragEnd);

return { labSetup, labStart, labCont, labDefaults, labMem, REC, VO, MUS, musicCue, stopTurn, mapOp, setOpt, setPace, holdScene, pickMany(list) { picks = list; return choosePicks(); }, drawMap, showMap, mapDo, mapUndoLast, talkTo, drawMenu, arcContinue, montageGo, focusPick, weekPickCard, nextDayGo, boot, get S() { return S; }, set S(v) { S = v; }, runTurn, choose, next, nextDay, back, restoreTo, sendTyped, start, cont, title, statusSheet, journalSheet, notebookSheet, phoneSheet, readRoomSheet, moreSheet, backupSheet, render, showFlow, fmtProse, profileSheet, threadView, phoneHome, sendChat, chatReply, calendarView, get busy() { return busy || !!chatBusy; }, get chatBusy() { return chatBusy; }, vnPlay, vnClose, storySheet, placeHTMLFor: placeHTML, banner, card, closeCard, dayCardShow, atlasFail, syncInert };
})();
window.addEventListener('DOMContentLoaded', () => UI.boot());
document.addEventListener('error', (e) => { const t = e.target; if (t && t.tagName === 'IMG' && t.getAttribute('src')) t.style.visibility = 'hidden'; }, true);
document.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IMG') t.style.visibility = ''; }, true);
