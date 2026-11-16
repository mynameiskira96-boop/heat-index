// Creates hi/art/ for building/testing: real map images from art-maps/, zero-byte
// placeholders for every other file in art-manifest.json. build.js needs only file names.
// If you have the real art pack, unzip it into hi/art/ instead.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), dir = path.join(root, 'hi', 'art');
const m = JSON.parse(fs.readFileSync(path.join(root, 'art-manifest.json'), 'utf8'));
fs.mkdirSync(dir, { recursive: true });
let real = 0;
for (const { file } of m.files) {
  const src = path.join(root, 'art-maps', file), dst = path.join(dir, file);
  if (fs.existsSync(dst) && fs.statSync(dst).size > 0) continue;
  if (fs.existsSync(src)) { fs.copyFileSync(src, dst); real++; } else fs.writeFileSync(dst, '');
}
console.log('hi/art ready:', m.files.length, 'files (' + real + ' real maps, rest placeholders)');
