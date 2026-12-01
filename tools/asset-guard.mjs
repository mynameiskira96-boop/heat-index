// Asset budget (r2.12.1, owner + sign-off #2): the live artifact holds 510 of 512 files, so no new file may join it; new art goes to the
// artifact's own asset store as sheets of at most 2048×2048. Run by build.mjs on every build; exits the build on a violation.
import fs from 'node:fs'; import path from 'node:path';
export function assetGuard(root) {
  const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8'); const errs = [];
  const live = new Set(rd('releases/LIVE-FILES.txt').split('\n').filter((l) => l && !l.startsWith('#')));
  const man = JSON.parse(rd('art-manifest.json')).files.map((x) => x.file).filter((f) => !/^ui-atlas-[a-z]+\.json$/.test(f)); /* atlas JSONs are build inputs, not published */
  const voices = Object.keys(JSON.parse(rd('voice/voices.json'))).map((id) => 'vo-' + id + '.mp3');
  for (const f of [...man, ...voices]) if (!live.has('art/' + f)) errs.push('a new file would join the live artifact: art/' + f + ' (upload it to the asset store instead)');
  if (live.size > 512) errs.push('LIVE-FILES lists ' + live.size + ' files: over the platform limit of 512');
  const pics = JSON.parse(rd('art-pics.json')); const old = new Set(JSON.parse(rd('tools/asset-grandfather.json')).sheets);
  let stored = 0; for (const [name, sh] of Object.entries(pics.sheets)) { if (sh.u) stored++; if (!old.has(name) && (sh.w > 2048 || sh.h > 2048)) errs.push(`new sheet ${name} is ${sh.w}×${sh.h}: the limit for new sheets is 2048×2048`); if (!old.has(name) && !sh.u) errs.push(`new sheet ${name} is a file: new sheets go to the asset store (an address in "u")`); }
  if (stored > 5000) errs.push('more than 5,000 sheets in the asset store');
  return { errs, files: live.size, stored };
}
