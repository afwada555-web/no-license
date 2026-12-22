// pick.mjs: takes only the chosen exclusions out of the root LICENSE.
//
// Regions are the exception: the root LICENSE has none, so their wording is here.
//
// Pure functions, used by both the command line (pick-license.mjs) and the
// page (docs/index.html). The root LICENSE stays the only source of the text:
// everything here removes or shortens parts of it. If the LICENSE changes in a
// way this file does not expect, it stops with an error instead of guessing.

export const ITEMS = [
  {id: 'anthropic', group: 'ai', title: 'NO CLAUDE', ja: 'Anthropic', sub: 'Claude'},
  {id: 'deepseek', group: 'ai', title: 'NO DEEPSEEK', ja: 'DeepSeek', sub: 'DeepSeek'},
  {id: 'openai', group: 'ai', title: 'NO OPENAI', ja: 'OpenAI', sub: 'ChatGPT, GPT'},
  {id: 'google', group: 'ai', title: 'NO GOOGLE', ja: 'Google', sub: 'Gemini'},
  {id: 'xai', group: 'ai', title: 'NO XAI', ja: 'xAI', sub: 'Grok, X'},
  {id: 'microsoft', group: 'ai', title: 'NO MICROSOFT', ja: 'Microsoft', sub: 'Copilot, GitHub'},
  {id: 'meta', group: 'ai', title: 'NO META', ja: 'Meta', sub: 'Llama'},
  {id: 'china-ai', group: 'ai', title: 'NO CHINESE AI DEVELOPERS', ja: '中国のAI企業（指定24社）', sub: 'DeepSeek, Qwen, Kimi ほか'},
  {id: 'cn', group: 'org', title: 'CHINA', ja: '中国', sub: '政府・軍・国有企業・国立大学・制裁対象'},
  {id: 'kp', group: 'org', title: 'NORTH KOREA', ja: '北朝鮮', sub: '政府・軍・国有企業・国立大学・制裁対象'},
  {id: 'ir', group: 'org', title: 'IRAN', ja: 'イラン', sub: '政府・軍・国有企業・国立大学・制裁対象'},
  {id: 'ru', group: 'org', title: 'RUSSIA', ja: 'ロシア', sub: '政府・軍・国有企業・国立大学・制裁対象'},
  {id: 'communist', group: 'org', title: 'NO RULING COMMUNIST PARTIES', ja: '支配政党の共産党', sub: '中国・北朝鮮・ベトナム・ラオス・キューバ'},
  {id: 'dictators', group: 'org', title: 'NO DICTATORIAL GOVERNMENTS', ja: '独裁政府', sub: 'V-Demで3年連続「閉鎖的独裁」'},
  {id: 'terrorists', group: 'org', title: 'NO TERRORIST ORGANIZATIONS', ja: 'テロ組織', sub: '宗教・思想を問わず'},
  // `where` is the text used in the definition of "Restricted Region".
  {id: 'us', group: 'region', title: 'NO AMERICA', ja: 'アメリカ', sub: 'GitHub や Apple の会社も',
    where: 'the United States of America, including its states, the District of Columbia and its territories'},
  {id: 'ca', group: 'region', title: 'NO CANADA', ja: 'カナダ', sub: '', where: 'Canada'},
  {id: 'eu', group: 'region', title: 'NO EUROPEAN UNION', ja: 'EU', sub: '27か国とEUの機関',
    where: `the European Union, meaning Austria, Belgium, Bulgaria, Croatia, Cyprus, Czechia, Denmark, Estonia, Finland,
      France, Germany, Greece, Hungary, Ireland, Italy, Latvia, Lithuania, Luxembourg, Malta, the Netherlands, Poland,
      Portugal, Romania, Slovakia, Slovenia, Spain and Sweden, together with the institutions, bodies and agencies of the Union`},
  {id: 'uk', group: 'region', title: 'NO UNITED KINGDOM', ja: 'イギリス', sub: '', where: 'the United Kingdom of Great Britain and Northern Ireland'},
  {id: 'il', group: 'region', title: 'NO ISRAEL', ja: 'イスラエル', sub: '', where: 'the State of Israel'},
  {id: 'jp', group: 'region', title: 'NO JAPAN', ja: '日本', sub: '', where: 'Japan'},
  {id: 'kr', group: 'region', title: 'NO SOUTH KOREA', ja: '韓国', sub: '', where: 'the Republic of Korea'},
  {id: 'in', group: 'region', title: 'NO INDIA', ja: 'インド', sub: '', where: 'the Republic of India'},
  {id: 'sea', group: 'region', title: 'NO SOUTHEAST ASIA', ja: '東南アジア', sub: '11か国',
    where: `Southeast Asia, meaning Brunei Darussalam, Cambodia, Indonesia, Lao People's Democratic Republic, Malaysia, Myanmar,
      the Philippines, Singapore, Thailand, Timor-Leste and Viet Nam`},
  {id: 'wa', group: 'region', title: 'NO WESTERN ASIA', ja: '西アジア（中東）', sub: '国連の区分。トルコなども', where: m49('Western Asia')},
  {id: 'af', group: 'region', title: 'NO AFRICA', ja: 'アフリカ', sub: '国連の区分', where: m49('Africa')},
  {id: 'la', group: 'region', title: 'NO LATIN AMERICA', ja: '中南米・カリブ', sub: '国連の区分', where: m49('Latin America and the Caribbean')},
  {id: 'oc', group: 'region', title: 'NO OCEANIA', ja: 'オセアニア', sub: '国連の区分', where: m49('Oceania')}
];
function m49(name) {
  return `${name}, meaning the countries and areas that the United Nations M49 standard, as published in December 2026, places under that name`;
}
// The choice that gives the root LICENSE itself.
export const ROOT_IDS = ITEMS.filter(i => i.group !== 'region').map(i => i.id);
export const IDS = ITEMS.map(i => i.id);
// "Chinese AI developers" would be a false name without DeepSeek, so it always brings DeepSeek along.
export const complete = ids => IDS.filter(i => ids.includes(i) || (i === 'deepseek' && ids.includes('china-ai')));
const ORIGINAL = {holder: 'afwada555-web', year: 2026};
const COUNTRIES = ['cn', 'kp', 'ir', 'ru'];
const EXCEPTED = ['google', 'xai', 'microsoft', 'meta'];

