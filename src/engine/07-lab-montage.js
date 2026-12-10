/* ---------- "Scene Lab": one standalone scene, outside the story ----------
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
  S.lab = { v: 1, women: ws, stage: o.stage, place: o.place, season: L.seasons[o.season] ? o.season : 'spring', time: L.times[o.time] ? o.time : 'E', opening: L.openings[o.opening] ? o.opening : 'already', outfit: L.outfits[o.outfit] || o.outfit === 'o5' ? o.outfit : null, group: ws.length > 1, run: Number.isInteger(o.run) && o.run >= 0 ? o.run : 0 }; /* which lab scene this is on the device (her "today") */
  S.arc = 'F'; S.clock = { day: L.seasons[S.lab.season][0], min: L.times[S.lab.time][0] }; S.today = Object.assign(S.today, { day: S.clock.day });
  S.knows = { 'nick:chai-boy': ws.includes('mio') ? ws.slice() : [] }; S.props = {};
  for (const w of ws) { const r = S.rel[w]; Object.assign(r, { met: true, status: 'active', T: st.T, D: st.D, R: st.R, X: st.X, tier: st.tier, prot: st.prot /* protection is never assumed in the lab either; the stage says what they already use */, alone: true, lastSeen: S.clock.day, stance: S.lab.group ? 'S3' : 'S0' });
    const home = keys(G.homes || {}).find((c) => G.homes[c] === w); if (home) S.knows['home:' + w] = ['yash'];
    for (const f of st.done) S.ledger.push({ d: S.clock.day - 1, scene: 0, who: [w], fam: f, act: 'before', place: null, tier: st.tier, prot: st.prot, lab: true }); /* no place: never makes this place "new" */
    for (const f of st.talk) { S.doors[w] = S.doors[w] || {}; S.doors[w][f] = { kind: 'talk', scene: 0, turn: 0, quote: 'talked about before (lab setup)' }; S.doors[w][f + '~talk'] = S.doors[w][f]; } }
  for (const [x, f] of L.knowsWhen || []) if (x.every((w) => ws.includes(w))) S.flags[f] = true;
  if (S.lab.group) { for (const k of labPairs(ws)) { S.bond[k] = o.stage === 'deep' ? 4 : 3; S.pairX[k] = 1; }
    for (const x of ws) for (const y of ws) if (x !== y) (S.aware['rom:' + x] = S.aware['rom:' + x] || {})[y] = { s: 'knows', how: 'seeded', by: 'lab', d: S.clock.day, scene: 0, hit: true, seen: true }; }
  const pl = G.places[o.place]; if (pl.key) S.keys[o.place] = { by: pl.key, d: S.clock.day, q: 'lab setup' }; /* the setup gives them the place */
  openScene(S, { kind: 'scene', place: o.place, here: ws.slice(), title: 'Scene Lab' }); S.today.played = []; S.today.slotScenes = {};
  { const fit = S.lab.outfit || (L.openingFit || {})[S.lab.opening]; if (fit) for (const w of ws) S.scene.fit[w] = fit; } /* the outfit is a fact; art falls back where her pictures don't exist */
  for (const w of ws) S.scene.will[w] = 'yes'; /* in the lab they want this by setup */
  S.flow = 'menu'; return S; }
function labSection(S) {
  if (!S.lab) return ''; const L = G.lab, lb = S.lab, st = L.stages[lb.stage]; const names = lb.women.map(firstName); const nm = names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0];
  const out = [G.txt.lab, `SETUP: ${nm} with Yash. Where they stand: ${st.name} (${st.hint}) Opening: ${L.openings[lb.opening]}. ${L.times[lb.time][1]}, ${L.seasons[lb.season][1]}.${lb.card ? ' Tone the player asked for: ' + lb.card + ' (if the gate allows it).' : ''}`];
  if (lb.group && groupOpen(S) && !groupWaiting(S).length) out.push(G.txt.labGroup.replace('{N}', String(lb.women.length)) + '\n' + G.txt.groupPlay); /* rivalry and play between them */
  return out.join('\n'); }
