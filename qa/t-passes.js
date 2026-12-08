/* r3.3.1 (rebuild 3): applyReply's passes share one turn object T. Every shared name a pass uses must be unpacked from T or declared in that pass;
   a name used only on a rare path would otherwise fail at run time. Static, with acorn's tokenizer (as strip-verify). node qa/t-passes.js */
const path = require('path'); let acorn = null; for (const p of [path.join(__dirname, '../node_modules/acorn'), '/opt/npm-tools/node_modules/acorn']) { try { acorn = require(p); break; } catch (e) {} }
if (!acorn) { console.log('t-passes: needs acorn (as strip-verify); skipped'); process.exit(0); }
const s = require('fs').readFileSync(path.join(__dirname, '../src/engine/05-facts-bond.js'), 'utf8'); let passes = 0;
const shared = ['S','P','mode','opt','fails','dropped','sc','before','awareNotes','planned','placeMarks','tags','heatDecl','acts','actWomen','proposal','associationSupper','hereBefore','isMinor','textAll','inferred','heat','L','anyHeat','grant','shares','pend','famsDetected','willNow','willAt','reopened','intim','consent','cue','grpPre','stops','newDoors','doorsView','recView','keysNew','protNew','newFirsts','actsOK','carriedOK','moves','clockMarks','contactNow','msgFrom','pres','end','dev','decisions','df'];
let bad = 0;
for (const m of s.matchAll(/function ((?:reply|commit)\w+)\(T\) \{[^\n]*\n  const \{ ([^}]*)\} = T;([\s\S]*?)\n\}\n/g)) {
  const [, fn, list, body] = m; const unpacked = new Set(list.split(',').map((x) => x.trim()));
  const toks = [...acorn.tokenizer(body, { ecmaVersion: 2022 })];
  const declared = new Set(); const isDecl = (t) => t && (t.type.keyword === 'const' || t.type.keyword === 'var' || (t.type.label === 'name' && t.value === 'let'));
  toks.forEach((t, i) => { if (!isDecl(t)) return; let depth = 0, expectName = true; for (let j = i + 1; j < toks.length; j++) { const u = toks[j], l = u.type.label;
      if (l === '(' || l === '[' || l === '{' || l === '${') depth++; else if (l === ')' || l === ']' || l === '}') { if (depth === 0) break; depth--; }
      else if (depth === 0 && (l === ';' || isDecl(u))) break; else if (depth === 0 && l === ',') { expectName = true; continue; }
      if (expectName && depth === 0 && l === 'name') { declared.add(u.value); expectName = false; } else if (l !== 'name') expectName = expectName && false; } });
  const used = new Set(); toks.forEach((t, i) => { const p = toks[i - 1], n = toks[i + 1]; if (t.type.label !== 'name') return; if (p && p.type.label === '.') return; if (n && n.type.label === ':' && p && (p.type.label === '{' || p.type.label === ',')) return; used.add(t.value); });
  const miss = shared.filter((x) => used.has(x) && !unpacked.has(x) && !declared.has(x));
  const extra = [...unpacked].filter((x) => !used.has(x)); bad += extra.length;
  passes++; if (miss.length || extra.length) console.log('  FAIL', fn, 'uses', String([...used].filter((x) => shared.includes(x)).length).padStart(2), miss.length ? 'MISSING ' + miss.join(',') : 'ok', extra.length ? '(unpacked, unused: ' + extra.join(',') + ')' : ''); bad += miss.length; }
if (passes !== 13) { console.log('  FAIL expected 13 passes, found', passes); bad++; }
console.log(`t-passes: ${passes} passes, ${bad ? 'FAILED' : 'every shared name unpacked or declared'}`); process.exitCode = bad ? 1 : 0;
