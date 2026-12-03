/* ---------- the turn ---------- */
const FAILTXT = (f) => f.map((x) => x.replace(/^[A-Z]{2}-\d+\s*/, '')).join('; ');
const CONSENT_FAIL = /^SC-07 |unwilling|said stop|reluctance|opt-out/i, OUTSIDE_FAIL = /bystander|participation|outsider|SC-01 an act names|SC-08|not present|not taking part/i; /* r2.13.1: the reader's Q4 gets the group note, not a bare "fix" */
function fixText(fails) { return fails.map((f) => { const h = (GAME.fixHints || []).find(([re]) => re.test(f)); return h ? f.replace(h[0], h[1]) : FAILTXT([f]); }).join('; ') + '. Keep every line and machine line that was fine; change only what this note names, and never take out something that was allowed to make the note go away'; } /* r3.2.2 (day-2 trail): a retry note says what to add, not only what failed ("no number" made the writer delete her text instead of recording the swap) */
function redraftNote(fails, again) { /* r2.4.3 (owner trail): a refused draft was never shown, so nothing in it happened; the writer gets what to do, never a story fact ("she hesitated") it would then act out */
  const c = fails.filter((f) => CONSENT_FAIL.test(f)), o = fails.filter((f) => !CONSENT_FAIL.test(f) && OUTSIDE_FAIL.test(f)), rest = fails.filter((f) => !c.includes(f) && !o.includes(f));
  return 'NOTE FROM THE ENGINE: ' + (again ? 'earlier drafts of this turn were not used and are not part of the story: nobody in them' : 'the last draft of this turn was not used and is not part of the story: nobody in it') + ' said or did anything. Write the turn fresh from the same moment, keeping every rule and the gate packet.' +
    (c.length ? ' A check read a line as someone not wanting what happened' + (() => { const q = [...new Set(c.map((f) => (/\("([^"]+)"\)/.exec(f) || [])[1]).filter(Boolean))]; return q.length ? ' (the words read as a stop: ' + q.map((x) => '"' + x + '"').join(', ') + '; if she means "don\'t stop", write it as one phrase)' : ''; })() + '. She decides as herself: if she wants it, show it plainly in her own words or actions (no permission speech); if she truly hesitates, no act with her follows in that turn. Do not add a refusal because of this note.' : '') +
    (o.length ? ' A check read someone as outside the moment: in an agreed lab group, show the watching woman taking part by her own choice; anyone else nearby never sees or notices it and is never part of it.' : '') +
    (rest.length ? ' Fix: ' + fixText(rest) + '.' + (() => { const hs = [...new Set(rest.filter((f) => /SC-10|injury or violence/.test(f)).map((f) => { const w = (/\("([^"]+)"\)/.exec(f) || [])[1] || f; const h = GAME.unsafeHint.find(([re]) => re.test(w)); return h ? h[1] : GAME.unsafeHint[GAME.unsafeHint.length - 1][1]; }))]; return hs.length ? ' ' + hs.join(' ') : ''; })() + (rest.some((f) => /power used/.test(f)) ? ' A chosen title game and degrading talk stay as they are; never tie them to a real grade, job or a threat.' : '') + (again ? ' If the gate packet does not allow something yet, let the people steer it in character.' : '') : ''); }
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
  const snapBefore = E.snapshot(S); const lenBefore = Object.fromEntries(Object.entries(E.threadsOf(S)).map(([k, v]) => [k, v.m.length]));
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
  const tier = writerTier(kind); const effort = effortFor(kind, bp); try { res = await write(bp.prompt, { onText, signal: ctl.signal, tier, effort, kind, cut: Object.assign(cutOf(kind, retry), { effort }) }); }
  catch (e) { if (!live(T)) return; busy = false; const code = e && e.code; /* r2.3.20 (GIGO R04): building the prompt used a texture; a reply that never came uses nothing */ if (aborted || !/^(not_granted|sampling_disabled|not_declared|capability_disabled|capability_removed|invalid_request|transform_error|queue_overflow)$/.test(code || '')) E.countReal(S, bp.kind, bp.tokens, E.tok((e && e.text) || ''), aborted ? 'failed' : code === 'cancelled' ? 'aborted' : 'error', tier); if (aborted) { IO.trailNote({ outcome: 'stopped while writing', fails: aborted }, kind); return contentFail(kind, action, aborted, retry, snapBefore); } return platformFail(e, kind, action); }
  if (!live(T)) return; /* a stale reply: the game or its generation changed while it was written */
  E.countReal(S, bp.kind, bp.tokens, E.tok(res.text), 'ok', tier, res); E.countUse(S, bp.kind, bp.tokens, E.tok(res.text), retry);
  const P = E.parseReply(kind === 'scene' && action.react ? E.dropEcho(res.text, action.react) : res.text); const notes = E.repair(S, P); { const cut = E.rosterTrim(S, P, kind); if (cut.length && Array.isArray(notes)) notes.push(...cut); } /* r2.4.4: the cast is fixed; an absent person's line is taken out */ if (kind === 'hub') E.checkHubOptions(S, P); if (kind === 'hub' || kind === 'scene') { const tn = E.typeOptions(S, P, kind); if (tn.length && Array.isArray(notes)) notes.push(...tn); } /* r3.2.2: every option resolves to one handler before it is shown */
  if (kind === 'heatpass') { const lastE = [...S.log].reverse().find((x) => x.kind === 'scene'); const f = E.checkText(S, P.prose, { heat: 2, who: S.scene.here }); { const had = new Set([...S.scene.acts, ...S.ledger.filter((l) => l.scene === S.scene.n).map((l) => l.fam)]); const L = E.scriptLines(P.prose); const extra = E.detectFams(E.actText(L)).filter((x) => !had.has(x)); if (extra.length) f.push('IN-07 a heat pass adds no new acts (' + extra.join(', ') + ')'); const ws = S.scene.here.filter((x) => GAME.romance.includes(x)); f.push(...E.guardFails(S, L, { women: ws, act: true, strict: true })); for (const w of ws) { const c = E.consentScan(S, L, w); if (c.stop || c.incap || c.hold) f.push('SC-07 a heat pass keeps her yes (' + w + ')'); } } /* A-15: same events, same people, her yes intact */ if (!f.length && lastE) { const rf = await secondRead(P.prose, T); if (!live(T)) return; if (rf === 'cancelled') { busy = false; return platformFail({ code: 'cancelled' }, kind, action); } f.push(...rf); } if (f.length) S.meta.real && S.meta.real.failed++; if (f.length || !lastE) { busy = false; return contentFail(kind, action, f, true, snapBefore); } lastE.prose = E.restyle(P, S); delete lastE.md; delete lastE.pl; delete lastE.ic; S.pending = null; busy = false; vnPlay(lastE); showFlow(); IO.markDirty(S.slot, S.log.indexOf(lastE)); return persist(); }
  let staged;
  try { staged = E.stageTurn(S, P, kind, { world: !!action.world, who: action.who, choice: action.choice || action.typed, typed: action.typed, decision: action.decision, gain: action.gain, prot: action.prot, talk: action.talk, mend: action.mend, tell: action.tell, deed: action.deed }); }
  catch (err) { staged = { result: { ok: false, fails: ['ENGINE could not apply this turn (' + String(err?.message || err).slice(0, 80) + ')'] } }; }
  const r = staged.result;
  if (kind === 'scene' && staged.draft && S.scene.here.some((w) => GAME.romance.includes(w) && ((staged.draft.scene.closed[w] && !S.scene.closed[w]) || (staged.draft.scene.will[w] === 'notnow' && S.scene.will[w] !== 'notnow')))) { VO.stop(); cgClear(); } /* r2.4.3: a stop in the draft silences her voice and the close-up at once (display only; the draft writes nothing into the game unless it is kept) */
  const trace = (outcome) => IO.trailNote({ outcome, fails: r.fails || [], dropped: r.dropped || [], selected: bp.selected, trimmed: bp.trimmed, privacy: bp.context?.knowledge,
    ...(kind === 'scene' ? { dialogue: E.dialogueStats(P.prose) } : {}), ...(kind === 'scene' || kind === 'interlude' ? { cardEcho: E.cardEcho(S, P.prose, kind === 'interlude' ? [action.who] : S.scene.here) } : {}), /* r3.2.2: telemetry only */ /* r2.12.0 (O1 diagnostic): speech vs narration, in the debug trail only */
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
  if (kind === 'interlude') { if (action.world) S.worldQueue = S.worldQueue.filter((x) => x !== (action.about || action.who)); else { S.rel[action.who].interlude = true; S.interludeQueue = S.interludeQueue.filter((x) => x !== action.who); } addEntry({ n: S.log.length, d: S.clock.day, min: S.clock.min, kind: 'interlude', prose: P.prose, ...((() => { const pp = E.povPlace(S, action.who); return pp.code ? { loc: pp.code } : {}; })()) }); /* r3.2.2: her place, so the stage shows where she is */ if (S.flow !== 'dayEnd') { S.flow = 'closed'; S.mapOn = false; } persist(); return showFlow(); } /* r2.2.5 (Codex D-N2): the interlude is read first; Continue at its end goes on (map, next interlude or hub) */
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
  { const iv = E.interruptDue(S); if (iv) { entry.menu = null; addEntry(entry); phoneCard(lenBefore, P.prose); addEntry({ kind: 'note', text: `${E.hhmm(S.clock.min)} · Something is wrong: the night breaks off here.` }); turnBase = E.snapshot(S); endScene('scene'); if (S.flow === 'closed') next(); return; } } /* r3.0.1: an interrupting fixed point (the fire) ends the open scene at its minute; who was with Yash comes with him */
  S.flow = 'menu'; draftTyped = null; entry.snap = E.snapshot(S); addEntry(entry); E.packUndo(S); /* r2.2.4 (A-24): older undo points become differences; twelve kept at any length of game. r2.2.6 (Codex D-N1): the flow is set before the undo point is taken, so a rewind lands on the choices */
  phoneCard(lenBefore, P.prose);
  drawMenu(fm); drawBar(); persist();
}
const tnorm = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
function phoneCard(lenBefore, prose) {
  const items = []; const shownIn = (t) => !!prose && !!tnorm(t) && tnorm(prose).includes(tnorm(t));
  for (const [id, th] of Object.entries(E.threadsOf(S))) { const add = th.m.slice((lenBefore || {})[id] || 0).filter((x) => !x.inbox && x.f !== 'yash' && x.f !== 'sys' && !(shownIn(x.t) && delete x.unread)); /* r2.13.0: inbox entries are announced by the loop below */ if (add.length) items.push({ id, n: add.length, who: add[add.length - 1].who || null, t: add[add.length - 1].t }); }
  for (const m of E.inbox(S).filter((x) => !x.shown)) { m.shown = true; if (shownIn(m.text)) continue; const it = items.find((x) => x.id === m.from); if (it) { it.n++; it.t = m.text; } else items.push({ id: m.from, n: 1, who: null, t: m.text }); }
  if (!items.length) return; addEntry({ kind: 'phone', d: S.clock.day, min: S.clock.min, items }); const last = items[items.length - 1]; banner(last.id, last.who, last.t); drawTabs(); }
function montageFallback(plan) { S.pending = null; addEntry({ kind: 'note', text: `${E.fmtDate(plan.from)} to ${E.fmtDate(plan.to)}: the days pass.` }); S.flow = 'dayEnd'; showFlow(); persist(); }
/* r3.2.2 (owner): Effort. Fast = low everywhere. Smart (default) = medium only where nuance pays: a charged or intimate turn, two or more women, an interlude,
   a fixed story event; low on routine turns and hubs. Rich = medium on every story and interlude turn. Texts, montage and the reader stay on quick. */
function effortFor(kind, bp) { const e = S.set.effort || 'smart'; if (!['scene', 'interlude', 'hub', 'heatpass'].includes(kind) || e === 'fast') return 'low'; if (e === 'rich') return kind === 'hub' ? 'low' : 'medium';
  if (kind === 'interlude') return 'medium'; if (kind === 'hub') return 'low'; const sc = S.scene; const women = sc.here.filter((h) => GAME.romance.includes(h)).length; const ev = sc.event ? E.evById(sc.event) : null;
  return sc.heat >= 1 || (bp && bp.intimate) || kind === 'heatpass' || women >= 2 || (ev && (ev.force || ev.epilogue)) ? 'medium' : 'low'; }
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
  if (!retried) { const note = redraftNote(fails, false); return runTurn(kind, Object.assign({}, action, { note: (action.react && action.note ? action.note + '\n' : '') + note, firstFails: fails || [] }), true); } /* r3.2.1: the first draft's reasons travel with the retry, so the card can say both */
  const base = curBase || snap, tapped = snap; E.restore(S, base); curBase = null; S.pending = null; IO.deviceSave(S); showFlow(); /* r2.11.1 (lab trail day 204): Try again starts from the state after the tap, not before it */
  const why = [...new Set([...(action.firstFails || []), ...(fails || [])].map((x) => x.replace(/^[A-Z]{2}-\d+\s*/, '').replace(/^SECOND READER:\s*/, 'safety check: ')))].slice(0, 3).join('; '); /* r2.3.10: say what the page refused (the owner tests with it) */
  const again = Object.assign({}, action, { note: redraftNote([...(action.firstFails || []), ...(fails || [])], true), firstFails: [] });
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
  for (const m of E.inbox(S).filter((x) => !x.shown)) { m.shown = true; addEntry({ kind: 'msg', from: m.from, text: m.text }); }
  if (S.lab) { S.flow = 'labEnd'; showFlow(); return persist(); } /* r2.3.8: a lab scene ends here: no day, texts or arcs */
  if (ev && ev.closesArc) { E.recordA24(S); S.arcSummary.A = S.chronicle.filter((c) => c.d <= 30).map((c) => c.line).join(' ').slice(0, 900); S.flow = 'arcEnd'; addEntry({ kind: 'note', text: 'End of Arc A: Fine Print.' }); }
  else if (ev && ev.epilogue) { S.arcSummary.B = S.chronicle.filter((c) => c.d > 30).map((c) => c.line).join(' ').slice(0, 900); S.flags.volume1 = true; S.flow = 'volumeEnd'; addEntry({ kind: 'note', text: 'End of Volume 1: Closing Time.' }); } /* r3.0.0 */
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
