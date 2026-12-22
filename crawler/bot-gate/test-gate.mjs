// test-gate.mjs — run with: node test-gate.mjs
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
import {createGate, networkOf} from './gate.mjs';

let clock = Date.UTC(2026, 11, 22, 12, 0, 0);
const dnsTable = {
  reverse: {
    '66.249.66.1': ['crawl-66-249-66-1.googlebot.com'],
    '66.249.66.2': ['crawl-66-249-66-2.googlebot.com'],   // forward points elsewhere
    '203.0.113.9': ['host.evil.example'],
    '203.0.113.10': ['evilgooglebot.com'],
    '220.181.108.1': ['baiduspider-220-181-108-1.crawl.baidu.com']
  },
  lookup: {
    'crawl-66-249-66-1.googlebot.com': ['66.249.66.1'],
    'crawl-66-249-66-2.googlebot.com': ['66.249.99.99'],
    'evilgooglebot.com': ['203.0.113.10'],
    'baiduspider-220-181-108-1.crawl.baidu.com': ['220.181.108.1']
  }
};
const logs = [];
const {gate, bans} = createGate({
  secret: 'test-secret-test-secret-test-secret-0123',
  secureCookie: false,
  now: () => clock,
  log: (...a) => logs.push(a.join(' ')),
  resolver: {
    reverse: async ip => { if (!dnsTable.reverse[ip]) throw new Error('ENOTFOUND'); return dnsTable.reverse[ip]; },
    lookup: async host => dnsTable.lookup[host] || []
  }
});

const BROWSER = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
let upstreamHits = 0;
const next = () => { upstreamHits++; return new Response('real page'); };
const req = (path, {ua = BROWSER, cookie, method = 'GET', body} = {}) => {
  const headers = {'User-Agent': ua};
  if (cookie) headers.Cookie = cookie;
  if (body) headers['Content-Type'] = 'application/json';
  return new Request('https://example.org' + path, {method, headers, body});
};
// Reads the whole response, as a browser would, so that its slot is freed.
const read = async r => {
  const body = await r.arrayBuffer();
  return new Response(body.byteLength ? body : null, {status: r.status, headers: r.headers});
};
const go = async (ip, path = '/', opts) => read(await gate(req(path, opts), next, ip));

// A real browser: gets the puzzle, the page's own script solves it, then gets in.
async function browserVisit(ip, path = '/docs?a=1', ua = BROWSER) {
  const first = await go(ip, path, {ua});
  assert.equal(first.status, 403);
  const html = await first.text();
  const script = html.match(/<script id="gate-solver">([\s\S]*?)<\/script>/)[1];
  let cookie = '', replaced = null, message = '';
  const done = new Promise((resolve, reject) => {
    const ctx = {
      window: {crypto: webcrypto}, crypto: webcrypto, TextEncoder,
      document: {getElementById: () => ({set textContent(t) { message = t; resolve(); }})},
      location: {replace: url => { replaced = url; resolve(); }},
      fetch: async (url, init) => {
        const r = await gate(req(url, {ua, method: init.method, body: init.body}), next, ip);
        const sc = r.headers.get('set-cookie');
        if (sc) cookie = sc.split(';')[0];
        return r;
      }
    };
    vm.createContext(ctx);
    vm.runInContext(script, ctx);
    setTimeout(() => reject(new Error('solver timed out')), 20000);
  });
  const t0 = performance.now();
  await done;
  const ms = Math.round(performance.now() - t0);
  assert.equal(message, '', 'solver showed an error: ' + message);
  return {cookie, replaced, ms};
}

let n = 0;
const ok = name => console.log(`ok ${++n} - ${name}`);

// 1. Browser: puzzle, solve, pass.
const v = await browserVisit('198.51.100.20');
assert.equal(v.replaced, '/docs?a=1');
assert.match(v.cookie, /^__gate=\d+\.[\w-]+\.[\w-]+$/);
const page = await go('198.51.100.20', '/docs?a=1', {cookie: v.cookie});
assert.equal(page.status, 200);
assert.equal(await page.text(), 'real page');
ok(`browser solves the puzzle in its own script (${v.ms} ms) and gets the page`);

// 2. Same pass from a nearby address on the same /24 still works.
assert.equal((await go('198.51.100.77', '/', {cookie: v.cookie})).status, 200);
ok('pass survives an address change inside the same /24');

// 3. Pass copied to another network, or another user-agent, does not work.
assert.equal((await go('192.0.2.5', '/', {cookie: v.cookie})).status, 403);
assert.equal((await go('198.51.100.20', '/', {cookie: v.cookie, ua: BROWSER + ' Edg/131'})).status, 403);
ok('pass cannot be reused from another network or another browser');

