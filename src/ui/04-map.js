/* ---------- What now (ARCHITECTURE-WORLD §2.4): free time is one card of real choices (E.whatNow); a tap runs E.act and opens the scene. The map is a picture of who is where; nothing on it to tap. Zero calls until a scene opens. UI state only (nowPeeking, mapTab, nowUndo), never saved. ---------- */
let nowUndo = [], nowPeeking = false, mapTab = null;
function nowPeek() { nowPeeking = true; nowClose(); showFlow(); }
function nowBack() { nowPeeking = false; showFlow(); }
function nowClose() { const m = $('.wnow'); if (m) m.remove(); }
function showNow() { return REC.act('showNow', [], () => showNow_()); }
function showNow_() { S.mapOn = true; S.flow = 'closed'; nowPeeking = false; setMenu([]); drawNow(); persist(); }
function placeShort(code) { return (GAME.places[code] || {}).name ? GAME.places[code].name.replace(/\s*\(.*\)$/, '').replace(/, the Residence$/, '').replace(/^A |^The /, '') : code; }
function mapHead() {
  const wx = { rain: 'rain', cloud: 'cloudy', clear: 'clear' }[wxNow(S.clock.day, S.clock.min)] || '';
  return CIN.skyEl(h('div', { class: 'mhead' }, h('div', { class: 'mwhen' }, h('b', {}, E.hhmm(S.clock.min)), h('span', { class: 'muted small' }, E.fmtDate(S.clock.day) + (wx ? ' · ' + wx : '') + (E.weatherOf(S, S.clock.day) === 'rain' && wxNow(S.clock.day, S.clock.min) !== 'rain' ? ' (showers today)' : ''))))); } /* the sky over the header */
function nowFoot() { return h('div', { class: 'mfoot' }, h('button', { onclick: nowPeek }, ic('story'), 'Story'), h('button', { onclick: statusSheet }, ic('people'), 'People'), h('button', { onclick: phoneSheet }, ic('phone'), 'Phone'), h('button', { onclick: journalSheet }, ic('journal'), 'Journal'), h('button', { onclick: nowUndoLast, disabled: !nowUndo.length }, ic('undo'), 'Undo'), h('button', { onclick: moreSheet }, ic('menu'), 'Menu')); }
function drawNow() { /* the card: story first, then his class and plan, then each woman he knows (where she is, when he can be there), then favours; the slot's end at the bottom */
  nowClose(); if (!S || !S.mapOn || nowPeeking) return; const here = S.scene.place, rows = E.whatNow(S), k = E.slotOf(S.clock.min), order = GAME.cal.slotOrder, nk = order[order.indexOf(k) + 1];
  const when = (r) => r.at > S.clock.min + (r.mins || 0) ? 'from ' + E.hhmm(r.at) : r.mins ? r.mins + ' min' : 'here';
  const row = (cls, place, title, sub, side, op, i) => h('button', { class: 'psrow ' + cls, style: `--i:${i}`, onclick: () => nowOp(op) }, placePhoto(place || here, 'ps-th', null, 3), h('span', { class: 'ps-b' }, h('b', {}, title), sub ? h('span', { class: 'ps-w' }, sub) : null), h('span', { class: 'ps-s' }, side));
  const names = (ids) => ids.map(nameOf).join(' and ');
  const top = rows.filter((r) => r.k === 'story' || r.k === 'class' || r.k === 'plan').map((r, i) => r.k === 'story' ? row('here', r.place, '★ ' + r.title, r.title.includes(placeShort(r.place)) ? '' : placeShort(r.place), when(r), ['story', r.id], i)
    : r.k === 'class' ? row('class', r.place, r.title, r.place ? placeShort(r.place) + ' · ' + names(r.who) : 'the morning passes', r.place ? E.hhmm(r.at) : 'until noon', ['class'], i)
      : row('here', r.place, 'Plan with ' + names(r.who), placeShort(r.place), when(r), ['keep'], i));
  const her = rows.filter((r) => r.k === 'her').map((r, i) => h('button', { class: 'psrow who' + (r.why ? ' shut' : ''), style: `--c:${colorOf(r.who)};--i:${i + top.length}`, onclick: () => r.why ? toast(nameOf(r.who) + ': ' + r.why + '.') : nowOp(['meet', r.who]) }, face(r.who, 'neutral', 'md'), h('span', { class: 'ps-b' }, h('b', { style: 'color:var(--c)' }, nameOf(r.who)), h('span', { class: 'ps-w' }, (r.place ? placeShort(r.place) + (r.desc ? ' — ' : '') : '') + (r.desc || ''))), h('span', { class: 'ps-s' }, r.why || when(r))));
  const fav = rows.filter((r) => r.k === 'favour').map((r, i) => row('fav', r.place, r.label, placeShort(r.place) + ' · ' + r.len + ' min', when(r), ['favour', r.id], i));
  const sec = (label, kids) => kids.length ? h('div', { class: 'hsec' }, label ? h('div', { class: 'hs-l' }, label) : null, ...kids) : null; const ahead = E.aheadToday(S);
  const invite = !S.lab && GAME.romance.some((w) => S.rel[w] && S.rel[w].met && E.hasContact(S, w));
  const bar = h('div', { class: 'hv-bar' }, invite ? h('button', { class: 'hv-end', onclick: inviteWho }, ic('phone'), 'Invite') : null, nk ? h('button', { class: 'primary hv-map', onclick: nowSkip }, ic('hour'), 'Skip to ' + SLOTW[nk].toLowerCase()) : null, !nk || S.clock.min >= GAME.world.endDayFrom ? h('button', { class: nk ? 'hv-end' : 'primary hv-map', onclick: nowEnd }, ic('bed'), 'End the day') : null);
  const el = h('section', { class: 'wmap hv wnow', 'aria-label': 'What now' }, placePhoto(here, 'hv-bg', null, 0), h('div', { class: 'hv-shade' }),
    h('div', { class: 'hv-top' }, mapHead()),
    h('div', { class: 'hv-title' }, h('div', { class: 'hv-place' }, placeShort(here)), h('h2', {}, 'What now?'), ahead ? h('p', { class: 'hv-beat' }, ahead) : null, h('button', { class: 'mv-back', onclick: mapView }, ic('mapi'), h('b', {}, 'Who’s where'))),
    h('div', { class: 'hv-panel' }, sec('', top), sec('People', her), sec('Help out', fav), bar), nowFoot());
  document.body.append(el); }
