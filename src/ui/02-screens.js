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
    step = 'drawing the screen'; closeCard(); render(); resume(); keepNow(); /* r3.0.2: a save already at the Volume 1 ending keeps its copy now */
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
async function trailExport() { const t = IO.trailGet(); if (!t.length) return { ok: false }; const lastLab = /SCENE LAB \(a standalone scene/.test((t[t.length - 1] || {}).prompt || ''); /* r3.0.0: named from the trail itself (it was named from the open save, so a lab trail exported from a story save said "day…") */ return IO.download('heat-index-trail-' + (lastLab || (S && S.lab) ? 'lab' : 'day' + (S ? S.clock.day : '')) + '.json', JSON.stringify({ format: 'HEATINDEX-TRAIL', game: GAME.id, build: APPV, at: new Date().toISOString(), entries: t }, null, 1)); }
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
function unread() { if (!S) return 0; let seen = 0; try { seen = +IO.local.getItem('hi:seen:' + S.slot) || 0; } catch (e) {} return Math.max(0, E.inbox(S).filter((m) => m.from !== 'yash').length - seen); }
function markRead() { try { IO.local.setItem('hi:seen:' + S.slot, String(E.inbox(S).filter((m) => m.from !== 'yash').length)); } catch (e) {} }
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
  if (S.flow === 'volumeEnd') return setMenu([h('div', { class: 'note' }, 'Volume 1, Closing Time, is complete.'), h('ul', { class: 'small' }, ...E.epilogueFacts(S).map((t) => h('li', {}, t))), h('p', { class: 'muted small' }, 'Volume 2 arrives in a later release and carries on from this save. Until then you can keep living in the world to the end of July: the map, texts, free scenes and the summer, with no new main story.'), h('button', { class: 'primary wide', onclick: () => { keepNow(); if (E.startRoam(S)) { addEntry({ kind: 'note', text: 'Free roam: the world carries on to 31 July.' }); persist(); next(); } } }, 'Keep living (to 31 July)'), h('button', { class: 'wide', onclick: title }, 'Title screen')]); /* r3.0.0; r3.0.1 free roam */
  if (S.flow === 'releaseEnd') { if (S.clock.day + 1 <= (E.lastDay(S) || 1e9)) { S.flow = 'dayEnd'; return showFlow(); } return setMenu([h('div', { class: 'note' }, S.flags.freeRoam ? 'That is the end of free roam: the summer of Volume 1 ends on 31 July. Volume 2 carries on from this save in a later release.' : 'That is as far as this release goes. The rest arrives in the next release. Your game is saved and will carry on from here.'), h('button', { class: 'wide', onclick: title }, 'Title screen')]); }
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

