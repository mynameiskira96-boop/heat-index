/* r3.2.0 "Cinema moments" and "Phone & map" (claude/UI-REVAMP.md §3, owner 2026-12-02: "finish the entire thing").
   One module for the moments around the stage: foley and the heartbeat, @NEAR, the interlude shift, choice chips,
   the voice bar, the multi close-up strip, the text banner and invite ticket, the map's sky, rings and route arc, and the card queue (one full-screen card at a time).
   It only READS the world and the turn on record; it decides no fact and writes nothing to the save (its own switches live on the device). */
const CIN = (() => {
  const mo = () => motionOn(), lp = (k) => { try { return IO.local.getItem(k); } catch (e) { return null; } }, sp = (k, v) => { try { IO.local.setItem(k, v); } catch (e) {} };
  /* ---------- foley + heartbeat: Web Audio, no files ---------- */
  const FX = (() => { let ctx = null, out = null, nb = null, hb = null, on = lp('hi:sfx') !== '0', want = 0, next = 0, timer = 0;
    const AC = () => window.AudioContext || window.webkitAudioContext;
    function init() { if (ctx || !on || !AC()) return; try { ctx = new (AC())(); out = ctx.createGain(); out.gain.value = 0.85; out.connect(ctx.destination); nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hb = ctx.createGain(); hb.gain.value = 0; hb.connect(out); timer = setInterval(tick, 100); } catch (e) { ctx = null; } }
    function unlock() { init(); if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume().catch(() => {}); }
    const ok = () => on && ctx && ctx.state === 'running';
    const P = (pan, to) => { if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; p.connect(to); return p; } return to; };
    function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
    function tone(t, f, { f2, type = 'sine', peak = 0.1, a = 0.004, dec = 0.1, pan = 0, to } = {}) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + dec); o.connect(g); g.connect(P(pan, to || out)); env(g, t, a, peak, dec); o.start(t); o.stop(t + a + dec + 0.05); }
    function burst(t, { f = 3000, type = 'highpass', q = 0.7, peak = 0.1, dec = 0.05, pan = 0 } = {}) { const s = ctx.createBufferSource(), g = ctx.createGain(), fl = ctx.createBiquadFilter(); s.buffer = nb; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); fl.connect(g); g.connect(P(pan, out)); env(g, t, 0.004, peak, dec); s.start(t, Math.random() * 0.5); s.stop(t + dec + 0.06); }
    function tick() { if (!ok()) return; const t = ctx.currentTime; hb.gain.setTargetAtTime(want, t, 0.6); if (want > 0 && t >= next) { tone(t + 0.02, 64, { f2: 40, peak: 0.5, a: 0.012, dec: 0.2, to: hb }); tone(t + 0.3, 60, { f2: 40, peak: 0.33, a: 0.012, dec: 0.18, to: hb }); next = t + (want > 0.5 ? 0.8 : 0.95); } }
    document.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {}); });
    return { unlock, get on() { return on; }, set(v) { on = !!v; sp('hi:sfx', on ? '1' : '0'); if (on) unlock(); else if (ctx) { want = 0; ctx.suspend().catch(() => {}); } },
      heart(g) { want = on && g >= 4 && $('.vn') ? (g >= 5 ? 0.55 : 0.4) : 0; },
      click() { if (!ok()) return; const t = ctx.currentTime; tone(t, 2300, { f2: 1500, peak: 0.14, dec: 0.06 }); burst(t, { f: 5000, peak: 0.04, dec: 0.02 }); },
      tick(out2) { if (!ok()) return; const t = ctx.currentTime; tone(t, out2 ? 1568 : 1318, { type: 'triangle', peak: 0.11, dec: 0.05 }); tone(t + 0.06, out2 ? 2093 : 1760, { type: 'triangle', peak: 0.09, dec: 0.08 }); },
      chime() { if (!ok()) return; const t = ctx.currentTime; [[1318.5, 0], [1975.5, 0.11], [2637, 0.22]].forEach(([f, o]) => { tone(t + o, f, { type: 'triangle', peak: 0.12, dec: 0.9 }); tone(t + o, f * 2.01, { peak: 0.03, dec: 0.4 }); }); burst(t, { f: 4200, type: 'bandpass', q: 3, peak: 0.05, dec: 0.03 }); },
      rustle() { if (!ok()) return; const t = ctx.currentTime; for (let i = 0; i < 5; i++) burst(t + i * 0.035, { f: 2200 + i * 300, type: 'bandpass', q: 0.6, peak: 0.045, dec: 0.06 }); },
      near() { if (!ok()) return; const t = ctx.currentTime; hb.gain.setTargetAtTime(0.03, t, 0.05); for (let i = 0; i < 4; i++) { const tt = t + 0.12 + i * 0.29, pan = -0.85 + i * 0.5; burst(tt, { f: 170, type: 'lowpass', peak: 0.5, dec: 0.13, pan }); tone(tt, 58, { f2: 42, peak: 0.26, dec: 0.12, pan }); }
        const tl = t + 1.3; tone(tl, 950, { type: 'square', peak: 0.04, dec: 0.025, pan: 0.75 }); burst(tl, { f: 2200, type: 'bandpass', q: 4, peak: 0.11, dec: 0.03, pan: 0.75 }); burst(tl + 0.07, { f: 3200, type: 'bandpass', q: 5, peak: 0.07, dec: 0.02, pan: 0.75 }); } };
  })();
  /* ---------- one-time overlays inside the story view ---------- */
  function layer(r, cls, html) { let el = r.querySelector(':scope > .' + cls); if (!el) { el = h('div', { class: cls, 'aria-hidden': 'true' }); if (html) el.innerHTML = html; r.append(el); } return el; }
  const anim = (el, kf, o) => el && el.animate ? el.animate(mo() ? kf : [kf[0], kf[kf.length - 1]], mo() ? o : { duration: Math.min(260, o.duration || 260), fill: o.fill }).finished.catch(() => {}) : Promise.resolve();
  /* ---------- @NEAR: 1.5 s of held breath: sound ducks, footsteps cross left to right, a door latches, a shadow passes, "Hold still…" ---------- */
  function near() { const r = $('.vn'); if (!r) return; const st = r.querySelector('.vstage'); FX.near(); try { MUS.duck(1.6); } catch (e) {} r.classList.add('freeze');
    const sh = layer(st || r, 'cnshade'), ed = layer(r, 'cnedge'), w = layer(r, 'cnwhisper', '<i></i>Hold still…');
    anim(w, [{ opacity: 0, transform: 'translate(-50%,6px)' }, { opacity: 1, transform: 'translate(-50%,0)', offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0, transform: 'translate(-50%,-4px)' }], { duration: 1600 });
    anim(ed, [{ opacity: 0 }, { opacity: 0.95, offset: 0.1 }, { opacity: 0.25, offset: 0.35 }, { opacity: 0.6, offset: 0.5 }, { opacity: 0 }], { duration: 1500 });
    anim(sh, [{ transform: 'translateX(-130%)', opacity: 0 }, { transform: 'translateX(-40%)', opacity: 1, offset: 0.25 }, { transform: 'translateX(150%)', opacity: 0.8 }], { duration: 1350, easing: 'cubic-bezier(.4,0,.6,1)' });
    if (navigator.vibrate && mo()) try { navigator.vibrate([12, 280, 12, 280, 12]); } catch (e) {}
    setTimeout(() => r.classList.remove('freeze'), 1500); }
  const NEARWORD = /\b(footsteps?|door|someone|voices?|hold still|freeze|froze|knock|stairs|hallway|latch|shh+)\b/i; let nearSeen = { n: -1, c: 0 }; const nearDone = new WeakSet();
  /* ---------- per page: interlude shift and @NEAR (the time flips on the scene card itself) ---------- */
  function page(r, e, paras, i) { if (!r || !e) return;
    const inter = e.kind === 'interlude'; if (r.classList.contains('inter') !== inter) { r.classList.toggle('inter', inter); if (inter) { const who = (/INTERLUDE\s*[—-]\s*(\w+)/.exec(e.prose || '') || [])[1]; layer(r, 'cngrain'); layer(r, 'cnwarm'); const lb = layer(r, 'cnilabel'); lb.textContent = 'Interlude' + (who ? ' · ' + who.charAt(0) + who.slice(1).toLowerCase() : ''); FX.rustle(); } }
    const last = [...S.log].reverse().find((x) => x.kind === 'scene'); const sc = S.scene || {};
    if (nearSeen.n !== sc.n) nearSeen = { n: sc.n, c: sc.near || 0 };
    if (e === last && (sc.near || 0) > nearSeen.c && !nearDone.has(e)) { const q = paras && paras[i]; const hit = q && NEARWORD.test(q.raw || ''); const lastPage = !paras || i >= paras.length - 1;
      if (hit || lastPage) { nearDone.add(e); nearSeen.c = sc.near || 0; setTimeout(near, 350); } } }
  /* ---------- choice chips: intent glow, spring into the thumb zone, a glass click ---------- */
  const INTENT = { heat: 'heat', romance: 'heat', nerve: 'heat', story: 'story', wit: 'story', hands: 'heart', heart: 'heart', slice: 'heart' };
  const SPR = (() => { let x = 1, v = 0; const o = []; for (let k = 0; k < 36; k++) { const a = -190 * x - 15 * v; v += a / 40; x += v / 40; o.push(x); } o[35] = 0; return o; })();
  function chips(ch) { if (!ch) return; let n = 0; for (const b of ch.querySelectorAll('.vopt:not(.vx)')) { const it = INTENT[b.getAttribute('data-t')] || (b.classList.contains('vsec') ? null : 'story'); if (it) b.classList.add('in-' + it);
      if (b.animate && mo()) b.animate(SPR.map((p, k) => ({ transform: `translateY(${(p * 30).toFixed(2)}px) scale(${(1 - p * 0.06).toFixed(4)})`, opacity: Math.min(1, k / 7) })), { duration: 740, delay: n++ * 65, easing: 'linear', fill: 'backwards' }); }
    if (!ch.dataset.fx) { ch.dataset.fx = '1'; ch.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) FX.click(); }, { passive: true }); } FX.rustle(); }
  /* ---------- voice bar: a small level meter beside her name while her clip plays ---------- */
  document.addEventListener('hi:vo', (ev) => { const n = $('.vn .vbox .vname'); if (!n) return; let bar = n.querySelector('.cnvo'); if (!bar) { bar = h('span', { class: 'cnvo', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')); n.append(bar); } bar.classList.add('on'); clearTimeout(bar._t); bar._t = setTimeout(() => bar.classList.remove('on'), Math.max(400, ((ev.detail || {}).d || 1) * 1000)); });
  /* ---------- multi close-up strip: in a scene with several women, the recent close-ups of the others slide in beside the main one; tap one to bring it forward.
     Every picture shown is one the page already chose for this scene and passes the same check (E.icShowOK) right now. ---------- */
  function strip(stage, P) { const old = stage.querySelector('.cnstrip'); const main = P && P.ic; const women = (S.scene.here || []).filter((x) => GAME.romance.includes(x));
    if (!main || women.length < 2 || S.set.cg === false || E.minorNear(S) || !E.icShowOK(S, main[3])) { if (old) old.remove(); return; }
    const seen = new Map(); for (const e of [...S.log].reverse()) { if (e.kind !== 'scene' || e.d !== S.clock.day) break; if (e.ic && e.ic[1] !== main[1] && !seen.has(e.ic[1].split('-')[0]) && E.icShowOK(S, e.ic[3])) { const w = e.ic[1].split('-')[0]; if (women.includes(w) && w !== main[1].split('-')[0]) seen.set(w, e.ic); } if (seen.size >= 2) break; }
    const key = main[1] + '|' + [...seen.values()].map((x) => x[1]).join(','); if (old && old.dataset.k === key) return; if (old) old.remove(); if (!seen.size) return;
    const panel = (ic2, big) => { const sh = ((GAME.pics || {}).sheets || {})[ic2[1] + '.webp'] || {}; const [fx, fy] = sh.fc || [0.5, 0.36]; const im = h('img', { alt: '', style: `object-position:${Math.round(fx * 100)}% ${Math.round(fy * 100)}%` }); PIC.set(im, GAME.artDir + ic2[1] + '.webp', 0);
      return h('button', { class: 'cnpanel' + (big ? ' big' : ''), 'aria-label': 'Close-up of ' + nameOf(ic2[1].split('-')[0]), onclick: (ev) => { ev.stopPropagation(); FX.click(); const was = stage.querySelector('.cnstrip.full'); stage.querySelector('.cnstrip').classList.toggle('full', !was); ev.currentTarget.classList.toggle('pick'); } }, im); };
    const el = h('div', { class: 'cnstrip', 'data-k': key }, ...[...seen.values()].map((x) => panel(x, false))); stage.append(el); FX.rustle();
    if (el.animate && mo()) [...el.children].forEach((c, k) => c.animate(SPR.map((p) => ({ transform: `translateX(${(p * 120).toFixed(1)}%)` })), { duration: 760, delay: 200 + k * 90, easing: 'linear', fill: 'backwards' })); }
  /* ---------- invite ticket: the reservation as a card, with the keycard chime ---------- */
  function ticket(code, at, fee, who) { const pl = GAME.places[code] || {}; const bg = E.bgFor(S, code, S.clock.min, S.clock.day);
    const im = h('img', { alt: '' }); if (bg) { if (PIC.owns(bg.src)) PIC.set(im, bg.src, 0); else im.src = bg.src; }
    const t = h('div', { class: 'cnticket', role: 'status', onclick: () => t.remove() }, h('div', { class: 'tk' }, h('div', { class: 'im' }, im), h('span', { class: 'stamp' }, 'CONFIRMED'),
      h('div', { class: 'bd' }, h('b', {}, (pl.name || 'Plan').replace(/\s*\(.*\)$/, '')), h('div', { class: 'rw' }, h('span', {}, E.hhmm(at)), h('span', {}, 'Confirmed'), fee ? h('span', {}, '¥' + fee.toLocaleString('en')) : null), h('div', { class: 'who' }, (who || []).map(nameOf).join(' · ')))));
    seq(() => { FX.chime(); document.body.append(t); setTimeout(() => t.classList.add('on'), 30); setTimeout(() => t.classList.add('ok'), 600); setTimeout(() => t.remove(), 4200); }); }
  /* ---------- map: the sky over the header, rings where she is, the route arc to the chosen pin ---------- */
  function skyEl(head) { if (!head) return head; const m = S.clock.min % 1440, w = wxNow(S.clock.day, S.clock.min); head.dataset.sky = m >= 1140 || m < 300 ? 'night' : m >= 990 ? 'dusk' : m < 420 ? 'dawn' : 'day'; head.classList.toggle('rainy', w === 'rain'); return head; }
  function route(box, from, to, label) { if (!box || !from || !to) return; const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'cnroute'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('preserveAspectRatio', 'none');
    const [x1, y1] = from, [x2, y2] = to, mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, cx = mx - (dy / L) * L * 0.3, cy = my + (dx / L) * L * 0.3 - 6;
    const d = `M${x1} ${y1}Q${cx.toFixed(2)} ${cy.toFixed(2)} ${x2} ${y2}`; const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'rt'); const g = document.createElementNS(NS, 'path'); g.setAttribute('d', d); g.setAttribute('class', 'rg'); s.append(g, p); box.append(s);
    const dot = h('i', { class: 'cntrav' }); box.append(dot); p.style.strokeDasharray = '1 8';
    requestAnimationFrame(() => { if (!s.isConnected) return; let len = 0; try { len = p.getTotalLength(); } catch (e) {} if (!len) return; g.style.strokeDasharray = len; g.style.strokeDashoffset = mo() ? len : 0; g.getBoundingClientRect(); g.style.transition = mo() ? 'stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)' : 'none'; g.style.strokeDashoffset = 0;
      const t0 = performance.now(); const step = (t) => { if (!dot.isConnected) return; const q = Math.min(1, (t - t0) / 1200), e = 1 - Math.pow(1 - q, 3), pt = p.getPointAtLength(len * e); dot.style.left = pt.x + '%'; dot.style.top = pt.y + '%'; if (q < 1) requestAnimationFrame(step); }; mo() ? requestAnimationFrame(step) : step(t0 + 2000); });
    if (label) { const lb = h('span', { class: 'cnrtlbl', style: `left:${cx}%;top:${Math.max(4, cy)}%` }, label); box.append(lb); } }
  /* ---------- the card queue: one full-screen card at a time (r3.2.0 owner: "no overlapping transitions between scenes or days").
     A day card, an arrival, a story card or a ticket owns the screen while it shows; the next card waits for it, and a scene card
     that would only repeat the arrival is skipped. Every card removes itself (the longest is 4.2 s), so a wait never hangs; 9 s is only a safety net. ---------- */
  const BLOCK = '.dayov,.arrive,.cnticket,.vcard.cg';
  const showing = (sel = BLOCK) => [...document.querySelectorAll(sel)].some((el) => el.isConnected && !el.classList.contains('out'));
  function seq(fn, skip, max = 9000) { const t0 = Date.now(); const go = () => { if (!showing()) return fn(); if (Date.now() - t0 > max) return skip ? skip() : fn(); setTimeout(go, 120); }; go(); }
  const clear = (sel) => document.querySelectorAll(sel).forEach((x) => x.remove());
  return { FX, page, chips, strip, ticket, skyEl, route, seq, showing, clear };
})();