// 4. Forged pass.
assert.equal((await go('198.51.100.21', '/', {cookie: '__gate=9999999999.id.forged'})).status, 403);
ok('forged pass is refused');

// 5. Pass expires.
const saved = clock;
clock += 8 * 24 * 3600 * 1000;
assert.equal((await go('198.51.100.20', '/', {cookie: v.cookie})).status, 403);
clock = saved;
ok('pass expires after 7 days');

// 6. Real Googlebot passes; fakes are banned.
assert.equal((await go('66.249.66.1', '/', {ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'})).status, 200);
ok('genuine Googlebot (reverse + forward DNS match) is let through');
for (const [ip, why] of [['203.0.113.9', 'reverse DNS is not Google'],
                         ['203.0.113.10', 'name only ends in "googlebot.com" without a dot'],
                         ['66.249.66.2', 'forward DNS points elsewhere'],
                         ['192.0.2.200', 'no reverse DNS at all']]) {
  const r = await go(ip, '/', {ua: 'Googlebot/2.1'});
  assert.equal(r.status, 403, why);
  assert.ok(bans.has(ip), why);
  assert.equal((await go(ip, '/', {ua: BROWSER})).status, 403, 'still banned as a browser: ' + why);
}
ok('fake Googlebots are banned, even after switching to a browser name (4 kinds of lie)');

// 7. Genuine but unwanted crawler: refused, not banned.
const baidu = await go('220.181.108.1', '/', {ua: 'Mozilla/5.0 (compatible; Baiduspider/2.0)'});
assert.equal(baidu.status, 403);
assert.ok(!bans.has('220.181.108.1'));
ok('genuine Baiduspider is refused but not banned');

// 8. Honest scripts and declared AI crawlers: refused, not banned.
for (const ua of ['Bytespider', 'DeepSeekBot/1.0', 'GPTBot/1.1', 'meta-externalagent/1.1', 'meta-webindexer/1.1', 'GoogleOther', 'Google-CloudVertexBot', 'GrokBot/1.0', 'xAI-Grok/1.0', 'ClaudeBot/1.0', 'python-requests/2.32', 'curl/8.5.0', 'Scrapy/2.11', 'KimiBot', 'Mozilla/5.0 HeadlessChrome/131']) {
  assert.equal((await go('198.51.100.30', '/', {ua})).status, 403, ua);
}
assert.ok(!bans.has('198.51.100.30'));
ok('declared crawlers and scripts are refused, not banned (15 names)');

// 9. Lies about being a browser but never answers: banned after 8 puzzles.
for (let i = 1; i <= 8; i++) {
  const r = await go('198.51.100.40', '/page' + i);
  assert.equal(r.status, 403);
  assert.match(await r.text(), /gate-solver/);
}
const ninth = await go('198.51.100.40', '/page9');
assert.equal(await ninth.text(), 'Forbidden\n');
assert.equal(bans.get('198.51.100.40').reason, 'never answered');
ok('client that never answers is banned on the 9th request');

// 10. Wrong answers: banned on the 3rd.
const puzzle = await (await go('198.51.100.50', '/')).text();
const token = JSON.parse(puzzle.match(/const d = (\{.*?\});/)[1]).token;
for (let i = 0; i < 3; i++) {
  await go('198.51.100.50', '/__gate/verify', {method: 'POST', body: JSON.stringify({token, counter: i})});
}
assert.equal(bans.get('198.51.100.50')?.reason, 'wrong answers');
ok('client that sends wrong answers is banned on the 3rd');

// 11. A correct answer cannot be replayed.
const v2 = await browserVisit('198.51.100.60');
assert.ok(v2.cookie);
const html2 = await (await go('198.51.100.61', '/')).text();
const token2 = JSON.parse(html2.match(/const d = (\{.*?\});/)[1]).token;
const nonce2 = token2.split('.')[0];
let counter = 0;
const enc = new TextEncoder();
for (;; counter++) {
  const h = new Uint8Array(await webcrypto.subtle.digest('SHA-256', enc.encode(nonce2 + ':' + counter)));
  let z = 0; for (const x of h) { if (x === 0) { z += 8; continue; } z += Math.clz32(x) - 24; break; }
  if (z >= 16) break;
}
const body2 = JSON.stringify({token: token2, counter});
assert.equal((await go('198.51.100.61', '/__gate/verify', {method: 'POST', body: body2})).status, 204);
assert.equal((await go('198.51.100.61', '/__gate/verify', {method: 'POST', body: body2})).status, 403);
ok('a solved puzzle cannot be used twice');

// 12. An answer solved on one network cannot be used from another.
assert.equal((await go('192.0.2.77', '/__gate/verify', {method: 'POST', body: body2})).status, 403);
ok('a puzzle answer is tied to the network it was issued to');

// 13. Honeypot bans at once, even with a browser name.
assert.equal((await go('198.51.100.70', '/__trap/x')).status, 403);
assert.equal(bans.get('198.51.100.70').reason, 'entered honeypot');
ok('honeypot bans immediately');

// 14. robots.txt stays readable, even for banned addresses.
assert.equal((await go('198.51.100.70', '/robots.txt')).status, 200);
ok('robots.txt is always served');

// 15. Bans end after 7 days.
clock += 7 * 24 * 3600 * 1000 + 1;
assert.equal((await go('198.51.100.70', '/')).status, 403);
assert.match(await (await go('198.51.100.70', '/')).text(), /gate-solver/);
ok('ban expires after 7 days (back to the puzzle, not the page)');

// 16. Address grouping.
assert.equal(networkOf('::ffff:198.51.100.9'), '198.51.100.0/24');
assert.equal(networkOf('2001:db8::1'), '2001:0db8:0000:0000::/64');
assert.equal(networkOf('2001:db8:1:2:3:4:5:6'), '2001:0db8:0001:0002::/64');
ok('IPv4 /24 and IPv6 /64 grouping');

// 17. No user-agent, HEAD request.
assert.equal((await go('198.51.100.80', '/', {ua: ''})).status, 403);
const head = await go('198.51.100.81', '/', {method: 'HEAD'});
assert.equal(head.status, 403);
assert.equal(await head.text(), '');
ok('empty user-agent refused; HEAD gets no body');

// 18. Page quota: a separate gate with a tiny puzzle, so many solves run fast.
{
  const {createHash} = await import('node:crypto');
  let now = clock;
  const g = createGate({secret: 'q'.repeat(40), difficulty: 4, maxDifficulty: 8, maxWaiting: 1000, secureCookie: false, now: () => now}).gate;
  let type = 'text/html';
  const site = () => new Response('x', {headers: {'Content-Type': type}});
  const send = async (path, {cookie, dest, method = 'GET', body} = {}, ip = '198.51.100.90') => {
    const headers = {'User-Agent': BROWSER};
    if (cookie) headers.Cookie = cookie;
    if (dest) headers['Sec-Fetch-Dest'] = dest;
    return read(await g(new Request('https://example.org' + path, {method, headers, body}), site, ip));
  };
  const puzzleOf = async r => JSON.parse((await r.text()).match(/const d = (\{.*?\});/)[1]);
  const answerTo = async (p, ip) => {
    const nonce = p.token.split('.')[0];
    let i = 0;
    const zeros = () => { const h = createHash('sha256').update(nonce + ':' + i).digest(); return Math.clz32(h.readUInt32BE(0)); };
    while (zeros() < p.bits) i++;
    return send('/__gate/verify', {method: 'POST', body: JSON.stringify({token: p.token, counter: i})}, ip);
  };
  const solve = async ip => {
    const p = await puzzleOf(await send('/', {}, ip));
    const r = await answerTo(p, ip);
    assert.equal(r.status, 204);
    return {bits: p.bits, cookie: r.headers.get('set-cookie').split(';')[0]};
  };

  const a = await solve();
  for (let i = 0; i < 100; i++) assert.equal((await send('/p' + i, {cookie: a.cookie})).status, 200);
  assert.equal((await send('/p100', {cookie: a.cookie})).status, 403);
  assert.equal((await send('/pic', {cookie: a.cookie, dest: 'image'})).status, 200);
  for (let i = 0; i < 50; i++) assert.match(await (await send('/', {cookie: a.cookie})).text(), /gate-solver/);
  ok('a pass ends after 100 pages, and running out never leads to a ban');

  const b = await solve('203.0.113.50');
  const burst = await Promise.all(Array.from({length: 500}, (_, i) => send('/b' + i, {cookie: b.cookie}, '203.0.113.50')));
  assert.equal(burst.filter(r => r.status === 200).length, 100);
  ok('500 parallel requests still get only 100 pages');

  const c = await solve('203.0.114.50');
  type = 'image/png';
  for (let i = 0; i < 900; i++) assert.equal((await send('/i' + i, {cookie: c.cookie, dest: 'image'}, '203.0.114.50')).status, 200);
  type = 'text/html';
  assert.equal((await send('/', {cookie: c.cookie}, '203.0.114.50')).status, 200);
  const d = await solve('203.0.115.50');
  for (let i = 0; i < 300; i++) await send('/h' + i, {cookie: d.cookie, dest: 'image'}, '203.0.115.50');
  assert.equal((await send('/', {cookie: d.cookie}, '203.0.115.50')).status, 403);
  ok('images cost a tenth of a page; claiming a page is an image does not make it cheaper');

  const ip = '192.0.2.10';
  const early = await puzzleOf(await send('/', {}, ip));
  const bits = [];
  for (let i = 0; i < 40; i++) bits.push((await solve(ip)).bits);
  assert.deepEqual([bits[0], bits[9], bits[10], bits[15], bits[39]], [4, 4, 5, 6, 8]);
  assert.equal((await answerTo(early, ip)).status, 403);
  assert.equal((await solve('192.0.3.10')).bits, 4);
  now += 24 * 3600 * 1000 + 1;
  assert.equal((await solve(ip)).bits, 4);
  ok('puzzles get harder per network, cannot be stored up, and reset after a day');
}

// 23. Parallel limit.
{
  const {createHash} = await import('node:crypto');
  const make = extra => createGate({secret: 'p'.repeat(40), difficulty: 1, maxDifficulty: 1, pagesPerPass: 1e6, secureCookie: false, ...extra}).gate;
  const tick = () => new Promise(r => setTimeout(r, 5));
  const passFor = async (g, ip) => {
    const ask = (path, init = {}) => g(new Request('https://example.org' + path, {...init, headers: {'User-Agent': BROWSER}}), null, ip);
    const {token, bits} = JSON.parse((await (await ask('/')).text()).match(/const d = (\{.*?\});/)[1]);
    let i = 0;
    while (Math.clz32(createHash('sha256').update(token.split('.')[0] + ':' + i).digest().readUInt32BE(0)) < bits) i++;
    return (await ask('/__gate/verify', {method: 'POST', body: JSON.stringify({token, counter: i})})).headers.get('set-cookie').split(';')[0];
  };
  let open = 0, peak = 0;
  const slow = async () => {
    open++; peak = Math.max(peak, open);
    await tick();
    return new Response(new ReadableStream({async pull(c) { await tick(); open--; c.enqueue(new Uint8Array(3)); c.close(); }}, {highWaterMark: 0}));
  };
  const get = (g, ip, cookie, site = slow, method = 'GET') =>
    g(new Request('https://example.org/x', {method, headers: {'User-Agent': BROWSER, Cookie: cookie}}), site, ip);

  let g = make(), ip = '198.51.100.5', cookie = await passFor(g, ip);
  const all = await Promise.all(Array.from({length: 60}, async () => { const r = await get(g, ip, cookie); await r.arrayBuffer(); return r.status; }));
  assert.ok(all.every(s => s === 200));
  assert.equal(peak, 8);
  ok('60 requests at once all succeed, but only 8 run at a time');

  g = make({maxWaiting: 5, waitSeconds: 0.05}); cookie = await passFor(g, ip);
  const plain = () => new Response('body');
  const held = await Promise.all(Array.from({length: 8}, () => get(g, ip, cookie, plain)));
  const extra = await Promise.all(Array.from({length: 7}, () => get(g, ip, cookie, plain)));
  assert.ok(extra.every(r => r.status === 429 && r.headers.get('retry-after')));
  await held[0].body.cancel();
  await held[1].text();
  for (let i = 0; i < 20; i++) { const r = await get(g, ip, cookie, plain); assert.equal(r.status, 200); await r.text(); }
  ok('a long line gets 429; finished and cancelled responses free their slot');

  for (let i = 0; i < 20; i++) {
    await assert.rejects(get(g, ip, cookie, () => { throw new Error('upstream down'); }));
    assert.equal((await get(g, ip, cookie, plain, 'HEAD')).status, 200);
    assert.equal((await get(g, ip, cookie, () => new Response(null, {status: 304}))).status, 304);
  }
  assert.equal((await get(g, ip, cookie, plain)).status, 200);
  ok('upstream errors, HEAD and empty responses do not leak slots');

  g = make({maxParallelNetwork: 12}); open = peak = 0;
  const c1 = await passFor(g, '198.51.100.5'), c2 = await passFor(g, '198.51.100.6'), c3 = await passFor(g, '203.0.113.5');
  const load = (c, from) => Array.from({length: 20}, async () => { const r = await get(g, from, c); await r.arrayBuffer(); assert.equal(r.status, 200); });
  await Promise.all([...load(c1, '198.51.100.5'), ...load(c2, '198.51.100.6')]);
  assert.equal(peak, 12);
  open = peak = 0;
  await Promise.all([...load(c1, '198.51.100.5'), ...load(c2, '198.51.100.6'), ...load(c3, '203.0.113.5')]);
  assert.equal(peak, 20);
  ok('passes on one network share its limit; another network is not slowed');
}

console.log(`\n${n} checks passed. Upstream was reached ${upstreamHits} times.`);
