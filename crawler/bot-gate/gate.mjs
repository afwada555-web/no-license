// gate.mjs
// Stops automated clients that lie about who they are, or that never answer.
//
//   Liars:        a request that claims to be a well-known crawler (Googlebot,
//                 Bingbot, Applebot, Baiduspider, YandexBot) is checked with
//                 reverse and forward DNS. If the address does not belong to
//                 that company, the address is banned.
//   Non-answerers: every other visitor without a valid pass gets a small
//                 proof-of-work puzzle that a real browser solves in about a
//                 second. A client that keeps asking for pages without ever
//                 answering, or keeps sending wrong answers, is banned.
//   Bulk readers: a pass is good for pagesPerPass pages, then a new puzzle is
//                 due. Each network gets freeSolves normal puzzles a day; after
//                 that they get harder, up to maxDifficulty. Reading costs one
//                 puzzle, copying a whole site costs thousands.
//   Parallel use: a pass may have maxParallel responses open at once. More than
//                 that wait their turn, and get 429 if the line is too long.
//   Honeypot:     any request under trapPrefix (forbidden in robots.txt) bans
//                 the address at once.
//   Honest bots:  clients that name themselves as unwanted crawlers or
//                 scripts are refused, but not banned.
//
// Works with the Fetch API Request/Response (Node.js 22+). gate-server.mjs
// puts it in front of any website as a reverse proxy.

import {createHmac, createHash, randomBytes, timingSafeEqual} from 'node:crypto';
import dns from 'node:dns/promises';

// Crawlers whose owners publish a way to check them by DNS.
export const KNOWN_BOTS = [
  {name: 'Googlebot',
   ua: /googlebot|google-inspectiontool|adsbot-google|mediapartners-google|storebot-google/i,
   // googleusercontent.com is left out on purpose: anyone renting a Google Cloud
   // server gets a name under it, so it proves nothing.
   domains: ['googlebot.com', 'google.com']},
  {name: 'Bingbot', ua: /bingbot|adidxbot|bingpreview/i, domains: ['search.msn.com']},
  {name: 'Applebot', ua: /applebot/i, domains: ['applebot.apple.com']},
  {name: 'Baiduspider', ua: /baiduspider/i, domains: ['baidu.com', 'baidu.jp']},
  {name: 'YandexBot', ua: /yandex/i, domains: ['yandex.ru', 'yandex.net', 'yandex.com']}
];

// Clients that say what they are. Refused, not banned.
export const DECLARED = new RegExp([
  'claudebot', 'claude-user', 'claude-searchbot', 'anthropic-ai',
  'googleother', 'google-cloudvertexbot', 'grokbot', 'grok-deepsearch', 'xai-',
  'gptbot', 'chatgpt-user', 'oai-searchbot',
  'deepseekbot', 'bytespider', 'doubaobot', 'petalbot', 'erniebot', 'hunyuan',
  'kimi', 'yisouspider', 'sogou', '360spider',
  'ccbot', 'perplexity', 'amazonbot', 'meta-external', 'meta-webindexer', 'cohere-ai',
  'scrapy', 'python-requests', 'python-urllib', 'aiohttp', 'httpx',
  'go-http-client', 'okhttp', 'java/', 'libwww-perl', 'curl/', 'wget/',
  'headlesschrome', 'phantomjs'
].map(s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).join('|'), 'i');

const b64url = buf => Buffer.from(buf).toString('base64url');

function leadingZeroBits(bytes) {
  let n = 0;
  for (const x of bytes) {
    if (x === 0) { n += 8; continue; }
    return n + Math.clz32(x) - 24;
  }
  return n;
}

function plainIp(ip) {
  return String(ip || '').replace(/^::ffff:/i, '');
}

function expandV6(ip) {
  const [head, tail = ''] = ip.split('::');
  const h = head ? head.split(':') : [];
  const t = tail ? tail.split(':') : [];
  const fill = ip.includes('::') ? Array(8 - h.length - t.length).fill('0') : [];
  return [...h, ...fill, ...t].map(p => p.padStart(4, '0'));
}

