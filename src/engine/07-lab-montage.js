/* ---------- r2.3.8 "Scene Lab": one standalone scene, outside the story (owner 2026-11-19) ----------
   The setup declares the history (stats, tier, what they have done, what was talked about); everything that decides consent is still
   decided on the page: her yes, a protection moment (an internal finish still needs both, on the page), signal doors in her own words,
   stop, the reader. A lab game lives in its own device slot ('lab') and never reaches a story slot or the cloud (io.js). */
const LAB_SLOT = 'lab', LAB_MAX = 4;
function labPairKey(a, b) { return G.pairs[a + '|' + b] ? a + '|' + b : b + '|' + a; }
function labPairs(ws) { const out = []; for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) out.push(labPairKey(ws[i], ws[j])); return out; }
function labPlaces(women) { return keys(G.places).filter((c) => { const p = G.places[c]; if (p.household) return false; const h = (G.homes || {})[c]; return !h || (women || []).includes(h); }); }
function labWhy(o) { /* null, or why this setup cannot be played (the screen greys the choice out with this reason) */
  const L = G.lab; const ws = (o && o.women) || []; if (!ws.length || ws.length > LAB_MAX) return 'pick one to ' + LAB_MAX + ' women';
  if (ws.some((w) => !G.romance.includes(w)) || new Set(ws).size !== ws.length) return 'only the six romance women';
  if (!L.stages[o.stage]) return 'pick where they stand'; if (!labPlaces(ws).includes(o.place)) return 'not a place for this';
  if (ws.length > 1 && !L.groupFrom.includes(o.stage)) return 'with more than one woman, pick First time or later (before a first kiss there is nothing to share)';
  return null; }
function labState(o, set) {
  const why = labWhy(o); if (why) throw new Error('lab setup: ' + why);
  const L = G.lab, st = L.stages[o.stage], ws = o.women.slice(); const S = fresh(LAB_SLOT, set);
  S.lab = { v: 1, women: ws, stage: o.stage, place: o.place, season: L.seasons[o.season] ? o.season : 'spring', time: L.times[o.time] ? o.time : 'E', opening: L.openings[o.opening] ? o.opening : 'already', card: G.cards.includes(o.card) ? o.card : null, outfit: L.outfits[o.outfit] || o.outfit === 'o5' ? o.outfit : null, group: ws.length > 1, run: Number.isInteger(o.run) && o.run >= 0 ? o.run : 0, past: Array.isArray(o.past) ? o.past.filter((p) => p && p.t && typeof p.t === 'object').slice(-6) : [] }; /* r2.4.2: which lab scene this is on the device (her "today") and what earlier lab scenes said (habits) */
  S.arc = 'F'; S.clock = { day: L.seasons[S.lab.season][0], min: L.times[S.lab.time][0] }; S.today = Object.assign(S.today, { day: S.clock.day });
  S.knows = { 'nick:chai-boy': ws.includes('mio') ? ws.slice() : [] }; S.props = {};
  for (const w of ws) { const r = S.rel[w]; Object.assign(r, { met: true, status: 'active', T: st.T, D: st.D, R: st.R, X: st.X, tier: st.tier, prot: st.prot /* r2.8.1 (owner): protection is never assumed in the lab either; the stage says what they already use */, interlude: true, lastSeen: S.clock.day, stance: S.lab.group ? 'S3' : 'S0' });
    S.knows['num:' + w] = ['yash']; const home = keys(G.homes || {}).find((c) => G.homes[c] === w); if (home) S.knows['home:' + w] = ['yash'];
    for (const f of st.done) S.ledger.push({ d: S.clock.day - 1, scene: 0, who: [w], fam: f, act: 'before', place: null, card: null, tier: st.tier, prot: st.prot, lab: true }); /* no place: never makes this place "new" (S-10) */
    for (const f of st.talk) { S.doors[w] = S.doors[w] || {}; S.doors[w][f] = { kind: 'talk', scene: 0, turn: 0, quote: 'talked about before (lab setup)' }; S.doors[w][f + '~talk'] = S.doors[w][f]; } }
  for (const [x, f] of L.knowsWhen || []) if (x.every((w) => ws.includes(w))) S.flags[f] = true;
  if (S.lab.group) { for (const k of labPairs(ws)) { S.bond[k] = o.stage === 'deep' ? 4 : 3; S.pairX[k] = 1; }
    for (const x of ws) for (const y of ws) if (x !== y) (S.aware['rom:' + x] = S.aware['rom:' + x] || {})[y] = { s: 'knows', how: 'seeded', by: 'lab', d: S.clock.day, scene: 0, hit: true, seen: true }; }
  const pl = G.places[o.place]; if (pl.key) S.keys[o.place] = { by: pl.key, d: S.clock.day, q: 'lab setup' }; /* the setup gives them the place */
  openScene(S, { kind: 'scene', place: o.place, here: ws.slice(), title: 'Scene Lab' }); S.scene.lastOfDay = false; S.today.played = []; S.today.slotScenes = {};
  if (S.lab.card && allowedCards(S, ws[0]).includes(S.lab.card)) S.scene.card = S.lab.card;
  { const fit = S.lab.outfit || (L.openingFit || {})[S.lab.opening]; if (fit) for (const w of ws) S.scene.fit[w] = fit; } /* the outfit is a fact; art falls back where her pictures don't exist */
  for (const w of ws) S.scene.will[w] = 'yes'; /* r2.6.1 (owner): in the lab they want this by setup */
  S.flow = 'menu'; return S; }
