# OWNER NOTES (the owner's stated wishes and decisions, from the HI Dev project memory)

Copied from the "HI Dev" project's memory on 2026-12-17 so a new project starts with them. These are the owner's own statements, oldest first within each section. **Later lines override earlier ones**, and the binding texts are `OWNER-DIRECTIVES.md` (rules), `DEV-NOTES.md` (current state) and `PROJECT-INSTRUCTIONS.md`. Where a line names something later deleted (energy, money, phone chats, the open map, ready-made texts), the later decision stands.

## Standing engineering rule (27 Nov 2026; OWNER-DIRECTIVES §8)
- Every fix and new development is built modular and logical, never as a patch for what was seen: one module owns each fact, views only read it, every change goes through one door, so future decisions (taps, options, writer lines, phone, typed input) are handled too.
- Inconsistencies are always tackled: fixed by Claude when they are engineering or bookkeeping, flagged to the owner in plain words with a recommendation when they touch creative, canon, safety or an earlier owner decision.
- Memory, DEV-NOTES, ARCHITECTURE-WORLD, OWNER-DIRECTIVES, AGENTS.md and related files are kept fixed and in sync every session; stale statements are corrected or removed.

## How the owner works
- Plays and tests on an iPhone inside the Claude app's in-app browser (not Safari).
- On the Claude $20 plan only; pays nothing extra (no APIs); the game stays inside Claude (single-file artifact, $0 extra API cost, cache off). Chose Claude for its NSFW handling and writing.
- Wants anyone with a Claude account, including free accounts, to be able to play.
- Wants lean usage: a simpler/cheaper model writing story play where possible, Opus or Fable for building/fixing; the weekly usage should not be gone after a few scenes.
- Nontechnical; relies fully on Claude's calls for UI/UX and design; wants Claude to drive decisions, not just follow instructions.
- Reviews: keeps the private GitHub repo `mynameiskira96-boop/heat-index` as the reference for ChatGPT Codex, an independent audit-only reviewer (`AGENTS.md`); has also used Codex to change branches and wants Claude to check those, fix what doesn't line up and judge whether they improve the game; has other AIs (an independent review, then Gemini) review Claude's plans before work starts, and wants Claude to critique each point, adopt clear improvements and ask about the rest with a recommendation.
- Treats each trail as a diagnostic sample of bug classes, not a one-off bug list. Real play is the test; large scripted gates and mutant runs waste tokens (25 Nov 2026).

## Art (see `docs/art/`)
- Makes photoreal assets in ChatGPT Plus in the app (images) and Sora (video); no APIs or extra costs.
- Where finished images differ from the outfit prompts, that is the owner's creative decision: don't take prompts literally or ask for remakes.
- Cutouts preserve the original PNG as closely as possible: no invented facial detail, no added grain or smoothing; best fidelity per byte. The pipeline is locked at WebP quality 90 (native-resolution source, no sharpening or grain); no changes without the owner.
- UI visuals (icons, effects) as realistic rendered images or video from ChatGPT/Sora, not drawn SVG; exception (19 Nov 2026): the drawn mood cues on the sprite beat the ChatGPT mood stickers.
- Keeps the original ChatGPT PNGs (full sets: Airi, Mio, Yash, side cast, crowd); Akari's full stage set and Haruka's close-ups (new look, 19 Nov 2026) were shared as zips; most IC cutaways generated, not all. Animated kiss cutaways from multi-frame grids failed; six single images per expression set, animated in code, instead.

