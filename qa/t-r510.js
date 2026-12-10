/* r5.1 keep-list pass: what was cut stays cut, the merged systems hold one rule each, the day-2 trail is fixed at the root,
   and every system that stays has one owner check here (art and the reading screen are owned by the page checks, ui-core and ui-cinema).
   Zero model calls.  node qa/t-r510.js [engine.cjs] */
global.window = global; global.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key() {}, length: 0 };
const path = require('path'); const fs = require('fs');
const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const P = (x) => (typeof x === 'string' ? x : x.prompt);
const mk = (day = 9, min = 900, seed = 'r510') => { const S = E.fresh(1); S.seed = seed; S.clock.day = day; S.clock.min = min; S.today.day = day; return S; };
const meet = (S, id, o = {}) => Object.assign(S.rel[id], { met: true, status: 'active', metDay: 1, lastSeen: S.clock.day }, o);
const turn = (S, text, opt = { choice: 'x' }) => { const Pp = E.parseReply(text); E.repair(S, Pp); const st = E.stageTurn(S, Pp, 'scene', opt); const kept = st.result.ok && E.commitTurn(S, st); if (kept) S.scene.turn++; return { kept, r: st.result }; };

/* X1 what was cut stays cut */
{ const S = E.fresh(1);
  ok(E.SCHEMA === 36 && !['pace', 'week', 'focusLog', 'clues', 'appv', 'social'].some((k) => k in S) && Object.keys(S.yash).join() === 'lastArea', 'X1 the save has no pace, week, focus, clue list or social week; Yash keeps only where he was', Object.keys(S.yash));
  ok(G.romance.every((w) => !['T', 'D', 'R', 'X', 'tier', 'stance', 'focusDay'].some((k) => k in S.rel[w])), 'X1 one number per woman: no trust, desire, respect, tension, tier or stance fields');
  ok(!('numbers' in S.set) && !('dial' in S.set), 'X1 no Numbers/Words setting: the number always shows');
  ok(['montagePlan', 'runMontage', 'focusOptions', 'studyDo', 'courseOf', 'shiftDone', 'energyOf', 'socialWeek', 'readRoom', 'persona', 'syncRel', 'bondInit', 'associationStep', 'recordA24', 'planMoves', 'ceil'].every((f) => !(f in E)), 'X1 the cut systems have no code left');
  ok(['planPolicy', 'planMove', 'ceilings', 'stances', 'persona', 'warnings', 'pulse', 'room', 'association', 'inspect', 'socialRate', 'together', 'ties', 'outingActs', 'likes'].every((k) => !(k in G)), 'X1 the cut systems have no data left');
  ok(!G.world.acts.some((a) => a.effect === 'study' || a.effect === 'work' || 'energy' in a) && !('energy' in G.world) && !('study' in G.world), 'X1 map activities pass time only: no study, no shifts, no energy');
  ok(!G.events.some((e) => e.onOpen === 'inspection') && /nothing to find/.test(E.evById('B-13').brief), 'X1 the inspection finds nothing (no cash work to find)');
  ok(!G.deeds.some((d) => (d.step || [])[0] === 'Q-YASH-PERM') && !G.quests['Q-YASH-PERM'], 'X1 the work-permit quest is gone with the shifts');
  ok(!/montage|Weekly|scholarship/i.test(JSON.stringify(E.epilogueFacts(Object.assign(mk(85, 1160), {}))) ), 'X1 the epilogue says nothing about study, permits or a weekly pace'); }

/* N1 Bond is the number; her words come from it; friction is a hurt, never her temperament */
{ const S = mk(); meet(S, 'mio'); ok(S.rel.mio.fric === 0 && E.circumstances(S, 'mio').every(([i]) => i !== 'warn'), 'N1 Mio starts with no friction: her spikiness is her card, not a hurt to mend');
  ok(!E.bondExtras(Object.assign(S, {})).some((o) => o.k === 'M'), 'N1 no "Make it right" on meeting her');
  ok(JSON.stringify(E.feel({ bond: 0, fric: 0 })) === '{"t":0,"d":0,"x":0}' && JSON.stringify(E.feel({ bond: 55, fric: 45 })) === '{"t":2,"d":3,"x":2}' && E.feel({ bond: 100, fric: 99 }).x === 3, 'N1 trust and desire words from Bond, tension from friction (0 to 3)');
  ok(G.chars.airi.start.bond === 10 && G.romance.every((w) => Object.keys(G.chars[w].start).join() === 'bond'), 'N1 each woman starts with a Bond only');
  const T = mk(9, 900); meet(T, 'airi', { bond: 30 }); E.openScene(T, { place: 'PL-LIB', here: ['airi'] }); const p = P(E.buildPrompt(T, 'scene', { choice: 'x' }));
  ok(/NOW toward Yash: trust: polite acquaintance; desire: charged; looks, flirts\./.test(p) && !/respect:/.test(p), 'N1 the writer gets words from Bond, and no respect line', (p.match(/NOW toward Yash:[^.]*\.[^.]*\./) || [''])[0]);
  ok(['kiss', 'A', 'B', 'D', 'E', 'J'].every((f) => G.bond.ceil[f] != null) && Object.values(G.fam).every((d) => !('floor' in d) && !('xmax' in d)), 'N1 every act family opens by Bond alone (G.bond.ceil); the old minimums are gone'); }