function pairOf(a, b) { return G.pairs[a + '|' + b] ? a + '|' + b : b + '|' + a; }
function storyGroupReady(S, who) { /* a shared night outside the Lab, by arithmetic. Free roam only for now (Volume 1's story stays locked; Volume 2 adds the Harem Ladder). Every woman: Bond 85+, friction under 40, a scene alone with him; every pair: pair bond 2+, pair tension 1 or less */
  if (S.lab || !S.flags || !S.flags.freeRoam) return 'shared nights open after Volume 1'; const ws = [...new Set(who || [])]; if (ws.length < 2 || ws.length > LAB_MAX) return 'two to four women';
  for (const w of ws) { const r = S.rel[w]; if (!G.romance.includes(w) || !r || !r.met || !bondOn(S, w)) return 'not someone for this'; if (r.bond < G.bond.ceil.J85) return firstName(w) + ' isn\u2019t that close to you yet'; if ((r.fric || 0) >= G.bond.kissOnlyAt) return 'things are sore with ' + firstName(w); if (!r.alone) return firstName(w) + ' isn\u2019t there with you yet'; }
  for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) { const k = pairOf(ws[i], ws[j]); if ((S.bond[k] || 0) < 2) return firstName(ws[i]) + ' and ' + firstName(ws[j]) + ' aren\u2019t close enough'; if ((S.pairX[k] || 0) > 1) return 'there\u2019s tension between ' + firstName(ws[i]) + ' and ' + firstName(ws[j]); }
  return null; }
function storyWomen(S) { return S.scene.here.filter((h) => G.romance.includes(h) && S.rel[h] && S.rel[h].met); }
function storyGroupOpen(S) { const sc = S.scene; if (S.lab || sc.kind !== 'scene') return false; const ws = storyWomen(S); if (ws.length < 2) return false;
  if (sc.here.some((h) => h !== 'yash' && !ws.includes(h))) return false; const asked = (S.today.grpWith || []); if (!ws.every((w) => asked.includes(w))) return false; /* each of them came for this: she accepted an invite to be together tonight */
  if (storyGroupReady(S, ws)) return false; if (placeIntimateOK(S, sc.place) || minorNear(S)) return false; if (sc.violence || S.today.violence || drunk(S, 'yash')) return false;
  return ws.every((w) => !drunk(S, w) && !sc.closed[w]); }
function groupWomen(S) { return S.lab ? S.lab.women : storyWomen(S); }
function groupOpen(S) { /* 19 §3 for the lab group: every item the setup can know; the signals (items 3 and 8) are checked per turn in applyReply. outside the Lab, storyGroupOpen */
  if (!S.lab) return storyGroupOpen(S);
  const lb = S.lab; const sc = S.scene; if (!lb || !lb.group || lb.women.length < 2) return false;
  if (sc.here.some((h) => h !== 'yash' && !lb.women.includes(h))) return false; if (!lb.women.every((w) => sc.here.includes(w))) return false;
  if (placeIntimateOK(S, sc.place)) return false; /* public places too */ if (minorNear(S)) return false;
  if (S.scene.violence || S.today.violence || drunk(S, 'yash')) return false;
  return lb.women.every((w) => !drunk(S, w) && !sc.closed[w]); } /* the setup is their agreement; the room checks (nobody else, no child near, sober, no violence, nobody stopped) still hold; any place */
