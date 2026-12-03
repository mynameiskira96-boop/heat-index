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
    ...row('yen', 'Money and standing', yen(S.yash.purse)), ...row('quest', 'Threads, clues, plans', `${Object.keys(S.quests).length} / ${S.clues.length} / ${S.plans.length}`), ...row('chat', 'Messages', String(E.inbox(S).length)),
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
      seg('Writer', 'writer', [['light', 'Fast'], ['balanced', 'Standard'], ['best', 'Best']], 'Best writes richer scenes but takes longer.'),
      row('Effort', 'How hard the Standard writer thinks. Smart thinks harder only on charged, shared, interlude and big story turns; Rich on every story turn (slower, uses more of your limit).', [['fast', 'Fast'], ['smart', 'Smart'], ['rich', 'Rich']], (v) => (S.set.effort || 'smart') === v, (v) => setOpt('effort', v))), /* r3.2.2: unset = Smart (a new game stays the same as r3.2.1's) */
    grp('eye', 'Screen',
      seg('Text size', 'text', [['S', 'Small'], ['M', 'Medium'], ['L', 'Large']]),
      seg('Option values', 'deltas', [[true, 'Show'], [false, 'Hide']], 'What each choice adds, under it.'),
      seg('Relationships', 'numbers', [[false, 'Words'], [true, 'Numbers']], 'How People shows each bond.'),
      seg('Motion', 'motion', [[true, 'On'], [false, 'Off']], 'Moving backgrounds and effects.'),
      row('Breathing', 'The women breathe softly on screen. This device only.', [[true, 'On'], [false, 'Off']], (v) => STG.breatheOn === v, (v) => { STG.setBreathe(v); moreSheet(); }), /* r3.2.0: was in the beta's Look panel */
      seg('Intimate close-ups', 'cg', [[true, 'On'], [false, 'Off']], 'Pictures during intimate moments.')),
    grp('sound', 'Sound', h('p', { class: 'muted small sethint' }, 'The iPhone silent switch can mute sound.'),
      row('Music', 'Soft music that follows the scene. This device only.', [[true, 'On'], [false, 'Off']], (v) => MUS.on === v, (v) => { MUS.set(v); moreSheet(); }),
      row('Ambience', 'Rain, trains, café noise.', [[true, 'On'], [false, 'Off']], (v) => SND.live === v, (v) => { if (SND.live !== v) toggleSound(); moreSheet(); }),
      row('Her voice', 'Sounds in intimate scenes. This device only.', [[true, 'On'], [false, 'Off']], (v) => VO.on === v, (v) => { VO.set(v); moreSheet(); }),
      row('Sound effects', 'Taps, texts and a heartbeat in heated moments. This device only.', [[true, 'On'], [false, 'Off']], (v) => CIN.FX.on === v, (v) => { CIN.FX.set(v); moreSheet(); })), /* r3.2.0: was in the beta's Look panel */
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
  if (!S) return; const day = S.clock.day; const da = dayArt(kind, day, S.scene.place); if (!da) return; dayCardClear(); CIN.clear('.vcard:not(.cg),.arrive'); /* r3.2.0: the day card owns the screen; a story card or a ticket on screen finishes first (CIN.seq) */
  const wx = E.weatherOf(S, day); const line = kind === 'night' ? S.chronicle.filter((c) => c.d === day).map((c) => c.line).join(' ') : ''; const info = kind === 'morning' && !da.arc ? dayInfo(day).slice(0, 3) : [];
  const txt = da.arc ? [h('div', { class: 'k' }, 'Arc ' + da.arc.id), h('div', { class: 'n' }, da.arc.name), h('div', { class: 's' }, `${E.fmtDate(day)} · Day ${day}`)]
    : kind === 'morning' ? [h('div', { class: 'k' }, `Day ${day}`), h('div', { class: 'n' }, 'Good morning.'), h('div', { class: 's' }, `${E.fmtDate(day)} · ${WXW[wx] || ''}`)]
    : [h('div', { class: 'k' }, `End of Day ${day}`), h('div', { class: 'n' }, E.fmtDate(day)), line ? h('p', { class: 'dl' }, line) : null];
  const c = h('div', { class: 'dayov ' + kind + (da.arc ? ' arc' : ''), 'aria-hidden': 'true', onclick: () => c.remove() }, rimg(da.k, 'dcimg', null), h('div', { class: 'dctext' }, ...txt, info.length ? h('ul', { class: 'mlist' }, info.map(([i, t, col]) => h('li', { style: `--c:${col}` }, ic(i), t))) : null));
  CIN.seq(() => { if (!S || S.clock.day !== day) return; dayCardClear(); document.body.append(c); setTimeout(() => c.remove(), da.arc ? 4200 : 3400); }, () => {}); }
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
function msgsFor(id) { const th = E.threadsOf(S)[id] || { m: [] }; const legacy = E.inbox(S).filter((x) => x.from === id).map((x) => ({ d: x.d, min: x.min || 0, f: id, t: x.text, legacy: 1 })); return [...legacy, ...th.m.filter((x) => !x.inbox)].sort((p, q) => p.d * 1440 + p.min - (q.d * 1440 + q.min)); }
function chatUnread() { let n = 0; for (const [id, th] of Object.entries(E.threadsOf(S))) { if (th.ping) n++; n += th.m.filter((x) => x.unread).length; } return n; }
function threadIds() { const cs = E.chatContacts(S); const extra = [...new Set(E.inbox(S).map((m) => m.from))].filter((f) => f !== 'yash' && GAME.chars[f] && !cs.some((c) => c.id === f)).map((id) => ({ id, ok: false, ro: true })); return [...cs, ...extra]; }
function lastLine(id) { const m = msgsFor(id); const x = m[m.length - 1]; return x ? (x.f === 'yash' ? 'You: ' : x.who ? x.who + ': ' : '') + x.t : ''; }
function phoneSheet() { markRead(); drawTabs(); if (openId) return threadView(openId); phoneHome(); }
function phoneHome() {
  openId = null; const seg = h('div', { class: 'seg tabseg' }, [['chats', 'Chats'], ['pulse', 'Pulse']].map(([k, t]) => h('button', { 'aria-pressed': phoneTab === k ? 'true' : 'false', onclick: () => { phoneTab = k; phoneHome(); } }, t)));
  if (phoneTab === 'pulse') return sheet('Phone', 'phone', seg, pulseFeed());
  const rows = threadIds().map(({ id, ok, ro }) => { const th = E.threadsOf(S)[id] || { m: [] }; const un = (th.ping ? 1 : 0) + th.m.filter((x) => x.unread).length; const st = GAME.romance.includes(id) ? E.chatStatus(S, id) : null; const ll = lastLine(id);
    const sub = chatBusy === id ? h('span', { class: 'typing' }, 'typing…') : th.ping ? h('span', { class: 'new' }, 'New message') : !ok && !ro ? h('span', { class: 'muted' }, 'No number yet') : th.wait ? h('span', { class: 'muted' }, st && st.state !== 'free' ? `Seen. ${st.state === 'asleep' ? 'Asleep' : 'Busy'}: ${st.desc}` : 'Seen') : h('span', { class: 'muted' }, ll || (st ? st.desc : 'Say hello'));
    return h('button', { class: 'thread-row', onclick: () => { threadView(id); } }, face(id, moodOf(id), 'md'), h('span', { class: 'tr-body' }, h('b', {}, (U.chatName && U.chatName[id]) || nameOf(id)), sub), un ? h('span', { class: 'badge in' }, String(un)) : null); });
  const plans = S.plans.length ? h('div', { class: 'card' }, h('div', { class: 'sec', style: 'margin:0 0 .4rem' }, ic('cal'), 'Plans'), ...S.plans.map((p) => h('div', { class: 'plan' }, calChip(p.day), h('span', { class: 'body' }, h('b', {}, p.what), h('div', { class: 'muted small' }, SLOTW[p.slot] || p.slot)), p.notice ? h('span', { class: 'muted small' }, 'cancelled') : h('button', { class: 'x', onclick: () => { E.act(S, { type: 'cancel', id: p.id }); { const m = E.post(S, 'yash', `Sorry, I can't make it: ${p.what}. Can we move it?`); if (m) m.shown = true; } persist(); phoneHome(); } /* r2.9: one cancel path (logged) */ }, 'Send notice')))) : null;
  sheet('Phone', 'phone', seg, h('div', { class: 'threads' }, rows), plans);
  for (const { id, ok } of threadIds()) { const th = E.threadsOf(S)[id]; if (!ok || !th) continue; if (th.ping || (th.wait && E.chatStatus(S, id).state === 'free' && !th.retry)) { /* answers arrive when you open the chat */ } }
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
    h('div', { class: 'chatfoot' }, !fam && E.planWhy(S, id, S.clock.day + 1, 'E', '') !== 'not someone to plan with' ? h('button', { class: 'x planbtn', onclick: () => planSheet(id, false) }, ic('cal'), 'Make a plan') : null, !fam && GAME.romance.includes(id) && S.rel[id] && S.rel[id].met ? h('button', { class: 'x planbtn', onclick: () => inviteSheet(id, 'phone') }, ic('heart'), 'Invite now') : null, /* r3.1.0 */ (th.quick || []).length && !th.wait && chatBusy !== id ? h('div', { class: 'quick' }, th.quick.map((q) => h('button', { class: 'qr', onclick: () => sendChat(id, q) }, q))) : null, h('div', { class: 'row' }, ta, h('button', { class: 'primary sendb', 'aria-label': 'Send', onclick: () => sendChat(id, ta.value), disabled: chatBusy || busy ? true : null }, ic('send'))));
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
function banner(id, who, text) { const b = h('button', { class: 'banner ios', style: `--c:${famColor(who) || colorOf(id)}`, onclick: afterRead(() => { b.remove(); threadView(id); }) }, face(id, moodOf(id), 'xs'), rimg('ic-envelope', 'env'), h('span', { class: 'bn-b' }, h('b', {}, who ? `${who} · ${threadName(id)}` : threadName(id) || 'Message'), h('span', { class: 'muted small bn-t' }, text ? ' ' + text.slice(0, 70) : ' sent you a message')), ic('chev', 'flip')); CIN.seq(() => { const old = $('.banner'); if (old) old.remove(); CIN.FX.tick(); document.body.append(b); setTimeout(() => b.remove(), 6500); }); /* r3.2.0: a text waits for a full-screen card to finish, then drops in with its tick */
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
