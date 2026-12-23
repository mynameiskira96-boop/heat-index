# HEAT INDEX (r6)

An adult interactive romance drama for the Claude app. **Every character is 18 or older. Explicit sexual content.**

Yash Verma, 21, comes from Jaipur to Tokyo as the Tachibana Fellow. The dying patriarch Seiji Tachibana is about to name an heir, and Yash's grandfather was the partner Seiji betrayed in 1979. Six women, most of them spoken for by Tachibana men, and one secret that decides the company.

## Play
Open `dist/index.html` inside the Claude app (it uses the app's writer and cloud saves). Outside the app it runs with a stand-in writer that plays the story beats, which is enough to test the flow.

## Build and test
```
npm test        # builds dist/ then runs the engine tests
npm run build   # builds dist/index.html and dist/engine.cjs only
npm run smoke   # headless phone-size play-through of the built page (needs Playwright)
```

## Where things live
| Folder | Owns |
| --- | --- |
| `src/data/` | The story as data: cast, places, acts, every scene (storylets), the frozen safety word lists, the art index |
| `src/engine/` | The rules: save ledger, arithmetic, what can happen now, safety checks, the writer brief and parser |
| `src/platform/` | The Claude app: writer calls, saves, picture loading |
| `src/ui/` | The screens |
| `docs/` | Story bible, architecture, safety, art still needed |

Start with `CLAUDE.md` for working rules and `docs/STORY-BIBLE.md` for the story.
