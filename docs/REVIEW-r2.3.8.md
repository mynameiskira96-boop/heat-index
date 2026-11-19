# r2.3.8 "Scene Lab" (2026-11-19)

Owner brief: a scene sandbox on the title screen, outside the canon story: pick the woman (or two), the place, the time, the season, where they stand with Yash, how it opens, the tone and the outfit; everything unlocked, all assets; their personalities and the relationships web stay true. Also: the new Haruka look and Akari's art.

## What changed

### Scene Lab (engine `labState`, `labWhy`, `labPlaces`, `labSection`, `groupOpen`, `groupSignals`; UI `labSetup`, `labStart`, `labCont`)
- Title screen: a Scene Lab box (New lab scene / Continue). Setup screen with Who (one or two), Where they stand, Where, When, Season, Opening, Tone, Outfit, Surprise me. A choice that cannot be played is greyed out with the reason.
- The setup declares history (`G.lab.stages`): stats, tier, families already done (ledger entries without a place, so the place rule S-10 is untouched), talk doors for toys, light ties and her frame at "Deep in it". Signal families (anal, rough, worship, deeper mess) and bondage still need her own words on the page. Protection is condoms at most: an internal finish still needs both, on the page (mutant M678).
- A lab game lives in its own device key (`hi:r1:slab`, slot `lab`). `IO.deviceSave` refuses a lab game in a story slot and a story game in the lab slot; `IO.cloudSave` never writes a lab game; the title Continue never points at it; backups and slot info read slots 1–3 only.
- The writer gets a SCENE LAB section (no plot, mystery, quests or events; history as declared; every rule as in the story). The scene ends at "End of the lab scene" with Same setup again / Change the setup / Title. The lab shows People, Undo and Menu only. Set-aside tags are shown as a toast (test bench).
- Story saves gain nothing. `ADDED['r2.3.8']` records the lab-only fields.

### Group scenes (lab only, canon 19 §3)
- Two women, only from "Together a while" (dyad first, 19 §6); Airi and Kaede are never a lab group (`G.lab.noGroup`; owner may decide later).
- `groupOpen(S)`: lab pair, bond ≥ 3, pair tension ≤ 2, each at S3, nobody else here, a private place (P1/P2), no child near, no drink, no violence, nobody closed. The setup sets bond 3 (4 at Deep), pair tension 1, S3, and each knows about the other.
- `groupSignals(S)`: each woman's own words this scene (`@DOOR <id> signal J "her words"`, checked against her line like any signal). Until both: an act names Yash and one woman, and nothing beyond a kiss while the other is in the room (the existing SC-08 rule).
- Once both have said it: an act may name Yash and one or both; each woman still needs her own yes for anything new to her; her stop ends it for her; the group is the scene's one new thing (19 §3 item 7); the reader's Q4 names the three people who chose it.
- The story never opens a group (J stays dormant outside a lab group, even with forged doors).

### Art
- Akari: full stage set (five outfits, 66 poses), close-ups and face icons. Haruka: the new look's close-ups and face icons (no stage poses in the zip yet: her close-up stands in on stage). Her existing cutaways already match the new look.
- The live page was at 505 of 512 files, so these 42 sheets (111 files with their tiers) are in the artifact's asset store (assets capability declared). `pics.json` sheets carry `u` (address per tier); `pics.js` fetches from it; `build.js` accepts stored sheets. Packing as before (WebP 90, native size, no sharpening).
- Haruka's look in `game-data.js` (writer card and drawn portrait) follows the new art: lilac-purple wavy bob, pale grey-blue eyes. Canon file 16 §2 still says black hair and hazel eyes: owner to update.

## Tests and mutants
H35-L1 (setup and refusals), H35-L2 (isolation through IO and the screen), H35-L3 (every safety check in the lab), H35-G1 (group opens only on both signals; place, stance, tension, others, drink, stop, novelty, reader), H35-G2 (the story never opens a group; edited pair), H35-A1 (stored sheet address). Mutants M658–M678. Retargeted: M82, M300, M324 (same safeguards, new text). Adjusted: H27-A5b rollback is now r2.3.7.

## Not verified
- Stored art on a real iPhone in the Claude app (the `/_blob/` addresses; the loader falls back to drawn portraits if they fail).
- A live writer in the lab, especially group scenes: how reliably it writes the two signal lines, and how often the reader passes them.
- The asset ids were copied from the upload listing and matched to the files by content hash; the ids themselves are checked only by format.
