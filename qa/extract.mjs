// node qa/extract.mjs [page.html] [outdir]: cut a page into page-script.js (for node --check) and engine.cjs (the engine for Node tests:
// everything before `const IO = (() =>`, plus module.exports). Defaults: dist/index.html → dist/.
import fs from 'node:fs'; import path from 'node:path';
const page = process.argv[2] || 'dist/index.html', out = process.argv[3] || path.dirname(page);
const h = fs.readFileSync(page, 'utf8'); const gi = h.indexOf('const GAME'); const si = h.lastIndexOf('<script>', gi) + '<script>'.length; const se = h.indexOf('</script>', gi);
if (gi < 0 || si < 8 || se < 0) throw new Error('no game script in ' + page);
const script = h.slice(si, se); const cut = script.indexOf('const IO = (() =>'); if (cut < 0) throw new Error('no IO cut in ' + page);
fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'page-script.js'), script);
fs.writeFileSync(path.join(out, 'engine.cjs'), script.slice(0, cut) + '\nmodule.exports={E,GAME};\n');
console.log(page, '→', path.join(out, 'page-script.js'), script.length, 'chars;', path.join(out, 'engine.cjs'), cut, 'chars');
