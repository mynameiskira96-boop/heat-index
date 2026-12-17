# START HERE (for a fresh chat or a new Claude project)

## Setting up a new Claude project
1. Create the project and paste `docs/PROJECT-INSTRUCTIONS.md` (below its line) into the project's **Instructions**.
2. Optional: upload nothing else. Every project doc now lives in this repo (`docs/`); the canon files stay in the owner's separate canon project.
3. Start the first chat with the prompt below.

## First-message prompt (paste as the first message of the new project)

```
You are picking up HEAT INDEX, my game, in a fresh project. Everything you need is in my GitHub repo mynameiskira96-boop/heat-index.

1. Attach the repo (add_repo, owner mynameiskira96-boop, repo heat-index, push access), clone it and check out the branch `core`. `main` = the live release; `core` = where work happens.
2. Read, in this order and nothing else yet: docs/START-HERE.md, docs/DEV-NOTES.md, docs/OWNER-DIRECTIVES.md, docs/OWNER-NOTES.md (skim), docs/README.md (the index). Read architecture, story and art docs only when a task needs them. Never fetch the live game page.
3. Run the gate once to prove the setup: `npm run check && node tools/strip-verify.mjs && npm test && node build.mjs --check`. The last command must say "matches the live release".
4. Confirm the live game: get_artifact on slug c878b33c-5a90-46f7-b69f-a8182b5f54cc. Its index.html sha256 must equal releases/LIVE.sha256.
5. Then tell me in a few plain lines: the live version, what's open in DEV-NOTES §3, and what you'd do next. Don't change any code until I say go.
```

## What a fresh chat should know without asking
- **Live game:** one link, slug `c878b33c-5a90-46f7-b69f-a8182b5f54cc` (https://claude.ai/artifact/Rko4vXmM5V6PQEv8tisA5Z). Always publish to the same slug with the current version as base; publish `dist/index.html` only (the art files stay); read back the sha256. Details: `DEV-NOTES.md` §0 and §2, `BUILD-IDENTITY.md`.
- **Beta:** none right now. For a big change, make a new beta artifact. A beta copy has its own art blobs, so the page's art ids must be remapped to the beta's (read the beta's file list, map old blob ids to new ones). Delete the beta once the change is live (the owner approves each delete).
- **The build:** `npm run check` builds `dist/index.html` from `src/` and strips comments; comment-only edits never change the shipped page. `node build.mjs --check` must equal `releases/LIVE.sha256` on `main`.
- **The gate:** `npm test` (21 suites, includes the dead-code check: unread code, data, save fields or CSS fail it), `npm run measure` (prompt sizes vs the live release), `npm run audit` (all 122 days, zero calls; slow, run it in the background; needs `node qa/extract.mjs releases/heat-index-r5.2.0.html dist/base` first), page tests in `qa/ui-*.js`.
- **Git:** commit on `core`, merge to `main` (fast-forward) only at a live release. Commit messages end with the attribution lines the session gives. Outside reviewers are audit-only (`AGENTS.md`).
- **The owner:** nontechnical, plays on an iPhone inside the Claude app. Plain words; one root-cause diagnosis and a go-ahead before any non-trivial change; report what changed, what was deleted, prompt and bundle deltas, and what is unverified until iPhone play.
- **Releases archive:** `releases/` holds the live page and one rollback, `SHA256SUMS`, `LIVE.sha256`, `LIVE-FILES.txt` (the artifact's 510 own files; the platform's cap is 512, so new art goes to the asset store).
- **Owner trails:** the owner exports a debug trail (JSON) from the page; a trail that shows a bug becomes a fixture in `qa/fixtures/` (prompts removed) and a replay test.
