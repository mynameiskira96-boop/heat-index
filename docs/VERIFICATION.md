# READY FOR ISOLATED PLAYTEST

Draft PR #2 is based on main `107948b08c630ab02c01d8bdd223e76f9e6aff0b`. The build was reproduced from code commit `426fbf06e609a70044420a134d5dc939782e48dc`. [Draft PR #2](https://github.com/mynameiskira96-boop/heat-index/pull/2)

## Release checks

| Node | QA | Mutations | r2.3.19 saves both ways | r2.3.20 saves both ways | Short and long sims |
|---|---:|---:|---|---|---|
| v22.23.5 | 556/556 | 782/782 caught | PASS | PASS | PASS |
| v24.22.1 | 556/556 | 782/782 caught | PASS | PASS | PASS |

Commands from `hi/`. The QA runner used r2.3.19 as the Node 22 baseline and the preserved r2.3.20 page as the Node 24 baseline. I separately ran the opposite pairs through the same compatibility code.

```sh
npm run check
node qa/run-qa.js dist/heat-index-r2.3.20.html --expect r2.3.20 --baseline releases/heat-index-RELEASE.html --workers 1
npm run sims
node qa/run-qa.js dist/heat-index-r2.3.20-preview.html --probe NONE --only H49
```

## Player-facing evidence

- The original Day 20 opening is replayed from the owner’s first captured Lab reply. r2.3.20 falsely closed Airi’s lane and the reader described a pair. The candidate kept the lane open, named the three physical people, and recorded a controlled follow-up involving both women. The probe used **3 writer calls and 1 reader** before and **2 writer calls and 2 readers** after. That is one fewer rewrite with the previously blocked action receiving its required reader. The private trail stayed out of GitHub and the build.
- The silence and cancellation tests exercise a real refusal in streamed prose, a late reply, reload, an incomplete review or a beat over the 6,500-character review limit, and a reader held while a draft is waiting. The cast and the participants are checked separately. A staged scene cannot erase an accepted phone reply or a concurrent read mark. An unrelated affirmation and an invented suffix do not prove agreement. A tagged counterfeit promise, a reference to someone else handling an item and unrelated plan dialogue stay out of state.
- Three scripted 16-turn journeys cover ordinary story, solo Lab and group Lab. They compare the selected or typed choice with the kept page and reload the result. Each took 16 writer calls and no retry or reader call for its neutral turns. Existing phone, plan, rewind and interlude checks supplement the journeys.
- At 393×739, Chromium and WebKit ran fresh Lab → typed advance → quiet refusal → reload. The Stop, At Home outfit and isolated save survived, and there was no horizontal overflow. Images used stand-ins. Separate deterministic tests exercise group After Dark eligibility, a failed image and a completion arriving after Stop.

## Size and calls

Production source added 495 lines and removed 141, a net increase of 354 lines. The increase covers the shared context, proposal evidence, staged commit, reader framing and preview isolation. The single-page build went from 942,815 bytes to 957,142 bytes. The preview is 957,162 bytes. The manifest still references 503 art files and six audio files.

Measured on identical fixed-seed states. Token estimates use the game’s character-based heuristic. They are not provider billing.

| Call | Characters before → after | Estimated input tokens before → after |
|---|---:|---:|
| story | 22,934 → 22,849 | 6,036 → 6,013 |
| lab group | 21,784 → 21,049 | 5,733 → 5,540 |
| reader | 1,304 → 1,592 | 344 → 419 |
| phone | 6,843 → 6,690 | 1,801 → 1,761 |
| interlude | 6,993 → 6,837 | 1,841 → 1,800 |
| montage | 6,143 → 6,143 | 1,617 → 1,617 |
| hub | 12,798 → 12,989 | 3,368 → 3,419 |

## Open the isolated build

Use a **new Claude Artifact**. Import the preview HTML as its `index.html` and reuse the original production art and audio at their existing relative paths. The source checkout contains placeholders for most assets. The published game’s bytes were not downloaded or changed. The preview footer reads **Isolated playtest** and its cloud capabilities are disabled. It uses locally stored test saves and Claude’s existing writer capability when the Artifact grants it.

```sh
node tools/prepare-art.js
cd hi
npm install
npm run build -- --preview
```

Preview SHA-256 `1fa9af1acac57298968c1dab7c952284f4543d0e14ed95df14af21fd05a2899c`. I rebuilt it byte for byte in a fresh checkout.

Unproven in this environment: the live writer and reader’s judgments, production art and audio decoding in the Claude iPhone app, and writing quality across a full live campaign. Existing legacy handlers for some low-risk tags still rely on their own validations. Heat pass still has a separate presentation path.