const and = (a, word = 'and') => a.length < 3 ? a.join(` ${word} `) : `${a.slice(0, -1).join(', ')} ${word} ${a.at(-1)}`;

function wrap(text, first = '', rest = first, width = 78) {
  const lines = [first];
  let empty = true;
  for (const w of text.split(/\s+/).filter(Boolean)) {
    if (!empty && (lines.at(-1) + ' ' + w).length > width) { lines.push(rest + w); continue; }
    lines[lines.length - 1] += (empty ? '' : ' ') + w;
    empty = false;
  }
  return lines.join('\n');
}

export function check({include, holder, year}) {
  const e = [];
  const bad = (include ?? []).filter(i => !IDS.includes(i));
  if (!Array.isArray(include) || bad.length) e.push('選べる項目は次のとおりです: ' + IDS.join(', '));
  if (typeof holder !== 'string' || !holder.trim() || holder.trim() !== holder || holder.length > 100 ||
      /[\p{Cc}\p{Cf}\u2028\u2029]/u.test(holder)) e.push('著作権者名を1行、100文字以内で書いてください');
  if (!Number.isInteger(year) || year < 1900 || year > 2999) e.push('年を4桁の数字で書いてください');
  if (e.length) throw new Error(e.join('\n'));
}

function mit(source, holder, year) {
  const grab = (from, to) => {
    const a = source.indexOf(from), b = source.indexOf(to, a);
    if (a < 0 || b < 0) throw new Error('LICENSE に見つからない箇所: ' + from);
    return source.slice(a, b + to.length);
  };
  const s = t => wrap(t.replaceAll('COVERED MATERIALS ARE', 'SOFTWARE IS').replaceAll('COVERED MATERIALS', 'SOFTWARE'));
  return `MIT License\n\nCopyright (c) ${year} ${holder}\n\n` + wrap(`Permission is hereby granted, free of charge, to any person
obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or
sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following
conditions:`) + '\n\n' + wrap(`The above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software.`) + '\n\n' + s(grab('THE COVERED MATERIALS ARE PROVIDED', 'IN THE COVERED MATERIALS.')) + '\n';
}

