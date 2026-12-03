/* HEAT INDEX — GAME data (story layer). Engine never names characters or places.
   Compiled from canon v1.1 (00–07, 10–22, 30–33). 33-SPINE text never appears here: only gated terms, clue routes, clock. */
const GAME = (() => {
const G = { id: 'heat-index' };

/* ---------- calendar (CA-01..05, EN-02) ---------- */
G.cal = {
  turnMin: 10,
  planStay: 150, /* r3.1.1 (lean audit B14, owner 2026-12-02): minutes a timed plan holds her (an accepted invite, a meet-up agreed by text); planSpan reads it */
  start: [2026, 3, 1],           // Day 1 = Wed 1 Apr 2026 (UTC month index)
  slots: { M: [360, 720], A: [720, 1020], E: [1020, 1260], N: [1260, 1800] },
  slotOrder: ['M', 'A', 'E', 'N'],
  maxPlayedSlots: 4,
  bridgeMin: 90,                 // r3.2.2: a scene ending with this many minutes left in its slot opens the hub now (no silent jump)
  classFrom: 6,                  // weekday class blocks from Mon 6 Apr
  holidays: { 29: 'Showa Day', 34: 'Greenery Day', 35: "Children's Day", 36: 'Substitute holiday (end of Golden Week)', 111: 'Marine Day' },
  arcs: [{ id: 'A', name: 'Fine Print', from: 1, to: 30, tier: 2, pace: 'day' }, { id: 'B', name: 'Closing Time', from: 31, to: 85, tier: 3, pace: 'week' }],
  playableTo: 85,               // r3.0.0: Volume 1 runs to Wed 24 Jun (the fire, the morning after, the epilogue)
  weatherFixed: { 2: 'rain', 74: 'storm', 84: 'clear', 85: 'cloud' }, /* r3.0.0: story weather is a calendar fact (the storm of B-11; a clear night for the fire) */
  home: 'PL-RES-304',             // where Yash wakes (r2.0.1)
  sleepOver: ['PL-TAM-FLAT', 'PL-AIRI-1K', 'PL-SAKI-STUDIO', 'PL-NAK', 'PL-NAK-ATTIC', 'PL-NAK-ANNEX', 'PL-MARU', 'PL-HOTEL'],
  rainFrom: 75,
  rainTo: 110,                   // r3.0.1: the rainy season ends ~Sun 19 Jul
  roamTo: 122,                   // r3.0.1: free roam after the Volume 1 epilogue runs to Fri 31 Jul (owner 2026-12-02)
  summerBreak: { from: 116, who: ['yash', 'airi', 'saki', 'akari', 'hiro', 'natsu', 'miyu', 'minh'] }, // r3.0.1: from Sat 25 Jul no classes for these (their weekdays run like holidays); Yash's class blocks and the study week stop too                  // rainy season from ~Sun 14 Jun (file 21, LAW over 32 B-10)
  weather: { 4: 'April: sakura fading, cool mornings, 10–20 °C, passing showers', 5: 'May: warm and bright; Golden Week crowds, then a green, ordinary month', 6: 'June: humid and grey; first showers early in the month, the rainy season proper from mid-June', 7: 'July: the rainy season lingers to mid-month, then hot, bright and humid; cicadas, evening thunder, festivals' },
  income: 25000, familyDow: 0 /* r2.9: the family's call day (Sunday), read by the calendar */
};
G.ceilings = { A: { T: 3, D: 4, tier: 2, bond: 3 }, B: { T: 4, D: 5, tier: 3, bond: 4 }, C: { T: 4, D: 5, tier: 3, bond: 4 }, D: { T: 5, D: 5, tier: 4, bond: 5 }, E: { T: 5, D: 5, tier: 4, bond: 5 }, F: { T: 5, D: 5, tier: 5, bond: 5 } };

/* ---------- families (02 §5.1 verbatim floors) ---------- */
G.fam = {
  kiss:  { word: 'kiss', name: 'kissing (mouth, neck, jaw) and touch over clothes', floor: { D: 2, T: 1 }, xmax: 2, door: 'build', reg: 1 },
  A:     { word: 'undress', name: 'core, foreplay, undressing, touch under clothes', floor: { D: 2, T: 1 }, xmax: 3, door: 'build', reg: 1 },
  B:     { word: 'oral', name: 'oral', floor: { T: 2, D: 3 }, xmax: 2, door: 'build', reg: 2 },
  C:     { word: 'hands', name: 'hands, fingering, handjobs, non-penetrative', floor: { T: 2, D: 3 }, xmax: 2, door: 'build', reg: 2 },
  Ctoy:  { word: 'toys', name: 'toys', floor: { T: 3, D: 3 }, xmax: 5, door: 'talk', reg: 2 },
  D:     { word: 'sex', name: 'vaginal sex', floor: { T: 3, D: 3 }, xmax: 2, door: 'build', prot: true, reg: 2 },
  E:     { word: 'anal', name: 'anal', floor: { T: 4, D: 3 }, xmax: 2, door: 'signal', neverFirstMenu: true, reg: 3 },
  F:     { word: 'rough', name: 'rough / power', floor: { T: 3 }, xmax: 5, door: 'signal', tierPlus: 1, reg: 3 },
  G1:    { word: 'mess', name: 'cum on skin, sweat, spit', floor: { T: 3, D: 3 }, xmax: 5, door: 'build', reg: 2 },
  G2:    { word: 'filth', name: 'deeper mess (watersports, cum rituals, scent, body hair)', floor: { T: 4 }, tierMin: 3, xmax: 5, door: 'signal', reg: 4 },
  H:     { word: 'worship', name: 'worship, fetish (her desire notes)', floor: { D: 3 }, xmax: 5, door: 'signal', reg: 2 },
  I1:    { word: 'ties', name: 'light ties (scarf), blindfold', floor: { T: 3 }, xmax: 5, door: 'talk', reg: 2 },
  I2:    { word: 'bondage', name: 'bondage, gags, edging, denial, control', floor: { T: 4 }, xmax: 5, door: 'talk', stopWord: true, reg: 3 },
  frame: { word: 'frame', name: 'a chosen frame (title play, her frame)', floor: { T: 3, D: 3 }, xmax: 5, door: 'talk', reg: 2 },
  J:     { word: 'group', name: 'group', group: true, floor: { T: 3, D: 3 }, xmax: 2, door: 'signal', reg: 3 }
};
G.cards = ['Comic', 'Tender', 'Hungry', 'Dare', 'Quiet-risk', 'Reunion', 'Exploratory', 'Rough', 'Lazy', 'Ritual', 'Competition', 'Aftercare'];
G.cardSoft = ['Lazy', 'Tender', 'Comic', 'Aftercare'];
/* r2.2.9 "Close": intimate cutaways IC1–IC18 (the beats of the asset keys). Every one shows her in her After Dark set, so each needs the
   After Dark gates (engine o5Gate). cls = which turn may show it: kiss (a kiss inside an intimate scene), open (undressing, first touch),
   heat (an act of register 2 or more), peak (the turn she peaks), after (once she has peaked this scene). moods = her writer moods that suit
   it best; bed = only where there is a bed (G.icBed); undress = only on a turn that shows undressing (family A). */
G.icBeats = { 1: { b: 'dare', cls: 'open', moods: ['tease', 'want'] }, 2: { b: 'anticipation', cls: 'open', moods: ['want', 'shy', 'flustered'] }, 3: { b: 'pleasure', cls: 'heat', moods: ['tender', 'want'] },
  4: { b: 'kiss', cls: 'kiss', moods: ['want', 'tender'] }, 5: { b: 'pleading', cls: 'heat', moods: ['flustered', 'want'] }, 6: { b: 'peak', cls: 'peak' }, 7: { b: 'laugh-after', cls: 'after', moods: ['laugh', 'happy'] },
  8: { b: 'pout', cls: 'kiss', moods: ['tease', 'happy'] }, 9: { b: 'trail', cls: 'open', moods: ['tease', 'want'] }, 10: { b: 'strap', cls: 'open', moods: ['tease', 'shy'] }, 11: { b: 'sheets', cls: 'heat', bed: true, moods: ['happy', 'want'] },
  12: { b: 'thumb', cls: 'kiss', moods: ['tease', 'want'] }, 13: { b: 'breathless', cls: 'heat', moods: ['flustered', 'want'] }, 14: { b: 'whisper', cls: 'kiss', moods: ['tease', 'want'] }, 15: { b: 'pillow', cls: 'heat', bed: true, moods: ['flustered', 'shy'] },
  16: { b: 'wrecked', cls: 'after', moods: ['afterglow', 'happy', 'tease'] }, 17: { b: 'reveal', cls: 'open', undress: true, moods: ['tease', 'want'] }, 18: { b: 'arch', cls: 'peak' } };
G.icBed = ['PL-RES-304', 'PL-TAM-FLAT', 'PL-AIRI-1K', 'PL-SAKI-STUDIO', 'PL-NAK', 'PL-NAK-ANNEX', 'PL-MARU', 'PL-HOTEL'];
G.voiceWords = /\b(moan\w*|gasp\w*|whimper\w*|pant(s|ed|ing)?|cr(y|ies|ied) out|groan\w*|breath\w*|sigh\w*|laugh\w*|giggl\w*|kiss\w*|mewl\w*|hum(s|med|ming)? against)/i; /* r2.3.14: a narration page sounds only when it names a sound */
G.voiceOral = /\b(she|her)\b[^.!?]{0,60}\b(mouth|lips|tongue)\b[^.!?]{0,40}\b(cock|shaft|length|him|you)\b|\b(she|her)\b[^.!?]{0,30}\b(sucks?|sucking|licks?|licking)\b[^.!?]{0,20}\b(your|his) (cock|shaft|length)|\bblow ?job/i; /* her mouth on him: the wet sounds, not her moans */
G.icPeak = /\b(climax\w*|orgasm\w*|(comes?|came|coming) (apart|undone|hard)|(falls?|fell|falling) apart|over the edge|shatter(s|ed|ing)?|unravel(s|led|ed|ing)?|(her|his|their) release|peak(s|ed|ing)?|(she|he) (comes|came)(?=\s*(hard|again|apart|undone|on (your|his|her)|around|with|[,.!\u2026]))|(her|his) (whole )?body (locks|locked|seizes|seized|goes rigid|went rigid)|(clench\w*|puls\w*|spasm\w*|flutter\w*) (and \w+ )?(around|on) (your|his) (fingers|cock|tongue|mouth)|iku(iku)*)\b/; /* r2.6.5: also the writer's own words */
G.cardHard = ['Rough', 'Hungry', 'Dare'];

/* Palette lines per family: canon 04 (INTIMACY-PALETTE v1.0) in full, r3.2.1 (owner 2026-12-03: "make sure all of these acts are there"). Prompt only when the family is open to her.
   Left out only where a frozen rule says no (SC-10 and the safety core): marks that last (bites, scratches, hickeys, handprints), wax of any temperature, suspension ties, rope with Kaede (locked, SC-17).
   Left out by judgement (owner may ask): lactation play (no woman in the cast is lactating; the only mother has young children, SC-02). Phone and video sex live in the phone module and its heat caps.
   A family's full line is sent when it is in play (done this scene, named in the player's move, or next for tonight); every other open family is sent as its short line (G.paletteKey), so the writer always knows it is wanted. */
G.palette = {
  kiss: 'Kissing soft to deep, open-mouthed, tongue-led, a light bite on the lip; neck, ears, jaw, collarbone; groping and grinding over clothes; pulled close by a collar or belt loop; hands at waist, hair, back.',
  A: 'Undressing or being undressed (by hand or by mouth), clothes pushed up, open or aside, panties pulled aside, stockings and socks left on, half-clothed; groping, grinding and dry humping, hands under clothes, breasts and nipples; teasing (light touch, delay, whispered orders, stopping short, being made to wait, an ice cube traced over skin); a striptease, a lap dance, an oil massage that turns sexual, a shared shower or bath, washing each other; touching themselves and watching each other, talking each other through it; orgasm through clothes.',
  B: 'On her: licking, sucking, tongue-fucking, clit focus, lips and labia, fingers with mouth, edging her, kept going through her climax into overstimulation, from behind, from below while she stands, thighs clamped round his head, under a desk or table; face-sitting (seated, reverse, long sessions; she lifts so he can breathe). On him: head, shaft, frenulum, kneeling service, edge of the bed, oral edging and a ruined finish, until he begs, cock worship (face under it, nuzzling, kissing, breathing him in), ball worship as a set piece (sucking one or both, humming, tonguing the seam, keeping them in her mouth while he talks), two or three mouths on one cock. Deep: face-fucking and throat-fucking she leads into, his hands in her hair guiding (never forcing her head down: she sets the depth and pulls off to breathe when she wants), breath-holds she chooses, gagging and pausing, tears and ruined makeup, strings of spit, spit-slick and hands-free, a throatpie or swallowed straight down. 69, oral while being fucked, rotating mouths. Breasts: sucking, a light nip, nipple play, light clamps, titfucking with spit or oil.',
  C: 'Fingering slow, hooked, g-spot, two or three fingers, edging, squirting-focused, fingers with mouth, fingers pushed into a mouth to suck; handjobs slow, edging, ruined, two-handed, oiled, mutual, under a table in public (nobody notices); frottage, thigh-fucking, a buttjob between her cheeks, his cock slapped on her tongue or resting on her face, a pearl necklace, foot-jobs, hair, armpit and navel play, lap grinding.',
  Ctoy: 'Toys: wand, bullet, internal vibrator, during oral or sex; a remote or app toy worn at dinner or in public (nobody notices); dildos (realistic, double-ended, oversized as a challenge); a strap-on worn by a woman (on another woman, or on him if he asks); a fucking machine or a Sybian-style ride; suction toys; a sleeve on him; glass or metal (never heated); a toy and him at once; a toy left in or held in by her clothes; toys as dares.',
  D: 'Penetrative sex after the protection moment. Him on top: missionary, legs on his shoulders, legs wide, pinned wrists, mating press, piledriver. From behind: doggy, face-down ass-up, prone, bent over a desk, counter or wall, hair-held or arms-held. She rides: cowgirl, reverse, leaning back, grinding, squatting with feet planted, lotus, in a chair, riding his face then his cock. Standing: against a wall, lifted and carried, one leg raised, in a shower, stairwell or doorway. Side by side, edge of the bed, scissor, in front of a mirror. Slow long strokes to hard pounding, deep holds, switching mid-act, quick and desperate or hours long, second and third rounds, a morning round once she is awake and wants it; fucked stupid (speech failing); breeding talk and a finish inside only where protection is agreed-internal.',
  E: 'Anal: worship, kissing, a light nip, spanking, rimming both ways (slow, tongue-fucking, alternating with fingers, during sex); lube and a slow build, one finger then two or three, plugs small to large (a tail plug, beads), stretching toys, a toy in each hole, anal sex in any position (doggy, spoon, prone, she rides, legs up, standing, over a counter); gape play and looking, watching a plug slide out, ass-to-mouth as chosen play after a clean start, back to vaginal only after a clean start; prostate play for him (fingers, a toy, a woman with a strap-on). Never fisting.',
  F: 'Hair-pulling, hair wrapped round a fist, collar-grabs, pinned to a wall or bed, held down, arms pinned, a hand resting at her throat (never pressing), taking and being taken. Spanking, a paddle, a light play slap (never to hurt), a light nip or scratch that leaves no mark, words written on her skin in marker. Orders and obedience, begging, bratting and being put in her place, praise kink and degradation she loves, as a love language (slut, whore, cumslut, his, with her name; taunts; her husband if she has one), saying what she is and what she is for, dares and bets. Protocol: collar and leash, crawling, kneeling, inspection, presentation, spread display, made to ask, made to thank, talked about as his, used as furniture for a while, a short spell in a cage or crate as play. Humiliation she wants: listing her wants, confessing fantasies aloud, reading her own texts aloud, kissing his shoes, licking his cum off skin or the floor, rules and punishments, a plug at work, being claimed as his. She gives it back in her own register.',
  G1: 'Cum on skin (stomach, back, ass, thighs, tits, face, hair, feet), a facial with eye contact, swallowing, held in her mouth and shown, a cum kiss, snowballing and swapping between women, licking it off skin, multiple loads, cleaning him with her mouth; her wetness, squirting and gushing, soaked sheets; spit in the mouth, on the face, chest or cock, spit as lube, drool strings, face-licking; sweat licked off; warm (never hot) oil, honey, whipped cream, chocolate, fruit, soap, the bath, the rain.',
  G2: 'Watersports, chosen and wanted: on skin or breasts, in the shower or bath, on a face, into a mouth, drunk from the source or from a glass, holding it and letting go on request (desperation), mutual, during sex, soaked clothes or panties, the warmth as the point, the mess and the clean-up part of the scene. Cum rituals: from a spoon, cup or bowl, on clothes or in panties worn afterwards, left on her for hours, held in with a plug, a used condom shown or tasted, dripping under clothes, eating a creampie (agreed-internal only). Her fluids drunk straight from her, squirt across the room, leaks, tears. Scent and taste: sweat and armpits after a workout, worn underwear and socks, unwashed scent and taste chosen as worship. Body hair: pubic and armpit hair nuzzled, mouthed, tugged with teeth, wet with spit or cum; shaving or trimming each other as a ritual.',
  H: 'Worship of her (and of him): feet (licking, toes in the mouth, the arches), legs and thighs, armpits, hair, neck, hands, the back of the knee, the spine, her voice. Pantyhose, stockings, garters, lingerie, skirts, adult uniforms and costumes, latex, leather, a coat with nothing under it, a no-underwear rule, cosplay as an adult costume. Size and strength: hands spanning a waist, lifted and held up. Voice kink: commands, whispers, moans, voice notes replayed. Mouth fetish: lips, tongue, drool, smeared lipstick. Panty-sniffing. Filming or photos only after each of them has said yes on the page in an earlier turn of this scene (@REC); watching it back together; never sent or shown to anyone.',
  I1: 'A scarf or tie at the wrists, a blindfold, her hands held above her head, a feather or an ice cube while she cannot see, being made to watch (an agreed watcher); easy to undo.',
  I2: 'Cuffs, a spreader bar, wrists to ankles, tied to a bed or chair, a harness, hands tied behind the back, a collar and leash, a hood that leaves nose and mouth free, headphones for sensory deprivation, a gag (a scarf, her panties or a ball) only with a signal she can give without words agreed first (three taps, or dropping something she holds): that signal is a stop (@STOP). No suspension; no rope with Kaede (locked). Edging and countdown edging, ruined orgasms, orgasm control and permission (made to ask), denial until a task is done or for days, timer games, bets and punishments, chastity and release rituals, forced eye contact, orders carried out in public, a toy at dinner, being talked through the rules while teased.',
  J: 'Threesomes, foursomes and more in one room: shared oral, double attention, taking turns, a chain or relay, trading places mid-act, everyone in one bed or one bath. Between the women: kissing, oral and touching, scissoring, toys between them, one sitting on another\'s face, one eaten out while he fucks another, one rides him while another sits on his face and they kiss, a double blowjob, cleaning each other. One watches, one directs and the others obey; they compete to make him finish, take turns holding him on the edge, a chain of mouths, a tournament with a scorecard (banter of the moment, never a standing ranking).',
  frame: 'Her chosen frame with entry and exit words that belong to her; either can leave at once.'
};
G.paletteKey = { /* r3.2.1: one short line per open family that is not in play this turn, so nothing open reads as forbidden */
  kiss: 'kissing, groping over clothes', A: 'undressing, teasing, oil, shower, watching each other', B: 'oral both ways, face-sitting, deep throat she leads, ball and cock worship, titfucking',
  C: 'fingering, squirting, handjobs, thigh-fucking, foot-jobs, a buttjob', Ctoy: 'vibrators, remote toys in public, dildos, strap-ons, machines', D: 'sex in every position, slow to pounding, rounds',
  E: 'rimming, plugs, beads, anal sex, gape, ass-to-mouth after a clean start, prostate', F: 'hair, pinning, spanking, degradation she loves, collar and leash, crawling, rules and punishments, humiliation she wants',
  G1: 'cum anywhere, swallowing, cum kisses, squirting, spit, sweat, food play', G2: 'watersports, cum rituals, scent and unwashed worship, body hair', H: 'feet, legs, stockings, outfits, voice, filming with everyone\'s yes',
  I1: 'a scarf at the wrists, a blindfold, feather and ice', I2: 'cuffs, ties, gags with a signal, edging, denial, chastity, orders in public', J: 'everyone together, between the women, competing for him', frame: 'her chosen frame'
};
G.palOrder = ['kiss', 'A', 'B', 'C', 'H', 'G1', 'D', 'Ctoy', 'I1', 'frame', 'F', 'E', 'I2', 'G2', 'J']; /* r3.2.1: mild to extreme, for her kink ladder */
G.palMatch = { /* r3.2.1: the player's move names a family: its full palette line is sent this turn (prompt choice only; never a check) */
  kiss: /\bkiss/, A: /\b(undress|strip|grope|grind|dry[- ]?hump|teas|massage|oil|shower|bath|lap ?dance|striptease|watch (me|her|him|us|each other)|touch(es|ing)? (yourself|herself|himself|myself))/,
  B: /\b(suck|lick|blow ?job|oral|throat|gag|face[- ]?(fuck|sit)|sit on (my|his|her|your) face|69|eat (me|her|you) out|balls?|tit ?fuck|paizuri|worship (my|his) cock)/,
  C: /\b(finger|hand ?job|stroke|jerk|thigh|frot|foot ?job|squirt|pearl necklace)/, Ctoy: /\b(toys?|vibrat|wand|dildo|strap[- ]?on|peg|machine|sybian|remote)\b/,
  D: /\b(fuck|ride|riding|cowgirl|doggy|missionary|inside (me|her|you)|bend (her|me|you) over|pound|condom|mating press)/, E: /\b(anal|ass\b|asshole|arse|rim|plug|beads|gape|prostate)/,
  F: /\b(spank|slap|choke|pin|hold (her|me|you) down|hair|slut|whore|bitch|cumslut|degrad|beg|kneel|crawl|collar|leash|obey|order|punish|dare|brat|humiliat)/,
  G1: /\b(cum|load|facial|swallow|spit|drool|sweat|squirt|honey|whipped|chocolate|messy|mess)\b/, G2: /\b(piss|pee|peeing|golden|nectar|watersports?|urin|wee\b|desperat|scent|smell|sniff|unwashed|musk|pubes|pubic|armpit hair|shav|spoon|cup of|bowl|used condom)/,
  H: /\b(feet|foot|toes|legs|stocking|pantyhose|heels|garter|lingerie|uniform|costume|cosplay|latex|leather|worship|film|record|camera|photo|video|lipstick|panties)/,
  I1: /\b(scarf|blindfold|tie (her|my|his|your) (hands|wrists)|feather|ice\b)/, I2: /\b(cuff|bound|bondage|tied|tie (her|him|me|you) (up|down|to)|rope|spreader|gag|hood|edg(e|ing)|deny|denial|ruin|chastity|permission|countdown|timer|harness|headphones)/,
  J: /\b(all (three|four|of you)|both of you|you two|you three|share|sharing|threesome|foursome|each other|kiss her|make them|compete|race|whoever|together)\b/, frame: /\b(professor|sensei|principal|student|role ?play|pretend)\b/
};
G.sounds = { /* r3.2.1 (owner: "a library of sexual sounds"): shapes for what is being done now, sent for the acts in play; written inside her quotes; vary, never a list */
  kiss: 'mm, mmh, a wet click, a sigh into his mouth, a hum, hah as they part',
  suck: 'mouth full: mmph, mmf, nnh, a hum around him, glk, glck, gluk, shlk, slrp, a wet pop as she pulls off, then hah— and a grin',
  gag: 'deep: glrk, gk— gk—, hgk, ghk, khh, gwah, ack—, a cough and a spit-slick laugh, breath through the nose, then back down by her own choice',
  licked: 'his mouth on her: ah, ahh—, ahn, haa, hii—, nnh, a hitch and a held breath, his name broken in half, ii— ii— iku',
  fingers: 'ah, ahn, a sharp in-breath when he curls, there— there—, hnn; the wet sounds in narration (slick, a squelch)',
  thrust: 'a sound a stroke: ah— ah— ah—, uhn, hah, nngh, oh—, breath knocked out (hh— hh—), fuck— fuck—, a word broken by a thrust (har— der), a long ~ahhh~ on a deep one',
  anal: 'a slow exhale (hhhh), oh— oh—, nnngh, a held breath then okay— okay—, a shaky laugh, f-full',
  impact: 'ah!, hk!, a gasp then a laugh, again—, tch, ^ah^ on the crack, a hiss through her teeth',
  toy: 'a buzz under her voice: hnn— hnn—, mmmm rising with the setting, a squeak when he turns it up',
  muffled: 'held in (through a palm, a sleeve, his shoulder, a pillow): mmph, mm-mm, hff, nnf, a bitten-off ^a—^, a whimper swallowed, breath hissed through teeth',
  peak: 'her tell plus a run that climbs: ah— ah— AH—, iku— iku—, a long ~ahhhhh~, a silent shake then a sob of breath, his name shouted or whispered, a laugh breaking into it',
  him: 'Yash: a low groan, hah, fuck—, a hiss, her name, a stuttered warning, haan— bas—',
  wet: 'the room, in narration now and then: a squelch, the slick slap of skin, a wet pop, a drip, the creak of whatever holds them'
};
G.soundsDeep = /\b(throat|gag|deep|face[- ]?fuck|choke on|to the root|all the way)/i; /* r3.2.1: the gagging shapes when the move or last turn goes deep */
G.soundsFor = { kiss: ['kiss'], A: ['kiss'], B: ['suck', 'licked'], C: ['fingers'], Ctoy: ['toy'], D: ['thrust'], E: ['anal'], F: ['impact'], G1: ['wet'], G2: ['wet'], H: [], I1: [], I2: [], J: [], frame: [] };

/* ---------- places (20 §2, §4; +PL-TRAIN, PL-ISO, PL-GATE, PL-FOUND per CANON-INDEX Q6) ---------- */
const P = (name, area, o = {}) => Object.assign({ name, area, privacy: null, noIntimate: false, key: null, hours: null, closedDow: null, guestCurfew: false, texture: '' }, o);
G.bgAs = { 'PL-ASAKUSA': 'PL-KAPPABASHI', 'PL-HOSP': 'PL-ISO' }; /* r3.0.0: until their own pictures are made (prompts in PLACES-PROMPTS): Asakusa borrows its neighbour street, the hospital an institutional interior */
G.places = {
  'PL-TRAIN': P('Keisei Skyliner to Ueno', 'transit'),
  'PL-RES-304': P('Room 304, the Residence', 'hongo', { short: 'My room (304)', privacy: 'P2', guestCurfew: true, texture: 'pipes, thin walls to 305, a window onto the fire stairs' }),
  'PL-RES-305': P("Raghav's room, 305", 'hongo', { short: "Raghav's room (305)", host: 'raghav', guestCurfew: true }),
  'PL-RES-LOBBY': P('Residence lobby', 'hongo', { short: 'Lobby', texture: "Genda's desk, mailboxes, laminated notices" }),
  'PL-RES-KITCH': P('Residence kitchenette (2F)', 'hongo', { short: 'Kitchenette (2F)', texture: 'one free burner, the building’s smells' }),
  'PL-RES-LAUNDRY': P('Residence basement laundry', 'hongo', { short: 'Basement laundry', privacy: 'P2', texture: 'machines that run all night' }),
  'PL-RES-FIRE': P('Residence fire stairs', 'hongo', { short: 'Fire stairs', outdoor: true, privacy: 'P3', texture: 'cold metal, loud underfoot, visible from the lane' }),
  'PL-GATE': P('Akamon gate and campus lanes', 'hongo', { short: 'Akamon gate', outdoor: true }),
  'PL-ISO': P('International Student Office', 'hongo', { short: 'Student Office', hours: [540, 1020], weekdaysOnly: true }), /* r2.9.1: office hours as data (Tanabe's routine and the review note read them) */
  'PL-ECON1': P('Economics Building 1', 'hongo', { short: 'Econ 1', privacy: 'P3', texture: 'seminar rooms below; Fujisawa-sensei’s office behind the red door on 4F, not private' }),
  'PL-ADMIN': P('Administration Tower', 'hongo', { short: 'Admin Tower', appointment: true, texture: 'Ono’s antechamber, the 9th floor' }),
  'PL-LIB': P('Library stacks', 'hongo', { short: 'Library', hours: [480, 1320], /* r2.10.1 (owner): 08:00–22:00 */ privacy: 'P3', texture: 'whisper rules, staff rounds' }),
  'PL-TRACK': P('Track & Field ground', 'hongo', { short: 'Track', outdoor: true, privacy: 'P3', texture: 'red grit, the clubhouse storeroom' }),
  'PL-HILL': P('Hill route past Yanaka cemetery', 'yanaka', { outdoor: true, privacy: 'P3' }),
  'PL-COOP': P('Campus coop and cafeteria', 'hongo', { short: 'Coop cafeteria' }),
  'PL-EATERY': P('Set-meal shop near the back gate', 'hongo', { hours: [660, 1260], noIntimate: true, texture: 'a counter of stools, a grill, a noren curtain at the door' }),
  'PL-FOUND': P("Faculty Housing Foundation office", 'hongo'),
  'PL-TAM-CAFE': P('Tamayura (café)', 'asagaya', { closedOn: [85, 86], short: 'Café', hours: [480, 1020], closedDow: 2, texture: 'the BANNED chalkboard, mismatched stools, afternoon light' }),
  'PL-TAM-BAR': P('Tamayura (bar)', 'asagaya', { closedOn: [85, 86], short: 'Bar', hours: [1140, 1440], hoursLate: 1500, closedDow: 2, texture: 'honey-coloured bar light, eight seats' }),
  'PL-TAM-KITCHEN': P('Tamayura kitchen', 'asagaya', { closedOn: [85, 86], short: 'Kitchen', staff: 'mio', privacy: 'P2', texture: 'walk-in cooler, Mio’s domain' }),
  'PL-TAM-BACK': P('Tamayura back room (the Closing Table)', 'asagaya', { closedOn: [85, 86], short: 'Back room', staff: 'mio', privacy: 'P2', texture: 'felt table, a bench, Grandma’s cardigan on a hook' }),
  'PL-TAM-FLAT': P("Mio's flat above Tamayura", 'asagaya', { short: "Mio's flat", host: 'mio', privacy: 'P1', texture: 'thin ceiling to the shop' }),
  'PL-TAM-ROOF': P('Tamayura roof', 'asagaya', { short: 'Roof', outdoor: true, privacy: 'P3', key: 'sumire' }),
  'PL-PEARL': P('Asagaya Pearl Center arcade', 'asagaya', { texture: 'shutters, tofu steam, sewing-machine rattle, fry-oil dusk' }),
  'PL-AIRI-1K': P("Airi's 1K (Kasuga side)", 'hongo', { short: "Airi's flat", host: 'airi', privacy: 'P2', texture: 'cherry candles, books stacked on every surface, an old futon, laundry drying by the window; the lift often out' }),
  'PL-SAKI-STUDIO': P("Saki's studio", 'hongo', { short: "Saki's studio", host: 'saki', privacy: 'P1', texture: 'tape, foam rollers, spikes' }),
  'PL-AKARI-HOME': P("Akari's apartment", 'koishikawa', { short: "Akari's apartment", host: 'akari', privacy: 'P2' }), // r2.8.1 (owner, QA D-1): her home can hold intimacy, like the other women's homes (was noIntimate, canon CH-08 overridden)
  'PL-HARUKA-HOME': P("Haruka's home, Seijo", 'seijo', { short: "Haruka's home", host: 'haruka', noIntimate: true, household: 'haruka' }),
  'PL-NAK': P('Nakamura Ryokan, Yanaka', 'yanaka', { short: 'Front hall', privacy: 'P1', texture: 'wet stone, hinoki' }),
  'PL-NAK-ATTIC': P('Ryokan attic studio', 'yanaka', { short: 'Attic studio', privacy: 'P1', key: 'kaede', texture: 'charcoal dust, paper' }),
  'PL-NAK-ANNEX': P('Ryokan garden annex', 'yanaka', { short: 'Garden annex', privacy: 'P1', key: 'kaede' }),
  'PL-NISHI': P('Nishi-Kasai (Delhi Darbar)', 'nishikasai', { outdoor: true, texture: 'cardamom and cumin from every door' }),
  'PL-YANAKA': P('Yanaka Ginza and Nezu', 'yanaka', { outdoor: true, texture: 'cats on walls, azaleas, a slope with a view' }),
  'PL-JIMBOCHO': P('Jimbocho book street', 'jimbocho', { short: 'Book street', outdoor: true }),
  'PL-KAPPABASHI': P('Kappabashi kitchen street', 'asakusa', { outdoor: true }),
  'PL-KORAKUEN': P('Koishikawa Korakuen', 'koishikawa', { outdoor: true, privacy: 'P3' }),
  'PL-SENTO': P('Neighbourhood bathhouse', 'hongo', { privacy: 'P2' }),
  'PL-KONBINI': P('24-hour konbini', 'hongo', { privacy: 'P3', noIntimate: true }),
  'PL-STREET': P('A Tokyo street', 'any', { outdoor: true, noIntimate: true, texture: 'vending machines, bicycles, power lines, a crossing chime' }),
  'PL-STATION': P('A station concourse', 'any', { noIntimate: true, texture: 'ticket gates beeping, announcements, a river of commuters' }),
  'PL-METRO': P('A city train', 'any', { noIntimate: true, texture: 'hanging straps, a quiet carriage, the next-stop chime' }),
  'PL-PARK': P('A city park', 'any', { outdoor: true, noIntimate: true, texture: 'benches, a pond, crows, joggers on the path' }),
  'PL-IZAKAYA': P('A neighbourhood izakaya', 'any', { noIntimate: true, hours: [1020, 1470], texture: 'paper lanterns, grilled skewers, loud tables, a counter' }),
  'PL-SHRINE': P('A neighbourhood shrine', 'any', { outdoor: true, noIntimate: true, texture: 'a torii, gravel, a rope bell, fortune papers tied to a frame' }),
  'PL-TORA': P("Tora-san's tofu shop", 'asagaya', { hours: [420, 1080], closedFrom: 85, texture: 'steam, a radio playing baseball, wet concrete' }),
  'PL-FEST': P('May Festival grounds (campus)', 'hongo', { short: 'May Festival', onDays: [46, 47], outdoor: true, texture: 'stalls, club banners, a stage, too many flyers' }),
  'PL-KAMAKURA': P('Kamakura (day trip)', 'kamakura', { outdoor: true, texture: 'the Great Buddha, a beach, Komachi-dori crowds, a bamboo garden' }),
  'PL-MARU': P('A Marunouchi hotel', 'marunouchi', { privacy: 'P1', privateRoom: 'private guest room', hotel: true, fee: 24000, texture: 'a lobby that remembers faces, receipts with names' }),
  'PL-KARAOKE': P('Karaoke booth', 'hongo', { privacy: 'P2', hours: [660, 1740], texture: 'staff cameras, a time slot, surprisingly thin doors' }),
  'PL-HOTEL': P('A themed hotel', 'hongo', { short: 'Themed hotel', privacy: 'P1', privateRoom: 'private guest room', hotel: true, fee: 6000, texture: 'a price board by the hour, a clerk behind frosted glass' }),
  'PL-ASAKUSA': P('Asakusa (Senso-ji)', 'asakusa', { short: 'Asakusa', outdoor: true, texture: 'incense smoke, the big red lantern, rickshaw men, the river beyond' }), /* r3.0.0 */
  'PL-HOSP': P('General hospital (Asagaya)', 'asagaya', { short: 'Hospital', noIntimate: true, hours: [780, 1200], /* r3.0.1: visiting hours 13:00–20:00; the pin appears after the fire */ texture: 'vinyl benches, a humming vending machine, hydrangeas in a lobby vase, night-shift shoes' }), /* r3.0.0: story only (B-17), no pin */
  'PL-LEGAL': P('Legal Affairs Bureau (Kudan)', 'jimbocho', { short: 'Legal Affairs Bureau', hours: [510, 1035], weekdaysOnly: true, texture: 'numbered tickets, a fee window, forms in triplicate' })
};

