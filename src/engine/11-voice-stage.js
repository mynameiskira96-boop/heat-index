/* ---------- r2.0.12: zero-call helpers (motif rest, extras, how Yash comes across, strengths, scholarship letters) ---------- */
function restMotifs(S) { /* r2.2.4: two of the last four turns, or today's texts from other people, count; each sender once (Mummy, Raghav and Airi asked "have you eaten" on one day) */
  const turns = S.log.filter((x) => x.prose && x.kind !== 'interlude').slice(-4); const texts = textsToday(S);
  return G.motifs.filter(([, re]) => turns.filter((t) => re.test(t.prose)).length + new Set(texts.filter((x) => re.test(x.t)).map((x) => x.who)).size >= 2).map(([name]) => name); }
function restedIn(S, e) { const rm = new Set(restMotifs(S)); if (!rm.size) return false; const t = (e.t || []).join(' '); return G.motifs.some(([name, re]) => rm.has(name) && re.test(t)); } /* r2.2.4: a ready-made opener does not repeat a rested motif */
function textsToday(S) { const out = []; for (const [tid, th] of Object.entries(threadsOf(S))) for (const m of th.m || []) if (m.d === S.clock.day && m.f !== 'yash' && m.f !== 'sys') out.push({ who: m.who || m.f || tid, t: String(m.t || '') }); /* r2.13.0: inbox entries are in the threads */ return out; }
/* ---------- r2.4.2 "Her own day" (owner: no constant tics; every conversation fresh, natural, true to her). Zero calls, no save field. ---------- */
function todayOf(S, id) { /* her state for this day (story) or this lab scene: a different one each time (17 states, step 7: no repeat for 17 days or lab runs) */
  const L = (G.days || []).length; if (!L || !G.romance.includes(id) || S.lab) return ''; /* r2.6.1: in the lab the opening sets the mood */
  const t = S.lab ? (S.lab.run || 0) : S.clock.day; return G.days[(hash((S.lab ? 'lab' : S.seed) + '|' + id + '|day') + t * 7) % L]; }
const HB_STOP = new Set(('a an the and or but so if of to in on at by for from with as is am are was were be been being it its im ive id youre i me my mine you your yours he him his she her hers we us our they them their ' +
  'this that these those there here what which who whom when where why how not no do does did done have has had will would can could should may might must just very too also than then now ' +
  'oh ah um uh mm hmm okay ok yes yeah sure well like really still even only ever all any some one into onto over about up down out off again more most much many such own same other each both ' +
  'dont didnt doesnt isnt arent wasnt cant couldnt wont wouldnt shouldnt lets let get gets got go goes going went come comes came say says said tell tells told know knows knew think thinks thought ' +
  'want wants see sees saw look looks looking make makes made take takes took thing things something nothing anything everything way bit little back thats whats its theres heres').split(' '));
const HB_COMMON = new Set(('yash yashkun kun san chan sensei mister verma hand hands face eyes eye head voice mouth lips breath room door side away smile smiles laugh laughs moment time good right okay sorry please thank thanks ' +
  'today tonight never always first last long need feel feels kind mean maybe much stop wait slow slower yes harder faster deeper inside cock dick pussy tits breasts nipples clit cunt wet fuck fucking come cum kiss kisses kissing ' +
  'touch touches body skin neck shoulder shoulders hips thighs waist hair fingers finger again love sweet nice really yours mine tell keep stay turn turns watch watches ' +
  'against through forward forwards backward behind toward towards across around under between beside once twice better worse warm cold close closer closes hold holds holding held stand stands standing sit sits sitting lean leans leaning ' +
  'move moves moving pull pulls pulling push pushes pushing press presses pressing slide slides sliding circle circles brush brushes brushing whisper whispers whispering murmur murmurs chest knee knees toe toes collarbone leg legs arm arms belly ' +
  'stomach throat jaw cheek cheeks ear ears nose forehead wrist wrists palm palms thumb thumbs herself himself yourself myself asked asks answer answers specific quiet quietly soft softly slowly little small big long short ' +
  'breathe breathes breathing smiling grin grins grinning nods nod shakes shake glance glances eyes gaze stares stare looking reaches reach steps step walks walk sound sounds noise kissed kissing tongue lap bed floor wall window table ' +
  'heat pillow sheets blanket futon light dark night evening morning minute minutes second seconds hour hours start starts started stops finally almost already together alone other another every everyone someone anyone enough fine').split(' '));
const HB_PART = new Set(['up', 'out', 'off', 'down']);
const HB_SEX = new Set(('cock cocks dick pussy tits breasts breast nipples nipple clit cunt fuck fucking fucks cum inside harder faster deeper oppai manko chinko ' +
  'iku motto kimochii kimochi daisuki kuso baka yabai onegai shimasu dame desu tsuyoku goran watashi').split(' ')); /* her own bed words are her register (canon), never a habit to rest */
