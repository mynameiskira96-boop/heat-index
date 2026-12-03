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
  return CIN.skyEl(h('div', { class: 'mhead' }, h('div', { class: 'mwhen' }, h('b', {}, E.hhmm(S.clock.min)), h('span', { class: 'muted small' }, E.fmtDate(S.clock.day) + (wx ? ' · ' + wx : '') + (E.weatherOf(S, S.clock.day) === 'rain' && wxNow(S.clock.day, S.clock.min) !== 'rain' ? ' (showers today)' : ''))), h('div', { class: 'mstat' }, pips, h('span', { class: 'yen' }, '¥' + S.yash.purse.toLocaleString('en'))))); } /* r3.2.0: the sky over the header */
function mapChips() { const W = GAME.world, en = E.energyOf(S), cw = E.courseOf(S), st = S.yash.standing; /* r2.8.0: how he is, in plain chips; the same numbers the engine uses */
  return h('div', { class: 'mchips' }, en < W.learnFrom ? h('span', { class: 'chip warn' }, en ? 'Worn out: no practice counts' : 'Exhausted') : null, E.hungry(S) ? h('span', { class: 'chip warn' }, 'Hungry') : null,
    h('span', { class: 'chip' }, 'Meals ' + (S.today.meals || 0) + '/' + W.mealsPerDay), h('span', { class: 'chip' + (st <= 1 ? ' warn' : '') }, 'Standing ' + st + '/5' + (st < 5 ? ' · study ' + cw.n + '/' + W.study.per : ''))); }
