// Prompt size per section for every archetype, with ceilings. Zero model calls. r3.1.1: + story_group4 and phone_invite (lean audit); the Lab cases use a fixed seed (the sky depended on a random seed, ±6 chars).
// node tools/measure-sections.js [engine.cjs] [--json out.json] [--base old-engine.cjs]
// Sections are the prompt's blank-line-separated blocks, named by their opening capitals (e.g. "WOMEN PRESENT").
// Tokens are estimated as chars/4 (the same rule the page's own budget uses).
// CEIL: a hard ceiling per archetype in characters; a release that crosses one fails this check until the ceiling is raised on purpose.
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const path = require('path'); const args = process.argv.slice(2);
const flag = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const enginePath = path.resolve(args.find((a) => !a.startsWith('--') && a !== flag('--json') && a !== flag('--base')) || 'dist/engine.cjs');
const CEIL = { prologue_solo: 18000, interlude: 18000, hub: 18000, story_solo_d122: 21000, story_solo: 18000, story_duo: 21000, lab_solo: 24000, lab_group: 32000, phone_reply: 7000, story_heat: 24500, story_group3: 29000, story_group4: 30500, phone_invite: 7000 }; // r3.1.1: a shared night of four (the Harem Ladder's tightest case); r3.2.1 (owner 2026-12-03, the intimacy pass): intimate ceilings raised on purpose for the full palette, her kink ladder and the sound library (each about +2k to +4.5k chars) and an invite reply; // r3.1.0: a charged story turn (heat profile; was 23.4k with no case of its own) and a free-roam shared night of three // r2.11.2 sizes + ~5%; Lab +1,000 in r2.13.1 (owner: degradation, real dirty talk both ways, varied held-back sounds, the Lab ends only on Finish; about +215 tokens a turn)

