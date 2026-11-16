// node qa/mutcheck.js <page.html> qa/run-qa.js (r2.1.6) precheck: every mutant pattern matches the page exactly once and the mutated script passes node --check
const fs = require('fs'), cp = require('child_process'); const [page, qa] = process.argv.slice(2);
const html = fs.readFileSync(page, 'utf8'); const src = fs.readFileSync(qa, 'utf8');
const MUT = eval(src.slice(src.indexOf('const MUT = ['), src.indexOf('\n];', src.indexOf('const MUT = [')) + 3).replace('const MUT =', '(').replace(/\n];$/, '\n])'));
let bad = 0; MUT.forEach((m, k) => { const n = html.split(m[1]).length - 1; if (n !== 1) { bad++; console.log('PATTERN x' + n, m[0]); return; } const M = html.replace(m[1], () => m[2]); const js = (M.match(/<script>([\s\S]*)<\/script>/) || [])[1]; fs.writeFileSync('/tmp/mc.js', js); try { cp.execSync('node --check /tmp/mc.js', { stdio: 'pipe' }); } catch (e) { bad++; console.log('SYNTAX', m[0]); } });
console.log(MUT.length, 'mutants,', bad, 'bad');
