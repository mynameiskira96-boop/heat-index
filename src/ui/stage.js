/* HEAT INDEX stage: which picture to show. Backgrounds by place and mood; each woman's pose by mood, her outfit as the engine decides (E.outfit).
   Pictures come from the existing art (src/data/art-index.js, loaded by src/platform/pics.js); anyone without art gets a drawn card. */
(function (U) {
  const DIR = 'art/';
  const POSE = { neutral: 1, happy: 2, laugh: 3, shy: 4, excited: 5, think: 6, hurt: 7, sad: 8, tease: 9, tender: 10, want: 11, afterglow: 13, upset: 14, surprised: 5, flustered: 4, crying: 8, angry: 14 };
  const NEAR = { laugh: 'happy', excited: 'happy', think: 'neutral', hurt: 'sad', sad: 'upset', want: 'tender', afterglow: 'tender', surprised: 'excited', flustered: 'shy', crying: 'sad', angry: 'upset', tease: 'happy', tender: 'happy', shy: 'neutral', upset: 'neutral' };
  const CLOSE = { neutral: 1, happy: 2, laugh: 3, shy: 4, excited: 5, think: 6, hurt: 7, sad: 8, tease: 9, tender: 10, want: 11, surprised: 12, afterglow: 13, upset: 14, flustered: 15, crying: 16, angry: 14 };
  U.bgSrc = function (placeId, mood) {
    const p = HI.places[placeId]; if (!p) return null; const v = (GAME.bgs || {})[p.bg]; if (!v) return null;
    const pick = p.variant && v.includes(p.variant) ? p.variant : mood === 'night' && v.includes('night') ? 'night' : mood === 'summer' && v.includes('summer') ? 'summer' : '';
    return `${DIR}bg-${p.bg}${pick ? '-' + pick : ''}.webp`;
  };
  /* the engine says what she wears (E.outfit); the picture follows when that outfit has art, else her everyday set */
  function outfit(id, key) {
    const A = GAME.sprites[key]; const has = (o) => ((A.outfits || {})[o] || []).length; const want = U.app.S ? HI.E.outfit(U.app.S, id) : 'o1';
    return has(want) ? want : has('o1') ? 'o1' : Object.keys(A.outfits || {}).find(has);
  }
  U.spriteSrc = function (id, mood) {
    const c = HI.cast[id]; const key = (c && c.sprite) || id; const A = (GAME.sprites || {})[key]; if (!A) return null;
    const fit = outfit(id, key); const poses = fit ? A.outfits[fit] : null;
    if (poses && poses.length) { let m = mood || 'neutral'; for (let k = 0; k < 4 && m; k++) { if (poses.includes(POSE[m])) return `${DIR}${key}-${fit}-p${POSE[m]}.webp`; m = NEAR[m]; } return `${DIR}${key}-${fit}-p${poses[0]}.webp`; }
    const n = CLOSE[mood] || 1; const k = (A.close || []).includes(n) ? n : (A.close || [])[0]; return k ? `${DIR}${key}-e${k}.webp` : null;
  };
  /* her face for this mood (the close-up crops), for the speaker chip and the hub; falls back along NEAR, then to her first face */
  U.faceSrc = function (id, mood) {
    const c = HI.cast[id]; const key = (c && c.sprite) || id; const A = (GAME.sprites || {})[key]; if (!A) return null;
    const pickOf = (list, kind) => { if (!(list || []).length) return null; let m = mood || 'neutral'; for (let k = 0; k < 4 && m; k++) { if (list.includes(CLOSE[m])) return `${DIR}${key}-${kind}${CLOSE[m]}.webp`; m = NEAR[m]; } return `${DIR}${key}-${kind}${list.includes(1) ? 1 : list[0]}.webp`; };
    return pickOf(A.face, 'f') || pickOf(A.close, 'e');
  };
  /* her intimate picture while a scene is at full heat with her alone: it holds for two turns, then moves on, seeded by the scene */
  U.cgSrc = function (S) {
    const sc = S && S.scene; if (!sc || (sc.heatNow || 0) < 3 || sc.stopped) return null;
    const ws = sc.who.filter(HI.E.isLover); if (ws.length !== 1) return null;
    const c = HI.cast[ws[0]]; const list = (GAME.ics || {})[(c && c.sprite) || ws[0]]; if (!list || !list.length) return null;
    return `${DIR}${(c && c.sprite) || ws[0]}-ic${list[(S.n * 7 + Math.floor(sc.turn / 2)) % list.length]}.webp`;
  };
  /* the stage keeps one layer per slot across redraws: the same picture stays put, a new one fades in over the old */
  const layers = {};
  U.layer = function (slot, src, fbId, cls) {
    const L = layers[slot] || (layers[slot] = { el: U.h('div.layer.' + slot), key: null }); const k = (src || '') + '|' + (fbId || '');
    if (L.key !== k) {
      const old = [...L.el.children]; L.key = k;
      if (src || fbId) { const im = U.img(src, fbId, cls); if (old.length) im.classList.add('in'); L.el.append(im); }
      for (const o of old) { o.classList.add('out'); setTimeout(() => o.remove(), 420); }
    }
    return L.el;
  };
  /* a drawn card for anyone without art yet: their initial on their colour */
  U.drawn = function (id) {
    const c = HI.cast[id] || { short: '?', color: '#888' }; const col = c.color;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".55"/><stop offset="1" stop-color="#120d12" stop-opacity=".9"/></linearGradient></defs><rect width="200" height="300" rx="18" fill="url(#g)"/><circle cx="100" cy="110" r="52" fill="#ffffff" fill-opacity=".12"/><text x="100" y="128" font-family="ui-rounded,SF Pro Rounded,Nunito,system-ui,sans-serif" font-weight="800" font-size="60" text-anchor="middle" fill="#fff">${c.short[0]}</text><text x="100" y="240" font-family="ui-rounded,SF Pro Rounded,Nunito,system-ui,sans-serif" font-weight="700" font-size="22" text-anchor="middle" fill="#fff" fill-opacity=".85">${c.short}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  };
  U.img = function (src, fallbackId, cls) {
    const im = U.h('img' + (cls ? '.' + cls : ''), { alt: '' }); const fb = fallbackId ? U.drawn(fallbackId) : null;
    if (src && typeof PIC !== 'undefined' && PIC.owns(src)) PIC.set(im, src, 0, [], fb, () => { if (fb) im.src = fb; }); else if (fb) im.src = fb;
    return im;
  };
})(HI.UI);
