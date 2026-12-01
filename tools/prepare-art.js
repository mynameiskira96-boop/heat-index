// Creates work/art/ for building/testing: real map and UI images from art-maps/, the real packed-art index
// (art-pics.json -> work/art/pics.json), zero-byte placeholders for every other file in art-manifest.json
// (sheets and their pv/ and md/ tiers included). tools/art-index.js needs only file names, plus pics.json's content.
// If you have the real art, put it in work/art/ instead (the character part is made by tools/art_pack.py).
//
// node tools/prepare-art.js                      prepare work/art
// node tools/prepare-art.js --manifest "<note>"  after a release: rewrite art-manifest.json and art-pics.json from work/art
//                                                (a zero-byte placeholder keeps its recorded size and hash)
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), dir = path.join(root, 'work', 'art'), manP = path.join(root, 'art-manifest.json'), picsP = path.join(root, 'art-pics.json');
const m = JSON.parse(fs.readFileSync(manP, 'utf8'));
const mi = process.argv.indexOf('--manifest');
if (mi > 0) {
  const old = Object.fromEntries(m.files.map((x) => [x.file, x]));
  const walk = (d, pre = '') => fs.readdirSync(d).sort().flatMap((f) => { const p = path.join(d, f); return fs.statSync(p).isDirectory() ? walk(p, pre + f + '/') : [pre + f]; });
  const files = walk(dir).filter((f) => !f.startsWith('.') && f !== 'pics.json').map((f) => { const b = fs.readFileSync(path.join(dir, f));
    if (!b.length) { if (!old[f]) throw new Error('placeholder with no recorded hash: ' + f); return old[f]; }
    return { file: f, bytes: b.length, sha256: crypto.createHash('sha256').update(b).digest('hex') }; });
  fs.writeFileSync(manP, JSON.stringify({ source: process.argv[mi + 1] || '', count: files.length, total_bytes: files.reduce((a, x) => a + x.bytes, 0), files }, null, 0).replace(/\},\{/g, '},\n{') + '\n');
  fs.copyFileSync(path.join(dir, 'pics.json'), picsP);
  console.log('art-manifest.json:', files.length, 'files; art-pics.json updated');
} else {
  fs.mkdirSync(dir, { recursive: true });
  let real = 0;
  for (const { file } of m.files) {
    const src = path.join(root, 'art-maps', path.basename(file)), dst = path.join(dir, file);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (fs.existsSync(dst) && fs.statSync(dst).size > 0) continue;
    if (fs.existsSync(src) && !file.includes('/')) { fs.copyFileSync(src, dst); real++; } else fs.writeFileSync(dst, '');
  }
  if (fs.existsSync(picsP)) fs.copyFileSync(picsP, path.join(dir, 'pics.json'));
  console.log('work/art ready:', m.files.length, 'files (' + real + ' real maps and UI art, rest placeholders) + pics.json');
}