function labSection(S) {
  if (!S.lab) return ''; const L = G.lab, lb = S.lab, st = L.stages[lb.stage]; const names = lb.women.map(firstName); const nm = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const out = [G.txt.lab, `SETUP: ${nm} with Yash. Where they stand: ${st.name} (${st.hint}) Opening: ${L.openings[lb.opening]}. ${L.times[lb.time][1]}, ${L.seasons[lb.season][1]}.${lb.card ? ' Tone the player asked for: ' + lb.card + ' (if the gate allows it).' : ''}`];
  if (lb.group && groupOpen(S) && !groupWaiting(S).length) out.push(G.txt.labGroup.replace('{N}', String(lb.women.length)) + '\n' + G.txt.groupPlay); /* r3.2.1: rivalry and play between them */
  return out.join('\n'); }
function pairOf(a, b) { return G.pairs[a + '|' + b] ? a + '|' + b : b + '|' + a; }
function storyGroupReady(S, who) { /* r3.1.0 (owner 2026-12-02, master design v2.1 §0.3 M3): a shared night outside the Lab, by arithmetic. Free roam only for now (Volume 1's story stays locked; Volume 2 adds the Harem Ladder). Every woman: Bond 85+, friction under 40, her interlude done; every pair: pair bond 2+, pair tension 1 or less */
  if (S.lab || !S.flags || !S.flags.freeRoam) return 'shared nights open after Volume 1'; const ws = [...new Set(who || [])]; if (ws.length < 2 || ws.length > LAB_MAX) return 'two to four women';
  for (const w of ws) { const r = S.rel[w]; if (!G.romance.includes(w) || !r || !r.met || !bondOn(S, w)) return 'not someone for this'; if (r.bond < G.bond.ceil.J85) return firstName(w) + ' isn\u2019t that close to you yet'; if ((r.fric || 0) >= G.bond.kissOnlyAt) return 'things are sore with ' + firstName(w); if (!r.interlude) return firstName(w) + ' isn\u2019t there with you yet'; }
  for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) { const k = pairOf(ws[i], ws[j]); if ((S.bond[k] || 0) < 2) return firstName(ws[i]) + ' and ' + firstName(ws[j]) + ' aren\u2019t close enough'; if ((S.pairX[k] || 0) > 1) return 'there\u2019s tension between ' + firstName(ws[i]) + ' and ' + firstName(ws[j]); }
  return null; }
function storyWomen(S) { return S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); }
function storyGroupOpen(S) { const sc = S.scene; if (S.lab || sc.kind !== 'scene') return false; const ws = storyWomen(S); if (ws.length < 2) return false;
  if (sc.here.some((h) => h !== 'yash' && !ws.includes(h))) return false; const asked = (S.today.grpWith || []); if (!ws.every((w) => asked.includes(w))) return false; /* each of them came for this: she accepted an invite to be together tonight */
  if (storyGroupReady(S, ws)) return false; if (placeIntimateOK(S, sc.place) || minorNear(S)) return false; if (sc.violence || S.today.violence || drunk(S, 'yash')) return false;
  return ws.every((w) => !drunk(S, w) && !sc.closed[w]); }
