/* HEAT INDEX engine core: small shared helpers. The engine remembers and counts; the writer only writes words. */
HI.E = HI.E || {};
(function (E) {
  E.SCHEMA = 7;
  E.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  E.clone = (o) => JSON.parse(JSON.stringify(o));
  /* a stable 32-bit hash and a seeded generator: the same save and the same moment always roll the same number */
  E.hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  E.roll = (seed, salt) => { let t = (E.hash(seed + ':' + salt) + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  E.name = (id) => (HI.cast[id] ? HI.cast[id].short : id);
  /* 'Airi', 'Airi and Mio', 'Airi, Mio and Saki' */
  E.names = (ids) => ids.map(E.name).join(', ').replace(/, ([^,]*)$/, ' and $1');
  E.isLover = (id) => HI.lovers.includes(id);
  E.partnerOf = (id) => (HI.cast[id] && HI.cast[id].partner) || null;
  /* option tags: the direction a choice nudges, read by the engine (never from the words).
     heart = romance, heat = lust, standing = friendship (negative = enmity), sus = her partner's suspicion */
  E.TAGS = {
    care: { label: 'Sweet', dir: 'heart', heart: 3, standing: 1 },
    honest: { label: 'Honest', dir: 'heart', heart: 2, standing: 1 },
    warm: { label: 'Friendly', dir: 'friend', standing: 2, heart: 1 },
    joke: { label: 'Joke', dir: 'friend', standing: 2 },
    tease: { label: 'Tease', dir: 'heat', heat: 2, heart: 1 },
    bold: { label: 'Bold', dir: 'heat', heat: 3 },
    dirty: { label: 'Dirty', dir: 'heat', heat: 3 },
    heat: { label: 'Further', dir: 'heat', heat: 2 },
    risky: { label: 'Risky', dir: 'risk', heat: 3, sus: 8 },
    cover: { label: 'Careful', dir: 'risk', sus: -5 },
    cold: { label: 'Cold', dir: 'enemy', standing: -3 },
    mock: { label: 'Mock', dir: 'enemy', standing: -2, heat: 1 },
    leave: { label: 'Leave', dir: 'leave' }
  };
  E.MOODS = ['neutral', 'happy', 'laugh', 'shy', 'excited', 'think', 'hurt', 'sad', 'tease', 'tender', 'want', 'afterglow', 'upset', 'surprised', 'flustered', 'crying', 'angry'];
  /* how a line is said: the screen styles it, the writer picks it */
  E.TONES = ['whisper', 'breathless', 'stammer', 'low', 'high', 'sharp', 'shout', 'moan', 'sob', 'laugh', 'murmur', 'flat', 'purr', 'gasp'];
  E.HEAT = ['nothing physical', 'noticing, flirting, light touch', 'kissing, making out, hands and undressing', 'sex: oral, fingers, intercourse', 'everything on her list: rough, filthy, degrading if she wants it, toys, restraint, risky places'];
  E.SCENE_CAP = 10; /* most a meter can move from choices in one scene; story deeds count on top */
})(HI.E);