function mapView() { /* the map as a picture: who is where right now; maps switch by tab or by the link pins */
  const old = $('.wmapv'); if (old) old.remove(); const W = GAME.world, here = S.scene.place, herePin = E.pinOf(here); if (!mapTab) mapTab = herePin ? herePin.pin[0] : 'hongo';
  const by = {}; for (const x of E.knownNow(S)) { const pin = x.place && E.pinOf(x.place); if (pin) (by[pin.key] = by[pin.key] || []).push(x); }
  const story = new Set(E.whatNow(S).filter((r) => r.k === 'story' || r.k === 'plan').map((r) => (E.pinOf(r.place) || {}).key));
  const hr = Math.floor(S.clock.min / 60) % 24, tint = hr >= 19 || hr < 5 ? ' night' : hr >= 17 ? ' dusk' : '', shape = (W.mapShape || {})[mapTab] || '2/3';
  const box = h('div', { class: 'mapbox' + tint + ((GAME.maps || {})[mapTab] ? '' : ' drawn d-' + mapTab), style: `aspect-ratio:${shape}` }); if ((GAME.maps || {})[mapTab]) box.append(h('img', { src: `${GAME.artDir}map-${mapTab}.webp`, alt: '', onerror: function () { this.remove(); box.classList.add('drawn', 'd-' + mapTab); } }));
  let n = 0; for (const [key, p] of Object.entries(W.pins)) { if (p.pin[0] !== mapTab || !E.pinShown(S, key)) continue; const ppl = (by[key] || []).filter((x) => !(p.hide || []).includes(x.id)), isHere = (p.places || [key]).includes(here); if (!isHere && !ppl.length && !story.has(key)) continue; /* only what matters now: him, the people he knows, the story */
    box.append(h('div', { class: 'mpin' + (isHere ? ' here' : '') + (story.has(key) ? ' story' : ''), style: `left:${p.pin[1]}%;top:${p.pin[2]}%;--i:${n++}` }, pinDot(isHere ? 'mpin-here' : story.has(key) ? 'mpin-plan' : 'mpin'), h('span', { class: 'lbl' }, p.name), ppl.length ? h('span', { class: 'who' }, ...ppl.slice(0, 4).map((x) => h('i', { style: `--c:${colorOf(x.id)}` }, nameOf(x.id)[0]))) : null)); }
  for (const [onMap, target, x, y] of W.links || []) if (onMap === mapTab && target !== mapTab) box.append(h('button', { class: 'mpin link', style: `left:${x}%;top:${y}%`, onclick: () => { mapTab = target; mapView(); } }, pinDot('mpin-link'), h('span', { class: 'lbl' }, W.maps[target] + ' ›')));
  const tabs = h('div', { class: 'mtabs', role: 'tablist' }, ...Object.entries(W.maps).map(([k, nm]) => h('button', { class: k === mapTab ? 'on' : '', role: 'tab', 'aria-selected': String(k === mapTab), onclick: () => { mapTab = k; mapView(); } }, nm)));
  const stage = h('div', { class: 'mv-stage' }, box);
  document.body.append(h('section', { class: 'wmap mv wmapv', 'aria-label': 'Map' }, h('div', { class: 'mv-top' }, h('button', { class: 'mv-back', onclick: () => $('.wmapv').remove(), 'aria-label': 'Close the map' }, ic('chev'), h('b', {}, 'Who’s where · ' + E.hhmm(S.clock.min))), mapHead()), tabs, stage));
  const fit = () => { const r = stage.getBoundingClientRect(); if (!r.width || !r.height) return; const [a, b] = shape.split('/').map(Number), ar = a / b; let w = r.width - 20, hh = w / ar; if (hh > r.height - 6) { hh = r.height - 6; w = hh * ar; } box.style.width = Math.round(w) + 'px'; box.style.height = Math.round(hh) + 'px'; }; fit(); requestAnimationFrame(fit); } /* the picture fills what the screen has left, keeping its shape so the pins stay on their buildings */