// A pass stays valid while the visitor stays on the same /24 (IPv4) or
// /64 (IPv6) network, so a phone that changes address slightly keeps it.
export function networkOf(ip) {
  const p = plainIp(ip);
  if (p.includes('.')) return p.split('.').slice(0, 3).join('.') + '.0/24';
  if (p.includes(':')) return expandV6(p).slice(0, 4).join(':') + '::/64';
  return p;
}

export function createGate(options = {}) {
  const o = {
    secret: '',
    difficulty: 16,              // leading zero bits: about 65,000 hashes
    maxDifficulty: 20,           // 16 times the work of 16 bits
    pagesPerPass: 100,
    assetCost: 0.1,              // an image, style, script or font, by response type
    maxParallel: 8,              // open responses per pass
    maxParallelNetwork: 64,      // open responses per network, all passes together
    maxWaiting: 100,             // waiting requests per pass
    maxWaitingNetwork: 500,
    waitSeconds: 10,
    freeSolves: 10,              // per network and day; then +1 bit per 5 solves
    solveWindowSeconds: 24 * 3600,
    cookieName: '__gate',
    cookieSeconds: 7 * 24 * 3600,
    challengeSeconds: 10 * 60,
    windowSeconds: 10 * 60,
    maxUnanswered: 8,            // puzzles handed out without any answer
    maxWrongAnswers: 3,
    banSeconds: 7 * 24 * 3600,
    trapPrefix: '/__trap/',
    allowVerified: ['Googlebot', 'Bingbot'],
    declared: DECLARED,
    knownBots: KNOWN_BOTS,
    secureCookie: true,
    resolver: {
      reverse: ip => dns.reverse(ip),
      lookup: host => dns.lookup(host, {all: true}).then(r => r.map(x => x.address))
    },
    now: () => Date.now(),
    log: () => {},
    ...options
  };
  if (!o.secret || o.secret.length < 32) {
    throw new Error('createGate: secret must be at least 32 characters');
  }

  const bans = new Map();      // ip -> {until, reason}
  const unanswered = new Map(); // ip -> {count, since}
  const wrong = new Map();      // ip -> {count, since}
  const usedNonces = new Map(); // nonce -> expiry
  const passes = new Map();     // pass id -> {used, until}
  const solves = new Map();     // network -> {count, since}
  const lanes = new Map();      // network -> {active, queue}
  const dnsCache = new Map();   // ip|bot -> {ok, until}
  let requests = 0;

  const sign = text => b64url(createHmac('sha256', o.secret).update(text).digest());
  const same = (a, b) => {
    const x = Buffer.from(String(a)), y = Buffer.from(String(b));
    return x.length === y.length && timingSafeEqual(x, y);
  };
  const uaId = ua => createHash('sha256').update(ua).digest('hex').slice(0, 16);

  const baseHeaders = () => ({
    'Cache-Control': 'private, no-store',
    'X-Robots-Tag': 'noindex, nofollow'
  });
  const refuse = (request, reason, status = 403) => {
    o.log('refuse', reason);
    return new Response(request.method === 'HEAD' ? null : 'Forbidden\n', {
      status, headers: {...baseHeaders(), 'Content-Type': 'text/plain; charset=utf-8'}
    });
  };
  const ban = (request, ip, reason) => {
    const until = o.now() + o.banSeconds * 1000;
    bans.set(plainIp(ip), {until, reason});
    o.log('ban', plainIp(ip), reason);
    return refuse(request, 'banned: ' + reason);
  };

  const bump = (map, ip, now) => {
    const key = plainIp(ip);
    let e = map.get(key);
    if (!e || now - e.since > o.windowSeconds * 1000) e = {count: 0, since: now};
    e.count++;
    map.set(key, e);
    return e.count;
  };

  function sweep(now) {
    for (const [k, v] of bans) if (v.until <= now) bans.delete(k);
    for (const [k, v] of usedNonces) if (v <= now) usedNonces.delete(k);
    for (const [k, v] of dnsCache) if (v.until <= now) dnsCache.delete(k);
    for (const [k, v] of passes) if (v.until <= now && !v.active && !v.waiting) passes.delete(k);
    for (const [k, v] of solves) if (now - v.since > o.solveWindowSeconds * 1000) solves.delete(k);
    for (const m of [unanswered, wrong]) {
      for (const [k, v] of m) if (now - v.since > o.windowSeconds * 1000) m.delete(k);
    }
  }

  async function isGenuine(ip, bot, now) {
    const key = plainIp(ip) + '|' + bot.name;
    const hit = dnsCache.get(key);
    if (hit && hit.until > now) return hit.ok;
    let ok = false;
    try {
      const names = await o.resolver.reverse(plainIp(ip));
      for (const name of names) {
        const host = name.toLowerCase().replace(/\.$/, '');
        if (!bot.domains.some(d => host === d || host.endsWith('.' + d))) continue;
        const addrs = (await o.resolver.lookup(host)).map(plainIp);
        if (addrs.includes(plainIp(ip))) { ok = true; break; }
      }
    } catch { ok = false; }
    dnsCache.set(key, {ok, until: now + 3600 * 1000});
    return ok;
  }

  function readCookie(request) {
    const raw = request.headers.get('cookie') || '';
    for (const part of raw.split(';')) {
      const [k, ...v] = part.trim().split('=');
      if (k === o.cookieName) return v.join('=');
    }
    return '';
  }

  // Returns the pass's page counter, or null if there is no valid pass.
  function readPass(request, ip, ua, now) {
    const [exp, id, sig] = readCookie(request).split('.');
    if (!exp || !id || !sig || Number(exp) * 1000 <= now) return null;
    if (!same(sig, sign(`pass|${exp}|${id}|${networkOf(ip)}|${uaId(ua)}`))) return null;
    let p = passes.get(id);
    if (!p) passes.set(id, p = {used: 0, active: 0, waiting: 0, until: Number(exp) * 1000});
    return p;
  }

  // Page loads stop at the limit. Images and form posts get 20% more, so a
  // page that is already open does not break halfway.
  function spent(request, pass) {
    const dest = request.headers.get('sec-fetch-dest');
    const midPage = !['GET', 'HEAD'].includes(request.method) || (dest && dest !== 'document');
    return pass.used >= o.pagesPerPass * (midPage ? 1.2 : 1);
  }

  // Charge a full page first, so parallel requests cannot slip through, then
  // give most of it back if your server says it was only an asset.
  async function serve(request, next, pass, ip) {
    pass.used += 1;
    const release = await takeSlot(networkOf(ip), pass);
    if (!release) {
      pass.used -= 1;
      o.log('busy', plainIp(ip));
      return new Response(request.method === 'HEAD' ? null : 'Too many requests at once\n', {
        status: 429,
        headers: {...baseHeaders(), 'Content-Type': 'text/plain; charset=utf-8', 'Retry-After': '5'}
      });
    }
    let response;
    try { response = await next(request); } catch (err) { release(); throw err; }
    const type = response.headers.get('content-type') || '';
    if (response.status === 304 || /^(image|font)\/|^text\/css|javascript/i.test(type)) pass.used -= 1 - o.assetCost;
    if (!response.body || request.method === 'HEAD') { release(); return response; }
    return new Response(watch(response.body, release), {
      status: response.status, statusText: response.statusText, headers: response.headers
    });
  }

  // A slot is a moment of use, so unlike pages or addresses it cannot be saved
  // up. Resolves to a release function, or null if there is no room to wait.
  function takeSlot(network, pass) {
    let lane = lanes.get(network);
    if (!lane) lanes.set(network, lane = {active: 0, queue: []});
    const free = p => p.active < o.maxParallel && lane.active < o.maxParallelNetwork;
    const start = p => {
      p.active++;
      lane.active++;
      let done = false;
      return () => {
        if (done) return;
        done = true;
        p.active--;
        lane.active--;
        for (let i = 0; i < lane.queue.length && lane.active < o.maxParallelNetwork;) {
          if (free(lane.queue[i].pass)) lane.queue.splice(i, 1)[0].go();
          else i++;
        }
        if (!lane.active && !lane.queue.length) lanes.delete(network);
      };
    };
    if (free(pass)) return start(pass);
    if (pass.waiting >= o.maxWaiting || lane.queue.length >= o.maxWaitingNetwork) return null;
    return new Promise(resolve => {
      pass.waiting++;
      const entry = {pass, go() { clearTimeout(timer); pass.waiting--; resolve(start(pass)); }};
      const timer = setTimeout(() => {
        lane.queue.splice(lane.queue.indexOf(entry), 1);
        pass.waiting--;
        resolve(null);
      }, o.waitSeconds * 1000);
      lane.queue.push(entry);
    });
  }

  // Passes a body through and calls done once it ends, fails or is cancelled.
  function watch(body, done) {
    const reader = body.getReader();
    return new ReadableStream({
      async pull(c) {
        try {
          const r = await reader.read();
          if (r.done) { done(); c.close(); } else c.enqueue(r.value);
        } catch (err) { done(); c.error(err); }
      },
      cancel(reason) { done(); return reader.cancel(reason); }
    });
  }

  function bitsFor(ip, now) {
    const s = solves.get(networkOf(ip));
    if (!s || now - s.since > o.solveWindowSeconds * 1000 || s.count < o.freeSolves) return o.difficulty;
    const extra = 1 + Math.floor((s.count - o.freeSolves) / 5);
    return Math.max(o.difficulty, Math.min(o.maxDifficulty, o.difficulty + extra));
  }

  function countSolve(ip, now) {
    const key = networkOf(ip);
    let s = solves.get(key);
    if (!s || now - s.since > o.solveWindowSeconds * 1000) solves.set(key, s = {count: 0, since: now});
    s.count++;
  }

  function passCookie(ip, ua, now) {
    const exp = Math.floor(now / 1000) + o.cookieSeconds;
    const id = b64url(randomBytes(12));
    const value = `${exp}.${id}.${sign(`pass|${exp}|${id}|${networkOf(ip)}|${uaId(ua)}`)}`;
    return `${o.cookieName}=${value}; Path=/; Max-Age=${o.cookieSeconds}; HttpOnly; SameSite=Lax` +
      (o.secureCookie ? '; Secure' : '');
  }

  function safeBack(url) {
    const back = url.pathname + url.search;
    return back.startsWith('/') && !back.startsWith('//') && !back.startsWith('/__gate/') ? back : '/';
  }

  function challenge(request, url, ip, ua, now, renewal) {
    // Someone whose pass just ran out is not treated as a non-answerer.
    if (!renewal && bump(unanswered, ip, now) > o.maxUnanswered) return ban(request, ip, 'never answered');
    const nonce = b64url(randomBytes(16));
    const exp = Math.floor(now / 1000) + o.challengeSeconds;
    const bits = bitsFor(ip, now);
    const token = `${nonce}.${exp}.${bits}.${sign(`puzzle|${nonce}|${exp}|${bits}|${networkOf(ip)}|${uaId(ua)}`)}`;
    const data = JSON.stringify({token, bits, back: safeBack(url)})
      .replace(/</g, '\\u003c');
    const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>確認中 / Checking</title></head>
<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem">
<p id="m">ブラウザを確認しています。数秒で表示されます。<br>Checking your browser. This takes a few seconds.</p>
<noscript><p>表示には JavaScript が必要です。<br>Please enable JavaScript to continue.</p></noscript>
<script id="gate-solver">
(async () => {
  const d = ${data};
  const m = document.getElementById('m');
  if (!(window.crypto && crypto.subtle)) {
    m.textContent = 'このページは HTTPS で開いてください。 Please open this page over HTTPS.';
    return;
  }
  const nonce = d.token.split('.')[0];
  const enc = new TextEncoder();
  const zeros = b => { let n = 0; for (const x of b) { if (x === 0) { n += 8; continue; } return n + Math.clz32(x) - 24; } return n; };
  for (let i = 0; ; i++) {
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(nonce + ':' + i)));
    if (zeros(h) < d.bits) continue;
    const r = await fetch('/__gate/verify', {
      method: 'POST', credentials: 'same-origin',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({token: d.token, counter: i})
    });
    if (r.ok) location.replace(d.back);
    else m.textContent = '確認できませんでした。再読み込みしてください。 Check failed. Please reload.';
    return;
  }
})();
</script></body></html>`;
    return new Response(request.method === 'HEAD' ? null : html, {
      status: 403,
      headers: {...baseHeaders(), 'Content-Type': 'text/html; charset=utf-8'}
    });
  }

  async function answer(request, ip, ua, now) {
    const fail = reason => bump(wrong, ip, now) >= o.maxWrongAnswers
      ? ban(request, ip, 'wrong answers')
      : refuse(request, 'answer rejected: ' + reason);
    let body;
    try {
      const text = await request.text();
      if (text.length > 2048) return fail('too long');
      body = JSON.parse(text);
    } catch { return fail('not JSON'); }
    const [nonce, exp, bits, sig] = String(body.token || '').split('.');
    const counter = Number(body.counter);
    if (!nonce || !exp || !bits || !sig || !Number.isSafeInteger(counter) || counter < 0) return fail('malformed');
    if (!same(sig, sign(`puzzle|${nonce}|${exp}|${bits}|${networkOf(ip)}|${uaId(ua)}`))) return fail('forged');
    if (Number(exp) * 1000 <= now) return fail('expired');
    if (usedNonces.has(nonce)) return fail('reused');
    const digest = createHash('sha256').update(`${nonce}:${counter}`).digest();
    if (leadingZeroBits(digest) < Number(bits)) return fail('wrong');
    usedNonces.set(nonce, Number(exp) * 1000);
    // Easy puzzles cannot be stored up and answered after the price has risen.
    if (Number(bits) < bitsFor(ip, now) - 1) return refuse(request, 'puzzle too easy by now');
    countSolve(ip, now);
    unanswered.delete(plainIp(ip));
    wrong.delete(plainIp(ip));
    o.log('pass', plainIp(ip));
    return new Response(null, {
      status: 204,
      headers: {...baseHeaders(), 'Set-Cookie': passCookie(ip, ua, now)}
    });
  }

  // request: Fetch API Request. next(request) returns the real page.
  // ip: the client's address as seen by your server.
  async function gate(request, next, ip) {
    const now = o.now();
    if (++requests % 1000 === 0) sweep(now);
    const url = new URL(request.url);
    const ua = (request.headers.get('user-agent') || '').trim();

    if (url.pathname === '/robots.txt') return next(request);

    const banned = bans.get(plainIp(ip));
    if (banned && banned.until > now) return refuse(request, 'banned: ' + banned.reason);

    if (url.pathname.startsWith(o.trapPrefix)) return ban(request, ip, 'entered honeypot');
    if (!ua) return refuse(request, 'no user-agent');

    const bot = o.knownBots.find(b => b.ua.test(ua));
    if (bot) {
      if (!(await isGenuine(ip, bot, now))) return ban(request, ip, `pretended to be ${bot.name}`);
      return o.allowVerified.includes(bot.name) ? next(request) : refuse(request, `${bot.name} not allowed`);
    }

    if (o.declared.test(ua)) return refuse(request, 'declared crawler or script');

    if (url.pathname === '/__gate/verify') {
      return request.method === 'POST' ? answer(request, ip, ua, now) : refuse(request, 'bad method', 405);
    }

    const pass = readPass(request, ip, ua, now);
    if (pass && !spent(request, pass)) return serve(request, next, pass, ip);
    return challenge(request, url, ip, ua, now, Boolean(pass));
  }

  return {gate, bans, unban: ip => bans.delete(plainIp(ip))};
}
