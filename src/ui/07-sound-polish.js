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

return { labSetup, labStart, labCont, labDefaults, labMem, REC, VO, MUS, musicCue, stopTurn, mapOp, setOpt, setPace, holdScene, pickMany(list) { picks = list; return choosePicks(); }, drawMap, showMap, mapDo, mapUndoLast, talkTo, drawMenu, arcContinue, montageGo, focusPick, weekPickCard, nextDayGo, boot, get S() { return S; }, set S(v) { S = v; }, runTurn, choose, next, nextDay, back, restoreTo, sendTyped, start, cont, title, statusSheet, journalSheet, notebookSheet, phoneSheet, readRoomSheet, moreSheet, backupSheet, render, showFlow, fmtProse, profileSheet, threadView, phoneHome, sendChat, chatReply, calendarView, get busy() { return busy || !!chatBusy; }, get chatBusy() { return chatBusy; }, vnPlay, vnClose, effortFor, storySheet, placeHTMLFor: placeHTML, banner, card, closeCard, dayCardShow, atlasFail, syncInert, CIN };
})();
window.addEventListener('DOMContentLoaded', () => UI.boot());
{ /* r2.13.0 (O2, iOS WebView): the keyboard covers the bottom of a fixed page and the layout viewport does not shrink; the visual viewport does. --kb lifts the full-screen layers above it, and the focused field is scrolled into view */
  const upd = () => { const v = window.visualViewport; const kb = v ? Math.max(0, Math.round(window.innerHeight - v.height - (v.offsetTop || 0))) : 0; const R = document.documentElement; R.style.setProperty('--kb', kb + 'px'); R.classList.toggle('kbd', kb > 80); const a = document.activeElement; if (kb > 80 && a && /^(TEXTAREA|INPUT)$/.test(a.tagName)) requestAnimationFrame(() => { try { a.scrollIntoView({ block: 'nearest' }); } catch (e) {} }); };
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', upd); window.visualViewport.addEventListener('scroll', upd); } window.addEventListener('hi:vv', upd); document.addEventListener('focusout', () => setTimeout(upd, 120)); }
document.addEventListener('error', (e) => { const t = e.target; if (t && t.tagName === 'IMG' && t.getAttribute('src')) t.style.visibility = 'hidden'; }, true);
document.addEventListener('load', (e) => { const t = e.target; if (t && t.tagName === 'IMG') t.style.visibility = ''; }, true);