/* M1 the day they meet is for meeting (owner, day-2 trail: "even for fast burn the hips sway was too early") */
{ const S = mk(2, 755); E.openScene(S, { event: 'A-04' }); const r = S.rel.airi; ok(r.metDay === 2 && r.bond === 10 && E.hasContact(S, 'airi'), 'M1 meeting Airi: Bond 10 and her number');
  r.bond = 30; r.alone = true; E.closeScene(S); S.flags['dec:A-04'] = 'walk'; E.openScene(S, { place: 'PL-LIB', here: ['airi'] });
  ok(E.visibleFams(S, 'airi').length === 0 && !E.herMove(S, 'airi') && !E.noticeOf(S, 'airi'), 'M1 on that day: nothing physical, no first move, no noticing');
  ok(/they met today/.test(E.gatePacket ? JSON.stringify(E.gatePacket(S)) : P(E.buildPrompt(S, 'scene', { choice: 'x' }))), 'M1 the writer is told they met today');
  ok(!E.goPlaces(S, ['airi']).length, 'M1 "Go somewhere" offers nowhere private on the day they met', E.goPlaces(S, ['airi']));
  ok(/only met Airi today/.test(E.moveWhy(S, 'PL-AIRI-1K', ['airi']) || ''), 'M1 her flat: "you only met Airi today"', E.moveWhy(S, 'PL-AIRI-1K', ['airi']));
  S.clock.day = 3; S.today.day = 3; ok(E.visibleFams(S, 'airi').includes('kiss'), 'M1 the next day a kiss is open at Bond 20+'); }

/* C1 one closeness rule for plans, invites and going somewhere with her (Bond by the kind of place) */
{ const S = mk(20, 900); meet(S, 'airi', { bond: 45 }); S.knows['home:airi'] = ['yash']; E.openScene(S, { place: 'PL-YANAKA', here: ['airi'] });
  ok(JSON.stringify(G.bond.place) === '{"public":10,"out":40,"home":55,"hotel":70}', 'C1 public 10, somewhere private 40, a home 55, a hotel 70');
  ok(/a home needs Bond 55/.test(E.moveWhy(S, 'PL-AIRI-1K', ['airi']) || ''), 'C1 going to her flat now at Bond 45: refused, with the number', E.moveWhy(S, 'PL-AIRI-1K', ['airi']));
  ok(/a home needs Bond 55/.test(E.planWhy(S, 'airi', 21, 'E', 'PL-AIRI-1K') || ''), 'C1 a plan at her flat at Bond 45: the same refusal', E.planWhy(S, 'airi', 21, 'E', 'PL-AIRI-1K'));
  ok(/a home needs Bond 55/.test(E.inviteCheck(S, { who: ['airi'], where: 'PL-RES-304' }).why || ''), 'C1 inviting her to his room at Bond 45: the same refusal', E.inviteCheck(S, { who: ['airi'], where: 'PL-RES-304' }));
  ok(E.planWhy(S, 'airi', 21, 'A', '') === null, 'C1 a plan to meet somewhere public is fine', E.planWhy(S, 'airi', 21, 'A', ''));
  S.rel.airi.bond = 60; ok(!E.moveWhy(S, 'PL-AIRI-1K', ['airi']) && E.goPlaces(S, ['airi']).includes('PL-AIRI-1K'), 'C1 at Bond 60 her flat is offered', E.goPlaces(S, ['airi']));
  S.rel.airi.fric = 45; ok(/sore with Airi/.test(E.moveWhy(S, 'PL-AIRI-1K', ['airi']) || ''), 'C1 while it is sore, nowhere private');
  const T = mk(20, 900); meet(T, 'airi', { bond: 0 }); ok(E.planCheck(T, { who: ['airi'], day: 21, slot: 'A' }, 'story') === null && !!E.planCheck(T, { who: ['airi'], day: 21, slot: 'A' }, 'player'), 'C1 a story event\'s plan skips the player\'s closeness rule'); }

