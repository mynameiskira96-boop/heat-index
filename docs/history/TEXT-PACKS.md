# READY-MADE TEXTS AND MAP LINES (r2.1.5b, for owner review)

*(History, 2026-12-17: not in the game. Phone chats were deleted in r5.0 (the phone is read-only story texts) and map activities in r5.2; the favour lines live in `src/game-data/03-world.js` (`G.world.favours`). Kept as written content that a later volume may reuse.)*

Everything here is written in advance, so it costs no Claude call when it shows up. **The texts stay in preview** (Menu → Settings → *Ready-made texts (preview)*) until you approve this version.

**How it works:** when Airi or Mio texts first, the game picks a ready opener that fits the moment: why she is texting, time of day, rain, **where she actually is and what her day looks like** (r2.1.5b), and how far things have gone. You get three ready replies; tapping one gets her ready answer. **Typing your own message** goes to Claude as before. No ready-made texts while her tension is 2 or more (Mio starts there, so her early texts are always written live). Flirty openers need trust 1 and desire 2. None of these lines contain a romantic or sexual word (the build refuses them), mention the other woman, family secrets or the mystery, make plans, or change any stats.

**Changed in r2.1.5b** (from your audit): eligibility checks on a-window, a-cats, a-poem, m-closed, m-fish, m-stool, m-osaka; m-roof cut; no promises the game can't record (a-week, m-fish); m-osaka no longer assumes a past game; Airi's two apologies and her "stop texting" answer replaced (she corrects herself and goes ahead anyway); two of Mio's insults softened; one reply per conversation now in Yash's own voice.

## Airi

**a-window** · texts first, just because · afternoon · only when she is at Library stacks
> library, window seat
> if you need me i am not available
> unless it is important. or a little important

- *Yash:* Save me the seat next to it? → ehh it is not a reservation system / …fine. saved. the librarian is terrifying, be quiet
- *Yash:* What are you reading? → a 1962 paperback with someone’s pressed leaf inside / i have so many questions for this stranger
- *Yash:* Did you eat, or is the onigiri still in your bag? → did i eat. that is my line / yes. one onigiri. it counts

**a-rain** · texts first, just because · only in rain
> is it raining where you are
> it is raining where i am
> we are probably in the same rain. silly text. sending it anyway

- *Yash:* Not silly. Same rain. → ok good / i am keeping that one
- *Yash:* Umbrella status? → i have half an umbrella / the other half left in april
- *Yash:* Want me to bring you one? → no!! i mean. that is nice. no / i will run. i am fast in the rain

**a-nine** · texts first, just because · evening
> rewrote one sentence nine times
> it is now worse
> progress

- *Yash:* Read me the first version? → absolutely not / …maybe in person. if you don’t make a face
- *Yash:* Bas, stop at ten. Ten is a good number. → that is terrible advice / i am doing it
- *Yash:* Which sentence? → the first one. it is always the first one / everything after it behaves because it is scared of the first one

**a-morning** · texts first, just because · morning
> good morning!
> that was a lot of exclamation
> keeping it

- *Yash:* Good morning! → ok you did it too / we are even
- *Yash:* Morning. Did you actually sleep, or just lie near a book? → four hours and one very long dream about a library that never closed
- *Yash:* Up early for a Letters student. → rude / correct, but rude

**a-cats** · texts first, just because · afternoon · only Sundays · only when her day says "yanaka"
> yanaka cats today: 4
> cats that let me pet them: 1
> a good day

- *Yash:* Which one? → the orange one by the steps / he has the face of a disappointed professor. i love him
- *Yash:* Only one? Arre, I’d have bribed them. → one is a perfect score in yanaka / you don’t understand cats
- *Yash:* Photo or it didn’t happen. → [photo: an orange cat on a stone step, unimpressed] / this is him. he says hi. he doesn’t

**a-late** · texts first, just because · late night
> are you awake
> don’t answer if you are asleep obviously
> that is not how phones work. ignore me

- *Yash:* Awake. Studying, technically. What’s up? → nothing! nothing is up / i couldn’t sleep and yours was the first name
- *Yash:* Go to sleep, Airi. → you go to sleep / …ok. goodnight. really
- *Yash:* Awake. Tell me something. → kasuga is so quiet i can hear the vending machine across the street / that is it. that is the something

