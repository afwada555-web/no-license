// build-page.mjs: writes docs/index.html from page.html, pick.mjs, the LICENSE
// and robots.txt. Run it after changing any of them; test-pick.mjs checks.

import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
export function buildPage() {
  const js = v => JSON.stringify(v).replace(/</g, '\\u003c');
  const parts = {
    '/*PICK*/': read('tool/pick.mjs').replace(/^export /gm, ''),
    '/*LICENSE*/': js(read('LICENSE')),
    '/*ROBOTS*/': js(read('crawler-blocking/robots.txt'))
  };
  return read('tool/page.html').replace(/\/\*(PICK|LICENSE|ROBOTS)\*\//g, m => parts[m]);
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  fs.mkdirSync(new URL('../docs/', import.meta.url), {recursive: true});
  fs.writeFileSync(new URL('../docs/index.html', import.meta.url), buildPage());
  console.log('docs/index.html');
}
