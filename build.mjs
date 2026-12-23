/* Builds dist/index.html (the game page) and dist/engine.cjs (data + engine, for the tests) from src/.
   Order matters: data first, then the engine, then the platform and the screens. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const DATA = ['src/data/lexicon.js', 'src/data/style.js', 'src/data/cast.js', 'src/data/places.js', 'src/data/story.js', 'src/data/routes.js', 'src/data/secrets.js', 'src/data/harem.js', 'src/data/town.js', 'src/data/dreams.js', 'src/data/flings.js', 'src/data/fantasies.js', 'src/data/games.js', 'src/data/voices.js', 'src/data/heat.js', 'src/data/kinks.js', 'src/data/shared.js', 'src/data/labs.js', 'src/data/plays.js', 'src/data/world.js', 'src/data/art-index.js', 'src/data/art-urls.js'];
const ENGINE = ['src/engine/core.js', 'src/engine/ledger.js', 'src/engine/rules.js', 'src/engine/expand.js', 'src/engine/world.js', 'src/engine/games.js', 'src/engine/director.js', 'src/engine/labs.js', 'src/engine/voice.js', 'src/engine/heat.js', 'src/engine/memory.js', 'src/engine/safety.js', 'src/engine/style.js', 'src/engine/writer.js'];
const PAGE = ['src/platform/pics.js', 'src/platform/io.js', 'src/ui/dom.js', 'src/ui/stage.js', 'src/ui/type.js', 'src/ui/screens.js', 'src/ui/scene.js', 'src/ui/app.js'];

const version = read('src/VERSION').trim();
const head = `var HI = globalThis.HI = globalThis.HI || {}; var GAME = globalThis.GAME = globalThis.GAME || {}; HI.VERSION = ${JSON.stringify(version)};\n`;
const join = (files) => files.map((f) => `/* ---- ${f} ---- */\n${read(f)}\n`).join('');

const engine = head + join(DATA) + join(ENGINE);
const script = engine + join(PAGE);
const page = read('src/shell.html')
  .replace('/*STYLE*/', () => read('src/style.css'))
  .replace('/*SCRIPT*/', () => script.replace(/<\/script/gi, '<\\/script'));

mkdirSync(new URL('dist/', import.meta.url), { recursive: true });
writeFileSync(new URL('dist/index.html', import.meta.url), page);
writeFileSync(new URL('dist/engine.cjs', import.meta.url), engine + '\nmodule.exports = HI;\n');
const sha = createHash('sha256').update(page).digest('hex');
console.log(`dist/index.html ${version} ${page.length} bytes sha256 ${sha}`);
