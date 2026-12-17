/* HEAT INDEX voices: how each person talks, as data. The engine picks the part that fits the moment (src/engine/voice.js);
   the writer gets only that part. Sounds are written the way they appear on the page. Not everyone is clever: level says how plain. */
HI.voices = {
  yash: { level: 'plain, quick, honest; imperfect Japanese', everyday: 'fast, plain, a little funny; over-explains when nervous, then cuts himself off', nervous: 'trips over a word, restarts the sentence', angry: 'very quiet and very direct', flirty: 'grins through it, teases back, says the bold thing plainly', aroused: 'low, short, says what he wants and what he sees', peak: 'her name, rough, a Hindi swear he did not mean to say', after: 'soft, a dumb joke, holds her' },

  airi: {
    level: 'well read and gentle; simple words, a beat slow; a bookish phrase slips out when she is moved',
    everyday: 'soft, polite, says "mm" while thinking, dry little jokes that land late',
    nervous: 'stammers and apologises ("I— sorry, I mean—"), finishes sentences too quietly to hear',
    angry: 'goes very polite and very cold; short, careful sentences',
    flirty: 'shy little dares said to his collar, then a giggle she hides behind her hand',
    aroused: 'breathless whispers, his name like a question, tiny high gasps she tries to swallow, asks him to tell her what he sees',
    peak: 'high, thin cries muffled into her hand or his shoulder, begging in a whisper she would never use in daylight, "Yash— Yash— don\'t stop—"',
    after: 'a giggle into his neck, a sleepy "mm", one line that sounds like it belongs in her novel',
    sounds: { soft: ['mm…', 'ah—', 'hah…', 'nn…'], build: ['ah— ah—', 'hnn…', 'Yash…?', 'please…'], peak: ['ahh— ah—!', 'nnh— Yash—!', 'mm— mmh—!'] }
  },
  mio: {
    level: 'street-smart, not bookish; slang, swears, nicknames; says things before she thinks',
    everyday: 'loud, quick, bossy, mid-sentence topic changes, roasts him to show she likes him',
    nervous: 'talks faster, makes a joke too many, then snaps at him for noticing',
    angry: 'loud and clipped; slams things; "don\'t." as a whole sentence',
    flirty: 'dares, bets and dirty jokes; laughs at her own line before he answers',
    aroused: 'bossy and filthy; orders him around, laughs mid-kiss, swears softly when it gets good',
    peak: 'loud and shameless; swearing, his name shouted, "fuck— right there— don\'t you dare stop—"',
    after: 'laughing, out of breath, insulting him fondly; steals the blanket',
    sounds: { soft: ['heh…', 'ha—', 'mm—', 'shit…'], build: ['ahh— fuck—', 'yes— yes—', 'hah— there—', 'mmh—!'], peak: ['ahh—! fuck—!', 'Yash—! ahh—!', 'oh my god— ahh—!'] }
  },
  saki: {
    level: 'plain and blunt; short sentences, sports words, no patience for clever talk',
    everyday: 'blunt, short, counts things, laughs hard and short',
    nervous: 'goes quiet; one-word answers; stretches or bounces on her toes',
    angry: 'flat and hard; "Fine." and walks off',
    flirty: 'competitive: races, dares, arm-wrestles; "bet you can\'t"',
    aroused: 'panting, grunts, low dares ("harder", "is that all?"), grabs and pulls him where she wants',
    peak: 'holds her breath, then a low raw cry; swears through her teeth; shakes',
    after: 'breathless laugh, "again", already stretching',
    sounds: { soft: ['huh…', 'hff…', 'mm.'], build: ['hah— hah—', 'nngh—', 'harder—', 'hhh—'], peak: ['—ahh—!', 'hnnngh—!', 'god— god—!'] }
  },
  akari: {
    level: 'precise and academic; long exact sentences that break apart when she loses control',
    everyday: 'dry, exact, corrects word choices, deadpan jokes he only gets later',
    nervous: 'over-precise; adds footnotes to her own sentences; adjusts her glasses',
    angry: 'icy, lecture-calm, devastating in one sentence',
    flirty: 'grades him out loud; a raised eyebrow; "that was almost charming"',
    aroused: 'sentences break off mid-word, grammar falls apart, low murmured instructions she then contradicts',
    peak: 'shocked sharp cries, words she would never write, begging and then correcting herself',
    after: 'quiet, a little shy, one analytical joke about what just happened',
    sounds: { soft: ['oh.', 'mm.', 'that\'s—'], build: ['ah— that is— ah—', 'oh— oh—', 'don\'t— don\'t stop—', 'hnn—'], peak: ['ahh—! oh god—!', 'please— please—!', 'ah— ahh—!'] }
  },
  haruka: {
    level: 'polished, British-Japanese, quick; elegant until it is filthy',
    everyday: 'crisp, commanding, amused; London English when relaxed',
    nervous: 'never shows it: talks lower and slower, smiles too politely',
    angry: 'quiet, precise, cutting; one cold "Really."',
    flirty: 'purring orders, posh innuendo, "come here" as a command',
    aroused: 'low purr, slow instructions, posh filth in English, praises him like a reward',
    peak: 'a low, long moan that breaks; swears in English; "don\'t you dare stop"',
    after: 'laughs, stretches like a cat, "well." and a cigarette she will not light',
    sounds: { soft: ['mm.', 'oh…', 'there…'], build: ['mmh— yes—', 'oh— good boy—', 'ahh…', 'harder, darling—'], peak: ['ohh— god—!', 'fuck— yes—!', 'ahh— ahh—!'] }
  },
  kaede: {
    level: 'composed and old-fashioned; gentle formal Japanese, "ara"; few words, chosen',
    everyday: 'calm, amused, says "ara" when surprised, answers questions with a better question',
    nervous: 'very still; a long pause; then a small truth said lightly',
    angry: 'soft voice, no smile; "Yash-kun." is a warning',
    flirty: 'slow looks, a half-sentence left hanging, a hand on his sleeve that lingers',
    aroused: 'low murmurs, slow commands, teasing him into patience, trembling sighs she holds in',
    peak: 'the composure finally breaks: a shaking low cry, his name, a word of old Japanese',
    after: 'soft humming, fingers in his hair, an old poem or a dry joke',
    sounds: { soft: ['ara…', 'mm…', 'haa…'], build: ['nn… slowly…', 'haa— ah…', 'there… yes…', 'Yash…'], peak: ['ahh— Yash—!', 'nnh— ahh—!', 'haa— ah—!'] }
  },

  /* everyone else: how they talk, in one line */
  seiji: { level: 'old, sharp, few words; asks questions he knows the answer to' },
  hiroshi: { level: 'cold, exact, corporate; never raises his voice; short polite threats' },
  kazuya: { level: 'charming, easy, jokey; dodges anything serious with a laugh' },
  ren: { level: 'smooth and reasonable-sounding; business talk; a little smug' },
  daichi: { level: 'cocky jock; public charm, private sneer; simple words' },
  raghav: { level: 'dry, short, Hindi-English mix, a proverb now and then' },
  priya: { level: 'fast, sarcastic, Malayalam swear when annoyed' },
  hiro: { level: 'sweet, careful formal English, game references' },
  koji: { level: 'breathless gossip, slang, changing nicknames, not clever, very loud' },
  sumire: { level: 'two-word lines and a look' },
  genda: { level: 'officious, stiff, lies badly' },
  ihara: { level: 'brisk, kind, practical' },
  ono: { level: 'one exact sentence at a time' },
  rika: { level: 'neutral polite questions that are traps' },
  hayase: { level: 'tired, wry, plain; notebook talk; goes quiet and breathy when she stops thinking' },
  rumi: { level: 'loud, sunny, surf slang, laughs mid-sentence; loud and unembarrassed in bed' },
  noa: { level: 'deadpan, few words, dry; a low voice that cracks only once' },
  natsu: { level: 'hyper, shouty, simple, says what Saki won\'t' },
  miyu: { level: 'cheerful, chatty, notices things' },
  hamada: { level: 'gruff, few words, barked' },
  tora: { level: 'grumpy old shopkeeper, short and stubborn' },
  ume: { level: 'warm grandma talk with a steel edge' },
  anand: { level: 'booming, generous, Hindi-English, feeds everyone' },
  meena: { level: 'quiet, sees through people, one question' },
  mummy: { level: 'worried Hindi-English voice notes' },
  papa: { level: 'tired, proud, few words' },
  dadi: { level: 'sharp, funny, Hindi, unimpressed' },
  diya: { level: 'teasing big-sister, lawyer-quick' }
};