**a-week** · a week without seeing each other
> hi
> it has been a week i think
> not counting. just saying hi

- *Yash:* Hi. I was going to text you. → you were going to / ok. i believe you. a little
- *Yash:* Coffee this week? → yes / i mean let me check / yes. ask me properly when you see me, so it counts
- *Yash:* Sorry. Classes ate me alive. → it’s fine! / it is fine. tell me one thing that happened

**a-poem** · a week without seeing each other · only Wednesdays · after 16:00
> the club made me read a poem out loud today
> i survived
> you would have laughed. in a nice way. i hope

- *Yash:* I’d have clapped. Indian-wedding loudly. → please never do that / but thank you
- *Yash:* Whose poem? → mine. that is the terrible part / well. the brave part
- *Yash:* I want to hear it. → no / not yet / that is different from no

**a-plan** · about a plan you have together
> still on for {planday}?
> not checking because i think you forgot
> checking because i want to know

- *Yash:* Wouldn’t miss it. → ok / good. i am writing it in pen
- *Yash:* Yes. Should I bring chai? I’m bringing chai. → chai is allowed. so are you. on time. ish
- *Yash:* Is it okay if it’s short? → short is fine / short is still on purpose

**a-clever** · texts first, just because · evening · trust 1+ · flirty: needs trust 1 and desire 2
> i was going to text you something clever
> i forgot it
> i was thinking about you instead, which is not clever

- *Yash:* Clever is overrated, yaar. → that is what clever people say / …thank you
- *Yash:* What were you thinking? → that is private / good private. mostly
- *Yash:* I think about you too. → oh / ok i am putting my phone face down now / picking it back up. hi

**a-umbrella** · texts first, just because · evening · only in rain · trust 1+ · flirty: needs trust 1 and desire 2
> i saw two people sharing one umbrella and i was jealous of the umbrella
> that came out wrong
> i am leaving it

- *Yash:* Next time, share mine. → …ok / you said it. it counts
- *Yash:* Jealous of an umbrella? → it gets to be useful / that is the whole explanation. i stand by it
- *Yash:* That came out exactly right. → you are impossible / goodnight. not really. goodnight

## Mio

**m-closed** · texts first, just because · late night · never Tuesdays · Yash has been to Tamayura on 3+ days · not if he came in or saw her today
> closed
> feet dead
> you didn’t come in today. not a complaint. a statement

- *Yash:* Tomorrow. Save me a stool. → stools aren’t saved / the end one. don’t tell koji
- *Yash:* How was the rush? → two spilled glasses and one man who cried at the mackerel / it was good mackerel
- *Yash:* Go to sleep, Mio. Feet up first. → don’t tell me what to do / going

**m-fish** · texts first, just because · late night · never Tuesdays
> supplier sent the wrong fish
> i have named him
> you will not be told the name

- *Yash:* Is it Koji? → …that is actually good / don’t tell him
- *Yash:* Want help with tomorrow’s menu? → no / but tell me honestly if "mystery fish" sounds good
- *Yash:* Poor supplier. → poor me. i had to gut it

**m-chai** · texts first, just because · late night
> chai-boy
> how much cardamom
> for a pot. asking for a regular. not for me

- *Yash:* Four pods, crushed. Mummy’s rule, non-negotiable. → four. ok / if it’s bad i’m telling everyone it’s your recipe
- *Yash:* I could come and make it. → you could / …not tonight. i’ll text
- *Yash:* It’s for you, isn’t it? → shut up / it’s for me

**m-stool** · a week without seeing each other · Yash knows Koji Arai · Yash has been to Tamayura on 4+ days · trust 1+
> mochi sat on your stool all week
> she’s not waiting for you
> she’s a cat. it’s a stool

- *Yash:* I’ll come by soon. → soon isn’t a time / pick a time. then come at it
- *Yash:* Tell her I’m sorry. → tell her yourself. she judges in person
- *Yash:* Only Mochi noticed? → …don’t push it / not only mochi