function groupWomen(S) { return S.lab ? S.lab.women : storyWomen(S); }
function groupOpen(S) { /* 19 §3 for the lab group: every item the setup can know; the signals (items 3 and 8) are checked per turn in applyReply. r3.1.0: outside the Lab, storyGroupOpen */
  if (!S.lab) return storyGroupOpen(S);
  const lb = S.lab; const sc = S.scene; if (!lb || !lb.group || lb.women.length < 2) return false;
  if (sc.here.some((h) => h !== 'yash' && !lb.women.includes(h))) return false; if (!lb.women.every((w) => sc.here.includes(w))) return false;
  if (placeIntimateOK(S, sc.place)) return false; /* r2.6.3 (owner): public places too */ if (minorNear(S)) return false;
  if (S.scene.violence || S.today.violence || drunk(S, 'yash')) return false;
  return lb.women.every((w) => !drunk(S, w) && !sc.closed[w]); } /* r2.6.1 (owner): the setup is their agreement; the room checks (nobody else, no child near, sober, no violence, nobody stopped) still hold; r2.6.3: any place */
function groupSignals(S) { return groupOpen(S); } /* r2.3.19 (owner, lab rejections): the lab setup is the group's agreement (history they lived, like every other setup fact), so nobody re-proves it with a tag each scene; current willingness is still each woman's own yes for what she does (SC-12), her stop closes the group (groupOpen: sc.closed), and the reader checks for anyone unwilling */
function openHub(S) { const prev = S.scene; S.scene = Object.assign(clone(prev), { kind: 'hub', here: [], heat: 0, held: false, card: null, firsts: [], closed: {}, will: {}, moved: {}, moves: [], stars: [], qsteps: [], acts: [], open: false, event: null, frame: null, startMin: S.clock.min, turn: 0, forks: 0, decisions: 0, letRun: false, violence: false, easy: 0, qn: 0, fit: {}, willAt: {}, refused: [], risk: {}, state: '', near: 0 });
  const hubEv = dueEvents(S, slotOf(S.clock.min)).find((e) => e.hub); S.scene.hubEvent = hubEv ? hubEv.id : null; S.today.hubWritten = true; S.mapOn = false; return S.scene; }
