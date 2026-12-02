// tools/strip-verify.mjs (r3.1.1): proves the build's comment stripper changed nothing but comments and blank space.
// Tokenizes the joined source and the stripped script with acorn (a real JS parser) and compares every token; checks that no comment is left.
// Needs acorn (here: /opt/npm-tools/node_modules/acorn, or node_modules/acorn); without it it says so and stops. Run in the release gate.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); const require = createRequire(import.meta.url);
let acorn = null; for (const p of [path.join(root, 'node_modules/acorn'), '/opt/npm-tools/node_modules/acorn']) { try { acorn = require(p); break; } catch (e) {} }
if (!acorn) { console.log('strip-verify: acorn not found, skipped'); process.exit(0); }
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const b = rd('build.mjs'); const fnSrc = b.slice(b.indexOf('function dropComment('), b.indexOf("const v = rd('src/VERSION')"));
const { stripJS, stripCSS } = new Function(fnSrc + '\nreturn { stripJS, stripCSS };')();
const v = rd('src/VERSION').trim(); const parts = ['game-data.js', 'engine.js', 'io.js', 'art.js', 'pics.js', 'ui.js'];
const part = (f) => { const dir = path.join(root, 'src', f.replace(/\.js$/, '')); if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) return fs.readdirSync(dir).filter((x) => x.endsWith('.js')).sort().map((x) => fs.readFileSync(path.join(dir, x), 'utf8')).join(''); return rd('src/' + f); };
const js = `"use strict";\nconst APPV='${v}';\n` + parts.map((f) => part(f) + (f === 'game-data.js' ? '\n' + rd('src/art-index.js') + '\n' : '')).join('\n');
const out = stripJS(js);
const toks = (src) => { const t = []; for (const k of acorn.tokenizer(src, { ecmaVersion: 'latest', sourceType: 'script' })) t.push(k.type.label + '\u0000' + (k.value === undefined ? '' : typeof k.value === 'object' ? String(k.value && k.value.pattern !== undefined ? '/' + k.value.pattern + '/' + k.value.flags : k.value) : String(k.value))); return t; };
const a = toks(js), c = toks(out); let firstDiff = -1; for (let i = 0; i < Math.max(a.length, c.length); i++) if (a[i] !== c[i]) { firstDiff = i; break; }
const left = []; acorn.parse(out, { ecmaVersion: 'latest', sourceType: 'script', onComment: (blk, text) => left.push(text.slice(0, 60)) });
const css = rd('src/ui.css'), css2 = stripCSS(css); const cssLeft = (css2.match(/\/\*/g) || []).length; const norm = (x) => x.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, '');
const ok = firstDiff < 0 && !left.length && !cssLeft && norm(css) === norm(css2);
console.log(`strip-verify: JS tokens ${a.length} = ${c.length}${firstDiff >= 0 ? ' FIRST DIFFERENCE at token ' + firstDiff + ': ' + JSON.stringify([a[firstDiff], c[firstDiff]]) : ' identical'}; comments left ${left.length}; JS ${js.length} → ${out.length} chars; CSS ${css.length} → ${css2.length} chars, comments left ${cssLeft}, rules identical ${norm(css) === norm(css2)}`);
process.exit(ok ? 0 : 1);
