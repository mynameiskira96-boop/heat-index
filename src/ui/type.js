/* HEAT INDEX type: the one place that turns a story line into text on screen. The scene and the log both draw lines here,
   so a line looks the same wherever it shows. A line is { k, who, mood, tone, text } from the parser:
   n narration · s speech · a action · t Yash's thought · x a phone text · f a sound effect · p the player's pick · h a scene marker.
   Inside speech: *gesture*, _stress_, CAPS, ~, ♡, ♪ and emoji each get their own look. */
(function (U) {
  const { h } = U; const E = HI.E;
  const MOOD = { happy: '😊', laugh: '😆', shy: '😳', excited: '🤩', think: '🤔', hurt: '😣', sad: '😔', tease: '😏', tender: '🥹', want: '🥵', afterglow: '🥰', upset: '😟', surprised: '😮', flustered: '😳', crying: '😢', angry: '😠' };
  const TONE = { whisper: 'whispers', breathless: 'breathless', stammer: 'stammering', low: 'low', high: 'high', sharp: 'sharp', shout: 'shouts', moan: 'moaning', sob: 'sobbing', laugh: 'laughing', murmur: 'murmurs', flat: 'flat', purr: 'purrs', gasp: 'gasps' };

  /* inline marks → spans. Order matters: gestures and stress first, then shouted words, then the small symbols. */
  const INLINE = /\*([^*\n]+)\*|_([^_\n]+)_|(\b[A-Z][A-Z'’]+(?:[\s-]+[A-Z][A-Z'’]+)*[!?]*)|([♡♥❤]\uFE0F?)|(~+)|([♪♫]+)|([★☆✦])/g;
  U.rich = function (text) {
    const s = String(text || ''); const out = []; let at = 0, m;
    INLINE.lastIndex = 0;
    while ((m = INLINE.exec(s))) {
      if (m.index > at) out.push(s.slice(at, m.index));
      if (m[1]) out.push(h('span.gest', {}, m[1].trim()));
      else if (m[2]) out.push(h('em.stress', {}, m[2]));
      else if (m[3]) out.push(m[3].replace(/[^A-Z]/g, '').length >= 2 ? h('span.caps', {}, m[3]) : m[3]);
      else if (m[4]) out.push(h('span.heart', {}, '♡'));
      else if (m[5]) out.push(h('span.tilde', {}, m[5]));
      else if (m[6]) out.push(h('span.note', {}, m[6]));
      else if (m[7]) out.push(h('span.star', {}, m[7]));
      at = INLINE.lastIndex;
    }
    if (at < s.length) out.push(s.slice(at));
    return out;
  };

  const tag = (id) => h('span.who', { style: { '--c': U.color(id) } }, E.name(id));
  /* her expression for this line: the face that matches the mood, or her drawn initial */
  const face = (id, mood) => { const src = U.faceSrc(id, mood); return src ? U.img(src, id, 'mini') : h('span.mini.drawn', { style: { '--c': U.color(id) } }, (HI.cast[id] || { short: '?' }).short[0]); };

  /* one line → one block. opts.log draws the compact version for the log. */
  U.line = function (p, opts) {
    if (!p) return null; const log = !!(opts && opts.log); const sz = log ? '.compact' : '';
    switch (p.k) {
      case 'h': return h('div.ln.mark' + sz, {}, h('span', {}, p.text));
      case 'n': return h('div.ln.narr' + sz, {}, h('p', {}, p.text));
      case 'f': return h('div.ln.sfx' + sz, {}, h('p', {}, p.text));
      case 't': return h('div.ln.think' + sz, {}, h('div.head', {}, face('yash', p.mood || 'think'), h('span.who.me', {}, 'Yash thinks'), h('span.emo', {}, '💭')), h('p', {}, p.text));
      case 'p': return h('div.ln.you' + sz, {}, h('div.head', {}, face('yash', 'neutral'), h('span.who.me', {}, 'You')), h('p', {}, p.text));
      case 'a': return h('div.ln.action' + sz, { style: { '--c': U.color(p.who) } }, h('div.head', {}, face(p.who, p.mood), tag(p.who), MOOD[p.mood] ? h('span.emo', {}, MOOD[p.mood]) : null), h('p', {}, p.text));
      case 'x': return h('div.ln.sms' + sz, { style: { '--c': U.color(p.who) } }, h('div.head', {}, face(p.who, p.mood), h('span.who', {}, E.name(p.who)), h('span.emo', {}, '📱')), h('p.bubble', {}, U.rich(p.text)));
      default: {
        const mood = MOOD[p.mood] ? h('span.emo', {}, MOOD[p.mood]) : null; const tone = TONE[p.tone] ? h('span.tone', {}, TONE[p.tone]) : null;
        return h('div.ln.speech' + (p.tone ? '.tone-' + p.tone : '') + (p.mood ? '.mood-' + p.mood : '') + sz, { style: { '--c': U.color(p.who) } },
          h('div.head', {}, face(p.who, p.mood), tag(p.who), mood, tone), h('p', {}, U.rich(p.text)));
      }
    }
  };
})(HI.UI);