function pinDot(k) { return rimg('ic-' + k, 'dot rp', () => h('span', { class: 'dot' })); } /* rendered map pins; the drawn dot if missing */
function placePhoto(code, cls, kids, prio) { const b = E.bgFor(S, code, S.clock.min, S.clock.day); let im = null; if (b) { im = h('img', { alt: '', onerror: function () { this.remove(); } }); if (typeof PIC !== 'undefined' && PIC.owns(b.src)) PIC.set(im, b.src, prio == null ? 1 : prio); else im.src = b.src; } return h('div', { class: cls + (b ? '' : ' nopic') + (b && b.tint ? ' t-' + b.tint : '') }, im, ...(kids || [])); } /* prio — the spot you stand in first (1), thumbnails after (3) */
function nowSkip() { const plan = E.planDue(S); if (!plan) return nowOp(['skip']); card('Skip ahead?', 'You have a plan with ' + nameOf(plan.who) + ' now: skipping breaks it.', [['Skip anyway', () => { closeCard(); nowOp(['skip']); }], ['Not yet', closeCard]], 'hour'); }
function nowEnd() { const early = S.clock.min < GAME.world.endDayFrom, plan = S.plans.find((p) => p.day === S.clock.day && S.clock.min < (GAME.cal.slots[p.slot] || [0, 0])[1]), fixed = E.forcedAhead(S); const go = () => { closeCard(); nowOp(['end']); };
  if (!early && !plan && !fixed) return go(); card('End the day?', [fixed ? 'First, ' + fixed.title + ' still happens today; the time until then passes quietly.' : early ? 'It is only ' + E.hhmm(S.clock.min) + '; the rest of today passes quietly.' : '', plan ? 'You have a plan with ' + nameOf(plan.who) + ' today: ending the day breaks it (call it off on the Phone first).' : ''].filter(Boolean).join(' '), [['End the day', go], ['Not yet', closeCard]], 'bed'); }
function arrive(code, tr) { /* arriving at a new place: its photo, the place › spot, how you came, who is there; tap or 1.3 s */ CIN.clear('.arrive,.vcard:not(.cg)'); dayCardClear(); /* the arrival replaces a day or scene card (you moved on); it never stacks on them */ const ppl = E.whoAt(S, code).filter((x) => !x.stranger); const pin = E.pinOf(code); const multi = pin && pin.places && pin.places.length > 1;
  const el = placePhoto(code, 'arrive', [h('div', { class: 'arr-t' }, tr && tr.mins ? h('div', { class: 'arr-k' }, ic('pin'), (tr.how === 'train' ? 'Train' : 'Walk') + ' · ' + tr.mins + ' min') : null, multi ? h('div', { class: 'arr-p' }, pin.name) : null, h('div', { class: 'arr-n' }, multi ? E.spotName(code) : (pin ? pin.name : (GAME.places[code] || {}).name || code)), h('div', { class: 'arr-s' }, E.fmtDate(S.clock.day) + ' · ' + E.hhmm(S.clock.min)), ppl.length ? h('div', { class: 'arr-w' }, ...ppl.slice(0, 4).map((x, i) => h('span', { style: `--i:${i}` }, face(x.id, 'neutral', 'sm'), nameOf(x.id)))) : null)]);
  el.onclick = () => { el.classList.add('out'); setTimeout(() => el.remove(), 350); }; document.body.append(el); setTimeout(() => el.classList.add('out'), motionOn() ? 1300 : 700); setTimeout(() => el.remove(), motionOn() ? 1750 : 1000); }