export function pickLicense(source, {include, holder, year}) {
  check({include, holder, year});
  const on = new Set(complete(include));
  const has = id => on.has(id);
  if (!on.size) return mit(source, holder, year);

  let t = source;
  const swap = (from, to) => {
    if (t.split(from).length !== 2) throw new Error('LICENSE に見つからない箇所: ' + from.slice(0, 80));
    t = t.replace(from, () => to);
  };
  // Replaces from the start of `from` up to (not including) the start of `to`.
  const span = (from, to, text) => {
    const a = t.indexOf(from), b = t.indexOf(to, a + from.length);
    if (a < 0 || b < 0 || t.indexOf(from, a + 1) >= 0) throw new Error('LICENSE に見つからない箇所: ' + from.slice(0, 80));
    t = t.slice(0, a) + text + t.slice(b);
  };
  const regions = ITEMS.filter(i => i.group === 'region' && has(i.id));
  const full = !regions.length && on.size === ROOT_IDS.length;
  const mine = holder === ORIGINAL.holder && year === ORIGINAL.year;
  const countries = COUNTRIES.filter(has);
  const bodies = [has('communist') && 'Ruling Communist Party', has('dictators') && 'Dictatorial Government'].filter(Boolean);
  const orgs = countries.length || bodies.length || has('terrorists') || regions.length;
  const devs = ITEMS.filter(i => i.group === 'ai' && has(i.id));

  swap(`Copyright (c) ${ORIGINAL.year} ${ORIGINAL.holder}`, `Copyright (c) ${year} ${holder}`);
  if (!full || !mine) {
    const version = t.match(/^Version (\S+)$/m)[1];
    if (!full) {
      const names = [...devs.map(i => i.title),
        ...(countries.length ? [`NO RESTRICTED ORGANIZATIONS OF ${and(ITEMS.filter(i => countries.includes(i.id)).map(i => i.title), 'OR')}`] : []),
        ...ITEMS.filter(i => ['communist', 'dictators', 'terrorists'].includes(i.id) && has(i.id)).map(i => i.title),
        ...regions.map(i => i.title)];
      t = wrap(['MIT', ...names].join(' + ') + ' License') + '\n' + t.slice(t.indexOf('Version '));
      swap(`Version ${version}\n`, `Based on version ${version} of the no-license text. Selected exclusions only.\n`);
    }
    span('Any version of the Covered Materials that the copyright holder previously', '\n\n====', wrap(
      `Rights already granted for earlier copies of the Covered Materials under other terms remain in effect.
       This license applies only to copies distributed with this license notice.`));
  }
  if (full) return t;

  // Countries
  if (!countries.length) {
    span('"Restricted Country" means', '"Restricted Lists" means', '"Restricted Country" means no country in this version.\n\n');
    span('"Restricted Lists" means', '"Ruling Communist Party" means', '"Restricted Lists" means no list in this version.\n\n');
    swap('For example, paragraph (b) of "Restricted Organization" still requires\nboth the specified country connection and a Restricted List entry.\n', '');
    span('For a sole proprietor this business test replaces', 'A trade name, mailing address', '');
  } else if (countries.length < 4) {
    const names = {cn: ["the People's Republic of China, including the Hong Kong and Macau Special Administrative Regions"],
      kp: ["the Democratic People's Republic of Korea"], ir: ['the Islamic Republic of Iran'], ru: ['the Russian Federation']};
    span('"Restricted Country" means', '"Restricted Lists" means', countries.length === 1
      ? wrap(`"Restricted Country" means ${names[countries[0]]}.`) + '\n\n'
      : '"Restricted Country" means each of the following:\n' + countries.map((c, i) =>
        wrap(names[c] + (i === countries.length - 1 ? '.' : i === countries.length - 2 ? '; and' : ';'), `  (${'abcd'[i]}) `, '      ')).join('\n') + '\n\n');
    const forces = {cn: ['the Chinese Communist Party', "the People's Liberation Army"], kp: ["the Korean People's Army"],
      ir: ['the Islamic Revolutionary Guard Corps'], ru: ['the Armed Forces of the Russian Federation']};
    span("      Country, including the Chinese Communist Party, the People's Liberation", '  (b) any entity that is organized',
      wrap(`Country, including ${and(countries.flatMap(c => forces[c]))};`, '      ') + '\n');
  }

  // Parties, governments, terrorist organizations
  if (!has('communist')) span('"Ruling Communist Party" means', '"Dictatorial Government" means', '');
  if (!has('dictators')) span('"Dictatorial Government" means', '"Terrorist Organization" means', '');
  if (!has('terrorists')) {
    span('"Terrorist Organization" means', '"Restricted Organization" means', '');
    swap('Intermediary, in the business capacity described below, or for the terrorist\nactivities described below.',
      'Intermediary or in the business capacity described below.');
    span('community alone never excludes a natural person or an organization. A person', 'For paragraph (g) of',
      'community alone never excludes a natural person or an organization.\n\n');
  }
  if (!orgs) {
    span('"Restricted Organization" means', 'A public hospital, school', '"Restricted Organization" means no organization in this version.\n\n');
  } else {
    if (!countries.length) span('  (a) the government of a Restricted Country', '  (d) each Ruling',
      '  (a) [not used in this version];\n  (b) [not used in this version];\n  (c) [not used in this version];\n');
    if (!has('communist')) swap('  (d) each Ruling Communist Party;', '  (d) [not used in this version];');
    if (!has('dictators')) swap('  (e) each Dictatorial Government; and', '  (e) [not used in this version]; and');
    if (!has('terrorists')) swap('  (f) each Terrorist Organization.', '  (f) [not used in this version].');
  }
  if (!bodies.length) {
    span('A public hospital, school, university or humanitarian', '"Named Developer" means', '');
    swap('These rules do not displace the public-service exception following the\ndefinition of "Restricted Organization" or expand the Restricted Lists.',
      'These rules do not expand the Restricted Lists.');
    span('a natural person. A person who holds office in', 'Religion, religious practice', 'a natural person.\n\n');
  } else {
    if (!countries.length) swap('intelligence, surveillance, censorship or propaganda purposes. Paragraphs\n(a) through (c) continue to apply independently.',
      'intelligence, surveillance, censorship or propaganda purposes.');
    if (bodies.length === 1) {
      swap('solely because of paragraph (d) or (e) above', `solely because of paragraph ${has('communist') ? '(d)' : '(e)'} above`);
      swap('the direction of a Ruling Communist Party or Dictatorial Government is', `the direction of a ${bodies[0]} is`);
    }
  }

  // Whole regions: every organization based there, not only the sanctioned ones.
  if (regions.length) {
    const list = regions.map((r, i) => wrap(r.where + (i === regions.length - 1 ? '.' : i === regions.length - 2 ? '; and' : ';'),
      `  (${'abcdefghijklm'[i]}) `, '      ')).join('\n');
    const n = regions.length > 1;
    swap('"Restricted Organization" means any of the following:', (n
      ? '"Restricted Region" means each of the following:\n' + list
      : wrap(`"Restricted Region" means ${regions[0].where}.`)) + '\n' + wrap(`Later changes in the membership of ${n ? 'a' : 'the'}
        region do not amend this list.`) + `

"Regional Organization" means any of the following:
  (a) the national, regional and local governments and public authorities of
      a Restricted Region, including agencies, armed forces and intelligence
      services; and
  (b) any entity that is organized under the laws of, headquartered in, or
      has its principal place of business in a Restricted Region, including
      companies, partnerships, foundations, universities, research institutes
      and nonprofit organizations. No Restricted List entry is required.
An organization outside a Restricted Region is not an Affiliate for the
purposes of this license solely because it controls, or is under common
control with, a Regional Organization. A subsidiary there is excluded; its
parent elsewhere is not. Paragraph (h) of "Excluded Entity" still covers
entities that a Regional Organization controls.

"Restricted Organization" means any of the following:`);
    const ef = t.match(/^( {2}\(e\) .*); and\n( {2}\(f\) .*)\.$/m);
    if (!ef) throw new Error('LICENSE の Restricted Organization の (e)(f) が見つかりません');
    swap(ef[0], `${ef[1]};\n${ef[2]}; and\n  (g) each Regional Organization.`);
    if (bodies.length) {
      if (countries.length) swap('(a) through (c) continue to apply independently.', '(a) through (c) and (g) continue to apply independently.');
      else swap('censorship or propaganda purposes.\n\n"Named', 'censorship or propaganda purposes.\nParagraph (g) continues to apply independently.\n\n"Named');
    }
    if (countries.length) {
      swap('is in a Restricted Country or it is controlled under paragraph (h) of\n"Excluded Entity". Apply',
        'is in a Restricted Country or a Restricted Region, or it is controlled\nunder paragraph (h) of "Excluded Entity".\nApply');
      swap('this business test replaces paragraph (b)\nof "Restricted Organization" and does not require a Restricted List entry.',
        'this business test replaces paragraphs (b)\nand (g) of "Restricted Organization" and does not require a Restricted List\nentry.');
    } else {
      swap('is in a Restricted Country or it is controlled', 'is in a Restricted Region or it is controlled');
      swap('A trade name, mailing address or residence alone', 'For a sole proprietor this business test replaces\nparagraph (g) of "Restricted Organization".\nA trade name, mailing address or residence alone');
    }
  }

  // Companies
  if (!has('anthropic')) swap('  (a) Anthropic, PBC;', '  (a) [not used in this version];');
  if (!devs.length) swap('  (b) each Named Developer;', '  (b) [not used in this version];');
  if (!devs.length) swap('"Named Developer" means each organization listed in Appendix A.', '"Named Developer" means no organization in this version.');
  if (!orgs) swap('  (c) each Restricted Organization;', '  (c) [not used in this version];');

  const ex = EXCEPTED.filter(has);
  if (!ex.length && !regions.length) span('4.4  For Google, xAI', '====', '');
  else if (ex.length < 4 || regions.length) {
    const label = {google: 'Google', xai: 'xAI', microsoft: 'Microsoft', meta: 'Meta'};
    const model = {google: 'Gemini', xai: 'Grok', microsoft: 'Copilot', meta: 'Meta AI'};
    const search = [has('google') && 'Googlebot', has('microsoft') && 'Bingbot'].filter(Boolean);
    const anyone = regions.length && 'any Regional Organization that is not excluded on another ground';
    const only = [ex.length && `${and(ex.map(i => label[i]))} and ${ex.length > 1 ? 'their' : 'its'} Affiliates`, anyone].filter(Boolean).join(', and for ');
    const a = regions.length ? ['ordinary web search indexing', 'link previews'] : [search.length && `ordinary web search indexing by ${and(search, 'or')}`, has('meta') && 'link previews by facebookexternalhit'].filter(Boolean);
    const shown = regions.length || (search.length && has('meta')) ? 'links, previews and short snippets' : search.length ? 'links and short snippets' : 'previews';
    const own = `a permitted licensee's own use of a general-purpose browser, operating system, network connection, email,
      hosting or storage service that merely carries, displays or stores the Covered Materials for that licensee`;
    const p = s => wrap(s, '     ');
    span('4.4  For Google, xAI', '\n\n====', [
      wrap(`${regions.length ? `Only for ${only}` : `For ${only} only`}, Sections 4.1 to 4.3, 5.1,
        5.3 and 5.6 do not prohibit the following, provided that no AI Use results. This paragraph prevails over
        those Sections:${a.length ? '' : ' ' + own + '.'}`, '4.4  ', '     '),
      a.length && p(`(a) ${and(a)}, and showing the resulting ${shown}; and`),
      a.length && p(`(b) ${own}.`),
      has('microsoft') && p('Yes, this includes GitHub, which belongs to Microsoft and may host this license while being excluded by it.'),
      p(`This paragraph does not permit use in ${ex.map(i => model[i] + ', ').join('')}AI-generated search answers, or any other Excluded Model.`)
    ].filter(Boolean).join('\n'));
  }

  // Appendices: keep a list entry only if its owner is chosen.
  const owner = entry => {
    const m = entry.match(/\((Anthropic|OpenAI|Google|xAI|Microsoft|Meta|DeepSeek)\)/) ??
      entry.match(/^ {2}- (Anthropic|OpenAI|Google|xAI|Microsoft|Meta|DeepSeek)\b/);
    return m ? m[1].toLowerCase() : 'china-ai';
  };
  const keep = block => block.split(/(?=^ {2}- )/m).filter(e => !e.startsWith('  - ') || has(owner(e)));
  const parts = t.split(/(?=^={79}\nAppendix [ABC]\. )/m);
  if (parts.length !== 4) throw new Error('LICENSE の付録が3つではありません');
  const none = 'None in this version.\n';
  const intro = p => p.slice(0, p.indexOf('\n\n', p.indexOf('This list is')) + 2);
  const head = p => p.slice(0, p.indexOf('This list is'));
  if (!devs.length) for (const i of [1, 2, 3]) parts[i] = head(parts[i]) + none + (i < 3 ? '\n' : '');
  else {
    const groups = parts[1].slice(intro(parts[1]).length).trimEnd().split('\n\n').map(g => {
      const [title] = g.split('\n', 1);
      const list = keep(g.slice(title.length + 1) + '\n').join('');
      return list && title + '\n' + list;
    }).filter(Boolean);
    parts[1] = intro(parts[1]) + groups.join('\n') + '\n';
    parts[2] = intro(parts[2]) + keep(parts[2].slice(intro(parts[2]).length).trimEnd() + '\n').join('') + '\n';
    const free = [has('google') && 'Googlebot', has('microsoft') && 'Bingbot', has('meta') && 'facebookexternalhit'].filter(Boolean);
    const crawlers = parts[3].slice(intro(parts[3]).length).split(/(?=^ {2}- )/m);
    const list = crawlers.filter(e => !e.startsWith('  - For Googlebot') && has(owner(e)));
    if (list.length === crawlers.length) throw new Error('付録Cの例外の行が見つかりません');
    const body = list.join('').trimEnd() + (free.length ? `\n  - For ${and(free)}, see Section 4.4` : '');
    parts[3] = intro(parts[3]) + (body.trim() ? body.replace(/^\n/, '') : 'No crawler is named in this version.') + '\n';
  }
  return parts.join('');
}

export function pickRobots(source, include) {
  include = complete(include);
  // Choosing America also covers the crawlers of the American AI companies.
  if (include.includes('us')) include = [...include, 'anthropic', 'openai', 'google', 'xai', 'meta', 'microsoft'];
  const names = {'Anthropic': 'anthropic', 'OpenAI': 'openai', 'Google AI': 'google', 'xAI': 'xai', 'Meta': 'meta', 'Microsoft': 'microsoft', 'DeepSeek': 'deepseek'};
  const blocks = source.split(/(?=^# --- )/m).slice(1).filter(b => {
    const title = b.slice(6).split(/ \(| ---/)[0];
    return !/^(Common Crawl|Everyone else)/.test(title) && include.includes(names[title] ?? 'china-ai');
  });
  return '# robots.txt\n# Asks the crawlers below not to visit. A crawler that ignores it is not stopped.\n# Put this file at the root of your own site. It has no effect on GitHub.\n\n' +
    blocks.join('') + '# --- Everyone else ---\nUser-agent: *\nAllow: /\n';
}
