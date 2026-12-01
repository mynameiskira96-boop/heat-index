// node tools/split-page.js <page.html> [srcdir=src]: cut a built page back into src/ (the exact reverse of build.mjs).
// Use it only if a page was ever changed outside the repo. The part boundaries are the first lines of the current src files.
// Self-check: the parts reassemble to the page byte for byte, or nothing is written.
const fs = require('fs'), path = require('path');
const [page, srcdir = 'src'] = process.argv.slice(2); if (!page) { console.error('usage: node tools/split-page.js <page.html> [srcdir]'); process.exit(2); }
const h = fs.readFileSync(page, 'utf8'); const dirOf = (f) => path.join(srcdir, f.replace(/\.js$/, '')); const isDir = (f) => fs.existsSync(dirOf(f)) && fs.statSync(dirOf(f)).isDirectory(); const domains = (f) => fs.readdirSync(dirOf(f)).filter((x) => x.endsWith('.js')).sort();
const rd = (f) => isDir(f) ? domains(f).map((x) => fs.readFileSync(path.join(dirOf(f), x), 'utf8')).join('') : fs.readFileSync(path.join(srcdir, f), 'utf8'); /* r2.12.1: a part may be a folder of domain files */
const shell = rd('shell.html'); const [sa, sb] = shell.split('/*CSS*/'); const [sb1, sc] = sb.split('/*JS*/');
if (!h.startsWith(sa) || !h.endsWith(sc)) throw new Error('shell edges differ');
const mid = h.slice(sa.length, h.length - sc.length); const ci = mid.indexOf(sb1); if (ci < 0 || mid.indexOf(sb1, ci + 1) >= 0) throw new Error('shell middle not unique');
const css = mid.slice(0, ci); let js = mid.slice(ci + sb1.length);
const m = /^"use strict";\nconst APPV='([^']+)';\n/.exec(js); if (!m) throw new Error('no header'); js = js.slice(m[0].length);
const gi = js.indexOf('\nGAME.sprites='); const ge = js.indexOf(';\n', js.indexOf('GAME.voices=', gi)) + 2; if (gi < 0 || ge < 2) throw new Error('no art line');
const parts = { 'game-data.js': js.slice(0, gi) }; const artLine = js.slice(gi + 1, ge - 1); let rest = js.slice(ge); if (!rest.startsWith('\n')) throw new Error('no join after the art line'); rest = rest.slice(1);
const names = ['engine.js', 'io.js', 'art.js', 'pics.js', 'ui.js']; let cur = names[0];
for (const n of names.slice(1)) { const a = rd(n).split('\n')[0]; const i = rest.indexOf('\n' + a + '\n'); if (i < 0 || rest.indexOf('\n' + a + '\n', i + 1) >= 0) throw new Error('anchor not unique for ' + n); parts[cur] = rest.slice(0, i); rest = rest.slice(i + 1); cur = n; }
parts[cur] = rest;
const order = ['game-data.js', ...names]; const js2 = `"use strict";\nconst APPV='${m[1]}';\n` + order.map((f) => parts[f] + (f === 'game-data.js' ? '\n' + artLine + '\n' : '')).join('\n');
if (sa + css + sb1 + js2 + sc !== h) throw new Error('reassembly differs: nothing written');
const writePart = (f, text) => { if (!isDir(f)) return fs.writeFileSync(path.join(srcdir, f), text); const ds = domains(f); const cuts = [0]; for (const x of ds.slice(1)) { const a = fs.readFileSync(path.join(dirOf(f), x), 'utf8').split('\n')[0]; const i = text.indexOf('\n' + a + '\n'); if (i < 0 || text.indexOf('\n' + a + '\n', i + 1) >= 0) throw new Error('domain anchor not unique: ' + f + '/' + x); cuts.push(i + 1); } cuts.push(text.length); if (cuts.some((c, i) => i && c < cuts[i - 1])) throw new Error('domain anchors out of order in ' + f); ds.forEach((x, i) => fs.writeFileSync(path.join(dirOf(f), x), text.slice(cuts[i], cuts[i + 1]))); };
for (const f of order) writePart(f, parts[f]); fs.writeFileSync(path.join(srcdir, 'ui.css'), css); fs.writeFileSync(path.join(srcdir, 'art-index.js'), artLine); fs.writeFileSync(path.join(srcdir, 'VERSION'), m[1]);
console.log('split ok', m[1], order.map((n) => n + ':' + parts[n].length).join(' '), 'css:' + css.length);
