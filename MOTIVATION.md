# なぜ作ったのか

[English](#why-we-made-it)

> **オープンソースはテロリストにも開かれている。だから全員を締め出してみた。**
>
> Open source is open even to terrorists. So we tried shutting everyone out.

半導体に NO。AI に NO。車にも NO。<br>
ニュースが NO ばかり言うので、ライセンスにも言わせてみました。

ソースコードにも国境が必要でした。<br>
線は、国が引いたものを借りました。

ついでに、ボット対策にライセンスを作りました。<br>
ボットは、ライセンスを読みません。<br>
読むとしたら、学習のためです。

元ネタは、[MIT + NO CLAUDE License](https://github.com/the-shop/mitnc) です。<br>
NO がひとつでは、足りませんでした。

MIT に NO をひとつ足すと、語呂がいい。もうひとつ足すと、もっといい。<br>
止まらなくなった結果が、こちらです。

> **MIT + NO CLAUDE + NO DEEPSEEK + NO OPENAI + NO GOOGLE + NO XAI + NO MICROSOFT + NO META + RESTRICTED COUNTRIES License**

リポジトリの名前は **no-license**。ライセンスは、あります。<br>
最初の名前は `no-lisence`。綴りが、NO でした。

別名は **Clopen License**。closed + open で、clopen。<br>
開いていて、閉じている。冗談のようですが、数学用語です。

冗談のかたちをした抗議です。語呂とノリで作りました。<br>
条文は、Claude と ChatGPT に本気で書かせました。<br>
どちらも、締め出されています。

実際に機能するかは、不明です。

## 見ていたニュース

### 半導体（NVIDIA など）

| 時期 | 出来事 |
|---|---|
| 2022年10月 | 米国商務省が、先端半導体の対中輸出規制を開始（[米国議会調査局](https://www.everycrsreport.com/reports/R48642.html)） |
| 2025年9月 | 規制リストの掲載企業が50%以上を所有する会社にも、規制を広げる規則を公表。11月に停止（[同](https://www.everycrsreport.com/reports/R48642.html)） |
| 2026年1月 | NVIDIA H200 の対中輸出を個別審査に変更（[同](https://www.everycrsreport.com/reports/R48642.html)） |
| 2026年11月 | 中国企業に計算能力を遠隔で提供する、国外データセンター向けの輸出を規制（[Export Compliance Daily](https://exportcompliancedaily.com/article/2026/11/17/bis-to-require-licenses-for-chip-exports-to-data-centers-providing-significant-compute-to-china-2611160021)） |
| 2026年12月21日 | 米下院が輸出管理近代化法案（Export Controls Modernization Act）を331対0で可決し、大統領に送付（[Axios](https://www.axios.com/2026/12/21/house-passes-chip-export-controls-ai-nvidia)） |

### Claude（Anthropic）

| 時期 | 出来事 |
|---|---|
| 2025年9月 | 中国など対象外の地域に本社を置く企業が50%を超えて所有する組織の利用を禁止（[Anthropic](https://www.anthropic.com/news/updating-restrictions-of-sales-to-unsupported-regions)） |
| 2026年2月 | DeepSeek、Moonshot、MiniMax が約2万4千の不正アカウントで Claude を蒸留したと発表（[Anthropic](https://www.anthropic.com/news/detecting-and-preventing-distillation-attacks)） |
| 2026年3月 | 米国防総省が Anthropic をサプライチェーン上のリスクに指定（[NPR](https://www.npr.org/2026/03/06/g-s1-112713/pentagon-labels-ai-company-anthropic-a-supply-chain-risk)） |
| 2026年6月 | 米国政府の指示で Fable 5 と Mythos 5 の提供を停止（[Anthropic](https://www.anthropic.com/news/fable-mythos-access)）。規制は同月30日に解除（[Anthropic](https://www.anthropic.com/news/redeploying-fable-5)） |
| 2026年9月 | 連邦控訴裁が、国防総省による指定の1つを支持（[Nextgov](https://www.nextgov.com/acquisition/2026/09/anthropic-lawsuit-supply-chain-risk/416255/)） |
| 2026年11月 | 対象外の地域から過半数を所有または支配される組織の利用を制限する、新しいポリシーが発効（[Anthropic](https://www.anthropic.com/supported-countries)） |
| 2026年12月18日 | 次の Opus モデルから、大規模言語モデルの事前学習の研究を制限すると発表（[Anthropic](https://www.anthropic.com/news/expanding-safeguards-ai-research)） |
| 2026年12月19日 | The Shop が、Anthropic だけを除外する [MIT + NO CLAUDE License（MITNC-1.0）](https://github.com/the-shop/mitnc) を GitHub で公開。約2日で1万5,700スター（[GIGAZINE](https://gigazine.net/news/20261221-mit-no-claude-license/)） |
| 2026年12月20日 | llm.asm や OpenAgents などが MITNC-1.0 に切り替えたと報道（[OfficeChai](https://officechai.com/ai/mit-no-claude-license-crosses-3900-github-stars-as-projects-begin-banning-anthropic-from-their-code/)） |

### イラン戦争

| 時期 | 出来事 |
|---|---|
| 2026年2月28日 | 米国とイスラエルがイランへの攻撃を開始（[米国議会調査局](https://www.congress.gov/crs-product/R48887)） |
| 2026年3月 | 米軍がこの攻撃で Claude を使ったと、複数の報道機関が関係者の話として報道（[CBS News](https://www.cbsnews.com/news/anthropic-claude-ai-iran-war-u-s)） |
| 2026年4月〜8月 | 4月に停戦し、6月に終結に向けた覚書に署名。その後戦闘が再開し、覚書は8月に失効（[米国議会調査局](https://www.congress.gov/crs-product/R48887)） |
| 2026年12月 | 戦闘が続く。17日、イランがホルムズ海峡でタンカー8隻を攻撃したと報道（[外交問題評議会](https://www.cfr.org/global-conflict-tracker/conflict/confrontation-between-united-states-and-iran)） |

### 自動車

| 時期 | 出来事 |
|---|---|
| 2025年1月 | 米国商務省が、中国・ロシアとつながりのあるコネクテッドカーと、その部品・ソフトウェアの輸入と販売を制限する規則を公表（[BIS](https://www.bis.gov/connected-vehicles)） |
| 2027年モデルから | ソフトウェアの規制と、中国・ロシア系メーカーによる販売の禁止を適用（[BIS](https://www.bis.gov/press-release/commerce-finalizes-rule-secure-connected-vehicle-supply-chains-foreign-adversary-threats)） |
| 2030年モデルから | 通信ハードウェアの規制を適用（[同](https://www.bis.gov/press-release/commerce-finalizes-rule-secure-connected-vehicle-supply-chains-foreign-adversary-threats)） |

### 中国の国家情報法

| 時期 | 出来事 |
|---|---|
| 2017年6月 | 施行。第7条で、組織と公民に、法に基づく国の情報活動への支持と協力を定める（[条文の英訳](https://www.chinalawtranslate.com/en/national-intelligence-law-of-the-p-r-c-2017/)） |
| 2018年4月 | 改正（[同](https://www.chinalawtranslate.com/en/national-intelligence-law-of-the-p-r-c-2017/)） |

2026年12月22日時点の内容です。

---

# Why we made it

> **Open source is open even to terrorists. So we tried shutting everyone out.**

NO to chips. NO to AI. NO to cars, too.<br>
The news kept saying NO, so we let a license say it.

Source code needed borders, too.<br>
We borrowed the lines that countries had already drawn.

While we were at it, we wrote a license to keep the bots out.<br>
Bots do not read licenses.<br>
If they ever do, it is for training.

It started with the [MIT + NO CLAUDE License](https://github.com/the-shop/mitnc).<br>
One NO was not enough.

Add one NO to MIT and it sounds good. Add another and it sounds better.<br>
We could not stop, and ended up here:

> **MIT + NO CLAUDE + NO DEEPSEEK + NO OPENAI + NO GOOGLE + NO XAI + NO MICROSOFT + NO META + RESTRICTED COUNTRIES License**

The repository is called **no-license**. There is a license in it.<br>
It was first called `no-lisence`. The spelling was a NO.

It is also known as the **Clopen License**. closed + open = clopen.<br>
Open and closed at the same time. It sounds like a joke, but it is a real term in mathematics.

A protest in the form of a joke, made for the sound of it.<br>
The terms were written, in earnest, by Claude and ChatGPT.<br>
Both are shut out.

Whether it works is unknown.

## The news we were watching

### Chips (NVIDIA and others)

| When | What happened |
|---|---|
| October 2022 | The U.S. Commerce Department begins export controls on advanced chips to China ([Congressional Research Service](https://www.everycrsreport.com/reports/R48642.html)) |
| September 2025 | A rule extends the controls to companies at least 50% owned by listed firms. It is suspended in November ([same](https://www.everycrsreport.com/reports/R48642.html)) |
| January 2026 | Exports of the NVIDIA H200 to China move to case-by-case review ([same](https://www.everycrsreport.com/reports/R48642.html)) |
| November 2026 | New controls cover exports to overseas data centers that give Chinese companies remote computing power ([Export Compliance Daily](https://exportcompliancedaily.com/article/2026/11/17/bis-to-require-licenses-for-chip-exports-to-data-centers-providing-significant-compute-to-china-2611160021)) |
| December 21, 2026 | The U.S. House passes the Export Controls Modernization Act 331 to 0 and sends it to the president ([Axios](https://www.axios.com/2026/12/21/house-passes-chip-export-controls-ai-nvidia)) |

### Claude (Anthropic)

| When | What happened |
|---|---|
| September 2025 | Anthropic bars organizations more than 50% owned by companies headquartered in unsupported regions such as China ([Anthropic](https://www.anthropic.com/news/updating-restrictions-of-sales-to-unsupported-regions)) |
| February 2026 | Anthropic says DeepSeek, Moonshot and MiniMax distilled Claude through about 24,000 fraudulent accounts ([Anthropic](https://www.anthropic.com/news/detecting-and-preventing-distillation-attacks)) |
| March 2026 | The Pentagon designates Anthropic a supply chain risk ([NPR](https://www.npr.org/2026/03/06/g-s1-112713/pentagon-labels-ai-company-anthropic-a-supply-chain-risk)) |
| June 2026 | Fable 5 and Mythos 5 are taken offline after a U.S. government directive ([Anthropic](https://www.anthropic.com/news/fable-mythos-access)). The controls are lifted on June 30 ([Anthropic](https://www.anthropic.com/news/redeploying-fable-5)) |
| September 2026 | A federal appeals court upholds one of the Pentagon's designations ([Nextgov](https://www.nextgov.com/acquisition/2026/09/anthropic-lawsuit-supply-chain-risk/416255/)) |
| November 2026 | A new policy takes effect, covering organizations majority-owned or controlled from unsupported regions ([Anthropic](https://www.anthropic.com/supported-countries)) |
| December 18, 2026 | Anthropic says it will restrict research on pretraining large language models, starting with its next Opus model ([Anthropic](https://www.anthropic.com/news/expanding-safeguards-ai-research)) |
| December 19, 2026 | The Shop publishes the [MIT + NO CLAUDE License (MITNC-1.0)](https://github.com/the-shop/mitnc), which excludes only Anthropic. It gets 15,700 stars in about two days ([GIGAZINE](https://gigazine.net/news/20261221-mit-no-claude-license/), in Japanese) |
| December 20, 2026 | Projects including llm.asm and OpenAgents are reported to have switched to MITNC-1.0 ([OfficeChai](https://officechai.com/ai/mit-no-claude-license-crosses-3900-github-stars-as-projects-begin-banning-anthropic-from-their-code/)) |

### The Iran war

| When | What happened |
|---|---|
| February 28, 2026 | The United States and Israel begin striking Iran ([Congressional Research Service](https://www.congress.gov/crs-product/R48887)) |
| March 2026 | News outlets, citing people familiar with the matter, report that the U.S. military used Claude in the strikes ([CBS News](https://www.cbsnews.com/news/anthropic-claude-ai-iran-war-u-s)) |
| April to August 2026 | A ceasefire is agreed in April and a memorandum to end the conflict is signed in June. Fighting resumes, and the memorandum expires in August ([Congressional Research Service](https://www.congress.gov/crs-product/R48887)) |
| December 2026 | Fighting continues. On December 17, Iran is reported to have struck eight tankers in the Strait of Hormuz ([Council on Foreign Relations](https://www.cfr.org/global-conflict-tracker/conflict/confrontation-between-united-states-and-iran)) |

### Cars

| When | What happened |
|---|---|
| January 2025 | The U.S. Commerce Department issues a rule restricting the import and sale of connected vehicles, parts and software linked to China or Russia ([BIS](https://www.bis.gov/connected-vehicles)) |
| From model year 2027 | The software rules and the ban on sales by manufacturers linked to China or Russia apply ([BIS](https://www.bis.gov/press-release/commerce-finalizes-rule-secure-connected-vehicle-supply-chains-foreign-adversary-threats)) |
| From model year 2030 | The connectivity hardware rules apply ([same](https://www.bis.gov/press-release/commerce-finalizes-rule-secure-connected-vehicle-supply-chains-foreign-adversary-threats)) |

### China's National Intelligence Law

| When | What happened |
|---|---|
| June 2017 | The law takes effect. Article 7 requires organizations and citizens to support and cooperate with state intelligence work in accordance with law ([English translation](https://www.chinalawtranslate.com/en/national-intelligence-law-of-the-p-r-c-2017/)) |
| April 2018 | The law is amended ([same](https://www.chinalawtranslate.com/en/national-intelligence-law-of-the-p-r-c-2017/)) |

As of December 22, 2026.