function hubChosen(S) { const id = S.scene.hubEvent; if (!id || S.eventsDone.includes(id)) return; const ev = evById(id); S.eventsDone.push(id); if (ev.plan) eventPlan(S, ev); }
function eventPlan(S, ev) { if (S.plans.length >= ((G.planPolicy.event || {}).cap || 3) || S.plans.some((p) => p.id === 'p-' + ev.id)) return null; const p = Object.assign({ id: 'p-' + ev.id, notice: false }, ev.plan); S.plans.push(p); return p; } /* r2.9: a story event's plan is canon (trusted), but goes through one door with the same cap */
function planKept(S, plan) {
  const sc = S.scene;
  const [start, end] = G.cal.slots[plan.slot] || [0, 1440];
  if (plan.day !== S.clock.day || !sc.here.includes(plan.who) ||
      (G.places[plan.where] && sc.place !== plan.where)) return false;
  const arrived = sc.moved.placeSince ?? sc.startMin;
  if (plan.at != null) return arrived <= plan.at && S.clock.min >= plan.at;
  return arrived < end && S.clock.min >= start;
}
function closeScene(S) {
  const sc = S.scene; const out = { status: null, notes: [] }; sc.closedAt = S.clock.min; sc.closedDay = S.clock.day; /* r3.0.1: when it ended (the fire's handoff reads it) */
  const ev = sc.event ? evById(sc.event) : null;
  if (!S.lab && sc.kind === 'scene' && sc.open && S.today) (S.today.got = S.today.got || []).push({ k: 'scene', ev: sc.event || null, place: sc.place, who: (sc.here || []).filter((h) => h !== 'yash' && G.chars[h] && G.chars[h].role !== 'minor' && G.chars[h].role !== 'antagonist') }); /* r3.2.2: the diary is built from what the page committed */
  if (ev?.associationInvite && (!S.association?.result || !sc.open || S.eventsDone.includes(ev.id))) return out;
  { const dl = decisionsOf(S, ev); if (dl && !dl.some(([id]) => id === S.flags[decideFlag(ev)])) return out; }
  sc.open = false;
  if (!S.lab) for (const id of sc.here.filter((h) => G.romance.includes(h))) { const how = sc.closed[id] ? 'stop' : S.ledger.some((l) => l.scene === sc.n && l.who.includes(id)) ? 'intimate' : null; if (how) { S.today.ended = S.today.ended || {}; S.today.ended[id] = how; } } /* r2.12.0: how today's last scene with her ended, from the page's own records (additive; cleared with the day) */
  if (ev) { S.eventsDone.push(ev.id); for (const f of ev.sets || []) { if (G.clues[f]) { if (!S.clues.includes(f)) S.clues.push(f); } else S.flags[f] = true; } if (ev.quest && sc.moved.eventQuest && !(S.quests[ev.quest[0]] >= ev.quest[1])) { S.quests[ev.quest[0]] = ev.quest[1]; sc.qsteps.push(`◆ ${ev.quest[0]} step ${ev.quest[1]}`); const qo = G.questOutcomes[ev.quest[0]]; if (qo && ev.quest[1] === qo.step - 1 && !S.flags['qout:' + ev.quest[0]]) { S.flags['qout:' + ev.quest[0]] = wakeOutcome(S); S.quests[ev.quest[0]] = qo.step; sc.qsteps.push(`◆ ${ev.quest[0]}: ${S.flags['qout:' + ev.quest[0]]}`); } } if (sc.moved.eventQuest || ev.questOnPlay) for (const [qid, qn] of ev.alsoQuest || []) if (!S.lab && (S.quests[qid] || 0) < qn) { S.quests[qid] = qn; sc.qsteps.push(`◆ ${qid} step ${qn}`); } /* r2.6.0: the event is the step; the outcome is arithmetic (wakeOutcome) */ if (ev.fee && sc.turn > 0 && pay(S, ev.fee)) { out.notes.push('¥' + ev.fee.toLocaleString('en')); } /* r2.6.0: a fixed cost, charged by the page */ if (ev.plan) eventPlan(S, ev); if (ev.after && !S.worldQueue.includes(ev.after)) S.worldQueue.push(ev.after); }
  for (const plan of S.plans.filter((p) => p.id !== G.association.handoff.id && planKept(S, p))) {
    S.plans = S.plans.filter((p) => p !== plan);
    logPlan(S, plan, 'kept');
    out.notes.push(`Plan kept with ${firstName(plan.who)}`); out.notes.push(...questMilestones(S, plan.who)); rapport(S, plan.who, 1); /* r2.6.0: a kept plan is a fact; allies warm to it too */ { const n = bump(S, plan.who, G.bond.planKept, 'plan kept'); if (n) out.notes.push(n); } /* r2.5.0 */
  }
  if (sc.acts.length) { const ws = [...new Set(S.ledger.filter((l) => l.scene === sc.n).flatMap((l) => l.who))]; S.last3.unshift({ place: sc.place, card: sc.card || pickCard(S, ws[0]) || 'Tender', who: ws, fams: [...new Set(sc.acts)], d: S.clock.day }); S.last3 = S.last3.slice(0, 3); }
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) { const ws = sc.here.filter((h) => bondOn(S, h)); for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) { const k = S.bond[ws[i] + '|' + ws[j]] != null ? ws[i] + '|' + ws[j] : S.bond[ws[j] + '|' + ws[i]] != null ? ws[j] + '|' + ws[i] : [ws[i], ws[j]].sort().join('|'); if (S.flags['pairDay:' + k] === S.clock.day || (S.bond[k] || 0) >= ceil(S).bond) continue; S.flags['pairDay:' + k] = S.clock.day; S.bond[k] = (S.bond[k] || 0) + 1; out.notes.push(firstName(ws[i]) + ' & ' + firstName(ws[j]) + ' closer'); } } /* r2.5.1: the women grow closer by time spent together, not by a tag */
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) for (const id of sc.here.filter((h) => bondOn(S, h))) { const n = bump(S, id, bondPace(S).scene, 'time together'); if (n) out.notes.push(n); } /* r2.5.0: a scene seen through together */
  if (!S.lab) for (const id of G.romance.filter((w) => G.chars[w].cover && S.rel[w])) { const pl = G.places[sc.place] || {}; if (S.ledger.some((l) => l.scene === sc.n && l.who.includes(id)) && pl.privacy !== 'P1' && S.rel[id].cover < 3) { S.rel[id].cover++; out.notes.push(firstName(id) + ': cover ' + S.rel[id].cover + '/3'); } } /* r2.5.0 (RL-22 from data): intimacy anywhere less than private raises her risk */
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) out.notes.push(...questMilestones(S)); /* r2.6.0 */

  if (sc.kind === 'scene' && (sc.forks > 1 || sc.held)) S.today.slotFull = Object.assign({}, S.today.slotFull, { [slotOf(sc.startMin)]: true }); /* r2.1.7 (R-10, EN-03): a full scene uses the whole slot */
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) { if ((WD().food || []).includes(sc.place) && (S.today.meals || 0) < WD().mealsPerDay) { S.today.meals = (S.today.meals || 0) + 1; out.notes.push('Ate at ' + ((G.places[sc.place] || {}).name || 'the table')); } /* r2.8.0: a scene at a table is a meal */
    if (reviewDue(S) && sc.here.includes(G.warnings.from) && sc.place === G.warnings.place) { /* r2.9.1: the review happens at the office, not in any scene with him */ const c = courseOf(S); c.review = S.clock.day; c.last = S.clock.day; setStanding(S, Math.max(1, S.yash.standing)); out.notes.push('Scholarship review done: Standing 1/5, on notice'); } }
  timePasses(S, sc.startMin, out, { late: true, tick: true }); /* r2.9.1: one clock rule (was: hunger and tick here, the late rule copied, no late-evening cost in scenes) */
  out.status = statusLine(S); return out;
}
function tick(S, out) {
  const slot = slotOf(S.clock.min);
  for (const plan of S.plans.slice()) {
    const end = G.cal.slots[plan.slot]?.[1] ?? 1260;
    if (plan.day > S.clock.day || (plan.day === S.clock.day && S.clock.min < end)) continue;
    if (!plan.notice && S.rel[plan.who]?.met && bondOn(S, plan.who)) {
      for (const n of [bump(S, plan.who, G.bond.planBroken, 'broken plan'), friction(S, plan.who, G.bond.frictionBroken)]) if (n) out.notes.push(n); /* r2.5.0 */
    } else if (!plan.notice && S.rel[plan.who]?.met) {
      S.rel[plan.who].T = Math.max(0, S.rel[plan.who].T - 1);
      out.notes.push(`${firstName(plan.who)} T▼ (broken plan)`);
    } else if (!plan.notice && S.rap[plan.who] != null) {
      rapport(S, plan.who, -1);
      out.notes.push(`${firstName(plan.who)} ▼ (broken plan)`);
    }
    S.plans = S.plans.filter((p) => p.id !== plan.id);
    logPlan(S, plan, plan.notice ? 'called off' : 'missed');
  }
  for (const e of G.events) {
    if (S.eventsDone.includes(e.id) || !e.offscreen) continue;
    const endSlotIdx = G.cal.slotOrder.indexOf(e.slot || 'N');
    const passed = S.clock.day > e.to || (S.clock.day === e.to && G.cal.slotOrder.indexOf(slot) > endSlotIdx);
    if (!passed) continue;
    S.eventsDone.push(e.id);
    if (e.offNeeds && !evalNeeds(S, e.offNeeds)) {
      S.flags['unseen-event:' + e.id] = true;
      continue;
    }
    post(S, e.offFrom, e.offscreen); /* r2.9: the event names its sender (data) */
    if (e.hidden && e.quest && !(S.quests[e.quest[0]] >= e.quest[1])) S.quests[e.quest[0]] = e.quest[1];
  }
  associationClock(S, out.notes);
  for (const id of G.romance) { const r = S.rel[id]; if (r.met && !r.interlude && r.D >= 2 && r.T >= 1 && !S.interludeQueue.includes(id)) S.interludeQueue.push(id); }
}

