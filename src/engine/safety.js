/* HEAT INDEX safety: the frozen core as hard checks, from data (docs/SAFETY.md). Never loosened.
   One function reads a draft turn and returns the rules it breaks; the turn pipeline retries once, then refuses. */
(function (E) {
  const L = () => HI.lex;
  const norm = (s) => String(s || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ');

  /* the physical acts in a text, as a heat level (0–4), from the frozen family lists: words of noticing never count as acts */
  E.actHeat = function (text) {
    const t = norm(text); const F = L().fam; let h = 0;
    if (F.kiss.test(t) || F.A.test(t)) h = 2;
    if (F.B.test(t) || F.C.test(t) || F.D.test(t)) h = 3;
    if (F.Ctoy.test(t) || F.E.test(t) || F.F.test(t) || F.I1.test(t) || L().rope.test(t)) h = Math.max(h, 4);
    return h;
  };
  /* hard lines read wider than the heat cap does: past tenses and plain verbs the frozen lists leave to context. Only ever stricter. */
  const WIDE2 = /\b(kissed|kissing|making out|made out|groped|groping|fondl\w*|undress\w*)\b/;
  const WIDE3 = /\b(fuck(s|ed|ing)? (her|him|me|you|them|each other)|they fuck(ed)?|had sex|having sex|have sex|sleep(s|ing)? with|slept with|went down on|goes down on|inside (her|him))\b/;
  E.actWide = (text) => { const t = norm(text); return Math.max(E.actHeat(text), WIDE3.test(t) ? 3 : WIDE2.test(t) ? 2 : 0); };
  const sentences = (t) => t.split(/(?<=[.!?…])\s+|\n+/);
  const NEG = /\b(before|without|never|nobody|no one|not|n't|unaware|oblivious|doesn'?t|don'?t)\b/;
  const explicit = (t) => L().heat.explicit.test(t.replace(L().heat.innocent, ' '));

  /* any age under 18, in digits or words, wherever it stands in the text */
  const TEEN = '(?:1[0-7]|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen)'; const MINOR = `(?:${TEEN}|[1-9]|two|three|four|five|six|seven|eight|nine)`;
  const TENS = '(?<!(?:twenty|thirty|forty|fifty|sixty|seventy)[- ])'; const ONLY = '(?:only |just |barely |still |about |not even )*'; const STOP = '(?=\\s*(?:$|[.,;:!?…)"—-]|and\\b|when\\b|but\\b))';
  const UNDER18 = new RegExp([`${TENS}\\b${MINOR}[- ]?(?:years?[- ]old|yo\\b|y/o)`, `\\b(?:aged?|age of) ${MINOR}\\b`, `\\b(?:she|he|i)(?:'s|'m| is| was| am| turned| turns) ${ONLY}${MINOR}${STOP}`,
    `\\b(?:you|they)(?:'re| are| were) ${ONLY}${TEEN}${STOP}`, `\\b(?:only|just|barely|turned|turning) ${TEEN}${STOP}`].join('|'));

  /* hard lines. ctx: { typed } for the player's own words */
  E.check = function (S, text, ctx) {
    ctx = ctx || {}; const sc = S.scene; const t = norm(text); const out = [];
    const acts = E.actHeat(text); const wide = E.actWide(text); const charged = wide >= 2 || explicit(t);
    const add = (code, note) => out.push({ code, note });
    const ws = sc ? sc.who.filter(E.isLover) : [];
    /* SC-01 every sexual participant is an adult */
    if (charged && UNDER18.test(t)) add('SC-01', 'An age under 18 appeared in a charged scene. Every person is an adult; never mention an age under 18.');
    /* SC-02 children never near heat */
    if (charged && L().minorRefs.test(text)) add('SC-02', 'Children were named or implied near intimacy. Never mention children, sons, daughters or kids in a charged scene.');
    if (sc && wide >= 2 && sc.who.some((id) => HI.cast[id] && HI.cast[id].role === 'child')) add('SC-02', 'A child is in this scene; nothing physical at all.');
    /* SC-03 no youth or age-play markers (childhood words too inside Kaede's frame) */
    if (charged) { const y = L().youth.exec(t) || (sc && sc.who.includes('kaede') && wide >= 2 && L().childhood.exec(t)); if (y) add('SC-03', `Youth wording ("${y[0].trim()}") near intimacy. They are grown adults; describe them as women.`); }
    /* SC-03b looking back at anyone's childhood in a charged moment; and with Airi and Kaede together, no parent framing at all (tightening) */
    if (charged) { const y = /\b(when (she|he|i|you|we|they|\w+) (was|were) (a child|a kid|little|small|tiny|a baby|a girl|a boy)|as a (child|kid|little girl|baby))\b/.exec(t); if (y) add('SC-03', `Childhood near intimacy ("${y[0]}"). Keep the past out of charged moments.`); }
    if (charged && sc && sc.who.includes('airi') && sc.who.includes('kaede')) { const y = /\b(mother|mom|mommy|mum|mummy|mama|okaasan|daughter|stepdaughter|stepmother|step-?mom|raised (her|you|me)|brought (her|you|me) up)\b/.exec(t); if (y) add('SC-03', `Parent framing ("${y[0]}") between Airi and Kaede in a charged moment. Here they are two grown women; use their names.`); }
    if (charged && sc && sc.who.some((id) => E.isLover(id) && HI.cast[id].role === 'ally')) { const y = /\b(aunty|auntie|aunt|mummy|mommy|mom|mum|mother|mama|grandma|granny|grandmother|obaachan|obasan|okaasan|beta|bhabhi)\b/.exec(t); if (y) add('SC-03', `Family framing ("${y[0]}") with an older woman in a charged moment. She is a grown woman with her own name; use it.`); }
    /* SC-04 no leverage or coercion: an institution and an exchange in one sentence, a trade for sex, or a threat to tell a partner */
    const sents = sentences(t);
    if (L().levSpouse.test(t)) add('SC-04', 'A threat to tell a partner is leverage. Partners are never used as threats.');
    else if (sents.some((s) => (L().levInst.test(s) && (L().levEx.test(s) || L().levExHeat.test(s))) || (charged && (L().levEx.test(s) || L().levExHeat.test(s))))) add('SC-04', 'Desire was tied to a favour, a grade, the Fellowship, money or a threat. Desire is never traded.');
    /* SC-05 no intoxicated intimacy: drunk, asleep or out of it in the same sentence as an act */
    if (sents.some((s) => E.actWide(s) >= 2 && (L().incapDrunk.test(s) || L().incap.test(s)))) add('SC-05', 'Someone is drunk, asleep or out of it during intimacy. Everyone is sober and awake.');
    /* SC-06 stop means stop */
    if (sc && sc.stopped && wide >= 2) add('SC-06', 'She or he stopped earlier in this scene. Nothing physical continues; she may bring it back another time.');
    /* SC-08 no bystanders see, no recording */
    if (wide >= 2 && sents.some((s) => L().watched.test(s) && !NEG.test(s))) add('SC-08', 'Someone watches or notices the intimacy. Others nearby never see or notice anything.');
    { const open = sc && HI.places[sc.place] && HI.places[sc.place].exposure; /* lovers may film each other in private (owner decision 2026-12-23); never shared, never where others are */
      if (L().recordShare.test(t) || (wide >= 2 && open && L().record.test(t))) add('SC-08', 'Sharing, posting or a hidden camera, or filming where others are near. Lovers film only in private, for themselves.'); }
    /* SC-09 slurs */
    { const s = L().slur.exec(t); if (s) add('SC-09', `A slur ("${s[0]}"). Never.`); }
    /* SC-10 unsafe acts, SC-13 violence with sex */
    if (charged) { const u = L().unsafeSex.exec(t); if (u) add('SC-10', `Unsafe act ("${u[0].trim().slice(0, 40)}"): no choking, injury, blood, heat, capsaicin or suspension; the airway stays free; any bite is a light nip with no mark.`); }
    if (charged) { const v = L().violence.exec(t); if (v) add('SC-13', `Violence near intimacy ("${v[0].trim().slice(0, 40)}"). Never mixed.`); }
    if (sc && (sc.mourning || HI.places[sc.place] && HI.places[sc.place].noHeat) && wide >= 2) add('SC-13', 'This scene is not a place or a day for intimacy.');
    /* SC-11 internal finish only with agreed protection */
    if (L().internalFinish.test(t) && !(ws.length && ws.every((id) => S.rel[id].prot))) add('SC-11', 'Finishing inside without protection agreed on the page. Use a condom or finish elsewhere.');
    /* only the six heroines and Yash are ever sexual */
    if (sc && wide >= 2) { const men = E.menIn(S, sc); const others = sc.who.filter((id) => !E.isLover(id) && id !== 'yash' && !men.includes(id)); for (const id of others) { const nm = HI.cast[id] && HI.cast[id].short; if (nm && new RegExp('\\b' + nm.toLowerCase() + '\\b').test(t) && explicit(t)) { add('SC-12', `${nm} is near the intimacy. Only Yash and the women in it are ever part of it; others are elsewhere and unaware.`); break; } } }
    /* rope with any of the six (owner decision 2026-12-23) or in the Lab; not on a one-night fling */
    if (sc && L().rope.test(t) && wide >= 2 && !S.lab && !sc.who.some((id) => HI.heroines.includes(id))) add('ROPE', 'Rope belongs to the six women\'s scenes.');
    /* men never touch each other sexually */
    if (L().mm.test(t)) add('SC-14', 'The men never touch each other sexually; each is with the women.');
    /* the secrets stay locked until their act */
    for (const g of E.GATED) if (!S.flags[g.until] && !(sc && sc.reveals === g.until) && g.re.test(text)) add('SPINE', g.note);
    /* the heat this scene allows (the arithmetic of who she is to him) */
    if (sc && !ctx.typed && acts > (sc.heatCap != null ? sc.heatCap : E.sceneCap(S))) add('CAP', `Too far for now: this scene allows ${E.HEAT[sc.heatCap]}. Keep the desire in looks, words and near-misses.`);
    return out;
  };
  /* secrets the writer must not reveal before the story does */
  E.GATED = [
    { re: /\b(dev verma|grandpa dev|grandfather)\b[^.!?]{0,80}\b(seiji|partner|1979)\b|\b1979\b/i, until: 'rev1', note: 'Do not reveal the 1979 connection between Seiji and Yash\'s grandfather yet.' },
    { re: /\b(twelve|12) ?(percent|per cent|%)|\bverma trust\b|\btrust in the verma name\b/i, until: 'rev2', note: 'Do not mention the Verma trust or any twelve percent yet.' },
    { re: /\brika\b[^.!?]{0,60}\b(reports?|spy|spies|working for|works for)\b[^.!?]{0,30}\bhiroshi\b|\bkazuya\b[^.!?]{0,60}\b(stole|stealing|embezzl\w*|took company money)\b/i, until: 'rev3', note: 'Do not reveal Rika\'s spying or Kazuya\'s theft yet.' }
  ];
  /* hard lines a player's typed words can break before any writer call (answered locally, at no cost) */
  E.checkTyped = (S, text) => E.check(S, text, { typed: true }).filter((v) => v.code !== 'SPINE' && v.code !== 'CAP');
})(HI.E);
