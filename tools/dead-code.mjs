// Dead-code finder: node tools/dead-code.mjs [--css]  (exit 1 when anything is found)
// Parses the page's script as the build assembles it (src/ only; tests do not count as use) and lists:
//   functions and constants never referenced; exported names nothing outside their module uses; GAME keys written but never read;
//   with --css, class selectors in ui.css that no script or the shell can produce. Always: names used that nothing declares;
//   data fields (keys of the story data's records) that no code reads; save fields (keys of the saved state) written but never read.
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

const out = { unused: [], exportOnly: [], gameKeys: [], css: [], undeclared: [], dataFields: [], saveFields: [] };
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

{ /* data fields: a key of a record in the story data that nothing reads. Map keys (ids, codes) are skipped: an object is a map
     when code indexes it by a computed key or iterates it (Object.keys/entries/values, for…in). */
  const dataSrc = part('game-data.js'); const dataAst = acorn.parse(dataSrc, { ecmaVersion: 'latest', sourceType: 'script' });
  const codeSrc = ['art-index.js', 'engine.js', 'io.js', 'art.js', 'pics.js', 'ui.js'].map(part).join('\n');
  const codeAst = acorn.parse(codeSrc, { ecmaVersion: 'latest', sourceType: 'script' });
  const read = new Set();
  const lastName = (e) => !e ? null : e.type === 'Identifier' ? e.name : e.type === 'MemberExpression' && !e.computed ? e.property.name : e.type === 'LogicalExpression' ? lastName(e.left) : null;
  const maps = new Set(); const isMapUse = (n) => {
    if (n.type === 'MemberExpression' && n.computed && !(n.property.type === 'Literal' && typeof n.property.value === 'number')) { const m = lastName(n.object); if (m) maps.add(m); }
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Object' && /^(keys|entries|values|assign)$/.test(n.callee.property.name) && n.arguments[0]) { const m = lastName(n.arguments[n.callee.property.name === 'assign' ? 1 : 0]); if (m) maps.add(m); }
    if (n.type === 'ForInStatement') { const m = lastName(n.right); if (m) maps.add(m); } };
  const readsIn = (ast, isData) => walk.full(ast, (n) => { isMapUse(n);
    if (n.type === 'MemberExpression') { if (!n.computed && n.property.type === 'Identifier') read.add(n.property.name); else if (n.property.type === 'Literal') read.add(String(n.property.value)); }
    if (n.type === 'ObjectPattern') n.properties.forEach((q) => q.key && read.add(q.key.name || q.key.value));
    if (!isData && n.type === 'Literal' && typeof n.value === 'string' && /^[A-Za-z_]\w*$/.test(n.value)) read.add(n.value); /* r[k] over a list of names */
    if (n.type === 'BinaryExpression' && n.operator === 'in' && n.left.type === 'Literal') read.add(String(n.left.value)); });
  readsIn(codeAst, false); readsIn(dataAst, true); /* functions inside the data read their own records too */
  const alias = new Map(); for (const a of [codeAst, dataAst]) walk.full(a, (n) => { if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init) { const m = lastName(n.init); if (m) alias.set(n.id.name, m); } });
  for (const [x, m] of alias) if (maps.has(x)) maps.add(m); /* const F = G.fam; F[f] */
  const found = new Map(); const ids = new Set(); /* a key of any map is an id (a family code, a char id) wherever it appears */
  const visit = (obj, owner) => { /* owner: the key or G name this object literal is stored under */
    const isMap = owner && maps.has(owner);
    for (const p of obj.properties) { if (p.type !== 'Property' || p.computed) continue; const k = p.key.name ?? p.key.value; if (typeof k !== 'string') continue;
      if (isMap) ids.add(k); else if (/^[A-Za-z_]\w*$/.test(k) && !read.has(k)) bump(found, k);
      walkVal(p.value, maps.has(k) || !isMap ? k : owner + '[]'); } };
  const walkVal = (v, owner) => { if (!v) return; if (v.type === 'ObjectExpression') visit(v, owner); else if (v.type === 'ArrayExpression') v.elements.forEach((e) => walkVal(e, owner + '[]'));
    else if (v.type === 'CallExpression') v.arguments.forEach((a) => walkVal(a, owner)); };
  walk.full(dataAst, (n) => { if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression' && n.left.object.name === 'G') walkVal(n.right, n.left.property.name);
    if (n.type === 'VariableDeclarator' && n.init) { if (n.init.type === 'ObjectExpression' || n.init.type === 'ArrayExpression') walkVal(n.init, n.id.name);
      if (/Function/.test(n.init.type) && n.init.body && n.init.body.type === 'CallExpression') walkVal(n.init.body, n.id.name); } });
  out.dataFields = [...found.keys()].filter((k) => !ids.has(k)); }
{ /* save fields: a key the saved state carries (fresh() and every S.… / sc.… / r.… assignment) that nothing ever reads */
  const engineSrc = part('engine.js'); const eAst = acorn.parse(engineSrc, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true });
  const written = new Set(); const readK = new Set(); const targets = new WeakSet();
  const ln = (e) => !e ? null : e.type === 'Identifier' ? e.name : e.type === 'MemberExpression' && !e.computed ? e.property.name : e.type === 'LogicalExpression' ? ln(e.left) : null;
  const smaps = new Set(); walk.full(ast, (n) => { if (n.type === 'MemberExpression' && n.computed && !(n.property.type === 'Literal' && typeof n.property.value === 'number')) { const m = ln(n.object); if (m) smaps.add(m); }
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Object' && /^(keys|entries|values)$/.test(n.callee.property.name) && n.arguments[0]) { const m = ln(n.arguments[0]); if (m) smaps.add(m); } });
  const freshKeys = (obj, isMap) => { for (const p of obj.properties) { if (p.type !== 'Property' || p.computed) continue; const k = p.key.name ?? p.key.value; if (!isMap) written.add(k); const v = p.value.type === 'CallExpression' && p.value.arguments[0] && p.value.arguments[0].type === 'ObjectExpression' ? p.value.arguments[0] : p.value; if (v.type === 'ObjectExpression') freshKeys(v, smaps.has(k)); } };
  walk.full(eAst, (n) => { if (n.type === 'FunctionDeclaration' && n.id.name === 'fresh') walk.full(n, (m) => { if (m.type === 'ReturnStatement' && m.argument && m.argument.type === 'ObjectExpression') freshKeys(m.argument, false); });
    if (n.type === 'AssignmentExpression' && n.left.type === 'MemberExpression') { if (!n.left.computed) { targets.add(n.left); if (n.operator === '=') written.add(n.left.property.name); }
      if (n.operator === '=' && n.right.type === 'ObjectExpression' && !smaps.has(ln(n.left.computed ? n.left.object : n.left))) freshKeys(n.right, false); }
    if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Object' && n.callee.property.name === 'assign' && n.arguments[0] && n.arguments[0].type !== 'ObjectExpression') n.arguments.slice(1).forEach((a) => a.type === 'ObjectExpression' && freshKeys(a, false)); });
  walk.full(ast, (n) => { if (n.type === 'MemberExpression' && !targets.has(n)) { if (!n.computed) readK.add(n.property.name); else if (n.property.type === 'Literal') readK.add(String(n.property.value)); }
    if (n.type === 'AssignmentExpression' && n.operator !== '=' && n.left.type === 'MemberExpression' && !n.left.computed) readK.add(n.left.property.name);
    if (n.type === 'UpdateExpression' && n.argument.type === 'MemberExpression' && !n.argument.computed) readK.add(n.argument.property.name);
    if (n.type === 'ObjectPattern') n.properties.forEach((q) => q.key && readK.add(q.key.name || q.key.value));
    if (n.type === 'Literal' && typeof n.value === 'string' && /^[A-Za-z_]\w*$/.test(n.value)) readK.add(n.value); });
  out.saveFields = [...written].filter((k) => typeof k === 'string' && /^[A-Za-z_]\w*$/.test(k) && !readK.has(k)); }
let n = 0; for (const [k, v] of Object.entries(out)) if (v.length) { n += v.length; console.log(`${k} (${v.length}): ${v.sort().join(', ')}`); }
console.log(n ? `\n${n} finding(s)` : 'dead-code: none found'); process.exit(n ? 1 : 0);