/* ---------- weekly pace and montage (01 §2, EN-18; r2) ---------- */
const mondayOf = (day) => day - ((dow(day) + 6) % 7);
const arcStart = (day) => G.cal.arcs.some((a) => a.from === day);
function isOpenDay(S, day) {
  if (S.pace !== 'week') return true;
  const d = dow(day); if (d === 0 || d === 6 || isHoliday(day) || arcStart(day)) return true;
  if (G.fixedPoints.some(([, fd, v]) => fd === day && v === 'P')) return true;
  if (associationProtected(S, day)) return true;
  if (S.plans.some((p) => p.day === day)) return true;
  if (G.events.some((e) => e.force && e.from <= day && e.to >= day && !S.eventsDone.includes(e.id))) return true;
  return !!(S.week && S.week.mon === mondayOf(day) && S.week.pick === d);
}
function weekChoices(S, day) {
  const out = []; const mon = mondayOf(day); const probe = Object.assign({}, S, { week: null });
  for (let d = Math.max(day, mon); d <= mon + 4; d++) { if (d > lastDay(S) || isOpenDay(probe, d)) continue; const w = dow(d); const why = [];
    if (w === 4 && S.rel.akari.met && (S.flags['AKARI-SECRET'] || S.clues.includes('AKARI-SECRET'))) why.push('Thursday nights at Tamayura');
    if (w === 2 && S.rel.mio.met && S.rel.mio.T >= 1) why.push("Mio's day off");
    if ((w === 1 || w === 4) && S.rel.akari.met) why.push('seminar');
    if (w === 3 && S.rel.airi.met) why.push("Airi's literature club");
    if ((w === 2 || w === 4) && S.rel.saki.met) why.push('Saki coaches in the evening');
    if (G.events.some((e) => !S.eventsDone.includes(e.id) && e.from <= d && e.to >= d && e.slot !== 'M' && !e.hub && evalNeeds(Object.assign({}, S, { clock: { day: d, min: 720 } }), e.needs))) why.push('something is going on');
    out.push({ day: d, dow: w, why }); }
  const score = (c) => c.why.reduce((n, y) => n + (/going on/.test(y) ? 3 : /seminar/.test(y) ? 1 : 2), 0);
  return out.sort((a, b) => score(b) - score(a) || a.day - b.day);
}
function needWeekPick(S, day) { return S.pace === 'week' && !(S.week && S.week.mon === mondayOf(day)) && weekChoices(S, day).length > 0; }
function setWeekPick(S, day, pickDow) { S.week = { mon: mondayOf(day), pick: pickDow == null ? null : +pickDow }; }
function montagePlan(S) {
  if (S.pace !== 'week') return null; const days = []; let d = S.clock.day + 1;
  while (d <= lastDay(S) && !isOpenDay(S, d) && days.length < 6) { days.push(d); d++; }
  return days.length ? { days, focus: Math.min(2, Math.floor(days.length / 3)) } : null;
}
function focusLead(S) { if ((S.flags['C08-ARC-B-OPEN']) && !S.clues.includes('C08') && !S.flags['lead-registry']) return 'lead-registry'; return null; }
function companionOK(S, id, day) { const r = S.rel[id]; const c = ceil(S); return !!(r && r.met && G.romance.includes(id) && r.status !== 'closed' && r.X <= 3 && (day - (r.focusDay == null ? -99 : r.focusDay)) >= 14 && (bondOn(S, id) ? r.bond < arcCap(S) : (r.T < c.T || r.R < 5 || r.D < c.D))); } /* r2.8.1 (QA): with Bond, offered only while it can still rise */
function focusOptions(S, day) {
  day = day || S.clock.day; const L = S.focusLog || {}; const weekly = (k) => !(L[k] != null && day - L[k] < 7);
  return [
    { k: 'study', ok: day - S.yash.studyDay >= 7 && S.yash.standing < 5 },
    { k: 'meals', ok: weekly('meals') && shiftsThisWeek(S) < WD().pay.perWeek }, { k: 'cash', ok: weekly('cash') && shiftsThisWeek(S) < WD().pay.perWeek },
    { k: 'companion', ok: G.romance.some((id) => companionOK(S, id, day)), who: G.romance.filter((id) => companionOK(S, id, day)) },
    { k: 'train', ok: weekly('train') && keys(S.yash.apt).some((a) => S.yash.apt[a] < G.strength.max) },
    { k: 'investigate', ok: weekly('investigate') && !!focusLead(S) && S.yash.purse >= 600 },
    { k: 'rest', ok: weekly('rest') }, { k: 'family', ok: weekly('family') }
  ];
}
function applyFocus(S, f) { // the engine re-checks every limit; the page's buttons are never trusted (EN-18)
  const day = S.clock.day; const opt = focusOptions(S, day).find((o) => o.k === f.k); if (!opt || !opt.ok) return null;
  const nm = (id) => G.chars[id].name.replace(/^(Mr|Mrs|Ms|Dr)\. /, '').split(' ')[0]; let note = null;
  if (f.k === 'study') { setStanding(S, S.yash.standing + 1); S.yash.studyDay = day; courseOf(S).last = day; note = 'Standing ▲ (study)'; }
  else if (f.k === 'meals' || f.k === 'cash') note = shiftPay(S, f.k);
  else if (f.k === 'companion') { const id = f.who; const st = f.stat; const c = ceil(S); if (!companionOK(S, id, day) || !['T', 'R', 'D'].includes(st)) return null; const r = S.rel[id]; if (bondOn(S, id)) { const n = bump(S, id, 3, 'time together'); if (!n) return null; r.focusDay = day; note = n; } else { const capv = st === 'T' ? c.T : st === 'D' ? c.D : 5; if (r[st] >= capv) return null; r[st]++; r.focusDay = day; note = `${nm(id)} ${st}▲ (time together)`; } }
  else if (f.k === 'train') { const a = f.apt; if (!(a in S.yash.apt)) return null; note = practise(S, a, G.strength.train, false); if (!note) return null; note += ' (training)'; }
  else if (f.k === 'investigate') { const lead = focusLead(S); if (!lead || !pay(S, 600)) return null; S.flags[lead] = true; note = 'A lead to follow up: the land registry'; }
  else if (f.k === 'rest') { S.today.late = false; S.yash.lateStreak = 0; earn(S, 1000); note = 'Rest: late nights cleared'; }
  else if (f.k === 'family') { S.flags.famFocus = day; const pn = practise(S, 'heart', G.strength.train, false); note = 'A long call home' + (pn ? ' · ' + pn : ''); } /* r2.8.1 (owner, QA D-5): Heart practice, like the map's Call home */
  if (!note) return null; S.focusLog[f.k] = day; return note;
}
function shiftsThisWeek(S) { const d = S.clock.day; return (S.yash.shiftDays || []).filter((x) => d - x < 7).length; } /* r2.8.1 (owner, QA D-3): shifts in the last 7 days, map and focus alike */
function shiftPay(S, k) { /* r2.8.0: one pay rule for a map shift and a week's focus; cash work before permission raises Exposure (RL-25) */
  S.yash.shiftDays = (S.yash.shiftDays || []).filter((x) => S.clock.day - x < 7).concat(S.clock.day);
  const P = WD().pay; let note; if (k === 'meals') { earn(S, P.meals); note = `Tamayura shift: fed, ¥${P.meals.toLocaleString('en')} saved`; } else { earn(S, P.cash); note = `Tamayura shift: +¥${P.cash.toLocaleString('en')}`; if (!S.flags.permOK) { S.yash.cashShifts++; if (S.yash.cashShifts === 1 || S.yash.cashShifts % 3 === 0) { S.yash.exposure = Math.min(3, S.yash.exposure + 1); note += ' · Exposure ▲ (cash work)'; } } }
  if (!S.flags['focusRap:' + S.arc] && (WD().pay.warms || []).length) { S.flags['focusRap:' + S.arc] = true; const up = WD().pay.warms.filter((a) => rapport(S, a, 1)); if (up.length) note += ' · ' + up.map(firstName).join(', ') + ' ▲'; } return note; } /* r2.9.1: who warms to his first shift each arc is data (G.world.pay.warms) */
