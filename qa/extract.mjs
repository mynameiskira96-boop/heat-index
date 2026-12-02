// node qa/extract.mjs [page.html] [outdir]: cut a page into page-script.js (for node --check) and engine.cjs (the engine for Node tests:
// everything before `const IO = (() =>`, plus module.exports). Defaults: dist/index.html → dist/.
import fs from 'node:fs'; import path from 'node:path';
const page = process.argv[2] || 'dist/index.html', out = process.argv[3] || path.dirname(page);
const h = fs.readFileSync(page, 'utf8'); const gi = h.indexOf('const GAME'); const si = h.lastIndexOf('<script>', gi) + '<script>'.length; const se = h.indexOf('</script>', gi);
if (gi < 0 || si < 8 || se < 0) throw new Error('no game script in ' + page);
const script = h.slice(si, se); const cut = script.indexOf('const IO = (() =>'); if (cut < 0) throw new Error('no IO cut in ' + page);
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'page-script.js'), script);
let eng = script.slice(0, cut);
{ /* r3.1.1 (lean audit A9): the data check that never runs in the page lives in qa/validate-game.js; the tests' engine gets it back (E.validateGame), only when the page does not carry its own (r3.1.0 and older do) */
  const vg = new URL('./validate-game.js', import.meta.url); const at = eng.lastIndexOf('\nreturn { bump, ');
  if (!/\nfunction validateGame\(/.test(eng) && fs.existsSync(vg)) { if (at < 0) throw new Error('no engine return in ' + page); eng = eng.slice(0, at) + '\n' + fs.readFileSync(vg, 'utf8') + '\nreturn { validateGame, lifeCheck, ' + eng.slice(at + '\nreturn { '.length); } }
fs.writeFileSync(path.join(out, 'engine.cjs'), eng + '\nmodule.exports={E,GAME};\n');
console.log(page, '→', path.join(out, 'page-script.js'), script.length, 'chars;', path.join(out, 'engine.cjs'), cut, 'chars');
