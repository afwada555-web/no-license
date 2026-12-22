// node tool/test-pick.mjs          small and near-complete choices (1 second)
// node tool/test-pick.mjs --all    73,728 choices, not all 2^28: every combination of the root exclusions, each also with
//                                   some regions, and every combination of regions (about 90 seconds)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {IDS, complete, ITEMS, ROOT_IDS, pickLicense, pickRobots} from './pick.mjs';
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const L = read('LICENSE'), R = read('crawler-blocking/robots.txt');
const me = {holder: 'Alice $& Co', year: 2027};
assert.equal(pickLicense(L, {include: ROOT_IDS, holder: 'afwada555-web', year: 2026}), L);

const NAMES = {
  anthropic: /Claude|Anthropic/i, deepseek: /DeepSeek|High-Flyer/i, openai: /OpenAI|GPT|OAI-/i, google: /Google|Gemini|Alphabet/i,
  xai: /\bxAI|Grok/i, microsoft: /Microsoft|GitHub|Copilot|Bing/i, meta: /\bMeta\b|Llama|facebook/i,
  'china-ai': /Alibaba|Baidu|Tencent|Kimi|ByteDance|Huawei|Sogou|360Spider/i,
  cn: /People's Republic of China|People's Liberation/, kp: /Democratic\s+People's\s+Republic\s+of\s+Korea|Korean People's/, ir: /Islamic Republic of Iran|Revolutionary Guard/,
  ru: /Russia/, communist: /Ruling\s+Communist/, dictators: /Dictatorial/i, terrorists: /Terrorist Organization|terrorist\s+activities|ISIL/
};
let n = 0;
function verify(include) {
  n++;
  const t = pickLicense(L, {...me, include}), at = include.join(','), r = pickRobots(R, include);
  include = complete(include);
  assert.ok(t.includes('Copyright (c) 2027 Alice $& Co'), at);
  assert.ok(!/undefined|NaN|\n\n\n|[ \t]\n|false/.test(t), 'broken text: ' + at);
  assert.ok(t.split('\n').every(l => l.length <= 81), 'long line: ' + at);
  assert.equal(t.startsWith('MIT + NO '), include.length > 0, 'name must start with MIT +: ' + at);
  if (!include.length) { assert.ok(t.startsWith('MIT License') && !/Excluded|COVERED/i.test(t)); return; }
  for (const id of ROOT_IDS) assert.equal(NAMES[id].test(t), include.includes(id), `${id} in [${at}]`);
  const flat = t.replace(/\s+/g, ' '), regions = ITEMS.filter(i => i.group === 'region');
  const def = flat.match(/"Restricted Region" means (.*?) "Regional Organization" means/)?.[1] ?? '';
  for (const r of regions) {
    assert.equal(def.includes(r.where.replace(/\s+/g, ' ')), include.includes(r.id), `${r.id} in [${at}]`);
    assert.equal(flat.split('Based on')[0].includes(r.title), include.includes(r.id), `${r.id} title [${at}]`);
  }
  const region = regions.some(r => include.includes(r.id));
  for (const s of ['Restricted Region', 'Regional Organization', '(g) each Regional Organization.', 'solely because it controls, or is under common control with, a Regional Organization'])
    assert.equal(flat.includes(s), region, s + ' ' + at);
  assert.equal(/^4\.4 /m.test(t), region || ['google', 'xai', 'microsoft', 'meta'].some(i => include.includes(i)), at);
  if (!/^4\.4 /m.test(t)) assert.ok(!/Section 4\.4/.test(t), at);
  const orgs = include.some(i => ITEMS.find(x => x.id === i).group !== 'ai'), ai = include.some(i => ITEMS.find(x => x.id === i).group === 'ai');
  assert.equal(/\(b\) each Named Developer/.test(t), ai, at);
  assert.equal(/\(c\) each Restricted Organization/.test(t), orgs, at);
  // The rules that do the work are always there, word for word.
  for (const s of ['4.1  ', '4.2  ', '4.3  ', '5.1  ', '5.2  ', '5.3  ', '5.4  ', '5.5  ', '5.6  ', '5.7  ']) {
    const p = x => { const a = x.indexOf('\n' + s); return x.slice(a, x.indexOf('\n\n', a)); };
    assert.equal(p(t), p(L), s + at);
  }
  assert.ok(t.includes('Nothing in this license excludes any natural person on the basis of\nnationality'), at);
  assert.ok(t.includes('does not meet the Open Source'), at);
  for (const id of IDS.slice(0, 8)) if (id !== 'microsoft') assert.equal(NAMES[id].test(r.split('\n').filter(l => l.startsWith('User-agent')).join('\n')) , include.includes(id) || (include.includes('us') && !['deepseek', 'china-ai'].includes(id)), 'robots ' + id + ' ' + at);
}
const all = process.argv.includes('--all');
const from = (ids, m) => ids.filter((_, i) => m >> i & 1);
const REGIONS = IDS.filter(i => !ROOT_IDS.includes(i));
for (let m = 0; m < 2 ** ROOT_IDS.length; m++) {
  const p = from(ROOT_IDS, m);
  if (all || p.length < 3 || p.length > ROOT_IDS.length - 3) {
    verify(p);
    verify([...p, ...from(REGIONS, 1 + (m * 7919) % (2 ** REGIONS.length - 1))]);
  }
}
for (let m = 1; m < 2 ** REGIONS.length; m++) if (all || from(REGIONS, m).length < 3) verify(from(REGIONS, m));
verify(IDS);
assert.match(pickLicense(L, {...me, include: ['china-ai', 'cn']}), /- DeepSeek \(Hangzhou[^]*- DeepSeek, including[^]*- DeepSeekBot/);
assert.ok(!/Alibaba/.test(pickLicense(L, {...me, include: ['deepseek']})));
for (const bad of [{include: ['nobody']}, {holder: ''}, {holder: 'a\nb'}, {year: 26}, {include: undefined}])
  assert.throws(() => pickLicense(L, {include: ['openai'], ...me, ...bad}));
const page = read('docs/index.html');
assert.equal(page, (await import('./build-page.mjs')).buildPage(), 'docs/index.html is out of date: run node tool/build-page.mjs');
console.log(`${n} combinations and 5 invalid settings checked`);
