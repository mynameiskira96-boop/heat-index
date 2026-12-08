# HEAT INDEX: DEV NOTES (v109)

Read this first. Then OWNER-DIRECTIVES (binding), ARCHITECTURE-WORLD, `claude/REVIEW-RESPONSE-r3.3.0.md` (the r3.3.0 audit and the four rebuilds), ENGINE-BASELINE. History lives in git (`docs/DEV-NOTES.md`; v108 at `095d9df`).

## 0. Status
- **Live: r3.3.1** (2026-12-08): https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z
  - slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc`, version `1796746506-8ebd`, 510 files + 127 assets.
  - index.html sha256 `9edef5aadef0dc5ea8d0e9110d0f6f32e35bfd285f897a88ce0c8dbebffbad79` (1,153,791 bytes). **Read back: match.**
- **Rollback: r3.3.0**, sha256 `a38a6f723f44b20f96ce7a03db4a970555c0824de7ca2d5cf695ca3785da0bd0` (same schema 33; saves open and play both ways).
- **Beta link**: https://claude.ai/artifact/SwXYtyYyBCPMSoZJmqtWFR, slug `d2117507-737a-483d-8ae0-61396f2f6310`, version `1796312699-8d8c` (still r3.3.0 beta 2). A beta publish needs the art URLs remapped to the beta's own store: match each live `/_blob/<id>` to the beta asset with the same sha256 (`list_assets` on both).
- **Archive (private):** https://claude.ai/artifact/PtiiiMcTzCS9k8Mzckpigm (r3.3.1 live, r3.3.0 rollback, test log, build script).
- **GitHub:** `main` = r3.3.1 (fast-forwarded from `r3.3.1-beta`). `node build.mjs --check` → matches the live release.

## 1. What r3.3.1 is (r3.3.0 foundation + rebuilds)
- **Fixes:** Yash's action beats keep other men's him/his; an inline `~ thought` is its own line; IN-03/IN-04 retired with `@RISK` (cover rises from an act in a P3 place by itself); night scenes ask only for `@END day`; the full SAFETY CORE only when a romance woman is part of the turn (`safetyFor`); phone family roster only when the chat is about family.
- **Prompt layer:** the intimate profile needs a charged moment (scene heat, an act this scene, a charged move, the Lab) as well as open families; cold scenes carry no sexual lines; one home per rule (pacing in PACE, intimate menu in CONTINUITY); the output contract is data (`G.txt.out`, `outContract`, `scriptFor`); `continuitySection` builds by profile. Trail-backed THIS TURN reminders and the safety core text unchanged.
- **One script reader:** `scriptLine` (04) for the checks and the page (`vnParas` only draws). Unquoted words the page shows as speech are her words; narration-shaped text never is.
- **`applyReply` in 13 passes** (shared turn object `T`); the gate's "as if" is `visibleFams(S, id, view)`. `qa/t-passes.js` checks every pass's names.
- **ui.css:** one `:root` token block, one reduced-motion block, 20 merges, proven identical by `tools/css-eq.js` (93 screen states). 55 stacked selectors remain: the full one-sheet rebuild is a visual milestone with owner screenshots.
- **Prompt sizes (turn 0):** story solo 14,123 · duo 17,125 · heat 20,177 · group4 26,447 · interlude 7,788 · hub 13,698 · Day-1 prologue 8,876 · phone 5,903. A plain lunch with a close partner: 14,046 (was 21,695).

## 2. How to work
1. `add_repo mynameiskira96-boop/heat-index`, clone, Node 24 at `/opt/node24/bin/node`.
2. Build/test: `npm run check && node tools/strip-verify.mjs && npm run test && npm run measure`; `npm run audit` (needs `node qa/extract.mjs releases/heat-index-r3.3.0.html dist/base`). Page tests: `qa/ui-lines|ui-smoke|ui-keep|ui-invite.js <abs dist path>`; `qa/ui-stage|ui-cinema.js http://localhost:8765/index.html`. Any stylesheet change that must not change the look: `node tools/css-eq.js <old.html> <new.html>` (self-check first).
3. Batch work on a beta branch and the beta link; full release gate only for a real release.
4. Live publish: `dist/index.html` only, same slug + base version, read back the sha, releases/ (live + rollback), archive, merge to `main`, update this file.
5. Owner trails → `/home/claude/trails/`; a fixture only with prompts removed (latest: `trail-day1-r330.json`, `trail-day2c-r330.json`).

## 3. Open
- **Owner:** play r3.3.1 from a new game, debug trail on, through day 2 and into a scene with a woman at higher Bond (a plain moment, then a charged move); send the trail.
- **Not yet proven in play:** the new intimate-profile rule; the thought panel on real lines; solo scenes with the short safety core; cover rising in exposed places; writer adherence to the example-line format and act words; the dialogue box on the iPhone; Smart effort cost.
- **Next milestones:** ui.css one-sheet rebuild (owner screenshots); the r3.1.2-prep merge (`@WILL`/`@REFUSED`, stop words) with a heat trail; Volume 2 stays frozen until r3.3.x holds. Volume 2 rule: no new story hooks in `src/engine` (add a count test).
- **Doc sync (small):** ARCHITECTURE-OVERVIEW r3.3.x paragraph; CANON-ALIGN to the canon project.
- **Art:** Saki and Haruka poses, Akari O5 S6–S7 and E04, Kaede, r3.0.0 places and side cast.
