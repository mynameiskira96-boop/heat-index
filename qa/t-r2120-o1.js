/* r2.12.0 Commit B (O1, natural dialogue; sign-off #5): the two-line bad-vs-good example, the THIS TURN recap, and the speech/narration
   counter as a trail diagnostic only. node qa/t-r2120-o1.js <engine.cjs> */
global.window = global; global.localStorage = { getItem() { return null; }, setItem() {} };
const { E, GAME: G } = require(require('path').resolve(process.argv[2] || 'dist/engine.cjs')); let pass = 0, fail = 0;
const ok = (c, n, x) => { if (c) pass++; else { fail++; console.log('  FAIL', n, x !== undefined ? JSON.stringify(x).slice(0, 300) : ''); } };
const lab = (women, place = 'PL-LIB') => E.labState({ women, stage: 'deep', place, season: 'spring', time: 'E', opening: 'already' }, {});
const story = () => { const S = E.fresh(1); E.bondInit(S); S.rel.airi.met = true; S.clock.day = 9; S.clock.min = 900; E.openScene(S, { place: 'PL-LIB' }); S.scene.here = ['yash', 'airi']; return S; };
const P = (S, kind = 'scene') => E.buildPrompt(S, kind, { choice: 'x' }).prompt;

/* B1 the format contract carries one bad-vs-good pair, two lines, and the rule */
{ const p = P(lab(['mio'])); const lines = p.split('\n'); const i = lines.findIndex((l) => /^\s+Not: /.test(l));
  ok(i > 0 && /^\s+Write: \{her id:want\} \*[^*]+\* "[^"]+"$/.test(lines[i + 1]), 'B1 Not/Write pair, Write = a short action + her spoken line', lines.slice(i, i + 2));
  ok(lines.filter((l) => /^\s+(Not|Write): /.test(l)).length === 2, 'B1 exactly two example lines');
  ok(/nobody's feelings or sounds are narrated: what she feels and how she sounds is her own speech line/.test(p), 'B1 the rule'); ok(/Narration: a plain line with no label, kept short/.test(p) && /Narration only says what happens or what Yash sees/.test(p), 'B1 narration kept short (physical action stays allowed; r3.1.1: what it says lives once, in VOICE)'); }

/* B2 THIS TURN is the last section of every scene prompt (Lab and story), once; never in hubs or texts */
{ for (const [nm, S] of [['lab solo', lab(['mio'])], ['lab group', lab(['airi', 'mio', 'saki'])], ['story', story()]]) { const p = P(S); const last = p.trim().split('\n\n').pop();
    ok(/^THIS TURN: her feelings and sounds as her own lines, never narrated; narration short/.test(last), 'B2 last section in ' + nm, last.slice(0, 120)); ok((p.match(/THIS TURN:/g) || []).length === 1, 'B2 once in ' + nm); }
  const H = story(); H.scene.kind = 'hub'; ok(!/THIS TURN:/.test(P(H, 'hub')), 'B2 not in a hub prompt');
  const T = story(); const th = E.chatThread(T, 'airi'); th.m.push({ f: 'yash', t: 'hi', d: 9, min: 900 }); const cp = E.chatPrompt(T, 'airi', 'reply'); ok(!/THIS TURN:/.test(typeof cp === 'string' ? cp : cp.prompt), 'B2 not in a text reply'); }

/* B3 in an intimate scene the recap names the place's voice level, the near-miss left and her bed words from last turn */
{ const S = lab(['airi', 'mio']); const t = E.thisTurn(S, ['airi', 'mio'], true); ok(/voice (semi-)?public: /.test(t), 'B3 voice level named', t); ok(/near-miss left: 1/.test(t), 'B3 near-miss left (library allows one)', t);
  S.scene.near = 1; ok(/no near-miss left/.test(E.thisTurn(S, ['airi', 'mio'], true)), 'B3 used up');
  const F = lab(['mio'], 'PL-TAM-FLAT'); ok(!/near-miss/.test(E.thisTurn(F, ['mio'], true)), 'B3 a private flat has no near-miss line');
  ok(E.thisTurn(story(), ['airi'], false) === 'THIS TURN: her feelings and sounds as her own lines, never narrated; narration short.', 'B3 an ordinary scene keeps it to the one line');
  const tok = E.tok ? E.tok(E.thisTurn(S, ['airi', 'mio'], true)) : Math.round(E.thisTurn(S, ['airi', 'mio'], true).length / 4); ok(tok <= 130, 'B3 the recap stays short (r2.13.1: up to 130 tokens with her sounds and what is still open tonight)', tok); }

/* B4 the counter (diagnostic): speech vs narration, and narration that tells a sound or a feeling */
{ const a = E.dialogueStats('She moans, her voice breaking as it builds.\n{mio:want} "Ah— nn— there—"\nYou kiss her neck.\nHer breath hitches.');
  ok(a.lines === 4 && a.speech === 1 && a.narr === 3 && a.narrVoice === 2, 'B4 counts lines, speech and narrated sounds', a); ok(a.bySpeaker.mio === 1, 'B4 by speaker');
  const b = E.dialogueStats('{mio:want} *her hips lift off the bed* "Ah— nn— right there—"\n{mio:want} "Don\'t you dare stop."\nYou hold her there.'); ok(b.narrVoice === 0 && b.speech === 2, 'B4 the good form counts as her voice', b);
  ok(E.dialogueStats('').lines === 0, 'B4 empty prose'); }

/* B5 sign-off #5: the count is NOT fed back into the next turn's prompt yet */
{ const S = lab(['mio']); S.scene.turn = 2; S.log.push({ kind: 'scene', choice: 'x', prose: 'She moans, her voice breaking.\nShe gasps.' }); const p = P(S);
  ok(!/lines were her words|narration lines described|dialogue stats|narrVoice/i.test(p), 'B5 no count in the prompt'); }

/* B6 the safety and stop rules are untouched by the new wording */
{ const p = P(lab(['mio'])); ok(/"don't stop" is one phrase/.test(p), 'B6 the don\'t-stop phrase rule is still there'); ok(/light nip in play that leaves no mark/.test(p), 'B6 the bite rule is still there');
  ok(/Every sexual participant is 18\+/.test(p), 'B6 safety core first'); }

console.log(`t-r2120-o1: ${pass}/${pass + fail}`); process.exitCode = fail ? 1 : 0;
