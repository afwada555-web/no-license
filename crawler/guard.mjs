// Fetch API middleware. Run before any content cache or origin fetch.
const agents = /bot|crawler|spider|scrapy|slurp|anthropic-ai|claude|chatgpt|oai-search|perplexity|deepseek|bytespider|kimi|hunyuan|amazonbot|google-extended|googleother|xai-|meta-external|meta-webindexer|facebookexternalhit|ccbot|cohere-ai|grok|yandex|baidu|petal|applebot|archive\.org|ia_archiver|headlesschrome/i;
export async function guard(request, next) {
  const headers = {
    'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
    'Cache-Control': 'private, no-store',
    'Content-Type': 'text/plain; charset=utf-8'
  };
  const reply = (text, status) =>
    new Response(request.method === 'HEAD' ? null : text, {status, headers});
  if (new URL(request.url).pathname === '/robots.txt') {
    return reply('User-agent: *\nDisallow: /\n', 200);
  }
  const ua = (request.headers.get('user-agent') || '').trim();
  if (!ua || agents.test(ua)) return reply('Forbidden\n', 403);
  const upstream = await next(request);
  const response = new Response(upstream.body, upstream);
  response.headers.set('X-Robots-Tag', headers['X-Robots-Tag']);
  response.headers.set('Cache-Control', headers['Cache-Control']);
  return response;
}
export default {
  fetch(request, env) {
    return guard(request, req => env.ASSETS.fetch(req));
  }
};
