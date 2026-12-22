// node tool/test.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build, VARIANTS} from './build-license.mjs';
import {pickLicense, ROOT_IDS} from './pick.mjs';
const base = JSON.parse(fs.readFileSync(new URL('../target.json', import.meta.url)));
const mine = {repository: 'alice/my_app', holder: 'Alice $& Co', year: 2027, files: ['README.md', 'docs/guide.md'],
  exclude: ['Appendix B'], rightsConfirmed: true};
const sample = {repository: 'your-name/your-repository', holder: 'afwada555-web', year: 2026, files: ['README.md'],
  exclude: [], rightsConfirmed: true};
assert.throws(() => build(base));
build({...base, rightsConfirmed: true});
for (const variant of VARIANTS) {
  const r = build({...mine, variant});
  assert.ok(r.text.includes('Copyright (c) 2027 Alice $& Co'), variant);
  assert.ok(!/your-name|authored by\s+afwada555/.test(r.text), variant);
  if (variant === 'root') continue;
  const flat = r.text.replace(/\s+/g, ' ');
  assert.ok(flat.includes('repository alice/my_app: "README.md", "docs/guide.md"'), variant);
  assert.ok(flat.includes('expressly excluded: Appendix B.'), variant);
  assert.match(r.name, new RegExp(`^LICENSES/LicenseRef-my-app-${variant}-\\d+\\.\\d+\\.txt$`));
  assert.ok(r.text.includes('SPDX-License-Identifier: ' + r.name.slice(9, -4)));
  // Everything from section 2 on is untouched.
  const o = build({...sample, variant});
  assert.equal(o.text, fs.readFileSync(new URL(`../variants/${variant}/${o.name}`, import.meta.url), 'utf8'));
  const rest = s => s.slice(s.indexOf('\n2. '));
  assert.equal(rest(r.text), rest(o.text), variant);
}
assert.equal(build({...mine, variant: 'root'}).text, pickLicense(fs.readFileSync(new URL('../LICENSE', import.meta.url), 'utf8'),
  {include: ROOT_IDS, holder: mine.holder, year: mine.year}), 'both tools must give the same root license');
for (const bad of [{repository: ''}, {repository: 'x/../y'}, {repository: 'a/..'}, {holder: 'a\nb'}, {variant: 'japan'},
  {files: []}, {rightsConfirmed: false}, {rightsConfirmed: 'true'}])
  assert.throws(() => build({...mine, variant: 'four', ...bad}), JSON.stringify(bad));
console.log(`${VARIANTS.length} variants and 8 invalid settings checked`);
