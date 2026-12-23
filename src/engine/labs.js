/* HEAT INDEX lab catalogue: one job. Builds every ready-made Scene Lab setup from the data, so the list grows with the game:
   the signature presets (src/data/labs.js), then every woman in every place, every woman's every kink, every pair, trio and larger
   group, every event and birthday with each of them, anniversaries where she chooses Yash, her partner there, and every intimate
   story moment replayed with everything open. Each entry is a setup E.newLab accepts. Built once, on first use. */
(function (E) {
  const FAM_TIER = { A: 0, B: 1, C: 1, D: 1, H: 2, F: 3, I: 3, E: 3, G: 4, J: 2 };
  const BASE = ['A', 'B', 'D'];
  const all = () => Object.keys(HI.KINK_FAMILIES);
  const nm = (ids) => ids.map(E.name);
  const list = (ids) => { const n = nm(ids); return n.length < 3 ? n.join(' and ') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1]; };
  const heatPlaces = () => Object.keys(HI.places).filter((k) => !HI.places[k].noHeat);
  const homeOf = (id) => ({ airi: 'airi-room', mio: 'tam-flat', saki: 'saki-studio', akari: 'akari-home', haruka: 'penthouse', kaede: 'nak-attic' })[id] || 'lovehotel';
  const groupPlace = (n) => (n >= 5 ? 'nak' : n >= 3 ? 'kamakura' : 'lovehotel');
  const tierTalk = [1, 2, 3, 4, 5];
  function combos(xs, k) { const out = []; const go = (i, acc) => { if (acc.length === k) { out.push(acc.slice()); return; } for (let j = i; j < xs.length; j++) { acc.push(xs[j]); go(j + 1, acc); acc.pop(); } }; go(0, []); return out; }

  let cache = null;
  E.labCatalog = function () {
    if (cache) return cache;
    const out = []; const add = (p) => out.push(Object.assign({ mood: 'night', canon: false, men: [] }, p, { id: 'L' + out.length }));
    const H = HI.heroines, F = HI.lovers.filter((id) => !H.includes(id));

    /* the signature presets */
    for (const p of HI.LAB_PRESETS) add(Object.assign({ cat: 'Signature' }, p));

    /* every woman, every place: hot by default */
    for (const id of HI.lovers) for (const pl of heatPlaces()) {
      const P = HI.places[pl]; add({ cat: 'Places', tier: P.exposure ? 2 : 1, who: [id], place: pl, talk: P.exposure ? 3 : 2, kinks: P.exposure ? ['A', 'B', 'C', 'D'] : BASE,
        title: `${E.name(id)} at ${P.name}`, premise: `${E.name(id)} and Yash at ${P.name}${P.exposure ? ', where anyone could walk in; every sound is a risk' : ', alone, with all the time in the world'}.` });
    }
    /* every woman, every kink family */
    for (const id of HI.lovers) for (const f of all().filter((x) => x !== 'J')) {
      const night = (HI.kinkNights[id] || []).find((k) => k.fam === f); const t = FAM_TIER[f];
      add({ cat: 'Kinks', tier: t, who: [id], place: night ? night.place : homeOf(id), talk: tierTalk[t], kinks: Array.from(new Set(['A', f].concat(t >= 3 ? ['B', 'D'] : []))),
        title: `${E.name(id)}: ${HI.KINK_FAMILIES[f]}`, premise: `${E.name(id)} wants a whole night of ${HI.KINK_FAMILIES[f]}: ${HI.KINKS[f].slice(0, 3).join('; ')}.` });
    }
    /* every pair, at two heats */
    for (const [a, b] of combos(HI.lovers, 2)) {
      const P = HI.pairs[HI.pairKey(a, b)]; const seed = P ? P.seed : `${E.name(a)} and ${E.name(b)} find out they both want him, and decide to share.`;
      add({ cat: 'Pairs', tier: 2, who: [a, b], place: 'lovehotel', talk: 3, kinks: ['A', 'B', 'D', 'J'], title: `${E.name(a)} and ${E.name(b)}`, premise: seed });
      add({ cat: 'Pairs', tier: 4, who: [a, b], place: homeOf(a), talk: 5, kinks: all(), title: `${E.name(a)} and ${E.name(b)}, nothing off the list`, premise: `${E.name(a)} and ${E.name(b)} with Yash and nothing off the list, competing and then wrecking each other.` });
    }
    /* trios and larger groups of the six */
    for (const k of [3, 4, 5, 6]) for (const g of combos(H, k)) add({ cat: k === 6 ? 'All six' : 'Groups', tier: k >= 5 ? 4 : 3, who: g, place: groupPlace(k), talk: k >= 5 ? 5 : 4, kinks: all(),
      title: k === 6 ? 'All six' : list(g), premise: `${list(g)} with Yash, everyone in one bed, everyone wanting it, taking turns and not taking turns.` });
    /* flings together */
    for (const k of [2, 3]) for (const g of combos(F, k)) add({ cat: 'Flings', tier: 3, who: g, place: 'lovehotel', talk: 4, kinks: all(), title: list(g), premise: `${list(g)}, every woman he had one wild night with, in one room comparing notes.` });
    /* events with each of the six, and with all of them */
    for (const ev of HI.events.filter((x) => !/drink|dadi|mummy|papa|family/i.test(x.teaser))) {
      for (const id of H) add({ cat: 'Events', tier: 2, who: [id], place: ev.place, mood: ev.place === 'beach' || ev.place === 'fest' ? 'summer' : 'night', talk: 3, kinks: ['A', 'B', 'C', 'D'],
        title: `${ev.title} with ${E.name(id)}`, premise: `${ev.teaser.replace(/\{her\}|\{them\}/g, E.name(id))} Later, alone, it turns into more.` });
      add({ cat: 'Events', tier: 4, who: H.slice(), place: ev.place === 'street' ? 'nak' : ev.place, talk: 5, kinks: all(), title: `${ev.title} with all six`, premise: `${ev.title} with all six women, and the night after it with nothing off the list.` });
    }
    /* birthdays: hers, and his with each of them and with everyone */
    for (const id of H) {
      add({ cat: 'Birthdays', tier: 2, who: [id], place: homeOf(id), talk: 3, kinks: ['A', 'B', 'D', 'H'], title: `${E.name(id)}'s birthday`, premise: `${E.name(id)}'s birthday. Her present from Yash is a whole night of whatever she asks for.` });
      add({ cat: 'Birthdays', tier: 3, who: [id], place: homeOf(id), talk: 4, kinks: all().filter((f) => f !== 'J'), title: `Yash's birthday, ${E.name(id)}'s present`, premise: `Yash's birthday. ${E.name(id)} has wrapped herself and a list.` });
    }
    add({ cat: 'Birthdays', tier: 4, who: H.slice(), place: 'nak', talk: 5, kinks: all(), title: 'Yash\'s birthday, from all of them', premise: 'Yash\'s birthday at the house: six women, one present between them, and it is all of them.' });
    /* partner anniversaries where she chooses Yash */
    for (const id of H) { const p = E.partnerOf(id); if (!p) continue;
      add({ cat: 'Anniversaries', tier: 3, who: [id], place: 'hotel', talk: 4, kinks: ['A', 'B', 'C', 'D', 'F'], title: `${E.name(id)}'s anniversary with ${E.name(p)}`, premise: `${E.name(id)} and ${E.name(p)}'s anniversary dinner. Between courses she leaves him at the table and chooses Yash, in the hotel upstairs.` });
      add({ cat: 'Anniversaries', tier: 4, who: [id], place: homeOf(id), talk: 5, kinks: all().filter((f) => f !== 'J'), title: `${E.name(id)} spends the anniversary with Yash`, premise: `On her anniversary with ${E.name(p)}, ${E.name(id)} spends the whole night with Yash instead, and tells him it is the best one she has had.` });
      /* her partner there (he has accepted it): he watches, he joins, at three places */
      for (const [pl, t] of [[p === 'ren' ? 'ren-flat' : p === 'daichi' ? 'daichi-flat' : p === 'hiroshi' ? 'penthouse' : 'akari-home', 3], ['hotel', 4], ['lovehotel', 4]]) {
        add({ cat: 'With him there', tier: t, who: [id], men: [p], place: pl, talk: t + 1, kinks: ['A', 'B', 'D', 'F'], title: `${E.name(p)} watches, ${HI.places[pl].name}`, premise: `${E.name(p)} has accepted it and asked to watch. ${E.name(id)} sets the rules: he sits, he looks, he thanks her after.` });
        add({ cat: 'With him there', tier: 4, who: [id], men: [p], place: pl, talk: 5, kinks: all().filter((f) => f !== 'J'), title: `${E.name(p)} joins, ${HI.places[pl].name}`, premise: `${E.name(id)} wants both men tonight, on her terms, Yash in charge; the men never touch each other.` });
      }
    }
    /* every intimate story moment, replayed with everything open */
    for (const s of HI.storylets) {
      if ((s.heatCap || 0) < 3 || !s.place || !HI.places[s.place] || HI.places[s.place].noHeat) continue;
      const ws = (s.who || []).filter(E.isLover); if (!ws.length || ws.length > 6 || /\{/.test(s.title + (s.beats || []).join(' '))) continue;
      add({ cat: 'Story moments', canon: true, tier: Math.min(4, 2 + ws.length - 1), who: ws, place: s.place, mood: s.mood || 'night', talk: 4, kinks: ws.length > 1 ? all() : all().filter((f) => f !== 'J'),
        title: s.title, premise: (s.beats || []).slice(0, 2).join(' ') });
    }
    cache = out; return out;
  };
  /* the catalogue, filtered: by a woman (or nobody), a tier (or all) and a category (or all) */
  E.labFind = function (q) {
    q = q || {}; return E.labCatalog().filter((p) => (q.who == null || p.who.includes(q.who)) && (q.tier == null || p.tier === q.tier) && (!q.cat || p.cat === q.cat));
  };
  E.labCats = () => Array.from(new Set(E.labCatalog().map((p) => p.cat)));
})(HI.E);
