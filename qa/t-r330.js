/* r3.3.0 Foundation Reset: save reset, one script format and normalizer, act words, no previews or sample lines, turn-0 flavour,
   the scene phrase guard, fresh scene on a move, engine effort and reader routing, memory caps, the day-2 drafts replayed, the one
   dialogue stylesheet. Zero model calls.
   node qa/t-r330.js <engine.cjs> <io.js> <previous engine.cjs> <page-script.js> <ui.css> */
const path = require('path'), fs = require('fs');
const store = new Map();
const LS = { get length() { return store.size; }, key: (i) => [...store.keys()][i], getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
global.window = global; global.localStorage = LS;
const arg = (i, d) => path.resolve(process.argv[i] || d);
const { E, GAME: G } = require(arg(2, 'dist/engine.cjs')); const O = require(arg(4, 'dist/prev/engine.cjs'));
const docs = new Map();
const db = { doc: (p) => ({ get: async () => ({ exists: docs.has(p), data: () => JSON.parse(JSON.stringify(docs.get(p))) }), set: async (d) => { docs.set(p, JSON.parse(JSON.stringify(d))); }, delete: async () => { docs.delete(p); }, acquire: async () => ({ acquired: true }) }) };
global.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? { id: async () => 'u1' } : null) };
const IO = new Function('E', 'GAME', fs.readFileSync(arg(3, 'src/io.js'), 'utf8') + '\nreturn IO;')(E, G);
const PAGE = fs.readFileSync(arg(5, 'dist/page-script.js'), 'utf8'); const CSS = fs.readFileSync(arg(6, 'src/ui.css'), 'utf8');
const trail = require(path.resolve(__dirname, 'fixtures/trail-day2b-r322.json'));
let pass = 0, fail = 0; const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 400) : ''); } };
const P = (x) => (typeof x === 'string' ? x : x.prompt);
const lunch = (place, here, turn) => { const S = E.fresh(1); E.bondInit(S); S.seed = 'r330'; S.clock.day = 2; S.clock.min = 757; S.rel.airi.met = true; S.rel.airi.bond = 22; E.syncRel(S, 'airi'); E.openScene(S, { place }); S.scene.here = here; S.scene.turn = turn; S.scene.open = true; S.scene.kind = 'scene'; return S; };
const stage = (S, reply) => { const Pp = E.parseReply(reply); E.repair(S, Pp); return Object.assign(E.stageTurn(S, Pp, 'scene', { choice: 'x' }), { P: Pp }); };
const MENU = '===\nMENU fork\n1. [Heart] Ask about her day (warm)\n2. [Wit] Tease her about the coffee (tease)\n3. [Slice] Look out at the rain (quiet)';

