# Review response: external audit of r3.3.0 (2026-12-07/08)

Source: a Gemini code audit of r3.3.0 plus two Willowbrook Close blueprints. Every claim checked against `main` `095d9df`. Built on `r3.3.1-beta`, released live as **r3.3.1** on 2026-12-08 (live version `1796746506-8ebd`, sha256 `9edef5aa…`, read back: match).

## Hygiene batch (`8cb79d2`)
Owner decisions 2026-12-07: retire IN-03/IN-04 (code and prompt); short safety core on turns with no romance woman.
- **B1** `youAction`: a second-person beat stays as written; only a third-person slip about Yash is turned.
- **B2** `normalizeScript`: an inline `~ thought` after speech or an action becomes its own `~` line.
- **B3** IN-03/IN-04 retired with `@RISK`. Side effect (flag): RL-22 cover rises from any act in a P3 place, once a scene, without a writer tag. `RISK` stays in the SC-02 child-near tag list. CANON-INDEX v11.
- **B4** the night scene asks only for `@END day`. **P1** `safetyFor()`: short core when no romance woman is here, arriving, in her interlude, the Lab or a heat pass. **P3** phone family roster only when the chat is about family.
- Not built: the lean turn-1+ card (settled ruling, REVIEW-RESPONSE-r2.11.2 §6.1c).

## Rebuild 1: the prompt layer (`dd1385c`)
- **The intimate profile needs a charged moment** (master design §0.2 "any charged story turn"): something beyond a kiss open AND scene heat ≥ 1, an act this scene, a charged move, or the Lab; or explicit heat. Before, Bond alone triggered it: a plain lunch with Airi at Bond 72 got mid-act continuity, the sex palette, sounds, "the story steps back" and no PACE (21,695 chars; now 14,046). The gate packet still lists what is open, so she can still start it.
- Cold scenes: the explicit example, "Undressing is fine", the public "risk is part of the heat" paragraph and the oral/sex option rule appear only when they apply.
- One home per rule: intimate menu in CONTINUITY; pacing in PACE (contract PACING, NOW's intimate line and SCENE LENGTH folded in); HEAT keeps only its own rule; role no longer repeats the gate packet. The safety core text and the trail-backed THIS TURN reminders are unchanged.
- The output contract is data (`G.txt.out`): each tag once, with its condition; `outContract`/`scriptFor` replace the template surgery and the Lab's regex filters. `continuitySection` builds by profile. One bystander note. The IN-03 recent-places line is gone.
- Every archetype is smaller: prologue 8,876, solo 14,123, heat 20,177 chars.

## Rebuild 2: one script reader (`ca74c9e`)
- `scriptLine` (04) classifies a line once; the checks (`scriptLines`) and the page (`vnParas`, which now only draws) both use it.
- The checks' kinds are unchanged. Words written without quotes are her words for stop and consent (the page already showed them as speech) and stay in action; unquoted text shaped like narration is never her words.
- Proof: 1,228 of 1,230 trail lines read identically (the two are intended); the page drew all 112 trail turns plus edge cases identically.

## Rebuild 3: `applyReply` in passes (`ef47d6a`)
- The same code in the same order, in 13 named passes sharing one turn object. The gate's "as if" check uses `visibleFams(S, id, view)` instead of swapping `S.doors`/`S.keys`/protection.
- Proof: old vs new over 1,722 cases (every trail reply plus synthetic replies hitting every tag, across 14 states): result, draft, parsed reply and the original save all identical. `qa/t-passes.js` checks statically that every pass has the names it uses.

## Rebuild 4: the stylesheet, only where provably identical (`a944db5`)
- 4 `:root` blocks → 1 token block; 14 reduced-motion blocks → 1; 20 repeated selectors merged; 2 dead declarations removed. No selector deleted: all 617 classes are written or built at run time.
- Proof: `tools/css-eq.js` compares 93 screen states × 26,120 elements × every computed property (and `::before`/`::after`, plus `@keyframes`) on iPhone, desktop and iPhone with reduced motion. 0 differences after each step; the self-check also gives 0.
- **Not done, and why:** 55 repeated selectors have a same-specificity rule in between that could style the same element, so merging them can't be proven harmless. The mood keyframe pairs (`-0`/`-1`) are how the page restarts an animation. Collapsing these into one hand-written sheet changes the look and is a design decision: a separate milestone with specimen screenshots for the owner (OWNER-DIRECTIVES), checked with `tools/css-eq.js` everywhere a change isn't meant.

## Release gate (2026-12-08, `qa/tests-r3.3.1.txt`)
`npm run check`, `node --check`, strip-verify, every t-* suite (t-r331 58/58, t-passes), audit all green (122 days), measure within ceilings, art index, ui-lines 17/17, ui-smoke 0 errors, ui-keep 5/5, ui-invite 9/9, ui-stage and ui-cinema ok; saves open and play both ways with r3.3.0. Bundle 1,157,258 → 1,153,791 bytes.

## Unverified until real iPhone play
Writer behaviour with the new profile rule (a close partner at lunch, then a charged move), the thought panel on real lines, solo scenes with the short core, and cover rising in exposed places.

## Kept or rejected from the audit
- `@WILL` checks stay (`r3.1.2-prep`). Safety arming on one charged word stays (frozen core).
- Volume 1 hooks in `src/engine` stay. Rule for Volume 2: no new story hooks in the engine, plus a count test.
- Willowbrook blueprints: a different game; JSON footer, 4-slot clock and phase packs would mean an HI rewrite.