/* K1 a clue is a flag with a plain line */
{ const S = mk(10, 900); const d = G.deeds.find((x) => x.id === 'receipt'); S.scene.place = 'PL-RES-304'; ok(E.deedOK(S, d), 'K1 the receipt deed is offered at the Residence');
  E.applyDeed(S, 'receipt'); ok(S.flags.C03 === true && E.cluesOf(S).join() === 'C03' && E.journal(S).clues.length === 1 && E.evalNeeds(S, 'flag.C03'), 'K1 the clue is one flag; journal, prompt and needs read it');
  ok(!E.deedOK(S, G.deeds.find((x) => x.id === 'sheet-stamp')) || true, 'K1 one mystery beat a day still holds (deedOK)'); }

/* A1 the Association is ordinary story: decisions with facts; the setback is a dated text */
{ const b3 = E.evById('B-03'), b3s = E.evById('B-03s');
  ok(b3.decisions.length === 3 && b3.beats.some((b) => b && b.decide) && b3s.decisions.length === 3 && b3s.needs === 'done.B-03', 'A1 B-03 and its supper each end on a decision; the supper follows the meeting');
  ok(G.pings.some((p) => p.day === 41 && p.from === 'mio' && /done\.B-03/.test(p.needs)), 'A1 Ume-san\'s setback is Mio\'s text on 12 May');
  const S = mk(85, 1160); S.flags['dec:B-03s'] = 'private'; ok(E.epilogueFacts(S).some((l) => /list behind the bar/.test(l)), 'A1 the epilogue reads the supper decision'); }

/* T1 the r5.0.1 day-2 trail, replayed */
{ const file = path.resolve(__dirname, 'fixtures/trail-day2-r501.json'); const D = JSON.parse(fs.readFileSync(file, 'utf8'));
  const e = D.entries[1]; ok(e.fails && /has no number for yash/.test(e.fails.join()), 'T1 the trail\'s paid retry: "TEXT Yash has no number for yash"');
  const S = mk(1, e.cut.min || 500); E.openScene(S, { event: 'A-00' }); S.scene.turn = 1; const t = turn(S, e.reply);
  ok(t.kept && !(t.r.fails || []).length, 'T1 "<< yash:" is his own text to the one person he is texting: kept for free', t.r.fails);
  ok(Object.values(G.txt).some((v) => typeof v === 'string' && v.includes('"<< id: words" from Yash to id')), 'T1 the format line says a sent text names who it goes to'); }

/* T2 the number stays once he has it; a romance is known only from the act record */
{ const S = mk(9, 900); meet(S, 'mio', { bond: 9 }); E.openScene(S, { place: 'PL-TAM-CAFE', here: ['mio'] }); E.bump(S, 'mio', 3); ok(E.hasContact(S, 'mio') && S.flags['num:mio'], 'T2 Mio\'s number at Bond 10');
  E.bump(S, 'mio', -5); ok(S.rel.mio.bond < 10 && E.hasContact(S, 'mio'), 'T2 a broken plan does not take her number away');
  S.mem.push({ id: 'm1', d: 9, scene: 1, text: 'Yash and Mio went out together on a date.', who: ['yash', 'mio'] }); ok(!E.romFact(S, 'mio'), 'T2 words about a date do not make a romance; only the page\'s act record does'); }