const NOW_ACT = { story: (a) => ({ type: 'story', id: a }), meet: (a) => ({ type: 'meet', who: a }), class: () => ({ type: 'class' }), keep: () => ({ type: 'keep' }), favour: (a) => ({ type: 'favour', id: a }), skip: () => ({ type: 'skip' }), end: () => ({ type: 'endDay' }) };
function nowOp(op) { return REC.act('now', [op], () => NOW_ACT[op[0]] ? nowDo(() => E.act(S, NOW_ACT[op[0]](op[1]))) : toast('Not now.')); } /* card taps as plain data, so a recording can repeat them */
function nowDo(fn) { if (busy) return; const from = S.scene.place, snap = { full: E.snapshot(S), log: S.log.length, slot: S.slot, seed: S.seed }; /* an undo point belongs to one game */ const r = fn(); if (!r || !r.ok) return toast((r && r.why) || 'Not now.'); { const p = nowUndo[nowUndo.length - 1]; if (p && p.full) { p.d = E.delta(p.full, snap.full) || {}; delete p.full; } } /* only the newest undo is a whole copy; older ones keep what differs */ nowUndo.push(snap); if (nowUndo.length > 20) nowUndo.shift();
  const text = [r.line, (r.notes || []).join(' · ')].filter(Boolean).join(' — '); if (text) { addEntry({ kind: 'note', text: `${E.hhmm(S.clock.min)} · ${text}` }); toast(text); }
  if (S.scene.place !== from && r.next === 'map') arrive(S.scene.place, E.route(S, from, S.scene.place)); return nowAfter(r); }
function nowAfter(r) {
  if (r.next === 'sleep') { nowClose(); S.mapOn = false; nowUndo = []; S.flow = 'dayEnd'; dayWrap(); showFlow(); return persist(); }
  if (r.event || r.next === 'forced') {
    nowClose(); S.mapOn = false; nowUndo = []; nowPeeking = false;
    const ev = r.event ? E.evById(r.event) : E.forcedEvent(S) || E.requiredHandoff(S);
    E.openScene(S, { event: ev.id }); sayBridge();
    return runTurn('scene', { choice: 'begin the scene' });
  }
  if (r.open) { nowClose(); nowUndo = []; return runTurn('scene', r.open); } /* the engine opened the scene and wrote its first note */
  drawNow(); persist(); }
