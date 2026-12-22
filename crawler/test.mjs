import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from './guard.mjs';
let count = 0;
const env = {ASSETS: {fetch: () => { count++; return new Response('ok'); }}};
const run = (ua, path = '/', method = 'GET') => worker.fetch(new Request(
  'https://example.org' + path, {headers: {'User-Agent': ua}, method}
), env);
const blocked = ['GPTBot','ChatGPT-User','OAI-SearchBot','ClaudeBot','Claude-Web',
  'Claude-User','Claude-SearchBot','anthropic-ai','Googlebot','Bingbot','CCBot',
  'Bytespider','DeepSeekBot','Amazonbot','meta-externalagent','meta-externalfetcher','meta-webindexer','meta-externalads','PerplexityBot',
  'DuckDuckBot','Applebot','Baiduspider','Scrapy','', 'HeadlessChrome','YisouSpider','Sogou web spider','Sogou inst spider','360Spider',
  'DoubaoBot','ERNIEBot','Hunyuan','KimiBot','Kimi-SearchBot','Kimi-User','Kimi-Agent',
  'GoogleOther','Google-CloudVertexBot','GrokBot','xAI-Grok','Grok-DeepSearch','xAI-SearchBot'];
for (const ua of blocked) {
  for (const method of ['GET','HEAD']) {
    assert.equal((await run(ua.toLowerCase(), '/docs/file.txt?raw=1', method)).status, 403, ua);
  }
}
assert.equal(await (await run('GPTBot','/robots.txt')).text(),
  readFileSync(new URL('../robots.txt', import.meta.url), 'utf8'));
assert.equal(count, 0);
const result = await run('Mozilla/5.0 Safari/605.1');
assert.equal(await result.text(), 'ok');
assert.match(result.headers.get('X-Robots-Tag'), /noindex/);
assert.equal(count, 1);
console.log(blocked.length * 2, 'blocked requests, robots and browser checks passed');
