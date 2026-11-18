// r2.2.7 (Codex DOC-01): the release numbers in README.md and BUILD-IDENTITY.md come from the verified sources, never by hand.
// Run after the release gate (hi/qa/last-gate.json) and before committing:
//   node tools/release-docs.js --name "r2.2.7 \"Hold fast\" (…)" --live "<slug> <version> <files>" --also "Node 24.22.1 (223 s)"
// Reads: hi/package.json (release from the build script, gate baseline), hi/qa/last-gate.json (tests, mutants, baseline, node, seconds, sha256),
// hi/dist/heat-index-<v>.html (bytes), hi/releases/*.html (live + rollback sha256), docs/REVIEW-*.md.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), hi = path.join(root, 'hi');
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const pkg = JSON.parse(fs.readFileSync(path.join(hi, 'package.json'), 'utf8'));
const v = (/\b(r\d+(?:\.\d+)*[a-z]?)\b/.exec(pkg.scripts.build) || [])[1]; if (!v) throw new Error('no release in the build script');
const gate = JSON.parse(fs.readFileSync(path.join(hi, 'qa', 'last-gate.json'), 'utf8'));
const base = (/releases\/heat-index-(r[\d.]+[a-z]?)\.html/.exec(pkg.scripts.gate) || [])[1];
const page = path.join(hi, 'dist', `heat-index-${v}.html`); const bytes = fs.statSync(page).size;
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
if (sha(page) !== gate.sha256) throw new Error('last-gate.json was not run on this build');
if (!gate.pass) throw new Error('the last gate did not pass');
const rollback = path.join(hi, 'releases', `heat-index-${base}.html`);
const n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const mut = (/(\d+)\/(\d+)/.exec(gate.mutants) || []).slice(1);
const nodeRun = `Node ${String(gate.env && gate.env.node || '').replace(/^v/, '')} (${Math.round(gate.seconds)} s)`;
const reviews = fs.readdirSync(path.join(root, 'docs')).filter((f) => /^REVIEW-r/.test(f)).map((f) => f.replace(/^REVIEW-|\.md$/g, '')).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).reverse();
/* BUILD-IDENTITY.md: the mechanical rows */
const bp = path.join(root, 'BUILD-IDENTITY.md'); let b = fs.readFileSync(bp, 'utf8');
const row = (label, value) => { const re = new RegExp('^\\| ' + label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[^|]*\\|.*$', 'm'); if (!re.test(b)) throw new Error('BUILD-IDENTITY row missing: ' + label); b = b.replace(re, `| ${label} | ${value} |`); };
if (arg('--name')) row('Release', `**${arg('--name')}** (live; \`APPV='${v}'\`)`);
if (arg('--live')) { const [slug, ver, files] = arg('--live').split(/\s+/); row('Live artifact', `slug \`${slug}\`, version \`${ver}\` (published and read back) · ${files} files (cap 512)`); }
row('Live `index.html` sha256', `\`${gate.sha256}\` (${n(bytes)} bytes)`);
row('Rollback / baseline release', `${base}, sha256 \`${sha(rollback)}\``);
row('Last full gate', `**${gate.tests} tests · ${mut[0]}/${mut[1]} mutants** · baseline ${base} PASS both ways · ${nodeRun}${arg('--also') ? ' and ' + arg('--also') : ''} · \`npm run sims\` SIMS PASS`);
row('What changed', reviews.map((r, i) => `${i ? '' : 'this release: '}\`docs/REVIEW-${r}.md\``).slice(0, 4).join(' · '));
fs.writeFileSync(bp, b);
/* README.md: version, releases, counts */
const rp = path.join(root, 'README.md'); let r = fs.readFileSync(rp, 'utf8');
const sub = (re, s) => { if (!re.test(r)) throw new Error('README anchor missing: ' + re); r = r.replace(re, s); };
sub(/^# Heat Index — source snapshot r[\d.]+[a-z]?/m, `# Heat Index — source snapshot ${v}`);
sub(/^hi\/releases\/ .*$/m, `hi/releases/     heat-index-${v}.html (live) and heat-index-${base}.html (rollback/baseline)`);
sub(/dist\/heat-index-r[\d.]+[a-z]?\.html/, `dist/heat-index-${v}.html`);
sub(/save compatibility with r[\d.]+[a-z]?/, `save compatibility with ${base}`);
sub(/full gate incl\. [\d,]+ mutants/, `full gate incl. ${mut[1]} mutants`);
sub(/REVIEW-r2\.2\.1 … REVIEW-r[\d.]+[a-z]?/, `REVIEW-r2.2.1 … REVIEW-${reviews[0]}`);
fs.writeFileSync(rp, r);
console.log(`docs: ${v} · ${gate.tests} tests · ${mut[0]}/${mut[1]} mutants · baseline ${base} · ${n(bytes)} bytes · ${gate.sha256.slice(0, 12)}`);
