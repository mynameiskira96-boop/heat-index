/* HEAT INDEX app: the one place that holds the running game, moves between screens and boots the page. */
(function (U) {
  const E = HI.E;
  U.app = { S: null, pages: [], slot: null, tier: HI.IO.pref('tier') || 'standard', writer: false, cur: null, busy: false, fail: null, delta: null, log: false, screen: null };
  U.go = function (name) {
    const A = U.app; const draw = U.screens[name]; if (!draw) return;
    if (name !== 'gate' && name !== 'title' && name !== 'newgame' && name !== 'load' && name !== 'labsetup' && !A.S) name = 'title';
    const same = A.screen === name; A.screen = name; const el = U.screens[name](); if (!same) { el.classList.add('enter'); window.scrollTo(0, 0); } U.mount(el);
  };
  const seed = () => Date.now().toString(36) + Math.floor(Math.random() * 1e9).toString(36);
  function begin(S, slot, pages) { Object.assign(U.app, { S, slot, pages: pages || [], cur: (pages || []).length, busy: false, fail: null, delta: null, log: false }); }
  U.save = function () { const A = U.app; if (A.S && A.slot != null) HI.IO.save(A.slot, A.S, A.pages); };
  U.startNew = function (slot) { begin(E.newGame(seed()), slot); U.save(); U.go('hub'); };
  /* lab memory on this phone: the setups tried (for coverage) and up to six saved presets */
  U.labList = (k) => { try { return JSON.parse(HI.IO.pref(k) || '[]'); } catch (e) { return []; } };
  U.startLab = function (setup) {
    const tried = U.labList('labTried'); tried.push(E.labKey(setup)); HI.IO.pref('labTried', JSON.stringify([...new Set(tried)].slice(-300)));
    begin(E.newLab(seed(), setup), 'lab'); U.play(E.offers(U.app.S)[0]);
  };
  U.loadSlot = async function (slot) {
    const o = await HI.IO.load(slot); if (!o) return U.toast('That save could not be read.');
    try { begin(E.rebuild(o.ledger), slot, o.pages); } catch (e) { return U.toast('That save could not be read.'); }
    U.go('hub');
  };
  U.play = function (row) {
    const A = U.app; if (!row || A.S.scene) return;
    if (row.kind === 'event' && !row.who.length) { A.pending = row; return U.go('company'); }
    if (row.kind === 'dateplan') { A.dateHer = null; return U.go('date'); }
    E.openRow(A.S, row); A.pages.push({ k: 'h', text: A.S.scene.title, L: A.S.ledger.length }); A.cur = A.pages.length; A.delta = null; U.save(); U.go('scene');
  };
  async function boot() {
    try { const r = await HI.IO.init(); U.app.writer = r.writer; } catch (e) { U.app.writer = false; }
    U.go(HI.IO.pref('adult') === '1' ? 'title' : 'gate');
  }
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot(); }
})(HI.UI);
