// Prompt size per section for five archetypes, with ceilings. Zero model calls.
// node tools/measure-sections.js [engine.cjs] [--json out.json] [--base old-engine.cjs]
// Sections are the prompt's blank-line-separated blocks, named by their opening capitals (e.g. "WOMEN PRESENT").
// Tokens are estimated as chars/4 (the same rule the page's own budget uses).
// CEIL: a hard ceiling per archetype in characters; a release that crosses one fails this check until the ceiling is raised on purpose.
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'); const args = process.argv.slice(2);
const flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const enginePath = path.resolve(args.find((a) => !a.startsWith('--') && a !== flag('--json') && a !== flag('--base')) || 'dist/engine.cjs');
const CEIL = { story_solo: 18000, story_duo: 21000, lab_solo: 20500, lab_group: 26500, phone_reply: 7000 }; // r2.11.2 sizes + ~5%; Lab +1,000 in r2.13.1 (owner: degradation, real dirty talk both ways, varied held-back sounds, the Lab ends only on Finish; about +215 tokens a turn)

function archetypes(E) {
  const story = (who) => { const S = E.fresh(1); E.bondInit(S); S.seed = 'measure'; S.clock.day = 9; S.clock.min = 900; for (const w of who) S.rel[w].met = true; if (E.socialWeek) E.socialWeek(S); E.openScene(S, { place: 'PL-LIB' }); S.scene.here = ['yash', ...who]; return S; };
  const lab = (women) => E.labState({ women, stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {});
  const text = (p) => (typeof p === 'string' ? p : (p.system || '') + (p.user || p.prompt || ''));
  const out = {};
  out.story_solo = text(E.buildPrompt(story(['airi']), 'scene', { choice: 'Sit next to her' }));
  out.story_duo = text(E.buildPrompt(story(['airi', 'mio']), 'scene', { choice: 'Sit with them' }));
  out.lab_solo = text(E.buildPrompt(lab(['mio']), 'scene', { choice: 'Kiss her slowly' }));
  out.lab_group = text(E.buildPrompt(lab(['airi', 'mio', 'saki']), 'scene', { choice: 'Kiss her slowly' }));
  { const S = story(['airi']); S.scene = E.fresh(1).scene; const th = E.chatThread(S, 'airi'); th.m.push({ f: 'yash', t: 'Free after class?', d: S.clock.day, min: S.clock.min }); out.phone_reply = text(E.chatPrompt(S, 'airi', 'reply')); }
  return out;
}
function sections(p) {
  const res = {};
  for (const block of p.split(/\n\n+/)) { const m = /^\s*([A-Z][A-Z0-9 '&\/()-]{2,40}?)(?=[:.(]|\s*$|\s[a-z(])/.exec(block); const name = m ? m[1].trim() : '(rules and format)'; res[name] = (res[name] || 0) + block.length + 2; }
  return res;
}
function measure(file) { const { E } = require(file); const a = archetypes(E); const r = {}; for (const [k, p] of Object.entries(a)) r[k] = { chars: p.length, tokens: Math.round(p.length / 4), sections: sections(p) }; return r; }

const now = measure(enginePath); const base = flag('--base') ? measure(path.resolve(flag('--base'))) : null; let over = 0;
for (const [k, r] of Object.entries(now)) {
  const d = base ? ` (${r.chars - base[k].chars >= 0 ? '+' : ''}${r.chars - base[k].chars} vs base)` : '';
  const bad = r.chars > CEIL[k]; if (bad) over++;
  console.log(`\n${k}: ${r.chars} chars ≈ ${r.tokens} tokens${d} · ceiling ${CEIL[k]}${bad ? '  ** OVER **' : ''}`);
  for (const [s, c] of Object.entries(r.sections).sort((x, y) => y[1] - x[1])) console.log(String(c).padStart(7), ' ', s);
}
if (flag('--json')) require('fs').writeFileSync(flag('--json'), JSON.stringify(now, null, 1));
if (over) { console.error(`\n${over} archetype(s) over their ceiling`); process.exit(1); }