function archetypes(E) {
  const story = (who) => { const S = E.fresh(1); E.bondInit(S); S.seed = 'measure'; S.clock.day = 9; S.clock.min = 900; for (const w of who) S.rel[w].met = true; if (E.socialWeek) E.socialWeek(S); E.openScene(S, { place: 'PL-LIB' }); S.scene.here = ['yash', ...who]; return S; };
  const lab = (women) => { const L = E.labState({ women, stage: 'deep', place: 'PL-LIB', season: 'spring', time: 'E', opening: 'already' }, {}); L.seed = 'measure'; return L; }; /* r3.1.1: a fixed seed, so the sky (and the size) is the same every run */
  const text = (p) => (typeof p === 'string' ? p : (p.system || '') + (p.user || p.prompt || ''));
  const out = {};
  out.story_solo = text(E.buildPrompt(story(['airi']), 'scene', { choice: 'Sit next to her' }));
  out.story_duo = text(E.buildPrompt(story(['airi', 'mio']), 'scene', { choice: 'Sit with them' }));
  out.lab_solo = text(E.buildPrompt(lab(['mio']), 'scene', { choice: 'Kiss her slowly' }));
  out.lab_group = text(E.buildPrompt(lab(['airi', 'mio', 'saki']), 'scene', { choice: 'Kiss her slowly' }));
  const heat = (who, grp) => { const S = E.fresh(1); E.bondInit(S); S.seed = 'measure'; S.clock.day = grp ? 100 : 60; S.clock.min = 1320; S.arc = 'B'; if (grp) { S.flags.volume1 = true; S.flags.freeRoam = true; S.today.grpWith = who.slice(); }
    for (const w of who) Object.assign(S.rel[w], { met: true, bond: 90, interlude: true, prot: 'condoms' }); if (grp) for (let i = 0; i < who.length; i++) for (let j = i + 1; j < who.length; j++) { const k = E.pairKey ? E.pairKey(who[i], who[j]) : (S.bond[who[i] + '|' + who[j]] != null ? who[i] + '|' + who[j] : who[j] + '|' + who[i]); S.bond[k] = 3; S.pairX[k] = 0; }
    E.openScene(S, { place: grp ? 'PL-HOTEL' : 'PL-RES-304' }); Object.assign(S.scene, { here: ['yash', ...who], heat: 2, turn: 3, open: true, kind: 'scene' }); return S; };
  out.story_heat = text(E.buildPrompt(heat(['airi']), 'scene', { choice: 'Pull her closer' }));
  out.story_group3 = text(E.buildPrompt(heat(['airi', 'mio', 'kaede'], true), 'scene', { choice: 'Pull them both closer' }));
  { const S = story(['airi']); S.scene = E.fresh(1).scene; const th = E.chatThread(S, 'airi'); th.m.push({ f: 'yash', t: 'Free after class?', d: S.clock.day, min: S.clock.min }); out.phone_reply = text(E.chatPrompt(S, 'airi', 'reply')); }
  out.story_group4 = text(E.buildPrompt(heat(['airi', 'mio', 'kaede', 'saki'], true), 'scene', { choice: 'Pull them all closer' }));
  { const S = story(['airi']); S.scene = E.fresh(1).scene; const th = E.chatThread(S, 'airi'); th.m.push({ f: 'yash', t: 'Come over? Room 304.', d: S.clock.day, min: S.clock.min }); /* the note the invite sheet sends (src/ui/04-map.js), a two-woman night: its longest form */
    const note = 'THE PAGE (decided, not yours to change): Yash just invited her together with Mio Suzuki to The Residence Hongo-Tachibana, Room 304 now; she said yes and will be there about 21:30; it is a night for all of them, and she wants that. Reply in her own voice, short: yes, the when and where. Nothing physical happens by text; stay inside the heat cap.';
    out.phone_invite = text(E.chatPrompt(S, 'airi', 'reply', note)); }
  { const S = E.fresh(1); E.bondInit(S); S.seed = 'measure'; E.openScene(S, { event: 'A-00' }); S.scene.turn = 1; out.prologue_solo = text(E.buildPrompt(S, 'scene', { choice: 'Reread the letter Mummy folded into the dabba' })); } /* r3.3.0: Day 1, Yash alone */
  { const S = story(['airi']); S.rel.airi.bond = 30; E.closeScene(S); out.interlude = text(E.buildPrompt(S, 'interlude', { who: 'airi' })); }
  { const S = story(['airi']); E.closeScene(S); out.hub = text(E.buildPrompt(S, 'hub', {})); }
  { const S = story(['airi']); S.clock.day = 122; /* r3.3.0: a late-year save: a year of memory, diary and open promises; the prompt must stay flat */
    for (let i = 0; i < 300; i++) S.mem.push({ id: 'm' + i, d: 1 + (i % 120), scene: i, text: 'Airi said the library closes early on Fridays now, fact ' + i, who: ['yash', 'airi'], thread: i % 9 === 0 ? 'open' : undefined, kind: i % 9 === 0 ? 'promise' : 'moment' });
    for (let d = 1; d <= 121; d++) S.chronicle.push({ d, line: 'A day at the library with Airi, then dinner at Tamayura and a walk home.', who: ['airi'] });
    S.arcSummary = { A: 'Arrival, the residence, first friends and the June fire.', B: 'Summer, free roam, the bonds deepen.' }; out.story_solo_d122 = text(E.buildPrompt(S, 'scene', { choice: 'Sit next to her' })); }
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
  const d = base && base[k] ? ` (${r.chars - base[k].chars >= 0 ? '+' : ''}${r.chars - base[k].chars} vs base)` : base ? ' (new case)' : '';
  const bad = r.chars > CEIL[k]; if (bad) over++;
  console.log(`\n${k}: ${r.chars} chars ≈ ${r.tokens} tokens${d} · ceiling ${CEIL[k]}${bad ? '  ** OVER **' : ''}`);
  for (const [s, c] of Object.entries(r.sections).sort((x, y) => y[1] - x[1])) console.log(String(c).padStart(7), ' ', s);
}
if (flag('--json')) require('fs').writeFileSync(flag('--json'), JSON.stringify(now, null, 1));
if (over) { console.error(`\n${over} archetype(s) over their ceiling`); process.exit(1); }
