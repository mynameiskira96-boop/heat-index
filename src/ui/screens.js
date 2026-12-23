/* HEAT INDEX screens: title, the hub (What now), people, journal, menu, the Lab setup and story choices. */
(function (U) {
  const { h } = U; const E = HI.E;
  const tabs = (active) => { const un = U.app.S ? E.unread(U.app.S) : 0; return h('nav.tabs', {}, [['hub', 'Story'], ['people', 'People'], ['phone', un ? `Phone (${un})` : 'Phone'], ['journal', 'Journal'], ['menu', 'Menu']].map(([k, l]) => h('button' + (k === active ? '.on' : ''), { onclick: () => U.go(k) }, l))); };
  const pips = (n) => h('span.pips', {}, [1, 2, 3, 4].map((i) => h('i' + (i <= n ? '.on' : ''))));
  const portrait = (id, cls) => U.img(U.faceSrc(id), id, cls || 'face');

  /* one scene the player can pick */
  const offer = (r) => h('button.offer' + (r.section === 'Story' ? '.story' : r.section === 'Trouble' ? '.trouble' : r.section === 'Risqué' ? '.risque' : ''), { onclick: () => { U.app.more = false; U.play(r); } },
    h('span.faces', {}, r.who.filter((id) => HI.cast[id] && HI.cast[id].role !== 'child').slice(0, 3).map((id) => portrait(id))),
    h('span.txt', {}, h('b', {}, r.title), r.odds ? h('em.odds', {}, `${r.odds}% risk of being seen`) : null, h('small', {}, r.teaser || (HI.places[r.place] || {}).name)));

  U.screens = {
    gate() {
      return h('div.screen.title', {}, h('h1', {}, 'HEAT INDEX'), h('p.tag', {}, 'An adult romance drama. Every character is 18 or older. Explicit sexual content.'),
        h('button.primary', { onclick: () => { HI.IO.pref('adult', '1'); U.go('title'); } }, 'I am 18 or older'));
    },
    title() {
      const slots = HI.IO.list(); const last = slots.filter((s) => s.title).sort((a, b) => b.at - a.at)[0];
      return h('div.screen.title', {}, h('h1', {}, 'HEAT INDEX'), h('p.tag', {}, 'One family. Every woman in it is spoken for.'),
        last ? h('button.primary', { onclick: () => U.loadSlot(last.slot) }, 'Continue', h('small', {}, last.title)) : null,
        h('button', { onclick: () => U.go('newgame') }, 'New story'),
        h('button', { onclick: () => U.go('labsetup') }, 'Scene Lab'),
        slots.some((s) => s.title) ? h('button', { onclick: () => U.go('load') }, 'Load') : null,
        h('p.fine', {}, U.app.writer ? 'Writer ready.' : 'Offline: the stand-in writer plays the story beats. Open this page in the Claude app to play with the real writer.'));
    },
    newgame() {
      return h('div.screen.list', {}, h('h2', {}, 'Choose a slot'), HI.IO.list().map((s) => h('button.row', { onclick: () => U.startNew(s.slot) }, h('b', {}, `Slot ${s.slot}`), h('small', {}, s.title ? 'Overwrite: ' + s.title : 'Empty'))), h('button.ghost', { onclick: () => U.go('title') }, 'Back'));
    },
    load() {
      return h('div.screen.list', {}, h('h2', {}, 'Load'), HI.IO.list().filter((s) => s.title).map((s) => h('button.row', { onclick: () => U.loadSlot(s.slot) }, h('b', {}, `Slot ${s.slot}`), h('small', {}, s.title))), h('button.ghost', { onclick: () => U.go('title') }, 'Back'));
    },
    hub() {
      const S = U.app.S; if (S.scene) return U.screens.scene(); if (S.choice) return U.screens.choice();
      const rows = E.offers(S); const act = HI.ACTS[S.act] || HI.ACTS[1]; const threads = E.threads(S);
      if (rows.length === 1 && rows[0].section === 'Story' && E.storylet(rows[0].sid).auto) setTimeout(() => U.play(rows[0]), 0);
      const now = E.suggest(S, rows); const rest = rows.filter((r) => !now.includes(r)); const sections = [];
      for (const r of rest) { let s = sections.find((x) => x.name === r.section); if (!s) sections.push(s = { name: r.section, rows: [] }); s.rows.push(r); }
      const open = U.app.openSec || (U.app.openSec = {}); const fold = (label, count, on, tap) => h('button.sec' + (on ? '.on' : ''), { 'aria-expanded': String(on), onclick: tap }, h('h3', {}, label), h('span', {}, `${count} ${on ? '▾' : '▸'}`));
      return h('div.screen.hub', {},
        h('header.act', {}, h('small', {}, S.lab ? 'Scene Lab' : act.title), h('h2', {}, S.lab ? 'Everything is open' : act.question)),
        threads.length ? h('ul.threads', {}, threads.map((t) => h('li', {}, t))) : null,
        now[0] && now[0].section === 'Story' ? [h('h3', {}, 'Next in the story'), offer(now[0]), now.length > 1 ? h('h3', {}, 'Between scenes') : null, now.slice(1).map(offer)] : now.map(offer),
        rest.length ? h('button.more', { 'aria-expanded': String(!!U.app.more), onclick: () => { U.app.more = !U.app.more; U.go('hub'); } }, U.app.more ? 'Show less' : `More (${rest.length})`) : null,
        U.app.more ? sections.map((s) => h('section', {}, fold(s.name, s.rows.length, !!open[s.name], () => { open[s.name] = !open[s.name]; U.go('hub'); }), open[s.name] ? s.rows.map(offer) : null)) : null,
        tabs('hub'));
    },
    choice() {
      const S = U.app.S; const sl = E.storylet(S.choice);
      return h('div.screen.choice', {}, h('small', {}, sl.title), h('h2', {}, sl.choice.q),
        sl.choice.options.map((o, i) => (E.optionOK(S, o) ? h('button.row', { onclick: () => { const from = S.ledger.length; E.choose(S, i); U.save(); U.go('hub'); const line = E.deltaLine(S.ledger.slice(from)); if (line) U.toast(line, 4200); } }, o.label) : o.why ? h('button.row', { disabled: true }, o.label, h('small', {}, o.why)) : null)));
    },
    people() {
      const S = U.app.S; const met = HI.lovers.filter((id) => S.rel[id].met);
      const meter = (label, icon, val, stage, names, cls) => h('div.meter' + cls, {}, h('p', {}, h('b', {}, icon + ' ' + label + ': '), names[stage], ' ', pips(stage)),
        h('div.bar', {}, h('i', { style: { width: val + '%' } })), h('small', {}, stage < 4 ? `${val} · next at ${HI.METER_AT[stage + 1]}` : `${val}`));
      const others = Object.keys(S.standing).filter((id) => !E.isLover(id) && S.standing[id] !== (HI.cast[id].standing || 0));
      return h('div.screen.people', {}, h('h2', {}, 'People'),
        met.length ? null : h('p.fine', {}, 'Nobody yet.'),
        met.map((id) => { const r = S.rel[id]; const c = HI.cast[id]; const w = c.wants ? c.wants[r.want] : null; const p = E.partnerOf(id); const P = p && S.partners[p];
          return h('article.person', { style: { '--c': c.color } }, portrait(id, 'big'),
            h('div', {}, h('h3', {}, c.name, h('small', {}, ` ${c.age}`)),
              S.lab ? null : [meter('Heart', '♥', r.heart, r.heartStage, HI.HEART, '.heart'), meter('Heat', '🔥', r.heat, r.heatStage, HI.HEAT, '.heat'),
                h('p.standing', {}, `Toward you: ${E.standingName(S.standing[id])} · Nerve ${r.nerve}`),
                r.estranged ? h('p.risk', {}, 'Keeping her distance') : null,
                P ? h('p.risk', {}, `${HI.cast[p].short} ${HI.PSTATES[P.state]} · suspicion ${P.suspicion} · his face ${P.face}`) : null],
              w && (r.heartStage >= 1 || r.heatStage >= 1) ? h('p.want', {}, 'Wants: ', w.title) : null,
              c.goal ? h('p.fine', {}, 'What she wants for herself: ' + c.goal) : null,
              c.fear ? h('p.fine', {}, 'Her fear: ' + c.fear.text) : null,
              S.lab ? null : (() => { const k = E.affairs(S).filter((x) => x !== id && E.knows(S, id, x)); return k.length ? h('p.fine', {}, 'She knows about you and ' + k.map(E.name).join(', ')) : null; })())); }),
        others.length && !S.lab ? h('section.web', {}, h('h3', {}, 'Everyone else'), others.map((id) => h('p', {}, h('b', {}, E.name(id)), ' ', E.standingName(S.standing[id]), h('small', {}, ` (${S.standing[id]})`)))) : null,
        met.length > 1 ? h('section.web', {}, h('h3', {}, 'Between them'), Object.keys(S.pairs).filter((k) => k.split('|').every((id) => S.rel[id] && S.rel[id].met)).map((k) => h('p', {}, h('b', {}, k.split('|').map(E.name).join(' & ')), ' ', HI.STANCES[S.pairs[k] + 1], h('small', {}, ' ', HI.pairs[k].heart)))) : null,
        tabs('people'));
    },
    /* who comes along to a festival: one woman, or several */
    company() {
      const S = U.app.S; const row = U.app.pending; if (!row) return U.screens.hub(); const ev = E.event(row.eid); const comp = E.company(S); const pick = new Set();
      const go = (who) => { U.app.pending = null; U.play(Object.assign({}, row, { who, lead: who[0] })); };
      const box = h('div.grid'); const draw = () => box.replaceChildren(...comp.map((id) => h('button.pick' + (pick.has(id) ? '.on' : ''), { onclick: () => { if (row.pick === 'one') return go([id]); if (pick.has(id)) pick.delete(id); else if (pick.size < 3) pick.add(id); draw(); } }, portrait(id), h('small', {}, E.name(id)))));
      draw();
      return h('div.screen.lab', {}, h('small', {}, HI.SEASONS[Math.min(S.act, 5)]), h('h2', {}, ev.title), h('p.fine', {}, row.teaser), h('h3', {}, row.pick === 'one' ? 'Who do you go with?' : 'Who comes? (up to three)'), box,
        row.pick === 'one' ? null : h('button.primary', { onclick: () => (pick.size ? go([...pick]) : U.toast('Pick at least one.')) }, 'Go'), h('button.ghost', { onclick: () => { U.app.pending = null; U.go('hub'); } }, 'Not now'));
    },
    /* plan a date: her, then the place */
    date() {
      const S = U.app.S; const her = U.app.dateHer;
      if (!her) return h('div.screen.lab', {}, h('h2', {}, 'Plan a date'), h('h3', {}, 'Who do you ask?'), h('div.grid', {}, E.company(S).map((id) => h('button.pick', { onclick: () => { U.app.dateHer = id; U.go('date'); } }, portrait(id), h('small', {}, E.name(id))))), h('button.ghost', { onclick: () => U.go('hub') }, 'Back'));
      const spots = HI.dateSpots.filter((d) => E.dateOK(S, d, her)); const V = { heart: '♥', heat: '🔥', friend: '☺' };
      return h('div.screen.list', {}, h('h2', {}, `A date with ${E.name(her)}`), spots.length ? null : h('p.fine', {}, 'Nothing new to do together right now. Get closer first.'),
        spots.map((d) => h('button.row', { onclick: () => { U.app.dateHer = null; U.play({ kind: 'date', spot: d.id, who: [her], lead: her, place: d.place }); } }, h('b', {}, `${V[d.vibe]} ${d.title}`), h('small', {}, HI.places[d.place].name))),
        h('button.ghost', { onclick: () => { U.app.dateHer = null; U.go('date'); } }, 'Someone else'));
    },
    /* Yash's phone: her texts, newest first; you answer with a direction */
    phone() {
      const S = U.app.S; const list = S.inbox.map((m, i) => [m, i]).reverse();
      return h('div.screen.phone', {}, h('h2', {}, 'Phone'), list.length ? null : h('p.fine', {}, 'No messages yet.'),
        list.map(([m, i]) => h('article.msg' + (m.replied ? '.done' : ''), { style: { '--c': U.color(m.who) } }, portrait(m.who),
          h('div', {}, h('p', {}, m.text.replace(/^[^:]+:\s*/, '')), m.replied ? h('small', {}, 'You replied: ' + (E.REPLIES.find((r) => r[0] === m.replied) || [0, ''])[1]) :
            h('div.replies', {}, E.REPLIES.map(([tag, label]) => h('button', { onclick: () => { const evs = E.reply(S, i, tag); U.save(); U.go('phone'); const line = E.deltaLine(evs); if (line) U.toast(line); } }, label)))))),
        tabs('phone'));
    },
    journal() {
      const S = U.app.S; const facts = S.facts.slice().reverse();
      return h('div.screen.journal', {}, h('h2', {}, 'Journal'), h('p.fine', {}, HI.ACTS[S.act].title),
        E.threads(S).length ? h('ul.threads', {}, E.threads(S).map((t) => h('li', {}, t))) : null,
        S.promises.some((v) => v.open) ? h('section', {}, h('h3', {}, 'Promises he has not kept yet'), h('ul.threads', {}, S.promises.filter((v) => v.open).map((v) => h('li', {}, h('b', { style: { color: U.color(v.who) } }, E.name(v.who)), ' ', v.text)))) : null,
        facts.map((f) => h('p.fact', {}, h('b', { style: { color: U.color(f.who) } }, E.name(f.who)), ' ', f.text.startsWith(E.name(f.who) + ' ') ? f.text.slice(E.name(f.who).length + 1) : f.text)), tabs('journal'));
    },
    menu() {
      const tier = U.app.tier;
      return h('div.screen.menu', {}, h('h2', {}, 'Menu'),
        h('h3', {}, 'Writer'), h('div.seg', {}, [['quick', 'Light'], ['standard', 'Standard'], ['best', 'Best']].map(([k, l]) => h('button' + (tier === k ? '.on' : ''), { onclick: () => { U.app.tier = k; HI.IO.pref('tier', k); U.go('menu'); } }, l))),
        h('p.fine', {}, 'Light uses the least of your Claude usage; Best writes richest.'),
        U.app.slot !== 'lab' ? h('button', { onclick: () => { U.save(); U.toast('Saved'); } }, `Save (slot ${U.app.slot})`) : null,
        h('button', { onclick: () => U.go('export') }, 'Export or import a save'),
        h('button', { onclick: () => U.go('title') }, 'Title screen'),
        h('p.fine', {}, `Heat Index ${HI.VERSION}${HI.IO.cloudOK() ? ' · cloud saves on' : ''}`), tabs('menu'));
    },
    export() {
      const ta = h('textarea', { rows: 8 }, JSON.stringify({ v: E.SCHEMA, ledger: U.app.S.ledger, pages: U.app.pages.slice(-100) }));
      return h('div.screen.menu', {}, h('h2', {}, 'Export / import'), h('p.fine', {}, 'Copy this text to keep a backup. Paste one here and press Import to load it into this slot.'), ta,
        h('button', { onclick: () => { try { const o = JSON.parse(ta.value); U.app.S = E.rebuild(o.ledger); U.app.pages = o.pages || []; U.save(); U.go('hub'); } catch (e) { U.toast('That save could not be read.'); } } }, 'Import'),
        h('button.ghost', { onclick: () => U.go('menu') }, 'Back'));
    },
    labsetup() {
      const pick = new Set(); let place = 'res-304', mood = 'night', talk = 3; const fams = new Set(Object.keys(HI.KINKS));
      const prem = h('textarea', { rows: 3, placeholder: 'Optional: the situation, in a sentence or two.' });
      const box = h('div.grid'); const draw = () => box.replaceChildren(...HI.lovers.map((id) => h('button.pick' + (pick.has(id) ? '.on' : ''), { onclick: () => { if (pick.has(id)) pick.delete(id); else if (pick.size < 6) pick.add(id); draw(); drawMen(); } }, portrait(id), h('small', {}, E.name(id)))));
      draw();
      const sel = h('select', { onchange: (e) => { place = e.target.value; } }, Object.keys(HI.places).filter((k) => !HI.places[k].noHeat).map((k) => h('option', { value: k }, HI.places[k].name)));
      const ms = h('select', { onchange: (e) => { mood = e.target.value; } }, ['night', 'day', 'summer'].map((m) => h('option', { value: m }, m)));
      const ts = h('select', { onchange: (e) => { talk = +e.target.value; } }, HI.TALK.map((t, i) => (t ? h('option', i === talk ? { value: i, selected: true } : { value: i }, `${i}: ${t.split(':')[0]}`) : null)));
      const chips = h('div.kinks'); const drawChips = () => chips.replaceChildren(...Object.keys(HI.KINK_FAMILIES).map((f) => h('button' + (fams.has(f) ? '.on' : ''), { onclick: () => { if (fams.has(f)) fams.delete(f); else fams.add(f); drawChips(); } }, HI.KINK_FAMILIES[f])));
      drawChips();
      const men = new Set(); const menBox = h('div.kinks');
      const drawMen = () => { for (const m of [...men]) if (!pick.has(HI.lovers.find((id) => E.partnerOf(id) === m))) men.delete(m);
        menBox.replaceChildren(...[...pick].map((id) => E.partnerOf(id)).filter(Boolean).map((m) => h('button' + (men.has(m) ? '.on' : ''), { onclick: () => { if (men.has(m)) men.delete(m); else men.add(m); drawMen(); } }, `${E.name(m)} joins`))); };
      drawMen();
      const cast = new Set(); const castBox = h('div.kinks');
      const drawCast = () => castBox.replaceChildren(...Object.keys(HI.cast).filter((id) => HI.cast[id].role === 'ally').map((id) => h('button' + (cast.has(id) ? '.on' : ''), { onclick: () => { if (cast.has(id)) cast.delete(id); else if (cast.size < 3) cast.add(id); drawCast(); } }, E.name(id))));
      drawCast();
      const setup = () => ({ who: [...pick], men: [...men], cast: [...cast], place, mood, premise: prem.value.trim(), talk, kinks: [...fams] });
      const mine = U.labList('labPresets'); const cov = E.labCoverage(U.labList('labTried'));
      const keep = () => { if (!pick.size) return U.toast('Pick at least one.'); const p = setup(); HI.IO.pref('labPresets', JSON.stringify([p].concat(mine.filter((x) => E.labKey(x) !== E.labKey(p) || x.premise !== p.premise)).slice(0, 12))); U.toast('Saved as a preset'); U.go('labsetup'); };
      const go = (p) => U.startLab({ who: p.who, men: p.men || [], cast: p.cast || [], place: p.place, mood: p.mood, premise: p.premise || '', talk: p.talk || 3, kinks: p.kinks || Object.keys(HI.KINKS) });
      /* the catalogue: filter by people (every one chosen is in it), kind and heat; thirty at a time */
      const F = U.app.labFilter || (U.app.labFilter = { people: [], cat: '', tier: null, n: 30 });
      const found = E.labFind(F); const redraw = () => U.go('labsetup');
      const fsel = (opts, val, set) => h('select', { onchange: (e) => { set(e.target.value); F.n = 30; redraw(); } }, opts.map(([v, l]) => h('option', String(v) === String(val) ? { value: v, selected: true } : { value: v }, l)));
      const people = h('div.kinks.people', {}, E.labPeople().map((id) => h('button' + (F.people.includes(id) ? '.on' : ''), { onclick: () => { F.people = F.people.includes(id) ? F.people.filter((x) => x !== id) : F.people.concat(id); F.n = 30; redraw(); } }, E.name(id))),
        F.people.length ? h('button.ghost', { onclick: () => { F.people = []; F.n = 30; redraw(); } }, 'Clear') : null);
      const filters = h('div.filters', {},
        fsel([['', 'Every kind']].concat(E.labCats().map((c) => [c, c])), F.cat, (v) => { F.cat = v; }),
        fsel([['', 'Every heat']].concat(HI.LAB_TIERS.map((t, i) => [i, t])), F.tier == null ? '' : F.tier, (v) => { F.tier = v === '' ? null : +v; }));
      const line = (label, text) => (text ? h('small.fine', {}, h('b', {}, label + ' '), text) : null);
      const rows = found.slice(0, F.n).map((p) => h('button.row.preset', { onclick: () => go(p) }, h('b', {}, p.title),
        h('small', {}, `${HI.LAB_TIERS[p.tier]} · ${p.canon ? 'from the story' : p.cat} · ${p.who.concat(p.men).map(E.name).join(', ')}${p.cast.length ? ' · at the start: ' + p.cast.map(E.name).join(', ') : ''}`),
        line(p.canon ? 'The scene:' : 'What led here:', p.led), line('Why them:', p.why), line(p.canon ? 'It opens:' : 'Why here:', p.here), line('Tonight:', p.do)));
      return h('div.screen.lab', {}, h('h2', {}, 'Scene Lab'), h('p.fine', {}, 'A sandbox outside the story. Everything is open; nothing here touches your story.'),
        h('h3', {}, `Ready-made: ${E.labCatalog().length}, mild to hyper`), h('p.fine', {}, 'Pick people to see the scenes they are all in:'), people, filters, h('p.fine', {}, `${found.length} match`), ...rows,
        found.length > F.n ? h('button.ghost', { onclick: () => { F.n += 30; redraw(); } }, 'Show 30 more') : null,
        mine.length ? h('section', {}, h('h3', {}, 'Your presets'), mine.map((p) => h('button.row', { onclick: () => go(p) }, E.labName(p)))) : null,
        h('h3', {}, 'Build your own (up to six)'), box, h('label', {}, 'Place', sel), h('label', {}, 'Mood', ms), h('label', {}, 'Dirty talk', ts), h('p.fine', {}, 'On the list tonight:'), chips, h('p.fine', {}, 'Her partner, if she wants him there (he has accepted it; men never touch each other):'), menBox, h('p.fine', {}, 'Also there at the start (gone before anything happens), up to three:'), castBox, prem,
        h('button.primary', { onclick: () => { if (!pick.size) return U.toast('Pick at least one.'); go(setup()); } }, 'Begin'), h('button', { onclick: keep }, 'Save as a preset'),
        h('p.fine', {}, cov), h('button.ghost', { onclick: () => U.go('title') }, 'Back'));
    }
  };
})(HI.UI);
