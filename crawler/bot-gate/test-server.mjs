// node test-server.mjs: runs gate-server.mjs over real connections.
import assert from 'node:assert/strict';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const wait = ms => new Promise(r => setTimeout(r, ms));
let open = 0, peak = 0;
const site = http.createServer((req, res) => {
  open++; peak = Math.max(peak, open);
  res.on('close', () => open--);
  if (req.url === '/hang') { res.write('start'); return; }   // never finishes
  setTimeout(() => res.end('page ' + req.url), 30);
});
await new Promise(r => site.listen(0, '127.0.0.1', r));
const port = 20000 + Math.floor(Math.random() * 20000);
const child = spawn(process.execPath, [fileURLToPath(new URL('gate-server.mjs', import.meta.url))], {
  env: {...process.env, UPSTREAM: `http://127.0.0.1:${site.address().port}`, PORT: port, GATE_SECRET: 's'.repeat(40),
    DIFFICULTY: '4', INSECURE_COOKIE: '1'}, stdio: ['ignore', 'pipe', 'inherit']
});
const UA = 'Mozilla/5.0 Chrome/131.0 Safari/537.36';
let cookie = '';
function ask(path, {method = 'GET', body, abortAfter} = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({host: '127.0.0.1', port, path, method, agent: false, headers: {'User-Agent': UA, Cookie: cookie}}, res => {
      let text = '';
      if (abortAfter) setTimeout(() => { req.destroy(); resolve('aborted'); }, abortAfter);
      res.on('data', d => { text += d; });
      res.on('end', () => resolve({status: res.statusCode, headers: res.headers, text}));
      res.on('error', () => {});
    });
    req.on('error', err => { if (!abortAfter) reject(err); });
    req.end(body);
  });
}
try {
  await new Promise(r => child.stdout.once('data', r));
  const {token, bits} = JSON.parse((await ask('/')).text.match(/const d = (\{.*?\});/)[1]);
  let i = 0;
  while (Math.clz32(createHash('sha256').update(token.split('.')[0] + ':' + i).digest().readUInt32BE(0)) < bits) i++;
  const v = await ask('/__gate/verify', {method: 'POST', body: JSON.stringify({token, counter: i})});
  assert.equal(v.status, 204);
  cookie = v.headers['set-cookie'][0].split(';')[0];

  const all = await Promise.all(Array.from({length: 40}, (_, k) => ask('/p' + k)));
  assert.ok(all.every((r, k) => r.status === 200 && r.text === 'page /p' + k));
  assert.equal(peak, 8);
  console.log('ok 1 - 40 connections at once: all served, at most 8 at a time');

  for (let round = 0; round < 3; round++) await Promise.all(Array.from({length: 8}, () => ask('/hang', {abortAfter: 100})));
  await wait(200);
  assert.equal(open, 0);
  assert.equal((await ask('/after')).text, 'page /after');
  console.log('ok 2 - visitors who disconnect midway free their slots, here and upstream');
} finally {
  child.kill();
  site.closeAllConnections();
  site.close();
}