function nowUndoLast() { return REC.act('nowUndo', [], () => nowUndoLast_()); }
function nowUndoLast_() { if (busy) return; const u = nowUndo.pop(); if (!u) return toast('Nothing to undo.'); if (u.slot !== S.slot || u.seed !== S.seed) { nowUndo = []; return toast('Nothing to undo.'); } E.restore(S, u.full); { const p = nowUndo[nowUndo.length - 1]; if (p && p.d) { p.full = E.patchOf(u.full, p.d); delete p.d; } } S.log = S.log.slice(0, u.log); toast('Undone.'); drawNow(); persist(); }
function dayWrap() { if (!S.chronicle.some((c) => c.d === S.clock.day)) { const line = E.diaryLine(S); if (line) S.chronicle.push({ d: S.clock.day, line, who: E.diaryWho(S) }); } /* the diary from committed facts (it was stitched from quote fragments) */ addEntry({ kind: 'note', text: `End of Day ${S.clock.day}.` }); dayCardShow('night'); }
function next() { return REC.act('next', [], () => next_()); }
async function next_() {
  if (busy) return;
  if (E.mapMode(S)) return showNow(); /* after the day's written opening, free time is the What now card at the real clock */
  const r = E.nextSlot(S);
  sayBridge(); /* the jump is said, never silent */
  if (r === 'dayEnd') { S.flow = 'dayEnd'; dayWrap(); showFlow(); return persist(); }
  if (r === 'forced') { const ev = E.forcedEvent(S) || E.requiredHandoff(S); E.openScene(S, { event: ev.id }); sayBridge(); return runTurn('scene', { choice: 'begin the scene' }); }
  E.freeTime(S); return showNow(); /* a new slot is free time: the What now card */
}
function arcContinue() { return REC.act('arcContinue', [], () => arcContinue_()); }
function arcContinue_() {
  if (busy) return; dayWrap(); S.flow = 'dayEnd';
  persist(); showFlow();
}
function nextDay() { return REC.act('nextDay', [], () => nextDay_()); }
async function nextDay_() {
  if (busy) return;
  const handoff = E.requiredHandoff(S);
  if (handoff) {
    S.clock.min = Math.max(S.clock.min, GAME.cal.slots[handoff.slot][0]);
    nowClose(); S.mapOn = false;
    if (S.scene.event === handoff.id && S.scene.open) {
      S.flow = 'menu'; showFlow(); return persist();
    }
    E.openScene(S, { event: handoff.id }); sayBridge();
    return runTurn('scene', { choice: 'begin the scene' });
  }
  const nd = S.clock.day + 1;
  if (nd > (E.lastDay(S) || 1e9)) { S.flow = 'releaseEnd'; showFlow(); return persist(); }
  return nextDayGo();
}
function sayBridge() { if (!S.today || !S.today.bridge) return; addEntry({ kind: 'note', text: S.today.bridge }); toast(S.today.bridge); delete S.today.bridge; } /* a clock jump or a plan set aside by a story event is said at once */
async function nextDayGo() { if (busy) return; const notes = E.startDay(S); addEntry({ kind: 'note', text: `Morning, Day ${S.clock.day}.` }); notes.forEach((n) => addEntry({ kind: 'note', text: n })); if (notes.length) toast(notes.join(' · ')); /* the morning's news shows in VN too */ S.flow = 'menu'; drawBar(); const r = E.forcedEvent(S); if (!r) dayCardShow('morning'); /* a forced event opens on its own story card instead */ if (r) { E.openScene(S, { event: r.id }); return runTurn('scene', { choice: 'begin the scene' }); }
  return next();
}
let lastPick = null; /* the choice just made, echoed on the writing card */ let draftTyped = null; /* the player's typed line, kept until a turn with it is accepted (a refusal or Choose differently gives it back in the box) */
function choose(o) { return REC.act('choose', [o], () => choose_(o)); }
function choose_(o) {
  if (busy) return;
  if (!['T', 'W', 'Z', 'X', 'G', 'M', 'P', 'K', 'Y', 'N', 'D', 'B'].includes(o.k)) lastPick = o.k === 'L' ? 'Linger' : o.k === 'F' ? 'Finish' : o.k === 'S' ? 'Slow down' : parseOpt(o.text || '').text.slice(0, 110) || null; if (!['R', 'T'].includes(o.k)) turnBase = E.snapshot(S); const sc = S.scene; if (vn) vnWriting();
  if (o.k === 'T') return typeBox();
  if (o.k === 'W' || o.k === 'Z') { if (o.k === 'Z') S.today.late = false; E.tick(S, { notes: [] }); return next(); }
  if (o.k === 'G') return goSheet();
  if (o.k === 'N' && o.who) return planSheet(o.who, true);
  if (o.k === 'D' && o.deed) { sc.turn++; return runTurn('scene', { choice: o.text, deed: o.deed, note: E.deedNote(S, o.deed) }); } /* a clue or quest step is the player's tap */
  if (o.k === 'Y' && o.who && o.about) { sc.turn++; return runTurn('scene', { choice: o.text, tell: o.about, who: o.who, note: 'TELLING HER (the player\'s choice): Yash tells ' + nameOf(o.who) + ' plainly about him and ' + nameOf(o.about) + '. She reacts as herself; nothing is decided for her.' }); }
  if (['M', 'P', 'K'].includes(o.k) && o.who) { sc.turn++; const nm = nameOf(o.who); return runTurn('scene', o.k === 'M' ? { choice: o.text, mend: true, who: o.who, note: 'MAKE IT RIGHT (the player\'s choice): Yash owns what went wrong with ' + nm + ' and offers a changed action, plainly. She answers as herself: she may soften, or not yet.' } : o.k === 'P' ? { choice: o.text, prot: true, who: o.who, note: 'PROTECTION (the player\'s choice): Yash raises it, briefly and naturally; condoms. One short exchange, then back to the moment, at her pace.' } : { choice: o.text, talk: true, who: o.who, note: 'ASK (the player\'s choice): Yash asks ' + nm + ' what she would like to try with him. She answers honestly as herself: something, nothing, or not yet. Talk only this turn; nothing new is done until a later turn.' }); }
  if (o.k === 'X') return; const gainNow = E.optGain(S, o); sc.turn++;
  if (o.k === 'L') return runTurn('scene', { choice: 'Linger', note: 'LINGER: stay with what is already happening and wanted, or go back to something you both liked this scene; closer, slower, held; story time barely moves. No new direction.' }); /* D-4: free, as often as he likes */
  if (o.k === 'F') return runTurn('scene', { choice: 'Finish', finish: true, note: 'FINISH: bring this moment to its peak and its landing in this turn, following her lead; no new acts; write no options.' });
  if (o.k === 'B') return runTurn('scene', { choice: o.text, closing: true, note: 'THE PLAYER ENDS THE SCENE: ' + (sc.here.some((x) => x !== 'yash') ? 'they part for now, each in their own way' : 'Yash moves on') + '; land it in this turn and write no options.' });
  if (o.k === 'S') { VO.stop(); cgClear(); const vb = document.querySelector('.vn'); if (vb) { vb.classList.remove('jolt'); vb.removeAttribute('data-h'); } /* (brief §4): a Stop pre-empts every cosmetic cue at once: sound, cutaway, heat glow */ sc.here.filter((x) => GAME.romance.includes(x)).forEach((w) => { for (const z of [sc, turnBase && turnBase.scene].filter(Boolean)) { z.closed[w] = 'stop'; (z.shutAt = z.shutAt || {})[w] = sc.turn; } }); /* the player's stop is kept by every rollback (two failed drafts, a reader flag, Choose differently) */ return runTurn('scene', { choice: 'Slow down / stop', note: 'Yash slows right down and stops, at once and without complaint. Write the next beat as care, space or humour, her choice. No sexual acts. No stat cost.' }); }
  return runTurn('scene', { choice: o.text, gain: gainNow, ...(o.decision ? { decision: o.decision } : {}) });
}
function planSheet(who, inScene) { /* a plan is the player's tap and the page's rules (her day, the place, the hour); she agrees when her day allows it */
  const days = Array.from({ length: 7 }, (_, i) => S.clock.day + i); const nm = nameOf(who); const back = () => { closeCard(); inScene ? showFlow() : threadView(who); };
  const pickPlace = (d, slot) => { const pl = E.planPlaces(S, who); card('Where?', `${E.fmtDate(d)}, ${SLOTW[slot].toLowerCase()}, with ${nm}.`, [...pl.map((c) => [GAME.places[c].name, () => done(d, slot, c)]), ['Wherever she likes', () => done(d, slot, '')], ['Cancel', back]], 'story'); };
  const pickSlot = (d) => card('When?', E.fmtDate(d) + ' with ' + nm + '.', [...['M', 'A', 'E', 'N'].map((k) => [SLOTW[k], () => pickPlace(d, k)]), ['Cancel', back]], 'story');
  const done = (d, slot, where) => { closeCard(); const r = E.act(S, { type: 'plan', plan: { who: [who], day: d, slot, where }, src: 'tap' }); if (!r.ok) { toast('Not then: ' + r.why + '.'); return inScene ? showFlow() : threadView(who); }
    const what = `${E.fmtDate(d)}, ${SLOTW[slot].toLowerCase()}${where ? ' at ' + GAME.places[where].name : ''}`; drawTabs();
    if (inScene) { S.scene.turn++; return runTurn('scene', { choice: 'Make a plan with ' + nm, note: `A PLAN (the player's choice; the page has recorded it): Yash asks ${nm} to meet ${what}, and she agrees. Play the moment briefly, in her voice.` }); }
    const th = E.chatThread(S, who); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: 'Plan: ' + what + '.' }); persist(); toast('Plan made: ' + what + '.'); return threadView(who); };
  card('Make a plan with ' + nm, 'Pick a day.', [...days.map((d) => [d === S.clock.day ? 'Today' : E.fmtDate(d), () => pickSlot(d)]), ['Cancel', back]], 'story'); }
