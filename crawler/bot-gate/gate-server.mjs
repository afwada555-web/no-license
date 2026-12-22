// gate-server.mjs
// Runs gate.mjs as a reverse proxy in front of any website.
//
//   visitor ──> gate-server (this file) ──> your site (UPSTREAM)
//
// Settings (environment variables):
//   UPSTREAM        address of your real site, e.g. http://127.0.0.1:8080  (required)
//   GATE_SECRET     random text of 32+ characters, kept private             (required)
//                   make one with:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
//   PORT            port to listen on (default 3000)
//   TRUST_PROXY=1   read the visitor's address from X-Real-IP. Set this only
//                   when nginx or another proxy you control sits in front and
//                   sets that header; otherwise anyone could fake an address.
//   ALLOW_BOTS      verified crawlers to let through, comma separated
//                   (default "Googlebot,Bingbot"; set "" to let none through)
//   DIFFICULTY      puzzle size in bits (default 16, about one second)
//   PAGES_PER_PASS  pages one solved puzzle is good for (default 100)
//   MAX_PARALLEL    responses one visitor may have open at once (default 8)
//   INSECURE_COOKIE=1  only for testing over plain http on your own machine
//
// Start:  UPSTREAM=http://127.0.0.1:8080 GATE_SECRET=... node gate-server.mjs

import http from 'node:http';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';
import {createGate} from './gate.mjs';

const upstream = (process.env.UPSTREAM || '').replace(/\/$/, '');
if (!upstream) {
  console.error('UPSTREAM is required, e.g. UPSTREAM=http://127.0.0.1:8080');
  process.exit(1);
}

const {gate} = createGate({
  secret: process.env.GATE_SECRET,
  difficulty: Number(process.env.DIFFICULTY || 16),
  pagesPerPass: Number(process.env.PAGES_PER_PASS || 100),
  maxParallel: Number(process.env.MAX_PARALLEL || 8),
  allowVerified: (process.env.ALLOW_BOTS ?? 'Googlebot,Bingbot').split(',').map(s => s.trim()).filter(Boolean),
  secureCookie: process.env.INSECURE_COOKIE !== '1',
  log: (...a) => console.log(new Date().toISOString(), ...a)
});

const HOP = new Set(['connection', 'keep-alive', 'proxy-connection', 'transfer-encoding',
  'upgrade', 'te', 'trailer', 'host', 'content-length']);

async function forward(request, ip) {
  const url = new URL(request.url);
  const headers = new Headers();
  for (const [k, v] of request.headers) if (!HOP.has(k)) headers.set(k, v);
  headers.set('x-forwarded-for', ip);
  headers.set('x-forwarded-host', url.host);
  const hasBody = !['GET', 'HEAD'].includes(request.method);
  const res = await fetch(upstream + url.pathname + url.search, {
    method: request.method, headers, redirect: 'manual',
    body: hasBody ? request.body : undefined, duplex: hasBody ? 'half' : undefined
  });
  // fetch has already decompressed the body, so these would now be wrong.
  const out = new Headers(res.headers);
  out.delete('content-encoding');
  out.delete('content-length');
  return new Response(res.body, {status: res.status, statusText: res.statusText, headers: out});
}

http.createServer(async (req, res) => {
  try {
    const ip = (process.env.TRUST_PROXY === '1' && req.headers['x-real-ip']) || req.socket.remoteAddress;
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) {
      headers.set(k, Array.isArray(v) ? v.join(', ') : v);
    }
    const hasBody = !['GET', 'HEAD'].includes(req.method);
    const request = new Request(`http://${req.headers.host || 'localhost'}${req.url}`, {
      method: req.method, headers,
      body: hasBody ? Readable.toWeb(req) : undefined, duplex: hasBody ? 'half' : undefined
    });
    const response = await gate(request, r => forward(r, ip), ip);
    res.statusCode = response.status;
    for (const [k, v] of response.headers) if (k !== 'set-cookie') res.setHeader(k, v);
    const cookies = response.headers.getSetCookie();
    if (cookies.length) res.setHeader('set-cookie', cookies);
    if (response.body && req.method !== 'HEAD') {
      // pipeline also stops the upstream when the visitor disconnects.
      await pipeline(Readable.fromWeb(response.body), res).catch(() => res.destroy());
    }
    else res.end();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.statusCode = 502;
    res.end();
  }
}).listen(Number(process.env.PORT || 3000), () => {
  console.log(`gate listening on :${process.env.PORT || 3000}, forwarding to ${upstream}`);
});