/* r2.8.0 "Every number counts": coursework, hunger and the review are page arithmetic, shown before a tap */
function courseOf(S) { const y = S.yash; if (!y.course || typeof y.course !== 'object') y.course = { n: 0, last: null, slip: null, review: null }; return y.course; }
function courseCheck(S, notes) { if (S.lab) return; const c = courseOf(S), d = S.clock.day, W = WD().study; if (d < G.cal.classFrom) return; if (G.cal.summerBreak && d >= G.cal.summerBreak.from) { c.last = d; return; } /* r3.0.1: no coursework in the summer break; the week restarts after it */ if (c.last == null) c.last = d; /* the first class day starts the week */
  if (S.yash.standing > 0 && d - Math.max(c.last, c.slip == null ? -99 : c.slip, G.cal.classFrom) >= W.slipDays) { setStanding(S, S.yash.standing - 1); c.slip = d; notes.push('Standing ▼ (a week without study)'); }
  if (S.yash.standing <= 0 && c.review !== 'due') { c.review = 'due'; notes.push('The scholarship office wants to see you'); } else if (S.yash.standing >= 2 && c.review === 'due') c.review = null; }
function reviewDue(S) { return !S.lab && courseOf(S).review === 'due'; }
function studyView(S) { const c = courseOf(S), W = WD().study, per = W.per; if (c.last === S.clock.day) return { done: true }; if (S.yash.standing >= 5) return { top: true };
  const n = Math.min(per, c.n + 1), wait = n >= per ? Math.max(0, S.yash.studyDay + (W.upEvery || 7) - S.clock.day) : 0; return { n, per, up: n >= per && !wait, wait }; } /* r2.8.1 (owner, QA D-4): the rise comes at most once a week (canon Q5, shared with the Study focus); points past it wait */
