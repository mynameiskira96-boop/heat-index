/* HEAT INDEX style lint: words and shapes that make a turn sound machine-written or summarised. Not safety (that is lexicon.js):
   a hit only earns the turn one redraft with a plain note (src/engine/style.js). Add a phrase here to watch it; no code change. */
HI.STYLE = {
  /* phrases that read as AI prose */
  tells: ['something shifts', 'something shifted', 'a breath she didn\'t know', 'a breath he didn\'t know', 'breath she didn\'t realize', 'the air thick with', 'the air is thick', 'her eyes darken', 'his eyes darken', 'eyes darkening', 'ministrations', 'a testament to', 'the ghost of a smile', 'mischievous glint', 'time seems to stop', 'time seemed to stop', 'electricity between them', 'a jolt of electricity', 'sends shivers down', 'a shiver runs down', 'the weight of his words', 'the weight of her words', 'hangs in the air', 'hung in the air', 'unspoken promise', 'a dance as old as', 'barely above a whisper', 'something unreadable', 'an unreadable expression'],
  /* stock answers to being looked at */
  stock: ['eyes up here', 'like what you see', 'take a picture', 'enjoying the view', 'see something you like'],
  /* coy words for bodies: say it plainly */
  coy: ['womanhood', 'manhood', 'her core', 'his member', 'her member', 'her center', 'her centre', 'nether', 'down there', 'lady parts', 'her sex ', 'love tunnel', 'folds of her'],
  /* a line that mattered, summed up instead of said */
  reported: /\b(tells (him|her) (that|what|how|where|about)|says (that|something)|swears under (his|her) breath|talks dirty|moans (his|her) name|whispers (something|sweet nothings)|murmurs (something|words)|says (his|her) name)\b/i,
  /* marks that turn into a tic when one person uses them on most lines */
  marks: /[~♡♥♪★☆]/
};
