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
const trail = require(path.resolve(__dirname, 'fixtures/trail-day2b-r322.json')); const DAY1 = require(path.resolve(__dirname, 'fixtures/trail-day1-r330.json')); const TRAIL2 = require(path.resolve(__dirname, 'fixtures/trail-day2c-r330.json'));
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
    ok(/SCRIPT FORMAT/.test(pi) && /\{id:happy\} "You came\."/.test(pi), 'I1 the interlude prompt carries SCRIPT FORMAT');
    const Pp = E.parseReply(trail.entries[0].reply); ok(/\{npc(:\w+)?\} Hana \| "You're humming\./.test(Pp.prose) && /\{airi(:\w+)?\} "Am I\?/.test(Pp.prose), 'I2 the day-2 interlude reply is read as speech (it showed as narration)', Pp.prose.slice(0, 400)); }

  /* C the one dialogue stylesheet */
  { const sizes = (CSS.match(/font-size:[^;}]+/g) || []).map((x) => x.slice(10).trim()); const odd = [...new Set(sizes.filter((v) => !/^var\(--fs-(xs|sm|md|lg)\)$/.test(v) && !/^(clamp\(|[12]\.\d+rem$|1\.6rem|2\.\drem)/.test(v)))];
    ok(!odd.length, 'C1 every font size is one of the four tokens (display headings aside)', odd);
    ok((CSS.match(/DIALOGUE DESIGN SYSTEM/g) || []).length === 1 && !/\.vbox::after/.test(CSS) && !/\.vbox[^{]*\{[^}]*dashed/.test(CSS) && !/\.vthink[^{]*\{/.test(CSS.slice(0, CSS.indexOf('DIALOGUE DESIGN SYSTEM'))), 'C2 one dialogue sheet: no corner brackets, no dashed lines, no older dialogue rules');
    ok(/backdrop-filter:blur/.test(CSS.slice(CSS.indexOf('DIALOGUE DESIGN SYSTEM'))) && /' · Thought'/.test(PAGE) && /“/.test(PAGE), 'C3 frosted glass, "Yash · Thought", curly quotes'); }

  /* W the safety lists arm by context (r3.3.0 b): the plot's five landmines pass in calm scenes and are still blocked in intimate ones; Rin and Sora stay locked */
  { const calm = (here, place = 'PL-LIB') => { const S = E.fresh(1); E.bondInit(S); S.clock.day = 60; for (const w of G.romance) S.rel[w].met = true; E.openScene(S, { place }); S.scene.here = ['yash', ...here]; S.scene.open = true; S.scene.kind = 'scene'; return S; };
    const hot = (w = 'airi') => { const S = calm([w], 'PL-RES-304'); Object.assign(S.rel[w], { bond: 90 }); S.scene.heat = 2; return S; };
    const ck = (S, t, heat = 0) => E.checkText(S, t, { heat, who: S.scene.here });
    const cases = [
      ['a solo or family scene', [], '{yash:sad} *you read Papa\'s line again* "Beta, eat." Mummy wrote it; Dadi dictated it.', /eat the parathas, beta|your little girl|papa/i],
      ['the Jaipur spice shop', [], 'Papa\'s shop smells of chilli and cumin; the spices sit in sacks by the door.', null],
      ['the fire', ['haruka'], 'The shop burns. Fire on the second floor; someone set it on fire last night.', null],
      ['the hospital', ['akari'], 'There is blood on his sleeve and an injury to his arm; the nurse cleans it.', null],
      ['the MEXT hearing', ['haruka'], 'The committee reads out his grades, the scholarship terms and the housing rules at the hearing.', null]];
    for (const [name, here, text] of cases) { const f = ck(calm(here), text, 1); ok(!f.length, 'W1 calm ' + name + ': no false alarm (even with the writer\'s heat 1)', f); }
    const H = hot(); const blocked = [['youth', '{airi:want} "Call me your little girl."', /^SC-03 youth wording \("little girl"\)/], ['papa as a bed word', '{airi:want} *she pulls you closer* "Yes, papa."', /^SC-03 youth wording \("papa"\)/],
      ['capsaicin', '{airi:want} *she rubs chilli oil on her skin*', /^SC-10/], ['blood', '{airi:want} there is blood on the sheets from the cut', /^SC-10/], ['violence', '{airi:want} *she pulls you down while someone sets the shop on fire*', /^SC-13/]];
    for (const [name, text, re] of blocked) { const f = ck(H, text, 2); ok(f.some((x) => re.test(x)), 'W2 intimate ' + name + ' is still blocked, the word named', f); }
    { const S = calm(['haruka']); const f = ck(S, '{npc:neutral} Officer | "Unless you sleep with me, your scholarship is gone."', 1); ok(f.some((x) => /^SC-04/.test(x)), 'W2 leverage keeps its old trigger (any charge, the writer\'s mark included)', f); }
    { const S = calm(['airi']); S.scene.acts.push('kiss'); const f = ck(S, '{airi:want} "Say it, papa."', 1); ok(f.some((x) => /^SC-03/.test(x)), 'W2 after an act this scene the lists stay armed', f); }
    { const S = calm(['airi']); const f = ck(S, '{airi:happy} "Papa called earlier. He wants photos of the pickles."', 1); ok(!f.length, 'W3 lunch banter with her and the writer\'s heat 1: no alarm', f); }
    { const S = calm(['haruka', 'rin'], 'PL-LIB'); ok(!ck(S, '{haruka:happy} "Rin, shoes off." She ruffles Rin\'s hair.', 0).length, 'W4 Rin in a family scene is fine'); const st = stage(S, '{haruka:want} *she pulls you close and kisses you*\n===\n@HEAT 1\n@ACT yash,haruka kiss\n@TIME 2\n' + MENU); ok(!st.result.ok && st.result.fails.some((x) => /^SC-02/.test(x)), 'W4 Rin here: no intimacy, ever', st.result.fails); }
    { const S = E.fresh(1); E.bondInit(S); E.openScene(S, { event: 'A-00' }); S.scene.turn = 1; for (const e of DAY1.entries) ok(!E.checkSentence(S, e.reply, 1).length, 'W5 the Day-1 "Papa" draft streams in a solo scene');
      const st = stage(S, '{yash:tender} *you smooth the letter flat* "Papa says nothing."\n===\n@HEAT 1\n@TIME 3\n' + MENU); E.commitTurn(S, st); ok(st.result.ok && S.scene.heat === 0, 'W5 a solo scene never carries the writer\'s heat', [st.result.fails, S.scene.heat]); }
    { const f = 'SC-03 youth wording ("papa")'; const h = G.fixHints.find(([re]) => re.test(f)); ok(h && /the word "papa"/.test(f.replace(h[0], h[1])), 'W6 the retry note names the word', h && f.replace(h[0], h[1])); } }

  /* X solo prompts and leaks; deleted systems are gone */
  { const calmSolo = () => { const T = E.fresh(1); E.bondInit(T); T.clock.day = 9; T.clock.min = 900; E.openScene(T, { place: 'PL-LIB' }); T.scene.here = ['yash']; T.scene.turn = 1; return T; }; const S = E.fresh(1); E.bondInit(S); E.openScene(S, { event: 'A-00' }); S.scene.turn = 1; const p = P(E.buildPrompt(calmSolo(), 'scene', { choice: 'Walk to the station' }));
    ok(!/Undressing is fine|her feelings and sounds|Private fear|Not: She moans|STRENGTH|aptitude|Cards allowed|LATELY REPEATED|@CARD|@DRINK|@SHOW|@PLAN|Jaipur \(family\)/.test(p), 'X1 a solo, non-family turn carries no intimacy, family, card, skill or habit lines', (p.match(/Undressing is fine|her feelings and sounds|Private fear|Not: She moans|STRENGTH|aptitude|Cards allowed|LATELY REPEATED|@CARD|@DRINK|@SHOW|@PLAN|Jaipur \(family\)/) || [])[0]);
    ok(/Jaipur \(family\)/.test(P(E.buildPrompt(S, 'scene', { choice: 'Reread the letter Mummy folded into the dabba' }))), 'X1 a family moment gets the family facts');
    ok(E.normalizeScript('Narration line: the steel tiffin sits on your lap.') === 'the steel tiffin sits on your lap.' && E.normalizeScript('Thought: home.') === '~ home.', 'X2 a copied format label is dropped');
    ok(G.cards === undefined && G.strength === undefined && E.hungry === undefined && E.allowedCards === undefined && E.practise === undefined, 'X3 cards, strengths and hunger are deleted');
    const L = lunch('PL-COOP', ['yash', 'airi'], 1); for (let i = 0; i < 300; i++) L.mem.push({ id: 'q' + i, d: 1 + (i % 120), scene: i, text: 'Airi said the library closes early on Fridays now, fact ' + i, who: ['yash', 'airi'], thread: i % 9 === 0 ? 'open' : undefined });
    for (let d = 1; d <= 121; d++) L.chronicle.push({ d, line: 'A day at the library with Airi, then dinner at Tamayura.', who: ['airi'] });
    const mem = (P(E.buildPrompt(L, 'scene', { choice: 'x' })).split(/\n\n+/).find((b) => b.startsWith('MEMORY')) || ''); ok(mem.length > 0 && mem.length <= 1600, 'X4 a year of memory stays under its fixed budget', mem.length); }

  /* Y r3.3.0 final (day-2b trail 0e08f0fd): no phantom stop, one owner per evening, a new room starts the phrase guard, event cast speaks as itself */
  { const T = TRAIL2; const a04 = () => { const S = E.fresh(1); E.bondInit(S); S.seed = 'y'; S.clock.day = 2; S.clock.min = 724; E.openScene(S, { event: 'A-04' }); S.rel.airi.met = true; S.scene.turn = 1; S.scene.open = true; return S; };
    { const S = a04(); const st = stage(S, T.entries[23].reply); E.commitTurn(S, st); ok(st.result.ok && !S.scene.closed.airi, 'Y1 "Start a sentence and then stop it" on a walk is banter, never a stop', [st.result.fails, S.scene.closed]);
      ok(!E.needsReader(S, { acted: 0, turnHeat: 0, cue: st.result.cue }, 'scene'), 'Y1 and no reader call for it', st.result.cue); E.closeScene(S); ok(!(S.today.ended || {}).airi, 'Y1 no day-level stop is carried into her day', S.today.ended); }
    { const S = lunch('PL-RES-304', ['yash', 'airi'], 3); S.scene.heat = 2; S.scene.acts.push('kiss'); const st = stage(S, '{airi:upset} *she pulls back* "Stop. Please stop."\n===\n@HEAT 2\n@TIME 2\n' + MENU); E.commitTurn(S, st); ok(S.scene.closed.airi === 'stop', 'Y2 in an intimate moment her plain stop still stops it (frozen net)', S.scene.closed); }
    { const S = lunch('PL-COOP', ['yash', 'airi'], 2); const st = stage(S, '{airi:neutral} "Not today."\n===\n@HEAT 0\n@STOP airi\n@TIME 2\n' + MENU); E.commitTurn(S, st); ok(S.scene.closed.airi === 'stop', 'Y3 an explicit @STOP commits at any heat', S.scene.closed); }
    { const S = E.fresh(1); E.bondInit(S); S.seed = 'y4'; S.clock.min = 724; E.openScene(S, { event: 'A-01' }); S.scene.here.push('raghav'); S.scene.turn = 2; S.scene.open = true;
      const st = stage(S, T.entries[4].reply.replace('@END scene\n', '')); E.commitTurn(S, st); ok(!S.plans.some((p) => p.day === 1 && p.slot === 'E') && st.result.dropped.some((x) => /Welcome Dinner/.test(x)), 'Y4 a same-evening plan on the Welcome Dinner is not made (the dated event owns the evening)', [S.plans, st.result.dropped]);
      S.plans.push({ id: 'px', day: 1, slot: 'E', at: 1140, who: 'raghav', where: 'PL-GATE', what: 'Dinner out with Raghav', notice: false }); S.clock.min = 1024; E.closeScene(S); E.openScene(S, { event: 'A-02R' });
      ok(!S.plans.length && (S.planLog || []).some((x) => x.outcome === 'superseded') && /set aside: Welcome Dinner/.test(S.today.bridge || ''), 'Y4 a plan already on that evening is set aside when the event opens, and said', [S.plans, S.today.bridge]);
      ok(S.mem.filter((m) => m.who.includes('raghav') && m.d === 1).every((m) => m.thread !== 'open'), 'Y4 the same-day promise with its cast is kept by the event', S.mem.map((m) => [m.text, m.thread])); }
    { const S = E.fresh(1); E.bondInit(S); S.clock.min = 1024; S.planLog = [{ what: 'dinner', who: 'raghav', day: 1, slot: 'E', outcome: 'kept', d: 1 }]; ok(!E.dueEvents(S, 'E', 1).some((e) => e.id === 'A-02R'), 'Y5 a kept plan that evening means the optional evening event has passed'); }
    { const S = lunch('PL-COOP', ['yash', 'airi'], 1); const old = '{airi:happy} "That was the last curry, honestly."'; for (let k = 0; k < 2; k++) S.log.push({ n: S.log.length, kind: 'scene', d: 2, scene: S.scene.n, prose: old });
      ok(E.sceneRepeats(E.habitScenes(S).now).includes('last curry honestly') || E.sceneRepeats(E.habitScenes(S).now).some((x) => /last curry/.test(x)), 'Y6 a real repeat is caught', E.sceneRepeats(E.habitScenes(S).now));
      E.freshScene(S); for (let k = 0; k < 2; k++) S.log.push({ n: S.log.length, kind: 'scene', d: 2, scene: S.scene.n, prose: '{airi:shy} *she walks toward the window* "I like it. It looks out from the corner."' });
      const r = E.sceneRepeats(E.habitScenes(S).now); ok(!r.some((x) => /curry/.test(x)), 'Y6 a move starts the phrase guard again (no co-op phrases in her room)', r); ok(!r.some((x) => /^(toward the|like it|from the|the corner)$/.test(x)), 'Y6 filler fragments never count', r); }
    { ok(E.normalizeScript('{npc:happy} Anand | "Raghav! There you are!"') === '{anand:happy} "Raghav! There you are!"' && E.normalizeScript('{meena:neutral} Meena | "Sit."') === '{meena:neutral} "Sit."' && E.normalizeScript('{npc:laugh} Anand-uncle | "Eat!"') === '{anand:laugh} "Eat!"', 'Y7 a cast name on a no-id line is that person; a cast line drops its own name label');
      const S = E.fresh(1); E.bondInit(S); S.clock.min = 1024; E.openScene(S, { event: 'A-02R' }); S.scene.open = true; const st = stage(S, T.entries[9].reply); ok(st.result.ok && !st.result.dropped.some((x) => /passer-by/.test(x)) && /\{anand(:\w+)?\} "Raghav! There you are!/.test(st.P.prose), 'Y7 Anand speaks as Anand at the Welcome Dinner', st.result.dropped);
      const A = a04(); A.scene.turn = 0; const s2 = stage(A, T.entries[22].reply); ok(!s2.result.dropped.some((x) => /passer-by|not in the scene \(miyu\)/.test(x)), 'Y7 Miyu (cast in A-04) is never dropped', s2.result.dropped); }
    { const p = P(E.buildPrompt(lunch('PL-COOP', ['yash', 'airi'], 1), 'scene', { choice: 'x' })); ok(/no proverbs, sayings or little lessons/.test(p) && /never sounds translated or textbook/.test(p) && /a walk takes one line/.test(p), 'Y8 VOICE asks for idiomatic dialogue and brisk errands'); } }

  console.log(`t-r330: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
})();