**m-osaka** · a week without seeing each other · Yash knows Grandma Sumire · trust 1+
> grandma asked about you
> i said you moved to osaka
> kidding. she wants to play you at mahjong

- *Yash:* Tell her I’ve been practising. (I have not been practising.) → you’re not / she’ll take your lunch money
- *Yash:* Did you miss me too? → grandma did / …fine. a bit
- *Yash:* Osaka? Really? → first city i thought of / she didn’t believe me either

**m-tuesday** · texts first, just because · only Tuesdays
> day off
> i have done nothing for three hours
> this is horrible. how do people do this

- *Yash:* Want company doing nothing? → you’d talk / …you can talk a bit
- *Yash:* Read something. Or sleep. Sleep is allowed on a day off. → i read the BANNED board. twice / it’s a good board
- *Yash:* Go for a walk. Asagaya’s nice. → i’ve seen asagaya / …fine. walking. happy?

**m-plan** · about a plan you have together
> {planday}
> still happening
> don’t be late. i will be later

- *Yash:* Wouldn’t miss it. → you would. you won’t
- *Yash:* Need me to bring anything? → your hands. there are always dishes
- *Yash:* I’ll be early. → then you wait. good for you

**m-koji** · texts first, just because · late night · trust 1+ · flirty: needs trust 1 and desire 2
> koji says i smile when i read your texts
> koji is wrong
> koji is fired

- *Yash:* Koji’s my favourite. → traitor / both of you
- *Yash:* Smile more, then. → no / …maybe at you. once
- *Yash:* Is he wrong? → …shut up, chai-boy

**m-till** · texts first, just because · late night · trust 1+ · flirty: needs trust 1 and desire 2
> counted the till twice
> kept losing count
> your fault. don’t ask how

- *Yash:* Arre, how is it my fault? → i said don’t ask / you were in my head. happy?
- *Yash:* Want me to come and count it? → you’d lose count too / probably for the same reason
- *Yash:* Sorry. Not sorry. → go to sleep, chai-boy / i’m counting it a third time

## Map activities and favours (zero-call lines)
One line is picked at random when Yash does the activity. Nothing is offered if it would run past the place's closing time. Favours are small jobs for side characters Yash already knows, only when they are there; each can lift their rapport to *friendly* at most, once a fortnight (canon RL-28).

**Study** (study)
- Two hours with the reading list. The margins fill up faster than the pages.
- You rewrite the same paragraph four times; the fifth one is actually good.
- A footnote sends you down a hole and you come back with something useful.

**Work a shift (for meals)** (meals)
- Four hours of plates, glasses and Koji’s nicknames. You eat at the end, standing up.
- The rush comes in a wave and goes out again. Someone hands you a bowl at the end without a word.

**Work a shift (for cash)** (cash)
- Four hours on your feet. The envelope at the end is thin and very welcome.
- You learn which regular wants his glass cold and which wants it never mentioned.

**Cook something** (cook)
- Dal on the one free burner. The whole floor knows by the end.
- A masala omelette, a little too much chilli, exactly right.
- Rotis again. One is round. You take a photo of it for Mummy.

**Go for a run** (run)
- The last stretch takes everything you have and gives back a clear head.
- You find a pace and keep it, past the vending machines and one very judgemental cat.

**Browse the shelves** (browse)
- A second-hand economics book with someone’s furious pencil notes. You buy it for the notes.
- You read a whole chapter standing up. The owner pretends not to mind.

**Look at kitchen tools** (tools)
- A wall of knives, each with a price that makes you put your hands in your pockets.
- You find the exact tongs a certain bartender would approve of, and remember the price.

**Have a bath** (bath)
- Hot water up to your chin. An old man nods at you like you have passed a test.
- The mural is Mount Fuji, a little cracked. You stay until your fingers wrinkle.

**Grab food** (konbini)
- Onigiri, a tea, a fried chicken you will regret by morning.
- The clerk scans everything in one smooth motion and bows, very slightly, to your onigiri.

**Eat at the coop** (coop)
- Curry rice on a plastic tray, eaten among a thousand students doing the same.
- The coop’s cheapest set. It is honestly fine.

