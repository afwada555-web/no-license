// node test-watermark.mjs
import assert from 'node:assert/strict';
import {embed, extract, strip} from './watermark.mjs';
const S = 'test-secret-test-secret-test-secret-0123';
const src = '量子容量は難しい。だから順に説明する。まず定義を見よう。It also works in English. Version 1.5 is fine.';
const m = embed(src, 20261222, S);
const has = t => extract(t, S).some(x => x.id === 20261222);
assert.equal(strip(m), src);
assert.deepEqual(extract(m, S), [{id: 20261222, count: 5}]);
assert.deepEqual(extract(src, S), []);
assert.deepEqual(extract(m, 'another-secret-another-secret-another-1'), []);
assert.equal('\uFEFFa'.trim(), 'a');
console.log('basic checks passed; chars', src.length, '->', m.length);
const cases = {
  'copy one sentence': m.slice(m.indexOf('だから'), m.indexOf('まず')),
  'trim + collapse spaces': m.trim().replace(/\s+/g, ' '),
  'JSON round trip': JSON.parse(JSON.stringify({m})).m,
  'NFKC normalisation': m.normalize('NFKC'),
  'remove format chars (\\p{Cf})': m.replace(/\p{Cf}/gu, ''),
  'ASCII+Japanese only': m.replace(/[^\x20-\x7e\u3000-\u30ff\u4e00-\u9fff]/g, ''),
  'retyped / paraphrased': '量子容量は難しいので順番に説明します。'
};
for (const [k, v] of Object.entries(cases)) console.log((has(v) ? 'SURVIVES ' : 'LOST     ') + k);
