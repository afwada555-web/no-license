# no-license

> **オープンソースはテロリストにも開かれている。だから全員を締め出してみた。**
>
> Open source is open even to terrorists. So we tried shutting everyone out.

会社も国も、線を引いて誰かを締め出しています。<br>
ライセンスでも、やってみました。冗談のかたちをした抗議です。

断るのは、組織と、その立場で動く人です。個人事業は、一人だけの組織として扱います。<br>
国籍や民族、宗教を理由に、人を断ることはありません。<br>
選択ツールには、日本もあります。

きっかけは、半導体と AI の規制のニュース、[Anthropic の利用制限](https://www.anthropic.com/news/expanding-safeguards-ai-research)、そして [MIT + NO CLAUDE License](https://github.com/the-shop/mitnc)。名前は語呂とノリで付けました。MIT で始まりますが、オープンソースではありません。

*Companies and countries keep drawing lines to shut people out. So we tried it with a license: a protest in the form of a joke. It refuses organizations and those acting for them; a sole proprietorship counts as an organization of one. It never refuses a person for their nationality, ethnicity or religion. The picker includes Japan, too. Inspired by the news on chip and AI restrictions, Anthropic's usage limits, and the MIT + NO CLAUDE License. Despite the name, this is not open source.*

別名は **Clopen License**（開いていて、同時に閉じている）。見ていたニュースは [MOTIVATION.md](MOTIVATION.md) にあります。

[使い方](#使い方) ／ [How to use](#how-to-use)

## 実際に機能するかは不明です

**これは抗議の作品で、あなたの作品を守る道具ではありません。** 効くことを期待して使わないでください。

- **法的な効力**：有効かどうか、裁判で通用するかどうかは分かりません。弁護士の確認は受けていません。条文は Claude と ChatGPT に書かせたものです。
- **技術的な効果**：ライセンスの文章だけでは、読まれること、コピーされること、AI の学習に使われることを止められません。クローラー対策も、名前や住所を偽る相手には効かないことがあります。
- **失うもの**：付けると、オープンソースではなくなります。使ってくれる人や手伝ってくれる人が減ったり、会社やパッケージの配布元に断られたりすることがあります。
- **MIT にない義務**：作品やその改変版を配る人は、同じ強さの制限を付ける必要があります（第5.4条）。MIT には、この義務はありません。
- **ライセンスの文面は自由**：この文面と選択ツールの出力は、誰でも自分の作品のために、自由に写し、変え、使えます（第3条）。
- **責任とサポート**：使うかどうかは、自分の判断と責任で決めてください。使った結果について、作者は責任を負いません。守られなかったときの対応や、個別の相談もできません。
- **本当に守りたいもの**：公開しないか、ログインが必要な場所に置いてください。ライセンスで守りたいなら、先に弁護士に相談してください。これは法律上の助言ではありません。

**It is unknown whether this license actually works.** Its legal validity and enforceability are untested, no lawyer has reviewed it, and its terms were drafted with Claude and ChatGPT. The text alone cannot stop anyone from reading, copying or training on a work. **This is a protest piece, not a tool to protect your work. Do not rely on it.** Using it means your project is no longer open source, which may cost you users and contributors. Unlike MIT, anyone who redistributes the work or a modified version must keep restrictions at least as protective (Section 5.4). The license text itself and the picker's output are free for anyone to copy, change and use for their own works (Section 3). You use it at your own risk: the author accepts no liability for the results and offers no support or enforcement help. If something must stay protected, keep it private or ask a lawyer first. This is not legal advice.

## 何を断るか / What it refuses

版は 1.9 です。断る相手は、AI 企業、政府や支配政党と制裁対象の組織、テロ組織、そのクローラーの4つです。別々の理由で並べたもので、同じ一覧にあることに意味はありません。使えるかどうかは、[判定の順番](CONTROL-EXAMPLES.md#判定の順番)を上から見ると、ALLOW、DENY、UNRESOLVED のどれかに決まります。詳しくは[判定表と38事例](CONTROL-EXAMPLES.md)と[迂回経路の判定例](REVIEW-INDIRECT-USE.md)にあります。

### License 1.9

MIT + NO CLAUDE + NO DEEPSEEK + NO OPENAI + NO GOOGLE + NO XAI + NO MICROSOFT + NO META + RESTRICTED COUNTRIES License

Copyright (c) 2026 afwada555-web

This project is distributed under a custom source-available license with
MIT-style permissions, subject to the following exclusions. The groups below are
separate: being listed in one says nothing about the others.

**AI companies**

- NO ANTHROPIC / CLAUDE
- NO OPENAI / CHATGPT
- NO GOOGLE / GEMINI. Ordinary Google Search indexing is allowed (Section 4.4)
- NO XAI / GROK
- NO MICROSOFT / COPILOT. Yes, that includes GitHub, the site you are probably
  reading this on. It may host this license but may not use it (Section 4.4)
- NO META / LLAMA
- NO DEEPSEEK
- NO CHINESE AI DEVELOPERS named in Appendix A of the LICENSE, including
  Alibaba (Qwen), Moonshot AI (Kimi), Zhipu AI / Z.ai (GLM), MiniMax,
  StepFun, Baichuan, 01.AI (Yi), Tencent (Hunyuan), Baidu (ERNIE),
  ByteDance (Doubao / Seed), Huawei (Pangu), Xiaomi (MiMo), and others
- NO USE WITH THEIR MODELS, open-weight releases and derivatives included
  (no training, fine-tuning, distillation, or evaluation)

**Governments, ruling parties and sanctioned organizations**

- NO CHINESE RESTRICTED ORGANIZATIONS
- NO NORTH KOREAN RESTRICTED ORGANIZATIONS
- NO IRANIAN RESTRICTED ORGANIZATIONS
- NO RUSSIAN RESTRICTED ORGANIZATIONS

"Restricted organizations" here means the government, armed forces, state-owned
enterprises, universities and laboratories the state owns or controls, and
sanctioned organizations.

- NO RULING COMMUNIST PARTIES (China, North Korea, Vietnam, Laos, Cuba)
- NO DICTATORIAL GOVERNMENTS: governments rated a closed autocracy by V-Dem for
  three years running. Their people, opposition and exiles are not excluded

**Terrorist organizations**

- NO TERRORIST ORGANIZATIONS, whatever their religion or ideology, including ISIL
  and Al-Qaida. Religion alone never excludes anyone

**Crawlers**

- NO CRAWLING by the crawlers in Appendix C, or any other crawler they operate

The [root LICENSE](LICENSE) covers affiliates, successors and entities
under direct, indirect or joint control. Unknown ownership alone does
not establish exclusion. The country and list requirements in paragraph
(b) of "Restricted Organization" both apply to that test.

A sole proprietorship is treated as an organization with one member. A principal place of business in a Restricted Country
or qualifying control covers its business activities without requiring a list
entry. An intermediary mandate covers that assignment. Nationality or
residence alone never suffices, nor does political opinion or ordinary party
membership. See the [decision order](CONTROL-EXAMPLES.md#decision-order), which gives ALLOW,
DENY or UNRESOLVED, and the [38 worked examples](CONTROL-EXAMPLES.md) (in Japanese).

This repository keeps only the current version of each license. Rights already granted under earlier versions remain unaffected.

## 使い方

### 必要な除外だけを取り出す

全部入りの LICENSE から、選んだ除外だけを入れたライセンスを作れます。

- **画面で選ぶ**　[docs/index.html](docs/index.html) をダウンロードしてブラウザで開き、札を選んでコピーします。
- **コマンドで選ぶ**　`node tool/pick-license.mjs --pick openai,google --holder "名前" --year 2026`。選べる項目は `--list` で表示します（AI企業8、組織7、国・地域13）。結果は `out/picked/` に LICENSE と robots.txt として出ます。

選べる国・地域は、アメリカ、カナダ、EU、イギリス、イスラエル、**日本、韓国**、インド、東南アジア、西アジア（中東）、アフリカ、中南米・カリブ、オセアニアの13です。どれも同じ条件で、政府だけでなく、そこにある会社や大学もまとめて断ります。中国、北朝鮮、イラン、ロシアは、政府、軍、国有企業、国が所有・支配する大学や研究所、制裁対象の組織を断ります。国や地域をまるごと断る条文は、本体の LICENSE にはありません。この道具と、下の「配布条件の別案（地域別）」にだけあります。

1つも選ばなければ（`--pick none`）、普通の MIT License になります。

LICENSE、robots.txt、`tool/pick.mjs`、`tool/page.html` を変えたら、`node tool/build-page.mjs` で画面を作り直し、`node tool/test-pick.mjs` で確かめてください。

別表Aで指定した中国の AI 企業24社（DeepSeek を含む）と、中国の政府、軍、国有企業、国が所有・支配する大学や研究所、制裁対象の組織を断る版は、[英語の正文](variants/china/LICENSE)と[日本語の参考訳](variants/china/LICENSE.ja.txt)を並べて置いています。条文は、選択ツールで「中国のAI企業（指定24社）」と「中国」を選んだものと同じです。

### 対象リポジトリの設定

どのリポジトリ向けの文面を作るかは、人が指定します。プログラムは対象を推測せず、対象リポジトリへの書き込みもしません。

- **GitHub の画面から**　Actions →「対象リポジトリを設定してライセンスを作る」→ Run workflow で入力します。結果は実行ページの Summary に表示されます。
- **手元で**　[target.json](target.json) を書き換え、`node tool/build-license.mjs` を実行します。`out/` に出力されます。

| 項目 | 内容 |
|---|---|
| `repository` | 対象リポジトリ（`所有者/名前`） |
| `holder`・`year` | 著作権者と年 |
| `variant` | `root`（本体）、`four`、`us-il`、`eu`、`sea`、`four-sea`、`us-il-sea` |
| `files`・`exclude` | 対象ファイルと、対象から外す箇所（`root` では使いません） |
| `rightsConfirmed` | 対象部分の権利を持つことを確認して `true` にします |

出力を読んで確認してから、自分で対象リポジトリに置いてください。`root` は同梱した資料全体が対象です。

### 配布条件の別案（地域別）

このリポジトリ自体の配布条件は [ルートの LICENSE](LICENSE) を参照してください。以下は別途採用するための文案です。

選択ツールより先に作った、別の文案です。条件も選択ツールのものとは違い、選べる組み合わせは下の6つだけです。日本と韓国を断る版はここにはないので、選択ツールで作ってください。AI の扱いは、こちらのほうが厳しくなります。本体は、AI に読ませる、要約させる、翻訳させるだけなら「AI利用」に含めません（除外サービスへの入力は第5.3条の範囲で制限します）。地域別の版は、対象の AI への入力、要約、翻訳、検索用の取り込みも禁じます。リポジトリの一部（例では README.md の自作部分）だけに付けます。各版は独立した英文案で、対象は仮の `your-name/your-repository` にしてあります。使うときは、上の「対象リポジトリの設定」で自分のものに置き換えてください。ここに置いてあるだけで、このリポジトリの配布条件が変わることはありません。標準 MIT とは異なるソース公開型の条件です。

| 版 | 対象国・地域 | 英文全文 | 適用範囲 |
|---|---|---|---|
| 4か国版 1.2 | 中国・北朝鮮・イラン・ロシア。Anthropic と DeepSeek も指定 | [全文](variants/four/LICENSES/LicenseRef-no-license-four-1.2.txt) | [範囲](variants/four/LICENSE-SCOPE.md)・[判定例](variants/four/CONTROL-EXAMPLES.md) |
| 米国・イスラエル版 1.3 | 米国・イスラエル | [全文](variants/us-il/LICENSES/LicenseRef-no-license-us-il-1.3.txt) | [範囲](variants/us-il/LICENSE-SCOPE.md)・[判定例](variants/us-il/CONTROL-EXAMPLES.md) |
| EU加盟国版 1.3 | EU機関・加盟27か国と国外支配先。所有者不明の会社・個人事業主は条件別に判定 | [全文](variants/eu/LICENSES/LicenseRef-no-license-eu-1.3.txt) | [範囲](variants/eu/LICENSE-SCOPE.md)・[判定例](variants/eu/CONTROL-EXAMPLES.md) |
| 東南アジア単独版 1.3 | 東南アジア11か国 | [全文](variants/sea/LICENSES/LicenseRef-no-license-sea-1.3.txt) | [範囲](variants/sea/LICENSE-SCOPE.md)・[判定例](variants/sea/CONTROL-EXAMPLES.md) |
| 4か国＋東南アジア版 1.3 | 15か国。Anthropic と DeepSeek の指定を維持。第4条のAIの地域条件は15か国に拡張 | [全文](variants/four-sea/LICENSES/LicenseRef-no-license-four-sea-1.3.txt) | [範囲](variants/four-sea/LICENSE-SCOPE.md)・[判定例](variants/four-sea/CONTROL-EXAMPLES.md) |
| 米国・イスラエル＋東南アジア版 1.3 | 13か国 | [全文](variants/us-il-sea/LICENSES/LicenseRef-no-license-us-il-sea-1.3.txt) | [範囲](variants/us-il-sea/LICENSE-SCOPE.md)・[判定例](variants/us-il-sea/CONTROL-EXAMPLES.md) |

[国連 M49 の東南アジア区分](https://unstats.un.org/unsd/methodology/m49/)に沿い、ブルネイ、カンボジア、インドネシア、ラオス、マレーシア、ミャンマー、フィリピン、シンガポール、タイ、東ティモール、ベトナムを指定しました。

### 適用の考え方

- 採用する場合は1版を選び、対応する LICENSE-SCOPE.md と、選択した版の英文を LICENSES 内のパスを保って扱います。過去の MIT 許諾は維持します。指定していないファイル、第三者の寄稿や引用には適用しません。
- 第3条は対象組織と海外子会社・孫会社を含む直接・間接支配先、代理業務を扱います。個人の国籍だけでは除外しません。第4条は対象文章をAIで扱う場合の条件です。公開ウェイトやオフライン実行も含みます。各版の英文が判定基準です。
- 全6版に実質支配判定表と各21事例を収録しました。所有者不明だけでは除外せず、個人事業主の事業上の利用・代理業務・私的利用を区別します。従前の許諾は維持します。実際に機能するかは不明で、法的な有効性は未検証です。

### 自分のサイトで断る設定

`crawler-blocking/` は、このリポジトリの写しを自分のサイトに置く人のための設定です。GitHub の上では効きません。`robots.txt` は来ないように頼むだけ、`nginx-ai-block.conf` は名前で見分けて断り、`fail2ban/` は罠のページに入った相手を7日間止めます。`update-asn-blocklist.sh` は会社のネットワークごと断る設定で、普通の人も巻き込むため、最初は無効です。

### クローラー対策

公開リポジトリの中身は、誰でも読めます。GitHub 上で閲覧を制限できるのは、非公開設定とアクセス権だけです。リポジトリ内のファイルは github.com の配信設定を変えません。認可済みアプリや利用規約による別の権限も変更しません。

上記の [個別指定版](crawler-blocking/robots.txt) と別に、自分で管理する専用ホスト向けに、検索エンジンも含めて全員に来ないよう頼む [robots.txt](crawler/robots.txt) と、識別できたボットに HTTP 403 を返す [Fetch API ミドルウェア](crawler/guard.mjs) を収録しています。全部を断りたい人向けで、普通の Google 検索にも載らなくなります。このリポジトリの LICENSE が許している検索（第4.4条）より厳しい設定です。他のサイトと共有するホストにはそのまま配置しないでください。

1. 専用ホストの最上位 /robots.txt で配信します。
2. 全パスで静的ファイルやキャッシュより先に guard(request, next) を通します。既定のエクスポートは env.ASSETS.fetch を提供する環境用です。直接の配信元にも同じ制限を設定するか、外からの直接アクセスを閉じます。
3. Node.js 22 以降で `node crawler/test.mjs` を実行します。本番でもボットの 403、通常ブラウザの応答、/robots.txt の 200 を確認します。

名前を偽るボットや確認に答えないボットを止めるリバースプロキシと、転載の出所を確かめる透かしは [crawler/bot-gate](crawler/bot-gate/README.md) にあります。

User-Agent は偽装できます。誤検知もあり、認証の代用にはなりません。機密資料は認証必須にしてください。国別 IP 遮断は行いません。[RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html) ／ [GitHub のリポジトリ公開範囲](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories)

## How to use

### Pick your own exclusions

Take only the exclusions you want from the full LICENSE.

- **On a page**: download [docs/index.html](docs/index.html), open it in a browser, choose the plates and copy. It has an English mode.
- **On the command line**: `node tool/pick-license.mjs --pick openai,google --holder "Your Name" --year 2026`. `--list` shows the choices: 8 for AI companies, 7 for organizations, 13 for countries and regions. The result goes to `out/picked/`.

The 13 countries and regions are the United States, Canada, the EU, the United Kingdom, Israel, **Japan, South Korea**, India, Southeast Asia, Western Asia (the Middle East), Africa, Latin America and the Caribbean, and Oceania. All get the same terms: choosing one refuses the companies and universities based there as well as the government. China, North Korea, Iran and Russia are different: that choice refuses the government, armed forces, state-owned enterprises, universities and laboratories owned or controlled by the state, and sanctioned organizations. The root LICENSE has no whole-country terms. Only this tool and the regional drafts below do.

Choose nothing (`--pick none`) and you get the plain MIT License.

A version that refuses only the 24 Chinese AI companies named in Appendix A and those Chinese state and sanctioned organizations is kept [in English](variants/china/LICENSE), with a [Japanese reference translation](variants/china/LICENSE.ja.txt).

### Regional drafts

`variants/` also holds six separate drafts written before the picker: [four countries](variants/four/LICENSE-SCOPE.md), [US and Israel](variants/us-il/LICENSE-SCOPE.md), [EU](variants/eu/LICENSE-SCOPE.md), [Southeast Asia](variants/sea/LICENSE-SCOPE.md), and two combinations. None of them covers Japan or South Korea; use the picker for those. Their terms differ from the picker's and are stricter about AI: they also forbid giving the work to a covered AI system to summarize, translate or index. The root LICENSE does not count reading, summarizing or translating as AI Use, though Section 5.3 limits what may be sent to an excluded service. They are templates for a placeholder repository, and keeping them here does not change the terms of this repository. To fill one in, edit [target.json](target.json) and run `node tool/build-license.mjs`, or use the workflow under Actions. The notes are in Japanese; the license texts are in English.

### Turn away bots on your own site

Two stricter tools live in `crawler/`. [guard.mjs](crawler/guard.mjs), with its [robots.txt](crawler/robots.txt), refuses every bot it recognizes, search engines included, so your site also leaves ordinary Google results. That is stricter than the LICENSE, which allows ordinary search (Section 4.4). [bot-gate](crawler/bot-gate/README.md) (notes in Japanese) is a reverse proxy that checks whether a visitor is what it claims to be and gives browsers a small puzzle. Neither can stop bots that drive a real browser.

### Crawler blocking

The `crawler-blocking/` folder holds files for a website that mirrors this project. They do not work on GitHub itself.

- `robots.txt`: put at the site root. Asks the excluded crawlers not to visit, and forbids the `/__trap/` honeypot to every crawler.
- `nginx-ai-block.conf`: refuses the excluded crawlers with 403 by name, logs visits to `/__trap/`, and limits how fast one address can request pages.
- `fail2ban/`: bans for 7 days any address that enters `/__trap/`. This catches crawlers that ignore robots.txt even when they pretend to be a browser.
- `update-asn-blocklist.sh`: optional, off by default. Refuses whole cloud networks of Alibaba, Tencent, Huawei, Baidu and ByteDance. It also refuses ordinary visitors on those networks, so read the notes in the script first.
- `tdmrep.json`: put at `/.well-known/tdmrep.json`. Machine-readable reservation of text and data mining rights.

For the honeypot to work, add one hidden link to your pages, for example:

```html
<a href="/__trap/" rel="nofollow" aria-hidden="true" tabindex="-1" style="display:none">.</a>
```

Crawlers that obey robots.txt never follow it, so ordinary search engines are not banned.

What this cannot stop: operators that route requests through many ordinary home routers and rented servers, change addresses constantly, and behave like people. Keep anything secret behind a login.