## Game direction (oldest first)
- A game to enjoy for hours: chatting with the characters, playing the story, detours with them or solo, or with several as a group; moving toward a VN-based, Sims-type engine; continuity and story craft done well without being hard on tokens.
- Open to the look and feel changing completely; wants places alive, a moving random world, side characters involved with strong in-character dynamics, anime-style motion/effects for moments, quick and snappy.
- The Kapoors (Anand, Meena, Amit) are separate speakers.
- No narrated/scroll mode: a full, lively, immersive VN; dialogue simple and easy to follow, not verbose or show-off clever.
- Keep the project lean: remove unwanted files and bloated code.
- (26 Nov) Every place can be used for intimacy, solo or group, in story and lab; public and semi-public settings make scenes hotter and riskier.
- (Nov audit) Fuller turns, longer natural intimate turns; friends may tease and guess about romances; consent shown through her actions, never a "can I / are you okay" exchange; a bold option she declines stays greyed out for that moment; charged scenes can linger and end at the climax; a second safety reader on charged turns.
- Characters grow and evolve, varied and non-repetitive; more granular places; willing to add places and assets.
- Wants a genuinely smart writer that reads context and sets pace, not hard-coded rules.
- A top-tier gaming UI: snappy, detailed, mobile first.
- Scale: the six women over several months, ongoing quests; story gates kept, with surprises (events, birthdays, challenges) while progress stays on track.
- A structured facts/continuity foundation is fundamental: rare facts (firsts, what he knows about her, basic facts) kept so continuity is strong and hallucination minimal.
- (18 Nov) Priority is one complete, reliable game; infrastructure only for demonstrated obstacles; progress measured by what the owner can enjoy and finish; fresh games are fine, old saves don't matter.
- (18 Nov) Volume 1 = Arcs A+B (Apr–Jun 24) ending at the fire; the Association (B-03) the first connected story; the Airi–Mio–Yash night stays a conversation in Vol 1.
- IC portraits during kisses and intimate scenes, with POV-feel effects.
- (19 Nov) The Scene Lab: a sandbox on the title screen, separate from the story: pick women (any combination), setting, place, time; everything unlocked; personalities and the relationships web from canon; no relation to the story.
- (19 Nov) Intimate scenes use vocalisation fully, filthier talk escalating with the scene and the player's choices, strong text formatting for intensity; wants six distinct voices someday.
- (19 Nov) Production frozen and finished so the owner can play; Lab visual upgrades also apply to the story.
- (25 Nov) No constant tics or catchphrases; every conversation unique while true to the character; hard-coded content removed unless necessary.
- (25 Nov) The engine records who is in the scene and nothing changes it (the roster rule).
- (25 Nov) Criticised over-engineering and stacked checks; wants the whole project critiqued for inconsistencies (OWNER-DIRECTIVES §1).
- (25 Nov) Facts held as engine data, words by the AI; relationship progress mathematical and deterministic; options show what they change.
- (25 Nov) Minor things (tea, food, props) never become central unless the character cooks or is a foodie.
- (26 Nov QA) Her yes can be her initiating, saying yes or another form; hesitation is not a stop; group may come early; Akari's home can be intimate; protection never assumed; hand at throat kept, choking not built.
- (27 Nov) Exploration as a place → room tree, every character with a clear schedule; the women's homes on the map; Raghav is known from before Japan (never a stranger).
- (27 Nov) A living world: believable whole days, socially dynamic; with someone else present it doesn't just stay at a kiss (semi-public and risqué encounters wanted).
- (29 Nov) Vocalisation and intensity were too weak even on Hot; intensity driven by each place's logical setting, no hardcoded words.
- (30 Nov, after an outside review) Safety reader wording precise; new art in the asset store; text meet-ups become plans through the normal checks; a woman mentions her next commitment and may stay or be late; lossy prompt trims allowed, judged by play.
- (1 Dec) Natural dialogue and vocalisation as the characters' spoken words and sounds, not prose describing them.
- (2 Dec) Story over canon: build with our own logic where canon has gaps or doesn't fit; ask only for judgement calls with a recommendation; expand the story with far more dynamism and events.
- (2 Dec) Free roam after the Volume 1 epilogue approved; epilogue quiet and specific; the rest of the story in volumes (Vol 2 = Arc C, Vol 3A = Arc D, 3B = Arc E, Vol 4 = Arc F), designed in `STORY-MASTER-C-TO-F.md`; no Volume 2 code until the owner's review and playtest.
- (2 Dec) Core Genre Mandate (OWNER-DIRECTIVES §9): high-heat, fast-burn harem romance; story group opens in Vol 2 by arithmetic; faster Bond; a multi-woman summer trip once earned; player-initiated solo and multi-woman invites.
- (3 Dec) Every act in canon file 04 available in story and Lab within the strict rules; each woman's kinks expanded by personality and secret desire; women take initiative; group dynamics like competing over the MC.
- (3 Dec) Thoughts, speech, actions, expressions and sounds look different on screen; dialogue still not natural enough.
- (3 Dec) Punchy turns of about 6–12 lines; never reject or retry over matched phrases; each woman's look only on a scene's first turn.
- (9 Dec) Rejected additive patching; asked for a real simplification where everything is questioned (r4.0, then r5); said test reports had shown false positives and weighed ending the project.
- (9 Dec) For the simplification: the Scene Lab and group nights must stay; in exchange, a strong story.
- (10 Dec) Even for fast burn, bodily desire at a first meeting (Airi's "hips sway" on day 2) is too early.
- (10 Dec) Approved the keep-list pass (`KEEP-LIST.md`) and made the r5.1 small core the main game; found free roam meant too much waiting and wandering; approved r5.2: the What now card, class mornings as a choice, idle activities deleted, the map as a picture. *(Cutting the July weeks was also approved; Claude kept them because group nights live only there, and asked the owner to confirm: open in DEV-NOTES.)* Next focus: build on the story, great content and data flow.
- (17 Dec) r5.2.0 went live; the owner moved the project to a fresh Claude project connected to this repo.
