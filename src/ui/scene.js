/* HEAT INDEX scene: the visual-novel view. Tap through the lines, then choose. The page asks the writer for each turn,
   checks it, and only the option the player picks changes the save. */
(function (U) {
  const { h } = U; const E = HI.E;
  const DIRICON = { heart: '♥', heat: '🔥', friend: '☺', enemy: '✖', risk: '⚠', leave: '' };
  const SAYDIRS = [['care', '♥ Sweet'], ['tease', '🔥 Flirt'], ['dirty', '🔥 Dirty'], ['warm', '☺ Friendly'], ['cold', '✖ Cold']];
  let ctrl = null; /* the writer call in flight, so it can be cancelled */
  let job = 0; /* its number: a call that was undone or left behind may still answer late, and must not touch the page */
  const drop = () => { if (ctrl) ctrl.abort(); ctrl = null; job++; };

  /* a page records the ledger length when it was written, so a rewind can drop exactly the lines after it */
  const page = (o) => { o.L = U.app.S.ledger.length; U.app.pages.push(o); };

  U.turn = async function (note) {
    const A = U.app; const S = A.S; if (!S.scene || A.busy) return;
    const mine = ++job; A.busy = true; A.fail = null; U.go('scene');
    ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const call = (prompt) => (mine !== job ? Promise.reject({ code: 'cancelled' }) : A.writer ? HI.IO.write(prompt, A.tier, ctrl && ctrl.signal) : Promise.resolve(E.stubWriter(S)));
    try {
      const res = await E.runTurn(S, A.pages, call);
      if (mine !== job || A.S !== S || !S.scene) return; /* the player left while the writer worked */
      if (!res.ok) { A.fail = { kind: 'refused', notes: res.violations.map((v) => v.note) }; return; }
      A.cur = A.pages.length;
      for (const l of res.parsed.lines) page(Object.assign({}, l));
      E.commitTurn(S, res.parsed); U.save();
    } catch (e) {
      if (mine === job) A.fail = e && (e.code === 'cancelled' || e.name === 'AbortError') ? { kind: 'cancelled' } : { kind: 'error', notes: [(e && e.message) || 'The writer did not answer.'] };
    } finally { if (mine === job) { A.busy = false; ctrl = null; if (U.app.screen === 'scene') U.go('scene'); } }
  };

  U.pick = function (opt, typedTag) {
    const A = U.app; const S = A.S; if (!S.scene || A.busy) return; const typed = typeof opt === 'string';
    if (!typed && opt.tag === 'leave') { E.commitPick(S, opt); return U.endScene(); }
    page({ k: 'p', text: typed ? opt : opt.text });
    const evs = E.commitPick(S, opt, typedTag); A.delta = E.deltaLine(evs); U.save(); U.turn();
  };

  U.stop = function () {
    const S = U.app.S; if (!S.scene || S.scene.stopped) return;
    page({ k: 'p', text: 'Stop. Let\'s stop here.' });
    E.push(S, { t: 'pick', tag: 'stop', text: 'He asks to stop; they stop, and stay close.' }); U.save(); U.turn();
  };

  U.endScene = function () {
    const A = U.app; const S = A.S; drop(); A.busy = false; A.fail = null;
    const from = S.ledger.length; E.closeScene(S); const line = E.deltaLine(S.ledger.slice(from).filter((e) => e.t === 'stage' || e.t === 'stance' || e.t === 'pstate' || (e.t === 'meter' && Math.abs(e.n) >= 3)));
    page({ k: 'h', text: '— end of scene —' }); A.cur = A.pages.length; A.delta = null; U.save(); U.go('hub'); if (line) U.toast(line, 4200);
  };

  U.rewind = function () {
    const A = U.app;
    const S2 = E.rewind(A.S); if (!S2) return U.toast('Nothing to rewind in this scene.');
    drop();
    A.S = S2; A.pages = A.pages.filter((p) => p.L < S2.ledger.length); A.cur = A.pages.length; A.fail = null; A.delta = null; A.busy = false;
    U.save(); U.go(S2.scene ? 'scene' : 'hub');
  };

  /* the picture follows whoever last spoke, acted or texted; narration and thoughts keep the last one */
  const shown = (id) => !!(id && id !== 'yash' && HI.cast[id] && HI.cast[id].role !== 'child'); /* no art yet: her drawn card */
  function speakerOf(pages, at, sc) {
    for (let i = at; i >= 0; i--) { const p = pages[i]; if (!p || p.k === 'h') break; if ((p.k === 's' || p.k === 'a' || p.k === 'x') && shown(p.who)) return p; }
    const id = [E.target({ scene: sc }), sc.lead, ...sc.who].find(shown);
    return id ? { who: id, mood: 'neutral' } : null;
  }

  function options(S) {
    const sc = S.scene;
    if (sc.end) return h('div.opts', {}, h('button.opt.primary', { onclick: U.endScene }, 'Let the scene end'));
    const list = (sc.opts || []).map((o) => {
      const odds = E.exposureOdds(S, o.tag); /* only the risk shows; how she takes it is found out after */
      const T = E.TAGS[o.tag] || {};
      return h('button.opt.t-' + o.tag + '.d-' + (T.dir || 'friend'), { onclick: () => U.pick(o) }, h('span', {}, o.text),
        h('small.chips', {}, h('em', {}, `${DIRICON[T.dir] || ''} ${T.label || o.tag}`), odds ? h('strong', {}, ` · ${odds}% seen`) : ''));
    });
    let dir = U.app.sayDir || 'care';
    const dirs = h('div.saydirs', {}); const drawDirs = () => dirs.replaceChildren(...SAYDIRS.map(([k, l]) => h('button' + (k === dir ? '.on' : ''), { onclick: () => { dir = U.app.sayDir = k; drawDirs(); } }, l)));
    drawDirs();
    const inp = h('input', { type: 'text', placeholder: 'Or say or do something yourself…', enterkeyhint: 'send', maxlength: 300 });
    const send = () => { const t = inp.value.trim(); if (!t) return; const v = E.checkTyped(S, t); if (v.length) return U.toast(v[0].note, 4200); U.pick(t, dir); };
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
    return h('div.opts', {}, list, dirs, h('div.say', {}, inp, h('button', { onclick: send }, 'Say')));
  }

  function failView(f) {
    const msg = f.kind === 'refused' ? 'The writer drafted something this game does not go to, twice. Nothing was saved.' : f.kind === 'cancelled' ? 'Stopped.' : 'The writer did not answer.';
    return h('div.box.fail', {}, h('p', {}, msg), (f.notes || []).slice(0, 2).map((n) => h('small', {}, n)),
      h('div.row2', {}, h('button', { onclick: () => U.turn() }, 'Try again'), h('button', { onclick: U.rewind }, 'Rewind'), h('button', { onclick: U.endScene }, 'Leave')));
  }

  function logView(A) {
    const close = () => { A.log = false; U.go('scene'); };
    return h('div.log', { onclick: (e) => { if (e.target.classList.contains('log')) close(); } },
      h('div.logbox', {}, h('div.grab', {}), A.pages.slice(-60).map((p) => U.line(p, { log: true })), h('button', { onclick: close }, 'Close')));
  }

  /* the first line of the scene now playing: the page after its last scene marker */
  function sceneStart(pages, at) { for (let i = at; i >= 0; i--) if (pages[i] && pages[i].k === 'h') return i + 1; return 0; }

  U.screens.scene = function () {
    const A = U.app; const S = A.S; const sc = S.scene; if (!sc) return U.screens.hub();
    if (A.cur == null || A.cur > A.pages.length) A.cur = A.pages.length;
    const waiting = A.cur < A.pages.length; const p = waiting ? A.pages[A.cur] : null;
    const needTurn = !A.busy && !A.fail && !waiting && !sc.end && !(sc.opts || []).length;
    if (needTurn) setTimeout(() => U.turn(), 0);
    const at = waiting ? A.cur : A.pages.length - 1; const last = A.pages[A.pages.length - 1];
    const sp = speakerOf(A.pages, at, sc);
    const cg = U.cgSrc(S); const bg = cg || U.bgSrc(sc.place, sc.mood); const place = HI.places[sc.place];
    /* step through the lines already written: back one, or on to the next (tapping the stage works too) */
    const canBack = !A.busy && at - 1 >= sceneStart(A.pages, at);
    const back = (e) => { e.stopPropagation(); if (!canBack) return; A.cur = at - 1; A.delta = null; U.go('scene'); };
    const next = () => { if (waiting) { A.cur++; U.go('scene'); } };
    const onStage = (e) => { if (!e.target.closest('button, input, header, .log, .opts')) next(); };
    const nav = (label) => h('div.nav', {}, h('button.step' + (canBack ? '' : '.off'), { onclick: back, 'aria-label': 'Previous line' }, '‹ Back'), h('span.more', {}, label));
    const box = waiting ? h('div.box.line', { onclick: next }, U.line(p), nav(A.cur + 1 < A.pages.length ? 'tap ›' : 'tap to choose ›'))
      : A.busy ? h('div.box.line.wait', {}, h('p', {}, h('span.dots', {}, h('i'), h('i'), h('i')), ' writing'), h('button.ghost', { onclick: () => ctrl && ctrl.abort() }, 'Cancel'))
        : A.fail ? failView(A.fail)
          : (sc.opts || []).length || sc.end ? h('div', {}, h('div.box.line.still', {}, U.line(last && last.k !== 'h' ? last : null), nav('choose ↓')), options(S)) : null;
    return h('div.screen.scene' + (S.lab ? '.lab' : ''), { onclick: onStage },
      U.layer('bg', bg, null, cg ? 'bgimg.cg' : 'bgimg'),
      U.layer('fig', sp && !cg ? U.spriteSrc(sp.who, sp.mood) : null, sp && !cg ? sp.who : null, 'spr'),
      h('header.top', {}, h('div', {}, h('b', {}, sc.title), h('small', {}, place ? place.name : '', sc.heatCap ? ` · ${'♥'.repeat(sc.heatCap)}` : '', sc.stopped ? ' · stopped' : '')),
        h('div.tools', {}, h('button', { onclick: () => { A.log = true; U.go('scene'); }, title: 'Story so far' }, 'Log'),
          h('button', { onclick: U.rewind, title: 'Undo your last choice' }, '↺ Undo'),
          sc.heatCap >= 2 && !sc.stopped ? h('button.stop', { onclick: U.stop }, 'Stop') : null)),
      h('div.bottom', {}, A.delta && !waiting ? h('p.delta', {}, A.delta) : null, box),
      A.log ? logView(A) : null);
  };
})(HI.UI);
