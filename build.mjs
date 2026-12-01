// Heat Index build: node build.mjs [--check] → dist/index.html (one self-contained page). Zero dependencies.
// Order: shell.html with ui.css at /*CSS*/ and, at /*JS*/: header, game-data.js, art-index.js (the generated art line), engine.js, io.js, art.js, pics.js, ui.js.
// The source IS the shipped text: no comment stripping. (Releases r2.9–r2.11.2 were patched into the built page with their comments,
// so stripping now would change the live bytes. Keep new comments short: they ship.)
// --check: the build must equal releases/LIVE.sha256 byte for byte (the release gate's first line).
import fs from 'node:fs'; import crypto from 'node:crypto'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)); const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const v = rd('src/VERSION').trim(); if (!/^r\d+\.\d+\.\d+$/.test(v)) throw new Error('src/VERSION must look like r2.11.2');
const parts = ['game-data.js', 'engine.js', 'io.js', 'art.js', 'pics.js', 'ui.js'];
const js = `"use strict";\nconst APPV='${v}';\n` + parts.map((f) => rd('src/' + f) + (f === 'game-data.js' ? '\n' + rd('src/art-index.js') + '\n' : '')).join('\n');
const shell = rd('src/shell.html'); if (shell.split('/*CSS*/').length !== 2 || shell.split('/*JS*/').length !== 2) throw new Error('shell.html needs exactly one /*CSS*/ and one /*JS*/');
const html = shell.replace('/*CSS*/', () => rd('src/ui.css')).replace('/*JS*/', () => js);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true }); fs.writeFileSync(path.join(root, 'dist/index.html'), html);
const sha = crypto.createHash('sha256').update(html).digest('hex'); const bytes = Buffer.byteLength(html, 'utf8');
console.log(`dist/index.html ${v} ${bytes} bytes sha256 ${sha}`);
if (process.argv.includes('--check')) { const want = rd('releases/LIVE.sha256').trim().split(/\s+/)[0]; if (want !== sha) { console.error('BUILD DIFFERS from releases/LIVE.sha256 (' + want + ')'); process.exit(1); } console.log('matches the live release'); }
