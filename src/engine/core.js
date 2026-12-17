/* HEAT INDEX engine core: small shared helpers. The engine remembers and counts; the writer only writes words. */
HI.E = HI.E || {};
(function (E) {
  E.SCHEMA = 6;
  E.clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  E.clone = (o) => JSON.parse(JSON.stringify(o));
  /* a stable 32-bit hash and a seeded generator: the same save and the same moment always roll the same number */
  E.hash = (s) => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  E.roll = (seed, salt) => { let t = (E.hash(seed + ':' + salt) + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  E.name = (id) => (HI.cast[id] ? HI.cast[id].short : id);
  E.isHeroine = (id) => HI.heroines.includes(id);
  /* option tags: what a choice does, read by the engine (never from the words) */
  E.TAGS = {
    care: { label: 'Care', bond: 3 }, warm: { label: 'Warm', bond: 2 }, tease: { label: 'Tease', bond: 2 }, bold: { label: 'Bold', bond: 2 },
    honest: { label: 'Honest', bond: 2 }, heat: { label: 'Further', bond: 1 }, risky: { label: 'Risky', bond: 1 }, cover: { label: 'Careful', bond: 0 },
    leave: { label: 'Leave', bond: 0 }
  };
  E.MOODS = ['neutral', 'happy', 'laugh', 'shy', 'excited', 'think', 'hurt', 'sad', 'tease', 'tender', 'want', 'afterglow', 'upset', 'surprised', 'flustered', 'crying'];
  E.HEAT = ['nothing physical', 'noticing, flirting, light touch', 'kissing, making out, hands and undressing', 'sex: oral, fingers, intercourse', 'her kinks: rough play, restraint, toys, anything on her ladder'];
  E.SCENE_BOND_CAP = 10; /* Bond a woman can gain from choices in one scene; story deeds count on top */
})(HI.E);
