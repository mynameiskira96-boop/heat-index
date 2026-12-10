// tools/css-lean.mjs (r3.1.1, lean audit A7/A8): one-off cleaner for src/ui.css, kept so the change can be reproduced and reviewed.
//   A7: rules whose every selector needs a class the page never uses are removed (the class list is checked against src/ first);
//   A8: a declaration that a later block with the SAME selector in the SAME media sets again is removed (the cascade never applies it).
// Selector parts inside :is()/:where() are left as they are; !important declarations are never removed; comments are kept.
// node tools/css-lean.mjs [--write] class [class...]   (without --write it only reports)
import fs from 'node:fs';
const FILE = 'src/ui.css'; const DEAD = process.argv.slice(2).filter((a) => !a.startsWith('--')); /* the classes dead-code --css reported */
const css = fs.readFileSync(FILE, 'utf8');
// guard: every dead class must really be absent from the source (class strings, classList, templates)
const src = ['src/ui', 'src/engine', 'src/game-data'].flatMap((d) => fs.readdirSync(d).map((f) => fs.readFileSync(d + '/' + f, 'utf8'))).join('\n') + ['src/art.js', 'src/pics.js', 'src/io.js', 'src/shell.html'].map((f) => fs.readFileSync(f, 'utf8')).join('\n');
for (const c of DEAD) if (new RegExp('(^|[^\\w-])' + c.replace(/-/g, '\\-') + '($|[^\\w-])').test(src)) throw new Error('class still named in src: ' + c);
// scanner: blocks with exact source ranges; comments and strings skipped
function scan(s, from, to, media, out) {
  let i = from, selStart = from;
  while (i < to) {
    const c = s[i];
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i + 2) + 2; continue; }
    if (c === '"' || c === "'") { i = s.indexOf(c, i + 1) + 1; continue; }
    if (c === '}') { i++; selStart = i; continue; }
    if (c === '{') {
      let d = 1, j = i + 1; while (j < to && d) { const k = s[j]; if (k === '/' && s[j + 1] === '*') { j = s.indexOf('*/', j + 2) + 2; continue; } if (k === '"' || k === "'") { j = s.indexOf(k, j + 1) + 1; continue; } if (k === '{') d++; else if (k === '}') d--; j++; }
      const selRaw = s.slice(selStart, i); const sel = selRaw.replace(/\/\*[\s\S]*?\*\//g, '').trim();
      if (/^@(media|supports|container)/.test(sel)) scan(s, i + 1, j - 1, media + '|' + sel.replace(/\s+/g, ' '), out);
      else if (!/^@/.test(sel)) out.push({ sel, selStart: selStart + selRaw.search(/\S|$/) + (selRaw.trimStart().startsWith('/*') ? 0 : 0), selEnd: i, bodyStart: i + 1, bodyEnd: j - 1, end: j, media });
      i = j; selStart = j; continue;
    }
    i++;
  }
}
const blocks = []; scan(css, 0, css.length, '', blocks);
const parts = (sel) => { const r = []; let d = 0, a = 0; for (let k = 0; k < sel.length; k++) { const c = sel[k]; if (c === '(') d++; else if (c === ')') d--; else if (c === ',' && d === 0) { r.push(sel.slice(a, k)); a = k + 1; } } r.push(sel.slice(a)); return r.map((x) => x.trim()); };
const deadIn = (p) => { const outer = p.replace(/:(is|where|not|has)\([^()]*(\([^()]*\)[^()]*)*\)/g, ''); return DEAD.some((c) => new RegExp('\\.' + c.replace(/-/g, '\\-') + '(?![\\w-])').test(outer)); };
const decls = (body) => { const out = []; let d = 0, a = 0, k = 0; while (k < body.length) { const c = body[k]; if (c === '/' && body[k + 1] === '*') { k = body.indexOf('*/', k + 2) + 2; continue; } if (c === '"' || c === "'") { k = body.indexOf(c, k + 1) + 1; continue; } if (c === '(') d++; else if (c === ')') d--; else if (c === ';' && d === 0) { out.push([a, k + 1]); a = k + 1; } k++; } if (body.slice(a).trim()) out.push([a, body.length]); return out; };
const edits = []; // [start, end, replacement]
let deadRules = 0, deadParts = 0, deadBytes = 0;
for (const b of blocks) {
  const ps = parts(b.sel); const keep = ps.filter((p) => !deadIn(p));
  if (keep.length === ps.length) continue;
  if (!keep.length) { let e = b.end; while (css[e] === '\n' && css[e - 1] !== '\n' && false) e++; edits.push([b.selStart, b.end, '']); deadRules++; deadBytes += b.end - b.selStart; b.gone = true; continue; }
  edits.push([b.selStart, b.selEnd, keep.join(',')]); deadParts += ps.length - keep.length; b.sel = keep.join(',');
}
// A8: overridden declarations across blocks with the same selector and media
const byKey = new Map(); for (const b of blocks) { if (b.gone) continue; const k = b.media + '#' + b.sel.replace(/\s+/g, ' '); (byKey.get(k) || byKey.set(k, []).get(k)).push(b); }
let ovN = 0, ovBytes = 0; const ovEx = [];
for (const [k, bs] of byKey) { if (bs.length < 2) continue;
  for (let x = 0; x < bs.length - 1; x++) { const b = bs[x]; const body = css.slice(b.bodyStart, b.bodyEnd);
    const later = new Set(); for (const c of bs.slice(x + 1)) for (const [s0, e0] of decls(css.slice(c.bodyStart, c.bodyEnd))) { const t = css.slice(c.bodyStart + s0, c.bodyStart + e0).replace(/\/\*[\s\S]*?\*\//g, '').trim(); const m = /^([-\w]+)\s*:/.exec(t); if (m) later.add(m[1]); }
    for (const [s0, e0] of decls(body)) { const raw = body.slice(s0, e0); const t = raw.replace(/\/\*[\s\S]*?\*\//g, '').trim(); const m = /^([-\w]+)\s*:([\s\S]*)$/.exec(t); if (!m || /!important/.test(m[2]) || !later.has(m[1])) continue;
      const lead = raw.match(/^\s*(\/\*[\s\S]*?\*\/\s*)*/)[0]; /* keep a comment that sits before the declaration */ edits.push([b.bodyStart + s0 + lead.length, b.bodyStart + e0, '']); ovN++; ovBytes += e0 - s0 - lead.length; if (ovEx.length < 6) ovEx.push(k.split('#')[1] + ' ' + m[1]); } } }
edits.sort((a, b) => b[0] - a[0]); let out = css; for (const [s0, e0, r] of edits) out = out.slice(0, s0) + r + out.slice(e0);
out = out.replace(/\{\s*;?\s*\}/g, '{}').replace(/^[^{}\n]*\{\}\s*\n/gm, '').replace(/\n{3,}/g, '\n\n').replace(/[ \t]+$/gm, ''); /* a block emptied by A8 goes too */
console.log(`A7 dead rules ${deadRules} (${deadBytes} bytes), dead selector parts ${deadParts}; A8 overridden declarations ${ovN} (${ovBytes} bytes), e.g. ${ovEx.join('; ')}`);
console.log(`src/ui.css ${Buffer.byteLength(css)} → ${Buffer.byteLength(out)} bytes (−${Buffer.byteLength(css) - Buffer.byteLength(out)})`);
if (process.argv.includes('--write')) fs.writeFileSync(FILE, out);
