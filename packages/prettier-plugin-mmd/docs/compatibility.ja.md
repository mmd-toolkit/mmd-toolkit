# mermaid.js との互換性

英語版: [compatibility.md](./compatibility.md)

このプラグインは、適合性コーパスに記録された、
固定した版の mermaid.js の結果で確かめています。
整形は mermaid.js が図から読むものを保ち、
mermaid.js が拒否するテキストは変えません。
この文書は、それが成り立たない箇所と、その理由を挙げます。

## 対象にする mermaid.js の版

整形したテキストは、固定した版以外の mermaid.js でも描かれます。
そのため、整形ツールが印字する形は、対象にする版で確かめます。
対象にする版は、[印字する形の決め方](./printed-form.ja.md)が定めます。
固定した版の公開前 18 か月間に公開された版のうち、
メジャー版ごとに最小と最大のマイナー版を、それぞれの最新のパッチ版で取ります。
期間の途中で加わった図種は、その図種に限り、
その図種を持つ最初のマイナー版を最小のマイナー版の代わりに対象にします。
したがって、1 つの図種のテキストを確かめる版は多くて 5 個です。
固定した版 12.3.0 は 2026-11-03 に公開されたので、
期間は 2025-05-03 から始まります。
次の表は、いずれかの図種について対象になる版です。

| 版      | 公開日     | 対象になる理由                                                                   | 対象になる図種                           |
| ------- | ---------- | -------------------------------------------------------------------------------- | ---------------------------------------- |
| 10.9.8  | 2026-08-04 | 期間に公開された 10 の唯一のマイナー版（10.9）の、最後のパッチ版                 | 10.9.8 が持つすべての図種                |
| 11.7.0  | 2025-06-20 | 期間にある 11 の最小のマイナー版                                                 | 11.7.0 が持つすべての図種                |
| 11.8.1  | 2025-07-07 | treemap 図を持つ最初のマイナー版で、その図種だけの対象                           | treemap                                  |
| 11.13.0 | 2026-03-09 | ishikawa 図と Venn 図を持つ最初のマイナー版で、その図種だけの対象                | ishikawa、Venn                           |
| 11.14.0 | 2026-04-01 | Wardley 図と treeView 図を持つ最初のマイナー版で、その図種だけの対象             | Wardley、treeView                        |
| 11.15.0 | 2026-05-11 | eventmodeling 図を持つ最初のマイナー版で、その図種だけの対象                     | eventmodeling                            |
| 11.16.1 | 2026-08-04 | cynefin 図、railroad 図、swimlane 図を持つ最初のマイナー版で、その図種だけの対象 | cynefin、railroad、swimlane              |
| 11.17.2 | 2026-08-25 | 期間にある 11 の最大のマイナー版                                                 | agentflow と use case を除くすべての図種 |
| 12.0.0  | 2026-09-10 | 期間にある 12 の最小のマイナー版で、agentflow 図と use case 図を持つ最初の版     | すべての図種                             |
| 12.3.0  | 2026-11-03 | 期間にある 12 の最大のマイナー版で、固定した版                                   | すべての図種                             |

図の種類は、期間に公開された版のうち、
各マイナー版の最後のパッチ版の bundle を Chromium で動かし、
種類ごとの最小のテキストを `mermaid.detectType` と構文解析に掛けて調べました。
treemap は 11.8.0 から読まれ、11.7.0 は読みません。
ishikawa と Venn は 11.13.0、
Wardley と treeView（最初の文法は引用符つきの名前だけを読む）は 11.14.0、
eventmodeling は 11.15.0、cynefin と railroad と swimlane は 11.16.0、
agentflow とユースケース図は 12.0.0 から読まれます。
期間のほかの版（11.9.0、11.10.1、11.11.0、11.12.3、12.1.0、12.2.0）は確かめず、
それらだけが拒否するか違って描く形は印字します。

表が挙げるテキストは、Chromium で、
`mermaid.initialize({ startOnLoad: false, securityLevel: "loose", … })` と、
図の固定した id、そのほかは各版の既定の設定で描きました。
ヘッダーの綴りの対（`graph` と `flowchart`、
`stateDiagram` と `stateDiagram-v2`、`treemap` と `treemap-beta`、
`ishikawa` と `ishikawa-beta`）は、図種ごとの対象の版で、
5 つの設定で描き直しました。
既定の設定、
`flowchart.defaultRenderer` と `state.defaultRenderer` を `dagre-d3`
にした設定（テキストのディレクティブで 1 回、`mermaid.initialize` で 1 回。
結果は同じでした）、`layout: elk`、`look: neo`、`htmlLabels: false` です。
結果が変わったのは `defaultRenderer` だけで、
その 2 つの対の行がそれを挙げています。
`theme` や図種ごとの設定など、ほかの設定は描いていません。
描画に使った配置は、[描画に使った配置](#描画に使った配置)にあります。

期間は、利用者が実際に使う版を基準に決めました。
2026-11-12 の前の 1 週間の mermaid の npm のダウンロードは約 2660 万で、
版ごとの数は
[`api.npmjs.org/versions/mermaid/last-week`](https://api.npmjs.org/versions/mermaid/last-week)
にあります。
そのうち、直近 12 か月に公開された版は 92.3%、15 か月は 96.7%、18 か月は 97.1%、
24 か月は 98.0% です。
18 か月を超えると、半年延ばしても 1 ポイントも増えません。
固定した版を上げるときは、新しい固定した版の公開日から期間と一覧を、
npm の版をもとに計算し直します。

## 描画に使った配置

設定 `layout` はノードを置くアルゴリズムを選び、版によって読み方が違います。
flowchart、state、class、ER、requirement、mindmap のテキストを、
図種ごとの対象の版で、既定の配置、`layout: dagre`、`layout: elk` で描き、
図の大きさを比べました。

| 版             | この設定がこれらの図で変えるもの                                                                                                                            |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10.9.8         | 何も変えない。ELK はヘッダー `flowchart-elk` で選ぶ                                                                                                         |
| 11.7.0         | 何も変えない。ただし state 図は `layout: elk` を拒否する                                                                                                    |
| 11.17.2        | 同じ。さらに mindmap は、`layout: dagre` で既定と違って描く                                                                                                 |
| 12.0.0、12.3.0 | 既定は ELK で、`layout: elk` と同じ。`layout: dagre` は flowchart、state、class、ER、requirement、mindmap を違って描く。mindmap は `layout: elk` を拒否する |

block、architecture、kanban は、図種ごとの対象の版のどれも、
3 つの設定で同じに描きました。
したがって、表の描画は、10.9.8、11.7.0、11.17.2 では dagre の配置、
12.0.0 と 12.3.0 では ELK の配置で行っています。
各版の既定の配置です（mindmap は、どの版も独自の配置が既定です）。
12.0.0 と 12.3.0、および 11.17.2 の mindmap は、別の配置でも組を描き直しました。

- 12.0.0 と 12.3.0 の `layout: dagre`：このパッケージの固定入力とコーパスの
  flowchart、agentflow、ER、class、state、requirement、mindmap の、
  書かれたテキストと整形したテキストを描き、SVG と画素を比べました。
  違って描かれた組はありません。
- 11.17.2 の `layout: dagre`：上の組の mindmap のテキストを描き、
  同じように比べました。
  違って描かれた組はありません。
- 10.9.8 のヘッダー `flowchart-elk`：上の組の flowchart のテキストを、
  ヘッダーを置き換えた形と、ヘッダー `flowchart` の形で描き、
  SVG と画素を比べました。
  違って描かれた組はありません。

両方の形が拒否されたテキストも、
書かれた形が拒否されて整形した形が受理されたテキストもありました。

flowchart の `TB` と `TD` のテキストは、
パッケージとして読み込んだ ELK でも描きました。
mermaid.js 12.3.0 に `@mermaid-js/layout-elk` 1.0.2 を読み込み、
`layout: elk` で描きました。
ヘッダーにほかの規則が出会う場所の subgraph のない flowchart、
`subgraph` という語がラベルと id とコメントにだけある flowchart、
subgraph のある flowchart です。
配置が使われたことは、
辺が 4 本の flowchart を同じ描画処理で `layout: dagre` にして描くと、
大きさが違うことで確かめました（`layout: elk` では 216 × 316、
`layout: dagre` では 223.5 × 346）。
12.3.0 は ELK の配置を `elk` として内蔵していて、
パッケージは同じ名前の読み込み処理を登録するので、
内蔵のものがパッケージのものに置き換わります。
12.3.0 のバンドルだけで描くと、
同じ flowchart は既定の設定でも `layout: elk` でも 216 × 316、
`layout: dagre` では 223.5 × 346 でした。
書かれたテキストと整形したテキストの SVG は同じか、両方の形が拒否され、
違って描かれた組はありません。
ヘッダー `flowchart-elk` も、各版のバンドルのまま、`TB` と `TD` で描きました。
SVG は同じか、両方の形が拒否されました。
この描画には、flowchart について対象になる版を含みます。

11.x の版のパッケージとしての ELK の配置（mermaid.js 11 向けのリリースである
`@mermaid-js/layout-elk` 0.1.1 から 0.2.3）は描いていません。
パッケージをダウンロードしていないので、代わりにそのソースを読みました。
mermaid.js のリポジトリの、
各リリースのタグ `@mermaid-js/layout-elk@<版>` にある
`packages/mermaid-layout-elk/src/render.ts` を、
すべてのリリースについて読んでいます。
それらの版が配置に渡すものも比べました。
flowchart、state、class、ER、requirement、mindmap の描画処理は、
図のデータベースの `getData()` を配置に渡します。
書かれた固定入力のテキストと整形したテキストについて、
11.7.0 と 11.17.2 でそのデータを取りました（11.7.0 の mindmap
にはそのデータがありません）。

違ったのは、スタイルの色と空白、
テキストの空白（整形が 1 つの空白にする連続した空白で、HTML はそれをまとめます。
説明の両端の空白も含みます）、
引用符つきか引用符なしかで決まる flowchart のラベルの型 `string` と `text`、
解析のたびに作られる id、flowchart の subgraph の id のフィールドで、
その subgraph の id を挙げる文はありません。
それ以外の、ノード、辺、形は同じでした。

flowchart の描画処理は、ヘッダーの向き `getDirection()` も配置に渡します。
11.7.0 では、整形がヘッダーを `TB` から `TD` に変える flowchart の組で、
向きが違います。
書かれたテキストでは `TB`、整形したテキストでは `TD` を返します。
ほかの対象の版は、どちらも同じ向きを返します。
ELK の配置のパッケージのどのリリースも、
向きを関数 `dir2ElkDirection` だけで読みます（0.1.1 から 0.2.0 は
`getEdgeStartEndPoint` にも渡しますが、
そのアロー関数は引数 `edge` の 1 つしか受け取りません）。
`TB` は `DOWN` になり、`LR`、`RL`、`BT` のどれでもない語も `DOWN` になるので、
`TD` も同じです（0.2.1 から 0.2.3 は `TD` を名指しします）。
したがって、書かれたテキストと整形したテキストで、
配置の設定 `elk.direction` は同じです。
これはソースを読んだ結果で、描いた結果ではありません。

## 対象にする版の mermaid.js のために残す形

[印字する形の決め方](./printed-form.ja.md)の決まりが与える形を、
[対象にする版](#対象にする-mermaidjs-の版)のどれかが拒否するか、違って描くか、
違って読み、どの種類の例外でも許されない形で Db を変える所では、
その形を印字しません。
この表は、そうした形を 1 つずつ挙げます。
書かれたまま残す形、決まりが印字する形、その形を与える決まり、
その図種について対象になり、残す形が要る版、テストケースの順です。
決まりが別の形を与えない所では、決まりが印字する形の列に、
代わりに動かしたもう一方の形を書き、決まりの列を「なし」にします。
図種の列は、その図種の規則の節へのリンクで、その節は残す形の理由を書いています。
すべての図種で残す形は、図種の列に「すべての図種」と書き、
共通の規則の節へのリンクにします。

行は、挙げた版が 1 つも対象に残らなくなったときに外す規則です。
その決まりは、
[印字する形の決め方](./printed-form.ja.md#対象にする-mermaidjs-の版)
にあります。

固定した版に残す形が要る場合も、この表にその版を挙げます。

| 図種                                                                                                                                  | 書かれたまま残す形                                                                                                                       | 決まりが与える形                                                          | 決まり                                                | 要る版                                                                                                                   | fixture                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [agentflow](./agentflow.ja.md#single-space-gaps)                                                                                      | `class`、`click`、`linkStyle` の文のコンマの一覧 `class A,B c`                                                                           | `class A, B c`                                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 が、空白のある形を拒否する                                                                              | [fixture: agentflow/single-space-gaps/comma-lists-without-space-kept] [fixture: agentflow/vertices-and-lists/class-list-holes-between-and-at-ends]                                    |
| [agentflow](./agentflow.ja.md#arrows)                                                                                                 | `A["x"]--a@-->B`                                                                                                                         | `A["x"] --a@-->B`                                                         | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 は形状が異なり、12.3.0 は Db の辺の文字と id も変える                                                   | [fixture: agentflow/arrows/edge-id-arrow-like-kept-attached]                                                                                                                          |
| [agentflow](./agentflow.ja.md#labels)                                                                                                 | `A[ /x/ ]`                                                                                                                               | `A[/x/]`                                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 は頂点の文字が異なり、12.3.0 は Db の頂点の型も変える                                                   | [fixture: agentflow/labels/slash-label-padding-kept]                                                                                                                                  |
| [agentflow](./agentflow.ja.md#labels)                                                                                                 | 折り返すほど長い引用符のラベルの中の空白 2 つ                                                                                            | 空白 1 つ                                                                 | なし                                                  | 12.0.0 と 12.3.0 が、折り返したラベルの隙間を広く描く                                                                    | [fixture: agentflow/labels/quoted-label-space-run-kept]                                                                                                                               |
| [agentflow](./agentflow.ja.md#vertices-and-lists)                                                                                     | `A&B`                                                                                                                                    | `A & B`                                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 は頂点の文字が異なり、12.3.0 は Db の `A&B` を `A` と `B` に分ける                                      | [fixture: agentflow/vertices-and-lists/ampersand-id]                                                                                                                                  |
| [agentflow](./agentflow.ja.md#metadata-blocks)                                                                                        | `A@{%%{init: {}}%%x:1}`                                                                                                                  | `A@{%%{init: {}}%%x: 1}`                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.3.0 はメタデータのキー `x:1` と値 `null` を、キー `x` と値 `1` にする                                                 | [fixture: agentflow/metadata-blocks/block-directive-colon-kept]                                                                                                                       |
| [agentflow](./agentflow.ja.md#trailing-whitespace)                                                                                    | 50000 UTF-16 単位で `before`、コメント状の行、`after` を含む引用符付き頂点ラベル                                                         | `A` の前に空白 2 つを足した図                                             | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 12.0.0 と 12.3.0 は文字と形状が異なり、12.3.0 は Db の頂点の文字も変える                                                 | [fixture: agentflow/default-size-branches/size-preserving-to-fallback-unsafe]                                                                                                         |
| [agentflow](./agentflow.ja.md#default-size-branches)                                                                                  | 49999 UTF-16 単位で `before`、コメント状の行、`after` を含む引用符付き頂点ラベル                                                         | `A` の前に空白 2 つを足した図（50001 単位）                               | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 12.0.0 と 12.3.0 は文字と形状が異なる                                                                                    | [fixture: agentflow/default-size-branches/size-below-planned-crossing]                                                                                                                |
| [agentflow](./agentflow.ja.md#default-size-branches)                                                                                  | 50000 UTF-16 単位で、本文を字下げし、末尾の LF がなく、`before`、コメント状の行、`after` を含む引用符付き頂点ラベル                      | 末尾の LF を足した同じ図（50001 単位）                                    | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 は文字と形状が異なり、12.3.0 は Db の頂点の文字も変える                                                 | [fixture: agentflow/default-size-branches/size-final-line-feed-crossing]                                                                                                              |
| [agentflow](./agentflow.ja.md#default-size-branches)                                                                                  | 50003 UTF-16 単位で、本文を字下げし、末尾の LF の後に空白 3 つがあり、`before`、コメント状の行、`after` を含む引用符付き頂点ラベル       | その空白を除いた同じ図（50000 単位）                                      | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 は文字と形状が異なり、12.3.0 は Db の頂点の文字も変える                                                 | [fixture: agentflow/default-size-branches/size-trailing-spaces-crossing]                                                                                                              |
| [agentflow](./agentflow.ja.md#final-newline)                                                                                          | EOF の `style A` と空白 2 つ                                                                                                             | EOF の `style A`                                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 は末尾の空白がない形を拒否する                                                                          | [fixture: agentflow/final-newline/final-empty-style-spaces]                                                                                                                           |
| [agentflow](./agentflow.ja.md#click-statements)                                                                                       | `click A call ()href click "/u"`。空の呼び出しの `)` に `href` が接する形                                                                | `click A call () href click "/u"`                                         | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 が、空白を入れた形を拒否する                                                                            | [fixture: agentflow/click-statements/blank-call-then-href-kept]                                                                                                                       |
| [agentflow](./agentflow.ja.md#click-statements)                                                                                       | `click A accDescr {}href "/u"`。空の説明ブロックの `}` に `href` が接する形                                                              | `click A accDescr {} href "/u"`                                           | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 が、空白を入れた形を拒否する                                                                            | [fixture: agentflow/click-statements/empty-description-then-href-kept]                                                                                                                |
| [agentflow](./agentflow.ja.md#click-statements)                                                                                       | `click A "``"href "/u"`。空の markdown 文字列に `href` が接する形                                                                        | `click A "``" href "/u"`                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 が、空白を入れた形を拒否する                                                                            | [fixture: agentflow/click-statements/empty-markdown-then-href-kept]                                                                                                                   |
| [agentflow](./agentflow.ja.md#click-statements)                                                                                       | `click A href """/u"`。空の文字列に URL が接する形                                                                                       | `click A href "" "/u"`                                                    | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 が、空白を入れた形を拒否する                                                                            | [fixture: agentflow/click-statements/empty-string-then-url-kept]                                                                                                                      |
| [architecture](./architecture.ja.md#hidden-boundaries)                                                                                | `service space_suffix%%{}%%` 後の空白、LF、次の service                                                                                  | 同じ 2 行で末尾空白なし                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 が空白のない形を拒否する                                                                 | [fixture: architecture/hidden-boundaries/suffix-space]                                                                                                                                |
| [architecture](./architecture.ja.md#quotes)                                                                                           | `service s[""]`。引用符つきの空のラベル                                                                                                  | `service s[]`                                                             | [3](./printed-form.ja.md#3-綴り)                      | 11.17.2、12.0.0、12.3.0 が、引用符のない空のラベルを拒否する                                                             | [fixture: architecture/label-content/quoted-empty]                                                                                                                                    |
| [architecture](./architecture.ja.md#frontmatter-yaml)                                                                                 | 不正な YAML の `---` の塊の前の LF（`\n---\ninvalid: [\n---`）                                                                           | その LF のない形                                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 が LF のない形を拒否する                                                                 | [fixture: architecture/frontmatter-yaml/prefix-leading-lf-keep]                                                                                                                       |
| [architecture](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)                                                          | `service a[Alpha<タブ><タブ>Beta]`。ラベルの中のタブだけの連続か、空白にはさまれたタブ                                                   | `service a[Alpha Beta]`                                                   | なし                                                  | 11.17.2、12.0.0、12.3.0 が、空白 1 つの形を違う形に描く                                                                  | [fixture: architecture/quotes/labels-with-tab-words-kept]                                                                                                                             |
| [block](./block.ja.md#ヘッダー)                                                                                                       | `block-beta`                                                                                                                             | `block`                                                                   | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が `block` を拒否する                                                                                   | [fixture: block/header/block-beta-kept]                                                                                                                                               |
| [sankey](./sankey.ja.md#ヘッダー)                                                                                                     | `sankey-beta`                                                                                                                            | `sankey`                                                                  | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が `sankey` を拒否する                                                                                  | [fixture: sankey/header/sankey-beta]                                                                                                                                                  |
| [sankey](./sankey.ja.md#コンマ)                                                                                                       | リンクの元の中で `a b` と並ぶ `a  b`                                                                                                     | 連なりを空白 1 つ                                                         | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が 2 つを 1 つのノードに描く                                                     | [fixture: sankey/commas/names-differing-by-a-run-kept]                                                                                                                                |
| [xychart](./xychart.ja.md#ヘッダーと向き)                                                                                             | `xychart-beta`                                                                                                                           | `xychart`                                                                 | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が `xychart` を拒否する                                                                                 | [fixture: xychart/header-and-orientation/beta-header-kept]                                                                                                                            |
| [xychart](./xychart.ja.md#テキストの単位)                                                                                             | `x-axis Title1 --> 5`                                                                                                                    | `x-axis Title 1 --> 5`                                                    | なし                                                  | 10.9.8 から 12.3.0 がもう一方の形を拒否する                                                                              | [fixture: xychart/text-units/title-then-range-touching-kept]                                                                                                                          |
| [packet](./packet.ja.md#header)                                                                                                       | `packet-beta`                                                                                                                            | `packet`                                                                  | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0 が `packet` を拒否する                                                                                            | [fixture: packet/header/header-beta]                                                                                                                                                  |
| [packet](./packet.ja.md#range-dash)                                                                                                   | `0%%{!left}%% -%%{!right}%% 2:"Hidden dash"`                                                                                             | `0%%{!left}%%-%%{!right}%%2:"Hidden dash"`                                | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 が空白のない形を拒否する                                                                         | [fixture: packet/range-dash/dash-hidden]                                                                                                                                              |
| [packet](./packet.ja.md#relative-plus)                                                                                                | `+%%{!count}%% 3:"Hidden plus"`                                                                                                          | `+%%{!count}%%3:"Hidden plus"`                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 が空白のない形を拒否する                                                                         | [fixture: packet/relative-plus/plus-hidden]                                                                                                                                           |
| [packet](./packet.ja.md#block-colons)                                                                                                 | `0%%{!before}%% :%%{!after}%% "Gap"`                                                                                                     | `0%%{!before}%%:%%{!after}%% "Gap"`                                       | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 が空白のない形を拒否する                                                                         | [fixture: packet/block-colons/colon-hidden]                                                                                                                                           |
| [packet](./packet.ja.md#description-blocks)                                                                                           | `accDescr`、コメント行、次の行の `{`                                                                                                     | コメントを `accDescr` の行に置く形                                        | なし                                                  | 11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                                             | [fixture: packet/description-blocks/description-opener-comment]                                                                                                                       |
| [packet](./packet.ja.md#hidden-directives)                                                                                            | 別の文の前の文の末尾の `%%{!tail}%%` の後の空白                                                                                          | 空白を除く形                                                              | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                                             | [fixture: packet/hidden-directives/hidden-suffix-single]                                                                                                                              |
| [flowchart](./flowchart.ja.md#方向)                                                                                                   | 外とつながらない subgraph のある `flowchart TB` か `graph TB`                                                                            | `flowchart TD` か `graph TD`                                              | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が、その subgraph を単独で並べる（`TB` では `LR`、`TD` では `TB`）                                      | [fixture: flowchart/direction/header-tb-unlinked-subgraph-kept] [fixture: flowchart/direction/header-graph-tb-unlinked-subgraph-kept]                                                 |
| [flowchart](./flowchart.ja.md#方向)                                                                                                   | subgraph の中の頂点からその id への接続がある `flowchart TB` か `graph TB`                                                               | `flowchart TD` か `graph TD`                                              | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 は、そのような接続を外への接続と数えない                                                                          | [fixture: flowchart/direction/header-tb-link-from-inside-to-subgraph-id-kept] [fixture: flowchart/direction/header-graph-tb-link-from-inside-to-subgraph-id-kept]                     |
| [flowchart](./flowchart.ja.md#方向)                                                                                                   | 外とつながらない subgraph のある `flowchart-elk TB`                                                                                      | `flowchart-elk TD`                                                        | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0 はそのヘッダーを dagre の配置で描く                                                                               | [fixture: flowchart/direction/header-elk-tb-unlinked-subgraph-kept]                                                                                                                   |
| [flowchart](./flowchart.ja.md#方向)                                                                                                   | 外とつながらない subgraph のある、方向のない `flowchart` か `graph`                                                                      | `flowchart TD` か `graph TD`                                              | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 は、そのような subgraph を `TD` の有無で違って描く                                                      | [fixture: flowchart/direction/header-no-direction-unlinked-subgraph-kept] [fixture: flowchart/direction/header-graph-no-direction-unlinked-subgraph-kept]                             |
| [flowchart](./flowchart.ja.md#方向)                                                                                                   | subgraph の中の頂点からその id への接続がある、方向のない `flowchart` か `graph`                                                         | `flowchart TD` か `graph TD`                                              | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 は、そのような接続を外への接続と数えない                                                                          | [fixture: flowchart/direction/header-no-direction-link-from-inside-to-subgraph-id-kept] [fixture: flowchart/direction/header-graph-no-direction-link-from-inside-to-subgraph-id-kept] |
| [flowchart](./flowchart.ja.md#方向)                                                                                                   | 外とつながらない subgraph のある、方向のない `flowchart-elk`                                                                             | `flowchart-elk TD`                                                        | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0 はそのヘッダーを dagre の配置で描く                                                                               | [fixture: flowchart/direction/header-elk-no-direction-unlinked-subgraph-kept]                                                                                                         |
| [flowchart,swimlane](./flowchart.ja.md#subgraph-のヘッダー)                                                                           | `subgraph S`。文が挙げる 1 語の名前の前に、空白文字が 2 つ以上ある                                                                       | `subgraph S`                                                              | [1](./printed-form.ja.md#1-記号の横の空白)            | flowchart: 10.9.8、11.7.0、11.17.2; swimlane: 11.16.1、11.17.2 が、id を生成する                                         | [fixture: flowchart/subgraph-header/name-leading-space-run-named-kept]                                                                                                                |
| [flowchart](./flowchart.ja.md#方向)                                                                                                   | `graph LR`                                                                                                                               | `flowchart LR`                                                            | [3](./printed-form.ja.md#3-綴り)                      | `flowchart.defaultRenderer` が `dagre-d3` のとき、10.9.8、11.7.0、11.17.2 が `graph` を読み、`flowchart` を拒否する      | [fixture: flowchart/direction/header-keyword-kept]                                                                                                                                    |
| [state](./state.ja.md#header)                                                                                                         | `stateDiagram`                                                                                                                           | `stateDiagram-v2`                                                         | [3](./printed-form.ja.md#3-綴り)                      | `state.defaultRenderer` が `dagre-d3` のとき、10.9.8 が 2 つを違って描く                                                 | [fixture: state/header/spellings-kept]                                                                                                                                                |
| [state](./state.ja.md#1-行に-1-文)                                                                                                    | 最上位で `%` の語で始まり（`%a b`、`%a --> b c`）、同じ行に `%` で始まらない後ろの文がある文                                             | `%` の文と残りを別の行に                                                  | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 10.9.8 と 11.7.0 が行の残りをコメントとして読む                                                                          | [fixture: state/statements-one-per-line/percent-word-then-text-kept]                                                                                                                  |
| [state](./state.ja.md#1-行に-1-文)                                                                                                    | `:` を含み（`click A href "a:b" accDescr {}`）、同じ行に後ろの文がある click 文                                                          | click と文を別の行に                                                      | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 10.9.8 は `:` を、行の終わりまで続く説明の始まりとして読む                                                               | [fixture: state/statements-one-per-line/split]                                                                                                                                        |
| [state](./state.ja.md#スタイル文の末尾のセミコロン)                                                                                   | `style A fill:red;` の、`#` のない `style` を終える `;`                                                                                  | `style A fill: red`（`;` を落とす）                                       | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 が `;` を 1 つの状態として読む                                                                                    | [fixture: state/semicolons-at-the-end-of-a-style-statement/style-text-terminators]                                                                                                    |
| [state](./state.ja.md#スタイル文の末尾のセミコロン)                                                                                   | `style A fill: #f00;` の、`#` が空白の後にある `style` を終える `;`                                                                      | `style A fill: #f00`（`;` を落とす）                                      | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が別の図を描き、12.3.0 は Db の `states` も変える                                | [fixture: state/semicolons-at-the-end-of-a-style-statement/style-hash-after-colon-kept]                                                                                               |
| [state](./state.ja.md#色)                                                                                                             | `style A fill:#ABC` の、2 つ目の `:` がない `style` の色                                                                                 | `style A fill: #abc`                                                      | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 が行をテキストとして描き、`#ABC` が状態の説明になる                                                               | [fixture: state/colors/style-read-as-description-kept]                                                                                                                                |
| [state](./state.ja.md#トークンの間の空白)                                                                                             | `style A fill:rgb(1,2,3)` の、2 つ目の `:` がない `style` のコンマ                                                                       | `style A fill: rgb(1, 2, 3)`                                              | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が行をテキストとして描き、`rgb(1,2,3)` が状態の説明になる                                                         | [fixture: state/whitespace-between-tokens/style-color-function-commas-kept]                                                                                                           |
| [state](./state.ja.md#矢印の前後の空白)                                                                                               | `scale-->B`（`classDef`、`class`、`note`、`stateDiagram` も）、`A:::state-->B`（`:::` の後の `scale` などの語も）                        | `scale --> B`、`A:::state --> B`                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 がもう一方の形を拒否する                                                                              | [fixture: state/arrow-spacing/touching-before-keyword-kept] [fixture: state/arrow-spacing/compat-keyword-ids-transition]                                                              |
| [state](./state.ja.md#矢印の前後の空白)                                                                                               | `style-->B` と `A:::style-->B`                                                                                                           | `style --> B` と `A:::style --> B`                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する                                                                 | [fixture: state/arrow-spacing/compat-keyword-ids-transition]                                                                                                                          |
| [state](./state.ja.md#矢印の前後の空白)                                                                                               | `state-->B`                                                                                                                              | `state --> B`                                                             | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が違う図を描き、12.3.0 は Db から 2 つの状態と遷移をなくす                                            | [fixture: state/arrow-spacing/other-keyword-ids-touching-kept] [fixture: state/arrow-spacing/compat-keyword-ids-transition]                                                           |
| [state](./state.ja.md#ノート)                                                                                                         | 複数行のノート本文の段落の桁。空行の後の ` two` は書かれたまま                                                                           | 空行の後の段落を空白 4 つ下げた形                                         | なし                                                  | 10.9.8 が違うテキスト、11.7.0 から 12.3.0 が違う構造を描き、12.3.0 は Db の `notes[0].text` も変える                     | [fixture: state/notes/over-lines-empty-lines-kept]                                                                                                                                    |
| [state](./state.ja.md#keyword-case)                                                                                                   | `state "x" AS y` の後の `note LEFT OF y: left`                                                                                           | `note left of y: left`                                                    | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 から 12.3.0 が形状の違う図を描き、12.3.0 は Db のノートの位置も変える                                             | [fixture: state/keyword-case/accessibility-alias-direction-one-form]                                                                                                                  |
| [state](./state.ja.md#トークンの間の空白)                                                                                             | `style A fill:#f00;;`                                                                                                                    | `style A fill: #f00;;`                                                    | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が構造とスタイルの違う図を描く                                                                                    | [fixture: state/whitespace-between-tokens/class-ids-with-ignored-semicolon]                                                                                                           |
| [state](./state.ja.md#別名)                                                                                                           | `state "d" as A :` の後の空白 3 つ                                                                                                       | `state "d" as A :` の後が空                                               | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 が構造の違う図を描く                                                                             | [fixture: state/aliases/second-description-blank-kept]                                                                                                                                |
| [state](./state.ja.md#別名)                                                                                                           | 別名を持つ state の 2 つ目の説明で、末尾に改行しない空白を持つもの                                                                       | それのない説明                                                            | なし                                                  | 10.9.8 から 12.3.0 が別の形状を描き、12.3.0 は Db の説明の末尾を変える                                                   | [test: a no-break space at the end of the second description of a state with an alias]                                                                                                |
| [state](./state.ja.md#ノート)                                                                                                         | ノートの途中の行の行末の空白 1 個                                                                                                        | 空白を除いた形                                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.3.0 が Db の notes を変える                                                                                           | [fixture: state/notes/prose-one-trailing-space]                                                                                                                                       |
| [state](./state.ja.md#1-行に-1-文)                                                                                                    | `state z ""`                                                                                                                             | `state z`、次行に `""`                                                    | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する。10.9.8 は状態 `""` を描く                                          | [fixture: state/statements-one-per-line/state-names-kept]                                                                                                                             |
| [state](./state.ja.md#行区切り文字)                                                                                                   | `state a b`、U+2028、`{`                                                                                                                 | `state a b {`                                                             | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                                             | [test: U+2028 before the brace of a composite statement]                                                                                                                              |
| [state](./state.ja.md#説明とラベル)                                                                                                   | 折り返すほど長い説明か遷移のラベルの中の空白 2 つ                                                                                        | 空白 1 つ                                                                 | なし                                                  | 11.7.0、11.17.2、12.0.0、12.3.0 が隙間を広く描く。12.3.0 は Db の states と transitions も変える                         | [fixture: state/descriptions-and-labels/long-text-kept]                                                                                                                               |
| [state](./state.ja.md#ノート)                                                                                                         | 折り返すほど長いノートの本文の中の空白 2 つ                                                                                              | 空白 1 つ                                                                 | なし                                                  | 11.7.0、11.17.2、12.0.0、12.3.0 が隙間を広く描く。12.3.0 は Db の notes も変える                                         | [fixture: state/notes/long-text-kept]                                                                                                                                                 |
| [class](./class.ja.md#メンバーの行)                                                                                                   | 折り返す長さの属性名の空白 2 つ                                                                                                          | 空白 1 つ                                                                 | なし                                                  | 11.7.0 と 11.17.2 が設定なしで連なりを描き、10.9.8 も `flowchart.htmlLabels: false` で連なりを描く                       | [fixture: class/member-lines/long-attribute-runs-kept]                                                                                                                                |
| [class](./class.ja.md#メンバーの行)                                                                                                   | 折り返す長さのメソッド名の空白 2 つ                                                                                                      | 空白 1 つ                                                                 | なし                                                  | 11.7.0 と 11.17.2 が設定なしで連なりを描き、10.9.8 も `flowchart.htmlLabels: false` で連なりを描く                       | [fixture: class/member-lines/long-method-runs-kept]                                                                                                                                   |
| [class](./class.ja.md#メンバーの行)                                                                                                   | 折り返す長さのメソッドの引数の空白 2 つ                                                                                                  | 空白 1 つ                                                                 | なし                                                  | 11.7.0 と 11.17.2 が設定なしで連なりを描き、10.9.8 も `flowchart.htmlLabels: false` で連なりを描く                       | [fixture: class/member-lines/long-method-runs-kept]                                                                                                                                   |
| [class](./class.ja.md#メンバーの行)                                                                                                   | `flowchart.htmlLabels: false` を使う属性の、可視性記号の後の空白の連なり                                                                 | 空白 1 つ                                                                 | なし                                                  | 10.9.8 が連なりを描く                                                                                                    | [fixture: class/member-lines/html-labels-mark-run-attribute-kept]                                                                                                                     |
| [requirement](./requirement.ja.md#フィールド)                                                                                         | 折り返す長さの requirement か element のフィールドの値の空白 2 つ                                                                        | 空白 1 つ                                                                 | なし                                                  | 10.9.8、11.7.0、11.17.2 が、設定なしでも `flowchart.htmlLabels: false` でも連なりを描く                                  | [fixture: requirement/fields/long-text-runs-kept] [fixture: requirement/fields/long-element-type-runs-kept]                                                                           |
| [flowchart](./flowchart.ja.md#トークンの間の空白)                                                                                     | メンバーのある subgraph の、折り返す長さの題や名前の空白 2 つ                                                                            | 空白 1 つ                                                                 | なし                                                  | 11.7.0 が設定なしで連なりを描き、10.9.8 が ELK レンダラーでも `flowchart.htmlLabels: false` で連なりを描く               | [fixture: flowchart/subgraph-header/long-title-with-member-runs-kept]                                                                                                                 |
| [flowchart](./flowchart.ja.md#トークンの間の空白)                                                                                     | 空の subgraph の長い題の空白 2 つ                                                                                                        | 空白 1 つ                                                                 | なし                                                  | 11.7.0、11.17.2、12.0.0、12.3.0 が、設定なしで dagre の配置を使うと連なりを描く                                          | [fixture: flowchart/subgraph-header/long-empty-title-runs-kept]                                                                                                                       |
| [block](./block.ja.md#形)                                                                                                             | `flowchart.htmlLabels: false` を使う形のラベルの、語の間の空白 2 つ                                                                      | 空白 1 つ                                                                 | なし                                                  | 10.9.8 と 11.7.0 が、composite block の中でも、短いラベルと長いラベルの連なりを描く                                      | [fixture: block/shapes/html-labels-directive-runs-kept] [fixture: block/shapes/html-labels-frontmatter-runs-kept]                                                                     |
| [state](./state.ja.md#ノート)                                                                                                         | `note left of%%x A`                                                                                                                      | `note left of %%x A`                                                      | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                                             | [fixture: state/notes/kept]                                                                                                                                                           |
| [state](./state.ja.md#複数行の文)                                                                                                     | `accTitle:` か `accDescr:`、改行、`direction LR`                                                                                         | `accTitle: direction LR` か `accDescr: direction LR`                      | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、結合したテキストを方向文として読み、タイトルや説明なしで、その方向に図を描く | [fixture: state/multi-line-statements/next-line-direction-title] [fixture: state/multi-line-statements/next-line-direction-description]                                               |
| [flowchart、swimlane](./flowchart.ja.md#ラベルの内側の空白)                                                                           | `A[ user@example.com ]`                                                                                                                  | `A[user@example.com]`                                                     | [1](./printed-form.ja.md#1-記号の横の空白)            | flowchart: 11.7.0、11.17.2、12.0.0; swimlane: 11.16.1、11.17.2、12.0.0 が、空白のない形を拒否する                        | [fixture: flowchart/label-inner-whitespace/leading-whitespace-at-sign-kept]                                                                                                           |
| [flowchart、swimlane](./flowchart.ja.md#矢印の前後の空白)                                                                             | `A@{ shape: circle }e1@--> B`                                                                                                            | `A@{ shape: circle } e1@--> B`                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | flowchart: 11.7.0、11.17.2、12.0.0; swimlane: 11.16.1、11.17.2、12.0.0 が、空白のある形を拒否する                        | [fixture: flowchart/arrow-spacing/edge-id-after-data-block-touches]                                                                                                                   |
| [flowchart](./flowchart.ja.md#矢印の前後の空白)                                                                                       | `A[x] e1@--> B`                                                                                                                          | `A[x]e1@--> B`                                                            | なし                                                  | 11.7.0、11.17.2、12.0.0 が接する形を拒否する                                                                             | [fixture: flowchart/arrow-spacing/edge-id-not-arrow-like-gets-one-space]                                                                                                              |
| [flowchart](./flowchart.ja.md#トークンの間の空白)                                                                                     | `style A fill:#f00,color:white` を `style A fill: #f00,color: white` と印字                                                              | `style A fill: #f00, color: white`                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、`color:` か `text-align:` で始まるスタイルからラベルの色を取る                                                | [fixture: flowchart/whitespace-between-tokens/style-color-touching-kept]                                                                                                              |
| [flowchart](./flowchart.ja.md#トークンの間の空白)                                                                                     | `linkStyle 0 stroke:#f00,color:red` を `linkStyle 0 stroke: #f00,color: red` と印字                                                      | `linkStyle 0 stroke: #f00, color: red`                                    | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、辺のラベルでも同じことをする                                                                                  | [fixture: flowchart/whitespace-between-tokens/link-style-label-names-kept]                                                                                                            |
| [flowchart](./flowchart.ja.md#トークンの間の空白)                                                                                     | `linkStyle 0 fill :#f00` を `linkStyle 0 fill : #f00` と印字                                                                             | `linkStyle 0 fill: #f00`                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0 が、辺のラベルのスタイルで最初の `fill:` を `color:` に置き換える                                                 | [fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-kept]                                                                                                         |
| [flowchart](./flowchart.ja.md#トークンの間の空白)                                                                                     | `style A stroke-width:3px\ ,stroke:#0f0` を `style A stroke-width: 3px\ , stroke: #0f0` と印字                                           | `style A stroke-width: 3px\, stroke: #0f0`                                | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、ノードのスタイルをそのまま `;` でつなぐ                                                                       | [fixture: flowchart/whitespace-between-tokens/style-backslash-space-kept]                                                                                                             |
| [flowchart](./flowchart.ja.md#スタイルの行末の空白)                                                                                   | ノーブレークスペース、U+3000、垂直タブ、バイト順マークで終わる `style` の行                                                              | その文字のない行                                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、その文字のないテキストを違って描く                                                                            | [test: keeps whitespace other than a space and a tab at the end of a style]                                                                                                           |
| [flowchart](./flowchart.ja.md#トークンの間の空白)                                                                                     | `linkStyle 0,1 fill :#f00` の後に `linkStyle 0 stroke:#000`                                                                              | `linkStyle 0,1 fill:#f00`                                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0 はスタイルが違う                                                                                                  | [fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-replaced-for-one-link-kept]                                                                                   |
| [flowchart](./flowchart.ja.md#コメント)                                                                                               | ほかに文字のないコメント行 `%% `                                                                                                         | 末尾の空白のない `%%`                                                     | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 は文字が違う。12.3.0 は Db に頂点 `%%` を加える                                                       | [fixture: flowchart/comments/trailing-whitespace-kept]                                                                                                                                |
| [flowchart](./flowchart.ja.md#スタイルの行末の空白)                                                                                   | `style A fill:red,%%{init: {}}%% `                                                                                                       | 同じ行の末尾の空白を削除                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が拒否する                                                                                            | [fixture: flowchart/style-trailing-whitespace/whitespace-only-value-after-directive-kept]                                                                                             |
| [flowchart](./flowchart.ja.md#字下げ)                                                                                                 | 字下げしていない `accTitle: t;direction TB`                                                                                              | 字下げした `accTitle: t;direction TB`                                     | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が、`A-->B` とこの行だけの図で違うアクセシビリティのタイトルを読む                                    | [fixture: flowchart/indentation/direction-text-kept]                                                                                                                                  |
| [flowchart](./flowchart.ja.md#アクセシビリティの行)                                                                                   | 字下げしていない `accTitle : direction LR`                                                                                               | 字下げした `accTitle : direction LR`                                      | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が違うアクセシビリティのタイトルを読む                                                                | [fixture: flowchart/accessibility-lines/zero-width]                                                                                                                                   |
| [flowchart](./flowchart.ja.md#アクセシビリティの行)                                                                                   | 3 行に書いた `accTitle:direction`、コメント行、`TB`                                                                                      | `accTitle: direction TB` と、その後のコメント行                           | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が別の図を描き、12.3.0 は Db の `accTitle` と `vertices` も変える                | [fixture: flowchart/accessibility-lines/direction-text-after-comment-kept]                                                                                                            |
| [flowchart](./flowchart.ja.md#スタイルの行末の空白)                                                                                   | `linkStyle default stroke-width:4px\ `、その後に `linkStyle 0 stroke:#0f0`                                                               | 同じ行から空白を除いた形                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0 が違う style を描く                                                                                               | [fixture: flowchart/style-trailing-whitespace/link-style-backslash-at-end-kept]                                                                                                       |
| [flowchart](./flowchart.ja.md#トークンの間の空白)                                                                                     | `style` の値と、その後の `,` の間の U+2028 か U+2029                                                                                     | `,` の前に空白なし                                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、U+2028 か U+2029 のない形を違って描く                                                                         | [test: U+2028 between the value of a flowchart style and its comma] [test: U+2029 between the value of a flowchart style and its comma]                                               |
| [flowchart](./flowchart.ja.md#複数行の文)                                                                                             | `click C "x`、改行、`y"`。文字列か、呼び出しの引数の引用符の中の改行                                                                     | `y"` を字下げした同じ形                                                   | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、別のリンクを開き、別の引数で関数を呼ぶ                                       | [fixture: flowchart/multi-line-statements/click-string-over-lines-collapsed]                                                                                                          |
| [flowchart](./flowchart.ja.md#複数行の文)                                                                                             | `flowchart`、U+2028、`%% c`、` TD`                                                                                                       | U+2028 の代わりの改行                                                     | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、ほかの形で `TD` を頂点として読む                                             | [test: a comment line after U+2028 in a flowchart header]                                                                                                                             |
| [flowchart](./flowchart.ja.md#ラベルの内側の空白)                                                                                     | 長いノードのラベルの中の空白の連なり                                                                                                     | 空白 1 つのラベル                                                         | なし                                                  | 11.7.0、11.17.2、12.0.0、12.3.0 が、空白 1 つの形を違う形に描く                                                          | [fixture: flowchart/label-inner-whitespace/long-label-run-kept]                                                                                                                       |
| [flowchart](./flowchart.ja.md#subgraph-のヘッダー)                                                                                    | subgraph の長い markdown の題の中の空白の連なり。名前でも角括弧の中でも                                                                  | 空白 1 つの題                                                             | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、空白 1 つの形を違う形に描く                                                  | [fixture: flowchart/subgraph-header/long-markdown-title-runs-kept]                                                                                                                    |
| [flowchart](./flowchart.ja.md#複数行の文)                                                                                             | `style A fill:#F00`、U+2028、`%% c` の後に、空行か、コメント行とディレクティブの行だけが続く形                                           | U+2028 を除き、`%% c` を自分の行に置いた形                                | [コメント行](#u2028-か-u2029-の後のコメント行)        | 10.9.8 がスタイルを別に描く                                                                                              | [test: a flowchart style that ends with U+2028 before a comment line at the end of the text]                                                                                          |
| [swimlane](./flowchart.ja.md#辺のラベルの書き方)                                                                                      | swimlane 図の `I -- left\|right --> J`                                                                                                   | `I -->\|left\|right\| J`                                                  | [3](./printed-form.ja.md#3-綴り)                      | 11.16.1 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: flowchart/link-label-form/swimlane-arrows-to-pipes]                                                                                                                         |
| [class](./class.ja.md#トークンの間の空白)                                                                                             | `style A fill:#f00,color:white` を `style A fill: #f00,color: white` と印字                                                              | `style A fill: #f00, color: white`                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、`color:` か `text-align:` で始まるスタイルからラベルの色と寄せを取る                                          | [fixture: class/whitespace-between-tokens/style-color-touching-kept]                                                                                                                  |
| [class](./class.ja.md#ラベル)                                                                                                         | 空白だけのラベル `A --> B : ` と `A :  `                                                                                                 | `A --> B :` と `A :`                                                      | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する                                                         | [fixture: class/labels/blank-kept]                                                                                                                                                    |
| [class](./class.ja.md#メンバーの行)                                                                                                   | `+<タブ>int x`（属性の記号の後のタブ）                                                                                                   | `+int x`                                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、タブを名前の一部として読む                                                                                    | [fixture: class/member-lines/visibility-tab-kept]                                                                                                                                     |
| [class](./class.ja.md#トークンの間の空白)                                                                                             | `style A fill:#f00 %%{x}%% ,color:white`                                                                                                 | `style A fill: #f00 %%{x}%%, color: white`                                | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 がスタイルを違って描く                                                                                            | [fixture: class/whitespace-between-tokens/style-comma-beside-directive-kept]                                                                                                          |
| [class](./class.ja.md#トークンの間の空白)                                                                                             | `style A fill:#f00`、U+2028、`,color:white`                                                                                              | `style A fill: #f00`、U+2028、`, color: white`                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が別の図を描く                                                                                                    | [test: class: U+2028 inside a style statement] [test: class: U+2029 inside a style statement] [test: U+2028 before the comma of a class style statement]                              |
| [class](./class.ja.md#メンバーの行)                                                                                                   | 本体内の `<< y z >>`                                                                                                                     | `<<y z>>`                                                                 | なし                                                  | 10.9.8 から 12.3.0 がテキストと形状を違って描き、12.3.0 は Db の `annotations[0]` も変わる                               | [fixture: class/member-lines/runs-kept]                                                                                                                                               |
| [class](./class.ja.md#メンバーの行)                                                                                                   | `+foo(a , b) int$`                                                                                                                       | `+foo(a, b) int$`                                                         | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 がテキストと形状を違って描く                                                                          | [fixture: class/member-lines/runs-kept]                                                                                                                                               |
| [class](./class.ja.md#コメント)                                                                                                       | `classDiagram accDescr {} %% c`、空白 2 つの行、`class A`                                                                                | 空白だけの行を空行にした形                                                | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が空行にした形を拒否する                                                                              | [fixture: class/comments/whitespace-line-after-header-comment-kept]                                                                                                                   |
| [class](./class.ja.md#メンバーの本体)                                                                                                 | `class A { }`                                                                                                                            | `class A {}`                                                              | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 がもう一方の形を拒否する                                                                                | [fixture: class/member-bodies/empty-unified]                                                                                                                                          |
| [class](./class.ja.md#メンバーの本体)                                                                                                 | `class C:::c { }`                                                                                                                        | `class C:::c {}`                                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 がもう一方の形を拒否する                                                                              | [fixture: class/member-bodies/empty-unified]                                                                                                                                          |
| [class](./class.ja.md#書かれたまま残すもの)                                                                                           | ヘッダー `classDiagram-v2`                                                                                                               | ヘッダー `classDiagram`                                                   | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0 が、別の `aria-roledescription` と別のマーカーの id を書く                                                        | [fixture: class/indentation/header-v2-kept]                                                                                                                                           |
| [class](./class.ja.md#字下げ)                                                                                                         | `namespace Box`、U+2028、コメント行、`{`                                                                                                 | U+2028 を改行にした形                                                     | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                             | [test: class: ls-comment-in-namespace-opening]                                                                                                                                        |
| [class](./class.ja.md#複数行の文)                                                                                                     | `class A`、U+2028、コメント行、`B`                                                                                                       | U+2028 を改行にした形                                                     | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が `AB` ではなくクラス `A` と読む                                                | [test: class: ls-comment-in-class-statement]                                                                                                                                          |
| [class](./class.ja.md#複数行の文)                                                                                                     | `A --> B`、U+2029、コメント行、`: x`                                                                                                     | U+2029 を改行にした形                                                     | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                             | [test: class: ps-comment-in-relation-statement]                                                                                                                                       |
| [cynefin](./cynefin.ja.md#header)                                                                                                     | `%%{%%{wrap}%%init: {"label":"style:#keep"}}%% cynefin-beta:;complex 'Kept colon'`                                                       | 同じ入力の `cynefin-beta;`                                                | [3](./printed-form.ja.md#3-綴り)                      | 12.0.0、12.3.0 がコロンのない見出しを拒否する                                                                            | [fixture: cynefin/header/colon-semicolon-kept]                                                                                                                                        |
| [cynefin](./cynefin.ja.md#header)                                                                                                     | `cynefin-beta:%%{x y`、改行、`complex "A"`                                                                                               | `cynefin-beta%%{x y`、改行、`complex "A"`                                 | [3](./printed-form.ja.md#3-綴り)                      | 11.16.1、11.17.2、12.0.0、12.3.0 がコロンのない見出しを拒否する                                                          | [fixture: cynefin/header/colon-unclosed-directive-kept]                                                                                                                               |
| [cynefin](./cynefin.ja.md#retained-prefix)                                                                                            | `---`、`title: IgnoredByLeadingLf`、`---` の前の空白 1 つと LF                                                                           | 先頭の空白と LF を除いた同じ前置部分                                      | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.16.1、11.17.2、12.0.0、12.3.0 が、別の形でだけタイトルを描き、12.3.0 では Db の `title` が変わる                      | [fixture: cynefin/retained-prefix/prefix-leading-lf]                                                                                                                                  |
| [cynefin](./cynefin.ja.md#semicolons)                                                                                                 | `%%{%%{wrap}%%init: {"label":"style:#x"}}%% cynefin-beta ;complex "A"`                                                                   | 同じ入力の `cynefin-beta;complex "A"`                                     | なし                                                  | 12.0.0、12.3.0 が空白のない見出しを拒否する                                                                              | [fixture: cynefin/semicolons/ignored-semicolon-after-header-keyword-kept]                                                                                                             |
| [cynefin](./cynefin.ja.md#hidden-boundaries)                                                                                          | 遷移の終わりの隠れた形、空白、次の行の文（`complex-->clear%%{!padding}%%`、空白、`chaotic "Pad"`）                                       | 空白を除いた形                                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.16.1、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する                                                                | [fixture: cynefin/hidden-boundaries/boundary-suffix-directive-space]                                                                                                                  |
| [block](./block.ja.md#辺)                                                                                                             | `A ---x B`、`A ---o B`                                                                                                                   | `A --x B`、`A --o B`                                                      | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が違って描く                                                                                            | [fixture: block/edges/arrow-length-kept-where-drawn-differently]                                                                                                                      |
| [block](./block.ja.md#辺)                                                                                                             | `A ===x B`、`A ===o B`                                                                                                                   | `A ==x B`、`A ==o B`                                                      | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が違って描く                                                                                            | [fixture: block/edges/arrow-length-kept-where-drawn-differently]                                                                                                                      |
| [block](./block.ja.md#辺)                                                                                                             | `A ==== B`                                                                                                                               | `A === B`                                                                 | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が、線を長さで違う id として読む                                                                        | [fixture: block/edges/arrow-length-kept-where-drawn-differently]                                                                                                                      |
| [C4](./c4.ja.md#direction-の拒否)                                                                                                     | `$descr` と ` = "direction LR"` を別の行に置く                                                                                           | `$descr = "direction LR"`                                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が他方の形を拒否する                                                                                  | [fixture: c4/named-attributes/named-exterior-newline-kept]                                                                                                                            |
| [C4](./c4.ja.md#title-と-accdescription)                                                                                              | `title`、空白 3 つ、改行                                                                                                                 | `title`、改行だけ                                                         | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が他方の形を違って描く                                                                                | [fixture: c4/title-and-accdescription/title-white-only]                                                                                                                               |
| [C4](./c4.ja.md#direction-の拒否)                                                                                                     | `title` の次の行に ` direction LR`                                                                                                       | `title direction LR`                                                      | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が他方の形を拒否する                                                                                  | [fixture: c4/title-and-accdescription/title-direction-next]                                                                                                                           |
| [C4](./c4.ja.md#direction-の拒否)                                                                                                     | `accTitle:` の次の行に ` direction LR`                                                                                                   | `accTitle: direction LR`                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が他方の形を拒否する                                                                                  | [fixture: c4/accessibility-lines/acc-colon-direction]                                                                                                                                 |
| [C4](./c4.ja.md#引数の空白)                                                                                                           | `Person("a" ,"A")`                                                                                                                       | `Person("a", "A")`                                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が違う図を描く                                                                                        | [fixture: c4/trailing-whitespace/null-space-kept]                                                                                                                                     |
| [C4](./c4.ja.md#引数の空白)                                                                                                           | `Person(a,\t"A", "D")`（コンマの後にタブ）                                                                                               | `Person(a, "A", "D")`                                                     | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 がラベルを違って描き、12.3.0 が Db の `label.text` を変える                                           | [test: c4: tab-before-quote]                                                                                                                                                          |
| [C4](./c4.ja.md#引数の空白)                                                                                                           | `Person(a,\u00a0"A", "D")`（コンマの後に U+00A0）                                                                                        | `Person(a, "A", "D")`                                                     | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 がラベルを引用符つきの `"A"` で描き、12.3.0 が Db の `label.text` を変える                            | [test: c4: nbsp-before-quote]                                                                                                                                                         |
| [C4](./c4.ja.md#説明ブロック)                                                                                                         | `accDescr {`、`direction LR`、`}` を別の行に書いた形                                                                                     | `accDescr: direction LR`                                                  | なし                                                  | 10.9.8 から 12.3.0 がもう一方の形を拒否する                                                                              | [fixture: c4/description-blocks/acc-block-direction-keep]                                                                                                                             |
| [C4](./c4.ja.md#title-と-accdescription)                                                                                              | 改行しない空白か U+3000 を先頭か末尾に持つ title                                                                                         | それらのない title                                                        | なし                                                  | 10.9.8 から 12.3.0 が別のテキストを描き、12.3.0 は Db の title の末尾を変える                                            | [test: a no-break space and U+3000 at both ends of the title of a C4 diagram]                                                                                                         |
| [C4](./c4.ja.md#title-と-accdescription)                                                                                              | 末尾に改行しない空白を持つ `accDescription`                                                                                              | それのない説明                                                            | なし                                                  | 10.9.8 から 12.3.0 が別のテキストを描き、12.3.0 は Db の説明の末尾を変える                                               | [test: a no-break space at the end of the accDescription of a C4 diagram]                                                                                                             |
| [C4](./c4.ja.md#末尾空白)                                                                                                             | `Person(a, "A") %% c`、空白 2 つの行、`Person(b, "B")`                                                                                   | 空白 2 つの行を空行にした形                                               | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が空行の形を拒否する                                                             | [corpus fixture: c4/lex-comment-between-spaces-recovery]                                                                                                                              |
| [C4](./c4.ja.md#空の説明ブロック)                                                                                                     | `accDescr {`、改行、コメント行                                                                                                           | コメントを `{` の行に置く形                                               | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                             | [fixture: c4/empty-description-blocks/empty-comment-only]                                                                                                                             |
| [C4](./c4.ja.md#コメント)                                                                                                             | 文の行の末尾コメント、U+2028、コメント                                                                                                   | 最初のコメントを自分の行に置く形                                          | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                             | [test: c4: overlapping-comment-fragments]                                                                                                                                             |
| [block](./block.ja.md#columns-と-space)                                                                                               | `space:2`                                                                                                                                | `space: 2`                                                                | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 は `space: 2` を拒否する                                                                              | [fixture: block/columns-and-space/space-width-touching]                                                                                                                               |
| [block](./block.ja.md#スタイル)                                                                                                       | `class A,B c1`                                                                                                                           | `class A, B c1`                                                           | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 は class の描画が違い、12.3.0 の Db は `B` の `classes` が変わる                                      | [fixture: block/styles/class-ids-as-written]                                                                                                                                          |
| [block](./block.ja.md#スタイル)                                                                                                       | block arrow でないノードの `style A color :red` を `style A color : red` と印字                                                          | `style A color: red`                                                      | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が、`color:` か `text-align:` で始まるスタイルからラベルの色と配置を取る                                | [fixture: block/styles/style-color-plain-node-kept]                                                                                                                                   |
| [block](./block.ja.md#スタイル)                                                                                                       | `class A c   d`（クラス名の中の連なり。図の CSS が `class` 属性を読める場合）                                                            | `class A c d`                                                             | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、連なりを `class` 属性に書く                                                  | [fixture: block/styles/class-name-runs-kept-selector-contains]                                                                                                                        |
| [requirement](./requirement.ja.md#色)                                                                                                 | 色でない語 `style r fill: #ABCDE, stroke: #ABCDEF1`                                                                                      | `style r fill: #abcde, stroke: #abcdef1`                                  | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0、11.17.2、12.0.0、12.3.0 は、SVG に別のスタイルのテキストを書き、12.3.0 は Db も変える                            | [fixture: requirement/colors/words-that-are-not-colors-as-written]                                                                                                                    |
| [requirement](./requirement.ja.md#複数行の文)                                                                                         | `a -`、空白 2 つ、改行、ディレクティブの行、`satisfies -> b`                                                                             | 空白のない `a -`                                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                             | [fixture: requirement/multi-line-statements/relation-dash-space-kept]                                                                                                                 |
| [requirement](./requirement.ja.md#スタイルとクラス)                                                                                   | `class r`、改行、`style-word` でない名前（`c d`、`c.d`、`c#d`）                                                                          | `class r c d`                                                             | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する                                                                 | [fixture: requirement/styles-and-classes/class-over-lines-kept]                                                                                                                       |
| [requirement](./requirement.ja.md#クラスの並び)                                                                                       | `requirement r:::c  d {`（クラスの中の連なり。図の CSS が `class` 属性を読める場合）                                                     | `requirement r:::c d {`                                                   | なし                                                  | 11.7.0、11.17.2、12.0.0、12.3.0 が、連なりを `class` 属性に書く（10.9.8 は `:::` を拒否する）                            | [fixture: requirement/class-lists/classes-with-spaces-kept-where-css-reads-class]                                                                                                     |
| [sequence](./sequence.ja.md#コロン)                                                                                                   | `A->>B: `（`:` の後に空白 1 文字）                                                                                                       | `A->>B:`                                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、後に何もない `:` を拒否する                                                                                   | [fixture: sequence/colons/whitespace-only-text]                                                                                                                                       |
| [sequence](./sequence.ja.md#コロン)                                                                                                   | `A->>B:%%{init: {}}%%` の後に空白 2 つ、または `:` の後にノーブレークスペース                                                            | 空白を落とした行                                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、空白を落とした行を拒否する                                                                                    | [fixture: sequence/colons/directive-then-whitespace-kept]                                                                                                                             |
| [sequence](./sequence.ja.md#矢印の前後の空白)                                                                                         | `A () ->> () B`                                                                                                                          | `A() ->> ()B`                                                             | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が `()` を名前の一部として読む                                                                          | [fixture: sequence/arrow-spacing/parentheses-touching]                                                                                                                                |
| [sequence](./sequence.ja.md#矢印の前後の空白)                                                                                         | `A<<->>B` を `A<<->> B` と印字                                                                                                           | `A <<->> B`                                                               | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、前の `<<` を名前の一部として読む                                                                              | [fixture: sequence/arrow-spacing/bidirectional-arrow-gap-before-kept]                                                                                                                 |
| [sequence](./sequence.ja.md#トークンの間の空白)                                                                                       | `participant A@{ "type": "queue" }`                                                                                                      | `participant A`、NBSP、`@{ "type": "queue" }`                             | なし                                                  | 11.17.2 と 12.0.0 が NBSP のある形を拒否する                                                                             | [test: no-break space between the id of a participant and its data block]                                                                                                             |
| [sequence](./sequence.ja.md#トークンの間の空白)                                                                                       | `:`、`,`、`;`、`>` を含まないデータブロックを持つ `participant A @{ x }`                                                                 | `participant A@{ x }`                                                     | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が、ブロックを参加者の名前の一部として、空白ごと読む                                                    | [fixture: sequence/whitespace-between-tokens/data-block-name-gap-before-kept]                                                                                                         |
| [sequence](./sequence.ja.md#トークンの間の空白)                                                                                       | `:`、`,`、`;`、`>` を含まないデータブロックを持ち、別名のない `participant A@{ x } %% c`、`%%` の前に空白 3 つ                           | `participant A@{ x } %% c`、`%%` の前に空白 1 つ                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が、ブロックと空白を名前の一部として読む                                                                | [fixture: sequence/whitespace-between-tokens/data-block-name-comment-gap-kept]                                                                                                        |
| [sequence](./sequence.ja.md#トークンの間の空白)                                                                                       | `:`、`,`、`;`、`>` を含まないデータブロックを持つ `actor B@{ y }`、タブ、`%% d`                                                          | `actor B@{ y } %% d`                                                      | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が、ブロックと空白を名前の一部として読む                                                                | [fixture: sequence/whitespace-between-tokens/data-block-name-comment-gap-kept]                                                                                                        |
| [sequence](./sequence.ja.md#トークンの間の空白)                                                                                       | `:`、`,`、`;`、`>` を含まないデータブロックを持ち、別名のない `create participant C@{x}`、空白 3 つ、`%% c`                              | `create participant C@{x} %% c`                                           | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が、ブロックと空白を名前の一部として読む                                                                | [fixture: sequence/whitespace-between-tokens/data-block-name-created-comment-gap-kept]                                                                                                |
| [sequence](./sequence.ja.md#色)                                                                                                       | `rect rgb(191 ,223 ,255)`                                                                                                                | `rect rgb(191, 223, 255)`                                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.3.0 が `messages[0].message` を変える                                                                                 | [fixture: sequence/colors/function-padding-kept]                                                                                                                                      |
| [sequence](./sequence.ja.md#色)                                                                                                       | `rect rgb( 1 ,2,3 )`                                                                                                                     | `rect rgb(1, 2, 3)`                                                       | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が別の `fill` 属性を描く                                                                              | [fixture: sequence/colors/rect-leading-and-comma-padding-kept]                                                                                                                        |
| [sequence](./sequence.ja.md#色)                                                                                                       | `rect rgb( 1,2,3)` と `rect rgb(1,2,3 )`                                                                                                 | `rect rgb(1, 2, 3)`                                                       | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が別の `fill` 属性を描く                                                                              | [fixture: sequence/colors/rect-open-paren-padding-kept] [fixture: sequence/colors/rect-close-paren-padding-kept]                                                                      |
| [sequence](./sequence.ja.md#色)                                                                                                       | `box rgb( 1,2,3) Team` と `box rgb(1,2,3 ) Team`                                                                                         | `box rgb(1, 2, 3) Team`                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が別の `fill` 属性を描き、12.3.0 は Db の `boxes[0].fill` も変える                                    | [fixture: sequence/colors/box-open-paren-padding-kept] [fixture: sequence/colors/box-close-paren-padding-kept]                                                                        |
| [sequence](./sequence.ja.md#色)                                                                                                       | `box rgb(1 ,2,3) Team`                                                                                                                   | `box rgb(1, 2, 3) Team`                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.3.0 が Db の `boxes[0].fill` を変え、描画は同じ                                                                       | [fixture: sequence/colors/box-comma-padding-kept]                                                                                                                                     |
| [sequence](./sequence.ja.md#タイトル)                                                                                                 | `title` の後に空白2つ、タブ、空白1つ                                                                                                     | 最終行に `title` だけ                                                     | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が `title` だけの行を拒否する                                                                         | [fixture: sequence/title/title-blank-kept]                                                                                                                                            |
| [sequence](./sequence.ja.md#コメント)                                                                                                 | `accDescr {style:#x} end #a;` と末尾の空白2つ                                                                                            | `accDescr: style:#x` の次の行に `end #a;`                                 | なし                                                  | 10.9.8 から 12.3.0 が単独行の `end` を拒否する                                                                           | [fixture: sequence/statements-one-per-line/end-comment-ignored-semicolon-trigger-in-other-statement-trailing-whitespace]                                                              |
| [sequence](./sequence.ja.md#コメント)                                                                                                 | 末尾の `accDescr {style:#x} end #12; %%{init: {}}%%`                                                                                     | `accDescr: style:#x` の次の行に `end`                                     | なし                                                  | 10.9.8 から 12.3.0 が単独行の `end` を拒否する                                                                           | [fixture: sequence/statements-one-per-line/end-comment-entity-before-directive]                                                                                                       |
| [sequence](./sequence.ja.md#コメント)                                                                                                 | `accDescr {style:#x} end #a;`、空白、タブ、次の `else` 行                                                                                | `accDescr: style:#x` の次の行に `end`                                     | なし                                                  | 10.9.8 から 12.3.0 が単独行の `end` を拒否する                                                                           | [fixture: sequence/statements-one-per-line/end-comment-ignored-semicolon-trailing-whitespace-before-a-divider]                                                                        |
| [sequence](./sequence.ja.md#コメント)                                                                                                 | `accDescr {style:#x}else x#a;`                                                                                                           | `accDescr: style:#x` の次の行に `else x#a;`                               | なし                                                  | 10.9.8 から 12.3.0 が分かれ目のテキストを変え、12.3.0 は `messages[2].message` も変える                                  | [fixture: sequence/statements-one-per-line/else-touching-description-block-with-trigger-entity]                                                                                       |
| [sequence](./sequence.ja.md#タイトル)                                                                                                 | 改行しない空白か U+3000 を先頭か末尾に持つ title                                                                                         | それらのない title                                                        | なし                                                  | 10.9.8 から 12.3.0 が別のテキストを描き、12.3.0 は Db の title の末尾を変える                                            | [test: a no-break space and U+3000 at both ends of the title of a sequence diagram]                                                                                                   |
| [sequence](./sequence.ja.md#1-行に-1-文)                                                                                              | `autonumber %%{wrap}%%;`                                                                                                                 | `;` のない行                                                              | なし                                                  | 10.9.8 から 12.3.0 が `;` のない行を拒否する                                                                             | [fixture: sequence/statements-one-per-line/autonumber-directive-kept]                                                                                                                 |
| [sequence](./sequence.ja.md#タイトル)                                                                                                 | `title`、コメント行、次の行のテキスト                                                                                                    | コメントを `title` の行に置いた形                                         | なし                                                  | 10.9.8 から 12.3.0 がもう一方の形を拒否する                                                                              | [fixture: sequence/title/comment-line-kept] [fixture: sequence/title/colon-comment-line-kept]                                                                                         |
| [sequence](./sequence.ja.md#行区切り)                                                                                                 | `A->>B: x`、U+2028、`%% c`、行頭の `C->>D: y`                                                                                            | `C->>D: y` を字下げした形                                                 | なし                                                  | 10.9.8 から 12.3.0 がメッセージの隙間を広く描く                                                                          | [test: a `%%` comment line after U+2028, which joins the next line]                                                                                                                   |
| [sequence](./sequence.ja.md#行区切り)                                                                                                 | `participant Z@{ "style": "x:#y" };`、U+2028、改行、文の前の `;`                                                                         | 2 つ目の `;` のない形                                                     | なし                                                  | 11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する                                                                         | [test: a `;` on the next line after an ignored `;` and U+2028, which the line rule reads as the end of its line]                                                                      |
| [sequence](./sequence.ja.md#複数行の文)                                                                                               | `style ->>`、改行、`B: x:#y;`                                                                                                            | 2 行をつないだ形                                                          | なし                                                  | 10.9.8 から 12.3.0 が別のメッセージを描く                                                                                | [fixture: sequence/multi-line-statements/semicolon-joining-changes-kept]                                                                                                              |
| [sequence](./sequence.ja.md#複数行の値)                                                                                               | `accDescr {a} %% c`                                                                                                                      | `accDescr: a %% c`                                                        | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 から 12.3.0 が、もう一方の形の説明文にコメントを読み込む                                                          | [fixture: sequence/multi-line-values/block-then-comment-kept]                                                                                                                         |
| [sequence](./sequence.ja.md#書かれたまま残すもの)                                                                                     | 1 行の `participant Z@{ "style": "x:#y" };participant B;C`                                                                               | データブロックを持つ participant で分けた形                               | なし                                                  | 11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する                                                                         | [fixture: sequence/statements-one-per-line/line-with-ignored-semicolon-kept]                                                                                                          |
| [sequence](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)                                                                | `accTitle: T`、空白 2 つ、`%%{init: {`、U+2028 か U+2029、`}}%%`                                                                         | ディレクティブの前を空白 1 つにした同じ形                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 は、空白 2 つのとき題を `T  }}%%`、空白 1 つのとき `T }}%%` と描く               | [test: the accTitle: of a sequence diagram with a directive that holds a line break or a semicolon]                                                                                   |
| [gitGraph](./gitgraph.ja.md#header)                                                                                                   | `gitGraph %%{x}%%:` を `gitGraph%%{x}%%:` と印字                                                                                         | `gitGraph %%{x}%%`                                                        | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 が、ディレクティブの後でコロンのないヘッダーを拒否する                                                            | [fixture: gitgraph/header/header-directive-before-colon-kept]                                                                                                                         |
| [gitGraph](./gitgraph.ja.md#references)                                                                                               | `branch "Merge"`、`branch "lr-x"`                                                                                                        | `branch Merge`、`branch lr-x`                                             | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 が、キーワードを大文字小文字を問わず読み、`lr-x` を `lr` と `-x` として読む                                       | [fixture: gitgraph/references/names-that-need-quotes]                                                                                                                                 |
| [info](./info.ja.md#description-blocks)                                                                                               | `accDescr`、`%% c`、`{D}` が続く別の行                                                                                                   | `accDescr %% c` の次の行に `{D}`                                          | なし                                                  | 11.7.0、11.17.2、12.0.0、12.3.0 が、コメントが `accDescr` の行にある形を拒否する                                         | [fixture: info/description-blocks/block-opener-comment]                                                                                                                               |
| [info](./info.ja.md#hidden-directives)                                                                                                | `title Topic%%{}%%` の末尾に空白 1 つ、次の行に `accTitle: Access`                                                                       | 同じ行の並びから末尾の空白を除く                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 が、末尾の空白のない形を拒否する                                                         | [fixture: info/hidden-directives/hidden-title-space]                                                                                                                                  |
| [info](./info.ja.md#hidden-directives)                                                                                                | 形を接した `info %%%{wrap}%%%{! %%{wrap}%% !}%%%{wrap}%%%`                                                                               | 形の間に空白を置いた `info % %%{wrap}%% %{! %%{wrap}%% !}% %%{wrap}%% %`  | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否し、10.9.8 は両方を拒否する                                          | [fixture: info/hidden-directives/hidden-global-cuts]                                                                                                                                  |
| [info](./info.ja.md#hidden-yaml)                                                                                                      | `info`、`accDescr {D}---`、`x: ignored`、`--- `（行の頭の閉じ）、`title Topic`                                                           | 閉じを 1 段字下げした形                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                                     | [fixture: info/hidden-yaml/yaml-block-space]                                                                                                                                          |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | `accTitle: A B`、`A` と `B` の間に空白 3 つ                                                                                              | `accTitle: A B`、間に空白 1 つ                                            | なし                                                  | 10.9.8 が異なるテキストで描く                                                                                            | [fixture: pie/accessibility-lines/acc-title-inner-spaces-kept] [fixture: gitgraph/title-and-common-values/acc-title-inner-spaces-kept]                                                |
| [gitGraph](./gitgraph.ja.md#hidden-directives)                                                                                        | 次行に `commit` が続く `commit%%{}%% `                                                                                                   | 同じ次行が続く `commit%%{}%%`                                             | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 は末尾の空白のない行を拒否する                                                           | [fixture: gitgraph/hidden-directives/commit-closing-padding]                                                                                                                          |
| [gitGraph](./gitgraph.ja.md#authored-values)                                                                                          | `commit id:"Alpha Beta"` と並ぶ `commit id:"Alpha  Beta"`                                                                                | 連なりを空白 1 つ                                                         | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が 2 つを 1 つの commit に描く                                                   | [fixture: gitgraph/authored-values/ids-differing-by-a-run-kept]                                                                                                                       |
| [gitGraph](./compatibility.ja.md#ヘッダーの後のコロン)                                                                                | 隠れた YAML ブロックの行の前の `gitGraph:%%{init: {}}%%---`                                                                              | `gitGraph%%{init: {}}%%---`                                               | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0、11.17.2、12.0.0、12.3.0 が、コロンのない形を拒否する                                                             | [fixture: gitgraph/header/colon-directive-before-hidden-yaml-kept]                                                                                                                    |
| [gitGraph](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)                                                                | `accTitle: T`、空白 2 つ、`%%{init: {`、U+2028 か U+2029、`}}%%`                                                                         | ディレクティブの前を空白 1 つにした同じ形                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 は、空白 2 つのとき題を `T  }}%%`、空白 1 つのとき `T }}%%` と描く                                                | [test: the accTitle: of a gitGraph with a directive that holds a line break or a semicolon]                                                                                           |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | 値のない `accTitle:` または `accDescr:` と、後ろの行の文（`"A":1`）                                                                      | 規則で印字される文（`"A": 1`）                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 は、空行・コメント・ディレクティブの後の文を値として読む                                                          | [fixture: pie/accessibility-lines/a11y-next-join-kept]                                                                                                                                |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | `accTitle: Value %% note`。値の後の `%%` の前に空白 3 つ                                                                                 | `accTitle: Value %% note`、`%%` の前に空白 1 つ                           | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 は、`%%` とその後ろを title の一部として読む                                                                      | [fixture: pie/accessibility-lines/acc-title-percent-gap-kept]                                                                                                                         |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | `accTitle: Value %%{}%%`。値の後の、空白を除いて語の文字が続かない `%%{` の前に空白 3 つ                                                 | `accTitle: Value %%{}%%`、`%%{` の前に空白 1 つ                           | なし                                                  | 10.9.8 は、`%%{}%%` を title の一部として読む                                                                            | [fixture: pie/accessibility-lines/acc-title-empty-directive-gap-kept]                                                                                                                 |
| [pie](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)                                                                   | 下記の pie のケースのディレクティブとコメントの前の U+2028、またはその代わりに印字した LF                                                | ASCII の空白 1 つで、ディレクティブとコメントを `title` の行に載せる形    | なし                                                  | 10.9.8 は別の図を描く                                                                                                    | [test: pie title: a directive before a U+2028 and a directive with a touching comment]                                                                                                |
| [pie](./pie.ja.md#title)                                                                                                              | `title T`、改行しない空白、`%% c`（改行しない空白の代わりに、空白でもタブでもない別の空白文字でも同じ）                                  | `title T %% c`                                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 は、異なるテキストを描く                                                                                          | [test: a no-break space before a comment after the title of a pie chart]                                                                                                              |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | `accDescr: Value`、改行しない空白、`%% note`（空白でもタブでもない別の空白文字でも同じ）                                                 | `accDescr: Value %% note`                                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 は、異なるテキストを描く                                                                                          | [test: a no-break space before a comment after the accDescr line of a pie chart]                                                                                                      |
| [pie](./pie.ja.md#title)                                                                                                              | `title T`、改行しない空白、`%%{}%%`（改行しない空白の代わりに、空白でもタブでもない別の空白文字でも同じ）                                | `title T %%{}%%`                                                          | なし                                                  | 10.9.8 は、異なるテキストを描く                                                                                          | [test: a whitespace character that is no space or tab before an empty directive after the title of a pie chart]                                                                       |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | `accDescr: Value`、改行しない空白、`%%{}%%`（空白でもタブでもない別の空白文字でも同じ）                                                  | `accDescr: Value %%{}%%`                                                  | なし                                                  | 10.9.8 は、異なるテキストを描く                                                                                          | [test: a whitespace character that is no space or tab before an empty directive after the accDescr line of a pie chart]                                                               |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | `accTitle: Value %%{x}%% %%{}%%`。`%%{}%%` の前に mermaid.js が取り除くディレクティブがある形で、どちらのディレクティブの前にも空白 3 つ | `accTitle: Value %%{x}%% %%{}%%`、どちらのディレクティブの前にも空白 1 つ | なし                                                  | 10.9.8 は、異なる title を描く                                                                                           | [fixture: pie/accessibility-lines/acc-title-directive-then-empty-directive-gap-kept]                                                                                                  |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | `accTitle: Value %%{`。閉じていない `%%{` と、改行のないテキストの終わりの `%%{}%%` で、どちらも `%%{` の前に空白 3 つ                   | `accTitle: Value %%{`、`accTitle: Value %%{}%%`、`%%{` の前に空白 1 つ    | なし                                                  | 10.9.8 は、`%%{` を title の一部として読む                                                                               | [fixture: pie/accessibility-lines/acc-title-unclosed-empty-directive-gap-kept] [fixture: pie/accessibility-lines/acc-title-empty-directive-no-final-newline-gap-kept]                 |
| [pie、gitGraph](./pie.ja.md#accessibility-lines)                                                                                      | `accDescr {a} %% c`。ブロックの `}` の後のコメント                                                                                       | `accDescr: a %% c`                                                        | なし                                                  | 10.9.8 は、コロンの形の説明に `%% c` を含めて読む                                                                        | [fixture: pie/description-blocks/block-then-comment]                                                                                                                                  |
| [architecture、cynefin、gitGraph、packet、pie、radar、railroad、treemap、treeView、Wardley](./compatibility.ja.md#1-行の説明ブロック) | `accDescr {a%%literal}`                                                                                                                  | `accDescr: a%%literal`                                                    | なし                                                  | 11.7.0 から 12.3.0 が異なるテキストを描く                                                                                | [fixture: pie/description-blocks/block-text-with-percent-kept]                                                                                                                        |
| [pie](./pie.ja.md#description-blocks)                                                                                                 | 別行の `accDescr`、`%% c`、`{D}`                                                                                                         | `accDescr %% c` と次行の `{D}`                                            | なし                                                  | 10.9.8 から 12.3.0 がもう一方の形を拒否する                                                                              | [fixture: pie/description-blocks/opener-comment-break-kept]                                                                                                                           |
| [pie](./pie.ja.md#description-blocks)                                                                                                 | `accDescr {%% c` と次行の `}`                                                                                                            | `%% c` をブロックの 1 段内側の独立した行に                                | なし                                                  | 10.9.8 から 12.3.0 が文字と構造を違って描き、12.3.0 は Db.accDescr も変える                                              | [fixture: pie/description-blocks/opener-comment-only-kept]                                                                                                                            |
| [pie](./pie.ja.md#description-blocks)                                                                                                 | `accDescr {%% c` と次行の `D}`                                                                                                           | `%% c` と `D` を 1 段内側の別行、`}` を別行に                             | なし                                                  | 10.9.8 から 12.3.0 が説明の文字を違って描き、12.3.0 は Db.accDescr も変える                                              | [fixture: pie/description-blocks/opener-comment-with-text-kept]                                                                                                                       |
| [pie](./compatibility.ja.md#説明ブロックの字下げ)                                                                                     | `accDescr { %% c`、no-break space か U+3000、改行、続く行に `first` と `}`                                                               | no-break space や U+3000 がない同じ形                                     | なし                                                  | 10.9.8 が `{` の後の `%% c` を、その後の文字も含めて、説明のテキストとして読む                                           | [test: a no-break space and a U+3000 after the comment after the opening brace of a description block]                                                                                |
| [pie、gitGraph](./compatibility.ja.md#説明ブロックの行末の空白)                                                                       | `accDescr {`、`x` と no-break space か U+3000、改行、`y`、`}`                                                                            | 行末にその文字がない同じ形                                                | なし                                                  | 10.9.8 が説明のテキストを違って描く                                                                                      | [test: a no-break space and a U+3000 at the end of a line of a description block of a pie chart and of a gitGraph]                                                                    |
| [pie](./pie.ja.md#directives-and-semicolons)                                                                                          | `accDescr {style:#x;y}`                                                                                                                  | `accDescr {style: #x;y}`                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が説明の文字を違って描き、12.3.0 は Db.accDescr も変える                                              | [fixture: pie/directives-and-semicolons/block-style-colon-gap-kept]                                                                                                                   |
| [pie](./compatibility.ja.md#1-行の説明ブロック)                                                                                       | `accDescr {a%%{init: {}}%%b}` を `accDescr: a%%{init: {}}%%b` と印字する                                                                 | `accDescr: a %%{init: {}}%% b`                                            | なし                                                  | 10.9.8 から 12.3.0 が、ほかの形にアクセシブルな説明 `a b` を与える                                                       | [fixture: pie/accessibility-lines/block-with-directive-inside-the-text]                                                                                                               |
| [pie](./pie.ja.md#hidden-yaml)                                                                                                        | 行で文の後にある隠れた YAML ブロック、閉じの `---` の後の空白、次の行の文                                                                | 空白を除いた形                                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する。10.9.8 は両方を拒否する                                        | [fixture: pie/hidden-yaml/yaml-after-space-boundary]                                                                                                                                  |
| [pie](./pie.ja.md#hidden-directives)                                                                                                  | `title T%%{}%%`                                                                                                                          | `title T`                                                                 | なし                                                  | 10.9.8 は後置部分をタイトルの文字として読み、描く                                                                        | [fixture: pie/hidden-directives/empty-title-suffix-kept]                                                                                                                              |
| [pie](./pie.ja.md#hidden-directives)                                                                                                  | 行で文の後にある隠れたディレクティブ、その `}%%` の後の空白、次の行の文                                                                  | 空白を除いた形                                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する。10.9.8 は両方を同じに描く                                      | [fixture: pie/hidden-directives/hidden-after-space]                                                                                                                                   |
| [pie](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)                                                                     | `accTitle: T`、空白 2 つ、`%%{init: {`、U+2028 か U+2029、`}}%%`                                                                         | ディレクティブの前を空白 1 つにした同じ形                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 は、空白 2 つのとき題を `T  }}%%`、空白 1 つのとき `T }}%%` と描く                                                | [test: the accTitle: of a pie chart with a directive that holds a line break or a semicolon]                                                                                          |
| [quadrant](./quadrant.ja.md#複数行の文)                                                                                               | `style \n: [0.2, 0.7]; title x:#y;`                                                                                                      | ` style: [0.2, 0.7]; title x:#y;`                                         | [1, 2](./printed-form.ja.md#形を決めるもの)           | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が異なる title のテキストを描く                                                  | [fixture: quadrant/multi-line-statements/semicolon-joining-changes-kept]                                                                                                              |
| [quadrant](./quadrant.ja.md#複数行の文)                                                                                               | `classDef A\u2028%% c\nBar color: #ff0000`                                                                                               | ` classDef A\u2028%% c\n Bar color: #ff0000`                              | なし                                                  | 11.17.2、12.0.0、12.3.0 が規則の形を拒否する                                                                             | [test: a comment line after U+2028 inside the name of a class]                                                                                                                        |
| [quadrant](./quadrant.ja.md#空白文字)                                                                                                 | `quadrant-1 a\u00a0b`                                                                                                                    | ` quadrant-1 a b`                                                         | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が異なるテキストを描く                                                           | [test: U+00A0 between the words of a text]                                                                                                                                            |
| [quadrant](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)                                                                | `accTitle: T`、空白 2 つ、`%%{init: {`、U+2028 か U+2029、`}}%%`                                                                         | ディレクティブの前を空白 1 つにした同じ形                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 は、空白 2 つのとき題を `T  }}%%`、空白 1 つのとき `T }}%%` と描く               | [test: the accTitle: of a quadrant chart with a directive that holds a line break or a semicolon]                                                                                     |
| [railroad](./railroad.ja.md#セミコロン)                                                                                               | ABNF の `style=(":"` と `)%%{!#}%% ;` の間の改行                                                                                         | `style=(":")%%{!#}%% ;`                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.16.1 から 12.3.0 が右の形を拒否する                                                                                   | [fixture: railroad/semicolons/abnf-style-group-newline]                                                                                                                               |
| [railroad](./railroad.ja.md#セミコロン)                                                                                               | PEG の `r<-("sty%%{wrap}%%le:"` と `)%%{!#}%% ;` の間の改行                                                                              | `r<-("sty%%{wrap}%%le:")%%{!#}%% ;`                                       | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.16.1 から 12.3.0 が右の形を拒否する                                                                                   | [fixture: railroad/semicolons/peg-directive-split-style]                                                                                                                              |
| [railroad](./railroad.ja.md#コメント)                                                                                                 | ABNF の `r="comment"; note` と、次の行の `;`                                                                                             | `r="comment"; note ;`                                                     | なし                                                  | 11.16.1 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: railroad/comments/abnf-before-terminator]                                                                                                                                   |
| [railroad](./railroad.ja.md#タイトル)                                                                                                 | `title`、改行、`r=terminal("x");`                                                                                                        | `title r=terminal("x");`                                                  | なし                                                  | 11.16.1 から 12.3.0 が別の図を描き、12.3.0 は Db も変える                                                                | [fixture: railroad/title/ir-rule-on-next-line]                                                                                                                                        |
| [railroad](./railroad.ja.md#accessibility-の行)                                                                                       | `accTitle:`、改行、`r=terminal("x");`（`accDescr:` も同じ）                                                                              | `accTitle: r=terminal("x");`                                              | なし                                                  | 11.16.1 から 12.3.0 が別の図を描き、12.3.0 は Db も変える                                                                | [fixture: railroad/accessibility-lines/ir-acc-title-before-rule]                                                                                                                      |
| [railroad](./railroad.ja.md#長い行)                                                                                                   | 最後の引数の後にコンマのない、複数行の呼出し                                                                                             | コンマのある同じ呼出し                                                    | なし                                                  | 11.16.1、11.17.2、12.0.0、12.3.0 がコンマのある形を拒否する                                                              | [fixture: railroad/calls/ir-singletons] [corpus fixture: railroad/ir-choice-trailing-comma]                                                                                           |
| [radar](./radar.ja.md#header)                                                                                                         | `radar-beta%%{wrap}%%:axis North`                                                                                                        | `radar-beta%%{wrap}%%axis North`                                          | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0、11.17.2、12.0.0、12.3.0 は `:` のない形を拒否します                                                              | [fixture: radar/header/header-global-colon]                                                                                                                                           |
| [radar](./radar.ja.md#header)                                                                                                         | `radar-beta:%%{x y`、改行、`axis North`                                                                                                  | `radar-beta%%{x y`、改行、`axis North`                                    | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0、11.17.2、12.0.0、12.3.0 が `:` のない形を拒否する                                                                | [fixture: radar/header/colon-unclosed-directive-kept]                                                                                                                                 |
| [radar](./radar.ja.md#header)                                                                                                         | 隠れた YAML ブロックの前の `radar-beta:`（コロンがブロックの `---` に接する）                                                            | ブロックの前の `radar-beta---`                                            | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0、11.17.2、12.0.0、12.3.0 は `:` のない形を拒否します                                                              | [fixture: radar/header/colon-yaml-kept]                                                                                                                                               |
| [radar](./radar.ja.md#multi-line-statements)                                                                                          | `curve c["style:#a"]` の項目の改行と `} title tail;`                                                                                     | `curve c["style:#a"]{1} title tail;`                                      | [1, 2](./printed-form.ja.md#形を決めるもの)           | 11.7.0、11.17.2、12.0.0、12.3.0 は題を違って描き、12.3.0 は Db の `.title` も変えます                                    | [fixture: radar/multi-line-statements/semicolon-terminal-line]                                                                                                                        |
| [radar](./radar.ja.md#hidden-forms)                                                                                                   | 本文の YAML の `not: [yaml` と閉じの `---` が第 1 列にある形                                                                             | 内部と閉じの `---` を空白 2 つ字下げ                                      | なし                                                  | 11.7.0、11.17.2、12.0.0、12.3.0 は字下げした形を拒否します                                                               | [fixture: radar/hidden-forms/yaml-body-opaque]                                                                                                                                        |
| [radar](./radar.ja.md#named-entries)                                                                                                  | `curve c{accTitle 1, accDescr 2}`                                                                                                        | `curve c{accTitle: 1, accDescr 2}`                                        | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0 から 12.3.0 がもう一方の形を拒否する                                                                              | [fixture: radar/named-entries/accessibility-identifiers]                                                                                                                              |
| [radar](./radar.ja.md#hidden-boundaries)                                                                                              | `accTitle: T%%{!s}%%` の後の空白、改行、次の文                                                                                           | 同じ行で空白なし                                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2 と 12.3.0 が空白のない形を拒否する                                                                               | [fixture: radar/hidden-boundaries/hidden-acctitle-space]                                                                                                                              |
| [timeline](./timeline.ja.md#ヘッダーと方向)                                                                                           | `timeline td`、`timeline TD title T`                                                                                                     | `timeline TD`、テキストは単独の行                                         | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が、後の語を期間として読む                                                                              | [fixture: timeline/header-and-direction/direction-case-kept]                                                                                                                          |
| [timeline](./timeline.ja.md#ヘッダーと方向)                                                                                           | `timeline TD accDescr {alpha} Phase : done` と `accDescr {%%{init: {}}%%alpha}`、ヘッダーの行で始まる説明ブロック                        | `accDescr: alpha`、`Phase : done` は単独の行                              | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が、その行を period のテキストとして読む                                                                | [fixture: timeline/header-and-direction/description-block-then-period-on-the-header-line-kept]                                                                                        |
| [timeline](./timeline.ja.md#ヘッダーと方向)                                                                                           | `timeline TD accDescr{x}`、ヘッダーの行で `{` に接する説明ブロック                                                                       | `timeline TD accDescr {x}`                                                | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が、別の図を描く                                                                                        | [fixture: timeline/header-and-direction/description-block-touching-on-the-header-line-kept]                                                                                           |
| [timeline](./timeline.ja.md#ヘッダーと方向)                                                                                           | ヘッダーの行にある、空白とタブでない空白文字（U+00A0、U+2003 など）                                                                      | 空白 1 つ                                                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が、その文字のまま描く                                                                                  | [test: U+00A0 between the direction and a text on the header line]                                                                                                                    |
| [timeline](./timeline.ja.md#ヘッダーと方向)                                                                                           | `timeline TD accDescr {alpha}; %% c` と次の行の `Phase : done`、ヘッダーの行の説明ブロックと `;` とコメント                              | `timeline TD`、`accDescr: alpha %% c`、`Phase : done` を各行に            | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0、11.17.2、12.0.0、12.3.0 が別の図を描く                                                                           | [fixture: timeline/header-and-direction/description-block-then-semicolon-on-the-header-line-kept]                                                                                     |
| [timeline](./timeline.ja.md#ヘッダーと方向)                                                                                           | `timeline TD accDescr {alpha} %% c` と次の行の `Phase : done`、ヘッダーの行の説明ブロックとコメント                                      | `timeline TD`、`accDescr: alpha %% c`、`Phase : done` を各行に            | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が別の図を描く                                                                                          | [fixture: timeline/header-and-direction/description-block-then-comment-on-the-header-line-formatted]                                                                                  |
| [timeline](./timeline.ja.md#title-と-section)                                                                                         | `title`、空白 2 つか、改行と字下げ、`# c`                                                                                                | `title # c`                                                               | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、空白だけの title とコメントとして読む                                                                         | [fixture: timeline/titles-and-sections/title-hash-on-next-line-kept]                                                                                                                  |
| [timeline](./timeline.ja.md#title-と-section)                                                                                         | `title` の後に空白 2 つ、タブ、空白 1 つ                                                                                                 | `title` の後に何もない形                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 が他方の形を違って描く                                                                                | [fixture: timeline/titles-and-sections/title-blank-kept]                                                                                                                              |
| [timeline](./timeline.ja.md#コメント)                                                                                                 | `accDescr {a} %% c`                                                                                                                      | `accDescr: a %% c`                                                        | なし                                                  | 12.3.0 が Db の `accDescr` を `a` でなく `a %% c` と読む                                                                 | [fixture: timeline/comments/block-then-percent-comment-kept]                                                                                                                          |
| [timeline](./timeline.ja.md#title-と-section)                                                                                         | 改行しない空白か U+3000 を先頭か末尾に持つ title                                                                                         | それらのない title                                                        | なし                                                  | 10.9.8 から 12.3.0 が別のテキストを描き、12.3.0 は Db の title の末尾を変える                                            | [test: a no-break space and U+3000 at both ends of the title of a timeline diagram]                                                                                                   |
| [timeline](./compatibility.ja.md#空白で決まる-timeline-の行)                                                                          | `a :`、コメント行、`  f`                                                                                                                 | コメント行と `f` を 1 段深くした形                                        | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 12.3.0 が、ほかの形からイベントのテキスト `    f` を読む                                                                 | [fixture: timeline/multi-line-statements/comment-line-inside-kept]                                                                                                                    |
| [timeline](./timeline.ja.md#複数行の文)                                                                                               | `mystyle :`、改行、`x:#y;#z`                                                                                                             | `mystyle : x:#y;#z`                                                       | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 が異なる event のテキストを描く                                                          | [fixture: timeline/multi-line-statements/line-rule-first-hash-after-colon-kept]                                                                                                       |
| [gantt](./gantt.ja.md#リスト)                                                                                                         | `includes`、空白 2 個、`%%{init: {}}%%`                                                                                                  | `includes`、空白 1 個、ディレクティブ                                     | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 から 12.3.0 がもう一方の形を拒否する                                                                              | [fixture: gantt/lists/whitespace-only-then-directive]                                                                                                                                 |
| [gantt](./gantt.ja.md#タイトルとセクション)                                                                                           | 改行しない空白か U+3000 を先頭か末尾に持つ title                                                                                         | それらのない title                                                        | なし                                                  | 10.9.8 から 12.3.0 が別のテキストを描き、12.3.0 は Db の title の末尾を変える                                            | [test: a no-break space and U+3000 at both ends of the title of a gantt diagram]                                                                                                      |
| [gantt](./gantt.ja.md#設定)                                                                                                           | 末尾に改行しない空白を持つ `axisFormat`                                                                                                  | それのない書式                                                            | なし                                                  | 10.9.8 から 12.3.0 が別のテキストを描き、12.3.0 は Db の書式の末尾を変える                                               | [test: a no-break space at the end of the axis format of a gantt diagram]                                                                                                             |
| [gantt](./gantt.ja.md#アクセシビリティの文)                                                                                           | `}` の後ろに単独の `%` がある 1 行のブロック `accDescr {d}%c`                                                                            | `accDescr: d%c`                                                           | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 は SVG に別の説明のテキストを書き、12.3.0 は Db も変える                         | [fixture: gantt/accessibility-statements/block-then-percent-kept]                                                                                                                     |
| [gantt](./gantt.ja.md#設定)                                                                                                           | `dateFormat` と空白とタブだけ                                                                                                            | 後ろに何もない `dateFormat`                                               | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                             | [fixture: gantt/settings/format-blank-kept]                                                                                                                                           |
| [gantt](./gantt.ja.md#タイトルとセクション)                                                                                           | `title` と空白とタブだけ                                                                                                                 | 後ろに何もない `title`                                                    | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がほかの形を拒否する                                                             | [fixture: gantt/titles-and-sections/title-blank-kept]                                                                                                                                 |
| [gantt](./gantt.ja.md#複数行の文)                                                                                                     | `click style`、改行、`href "x:#y;#z"` と、task `style`                                                                                   | 1 行にした文                                                              | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、task を別のアドレスにリンクする                                              | [fixture: gantt/multi-line-statements/semicolon-joining-changes-link-kept]                                                                                                            |
| [gantt](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)                                                                   | `accTitle: T`、空白 2 つ、`%%{init: {`、U+2028 か U+2029、`}}%%`                                                                         | ディレクティブの前を空白 1 つにした同じ形                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 は、空白 2 つのとき題を `T  }}%%`、空白 1 つのとき `T }}%%` と描く               | [test: the accTitle: of a Gantt chart with a directive that holds a line break or a semicolon]                                                                                        |
| [ER](./er.ja.md#トークンの間の空白)                                                                                                   | `class-A a`                                                                                                                              | `class -A a`                                                              | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が、空白を入れた形を拒否する                                                                                      | [fixture: er/whitespace-between-tokens/keyword-then-dash-touching-kept]                                                                                                               |
| [ER](./er.ja.md#アクセシビリティの文)                                                                                                 | subgraph の中の `accDescr` ブロックの行の列（`a` と、2 つ深い `b`）                                                                      | 行をそろえた形                                                            | なし                                                  | 12.3.0 が、行を列ごと subgraph のノードとして読む                                                                        | [corpus fixture: er/db-subgraph-nodes-acc-descr-block-lines]                                                                                                                          |
| [ER](./er.ja.md#トークンの間の空白)                                                                                                   | `subgraph-x`、`end-x`                                                                                                                    | `subgraph -x`、`end` と単独の行の `-x`                                    | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 が空白を入れた形を拒否し、11.7.0 が違って描く                                                                     | [fixture: er/whitespace-between-tokens/subgraph-then-dash-touching-kept]                                                                                                              |
| [ER](./er.ja.md#方向)                                                                                                                 | `DIRECTION lr`                                                                                                                           | `direction LR`                                                            | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 が、その行をエンティティとして読む                                                                                | [fixture: er/direction/case-kept]                                                                                                                                                     |
| [ER](./er.ja.md#subgraph)                                                                                                             | `SUBGRAPH S` と `END`                                                                                                                    | `subgraph S` と `end`                                                     | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が、エンティティとして読む                                                                              | [fixture: er/subgraphs/end-case-kept]                                                                                                                                                 |
| [ER](./er.ja.md#実体)                                                                                                                 | 引用符つきの `"Zoë"`                                                                                                                     | `Zoë`                                                                     | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 が、ASCII 以外の字母を含む引用符なしの名前を拒否する                                                              | [fixture: er/entities/names-that-need-quotes]                                                                                                                                         |
| [ER](./er.ja.md#実体)                                                                                                                 | 引用符つきの `"a.b"`                                                                                                                     | `a.b`                                                                     | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 と 11.7.0 が、引用符なしの名前の `.` を拒否する                                                                   | [fixture: er/entities/name-with-dot-kept]                                                                                                                                             |
| [ER](./er.ja.md#1-行に-1-文)                                                                                                          | `12a`、2 桁以上の数と、名前が続く文字                                                                                                    | `12` と `a` を別の行に                                                    | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.7.0 が 2 行を違って描く。10.9.8 はテキストを拒否する                                                                  | [fixture: er/statements-one-per-line/number-name-then-name-kept]                                                                                                                      |
| [ER](./er.ja.md#1-行に-1-文)                                                                                                          | `endé`、`end` と空白とタブ以外の空白文字（U+2028、U+2029、U+00A0 など）と文、`subgraphé`、`subgraph` と同じ種類の文字と名前              | `end` と `é` を別の行に。区切りは空白にして印字                           | [1, 2](./printed-form.ja.md#形を決めるもの)           | 11.7.0 が違って描く。10.9.8 は `endé` と `subgraphé` を拒否する                                                          | [fixture: er/statements-one-per-line/end-then-name-outside-ascii-kept]                                                                                                                |
| [ER](./compatibility.ja.md#置かれた場所や空白で読みが決まる-er-の行)                                                                  | コメントやディレクティブの前、または空行を挟んだ次のエンティティの前にある `end` と U+2028                                               | 区切りを除き、通常の字下げにした形                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0 が両方の形を違って描く                                                                                            | [test: er/statements-one-per-line/R74-er-LS-g-comment] [test: er/statements-one-per-line/R74-er-LS-g-directive] [test: er/statements-one-per-line/R44-er-after-separator-LS-e]        |
| [ER](./er.ja.md#1-行に-1-文)                                                                                                          | `class` と名前 2 つ、または方向の行の前にある空白とタブ以外の空白文字（U+2028、U+2029、U+00A0 など）と、同じ行に後ろの文がある行         | 各文を別の行に                                                            | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.7.0 が `class` の行を拒否し、`direction` の行を違って描く                                                             | [test: a line of two ER statements that starts with U+2028] [test: U+00A0 in place of the separator: a line of two ER statements that starts with U+2028]                             |
| [ER](./er.ja.md#1-行に-1-文)                                                                                                          | 同じ行の別の属性の後にある、`~` が 2 つの属性（`int a List~int~ b`）                                                                     | 属性を 1 行ずつに                                                         | なし                                                  | 10.9.8 は、最初の属性の型を 2 つ目の `~` までとして読む                                                                  | [fixture: er/attribute-spacing/attributes-with-tilde-on-one-line-kept]                                                                                                                |
| [ER](./er.ja.md#1-行に-1-文)                                                                                                          | `end` と U+2028 の後の行にある、引用符つきの `"B"`                                                                                       | `B`                                                                       | [3](./printed-form.ja.md#3-綴り)                      | 11.7.0 が、引用符のない名前を違って描く                                                                                  | [test: a name in quotes after the end of an ER subgraph and a U+2028]                                                                                                                 |
| [ER](./er.ja.md#実体)                                                                                                                 | 関係の左の名前（`"-a" \|\|--o{ B : x`）として書いた、引用符つきの `"-a"` と `"12"`                                                       | `-a` と `12`                                                              | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8 が、`-` で始まる名前と数の名前を引用符なしで書いた形を拒否する                                                    | [fixture: er/entities/name-dash-start-in-quotes-kept] [fixture: er/entities/name-number-in-quotes-kept]                                                                               |
| [ER](./er.ja.md#1-行に-1-文)                                                                                                          | `"Alpha"`、空白とタブ以外の空白文字（U+2028、U+2029、U+00A0 など）、その後の `{ int x }`、別名、CSS のクラス、関係                       | `Alpha` と、その文字で始まる文を別の行に                                  | [2, 3](./printed-form.ja.md#形を決めるもの)           | 10.9.8 と 11.7.0 が、その文字を空白として読み、その文字で始まって残りが続く行を拒否する                                  | [test: U+2028 and an attribute block after a name in quotes] [test: U+00A0 in place of the separator: U+2028 and an attribute block after a name in quotes]                           |
| [ER](./er.ja.md#行区切り文字)                                                                                                         | 実体の `A`、U+2028、`%% c`、改行、` {`                                                                                                   | U+2028 を改行にした同じ行                                                 | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する                                                         | [test: a comment line after U+2028 in an ER entity header]                                                                                                                            |
| [ER](./er.ja.md#行区切り文字)                                                                                                         | `subgraph S`、U+2028、`%% c`、改行、` [T]`                                                                                               | U+2028 を改行にした同じ行                                                 | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否する                                                         | [test: a comment line after U+2028 in an ER subgraph header]                                                                                                                          |
| [ER](./er.ja.md#行区切り文字)                                                                                                         | `classDef`、U+2028、`%% c`、改行、` c fill:red`                                                                                          | U+2028 を改行にした同じ行                                                 | なし                                                  | 11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否し、10.9.8 は両方を拒否する                                          | [test: a comment line after U+2028 in an ER class definition]                                                                                                                         |
| [ER](./er.ja.md#複数行の文)                                                                                                           | `classDef c`、空白、コメント行の前の改行                                                                                                 | 空白のない `classDef c` と改行                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否し、10.9.8 は両方を拒否する                                          | [fixture: er/multi-line-statements/classdef-tail-before-comment-line-kept]                                                                                                            |
| [ER](./er.ja.md#複数行の文)                                                                                                           | `style`、空白、コメント行の前の改行                                                                                                      | 空白のない `style` と改行                                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 がもう一方の形を拒否し、10.9.8 は両方を拒否する                                          | [fixture: er/multi-line-statements/style-comment-continuation]                                                                                                                        |
| [ER](./er.ja.md#スタイルとクラス)                                                                                                     | `classDef a fill:red `、改行、`A`                                                                                                        | 行を分けた `classDef a fill: red` と `A`                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.7.0、11.17.2、12.0.0、12.3.0 が、残す形では描かない実体 `A` を描く（10.9.8 は両方を拒否）                             | [fixture: er/styles-and-classes/trailing-whitespace-takes-next-line]                                                                                                                  |
| [eventmodeling](./eventmodeling.ja.md#accessibility-lines)                                                                            | `accTitle`、空白、タブ、`: A`、タブ、空白、`B`、空白 2 つ                                                                                | `accTitle: A`、タブ、空白、`B`、空白 2 つ                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.15.0 から 12.3.0 が文字を違って描き、12.3.0 が Db の `accTitle` を変える                                              | [fixture: eventmodeling/accessibility-lines/accessibility-lines-exact]                                                                                                                |
| [eventmodeling](./eventmodeling.ja.md#description-blocks)                                                                             | `accDescr {`、空白、タブ、LF、` }`                                                                                                       | `accDescr {}`                                                             | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.15.0 から 12.3.0 が文字を違って描き、12.3.0 が Db の `accDescr` を変える                                              | [fixture: eventmodeling/description-blocks/description-whitespace-literal-retained]                                                                                                   |
| [treemap](./treemap.ja.md#title)                                                                                                      | 行頭の `title T`                                                                                                                         | 1 段深い ` title T`                                                       | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.8.1 が、字下げされた title、`accTitle`、`accDescr` を拒否する                                                         | [fixture: treemap/title/line-start-kept]                                                                                                                                              |
| [treemap](./treemap.ja.md#title)                                                                                                      | `title`、空白 2 つ、U+2028 か U+2029、`%% c` と、次の行の行                                                                              | `title %% c`                                                              | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.8.1、11.17.2、12.0.0、12.3.0 が、その行を title のテキストとして読み、もう一方の形では leaf として読む                | [test: treemap/title/bare-title-comment-after-line-separator-kept] [test: treemap/title/bare-title-comment-after-paragraph-separator-kept]                                            |
| [treemap](./treemap.ja.md#semicolons)                                                                                                 | `classDef zz fill:red`, U+00A0, `;`                                                                                                      | `classDef zz fill:red;`                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.8.1、11.17.2、12.0.0、12.3.0 が異なる文字を描く                                                                       | [test: treemap/semicolons/class-terminator-unicode-space-before-kept]                                                                                                                 |
| [treemap](./treemap.ja.md#directives)                                                                                                 | `"A" %%{x: w`、次行に ` "B": 1`                                                                                                          | `"A"` を空白 2 つで字下げ                                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.8.1, 11.17.2, 12.0.0, 12.3.0 が構造と形状を違って描く。12.3.0 は Db の nodes も変える                                 | [fixture: treemap/directives/unclosed-directive-child-kept]                                                                                                                           |
| [treemap](./treemap.ja.md#comments)                                                                                                   | `"Top"%%! native`、次行に `    "Tip": 2`                                                                                                 | `"Top" %%! native`                                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.8.1、11.17.2、12.0.0、12.3.0 が空白のある形を拒否する                                                                 | [fixture: treemap/comments/carried-space]                                                                                                                                             |
| [treemap](./treemap.ja.md#comments)                                                                                                   | `treemap%% heading note`                                                                                                                 | `treemap %% heading note`                                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.8.1、11.17.2、12.0.0、12.3.0 が空白のある形を拒否する                                                                 | [fixture: treemap/comments/header-inline]                                                                                                                                             |
| [treemap](./treemap.ja.md#comments)                                                                                                   | テキストの末尾の `"Tail": 2%% note`                                                                                                      | `"Tail": 2 %% note`                                                       | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.8.1、11.17.2、12.0.0、12.3.0 が空白のある形を拒否する                                                                 | [fixture: treemap/comments/tail]                                                                                                                                                      |
| [treemap](./treemap.ja.md#frontmatter-yaml)                                                                                           | `title: "<a b=\"c\">"`                                                                                                                   | `title: '<a b="c">'`                                                      | [YAML](#フロントマター)                               | 11.8.1, 11.17.2, 12.0.0, 12.3.0 が単一引用符の形を拒否する                                                               | [fixture: treemap/frontmatter-yaml/html-guard]                                                                                                                                        |
| [treemap](./treemap.ja.md#semicolons)                                                                                                 | `classDef cc fill: red`、空白、U+2028、コメント行、次の行の ` ;`                                                                         | U+2028 と `;` を除き、コメント行を自分の行に置いた形                      | なし                                                  | 11.8.1、11.17.2、12.0.0、12.3.0 は、もう一方の形でだけ CSS が読むクラスの規則を SVG に書く                               | [test: treemap/semicolons/class-terminator-after-separator-and-comment-kept]                                                                                                          |
| [すべての図種](./compatibility.ja.md#フロントマター)                                                                                  | `tabWidth: 0` で本文が 1 つ分の空白だけ入るブロックスカラー                                                                              | 本文を幅 0 の字下げにした形                                               | [YAML](#フロントマター)                               | 10.9.8 から 12.3.0 が幅 0 の形を拒否する                                                                                 | [fixture: ishikawa/frontmatter-yaml/zero-width-block-scalar-title]                                                                                                                    |
| [すべての図種](./compatibility.ja.md#フロントマター)                                                                                  | `tabWidth: 0` で入れ子の `config` の値が 1 つ分の空白だけ入る形                                                                          | 入れ子の値を幅 0 の字下げにした形                                         | [YAML](#フロントマター)                               | 10.9.8 から 12.3.0 が幅 0 の形を違って描く                                                                               | [fixture: ishikawa/frontmatter-yaml/zero-width-nested-config]                                                                                                                         |
| [すべての図種](./compatibility.ja.md#フロントマター)                                                                                  | フロントマターの `%YAML 1.2` の後の `--- !!map`                                                                                          | `---` と `!!map` を別の行に                                               | [YAML](#フロントマター)                               | 10.9.8 から 12.3.0 が分割した形を拒否する                                                                                | [fixture: flowchart/frontmatter-yaml/delimiter-line-kept]                                                                                                                             |
| [ishikawa](./ishikawa.ja.md#indentation)                                                                                              | `ishikawa`、`R`、`  A`、` B`、`  C` を書かれたまま                                                                                       | すべてのノードを深さの位置に置く形                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.13.0 が、深さで印字したテキストを書かれたテキストと違って描く                                                         | [fixture: ishikawa/indentation/indent-relative-zero]                                                                                                                                  |
| [ishikawa](./ishikawa.ja.md#indentation)                                                                                              | `ishikawa`、`R`、`    A`、` B`、`  C`、`      D`、` E` を書かれたまま                                                                    | すべてのノードを深さの位置に置く形                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.13.0 が、深さで印字したテキストを書かれたテキストと違って描く                                                         | [fixture: ishikawa/indentation/indent-clamped]                                                                                                                                        |
| [ishikawa](./ishikawa.ja.md#indentation)                                                                                              | `ishikawa`、`         R`、` A`、`  B`、` A` を書かれたまま                                                                               | すべてのノードを深さの位置に置く形                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.13.0 が、深さで印字したテキストを書かれたテキストと違って描く                                                         | [fixture: ishikawa/root-indentation/root-deeper]                                                                                                                                      |
| [ishikawa](./ishikawa.ja.md#indentation)                                                                                              | `ishikawa`、タブと `R`、タブと `A`、タブ 2 つと `B` を書かれたまま                                                                       | すべてのノードを深さの位置に置く形                                        | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.13.0 が、深さで印字したテキストを書かれたテキストと違って描く                                                         | [fixture: ishikawa/indentation/indent-tabs-irregular-kept]                                                                                                                            |
| [user journey](./journey.ja.md#タイトルとセクション)                                                                                  | `title`、半角空白 2 つ、タブ、半角空白 1 つ                                                                                              | `title` だけ（後ろに何もない形）                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、`title` だけの形を拒否する                                                   | [fixture: journey/titles-and-sections/title-blank-kept]                                                                                                                               |
| [user journey](./journey.ja.md#タイトルとセクション)                                                                                  | 改行しない空白か U+3000 を先頭か末尾に持つ title                                                                                         | それらのない title                                                        | なし                                                  | 10.9.8 から 12.3.0 が別のテキストを描き、12.3.0 は Db の title の末尾を変える                                            | [test: a no-break space and U+3000 at both ends of the title of a user journey diagram]                                                                                               |
| [user journey](./journey.ja.md#コメント)                                                                                              | `#` のコメントが後ろにある 1 行の `accDescr` ブロック（`accDescr { a } # c`）                                                            | コロンの形（`accDescr: a # c`）                                           | [3](./printed-form.ja.md#3-綴り)                      | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、コロンの後の `#` とそのコメントを説明の一部として読み、12.3.0 は Db も変える | [fixture: comments/one-line-description-block-then-hash-comment-kept]                                                                                                                 |
| [user journey](./journey.ja.md#タスクのデータ)                                                                                        | task の人の中で `First Last` と並ぶ `First  Last`                                                                                        | 連なりを空白 1 つ                                                         | なし                                                  | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が人を 1 人少なく描く。12.3.0 は Db の tasks も変える                            | [fixture: journey/task-data/people-differing-by-a-run-kept]                                                                                                                           |
| [user journey](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)                                                            | `accTitle: T`、空白 2 つ、`%%{init: {`、U+2028 か U+2029、`}}%%`                                                                         | ディレクティブの前を空白 1 つにした同じ形                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 は、空白 2 つのとき題を `T  }}%%`、空白 1 つのとき `T }}%%` と描く               | [test: the accTitle: of a user journey with a directive that holds a line break or a semicolon]                                                                                       |
| [Wardley](./wardley.ja.md#link)                                                                                                       | `Alpha-->Beta` を `Alpha--> Beta` と印字                                                                                                 | `Alpha- -> Beta`                                                          | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.14.0 が、名前の `-` を拒否する                                                                                        | [fixture: wardley/links/link-long-glued]                                                                                                                                              |
| [Wardley](./wardley.ja.md#名前と引用)                                                                                                 | 引用符つきの `"real-time"`                                                                                                               | `real-time`                                                               | [3](./printed-form.ja.md#3-綴り)                      | 11.14.0 が、引用符なしの `-` を含む名前を拒否する                                                                        | [fixture: wardley/names-and-quotes/names-that-need-quotes]                                                                                                                            |
| [Wardley](./wardley.ja.md#セミコロンのラベル)                                                                                         | `Alpha->Beta ;` の後に空白とタブ                                                                                                         | `Alpha->Beta ;`                                                           | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.14.0、11.17.2、12.0.0、12.3.0 が拒否する                                                                              | [fixture: wardley/semicolon-labels/label-whitespace]                                                                                                                                  |
| [Wardley](./wardley.ja.md#行末の空白)                                                                                                 | EOF の `Alpha -> Beta;` の後に空白 3 つ                                                                                                  | EOF の `Alpha -> Beta;`                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.14.0、11.17.2、12.0.0、12.3.0 が拒否する                                                                              | [fixture: wardley/trailing-whitespace/trailing-blank-label-keep]                                                                                                                      |
| [Wardley](./wardley.ja.md#flow)                                                                                                       | `Alpha+' F G\n\q '>Beta`                                                                                                                 | `Alpha+ ' F G\n\q ' >Beta`                                                | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.14.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: wardley/flows/flow-padding-escapes]                                                                                                                                         |
| [Wardley](./compatibility.ja.md#-で囲む文字列)                                                                                        | `+'moving'>`                                                                                                                             | `+"moving">`                                                              | [3](./printed-form.ja.md#3-綴り)                      | 11.14.0、11.17.2、12.0.0、12.3.0 が二重引用符の形を拒否する                                                              | [fixture: wardley/flows/flow-forward]                                                                                                                                                 |
| [Wardley](./wardley.ja.md#名前と引用)                                                                                                 | `component Alpha  beta` と `component Alpha beta`                                                                                        | 1 つ目の名前の連なりを空白 1 つにした形                                   | なし                                                  | 11.14.0、11.17.2、12.0.0、12.3.0 が component を 2 つでなく 1 つ描く                                                     | [fixture: wardley/names-and-quotes/names-differing-by-a-run]                                                                                                                          |
| [Wardley](./wardley.ja.md#行末の空白)                                                                                                 | 引用符で囲んだノートの行末の空白とタブ                                                                                                   | それらのない行                                                            | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.3.0 がノートのテキストにそれらを持つ                                                                                  | [fixture: wardley/trailing-whitespace/trailing-string]                                                                                                                                |
| [Wardley](./compatibility.ja.md#テキストの引用符)                                                                                     | `component "title" [0.3, 0.6]`                                                                                                           | `component title [0.3, 0.6]`                                              | [3](./printed-form.ja.md#3-綴り)                      | 11.14.0、11.17.2、12.0.0、12.3.0 が、引用符のない形を拒否する                                                            | [fixture: wardley/name-boundaries/quoted-title]                                                                                                                                       |
| [Wardley](./wardley.ja.md#hidden-の境界)                                                                                              | `component Space[0.3,0.6]%%{!end}%%` 後の空白、LF、次の component                                                                        | 同じ 2 行で末尾空白なし                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.14.0、11.17.2、12.0.0、12.3.0 が空白のない形を拒否する                                                                | [fixture: wardley/hidden-boundaries/hidden-closing-space]                                                                                                                             |
| [treeView](./treeview.ja.md#names)                                                                                                    | 引用符つきの `"name"`                                                                                                                    | `name`                                                                    | [3](./printed-form.ja.md#3-綴り)                      | 11.14.0 が、引用符で囲んだ名前だけを読む                                                                                 | [fixture: treeview/names/quoted-name-kept]                                                                                                                                            |
| [treeView](./treeview.ja.md#names)                                                                                                    | `A B`、`A` と `B` の間に空白 3 つ                                                                                                        | `A B`、間に空白 1 つ                                                      | なし                                                  | 11.17.2、12.0.0、12.3.0 で style と viewBox が異なり、12.3.0 で Db の `nodes[0].name` も異なる                           | [fixture: treeview/names/name-bare-internal]                                                                                                                                          |
| [treeView](./treeview.ja.md#title)                                                                                                    | `title T`、U+2028、U+0085、同じ行の `%%{x}%%%% c`                                                                                        | `title T` と、U+0085 で始まる行                                           | なし                                                  | 11.14.0 がもう一方の形を拒否し、11.17.2、12.0.0、12.3.0 が別の図を描き、12.3.0 は Db にノードを足す                      | [test: treeview: a U+2028 or U+2029 and a U+0085 around the last directive of a title, with the text ending]                                                                          |
| [treeView](./treeview.ja.md#comments)                                                                                                 | 字下げで書いた木の 2 つのノードの間で、行に一つだけあり、次の行がコメント行でない、1 桁目の独立したディレクティブ                        | ディレクティブを 1 段深くした形                                           | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.14.0、11.17.2、12.0.0、12.3.0 はもう一方の形で次のノードを子として読むか、title の後で拒否する                        | [fixture: treeview/comments/standalone-directive-column-one]                                                                                                                          |
| [Venn](./venn.ja.md#色)                                                                                                               | `style A color:` の `rgba( 1 ,2 ,3 ,.5 )` の余白                                                                                         | `style A color:` の `rgba(1, 2, 3, .5)`                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.3.0 では Db の `color` の値が異なる                                                                                   | [fixture: venn/colors/function-padding-kept]                                                                                                                                          |
| [Venn](./venn.ja.md#title)                                                                                                            | `title` の後に空白 2 個、タブ、空白 1 個                                                                                                 | `title` の後に何もない形                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.13.0、11.17.2、12.0.0、12.3.0 が `title` だけの行を拒否する                                                           | [fixture: venn/title/title-blank-kept]                                                                                                                                                |
| [Venn](./venn.ja.md#title)                                                                                                            | 改行しない空白か U+3000 を先頭か末尾に持つ title                                                                                         | それらのない title                                                        | なし                                                  | 11.13.0 から 12.3.0 が別のテキストを描き、改行しない空白では別の形状も描き、12.3.0 は Db の title の末尾を変える         | [test: a no-break space and U+3000 at both ends of the title of a Venn diagram]                                                                                                       |
| [Venn](./compatibility.ja.md#venn-の暗黙の-text-とテキストの行規則)                                                                   | `text "", "" ""`                                                                                                                         | `text "", ""`                                                             | なし                                                  | 11.13.0、11.17.2、12.0.0、12.3.0 が、最後のラベルのない形を拒否する                                                      | [fixture: venn/name-lists/empty-quoted-targets]                                                                                                                                       |
| [use case](./usecase.ja.md#labels)                                                                                                    | `B('a"b')`                                                                                                                               | `B("a"b")`                                                                | [3](./printed-form.ja.md#3-綴り)                      | 12.0.0 と 12.3.0 がもう一方の形を拒否する                                                                                | [fixture: usecase/labels/single-quote-sensitive-kept]                                                                                                                                 |
| [use case](./usecase.ja.md#stereotypes)                                                                                               | `actor User <<service user>>`、ステレオタイプの語の間に空白 2 つ                                                                         | `actor User <<service user>>`、語の間に空白 1 つ                          | なし                                                  | 12.0.0 と 12.3.0 で ARIA 属性、12.3.0 で Db の `actors[0].stereotype` が異なる                                           | [fixture: usecase/stereotypes/stereotype-inner-kept]                                                                                                                                  |
| [use case](./usecase.ja.md#direction-and-accessibility)                                                                               | `accTitle: first last`、語の間に空白 2 つ                                                                                                | `accTitle: first last`、語の間に空白 1 つ                                 | なし                                                  | 12.0.0 と 12.3.0 でタイトルの文字、12.3.0 で Db の `accTitle` が異なる                                                   | [fixture: usecase/direction-and-accessibility/acctitle-inner-gap-kept]                                                                                                                |
| [use case](./usecase.ja.md#system-boundaries)                                                                                         | `systemBoundary S[`、U+2028、`x]`。U+2028 を含む余白                                                                                     | `systemBoundary S["x"]`                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 は別の境界のタイトルを描き、12.3.0 は Db も変える                                                       | [test: usecase: U+2028 inside the brackets of a boundary title]                                                                                                                       |
| [use case](./usecase.ja.md#labels)                                                                                                    | markdown ラベルのバッククォートの内側に余白がある ``A("`x `")``                                                                          | ``A("`x`")``                                                              | なし                                                  | 12.0.0 と 12.3.0 は SVG に別のラベルのテキストを書き、12.3.0 は Db も変える                                              | [fixture: usecase/labels/label-markdown-padding-kept]                                                                                                                                 |
| [use case](./usecase.ja.md#labels)                                                                                                    | ラベルの両端に改行しない空白がある `A("`、U+00A0、`hello`、U+00A0、`")`                                                                  | `A("hello")`                                                              | なし                                                  | 12.0.0 と 12.3.0 は SVG に別のラベルのテキストと別の `aria-label` を書き、12.3.0 は Db も変える                          | [corpus fixture: usecase/lex-actor-label-unicode-padding]                                                                                                                             |
| [use case](./usecase.ja.md#labels)                                                                                                    | `A('a\b')`、バックスラッシュを含むラベル                                                                                                 | `A("ab")`                                                                 | なし                                                  | 12.0.0 と 12.3.0 が別のラベルを描き、12.3.0 は Db の `useCases` も変える                                                 | [fixture: usecase/labels/label-backslash-kept]                                                                                                                                        |
| [use case](./usecase.ja.md#labels)                                                                                                    | `A("a &amp; b")`、文字参照を含むラベル                                                                                                   | `A("a & b")`                                                              | なし                                                  | 12.0.0 と 12.3.0 が別のラベルを描き、12.3.0 は Db の `useCases` も変える                                                 | [fixture: usecase/labels/label-html-entities]                                                                                                                                         |
| [use case](./usecase.ja.md#labels)                                                                                                    | `A("<b>x</b>")`、HTML を含むラベル                                                                                                       | `A("x")`                                                                  | なし                                                  | 12.0.0 と 12.3.0 が別のラベルを描き、12.3.0 は Db の `useCases` も変える                                                 | [fixture: usecase/labels/label-html-entities]                                                                                                                                         |
| [treeView](./treeview.ja.md#annotation-gaps)                                                                                          | 引用符のない名前の中の空白の連なり `R   text :::hot`                                                                                     | `R text :::hot`                                                           | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.17.2、12.0.0、12.3.0 が別の図を描く（11.14.0 は両方の形を拒否）                                                       | [fixture: treeview/annotation-gaps/annotation-bare-owned-gap]                                                                                                                         |
| [treeView](./compatibility.ja.md#treeview-modes-and-authored-values)                                                                  | 第 1 列の `root` と、その第 1 世代の枝 `└── child`                                                                                       | 2 行とも 1 段内側                                                         | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 がもう一方の形を拒否し、11.14.0 は両方の形を拒否する                                             | [fixture: treeview/modes/box-root-and-first-branch-column-one]                                                                                                                        |
| [treeView](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)                                                                | ノードのテキストの `T`、空白 2 つ、`%%{init: {`、U+2028 か U+2029、`}}%%`                                                                | ディレクティブの前を空白 1 つにした同じ形                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.17.2、12.0.0、12.3.0 は、ラベルを `T  }}%%` と描き、図の幅は 89.6 px で、空白 1 つのとき 84.8 px                      | [test: the text of a treeView node with a directive that holds a line break or a semicolon]                                                                                           |
| [use case](./usecase.ja.md#labels)                                                                                                    | U+2028 か U+2029 とコメントの前の、引用符のないラベル（`A(`、U+2028、`%% c`、改行、`)`）                                                 | 引用符に入れたラベル                                                      | [3](./printed-form.ja.md#3-綴り)                      | 12.0.0、12.3.0 がほかの形を拒否する                                                                                      | [test: usecase: U+2028 alone in the parentheses of an entity label, before a comment]                                                                                                 |
| [use case](./usecase.ja.md#system-boundaries)                                                                                         | `systemBoundary S`、改行、`end`                                                                                                          | `systemBoundary S end`                                                    | なし                                                  | 12.0.0、12.3.0 がほかの形を拒否する                                                                                      | [fixture: usecase/system-boundaries/boundary-empty]                                                                                                                                   |
| [use case](./usecase.ja.md#quotes)                                                                                                    | `icon:"fa:user"`                                                                                                                         | `icon:fa:user`                                                            | [3](./printed-form.ja.md#3-綴り)                      | 12.0.0、12.3.0 がほかの形を拒否する                                                                                      | [fixture: usecase/quotes/metadata]                                                                                                                                                    |
| [use case](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)                                                                | `accTitle: T`、空白 2 つ、`%%{init: {`、U+2028 か U+2029、`}}%%`                                                                         | ディレクティブの前を空白 1 つにした同じ形                                 | [1](./printed-form.ja.md#1-記号の横の空白)            | 12.0.0 と 12.3.0 は、空白 2 つのとき題を `T  }}%%`、空白 1 つのとき `T }}%%` と描く                                      | [test: the accTitle: of a use case diagram with a directive that holds a line break or a semicolon]                                                                                   |
| [eventmodeling](./eventmodeling.ja.md#header)                                                                                         | `eventmodeling title Heading`                                                                                                            | `title Heading` を次の行に                                                | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/header/title-on-header-line-kept]                                                                                                                             |
| [eventmodeling](./eventmodeling.ja.md#header)                                                                                         | `eventmodeling accTitle: Heading`                                                                                                        | `accTitle: Heading` を次の行に                                            | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/header/acctitle-on-header-line-kept]                                                                                                                          |
| [eventmodeling](./eventmodeling.ja.md#header)                                                                                         | `eventmodeling accDescr: Description`                                                                                                    | `accDescr: Description` を次の行に                                        | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/header/accdescr-on-header-line-kept]                                                                                                                          |
| [eventmodeling](./eventmodeling.ja.md#indentation)                                                                                    | 改行の後で第 1 列にある `title`                                                                                                          | 空白 2 つで字下げした `title`                                             | なし                                                  | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/qualified-names/hidden-before-title-segment-keep-no-prefix-space]                                                                                             |
| [eventmodeling](./eventmodeling.ja.md#statements-one-per-line)                                                                        | 1 行にある `accDescr {} title Next`                                                                                                      | `title Next` を単独の行に                                                 | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/statements-one-per-line/description-followed-by-common]                                                                                                       |
| [eventmodeling](./eventmodeling.ja.md#statements-one-per-line)                                                                        | `{x} tf 02 evt Beta {y}` を 1 つの値として                                                                                               | `tf 02 evt Beta {y}` を単独の行に                                         | なし                                                  | 11.15.0 から 12.3.0 が違う図を描く                                                                                       | [fixture: eventmodeling/statements-one-per-line/do-not-manufacture-statement-from-greedy-data]                                                                                        |
| [eventmodeling](./eventmodeling.ja.md#declarations-and-notes)                                                                         | `data`、改行、`title {`                                                                                                                  | `data title {` を 1 行に                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/declarations-and-notes/data-name-title-keep-lf]                                                                                                               |
| [eventmodeling](./eventmodeling.ja.md#gwt-clauses-and-items)                                                                          | `given evt`、改行、`title then cmd …`                                                                                                    | 改行の代わりに空白 1 つ                                                   | [1](./printed-form.ja.md#1-記号の横の空白)            | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/gwt-clauses-and-items/gwt-title-identifier-keep-lf]                                                                                                           |
| [eventmodeling](./eventmodeling.ja.md#data-blocks)                                                                                    | 第 1 列の `}`                                                                                                                            | 空白 2 つで字下げした `}`                                                 | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/data-blocks/block-closer-indent-unsafe]                                                                                                                       |
| [eventmodeling](./eventmodeling.ja.md#hidden-forms)                                                                                   | 先頭に空白 1 つのある ` accDescr: D`                                                                                                     | 空白 2 つで字下げした `accDescr: D`                                       | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.15.0 から 12.3.0 は同じに描き、12.3.0 は先頭の空白を持つ Db の `accDescr` を変える                                    | [fixture: eventmodeling/hidden-forms/hidden-next-common-keep-consumed-lf-padding]                                                                                                     |
| [eventmodeling](./eventmodeling.ja.md#semicolons)                                                                                     | 改行の後で第 1 列にある `title`                                                                                                          | 空白 2 つで字下げした `title`                                             | なし                                                  | 11.15.0 から 12.3.0 がもう一方の形を拒否する                                                                             | [fixture: eventmodeling/semicolons/protected-gwt-title-hidden-gap-remains-zero]                                                                                                       |
| [eventmodeling](./eventmodeling.ja.md#semicolons)                                                                                     | 先頭に空白 1 つのある ` accDescr: style:#x;`                                                                                             | 空白 2 つで字下げした `accDescr: style:#x;`                               | [2](./printed-form.ja.md#2-prettier-にない種類の隙間) | 11.15.0 から 12.3.0 は同じに描き、12.3.0 は先頭の空白を持つ Db の `accDescr` を変える                                    | [fixture: eventmodeling/semicolons/protected-metadata-prefix-is-value-whitespace]                                                                                                     |
| [eventmodeling](./eventmodeling.ja.md#data-blocks)                                                                                    | data 本文の後の行が第 1 列にある形。第 1 列の `"sku": "SHIRT-M",` の後の `"quantity": 2`                                                 | 後の行を空白 2 つ下げた形                                                 | なし                                                  | 11.15.0 から 12.3.0 が別のテキストと形状を描き、12.3.0 は Db の `data` の値も変える                                      | [fixture: eventmodeling/data-blocks/body-later-zero-margin-kept] [fixture: eventmodeling/data-blocks/body-later-zero-margin-plain-kept]                                               |
| [eventmodeling](./eventmodeling.ja.md#default-size-branches)                                                                          | 50000 単位のテキストで、第 1 列の最初の本文行の後に、2 つ内側のコメント行がある data 本文                                                | 最初の本文行を空白 2 つ下げた形                                           | なし                                                  | 12.3.0 が別のテキスト、構造、形状を描き、Db の `data` の値も違う                                                         | [fixture: eventmodeling/default-size-branches/size-at-limit-indented-comment]                                                                                                         |
| [eventmodeling](./eventmodeling.ja.md#default-size-branches)                                                                          | 同じ形で、テキストが 49999 単位                                                                                                          | 最初の本文行を空白 2 つ下げた形                                           | なし                                                  | 12.3.0 が別のテキスト、構造、形状を描き、Db の `data` の値も違う                                                         | [fixture: eventmodeling/default-size-branches/size-below-planned-crossing-indented-comment]                                                                                           |
| [mindmap](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)                                                                    | 長いノードのテキストの中の空白の連なり                                                                                                   | 空白 1 つのテキスト                                                       | なし                                                  | 11.17.2、12.0.0、12.3.0 が、空白 1 つの形を違う形に描く                                                                  | [fixture: mindmap/node-text/long-text-run-kept]                                                                                                                                       |
| [mindmap](./mindmap.ja.md#飾り行)                                                                                                     | `:::   c d   `（両端に空白とタブのある class。図の CSS が `class` 属性を読める場合）                                                     | `:::c d`                                                                  | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 が、両端の空白とタブも `class` 属性に書く                                        | [fixture: mindmap/decorations/class-padding-kept-where-css-reads-class] [fixture: mindmap/decorations/blank-class-kept-where-css-reads-class]                                         |
| [mindmap](./mindmap.ja.md#飾り行)                                                                                                     | `::icon(   c d   )`（両端に空白とタブのあるアイコン。図の CSS が `class` 属性を読める場合）                                              | `::icon(c d)`                                                             | [1](./printed-form.ja.md#1-記号の横の空白)            | 10.9.8 と 11.7.0 が、両端の空白とタブも、アイコンの要素の `class` 属性に書く                                             | [fixture: mindmap/decorations/icon-padding-kept-where-css-reads-class] [fixture: mindmap/decorations/blank-icon-kept-where-css-reads-class]                                           |

## mermaid.js と違って読む入力

プラグインが使うパーサーは、mermaid.js と同じ入力を受理します。
ただし、意図した違いがいくつかあり、
その正確な定義は仕様の
[既知の差異](../../spec/docs/known-divergences.ja.md)にあります。
また、サイト設定を使いません。

### トークンの中のディレクティブと `;`

ディレクティブ（`%%{ ... }%%`）と、
行の規則が無視する `;` （[`;` を含む行](#-を含む行)を参照）は、
mermaid.js と同じく、取り除いて前後のテキストをつないで読みます。
任意の 2 つのトークンの間、文字列、バッククォートの名前、
空白を含みうるテキスト（ラベルのテキスト、class のクラス名、
sequence 図の参加者の id）の中に置けます。

[fixture: flowchart/directives/touching-token]
[fixture: flowchart/directives/compat-directive-in-string]
[fixture: state/directives/compat-directive-in-string]
[fixture: class/directives/compat-directive-in-backquoted-name]
[fixture: flowchart/directives/compat-directive-in-label]
[fixture: class/directives/kept]
[fixture: sequence/directives/compat-directive-in-participant-id]
[fixture: flowchart/semicolons/compat-ignored-semicolon-in-label]
[fixture: flowchart/semicolons/compat-ignored-semicolon-in-string]
[fixture: class/whitespace-between-tokens/compat-ignored-semicolon-in-backquoted-name]
[fixture: state/whitespace-between-tokens/compat-ignored-semicolon-in-string]

空白を含まない名前（flowchart と state 図の id）、数、キーワード、矢印、
`:::` や `((` のような区切り記号の中には置けません。
mermaid.js はそれを受理します。
そうした入力は構文エラーとして報告し、変えません。

[corpus fixture: flowchart/div-directive-in-id]
[corpus fixture: flowchart/div-directive-in-circle-opening]
[corpus fixture: flowchart/div-directive-inside-arrow]
[corpus fixture: sequence/div-directive-in-number]
[corpus fixture: sequence/div-directive-in-keyword]
[corpus fixture: flowchart/div-directive-in-subgraph-keyword]
[corpus fixture: class/div-directive-in-triple-colon]
[corpus fixture: state/div-directive-in-id]

たとえば、mermaid.js は、`sub%%{init: {}}%%graph S` を、
キーワード `subgraph` として読み、`A%%{init: {}}%%B-->C` を、
ノード `AB` として読みます。
受理する入力では、ディレクティブは、周りのテキストと一緒に、
書かれたまま印字します。
`A["a %%{init: {}}%% b"]` は、ラベル `a  b` のノードです。

[fixture: flowchart/directives/compat-directive-in-string]

この違いは一方向だけです。
mermaid.js が拒否する入力を受理することはありません。

### 埋め込みデータは検査しない

フロントマターの YAML、ディレクティブの中身、
図の中に `@{ ... }` で書く不透明なデータブロックは、解析しません。
埋め込みデータの書式が壊れている図、データの構造が違う図、
mermaid.js が知らない名前などを書いた図は、
mermaid.js が受理することも拒否することもあり、ここではどちらも整形します。
mermaid.js は、`%%{init:   {oops}}%%`、
JSON でない participant のデータブロック、設定の知らないキーを受理し、
データブロックの知らないノードの形と、フロントマターの壊れた YAML を拒否します。

[fixture: flowchart/directives/compat-malformed-directive-kept]
[fixture: flowchart/whitespace-between-tokens/compat-unknown-shape-data-block-kept]
[fixture: sequence/whitespace-between-tokens/compat-malformed-data-block-kept]
[fixture: flowchart/frontmatter-yaml/malformed-kept]
[fixture: flowchart/frontmatter-yaml/compat-unknown-config-formatted]
[corpus fixture: common/directive-bad-json]
[corpus fixture: flowchart/div-data-unknown-shape]
[corpus fixture: flowchart/frontmatter-invalid-yaml]

ディレクティブは書かれたまま残します。
flowchart、agentflow、kanban、sequence の 1 行のデータブロックは、
両端の内側に空白を 1 つずつ置いて印字し、
[データブロック](./flowchart.ja.md#データブロック)が定める場合は、
書かれたままにします。

[fixture: flowchart/data-blocks/one-line-padded]
[fixture: flowchart/data-blocks/one-line-space-only-padded]
[fixture: flowchart/data-blocks/one-line-touching-blocks-kept]
[fixture: flowchart/data-blocks/one-line-separate-blocks-padded]

flowchart、agentflow、kanban では、
その行が `printWidth` より長い 1 行のデータブロックは、
すべての項目が単純なキーと値なら、1 行に 1 項目ずつ複数行に分けて印字します。
変わるのは、空白、改行、項目の間の `,` だけで、キーと値の文字は保ちます。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形で、
複数行のほうが読みやすいときに当てます。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
条件は[データブロック](./flowchart.ja.md#データブロック)にあります。

[fixture: flowchart/data-blocks/long-split]

flowchart、agentflow、kanban、sequence の対象となる複数行のデータブロックと、
usecase の JSON の表は、本文の全行を一定数の半角空白だけ動かします。
行どうしの字下げの差と末尾空白を保ち、単独行の `}` は文の段に揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックが文の行で開くとき、
その独立した `}` を開く行と同じ段に置きます。
Prettier がブロックを閉じる行を、開く行と同じ段に印字する形です。
開きの行の本文、半角空白以外の行頭空白、内部のディレクティブ、0 桁の YAML の印、
行全体を保つ行、文の最初の行より後のブロック、`tabWidth: 0` は移動を妨げます。
`useTabs` のときは、ブロックを持つ文を書かれたまま印字します。
sequence では、Mermaid がブロック全体の両端の空白を除くため、
文字のある本文行が 1 行であることも必要です。
条件と理由は[データブロック](./flowchart.ja.md#データブロック)に従い、
ほかのブロックは桁を保ちます。

[fixture: flowchart/data-blocks/deep-nested-yaml]
[fixture: flowchart/data-blocks/closing-after-blank-line]
[fixture: flowchart/data-blocks/scalar-blank-lines]
[fixture: sequence/multi-line-values/data-multiple-lines-kept]
[fixture: usecase/json-tables/tab-statement-space-body]

フロントマターは、
Prettier が YAML として読めるときは Prettier の YAML 整形で整形し、
読めないときは書かれたまま残します（[フロントマター](#フロントマター)を参照）。

[fixture: flowchart/frontmatter-yaml/formatted]
[fixture: flowchart/frontmatter-yaml/malformed-kept]

### フロントマターの中で始まる HTML タグ

mermaid.js は、フロントマターを取り除く前に、
フロントマターを含むテキスト全体で、HTML タグの中の `="..."` を書き換えます。
そのため、フロントマターの中で始まるタグが、
その後の最初の `>` までの `"` の読み方を変えることがあります。
仕様はフロントマターの後でだけタグを探します。
そのため、そのようなテキストの木は、mermaid.js の読みと異なることがあります。
詳しくは
[html-tag-in-frontmatter](../../spec/docs/known-divergences/html-tag-in-frontmatter.ja.md)
を参照してください。

たとえば、フロントマターに `title: <a` があり、
ノードが `A[b="c">d]` の flowchart を、
mermaid.js はラベル `b='c'>d` として受理します。
このプラグインは構文エラーとして報告し、変えません。

[corpus fixture: flowchart/html-tag-starts-in-frontmatter]

フロントマターの中で始まるタグがその後で終わるとき、
プラグインはフロントマターの後のテキストを書かれたままにします。
木から印字したテキストは、そこで mermaid.js の読みを変えることがあるためです。
タグは仕様と同じ手順で探します。
`<` と単語文字、そこから最初の `>` までを 1 つのタグとし、
その `>` の後から探しを続けます。
たとえば、フロントマターに `title: <a` があり、本文が `"b="c">d"` の ER 図を、
ER 図で対象にする版はどれも、1 つのエンティティ `b='c'>d` として受理します。
仕様は 3 つのエンティティ `"b="`、`c`、`">d"` と読み、
それを 1 行に 1 つずつ印字したテキストは、
ER 図で対象にする版のどれも拒否しました。

[corpus fixture: er/div-html-tag-starts-in-frontmatter-name]

タグを終える `>` は、矢印の `>`、
コメント行やディレクティブの中の `>` でもかまいません。
フロントマターの中で終わるタグ、後に `>` がないタグ、
後に単語文字が続かない `<` は、
フロントマターの後のテキストを整形したままにします。

[fixture: flowchart/frontmatter-yaml/tag-open-into-body-kept]
[fixture: flowchart/frontmatter-yaml/tag-open-ends-in-comment-kept]
[fixture: flowchart/frontmatter-yaml/tag-open-ends-in-directive-kept]
[fixture: flowchart/frontmatter-yaml/tag-second-open-kept]
[fixture: flowchart/frontmatter-yaml/tag-open-no-gt-after-formatted]
[fixture: flowchart/frontmatter-yaml/tag-closed-by-later-line-formatted]

### `click` は click 文だけを始める

flowchart では、`click` は予約語です。
語 `click` とその後の空白は、click 文を始めるときだけ書けます。
定義は、
仕様の
[`click-reserved-word`](../../spec/docs/known-divergences/click-reserved-word.ja.md)
にあります。
mermaid.js は、その語を読んだところで、どこでも click の文脈に入り、
それがほかの位置にある入力の一部を受理し、多くは書かれたものと違う図を描きます。
たとえば、mermaid.js は `A-->B click ""` を、
`click` と空の文字列を読み飛ばして、A から B への辺として読みます。
`subgraph Handle click events`、`A`、`end` の subgraph には、
タイトル `Handle eventsA` を付け、メンバーを持たせません。
このプラグインは、そうした入力を構文エラーとして報告し、変えません。

[corpus fixture: flowchart/gram-click-bare-after-vertex]
[corpus fixture: flowchart/db-subgraph-name-click-word]

この違いは一方向だけです。
mermaid.js が拒否する入力を受理することはありません。

### トークンの間の空の形

flowchart では、空の文字列（`""`）、空の call（`call ()`）、
文の中にある空の description ブロック（`accDescr {}`）は、何も持たず、
どの 2 つのトークンの間にも置けるので、木にはそれらを置く場所がありません。
定義は、
仕様の
[`tokenless-empty-forms`](../../spec/docs/known-divergences/tokenless-empty-forms.ja.md)
にあります。
mermaid.js は、そうした位置の多くでそれらを受理し、ないものとして読みます。
`A-->|x""|B` はラベル `x` の A から B への辺で、
`A call ()-->B` と `A accDescr {}-->B` も受理されます。
このプラグインは、そうした入力を構文エラーとして報告し、変えません。

[corpus fixture: flowchart/div-edge-label-empty-quoted-pair]
[corpus fixture: flowchart/gram-empty-call-before-link]
[corpus fixture: flowchart/gram-empty-description-block-before-link]

木に置く場所がある所、つまり文が始まる所と、文を終える区切りの前にある、
空の description ブロックは報告しません。
行に単独で書いたときや、
同じ行の別の文の後に書いたときは（`A accDescr {}` は頂点 A と空の description
ブロックです）、descriptionブロックの文です。
文字と注釈類のない通常の閉じたブロックの内側は、改行があっても`{}`です。
キーワードと `{` の間には、接していたときも空白を 1 つ置きます。
`accDescr{ }` は `accDescr {}`
と印字します（[説明ブロックの字下げ](#説明ブロックの字下げ)を参照）。
説明ブロックの文法がある全図種で、空白だけの内側をこの形に揃えます。
タブと Unicode の空白も含めます。
囲む空白を要する本文がないためです。
コメントやディレクティブがあるブロックの内容と必要な改行は保ちます。
通常の字下げは、
[説明ブロックの字下げ](#説明ブロックの字下げ)と各図種の構造の規則に従います。
周囲の行の保護条件も維持します。

[test: sequence Unicode and tab interiors]
[test: class Unicode and tab interiors] [test: state Unicode and tab interiors]
[test: block Unicode and tab interiors] [test: c4 Unicode and tab interiors]
[fixture: flowchart/accessibility-lines/empty-block-touching-keyword]

[アクセシビリティの行](./flowchart.ja.md#アクセシビリティの行)に従い、
囲む文字がないので内側の空白も不要で、Dbが同じ兄弟のusecaseの形に揃えます。

[fixture: flowchart/statements-one-per-line/compat-empty-description-block-before-statement]
[fixture: flowchart/statements-one-per-line/compat-empty-description-block-after-statement]
[fixture: flowchart/statements-one-per-line/compat-empty-description-block-before-separator]
[fixture: flowchart/whitespace-between-tokens/compat-empty-description-block-own-line]
[fixture: flowchart/multi-line-values/compat-empty-description-block-line-break-kept]

class 図でも同じです。
文法が文字列をとらない所の空の文字列、空のバッククォートの名前、
クラス名を終えない空のジェネリック型、空の call、
文の中にある空の説明ブロックがそうで、`"" A --> B`、`class A``B`、
`class A~~B` は構文エラーとして報告します。

[corpus fixture: class/div-empty-string-statement-start]
[corpus fixture: class/div-empty-backquoted-in-name]
[corpus fixture: class/div-empty-generic-in-name]
[corpus fixture: class/div-empty-call]
[corpus fixture: class/div-empty-description-block-after-annotation]

同じ行の別の文やヘッダーと並ぶ空の説明ブロックは、mermaid.js と同じく、
文です（[空の説明ブロック](./class.ja.md#空の説明ブロック)を参照）。

[fixture: class/empty-description-blocks/kept-with-statement]
[fixture: class/empty-description-blocks/after-statement]

state 図では、`A accDescr {} --> B` のように文の中にある空の説明ブロックは、
構文エラーとして報告します。
一方、`state` の後の空の文字列は、mermaid.js が何も読まないもので、
mermaid.js が読まないテキストとして受理し、書かれたまま残します。

[fixture: state/statements-one-per-line/state-names-kept]
[corpus fixture: state/div-empty-description-block-in-transition]
[corpus fixture: state/gram-state-empty-string-after-name]

sequence 図には文字列も `call` もなく、
`A->> accDescr {}+B: x` や `create accDescr {}participant A`
のように文の中にある空の説明ブロックは、構文エラーとして報告します。

[corpus fixture: sequence/div-empty-description-block-before-activation]
[corpus fixture: sequence/div-empty-description-block-after-create]

木に場所がある所の空の説明ブロックは、ほかの図と同じく文です。

[fixture: sequence/statements-one-per-line/empty-description-block-moves-next-statement]

この違いは一方向だけです。
mermaid.js が拒否する入力を受理することはありません。

### 文字の直後のコメント

sequence 図では、コメントは `%%` から始まり、
`%%` の前の文字はその前のものに属します。
定義は、
仕様の
[`comment-takes-character`](../../spec/docs/known-divergences/comment-takes-character.ja.md)
にあります。
mermaid.js は、その文字をコメントの一部として読む場所があります。
`autonumber 5%% c` を数 5 なしで読み、
ここではメッセージ `%% c` である `A->>B:%% c` を拒否し、
ここでは拒否する行 `C%% c` を受理します。

[corpus fixture: sequence/div-comment-after-number-across-directive]
[corpus fixture: sequence/div-comment-after-text-colon]
[corpus fixture: sequence/div-comment-after-one-character-id]

このプラグインは、コメントの印の前に空白が書かれているかどうかを保ちます。
`autonumber 5%% c` のコメントの印の前に空白を足すと、
対象にするどの版でも図が変わるためです。

[fixture: sequence/comments/compat-comment-touching-number-kept]
[fixture: sequence/comments/compat-comment-after-number-spaced-kept]

`A->>B:%% c` は `A ->> B: %% c` と印字します。
メッセージのコロンの後の空白を除いた形は、対象にするどの版も拒否します。

[fixture: sequence/comments/compat-comment-after-colon]

この仕様が拒否するものは、構文エラーとして報告し、変えません。

[corpus fixture: sequence/div-comment-after-one-character-id]

この違いは両方向にあります。

### 後の改行を取り込むコメント

class 図では、文の後のコメントは、その行の終わりで終わります。
定義は、
仕様の
[`comment-takes-line-break`](../../spec/docs/known-divergences/comment-takes-line-break.ja.md)
にあります。
mermaid.js は、その後の改行を、空白だけの行までコメントの一部として読み、
次の行を同じ文の一部として読みます。
ここでは 2 つの文である、`A --> B %% c` と行 `class C` を拒否し、
`A --> B %% c` と行 `A : +int age` を、A から `BA` への関係と読みます。
このプラグインはコメントを動かさず、そうしたコメントの後の空白だけの行も、
残します（[コメントの後の空白だけの行](#コメントの後の空白だけの行) を参照）。
そのため、mermaid.js は整形したテキストを、入力と同じに読みます。

[fixture: class/comments/compat-comment-then-class]
[fixture: class/comments/compat-comment-then-member]
[fixture: class/comments/compat-comment-then-empty-lines]
[fixture: class/comments/whitespace-line-kept]
[corpus fixture: class/div-comment-then-statement]
[corpus fixture: class/div-comment-splits-relation]

この違いは両方向にあります。

### `classDiagram` と語の文字で始まるテキスト

最初の語が `classDiagram` に ASCII の語の文字が続いたもの、
例えば `classDiagramX` のテキストは、ヘッダーがなく、ここでは拒否されます。
定義は、
仕様の
[`headerless-empty-ending`](../../spec/docs/known-divergences/headerless-empty-ending.ja.md)
にあります。
mermaid.js は、テキストが空の題、説明、call か、
click 文の終わりで開いた文字列で終わるとき、それを受理します。
このプラグインは、構文エラーとして報告し、変えません。

[corpus fixture: class/div-headerless-empty-string]
[corpus fixture: class/div-headerless-empty-title]
[corpus fixture: class/div-headerless-empty-call]

この違いは一方向だけです。
mermaid.js が拒否する入力を受理することはありません。

### バッククォートの名前とジェネリック型の始まり

class 図では、バッククォートの名前やジェネリック型のテキストは、`"`、`~`、`<<`、
`>>`、`note` などのキーワードで始まってもかまいません。
定義は、
仕様の
[`name-start-reads-unit`](../../spec/docs/known-divergences/name-start-reads-unit.ja.md)
にあります。
mermaid.js は、名前の代わりにその単位を読みます。
ここではクラス `note` を宣言する ``class `note` `` を拒否し、
ここでは `A"1"` からの関係である ``A `"1"` --> B`` を、
多重度 `1` のものと読みます。
このプラグインは、バッククォートの名前とジェネリック型を書かれたまま残します。

[fixture: class/whitespace-between-tokens/compat-backquoted-name-start-reads-unit]
[fixture: class/generic-types/compat-start-reads-unit]
[corpus fixture: class/div-backquote-starts-with-keyword]
[corpus fixture: class/div-generic-starts-with-keyword]

この違いは両方向にあります。

### サイト設定

パーサーは、ページが mermaid.js に渡すサイト設定を知りません。
`maxEdges` の設定（既定は 500）より多くの辺を持つ flowchart を、
mermaid.js は拒否しますが、パーサーは受理し、プラグインは整形します。

[fixture: flowchart/chains/compat-more-edges-than-max-edges]
[corpus fixture: flowchart/config-max-edges-exceeded]

## 後の改行と一緒に読まれる語

mermaid.js は、`accTitle`、`accDescr`、`direction`、`click`、`call`、
`href` の語の後の空白を、改行も含めて語と一緒に読みます。
この読み方は、
仕様の [文の文脈](../../spec/docs/diagrams/flowchart.ja.md#文の文脈)と、
[クリックとコールバック](../../spec/docs/diagrams/flowchart.ja.md#クリックとコールバック)
にあります。
そうした語の後の `;` は 2 つの文を区切りますが、
代わりに置いた改行は区切りません。
`accTitle ; :` は頂点 `accTitle` と `:` ですが、
`accTitle` と `:` を 2 行に書くとアクセシビリティのタイトルになります。
方向の行は、どんな文字の並びの後の `direction` も読みます。
そのため、文がこれらの id か、`direction` で終わる id で終わり、
次の文との間を `;` が区切るときは、文を行にまとめ、`;` をその位置に残します。
文の中の空白は通常どおり整形します。
[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)を参照してください。

[fixture: flowchart/statements-one-per-line/semicolon-after-word-kept]
[fixture: flowchart/statements-one-per-line/semicolon-after-link-to-word-kept]
[corpus fixture: flowchart/lex-acc-title-semicolon-before-colon]
[corpus fixture: flowchart/lex-direction-line-semicolon-before-value]
[corpus fixture: flowchart/lex-call-keyword-semicolon]

そのような行で `:` と `#` の間に空白を足すと、
対象にするどの版でも図が変わります。
そのため、`;` の印字と、`:` と `#` の間の空白（接するか、空白 1 つ）は、
同じ 1 つの答えで決めます。
`;` が文を区切る図種（flowchart、sequence 図、象限チャート、XY チャート）では、
行末の無視される `;` を落とし、その前の空白は通常どおり整形します。
そうでない class、state、ER、requirement、block、Venn、usecase の図でも、
行の規則が無視する `classDef` と `style` の行末の `;` は削除し、
スタイルの空白を通常どおり整形します。
ほかのセミコロンは、その行と隙間を保ちます。

[fixture: flowchart/semicolons/style-line-dropped-semicolon-formats-the-gap]
[fixture: xychart/statements-one-per-line/line-rule-line-with-a-dropped-semicolon-formats-the-gap]
[fixture: quadrant/statements-one-per-line/line-rule-line-with-a-dropped-semicolon-formats-the-gap]
[fixture: class/whitespace-between-tokens/line-rule-line-gap-between-colon-and-hash-touching-kept]
[fixture: class/whitespace-between-tokens/line-rule-line-gap-between-colon-and-hash-becomes-one-space]
[fixture: state/whitespace-between-tokens/line-rule-line-gap-between-colon-and-hash-touching-kept]
[fixture: state/whitespace-between-tokens/line-rule-line-gap-between-colon-and-hash-becomes-one-space]
[fixture: block/multi-line-statements/line-rule-semicolon-after-touching-arrow-kept]
[fixture: block/multi-line-statements/line-rule-semicolon-after-an-id-kept]
[fixture: block/multi-line-statements/semicolon-after-spaced-arrow-is-an-id]

## ヘッダーより前のコメント行と指令の行

ヘッダーより前のコメント行（行頭の `%%`）と指令の行（行に単独で置いた
`%%{ … }%%`）は、書かれた字下げによらず、どの図種でも 1 列目に置きます。
形は、読みやすいほうに決め、書かれた字下げより 1 列目のほうが読みやすい形です。
行が、続くヘッダーと同じ左端から始まるので、
何の下にもない字下げの行には読めません。
ファイルの最初の行の前の空白には意味がなく、タブや空白の連なりは、
道具によって別の幅で見えます。
次の図種ごとのテキストで、ヘッダーより前に、
コメント行を置いた形と指令の行を置いた形を、それぞれ空白 1 つ、空白 2 つ、
空白 8 つ、タブで字下げして整形したところ、どの出力でも、
その行は 1 列目にありました。
字下げしたコメント行と指令の行が、フロントマターの後に、
間に空行を挟んで続くテキストも同じで、空行は残りました。

| 図種                                            | fixture                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [agentflow](./agentflow.ja.md#comments)         | [fixture: agentflow/comments/comments-align] [fixture: agentflow/directives/directives-align] [fixture: agentflow/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                                              |
| [architecture](./architecture.ja.md#comments)   | [fixture: architecture/indentation/comment-before-the-header-at-the-first-column] [fixture: architecture/indentation/directive-before-the-header-at-the-first-column] [fixture: architecture/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                   |
| [block](./block.ja.md#コメント)                 | [fixture: block/indentation/comment-before-the-header-at-the-first-column] [fixture: block/indentation/directive-before-the-header-at-the-first-column] [fixture: block/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                        |
| [C4](./c4.ja.md#コメント)                       | [fixture: c4/indentation/comment-before-the-header-at-the-first-column] [fixture: c4/indentation/directive-before-the-header-at-the-first-column] [fixture: c4/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                 |
| [class](./class.ja.md#コメント)                 | [fixture: class/comments/before-header] [fixture: class/directives/before-header] [fixture: class/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                                                              |
| [Cynefin](./cynefin.ja.md#comments)             | [fixture: cynefin/indentation/comment-before-the-header-at-the-first-column] [fixture: cynefin/indentation/directive-before-the-header-at-the-first-column] [fixture: cynefin/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                  |
| [ER](./er.ja.md#コメント)                       | [fixture: er/indentation/comment-before-the-header-at-the-first-column] [fixture: er/directives/before-header] [fixture: er/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                                    |
| [eventmodeling](./eventmodeling.ja.md#comments) | [fixture: eventmodeling/comments/comment-line-before-header-indented] [fixture: eventmodeling/indentation/directive-before-the-header-at-the-first-column] [fixture: eventmodeling/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                             |
| [flowchart](./flowchart.ja.md#コメント)         | [fixture: flowchart/indentation/comment-before-the-header-at-the-first-column] [fixture: flowchart/indentation/directive-before-the-header-at-the-first-column] [fixture: flowchart/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                            |
| [Gantt](./gantt.ja.md#コメント)                 | [fixture: gantt/indentation/comment-before-the-header-at-the-first-column] [fixture: gantt/indentation/directive-before-the-header-at-the-first-column] [fixture: gantt/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                        |
| [gitGraph](./gitgraph.ja.md#comments)           | [fixture: gitgraph/comments/comment-placement] [fixture: gitgraph/indentation/directive-before-the-header-at-the-first-column] [fixture: gitgraph/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                              |
| [info](./info.ja.md#comments)                   | [fixture: info/comments/comments-align] [fixture: info/indentation/directive-before-the-header-at-the-first-column] [fixture: info/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                             |
| [ishikawa](./ishikawa.ja.md#comments)           | [fixture: ishikawa/comments/comments-align] [fixture: ishikawa/standalone-directives/directives-align] [fixture: ishikawa/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                                      |
| [journey](./journey.ja.md#コメント)             | [fixture: journey/indentation/comment-before-the-header-at-the-first-column] [fixture: journey/indentation/directive-before-the-header-at-the-first-column] [fixture: journey/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                  |
| [kanban](./kanban.ja.md#コメント)               | [fixture: kanban/comments/header-leading-comment] [fixture: kanban/directives/directive-before-header] [fixture: kanban/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                                        |
| [mindmap](./mindmap.ja.md#コメント)             | [fixture: mindmap/indentation/comment-before-the-header-at-the-first-column] [fixture: mindmap/indentation/directive-before-the-header-at-the-first-column] [fixture: mindmap/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                  |
| [packet](./packet.ja.md#comments)               | [fixture: packet/comments/comments-placement] [fixture: packet/indentation/directive-before-the-header-at-the-first-column] [fixture: packet/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                   |
| [pie](./pie.ja.md#comments)                     | [fixture: pie/comments/comments-align] [fixture: pie/directives-and-semicolons/global-align] [fixture: pie/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                                                     |
| [quadrant](./quadrant.ja.md#コメント)           | [fixture: quadrant/indentation/comment-before-the-header-at-the-first-column] [fixture: quadrant/indentation/directive-before-the-header-at-the-first-column] [fixture: quadrant/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                               |
| [radar](./radar.ja.md#comments)                 | [fixture: radar/comments/standalone-comments] [fixture: radar/indentation/directive-before-the-header-at-the-first-column] [fixture: radar/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                     |
| [railroad](./railroad.ja.md#コメント)           | [fixture: railroad/comments/ir-indented-comments] [fixture: railroad/indentation/directive-before-the-header-at-the-first-column] [fixture: railroad/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                           |
| [requirement](./requirement.ja.md#コメント)     | [fixture: requirement/indentation/comment-before-the-header-at-the-first-column] [fixture: requirement/indentation/directive-before-the-header-at-the-first-column] [fixture: requirement/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                      |
| [sankey](./sankey.ja.md#コメント)               | [fixture: sankey/indentation/comment-before-the-header-at-the-first-column] [fixture: sankey/indentation/directive-before-the-header-at-the-first-column] [fixture: sankey/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                     |
| [sequence](./sequence.ja.md#コメント)           | [fixture: sequence/indentation/comment-before-the-header-at-the-first-column] [fixture: sequence/indentation/directive-before-the-header-at-the-first-column] [fixture: sequence/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                               |
| [state](./state.ja.md#コメント)                 | [fixture: state/indentation/comment-before-the-header-at-the-first-column] [fixture: state/indentation/directive-before-the-header-at-the-first-column] [fixture: state/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                        |
| [swimlane](./flowchart.ja.md#コメント)          | [fixture: flowchart/indentation/swimlane-comment-before-the-header-at-the-first-column] [fixture: flowchart/indentation/swimlane-directive-before-the-header-at-the-first-column] [fixture: flowchart/indentation/swimlane-comment-and-directive-lines-after-frontmatter-at-the-first-column] |
| [timeline](./timeline.ja.md#コメント)           | [fixture: timeline/indentation/comment-before-the-header-at-the-first-column] [fixture: timeline/indentation/directive-before-the-header-at-the-first-column] [fixture: timeline/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                               |
| [treemap](./treemap.ja.md#comments)             | [fixture: treemap/indentation/comment-before-the-header-at-the-first-column] [fixture: treemap/indentation/directive-before-the-header-at-the-first-column] [fixture: treemap/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                  |
| [treeView](./treeview.ja.md#comments)           | [fixture: treeview/comments/before-header] [fixture: treeview/indentation/directive-before-the-header-at-the-first-column] [fixture: treeview/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                  |
| [usecase](./usecase.ja.md#comments)             | [fixture: usecase/comments/comments-align] [fixture: usecase/directives/directives-align] [fixture: usecase/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                                                    |
| [venn](./venn.ja.md#comments)                   | [fixture: venn/comments/comments-align] [fixture: venn/indentation/directive-before-the-header-at-the-first-column] [fixture: venn/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                             |
| [Wardley](./wardley.ja.md#コメント)             | [fixture: wardley/comments/comment-standalone] [fixture: wardley/indentation/directive-before-the-header-at-the-first-column] [fixture: wardley/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                                                |
| [xychart](./xychart.ja.md#コメント)             | [fixture: xychart/indentation/comment-before-the-header-at-the-first-column] [fixture: xychart/indentation/directive-before-the-header-at-the-first-column] [fixture: xychart/indentation/comment-and-directive-lines-after-frontmatter-at-the-first-column]                                  |

## 説明ブロックの行末の空白

整形器は、次の表の図種で、
説明ブロック（`accDescr { … }`）のテキストの各行の行末の空白とタブを、
最後のテキストの行を除いて、書かれたまま残します。
最後のテキストの行は、図種ごとの文書が別に扱います。
no-break space と U+3000 も、書かれたまま残します。
Chromium が計算するアクセシビリティのテキストが、それらがあると、
表の版で違うからです。
gitGraph と pie は、数える版の一部だけが違って描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
フォームフィードも、書かれたまま残します。

[test: a form feed at the end of a line of a description block]

次の図種ごとのテキスト（`accDescr {`、改行、`x` と空白 2 つ、改行、
空白 2 つだけの行、改行、`y` と空白 2 つ、改行、`}`）を、
その図種で数える版のそれぞれで Chromium に描き、
その空白がある形とない形を比べました。
また、固定した版の Db を、空白のない形の Db と比べました。
`x` の後の空白 2 つがあるときも、タブやフォームフィードに替えたときも、
どの図種のどの版でも、Chromium が図に計算する名前と説明は、
それらがないときと同じでした。
no-break space や U+3000 に替えると、表の版で説明が違いました。
最後のテキストの行の行末に空白や no-break space があるときは、
どの図種でも図と Db が同じでした。

| 図種                                                    | 固定した版の Db が空白を持つ | no-break space か U+3000 で図を違って描く版 | 印字                           | fixture                                                                                 |
| ------------------------------------------------------- | ---------------------------- | ------------------------------------------- | ------------------------------ | --------------------------------------------------------------------------------------- |
| [gitGraph](./gitgraph.ja.md#title-and-common-values)    | 持たない                     | 数える版の一部                              | 書かれたまま                   | [fixture: gitgraph/title-and-common-values/block-trailing-whitespace]                   |
| [pie](./pie.ja.md#description-blocks)                   | 持たない                     | 数える版の一部                              | 書かれたまま                   | [fixture: pie/description-blocks/block-trailing-whitespace]                             |
| [agentflow](./agentflow.ja.md#accessibility)            | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: agentflow/accessibility/block-trailing-whitespace]                            |
| [C4](./c4.ja.md#説明ブロック)                           | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: c4/description-blocks/block-trailing-whitespace]                              |
| [class](./class.ja.md#複数行の値)                       | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: class/multi-line-values/block-trailing-whitespace]                            |
| [ER](./er.ja.md#アクセシビリティの文)                   | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: er/accessibility-statements/block-trailing-whitespace]                        |
| [flowchart](./flowchart.ja.md#アクセシビリティの行)     | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: flowchart/accessibility-lines/block-trailing-whitespace]                      |
| [Gantt](./gantt.ja.md#複数行の値)                       | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: gantt/multi-line-values/description-line-trailing-spaces-kept]                |
| [journey](./journey.ja.md#複数行の値)                   | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: journey/multi-line-values/description-block-inner-line-trailing-spaces-kept]  |
| [quadrant](./quadrant.ja.md#複数行の値)                 | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: quadrant/multi-line-values/description-block-inner-line-trailing-spaces-kept] |
| [requirement](./requirement.ja.md#アクセシビリティの文) | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: requirement/accessibility-statements/block-trailing-whitespace]               |
| [sequence](./sequence.ja.md#複数行の値)                 | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: sequence/multi-line-values/block-trailing-whitespace]                         |
| [state](./state.ja.md#複数行の値)                       | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: state/multi-line-values/block-trailing-whitespace]                            |
| [swimlane](./flowchart.ja.md#アクセシビリティの行)      | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: flowchart/accessibility-lines/swimlane-block-trailing-whitespace]             |
| [timeline](./timeline.ja.md#複数行の値)                 | 持つ                         | なし：図に説明が出ない                      | 書かれたまま。ほかの図種と同じ | [fixture: timeline/multi-line-values/block-trailing-whitespace]                         |
| [usecase](./usecase.ja.md#direction-and-accessibility)  | 持つ                         | 数えるすべての版                            | 書かれたまま                   | [fixture: usecase/direction-and-accessibility/acc-descr-line-trailing-spaces-kept]      |
| [xychart](./xychart.ja.md#アクセシビリティの文)         | 持つ                         | ブロックを最後まで読むすべての版            | 書かれたまま                   | [fixture: xychart/accessibility-statements/block-trailing-whitespace]                   |
| [architecture](./architecture.ja.md#description-blocks) | 持たない                     | なし                                        | 書かれたまま                   | [fixture: architecture/description-blocks/block-trailing-whitespace]                    |
| [Cynefin](./cynefin.ja.md#description-blocks)           | 持たない                     | なし                                        | 書かれたまま                   | [fixture: cynefin/description-blocks/block-trailing-whitespace]                         |
| [info](./info.ja.md#description-blocks)                 | 持たない                     | なし                                        | 書かれたまま                   | [fixture: info/description-blocks/block-trailing-whitespace]                            |
| [packet](./packet.ja.md#description-blocks)             | 持たない                     | なし                                        | 書かれたまま                   | [fixture: packet/description-blocks/block-trailing-whitespace]                          |
| [radar](./radar.ja.md#description-blocks)               | 持たない                     | なし                                        | 書かれたまま                   | [fixture: radar/description-blocks/block-trailing-whitespace]                           |
| [railroad](./railroad.ja.md#説明ブロック)               | 持たない                     | なし                                        | 書かれたまま                   | [fixture: railroad/description-blocks/block-trailing-whitespace]                        |
| [treemap](./treemap.ja.md#description-blocks)           | 持たない                     | なし                                        | 書かれたまま                   | [fixture: treemap/description-blocks/block-trailing-whitespace]                         |
| [treeView](./treeview.ja.md#description-blocks)         | 持たない                     | なし                                        | 書かれたまま                   | [fixture: treeview/description-blocks/block-trailing-whitespace]                        |
| [Wardley](./wardley.ja.md#アクセシビリティ)             | 持たない                     | なし                                        | 書かれたまま                   | [fixture: wardley/accessibility/block-trailing-whitespace]                              |

Db
も数える版の図も空白を持たない図種（上の表で「持たない」と「なし」の図種）では、
整形器は、他の規則と出会う次の場所でも、その空白を書かれたまま残します。
表は、場所ごとに、そこに書かれる形を示します。

| 場所                                   | 書かれた形                                        |
| -------------------------------------- | ------------------------------------------------- |
| テキストの後の、その行で閉じる指令の前 | `x`、空白 2 つ、`%%{init: {}}%%`                  |
| その行で閉じる指令の後の、行末         | `x`、空白 1 つ、`%%{init: {}}%%`、空白 2 つ       |
| 行の規則が無視する `;` の後の、行末    | `style:#x;` と空白 2 つ、`style:#x;;` と空白 2 つ |
| 行の規則が無視する `;` の前            | `style:#x`、空白 2 つ、`;`                        |
| `{` と同じ行のテキストの終わり         | `accDescr {x` と空白 2 つ                         |
| U+2028 や U+2029 の前                  | `a`、空白 2 つ、U+2028、`b`                       |

[fixture: architecture/description-blocks/block-trailing-before-closed-directive]
[fixture: cynefin/description-blocks/block-trailing-before-closed-directive]
[fixture: info/description-blocks/block-trailing-before-closed-directive]
[fixture: packet/description-blocks/block-trailing-before-closed-directive]
[fixture: radar/description-blocks/block-trailing-before-closed-directive]
[fixture: railroad/description-blocks/block-trailing-before-closed-directive]
[fixture: treemap/description-blocks/block-trailing-before-closed-directive]
[fixture: treeview/description-blocks/block-trailing-before-closed-directive]
[fixture: wardley/accessibility/block-trailing-before-closed-directive]
[fixture: architecture/description-blocks/block-trailing-semicolon]
[fixture: cynefin/description-blocks/block-trailing-semicolon]
[fixture: info/description-blocks/block-trailing-semicolon]
[fixture: packet/description-blocks/block-trailing-semicolon]
[fixture: radar/description-blocks/block-trailing-semicolon]
[fixture: railroad/description-blocks/block-trailing-semicolon]
[fixture: treemap/description-blocks/block-trailing-semicolon]
[fixture: treeview/description-blocks/block-trailing-semicolon]
[fixture: wardley/accessibility/block-trailing-semicolon]
[fixture: architecture/description-blocks/block-trailing-text-on-brace-line]
[fixture: cynefin/description-blocks/block-trailing-text-on-brace-line]
[fixture: info/description-blocks/block-trailing-text-on-brace-line]
[fixture: packet/description-blocks/block-trailing-text-on-brace-line]
[fixture: radar/description-blocks/block-trailing-text-on-brace-line]
[fixture: railroad/description-blocks/block-trailing-text-on-brace-line]
[fixture: treemap/description-blocks/block-trailing-text-on-brace-line]
[fixture: treeview/description-blocks/block-trailing-text-on-brace-line]
[fixture: wardley/accessibility/block-trailing-text-on-brace-line]
[test: accessibility blocks: architecture whitespace-before-line-separators-kept]
[test: accessibility blocks: cynefin whitespace-before-line-separators-kept]
[test: accessibility blocks: info whitespace-before-line-separators-kept]
[test: accessibility blocks: packet whitespace-before-line-separators-kept]
[test: accessibility blocks: radar whitespace-before-line-separators-kept]
[test: accessibility blocks: railroad whitespace-before-line-separators-kept]
[test: accessibility blocks: treemap whitespace-before-line-separators-kept]
[test: accessibility blocks: treeview whitespace-before-line-separators-kept]
[test: accessibility blocks: wardley whitespace-before-line-separators-kept]

そのようなブロックのない図種や、
数えるどの版でも mermaid.js がブロックを拒否する図種は、表にありません。
eventmodeling のブロックはヘッダーの行にあり、
整形器は全体を書かれたまま残します。
詳しくは [Description blocks](./eventmodeling.ja.md#description-blocks)
を参照してください。

## スタイルの末尾の空白

`style`、`classDef`、`linkStyle` の文の末尾の空白とタブは取り除きます。
ただし、図がそれらに左右される所では残します。
下の段落と図種の文書が名前を挙げている文がそれです。
最後のスタイルを終えるバックスラッシュの後の空白かタブは、1 文字として残し、
空白だけのスタイルは、書かれたまま残します。

[fixture: flowchart/style-trailing-whitespace/removed]

mermaid.js はそれらを最後のスタイルの末尾に残すので、
ここでは整形が mermaid.js の保存するものを変えます。
これとは別に、
eventmodeling の [データブロック](./eventmodeling.ja.md#data-blocks)
も限定した本文の字下げの変更を認めています。
テストは、CSS が空白として読む末尾の空白、タブ、改ページを除き、
整形器が空白 1 つで印字する所（下を参照）では、`%%` コメントの前の空白、タブ、
改ページの連なりを空白 1 つにしたスタイルを比べます。
agentflow 図の `style` は、
整形器が除く末尾のほかの空白も除いて比べます（下を参照）。
ER 図のスタイルは、末尾で消す U+2028 と U+2029 も除いて比べます。
詳しくは、
[スタイル文の末尾のセミコロン](./er.ja.md#スタイル文の末尾のセミコロン)
を参照してください。
スタイルの末尾にあるそのほかの空白は、そのまま比べます。
U+2028 で終わる class 図のスタイルは、それのないスタイルと違う図に描かれます。

[test: a U+2028 or a U+2029 at the end of a style of a class diagram] [test:
the whitespace of every kind at the end of a style of a node of an agentflow
diagram]

末尾にあるほかの種類の空白（ノーブレークスペース、U+3000、垂直タブ、
バイト順マーク）は、なくすと mermaid.js が違う図を描く所では取り除きません。
CSS は空白、タブ、改ページを空白として読みますが、これらの文字は読みません。
mermaid.js は、図種によって、それらを最後のスタイルの値に残します。
文字のあるテキストとないテキストを、これらの文字と改ページのそれぞれについて、
`style`、`classDef`、`linkStyle` を持つ図種ごとに、
その図種で対象にする版を使い、Chromium で描きました。
図が違ったのは、固定した版を含む版で、class 図の `style`、
クラスの後にある class 図の `classDef`、
flowchart と agentflow 図の `linkStyle` と `classDef`、treemap の `classDef`、
ER 図の `classDef` の垂直タブと改ページです。
対象にする版の別の一部では、flowchart の `style` でも違いました。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
これらの文は、その文字を残します。
class 図、flowchart、agentflow 図は、
その文字で終わる行を書かれたまま印字します。
ER 図は、垂直タブと改ページで終わる行について同じです。
treemap は、`classDef` のスタイルをほかの所と同じように印字し、
その文字をスタイルの後に残します。
行末の改ページは、class 図、flowchart、agentflow 図、treemap では、
CSS で空白なので、図が同じで、例外ではありません。
空白やタブと同じく取り除きますが、その文字を残す文で、
末尾の空白の中に上の文字があるときは別です。
class 図、flowchart、agentflow 図は、そのとき行を、改ページ、空白、
タブも含めて書かれたまま印字します。
`;` で終わらない行の treemap は、改ページを残し、
最後のその文字の後の空白とタブを落とし、その前の連なりは空白 1 つで印字します。
指令の後の空白は書かれたまま残します。
block 図、state 図の `style` と `classDef` と、agentflow 図の `style` は、
その文字がなくても図が同じなので、取り除きます。
agentflow 図の `style` では、12.0.0 と 12.3.0 が、U+2028 と U+2029 も含め、
末尾のどの空白がなくても同じ図を描きます。
requirement 図、use case 図、Venn 図、象限チャートは、
文字のあるテキストを拒否し、ないテキストを受理するので、
mermaid.js が拒否するほかのテキストと同じく、文字を取り除きます。

[test: keeps whitespace other than a space and a tab at the end of a style]
[test: keeps a vertical tab and a form feed at the end of the classDef of an ER diagram]
[test: leaves out a form feed at the end of a style that CSS reads as whitespace]

mermaid.js の line rule は、`style` と `classDef` の行の最後の `;` を取り除き、
指令も取り除きます。
（[`;` を含む行](#-を含む行)を参照）。
そのため、そうした `;` の後や指令の後の文字も、最後のスタイルの末尾にあります。
`style A fill:#f00;` の後にノーブレークスペースがある形と、
`style A fill:red %%{init: {}}%%` の後にそれがある形は、
上と同じ文で書かれたまま残します。
そうした `;` や指令の後の空白とタブは落としますが、
行が書かれたまま残るときは別です。
書かれたまま残るのは、class 図、flowchart、agentflow 図で上の文字を含む行、
treemap でその文字が `;` の後にある行と、
スタイル末尾の空白の中で指令の前か後にある行、
残る別の `;` を含む行です（[`;` を含む行](#-を含む行)を参照）。
残す指令や、無視される最後の `;` の後の空白とタブは、行末の空白です。
書かれたまま残す行を除き、Prettier と同じく取り除く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
treemap でも、`classDef` の末尾にある指令の後の空白、タブ、改ページは、
スタイル末尾の空白の中に上の文字がなければ除きます。
その行のスタイルの内側の空白は、書かれたまま残します。

[test: keeps the whitespace after a `;` and after a directive that the line rule removes]
[test: keeps the whitespace after the character in a line that stays as written]
[test: keeps the whitespace after the last `;` of a line that holds another `;` that stays]
[test: keeps a form feed beside a character that CSS does not read as whitespace in a line that stays as written]
[test: leaves out the whitespace after a directive at the end of the classDef of a treemap]
[test: keeps the whitespace after a directive at the end of the classDef of a treemap where a character that CSS does not read as whitespace is among it or before the directive]

flowchart、swimlane、block 図、treemap、class 図の `style`、
state 図の `classDef` では、最後のスタイルと同じ行の `%%` コメントの間の空白、
タブ、改ページの連続を、別の理由で行を書かれたまま残す場合を除き、
空白 1 つで印字します。
改ページは CSS で空白なので、そこの空白とタブの連続と同じ形にします。
class 図の `classDef` と state 図の `style` は、改ページを残します。
10.9.8 にはそこにその文がなく、別の文の語として描き、
改ページと空白で図が違うからです。

[test: prints a form feed before a comment as one space]
[test: keeps a form feed before a comment where a version that counts reads the text as words]

この末尾の形は、図種ごとに、その図種で対象にする版で描きました。
対象は、class 図と flowchart の `style`、
class 図と flowchart と ER 図の `classDef`、
flowchart と agentflow 図の `linkStyle` です。
それぞれの文について 24 の末尾を用意しました。
文字だけの形、空白、タブ、2 つ目の文字、`;`、指令、コメント、
U+2028 か U+2029 が文字の隣にある形です。
文字のあるテキストとないテキスト、
書かれたテキストと整形したテキストを描きました。
168 のテキストのうち、整形ツールが読むのは 153 です。
そのどれでも、書かれたテキストを描く版で、
整形したテキストが違って描かれることも、拒否されることもありませんでした。

treemap の `classDef` も、その図種で対象にする版で同じように描きました。
1 つか 2 つの文字、`;`、コメント、指令、
行の後の文を組み合わせた 204 のテキストのうち、整形ツールが読むのは 192 で、
127 を変えます。
その 127 のどれでも、整形したテキストは、
書かれたテキストと違って描かれませんでした。
ER 図の `style` と `classDef` は、U+2028、U+2029、ノーブレークスペース、空白、
タブの並びが末尾にあり、その後に `;`、コメント、指令、
文が続く 144 のテキストを描きました。
それを読む版で、整形したテキストの画素が違うことはありませんでした。
コメントかディレクティブが style の行で文字の後に続くとき（`style A fill:red`、
U+2028、U+2029、`%% d`）、mermaid.js が描く SVG は、
その文字をエンティティの箱を囲むグループの style 属性に持ち、
文字のないテキストの SVG は持ちません。
そのため、整形はそこでは文字を残します。
詳しくは [スタイル文の末尾のセミコロン](./er.ja.md#スタイル文の末尾のセミコロン)
を参照してください。

## 同じに描かれるスタイル

flowchart、agentflow、class、state、block、usecase の `style`、`classDef`、
`linkStyle` の文と、treemap の `classDef` の文は、
ER や requirement と同じ形でスタイルを印字します。
スタイルの最初の `:` の前に空白を置かず、値が空でなければ、
後ろに空白を 1 つ置きます。
スタイルの間の `,` の前にも空白を置かず、後ろに空白を 1 つ置きます。
`style A fill :#f00,stroke:  #333` は `style A fill: #f00, stroke: #333`
になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
キーのコロンは、CSS の `color: red` のように、前に空白を置かず、
後ろに空白を 1 つ置きます。
コンマは前に空白を置かず、後ろに 1 つ置きます。
Prettier は CSS の `font-family: a,b` を `font-family: a, b;` と印字します。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
スタイルの語と語の間の空白とタブの連なりは、空白 1 つで印字します（後述）。
swimlane 図のスタイルでは、語と語の間の空白とタブの連続を、`:` の有無によらず、
空白 1 つで印字します。
これは、[規則 1](./printed-form.ja.md#1-記号の横の空白) に従います。
スタイルの語は次々に並ぶ値であり、
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。

[fixture: flowchart/whitespace-between-tokens/style-colon-spaced]
[fixture: flowchart/whitespace-between-tokens/style-colon-empty-value-kept]
[fixture: agentflow/single-space-gaps/style-colon-spaced]
[fixture: class/whitespace-between-tokens/style-colon-spaced]
[fixture: state/whitespace-between-tokens/style-colon-spaced]
[fixture: block/styles/style-colon-spaced]
[fixture: usecase/classes-and-styles/css-colon-padding]
[fixture: treemap/colors/colors-in-lower-case]

mermaid.js はこの空白を Db に残すので、印字したテキストの Db は、
書かれたテキストの Db と違いますが、描かれる図は同じです。
[`styles2Map`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/handDrawnShapeStyles.ts#L44-L51)
は、図形の CSS を作る前に、スタイルの名前と値の前後の空白を取り除きます。
class の図形と flowchart のリンクは、スタイルを CSS の `style` 属性に入れ、
スタイルの末尾のバックスラッシュの後を除き、
`:` や `;` の前後の空白は読まれません（後述）。
それぞれの文について、両方のテキストを mermaid.js 12.3.0 で Chromium に描き、
画素が同じで、
生成された id とその空白を除いた SVG も同じであることを確かめました。
対象は、5 つの図種の `style` と `classDef`、
それに番号か `default` を指定した `linkStyle` のスタイルですが、
次の場合を除きます。

usecase 図も同じ仕組みで図を描きます。
actor、use case、境界、JSON の表のスタイルは、`cssStyles` として図形に届きます。
（[`usecaseDb`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/usecase/usecaseDb.ts#L354-L355)）。
図形は、それらとクラスのスタイルから `styles2String` で CSS を作り、
`styles2Map` を通してスタイルの名前と値の前後の空白を取り除きます。
（[`usecaseEllipse`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/usecaseEllipse.ts#L14)、
[`usecaseActor`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/usecaseActor.ts#L160)、
[`usecaseJsonTable`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/usecaseJsonTable.ts#L62-L63)）。
クラスのスタイルは、その前に前後の空白を取り除きます。
（[`getCompiledStyles`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/usecase/usecaseDb.ts#L118-L135)）。
関係のスタイルは `style` として辺に渡り、path の `style` 属性に入ります。
（[`usecaseDb`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/usecase/usecaseDb.ts#L472-L473)）。
actor に付けた `style A stroke:#d33,fill:#fee` と
`style A   stroke  :  #d33 ,  fill : #fee` の両方のテキストを、use case、境界、
JSON の表に付けたものも含め、mermaid.js 12.3.0 で Chromium に描いたところ、
SVG は同じでした。
actor に付けた `classDef c stroke:#d33,fill:#fee` と
`classDef c stroke: #d33, fill  :  #fee` も同じでした。
関係に付けた `style e1 stroke-width:3px,fill:none` と
`style e1 stroke-width: 3px, fill  :  none`、
それに関係に付けた `classDef` では、画素が同じで、
path の `style` 属性の `:` と `;` の前後の空白を除いた SVG も同じでした。

treemap の `classDef` は、スタイルの末尾の空白、タブ、改ページを落とします。
消す `;` の前でも同じです。
`classDef zz color:red  ` は `classDef zz color: red` と印字します。
mermaid.js はそれらを Db に残しますが、同じ図を描きます。
クラスをノードに付けて描いたところ、画素は同じでした。
CSS が空白として読まない文字は残し、
`;` で終わらない行ではその隣の改ページも残します。
[スタイルの末尾の空白](#スタイルの末尾の空白)を参照してください。

[fixture: treemap/styles/trailing]
[fixture: treemap/styles/trailing-before-semicolon]
[fixture: treemap/trailing-whitespace/style-content]
[test: treemap style terminators dropped with a form feed, a space, and a tab]
[test: leaves out a form feed at the end of a style that CSS reads as whitespace]
[test: keeps a form feed beside a character that CSS does not read as whitespace at the end of the classDef of a treemap]

番号を指定した `linkStyle` は、`,` の後のスタイルが空白で始まるときに、
描かれる図が変わります。
[`updateLink`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L417-L440)
は、リンクのスタイルのどれも `fill` で始まらないときに、`fill:none` を足します。
前に空白があるスタイルは `fill` で始まりません。
`linkStyle 0 stroke:#f00,fill:red` ではリンクが赤で塗られ、
`linkStyle 0 stroke:#f00, fill:red` では mermaid.js が `fill:none`
を足すので塗られません。
そのため、flowchart と agentflow では、`fill-opacity` も含め、
`fill` で始まるスタイルの前に空白があるかないかを保ち、
空白の連続は空白 1 つにします。

[fixture: flowchart/whitespace-between-tokens/link-style-fill-after-comma-kept]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-opacity-after-comma-kept]
[fixture: agentflow/single-space-gaps/link-style-fill-after-comma-kept]
[fixture: agentflow/single-space-gaps/link-style-fill-opacity-after-comma-kept]

この文のほかのスタイルと `linkStyle default` のスタイルは、
`stroke:` で始まるスタイルを除き、1 つの形で印字します（後述）。

[fixture: flowchart/whitespace-between-tokens/link-style-other-after-comma-spaced]
[fixture: flowchart/whitespace-between-tokens/link-style-default-after-comma-spaced]

リンクのスタイルでは、`stroke:` の有無を調べます。
[`insertEdge`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/edges.js#L956-L957)
はリンクのスタイルから `stroke:` を探し、
[`addEdgeMarker`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/edgeMarker.ts#L105-L127)
は矢印の頭をその色にします。
`stroke :` は該当しません。
`linkStyle 0 stroke :#f00` では線が赤で、矢印の頭はテーマの色のままですが、
`linkStyle 0 stroke: #f00` では両方が赤なので、画素が異なります。
`linkStyle default` と、リンクに付けた `classDef` でも同じです。
そのため、flowchart と agentflow の `linkStyle` と `classDef` では、
`stroke` で終わる名前と `:` の間の空白の有無を保ち、
空白の連続は空白 1 つにします。
`linkStyle 0 stroke  :#f00` は `linkStyle 0 stroke : #f00` と印字します。
`style` はノードに適用され、1 つの形で印字します。
`style A stroke :#f00` と `style A stroke: #f00` の画素は同じでした。
ノードのスタイルのプロパティは、名前に 1 つの値を与えるので、
コロンはキーのコロンです。
コロンの前を空けず、後ろに空白を 1 つ置く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: flowchart/whitespace-between-tokens/link-style-stroke-before-colon-kept]
[fixture: flowchart/whitespace-between-tokens/class-def-stroke-before-colon-kept]
[fixture: flowchart/whitespace-between-tokens/style-stroke-before-colon-spaced]
[fixture: agentflow/single-space-gaps/link-style-stroke-before-colon-kept]

usecase 図の `style` と `classDef` は、明示的な id を持つ関係に適用できるため、
どちらもこの空白の有無を保ちます。
`A e1@--> B` の `e1` に `classDef c stroke:#d33` を付けると矢印の頭が赤になり、
`classDef c stroke :#d33` を付けるとテーマの色を保ちます。
`style e1 stroke :#d33` も同じで、画素が異なります。
`style` でも、`stroke` で終わる名前と `:` の間の空白の有無を保ち、
空白の連続は空白 1 つにします。
`style A stroke  :#d33` は `style A stroke : #d33` と印字し、
`style A stroke:#d33` は `style A stroke: #d33` と印字します。

[fixture: usecase/classes-and-styles/css-stroke-before-colon-kept]
[fixture: usecase/classes-and-styles/css-stroke-before-colon-run-collapsed]
[fixture: usecase/classes-and-styles/css-stroke-before-colon-touching]

look が `handDrawn` のときは、リンクのスタイルの先頭も読まれます。
[`insertEdge`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/edges.js#L899)
は、リンクのスタイルのうち、
`stroke:` で始まる最初のもの全体を矢印の頭の色として使い、それ以上は探しません。
前に空白があるスタイルは `stroke:` で始まりません。
この look での `linkStyle 0 fill:none,stroke:#f00` と、
`linkStyle 0 fill:none, stroke:#f00` の画素は同じで、前者の SVG には、
色が `stroke:#f00` の矢印の頭の定義が 1 つ多くありました。
そのため、flowchart と agentflow では、
番号か `default` を指定した `linkStyle` で、
スタイルが `stroke:` で始まるときは、`fill` で始まるスタイルと同じく、
前に空白があるかないかを保ち、空白の連続は空白 1 つにします。

[fixture: flowchart/whitespace-between-tokens/link-style-stroke-after-comma-kept]
[fixture: agentflow/single-space-gaps/link-style-stroke-after-comma-kept]

値が空白だけの `stroke:` も読まれます。
mermaid.js は、最初の `stroke:` の後から `;` までの文字から色を取り、
その文字が空白だけなら、次の `stroke:` を試さず、色を付けません。
`linkStyle 0 stroke: ,stroke:#f00` では矢印の頭がテーマの色を保ち、
`linkStyle 0 stroke:, stroke: #f00` では赤になるので、画素が異なります。
そのため、`linkStyle` のスタイルのうち、名前が `stroke` で終わり、
値が空白とタブだけのものは、その空白も含めて書かれたままにします。
通常ならスタイル文の末尾の空白を落とす文末でも、同じです。
（[スタイルの行末の空白](./flowchart.ja.md#スタイルの行末の空白)）。
その後の `stroke:` で始まるスタイルは、上の規則に従います。
`linkStyle 0 stroke: ,stroke:#f00` は、
`linkStyle 0 stroke: ,stroke: #f00` と印字します。
`classDef` には影響しません。
リンクに付けた `classDef c stroke: ,stroke:#f00` と、
`classDef c stroke:, stroke: #f00` の画素は同じでした。

[fixture: flowchart/whitespace-between-tokens/link-style-blank-stroke-value-kept]
[fixture: flowchart/style-trailing-whitespace/link-style-blank-stroke-value-at-end-kept]
[fixture: agentflow/single-space-gaps/link-style-blank-stroke-value-kept]

flowchart と agentflow の `classDef` では、
バックスラッシュは `,` をエスケープします。
`classDef c fill:a\,b` はスタイル `fill:a,b` です。
そのため、バックスラッシュと `,` の間の空白は残します。
その空白を除くと、11.7.0、11.17.2、12.0.0、12.3.0 で図が変わるからです。
これらの図種の `style` と `linkStyle`、それにほかの図種では、
`,` は必ずスタイルを終え、その前のバックスラッシュは、`,` をエスケープしません。
`style A fill:#f00\,stroke:#00f` は、
`fill:#f00\` と `stroke:#00f` の 2 つのスタイルを持ちます。
バックスラッシュの後で `:` の前にある空白は、どの図種でも残し、
その空白の後ろの空白は除きます。

[fixture: flowchart/whitespace-between-tokens/style-colon-escaped-space-run-dropped]
[fixture: flowchart/whitespace-between-tokens/style-escaped-space-before-comma]
[fixture: flowchart/whitespace-between-tokens/style-backslash-before-comma]
[fixture: agentflow/single-space-gaps/style-escaped-space-before-comma]
[fixture: agentflow/single-space-gaps/style-backslash-before-comma]
[fixture: block/styles/style-backslash-before-comma]
[fixture: class/whitespace-between-tokens/style-backslash-before-comma]
[fixture: state/whitespace-between-tokens/style-backslash-before-comma]

スタイルの末尾のバックスラッシュの後の空白は、mermaid.js が空白を取り除かず、
スタイルを書かれたままつなぐ箇所で読まれます。
リンクのスタイルは、`;` でつないで path の CSS テキストにします。
（[`insertEdge`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/edges.js#L936-L954)）。
`getStylesFromArray` は block 図のノードの `style` に同じ処理を行い、
block arrow と group の形が、それを `style` 属性に入れます。
（[`getStylesFromArray`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/utils.ts#L443-L459)、
[`blockArrow`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/blockArrow.ts#L217)、
[`composite`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/composite.ts#L29)）。
class の `style` では、`classBox` が同じ処理を行い、
各部分の `style` 属性へ入れます。
（[`classBox`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/classBox.ts#L36)）。
適用先のクラスより後に書かれた `classDef` にも、同じ処理を行います。
その場合は、
`defineClass` がスタイルをクラスのスタイルへ書かれたまま足すからです。
（[`defineClass`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/class/classDb.ts#L363-L367)）。
スタイルの末尾のバックスラッシュは後ろの `;` をエスケープし、
その後のスタイルが失われます。
`linkStyle 0 stroke-width:4px\ ,stroke:#0f0` では線が緑で、
`linkStyle 0 stroke-width: 4px\,stroke: #0f0` では黒なので、画素が異なります。
`linkStyle default`、agentflow、block 図の block arrow と group、
class の `style A fill:abc\ ,stroke:green` でも同じ結果です。
class では枠が緑になるかどうかが変わります。
そのため、リンクの番号か `default` を指定した `linkStyle` と、
block 図の `style` と、class 図の `style` と `classDef` で、
バックスラッシュで終わるスタイルは、その後に空白があるかないかを保ち、
空白の連続は最初の 1 文字にします。
通常ならスタイル文の末尾の空白を落とす文末でも、同じです。
（[スタイルの行末の空白](./flowchart.ja.md#スタイルの行末の空白)）。
末尾の 2 つのバックスラッシュは互いにエスケープし、
`linkStyle 0 stroke-width:4px\\ ,stroke:#0f0` と、
その空白がないものの画素は同じだったので、その後の空白は落とします。
ほかのスタイルには影響しません。
ほかの図種の `classDef`、agentflow と state 図のノードの `style`、
block 図のほかの形の `style`、対象にする版の大半での flowchart の `style` です。
mermaid.js がスタイルを使う前に両端の空白を取り除くからです。
（[`getCompiledStyles`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L1156-L1168)、
[`styles2Map`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/handDrawnShapeStyles.ts#L44-L51)）。
両方の書き方の画素は同じでした。
class 図の `classDef` も、適用先のクラスより前に書かれていれば、
両端の空白が取り除かれ、画素は同じでした。
ただし、フォーマッターはその空白を保ちます。
その空白以外は [規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンとコンマの前を空けず、後ろに空白を 1 つ置く形を与え、
`classDef c fill:abc\ ,stroke:green` はクラスより前でも
`classDef c fill: abc\ , stroke: green` と印字されます。
ER、requirement、treemap の図では、スタイルの中のバックスラッシュを拒否します。

[fixture: flowchart/whitespace-between-tokens/link-style-backslash-space-kept]
[fixture: agentflow/single-space-gaps/link-style-backslash-space-kept]
[fixture: flowchart/style-trailing-whitespace/link-style-backslash-at-end-kept]
[fixture: agentflow/trailing-whitespace/link-style-backslash-at-end-kept]
[fixture: block/styles/style-backslash-space-kept]
[fixture: block/styles/style-backslash-at-end-kept]
[fixture: class/whitespace-between-tokens/style-backslash-space-kept]
[fixture: class/whitespace-between-tokens/style-backslash-at-end-kept]
[fixture: flowchart/whitespace-between-tokens/style-backslash-space-kept]
[fixture: agentflow/single-space-gaps/style-backslash-space-dropped]
[fixture: state/whitespace-between-tokens/style-backslash-space-dropped]
[fixture: block/styles/class-def-backslash-space-dropped]
[fixture: class/whitespace-between-tokens/class-def-backslash-space-kept]
[fixture: class/whitespace-between-tokens/class-def-backslash-at-end-kept]
[fixture: class/whitespace-between-tokens/class-def-before-class-backslash-space-kept]

block 図のノードのスタイルの先頭も読まれます。
`getStylesFromArray` は、`color:` か `text-align:` で始まるスタイルを、
ノードのラベルのスタイルに、ほかのスタイルを図形のスタイルに入れます。
（[`getStylesFromArray`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/utils.ts#L443-L459)）。
block arrow の形は、ラベルのスタイルを書かれたまま使います。
（[`blockArrow`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/blockArrow.ts#L205)）。
空白で始まるスタイルや、`color` と `:` の間に空白があるスタイルは、
このようには始まりません。
`style K fill:#ff0,color:red` では block arrow のラベルが赤で、
`style K fill: #ff0, color: red` では黒なので、画素が異なります。
`style K color :red` でも、
ラベルが 2 行の block arrow の `style L fill:#ff0,text-align:left` でも、
同じ結果です。
そのため、block 図の `style` では、
`color:` か `text-align:` で始まるスタイルは、前に空白があるかないかを保ち、
名前 `color` か `text-align` は、`:` との間に空白があるかないかを保ち、
空白の連続は空白 1 つにします。
11.17.2 とそれ以降の対象にする版では、block 図のほかの形は、
スタイルから `styles2String` で、ラベルのスタイルを作り直し、
空白を取り除きます。
それらの形では、両方の書き方の画素は同じでした。
10.9.8 と 11.7.0 は、ほかの形の `style` も、
対象にするどの版も block arrow でするのと同じように、
ラベルのスタイルとして読み、両方の書き方の画素が異なります。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`classDef` では、対象にするどの版でも、両方の書き方の画素は同じでした。

[fixture: block/styles/style-label-styles-kept]
[fixture: block/styles/style-color-plain-node-kept]

対象にする版の一部は flowchart と class 図の `style` も同じように読み、
ほかの版は読みません。
残す版は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の表にあります。
flowchart の `style A fill:#f00,color:white` と
`style A fill: #f00, color: white` は、それらの版では画素が異なり、
ほかの版では SVG が同一でした。
2 行のラベルを持つノードの `text-align:right` と、`color :red` も同じです。
class 図の `text-align:left` も同じです。
前に空白があるスタイルは、`:` の前の空白があってもなくても、
ラベルのスタイルになりません。
`style A fill:#f00, color :red` と `style A fill: #f00, color: red`
は同じに描かれ、`style A fill:#f00,color :red` と、
スタイルの前に空白がある `style A fill: #f00, color: red` も同じに描かれました。
そのため、flowchart と class 図の `style` では、
`color:` か `text-align:` で始まるスタイルは、前に空白があるかないかを保ちます。
flowchart では、
文の最初のスタイルの名前（`color` や `text-align`）と `:`
の間に空白があるかないかを保ち、連続する空白は 1 つにします。
対象にする版の 1 つは、その隙間がない場合にだけラベルのスタイルとして読みます。
`style A color   :red` は `style A color : red` と印字します。
直前の `,` に接し、名前と `:` の間に隙間があるスタイルは、
スタイルの前に空白を置いて印字します。
class 図のスタイルも同じです。
対象にする版の 1 つは、class 図の文の最初のスタイルを、
隙間の有無によらずラベルのスタイルとして読みません。
class 図では、
`style A color :red` と `style A color: red` は同じに描かれました。
swimlane 図をそう読む、対象にする版はなく、
その `style` と `linkStyle` は 1 つの形で印字します。

[fixture: flowchart/whitespace-between-tokens/style-color-touching-kept]
[fixture: flowchart/whitespace-between-tokens/style-text-align-touching-kept]
[fixture: flowchart/whitespace-between-tokens/style-label-name-colon-gap-first-kept]
[fixture: flowchart/whitespace-between-tokens/style-label-name-colon-gap-after-comma-spaced]
[fixture: flowchart/whitespace-between-tokens/style-label-name-colon-gap-after-space-spaced]
[fixture: class/whitespace-between-tokens/style-color-touching-kept]
[fixture: class/whitespace-between-tokens/style-text-align-touching-kept]
[fixture: class/whitespace-between-tokens/style-label-name-colon-gap-after-comma-spaced]
[fixture: class/whitespace-between-tokens/style-label-name-colon-gap-first-spaced]
[fixture: flowchart/whitespace-between-tokens/style-label-name-colon-gap-swimlane-spaced]

辺のスタイルは、辺のラベルのスタイルにも届きます。
flowchart では対象にする版の一部で、swimlane 図では、
それを描くすべての版で届きます。
ラベルのスタイルは辺のスタイルから作り、
flowchart ではその中の最初の `fill:` を、
swimlane 図では最初のスタイルの中の最初の `fill:` を `color:` に置き換えます。
`linkStyle 0 fill:#f00` では辺の文字が赤く、
`linkStyle 0 fill :#f00` では文字の色が変わりません。
ラベルの `style` 属性に、`color` の代わりに `fill` が入るため、
SVG が異なります。
`linkStyle 0 fill:#f00,fill :#0f0` と `linkStyle 0 fill: #f00,fill: #0f0` は、
2 つ目の `fill` が最初ではないので、SVG が同一でした。
そのため、flowchart と swimlane 図の `linkStyle` では、
名前が `fill` で終わるスタイルは、`:` との間に空白があるかないかを残し、
空白の連続は空白 1 つにします。
ただし、ラベルが読まない場合は残しません。
`fill:` を含むスタイルより後のスタイル（行の規則が無視する `;` が語を分割する
`fi;ll:red` も含みます）と、swimlane 図で最初ではないスタイルは、読まれません。
後の `linkStyle` がその番号のすべての辺について置き換える文と、
後の `linkStyle default` が置き換える文も、読まれません。
番号つきの `linkStyle` で、
その前に並ぶ `linkStyle default` のスタイルをラベルが先に読む場合も、
読まれません。
先に読むのは、flowchart では `fill:` を含むスタイル、
swimlane 図ではすべてのスタイルです。
agentflow 図の辺のスタイルは、対象にする版がそう読まないので、
ノードのスタイルと `classDef` のスタイルと同じく 1 つの形で印字します。

[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-kept]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-after-fill-spaced]
[fixture: flowchart/whitespace-between-tokens/link-style-default-fill-split-by-semicolon-spaced]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-replaced-spaced]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-replaced-for-one-link-kept]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-default-fill-spaced]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-swimlane-kept]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-swimlane-not-first-spaced]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-swimlane-default-spaced]
[fixture: flowchart/whitespace-between-tokens/link-style-fill-colon-gap-swimlane-default-kept]
[fixture: agentflow/single-space-gaps/link-style-fill-colon-gap-spaced]

flowchart、agentflow、class、state、block、usecase、treemap、ER、
requirement の図では、`:` のあるスタイルでも、ないスタイルでも、
語と語の間の空白とタブの連続を空白 1 つで印字し、
語と語の間に空白があるかどうかは、書かれたまま残します。
`style A fill   #f00` は `style A fill #f00` と印字し、
`style A fill#f00` はそのままです。
この空白 1 つは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
スタイルの語は続けて並ぶ値で、
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
CSS は連なりを 1 つの空白として読むので、描かれる図は同じですが、
連なりが値の文字になる所は、書かれたまま残します。
文字列（`"…"` や `'…'`）の中、コメント（`/* … */`）の中、`url(` の括弧の中と、
CSS が値の一部として読む、バックスラッシュの後ろのエスケープです。
エスケープは、最大 6 桁の 16 進数字とその直後の空白かタブ 1 文字、
または 16 進数字が続かないときの次の 1 文字です。
そのため、`a\   b` は `a\  b` と印字し、
`Arial\20   Black` は `Arial\20  Black` と印字します。
閉じていない文字列、コメント、`url(` は、スタイルの末尾まで続きます。

[fixture: flowchart/whitespace-between-tokens/style-string-runs-kept]
[fixture: flowchart/whitespace-between-tokens/style-backslash-run-spaced]
[fixture: flowchart/whitespace-between-tokens/style-hex-escape-run-spaced]
[fixture: flowchart/whitespace-between-tokens/style-hex-escape-tab-run-spaced]
[fixture: flowchart/whitespace-between-tokens/style-hex-escape-seven-digits-run-spaced]
[fixture: state/whitespace-between-tokens/style-hex-escape-run-spaced]
[fixture: agentflow/single-space-gaps/style-hex-escape-run-spaced]
[fixture: block/styles/style-hex-escape-run-spaced]
[fixture: state/whitespace-between-tokens/style-string-runs-kept]
[fixture: state/whitespace-between-tokens/style-url-runs-kept]
[fixture: state/whitespace-between-tokens/style-comment-runs-kept]
[fixture: block/styles/style-string-runs-kept]
[fixture: block/styles/style-url-runs-kept]
[fixture: usecase/classes-and-styles/css-string-runs-kept]
[fixture: usecase/classes-and-styles/css-url-runs-kept]
[fixture: class/whitespace-between-tokens/style-url-runs-kept]
[fixture: class/whitespace-between-tokens/style-comment-runs-kept]

mermaid.js は、class 図では `:` のないスタイルの語を、
ER と requirement の図ではすべてのスタイルの単位をつなげて読むため、
そこで Db は変わりません。
`stroke-dasharray: 5   5` と `stroke-dasharray: 5 5` は、
ER と requirement の図では、どちらも `stroke-dasharray:55` と読みます。
ほかの図種と、class 図の `:` のあるスタイルは、`:` の前後の空白と同じように、
空白の連続を Db に残しますが、描かれる図は同じです。
次のそれぞれについて、両方のテキストを、
空白の連続を書かれたままにした形と空白 1 つで印字した形で、
mermaid.js 12.3.0 を使い Chromium に描きました。
画素は同じでした。
生成された id と `style` 属性・`fill` 属性の空白の連続を除くと、
SVG も同じでした。
class 図では、`style A border:2px   solid   red`、`style A font:20px   serif`、
`style A fill:#f00   stroke:blue`、`style A fill:#f00,   x   y`、
語の間をタブで区切った `style A border:2px solid red` と、
クラスに適用した `classDef` です。
flowchart と agentflow の図では、語を持つ `style`、`classDef`、`linkStyle` の、
`:` があるものとないものです。
state と block の図では、同じ値を持ち、連なりの隣に文字列、コメント、
`url(` がある `style` と `classDef` です。
usecase 図では、同じ値を持つ `style` と `classDef` です。
treemap では、`:` と `,` の前後の空白、語の間の連続、文字列、
エスケープされた `,`、末尾の空白を持つ `classDef` です。
このほかに、コーパスとこのパッケージのテストケースの文のうち、
整形でスタイルが変わるものも同じ方法で描きました。
1,355 個のテキストが `style`、`classDef`、`linkStyle` のいずれかを持ちます。
そのうち Db が変わる 769 個では、754 個は画素が同じで、
10 個は整形前も整形後も描けません（mermaid.js がエラーで止まります）。
5 個はアニメーションするリンクを持つユースケース図で、
アニメーションのフレームによって画素が異なりますが、
`style` 属性の空白を除くと SVG は同じです。
コーパス、このパッケージのテストケース、
mermaid.js の文書にある treemap の `classDef` の文で、
整形でスタイルが変わるものも同じ方法で描きました。
78 個のテキストすべてで画素は同じで、`style` 属性の空白を除くと SVG も同じです。
mermaid.js は treemap の各スタイルのテキストを Db に保ち、
描く前に最初の `:` の前のテキストを名前、次の `:` までのテキストを値として取り、
それぞれの前後の空白を取り除きます。
16 進のエスケープがフォント名を決める場合も描きました。
flowchart、state、block、agentflow、swimlane の図で、
`style A font-family:\41   rial,font-size:30px` と、
印字した `font-family: \41  rial, font-size: 30px` の画素は同じですが、
エスケープの後ろの連続をすべて縮めた `\41 rial` は別の図を描きます。
`:` で始まる style は、これらの図と class、ER、requirement の図で、
書かれたままの形と印字した形を描きました。
`:` がバックスラッシュと空白の後ろにある style も同じで、
style の中のバックスラッシュを受け付ける、flowchart、agentflow、swimlane、
state、block の図で描きました。
`style A :  red   x` と `style A : red x`、
`style A fill\   :red   x` と `style A fill\ : red x` の画素は、
それぞれ同じです。

[fixture: treemap/styles/spaced] [fixture: treemap/styles/escaped-comma-spaced]
[fixture: class/whitespace-between-tokens/style-value-words-spaced]
[fixture: class/whitespace-between-tokens/style-words-run-spaced]
[fixture: flowchart/whitespace-between-tokens/style-words-run-spaced]
[fixture: agentflow/single-space-gaps/style-words-run-spaced]
[fixture: state/whitespace-between-tokens/style-words-run-spaced]
[fixture: block/styles/style-words-run-spaced]
[fixture: usecase/classes-and-styles/css-words-run-spaced]
[fixture: er/styles-and-classes/style-words-run-spaced]
[fixture: requirement/styles-and-classes/style-words-run-spaced]
[fixture: class/whitespace-between-tokens/style-words-directive-kept]
[fixture: flowchart/whitespace-between-tokens/style-words-directive-kept]

次の場合は、文を書かれたまま残します。
スタイルが改行か U+2028・U+2029 を含む場合、
文の中の最後のスタイルの終わりより前に、コメントかディレクティブがある場合、
スタイルが全部空白の場合、
行に自分の `;` がある場合です（[`;` を含む行](#-を含む行)を参照してください）。
最後のスタイルの後ろのコメントかディレクティブは、文の一部ではありません。
flowchart、agentflow、class、state、block、usecase の図では、
文は普通に整形します。
`style A fill:red %%{init: {}}%%` は `style A fill: red %%{init: {}}%%`
と印字し、`classDef` も、
flowchart と agentflow の図では `linkStyle` も同じです。
requirement の図でも、ディレクティブの後ろでは同じで、
11.7.0 以降はそこのコメントを拒否します。
ER の図では、11.7.0 以降が、最後のスタイルの後ろのコメントと、
テキストの終わりのディレクティブを拒否し、別の行が続くときのディレクティブは、
前か後ろに空白があれば、文を書かれたまま残し、最後のスタイルに接し、
その行の後ろに空白がなければ、文を普通に整形します。
treemap の図は、コメントの後ろでは文を整形し、ディレクティブの後ろでは、
行末の空白を除いて書かれたまま残します。
詳しくは [スタイルの末尾の空白](#スタイルの末尾の空白) を参照してください。

[fixture: flowchart/whitespace-between-tokens/style-blank-style-kept]
[fixture: flowchart/whitespace-between-tokens/style-colon-escaped-space-kept]
[fixture: flowchart/whitespace-between-tokens/style-comma-beside-directive-kept]
[fixture: flowchart/whitespace-between-tokens/style-comma-with-kept-semicolon-kept]
[fixture: flowchart/style-trailing-whitespace/removed-after-directive]
[fixture: agentflow/single-space-gaps/style-comment-and-directive-after-last-style-formatted]
[fixture: class/whitespace-between-tokens/style-comment-and-directive-after-last-style-formatted]
[fixture: state/whitespace-between-tokens/style-comment-and-directive-after-last-style-formatted]
[fixture: usecase/classes-and-styles/style-comment-and-directive-after-last-style-formatted]
[fixture: requirement/directives/after-statement-at-end-of-line]
[fixture: block/styles/style-comment-and-directive-after-last-style-formatted]
[fixture: flowchart/style-trailing-whitespace/link-style-comment-and-directive-after-last-style-formatted]
[fixture: agentflow/single-space-gaps/link-style-comment-and-directive-after-last-style-formatted]
[fixture: treemap/styles/class-def-comment-after-last-style-formatted]
[fixture: er/styles-and-classes/directive-before-next-line]
[fixture: er/styles-and-classes/directive-touching-last-style]
[fixture: flowchart/whitespace-between-tokens/class-def-comment-and-directive-after-last-style-formatted]
[fixture: requirement/directives/class-def-after-statement-at-end-of-line]
[fixture: treemap/styles/directive-line-kept]
[fixture: flowchart/colors/colors-next-to-comments-and-directives]

テストは、印字したテキストの Db を、
書かれたテキストの Db
からスタイルの余白を戻して比べます（`tests/style-margins.ts` の
`styleDbForFormattingComparison`）。
スタイルが書かれたものと、両端と最初の `:` の前後の空白や、
上の図種での語の間の空白の連続（文字列、コメント、`url(` の中と、
バックスラッシュの後ろのエスケープを除く）だけが違うときは、
書かれた方を採ります。
ほかの違いは、スタイルの語と語の間の空白の有無、文字列、コメント、
`url(` の中の連なりの変化、リンクのスタイルの数や、
リンクにも適用されるスタイルの `stroke` の `:` の前の空白の有無、
`stroke:` で始まるリンクのスタイルの前の空白の有無、
リンクの `stroke` の空白だけの値の中の空白の有無、
mermaid.js が書かれたままつなぐスタイルの末尾で、
バックスラッシュの後に空白があるかないか、
`color:` か `text-align:` で始まる block のスタイルの前や、
その名前と `:` の間の空白の有無も含めて、失敗とします。
対象にする版だけが読む空白と、swimlane 図の辺のスタイルで、
名前が `fill` で終わるものの `:` の前の空白は、この比べ方では確かめません。
比べるのは 1 つのテキストの Db だけだからで、テストケースが確かめます。
固定している mermaid.js の版を上げるときは、これらの種類の文を描き直し、
SVG と画素を比べてから、例外を残します。

## 同じに描かれるキーワードの後のテキスト

Gantt、user journey、timeline、sequence、Venn、C4 の図では、タイトル、
Gantt 図の日付書式と軸の書式を、キーワードの後に空白を 1 つ置き、
テキストの先頭と末尾の空白とタブを除いて印字します。
C4 図の説明 `accDescription` も同じです。
`title   Plan  ` は `title Plan` と印字し、
`dateFormat   YYYY-MM-DD` は `dateFormat YYYY-MM-DD` と印字します。
テキストの中の空白は書かれたままにし、
空白とタブだけのテキストも書かれたままにします。
テキストの先頭と末尾にある、改行しない空白や U+3000 など、
空白とタブ以外の空白文字も書かれたままです。
title と軸の書式の両端からそれらを除くと、対象にするどの版も描画が変わります。
`accDescription` の両端からフォームフィード以外を除くと、
対象にするどの版もアクセシビリティのテキストが変わります。
別名を持つ state の 2 つ目の説明の両端から除くと、
対象にするどの版も既定のレイアウトと、
12.0.0 と 12.3.0 の `dagre` で描画が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
フォームフィードも、title の先頭、Gantt の title の末尾、
Gantt の軸の書式の両端では、除くと対象にするどの版も描画が変わるため残します。
C4 の `accDescription` の両端でも、フォームフィードは残します。
user journey、timeline、sequence、C4 の title の末尾にあるフォームフィードは、
あってもなくても同じに描かれ、書かれたままです。
gantt の日付の書式の末尾と、timeline の行の最後の event の末尾にあると、
描画は対象にするどの版でも同じです。
そこでも書かれたままです。
pie、radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、
treeView、info、railroad、quadrant の図の title は、末尾の空白文字を除き、
先頭の空白文字も、quadrant 図を除いて除きます。
quadrant 図は、後ろにテキストが続く先頭の U+2028 と U+2029 を残し、
先頭のそのほかの空白文字は除きます。
下の最初の表の `\u2028T`、`\u2029T`、`\u2028%%{x}%% T` と、
[行区切り文字](./quadrant.ja.md#行区切り文字)を参照してください。
ディレクティブだけのタイトルは、
quadrant 図でも先頭のそれらを除きます（`\u2028%%{x}%%`。
区切りがディレクティブに接し、後ろに何もなく、タイトルのすぐ後に文が続くか、
そこでテキストが終わるとき）。
ここでいう空白文字は、U+0009〜U+000D、U+0020、U+00A0、U+1680、U+2000〜U+200A、
U+2028、U+2029、U+202F、U+205F、U+3000、U+FEFF で、
`String.prototype.trim`
が除く文字です（[表記](../../spec/docs/common.ja.md#表記)を参照）。
この形は、ディレクティブもコメントもないタイトルに当てはまります。
それらがあるタイトルでは、空白でもタブでもない空白文字を、
下の表のとおりに印字します。
下の表がタイトルが除くとする末尾やディレクティブの前の U+2028 か U+2029 は、
タイトルのすぐ後に文が続くか、
そこでテキストが終わるときに除きます（下の最初の表の前に挙げた 9
つの行を参照）。

timeline の行の最後の event と、別名を持つ state の 2 つ目の説明も、
タイトルと同じように末尾の空白とタブを除きますが、先頭の空白は除きません。
その空白は timeline のコロンをそろえます。
`2020 : e   ` は `2020 : e` と印字し、
`state "d" as A : x   ` は `state "d" as A : x` と印字します。
timeline の行の最後の event と、別名を持つ state の 2 つ目の説明の後では、
空白とタブが行末にあります。
Prettier は、行末に空白を印字しないので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除く形を与えます。

[fixture: timeline/periods-and-events/event-trailing-directive-blanks-dropped]
[fixture: timeline/periods-and-events/event-padding-kept-end-dropped]
[fixture: timeline/periods-and-events/event-end-before-continuation-dropped]
[fixture: state/aliases/second-description-trailing-whitespace-dropped]
[fixture: state/aliases/second-description-trailing-tab-dropped]
[fixture: state/aliases/second-description-kept]
[fixture: state/aliases/second-description-leading-tab-kept]
[test: a no-break space at the end of the last event of a line of a timeline]
[test: a no-break space at the end of the second description of a state with an alias]

timeline の period と、後ろに別のコロンが続く event は、末尾に空白がなければ、
そのコロンの前に空白を 1 つ足します。
`2004: a: b` は `2004 : a : b` と印字します。
period が `title` か `section` の語のときは足しません。
空白を足すと、対象にするどの版でも図が変わるためです。
user journey のタスクの説明は、最初のコロンの前の空白とタブを除きます。
`Make tea : 5: Me` は `Make tea: 5: Me` と印字します。
説明をそろえてコロンの桁をそろえた節は、書かれたままにします。
空白でもタブでもない文字がその中にあるときも、書かれたままにします（`Make tea`、
改行しない空白、`: 5: Me`）。
最初のコロンは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の手順 3 に従います。
mermaid.js の例で数えたタスクのコロンは 10 個すべて前のテキストに接し、
Prettier の `x = { a: 1 };` でキーのコロンが `a` に接する形と同じです。
タイトルのテキストと、同じ行のその後のコメントの間に空白かタブがあれば、
空白 1 つにし、コメントがテキストに接していれば接したままにします。
空白でもタブでもなく、U+2028 でも U+2029 でもない空白文字（改行しない空白、
U+3000、U+2003 など）は、
pie 図を除く Langium の型では空白 1 つにして印字し（radar 図で `T\u3000%% c` は
`T %% c`）、quadrant、Gantt、user journey、timeline、sequence、Venn、
C4 の図では書かれたままにします。
Langium の型の空白 1 つでも、12.3.0 の Db も、対象にするどの版の描画も同じです。
これらの型はタイトルをコメントの前で終えて、
その末尾の空白を落とすからです（radar 図は、`T`、フォームフィード、
`%% c` でも `T %% c` でも、title は `T` です）。
pie 図を書かれたままにするのは、
10.9.8 が `%%` とその後をタイトルの一部として読み、
空白 1 つでは異なるテキストを描くからです。
ほかの 7 つの型は `%%` とその後をタイトルの一部として読むので、
その文字は Db に入り（title は `T`、フォームフィード、`%% c`）、
空白でもタブでもない文字を認める例外はなく、空白 1 つの形は、
この 7 つの型のどれでも、対象にするどの版でも別のテキストか別の形状を描きます。
フォームフィードも同じです。
テキストの後にディレクティブだけが続く場合は、
それぞれの前に空白かタブがあるかないかを保ち、
空白とタブの連続は空白 1 つにします。
最後のディレクティブの後の空白とタブは、
ほかの行末の空白とタブと同じように除くので、その有無で印字は変わりません。
ただし、行のディレクティブのどれかに改行、`;`、U+2028、
U+2029 があるときを除きます（詳しくは
[改行かセミコロンを含むディレクティブ](#改行かセミコロンを含むディレクティブ)
を参照）。
`title T  %%{x}%%  %%{y}%%` も `title T  %%{x}%%  %%{y}%%  ` も
`title T %%{x}%% %%{y}%%` と印字し、
`title T%%{x}%%%%{y}%%  ` は `title T%%{x}%%%%{y}%%` と印字し、
`state "d" as A : x  %%{x}%%  ` は `state "d" as A : x %%{x}%%` と印字します。
mermaid.js はテキストを読む前にディレクティブを除くので、
その周りの空白とタブはテキストの末尾の空白とタブになり、
どのような空白とタブでも同じに描きます。
これは、Gantt、user journey、timeline、sequence、Venn、C4、quadrant、pie、
radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、treeView、
info、railroad の図のタイトル、
それらの図種（この行がない Venn 図を除く）と usecase 図の `accTitle:` と
`accDescr:` の行、mindmap、treeView のノードのテキスト、
ishikawa 図のノードのテキスト（連なりが書かれたままになる場合は除く。
[Inline directives](./ishikawa.ja.md#inline-directives)を参照）、
kanban ボードのカードのテキスト（図が依存する列とカードの id は除く）、
Gantt 図の日付書式と軸の書式、C4 図の `accDescription`、
timeline の行の最後の event と、period およびコロンの前の event が足す空白、
user journey
のタスクの説明（説明にディレクティブがあるタスクは書かれたまま残します。
[タスクのデータ](./journey.ja.md#タスクのデータ)を参照）、
別名を持つ state の 2 つ目の説明に当てはまります。
[mindmap](./mindmap.ja.md#ディレクティブ)
のノードのテキストの末尾のディレクティブは、
前に空白かタブがあれば空白 1 つを置き、接していれば接したままにします。
[kanban](./kanban.ja.md#行末の空白) の、形かデータブロックのあるカードと、
カードのアイコンの行とクラスの行も同じです。
最後のディレクティブの後の空白とタブは、ほかの行末と同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除きます。
日付書式や軸の書式の中の空白とタブの連続は、ディレクティブの前でも、
ないときと同じく、書かれたままにします。
`accTitle:` の値の中の連続は、書かれたままにします。
ブラウザがタイトルをツールチップとして表示し、Gantt、user journey、quadrant、
sequence、usecase の図では、対象にするどの版もその連続を描き、
pie と gitGraph では、対象にする版の一部が描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
テキストを終える最後のディレクティブの前にある、
空白でもタブでもない空白文字（U+00A0 や U+3000 など）は、pie、radar、packet、
architecture、gitGraph、cynefin、treemap、Wardley、treeView、info、
railroad の図のタイトルと、usecase 図の `accTitle:` と `accDescr:` の行で、
空白 1 つに印字します。
usecase 図では、U+2028 と U+2029 も同じです。
`title T`、U+00A0、`%%{x}%%`、空白は `title T %%{x}%%` と印字します。
通常の ASCII の空白を使うと、同じ見た目の改行しない空白が隙間からなくなります。
改行しない空白は普通の空白と同じに見えますが、別の文字です。

[test: pie title: U+00A0 before the directive]
[test: a radar chart: a U+2029 between the text and a directive that ends a title]

Gantt、user journey、timeline、sequence、Venn、C4 の図のタイトルでは、
その文字は書かれたままにします。
前の文の図種が印字する形の ASCII の空白に置き換えると、
対象にするどの版でも mermaid.js がタイトルに描く SVG が変わるためです。

[corpus fixture: gantt/db-axis-format] [test: a whitespace character that is no
space or tab before a comment after the text of a title, in each group] [test: a
radar chart has the same Db with a form feed and with one space before a comment
after the text of a title] [test: the Db of a quadrant chart, a Gantt chart, a
user journey, a timeline, a sequence diagram, a Venn diagram, and a C4 diagram
changes with one space in place of a form feed before a comment after the text
of a title]

改行しない空白、U+3000、U+2003、U+2028、U+2029 は空白でもタブでもなく、
ディレクティブやコメントを含むタイトルは、
図の種類によって同じには印字されません。
表は、各行の書かれたタイトルごとに、
図の種類の群が `title ` の後に印字する形を示します（`\u00a0` は改行しない空白、
`\u3000` は U+3000、`\u2003` は U+2003、`\u2028` は U+2028、`\u2029` は U+2029、
`\u000b` は垂直タブ、`\u000c` はフォームフィード、`\ufeff` は U+FEFF、
`\t` はタブ、「書かれたまま」は書かれたタイトルをそのまま印字することです）。
Langium の型は、pie、radar、packet、architecture、gitGraph、cynefin、treemap、
Wardley、treeView、info、railroad です。
群のどの型も、その列の形を印字します。
「pie 図を除く」と付けた行では、pie 図は表の対象外で、
2 つ目の表の同じ印の付いた行では、
pie 図と gitGraph の `accDescr:` が対象外です。
それらが残す形は、pie の規則に書きます。
`T\u2028`、`T  \u2028`、`T\u2029`、`T\u2028  `、`\u2028%%{x}%%`、
`\u2029%%{x}%%`、`T\u2028%%{x}%%`、`T %%{x}%%\u2028  `、
`T %%{x}%%\u2029  ` の 9 つの行は、タイトルのすぐ後に文が続くか、
そこでテキストが終わるタイトルについてのものです。

| 書かれた形（`title ` の後）    | Langium の型                    | quadrant               | Gantt、journey、timeline、sequence | Venn、C4              |
| ------------------------------ | ------------------------------- | ---------------------- | ---------------------------------- | --------------------- |
| `T  %%{x}%%  `                 | `T %%{x}%%`                     | `T %%{x}%%`            | `T %%{x}%%`                        | `T %%{x}%%`           |
| `T  %%{x}%%  %% c  `           | `T %%{x}%% %% c  `              | `T  %%{x}%%  %% c`     | `T  %%{x}%%  %% c`                 | 書かれたまま          |
| `T %%{x}%%\u00a0`              | 書かれたまま                    | `T %%{x}%%`            | 書かれたまま                       | 書かれたまま          |
| `T %%{x}%%\u3000`              | 書かれたまま                    | `T %%{x}%%`            | 書かれたまま                       | 書かれたまま          |
| `T %%{x}%%\u2003`              | 書かれたまま                    | `T %%{x}%%`            | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%\u00a0T %%{y}%%`       | `%%{x}%%T %%{y}%%`              | `%%{x}%%T %%{y}%%`     | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%\u00a0T %%{y}%%\u00a0` | 書かれたまま                    | `%%{x}%%T %%{y}%%`     | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%\u00a0T %%{y}%% U`     | 書かれたまま                    | `%%{x}%%T %%{y}%% U`   | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%  T  `                 | `%%{x}%%T`                      | `%%{x}%%T`             | `%%{x}%%T`                         | 書かれたまま          |
| `T %%{x}%% U  `                | 書かれたまま                    | `T %%{x}%% U`          | `T %%{x}%% U`                      | 書かれたまま          |
| `T %%{x}%%\u00a0U  `           | 書かれたまま                    | `T %%{x}%%\u00a0U`     | `T %%{x}%%\u00a0U`                 | 書かれたまま          |
| `T %%{x}%%  U  %%{y}%%  `      | 書かれたまま                    | `T %%{x}%%  U %%{y}%%` | `T %%{x}%%  U %%{y}%%`             | 書かれたまま          |
| `T\u00a0%%{x}%%`               | `T %%{x}%%`                     | `T %%{x}%%`            | 書かれたまま                       | 書かれたまま          |
| `T\u3000%%{x}%%`               | `T %%{x}%%`                     | `T %%{x}%%`            | 書かれたまま                       | 書かれたまま          |
| `T\u2003%%{x}%%`               | `T %%{x}%%`                     | `T %%{x}%%`            | 書かれたまま                       | 書かれたまま          |
| `T\t%%{x}%%\t`                 | `T %%{x}%%`                     | `T %%{x}%%`            | `T %%{x}%%`                        | `T %%{x}%%`           |
| `T\u00a0%% c`                  | `T %% c`（pie 図を除く）        | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T  %% c  `                    | `T %% c  `                      | `T %% c`               | `T %% c`                           | `T %% c`              |
| `T %%{x}%% %% c  `             | 書かれたまま                    | `T %%{x}%% %% c`       | `T %%{x}%% %% c`                   | 書かれたまま          |
| `T\u00a0%%{x}%%%% c`           | `T %%{x}%%%% c`（pie 図を除く） | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%  `                    | 書かれたまま                    | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%\t`                    | 書かれたまま                    | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%  %%{y}%%  `           | 書かれたまま                    | `%%{x}%% %%{y}%%`      | 書かれたまま                       | 書かれたまま          |
| `T  %%{x}%%  %%{y}%%  `        | `T %%{x}%% %%{y}%%`             | `T %%{x}%% %%{y}%%`    | `T %%{x}%% %%{y}%%`                | `T %%{x}%% %%{y}%%`   |
| `T  %%{x}%%  %%{y}%%`          | `T %%{x}%% %%{y}%%`             | `T %%{x}%% %%{y}%%`    | `T %%{x}%% %%{y}%%`                | `T %%{x}%% %%{y}%%`   |
| `T%%{x}%%%%{y}%%  `            | `T%%{x}%%%%{y}%%`               | `T%%{x}%%%%{y}%%`      | `T%%{x}%%%%{y}%%`                  | `T%%{x}%%%%{y}%%`     |
| `T %%{x}%%\u2028  `            | 書かれたまま                    | `T %%{x}%%`            | `T %%{x}%%\u2028`                  | 書かれたまま          |
| `T %%{x}%%\u2029  `            | 書かれたまま                    | `T %%{x}%%`            | `T %%{x}%%\u2029`                  | 書かれたまま          |
| `T\u2028%%{x}%%`               | `T %%{x}%%`                     | `T %%{x}%%`            | 書かれたまま                       | 書かれたまま          |
| `T%% c`                        | 書かれたまま                    | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%  %% c  `              | 書かれたまま                    | `%%{x}%%%% c`          | `%%{x}%%%% c`                      | 書かれたまま          |
| `%%{x}%%  %%{y}%%  %% c  `     | 書かれたまま                    | `%%{x}%%%%{y}%%%% c`   | `%%{x}%%%%{y}%%%% c`               | 書かれたまま          |
| `T %% c %%{x}%%`               | 書かれたまま                    | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T %%{x}%%\u00a0%% c`          | 書かれたまま                    | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T  %%{x}%%  %%{y}%%  %% c`    | `T %%{x}%% %%{y}%% %% c`        | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T\t%% c`                      | `T %% c`                        | `T %% c`               | `T %% c`                           | `T %% c`              |
| ` %%{x}%% T`                   | 書かれたまま                    | `%%{x}%%T`             | `%%{x}%%T`                         | 書かれたまま          |
| `\u00a0%%{x}%%`                | `%%{x}%%`                       | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `\u00a0%%{x}%%  `              | 書かれたまま                    | `%%{x}%%`              | `\u00a0%%{x}%%`                    | `\u00a0%%{x}%%`       |
| `\u3000%%{x}%%`                | `%%{x}%%`                       | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `\u2003%%{x}%%`                | `%%{x}%%`                       | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `  %% c  `                     | `%% c  `                        | `%% c`                 | `%% c`                             | `%% c`                |
| `\u00a0%% c`                   | `%% c`                          | `%% c`                 | 書かれたまま                       | 書かれたまま          |
| ` %%{x}%%%% c`                 | `%%{x}%%%% c`                   | `%%{x}%%%% c`          | `%%{x}%%%% c`                      | 書かれたまま          |
| 空白 1 つと `%%{x}%%  %% c  `  | 書かれたまま                    | `%%{x}%%%% c`          | `%%{x}%%%% c`                      | 書かれたまま          |
| `%%{x}%%  %% c `               | 書かれたまま                    | `%%{x}%%%% c`          | `%%{x}%%%% c`                      | 書かれたまま          |
| `T  %% c  %%{x}%%`             | `T %% c  %%{x}%%`               | `T %% c %%{x}%%`       | `T %% c %%{x}%%`                   | `T %% c %%{x}%%`      |
| `T\u3000%% c`                  | `T %% c`（pie 図を除く）        | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T\u2003%% c`                  | `T %% c`（pie 図を除く）        | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T\u000b%% c`                  | `T %% c`（pie 図を除く）        | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T\u000c%% c`                  | `T %% c`（pie 図を除く）        | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T\ufeff%% c`                  | `T %% c`（pie 図を除く）        | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T\u2028`                      | `T`                             | `T`                    | 書かれたまま                       | 書かれたまま          |
| `T  \u2028`                    | `T`                             | `T`                    | 書かれたまま                       | 書かれたまま          |
| `T\u2029`                      | `T`                             | `T`                    | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%\u00a0%% c`            | 書かれたまま                    | `%%{x}%%%% c`          | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%\u3000%% c`            | 書かれたまま                    | `%%{x}%%%% c`          | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%\u2003%% c`            | 書かれたまま                    | `%%{x}%%%% c`          | 書かれたまま                       | 書かれたまま          |
| `%%{x}%%\t%% c`                | 書かれたまま                    | `%%{x}%%%% c`          | `%%{x}%%%% c`                      | 書かれたまま          |
| `\u2028T`                      | `T`                             | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `\u2029T`                      | `T`                             | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `T\u2028  `                    | `T`                             | `T`                    | `T\u2028`                          | `T\u2028`             |
| `\u2028%%{x}%%`                | `%%{x}%%`                       | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `\u2029%%{x}%%`                | `%%{x}%%`                       | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `\u000b%%{x}%%`                | `%%{x}%%`                       | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `\u000c%%{x}%%`                | `%%{x}%%`                       | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `\ufeff%%{x}%%`                | `%%{x}%%`                       | `%%{x}%%`              | 書かれたまま                       | 書かれたまま          |
| `\u2028%%{x}%% T`              | 書かれたまま                    | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `\u2029%%{x}%% T`              | 書かれたまま                    | 書かれたまま           | 書かれたまま                       | 書かれたまま          |
| `\u000cT`                      | `T`                             | `T`                    | 書かれたまま                       | 書かれたまま          |
| `T\u000c`                      | `T`                             | `T`                    | 書かれたまま                       | 書かれたまま          |
| `\u00a0%%{x}%%%% c`            | `%%{x}%%%% c`                   | `%%{x}%%%% c`          | 書かれたまま                       | 書かれたまま          |
| `\u00a0%%{x}%%  %% c  `        | 書かれたまま                    | `%%{x}%%%% c`          | `\u00a0%%{x}%%  %% c`              | 書かれたまま          |
| `%%{x}%%  %% c `               | 書かれたまま                    | `%%{x}%%%% c`          | `%%{x}%%%% c`                      | 書かれたまま          |
| `\t%%{x}%%%% c`                | `%%{x}%%%% c`                   | `%%{x}%%%% c`          | `%%{x}%%%% c`                      | 書かれたまま          |
| `T  %%{init: {a;b}}%%  `       | 書かれたまま                    | `T %%{init: {a;b}}%%`  | `T %%{init: {a;b}}%%`              | `T %%{init: {a;b}}%%` |

[test: Langium types: a U+2028 between the text and a directive that ends a title, in each type]
[test: a radar chart: a U+2028 between the text and a directive that ends a line, with the text ending after it]
[test: a radar chart: a U+2028 and spaces after the last directive of a line, with the text ending after it]
[test: a radar chart: a U+2029 and spaces after the last directive of a line, with the text ending after it]
[test: a radar chart: a U+2028 after the text of a line, with the text ending after it]
[test: a radar chart: spaces and a U+2028 after the text of a line, with the text ending after it]
[test: a radar chart: a U+2029 after the text of a line, with the text ending after it]
[test: a radar chart: a U+2028 and spaces after the text of a line, with the text ending after it]
[test: a radar chart: a U+2028 before a directive that is the whole title, with the text ending after it]
[test: a radar chart: a U+2029 before a directive that is the whole title, with the text ending after it]

Langium の図種では、タイトルのテキストの後の `%%` はコメントを始め、
そのコメントの本文は、中の空白の連なりも含めて、
書かれたまま保ちます（`title T %% c  %%{x}%%` は `c` の後の空白 2
つを保ちます）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。

[fixture: radar/title/title-comment-text-as-written]

ディレクティブだけのタイトル（`%%{x}%%  `、ディレクティブとタブ、
ディレクティブ 2 つと空白）は、quadrant 以外のどの型でも書かれたままです。
quadrant は、最後のディレクティブの後の空白とタブを除きます。
Gantt、user journey、sequence、Venn、C4 では、対象にするどの版も、
ディレクティブの後の空白を除いたタイトルを拒否し、
timeline では別の図を描きます。
そのタイトルの最初のディレクティブの前の、空白でもタブでもなく、
U+2028 でも U+2029 でもない空白文字（`\u00a0%%{x}%%`）は、
ディレクティブの後に何も続かないとき、Langium の型と quadrant では除き、
ほかの型では残します。
ディレクティブに接し、後ろに何もない U+2028 か U+2029（`\u2028%%{x}%%`）も、
タイトルのすぐ後に文が続くか、そこでテキストが終わるとき、
Langium の型と quadrant では同じに除き、ほかの型では残します。
ディレクティブの前に U+2028 か U+2029 があり、
後ろに何もないほかの形は示しません。
そのディレクティブの後にテキストが続くときは、
quadrant 以外のどの型も書かれたままにし、quadrant は、
U+2028 と U+2029 を残して、
そのほかの文字とディレクティブの後の空白を除きます（`\u00a0%%{x}%% T` は
`%%{x}%%T` と印字し、`\u2028%%{x}%% T` は変えません）。
ディレクティブの後にも空白があるとき（`\u00a0%%{x}%%  `）は、
quadrant は文字も空白も除き、Gantt、user journey、timeline、sequence、Venn、
C4 は空白を除いて文字を残し、Langium の型は両方を残します。

コメントだけのタイトル（`  %% c  `）は、
Langium の型ではコメントの後の空白を残して `%% c  ` と印字し、
ほかの型では `%% c` と印字します。
コメントの前の改行しない空白は、Langium の型と quadrant では除き、
ほかの型では残します。

ディレクティブとコメントだけのタイトル（`%%{x}%%  %% c  `、
ディレクティブが 2 つでも同じ）は、quadrant、Gantt、user journey、timeline、
sequence では `%%{x}%%%% c` と印字し、ほかの型では書かれたままです。
この 2 つの形は、対象にするどの版でも同じに描かれます。
コメントがディレクティブに接しているとき、
そのタイトルのディレクティブの前の空白とタブ（` %%{x}%%%% c`）は、
Venn と C4 以外のどの型でも除きます。
ディレクティブとコメントの間に空白があるとき（`%%{x}%%  %% c `）は、
Langium の型、Venn、C4 は書かれたままにし、
ほかの型は `%%{x}%%%% c` と印字します。
そのようなタイトルのディレクティブの前の U+2028 か U+2029 は（`title`、空白、
U+2028、空白、`%%{x}%%%% c`）、コメントがディレクティブに接していても、
間に空白があっても、タイトルを書かれたまま残すか、
ディレクティブとコメントを別の行に移すかが、
タイトルの後に何が続くかで決まります。
次の表は、第 1 列に挙げたタイトルの後の行について、
Langium の型（treeView を除く）、treeView、quadrant、そのほかの型（Gantt、
user journey、timeline、sequence、Venn、C4）の列で示します。
「移す」は、
`title` の後の U+2028 を改行と読んだテキストの印字です（`title` と U+2028 と
`%%{x}%%%% c` は、`title` と、次の行の `%%{x}%%%% c` と印字し、
treeView ではディレクティブを 1 桁目に置き、
ディレクティブの行をそこに置くのと同じです）。
そこに空白があったときは、ディレクティブとコメントの間を空白 1 つにし、
その後の行は通常どおりに印字します。
文のない行は、その後でテキストが終わるものです。
Gantt 図では、最初の空白文字の後に、タイトルのテキストが必要です。
最後の行の `title` の後に、U+2028 とディレクティブとコメントが続く場合は、
U+2028 がそのテキストになります。
ディレクティブとコメントを別の行に移すと、
`title` だけになって mermaid.js が拒否するため、
区切りとディレクティブとコメントを、タイトルの行に残します。
表は、タイトルの行 1 つと、
その後の行のうち第 1 列に書いたものについてのものです。
タイトルの行は、`title`、空白、U+2028 か U+2029 が 1 つ、空白か何もなし、
改行も `;` も U+2028 も U+2029 も含まないディレクティブ、
`;` を含まないコメントで、`%%{x}%%%% c` か `%%{x}%%  %% c  ` の形に書かれ、
ほかには何もないものです。
コメントのないディレクティブのタイトルは、この表の外です。
上の最初の表は、その行 `\u2028%%{x}%%` と `\u2029%%{x}%%` だけを、
文がすぐ後に続くか、そこでテキストが終わるときに示します。
U+2028 か U+2029 を含むほかの形は示しません。
その 2 行の Langium と quadrant の列では、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の、
行の最後の単位の後のディレクティブについての段落により、
最後のディレクティブの前に空白 1 つを置き、行末のその後には何も置きません。

[test: pie title with U+2028 before its only directive and a statement after it]
[test: pie title with U+2029 before its only directive and a statement after it]
[test: pie title with U+2028 before its only directive at the end of the text]
[test: pie title with U+2029 before its only directive at the end of the text]
[test: quadrant title with U+2028 before its only directive at the end of the text]
[test: quadrant title with U+2029 before its only directive at the end of the text]
[test: U+2028 before the directive of a title of directives only]
[test: U+2029 before the directive of a title of directives only]

info は、空行、空白だけの行、
ディレクティブの行の後の文を拒否する（mermaid.js も拒否する）ので、
そこに文を置く行は、ほかの Langium の型について示します。
treemap は、ディレクティブとコメントの間に空白があるとき、第 2 行、第 5 行、
第 9 行で、1 回目と 2 回目でコメントの印字が違うので、印字した形がありません。

[corpus fixture: gantt/lex-title-line-separator-comment-line-end-of-text]
[corpus fixture: gantt/lex-title-at-end]

pie 図では、この表の次のケースで、
ディレクティブとコメントの前に印字する境界を残します。
タイトルの後に何もない場合、空白 3 つの行だけかその後に文がある場合、
先頭の空白の有無を問わずディレクティブの行だけかその後に文がある場合、
ディレクティブとコメントの行がある場合、空行と文がある場合、
コメント行だけかその後に空行と文がある場合です。
U+2028、またはその代わりに印字した LF を ASCII の空白 1 つに変えると、
ディレクティブとコメントが `title` の行に載ります。
対象にする版の mermaid.js に、空白 1 つの形を別の図として描く版があるため、
この境界を残します（詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照）。

[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of spaces, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive after a space, alone or then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of spaces]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: nothing, or an empty line]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a comment line]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive and a comment, with or without a space before it]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: an empty line, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a comment line, an empty line, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive, then a statement]

表の外の次の pie 図のケースも、描画が異なる同じ理由で境界を残します。
ディレクティブが LF を含む場合、U+2028 の前にディレクティブがある場合、
その後にディレクティブ 2 つが接する場合、U+2028 の両側に空白 2 つがあり、
ディレクティブの後のコメントの前に空白 3 つがある場合、
`%%` だけの行と文が続く場合、コメント行 2 つの後でテキストが終わる場合です。
どれも、`title` の行の空白 1 つの形にせず、U+2028、
またはその代わりに印字した LF を残します（詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照）。

[test: pie title: a U+2028 before a directive containing LF and a touching comment]
[test: pie title: a directive before a U+2028 and a directive with a touching comment]
[test: pie title: two spaces around a U+2028 and three before a comment after a directive]
[test: pie title: a U+2028 before two touching directives and a touching comment]
[test: pie title: a U+2028 before a directive and a touching comment, then a bare percent line and a statement]
[test: pie title: a U+2028 before a directive and a touching comment, then two comment lines at the end]

quadrant 図の末尾の行が `title`、空白、U+2028、空白、
`%%{init: {a;b}}%%%% c` のとき、U+2028 を ASCII の空白に変えると、
対象にするどの版も別のタイトルを描きます。
Db のタイトルも空文字列から `%% c` に変わります。
`%%{x}%%%% c` の後に空白 3 つの行が続く場合も、同じ変化になります。
コメントを描画のタイトルにしないため、前者は U+2028 を保ち、
後者はその代わりに改行を印字します。

[test: quadrant title: a U+2028 before a directive containing a semicolon and a touching comment]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of spaces]

C4 と Gantt の入力の末尾の行が `title`、空白、U+2028 が 2 つ、空白、
`%%{x}%%%% c` のとき、印字した形は最初の U+2028 を保ち、
2 つ目の代わりに改行を印字します。
ディレクティブとコメントを ASCII の空白 1 つの後で `title` の行に載せると、
対象にするどの版も別のタイトルを描きます。
Db のタイトルも U+2028 から `%% c` に変わります。
描画のタイトルを保つために、境界を残します。

[test: C4 title: two U+2028 before a directive and a touching comment at the end]
[test: Gantt title: two U+2028 before a directive and a touching comment at the end]

| タイトルの後                                                                   | Langium の型（treeView を除く） | treeView     | quadrant     | そのほかの型 |
| ------------------------------------------------------------------------------ | ------------------------------- | ------------ | ------------ | ------------ |
| 何もなし、または空行                                                           | 移す                            | 移す         | 移す         | 書かれたまま |
| 空行、次に文                                                                   | 移す                            | 書かれたまま | 書かれたまま | 書かれたまま |
| コメント行 `%% z`                                                              | 移す                            | 移す         | 移す         | 書かれたまま |
| コメント行 `%% z` が 1 つか 2 つ（`%% z`、`%% w`）、次に文                     | 書かれたまま                    | 書かれたまま | 書かれたまま | 書かれたまま |
| コメント行 `%% z`、空行、次に文                                                | 移す                            | 書かれたまま | 書かれたまま | 書かれたまま |
| 空白 3 つだけの行                                                              | 書かれたまま                    | 書かれたまま | 移す         | 書かれたまま |
| 空白 3 つだけの行、次に文                                                      | 書かれたまま                    | 書かれたまま | 書かれたまま | 書かれたまま |
| ディレクティブの行 `%%{y}%%`                                                   | 移す                            | 書かれたまま | 書かれたまま | 書かれたまま |
| ディレクティブの行 `%%{y}%%`、次に文                                           | 移す                            | 書かれたまま | 書かれたまま | 書かれたまま |
| 空白の後のディレクティブの行（` %%{y}%%`、単独か、次に文）                     | 書かれたまま                    | 書かれたまま | 書かれたまま | 書かれたまま |
| ディレクティブとコメントの行（`%%{y}%% %% d`、`%%{y}%%%% d`、` %%{y}%% %% d`） | 移す                            | 移す         | 移す         | 書かれたまま |
| ディレクティブとコメントの行、次に文                                           | 書かれたまま                    | 書かれたまま | 書かれたまま | 書かれたまま |
| 文                                                                             | 書かれたまま                    | 書かれたまま | 書かれたまま | 書かれたまま |

タイトルの後にコメント行、ディレクティブとコメントの行、文が続き、
その次に文が続く行（4 番目、12 番目、最後の行）は、
どの列も「書かれたまま」です。
「移す」は mermaid.js にとって別のテキストだからです。
U+2028 の後のディレクティブとコメントは、
コメントの領域を始め（詳しくは
[U+2028 か U+2029 の後のコメント行](#u2028-か-u2029-の後のコメント行) を参照）、
その後のコメント行や、ディレクティブとコメントの行も、それぞれ領域を始めます。
mermaid.js は領域を、それを終える改行ごと除くので、
その後の行はタイトルの行に続きます。
pie 図は、`title`、空白、U+2028、空白、`%%{x}%%%% c`、改行、
`"a": 1` の `"a": 1` をタイトルとして読みます（12.3.0 の Db は title が `"a": 1`
で、スライスがありません）。
ディレクティブとコメントを別の行に置くと、title はなく、
スライス `a` ができます。
radar、treeView、quadrant の図も同じように変わります。
Gantt、user journey、timeline、sequence、Venn、C4 の図は、
どちらの形でもそのテキストがタイトルで、
「移す」はそこから U+2028 を除きます（sequence 図の `\u2028A->>B: x` と
`  A->>B: x`）。
ディレクティブとコメントを独立した行に移すと、
対象にするどの版も pie 図の描画が変わります。
radar 図は 11.7.0、11.17.2、12.0.0、12.3.0 で、treeView は 11.17.2、12.0.0、
12.3.0 で描画が変わります。
quadrant、Gantt、user journey、timeline の図は対象にするどの版も、
sequence 図は 11.7.0、11.17.2、12.0.0、12.3.0 で描画が変わります。
Venn 図と C4 図はディレクティブとコメントを書かれたまま保ちます。

タイトルが書かれたまま残るとき、その次の行も書かれたまま残ります。
文、文の前のコメント行 `%% z`、空白だけの行、ディレクティブの行、
ディレクティブとコメントの行は、書かれた桁のままです。
空白だけの行、ディレクティブの行、
空行の後の文は通常どおりに印字します（文の 2
行目からは通常どおりに字下げします）。
テキストの終わりでは、Gantt、user journey、timeline、sequence、Venn は、
空行を落とし、
文のあるコメント行（`%% z`）とディレクティブとコメントの行は桁を合わせ、
C4 は書かれたまま残します。
Gantt 図では、タイトルの後の行はタイトルのテキストなので、字下げすると、
タイトルの U+2028 とテキストの間に空白が加わり、
対象にするどの版も描画が変わります（`\u2028section S` と `\u2028  section S`）。
user journey、timeline、sequence の図では、
字下げすると対象にするどの版も描画が変わるため、
タイトルの後の行は書かれた桁を保ちます。
Venn 図では、字下げすると 11.17.2、12.0.0、12.3.0 で描画が変わるため、
書かれた桁を保ちます。
C4 図では、字下げすると対象にするどの版も描画が変わるため、
書かれた桁を保ちます。
ほかの型も、その桁のまま印字します。
領域がつなぐ行は、
どれもそう印字するからです（詳しくは
[U+2028 か U+2029 の後のコメント行](#u2028-か-u2029-の後のコメント行) を参照）。

[test: the Db of a diagram changes when the directive and the comment after the
U+2028 of a title go to a line of their own, before a statement] [test: a pie
chart reads the statement after a title with a U+2028 and a comment region as
the title] [test: the Db of a Gantt chart, a user journey, a timeline, a
sequence diagram, a Venn diagram, and a C4 diagram changes when the lines after
a title with a U+2028 and a comment region are indented]

ディレクティブとコメントの間に空白があるときは、何もなし、空行、
コメント行が続いてテキストが終わるとき（第 1 行、第 3 行、第 11 行）、Gantt、
user journey、timeline、sequence、Venn は、
同じ行の何かの後ろにあるコメントの前を空白 1 つにする
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従ってその間を空白 1 つにし、
C4 は空白を残します。
ほかは表のとおりです。
空白でもタブでもなく、U+2028 でも U+2029 でもない空白文字は、
Langium の型と quadrant では除き、ほかの型では残します。
Langium の型と quadrant は、フォームフィードを除きます。
radar 図と quadrant 図では、それを除いても 12.3.0 の Db も、
対象にするどの版の描画も同じです。
改行しない空白でも、radar 図と quadrant 図では、
それを除いても Db も描画も同じです。
Gantt、user journey、timeline、sequence、Venn、C4 の図では、
その文字がタイトルのテキストの先頭になり（Db の title は、
その文字と `%% c` です）、
タイトルの先頭の空白とタブについての例外はそれを認めません。
どの図も、それを除くと別のタイトルを描きます。
フォームフィードでも改行しない空白でも同じです。
コメントの前後に空白があるとき（`\u00a0%%{x}%%  %% c  `）は、Langium の型、
Venn、C4 は書かれたままにし、quadrant は `%%{x}%%%% c` と印字し、Gantt、
user journey、timeline、sequence は、文字とコメントの前の空白を残して、
コメントの後の空白を除きます。
ディレクティブとコメントの間のタブは、quadrant、Gantt、user journey、timeline、
sequence では除き、ほかの型では残し、描画は同じです。
その間の改行しない空白、U+3000、U+2003 は、quadrant では除き、
ほかの型では残します。
Langium の型はそれがあってもなくても同じに描き、Gantt、user journey、timeline、
sequence、Venn、C4 の図は、それがないと別のテキストを描きます。

テキストの後のディレクティブ 2 つとコメント（`T  %%{x}%%  %%{y}%%  %% c`）は、
Langium の型ではそれぞれの前に空白 1 つを置いて印字します。
この形は[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
行の中の何かの後ろのディレクティブはブロックコメントで、
Prettier は `x = a /*c*/ /*d*/` を `x = a; /*c*/ /*d*/` と、
`x = 1;   // c` を `x = 1; // c` と印字します。
12.3.0 の Db も、対象にするどの版の描画も同じです（radar 図は、
どちらの形でも title は `T` です）。
ほかの型は、テキストの後の `%%` をタイトルの一部として読むので、
ディレクティブとコメントの前の空白はテキストの空白で、
12.3.0 の Db がそれを持ちます。
書かれたタイトルは `T`、空白 6 つ、`%% c` です。
[テキスト中の空白の連続](#同じに描かれるテキスト中の空白の連なり)の節は、
ディレクティブやコメントを中に持つテキストを、
書かれたままのテキストに挙げていて、整形器の比べも、
そのようなテキストの連続を戻しません。
ディレクティブとコメントの前の空白の連続は、書かれたまま保ちます。
テキストの後のコメントとその後ろのディレクティブ（`T %% c %%{x}%%`）と、
ディレクティブとコメントの間の改行しない空白（`T %%{x}%%\u00a0%% c`）は、
どの型でも書かれたままです。
テキストに接するコメント（`T%% c`）も同じです。

[test: a whitespace character that is no space or tab before the directive of a title of a directive and a comment only, in each group]
[test: the Db of a radar chart is the same with the form of rule 1 for two directives and a comment, and for a comment with whitespace after it]
[test: the Db of a quadrant chart, a Gantt chart, a user journey, a timeline, a sequence diagram, a Venn diagram, and a C4 diagram changes with the form of rule 1 for two directives and a comment after the text of a title]
[test: the Db of a quadrant chart, a Gantt chart, a user journey, a timeline, a sequence diagram, a Venn diagram, and a C4 diagram changes with the form of rule 1 for a comment with whitespace after it that ends a title]
[test: the Db of a Venn diagram and a C4 diagram is the same without the whitespace after a comment that ends a title]
[test: a radar chart and a quadrant chart have the same Db without a form feed or a no-break space before a directive and a comment that make the whole title]
[test: the Db of a Gantt chart, a sequence diagram, a Venn diagram, and a C4 diagram changes without a form feed or a no-break space before a directive and a comment that make the whole title]

タイトルの末尾のコメントの後に空白があるとき（`T  %%{x}%%  %% c  `）は、
Langium の型では `T %%{x}%% %% c  `、quadrant、Gantt、user journey、timeline、
sequence では `T  %%{x}%%  %% c` と印字し、
Venn と C4 では書かれたままです（最初の表の 2 番目の行）。
quadrant、Gantt、user journey、timeline、sequence は除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)では行の終わりに空白がなく、
タイトルの末尾の空白とタブの例外がその変化を認めます。
Langium の型、Venn、C4 は書かれたまま残します。
ディレクティブの前とコメントの前の連続は、
コメントをタイトルのテキストとして読む型（quadrant、Gantt、user journey、
timeline、sequence、Venn、C4 の図）では残ります。
12.3.0 の Db はそれを持ちます。
Langium の型は、規則 1 のとおり、それぞれの前に空白 1 つを置いて印字します。

ディレクティブのないタイトルの末尾の U+2028 か U+2029 は、その前の空白と一緒に、
Langium の型と quadrant では除き、ほかの型では残します。
これは、タイトルのすぐ後に文が続くか、そこでテキストが終わるときです。
Gantt、user journey、timeline、sequence、C4、Venn の図では、
末尾の U+2028 や U+2029 は、タイトルの値の一部です。
区切りを除くと、その値が変わり、Gantt、user journey、timeline、sequence、
C4 の図では、描画も変わるので、区切りを残します。

テキストのある `accTitle:` と `accDescr:` の行は、次の表のとおりに印字します。
Langium の型は最初の表と同じ形ですが、値の先頭のディレクティブは、
その後ろの文字と一緒に残ります。
ほかの型は表の最後の列のとおりです（Venn 図にはこの行がありません）。
表が `T\t%% c` を `T %% c` と印字する場合の空白 1 つは、
同じ行の何かの後ろにあるコメントの前を空白 1 つにする
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
テキストの後のディレクティブ 2 つとコメント（`T  %%{x}%%  %%{y}%%  %% c`）の
Langium の型の形は、
タイトルと同じく[規則 1](./printed-form.ja.md#1-記号の横の空白)が与え、
どちらの形でも、値は 12.3.0 の Db でも、
対象にするどの版の描画でも `T` です（radar 図）。
コメントの前の U+3000（`T\u3000%% c`）は、
pie 図と gitGraph を除く Langium の型が空白 1 つにして印字します。
Db も描画も同じです。
最後の列は、`T  %%{x}%%  %%{y}%%  %% c` を両方の行で書かれたままにします。
値は `%%` の前の空白を持ちます（`T`、空白 6 つ、`%% c`）。
[テキスト中の空白の連続](#同じに描かれるテキスト中の空白の連なり)の節は、
ディレクティブやコメントを中に持つテキストを、
書かれたままのテキストに挙げています。
連続を書かれたまま保ちます。
`accTitle:` の行の連続も、書かれたまま残ります。
コメントの前の U+3000 は、最後の列では両方の行で書かれたままです。
空白 1 つではアクセシビリティのテキストが変わるからです（timeline
はどちらの行も描かないので当たりません。C4 図は `accTitle:` が設定する、
描かれる title も変わります）。
quadrant 図では、mermaid.js は `%%` とその後ろを、
`accTitle:` と `accDescr:` の値の一部として読みます。
`%%` の前の U+3000 は両方の値で、ASCII の空白に置き換えると、
対象にするどの版もアクセシビリティのテキストが変わるため、書かれたまま保ちます。
同じ位置のタブは `accTitle:` の値で、書かれたまま保ちます。
ブラウザがタイトルをツールチップとして表示し、
対象にするどの版もそのタブを描くからです。
その表の 7 つの行（`T %%{x}%%\u2028  `、`T %%{x}%%\u2029  `、`T\u2028%%{x}%%`、
`T\u2028`、`T  \u2028`、`T\u2029`、`T\u2028  `）は、その行のすぐ後に文が続くか、
そこでテキストが終わるときについてのもので、最初の表の同じ行と同じです。
ディレクティブだけの行は表にありません。
Langium の型は書かれたまま印字します。
mermaid.js は、Gantt、user journey、timeline では拒否し、quadrant、sequence、
C4 では次の行を値として読みます。
C4 では、ディレクティブだけの `accTitle:` の行は `accTitle` を空にし、
次の行が図の title になり（C4 では `accTitle:` が図の title を設定します）、
`accDescr:` の行では次の行が `accDescr` になります。
整形は、次の行を書かれたまま、1 段深く置いて印字します。
ディレクティブとコメントだけで、テキストのない行は、表の最後の行にあります。
最後の列の型は `%%{x}%%%% c` と印字し、Langium の型は書かれたままにします。
書かれた形も印字した形も、対象にするどの版でも同じに描かれます。
quadrant、Gantt、user journey、timeline、sequence、C4 の図では、
これらの行の値の先頭か末尾に、改行しない空白、U+3000、U+2003、U+2028、
U+2029 があってもなくても、
ディレクティブを除いた後の 12.3.0 の Db も描画も同じです。
Gantt、user journey、timeline、sequence、C4 の `title` の両端では、
同じ文字の有無で Db も描画も変わります（user journey、timeline、sequence、
C4 の title の末尾のフォームフィードは、Db を変えますが、描画は変えません）。
そのため、同じ図種の title が残す場合も、最後の列は末尾のそれらを除きます。
先頭では、quadrant、Gantt、user journey、timeline、sequence、C4 の図は、
U+2028 と U+2029 を除くそのような文字を除き、
U+2028 と U+2029 は残します（表の `\u2028T` と `\u2029T`）。
pie 図と gitGraph の `accTitle:` の行は、テキスト、ディレクティブ、
ディレクティブ 2 つ、タブの後にコメントがある行では、
書かれたまま残ります（`T  %%{x}%%  %% c  `、`T`、改行しない空白、`%% c`、
`T  %% c  `、`T`、改行しない空白、`%%{x}%%%% c`、`T  %%{x}%%  %%{y}%%  %% c`、
`T`、タブ、U+3000、U+2003、垂直タブ、フォームフィード、U+FEFF、`%% c`）。
10.9.8 が `%%` とその後ろを title の一部として読み、
その列の形では異なるテキストを描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の pie と gitGraph の行を参照してください。
[Accessibility lines](./pie.ja.md#accessibility-lines)も参照してください。

[corpus fixture: quadrant/db-grid-ideographic-acc-title]
[corpus fixture: quadrant/db-grid-ideographic-acc-descr]
[corpus fixture: quadrant/db-grid-tab-acc-title]
[corpus fixture: quadrant/db-acc-title-comment-kept]
[corpus fixture: quadrant/db-acc-descr-comment-kept]
[test: a whitespace character that is no space or tab before a comment after the text of an accessibility line, in each group]
[test: a radar chart has the same Db for an accTitle: line and an accDescr: line with the form of rule 1 for two directives and a comment and with one space in place of U+3000]
[test: the Db of a quadrant chart, a Gantt chart, a user journey, a timeline, a sequence diagram, and a C4 diagram changes with the form of rule 1 for two directives and a comment after the text of an accDescr: line]
[test: the Db of a quadrant chart, a Gantt chart, a user journey, a timeline, a sequence diagram, and a C4 diagram changes with one space in place of U+3000 before a comment after the text of an accTitle: line and of an accDescr: line]

| 書かれた形（`accTitle: ` か `accDescr: ` の後） | Langium の型                                               | quadrant、Gantt、journey、timeline、sequence、C4  |
| ----------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------- |
| `T  %%{x}%%  `                                  | `T %%{x}%%`                                                | `T %%{x}%%`                                       |
| `T  %%{x}%%  %% c  `                            | `T %%{x}%% %% c  `                                         | `T  %%{x}%%  %% c`                                |
| `T %%{x}%%\u00a0`                               | 書かれたまま                                               | `T %%{x}%%`                                       |
| `T %%{x}%%\u3000`                               | 書かれたまま                                               | `T %%{x}%%`                                       |
| `T %%{x}%%\u2003`                               | 書かれたまま                                               | `T %%{x}%%`                                       |
| `%%{x}%%\u00a0T %%{y}%%`                        | 書かれたまま                                               | `%%{x}%%T %%{y}%%`                                |
| `%%{x}%%\u00a0T %%{y}%%\u00a0`                  | 書かれたまま                                               | `%%{x}%%T %%{y}%%`                                |
| `%%{x}%%\u00a0T %%{y}%% U`                      | 書かれたまま                                               | `%%{x}%%T %%{y}%% U`                              |
| `%%{x}%%  T  `                                  | 書かれたまま                                               | `%%{x}%%T`                                        |
| `T %%{x}%% U  `                                 | 書かれたまま                                               | `T %%{x}%% U`                                     |
| `T %%{x}%%\u00a0U  `                            | 書かれたまま                                               | `T %%{x}%%\u00a0U`                                |
| `T %%{x}%%  U  %%{y}%%  `                       | 書かれたまま                                               | `T %%{x}%%  U %%{y}%%`                            |
| `T\u00a0%%{x}%%`                                | `T %%{x}%%`                                                | `T %%{x}%%`                                       |
| `T\u3000%%{x}%%`                                | `T %%{x}%%`                                                | `T %%{x}%%`                                       |
| `T\u2003%%{x}%%`                                | `T %%{x}%%`                                                | `T %%{x}%%`                                       |
| `T\t%%{x}%%\t`                                  | `T %%{x}%%`                                                | `T %%{x}%%`                                       |
| `T\u00a0%% c`                                   | `T %% c`（pie 図と gitGraph の `accDescr:` を除く）        | 書かれたまま                                      |
| `T  %% c  `                                     | `T %% c  `                                                 | `T  %% c`（`accTitle:`）、`T %% c`（`accDescr:`） |
| `T %%{x}%% %% c  `                              | 書かれたまま                                               | `T %%{x}%% %% c`                                  |
| `T\u00a0%%{x}%%%% c`                            | `T %%{x}%%%% c`（pie 図と gitGraph の `accDescr:` を除く） | 書かれたまま                                      |
| `T %%{x}%%\u2028  `                             | 書かれたまま                                               | `T %%{x}%%`                                       |
| `T %%{x}%%\u2029  `                             | 書かれたまま                                               | `T %%{x}%%`                                       |
| `T\u2028%%{x}%%`                                | `T %%{x}%%`                                                | `T %%{x}%%`                                       |
| `T  %%{x}%%  %%{y}%%  `                         | `T %%{x}%% %%{y}%%`                                        | `T %%{x}%% %%{y}%%`                               |
| `T  %%{x}%%  %%{y}%%`                           | `T %%{x}%% %%{y}%%`                                        | `T %%{x}%% %%{y}%%`                               |
| `T%%{x}%%%%{y}%%  `                             | `T%%{x}%%%%{y}%%`                                          | `T%%{x}%%%%{y}%%`                                 |
| `T%% c`                                         | 書かれたまま                                               | 書かれたまま                                      |
| `T %% c %%{x}%%`                                | 書かれたまま                                               | 書かれたまま                                      |
| `T %%{x}%%\u00a0%% c`                           | 書かれたまま                                               | 書かれたまま                                      |
| `T  %%{x}%%  %%{y}%%  %% c`                     | `T %%{x}%% %%{y}%% %% c`                                   | 書かれたまま                                      |
| `T\t%% c`                                       | `T %% c`                                                   | `T\t%% c`（`accTitle:`）、`T %% c`（`accDescr:`） |
| `T\u3000%% c`                                   | `T %% c`（pie 図と gitGraph の `accDescr:` を除く）        | 書かれたまま                                      |
| `T\u2028`                                       | `T`                                                        | `T`                                               |
| `T  \u2028`                                     | `T`                                                        | `T`                                               |
| `T\u2029`                                       | `T`                                                        | `T`                                               |
| `%%{x}%%  %% c  `                               | 書かれたまま                                               | `%%{x}%%%% c`                                     |
| `%%{x}%%\u00a0%% c`                             | 書かれたまま                                               | `%%{x}%%%% c`                                     |
| `%%{x}%%\u3000%% c`                             | 書かれたまま                                               | `%%{x}%%%% c`                                     |
| `%%{x}%%\u2003%% c`                             | 書かれたまま                                               | `%%{x}%%%% c`                                     |
| `%%{x}%%\t%% c`                                 | 書かれたまま                                               | `%%{x}%%%% c`                                     |
| `T\u2028  `                                     | `T`                                                        | `T`                                               |
| `\u2028T`                                       | `T`                                                        | 書かれたまま                                      |
| `\u2029T`                                       | `T`                                                        | 書かれたまま                                      |

[test: Langium types: a U+2028 between the text and a directive that ends an accessibility line, in each type]
[test: a radar chart: a U+2028 between the text and a directive that ends a line, with the text ending after it]
[test: a radar chart: a U+2028 and spaces after the last directive of a line, with the text ending after it]
[test: a radar chart: a U+2029 and spaces after the last directive of a line, with the text ending after it]
[test: a radar chart: a U+2028 after the text of a line, with the text ending after it]
[test: a radar chart: spaces and a U+2028 after the text of a line, with the text ending after it]
[test: a radar chart: a U+2029 after the text of a line, with the text ending after it]
[test: a radar chart: a U+2028 and spaces after the text of a line, with the text ending after it]

タイトルの中の閉じていないディレクティブは、
[閉じていないディレクティブがつなぐ行](#閉じていないディレクティブがつなぐ行)
のとおりに、後ろのテキストを取り込みます。
後ろに語があれば、次の行にあってもそれが引数になり、
その語より後のテキストはタイトルの行に乗ります。
レーダーチャートの `axis` の後の `a, b` がその例です。
後ろのテキストが語の文字で始まらないとき（円グラフの `"a": 1` など）は、
そのテキストを次の U+2028 か U+2029 まで取り込み、
その後ろのテキストはタイトルの行に乗ります。
その文字がなければ、テキストの残りを取り込みます。
`title T %%{x` と `title T%%{x` は、どの型でも変えません。
次の表は、その前の空白が印字される形を、
タイトルの後に文が続くかどうかで示します。

[test: pie title: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: pie title: U+2029 after the free-text argument of a directive that is not closed, before two lines]

| 書かれた形    | 文が続くとき                                                                                                                                                                     | テキストの末尾                                                                                                                                                                   |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `T  %%{x`     | 空白 1 つ：pie、gitGraph、cynefin、treemap、treeView、info、Gantt、journey、timeline；書かれたまま：radar、packet、architecture、Wardley、railroad、quadrant、sequence、Venn、C4 | 空白 1 つ：pie、radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、treeView、info、railroad、quadrant、Gantt、journey、timeline、sequence、Venn、C4               |
| `T\t%%{x`     | 空白 1 つ：pie、gitGraph、cynefin、treemap、treeView、info、Gantt、journey、timeline；書かれたまま：radar、packet、architecture、Wardley、railroad、quadrant、sequence、Venn、C4 | 空白 1 つ：pie、radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、treeView、info、railroad、quadrant、Gantt、journey、timeline、sequence、Venn、C4               |
| `T\u00a0%%{x` | 空白 1 つ：pie、gitGraph、cynefin、treemap、treeView、info；書かれたまま：radar、packet、architecture、Wardley、railroad、quadrant、Gantt、journey、timeline、sequence、Venn、C4 | 空白 1 つ：pie、radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、treeView、info、railroad、quadrant；書かれたまま：Gantt、journey、timeline、sequence、Venn、C4 |
| `T\u3000%%{x` | 空白 1 つ：pie、gitGraph、cynefin、treemap、treeView、info；書かれたまま：radar、packet、architecture、Wardley、railroad、quadrant、Gantt、journey、timeline、sequence、Venn、C4 | 空白 1 つ：pie、radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、treeView、info、railroad、quadrant；書かれたまま：Gantt、journey、timeline、sequence、Venn、C4 |
| `T\u2003%%{x` | 空白 1 つ：pie、gitGraph、cynefin、treemap、treeView、info；書かれたまま：radar、packet、architecture、Wardley、railroad、quadrant、Gantt、journey、timeline、sequence、Venn、C4 | 空白 1 つ：pie、radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、treeView、info、railroad、quadrant；書かれたまま：Gantt、journey、timeline、sequence、Venn、C4 |
| `T  %%{x  y`  | 空白 1 つ：cynefin、info、Gantt、journey、timeline；書かれたまま：pie、radar、packet、architecture、gitGraph、treemap、Wardley、treeView、railroad、quadrant、sequence、Venn、C4 | 空白 1 つ：pie、radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、treeView、info、railroad、quadrant、Gantt、journey、timeline、sequence、Venn、C4               |

[test: runs and spaces around a directive that ends a title]
[test: a comment and spaces after a directive that ends a title]
[test: a no-break space after the last directive of a title]
[test: U+3000 after the last directive of a title]
[test: U+2003 after the last directive of a title]
[test: a no-break space after a directive that starts a title and before another directive]
[test: a no-break space after a directive that starts a title and after the last directive]
[test: a no-break space after a directive that starts a title and text after the last directive]
[test: spaces after a directive that starts a title]
[test: text after a directive and spaces at the end of a title]
[test: a no-break space after a directive and spaces at the end of a title]
[test: text between two directives and spaces at the end of a title]
[test: a no-break space between the text and a directive that ends a title]
[test: U+3000 between the text and a directive that ends a title]
[test: U+2003 between the text and a directive that ends a title]
[test: a tab before and after the last directive of a title]
[test: a no-break space before a comment after the text of a title]
[test: runs and spaces around a comment after the text of a title]
[test: a comment and spaces after a directive that follows the text of a title]
[test: a no-break space before a directive and a comment after the text of a title]
[test: a directive and spaces only as a title]
[test: a directive and a tab only as a title]
[test: two directives and spaces only as a title]
[test: two directives after the text of a title and spaces]
[test: two directives after the text of a title]
[test: two directives touching after the text of a title and spaces]
[test: U+2028 and spaces after the last directive of a title]
[test: U+2029 and spaces after the last directive of a title]
[test: U+2028 between the text and a directive that ends a title]
[test: a comment touching the text of a title]
[test: a directive and a comment only as a title]
[test: two directives and a comment only as a title]
[test: a comment and then a directive after the text of a title]
[test: a no-break space between a directive and a comment after the text of a title]
[test: two directives and a comment after the text of a title]
[test: a tab before a comment after the text of a title]
[test: a space before a directive that starts a title and text after it]
[test: a no-break space before the directive of a title of directives only]
[test: a no-break space before the directive and spaces after it in a title of directives only]
[test: U+3000 before the directive of a title of directives only]
[test: U+2003 before the directive of a title of directives only]
[test: a comment only as a title, with spaces around it]
[test: a no-break space before a comment only as a title]
[test: a space before a directive and a comment only as a title]
[test: runs around a comment and then a directive after the text of a title]
[test: U+3000 before a comment after the text of a title]
[test: U+2003 before a comment after the text of a title]
[test: a vertical tab before a comment after the text of a title]
[test: a form feed before a comment after the text of a title]
[test: U+FEFF before a comment after the text of a title]
[test: U+2028 at the end of a title]
[test: spaces and U+2028 at the end of a title]
[test: U+2029 at the end of a title]
[test: a no-break space between a directive and a comment only as a title]
[test: U+3000 between a directive and a comment only as a title]
[test: U+2003 between a directive and a comment only as a title]
[test: a tab between a directive and a comment only as a title]
[test: U+2028 at the start of a title] [test: U+2029 at the start of a title]
[test: U+2028 and then spaces at the end of a title]
[test: U+2028 before the directive of a title of directives only]
[test: U+2029 before the directive of a title of directives only]
[test: a vertical tab before the directive of a title of directives only]
[test: a form feed before the directive of a title of directives only]
[test: U+FEFF before the directive of a title of directives only]
[test: U+2028 before a directive that starts a title and text after it]
[test: U+2029 before a directive that starts a title and text after it]
[test: a form feed at the start of a title]
[test: a form feed at the end of a title]
[test: a no-break space before the directive of a title of a directive and a comment only]
[test: a no-break space before the directive of a title of a directive and a comment only, with spaces around the comment]
[test: a space before a directive and spaces around a comment only as a title]
[test: a tab before a directive and a comment only as a title]
[test: a last directive that holds a semicolon, and spaces after it]
[test: runs and spaces around a directive that ends an accessibility line]
[test: a comment and spaces after a directive that ends an accessibility line]
[test: a no-break space after the last directive of an accessibility line]
[test: U+3000 after the last directive of an accessibility line]
[test: U+2003 after the last directive of an accessibility line]
[test: a no-break space after a directive that starts an accessibility line and before another directive]
[test: a no-break space after a directive that starts an accessibility line and after the last directive]
[test: a no-break space after a directive that starts an accessibility line and text after the last directive]
[test: spaces after a directive that starts an accessibility line]
[test: text after a directive and spaces at the end of an accessibility line]
[test: a no-break space after a directive and spaces at the end of an accessibility line]
[test: text between two directives and spaces at the end of an accessibility line]
[test: a no-break space between the text and a directive that ends an accessibility line]
[test: U+3000 between the text and a directive that ends an accessibility line]
[test: U+2003 between the text and a directive that ends an accessibility line]
[test: a tab before and after the last directive of an accessibility line]
[test: a no-break space before a comment after the text of an accessibility line]
[test: runs and spaces around a comment after the text of an accessibility line]
[test: a comment and spaces after a directive that follows the text of an accessibility line]
[test: a no-break space before a directive and a comment after the text of an accessibility line]
[test: U+2028 and spaces after the last directive of an accessibility line]
[test: U+2029 and spaces after the last directive of an accessibility line]
[test: U+2028 between the text and a directive that ends an accessibility line]
[test: two directives after the text of an accessibility line and spaces]
[test: two directives after the text of an accessibility line]
[test: two directives touching after the text of an accessibility line and spaces]
[test: a comment touching the text of an accessibility line]
[test: a comment and then a directive after the text of an accessibility line]
[test: a no-break space between a directive and a comment after the text of an accessibility line]
[test: two directives and a comment after the text of an accessibility line]
[test: a tab before a comment after the text of an accessibility line]
[test: U+3000 before a comment after the text of an accessibility line]
[test: U+2028 at the end of an accessibility line]
[test: spaces and U+2028 at the end of an accessibility line]
[test: U+2029 at the end of an accessibility line]
[test: a directive and a comment only as an accessibility line]
[test: a no-break space between a directive and a comment only as an accessibility line]
[test: U+3000 between a directive and a comment only as an accessibility line]
[test: U+2003 between a directive and a comment only as an accessibility line]
[test: a tab between a directive and a comment only as an accessibility line]
[test: U+2028 and then spaces at the end of an accessibility line]
[test: U+2028 at the start of an accessibility line]
[test: U+2029 at the start of an accessibility line]
[test: a no-break space before the first colon of a task of a user journey]
[test: a tab, a no-break space, and a space before the first colon of a task of a user journey]
[test: the accTitle line of directives only of a C4 diagram]
[test: the accDescr line of directives only of a C4 diagram]
[test: a whitespace character that is no space or tab before the first directive of a title of directives only, in each group]
[test: a whitespace character that is no space or tab at the start of a title, in each group]
[test: a whitespace character that is no space or tab at the end of a title, in each group]
[test: a whitespace character that is no space or tab before a directive that starts a title and text after it, in each group]
[test: a whitespace character that is no space or tab at the start and at the end of an accessibility line, in each group]
[test: a whitespace character that is no space or tab at both ends of a title, in the Langium types and a quadrant chart]
[test: a whitespace character that is no space or tab before a comment after the text of a title, in each group]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: nothing, or an empty line]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: an empty line, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a comment line]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: one comment line or two, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a comment line, an empty line, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of spaces]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of spaces, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive after a space, alone or then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive and a comment, with or without a space before it]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a line of a directive and a comment, then a statement]
[test: U+2028 and U+2029 before the directive of a title of a directive and a comment only, by what follows the title: a statement]
[test: a whitespace character that is no space or tab before the directive of a title of a directive and a comment only, in each group]
[test: a whitespace character that is no space or tab before the directive of a title of a directive and a comment only, with spaces around the comment, in each group]
[test: an accessibility line of directives only stays as written in each type of the Langium grammar]
[fixture: pie/accessibility-lines/acc-title-percent-gap-kept]
[fixture: gitgraph/title-and-common-values/acc-title-percent-gap-kept]
[test: U+2003 before a directive that is not closed in a title, at the end of the text]
[test: U+2003 before a directive that is not closed in a title, before a statement]
[test: U+3000 before a directive that is not closed in a title, at the end of the text]
[test: U+3000 before a directive that is not closed in a title, before a statement]
[test: a directive that is not closed after a space in a title]
[test: a directive that is not closed touching the text of a title]
[test: a no-break space before a directive that is not closed in a title, at the end of the text]
[test: a no-break space before a directive that is not closed in a title, before a statement]
[test: a tab before a directive that is not closed in a title, at the end of the text]
[test: a tab before a directive that is not closed in a title, before a statement]
[test: two spaces before a directive that is not closed and text after it in a title, at the end of the text]
[test: two spaces before a directive that is not closed and text after it in a title, before a statement]
[test: two spaces before a directive that is not closed in a title, at the end of the text]
[test: two spaces before a directive that is not closed in a title, before a statement]

[fixture: ishikawa/trailing-whitespace/directives-end-blanks-dropped]
[test: a no-break space and U+3000 at both ends of the title of
a gantt diagram] [test: a no-break space and U+3000 at both ends of the title of
a user journey diagram]
[test: a no-break space and U+3000 at both ends of the title of
a timeline diagram]
[test: a no-break space and U+3000 at both ends of the title of
a sequence diagram]
[test: a no-break space and U+3000 at both ends of the title of
a Venn diagram] [test: a no-break space and U+3000 at both ends of the title of
a C4 diagram] [test: a no-break space and U+3000 at both ends of the title of
a pie chart] [test: a no-break space and U+3000 at both ends of the title of
a radar chart] [test: a no-break space and U+3000 at both ends of the title of
a packet diagram]
[test: a no-break space and U+3000 at both ends of the title of
an architecture diagram]
[test: a no-break space and U+3000 at both ends of the title of
a gitGraph] [test: a no-break space and U+3000 at both ends of the title of
a cynefin diagram]
[test: a no-break space and U+3000 at both ends of the title of
a treemap] [test: a no-break space and U+3000 at both ends of the title of
a Wardley map] [test: a no-break space and U+3000 at both ends of the title of
a treeView] [test: a no-break space and U+3000 at both ends of the title of
an info diagram] [test: a no-break space and U+3000 at both ends of the title of
a railroad diagram] [test: a no-break space after the last directive of a title]
[test: a no-break space between the text and a directive that ends a title]
[test: U+3000 after the last directive of a title]
[test: U+3000 between the text and a directive that ends a title]
[test: U+2003 between the text and a directive that ends a title]
[test: U+2003 after the last directive of a title]
[test: a tab before and after the last directive of a title]
[test: a no-break space before a comment after the text of a title]
[test: text after a directive and spaces at the end of a title]
[test: a directive that is not closed after a space in a title]
[test: a directive that is not closed touching the text of a title]
[test: a no-break space and U+3000 at both ends of the title of
a quadrant chart] [test: a no-break space at the end of
the date format of a gantt diagram] [test: a no-break space at the end of
the axis format of a gantt diagram] [test: a no-break space at the end of the
last event of a line of a timeline] [test: a no-break space at the end
of the accDescription of a C4 diagram] [test: a no-break space at the end of the
second description of a state with an alias]
[fixture: usecase/direction-and-accessibility/acctitle-trailing-directive-blanks-dropped]
[fixture: treeview/trailing-whitespace/directives-end-blanks-dropped]
[fixture: gantt/settings/format-runs-kept-before-directives]
[fixture: gantt/titles-and-sections/title-two-directives-trailing-blanks-dropped]
[fixture: pie/title/title-directives-end-blanks-dropped]
[fixture: radar/title/title-directives-end-blanks-dropped]
[fixture: packet/title/title-directives-end-blanks-dropped]
[fixture: architecture/title/title-directives-end-blanks-dropped]
[fixture: gitgraph/title-and-common-values/title-directives-end-blanks-dropped]
[fixture: cynefin/title/title-directives-end-blanks-dropped]
[fixture: treemap/title/title-directives-end-blanks-dropped]
[fixture: wardley/title/title-directives-end-blanks-dropped]
[fixture: treeview/title/title-directives-end-blanks-dropped]
[fixture: info/title/title-directives-end-blanks-dropped]
[fixture: railroad/title/title-directives-end-blanks-dropped]
[fixture: pie/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: radar/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: packet/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: architecture/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: gitgraph/title-and-common-values/acc-directives-end-blanks-dropped]
[fixture: cynefin/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: treemap/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: wardley/accessibility/acc-directives-end-blanks-dropped]
[fixture: treeview/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: info/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: railroad/accessibility-lines/acc-directives-end-blanks-dropped]
[fixture: gantt/settings/format-two-directives-trailing-blanks-dropped]
[fixture: journey/titles-and-sections/title-two-directives-trailing-blanks-dropped]
[fixture: timeline/titles-and-sections/title-two-directives-trailing-blanks-dropped]
[fixture: sequence/title/title-two-directives-trailing-blanks-dropped]
[fixture: venn/title/title-two-directives-trailing-blanks-dropped]
[fixture: c4/title-and-accdescription/title-two-directives-trailing-blanks-dropped]
[fixture: c4/title-and-accdescription/description-two-directives-trailing-blanks-dropped]
[fixture: timeline/periods-and-events/event-two-directives-trailing-blanks-dropped]
[fixture: timeline/periods-and-events/space-before-colon-added]
[fixture: timeline/periods-and-events/space-before-colon-keyword-period]
[fixture: state/aliases/second-description-two-directives-trailing-blanks-dropped]
[fixture: gantt/titles-and-sections/title-trailing-directive-blanks-dropped]
[fixture: venn/title/title-trailing-directive-blanks-dropped]
[fixture: c4/title-and-accdescription/title-trailing-directive-blanks-dropped]
[fixture: c4/title-and-accdescription/description-trailing-directive-blanks-dropped]
[fixture: timeline/periods-and-events/event-trailing-directive-blanks-dropped]
[fixture: state/aliases/second-description-trailing-directive-blanks-dropped]
[fixture: gantt/titles-and-sections/title-padding-dropped]
[fixture: gantt/titles-and-sections/title-blank-kept]
[fixture: gantt/settings/format-padding-dropped]
[fixture: gantt/settings/trailing-whitespace-by-setting]
[fixture: gantt/settings/format-blank-kept]
[fixture: journey/titles-and-sections/title-padding-dropped]
[fixture: journey/titles-and-sections/title-blank-kept]
[fixture: journey/titles-and-sections/title-hash-gap-one-space-section-kept]
[fixture: journey/task-data/description-blank-dropped]
[fixture: journey/task-data/description-blank-dropped-per-section]
[fixture: journey/task-data/description-blank-directive-kept]
[fixture: journey/task-data/description-blank-over-lines-kept]
[fixture: journey/task-data/description-padding-space-tab-kept]
[fixture: timeline/titles-and-sections/title-padding-dropped]
[fixture: timeline/titles-and-sections/title-blank-kept]
[fixture: sequence/title/text-padding-dropped]
[fixture: sequence/title/text-padding-dropped-colon]
[fixture: sequence/title/trailing-whitespace-dropped]
[fixture: sequence/title/title-blank-kept]
[fixture: venn/title/text-padding-dropped]
[fixture: venn/title/title-blank-kept]
[fixture: c4/title-and-accdescription/title]
[fixture: c4/title-and-accdescription/accdescription]
[fixture: c4/title-and-accdescription/title-white-only]

書かれたままになるテキストは、
同じに描かれるテキスト中の空白の連なりの
[節](#同じに描かれるテキスト中の空白の連なり)が定めます。
Gantt 図、ユーザージャーニー、タイムライン、シーケンス図、Venn 図、
C4 図のタイトル、C4 図の `accDescription`、ishikawa 図のリテラルでは、
そのテキストは、最後のディレクティブの後の空白の有無で、
行の印字が同じになりません。
mermaid.js は行の最後のディレクティブを、
後に空白が続くときだけテキストの一部として読むためです。
空白が続かないときは、テキストがディレクティブの前で終わり、
その前の隙間を書かれたままにします。
空白が続くときは、ディレクティブがテキストの一部になり、
その前の隙間を空白 1 つにします。
上の節が書かれたままになる理由として挙げるものは、どれもこの形にします。
次は例です。
`<`: `title A  <b  %%{z}%%` はそのまま印字し、
`title A  <b  %%{z}%%  ` は `title A  <b %%{z}%%` と印字します。
行の規則が無視する `;`: Gantt 図とタイムラインの
`title style:#x;  b  C  %%{z}%%`。
フロントマターかディレクティブが
[`white-space`](#同じに描かれるテキスト中の空白の連なり) を宣言する図:
ユーザージャーニーのタイトル（`title A  b  %%{z}%%`）、Gantt 図のタイトル、
ishikawa 図のリテラル。
単語の間のディレクティブ: Gantt 図、ユーザージャーニー、タイムライン、
シーケンス図のタイトル。
テキストの中の U+2028 か U+2029: ここに挙げた行のうち ishikawa
図のリテラルを除く行。
シーケンス図のタイトルでは、
テキストの前にあるディレクティブがテキストの中にあります。
mermaid.js がこのタイトルをキーワードから読むためで、
そのディレクティブの後のテキストは、それだけでは書かれたままになりません。
`title %%{x}%%  A  b  %%{z}%%` は `title %%{x}%%A  b  %%{z}%%` と印字します。
最後のディレクティブの後に空白が続くときは、
その前の空白とタブの連なりも空白 1 つにして、
`title %%{x}%%  A  b  %%{z}%%  ` を `title %%{x}%%A b %%{z}%%` と印字します。
改行を含み、テキストを終えるディレクティブは、
後に空白が続くときだけテキストの一部になり、
そのときだけテキストを書かれたままにします。
`title A  b  %%{init: {`、改行、`}}%%` は `title A b %%{init: {`、改行、
`}}%%` と印字し、`}}%%` の後に空白が続くときは、
テキスト全体を書かれたままにします。
Venn 図のタイトルと ishikawa 図のリテラルは、空白が続くときも続かないときも、
前の形でテキストを印字します。

[fixture: gantt/titles-and-sections/title-angle-text-gap-kept]
[fixture: gantt/titles-and-sections/title-angle-text-blanks-gap-one-space]
[fixture: journey/titles-and-sections/title-angle-text-gap-kept]
[fixture: journey/titles-and-sections/title-angle-text-blanks-gap-one-space]
[fixture: timeline/titles-and-sections/title-angle-text-gap-kept]
[fixture: timeline/titles-and-sections/title-angle-text-blanks-gap-one-space]
[fixture: sequence/title/title-angle-text-gap-kept]
[fixture: sequence/title/title-angle-text-blanks-gap-one-space]
[fixture: venn/title/title-angle-text-gap-kept]
[fixture: venn/title/title-angle-text-blanks-gap-one-space]
[fixture: c4/title-and-accdescription/title-angle-text-gap-kept]
[fixture: c4/title-and-accdescription/title-angle-text-blanks-gap-one-space]
[fixture: c4/title-and-accdescription/description-angle-text-gap-kept]
[fixture: c4/title-and-accdescription/description-angle-text-blanks-gap-one-space]
[fixture: ishikawa/trailing-whitespace/directive-after-angle-text-gap-kept]
[fixture: ishikawa/trailing-whitespace/directive-after-angle-text-blanks-gap-one-space]
[fixture: ishikawa/trailing-whitespace/directive-after-white-space-text-gap-kept]
[fixture: ishikawa/trailing-whitespace/directive-after-white-space-text-blanks-gap-one-space]
[fixture: gantt/titles-and-sections/title-white-space-text-gap-kept]
[fixture: gantt/titles-and-sections/title-white-space-text-blanks-gap-one-space]
[fixture: gantt/titles-and-sections/title-between-words-directive-gap-kept]
[fixture: gantt/titles-and-sections/title-between-words-directive-blanks-gap-one-space]
[fixture: journey/titles-and-sections/title-between-words-directive-gap-kept]
[fixture: journey/titles-and-sections/title-between-words-directive-blanks-gap-one-space]
[fixture: timeline/titles-and-sections/title-between-words-directive-gap-kept]
[fixture: timeline/titles-and-sections/title-between-words-directive-blanks-gap-one-space]
[fixture: sequence/title/title-between-words-directive-gap-kept]
[fixture: sequence/title/title-between-words-directive-blanks-gap-one-space]
[fixture: sequence/title/title-leading-directive-gap-kept]
[fixture: sequence/title/title-leading-directive-blanks-gap-one-space]
[fixture: gantt/titles-and-sections/title-ending-line-break-directive-runs-collapsed]
[fixture: gantt/titles-and-sections/title-ending-line-break-directive-blanks-kept]
[fixture: journey/titles-and-sections/title-ending-line-break-directive-runs-collapsed]
[fixture: journey/titles-and-sections/title-ending-line-break-directive-blanks-kept]
[fixture: timeline/titles-and-sections/title-unclosed-ending-directive-runs-collapsed]
[fixture: timeline/titles-and-sections/title-ending-line-break-directive-runs-collapsed]
[fixture: timeline/titles-and-sections/title-ending-line-break-directive-blanks-kept]
[fixture: sequence/title/title-ending-line-break-directive-runs-collapsed]
[fixture: sequence/title/title-ending-line-break-directive-blanks-kept]
[fixture: c4/title-and-accdescription/title-ending-line-break-directive-runs-collapsed]
[fixture: c4/title-and-accdescription/title-ending-line-break-directive-blanks-kept]
[fixture: c4/title-and-accdescription/description-ending-line-break-directive-runs-collapsed]
[fixture: c4/title-and-accdescription/description-ending-line-break-directive-blanks-kept]
[test: Gantt title with a U+2028 in its text and a directive at its end, no blanks after the directive]
[test: Gantt title with a U+2028 in its text and a directive at its end, two spaces after the directive]
[test: journey title with a U+2028 in its text and a directive at its end, no blanks after the directive]
[test: journey title with a U+2028 in its text and a directive at its end, two spaces after the directive]
[test: timeline title with a U+2028 in its text and a directive at its end, no blanks after the directive]
[test: timeline title with a U+2028 in its text and a directive at its end, two spaces after the directive]
[test: sequence title with a U+2028 in its text and a directive at its end, no blanks after the directive]
[test: sequence title with a U+2028 in its text and a directive at its end, two spaces after the directive]
[test: Venn title with a U+2028 in its text and a directive at its end, no blanks after the directive]
[test: Venn title with a U+2028 in its text and a directive at its end, two spaces after the directive]
[test: C4 title with a U+2028 in its text and a directive at its end, no blanks after the directive]
[test: C4 title with a U+2028 in its text and a directive at its end, two spaces after the directive]
[test: C4 accDescription with a U+2028 in its text and a directive at its end, no blanks after the directive]
[test: C4 accDescription with a U+2028 in its text and a directive at its end, two spaces after the directive]
[fixture: gantt/titles-and-sections/title-two-ignored-semicolons-gap-kept]
[fixture: gantt/titles-and-sections/title-ignored-semicolon-gap-kept]
[fixture: gantt/titles-and-sections/title-two-ignored-semicolons-blanks-gap-one-space]
[fixture: gantt/titles-and-sections/title-ignored-semicolon-blanks-gap-one-space]
[fixture: timeline/titles-and-sections/title-ignored-semicolon-gap-kept]
[fixture: timeline/titles-and-sections/title-ignored-semicolon-blanks-gap-one-space]
[fixture: journey/titles-and-sections/title-white-space-text-gap-kept]
[fixture: journey/titles-and-sections/title-white-space-text-blanks-gap-one-space]
[fixture: sequence/title/title-leading-directive-inner-run-gap-kept]
[fixture: sequence/title/title-leading-directive-inner-run-blanks-runs-collapsed]
[fixture: venn/title/title-ending-line-break-directive-blanks-runs-collapsed]
[fixture: ishikawa/trailing-whitespace/directive-lines-end-blanks-dropped]
[test: Gantt title with a U+2029 in its text and a directive at its end, no blanks after the directive]
[test: Gantt title with a U+2029 in its text and a directive at its end, two spaces after the directive]
[test: journey title with a U+2029 in its text and a directive at its end, no blanks after the directive]
[test: journey title with a U+2029 in its text and a directive at its end, two spaces after the directive]
[test: timeline title with a U+2029 in its text and a directive at its end, no blanks after the directive]
[test: timeline title with a U+2029 in its text and a directive at its end, two spaces after the directive]
[test: sequence title with a U+2029 in its text and a directive at its end, no blanks after the directive]
[test: sequence title with a U+2029 in its text and a directive at its end, two spaces after the directive]
[test: Venn title with a U+2029 in its text and a directive at its end, no blanks after the directive]
[test: Venn title with a U+2029 in its text and a directive at its end, two spaces after the directive]
[test: C4 title with a U+2029 in its text and a directive at its end, no blanks after the directive]
[test: C4 title with a U+2029 in its text and a directive at its end, two spaces after the directive]
[test: C4 accDescription with a U+2029 in its text and a directive at its end, no blanks after the directive]
[test: C4 accDescription with a U+2029 in its text and a directive at its end, two spaces after the directive]

pie、radar、packet、architecture、gitGraph、cynefin、treemap、Wardley、
treeView、info、railroad の図の `title`、`accTitle:`、`accDescr:` の行と、
usecase の図の `accTitle:`、`accDescr:` の行は、
最後のディレクティブの前の空白の連続を、
どんな空白を含んでいても空白 1 つに印字します。
U+00A0、U+3000、改ページなども同じで、
そのディレクティブの後に空白とタブがあってもなくても同じです。
`title T`、U+00A0、`%%{x}%%` は `title T %%{x}%%` と印字し、
ディレクティブの後に空白が 2 つ続く同じ行も同じ形になります。
これは、ディレクティブの間と最後のディレクティブの後に、
空白とタブだけがあるときに当てはまります。
usecase の図では、U+2028 や U+2029 を含む、
あらゆる空白だけがあるときに当てはまります。
`accTitle: T`、U+2028、`%%{x}%%` は `accTitle: T %%{x}%%` と印字します。
usecase 以外の、ここに挙げた図種では、この連なりの中の U+2028 と U+2029 は、
行のどのディレクティブも U+2028 や U+2029 に切られていないとき、例外です。
引数の中の U+2028 か U+2029 でディレクティブが終わり、`%%{init: {`、U+2028、
`}}%%` の `}}%%` のように、後ろがテキストに残ることを、切られると言います。
最後のディレクティブの後に空白もタブもなく、
2 つのディレクティブの間にも空白かタブがないときに限って、空白 1 つに印字し、
あるときは、行を書かれたままにします。
`title T`、U+2028、`%%{x}%%` は `title T %%{x}%%` と印字し、
ディレクティブの後に空白が 2 つ続く同じ行は、そのまま印字します。
usecase 以外の、ここに挙げた図種では、U+2028 か U+2029 が切るディレクティブは、
行のどこにあっても、行を書かれたままにします。
usecase 以外の、ここに挙げた図種では、中に改行か `;` があるディレクティブは、
行のどのディレクティブも U+2028 や U+2029 に切られていないとき、
後ろに空白かタブをはさんで別のディレクティブが続くなら、
行を書かれたままにします。
続かないときは、最後のディレクティブの後に空白もタブもないときに限って、
上のとおりに印字し、
あるときは書かれたままにします（詳しくは
[改行かセミコロンを含むディレクティブ](#改行かセミコロンを含むディレクティブ)
を参照）。
`title T`、U+00A0、`%%{init: {a;b}}%%` は `title T %%{init: {a;b}}%%` と印字し、
ディレクティブの後に空白が 2 つ続く同じ行は、そのまま印字します。
U+2028 か U+2029 を含み、`}%%` が閉じるディレクティブは、`%%{x`、U+2028、
`y}%%` のように、それに切られていません。
usecase 以外の、ここに挙げた図種では、行に切られたディレクティブも、
改行か `;` を含むディレクティブもないとき、そのディレクティブは、
切られたものと同じく、行を書かれたままにします。
ただし、行の最後のディレクティブか、それに接するディレクティブで、
後ろに空白もタブもないときは、普通のディレクティブです。
`title T`、空白 2 つ、そのディレクティブは `title T %%{x`、U+2028、
`y}%%` と印字し、ディレクティブの後に空白が 2 つ続く同じ行は、
そのまま印字します。
usecase の図では、最後のディレクティブが U+2028 か U+2029 に切られているとき、
ディレクティブの前の連なりを書かれたままにし、
最後のディレクティブの後の空白とタブは除きます。
`accTitle: T`、U+00A0、`%%{init: {`、U+2028、`}}%%` は、そのまま印字します。
usecase 以外の、ここに挙げた図種で、
2 つのディレクティブの間か最後のディレクティブの後に、
空白とタブ以外の空白があるときは、その後の空白とタブも含めて、
書かれたままにします。
`title T`、空白、`%%{x}%%`、U+00A0、`%%{y}%%`、空白はそのまま印字し、`title T`、
空白、`%%{x}%%`、U+00A0、空白もそのまま印字します。
接するディレクティブは、1 つのディレクティブとして数えます。
`title T`、U+00A0、`%%{x}%%`、`%%{y}%%` は `title T %%{x}%%%%{y}%%` と印字し、
最後の後に空白とタブがあってもなくても同じです。
空白かタブをはさんで別のディレクティブが続くディレクティブの前の連なりは、
空白とタブ以外の空白を書かれたままにします。
U+0085 は mermaid.js にとって空白ではないので、書かれたままです。
`title T`、U+00A0、`%%{x}%%`、空白、`%%{y}%%` は、そのまま印字します。
Wardley の図と railroad の図では、ディレクティブの中に `;` があり、
行のどのディレクティブも U+2028 や U+2029 に切られていないとき、代わりに、行を、
そのディレクティブが行のどこにあっても、ディレクティブの前と間の連なりが何でも、
書かれたままにします。
ただし、U+2028 か U+2029 で終わる、ディレクティブの前の連なりは、
上で述べたとおりに印字します。
`title T`、U+00A0、`%%{init: {a;b}}%%` は、そのまま印字します。

ここに挙げた図種は、この段落が印字を変えるものです。
これらは、mermaid.js が行のテキストの末尾の空白を、どんな空白でも、
あってもなくても同じに描く図種です。
これらの行の書かれたテキストと印字したテキストを、
その図種の[対象にする版](#対象にする-mermaidjs-の版)で描きました。
どの図種でも、ディレクティブの前に U+00A0、U+3000、U+2003、改ページ、U+000B、
U+FEFF、U+1680、U+202F を置き、pie、radar、treemap、usecase の図では、
U+2000 から U+200A、U+205F、U+0085、空白と U+00A0 の連なり、
タブと U+00A0 の連なりも置きました。
どの図種でも U+2028 と U+2029 を置き、usecase の図を除くどの図種でも、
`;` を含むディレクティブ（`%%{init: {a;b}}%%`）の前にも置きました。
Wardley の図、railroad の図、usecase の図を除くどの図種の `title` でも、
`;` か改行を含むディレクティブの前に U+00A0 と U+3000 を置きました。
Wardley の図と railroad の図の 3 つの行では、
`;` を含むディレクティブの前に U+00A0 と U+2028 の連なりを置きました。
usecase の図の 2 つの行では、
U+2028 が切るディレクティブの前に U+00A0 か空白 2 つを置き、
後ろに空白 2 つを置きました。
U+2028 か U+2029 を含み、
`}%%` が閉じるディレクティブの前に U+00A0 か空白 2 つを置き、
後ろには何も置かない形を、usecase の図を除くどの図種の `title` と、
usecase の図の `accTitle:` の行でも描きました。
pie と radar の図では、そのディレクティブの前か後ろに、
接する普通のディレクティブを置いた形も描きました。
usecase の図では、2 つのディレクティブの間の U+00A0 も置きました。
pie、radar、info、treemap、usecase の図では、
接する 2 つと 3 つのディレクティブの前に、U+00A0、U+3000、
タブと U+00A0 の連なり（usecase の図では U+2028 も）を置き、pie、radar、info、
treemap の図では U+2028 と U+2029 も置きました。
テキストを受け入れるすべての版で、Db も SVG も同じでした。
10.9.8 は、info 図と gitGraph のタイトルの、どちらのテキストも拒否します。
タイトルの中の U+00A0 は描かれます。
pie と radar の図では、同じ 2 つのテキストが、そこでは違います。

[test: radar title: U+00A0 before the directive]
[test: architecture title: U+00A0 before the directive]
[test: wardley title: U+00A0 before the directive]
[test: pie title: U+00A0 before the directive]
[test: info title: U+00A0 before the directive]
[test: packet title: U+00A0 before the directive]
[test: gitGraph title: U+00A0 before the directive]
[test: treemap title: U+00A0 before the directive]
[test: treeView title: U+00A0 before the directive]
[test: cynefin title: U+00A0 before the directive]
[test: railroad title: U+00A0 before the directive]
[test: pie accTitle: U+00A0 before the directive]
[test: pie accDescr: U+00A0 before the directive]
[test: pie title: U+3000 before the directive]
[test: pie title: U+2003 before the directive]
[test: pie title: U+000C before the directive]
[test: pie title: U+FEFF before the directive]
[test: pie title: U+000B before the directive]
[test: pie title: U+1680 before the directive]
[test: pie title: U+202F before the directive]
[test: pie title: a space and U+00A0 before the directive]
[test: pie title: U+00A0 and a space before the directive]
[test: pie title: a tab and U+00A0 before the directive]
[test: pie title: U+00A0 before the first of two directives, a space between them]
[test: pie title: U+0085 before the directive is no whitespace]
[test: usecase accTitle: U+00A0 before the directive]
[test: usecase accDescr: U+00A0 before the directive]
[test: usecase accTitle: U+00A0 between two directives]
[test: usecase accTitle: U+00A0 before, between and after two directives]
[test: usecase accTitle: U+00A0 before the first of two directives, a space between them]
[test: radar accTitle: U+00A0 before the directive]
[test: radar accDescr: U+00A0 before the directive]
[test: architecture accTitle: U+00A0 before the directive]
[test: architecture accDescr: U+00A0 before the directive]
[test: wardley accTitle: U+00A0 before the directive]
[test: wardley accDescr: U+00A0 before the directive]
[test: info accTitle: U+00A0 before the directive]
[test: info accDescr: U+00A0 before the directive]
[test: packet accTitle: U+00A0 before the directive]
[test: packet accDescr: U+00A0 before the directive]
[test: gitGraph accTitle: U+00A0 before the directive]
[test: gitGraph accDescr: U+00A0 before the directive]
[test: treemap accTitle: U+00A0 before the directive]
[test: treemap accDescr: U+00A0 before the directive]
[test: treeView accTitle: U+00A0 before the directive]
[test: treeView accDescr: U+00A0 before the directive]
[test: cynefin accTitle: U+00A0 before the directive]
[test: cynefin accDescr: U+00A0 before the directive]
[test: railroad accTitle: U+00A0 before the directive]
[test: railroad accDescr: U+00A0 before the directive]
[test: usecase accTitle: U+2028 before the directive]
[test: usecase accTitle: U+2029 before the directive]
[test: usecase accDescr: U+2028 before the directive]
[test: usecase accTitle: U+00A0 and U+2028 before the directive]
[test: usecase accTitle: a space, U+2028, and a space before the directive]
[test: usecase accTitle: U+2028 between two directives]
[test: usecase accTitle: U+2028 before, between and after two directives]
[test: radar title: U+00A0 between two directives, and a space after the last]
[test: radar title: U+00A0 and a space after the last directive]
[test: architecture title: U+00A0 between two directives, and a space after the last]
[test: architecture title: U+00A0 and a space after the last directive]
[test: wardley title: U+00A0 between two directives, and a space after the last]
[test: wardley title: U+00A0 and a space after the last directive]
[test: pie title: U+00A0 between two directives, and a space after the last]
[test: pie title: U+00A0 and a space after the last directive]
[test: info title: U+00A0 between two directives, and a space after the last]
[test: info title: U+00A0 and a space after the last directive]
[test: packet title: U+00A0 between two directives, and a space after the last]
[test: packet title: U+00A0 and a space after the last directive]
[test: gitGraph title: U+00A0 between two directives, and a space after the last]
[test: gitGraph title: U+00A0 and a space after the last directive]
[test: treemap title: U+00A0 between two directives, and a space after the last]
[test: treemap title: U+00A0 and a space after the last directive]
[test: treeView title: U+00A0 between two directives, and a space after the last]
[test: treeView title: U+00A0 and a space after the last directive]
[test: cynefin title: U+00A0 between two directives, and a space after the last]
[test: cynefin title: U+00A0 and a space after the last directive]
[test: railroad title: U+00A0 between two directives, and a space after the last]
[test: railroad title: U+00A0 and a space after the last directive]
[test: radar title: U+00A0 before two directives that touch each other]
[test: architecture title: U+00A0 before two directives that touch each other]
[test: wardley title: U+00A0 before two directives that touch each other]
[test: pie title: U+00A0 before two directives that touch each other]
[test: info title: U+00A0 before two directives that touch each other]
[test: packet title: U+00A0 before two directives that touch each other]
[test: gitGraph title: U+00A0 before two directives that touch each other]
[test: treemap title: U+00A0 before two directives that touch each other]
[test: treeView title: U+00A0 before two directives that touch each other]
[test: cynefin title: U+00A0 before two directives that touch each other]
[test: railroad title: U+00A0 before two directives that touch each other]
[test: pie title: U+00A0 before three directives that touch each other]
[test: pie title: U+3000 before two directives that touch each other]
[test: pie title: a tab and U+00A0 before two directives that touch each other]
[test: pie accTitle: U+00A0 before two directives that touch each other]
[test: pie accDescr: U+00A0 before two directives that touch each other]
[test: pie title: U+00A0 before a directive, a space, and two directives that touch each other]
[test: pie title: U+00A0 before two directives that touch each other, a space, and a third]
[test: usecase accTitle: U+00A0 before two directives that touch each other]
[test: usecase accTitle: U+2028 before two directives that touch each other]
[test: usecase accDescr: U+00A0 before three directives that touch each other]
[test: usecase accTitle: a space, a directive, U+00A0, and two directives that touch each other]
[test: pie title: U+2028 before the directive]
[test: info title: U+2028 before the directive]
[test: packet title: U+2028 before the directive]
[test: gitGraph title: U+2028 before the directive]
[test: treemap title: U+2028 before the directive]
[test: treeView title: U+2028 before the directive]
[test: cynefin title: U+2028 before the directive]
[test: railroad title: U+2028 before the directive]
[test: pie title: U+2028 before two directives that touch each other]
[test: radar title: U+2029 before three directives that touch each other]
[test: pie title: U+2028 before two directives that touch each other, a tab after the last]
[test: pie title: a space, U+2028, and a space before the directive]
[test: pie title: U+00A0 and U+2028 before the directive]
[test: pie title: a space, U+2028, and a space before the directive, two spaces after it]
[test: pie title: U+2028 before the first of two directives, a space between them]
[test: pie title: U+2028 between two directives]
[test: radar title: a directive that holds a U+2028 after two spaces]
[test: radar title: a directive that holds a U+2029 after two spaces, with two spaces after it]
[test: radar title: a directive that holds a line break after U+00A0, with two spaces after it]
[test: radar title: a directive that holds a semicolon after U+00A0, with two spaces after it]
[test: radar title: a directive, a space, and a directive that holds a semicolon]
[test: radar title: a directive that holds a U+2028 and a directive after it, a space between them]
[test: pie title: a directive that holds a semicolon after U+00A0]
[test: wardley title: U+2028 and a space before a directive that holds a semicolon]
[test: wardley title: U+00A0 and U+2028 before a directive that holds a semicolon]
[test: railroad title: U+00A0 before a directive that holds a semicolon]
[test: usecase accTitle: U+00A0 before a directive that holds a U+2028]
[test: usecase accTitle: U+00A0 before a directive that holds a U+2028, two spaces after it]
[test: U+2028 before the directive that ends a title of a radar chart]
[test: U+2029 before the directive that ends a title of a radar chart]
[test: a U+2028 before a directive that spaces follow, in a title of a radar chart]
[test: a U+2028 before a directive that spaces follow, U+2029 before the first directive, in a title of a radar chart]
[test: U+2028 before the directive that ends a title of an architecture diagram]
[test: U+2028 before the directive that ends a title of a Wardley map]
[test: a line break inside the directive that ends a title, a no-break space before it, of a radar chart]
[test: a semicolon inside the directive that ends a title, a no-break space before it, of a radar chart]
[test: a semicolon inside the first of two directives that end a title, a space between them, of a radar chart]
[test: a semicolon inside the first of two directives that touch in a title, spaces before them, of a radar chart]
[test: a semicolon inside the only directive that ends a title, spaces before it, of a Wardley map]
[test: a semicolon inside the directive that ends a title, a no-break space before it, of a Wardley map]
[test: a semicolon inside the directive that ends a title, U+2028 before it, of a Wardley map]
[test: a U+2028 before a directive that spaces follow, the first directive holds a `;` inside, in a title of a Wardley map]
[test: a semicolon inside the last of two directives that end a title, spaces before both, of a Wardley map]
[test: a semicolon inside the first of two directives that touch in a title, spaces before them, of a Wardley map]
[test: a U+2028 inside the directive that ends a title, spaces before it, of a radar chart]
[test: a U+2028 inside the directive that ends a title, spaces after it, of a radar chart]
[test: a U+2028 inside the first of two directives that spaces separate, in a title of a radar chart]
[test: a U+2028 inside the first of two directives that touch, spaces before them, in a title of a radar chart]
[test: pie title: a closed directive that holds a U+2028, two spaces before it and two spaces after it]
[test: packet title: a closed directive that holds a U+2028, two spaces before it and two spaces after it]
[test: gitGraph title: a closed directive that holds a U+2028, two spaces before it and two spaces after it]
[test: cynefin title: a closed directive that holds a U+2028, two spaces before it and two spaces after it]
[test: treemap title: a closed directive that holds a U+2028, two spaces before it and two spaces after it]
[test: treeView title: a closed directive that holds a U+2028, two spaces before it and two spaces after it]
[test: info title: a closed directive that holds a U+2028, two spaces before it and two spaces after it]
[test: railroad title: a closed directive that holds a U+2028, two spaces before it and two spaces after it]
[test: pie title: a closed directive that holds a U+2028, two spaces before it and nothing after it]
[test: radar title: a closed directive that holds a U+2029, U+00A0 before it and nothing after it]

mermaid.js はキーワードの後の空白 1 文字を読み、残りを Db に残すので、
印字したテキストの Db は、書かれたテキストの Db と違いますが、
描かれる図は同じです。
各レンダラーは `text()` でテキストを SVG の `text` 要素に入れ、
先頭と末尾の空白を描きません。
（[Gantt](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttRenderer.js#L194-L199)、
[user journey](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/user-journey/journeyRenderer.ts#L166-L176)、
[timeline](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/timeline/timelineRenderer.ts#L209-L216)、
[sequence](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sequence/sequenceRenderer.ts#L1450-L1456)、
[Venn](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/venn/vennRenderer.ts#L76-L86)）。
日付書式は、日付を読む前に両端の空白を取り除きます。
（[`getStartDate`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttDb.js#L305-L359)）。
軸の書式は、軸のラベルの書式だけです。
それぞれの種類について、両方のテキストを mermaid.js 12.3.0 で Chromium に描き、
画素が同じで、生成された id とテキストの両端の空白を除いた SVG も、
同じであることを確かめました。
timeline の event、state の 2 つ目の説明、C4 図のタイトルと説明も、
同じ方法で描いて、同じであることを確かめました。
timeline は period と event のテキストを
[`wrap`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/timeline/svgDraw.js#L456-L496)
に通します。
`wrap` はテキストを空白と `<br>` で区切り、各行の両端の空白を除いて置きます。
呼び出しは
[`drawNode`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/timeline/svgDraw.js#L511-L521)
にあります。
そのため period と event は、末尾の空白なしで描かれます。
各コロンの前に空白がある場合とない場合のテキストを、
timeline で対象にする版で描き、SVG が同じであることを確かめました。
period と event が 1 行にある場合と後の行にある場合、section の中、
`<br>` を含む場合、折り返されるテキスト、ほかの文字体系のテキストです。
詳しくは [対象にする mermaid.js の版](#対象にする-mermaidjs-の版)
を参照してください。
user journey は、タスクの説明を `foreignObject` の `div` か `tspan` に、
そのまま置きます。
呼び出しは
[`drawTask`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/user-journey/svgDraw.js#L251-L262)
にあります。
最初のコロンの前に空白（空白 1 つ、空白 2 つ、タブ）があるタスクと、
ないタスクを、user journey で対象にする版で描き、画素は同じでした。
SVG の違いは `div` と `tspan` のテキストだけです（最も古い版では、
ページの描画の回数を数える線の `id` の番号も違います）。

セクション名は、この形では印字しません。
レンダラーは名前でセクションを区別するので、
先頭の空白だけが異なる 2 つの名前は 2 つのセクションですが、
その空白を除くとそうでなくなります。
Gantt はセクションのタスクに専用の帯を与えます。
（[`checkUnique`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttRenderer.js#L120-L126)）。
user journey はセクション名が変わる所で新しい枠を始めます。
（[`drawTasks`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/user-journey/journeyRenderer.ts#L297-L324)）。
timeline は同じ名前のセクションのイベントを集めます。
（[`draw`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/timeline/timelineRenderer.ts#L144)）。
`section A` と `section  A` を続けると 2 つのセクションを描き、
`section A` と `section A` なら 1 つを描くので、帯の色、枠の数、幅が異なります。

[fixture: gantt/titles-and-sections/section-padding-kept]
[fixture: journey/titles-and-sections/section-padding-kept]
[fixture: timeline/titles-and-sections/section-padding-kept]

Gantt 図の 3 つの設定は、値の前後に空白があると描かれる図が変わるので、
書かれたままにします。
目盛りの間隔は、指定された間隔と値全体を照合するので、
`1day` の前か後に空白があると目盛りが既定のものになります。
（[`makeGrid`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttRenderer.js#L665-L668)）。
`D` の日付書式は、前後に空白がないときだけ日単位の軸を描きます。
（[`makeGrid`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttRenderer.js#L650-L659)）。
今日のマーカーは、値全体が `off` のときだけ線を隠します。
（[`draw`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttRenderer.js#L861-L878)）。
そのため、`todayMarker off` の後に空白が 2 つあると、
チャートに今日が含まれる場合に線を描き、画素が異なります。

[fixture: gantt/settings/format-padding-kept-where-drawn-differently]
[fixture: gantt/settings/trailing-whitespace-by-setting]

Gantt 図のタスクの名前は、テキストとコロンの間の空白で終わり、
印字はその空白を整えて、名前に桁そろえの空白があるセクション、
または桁を共有するセクションどうしのコロンを、
それらの最長の名前の後に空白 1 つを置いた所にそろえ、
コロンに接する名前の後には空白を 1 つ置きます。
（[タスクのデータ](./gantt.ja.md#タスクのデータ)）。
1 つのセクションの中でコロンをそろえる形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
文法の規則は、コロンより前のすべてを、空白も含めて名前として読みます。
（[`gantt.jison`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/parser/gantt.jison#L93)）。
`addTask` は、それをタスクの `task` に残します。
（[`addTask`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttDb.js#L596-L606)）。
レンダラーは `task` を SVG の `text` 要素に入れ、幅を測って、
テキストを置く位置と与えるクラスを決めます。
（[`draw`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttRenderer.js#L394-L429)、
[クラス](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttRenderer.js#L449-L509)）。
名前の末尾の空白は描かれず、測る幅も増やさないので、Db は異なりますが、
描かれる図は同じです。
8 個の図の両方のテキストを、mermaid.js 12.3.0 を使い Chromium に描きました。
コロンの前に空白がない名前と空白が 1 つある名前、
空白が 1 つある名前と 30 個ある名前、タブがある名前と空白がある名前、
棒の中に収まる名前と棒より長い名前、図の右端に近い名前、状態 `done`、`crit`、
`active`、`milestone`、2 つのセクションです。
画素は同じで、生成された id とタスクのテキストの末尾の空白を除くと、
SVG も同じでした。
コーパス、mermaid.js の文書、このパッケージのテストケースのうち、
印字がタスクの名前を変える 39 個のテキストの中で、
mermaid.js が描ける 36 個も同じでした。
残りの 3 個は、整形前も整形後もエラーで止まります。
描けるテキストのうち 2 個の SVG は、タイトルの先頭の空白も異なり、
これは前述のタイトルの例外に当たります。
コロンに接する名前の後に空白を置く規則で足したか変えたテストケース 15
個の両方のテキストを、mermaid.js 9.0.0 から 12.3.0 までの 14 版で描きました。
画素が同じだった描画が 162 回、SVG が同じだった描画が 14 回で、残りの 34 回は、
整形前も整形後もエラーで止まりました。
図の CSS が空白を残すときは、描かれる図が異なります。
`%%{init: {"themeCSS": ".taskText{white-space:pre}"}}%%` があると、
2 つのテキストの画素は異なります。
そのため、
フロントマターかディレクティブが
[`white-space`](#同じに描かれるテキスト中の空白の連なり)
を宣言するチャートでは、ほかのテキストの空白の連なりと同じく、
コロンを書かれたままにします。
コメントの中の語は設定ではなく、そのようなチャートのコロンはそろえます。
（[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)）。

[fixture: gantt/task-data/colon-column-new-longest-name]
[fixture: gantt/task-data/description-padding-tightened]
[fixture: gantt/task-data/colon-column-white-space-kept]
[fixture: gantt/task-data/colon-touching-name-escaped-white-space-kept]
[fixture: gantt/task-data/colon-column-white-space-comment-aligned]

Gantt 図、ユーザージャーニー、タイムラインのタイトルでは、
キーワードとテキストの間のディレクティブを、間の空白とタブがどうであれ、
互いにもテキストにも接して印字します。
mermaid.js はタイトルを読む前にディレクティブを除くためです。
`title %%{x}%% %%{y}%% A  b` は `title %%{x}%%%%{y}%%A b` と印字します。
テキストの前のディレクティブの中に、改行を含むディレクティブがあるタイトルは、
書かれたままにします。
タイトルを終える、改行を含むディレクティブは、前にディレクティブがないとき、
そうしません。
ただし、その後に空白が続くときは別で、ディレクティブがテキストの一部になります。
タイトルの中の空白とタブの連なりは、ディレクティブが接していても、
空白で隔てられていても、空白 1 つにして印字します。
テキストの後にコメントが続くとき、テキストが終わるとき、
Gantt 図とタイムラインではタイトルが `;` を含むときも同じです。
`title %%{x}%%%%{y}%% A  b` と `title %%{x}%% A  b` も同じ形で、
キーワードと最初のディレクティブの間に空白が 2 つ以上かタブがある
`title  %%{x}%%A  b` も同じです。
単語の間にディレクティブがあるタイトルは連なりを書かれたままにします。
空白とディレクティブだけのタイトルと、
ディレクティブとコメントで終わるタイトルも同じです。
`title %%{x}%% %%{y}%% A  b  %%{z}%%  %% c` は
`title %%{x}%%%%{y}%%A  b  %%{z}%%  %% c` と印字します。
2 つのディレクティブの間のノーブレークスペースは空白ではなくタイトルの文字です。
テキストの中の U+2028 と U+2029 は、そのテキストを書かれたままにし、
その前のディレクティブは接して印字します。

[fixture: gantt/titles-and-sections/title-directives-gap-runs-collapsed]
[fixture: gantt/titles-and-sections/title-directives-gap-run-runs-collapsed]
[fixture: gantt/titles-and-sections/title-directives-gap-tab-runs-collapsed]
[fixture: gantt/titles-and-sections/title-three-directives-gap-runs-collapsed]
[fixture: gantt/titles-and-sections/title-keyword-gap-directive-runs-collapsed]
[fixture: gantt/titles-and-sections/title-keyword-gap-tab-directives-runs-collapsed]
[fixture: gantt/titles-and-sections/title-keyword-gap-directive-last-gap-printed]
[fixture: gantt/titles-and-sections/title-directives-gap-two-comment-lines-runs-collapsed]
[fixture: gantt/titles-and-sections/title-directives-gap-comment-runs-collapsed]
[fixture: gantt/titles-and-sections/title-directives-gap-semicolon-runs-collapsed]
[fixture: gantt/titles-and-sections/title-directives-gap-comment-at-end-of-text-runs-collapsed]
[fixture: gantt/titles-and-sections/title-directives-gap-end-of-text-runs-collapsed]
[fixture: gantt/titles-and-sections/title-directives-gap-inner-directive-runs-kept]
[fixture: gantt/titles-and-sections/title-directives-gap-without-text-kept]
[fixture: journey/titles-and-sections/title-directives-gap-runs-collapsed]
[fixture: journey/titles-and-sections/title-keyword-gap-directive-runs-collapsed]
[fixture: journey/titles-and-sections/title-keyword-gap-comment-line-kept]
[fixture: journey/titles-and-sections/title-directives-gap-comment-runs-collapsed]
[fixture: journey/titles-and-sections/title-directives-gap-end-of-text-one-space]
[fixture: journey/titles-and-sections/title-directives-gap-end-of-text-runs-collapsed]
[fixture: journey/titles-and-sections/title-directives-gap-inner-directive-runs-kept]
[fixture: journey/titles-and-sections/title-directives-gap-without-text-kept]
[fixture: timeline/titles-and-sections/title-directives-gap-runs-collapsed]
[fixture: timeline/titles-and-sections/title-keyword-gap-directive-runs-collapsed]
[fixture: timeline/titles-and-sections/title-directives-gap-comment-runs-collapsed]
[fixture: timeline/titles-and-sections/title-directives-gap-semicolon-runs-collapsed]
[fixture: timeline/titles-and-sections/title-directives-gap-end-of-text-runs-collapsed]
[fixture: timeline/titles-and-sections/title-directives-gap-inner-directive-runs-kept]
[fixture: timeline/titles-and-sections/title-directives-gap-without-text-kept]
[fixture: gantt/titles-and-sections/title-leading-directive-unclosed-kept]
[fixture: gantt/titles-and-sections/title-directives-gap-line-break-kept]
[fixture: gantt/titles-and-sections/title-directives-gap-end-of-text-comment-runs-kept]
[fixture: gantt/titles-and-sections/title-directives-gap-comment-after-directive-runs-kept]
[fixture: journey/titles-and-sections/title-directives-gap-line-break-kept]
[fixture: journey/titles-and-sections/title-directives-gap-comment-after-directive-runs-kept]
[fixture: timeline/titles-and-sections/title-directives-gap-empty-line-kept]
[fixture: timeline/titles-and-sections/title-directives-gap-line-break-kept]
[fixture: timeline/titles-and-sections/title-directives-gap-comment-after-directive-runs-kept]
[fixture: gantt/titles-and-sections/title-directive-lines-end-runs-collapsed]
[fixture: gantt/titles-and-sections/title-directive-lines-end-blanks-kept]
[fixture: journey/titles-and-sections/title-directive-lines-end-runs-collapsed]
[fixture: journey/titles-and-sections/title-directive-lines-end-blanks-kept]
[fixture: timeline/titles-and-sections/title-directive-lines-end-runs-collapsed]
[fixture: timeline/titles-and-sections/title-directive-lines-end-blanks-kept]
[test: gantt title: a no-break space between two directives]
[test: gantt title: U+2028 in the text after directives that whitespace separates]
[test: gantt title: U+2029 in the text after directives that whitespace separates]

キーワードとテキストの間の空白とタブのうち、
キーワードが取る空白 1 つを超える分は、ディレクティブがテキストを終え、
最後のディレクティブの後に空白が続くときも、続かないときと同じに除きます。
`title   A b  %%{z}%%  ` は `title A b %%{z}%%` と印字します。
Gantt 図、ユーザージャーニー、タイムライン、シーケンス図、Venn 図、C4 図で、
C4 図の `accDescription` でも同じです。
キーワードの後の隙間は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が形を与えます。
Prettier は `return  x;` を `return x;` と印字します。
テキストの前にディレクティブがあるときは、
最後のディレクティブとテキストの間の空白とタブを、すべて、Gantt 図、
ユーザージャーニー、タイムライン、シーケンス図で除きます。
`title %%{x}%%   A b  %%{z}%%  ` は `title %%{x}%%A b %%{z}%%` と印字します。
Venn 図と C4 図は、ディレクティブが前にあるタイトルを書かれたままにし、
C4 図の `accDescription` も同じです。
`title %%{x}%%   A b  %%{z}%%  ` はそのまま印字します。
usecase 図では、`accTitle:` の行の末尾のディレクティブは、
テキストの前にディレクティブがあっても同じに印字します。
`accTitle: %%{x}%% T  %%{y}%%  ` は `accTitle: %%{x}%% T %%{y}%%` と印字します。
末尾のディレクティブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は `x = a;   /*x*/   /*y*/  ` を `x = a; /*x*/ /*y*/` と印字し、
末尾の各コメントの前に空白 1 つを置き、
最後のコメントの後には空白もタブも残しません。

[fixture: gantt/titles-and-sections/title-padding-trailing-directive-blanks-dropped]
[fixture: gantt/titles-and-sections/title-two-directives-padding-trailing-directive-blanks-dropped]
[fixture: gantt/titles-and-sections/title-directive-padding-trailing-directive-blanks-dropped]
[fixture: journey/titles-and-sections/title-padding-trailing-directive-blanks-dropped]
[fixture: journey/titles-and-sections/title-directive-padding-trailing-directive-blanks-dropped]
[fixture: timeline/titles-and-sections/title-padding-trailing-directive-blanks-dropped]
[fixture: timeline/titles-and-sections/title-directive-padding-trailing-directive-blanks-dropped]
[fixture: sequence/title/title-padding-trailing-directive-blanks-dropped]
[fixture: sequence/title/title-directive-padding-trailing-directive-blanks-dropped]
[fixture: venn/title/title-padding-trailing-directive-blanks-dropped]
[fixture: venn/title/title-directive-padding-trailing-directive-blanks-kept]
[fixture: c4/title-and-accdescription/title-padding-trailing-directive-blanks-dropped]
[fixture: c4/title-and-accdescription/title-directive-padding-trailing-directive-blanks-kept]
[fixture: c4/title-and-accdescription/description-padding-trailing-directive-blanks-dropped]
[fixture: c4/title-and-accdescription/description-directive-padding-trailing-directive-blanks-kept]
[fixture: usecase/direction-and-accessibility/acctitle-directive-before-text-trailing-directive-blanks-dropped]
[fixture: usecase/direction-and-accessibility/acctitle-directives-before-text-trailing-directive-blanks-dropped]

テストは、印字したテキストの Db に、
書かれたテキストの Db から各テキストの両端の空白を戻して比べます。
`tests/keyword-text-margins.ts` の関数、
`keywordTextDbForFormattingComparison` を使います。
タイトル、日付書式、軸の書式が、書かれたものと、
両端の空白とタブだけが違うときは、書かれた方を採ります。
C4 図のタイトルと説明も同じです。
timeline の event、state の説明、Gantt 図のタスクの名前は、
末尾の空白とタブだけが違うときに、書かれた方を採ります。
ほかの違いは、セクション名、目盛りの間隔、今日のマーカーの違いも含めて、
失敗とします。
固定している mermaid.js の版を上げるときは、
それぞれの種類の両方のテキストを描き直し、SVG と画素を比べてから、
例外を残します。

### 改行かセミコロンを含むディレクティブ

改行、`;`、U+2028、U+2029 を含むディレクティブは、
行のディレクティブの前後の空白の印字を変えます。
最後のディレクティブの後ろの空白とタブは除き、
その後ろに続くかどうかにかかわらず行は同じに印字しますが（上を参照）、
行のディレクティブのどれかがこれらを含むときはそうなりません。
そのときの各テキストの印字は次の表のとおりです。
`T` はテキストを、`\n` はディレクティブの中の改行を、
`\u2028` はその中の U+2028 を表します（U+2029 でも印字は同じです）。
列は書かれた形で、
最初の 3 つはディレクティブの前に空白 2 つがあって後ろに何もなく、
次の 4 つはディレクティブの前後に空白 2 つがあり、
次の 3 つはディレクティブがテキストの前にあり、
次の 4 つはディレクティブの後にコメントがあり、
間に空白 2 つがあるものと接するものです。
最後の 2 つは、ディレクティブがテキストの前にあり、間に空白がないものです。
「ディレクティブがないときと同じ」は、
これらを含まないディレクティブ（`%%{x}%%`）の同じ形の印字で、
上の節のとおりです。
「後ろの空白を除く」は、書かれた行から末尾の空白とタブを除いたものです。
「拒否」は mermaid.js が拒否するテキストです。
ダッシュは、この表に載せていない形です。
ディレクティブだけのテキストは、`T` とディレクティブの前の空白がない形です。

| テキスト                                                                                                                                                      | `T  %%{init: {\n}}%%`          | `T  %%{init: {a;b}}%%`         | `T  %%{init: {\u2028}}%%`      | `T  %%{init: {\n}}%%  `        | `T  %%{init: {a;b}}%%  `       | `T  %%{init: {a;\nb}}%%  `     | `T  %%{init: {\u2028}}%%  `    | `%%{init: {\n}}%%  T  `        | `%%{init: {a;b}}%%  T  `       | `%%{init: {a;\nb}}%%  T  `     | `T  %%{init: {\n}}%%  %% c  `  | `T  %%{init: {a;b}}%%  %% c  ` | `T  %%{init: {\n}}%%%% c`      | `T  %%{init: {a;b}}%%%% c`     | `%%{init: {a;b}}%%T  `         | `%%{init: {a;\nb}}%%T  `       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ | ------------------------------ |
| pie chart、radar chart、packet diagram、architecture diagram、gitGraph、cynefin diagram、treemap、treeView、info diagram の `title`、`accTitle:`、`accDescr:` | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| Wardley map と railroad diagram の `title`                                                                                                                    | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | `%%{init: {a;b}}%% T`          | `%%{init: {a;\nb}}%% T`        | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | 書かれたまま                   | `%%{init: {a;b}}%% T`          | `%%{init: {a;\nb}}%% T`        |
| Wardley map と railroad diagram の `accTitle:` と `accDescr:`                                                                                                 | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| quadrant chart の `title`                                                                                                                                     | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 後ろの空白を除く               | 後ろの空白を除く               | ディレクティブがないときと同じ | 後ろの空白を除く               | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| quadrant chart、Gantt chart、user journey、timeline、sequence diagram、C4 diagram の `accTitle:` と `accDescr:`、timeline の行の最後のイベント                | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 後ろの空白を除く               | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| Gantt chart、user journey、timeline、sequence diagram の `title`、Gantt chart の日付の書式と軸の書式                                                          | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | 書かれたまま                   | 後ろの空白を除く               | 書かれたまま                   | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   |
| Venn diagram の `title`                                                                                                                                       | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| C4 diagram の `title` と `accDescription`                                                                                                                     | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| mindmap の形の後ろのノードのテキストで、ディレクティブだけのもの                                                                                              | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 拒否                           | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 拒否                           | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | `%%{init: {a;b}}%% %% c`       | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| use case diagram の `accTitle:` と `accDescr:`                                                                                                                | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | –                              | –                              | –                              | –                              | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| ishikawa diagram と treeView のノードのテキスト                                                                                                               | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | –                              | –                              | –                              | –                              | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| mindmap のノードのテキスト                                                                                                                                    | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 拒否                           | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 拒否                           | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| kanban のカードのテキスト                                                                                                                                     | 書かれたまま                   | 書かれたまま                   | 拒否                           | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 拒否                           | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| state の別名の 2 つ目の説明                                                                                                                                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | 後ろの空白を除く               | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 書かれたまま                   | 書かれたまま                   |
| kanban のカードと mindmap の素のノードで、ディレクティブだけのもの                                                                                            | ディレクティブがないときと同じ | ディレクティブがないときと同じ | 拒否                           | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | 拒否                           | 書かれたまま                   | 書かれたまま                   | 書かれたまま                   | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ |
| user journey のタスクの説明（最初のコロンの前のテキスト）                                                                                                     | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | ディレクティブがないときと同じ | –                              | –                              | –                              | –                              | ディレクティブがないときと同じ | ディレクティブがないときと同じ |

改行、`;`、U+2028、U+2029 を含むディレクティブは、
行のどのディレクティブでもよく、
その後ろの空白の代わりにタブがあってもかまいません。
`T  %%{y}%%  D  `、`T  D  %%{y}%%  `、
`T  D` とタブは 4 番目と 5 番目の列のとおりに、
`T  %%{y}%%  D` は 1 番目と 2 番目の列のとおりに印字します。
表のテキストのうち、use case diagram の `accTitle:` と `accDescr:` の行、
ishikawa diagram と treeView と mindmap の形の後ろのノードのテキスト、
kanban のカードのテキスト、user journey のタスクの説明、
ディレクティブだけのテキストは除きます。

[test: the title of a pie chart with a directive that holds a line break or a semicolon]
[test: the accTitle: of a pie chart with a directive that holds a line break or a semicolon]
[test: the accDescr: of a pie chart with a directive that holds a line break or a semicolon]
[test: the title of a radar chart with a directive that holds a line break or a semicolon]
[test: the accTitle: of a radar chart with a directive that holds a line break or a semicolon]
[test: the accDescr: of a radar chart with a directive that holds a line break or a semicolon]
[test: the title of a packet diagram with a directive that holds a line break or a semicolon]
[test: the accTitle: of a packet diagram with a directive that holds a line break or a semicolon]
[test: the accDescr: of a packet diagram with a directive that holds a line break or a semicolon]
[test: the title of an architecture diagram with a directive that holds a line break or a semicolon]
[test: the accTitle: of an architecture diagram with a directive that holds a line break or a semicolon]
[test: the accDescr: of an architecture diagram with a directive that holds a line break or a semicolon]
[test: the title of a gitGraph with a directive that holds a line break or a semicolon]
[test: the accTitle: of a gitGraph with a directive that holds a line break or a semicolon]
[test: the accDescr: of a gitGraph with a directive that holds a line break or a semicolon]
[test: the title of a cynefin diagram with a directive that holds a line break or a semicolon]
[test: the accTitle: of a cynefin diagram with a directive that holds a line break or a semicolon]
[test: the accDescr: of a cynefin diagram with a directive that holds a line break or a semicolon]
[test: the title of a treemap with a directive that holds a line break or a semicolon]
[test: the accTitle: of a treemap with a directive that holds a line break or a semicolon]
[test: the accDescr: of a treemap with a directive that holds a line break or a semicolon]
[test: the title of a treeView with a directive that holds a line break or a semicolon]
[test: the accTitle: of a treeView with a directive that holds a line break or a semicolon]
[test: the accDescr: of a treeView with a directive that holds a line break or a semicolon]
[test: the title of an info diagram with a directive that holds a line break or a semicolon]
[test: the accTitle: of an info diagram with a directive that holds a line break or a semicolon]
[test: the accDescr: of an info diagram with a directive that holds a line break or a semicolon]
[test: the title of a Wardley map with a directive that holds a line break or a semicolon]
[test: the title of a railroad diagram with a directive that holds a line break or a semicolon]
[test: the accTitle: of a Wardley map with a directive that holds a line break or a semicolon]
[test: the accDescr: of a Wardley map with a directive that holds a line break or a semicolon]
[test: the accTitle: of a railroad diagram with a directive that holds a line break or a semicolon]
[test: the accDescr: of a railroad diagram with a directive that holds a line break or a semicolon]
[test: the title of a quadrant chart with a directive that holds a line break or a semicolon]
[test: the description of a task of a user journey with a directive that holds a line break or a semicolon]
[test: the accTitle: of a quadrant chart with a directive that holds a line break or a semicolon]
[test: the accDescr: of a quadrant chart with a directive that holds a line break or a semicolon]
[test: the accTitle: of a Gantt chart with a directive that holds a line break or a semicolon]
[test: the accDescr: of a Gantt chart with a directive that holds a line break or a semicolon]
[test: the accTitle: of a user journey with a directive that holds a line break or a semicolon]
[test: the accDescr: of a user journey with a directive that holds a line break or a semicolon]
[test: the accTitle: of a timeline with a directive that holds a line break or a semicolon]
[test: the accDescr: of a timeline with a directive that holds a line break or a semicolon]
[test: the accTitle: of a sequence diagram with a directive that holds a line break or a semicolon]
[test: the accDescr: of a sequence diagram with a directive that holds a line break or a semicolon]
[test: the accTitle: of a C4 diagram with a directive that holds a line break or a semicolon]
[test: the accDescr: of a C4 diagram with a directive that holds a line break or a semicolon]
[test: a last event of a timeline with a directive that holds a line break or a semicolon]
[test: the title of a Gantt chart with a directive that holds a line break or a semicolon]
[test: the title of a user journey with a directive that holds a line break or a semicolon]
[test: the title of a timeline with a directive that holds a line break or a semicolon]
[test: the title of a sequence diagram with a directive that holds a line break or a semicolon]
[test: the date format of a Gantt chart with a directive that holds a line break or a semicolon]
[test: the axis format of a Gantt chart with a directive that holds a line break or a semicolon]
[test: the title of a Venn diagram with a directive that holds a line break or a semicolon]
[test: the title of a C4 diagram with a directive that holds a line break or a semicolon]
[test: the accDescription of a C4 diagram with a directive that holds a line break or a semicolon]
[test: a node of a mindmap after a shape, the directive alone with a directive that holds a line break or a semicolon]
[test: the accTitle: of a use case diagram with a directive that holds a line break or a semicolon]
[test: the accDescr: of a use case diagram with a directive that holds a line break or a semicolon]
[test: the text of an ishikawa literal with a directive that holds a line break or a semicolon]
[test: the text of a treeView node with a directive that holds a line break or a semicolon]
[test: the text of a mindmap node with a directive that holds a line break or a semicolon]
[test: the text of a kanban card with a directive that holds a line break or a semicolon]
[test: the second description of a state alias with a directive that holds a line break or a semicolon]
[test: a card of a kanban board, the directive alone with a directive that holds a line break or a semicolon]
[test: a bare node of a mindmap, the directive alone with a directive that holds a line break or a semicolon]
[test: the title of a pie chart with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the title of a Wardley map with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the accTitle: of a Wardley map with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the title of a quadrant chart with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the accTitle: of a quadrant chart with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the title of a Gantt chart with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the title of a Venn diagram with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the title of a C4 diagram with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the accDescription of a C4 diagram with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the text of a mindmap node with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: the second description of a state alias with a directive that holds a line break or a semicolon, wherever the directive stands]
[test: a title whose last directive holds a line break, with spaces after it, in each type]
[test: a card of a kanban board and a node of a mindmap whose last directive holds a line break, with spaces after it]
[test: a title whose last directive holds a semicolon, with spaces after it, in each group]

U+2028 か U+2029 を持ち、`}%%` が閉じるディレクティブは、持たないものと同じく、
mermaid.js が丸ごと取り除きます（詳しくは
[ディレクティブの位置](../../spec/docs/common.ja.md#ディレクティブの位置)
を参照）。
`%%{x`、U+2028、`y}%%` がその例です。
use case 図の `accTitle:` と `accDescr:` の行と、
ishikawa と treeView の節点のテキストでは、持たないものと同じに印字します。
行は、そのディレクティブを `%%{x}%%` に置き換えた同じ行と同じに印字し、
ディレクティブは書かれたまま残すので、2 回目の整形は 1 回目の印字を変えません。
`accTitle: T`、タブ、`%%{x`、U+2029、`y}%%`、空白 2 つは、`accTitle: T`、タブ、
`%%{x}%%`、空白 2 つを `accTitle: T %%{x}%%` と印字するのと同じに、
`accTitle: T %%{x`、U+2029、`y}%%` と印字します。
U+2028 か U+2029 が切るディレクティブは、丸ごとは取り除かれません。
mermaid.js の読み方は、次の段落にあります。
その行の印字は、use case 図については、
[同じに描かれるキーワードの後のテキスト](#同じに描かれるキーワードの後のテキスト)
を参照してください。
ishikawa と treeView については、
[ishikawa の Trailing whitespace](./ishikawa.ja.md#trailing-whitespace) と、
[treeView の Trailing whitespace](./treeview.ja.md#trailing-whitespace)
を参照してください。

[test: usecase accTitle: a tab before a closed directive that holds a U+2029, two spaces after it]
[test: usecase accTitle: U+00A0 before a closed directive that holds a U+2028, a tab after it]
[test: usecase accDescr: a tab before a closed directive that holds a U+2029, two spaces after it]
[test: usecase accTitle: two spaces before a closed directive whose closing follows a U+2028, two spaces after it]
[test: usecase accTitle: two spaces before a closed directive whose name follows a U+2028, two spaces after it]
[test: ishikawa root node: two spaces before a closed directive that holds a U+2028, two spaces after it]
[test: ishikawa child node: two spaces before a closed directive that holds a U+2029, a tab after it]
[test: treeView node: two spaces before a closed directive that holds a U+2028, two spaces after it]
[test: usecase accTitle: two spaces before a directive that a U+2028 cuts, two spaces after it]
[test: ishikawa root node: two spaces before a directive that a U+2028 cuts, two spaces after it]
[test: usecase accTitle: a directive that a U+2028 cuts, a tab, a closed directive that holds a U+2029, two spaces after it]
[test: ishikawa root node: a closed directive that holds a U+2028, a space, a directive that holds a semicolon, two spaces after it]
[test: treeView node: a closed directive that holds a U+2029, a tab, a directive that holds a line break, two spaces after it]
[test: usecase accDescr: a closed directive that holds a U+2028, a space, a directive that holds a semicolon, a tab after it]
[test: usecase accTitle: two spaces before a closed directive that holds a U+2028, two spaces, an ordinary directive, two spaces after it]
[test: ishikawa root node: two spaces before a closed directive that holds a U+2028, two spaces, an ordinary directive, two spaces after it]
[test: treeView node: two spaces before a closed directive that holds a U+2029, a tab, an ordinary directive, two spaces after it]
[test: treeview: a directive that holds U+2028 is no directive over lines]

U+2028 か U+2029 がディレクティブの引数の中にあるとき、
mermaid.js はそこで引数を終え、その後ろの空白までで、`}%%` が続かなければ、
ディレクティブも終えます。
その後ろはテキストとして残ります（詳しくは
[ディレクティブの位置](../../spec/docs/common.ja.md#ディレクティブの位置)
を参照）。
`%%{init: {`、U+2028、`}}%%` は、U+2028 までが取り除かれ、
`}}%%` がテキストになります。
U+2028 の後ろに続くのは `}%%` でなく `}` だからです。
そのようなディレクティブの前の空白は、テキストの末尾でなく中にあります。
mermaid.js は、テキストの末尾の空白を取り除きますが、中の空白は取り除きません。
そのため、`accTitle: T`、空白 2 つ、そのディレクティブの題は `T`、空白 2 つ、
`}}%%` で、空白 1 つのときは `T`、空白、`}}%%` です。
SVG の `title` 要素にその題が入ります。
その連なりは、`accTitle:` の行の値の中の連なりと同じく、
書かれたままに残します（詳しくは
[同じに描かれるキーワードの後のテキスト](#同じに描かれるキーワードの後のテキスト)
を参照）。
2 つの題を別に描く版は、U+2028 でも U+2029 でも、quadrant、Gantt、user journey、
sequence、use case、pie、gitGraph の図の `accTitle:` の行について、
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
にあります。
treeView のノードのテキスト、`T`、空白 2 つ、同じディレクティブは、
ラベル `T  }}%%` として描かれ、図の幅は、
ラベル `T }}%%` のときより広くなります。
版は、その表の treeView の行にあります。

[test: the accTitle: of a pie chart with a directive that holds a line break or a semicolon]
[test: the accTitle: of a gitGraph with a directive that holds a line break or a semicolon]
[test: the accTitle: of a quadrant chart with a directive that holds a line break or a semicolon]
[test: the accTitle: of a Gantt chart with a directive that holds a line break or a semicolon]
[test: the accTitle: of a user journey with a directive that holds a line break or a semicolon]
[test: the accTitle: of a sequence diagram with a directive that holds a line break or a semicolon]
[test: the accTitle: of a use case diagram with a directive that holds a line break or a semicolon]
[test: the text of a treeView node with a directive that holds a line break or a semicolon]

## 同じに描かれるテキスト中の空白の連なり

テキスト中の空白とタブの連なりは、
mermaid.js がその連なりを描かずにテキストを描く場合に、空白 1 つで印字します。
`title Sales   report` は `title Sales report` と印字し、`accDescr: A`、タブ、
`B` は `accDescr: A B` と印字し、
`quadrant-1 a    b` は `quadrant-1 a b` と印字します。
対象は、すべての図種の `title` と `accDescr` と、
次の図種が連なりなしで描くテキストです。
architecture 図のグループとサービスのラベルとアイコンのテキスト、
象限チャートと radar チャートのラベル、
下で定義するとおり `htmlLabels` を名指せないブロック図の形のラベル、
ブロック図のクラス名、下記の例外を除く agentflow 図の flow の題、
ER 図の属性の型、requirement 図のクラスの並び、
sequence 図のテキスト（メッセージ、ノート、ブロック、box、`as` の後の説明）、
C4 図の引数のうち label、technology、type、description、
Cynefin 図と ishikawa 図のリテラル、packet 図の、
位置を 1 つだけ書いたフィールドのラベル、Venn 図の `set` と `union` のラベル、
Wardley マップのリンク、treemap の名前、
railroad 図の文字列と特殊シーケンスです。
空白とタブだけの文字列は、ほかの文字列と同じ文字列として扱います。
`["   "]` は `[" "]` と印字します。

[fixture: pie/title/title-inner-text]
[fixture: railroad/quotes/ir-string-runs-collapsed]
[fixture: pie/accessibility-lines/accessibility-inner-tab]
[fixture: quadrant/keywords-and-texts/inner-runs-collapsed]
[fixture: sequence/whitespace-between-tokens/values-runs-collapsed]
[fixture: block/shapes/label-runs-collapsed]
[fixture: er/attribute-spacing/tilde-word-runs-collapsed]
[fixture: radar/quotes/padding-label]
[fixture: railroad/quotes/ebnf-empty-and-text]
[fixture: radar/quotes/whitespace-only-labels]
[fixture: treemap/names/whitespace]
[fixture: c4/argument-forms/text-places-element-runs-collapsed]
[fixture: flowchart/accessibility-lines/swimlane-description-runs-collapsed]
[fixture: packet/label-content/label-padding]
[fixture: packet/label-content/range-label-runs-kept]
[fixture: packet/label-content/count-label-runs-kept]
[fixture: packet/label-content/count-one-label-runs-kept]
[fixture: venn/labels/union-label-runs-collapsed]

次のものは、書かれたまま残します。

- architecture 図のラベルの、タブだけの連続と、空白にはさまれたタブ。
  mermaid.js は、このラベルを 1 つの空白で区切って語ごとに描くからです。
  `["A<タブ>B"]` は `[A<タブ>B]` と印字し、`"A<タブ> B"` は `A B` と印字します。
  11.17.2、12.0.0、12.3.0 は、
  `[Alpha<タブ><タブ>Beta]` と `[Alpha <タブ> Beta]` を、
  `[Alpha Beta]` とは違う位置に文字を置いて描きます。
  11.7.0 は、そのようなラベルの中のタブを拒否します。
  詳しくは
  [対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
  を参照してください。
  語は、mermaid.js が括弧を外し、前後の空白を除き、外側の引用符を 1 組外し、
  もう一度前後の空白を除いて残る部分です。
  そのため、連なりの隣にある引用符や、引用符の中の括弧も語の文字で、
  `["A'<タブ>B"]` は書かれたまま残します。

  [fixture: architecture/quotes/labels-with-tab-words-kept]
  [fixture: architecture/quotes/labels-with-quotes-beside-tab-words-kept]

- 文字列でない、空白とタブだけのテキスト。
  ただし、mindmap のノードと kanban のカードのアイコン、class、形のテキストは、
  空白 1 つで印字します。
  （[同じに描かれる mindmap のテキスト](#同じに描かれる-mindmap-のテキスト)）。

  [fixture: gantt/titles-and-sections/title-blank-kept]

- 複数行のテキストと、コメント、ディレクティブ、
  U+2028 か U+2029 を含むテキスト。
  mermaid.js は、それらの行や印を置かれた場所によって読むからです。
  テキストの末尾だけにあるディレクティブはそのような印ではなく、
  テキストはそれを除いたときと同じに印字します。
  詳しくは
  [同じに描かれるキーワードの後のテキスト](#同じに描かれるキーワードの後のテキスト)
  を参照してください。
  テキストを終えるコメントも、そのような印ではありません。
  そのときの印字は、このリストの後の最初の表のとおりです。
  テキストの先頭のディレクティブも、そのような印ではありません。
  そのときの印字は、このリストの後の 2 番目の表のとおりです。

  [fixture: pie/directives-and-semicolons/global-value]

- block 図のクラス名と requirement 図のクラス。
  図の CSS が `class` 属性の値を読める場合です。
  詳しくは [CSS が読めるクラスのテキスト](#css-が読めるクラスのテキスト)
  を参照してください。

  [fixture: block/styles/class-name-runs-kept-selector-contains]
  [fixture: requirement/class-lists/classes-with-spaces-kept-where-css-reads-class]

- `<` を含むテキストと、
  CSS が `white-space` か `white-space-collapse` （テキストの連なりを保つ 2
  つのプロパティ）を与えうるテキスト。
  `<` は、空白を保つ HTML タグ（`<pre>`）を始めるかもしれません。
  CSS がテキストに届くのは、次の 2 つの場合です。
  図のフロントマターかディレクティブが 2 つのどちらかを宣言するとき、CSS は、
  アクセシビリティのテキストを除く、図が描くすべてのテキストに届きます。
  または、図の文がスタイルでどちらかを名指し、
  その文がテキストを持つノードに向けて書かれているときです（下で定めます）。
  語がそれ以外の場所、つまりラベル、題、コメント、キー、値にあっても、
  どのテキストにも届きません。
  `A["white-space  x"]` と `%% white-space` は、
  図のテキストの連なりを空白 1 つで印字することを妨げません。

  [fixture: sequence/whitespace-between-tokens/html-tag-runs-kept]
  [fixture: block/shapes/white-space-in-label-runs-collapsed]
  [fixture: block/shapes/white-space-in-comment-runs-collapsed]
  [fixture: pie/title/white-space-comment-runs-collapsed]
  [fixture: gantt/titles-and-sections/title-white-space-comment-text-gap-one-space]
  [fixture: journey/titles-and-sections/title-white-space-comment-text-gap-one-space]
  [fixture: ishikawa/trailing-whitespace/directive-after-white-space-comment-text-gap-one-space]

  設定がプロパティを宣言するのは、フロントマターかディレクティブの文字列が、
  大文字小文字を問わず、その名前を含み、
  名前と `:` の間に空白とコメントしかないときです。
  スタイルシートの宣言と同じです。
  フォーマッターは、どのキーが文字列を持つかを読みません。
  そのため `themeCSS` と `themeVariables` の値は同じに扱います。
  `.slice { white-space: pre }`、`WHITE-SPACE: pre`、
  `white-space-collapse: preserve`、`white-space : pre`、
  `white-space/* x */: pre`、`* { color: red; white-space: pre }`、
  `white/* x */-space: pre` は、プロパティを宣言しています。
  最後の形を 11.7.0 はプロパティとして読み、
  対象にするほかの版はプロパティを読みません。
  そのため、連なりは 11.7.0 が数えるとおりに残します。
  閉じていないディレクティブも、閉じたものと同じに数えます。
  mermaid.js が読むからです（テキストの最後にある
  `%%{init: {"themeCSS": "* { white-space: pre }"}`）。
  `:` が後ろにない語、語を含むほかのプロパティの名前（`white-space-x: pre`、
  `x-white-space: pre`）、値の中の語（`font-family: white-space`）、
  コメントの中の語（`/* white-space */`）、フロントマターの `title` の、
  後ろに `:` がない語、
  ディレクティブのキーとしての語（`{"white-space": "pre"}`）は、
  何も宣言していません。
  ラベルに連なりがあるときと空白 1 つのときで、
  対象にするどの版でも図は同じでした。

  [fixture: pie/title/white-space-property-kept]
  [fixture: pie/title/uppercase-white-space-property-kept]
  [fixture: pie/title/white-space-collapse-property-kept]
  [fixture: pie/title/white-space-space-before-colon-property-kept]
  [fixture: pie/title/white-space-comment-before-colon-property-kept]
  [fixture: pie/title/white-space-comment-in-name-property-kept]
  [fixture: block/shapes/white-space-second-declaration-theme-css-runs-kept]
  [fixture: block/shapes/white-space-unclosed-directive-theme-css-runs-kept]
  [fixture: c4/argument-forms/white-space-theme-css-runs-kept]
  [fixture: pie/title/white-space-longer-property-runs-collapsed]
  [fixture: pie/title/white-space-font-family-runs-collapsed]
  [fixture: pie/title/white-space-theme-css-value-runs-collapsed]
  [fixture: pie/title/white-space-theme-css-comment-runs-collapsed]
  [fixture: pie/title/white-space-frontmatter-title-runs-collapsed]
  [fixture: pie/title/white-space-key-runs-collapsed]
  [fixture: block/shapes/white-space-name-before-theme-css-runs-collapsed]

  mermaid.js はフロントマターを YAML、ディレクティブを JSON として読みます。
  そこでは、エスケープでキーや値のどの文字も書けます（`"white\u002dspace"`）。
  そのような値が持つスタイルシート（`themeCSS`）は CSS として読み、
  そこでも `\` が文字を書きます。
  そこで、フロントマターとディレクティブのテキストは、文字列のエスケープを、
  それが書く文字に置き換えて読みます（`\n`、`\t`、`\"`、`\\`、桁数をとる `\x`、
  `\u`、`\U`、そのほかの JSON と YAML のエスケープ）。
  そのあとで、CSS のエスケープも同じように置き換えて読みます。
  文字列の中で何も書かない `\` は、CSS に任せて残します。
  フロントマターの二重引用符のスカラーの行末の `\` は、何も書かず、
  次の行の先頭の空白を除いて、その行につなぎます。
  そのため、行末の `white\` と次の行頭の `-space: pre` が語を書きます。
  フォーマッターは、フロントマターの文字列がどの種類のスカラーかを読みません。
  そのため、二重引用符のスカラーのエスケープを、どのスカラーでも読みます。
  プレーンスカラー、単一引用符のスカラー、ブロックスカラーにはエスケープがなく、
  どの `\` も CSS に任せて残すスカラーです。
  書かれたままのフロントマターは、そのスカラーのために、
  CSS のエスケープだけでも読みます。
  設定がプロパティを宣言するのは、これらの読み方のどれかがそう読めるときです。
  `white\u002dspace`、`white\x2dspace`、`white\U0000002dspace`、
  `white\\-space`、`w\\68 ite-space`、
  フロントマターのブロックスカラーや単一引用符のスカラーの中の `white\-space`
  は、語を書いています。
  引用符の前の `\`（`it\'s`、`\"Courier New\"`）は、引用符を書くか、
  エスケープにならないか、`\` のまま残るかのどれかです。
  ほかの文字を書く `\`（`\u0041`、`\t`、`themeCSS` を書く `\u0074hemeCSS`、
  語の中の `\n`）は、語の文字ではありません。
  したがって、どれも語を書いていません。
  ラベルに連なりがあるときと空白 1 つのときで、
  対象にするどの版でも図は同じでした。
  名前と `:` の間の `\n`、`\f`、`\r` は CSS の空白なので、`white-space\n: pre`、
  `white-space\f: pre`、`white-space\r: pre` はプロパティを宣言します。
  `w\\68\fite-space: pre` も同じで、改ページが CSS エスケープを終えます。
  `\u000b` は CSS の空白ではないので、
  `white-space\u000b: pre` は何も宣言しません。
  CSS エスケープは、名前や値の文字を書き、構文の文字は書きません。
  `:`、`;`、`}`、空白を書いても、名前も宣言も終えないので、
  ディレクティブが書く `white-space\\3a pre: pre`、
  `fill: red\\3b white-space: pre`、`white-space\\20 : pre`、
  `color: red\\7d white-space: pre` は、語のプロパティを宣言しません。
  mermaid.js の実体（`#45;`）は、
  フロントマターでもディレクティブでも読みません。

  [fixture: sequence/whitespace-between-tokens/escaped-theme-css-runs-kept]
  [fixture: block/shapes/escaped-directive-theme-css-runs-kept]
  [fixture: block/shapes/escaped-initialize-theme-css-runs-kept]
  [fixture: block/shapes/escaped-frontmatter-runs-kept]
  [fixture: block/shapes/escaped-json-and-css-theme-css-runs-kept]
  [fixture: block/shapes/escaped-css-code-theme-css-runs-kept]
  [fixture: block/shapes/escaped-block-scalar-theme-css-runs-kept]
  [fixture: block/shapes/escaped-long-unicode-frontmatter-runs-kept]
  [fixture: block/shapes/escaped-single-quoted-theme-css-runs-kept]
  [fixture: block/shapes/escaped-newline-before-colon-theme-css-runs-kept]
  [fixture: requirement/fields/string-value-tabs-escaped-white-space-kept]
  [fixture: gantt/task-data/colon-touching-name-escaped-white-space-kept]
  [fixture: block/shapes/escaped-frontmatter-title-runs-collapsed]
  [fixture: block/shapes/escaped-initialize-directive-runs-collapsed]
  [fixture: block/shapes/escaped-inline-directive-runs-collapsed]
  [fixture: block/shapes/escaped-key-directive-runs-collapsed]
  [fixture: block/shapes/escaped-other-directive-runs-collapsed]
  [fixture: block/shapes/escaped-unclosed-directive-runs-collapsed]
  [fixture: block/shapes/escaped-apostrophe-frontmatter-runs-collapsed]
  [fixture: block/shapes/quote-only-escape-runs-collapsed]
  [fixture: block/shapes/frontmatter-entity-runs-collapsed]
  [fixture: block/shapes/entity-in-directive-with-classdef-runs-collapsed]
  [fixture: block/shapes/entity-directive-theme-css-runs-collapsed]
  [fixture: block/shapes/entity-frontmatter-theme-css-runs-collapsed]
  [fixture: block/shapes/escaped-letter-directive-runs-collapsed]
  [fixture: block/shapes/escaped-tab-frontmatter-runs-collapsed]
  [fixture: block/shapes/escaped-newline-theme-css-runs-collapsed]
  [fixture: block/shapes/escaped-theme-css-key-runs-collapsed]
  [fixture: block/shapes/escaped-form-feed-directive-theme-css-runs-kept]
  [fixture: block/shapes/escaped-carriage-return-directive-theme-css-runs-kept]
  [fixture: block/shapes/escaped-css-and-form-feed-directive-theme-css-runs-kept]
  [fixture: block/shapes/escaped-vertical-tab-directive-theme-css-runs-collapsed]
  [fixture: block/shapes/escaped-line-end-frontmatter-theme-css-runs-kept]
  [fixture: block/shapes/escaped-colon-directive-theme-css-runs-collapsed]
  [fixture: block/shapes/escaped-semicolon-directive-theme-css-runs-collapsed]
  [fixture: block/shapes/escaped-space-directive-theme-css-runs-collapsed]
  [fixture: block/shapes/escaped-closing-brace-directive-theme-css-runs-collapsed]

  フォーマッターは、宣言を持つキーも、そのセレクターも、値も、
  それを持つスカラーの種類やディレクティブも読みません。
  どのテキストにも届かない宣言や、
  mermaid.js がどのスタイルシートでも読まない宣言も、
  図が同じに描かれても連なりを残します。
  図のどのテキストも持たないセレクター（`.nothere { white-space: pre }`）、
  テーマ変数の `fontFamily`、フロントマターの `config:` の下のキー、
  `title` の中の宣言、値 `normal` の宣言がそうです。
  別の宣言の値のあとに `;`
  なしで続く宣言（`* { color: red white-space: pre }`）もそうで、CSS はこれを、
  値に語を持つ `color` の 1 つの宣言として読みます。
  mermaid.js が読まないディレクティブの宣言もそうです（`init` と `initialize`
  以外の名前、JSON ではないテキスト。
  たとえば JSON にエスケープのない `white\-space` を持つ文字列）。
  二重引用符の文字列のエスケープを持つ、プレーンスカラー、単一引用符のスカラー、
  ブロックスカラーの宣言（`'* { white\x2dspace: pre }'`）もそうで、
  mermaid.js は書かれたとおりに読みます。

  [fixture: block/shapes/white-space-other-selector-theme-css-runs-kept]
  [fixture: block/shapes/white-space-font-family-declaration-runs-kept]
  [fixture: block/shapes/white-space-config-key-runs-kept]
  [fixture: block/shapes/white-space-frontmatter-title-declaration-runs-kept]
  [fixture: block/shapes/white-space-normal-theme-css-runs-kept]
  [fixture: er/attribute-spacing/white-space-normal-theme-css-type-runs-kept]
  [fixture: block/shapes/escaped-single-quoted-hex-theme-css-runs-kept]
  [fixture: block/shapes/escaped-plain-hex-theme-css-runs-kept]
  [fixture: block/shapes/escaped-block-scalar-hex-theme-css-runs-kept]
  [fixture: block/shapes/white-space-other-directive-theme-css-runs-kept]
  [fixture: block/shapes/white-space-invalid-json-directive-runs-kept]
  [fixture: block/shapes/white-space-after-value-theme-css-runs-kept]

  アクセシビリティのテキストである `accDescr` の連なりは、
  どのスタイルも設定も保ちません。
  `desc` 要素で、ブラウザーは図のアクセシブルな説明をそこから、
  図の CSS に関係なく、連なりをつぶして計算するからです。
  テーマ CSS `* { white-space: pre !important }` を、語のままと、
  エスケープで書いた場合の両方で、flowchart と sequence 図の説明は、
  `A  b` でも `A b` でも 10.9.8、11.7.0、11.17.2、12.0.0、
  12.3.0 で `A b` でした。
  そのため `accDescr` は、設定かスタイルがプロパティを名指す図でも、
  語のままでも、エスケープで書いても、空白 1 つで印字します。

  [fixture: sequence/whitespace-between-tokens/escaped-theme-css-description-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-classdef-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-classdef-second-style-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-classdef-before-statement-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-classdef-after-statement-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-classdef-split-by-directive-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-linkstyle-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-default-linkstyle-runs-collapsed]
  [fixture: agentflow/accessibility/escaped-classdef-runs-collapsed]
  [fixture: agentflow/accessibility/escaped-classdef-trailing-comment-runs-collapsed]
  [fixture: class/whitespace-between-tokens/escaped-classdef-runs-collapsed]
  [fixture: class/whitespace-between-tokens/escaped-style-runs-collapsed]
  [fixture: state/whitespace-between-tokens/entity-classdef-runs-collapsed]
  [fixture: state/whitespace-between-tokens/uppercase-classdef-escape-runs-collapsed]
  [fixture: flowchart/accessibility-lines/style-and-escape-joined-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escape-and-style-joined-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/classdef-and-escape-joined-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/linkstyle-and-escape-joined-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escape-and-classdef-joined-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escape-and-linkstyle-joined-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/style-and-escape-on-other-lines-runs-collapsed]
  [fixture: sequence/whitespace-between-tokens/style-text-and-escape-joined-by-semicolon-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-classdef-name-runs-collapsed]
  [fixture: flowchart/accessibility-lines/style-in-comment-with-escape-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escape-in-comment-with-style-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-classdef-in-comment-runs-collapsed]
  [fixture: flowchart/accessibility-lines/style-in-directive-with-escape-runs-collapsed]
  [fixture: flowchart/accessibility-lines/classdef-in-comment-with-escape-runs-collapsed]
  [fixture: flowchart/accessibility-lines/classdef-in-directive-with-escape-runs-collapsed]
  [fixture: flowchart/accessibility-lines/white-space-classdef-runs-collapsed]
  [fixture: flowchart/accessibility-lines/white-space-style-runs-collapsed]
  [fixture: flowchart/accessibility-lines/white-space-linkstyle-runs-collapsed]
  [fixture: flowchart/accessibility-lines/theme-css-description-runs-collapsed]
  [fixture: sequence/whitespace-between-tokens/theme-css-description-runs-collapsed]

  文がテキストに届くのは、
  文のスタイルのどれかが `white-space` か `white-space-collapse` を名指し、
  その文がテキストを持つノードに向けて書かれているときです。
  `classDef` は、
  mermaid.js
  がそのテキストの要素自身に与えるクラスに向けて書かれているときにも届きます。
  文のスタイルは、mermaid.js が文の名前の後ろから読む部分で、
  コメントとディレクティブを含みません。
  スタイルを持つ図種のそれぞれの文を、語を書いたままの形と、
  mermaid.js が受け付けるかぎり `white\-space` と `white#45;space` で、
  その図種の整形が変えるテキストのそれぞれに、
  連なりがあるときと空白 1 つのときの両方を置いて描きました。
  図種の対象にするすべての版で、その版が選ぶすべてのレイアウトで描いています。
  表は、各文が何に届くかと、そのためにどう語を書く必要があるかです。

  | 文                                                 | 整形が変えるテキスト         | 届く先                                                                                                                                     | プロパティを名指す書き方                                                                          |
  | -------------------------------------------------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
  | ブロック図の `classDef`                            | 図形のラベルの連なり         | そのクラスを持つ図形。`default`、`node`、`label`、`block`、11.17.2 からは `nodeLabel` では、すべての図形                                   | CSS が読むとおり。大文字小文字を問わず、`white-space-collapse` も、CSS エスケープ、コメント、実体 |
  | ブロック図の `style`                               | 図形のラベルの連なり         | id を名指された図形                                                                                                                        | 語のまま、`white-space` は小文字                                                                  |
  | agentflow 図の `classDef`                          | flow の題の連なり            | そのクラスを持つ flow。`cluster`、`clusters`、`cluster-label`、`nodeLabel`、`root` では、すべての flow                                     | CSS が読むとおり。大文字小文字を問わず、`white-space-collapse` も、CSS エスケープとコメント       |
  | agentflow 図の `style`                             | flow の題の連なり            | id を名指された flow                                                                                                                       | 語のまま、`white-space` は小文字                                                                  |
  | ER 図の `classDef` と `style`                      | 属性の型の連なり             | クラスを持つエンティティ、`default` が名指すエンティティ、`style` が名指すエンティティ                                                     | 語のまま、`white-space` は小文字                                                                  |
  | treemap の `classDef`（`:::` が書くクラス）        | セクションと葉の名前の連なり | そのクラスを書いたセクションか葉                                                                                                           | 語のまま、`white-space` は小文字                                                                  |
  | treemap の `classDef`（mermaid.js が与えるクラス） | セクションと葉の名前の連なり | `treemapSection` では、すべてのセクション。`treemapNode`、`treemapLeafGroup`、`leaf` に数と `x` を続けたクラス（`leaf0x`）では、すべての葉 | CSS が読むとおり。大文字小文字を問わず、`white-space-collapse` も、CSS エスケープ、コメント、実体 |

  [fixture: block/shapes/white-space-classdef-runs-kept]
  [fixture: block/shapes/white-space-uppercase-classdef-runs-kept]
  [fixture: block/shapes/white-space-collapse-classdef-runs-kept]
  [fixture: block/shapes/escaped-classdef-runs-kept]
  [fixture: block/shapes/entity-classdef-runs-kept]
  [fixture: block/shapes/white-space-style-runs-kept]
  [fixture: agentflow/containers/white-space-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-uppercase-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-collapse-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-style-flow-title-runs-kept]
  [fixture: er/attribute-spacing/white-space-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-style-type-runs-kept]
  [fixture: treemap/names/white-space-classdef-runs-kept]

  スタイルを与えるほかの文は、どの書き方でも、整形が変えるテキストに届きません。
  テキストに連なりがあるときと空白 1 つのときで、図は同じでした。
  flowchart の `classDef`、`style`、`linkStyle`、
  `linkStyle default` （subgraph の題の両端の連なりに届きうる文です）、
  agentflow 図の `linkStyle` と `linkStyle default`（flow の題の連なり）、
  class 図の `classDef` と `style`（メンバー名の両端の連なり）、
  state 図の `classDef` と `style`（そのようなテキストがありません）、
  requirement 図の `classDef` と `style`（クラスの並びは属性で、描かれません）、
  Venn 図の `style`（集合のラベルの連なり）、
  C4 の `UpdateElementStyle` と `UpdateRelStyle`（ラベルと説明の連なり）です。
  quadrant チャートは `radius`、`color`、`stroke-color`、
  `stroke-width` のほかのスタイルを取らず、usecase 図はすべてのテキストを、
  連なりを保つ HTML として描きます。

  [fixture: flowchart/subgraph-header/white-space-classdef-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/white-space-style-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/white-space-linkstyle-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/white-space-default-linkstyle-title-end-runs-collapsed]
  [fixture: agentflow/containers/white-space-linkstyle-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-default-linkstyle-flow-title-runs-collapsed]
  [fixture: class/member-lines/white-space-classdef-member-runs-collapsed]
  [fixture: class/member-lines/white-space-style-member-runs-collapsed]
  [fixture: state/whitespace-between-tokens/white-space-classdef-runs-collapsed]
  [fixture: state/whitespace-between-tokens/white-space-style-runs-collapsed]
  [fixture: requirement/accessibility-statements/white-space-classdef-runs-collapsed]
  [fixture: requirement/accessibility-statements/white-space-style-runs-collapsed]
  [fixture: requirement/class-lists/white-space-classdef-runs-collapsed]
  [fixture: requirement/class-lists/white-space-style-runs-collapsed]
  [fixture: venn/labels/white-space-style-runs-collapsed]
  [fixture: c4/argument-forms/white-space-update-element-style-runs-collapsed]
  [fixture: c4/argument-forms/white-space-update-rel-style-runs-collapsed]
  [fixture: c4/argument-forms/white-space-update-element-style-description-runs-collapsed]
  [fixture: usecase/labels/label-quote-kinds]
  [fixture: flowchart/subgraph-header/escaped-classdef-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/escaped-style-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/escaped-linkstyle-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/escaped-default-linkstyle-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/entity-classdef-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/entity-style-title-end-runs-collapsed]
  [fixture: class/member-lines/escaped-classdef-member-runs-collapsed]
  [fixture: class/member-lines/escaped-style-member-runs-collapsed]
  [fixture: class/member-lines/entity-classdef-member-runs-collapsed]
  [fixture: class/member-lines/entity-style-member-runs-collapsed]
  [fixture: state/whitespace-between-tokens/uppercase-classdef-escape-runs-collapsed]
  [fixture: state/whitespace-between-tokens/entity-classdef-runs-collapsed]
  [fixture: state/whitespace-between-tokens/uppercase-style-escape-runs-collapsed]
  [fixture: state/whitespace-between-tokens/entity-style-runs-collapsed]
  [fixture: requirement/accessibility-statements/entity-classdef-runs-collapsed]
  [fixture: requirement/accessibility-statements/entity-style-runs-collapsed]

  agentflow 図、treemap、ER 図の `classDef` と、C4 のテーマ CSS は、
  語を書いたままの形でも、対照として、
  プロパティが変えるテキストとあわせて描きました。
  flow の題、treemap の名前、ER 図の属性の型、
  C4 のラベルの語の間の連なりでは描画が変わり、
  そのような題や名前の両端の連なりでは変わりませんでした。
  そのため、「届かない」は、mermaid.js が無視する文から来たものではありません。

  [fixture: agentflow/containers/white-space-classdef-flow-title-runs-kept]
  [fixture: treemap/names/white-space-classdef-runs-kept]
  [fixture: er/attribute-spacing/white-space-classdef-type-runs-kept]
  [fixture: c4/argument-forms/white-space-theme-css-runs-kept]

  スタイルがテキストに届く道は 2 つあります。
  1 つは、文がスタイルを要素の `style` 属性に書く道です。
  ブロック図と agentflow 図の `style`、ER 図の `classDef` と `style`、
  treemap の `:::` が書くクラスの `classDef` がそうです。
  ブロック図と agentflow 図の `classDef` も、そのクラスを持つ要素には、
  この道で届きます。
  もう 1 つは、ブロック図、agentflow 図、treemap の `classDef` が、
  スタイルシートの規則 `.k > * { … }` にもなる道で、CSS が読みます。
  この規則は、`class` 属性が `k` を持つ要素に届きます。
  ブロック図と agentflow 図では、そのクラスを持つ図形や flow に届きます。
  3 つの図のどれでも、mermaid.js が要素自身に与えるクラスを持つ要素に届き、
  そのクラスは以下の段落が挙げます。
  treemap が `:::` で書くクラスは属性にだけ書かれ、ER 図には規則がありません。

  属性では、スタイルがプロパティを名指すのは、最初の `:` より前のテキストから、
  JavaScript の `trim`
  が除く空白（ノーブレークスペースも含みます）を除いたものが、
  小文字の `white-space` であるときです。
  `white-space-collapse`、ほかの大文字小文字、エスケープ、実体は、
  ここでは何も名指しません。
  文は、`\` でエスケープされていない `,` で区切って、
  スタイルを 1 つずつ読みます。
  treemap の `classDef` はスタイルを 1 つのテキストとして持ち、
  同じように区切って読みます。
  そのため `classDef k fill:red,white-space:pre` はプロパティを名指しています。
  属性は `;` を書かれたまま持つので、
  ブロック図の `style A fill:red;white-space:pre` は 1 つのスタイルで、
  そのプロパティは `fill` です。
  ER 図と treemap はこの `;` を拒否します。
  agentflow 図では `;` が文を終えるので、その後ろの `white-space:pre` は、
  スタイルを与えない別の文です。
  値の中の語（`font-family:white-space`）や、
  より長い名前の後ろの語（`white-space-x:pre`）は、プロパティを名指しません。
  連なりをつぶす値（`white-space:normal`）で名指すスタイルも、
  フォーマッターが値を読まないため、図が同じでも、書かれたまま残します。
  ブロック図の `;` が次のスタイルにつなぐ値も読みません。
  `white-space:pre;fill:red` は、その図では値 `prefill:red` として読まれますが、
  同じように書かれたまま残します。

  規則では、CSS が `classDef` のスタイルをスタイルシートの宣言として読みます。
  そのためプロパティは、大文字小文字を問わず、`white-space-collapse` でも、
  CSS エスケープやコメントを使っても名指され、
  その綴りは後ろの段落が述べるとおりです。
  ブロック図は、まず各スタイルの最初の `;` を、
  実体の終わりでないかぎり取り除き、
  ほかの `;` は宣言を終えるものとして残します。
  `fill:red;white-space:pre` は、
  値が `redwhite-space:pre` の 1 つの宣言 `fill` です。
  `fill:red;;white-space:pre`、`fill:red;stroke:blue;white-space:pre`、
  `;;white-space:pre` は、2 つ目の `;` の後ろでプロパティを宣言し、
  語をエスケープで書いた `fill:red;;white\-space:pre` も同じです。
  ブロック図と treemap は、スタイルを読む前に、
  スタイルを持つテキストの両端から、
  JavaScript の `trim` が除く空白（ノーブレークスペースも含みます）を除きます。
  ブロック図は各スタイルが単独のテキストで、
  treemap はスタイルを 1 つのテキストとして持つので、
  treemap で除かれるのは最初のスタイルの先頭と最後のスタイルの末尾だけです。
  agentflow 図は何も除かないので、
  そのクラスの規則で語の前にノーブレークスペースがあると、
  プロパティは名指されません。

  スタイルの中の `}` は、11.7.0 のブロック図と 11.8.1 の treemap で規則を閉じ、
  その後ろの宣言は、スタイルが書くセレクターを持つ別の規則になります。
  そのため `fill:red} * {white-space:pre` は、そのクラスのテキストだけでなく、
  図のすべてのテキストに届きます。
  対象にするほかの版はこの形を拒否するので、それを読む 2 つの版のために、
  すべてのテキストの連なりを残します。
  11.7.0 は、`;` を除いたあとで実体をその文字として読み、
  それ以降の版は読みません。
  `fill:red#59;;white-space:pre` は 11.7.0 だけがプロパティを宣言し、
  実体が書く `;` が宣言を終えます。
  この形でも連なりを残します。

  [fixture: block/shapes/white-space-semicolon-second-classdef-runs-collapsed]
  [fixture: block/shapes/white-space-semicolon-second-style-runs-collapsed]
  [fixture: agentflow/containers/white-space-semicolon-second-classdef-flow-title-runs-collapsed]
  [corpus fixture: er/gram-white-space-semicolon-second-classdef]
  [corpus fixture: er/gram-white-space-semicolon-second-style]
  [corpus fixture: treemap/gram-white-space-semicolon-second-classdef]
  [fixture: block/shapes/white-space-value-classdef-runs-collapsed]
  [fixture: block/shapes/white-space-longer-property-classdef-runs-collapsed]
  [fixture: agentflow/containers/white-space-value-classdef-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-longer-property-classdef-flow-title-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-value-classdef-type-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-longer-property-classdef-type-runs-collapsed]
  [fixture: treemap/names/white-space-value-classdef-runs-collapsed]
  [fixture: treemap/names/white-space-longer-property-classdef-runs-collapsed]
  [test: a no-break space before the colon of a block classDef]
  [test: a no-break space before the colon of a block style]
  [test: a no-break space before the colon of an agentflow classDef]
  [test: a no-break space before the colon of an agentflow style]
  [test: a no-break space before the colon of an ER classDef]
  [test: a no-break space before the colon of an ER style]
  [test: a no-break space before the colon of a treemap classDef]
  [fixture: block/shapes/white-space-semicolons-classdef-runs-kept]
  [fixture: block/shapes/white-space-double-semicolon-classdef-runs-kept]
  [fixture: block/shapes/white-space-leading-semicolons-classdef-runs-kept]
  [fixture: block/shapes/escaped-double-semicolon-classdef-runs-kept]
  [fixture: block/shapes/white-space-closing-brace-classdef-runs-kept]
  [fixture: treemap/names/white-space-closing-brace-classdef-runs-kept]
  [fixture: block/shapes/entity-double-semicolon-classdef-runs-kept]
  [fixture: block/shapes/white-space-joined-value-classdef-runs-kept]
  [test: a no-break space before the word in a block classDef of a class of mermaid.js]
  [test: a no-break space before the word in the second style of a block classDef of a class of mermaid.js]
  [test: a no-break space before the word spelled with an escape in a block classDef of a class of mermaid.js]
  [test: a no-break space before the word in an agentflow classDef of a class of mermaid.js]
  [test: a no-break space before the word in the second style of an agentflow classDef of a class of mermaid.js]
  [test: a no-break space before the word spelled with an escape in an agentflow classDef of a class of mermaid.js]
  [test: a no-break space before the word in a treemap classDef of a class of mermaid.js]
  [test: a no-break space before the word in the second style of a treemap classDef of a class of mermaid.js]
  [test: a no-break space before the word spelled with an escape in a treemap classDef of a class of mermaid.js]

  ブロック図の `classDef` は、そのクラスを持つ図形のラベルに届き、
  `style` は id を名指した図形のラベルに届きます。
  ブロックの複合の中でも同じです。
  図形がクラスを持つのは、`class` 文が図形の id と、
  id の後ろの語のうちそのクラスを名指すときです（`class A k m` は `k` と `m`
  を名指します）。
  文がどこにあっても、`classDef` より前にあっても同じです。
  または、クラスが、
  mermaid.js がすべての図形のラベルの要素に与えるクラスのときです。
  `default`、`node`、`label`、`block`、11.17.2 からは `nodeLabel` がそれで、
  これらの `classDef` は、`class` 文なしにすべての図形に届きます。
  id は `,` で区切ります。
  id の末尾の空白は id の一部ではなく、先頭の空白は一部なので、
  `class A, B k` は、`A` と、図形ではない id ` B` にクラスを与えます。
  クラスは書かれた大文字小文字のまま比べます。
  また、プロパティを名指さない 2 つ目の `classDef` は、1 つ目を取り消しません。
  別の図形のラベル、
  クラスか `style` を与えられた複合ブロック（`block:C` への
  `class C k`）の中の図形のラベル、どの `class` 文も届かず、
  mermaid.js もラベルの要素に与えないクラス（`edgeLabel`）の `classDef`、
  別の大文字小文字か `white-space-collapse` で名指す `style` は届きません。
  ラベルに連なりがあるときと空白 1 つのときで、
  対象にするどの版でも図は同じでした。
  10.9.8 と 11.7.0 は、`nodeLabel` を連なりがあってもなくても同じに描きます。

  [fixture: block/shapes/white-space-classdef-runs-kept]
  [fixture: block/shapes/white-space-default-classdef-runs-kept]
  [fixture: block/shapes/white-space-second-style-classdef-runs-kept]
  [fixture: block/shapes/white-space-uppercase-classdef-runs-kept]
  [fixture: block/shapes/white-space-collapse-classdef-runs-kept]
  [fixture: block/shapes/white-space-split-by-directive-classdef-runs-kept]
  [fixture: block/shapes/white-space-split-by-ignored-semicolon-classdef-runs-kept]
  [fixture: block/shapes/white-space-semicolon-second-classdef-runs-collapsed]
  [fixture: block/shapes/white-space-style-runs-kept]
  [fixture: block/shapes/white-space-second-style-runs-kept]
  [fixture: block/shapes/white-space-space-before-colon-style-runs-kept]
  [fixture: block/shapes/white-space-split-by-directive-style-runs-kept]
  [fixture: block/shapes/white-space-style-in-composite-runs-kept]
  [fixture: block/shapes/white-space-classdef-in-composite-runs-kept]
  [fixture: block/shapes/white-space-style-other-shape-runs-collapsed]
  [fixture: block/shapes/white-space-style-composite-runs-collapsed]
  [fixture: block/shapes/white-space-uppercase-style-runs-collapsed]
  [fixture: block/shapes/white-space-collapse-style-runs-collapsed]
  [fixture: block/shapes/white-space-semicolon-second-style-runs-collapsed]
  [fixture: block/shapes/white-space-normal-classdef-runs-kept]
  [fixture: block/shapes/white-space-normal-style-runs-kept]
  [fixture: block/shapes/escaped-classdef-runs-kept]
  [fixture: block/shapes/escaped-default-classdef-runs-kept]
  [fixture: block/shapes/escaped-class-list-classdef-runs-kept]
  [fixture: block/shapes/escaped-class-before-classdef-runs-kept]
  [fixture: block/shapes/escaped-class-two-words-classdef-runs-kept]
  [fixture: block/shapes/escaped-redefined-classdef-runs-kept]
  [fixture: block/shapes/escaped-class-directive-classdef-runs-kept]
  [fixture: block/shapes/escaped-class-comment-line-classdef-runs-kept]
  [fixture: block/shapes/escaped-class-space-before-id-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-other-shape-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-composite-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-unused-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-class-name-case-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-style-runs-collapsed]
  [fixture: block/shapes/entity-style-runs-collapsed]
  [fixture: block/shapes/white-space-class-two-words-runs-kept]
  [fixture: block/shapes/white-space-class-id-after-space-runs-collapsed]
  [fixture: block/shapes/white-space-class-id-before-comma-runs-kept]
  [fixture: block/shapes/white-space-class-ids-comma-runs-kept]
  [fixture: block/shapes/white-space-redefined-classdef-runs-kept]
  [fixture: block/shapes/white-space-class-before-classdef-runs-kept]
  [fixture: block/shapes/white-space-class-case-runs-collapsed]
  [fixture: block/shapes/white-space-own-class-node-classdef-runs-kept]
  [fixture: block/shapes/white-space-own-class-label-classdef-runs-kept]
  [fixture: block/shapes/white-space-own-class-block-classdef-runs-kept]
  [fixture: block/shapes/white-space-own-class-node-label-classdef-runs-kept]
  [fixture: block/shapes/escaped-own-class-node-classdef-runs-kept]
  [fixture: block/shapes/white-space-own-class-edge-label-classdef-runs-collapsed]

  agentflow 図の `classDef` は、そのクラスを持つ flow の題に届き、
  `style` は id を名指した flow の題に届きます。
  flow がクラスを持つのは、`class` 文がその id を名指すとき、
  または id の後ろに `:::` とクラスが続くとき（`F:::k`、`F:::k --> Y` も）です。
  `class` 文の id の後ろのテキストは 1 つのクラス名で、
  空白で区切った `class F k m` は拒否され、`class F k,m` はクラス `k,m` を与え、
  `classDef k,m` は 2 つのクラスを名指します。
  flow は、mermaid.js が題の要素に与えるクラスも持ちます。
  `cluster`、`clusters`、`cluster-label`、`nodeLabel`、`root` がそれで、
  これらの `classDef` は、`class` 文なしにすべての flow に届きます。
  プロパティを名指さない 2 つ目の `classDef` は、1 つ目を取り消しません。
  クラス `default` はどの flow にも届かず、
  頂点に mermaid.js が与える `node` も届かず、
  flow でない頂点に与えたクラスは題に届きません。

  [fixture: agentflow/containers/white-space-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-class-list-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-class-before-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-classdef-list-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-redefined-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-second-style-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-uppercase-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-collapse-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-space-before-colon-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-split-by-directive-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-split-by-ignored-semicolon-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-style-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-second-style-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-split-by-directive-style-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-class-other-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-class-with-comma-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-default-classdef-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-vertex-class-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-semicolon-second-classdef-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-style-other-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-uppercase-style-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-collapse-style-flow-title-runs-collapsed]
  [fixture: agentflow/containers/white-space-normal-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-normal-style-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-triple-colon-class-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-triple-colon-class-edge-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-own-class-cluster-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-own-class-clusters-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-own-class-cluster-label-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-own-class-node-label-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-own-class-root-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/escaped-own-class-cluster-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-own-class-node-classdef-flow-title-runs-collapsed]
  [corpus fixture: agentflow/gram-class-two-class-words]

  ER 図の `classDef` と `style` は、エンティティの属性の型に届きます。
  エンティティがクラスを持つのは、`class` 文がそれを名指すとき、
  名前の後ろに `:::` とクラスが続くとき（`A:::k {`、`A:::k,m {`、
  `A:::k ||--o{ B : x`。id になるのは名前で、後ろに続く別名ではありません）、
  またはクラスが `default` のときで、すべてのエンティティがそれを持ちます。
  引用符で書いたエンティティの名前は、引用符の間のテキストです。
  別のエンティティの属性の型には届きません。

  [fixture: er/attribute-spacing/white-space-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-class-statement-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-class-list-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-class-before-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-classdef-list-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-default-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-header-after-block-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-header-two-classes-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-header-class-only-its-entity-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-relationship-class-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-quoted-entity-header-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-quoted-entity-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-alias-name-class-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-two-blocks-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-second-style-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-space-before-colon-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-split-by-directive-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-split-by-ignored-semicolon-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-style-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-style-list-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-class-other-entity-type-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-style-other-entity-type-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-alias-class-type-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-uppercase-classdef-type-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-uppercase-style-type-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-collapse-classdef-type-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-collapse-style-type-runs-collapsed]
  [fixture: er/attribute-spacing/white-space-normal-classdef-type-runs-kept]
  [fixture: er/attribute-spacing/white-space-normal-style-type-runs-kept]

  treemap の `classDef` は、
  `:::` とそのクラスを書いたセクションか葉の名前に届きます。
  `classDef` が後ろにあっても同じです。
  `treemapSection` ではすべてのセクションの名前に、
  `treemapNode` と `treemapLeafGroup` ではすべての葉の名前に届きます。
  最大の値を持つ葉のクラス `leaf0x`、その次の葉のクラス `leaf1x` のように、
  mermaid.js が値の並びの中の位置で与えるクラスも、その葉の名前に届きます。
  フォーマッターは値を読まないので、どの数のクラスも、
  すべての葉のクラスとして扱います。
  そのため、数が、どの葉でもないとき、
  または連なりを持つ葉とは別の葉であるとき（連なりを持つ葉が 1 つだけか、
  最大の値を持つときの `leaf1x`）は、図が同じでも連なりを残します。
  クラスは書かれた大文字小文字のまま比べます。
  プロパティを名指さない 2 つ目の `classDef` は、1 つ目を取り消しません。
  セクションは自分の名前に届き、子の名前には届きません。
  クラス `default` と、
  セクションと葉を持つ要素に mermaid.js が与える `treemapContainer` は、
  どれにも届きません。

  [fixture: treemap/names/white-space-classdef-runs-kept]
  [fixture: treemap/names/white-space-section-classdef-runs-kept]
  [fixture: treemap/names/white-space-classdef-after-runs-kept]
  [fixture: treemap/names/white-space-redefined-classdef-runs-kept]
  [fixture: treemap/names/white-space-second-style-classdef-runs-kept]
  [fixture: treemap/names/white-space-space-before-colon-classdef-runs-kept]
  [fixture: treemap/names/white-space-split-by-directive-classdef-runs-kept]
  [fixture: treemap/names/white-space-other-leaf-runs-collapsed]
  [fixture: treemap/names/white-space-section-class-child-runs-collapsed]
  [fixture: treemap/names/white-space-class-case-runs-collapsed]
  [fixture: treemap/names/white-space-uppercase-classdef-runs-collapsed]
  [fixture: treemap/names/white-space-collapse-classdef-runs-collapsed]
  [fixture: treemap/names/white-space-default-classdef-runs-collapsed]
  [fixture: treemap/names/white-space-normal-classdef-runs-kept]
  [fixture: treemap/names/white-space-own-class-section-classdef-runs-kept]
  [fixture: treemap/names/white-space-own-class-leaf-node-classdef-runs-kept]
  [fixture: treemap/names/white-space-own-class-leaf-group-classdef-runs-kept]
  [fixture: treemap/names/white-space-own-class-leaf-number-classdef-runs-kept]
  [fixture: treemap/names/white-space-own-class-other-leaf-number-classdef-runs-kept]
  [fixture: treemap/names/white-space-own-class-absent-leaf-number-classdef-runs-kept]
  [fixture: treemap/names/escaped-own-class-leaf-node-classdef-runs-kept]
  [fixture: treemap/names/white-space-own-class-container-classdef-runs-collapsed]

  ブロック図と agentflow 図の `classDef` の規則と、treemap の `classDef` の、
  mermaid.js が与えるクラスの規則では、
  `\` でエスケープされていない最初の `:` より前のテキストが、
  コメントと両端の空白を除き、大文字小文字を問わず、CSS エスケープを、
  それが書く文字に置き換えたあとで（16 進数字 1〜6 桁（`0`〜`9` と、
  大文字小文字を問わない `a`〜`f`）とその後ろの空白 1 つか、
  `\` の後ろのそれ以外の 1 文字）、
  ブロック図と treemap ではさらに先に実体（`#`、文字の 10 進数字か `bsol`、
  `;`）を、それが書く文字に置き換えたあとで、
  `white-space` か `white-space-collapse` になるとき、
  プロパティを名指しています。
  `white\-space`、`WHITE\-SPACE`、`w\hite-space`、`\77hite-space`、
  `\0057 hite-space`、`\000077hite-space`、
  `\77` の後ろにタブを置いて `hite-space` を続けた形、`white\2dspace`、
  `white\2Dspace`、`white\-space-collapse`、`/* x */white\-space`、
  `white/* x */-space`、コロンの前に空白を置いた `white\-space `、
  スタイルの先頭に空白を置いた同じ形、
  `classDef` の 2 つ目のスタイル（`fill:red,white\-space:pre`）は、
  プロパティを名指しています。
  `white#45;space`、`#119;hite-space`、`white#92;-space`、
  `white#bsol;-space` も同じです。
  `stroke\-width`、`fill:red\,x`、`fill:red\ ,stroke:blue`、`fill:red\\`、
  `fill:red\31 ,stroke:blue`、`w\xhite-space`、
  `whit\e-space` と `white-spac\e`（エスケープは 16 進の文字 `e` を取り、
  U+000E を書きます）、
  `\77` の後ろにノーブレークスペースを置いて `hite-space`
  を続けた形（ノーブレークスペースは CSS の空白ではないので、
  エスケープを終えません）、
  `\0000077hite-space`（エスケープは 7 桁のうち 6 桁を取ります）、
  `\77  hite-space`（エスケープは 2 つの空白のうち 1 つを取ります）、
  `font-family:\'Courier\'`、スタイルの末尾の `\`、ほかの文字の実体（`#46;`、
  `#hyphen;`）、`;` のない実体、スタイルを閉じる色の数（`fill:#333;`）、
  語で始まるほかのプロパティ（`white\-space-x`）、
  値の中の語（`font-family:white\-space`）、
  ブロック図が取り除く最初の `;` の後ろの宣言（`fill:red;white\-space:pre`）、
  エスケープが書くコロン（`white\-space\3a pre:pre`）は、
  プロパティを名指していません。
  ラベルに連なりがあるときと空白 1 つのときで、
  対象にするどの版でも図は同じでした。
  スタイルの中のディレクティブは読まれないので、
  `white\%%{init: {}}%%-space` はプロパティを名指しています。
  そのクラスを持つ図形のラベルは、`\` で語を書くと対象にするすべての版で、
  実体で書くか語の中にコメントを置くと 11.7.0 だけで（treemap では 11.8.1
  だけで）、連なりがあるときと空白 1 つのときで図が異なりました。
  連なりは、11.7.0 と 11.8.1 が対象にする版なので、これらの書き方でも残します。
  agentflow 図は、語の中のコメントを 2 つの名前として読むので、
  `white/* x */-space` はそこではプロパティを名指しません。
  `white\-space`、`w\68 ite-space`、2 つ目のスタイルで語をエスケープで書いた形、
  `/**/white-space` は、対象にするすべての版で名指しています。

  [fixture: block/shapes/escaped-classdef-runs-kept]
  [fixture: block/shapes/escaped-uppercase-classdef-runs-kept]
  [fixture: block/shapes/escaped-letter-classdef-runs-kept]
  [fixture: block/shapes/escaped-code-classdef-runs-kept]
  [fixture: block/shapes/escaped-code-letter-classdef-runs-kept]
  [fixture: block/shapes/escaped-code-upper-letter-classdef-runs-kept]
  [fixture: block/shapes/escaped-code-with-terminator-classdef-runs-kept]
  [fixture: block/shapes/escaped-code-six-digits-classdef-runs-kept]
  [fixture: block/shapes/escaped-code-tab-terminator-classdef-runs-kept]
  [fixture: block/shapes/escaped-collapse-classdef-runs-kept]
  [fixture: block/shapes/escaped-space-before-colon-classdef-runs-kept]
  [fixture: block/shapes/escaped-comment-classdef-runs-kept]
  [fixture: block/shapes/white-space-comment-in-name-classdef-runs-kept]
  [fixture: block/shapes/escaped-leading-spaces-classdef-runs-kept]
  [fixture: block/shapes/escaped-second-style-classdef-runs-kept]
  [fixture: block/shapes/escaped-directive-in-name-classdef-runs-kept]
  [fixture: block/shapes/entity-classdef-runs-kept]
  [fixture: block/shapes/entity-letter-classdef-runs-kept]
  [fixture: block/shapes/entity-uppercase-classdef-runs-kept]
  [fixture: block/shapes/entity-leading-zeros-classdef-runs-kept]
  [fixture: block/shapes/entity-backslash-classdef-runs-kept]
  [fixture: block/shapes/entity-named-backslash-classdef-runs-kept]
  [fixture: block/shapes/escaped-width-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-comma-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-space-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-backslash-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-other-letter-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-digit-code-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-end-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-apostrophe-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-code-seven-digits-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-code-two-whitespaces-classdef-runs-collapsed]
  [fixture: block/shapes/entity-other-character-runs-collapsed]
  [fixture: block/shapes/entity-named-other-character-runs-collapsed]
  [fixture: block/shapes/entity-without-semicolon-runs-collapsed]
  [fixture: block/shapes/entity-hex-color-runs-collapsed]
  [fixture: block/shapes/escaped-other-property-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-value-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-semicolon-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-code-colon-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-code-letter-in-word-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-code-letter-at-end-classdef-runs-collapsed]
  [test: a no-break space after the code of an escape in the property of a block classDef]
  [fixture: agentflow/containers/escaped-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/escaped-code-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/escaped-second-style-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-comment-classdef-flow-title-runs-kept]
  [fixture: agentflow/containers/white-space-comment-in-name-classdef-flow-title-runs-collapsed]
  [fixture: treemap/names/entity-own-class-classdef-runs-kept]
  [fixture: treemap/names/white-space-comment-in-name-own-class-classdef-runs-kept]

  ほかの文は、そのような書き方を語として読みません。
  ブロック図の `style`、agentflow 図の `style`、ER 図の `classDef` と `style`、
  treemap の `:::` が書くクラスの `classDef`、ほかの図種の文を、
  mermaid.js が受け付けるかぎり `white\-space` と `white#45;space` で描くと、
  テキストに連なりがあるときと空白 1 つのときで図は同じでした。
  ただし、class 図の `classDef` と `style` は除きます。
  語を `w\hite-space` と書くと、11.7.0 とそれ以降の版で、
  メンバーの語の間の連なりの描画が変わりますが、
  メンバーの連なりは書かれたまま残すので、整形が変えるテキストには届きません。
  flowchart と agentflow 図は、`linkStyle` の実体と、
  `classDef` や `style` の最初のスタイルの実体を拒否します。
  実体の `;` が文を終えるからです。
  別のスタイルの後ろでは受け付け、`;` なしで読みます（`white#45space`）。
  それも同じに描かれます。
  ER 図と requirement 図はスタイルの中の `\` を拒否し、
  requirement 図は別のスタイルの後ろでだけ実体を受け付けます。
  usecase 図、Venn 図、quadrant チャートは、
  スタイルの中の語を `\` や実体で書くと拒否するので、
  そのような書き方はありません。
  10.9.8 は、スタイルを 2 つ以上持つ class 図の `classDef` を拒否し、
  スタイル 1 つの `classDef` は同じに描きます。
  class 図の `style` も同じに描きます。

  [fixture: agentflow/containers/escaped-style-flow-title-runs-collapsed]
  [fixture: agentflow/containers/escaped-linkstyle-flow-title-runs-collapsed]
  [fixture: agentflow/containers/escaped-default-linkstyle-flow-title-runs-collapsed]
  [fixture: agentflow/containers/entity-classdef-flow-title-runs-collapsed]
  [fixture: agentflow/containers/entity-style-flow-title-runs-collapsed]
  [fixture: er/attribute-spacing/entity-classdef-type-runs-collapsed]
  [fixture: er/attribute-spacing/entity-style-type-runs-collapsed]
  [fixture: er/whitespace-between-tokens/entity-classdef-runs-collapsed]
  [fixture: er/whitespace-between-tokens/entity-style-runs-collapsed]
  [fixture: treemap/names/escaped-classdef-runs-collapsed]
  [fixture: treemap/names/entity-classdef-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-style-runs-collapsed]
  [fixture: flowchart/accessibility-lines/entity-style-runs-collapsed]
  [fixture: flowchart/accessibility-lines/entity-classdef-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-width-classdef-runs-collapsed]
  [fixture: flowchart/accessibility-lines/escaped-width-linkstyle-runs-collapsed]
  [fixture: agentflow/accessibility/escaped-style-runs-collapsed]
  [fixture: agentflow/accessibility/entity-style-runs-collapsed]
  [fixture: agentflow/accessibility/entity-classdef-runs-collapsed]
  [fixture: agentflow/accessibility/escaped-linkstyle-runs-collapsed]
  [fixture: agentflow/accessibility/escaped-default-linkstyle-runs-collapsed]
  [fixture: class/whitespace-between-tokens/escaped-width-style-runs-collapsed]
  [fixture: class/whitespace-between-tokens/entity-classdef-runs-collapsed]
  [fixture: class/whitespace-between-tokens/entity-style-runs-collapsed]
  [corpus fixture: flowchart/db-white-space-entity-second-classdef]
  [corpus fixture: flowchart/db-white-space-entity-second-style]
  [corpus fixture: flowchart/gram-white-space-entity-classdef]
  [corpus fixture: flowchart/gram-white-space-entity-default-linkstyle]
  [corpus fixture: flowchart/gram-white-space-entity-linkstyle]
  [corpus fixture: flowchart/gram-white-space-entity-style]
  [corpus fixture: agentflow/db-white-space-entity-second-classdef]
  [corpus fixture: agentflow/db-white-space-entity-second-style]
  [corpus fixture: agentflow/gram-white-space-entity-classdef]
  [corpus fixture: agentflow/gram-white-space-entity-default-linkstyle]
  [corpus fixture: agentflow/gram-white-space-entity-linkstyle]
  [corpus fixture: agentflow/gram-white-space-entity-style]
  [corpus fixture: er/gram-white-space-backslash-classdef]
  [corpus fixture: er/gram-white-space-backslash-style]
  [corpus fixture: requirement/db-white-space-entity-second-classdef]
  [corpus fixture: requirement/db-white-space-entity-second-style]
  [corpus fixture: requirement/gram-white-space-backslash-classdef]
  [corpus fixture: requirement/gram-white-space-backslash-style]
  [corpus fixture: requirement/gram-white-space-entity-classdef]
  [corpus fixture: requirement/gram-white-space-entity-style]
  [corpus fixture: usecase/gram-white-space-backslash-classdef]
  [corpus fixture: usecase/gram-white-space-backslash-style]
  [corpus fixture: usecase/gram-white-space-entity-classdef]
  [corpus fixture: usecase/gram-white-space-entity-style]
  [corpus fixture: quadrant/db-white-space-classdef]
  [corpus fixture: quadrant/gram-white-space-backslash-classdef]
  [corpus fixture: quadrant/gram-white-space-entity-classdef]
  [corpus fixture: venn/gram-grid-backslash-style-key]
  [corpus fixture: venn/gram-grid-entity-style-key]
  [corpus fixture: venn/gram-white-space-backslash-style]
  [corpus fixture: venn/gram-white-space-entity-style]

  ラベルやコメントの中の `\` や実体は、スタイルとして数えません。
  mermaid.js はコメントの中の文を読まず、ラベルはスタイルではないからです。

  [fixture: block/shapes/label-backslash-runs-collapsed]
  [fixture: block/shapes/label-spelled-with-backslash-runs-collapsed]
  [fixture: block/shapes/label-spelled-with-entity-runs-collapsed]
  [fixture: block/shapes/entity-in-label-runs-collapsed]
  [fixture: block/shapes/entity-in-label-with-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-classdef-in-label-runs-collapsed]
  [fixture: block/shapes/entity-in-comment-with-classdef-runs-collapsed]
  [fixture: block/shapes/escaped-classdef-in-comment-runs-collapsed]

- mermaid.js が HTML として描くラベル。
  flowchart と agentflow 図のノードと辺、state 図の説明、遷移、ノート、
  mindmap のノード、class 図の関係のラベル、usecase 図のすべてのテキストです。
  最大幅に達したラベルは `white-space: break-spaces` で配置され、
  連なりを描きます。
  （[`createText`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/createText.ts#L61-L77)）。
  ラベルがその幅に達するかどうかは、フォントと幅の設定によりますが、
  フォーマッターはそれらを知りません。
  連なりを持つ長いラベルを、連なりがある形とない形で描くと、画素が異なりました。
  flowchart のノードでは、11.7.0、11.17.2、12.0.0、
  12.3.0 がそのラベルを折り返し、連なりを描きます。
  10.9.8 は 1 行に描き、どちらも同じです。
  詳しくは
  [対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
  を参照してください。

  [fixture: flowchart/label-inner-whitespace/inner-whitespace-kept]
  [fixture: agentflow/labels/labels-padding]
  [fixture: state/descriptions-and-labels/text-kept]
  [fixture: mindmap/node-text/inner-whitespace-kept]
  [fixture: usecase/labels/label-interior-kept] [fixture: class/labels/spaced]
  [fixture: flowchart/label-inner-whitespace/long-label-run-kept]

- state 図の、別名の定義の 2 つ目の説明と、説明を 2 つ以上持つ状態の説明。
  `flowchart.htmlLabels` が `false` のとき、版の中には、
  すべての空白を残す SVG のテキストとして描くものがあります。
  それぞれを、その設定で、空白 2 つの連なりと空白 1 つで、10.9.8、11.7.0、
  11.17.2、12.0.0、12.3.0 に描かせると、10.9.8 と 11.7.0 で画素が異なりました。

  [fixture: state/aliases/second-description-inner-run-kept]
  [fixture: state/descriptions-and-labels/several-descriptions-runs-kept]

- class のメンバーの属性名、メソッド名、引数と、
  requirement と element のフィールドの値。
  対象にする一部の版が、テキストを折り返すと連なりを描くので、
  どの長さでも連なりを残します。
  フォーマッターは、折り返す幅を知らないからです。
  class のメンバーは、
  設定なしでは 11.7.0 と 11.17.2 が長いテキストの連なりを描き、
  `flowchart.htmlLabels: false` では 10.9.8、11.7.0、
  11.17.2 が長いテキストの連なりを描きます。
  この設定の 10.9.8 は短いテキストの連なりも描きます。
  requirement と element のフィールドの値は、設定なしでも、
  `flowchart.htmlLabels: false` でも、10.9.8、11.7.0、
  11.17.2 が長いテキストの連なりを描きます。
  引用符で囲んだ値の先頭の連なりも同じで、
  末尾の連なりは 11.7.0 と 11.17.2 が描きます。
  メンバーの可視性記号の後の空白は、空白 1 つで印字します。
  メソッドの記号の後の連なりは、対象にするどの版も描きません。
  属性の記号の後の連なりを描くのは `flowchart.htmlLabels: false` の 10.9.8
  だけなので、下で定義する `htmlLabels` を名指しうる図では、そこを残します。

  [fixture: class/member-lines/long-attribute-runs-kept]
  [fixture: class/member-lines/long-method-runs-kept]
  [fixture: requirement/fields/long-text-runs-kept]
  [fixture: requirement/fields/long-element-type-runs-kept]
  [fixture: requirement/fields/string-value-end-runs-kept]
  [fixture: class/member-lines/visibility-tab-kept]
  [fixture: class/member-lines/html-labels-mark-run-attribute-kept]
  [fixture: class/member-lines/name-tabs-kept]
  [fixture: requirement/fields/string-value-end-tabs-kept]
  [fixture: class/member-lines/html-labels-mixed-mark-gap-kept]
  [fixture: class/member-lines/html-labels-comment-mark-gap-kept]
  [fixture: class/member-lines/uppercase-html-labels-mark-gap-collapsed]
  [fixture: class/member-lines/escaped-html-labels-mark-gap-kept]

- flowchart の subgraph の題（題になる名前を含みます）の、語の間の連なり。
  対象にする一部の版が、題を折り返すと連なりを描くので、どの長さでも残します。
  メンバーのある subgraph では、設定なしの 11.7.0 が長い題の連なりを描きます。
  `flowchart.htmlLabels: false` の 10.9.8 は、ELK レンダラーでも、
  短い題と長い題の連なりを描きます。
  空の subgraph では、設定なしで dagre の配置を使う 11.7.0、11.17.2、12.0.0、
  12.3.0 が長い題の連なりを描きます。
  題の端の連なりは、その設定でも、対象にするどの版も空白 1 つと同じに描くので、
  空白 1 つで印字します。
  Markdown の題、データブロックがある subgraph の題、
  `swimlane` と書く図（設定の中でエスケープを使った `swim\u006cane`
  も含みます）や、
  フロントマターかディレクティブが
  [`white-space`](#同じに描かれるテキスト中の空白の連なり)
  を宣言する図のすべての題は、書かれたまま残します。
  flowchart の `classDef`、`style`、`linkStyle`、`linkStyle default` は、
  どの書き方でもどの題にも届きません。
  題の端に連なりがあるときと空白 1 つのときで、図は同じでした。

  [fixture: flowchart/subgraph-header/long-title-with-member-runs-kept]
  [fixture: flowchart/subgraph-header/long-empty-title-runs-kept]
  [fixture: flowchart/whitespace-between-tokens/subgraph-name-runs-kept]
  [fixture: flowchart/whitespace-between-tokens/subgraph-quoted-name-runs-kept]
  [fixture: flowchart/subgraph-header/title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/name-trailing-run-collapsed]
  [fixture: flowchart/subgraph-header/markdown-title-runs-kept]
  [fixture: flowchart/subgraph-header/collapsed-title-runs-kept]
  [fixture: flowchart/subgraph-header/swimlane-title-runs-kept]
  [fixture: flowchart/subgraph-header/layout-swimlane-title-runs-kept]
  [fixture: flowchart/subgraph-header/collapsed-quoted-name-title-runs-kept]
  [fixture: flowchart/subgraph-header/collapsed-markdown-name-title-runs-kept]
  [fixture: flowchart/subgraph-header/collapsed-spaced-name-title-runs-kept]
  [fixture: flowchart/subgraph-header/collapsed-generated-id-title-runs-kept]
  [fixture: flowchart/subgraph-header/long-markdown-title-runs-kept]
  [fixture: flowchart/subgraph-header/markdown-title-end-runs-kept]
  [fixture: flowchart/subgraph-header/data-block-title-end-runs-kept]
  [fixture: flowchart/subgraph-header/swimlane-title-end-runs-kept]
  [fixture: flowchart/subgraph-header/white-space-classdef-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/white-space-style-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/white-space-linkstyle-title-end-runs-collapsed]
  [fixture: flowchart/subgraph-header/white-space-default-linkstyle-title-end-runs-collapsed]

- `htmlLabels` を名指しうるブロック図の形のラベルの、語の間の連なり。
  `htmlLabels` を名指しうる図とは、mermaid.js が読むのと同じ大文字小文字で、
  テキストのどこかにそのキーがある図か、フロントマターかディレクティブが、
  文字列のエスケープでキーを書いている図です（`"html\u004cabels"`）。
  読み方は上で定義したとおりです。
  `flowchart.htmlLabels: false` では、10.9.8 と 11.7.0 が、
  composite block の中でも、短いラベルと長いラベルの連なりを描きます。
  設定は `%%{init: ...}%%`、`%%{initialize: ...}%%`、
  フロントマターの `config:` で描きました。
  最上位の `htmlLabels: false` は、どの結果も変えませんでした。
  フロントマターかディレクティブが
  [`white-space`](#同じに描かれるテキスト中の空白の連なり) を宣言する図と、
  `classDef` か `style` が届くラベルでは、
  そのようなラベルの端の連なりも書かれたまま残します。
  それ以外では、対象にするどの版も端の連なりを描かないので、
  空白 1 つで印字します。

  [fixture: block/shapes/html-labels-label-tabs]
  [fixture: block/shapes/html-labels-long-label-runs-kept]
  [fixture: block/shapes/html-labels-composite-label-runs-kept]
  [fixture: block/shapes/html-labels-initialize-runs-kept]
  [fixture: block/shapes/html-labels-comment-runs-kept]
  [fixture: block/shapes/escaped-html-labels-directive-runs-kept]
  [fixture: block/shapes/escaped-html-labels-frontmatter-runs-kept]
  [fixture: block/shapes/uppercase-html-labels-runs-collapsed]

  図のテキストの外の設定は読みません。

  [fixture: block/shapes/html-labels-directive-runs-kept]
  [fixture: block/shapes/html-labels-frontmatter-runs-kept]
  [fixture: block/shapes/html-labels-label-end-runs-collapsed]

- agentflow 図の `flow` の題のうち、
  mermaid.js が flow の幅つきで描いて折り返すもの。
  題が Markdown 文字列の場合は、`rect` と `createContainerGroup` が、
  Markdown の題を幅つきの `createText` に渡し、
  それ以外の題は幅を渡さない `createLabel` に渡します。
  （[`rect`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/clusters.js#L40-L50)、
  [`createContainerGroup`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/clusters.js#L555-L564)、
  [`createLabel`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/createLabel.js#L38-L50)）。
  flow にデータブロックがある場合は、`S@{ view: collapsed }` が、
  flow を折り畳んだグループとして描き、
  `labelHelper` が題を幅つきの `createText` に渡します。
  `getData` が、その形を選びます。
  （[`labelHelper`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/util.ts#L89-L104)、
  [`getData`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/agentflow/agentflowDb.ts#L1794-L1815)）。
  図がレーンを描く場合は、
  フロントマターとディレクティブに書ける設定
  `layout: swimlane`（エスケープで書いた `swim\u006cane` も含みます）で、
  すべてのグループの形がレーンになり、`swimlane` が幅つきで描きます。
  （[すべてのグループの形をレーンにする](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/layout-algorithms/swimlanes/helpers.ts#L174)、
  [`swimlane`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/clusters/swimlane.js#L50-L55)）。
  この 3 種類の長い題は、どれも、12.0.0 と 12.3.0 が、
  連なりのある形を空白 1 つの形と違う形に描きました。
  それ以外の題は、短いものと長いもののどちらも、
  設定なしでも `flowchart.htmlLabels: false` でも、
  連なりの有無で同じに描かれたので、空白 1 つで印字します。
  ただし、
  フロントマターかディレクティブが
  [`white-space`](#同じに描かれるテキスト中の空白の連なり) を宣言する図と、
  `classDef` か `style` が届く flow では、書かれたまま残します。

  [fixture: agentflow/containers/escaped-swimlane-title-runs-kept]

  データブロックのキーは読みません。
  flow の id に書かれたブロックは、どれも題を書かれたままにします。
  文字列で名前を書く flow の id は、
  引用符の間の文字から両端の空白を除いたもので、
  Markdown 文字列ではバッククォートの間の文字です。
  `subGraph0` のような生成された id
  にブロックが書かれた場合も題を書かれたままにし、
  図のどこかに `swimlane` と書く場合は、設定の中でエスケープを使ったときも、
  すべての題を書かれたままにします。
  mermaid.js を使う側の設定は、テキストの外にあるので読みません。

  [fixture: agentflow/containers/flow-title-runs-collapsed]
  [fixture: agentflow/containers/flow-title-collapsed-runs-kept]
  [fixture: agentflow/containers/flow-quoted-name-title-collapsed-runs-kept]
  [fixture: agentflow/containers/flow-spaced-quoted-name-title-collapsed-runs-kept]
  [fixture: agentflow/containers/flow-markdown-name-title-collapsed-runs-kept]
  [fixture: agentflow/containers/flow-two-part-name-title-collapsed-runs-kept]

- `accTitle`。
  mermaid.js は SVG の `title` 要素に入れ、
  ブラウザーは図の上にポインターを止めるとツールチップとして表示します。
  AGENTS.md はツールチップも比較します。
  ツールチップが連なりを表示するかは、
  ヘッドレスブラウザーで確かめられなかったので、テキストは書かれたまま残します。
  アクセシブルな名前は両方のテキストで同じでしたが、それで判断はしません。
  `accDescr` は `desc` 要素で、ツールチップとして表示されません。

  [fixture: pie/accessibility-lines/accessibility-inner-tab]
  [fixture: quadrant/titles-and-accessibility-statements/text-inner-whitespace-kept]

- C4 の文の引数のうち、label、technology、type、description でないもの（sprite、
  tags、リンク）と、本来の位置にない名前付き属性。
  mermaid.js の読み方は、その場所によって変わります。
  （[引数の形](./c4.ja.md#引数の形)を参照してください）。
  これらの値の中の連なりは、書かれたまま残します。

  [fixture: c4/named-attributes/named-text-places-runs-collapsed]
  [fixture: c4/argument-forms/tags-run-kept]
  [fixture: c4/argument-forms/link-run-kept]
  [fixture: c4/named-attributes/label-place-run-kept]

- ほかの文が参照する名前。
  連なりで異なる 2 つの名前は別のもので、連なりがなくなると 1 つになります。
  円グラフのラベル、Sankey 図のノード、requirement 図の名前、
  ER 図のエンティティ、class 図の名前、state 図の id、C4 図の別名、
  user journey の人、Wardley マップのコンポーネントで、
  そのような名前の対を描くと、図は異なりました。
  gitgraph の重複するブランチは拒否されます。

  [fixture: pie/labels/label-quotes]
  [fixture: requirement/names/inner-whitespace-kept]
  [fixture: state/aliases/id-kept]

表は、テキスト内の連なりの印字と、
`%%` がコメントを始める行での直前の隙間の印字を示します。
その行の `A  b  %% c` は、テキスト `A  b` とコメント `%% c` です。
`%%` がテキストの文字である行では、`A  b  %% c` の全体がテキストで、
`%%` の前の連なりもテキストの中にあります。
たとえば、[Gantt](./gantt.ja.md#コメント) の title、
[requirement](./requirement.ja.md#コメント) の引用符のない欄、
[ishikawa](./ishikawa.ja.md#comments) のリテラル、
[mindmap](./mindmap.ja.md#コメント) のノードの行、
[treeView](./treeview.ja.md#comments) のノードの行、
[kanban](./kanban.ja.md#コメント) のカードの行がそうです。

| テキスト                                                                                          | 図種                                                                                                                                                                                                                                                                                                                                                                                  | 書かれた形                                                              | 印字                                                              |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `title`                                                                                           | pie chart、radar chart、packet diagram、architecture diagram、gitGraph、cynefin diagram、treemap、Wardley map、treeView、info diagram、railroad diagram、quadrant chart、Gantt chart、user journey、timeline、sequence diagram、Venn diagram、C4 diagram                                                                                                                              | `title A  b  %% c`                                                      | `title A b %% c`                                                  |
| `accDescr:` の行                                                                                  | flowchart、class diagram、state diagram、ER diagram、Gantt chart、user journey、timeline、sequence diagram、requirement diagram、pie chart、gitGraph、radar chart、packet diagram、architecture diagram、cynefin diagram、treemap、Wardley map、treeView、info diagram、railroad diagram、quadrant chart、XY chart、C4 diagram、agentflow diagram、ishikawa diagram、use case diagram | `accDescr: A  b  %% c`                                                  | `accDescr: A b %% c`                                              |
| メッセージ                                                                                        | sequence                                                                                                                                                                                                                                                                                                                                                                              | `A->>B: A  b  %% c`                                                     | `A ->> B: A b %% c`                                               |
| ノート                                                                                            | sequence                                                                                                                                                                                                                                                                                                                                                                              | `Note over A: A  b  %% c`                                               | `Note over A: A b %% c`                                           |
| `loop`、`alt`、`else`、`opt`、`par`、`and`、`critical`、`option`、`break`、`rect`、`box` のラベル | sequence                                                                                                                                                                                                                                                                                                                                                                              | `loop A  b  %% c`                                                       | `loop A b %% c`                                                   |
| `as` の後の名前                                                                                   | sequence                                                                                                                                                                                                                                                                                                                                                                              | `participant A as A  b  %% c`                                           | `participant A as A b %% c`                                       |
| `text` のフィールド                                                                               | requirement                                                                                                                                                                                                                                                                                                                                                                           | `text: A  b  %% c`                                                      | `text: A  b  %% c`                                                |
| `type:` と `docRef:` のフィールド                                                                 | requirement                                                                                                                                                                                                                                                                                                                                                                           | `type: A  b  %% c`、`docRef: A  b  %% c`                                | `type: A  b  %% c`、`docRef: A  b  %% c`                          |
| リンクのテキスト                                                                                  | Wardley map                                                                                                                                                                                                                                                                                                                                                                           | `A -> B; A  b  %% c`                                                    | `A -> B; A b %% c`                                                |
| `title`                                                                                           | block diagram                                                                                                                                                                                                                                                                                                                                                                         | `title A  b  %% c`                                                      | `title A b %% c`                                                  |
| 象限のラベル、軸のラベル                                                                          | quadrant                                                                                                                                                                                                                                                                                                                                                                              | `quadrant-1 A  b  %% c`、`x-axis A  b  %% c`、`x-axis L --> A  b  %% c` | `quadrant-1 A b %% c`、`x-axis A b %% c`、`x-axis L --> A b %% c` |
| メンバー                                                                                          | class                                                                                                                                                                                                                                                                                                                                                                                 | `+x  y  %% c`                                                           | `+x  y  %% c`                                                     |
| subgraph のタイトル                                                                               | flowchart                                                                                                                                                                                                                                                                                                                                                                             | `subgraph A  b  %% c`                                                   | `subgraph A  b  %% c`                                             |
| リテラル                                                                                          | ishikawa                                                                                                                                                                                                                                                                                                                                                                              | `A  b  %% c`                                                            | `A b %% c`                                                        |
| ノード                                                                                            | mindmap、treeView                                                                                                                                                                                                                                                                                                                                                                     | `A  b  %% c`                                                            | 書かれたまま                                                      |
| カード                                                                                            | kanban                                                                                                                                                                                                                                                                                                                                                                                | `A  b  %% c`                                                            | 書かれたまま                                                      |
| 関係のラベル                                                                                      | class                                                                                                                                                                                                                                                                                                                                                                                 | `A --> B : A  b  %% c`                                                  | 書かれたまま                                                      |

表で連なりを縮めるテキストの中は、空白とタブの連なりを空白 1 つにします。
これらのテキストで、末尾のコメントの前に空白やタブがあるときは、
[radar チャート](./radar.ja.md#comments) と [mindmap](./mindmap.ja.md#コメント)
と同じく、空白 1 つにしてコメントを同じ行に残します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
末尾のコメントの前の形を与えます。

[test: runs before a comment that ends the text of a pie chart]
[test: runs before a comment that ends the text of a radar chart]
[test: runs before a comment that ends the text of a packet diagram]
[test: runs before a comment that ends the text of an architecture diagram]
[test: runs before a comment that ends the text of a gitGraph]
[test: runs before a comment that ends the text of a cynefin diagram]
[test: runs before a comment that ends the text of a treemap]
[test: runs before a comment that ends the text of a Wardley map]
[test: runs before a comment that ends the text of a treeView]
[test: runs before a comment that ends the text of an info diagram]
[test: runs before a comment that ends the text of a railroad diagram]
[test: runs before a comment that ends the text of a quadrant chart]
[test: runs before a comment that ends the text of a Gantt chart]
[test: runs before a comment that ends the text of a user journey]
[test: runs before a comment that ends the text of a timeline]
[test: runs before a comment that ends the text of a sequence diagram]
[test: runs before a comment that ends the text of a Venn diagram]
[test: runs before a comment that ends the text of a C4 diagram]
[test: runs before a comment that ends the text of an ishikawa literal]
[test: runs before a comment that ends the text of a mindmap node]
[test: runs before a comment that ends the text of a kanban card]
[test: runs before a comment that ends the text of a treeView node]
[test: runs before a comment that ends the accDescr line of a flowchart]
[test: runs before a comment that ends the accDescr line of a class diagram]
[test: runs before a comment that ends the accDescr line of a state diagram]
[test: runs before a comment that ends the accDescr line of an ER diagram]
[test: runs before a comment that ends the accDescr line of a Gantt chart]
[test: runs before a comment that ends the accDescr line of a user journey]
[test: runs before a comment that ends the accDescr line of a timeline]
[test: runs before a comment that ends the accDescr line of a sequence diagram]
[test: runs before a comment that ends the accDescr line of a requirement diagram]
[test: runs before a comment that ends the accDescr line of a pie chart]
[test: runs before a comment that ends the accDescr line of a gitGraph]
[test: runs before a comment that ends the accDescr line of a radar chart]
[test: runs before a comment that ends the accDescr line of a packet diagram]
[test: runs before a comment that ends the accDescr line of an architecture diagram]
[test: runs before a comment that ends the accDescr line of a cynefin diagram]
[test: runs before a comment that ends the accDescr line of a treemap]
[test: runs before a comment that ends the accDescr line of a Wardley map]
[test: runs before a comment that ends the accDescr line of a treeView]
[test: runs before a comment that ends the accDescr line of an info diagram]
[test: runs before a comment that ends the accDescr line of a railroad diagram]
[test: runs before a comment that ends the accDescr line of a quadrant chart]
[test: runs before a comment that ends the accDescr line of an XY chart]
[test: runs before a comment that ends the accDescr line of a C4 diagram]
[test: runs before a comment that ends the accDescr line of an agentflow diagram]
[test: runs before a comment that ends the accDescr line of an ishikawa diagram]
[test: runs before a comment that ends the accDescr line of a use case diagram]
[test: runs before a comment that ends a message of a sequence diagram]
[test: runs before a comment that ends a note of a sequence diagram]
[test: runs before a comment that ends the label of a loop of a sequence diagram]
[test: runs before a comment that ends the label of an alt and an else of a sequence diagram]
[test: runs before a comment that ends the label of an opt of a sequence diagram]
[test: runs before a comment that ends the label of a par and an and of a sequence diagram]
[test: runs before a comment that ends the label of a critical of a sequence diagram]
[test: runs before a comment that ends the label of an option of a sequence diagram]
[test: runs before a comment that ends the label of a break of a sequence diagram]
[test: runs before a comment that ends the label of a rect of a sequence diagram]
[test: runs before a comment that ends the label of a box of a sequence diagram]
[test: runs before a comment that ends the name after as of a participant of a sequence diagram]
[test: runs before a comment that ends the text field of a requirement diagram]
[test: runs before a comment that ends the type field of a requirement diagram]
[test: runs before a comment that ends the docRef field of a requirement diagram]
[test: runs before a comment that ends the link text of a Wardley map]
[test: runs before a comment that ends the title of a block diagram]
[test: runs before a comment that ends the label of a quadrant of a quadrant chart]
[test: runs before a comment that ends the label of an axis of a quadrant chart]
[test: runs before a comment that ends the right label of an axis of a quadrant chart]
[test: runs before a comment that ends a member of a class diagram]
[test: runs before a comment that ends a member line of a class diagram]
[test: runs before a comment that ends the title of a subgraph of a flowchart]
[test: runs before a comment that ends the label of a relation of a class diagram]

上の表のテキストの先頭のディレクティブの後ろには、書かれたテキストでは空白、
何もなし、別のディレクティブのどれかが続き、
ディレクティブから後ろの印字はテキストによって異なります。
次の表は、同じに印字するテキストごとの印字を、列ごとに 1 つの形で示します。
形は、空白 1 つ、空白 2 つ、タブ、ノーブレークスペース、U+2028、何もなし、
空白をはさんだ 2 つのディレクティブ、接する 2 つのディレクティブ、
改行を含むディレクティブ、`;` を含むディレクティブで、
最後の 2 つの後ろには空白 1 つが続きます。
テキストは `A  b` で、class diagram のメンバーは `+x  y` です。
`\t`、`\u00a0`、`\u2028`、`\n` は、タブ、ノーブレークスペース、U+2028、
改行を表します。
垂直タブ、フォームフィード、そのほかの空白、タブ、
行区切りでない空白文字（U+1680、U+2000 から U+200A、U+202F、U+205F、U+3000、
U+FEFF）はノーブレークスペースと同じに、U+2029 は U+2028 と同じに印字します。
quadrant chart の象限、軸、
軸の右端のラベルの先頭のディレクティブの後ろにあるタブ、垂直タブ、
フォームフィードは mermaid.js が拒否するので、整形は構文エラーを報告します。

| テキスト                                                                                                                                                                                                                                                                                                                                                                                                | `%%{x}%% A  b`  | `%%{x}%%  A  b` | `%%{x}%%\tA  b` | `%%{x}%%\u00a0A  b` | `%%{x}%%\u2028A  b`  | `%%{x}%%A  b`  | `%%{x}%% %%{y}%% A  b`  | `%%{x}%%%%{y}%%A  b`  | `%%{init: {\n}}%% A  b`  | `%%{init: {a;b}}%% A  b` |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | --------------- | --------------- | ------------------- | -------------------- | -------------- | ----------------------- | --------------------- | ------------------------ | ------------------------ |
| pie chart、radar chart、packet diagram、architecture diagram、gitGraph、cynefin diagram、treemap、treeView、info diagram の `title`                                                                                                                                                                                                                                                                     | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`        | `%%{x}%%\u2028A b`   | `%%{x}%%A b`   | 書かれたまま            | `%%{x}%%%%{y}%%A b`   | `%%{init: {\n}}%%A b`    | `%%{init: {a;b}}%%A b`   |
| Wardley map と railroad diagram の `title`                                                                                                                                                                                                                                                                                                                                                              | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`        | `%%{x}%%\u2028A b`   | `%%{x}%%A b`   | 書かれたまま            | `%%{x}%%%%{y}%%A b`   | `%%{init: {\n}}%%A b`    | `%%{init: {a;b}}%% A b`  |
| quadrant chart の `title`                                                                                                                                                                                                                                                                                                                                                                               | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`        | `%%{x}%%\u2028A b`   | `%%{x}%%A b`   | `%%{x}%%%%{y}%%A b`     | `%%{x}%%%%{y}%%A b`   | 書かれたまま             | `%%{init: {a;b}}%%A b`   |
| Gantt chart、user journey、timeline の `title`                                                                                                                                                                                                                                                                                                                                                          | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%\u00a0A b`  | 書かれたまま         | `%%{x}%%A b`   | –                       | `%%{x}%%%%{y}%%A b`   | 書かれたまま             | `%%{init: {a;b}}%%A b`   |
| sequence diagram の `title`                                                                                                                                                                                                                                                                                                                                                                             | `%%{x}%%A  b`   | `%%{x}%%A  b`   | `%%{x}%%A  b`   | 書かれたまま        | 書かれたまま         | 書かれたまま   | `%%{x}%%%%{y}%%A  b`    | 書かれたまま          | 書かれたまま             | `%%{init: {a;b}}%%A  b`  |
| Venn diagram と C4 diagram の `title`、pie chart、gitGraph、radar chart、packet diagram、architecture diagram、cynefin diagram、treemap、Wardley map、treeView、info diagram、railroad diagram、ishikawa diagram、use case diagram の `accDescr:` の行、Wardley map のリンクのテキスト、mindmap のノードのテキスト                                                                                      | 書かれたまま    | 書かれたまま    | 書かれたまま    | 書かれたまま        | 書かれたまま         | 書かれたまま   | 書かれたまま            | 書かれたまま          | 書かれたまま             | 書かれたまま             |
| ishikawa diagram のリテラルのテキスト                                                                                                                                                                                                                                                                                                                                                                   | `%%{x}%% A b`   | `%%{x}%%  A b`  | `%%{x}%% A b`   | `%%{x}%% A b`       | `%%{x}%% A b`        | `%%{x}%%A b`   | `%%{x}%% %%{y}%% A b`   | `%%{x}%%%%{y}%%A b`   | `%%{init: {\n}}%% A b`   | `%%{init: {a;b}}%% A b`  |
| kanban のカードのテキスト                                                                                                                                                                                                                                                                                                                                                                               | 書かれたまま    | 書かれたまま    | `%%{x}%% A  b`  | `%%{x}%% A  b`      | `%%{x}%% A  b`       | 書かれたまま   | 書かれたまま            | 書かれたまま          | 書かれたまま             | 書かれたまま             |
| treeView のノードのテキスト                                                                                                                                                                                                                                                                                                                                                                             | 書かれたまま    | 書かれたまま    | `%%{x}%% A  b`  | 書かれたまま        | 書かれたまま         | 書かれたまま   | 書かれたまま            | 書かれたまま          | 書かれたまま             | 書かれたまま             |
| block diagram の `title`、flowchart、class diagram、ER diagram、Gantt chart、user journey、timeline、sequence diagram、requirement diagram、quadrant chart、XY chart、C4 diagram、agentflow diagram の `accDescr:` の行、sequence diagram のメッセージ、ノート、`loop`、`alt` と `else`、`opt`、`par` と `and`、`critical` と `option`、`break`、`rect`、`box` のラベル、participant の `as` の後の名前 | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`        | `%%{x}%%\u2028A b`   | `%%{x}%%A b`   | `%%{x}%%%%{y}%%A b`     | `%%{x}%%%%{y}%%A b`   | `%%{init: {\n}}%%A b`    | `%%{init: {a;b}}%%A b`   |
| requirement 図の `text:`、`type:`、`docRef:` のフィールド、flowchart の subgraph の題                                                                                                                                                                                                                                                                                                                   | `%%{x}%%A  b`   | `%%{x}%%A  b`   | `%%{x}%%A  b`   | `%%{x}%%A  b`       | `%%{x}%%\u2028A  b`  | `%%{x}%%A  b`  | `%%{x}%%%%{y}%%A  b`    | `%%{x}%%%%{y}%%A  b`  | `%%{init: {\n}}%%A  b`   | `%%{init: {a;b}}%%A  b`  |
| state diagram の `accDescr:` の行                                                                                                                                                                                                                                                                                                                                                                       | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`    | `%%{x}%%A b`        | 書かれたまま         | `%%{x}%%A b`   | `%%{x}%%%%{y}%%A b`     | `%%{x}%%%%{y}%%A b`   | `%%{init: {\n}}%%A b`    | `%%{init: {a;b}}%%A b`   |
| quadrant chart の象限のラベル、軸のラベル、軸の右端のラベル                                                                                                                                                                                                                                                                                                                                             | `%%{x}%%A b`    | `%%{x}%%A b`    | 拒否            | `%%{x}%%\u00a0A b`  | 書かれたまま         | `%%{x}%%A b`   | `%%{x}%%%%{y}%%A b`     | `%%{x}%%%%{y}%%A b`   | 書かれたまま             | `%%{init: {a;b}}%%A b`   |
| class diagram の本体のメンバー                                                                                                                                                                                                                                                                                                                                                                          | `%%{x}%% +x  y` | `%%{x}%% +x  y` | `%%{x}%% +x  y` | `%%{x}%% +x  y`     | `%%{x}%% +x  y`      | `%%{x}%%+x  y` | `%%{x}%% %%{y}%% +x  y` | `%%{x}%%%%{y}%%+x  y` | `%%{init: {\n}}%% +x  y` | 書かれたまま             |
| class diagram のメンバーの行                                                                                                                                                                                                                                                                                                                                                                            | `%%{x}%%+x  y`  | `%%{x}%%+x  y`  | `%%{x}%%+x  y`  | `%%{x}%%+x  y`      | `%%{x}%%\u2028+x  y` | `%%{x}%%+x  y` | `%%{x}%%%%{y}%%+x  y`   | `%%{x}%%%%{y}%%+x  y` | `%%{init: {\n}}%%+x  y`  | `%%{init: {a;b}}%%+x  y` |
| class diagram の関係のラベル                                                                                                                                                                                                                                                                                                                                                                            | `%%{x}%%A  b`   | `%%{x}%%A  b`   | `%%{x}%%A  b`   | `%%{x}%%A  b`       | 書かれたまま         | 書かれたまま   | `%%{x}%%%%{y}%%A  b`    | 書かれたまま          | `%%{init: {\n}}%%A  b`   | `%%{init: {a;b}}%%A  b`  |

[test: runs after a directive at the start of the text of a pie chart]
[test: runs after a directive at the start of the text of a radar chart]
[test: runs after a directive at the start of the text of a packet diagram]
[test: runs after a directive at the start of the text of an architecture diagram]
[test: runs after a directive at the start of the text of a gitGraph]
[test: runs after a directive at the start of the text of a cynefin diagram]
[test: runs after a directive at the start of the text of a treemap]
[test: runs after a directive at the start of the text of a Wardley map]
[test: runs after a directive at the start of the text of a treeView]
[test: runs after a directive at the start of the text of an info diagram]
[test: runs after a directive at the start of the text of a railroad diagram]
[test: runs after a directive at the start of the text of a quadrant chart]
[test: runs after a directive at the start of the text of a Gantt chart]
[test: runs after a directive at the start of the text of a user journey]
[test: runs after a directive at the start of the text of a timeline]
[test: runs after a directive at the start of the text of a sequence diagram]
[test: runs after a directive at the start of the text of a Venn diagram]
[test: runs after a directive at the start of the text of a C4 diagram]
[test: runs after a directive at the start of the text of an ishikawa literal]
[test: runs after a directive at the start of the text of a mindmap node]
[test: runs after a directive at the start of the text of a kanban card]
[test: runs after a directive at the start of the text of a treeView node]
[test: runs after a directive at the start of the accDescr line of a flowchart]
[test: runs after a directive at the start of the accDescr line of a class diagram]
[test: runs after a directive at the start of the accDescr line of a state diagram]
[test: runs after a directive at the start of the accDescr line of an ER diagram]
[test: runs after a directive at the start of the accDescr line of a Gantt chart]
[test: runs after a directive at the start of the accDescr line of a user journey]
[test: runs after a directive at the start of the accDescr line of a timeline]
[test: runs after a directive at the start of the accDescr line of a sequence diagram]
[test: runs after a directive at the start of the accDescr line of a requirement diagram]
[test: runs after a directive at the start of the accDescr line of a pie chart]
[test: runs after a directive at the start of the accDescr line of a gitGraph]
[test: runs after a directive at the start of the accDescr line of a radar chart]
[test: runs after a directive at the start of the accDescr line of a packet diagram]
[test: runs after a directive at the start of the accDescr line of an architecture diagram]
[test: runs after a directive at the start of the accDescr line of a cynefin diagram]
[test: runs after a directive at the start of the accDescr line of a treemap]
[test: runs after a directive at the start of the accDescr line of a Wardley map]
[test: runs after a directive at the start of the accDescr line of a treeView]
[test: runs after a directive at the start of the accDescr line of an info diagram]
[test: runs after a directive at the start of the accDescr line of a railroad diagram]
[test: runs after a directive at the start of the accDescr line of a quadrant chart]
[test: runs after a directive at the start of the accDescr line of an XY chart]
[test: runs after a directive at the start of the accDescr line of a C4 diagram]
[test: runs after a directive at the start of the accDescr line of an agentflow diagram]
[test: runs after a directive at the start of the accDescr line of an ishikawa diagram]
[test: runs after a directive at the start of the accDescr line of a use case diagram]
[test: runs after a directive at the start of a message of a sequence diagram]
[test: runs after a directive at the start of a note of a sequence diagram]
[test: runs after a directive at the start of the label of a loop of a sequence diagram]
[test: runs after a directive at the start of the label of an alt and an else of a sequence diagram]
[test: runs after a directive at the start of the label of an opt of a sequence diagram]
[test: runs after a directive at the start of the label of a par and an and of a sequence diagram]
[test: runs after a directive at the start of the label of a critical of a sequence diagram]
[test: runs after a directive at the start of the label of an option of a sequence diagram]
[test: runs after a directive at the start of the label of a break of a sequence diagram]
[test: runs after a directive at the start of the label of a rect of a sequence diagram]
[test: runs after a directive at the start of the label of a box of a sequence diagram]
[test: runs after a directive at the start of the name after as of a participant of a sequence diagram]
[test: runs after a directive at the start of the text field of a requirement diagram]
[test: runs after a directive at the start of the type field of a requirement diagram]
[test: runs after a directive at the start of the docRef field of a requirement diagram]
[test: runs after a directive at the start of the link text of a Wardley map]
[test: runs after a directive at the start of the title of a block diagram]
[test: runs after a directive at the start of the label of a quadrant of a quadrant chart]
[test: runs after a directive at the start of the label of an axis of a quadrant chart]
[test: runs after a directive at the start of the right label of an axis of a quadrant chart]
[test: runs after a directive at the start of a member of a class diagram]
[test: runs after a directive at the start of a member line of a class diagram]
[test: runs after a directive at the start of the title of a subgraph of a flowchart]
[test: runs after a directive at the start of the label of a relation of a class diagram]
[test: two spaces after a directive at the start of the text of a pie chart]
[test: a tab after a directive at the start of the text of a pie chart]
[test: a no-break space after a directive at the start of the text of a pie chart]
[test: a U+2028 after a directive at the start of the text of a pie chart]
[test: a U+2029 after a directive at the start of the text of a pie chart]
[test: no whitespace after a directive at the start of the text of a pie chart]
[test: two directives with a space between them at the start of the text of a pie chart]
[test: two directives that touch at the start of the text of a pie chart]
[test: a directive that holds a line break at the start of the text of a pie chart]
[test: a directive that holds a semicolon at the start of the text of a pie chart]
[test: two spaces after a directive at the start of the text of a Wardley map]
[test: a tab after a directive at the start of the text of a Wardley map]
[test: a no-break space after a directive at the start of the text of a Wardley map]
[test: a U+2028 after a directive at the start of the text of a Wardley map]
[test: a U+2029 after a directive at the start of the text of a Wardley map]
[test: no whitespace after a directive at the start of the text of a Wardley map]
[test: two directives with a space between them at the start of the text of a Wardley map]
[test: two directives that touch at the start of the text of a Wardley map]
[test: a directive that holds a line break at the start of the text of a Wardley map]
[test: a directive that holds a semicolon at the start of the text of a Wardley map]
[test: two spaces after a directive at the start of the text of a quadrant chart]
[test: a tab after a directive at the start of the text of a quadrant chart]
[test: a no-break space after a directive at the start of the text of a quadrant chart]
[test: a U+2028 after a directive at the start of the text of a quadrant chart]
[test: a U+2029 after a directive at the start of the text of a quadrant chart]
[test: no whitespace after a directive at the start of the text of a quadrant chart]
[test: two directives with a space between them at the start of the text of a quadrant chart]
[test: two directives that touch at the start of the text of a quadrant chart]
[test: a directive that holds a line break at the start of the text of a quadrant chart]
[test: a directive that holds a semicolon at the start of the text of a quadrant chart]
[test: two spaces after a directive at the start of the text of a Gantt chart]
[test: a tab after a directive at the start of the text of a Gantt chart]
[test: a no-break space after a directive at the start of the text of a Gantt chart]
[test: a U+2028 after a directive at the start of the text of a Gantt chart]
[test: a U+2029 after a directive at the start of the text of a Gantt chart]
[test: no whitespace after a directive at the start of the text of a Gantt chart]
[test: two directives that touch at the start of the text of a Gantt chart]
[test: a directive that holds a line break at the start of the text of a Gantt chart]
[test: a directive that holds a semicolon at the start of the text of a Gantt chart]
[test: two spaces after a directive at the start of the text of a sequence diagram]
[test: a tab after a directive at the start of the text of a sequence diagram]
[test: a no-break space after a directive at the start of the text of a sequence diagram]
[test: a U+2028 after a directive at the start of the text of a sequence diagram]
[test: a U+2029 after a directive at the start of the text of a sequence diagram]
[test: no whitespace after a directive at the start of the text of a sequence diagram]
[test: two directives with a space between them at the start of the text of a sequence diagram]
[test: two directives that touch at the start of the text of a sequence diagram]
[test: a directive that holds a line break at the start of the text of a sequence diagram]
[test: a directive that holds a semicolon at the start of the text of a sequence diagram]
[test: two spaces after a directive at the start of the text of a Venn diagram]
[test: a tab after a directive at the start of the text of a Venn diagram]
[test: a no-break space after a directive at the start of the text of a Venn diagram]
[test: a U+2028 after a directive at the start of the text of a Venn diagram]
[test: a U+2029 after a directive at the start of the text of a Venn diagram]
[test: no whitespace after a directive at the start of the text of a Venn diagram]
[test: two directives with a space between them at the start of the text of a Venn diagram]
[test: two directives that touch at the start of the text of a Venn diagram]
[test: a directive that holds a line break at the start of the text of a Venn diagram]
[test: a directive that holds a semicolon at the start of the text of a Venn diagram]
[test: two spaces after a directive at the start of the text of an ishikawa literal]
[test: a tab after a directive at the start of the text of an ishikawa literal]
[test: a no-break space after a directive at the start of the text of an ishikawa literal]
[test: a U+2028 after a directive at the start of the text of an ishikawa literal]
[test: a U+2029 after a directive at the start of the text of an ishikawa literal]
[test: no whitespace after a directive at the start of the text of an ishikawa literal]
[test: two directives with a space between them at the start of the text of an ishikawa literal]
[test: two directives that touch at the start of the text of an ishikawa literal]
[test: a directive that holds a line break at the start of the text of an ishikawa literal]
[test: a directive that holds a semicolon at the start of the text of an ishikawa literal]
[test: two spaces after a directive at the start of the text of a kanban card]
[test: a tab after a directive at the start of the text of a kanban card]
[test: a no-break space after a directive at the start of the text of a kanban card]
[test: a U+2028 after a directive at the start of the text of a kanban card]
[test: a U+2029 after a directive at the start of the text of a kanban card]
[test: no whitespace after a directive at the start of the text of a kanban card]
[test: two directives with a space between them at the start of the text of a kanban card]
[test: two directives that touch at the start of the text of a kanban card]
[test: a directive that holds a line break at the start of the text of a kanban card]
[test: a directive that holds a semicolon at the start of the text of a kanban card]
[test: two spaces after a directive at the start of the text of a treeView node]
[test: a tab after a directive at the start of the text of a treeView node]
[test: a no-break space after a directive at the start of the text of a treeView node]
[test: a U+2028 after a directive at the start of the text of a treeView node]
[test: a U+2029 after a directive at the start of the text of a treeView node]
[test: no whitespace after a directive at the start of the text of a treeView node]
[test: two directives with a space between them at the start of the text of a treeView node]
[test: two directives that touch at the start of the text of a treeView node]
[test: a directive that holds a line break at the start of the text of a treeView node]
[test: a directive that holds a semicolon at the start of the text of a treeView node]
[test: two spaces after a directive at the start of the accDescr line of a flowchart]
[test: a tab after a directive at the start of the accDescr line of a flowchart]
[test: a no-break space after a directive at the start of the accDescr line of a flowchart]
[test: a U+2028 after a directive at the start of the accDescr line of a flowchart]
[test: a U+2029 after a directive at the start of the accDescr line of a flowchart]
[test: no whitespace after a directive at the start of the accDescr line of a flowchart]
[test: two directives with a space between them at the start of the accDescr line of a flowchart]
[test: two directives that touch at the start of the accDescr line of a flowchart]
[test: a directive that holds a line break at the start of the accDescr line of a flowchart]
[test: a directive that holds a semicolon at the start of the accDescr line of a flowchart]
[test: two spaces after a directive at the start of the accDescr line of a state diagram]
[test: a tab after a directive at the start of the accDescr line of a state diagram]
[test: a no-break space after a directive at the start of the accDescr line of a state diagram]
[test: a U+2028 after a directive at the start of the accDescr line of a state diagram]
[test: a U+2029 after a directive at the start of the accDescr line of a state diagram]
[test: no whitespace after a directive at the start of the accDescr line of a state diagram]
[test: two directives with a space between them at the start of the accDescr line of a state diagram]
[test: two directives that touch at the start of the accDescr line of a state diagram]
[test: a directive that holds a line break at the start of the accDescr line of a state diagram]
[test: a directive that holds a semicolon at the start of the accDescr line of a state diagram]
[test: two spaces after a directive at the start of the label of a quadrant of a quadrant chart]
[test: a no-break space after a directive at the start of the label of a quadrant of a quadrant chart]
[test: a U+2028 after a directive at the start of the label of a quadrant of a quadrant chart]
[test: a U+2029 after a directive at the start of the label of a quadrant of a quadrant chart]
[test: no whitespace after a directive at the start of the label of a quadrant of a quadrant chart]
[test: two directives with a space between them at the start of the label of a quadrant of a quadrant chart]
[test: two directives that touch at the start of the label of a quadrant of a quadrant chart]
[test: a directive that holds a line break at the start of the label of a quadrant of a quadrant chart]
[test: a directive that holds a semicolon at the start of the label of a quadrant of a quadrant chart]
[test: two spaces after a directive at the start of a member of a class diagram]
[test: a tab after a directive at the start of a member of a class diagram]
[test: a no-break space after a directive at the start of a member of a class diagram]
[test: a U+2028 after a directive at the start of a member of a class diagram]
[test: a U+2029 after a directive at the start of a member of a class diagram]
[test: no whitespace after a directive at the start of a member of a class diagram]
[test: two directives with a space between them at the start of a member of a class diagram]
[test: two directives that touch at the start of a member of a class diagram]
[test: a directive that holds a line break at the start of a member of a class diagram]
[test: a directive that holds a semicolon at the start of a member of a class diagram]
[test: two spaces after a directive at the start of a member line of a class diagram]
[test: a tab after a directive at the start of a member line of a class diagram]
[test: a no-break space after a directive at the start of a member line of a class diagram]
[test: a U+2028 after a directive at the start of a member line of a class diagram]
[test: a U+2029 after a directive at the start of a member line of a class diagram]
[test: no whitespace after a directive at the start of a member line of a class diagram]
[test: two directives with a space between them at the start of a member line of a class diagram]
[test: two directives that touch at the start of a member line of a class diagram]
[test: a directive that holds a line break at the start of a member line of a class diagram]
[test: a directive that holds a semicolon at the start of a member line of a class diagram]
[test: two spaces after a directive at the start of the label of a relation of a class diagram]
[test: a tab after a directive at the start of the label of a relation of a class diagram]
[test: a no-break space after a directive at the start of the label of a relation of a class diagram]
[test: a U+2028 after a directive at the start of the label of a relation of a class diagram]
[test: a U+2029 after a directive at the start of the label of a relation of a class diagram]
[test: no whitespace after a directive at the start of the label of a relation of a class diagram]
[test: two directives with a space between them at the start of the label of a relation of a class diagram]
[test: two directives that touch at the start of the label of a relation of a class diagram]
[test: a directive that holds a line break at the start of the label of a relation of a class diagram]
[test: a directive that holds a semicolon at the start of the label of a relation of a class diagram]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a pie chart]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a Wardley map]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a quadrant chart]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a Gantt chart]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a sequence diagram]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a Venn diagram]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of an ishikawa literal]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a kanban card]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the text of a treeView node]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the accDescr line of a flowchart]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the accDescr line of a state diagram]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the label of a quadrant of a quadrant chart]
[test: the other whitespace characters that are like a no-break space after a directive at the start of a member of a class diagram]
[test: the other whitespace characters that are like a no-break space after a directive at the start of a member line of a class diagram]
[test: the other whitespace characters that are like a no-break space after a directive at the start of the label of a relation of a class diagram]
[test: rejects a tab, a vertical tab, and a form feed after a directive at the start of the label of a quadrant of a quadrant chart, as mermaid.js does]
[test: rejects a tab, a vertical tab, and a form feed after a directive at the start of the left label of the x axis of a quadrant chart, as mermaid.js does]
[test: rejects a tab, a vertical tab, and a form feed after a directive at the start of the right label of the x axis of a quadrant chart, as mermaid.js does]
[test: rejects a tab, a vertical tab, and a form feed after a directive at the start of the left label of the y axis of a quadrant chart, as mermaid.js does]
[test: rejects a tab, a vertical tab, and a form feed after a directive at the start of the right label of the y axis of a quadrant chart, as mermaid.js does]

Gantt chart、user journey、timeline の `title` は、
空白をはさんだ 2 つのディレクティブの形がなく、表ではダッシュにしています。

表が示す行からディレクティブを外すと、
同じテキストをディレクティブなしで印字した行になるときは、次の理由によります。
mermaid.js は、テキストを読む前にディレクティブを外すので、
2 つの行から同じテキストを読みます。
整形器は、mermaid.js が同じに読むテキストを、
先頭にディレクティブがあってもなくても、1 つの形で印字します。
ディレクティブは、行がテキストの前に持つ空白の後に置き、テキストに接します。
これは、隙間の中のディレクティブと同じです。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。
ishikawa のリテラル、mindmap のノード、kanban のカード、treeView のノードでは、
ディレクティブは、代わりに行の字下げの中に置きます。
mermaid.js は、その両側の空白を合わせて字下げとして読み、その幅は、
ディレクティブのない行の字下げと同じです。

[test: the title of a pie chart without the directive at its start]
[test: the title of a Wardley map without the directive at its start]
[test: the title of a quadrant chart without the directive at its start]
[test: the title of a Gantt chart without the directive at its start]
[test: the text of an ishikawa literal without the directive at its start]
[test: the text of a mindmap node without the directive at its start]
[test: the text of a kanban card without the directive at its start]
[test: the text of a treeView node without the directive at its start]
[test: the accDescr line of a flowchart without the directive at its start]
[test: the accDescr line of a state diagram without the directive at its start]
[test: the label of a quadrant of a quadrant chart without the directive at its start]
[test: the member line of a class diagram without the directive at its start]
[test: the label of a relation of a class diagram without the directive at its start]

次の表のセルでは、ディレクティブを外しても、
ディレクティブのないテキストを印字した行にはならず、
上の理由はその形を与えません。
そこで印字する行は、ディレクティブの後の空白、
その後のノーブレークスペースか U+2028、テキストの中の連なりのどれかを残し、
ディレクティブのないテキストの行は、それを残さないからです。

| テキスト                                                                                                                                                                                      | 列                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| pie chart、radar chart、packet diagram、architecture diagram、gitGraph、cynefin diagram、treemap、treeView、info diagram の `title`                                                           | U+2028、空白をはさんだ 2 つのディレクティブ                           |
| Wardley map と railroad diagram の `title`                                                                                                                                                    | U+2028、空白をはさんだ 2 つのディレクティブ、`;` を含むディレクティブ |
| quadrant chart、Gantt chart、user journey、timeline の `title`、quadrant chart の象限のラベル、軸のラベル、軸の右端のラベル                                                                   | 改行を含むディレクティブ                                              |
| sequence diagram の `title`                                                                                                                                                                   | U+2028 のほかのすべての列                                             |
| Venn diagram と C4 diagram の `title`、ishikawa diagram の `accDescr:` の行、Wardley map のリンクのテキスト                                                                                   | U+2028 のほかのすべての列                                             |
| pie chart、gitGraph、radar chart、packet diagram、architecture diagram、cynefin diagram、treemap、Wardley map、treeView、info diagram、railroad diagram、use case diagram の `accDescr:` の行 | すべての列                                                            |
| mindmap のノードのテキスト                                                                                                                                                                    | タブ、ノーブレークスペース、U+2028                                    |
| flowchart と agentflow diagram の `accDescr:` の行                                                                                                                                            | U+2028                                                                |
| class diagram の本体のメンバー                                                                                                                                                                | 何もなしと、接する 2 つのディレクティブのほかのすべての列             |
| class diagram のメンバーの行                                                                                                                                                                  | `;` を含むディレクティブ                                              |

[test: the title of a pie chart that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a pie chart that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a Wardley map that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a Wardley map that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a Wardley map that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the title of a quadrant chart that starts with a directive that holds a line break, and the same text without the directive]
[test: the title of a Gantt chart that starts with a directive that holds a line break, and the same text without the directive]
[test: the label of a quadrant of a quadrant chart that starts with a directive that holds a line break, and the same text without the directive]
[test: the title of a sequence diagram that starts with a directive and a space, and the same text without the directive]
[test: the title of a sequence diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the title of a sequence diagram that starts with a directive and a tab, and the same text without the directive]
[test: the title of a sequence diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the title of a sequence diagram that starts with a directive and nothing, and the same text without the directive]
[test: the title of a sequence diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a sequence diagram that starts with two directives that touch, and the same text without the directive]
[test: the title of a sequence diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the title of a sequence diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the title of a Venn diagram that starts with a directive and a space, and the same text without the directive]
[test: the title of a Venn diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the title of a Venn diagram that starts with a directive and a tab, and the same text without the directive]
[test: the title of a Venn diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the title of a Venn diagram that starts with a directive and nothing, and the same text without the directive]
[test: the title of a Venn diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a Venn diagram that starts with two directives that touch, and the same text without the directive]
[test: the title of a Venn diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the title of a Venn diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a pie chart that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the text of a mindmap node that starts with a directive and a tab, and the same text without the directive]
[test: the text of a mindmap node that starts with a directive and a no-break space, and the same text without the directive]
[test: the text of a mindmap node that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a flowchart that starts with a directive and a U+2028, and the same text without the directive]
[test: a member in the body of a class diagram that starts with a directive and a space, and the same text without the directive]
[test: a member in the body of a class diagram that starts with a directive and two spaces, and the same text without the directive]
[test: a member in the body of a class diagram that starts with a directive and a tab, and the same text without the directive]
[test: a member in the body of a class diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: a member in the body of a class diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: a member in the body of a class diagram that starts with two directives with a space between them, and the same text without the directive]
[test: a member in the body of a class diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: a member in the body of a class diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: a member line of a class diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the title of a radar chart that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a radar chart that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a packet diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a packet diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the title of an architecture diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of an architecture diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a gitGraph that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a gitGraph that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a cynefin diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a cynefin diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a treemap that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a treemap that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a treeView that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a treeView that starts with two directives with a space between them, and the same text without the directive]
[test: the title of an info diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of an info diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a railroad diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the title of a railroad diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a railroad diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the title of a user journey that starts with a directive that holds a line break, and the same text without the directive]
[test: the title of a timeline that starts with a directive that holds a line break, and the same text without the directive]
[test: the title of a C4 diagram that starts with a directive and a space, and the same text without the directive]
[test: the title of a C4 diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the title of a C4 diagram that starts with a directive and a tab, and the same text without the directive]
[test: the title of a C4 diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the title of a C4 diagram that starts with a directive and nothing, and the same text without the directive]
[test: the title of a C4 diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the title of a C4 diagram that starts with two directives that touch, and the same text without the directive]
[test: the title of a C4 diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the title of a C4 diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a gitGraph that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a radar chart that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a packet diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of an architecture diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a cynefin diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a treemap that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a treemap that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a treemap that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a treemap that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a treemap that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a treemap that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a treemap that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a treemap that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a treemap that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a treemap that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a Wardley map that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a treeView that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a treeView that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a treeView that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a treeView that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a treeView that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a treeView that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a treeView that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a treeView that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a treeView that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a treeView that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of an info diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a railroad diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of an agentflow diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of an ishikawa diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with a directive and a space, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with a directive and two spaces, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with a directive and a tab, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with a directive and a no-break space, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with a directive and a U+2028, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with a directive and nothing, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with two directives with a space between them, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with two directives that touch, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with a directive that holds a line break, and the same text without the directive]
[test: the accDescr line of a use case diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the link text of a Wardley map that starts with a directive and a space, and the same text without the directive]
[test: the link text of a Wardley map that starts with a directive and two spaces, and the same text without the directive]
[test: the link text of a Wardley map that starts with a directive and a tab, and the same text without the directive]
[test: the link text of a Wardley map that starts with a directive and a no-break space, and the same text without the directive]
[test: the link text of a Wardley map that starts with a directive and nothing, and the same text without the directive]
[test: the link text of a Wardley map that starts with two directives with a space between them, and the same text without the directive]
[test: the link text of a Wardley map that starts with two directives that touch, and the same text without the directive]
[test: the link text of a Wardley map that starts with a directive that holds a line break, and the same text without the directive]
[test: the link text of a Wardley map that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the label of an axis of a quadrant chart that starts with a directive that holds a line break, and the same text without the directive]
[test: the right label of an axis of a quadrant chart that starts with a directive that holds a line break, and the same text without the directive]

class diagram の本体のメンバーは、ディレクティブの後ろの空白のために、
その表に載っていて、この空白は、空白かタブが書かれたときは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与え、ノーブレークスペース、
U+2028、U+2029 が書かれたときは、空白 1 つを印字します。
その表が印字する行は、ディレクティブの後ろに空白を 1 つ置きます。
ディレクティブのないテキストの行は、字下げの後ろに空白を置きません。
ディレクティブは、行でメンバーの前に立つブロックコメントです。
Prettier は、ブロックコメントと、その後ろに立つものの間に、
空白を 1 つ印字します。
`f( /* c */ a )` は `f(/* c */ a);` と印字します。
そのため、ディレクティブの後ろに書かれた空白とタブは、空白 1 つに印字します。
空白をはさんだ 2 つのディレクティブの最後の後ろでも、
改行を含むディレクティブの後ろでも同じです。
`%%{x}%%`、空白 2 つ、`+x  y` は `%%{x}%% +x  y` と印字します。
`%%{x}%% %%{y}%% +x  y` は `%%{x}%% %%{y}%% +x  y` と印字します。
`%%{init: {`、改行、`}}%% +x  y` は、2 行目を `}}%% +x  y` と印字します。
mermaid.js は、行を読む前にディレクティブを外します。
メンバーの行の先頭の空白は、メンバーの一部ではありません。
そのため、ディレクティブの後ろが空白 1 つでも、いくつかでも、なくても、
同じメンバーを読みます。
12.3.0 の Db のメンバーは、中の空白の連なりも含めて同じです。
10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 は、この 3 つの形から同じ図を描きます。

[test: two spaces after a directive at the start of a member of a class diagram]
[test: a tab after a directive at the start of a member of a class diagram]
[test: two directives with a space between them at the start of a member of a class diagram]
[test: a directive that holds a line break at the start of a member of a class diagram]
[test: runs after a directive at the start of a member of a class diagram]
[test: a no-break space after a directive at the start of a member of a class diagram]
[test: a U+2028 after a directive at the start of a member of a class diagram]
[test: a U+2029 after a directive at the start of a member of a class diagram]

Wardley map と railroad diagram の `title` では、`;` を含み、
テキストの先頭にあるディレクティブの後ろに、何も書かれていなくても、
空白かタブが書かれていても、空白を 1 つ置いて印字します。
この空白は、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
ノーブレークスペースか U+2028 が書かれたときは、空白 1 つを印字します。
`%%{init: {a;b}}%%A  b` と、
ディレクティブと `A  b` の間に空白 2 つかタブを置いた同じテキストは、
どれも `%%{init: {a;b}}%% A b` と印字し、
ノーブレークスペースか U+2028 を置いたテキストも同じです。
ディレクティブは、キーワードとテキストの間にあるブロックコメントです。
Prettier は、2 つのものの間にあるブロックコメントの両側に、
空白を 1 つずつ印字します。
`x = a/* c */+b` は `x = a /* c */ + b;` と印字します。
mermaid.js は、空白のある形からも、テキストに接する形からも、
同じ title を読みます。
空白をなくす読み方はありません。
12.3.0 の Db は同じで、11.14.0（Wardley map）か 11.16.1（railroad diagram）、
11.17.2、12.0.0、12.3.0 は、書かれた形からも印字した形からも同じ図を描きます。
ディレクティブの後ろにテキストがないとき、コメントがあるとき、
別のディレクティブの後ろにあるときは、その行を書かれたままにします。

[test: the title of a Wardley map that starts with a directive that holds a semicolon, and the same text without the directive]
[test: the title of a railroad diagram that starts with a directive that holds a semicolon, and the same text without the directive]
[test: nothing after a directive that holds a semicolon at the start of the text of a Wardley map]
[test: nothing after a directive that holds a semicolon at the start of the text of a railroad diagram]
[test: two spaces after a directive that holds a semicolon at the start of the text of a Wardley map]
[test: two spaces after a directive that holds a semicolon at the start of the text of a railroad diagram]
[test: a tab after a directive that holds a semicolon at the start of the text of a Wardley map]
[test: a tab after a directive that holds a semicolon at the start of the text of a railroad diagram]
[test: a no-break space after a directive that holds a semicolon at the start of the text of a Wardley map]
[test: a no-break space after a directive that holds a semicolon at the start of the text of a railroad diagram]
[test: a U+2028 after a directive that holds a semicolon at the start of the text of a Wardley map]
[test: a U+2028 after a directive that holds a semicolon at the start of the text of a railroad diagram]
[test: a directive that holds a semicolon and no text after it in the title of a Wardley map]
[test: a directive that holds a semicolon and no text after it in the title of a railroad diagram]
[test: a directive that holds a semicolon and a comment after it in the title of a Wardley map]
[test: a directive that holds a semicolon and a comment after it in the title of a railroad diagram]
[test: a directive that holds a semicolon after another directive at the start of the text of a Wardley map]
[test: a directive that holds a semicolon after another directive at the start of the text of a railroad diagram]

書かれたテキストと、書かれたままではないセルの印字したテキストを、
各行のテキスト 1 つと上に挙げた各文字について、その図種で数える版で描き、
SVG は、生成された id とテキストノードの空白を除いて同じでした。
書かれたテキストを拒否する版は、印字したテキストも拒否します。
ただし、`loop`、`alt`、`else`、`opt`、`par`、`par_over`、`and`、`critical`、
`option`、`break` のラベルにある空白の連なりは例外で、
10.9.8 はそのようなテキストを読みますが、描くときにエラーで止まり、
印字したテキストは描くので、この形については対象にしません。
詳しくは
[対象にする mermaid.js の版](./printed-form.ja.md#対象にする-mermaidjs-の版)
を参照してください。

mermaid.js は連なりを Db に残します。
レンダラーは、詰めるテキストを SVG の `text` 要素に入れ、
その空白をブラウザーが詰めます。
（[`drawText`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sequence/svgDraw.js#L259-L303)
など）。
`accDescr` は `desc` 要素に入れ、アクセシブルな説明でも連なりを詰めます。
mermaid.js が文字として描く詰めるテキストは、その図種で対象にするすべての版で、
短いものと長いものの両方の形を描きました。
設定なし、`htmlLabels: false`、`flowchart.htmlLabels: false` で描きました。
長いテキストは両方のキーを `true` にしたものも描きました。
sequence 図と C4 図のテキストは、`textPlacement` を `fo` と `old` にしたものと、
折り返しを有効にしたもの（`wrap`、`sequence.wrap`、`c4.wrap`、
`wrap:` 接頭辞）も描きました。
画素は同じで、生成された id とテキストノードの空白を除いた SVG も同じでした。
例外は 10.9.8 だけで、sequence 図のブロックと節のラベル、
折り返しを有効にした sequence 図のほかのテキスト、
`wrap` を指定した C4 図のテキストでは、書かれた形を描くとエラーで止まり、
印字した形は描きます。
その版は、これらの形については対象にしません。
Chromium のアクセシビリティツリーで、`desc` が与えるアクセシブルな説明は、
両方のテキストで同じでした。
ブロック図と requirement 図のクラスの並び（`class="node c   d"`）と、
sequence 図の色の引数（`fill="rgb(1,   2, 3)"`）だけは、
SVG の 1 つの属性のテキストが異なります。
ブラウザーは `class` 属性を語として読みますが、
図の CSS に値の全体を比べるセレクターがある場合は別です。
詳しくは [CSS が読めるクラスのテキスト](#css-が読めるクラスのテキスト)
を参照してください。
CSS の色の引数の空白は無視します。
これは、AGENTS.md が比べない CSS の宣言の周りの空白と同じです。
`class A c   d` と `class A c d`、
`class   A , B   c1` と `class A , B c1` の 2 つのテキストは、
ブロック図で数える 12.3.0 のほか、10.9.8、11.7.0、11.17.2、
12.0.0 でも描きました。
5 つの版のどれでも、SVG は `class` 属性の空白を除いて同じでした。

[fixture: block/styles/class-name-runs-collapsed]
[fixture: requirement/class-lists/classes-with-spaces]
[fixture: sequence/whitespace-between-tokens/values-of-other-statements-runs-collapsed]

テストは、印字したテキストの Db に、
書かれたテキストの Db から連なりを戻して比べます。
`tests/text-run-margins.ts` の `textRunDbForFormattingComparison` を使います。
そのファイルが図種ごとに列挙する場所のテキストが、
書かれたものと連なりだけが違うときは、書かれた方を採ります。
両端の空白も除かれたテキストも同じです。
（[同じに描かれるキーワードの後のテキスト](#同じに描かれるキーワードの後のテキスト)）。
一覧には、連なりをすべて詰める場所を含めます。
そこでは、端の連なりだけを詰めたテキストも元に戻します。
class のメンバー、requirement と element のフィールドの値、
flowchart の subgraph の題、ほかの文が参照する名前は一覧に含まれないので、
語の間の連なりの違いは失敗とします。
class のメンバーと subgraph の題で、フォーマッターが変える端の連なりは、
12.3.0 の Db に残りません。
ブロック図のラベルは、`htmlLabels` を名指せず、
フロントマターかディレクティブで `white-space` を宣言せず、
`classDef` も `style` も届かないラベルは連なりを詰めるので、一覧に残します。
どれも上で定義したとおりです。
それらを満たす図が語の間の連なりを残すことは、
出力全体を比べる fixture が確かめます。
固定している mermaid.js の版を上げるときは、それぞれの種類の両方のテキストを、
短いものと長いものの両方で描き直し、SVG と画素を比べてから、例外を残します。

## 同じに描かれる呼び出しの引数

flowchart、agentflow、class、Gantt の図の `click` の呼び出しの引数は、
両端と `,` の前に空白を置かず、後ろに空白を 1 つ置いて印字します。
`click A call f(  "x" ,y ,   z  )` は `click A call f("x", y, z)` と印字します。
引用符の中の空白は残し、引用符の中の `,` の隣の空白も残します。
空の部分、改行、コメント、ディレクティブを含む引数は、書かれたままにします。

[fixture: flowchart/whitespace-between-tokens/callback-arguments-spaced]
[fixture: agentflow/click-statements/callback-arguments-spaced]
[fixture: class/whitespace-between-tokens/callback-arguments-spaced]
[fixture: gantt/click-statements/call-arguments-spaced]

mermaid.js の行の規則（[`;` を含む行](#-を含む行)を参照）は、
呼び出しの行を読みます。
その行に `style` か `classDef` があり、その後に `:`、その後に `#`、
さらに後に `;` があり、`:` と `#` の間に空白でない文字だけがあると、
行の最後の `;` を無視します。
そのため、`click A call f(style:x,#b;c)` は、
`style:x` と `#bc` を引数として `f` を呼びます。
`,` の後に空白がある `click A call f(style:x, #b;c)` は、第 2 引数が異なります。
`;` が無視されなくなり、`#b;` がエンティティコードとして読まれるからです。
規則が読むかもしれない引数の間の隙間は、空白があるかないかを保ち、
空白の連続は空白 1 つにするので、最初の呼び出しは書かれたままにします。
その語は引数の中か、ノードの id など呼び出しの前にあってよく、
`classDef` も `style` と同じです。

[fixture: flowchart/whitespace-between-tokens/callback-arguments-line-rule-kept]
[fixture: agentflow/click-statements/callback-arguments-line-rule-kept]
[fixture: class/whitespace-between-tokens/callback-arguments-line-rule-kept]
[fixture: gantt/click-statements/call-arguments-line-rule-kept]

mermaid.js は括弧の間のテキストを Db に残すので、印字したテキストの Db は、
書かれたテキストの Db と違いますが、同じ引数で関数を呼びます。
4 つの図種はどれも、後ろに `"` が偶数個ある各 `,` でテキストを分け、
各部分の両端の空白を除き、`"` で始まり `"` で終わる部分は、その `"` を除きます。
（[flowchart](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L533-L545)、
[class](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/class/classDb.ts#L458-L471)、
[Gantt](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/gantt/ganttDb.js#L752-L765)、
[agentflow](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/agentflow/agentflowDb.ts#L963-L976)）。
関数を結び付けるのは、`securityLevel` が `loose` のときだけです。
各場合の両方のテキストを、その設定で mermaid.js 12.3.0 で Chromium に描き、
ノードをクリックしました。
4 つの図種すべてで関数に渡された引数は同じで、上の 2 つの書き方では `x`、`y`、
`z` でしたが、引用符の中を変えると引数も変わりました。

テストは、印字したテキストの Db に、
書かれたテキストの Db から引数を戻して比べます。
`tests/click-call-margins.ts` の関数、
`clickCallDbForFormattingComparison` を使います。
同じ部分として読まれる引数は書かれた方を採り、ほかの違いは失敗とします。
固定している mermaid.js の版を上げるときは、
それぞれの種類の両方のテキストをクリックし直してから、例外を残します。

## 同じに描かれる mindmap のテキスト

mindmap のノードのテキスト、形のテキスト、アイコン、class は、
両端の空白とタブを除いて印字します。
`a (x)` は `a(x)`、`b[ y ]` は `b[y]`、`::icon( fa )` は `::icon(fa)`、
`::: big ` は `:::big` と印字します。
Prettier は、角括弧と丸括弧の内側に余白を置きません。
同じに描かれる余白について、mindmap の形の角括弧とアイコンの丸括弧の内側から、
空白とタブを除き、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
この形を与えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
呼び出しの `(` と添字の `[` の前にも空白を置かず、ノードの id と、
`(` か `[` で始まる形の間の空白が、これに当たります。
テキストの中の空白は残します。
折り返すノードは連なりを描くからです。
（[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)）。
11.17.2、12.0.0、12.3.0 は、長いノードのテキストを、
連なりのある形とない形で違う形に描きます。
テキストを空白で区切った SVG のテキストとして描く 10.9.8 と 11.7.0 は、
どちらも同じに描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
余白を除くと引用符で始まる形のテキスト（`a[ "x" ]` は引用符を含むテキストで、
`a["x"]` は文字列）、文字列、markdown 文字列、複数行にまたがるテキスト、
行の中か後ろにコメントやディレクティブがある行は、書かれたままにします。
ただし、ノード、class、カードのテキストを終えるディレクティブは、
キーワードの後のテキストと同じに印字します。
（[同じに描かれるキーワードの後のテキスト](#同じに描かれるキーワードの後のテキスト)）。
空白とタブだけの形のテキストは、
対象にするどの版も空の形のテキスト（`a[]`）を拒否するので、
空白 1 つで印字します。
アイコンも、
`::icon()` が対象にするどの版でも `::icon( )` と違う SVG を描くので、
空白 1 つで印字します。
空白とタブだけの class は、`:::` と空白 1 つで印字します。
アイコンと class は、図の CSS が `class` 属性の値を読める場合は例外で、
両端の空白とタブも含めて、書かれたまま残します。
詳しくは [CSS が読めるクラスのテキスト](#css-が読めるクラスのテキスト)
を参照してください。

[fixture: mindmap/node-text/directives-end-blanks-dropped]
[fixture: kanban/trailing-whitespace/directives-end-blanks-dropped]
[fixture: mindmap/node-text/trailing-whitespace-dropped]
[fixture: mindmap/node-text/space-before-a-shape-dropped]
[fixture: mindmap/shapes/inner-padding-dropped]
[fixture: mindmap/decorations/padding-in-icon-and-class-dropped]
[fixture: mindmap/shapes/padding-kept-where-drawn-differently]
[fixture: mindmap/decorations/blank-icon-and-class-one-space]
[fixture: mindmap/decorations/icon-padding-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-padding-kept-where-css-reads-class]
[fixture: mindmap/decorations/blank-icon-kept-where-css-reads-class]
[fixture: mindmap/decorations/blank-class-kept-where-css-reads-class]
[fixture: mindmap/node-text/inner-whitespace-kept]
[fixture: mindmap/node-text/long-text-run-kept]

mermaid.js はテキストを Db（`nodeId`、`descr`、`icon`、`class`）に残すので、
印字したテキストの Db は、書かれたテキストの Db と違いますが、
図の CSS が `class` 属性を読める場合を除いて、同じノードを描きます。
ノードと形のテキストは markdown のラベルに、アイコンはノードのアイコンに、
class は要素の class の並びに入り、
ブラウザーはその並びを空白で区切って読みます。
ただし、値の全体を比べるセレクターは別です。
詳しくは [CSS が読めるクラスのテキスト](#css-が読めるクラスのテキスト)
を参照してください。
ノードの id は描かれません。
（[`flattenNodes`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/mindmap/mindmapDb.ts#L224-L309)）。
各場合の両方のテキストを mermaid.js 12.3.0 で Chromium に描き、画素が同じで、
生成された id と HTML が描かない空白を除いた SVG も、
同じであることを確かめました。
ノードは id やテキストで比べず、番号を付けるので、
この変更で同じテキストになる 2 つのノードも 2 つのノードのままで、
以前と同じに描かれます。
文字列になるテキストは、描かれ方が異なりました。

kanban のボードも、カードのテキスト、列とカードのラベル、アイコンに、
同じ規則を適用します（[Kanban](./kanban.ja.md#形)を参照）。
Prettier は、角括弧と丸括弧の内側に余白を置きません。
同じに描かれる余白について、kanban の列とカードのラベルの角括弧と、
アイコンの丸括弧の内側から空白とタブを除き、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
列の id は例外で、mermaid.js はそれで 2 つの列を区別します。
`todo [A]` と `todo[B]` は別々に描かれる 2 つの列で、
空白を除くと描かれ方が異なりました。
カードの id も例外で、
SVG の中のカードの node の `id` 属性が id を空白ごと持つので、
`id1 [x]` と `id1[x]`、`A   ` と `A` は、11.7.0、11.17.2、12.0.0、
12.3.0（12.x は両方のレイアウト）で `id` 属性が違って描かれ、
SVG のほかの部分は同じでした。
形のラベルの後に空白があるカードと、
形かデータブロックのあるカードをディレクティブが終えるときは、
空白を除いても同じに描かれました。

[fixture: kanban/shapes/card-id-before-shape-kept]
[fixture: kanban/shapes/id-before-shape]
[fixture: kanban/trailing-whitespace/directives-bare-id-kept]
[fixture: kanban/trailing-whitespace/directives-end-blanks-dropped]

テストは、印字したテキストの Db に、
書かれたテキストの Db からノードのテキストを戻して比べます。
`tests/mindmap-text-margins.ts` の `mindmapDbForFormattingComparison` と、
`tests/kanban-text-margins.ts` の `kanbanDbForFormattingComparison` を使います。
テキストが書かれたものと、両端の空白とタブだけが違うときは、
書かれた方を採ります。
ほかの違いは、文字列になったテキストも含めて失敗とします。
固定している mermaid.js の版を上げるときは、各場合の両方のテキストを描き直し、
SVG と画素を比べてから、例外を残します。

## CSS が読めるクラスのテキスト

mermaid.js は、クラスのテキストを、中の空白とタブの連なりも含めて、
書かれたまま図の要素の `class` 属性に書きます。
セレクターが属性を語として読む場合、ブラウザーは語として読みます。
`.c`、`[class~="c"]`、`[class]` は、
`c   d` でも `c d` でも同じ要素に一致します。
値の全体か一部を比べる属性セレクターは、文字をそのまま読みます。
`[class*="c d"]` は、属性が `c d` の要素に一致し、
`c   d` の要素には一致しません。
比べる演算子は `=`、`|=`、`^=`、`$=`、`*=` です。
このようなセレクターが CSS にある図は、2 つのテキストで違って描かれます。
そのため、連なりを空白 1 つで印字する節は、その図には当てはまりません。
詳しくは
[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)
と [同じに描かれる mindmap のテキスト](#同じに描かれる-mindmap-のテキスト)
を参照してください。

次のテキストが、次の版で属性に入ります。
各版が書いた属性は、SVG から読みました。

- block 図の `class` 文のクラス名。
  10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 のすべてで入ります。
  ノードの属性は、10.9.8 と 11.7.0 では `node default c   d flowchart-label`、
  ほかの版では `node c   d flowchart-label ` です。
  名前の両端の空白とタブは書かれません。
- requirement 図の `:::` の後のクラス。
  素の一覧でも、文字列でも、名前とクラスだけの文でも、11.7.0、11.17.2、12.0.0、
  12.3.0 で入ります（10.9.8 は `:::` を拒否します）。
  属性は `node default c   d ` です。
  引用符のない一覧の両端の空白とタブは書かれません。
  文字列は、引用符の中の両端の空白とタブも、
  残りの部分と一緒に書かれます（`"  c  d  "` は `node default   c  d   `
  になります）。
- mindmap のノードの class。
  どの版でも、両端の空白とタブも含めて入ります。
  `:::   c d   ` は、
  10.9.8 と 11.7.0 では `   c d    mindmap-node section--1 section-root`、
  11.17.2、12.0.0、
  12.3.0 では `node mindmap-node section-root section--1    c d    `
  になります。
- mindmap のノードのアイコン。
  10.9.8 と 11.7.0 が、両端の空白とタブも含めて、
  アイコンの要素の `class` 属性に書きます（`::icon(   c d   )` は
  `node-icon--1    c d   `）。
  11.17.2、12.0.0、12.3.0 は、アイコンのテキストを属性に書きません。

mindmap のノードのテキストと形のテキスト、kanban のカードの class とアイコンは、
CSS が `class` 属性を読めない図と同じに印字します。
詳しくは
[同じに描かれる mindmap のテキスト](#同じに描かれる-mindmap-のテキスト)と
[Kanban](./kanban.ja.md#アイコンとクラス) を参照してください。
ノードのテキストの末尾の空白とタブと形の前の空白とタブ、
形のテキストの括弧のすぐ内側の空白と末尾のタブは、
値の全体を比べる CSS を付けて、対象にするどの版でも描いたところ、
画素と計算したスタイルは印字したテキストと同じで、SVG は同じか、
描画が無視するノードのテキストの末尾の空白（`root ` と
`root`）だけが違いました。
kanban のカードの class とアイコンは、
どちらも mermaid.js が描く SVG のどこにも現れません（11.7.0 から 12.3.0。
10.9.8 は `kanban` を描きません）。

[fixture: block/styles/class-name-runs-kept-selector-contains]
[fixture: block/styles/class-name-runs-kept-with-tabs]
[fixture: requirement/class-lists/classes-with-spaces-kept-where-css-reads-class]
[fixture: requirement/class-lists/string-classes-kept-where-css-reads-class]
[fixture: requirement/class-lists/shorthand-classes-kept-where-css-reads-class]
[fixture: requirement/class-lists/class-tabs-kept-where-css-reads-class]
[fixture: requirement/class-lists/string-class-ends-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-padding-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-tabs-kept-where-css-reads-class]
[fixture: mindmap/decorations/icon-padding-kept-where-css-reads-class]
[fixture: mindmap/decorations/icon-tabs-kept-where-css-reads-class]
[fixture: mindmap/decorations/node-text-padding-dropped-where-css-reads-class]
[fixture: mindmap/decorations/node-and-shape-padding-dropped-where-css-reads-class]
[fixture: kanban/icons-and-classes/class-and-icon-padding-dropped-where-css-reads-class]
[fixture: kanban/icons-and-classes/class-and-icon-tabs-dropped-where-css-reads-class]

CSS が `class` 属性に届く経路は 2 つです。
1 つは設定 `themeCSS` です。
`themeCSS` は、フロントマターでは `config: themeCSS`、
ディレクティブでは `init: themeCSS` として書きます。
mermaid.js は、ディレクティブをテキストのどこにあっても読みます。
コメント行の中でも、ヘッダーの行でも、ヘッダーと最初の文の間でも同じです。
もう 1 つは、11.7.0 の block 図の `classDef` です。
`classDef` は、クラスのスタイルを書かれたままスタイルシートに入れます。
そのため `}` がクラスの規則を閉じ、その後ろのセレクターは別の規則になります。
例は `classDef k fill:red}[class*="c d"] * {fill:blue` です。
数えるほかの版は、このような値を拒否します。
どちらも、このようなセレクターを付けて両方のテキストを描くと、図が違いました。
`themeCSS` は対象にするすべての版で、`classDef` は 11.7.0 で違いました。

[fixture: block/styles/class-name-runs-kept-selector-contains]
[fixture: block/styles/class-name-runs-kept-selector-after-header]
[fixture: block/styles/class-name-runs-kept-selector-on-the-header-line]
[fixture: block/styles/class-name-runs-kept-selector-in-comment-line]
[fixture: block/styles/class-name-runs-kept-selector-in-frontmatter]
[fixture: block/styles/class-name-runs-kept-class-def-closes-its-rule]

次のものは `class` 属性に届きません。
ラベルの中の `<style>` 要素、
要素の `style` 属性になる値を持つ block 図の `style` 文、
`classDef` の最初の `}` より前の宣言にあるセレクターです。
これらのどれでも、すべてのクラスのテキストに一致するセレクターは、
一致しないセレクターと同じ図を描いたので、CSS は効いておらず、
テキストを受け付ける、対象にするどの版でも、両方のテキストが同じに描かれました。
requirement 図の `classDef` と `style` の文はセレクターを持てません。
それらがある 11.7.0 以降の版は、`}`、`[`、`"`、`*` を拒否します。
mermaid.js を使う側の設定のうち、テキストの外にあるものは読みません。

[fixture: block/styles/class-name-runs-collapsed-style-element-in-label]
[fixture: block/styles/class-name-runs-collapsed-style-closes-its-rule]
[fixture: block/styles/class-name-runs-collapsed-class-def-selector-in-a-declaration]

上のクラスのテキストは、フロントマターかディレクティブに、
または block 図の `classDef` の `}` の後ろに、
`class` の値を比べる属性セレクターがあれば、書かれたまま残します。
属性セレクターは、`[`、大文字小文字を問わない名前 `class`、演算子 `=`、`|=`、
`^=`、`$=`、`*=` のどれかからなります。
これらの間に、CSS の空白（空白、タブ、改行、復帰、改ページ）があってもかまわず、
空白と同じに 2 つのトークンを分けるコメントがあってもかまいません。
名前の前に、名前空間の接頭辞 `*|` か `|` があってもかまいません。
名前の文字は、CSS のエスケープでもかまいません（`[\63 lass*="c d"]`）。
名前の中のコメントは名前を分けるので、
`[cla/**/ss*="c d"]` はほかの属性のセレクターで、
両方のテキストが同じに描かれました。
ノーブレークスペース（U+00A0）は CSS の空白ではありません。
閉じていないコメントはテキストの終わりまで続くので、
その後ろのセレクターはコメントの中にあり、前のセレクターはセレクターです。
セレクターは、設定のテキストは後述のとおり読んだものから、
`classDef` は図の字句解析が読むとおりに読んで探します。
答えは図ごとに 1 つです。
CSS は図全体に適用されるので、
上の種類のクラスのテキストはすべて書かれたまま残し、
セレクターが一致しないものも残します。

[fixture: block/styles/class-name-runs-kept-selector-contains]
[fixture: block/styles/class-name-runs-kept-selector-blank-tab]
[fixture: block/styles/class-name-runs-kept-selector-blank-line-feed]
[fixture: block/styles/class-name-runs-kept-selector-blank-carriage-return]
[fixture: block/styles/class-name-runs-kept-selector-blank-form-feed]
[fixture: block/styles/class-name-runs-kept-selector-before-unclosed-comment]
[fixture: block/styles/class-name-runs-kept-selector-equals]
[fixture: block/styles/class-name-runs-kept-selector-prefix]
[fixture: block/styles/class-name-runs-kept-selector-suffix]
[fixture: block/styles/class-name-runs-kept-selector-hyphen]
[fixture: block/styles/class-name-runs-kept-selector-upper-case]
[fixture: block/styles/class-name-runs-kept-selector-blanks]
[fixture: block/styles/class-name-runs-kept-selector-comment]
[fixture: block/styles/class-name-runs-kept-selector-namespace]
[fixture: block/styles/class-name-runs-kept-selector-empty-namespace]
[fixture: block/styles/class-name-runs-kept-selector-in-frontmatter]
[fixture: block/styles/class-name-runs-kept-selector-after-header]
[fixture: block/styles/class-name-runs-kept-selector-in-comment-line]
[fixture: block/styles/class-name-runs-kept-selector-reads-another-text]
[fixture: block/styles/class-name-runs-kept-class-def-escape-in-selector-name]

設定の中のエスケープは、テキストに現れないセレクターを書けます。
ディレクティブの JSON の `\u005b` とフロントマターの YAML の `\x5b` は `[`
を書き、CSS の `\63 ` は名前 `class` の `c` を書きます。
設定は、`white-space` の宣言を読むときと同じに読みます。
詳しくは
[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)
を参照してください。
JSON か YAML の文字列のエスケープを、それが書く文字に置き換えてから、
セレクターを探し、名前 `class` の CSS のエスケープも置き換えて読みます。
何も書かない `\` は、文字列の中に 1 つだけあっても、末尾にあっても、何も綴らず、
その前のセレクターも壊しません。

[fixture: block/styles/class-name-runs-kept-escape-in-directive]
[fixture: block/styles/class-name-runs-kept-escape-in-frontmatter]
[fixture: block/styles/class-name-runs-kept-escape-in-selector-name]
[fixture: block/styles/class-name-runs-kept-selector-json-escape-in-name]
[fixture: block/styles/class-name-runs-kept-selector-css-escape-in-block-scalar]
[fixture: block/styles/class-name-runs-collapsed-settings-backslash-alone]
[fixture: block/styles/class-name-runs-collapsed-settings-trailing-backslash]

整形は、文字列を持つキーも、スカラーの種類も、ディレクティブも読まないので、
設定のどの文字列にあるセレクターも、`white-space` と同じに、
クラスのテキストを残します。
`themeVariables` の値（`nodeBorder`、`textColor`、`lineColor`、`primaryColor`、
`fontFamily`）、設定の `fontFamily`、
フロントマターの `title` にあるセレクターは、スタイルシートに届きません。
そこにセレクター `[class*="c   d"]` を置くと、`c   d` と `c d` は、
対象にするすべての版と、12.x の両方のレイアウトで同じ図になり、
同じセレクターを `themeCSS` に置くと違って描かれました。
これらも、図が同じでも、クラスのテキストを残します。

[fixture: block/styles/class-name-runs-kept-selector-in-theme-variable]
[fixture: block/styles/class-name-runs-kept-selector-in-frontmatter-title]

次のものは連なりを残しません。
印字した形は、書かれた形と、テキストを受け付ける、
対象にするどの版でも同じに描かれました。
語を読むセレクター（`[class~="c"]`）、
属性があることだけを読むセレクター（`[class]`）、クラスセレクター（`.c`）、
ほかの属性のセレクター（`[data-class*="c d"]`）、
名前付きの名前空間のセレクター（`[svg|class*="c d"]`）、設定の外、
つまりラベルやコメント行に書かれたセレクターです。
CSS のコメントの中のセレクターと、閉じていないコメントの後ろのセレクター、
名前をコメントが分けるセレクター、
空白があるはずの所にノーブレークスペースがあるセレクターも同じです。
名前のエスケープが別の文字を書くセレクター（`[\c lass*="c d"]`。
`\c ` は U+000C）も、設定にあっても `classDef` にあっても同じです。

[fixture: block/styles/class-name-runs-collapsed-selector-in-css-comment]
[fixture: block/styles/class-name-runs-collapsed-selector-after-unclosed-comment]
[fixture: block/styles/class-name-runs-collapsed-selector-comment-in-name]
[fixture: block/styles/class-name-runs-collapsed-selector-no-break-space-blank]
[fixture: block/styles/class-name-runs-collapsed-selector-css-escape-is-another-character]
[fixture: block/styles/class-name-runs-collapsed-selector-words]
[fixture: block/styles/class-name-runs-collapsed-selector-presence]
[fixture: block/styles/class-name-runs-collapsed-class-selector]
[fixture: block/styles/class-name-runs-collapsed-selector-other-attribute]
[fixture: block/styles/class-name-runs-collapsed-selector-named-namespace]
[fixture: block/styles/class-name-runs-collapsed-selector-in-label]
[fixture: block/styles/class-name-runs-collapsed-selector-in-comment]
[fixture: block/styles/class-name-runs-collapsed-class-def-escape-is-another-character]

クラスのテキストを書かれたまま残すとき、印字したテキストの Db のクラスは、
書かれたテキストの Db のクラスと同じです。
block 図のクラスと、requirement 図の引用符のないクラスの両端の空白とタブは、
それを持つ属性がないので、そのときも落とします。
アイコンの閉じ括弧の後ろの空白とタブも、同じように落とします。
mindmap のノードのテキストの余白も、クラスを読む CSS がない図と同じに落とし、
そのノードの Db は余白の分だけ違います。
詳しくは [同じに描かれる mindmap のテキスト](#同じに描かれる-mindmap-のテキスト)
を参照してください。
requirement 図の文字列の引用符の中の両端の空白とタブは、属性が持つので残します。

[fixture: block/styles/class-name-ends-dropped-where-runs-kept]
[fixture: block/styles/class-name-with-a-comma-runs-kept]
[fixture: block/styles/class-name-runs-kept-with-tabs]
[fixture: requirement/class-lists/class-padding-dropped-where-css-reads-class]
[fixture: requirement/class-lists/class-tabs-kept-where-css-reads-class]
[fixture: requirement/class-lists/string-class-ends-kept-where-css-reads-class]
[fixture: mindmap/decorations/blank-icon-kept-where-css-reads-class]
[fixture: mindmap/decorations/blank-class-kept-where-css-reads-class]
[fixture: mindmap/decorations/trailing-whitespace-after-icon-dropped-where-css-reads-class]
[fixture: mindmap/decorations/node-text-padding-dropped-where-css-reads-class]

クラスのテキストにディレクティブ、コメント、`;`、行区切りが出会うときは、
上の決まりに次のように従います。
block 図か requirement 図のクラスと、
その後ろのディレクティブの間の空白とタブは、空白 1 つにし、
クラスの中の連なりは残します。
`class A c   d  %%{init: {}}%%  ` は `class A c   d %%{init: {}}%%`
と印字します。
クラスの中のディレクティブ（`c  %%{init: {}}%%  d`）、
その後ろのコメント（`%% x`）、その後ろの `;` は、クラスを書かれたまま残します。
mindmap のクラスのテキストは行の終わりまで続くので、
行を終えるディレクティブの前後の空白とタブも属性に入り、
その後ろのコメントと `;` も、残りと一緒に属性に入ります（`cls   %% x`）。
`:::cls   %%{init: {}}%%  ` は、ディレクティブが 2 つあっても、
クラスが空白だけでも、テキストの前にディレクティブがあっても、
中にディレクティブがあっても、書かれたまま残ります。
アイコンのテキストは括弧の中だけなので、
閉じ括弧とその後ろのディレクティブの間の空白とタブは、空白 1 つにします。
`::icon(c   d)   %%{init: {}}%%  ` は `::icon(c   d) %%{init: {}}%%`
と印字します。
括弧の中のディレクティブは、テキストを書かれたまま残します。
クラスやアイコンの後ろの U+2028 と U+2029 は、mermaid.js には空白で、
どの属性も持たないので、行末の空白と一緒に落とし、
クラスの連なりは残します（mindmap のクラスでは、
その前の空白はクラスに属するので残ります）。

[fixture: block/styles/class-name-ends-dropped-before-directive-where-runs-kept]
[fixture: block/styles/class-name-runs-kept-directive-inside-name]
[fixture: block/styles/class-name-runs-kept-comment-after]
[fixture: block/styles/class-name-runs-kept-semicolon-after]
[fixture: requirement/class-lists/class-ends-dropped-before-directive-where-css-reads-class]
[fixture: requirement/class-lists/class-directive-inside-kept-where-css-reads-class]
[fixture: requirement/class-lists/class-comment-after-kept-where-css-reads-class]
[fixture: requirement/class-lists/class-semicolon-after-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-directive-after-kept-where-css-reads-class]
[fixture: mindmap/decorations/blank-class-directive-after-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-two-directives-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-directive-inside-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-directive-before-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-comment-after-kept-where-css-reads-class]
[fixture: mindmap/decorations/class-semicolon-after-kept-where-css-reads-class]
[fixture: mindmap/decorations/icon-directive-after-dropped-where-css-reads-class]
[fixture: mindmap/decorations/icon-directive-inside-kept-where-css-reads-class]
[test: U+2028 after the class of a block diagram]
[test: U+2029 after the class of a block diagram]
[test: U+2028 between the words of the class of a block diagram]
[test: U+2029 between the words of the class of a block diagram]
[test: U+2028 after the class of a requirement]
[test: U+2029 after the class of a requirement]
[test: U+2028 after the class of a mindmap node]
[test: U+2029 after the class of a mindmap node]
[test: U+2028 after the icon of a mindmap node]
[test: U+2029 after the icon of a mindmap node]

各場合の両方のテキストを、フィクスチャーにある CSS を付けて、10.9.8、11.7.0、
11.17.2、12.0.0、12.3.0（12.x は両方のレイアウト）で、Chromium に描きました。
テキストを拒否する版は除きます。
2 つのテキストの SVG は、`class` 属性だけが違いました。
連なりを残す場合は画素も違い、残さない場合は画素が同じでした。
アイコンのテキストを属性に書かない 11.17.2、12.0.0、12.3.0 では、
アイコンの 2 つのテキストが同じに描かれました。
固定している mermaid.js の版を上げるときは、
各種類の両方のテキストを描き直します。

## 同じに描かれるラベル

flowchart、swimlane、agentflow の図のラベルは、例が使う形で印字します。
（[テキストの引用符](#テキストの引用符)を参照）。
flowchart と swimlane 図では `A["Start here"]` を `A[Start here]` と印字し、
agentflow 図では `A[Start]` を `A["Start"]` と印字します。
リンクのラベルと、subgraph や flow のタイトルも同じです。
もう一方の形を mermaid.js が違って読むテキストは、書かれたまま残します。

[fixture: flowchart/quotes/shape-labels-without-quotes]
[fixture: flowchart/quotes/link-labels-without-quotes]
[fixture: flowchart/quotes/subgraph-titles-without-quotes]
[fixture: agentflow/quotes/labels-in-quotes]
[fixture: agentflow/quotes/flow-titles-in-quotes]

mermaid.js は、引用符で囲んだラベルの `labelType` として `string` を、
引用符のないラベルでは `text` を Db に残すので、印字したテキストの Db は、
書かれたテキストの Db と違いますが、同じ図を描きます。
Db は、頂点のテキストの型を `labelType` にします。
（[`flowDb.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L228)、
[`agentflowDb.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/agentflow/agentflowDb.ts#L485)）。
辺のテキストの型も同じです。
（[L333](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L333)、
[L752](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/agentflow/agentflowDb.ts#L752)）。
subgraph や flow のタイトルの型も同じです。
（[L763](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L763)、
[L1245](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/agentflow/agentflowDb.ts#L1245)）。
描画処理は、その型が `markdown` かどうかだけを読みます。
ノードのラベルでそうします。
（[`labelHelper`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/util.ts#L89)）。
辺のラベルでもそうします。
（[`edges.js`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/edges.js#L87)）。
subgraph のタイトルでもそうします。
（[`clusters.js`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/clusters.js#L41)、
[L555](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/clusters.js#L555)）。

各場合の両方のテキストを Chromium に描き、SVG または画素が同じでした。
英字、数字、空白と、`-`、`.`、`,`、`:`、`!`、`?` からなるテキストを、
flowchart の 14 種類それぞれの形の中、`|` の間、2 つの矢印の間、
2 つの点線の矢印の間、2 つの太い矢印の間にあるリンクのラベル、
subgraph のタイトルとして描きました。
flowchart は mermaid.js 9.0.0、9.1.7、9.4.3、10.3.1、10.9.0、11.0.0、11.4.1、
11.12.3、11.13.0、11.16.1、12.0.0、12.3.0 で、swimlane 図は 11.16.1、12.0.0、
12.3.0 で、agentflow 図は 12.0.0、12.3.0 で描きました。
スタジアム形と非対称の形は線をランダムに描くので、同じテキストを 2 回描いても、
その path のデータだけが異なります。
10.3.1 より前は、引用符で囲んだラベルも、
引用符のないラベルと同じ型 `text` なので、両方の形の Db は同じです。
列挙した文字は、それぞれの形とリンクの形式で、テキストの先頭、途中、末尾に置き、
引用符のある形とない形で比べました。
Db は `labelType` を除いて同じでした。
ほかの文字は場所によって読み方が異なるので、引用符を残します。
非対称の形と agentflow 図の `@`、agentflow 図の `%`、点線の矢印の間の `.`、
太い矢印の間の `=` は、引用符がないと拒否され、テキストの先頭の `/`、`\`、
`-` は、別の形になるか拒否されます。

テストは、印字したテキストの Db に、
書かれたテキストの Db から `labelType` を戻して比べます。
`tests/label-type-differences.ts` の `labelTypeDbForFormattingComparison`
を使います。
`labelType` が `string` と `text` の間で異なるときは、書かれた方を採ります。
ほかの違いは、markdown になったラベルや、
markdown でなくなったラベルも含めて失敗とします。
固定している mermaid.js の版を上げるときは、各場合の両方のテキストを描き直し、
SVG と画素を比べてから、例外を残します。

## 同じに描かれる色

flowchart、swimlane、agentflow、class、state、ER、requirement、block、usecase、
quadrant、Venn の図のスタイルの色は、小文字で印字します。
`style A fill:#F9F,stroke:#ABCDEF` は `style A fill: #f9f, stroke: #abcdef`
と印字します。
色があるのは次の場所です。

| 図の種類    | 色がある場所                                         | 例の色の数（小文字 / それ以外） |
| ----------- | ---------------------------------------------------- | ------------------------------- |
| flowchart   | `style`、`classDef`、番号と `default` の `linkStyle` | 10 / 0                          |
| swimlane    | 同じ文                                               | 2 / 0                           |
| agentflow   | 同じ文                                               | 0 / 0                           |
| class       | `style`、`classDef`                                  | 8 / 0                           |
| state       | `style`、`classDef`                                  | 2 / 0                           |
| ER          | `style`、`classDef`                                  | 12 / 0                          |
| requirement | `style`、`classDef`                                  | 5 / 0                           |
| block       | `style`、`classDef`                                  | 7 / 0                           |
| usecase     | `style`、`classDef`                                  | 10 / 0                          |
| quadrant    | 点と `classDef` の `color` と `stroke-color`         | 7 / 0                           |
| Venn        | `style` のプロパティ                                 | 1 / 0                           |

表の数は、mermaid.js の文書の例にあるこれらの場所の色を、
パーサーで読んで数えたものです。
数は、16 進数の英字を含む色（`#F9F`）だけを数えています。
例は、そのような色を 64 個、小文字で書き、大文字や混在で書いたものはありません。
数字だけの色（`#333`、ほかに 30 個）には大文字小文字がないので、数えていません。
ほかの場所の色は、別の種類のテキストなので、書かれたまま残します。
その場所は、
ラベルとタイトル（ラベルの `<span>` の `style='color:#F00'` はラベルです）、
ノート、C4 図の呼び出しの引数（`$bgColor="#FFF"`）、
sequence 図の box と rect の色（色関数のコンマは後述）、
フロントマターとディレクティブの設定です。
treemap の `classDef` も同じく小文字で印字します。
対象にする版は、
`classDef zz color:#ABC` と `classDef zz color:#abc` を同じに描きます。
[決まり 3](./printed-form.ja.md#3-綴り)は、
ここでも 16 進数の色を小文字にします。
文書の例は、小文字の英字を含む色を 64 個書き、
大文字や混在で書いたものはありません。
`classDef zz color:#ABC` は `classDef zz color: #abc` と印字します。
Prettier も、CSS の値 `color:#ABC` を `color: #abc` と印字します。
class 図の `classDef` は、例が数えていても、色を書かれたまま残します。
対象にする版に、そこに `classDef` を持たず、
語をクラスのテキストとして描くものがあり、
`classDef k fill:#FFF` と `classDef k fill:#fff` でテキストが異なるためです。
state 図の `style` も、最初のスタイルの後のスタイルに `:` がない所では、
色を書かれたまま残します。
10.9.8 は、そこに `style` 文を持たず、`style A fill:#FFF` を、
状態 `style` と `A`、および状態 `fill` の説明 `#FFF` として描くので、
`#FFF` と `#fff` でテキストが異なるためです。
2 つ目の `:` がある行は、10.9.8 が拒否するので、色を小文字で印字します。

[fixture: state/colors/style-read-as-description-kept]
[fixture: flowchart/colors/colors-in-lower-case]
[fixture: flowchart/colors/swimlane-colors-in-lower-case]
[fixture: agentflow/colors/colors-in-lower-case]
[fixture: class/colors/colors-in-lower-case]
[fixture: state/colors/colors-in-lower-case]
[fixture: er/colors/colors-in-lower-case]
[fixture: requirement/colors/colors-in-lower-case]
[fixture: block/colors/colors-in-lower-case]
[fixture: usecase/colors/colors-in-lower-case]
[fixture: quadrant/colors/colors-in-lower-case]
[fixture: venn/colors/colors-in-lower-case]
[fixture: treemap/colors/colors-in-lower-case]

テキストは、色以外に読めない場所でだけ色として扱い、
Prettier の CSS 整形と同じに印字します。
Prettier 3.9.9 で、以下の各値を `fill: <値>` として整形し、
整形ツールは同じテキストを出しました。
違いは `#fff 10PX` の単位の大文字小文字だけで、整形ツールはこれを変えません。
色は、スタイルのテキストの中で単独の語になる、`#` と 3、4、6、
8 桁の 16 進数です。
テキストの先頭か、空白、`:`、`,`、`(` の後にあり、テキストの末尾か、空白、`,`、
`)`、`!`、文を終える `;` の前にあります。
そのため、`#F9F`、`#ABCD`、`#ABCDEF`、`#ABCDEF12`、`#FFF !important`、
`#FFF!important`、`1px solid #FFF`、`rgb(#FFF)`、`calc(#ABC)`、
`var(--x, #ABC)`、`fn(#FFF, #000)`、
`/* #ABC */ #DEF`（コメントの後の色）は小文字で印字します。
色を短くすることはありません（`#FFFFFF` は 6 桁のままです）。
次のものは書かれたまま残します。
2、5、7、9 桁の連なり（`#AB`、`#ABCDE`、`#ABCDEF1`、`#ABCDEF123`）、
`#` の後がほかの文字のもの（`#GGG`）、ほかの文字が接する語（`#ABC-x`、`x#ABC`、
`#ABC.5`、`#ABC#DEF`、`#ABC/#DEF`）、文字列（`'#ABC'`）、コメント、
`url(` の括弧の中（`url(#ABC)` は要素への参照です。ディレクティブや、
行の規則が無視する `;` が名前を分割する `u;rl(#ABC)` も同じです）、
バックスラッシュの後（`\#ABC`）にある `#` です。
スタイルのテキストの中にある `;` は、色を実体のプレースホルダにするか、
`;` の後の語と結びます。
例えば、`classDef c fill:#F9F;stroke:red` のスタイルは、
`fill:#F9Fstroke:red` です。
詳しくは、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
を参照してください。
そのため、その色は書かれたまま残します。
文を終える `;` は整形ツールが除くので、その前の色は小文字で印字します。
色に接するディレクティブ（`fill:#ABCDEF%%{init: {}}%%`）は、
mermaid.js が取り除くので、色は残った語になります。
ディレクティブの後に空白、`,`、文を終える `;` だけが続くとき、
後に何も続かないとき、ディレクティブの後の 16 進数字で色が長くなるときは、
小文字で印字します。
`fill:#ABC%%{init: {}}%%F` は `#ABCF` なので、
`#abc%%{init: {}}%%f` と印字します。
ディレクティブが色でない語と結ぶときは、書かれたまま残します。
`fill:#ABC%%{init: {}}%%x` は `#ABCx` です。
ER 図と requirement 図では、スタイルのテキストを空白なしで読みます。
ER 図は空白、タブ、改行を落とし、行の規則が無視する `;` の次の行もつなぎます。
requirement 図は空白を落とします。
そのため、色の後ろに空白を挟んで文字が続くと、色はその文字に接した語になります。
`style A fill:#F9F ab` は、テキスト `fill:#F9Fab` で、
`#F9Fab` は色ではないので、`fill: #F9F ab` のまま残します。
`style A fill:#F9F stroke:#ABC` は `fill: #F9F stroke:#abc` と印字します。
どの図種でも、スタイルのテキストが色の後ろに残す文字（U+2028、U+2029、U+00A0、
U+3000、垂直タブ、ER 図と requirement 図以外では、CSS が空白として読む空白、
タブ、改ページのどれでもない空白文字）は、色をその文字に接した語にするので、
色は書かれたまま残します。
ただし、文の終わりで整形ツールがその文字を除くときは、
色が印字したテキストの終わりになるので、最初の整形で小文字にします。
2 回目の整形で変わらないようにするためです。

[fixture: er/colors/color-words-as-read]
[fixture: er/colors/color-word-over-ignored-semicolon]
[fixture: requirement/colors/color-words-as-read]
[test: agentflow color words before a comma keep their padding]
[test: flowchart color before a form feed and a comma is lower case]
[test: state color before a semicolon follows the trimmed Db end]
[test: agentflow color at EOF after dropped U+2028]
[test: agentflow color before LF after dropped U+2028]
[test: agentflow color at EOF after dropped U+00A0]
[test: agentflow color before LF after dropped U+00A0]
[test: agentflow color before a semicolon after dropped U+00A0]
[test: agentflow color after other dropped Unicode whitespace]
[test: flowchart color after dropped form feed]
[test: swimlane color after dropped form feed]
[test: class color after dropped form feed]
[test: treemap color before a dropped semicolon and its padding]
[fixture: flowchart/colors/words-that-are-not-colors-as-written]
[fixture: flowchart/colors/colors-in-quotes-and-after-a-backslash-as-written]
[fixture: flowchart/colors/color-before-the-final-semicolon]
[fixture: flowchart/colors/colors-before-a-semicolon-as-written]
[fixture: flowchart/colors/colors-next-to-comments-and-directives]
[fixture: flowchart/colors/colors-touching-a-directive]
[fixture: treemap/colors/colors-touching-a-directive]
[fixture: class/colors/words-that-are-not-colors-as-written]
[fixture: state/colors/words-that-are-not-colors-as-written]
[fixture: er/colors/words-that-are-not-colors-as-written]
[fixture: requirement/colors/words-that-are-not-colors-as-written]
[fixture: block/colors/words-that-are-not-colors-as-written]
[fixture: usecase/colors/words-that-are-not-colors-as-written]
[fixture: venn/colors/words-that-are-not-colors-as-written]
[fixture: state/colors/color-ignored-semicolon-in-url-name-kept]

単独でテキストになっている色関数は、
コンマごとの後ろに空白を 1 つ置いて印字します。
`rect rgb(191,223,255)` は `rect rgb(191, 223, 255)`、
`box hsl(10,40%,90%) Team` は `box hsl(10, 40%, 90%) Team`、
Venn 図の `style A fill:rgb(1,2,3)` は `style A fill: rgb(1, 2, 3)` になります。
場所は、sequence 図の `rect` のテキストと、
`box` のテキストのうち mermaid.js がブラウザーに尋ねる部分（仕様の
`color-candidate`）と、Venn 図の `style` のプロパティの値です。
コンマの前の空白と、括弧の内側の空白は、書かれたままです。
`rect` の `(` の直後と `)` の直前の空白を残すのは、
対象にする版の mermaid.js のすべてが、
`rect rgb( 1,2,3)` と `rect rgb(1,2,3 )` に、
`rect rgb(1, 2, 3)` とは別の `fill` 属性を描くためです。
コンマの前の空白も残します。
`box` でも、同じ空白を残します。
`(` の直後と `)` の直前の空白は、
対象にする版の mermaid.js のすべてで別の `fill` 属性になります。
コンマの前の空白も残します。
Venn 図の `style` では、これらの空白のどれも残します。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
色関数とするのは、小文字の `rgb(`、`rgba(`、`hsl(`、`hsla(` で、
引数は `rgb` と `hsl` が 3 個、`rgba` と `hsla` が 4 個、
どれも数字と多くても 1 つの点から成り、百分率には後ろに `%` を付け、
最後が `)` のものです。
`rgb` の最初の 3 個は、すべて数かすべて百分率で、
`hsl` の 2 個目と 3 個目は百分率です。
これは、どのブラウザーでも色になります。
それ以外は、色かどうかを整形ツールが知りえません。
mermaid.js はブラウザーに尋ね、色でなければ `box` のテキスト全体を題にするので、
空白を足すと題が変わります。
（[`parseBoxData`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sequence/sequenceDb.ts#L394-L419)）。
そのため、
`box rgb(33,66,99) Team (x,y)`（mermaid.js の正規表現は最後の `)`
まで読みます）、`box RGB(33,66,99) Team`、`box rgb (33,66,99) Team`、
`box hsl(120,100,50) Team`、`box rgb(10%,20,30) Team`、
`box rgb(1,2) Team` は書かれたままです。
どれも、12 版で 2 つのテキストが違って描かれました。
mermaid.js の文書は、`rect` の色のコンマの後ろに空白を置くものを 4 回、
置かないものを 0 回、`box` の色は置くものを 2 回、置かないものを 2 回書き、
Venn 図には色関数がありません。
空白を置く形は、sequence 図の例の 8 個のうち 6 個の形であり、
ほかの図の種類のスタイルが印字される形でもあります。
（[同じに描かれるスタイル](#同じに描かれるスタイル)）。
コンマの後ろが、空白とタブ以外の空白文字（U+00A0 や U+2028 など）のものと、
`rect` の後が関数のほかに文字を持つもの（`rgb(1,2,3) extra`）は、
書かれたままです。

[fixture: sequence/colors/functions-spaced]
[fixture: sequence/colors/function-padding-kept]
[fixture: sequence/colors/rect-leading-and-comma-padding-kept]
[fixture: sequence/colors/rect-open-paren-padding-kept]
[fixture: sequence/colors/rect-close-paren-padding-kept]
[fixture: sequence/colors/box-open-paren-padding-kept]
[fixture: sequence/colors/box-close-paren-padding-kept]
[fixture: sequence/colors/box-comma-padding-kept]
[fixture: sequence/colors/functions-as-written]
[fixture: sequence/colors/functions-beside-comments-and-directives]
[fixture: venn/colors/functions-spaced]
[fixture: venn/colors/function-padding-kept]
[fixture: venn/colors/function-open-paren-padding-kept]
[fixture: venn/colors/function-close-paren-padding-kept]
[fixture: venn/colors/function-comma-padding-kept]
[fixture: venn/colors/functions-as-written]

mermaid.js は、色を書かれたままの大文字小文字で Db と図に残し、
同じ図を描きます。
ノードのスタイルは、そのまま `!important` を付けて、
図形の CSS `style` 属性に入れ、CSS は色の桁を大文字小文字によらず読みます。
（[`styles2Map`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/handDrawnShapeStyles.ts#L44-L51)、
[`styles2String`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/shapes/handDrawnShapeStyles.ts#L75-L106)）。
リンクのスタイルは、パスの `style` 属性に入り、
その `stroke` が矢印の先の色になります。
（[スタイルの `stroke:`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/edges.js#L899)、
[パスの `stroke:`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/edges.js#L957)）。
[`addEdgeMarkers`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/rendering-elements/edgeMarker.ts#L104-L136)
は、それを色の id（`…pointEnd-margin__ABCDEF`）を持つマーカーに写します。
この id は mermaid.js が生成するものです。
quadrant 図は、点の色を `fill` と `stroke` の属性にそのまま入れます。
（[`quadrantBuilder.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/quadrant-chart/quadrantBuilder.ts#L496-L508)）。
各場所の両方のテキストを Chromium に描き、SVG が、色の大文字小文字と、
生成された id と、手描き風の図形のランダムな path を除いて同じか、
画素が同じでした。
flowchart の `style`、`classDef`、`linkStyle` は 9.0.0、9.1.7、9.4.3、10.3.1、
10.9.0、11.0.0、11.4.1、11.12.3、11.13.0、11.14.0、11.15.0、11.16.1、12.0.0、
12.3.0 の 14 版、swimlane 図は 11.16.1、12.0.0、12.3.0、
agentflow 図は 12.0.0 と 12.3.0、class 図は `style` が 10.9.0、11.0.0、
11.4.1 から 12.3.0、`classDef` が 11.4.1 から 12.3.0、
state 図は `classDef` が 9.4.3、10.3.1、10.9.0、11.0.0 から 12.3.0、
`style` が 11.0.0 から 12.3.0、ER 図は 11.12.3 から 12.3.0、
requirement 図は 11.12.3 から 12.3.0、block 図は 10.9.0 から 12.3.0、
usecase 図は 12.0.0 と 12.3.0、quadrant 図は 11.0.0 から 12.3.0、
Venn 図は 11.13.0 から 12.3.0 です。
14 版のうちほかの版は、その文か図の種類を拒否します。
ただし ER 図の 9.0.0 は、`style` や `classDef` の行を受け付け、
`style` や `classDef` とその後の id を実体として、スタイルなしで描きます。
色が大文字のテキストと小文字のテキストは同じ SVG になるので、
整形ツールの変更は、そこでも同じに描かれます。

`rect` は、メッセージの後ろの長方形の属性 `fill` に、
テキストをそのまま入れます。
（[`draw`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sequence/sequenceRenderer.ts#L1182-L1196)、
[`drawBackgroundRect`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/common/svgDrawCommon.ts#L54-L66)）。
`box` も、`parseBoxData` が見つけた色を同じに入れ、
CSS はコンマの後ろの空白をどの形でも読みます。
（[`drawBox`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sequence/svgDraw.js#L1445-L1462)）。
Db は書かれたテキストをそのまま持つので異なり、図は同じです。
上の形の `rect` の色 7 個と `box` の色 4 個の両方のテキストを、
Chromium で 14 版に描きました。
画素は、
`rect` の 98 回と `box` の 48 回（9.0.0 と 9.1.7 には `box`
がありません）で同じでした。
Venn 図の色 7 個は、Venn 図のある 11.13.0 からの 6 版に描き、
42 回とも SVG が同じでした。
上のテストケースも同じに描きました。
sequence のテストケースは 61 回の画素が同じで、
Venn のテストケースは 18 回の SVG が同じで、残りは、
整形前も整形後もエラーで止まりました。

テストは、印字したテキストの Db に、
書かれたテキストの Db から色を戻して比べます。
`tests/color-case-differences.ts` の `colorCaseDbForFormattingComparison`
を使います。
スタイルを持つ Db の場所で、書かれた色を小文字にしたものになっている色は、
書かれた大文字小文字を採ります。
また、書かれた色関数と、コンマの後ろの空白だけが違う色関数も、
sequence 図の box の `fill` と `rect` の開始のメッセージ、
Venn 図のスタイルのプロパティの値で、書かれたものを採ります。
ほかの違いは、上の定義で色でないのに小文字で印字されたテキスト、
別の色になった色、失われた色、コンマが違う box の名前も含めて、失敗とします。
固定している mermaid.js の版を上げるときは、各場所の両方のテキストを描き直し、
SVG と画素を比べてから、例外を残します。

## コロンの前の空白を決める例

2 つのものの間に置く記号とも読めるコロンの前の空白は、
固定した mermaid.js の文書の例が 2 倍以上書く形で決めます。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
これらの例は、すべて同じ方法で数えます。
ページは、
その図の種類の構文のページ（`packages/mermaid/src/docs/syntax/<ページ>.md`）で、
ブロックは、そのページのフェンスで囲まれた `mermaid-example` のブロックです。
`docs/syntax/` に生成される写しの `mermaid` のブロックは、それを繰り返します。
ブロックのフロントマターと、コメントの行、ディレクティブの行は数えません。
その種類の行のうち、コロンの後に空白かタブがある行を数え、
コロンの前に空白かタブがあるかどうかで分けます。
コロンの後に空白がない行と、両側に空白がない行（Venn 図の `set A:3` のような、
どの印字する形とも違う書き方）は数えません。
行頭のコロンには前がありません（timeline のページに 4 件あります）。

| 行                                    | ページ                         | 前に空白 | 前に空白なし | 数えない |
| ------------------------------------- | ------------------------------ | -------- | ------------ | -------- |
| state の説明                          | `stateDiagram.md`              | 1        | 4            | 0        |
| state の遷移のラベル                  | `stateDiagram.md`              | 13       | 2            | 0        |
| ER 図の関係のラベル                   | `entityRelationshipDiagram.md` | 40       | 0            | 0        |
| class の関係のラベル                  | `classDiagram.md`              | 26       | 0            | 0        |
| 行が class に足すメンバー             | `classDiagram.md`              | 16       | 2            | 0        |
| sequence 図のメッセージのテキスト     | `sequenceDiagram.md`           | 0        | 107          | 0        |
| sequence 図のノートのテキスト         | `sequenceDiagram.md`           | 0        | 8            | 0        |
| sequence 図の `links` 文のテキスト    | `sequenceDiagram.md`           | 0        | 2            | 0        |
| state 図のノートのテキスト            | `stateDiagram.md`              | 1        | 0            | 0        |
| state 図の別名の 2 つ目の説明         | `stateDiagram.md`              | 0        | 0            | 0        |
| packet 図のブロックのラベル           | `packet.md`                    | 0        | 29           | 0        |
| quadrant 図の点の座標                 | `quadrantChart.md`             | 0        | 9            | 0        |
| treemap の leaf の数                  | `treemap.md`                   | 0        | 35           | 2        |
| cynefin 図の遷移のラベル              | `cynefin.md`                   | 4        | 0            | 0        |
| user journey のタスクのスコアと人     | `userJourney.md`               | 0        | 10           | 0        |
| use case 図の意味を持つ演算子のラベル | `usecase.md`                   | 7        | 0            | 0        |
| Gantt 図のタスクのデータ              | `gantt.md`                     | 22       | 0            | 28       |
| period とその event の間のコロン      | `timeline.md`                  | 88       | 0            | 0        |
| Venn 図の set と union の大きさ       | `venn.md`                      | 0        | 0            | 6        |

各種類の行は次のとおりです。
state の説明は、矢印がなく、`accTitle`、`accDescr`、
クラスを与える `:::` を除く `id: text` です。
遷移のラベルは、`-->` に続くコロンの後のテキストです。
ER 図の関係のラベルは関係の記号の後ろ、
class の関係のラベルは関係の後ろにあります。
メンバーの行は、行に関係がなく、名前が英字か `_` で始まる `Name : member` です。
sequence 図のメッセージは、メッセージの矢印に続くコロンの後のテキストです。
Gantt 図のタスクは、その図の文（`title`、`dateFormat`、
`section` など）のどれでもない行です。
数えない 28 件は、データがコロンに接しています（`Task :a1, 2014-01-01, 3d`）。
timeline のコロンは、`title`、`section`、
アクセシビリティの行でない行のものです。
Venn の大きさは、`set` か `union` の行の最後のコロンです。
ノート、`links` 文、packet のブロック、quadrant の点、treemap の leaf、
cynefin の遷移、use case の演算子は、その語で始まる行か、その形の行で、語、
範囲、名前、矢印に続くコロンです。
user journey のタスクには 2 つのコロンがあり、どちらも数えます。

## Wardley 図の綴りを決める例

固定した mermaid.js の文書の例は、
link の矢印と component の inertia の綴りを決めます。
これらの例は、
[コロンの前の空白を決める例](#コロンの前の空白を決める例)と同じ方法で数えます。
ページは固定した commit の `packages/mermaid/src/docs/syntax/wardley.md` で、
ブロックは、
そのページのフェンスで囲まれた 16 個の `mermaid-example` のブロックです。
ブロックのフロントマターと、コメントの行、ディレクティブの行は数えず、
空でない 152 行が残ります。
コーパスが持つ mermaid.js 12.0.0 の例 19 個（`docs-syntax-wardley-*`）は、
これらのブロックとは別で、数も違います。

link は、名前、矢印、名前を持つ行です。

| 綴り                 | ページ       | 書く            | 書かない             |
| -------------------- | ------------ | --------------- | -------------------- |
| link の矢印          | `wardley.md` | `->` 31 個中 28 | `-->` 0              |
| component の inertia | `wardley.md` | `(inertia)` 2   | 括弧なし `inertia` 0 |

残りの 3 個の矢印は、`+>`、`+<>`、`+'backup'>` で、どれも 1 回です。

## コンマで区切る一覧

Prettier は、コンマの後ろに空白を 1 つ置き、前には置きません。
整形ツールは、空白があっても mermaid.js が同じに読む名前の一覧を、
その形で印字します。
コンマは前の名前に接し、後ろに空白が 1 つ付きます。
対象は、ER 図と requirement 図の `class`、`classDef`、`style` の文、
usecase 図の `class` と `classDef` の文（usecase 図の `style` は id を 1
つ取ります）、
その 3 つの図の `:::` のクラス（`class A,B c,d` は `class A, B c, d`、
`A:::c1,c2` は `A:::c1, c2` と印字されます）、class 図の `classDef` の名前、
state 図の `class` の id、
sequence 図の `Note over` の 2 つの id （`Note over A,B` は `Note over A, B`
と印字されます）、
Venn 図の名前（`union A,B` は `union A, B` と印字されます）です。

[fixture: er/entities/classes-tight]
[fixture: er/styles-and-classes/class-lists]
[fixture: requirement/class-lists/shorthand]
[fixture: class/whitespace-between-tokens/classdef-names-touching]
[fixture: state/whitespace-between-tokens/class-ids-touching]
[fixture: sequence/whitespace-between-tokens/comma-touching]
[fixture: usecase/classes-and-styles/class-lists]
[fixture: venn/name-lists/names-comma]

コンマのあるほかの図の一覧は、もともと空白がありました。
Gantt 図のタスクの項目、user journey の人、C4 の呼び出しの引数、
XY チャートの値、象限チャートと Wardley マップの点の座標、
usecase 図のアクターです。

空白を付けて印字する 17 種類の一覧について、
空白のあるテキストと空白のないテキストを、
手元の 17 版（それまでの実行の 14 版と、10.9.8、11.7.0、11.17.2）と、
その後の 11.8.1 で Chromium に実行しました。
mermaid.js 12.3.0 の Db は、どの一覧でも同じでした。
空白のないテキストを読む版が、
空白のあるテキストを拒否することもありませんでした。
[図種ごとに対象にする版](#対象にする-mermaidjs-の版)では、
その版に図の種類があって描ける所で、SVG か画素が同じでした。
class 図は描くたびにほかのランダムな id になるので、そこでは Db が根拠です。
（state 図の `class` の文は 9.0.0 と 9.1.7 で違って描かれますが、
どちらも対象の版ではありません。）

mermaid.js が空白を拒否するか、別のものとして読む所では、空白を印字しません。
次の所は、一覧を空白なしのままにします。

| 場所                                                    | 空白を付けたとき                                                                                |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| flowchart と agentflow の `class`、`click`、`linkStyle` | 空白なしを読むどの版も拒否する（flowchart は 17 版、agentflow は 2 版）                         |
| flowchart と agentflow の `classDef` の名前             | `classDef a, b fill:red` は、`a` にスタイル `b fill:red` を付け、`b` には付けない。Db が違う    |
| block 図の `class` の id                                | 空白の後の id にはクラスが付かない。`class A, B x` は `B` にクラスを付けない                    |
| block 図と state 図の `class` の文のクラス              | `x, y` はその名前の 1 つのクラスで、`x,y` が `x,y` という 1 つのクラスであるのと同じ。Db が違う |
| state 図の `style` の id                                | `style A, B fill:red` は `A` にスタイル `B fill:red` を付ける。Db が違う                        |
| Gantt 図の `click` の id                                | どの版（17 版）も拒否する                                                                       |

[fixture: flowchart/whitespace-between-tokens/comma-lists-without-space-kept]
[fixture: agentflow/single-space-gaps/comma-lists-without-space-kept]
[fixture: block/styles/class-ids-as-written]
[fixture: block/styles/class-names-without-space-kept]
[fixture: state/whitespace-between-tokens/comma-lists-without-space-kept]
[fixture: gantt/click-statements/ids-touch-commas]

## 同じに描かれる綴り

mermaid.js は、トークンの異なる綴りの一部を同じトークンとして読み、
そこから同じ図を描きます。
キーワードの別の大文字小文字、`"` の代わりに `'` で囲む文字列、
末尾にゼロを付けた数、ER 図の関係の記号の代わりの語、
コロンの後の代わりに 1 行のブロックに書くアクセシビリティの説明、
引用符なしの代わりに引用符で囲むテキスト、必要より長い矢印です。
印字は、そのような綴りを 1 つの形にします。
トークンの間の空白は、
[印字する形の決め方](./printed-form.ja.md)が与える形にします。
綴りは、固定している mermaid.js の文書の例が、
ほかのどの形よりも 2 倍以上多く使う形にします。
そのような形がないとき、または例がその綴りを使わないときは、
書かれたまま残します。
書かれたまま印字する行も、これらの綴りは 1 つの形にします。
`NOTE OVER A:%%{init: {}}%%  ;ACTOR B` は `Note over A:%%{init: {}}%%  ;actor B`
と印字し、空白と `;` とディレクティブはそのままです。
ただし、mermaid.js が次の行と合わせて読む行では、
テキストの引用符を書かれたまま残します。
テキストの後のコメントが、その行の改行を取り除く行です。
テキストとコメントの間に U+2028 か U+2029 があると、
その間に入る引用符がコメントをテキストの一部にするか、
引用符のない名前がその文字を越えて続くからです。

[test: usecase: U+2028, a space, and a comment after a label text]
[test: usecase: U+2028, a directive, and a comment after a label text]
[test: usecase: U+2028, a space, and a comment after a note text that holds a percent mark]
[test: U+2028 and a comment after the target in quotes of a relationship, with a statement after the comment]
[test: U+2028 and a comment after a value in quotes, with a statement after the comment]
[fixture: sequence/keyword-case/kept-line-in-one-form]
[fixture: gantt/keyword-case/kept-line-in-one-form]

例は、[構文のページ][mermaid-syntax-pages]の、
`mermaid-example` と `mermaid` のコードブロック 541 個です。
パーサーはそのうち 524 個を読み、以下の数はその 524 個で数えたものです。

[mermaid-syntax-pages]: https://github.com/mermaid-js/mermaid/tree/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax

比較は固定している mermaid.js だけで行いますが、整形したテキストは、
ほかの版の mermaid.js でも描かれます。
そのため、
印字する形を[対象にする版](#対象にする-mermaidjs-の版)のどれかが拒否するか、
違って描くときも、綴りを書かれたまま残します。
そうした形は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
に 1 つずつ挙げています。
図種ごとに対象にする版は、
[対象にする mermaid.js の版](#対象にする-mermaidjs-の版)に挙げています。

印字が形をそろえる前に、それぞれの種類を mermaid.js 12.3.0 と比べました。
綴りを含む各例を別の綴りでも書き、mermaid.js が両方のテキストを読みました。
別の綴りを mermaid.js が拒否する対（円グラフの数の前の `+`）は数えません。
両方のテキストを Chromium で描きました。
数えたどの対も Db は同じで、SVG のスクリーンショットも画素ごとに同じでした。
同じテキストを 2 回描いてもすでに異なるもの（Agentflow の形、
flowchart の `hourglass`、状態遷移図の choice の線はランダムに描かれ、
gitGraph のコミット id とラベルの幅も同様です）は、数、コミット id、
要素の id を除いた SVG が同じでした。
mermaid.js は Db から描くので、同じ Db が同じ描画の根拠です。
描画は、ほかにテキストを読むものがないことの確認です。

| 種類                             | 対  | 同じ Db | 同じ描画    |
| -------------------------------- | --- | ------- | ----------- |
| 大文字小文字をそろえるキーワード | 445 | 445     | 138（標本） |
| `"` で囲む文字列                 | 79  | 79      | 79          |
| 最短の形の数                     | 37  | 37      | 37          |
| sankey のリンクの値              | 22  | 22      | 22          |
| ヘッダーの向き                   | 11  | 11      | 11          |
| gitGraph の `switch`             | 27  | 27      | 27          |

キーワードの対は標本を描き、
そのテキストを 2 回描いてもすでに異なる対は数えませんでした。
以下の種類は、例と、Db だけを比べる適合性コーパスの入力で比較しました。

| 種類                            | 例  | 同じ Db と描画 | コーパス | 同じ Db |
| ------------------------------- | --- | -------------- | -------- | ------- |
| ER 図の関係                     | 4   | 4              | 66       | 66      |
| block 図の矢印の長さ            | 0   | 0              | 4        | 4       |
| 象限チャートの軸の矢印の長さ    | 0   | 0              | 2        | 2       |
| C4 の `Rel_Up` など             | 1   | 1              | 7        | 7       |
| EBNF 記法の `::=`               | 9   | 9              | 91       | 91      |
| 両端が同じ packet の範囲        | 2   | 2              | 133      | 131     |
| ヘッダーのコロン（除去）        | 6   | 6              | 646      | 643     |
| ヘッダーのコロン（改行）        | 0   | 0              | 22       | 21      |
| リンクのラベル                  | 19  | 19             | 170      | 162     |
| 1 行の説明ブロック              | 3   | 3              | 533      | 483     |
| sankey の欄の引用符             | 6   | 6              | 11       | 11      |
| ER の名前の引用符               | 0   | 0              | 15       | 15      |
| requirement の名前の引用符      | 0   | 0              | 12       | 12      |
| Wardley マップの名前の引用符    | 0   | 0              | 35       | 35      |
| gitGraph のブランチの引用符     | 0   | 0              | 2        | 2       |
| 象限チャートのテキストの引用符  | 0   | 0              | 19       | 13      |
| XY チャートのテキストの引用符   | 0   | 0              | 191      | 191     |
| Venn の名前やラベルの引用符     | 0   | 0              | 176      | 174     |
| use case の名前やラベルの引用符 | 0   | 0              | 93       | 90      |
| architecture のラベルの引用符   | 0   | 0              | 2        | 2       |
| mindmap の形のテキストの引用符  | 0   | 0              | 7        | 7       |
| kanban の形のテキストの引用符   | 0   | 0              | 114      | 114     |
| C4 の引数の引用符               | 0   | 0              | 67       | 65      |
| 見出しの名前の引用符            | 0   | 0              | 11       | 11      |
| agentflow の名前の引用符        | 0   | 0              | 26       | 24      |
| class の名前の引用符            | 0   | 0              | 7        | 7       |

最後の列に数えないコーパスの対は、mermaid.js が別の綴りを拒否する対です。
ただし、リンクのラベルの 2 対は例外で、ラベルに `%%` があり、Db が異なります。
説明ブロックの 37 対も例外で、
mermaid.js は両方の綴りを拒否します（既知の相違 `c4-keyword-anywhere`）。
XY チャートの 4 対も、
両方を拒否します（既知の相違 `title-digit-after-axis-statement`）。
説明ブロックの 9 対は、タイトル、説明、スタイルの空白で Db が異なります。
[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)
と、[同じに描かれるスタイル](#同じに描かれるスタイル)を参照してください。
象限チャートの 6 対は、テキスト内にタブがあります（同じ節を参照してください）。
Venn のラベルの 2 対も、空白やタブの連なりで Db が異なります。
（[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)）。
use case 図の 3 対と agentflow 図の 2 対は、スタイルの空白で Db が異なります。
C4 図の 2 対は、テキスト中の空白やタブの連なりで Db が異なります。
印字は、両端の間に隠れた YAML ブロックがある packet 図の範囲、
`;` や隠れた YAML ブロックの `---` が接する、
cynefin 図と radar 図の見出しのコロン、
`%%` を含むリンクのラベルを書き換えません。
両端が同じに書かれた範囲で、その間に隠れた YAML ブロックがないものは、
隠れた YAML ブロックが後ろに続くときも、位置だけの形で印字します。
固定している mermaid.js の版を上げるときは、例を数え直し、
それぞれの種類を比べ直します。

[fixture: packet/block-forms-and-order/equal-range-yaml-between-ends-kept]
[fixture: packet/block-forms-and-order/equal-range-yaml-after-single]
[fixture: cynefin/header/colon-semicolon-kept]
[fixture: radar/header/colon-yaml-kept]

### 大文字小文字をそろえるキーワード

次の図種の字句解析器は、キーワードをどの大文字小文字でも読みます。
印字は、以下のキーワードを示した大文字小文字にし、
それ以外のキーワードは書かれたままにします。

- Gantt 図: `axisFormat`、`dateFormat`、`excludes`、`friday`、`monday`、
  `section`、`tickInterval`、`title`、`weekday`、`weekend`。
- ユーザージャーニー: `section`、`title`。
- マインドマップ: `::icon(`。
- 象限図: `quadrant-1`、`quadrant-2`、`quadrant-3`、`quadrant-4`、`title`、
  `x-axis`、`y-axis`。
- 要件図: `analysis`、`class`、`contains`、`copies`、`demonstration`、
  `derives`、`designConstraint`、`direction`、`docRef`、`element`、
  `functionalRequirement`、`high`、`id`、`inspection`、`interfaceRequirement`、
  `low`、`LR`、`medium`、`performanceRequirement`、`physicalRequirement`、
  `refines`、`requirement`、`risk`、`satisfies`、`test`、`text`、`traces`、
  `type`、`verifies`、`verifymethod`。
- シーケンス図: `activate`、`actor`、`alt`、`and`、`as`、`autonumber`、`box`、
  `break`、`create`、`critical`、`deactivate`、`destroy`、`else`、`end`、
  `link`、`links`、`loop`、`Note`、`of`、`opt`、`option`、`over`、`par`、
  `participant`、`rect`、`right`。
- 状態遷移図: `<<choice>>`、`<<fork>>`、`<<join>>`、`accDescr`、`accTitle`、
  `as`、`class`、`direction`、`end`、`LR`、`note`、`state`、`TB`。
- タイムライン: `section`、`title`。
- ユースケース図: `extend`、`include`。
- Venn 図: `set`、`text`、`title`、`union`。
- XY チャート: `bar`、`line`、`title`、`x-axis`、`y-axis`。

例は、各キーワードの印字する大文字小文字を、
ほかのどの大文字小文字よりも 2 倍以上多く使います。
`Note` は 7 回、`note` は 1 回書かれ、
ほかのキーワードは別の大文字小文字で書かれません。

[fixture: gantt/keyword-case/keywords-one-form]
[fixture: gantt/weekday-and-weekend/day-case-one-form]
[fixture: journey/keyword-case/keywords-one-form]
[fixture: mindmap/keyword-case/icon-keyword]
[fixture: quadrant/keyword-case/statement-keywords-one-form]
[fixture: quadrant/keyword-case/quadrant-3-4-one-form]
[fixture: requirement/keyword-case/keywords-one-form]
[fixture: requirement/keyword-case/types-one-form]
[fixture: requirement/fields/field-keywords-case-one-form]
[fixture: requirement/fields/keyword-values-case-one-form]
[fixture: requirement/fields/keyword-values-low-test-analysis-case-one-form]
[fixture: requirement/relationship-spacing/relation-case-one-form]
[fixture: requirement/relationship-spacing/relations-case-one-form]
[fixture: requirement/direction/case-one-form]
[fixture: sequence/whitespace-between-tokens/keyword-case-one-form]
[fixture: sequence/keyword-case/statements-one-form]
[fixture: sequence/keyword-case/blocks-one-form]
[fixture: state/whitespace-between-tokens/keyword-case-one-form]
[fixture: state/whitespace-between-tokens/keyword-case-more-one-form]
[fixture: state/keyword-case/pseudo-states-one-form]
[fixture: state/keyword-case/accessibility-alias-direction-one-form]
[fixture: timeline/keyword-case/keywords-one-form]
[fixture: usecase/arrows/arrows-semantic-case-one-form]
[fixture: venn/keyword-case-and-order/keyword-case-one-form]
[fixture: xychart/keyword-case/statement-keywords-one-form]

一覧にないキーワードは書かれたまま残します。
例が使わないもの（Gantt 図の `todayMarker`、
状態遷移図の `HIDE EMPTY DESCRIPTION`）、
ほかの大文字小文字の 2 倍以上使う形がないもの、
別の大文字小文字にすると描画が変わるものも含みます。
ブロック図は `COLUMNS` と `SPACE` を id として読み、
大文字小文字を変えると対象にするどの版も描画が変わるため、書かれたまま保ちます。
状態遷移図は、ノートの `LEFT` を `left` に変えると、
対象にするどの版も既定のレイアウトと、
12.0.0 と 12.3.0 の `dagre` で描画が変わるため、残します。
`RIGHT` は書かれたまま残します。
`OF` は `of` に変えると同じ版とレイアウトで描画が変わるため、残します。
ER 図は、属性のキー `PK` と `FK` の大文字小文字を変えると、
対象にするどの版も既定のレイアウトと、
12.0.0 と 12.3.0 の `dagre` で描画が変わるため、残します。
Gantt 図は、タグ `done` と `crit` の大文字小文字を変えると、
対象にするどの版も描画が変わるため、残します。
タスクの `after` は、対象にするどの版も `AFTER` を拒否するため、残します。
XY チャートは、`Horizontal` に変えると、11.17.2、12.0.0、
12.3.0 で描画が変わるため、`horizontal` を残します。
treeView は `ICON(…)` を名前の一部として読み、`icon` に変えた形を 11.17.2、
12.0.0、12.3.0 が拒否するため、残します。
ER 図の `direction` とその値、`subgraph`、`end` も書かれたまま残します。
対象にする版の一部には方向の行がなく、
`direction tb` を 2 つのエンティティとして読み、一部には subgraph がなく、
`subgraph S` と `end` を、
大文字小文字を名前に保つエンティティとして読むためです。
`direction tb` と `direction TB` は、それらの版では異なって描かれ、
ほかの版では同じに描かれました。
`SUBGRAPH S` か `END` があるテキストと、
`subgraph S` か `end` がある同じテキストは、それらの版では異なって描かれ、
ほかの版では同じに描かれました。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ER 図、要件図、Venn 図の `style` と、ER 図、状態遷移図、要件図、
象限チャートの `classDef` も書かれたまま残します。
mermaid.js は、正確にこの大文字小文字の `style` か `classDef` があり、
その後に `:`、空白以外の文字だけをはさんで `#`、その後に `;` がある行では、
テキストを読む前に、最後の `;` を取り除きます。
キーワードの大文字小文字が異なる行では、その `;` も含めて読むので、
`STYLE A fill:#f00;` を `style A fill:#f00;` に変えると、11.7.0、11.17.2、
12.0.0、12.3.0 の既定のレイアウトと、
12.0.0 と 12.3.0 の `dagre` で描画が変わります。
この規則は、ディレクティブとコメントを取り除いた後の行に当たるので、
複数行にまたがるディレクティブは両側を 1 行につなぎ、キーワードの行だけでは、
別の大文字小文字で行が同じに読まれるかは分かりません。
象限チャートは、2 つの大文字小文字で読みが異なるテキストの一部を拒否し、
ほかは同じに読みますが、これも書かれたまま残します。

[fixture: er/whitespace-between-tokens/keyword-case-kept]
[fixture: er/direction/case-kept] [fixture: er/direction/case-bt-rl-kept]
[fixture: er/subgraphs/end-case-kept]
[fixture: state/whitespace-between-tokens/keyword-case-one-form]
[fixture: block/keyword-case/keywords-kept]
[fixture: treeview/keyword-case/icon-kept]
[fixture: er/attribute-spacing/keys-case-kept]
[fixture: gantt/keyword-case/tags-case-kept]
[fixture: er/styles-and-classes/keyword-case-kept]
[fixture: er/styles-and-classes/keyword-case-semicolon-line-kept]
[fixture: requirement/styles-and-classes/keyword-case-kept]
[fixture: requirement/styles-and-classes/keyword-case-semicolon-line-kept]
[fixture: state/keyword-case/classdef-semicolon-line-kept]
[fixture: venn/keyword-case-and-order/style-semicolon-line-kept]
[fixture: quadrant/styles/class-definition-keyword-case-kept]
[fixture: quadrant/styles/class-definition-semicolons-case-kept]

ER のサブグラフの本文で `CLASS` を `class` にすると、10.9.8 で図が変わります。
これは、この 3 つのキーワードの大文字小文字を保つ、もう 1 つの理由です。

[fixture: er/subgraphs/statement-keywords-case-kept]

### `"` で囲む文字列

cynefin、gitGraph、packet、pie、radar、railroad（IR、EBNF、PEG の記法）、
treeView、treemap、usecase、wardley の図は、
文字列を `"` だけでなく `'` でも囲め、mermaid.js は両方を同じに読みます。
例は、これらの図種の文字列 409 個のうち 408 個を `"` で囲みます。
残りの 1 個は Wardley の flow のラベルで、`'` で囲んだものだけを読みます。
印字は `"` を使います。
Prettier の `singleQuote` オプションは読みません。
`'` で囲む文字列を読むのはこの 10 図種だけで、
ほかは拒否するか引用符をテキストの一部として読みます。
例はそれを使いません。

[fixture: cynefin/strings/strings-quotes]
[fixture: gitgraph/quotes/quotes-one-form]
[fixture: packet/quotes/quotes-one-form]
[fixture: pie/labels/label-quote-one-form]
[fixture: radar/quotes/quotes-and-empty]
[fixture: railroad/quotes/ir-empty-and-text]
[fixture: railroad/quotes/ebnf-empty-and-text]
[fixture: railroad/quotes/peg-empty-and-text]
[fixture: treeview/names/name-empty]
[fixture: usecase/labels/label-quote-rewrite-one-form]
[fixture: wardley/names-and-quotes/name-quotes-empty]

テキストに `'`、`"`、バックスラッシュ、改行、U+2028、U+2029、バッククォート、
`&`、`#`、`<` を含む文字列は、書かれたまま残します。
`"` の間でエスケープが必要になるか、
mermaid.js が別の読み方をする文字（`#35;` などのエンティティ、HTML、
Markdown 文字列）を含むからです。
Wardley の flow のラベル（`+'moving'>`）は `'` の間に残します。
数える版のすべてが、
[規則 3](./printed-form.ja.md#3-綴り)なら印字する `+"moving">` を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: cynefin/strings/single-quote-sensitive-kept]
[fixture: gitgraph/quotes/single-quote-sensitive-kept]
[fixture: packet/quotes/single-quote-sensitive-kept]
[fixture: pie/labels/single-quote-sensitive-kept]
[fixture: radar/quotes/single-quote-sensitive-kept]
[fixture: railroad/quotes/ir-single-quote-sensitive-kept]
[fixture: railroad/quotes/ebnf-single-quote-sensitive-kept]
[fixture: railroad/quotes/peg-single-quote-sensitive-kept]
[fixture: treeview/names/single-quote-sensitive-kept]
[fixture: treemap/names/single-quote-sensitive-kept]
[fixture: usecase/labels/single-quote-sensitive-kept]
[fixture: wardley/names-and-quotes/single-quote-sensitive-kept]
[fixture: wardley/flows/flow-forward]

### 最短の形の数

印字は、数の `+`、小数部の末尾のゼロ、末尾の `.` をなくし、
先頭の `.` の前に `0` を置きます。
`+3` は `3`、`1.50` は `1.5`、`2.0` は `2`、`3.` は `3`、`.5` は `0.5` です。
対象は、mermaid.js が数として読む数のうち、次の場所だけです。
円グラフの区分の値、
XY チャートの `bar` と `line`
の値と範囲（`a --> b`）の両端（分類は含みません）、treemap の葉の値のうち、
数字、数字と小数部、小数部だけの形（符号、末尾の `.`、`,`、
`_` がある葉は書かれたままです）、radar チャートの `max`、`min`、
`ticks` と曲線の値、sankey 図のリンクの値（引用符で囲まれた値や、
後ろにテキストがある値は含みません）、
Venn の集合の `:` の後の大きさ（`text` や style の数は含みません）です。
例にあるこれらの場所の数 300 個のうち 297 個はこの形で、
3 個（すべて XY チャートの `49.0`、`103.0`、`177.0`）は、
小数部の末尾にゼロがあります。

[fixture: pie/numbers/shortest-form]
[fixture: xychart/numbers/range-numbers-one-form]
[fixture: xychart/numbers/values-one-form]
[fixture: treemap/numbers/shortest-form] [fixture: treemap/numbers/leading-dot]
[fixture: radar/numbers/shortest-form]
[fixture: radar/numbers/raw-option-numbers]
[fixture: venn/sizes-and-numbers/absent-zero-signs]
[fixture: venn/sizes-and-numbers/size-spaces]
[fixture: sankey/values/shortest-form]
[fixture: sankey/values/shortest-form-with-trivia]

これらの数は、数をテキストとして書く設定（円グラフの `showData`、
XY チャートの `showDataLabel`、treemap の値のラベル、radar チャートの目盛り、
接頭辞と接尾辞を含む sankey 図の値のラベル）でも描き、描画は同じでした。
sankey のリンクの値は、図を読むときに `parseFloat` で数にされます。
（[文法のアクション](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sankey/parser/sankey.jison#L55)）。
値を示すラベルは、書かれたテキストではなく、その数から作られます。
（[レンダラー](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sankey/sankeyRenderer.ts#L178)）。
mermaid.js がテキストとして読む数（Venn 図の `text A 1.50`、style の値、
XY チャートの x 軸の分類 `007` や `1.50`）、
整数部の先頭にゼロがある数（`007`）、15 桁より多い数、指数のある数（`1e3`）、
`-0`、単純な十進表記でない値（sankey のリンクの値の `abc`、`1_0`、`0x1`）、
この節にない図種の数は、書かれたまま残します。
Wardley マップの座標は、小数 168 個のうち 81 個で小数部の末尾にゼロがあります。

[fixture: venn/sizes-and-numbers/text-number-forms]
[fixture: venn/sizes-and-numbers/text-and-style-numbers-kept]
[fixture: xychart/numbers/forms-kept]
[fixture: xychart/numbers/category-trailing-zero-kept]
[fixture: pie/numbers/forms-kept] [fixture: radar/numbers/forms-kept]
[fixture: treemap/numbers/forms-kept]
[fixture: treemap/numbers/trailing-dot-kept] [fixture: sankey/values/forms-kept]
[fixture: wardley/numbers/forms-kept]

### ヘッダーの向き

agentflow と swimlane のヘッダーの向き `TD` は `TB` と印字します。
例は `TB` を agentflow で 10 回、swimlane で 1 回使い、`TD` は使いません。
swimlane の数は、1 つの例で数えたものです。
ヘッダーに続くディレクティブの後にある方向も、`TB` と印字します。
`agentflow-beta%%{x}%% TD` は `agentflow-beta %%{x}%%TB` になります。
どの図でも `direction` の文は書かれたまま残します。

[fixture: agentflow/header/header-direction-spelling]
[fixture: agentflow/header/header-direction-spelling-after-directive]
[fixture: flowchart/direction/swimlane-header-td-one-form-after-directive]
[fixture: flowchart/direction/swimlane-header-td-one-form]
[fixture: flowchart/direction/statement-td-kept-with-other-header]
[fixture: flowchart/direction/statement-values-kept]

flowchart のヘッダーの `TB` は、例が `TD` を 58 回、もう一方を 4 回使うので、
`TD` と印字します。
外とつながらない subgraph があって、
対象にする版の一部が `TB` と `TD` を違って描くときは、`TB` のまま残します。
詳しくは [方向](./flowchart.ja.md#方向)を参照してください。

[fixture: flowchart/direction/header-tb-without-subgraph]
[fixture: flowchart/direction/header-tb-unlinked-subgraph-kept]
[fixture: flowchart/link-label-form/flowchart-header-both-forms-kept]

### ER 図の関係

関係のカーディナリティと線は、語の大文字小文字にかかわらず、
mermaid.js が同じに読む記号で印字し、各カーディナリティは、
その側の記号にします。
`only one`、`one`、`1` は `||`、`zero or one` と `one or zero` は、左では `|o`、
右では `o|`、`zero or more`、`zero or many`、`many`、`many(0)`、`0+` は、
左では `}o`、右では `o{`、`one or more`、`one or many`、`many(1)`、`1+` は、
左では `}|`、右では `|{` です。
逆の側に書かれた記号は、その側の記号として印字します。
左の `o|` は `|o`、左の `o{` は `}o` で、
[規則 3](./printed-form.ja.md#3-綴り)がこれらの記号について与える例外です。
線の `to` は `--`、`optionally to`、`.-`、`-.` は `..` です。
カーディナリティ `u` には記号がなく、書かれたまま残し、
単位の間にディレクティブがある関係も残します。
例は記号を 84 回、語とほかの形を 6 回（`only one` が 1 回、
`zero or more` が 2 回、`many(0)`、`0+`、`1` がそれぞれ 1 回）書きます。
線は `--` が 39 回、`to` が 2 回、`..` が 3 回、`optionally to` が 1 回です。
10.9.8、11.7.0、11.17.2、12.0.0、
12.3.0（後の 2 つは配置 `dagre` でも）で Chromium に描くと、
`A o|--|o B : x` と `A o{--}o B : y` は、
印字する `A |o--o| B : x` と `A }o--o{ B : y` と同じ SVG になりました。
印字する形は、
両端を反対の側の記号にした `A o|--o| B : x` と `A o{--o{ B : y` とも、
`A }|--|{ B : x` は `A |{--|{ B : x` とも、同じ SVG になりました。

[fixture: er/relationship-spacing/words-to-symbols]
[fixture: er/relationship-spacing/cardinality-words-case-one-form]
[fixture: er/relationship-spacing/entity-only-before-cardinality]
[fixture: er/relationship-spacing/directive-between-word-units-kept]
[fixture: er/relationship-spacing/symbols-on-the-other-side]

### 矢印の長さ

block 図の矢印の線は最短の形で印字します。
象限チャートの軸の2つのテキストの間の矢印も同じです。
[辺](./block.ja.md#辺)と[軸](./quadrant.ja.md#軸)を参照してください。
`--->` は `-->`、`-----` は `---`、`<--->` は `<-->`、`-..->` は `-.->`、
`====>` は `==>` です。
どちらの図も、線の長さは Db に入らず、例は最短の形だけを書きます。
block のページは `-->` を 9 回、`--` を 1 回、
象限のページは `-->` を 6 回書きます。
Chromium で、図種ごとに対象にする版で描くと、
終わりの矢印か終わりの印のない実線（`-->` と `--->`、`---` と `----`）、
双方向の矢印（`<-->` と `<--->`）、点線（`-.->` と `-..->`、`-.-` と `-..-`。
終わりに `x` か `o` がある場合も）は、短い線も長い線も同じ SVG でした。
`==>` と `====>` も、block 図で対象にする版のうち、太線を読む版が同じに描き、
読まない版は両方を拒否しました。
象限チャートの軸の `--->` と `-->` も、
矢印の後にテキストがない場合を含めて同じで、
その Db は両方で同じテキストを持ちます。
`<` で始まる線は、何で終わっても、
どの長さでも同じ SVG でした（`<---x` と `<--x`、`<====` と `<===`）。
整形が変えるコーパスの block の入力 4 つと象限の入力 2 つは、同じ Db で読まれ、
読むすべての版で同じに描かれました。
次のものは、対象にする版のどれかが違う図にするので書かれたままにします。
`<` のない、`x` か `o` で終わる矢印は、一部の版が `---x` と `--x`、
`---o` と `--o` を違う図に描き、一部の版が `===x` と `==x` を違う図に描きます。
`>` で終わらない太線は、一部の版が、
`===` と `====` を長さで違う 2 つの id として読みます。
各行の版は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の表にあります。
`~` の線も、長さを変えると対象にするどの版でも描画が変わるため、
書かれたままにします。
flowchart のリンクの長さは、これらと違い、
より多くのランクにまたがるリンクを求めるものです。
[ほかに書かれたまま残すもの](#ほかに書かれたまま残すもの)を参照してください。

[fixture: block/edges/arrow-length-shortest]
[fixture: block/edges/arrow-length-start-marker-shortest]
[fixture: block/edges/arrow-length-kept-where-drawn-differently]
[fixture: quadrant/axes/arrow-length-shortest]

### キーワードや記号の別の綴り

gitGraph は `switch` を `checkout` として読みます。
例は `checkout` を 160 回書き、`switch` は書かないので、
`switch` は `checkout` と印字します。
C4 は `Rel_Up`、`Rel_Down`、`Rel_Left`、`Rel_Right` を、`Rel_U`、`Rel_D`、
`Rel_L`、`Rel_R` として読みます。
例は `Rel_U` と `Rel_R` をそれぞれ 1 回書き、長い形は書かないので、
長い形は短い形で印字し、`Rel_Back` と `BiRel` は残します。
railroad 図の EBNF 記法は `::=` を `=` として読みます。
例は `=` を 35 回書き、`::=` は書かないので、`::=` は `=` と印字します。
packet 図の範囲の始まりと終わりが同じ位置のときは、その位置だけになります。
例は位置だけを 7 回書き、両端が同じ範囲は書かないので、
両端の間に空白と `-` 以外がない限り、`4-4` は `4` と印字します。

[fixture: gitgraph/checkout-aliases/alias-one-form]
[fixture: c4/argument-forms/relationship-direction-long-forms]
[fixture: railroad/assignment/ebnf-assignment-equals]
[fixture: packet/block-forms-and-order/equal-range-single]

### ヘッダーの後のコロン

cynefin 図と radar 図は、`cynefin-beta:` と `radar-beta:` を、
コロンのないヘッダーとして読みます。
例は、どちらの図もコロンのないヘッダーを 3 回書き、コロンつきは書かないので、
コロンを除き、その行で後に続くものは、コロンのないヘッダーの後と同じく、
次の行に移します。
`;` や隠れた YAML ブロックの `---` が接するコロンは残します。
閉じていないディレクティブが接するコロンも、
後ろの行に文かコメントがあるときは残します。
閉じたディレクティブがキーワードとコロンの間にあるときも残し、
`cynefin-beta%%{x}%%:` と `radar-beta%%{x}%%:` は変えません。
閉じていないディレクティブの後が空行だけのとき、またはテキストが終わるときは、
コロンを除き、`radar-beta:%%{x y` は `radar-beta%%{x y` と印字します。
コロンを除くと、閉じていないディレクティブの次の行の文は、
対象にする版に拒否されます（`radar-beta:%%{x y` と行 `axis North`、
`cynefin-beta:%%{x y` と行 `complex "A"`）。
コロンのない `radar-beta` の直後には、`%%`、仕様の空白、
テキストの終わりのいずれかが必要です。
接する隠れた YAML ブロックの前のコロンを除くと、`---` がそのヘッダーに接し、
対象にする版が拒否するので、コロンを残します。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
radar のヘッダーで、そのディレクティブの前、コロンの前、
またはその両方に空白かタブがあるときは、それらを除いて印字します。
`radar-beta %%{x}%%:`、`radar-beta%%{x}%% :`、
`radar-beta %%{x}%% :` は `radar-beta%%{x}%%:` と印字し、
空白をタブにした形も同じです。
`radar-beta %%{x}%% %%{y}%% :` は `radar-beta%%{x}%%%%{y}%%:` と印字します。
2 つのディレクティブの間の空白かタブも同じです（`radar-beta%%{x}%% %%{y}%%:` は
`radar-beta%%{x}%%%%{y}%%:` と印字します）。
コロンのない radar のヘッダーは、空白を残します。
`radar-beta %%{x}%%` と `radar-beta%%{x}%% %%{y}%%` は変えません。
radar のヘッダーは、
ディレクティブがないときコロンの前に空白かタブがあってもよく、
それはコロンと一緒に除きます（`radar-beta :` は `radar-beta` と印字します）。
cynefin のヘッダーは、ディレクティブの前、コロンの前、
またはその両方に空白があると、11.16.1、11.17.2、12.0.0、
12.3.0 のどれにも拒否されます（`cynefin-beta %%{x}%%:`、
`cynefin-beta%%{x}%% :`、`cynefin-beta :`）。
コロンのない `cynefin-beta %%{x}%%` は変えません。

[fixture: cynefin/header/colon-removed]
[fixture: cynefin/header/colon-semicolon-kept]
[fixture: radar/header/colon-removed] [fixture: radar/header/colon-yaml-kept]
[fixture: cynefin/header/colon-unclosed-directive-kept]
[fixture: radar/header/colon-unclosed-directive-kept]
[fixture: radar/header/colon-unclosed-directive-end-removed]
[fixture: cynefin/header/colon-unclosed-directive-end-removed]
[fixture: radar/header/colon-unclosed-directive-blank-lines-removed]
[fixture: cynefin/header/colon-unclosed-directive-blank-lines-removed]
[fixture: radar/header/colon-unclosed-directive-comment-kept]
[fixture: cynefin/header/colon-unclosed-directive-comment-kept]
[fixture: radar/header/colon-spaces-before-removed]
[fixture: radar/header/colon-after-directive-kept]
[fixture: cynefin/header/colon-after-directive-kept]
[fixture: radar/header/colon-after-spaced-directive-kept]
[fixture: radar/header/colon-spaced-before-directive-dropped]
[fixture: radar/header/colon-spaced-before-colon-dropped]
[fixture: radar/header/colon-tabs-around-directive-dropped]
[fixture: radar/header/colon-two-spaced-directives-dropped]
[fixture: radar/header/directive-no-colon-space-kept]
[fixture: radar/header/colon-between-directives-dropped]
[fixture: radar/header/directives-no-colon-space-between-kept]
[fixture: cynefin/header/directive-no-colon-space-kept]
[test: a space before a directive between the header and the colon of a cynefin diagram]
[test: a space before the colon after a directive of a cynefin diagram]
[test: a space before the colon of a cynefin diagram]

treemap の見出しにはコロンを付けません。
11.8.1、11.17.2、12.0.0、12.3.0 のどれも、
`treemap:` と `treemap-beta:` を拒否し、コロンのない見出しは読んで描きます。
例は、見出しをコロンなしで 8 回、コロン付きで 0 回書くので、
[規則 3](./printed-form.ja.md#3-綴り)がコロンのない見出しを与えます。

[corpus fixture: treemap/header-colon]
[corpus fixture: treemap/header-colon-beta]

向きのない gitGraph は、`gitGraph:` と `gitGraph` を、
対象にするすべての版が同じに読み、コミットもブランチも図も同じです。
例は、コロンのないヘッダーを 30 回、コロンつきを 2 回書くので、
コロンを除きます。
数えたのは、
固定した版の `packages/mermaid/src/docs/syntax/gitgraph.md` の `mermaid-example`
ブロックで、ブロックのフロントマターの後です。
このファイルで `gitGraph:` で始まるほかの行は、フロントマターの設定のキーです。
`gitGraph:` は `gitGraph` と印字し、その行で後に続くものは次の行に移します。
向きの後のコロンは残します。
対象にするすべての版が、
コロンのない `gitGraph LR` と `gitGraph TB` を拒否するためです。
そのうち 1 つの版は、コロンの有無にかかわらず `BT` を読みません。
ディレクティブがキーワードとコロンの間にある場合も残します。
例にはそのようなヘッダーがなく、対象にする版のうち、
次の行に文が続く `gitGraph %%{x}%%` を拒否しますが、
コロンがあれば受理するものがあるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の gitGraph の行を参照してください。
`gitGraph %%{}%%:` はそのようなヘッダーではありません。
中身のないディレクティブはコメントで、コロンもその中に入ります。

[fixture: gitgraph/header/header-hidden-before-colon]

隠れた YAML ブロックが間にある場合は、コロンを残しません。
`gitGraph ---`、ブロック、`--- :` と文が続く形を、gitGraph で対象にする版で、
コロンのある形とない形に描き、ブロックを読まない版はどちらも拒否したので、
コロンを除きます。

[fixture: gitgraph/header/header-yaml-before-colon]

ブロックの後の、単独の行にあるコロンは、空行が残らないよう、
その前の改行と一緒に除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は本文の始めに空行を残しません。
Prettier は JavaScript の `if (a) {\n\nx();\n}` を、
`if (a) {\n  x();\n}\n` と印字します。

[fixture: gitgraph/header/header-yaml-colon-on-its-own-line]
[corpus fixture: gitgraph/header-hidden-before-colon]

コロンの後にディレクティブ、コメント、隠れた形があっても、コロンは残しません。
`gitGraph:%%{}%% commit%%{}%%`、`gitGraph: %% note`、
文が続く `gitGraph: %%{}%%` は、gitGraph で対象にする版で、
コロンの有無によらず同じに描かれました。

[fixture: gitgraph/header/header-colon]
[fixture: gitgraph/header/header-directive-before-colon-kept]
[fixture: gitgraph/header/header-colon-comment]
[fixture: gitgraph/header/header-colon-hidden-statement]
[fixture: gitgraph/header/header-colon-directive-line]
[fixture: gitgraph/header/header-colon-tab-blank-lines]
[fixture: gitgraph/header/header-lr] [fixture: gitgraph/header/header-tb]
[fixture: gitgraph/header/header-bt]

コロンの後のディレクティブに `---` が続くときは、コロンを残します。
11.7.0、11.17.2、12.0.0、12.3.0 は、`gitGraph:%%{init: {}}%%---`、`x: y` の行、
`---` の行、`commit` を描き、コロンのない同じテキストを拒否します。
10.9.8 はどちらも拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: gitgraph/header/colon-directive-before-hidden-yaml-kept]

### リンクのラベル

ラベルは、2 つの矢印の間（`-- text -->`）か、
矢印の後の `|` の間（`-->|text|`）に書け、mermaid.js は両方を同じに読みます。
[規則 3](./printed-form.ja.md#3-綴り)が形を与えます。
その図種の例が、もう一方の 2 倍以上多く使う形です。
agentflow 図は最初の形のリンクが 2 つ、もう一方はないので、
最初の形を読む矢印 `-->` と `--x` のラベルを、矢印の間に印字します。
swimlane 図は最初の形がなく、もう一方が 12 個なので、
flowchart の 8 種類の矢印のラベルを、`|` の間に印字します。
flowchart のラベルは書かれたまま残します。
これは
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
ラベルは、文字、数字、空白、`_`、`,`、`?`、
`!` の通常のテキストでなければなりません。
`|` や `%%` があるラベル、文字列、Markdown のラベル、空白だけのラベル、
空のラベルは、書かれたまま残します。
ディレクティブを含む swimlane のラベルでは、ラベルは矢印の間に残し、
ディレクティブは後ろの矢印に接します。
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりです。
`A -- text %%{x}%% --> B` は `A -- text %%{x}%%--> B` と印字します。

[fixture: agentflow/edge-labels/pipes-to-arrows]
[fixture: agentflow/edge-labels/blank-pipe-label-kept]
[fixture: flowchart/link-label-form/swimlane-arrows-to-pipes]
[fixture: flowchart/link-label-form/flowchart-header-both-forms-kept]
[fixture: flowchart/link-label-form/kept]
[fixture: flowchart/link-label-form/swimlane-label-directive-touches-arrow]

### 1 行の説明ブロック

mermaid.js は、`accDescr {text}` と `accDescr: text` を、
両端の空白を除いた同じアクセシビリティの説明として読み、同じ図を描きます。
（[flowchart の文法](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/parser/flow.jison#L33-L37)
には両方の形の規則があり、
どちらも
[両端の空白を除きます](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/parser/flow.jison#L390-L391)）。
例は、コロンの後の説明を 3 回（swimlane 図 1 つと状態遷移図 2 つ）、
複数行のブロックを 2 回（ユースケース図 2 つ）書き、1 行のブロックは書きません。
本文のあるブロックを受理するすべての図種は、コロンの形も受理し、
文はどの図種でも同じなので、文字列や数と同じく、例を合わせて数えます。
これには 3 つの図種を含めません。
ブロック図は空のブロックだけを受理し、ishikawa 図は両方の形をノードとして読み、
説明に本文を与えず、イベントモデリング図はトークンを書かれたまま格納するため、
説明が一方では ` accDescr {a}`、他方では ` accDescr: a` になります。
本文が 1 行のブロックは、
例がほかのどの形の 2 倍以上使う綴りを取る
[規則 3](./printed-form.ja.md#3-綴り)により、
コロンの形で独立した行に印字します。
`accDescr {a}`、`accDescr { a }`、`accDescr{ a }` は、`accDescr: a` になります。
[ER 図](./er.ja.md#1-行に-1-文) と [sequence 図](./sequence.ja.md#1-行に-1-文)
は、各文を独立した行に印字します。
コロンの形に変えた `accDescr:` の説明も文なので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
独立した行を与えます。
キーワードと `{` の間は、改行を含めてどの空白でもよく、
本文と波かっこの間も同じです。
`accDescr {`、`a`、`}` を 3 行に書いたものも、`accDescr: a` になります。
`}` の後の `;` は、文を区切るほかの `;` と同じく除きます。
文を区切る `;` を[flowchart](./flowchart.ja.md#セミコロン)が除く形を、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がここにも与えます。
方向のある timeline で、ヘッダーの行から始まるブロックは、
その行の後ろの文とともに、ブロックのまま残します。
方向を読まない版が、その行をテキストとして描くからです。
詳しくは [ヘッダーと方向](./timeline.ja.md#ヘッダーと方向)を参照してください。
本文は `{`、`:`、`#`、ディレクティブと、
改行でない任意の空白文字（ノーブレークスペース、U+3000、垂直タブ、改ページ、
U+FEFF、U+2028、U+2029）を含んでよく、本文の空白とタブの連なりは、
[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)
の規則で印字します。
ディレクティブはその位置に残し、ブロックは、
同じ本文をコロンの形で書いた場合と同じに印字します。
本文の中のディレクティブの隣の空白は説明の一部なので、
両側で本文に接するディレクティブは、接したまま残します。
pie 図では、`accDescr {a%%{init: {}}%%b}` のアクセシブルな説明は `ab` で、
ディレクティブの両側に空白を置いた同じブロックでは `a b` です。
10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 のどれでも、そうなります。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
本文の後の、波かっこの内側か `}` の後にあるディレクティブと、
同じ行で文の前にあるディレクティブは、原文で直前に空白がある場合は、
その前に空白を 1 つ置きます。
`{` の前か `{` と本文の間のディレクティブには、
その図種のコロンの形がディレクティブの隣に印字する空白を置きます。
この空白は図種によって異なります。
`accDescr { %%{init: {}}%% a }` は、agentflow、C4、class、ER、flowchart、Gantt、
ユーザージャーニー、quadrant、requirement、sequence、state、swimlane、timeline、
XY チャートの図（14 図種）では、`accDescr: %%{init: {}}%%a` と印字し、
architecture、cynefin、gitGraph、info、packet、pie、radar、railroad、treemap、
treeView、ユースケース、wardley の図（残りの 12 図種）では、
`accDescr: %%{init: {}}%% a` と印字します。
`accDescr %%{init: {}}%% {c}` は、flowchart、agentflow、swimlane の図では、
`accDescr %%{init: {}}%%: c`、
ほかの 23 図種では `accDescr%%{init: {}}%%: c` と印字します。
どれも、同じ本文をコロンの形で書いた場合の出力です。
2 つ目のグループの形、flowchart、agentflow、
swimlane の図のキーワードとコロンの間の形、本文の後のディレクティブの空白は、
ディレクティブをブロックコメントとして読む
[規則 1](./printed-form.ja.md#1-記号の横の空白)の空白です。
本文の後では、Prettier が行の中で何かの後にあるコメントを印字するのと同じく、
ディレクティブの前に空白を 1 つ置きます。
`x = { a: 1/* c */ }` は `x = { a: 1 /* c */ };` に印字されます。
2 つ目のグループのコロンと本文の間では、
Prettier が 2 つのものの間にあるコメントを印字するのと同じく、
ディレクティブの両側に空白を 1 つずつ置きます。
`x = { a:/* c */ 1 }` は `x = { a: /* c */ 1 };` に印字されます。
キーワードとコロンの間では、キーのコロンは前に空白を取らないので、
ディレクティブの前に空白を 1 つ置き、後ろには置きません。
`x = { a/* c */: 1 }` は `x = { a /* c */: 1 };` に印字されます。
ほかの 23 図種は、
この形をキーワードに接して `accDescr%%{init: {}}%%: c` と印字します。

[fixture: class/multi-line-values/block-text-on-one-line-padded]
[fixture: class/multi-line-values/block-with-directive-before-the-text]
[fixture: class/multi-line-values/colon-with-directive-before-the-text]
[fixture: pie/accessibility-lines/block-with-directive-before-the-text]
[fixture: pie/accessibility-lines/colon-with-directive-before-the-text]
[fixture: flowchart/accessibility-lines/block-with-directive-before-the-text]
[fixture: agentflow/accessibility/block-with-directive-before-the-brace]
[fixture: flowchart/accessibility-lines/swimlane-block-with-directive-before-the-brace]
[fixture: flowchart/accessibility-lines/colon-with-directive-before-the-text]
[fixture: flowchart/accessibility-lines/block-tight-text]
[fixture: flowchart/accessibility-lines/block-spaced-text]
[fixture: flowchart/accessibility-lines/block-left-padding-only]
[fixture: flowchart/accessibility-lines/block-right-padding-only]
[fixture: flowchart/accessibility-lines/block-text-with-semicolons-padded]
[fixture: flowchart/accessibility-lines/block-text-starts-with-brace]
[fixture: flowchart/accessibility-lines/block-text-with-colon-and-hash]
[fixture: flowchart/accessibility-lines/block-runs-collapsed]
[fixture: flowchart/accessibility-lines/block-text-with-line-break-before-the-brace]
[fixture: flowchart/accessibility-lines/block-directive-inside-text]
[fixture: flowchart/accessibility-lines/block-text-beside-directive]
[fixture: pie/description-blocks/block-asymmetric]
[fixture: pie/description-blocks/block-keyword-tab]
[fixture: pie/description-blocks/block-opener-newline]
[fixture: pie/description-blocks/block-text-on-its-own-line]
[fixture: pie/description-blocks/block-with-directive-after-the-text]
[fixture: usecase/direction-and-accessibility/block-text-on-its-own-line]
[fixture: sequence/multi-line-values/accdescr-block-closing-brace-after-text]
[fixture: c4/description-blocks/opener-whitespace-dropped]
[fixture: c4/description-blocks/block-after-directive]
[fixture: treemap/description-blocks/block-after-directive]
[fixture: treeview/description-blocks/block-after-directive]
[test: U+2028 between the keyword and the brace of a flowchart description block]
[test: a no-break space inside the text of a flowchart description block]
[test: U+3000 inside the text of a flowchart description block]
[test: a vertical tab inside the text of a flowchart description block]
[test: a form feed inside the text of a flowchart description block]
[test: U+FEFF inside the text of a flowchart description block]
[test: U+2028 in the text of a flowchart description block]
[test: U+2029 in the text of a flowchart description block]
[test: U+2028 before the text of a flowchart description block]
[test: U+2028 after the text of a flowchart description block]
[fixture: pie/accessibility-lines/block-with-directive-inside-the-text]

改行、`direction` との分離、treeView の箱の文字を調べるときは、
ディレクティブとそれが取り除く空白を除いた後の図のテキストを読みます。
そのため、閉じたディレクティブの中の改行や箱の文字は、
波かっこを残す理由にならず、[規則 3](./printed-form.ja.md#3-綴り)が、
残りの 1 行の説明に、
上で数えた例がほかのどの形の 2 倍以上使うコロンの綴りを与えます。
ブロックが 1 行にあるかを判断するときは、
開き波かっこの前のディレクティブにも同じ規則を適用します。

[fixture: flowchart/accessibility-lines/block-hidden-line-break]
[fixture: flowchart/accessibility-lines/block-hidden-direction-gap]
[fixture: flowchart/accessibility-lines/block-prefix-hidden-line-break]
[fixture: treeview/description-blocks/block-hidden-box-glyph]
[test: accessibility blocks: pie separator-inside-directive-converted]

閉じ波かっこの後の共通コメント領域は、図が文を読む前に取り除かれるため、
[規則 3](./printed-form.ja.md#3-綴り)が、
上で数えた例がほかのどの形の 2 倍以上使う綴りとして与える、
コロンの形への変換を妨げません。
波かっこの後で行の規則が無視する `;` も後続の文としては数えず、
書かれた `;` は説明の後に残します。

[test: accessibility blocks: flowchart removed-comment-after-block-converted]
[test: flowchart description block before a removed comment after U+2029]
[fixture: er/accessibility-statements/block-trailing-ignored-semicolon]

後の箇条書きで述べるとおり、コロンの形の本文を `%%` の前で終える図種では、
`}` の後の `%%` で始まるコメントは本文の後に残します。
architecture、cynefin、info、packet、radar、railroad、Wardley の図では、
原文で `}` と `%%` の間に空白かタブがあれば、
コメントは本文の後に空白 1 つを置いて立ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
Prettier が行の中で何かの後にあるコメントを印字するのと同じく、
これを与えます（`x = 1;   // c` は `x = 1; // c` に印字されます）。
`accDescr {a} %% c` と `accDescr {a}   %% c` は `accDescr: a %% c`
に印字されます。
treemap と treeView の図は、
コメントを本文に接して `accDescr: a%% c` と印字します。
同じ本文をコロンで書くと、`accDescr: a %% c` と空白を残します。
同じ行でブロックの後に続く文は、その行が文を同じ行に保つ行でなければ、
ほかの文と同じく独立した行に移します。
`accDescr { %%{init: {}}%% a } A` は、
`accDescr: %%{init: {}}%%a` と `A` の 2 行になります。
数えるのは、ブロックが終わる行です。
文を同じ行に保つ行で始まり、そうでない行で終わるブロックも、コロンの形で印字し、
`}` の後の文は独立した行に移します。
`A["x;y"] accDescr {`、`d`、`} Z` は、`A["x;y"] accDescr: d` と `Z` に、
1 回で置き換わります。
1 回目はブロックのまま、2 回目にコロンの形になる、ということはありません。
ブロックが終わる行が文を同じ行に保つ行のとき（`} B["x;y"]`）は、
コロンの形の `accDescr: d B["x;y"]` に変えると、
対象にするどの版でもアクセシビリティのテキストが変わるため、ブロックのままです。
文を同じ行に保つ行のブロックは、その行の最後の文で、後ろに空白、コメント、
ディレクティブだけが続く場合に、コロンの形で印字します。
`A --> B; accDescr {a;b}` は `A --> B; accDescr: a;b` になり、
C4 図で空のブロックの後にあるブロック `accDescr {}accDescr {D}` は、
`accDescr {}accDescr: D` になります。
ブロックの後に、コメントかディレクティブが続く、行に残る `;` があるときは、
これに当たりません。
mermaid.js の行の規則はその `;` を無視しません。
コロンの形にすると、アクセシビリティのテキストが、
quadrant 図と agentflow 図では対象にするどの版でも、XY チャートでは 11.17.2、
12.0.0、12.3.0 で変わるためです。
ブロックは残します（quadrant 図の `accDescr {style:#x}; %% #a;`、
XY チャートの `accDescr {D}; %% c`、
agentflow 図の `accDescr {style:#x} ; %% #a;`）。
ブロックの後の文が持つ `;` は、これに当たりません。
その文は、その `;` とともに独立した行に印字し、
ブロックはコロンの形で印字します（sequence 図の
`accDescr {x} A->>B: x #a%%{init: {}}%%; %%{init: {}}%%` と
`accDescr {x} activate A; %% c`、railroad 図の `accDescr {x} r = "a"; %% c`）。
枝の文字で描く treeView 図（箱）では、
キーワードの前とキーワードと `{` の間の描画の文字は、印字せずに描き直すため、
それらの文字があることは、ブロックを残す理由にならず、
[規則 3](./printed-form.ja.md#3-綴り)が、空でない 1 行の説明に、
上で数えた例がほかのどの形の 2 倍以上使うコロンの綴りを与えます。

[fixture: architecture/description-blocks/block-then-comment]
[fixture: cynefin/description-blocks/block-then-comment]
[fixture: info/comments/comments-inline]
[fixture: packet/description-blocks/block-then-comment]
[fixture: radar/description-blocks/block-then-comment]
[fixture: railroad/description-blocks/abnf-percent-comment-after-block]
[fixture: treemap/description-blocks/block-then-comment]
[fixture: treeview/description-blocks/block-then-comment]
[fixture: wardley/accessibility/block-then-comment]
[fixture: flowchart/accessibility-lines/block-last-on-a-line-with-a-semicolon]
[fixture: sequence/multi-line-values/accdescr-block-before-message-with-kept-semicolon-between-directives]
[fixture: sequence/multi-line-values/accdescr-block-before-message-with-kept-semicolon-touching-directives]
[fixture: sequence/multi-line-values/accdescr-block-before-message-with-kept-semicolon-on-the-next-line]
[fixture: sequence/multi-line-values/accdescr-block-before-else-with-kept-semicolon-between-directives]
[fixture: sequence/multi-line-values/accdescr-block-before-and-with-kept-semicolon-between-directives]
[fixture: sequence/multi-line-values/accdescr-block-before-option-with-kept-semicolon-between-directives]
[fixture: sequence/multi-line-values/accdescr-block-before-activate-with-semicolon-and-comment]
[fixture: railroad/accessibility-lines/block-before-rule-with-semicolon-and-comment-ebnf]
[fixture: railroad/accessibility-lines/block-before-rule-with-semicolon-and-comment-peg]
[fixture: railroad/accessibility-lines/block-before-rule-with-semicolon-and-comment-ir]
[fixture: railroad/accessibility-lines/block-before-rule-with-semicolon-and-directive-abnf]
[fixture: quadrant/titles-and-accessibility-statements/block-followed-by-a-kept-semicolon-and-a-comment]
[fixture: agentflow/accessibility/block-followed-by-a-kept-semicolon-and-a-comment]
[fixture: xychart/accessibility-statements/block-followed-by-a-kept-semicolon-and-a-comment]
[fixture: c4/description-blocks/block-starts-on-kept-line-statement-after-brace]
[fixture: c4/description-blocks/block-starts-on-kept-line-semicolon-text-statement-after-brace]
[fixture: c4/description-blocks/block-ends-on-kept-line-statement-after-brace]
[fixture: er/accessibility-statements/block-starts-on-a-kept-line-statement-after-the-brace]
[fixture: er/accessibility-statements/block-starts-on-a-kept-line-block-after-the-brace]
[fixture: er/accessibility-statements/block-starts-on-a-kept-line-text-on-the-brace-line]
[fixture: er/accessibility-statements/block-starts-on-a-direction-line-statement-after-the-brace]
[fixture: er/accessibility-statements/block-followed-by-a-statement-on-a-kept-line-kept]
[fixture: state/multi-line-values/block-starts-on-a-kept-line-statement-after-the-brace]
[fixture: xychart/accessibility-statements/block-starts-on-a-kept-line-statement-after-the-brace]
[fixture: journey/accessibility-statements/block-starts-on-a-kept-line-text-on-the-brace-line]
[fixture: gantt/accessibility-statements/block-starts-on-a-kept-line-text-on-the-brace-line]
[fixture: gantt/accessibility-statements/block-starts-on-a-kept-line-statement-after-the-brace]
[fixture: requirement/accessibility-statements/block-starts-on-a-kept-line-text-on-the-brace-line]
[fixture: requirement/accessibility-statements/block-starts-on-a-kept-line-statement-after-the-brace]
[fixture: quadrant/titles-and-accessibility-statements/block-starts-on-a-kept-line-text-on-the-brace-line]
[fixture: quadrant/titles-and-accessibility-statements/block-starts-on-a-kept-line-statement-after-the-brace]
[fixture: flowchart/accessibility-lines/block-text-with-semicolon]
[fixture: c4/description-blocks/block-after-an-empty-block]
[fixture: treeview/modes/ordinary-block]
[fixture: treeview/modes/box-common-block-zero-column]
[fixture: treeview/description-blocks/box-redraw-remove-opener-prefixes]
[fixture: flowchart/accessibility-lines/block-with-directive-before-the-text-then-statement]
[fixture: usecase/direction-and-accessibility/block-text-on-its-own-line-runs-collapsed]
[fixture: treeview/description-blocks/block-text-on-its-own-line-runs-collapsed]
[fixture: usecase/direction-and-accessibility/block-directive-line-after-the-text]
[test: accessibility blocks: pie brace-after-ls-direction-converted]

コロンの形ではブロックの内容を保てないか、ブロックと同じに読まれない場合は、
ブロックを書かれたまま残します。

- 図のテキストが複数行にまたがる場合です。
  コロンの形は 1 行だからです。

  [fixture: er/accessibility-statements/block-lines-kept]
  [fixture: pie/description-blocks/block-inline-leading-lines]
  [fixture: pie/description-blocks/block-columns]

- `direction` を含む行を図の方向として読む図種（flowchart、swimlane、agentflow、
  class、state、ER、requirement、C4、ユースケースの図）で、
  本文の `direction` にその規則が届かない場合です。
  字句解析器は、行の先頭から `.*direction\s+RL[^\n]*` で行を読み、
  この規則は行終端（LF、CR、U+2028、U+2029）を越えては届きません。
  キーワードの後か `}` の前に行終端があるブロックも、
  語 `direction` がディレクティブで分割されているブロックも、
  説明は `direction RL` です（mermaid.js
  は行を読む前にディレクティブを除きます）。
  コロンの形は、本文をキーワードの行に置きます。
  class 図、state 図、C4 図では、この規則が `accDescr` より前にあるため、
  `accDescr: direction RL` は方向を設定し、説明が空になるか、
  C4 図では拒否されます。
  flowchart、agentflow 図、ER 図、requirement 図では、
  この規則が `accDescr` より後にあるため、
  `accDescr: direction RL` は行頭では説明で、
  行を字下げすると方向の行になります。
  印字は、本文の文を字下げします。
  agentflow の本文の文は、ヘッダーより 1 段深く置きます。
  [規則 1](./printed-form.ja.md#1-記号の横の空白)が、この位置を与えます。
  Prettier がブロックの中の行を印字する形です。

  [fixture: class/multi-line-values/block-direction-on-its-own-line-kept]
  [fixture: class/multi-line-values/block-brace-on-the-next-line-direction-kept]
  [fixture: state/multi-line-values/block-direction-on-its-own-line-kept]
  [fixture: state/multi-line-values/block-on-a-line-with-a-semicolon-brace-on-the-next-line-direction-kept]
  [fixture: c4/description-blocks/acc-block-direction-keep]
  [fixture: c4/description-blocks/block-after-an-empty-block-brace-on-the-next-line-direction-kept]
  [fixture: er/accessibility-statements/block-direction-split-by-a-directive-kept]
  [fixture: requirement/accessibility-statements/first-column-kept]
  [fixture: requirement/accessibility-statements/block-brace-on-the-next-line-direction-kept]
  [test: accessibility blocks: class brace-after-ls-direction-kept]
  [test: accessibility blocks: class text-between-ls-direction-kept]
  [test: accessibility blocks: er text-between-ps-direction-kept]
  [test: accessibility blocks: requirement brace-after-ps-direction-kept]

- `{` の前か `{` と本文の間にディレクティブがあり、
  ブロック内の図のテキストが複数行にまたがるか、
  文を同じ行に保つ行で後ろに別の文が続く場合です。
  [`;` を含む行](#-を含む行)を参照してください。
  C4 でブロックが空のブロックの隣にある行も、そのような行です。
  このようなブロックをコロンの形で印字するのは、ブロックが 1 行にあり、
  その行が文を同じ行に保つ行でない場合だけで、
  flowchart では対象にする版の mermaid.js はどれも
  `accDescr: %%{init: {}}%%a;b A` を、
  説明が `a;b A` で頂点 `A` がないものとして読み、
  `accDescr { %%{init: {}}%% a;b } A` なら説明が `a;b` で頂点 `A`
  があるためです。
  それ以外ではブロックの形で印字し、2 回目の整形でも変わりません。

  [fixture: flowchart/accessibility-lines/block-with-directive-before-the-text-over-lines]
  [fixture: flowchart/accessibility-lines/block-with-directive-before-the-text-on-a-kept-line]

- agentflow、C4、Gantt、ユーザージャーニー、quadrant、requirement、sequence、
  state、timeline、XY チャートの図と、ブロックが最後の文である class の図と、
  対象にする版のうち最も古い版が読む pie と gitGraph の図で、
  同じ行の `}` の後にコメントがある場合です。
  これらの図種は、コロンの形の本文の一部として `%%` を読むため、
  `accDescr: a %% c` の説明は `a %% c` ですが、
  ブロック `accDescr {a} %% c` の説明は `a` です。
  コロンの形の本文を `%%` の前で終える図種（後述）では、
  両方の形の説明が `a` になり、ブロックをコロンの形で印字します。
  ER、flowchart、swimlane、ユースケースの図では、
  `}` の後の `%%` はコメントではなく、`accDescr {a} %% c` は拒否されます。
  ER とユースケースの図は、`%%` そのものを拒否します。
  flowchart と swimlane の図は、`%%` を名前として `%%` という頂点に読み、
  空白の後の 2 つ目の名前 `c` を拒否します。
  `accDescr {a} %%` と `accDescr {a} %%c` は受理され、
  頂点は `%%` と `%%c` です。
  class の図は、後ろにコメントのあるブロックの後に文が続くと、
  空行やコメント行をはさんでも拒否します。
  コメントが、その文に要る改行まで取り込むためです。

  [fixture: agentflow/accessibility/block-then-comment-kept]
  [fixture: c4/statements-one-per-line/description-comment-adjacency]
  [fixture: class/multi-line-values/block-then-comment-kept]
  [fixture: gantt/accessibility-statements/block-then-comment-kept]
  [fixture: journey/accessibility-statements/block-then-comment-kept]
  [fixture: quadrant/comments/comment-after-a-description-block]
  [fixture: requirement/accessibility-statements/block-then-comment-kept]
  [fixture: sequence/multi-line-values/block-then-comment-kept]
  [fixture: state/multi-line-values/block-then-comment-kept]
  [fixture: timeline/comments/block-then-percent-comment-kept]
  [fixture: xychart/comments/comment-after-a-description-block]
  [fixture: pie/description-blocks/block-then-comment]
  [fixture: pie/description-blocks/block-trailing-comment]
  [fixture: gitgraph/title-and-common-values/block-then-comment-kept]
  [fixture: info/comments/comments-inline]
  [fixture: flowchart/statements-one-per-line/percent-token-after-block-and-directive-kept]
  [fixture: flowchart/statements-one-per-line/glued-percent-token-kept]
  [corpus fixture: usecase/comment-after-accdescr]
  [corpus fixture: er/lex-comment-looking-text-after-acc-descr-block]
  [corpus fixture: flowchart/gram-comment-looking-text-after-acc-descr-block]
  [corpus fixture: flowchart/gram-swimlane-comment-looking-text-after-acc-descr-block]
  [corpus fixture: flowchart/lex-percent-pair-vertex-after-acc-descr-block]
  [corpus fixture: flowchart/lex-swimlane-percent-pair-vertex-after-acc-descr-block]

- 同じ行の `}` の後にその図種固有のコメントが続く場合です。
  ABNF 図では `; c`、EBNF 図では `(* c *)` と `/* c */`、PEG 図では `# c`、
  railroad 図では `/* c */` です。
  これらの図種は、コロンの形の本文を `%%` の前でしか終えないため、
  `accDescr: a ; c` の説明は `a ; c` ですが、
  ブロック `accDescr {a} ; c` の説明は `a` で、2 つの形は違って描かれます。
  `%%` で始まるコメントは本文を終えるため、ブロックをコロンの形で印字します。

  [fixture: railroad/description-blocks/abnf-comment-after-block-kept]
  [fixture: railroad/description-blocks/ebnf-iso-comment-after-block-kept]
  [fixture: railroad/description-blocks/ebnf-c-comment-after-block-kept]
  [fixture: railroad/description-blocks/ir-comment-after-block-kept]
  [fixture: railroad/description-blocks/peg-comment-after-block-kept]
  [fixture: railroad/description-blocks/abnf-percent-comment-after-block]
  [fixture: railroad/description-blocks/ebnf-percent-comment-after-block]
  [fixture: railroad/description-blocks/ir-percent-comment-after-block]
  [fixture: railroad/description-blocks/peg-percent-comment-after-block]

- ブロックに本文がない場合です。
  [アクセシビリティの行](./flowchart.ja.md#アクセシビリティの行)のとおり、
  `accDescr {}` と印字します。
  flowchart では、mermaid.js は空の `accDescr {}` の後も、前の説明を保ちますが、
  空の `accDescr:` は説明を空にします。
  空のブロックを空のコロンの形にすると、
  対象にするどの版でもアクセシビリティのテキストが変わるため、
  空のブロックはブロックの形を保ちます。
  ディレクティブだけを持つブロックはブロックのままで、
  整形ツールは `accDescr {%%{init: {}}%% }` を `accDescr { %%{init: {}}%%}`
  と印字します。
  自分の行にあるディレクティブは行を保ちます。

[corpus fixture: flowchart/db-acc-descr-empty-block-keeps]
[corpus fixture: flowchart/db-acc-descr-empty-replaces]

[fixture: flowchart/accessibility-lines/empty-block-tight]
[fixture: flowchart/accessibility-lines/empty-block-spaced]
[fixture: flowchart/accessibility-lines/empty-block-directive-kept]
[fixture: flowchart/accessibility-lines/empty-block-directive-line-kept]

- ブロックが閉じていない場合です。
  flowchart では、閉じていない `accDescr {a` を `accDescr: a` に変えると、
  対象にするどの版でも、12.0.0 と 12.3.0 のレイアウト `dagre` でも、
  アクセシビリティのテキストが変わるため、書かれたまま残します。

[corpus fixture: flowchart/lex-acc-descr-block-unclosed]

[fixture: flowchart/accessibility-lines/block-unclosed]

- 文を同じ行に保つ行のブロックで、
  同じ行の後ろに図が読む文か `;` が続く場合です。
  mermaid.js の行の規則が読む行も含みます（[`;` を含む行](#-を含む行)を参照）。
  コロンの形は行末まで続くため、後ろの文が本文の一部になってしまいます。

  [fixture: flowchart/accessibility-lines/block-before-another-statement-on-a-kept-line]
  [fixture: flowchart/accessibility-lines/block-closing-line-statement-kept]
  [fixture: flowchart/accessibility-lines/block-on-style-line-kept]
  [fixture: c4/statements-one-per-line/description-null-adjacency]

- 本文に `;` があり、コロンの形にすると、本文が書かれたまま残る行に移り、
  mermaid.js の行の規則（[`;` を含む行](#-を含む行)を参照）が、
  ブロックのときとは別の `;` を無視する場合です。
  ブロックの最後の行が、`;` が終わらせる行になる場合も同じです。
  その行は、[`;` が終わらせる行](#-が終わらせる行)を参照してください。
  規則は、ブロックが立つ行にある、ブロックの前の文も読みます。
  `A["style:#x"]; accDescr {`、`d;e`、`} Z` では、ブロックのままなら、
  規則は文字列の後ろの `;` を無視しますが、
  コロンの形では `d;e` の `;` を無視し、最初の `;` が区切りとして残ります。
  mermaid.js は、ER の図ではそれを拒否し、flowchart では別の本文として読みます。
  ブロックはそのまま残します。

  [fixture: er/accessibility-statements/block-text-semicolon-after-style-text-statement-after-brace]
  [fixture: er/accessibility-statements/block-text-semicolon-after-style-text-no-following-statement]
  [fixture: er/accessibility-statements/block-text-semicolon-after-style-text-on-opening-line]
  [fixture: er/accessibility-statements/block-text-semicolon-after-style-text-on-closing-line]
  [fixture: flowchart/accessibility-lines/block-text-semicolon-after-style-text-kept]
  [fixture: state/multi-line-values/block-last-line-ended-by-semicolon-kept]
  [test: flowchart LS semicolon inside block]
  [test: flowchart PS semicolon inside block]

  ブロックの前の文が別の行に印字されるとき、または規則が、
  どちらの形でも同じ `;` を無視するときは、次の場合を除いて、
  上で数えた例がほかのどの形の 2 倍以上使う綴りを取る
  [規則 3](./printed-form.ja.md#3-綴り)により、
  ブロックをコロンの形で印字します。
  flowchart の `A["style:#x"]; accDescr {d;e}` では、
  波かっこが説明の範囲を示し、`A["style:#x"]; accDescr: d;e` では、
  同じ行がすでに `;` で文を区切っているため、
  `d;e` の中の `;` も文の区切りに見えます。
  この形は、AGENTS.md の項目 4 が、
  同じ図を描くほかの形より読みにくい形を与える規則について定めるとおり、
  [規則 3](./printed-form.ja.md#3-綴り)の形を訂正するものです。

  [fixture: flowchart/accessibility-lines/block-text-semicolon-after-plain-text-converted]
  [fixture: flowchart/accessibility-lines/block-semicolon-after-statement-separator-extent-kept]
  [fixture: er/accessibility-statements/block-text-semicolon-after-style-text-on-separate-printed-line-statement-after-brace]
  [fixture: er/accessibility-statements/block-text-semicolon-after-style-text-on-separate-printed-line-no-following-statement]
  [fixture: er/accessibility-statements/block-text-semicolon-after-style-text-on-separate-printed-line-on-closing-line]

- architecture、cynefin、gitGraph、info、packet、pie、radar、railroad、treemap、
  treeView、wardley の図で、本文に `%%`、U+2028、U+2029 がある場合です。
  これらの図種は、
  [共通文法の 1 つの終端記号](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/parser/src/language/common/common.langium#L14)
  で説明を読みます。
  コロンの形の本文は `%%` の前で終わり、行の残りはコメントとして読みますが、
  ブロックの中の `%%` は本文の一部として読みます。
  `accDescr: a %% b` の説明は `a`、`accDescr {a %% b}` の説明は `a %% b` です。
  そのため、これらの図種のすべてで、ブロックを残します。
  info 図を除く図種では、対象にする版の mermaid.js のうちいくつかが、
  コロンの形では違うテキストを描くためです。
  詳しくは
  [対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
  を参照してください。
  info 図では、どちらの形も同じに描かれます。
  これらの図種のブロックは、行区切り文字の前後の空白も除きます。
  円グラフと gitGraph では、
  `accDescr { A<U+2028> B }` の説明は `A<U+2028>B` で、
  `accDescr: A<U+2028> B` の説明は `A<U+2028> B` です。
  ほかの図種は、両方の形で `%%` と行区切り文字を本文の一部として読み、
  本文にそれらがあっても、ブロックをコロンの形で印字します。

  [fixture: pie/description-blocks/block-text-with-percent-kept]
  [fixture: flowchart/accessibility-lines/block-text-with-percent]
  [test: pie/line-terminators-and-unicode/unicode-values]

- state 図で、ブロックに U+2028 か U+2029 がある場合です。
  state 図は、どちらかを含む行を書かれたまま印字します。
  （[行区切り文字を含む state の行](#行区切り文字を含む-state-の行)）。

  [test: accessibility blocks: state text-with-ls-kept]

- イベントモデリング図か、ishikawa 図の場合です。
  イベントモデリング図の説明は、書かれたまま残します。
  [Description blocks](./eventmodeling.ja.md#description-blocks)
  を参照してください。
  ishikawa 図では、`accDescr {a}` を `accDescr: a` に変えると、
  対象にするどの版でも描画が変わるため、書かれたまま残します。

  [corpus fixture: ishikawa/db-accdescr-block-is-nodes]
  [corpus fixture: ishikawa/db-accdescr-is-node]
  [fixture: ishikawa/node-text/values-opaque]

- 枝の文字で描く treeView 図（箱）で、本文に `x─` のような描画の文字があり、
  図がそれを箱として読むか、箱がキーワードと `{` の間の文字を保つ場合です。

  [fixture: treeview/modes/block-interior-active]

mermaid.js 12.3.0 は、コロンの後に説明を書く 3 つの例を、
ブロックでも書いた両方の綴りを受理し、Db と SVG は同じでした。
さらに、22 図種でそれぞれ 2 つの例、
info とユーザージャーニーでそれぞれ 1 つの例、gitGraph でさらに 3 つの例に、
両方の綴りで説明を挿入し、49 対を比べました。
ほかの図種の 44 対は、両方の SVG が同じでした（そのうち 6 対は、
生成された id を除いて比べました）。
gitGraph の 5 対も、数、コミット id、要素の id を除くと同じでした。
`%%` を本文の一部として読む図種のうち 13 図種の例に、
`%%` を含む本文を同じように挿入した 26 対も、すべて SVG が同じでした。
railroad 図は描画せず、Db だけを比べました。

2 つ目のリストの規則は、説明ブロックを持つ図種から、
ブロック図とイベントモデリング図を除いた 25 図種のそれぞれで、
受理される例を 1 つずつ使い、ブロックとコロンの形を挿入して見つけました。
ほとんどの図種では 3 つの例を使いました。
本文にノーブレークスペース、U+3000、垂直タブ、改ページ、U+FEFF、U+2028（単独）、
U+2029（単独）、タブ、空白の連なり、`;` を含む場合と、本文の中、`{` の前、
`{` と本文の間にディレクティブがある場合は、25 図種すべてで Db が同じでした。
本文が独立した行にある場合も、class 図、state 図、C4 図の `direction` と、
`%%` で始まる行を除き、25 図種すべてで同じでした。
11 図種は `%%` で始まる行をコメントとして読むため、
ブロックに本文がなくなります。
`}` の後にコメントを置くと、10 図種で Db が異なり、
本文を `%%` の前で終える 11 図種ではすべて同じで、
4 図種では mermaid.js が拒否しました。
適合性コーパスでは、533 個のテストケースの 544 個のブロックを、
コロンの形で印字します。
483 個では mermaid.js の Db が同じで、41 個は mermaid.js が拒否する入力で、
9 個はタイトル、説明、スタイルの空白が異なります。
この違いは、
[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)
と、[同じに描かれるスタイル](#同じに描かれるスタイル)の節で定めています。
整形ツールのテストケースのうち、整形で変わる 71 対を描画し、
mermaid.js が描画する 68 対では SVG が同じでした。

`}` の後のコメントは、ブロックの形とコロンの形を、
図種の対象にする版のそれぞれで描きました。
pie 図と gitGraph は、対象にする版のうち最も古いものが、
`:` の後の `%% c` を説明の一部として読むので、
`accDescr {a} %% c` と `accDescr: a %% c` で説明が異なり、ほかの版では同じです。
sequence、state、Gantt、ユーザージャーニー、requirement、C4 の各図は、
対象にする版のすべてで異なって描かれました。
説明は、ブロックでは `a`、コロンの形では `a %% c` です。
timeline 図は同じに描かれましたが、印字するときは、
コロンの形のテキストの一部として `%%` を読む上記の図種と同じく、
ここでもブロックを残します。
architecture、packet、radar、railroad、cynefin、wardley、info の各図は、
その入力を受け付ける版のすべてで、どちらの形でも同じに描かれました。
そのため、`}` の後にコメントがあるブロックは、
pie 図と gitGraph ではテキストの両端に空白を足したブロックのまま残し、
`%%` をテキストの一部として読む図種でもブロックのまま残し、
info を含むほかの図種では、空でない 1 行の説明を、
上で数えた例がほかのどの形の 2 倍以上使う綴りを取る
[規則 3](./printed-form.ja.md#3-綴り)により、コロンの綴りにします。

[fixture: pie/description-blocks/block-then-comment]
[fixture: gitgraph/title-and-common-values/block-then-comment-kept]
[fixture: info/comments/comments-inline]

### テキストの引用符

mermaid.js は、一部のテキストを引用符がある形とない形で同じに読みます。
sankey 図のリンクの`source`は、`"a b",c,1` と `a b,c,1` で同じ id です。
[記録のアクション](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sankey/parser/sankey.jison#L53-L55)
が、どちらの形の欄も両端の空白を除き、`""` を `"` として読むためです。
形は、その図種の例が、もう一方の 2 倍以上の頻度で使うものにします。
両方の形で同じに読むテキストはその形で印字し、ほかは書かれたまま残します。
対象の欄と、各欄をそれぞれの形で書く例の数は、以下のとおりです。

| 図種           | 欄                                   | 引用符なし | 引用符あり |
| -------------- | ------------------------------------ | ---------- | ---------- |
| sankey         | リンクの`source`                     | 87         | 0          |
| sankey         | リンクの target                      | 83         | 4          |
| sankey         | リンクの値（値の形に従う）           | 87         | 0          |
| ER             | 実体の名前                           | 39         | 2          |
| ER             | 関係の役割                           | 43         | 2          |
| ER             | 関係の左の名前                       | 45         | 0          |
| ER             | 関係の右の名前                       | 45         | 0          |
| ER             | subgraph の id                       | 11         | 1          |
| requirement    | requirement の名前                   | 15         | 1          |
| requirement    | element の名前                       | 10         | 0          |
| requirement    | requirement の id                    | 16         | 0          |
| requirement    | requirement のテキスト               | 13         | 3          |
| requirement    | element の type                      | 9          | 1          |
| requirement    | element の docRef                    | 2          | 0          |
| requirement    | 関係の左の名前                       | 14         | 0          |
| requirement    | 関係の右の名前                       | 14         | 0          |
| requirement    | クラスと `style` の名前              | 9          | 0          |
| Wardley マップ | component の名前                     | 46         | 7          |
| Wardley マップ | anchor の名前                        | 5          | 0          |
| Wardley マップ | リンクの名前                         | 50         | 12         |
| Wardley マップ | evolve と pipeline の名前            | 5          | 2          |
| Wardley マップ | evolution の stage の名前            | 20         | 0          |
| Wardley マップ | accelerator と deaccelerator の名前  | 0          | 4          |
| Wardley マップ | pipeline の component の名前         | 0          | 4          |
| gitGraph       | ブランチの名前                       | 84         | 0          |
| gitGraph       | checkout または switch のブランチ    | 160        | 0          |
| gitGraph       | merge のブランチ                     | 49         | 0          |
| quadrant       | x 軸のテキスト                       | 6          | 0          |
| quadrant       | y 軸の始まり                         | 3          | 0          |
| quadrant       | y 軸の終わり                         | 2          | 1          |
| quadrant       | 象限のテキスト                       | 12         | 0          |
| quadrant       | 点の名前                             | 12         | 0          |
| XY チャート    | チャートのタイトル                   | 0          | 8          |
| XY チャート    | x 軸のタイトル                       | 0          | 2          |
| XY チャート    | y 軸のタイトル                       | 0          | 8          |
| XY チャート    | line のタイトル                      | 0          | 3          |
| XY チャート    | 分類                                 | 38         | 17         |
| Venn           | 集合の一覧にある集合の名前           | 50         | 0          |
| Venn           | 集合または union のラベル            | 0          | 22         |
| Venn           | 対象のないテキストの id              | 6          | 0          |
| Venn           | 対象のないテキストのラベル           | 0          | 6          |
| Venn           | style の対象                         | 4          | 0          |
| Venn           | style のプロパティの値               | 3          | 0          |
| use case       | actor の名前                         | 21         | 0          |
| use case       | use case の名前                      | 8          | 1          |
| use case       | 関係の`source`                       | 66         | 0          |
| use case       | 関係の target                        | 66         | 0          |
| use case       | system boundary の名前               | 7          | 2          |
| use case       | メタデータ更新の対象                 | 4          | 0          |
| use case       | メタデータのプロパティのキー         | 16         | 0          |
| use case       | actor、境界、更新の type             | 7          | 0          |
| use case       | エッジの animation                   | 2          | 0          |
| use case       | 丸括弧内の actor のラベル            | 1          | 12         |
| use case       | 丸括弧内の use case のラベル         | 1          | 27         |
| use case       | id のある system boundary のタイトル | 0          | 2          |
| use case       | 分割した association のラベル        | 1          | 3          |
| use case       | note のラベル                        | 0          | 1          |
| use case       | actor のアイコン                     | 0          | 2          |
| use case       | 角括弧内の use case のラベル         | 6          | 0          |
| architecture   | group のラベル                       | 6          | 0          |
| architecture   | service のラベル                     | 30         | 0          |
| mindmap        | 形のテキスト                         | 21         | 0          |
| kanban         | 形のテキスト                         | 19         | 0          |
| C4             | 要素または境界の alias               | 73         | 0          |
| C4             | 更新での要素の alias                 | 2          | 0          |
| C4             | 関係の`source`                       | 35         | 0          |
| C4             | 関係の target                        | 35         | 0          |
| C4             | 更新での関係の`source`               | 31         | 0          |
| C4             | 更新での関係の target                | 31         | 0          |
| C4             | ラベル                               | 1          | 107        |
| C4             | technology                           | 0          | 43         |
| C4             | 境界またはノードの type              | 0          | 14         |
| C4             | 要素の description                   | 0          | 46         |
| flowchart      | subgraph の名前                      | 53         | 1          |
| flowchart      | 形のラベル                           | 109        | 8          |
| flowchart      | リンクのラベル                       | 32         | 1          |
| flowchart      | subgraph のタイトル                  | 6          | 0          |
| agentflow      | flow の名前                          | 17         | 0          |
| agentflow      | connector の名前                     | 2          | 0          |
| agentflow      | connector のタイトル                 | 0          | 2          |
| agentflow      | 形のラベル                           | 0          | 47         |
| agentflow      | flow のタイトル                      | 0          | 17         |
| agentflow      | リンクのラベル                       | 2          | 0          |
| class          | class の名前                         | 178        | 4          |
| class          | namespace の名前                     | 11         | 0          |

actor、use case、system boundary の名前は、
それ自体のラベルやタイトルがない場合を数えます。
引用符で囲んだ名前には、それらを付けられないためです。
すべての名前を数えると、actor は 35 / 0、use case は 44 / 1、
system boundary は 9 / 2 です。
flowchart の行には、swimlane 図の例も含めて数えています。
その例では、形のラベル 59 個、リンクのラベル 12 個、subgraph のタイトル 4 個を、
引用符なしで書き、引用符で囲んだものはありません。

テキストが平易なら、引用符なしで印字します。
平易なテキストは、ASCII の英字、数字、`_`、`-`、`.` と、それらの間の空白です。
sankey 図では、欄が取り除く両端の空白も含みます。
sankey 図のリンクの`source`と `target` には、`R&D` や `it's` のように、`&`、
`<`、`>`、`'`、`/`、`\` も使えます。
sankey の字句解析器は、`"` と `,` 以外の ASCII の印字可能文字をすべて、
引用符のない欄に取り込みます。
これらの文字を単独で、またはテキストの中に含む`source`と `target` の Db は、
引用符の有無によらず同じです。
リンクの値はこれらの文字で比較していないので、書かれたまま残します。
ほかの種類の文字はどの処理段階でも同じに読まれるわけではありません。
`%%` はコメントやディレクティブを始め、`#` は実体参照を始め、
`;` は `style` と `classDef` の行の規則に関わり、改行は記録を終えます。
そのため、これらの文字や `,`、`"` を含むテキストは、引用符で囲んだまま残し、
ディレクティブやコメント領域を内部に含む文字列も同じにします。

[fixture: sankey/quotes/plain-text-without-quotes]
[fixture: sankey/quotes/plain-text-with-spaces-without-quotes]
[fixture: sankey/quotes/spaces-at-the-ends-left-out]
[fixture: sankey/quotes/symbols-without-quotes]
[fixture: sankey/quotes/comma-and-doubled-quotes-kept]
[fixture: sankey/quotes/other-characters-keep-the-quotes]
[fixture: sankey/values/forms-kept]
[fixture: sankey/quotes/values-in-quotes-without-quotes]
[fixture: sankey/directives/inside-fields-kept]
[fixture: sankey/multi-line-strings/string-over-lines]

ER 図では、ASCII の英字、数字、`_` からなる語で、英字か `_` で始まり、
各部分の間に 1 つの `-` を置いてもよいもの（`LINE-ITEM`、`a-1`）を、
その語か最初の `-` の前の部分が、以下の語のいずれでもない場合に、
引用符なしで印字します。
大文字小文字は問いません。
`end` の引用符を外すと、11.17.2、12.0.0、12.3.0 版は変更後の形を拒否します。
`erDiagram`、`style`、`classDef`、`class`、`subgraph`、`end`、`one`、`many`、
`only`、`zero`、`optionally`、`or`、`to`、`accTitle`、`accDescr`、`direction`、
`TB`、`BT`、`RL`、`LR`、`PK`、`FK`、`UK`、`u`、`o` です。
`-` はキーワードを終えるので、`end-x` は `end` と `-x` です。
空白、`.`、ASCII 外の文字など、ほかの文字を含む名前や、
`-` が先頭か末尾にある名前、2 つ続く名前（`-a`、`a-`、`a--b`）、
数字で始まる名前（`1a` の引用符を外すと、11.17.2、12.0.0、12.3.0 で図が変わり、
10.9.8 版は変更後の形を拒否します）、
`subgraph S ["T U"]` のような subgraph のタイトルは、
引用符を外した形を 10.9.8 と 11.7.0 が拒否するので、書かれたまま残します。
`direction` で終わる名前と、`TB`、`BT`、`RL`、`LR` で始まる名前も、
大文字小文字を問わず引用符を残します。
`TB` で始まる行の前の `xdirection` の引用符を外すと、11.7.0、11.17.2、12.0.0、
12.3.0 版は変更後の形を拒否するためです。

[fixture: er/entities/plain-names-without-quotes]
[fixture: er/entities/hyphenated-names-without-quotes]
[fixture: er/entities/names-that-need-quotes]
[fixture: er/entities/names-next-to-a-direction-line]
[fixture: er/entities/alias-tight]
[fixture: er/statements-one-per-line/relationships]
[fixture: er/statements-one-per-line/role-then-entity]
[fixture: er/subgraphs/quoted-and-number-ids]
[fixture: er/subgraphs/title-in-quotes-kept]

requirement 図では、名前、クラス、`style`、`classDef`、`class` の文の名前は、
ASCII の英字、数字、`_` からなる 1 語で、
字句解析器が独立した単位として読む語（キーワード、requirement と関係の種類、
risk、検証方法、向きで、大文字小文字は問いません）のいずれでもない場合に、
引用符なしで印字します。
id、テキスト、type、docRef は、同じ文字からなる語を空白で区切った形で、
最初の語がそれらの語のいずれでもない場合に、引用符なしで印字します。
`text: "the test text"` は `text: the test text` と印字し、
`text: "risk high"` は引用符で囲んだまま残します。
`risk high` の引用符を外すと、
対象にするどの版でも変更後の形が拒否されるためです。
`direction` で終わる名前と、`TB`、`BT`、`RL`、`LR` で始まる名前も、
大文字小文字を問わず引用符を残します。
`TB` で始まる行の前の関係の名前 `xdirection` の引用符を外すと、11.7.0、11.17.2、
12.0.0、12.3.0 で図が変わるためです。

[fixture: requirement/names/plain-names-without-quotes]
[fixture: requirement/names/names-that-need-quotes]
[fixture: requirement/names/names-next-to-a-direction-line]
[fixture: requirement/fields/plain-values-without-quotes]
[fixture: requirement/class-lists/string-classes]
[fixture: requirement/styles-and-classes/style-names]

Wardley マップでは、ASCII の英字、数字、`_` からなり、
英字で始まる語を空白 1 つで区切ったテキストを、以下の語で始まらない場合に、
引用符なしで印字します。
字句解析器は、これらを小文字で、語の境界を求めず独立した単位として読みます。
`build`、`buy`、`outsource`、`market`、`size`、`evolution`、`anchor`、
`component`、`label`、`inertia`、`evolve`、`pipeline`、`note`、`annotation`、
`accelerator`、`deaccelerator`、`title`、`accTitle`、`accDescr` です。
そのため、`"buyer"` は引用符で囲んだまま残し、`"title x"` も同じですが、
`"Title x"` の引用符は除きます。
Wardley map で対象にする版、11.14.0、11.17.2、12.0.0、12.3.0 は、
どれも `component title [0.3, 0.6]` を拒否し、
`component "title" [0.3, 0.6]` を描きます。
accelerator と deaccelerator、pipeline の component の名前は、
引用符で囲んで印字します。
`-` のある名前は書かれたまま残します。
この図種が初めて加わった版は、引用符がないと拒否するためです。
残す版は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の表にあります。
矢印のないリンクの 2 つの名前 `"A" "B"` は、
引用符を外すと対象にするどの版でも拒否され、
隠れた YAML ブロックの `---` に接する名前（`component "A"---`）は、
引用符を外すと 11.17.2、12.0.0、12.3.0 で拒否されるので、
これらは引用符を残します。

[fixture: wardley/names-and-quotes/plain-names-without-quotes]
[fixture: wardley/names-and-quotes/names-that-need-quotes]
[fixture: wardley/names-and-quotes/name-touching-a-hidden-yaml-block-kept]
[fixture: wardley/links/link-no-arrow]
[fixture: wardley/pipeline/pipeline-depth]
[fixture: wardley/name-boundaries/quoted-title]

gitGraph では、ASCII の英字、数字、`_` と、その間の `-`、`.`、`/` からなり、
英字か `_` で始まり、英字、数字、`_` で終わるブランチを、
対象にする版のどれかが別のものとして読む名前でない場合に、
引用符なしで印字します。
数字は数の始まりになり得ます。
対象にする版の 1 つは、字句解析器のキーワードを大文字小文字を問わず比較します。
`gitGraph`、`NORMAL`、`REVERSE`、`HIGHLIGHT`、`LR`、`TB` は、
語の一部でない文字で終わるので、`lr-x` は語 `lr` と `-x` です。
`commit`、`branch`、`merge`、`cherry-pick`、`checkout`、`options` は、
名前の全体がそれである場合だけキーワードなので、`commit-x` は名前です。
ほかの版は、キーワードを書かれたとおりに比較し、`switch`、`BT`、
`title` で始まる語（タイトルの行）を、独立した単位として読みます。
そのため、`"develop"`、`"feature/login"`、`"commit-x"`、
`"Title"` の引用符は除き、`"commit"`、`"Merge"`、`"lr-x"`、`"switch"`、`"BT"`、
`"titleA"`、`"1st"`、`"release/1."`、
空白を含む名前は引用符で囲んだまま残します。
キーワードを 3 通りの大文字小文字と混ぜた大文字小文字で、単独の場合と `-x`、
`.x`、`/x`、`1`、`_x` を付けた場合にした 433 個の名前を、
gitGraph で対象にする版で、`branch` の中で引用符の有無を変えて描きました。
そのうち 240 個は `checkout` と `merge` の中でも描きました。
引用符で描画か受理が変わったのは、引用符を残す名前だけでした。
mermaid.js はディレクティブを除いてから、ブランチの参照を読み、
`branch` の文は参照を 1 つだけ受け取ります。
引用符のない `branch a %%{init: {}}%% b` は、
`a` と `b` の 2 つの参照になって拒否されるため、ブランチ名は引用符を残します。

[fixture: gitgraph/references/plain-names-without-quotes]
[fixture: gitgraph/references/names-next-to-a-keyword-without-quotes]
[fixture: gitgraph/references/names-that-need-quotes]
[fixture: gitgraph/references/reference-forms]

象限チャートでは、ASCII 英字の単語でできていて、各単語の末尾には数字も使え、
単語の間は空白 1 つで、各部分を 1 つの `-` で結ぶこともできるテキストを、
どの部分も `title`、`classDef`、`accTitle`、`accDescr` のいずれでもなく、
`quadrant` で始まる語でもなく、
テキストに `x-axis` と `y-axis` を含まない場合に、引用符なしで印字します。
大文字小文字は問いません。
`my-x-axis` の引用符を外すと、対象にするどの版でも変更後の形が拒否されます。
字句解析器は、数字や `_` の後の英字を再び単語の始まりとして読むので、`_`、
単語の途中の数字、先頭か `-` の後の数、先頭か末尾にある `-`、
2 つ続く `-` を含むテキストは、引用符で囲んだまま残します。

[fixture: quadrant/quotes/plain-texts-without-quotes]
[fixture: quadrant/quotes/texts-with-hyphens-without-quotes]
[fixture: quadrant/quotes/texts-that-need-quotes]
[fixture: quadrant/points/string-names] [fixture: quadrant/axes/strings]

XY チャートでは、テキストは ASCII の英字、数字、`_`、`-` からなる、
空白のない 1 語です。
mermaid.js は引用符のないテキストの空白を落とすので、
複数の語のテキストは引用符で囲むと同じではありません。
チャート、軸、line のタイトルは引用符で囲んで印字します。
分類は、英字の連なりの始まり（テキストの先頭と、数字、`_`、`-` の後）で、
字句解析器が独立した単位として読む以下の語のいずれも始まらない場合に、
引用符なしで印字します。
大文字小文字は問いません。
`title`、`xychart-beta`、`xychart`、`x-axis`、`y-axis`、`line`、`bar` は、
後ろに英字、数字、`_` がない場合で、`vertical` と `horizontal` は、
どこで始まる場合も該当します。
そのため、`"a-line"` と `"Line"` は引用符を残し、
`"line1"` と `"Barcelona"` は外します。
bar のタイトルは例にないので書かれたまま残し、
そのキーワード以外の単位に接するタイトルも同じにします。

[fixture: xychart/quotes/titles-in-quotes]
[fixture: xychart/quotes/categories-without-quotes]
[fixture: xychart/quotes/categories-that-need-quotes]
[fixture: xychart/quotes/texts-of-several-words]
[fixture: xychart/quotes/bar-titles-as-written]
[fixture: xychart/quotes/texts-on-a-kept-line-as-written]
[fixture: xychart/text-units/hyphen-and-number-touching-kept]

Venn 図では、ASCII の英字、数字、`_`、`-` からなり、英字か `_` で始まる名前を、
字句解析器が独立した単位として読む以下の語で始まらず、`title` でもない場合に、
引用符なしで印字します。
独立した単位として読む語の判定では、大文字小文字を問わず、その後の文字が英字、
数字、`_` のいずれでもないことを求めます。
語は `venn-beta`、`set`、`union`、`text`、`style` です。
`-` はそのような文字なので、`set-a` は `set` で始まります。
`title` は、同じ行の後にテキストが続くとタイトルを始めます。
そのため、`"A"` と `"xset"` の引用符は除き、`"set"`、`"set-a"`、`"title"`、
`"a b"`、`"1a"`、`"007"` は引用符を残します。
style のプロパティの値は、そのような名前、数、
`#` と 3 桁から 8 桁の十六進数字からなる色を空白 1 つで区切った形なら、
引用符なしで印字します。
mermaid.js はそのような値の語を空白 1 つでつなぐので、
`"red  blue"` は引用符を外すと同じではなく、`"1a"` は数と名前として読まれます。
ラベルは、括弧の間のテキストを引用符で囲み、括弧に接する空白、タブ、
ノーブレークスペースを除いて印字します。
空白だけのラベル、`%%` を含むラベル、
内部にディレクティブやコメントがあるラベルは、書かれたまま残します。
対象のあるテキストは、例にないので書かれたまま残します。

[fixture: venn/quotes/names-without-quotes]
[fixture: venn/quotes/names-that-need-quotes]
[fixture: venn/quotes/style-values-without-quotes]
[fixture: venn/quotes/labels-in-quotes]
[fixture: venn/quotes/labels-that-stay-as-written]
[fixture: venn/quotes/explicit-text-as-written]
[fixture: venn/quotes/names-before-a-comment-as-written]
[fixture: venn/quotes/texts-on-a-kept-line-as-written]

use case 図では、単独で引用符に囲まれた名前が ASCII の英字、数字、`_` からなり、
字句解析器が独立した単位として読む以下の語のいずれでもない場合に、
引用符なしで印字します。
mermaid.js は、ほかの文字を `_` に置き換えて id を作るためです。
`actor`、`systemBoundary`、`end`、`direction`、`TD`、`TB`、`BT`、`LR`、`RL`、
`note`、`for`、`json`、`classDef`、`class`、`style`、`true`、`false`、
`accTitle`、`accDescr` は、書かれた大文字小文字で判定します。
`include`、`extend`、`allowmixing`、`newpage`、`package`、`rectangle`、
`skinparam` は、大文字小文字を問いません。
丸括弧内のラベル、system boundary のタイトル、分割した association のラベル、
note のラベルは、引用符で囲んで印字します。
ただし、バッククォートで始まるラベルは例外です。
引用符とバッククォートで markdown 文字列になるためです。
use case の角括弧内のラベルは、ASCII の英字、数字、`_` からなる語を、
空白 1 つで区切った形なら、引用符なしで印字します。
図固有のメタデータのキーとスカラーは、1 語なら引用符なしで印字します。
ただし、`icon` のスカラーは引用符で囲んで印字します。

[fixture: usecase/quotes/names-without-quotes]
[fixture: usecase/quotes/names-that-need-quotes]
[fixture: usecase/quotes/labels-in-quotes]
[fixture: usecase/quotes/labels-as-written]
[fixture: usecase/quotes/square-bracket-labels]
[fixture: usecase/quotes/metadata] [fixture: usecase/quotes/touching-units]
[fixture: usecase/quotes/texts-on-a-kept-line-as-written]

architecture 図では、引用符で囲んだラベルが、角括弧、引用符、バックスラッシュ、
改行を含まず、両端に空白がなければ、引用符なしで印字します。
この図を描く対象にする版は、`["A.B"]` と `[A.B]` を同じタイトルとして読みます。
引用符のないラベルは次の `]` まで続くためです。
バックスラッシュや引用符を含むラベルは、引用符を外すと、
mermaid.js が読むタイトルが変わります。
mermaid.js はタイトルの外側の引用符 1 組を除き、
引用符があったタイトルでだけ `\"` と `\'` を `"` と `'` に戻すためです。
そのため、`"a\"b"` を `a\"b` と、`"'x'"` を `'x'` と印字すると、
別のタイトルとして読まれます。
mindmap と kanban のボードでは、引用符で囲んだ形のテキストを、`)`、`]`、`(`、
`}` を含まず、余白も改行もなく、`-` で始まらず、
ダッシュの形のダッシュに隣接しない場合に、引用符なしで印字します。
mindmap の `x)` の引用符を外すと、対象にするどの版でも変更後の形が拒否されます。
`("-x")` の引用符を外すと、対象にするどの版でも図が変わります。
ダッシュの形 `(-"x"-)` の引用符を外しても、対象にするどの版でも図が変わります。
markdown 文字列は書かれたまま残します。
mindmap と kanban のボードのテキスト ``a["`text`"]`` の引用符を外すと、
markdown 文字列でなくなるため、対象にするどの版でも図が変わります。

[fixture: architecture/quotes/labels-without-quotes]
[fixture: architecture/quotes/labels-that-need-quotes]
[fixture: mindmap/quotes/labels-without-quotes]
[fixture: mindmap/quotes/labels-that-need-quotes]
[fixture: mindmap/shapes/markdown-string]
[fixture: kanban/quotes/labels-without-quotes]
[fixture: kanban/quotes/labels-that-need-quotes]

C4 図では、要素や境界の alias と、関係や `UpdateRelStyle` の両端は、
ASCII の英字、数字、`_`、`-`、`.` と、それらの間の空白からなり、
直後に `,` が続く場合に、引用符なしで印字します。
label、technology、type、要素の description は、引用符で囲んで印字します。
引用符のない引数は次の `,` まで続き、
mermaid.js は ASCII の空白の後でだけ文字列を読むため、空白、タブ、改行、
別の文字列が後に続く alias と、呼び出しの最後の引数は引用符を残します。
最後の引数は、引用符がないと `)` をテキストに取り込むためです。
`"` や改行を含むテキスト、文字列の後にタブ、改行、
ASCII の空白以外の空白を挟んで立つテキスト、行の頭にあるテキスト、
同じ行の後ろに `,` がないテキストは、引用符なしのまま残します。
`,` や `(` の後のタブやほかの空白は空白 1 つに置き換えるので、
引用符を付けるのを妨げません。
ノードと関係の description、`RelIndex` のすべての引数、sprite、tags、リンク、
更新の設定と、`Enterprise_Boundary`、`System_Boundary`、
`Container_Boundary` の 3 番目の tags は、例では名前付き属性で書かれるか、
まったく書かれないので、書かれたまま残します。
名前付き属性も、どの形でも値が文字列で、キーに引用符が含まれるので、
書かれたまま残します。
`UpdateElementStyle(a, red, white,)` のような引用符なしの色の組では、
両方を引用符なしで残すことで、同じ役割であることが分かります。
`red` だけに引用符を加えると、同じ種類の設定が違う形に見えます。
[引用符](./c4.ja.md#quotes)を参照してください。

[fixture: c4/quotes/style-colors-as-written]

[fixture: c4/quotes/names-without-quotes]
[fixture: c4/quotes/names-that-need-quotes]
[fixture: c4/quotes/names-before-a-gap-as-written]
[fixture: c4/quotes/texts-in-quotes]
[fixture: c4/quotes/texts-that-stay-without-quotes]
[fixture: c4/quotes/other-arguments-as-written]
[fixture: c4/quotes/names-and-texts-on-a-kept-line-as-written]

flowchart、swimlane 図、agentflow 図では、引用符で囲んだ subgraph、flow、
connector の名前が、ASCII の英字、数字、`_` の語を空白 1 つで区切ったもので、
各部分を 1 つの `-` で結ぶこともでき（`my-team`）、どの語も `_blank`、
`_parent`、`_self`、`_top`、`call`、`click`、`default`、`direction`、`end`、
`href`、`interpolate` でなければ、引用符なしで印字します。
キーワードを終える最初の `-` の前の部分で比較します。
flowchart の `subgraph "end"` の引用符を外すと、
対象にするどの版でも変更後の形が拒否されるため、`"end"`、`"click"`、`"end-x"`、
`"x _self"` は引用符を残します。
agentflow 図の字句解析器は `end` を名前として読みますが、
印字はこれも引用符を残します。
`-` が先頭か末尾にある名前や、2 つ続く名前は、引用符を残します。
この一覧の語が、より長い語の一部であるか、`-`、`_`、数字の後にある場合は、
名前の引用符を残す理由になりません。
対象にする版は、`x-end`、`x_end`、`x1click`、`x_self`、`a b_top` を、
引用符の有無によらず同じに描きます。
詳しくは [対象にする mermaid.js の版](#対象にする-mermaidjs-の版)
を参照してください。
同じ行で語が接する名前（`subgraph "S"accDescr {}`）、コメントが続く名前、
空白 2 文字からなる id の名前は、引用符を残します。
`direction` で終わる名前も、後に何が続いても引用符を残します。
次の行が `TB --> C` の `subgraph "xdirection"` から引用符を外すと、
対象にするどの版でも変更後の形が拒否されるためです。

[fixture: flowchart/quotes/subgraph-names-without-quotes]
[fixture: flowchart/quotes/subgraph-names-with-hyphens]
[fixture: flowchart/quotes/swimlane-lane-names-without-quotes]
[fixture: flowchart/quotes/subgraph-names-that-need-quotes]
[fixture: flowchart/quotes/subgraph-names-that-look-like-keywords]
[fixture: flowchart/quotes/subgraph-names-next-to-a-direction-line]
[fixture: flowchart/quotes/subgraph-names-with-runs-without-quotes]
[fixture: flowchart/quotes/subgraph-names-before-a-comment]
[fixture: flowchart/subgraph-header/whitespace-before-block-kept]
[fixture: agentflow/quotes/names-without-quotes]
[fixture: agentflow/quotes/names-that-need-quotes]
[fixture: agentflow/quotes/names-next-to-a-direction-line]
[fixture: agentflow/quotes/names-and-titles-before-a-comment]

flowchart と swimlane 図の形のラベル、リンクのラベル、subgraph のタイトルは、
引用符なしで印字します。
agentflow 図の形のラベル、flow のタイトル、connector のタイトルは、
引用符で囲んで印字し、リンクのラベルは引用符なしで印字します。
いずれも、テキストが英字または数字で始まり、末尾に空白がなく、ASCII の英字、
数字、空白、`_`、`-`、`.`、`,`、`:`、`!`、`?` からなる場合です。
mermaid.js は、そのテキストを引用符の有無によらず、
それを読むすべての版とすべての形で同じに読みます。
ただし、Db に残す `labelType` は異なります。
（[同じに描かれるラベル](#同じに描かれるラベル) を参照してください）。
点線のリンクの矢印の間にあるラベル（`-. "a.b" .->`）の `.` は、
ラベルを終えるので、引用符を残します。
実線のリンクの矢印の間にあるラベル（`-- "a--b" -->`）の `--` も、ラベルを終え、
`go--on` は矢印 `--o` として読まれるので、flowchart、swimlane 図、
agentflow 図のどれでも引用符を残します。
ラベルの外では別のトークンになるもの、たとえば末尾の `-`（`go-`）、
矢印（`a---b`、`a.-b`）、`:::`、`_self`、空白が続く `click` と `call`、
`accTitle` を含むテキストも、ほかのテキストと同じく引用符を失います。
対象にする版は、形の中、`|` の間、2 つの矢印の間、subgraph のタイトルで、
これらのテキストを引用符の有無によらず同じに描きます。
ただし、実線のリンクの矢印の間にある `--` と、
点線のリンクの矢印の間にある `.` は除きます。
`A -- a---b --> B` は、`A` から `b` へのラベル `a` つきの開いたリンクと、
`b` から `B` へのリンクとして読まれ、
`A -- "a---b" --> B` は 1 本のリンクとして読まれます。
ほかのテキストは、書かれたまま残します。
markdown 文字列、`_`、`/`、`\`、`-`、空白で始まるテキスト、括弧、`|`、`&`、`"`、
`;`、`#`、`%`、`<` を含むテキスト、末尾に空白があるテキスト、
行全体を残す行のラベルです。
agentflow 図では、コメント行の後、単独の行にあるディレクティブの後、
U+2028 や U+2029 の後のように、ラベルが行の最初の単位である場合も、
書かれたまま残します。
mermaid.js がその位置の文字列を拒否するためです。
印字が別の形で書くリンクのラベルは、その形では引用符なしで書きます。
（[リンクのラベル](#リンクのラベル)を参照）。

[fixture: flowchart/quotes/shape-labels-without-quotes]
[fixture: flowchart/quotes/link-labels-without-quotes]
[fixture: flowchart/quotes/subgraph-titles-without-quotes]
[fixture: flowchart/quotes/labels-that-need-quotes]
[fixture: flowchart/quotes/labels-next-to-trivia]
[fixture: flowchart/quotes/labels-that-look-like-other-tokens]
[fixture: flowchart/quotes/labels-with-two-dashes-between-arrows]
[fixture: flowchart/quotes/swimlane-labels-with-two-dashes-between-arrows]
[fixture: flowchart/quotes/swimlane-labels-without-quotes]
[fixture: flowchart/link-label-form/swimlane-arrows-to-pipes]
[fixture: agentflow/quotes/edge-labels-with-two-dashes]
[fixture: agentflow/quotes/labels-after-a-directive-line]
[fixture: agentflow/quotes/labels-in-quotes]
[fixture: agentflow/quotes/flow-titles-in-quotes]
[fixture: agentflow/quotes/connector-titles-in-quotes]
[fixture: agentflow/quotes/connector-titles-as-written]
[fixture: agentflow/quotes/labels-after-a-comment-line]
[fixture: agentflow/edge-labels/pipes-to-arrows]
[fixture: agentflow/labels/labels-quote-unsafe]

class 図では、バッククォートで囲んだ class または namespace の名前が、
ASCII の英字、数字、`_` からなる 1 語で、`_blank`、`_parent`、`_self`、`_top`、
`accDescr`、`accTitle`、`call`、`callback`、`class`、`classDef`、
`classDiagram`、`click`、`cssClass`、`href`、`link`、`namespace`、`note`、`o`、
`style` のいずれでもなく、`direction` で終わらず、`TB`、`BT`、`RL`、
`LR` でも始まらない場合に、バッククォートなしで印字します。
字句解析器は、名前の位置にあるこれらの語を独立した単位として読みます。
また、`direction`、空白（改行も含みます）、向きの名前を 1 行として読み、
バッククォートを外した名前は、前の行か後の行と結ばれます。
2 語の名前は、バッククォートを外すと空白なしで結ばれた 2 語になり、
ほかの文字を含む名前は同じに読まれません。
コメントやディレクティブのある行の名前は、バッククォートを残します。

[fixture: class/quotes/names-without-quotes]
[fixture: class/quotes/names-that-need-quotes]
[fixture: class/quotes/names-next-to-a-direction-line]
[fixture: class/quotes/names-on-a-kept-line-as-written]

sequence 図に文字列はなく、参加者の説明（`participant A as "Alice"`）、
メッセージ、ノートの引用符はテキストの文字です。
class 図の文法は、クラスのラベル、ノートのテキスト、多重度に文字列を必要とし、
引用符のないテキスト（`class A[Label]`、`note for B Text`、
`A 1 --> * B`）を拒否します。
eventmodeling 図の名前に引用符で囲む形はなく、フレームのデータ、タイトル、
アクセシビリティの値の引用符はテキストの文字です。
Db はデータ `{"x"}` に `{"x"}` を、`{x}` に `{x}` を持ちます。

[fixture: sequence/quotes/texts-as-written]
[fixture: class/quotes/strings-as-written]
[fixture: eventmodeling/quotes/quotes-as-written]

treeView のノードの名前は、例では引用符なしが 58 回、引用符ありが 8 回ですが、
引用符で囲まれていれば、書かれたまま残します。
対象にする 2 つの版の文法は引用符で囲む名前だけを読み、引用符のない名前は、
その次の版から読むためです。
残す版は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の表にあります。
そのため、引用符なしで印字すると、書かれたテキストを読む版で読めなくなります。

テキストの空白とタブの連なりを空白 1 つで印字する欄では、
テキストをその印字された形で判定し、
2 回目の整形が 1 回目の印字したものを読むようにします。
（[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)）。
そのため、文字の間にタブがある象限チャートの `quadrant-2 "c d"` は、
`quadrant-2 c d` と印字し、architecture 図の `service s(server)["a b"]` は、
`service s(server)[a b]` と印字します。
requirement のフィールドの値と、
語の間の連なりを残す flowchart の subgraph の題は、
連なりを空白 1 つとして読んで判定し、連なりを残して印字します。
対象にする版は、空白でもタブでも、短いテキストでも長いテキストでも、
`flowchart.htmlLabels: false` の有無にかかわらず、
これらを引用符の有無で同じに描きます。
そのため、文字の間にタブがある requirement 図の `text: "a b"` は、
タブを残して `text: a b` と印字します。
フロントマターかディレクティブが
[`white-space`](#同じに描かれるテキスト中の空白の連なり)
を宣言する図のテキストは、書かれた形で判定し、タブがあり、
角括弧のようにテキストを囲む 1 対の記号がなければ、
引用符を残します（理由は
[3. 綴り](./printed-form.ja.md#3-綴り)に書いています）。

[fixture: requirement/fields/string-values-tabs-kept]
[fixture: requirement/fields/string-values-tabs-kept-with-white-space]
[fixture: quadrant/quotes/strings-runs-collapsed]
[fixture: quadrant/quotes/strings-tabs-kept-with-white-space]
[fixture: flowchart/quotes/subgraph-names-tabs-kept-with-white-space]
[fixture: architecture/quotes/labels-with-runs-without-quotes]
[fixture: flowchart/quotes/subgraph-names-with-runs-without-quotes]
[fixture: flowchart/quotes/subgraph-names-with-runs-in-swimlane-kept]
[fixture: flowchart/quotes/subgraph-names-with-runs-and-data-block-kept]
[fixture: requirement/fields/string-value-tabs-escaped-white-space-kept]
[fixture: flowchart/quotes/bracketed-title-tab-quotes-dropped]
[fixture: flowchart/quotes/bracketed-title-tab-white-space-quotes-kept]
[fixture: flowchart/quotes/bracketed-title-tab-data-block-quotes-kept]

`#` か `%` が後に続く文字列は、どの図種でも引用符を残します。
後続の文字は、文字列の後にある空白、タブ、
ディレクティブを除いた最初の文字で判定します。
mermaid.js はテキストを読む前にディレクティブを取り除くためです。
引用符のないテキストは行末まで続くことがあり、
`a - satisfies -> "b" #c` の `b #c` のように、
その文字と後続の部分を取り込みます。
そのため、その直後にテキストが終わる `quadrant-1 "A"%%{init: {}}%%` は、
`quadrant-1 A%%{init: {}}%%` と印字し、
`quadrant-1 "A" %% c` は引用符を残します。
テキストが大文字小文字を問わず `style` か `classDef` で終わり、
後ろに `:` が続く文字列も同じです。
mermaid.js の行の規則がそのような行を読むためです。
（[`;` を含む行](#-を含む行)）。
文字列の後に続く `;` は、そのような文字ではありません。
印字は文を区切る `;` を除き、引用符も、`;` がない場合と同じように除きます。
`quadrant-1 "A";` は `quadrant-1 A` と印字します。
行の規則が残す `;` がある行など、印字が書かれたまま残す行の文字列は、
引用符を残します。

[fixture: requirement/comments/after-string-name]
[fixture: requirement/comments/after-keyword-and-string-values]
[fixture: requirement/multi-line-statements/class-last-line-semicolon-kept]
[fixture: quadrant/quotes/texts-that-need-quotes]
[fixture: quadrant/quotes/texts-before-a-directive]
[fixture: quadrant/quotes/texts-before-a-semicolon]

各図種で数える適合性コーパスの入力は、mermaid.js が受理し、
宣言された相違によって仕様と異なる読みにならず、
`src/printers/quote-form.ts` の表 `quoteRules` を空にすると、
整形後のテキストが変わるものです。
mermaid.js 12.3.0 は、これらの入力を両方の形で読み、Db は同じでした。
入力は sankey 図が 11 個、ER 図が 15 個、requirement 図が 12 個、
Wardley マップが 35 個、gitGraph が 2 個、象限チャートが 19 個のうち 13 個、
XY チャートが 191 個、Venn 図が 176 個のうち 174 個、
use case 図が 93 個のうち 90 個、architecture 図が 2 個、mindmap が 7 個、
kanban のボードが 114 個、C4 図が 67 個のうち 65 個、flowchart が 11 個、
agentflow 図が 26 個のうち 24 個、class 図が 7 個です。
象限チャートの残りの 6 個はテキスト内にタブがあり、印字はこのタブも変えます。
Venn の残りの 2 個はラベルの空白やタブの連なりで異なり、
印字はこの連なりも変えます。
use case の残りの 3 個はスタイルの空白で異なります。
（[同じに描かれるスタイル](#同じに描かれるスタイル)）。
C4 の残りの 2 個はテキスト中の空白やタブの連なりで異なり、
印字はこの連なりも変えます。
agentflow の残りの 2 個はスタイルの空白で異なります。
（[同じに描かれるスタイル](#同じに描かれるスタイル)）。
平易な欄をすべて引用符で囲む形でも書き直した sankey の 6 つの例も、
両方の形で読み、Db と SVG は同じでした。
sankey の 11 個、ER の 15 個、requirement の 12 個のうち 9 個、
Wardley の 35 個、gitGraph の 2 個、象限チャートの 19 個、
XY チャートの 191 個のうち 73 個、Venn の 176 個のうち 166 個の入力も、
整形後のテキストと同じ SVG が描かれました。
requirement の残りの 3 個は、mermaid.js がどちらの形でも描きません。
XY チャートの残りの 118 個はプロットがなく、
mermaid.js はどちらの形でもプロットのないチャートを描きません。
Venn の残りの 10 個は、どちらの形でも描かれません。
use case の 93 個の入力も、1 つのスタイルの空白を除くと、
整形後のテキストと同じ SVG が描かれました。
architecture の 2 個の入力のうち 1 個、mindmap の 7 個、kanban の 114 個も、
整形後のテキストと同じ SVG が描かれました。
architecture の残りの 1 個は、どちらの形でも描かれません。
C4 の 67 個の入力、flowchart の 11 個の入力も、
整形後のテキストと同じ SVG が描かれました。
agentflow の 26 個の入力も、スタイルの空白を除くと、
整形後のテキストと同じ SVG が描かれました。
class の 7 個の入力も、整形後のテキストと同じ SVG が描かれました。

### ヘッダーの名前

ヘッダーの名前は書かれたまま残します。
ただし、treemap 図と ishikawa 図は例外です（後で述べます）。
`block-beta` と `block`、`graph` と `flowchart`、`packet-beta` と `packet`、
`sankey-beta` と `sankey`、`xychart-beta` と `xychart` です。
固定した mermaid.js は、これらの対も、`treemap-beta` と `treemap`、
`ishikawa-beta` と `ishikawa` も、どの対も両方の名前を受理します。
（[block](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/block/blockDetector.ts#L6)、
[sankey](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/sankey/sankeyDetector.ts#L6)、
[xychart](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/xychart/xychartDetector.ts#L10)、
[packet](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/packet/detector.ts#L10)、
[treemap](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/treemap/detector.ts#L10)、
[ishikawa](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/ishikawa/ishikawaDetector.ts#L10)、
[flowchart](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDetector-v2.ts#L9-L11)）。
どの対も両方の名前で同じに描き、描画の `aria-roledescription` と、
アクセシビリティツリーは同じで、もう一方の名前で書いた例 175 対は、
Db も描画も同じでした。
例は `block` を 30 回、`block-beta` は使わず、`flowchart` を 116 回、
`graph` は使わず、`packet` を 4 回、もう一方は使わず、`sankey` を 8 回、
もう一方は使わず、`xychart` を 7 回、もう一方を 1 回、`treemap-beta` を 8 回、
もう一方は使わず、`ishikawa-beta` を 1 回、もう一方は使いません。

しかし、図種ごとに対象にする版は、名前の受理が異なります。
接尾辞なしで印字したテキストから図の種類を検出しない版があります。
接尾辞を残す版は、
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の block、sankey、xychart、packet の行にあります。
対象にする版は、`graph` と `flowchart` を、
`stateDiagram` と `stateDiagram-v2` と同じく、同じに描きます。
ただし、図の `defaultRenderer` が `dagre-d3` の場合は、
一部の版が一方の名前を読んでもう一方を拒否するか、両方を違って描きます。
同じ表の flowchart と state の行が、その版を挙げています。
テキストの指令も、整形ツールが読めないサイトの設定も、
この描画処理を設定できるので、テキストの内容によらず、この名前は残します。
対象にする版は、`treemap-beta` と `treemap` をどちらも読むか、
どちらも読まないかのどちらかであり、`ishikawa-beta` と `ishikawa` も、
大文字小文字を問わず、どちらも読むか、どちらも読まないかのどちらかです。
いずれの図も、2 つの名前を同じに描きます。
CHANGELOG.md は、この 2 図種の名前の変更を記録していません。
treemap 図を持つ 8 版と ishikawa 図を持つ 7 版で描きました。
それぞれ、その図種で対象にする版を含みます。
片方の名前のテキストともう片方のテキスト（45 の形と、
ヘッダーにほかの規則が出会う 28 の場所：指令、`;`、コメント、空行、
U+2028 と U+2029、テキストの終わり、字下げなど）と、
整形ツールが読む 918 のテキストの書かれた形と整形した形です。
図を持つどの版でも同じに描かれ、どちらかの形を受理した版は、
もう一方の形も受理しました。
そのため、treemap 図のヘッダーは `treemap`、
ishikawa 図のヘッダーは小文字の `ishikawa` と印字します。
書かれた名前や大文字小文字は問いません。
どの版も読まない `TREEMAP-BETA` は整形しません。
[規則 3](./printed-form.ja.md#3-綴り)が、ヘッダーのこの名前を与えます。
小文字は、ドキュメントの例が使う綴りです。
例外は、ishikawa 図のヘッダーの直後に、`-beta` という語で始まる根が続く形です。
間にあるのが指令だけの場合も同じで、
mermaid.js は指令をヘッダーを読む前に取り除きます。
`ishikawa-beta-beta` は、ヘッダー `ishikawa-beta` と根 `-beta` で、
`ishikawa` の行に `-beta` を続けて印字すると、
根のないヘッダー `ishikawa-beta` として読まれます。
そのため、根は自分の行に移します。
根がヘッダーの行に残る場合は、ヘッダーも書かれたまま残します。
そこでヘッダーを短くすると、対象にするどの版でも図が変わるためです。
sankey 図で `-beta` が別の大文字小文字のヘッダー（`sankey-BETA`）は、
書かれたまま残します。
10.9.8 と 11.7.0 はこれを拒否し、11.17.2、12.0.0、
12.3.0 は `sankey-beta` として読みます。

[fixture: treemap/header/beta] [fixture: ishikawa/header/header-beta]
[fixture: ishikawa/header/header-column]
[fixture: ishikawa/header/header-beta-then-beta-root]
[fixture: ishikawa/header/header-beta-then-beta-root-kept]
[fixture: ishikawa/header/header-beta-directive-then-beta-root-kept]
[fixture: block/header/block-beta-kept]
[fixture: flowchart/direction/header-keyword-kept]
[fixture: flowchart/direction/header-td-kept]
[fixture: ishikawa/header/header-valid] [fixture: ishikawa/header/header-stable]
[fixture: packet/header/header-beta]
[fixture: packet/hidden-yaml/yaml-beta-header]
[fixture: sankey/header/sankey-beta] [fixture: sankey/header/upper-case-beta]
[fixture: treemap/header/common]
[fixture: xychart/header-and-orientation/beta-header-kept]
[fixture: xychart/keyword-case/header-spelling-kept]
[fixture: xychart/header-and-orientation/second-header-spelling-and-case-kept]

railroad 図の 4 つのヘッダー `railroad-beta`、`railroad-ebnf-beta`、
`railroad-abnf-beta`、`railroad-peg-beta` は書かれたまま残します。
この図種がある 11.16.1、11.17.2、12.0.0、12.3.0 は、
どの名前もこの綴りだけで読み、`-beta` のない名前（`railroad`、`railroad-ebnf`、
`railroad-abnf`、`railroad-peg`）、
`-beta` の大文字小文字が違う名前（各名前の `-Beta` と `-BETA`）、
すべて大文字の名前（`RAILROAD-BETA` と同じ形の 3 つ）を拒否します。
この図種がある版は、どれも `-beta` のない名前を読まないので、
[規則 3](./printed-form.ja.md#3-綴り)はその名前を印字せず、
ドキュメントの例もほかの綴りを書いていません。

[corpus fixture: railroad/ir-header-upper]
[corpus fixture: railroad/ebnf-header-upper]
[corpus fixture: railroad/abnf-header-upper]
[corpus fixture: railroad/peg-header-upper]

`stateDiagram` と `stateDiagram-v2` も、同じ理由で書かれたまま残します。
固定した mermaid.js の検出器は、どちらも統合された状態遷移図で描きます。
（[そのコメント](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/state/stateDetector-V2.ts#L9)）。
例の 22 対の Db は同じで、そのうち 21 対の描画は、画素ごとに同じでした。
22 番目の choice の例（`state if_state <<choice>>`）は、
ランダムに描くひし形の線だけが異なり、
同じテキストを 2 回描いても同様に異なります。
例は `-v2` を 17 回、もう一方を 5 回使います。

[fixture: state/header/spellings-kept]

`classDiagram` と `classDiagram-v2` も、書かれたまま残します。
対象にする版の 1 つが、
一方と他方で別の `aria-roledescription` と別のマーカーの id を書きます。
class の行は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
にあります。

[fixture: class/indentation/header-v2-kept]

### ほかに書かれたまま残すもの

flowchart の長いリンク（`-->` に対する `--->`）は、書かれたまま残します。
mermaid.js の文書は、追加のダッシュが、
より多くの階層をまたぐリンクを求めると説明しています。
（[リンクの最小の長さ](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/flowchart.md#L933-L955)）。
コードも長さをレイアウトに渡します。
[`flowDb.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/flowchart/flowDb.ts#L1378)
は、辺の `minlen` として長さを与えます。
dagre のレイアウトは
[`index.js`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/layout-algorithms/dagre/index.js#L759)、
elk のレイアウトは
[`render.ts`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/rendering-util/layout-algorithms/elk/render.ts#L2754)
で、その長さを引き継ぎます。
描いた例は同じ図でした。

[fixture: flowchart/arrow-spacing/arrow-length-kept]

## ラベルの先頭の空白

mermaid.js は引用符のないラベルの先頭の空白を取り除き、整形も取り除きます。
ただし、取り除くとラベルの読み方が変わるか、読まれなくなる場合は、
空白 1 つとして残します。
ラベルが `/`、`\`、`-`、`"` のどれかで始まる場合と、
最初の語が `@` を含む場合です。
そのときは、ラベルの末尾にも空白 1 つを置きます。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
ただし、斜めの形の閉じ括弧 `?]` や `=]` の前には置きません。
mermaid.js が、その空白と `?` や `=` をテキストとして読むためです。

[fixture: flowchart/label-inner-whitespace/leading-whitespace-before-question-end-kept]
[fixture: flowchart/label-inner-whitespace/trimmed]
[fixture: flowchart/label-inner-whitespace/leading-whitespace-kept]
[fixture: flowchart/label-inner-whitespace/compat-leading-backslash-kept]

たとえば、`A[ /x/]` はラベル `/x/` の長方形ですが、
`A[/x/]` はラベル `x` の右に傾く形です。
[ラベルの内側の空白](./flowchart.ja.md#ラベルの内側の空白)を参照してください。

`@` は、mermaid.js の版によって読み方が違います。
flowchart では、固定した版は辺の id の並びを括弧類と `|` で止めるので、
`A[user@example.com]` と `A-->|x@|B` を、空白があるときと同じに読み、
拒否するのは `A>x@]` だけです。
agentflow 図は固定した版でも `A[x@]` を拒否します。
flowchart で対象にする版の一部は、そこで止めません。
そのため、最初の語に `@` があるラベルは、空白がないと、形でも、`|` の間でも、
subgraph の題でも拒否し、空白があれば読みます。
その版は、
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の、最初の語が `@` を含むラベルの行にあります。
`A[ x@y ]`、`A-->| x@y |B`、`subgraph S[ x@y ]`、`A( x@y )` と、
空白のない同じテキストを Chromium で描きました。
過去の描画では、両方の形を同じに描く版も、両方を拒否する版もあり、
空白のない形を拒否する版もありました。
空白なしで印字したテキストは、その図種で対象にする版のうち、
書かれたとおりのテキストを読む版に拒否されるので、空白は、flowchart、
swimlane 図、agentflow 図のどれでも残します。

[fixture: flowchart/label-inner-whitespace/leading-whitespace-at-sign-kept]
[fixture: flowchart/label-inner-whitespace/leading-whitespace-at-sign-every-shape-kept]
[fixture: flowchart/label-inner-whitespace/leading-whitespace-at-sign-before-question-end-kept]
[fixture: flowchart/label-inner-whitespace/leading-whitespace-at-sign-swimlane-kept]

## トークンの間のディレクティブ

mermaid.js はディレクティブを取り除き、その両側のテキストをつないで読むので、
残る空白は、両側の空白を合わせたものです。
`note for` のような単位や `title` の後のテキストは、
空白をちょうど 1 文字読みます。
ディレクティブの両側に空白 1 つずつを置くと、空白が 2 つ残ります。
そのため同じ印字行の中では、隙間をディレクティブがないものとして、
隙間の通常の規則どおりに印字し、ディレクティブをその規則の空白の後ろに置いて、
後ろの単位に接します。
規則が空白を置かない隙間では、ディレクティブは両側の単位に接します。
たとえば、`note%%{init: {}}%% for A "t"` は `note %%{init: {}}%%for A "t"` に、
`A  %%{init: {}}%%  --> B` は `A %%{init: {}}%%--> B` と印字します。

[fixture: flowchart/directives/whitespace-on-each-side]
[fixture: flowchart/directives/touching-token]
[fixture: flowchart/directives/whitespace-on-both-sides]
[fixture: class/directives/count-sensitive-unit]
[fixture: sequence/directives/compat-whitespace-on-one-side-of-directive]
[fixture: class/directives/compat-whitespace-on-one-side-of-directive]
[fixture: state/directives/compat-whitespace-on-one-side-of-directive]

mermaid.js の行の規則が隙間の空白を読む可能性のある所と、
ディレクティブが印字行の先頭か末尾にある所では、隙間の空白の有無を保ち、
空白の連続は空白 1 つにします。
[ディレクティブ](./flowchart.ja.md#ディレクティブ)を参照してください。

[fixture: flowchart/directives/line-edge-whitespace]

## 行の終わりのディレクティブ

mermaid.js はディレクティブを取り除き、その前のテキストを、
ディレクティブがないものとして読みます。
行末では、固定版の mermaid.js は、行の最後の単位に接したディレクティブを、
ディレクティブのない行として読み、ディレクティブの前の空白 1 つを、
行末の空白として読みます。
そのため、その空白が mermaid.js の描くものを変える所と、
対象にする版が拒否する所では、行の最後の単位の後ろのディレクティブは、
その単位に接したままにします。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
表は、この所を図の型ごとに挙げ、ディレクティブの前の空白 1 つが、
それぞれで何をするかを書きます。
空白が行のテキストに読まれても、mermaid.js が同じ図を描く所では、
空白を[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

固定版の mermaid.js を、コーパスの fixture の行のうち、ヘッダー、ノード、
ノードの欄、トークンの種類ごとに終わる行（図の型ごとの、
その種類の最初の fixture）の末尾に、ディレクティブを最後の単位に接した形と、
空白 1 つを置いた形で走らせました。
それぞれ、fixture の続きのテキストを後ろに置いた形、
その行の写しを後ろに置いた形、図に要素を足す文を後ろに置いた形、
その行でテキストが終わる形で走らせています。
2 つの形が違った場合は、どれも、空白のある形が行末に空白のある行として、
空白のない形がディレクティブのない行として読まれました。
空白のある形が拒否される所と、ほかの読みになって、ほかに描かれる所は、
表とその下の注が、すべて挙げています。

| 図の型                            | 後ろ                                                                                                                                                                   | ディレクティブの前の空白 1 つ                                                                                                                                                                        | fixture                                                                                                                                                                                                                                                                          |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| agentflow                         | flow の題の `]`、`class`、`click`、`connector` の文、`interpolate` とその曲線で終わる `linkStyle`（番号の後も `default` の後も）                                       | 拒否される                                                                                                                                                                                           | [fixture: agentflow/directives/line-end-flow-title-touching-kept] [fixture: agentflow/directives/line-end-statement-touching-kept]                                                                                                                                               |
| agentflow                         | `flow`、`click` の `href`（flow の名前やリンクが次の行にあるとき）                                                                                                     | 拒否される                                                                                                                                                                                           | [fixture: agentflow/directives/line-end-keyword-before-next-line-touching-kept]                                                                                                                                                                                                  |
| agentflow                         | `click` という語を含む `connector` の名前（後ろに別の行が続くとき）                                                                                                    | 名前を終わらせる。空白がないと、名前は次の行を取り込むので、空白があると、次の行は図の中の独立したノードになる                                                                                       | [fixture: agentflow/directives/line-end-connector-click-name-touching-kept]                                                                                                                                                                                                      |
| C4                                | テキストが行にない `title` と `accDescription`                                                                                                                         | 後ろに別の行が続くとき拒否される                                                                                                                                                                     | [fixture: c4/directives/line-end-keyword-before-next-line-touching-kept] [fixture: c4/directives/line-end-acc-description-before-next-line-touching-kept]                                                                                                                        |
| ER                                | `classDef` と `style` の文                                                                                                                                             | 次の行を最後のスタイルに取り込み、その行の実体が消える。テキストの終わりと、文を終える `;` の後では拒否される                                                                                        | [fixture: er/directives/style-touching-kept]                                                                                                                                                                                                                                     |
| eventmodeling                     | フレームが読む `data` ブロックの本文の `{`                                                                                                                             | 拒否される                                                                                                                                                                                           | [fixture: eventmodeling/global-directives/data-block-braces-touching-kept]                                                                                                                                                                                                       |
| flowchart、swimlane               | 題のない subgraph の id                                                                                                                                                | 題に読まれ、subgraph には生成された id が付くので、その id を名指す行（`B --> s`）は独立したノードを描く                                                                                             | [fixture: flowchart/directives/line-end-subgraph-touching-kept] [fixture: flowchart/directives/line-end-swimlane-title-touching-kept]                                                                                                                                            |
| flowchart、swimlane               | subgraph の題の `]`、`class` の文、`click` の文（何で終わるかを問わない）、`interpolate` とその曲線で終わる `linkStyle`（番号の後も `default` の後も）                 | 拒否される                                                                                                                                                                                           | [fixture: flowchart/directives/line-end-subgraph-touching-kept] [fixture: flowchart/directives/line-end-swimlane-title-touching-kept] [fixture: flowchart/directives/line-end-statement-touching-kept] [fixture: flowchart/directives/line-end-swimlane-statement-touching-kept] |
| flowchart、swimlane               | `click` とそのノード id（文の残りが次の行にあるとき）                                                                                                                  | 拒否される                                                                                                                                                                                           | [fixture: flowchart/directives/line-end-click-before-next-line-touching-kept] [fixture: flowchart/directives/line-end-swimlane-click-before-next-line-touching-kept]                                                                                                             |
| Gantt                             | `section` の名前、`tickInterval` の値、`todayMarker` の `off`                                                                                                          | 値に読まれる。名前が空白で終わるセクションは、空白のない同じ名前のセクションとは別に描かれ、`tickInterval` は既定の目盛りを描き、`todayMarker` は今日の線を描く                                      | [fixture: gantt/directives/line-end-value-touching-kept] [fixture: gantt/directives/line-end-section-run-kept] [fixture: gantt/directives/line-end-tick-interval-run-kept] [fixture: gantt/directives/line-end-today-marker-run-kept]                                            |
| Gantt                             | テキストが行にない `title`、`section`、`dateFormat`、`axisFormat`、`tickInterval`、`todayMarker`、`excludes`、`includes`、と、文の残りが次の行にある `click` とその id | 拒否される                                                                                                                                                                                           | [fixture: gantt/directives/line-end-keyword-before-next-line-touching-kept]                                                                                                                                                                                                      |
| gitGraph                          | ヘッダーの後の隠れた YAML ブロックを閉じる `---`（ヘッダーの `:` が次の行にあるとき）                                                                                  | 拒否される（表の下の注を参照）                                                                                                                                                                       | [fixture: gitgraph/hidden-yaml/header-closer-directive-before-colon-touching-kept]                                                                                                                                                                                               |
| gitGraph                          | 文の終わり                                                                                                                                                             | 10.9.8 が拒否する                                                                                                                                                                                    | [fixture: gitgraph/global-directives/line-end-touching-kept]                                                                                                                                                                                                                     |
| ishikawa、kanban、mindmap、sankey | ヘッダー                                                                                                                                                               | 後ろに別の行が続くとき拒否される                                                                                                                                                                     | [fixture: ishikawa/inline-directives/header-touching-kept] [fixture: kanban/directives/header-touching-kept] [fixture: mindmap/directives/header-touching-kept] [fixture: sankey/directives/header-touching-kept]                                                                |
| requirement、treeView             | ヘッダー                                                                                                                                                               | 拒否される（テキストの終わりでも）                                                                                                                                                                   | [fixture: requirement/directives/line-end-touching-kept] [fixture: requirement/directives/header-only-touching-kept] [fixture: treeview/directives/header-touching-kept] [fixture: treeview/directives/header-only-touching-kept]                                                |
| journey                           | `section` の名前                                                                                                                                                       | 名前に読まれ、空白のない同じ名前のセクションとは別に描かれる                                                                                                                                         | [fixture: journey/directives/line-end-value-touching-kept]                                                                                                                                                                                                                       |
| journey                           | テキストが行にない `title` と `section`                                                                                                                                | 後ろに別の行が続くとき拒否される                                                                                                                                                                     | [fixture: journey/directives/line-end-keyword-before-next-line-touching-kept]                                                                                                                                                                                                    |
| kanban                            | 列のテキスト、ヘッダーの行のヘッダーの後ろのテキスト                                                                                                                   | 列の名前に読まれ、空白のない同じ名前の列とは別に描かれる                                                                                                                                             | [fixture: kanban/directives/line-end-text-touching-kept] [fixture: kanban/directives/header-text-touching-kept]                                                                                                                                                                  |
| packet                            | 隠れた YAML ブロックを閉じる `---`                                                                                                                                     | 拒否される                                                                                                                                                                                           | [fixture: packet/hidden-yaml/closer-directive-touching-kept]                                                                                                                                                                                                                     |
| quadrant                          | 説明ブロックの `}`                                                                                                                                                     | 拒否される                                                                                                                                                                                           | [fixture: quadrant/directives/description-block-closer-touching-kept]                                                                                                                                                                                                            |
| railroad                          | ABNF の形で規則を終える `;`                                                                                                                                            | 拒否される                                                                                                                                                                                           | [fixture: railroad/global-directives/rule-end-touching-kept]                                                                                                                                                                                                                     |
| requirement                       | 引用符の中の値、`risk`、`verifymethod`、requirement と element の本文を開く `{`、その `{` の後の空の説明ブロック                                                       | 後ろに別の行が続くとき拒否される                                                                                                                                                                     | [fixture: requirement/directives/line-end-touching-kept]                                                                                                                                                                                                                         |
| sankey                            | 記録の最後の、引用符の中の欄                                                                                                                                           | 後ろに別の行が続くとき拒否される（引用符の横の空白。[コンマ](./sankey.ja.md#コンマ)を参照）                                                                                                          | [fixture: sankey/directives/line-end-quoted-field-touching-kept]                                                                                                                                                                                                                 |
| sequence                          | `autonumber` とその数または `off`、participant のデータブロックの `}`、データに `#` があるときのその後の `;`                                                           | 後ろに別の行が続くとき拒否される                                                                                                                                                                     | [fixture: sequence/directives/line-end-value-touching-kept] [fixture: sequence/directives/data-block-touching-kept]                                                                                                                                                              |
| sequence                          | テキストが行にない `title` と `title:`                                                                                                                                 | 後ろに別の行が続くとき拒否される                                                                                                                                                                     | [fixture: sequence/directives/line-end-keyword-before-next-line-touching-kept]                                                                                                                                                                                                   |
| state                             | `click` の文                                                                                                                                                           | 後ろに別の行が続くとき拒否される                                                                                                                                                                     | [fixture: state/directives/line-end-touching-kept]                                                                                                                                                                                                                               |
| timeline                          | セクションの名前                                                                                                                                                       | 名前に読まれ、空白のない同じ名前のセクションとは別に描かれる                                                                                                                                         | [fixture: timeline/directives/line-end-value-touching-kept]                                                                                                                                                                                                                      |
| timeline                          | テキストが行にない `title` と `section`（後ろに別の行が続くとき）                                                                                                      | その行を期間にし、図はそれを期間として描く。空白がないと、次の行がテキストになる                                                                                                                     | [fixture: timeline/directives/line-end-keyword-touching-kept]                                                                                                                                                                                                                    |
| timeline                          | 出来事の `:` だけの行（後ろに別の行が続くとき）                                                                                                                        | 拒否される                                                                                                                                                                                           | [fixture: timeline/directives/event-colon-only-touching-kept]                                                                                                                                                                                                                    |
| treemap                           | `title`、`accTitle`、`accDescr` の行の前のヘッダーと、テキストの終わりのヘッダー                                                                                       | 拒否される                                                                                                                                                                                           | [fixture: treemap/directives/header-touching-kept] [fixture: treemap/directives/header-only-touching-kept]                                                                                                                                                                       |
| treemap、treeView                 | セクション、葉、クラス、`classDef` を終える `;`、説明ブロックを終える `}`（treemap）、引用符の中のノード名、クラスの注釈、アイコンの注釈（treeView）                   | 次の行の字下げになる空白の連なりになり（[treemap](./treemap.ja.md#carried-indentation)と[treeView](./treeview.ja.md#carried-indentation)の引き継がれる字下げを参照）、テキストの終わりでは拒否される | [fixture: treemap/directives/carried] [fixture: treemap/directives/line-end-value-touching-kept] [fixture: treemap/directives/description-block-closer-touching-kept] [fixture: treeview/directives/line-end-annotation-touching-kept]                                           |
| treemap                           | クラスの名前が次の行にある `:::`                                                                                                                                       | 拒否される                                                                                                                                                                                           | [fixture: treemap/directives/class-selector-next-line-touching-kept]                                                                                                                                                                                                             |
| treeView                          | テキストを終える説明ブロック、または次に別の説明ブロックが続く説明ブロックの `}`                                                                                       | 拒否される                                                                                                                                                                                           | [fixture: treeview/directives/description-block-closer-touching-kept] [fixture: treeview/directives/description-block-closer-before-block-touching-kept]                                                                                                                         |
| Venn                              | テキストが行にない `title`                                                                                                                                             | 後ろに別の行が続くとき拒否される                                                                                                                                                                     | [fixture: venn/directives/line-end-keyword-before-next-line-touching-kept]                                                                                                                                                                                                       |

`style`、`classDef`、`linkStyle` の値も、
最後のスタイルの末尾で空白を取り込みます。
確かめはこの空白を比べません。
詳しくは [スタイルの末尾の空白](#スタイルの末尾の空白) を参照してください。
空白がそれ以上のことをする所は、表に挙げています。
ER の行と `linkStyle` の行が、その所です。

複数の行にわたって書く値（説明ブロックやノートのテキスト、文字列、
呼び出しの引数、ラベル、ブロックの矢印の向き、
mindmap のノードのアイコン）の中では、行末のディレクティブの前の空白は、
行末の空白と同じく、値のテキストです。
そのような値は、
書かれたまま残します（[規則 1](./printed-form.ja.md#1-記号の横の空白)を参照）。
frontmatter の YAML の中では、`%%{wrap}%%` は YAML の値のテキストで、
ディレクティブではありません。

2 つの所は、印字した形から外れるので、空白がどの所にも入りません。
整形器は、
gitGraph のヘッダーの後の隠れた YAML ブロックを閉じる `---` に続く `:`
を除きます（[Header](./gitgraph.ja.md#header)を参照）。
mermaid.js は、その `:` を空白の後では拒否します。
また、xychart の 2 つの題を引用符の中に印字します。
mermaid.js が、`x-axis` の題の後の空白を、
題の引用符の有無にかかわらず拒否するのは、後ろに続く引用符のない `title` が、
`title Q1` のように数字を含むときだけです。
既知の相違
[`title-digit-after-axis-statement`](../../spec/docs/known-divergences/title-digit-after-axis-statement.ja.md)
が定める場合で、仕様は受理します。

[fixture: gitgraph/hidden-yaml/header-closer-directive-before-colon-touching-kept]
[corpus fixture: xychart/div-title-digit-after-axis-trailing-space]
[corpus fixture: xychart/div-title-digit-after-quoted-axis-title-trailing-space]
[corpus fixture: xychart/div-title-digit-after-axis-space-and-directive]

## コメントやディレクティブの前後の構造の継続行

構造の部分の間にある普通のコメントとディレクティブは必要な改行を残し、
構造の列はそろえます。
続きの行と間の独立した注釈は文より 1 段深く置きます。
コメント行は、その後ろの改行を残します。
コメント行は行の終わりまで続くので、後ろの部分をその行につなぐと、
その部分はコメントのテキストとして読まれるからです。
block 図の `classDef %% c c fill:red` と、
quadrant 図の `A: %% c [0.3,0.6]` は拒否され、
C4 図の `accTitle: %% c Text` は `%% c Text` という title を持ちます。
コメント行は、それが隔てる 2 つの部分の間に残ります。
この節を参照する図種のすべてで、コメントを 2 つの部分の間に置き、
コメント行とその後ろの部分を文より 1 段深く置きます。
ほかの規則が配置を書かれたまま残す所は別で、
行を動かすと mermaid.js が描くものが変わる所や、
動かすと mermaid.js がテキストを拒否する所などです。
mermaid.js が同じに描き、Db だけが空白ごとテキストを持つ所では、
例外の種類が変化を許すのでなければ、配置を書かれたまま残します。
LF の前に必要な空白を含め、各隙間の最初の行末を保ち、
値とディレクティブの内部は分割しません。
コメントで結合される領域、セミコロンの保護、図種ごとの値の境界を優先します。

[fixture: block/multi-line-statements/comment-after-classdef-keyword-kept]
[fixture: block/multi-line-statements/comment-lines-empty-line-and-directive-after-classdef-kept]
[fixture: quadrant/multi-line-statements/comment-after-point-colon-kept]
[fixture: quadrant/multi-line-statements/comment-lines-empty-line-and-directive-after-point-colon-kept]
[fixture: c4/accessibility-lines/acc-colon-comment]
[fixture: c4/accessibility-lines/acc-colon-comment-lines-empty-line-and-directive]

class と state の文、ER の文、requirement のヘッダー・フィールド・文、
sequence の文に適用します。
ただし、注釈がキーワードと本文を隔てる sequence のタイトルは除きます。
requirement と element の本文内の空の説明ブロックも、
独立した注釈と閉じ波括弧の列をそろえます。
閉じ波括弧は文の段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
開始の `{` が文と同じ行にある場合に、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。
規則 1 は、これらの独立した注釈にも、ブロックの 1 段内側の段を与えます。
ブロックの中の行だからです。

[fixture: requirement/empty-description-blocks/in-body-with-comment-line-kept]
[fixture: requirement/empty-description-blocks/in-body-with-directive-line]

state の独立した開き波括弧はキーワードにそろえます。
class の関数名から `(` までの空白は値の一部として保ちます。

[fixture: class/multi-line-statements/comment-inside-kept]
[fixture: class/whitespace-between-tokens/callback-name-comment-line-kept]
[fixture: state/multi-line-statements/declaration-trivia-continuations]
[fixture: state/multi-line-statements/brace-after-comment-line-kept]
[fixture: er/multi-line-statements/style-comment-continuation]
[fixture: requirement/multi-line-statements/header-directive-continuation]
[fixture: requirement/fields/comment-and-directive-continuations]
[fixture: sequence/multi-line-statements/autonumber-comment-continuation]

Gantt の click・暦・リスト・アクセシビリティの構造、
journey と timeline のアクセシビリティ行、quadrant の点とアクセシビリティ、
block の構造、XY チャートのヘッダー・軸・plot・アクセシビリティも同じです。
値として書かれた文字は字下げし直しません。
Gantt の設定・task・title・section、journey と timeline の title・section、
timeline の event は値に属する空白を保ちます。
複数行のラベルと引用値も内部の列を保ちます。

[fixture: gantt/multi-line-statements/structural-trivia-continuations]
[fixture: journey/multi-line-statements/accessibility-trivia-continuations]
[fixture: timeline/multi-line-statements/accessibility-trivia-continuations]
[fixture: quadrant/multi-line-statements/point-trivia-with-multiline-label]
[fixture: block/multi-line-statements/structural-trivia-continuations]
[fixture: xychart/multi-line-statements/axis-trivia-with-multiline-string]

C4 の呼び出しも、インラインディレクティブの内容・接触・必要な改行を保ちながら、
周りの空白を整えます。
ディレクティブの下に残る境界の開き波括弧は呼び出しにそろえます。

[fixture: c4/directives/directive-inline]
[fixture: c4/boundary-bodies/opener-directive]
[fixture: c4/named-attributes/named-exterior-directive-lines]
[fixture: c4/argument-spacing/directive-semicolon-prefix]

通常のブロック見出しを完成する物理行は文と同じ段にそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
本文をその開く行より1段深くします。
Prettier がブロックの中の行を印字する形です。
その行をまたぐリテラル値は、固有の列を保ちます。
state、requirement、C4 の boundary の見出しが対象です。

[fixture: state/composite-states/header-completion-after-comment]
[fixture: requirement/bodies/header-completion-after-comment]
[fixture: c4/boundary-bodies/named-header-completion]
[fixture: c4/boundary-bodies/value-spans-header-line-kept]

eventmodeling のデータと note は、コメント、ディレクティブ、
見出しが完結する行に、通常の継続行の字下げを使います。
条件を満たす本文はその開始行からさらに設定の1段深くします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、ブロックの中の行を、
それを開く行より 1 段深くするからです。
図固有の隠れた形の見出しの境界や本文の保持条件を優先します。
閉じ波括弧は引き続き第1列に置きます。
GWT と同じく原文の順序と注釈類の形を保ちます。

[fixture: eventmodeling/declarations-and-notes/header-completion-comments]
[fixture: eventmodeling/declarations-and-notes/header-opener-comment]
[fixture: eventmodeling/declarations-and-notes/header-directive-continuation]
[fixture: eventmodeling/declarations-and-notes/header-continuation-unsafe-body]

GWT には開始波括弧がありません。
継続する参照元フレームの行と、その間のコメントやディレクティブは、
通常の継続として `gwt` より 1 段深く置き、書かれた順序と注釈類の形を保ちます。
節のキーワードは 1 段、項目は 2 段の字下げを保ちます。

[fixture: eventmodeling/gwt-clauses-and-items/header-completion-comment]
[fixture: eventmodeling/gwt-clauses-and-items/header-directive-continuation]

通常の ER と requirement のスタイル単位は `property: value` とし、
スタイル同士はカンマと空白1個で区切ります。
プロパティと値の内容は、書かれたまま保ちますが、値の単語間の空白の連なりは、
空白 1 つで印字します。
続けて並ぶ値の間に規則 1 が与える空白です。
（[同じに描かれるスタイル](#同じに描かれるスタイル)を参照）。
単なる改行を結合する見出しでも、初回からこの空白にそろえます。
注釈類、複数行のスタイル値、セミコロンの影響がある行は既存の配置を保ちます。

[fixture: er/styles-and-classes/style-unit-padding]
[fixture: er/styles-and-classes/over-lines-joined]
[fixture: requirement/styles-and-classes/style-unit-padding]

## `;` を含む行

mermaid.js は、`style`、続いて空白をはさまずに `#` が後に続く `:`、
さらに `;` を含む行で、
最後の `;` を無視します（仕様の
[`style` 行と `classDef` 行](../../spec/docs/common.ja.md#style-行と-classdef-行)）。
この規則は行のテキストを読むので、文を区切る `;` を取り除いたり、
文を別の行に移したりすると、別の `;` が無視され、
ラベルやエンティティが変わることがあります。
`A[style:#x;];` のラベルは `style:` とエンティティ `#x;`、
`A[style:#x;]` のラベルは `style:#x` です。

[corpus fixture: common/entity-style-separator-ignored]
[corpus fixture: common/entity-style-label-semicolon-ignored]

どちらも受理されるので、変化は図にしか現れません。
そのため、文を区切る `;` と文の終わりの `;` 以外の `;` を含む行は、
規則が当てはまるかどうかにかかわらず、文を行に残し、`;` をその位置に残します。
規則はほかのトークンの間の空白を読まないので、そこは通常どおり整形します。
セミコロンの行の規則は、リンクの両側の隙間を読まないので、
セミコロンの位置を保ったまま、リンクの両側に空白 1 つを置き、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)を参照してください。

[fixture: flowchart/statements-one-per-line/line-with-semicolon-kept]
[fixture: flowchart/statements-one-per-line/compat-semicolon-in-label-without-style-kept]
[fixture: sequence/comments/semicolon-after-comment-kept]
[fixture: class/labels/semicolon-line-kept]
[fixture: state/descriptions-and-labels/semicolon-line-kept]

行の規則が無視する `;` の後ろの、行末までの空白は印字しません。
印字した行が、2 回目の整形が読む行と同じになるようにするためです。
木は、空白が `;` の後ろに続くとき、その `;` を文のテキストの内側に置き、
続かないとき、テキストの後ろに置きます。
テキストの末尾を削る規則は、前者では `;` の前の空白を残し、
後者では取り除きます。
そこで、テキストは `;` の後ろの空白がないものとして決めます。
`style fill:#f00 ;` の後ろに空白があるタイトルは、
空白がないときと同じく `style fill:#f00;` と印字します。
1 回目に空白を残し、2 回目に取り除くことはしません。
末尾を削るテキストが対象です。
timeline、journey、treeView、radar、use case、cynefin、info、pie、gitGraph、
packet、architecture、treemap、ishikawa の各図のテキストと、
Gantt 図のタイトルです。
Gantt 図のセクション名の末尾の空白を除くと、対象にするどの版でも描画が変わり、
`todayMarker` の末尾から除くと、対象にするどの版でも SVG が変わるため、
名前とマーカー（`section style:#x;y; ` と空白 1 つ）は、書かれたままです。
行の規則が無視しない `;` はテキストの一部で、前の空白とともに残ります。
空白の後ろの U+2028 や U+2029 はテキストの文字で、末尾を削る対象ではないので、
変わりません。

[fixture: timeline/statements-one-per-line/ignored-semicolon-trailing-space]
[fixture: timeline/statements-one-per-line/ignored-semicolon-trailing-tab]
[fixture: timeline/statements-one-per-line/ignored-semicolon-trailing-directive]
[fixture: timeline/statements-one-per-line/ignored-semicolon-trailing-event-space]
[fixture: timeline/statements-one-per-line/ignored-semicolon-trailing-event-directive]
[fixture: timeline/statements-one-per-line/nonignored-semicolon-trailing-space]
[fixture: journey/statements-one-per-line/ignored-semicolon-trailing-space-title]
[fixture: treeview/semicolons/ignored-semicolon-trailing-space]
[fixture: treeview/semicolons/ignored-semicolon-trailing-tab]
[fixture: treeview/semicolons/ignored-semicolon-trailing-directive]
[fixture: treeview/semicolons/ignored-semicolon-trailing-whole-value]
[fixture: treeview/semicolons/nonignored-semicolon-trailing-space]
[fixture: radar/semicolons/ignored-semicolon-trailing-space]
[fixture: radar/semicolons/ignored-semicolon-trailing-tab]
[fixture: radar/semicolons/nonignored-semicolon-trailing-space]
[fixture: usecase/statements-and-semicolons/ignored-semicolon-trailing-space]
[fixture: usecase/statements-and-semicolons/ignored-semicolon-trailing-tab]
[fixture: usecase/statements-and-semicolons/ignored-semicolon-trailing-directive]
[fixture: usecase/statements-and-semicolons/nonignored-semicolon-trailing-space]
[fixture: cynefin/semicolons/ignored-semicolon-trailing-space]
[fixture: info/semicolons/ignored-semicolon-trailing-space]
[fixture: pie/directives-and-semicolons/ignored-semicolon-trailing-space]
[fixture: ishikawa/line-rule-and-kept-lines/ignored-semicolon-trailing-space]
[fixture: ishikawa/line-rule-and-kept-lines/ignored-semicolon-trailing-tab]
[fixture: ishikawa/line-rule-and-kept-lines/ignored-semicolon-trailing-directive]
[fixture: ishikawa/line-rule-and-kept-lines/nonignored-semicolon-trailing-space]
[fixture: gantt/titles-and-sections/ignored-semicolon-trailing-section]
[fixture: gantt/titles-and-sections/ignored-semicolon-trailing-today-marker]
[test: ignored semicolon trailing blanks: pie/nbsp]
[test: ignored semicolon trailing blanks: pie/ideographic-space]
[test: ignored semicolon trailing blanks: pie/form-feed]
[test: ignored semicolon trailing blanks: timeline/ls]
[test: ignored semicolon trailing blanks: timeline/ps]
[test: ignored semicolon trailing blanks: pie/ls]
[test: ignored semicolon trailing blanks: pie/ps]
[test: ignored semicolon trailing blanks: treeview/ls]
[test: ignored semicolon trailing blanks: treeview/ps]

flowchart、swimlane、
agentflow の図の `classDef` と `style` を終わらせる `;` と、
treemap の `classDef` を終わらせる `;` は、
文の行で U+2028 または U+2029 が前にあり、
その `;` の行にコメント行が続くときは、間に指令の行があっても残します。
`;` がないと、文は mermaid.js が取り除くコメント行の後ろまで続き、
その後ろの文を取り込むからです。
コメント行の後ろがテキストの終わりのときは、何も続かないので、
文字と `;` の間に空白でもタブでもない空白があるときだけ、`;` を残します。
コメント行がその空白を取ってしまうからです。
[セミコロン](./flowchart.ja.md#セミコロン)と
[Semicolons](./treemap.ja.md#semicolons)を参照してください。
これらの文は、
その文字も残します（[スタイルの末尾の空白](#スタイルの末尾の空白)を参照）。
flowchart のスタイルで、残す終端の前の U+2028 を除くと 10.9.8 の図が変わるので、
文字を終端と一緒に残します。

[corpus fixture: flowchart/style-line-separator-semicolon-4e7b7434]
[corpus fixture: flowchart/gram-style-semicolon-ends-statement]

[fixture: flowchart/semicolons/style-terminator-comment-and-directive-controls]
[test: treemap style terminators kept after U+2028 and U+2029 before comments]
[test: treemap whitespace after U+2028 and U+2029 keeps the terminator before comments]
[test: treemap a comment line at the end of the text keeps the terminator after whitespace that is no space or tab]

ER の図は、その文字がなくても同じ図を描くので、コメント行の後ろに文が続き、
最初の U+2028 または U+2029 の後ろに U+2028、U+2029、空白、タブ、垂直タブ、
改ページしかないときは、`;` といっしょにそれらを削除します。
文字の前に空白があるときも同じです。
`style A fill: red` と印字し、コメント行とその後ろの文は残ります。
mermaid.js は、前に空白がないとき、
その文字を最後のスタイルのテキストに残すので、印字したテキストの Db は、
書かれたテキストの Db と、その文字の分だけ違います。
これは[スタイルの末尾の空白](#スタイルの末尾の空白)の種類の違いです。
テストは、これを除いて比べます。
詳しくは、
[スタイル文の末尾のセミコロン](./er.ja.md#スタイル文の末尾のセミコロン)
を参照してください。
文字の後ろにほかの空白があるときは、`;` を残します。
block 図はコメント行の後ろまで読み続けないので、`;` とその文字を削除し、
`classDef c fill: coral` と印字します。

[fixture: er/semicolons-at-the-end-of-a-style-statement/comment-and-directive-controls]
[test: block style terminators and U+2028 and U+2029 dropped before comments]
[test: ER whitespace before the character goes with the terminator]
[test: ER directive lines before a comment line]
[test: ER whitespace other than spaces and tabs after the character keeps the terminator]
[test: ER a comment line at the end of the text keeps the terminator after whitespace that is no space or tab]

class、state、ER、requirement、block、Venn、usecase の図では、
`classDef` 文か `style` 文を終える行末の `;` を削除します。
[flowchart 図](./flowchart.ja.md#セミコロン)と
[swimlane 図](./flowchart.ja.md#セミコロン)も文末の `;` を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
無視される終端は直前の空白と一緒に削除し、
その前にある閉じたディレクティブは残します。

[fixture: class/semicolons-at-the-end-of-a-style-statement/directive-before-terminator]
[fixture: state/semicolons-at-the-end-of-a-style-statement/directive-before-terminator]
[fixture: er/semicolons-at-the-end-of-a-style-statement/directive-before-terminator]
[fixture: requirement/semicolons-at-the-end-of-a-style-statement/directive-before-terminator]
[fixture: block/semicolons-at-the-end-of-a-style-statement/directive-before-terminator]
[fixture: venn/semicolons-at-the-end-of-a-style-statement/directive-before-terminator]
[fixture: usecase/semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

文に `#` がない ER では、最後のスタイルとの間に注釈類がない場合に、
終端の `;` の単位も削除します。

[fixture: er/semicolons-at-the-end-of-a-style-statement/unit-terminators]

treemap の `classDef` 文は、style があり同じ条件のとき、
`#` の有無にかかわらず終端の `;` の単位を削除します。
[決まり 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#セミコロン)が、文末の `;` を削除するためです。
`fill: #f00;` のように style の中にある `;` は、
除くと対象にするどの版でも図が変わるため、残します。

[fixture: treemap/semicolons/class-terminator-dropped]
[fixture: treemap/semicolons/class-terminator-directive-kept]
[fixture: treemap/semicolons/class-terminator-entity-kept]

state のスタイル文と block の `classDef` 文では、最後のスタイルの末尾の `;` が、
そのスタイルで唯一のセミコロンで、前に空白以外のテキストがある場合に削除します。
[flowchart 図](./flowchart.ja.md#セミコロン)と
[swimlane 図](./flowchart.ja.md#セミコロン)も文末の `;` を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
ほかのスタイルのセミコロンは、削除で描画が変わる形で残します。

[fixture: er/semicolons-at-the-end-of-a-style-statement/unit-terminators]
[fixture: er/semicolons-at-the-end-of-a-style-statement/directive-before-unit-kept]
[fixture: state/semicolons-at-the-end-of-a-style-statement/style-text-terminators]
[fixture: state/semicolons-at-the-end-of-a-style-statement/style-text-kept]
[fixture: block/semicolons-at-the-end-of-a-style-statement/classdef-text-terminators]
[fixture: block/semicolons-at-the-end-of-a-style-statement/style-text-kept]
[fixture: requirement/semicolons-at-the-end-of-a-style-statement/style-text-kept]

## `;` が終わらせる行

`;` は、行がどこで終わるか、
そして行の規則が無視する `;`（[`;` を含む行](#-を含む行)を参照）のときは、
どの `;` が無視されるかを決めています。
規則は `;` を、mermaid.js が読む前に本文から取り除き、
閉じていないディレクティブの走査は、引数の後の空白を、行送りも含めて取り、
`;` がそれを止めます。
行の上の `;` を落とすと、その 2 つのどちらかが変わるときは、すべての図種で、
行を、行の上にある文ごと、書かれたまま印字します。
次のものがある行です。

- 空白だけを挟んで、閉じていないディレクティブの後にある `;`。
  そのようなディレクティブの走査は、引数の後の空白を、行送りも含めて取り、
  `;` がそれを止めます。
  `%%{wrap foo;` と次の行 `participant D` は、
  `;` でディレクティブが終わりますが、`;` がないと、行送りと次の行まで、
  ディレクティブが取ります。

  [fixture: sequence/statements-one-per-line/compat-unclosed-directive-semicolon-kept]
  [fixture: flowchart/statements-one-per-line/compat-unclosed-directive-semicolon-kept]
  [fixture: state/statements-one-per-line/compat-unclosed-directive-semicolon-kept]
  [corpus fixture: sequence/ignored-semicolon-after-directive-06349fee]
  [corpus fixture: common/directive-word-argument-unclosed-next-line]

  `%%{init: {}`、U+2029、`;` も同じです（引数は U+2029 の手前で止まり、
  ディレクティブは U+2029 を空白として取ります）。

  [corpus fixture: flowchart/ignored-semicolon-after-directive-530d2c05]

- 空白とディレクティブだけを挟んで、別の `;` に接している、
  行の規則が無視する `;`。
  ディレクティブが先に取り除かれるので、規則にとって 2 つは隣り合い、
  規則が無視するのは行の最後の `;` だけです。
  最後の `;` を落とすと、その前の `;` が無視されるものになり、
  ディレクティブの後に `;;` があるメッセージのテキスト `style:#x` が、
  `style:` に変わります。

  [fixture: sequence/statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]
  [fixture: flowchart/statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]
  [fixture: state/statements-one-per-line/compat-ignored-semicolon-next-to-semicolon-kept]

- 行の規則が無視する `;` と、その後の U+2028 か U+2029。
  行の規則は、その文字の手前までを行として読むので、文字はそのまま残します。
  空白にすると、行が別の所で終わります。
  flowchart の `Z[style:#x];`、U+2029、`;` は、`Z[style:#x]; ;` になり、
  最後の `;` が別の `;` になります。

  [corpus fixture: flowchart/ignored-semicolon-after-directive-5072803f]

閉じたディレクティブの後の、ほかの `;` がない `;` は、
落としても何も変わらないので、落とします。
[flowchart 図](./flowchart.ja.md#セミコロン)と
[swimlane 図](./flowchart.ja.md#セミコロン)では、文末の `;` を削除するこの形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
この節が扱うほかの図種では、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
flowchart 図と swimlane 図を前例として、この形を与えます。
`A-->B %%{init: {}}%% ;` は `A --> B %%{init: {}}%%` と印字します。

[fixture: flowchart/semicolons/closed-directive-formatted]
[fixture: sequence/statements-one-per-line/compat-closed-directive-semicolon-dropped]

上のスタイルの終端にも同じ保護が適用されます。
セミコロンの削除で、閉じていないディレクティブの停止位置は変えません。
`style A fill:#f00;;` の最後の `;` を除くと、
対象にするどの版でも図が変わります。

[fixture: class/semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]
[fixture: state/semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-kept]

sequence 図で、
空白を読まない単位（participant のデータブロックか `autonumber`）で終わる文は、
その後のディレクティブに続く `;` を残し、行に U+2028 か U+2029 があるときは、
行を書かれたまま印字します。
その文字は、単位を終える `}` の後の空白として読まれませんが、
通常の空白 1 文字は読まれます。

[fixture: sequence/statements-one-per-line/data-block-directive-kept]
[fixture: sequence/statements-one-per-line/autonumber-directive-kept]

`participant Z@{ ... }%%{init: {}}%%`、U+2029、`;` は受理され、
U+2029 を空白にすると拒否されます。

[corpus fixture: sequence/ignored-semicolon-after-directive-5689c99a]

行の規則が無視する `;` と、その後の U+2028 か U+2029 も同じで、
文を終える `;` は後の行にあってもかまいません。
行は、そうした `;` の最後まで、書かれたまま印字します。
`participant Z@{ "style": "x:#y" };`、U+2028、改行、`;` は受理され、
2 つ目の `;` がないと、行末の空白が改行を隠すので、拒否されます。

[corpus fixture: sequence/ignored-semicolon-then-separator-line-1902f8c5]

ER 図では、そのような行にある、複数行の属性ブロックを持つ実体は、
ブロックとして印字し、行の単位の間の空白は通常どおり整形します。
[属性ブロック](./er.ja.md#属性ブロック)を参照してください。
`"style:#x" ;`、U+2028、` A {`、改行、`}` は、`"style:#x"; `、U+2028、
` A { }` になります。
波括弧の間に属性があるときは、行は ` A {` で終わります。
セミコロンと U+2028 や U+2029 は、行の規則が読む位置に残し、
ほかの印の隣の通常の空白は、その位置を変えません。
ER の属性ブロックの開始波括弧の前を空白 1 つにし、セミコロンの前の空白を除き、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。

[test: an empty attribute block over several lines after a semicolon that the line rule ignores and U+2028]
[test: an attribute block over several lines after a semicolon that the line rule ignores and U+2028]

[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)を参照してください。

## 閉じていないディレクティブがつなぐ行

閉じていないディレクティブの引数の後の空白は、行送りも含めて、
ディレクティブと一緒に取られます（仕様の
[ディレクティブの位置](../../spec/docs/common.ja.md#ディレクティブの位置) ）。
そのため、次の行は、コメント行の後と同じく、
ディレクティブの行の続きになります（詳しくは、
[U+2028 か U+2029 の後のコメント行](#u2028-か-u2029-の後のコメント行) を参照）。
その行は、その上にあるものごと、書かれたまま印字します。
そのために `;` は要りません。

[fixture: flowchart/directives/compat-unclosed-directive-joins-next-line]
[fixture: sequence/statements-one-per-line/compat-unclosed-directive-joins-line]
[fixture: state/statements-one-per-line/compat-unclosed-directive-joins-next-line]
[fixture: class/directives/compat-unclosed-directive-joins-next-line]
[corpus fixture: common/directive-word-argument-unclosed-next-line]

`participant A@{ "style": "x:#y" };participant C%%{init: {}`、行送り、U+2029、
`;participant D` は、行の規則にとって 1 行で、`participant C` を別の行に移すと、
その `;` は無視されなくなります。

[corpus fixture: sequence/ignored-semicolon-after-directive-435fa018]

class 図と state 図では、その行送りの後の文は、その段の字下げをせず、
書かれたまま残します。
`state S {%%{wrap foo`、空行、`A` は、空行と `A` がその位置に残ります。

[fixture: state/composite-states/compat-unclosed-directive-joins-body-line]
[fixture: class/member-bodies/compat-unclosed-directive-joins-body-line]

同じ行の空白も、ディレクティブと一緒に取られ、語の引数を終わらせます。
`%%{x: w B` の引数は `w` で、`B` は図に残ります。
`%%{x: wB` の引数は `wB` です。
木ではその空白をディレクティブの外に残しますが、
印字するときはディレクティブの一部として読み、書かれたまま印字します。
語の引数の後ろの空白を除くと、対象にするどの版でも図が変わるためです。
ER 図の `"style:#x" end; %%{x: w B` は、書かれたまま残ります。

[fixture: er/directives/unclosed-directive-argument-then-text-kept]

そのような行にある ER の実体が複数行の属性ブロックを持つときは、
ブロックとして印字します（[属性ブロック](./er.ja.md#属性ブロック)を参照）。
`%%{wrap foo`、改行、`A {`、改行、`}` は、`%%{wrap foo`、改行、
`A { }` になります。

[fixture: er/attribute-blocks/written-line-unclosed-directive]

`init` のような自由なテキストの引数を持ち、`}%%` で閉じないディレクティブは、
次の U+2028 か U+2029 まで（下を参照）、
それがなければテキストの終わりまで続きます（仕様の
[ディレクティブの位置](../../spec/docs/common.ja.md#ディレクティブの位置)）。
そのため、そこまでのその後のすべてが、
ディレクティブの一部として書かれたまま残ります。
`A --> B %%{init: {};` はディレクティブまでを整形し、その後の行はそのままです。
`%%{wrap foo;` のように語を引数とするディレクティブは、その語で終わり、
その後の行は整形します。

[fixture: flowchart/directives/unclosed-free-text-takes-the-rest]
[fixture: flowchart/directives/unclosed-word-argument-stops-after-word]

どの図種の説明ブロック `accDescr { ... }` でも、
そのようなディレクティブの行に乗るものは、書かれたまま残します。
`a` の行、`%%{x` の行、`b` の行、`}` の行が続くときは、引数は `b` で、
`}` はディレクティブの行に乗ります。
`%%{x` の行の次が `}` の行のときは、`}` は語ではないので、
引数は自由なテキストになり、`}` と、
その後ろの次の U+2028 か U+2029 までのテキスト、
それがなければテキストの残りを取り込みます。
そのため、ブロックは閉じません。
flowchart、swimlane、agentflow、sequence、state、xychart は、
説明が空のブロックとして読み、
treeView は `accDescr {` をノードの名前として読み、ほかの図種は拒否します。
整形器は、`}` がディレクティブの行に乗るときは、
開く行より後のブロックの行をすべて書かれたまま残します。
ディレクティブが `}` を取り込むときは、ディレクティブの行を文の段に印字し、
agentflow はブロックを書かれたまま残します。

[fixture: er/accessibility-statements/unclosed-directive-line-at-the-start]
[fixture: er/accessibility-statements/unclosed-directive-line-among-the-text]
[fixture: er/accessibility-statements/unclosed-directive-line-before-the-closer-kept]
[fixture: flowchart/directives/compat-unclosed-directive-takes-the-closer]
[fixture: flowchart/directives/swimlane-compat-unclosed-directive-takes-the-closer]
[fixture: agentflow/directives/compat-unclosed-directive-takes-the-closer-kept]
[fixture: sequence/directives/compat-unclosed-directive-takes-the-closer]
[fixture: state/directives/compat-unclosed-directive-takes-the-closer]
[fixture: xychart/directives/compat-unclosed-directive-takes-the-closer]

自由なテキストの引数の後では、U+2028 か U+2029 を含む空白は、
ディレクティブがどこにあっても、ディレクティブと一緒に、書かれたまま印字します。
namespace の中で `class A%%{init: {}` の後の U+2028 を空白にすると、
対象にするどの版でも変更後の形が拒否されるためです。
引数の自由なテキストは、その文字の手前で止まります。
その文字は、自由なテキストにとって空白ではなく、ディレクティブは、
その後の空白を取ります。
文字を空白にすると、引数がその先に届き、続く文を、
次の `}%%` かテキストの終わりまで取ってしまいます。
`class A%%{init: {}`、空白、U+2028、`class D`、`class B` は、
クラス `AclassD` と `B` を宣言し、U+2028 を空白にすると、`A` だけになります。

[corpus fixture: class/unclosed-directive-separator-whitespace-5cfdfca6]

語の引数の後では、行の終わりにある U+2028 か U+2029 を書かれたまま印字します。

[test: U+2028 after a directive that is not closed]
[test: U+2029 after a directive that is not closed]
[test: U+2028 after a directive that is not closed, before two lines]

## 行の規則が文の値の前で無視する `;`

mermaid.js の行の規則は、規則の条件となる部分と `;` がそれぞれどの文にあっても、
テキストの行全体に適用されます（仕様の
[`style` 行と `classDef` 行](../../spec/docs/common.ja.md#style-行と-classdef-行)）。
`accDescr {style:#x} accTitle:;` は、
説明ブロックの `style:#x` によって `;` が無視される行です。
行末の `;` は、文を区切るものと同じように取り除きます。
この形は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
しかし、`accTitle:` と次の行の `T` のように、`;` を含む文が、
その行の後に文自身の値を持って続く場合、その `;` は文末ではないので、
印字処理は取り除きません。
規則の条件となる部分と `;` を同じ行に残します。
`;` が条件となる部分から離れるため、文を 1 行ずつに分けたり、
説明ブロックをコロンの形にしたりしません。
値は、その文の通常の印字規則に従って、つなぐかそのまま残します。
ブロックの行の後に続く、文からなる本文や、文を閉じる語（`end`）は、
そのような値ではありません。

[fixture: flowchart/semicolons/ignored-semicolon-before-value-on-next-line-kept]
[fixture: sequence/multi-line-statements/ignored-semicolon-before-value-on-next-line-kept]
[fixture: agentflow/semicolons/ignored-semicolon-before-value-on-next-line-kept]
[fixture: requirement/multi-line-statements/ignored-semicolon-before-name-on-next-line-kept]
[fixture: xychart/multi-line-statements/ignored-semicolon-before-values-on-next-line-kept]
[fixture: block/multi-line-statements/ignored-semicolon-before-value-on-next-line-kept]

ER 図と requirement 図は、`accTitle` が 1 桁目にない場合、
`accTitle: direction LR` を方向の行として読むので、
そこでテキストを `:` の後につなげると図が変わります。
そのため、その文は書かれたまま残します。

[fixture: er/accessibility-statements/ignored-semicolon-before-direction-text-kept]
[fixture: requirement/accessibility-statements/ignored-semicolon-before-direction-text-kept]

## 最も古い版が末尾まで読むアクセシビリティの行

固定した pie と gitGraph の文法は、
`accTitle:` と `accDescr:` の値を `%%` の前か行末で終え、
その後ろをコメントか次の文として読みます。
対象にする版のうち最も古い版は、jison で作った字句解析器で両方を読みます。
その規則は、値の前に `accTitle`、`\s*`、`:`、`\s*` を取るので、
次のようになります。

- 空の `:` の後の空白は改行を越え、
  mermaid.js が先に取り除く空行・コメント・ディレクティブの後の次の文が、
  値になります。
  `accTitle:` と次の行の `"A":1` は、title `"A":1` です。
  その文は書かれたままにします。
  コロンの後に空白を足すと、
  10.9.8 でアクセシビリティのテキストが変わるためです。
  （そうでなければ行のコロンは `"A": 1` と印字されます）。
  値の後ろの同じ行の文は、そうした文ではありません。
- 値の後の `%%` は本文の一部なので、`accTitle` では前の空白を残します。
  `accTitle` の連なりは、ブラウザがツールチップとして表示するので、
  書かれたまま残します（`accTitle: Value   %% note`）。
  `%%` の前にディレクティブがあっても同じです。
  閉じていないディレクティブでも、その空白は、ディレクティブと一緒に取られます。
  例は `accTitle: Value   %%{x: w  %% note` です。
  ブロックの `}` の後のコメントは、ブロックの形を残します。
  コロンの形 `accDescr: a %% c` の説明は `a %% c` で、
  ブロックの説明は `a` だからです。
- `%%{` の後ろに、空白を除いて語の文字が続かないもの（`%%{}%%`、`%%{ }%%`、
  `%%{-}%%`）は、その版ではディレクティブではありません。
  その版は、語の文字が続く所だけをディレクティブとして取り除きます。
  固定した文法と後の版は、それを独立したディレクティブとして隠します。
  その版は、
  値の後のそうした `%%{}%%` を `%%` と同じようにテキストとして読むので、
  `accTitle: Value   %%{}%%` の title は `Value   %%{}%%` です。
  そのため、`accTitle` では前の空白を残します。
  その前に、その版が取り除くディレクティブがあるときも同じです。
  例は `accTitle: Value   %%{x}%%   %%{}%%` です。
  後ろにコメントが続くときも同じです。
  `accDescr:` の行と pie 図の title では、その前の空白とタブは同じに描かれ、
  空白でもタブでもない空白文字は、
  `%%` の前と同じにその場に残ります（次の項目）。
- 値の後の `%%` の前の、空白でもタブでもない空白文字は、
  `accDescr:` の行と pie 図の title では、本文の一部として描かれ、
  後の版はそれを取り除きます。
  そこの空白とタブは、同じに描かれます（`accDescr: Value`、改行しない空白、
  `%% note`）。
  同じ版は gitGraph の `title` を拒否するので、
  そこでは `%%` の前の空白に左右されるものがありません。

固定した文法の、ほかの図種には、そうした版がありません。

[fixture: pie/accessibility-lines/a11y-next-join-kept]
[fixture: pie/accessibility-lines/a11y-next-section]
[fixture: pie/accessibility-lines/accessibility-next-trivia]
[fixture: pie/accessibility-lines/acc-value-after-blank-and-directive-kept]
[fixture: pie/accessibility-lines/acc-value-with-value-then-row-split]
[fixture: pie/accessibility-lines/acc-title-percent-gap-kept]
[fixture: pie/description-blocks/block-then-comment]
[fixture: gitgraph/title-and-common-values/acc-value-on-next-line-kept]
[fixture: gitgraph/title-and-common-values/acc-title-percent-gap-kept]
[fixture: pie/accessibility-lines/acc-title-unclosed-directive-then-comment-kept]
[fixture: gitgraph/title-and-common-values/acc-title-unclosed-directive-then-comment-kept]
[fixture: gitgraph/title-and-common-values/block-then-comment-kept]
[fixture: pie/accessibility-lines/acc-title-empty-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-empty-directive-tab-kept]
[fixture: pie/accessibility-lines/acc-title-spaced-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-punctuation-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-empty-directive-then-comment-gap-kept]
[fixture: pie/accessibility-lines/acc-title-directive-then-empty-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-unclosed-empty-directive-gap-kept]
[fixture: pie/accessibility-lines/acc-title-empty-directive-no-final-newline-gap-kept]
[fixture: pie/accessibility-lines/acc-title-spaced-word-directive-gap-printed]
[fixture: gitgraph/title-and-common-values/acc-title-unclosed-empty-directive-gap-kept]
[fixture: gitgraph/title-and-common-values/acc-title-empty-directive-no-final-newline-gap-kept]
[fixture: pie/accessibility-lines/acc-descr-empty-directive-gap-printed]
[fixture: pie/title/title-empty-directive-gap-printed]
[fixture: gitgraph/title-and-common-values/acc-title-empty-directive-gap-kept]
[fixture: gitgraph/title-and-common-values/acc-descr-empty-directive-gap-printed]
[test: a whitespace character that is no space or tab before an empty directive after the title of a pie chart]
[test: a whitespace character that is no space or tab before an empty directive after the accTitle line of a pie chart]
[test: a whitespace character that is no space or tab before an empty directive after the accDescr line of a pie chart]
[test: a whitespace character that is no space or tab before an empty directive after the accTitle line of a gitGraph]
[test: a whitespace character that is no space or tab before an empty directive after the accDescr line of a gitGraph]
[test: a whitespace character that is no space or tab before a comment after the title of a pie chart]
[test: a whitespace character that is no space or tab before a comment after the accDescr line of a pie chart]
[test: a whitespace character that is no space or tab before a comment after the accDescr line of a gitGraph]
[test: a no-break space before a comment after the title of a gitGraph]

## 方向のテキストを含む行

mermaid.js は、行の中で単位が始まる最初の位置で、
空白より先に方向の行を試します（仕様の
[文の文脈](../../spec/docs/diagrams/flowchart.ja.md#文の文脈)）。
そのため、`direction`、空白、方向の値をどこかに含む行は、
字下げされていると方向の文になりますが、
同じ行が 1 桁目から始まると別の読み方になることがあります。
`accTitle: t;direction TB` はアクセシビリティのタイトルです。

[fixture: flowchart/indentation/compat-direction-text-indented]
[corpus fixture: flowchart/lex-direction-line-acc-title-column-zero]
[corpus fixture: flowchart/lex-direction-line-acc-title-indented]

方向の文ではないそうした行は、字下げも含めて書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従い、
Prettier が `if(a){b();}` の `b();` を字下げするのと同じく字下げすると、
対象にするどの版でも方向の文になり、アクセシビリティの説明が消えるため、
書かれた列を保ちます。

[fixture: flowchart/indentation/direction-text-kept]
[fixture: flowchart/indentation/direction-text-with-directive-kept]

mermaid.js は字句解析器がテキストを読む前にディレクティブを除くので、
ディレクティブが分割する
`direction`（`accDescr: direc%%{init: {}}%%tion RL`）も、方向のテキストです。
flowchart と swimlane の図の、ブロック内かコロンの後の説明、タイトル、`;` の後、
サブグラフ内でも同じです。

[fixture: flowchart/indentation/direction-text-split-by-a-directive-kept]
[fixture: flowchart/indentation/swimlane-direction-text-split-by-a-directive-kept]

mermaid.js は、字句解析器がテキストを読む前に、コメント行と、
行の規則が無視する `;` も除きます。
そのため、そうした `;` が分割する `direction` も、方向のテキストです。
例は `accTitle:style:#x,direc;tion TB` です。
値がコメント行の後の行にある `direction` も同じです。
例は `accTitle:direction`、コメント行、`TB` です。
flowchart と ER 図で同じです。
[字下げ](./flowchart.ja.md#字下げ)を参照してください。

[fixture: flowchart/indentation/direction-text-split-by-ignored-semicolon-kept]
[fixture: flowchart/indentation/direction-text-value-after-comment-line-kept]
[fixture: er/indentation/direction-text-split-by-ignored-semicolon-kept]

印字器が 1 行に保つ行で、先頭の桁から中身のある説明ブロックで始まり、
同じ区間のブロックの後ろに direction の文がある行は、字下げも元のまま保ちます。
先頭の桁では `accDescr {D;} direction TB;` はブロック `D;` とそのあとの
direction 行ですが、
字下げすると最初の空白文字から始まる direction 行がブロックごと読み、
図の説明は空になります。
行の文は通常の規則で印字します。
中身のないブロックは、字下げがあってもなくても同じ空の説明を読みます。
印字器が分ける行は、文を別々の行に印字します。
改行、U+2028、U+2029 で終わる部分は別の区間で、
direction 行はそれより前へは届きません。
この規則はどれも桁を保ちません。

[fixture: flowchart/indentation/joined-direction-column-zero]
[fixture: flowchart/indentation/joined-direction-end-of-text]
[fixture: flowchart/indentation/swimlane-joined-direction-end-of-text]
[fixture: agentflow/direction/joined-direction-end-of-text]
[fixture: flowchart/indentation/swimlane-joined-direction-column-zero]
[fixture: flowchart/indentation/joined-direction-separators-and-trivia]
[fixture: flowchart/indentation/unclosed-directive-before-direction]
[fixture: flowchart/indentation/split-direction-after-description]
[fixture: flowchart/indentation/empty-description-before-direction-control]
[fixture: flowchart/indentation/whitespace-description-before-direction-control]
[fixture: agentflow/direction/joined-direction-column-zero]
[fixture: agentflow/direction/split-direction-after-description]
[fixture: agentflow/direction/unclosed-directive-before-direction]
[test: flowchart direction after a U+2028 and a joined comment line]
[test: agentflow direction after a U+2029 and a comment line]

flowchart本文は共有の意味を持つ字下げの下限を使い、
`tabWidth: 0`でも1段に最低1つの空白を置きます。
字下げを落とすと、対象にするどの版でもアクセシビリティのテキストが変わります。

[fixture: flowchart/indentation/zero-direction-description-subgraph]
[fixture: flowchart/indentation/zero-direction-title]
[fixture: flowchart/indentation/zero-direction-title-tab]
[fixture: flowchart/indentation/zero-direction-description-block]
[fixture: flowchart/indentation/zero-direction-title-prefix]
[fixture: flowchart/indentation/zero-direction-directive]
[fixture: flowchart/indentation/zero-direction-style-prefix]

同じ下限を、幅0で読みが変わる [mindmap](./mindmap.ja.md#インデント)、
[kanban](./kanban.ja.md#インデント)、[Venn](./venn.ja.md#indentation)、
[Ishikawa](./ishikawa.ja.md#indentation)、
[Agentflow](./agentflow.ja.md#indentation)、[class](./class.ja.md#字下げ)、
[YAML](#フロントマター)でも使います。

## 数か `title` の送り元からの sequence のメッセージ

sequence のメッセージは、矢印の両側に空白を 1 つずつ置きます。
ただし、送り元が、後に空白が続くと別の単位として読まれる id のときは除きます。
1 つは数で、`1->>2: x` の `1 ->>2: x` は拒否されます。
もう 1 つは大文字小文字によらない `title` で、
`title->>B: x` の `title ->> B: x` はタイトルです（仕様の
[文の文脈](../../spec/docs/diagrams/sequence.ja.md#文の文脈)）。
そうしたメッセージは、矢印の両側を接したままにします。
対象の版は、どれも数の矢印の前の空白を拒否し、
`title` の矢印の前の空白は別の図に描きます。
矢印の後だけの空白は、受け付けられ、同じに描かれますが、印字しません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
2 つのものの間にある印に両側の空白を与え、片側だけの空白は与えないからです。
[矢印の前後の空白](./sequence.ja.md#矢印の前後の空白)を参照してください。

[fixture: sequence/arrow-spacing/touching-before-read-otherwise-kept]

## central 接続のある sequence のメッセージ

sequence のメッセージの `()`（`A () ->> () B`）の前後の空白は、
接していれば接したまま、空いていれば空白 1 つで、書かれたままにします。
sequence 図で対象にする版の一部には中央接続がなく、
`()` を隣の名前の一部として読むので、`A ()` と `A()` は別の名前、
`A ->> () x` と `A ->> ()x` は別の宛先です。
`()` の前後の空白の有無だけが違うテキスト（`A () ->> B` と `A() ->> B`、
`A ->> () x` と `A ->> ()x`、`()` の隣にディレクティブがある同じ形）を、
sequence 図で対象にする版で描くと、一部は異なって描き、
ほかの版は同じに描きました。
有効化の `+` と `-` は対象外で、その前後の空白の有無は、
sequence 図で対象にする版のすべてで同じに描かれました。
`<<->>` と `<<-->>` の前の空白も、書かれたまま残します。
対象にする版の一部にはこの矢印がなく、前の名前の一部として `<<` を読むので、
`Alice<<->>Bob` と `Alice <<->> Bob` は、それらの版では異なって描かれ、
ほかの版では同じに描かれました。
残す版は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の表にあります。
`()` の後でも同じです。
それらの版が読む名前は id から `<<` まで続くので、
`()` と `<<` の間の空白は名前の一部です。
`A ()   <<->> B` は書かれたまま残し、
その空白にディレクティブがあっても同じです。
矢印の後の空白は、どの版でも問題になりません。
[矢印の前後の空白](./sequence.ja.md#矢印の前後の空白)を参照してください。

[fixture: sequence/arrow-spacing/parentheses-then-bidirectional-arrow-gap-kept]
[fixture: sequence/arrow-spacing/bidirectional-arrow-gap-before-kept]
[fixture: sequence/arrow-spacing/parentheses-touching]
[fixture: sequence/arrow-spacing/touching-beside-directive]
[fixture: sequence/arrow-spacing/touching-between-semicolons]
[fixture: sequence/arrow-spacing/touching-after-blank-lines]
[fixture: sequence/arrow-spacing/touching-over-line-breaks-joined]
[fixture: sequence/arrow-spacing/touching-with-comment-line-kept]
[fixture: sequence/arrow-spacing/minus-before-arrow-like-target-spaced]
[corpus fixture: sequence/spec-sequence-diagram-c8d8bf08]

## 複数行の sequence の文

sequence 図では、改行の前に空白があると、文は次の行に続きます。
そうした文は 1 行にまとめて印字します。

[fixture: sequence/multi-line-statements/joined]

そのような隙間は、改行をいくつ含んでも、
字句解析器にとって 1 つの空白の連なりです。
詳しくは [複数行の文](./sequence.ja.md#複数行の文) を参照してください。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、それに、
同じ種類の記号の横に Prettier が印字する空白を与えます。
Prettier は、2 行に書かれたその隙間を 1 行に印字します。
`x = a +`、改行、`b` は `x = a + b;` に、`typeof`、改行、`z` は `typeof z;` に、
CSS の `margin: 1px`、改行、`2px` は `margin: 1px 2px;` になります。
そのため、矢印の横（`Alice ->>` と `Bob: hi`）、
コンマの後（`note over A,` と `B : y`）、
取るものの前のキーワードの後（`Note` と `right of Bob`、
`create` と `participant Carol`、`autonumber` と `3`）、
続く値の間（`3` と `4`）には、空白 1 つを置きます。

[fixture: sequence/multi-line-statements/joined]
[fixture: sequence/multi-line-statements/more-lines-joined]

コメントかディレクティブを含むものは、
1 行にすると対象にするどの版でも拒否されるため、改行を残し、
構造の続きの行と間のコメントやディレクティブの行を、文より 1 段深く置きます。
各隙間の最初の改行の前の空白は、
除くと対象にするどの版でも拒否されるため保ちます。

[fixture: sequence/multi-line-statements/comment-inside-kept]

`title` と本文の間にコメント行があるタイトルは、値に属する字下げも含め、
全体を原文のまま残します。
コメント行は mermaid.js がテキストを読む前に取り除かれるので、
その次の行がタイトルになります。
[複数行の文](./sequence.ja.md#複数行の文)を参照してください。

[fixture: sequence/title/comment-line-kept]

## コメントの後の空白だけの行

class 図では、文の後のコメントで終わる行の直後の、空白だけの行は、
空白 1 つの行として印字します。
ほかの空行は、空白なしで印字します。

[fixture: class/comments/whitespace-line-kept]
[fixture: class/comments/whitespace-line-after-header-comment-kept]
[fixture: class/comments/compat-whitespace-line-after-comment-line]
[fixture: class/comments/compat-comment-then-empty-lines]
[corpus fixture: class/lex-comment-then-spaces-line]
[corpus fixture: class/div-comment-then-empty-line]

mermaid.js は、そうしたコメントの後の改行をコメントの一部として読み、
次の行をコメントのある文の一部として読みます。
ただし、間に空白だけの行があるときは、
別です（[後の改行を取り込むコメント](#後の改行を取り込むコメント) を参照）。
`A --> B %% c`、空白 2 つの行、`A : +int age` は関係とメンバーで、
空白がなければ A から `BA` への関係です。
行末の空白を消すエディターは、その空白も消し、
すると mermaid.js は図を違うものとして読みます。
[コメント](./class.ja.md#コメント)を参照してください。

## class のラベルとメンバーの行

class の属性と注釈は、可視性の印の後の空白や注釈内の余白を除くと、
対象にするどの版でも、12.0.0 と 12.3.0 のレイアウト `dagre` でも、
描画が変わるため、原文を保ちます。
メソッドの各値は、可視性の印の後の空白を除くと、11.7.0、11.17.2、12.0.0、
12.3.0 と、12.0.0 と 12.3.0 のレイアウト `dagre` で描画が変わるため、
原文を保ちます。
ジェネリック型は、2 つの `~` の間の空白を除くと、対象にするどの版でも、
12.0.0 と 12.3.0 のレイアウト `dagre` でも、描画が変わるため、原文を保ちます。
通常のメソッドでは丸括弧の周囲の余白を取り除き、
空でない戻り型の前を空白1個にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、これらの隙間を与えます。
`(` の前と丸括弧の内側には空白を置かず、
Prettier は `f (  a  )` を `f(a);` と印字します。
丸括弧と戻り型は並んで続く値で、その間には空白 1 つを置き、
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
注釈類、無視されたテキスト、行区切り、
セミコロンの保護があるメソッドは原文を保ちます。

[fixture: class/member-lines/method-padding]
[fixture: class/member-lines/method-values-and-classifiers-runs-kept]
[fixture: class/member-lines/method-trivia-and-semicolon-kept]
[fixture: class/member-lines/runs-kept] [fixture: class/generic-types/kept]

空白だけのラベルは、行末の、`:` の後の空白を残します。
数える版のすべてが、
コロンの後ろに何もない `A --> B :` と `A :` を拒否するからです。
`A --> B : ` は空の題を持ち、`A --> B` は題を持ちません。

[fixture: class/labels/blank-kept]

`;` を含む行では、ラベルの `:` の後に空白があるかどうかを書かれたまま残します。
mermaid.js の行単位の規則は、`:` の直後から `#` までのテキストを読むからです。
[ラベル](./class.ja.md#ラベル)と[メンバーの行](./class.ja.md#メンバーの行)
を参照してください。

[fixture: class/labels/semicolon-line-kept]

## 閉じていないバッククォートの名前

閉じていないバッククォートの名前は、末尾の空白と改行を含めて、
テキストの終わりまで続きます。
テキストの終わりまで書かれたまま印字し、後に改行を足しません。
[閉じていないバッククォートの名前](./class.ja.md#閉じていないバッククォートの名前)
を参照してください。

[fixture: class/unclosed-backquoted-names/kept]

## 説明ブロックの字下げ

通常の `accDescr` と開始の `{` の間には、空ブロックでも空白を1個置きます。
本文を変えず、Prettier が `{` の前に印字する空白にするためです。
内側の接触と注釈類はそれぞれの規則を保ちます。

[fixture: info/description-blocks/block-gap-presence]
[fixture: flowchart/accessibility-lines/empty-block-touching-keyword]

通常の閉じた複数行の `accDescr` 本文は文の継続行の字下げを使い、
独立した `}` は文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
開始の `{` が文と同じ行にある場合に、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。
mermaid.js は説明から行送り後の字下げを除きます。
それ以外の文字、改行、行末の空白、ディレクティブの内容は保ちます。
2 行の `accDescr` 本文では、mermaid.js が行の間の改行を説明の値に保存し、
[コロンの後の説明](./compatibility.ja.md#1-行の説明ブロック) は 1 行です。
本文の改行を残します。
引用符付きの文字列と不透明なデータブロックは、それぞれの値の保持規則に従います。

[corpus fixture: flowchart/db-acc-descr-block-two-lines-alone]

[fixture: flowchart/multi-line-values/accdescr-block-kept]

本文が `{` の次の行以降で始まる場合は、本文の列を原文のまま保つときも、
`{` とその改行の間の空白を落とします。
`accDescr { ` の後に改行が続くときは、`accDescr {` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)の表の行「行末」が、
`{` の行の行末に空白を残さないためです。
`{` の後のコメントやディレクティブは残し、その前の隙間は、
[トークンの間のディレクティブ](#トークンの間のディレクティブ)に従います。
ここでは、空白の連続やタブを空白 1 つにします。
行末のディレクティブの後の空白は、`{` の後の空白と同じく落とします。
コメントの後の空白は残します。
コメントの後の no-break space と U+3000 も、書かれたまま残します。
flowchart、agentflow、C4、use case、class は、
`{` の後の `%% c` を説明のテキストとして読むので、その文字は説明の一部で、
数えるどの版も、それがあると説明を違って描くからです。
pie が同じに読むのは、数える版の一部です。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
treeView ではコメントの後の空白を書かれたまま残します。
mermaid.js は、説明を読む前にディレクティブを除き、
残る空白を開始波括弧と一緒に読みます。
開始行のディレクティブの後の空白は、ディレクティブにも説明にも属さないので、
行末の空白として除き、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
この形を与えます。
`{` の後のディレクティブは `{` の行に残します。
`{` の行にある本文は、ほかのトークンと同じように空白を整えます。
これは、このブロックを持つすべての図種に適用します。
flowchart では、U+2028 や U+2029 を含む開始行は書かれたまま残します。

[fixture: flowchart/multi-line-values/accdescr-block-opener-whitespace-dropped]
[fixture: flowchart/multi-line-values/accdescr-block-opener-tab-dropped]
[fixture: flowchart/multi-line-values/accdescr-block-opener-directive-trailing-dropped]
[fixture: flowchart/multi-line-values/accdescr-block-opener-directive-run-collapsed]
[fixture: flowchart/multi-line-values/accdescr-block-opener-directive-tab-collapsed]
[fixture: usecase/direction-and-accessibility/accdescr-block-opener-directive-trailing-dropped]
[fixture: treeview/description-blocks/opener-directive-trailing-dropped]
[fixture: flowchart/multi-line-values/accdescr-block-opener-comment-trailing-kept]
[fixture: pie/description-blocks/opener-comment-trailing-kept]
[fixture: treeview/description-blocks/opener-comment-trailing-kept]
[fixture: c4/description-blocks/opener-comment-trailing-kept]
[fixture: usecase/direction-and-accessibility/accdescr-block-opener-comment-trailing-kept]
[fixture: class/multi-line-values/accdescr-block-opener-comment-trailing-kept]
[fixture: agentflow/accessibility/global-description-opener-comment-trailing-kept]
[fixture: flowchart/multi-line-values/accdescr-block-subgraph-opener-whitespace-dropped]
[fixture: pie/description-blocks/opener-whitespace-dropped]
[fixture: pie/description-blocks/opener-directive-trailing-dropped]
[fixture: c4/description-blocks/opener-whitespace-dropped]
[fixture: c4/description-blocks/opener-directive-trailing-dropped]
[fixture: agentflow/accessibility/global-description-opener-whitespace-dropped]
[fixture: agentflow/accessibility/global-description-opener-directive-trailing-dropped]
[test: flowchart: U+2028 before an opening-line description directive]
[test: flowchart: U+2029 before an opening-line description directive]
[test: flowchart: U+2028 after an opening-line description directive]
[test: flowchart: U+2029 after an opening-line description directive]
[test: a no-break space and a U+3000 after the comment after the opening brace of a description block]

原文がメンバーの決定にも使われる場合は、説明本文の列を保ちます。
flowchart の subgraph、Agentflow の flow/global 本文、
ER の subgraph が対象です。
global 本文の原文を変えると、後続の flow のメンバーが変わる場合があります。
Treeview の罫線モードも、普通の物理行を字下げすると拒否される場合があるため、
本文の列を保ちます。
Eventmodeling の共通終端トークンは原文を値とする固有の規則に従います。

[fixture: flowchart/multi-line-values/accdescr-block-subgraph-raw-membership-kept]
[fixture: agentflow/accessibility/global-description-membership-kept]
[corpus fixture: er/db-subgraph-nodes-acc-descr-block-lines]
[corpus fixture: treeview/box-block-tail-decoration-ascii-dash-control]
[fixture: eventmodeling/description-blocks/description-whitespace-literal-retained]

## キーワードの綴りの state の id

state 図では、`scale`、`classDef`、`class`、`style`、`state`、`note`、
`stateDiagram` は、大文字小文字によらず、後に空白が続くときだけキーワードです。
これらのキーワードと同じ名前の id からの遷移は、
`scale-->B` のように矢印の両側を接したまま残し、
その id の後の説明は `:` を接したまま残します。
`scale -->B` は対象にする版の mermaid.js のすべてが拒否し、
`style :x` は 11.7.0 以降が拒否するからです。
矢印の前の語ごとにどの版が拒否するかは、
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の行にあります。
説明の `:` は、どの id の後でも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)で接するので、行は要りません。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方) と
[説明とラベル](./state.ja.md#説明とラベル) を参照してください。
[矢印の前後の空白](./state.ja.md#矢印の前後の空白)を参照してください。

[fixture: state/arrow-spacing/touching-before-keyword-kept]
[fixture: state/arrow-spacing/compat-keyword-ids-transition]
[fixture: state/descriptions-and-labels/compat-keyword-ids-description]

## state のノート、別名、名前

state 図では、1 行のノートの id の後を書かれたまま残します。
コロンの後に空白を置くと、対象にするどの版でも図が変わるからです。

[fixture: state/notes/kept]

複数行のブロックノートは、[ノート](./state.ja.md#ノート)の限定規則に従い、
単一の段落の内容がある各行をノートより 1 段深くそろえます。
本文の字下げには、`useTabs` でも ASCII 空白を使います。
タブは、Mermaid が取り除く、内容がある最初の行の余白だけで許可します。
後続行のタブを含む余白は原文を保ちます。
行内の強調、同じ物理行で閉じるコード、行頭ではない正確な `<br/>` も対象です。
前後の空行は正確に保ちます。
記号で始まる文字どおりの継続行は、
原文と出力の両方で必要な空白 4 個以上の余白を保つ場合だけそろえます。
描画を保ちながら、
変換前の `notes[].text` の許可された行頭の ASCII
空白だけが変わる場合があります。

[fixture: state/notes/payment-prose]
[fixture: state/notes/prose-tab-margin-kept]
[fixture: state/notes/later-tab-margin-kept]
[fixture: state/notes/over-lines-text-ends-kept]
[fixture: state/notes/inline-emphasis-margins]
[fixture: state/notes/inline-code-margins]
[fixture: state/notes/inline-br-margins]
[fixture: state/notes/markdown-ordered-list-kept]
[fixture: state/notes/literal-markers-zero-width]

ブロック構文、空行で分かれた段落、強制改行、複数行コード、取り消し線、
一般の HTML などの保護する形では、後続の余白を保ちます。
これらの余白は、描画されるラベルに現れる場合があります。
`<pre>` 内や空行後の字下げを変えると、サイズや配置が変わることがあるためです。
このような本文は、最初の物理行が空でなく、
字下げが ASCII 空白とタブだけならその行だけをそろえます。

先頭行には、後続行の余白や内容行の有無によらず、設定された本文の段を使います。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
mermaid.js は 1 行目を余白なしで読むので、1 行目はブロックの中の行として、
`note` の行より 1 段深く置きます。
2 行目以降の余白は、変えると 11.7.0、12.0.0、12.3.0 と、
12.0.0 と 12.3.0 のレイアウト `dagre` で描画が変わるため、書かれたまま残します。
原文の後続行の字下げを先頭へコピーしません。
後続の余白が先頭行と異なる場合も、後続のバイト列は正確に保ちます。

[fixture: state/notes/backslash-margins-kept]
[fixture: state/notes/protected-tab-margins-kept]
[fixture: state/notes/single-markup-row]

注釈類、セミコロン、保護された結合領域がある場合は、
本文全体を原文のまま保ちます。
一般の Markdown は再整形しません。

[fixture: state/notes/html-note-kept] [fixture: state/notes/html-pre-first-line]
[fixture: state/notes/html-break-first-line]
[fixture: state/notes/first-tab-markup-margin]
[fixture: state/notes/over-lines-empty-lines-kept]
[fixture: state/notes/list-body-margin-kept]
[fixture: state/notes/heading-at-paragraph-boundary-kept]
[fixture: state/notes/prose-trailing-spaces]
[fixture: state/notes/code-spanning-lines-kept]
[fixture: state/notes/strikethrough-spanning-lines-kept]
[fixture: state/notes/marker-at-paragraph-boundary-kept]

別名の定義の 2 つ目の説明は、末尾のスペースとタブを除き、書かれたまま残します。
[別名](./state.ja.md#別名)を参照してください。

[fixture: state/aliases/second-description-kept]
[fixture: state/aliases/second-description-trailing-whitespace-dropped]
[fixture: state/aliases/second-description-trailing-tab-dropped]

`state` の後の名前と空の文字列は、`state` の行に残します。
2 つ目の名前を行に単独で置くと、状態を足すからです。

[fixture: state/statements-one-per-line/state-names-kept]

`{` の直前の `%%` と空の説明ブロックは、`{` まで書かれたまま残します。
[ノート](./state.ja.md#ノート)、[別名](./state.ja.md#別名)、
[1 行に 1 文](./state.ja.md#1-行に-1-文)、
[複合状態](./state.ja.md#複合状態) を参照してください。

[fixture: state/composite-states/compat-comment-after-name-before-body]
[fixture: state/composite-states/compat-comment-line-before-body]
[fixture: state/composite-states/percent-before-body-kept]
[fixture: state/composite-states/empty-block-before-body-kept]
[corpus fixture: state/gram-ignored-state-comment-before-brace]

## 行区切り文字を含む state の行

state 図では、U+2028 か U+2029 を含む行は書かれたまま残します。
mermaid.js は擬似状態の印、方向の行、`{` の前の 2 つ目の名前を探すとき、
これらの文字で止まりますが、プラグインはこれらを空白として読むからです。
[行区切り文字](./state.ja.md#行区切り文字)を参照してください。

[corpus fixture: state/lex-pseudostate-mark-after-line-separator]

## 置かれた場所や空白で読みが決まる ER の行

mermaid.js は、一部の ER の行を、置かれた場所や周りの空白で読みを決めます。
そのため、整形は書かれたまま残します。
[アクセシビリティの文](./er.ja.md#アクセシビリティの文)、
[1 行に 1 文](./er.ja.md#1-行に-1-文)、
[関係の空白](./er.ja.md#関係の空白)を参照してください。

これらの行のどれでも、複数行の属性ブロックを持つ実体は、
ブロックとして印字します（[属性ブロック](./er.ja.md#属性ブロック)を参照）。
行の文はその行に一緒に残り、文の単位の間の空白は、
mermaid.js が行をどう読むかを決めないかぎり、通常どおり整形します。
空でないブロックでは、`{` の後ろにあるものは書かれたまま残り、
その後の属性と `}` はほかの実体と同じに置きます。
そのため、`1A {`、改行、`}` は、`1A { }` になります。

[fixture: er/attribute-blocks/written-line-number-name]
[fixture: er/attribute-blocks/written-line-tilde-line]
[test: an empty attribute block over several lines after U+2028 and class]
[test: an empty attribute block over several lines after a name in quotes and U+2028]
[test: an attribute block over several lines of an entity after a statement that starts with U+2028 and a comment line]

- 閉じる `end` の後に無視される `;` があるときは、`"style:#x" end;` のように、
  行規則の根拠を持つ行に残します。
  `end;` を独立した行に移すと、対象にするどの版でも拒否されるためです。
  `class` や `subgraph` の後にある無視される `;` は、
  最初の名前までの隙間全体を残します。
  `class;-A a`、`subgraph;-x`、`subgraph;é` のように、
  取り除いた後のキーワードの境界を保つためです。
  subgraph の名前の前に U+2028 や U+2029 があるときも同じです。

  [fixture: er/statements-one-per-line/closing-end-ignored-semicolon-kept]
  [fixture: er/statements-one-per-line/closing-uppercase-end-ignored-semicolon-kept]
  [fixture: er/statements-one-per-line/class-ignored-semicolon-before-dash-kept]
  [fixture: er/statements-one-per-line/subgraph-ignored-semicolon-before-dash-kept]
  [fixture: er/statements-one-per-line/subgraph-ignored-semicolon-before-non-ascii-kept]
  [test: er/statements-one-per-line/R44-er-subgraph-LS-c-before]
  [test: er/statements-one-per-line/R44-er-subgraph-PS-c-before]

- 最初に印字される行に `direction` と方向を含む `accTitle`、`accDescr:`、
  `accDescr {` の文。
  後の行に書かれたテキストは `:` の行に寄せます。
  行は、字句解析器が読む形、つまりディレクティブなしの形で判定します。
  字句解析器は、これらの文の規則より後に方向の行の規則を試すので、
  1 桁目ではタイトルか説明で、
  字下げの後では `direction` の前に `accTitle:`
  というテキストがある方向の行になり、タイトルが失われます。
  文を字下げすると、11.7.0、11.17.2、12.0.0、
  12.3.0 でアクセシビリティのテキストが変わるため、1 桁目を保ちます。
  方向は、空行、コメント行、ディレクティブの後の行にあってもよく、
  字句解析器はそれらを読みません。

  [fixture: er/accessibility-statements/first-column-for-direction-text]
  [fixture: er/accessibility-statements/first-column-value-after-directive-line]
  [corpus fixture: er/lex-acc-title-direction]
  [corpus fixture: er/lex-acc-descr-block-direction]

- 実体 `1` の直後に、文字、数字、`_` で始まる別の文、subgraph の `end`、
  関係の単位が続く場合。
  間にディレクティブがあっても同じです。
  `1` と `a` の間に改行を置くと、11.7.0、11.17.2、12.0.0、
  12.3.0 は拒否するので、`1a` は行に残し、
  `1one to one B : x` は接したままにします。

  [fixture: er/statements-one-per-line/number-name-then-name-kept]
  [fixture: er/relationship-spacing/number-name-before-unit-kept]
  [corpus fixture: er/lex-name-number-then-letter]

- `one` で始まるカーディナリティの前の実体 `only`。
  `only  one` の空白 2 つを 1 つにすると、対象にするどの版でも拒否されるため、
  空白を書かれたまま残します。

  [fixture: er/relationship-spacing/entity-only-before-one-kept]
  [corpus fixture: er/lex-only-one-two-spaces]

- 右のカーディナリティ `u`。
  右の実体の名前の直前でだけ `md-parent` なので、
  後ろに空白を置くと拒否されます。

  [fixture: er/relationship-spacing/md-parent]
  [corpus fixture: er/lex-md-parent-right-glued-name]

- `classDef` や `style` の文の末尾の空白。
  その後の改行を取り込み、次の行がスタイルの続きになります。

  [fixture: er/styles-and-classes/trailing-whitespace-takes-next-line]
  [corpus fixture: er/lex-classdef-space-before-line-feed]

- `class` と `subgraph` のキーワードの直後に `-` で始まる単位が続く場合と、
  `end` の直後に `-` で始まる文が続く場合（`class-A a`、`subgraph-x`、
  `end-x`）。
  固定した字句解析器はキーワードを `-` で終えるので、
  これらはキーワードと id `-A` や `-x` で、
  ER 図で対象にする版はどれも書かれたテキストを受理します。
  対象にする版の一部は空白を入れたテキスト（`class -A a` と
  `subgraph -x`）を拒否し、一部は、
  エンティティとして読む `subgraph-x` と `end-x` を、
  空白を入れたテキストとは異なって描きます。
  ほかの版は `class-A a` を `class -A a` と同じに描きます。
  詳しくは
  [対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
  を参照してください。
  そのため、キーワードの大文字小文字を問わず、
  キーワードと `-` は接したままにします。
  `classDef-x` と `style-y` は、
  受理する版のどれでも空白の有無で同じに描かれる（1
  つの版はどちらも拒否する）ので、`classDef -x` と `style -y` と印字します。
  これらは後ろのものを取るキーワードなので、
  [規則 1](./printed-form.ja.md#1-記号の横の空白)がその後に空白を 1 つ置きます。
  Prettier は JavaScript の `return  x;` を `return x;` と印字します。

  [fixture: er/whitespace-between-tokens/keyword-then-dash-touching-kept]
  [fixture: er/whitespace-between-tokens/keyword-upper-then-dash-touching-kept]
  [fixture: er/whitespace-between-tokens/subgraph-then-dash-touching-kept]
  [fixture: er/whitespace-between-tokens/end-then-dash-touching-kept]
  [fixture: er/whitespace-between-tokens/classdef-style-then-dash-spaced]
  [fixture: er/whitespace-between-tokens/keyword-then-dash-apart]
  [corpus fixture: er/lex-keyword-class-then-dash]
  [corpus fixture: er/lex-keyword-subgraph-then-dash]
  [corpus fixture: er/lex-keyword-end-then-dash]
  [corpus fixture: er/lex-keyword-classdef-then-dash]
  [corpus fixture: er/lex-keyword-style-then-dash]

- 2 桁以上の数の名前の実体の直後に、名前が続く文字（英字、`_`、`-`、`*`、
  ASCII 外の文字）がある形です。
  `12a`、`12*a`、`12日本` などです。
  固定した字句解析器はそこで数を終えるので、その行は 2 つの実体です。
  対象にする版の一部は 1 つの名前として読み、2 行を違って描きます。
  ほかの版は、テキストを拒否するか、両方の形を同じに描きます。
  詳しくは
  [対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
  を参照してください。
  数の後の `.`（`12.a`）や引用符（`12"x"`）は違いを生まず、行は分けます。
  [state](./state.ja.md#1-行に-1-文) の図も、接した文を別々の行に置きます。
  [規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
  数とその文字の間にディレクティブがあっても、変わりません。
  mermaid.js が先に取り除くからです。

  [fixture: er/statements-one-per-line/number-name-then-name-kept]
  [fixture: er/statements-one-per-line/number-name-before-directive-kept]
  [fixture: er/statements-one-per-line/number-name-then-dot-split]
  [fixture: er/statements-one-per-line/number-name-then-quote-split]
  [corpus fixture: er/lex-name-number2-then-letter]

- キーワード `subgraph` と後ろの名前、キーワード `end` と後ろの文の間に、
  ASCII 外の文字がある形（`subgraphé`、`endé`、`end日本`）と、
  U+2028 か U+2029 がある形、
  `end` の行の終わりにある U+2028 や U+2029 （`end` U+2028 `B`）です。
  末尾の区切りは、コメントやディレクティブの前や、空行を挟んだ次の文の前にも、
  1 回だけ残します。
  取り除くと、対象にする版の一部で図が変わるためです。
  [対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
  を参照してください。

  [test: er/statements-one-per-line/R63-er-ascii-after-LS-e]
  [test: er/statements-one-per-line/R44-er-after-separator-LS-e]
  [test: er/statements-one-per-line/R44-er-after-separator-PS-e]
  [test: er/statements-one-per-line/R74-er-LS-g-comment]
  [test: er/statements-one-per-line/R74-er-LS-g-directive]
  [test: er/statements-one-per-line/R74-er-PS-g-comment]
  [test: er/statements-one-per-line/R74-er-PS-g-directive]

  対象にする版の一部は 1 つの名前として読み、描画が違います。
  ほかの版は、ASCII 外の文字がある形を拒否するか、両方の形を同じに描きます。
  詳しくは
  [対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
  を参照してください。
  `class`、`classDef`、`style`、`direction` は、
  そうした文字があってもなくても同じに描きます。
  キーワードとその後ろの間にディレクティブがあっても、変わりません。

  [fixture: er/statements-one-per-line/end-then-name-outside-ascii-kept]
  [fixture: er/statements-one-per-line/subgraph-then-name-outside-ascii-kept]
  [fixture: er/statements-one-per-line/end-directive-then-name-outside-ascii-kept]
  [fixture: er/statements-one-per-line/subgraph-directive-then-name-outside-ascii-kept]
  [corpus fixture: er/lex-keyword-end-then-e-acute]
  [corpus fixture: er/lex-keyword-subgraph-then-e-acute]
  [corpus fixture: er/db-subgraph-direction-after-nested-end-line-separator]

- U+2028 か U+2029 で始まる文のうち、後ろに文が続き、対象にする版の一部が、
  その行を空白の終わりから `class` の文、または方向の行として読むものです。
  固定した字句解析器は、その文字を最初の名前の一部として読みますが、
  その版は空白として読み、空白が終わる位置でキーワードの規則を試します。
  `class` の後ろには名前が 2 つ続くので、`class A a` はその版では 1 つの文です。
  文を別の行に置くと `class` だけの行になり、拒否されます。
  キーワードに接する名前（`classé`）は 2 つのうちの最初の名前です。
  どちらの名前の前の空白も、改行以外の空白で始まる場合は、改行を越えて続きます。
  両方の名前までの隙間は、コメント、ディレクティブ、空行を含めて残します。
  キーワードの後の改行の前の空白を除くと、11.7.0 は拒否します。

  [test: er/statements-one-per-line/R45-er-class-LS-d]
  [test: er/statements-one-per-line/R45-er-class-LS-e]
  [test: er/statements-one-per-line/R45-er-class-PS-d]
  [test: er/statements-one-per-line/R45-er-class-PS-e]
  [test: er/statements-one-per-line/R45-er-second-name-LS-d]
  [test: er/statements-one-per-line/R45-er-second-name-LS-e]
  [test: er/statements-one-per-line/R45-er-nonascii-name-LS-d]
  [test: er/statements-one-per-line/R45-er-nonascii-name-LS-e]
  [test: er/statements-one-per-line/R45-er-second-name-PS-d]
  [test: er/statements-one-per-line/R45-er-second-name-PS-e]
  [test: er/statements-one-per-line/R45-er-nonascii-name-PS-d]
  [test: er/statements-one-per-line/R45-er-nonascii-name-PS-e]
  [test: er/statements-one-per-line/class-names-after-directive-ls]
  [test: er/statements-one-per-line/class-second-name-after-directive-ps]

  引用符つきの名前や、別名・クラス・属性のある名前は、名前に数えません。
  `class "A" "a"` は、1 行でも別の行でも拒否されます。
  方向の行の規則は、`direction`、空白、方向（`TB`、`BT`、`RL`、`LR`。
  大文字小文字は問いません。空白は改行を含められます）を含む、
  次の行末までを 1 つの行として取ります。
  `A direction LR` と `A B direction LR` は、
  その版では実体 `A` のない方向の行で、別の行に置くと `A` が実体になります。
  最初の文の終わりが `direction` で、
  値の後ろに文が続く場合（`direction LR B`）も同じで、
  値のある行を書かれたまま印字します。
  `direction` と値だけの場合（`direction LR`、値が次の行にあって、
  後ろに何もない場合）は、別の行に置いても同じ方向の行です。
  ほかの語（`classes`、`directionX`、名前）で始まる文は、
  別の行に置いても同じに描かれます。
  名前の中にある U+2028（`B` U+2028 `class A a`、
  `B` U+2028 `C direction LR`）は、規則の取る範囲がその区切りで終わるので、
  同じです。
  語を含むディレクティブも、mermaid.js が先に取り除くので、同じです。
  条件は行だけを読み、ほかの文が何を宣言するかは読みません。
  後ろの文が実体 `A` をもう一度宣言する場合は、どちらの形も同じに描かれますが、
  行は書かれたままにします。

  [test: a line of two ER statements that starts with U+2028]
  [test: a line that starts with U+2029 and class, and two more statements]
  [test: a line that starts with U+2028 and direction, and two more statements]
  [test: a statement with U+2028 and class after a space, and two more statements]
  [test: a line that starts with U+2028 and a name, and one more statement]
  [test: a line that starts with U+2028 and a word that starts like class]
  [test: a line that starts with U+2028 and a word that starts like direction]
  [test: a line that starts with U+2028, a name, and a direction line]
  [test: a line that starts with U+2029, two names, and a direction line]
  [test: a line that starts with U+2028, a relationship, and a direction line]
  [test: a direction line after a name and a name that starts with U+2028]
  [test: a line that starts with U+2028 and direction, and a value on the next line that a statement follows]
  [test: a line that starts with U+2028, a name, and a direction line with a directive before its value]
  [test: a line that starts with U+2028, a name, and a direction line in upper case]
  [test: a line that starts with U+2028, class and a character outside ASCII, and one more statement]
  [test: a line that starts with U+2028 and CLASS in upper case, and two more statements]
  [test: a line in an ER subgraph that starts with U+2028, a name, and a direction line]
  [test: a line that starts with U+2028 and direction, and its value alone]
  [test: a line that starts with U+2028 and a name that ends with direction, and its value alone]
  [test: a line that starts with U+2028 and direction, and a value glued to a letter]
  [test: a line that starts with U+2028 and direction, and a relationship that starts with its value]
  [test: a line that starts with U+2028, a name, and direction without a direction]
  [test: a line that starts with U+2028, a name, a second U+2028, and a direction line]
  [test: a line that starts with U+2028 and direction, its value, and a statement on the next line]
  [test: a line that starts with U+2028 and a name, and a directive that holds a direction]
  [test: a line that starts with U+2028 and class, and one more statement]
  [test: a line that starts with U+2028 and class, and a name on the next line]
  [test: a line that starts with U+2028 and class, and two names in quotes]
  [test: a line that starts with U+2028 and class, and a name with a class]
  [test: a line that starts with U+2028, a space, and class]
  [test: a line that starts with U+2028, a space, a name, and a direction line]

- 1 行にある複数の属性のうち、
  別の属性の後にある属性が `~` を 2 つ持つ形（`int a List~int~ b`）です。
  対象にする版のうち最も古い版は、ジェネリクスの型を、
  属性から行の残りを越えて 2 つ目の `~` まで続く規則で読むので、
  例の最初の属性の型が `int a List~int~` になります。
  自分の型が `~` を 2 つ持つ属性（`List~int~ a PK int b`）や、
  `~` が 1 つだけの行（`string a "x~y" int b`）、
  組がディレクティブの中にある行は、別の行に置いても同じに描かれます。
  mermaid.js が先にディレクティブを取り除くからです。

  [fixture: er/attribute-spacing/attributes-with-tilde-on-one-line-kept]
  [fixture: er/attribute-spacing/attributes-with-generic-type-later-on-one-line-kept]
  [fixture: er/attribute-spacing/attributes-with-generic-type-first-on-one-line-split]
  [fixture: er/attribute-spacing/attributes-with-tilde-in-quotes-on-one-line-split]
  [fixture: er/attribute-spacing/attributes-with-tilde-in-directive-on-one-line-split]
  [corpus fixture: er/lex-tilde-after-quoted]

## 古い版がコメントとして読む state の行

最上位にあり、`%` で始まる語（`%`、`%a`）で始まり、同じ行に、
`%` の語で始まらない後ろの文がある state の文は、行に書かれたまま残します。
後ろの文を別の行に移すと、10.9.8 と 11.7.0 で図が変わるためです。
固定した字句解析器は `% not a comment` を状態 `%`、`not`、`a`、
`comment` として、`%a b` を状態 `%a` と `b` として読みます。
対象にする版の一部の字句解析器には、
トークンが始まる所で `%` と行の残りをコメントとして読む規則があるので、
語を別の行に移すと、それらの版では状態になってしまいます。
後ろの文が `%` の語で始まる場合は、別の行に置いてもコメントなので、
`%a %b` は分け、`%a b %c` は、`b %c` を別の行に移すと、
10.9.8 と 11.7.0 で図が変わるため残します。
語の中の `%`（`a%b c`）、複合状態の波括弧の中、後ろに何もない `%` （`%a`、
`%a --> b`、`%a : x y`）は、どの版も同じに読みます。
その規則のある版は、遷移の先の `%` の語（`a --> %b c`）を、
両方の形で拒否します。
`:` を含む `click` 文も、同じ行に後ろの文があれば残します。
`:` を含む `click` 文の後ろの文を別の行に移すと、
10.9.8 でアクセシビリティのテキストが変わるためです。
`:` のない click 文（`click A href "u" accDescr {}`）と、
`:` がディレクティブの中にしかない click 文は、
別の行に置いてもどの版も同じに描きます。
行にあるディレクティブは、ほかの点では結果を変えません。
mermaid.js は、テキストを読む前にそれらを取り除くからです。

[fixture: state/statements-one-per-line/percent-then-text-kept]
[fixture: state/statements-one-per-line/percent-word-then-text-kept]
[fixture: state/statements-one-per-line/percent-word-then-percent-word-split]
[fixture: state/statements-one-per-line/percent-word-text-percent-word-kept]
[fixture: state/statements-one-per-line/percent-and-click-directive-then-text-kept]
[fixture: state/statements-one-per-line/percent-in-braces-split]
[fixture: state/statements-one-per-line/split]
[fixture: state/statements-one-per-line/click-without-colon-split]
[fixture: state/statements-one-per-line/click-colon-in-directive-split]
[corpus fixture: state/spec-state-style-9ceea0dd]

## 空白で決まる Gantt 図の行

mermaid.js は、Gantt 図の一部の値の空白を持ち、一部の行を、
その行の空白で読みを決めます。
そのため、整形は書かれたまま残します。
[タスクのデータ](./gantt.ja.md#タスクのデータ)、[設定](./gantt.ja.md#設定)、
[タイトルとセクション](./gantt.ja.md#タイトルとセクション)、
[リスト](./gantt.ja.md#リスト)を参照してください。

- `tickInterval`、`todayMarker`、`section` の値の両端の空白。
  Db が持ち、図にも描かれるので、空白 2 つの `tickInterval  1week` は、
  目盛りが既定のものになり、`section  A` は `section A` とは別のセクションです。
  `dateFormat`、`axisFormat`、`title` の両端の空白とタブは除きます。
  [規則 1](./printed-form.ja.md#1-記号の横の空白)が、キーワードと、
  それが取るものとの間に、空白 1 つを与えます。
  Gantt 図の空でない `axisFormat` と `title` の値の前も、同じです。
  Prettier は `return  x` を `return x;` と印字します。
  タスクの説明のテキストとコロンの間の空白は、
  名前に桁そろえの空白があるセクション、
  または桁を共有するセクションどうしのコロンを、
  それらの最長の名前の後に空白 1 つを置いた所にそろえ、
  コロンに接する名前の後に空白を 1 つ置くように整えます。
  （[同じに描かれるキーワードの後のテキスト](#同じに描かれるキーワードの後のテキスト)）。
  1 つのセクションの中でコロンをそろえる形は、
  [規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形で、
  [規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)にあります。

  [fixture: gantt/settings/trailing-whitespace-by-setting]
  [fixture: gantt/titles-and-sections/title-trailing-dropped-section-kept]
  [fixture: gantt/task-data/description-padding-tightened]

- 空白が後ろに続くと文を始める語を名前とするタスクのコロン。
  `title:T` はタスクで、`title :T` は title なので、
  そのタスクのコロンの前に空白を置きません。
  詳しくは、[タスクのデータ](./gantt.ja.md#タスクのデータ)を参照してください。

  [fixture: gantt/task-data/colon-touching-keyword-name-kept]

- タスクの `:` の後ろの空白。
  整形ツールは空白 1 つにします。
  コロンの後ろに空白を置いたテキストと置かないテキストの両方を、27 の図で、
  手元の 17 版に描きました。
  10.9.0 から 12.3.0 の 13 版では、すべての描画で SVG が同じでした。
  それより前の 4 版では、108 回のうち 88 回で SVG か画素が同じで、16 回は、
  整形前も整形後もエラーで止まり、4 回は、コロンの後にディレクティブが続き、
  空白のないテキストだけがエラーで止まりました。
  mermaid.js の行の規則が読む行では、
  `style` か `classDef` の後の最初の `:` から、
  最後の `;` の前の最後の `#` までのすべての `:`
  の後ろの空白を書かれたまま残します（その `#` より後ろの `:`
  には空白を置きます）。
  行の規則が読むのは、`style` か `classDef` を含み、
  その後に空白でない文字が続く `:` があり、続いて `#`、
  さらに後ろに `;` がある行です。
  `classDef it:a1,2024-01-01,2d;#y:3d;z:2d` のタスクは、
  `classDef it` と `#y` の 2 つです。
  最初のコロンの後ろに空白を置くと 3 つになり、Gantt 図で対象にする版すべてで、
  2 つのテキストは違って描かれます。

  [fixture: gantt/task-data/colon-touches-first-item]
  [fixture: gantt/task-data/colon-space-line-rule-kept]

- タスクのデータの項目の中の空白、項目の数、タグの大文字小文字。
  `after   a1` は書かれたままの 1 つの項目で、
  `a : 1d,` は `a : 1d` にない空の項目を持ち、`Done` はタグではありません。

  [fixture: gantt/task-data/inner-whitespace-kept]
  [fixture: gantt/task-data/empty-items]
  [fixture: gantt/keyword-case/tags-case-kept]

- 空白だけのデータを持つタスクの `:` の後の空白と、
  空白だけのリストを持つ `includes` と `excludes` のキーワードの後の空白。
  mermaid.js は、コロンの後にデータの 1 文字を、
  キーワードに続く空白の後にリストのテキストの 1 文字を要求するので、
  `a :` と `includes ` は拒否され、空白 1 文字か 2 文字を残します。
  ディレクティブが続くリストでも、キーワードの後の 2 文字を残します。
  `includes`、空白 1 個、`%%{init: {}}%%` も拒否されるからです。

  [fixture: gantt/task-data/whitespace-only-data]
  [fixture: gantt/lists/whitespace-only]
  [fixture: gantt/lists/whitespace-only-then-directive]

- `includes` と `excludes` のリストの項目の間の U+FEFF。
  mermaid.js はリストのテキスト全体を、分ける前に小文字にし、
  この変換は U+FEFF を無視するので、
  その後ろの語末の大文字のシグマは `ς` になります。
  空白など、ほかの空白の後ろなら `σ` です。

  [test: U+FEFF between the items of a list]

- 呼び出しの名前の、中の空白。
  `f ()` と `f()` は 2 つの関数を呼びますが、引数の空白は 1 つの形で印字します。
  （[同じに描かれる呼び出しの引数](#同じに描かれる呼び出しの引数)）。

  [fixture: gantt/click-statements/call-name-kept-arguments-spaced]

- `;` を含む行。
  文を別の行に移すと、対象にするどの版でも拒否されるため、
  その行の文を行に残します。

  [fixture: gantt/statements-one-per-line/ignored-semicolon-line-kept]

- `%%{` で始まりディレクティブでないコメント行と、
  その直前の印が `%` のコメント行。
  空白 1 文字の後に置きます。
  mermaid.js は、その `%%{` を、前の空白が 1 文字か、
  改行の後に 1 文字のときだけ読み、それより多いときや、
  空行の後で空白がないときは拒否します（既知の差異
  [`percent-brace-after-unit`](../../spec/docs/known-divergences/percent-brace-after-unit.ja.md)）。
  直接に読まれる印が `%` のコメントは後ろの改行を取ります（既知の差異
  [`comment-takes-line-break`](../../spec/docs/known-divergences/comment-takes-line-break.ja.md)）。
  その前のディレクティブだけの行を字下げすると、
  対象にするどの版でも拒否されるため、間に空行があってもなくても、1 桁目に置き、
  同じ行のディレクティブの間の空白も `%%{` の前の空白に数えます。
  mermaid.js と仕様が同じに読む入力（`%%{` の行が 1 桁目か、
  空白 1 つかタブ 1 つの後にあるもの）は、整形も、両者が同じに読む形に印字し、
  これらの差異の形には印字しません。

  [fixture: gantt/comments/percent-brace-line-after-blank-line]
  [fixture: gantt/comments/percent-comment-then-percent-brace-line]

## 空白で決まる journey の行

mermaid.js は、journey の一部の値の空白を持ち、一部の行を、
その行の空白で読みを決めます。
そのため、整形は書かれたまま残します。
[タスクのデータ](./journey.ja.md#タスクのデータ)と
[タイトルとセクション](./journey.ja.md#タイトルとセクション)を参照してください。

- `section` の名前の両端の空白と、
  桁をそろえた節にあるタスクの説明のテキストとコロンの間の空白。
  空白 2 つの `section  S` のようなセクション名の両端の空白は、
  除くと対象にするどの版でも描画が変わるため、書かれたまま残します。
  `Make tea  : 5` のようなタスクのコロンをそろえる空白も、書かれたまま残します。
  桁をそろえない節の説明のコロンの前の空白と、
  `title` の両端の空白とタブは除きます。
  （[同じに描かれるキーワードの後のテキスト](#同じに描かれるキーワードの後のテキスト)）。
  [規則 1](./printed-form.ja.md#1-記号の横の空白)が、キーワードと、
  それが取るものとの間に、空白 1 つを与えます。
  journey の空でない `title` の値の前も、同じです。
  Prettier は `return  x` を `return x;` と印字します。

  [fixture: journey/titles-and-sections/title-trailing-dropped-section-kept]
  [fixture: journey/task-data/description-padding-kept]

- `section` の後の `#` の前の空白。
  名前の一部ですが、タスクのデータの後では値に入りません。
  `title` の後でも除き、`#` の前に空白 1 つを置きます。

  [fixture: journey/titles-and-sections/title-hash-gap-one-space-section-kept]
  [fixture: journey/task-data/hash-ends-the-data]

- 人の中の空白と、人の数。
  `Me  Two` は書かれたままの 1 人で、`a,` は `a` にない空の人を持ちます。

  [fixture: journey/task-data/people-inner-whitespace-kept]
  [fixture: journey/task-data/empty-people]

- 空白だけのデータを持つタスクの `:` の後の空白。
  mermaid.js はコロンの後にデータの 1 文字を要求するので、`A:` は拒否され、
  `A: ` はタスクであり、空白 1 文字を残します。

  [fixture: journey/task-data/whitespace-only-data]

- `;` を含む行。
  文を別の行に移すと、対象にするどの版でも拒否されるため、
  その行の文を行に残します。

  [fixture: journey/statements-one-per-line/ignored-semicolon-line-kept]

## 場所や空白で決まる requirement の行

mermaid.js は、requirement 図の名前や値の一部の空白を持ち、一部の行を、
その行の置かれた場所で読みを決めます。
そのため、整形は書かれたまま残します。
[名前](./requirement.ja.md#名前)、[フィールド](./requirement.ja.md#フィールド)、
[スタイルとクラス](./requirement.ja.md#スタイルとクラス)、
[1 行に 1 文](./requirement.ja.md#1-行に-1-文)を参照してください。

- 引用符のない名前の中の空白。
  Db が持ち、図にも描かれるので、空白 2 つの `requirement spaced  name` は、
  空白 1 つのものとは別の requirement です。
  名前、値、クラスの両端の空白を落とします。
  フィールドの値の中の連なりは、
  対象にする一部の版がテキストを折り返すと描くので残し、
  クラスの並びの中の連なりは空白 1 つで印字します。
  詳しくは
  [同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)
  を参照してください。
  ただし、図の CSS が `class` 属性を読める場合は、並びを書かれたまま残します。
  詳しくは [CSS が読めるクラスのテキスト](#css-が読めるクラスのテキスト)
  を参照してください。
  requirement のフィールドのコロンの後を空白 1 つにし、
  引用符のない値とクラス行の末尾の空白とタブを除き、
  [規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
  ID の一覧とクラスの間の空白 1 つは、
  [規則 1](./printed-form.ja.md#1-記号の横の空白)が、
  並んで続く値に与える形です。
  Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
  クラスの並びの単語間の連なりは、図の CSS が `class` 属性を読めない場合に、
  空白 1 つにします。

  [fixture: requirement/names/inner-whitespace-kept]
  [fixture: requirement/fields/value-inner-runs-kept]
  [fixture: requirement/class-lists/classes-with-spaces]
  [fixture: requirement/class-lists/classes-with-spaces-kept-where-css-reads-class]

- 引用符のない名前や値の後ろの `#` と `%`。
  `id: 1 #c` の `#c` をコメント行に移すと、対象にするどの版でも図が変わるので、
  コメントとして動かしたり変更したりしません。

  [fixture: requirement/comments/in-unquoted-text-is-text]

- `style`・`classDef`・`class` 文の行末の文字列が始める文。
  字句解析器はそこでまだ style の文脈にあり、文字列の後の改行が文を続けるので、
  `style r fill:red "r"` と次の行の `:::c` は r にクラス c を与えますが、
  `"r"` と `:::c` を別々の行に置くと拒否されます。
  文は、各部を 1 行にして自分の行に置きます。
  コメント行かディレクティブを含むとき、`;` を含む行にあるときは、
  前の文の行に残し、その行を書かれたまま印字します。
  引用符付きの名前から続く文を別の行に移すと、11.7.0、11.17.2、12.0.0、
  12.3.0 は拒否するためです。

  [fixture: requirement/statements-one-per-line/string-continued-after-styles]
  [fixture: requirement/statements-one-per-line/continued-with-comment-line-kept]
  [fixture: requirement/statements-one-per-line/continued-on-semicolon-line-kept]

- 改行の後の `class` 文の名前。
  文の文脈で読まれ、そこでは引用符のない名前が空白やほかの文字を含められます。
  1 行にすると style の文脈で読まれ、
  そこでは引用符のない名前が `style-word` なので、文が拒否されます。

  [fixture: requirement/styles-and-classes/class-over-lines-kept]

- 印字する最初の行に `direction` と方向を含む `accTitle`、`accDescr:`、
  `accDescr {` の文は、ER 図と同じく 1 桁目を保ちます。
  字下げすると、対象にする版の一部では字句解析器が方向の行として読み、
  SVG からタイトルや説明が失われます。

  [fixture: requirement/accessibility-statements/first-column-kept]

  詳しくは、
  [置かれた場所や空白で読みが決まる ER の行](#置かれた場所や空白で読みが決まる-er-の行)
  を参照してください。

- `;` を含む行。
  文を別の行に移すと、11.7.0、11.17.2、12.0.0、12.3.0 で図が変わるため、
  その行の文を行に残します。
  複数行に書かれた文の最後の行に、後ろの文の `;` があるときも、1 行にすると、
  11.7.0、11.17.2、12.0.0、12.3.0 で図が変わるので、書かれたまま残します。

  [fixture: requirement/statements-one-per-line/semicolon-line-kept]
  [fixture: requirement/multi-line-statements/relationship-last-line-semicolon-kept]

- フィールドのない本体。
  mermaid.js は `{` の後に改行を要するので、`{` と `}` を 2 行に置きます。

  [fixture: requirement/bodies/empty-body-on-two-lines]

## 字下げか空行で決まる mindmap の行

整形は mindmap のノードの字下げの段階を保ち、
仕様が受理しても mermaid.js が拒否する空行は直しません。
[インデント](./mindmap.ja.md#インデント)と
[空行](./mindmap.ja.md#空行)を参照してください。

- ノードとその子の間の段の幅（文字数）は、書かれたまま残します。
  1 つの図の中で段の幅が違ってもかまいません。
  変えるのは根の字下げと字下げの文字だけです。

  [fixture: mindmap/indentation/step-widths-kept]
  [fixture: mindmap/indentation/root-shifted-to-one-level]

- 行頭のディレクティブの後ろの空白。
  ノードの字下げに数えられるので、ディレクティブから書かれたまま印字します。

  [fixture: mindmap/directives/before-a-node-on-its-line]

- U+2028 か U+2029 で終わる図のコメント。
  その後ろのテキストは新しい行なので、そこに改行を書きます。

  [test: U+2028 after a comment after a shape]

- mermaid.js が拒否する空行（既知の差異
  [`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.ja.md)）。
  ヘッダーの後のものは落とすので、出力は受理されます。
  ノードの間の図のコメントの後のものは、入力と同じく 1 つ残ります。
  本文の途中の空行の連なりは 1 行になり、
  [規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
  mindmap のノードの間の図のコメントの後も、本文の途中の隙間なので、
  空行を 1 つ残します。

  [fixture: mindmap/blank-lines/after-the-header-dropped]
  [fixture: mindmap/blank-lines/after-a-comment-between-nodes-kept]

## 空白で決まる timeline の行

mermaid.js は、timeline の period、event、section の名前の空白を保ち、
いくつかの行を、置かれた場所で読みます。
そのため、整形は、title の両端の空白とタブと、
行の最後の event
の末尾の空白とタブ（[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行末に置かないもの）を除き、コロンの前に空白を足し、
それらを書かれたまま残します。
[period と event](./timeline.ja.md#period-と-event)、
[event の文](./timeline.ja.md#event-の文)、
[1 行 1 文](./timeline.ja.md#1-行-1-文)を参照してください。

- period と event の `:` の周りの空白。
  period の `:` の前の空白と、event の `:` の後ろの 1 文字を除く空白は、
  書かれたまま残します。
  `:` をそろえる空白も、書かれたまま残します。
  period の末尾の空白もテキストの一部で、
  同じ行で後ろに別のコロンが続く event の末尾の空白も同じです。
  空白のないテキストの後のコロンには空白を 1 つ足します。
  period が `title` か `section` の語の場合を除きます。
  行の最後の event の末尾の空白とタブは除きます。
  改行で次のコロンと隔てられた event も含みます。
  （[同じに描かれるキーワードの後のテキスト](#同じに描かれるキーワードの後のテキスト)）。

  [fixture: timeline/periods-and-events/period-whitespace-kept]
  [fixture: timeline/periods-and-events/event-padding-kept-end-dropped]
  [fixture: timeline/periods-and-events/period-trailing-kept-event-end-dropped]

- event を書く行。
  後ろの行の event を period の行に空白 1 つで寄せると、
  前の event のテキストに空白が加わります。
  行から event を分けると、前の空白が行末に残ります。

  [fixture: timeline/periods-and-events/events-on-both]

- section の同じ行にある event（`section T : Google`）。
  section の名前は `:` の前の空白を持つので、event は行に残します。
  空白がなければ（`section T: Google`）、event は自分の行に移します。

  [fixture: timeline/statements-one-per-line/section-with-trailing-whitespace-keeps-the-event]
  [fixture: timeline/statements-one-per-line/section-without-trailing-whitespace-moves-the-event]

- 行に `title` か `section` だけがあって period になるものの後ろの、
  指令だけの行。
  指令の前に空白を足すと対象にするどの版でも図が変わるので、1 列目に置きます。

  [fixture: timeline/periods-and-events/title-word-then-directive-line]

- title と section のキーワードと本文の間にコメント行か指令がある場合は、
  値に属する空白を含めて原文のまま残します。
  コメント行の後に続くイベントのテキストも同じです。
  その空白は Db のテキストの一部です。
  `a :`、コメント行、`  f` はイベント `  f` になり、
  コメント行と `f` を 1 段深くした形は `    f` になります。
  10.9.8、11.7.0、11.17.2、12.0.0、12.3.0 は、どちらも同じに描きます。
  詳しくは
  [対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
  を参照してください。
  アクセシビリティ行は、
  [構造の継続行](#コメントやディレクティブの前後の構造の継続行)をそろえ、
  継続行を文より 1 段深く置きます。
  `;` を含む行は、その行の文をまとめて残します。

  [fixture: timeline/multi-line-statements/comment-line-inside-kept]
  [fixture: timeline/statements-one-per-line/ignored-semicolon-line-kept]

`accDescr` ブロック内の後続のテキスト行は、
LF 直後の空白とタブだけを置き換えて字下げします。
テキスト、改行、行末の空白、指令の内容は書かれたまま残します。

[fixture: timeline/multi-line-values/description-line-ending-whitespace]
[fixture: timeline/multi-line-values/description-directive-lines]

## 版によって読み方が違う timeline のテキスト

timeline で対象にする版の一部は、ヘッダーに方向がなく、
`timeline` の後ろの語を期間のテキストとして読みます。
残りの版は、`LR` か `TD` を方向として読みます。
timeline で対象にする最も古い版は、`#` で始まるタイトルも、
後の版と違って描きます（最後の場合を参照）。
以下の場合は、どれも両方のテキストを timeline で対象にする版で描き、
1 つの版でも違って描く形は、書かれたままにします。
残す版は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の表にあります。
対象にする版は、
[対象にする mermaid.js の版](#対象にする-mermaidjs-の版) のとおりです。
詳しくは [ヘッダーと方向](./timeline.ja.md#ヘッダーと方向) と
[title と section](./timeline.ja.md#title-と-section) を参照してください。

- 方向の大文字小文字。
  `timeline td` と `timeline TD` の次の行に `2004 : a` や `title T` が続く形は、
  方向を読む版では同じに描かれ、
  読まない版では違って描かれます（期間 `td` と期間 `TD` を描きます）。
  そのため、mermaid.js の文書の例は `TD` と書きますが、
  `td` は `TD` と印字しません。

  [fixture: timeline/header-and-direction/direction-kept]
  [fixture: timeline/header-and-direction/direction-case-kept]
  [fixture: timeline/header-and-direction/spaces-before-the-direction]

- ヘッダーの行で方向の後ろにあるテキスト。
  `timeline TD title T` と、`timeline TD` の次の行が `title T` の形、
  `timeline TD LR` と、`TD` と `LR` を別の行に置く形、
  `timeline LR 2004 : a` と、period を自分の行に置く形は、
  方向を読む版では同じに描かれ、
  読まない版では違って描かれます（1 つの period と、period と文です）。
  そのため、方向の後ろのテキストは、ヘッダーの行に残します。
  方向がない場合（`timeline History`、`timeline title T`、
  `timeline 2004 : a`）は、
  ヘッダーの行にあるテキストと自分の行にあるテキストを、
  timeline で対象にする版すべてが同じに描くので、テキストは自分の行に移します。
  自分の行に移す形は、
  [規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与えます。
  [sequence](./sequence.ja.md#1-行に-1-文) と [ER](./er.ja.md#1-行に-1-文)
  の図が、ヘッダーと同じ行に書かれた文を移す形と同じです。

  [fixture: timeline/header-and-direction/second-word-stays-on-the-header-line]
  [fixture: timeline/header-and-direction/direction-then-period-stays]
  [fixture: timeline/statements-one-per-line/header-direction-then-title]
  [fixture: timeline/header-and-direction/text-after-the-header-without-direction-moves]

- キーワードより後ろの行に、空白に続く `#` で始まるテキストを持つ title。
  `title`、改行、`  # c` の形と、1 行の `title # c` の形は、
  ほとんどの版では同じに描かれ（どちらも title `# c` を描きます）、
  一部の版では違って描かれます（前者はタイトルのテキストを描かず、
  後者は period `title` を描きます）。
  その版の title の規則が、`#` の前の空白をテキストとして取るからです。
  そのため、この title は書かれたままにします。
  `#` が行頭にあると、その規則がテキストとして取る空白がなく、
  対象にする版のすべてで両方の形が同じに描かれたので、
  値はキーワードにつなげます。

  [fixture: timeline/titles-and-sections/title-hash-on-next-line-kept]
  [fixture: timeline/titles-and-sections/title-hash-at-line-start-joined]

## 文字や引用符で決まる sankey の行

mermaid.js は sankey 図を CSV として読みます。
タブ、ASCII 外の文字、引用符の隣の空白を拒否し、文字列と値のテキストを保ちます。
整形が変えるものは少しです。
[インデント](./sankey.ja.md#インデント)、
[コンマ](./sankey.ja.md#コンマ)を参照してください。

- すべての行を 1 列目に置くこと。
  文字列で始まる記録は、引用符の前の空白が拒否されるので字下げできません。
  指令だけの行は、指令を取り除くと空白だけの行になり、それも拒否されます。
  文字列で始まる記録の字下げは対象にするどの版でも拒否されるため、
  どの行も字下げせず、`useTabs` と `tabWidth` は効きません。

  [fixture: sankey/indentation/quoted-first-record-at-the-first-column]
  [fixture: sankey/indentation/use-tabs]
  [fixture: sankey/indentation/directive-lines-at-the-first-column]

- コンマは文字列に接し、引用符の隣に空白を足しません。
  文字列の後の欄の前の空白は落とします。

  [fixture: sankey/commas/quoted-fields-touch-commas]

- `style` か `classDef` を `:` の前に持ち、`#` の後に `;` がある行の、
  `:` とその後の `#` の間に空白があるかどうか。
  その間のコンマの周りの空白を取り除くと、対象にするどの版でも図が変わるので、
  間にあるコンマの周りに空白があるかどうかを保ち、
  あるところは空白 1 つにします。
  `;` を落とすと行の終わりが変わる行は、書かれたまま印字します。

  [fixture: sankey/commas/style-line-colon-and-hash-in-two-fields-kept]
  [fixture: sankey/commas/style-line-spaces-between-colon-and-hash-become-one]
  [fixture: sankey/commas/semicolon-ends-the-line-kept]
  [fixture: flowchart/semicolons/style-line-gap-between-colon-and-hash-kept]

- 空白だけの欄は、テキストが空の欄なので、空白 1 つで印字します。
  別の記録の前にある空白だけの値は、その空白で行が終わります。
  空白がない行は対象にするどの版の mermaid.js も拒否するため、
  欄を残すのに最小の空白 1 つを残します。
  [規則 1](./printed-form.ja.md#1-記号の横の空白)は行末の空白を除く形を与え、
  Prettier は JavaScript の `a = 1; \t\n` を `a = 1;\n` と印字します。

  [fixture: sankey/commas/spaces-only-field-is-one-space]
  [fixture: sankey/commas/spaces-only-value-before-another-record]

- 文字列のテキスト。
  改行、中の空行、後ろの行の行頭の空白（値の一部）を保ちます。

  [fixture: sankey/multi-line-strings/string-over-lines]
  [fixture: sankey/multi-line-strings/empty-line-in-string]

- テキストの末尾にあるタブ、U+00A0、U+3000、U+2028、U+2029、U+FEFF は、
  mermaid.js がそこでだけ受理するもので、落とします。

  [test: U+3000 at the end of the text without a line feed]

## 単位、引用符、字句解析器で決まる XY チャートの行

整形は XY チャートの空白の多くを変えます。

[テキストの単位](./xychart.ja.md#テキストの単位)と
[引用符](./xychart.ja.md#引用符)を参照してください。

- 引用符なしの文字列の 2 つの単位が接しているかどうか。
  キーワードは、後ろに単語の文字が続かないときだけキーワードなので、
  `x-axis Title1 --> 5` の title は `Title` ですが、
  `Title 1` と空白を置くと `Title` がキーワードになり、
  mermaid.js はここで拒否します。
  `title ba r` はキーワード `bar` ではありませんが、
  単位をつなぐとキーワードになります。
  そのため、空白の連なりは空白 1 つにし、接している単位は接したままにします。

  [fixture: text-units/title-then-range-touching-kept]
  [fixture: text-units/plot-title-digits-touching-kept]
  [fixture: text-units/category-digits-touching-kept]
  [fixture: text-units/hyphen-and-number-touching-kept]

- 向きの語の大文字小文字。
  小文字の `horizontal` だけが横向きにし、`Horizontal` は縦向きにするので、
  大文字小文字は Db に入っています。

  [fixture: header-and-orientation/orientation-case-kept]

- 文字列の中の改行は、書かれたまま残します。
  複数の語を含むテキストの引用符は、除くと対象にするどの版でも描画が変わるため、
  書かれたまま残します。
  `"a b"` と `a b` は同じテキストではないので、書かれたまま残します。
  文字列の中の空白とタブの連なりは、空白 1 つで印字します。
  1 語のテキストの引用符は、
  [テキストの引用符](#テキストの引用符)に従う場合だけ変えます。

  [fixture: quotes/strings-runs-collapsed]
  [fixture: quotes/texts-of-several-words]
  [fixture: multi-line-values/string-with-line-breaks-kept]

- 分類と title の数字はテキストなので、`007` や `.5` は書かれたままです。
  範囲の数とプロットの値は、最短の形で印字します。
  [同じに描かれる綴り](#同じに描かれる綴り)を参照してください。

  [fixture: numbers/categories-are-texts]
  [fixture: numbers/range-numbers-one-form]

- 閉じていない `accDescr {` ブロックは、テキストの最後まで続きます。
  mermaid.js はそのテキストを読まず、
  印字が `}` を足すとブロックが説明になってしまいます。

  [fixture: accessibility-statements/block-not-closed-kept-as-written]

- mermaid.js の行の規則が読む行は、文を 1 行に残し、
  保持する `;` も書かれたままです。
  削除するスタイルの終端は、
  [スタイルの規則](./block.ja.md#スタイル文の末尾のセミコロン)に従います。
  `style` か `classDef`、その後の `:`、`:` との間に空白のない `#`、
  その後の `;` を持つ行です。

  [fixture: statements-one-per-line/line-rule-line-kept-together]
  [fixture: multi-line-statements/semicolon-inside-joined]

- コメント行や指令を含む文は必要な改行を残し、
  [構造の継続行](#コメントやディレクティブの前後の構造の継続行)をそろえ、
  継続行を文より 1 段深く置きます。

  [fixture: multi-line-statements/comment-line-inside-kept]
  [fixture: multi-line-statements/directive-inside-kept]

- コメントが前の単位に接しているかどうか。
  1 文字の単位に接したコメントの前に空白を足すと、
  対象にするどの版でも図が変わります（既知の差異 `comment-takes-character`）。
  印字はコメントが接しているかどうかを保ちます。

  [fixture: comments/comment-glued-to-a-one-character-word-kept]
  [fixture: comments/comment-takes-a-character-kept]

- 文の隙間にある U+2028 と U+2029 は、書かれたまま印字します。

  [test: U+2028 between the words of a title]

- 既知の差異 `title-digit-after-axis-statement` の入力は、仕様は受理し、
  mermaid.js は拒否します。
  文を別々の行に置くと、mermaid.js が結果を受理し、Db は仕様の読みのままです。

  [fixture: statements-one-per-line/axis-then-title-with-a-digit-split]
  [fixture: statements-one-per-line/axis-band-then-title-with-a-digit-split]

## テキスト、引用符、字句解析器で決まる象限チャートの行

整形は、象限チャートのラベルと title の中の空白を書かれたまま残します。
`accTitle:` が設定するタイトルの中の連続は、書かれたまま残します。
ブラウザがそれをツールチップとして表示し、
対象にするどの版もその連続を描くからです。
それらのテキストの周りの空白は変えます。

[キーワードとテキスト](./quadrant.ja.md#キーワードとテキスト)と
[引用符](./quadrant.ja.md#引用符)を参照してください。

- 2 つの単語の間の改ページ。
  空白やタブではなく、テキストの文字です。
  文字列とその後の単語は、間の空白を保ちます。
  `"a" b` と `"a"b` は別のテキストだからです。
  引用符なしのテキスト、名前、title、アクセシビリティの説明の中の、
  空白とタブの連なりは、空白 1 つで印字します。
  （[同じに描かれるテキスト中の空白の連なり](#同じに描かれるテキスト中の空白の連なり)）。

  [fixture: keywords-and-texts/inner-runs-collapsed]
  [fixture: keywords-and-texts/string-then-text-whitespace-kept]
  [fixture: points/name-inner-runs-collapsed]
  [fixture: titles-and-accessibility-statements/text-inner-whitespace-kept]

- キーワード `title` や `classDef` の後に、空白なしで続く単語は、
  それ自身が単語です。
  `title1: [0.3, 0.6]` は名前 `title1` の点で、空白を置くと title になります。

  [fixture: keywords-and-texts/word-after-title-keyword-is-a-point-name]

- 点の座標はテキストです。
  `0.30` は `0.3` ではありません。

  [fixture: points/coordinates-as-written]

- 後ろにテキストのない軸の矢印は、
  削除すると対象にするどの版でも描画が変わるため、書かれたまま残します。

  [fixture: axes/arrow-only]

- 文字列の中の改行と、引用符のないテキストが持てないものを含む文字列の引用符。
  これらは保ちます。
  `"a: b"` にはコロンがあり、引用符のないテキストはコロンがあると拒否されます。
  中の空白とタブの連なりは、空白 1 つで印字します。
  平易なテキストの引用符は、
  [テキストの引用符](#テキストの引用符)に従って外します。

  [fixture: quotes/strings-runs-collapsed]
  [fixture: quotes/texts-that-need-quotes]
  [fixture: quotes/keywords-and-arrows-in-strings]
  [fixture: multi-line-values/string-with-line-breaks-kept]

- title とアクセシビリティのテキストの中の `;` はその文字で、
  title の中の空の説明ブロックは title の一部です。

  [fixture: statements-one-per-line/semicolon-in-a-title-is-text]
  [fixture: statements-one-per-line/empty-description-block-in-a-title-stays]

- mermaid.js の行の規則が読む行は、文を 1 行に残し、
  保持する `;` も書かれたままです。
  削除するスタイルの終端は、
  [スタイルの規則](./block.ja.md#スタイル文の末尾のセミコロン)に従います。
  `style` か `classDef`、その後の `:`、`:` との間に空白のない `#`、
  その後の `;` を持つ行です。

  [fixture: statements-one-per-line/line-rule-line-kept-together]
  [fixture: multi-line-statements/semicolon-on-the-last-line-joined]

- コメント行や指令を含む点とアクセシビリティの文は必要な改行を残し、
  [構造の継続行](#コメントやディレクティブの前後の構造の継続行)をそろえ、
  継続行を文より 1 段深く置きます。

  [fixture: multi-line-statements/comment-line-inside-kept]
  [fixture: multi-line-statements/directive-inside-kept]
  [fixture: quadrant/multi-line-statements/comment-after-point-colon-kept]

- コメントが前の単位に接しているかどうか。
  1 文字の単位に接したコメントの前に空白を足すと、
  対象にするどの版でも図が変わります（既知の差異 `comment-takes-character`）。
  印字はコメントが接しているかどうかを保ちます。

  [fixture: comments/comment-glued-to-a-one-character-word-kept]
  [fixture: comments/comment-takes-a-character-kept]

- U+2028、U+2029、U+00A0 は、テキスト、名前、title、
  アクセシビリティのテキストの中では単語の文字で、
  隙間にあっても書かれた場所に残ります。

  [test: U+2028 between the words of a text]
  [test: U+2028 around the arrow of an axis]

通常の点とクラスのスタイルは `name: value` と印字します。
スタイルのプロパティは、名前に 1 つの値を与えるので、
最初のコロンはキーのコロンです。
コロンの前を空けず、後ろに空白を 1 つ置く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
正規化するのは最初のコロンに接する ASCII 空白とタブだけです。
通常の `color` と `stroke-color` の値を小文字にするほかは、値の綴りを保ちます。
小文字の形は、quadrant 図の例が小文字の色を 7 個使い、それ以外を使わないため、
[規則 3](./printed-form.ja.md#3-綴り)が与えます。
[同じに描かれる色](#同じに描かれる色)を参照してください。
注釈類、ASCII 空白とタブ以外の空白文字、セミコロン、
2 個目のコロンがあるスタイルや、保護対象のセミコロン行にあるスタイルの内部は、
書かれたまま保ちます。
2 個目のコロンの後の後置部分は解釈しません。

[fixture: quadrant/styles/style-colon-padding]
[fixture: quadrant/styles/style-colon-tab-padding]
[fixture: quadrant/styles/style-extra-colon-kept]
[fixture: quadrant/styles/style-directive-kept]
[fixture: quadrant/styles/style-semicolon-protected]

## 空白や字句解析器で決まるブロック図の行

整形はブロック図の空白の多くを変えます。

[行](./block.ja.md#行)、[形](./block.ja.md#形)、
[スタイル](./block.ja.md#スタイル)、
[複数行の文](./block.ja.md#複数行の文)を参照してください。

- ブロック矢印の括弧の中の空白は、除くと対象にするどの版でも描画が変わるため、
  書かれたまま残します。
  `(right down)` の向きは `right ` で、`( up)` の向きは ` up` です。

  [fixture: shapes/block-arrow-directions-as-written]
  [fixture: shapes/block-arrow-directions-whitespace-kept]

- `class` の空白。
  id の空白と、図の CSS が `class` 属性の値を読める場合のクラス名の空白です。
  詳しくは [CSS が読めるクラスのテキスト](#css-が読めるクラスのテキスト)
  を参照してください。

  [fixture: styles/class-ids-as-written]
  [fixture: styles/class-name-runs-collapsed]
  [fixture: styles/class-name-with-a-comma-runs-collapsed]
  [fixture: styles/class-name-runs-kept-selector-contains]
  [fixture: styles/class-name-with-a-comma-runs-kept]

- `%%` で始まる文。
  ノードの後の `%%x` を別の行へ移すと、対象にするどの版でも図が変わるので、
  そのような文がある行は 1 行のまま残します。

  [fixture: rows/percent-id-stays-in-its-row]
  [fixture: rows/percent-id-keeps-columns-with-it]
  [fixture: rows/percent-id-after-end-not-moved]
  [fixture: rows/percent-id-after-the-header-stays-on-the-line]
  [fixture: comments/percent-in-a-line-is-an-id]

- 辺の連鎖 `A --> B --> C` は、分けると対象にするどの版でも描画が変わるため、
  1 つの文のまま 1 行に残します。

  [fixture: edges/chain-on-one-line]

- mermaid.js の行の規則が読む行は、文を 1 行に残し、
  保持する `;` も書かれたままです。
  削除するスタイルの終端は、
  [スタイルの規則](./block.ja.md#スタイル文の末尾のセミコロン)に従います。
  `style` か `classDef`、その後の `:`、`:` との間に空白のない `#`、
  その後の `;` を持つ行です。

  [fixture: multi-line-statements/line-rule-line-kept]
  [fixture: multi-line-statements/line-rule-line-kept-with-columns]
  [fixture: multi-line-statements/line-rule-line-kept-with-composite]

- コメント行や指令を含む文は必要な改行を残し、
  [構造の継続行](#コメントやディレクティブの前後の構造の継続行)をそろえ、
  継続行を文より 1 段深く置きます。

  [fixture: multi-line-statements/comment-line-inside-kept]
  [fixture: multi-line-statements/directive-inside-kept]
  [fixture: block/multi-line-statements/comment-after-classdef-keyword-kept]

- U+0085 は mermaid.js が空白として読まず、id の文字です。
  文の隙間にある U+2028 と U+2029 は、書かれたまま印字します。

  [test: U+0085 inside an id] [test: U+2028 between two statements of a row]

## U+2028 か U+2029 の後のコメント行

この共通の除去はagentflowのコメント保持サイズ分岐の外で適用します。
[Agentflowの値、コメント、既定のサイズ境界](#agentflowの値コメント既定のサイズ境界)
を参照してください。

mermaid.js は、本文を読む前に、コメント行を取り除きます。
コメント行 `%%` は、その前の空白だけの行とディレクティブ、
そして行を終える改行と一緒に取り除かれます（仕様の
[コメント行](../../spec/docs/common.ja.md#コメント行) のコメント領域）。
領域が U+2028 か U+2029 の直後、またはこの種の別の領域が終わる所に始まるとき、
領域の前のテキストと後のテキストは 1 行になります。
`alt`、U+2028、`%% e`、行 ` a` は `alt a` です。

[corpus fixture: common/comment-after-u2028]
[corpus fixture: flowchart/comment-lines-after-separator-006f79fb]

`#` のコメントはこの種の領域ではなく、その図の字句解析が読みます。
`%%` の後に何もない行や、ディレクティブではないのに `%%{` で始まる行も、
領域ではありません。
mermaid.js はこれらをコメント行として取り除かず、class 図が自分で読みます。
領域の後ろに空白がなければ、その後のテキストは前のテキストに続きます。
ER 図では、`A`、U+2028、`%% c`、行 `Bar` が 1 つの名前になります。
その名前は `A`、U+2028、`Bar` です。
quadrant 図では、`classDef` のクラスの名前が同じように続きます。

[corpus fixture: er/lex-name-line-separator-comment-line]
[corpus fixture: er/lex-name-two-comment-regions]
[corpus fixture: er/lex-quoted-name-line-separator-comment-line]
[corpus fixture: quadrant/lex-classdef-name-line-separator-comment-line]
[corpus fixture: quadrant/db-classdef-name-starts-with-line-separator-comment-line]

mermaid.js がこう読む行は、ソースの何行にもまたがります。
整形は、その行の空白と改行を、最初の行から終わりまで、その上にある文ごと、
書かれたまま残します。
文の間の空白は整形せず、コメント行の後の行も字下げしません。
これはすべての文、ブロックの開始行、ヘッダーに共通の 1 つの規則で、
例外は 3 つです。
agentflow 図をふつうの配置で印字するときは、図は既定の大きさより小さく、
mermaid.js がコメントを残すので、そこで行は結ばれません。
詳しくは [Default size branches](./agentflow.ja.md#default-size-branches)
を参照してください。
コメント行の前の U+2028 か U+2029 は空白 1 つにして印字し、値の中では残し、
コメント行の後の行はふつうの段に置きます。
詳しくは
[Agentflowの値、コメント、既定のサイズ境界](#agentflowの値コメント既定のサイズ境界)
を参照してください。
eventmodeling 図をふつうの配置で印字するときは、
コメント行の前の U+2028 か U+2029 を、空白 1 つにして印字します。
詳しくは [Default size branches](./eventmodeling.ja.md#default-size-branches)
を参照してください。
ただし、`title`、`accTitle`、`accDescr` の値の中では残します。
詳しくは [Comments](./eventmodeling.ja.md#comments) を参照してください。
コメント行の後の行は、前の文の続きなら、文の後続の行と同じく 1 段深く置き、
文を始めるなら、文の段に置きます。
詳しくは [Long lines](./eventmodeling.ja.md#long-lines) を参照してください。
mindmap では、U+2028 か U+2029 が、
ノードかヘッダーの後の図のコメントを終えるとき、その後のコメント行と、
それに続くコメント行を、それぞれ自分の行に置き、ノードの行はその後に続きます。
詳しくは [行区切り文字](./mindmap.ja.md#行区切り文字) を参照してください。
それ以外では、`%%` がノードのテキストの文字であるときも含め、
mindmap もこの規則に従います。
そのようなコメント行が途中で切る図のコメントも、
書かれたまま印字します（[行区切り](./sequence.ja.md#行区切り)を参照）。
領域が名前の中にあるときも同じです。
ER 図と quadrant 図が、これにあたります。
ER 図では、そのような行にある実体のブロックだけは、
空白を最後まで書かれたままにはしません。
`{` までの行は書かれたまま残り、空でないブロックでは、
`{` の後ろにあるものも書かれたまま残り、その後の属性と `}` は、
ほかの実体と同じに置きます。
通常どおり印字する属性と閉じる行は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
属性を実体の行より1段深く、閉じる `}` をその行と同じ段に置きます。
Prettier がブロックの中の行を 1 段深く、
閉じる行を開く行と同じ段に印字する形です。
ただし `}` が、そのようなコメント行が始まる行にあるときは、
書かれたまま残ります（[ER](./er.ja.md#複数行の文)を参照）。

[test: mindmap/line-separators/comment-region-continuation-kept]
[test: eventmodeling/long-lines/comment-region-continuation-one-level-deeper]
[test: eventmodeling/statements-one-per-line/comment-region-joined-statement-at-the-statement-level]
[test: U+2028 before a `%%` comment after the text of the title of the header line of an eventmodeling diagram stays as written]
[test: U+2028 before a comment line and a directive]
[test: U+2028 after a comment on the header line]

[test: block/shapes/comment-region-keeps-the-directions-of-a-block-arrow]
[test: er/accessibility-statements/comment-region-keeps-the-text-line]
[test: block/indentation/comment-region-keeps-a-joined-statement-line]
[test: block/indentation/comment-region-keeps-a-joined-line-in-a-composite]
[test: er/indentation/comment-region-keeps-a-joined-statement-line]
[test: er/indentation/comment-region-keeps-a-joined-line-in-a-subgraph]
[test: c4/indentation/comment-region-keeps-a-joined-statement-line]
[test: class/indentation/comment-region-keeps-a-joined-statement-line]
[test: class/member-bodies/comment-region-keeps-a-joined-member-line]
[test: class/whitespace-between-tokens/comment-region-keeps-a-joined-name-line]
[test: class/empty-description-blocks/comment-region-keeps-a-joined-member-line]
[test: flowchart/indentation/comment-region-keeps-a-joined-statement-line]
[test: flowchart/direction/comment-region-keeps-a-joined-direction-statement]
[test: flowchart/subgraph-header/comment-region-keeps-a-joined-header-line]
[test: swimlane/indentation/comment-region-keeps-a-joined-statement-line]
[test: gantt/indentation/comment-region-keeps-a-joined-statement-line]
[test: gantt/accessibility-statements/comment-region-keeps-a-joined-line]
[test: ishikawa/indentation/comment-region-keeps-a-joined-line]
[test: ishikawa/root-on-header-line/comment-region-keeps-a-joined-line]
[test: ishikawa/root-indentation/comment-region-keeps-a-joined-line]
[test: journey/indentation/comment-region-keeps-a-joined-statement-line]
[test: journey/accessibility-statements/comment-region-keeps-a-joined-line]
[test: kanban/indentation/comment-region-keeps-a-joined-line]
[test: kanban/header/comment-region-keeps-a-joined-line]
[test: kanban/nodes-one-per-line/comment-region-keeps-a-joined-line]
[test: mindmap/indentation/comment-region-keeps-a-joined-line]
[test: mindmap/root-on-header-line/comment-region-keeps-a-joined-line]
[test: quadrant/titles-and-accessibility-statements/comment-region-keeps-a-joined-description-line]
[test: quadrant/empty-description-blocks/comment-region-keeps-a-joined-closing-line]
[test: requirement/indentation/comment-region-keeps-a-joined-statement-line]
[test: requirement/bodies/comment-region-keeps-a-joined-opening-line]
[test: requirement/empty-description-blocks/comment-region-keeps-a-joined-closing-line]
[test: requirement/accessibility-statements/comment-region-keeps-a-joined-text-line]
[test: sequence/indentation/comment-region-keeps-a-joined-line-in-a-block]
[test: state/indentation/comment-region-keeps-a-joined-line-in-a-composite]
[test: state/composite-states/comment-region-keeps-a-joined-opening-line]
[test: timeline/indentation/comment-region-keeps-a-joined-statement-line]
[test: timeline/periods-and-events/comment-region-keeps-a-joined-event-line]
[test: timeline/event-statements/comment-region-keeps-a-joined-peer-event-line]
[test: timeline/header-and-direction/comment-region-keeps-a-joined-event-line-after-the-header]
[test: timeline/accessibility-statements/comment-region-keeps-a-joined-description-line]
[test: treeview/indentation/comment-region-keeps-a-joined-node-line]
[test: treeview/carried-indentation/comment-region-keeps-a-joined-node-line]
[test: xychart/indentation/comment-region-keeps-a-joined-statement-line]
[test: xychart/accessibility-statements/comment-region-keeps-a-joined-description-line]
[test: xychart/empty-description-blocks/comment-region-keeps-a-joined-closing-line]
[test: an agentflow diagram below the default size puts the line after a comment line after U+2028 at its ordinary depth]
[test: an agentflow diagram keeps U+2028 before a comment line in the body of a description block]
[test: an eventmodeling diagram keeps U+2028 before a comment line in the value of accTitle on the header line]
[test: an eventmodeling diagram keeps U+2028 before a comment line in the value of accDescr on the header line]
[test: a mindmap puts a comment line after U+2028 that ends a comment of the header on a line of its own]
[test: an agentflow diagram keeps U+2029 before a comment line in the body of a description block]
[test: an eventmodeling diagram keeps U+2029 before a comment line in the value of accTitle on the header line]
[test: an eventmodeling diagram keeps U+2029 before a comment line in the value of accDescr on the header line]
[test: a mindmap puts a comment line after U+2029 that ends a comment of the header on a line of its own]
[test: a mindmap puts each comment line after U+2028 that ends a comment of the header on a line of its own]
[test: a mindmap puts a comment line after U+2028 that ends a comment after a node on a line of its own]
[test: a mindmap puts a comment line after U+2029 that ends a comment after a node on a line of its own]
[test: a mindmap keeps a line that a comment line after U+2029 joins where the separator ends no diagram comment]
[test: a mindmap keeps a line that a comment line after U+2028 joins after a node text that holds %%]

`;` がテキストの文字として行を一緒に残す行は、たとえば `title T;` や、
kanban の section のテキスト `S[x;]` で、U+2028 か U+2029 の後のコメント行ごと、
書かれたまま印字します。
コメント行の後に続くものが、文の行でも、空行でも、テキストの終わりでも同じです。
ここでは、コメント行は自分の行に置かれません。
`;` が行を残さない行では、コメント行は、後ろに空行が続くとき、
またはテキストの終わりまでコメント行、ディレクティブの行、
空白だけの行しか続かないときに自分の行に置かれ、
間に空行を挟まずに文が続くときは、
書かれたまま残ります（[Title](./treemap.ja.md#title)を参照）。
整形は止まりません。

[test: treemap: a title with a `;` inside, U+2028, a directive, three spaces, and a comment]
[test: treemap: a title with a `;` inside, a directive, U+2028, three spaces, a comment, and an empty line]
[test: treemap: a title with a `;` inside, a directive, U+2028, a directive, U+2028, three spaces, and a comment]
[test: pie: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: pie: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: radar: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: radar: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: packet: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: packet: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: architecture: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: architecture: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: wardley: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: wardley: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: gitGraph: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: gitGraph: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: info: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: info: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: cynefin: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: cynefin: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: kanban: a section with a `;` in its text, U+2028, a comment, and an empty line]
[test: kanban: a section with a `;` in its text, U+2028, and a comment at the end of the text]
[test: treemap: a title that ends with a `;`, U+2028, a comment, and an empty line]
[test: treemap: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: railroad: a title that ends with a `;`, U+2028, and a comment at the end of the text]
[test: treemap: a title that ends with a `;`, a space, U+2028, a directive, two spaces, a comment, and an empty line]
[test: treemap: a title that ends with a `;`, a space, U+2029, a directive, two spaces, a comment, and an empty line]
[test: treemap: an accTitle that ends with a `;`, U+2028, a directive, two spaces, a comment, and an empty line]
[test: a radar chart: a title, U+2028 or U+2029, a comment, an empty line, and a statement]
[test: a radar chart: a title, U+2028 or U+2029, a comment, and a statement with no empty line between]
[test: a radar chart: a title that ends with a `;`, U+2028 or U+2029, a comment, and a statement with no empty line between]
[test: a radar chart: a title that ends with a `;`, U+2029, a comment, and an empty line]
[test: a radar chart: a title that ends with a `;`, U+2029, and a comment at the end of the text]
[test: a radar chart: a U+2028 or U+2029 before a comment at the end of the text, after a title or an accessibility line]

コメント行を自分の行に置くときは、その前の U+2028 か U+2029 を除き、
コメント行とその後の各行を、普通の行と同じように置きます。
block 図の終わりの `style a fill:#F00`、U+2028、`%% c` は、
`style a fill: #f00` と、次の行の `%% c` に印字します。
エディターは U+2028 や U+2029 を、何も表示しないか改行として表示するので、
その後のコメントは、文の行の上の、
読み手がコメントを探さない所に置かれることになります。
自分の行に置けば、コメント行として読めます。
この形は、AGENTS.md の 4 が、
同じに描かれるほかの形より読みにくい形を与える規則として、直すものと述べる、
そのような行を書かれたまま残す形を直したものです。
Gantt のタイトルの終わりの U+2028 と U+2029 は、
除くと対象にするどの版も描画が変わるため、残します。
user journey のタイトルの終わり、timeline の期間とイベントの終わりでも、
U+2028 か U+2029 を除くと対象にするどの版も描画が変わるため、
行を書かれたまま残します。
mindmap のノードのテキストの終わりでは、
除くと対象にするどの版も既定のレイアウトと、
12.0.0 と 12.3.0 の `dagre` で描画が変わるため、行を書かれたまま残します。
kanban のボードの列とカードのテキストの終わりでは、除くと 11.7.0、11.17.2、
12.0.0、12.3.0 で描画が変わるため、行を書かれたまま残します。
ER 図のエンティティの名前と関係のラベルの終わりでは、
対象にするどの版も既定のレイアウトと 12.0.0 と 12.3.0 の `dagre` で、
その文字がない形を拒否するため、行を書かれたまま残します。
swimlane 図の `style` の値の終わりでは、除くと 11.17.2、12.0.0、
12.3.0 で描画が変わるため、行を書かれたまま残します。
treemap の `classDef` の値の終わりでは、その文字が値に入り、
CSS が宣言を落とすので、書かれた形では葉が透明に描かれます。
その文字を除いてコメントを自分の行に置くと、
対象にするどの版でも葉が赤く塗られて描画が変わるため、
行を書かれたまま残します（`classDef treemapNode fill: red`、U+2028、`%% c`）。
class 図の `style` の値の終わりでは、除くと、
対象にするどの版も既定のレイアウトと 12.0.0 と 12.3.0 の `dagre` で、
スタイルを描かなくなり、SVG が変わるため、行を書かれたまま残します。
mermaid.js がどちらかの文字を treeView 図のノードとして読む所では、
除くと 11.17.2、12.0.0、12.3.0 で描画が変わるため、行を書かれたまま残します。
ER 図の引用符で囲んだ関係のラベルの後で、それをエンティティとして読む所では、
対象にするどの版も既定のレイアウトと 12.0.0 と 12.3.0 の `dagre` で、
その文字がない形を拒否するため、行を書かれたまま残します。
それがないテキストを mermaid.js が拒否する行も、同じく残します。
テキストの終わりで、空白だけの行が後に続く treemap のタイトルです。
flowchart の `style` の値も、それを残します。
それがないと、対象の版の 1 つがスタイルを別に描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: block: style-ls-before-a-comment-at-the-end-of-the-text-is-dropped]
[test: block: style-ls-before-two-comment-lines-at-the-end-of-the-text-is-dropped]
[test: block: style-ls-before-a-comment-line-and-an-empty-line-at-the-end-is-dropped]
[test: block: style-ls-before-a-comment-line-and-a-whitespace-only-line-at-the-end-is-dropped]
[test: block: style-ls-before-a-comment-line-a-directive-line-and-a-comment-line-at-the-end-is-dropped]
[test: a Gantt title that ends with U+2028 before a comment line at the end of the text]
[test: a user journey title that ends with U+2028 before a comment line at the end of the text]
[test: a timeline event that ends with U+2028 before a comment line at the end of the text]
[test: a mindmap node that ends with U+2028 before a comment line at the end of the text]
[test: a kanban card that ends with U+2028 before a comment line at the end of the text]
[test: kanban: separator-then-comment-at-end-of-text]
[test: an ER entity name that ends with U+2028 before a comment line at the end of the text]
[test: a treeView node, U+2028, and a comment line at the end of the text]
[test: a timeline period that ends with U+2028 before a comment line at the end of the text]
[test: an ER relationship label that ends with U+2028 before a comment line at the end of the text]
[test: an ER relationship label in quotes, U+2028, and a comment line at the end of the text]
[test: a treemap title, U+2028, a comment line, and a line of whitespace only at the end of the text]
[test: a class style that ends with U+2028 before a comment line at the end of the text]
[test: a class style that ends with U+2028 before a comment line and a directive line at the end of the text]
[test: a class style that ends with U+2028 before two comment lines and a directive line at the end of the text]
[test: a class style that ends with U+2028 before a comment line, an empty line, and a statement]
[test: a flowchart style that ends with U+2028 before a comment line and a directive line at the end of the text]
[test: a flowchart style that ends with U+2028 before two comment lines and a directive line at the end of the text]
[test: a flowchart style that ends with U+2028 before a comment line, an empty line, and a statement]
[test: a swimlane style that ends with U+2028 before a comment line at the end of the text]
[test: a swimlane style that ends with U+2028 before a comment line and a directive line at the end of the text]
[test: a swimlane style that ends with U+2028 before two comment lines and a directive line at the end of the text]
[test: a swimlane style that ends with U+2028 before a comment line, an empty line, and a statement]
[test: a treemap classDef that ends with U+2028 before a comment line at the end of the text]
[test: a treemap classDef that ends with U+2028 before a comment line and a directive line at the end of the text]
[test: a treemap classDef that ends with U+2028 before a comment line, an empty line, and a statement]
[test: a treemap classDef of the node class that ends with U+2028 before two comment lines and a directive line]

ER 図では、そのような行の文について、スタイルの色、関係の語、
1 語の名前の引用符のように普通の行と別に印字するものを、
[ER](./er.ja.md#属性の空白)が述べています。
flowchart、class、state でも、そのような行で、コンマが色に直後に続くか、
空白かタブを挟んで続くときは、色を小文字に印字します。
ただし、[同じに描かれる色](#同じに描かれる色)が書かれたまま残す色は別です。
class 図の `classDef` と、
2 つ目以降のスタイルに `:` がない state 図の `style` です。
class 図の `classDef k fill:#FFF,stroke:#ABC` と、
state 図の `style A fill:#F00,x` は、色を書かれたまま残します。

[test: a color before a comma in a style statement that a comment line after U+2028 joins in a flowchart is printed in lower case]
[test: a color before a comma after a space in a style statement that a comment line after U+2028 joins in a flowchart is printed in lower case]
[test: a color before a comma in a style statement that a comment line after U+2028 joins in a class diagram is printed in lower case]
[test: a color before a comma after a space in a style statement that a comment line after U+2028 joins in a class diagram is printed in lower case]
[test: a color before a comma in a style statement that a comment line after U+2028 joins in a state diagram is printed in lower case]
[test: a color before a comma after a space in a style statement that a comment line after U+2028 joins in a state diagram is printed in lower case]
[test: a color before a comma in a style statement that a comment line after U+2028 joins in an ER diagram is printed in lower case]
[test: a color before a comma after a space in a style statement that a comment line after U+2028 joins in an ER diagram is printed in lower case]
[test: a color before a comma after a tab in a style statement that a comment line after U+2028 joins in a flowchart is printed in lower case]
[test: a color before a comma after a tab in a style statement that a comment line after U+2028 joins in a class diagram is printed in lower case]
[test: a color before a comma after a tab in a style statement that a comment line after U+2028 joins in a state diagram is printed in lower case]
[test: a color before a comma after a tab in a style statement that a comment line after U+2028 joins in an ER diagram is printed in lower case]
[test: a color before a comma after a tab in a style statement that a comment line after U+2028 joins, the comma followed by a property, in a flowchart is printed in lower case]
[test: a color before a comma that a word without a colon follows in a style statement that a comment line after U+2028 joins in a flowchart is printed in lower case]
[test: a color before a comma at once in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a flowchart is printed in lower case]
[test: a color before a comma after a space in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a flowchart is printed in lower case]
[test: a color before a comma after a tab in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a flowchart is printed in lower case]
[test: a color before a comma that a word without a colon follows in a classDef statement that a comment line after U+2028 joins in a flowchart is printed in lower case]
[test: a color before a comma at once in a style statement that a comment line after U+2028 joins, the comma followed by a property, in a class diagram is printed in lower case]
[test: a color before a comma after a space in a style statement that a comment line after U+2028 joins, the comma followed by a property, in a class diagram is printed in lower case]
[test: a color before a comma after a tab in a style statement that a comment line after U+2028 joins, the comma followed by a property, in a class diagram is printed in lower case]
[test: a color before a comma that a word without a colon follows in a style statement that a comment line after U+2028 joins in a class diagram is printed in lower case]
[test: a color before a comma at once in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a class diagram stays as written]
[test: a color before a comma after a space in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a class diagram stays as written]
[test: a color before a comma after a tab in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a class diagram stays as written]
[test: a color before a comma that a word without a colon follows in a classDef statement that a comment line after U+2028 joins in a class diagram stays as written]
[test: a color before a comma at once in a style statement that a comment line after U+2028 joins, the comma followed by a property, in a state diagram is printed in lower case]
[test: a color before a comma after a space in a style statement that a comment line after U+2028 joins, the comma followed by a property, in a state diagram is printed in lower case]
[test: a color before a comma after a tab in a style statement that a comment line after U+2028 joins, the comma followed by a property, in a state diagram is printed in lower case]
[test: a color before a comma that a word without a colon follows in a style statement that a comment line after U+2028 joins in a state diagram stays as written]
[test: a color before a comma at once in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a state diagram is printed in lower case]
[test: a color before a comma after a space in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a state diagram is printed in lower case]
[test: a color before a comma after a tab in a classDef statement that a comment line after U+2028 joins, the comma followed by a property, in a state diagram is printed in lower case]
[test: a color before a comma that a word without a colon follows in a classDef statement that a comment line after U+2028 joins in a state diagram is printed in lower case]

[test: a comment line after U+2028 inside the name of an ER entity with an attribute block over several lines]
[test: an attribute block of an entity that follows another entity on the line, after a comment line after U+2028]
[test: an attribute block of an entity that follows a name that a comment line cuts, and a comment line after U+2028 after its closing brace]
[test: two spaces before the opening brace of an entity that follows a name that a comment line cuts]
[test: a comment line after U+2028 inside the name of an ER entity]
[test: a comment line after U+2029 inside the name of an ER entity]
[test: a comment line after U+2028 inside the name of an ER entity that follows a name in quotes]
[test: a comment line after U+2028 inside the name of a class]
[test: a comment line after U+2029 inside the name of a class]

kanban、treemap、treeView、pie、info、gitgraph、packet、architecture、radar、
wardley、railroad、cynefin の印字側は、行を自分で組みます。
U+2028 や U+2029 の後のコメント行の前の隙間は、行が印字側の残す `;` を持つとき、
文の終わりからコメントの終わりまで、書かれたまま印字します。
その `;` は、テキストの中の `;` か、
コメントを終わらせる `;` です（[`;` を含む行](#-を含む行)を参照）。
U+2028 と U+2029 の 1 つか 2 つ、その周りの空白、その前、間、
後ろのディレクティブも、書かれたまま残ります。
`title T`、U+2028、空白 3 つ、`%% d;` は、空白 3 つのまま印字されます。
行がそのような `;` を持たないときは、図種の組み方が決めます。
その行の隙間の前にディレクティブがあり、コメントが `;` で終わらないときも、
図種の組み方が決めます。
architecture、radar、wardley の title は、
最後のディレクティブとコメントの間の空白を、
それぞれの規則のとおりに印字します（詳しくは、
[Accessibility lines](./radar.ja.md#accessibility-lines) を参照）。

[test: kanban title: two separators before a comment that ends in a semicolon]
[test: kanban title: a U+2028 before a comment that ends in a semicolon]
[test: kanban title: a U+2029 before a comment that ends in a semicolon]
[test: kanban title: a U+2029 and a U+2028 before a comment that ends in a semicolon]
[test: kanban title: three spaces between a U+2028 and a comment that ends in a semicolon]
[test: kanban title: a tab between a U+2028 and a comment that ends in a semicolon]
[test: kanban title: a comment that ends in a semicolon touches the U+2028]
[test: kanban title: spaces after a comment that ends in a semicolon]
[test: kanban title: a space between the two separators before a comment that ends in a semicolon]
[test: kanban title: a comment line after the comment]
[test: kanban title: a directive line after the comment]
[test: kanban title: a statement after the comment]
[test: kanban title: the end of the text with no line break after the comment]
[test: kanban title: two semicolons that end the comment]
[test: kanban title: a directive before the separators]
[test: kanban title: a directive between the separators]
[test: kanban title: a directive after the separators and before the comment]
[test: kanban title: a semicolon in the text and a comment without a semicolon]
[test: kanban title: a comment without a semicolon after two separators]
[test: treemap title: two separators before a comment that ends in a semicolon]
[test: treemap title: a U+2028 before a comment that ends in a semicolon]
[test: treemap title: a U+2029 before a comment that ends in a semicolon]
[test: treemap title: a U+2029 and a U+2028 before a comment that ends in a semicolon]
[test: treemap title: three spaces between a U+2028 and a comment that ends in a semicolon]
[test: treemap title: a tab between a U+2028 and a comment that ends in a semicolon]
[test: treemap title: a comment that ends in a semicolon touches the U+2028]
[test: treemap title: spaces after a comment that ends in a semicolon]
[test: treemap title: a space between the two separators before a comment that ends in a semicolon]
[test: treemap title: a comment line after the comment]
[test: treemap title: a directive line after the comment]
[test: treemap title: a statement after the comment]
[test: treemap title: the end of the text with no line break after the comment]
[test: treemap title: two semicolons that end the comment]
[test: treemap title: a directive before the separators]
[test: treemap title: a directive between the separators]
[test: treemap title: a directive after the separators and before the comment]
[test: treemap title: a semicolon in the text and a comment without a semicolon]
[test: treemap title: a comment without a semicolon after two separators]
[test: treeview title: two separators before a comment that ends in a semicolon]
[test: treeview title: a U+2028 before a comment that ends in a semicolon]
[test: treeview title: a U+2029 before a comment that ends in a semicolon]
[test: treeview title: a U+2029 and a U+2028 before a comment that ends in a semicolon]
[test: treeview title: three spaces between a U+2028 and a comment that ends in a semicolon]
[test: treeview title: a tab between a U+2028 and a comment that ends in a semicolon]
[test: treeview title: a comment that ends in a semicolon touches the U+2028]
[test: treeview title: spaces after a comment that ends in a semicolon]
[test: treeview title: a space between the two separators before a comment that ends in a semicolon]
[test: treeview title: a comment line after the comment]
[test: treeview title: a directive line after the comment]
[test: treeview title: a statement after the comment]
[test: treeview title: the end of the text with no line break after the comment]
[test: treeview title: two semicolons that end the comment]
[test: treeview title: a directive before the separators]
[test: treeview title: a directive between the separators]
[test: treeview title: a directive after the separators and before the comment]
[test: treeview title: a semicolon in the text and a comment without a semicolon]
[test: treeview title: a comment without a semicolon after two separators]
[test: pie title: two separators before a comment that ends in a semicolon]
[test: pie title: a U+2028 before a comment that ends in a semicolon]
[test: pie title: a U+2029 before a comment that ends in a semicolon]
[test: pie title: a U+2029 and a U+2028 before a comment that ends in a semicolon]
[test: pie title: three spaces between a U+2028 and a comment that ends in a semicolon]
[test: pie title: a tab between a U+2028 and a comment that ends in a semicolon]
[test: pie title: a comment that ends in a semicolon touches the U+2028]
[test: pie title: spaces after a comment that ends in a semicolon]
[test: pie title: a space between the two separators before a comment that ends in a semicolon]
[test: pie title: a comment line after the comment]
[test: pie title: a directive line after the comment]
[test: pie title: a statement after the comment]
[test: pie title: the end of the text with no line break after the comment]
[test: pie title: two semicolons that end the comment]
[test: pie title: a directive before the separators]
[test: pie title: a directive between the separators]
[test: pie title: a directive after the separators and before the comment]
[test: pie title: a semicolon in the text and a comment without a semicolon]
[test: pie title: a comment without a semicolon after two separators]
[test: kanban column: two separators before a comment that ends in a semicolon]
[test: kanban card: a U+2028 before a comment that ends in a semicolon]
[test: kanban card: three spaces between a U+2028 and a comment that ends in a semicolon]
[test: treemap classDef: two separators before a comment that ends in a semicolon]
[test: treemap classDef: three spaces between a U+2028 and a comment that ends in a semicolon]
[test: treemap classDef: a tab between a U+2028 and a comment that ends in a semicolon]
[test: treemap classDef two styles: two separators before a comment that ends in a semicolon]
[test: treemap classDef without a style: two separators before a comment that ends in a semicolon]
[test: treemap classDef: a statement after the comment]
[test: treemap classDef: a directive before the separators]
[test: pie accTitle: two separators before a comment that ends in a semicolon]
[test: pie title: a directive, a U+2028, two spaces, and a comment that ends in a semicolon]
[test: architecture title: two separators before a comment that ends in a semicolon]
[test: cynefin title: two separators before a comment that ends in a semicolon]
[test: gitgraph title: two separators before a comment that ends in a semicolon]
[test: radar title: two separators before a comment that ends in a semicolon]
[test: info title: two separators before a comment that ends in a semicolon]
[test: packet title: two separators before a comment that ends in a semicolon]
[test: wardley title: two separators before a comment that ends in a semicolon]
[test: railroad title: two separators before a comment that ends in a semicolon]
[test: a `;` before the U+2028 between two directives, a comment follows the last directive after two spaces, the text ends, in a title of a radar chart]

ブロック図には、上の規則の例外が 2 つあります。
composite ブロックの開始行は、コロンの行に名前があるときは、
コロンの後の隙間を普通の開始行と同じに印字し、
コメント領域がコロンにすぐ続くときは、書かれたまま残します。
[複数行の文](./block.ja.md#複数行の文)を参照してください。
`block:`、空白 3 つ、U+2028、`%% keep`、次の行の `G:2` では、その隙間を除くと、
対象にするどの版も別の図を描きます。
composite の id を `G` でなく `%%`、幅を 2 でなく 1 と読み、
`A` の前に `keep` と `G` を子として読みます。
この隙間は、描かれる図を保つために残します。

[test: block: composite colon followed by a U+2028 comment region and a name at column one]

どの文でも、文が続かず、空白でない最後の行がコメントを含むとき、
コメント行の前の U+2028 や U+2029 は落とし（前の行に `;` があるときと、`style`、
`classDef`、`class` ではない文の後に空白を挟んでコメントが続くときは別です。
その節が文ごとに述べます）、コメント行は自分の行に置きます。
[行区切り文字](./block.ja.md#行区切り文字)を参照してください。
ブロック図では、そのような行の文について、
スタイルの色のように普通の行と別に印字するものも、そこに書いてあります。

[test: a directive line and then a comment line, to the end of the text, after a style statement and a U+2028]
[test: a comment line, a directive line, and a comment line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: an empty line, a directive line, and a comment line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a directive line, an empty line, and a comment line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: two directive lines and a comment line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a node and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node with a label and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a width and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a semicolon, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node with a semicolon in its label, to the end of the text, after a U+2028: the U+2028 stays]
[test: an edge and a semicolon, to the end of the text, after a U+2028: the U+2028 stays]
[test: a width and a semicolon, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and a semicolon, to the end of the text, after a U+2029: the U+2029 stays]
[test: the end of a composite block and a semicolon, to the end of the text, after a U+2028: the whole composite stays as written]
[test: the end of a composite block and a semicolon, to the end of the text, after a U+2029: the whole composite stays as written]
[test: the end of a composite block, a statement follows the comment line, after a U+2028: the whole composite stays as written]
[test: the end of a composite block and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: a node and no semicolon, to the end of the text, after a U+2029: the U+2029 is dropped]
[test: a node and no semicolon, a statement follows the comment line, after a U+2028: the U+2028 stays]
[test: a node and a semicolon, a statement follows the comment line, after a U+2029: the U+2029 stays]
[test: a node and a semicolon in a comment, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and a comment that a space separates from it, to the end of the text, after a U+2028: the U+2028 stays]
[test: an edge and a comment that a space separates from it, a statement follows the comment line, after a U+2029: the U+2029 stays]
[test: a node and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: the end of a composite block and a comment that touches it, to the end of the text, after a U+2028: the whole composite stays as written]
[test: the end of a composite block and a comment after a space, to the end of the text, after a U+2028: the whole composite stays as written]
[test: the end of a composite block and a directive and a comment after a space, to the end of the text, after a U+2028: the whole composite stays as written]
[test: the end of a composite block and a directive that touches it, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: the end of a composite block and a directive after a space, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: a width and a comment after a space, to the end of the text, after a U+2028: the U+2028 stays]
[test: a width and a comment that touches it, to the end of the text, after a U+2028: the U+2028 stays]
[test: a width and a directive, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an empty block and a comment after a space, to the end of the text, after a U+2028: the U+2028 stays]
[test: an empty block and a comment that touches it, to the end of the text, after a U+2028: the U+2028 stays]
[test: a block arrow and a comment after a space, to the end of the text, after a U+2028: the U+2028 stays]
[test: a block arrow and a comment that touches it, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node with a label and a comment that touches it, to the end of the text, after a U+2028: the U+2028 stays]
[test: an edge and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a directive after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge and a directive after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node, a directive, and a comment after a space, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node, a directive after a space and a comment that touches the directive, to the end of the text, after a U+2028: the U+2028 stays]
[test: an edge, a directive after a space and a comment that touches the directive, to the end of the text, after a U+2028: the U+2028 stays]
[test: an edge and a directive that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node with a width and a comment after a space, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node with a width and a comment that touches it, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node with a width and a directive that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge with a width and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a tab before the comment, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and a run of spaces before the comment, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and a no-break space before the comment, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and U+3000 before the comment, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and a vertical tab before the comment, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and a form feed before the comment, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and U+FEFF before the comment, to the end of the text, after a U+2028: the U+2028 stays]

行に載るものと行の終わりは、mermaid.js が取り除くものから決まります。
図種ごとの文書には、その図種のことを書きます。
[ER](./er.ja.md#複数行の文)、[quadrant](./quadrant.ja.md#複数行の文)、
[class](./class.ja.md#複数行の文)、[block](./block.ja.md#行区切り文字)、
[sequence](./sequence.ja.md#行区切り)、
[flowchart](./flowchart.ja.md#複数行の文)、[state](./state.ja.md#行区切り文字)、
[mindmap](./mindmap.ja.md#行区切り文字)を参照してください。

- 行は、領域が取り除かない最初の改行で終わります。
  コメント行の後の行にあるものは、その行の一部です。
  最初の行で領域の前にある文と、最後の行でテキストの後にある文、
  テキストの後の 2 つ目のコメント行も、その行の一部です。
  タイトルのない `subgraph` 行のその位置の `;` を取り除くと、
  対象にするどの版でも図が変わるので、`;` はその場所に残ります。
  そのような行の CRLF の改行は、
  ほかの所と同じく LF で印字します（[行末](#行末)を参照）。

  [test: a statement on the line after a comment line after U+2028 inside the name of an ER entity]
  [test: a statement before a name on its line, with a comment line after U+2028 inside the name of an ER entity]
  [test: two comment lines with text between them after U+2028 inside the name of an ER entity]
  [test: two comment lines with text between them after U+2028 inside the name of a class]
  [test: a comment line after U+2028 inside the name of an ER entity, with CRLF line breaks]
  [test: a comment line after U+2028 inside the name of a class, with CRLF line breaks]

- 空行、空白だけの行、単独の行にあるディレクティブは、
  その後にコメント行が続くとき、領域に入ります。
  領域と一緒に取り除かれ、数も順序も問わず、行はそれをまたいで続きます。

  [test: an empty line and a comment line after a comment line after U+2028 inside the name of an ER entity]
  [test: a line of only whitespace and a comment line after a comment line after U+2028 inside the name of an ER entity]
  [test: two empty lines and a comment line after a comment line after U+2028 inside the name of an ER entity]
  [test: a directive line and a comment line after a comment line after U+2028 inside the name of an ER entity]
  [test: an empty line, a directive line, and a comment line after a comment line after U+2028 inside the name of an ER entity]
  [test: an empty line and a comment line after a comment line after U+2028 inside the name of a class]
  [test: a line of only whitespace and a comment line after a comment line after U+2028 inside the name of a class]
  [test: two empty lines and a comment line after a comment line after U+2028 inside the name of a class]
  [test: a directive line and a comment line after a comment line after U+2028 inside the name of a class]
  [test: an empty line, a directive line, and a comment line after a comment line after U+2028 inside the name of a class]

- その後にコメント行が続かないとき、それらは行を終わらせます。
  空行、空白だけの行、単独の行にあるディレクティブ（その行の終わりで）、
  そしてテキストの終わりです。
  次の行が何になるかは、図種によります。
  改行の後も文が続く図種では、次の行は文の残りで、それも書かれたまま印字します。
  flowchart の辺の後続行が `-->`、空行、`B` である場合も、
  その行を書かれたまま残します。
  文の残りには、flowchart の辺の残り、requirement のブロック、
  xychart の向きがあります。

  [test: a directive line after a comment line after U+2028, and the rest of an edge on the next line, in a flowchart]
  [test: an empty line after a comment line after U+2028, and the rest of an edge on the next line, in a flowchart]
  [test: an empty line after a comment line after U+2028, and the block of a requirement on the next line]
  [test: a directive line after a comment line after U+2028, and the block of a requirement on the next line]
  [test: an empty line after a comment line after U+2028 at the header, and the orientation on the next line, in an xychart]
  [test: a directive line after a comment line after U+2028 at the header, and the orientation on the next line, in an xychart]

- ディレクティブの中の U+2028 や U+2029
  はディレクティブと一緒に取り除かれるため、図のコメントを終わらせることも、
  途中で切ることもありません。
  そのようなディレクティブの前後にあるコメントの断片は、1 つのコメントのまま、
  書かれたまま印字します。

  [test: a diagram comment joined past a closed directive that holds U+2028]

## フロントマター

`---` の行の間の YAML は、Prettier の YAML 整形で整形します。
`---` の行は書かれたまま残します。

[fixture: flowchart/frontmatter-yaml/formatted]

YAML の字下げは、`tabWidth: 0` でも 1 段に最低 1 つの空白を使います。
字下げはブロックスカラーと入れ子の値を表します。
幅 0 では、どの図種でも、
対象にする版の mermaid.js のすべてがブロックスカラーを拒否し、
入れ子の `config` の値が入れ子でなくなると、図を違って描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
全図種に共通の下限で、読みを保ちます。

[fixture: ishikawa/frontmatter-yaml/zero-width-block-scalar-title]
[fixture: ishikawa/frontmatter-yaml/zero-width-nested-title]
[fixture: ishikawa/frontmatter-yaml/zero-width-nested-config]
[fixture: flowchart/frontmatter-yaml/zero-width-nested-title]

`---` の行が字下げされているときと、
整形した YAML の行が `---` の行の形（仕様の
[フロントマター](../../spec/docs/common.ja.md#フロントマター) ）をしていて、
フロントマターを途中で終わらせるときは、YAML を書かれたまま残します。
Prettier はそうした行を印字します。
`%YAML` の指示子の後の `--- !!map` を `---` と `!!map` の 2 行に印字します。
したがって、`%YAML 1.2` の指示子の後の `--- !!map` は書かれたまま残します。
どの図種でも、対象にする版の mermaid.js のすべてが、書かれた形を受け付け、
2 行に分けた形を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: flowchart/frontmatter-yaml/indented-delimiters-kept]
[fixture: flowchart/frontmatter-yaml/delimiter-line-kept]

YAML が、`<` の後に ASCII の英字、数字、`_` のいずれかが続く箇所を含むときは、
YAML を書かれたまま残します。
整形後の YAML も、入れている Prettier の YAML 整形への備えとして確かめますが、
整形後にだけ `<` が現れる入力は見つかっていません。

[fixture: flowchart/frontmatter-yaml/html-tag-kept]
[fixture: flowchart/frontmatter-yaml/compat-tag-start-digit-kept]
[fixture: flowchart/frontmatter-yaml/compat-tag-start-underscore-kept]
[fixture: flowchart/frontmatter-yaml/compat-less-than-without-tag-formatted]

そうした `<` は HTML タグの始まりになりえます。
mermaid.js は YAML を読む前に、HTML タグの中の `="..."` を書き換えます。
タグの中の値の引用符を変えると、mermaid.js が読むものが変わることがあります。
たとえば、mermaid.js は `title: "<a b=\"c\">"` を受理します。
Prettier はこれを `title: '<a b="c">'` と印字しますが、
mermaid.js はそれを `title: '<a b='c'>'` に書き換え、YAML ではなくなります。

## バイト順マーク

Prettier は、ファイルの先頭のバイト順マークを、プラグインが読む前に取り除き、
後で付け直します。
mermaid.js は、閉じる `---` の行にも同じマークがあるときだけ、
マークの後のフロントマターを読みます。
そのため:

- マークが 2 つの `---` の行の前にあるとき、mermaid.js はテキストを受理し、
  このプラグインは構文エラーとして報告します。

  [corpus fixture: common/frontmatter-bom-both-delimiters]

- マークが開く行の前にだけあるとき、mermaid.js はテキストを拒否し、
  このプラグインは整形します。

  [corpus fixture: common/frontmatter-bom]

## 行末

mermaid.js は `\r\n` と単独の `\r` を、
`\n` と同じく改行として読みます（仕様の
[行終端](../../spec/docs/common.ja.md#行終端)）。
Prettier はプラグインがテキストを読む前にそれらを変換し、
出力は Prettier の `endOfLine` オプションの行末になり、
行は改行のテキストと同じです。

[test: a flowchart diagram with other line endings]
[test: a sequence diagram with other line endings]
[test: a class diagram with other line endings]
[test: a state diagram with other line endings]

## Markdown のコードブロック

Prettier は、
Markdown のすべてのコードブロックの最後の行の末尾の空白を取り除きます。
このプラグインが整形するブロックも同じです。
mermaid.js がその空白を読む箇所では、図が変わります。
`style A fill:#f00, ` は受理され、`style A fill:#f00,` は拒否されます。
黙って変わることもあります。
最後の行のコメント `%% ` の末尾の空白を取り除くと、
対象にするどの版でも図が変わります。

このプラグインが整形するブロックでは、ほかの行の末尾の空白は保ちます。
整形しないブロックは Prettier に任せ、
Prettier はすべての行の末尾の空白を取り除きます。

## error 擬似図

mermaid.js が受理する `error` 擬似図は、`error` という語と、
その周りのコメント・ディレクティブ・改行だけでできたテキストで、
整形するものがありません。
印字処理は、フロントマターを含め、テキスト全体を書かれたまま印字します。
単独のファイルで変わりうるのは改行コードだけで、
他の言語と同じく Prettier の `endOfLine` オプションに従います。
Markdown では、コードブロックを Prettier に任せます。

[fixture: error/as-written/frontmatter-kept]
[fixture: error/as-written/trailing-whitespace-and-comment-kept]
[fixture: error/as-written/directive-kept]
[corpus fixture: common/error-pseudo-diagram]
[corpus fixture: common/error-comment-inside]

## Kanban の字下げ、不透明な末尾、保持行

整形器は、kanban ボードのセクションと項目の字下げを決めます。
字下げは、セクションは 1 段、項目は 2 段にし、役割を決めるものを保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、これらの段を与えます。
ヘッダーは閉じる行のないブロックを開き、セクションも同じです。
そのため、セクションはヘッダーより 1 段、
項目はそのセクションより 1 段深く立ちます。
Prettier がブロックの中の行を印字する形です。
ラベル、アイコン、class のテキストの中の空白の連なりは値として残します。
裸のラベル、アイコン、class のテキストの末尾の空白とタブは落とし、
カードと列の裸の id の後の空白とタブは残します。
空白とタブだけの裸のラベル、アイコン、class のテキストは、
空白 1 つを残します（`A[ ]`）。
空のラベル `S[]` は数える版のすべてが拒否するためです。
空のアイコンや class のテキストも、
既知の divergence
[`tokenless-empty-forms`](../../spec/docs/known-divergences/tokenless-empty-forms.ja.md)
として parser が拒否するためです。
詳しくは [Trailing whitespace](./kanban.ja.md#行末の空白) を参照してください。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
角括弧の内側と行末に余白を置きません。
裸の kanban ラベルの両端の対象となる空白とタブは、その余白として除きます。
同じ規則は、カードや列の id の一部でない行末の空白も除きます。
裸のカードの id の後の空白は残ります。
装飾の行は、そのセクションのブロックの中の行で、規則 1 は、ブロックの中の行を、
何を持っていても周りの行と同じ段に置きます。
そのため装飾はノードの桁に揃え、インラインディレクティブの行は、
ディレクティブと隣の隙間を保ち、最初のディレクティブの前の空白を印字が決めます。
YAML として正しくないデータブロックは、パーサーが不透明なテキストとして受理し、
mermaid.js は拒否します（既知の差異
[`embedded-data-opaque`](../../spec/docs/known-divergences/embedded-data-opaque.ja.md)）。
印字は対象となる余白の移動を除き、不透明な内容を保ちます。
[kanban の規則](./kanban.ja.md)を参照してください。

[fixture: kanban/indentation/sections-and-items]
[fixture: kanban/icons-and-classes/aligned]
[fixture: kanban/directives/leading-directive-indentation-decided]
[fixture: kanban/trailing-whitespace/class-trailing-trim]

条件を満たす一様な余白の移動と、1 行のブロックの両端の空白は、
[データブロック](./kanban.ja.md#データブロック)に従います。
データブロックの付着位置と内容、隣接するブロック、間のディレクティブも保ちます。
YAML 整形は、保護条件付きのフロントマターだけです。
`%%` だけの行の後と、見出しの行、形かデータブロックで終わる行、
カードのアイコンの行（`::icon(fa) %% c`）を終えるコメントの後の、
空行とコメントの隙間は、末尾も含め、
`blank-line-after-header-or-comments` のもとで全体を保ちます。
テキストのあるコメントだけの行の後と、裸の id の行と、
カードのクラスの行（`:::cls %% c`）のコメントの後（そこでは `%%`
はテキストです）では、空行の連なりは 1 行になり、ボードの末尾には残りません。
素の mermaid.js が拒否する入力に素の Db はなく、
コーパスは仕様の読み方を確かめます。

[fixture: kanban/data-blocks/adjacent]
[fixture: kanban/data-blocks/data-adjacent-directive]
[fixture: kanban/blank-lines/div-between-comment-blank]
[fixture: kanban/blank-lines/comment-blank-trailing]
[test: a final comment with text and empty lines in a kanban board]
[test: a comment after a shape and empty lines in a kanban board]
[test: a comment after a shape and empty lines at the end of a kanban board]
[test: a comment after a data block that holds an icon and empty lines in a kanban board]
[test: a comment after a data block and empty lines in a kanban board]
[test: a comment after the header and empty lines in a kanban board]
[test: a comment after a shape of a column and empty lines in a kanban board]
[test: a comment after a bare id of a card and empty lines in a kanban board]
[test: a comment after a bare id of a card and empty lines at the end of a kanban board]
[test: a comment after a bare id of a column and a line of spaces in a kanban board]
[test: a comment after a bare id of a column and a line of spaces at the end of a kanban board]
[test: a comment after a class of a card and empty lines in a kanban board]
[test: a comment after the icon line of a card and empty lines in a kanban board]
[test: a comment after the icon line of a card and empty lines at the end of a kanban board]
[test: a comment after the class line of a card and empty lines in a kanban board]
[test: a comment after the class line of a card and empty lines at the end of a kanban board]
[test: a comment on a line of its own and empty lines at the end of a kanban board]

共通の `style`・`classDef` の行規則で保持する行は、区間全体、空白、コメント、
ディレクティブを保ちます。
無視するセミコロンも含め `;` を残し、文の区切りとは扱いません。
削除やインラインコメントの移動で、最後に選ばれるセミコロンが変わり得るためです。
Unicode の区間境界とコメントの終わりは文字として残し、
CR・LF の変換は他図種と共通の設定に従います。

[fixture: kanban/line-rule-and-kept-lines/line-rule-comment-to-own-line]
[fixture: kanban/line-rule-and-kept-lines/line-rule-classdef-and-style]
[fixture: kanban/semicolons/values] [test: kanban: line-rule-ls-segment]
[test: kanban: comment-ls-split-count]
[test: a kanban diagram with other line endings]

## C4 の引数の単位と物理行

C4 は書かれた引数の単位と位置をすべて保ちます。
空項目、空文字列、使われない添字と sprite、余分な引数、隣接する単位も対象です。
裸と引用符付きの形は、
[テキストの引用符](#テキストの引用符)のとおりに印字します。
裸の引用符または `$` の前の、ASCII の空白文字以外の前置きも保ちます。
その前置きが裸の単位を選ぶためです。
引用符付き引数の後の空白だけの単位も残します。
[C4 の規則](./c4.ja.md)を参照してください。

[fixture: c4/argument-spacing/null-space-kept]
[fixture: c4/empty-entries/named-null-slots]
[fixture: c4/number-like-text/excess-kept] [test: c4: tab-before-quote]
[test: c4: bare-dollar-prefix]

名前付き属性の通常の間隔は `$key = "value"` とし、キーと引用符の中身は保ちます。
`=` は名前付き属性に値を与えるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が両側に空白を 1 つ置きます。
Prettier は JavaScript の `function f(a=1) {}` を、
`function f(a = 1) {}` と印字します。

[fixture: c4/named-attributes/named-equals]
[fixture: c4/named-attributes/named-multiline]

空の説明ブロックは隣接したままにし、二つの `beforeBody` の隙間も保ちます。
意味のある文も改行も供給しないためです。
対象にする版の mermaid.js はどれも、
空の説明ブロックを自分の行に置いた
`C4Context\n  accDescr {}\n  Person(a, "A")\n` を拒否し、
ヘッダーの行に置いた形を受理します。
複数行の引数の値は行と列を保ちます。
名前付きキーの外側の隙間は改行を保ち、通常の継続行の字下げを使います。
direction の文字を結合すると、先頭列でも受理される入力を、
対象にする版の mermaid.js のすべてが拒否することがあるためです（詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: c4/empty-description-blocks/empty-header-gap]
[fixture: c4/empty-description-blocks/empty-boundary-next-gap]
[fixture: c4/empty-description-blocks/empty-on-close-line]
[fixture: c4/named-attributes/named-exterior-newline-kept]
[fixture: c4/named-attributes/named-key-newline]
[fixture: c4/direction-rejection/acc-colon-direction]

複数行の空の `beforeBody` ブロックでは、独立した注釈は、
ブロックを持つヘッダーや呼び出しより 1 段深く置きます。
閉じる `}` はヘッダーや呼び出しと同じ段にそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
開始の `{` が文と同じ行にある場合に、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。
既存の隣接と波括弧の結合規則は引き続き適用します。

[fixture: c4/header/empty-header-comment-columns]
[fixture: c4/boundary-bodies/empty-beforebody-comment-columns]

コロン形式のアクセシビリティは注釈の改行を残し、
値の外側の構造と独立した注釈を継続行として字下げし、文より 1 段深く置きます。
説明ブロックの独立したディレクティブは本文にそろえ、内容と接触は変えません。
図固有の `title` と `accDescription` の値の前置空白、方向の文字を含む行、
セミコロンの保護、コメントで結合される領域は、それぞれの保持規則に従います。
説明ブロックの独立したディレクティブ行は、
ブロックを開く行より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの深さを与えます。
Prettier がブロック内の各行をその深さに置くためです。

[fixture: c4/accessibility-lines/colon-trivia-continuations]
[fixture: c4/description-blocks/block-directive-lines]
[fixture: c4/accessibility-lines/acc-colon-comment]

呼び出しの行、見出しの行、境界を開く行、境界を閉じる `}` の行、
`accDescr {` ブロックの `}` の行を終えるコメントの後は、
復帰用の空白行と末尾の隙間も含めて全体を保ちます。
単独のコメントの後と、`title`、`accTitle:`、`accDescr:`、
`accDescription` の行を終えるコメントの後の隙間は、通常の空行と同じに扱います。
後に文が続く場合、呼び出し、見出し、境界を開く行、
境界を閉じる `}` の行のコメントの後では、空白だけの行を保ちます。
コメントが改行を取るため、その行を空にしたテキストは、
対象にするどの版でも mermaid.js が拒否するためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が空白だけの行を空行にするのと同じく、その行を空にします。
コメントを移して `comment-takes-line-break` の差異を修復しません。
すべてのセミコロンと Unicode の区間境界を保ちます。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、[セミコロン](./flowchart.ja.md#セミコロン)のとおり、
`style` か `classDef` の後の最初の `:` から、
最後の保つ `;` の前の最後の `#` までに空白がない並びを読みます。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
範囲の外は、この図種の通常の規則に従います。
字下げと値の外の末尾空白は印字処理が整えます。

[fixture: c4/comments/comment-header] [fixture: c4/blank-lines/comment-recovery]
[fixture: c4/blank-lines/comment-blank-after]
[fixture: c4/final-newline/comment-eof-gap]
[fixture: c4/line-rule-and-semicolons/semicolon-inline-comment]
[fixture: c4/line-rule-and-semicolons/semicolon-suffix-spacing]
[fixture: c4/trailing-whitespace/semicolon-line]
[test: c4: ls-line-rule-segments]

## Venn の暗黙の text とテキストの行規則

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、Venn の `set`、`union`、
`style`、`title` の文を、ヘッダーより1段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
対象を書かないテキストはさらに1段深くします。
モードが有効な間は正の字下げが暗黙のテキストを選ぶので、
対象つきテキストはヘッダーと同じ位置に置き、
そこで字下げして暗黙のテキストにしないようにします。
宣言と同じ行の style、対象つきテキスト、title は分けず、
モードを解除しないようにします。
先頭のディレクティブは論理的な字下げの正とゼロを保ちます。
図コメントの隙間は `%%{ }%%` の前の空行と空白だけの行の境界を保ちます。
[Venn の規則](./venn.ja.md)を参照してください。

[fixture: venn/indentation/indent-width]
[fixture: venn/statements-one-per-line/header-declaration-group]
[fixture: venn/directives/directive-leading-marker]
[fixture: venn/blank-lines/whitespace-before-empty-braces]
[fixture: venn/blank-lines/blank-before-empty-braces-explicit]

名前、ラベル、裸と引用符つきの style 全体、title、
重複と飲み込まれる断片は書かれたテキストのまま保ちます。
単純な十進表記ではないサイズも、書かれたテキストのまま保ちます。
単純な十進表記のサイズは最短の形で印字します。
[同じに描かれる綴り](#同じに描かれる綴り)を参照してください。
空の引用符つきの名前と style も値です。
裸の空白、引用符内の空白、空の引用符つきラベルの読み分けも保ちます。
Venn diagram で対象にする版、11.13.0、11.17.2、12.0.0、12.3.0 は、どれも、
`text "", "" ""` から最後の空のラベルを除いた文 `text "", ""` を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
上で述べた行末のスタイルの終端を除き、セミコロンを保ちます。
保つセミコロンがある行は、
[行の規則と保持する行](./venn.ja.md#line-rule-and-kept-lines)のとおり、
行の規則が読む範囲を除いて、ほかの場所と同じように整形します。
コメントとディレクティブ内の Unicode 区切りは保持部分を切りません。
Venn の図コメントは LF か末尾まで続きます。

[fixture: venn/name-lists/empty-quoted-targets]
[fixture: venn/labels/labels-empty-kept]
[fixture: venn/style-properties/style-atoms-spaced]
[fixture: venn/comments/ignored-fragment]
[fixture: venn/line-rule-and-kept-lines/line-rule-suffix-spacing]
[test: venn: ls-kept-comment-whitespace-line] [test: venn: ps-kept-directive]

正規化するのは、受理する役割の空白と上の節の綴りだけです。
通常の ASCII の隙間、設定の暗黙の字下げ、title の最初の区切りです。
CR と CRLF は共通の改行処理を使います。
値の Unicode 文字は保ち、不正な通常の隙間は拒否のままです。
Venn の裸のラベルの中の U+00A0 は、書かれたまま残します。

失敗、Markdown、フロントマター、最後の改行は共通の経路に従います。
仕様の単位境界の乖離は失敗のままで、
C4 の検出と不透明な YAML の乖離は仕様の読み方を使います。
生の拒否には生の Db はありません。

[corpus fixture: venn/db-grid-nbsp-label-bare]

[fixture: venn/whitespace-characters/tab-gaps]
[fixture: venn/title/title-next-line] [fixture: venn/header/div-c4-detector]
[fixture: venn/frontmatter-yaml/frontmatter-invalid-kept]
[test: a venn diagram with other line endings]
[test: venn: unicode-role-whitespace]

## Ishikawa の入れ子と literal の行

Ishikawa は、入力の字下げ幅や Db の一時的なレベルを使わず、
書かれた字下げが入れ子だけで木を示すところでは、入れ子の AST を使います。
そのとき、根は見出しから設定された正の幅で 1 段下、子はさらに 1 段下です。
`tabWidth: 0` でも最低 1 文字にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
正規化するこの深さを与えます。
Prettier は `if (a) {\nx();\n}` を `if (a) {\n  x();\n}\n` と印字します。
根の列は親子を決めません。
[Ishikawa の規則](./ishikawa.ja.md)を参照してください。

[fixture: ishikawa/indentation/indent-depth]
[fixture: ishikawa/indentation/indent-clamped]
[fixture: ishikawa/indentation/indent-zero]

引用符、空に見える形、アクセシビリティやスタイルやデータの文に見えるもの、
インラインのパーセントのテキストは値として保ちます。
内部のディレクティブの隙間と、結合した物理行の継続列は保ちます。
普通の行でも保持する行でも、値の末尾のうち、空白とタブ以外の空白文字は、
改行しない空白のように全て保ちます。
値の末尾の空白とタブは落とします。
詳しくは [Trailing whitespace](./ishikawa.ja.md#trailing-whitespace)
を参照してください。
値の中の空白とタブの連なりは空白 1 つに印字します。
ただし、ディレクティブの前にテキストがあり、
その後に空白とタブとディレクティブ以外が続くテキストでは、
すべての連なりを書かれたままにします。
詳しくは [Inline directives](./ishikawa.ja.md#inline-directives)
を参照してください。
ほかの文字は書かれたままです。
セミコロンは全て残し、共有の区間保持の経路で、
交差する値と注釈類全体を保護します。

[fixture: ishikawa/node-text/values-opaque]
[fixture: ishikawa/inline-directives/directive-in-value]
[fixture: ishikawa/trailing-whitespace/trailing-value-dropped]
[test: ishikawa: joined-common-region]
[fixture: ishikawa/line-rule-and-kept-lines/line-rule-kept]

図コメントの Unicode 終端は、次の節点の深さの字下げに数える文字です。
共通コメント領域は、飲み込む接尾部と結合を保ちます。
図コメントの後の区切りも含め、普通の空行の連続は 1 つにします。
最後の `%%` だけの行の後の末尾の隙間は全体を保ちます。
受理した差異は仕様の木を使い、失敗は修復しません。
生の拒否には生の Db はありません。
ガード付きフロントマター、設定の CR と LF への変換、EOF のディレクティブ、
Markdown のホストの処理は、共有の経路を使います。

[test: ishikawa: ls-comment-boundary] [test: ishikawa: ps-comment-boundary]
[fixture: ishikawa/blank-lines/blank-comment-div]
[fixture: ishikawa/blank-lines/terminal-comment-complete-gap]
[fixture: ishikawa/node-text/div-c4]
[fixture: ishikawa/frontmatter-yaml/frontmatter-html-guard]
[test: ishikawa: eol-crlf] [test: ishikawa Markdown: quote-list-clamped]

見出し行で見出しに接するディレクティブは、空白で離れた根を下へ移しても残します。
除去しても見出しの後に空白が残らないので、根を自分の行に置いたテキストは、
対象の版のどれでも、受け付けられ、同じに描かれます。
空白で隔てられたディレクティブは、同じ行の根と一緒に移し、
その後ろの隙間を [行内のディレクティブ](./ishikawa.ja.md#inline-directives)
の根の字下げに数えます。
残すと、除去後に見出しの行末に空白が残り、
対象の版のどれもがそれを拒否するためです。
`ishikawa %%{init: {}}%%` に、根と子を自分の行に置いたテキストは、11.13.0、
11.17.2、12.0.0、12.3.0 が拒否します。
根に接するディレクティブは見出しとの組全体を保ちます。
同じ行に根がないディレクティブは、仕様の読みを保ちます。

[fixture: ishikawa/standalone-directives/header-spaced-directive]
[fixture: ishikawa/standalone-directives/header-spaced-multiline-directive]
[fixture: ishikawa/standalone-directives/header-spaced-two-directives]
[fixture: ishikawa/standalone-directives/header-spaced-directive-comment]
[fixture: ishikawa/standalone-directives/header-touching-directive]
[fixture: ishikawa/standalone-directives/header-directive-touching-root]
[corpus fixture: ishikawa/div-header-space-directive-node]

## Agentflowの値、コメント、既定のサイズ境界

agentflow本文は共有の意味を持つ字下げ幅を使い、
`tabWidth: 0`でも1段に最低1つの空白を置きます。
字下げのある方向文を1桁目へ移すと、
前置きがアクセシビリティの値や構文エラーに変わり得るためです。

[fixture: agentflow/direction/zero-title-indented]
[fixture: agentflow/direction/zero-description-indented]
[fixture: agentflow/direction/zero-style-direction]

[Agentflowの規則](./agentflow.ja.md)はflowchartの配置を共有し、
値の境界を区別します。
style/classDef/class/linkStyleの後、classの値、interpolate名、
tooltipの前の必須の1単位は、その後の空白が値なので保ちます。
最初のstyleの先頭空白と、ラベルが続くときのラベルコメントの前の空白も文字です。
名前の消されるclickと空の断片を保ちます。
clickのIDとして名前を読むのを終える空白1文字も保ちます。
区切りをLFへ変えると名前でなくなる、末尾の空白だけの断片は落とします。
区切りが改行になると、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は末尾の空白とタブを除きます。
Prettier は JavaScript の `a = 1; \t\n` を `a = 1;\n` と印字します。

[fixture: agentflow/names-and-headings/empty-description-space-flow]

clickのtextBeforeUrl/textBeforeTooltipも各前置部分と元の隙間を保ちます。
click予約語の例外は使いません。

[fixture: agentflow/single-space-gaps/style-first-spaces]
[corpus fixture: agentflow/lex-flow-name-click-state]
[corpus fixture: agentflow/gram-click-erased-before-url-tooltip]

通常サイズのコメントはLS/PSを通りLFかEOFまで続きます。
文字列、説明、callback、データでコメントに見える文字も値です。
end/globalはLFではなくASCIIの空白とタブを取り、
波括弧後に畳むのは直後のLF前の空白だけです。
データは書かれた出現に別々に保ちます。
内容だけの拒否には仕様の不透明な読みを使い、
素の mermaid.js による拒否にはDbがありません。

[fixture: agentflow/comments/comment-looking-values]
[fixture: agentflow/multiline-statements-and-values/brace-blank-kept]
[corpus fixture: agentflow/db-data-block-invalid-yaml]

フロントマターとディレクティブを除き、正規化したUTF-16で50000単位以上なら、
図の全文と末尾を保ちます。
未満でも、印字計画が50000未満に収まるときだけ通常配置を適用します。
mermaid.js は、50000 単位以下のテキストでは、
ラベル内のコメントに見える行を残し、それより長いテキストでは取り除くため、
ラベルの文字と形が変わります。
ちょうど 50000 単位のテキストは行を残し、1 単位長いと残しません。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従い、
本文は flowchart と同じく字下げします。
その字下げが図をその上限の先へ運ぶ場合は、図の全文を書かれたまま保ちます。
字下げ、末尾LF、空白削除、ホストが戻すBOMで、
Mermaidのコメント保持の分岐を変えないためです。
フロントマターは共通の保護付きYAML整形を使います。
CR/LFとMarkdownも共通のホスト処理に従います。
ブロック最終行の末尾空白の削除で`null`のstyleが拒否され得る制限も同じです。

[fixture: agentflow/default-size-branches/size-preserving-to-fallback-unsafe]
[fixture: agentflow/default-size-branches/size-below-planned-crossing]
[corpus fixture: agentflow/comment-default-size-equal]
[corpus fixture: agentflow/comment-default-size-above-crlf]
[test: agentflow Markdown: null style host limitation]

## Usecase native syntax and authored values

usecase は書かれた AST に従います。
境界の所属、端点の出現、矢印と id の境界、宣言と更新の役割、
原文の順序を解決後の Db から作り直しません。
同じ `A --> B` 文が 2 つある場合、この図種で対象にするすべての版は、
2 本の関連を描き、片方を削除すると 1 本になるためです。
次の入れ替えで、対象にするどの版でも図が変わります:

- 最上位の 2 つの use case の宣言
- 最上位の 2 つの `actor` 宣言
- 2 つの `systemBoundary` ブロック
- 1 つの `systemBoundary` 内の 2 つの `actor` 宣言
- 1 つの `systemBoundary` 内の 2 つの use case の宣言
- 2 つの関係
- 関係の 2 つの端点
- 2 つの `note` 文
- 2 つの `json` の表宣言
- 2 つの `direction` 文
- 2 つの `class` 代入

同じノードの同じ性質を指定する 2 つの `style` 文を入れ替えると、
対象にするどの版でも図が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
対象にするどの版でもアクセシビリティのテキストが変わります。
本文の字下げは構造の表示なので `tabWidth: 0` は 0 のままです。
保護条件付きの YAML は共有の最小幅 1 を保ちます。
本文は、設定された字下げの単位（`tabWidth` と `useTabs`）で字下げします。
YAML の字下げを最低 1 つの空白にする理由は、
[フロントマター](#フロントマター)が述べるとおりです。
`A --order` は `A --o rder`、`A -- order` は端点全体を保ちます。
矢印と端点の隙間は [規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は JavaScript の `x = a+b;` を `x = a + b;` と印字します。
mermaid.js は `A --order` の `--o` を矢印、`rder` をその端点として読みます。
[usecase の規則](./usecase.ja.md)を参照してください。

[fixture: usecase/multiline-values-and-order/repeated-order]
[fixture: usecase/classes-and-styles/same-property-style-statements]

[fixture: usecase/arrow-id-boundaries/circle-prefix-suffixes]
[fixture: usecase/indentation/indent-zero]
[fixture: usecase/frontmatter-yaml/frontmatter-zero]

図固有の `@{...}` メタデータは解析と検証を行う構文です。
変えるのは構造の空白と、キーとスカラーの引用符だけです。
引用符は [Quotes](./usecase.ja.md#quotes) のとおりに印字し、
`'icon' : 'person'` は `icon: "person"` になります。
書かれた区切り、空行、順序、重複は、すべて保ちます。
繰り返した `icon` を持つ `U@{icon:'x',icon:''}` を入れ替えると、
対象にするどの版でも図が変わります。
JSON の表データは不透明で、数とエスケープの綴り、プロパティの順序も含みますが、
先頭部分の `{` は `@` に接し、
対象となる余白は [JSON の表](./usecase.ja.md#json-tables) に従います。
JSON の表の 2 つのプロパティを入れ替えると、対象にするどの版でも図が変わります。
効果を渡さない整形テストケースでは、共有の Db 比較を `null` とし、
原文を比較します。
コーパスは存在する記録済みの効果を使います。
CSS 宣言の最初のコロンの前後の空白は、
[同じに描かれるスタイル](#同じに描かれるスタイル)に従います。
宣言の中の空白の連なりも、空白 1 つで印字します。
usecase の CSS 宣言の単語間の連なりは、空白 1 つにします。

[fixture: usecase/native-metadata/metadata-inline]
[fixture: usecase/native-metadata/metadata-blank-lines-kept]
[fixture: usecase/json-tables/json-opaque]
[fixture: usecase/classes-and-styles/css-colon-padding]
[fixture: usecase/classes-and-styles/css-custom-gap-run-collapsed]
[fixture: usecase/native-metadata/metadata-inline]
[fixture: usecase/native-metadata/metadata-quote-spelling]

共通コメント領域と改行の処理後、最後のプロパティから `}` までの、
末尾コンマと物理改行の合計は 2 個以下で、コンマは改行の前にだけ置けます。
受理される末尾では、書かれた改行と空行を保ちます。

[corpus fixture: usecase/gram-metadata-property-comma-no-newline]
[corpus fixture: usecase/gram-native-trailing-newline]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-three-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-four-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-properties-two-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-properties-three-newlines]
[corpus fixture: usecase/gram-edge-metadata-two-newlines]
[corpus fixture: usecase/gram-edge-metadata-three-newlines]
[corpus fixture: usecase/gram-metadata-trailing-comma-no-newline]
[corpus fixture: usecase/gram-native-trailing-comma-newline]
[corpus fixture: usecase/gram-metadata-trailing-comma-two-newlines]
[corpus fixture: usecase/gram-metadata-trailing-comma-three-newlines]
[corpus fixture: usecase/gram-native-trailing-newline-comma]
[corpus fixture: usecase/gram-metadata-tail-newline-before-comma]
[corpus fixture: usecase/gram-metadata-tail-newline-before-comma-newline]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-crlf]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-three-crlf]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-whitespace-lines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-whitespace-lines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-two-tab-lines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-tab-lines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-comment-two-newlines]
[corpus fixture: usecase/gram-metadata-no-trailing-comma-comment-three-newlines]

プロパティ間のコンマの後は、改行を 0 個以上置けます。

[corpus fixture: usecase/gram-metadata-property-comma-no-newline]
[corpus fixture: usecase/gram-metadata-property-comma-one-newline]
[corpus fixture: usecase/gram-metadata-property-comma-two-newlines]
[corpus fixture: usecase/gram-metadata-property-comma-three-newlines]

アクセシビリティ行は class と C4 の規則を再利用し、
両端の空白を除いた値の前を空白 1 個にします。
説明本文は[説明ブロックの字下げ](#説明ブロックの字下げ)に従い、
文字と改行を保ちながら普通の行頭の字下げと独立した閉じ波括弧をそろえます。
コメントだけの本文も同じ本文・閉じ括弧の配置にします。
独立した閉じ波括弧は文と同じ段に置きます。
`{` が文と同じ行にあるときは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
閉じる行を開く行と同じ段に置く形を与えます。
Prettier がブロックの閉じる行を開く行と同じ段に印字する形です。
[usecase の規則](./usecase.ja.md#direction-and-accessibility)
を参照してください。

[fixture: usecase/direction-and-accessibility/a11y-comment-empty-tabs]
[fixture: usecase/direction-and-accessibility/a11y-padding]
[fixture: usecase/direction-and-accessibility/a11y-closer-aligned]

stereotype の宣言接尾辞は、systemBoundary 内も含め、`<<` の前に空白 1 つを置き、
区切りの内側には空白を置きません。
`Reader<<human>>` は `Reader <<human>>` に、
`<<  staff  member  >>` は `<<staff  member>>` になり、
テキストの中の空白の連なりは残します。
Mermaid がテキストの両端を除くので、Db は同じです。
ディレクティブ（`%%{x}%%`）の隣の空白は、下の表のとおりに印字します。
`<<` の前のディレクティブは、前に空白 1 つを置き、後ろには置きません。
`<<` の後では、ディレクティブの前の空白の連なりは空白 1 つになり、
ディレクティブの後の空白は、ディレクティブの前に空白がなければ除き、
あれば残します。
`>>` の前では、ディレクティブの後の空白の連なりは空白 1 つになり、
ディレクティブの前の空白は、ディレクティブの後に空白がなければ除き、
あれば残します。
テキストの中では、ディレクティブの隣の空白は残します。
対象にする版は、書かれた形と印字した形を同じに描きます。
保護した共通コメント領域は、値の全体を保ちます。

| `actor ` の後に書かれた形 | 印字                  |
| ------------------------- | --------------------- |
| `U%%{x}%%<<s>>`           | `U %%{x}%%<<s>>`      |
| `U%%{x}%% <<s>>`          | `U %%{x}%%<<s>>`      |
| `U%%{x}%%  <<s>>`         | `U %%{x}%%<<s>>`      |
| `U %%{x}%%<<s>>`          | `U %%{x}%%<<s>>`      |
| `U %%{x}%% <<s>>`         | `U %%{x}%%<<s>>`      |
| `U %%{x}%%  <<s>>`        | `U %%{x}%%<<s>>`      |
| `U  %%{x}%%<<s>>`         | `U %%{x}%%<<s>>`      |
| `U  %%{x}%% <<s>>`        | `U %%{x}%%<<s>>`      |
| `U  %%{x}%%  <<s>>`       | `U %%{x}%%<<s>>`      |
| `U <<%%{x}%%s>>`          | `U <<%%{x}%%s>>`      |
| `U <<%%{x}%% s>>`         | `U <<%%{x}%%s>>`      |
| `U <<%%{x}%%  s>>`        | `U <<%%{x}%%s>>`      |
| `U << %%{x}%%s>>`         | `U << %%{x}%%s>>`     |
| `U << %%{x}%% s>>`        | `U << %%{x}%% s>>`    |
| `U << %%{x}%%  s>>`       | `U << %%{x}%%  s>>`   |
| `U <<  %%{x}%%s>>`        | `U << %%{x}%%s>>`     |
| `U <<  %%{x}%% s>>`       | `U << %%{x}%% s>>`    |
| `U <<  %%{x}%%  s>>`      | `U << %%{x}%%  s>>`   |
| `U <<s%%{x}%%>>`          | `U <<s%%{x}%%>>`      |
| `U <<s%%{x}%% >>`         | `U <<s%%{x}%% >>`     |
| `U <<s%%{x}%%  >>`        | `U <<s%%{x}%% >>`     |
| `U <<s %%{x}%%>>`         | `U <<s%%{x}%%>>`      |
| `U <<s %%{x}%% >>`        | `U <<s %%{x}%% >>`    |
| `U <<s %%{x}%%  >>`       | `U <<s %%{x}%% >>`    |
| `U <<s  %%{x}%%>>`        | `U <<s%%{x}%%>>`      |
| `U <<s  %%{x}%% >>`       | `U <<s  %%{x}%% >>`   |
| `U <<s  %%{x}%%  >>`      | `U <<s  %%{x}%% >>`   |
| `U <<a%%{x}%%b>>`         | `U <<a%%{x}%%b>>`     |
| `U <<a%%{x}%% b>>`        | `U <<a%%{x}%% b>>`    |
| `U <<a%%{x}%%  b>>`       | `U <<a%%{x}%%  b>>`   |
| `U <<a %%{x}%%b>>`        | `U <<a %%{x}%%b>>`    |
| `U <<a %%{x}%% b>>`       | `U <<a %%{x}%% b>>`   |
| `U <<a %%{x}%%  b>>`      | `U <<a %%{x}%%  b>>`  |
| `U <<a  %%{x}%%b>>`       | `U <<a  %%{x}%%b>>`   |
| `U <<a  %%{x}%% b>>`      | `U <<a  %%{x}%% b>>`  |
| `U <<a  %%{x}%%  b>>`     | `U <<a  %%{x}%%  b>>` |
| `U <<s\t%%{x}%%\t>>`      | `U <<s\t%%{x}%% >>`   |
| `U <<\t%%{x}%%\ts>>`      | `U << %%{x}%%\ts>>`   |
| `U\t%%{x}%%\t<<s>>`       | `U %%{x}%%<<s>>`      |

[fixture: usecase/stereotypes/stereotype-padding]
[fixture: usecase/stereotypes/opener-gap-sides]
[test: usecase: stereotype-opener-tab]
[fixture: usecase/stereotypes/stereotype-inner-kept]
[fixture: usecase/stereotypes/side-padding]
[fixture: usecase/stereotypes/boundary-suffixes]
[fixture: usecase/stereotypes/semicolon-padding-dropped]
[test: usecase: stereotype-comment-region-padding-kept]
[test: usecase: a directive beside the text of a stereotype]

ラベル、境界タイトルの余白、継続列は、除去で Db が等しい場合も書かれたままです。
`'` で囲むラベルは、
[同じに描かれる綴り](#同じに描かれる綴り)に従って `"` で囲んで印字します。
共通コメント領域の結合と LS、PS を越える図固有のコメントを保ちます。
セミコロンは文を区切らず、行の規則が読む範囲を保護します。
六つの既存の乖離は指定の受理と読みに従い、拒否する木は共有の失敗経路に従います。

[fixture: usecase/labels/label-quote-kinds]
[fixture: usecase/system-boundaries/boundary-headings]
[fixture: usecase/direction-and-accessibility/a11y-padding]
[fixture: usecase/statements-and-semicolons/semicolon-selected-boundary]
[test: usecase: comment-region-join] [test: usecase: unicode-comment]

共有の EOL、BOM、フロントマター、末尾改行、Markdown の処理を適用します。
アクセシビリティ行の外側の空白は、単独ファイルと Markdown の両方で除きます。
アクセシビリティの行は、タイトルか説明のキーに、1 つの値を与えます。
コロンの前を空けず、空でない値の前に空白を 1 つ置く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、行末の空白を取り除くので、値が空でも、
その後の空白とタブは残りません。

[fixture: usecase/final-newline/final-value-padding]
[test: usecase Markdown: last-value-padding]

## Pie hidden boundaries and authored values

[pie の規則](./pie.ja.md)は、ラベルの引用符と値の桁を 1 つの形で印字し、
エスケープ、値の継続列、重複と原文の順序を保ちます。
[同じに描かれる綴り](#同じに描かれる綴り)を参照してください。
共通の title/アクセシビリティ行の両端は C4 と同様に整えますが、
pie は次の物理行の値を結合しません。
pie のアクセシビリティのキーのコロンは、前に空白を置かず、
後ろに空白を 1 つ置き、行末の空白とタブを除き、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
この通常の隙間は、`accTitle: Access` のように印字します。
空のラベルと説明 block も実際の構文です。

[fixture: pie/labels/label-quotes] [fixture: pie/numbers/number-spellings]
[fixture: pie/title/title-next-trivia]
[fixture: pie/description-blocks/block-empty]

隠れた YAML と隠れた `DIRECTIVE` は `PieIgnoredText` であり、
先頭のフロントマターや `Root` のディレクティブとは別です。
隠れた形の範囲全体を原文の位置に保ちます。
閉じの空白は EOF でも保ちます。
隠れた YAML の閉じの後の空白を取り除くと、11.7.0、11.17.2、12.0.0、
12.3.0 で拒否されます。
範囲外の必須 LF と端の空行は [pie の空行](./pie.ja.md#blank-lines) に従います。
隠れた YAML の閉じは先頭列を保ちます。
検出が飛ばした前置きは先頭 LF とコメントも全体を保ちます。
先頭 LF を取り除くと対象にするどの版でも図が変わるためです。
保護した YAML 整形は実際のフロントマターだけに適用します。

[fixture: pie/hidden-yaml/yaml-after-space-boundary]
[fixture: pie/hidden-directives/hidden-after-extra-lf]
[fixture: pie/frontmatter-yaml/preheader-leading-lf]
[fixture: pie/frontmatter-yaml/frontmatter-safe]

pie の本文は `tabWidth: 0` で字下げ0幅です。
YAML は共有の正の最小幅を保ちます。
セミコロンをすべて残し、行の規則が読む範囲を保護します。
物理改行、BOM、末尾改行の処理は共有します。
Markdown
の埋め込み先は最後のコードブロック行の空白を隠れた形の境界も含め削ります。
後続の文の前にある内部の隠れた形の境界の空白は必要です。

[fixture: pie/indentation/indent-zero]
[fixture: pie/frontmatter-yaml/frontmatter-zero]
[fixture: pie/directives-and-semicolons/selected-two-passes]
[test: pie Markdown: hidden-boundary] [test: pie Markdown: final-hidden-padding]

pie のコーパスは、受理と Db の読みを仕様が定める、印付きの差異を含みます。
素の mermaid.js が拒否する C4 判定、前置きの Unicode、
中身を検証しない YAML には mermaid.js の素の Db がなく、
利用できる指定の Db と木を別に確認します。
拒否する本文は共有の失敗経路を使います。
[仕様による読み](./pie.ja.md#specified-readings)を参照してください。

[corpus fixture: pie/div-detect-c4-label]
[corpus fixture: pie/div-review-yaml-leading-invalid]
[corpus fixture: pie/div-preheader-retained-yaml-bare-ls]
[test: pie Markdown: rejected]

## Gitgraph の hidden 境界と書かれた履歴

[gitgraph の規則](./gitgraph.ja.md)は、見出しの方向、
導入語のないメッセージと明示的なメッセージ、参照の形、order の桁、
オプションと文の全出現の原順序を保持します。
2 つの `commit` 文、2 つの `branch` 宣言、2 つの `merge` 文、
または 2 つの `cherry-pick` 文を入れ替えると、
対象にするどの版でも図が変わります。
`cherry-pick` の 2 つの `tag` オプション、
または 2 つの `id` オプションを入れ替えると、11.7.0、11.17.2、12.0.0、
12.3.0 で図が変わります。
2 つの `title` 代入を入れ替えると、11.7.0、11.17.2、12.0.0、
12.3.0 で図が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
対象にするどの版でもアクセシビリティのテキストが変わります。
見出しの後のコロン、`checkout` の代わりの `switch`、
文字列の引用符は 1 つの形で印字します。
[同じに描かれる綴り](#同じに描かれる綴り)を参照してください。
文字列と参照の余白は書かれたまま残します。
エスケープ、HTML、実体参照は、変えると対象にするどの版も描画が変わるため、
書かれたまま残します。
タグの順序は、変えると 11.7.0、11.17.2、12.0.0、12.3.0 で描画が変わるため、
書かれたまま残します。
cherry-pick の空のタグは既定のタグを抑止することがあり、
削除すると対象にするどの版も描画が変わるため、残します。
要約にメッセージがなくても削除はしません。

[fixture: gitgraph/header/header-tb]
[fixture: gitgraph/checkout-aliases/alias-one-form]
[fixture: gitgraph/messages/message-forms]
[fixture: gitgraph/quotes/quotes-one-form]
[fixture: gitgraph/references/reference-empty]
[corpus fixture: gitgraph/number-precision]
[fixture: gitgraph/authored-values/inner-padding-change]
[corpus fixture: gitgraph/db-cherry-pick-only-empty-tags]
[fixture: gitgraph/order-and-repetitions/order-reverse-id]
[fixture: gitgraph/order-and-repetitions/order-statements]
[fixture: gitgraph/order-and-repetitions/order-statements-branch]
[fixture: gitgraph/order-and-repetitions/order-statements-merge]
[fixture: gitgraph/order-and-repetitions/order-statements-cherry-pick]
[fixture: gitgraph/order-and-repetitions/order-cherry-pick-tags]
[fixture: gitgraph/order-and-repetitions/order-cherry-pick-ids]

`GitgraphIgnoredText` は図固有の隠れた YAML/`DIRECTIVE` を保持し、
実フロントマターと大域的なディレクティブとは別です。
隠れた形の範囲全体を所有位置に残し、閉じの余白は EOF でも保持します。
範囲外の必須 LF と端の空行は [gitgraph の空行](./gitgraph.ja.md#blank-lines)
に従います。
隠れた YAML の閉じの列も残します。
見出し前に保持する前置部分全体を残し、隠れた YAML の有効化を防ぎます。
安全な実 YAML は共通の整形処理を使い、`tabWidth` 0 でも正の最小字下げです。
設定された字下げの単位が 0 になる所でも、YAML は最低 1 つの空白を使います。
その理由は、[フロントマター](#フロントマター)が述べるとおりです。
大域的な注釈類、コメント、セミコロンの保護は共通の規則に従い、
保護された見出しと最初の文は分けません。

[corpus fixture: gitgraph/lex-hidden-yaml-before-option-value]
[corpus fixture: gitgraph/lex-hidden-yaml-commit-closing-space]
[corpus fixture: gitgraph/lex-hidden-directive-commit-spare-lf]
[fixture: gitgraph/trailing-whitespace/hidden-eof-padding]
[fixture: gitgraph/frontmatter-yaml/prefix-retained]
[fixture: gitgraph/frontmatter-yaml/frontmatter-zero-minimum]
[fixture: gitgraph/global-directives/directive-sides]
[fixture: gitgraph/semicolons/semicolon-cross-trigger]

共通の title とアクセシビリティの行の外端は詰めますが、
次の物理行から値を取り込みません。
共通の説明ブロック配置は、内側の波括弧の接触、空 block、注釈類を保ち、
普通の本文の字下げは
[説明ブロックの字下げ](#説明ブロックの字下げ)に従ってそろえます。
物理改行・BOM・終端改行は共通の埋め込み先の経路です。
Markdown は本文の最終行の余白を消しますが、
本文途中の隠れた形の余白は必要なままです。

[corpus fixture: gitgraph/title-next-line]
[fixture: gitgraph/title-and-common-values/a11y-no-next-line]
[fixture: gitgraph/title-and-common-values/a11y-fixed]
[corpus fixture: gitgraph/lex-description-block-only-comment]
[test: gitgraph/line-terminators-and-unicode/eol-string-crlf]
[test: gitgraph Markdown: hidden-boundary]
[test: gitgraph Markdown: final-hidden-padding]

既知の差異は仕様に従います。
ディレクティブとセミコロンによる単位の途中での分断、
本文だけのフロントマター HTML、中身を検証しない埋め込みデータ、C4 検出、
bare percent の見出し前注釈類が対象です。
不正 YAML を含め素の mermaid.js による拒否に mermaid.js の素の Db はなく、
利用できる仕様の読みを別に検査します。
空の引用符付きオプションと空の説明ブロックは受理したままです。
解析失敗は単独ファイルの構文エラーを報告し、
Markdown の埋め込みを辞退して本文を修復しません。
[仕様による読み](./gitgraph.ja.md#specified-readings) を参照してください。

[corpus fixture: gitgraph/div-directive-in-commit]
[corpus fixture: gitgraph/div-style-semicolon-in-order-number]
[corpus fixture: gitgraph/div-frontmatter-cross-title-value]
[corpus fixture: gitgraph/div-frontmatter-invalid-yaml]
[corpus fixture: gitgraph/div-detect-c4container-comment-eof]
[corpus fixture: gitgraph/div-detect-bare-before-header-ls]
[test: gitgraph Markdown: rejected]

## info の hidden 境界と原文の文

[info の規則](./info.ja.md)は、書かれた `showInfo` の選択、共通文の順序と反復、
空の構文、引用符、エスケープ、値の文字を保ちます。
通常の説明本文の行頭は[説明ブロックの字下げ](#説明ブロックの字下げ)に従います。
ほかの値と隠れた形の継続列は原文のままです。
info の公開 Db 要約は、title とアクセシビリティの代入があっても空です。
空 Db の一致は原文を削除する根拠にはなりません。
共通行の外端は詰め、次の物理行の値は別のままです。

[fixture: info/statements-one-per-line/order-and-empty]
[fixture: info/authored-values/literal-quotes-escapes]
[fixture: info/title/title-next-comment-directive]
[fixture: info/accessibility-lines/a11y-line-braces]

`InfoIgnoredText` は実フロントマターや `Root` ディレクティブと別に、
隠れた YAML/`DIRECTIVE` を元の所有位置に保ちます。
隠れた形の範囲全体と閉じの余白を EOF でも保ちます。
隠れたディレクティブの後の余白を取り除くと、11.7.0、11.17.2、12.0.0、
12.3.0 で拒否されるためです。
範囲外の必須 LF と端の空行は [info の空行](./info.ja.md#blank-lines)
に従います。
隠れた YAML の閉じは列を保ちます。
隠れた YAML の閉じを字下げすると、
対象にする版の一部で mermaid.js が拒否するため、書かれた列を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
ブロック内に 1 段字下げする形を与えます。
Prettier が `if(a){b();}` の `b();` を字下げする形と同じです。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
先頭 LF を取り除くと対象にするどの版でも図が変わるため、
先頭 LF とコメント列を含む保持する前置部分全体を残します。
共有整形処理と正の最小字下げを使うのは安全な実 YAML だけです。
設定された字下げの単位が 0 になる所でも、YAML は最低 1 つの空白を使います。
その理由は、[フロントマター](#フロントマター)が述べるとおりです。

[fixture: info/hidden-yaml/yaml-block-space]
[fixture: info/hidden-yaml/yaml-block-spare]
[fixture: info/hidden-directives/hidden-title-space]
[fixture: info/trailing-whitespace/trailing-hidden-eof-kept]
[fixture: info/retained-prefix/prefix-leading-lf-kept]
[fixture: info/frontmatter-yaml/frontmatter-zero-minimum]

セミコロンを選んで削除すると、11.17.2、12.0.0、12.3.0 で描画が変わるため、
すべて残します。
交差する値・注釈類と保護された見出し・本文 group は完全な形に保ちます。
条件になる語は、動かすと同じ版で描画が変わるため、その場所に残します。
大域的なディレクティブの原文を保ち、隙間の中では、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
info の Db が空でも init の削除は設定を変えうるためです。
物理 EOL と EOF に達する global の終端は共有経路を使います。
Prettier は先頭 BOM を除去・復元します。
開始の囲みの BOM により、
プラグイン内部では隠れた YAML が実フロントマターとして読まれることがあります。
閉じの前にも BOM があると、共有の単体構文エラーの制約に当たります。
Markdown は最終行の余白を削除し、途中の隠れた形の境界は残します。

[fixture: info/semicolons/semicolon-style-classdef]
[fixture: info/global-directives/global-config-align]
[fixture: info/final-newline/final-open-global]
[test: info/line-terminators-and-unicode/bom-frontmatter-opening]
[corpus fixture: info/frontmatter-bom-both]
[test: info Markdown: hidden-boundary]
[test: info Markdown: final-hidden-padding]

識別子の付いた読みは仕様に従います。
キーワードの単位の途中での分断は拒否のままとし、中身を検証しない埋め込みデータ、
C4 の検出、
ヘッダー前の裸のパーセント記号に続く Unicode は指定された受理に従います。
素の mermaid.js による拒否には mermaid.js の素の Db
や架空の埋め込みデータの効果を補いません。
解析失敗は単体では構文エラーを報告し、Markdown では埋め込みを辞退します。
本文を修復しません。

[corpus fixture: info/div-directive-flag-middle]
[corpus fixture: info/div-selected-showinfo]
[corpus fixture: info/div-frontmatter-invalid-yaml]
[corpus fixture: info/div-c4container-title]
[corpus fixture: info/div-bare-before-header-ls] [test: info Markdown: rejected]

## Packet の hidden 境界と原綴の block

[packet の規則](./packet.ja.md)は、
見出しの名前を書かれたまま保ち（[見出しの名前](#ヘッダーの名前)を参照）、
範囲指定・単一位置指定・相対指定の 3 形式を保ちます。
公開行から block を再構成せず、公開上限後の出現も除かず、同じ label は、
この図種で対象にするすべての版が各位置に別々の block を描き、
出現を 1 つ削除すると描かれる block が 1 つ減るため、別々に残します。
空の共通代入も残します。
空 title を削除すると、それ以前の title が復活することがあり、11.17.2、12.0.0、
12.3.0 で描画が変わるためです。
label の余白とエスケープは保ちます。
HTML と実体参照は、変えると 11.17.2、12.0.0、12.3.0 で描画が変わるため、
書かれたまま残します。
物理的な継続列は書かれたまま残します。
`'` で囲む label は、
[同じに描かれる綴り](#同じに描かれる綴り)に従って `"` で囲んで印字します。
数値は倍精度浮動小数点数で丸め・桁あふれしても原綴です。
指数・Infinity は packet の構文ではありません。

[corpus fixture: packet/db-same-label]

[fixture: packet/block-forms-and-order/block-three-forms]
[fixture: packet/block-forms-and-order/keep-interleaving]
[fixture: packet/block-forms-and-order/cap-unpublished-kept]
[fixture: packet/label-content/label-padding]
[fixture: packet/label-content/label-escapes]
[fixture: packet/numbers/number-precision]
[fixture: packet/numbers/number-overflow]

`PacketIgnoredText` は図固有の隠れた YAML・`DIRECTIVE` を、
実フロントマターと `Root` ディレクティブから分けて保持します。
名前付きの所有位置で隠れた形の範囲全体と、EOF を含む閉じの余白を保ちます。
これらは、後続文に可視 EOL があるかを決め得るためです。
範囲外の必須 LF と端の空行は [packet の空行](./packet.ja.md#blank-lines)
に従います。
内部と閉じの列、保持する見出し前の前置部分全体も保ちます。
無視された YAML を有効な title・設定へ昇格させないためです。
安全な実フロントマターだけ、保護条件付き YAML 整形と正の最小字下げを使います。
packet の列には文法上の意味がないため、本文の `tabWidth: 0` は0桁です。

[fixture: packet/hidden-yaml/yaml-all-range-gaps]
[fixture: packet/hidden-yaml/yaml-suffix-space]
[fixture: packet/hidden-directives/hidden-common-suffixes]
[fixture: packet/hidden-directives/hidden-eof-padding]
[fixture: packet/retained-prefix/prefix-retain]
[fixture: packet/frontmatter-yaml/frontmatter-zero-min]
[fixture: packet/indentation/indent-zero]

共通の行値は外端を詰めますが、次の物理行から値を取りません。
共有のアクセシビリティと説明配置は、空の形と注釈類を保ちます。
普通の説明本文の行頭は[説明ブロックの字下げ](#説明ブロックの字下げ)に従い、
ほかの値と隠れた形の継続列は保ちます。
大域的なディレクティブは中身を解析しない内容と接触を保ちます。
init の削除は行設定を変え得ます。
全セミコロンを残し、共有の区間保護で交差する値・注釈類と、
見出し・本文の組を保ちます。
選択セミコロンを削除すると、描画が変わるためです。
条件になる語もその位置に保ちます。
物理 EOL、BOM、末尾改行と Markdown 処理は共有です。
Markdown は本文の最終行の余白を除きます。
内部の隠れた形の余白は引き続き必要です。

[fixture: packet/title/title-no-next]
[fixture: packet/accessibility-lines/a11y-empty-next]
[fixture: packet/description-blocks/description-columns]
[fixture: packet/global-directives/global-standalone]
[fixture: packet/semicolons/semicolons-trigger]
[fixture: packet/semicolons/semicolons-component]
[test: packet Markdown: hidden-boundary]
[test: packet Markdown: final-hidden-padding]

6つの[指定読み](./packet.ja.md#specified-readings)が、
キーワードや整数の単位の途中での分断、本文だけのフロントマター HTML、
中身を検証しない埋め込みデータ、
C4 検出と通過した bare percent trivia を扱います。
受理を変える本文の `packet.bitsPerRow` は指定の比較経路に従い、サイトの設定、
title と他の設定を残します。
素の mermaid.js による拒否には mermaid.js の素の Db や、
受理されたとみなす埋め込み効果はありません。
隠れた形、空 label と空説明には新たな差異は不要です。
パーサーの失敗は単独ファイルでは出力せず構文エラーを報告し、
Markdown では埋め込みを辞退して本文を修復しません。

[corpus fixture: packet/directive-header-middle]
[corpus fixture: packet/div-selected-title-interior]
[corpus fixture: packet/config-frontmatter-fraction]
[corpus fixture: packet/config-frontmatter-overrides-site]
[corpus fixture: packet/c4container-label] [test: packet Markdown: rejected]

## architecture の値と hidden 境界

[architecture の規則](./architecture.ja.md)は、
角括弧ラベルの全原文範囲を保ちます。
引用符なしと引用符付きの種別、引用符の綴り、引用符付きの空値、エスケープ、HTML、
実体参照も含みます。
ただし、タイトルや矢印のラベルの括弧に接する空白、タブ、
改行しない空白は除きます。
[ラベルの内容](./architecture.ja.md#label-content) を参照してください。
内部の空白は書かれたまま残します。
角括弧ラベルのエスケープを変えた形は、11.17.2、12.0.0、12.3.0 が拒否します。
文字アイコンは `StringLiteral` の原文全体、名前付きアイコンは名前を保ちます。
両端の空白の除去、復号、置き換えは mermaid.js の読みを変え得るためです。
`singleQuote` はアイコンとラベルを書き換えません。
矢印の印は有無の真偽値から組み立てず、逆向きの `>--<` も実際の文字を保ちます。

[fixture: architecture/label-forms/padded-quotes]
[fixture: architecture/label-content/bare-padding]
[fixture: architecture/label-content/html-entities]
[fixture: architecture/text-icons/double-quote]
[fixture: architecture/text-icons/padding]
[fixture: architecture/named-icons/unknown-name]
[fixture: architecture/arrow-lines/arrow-reversed-markers]

図固有の隠れた YAML・`DIRECTIVE` の原文全体を AST の所有ノードに保ち、
範囲外で消費される LF と閉じの余白も保持します。
これらの境界が受理を決め得ます。
見出し自身の隠れた形の直後だけ予備の LF は不要で、
見出し行の文は文としての境界を必要とします。
無視された YAML が有効なフロントマターに変わらないよう、
保持する前置部分全体を保ちます。
安全な実際のフロントマターだけを保護条件付きの YAML 整形処理に渡し、
共有の正の最小字下げ幅を使います。
作者のセミコロンはすべて共有の区間保護で保ちます。
選択された1個の削除が別の選択を生み、ラベルを変え得るためです。
原文順、繰り返す制約、空の共通代入も保ちます。
2 つの `service` 宣言、2 つの `group` 宣言、
または 2 つの `junction` 宣言を入れ替えると、
対象にするどの版でも SVG が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
対象にするどの版でもアクセシビリティのテキストが変わります。
architecture 図では、辺は順序を逆にすると対象にするどの版でも SVG が変わるため、
原順を保ち、整列制約は繰り返しを書かれたまま保ちます。
空の共通代入は、削除すると最後の値が変わり得るため、
[原文順](./architecture.ja.md#source-order) が説明するように、
書かれたまま保ちます。

[corpus fixture: architecture/db-duplicate-edges]
[corpus fixture: architecture/db-align-forward-repeat]

[fixture: architecture/hidden-forms/yaml-named-icon-title-and-parent-gaps]
[fixture: architecture/hidden-boundaries/header-and-statement]
[fixture: architecture/hidden-boundaries/suffix-space]
[fixture: architecture/frontmatter-yaml/prefix-leading-lf-keep]
[fixture: architecture/frontmatter-yaml/frontmatter-zero-minimum-block-scalar]
[fixture: architecture/semicolons/selection]
[fixture: architecture/source-order/authored-order]

既存の5個の[仕様の読み](./architecture.ja.md#specified-readings)を使います。
ディレクティブ・選択されたセミコロンによる単位の途中での切断、
フロントマターの HTML、不透明な埋め込みデータ、
通過した bare-percent trivia が対象です。
architecture に受理を決める設定キーはなく、C4 より前に検出するため、
C4 検出の例外は追加しません。
生の拒否から生の Db や架空の効果を作りません。
パーサーの失敗は単独では修復出力のない構文エラーとなり、
Markdown は埋め込みを辞退します。
Markdown の埋め込み先は本文の最終行の余白を除きますが、
内部の隠れた形の余白は必要です。

[corpus fixture: architecture/div-directive-name]
[corpus fixture: architecture/div-semicolon-parent-id]
[corpus fixture: architecture/div-frontmatter-open-tag-icon]
[corpus fixture: architecture/div-frontmatter-invalid-yaml]
[corpus fixture: architecture/div-retained-bare-second-scan-ls]
[fixture: architecture/label-content/hidden-looking]
[test: architecture Markdown: hidden-boundary]
[test: architecture Markdown: final-hidden-padding]
[test: architecture Markdown: rejected]

## radar の原文の群と hidden 境界

[radar の規則](./radar.ja.md)は axis・curve・options の群、項目形式、
名前つき項目のコロンの有無、反復と原文順をすべて保ちます。
2 つの `axis` 群、2 つの `curve` 群、1 つの `axis` 群内の 2 つの軸、
1 つの `curve` 群内の 2 つの曲線、
または `curve` の 2 つの位置指定項目を入れ替えると、
対象にするどの版でも図が変わります。
公開値が使わない余分な名前や重複項目も残します。
数だけの curve と名前つき curve は区別します。
見出しの語の直後のコロンは、その前の空白と一緒に除きます。
詳しくは [ヘッダーの後のコロン](#ヘッダーの後のコロン) を参照してください。
単純な十進表記の `NumericLiteral` の原文の範囲は最短の形で印字し、
その他は整数部の先頭のゼロ、丸められる精度、非正規化数、アンダーフロー、
桁あふれを保ちます。
倍精度浮動小数点の値から再出力しません。
オプションの値は作者のままです。
ticks の制限、min・max の並べ替え、描画設定からの置換はしません。
radar 図の最小値は最大値を超えてもかまいません。
`min 10,max 1` は、上下限を入れ替えると、対象にするどの版でも SVG が変わるため、
書かれたまま残します。

ラベルの `StringLiteral` は空・空白だけの文字列、エスケープ、HTML、
実体参照を保ち、ラベルの中の空白とタブの連なりは空白 1 つで印字します。
`'` で囲むラベルは、
[同じに描かれる綴り](#同じに描かれる綴り)に従って `"` で囲んで印字し、
`singleQuote` は読みません。
空ラベルの削除は ID を代わりに使う処理を変えます。

[corpus fixture: radar/db-min-above-max]

[fixture: radar/source-order/declaration-order-kept]
[fixture: radar/source-order/mixed-curve-forms]
[fixture: radar/header/join-separated-inline-alternative]
[fixture: radar/numbers/raw-number-forms]
[corpus fixture: radar/db-number-subnormal]
[corpus fixture: radar/db-number-underflow]
[corpus fixture: radar/db-number-overflow]
[fixture: radar/options/option-repetitions]
[fixture: radar/options/min-max-order-kept]
[fixture: radar/quotes/quotes-and-empty] [fixture: radar/quotes/padding-label]
[fixture: radar/quotes/escape-label] [fixture: radar/quotes/label-html-entity]
[fixture: radar/quotes/whitespace-only-labels]

共通行の両端の空白の除去は普通の値の外端だけに適用します。
注釈類とセミコロンの保護を優先します。
説明は共有のブロック配置を使います。
空白だけの内部は詰め、
普通の本文の字下げは
[説明ブロックの字下げ](#説明ブロックの字下げ)に従ってそろえます。
図固有の隠れた形は AST の所有ノードで 1 回だけ印字します。
範囲外の消費 LF と閉じ記号後の空白も残します。
群の最後の構成要素が持つ後置部分も、ほかの文と同じ境界規則に渡します。
見出し端の例外は見出し自身の隠れた形だけに適用します。
保持された前置部分は全体で残し、無視された YAML のフロントマター昇格を防ぎます。
安全な実際のフロントマターだけ保護つき YAML 整形を使います。
すべてのセミコロンは共有の文字区間の保護下に残します。
保護区間内に字下げを足さず、継続列を保ちます。
複数行の文の終端行のセミコロンも同じです。
style に似たラベルと結合すると、別の文の値が変わりうるためです。

[fixture: radar/title/title-edge-trim]
[fixture: radar/description-blocks/block-empty-fixed]
[fixture: radar/multiline-values/physical-value-columns]
[fixture: radar/hidden-forms/named-entry-hidden-owners]
[fixture: radar/hidden-boundaries/header-axis-suffix]
[fixture: radar/hidden-boundaries/hidden-title-space]
[fixture: radar/trailing-whitespace/trailing-hidden-eof-kept]
[fixture: radar/retained-prefix/retained-leading-lf]
[fixture: radar/frontmatter-yaml/frontmatter-safe]
[fixture: radar/semicolons/semicolon-selected-kept]
[fixture: radar/multi-line-statements/semicolon-terminal-line]

コメントやディレクティブを含むリストは、ほかの項目の改行も保ちます。
そのため、ブロックは書かれたまま残ります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
波括弧のリストのプロパティを、そのリストを開く文より 1 段深く置き、
独立した閉じ波括弧をその文と同じ段に置きます。
Prettier がブロックの中の行を印字する形です。
閉じる行は開く行と同じ段です。
同じ深さのプロパティの間のコメント行とディレクティブ行は、
Prettier がコメント行を周りの行と同じ段に置くように、
それらのプロパティと同じ段に置きます。
コメントのないリストでは、普通の項目の改行は従来どおり結合します。

[fixture: radar/multi-line-statements/entry-comment-after-comma]
[fixture: radar/multi-line-statements/entry-global-lines]

radar は既存の 6 差異の読みを使います。
ディレクティブや除去対象のセミコロンが単位の途中を切る形は拒否します。
フロントマターの HTML は本文から読み、埋め込みデータは不透明なままです。
検出で通過した bare percent の注釈類を保ちます。
C4 キーワードで、選択された radar 図を置き換えません。
埋め込みを検証しない場合の比較から除く radar 固有の受理設定キーはありません。
素の mermaid.js による拒否には mermaid.js の素の Db がなく、
受理された効果を作りません。
空ラベル、空説明、全体の隠れた形はノードであり、新しい差異ではありません。
単独ファイルの失敗は構文エラーにし、修復した出力を返しません。
Markdown は埋め込みを辞退します。
物理 CR・CRLF と先頭 BOM は共有埋め込み先の制限に従います。
LS・PS は字句解析器が値として読む場所では値の文字のままです。
Markdown の埋め込み先は最終行の空白を削ります。
途中の共通文後置部分で必要な空白は残します。

[corpus fixture: radar/directive-header-middle]
[corpus fixture: radar/div-semicolon-id]
[corpus fixture: radar/div-html-frontmatter-cross]
[corpus fixture: radar/frontmatter-invalid-keeps-config]
[corpus fixture: radar/bare-before-header-nbsp]
[corpus fixture: radar/c4-component-axis-label]
[corpus fixture: radar/db-empty-labels]
[corpus fixture: radar/common-block-empty-interleaved]
[test: radar/line-terminators-and-unicode/crlf-values]
[test: radar/line-terminators-and-unicode/unicode-values]
[test: radar/line-terminators-and-unicode/leading-bom-header]
[test: radar Markdown: hidden-boundary]
[test: radar Markdown: final-hidden-padding] [test: radar Markdown: rejected]

## treemap の親子と作者の値

[treemap の規則](./treemap.ja.md)は、
AST の `children` にある森の順序を保ちます。
木は、空白とタブを各 1 文字と数える、行の割り当て済みの字下げを反映しています。
leaf は section を閉じますが親にはならず、class の文と共通の文は参加しません。
普通の根は設定の正の 1 段に置きます。
字下げが親子を決めるので、`tabWidth` 0 でも 1 段 1 文字以上です。
class 名と行が接する場合は接触を保ち、図全体の根の基準を 0 にします。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従い、
引用符付きの行を終わっていない class 名から分けると、
mermaid.js はその行をクラスのスタイルとして読みます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従って、
ほかの根を本文と同じく字下げすると、その行の子になります。
どちらも対象にするどの版でも SVG を変えるため、行は名前に接したままにし、
ほかの根は第 0 列に置きます。
行末や空白行の字下げは、次の行へ一度だけ移します。
mermaid.js はこの連なりを次の行の字下げとして数えるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は子を親より 1 段内側に置き、
直前の行末の空白とタブを除きます。
Prettier は `if(a){b();}` の `b();` をブロックより 1 段内側に印字します。
独立したコメント行は [コメント](./treemap.ja.md#comments) に従い、
次の文の桁にそろえ、末尾では最後の文の桁にそろえます。

[fixture: treemap/comments/aligned-depths]
[fixture: treemap/comments/aligned-final]

文の間では、裸の `%%`、ディレクティブではない `%%{` の行、
独立したディレクティブを第 1 列に置きます。
字下げすると mermaid.js が拒否するためです。

[fixture: treemap/comments/native-bare]
[fixture: treemap/comments/native-nonword]
[fixture: treemap/comments/unclosed-directive]
[fixture: treemap/comments/mixed-directives]

class のスタイル区切りの独立した注釈類とスタイルの継続行は、
`classDef` より1段内側にそろえます。
スタイル本文と、複数行にわたる文のセミコロンが保護する区間は変えません。

[fixture: treemap/style-gaps/css-comment]
[fixture: treemap/style-gaps/css-directive-tabs]
[fixture: treemap/style-gaps/css-comment-semicolon-kept]

セミコロンが保護する行の境界は、本文の原文を保ちます。

字下げして書かれていない `title`、`accTitle`、
`accDescr` の文（1 行のものもブロックも）は、行頭に置いて印字します。
treemap で対象にする版のうち、最初の版は、字下げされたこれらの文を拒否して、
行頭のものとヘッダーと同じ行に続くもの（`treemaptitle T`。
`treemap title T` は拒否）を読み、ほかの版はこれらをすべて読みます。
残す版は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の表にあります。
数える版は [対象にする mermaid.js の版](#対象にする-mermaidjs-の版) に定めます。
タイトル、`accTitle`、`accDescr` の 1 行、`accDescr` のブロック、
行の後のタイトルについて、文が行頭にある形と 1 段深い形の 2 つを、
treemap で対象にする版で描くと、字下げした文を拒否する 1 つの版を除き、
SVG は同一でした。
`treemaptitle T` と、タイトルを単独の行に置いたテキストは、
treemap で対象にする版で同じに描かれました。
そのため、行頭から始まる文は動かさず、ヘッダーに続く文は次の行の行頭に移し、
書かれた時点で字下げされた文は、最初の版が書かれたままでも拒否するので、
ほかの文と同じく 1 段深く印字します。

[fixture: treemap/title/line-start-kept]
[fixture: treemap/title/line-start-after-row-kept]
[fixture: treemap/title/line-start-tab-rows-kept]
[fixture: treemap/title/line-start-comment-aligned]
[fixture: treemap/title/indented-at-body-step]
[fixture: treemap/accessibility-lines/title-line-start-kept]
[fixture: treemap/accessibility-lines/description-line-start-kept]
[fixture: treemap/accessibility-lines/title-indented-at-body-step]
[fixture: treemap/accessibility-lines/description-indented-at-body-step]
[fixture: treemap/description-blocks/line-start-kept]
[fixture: treemap/description-blocks/indented-at-body-step]
[fixture: treemap/header/common]
[fixture: treemap/title/after-header-spaced-line-start]
[fixture: treemap/accessibility-lines/title-glued-after-header]
[fixture: treemap/description-blocks/spaced-after-header-line-start]
[fixture: treemap/indentation/leaf-closes]
[fixture: treemap/indentation/common-and-class]
[fixture: treemap/indentation/zero] [fixture: treemap/indentation/glued-roots]
[fixture: treemap/carried-indentation/section-space]
[fixture: treemap/carried-indentation/whitespace-line]
[fixture: treemap/comments/carried-space] [fixture: treemap/directives/leading]
[fixture: treemap/semicolons/body-kept]

数はコンマ、アンダースコア、ドット、精度を含む原文の綴りを保ちます。
ただし、単純な十進表記は最短の形で印字します。
[同じに描かれる綴り](#同じに描かれる綴り)を参照してください。
数値から印字し直すと、読みが変わったり拒否される構文になったりします。
名前は空名、バックスラッシュ、実体参照、HTML、物理継続列を保ち、
名前の中の空白とタブの連なりは空白 1 つで印字します。
`'` で囲む名前は、同じ節に従って `"` で囲んで印字します。
class style は内部と末尾の余白を含め、作者の値全体として保ちます。
CSS としては整形しません。
class の再定義、空代入、未解決の selector、元順を保ちます。
同じ class の 2 つのクラス定義を入れ替えると、11.8.1 で図が変わります。
同じ class の同じ性質を指定する 2 つのクラス定義を入れ替えると、
対象にするどの版でも図が変わります。
2 つの `title` 代入を入れ替えると、対象にするどの版でも図が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
対象にするどの版でもアクセシビリティのテキストが変わります。
共通の値と説明ブロックは共有の外側の配置を使い、内側の文字と注釈類を保ちます。
全セミコロンを保ち、複数行にわたる文の保護区間の内部に字下げを足さず、
列を保ちます。

[fixture: treemap/numbers/underscore] [fixture: treemap/numbers/precision]
[fixture: treemap/names/quotes] [fixture: treemap/names/physical-columns]
[fixture: treemap/styles/written] [fixture: treemap/styles/trailing]
[fixture: treemap/source-order/repetitions]
[fixture: treemap/source-order/same-property-class-definitions]
[fixture: treemap/accessibility-lines/title-padding]
[fixture: treemap/description-blocks/continuation]
[fixture: treemap/semicolons/protected-class-column]

既存の 6 つの[指定読み](./treemap.ja.md#specified-readings)に従います。
ディレクティブや選ばれたセミコロンによる単位の途中での切断は拒否します。
フロントマターの HTML 引用符の影響を分離し、埋め込みの中身を検証しません。
検出で通過した bare percent の注釈類は再読せず、後の C4 語で図種を変えません。
treemap に図固有の隠れた YAML やディレクティブのノードはありません。
埋め込みを検証しない場合の比較で除く受理設定もありません。
拒否入力の修復出力は作りません。
素の mermaid.js が拒否した入力には mermaid.js の素の Db がなく、
コーパスが記録する受理された指定読みを比較に使います。
共有の埋め込み先は CR と CRLF を正規化し、
実際のフロントマター YAML に保護条件を使います。
最後の Markdown コード行の余白は、style の末尾も含めて除かれえます。

[corpus fixture: treemap/directive-header-middle]
[corpus fixture: treemap/div-semicolon-number-atom]
[corpus fixture: treemap/div-html-frontmatter-reverse]
[corpus fixture: treemap/div-frontmatter-invalid]
[corpus fixture: treemap/bare-before-header-space]
[corpus fixture: treemap/c4-component-section]
[corpus fixture: treemap/hidden-yaml-body]
[fixture: treemap/frontmatter-yaml/html-guard]
[test: treemap/line-terminators-and-unicode/crlf-values]
[test: treemap Markdown: final-style-padding] [test: treemap Markdown: rejected]

## Treeview modes and authored values

[treeview の規則](./treeview.ja.md)は字下げモードの入力をそのモードに保ちます。
罫線の図は、親となるファイルも含めて AST の `children` から森を読み、
普通の枝と案内線を固定の 4 列の部品で描き直します。
次の兄弟があれば `├── `、最後なら `└── `、続く祖先の段は `│   ` です。
この描き直しは、
[規則 3](./printed-form.ja.md#3-綴り)が与える形を直したものです。
罫線文字は各行の構造を示し、木から描くことで mermaid.js の読むものを表します。
字下げでは、その構造は下の行の列だけで示されます。
枝と案内線はすでに新しく描くので、細い線、ダッシュ 2 個、
4 列の部品で一つの形にそろえます。
元の太さだけを保つと、二つの描き方が混ざるためです。
枝付きや混在の根は全部に枝を付け、
それ以外は根と第 1 世代の枝を第 1 列に置きます。
対象にする版の一部が、1 段内側に置いた根を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
を参照してください。
誤った見た目の列、兄弟の印、太さとダッシュの数を、読む木の形に置き換えます。
同じ物理行のノードも原順で行を分け、その木から枝を描きます。
罫線モードの同じ物理行にある引用符付きノード 2 つを入れ替えると、11.17.2、
12.0.0、12.3.0 で図が変わります。

[fixture: treeview/modes/box-root-and-first-branch-column-one]

[fixture: treeview/statements-one-per-line/review159-box-quoted-line-rule-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-two]

[fixture: treeview/statements-one-per-line/review159-box-quoted-three]

[fixture: treeview/statements-one-per-line/review159-box-quoted-wide-gap]

[fixture: treeview/statements-one-per-line/review159-box-quoted-class]

[fixture: treeview/statements-one-per-line/review159-box-quoted-forest]

[fixture: treeview/statements-one-per-line/review159-box-quoted-unbranched-root]

[fixture: treeview/statements-one-per-line/review159-box-quoted-inline-directive]

[fixture: treeview/statements-one-per-line/review159-box-quoted-directive-line]

[fixture: treeview/statements-one-per-line/review159-box-quoted-unselected-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-protected-semicolon]

[fixture: treeview/statements-one-per-line/review159-box-quoted-comment-line]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-line]

[test: treeview/statements-one-per-line/review159-box-quoted-ls]

[test: treeview/statements-one-per-line/review159-box-quoted-unprefixed-leading-ps]

[test: treeview/statements-one-per-line/review159-box-quoted-ps]

[fixture: treeview/statements-one-per-line/review159-box-quoted-empty-block]

[test: treeview/tabs/review159-box-multiple-value-tab-retained]

[test: treeview/trailing-whitespace/review159-box-multiple-owned-tail-retained]

[fixture: treeview/branch-prefixes/rounding-half]
[fixture: treeview/branch-prefixes/first-positive]
[fixture: treeview/branch-prefixes/box-redraw-deep-jump]
[fixture: treeview/branch-prefixes/box-redraw-mixed-roots]
[fixture: treeview/branch-prefixes/box-redraw-heavy-to-light]

[corpus fixture: treeview/nested-box-directive-line]

[corpus fixture: treeview/nested-box-selected-semicolon]

[corpus fixture: treeview/nested-box-comment-line]

[corpus fixture: treeview/nested-box-empty-line]

[corpus fixture: treeview/nested-box-ls]

[corpus fixture: treeview/nested-box-ps]

[corpus fixture: treeview/nested-box-empty-block]

[corpus fixture: treeview/box-physical-directive-inline]

[corpus fixture: treeview/box-physical-directive-line]

[corpus fixture: treeview/box-physical-selected-semicolon]

[corpus fixture: treeview/box-physical-comment-line]

[corpus fixture: treeview/box-physical-empty-line]

[corpus fixture: treeview/box-physical-ls]

[corpus fixture: treeview/box-physical-ps]

[corpus fixture: treeview/box-physical-empty-description]

外側の装飾は続く案内線か空行にし、モードの選択に必要な装飾は残します。
`accDescr` の開始記号の隙間にある唯一の選び手は隙間だけを保ち、
それ以外の構造は説明ブロックの規則で整え、罫線モードの本文は元の列を保ちます。
共通文と図固有のコメントの前置部分を外し、
コメントが運んだ枝はノードへ 1 回描きます。
コメントは木の子ではありません。
`R`、`├─ %%! kept`、`│`、`C` は、`R`、`%%! kept`、`│`、`└── C` と同じく、
`R` が子 `C` を持つ木を与えます。
mermaid.js は、両方の行に枝を書いた形（`├── %%! kept` と `└── C`）を、
罫線の図を読む対象の版のどれでも拒否します。
コメントの行に枝を描くと、木にない兄弟を示します。
枝のないノードは、mermaid.js が子として読むのに、根のように見えます。
したがって、枝をノードに描くときだけ、
描かれたものが mermaid.js の読みを表します。
[規則 3](./printed-form.ja.md#3-綴り)が、
罫線の図のすべての枝について述べるとおりです。
枝付き注釈は、前に description が無く、
間に共有の注釈類や選ばれるセミコロンが無い場合だけ、原順で同じ行へ寄せます。
枝付きの 2 つのクラス注釈を入れ替えると、11.17.2、12.0.0、
12.3.0 で SVG が変わります。
枝付きの 2 つの description 注釈を入れ替えると、11.17.2、12.0.0、
12.3.0 で図が変わります。
字下げモードの注釈の行は分けたままです。
コメント領域や除かれたディレクティブの後の物理行から始まる注釈は、
前置の空白を所有ノードの名前の列に揃え、最低空白 1 個を残します。
LF がつながっても注釈の印を前の名前と分けて読むためです。
名前、値、注釈の各出現、前置部分の任意文字と共有の注釈類は原文として保ちます。

[fixture: treeview/decorations/review159-sole-opener-selector-line-rule-semicolon]

[fixture: treeview/decorations/review159-sole-opener-selector]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-block]

[fixture: treeview/decorations/review159-sole-opener-selector-inline-directive]

[fixture: treeview/decorations/review159-sole-opener-selector-directive-line]

[fixture: treeview/decorations/review159-sole-opener-selector-comment]

[fixture: treeview/decorations/review159-sole-opener-selector-empty-line]

[test: treeview/decorations/review159-sole-opener-selector-ls]

[test: treeview/decorations/review159-sole-opener-selector-ps]

[fixture: treeview/decorations/review159-sole-opener-selector-value-prefix]

[test: treeview/annotation-lines/review159-region-line-rule-semicolon]

[test: treeview/annotation-lines/review159-region-class-ls-four]

[test: treeview/annotation-lines/review159-region-class-ps-four]

[test: treeview/annotation-lines/review159-region-class-ls-one]

[test: treeview/annotation-lines/review159-region-class-ps-one]

[test: treeview/annotation-lines/review159-region-class-ls-tab]

[test: treeview/annotation-lines/review159-region-class-ps-tab]

[test: treeview/annotation-lines/review159-region-icon-ls-four]

[test: treeview/annotation-lines/review159-region-icon-ps-four]

[test: treeview/annotation-lines/review159-region-icon-ls-one]

[test: treeview/annotation-lines/review159-region-icon-ps-one]

[test: treeview/annotation-lines/review159-region-icon-ls-tab]

[test: treeview/annotation-lines/review159-region-icon-ps-tab]

[test: treeview/annotation-lines/review159-region-description-ls-four]

[test: treeview/annotation-lines/review159-region-description-ps-four]

[test: treeview/annotation-lines/review159-region-description-ls-one]

[test: treeview/annotation-lines/review159-region-description-ps-one]

[test: treeview/annotation-lines/review159-region-description-ls-tab]

[test: treeview/annotation-lines/review159-region-description-ps-tab]

[test: treeview/annotation-lines/review159-region-unbranched-root-class-ls]

[test: treeview/annotation-lines/review159-region-unbranched-root-icon-ps]

[test: treeview/annotation-lines/review159-region-unbranched-root-description-ls]

[test: treeview/annotation-lines/review159-region-forest-class-ps]

[test: treeview/annotation-lines/review159-region-forest-icon-ls]

[test: treeview/annotation-lines/review159-region-forest-description-ps]

[test: treeview/annotation-lines/review159-region-unprefixed-quoted-ls]

[test: treeview/annotation-lines/review159-region-quoted-class-ls]

[test: treeview/annotation-lines/review159-region-quoted-icon-ps]

[test: treeview/annotation-lines/review159-region-quoted-description-ls]

[test: treeview/annotation-lines/review159-region-repeated-classes-ps]

[test: treeview/annotation-lines/review159-region-directive-inline]

[test: treeview/annotation-lines/review159-region-protected-semicolon]

[test: treeview/annotation-lines/review159-region-unselected-semicolon]

[test: treeview/annotation-lines/review159-region-empty-block]

[test: treeview/annotation-lines/review159-region-value-prefix-and-protected-row]

[fixture: treeview/decorations/box-redraw-decorations-guides]
[fixture: treeview/decorations/box-redraw-sole-selector-after-empty-block]
[fixture: treeview/comments/box-redraw-move-comment-prefix-once]
[fixture: treeview/annotation-lines/box-redraw-join-prefixed-class]
[fixture: treeview/annotation-lines/box-redraw-keep-after-description]
[fixture: treeview/annotation-lines/box-redraw-keep-comment-between]

[fixture: treeview/decorations/box-redraw-annotation-blank-repeat]

[fixture: treeview/decorations/box-redraw-annotation-blank-and-gap]

[fixture: treeview/decorations/box-redraw-annotation-blank-before-comment]

[fixture:
treeview/decorations/box-redraw-annotation-blank-before-directive-line]

[fixture:
treeview/decorations/box-redraw-annotation-blank-after-inline-directive]

[fixture: treeview/decorations/box-redraw-annotation-blank-at-eof]

[fixture: treeview/decorations/box-redraw-annotation-blank-with-protected-name]

[test: treeview/decorations/box-redraw-annotation-blank-ls]

[test: treeview/decorations/box-redraw-annotation-blank-ps]

前置部分と装飾の注釈類、前置部分の任意文字、固定された行の境界、
危険な注釈の移動、モードの喪失や値の読みの変化があれば本文を保ちます。
行分けで名前の先頭の Unicode 空白が新しい枝なしの行に露出する場合も同じです。
値内の前置部分と装飾は綴りを保ち、予定した最初の正の枝列の幅でも、
その字下げの読みが変わらないことを確認します。
枝の追加や除去で値のタブや末尾の読みも変えません。
共有のセミコロンの保護とこれらの条件は重ねて適用します。
本文を保った図には見た目の不一致が残りえます。
見た目を強制するために作者の文字を捨てることはしません。

[fixture: treeview/branch-prefixes/box-redraw-arbitrary-and-value-width]
[fixture: treeview/multiline-values/box-redraw-value-width-changes]
[fixture: treeview/multiline-values/box-redraw-value-width-and-protected-line]
[fixture: treeview/semicolons/box-redraw-protected-value-on-enclosed-prefix-line]
[fixture: treeview/branch-prefixes/box-redraw-trivia-after-dashes-name]
[corpus fixture: treeview/box-tabs-after-selected-semicolon]

[fixture: treeview/annotation-lines/box-redraw-keep-inline-directive-between]

[fixture: treeview/annotation-lines/box-redraw-keep-directive-line-between]

[fixture: treeview/annotation-lines/box-redraw-keep-selected-semicolon-between]

[fixture:
treeview/branch-prefixes/box-redraw-prefix-trivia-and-value-protection]

[fixture: treeview/semicolons/box-redraw-arbitrary-prefix-on-protected-line]

[fixture: treeview/tabs/box-redraw-joined-description-value-tab-kept]

[fixture: treeview/tabs/box-redraw-joined-description-directive-tab]

既存の六つの[仕様上の読み](./treeview.ja.md#specified-readings)、
フロントマターの保護条件、
共有の CR・CRLF の処理と Markdown の最終行の末尾空白の除去は維持します。
拒否される単独入力は構文エラーのままとし、修復しません。

[corpus fixture: treeview/directive-header-inside]
[corpus fixture: treeview/semicolon-class-inside]
[corpus fixture: treeview/div-html-frontmatter-reject]
[corpus fixture: treeview/div-frontmatter-invalid]
[corpus fixture: treeview/bare-line-nbsp]
[corpus fixture: treeview/c4-container-bare]
[test: treeview Markdown: final-bare-padding]
[test: treeview Markdown: rejected]

## railroad の方言と書かれた値

[railroad の規則](./railroad.ja.md)は、選ばれた IR、EBNF、ABNF、PEG の見出し、
EBNF の任意コンマ、式の構造を保ち、EBNF の `::=` は `=` と印字します。
詳しくは [キーワードや記号の別の綴り](#キーワードや記号の別の綴り)
を参照してください。
正規化した Db が同じでも要素が 1 つの call と group は残します。
規則、選択肢、メタデータの繰返しと空のリセットを出現順に保ちます。
IR の規則 2 つ、EBNF の選択肢 2 つ、
または IR の `choice` 呼出しの引数 2 つを入れ替えると、
対象にするどの版でも図が変わります。
`accTitle` 行 2 つ、`accDescr` 行 2 つ、
または `accDescr` ブロック 2 つを入れ替えると、
対象にするどの版でもアクセシビリティのテキストが変わります。
比較 Db は本文の title を除きますが、その内容を削除する許可にはなりません。

[fixture: railroad/assignment/ebnf-spellings]
[fixture: railroad/ebnf-sequences/mixed] [fixture: railroad/calls/ir-singletons]
[fixture: railroad/groups/peg-delimiters]
[fixture: railroad/source-order/ir-duplicates]
[fixture: railroad/source-order/ebnf-duplicates]
[fixture: railroad/source-order/abnf-duplicates]
[fixture: railroad/source-order/peg-duplicates]
[fixture: railroad/title/ir-trim]

通常の IR 複合呼出しは、文法の階層を示すため、常に引数を入れ子の行にします。
`printWidth` や元の空白による改行には依存しません。
値は分割せず、末尾コンマは加えません。
通常の `terminal`、`nonterminal`、`special` は引用値とコンパクトにまとめます。
呼出しの境界にコメント、大域的なディレクティブ、図固有の隠れた形があれば、
その leaf 呼出しも複数行にします。
呼出しの隙間では外側の空白を統一し、注釈類の内容、内部の接触、
元の改行を保ちます。
図固有の隠れた形は、内部の大域的なディレクティブも含め、
中身を解析しない 1 つの項目として保ち、周囲の文法を構造に沿って字下げします。
構築子の後ろに改行があれば、両方の括弧を継続行として字下げし、
引数をさらに1段深く置きます。
値の中のセミコロンは、この配置を妨げません。
`style` や `classDef` を含む行と無視されるセミコロンは、保護した配置を使います。
EBNF、ABNF、PEG は平坦な配置を保ちます。

[fixture: railroad/comments/ir-leaf-value-comments]
[fixture: railroad/comments/ir-leaf-boundary-comments]
[fixture: railroad/hidden-forms/ir-call-global-inside-native]
[fixture: railroad/hidden-forms/ir-call-native-yaml]
[fixture: railroad/long-lines/ir-expression-grammar]
[fixture: railroad/long-lines/ir-written-breaks]
[fixture: railroad/long-lines/ir-unary-width]
[fixture: railroad/long-lines/ir-comments-kept]
[fixture: railroad/comments/ir-call-inline-spacing]
[fixture: railroad/comments/ir-call-comment-lines]
[fixture: railroad/comments/ir-call-constructor-nested]
[fixture: railroad/global-directives/ir-call-boundaries]
[fixture: railroad/long-lines/ir-directive-kept]
[fixture: railroad/long-lines/ir-hidden-kept]
[fixture: railroad/long-lines/ir-semicolon-kept]
[fixture: railroad/long-lines/ebnf-width]
[fixture: railroad/long-lines/abnf-width]
[fixture: railroad/long-lines/peg-width]

文字列は原文の範囲全体を保ちます。
空値、空白だけの値、エスケープ、HTML、実体参照、継続列も対象です。
`'` で囲む IR、EBNF、PEG の文字列は、
[同じに描かれる綴り](#同じに描かれる綴り)に従って `"` で囲んで印字し、
`singleQuote` は読みません。
ABNF はバックスラッシュを普通の文字として読み、
他の3方言はエスケープとして読みます。
ABNF の repeat は先頭ゼロ、上下限の省略、ちょうどの回数を指定する形、
巨大な整数を保ちます。
数値は基数を示す英字の大小、数字、ドット、
ハイフンを原文のテキストとして保ちます。
EBNF の特殊シーケンスは外端の空白も含め、範囲全体を保ち、
内部の空白とタブの連なりは空白 1 つで印字します。
PEG の先読み記号は公開 label から再構築せず、書かれた適用先全体を残します。
ABNF の文字列のバックスラッシュの内容、文字列の HTML や実体参照、
数値の基数を示す英字の大小、数字、ドット表記、ハイフン表記を変えると、11.17.2、
12.0.0、12.3.0 で描画が変わります。

[fixture: railroad/quotes/ir-escape] [fixture: railroad/quotes/ebnf-escape]
[fixture: railroad/quotes/abnf-backslash] [fixture: railroad/quotes/peg-escape]
[fixture: railroad/quotes/ir-empty-and-text]
[fixture: railroad/quotes/ebnf-empty-and-text]
[fixture: railroad/quotes/abnf-empty-and-text]
[fixture: railroad/quotes/peg-empty-and-text]
[fixture: railroad/repeats/abnf-spellings] [fixture: railroad/repeats/abnf-zero]
[fixture: railroad/repeats/abnf-large]
[fixture: railroad/numeric-values/abnf-spellings]
[fixture: railroad/special-sequences/ebnf-content]
[fixture: railroad/multiline-values/peg-columns]
[fixture: railroad/predicates/peg-nested]

コメントの形と内容も書かれたままにします。
全方言の `%%`、IR の C コメント、EBNF の C と ISO コメント、
ABNF のセミコロン行コメント、PEG の `#` の行コメントが対象です。
LS と PS は図固有の行コメントの内容として保ちます。
コメントのテキストは、mermaid.js が読まないので書かれたまま残します。
詳しくは[コメント](./railroad.ja.md#コメント)を参照してください。
裸の ABNF `;` は句読点であり、終端の直後は LF または EOF にします。
規則の必須の可視 `;` は安全な場所で定義に付けます。
通常の IR 規則は、値の中のセミコロンによって配置を固定しません。
その他のセミコロンは共有の区間保護に従い、交差する値も保ちます。
保護した区間の最初の行は他の平坦な図種と同じく本文の1段に揃え、
2行目以降は書かれた列を保ちます。
大域的なディレクティブを除いた後に文字列 style または classDef
を含む原文の行は、すべての文、コメント、図固有の隠れた形、
内部の空白を書かれたまま保ちます。
前後の行とは結合しません。
`accDescr { style:#x } r = 2;*4"tail"` と `;` だけの行について、
規則が与える形は、説明をコロンの形にし、
文を自分の行に置いて `;` をその終わりに付けた形です。
その形（`accDescr: style:#x` と `r = 2;*4"tail";`）は、
対象にするどの版でも拒否されるため、行を書かれたまま残します。
コロンの形については、
[説明ブロック](./railroad.ja.md#説明ブロック)を参照してください。
ディレクティブの除去で語が複数の行をまたいでできる場合は、
その行をすべて保ちます。

[fixture: railroad/semicolons/ir-word-unclosed-directive-lines]
[fixture: railroad/semicolons/ebnf-word-unclosed-directive-lines]
[fixture: railroad/semicolons/abnf-word-unclosed-directive-lines]
[fixture: railroad/semicolons/peg-word-unclosed-directive-lines]

ここでいう行は、mermaid.js が1行として読む範囲全体です。
U+2028 や U+2029 の後のコメント行が語を含む行の前、後、両方をつなぐ場合は、
つながる原文の行をすべて保ちます。
最初の行の字下げは本文の1段に揃え、中身と2行目以降の列は書かれたままです。

[test: railroad/semicolons/ir-style-comment-before-ls]
[test: railroad/semicolons/ir-style-comment-after-ls]
[test: railroad/semicolons/ir-style-comment-both-ls]
[test: railroad/semicolons/ir-classdef-comment-before-ps]
[test: railroad/semicolons/ir-classdef-comment-after-ps]
[test: railroad/semicolons/ir-classdef-comment-both-ps]
[test: railroad/semicolons/ebnf-style-comment-before-ls]
[test: railroad/semicolons/ebnf-style-comment-after-ls]
[test: railroad/semicolons/ebnf-style-comment-both-ls]
[test: railroad/semicolons/ebnf-classdef-comment-before-ps]
[test: railroad/semicolons/ebnf-classdef-comment-after-ps]
[test: railroad/semicolons/ebnf-classdef-comment-both-ps]
[test: railroad/semicolons/abnf-style-comment-before-ls]
[test: railroad/semicolons/abnf-style-comment-after-ls]
[test: railroad/semicolons/abnf-style-comment-both-ls]
[test: railroad/semicolons/abnf-classdef-comment-before-ps]
[test: railroad/semicolons/abnf-classdef-comment-after-ps]
[test: railroad/semicolons/abnf-classdef-comment-both-ps]
[test: railroad/semicolons/peg-style-comment-before-ls]
[test: railroad/semicolons/peg-style-comment-after-ls]
[test: railroad/semicolons/peg-style-comment-both-ls]
[test: railroad/semicolons/peg-classdef-comment-before-ps]
[test: railroad/semicolons/peg-classdef-comment-after-ps]
[test: railroad/semicolons/peg-classdef-comment-both-ps]

共有の行の保持規則に従い、交差する文や不可分な値・注釈類も全体を保ちます。
mermaid.js は、そのような行の最後のセミコロンを無視し得ます。
railroad では規則の必須終端や ABNF のコメントの印がその対象になり得るため、
行を変えると規則が拒否されたり、コメントがコードとして読まれたりします。
原文を保つことで、移した後の行規則を予測せずに両方を守ります。
払うものは、名前、文字列、コメントにこれらの文字列を含む行が、
コロンや `#` がなくても整形されないことです。
その他の行は通常どおり整形します。
除かれるディレクティブの中にしかない語は、行を保つ対象にしません。

[fixture: railroad/comments/ir-positions]
[fixture: railroad/comments/ebnf-positions]
[fixture: railroad/comments/abnf-positions]
[fixture: railroad/comments/peg-positions]
[fixture: railroad/comments/abnf-before-terminator]
[fixture: railroad/statements-one-per-line/abnf-terminators]
[fixture: railroad/semicolons/ir-value-last-line]
[fixture: railroad/semicolons/ebnf-special-last-line]
[fixture: railroad/semicolons/abnf-protected]
[fixture: railroad/semicolons/peg-value-last-line]
[fixture: railroad/semicolons/ir-style-call-close]
[fixture: railroad/semicolons/abnf-style-group-newline]
[fixture: railroad/semicolons/ir-protected-rule-indent]
[fixture: railroad/semicolons/ir-protected-multiline-indent]
[fixture: railroad/semicolons/ir-leading-c]
[fixture: railroad/semicolons/ebnf-leading-iso]
[fixture: railroad/semicolons/ebnf-leading-c]
[fixture: railroad/semicolons/abnf-leading-hidden]
[fixture: railroad/semicolons/peg-leading-hidden]
[fixture: railroad/semicolons/ir-leading-multiline-c]
[fixture: railroad/semicolons/ir-header-leading-c]
[fixture: railroad/semicolons/ir-leading-directive-c]
[fixture: railroad/semicolons/ir-after-rule]
[fixture: railroad/semicolons/ebnf-after-description]
[fixture: railroad/semicolons/abnf-after-description]
[fixture: railroad/semicolons/peg-after-rule-name]
[fixture: railroad/semicolons/ir-kept-description-hidden]
[fixture: railroad/semicolons/ebnf-comment-after-moved-rule]
[fixture: railroad/semicolons/abnf-removed-directive-word]
[fixture: railroad/semicolons/peg-directive-split-style]
[fixture: railroad/semicolons/ebnf-terminator-after-hash]
[fixture: railroad/semicolons/ir-assignment-after-word]
[fixture: railroad/semicolons/abnf-comment-marker-spaced]
[fixture: railroad/semicolons/abnf-comment-marker-multiline]
[fixture: railroad/semicolons/ir-word-multiple-statements]
[fixture: railroad/semicolons/abnf-word-multiple-statements]
[fixture: railroad/semicolons/peg-word-quoted]
[fixture: railroad/semicolons/ebnf-word-rule-name]
[fixture: railroad/semicolons/ir-word-comment-line]
[fixture: railroad/semicolons/ebnf-word-directive-lines]
[fixture: railroad/semicolons/abnf-word-neighbor-boundaries]
[fixture: railroad/semicolons/peg-word-middle-line]

common line と説明ブロックは共有の配置に従います。
隠れた YAML と図固有のディレクティブは AST の所有ノードごとに
`RailroadIgnoredText` の範囲全体を保ち、範囲外の消費 LF と閉じの余白も残します。
見出し自身の形だけにヘッダーの端の例外を使います。
本文の形は、見出しの行から文を移した後も共有の予備 LF 規則に従います。
保持する前置部分全体を保ち、無効だった YAML がフロントマターになるのを防ぎます。
安全な実際のフロントマターだけを保護条件付き YAML 整形に通します。
物理 CR と CRLF、先頭 BOM、Markdown 本文末尾の余白は、
共有埋め込み先の制限に従います。

[fixture: railroad/description-blocks/ir-edges]
[fixture: railroad/hidden-forms/ir-owners]
[fixture: railroad/hidden-forms/ebnf-owners]
[fixture: railroad/hidden-forms/abnf-owners]
[fixture: railroad/hidden-forms/peg-owners]
[fixture: railroad/hidden-boundaries/ir-moved-before-hidden]
[fixture: railroad/hidden-boundaries/ebnf-moved-before-hidden]
[fixture: railroad/hidden-boundaries/abnf-moved-before-hidden]
[fixture: railroad/hidden-boundaries/peg-moved-before-hidden]
[fixture: railroad/retained-prefix/ir-leading]
[fixture: railroad/frontmatter-yaml/abnf-safe]
[test: railroad/line-terminators-and-unicode/ir-cr]
[test: railroad/line-terminators-and-unicode/ebnf-leading-bom]
[test: railroad Markdown: abnf-final-hidden-padding]

既存の6つの[仕様による読み](./railroad.ja.md#仕様による読み)は、
単位内のディレクティブと選択されたセミコロンの分割を拒否し、
フロントマターの HTML 引用符の影響を分け、埋込みデータの中身を検証せず、
検出で通過した bare-percent trivia を保ち、後の C4 語でも railroad を保ちます。
埋め込みを検証しない場合の比較から除く railroad の受理設定キーはありません。
空文字列は値として保ち、空 call は拒否し、新しい差異は加えません。
素の mermaid.js による拒否に mermaid.js の素の Db や架空の受理効果はありません。
拒否される単体入力は修復出力なしで構文エラーを返し、
Markdown は埋込み整形を辞退します。

[corpus fixture: railroad/ir-div-directive-header]
[corpus fixture: railroad/abnf-div-semicolon-repeat-number]
[corpus fixture: railroad/ebnf-div-html-frontmatter-rule-reject]
[corpus fixture: railroad/peg-config-init-fontfamily-number]
[corpus fixture: railroad/ir-bare-nbsp]
[corpus fixture: railroad/peg-c4-deployment-predicate]
[corpus fixture: railroad/ir-error-empty-call]
[test: railroad Markdown: ir-rejected]

## Wardley の原文と必須の改行

[Wardley の規則](./wardley.ja.md)は名前、文字列、数の原綴、原順、
全出現を保ちます。
次の入れ替えで、対象にするどの版でも SVG が変わります:

- `component` 宣言 2 つ
- `anchor` 宣言 2 つ
- `evolve` 文 2 つ
- `pipeline` 文 2 つ
- `note` 文 2 つ
- 番号付きの `annotation` 文 2 つ
- `accelerator` 文 2 つ
- `deaccelerator` 文 2 つ

リンク 2 つ、`evolution` 文 2 つ、`size` 文 2 つ、
または `title` の代入 2 つを入れ替えると、対象にするどの版でも図が変わります。
`accTitle` 行 2 つ、`accDescr` 行 2 つ、
または `accDescr` ブロック 2 つを入れ替えると、
対象にするどの版でもアクセシビリティのテキストが変わります。
引用符なしの名前がちょうど `title` のときは、後続部品との接し方を保ちます。
空白を入れると component、リンク、evolve、
進化段階がメタデータに変わることがあるためです。
引用名と長い引用符なしの名前には普通の空白を置きます。

[fixture: wardley/name-boundaries/component-title-contact]
[fixture: wardley/name-boundaries/link-title-contact]
[fixture: wardley/name-boundaries/title-evolve-hidden]
[fixture: wardley/name-boundaries/stage-title-contact]
[fixture: wardley/name-boundaries/force-title-contact]
[fixture: wardley/name-boundaries/quoted-title]
[fixture: wardley/name-boundaries/title-prefix-safe]

名前の直後の長い矢印 `Alpha-->Beta` を、図を持つ最初の版は、名前 `Alpha`、
矢印 `-->`、名前 `Beta` として読みます。
名前の中の `-` を拒否するためです。
数える版のうち後の版は、名前 `Alpha-`、矢印 `->`、名前 `Beta` として読みます。
そのため、`-` で終わる名前とその後の矢印の間に空白を入れません。
`Alpha-->Beta` は `Alpha--> Beta` と印字し、
最初の版が拒否する `Alpha- -> Beta` とは印字しません。
残す版は
[対象にする版の mermaid.js のために残す形](#対象にする版の-mermaidjs-のために残す形)
の表にあります。
component を宣言した `Alpha-->Beta` と `Alpha--> Beta` を、
Wardley 図で対象にする 4 つの版で描くと、どの版でも SVG は同一でした。
`Alpha- -> Beta` は後の 3 つの版で同じ SVG になり、最初の版は拒否します。
`Alpha -->Beta` は後の 3 つの版では別のリンク（矢印 `-->`）なので、
矢印を保ち `Alpha --> Beta` と印字します。

[fixture: wardley/links/link-long-glued]
[fixture: wardley/links/link-name-dashes-glued]
[fixture: wardley/links/link-name-dash-spaced]
[fixture: wardley/links/link-long-spaced]

flow の内部は空ラベル、バックスラッシュ、継続行の列を含め、
書かれたまま保ちます。
リンクの文法上のラベル開始 `;` は前の部品に付け、後ろは物理行末までラベルです。
空白だけのラベルは書かれたまま残し、テキストのあるラベルでは、両端も含めて、
空白とタブの連なりを空白 1 つで印字します。
詳しくは [セミコロンのラベル](./wardley.ja.md#セミコロンのラベル)
を参照してください。
名前、port、矢印の間の外側の空白は、`Source` と `Target` を記号から分けます。
そのため、`Source+<+' keep flow '<>Target+>` のような連なりを分解せずに、
名前を見つけられます。
詳しくは [link](./wardley.ja.md#link) を参照してください。
裸の `;` は拒否されますが、
後ろに空白がある保護対象の行 `"style:#x"  -> "Tail";` は書かれたまま印字します。
共有のテキストの前置部分保護はその開始印を除外します。
後続のセミコロンは区間と交差する値と注釈類全体を保護します。
Db に影響するのが片方だけでも、両ラベルとポートを残します。

[fixture: wardley/flows/flow-ports-and-label]
[fixture: wardley/flows/flow-padding-escapes]
[fixture: wardley/multiline-values/multiline-flow-columns]
[fixture: wardley/semicolon-labels/label-exterior]
[fixture: wardley/semicolon-labels/label-whitespace]
[fixture: wardley/semicolon-labels/label-two-semicolons]
[corpus fixture: wardley/tail-link-empty-label]

大域的なディレクティブを除いた後でセミコロンと文字列 `style` か `classDef`
の両方を含む原文行は、共有の行保護で文、コメント、
隠れた形を含めて丸ごと保ちます。
そのセミコロンが選ばれなくても同じです。
セミコロンがない行では、
名前に `mystyle` を含む component や pipeline も通常どおり整形します。

[fixture: wardley/semicolons/style-no-semicolon-directive-lines]
[fixture: wardley/semicolons/style-pipeline-header]
[fixture: wardley/semicolons/style-pipeline-child]

最初の行は本文の段に揃え、中身と後続行の列は保ち、前後の行と結びません。
ディレクティブをまたぐ語と U+2028/U+2029 後のコメント領域の結合も、
mermaid が 1 行として読む範囲で数えます。
行規則が文法上のラベル開始を無視して端点やラベルを変えることがあるため、
原文行を丸ごと保ち、移動後の効き方を予測する必要をなくします。
除去する大域的なディレクティブの内部だけにある語は、行を保護する理由にしません。

[fixture: wardley/semicolons/style-selected-delimiter]
[fixture: wardley/semicolons/style-delimiter-hash-after]
[fixture: wardley/semicolons/style-colon-space-nontrigger]
[fixture: wardley/semicolons/style-no-semicolon]
[fixture: wardley/semicolons/style-header-group]
[fixture: wardley/semicolons/style-directive-lines]
[test: wardley/semicolons/style-comment-before-connected]
[test: wardley/semicolons/style-comment-ls-connected]
[test: wardley/semicolons/style-comment-both-connected]
[fixture: wardley/semicolons/style-inside-global]

隠れた形は木の所有ノードで原文の範囲を保ち、
消費 LF と閉じの余白を共有規則で保護します。
pipeline の開き括弧と子文には、幅 0 でも可視 LF が必要です。
隠れた形の LF では代用できません。
見出し自身の形だけにヘッダーの端の例外を使います。
保持する前置部分全体を残し、無視する YAML が実フロントマターになるのを防ぎます。
安全な実 YAML だけを保護条件付きの整形に通し、
説明ブロックも共有の配置を使います。

[fixture: wardley/pipeline/pipeline-zero]
[fixture: wardley/hidden-boundaries/hidden-pipeline-opening]
[fixture: wardley/hidden-boundaries/hidden-pipeline-child]
[fixture: wardley/hidden-boundaries/header-first-statement-hidden]
[fixture: wardley/frontmatter-yaml/retained-prefix]
[fixture: wardley/frontmatter-yaml/frontmatter-safe]
[fixture: wardley/accessibility/description-empty]

既存の 6 つの[仕様による読み](./wardley.ja.md#仕様による読み)を使います。
単位内のディレクティブと選択したセミコロンの分割、フロントマターの HTML、
不透明な埋め込みデータ、通過した bare-percent trivia、後の C4 語が対象です。
Wardley は、差異も、内容を検証せずに比較する際の受理設定キーも追加しません。
素の mermaid.js による拒否に mermaid.js の素の Db はありません。
解析失敗は単独ファイルでは出力せず構文エラーにし、
Markdown では埋め込みを断ります。
CR/CRLF と先頭 BOM は共有の埋め込み先制限に従います。
Markdown は最後のコード行の末尾空白を除きます。
空白だけのラベルを落とすと裸の `;` が残り、受理された本文が拒否されます。
空白だけのリンクラベルを取り除くと対象にするどの版でも拒否されるため、
単独ファイルではその余白を保ちます。

[corpus fixture: wardley/directive-arrow-inside]
[corpus fixture: wardley/lex-selected-decimal-inside]
[corpus fixture: wardley/div-html-frontmatter-reject]
[corpus fixture: wardley/config-fontfamily-keeps-title]
[corpus fixture: wardley/bare-before-ls]
[corpus fixture: wardley/c4-component-component]
[test: wardley Markdown: rejected]
[test: wardley/line-terminators-and-unicode/crlf-string]
[test: wardley Markdown: final-whitespace-label]

## cynefin の書かれた領域と hidden の境界

図固有の後置部分が行を保つ場合も、セミコロンで保護した前置部分は一度だけ印字し、
後置部分の所有ノードを保ちます。

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-directive]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-header-yaml]

[fixture: cynefin/hidden-boundaries/semicolon-hidden-body-yaml]

[cynefin の規則](./cynefin.ja.md)は、見出し `cynefin-beta` を保ち、
見出しの語の直後のコロンは除きます。
詳しくは [ヘッダーの後のコロン](#ヘッダーの後のコロン) を参照してください。
領域の再宣言と空領域、項目の順と重複、自己遷移、空ラベル、
共通文のリセットを残します。
`complex` 領域の項目 2 つを入れ替えると、対象にするどの版でも図が変わります。
領域と項目の行は木を示すもので、列が親を選ぶわけではありません。
繰り返す領域の宣言は原順を保ち、空の領域は書かれたまま残します。
宣言の並べ替えや最後の空の領域の削除は、
対象にするどの版でも描画を変えるためです。
文字列は空の値や図固有の形に見える文字も含め、エスケープ、内部の列を保ちます。
cynefin 図では、空の文字列と文字列ラベル内の隠れた形に見える文字は、
除くと対象にするどの版でも描画が変わるため、書かれたまま残します。

`'` で囲む文字列は、
[同じに描かれる綴り](#同じに描かれる綴り)に従って `"` で囲んで印字します。

[corpus fixture: cynefin/db-empty-texts]
[corpus fixture: cynefin/hidden-directive-string]

[fixture: cynefin/empty-domains/empty-domain-last-reset]
[fixture: cynefin/redeclarations/domain-repeat-order]
[fixture: cynefin/transition-occurrences/transition-occurrences]
[fixture: cynefin/source-order/source-common-empty-resets]
[fixture: cynefin/strings/strings-quote-backslash]
[fixture: cynefin/multiline-values/multiline-string-columns]

図固有の隠れた形は各 AST の所有ノードに残します。
前置部分、本文、名前の後置部分、項目の先頭・末尾、遷移の隙間、
共通文の後置部分です。
原文は一度だけ印字し、内部と閉じ記号の列、範囲外の消費 LF、
必要な閉じの余白を保ちます。
遷移と共通文には可視 EOL が要り、領域と項目には不要です。
見出しの端の例外は見出し自身の形だけに適用します。
保つ行では項目の後置部分の形も含め、見出し、領域の開き、
項目に同じ判断を使います。
子の移動によって親の保護を失わないためです。
無視された YAML を有効なフロントマターにしないよう、
読み飛ばした前置部分全体を保ちます。
安全な実際の YAML と説明ブロックは共有配置を使います。

[fixture: cynefin/hidden-forms/hidden-domain-name]
[fixture: cynefin/hidden-forms/hidden-between-items]
[fixture: cynefin/hidden-forms/hidden-body-after-last-item]
[fixture: cynefin/hidden-forms/hidden-transition-all-gaps]
[fixture: cynefin/hidden-boundaries/boundary-suffix-directive-spare]
[fixture: cynefin/hidden-boundaries/boundary-suffix-yaml-tab]
[fixture: cynefin/hidden-boundaries/boundary-header-body-suffix]
[fixture: cynefin/hidden-boundaries/header-inline-domain-item-directive]
[fixture: cynefin/hidden-boundaries/header-inline-domain-item-yaml]
[fixture: cynefin/retained-prefix/prefix-retained-yaml]
[fixture: cynefin/frontmatter-yaml/frontmatter-safe-yaml]
[fixture: cynefin/description-blocks/description-empty]

書かれたセミコロンはすべて残します。
保持する `;` がある区間は、行の規則が無視する `;` が変わりうる場合を除き、
ほかと同じように整形します（[セミコロン](./cynefin.ja.md#semicolons)を参照）。
除去されるディレクティブとコメントの結合を含め、
区間は mermaid の読みで決まります。
cynefin に文法上のセミコロンはないため、
セミコロンのない style・classDef の語の行も整形し、
語を含む行全体の保持は適用しません。
同じ印字行の中の `Root` ディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
文や項目を行に分ける所ではディレクティブを次の単位に付け、右側を保ち、
左側の接触は切れます。
図固有のコメントは LS・PS を内容に残します。
これらの境界は選択、値、受理を変え得るためです。

[fixture: cynefin/semicolons/semi-selected-before-arrow]
[fixture: cynefin/semicolons/semi-item-body-indentation]
[fixture: cynefin/semicolons/semi-plain-style-line-formats]
[fixture: cynefin/semicolons/semi-multiline-global-word]
[fixture: cynefin/global-directives/between-items-contact]
[test: cynefin/comments/comment-ls-native-content]
[test: cynefin/comments/comment-unicode-join]

既存の[六つの指定読み](./cynefin.ja.md#specified-readings)は、単位内の分断、
フロントマターの HTML、中身を検証しない埋め込みデータ、
passed bare-percent trivia、C4 の語を扱います。
素の mermaid.js による拒否には mermaid.js の素の Db がなく、
cynefin 固有の差異や受理を決める設定キーは加えません。
単独の構文解析失敗は構文エラーを通じてファイルを変えず、
Markdown は埋め込みを辞退します。
CR・CRLF と先頭 BOM は共有の埋め込み先の制限に従います。
Markdown は最終コード行の隠れた形の余白を削りますが、単独整形では保ち、
必要な内部の余白も保護します。

[corpus fixture: cynefin/directive-arrow-inside]
[corpus fixture: cynefin/semicolon-arrow-inside]
[test: cynefin/specified-readings/divergence-html-cross]
[test: cynefin/specified-readings/divergence-opaque-yaml]
[test: cynefin/specified-readings/divergence-c4-string]
[test: cynefin/specified-readings/divergence-bare-unicode]
[test: cynefin/line-terminators-and-unicode/eol-crlf-string]
[test: cynefin Markdown: final-hidden-padding]
[test: cynefin Markdown: rejected]

## Eventmodeling terminals and source boundaries

eventmodeling の[規則](./eventmodeling.ja.md)は、
[データブロック](./eventmodeling.ja.md#data-blocks) の限定的な ASCII
空白による余白の変更を除き、行内データと block の内容を保ちます。
この変更は空でない本文行をすべて `tabWidth` 個、
通常の見出しの継続行が残る場合は `2 * tabWidth` 個の空白で字下げし、データ項目、
JSON、コードの構造は解釈しません。
見出しへ結合される通常の LF や行内ディレクティブ内部の LF では段を増やさず、
図固有の隠れた形を含む見出しは従来の本文の段を保ちます。

[fixture: eventmodeling/declarations-and-notes/header-directive-continuation]
[fixture: eventmodeling/declarations-and-notes/header-inline-multiline-directive]
[fixture: eventmodeling/declarations-and-notes/header-continuation-tabs]
[fixture: eventmodeling/declarations-and-notes/data-and-note-headers]
[fixture: eventmodeling/hidden-forms/hidden-data-tag-owners]

この変更は描画を保ちながら mermaid.js の素の Db 値を変える場合がありますが、
パーサー、仕様、記録された Mermaid の読みは変えません。
ほかの本文の文字、引用符、波括弧、空行、行末の空白、見かけの後続文は保ちます。
tag は引き続き整形できます。
ブロックデータは直後の LF を消費し、それ以外の空白は先読みです。
閉じの空白と LS・PS の境界は EOF でも保ちます。
ブロックの閉じの字下げは、11.17.2、12.0.0、12.3.0 が拒否します。
図固有のデータは埋め込まれた設定として評価せず、原文から直接読みます。

[fixture: eventmodeling/data-blocks/body-overindented-first-line]
[fixture: eventmodeling/data-blocks/body-overindented-later-line]
[fixture: eventmodeling/inline-data/greedy-apparent-frames-kept]
[fixture: eventmodeling/data-blocks/block-closer-indent-unsafe]
[fixture: eventmodeling/data-boundaries/same-line-block-successor]
[test: eventmodeling/line-terminators-and-unicode/block-ls-boundary-stays-outside-value]
[fixture: eventmodeling/final-newline/final-block-padding-kept]

普通のトップレベルの文は第 1 列から始め、フレーム、モデルの実体、データ、
note の宣言を、無字下げ必須の閉じ波括弧と同じ段にそろえます。
GWT の節と項目は設定の字下げで入れ子にします。
余白の規則の対象外であるデータの本文は、原文の列を保ちます。

[fixture: eventmodeling/indentation/mixed-top-level-blocks]
[fixture: eventmodeling/indentation/gwt-four-spaces]
[fixture: eventmodeling/indentation/data-declaration-column-one]
[fixture: eventmodeling/indentation/note-column-one]

共通の EM 終端トークンはキーワード、区切り、前置 ASCII 空白も値に含みます。
大域的なディレクティブと選ばれたセミコロンを挟む場合も、
原文全体とその前方区間を保ちます。
空白だけの description を圧縮すると、
対象にするどの版でもアクセシビリティのテキストが変わるので、
通常のアクセシビリティの空白と共有説明ブロックの圧縮は使いません。
空白だけの description も内部を保ちます。
共通文は見出し・先行文・消費 LF との元の接続に依存する場合があり、
普通の本文行へ置くと拒否される場合があります。
必須の識別子の `title` の前に空白を足すと、対象にするどの版でも拒否されるため、
成立している LF や隠れた形の境界を保ちます。

[fixture: eventmodeling/header/accdescr-on-header-line-kept]
[fixture: eventmodeling/common-boundaries/common-retained-exact-leading-directive-gaps]
[fixture: eventmodeling/semicolons/metadata-across-selected-semicolon-gap-exact]
[fixture: eventmodeling/description-blocks/description-whitespace-literal-retained]
[fixture: eventmodeling/frame-components/hidden-before-required-title-identifier-keep-zero-indentation]

Eventmodeling の Db は、
原文が `maxTextSize` （既定は UTF-16 コード単位で 50000）を超えない限り、
コメント行を残します。
通常の大きさでは、データ block、note、説明ブロック、
スラッシュのブロックコメント、隠れた形の内部の `%%` のコメント行は、
そのテキストの一部で、許容されたブロック本文の余白変更を除き、
原文どおりに保ちます。
フロントマターとディレクティブを除いた後の正規化した単位数が 50000
以上のときは、図のテキスト全体とその終わりを保ちます。
それ未満のときは、印字する計画の長さも 50000 未満に収まる場合だけ、
通常の整形を行います。
本文の字下げを足して上限を越えると、対象にするどの版でも描画が変わります。
末尾の改行も同じ上限内に保ちます。

[fixture: eventmodeling/default-size-branches/size-utf16-surrogate]
[fixture: eventmodeling/default-size-branches/size-preserving-to-fallback-unsafe]
[fixture: eventmodeling/default-size-branches/size-below-planned-crossing]
[fixture: eventmodeling/comments/comment-line-inside-data-block-kept]

モデルの実体、note、GWT、未使用・後続の同名データ、重複参照、型語、
参照と併記した行内データも、全出現を残します。
GWT の節・項目は範囲で終わる共有の本文経路を使います。
隠れた YAML と図固有の `DIRECTIVE` は元の所有ノードで 1 回印字し、
消費 LF と閉じの空白は隠れた形を扱う共有規則で保護します。
見出し前の保持形があれば前置部分全体を保ち、本物のフロントマターにしません。
安全な本物のフロントマターだけを保護条件付き YAML 整形処理に通します。

[fixture: eventmodeling/source-order/all-occurrences-retained]
[fixture: eventmodeling/hidden-forms/hidden-gwt-clause-item-owners]
[fixture: eventmodeling/hidden-forms/gwt-required-source-and-given-hidden-gaps]
[fixture: eventmodeling/frontmatter-yaml/retained-prefix-whole]
[fixture: eventmodeling/frontmatter-yaml/safe-real-yaml]

子の本文の開始境界も含め、書かれたセミコロンはすべて残します。
保持する `;` がある区間は、行の規則が無視する `;` が変わりうる場合を除き、
ほかと同じように整形します。
（[セミコロン](./eventmodeling.ja.md#semicolons)）。
値に属する空白は保ちます。
文法上のセミコロンはなく、style・classDef という語だけでは行全体を固定しません。
ディレクティブは同じ印字行では両側の接触を保ち、
単位を行に分けるときは次の単位へ付けます。
共通値の区間では原文保持を優先します。
コメントは印と内容を保ち、図固有の行コメントは LS・PS を含みます。
行の 2 つの単位の間にある `/*…*/` のブロックコメントは、書かれたまま印字します。
単位を行に分けるとき、間の行内コメントとディレクティブは原順で次側へ付けます。

[fixture: eventmodeling/comments/mixed-directive-order]
[fixture: eventmodeling/comments/slash-comment-before-frame-kept]
[fixture: eventmodeling/semicolons/gwt-protected-opening-kept]
[fixture: eventmodeling/semicolons/no-grammar-semicolon-style-word-line-formats]
[fixture: eventmodeling/global-directives/directive-follows-split-next-gwt-item]
[test: eventmodeling/comments/native-line-comment-ls-stays-content]
[test: eventmodeling/comments/comment-after-ls-gap-ends-at-lf]

既存の 5 つの [仕様による読み](./eventmodeling.ja.md#specified-readings)
に従い、差異は足しません。
対象はディレクティブやセミコロンによる単位の途中での分断、
フロントマターを跨ぐ HTML 引用符、中身を検証しない埋め込み設定、
後出の C4 語です。
素の mermaid.js による拒否には mermaid.js の素の Db がありません。
拒否ファイルは構文エラーを報告して書き換えず、
Markdown の拒否本文は Prettier に任せます。
共有の CR・CRLF 変換と、
Markdown の埋め込み先が最後のコード行の空白を削る制限も適用します。

[corpus fixture: eventmodeling/directive-arrow-inside]
[corpus fixture: eventmodeling/lex-semicolon-frame-id-inside]
[corpus fixture: eventmodeling/div-html-frontmatter-value]
[corpus fixture: eventmodeling/div-frontmatter-invalid]
[corpus fixture: eventmodeling/c4-container-data]
[test: eventmodeling Markdown: rejected]
[test: eventmodeling Markdown: final-hidden-padding]
