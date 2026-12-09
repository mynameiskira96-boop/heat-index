// Dead-code finder: node tools/dead-code.mjs [--css]  (exit 1 when anything is found)
// Parses the page's script as the build assembles it (src/ only; tests do not count as use) and lists:
//   functions and constants never referenced; exported names nothing outside their module uses; GAME keys written but never read;
//   with --css, class selectors in ui.css that no script or the shell can produce. Always: names used that nothing declares.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url); const acorn = require('/opt/npm-tools/node_modules/acorn'); const walk = require('/opt/npm-tools/node_modules/acorn-walk');
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'); const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const part = (f) => { const dir = path.join(root, 'src', f.replace(/\.js$/, '')); return fs.existsSync(dir) && fs.statSync(dir).isDirectory() ? fs.readdirSync(dir).filter((x) => x.endsWith('.js')).sort().map((x) => fs.readFileSync(path.join(dir, x), 'utf8')).join('\n') : rd('src/' + f); };
const js = ['game-data.js', 'art-index.js', 'engine.js', 'io.js', 'art.js', 'pics.js', 'ui.js'].map(part).join('\n');
const ast = acorn.parse(js, { ecmaVersion: 'latest', sourceType: 'script' });
const MODULES = ['E', 'UI', 'IO', 'ART', 'PICS', 'CIN', 'STAGE'];

const decls = new Map(); // name -> [{start, kind}]
const refs = new Map(); // name -> count (identifier uses other than its own declaration)
const memberUse = new Map(); // "M.name" -> count, for M in MODULES (outside its own export list)
const exportsOf = new Map(); // module -> Set(names)
const gWrite = new Map(), gRead = new Map(); const bump = (m, k) => m.set(k, (m.get(k) || 0) + 1);
const declIds = new Set();
walk.ancestor(ast, {
  FunctionDeclaration(n) { if (n.id) { declIds.add(n.id); (decls.get(n.id.name) || decls.set(n.id.name, []).get(n.id.name)).push({ start: n.start, kind: 'function' }); } },
  VariableDeclarator(n, anc) { if (n.id.type === 'Identifier') { declIds.add(n.id); (decls.get(n.id.name) || decls.set(n.id.name, []).get(n.id.name)).push({ start: n.start, kind: 'const' }); }
    if (n.id.type === 'Identifier' && MODULES.includes(n.id.name) && n.init && n.init.type === 'CallExpression') { // const E = (() => { ... return { a, b } })();
      const fn = n.init.callee; const body = fn.body && fn.body.body; const ret = body && body.find((s) => s.type === 'ReturnStatement' && s.argument && s.argument.type === 'ObjectExpression');
      if (ret) { const set = new Set(); for (const p of ret.argument.properties) if (p.key) set.add(p.key.name || p.key.value); exportsOf.set(n.id.name, { set, start: ret.start, end: ret.end }); } } },
});
walk.full(ast, (n) => {
  if (n.type === 'Identifier' && !declIds.has(n)) bump(refs, n.name);
  if (n.type === 'MemberExpression' && !n.computed && n.object.type === 'Identifier' && n.property.type === 'Identifier') {
    if (MODULES.includes(n.object.name)) bump(memberUse, n.object.name + '.' + n.property.name);
    if (n.object.name === 'G' || n.object.name === 'GAME') bump(gRead, n.property.name); }
  if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed && n.left.object.type === 'Identifier' && (n.left.object.name === 'G' || n.left.object.name === 'GAME')) { bump(gWrite, n.left.property.name); }
});
// (acorn-walk never visits a non-computed member property or property key, so "x.foo" and "{ foo: 1 }" are not uses of a function named foo.)
// An assignment target G.foo = … was counted as a read above; take it back.
walk.full(ast, (n) => { if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && !n.left.computed && (n.left.object.name === 'G' || n.left.object.name === 'GAME')) gRead.set(n.left.property.name, (gRead.get(n.left.property.name) || 0) - 1); });
const inExport = new Map(); for (const [m, ex] of exportsOf) for (const nm of ex.set) bump(inExport, nm);

const out = { unused: [], exportOnly: [], gameKeys: [], css: [], undeclared: [] };
const IGNORE = new Set(['GAME', 'APPV', ...MODULES]);
for (const [name, ds] of decls) { if (IGNORE.has(name)) continue; const r = (refs.get(name) || 0) - (inExport.get(name) || 0);
  const exported = [...exportsOf].filter(([, ex]) => ex.set.has(name)).map(([m]) => m);
  const outside = exported.reduce((a, m) => a + (memberUse.get(m + '.' + name) || 0), 0);
  if (r <= 0 && !outside) (exported.length ? out.exportOnly : out.unused).push(name); }