function mapFoot() { return h('div', { class: 'mfoot' }, h('button', { onclick: mapPeek }, ic('story'), 'Story'), h('button', { onclick: statusSheet }, ic('people'), 'People'), h('button', { onclick: phoneSheet }, ic('phone'), 'Phone'), h('button', { onclick: journalSheet }, ic('journal'), 'Journal'), h('button', { onclick: mapUndoLast, disabled: !wmUndo.length }, ic('undo'), 'Undo'), h('button', { onclick: moreSheet }, ic('menu'), 'Menu')); }
function mapHooks(here) { /* the day's plan and story hooks, one list (both screens) */
  const out = []; const plan = E.planDue(S);
  if (plan) out.push(h('button', { class: 'mplan', onclick: () => mapOp(['plan']) }, ic('ticket'), h('span', {}, `Plan ${plan.at == null ? 'now' : E.hhmm(plan.at)}: ${nameOf(plan.who)}${plan.where ? ', ' + placeShort(plan.where) : ''}`), h('b', {}, 'Go')));
  else { const nx = E.agenda(S, S.clock.day).find((it) => (it.kind === 'plan' || it.binding) && (it.at != null ? it.at > S.clock.min : it.slot && GAME.cal.slots[it.slot][1] > S.clock.min)); if (nx) out.push(h('div', { class: 'mplan soon' }, ic('ticket'), h('span', {}, 'Later today ' + E.agendaLine(nx)))); } /* r2.9: from the agenda */
  if (!S.lab && GAME.invite && GAME.romance.some((w) => S.rel[w] && S.rel[w].met && E.hasContact(S, w))) out.push(h('button', { class: 'mhook', onclick: inviteWho }, ic('phone'), h('span', {}, 'Invite someone'), h('small', {}, 'call or text her over'))); /* r3.1.0 */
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
  const title = h('div', { class: 'hv-title' }, pin && (multi || pin.name !== E.spotName(here)) ? h('div', { class: 'hv-place' }, pin.name) : null, h('h2', {}, multi ? E.spotName(here) : (pin && pin.name) || E.spotName(here)), (() => { const md = E.placeMood(here, S.clock.day, S.clock.min); return md ? h('p', { class: 'hv-mood' }, md.what) : null; })(), p.texture ? h('p', {}, p.texture) : null, (() => { const bt = E.worldBeats(S, here); return bt.length ? h('p', { class: 'hv-beat' }, bt.map((x) => x[0].toUpperCase() + x.slice(1)).join(' · ') + '.') : null; })()); /* r2.13.0: what the next hour holds here, from the page's facts */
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
    const later = S.clock.min + 60; const closing = open && !isHere && codes.some((c) => E.placeOpen(c, S.clock.day, S.clock.min)) && later < 1440 && !codes.some((c) => E.placeOpen(c, S.clock.day, later)); /* r2.13.0: open now, closed within the hour */
    const rt = !isHere && open ? E.route(S, here, E.entryOf(key) || codes[0]) : null; const eta = rt && rt.mins ? `${rt.mins} min${rt.yen ? ' · ¥' + rt.yen.toLocaleString('en') : ''}` : '';
    box.append(h('button', { class: 'mpin' + (isHere ? ' here' : '') + (wmSel === key ? ' sel' : '') + (open ? '' : ' closed') + (closing ? ' closing' : '') + (planned && !isHere ? ' plan' : '') + (story ? ' story' : ''), style: `left:${p.pin[1]}%;top:${p.pin[2]}%;--i:${n++}`, 'aria-label': p.name + (ppl.length ? ', ' + ppl.map(whoName).join(', ') + ' here' : '') + (isHere ? ', you are here' : ''), onclick: () => { wmSel = key; drawMap(); } },
      pinDot(isHere ? 'mpin-here' : planned ? 'mpin-plan' : open ? 'mpin' : 'mpin-closed'), h('span', { class: 'lbl' }, p.name), eta ? h('span', { class: 'eta' }, eta) : null, closing ? h('span', { class: 'eta soon' }, 'closing soon') : null, ppl.length ? h('span', { class: 'who' }, ...ppl.slice(0, 3).map((x) => h('i', { class: x.stranger ? 'new' : null, style: `--c:${whoColor(x)}` }, x.stranger ? '?' : nameOf(x.id)[0]))) : null)); }
  for (const [onMap, target, x, y] of W.links || []) if (onMap === wmTab && target !== wmTab) box.append(h('button', { class: 'mpin link', style: `left:${x}%;top:${y}%`, onclick: () => { wmTab = target; wmSel = null; drawMap(); } }, pinDot('mpin-link'), h('span', { class: 'lbl' }, W.maps[target] + ' ›')));
  if (wmSel && W.pins[wmSel] && herePin && herePin.pin[0] === wmTab && W.pins[wmSel].pin[0] === wmTab && herePin.key !== wmSel) { const sp2 = W.pins[wmSel], rt2 = E.route(S, here, E.entryOf(wmSel) || (sp2.places || [wmSel])[0]); CIN.route(box, [herePin.pin[1], herePin.pin[2]], [sp2.pin[1], sp2.pin[2]], rt2 && rt2.mins ? `${rt2.mins} min${rt2.yen ? ' · ¥' + rt2.yen.toLocaleString('en') : ''}` : ''); } /* r3.2.0: the route arc to the chosen pin */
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
function arrive(code, tr) { /* r2.8.4, r2.10: arriving at a new place: its photo, the place › spot, how you came, who is there; tap or 1.3 s */ CIN.clear('.arrive,.vcard:not(.cg)'); dayCardClear(); /* r3.2.0: the arrival replaces a day or scene card (you moved on); it never stacks on them */ const ppl = E.whoAt(S, code); const pin = E.pinOf(code); const multi = pin && pin.places && pin.places.length > 1;
  const el = placePhoto(code, 'arrive', [h('div', { class: 'arr-t' }, tr && tr.mins ? h('div', { class: 'arr-k' }, ic(tr.how === 'train' ? 'pin' : tr.how === 'taxi' ? 'yen' : 'pin'), (tr.how === 'train' ? 'Train' : tr.how === 'taxi' ? 'Taxi' : 'Walk') + ' · ' + tr.mins + ' min') : null, multi ? h('div', { class: 'arr-p' }, pin.name) : null, h('div', { class: 'arr-n' }, multi ? E.spotName(code) : (pin ? pin.name : (GAME.places[code] || {}).name || code)), h('div', { class: 'arr-s' }, E.fmtDate(S.clock.day) + ' · ' + E.hhmm(S.clock.min)), ppl.length ? h('div', { class: 'arr-w' }, ...ppl.slice(0, 4).map((x, i) => h('span', { style: `--i:${i}` }, face(x.id, 'neutral', 'sm'), whoName(x)))) : h('div', { class: 'arr-s' }, 'Nobody you know here right now.'))]);
  el.onclick = () => { el.classList.add('out'); setTimeout(() => el.remove(), 350); }; document.body.append(el); setTimeout(() => el.classList.add('out'), motionOn() ? 1300 : 700); setTimeout(() => el.remove(), motionOn() ? 1750 : 1000); }
