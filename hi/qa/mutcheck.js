// node qa/mutcheck.js <page.html> qa/run-qa.js (r2.1.6) precheck: every mutant pattern matches the page exactly once and the mutated script compiles
// r2.3.13b: compiled in this process (same V8 as node --check, no spawn per mutant)
const fs = require('fs'), vm = require('vm'); const [page, qa] = process.argv.slice(2);
const html = fs.readFileSync(page, 'utf8'); const src = fs.readFileSync(qa, 'utf8');
const MUT = eval(src.slice(src.indexOf('const MUT = ['), src.indexOf('\n];', src.indexOf('const MUT = [')) + 3).replace('const MUT =', '(').replace(/\n];$/, '\n])'));
let bad = 0; MUT.forEach((m) => { const n = html.split(m[1]).length - 1; if (n !== 1) { bad++; console.log('PATTERN x' + n, m[0]); return; } const js = (html.replace(m[1], () => m[2]).match(/<script>([\s\S]*)<\/script>/) || [])[1]; try { new vm.Script(js); } catch (e) { bad++; console.log('SYNTAX', m[0]); } });
console.log(MUT.length, 'mutants,', bad, 'bad');
