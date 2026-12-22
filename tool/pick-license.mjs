// pick-license.mjs: writes a LICENSE with only the exclusions you choose.
//
//   node tool/pick-license.mjs --pick openai,google --holder "Your Name" --year 2026
//   node tool/pick-license.mjs --pick us,sea --holder "Your Name"
//   node tool/pick-license.mjs --list
//
// Output goes to out/picked/ (LICENSE and robots.txt), or to --out DIR.
// With --pick none you get the plain MIT License.

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ITEMS, pickLicense, pickRobots} from './pick.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
if (process.argv.includes('--list') || !process.argv.includes('--pick')) {
  for (const i of ITEMS) console.log(i.id.padEnd(12), i.ja, i.sub && `(${i.sub})`);
  process.exit(process.argv.includes('--list') ? 0 : 1);
}
try {
  const pick = arg('--pick', '');
  const include = pick === 'none' ? [] : [...new Set((pick ?? '').split(',').map(s => s.trim()))];
  const text = pickLicense(fs.readFileSync(path.join(ROOT, 'LICENSE'), 'utf8'),
    {include, holder: arg('--holder', ''), year: Number(arg('--year', new Date().getFullYear()))});
  const out = path.resolve(arg('--out', path.join(ROOT, 'out', 'picked')));
  fs.mkdirSync(out, {recursive: true});
  fs.writeFileSync(path.join(out, 'LICENSE'), text);
  fs.writeFileSync(path.join(out, 'robots.txt'), pickRobots(fs.readFileSync(path.join(ROOT, 'crawler-blocking', 'robots.txt'), 'utf8'), include));
  console.log(`作成: ${out}/LICENSE, ${out}/robots.txt`);
} catch (err) { console.error(err.message); process.exit(1); }
