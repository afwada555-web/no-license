// build-license.mjs: writes the license text for the repository named by a person.
//
//   node tool/build-license.mjs                 reads target.json, writes out/
//   node tool/build-license.mjs --config x.json --out dir
//
// It never guesses the target, and never writes to the target repository.
// Put the result there yourself after reading it.

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {pickLicense, ROOT_IDS} from './pick.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const VARIANTS = ['root', 'four', 'us-il', 'eu', 'sea', 'four-sea', 'us-il-sea'];
const ORIGINAL = {
  repository: 'your-name/your-repository', holder: 'afwada555-web', year: 2026,
  files: ['README.md'], exclude: []
};

const line = (v, max = 200) => typeof v === 'string' && v.trim() === v && v.length > 0 &&
  v.length <= max && !/[\p{Cc}\p{Cf}\u2028\u2029]/u.test(v);

export function check(c) {
  const e = [];
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,38}\/(?!\.{1,2}$)[A-Za-z0-9._-]{1,100}$/.test(c.repository ?? ''))
    e.push('repository: 「所有者/リポジトリ名」の形で書いてください');
  if (!line(c.holder, 100)) e.push('holder: 著作権者名を1行で書いてください');
  if (!Number.isInteger(c.year) || c.year < 1900 || c.year > 2999) e.push('year: 西暦を数字で書いてください');
  if (!VARIANTS.includes(c.variant)) e.push('variant: ' + VARIANTS.join(' / ') + ' から選んでください');
  if (c.variant !== 'root') {
    if (!Array.isArray(c.files) || !c.files.length || !c.files.every(f => line(f)))
      e.push('files: 対象ファイルを1つ以上書いてください');
    if (!Array.isArray(c.exclude ?? []) || !(c.exclude ?? []).every(x => line(x, 300)))
      e.push('exclude: 対象から外す箇所を1行ずつ書いてください');
  }
  if (c.rightsConfirmed !== true)
    e.push('rightsConfirmed: 対象部分の権利を持っていることを確認し、true にしてください');
  if (e.length) throw new Error(e.join('\n'));
}

function newest(variant) {
  const dir = path.join(ROOT, 'variants', variant, 'LICENSES');
  const ver = f => f.match(/-(\d+)\.(\d+)\.txt$/)?.slice(1).map(Number);
  const f = fs.readdirSync(dir).filter(ver)
    .sort((a, b) => ver(b)[0] - ver(a)[0] || ver(b)[1] - ver(a)[1])[0];
  return {text: fs.readFileSync(path.join(dir, f), 'utf8'), version: ver(f).join('.')};
}

function swap(text, from, to) {
  if (text.split(from).length !== 2) throw new Error('元の条文が変わっています。見つからない箇所: ' + from);
  return text.replace(from, () => to);
}

const wrap = s => s.split(' ').reduce((ls, w) => {
  if (ls.at(-1) && (ls.at(-1) + ' ' + w).length > 72) ls.push(w);
  else ls[ls.length - 1] += (ls.at(-1) ? ' ' : '') + w;
  return ls;
}, ['']).join('\n');

export function build(c) {
  check(c);
  if (c.variant === 'root') {
    const text = fs.readFileSync(path.join(ROOT, 'LICENSE'), 'utf8');
    // The same route as the picker, so both tools give the same text.
    return {name: 'LICENSE', text: pickLicense(text, {include: ROOT_IDS, holder: c.holder, year: c.year})};
  }
  const {text: source, version} = newest(c.variant);
  const oldId = source.match(/^SPDX-License-Identifier: (\S+)$/m)[1];
  const same = Object.entries(ORIGINAL).every(([k, v]) => JSON.stringify(c[k] ?? []) === JSON.stringify(v));
  if (same) return {name: `LICENSES/${oldId}.txt`, text: source};

  const repo = c.repository.split('/')[1];
  const slug = repo.replace(/[^A-Za-z0-9.-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '') || 'repo';
  const id = `LicenseRef-${slug}-${c.variant}-${version}`;
  let t = swap(source, `SPDX-License-Identifier: ${oldId}`, `SPDX-License-Identifier: ${id}`);
  t = swap(t, 'Copyright (c) 2026 afwada555-web', `Copyright (c) ${c.year} ${c.holder}`);

  const a = t.indexOf('The "Work" consists solely');
  const b = t.indexOf('When the Work is', a);
  if (a < 0 || b < 0) throw new Error('元の条文の第1条が変わっています');
  const files = c.files.map(f => `"${f}"`).join(', ');
  const extra = (c.exclude ?? []).map(x => ` The following is expressly excluded: ${x.replace(/[.。]$/, '')}.`).join('');
  const end = t.indexOf('\n\n', b);
  const scope = `The "Work" consists solely of the original expression authored by ${c.holder} in the ` +
    `following files of the repository ${c.repository}: ${files}, to the extent that ${c.holder} ` +
    `(the "Licensor") holds the rights being licensed. It excludes quotations, contributions by others, ` +
    `third-party materials, linked resources and every other file.${extra} ` +
    t.slice(b, end).replace(/\s+/g, ' ');
  t = t.slice(0, a) + wrap(scope) + t.slice(end);
  if (c.repository !== ORIGINAL.repository && t.includes(ORIGINAL.repository))
    throw new Error('仮の対象の名前が残っています');
  return {name: `LICENSES/${id}.txt`, text: t};
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
  try {
    const c = JSON.parse(fs.readFileSync(arg('--config', path.join(ROOT, 'target.json')), 'utf8'));
    const r = build(c);
    const file = path.join(arg('--out', path.join(ROOT, 'out')), r.name);
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, r.text);
    console.log(`対象: ${c.repository}\n版: ${c.variant}\n作成: ${file}`);
  } catch (err) { console.error(err.message); process.exit(1); }
}
