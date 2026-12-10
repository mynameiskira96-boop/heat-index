// One test command: every engine suite in turn, a line each, failures shown, exit 1 if any failed.
// node qa/run.mjs   (after: node build.mjs && node qa/extract.mjs)
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const files = [...readdirSync('qa').filter((f) => /^t-.*\.js$/.test(f)).sort(), 'sim-week.js', '../tools/dead-code.mjs']; /* the gate fails on anything unread: code, exports, data fields, save fields, CSS */
let bad = 0;
for (const f of files) {
  let out = '', ok = true;
  try { out = execFileSync(process.execPath, ['qa/' + f, ...(f.endsWith('dead-code.mjs') ? ['--css'] : [])], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 300000 }); }
  catch (e) { ok = false; out = String(e.stdout || '') + String(e.stderr || ''); }
  const lines = out.trim().split('\n');
  console.log((ok ? 'ok   ' : 'FAIL ') + f.replace('../tools/', '').padEnd(16) + (lines.filter((l) => !/^\s*ok\b/.test(l)).slice(-1)[0] || '').slice(0, 120));
  if (!ok) { bad++; for (const l of lines.filter((x) => /FAIL|Error/.test(x)).slice(0, 8)) console.log('       ' + l.slice(0, 200)); }
}
console.log(bad ? `\n${bad} suite(s) failed` : `\nall ${files.length} suites passed`);
process.exit(bad ? 1 : 0);
