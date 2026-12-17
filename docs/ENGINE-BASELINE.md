# ENGINE BASELINE (game-agnostic, v1.4)

*(Project doc `02-ENGINE-BASELINE.md`. Binding architecture rules; where OWNER-DIRECTIVES or DEV-NOTES record a later owner call, that call wins.)*

Architecture rules for a live-written interactive-fiction game delivered as one HTML page. Derived from Level Zero (r1–r9), including its known weak spots, which are fixed here from day one. "MUST" = do it unless you tell the user why not.

v1.1 (2026-11-13, owner-approved): §1 allows the page's own image files next to it (character art), still nothing from outside.
v1.2 (2026-11-16, owner-approved: "use Sora more is a yes for videos"): §1 allows the page's own **video** files as well (short muted loops for ambience, living places and transitions). Still nothing from outside. Video is decoration only: it never carries story information, and it is off under Reduce Motion and the Motion setting.
v1.3 (2026-11-18, owner-approved: "you can remove the old saves, we will start a fresh game"): §3 one proven history per save slot (clean break). The previous release must still read the candidate's saves (rollback); saves from before the break are not migrated into a history.
v1.4 (2026-11-27, owner-approved: "do what makes sense"): brought in line with how the game is built and tested now. §1 adds one owner per fact and one door per change (OWNER-DIRECTIVES §8, ARCHITECTURE-WORLD); §2's machine-line examples drop `HERE` (removed by the roster rule) and add `PLAN`; §8 replaces the mutant-per-safeguard gate with module and replay tests (OWNER-DIRECTIVES §2.5); §9 builds from source plus a patch archive instead of patching the previous page.