function mapOp(op) { return REC.act('map', [op], () => { if (op[0] === 'end') return mapDo(() => E.act(S, { type: 'endDay' })); if (op[0] === 'go') { const from = S.scene.place, pa = E.pinOf(from), pb = E.pinOf(op[1]), same = !!(pa && pb && pa.key === pb.key), tr = E.travelTo(S, op[1]); const was = [wmView, wmSel]; wmView = 'here'; wmSel = null; hereSwap = same; const r = mapDo(() => E.act(S, { type: 'go', place: op[1], src: 'tap' })); if (S.scene.place === from) { [wmView, wmSel] = was; hereSwap = false; } else if (S.mapOn && !same) { arrive(S.scene.place, tr); const sp = E.spottedOnWay(S, from, S.scene.place); if (sp) CIN.seq(() => card('You spot ' + nameOf(sp.id), `${nameOf(sp.id)} is ${sp.desc} — she hasn't seen you.`, [['Walk with her', () => { closeCard(); mapOp(['go', sp.to]); }], ['Let her go', () => closeCard()]], 'people')); } return r; } /* r2.13.0 serendipity: zero calls; once a day each */ /* r2.10: a spot in the same place cross-fades; a new place gets the arrival screen */ if (op[0] === 'act') return mapDo(() => E.act(S, { type: 'do', act: op[1] })); /* r2.9: map taps go through E.act */ if (op[0] === 'event') return mapDo(() => {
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
  if (S.today.bridge) { addEntry({ kind: 'note', text: S.today.bridge }); toast(S.today.bridge); delete S.today.bridge; } /* r3.2.2: the jump is said, never silent */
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
  if (nd > (E.lastDay(S) || 1e9)) { S.flow = 'releaseEnd'; showFlow(); return persist(); }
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
  for (const x of E.inbox(S).filter((y) => !y.shown)) { x.shown = true; addEntry({ kind: 'msg', from: x.from, text: x.text }); }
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
  if (!['R', 'T', 'W', 'Z', 'X', 'G', 'M', 'P', 'K', 'Y', 'N', 'D'].includes(o.k)) lastPick = o.k === 'L' ? 'Linger' : o.k === 'F' ? 'Finish' : o.k === 'S' ? 'Slow down' : parseOpt(o.text || '').text.slice(0, 110) || null; if (!['R', 'T'].includes(o.k)) turnBase = E.snapshot(S); const sc = S.scene; if (o.type === 'phone' && o.who && !/^[A-Z]$/.test(o.k || '')) { lastPick = null; return threadView(o.who); } if (o.type === 'invite' && o.who) { lastPick = null; return inviteSheet(o.who, 'map'); } /* r3.2.2: a typed option goes straight to its handler: her chat or the invite sheet, no model call */ if (hubWalk(o, sc)) return; if (vn) vnWriting();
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
function inviteSheet(first, from) { /* r3.1.0 (owner; master design v2.1 §0.3): call or text her over, go to her, or bring several together. The page decides (her day, the place, travel, Bond); her yes comes back in her own words */
  const back = () => { closeCard(); from === 'map' ? showMap() : threadView(first); }; const who = [first];
  const others = () => GAME.romance.filter((w) => !who.includes(w) && S.rel[w] && S.rel[w].met && E.hasContact(S, w));
  const askMore = () => { const o = who.length < GAME.invite.max ? others() : []; if (!o.length) return pickSpot();
    card(who.length === 1 ? 'Just ' + nameOf(first) + '?' : 'Anyone else?', 'Invited so far: ' + who.map(nameOf).join(', ') + '.', [['No, that\u2019s all', pickSpot], ...o.map((w) => ['Ask ' + nameOf(w) + ' too', () => { who.push(w); askMore(); }]), ['Cancel', back]], 'phone'); };
  const pickSpot = () => { const tog = who.length > 1; const spots = E.inviteSpots(S, who); const res = spots.map((c) => [c, E.inviteCheck(S, { who, where: c, together: tog })]); const ok = res.filter(([, r]) => r.ok);
    if (!ok.length) { closeCard(); toast('Not now: ' + (res[0] ? res[0][1].why : 'nowhere open') + '.'); return from === 'map' ? showMap() : threadView(first); }
    const why = res.filter(([, r]) => !r.ok).map(([c, r]) => placeShort(c) + ': ' + r.why).slice(0, 3).join('; ');
    card('Where?', (tog ? who.map(nameOf).join(' and ') : nameOf(first)) + '. ' + (why ? 'Not possible: ' + why + '.' : ''), [...ok.map(([c, r]) => [placeShort(c) + ' · ' + E.hhmm(r.at) + (r.fee ? ' · ¥' + r.fee.toLocaleString('en') : ''), () => (tog ? pickMode(c, r) : done(c, false))]), ['Cancel', back]], 'phone'); };
  const pickMode = (c, r) => card('Tonight', r.group ? 'Every one of them is close enough to you and to each other for a night together.' : 'A night for all of you isn\u2019t open: ' + (r.groupWhy || 'not yet') + '. They come as company; anything more is one at a time, after the others have gone.', [...(r.group ? [['A night together', () => done(c, true)]] : []), ['Company', () => done(c, false)], ['Cancel', back]], 'phone');
  const done = (c, together) => { closeCard(); const r = E.act(S, { type: 'invite', who: who.slice(), where: c, together }); if (!r.ok) { toast('Not now: ' + r.why + '.'); return back(); }
    const what = placeShort(c) + ', ' + E.hhmm(r.at); for (const w of who) { const th = E.chatThread(S, w); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'sys', t: (w === first ? 'Invite: ' : nameOf(first) + '\u2019s invite: ') + what + (who.length > 1 ? ' (with ' + who.filter((x) => x !== w).map(nameOf).join(', ') + ')' : '') + '. Yes.' }); }
    drawTabs(); persist(); try { CIN.ticket(c, r.at, r.fee, who.slice()); } catch (e) {} /* r3.2.0: the reservation card and the keycard chime */ toast((who.length > 1 ? who.map(nameOf).join(', ') : nameOf(first)) + ': yes. ' + what + (r.fee ? ' · ¥' + r.fee.toLocaleString('en') : '') + '.');
    const th = E.chatThread(S, first); th.m.push({ d: S.clock.day, min: S.clock.min, f: 'yash', t: who.length > 1 ? 'Come over? ' + placeShort(c) + ', around ' + E.hhmm(r.at) + '. ' + who.filter((x) => x !== first).map(nameOf).join(' and ') + ' too.' : 'Come over? ' + placeShort(c) + ', around ' + E.hhmm(r.at) + '.' }); th.wait = true;
    const note = `THE PAGE (decided, not yours to change): Yash just invited her${who.length > 1 ? ' together with ' + who.filter((x) => x !== first).map(nameOf).join(' and ') : ''} to ${GAME.places[c].name} now; she said yes and will be there about ${E.hhmm(r.at)}${r.group ? '; it is a night for all of them, and she wants that' : ''}. Reply in her own voice, short: yes, the when and where. Nothing physical happens by text; stay inside the heat cap.`;
    if (from === 'map') { showMap(); chatReply(first, 'reply', note); } else { threadView(first); chatReply(first, 'reply', note); } };
  askMore(); }
function inviteWho() { const ws = GAME.romance.filter((w) => S.rel[w] && S.rel[w].met && E.hasContact(S, w)); if (!ws.length) return toast('No numbers yet.'); card('Invite someone', 'Call or text her over, or go to her. The page checks her day, the place and the time.', [...ws.map((w) => [nameOf(w), () => inviteSheet(w, 'map')]), ['Cancel', closeCard]], 'phone'); }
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

