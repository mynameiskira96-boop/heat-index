/* HEAT INDEX heat palette: what makes each intimate scene differ from the last. The engine picks the slice for this woman at
   this moment (src/engine/heat.js); the writer gets only that slice, never the whole palette. A palette, never a checklist. */

/* her feel for this night, picked per heat scene, never the same as her last one */
HI.APPETITES = {
  playful: 'playful: laughing, wrestling for the upper hand, jokes mid-kiss',
  tender: 'tender: slow, close, eyes open, saying the true things',
  hungry: 'hungry: she has wanted this all day and does not wait',
  dare: 'a dare: she bets him he cannot make her lose control, or that she can make him',
  slowtease: 'a slow tease: she makes him wait and enjoys every minute of it',
  reunion: 'a reunion: it has been too long, and it shows',
  quietrisky: 'quiet and risky: someone could hear, so every sound is a fight to hold in',
  worship: 'worship: one of them takes all the time in the world over the other\'s body',
  shameless: 'shameless: loud, filthy, saying everything out loud',
  bossy: 'bossy: she gives the orders tonight',
  lazy: 'lazy: warm, sleepy, unhurried, half-dressed',
  celebration: 'a celebration: something went right today and this is how they mark it'
};
/* how filthy the talk is; each woman starts low and climbs one step per night together, up to her own ceiling */
HI.TALK = [null,
  'teasing: pet names, banter, mock insults',
  'crude: plain dirty words and light orders',
  'harsh: steady filthy talk, saying what she wants and what she wants him to do',
  'relentless: filth with every move, and she wants him to say it back',
  'total: nothing held back'];
/* the voice ladder: sound climbs, it never starts at the top */
HI.LADDER = [null, 'breath (hah, a shaky exhale)', 'held in (mm, nn, a bitten lip)', 'escaping (ah, oh, a gasp)', 'needy (a whimper, pleeease)',
  'open (moaning on every stroke, "oh god")', 'loud (a cry, his name out loud)', 'shameless (begging, laughing and moaning at once)',
  'breaking (words falling apart, looping)', 'animal (a growl, a hiss)', 'gone (a scream, or total silence and shaking)'];
/* sound effects by what is happening: western, Japanese-style (in italics, with a gloss the first time) and narrated; at most one per run of rhythm */
HI.SFX = {
  heart: 'thump-thump · *doki doki* (pounding heart) · her pulse loud in the quiet',
  kiss: 'mwah · *chu* · a wet click as their mouths part',
  room: 'a floorboard outside the door · *gishi* (a creak) · the shower running next door',
  touch: 'a hitched breath · *zoku* (a shiver) · fabric sliding over skin',
  wet: 'shlick · *kuchu* (a wet sound) · how wet she is, loud in the quiet',
  bed: 'the bed knocking the wall · *gishi gishi* · springs complaining',
  skin: 'slap, slap · *pan pan* · skin on skin, faster'
};
/* how she answers when she catches him looking; the engine rotates these so a look never lands the same way twice */
HI.LOOK_ANSWERS = ['pointedly ignores it, and both of them know it', 'gets flustered and fixes something that does not need fixing', 'teases him about it out loud',
  'names plainly what he was looking at', 'lets him look, and takes her time', 'looks him over right back, out loud', 'gives him a reason to look again', 'answers with a touch'];
