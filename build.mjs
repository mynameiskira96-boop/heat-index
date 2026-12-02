// Heat Index build: node build.mjs [--check] → dist/index.html (one self-contained page). Zero dependencies.
// Order: shell.html with ui.css at /*CSS*/ and, at /*JS*/: header, game-data.js, art-index.js (the generated art line), engine.js, io.js, art.js, pics.js, ui.js.
// r3.1.1 (lean audit A6): comments are stripped from the shipped page only (src/ keeps them): ~120 KB less for the phone to load and parse.
// Each comment becomes nothing, a space or a newline, so no two tokens ever join; strings, template literals and regex literals are copied as they are.
// (Until r3.1.0 the source shipped as is, because r2.9–r2.11.2 had been patched into the live page; the repo has been the source since r2.11.2.)
// --check: the build must equal releases/LIVE.sha256 byte for byte (the release gate's first line).
import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { assetGuard } from './tools/asset-guard.mjs';
const root = path.dirname(fileURLToPath(import.meta.url)); const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
{ const g = assetGuard(root); if (g.errs.length) { console.error('ASSET BUDGET:\n  ' + g.errs.join('\n  ')); process.exit(1); } console.log(`asset budget ok: ${g.files}/512 live files, ${g.stored} sheets in the asset store`); }
/* ---- comment stripper (no dependencies). A removed comment that filled its line takes the line with it; one inside a line becomes a space. */
function dropComment(o, gap, nlAfter) { const ln = o.lastIndexOf('\n') + 1; if (/^[ \t]*$/.test(o.slice(ln)) && nlAfter) return { o: o.slice(0, ln), skipNl: true }; return { o: o.replace(/[ \t]+$/, '') + (nlAfter ? '' : gap), skipNl: false }; }
function stripJS(s) {
  let o = '', i = 0; const n = s.length; const tpl = []; let depth = 0; let lastSig = ''; let lastWord = '';
  const RE_BEFORE = '(,=:[!&|?{};+-*%<>~^'; const RE_WORDS = ['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await'];
  const copyQuoted = (q) => { let j = i + 1; while (j < n && s[j] !== q) { if (s[j] === '\\') j++; j++; } o += s.slice(i, j + 1); i = j + 1; lastSig = q; lastWord = ''; };
  const copyTemplate = () => { let j = i; while (j < n) { const c = s[j]; if (c === '\\') { j += 2; continue; } if (c === '`') { o += s.slice(i, j + 1); i = j + 1; lastSig = '`'; lastWord = ''; return; } if (c === '$' && s[j + 1] === '{') { o += s.slice(i, j + 2); i = j + 2; tpl.push(depth); depth++; lastSig = '{'; lastWord = ''; return; } j++; } throw new Error('stripJS: unclosed template literal'); };
  while (i < n) {
    const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { let j = s.indexOf('\n', i); if (j < 0) j = n; const r = dropComment(o, '', true); o = r.o; i = r.skipNl ? j + 1 : j; continue; }
    if (c === '/' && d === '*') { const j = s.indexOf('*/', i + 2); if (j < 0) throw new Error('stripJS: unclosed comment'); const body = s.slice(i, j + 2); const nlAfter = s[j + 2] === '\n' || s[j + 2] === undefined;
      if (body.includes('\n') && !nlAfter) { o = o.replace(/[ \t]+$/, '') + '\n'; i = j + 2; continue; } const r = dropComment(o, ' ', nlAfter); o = r.o; i = j + 2 + (r.skipNl ? 1 : 0); continue; }
    if (c === "'" || c === '"') { copyQuoted(c); continue; }
    if (c === '`') { i++; o += '`'; copyTemplate(); continue; }
    if (c === '}' && tpl.length && depth - 1 === tpl[tpl.length - 1]) { tpl.pop(); depth--; o += '}'; i++; copyTemplate(); continue; }
    if (c === '{') depth++; else if (c === '}') depth--;
    if (c === '/' && (lastSig === '' || RE_BEFORE.includes(lastSig) || lastSig === '}' || RE_WORDS.includes(lastWord))) { let j = i + 1, cls = false; while (j < n) { const k = s[j]; if (k === '\\') { j += 2; continue; } if (k === '[') cls = true; else if (k === ']') cls = false; else if (k === '/' && !cls) break; else if (k === '\n') throw new Error('stripJS: regex literal across a line at ' + i); j++; } j++; while (/[a-z]/i.test(s[j] || '')) j++; o += s.slice(i, j); i = j; lastSig = '/re'; lastWord = ''; continue; }
    if (/[A-Za-z0-9_$]/.test(c)) { let j = i; while (j < n && /[A-Za-z0-9_$]/.test(s[j])) j++; const w = s.slice(i, j); o += w; i = j; lastWord = w; lastSig = 'w'; continue; }
    o += c; i++; if (!/\s/.test(c)) { lastSig = c; lastWord = ''; }
  }
  if (tpl.length) throw new Error('stripJS: unbalanced template'); return o; }
function stripCSS(s) { let o = '', i = 0; const n = s.length; while (i < n) { const c = s[i]; if (c === '"' || c === "'") { let j = i + 1; while (j < n && s[j] !== c) { if (s[j] === '\\') j++; j++; } o += s.slice(i, j + 1); i = j + 1; continue; }
    if (c === '/' && s[i + 1] === '*') { const j = s.indexOf('*/', i + 2); const nlAfter = s[j + 2] === '\n'; const r = dropComment(o, '', nlAfter); o = r.o; i = j + 2 + (r.skipNl ? 1 : 0); continue; } o += c; i++; } return o; }
const v = rd('src/VERSION').trim(); if (!/^r\d+\.\d+\.\d+$/.test(v)) throw new Error('src/VERSION must look like r2.11.2');
const parts = ['game-data.js', 'engine.js', 'io.js', 'art.js', 'pics.js', 'ui.js'];
const part = (f) => { const dir = path.join(root, 'src', f.replace(/\.js$/, '')); if (fs.existsSync(dir) && fs.statSync(dir).isDirectory()) return fs.readdirSync(dir).filter((x) => x.endsWith('.js')).sort().map((x) => fs.readFileSync(path.join(dir, x), 'utf8')).join(''); return rd('src/' + f); }; /* a part is one file, or a folder of domain files joined in name order with nothing between them */
const js = `"use strict";\nconst APPV='${v}';\n` + parts.map((f) => part(f) + (f === 'game-data.js' ? '\n' + rd('src/art-index.js') + '\n' : '')).join('\n');
const shell = rd('src/shell.html'); if (shell.split('/*CSS*/').length !== 2 || shell.split('/*JS*/').length !== 2) throw new Error('shell.html needs exactly one /*CSS*/ and one /*JS*/');
const html = shell.replace('/*CSS*/', () => stripCSS(rd('src/ui.css'))).replace('/*JS*/', () => stripJS(js));
fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist/index.html'), html);
const sha = crypto.createHash('sha256').update(html).digest('hex'); const bytes = Buffer.byteLength(html, 'utf8');
console.log(`dist/index.html ${v} ${bytes} bytes sha256 ${sha}`);
if (process.argv.includes('--check')) { const want = rd('releases/LIVE.sha256').trim().split(/\s+/)[0]; if (want !== sha) { console.error('BUILD DIFFERS from releases/LIVE.sha256 (' + want + ')'); process.exit(1); } console.log('matches the live release'); }
