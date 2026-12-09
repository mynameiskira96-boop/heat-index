/* r3.3.1 hygiene and the prompt rebuild (R1–R5): Yash's action beats keep other men's him/his; an inline ~ thought is its own line; IN-03/IN-04 retired (owner 2026-12-07)
   with @RISK; the night scene no longer asks for @CHRONICLE; the full safety core only when a romance woman is part of the turn; the phone
   names the family only when the chat is about them. Zero model calls.
   node qa/t-r331.js <engine.cjs> */
const path = require('path');
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const { E, GAME: G } = require(path.resolve(process.argv[2] || 'dist/engine.cjs'));
const DAY2 = require(path.resolve(__dirname, 'fixtures/trail-day2c-r330.json'));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const P = (x) => (typeof x === 'string' ? x : x.prompt);
const N = (s) => E.normalizeScript(s).split('\n');
const scene = (who, o = {}) => { const S = E.fresh(1); E.bondInit(S); S.seed = 'r331'; S.clock.day = o.day || 9; S.clock.min = o.min || 900; for (const w of who) S.rel[w].met = true; E.openScene(S, { place: o.place || 'PL-LIB' }); S.scene.here = ['yash', ...who]; S.scene.turn = o.turn || 1; return S; };

/* B1 pronouns: a second-person beat keeps other people's him/his; a third-person slip about Yash is turned */
ok(N('{yash:happy} *You hand him his goggles.*')[0] === '{yash:happy} *You hand him his goggles.*', 'B1 "you hand him his goggles" unchanged', N('{yash:happy} *You hand him his goggles.*'));
ok(N('{yash} *you fall into step beside him*')[0] === '{yash} *you fall into step beside him*', 'B1 "beside him" unchanged');
ok(N('{yash} *He hands her the cup.*')[0] === '{yash} *You hand her the cup.*', 'B1 third-person slip turned', N('{yash} *He hands her the cup.*'));
ok(N('{yash} *He stands and stretches, rolling his shoulders.*')[0] === '{yash} *You stand and stretch, rolling your shoulders.*', 'B1 third-person verbs and his turned', N('{yash} *He stands and stretches, rolling his shoulders.*'));
ok(N('{raghav} *he hands you his notes*')[0] === '{raghav} *he hands you his notes*', 'B1 someone else\'s beat untouched');