function groupSignals(S) { return groupOpen(S); } /* the lab setup is the group's agreement (history they lived, like every other setup fact), so nobody re-proves it with a tag each scene; current willingness is still each woman's own yes for what she does, her stop closes the group (groupOpen: sc.closed), and the reader checks for anyone unwilling */
function freeTime(S) { S.today.freeOpen = true; S.mapOn = true; } /* a new slot is free time on the map */
function eventPlan(S, ev) { if (S.plans.length >= ((G.planPolicy.event || {}).cap || 3) || S.plans.some((p) => p.id === 'p-' + ev.id)) return null; const p = Object.assign({ id: 'p-' + ev.id, notice: false }, ev.plan); S.plans.push(p); return p; } /* a story event's plan is canon (trusted), but goes through one door with the same cap */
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
  const sc = S.scene; const out = { status: null, notes: [] }; sc.closedAt = S.clock.min; sc.closedDay = S.clock.day; /* when it ended (the fire's handoff reads it) */
  const ev = sc.event ? evById(sc.event) : null;
  if (!S.lab && sc.kind === 'scene' && sc.open && S.today) (S.today.got = S.today.got || []).push({ k: 'scene', ev: sc.event || null, place: sc.place, who: (sc.here || []).filter((h) => h !== 'yash' && G.chars[h] && G.chars[h].role !== 'minor' && G.chars[h].role !== 'antagonist') }); /* the diary is built from what the page committed */
  if (ev?.associationInvite && (!S.association?.result || !sc.open || S.eventsDone.includes(ev.id))) return out;
  { const dl = decisionsOf(S, ev); if (dl && !dl.some(([id]) => id === S.flags[decideFlag(ev)])) return out; }
  sc.open = false;
  if (!S.lab) for (const id of sc.here.filter((h) => G.romance.includes(h))) { const how = sc.closed[id] ? 'stop' : S.ledger.some((l) => l.scene === sc.n && l.who.includes(id)) ? 'intimate' : null; if (how) { S.today.ended = S.today.ended || {}; S.today.ended[id] = how; } } /* how today's last scene with her ended, from the page's own records (additive; cleared with the day) */
  if (ev) { S.eventsDone.push(ev.id); for (const f of ev.sets || []) { if (G.clues[f]) { if (!S.clues.includes(f)) S.clues.push(f); } else S.flags[f] = true; } if (ev.quest && sc.moved.eventQuest && !(S.quests[ev.quest[0]] >= ev.quest[1])) { S.quests[ev.quest[0]] = ev.quest[1]; sc.qsteps.push(`◆ ${ev.quest[0]} step ${ev.quest[1]}`); const qo = G.questOutcomes[ev.quest[0]]; if (qo && ev.quest[1] === qo.step - 1 && !S.flags['qout:' + ev.quest[0]]) { S.flags['qout:' + ev.quest[0]] = wakeOutcome(S); S.quests[ev.quest[0]] = qo.step; sc.qsteps.push(`◆ ${ev.quest[0]}: ${S.flags['qout:' + ev.quest[0]]}`); } } if (sc.moved.eventQuest || ev.questOnPlay) for (const [qid, qn] of ev.alsoQuest || []) if (!S.lab && (S.quests[qid] || 0) < qn) { S.quests[qid] = qn; sc.qsteps.push(`◆ ${qid} step ${qn}`); } /* the event is the step; the outcome is arithmetic (wakeOutcome) */ if (ev.plan) eventPlan(S, ev); }
  for (const plan of S.plans.filter((p) => p.id !== G.association.handoff.id && planKept(S, p))) {
    S.plans = S.plans.filter((p) => p !== plan);
    logPlan(S, plan, 'kept');
    out.notes.push(`Plan kept with ${firstName(plan.who)}`); out.notes.push(...questMilestones(S, plan.who)); rapport(S, plan.who, 1); /* a kept plan is a fact; allies warm to it too */ { const n = bump(S, plan.who, G.bond.planKept, 'plan kept'); if (n) out.notes.push(n); }
  }
  if (sc.acts.length) { const ws = [...new Set(S.ledger.filter((l) => l.scene === sc.n).flatMap((l) => l.who))]; S.last3.unshift({ place: sc.place, who: ws, fams: [...new Set(sc.acts)], d: S.clock.day }); S.last3 = S.last3.slice(0, 3); }
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) { const ws = sc.here.filter((h) => bondOn(S, h)); for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) { const k = S.bond[ws[i] + '|' + ws[j]] != null ? ws[i] + '|' + ws[j] : S.bond[ws[j] + '|' + ws[i]] != null ? ws[j] + '|' + ws[i] : [ws[i], ws[j]].sort().join('|'); if (S.flags['pairDay:' + k] === S.clock.day || (S.bond[k] || 0) >= ceil(S).bond) continue; S.flags['pairDay:' + k] = S.clock.day; S.bond[k] = (S.bond[k] || 0) + 1; out.notes.push(firstName(ws[i]) + ' & ' + firstName(ws[j]) + ' closer'); } } /* the women grow closer by time spent together, not by a tag */
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) for (const id of sc.here.filter((h) => bondOn(S, h))) { const n = bump(S, id, bondPace(S).scene, 'time together'); if (n) out.notes.push(n); } /* a scene seen through together */
  if (!S.lab) for (const id of G.romance.filter((w) => G.chars[w].cover && S.rel[w])) { const pl = G.places[sc.place] || {}; if (S.ledger.some((l) => l.scene === sc.n && l.who.includes(id)) && pl.privacy !== 'P1' && S.rel[id].cover < 3) { S.rel[id].cover++; out.notes.push(firstName(id) + ': cover ' + S.rel[id].cover + '/3'); } } /* intimacy anywhere less than private raises her risk */
  if (!S.lab && sc.kind === 'scene' && sc.turn > 0) out.notes.push(...questMilestones(S));

  if (sc.kind === 'scene' && (sc.turn >= 4 || sc.held)) S.today.slotFull = Object.assign({}, S.today.slotFull, { [slotOf(sc.startMin)]: true }); /* a full scene uses the whole slot */
  timePasses(S, sc.startMin, out, { tick: true }); /* one clock rule for map and scenes */
  out.status = statusLine(S); return out;
}
function tick(S, out) {
  const slot = slotOf(S.clock.min);
  for (const plan of S.plans.slice()) {
    const end = G.cal.slots[plan.slot]?.[1] ?? 1260;
    if (plan.day > S.clock.day || (plan.day === S.clock.day && S.clock.min < end)) continue;
    if (!plan.notice && S.rel[plan.who]?.met && bondOn(S, plan.who)) {
      for (const n of [bump(S, plan.who, G.bond.planBroken, 'broken plan'), friction(S, plan.who, G.bond.frictionBroken)]) if (n) out.notes.push(n);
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
    post(S, e.offFrom, e.offscreen); /* the event names its sender (data) */
    if (e.hidden && e.quest && !(S.quests[e.quest[0]] >= e.quest[1])) S.quests[e.quest[0]] = e.quest[1];
  }
  associationClock(S, out.notes);
}

function recordA24(S) {
  if (S.flags.a24) return S.flags.a24; const ch = [];
  for (let i = S.log.length - 1; i >= 0; i--) { const e = S.log[i]; if (e.kind !== 'scene') continue; if (/^(begin the scene)$/.test(e.choice || '')) break; if (e.choice) ch.push(e.choice); }
  const kind = (t) => /police|detective|hayase/.test(t) ? 'police' : /okabe/.test(t) ? 'okabe' : /principal|tanabe/.test(t) ? 'principal' : /quiet|keep looking/.test(t) ? 'quiet' : /\bmio\b.*\bwant|what she wants|ask mio/.test(t) ? 'mio' : null;
  const k = ch.reverse().flatMap((choice) => choice.toLowerCase().split(/[.!?;]+/))
    .filter((clause) => !UNREALIZED.test(clause)).map(kind).find(Boolean) || 'none';
  S.flags.a24 = k; return k;
}