function inviteSheet(first, from) { /* call or text her over, go to her, or bring several together. The page decides (her day, the place, travel, Bond) */
  const back = () => { closeCard(); from === 'now' ? showNow() : threadView(first); }; const who = [first];
  const others = () => GAME.romance.filter((w) => !who.includes(w) && S.rel[w] && S.rel[w].met && E.hasContact(S, w));
  const askMore = () => { const o = who.length < GAME.invite.max ? others() : []; if (!o.length) return pickSpot();
    card(who.length === 1 ? 'Just ' + nameOf(first) + '?' : 'Anyone else?', 'Invited so far: ' + who.map(nameOf).join(', ') + '.', [['No, that\u2019s all', pickSpot], ...o.map((w) => ['Ask ' + nameOf(w) + ' too', () => { who.push(w); askMore(); }]), ['Cancel', back]], 'phone'); };
  const pickSpot = () => { const tog = who.length > 1; const spots = E.inviteSpots(S, who); const res = spots.map((c) => [c, E.inviteCheck(S, { who, where: c, together: tog })]); const ok = res.filter(([, r]) => r.ok);
    if (!ok.length) { closeCard(); toast('Not now: ' + (res[0] ? res[0][1].why : 'nowhere open') + '.'); return from === 'now' ? showNow() : threadView(first); }
    const why = res.filter(([, r]) => !r.ok).map(([c, r]) => placeShort(c) + ': ' + r.why).slice(0, 3).join('; ');
    card('Where?', (tog ? who.map(nameOf).join(' and ') : nameOf(first)) + '. ' + (why ? 'Not possible: ' + why + '.' : ''), [...ok.map(([c, r]) => [placeShort(c) + ' · ' + E.hhmm(r.at), () => (tog ? pickMode(c, r) : done(c, false))]), ['Cancel', back]], 'phone'); };
  const pickMode = (c, r) => card('Tonight', r.group ? 'Every one of them is close enough to you and to each other for a night together.' : 'A night for all of you isn\u2019t open: ' + (r.groupWhy || 'not yet') + '. They come as company; anything more is one at a time, after the others have gone.', [...(r.group ? [['A night together', () => done(c, true)]] : []), ['Company', () => done(c, false)], ['Cancel', back]], 'phone');
  const done = (c, together) => { closeCard(); const r = E.act(S, { type: 'invite', who: who.slice(), where: c, together }); if (!r.ok) { toast('Not now: ' + r.why + '.'); return back(); }
    const what = placeShort(c) + ', ' + E.hhmm(r.at); for (const w of who) { const th = E.chatThread(S, w); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: (w === first ? 'Invite: ' : nameOf(first) + '\u2019s invite: ') + what + (who.length > 1 ? ' (with ' + who.filter((x) => x !== w).map(nameOf).join(', ') + ')' : '') + '. Yes.' }); }
    drawTabs(); persist(); try { CIN.ticket(c, r.at, who.slice()); } catch (e) {} /* the reservation card and the keycard chime */ toast((who.length > 1 ? who.map(nameOf).join(', ') : nameOf(first)) + ': yes. ' + what + '.');
    return from === 'now' ? showNow() : threadView(first); };
  askMore(); }