**Eat a set meal** (eatery)
- Grilled mackerel, miso, rice. The owner refills your tea without looking.
- A counter seat, a hot bowl, a television nobody watches.

**Eat at the izakaya** (izakaya)
- Skewers and a loud table next to you that adopts you for one toast.
- You order the one thing you can pronounce. It is excellent.

**Buy a croquette** (croquette)
- Hot from the fryer, wrapped in paper. Strangers nod at each other over them.

**Do laundry** (laundry)
- The machine takes your coin and your trust. Your shirts come back almost the same colour.

**Take a nap** (nap)
- You lie down for ten minutes. It is an hour. The pipes knock you awake.

**Wander** (wander)
- A cat on a wall watches you go by as if you owe it money.
- You take a lane you have never taken. It ends at a tiny shrine and a vending machine.
- A vending machine glows on an empty corner. You buy a can of something just for the company.

**Have a coffee** (coffee)
- Koji slides the cup over with the handle exactly where your hand is. Mochi takes the next stool and supervises.
- You get the window seat. The arcade goes by, one shopping bag at a time.
- The coffee is strong enough to have opinions. You agree with most of them.

**Buy fresh tofu** (tofu)
- A block of tofu still warm from the vat, handed over in a bag of cold water.
- You point at the fried tofu and get two pieces for the price of one and a look that says do not tell anyone.

**Make a wish** (wish)
- A five-yen coin, two bows, two claps. You keep the wish to yourself, which is the point.
- The rope bell is louder than you expect. A crow on the roof complains.

**Sit by the pond** (pond)
- Carp the size of small dogs drift past the stone lantern. Nobody is in a hurry here.
- You count the bridges, lose count, and stop minding.

**Sit on the evening steps** (steps)
- The famous steps, the famous cats, the shopping street lighting up below. It earns its fame.

**Carry trays for Tora-san** (fav-tora) · favour
- Tray after tray of cold, heavy tofu. Tora-san grunts once at the end, which is a medal.
- Your forearms burn. He shows you how to carry from the hips without saying a single word.

**Hold a hem for Ume-san** (fav-ume) · favour
- You hold a hem very still while Ume-san pins it and tells you about a man in 1971 who could not stand still either.
- She hands you a thimble as a joke and then makes you use it.

**Help Mr. Genda sort parcels** (fav-genda) · favour
- Parcels by floor, then by room, then by Mr. Genda’s private system that he does not explain.
- He ticks his clipboard twice when you finish. You are fairly sure one tick was for you.

**Carry Mrs. Ihara’s buckets** (fav-ihara) · favour
- Two buckets up two flights. She pays you in news about everyone in the building.

**Make chai with Raghav** (fav-raghav) · favour
- Ginger, cardamom, an argument about sugar that neither of you means. The kitchenette smells like home.
- He lets you strain it, which from Raghav is a promotion.

**Share your dal with Minh** (fav-minh) · favour
- Minh eats it in silence, then washes your pot without being asked.
- He says it is too spicy and finishes it anyway.

**Wash glasses for Koji** (fav-koji) · favour
- Koji gives you a new nickname for every glass. None of them stick. All of them are terrible.
- Hot water, cold glasses, Koji humming something from a drama.

**Pour Grandma Sumire’s tea** (fav-sumire) · favour
- She watches you pour, corrects your wrist, and lets you try again. The second cup passes.
- She tells you a mahjong story with no ending and looks pleased when you ask for one.

**Go over notes with Hiro** (fav-hiro) · favour
- Hiro asks one question, then four more very fast, then thanks you three times.
- You explain one diagram and he explains a game you did not ask about. Fair trade.

**Help Priya clean her data** (fav-priya) · favour
- Two columns, one typo, half an hour. Priya says something rude to the spreadsheet in Malayalam.

**Fold napkins at Delhi Darbar** (fav-kapoors) · favour
- Meena-aunty shows you the fold once and then watches every single napkin.
- Anand-uncle feeds you a samosa for each stack. You do not stop at one stack.

**Wait a while** (wait)
- You let half an hour go by and watch the street do its thing.

**Go to sleep** (sleep)
- You are asleep before you finish deciding to be.