## 1. Shape of the page
- One HTML page (CSS, then one script) plus, where needed, its own image and video files published beside it in the same artifact and loaded by relative path. Nothing from outside: no network fonts, libraries, remote images or remote video. The page must still work, with fallbacks (a still image or the drawn art), if an image or video fails to load. Video is muted, loops, pauses when the page is hidden, and is off under Reduce Motion and the in-game Motion setting.
- **Engine and game data are separate from day one.** One `GAME` object holds everything story-specific: characters, places, routines, fixed points (scripted beats), gates, canon library, event tables, intimate notes, UI words. The engine code never names a character or place directly. (Level Zero mixed them; extraction was put off as backlog.) Image tables are generated from the art folder at build time, never hand-kept.
- **One owner per fact, one door per change (v1.4).** Each world fact (who is where, what is on a day, travel, time passing, money, standing, rapport, messages) has one module that decides it; every view and the prompt read that module; every change, whatever its source (a tap, a written option, a writer machine line, the phone, typed input), goes through one action function with one validator. Two places deciding one fact is a defect. Details: `ARCHITECTURE-WORLD.md`.
- A version marker `const APPV='rN'` that matches the release number.
- Mobile first: check at 393×852 (and 393×739, the Claude app's play area). Contrast ≥ 4.5:1.
- Before using storage or model calls, check the artifact's capabilities (describe_capabilities) and use what the platform offers. Don't guess APIs. Treat everything the platform returns as read-only: copy before changing it.

## 2. The turn loop
`act → build prompt → model call → parse → check → (one retry) → apply → log → persist → draw`
- **Build:** the prompt is made of sections with fixed budgets: system rules, characters present, canon for this scene, director notes, world state + memory, last-beat excerpt, player action, output format. Its size is capped and MUST NOT grow with save length. Measure prompt size per release (a `measure-prompts` script).
- **Parse:** the model returns prose with speaker tags + machine lines (e.g. `MOVE`, `MEM`, `PLACE`, `PLAN`, `XP` …) + a menu block. Document the contract in DEV-NOTES. Who is present is never a machine line: the engine records it at each scene or slot change (roster rule).
- **Check:** safety and canon checks run on the prose, the options, **every machine line** and the **live streaming preview** (rejected text must never appear on screen). Level Zero missed side lines until r8.
- **Repair before retry:** fix formatting slips locally (missing menu, bad tag, a loosely quoted memory) instead of paying for a new call. At most one retry for content failures.
- **Apply** only through one function that enforces every rule (caps, gates, presence). The model proposes; the engine decides.
- Count model calls and retries; show a small usage card.

## 3. State and saves
- One state object `S` with a format version `S.v`. Settings live in `S.set`.
- **Compatibility rule:** never remove or rename a field, never change its type. Add a field only when the previous release is proven (by test) to read, rewind and play a save that has it; record it in `ADDED = {version: [fields]}`. `load()` merges defaults (`fresh()`) and migrates. *(Superseded by the owner, r5: one schema per release; a save of another schema is refused and cleared, never migrated.)*
- **Rewind snapshot = the whole state** minus log, settings and save metadata, taken automatically. Never a hand-kept field list (Level Zero's list was a standing risk: one missed field means a broken rewind).
- Log entries hold: choice, prose, options, tags, the snapshot (last ~12 only), memory added that beat.
- **Device save** after every choice. **Warn the player** when device storage nears its limit, and offer a backup. (Level Zero filled up silently.)
- **Cloud save** (if offered): save writes are serialized; the cloud state carries a timestamp and a hash of the log head, so state and log can't silently disagree. Write log chunks first, then the state doc that points to them; on load, ignore chunks the state doesn't point to.
- **Two devices/tabs:** at open, load the newer save once; before each write, check the cloud is still at the version this device last saw; if not, show a "Newer game on another device" card (load it / keep this one). Never overwrite silently. Don't rely on device clocks alone: prefer a counter (save number) over timestamps.
- **One proven history per slot (v1.3):** every cloud save carries a unique write id, recorded both on the cloud head and in the game. A save joins the cloud copy only when both ids exist and match; a head or a game without one is unproven and goes to the player's choice, never joined by its save number. Missing pages are recovered only from the very save they came from.
- **Backups:** Full backup export, restore with validation (reject a damaged or foreign file with a clear message).

## 4. Rules: binding vs guidance
- Every rule in canon is classified (see 04-CANON-GUIDE): **LAW** (MUST be enforced in code and tested), **CANON** (facts the prompt states; code enforces them where cheap), **GUIDE** (creative direction, prompt only).
- Keep an **enforcement table** in DEV-NOTES or CANON-INDEX: rule → where enforced (code / prompt / both) → test ID. Anything LAW and prompt-only is a defect.
- Typical code-enforced rules: scripted beats in order and only when staged; arrival/unlock conditions; who may be present; place movement limits; stat caps per day; relationship tiers and their requirements; knowledge gates (names/secrets not spoken before their condition); safety checks.
- Canon library entries: LAW entries are never cut for budget; each entry's `when()` condition MUST be trivial and wrapped so an error never silently drops a LAW entry.

## 5. Memory and world consistency
- **Append-only memory ledger**, written per beat, exact under rewind.
- **Per-character knowledge from day one:** each memory records who witnessed or was told it. The prompt only gives a character what she knows. (Level Zero had one global ledger, so a character could "know" a scene she missed.)
- Prompt memory = open threads (capped) + entries relevant to who's present + recent ones, all within budget.
- World state (time, place, who's where, routines) is computed by the engine, not remembered by the model.

## 6. Replayability and character autonomy (derived, not stored)
- **Seed** per playthrough (e.g. a hash of the first scene). `rr(key)` = hash with a strong mixer → [0,1). All variation comes from `rr`, so it's identical on rewind and needs no new save fields.
- Per-character **day aims** (her own small goals, from her character card), **seekers** (she comes looking for the player sometimes), **routine variation** within her own places, **shuffled small events** (each once per cycle), and a **freshness list** (recent openings and verbs to avoid).
- Autonomy rules: characters act on their own wants; they never become props that wait for the player. Scripted beats stay fixed.

## 7. Efficiency without losing quality
- Prompt budget per section; measure every release; report the change in tokens.
- No new model call without measuring cost and asking the user.
- Zero-call features where possible (hints/summaries from state, not the model).
- A "beat length" setting (Short cuts output ~1/3); output is the main variable cost.
- Cache nothing that makes rewind or replay inexact.

## 8. Checks before a release (v1.4)
- **Always:** the page script passes `node --check`; save compatibility both ways (the previous release reads, rewinds and plays the candidate's saves, and vice versa); the module tests and the replay tests built from real owner trails pass; the version matches; prompt size is measured.
- **A test for every bug fixed,** built from the real text where there is one, and **a test for every module change** (an equivalence run against the previous release when behaviour changes on purpose, with the differences listed as intended).
- **Harness:** loads the page headless with a fake model and fake storage, which return frozen data like the real platform.
- **The legacy suite** (`run-qa.js candidate.html --expect rN --baseline live.html`) runs once per release for save compatibility and to catch new failures against the previous release; its old intended failures are listed in DEV-NOTES.
- **Mutants** (deliberately broken copies of a safeguard) only when the owner asks, or once for a new safety check whose behaviour can't be shown by a real replay case. Scripted gates prove a check fires on what it was built for, not that real scenes play through (OWNER-DIRECTIVES §1, §2.5).
- **Known blind spots to cover when touched:** streamed replies arriving in pieces, cloud latency/ordering, very long saves (1,000+ scenes speed test, CPU ×4), rewind of every field, storage-full behaviour.
- Keep testing light: one run of the checks per release; real play is the test.

## 9. Building and releasing (v1.4)
- Build each release from the source in the repository plus the archive's source patch since the last commit; the rebuild MUST reproduce the live page's sha256 exactly (proven at every release).
- **Private release archive** (an artifact): `releases/` (live + one rollback), `qa/` (what was checked), `source/` (patches and source bundle as .txt), and the art the build uses. *(Now: the repo's `releases/` folder holds live + rollback; `node build.mjs --check` proves the rebuild.)*
- Release: checks pass → archive candidate → publish to the live slug with base_version → read back → confirm sha256 → record in DEV-NOTES.
- Rollback: republish the previous release. Data damage: Restore from a backup.

## 10. Content order
Opening + first arc first, fully playable and tested. Then later arcs one at a time. Group scenes, branches and combos only after the core loop is stable.