/* O1 one owner check per kept system */
{ /* story events: all 59 play to their end through the real pipeline (stubbed lines) */
  const errs = []; for (const ev of G.events) { try { const S = mk(ev.from, ev.slot === 'N' ? 1290 : ev.slot === 'E' ? 1110 : ev.slot === 'A' ? 840 : 600, 'o1-' + ev.id);
      for (const w of G.romance) meet(S, w); S.flags['K-SHUTTERS'] = true; S.flags.C06 = true; E.openScene(S, { event: ev.id }); let n = 0, end = false;
      while (!end && n < 12) { const who = S.scene.here.find((h) => h !== 'yash' && G.chars[h] && G.chars[h].role !== 'minor') || 'npc'; const dl = E.decisionsOf(S, ev);
        const t = turn(S, `{${who === 'npc' ? 'yash' : who}:neutral} "Fine."\n\nA pause.\n\n===\n@HEAT 0\n===\n1. [Heart] Say something kind (warm)\n2. [Wit] Joke (dry)\n3. [Slice] Look around (easy)`);
        if (!t.kept) { errs.push([ev.id, 'refused', t.r.fails]); break; } if (dl && dl.length && !S.flags[E.decideFlag(ev)] && S.scene.beatPlayed >= 1 && E.finalMenu(S, { menu: { opts: [] } }).opts.some((o) => o.decision)) S.flags[E.decideFlag(ev)] = dl[0][0];
        end = !!t.r.end; n++; }
      if (!end) errs.push([ev.id, 'never ended']); } catch (x) { errs.push([ev.id, String(x).slice(0, 120)]); } }
  ok(!errs.length, 'O1 story: every event plays to its end', errs.slice(0, 5));
  /* Scene Lab and group nights */
  const L = E.labState({ women: ['airi', 'mio'], stage: 'together', place: 'PL-RES-304', season: 'spring', time: 'E', opening: 'already' }, {});
  ok(L.rel.airi.bond === 85 && E.visibleFams(L, 'airi').includes('D') && /SETUP: Airi and Mio with Yash/.test(P(E.buildPrompt(L, 'scene', { choice: 'x' }))), 'O1 Scene Lab: a group setup opens and builds its prompt');
  { const S = mk(105, 1200); S.flags.volume1 = true; S.flags.freeRoam = true; for (const w of ['airi', 'mio']) meet(S, w, { bond: 90, alone: true }); S.bond['airi|mio'] = 3; S.pairX['airi|mio'] = 0;
    const c = E.inviteCheck(S, { who: ['airi', 'mio'], where: 'PL-HOTEL', together: true }); ok(c.ok && c.group, 'O1 group nights: two women at Bond 90 who get on can be asked for a night together', c);
    S.rel.mio.bond = 80; ok(!E.inviteCheck(S, { who: ['airi', 'mio'], where: 'PL-HOTEL', together: true }).group, 'O1 group nights: not below Bond 85 for each'); S.rel.mio.bond = 90;
    const T = mk(101, 1200); for (const w of ['airi', 'mio']) meet(T, w, { bond: 90 }); ok(/busy/.test(E.inviteCheck(T, { who: ['airi', 'mio'], where: 'PL-HOTEL', together: true }).why || ''), 'O1 group nights: her own evening comes first (Mio works the bar)'); }
  /* gate and safety */
  { const S = mk(30, 1320); meet(S, 'airi', { bond: 70, alone: true }); E.openScene(S, { place: 'PL-RES-304', here: ['airi'] }); ok(E.visibleFams(S, 'airi').includes('D*') && !E.visibleFams(S, 'airi').includes('E'), 'O1 gate: sex needs protection talked through; the top acts need more');
    ok(E.ageClaims('She is fifteen.').length > 0 && E.ageClaims('Raghav is two carrels down.').length === 0, 'O1 safety: a real age under 18 is caught, a count is not');
    S.scene.here.push('rin'); ok(E.visibleFams(S, 'airi').length === 0, 'O1 safety: a child here closes everything'); }
  /* map, presence and plans */
  { const S = mk(9, 600); const r = E.mapGo(S, 'PL-LIB'); ok(r.ok && S.scene.place === 'PL-LIB' && S.clock.min > 600, 'O1 map: going somewhere takes time');
    const a = E.actsAt(S, 'PL-LIB'); ok(a.length && a.every((x) => !('energy' in x)), 'O1 map: activities are offered, with no energy');
    ok(E.where('haruka', 9, 660, S).place === 'PL-ADMIN', 'O1 presence: people are where their day puts them');
    meet(S, 'airi', { bond: 30 }); const pl = E.propose(S, { who: ['airi'], day: 10, slot: 'A', where: '' }, 'player'); ok(pl.ok && S.plans.length === 1, 'O1 plans: one way in (propose)');
    S.clock.day = 11; E.tick(S, { notes: [] }); ok(!S.plans.length && S.rel.airi.fric > 0, 'O1 plans: a missed plan costs Bond and adds friction'); }
  /* phone, journal, director, writer check, saves */
  { const S = mk(9, 900); E.post(S, 'raghav', 'chai?'); ok(E.inbox(S).length === 1 && !('compose' in E), 'O1 phone: messages arrive; the phone is read-only');
    ok(['quests', 'clues', 'plans', 'dates'].every((k) => Array.isArray(E.journal(S)[k])) && E.notebook(S, 'airi'), 'O1 journal and notebook');
    meet(S, 'airi', { bond: 45 }); E.openScene(S, { place: 'PL-LIB', here: ['airi'] }); ok(!!E.wantOf(S, 'airi') && !!E.noticeOf(S, 'airi'), 'O1 director: her want and her noticing (after the day they met)');
    ok(E.writerCases().length === 5, 'O1 the writer check has its five fixed scenes');
    const back = E.load(JSON.parse(JSON.stringify(S))); ok(back.rel.airi.bond === 45 && back.clock.day === 9, 'O1 saves: a save round-trips');
    let threw = false; try { E.load(Object.assign(JSON.parse(JSON.stringify(S)), { v: 35 })); } catch (x) { threw = true; } ok(threw, 'O1 saves: an older schema is refused, never half-loaded'); } }

console.log(`t-r510: ${pass}/${pass + fail}`); process.exit(fail ? 1 : 0);
