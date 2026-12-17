/* HEAT INDEX writer bridge: one brief, one format, one parser, one turn pipeline.
   The writer (the model) writes only lines and 3–4 tagged options. Every fact it gets comes from the save; nothing it writes changes the save
   except through the option the player picks (read by its tag, never by its words). */
(function (E) {
  const C = (id) => HI.cast[id] || {};
  const FORMAT = [
    'FORMAT (exactly this, nothing else):',
    '> Narration in present tense, second person is never used; Yash is "he".',
    'Name (mood): spoken words only, no quotation marks needed.',
    'Yash (thinks): his private thought.',
    'Moods: ' + E.MOODS.join(', ') + '.',
    'Then a line OPTIONS and 3 or 4 options, each starting with a tag in brackets:',
    '[care] [warm] [tease] [bold] [honest] [heat] [risky] [cover] [leave]',
    '[heat] = he goes one step further physically (only if the heat cap allows more). [risky] = a choice that risks being seen or found out. [cover] = careful, discreet. [leave] = he ends the scene. Always include one [leave].',
    'Write options as short actions in his voice, under 12 words, no numbers or stats.',
    'Optional last lines: HEAT n (0-4, the most physical thing that happened this turn) and END (only when the scene has truly finished).'
  ].join('\n');

  const RULES = [
    'You are the writer of HEAT INDEX, an adult interactive romance drama for adults only. Every character is an adult. You write ONLY the next turn of this scene.',
    'The page owns every fact: who is here, where, what happened before, what each woman is to him. Never invent new events, people, relationships, injuries, money or outcomes beyond the brief. Never decide what the story does next; dramatize the BEAT you are given.',
    'Style: vivid, sensual, emotionally honest, easy to follow. Short natural dialogue, each woman in her own voice. 6 to 12 lines. Show, do not explain. No stats or game words in the prose.',
    'Noticing: Yash notices women\'s bodies frankly and erotically in narration and thought, at every stage. Noticing is not acting: what they DO physically stays within the heat cap.',
    'Desire: inside the cap she wants it and shows it her own way; she can lead. At high heat, write raw, explicit, filthy, true to her, with her sounds and words spoken aloud. Each turn continues mid-act from the last at the same or higher intensity when the player goes further.',
    'Hard lines (never): anyone under 18 or any youth framing; children anywhere near intimacy; leverage, threats or trading favours for sex; anyone drunk or asleep in intimacy; continuing after a stop; anyone else seeing, noticing or recording; choking, injury, blood or violence with sex; finishing inside without agreed protection; anyone but Yash and the women in the scene being sexual. Partners are never present and never threatened.',
    'In any charged moment, never use the words child, kid, son, daughter, girl, boy, school or young for anyone; say woman, man, her name. Family ties stay out of intimate lines; Airi and Kaede together are two grown women, never mother and daughter.',
    'Never repeat a line, phrase or catchphrase from the recent lines. No tics.'
  ].join('\n');

  function cardOf(S, id, first) {
    const c = C(id); if (!c.name) return '';
    if (!E.isHeroine(id)) return `- ${c.name} (${c.age}): ${c.card}`;
    const r = S.rel[id]; const lines = [`- ${c.name}, ${c.age}. ${E.stageName(r.stage)} to Yash${S.lab ? '' : r.met ? '' : ' (they are meeting for the first time)'}.`];
    if (first) lines.push(`  Looks: ${c.look}`);
    lines.push(`  Who she is: ${c.background}`, `  Core: ${c.core} Talk: ${c.talk}`, `  Her fear: ${c.fear.text}; when it is touched she ${c.fear.tell}.`);
    lines.push(`  What he notices: ${c.notice}`);
    const cap = S.scene ? S.scene.heatCap : 1; lines.push(`  Her desire at this heat: ${c.desire[Math.min(4, Math.max(1, cap))]}`);
    if (c.partner && !S.lab) lines.push(`  Her ${id === 'saki' ? 'boyfriend' : id === 'airi' ? 'fiancé' : 'husband'}: ${C(c.partner).name}, never here.${r.risk >= 35 ? ' He is starting to suspect.' : ''}`);
    lines.push(`  Protection: ${r.prot ? 'agreed on the page (she is covered)' : 'nothing agreed yet: condoms, or he finishes elsewhere'}.`);
    const facts = S.facts.filter((f) => f.who === id).slice(-6).map((f) => f.text);
    if (facts.length) lines.push(`  What has happened between them: ${facts.join(' ')}`);
    return lines.join('\n');
  }

  /* the brief: only what matters for this turn */
  E.brief = function (S, pages, extraNote) {
    const sc = S.scene; const place = HI.places[sc.place]; const first = sc.turn === 0;
    const beat = sc.beats[sc.turn] || (sc.beats.length && sc.turn >= sc.beats.length ? 'The story beats are done: let the scene breathe and land; END when it has.' : 'Free scene: follow what the player chooses; keep it about the two of them.');
    const out = [RULES, '', FORMAT, ''];
    out.push(`SCENE: ${sc.title}. ${place.name}, ${sc.mood}. ${place.desc}${place.exposure ? ' Other people could be near; they never see or notice anything intimate.' : ' Private.'}`);
    out.push(`HEAT CAP: ${sc.heatCap} = ${E.HEAT[sc.heatCap]}. Physical acts never go beyond this. ${sc.stopped ? 'She or he said stop earlier: nothing physical now.' : ''}`);
    out.push('', 'YASH:', `- ${C('yash').card} Talk: ${C('yash').talk}${first ? ' Looks: ' + C('yash').look : ''}`);
    out.push('', 'WHO IS HERE (nobody else speaks):');
    for (const id of sc.who) out.push(cardOf(S, id, first));
    if (!S.lab && sc.who.filter(E.isHeroine).length > 1) {
      const ws = sc.who.filter(E.isHeroine); for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) { const k = HI.pairKey(ws[i], ws[j]); out.push(`- ${E.name(ws[i])} and ${E.name(ws[j])}: ${HI.STANCES[S.pairs[k] + 1]}. ${HI.pairs[k][1]}`); }
    }
    if (S.lab && S.labSetup && S.labSetup.premise) out.push('', `LAB PREMISE (a sandbox, outside the story; everything is open): ${S.labSetup.premise}`);
    const known = S.facts.filter((f) => f.who === 'yash').map((f) => f.text); if (known.length && !S.lab) out.push('', 'WHAT YASH KNOWS: ' + known.join(' '));
    out.push('', `THIS TURN'S BEAT: ${beat}`);
    if (sc.caught) out.push('INTERRUPTION (the page rolled it): someone almost walks in or a partner\'s message lights up a phone. Nobody actually sees anything; they freeze, hide, recover.');
    const recent = (pages || []).filter((p) => p.k !== 'h').slice(-14).map((p) => (p.k === 'n' ? '> ' + p.text : p.k === 't' ? 'Yash (thinks): ' + p.text : p.k === 'p' ? '[He chose] ' + p.text : `${E.name(p.who)}: ${p.text}`));
    if (recent.length) out.push('', 'RECENT LINES (continue from here, never repeat them):', ...recent);
    if (sc.last) out.push('', `WHAT YASH JUST DID: ${sc.last.text}${sc.last.typed ? ' (the player\'s own words)' : ''}${sc.push ? ' He goes one step further.' : ''}`);
    if (extraNote) out.push('', 'FIX THIS FROM YOUR LAST DRAFT: ' + extraNote);
    out.push('', 'Write the turn now.');
    return out.join('\n');
  };

  /* the parser: one format; small slips are repaired for free */
  const TAGRE = /^\s*(?:\d+[.)]\s*)?\[(\w+)\]\s*(.+)$/;
  E.parse = function (S, text) {
    const sc = S.scene; const roster = new Set(sc.who.concat('yash'));
    const byName = {}; for (const id in HI.cast) { byName[HI.cast[id].short.toLowerCase()] = id; byName[HI.cast[id].name.split(' ')[0].toLowerCase()] = id; }
    const lines = [], options = []; let heat = null, end = false, inOpts = false;
    for (let raw of String(text || '').split(/\n+/)) {
      raw = raw.replace(/\*\*/g, '').trim(); if (!raw) continue;
      if (/^options:?$/i.test(raw)) { inOpts = true; continue; }
      const hm = raw.match(/^HEAT:?\s*(\d)/i); if (hm) { heat = +hm[1]; continue; }
      if (/^END\.?$/i.test(raw)) { end = true; continue; }
      const om = raw.match(TAGRE); if (om || inOpts) { const tag = om ? om[1].toLowerCase() : 'warm'; const txt = (om ? om[2] : raw.replace(/^[-*\d.)\s]+/, '')).trim(); if (txt) options.push({ tag: E.TAGS[tag] ? tag : 'warm', text: txt.replace(/^["']|["']$/g, '') }); continue; }
      if (raw.startsWith('>')) { lines.push({ k: 'n', text: raw.replace(/^>\s*/, '') }); continue; }
      const sm = raw.match(/^([A-Za-z][A-Za-z.' -]{0,24}?)\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/);
      if (sm) {
        const id = byName[sm[1].trim().toLowerCase().split(' ')[0]]; const mood = (sm[2] || '').trim().toLowerCase(); const words = sm[3].trim().replace(/^["“]|["”]$/g, '');
        if (id === 'yash' && /think/.test(mood)) { lines.push({ k: 't', text: words }); continue; }
        if (id && roster.has(id)) { lines.push({ k: 's', who: id, mood: E.MOODS.includes(mood) ? mood : 'neutral', text: words }); continue; }
        if (id) continue; /* roster rule: a line for someone who is not here is dropped silently */
      }
      lines.push({ k: 'n', text: raw });
    }
    while (options.length > 4) options.splice(options.findIndex((o) => o.tag !== 'leave'), 1);
    if (!options.some((o) => o.tag === 'leave')) { if (options.length >= 4) options.pop(); options.push({ tag: 'leave', text: 'Say goodnight' }); }
    const body = lines.map((l) => l.text).join('\n');
    const acts = E.actHeat(body);
    return { lines, options, heat: Math.max(acts, Math.min(heat == null ? acts : heat, sc.heatCap)), end, body };
  };

  /* a stand-in writer for offline play and the tests: always valid, always inside the rules */
  E.stubWriter = function (S) {
    const sc = S.scene; const lead = sc.lead && sc.who.includes(sc.lead) ? sc.lead : sc.who[0]; const beat = sc.beats[sc.turn] || 'They talk quietly.';
    const say = lead ? `${E.name(lead)} (happy): You came.` : '';
    return [`> ${beat}`, say, 'Yash (thinks): Stay here. Pay attention.', 'OPTIONS', '[care] Ask how she is, and mean it', '[tease] Tease her about it', '[heat] Step closer', '[leave] Say goodnight', `HEAT ${Math.min(1, sc.heatCap)}`].filter(Boolean).join('\n');
  };

  /* one turn: brief → writer → parse → safety; one retry with a plain note; then refuse. call(prompt) returns the writer's text */
  E.runTurn = async function (S, pages, call) {
    let note = '';
    for (let attempt = 0; attempt < 2; attempt++) {
      const text = await call(E.brief(S, pages, note));
      const p = E.parse(S, text);
      if (!p.lines.length) { note = 'The draft had no scene lines. Write narration and dialogue, then OPTIONS.'; continue; }
      const v = E.check(S, p.body + '\n' + p.options.map((o) => o.text).join('\n'));
      if (!v.length) return { ok: true, parsed: p, attempts: attempt + 1 };
      note = v.map((x) => x.note).join(' ');
      if (attempt === 1) return { ok: false, violations: v, attempts: 2 };
    }
    return { ok: false, violations: [{ code: 'EMPTY', note: 'The writer returned nothing usable.' }], attempts: 2 };
  };
  E.commitTurn = function (S, p) { E.push(S, { t: 'turn', heat: p.heat, options: p.options, end: p.end }); return S; };
  E.commitPick = function (S, opt, typed) {
    const tag = typed ? 'warm' : opt.tag; const events = [{ t: 'pick', tag, text: typed ? opt : opt.text, typed: !!typed }].concat(tag === 'leave' ? [] : E.pickEffects(S, tag));
    E.pushAll(S, events); const auto = E.autoEvents(S); E.pushAll(S, auto); return events.concat(auto);
  };
})(HI.E);