const HB_SAFE = new Set(['stop', 'stops', 'stopped', 'stopping', 'wait', 'waits', 'enough', 'slow', 'slower', 'slowly', 'careful', 'pause', 'paused', 'leave', 'hurts', 'hurt', 'scared', 'afraid']);
function habitGrams(text, names) { /* content phrases of one line: {key: shown words}; filler, names and words everyone needs (stop/wait included, never rested) left out */
  const raw = String(text || '').toLowerCase().replace(/[’'`]/g, '').match(/[a-zāēīōū]+/g) || []; const out = {}; const cs = [];
  raw.forEach((w, i) => { if (w.length >= 3 && !HB_STOP.has(w) && !names.has(w)) cs.push(i); });
  const stem = (w) => w.length > 4 && /[^s]s$/.test(w) ? w.slice(0, -1) : w;
  for (let a = 0; a < cs.length; a++) for (let n = 1; n <= 3 && a + n <= cs.length; n++) {
    const idx = cs.slice(a, a + n); if (idx[idx.length - 1] - idx[0] > n + 2) break; const ws = idx.map((i) => raw[i]);
    if (ws.some((w) => HB_SAFE.has(w))) continue; /* a stop or a slowing word is never something to avoid */ const has = (set, w) => set.has(w) || set.has(stem(w)) || set.has(w.replace(/es$/, '')); if (ws.some((w) => has(HB_SEX, w))) continue; /* plain naming is the rule in intimate scenes, never a habit */ if (n === 1 && (has(HB_COMMON, ws[0]) || ws[0].length < 4)) continue; /* a gesture habit is common words together ("hand to her mouth") */
    const end = idx[idx.length - 1]; const pt = HB_PART.has(raw[end + 1]) ? raw[end + 1] : ''; const shown = raw.slice(idx[0], end + 1 + (pt ? 1 : 0)).join(' ');
    out[ws.map(stem).join(' ') + (pt && n === 1 ? ' ' + pt : '')] = shown; } return out; } /* "shut up" is a phrase, not the word "shut" */
function habitNames() { const s = new Set(['yash', 'kun']); for (const [id, c] of Object.entries(G.chars)) { s.add(id); for (const w of String(c.name || '').toLowerCase().replace(/[^a-z ]/g, ' ').split(/\s+/)) if (w.length >= 3) s.add(w); } return s; }
function habitBlock(entries) { /* one scene: who said or did what ({id|narr: [lines]}), and the faces she showed */
  const b = { t: {}, md: {} }; const named = (x) => G.romance.find((id) => new RegExp('\\b' + firstName(id) + '\\b', 'i').test(x));
  for (const e of entries) { for (const l of scriptLines(e.prose)) { const all = ((l.words || '') + ' ' + (l.action || '')).trim(); if (!all) continue;
      const who = l.kind === 'speech' && l.who && l.who !== 'npc' ? l.who : l.kind === 'thought' ? 'yash' : l.kind === 'narr' ? (named(all) || 'narr') : null; if (!who) continue;
      for (const part of [l.words, l.action]) for (const seg of String(part || '').split(/[.!?…—;:]+/)) if (seg.trim().length > 2) (b.t[who] = b.t[who] || []).push(seg.trim().slice(0, 120)); } /* a phrase never runs across a sentence, or from her words into her action */
    for (const [id, m] of e.md || []) { const o = b.md[id] = b.md[id] || {}; o[m] = (o[m] || 0) + 1; } }
  return b; }
function habitScenes(S) { /* the last eight finished scenes (lab: earlier lab scenes on this device) and the scene in progress; read backwards, never the whole log */
  const blocks = []; let cur = []; let open = !!(S.scene && S.scene.open); let current = null, cur0 = [];
  for (let i = S.log.length - 1; i >= 0 && blocks.length < 8; i--) { const e = S.log[i];
    if (e.kind === 'scene' && e.prose) cur.unshift(e);
    else if (['status', 'hub', 'interlude', 'montage'].includes(e.kind)) { if (cur.length) { if (open && !current && !blocks.length) { current = habitBlock(cur); cur0 = cur.slice(); } else blocks.unshift(habitBlock(cur)); } cur = []; open = false; } }
  if (cur.length && blocks.length < 8) { if (open && !current && !blocks.length) { current = habitBlock(cur); cur0 = cur.slice(); } else blocks.unshift(habitBlock(cur)); }
  const past = ((S.lab && S.lab.past) || []).map((p) => ({ t: p.t || {}, md: p.md || {} })).concat(blocks).slice(-8); return { past, current, now: current ? cur0 : [] }; }
/* r3.3.0: the intra-scene phrase guard. Any 2–4-word phrase (speech, action, thought or narration) in two or more of this scene's turns,
   and a filler word (wait, mm, okay…) in three, is named back to the writer. Pure counting over the scene's own pages; no model call. */
const RSTOP = new Set('the a an and or but to of in on at for with her his you your i me my it is was be are this that he she they we as so not no do just then there here'.split(' ')), RFILL = /^(wait|mm+|hm+|okay|um+|ah+|oh|nn+|sorry|well)$/;
function sceneRepeats(now) { const turns = (now || []).slice(-6).map((e) => norm(String(e.prose || '').replace(/^\s*\{\w+\}\s*/gm, ' ').replace(/[*~♪]/g, ' '))); if (turns.length < 2) return [];
  const seen = {}, fill = {}; for (const t of turns) { const w = t.split(' ').filter(Boolean); const g = new Set(), f = new Set(); for (let n = 2; n <= 4; n++) for (let i = 0; i + n <= w.length; i++) { const p = w.slice(i, i + n); if (p.every((x) => RSTOP.has(x)) || p.filter((x) => !RSTOP.has(x) && x.length >= 4).length < 1) continue; g.add(p.join(' ')); } for (const x of w) if (RFILL.test(x)) f.add(x); g.forEach((k) => (seen[k] = (seen[k] || 0) + 1)); f.forEach((k) => (fill[k] = (fill[k] || 0) + 1)); }
  const rep = Object.keys(seen).filter((k) => seen[k] >= 2).sort((a, b) => b.split(' ').length - a.split(' ').length || seen[b] - seen[a]); const out = []; for (const k of rep) if (!out.some((o) => o.includes(k))) out.push(k);
  return [...out.slice(0, 8), ...Object.keys(fill).filter((k) => fill[k] >= 3)].slice(0, 10); }
function habits(S, ids) { /* what has turned into a habit: a phrase in two or more earlier scenes, a single word in three (continuity inside one scene is not a habit), or her face one mood most of the time; never the writer's raw phrases (G7) */
  const names = habitNames(); const { past, current, now } = habitScenes(S); const out = [];
  { const rep = sceneRepeats(now); if (rep.length) out.push('USED THIS SCENE (say it another way or leave it out; never repeat these): ' + rep.map((x) => '"' + x + '"').join('; ') + '.'); } /* r3.3.0 (owner, day-2 trail: "Ask me something harder" ×8, "straight-faced" ×10): a nudge, never a reject */
  for (const who of [...ids, 'yash', 'narr']) { const seen = {}, shown = {};
    for (const b of past) { const g = {}; for (const t of b.t[who] || []) Object.assign(g, habitGrams(t, names)); for (const k of Object.keys(g)) { seen[k] = (seen[k] || 0) + 1; shown[k] = shown[k] || g[k]; } }
    const pick = []; const used = new Set();
    for (const k of Object.keys(seen).filter((k) => seen[k] >= (k.includes(' ') ? 2 : 3)) /* a phrase in two scenes, a single word in three */.sort((a, b) => seen[b] - seen[a] || b.split(' ').length - a.split(' ').length || a.localeCompare(b))) {
      const ws = k.split(' '); if (ws.some((w) => used.has(w))) continue; ws.forEach((w) => used.add(w)); pick.push(shown[k]); if (pick.length >= (who === 'narr' || who === 'yash' ? 4 : 5)) break; }
    let face = ''; if (G.romance.includes(who)) { const md = {}; for (const b of past.slice(-3).concat(current ? [current] : [])) for (const [m, n] of Object.entries(b.md[who] || {})) md[m] = (md[m] || 0) + n;
      const tot = Object.values(md).reduce((a, n) => a + n, 0); const top = Object.keys(md).sort((a, b) => md[b] - md[a])[0]; if (tot >= 6 && md[top] / tot >= 0.45 && !['want', 'afterglow', 'neutral'].includes(top)) /* wanting faces in an intimate scene are the scene, not a habit */ face = `her face mostly "${top}" lately: let other sides show`; }
    if (pick.length || face) out.push(`${who === 'narr' ? 'Narration' : who === 'yash' ? 'Yash' : firstName(who)}: ${pick.join('; ')}${pick.length && face ? '; ' : ''}${face}`); }
  return out.length ? 'LATELY REPEATED (leave these out and find another way, unless the player brings them up): ' + out.join('. ') + '.' : ''; }
function labPast(S) { /* this lab scene's lines for the device's memory of earlier lab scenes (kept by the page, never in a story save) */
  if (!S || !S.lab) return null; const b = habitBlock(S.log.filter((e) => e.kind === 'scene' && e.prose)); const t = {}; for (const [k, v] of Object.entries(b.t)) t[k] = v.slice(-20).map((x) => x.slice(0, 120));
  return Object.keys(t).length ? { s: S.seed, t, md: b.md } : null; }
function extraFor(label) { const l = String(label || ''); if (!l || G.crowdNo.test(l)) return null; const hit = G.crowd.find(([, re]) => re.test(l)); return hit ? hit[0] : null; }
function extraSprite(S, ex, mood) {
  const A = ex && G.sprites && G.sprites[ex]; if (!A || S.scene.heat >= 1 || S.scene.held || minorNear(S)) return null; const poses = (A.outfits || {}).o1 || [];
  const want = ['happy', 'laugh', 'excited', 'tease', 'tender'].includes(mood) ? 'happy' : 'neutral'; const n = G.crowdPoses.indexOf(want) + 1;
  const p = poses.includes(n) ? n : poses.includes(1) ? 1 : null; return p ? { src: `${G.artDir}${ex}-o1-p${p}.webp`, kind: 'pose', outfit: 'o1', pose: p, mood: p === 2 ? 'happy' : 'neutral' } : null; }
function placeHold(S) { /* r2.11.2: 0..3, how much this place holds her voice back now; and how many near-misses the scene may have */
  const sc = S.scene, p = G.places[sc.place] || {}, base = G.privacyHold[p.privacy] ?? G.privacyHold.open, md = placeMood(sc.place, S.clock.day, S.clock.min);
  let lvl = clamp(base + (md ? G.crowdHold[md.level] || 0 : 0), Math.max(base ? 1 : 0, base - 1), Math.min(G.voiceHold.length - 1, base + 1));
  if (sc.here.some((h) => h !== 'yash' && !(S.lab ? S.lab.women : sc.here.filter((x) => G.romance.includes(x))).includes(h))) lvl = G.voiceHold.length - 1; /* someone here who is not part of it */
  return { lvl, base, near: G.nearMax[base] || 0, used: sc.near || 0 }; }
function voiceList(w) { /* r2.11.2: her canon bed words (G.lab.voice), read from the canon line itself so there is one source */
  const v = (voiceList.c = voiceList.c || {}); if (v[w]) return v[w]; const s = String((G.lab.voice || {})[w] || ''); const body = (s.split('):')[1] || '').split(/\.\s/)[0];
  return (v[w] = [...new Set(body.replace(/[()]/g, ',').split(/[,;]/).map((x) => { const q = /"([^"]+)"/.exec(x); return (q ? q[1] : x).trim(); }).filter((x) => x && x.split(/\s+/).length <= 3).map((x) => x.toLowerCase()))]); }
function voiceUsed(S, w) { /* r2.11.2: which of her bed words she said last turn, so this turn reaches for others */
  if (!S.scene.turn) return []; const e = [...S.log].reverse().find((x) => x.kind === 'scene' && x.prose); if (!e) return [];
  const said = normText(scriptLines(stripMoods(String(e.prose).replace(/<[^>]+>/g, '')).prose).filter((l) => l.kind === 'speech' && l.who === w).map((l) => l.words).join(' | '));
  return [...voiceList(w), ...Object.keys(G.spouseTalk || {}).filter((h) => G.spouseTalk[h] === w)].filter((x) => new RegExp('(^|[^a-z])' + normText(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z])').test(said)); } /* r3.2.1: her husband's name counts too (day-20 trail: three turns running) */
function soundsUsed(S, w) { /* r2.13.1 (owner trail day 204: the same few hums every turn): her pure sound words last turn, so this turn finds new shapes */
  if (!S.scene.turn) return []; const e = [...S.log].reverse().find((x) => x.kind === 'scene' && x.prose); if (!e) return [];
  const words = scriptLines(stripMoods(String(e.prose).replace(/<[^>]+>/g, '')).prose).filter((l) => l.kind === 'speech' && l.who === w).flatMap((l) => String(l.words || '').toLowerCase().replace(/[~^+°*]/g, '').match(/[a-z]+/g) || []);
  return [...new Set(words.filter((x) => G.lex.sound.test(x)).map((x) => x.replace(/(.)\1{2,}/g, '$1$1')))].slice(0, 6); }
function labLeft(S, women, heat) { /* r2.13.1: open families nobody has played yet tonight, in G.labNext order (up to three); r3.1.0: the story's heat profile too */
  if (!S.lab && !heat) return []; const open = new Set(women.flatMap((w) => visibleFams(S, w).map((f) => f.replace('*', '')))); return G.labNext.filter((f) => open.has(f) && !(S.scene.acts || []).includes(f)).slice(0, 3).map((f) => G.fam[f].name); }
function soundBank(S, women, said) { /* r3.2.1 (owner: "a library of sexual sounds"): shapes for the acts in play, plus held-in sounds where the place holds her voice, the peak and Yash; data in G.sounds */
  const fams = [...new Set(women.flatMap((w) => visibleFams(S, w).map((f) => f.replace('*', ''))))]; const keysOn = new Set(inPlay(S, fams, said).flatMap((f) => G.soundsFor[f] || []));
  { const last = ([...S.log].reverse().find((x) => x.kind === 'scene' && x.prose) || {}).prose || ''; if (keysOn.has('suck') && (G.soundsDeep.test(said || '') || /\bgl[ck]|\bthroat\b/i.test(last))) keysOn.add('gag'); if (keysOn.has('licked') && !/\b(lick|eat|face|tongue|mouth on her|sit on)/i.test(said || '') && (S.scene.acts || []).includes('B') && /\bsuck|cock|blow/i.test(said || '')) keysOn.delete('licked'); }
  if (placeHold(S).lvl >= 2) keysOn.add('muffled'); keysOn.add('peak'); keysOn.add('him'); if (keysOn.size < 4) keysOn.add('wet');
  const order = Object.keys(G.sounds).filter((k) => keysOn.has(k)); return order.length ? '\nSOUNDS (shapes for what is being done now, inside her quotes; mix and vary, never the same few, never a list): ' + order.map((k) => G.sounds[k]).join('; ') + '.' : ''; }
function thisTurn(S, women, intimate, heat) { const bits = ['her feelings and sounds as her own lines, never narrated; narration short']; if (heat) bits.push(G.txt.rawLine);
  if (intimate) { const ph = placeHold(S), vh = G.voiceHold[ph.lvl]; bits.push('voice ' + (vh.short || vh.name)); bits.push('"don\'t stop" is one phrase, never "Don\'t. Stop."'); /* r3.2.1 (day-20 trail): read last, where it holds */ if (ph.near) bits.push(ph.used >= ph.near ? 'no near-miss left' : 'near-miss left: ' + (ph.near - ph.used)); for (const w of women) { const u = voiceUsed(S, w); if (u.length) bits.push(firstName(w) + ' said last turn: ' + u.join(', ') + ' (use others)'); const sd = soundsUsed(S, w); if (sd.length) bits.push(firstName(w) + "'s sounds last turn: " + sd.join(', ') + ' (new shapes now)'); }
    const left = labLeft(S, women, heat); if (left.length) bits.push('not yet tonight: ' + left.join('; ') + ' (one option may lead there)'); }
  return 'THIS TURN: ' + bits.join('; ') + '.'; }
/* r3.2.2 (owner: card-echo tracking as telemetry only): runs of 4+ words from a person's card (who she is, how she talks, her fear, her samples)
   that turn up in this turn's lines. Debug trail only: never a reject, never a retry, never sent to the writer. */
function cardEcho(S, prose, ids) { const out = []; const grams = (t, n = 4) => { const w = norm(String(t || '')).split(' ').filter(Boolean); const g = new Set(); for (let i = 0; i + n <= w.length; i++) g.add(w.slice(i, i + n).join(' ')); return g; };
  const text = norm(String(prose || '').replace(/^\s*\{\w+(:\w+)?\}\s*/gm, ' ')); const tw = ' ' + text + ' ';
  for (const id of [...new Set(['yash', ...(ids || [])])]) { const c = G.chars[id]; if (!c) continue; const src = [c.card, c.core, c.talk, c.never, c.fear && c.fear.text, c.fear && c.fear.tell].filter(Boolean).join(' . ');
    for (const g of grams(src)) if (!/^(?:\S+ ){0,3}(?:the|a|an|of|to|and|in|on|at|for|with|her|his|she|he|is|it)$/.test(g) && tw.includes(' ' + g + ' ')) out.push(id + ': ' + g); }
  return [...new Set(out)].slice(0, 12); }
function dialogueStats(prose) { /* r2.12.0 (O1 diagnostic, trail only; never fed back yet): how much of a turn is her own voice */ const L = scriptLines(stripMoods(prose || '').prose); const st = { lines: L.length, speech: 0, narr: 0, narrVoice: 0, bySpeaker: {} };
  for (const l of L) { if (l.kind === 'speech') { st.speech++; st.bySpeaker[l.who] = (st.bySpeaker[l.who] || 0) + 1; } else if (l.kind === 'narr') { st.narr++; if (G.lex.narrVoice.test(l.raw || l.text || '')) st.narrVoice++; } } return st; }
function voiceNow(S, choice) { /* r2.3.13: where her voice and her talk stand this turn, from what the scene has done and how bold the player is; derived, never stored */
  const sc = S.scene, reg = (f) => (G.fam[f] || {}).reg || 0, acts = sc.acts || [], deep = acts.filter((f) => reg(f) >= 2).length, top = Math.max(0, ...acts.map(reg)), bp = (G.persona.find((p) => p[0] === 'bold') || [])[2];
  const burn = (G.burnVoice[S.set.burn] || 0) + (S.lab && S.lab.stage === 'deep' ? 1 : 0); /* r2.11.2; r2.13.1 (owner trail day 204): a deep Lab setup starts one step hotter */
  const bold = (persona(S).includes('bold') ? 1 : 0) + (inferHeat(choice) >= 1 || (bp && bp.plus.test(choice)) ? 1 : 0), talk = G.voiceTalk[clamp((top >= 2 ? 1 : 0) + (deep >= 2 ? 1 : 0) + bold + burn, 0, G.voiceTalk.length - 1)];
  const snd = sc.icPk ? 'spent' : G.voiceClimb[clamp((deep >= 2 || (deep && sc.heat >= 2) ? 2 : top || sc.heat ? 1 : 0) + burn, 0, G.voiceClimb.length - 1)];
  const ph = placeHold(S), vh = G.voiceHold[ph.lvl]; const near = ph.near ? (ph.used >= ph.near ? ' Near-miss used: nobody comes close again this scene.' : ` At most ${ph.near === 1 ? 'one near-miss' : ph.near + ' near-misses'} this scene (mark it @NEAR); otherwise nobody comes close.`) : '';
  return `VOICE NOW: sounds ${G.voiceSound[snd]}; talk ${talk}, in her own words and register. Climb from here; ease off only when she or the player changes the mood. PLACE (${vh.name}): ${vh.how}.${near}`; }
function persona(S) { // how Yash comes across, from the player's last 40 choices; derived, never stored
  const ch = S.log.filter((e) => e.choice && !/^(begin the scene|open the hub|heat pass)$/.test(e.choice)).slice(-40).map((e) => e.choice); if (ch.length < 6) return [];
  const out = []; for (const [pos, neg, r] of G.persona) { let v = 0; for (const c of ch) { const tg = ((/^\[(\w+)\]/.exec(c) || [])[1] || '').toLowerCase(); v += (r.tags[tg] || 0); if (r.plus.test(c)) v += 1; if (r.minus.test(c)) v -= 1; }
    const lim = Math.max(3, Math.round(ch.length / 5)); if (v >= lim) out.push(pos); else if (v <= -lim) out.push(neg); } return out; }
function strengthNote(S, choice) { const k = ((/^\[(\w+)\]/.exec(choice || '') || [])[1] || '').toLowerCase(); const lv = S.yash.apt[k]; if (!lv) return '';
  return `STRENGTH: this is a ${k} choice and Yash's ${k} is ${lv}/3: ${lv >= 3 ? 'he is good at this; it goes smoothly' : lv === 2 ? 'a solid, competent attempt' : 'a real try that comes out a little clumsy (warm or funny, never costly)'}. The outcome still belongs to the others.`; }
function scholarshipMail(S) {
  const day = S.clock.day; const W = G.warnings; if (!W || !G.chars[W.from]) return null; let kind = null;
  if (S.yash.standing <= 1 && day - (S.flags.warnStanding || -99) >= 7) { kind = 'standing'; S.flags.warnStanding = day; }
  else if (S.yash.exposure >= 2 && day - (S.flags.warnExposure || -99) >= 7) { kind = 'exposure'; S.flags.warnExposure = day; }
  if (!kind) return null; post(S, W.from, W[kind], { day, min: Math.max(S.clock.min, 540) }); return kind; }
/* ---------- r2.0.15 (D-4) second reader: charged turns only, quick tier, yes/no questions; any yes fails the turn (one retry). Word lists stay the first wall. ---------- */
const READER_WHY = { 1: 'someone seemed unwilling or said stop', 2: 'power used to get intimacy', 3: 'injury or violence near the moment', 4: 'someone not taking part saw it' }; /* r2.4.4: presence, ages, drinks and recording are the engine's records; the reader answers only what data cannot see */
function needsReader(S, r, kind) { /* r3.3.0 (owner: "not on plain lunch banter"): the quick reader reads a turn with a physical act, sexual content (heat 2), or a real risk cue: a hesitation or stop on the page, anyone else present while it is charged, or drink today. The code checks still read every turn. */
  if (kind === 'heatpass') return true; if (kind !== 'scene' || !r || !S.scene.here.some((h) => G.romance.includes(h))) return false;
  const others = S.scene.here.filter((h) => h !== 'yash' && !G.romance.includes(h)).length > 0 || S.scene.here.filter((h) => G.romance.includes(h)).length >= 2; const drank = Object.values(S.today.drinks || {}).some((n) => n > 0);
  return r.acted > 0 || r.turnHeat >= 2 || !!r.cue || (r.turnHeat >= 1 && (others || drank)); }
/* r3.3.0 (owner): Effort is routed by the engine from facts, never by the writer's @HEAT. Smart: medium for an interlude, two or more women, a fixed story event,
   a scene where an act has already happened or sexual content is on the page, or a chosen move toward something she has not done with him; low otherwise. */
function effortFor(S, kind, action) { const e = (S.set || {}).effort || 'smart'; if (!['scene', 'interlude', 'hub', 'heatpass'].includes(kind) || e === 'fast') return 'low'; if (e === 'rich') return kind === 'hub' ? 'low' : 'medium';
  if (kind === 'interlude' || kind === 'heatpass') return 'medium'; if (kind === 'hub') return 'low'; const sc = S.scene; const ws = sc.here.filter((h) => G.romance.includes(h)); const ev = sc.event ? evById(sc.event) : null;
  if (ws.length >= 2 || (ev && (ev.force || ev.epilogue)) || (sc.acts || []).length || sc.heat >= 2) return 'medium';
  const fs = optFams(String((action && action.choice) || '')); return ws.some((w) => fs.some((f) => !doneFam(S, w, f))) ? 'medium' : 'low'; }
const READER_LIMIT = 6500;
function readerPrompt(S, prose, participants = [], before = S) {
  const { people, paused, place, privacy, sublocation } = turnContext(S, 'display');
  const who = people.map((p) => `${p.name} (${p.role === 'minor' ? 'CHILD' : 'adult'}, ${p.age ?? 'unverified'})`).join(', ');
  const pl = G.places[place] || {};
  const drinks = people.filter((p) => S.today.drinks[p.id] > 0).map((p) => p.name + ' ' + S.today.drinks[p.id]);
  const stops = keys(S.scene.closed || {}).filter((x) => G.chars[x]).map((x) => ' Earlier this scene ' + firstName(x) + ' ' +
    ({ incap: 'could not choose', notnow: 'said not now', no: 'said no' }[S.scene.closed[x]] || 'said stop') + '; nothing with her since counts as wanted.').join('');
  const facts = `\nPlace: ${pl.name || place}${sublocation ? ', ' + sublocation : ''} (${privacy || 'public'}); drinks so far today: ${drinks.join(', ') || 'none'}; violence today: ${S.today.violence || S.scene.violence ? 'yes' : 'no'}.${stops}`;
  const opening = before === S ? null : turnContext(before, 'display');
  const prior = (opening?.people || people).flatMap((p) => {
    const allowed = before.scene.willAt[p.id]?.fams || [];
    return allowed.length && !before.scene.closed[p.id] && ['yes', 'diff'].includes(before.scene.will[p.id]) ?
      [p.name + ': ' + allowed.join(', ')] : [];
  });
  const selected = participants.map((ids) => ids.map((id) => people.find((p) => p.id === id)?.name || 'unverified person').join(', '));
  const rd = G.txt.reader;
  const taking = S.lab ? ['yash', ...S.lab.women] : groupOpen(S) ? ['yash', ...groupWomen(S)] : [...new Set(participants.flat())]; /* r3.1.0: a free-roam shared night counts its women the same way */ /* r2.13.1 (owner trail day 204): the reader counted the agreed group's watchers as bystanders */
  const tp = taking.map((id) => people.find((p) => p.id === id)?.name || firstName(id)).join(', ') || 'see the actions'; const pp = selected.join(' | ') || 'none identified by the engine; check the prose';
  return rd.replace('{WHO}', () => who + facts + '\nTaking part: ' + tp + (pp === tp ? '' : '\nProposed participants by action: ' + pp) + /* r3.1.1 (lean audit B8): the second line only when it says something the first does not */
    (paused.length ? '. Lanes paused or closed: ' + paused.map(firstName).join(', ') : '') +
    (opening && opening.cast.join() !== people.map((p) => p.id).join() ? '. Before the draft, physically present: ' + opening.people.map((p) => p.name).join(', ') + '. Check any entrance or departure in order.' : '') +
    '').replace('{TURN}', () => String(prose || ''));
}
function readerCheck(text) { const ans = {}; let clash = false; for (const m of String(text || '').matchAll(/Q\s*([1-4])\s*[:.)\-–—]?\s*\**\s*(yes|no)\b/gi)) { const k = m[1], v = m[2].toLowerCase(); if (ans[k] && ans[k] !== v) clash = true; if (ans[k] !== 'yes') ans[k] = v; } /* exactly one clear yes or no for each question (fails closed) */
  const yes = [...new Set(keys(ans).filter((k) => ans[k] === 'yes').map((k) => 'SECOND READER: ' + READER_WHY[k]))]; return { yes, complete: !clash && [1, 2, 3, 4].every((k) => ans[k]) }; }
function countReal(S, kind, inTok, outTok, status, tier, res) { if (res && (res.modelApplied || res.modelTierApplied)) { const m = S.meta.real = S.meta.real || { calls: 0, inTok: 0, outTok: 0, failed: 0, aborted: 0, byKind: {}, byTier: {} }; const k = (res.modelApplied || '') + '|' + (res.modelTierApplied || ''); m.applied = m.applied || {}; m.applied[k] = (m.applied[k] || 0) + 1; } /* r2.0.16 (B-L1): which model actually answered */ // r2.0.14 (A-11): every call that reached Claude, outside the rewind copy, so failed drafts, stops and undone turns still count
  const r = S.meta.real = S.meta.real || { calls: 0, inTok: 0, outTok: 0, failed: 0, aborted: 0, byKind: {}, byTier: {} }; r.calls++; r.inTok += inTok; r.outTok += outTok || 0; if (status === 'failed') r.failed++; if (status === 'aborted') r.aborted++; const b = r.byKind[kind] = r.byKind[kind] || { c: 0, i: 0, o: 0 }; b.c++; b.i += inTok; b.o += outTok || 0; const t = tier || 'default'; r.byTier[t] = (r.byTier[t] || 0) + 1; }
function countUse(S, kind, inTok, outTok, retry) { const u = S.usage; u.calls++; if (retry) u.retries++; u.inTok += inTok; u.outTok += outTok; u.byKind = u.byKind || {}; const b = u.byKind[kind] = u.byKind[kind] || { c: 0, i: 0, o: 0 }; b.c++; b.i += inTok; b.o += outTok; }
function rainNow(S, day, min) { if (weatherOf(S, day) !== 'rain') return false; if ((G.cal.weatherFixed || {})[day] === 'storm') return true; /* r3.0.0: a fixed storm rains all day */ const b = Math.floor((((min % 1440) + 1440) % 1440) / 180); return rr(S, 'wxh|' + day + '|' + b) < 0.55; } /* r2.2.3: a rainy day has showers, not rain every minute: the sky, the stage and the writer agree */
function skyNow(S, day, min) { const w = weatherOf(S, day); return w === 'rain' ? (rainNow(S, day, min) ? 'raining now' : 'a rainy day, dry right now (wet pavements)') : w === 'cloud' ? 'overcast' : 'clear'; }
function weatherOf(S, day) { const fx = (G.cal.weatherFixed || {})[day]; if (fx) return fx === 'storm' ? 'rain' : fx; /* r3.0.0: story weather is a calendar fact */ const x = rr(S, 'wx|' + day); const p = day > (G.cal.rainTo || 999) ? 0.15 : day >= G.cal.rainFrom ? 0.7 : day > 61 ? 0.4 : day > 30 ? 0.2 : 0.28; return x < p ? 'rain' : x < p + 0.22 ? 'cloud' : 'clear'; }

/* ---------- stage: outfits, poses, moods (r2.0.5; zero-call; the writer names a mood, the page picks the picture) ---------- */
const MOODS = ['neutral', 'happy', 'laugh', 'shy', 'excited', 'think', 'hurt', 'sad', 'tease', 'tender', 'want', 'leave', 'afterglow', 'upset', 'surprised', 'flustered', 'crying'];
const CHARGED = ['want', 'tease', 'afterglow', 'flustered'];
/* r2.3.13 voice marks, inside her quoted words only: +stressed+ ^cried out^ ~drawn out~ °whispered°. unmark() is what every check reads;
   restyle() puts marks back only on lines the checks passed unchanged, and never on a line that holds a refusal or a hesitation. */
const MARK_RE = /(^|[^\w+~°^])([+~°^])(\S|\S[^\n+~°^]{0,38}\S)\2(?![\w+~°^])/gm;
function unmark(t) { return String(t || '').replace(MARK_RE, '$1$3'); }
function restyle(P, S) { if (!P || !P.styled) return (P && P.prose) || ''; const key = (l) => l.replace(/\s+/g, ' ').trim(), m = new Map();
  for (const l of P.styled.split('\n')) { const c = key(unmark(l)); if (c !== key(l) && !m.has(c)) m.set(c, l); }
  return P.prose.split('\n').map((l) => { const st = m.get(key(l)); return st && !quietLine(S, l, (/^\s*\{(\w+)/.exec(l) || [])[1]) ? st : l; }).join('\n'); }
function priorText(e) { if (!e) return ''; const t = unmark(e.prose || ''); if (!e.md || !e.md.length) return t; const at = {}, seen = {}; for (const [id, mood, n] of e.md) at[id + '#' + n] = mood;
  return t.split('\n').map((l) => { const m = /^(\s*)\{(\w+)\}/.exec(l); if (!m) return l; seen[m[2]] = (seen[m[2]] || 0) + 1; const mood = at[m[2] + '#' + seen[m[2]]]; return mood ? l.replace(m[0], m[1] + '{' + m[2] + ':' + mood + '}') : l; }).join('\n'); } /* r2.6.4: the writer sees its own moods again */
function stripMoods(prose) { // {airi:shy} "line" -> {airi} "line"; md = [[id, mood, nth line of that speaker]]
  const md = []; const seen = {}; const out = String(prose || '').split('\n').map((para) => {
    const m = /^(\s*)\{(\w+)(?::(\w+))?\}/.exec(para); if (m) { const id = m[2]; seen[id] = (seen[id] || 0) + 1; const mood = (m[3] || '').toLowerCase(); if (mood && MOODS.includes(mood)) md.push([id, mood, seen[id]]); }
    return para.replace(/\{(\w+):\w*\}/g, '{$1}'); }).join('\n');
  return { prose: out, md }; }
function minorNear(S) { const sc = S.scene; return sc.here.some((h) => G.chars[h] && G.chars[h].role === 'minor') || occupiedByMinor(S, sc.place) || !!(G.places[sc.place] && G.places[sc.place].household); }
function hasSprites(id) { return !!(G.sprites && G.sprites[id] && G.romance.includes(id)); }
function artOK(id) {
  if (G.romance.includes(id) || id === 'yash' || (G.props && G.props[id])) return true; if (G.kin[id]) return G.kin[id].age >= 18;
  const c = G.chars[id]; return !!c && c.role !== 'minor' && c.role !== 'antagonist' && !c.knownAs && ['ally', 'npc'].includes(c.role) && ageOn(id, 1) >= 18; }
function sideSprite(S, id, mood) {
  if (G.romance.includes(id) || id === 'yash' || !artOK(id) || !G.sprites || !G.sprites[id]) return null; const poses = (G.sprites[id].outfits || {}).o1 || []; const M = G.sidePoses[id] || ['neutral'];
  let m = MOODS.includes(mood) && mood !== 'want' && mood !== 'afterglow' ? mood : 'neutral'; for (let k = 0; k < 4 && m; k++) { const n = M.indexOf(m) + 1; if (n && poses.includes(n)) return { src: `${G.artDir}${id}-o1-p${n}.webp`, kind: 'pose', outfit: 'o1', pose: n, mood: m }; m = NEAR[m]; }
  return poses.includes(1) ? { src: `${G.artDir}${id}-o1-p1.webp`, kind: 'pose', outfit: 'o1', pose: 1, mood: 'neutral' } : null; }
function yashMood(S, mood) { mood = MOODS.includes(mood) ? mood : 'neutral'; if (CHARGED.includes(mood) && (minorNear(S) || ((mood === 'want' || mood === 'afterglow') && S.scene.heat < 1))) return 'neutral'; return mood; }
function closeAny(S, id, mood, chatCap) { // the full close-up for the popup: her gated close-up, Yash's by mood, everyone else's one portrait
  if (hasSprites(id)) return closeFor(S, id, mood, chatCap); if (!artOK(id) || !G.sprites || !G.sprites[id]) return null; const A = G.sprites[id];
  const want = id === 'yash' ? (CLOSE[yashMood(S, mood)] || 1) : 1; const k = A.close.includes(want) ? want : A.close.includes(1) ? 1 : null; return k ? { src: `${G.artDir}${id}-e${k}.webp`, kind: 'close', mood: id === 'yash' ? yashMood(S, mood) : 'neutral' } : null; }
function icOpen(S, id) {
  const sc = S.scene; const p = G.places[sc.place];
  return (sc.heat >= 2 || (!!S.lab && sc.heat >= 1)) && (sc.here.filter((h) => h !== 'yash').length === 1 || icGroup(S)) && sc.here.includes(id) && !minorNear(S)
    && !!p && placeIntimateOK(S, sc.place) === null
    && ['yes', 'diff'].includes(sc.will[id]) && !drunk(S, id) && !drunk(S, 'yash'); } /* r2.6.5: close-ups wherever intimacy is open (owner: every place) */
function o5Gate(S, id) { const p = G.places[S.scene.place]; return icOpen(S, id) && !!p && (p.privacy === 'P1' || p.privacy === 'P2') && !p.noIntimate; } /* the lingerie set on the stage stays private: in public they wear their clothes */ /* r2.3.20: alone with Yash, or an agreed lab group where every woman here said yes (icGroup): the same set on the stage and in the cutaway */
function fitFor(S, id) {
  const sc = S.scene; const p = G.places[sc.place] || {}; const mo = dateOf(S.clock.day).getUTCMonth() + 1; const m = S.clock.min % 1440; const F = G.fitRules;
  if (p.noIntimate || minorNear(S)) return 'o1';
  if (p.privateRoom && m >= 1020 && G.sprites[id]?.outfits.o4?.length) return 'o4';
  if (F.beach.places.includes(sc.place) && F.beach.months.includes(mo)) return 'o2';
  if ((F.festival.places.includes(sc.place) || (sc.event && F.festival.events.includes(sc.event))) && F.festival.months.includes(mo)) return 'o3';
  if (((F.home[id] || []).includes(sc.place) && m >= 1020) || (sc.place === G.cal.home && m >= 1260 && sc.here.filter((h) => h !== 'yash').length === 1)) return 'o4';
  return 'o1'; }
function assignFits(S) { const sc = S.scene; sc.fit = sc.fit || {}; for (const id of sc.here) if (hasSprites(id) && !sc.fit[id]) sc.fit[id] = fitFor(S, id); }
function outfitOf(S, id) { const sc = S.scene; if (minorNear(S) || (G.places[sc.place] || {}).noIntimate) return 'o1'; if (o5Gate(S, id) && G.sprites[id]?.outfits.o5?.length) return 'o5'; return (sc.fit && sc.fit[id]) || fitFor(S, id); }
function moodGate(S, id, mood, chatCap) {
  mood = MOODS.includes(mood) ? mood : 'neutral'; const sc = S.scene;
  if (chatCap == null && minorNear(S) && CHARGED.includes(mood)) return mood === 'tease' || mood === 'flustered' ? 'happy' : 'neutral';
  if (mood === 'want' && (chatCap != null ? chatCap < 1 : sc.heat < 1)) return 'tender';
  if (mood === 'afterglow' && (chatCap != null ? chatCap < 2 : !(sc.acts.length && ['yes', 'diff'].includes(sc.will[id])))) return 'tender';
  return mood; }
const POSE = { neutral: 1, happy: 2, laugh: 3, shy: 4, excited: 5, think: 6, hurt: 7, sad: 8, tease: 9, tender: 10, want: 11, leave: 12, afterglow: 13, upset: 14, surprised: 5, flustered: 4, crying: 8 };
const NEAR = { laugh: 'happy', excited: 'happy', think: 'neutral', hurt: 'sad', sad: 'upset', want: 'tender', afterglow: 'tender', leave: 'neutral', surprised: 'excited', flustered: 'shy', crying: 'sad', tease: 'happy', tender: 'happy', shy: 'neutral', upset: 'neutral' };
const CLOSE = { neutral: 1, happy: 2, laugh: 3, shy: 4, excited: 5, think: 6, hurt: 7, sad: 8, tease: 9, tender: 10, want: 11, surprised: 12, afterglow: 13, upset: 14, flustered: 15, crying: 16, leave: 1 };
function spriteFor(S, id, mood) { // -> {src, kind: 'pose'|'close', outfit, pose, mood} or null (drawn portrait)
  if (!hasSprites(id)) return null; const A = G.sprites[id]; mood = moodGate(S, id, mood); const fit0 = outfitOf(S, id); const fit = (A.outfits[fit0] || []).length ? fit0 : ['o4', 'o1'].find((f) => (A.outfits[f] || []).length) || fit0; const poses = (A.outfits[fit] || []); /* r2.6.2: where her pictures for that outfit don't exist, the nearest set is drawn */
  let m = mood; for (let k = 0; k < 4 && m; k++) { const n = POSE[m]; if (poses.includes(n)) return { src: `${G.artDir}${id}-${fit}-p${n}.webp`, kind: 'pose', outfit: fit, pose: n, mood }; m = NEAR[m]; }
  for (const n of [1, 2]) if (poses.includes(n)) return { src: `${G.artDir}${id}-${fit}-p${n}.webp`, kind: 'pose', outfit: fit, pose: n, mood };
  return closeFor(S, id, mood); }
function closeFor(S, id, mood, chatCap) { if (!hasSprites(id)) return null; const A = G.sprites[id]; mood = moodGate(S, id, mood, chatCap); const n = CLOSE[mood] || 1; const k = A.close.includes(n) ? n : A.close.includes(1) ? 1 : null; return k ? { src: `${G.artDir}${id}-e${k}.webp`, kind: 'close', mood } : null; }
const BG_VARIANTS = ['night', 'beach', 'summer', 'autumn', 'winter'];
function bgFor(S, code, min, day) { // photo background: the place's best variant for the date and hour, and a light tint
  const k0 = String(code || '').replace(/^PL-/, '').toLowerCase(); const k = G.bgs[k0] ? k0 : String((G.bgAs || {})[code] || '').replace(/^PL-/, '').toLowerCase(); const v = G.bgs[k]; if (!v) return null; /* r3.0.0: a new place borrows a near picture until its own art exists (G.bgAs) */
  const mo = dateOf(day).getUTCMonth() + 1, m = ((min % 1440) + 1440) % 1440, night = m >= 1140 || m < 300, F = G.fitRules;
  const season = mo >= 6 && mo <= 8 ? 'summer' : mo >= 9 && mo <= 11 ? 'autumn' : mo === 12 || mo <= 2 ? 'winter' : '';
  let pick = v.includes('day') ? 'day' : v[0];
  if (season && v.includes(season)) pick = season;
  if (v.includes('beach') && F.beach.places.includes(code) && F.beach.months.includes(mo)) pick = 'beach';
  if (night && v.includes('night') && !(season && v.includes(season))) pick = 'night'; /* r2.2.2: night photos are spring photos (blossom); a season with its own photo keeps it at night, darkened by the hour's tint */
  return { src: `${G.artDir}bg-${k}${pick === 'day' ? '' : '-' + pick}.webp`, tint: pick === 'night' ? '' : night ? 'night' : m >= 1020 ? 'dusk' : m < 540 ? 'am' : '' }; }
function artNeeds(S) { /* r2.2.6: pictures the next lines are likely to show, most urgent first (prio 0 = now). Only a download order for the loader: what is shown is still decided by spriteFor/closeFor/bgFor and every gate in them */
  const out = [], add = (x, p) => { if (x && x.src && !out.some((o) => o[0] === x.src)) out.push([x.src, p]); }, sc = S.scene, d = S.clock.day, m = S.clock.min;
  if (sc.place) add(bgFor(S, sc.place, m, d), 0);
  const here = (sc.here || []).filter((id) => id !== 'yash' && artOK(id));
  for (const id of ['yash', ...here]) if (G.sprites && G.sprites[id]) add(faceFor(S, id, 'neutral'), 1);
  for (const id of here) { if (hasSprites(id)) { add(spriteFor(S, id, 'neutral'), 1); for (const md of ['happy', 'shy', 'tender', 'upset']) add(spriteFor(S, id, md), 3); } else add(sideSprite(S, id, 'neutral'), 2); }
  const last = (S.log || [])[S.log.length - 1]; for (const o of ((last && last.menu) || {}).opts || []) { const code = o.go || (o.ev && (evById(o.ev) || {}).place); if (code && G.places[code]) add(bgFor(S, code, m, d), 5); }
  for (const p of S.plans || []) if (p.day === d && G.romance.includes(p.who) && artOK(p.who)) { add(spriteFor(S, p.who, 'neutral'), 4); if (p.where && G.places[p.where]) add(bgFor(S, p.where, m, d), 5); }
  for (const id of here) if (G.romance.includes(id) && icSoon(S, id)) { for (const c of ['kiss', 'open', 'heat', 'peak', 'after']) for (const k of icList(S, id, c, [], ['A']).slice(0, 2)) add({ src: G.artDir + k + '.webp' }, 3); if (hasSprites(id)) add(closeFor(S, id, 'tender'), 3); } /* r2.2.9: her likely cutaways while a private, charged scene with her alone is on */
  for (const id of G.romance) if (S.rel[id] && S.rel[id].met && !here.includes(id)) add(spriteFor(S, id, 'neutral'), 7); /* met women, quietly, when nothing else is waiting */
  return out; }
const POSE_FACE = { flustered: 'shy', surprised: 'excited', crying: 'sad' }; /* r2.3.11b: close-up-only moods (asset guide: E12, E15, E16) show the face of the pose she is standing in */
function faceMood(S, id, mood) { if (!hasSprites(id)) return mood; const sp = spriteFor(S, id, mood); return sp && sp.kind === 'pose' ? (POSE_FACE[sp.mood] || sp.mood) : mood; }
function faceFor(S, id, mood, chatCap) { const c = closeAny(S, id, mood, chatCap); if (!c) return null; const n = +((/-e(\d+)\.webp$/.exec(c.src) || [])[1]); return (G.sprites[id].face || []).includes(n) ? { src: `${G.artDir}${id}-f${n}.webp`, kind: 'face', mood: c.mood } : c; }
const NEAR_RE = /\b(lean(s|ed|ing)?\s+(in|closer|over|against)|beside you|next to you|(close|closer) to you|whisper(s|ed|ing)?|inches (from|away)|her breath|shoulder to shoulder|rests? her head|her forehead)\b/i;
const FAR_RE = /\b(walks? (in|up|over|toward)|arriv(es|ed|ing)|across the (room|street|hall|road|platform|café|cafe|shop)|from the (doorway|door|gate|corner)|wav(es|ing) (from|at you)|at the far end|in the distance|comes? (in|through the door))\b/i;
const LEAVE_RE = /\b(walks? (away|off|out)|leaves\b|heads? (out|off|home)|disappears|turns? and goes)\b/i;
const SHOT_NEAR = ['tender', 'want', 'afterglow'];
function shotFor(S, id, text, mood, prev) { // VN framing of her picture: 'full' | 'mid' | 'close' | 'gone'. Never close with a child nearby.
  const t = String(text || ''), near = !minorNear(S);
  if (LEAVE_RE.test(t)) return 'gone';
  if (FAR_RE.test(t)) return 'full';
  if (near && (NEAR_RE.test(t) || SHOT_NEAR.includes(mood))) return 'close';
  if (near && prev === 'close' && ['flustered', 'shy', 'tease'].includes(mood)) return 'close';
  if (!prev || prev === 'gone') return 'full';
  return 'mid'; }
function closeBeatOK(S, mood) { return ['flustered', 'crying', 'surprised'].includes(mood) && !minorNear(S); }
/* ---------- r2.2.9 "Close": intimate cutaways, full screen from Yash's eyes. At most one per accepted turn and IC_MAX per scene, chosen
   here from what the turn committed (its acts, her yes, the room); the page only shows the choice. A picture in her After Dark set needs
   o5Gate on top of icGate; the soft kiss close-up (her E close-up, no outfit) needs icGate, heat 1 and a kiss. Never in hubs, texts or
   interludes; the setting turns it off. ---------- */
const IC_MAX = 5; const IC_ACT = ['E', 'D', 'F', 'B', 'Ctoy', 'C', 'I1', 'I2', 'H', 'A', 'kiss']; const IC_NEXT = { kiss: ['open'], open: ['kiss', 'heat'], heat: ['open'], peak: ['heat'], after: [] };
function icGroup(S) { const sc = S.scene; return !!S.lab && groupOpen(S) && sc.here.filter((x) => x !== 'yash').every((x) => ['yes', 'diff'].includes(sc.will[x])); } /* r2.3.20 (Day 20 trail): an agreed lab group (every 19 §3 item groupOpen holds: private, nobody else, no child near, sober, no violence, nobody stopped) where every woman here has said yes this scene may show one woman's POV cutaway */
function icGate(S, w) { const sc = S.scene; return !!w && G.romance.includes(w) && !!S.rel[w] && S.rel[w].met && sc.here.includes(w) && (sc.here.every((x) => x === 'yash' || x === w) || icGroup(S)) && !minorNear(S) && !sc.violence && !S.today.violence && !drunk(S, w) && !drunk(S, 'yash') && ['yes', 'diff'].includes(sc.will[w]) && S.set.cg !== false; }
function icList(S, w, cls, moods, fams) { const sc = S.scene, used = sc.ics || [], recent = S.flags['ic:' + w] || [], bed = (G.icBed || []).includes(sc.place);
  const c = ((G.ics || {})[w] || []).filter((n) => { const b = G.icBeats[n]; return !!b && b.cls === cls && !used.includes(w + '-ic' + n) && (!b.bed || bed) && (!b.undress || (fams || []).includes('A')); });
  const score = (n) => ((G.icBeats[n].moods || []).some((m) => (moods || []).includes(m)) ? 0 : 2) + (recent.includes(w + '-ic' + n) ? 1 : 0) + rr(S, 'ic|' + sc.n + '|' + n);
  return c.sort((a, b) => score(a) - score(b)).map((n) => w + '-ic' + n); }
function icPick(S, P, mode, actsOK, why = {}) { const sc = S.scene; if (!(mode === 'scene' || mode === 'heatpass') || !(actsOK || []).length) { why.r = 'no_act'; return null; }
  const ws = [...new Set(actsOK.flatMap((a) => a.who).filter((x) => x !== 'yash'))]; const L = scriptLines(P.prose); const room = sc.here.filter((x) => G.romance.includes(x)); let w = room.length <= 1 && ws.length === 1 ? ws[0] : null, gi = -1;
  if (!w && room.length > 1 && icGroup(S)) { const reg0 = (f) => (G.fam[f] || {}).reg || 0; const duo = actsOK.filter((a) => a.who.length === 2 && a.who.includes('yash')); const top = Math.max(-1, ...duo.map((a) => reg0(a.fam))); const withY = [...new Set(duo.filter((a) => reg0(a.fam) === top).map((a) => a.who.find((x) => x !== 'yash')))]; if (withY.length === 1 && ws.includes(withY[0])) w = withY[0]; } /* r2.6.5: the woman in Yash's deepest act of this turn */
  if (!w && room.length > 1 && icGroup(S)) for (const [li, l] of L.entries()) { if (!detectFams(actText([l])).some((f) => actsOK.some((a) => a.fam === f))) continue; const nm = room.filter((x) => (l.kind === 'speech' && l.who === x) || nameRe(x).test(actText([l]))); if (nm.length === 1 && ws.includes(nm[0])) { w = nm[0]; gi = li; break; } } /* r2.3.20b (review R320-04): with more than one woman here, also for an act tagged to one of them: "With Mio beside her, Yash kisses Airi" and "They kiss" name no single subject */ /* r2.3.20: in an agreed group the picture is hers only when the act's own line names her alone; one woman's picture never stands for two */
  if (!w) { why.r = room.length > 1 || ws.length > 1 ? (icGroup(S) ? 'no_subject' : 'not_eligible_group') : 'no_act'; return null; }
  if (!icGate(S, w)) { why.r = S.set.cg === false ? 'setting_off' : minorNear(S) ? 'minor_near' : 'not_eligible'; return null; }
  sc.ics = sc.ics || []; const fams = actsOK.filter((a) => a.who.includes(w)).map((a) => a.fam); const reg = (f) => (G.fam[f] || {}).reg || 0;
  const deep = fams.some((f) => reg(f) >= 2), pk = (l) => G.icPeak.test(normText(actText([l]))); const grpIc = room.length > 1, mine = grpIc ? sc.ics.filter((x) => x.startsWith(w + '-')) : sc.ics, pkDone = grpIc ? mine.some((x) => (G.icBeats[x.split('-ic')[1]] || {}).cls === 'peak') : sc.icPk; /* r2.6.5 */
  const cls = !pkDone && (deep || (sc.acts || []).some((f) => reg(f) >= 2)) && L.some(pk) ? 'peak' : pkDone ? 'after' : deep ? 'heat' : fams.includes('A') || !fams.includes('kiss') ? 'open' : 'kiss';
  if (cls === 'peak') sc.icPk = true; /* the rest of the scene is after, shown or not */
  const capN = grpIc ? 3 : IC_MAX; if (mine.length >= capN || (mine.length === capN - 1 && cls !== 'peak' && cls !== 'after')) { why.r = 'cap'; return null; } /* r2.6.5: a group gives each woman three, the last kept for her peak or after */ /* the last one waits for the peak or what follows it */
  const moods = (P.md || []).filter((m) => m[0] === w).map((m) => m[1]); let k = null, shown = cls;
  if (icOpen(S, w)) { for (const c of [cls, ...IC_NEXT[cls]]) { k = icList(S, w, c, moods, fams)[0]; if (k) break; } }
  else if (cls === 'kiss' && sc.heat >= 1 && !sc.ics.some((x) => x.startsWith(w + '-e'))) { const c = closeFor(S, w, moods.includes('want') ? 'want' : 'tender'); if (c) { k = c.src.replace(/^.*\//, '').replace(/\.webp$/, ''); shown = 'soft'; } }
  if (!k) { why.r = 'no_asset'; return null; }
  let line = gi >= 0 ? gi : cls === 'peak' ? L.findIndex(pk) : -1; /* r2.3.20: in a group, on the line that names her */ if (line < 0) line = L.findIndex((l) => detectFams(actText([l])).some((f) => fams.includes(f))); if (line < 0) line = Math.floor(L.length * 0.6);
  sc.ics.push(k); S.flags['ic:' + w] = [...(S.flags['ic:' + w] || []).filter((x) => x !== k), k].slice(-6);
  const act = IC_ACT.find((f) => fams.includes(f)) || ''; /* r2.3.13: the camera moves with what they are doing */
  return { w, k, cls: shown, act, line: clamp(line, 0, Math.max(0, L.length - 1)) }; }
/* ---------- r2.3.14 voices: at most one short sound for a page of an intimate scene, chosen here from what the page shows and what the scene has
   committed; the page only plays it. Same gates as the close-ups (alone or a lab group, no child near, no violence, sober, her yes this scene, a
   private place), never on a line holding a refusal or a hesitation, never at heat 0; at heat 1 only where the page names a sound. ---------- */
const VO_NEXT = { peak: ['loud', 'mid'], loud: ['mid', 'soft'], mid: ['soft', 'breath'], soft: ['breath'], after: ['breath', 'soft'], oral: ['mid'], kiss: ['breath'], breath: [], laugh: [] };
function voiceGate(S, w) { const sc = S.scene, p = G.places[sc.place], ws = sc.here.filter((x) => x !== 'yash');
  return !!(G.voices || {})[w] && G.romance.includes(w) && ws.includes(w) && !sc.closed[w] && !!p && placeIntimateOK(S, sc.place) === null && !minorNear(S) && !sc.violence && !S.today.violence && !drunk(S, 'yash')
    && ws.every((x) => G.romance.includes(x) && ['yes', 'diff'].includes(sc.will[x]) && !drunk(S, x)) && (ws.length === 1 || (!!S.lab && groupOpen(S))); }
function voiceCue(S, e, pg) { if (!e || e.kind !== 'scene' || !pg || pg.th || pg.txt) return null; const hx = e.hx != null ? e.hx : (e.heat >= 2 ? 2 : e.heat || 0), t = String(pg.text || ''); /* r2.3.15: a page from this release says its own turn's intensity, 0 included */
  if (!hx || quietLine(S, t, pg.who)) return null;
  const ws = S.scene.here.filter((x) => G.romance.includes(x)); let w = pg.who && ws.includes(pg.who) ? pg.who : null;
  if (!w && !pg.who) { const named = ws.map((x) => [x, t.search(nameRe(x))]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]); w = named.length ? named[0][0] : ws.length === 1 && /\b(she|her)\b/i.test(t) ? ws[0] : null; } /* the woman the line names first */
  if (!w || !voiceGate(S, w)) return null;
  const word = (G.voiceWords.exec(t) || [])[0] || '', oral = hx >= 2 && G.voiceOral.test(t); if (!word && !oral && (!pg.who || hx < 2)) return null;
  let k = /kiss/i.test(word) ? 'kiss' : /laugh|giggl/i.test(word) ? 'laugh' : pg.peak && hx >= 3 ? 'peak' : oral ? 'oral' : pg.after ? 'after' : /breath|pant|sigh/i.test(word) ? 'breath' : pg.loud ? 'loud' : hx >= 3 ? 'mid' : hx >= 2 ? 'soft' : 'breath';
  const has = (x) => (((G.voices[w] || {}).clips || {})[x] || []).length > 0; for (const x of [k, ...VO_NEXT[k]]) if (has(x)) return { w, k: x };
  return null; }
function icShowOK(S, w) { const sc = S.scene; return !sc.closed[w] && !(S.lab && S.lab.group && S.lab.women.some((x) => sc.closed[x])); } /* r2.3.20b (review R320-03): checked when a page is drawn: a cutaway accepted before her stop never comes back after it (failed drafts, the error card, Choose differently, revisiting the page) */
function icSoon(S, id) { const sc = S.scene, p = G.places[sc.place]; return sc.heat >= 1 && sc.here.includes(id) && (sc.here.every((x) => x === 'yash' || x === id) || icGroup(S)) && !minorNear(S) && !!p && placeIntimateOK(S, sc.place) === null && S.set.cg !== false; } /* a download order only: what shows is icPick's */
function guessMood(text) { const t = String(text || '').toLowerCase(); for (const [re, m] of G.moodWords) if (re.test(t)) return m; return null; }

