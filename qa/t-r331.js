/* r3.3.1 hygiene: Yash's action beats keep other men's him/his; an inline ~ thought is its own line; IN-03/IN-04 retired (owner 2026-12-07)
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

console.log(`t-r331: ${pass}/${pass + fail}${fail ? ' FAILED' : ''}`); process.exitCode = fail ? 1 : 0;
