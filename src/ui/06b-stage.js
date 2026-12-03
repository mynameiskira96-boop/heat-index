/* r3.2.0 "Stage & bodies" (claude/UI-REVAMP.md, owner 2026-12-02): the look of the story stage as one module.
   It only READS the world (clock, weather, place, the turn's heat, who is on stage) and draws; it decides no fact and writes nothing to the save.
   Parts: light layer · heat grammar · camera push + finger parallax · photo mode · smooth picture swaps · GPU breathing · tap-to-inspect pill.
   Motion off or Reduce Motion: no parallax, no breathing, no pulses; swaps become plain dissolves. */
const STG = (() => {
  const mo = () => motionOn();
  /* ---------- light: chosen from the world, never from a switch ---------- */
  function lightFor(code, min, day) { const m = ((min % 1440) + 1440) % 1440, night = m >= 1140 || m < 300, dusk = m >= 990 && m < 1140, pl = GAME.places[code] || {};
    const storm = ((GAME.cal || {}).weatherFixed || {})[day] === 'storm';
    if ((S && S.scene && S.scene.event === 'B-11') || (storm && night && !pl.outdoor)) return 'candle'; /* the blackout of B-11: the storm night indoors */
    if (night) return NEON.has(code) || (pl.outdoor && wxNow(day, min) === 'rain') ? 'neon' : 'night';
    if (dusk) return 'dusk';
    if (monthOf(day) === 4 && m >= 360) return 'sakura';
    return ''; }
  function light(stage, code, min, day) { let L = stage.querySelector('.vlight'); if (!L) { L = h('div', { class: 'vlight', 'aria-hidden': 'true' }, h('i', { class: 'la' }), h('i', { class: 'lb' }), h('i', { class: 'lc' })); stage.querySelector('.vbg').after(L); }
    const k = lightFor(code, min, day); if (L.dataset.l !== k) L.dataset.l = k; stage.dataset.l = k; }
  /* ---------- heat grammar: 1 (none) … 5 (peak), from the turn's own heat ---------- */
  function grade(e, pk) { const hx0 = e && e.kind === 'scene' ? (e.hx != null ? e.hx : e.heat >= 2 ? 2 : e.heat || 0) : 0; return pk ? 5 : [1, 2, 3, 4][Math.max(0, Math.min(3, hx0 | 0))]; }
  let G = 1; function heat(r, g) { G = g; if (r.dataset.g !== String(G)) r.dataset.g = G; try { CIN.FX.heart(G); } catch (e) {} }
  /* ---------- camera: heat push, inspect shift, finger parallax (one rAF while something moves) ---------- */
  const cam = { x: 0, y: 0, ix: 0, tx: 0, ty: 0, raf: 0, st: null };
  function camGo() { if (cam.raf) return; const step = () => { const st = cam.st; if (!st || !st.isConnected) { cam.raf = 0; return; } const k = mo() ? 0.14 : 1; cam.x += (cam.tx + cam.ix - cam.x) * k; cam.y += (cam.ty - cam.y) * k;
      st.style.setProperty('--px', cam.x.toFixed(2)); st.style.setProperty('--py', cam.y.toFixed(2));
      if (Math.abs(cam.tx + cam.ix - cam.x) + Math.abs(cam.ty - cam.y) > 0.01) cam.raf = requestAnimationFrame(step); else cam.raf = 0; }; cam.raf = requestAnimationFrame(step); }
  /* ---------- photo mode: long-press the stage, or swipe the text box down; any tap brings the chrome back ---------- */
  function photo(on) { const r = $('.vn'); if (!r) return; r.classList.toggle('pmode', on); if (on) inspectClose(); }
  /* ---------- binding: the stage's own gestures (taps still turn the page through vnTap) ---------- */
  let down = null, lp = 0, eat = false, winBound = false;
  function bind(stage) { cam.st = stage; if (stage.dataset.bound) return; stage.dataset.bound = '1';
    stage.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, moved: false }; eat = false; clearTimeout(lp); lp = setTimeout(() => { if (down && !down.moved) { eat = true; photo(true); } }, 560); });
    if (!winBound) { winBound = true; /* once for the page: the stage is rebuilt with each story view, these follow cam.st */
      window.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!down.moved && Math.hypot(dx, dy) > 9) { down.moved = true; clearTimeout(lp); } if (down.moved && mo() && cam.st) { const w = cam.st.clientWidth || 390, hh = cam.st.clientHeight || 600; cam.tx = Math.max(-1, Math.min(1, dx / (w * 0.5))); cam.ty = Math.max(-1, Math.min(1, dy / (hh * 0.5))); camGo(); } }, { passive: true });
      const up = () => { if (down && down.moved) eat = true; down = null; clearTimeout(lp); cam.tx = 0; cam.ty = 0; camGo(); };
      window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); }
    stage.addEventListener('click', (e) => { const r = $('.vn'); if (eat) { eat = false; e.stopPropagation(); return; } /* the click after a long-press or a drag is not a tap */ if (r && r.classList.contains('pmode')) { e.stopPropagation(); photo(false); return; } if (insp && !insp.contains(e.target)) { e.stopPropagation(); inspectClose(); return; } /* a tap beside the open pill only closes it */ if (inspectHit(stage, e)) e.stopPropagation(); }, true);
    const root = stage.parentNode; if (root && !root.dataset.photoBound) { root.dataset.photoBound = '1'; let sy = null; root.addEventListener('pointerdown', (e) => { const b = e.target.closest && e.target.closest('.vbox'); sy = b && b.scrollTop <= 0 ? e.clientY : null; }); root.addEventListener('pointerup', (e) => { if (sy != null && e.clientY - sy > 60) photo(true); sy = null; });
      root.addEventListener('click', (e) => { if (root.classList.contains('pmode') && !e.target.closest('.vstage')) { e.stopPropagation(); photo(false); } }, true); } }
  /* ---------- smooth swaps: the old picture stays on top and dissolves (280 ms, a little drift and bloom) once the new one has loaded ---------- */
  function swap(sl) { const im = sl.img, gh = sl.ghost; if (!gh || !im.currentSrc || !im.complete || !im.naturalWidth || !sl.shot || sl.shot === 'gone') return; const tok = (sl.swapTok = (sl.swapTok || 0) + 1);
    gh.getAnimations && gh.getAnimations().forEach((a) => a.cancel()); gh.src = im.currentSrc; gh.style.opacity = '1';
    let done = false; const go = () => { if (done || tok !== sl.swapTok) return; done = true; im.removeEventListener('load', go); requestAnimationFrame(() => { if (tok !== sl.swapTok) return;
        if (gh.animate && mo()) { gh.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-4px)' }], { duration: 280, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' }); sl.mv.animate && sl.mv.animate([{ filter: 'brightness(1.16)' }, { filter: 'brightness(1)' }], { duration: 320, easing: 'ease-out' }); }
        else if (gh.animate) gh.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }); else gh.style.opacity = '0'; }); };
    im.addEventListener('load', go); setTimeout(go, 1400); }
  /* ---------- GPU breathing: a tiny WebGL shader per slot moves chest and shoulders only; hips and legs stay anchored.
     Only the six romance women breathe this way; everyone else keeps the plain picture. Cadence and depth follow the heat grammar. ---------- */
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float ph,amp,cx;void main(){float y=v.y,x=v.x,b=.5-.5*cos(ph);'
    + 'float chest=smoothstep(.10,.22,y)*(1.-smoothstep(.30,.46,y)),up=1.-smoothstep(.26,.48,y);'
    + 'float dy=amp*b*(.55*up+.6*chest),dx=-amp*b*1.1*(x-cx)*chest;'
    + 'float w=smoothstep(.10,.28,abs(x-cx))*(1.-smoothstep(.25,.6,y));dx+=amp*.35*sin(ph*.37+y*9.)*w;'
    + 'gl_FragColor=texture2D(t,vec2(x+dx,y+dy));}';
  const B = { list: new Set(), raf: 0, ph: 0, amp: 0.002, per: 4.6, last: 0, bad: false };
  const AMP = [0.0045, 0.0055, 0.0068, 0.0082, 0.0098], PER = [4.6, 4.0, 3.3, 2.7, 2.2];
  function glOf(sl) { if (sl.gl !== undefined) return sl.gl; sl.gl = null; if (B.bad) return null;
    try { const cv = h('canvas', { class: 'vgl', 'aria-hidden': 'true' }); const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!gl) { B.bad = true; return null; }
      const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('shader'); return o; };
      const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('link'); gl.useProgram(p);
      const bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); const al = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(al); gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
      const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.clearColor(0, 0, 0, 0);
      sl.gl = { cv, gl, u: { ph: gl.getUniformLocation(p, 'ph'), amp: gl.getUniformLocation(p, 'amp'), cx: gl.getUniformLocation(p, 'cx') }, ready: false, src: '' };
      cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); off(sl); sl.gl = null; B.bad = true; });
      sl.img.after(cv); sl.img.addEventListener('load', () => upload(sl)); return sl.gl; } catch (e) { B.bad = true; return null; } }
  function upload(sl) { const g = sl.gl, im = sl.img; if (!g || !im.complete || !im.naturalWidth) return; if (/^data:image\/svg/.test(im.currentSrc)) { g.ready = false; g.src = ''; off(sl); return; } /* a drawn stand-in (no sheet) never breathes: WebGL would paint it black */ try { const gl = g.gl; const w = Math.min(im.naturalWidth, Math.round((sl.el.clientWidth || 300) * 2.5)), hh = Math.round(w * im.naturalHeight / im.naturalWidth);
      if (g.cv.width !== w || g.cv.height !== hh) { g.cv.width = w; g.cv.height = hh; gl.viewport(0, 0, w, hh); } gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); g.ready = true; g.src = im.currentSrc; sl.el.classList.add('glon'); draw(sl); } catch (e) { off(sl); } }
  function draw(sl) { const g = sl.gl; if (!g || !g.ready) return; const gl = g.gl; gl.uniform1f(g.u.ph, B.ph); gl.uniform1f(g.u.amp, B.amp); gl.uniform1f(g.u.cx, 0.5); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  function off(sl) { B.list.delete(sl); if (sl.el) sl.el.classList.remove('glon'); }
  function breathe(sl, id) { const want = !!id && mo() && GAME.romance.includes(id) && sl.shot && sl.shot !== 'gone' && localPref('hi:breath') !== '0';
    if (!want) { off(sl); return; } const g = glOf(sl); if (!g) return; B.list.add(sl); if (g.src !== sl.img.currentSrc) upload(sl); else if (g.ready) sl.el.classList.add('glon'); loop(); }
  function loop() { if (B.raf) return; B.last = 0; const step = (t) => { if (!B.list.size || !$('.vn') || !mo()) { B.raf = 0; for (const sl of B.list) off(sl); return; } B.raf = requestAnimationFrame(step); if (document.hidden) return;
      const dt = B.last ? Math.min(0.05, (t - B.last) / 1000) : 0; B.last = t; const i = Math.max(0, Math.min(4, G - 1)); B.amp += (AMP[i] - B.amp) * Math.min(1, dt * 0.8); B.per += (PER[i] - B.per) * Math.min(1, dt * 0.8); B.ph = (B.ph + dt * 6.2832 / B.per) % 62.832;
      for (const sl of B.list) { if (!sl.el.isConnected || !sl.shot || sl.shot === 'gone') { off(sl); continue; } draw(sl); } }; B.raf = requestAnimationFrame(step); }
  function localPref(k) { try { return IO.local.getItem(k); } catch (e) { return null; } }
  /* ---------- tap her face: the camera leans toward her, she comes forward, a small beat, and a pill with who she is right now ---------- */
  let insp = null, inspT = 0;
  function inspectHit(stage, e) { if (!vst.slots) return false; const order = [...vst.slots].sort((a, b) => (+(b.el.classList.contains('fore') || b.el.classList.contains('d-front'))) - (+(a.el.classList.contains('fore') || a.el.classList.contains('d-front'))));
    for (const sl of order) { if (!sl.id || isX(sl.id) || !GAME.chars[sl.id] || !sl.shot || sl.shot === 'gone') continue; const R = sl.el.getBoundingClientRect(); if (!R.width) continue;
      const fx = R.left + R.width * 0.5, top = R.top + R.height * 0.03, bot = R.top + R.height * (sl.shot === 'close' || sl.shot === 'mid' ? 0.2 : 0.27);
      if (Math.abs(e.clientX - fx) < R.width * 0.2 && e.clientY > Math.max(top, stage.getBoundingClientRect().top + 40) && e.clientY < bot) { inspect(stage, sl, e.clientY); return true; } }
    return false; }
  function inspect(stage, sl, tapY) { const id = sl.id, r = (S.rel || {})[id], col = colorOf(id); clearTimeout(inspT);
    for (const o of vst.slots) o.el.classList.toggle('soft', o !== sl && !!o.shot && o.shot !== 'gone'); sl.el.classList.add('insp');
    const R = sl.el.getBoundingClientRect(), W = stage.clientWidth || 390; cam.ix = Math.max(-0.6, Math.min(0.6, -((R.left + R.width / 2) - W / 2) / (W / 2) * 0.5)); camGo();
    if (sl.el.animate && mo()) sl.el.animate([{ rotate: '0deg' }, { rotate: '1.2deg', offset: 0.35 }, { rotate: '0deg' }], { duration: 650, easing: 'ease-in-out' });
    if (mo() && sl.mood) try { vnFx(stage, sl, 'shy'); } catch (e) {}
    const W2 = GAME.statWords || {}, romance = GAME.romance.includes(id);
    const desire = romance && r && W2.D ? W2.D[r.D] : '', pips = h('span', { class: 'ipips', 'aria-label': 'Heat ' + G + ' of 5' }, ...[1, 2, 3, 4, 5].map((k) => h('i', { class: k <= G ? 'f' : '' })));
    const btn = (label, icon, fn) => h('button', { class: 'ib', onclick: (ev) => { ev.stopPropagation(); inspectClose(); fn(); } }, ic(icon), label);
    const btns = [btn('Profile', 'people', () => profileSheet(id))]; if (!S.lab && E.hasContact(S, id)) btns.push(btn('Chat', 'phone', () => afterRead(threadView)(id))); if (!S.lab && romance) btns.push(btn('Invite', 'heart', () => inviteSheet(id, 'chat')));
    const pill = h('div', { class: 'vinsp', style: `--c:${col}`, role: 'dialog', 'aria-label': nameOf(id), onclick: (ev) => ev.stopPropagation() }, h('div', { class: 'ih' }, h('b', {}, nameOf(id)), h('span', {}, sl.mood && sl.mood !== 'neutral' ? sl.mood : 'here'), romance ? pips : null), desire ? h('div', { class: 'id2' }, ((U.stat || {}).D || 'Desire') + ' · ' + desire) : null, h('div', { class: 'ibr' }, ...btns));
    inspectClose(true); insp = pill; stage.append(pill); const st0 = stage.getBoundingClientRect().top, top = (tapY != null ? tapY - st0 + 64 : R.top - st0 + R.height * 0.3); pill.style.top = Math.max(56, Math.min(top, (stage.clientHeight || 600) - 150)) + 'px'; /* below her face, never over it */
    inspT = setTimeout(() => inspectClose(), 5200); }
  function inspectClose(quick) { clearTimeout(inspT); if (vst.slots) for (const o of vst.slots) o.el.classList.remove('soft', 'insp'); cam.ix = 0; camGo(); const p = insp; insp = null; if (!p) return; if (quick || !p.animate || !mo()) p.remove(); else p.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 220 }).finished.then(() => p.remove(), () => p.remove()); }
  return { light, grade, heat, bind, swap, breathe, inspectClose, get breatheOn() { return localPref('hi:breath') !== '0'; }, setBreathe(v) { try { IO.local.setItem('hi:breath', v ? '1' : '0'); } catch (e) {} if (vst.slots) for (const sl of vst.slots) breathe(sl, v && sl.shot && sl.shot !== 'gone' ? sl.id : null); } };
})();