function studyDo(S) { const v = studyView(S), c = courseOf(S); if (v.done) return null; c.last = S.clock.day; if (v.top) return 'coursework kept up'; if (v.up) { c.n = 0; S.yash.studyDay = S.clock.day; setStanding(S, S.yash.standing + 1); return 'Standing ▲ ' + S.yash.standing + '/5'; } c.n = v.n; return 'Coursework ' + c.n + '/' + v.per + (v.wait ? ' · Standing ▲ in ' + v.wait + (v.wait === 1 ? ' day' : ' days') : ''); }
function hungerCheck(S, notes) { if (S.lab || !S.today.hubWritten) return; /* a day that is all story gives no chance to eat: no penalty */ const t = S.today, H = WD().hunger || []; let k = t.hunger || 0; const m = S.clock.min;
  while (k < H.length && m >= H[k][0]) { if ((t.meals || 0) < H[k][1]) { setEnergy(S, -1); notes.push('Hungry: energy ▼'); } k++; } t.hunger = k; }
function hungry(S) { if (S.lab || !S.today.hubWritten) return false; const m = S.clock.min; return (S.today.meals || 0) < (WD().hunger || []).filter(([at]) => m >= at - 60).reduce((x, [, n]) => Math.max(x, n), 0); } /* behind on meals, from an hour before each check */
function runMontage(S, plan, picks) {
  const current = montagePlan(S);
  if (!current || current.focus !== plan?.focus || current.days.length !== plan?.days?.length ||
      current.days.some((day, i) => day !== plan.days[i])) return null;
  plan = current;
  const notes = [], msgs0 = inbox(S).length; let applied = [];
  for (let i = 0; i < plan.days.length; i++) {
    notes.push(...startDay(S)); S.today.played = ['M', 'A', 'E', 'N']; S.today.meals = WD().mealsPerDay; /* r2.8.0: summarised days are fed days */
    if (i === 0) for (const f of (picks || []).slice(0, plan.focus)) { const n = applyFocus(S, f); if (n) { notes.push(n); applied.push(f); } }
    familyPing(S); S.clock.min = 1320; tick(S, { notes });
  }
  return { from: plan.days[0], to: plan.days[plan.days.length - 1], notes, picks: applied, msgs: inbox(S).slice(msgs0) };
}
function recordA24(S) {
  if (S.flags.a24) return S.flags.a24; const ch = [];
  for (let i = S.log.length - 1; i >= 0; i--) { const e = S.log[i]; if (e.kind !== 'scene') continue; if (/^(begin the scene)$/.test(e.choice || '')) break; if (e.choice) ch.push(e.choice); }
  const kind = (t) => /police|detective|hayase/.test(t) ? 'police' : /okabe/.test(t) ? 'okabe' : /principal|tanabe/.test(t) ? 'principal' : /quiet|keep looking/.test(t) ? 'quiet' : /\bmio\b.*\bwant|what she wants|ask mio/.test(t) ? 'mio' : null;
  const k = ch.reverse().flatMap((choice) => choice.toLowerCase().split(/[.!?;]+/))
    .filter((clause) => !UNREALIZED.test(clause)).map(kind).find(Boolean) || 'none';
  S.flags.a24 = k; return k;
}