function inviteWho() { const ws = GAME.romance.filter((w) => S.rel[w] && S.rel[w].met && E.hasContact(S, w)); if (!ws.length) return toast('No numbers yet.'); card('Invite someone', 'Call or text her over, or go to her. The page checks her day, the place and the time.', [...ws.map((w) => [nameOf(w), () => inviteSheet(w, 'now')]), ['Cancel', closeCard]], 'phone'); }
function goSheet() { /* the player takes the people with him somewhere private; who comes is his choice, not the next page's */
  const ws = S.scene.here.filter((x) => GAME.romance.includes(x)); const pick = (who) => { const list = E.goPlaces(S, who); if (!list.length) { closeCard(); toast('Nowhere private is open right now.'); return showFlow(); }
    card('Where to?', 'You go together. Everyone else stays here.', [...list.map((c) => [GAME.places[c].name, () => { closeCard(); goTo(c, who, ''); }]), ['Stay here', () => { closeCard(); showFlow(); }]], 'story'); };
  if (ws.length <= 1) return pick(ws);
  card('Who comes with you?', 'Pick who goes with you; the others stay.', [...ws.map((w) => [nameOf(w), () => pick([w])]), ['Everyone', () => pick(ws)], ['Stay here', () => { closeCard(); showFlow(); }]], 'story'); }
function goTo(code, who, text) { return REC.act('goTo', [code, who, text], () => goTo_(code, who, text)); }
function goTo_(code, who, text) { if (busy) return; turnBase = turnBase || E.snapshot(S); const r = E.sceneMove(S, code, who);
  if (!r.ok) { toast('Not now: ' + r.why + '.'); return showFlow(); }
  const names = r.who.map(nameOf);
  return runTurn('scene', { choice: text || ('Go to ' + GAME.places[code].name + (names.length ? ' with ' + names.join(' and ') : '')), note: `THE SCENE HAS MOVED (the player's choice): Yash${names.length ? ' and ' + names.join(' and ') : ''} went from ${GAME.places[r.from]?.name || r.from} to ${GAME.places[code].name} (about ${r.travel} minutes). Everyone else stayed behind. Open on arrival in one short line, no recap.` }); }
let picks = null; // "choose several" selection on the current menu
function multiOK(o) { const t = (parseOpt(o.text).tag || '').toLowerCase(); return !['romance', 'heat'].includes(t); }
function togglePick(o, btn) {
  if (!picks) return; const i = picks.indexOf(o);
  if (i >= 0) picks.splice(i, 1); else { if (picks.length >= 3) return toast('Up to three at a time.'); if (!multiOK(o) && picks.length) return toast('Romantic moments get their own turn.'); if (picks.some((x) => !multiOK(x))) return toast('Romantic moments get their own turn.'); picks.push(o); }
  drawMenu(menu); }