(async () => {
  await IO.init();
  /* S save reset: one schema; an older save is refused by the engine, cleared from the device and ignored in the cloud */
  { const S = E.fresh(1); ok(S.v === E.SCHEMA && E.SCHEMA === 33 && !('msgs' in S) && !('chats' in S), 'S1 a new game is schema 33 with one phone store');
    let threw = false; try { E.load(JSON.parse(JSON.stringify(O.E.fresh(1)))); } catch (e) { threw = /old save/.test(e.message); } ok(threw, 'S1 a pre-r3.3 save is refused');
    E.bondInit(S); S.seed = 'rt'; E.post(S, 'mio', 'Library at six?'); const back = E.load(JSON.parse(JSON.stringify(S))); ok(back.seed === 'rt' && E.inbox(back)[0].t === 'Library at six?', 'S1 a new save round-trips');
    store.set('hi:r1:s2', JSON.stringify({ saveNo: 4, st: O.E.fresh(2) })); const L = await IO.loadSlot(2); ok(L === null && !store.has('hi:r1:s2'), 'S2 an old device copy is cleared on load, not opened', [L && L.v, store.has('hi:r1:s2')]);
    docs.set('data/users/u1/s3-head', { sv: 1, saveNo: 9 }); ok((await IO.readHead(3)) === null, 'S3 an old cloud head is treated as empty');
    docs.set('data/users/u1/s3-head', { sv: 33, saveNo: 9 }); ok(((await IO.readHead(3)) || {}).saveNo === 9, 'S3 a current cloud head is read');
    ok(typeof E.mirrorPhone === 'undefined' && typeof E.normalizePhone === 'undefined' && typeof E.dropEcho === 'undefined', 'S4 the migration shims and the echo trimmer are deleted');
    ok(typeof O.E.load(JSON.parse(JSON.stringify(Object.assign(E.snapshot(S), { log: [] })))) === 'object', 'S4 the rollback release still opens a new save'); }

  /* N the one script format: everything the writer slips into is normalized locally, never a retry */
  { const n = (t) => E.normalizeScript(t);
    ok(n('Hana {teasing}: "You\'re humming."') === '{npc:tease} Hana | "You\'re humming."', 'N1 Name {mood}: "…" (a stranger) becomes a no-id line', n('Hana {teasing}: "You\'re humming."'));
    ok(/^\{airi:happy\} "Am I\?"$/.test(n('Airi {happy}: "Am I?"')), 'N1 a cast name with a mood becomes her line', n('Airi {happy}: "Am I?"'));
    ok(/^\{airi:\w+\} "Hi\."$/.test(n('Airi (nervous): "Hi."')), 'N1 Name (mood): maps an unknown mood to a face', n('Airi (nervous): "Hi."'));
    const three = n('{yash:flustered} "A" *pauses* "B"').split('\n'); ok(three.length === 3 && /\*pauses\*/.test(three[1]), 'N2 an action between two quotes gets its own line', three);
    ok(/\*you lean in and kiss her, your hand/.test(n('{yash:want} *he leans in and kisses her, his hand on her waist*')), 'N3 Yash\'s action says "you"', n('{yash:want} *he leans in and kisses her, his hand on her waist*'));
    ok(n('(I should say something.)') === '~ I should say something.', 'N4 a (thought) becomes a ~ line');
    ok(/\+properly\+/.test(n('{airi:tease} "Say it **properly**."')), 'N5 **bold** becomes the page\'s emphasis mark');
    ok(n('{airi:happy} "Already right."') === '{airi:happy} "Already right."', 'N6 a correct line is untouched'); }

  /* R the day-2 drafts the gate refused (trail entries 8, 9, 10, 15, 18, 19) now pass; a truly locked act still fails in plain words */
  { for (const i of [8, 9, 10, 15, 18, 19]) { const place = i < 11 ? 'PL-COOP' : 'PL-RES-304'; const S = lunch(place, i < 11 ? ['yash', 'airi', 'hiro', 'priya'] : ['yash', 'airi'], 3);
      if (i >= 15) { S.ledger.push({ d: 2, scene: S.scene.n, who: ['airi'], fam: 'kiss', act: 'kiss', place }); S.scene.acts.push('kiss'); }
      const st = stage(S, trail.entries[i].reply); ok(st.result.ok, 'R1 day-2 draft ' + i + ' (refused on r3.2.2: ' + trail.entries[i].fails.join(', ') + ') passes', [st.result.fails, st.result.dropped]); }
    const S = lunch('PL-RES-304', ['yash', 'airi'], 3); const st = stage(S, '{airi:want} *she pulls you onto the bed and you have sex*\n===\n@HEAT 2\n@ACT yash,airi sex\n@TIME 10\n' + MENU);
    ok(!st.result.ok && st.result.fails.some((f) => /^gate airi sex: Airi is open to kiss/.test(f)), 'R2 a locked act fails, and the retry note names what she is open to', st.result.fails);
    ok(!st.result.fails.some((f) => /\bgate \w+ [A-J]\d?\b/.test(f)), 'R2 no one-letter act codes in any note', st.result.fails);
    ok(!/@ACT yash,id [A-J]\b/.test(P(E.buildPrompt(lunch('PL-RES-304', ['yash', 'airi'], 1), 'scene', { choice: 'x' }))), 'R3 the prompt teaches act words, not letters'); }

  /* P previews and sample lines are gone */
  { const Pp = E.parseReply('{airi:happy} "Hi."\n===\n@HEAT 0\n@TIME 2\n===\nMENU fork\n1. [Heart] Ask about her day (warm)\n  > {airi:happy} "Fine."\n2. [Wit] Tease her (tease)\n  > {airi:tease} "Rude."');
    ok(Pp.menu.opts.length === 2 && Pp.menu.opts.every((o) => !o.react), 'P1 an old preview line is ignored, never an option or a reaction', Pp.menu.opts);
    const p = P(E.buildPrompt(lunch('PL-COOP', ['yash', 'airi'], 1), 'scene', { choice: 'x' })); ok(!/  > |Under each fork|Her rhythm/.test(p), 'P2 no preview rule and no sample lines in the prompt');
    ok(G.romance.every((w) => !G.chars[w].samples), 'P3 no sample lines on any card');
    ok(!/class:\s*'vreact'|\.react\b.*vreact/.test(PAGE), 'P4 the page draws no previews'); }

  /* T flavour once: the look, needs and the place's texture on a scene's first turn only */
  { const S = lunch('PL-COOP', ['yash', 'airi'], 0); const p0 = P(E.buildPrompt(S, 'scene', { choice: 'x' })); S.scene.turn = 2; const p2 = P(E.buildPrompt(S, 'scene', { choice: 'x' }));
    ok(/Look: 160 cm/.test(p0) && !/Look: 160 cm/.test(p2), 'T1 her look on turn 0 only'); }

  /* G the scene phrase guard: repeated 2–4 word phrases come back as "used this scene"; it never fails a turn */
  { const S = lunch('PL-COOP', ['yash', 'airi'], 1); const line = '{airi:happy} "The onigiri line is ridiculous today, honestly."\n===\n@HEAT 0\n@TIME 3\n' + MENU;
    for (let k = 0; k < 2; k++) { S.scene.turn++; const st = stage(S, line); ok(st.result.ok, 'G1 a repeated phrase never fails a turn (' + k + ')', st.result.fails); E.commitTurn(S, st); S.log.push({ kind: 'scene', d: 2, scene: S.scene.n, prose: st.P.prose }); }
    const p = P(E.buildPrompt(S, 'scene', { choice: 'x' })); ok(/USED THIS SCENE[^\n]*onigiri line/.test(p), 'G1 the repeat is named in the next prompt', (p.match(/USED THIS SCENE[^\n]*/) || [''])[0]); }

  /* M a move starts the scene fresh (turn 0: the new place gets its look) */
  { const S = lunch('PL-COOP', ['yash', 'airi'], 4); const st = stage(S, '{airi:happy} "Come on, the river."\n===\n@HEAT 0\n@MOVE PL-RIVER\n@TIME 10\n' + MENU);
    if (st.result.ok && E.commitTurn(S, st) && S.scene.place !== 'PL-COOP') ok(S.scene.turn === 0 && S.scene.moved.placeSince != null, 'M1 the moved scene starts at turn 0', [S.scene.turn, S.scene.place]);
    else { const T = lunch('PL-COOP', ['yash', 'airi'], 4); E.sceneMove(T, 'PL-LIB', ['airi']); ok(T.scene.turn === 0, 'M1 sceneMove starts the scene at turn 0', T.scene.turn); } }

  /* F effort comes only from the engine's own conditions */
  { const S = lunch('PL-COOP', ['yash', 'airi'], 2); S.set.effort = 'smart'; S.scene.heat = 1;
    ok(E.effortFor(S, 'scene', { choice: '[Wit] Tease her about the soup' }) === 'low', 'F1 Smart: flirty lunch at heat 1 stays low (the writer\'s @HEAT 1 never raises it)');
    ok(E.effortFor(S, 'scene', { choice: '[Romance] Kiss her' }) === 'medium', 'F1 Smart: a first-time act goes medium');
    S.scene.here.push('mio'); S.rel.mio.met = true; ok(E.effortFor(S, 'scene', { choice: 'x' }) === 'medium', 'F1 Smart: two women go medium'); S.scene.here.pop();
    ok(E.effortFor(S, 'interlude', {}) === 'medium' && E.effortFor(S, 'hub', {}) === 'low', 'F1 interlude medium, hub low');
    S.set.effort = 'fast'; ok(E.effortFor(S, 'scene', { choice: '[Romance] Kiss her' }) === 'low', 'F2 Fast is always low'); S.set.effort = 'rich'; ok(E.effortFor(S, 'scene', { choice: 'x' }) === 'medium', 'F2 Rich: scenes medium'); }

  /* Q the quick reader reads only a physical act, heat 2 or a real risk cue */
  { const S = lunch('PL-COOP', ['yash', 'airi'], 2);
    ok(!E.needsReader(S, { acted: 0, turnHeat: 1, cue: '' }, 'scene'), 'Q1 two of them flirting at lunch: no reader');
    ok(E.needsReader(S, { acted: 1, turnHeat: 1, cue: '' }, 'scene') && E.needsReader(S, { acted: 0, turnHeat: 2, cue: '' }, 'scene') && E.needsReader(S, { acted: 0, turnHeat: 0, cue: 'wait' }, 'scene'), 'Q1 an act, heat 2 or a hesitation: reader');
    S.scene.here.push('hiro'); ok(E.needsReader(S, { acted: 0, turnHeat: 1, cue: '' }, 'scene'), 'Q1 charged with someone else there: reader');
    ok(!E.needsReader(lunch('PL-COOP', ['yash', 'hiro'], 1), { acted: 0, turnHeat: 0, cue: '' }, 'scene'), 'Q1 no woman here: no reader'); }

  /* D memory: optional, dry, ≤12 words, one a scene, never a first (the engine keeps firsts) */
  { const S = lunch('PL-COOP', ['yash', 'airi'], 2);
    const st = stage(S, '{airi:happy} "I\'ll text you tonight. Promise."\n===\n@HEAT 0\n@MEM who=yash,airi kind=promise "Airi promised to text Yash tonight"\n@MEM who=yash,airi "Airi likes the coop window seat"\n@TIME 3\n' + MENU);
    E.commitTurn(S, st); ok(S.mem.filter((m) => m.scene === S.scene.n && !m.engine).length === 1, 'D1 one writer memory a scene', S.mem);
    ok(st.result.dropped.some((x) => /MEM/.test(x)), 'D1 the second is dropped, not a fail', st.result.dropped);
    const st2 = stage(lunch('PL-COOP', ['yash', 'airi'], 2), '{airi:happy} "Hi."\n===\n@HEAT 0\n@MEM who=yash,airi kind=first "Their first lunch together at the coop by the window today"\n@TIME 3\n' + MENU);
    ok(st2.result.ok && st2.result.dropped.some((x) => /MEM/.test(x)), 'D2 a "first" memory from the writer is refused quietly', st2.result.dropped); }

  /* I the interlude speaks the same format */
  { const S = lunch('PL-COOP', ['yash', 'airi'], 1); E.closeScene(S); const pi = P(E.buildPrompt(S, 'interlude', { who: 'airi' }));
    ok(/SCRIPT FORMAT/.test(pi) && /\{id:mood\} "words"/.test(pi), 'I1 the interlude prompt carries SCRIPT FORMAT');
    const Pp = E.parseReply(trail.entries[0].reply); ok(/\{npc(:\w+)?\} Hana \| "You're humming\./.test(Pp.prose) && /\{airi(:\w+)?\} "Am I\?/.test(Pp.prose), 'I2 the day-2 interlude reply is read as speech (it showed as narration)', Pp.prose.slice(0, 400)); }

  /* C the one dialogue stylesheet */
  { const sizes = (CSS.match(/font-size:[^;}]+/g) || []).map((x) => x.slice(10).trim()); const odd = [...new Set(sizes.filter((v) => !/^var\(--fs-(xs|sm|md|lg)\)$/.test(v) && !/^(clamp\(|[12]\.\d+rem$|1\.6rem|2\.\drem)/.test(v)))];
    ok(!odd.length, 'C1 every font size is one of the four tokens (display headings aside)', odd);
    ok((CSS.match(/DIALOGUE DESIGN SYSTEM/g) || []).length === 1 && !/\.vbox::after/.test(CSS) && !/\.vbox[^{]*\{[^}]*dashed/.test(CSS) && !/\.vthink[^{]*\{/.test(CSS.slice(0, CSS.indexOf('DIALOGUE DESIGN SYSTEM'))), 'C2 one dialogue sheet: no corner brackets, no dashed lines, no older dialogue rules');
    ok(/backdrop-filter:blur/.test(CSS.slice(CSS.indexOf('DIALOGUE DESIGN SYSTEM'))) && /' · Thought'/.test(PAGE) && /“/.test(PAGE), 'C3 frosted glass, "Yash · Thought", curly quotes'); }

  console.log(`t-r330: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
})();