/* B2 inline thought: its own ~ line, the speech or action keeps its speaker, later words go back to the speaker */
{ const a = N('{yash:flustered} "I only meant..." ~ Stop talking.'); ok(a.length === 2 && a[0] === '{yash:flustered} "I only meant..."' && a[1] === '~ Stop talking.', 'B2 thought after speech split', a); }
{ const a = N('{yash:sad} *you fold the letter* ~ Raghav at seven. "Okay."'); ok(a.join('|') === '{yash:sad} *you fold the letter*|~ Raghav at seven.|{yash:sad} "Okay."', 'B2 thought between action and words', a); }
{ const a = N('{yash} "Wait—" ~ No. *you turn back* "Sorry."'); ok(a.join('|') === '{yash} "Wait—"|~ No.|{yash} *you turn back* "Sorry."', 'B2 thought ended by an action', a); }
ok(N('{airi:happy} "Hi~"')[0] === '{airi:happy} "Hi~"', 'B2 a ~ inside quotes is not a thought');
{ /* the owner's day-2 trail: no speaker line keeps a ~ outside its quotes */
  const replies = []; (function walk(o) { if (o && typeof o === 'object') { if (typeof o.reply === 'string') replies.push(o.reply); for (const k in o) walk(o[k]); } })(DAY2);
  const bad = replies.flatMap((r) => N(r.split(/\n===/)[0])).filter((l) => /^\{\w+(?::\w+)?\}/.test(l) && /(?:^|\s)~(?=\s|$)/.test(l.replace(/"[^"]*"|“[^”]*”/g, '')));
  ok(replies.length > 0 && bad.length === 0, 'B2 day-2 trail: no thought left inside a speaker line', bad.slice(0, 3)); }

/* B3 IN-03/IN-04 retired: no cooldown or last-place lines, no @RISK, the engine no longer exports them */
{ const S = scene(['airi'], { place: 'PL-RES-304', day: 60, min: 1320 }); Object.assign(S.rel.airi, { bond: 90, interlude: true, prot: 'condoms' }); E.syncRel(S, 'airi');
  S.last3 = [{ place: 'PL-RES-304', who: ['airi'], fams: ['B'], d: 59 }]; S.scene.heat = 2;
  const p = P(E.buildPrompt(S, 'scene', { choice: 'Pull her closer' }));
  ok(!/usual intensity|their last place together|@RISK/.test(p), 'B3 no IN-03/IN-04 lines and no @RISK in the prompt');
  ok(E.visibleFams(S, 'airi').length > 1, 'B3 their last place no longer closes the gate', E.visibleFams(S, 'airi')); }
ok(!E.lastPlaceOut && !E.belowTierRequired, 'B3 retired helpers are gone');

/* B4 the night scene asks only for @END day; the diary is the engine's */
{ const S = scene(['airi'], { min: 1320 }); S.scene.lastOfDay = true; const p = P(E.buildPrompt(S, 'scene', { choice: 'Walk her home' }));
  ok(/write @END day\./.test(p) && !/@CHRONICLE/.test(p), 'B4 night scene: @END day, no @CHRONICLE'); }

/* P1 the full safety core only when a romance woman is part of the turn */
{ const full = G.txt.safety.slice(0, 60), short = G.txt.safetyShort.slice(0, 60);
  const alone = scene([]); ok(P(E.buildPrompt(alone, 'scene', { choice: 'Walk on' })).includes(short), 'P1 Yash alone: short core');
  ok(!P(E.buildPrompt(alone, 'scene', { choice: 'Walk on' })).includes(full), 'P1 Yash alone: no full core');
  const raghav = scene([]); raghav.scene.here.push('raghav'); ok(P(E.buildPrompt(raghav, 'scene', { choice: 'Talk' })).includes(short), 'P1 with a friend: short core');
  ok(P(E.buildPrompt(scene(['airi']), 'scene', { choice: 'Sit with her' })).includes(full), 'P1 a woman here: full core');
  const unmet = scene([]); unmet.scene.here.push('mio'); ok(P(E.buildPrompt(unmet, 'scene', { choice: 'Look up' })).includes(full), 'P1 a woman not yet met but here: full core');
  ok(/text from a woman Yash is seeing stays within/.test(G.txt.safetyShort), 'P1 short core covers her texts'); }

/* P3 phone: family named only when the chat is about them */
{ const S = scene(['airi']); S.scene = E.fresh(1).scene; const th = E.chatThread(S, 'airi'); th.m.push({ f: 'yash', t: 'still up?', d: 9, min: 1380 });
  ok(!/His family/.test(P(E.chatPrompt(S, 'airi', 'reply'))), 'P3 flirt text: no family roster');
  th.m.push({ f: 'airi', t: 'how is your sister?', d: 9, min: 1381 }); ok(/His family, all adults/.test(P(E.chatPrompt(S, 'airi', 'reply'))), 'P3 family named when asked about'); }

/* R1 prompt rebuild: a cold first meeting carries no sexual priming; pacing lives in PACE */
{ const S = scene(['airi'], { turn: 0 }); const p = P(E.buildPrompt(S, 'scene', { choice: 'Sit next to her' }));
  ok(!/Not: She moans|Undressing is fine|risk is part of the heat|oral, grinding, sex|INTIMATE WRITING|HEAT \(this scene/.test(p), 'R1 cold first meeting: no example, undressing, public-heat note or intimate menu rule');
  ok(/Do not invent new outfits/.test(p) && /BEAT \([^\n]*\n[^\n]*One real beat per turn/.test(p) && !/^PACING:|SCENE LENGTH|PACE \(/m.test(p), 'R1 outfits kept; pacing only in BEAT (r3.4.0)');
  ok(!/IN-03|Recent intimate places/.test(p), 'R1 IN-03 retired: no recent-places line'); }
/* R2 the intimate profile needs a charged moment: a plain lunch with a close partner is not written as sex; a charged move is */
{ const lunch = (heat, acts) => { const S = scene(['airi'], { day: 40, min: 760, place: 'PL-COOP', turn: 1 }); Object.assign(S.rel.airi, { bond: 72, interlude: true }); E.syncRel(S, 'airi'); S.scene.heat = heat; S.scene.acts = acts; return S; };
  const plain = E.buildPrompt(lunch(0, []), 'scene', { choice: 'Ask how her exam went' });
  ok(plain.intimate === false && !/INTIMATE WRITING|CONTINUITY: start exactly|HEAT \(this scene|PALETTE/.test(P(plain)), 'R2 plain lunch at Bond 72: no intimate profile');
  ok(/GATE PACKET/.test(P(plain)) && /may do now[^\n]*sex/.test(P(plain)) && /BEAT \(/.test(P(plain)), 'R2 plain lunch: the gate packet still lists what is open; pacing kept (BEAT, r3.4.0)');
  ok(E.buildPrompt(lunch(0, []), 'scene', { choice: 'Kiss her under the table' }).intimate === true, 'R2 a charged move opens the intimate profile');
  ok(E.buildPrompt(lunch(1, []), 'scene', { choice: 'Ask how her exam went' }).intimate === true, 'R2 a charged scene stays intimate');
  ok(E.buildPrompt(lunch(0, ['kiss']), 'scene', { choice: 'Ask how her exam went' }).intimate === true, 'R2 after an act it stays intimate'); }
/* R3 each rule once: the intimate menu, "she wants it", climbing; the heat line says only what no other section says */
{ const S = scene(['airi'], { place: 'PL-RES-304', day: 60, min: 1320, turn: 3 }); Object.assign(S.rel.airi, { bond: 90, interlude: true, prot: 'condoms' }); E.syncRel(S, 'airi'); S.scene.heat = 2;
  const p = P(E.buildPrompt(S, 'scene', { choice: 'Pull her closer' })); const n = (re) => (p.match(re) || []).length;
  ok(n(/oral, grinding, sex/g) === 1 && /Menus: what they do next[^\n]*one goes further, written in plain words/.test(p), 'R3 the intimate menu rule once, in CONTINUITY');
  ok(!/within it she wants it and shows it her own way/.test(p) && !/nobody stalls or talks it down/.test(p) && !/each turn goes further unless/.test(p), 'R3 role and HEAT no longer repeat the gate packet and CONTINUITY');
  ok(/HEAT \(this scene is charged; the story steps back\): stay in the bodies and the room, one act per beat; plot, plans and errands wait until after\. Her stop is still a stop\./.test(p), 'R3 HEAT says only its own rule');
  ok(!/never in the middle of sex/.test(p) && /no jokes in the middle/.test(p), 'R3 no-jokes-in-sex lives in CONTINUITY only');
  ok(!/Intimate: live time/.test(p) && /live time, never summary/.test(p), 'R3 live time lives in INTIMATE WRITING only');
  ok((p.match(/"don't stop" is one phrase/g) || []).length === 1, 'R3 the trail-backed "don\'t stop" reminder, said once (r4.0: THIS TURN deleted)'); }
/* R4 the contract is assembled from data: each tag once, only where it applies */
{ const tagsOf = (p) => (p.split('2) A line "==="')[1] || '').split('3) A line')[0];
  const story = P(E.buildPrompt(scene(['airi'], { turn: 1 }), 'scene', { choice: 'x' })), t = tagsOf(story);
  ok(['@HEAT', '@TIME n', '@ACT', '@MEM', '@MSG', '@SENT', '@STATE', '@TONE', '@END'].every((k) => t.split(k).length === 2) && !/@CLOCK|@DOOR|@PROT/.test(t), 'R4 story scene: each tag once; no hub or charged tags', t.slice(0, 300));
  const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); L.seed = 'r331'; const lab = P(E.buildPrompt(L, 'scene', { choice: 'Kiss her slowly' })), lt = tagsOf(lab);
  ok(!/@MEM|@MSG|@SENT|@SHOW|@PLAN|@VIOLENCE|@GROW|@LEARNS|@NUMBER/.test(lt) && /@DOOR/.test(lt) && /@TIME n \(minutes this turn took\)/.test(lt), 'R4 Lab: no story tags; its own @TIME; charged tags', lt.slice(0, 300));
  ok(/Ids: yash, mio, npc \(npc for anyone else\)\./.test(lab) && !/mummy/.test(lab) && !/\[Text\]|\{phone:id\}/.test(lab), 'R4 Lab: its ids, no family, no texting');
  const pi = P(E.buildPrompt(scene(['airi']), 'interlude', { who: 'airi' })); ok(/Ids: airi, npc; family on a call/.test(pi), 'R4 interlude ids unchanged'); }
/* R5 continuity by profile: the Lab gets SITUATION only; a long scene's note is in PACE */
{ const S = scene(['airi'], { turn: 7 }); const p = P(E.buildPrompt(S, 'scene', { choice: 'x' }));
  ok(/BEAT \([^\n]*\n[^\n]*When the scene's point has landed, end it/.test(p) && !/Turn \d+ of about|This is the last turn/.test(p), 'R5 r4.0: BEAT asks to land the point, with no turn count (the turn budget cut A-01 off)', (p.match(/BEAT[^\n]*\n[^\n]*/) || [''])[0]);
  const L = E.labState({ women: ['mio'], stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); const lp = P(E.buildPrompt(L, 'scene', { choice: 'x' }));
  ok(/STATE \(/.test(lp) && !/- (Phone|Played today already|Yash does not know where)/.test(lp) && !/^(PHONE|HOMES|PACE|TODAY SO FAR)\b/m.test(lp), 'R5 Lab: who is here only (STATE)'); }

/* L1 rebuild 2: one reader (scriptLine) for the checks and the page; the checks' kinds are unchanged */
{ const L = (x, pov) => E.scriptLine(x, pov);
  ok(L('{airi} "Hi." *waves*').kind === 'speech' && L('{airi} "Hi." *waves*').words === 'Hi.' && L('{airi} "Hi." *waves*').action === 'waves', 'L1 speech: words and action as before');
  ok(L("{airi} I can't.").words === "I can't." && L("{airi} I can't.").action === "I can't.", 'L1 unquoted words the page shows as speech are her words (stop and consent read them) and stay in action');
  ok(L('{airi} she pulls him close').words === '' && L('{airi} she pulls him close').action === 'she pulls him close', 'L1 narration-shaped unquoted text is never her words');
  ok(L('{airi} Airi leans in').words === '', 'L1 her own name opening the line reads as narration');
  ok(L('{airi} whispers "come here"').act === 'whispers' && L('{airi} whispers "come here"').words === 'come here', 'L1 a lead word before the quote is her action');
  ok(L('{airi} *nods*').actOnly && L('{airi} *nods*').kind === 'speech', 'L1 an action-only line keeps the speech kind for the checks');
  ok(L('*The rain starts.*').actOnly && L('*The rain starts.*').kind === 'narr', 'L1 action-only narration is drawn as an action, read as narration');
  ok(L('{airi} ♪ mm').kind === 'speech' && L('{airi} ♪ mm').sound && L('♪ a door closes').kind === 'narr' && L('♪ a door closes').sound, 'L1 sound lines keep their kinds (act detection still reads them)');
  ok(L('{npc} Waiter | "Ready?"').kind === 'npc' && L('{npc} Waiter | "Ready?"').label === 'Waiter' && L('{npc} "hey"').kind === 'speech', 'L1 a labelled stranger is npc; an unlabelled one stays speech by npc (SC-08 unchanged)');
  ok(L('~ A thought.').who === 'yash' && L('~ A thought.', 'airi').who === 'airi', 'L1 a thought is Yash\'s, or the interlude woman\'s when the page says whose');
  ok(L('>> airi: hi').dir === 'in' && L('>> airi: hi').who === 'airi' && L('<< airi: hey').to === 'airi', 'L1 texts');
  ok(E.scriptLines('{airi} "a"\n\n{mio} "b"').length === 2, 'L1 scriptLines reads every line through scriptLine'); }

/* A1 rebuild 3: applyReply in passes; the gate asks "as if" through a view, never by changing the save */
{ const S = scene(['airi'], { place: 'PL-RES-304', day: 60, min: 1320, turn: 2 }); Object.assign(S.rel.airi, { bond: 100, interlude: true, prot: 'none' }); E.syncRel(S, 'airi'); S.scene.heat = 1;
  const now = E.visibleFams(S, 'airi'), asIf = E.visibleFams(S, 'airi', { prot: 'condoms' });
  ok(now.includes('D*') && asIf.includes('D') && !asIf.includes('D*') && S.rel.airi.prot === 'none', 'A1 the view changes the answer, not the save', [now, asIf]);
  const doorsBefore = JSON.stringify(S.doors), keysBefore = JSON.stringify(S.keys);
  const P1 = E.parseReply('{airi:want} "I have condoms. Use one." *she pulls you down*\n{yash} "Okay."\n===\n@HEAT 2\n@PROT airi condoms "I have condoms. Use one."\n@ACT yash,airi sex\n@TIME 10\n===\nMENU fork\n1. [Heat] Slow down (warm)\n2. [Romance] Kiss her (warm)');
  E.repair(S, P1); const st = E.stageTurn(S, P1, 'scene', { choice: 'Pull her closer' });
  ok(JSON.stringify(S.doors) === doorsBefore && JSON.stringify(S.keys) === keysBefore && S.rel.airi.prot === 'none', 'A1 staging never touches the save', st.result.fails);
  ok(!(st.result.fails || []).some((f) => /^gate airi/.test(f)), 'A1 protection declared this turn opens sex in the same turn (as before)', st.result.fails); }

console.log(`t-r331: ${pass}/${pass + fail}${fail ? ' FAILED' : ''}`); process.exitCode = fail ? 1 : 0;
