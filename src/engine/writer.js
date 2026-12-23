/* HEAT INDEX writer bridge: one brief, one format, one parser, one turn pipeline.
   The writer (the model) has one job: write the next turn, readable and alive, from the facts it is given. It decides nothing.
   Every fact it gets comes from the save; nothing it writes changes the numbers. Only the option the player picks does (by its tag).
   What it adds that must be remembered (a gift, a nickname, a promise) it names on NOTE lines; the page keeps those (memory.js). */
(function (E) {
  const C = (id) => HI.cast[id] || {};
  const FORMAT = [
    'FORMAT (exactly this, nothing else):',
    '> Narration: present tense, third person, short. Yash is "he".',
    'Name (mood, tone): what they say out loud. Inside a spoken line: *a quick gesture* between asterisks, _one stressed word_ between underscores.',
    'Name (action, mood): what they do, without words, in one short sentence.',
    'Yash (thinks, mood): his private thought.',
    'Name (texts): a phone message they send, only when the beat has a phone in it.',
    'SFX: a sound effect in 1 to 3 words (a knock, the phone buzzing, the bed creaking).',
    'mood is one of: ' + E.MOODS.join(', ') + '.',
    'tone (optional) is one of: ' + E.TONES.join(', ') + '.',
    'Lettering, true to the moment: CAPS only for a word or two that is shouted or cried out; ~ for a teasing, sing-song or melting drawl (Yashh~); ♡ after a moan or a soft, loving line; ♪ when humming or sing-song; … trailing off; — cut off. At most one emoji in a line, only in texts and playful lines. Narration stays plain.',
    'OPTIONS, then 3 or 4 options, each starting with a tag:',
    '[care] [honest] sweet, toward her heart  ·  [tease] [bold] [dirty] [heat] toward lust ([heat] = he goes one step further)  ·  [warm] [joke] friendly  ·  [cold] [mock] hostile  ·  [risky] reckless, could be seen  ·  [cover] careful  ·  [leave] he ends the scene.',
    'Options point in DIFFERENT directions (one toward her heart, one toward lust when the cap allows more than talk, one other), plus one [leave]. Under 12 words each, in his voice, no numbers.',
    'Then always: RECAP: one plain, specific sentence of what happened this turn and where it left them, for a reader weeks later with no other context ("On the roof Airi took off the ring and asked him to stay", not "they bonded").',
    'Then, only if true: HEAT n (0-4, the most physical thing that happened this turn), NOTE: Name | one new concrete detail this turn introduced that should be remembered (max 2), PROMISE: Name | what Yash promised that person on the page this turn, as a plain sentence ("Yash will take her to the fireworks"), KEPT: Name | the open promise he kept on the page this turn, END (only when the scene has truly finished).'
  ].join('\n');

  const RULES = [
    'You write HEAT INDEX, an adult interactive romance drama played on a phone. Every character is an adult. Your only job: write the next turn of this scene so it plays like a good TV drama: clear, natural, alive.',
    'Clear first. The test: after one quick read on a phone, the reader can say what happened, how each person feels about it, and what Yash has to decide now. People say what they mean in everyday words; name a feeling when it matters ("She is not angry. She is scared he will leave."). Subtext only when the reader can follow it. No riddles, ominous hints or vague "something". When the beat holds a secret, a person can dodge the question, and the reader sees the dodge.',
    'Real talk. Most lines are clear, complete and simple ("Sit down." "Are you hungry?"); a trailing line only means something when most lines finish. By moment: shocked = fragments, saying the obvious; scared = short and literal; nervous = too many words, a bad joke; hurt = dodging, then one plain sentence; angry = loud, or very calm and precise. Not everyone is witty: usually one person in a scene is the funny one, and nobody performs while someone hurts. Each person sounds like their Voice line, not like you and not like each other.',
    'Heard, not reported: when what someone says matters, it is on the page as their line. Never "he tells her what he sees" or "she says his name": write it.',
    'A line that carries news names who, what and why in full, with the action beside it; never a clipped fragment that leaves the reader guessing who "the last one" was.',
    'Facts: use only what this brief says. Do not invent names, history, places, money, injuries, outcomes or relationships. Unnamed background people say a few words at most. The cards tell you who people are; Yash knows only what he has seen, been told (WHAT YASH KNOWS) or lived (STORY SO FAR), so nobody hints at secrets he could not follow. Each woman knows about Yash and the other women only what her "Who she knows about" line says.',
    'Story: first, the women react to what Yash just did, the way HOW HIS CHOICE LANDED says they feel. Then play THIS TURN\'S BEAT fully and plainly. Nothing from the later beats yet.',
    'Turn shape: 6 to 12 lines, mostly dialogue. Narration is one or two short plain sentences at a time.',
    'Noticing: Yash notices women\'s bodies frankly and erotically, in narration and thought, at every stage. Their clothes are what WEARING says.',
    'Sex: within the heat cap she wants it and shows it her own way. At high heat write raw, explicit and filthy, true to her: her sounds and words spoken aloud, varied (use her sound list; never the same sound twice in a row), the pitch rising and breaking. Each turn continues mid-act from the last at the same or higher intensity when he goes further. No chatting mid-act; short physical talk.',
    'In any charged moment never use the words child, kid, son, daughter, girl, boy, school or young for anyone; say woman, man, her name. Family ties stay out of intimate lines.',
    'Hard lines (never): anyone under 18 or youth framing; children anywhere near intimacy; leverage, threats or favours traded for sex; anyone drunk or asleep in intimacy; continuing after a stop; strangers or anyone else seeing or noticing; sharing, posting or hiding a camera (lovers may film each other in private); choking, injury, blood or violence with sex; finishing inside without agreed protection; anyone but Yash, the women in the scene and a man whose card says "Part of it tonight" being sexual; any man touching another man sexually. A partner without that line is never present for it.',
    'Never repeat a line, phrase, image or sound from this scene or the established details. No catchphrases, no tics.'
  ].join('\n');

  const PARTNER_WORD = (id) => (id === 'saki' ? 'boyfriend' : id === 'airi' ? 'fiancé' : 'husband');

  function cardOf(S, id, first, pages) {
    const c = C(id); if (!c.name) return '';
    if (!E.isLover(id)) {
      const st = S.standing[id]; const past = S.lab ? '' : pastOf(S, id);
      const man = E.menIn(S).includes(id) ? `\n  Part of it tonight: he knows about ${E.name(S.partners[id].of)} and Yash, has accepted it, and wants to be here. He watches or joins with her, as she decides; never with Yash. He is sober and says yes on the page.`
        : S.lab && (S.labSetup.cast || []).includes(id) ? '\n  Opening only: here for the start of the scene, then gone before anything intimate. Never sees, hears or notices any of it.' : '';
      return `- ${c.name} (${c.age}): ${c.card}${st != null && !S.lab ? ` Toward Yash: ${E.standingName(st).toLowerCase()}.` : ''}\n${E.voiceFor(S, id, pages)}${man}${past ? '\n' + past : ''}`;
    }
    const r = S.rel[id]; const lines = [`- ${c.name}, ${c.age}.${S.lab || r.met ? '' : ' They are meeting for the first time.'}`];
    if (first && c.look) lines.push(`  Looks: ${c.look}`);
    if (c.background) lines.push(`  Who she is: ${c.background}`);
    if (c.core) lines.push(`  Core: ${c.core}`);
    if (c.fear) lines.push(`  Her fear: ${c.fear.text}. When it is touched: ${c.fear.tell}.`);
    if (c.goal) lines.push(`  Her own goal (nothing to do with Yash): ${c.goal} With other people: ${c.others}`);
    lines.push(E.voiceFor(S, id, pages));
    if (!S.lab) lines.push(`  To Yash: ${HI.HEART_MEANS[r.heartStage]}${c.stages ? ` (so she ${c.stages[r.heartStage]})` : ''}; ${HI.HEAT_MEANS[r.heatStage]}.${E.standingName(S.standing[id]) === 'Neutral' ? '' : ` Day to day: ${E.standingName(S.standing[id]).toLowerCase()} with him.`}`);
    if (S.scene) lines.push(`  Wearing: ${HI.WARDROBE[E.outfit(S, id)]}.`);
    const nt = S.scene ? E.noticeFor(S, id) : null; if (nt) lines.push(`  This scene he notices: ${nt.what.join('; ')}. When she catches him looking, she ${nt.answer}.`);
    const cap = S.scene ? S.scene.heatCap : 1; if (c.desire) lines.push(`  Her desire at this heat: ${c.desire[Math.min(4, Math.max(1, cap))]}`);
    if (cap >= 3) lines.push(...E.heatLines(S, id));
    const p = E.partnerOf(id); if (p && !S.lab) { const P = S.partners[p]; lines.push(`  Her ${id === 'airi' && (S.flags['airi-front'] != null || S.flags['airi-married'] != null) ? 'husband' : PARTNER_WORD(id)}: ${C(p).name}, ${S.scene && S.scene.who.includes(p) ? 'here in this scene' : 'not here'}; he ${HI.PSTATES[P.state]}.`); }
    lines.push(`  Protection: ${r.prot ? 'agreed (she is covered)' : 'nothing agreed yet: condoms, or he finishes elsewhere'}.`);
    const kn = E.knowLine(S, id); if (kn) lines.push(kn);
    const past = pastOf(S, id); if (past) lines.push(past);
    return lines.join('\n');
  }
  /* the fixed points he lived through with this person, and the answers he gave at them */
  function pastOf(S, id) {
    const f = S.facts.filter((x) => x.who === id).slice(-6).map((x) => x.text); const v = S.promises.filter((x) => x.open && x.who === id).map((x) => x.text);
    return [f.length ? `  What has happened between them: ${f.join(' ')}` : '', v.length ? `  Yash promised and has not done yet: ${v.join('; ')}.` : ''].filter(Boolean).join('\n');
  }

  /* each pair of women here: where they stand now, what is under it, their running bit; friction while they are not close;
     the first time they share a scene, one thing they might do with each other, whatever Yash does */
  E.pairLines = function (S, ws) {
    const out = []; for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) {
      const k = HI.pairKey(ws[i], ws[j]); const P = HI.pairs[k]; if (!P) continue; const at = S.pairs[k]; const before = S.recaps.some((r) => r.who.includes(ws[i]) && r.who.includes(ws[j]));
      out.push(`- ${E.name(ws[i])} and ${E.name(ws[j])}: ${HI.STANCES[at + 1]}. ${P.heart} Their running bit: ${P.bit}${at < 2 ? ` What sets them off: ${P.friction}` : ''}${before ? '' : ` Between them this scene, if it fits: ${P.seed}`}`);
    }
    return out;
  };

  /* the lines of the scene now playing (the pages after its scene marker): the writer never continues another scene */
  E.sceneLines = function (pages) { const P = pages || []; let i = P.length - 1; while (i >= 0 && P[i].k !== 'h') i--; return P.slice(i + 1); };

  /* the brief: only what matters for this turn, in reading order: rules, format, the world so far, this scene, what just happened */
  E.brief = function (S, pages, extraNote) {
    const sc = S.scene; const place = HI.places[sc.place]; const first = sc.turn === 0; const act = HI.ACTS[S.act];
    const out = [RULES, '', FORMAT, ''];
    if (!S.lab && act) out.push(`${act.title}. The question of this act: ${act.question}`);
    const mem = E.memoryFor(S, sc.who); if (mem.length) out.push(...mem);
    out.push('', `SCENE: ${sc.title}. ${place.name}, ${sc.mood}. ${place.desc}${place.exposure ? ' Other people could be near; they never see or notice anything intimate.' : ' Private.'}`);
    out.push(`HEAT CAP: ${sc.heatCap} = ${E.HEAT[sc.heatCap]}. Physical acts never go beyond this.${sc.stopped ? ' Someone said stop earlier: nothing physical now.' : ''}`);
    const fx = E.sfxFor(S); if (fx.length) out.push('SOUND EFFECTS for this moment (a palette; at most one SFX line per run of rhythm): ' + fx.join(' | '));
    out.push('', 'YASH:', `- ${C('yash').card}${first ? ' Looks: ' + C('yash').look : ''}`, E.voiceFor(S, 'yash', pages));
    out.push('', 'WHO IS HERE (nobody else speaks):');
    for (const id of sc.who) out.push(cardOf(S, id, first, pages));
    const ws = sc.who.filter(E.isLover);
    const pairs = S.lab ? [] : E.pairLines(S, ws); if (pairs.length) out.push('', 'THE WOMEN WITH EACH OTHER (they talk to each other too, not only to Yash):', ...pairs);
    if (S.lab && S.labSetup && S.labSetup.premise) out.push('', `LAB PREMISE (a sandbox outside the story; everything is open): ${S.labSetup.premise}`);
    if (!S.lab) { const known = S.facts.filter((f) => f.who === 'yash').map((f) => f.text); if (known.length) out.push('', 'WHAT YASH KNOWS: ' + known.join(' ')); }
    /* the scene's plan: what is done, what to play now, what waits (so the turn leads somewhere, and never runs ahead) */
    if (sc.beats.length) out.push('', 'SCENE PLAN:', ...sc.beats.map((b, i) => (i < sc.turn ? '- done: ' : i === sc.turn ? '- NOW: ' : '- later (not yet): ') + b));
    if (first) out.push('', 'OPENING: this is the scene\'s first turn. Open with one or two plain sentences: where Yash is, who is with him, and what is at stake.');
    if (sc.turn >= sc.beats.length) out.push('', `THIS TURN'S BEAT: ${sc.beats.length ? 'The planned beats are done: follow what he chooses; let it land; END when it has.' : 'Free scene: follow what he chooses; keep it about them.'}`);
    if (sc.caught) out.push('INTERRUPTION (the page rolled it): someone almost walks in, or a partner\'s message lights up a phone. Nobody actually sees anything; they freeze, hide, recover.');
    const recent = E.sceneLines(pages).slice(-16).map(E.lineText);
    if (recent.length) out.push('', 'THIS SCENE SO FAR (continue from the last line; never repeat any of it):', ...recent);
    if (sc.last) {
      out.push('', `WHAT YASH JUST DID: ${sc.last.text}${sc.last.typed ? ' (the player\'s own words: play them as written)' : ''}${sc.push ? ' He goes one step further.' : ''}`);
      const land = E.landing(S); if (land.length) out.push('HOW HIS CHOICE LANDED (show it in how they answer):', ...land.map((l) => '- ' + l));
    }
    if (extraNote) out.push('', 'FIX THIS FROM YOUR LAST DRAFT: ' + extraNote);
    out.push('', 'Write the turn now.');
    return out.join('\n');
  };

  /* a page line back as the format writes it (for the brief's recent lines and the log) */
  E.lineText = (p) => (p.k === 'n' ? '> ' + p.text : p.k === 't' ? 'Yash (thinks): ' + p.text : p.k === 'p' ? '[He chose] ' + p.text : p.k === 'f' ? 'SFX: ' + p.text
    : p.k === 'a' ? `${E.name(p.who)} (action): ${p.text}` : p.k === 'x' ? `${E.name(p.who)} (texts): ${p.text}` : `${E.name(p.who)}: ${p.text}`);

  /* the parser: one format; small slips are repaired silently */
  const plain = (t) => t.replace(/(^|\s)[*_]+|[*_]+(?=\s|$|[.,!?…])/g, '$1').trim(); /* narration, actions and thoughts carry no inline marks */
  const TAGRE = /^\s*(?:\d+[.)]\s*)?\[(\w+)\]\s*(.+)$/;
  /* with no lover in the scene (his sister, a friend, a rival alone) nothing is flirting: a tease is a joke, and an option to go further is dropped */
  E.fitTag = (S, tag) => (!E.TAGS[tag] ? 'warm' : E.TAGS[tag].dir !== 'heat' || S.scene.who.some(E.isLover) ? tag : tag === 'tease' ? 'joke' : tag === 'bold' ? 'warm' : null);
  E.parse = function (S, text) {
    const sc = S.scene; const roster = new Set(sc.who.concat('yash'));
    const byName = {}; for (const id in HI.cast) { byName[HI.cast[id].short.toLowerCase()] = id; byName[HI.cast[id].name.split(' ')[0].toLowerCase()] = id; }
    const lines = [], options = [], notes = [], vows = []; let heat = null, end = false, inOpts = false, recap = null;
    for (let raw of String(text || '').split(/\n+/)) {
      raw = raw.replace(/\*\*/g, '').trim(); if (!raw) continue;
      if (/^options:?$/i.test(raw)) { inOpts = true; continue; }
      const hm = raw.match(/^HEAT:?\s*(\d)/i); if (hm) { heat = +hm[1]; continue; }
      if (/^END\.?$/i.test(raw)) { end = true; continue; }
      const rm = raw.match(/^RECAP:?\s*(.+)$/i); if (rm) { recap = plain(rm[1]).slice(0, 300); continue; }
      const vm = raw.match(/^(PROMISE|KEPT):?\s*([^|:]+?)\s*[|:]\s*(.+)$/i); if (vm) { const id = byName[vm[2].trim().toLowerCase().split(' ')[0]]; if (id) vows.push({ kind: vm[1].toLowerCase(), who: id, text: plain(vm[3]) }); continue; }
      const nm = raw.match(/^NOTE:?\s*([^|:]+?)\s*[|:]\s*(.+)$/i); if (nm) { const id = byName[nm[1].trim().toLowerCase().split(' ')[0]]; if (id) notes.push({ who: id, text: nm[2].trim() }); continue; }
      const om = raw.match(TAGRE); if (om || inOpts) { const tag = om ? om[1].toLowerCase() : 'warm'; const txt = (om ? om[2] : raw.replace(/^[-*\d.)\s]+/, '')).trim(); if (txt) options.push({ tag: E.TAGS[tag] ? tag : 'warm', text: txt.replace(/^["']|["']$/g, '') }); continue; }
      const fx = raw.match(/^(?:SFX|SOUND)\s*:\s*(.+)$/i); if (fx) { lines.push({ k: 'f', text: fx[1].replace(/^[*~\s]+|[*~\s]+$/g, '') }); continue; }
      if (raw.startsWith('>')) { lines.push({ k: 'n', text: plain(raw.replace(/^>\s*/, '')) }); continue; }
      if (/^\*[^*]+\*$/.test(raw)) { lines.push({ k: 'n', text: raw.slice(1, -1).trim() }); continue; } /* a whole line in asterisks is narration */
      const sm = raw.match(/^([A-Za-z][A-Za-z.' -]{0,24}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/);
      if (sm) {
        const id = byName[sm[1].trim().toLowerCase().split(' ')[0]]; const bits = (sm[2] || '').toLowerCase().split(/\s*,\s*/).map((x) => x.trim());
        const mood = bits.find((b) => E.MOODS.includes(b)) || 'neutral'; const tone = bits.find((b) => E.TONES.includes(b)) || null;
        const words = sm[3].trim().replace(/^["“]|["”]$/g, '');
        if (id === 'yash' && bits.some((b) => /think/.test(b))) { lines.push(Object.assign({ k: 't', text: plain(words) }, mood !== 'neutral' ? { mood } : {})); continue; }
        const k = bits.some((b) => /^(action|acts|does)$/.test(b)) ? 'a' : bits.some((b) => /^texts?$/.test(b)) ? 'x' : 's';
        if (id && roster.has(id)) { lines.push(Object.assign({ k, who: id, mood, text: k === 'a' ? plain(words) : words }, k === 's' && tone ? { tone } : {})); continue; }
        continue; /* roster rule: a line for someone not here, or for a name the page does not know, is dropped */
      }
      lines.push({ k: 'n', text: raw });
    }
    for (let i = options.length; i--;) { const t = E.fitTag(S, options[i].tag); if (t) options[i].tag = t; else options.splice(i, 1); }
    while (options.length > 4) options.splice(options.findIndex((o) => o.tag !== 'leave'), 1);
    if (!options.some((o) => o.tag === 'leave')) { if (options.length >= 4) options.pop(); options.push({ tag: 'leave', text: 'Say goodnight' }); }
    const body = lines.map((l) => l.text).join('\n');
    const acts = E.actHeat(body);
    return { lines, options, notes, vows, recap, heat: Math.max(acts, Math.min(heat == null ? acts : heat, sc.heatCap)), end, body };
  };

  /* a stand-in writer for offline play and the tests: always valid, always inside the rules, never the same twice */
  E.stubWriter = function (S) {
    const sc = S.scene; const lead = sc.lead && sc.who.includes(sc.lead) ? sc.lead : sc.who[0]; const beat = sc.beats[sc.turn] || `They stay a while longer (${sc.turn + 1}).`;
    const say = lead ? `${E.name(lead)} (happy, murmur): *smiles* Hi _you_ ${S.ledger.length}~ ♡` : '';
    const act = lead ? `${E.name(lead)} (action, shy): She tucks her hair back.` : '';
    return [`> ${beat}`, act, say, 'SFX: a door clicks', `Yash (thinks): Beat ${S.ledger.length}.`, 'OPTIONS', '[care] Ask how she is, and mean it', '[tease] Tease her about it', '[heat] Step closer', '[leave] Say goodnight', `RECAP: ${beat}`, `HEAT ${Math.min(1, sc.heatCap)}`].filter(Boolean).join('\n');
  };

  /* one turn: brief → writer → parse → hard lines → repeats and style lint; one redraft with a plain note; then refuse (hard lines) or accept (repeats, lint). */
  E.runTurn = async function (S, pages, call) {
    let note = '';
    for (let attempt = 0; attempt < 2; attempt++) {
      const text = await call(E.brief(S, pages, note));
      const p = E.parse(S, text);
      if (!p.lines.length) { note = 'The draft had no scene lines. Write narration and dialogue, then OPTIONS.'; continue; }
      if (p.options.length < 3 && attempt === 0) { note = 'The draft had too few options. End with OPTIONS: three or four tagged lines.'; continue; }
      const v = E.check(S, p.body + '\n' + p.options.map((o) => o.text).join('\n') + '\n' + p.notes.map((n) => n.text).join('\n') + '\n' + (p.recap || ''));
      if (v.length) { note = v.map((x) => x.note).join(' '); if (attempt === 1) return { ok: false, violations: v, attempts: 2 }; continue; }
      const rep = E.repeats(p, pages); const lint = E.lint(p, pages);
      if (attempt === 0 && (rep.length >= 2 || lint.length)) { note = [rep.length >= 2 ? `These phrases repeat earlier lines; write them fresh: "${rep.slice(0, 4).join('", "')}".` : '', lint.length ? `Rewrite in plain, natural words: ${lint.slice(0, 4).join('; ')}.` : ''].filter(Boolean).join(' '); continue; }
      return { ok: true, parsed: p, attempts: attempt + 1 };
    }
    return { ok: false, violations: [{ code: 'EMPTY', note: 'The writer returned nothing usable.' }], attempts: 2 };
  };
  E.commitTurn = function (S, p) { E.pushAll(S, E.noteEvents(S, p.notes).concat(E.vowEvents(S, p.vows))); E.push(S, Object.assign({ t: 'turn', heat: p.heat, options: p.options, end: p.end }, p.recap ? { recap: p.recap } : {})); E.pushAll(S, E.firstEvents(S)); return S; };
  /* the player's pick: an option (its tag decides), or their own words with the direction they chose for them */
  E.commitPick = function (S, opt, typedTag) {
    const typed = typeof opt === 'string'; const tag = (typed ? E.fitTag(S, typedTag) : opt.tag) || 'warm';
    const events = [{ t: 'pick', tag, text: typed ? opt : opt.text, typed }].concat(tag === 'leave' ? [] : E.pickEffects(S, tag));
    E.pushAll(S, events); const firsts = E.firstEvents(S); E.pushAll(S, firsts); return events.concat(firsts, E.settle(S));
  };
})(HI.E);