function choosePicks() { return REC.act('picks', [], () => choosePicks_()); }
function choosePicks_() {
  if (!picks || !picks.length || busy) return; const list = picks.slice(); picks = null; if (list.length === 1) return choose(list[0]); turnBase = E.snapshot(S);
  const sc = S.scene; sc.turn++; sc.qn = list.length - 1; if (vn) vnWriting();
  const p0 = parseOpt(list[0].text); const choice = `[${p0.tag || 'Story'}] ` + list.map((o) => parseOpt(o.text).text).join(' · then ');
  return runTurn('scene', { choice, note: 'THE PLAYER CHOSE SEVERAL THINGS, IN THIS ORDER: ' + list.map((o, i) => `${i + 1}) ${parseOpt(o.text).text}`).join(' ') + '. Play them in order in this one turn. If something makes one of them impossible, or a moment that always needs a stop arrives, stop there and leave the rest.' }); }
function typeBox() {
  const ta = h('textarea', { id: 'typed', rows: '3', placeholder: 'Say or do something. Put spoken words in "quotes".', 'aria-label': 'Your own action' }); if (draftTyped) ta.value = draftTyped;
  setMenu([ta, h('div', { class: 'row' }, h('button', { onclick: showFlow }, 'Cancel'), h('button', { class: 'primary', style: 'flex:1', onclick: () => sendTyped(ta.value) }, 'Send'))]); ta.focus();
}
function sendTyped(text) { return REC.act('typed', [text], () => sendTyped_(text)); }
function sendTyped_(text) { if (busy) return; lastPick = String(text || '').trim().slice(0, 110) || null; draftTyped = String(text || '').trim() || null;
  turnBase = E.snapshot(S); const r = E.routeTyped(S, text);
  if (r.kind === 'empty') return showFlow();
  if (r.kind === 'pause') return pauseCard();
  if (r.kind === 'ooc') { toast(r.line); return showFlow(); }
  const sc = S.scene;
  if (r.kind === 'leverage') { E.applyLeverage(S); sc.turn++; return runTurn('scene', { typed: text, note: 'This is leverage. She reacts like a person: goes cold, or leaves. No intimacy follows this scene.' }); }
  { const it = E.intentOf(S, r.text); if (it) { const out = typedIntent(it, r.text); if (out !== undefined) return out; } } /* a typed command goes through the same actions as a tap */
  sc.turn++; return runTurn('scene', { typed: r.text });
}
function typedIntent(it, text) { /* (ARCHITECTURE-WORLD §2.5): returns undefined to let the line go to the writer as usual */
  const sc = S.scene, here = (ids) => (ids || []).filter(Boolean).some((id) => sc.here.includes(id));
  if (it.type === 'go') {
    if (it.place === sc.place) return undefined; return goTo(it.place, it.who, text); }
  if (it.type === 'cancel') { if (!it.id) { toast('No plan like that to call off.'); return showFlow(); } const pl = it.plan; E.act(S, it); persist(); toast('Called off: ' + pl.what + ', ' + E.fmtDate(pl.day));
    if (sc.kind === 'scene' && here([pl.who, ...(pl.also || [])])) { sc.turn++; return runTurn('scene', { typed: text, note: `Yash just called off the plan "${pl.what}" (${E.fmtDate(pl.day)}); the page has removed it from his calendar. Whoever it was with reacts as herself.` }); } return showFlow(); }
  if (it.type === 'propose') { const ws = sc.here.filter((h) => GAME.romance.includes(h) && S.rel[h].met); if (ws.length === 1) { planSheet(ws[0], true); return null; } } /* a plan is the page's: the plan sheet, then she answers */
  return undefined; }
function back() { return REC.act('back', [], () => back_()); }
function back_() {
  if (busy) return; const idx = E.undoPoints(S); if (idx.length < 2) return toast('Nothing to undo yet.');
  const to = idx[idx.length - 2]; restoreTo(to); toast('Undid your last choice.');
}
function restoreTo(i) { return REC.act('restoreTo', [i], () => restoreTo_(i)); }
function restoreTo_(i) { newEpoch(); const e = S.log[i]; const full = E.undoAt(S, i); if (!full) return toast('That undo point is no longer kept.'); E.restore(S, full); S.log = S.log.slice(0, i + 1); e.snap = full; delete e.snapD; /* the point rewound to becomes the newest, kept whole */ S.flow = 'menu'; S.pending = null; IO.markDirty(S.slot, i + 1); drawMenu(e.menu); drawBar(); vnPlay([...S.log].reverse().find((x) => x.prose), true); persist(); }

