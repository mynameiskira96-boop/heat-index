// node build.js rN → dist/heat-index-rN.html + dist/art/*. The art manifest is generated from art/; comments are stripped from the shipped page.
const fs = require('fs'), crypto = require('crypto'); const v = process.argv[2] || 'r1'; const preview = process.argv.includes('--preview');
const VARIANTS = ['night', 'beach', 'summer', 'autumn', 'winter'];
const files = fs.existsSync('art') ? fs.readdirSync('art').filter((f) => !f.startsWith('.') && !/^ui-atlas-[a-z]+\.json$/.test(f) && f !== 'pics.json' && fs.statSync('art/' + f).isFile()).sort() : [];
/* r2.2.6: character art is packed into sheets (art/pics.json, made by tools/art_pack.py); each sheet may have pv/ (preview) and md/ (half-size) copies.
   The game still names pictures one by one (airi-o1-p3.webp): the sheet names stand in for those files here, and the loader (src/pics.js) finds the cell. */
const pics = fs.existsSync('art/pics.json') ? JSON.parse(fs.readFileSync('art/pics.json', 'utf8')) : { v: 1, sheets: {} };
const tierFiles = []; for (const t of ['pv', 'md']) if (fs.existsSync('art/' + t)) for (const f of fs.readdirSync('art/' + t).sort()) if (!f.startsWith('.')) tierFiles.push(t + '/' + f);
for (const [f, sh] of Object.entries(pics.sheets)) { if (sh.u) { for (const t of ['full', ...(sh.t || [])]) if (!/^(https:\/\/|\/_blob\/)/.test(sh.u[t] || '')) { console.error('a stored sheet without its address:', f, t); process.exit(1); } continue; } /* r2.3.8: sheets in the artifact's asset store (sh.u = address per tier) are not files of the page */ if (!files.includes(f)) { console.error('pics.json names a sheet that is not in art/:', f); process.exit(1); } for (const t of sh.t || []) if (!tierFiles.includes(t + '/' + f)) { console.error('missing tier file art/' + t + '/' + f); process.exit(1); } }
const logical = [...files.filter((f) => !pics.sheets[f]), ...Object.values(pics.sheets).flatMap((sh) => sh.n.map((n) => n + '.webp'))].sort();
const MAN = fs.existsSync('../art-manifest.json') ? Object.fromEntries(JSON.parse(fs.readFileSync('../art-manifest.json', 'utf8')).files.map((x) => [x.file, x.sha256])) : {};
const artHash = {}; for (const f of files) if (!pics.sheets[f] && /^bg-/.test(f)) { const buf = fs.readFileSync('art/' + f); const hx = buf.length ? crypto.createHash('sha256').update(buf).digest('hex') : MAN[f]; if (hx) artHash[f] = hx.slice(0, 8); if (buf.length && MAN[f] && MAN[f] !== hx) console.warn('art-manifest.json is stale for', f); } /* the loader keys its phone copies by content; a zero-byte placeholder (prepare-art) uses the live file's hash from the manifest, never the hash of nothing */
const uiAtlas = {}; for (const f of fs.existsSync('art') ? fs.readdirSync('art') : []) { const m = /^ui-atlas-([a-z]+)\.json$/.exec(f); if (m) uiAtlas[m[1]] = JSON.parse(fs.readFileSync('art/' + f, 'utf8')); } /* r2.2.2: icons and stickers packed into one atlas each (art/ui-atlas-<kind>.json is read here, not published) */
const sprites = {}, bgs = {}, maps = {}, uiArt = {}, ics = {}, bad = [];
const voices = fs.existsSync('voice/voices.json') ? JSON.parse(fs.readFileSync('voice/voices.json', 'utf8')) : {}; for (const id of Object.keys(voices)) if (!fs.existsSync('voice/vo-' + id + '.mp3')) { console.error('a voice without its file:', id); process.exit(1); } /* r2.3.14: one MP3 per woman (tools/voice_cut.py), served beside the art */
for (const f of logical) {
  let m;
  if ((m = /^([a-z]+)-o(\d)-p(\d+)\.webp$/.exec(f))) { const A = sprites[m[1]] = sprites[m[1]] || { outfits: {}, close: [], face: [] }; (A.outfits['o' + m[2]] = A.outfits['o' + m[2]] || []).push(+m[3]); }
  else if ((m = /^([a-z]+)-([ef])(\d+)\.webp$/.exec(f))) { const A = sprites[m[1]] = sprites[m[1]] || { outfits: {}, close: [], face: [] }; (m[2] === 'e' ? A.close : (A.face = A.face || [])).push(+m[3]); }
  else if ((m = /^([a-z]+)-ic(\d+)\.webp$/.exec(f))) (ics[m[1]] = ics[m[1]] || []).push(+m[2]); /* r2.2.9: intimate cutaways, one picture each (pics.json gives each its face centre, fc) */
  else if ((m = /^ui-([a-z0-9-]+)\.(webp|mp4)$/.exec(f))) uiArt[m[1]] = m[2]; /* r2.2.1c: rendered UI art (icons, stickers, textures, video loops) */
  else if ((m = /^map-([a-z]+)\.webp$/.exec(f))) maps[m[1]] = 1; /* r2.1: the owner's map images */
  else if ((m = /^bg-([a-z0-9-]+?)(?:-(night|beach|summer|autumn|winter))?\.webp$/.exec(f))) (bgs[m[1]] = bgs[m[1]] || []).push(m[2] || 'day');
  else bad.push(f);
}
for (const [k, a] of Object.entries(uiAtlas)) { if (!uiArt['atlas-' + k]) bad.push('ui-atlas-' + k + '.webp missing'); for (const n of a.names.filter((x) => !x.startsWith('_'))) uiArt[k + '-' + n] = uiArt[k + '-' + n] || 'atlas'; }
if (bad.length) { console.error('art files that match no naming rule:', bad.join(', ')); process.exit(1); }
for (const A of Object.values(sprites)) { for (const k in A.outfits) A.outfits[k].sort((a, b) => a - b); A.close.sort((a, b) => a - b); (A.face = A.face || []).sort((a, b) => a - b); }
for (const k in ics) ics[k].sort((a, b) => a - b);
for (const k in bgs) bgs[k].sort((a, b) => (a === 'day' ? -1 : b === 'day' ? 1 : VARIANTS.indexOf(a) - VARIANTS.indexOf(b)));
const strip = (src) => src.replace(/\/\*(?![\s\S]*?['"`][\s\S]*?\*\/)[\s\S]*?\*\//g, '').replace(/^[ \t]*\/\/[^\n]*\n/gm, '').replace(/([;,{}()\[\]]) \/\/ [^'"`\n]*$/gm, '$1').replace(/[ \t]+$/gm, '');
const js = `"use strict";\nconst APPV='${v}';\n${preview ? 'const PREVIEW=true;\n' : ''}` + ['game-data.js', 'engine.js', 'io.js', 'art.js', 'pics.js', 'ui.js'].map((f) => strip(fs.readFileSync('src/' + f, 'utf8')) + (f === 'game-data.js' ? `\nGAME.sprites=${JSON.stringify(sprites)};GAME.bgs=${JSON.stringify(bgs)};GAME.maps=${JSON.stringify(maps)};GAME.uiArt=${JSON.stringify(uiArt)};GAME.uiAtlas=${JSON.stringify(uiAtlas)};GAME.pics=${JSON.stringify(pics)};GAME.artHash=${JSON.stringify(artHash)};GAME.ics=${JSON.stringify(ics)};GAME.voices=${JSON.stringify(voices)};\n` : '')).join('\n');
const html = fs.readFileSync('src/shell.html', 'utf8').replace('/*CSS*/', () => strip(fs.readFileSync('src/ui.css', 'utf8'))).replace('/*JS*/', () => js);
for (const d of ['dist/art', 'dist/art/pv', 'dist/art/md']) fs.mkdirSync(d, { recursive: true }); for (const f of [...files, ...tierFiles]) fs.copyFileSync('art/' + f, 'dist/art/' + f); for (const id of Object.keys(voices)) fs.copyFileSync('voice/vo-' + id + '.mp3', 'dist/art/vo-' + id + '.mp3');
const out = `dist/heat-index-${v}${preview ? '-preview' : ''}.html`; fs.writeFileSync(out, html);
console.log(out, Buffer.byteLength(html, 'utf8'), 'bytes (UTF-8) sha256', crypto.createHash('sha256').update(html).digest('hex'), '· art', files.length + tierFiles.length, 'files (' + Object.keys(pics.sheets).length + ' sheets) ·', Object.keys(sprites).length, 'characters ·', Object.keys(bgs).length, 'places');
