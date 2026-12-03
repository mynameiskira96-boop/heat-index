# HEAT INDEX: DEV NOTES (v108)

Read this first. Then OWNER-DIRECTIVES (binding), ARCHITECTURE-WORLD, the latest RCA (`claude/RCA-DAY2-r3.2.2.md`), ENGINE-BASELINE. History lives in git (`docs/DEV-NOTES.md`, v107 at `f0b3b80`).

## 0. Status
- **Live: r3.3.0 "Foundation Reset"** — https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z
  - slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796322313-79d7`, 510 files + 127 assets.
  - index.html sha256 `a38a6f723f44b20f96ce7a03db4a970555c0824de7ca2d5cf695ca3785da0bd0` (1,157,258 bytes). **Read back: match.**
- **Rollback: r3.2.2**, sha256 `38327b5e989db479eaa48037db409769d894b125d32d055094462d3401982b96` (opens r3.3.0 saves).
- **Beta link** (for the next milestone): https://claude.ai/artifact/SwXYtyYyBCPMSoZJmqtWFR, slug `d2117507-737a-483d-8ae0-61396f2f6310`, version `1796312699-8d8c` (r3.3.0 beta 2, older than live). Publishing a beta needs the asset URLs remapped to the beta's own store (same 127 assets, matched by sha256 order; recipe was `/home/claude/beta/map.py`).
- **Archive (private):** https://claude.ai/artifact/PtiiiMcTzCS9k8Mzckpigm, version `1796322436-28b0` (r3.3.0 live, r3.2.2 rollback, test log, build script).
- **GitHub:** `main` = `bdd83fd` (r3.3.0, fast-forwarded from `r3.3.0-beta`). `node build.mjs --check` → matches the live release.

## 1. What r3.3.0 is (the foundation)
- **Four roles.** Engine owns facts, clock, places, scene boundaries, gates, effort, reader routing, diary, milestones, memory budget, safety. Writer writes the script and 3–4 choices. Bridge: one SCRIPT FORMAT (shown as example lines) and `normalizeScript` for scene, interlude, hub and Lab. Design system: one dialogue sheet, four type tokens (`--fs-xs/sm/md/lg` from the text-size setting).
- **Saves:** schema 33 (owner reset); older saves refused and cleared. From now on additive again.
- **Safety arming:** one rule, `intimateNow` (a romance woman here AND heat 2, an act on this page, or an act earlier this scene). It arms the erotic word lists (youth, unsafe acts, violence, filming, internal finish; also when the words themselves read charged) and is the only time her words are read as a stop. `@STOP` and the Stop button commit a stop at any time. Children/age (SC-01/02) and leverage (SC-04) keep their wider trigger (any charge). Retry notes name the word.
- **Calendar:** a dated story event (one day, one slot, not a hub) owns its slot: no plan can be made on it, a plan already there is set aside when it opens (said on the page), same-day promises with its cast are kept by it, and a kept plan means that slot's optional events have passed.
- **Scenes:** a move starts a new room (turn 0, pacing, phrase guard); acts and stops carry on. The phrase guard counts only phrases with two real words.
- **Cast:** event cast (who/enters/arrives) speak as themselves; `{npc} Anand |` becomes Anand's line; a name label on a cast line is dropped.
- **Deleted:** option previews, card sample lines, tone cards, hunger, aptitudes/knack/practice/STRENGTH, cross-scene word bans, legacy save shims and the second phone store.
- **Kept on purpose (the story uses them, out of routine prompts):** scholarship standing, money, energy/late nights, invite and group gates (M3 is safety core), Genda's curfew, the Bond tags [Heart]/[Wit]/[Hands]/[Nerve].
- **Prompt sizes (turn 0):** story solo 15,321 · duo 18,323 · heat 21,039 · group4 ~27,300 · interlude 7,915 · hub 14,463 · Day-1 prologue 11,466. Memory is capped (~1.5k chars on any day).

## 2. How to work
1. `add_repo mynameiskira96-boop/heat-index`, clone, Node 24 at `/opt/node24/bin/node`.
2. Build/test: `npm run check && node tools/strip-verify.mjs && npm run test && npm run measure`; `npm run audit` (needs `node qa/extract.mjs releases/heat-index-r3.2.2.html dist/base`). Page tests: `qa/ui-lines|ui-smoke|ui-keep|ui-invite.js <abs dist path>`; `qa/ui-stage|ui-cinema.js http://localhost:8765/index.html`. `tools/style-sheet.js` renders the dialogue specimen.
3. Batch work on a beta branch and the beta link; full release gate only for a real release.
4. Live publish: `dist/index.html` only, same slug + base version, read back the sha, releases/ (live + rollback), archive, merge to `main`, update this file.
5. Owner trails → `/home/claude/trails/`; a fixture only with prompts removed (latest: `trail-day1-r330.json`, `trail-day2c-r330.json`).

## 3. Open
- **Owner:** play r3.3.0 live from a new game, debug trail on from the start, through day 2 (lease, Welcome Dinner, A-04 with Airi and Miyu, lunch, a walk); send the trail.
- **Not yet proven in play:** writer adherence to the example-line format and act words; the five-rule VOICE (idiomatic, brisk); family facts only when relevant; the dialogue box on the iPhone; Smart effort cost; that no phantom stop or second dinner appears.
- **Doc sync (small):** ARCHITECTURE-OVERVIEW r3.3.0 paragraph; CANON-INDEX EN-16/EN-24 note (interludes present tense); CANON-ALIGN to the canon project.
- **Then:** the r3.1.2-prep merge (`@WILL`/`@REFUSED`, stop words) with a heat trail; Volume 2 stays frozen until r3.3.0 holds.
- **Art:** Saki and Haruka poses, Akari O5 S6–S7 and E04, Kaede, r3.0.0 places and side cast.