for (const [m, ex] of exportsOf) for (const nm of ex.set) if (!decls.has(nm) && !(memberUse.get(m + '.' + nm))) { const r = refs.get(nm) || 0; if (r <= (inExport.get(nm) || 0)) out.exportOnly.push(m + '.' + nm + ' (no declaration of that name)'); }
for (const [k] of gWrite) if ((gRead.get(k) || 0) <= 0) out.gameKeys.push('G.' + k);
if (process.argv.includes('--css')) {
  const css = rd('src/ui.css').replace(/\/\*[\s\S]*?\*\//g, '').replace(/url\([^)]*\)/g, ''); const shell = rd('src/shell.html');
  const classes = new Set(); for (const m of css.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) classes.add(m[1]);
  const text = js + '\n' + shell;
  const dyn = new Set(); const tail = (v) => (String(v).match(/[\w-]+$/) || [''])[0]; /* a class built in code: 'm-' + mood, `k${c}`, ' walk' + n */
  walk.full(ast, (n) => { if (n.type === 'TemplateLiteral') n.quasis.slice(0, n.expressions.length).forEach((q) => { const t = tail(q.value.cooked); if (t) dyn.add(t); });
    if (n.type === 'BinaryExpression' && n.operator === '+' && n.left.type === 'Literal' && typeof n.left.value === 'string') { const t = tail(n.left.value); if (t) dyn.add(t); }
    if (n.type === 'BinaryExpression' && n.operator === '+' && n.left.type === 'BinaryExpression' && n.left.right.type === 'Literal' && typeof n.left.right.value === 'string') { const t = tail(n.left.right.value); if (t) dyn.add(t); } });
  for (const c of classes) { const re = new RegExp('(^|[^\\w-])' + c.replace(/[-]/g, '\\-') + '([^\\w-]|$)'); if (re.test(text)) continue;
    if ([...dyn].some((p) => c.length > p.length && c.startsWith(p) && (p.endsWith('-') ? /^[\w-]+$/ : /^(\d+|[A-Z])$/).test(c.slice(p.length)))) continue; out.css.push('.' + c); } }
{ /* undeclared: a name used that nothing declares (a deleted function still called is a crash on the page) */
  const bound = new Set(); const bindPat = (p) => { if (!p) return; if (p.type === 'Identifier') bound.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((q) => bindPat(q.type === 'RestElement' ? q.argument : q.value)); else if (p.type === 'ArrayPattern') p.elements.forEach(bindPat); else if (p.type === 'AssignmentPattern') bindPat(p.left); else if (p.type === 'RestElement') bindPat(p.argument); };
  walk.full(ast, (n) => { if (n.type === 'VariableDeclarator') bindPat(n.id); if (/Function/.test(n.type)) { if (n.id) bound.add(n.id.name); n.params.forEach(bindPat); } if (n.type === 'CatchClause') bindPat(n.param); if (n.type === 'ClassDeclaration' && n.id) bound.add(n.id.name); });
  const shellNames = [...rd('src/shell.html').matchAll(/\b(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)/g)].map((m) => m[1]);
  const BROWSER = 'window document navigator localStorage sessionStorage location history requestAnimationFrame cancelAnimationFrame getComputedStyle matchMedia innerWidth innerHeight devicePixelRatio Image Audio AudioContext webkitAudioContext HTMLElement Element Node CustomEvent Event MutationObserver ResizeObserver IntersectionObserver FileReader alert confirm screen visualViewport indexedDB CSS DOMParser createImageBitmap scrollTo addEventListener removeEventListener open close getSelection self top OffscreenCanvas HTMLCanvasElement PointerEvent speechSynthesis SpeechSynthesisUtterance Notification caches isSecureContext DOMException Path2D ImageData'.split(' ');
  const known = new Set([...Object.getOwnPropertyNames(globalThis), ...BROWSER, ...shellNames, 'undefined', 'arguments', 'APPV', 'PREVIEW']); /* APPV: build.mjs writes it; PREVIEW: set by a preview host, read with typeof */
  const miss = new Map(); walk.full(ast, (n) => { if (n.type === 'Identifier' && !declIds.has(n) && !bound.has(n.name) && !known.has(n.name)) bump(miss, n.name); });
  /* acorn-walk visits labels and shorthand keys as identifiers too; those are bound or never used here */
  out.undeclared = [...miss.keys()]; }
let n = 0; for (const [k, v] of Object.entries(out)) if (v.length) { n += v.length; console.log(`${k} (${v.length}): ${v.sort().join(', ')}`); }
console.log(n ? `\n${n} finding(s)` : 'dead-code: none found'); process.exit(n ? 1 : 0);
