// node tools/bundle-source.js <release> <out.json> : every source/QA/tool/doc text file in one JSON for the private release archive.
// Restore anywhere: save the JSON, then run the one-line command in its "restore" field (writes the files under the current folder).
const fs = require('fs'), path = require('path'); const root = path.resolve(__dirname, '..');
const [rel, out] = process.argv.slice(2); if (!rel || !out) { console.error('usage: node tools/bundle-source.js r2.x.y out.json'); process.exit(1); }
const pick = (dir, re) => fs.readdirSync(path.join(root, dir)).filter((f) => re.test(f)).map((f) => path.join(dir, f));
const list = [...pick('hi/src', /\.(js|css|html)$/), ...pick('hi/qa', /\.(js|json)$/), 'hi/package.json', 'hi/package-lock.json', ...pick('hi/voice', /\.json$/), ...pick('tools', /\.(js|py|json)$/), ...pick('docs', /\.md$/), 'AGENTS.md', 'BUILD-IDENTITY.md', 'README.md', 'art-manifest.json', 'art-pics.json', ...pick('art-maps', /\.json$/)];
const bin = [...pick('art-src/icons', /\.(webp|png)$/), ...pick('hi/voice', /\.mp3$/)]; /* the single icons and stickers the atlases are packed from */
const files = {}; for (const f of list) files[f] = fs.readFileSync(path.join(root, f), 'utf8'); for (const f of bin) files[f] = { b64: fs.readFileSync(path.join(root, f)).toString('base64') };
const restore = 'node -e "const fs=require(\'fs\'),p=require(\'path\');const b=JSON.parse(fs.readFileSync(process.argv[1],\'utf8\'));for(const[f,t]of Object.entries(b.files)){fs.mkdirSync(p.dirname(f),{recursive:true});fs.writeFileSync(f,typeof t===\'string\'?t:Buffer.from(t.b64,\'base64\'))}" <this-file.json>';
fs.writeFileSync(out, JSON.stringify({ format: 'HI-SOURCE', release: rel, made: new Date().toISOString(), restore, then: 'node tools/prepare-art.js && cd hi && npm install && npm run build', files }));
console.log(out, Object.keys(files).length, 'files', fs.statSync(out).size, 'bytes');
