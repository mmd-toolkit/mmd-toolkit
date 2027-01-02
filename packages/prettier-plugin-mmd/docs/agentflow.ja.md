# Agentflowの整形規則

English version: [agentflow.md](./agentflow.md)

書かれた構文木から`agentflow-beta`を整形する規則です。
仕様の読み、出現順序、埋め込み原文を保ちます。
次の入れ替えで、図が変わります:

- 最上位の 2 つのノード文
- 最上位の 2 つのリンク文
- 最上位の 2 つの `flow` ブロック
- 最上位の 2 つの `global` ブロック
- 最上位の 2 つの `connector` 宣言
- 最上位の 2 つの `class` 代入
- 最上位のリンク番号を指定した 2 つの `linkStyle` 文
- 最上位の 2 つの `linkStyle default` 文

同じノードの同じ性質を指定する、最上位の 2 つの `style` 文、
または同じ class の同じ性質を指定する、
最上位の 2 つの `classDef` 文を入れ替えると、図が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
アクセシビリティのテキストが変わります。
共有するflowchartの規則と理由を参照し、違いはagentflowの文で説明します。
入力は末尾改行の有無と空白が見えるよう、エスケープしたJSON文字列で示します。
出力のコードブロックは固定fixtureの内容です。
Unicodeと制御文字のケースはテストのエスケープした文字列に置きます。

[fixture: single-space-gaps/same-property-style-statements]
[fixture: single-space-gaps/same-property-classdef-statements]

整形は構文修復ではありません。
解析失敗はSyntaxErrorとし、Markdownではホストへ処理を返します。
受理する差異は、
[mermaid.js と違って読む入力](./compatibility.ja.md#mermaidjs-と違って読む入力)
に従って仕様の読みで整形します。
拒否と差異を含む全corpus入力をcorpusテストで確認します。
たとえば`"Agentflow-beta TB\nA\n"`は見出しを修復せず拒否します。

[corpus fixture: agentflow/header-upper]

仕様の乖離のうちagentflowに当たるのは6つです。
directive-as-token-boundary、ignored-semicolon-as-token-boundary、
embedded-data-opaque、html-tag-in-frontmatter、bare-percent-line-before-header、
tokenless-empty-forms です。
直前の文字や後続の改行を取るコメント、空行の対応付け、C4の検出は適用せず、
agentflowの文字にあるC4の語はagentflowの文字のままです。
予約語`click`も適用しません。
整形は印字中にmermaid.jsへ問い合わせず、
mermaid.jsの読みが違うからと結果を戻しません。
整形は構文修復ではなく、例外の読みは仕様がすでに定義しているためです。

## Rules

### Header

見出しを第1列に置きます。
見出しを見つけやすくするためです。
flowchart の見出しと異なり、見出しの方向 `TD` は `TB` と印字します。
mermaid.js の文書の例では、`TB` は 10 回、`TD` は 0 回使われているためです。
（[ヘッダーと `direction`
の文の向き](./compatibility.ja.md#ヘッダーと-direction-の文の向き) を参照）。
この図種は、
mermaid.js が `TD` を `TB` と同じように扱うようになった版より後に加わったため、
対象にする版のうち、これを読むすべての版が、
2 つを同じに描きます（詳しくは
[対象にする mermaid.js の版](./compatibility.ja.md#対象にする-mermaidjs-の版) と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
agentflowが受理する見出しは小文字の`agentflow-beta`だけです。
方向の省略は `TB` を付けて印字します。
文書の例は `TB` を 10 回書き、省いた例はありません。
記号の方向は、それが表す語で印字します（`<` は `RL`、`>` は `LR`、`^` は `BT`、
`v` は `TB`）。
文書の例は語だけを書くためです。
次の行の LR は頂点のままです。
見出しに続くディレクティブの後にある方向も、ほかの方向と同じに印字します。
`TD` は `TB` になり、
`agentflow-beta%%{init: {}}%% TD` は `agentflow-beta %%{init: {}}%% TB`
になります。
通常の後続文は本文へ移し、ディレクティブの付着はディレクティブの節に従います。
見出しの行を終えるディレクティブは、
前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。

[fixture: header/header-column] [fixture: header/header-direction-spelling]
[fixture: header/header-inline-separated]
[fixture: header/header-next-line-direction] [fixture: header/header-symbol]
[fixture: header/header-symbol-v]
[fixture: header/header-direction-spelling-after-directive]
[fixture: header/header-directive-touching-absent-direction]

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
見出しのキーワードと記号の方向の間の空白とタブを、空白 1 つにします。
Prettier が `return  x` を `return x;` と印字するためです。
`agentflow-beta<` は `agentflow-beta RL` と印字します。

[fixture: header/header-symbol-touching-spaced]
[test: agentflow: U+2028 between the header keyword and its direction]

入力（エスケープ表記）: `"agentflow-beta"`。

[fixture: header/header-only]

出力
([header/header-only-output.mmd](../tests/fixtures/agentflow/header/header-only-output.mmd)):

```mmd
agentflow-beta TB
```

### Indentation

字下げは木から決め、元の桁位置では所属を決めません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、見出しの本文を、
見出しより 1 段深くします。
Prettier がブロックの中の行をそう印字するためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
flow/global の本文を開始語より 1 段深くし、`end` を開始語にそろえます。
Prettier がブロックの中の行をそう印字するためです。
connector には本文がありません。
`useTabs`では1段をタブ1つにします。
agentflowは共有の意味を持つ字下げ幅を使い、
`tabWidth: 0`でも本文の1段を最低1つの空白にします。
字下げのある `accTitle: direction LR` は方向文で、1 桁目へ移すと、
どちらの配置でも、アクセシビリティのテキストが変わります。
詳しくは [Accessibility](./agentflow.ja.md#accessibility) を参照してください。
style で始まる方向行は字下げを保ちます。
`style A fill:red direction LR` を 1 桁目へ移すと、
どちらの配置でも拒否されます（[Direction](./agentflow.ja.md#direction)を参照）。
桁位置で読みが変わる非方向行は方向の節に従って元の字下げを保ちます。

[fixture: indentation/indent-direction-unsafe]
[fixture: indentation/indent-nested] [fixture: indentation/indent-tabs]
[fixture: indentation/indent-zero]

入力（エスケープ表記）: `"agentflow-beta TB\nflow F\nA\nend"`。

[fixture: indentation/indent-four]

出力
([indentation/indent-four-output.mmd](../tests/fixtures/agentflow/indentation/indent-four-output.mmd)):

```mmd
agentflow-beta TB
    flow F
        A
    end
```

### Containers

flowchartの [字下げ](./flowchart.ja.md#字下げ) と
[1 行に 1 文](./flowchart.ja.md#1-行に-1-文) を再利用します。
開始行、本文、終了行は、ほかの図種と同じです。
名前のあるflowと無名flow、global、空の本文と混在する入れ子、文順を保ちます。
1 つの `flow` 内の次の入れ替えで、図が変わります:

- 2 つのノード文
- 2 つのリンク文
- 入れ子の 2 つの `flow` ブロック
- 2 つの `global` ブロック
- 2 つの `connector` 宣言
- 2 つの `class` 代入
- リンク番号を指定した 2 つの `linkStyle` 文
- 2 つの `linkStyle default` 文
- 2 つの `direction` 文

1 つの `flow` 内の、同じノードの同じ性質を指定する 2 つの `style` 文、
または同じ class の同じ性質を指定する 2 つの `classDef` 文を入れ替えると、
図が変わります。
1 つの `flow` 内の 2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
アクセシビリティのテキストが変わります。
globalはコンテナーを出力しなくても所属を変えるのでブロックのままです。
名前やデータを補いません。
agentflowのend/globalが取る空白はASCIIの空白とタブだけです。
LFを名前へ取り込まず、endの後のセミコロンは親の本文の独立した空文です。

[fixture: containers/containers-empty] [fixture: containers/containers-one-line]
[fixture: containers/end-name-not-greedy]
[fixture: containers/global-flatten-unsafe]
[fixture: containers/same-property-style-statements-in-flow]
[fixture: containers/same-property-classdef-statements-in-flow]

flow のタイトルの中の空白とタブの連なりは、空白 1 つにして印字します。
ただし、mermaid.js がタイトルを折り返すものでは、
語の間の連なりを書かれたまま残します。
Markdown 文字列、データブロックがある flow（`F@{ view: "collapsed" }`。
文字列で名前を書く flow の id は、引用符の間の文字から両端の空白を除いたもので、
Markdown 文字列ではバッククォートの間の文字です。
`flow "F"` と `flow " F "` の id は `F`）、
レーンを描く図のすべてのタイトルがそれです。
レーンを描く図は、設定が小文字の `layout: swimlane` を、
設定の最上位か `agentflow` の下に与える図と、
1 つだけのディレクティブのキー `config` に与える図で、
mermaid.js は `config` の設定を `agentflow` の下へ移します。
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図も、すべてのタイトルの語の間の連なりを書かれたまま残します。
`white-space` か `white-space-collapse` を名指す `classDef` か、
`white-space` を小文字で名指す `style` が、
クラスか id で届く flow のタイトルも同じです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
どのタイトルでも、端の連なりは、対象にするどの版も空白 1 つと同じに描くので、
空白 1 つにして印字します。
Markdown 文字列の端は、バッククォートの内側です。
2 語で名前を書く flow（`flow "F" G[…]`）の id は `F G` で、
`F` や `G` に書いたデータブロックはどの flow にも届かないので、
タイトルは空白 1 つで印字します。

[fixture: containers/flow-title-runs-collapsed]
[fixture: containers/flow-title-runs-outside-attribute-values-collapsed]
[fixture: containers/flow-title-runs-generated-id-block-collapsed]
[fixture: containers/flow-title-collapsed-runs-kept]
[fixture: containers/flow-quoted-name-title-collapsed-runs-kept]
[fixture: containers/flow-spaced-quoted-name-title-collapsed-runs-kept]
[fixture: containers/flow-markdown-name-title-collapsed-runs-kept]
[fixture: containers/flow-two-part-name-title-runs-collapsed]
[fixture: containers/escaped-swimlane-title-runs-kept]
[fixture: containers/agentflow-key-layout-swimlane-title-runs-kept]
[fixture: containers/flowchart-key-layout-swimlane-title-runs-collapsed]
[fixture: containers/config-key-layout-swimlane-title-runs-kept]
[fixture: containers/config-key-layout-swimlane-earlier-directive-title-runs-collapsed]
[fixture: containers/config-key-layout-swimlane-later-directive-title-runs-collapsed]
[fixture: containers/config-key-agentflow-layout-swimlane-title-runs-collapsed]
[fixture: containers/data-block-flow-title-end-runs-collapsed]
[fixture: containers/markdown-flow-title-end-runs-collapsed]
[fixture: containers/swimlane-flow-title-end-runs-collapsed]
[fixture: containers/white-space-theme-css-flow-title-end-runs-collapsed]
[fixture: containers/white-space-classdef-flow-title-runs-kept]
[fixture: containers/white-space-class-list-flow-title-runs-kept]
[fixture: containers/white-space-class-before-classdef-flow-title-runs-kept]
[fixture: containers/white-space-classdef-list-flow-title-runs-kept]
[fixture: containers/white-space-redefined-classdef-flow-title-runs-kept]
[fixture: containers/white-space-second-style-classdef-flow-title-runs-kept]
[fixture: containers/white-space-uppercase-classdef-flow-title-runs-kept]
[fixture: containers/white-space-collapse-classdef-flow-title-runs-kept]
[fixture: containers/white-space-space-before-colon-classdef-flow-title-runs-kept]
[fixture: containers/white-space-split-by-directive-classdef-flow-title-runs-kept]
[fixture: containers/white-space-split-by-ignored-semicolon-classdef-flow-title-runs-kept]
[fixture: containers/white-space-style-flow-title-runs-kept]
[fixture: containers/white-space-second-style-flow-title-runs-kept]
[fixture: containers/white-space-split-by-directive-style-flow-title-runs-kept]
[fixture: containers/white-space-class-other-flow-title-runs-collapsed]
[fixture: containers/white-space-class-with-comma-flow-title-runs-collapsed]
[fixture: containers/white-space-default-classdef-flow-title-runs-collapsed]
[fixture: containers/white-space-vertex-class-flow-title-runs-collapsed]
[fixture: containers/white-space-semicolon-second-classdef-flow-title-runs-collapsed]
[fixture: containers/white-space-value-classdef-flow-title-runs-collapsed]
[fixture: containers/white-space-longer-property-classdef-flow-title-runs-collapsed]
[fixture: containers/white-space-style-other-flow-title-runs-collapsed]
[fixture: containers/white-space-uppercase-style-flow-title-runs-collapsed]
[fixture: containers/white-space-collapse-style-flow-title-runs-collapsed]
[fixture: containers/white-space-normal-classdef-flow-title-runs-kept]
[fixture: containers/white-space-normal-style-flow-title-runs-kept]

入力（エスケープ表記）: `"agentflow-beta TB\nglobal\t \nA\nend B"`。

[fixture: containers/global-tabs]

出力
([containers/global-tabs-output.mmd](../tests/fixtures/agentflow/containers/global-tabs-output.mmd)):

```mmd
agentflow-beta TB
  global
    A
  end
  B
```

### Names and headings

通常の1断片の名前に明示的なタイトルがある場合は、
タイトルの `[` を名前に接します。
`flow F [T]` は `flow F[T]` に、
`connector F [T]` は `connector F[T]` になります。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
タイトルの `[` は、添字の `[` と同じく名前に付くからです。
Prettier は `x [ 0 ];` を `x[0];` と印字します。
どちらの形でも Db は同じです。
タイトルの括弧の内側の空白は落とし、`[ T ]` は `["T"]` に、
`["x" ]` は `["x"]` にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
丸括弧と角括弧の空白とタブに与える形です（Prettier は `f( a )` を `f(a);`
と印字します）。
引用符つきで印字するタイトルは引用符の横に空白を置かず、
`[ /x/ ]` は `["/x/"]` と印字します（[Quotes](#quotes)）。
引用符のないタイトルで、
空白がないと別に読まれるもの（コメント行の後の `[ /x/]` など）には、
両端の内側に空白を 1 つずつ残します。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。

[fixture: names-and-headings/heading-title-after-comment-padding-kept]

タイトルの端にディレクティブがあれば、隙間に空白を置かないので、
括弧とタイトルに接します。
`flow F[ %%{x}%% T ]` は `flow F[%%{x}%%T]` に、
`flow G[ T %%{x}%% ]` は `flow G[T%%{x}%%]` になります。
`]` の前にある U+2028 と U+2029 は空白とタブと同じに落とします。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。
継続行の先頭にあるものは字下げとして読まれます。

[fixture: names-and-headings/heading-title-directive-at-edge]
[test: agentflow: U+2028 inside the brackets of a flow title]
[test: agentflow: U+2029 inside the brackets of a flow title]
[fixture: names-and-headings/heading-title-padding-dropped]
[fixture: names-and-headings/name-heading-touches-title]
[fixture: names-and-headings/name-heading-touches-title-kinds]

複数の部分からなる名前（消された `click` や空の文字列を含む名前）は、
最初の部分から最後の部分まで、書かれたまま残します。
`click` の後の空白は click の読み取りの一部なので、
`flow F click [T]` を `flow F click[T]` に変えると、対象にするどの版でも、
既定の配置 `elk` では図が変わります。
`flow F click G [T]` のように、
click の id を終わらせるタイトルの前の空白を除いても、
同じように変わります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
名前がそれ以外の形で終わる場合は、部分が 1 つの名前と同じく、
タイトルの `[` とデータブロックの `@{` を名前に接して印字します。
mermaid.js がそこの空白を trim するからです。
`flow F "" G [T]` は `flow F "" G["T"]` に、
`flow F "" [T]` は `flow F ""["T"]` に、
`connector I "" J @{ a: 1 }` は `connector I "" J@{ a: 1 }` になります。
ディレクティブやコメントを持つ名前は、[ディレクティブ](#directives)のとおり、
その空白を残します。
ほかの名前では、その空白のうち、mermaid.js が名前を読むのに要るものを残します。
click の id を終わらせる文字と、
名前にほかのテキストがないときの 1 文字です（名前にはテキストが要ります）。
そのため `connector click F  [T]` は `connector click F ["T"]` に、
`connector ""  [T]` は `connector "" ["T"]` になります。
複数の部分からなる名前が見出しの末尾にあり、
その本文の後にディレクティブか `;` が続き、同じ行にコメントが続かないときは、
印字する行を mermaid.js が読むとおりに空白を数えます。
mermaid.js はディレクティブと行の規則が無視する `;` を読み飛ばします。
ディレクティブ、無視される `;`、文を区切る `;` の前に印字する空白は、
名前にまだ要る文字の数以上あり、その最初の文字が半角空白かタブなら、
後の文字が何であっても、要る文字の代わりになります。
たとえば `connector click "" %%{x}%%`、改行しない空白、
`%%{y}%%;` の順のテキストでは、改行しない空白は半角空白になります。
行末で取り除く空白とタブは数えません。
足りない分だけ、書かれた順に文字を名前に残します。
そのため `connector ""  %%{init: {}}%% ;` は `connector "" %%{init: {}}%%`
になります。
2 文字が要る `connector click "" %%{init: {}}%% ;` は、
`connector click "" %%{init: {}}%%` に空白を 1 つ続けた形になります。
この空白がないと、mermaid.js はテキストを拒否します。
入力の末尾で `connector click F ;` の `;` を落とすときは、
入力の終わりが id を終わらせるので、`connector click F` と印字します。
`;` が区切りとして残るときは、`A --> click;connector click F ;` のように、
手前の空白も残ります。
行の規則が無視する末尾の `;` が行に残るときは `connector click F;` になります。
後ろに文が続くときは、id を終わらせる空白を 1 つ残します。
最初のディレクティブより前の改行しない空白は、名前の文字として残します。
名前のテキストの間にある空の文字列は、書かれたまま残します。
文字列を消すか、flow の見出しでその前後の空白の並びを変えると、
12.0.0 と 12.3.0 は違う図を描くためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: names-and-headings/name-heading-multi-part-suffix-touches]
[fixture: names-and-headings/name-heading-multi-part-click-id-and-directive-apart]
[fixture: names-and-headings/name-heading-title-multi-part-name-kept]
[fixture: names-and-headings/name-heading-click-id-spaces]
[fixture: names-and-headings/name-heading-multi-part-required-space]
[fixture: names-and-headings/name-heading-multi-part-required-space-after-directive]
[fixture: names-and-headings/name-heading-needed-space-semicolon]
[fixture: names-and-headings/name-heading-needed-space-directive]
[fixture: names-and-headings/name-heading-needed-space-two-directives]
[fixture: names-and-headings/name-heading-needed-space-multiline-directive]
[fixture: names-and-headings/name-heading-needed-space-comment]
[fixture: names-and-headings/name-heading-needed-space-end-of-text-click-id]
[fixture: names-and-headings/name-heading-needed-space-end-of-text-click-id-directive]
[fixture: names-and-headings/name-heading-needed-space-end-of-text-empty-string]
[fixture: names-and-headings/name-heading-needed-space-end-of-text-click-empty-string]
[fixture: names-and-headings/name-heading-needed-space-title-two-empty-strings]
[test: agentflow: no-break space after the exit of a click id before a directive and a semicolon]
[test: agentflow: no-break space after an empty string before a directive and a semicolon]
[test: agentflow: no-break space that ends a click id before a directive]
[test: agentflow: no-break space between a directive and the semicolon after a click id]
[fixture: names-and-headings/name-heading-click-id-directive-before-semicolon]
[fixture: names-and-headings/name-heading-click-id-unclosed-directive-kept]
[fixture: names-and-headings/name-heading-multi-part-directive-end]
[fixture: names-and-headings/name-heading-semicolon-in-name-needed-space-in-flow]
[fixture: names-and-headings/name-heading-click-id-joined-end-of-text]
[fixture: names-and-headings/name-heading-click-id-split]
[fixture: names-and-headings/name-heading-click-id-dropped-separator]
[fixture: names-and-headings/name-heading-click-id-kept-separator]
[test: agentflow: no-break space that a printed space stands for after a click id]

ディレクティブの前と、印字する行の終わりでは、
複数の部分からなる名前のテキストの後のスペースとタブを除きます。
名前がディレクティブを持たず、テキストがあり、click の id で終わらないときです。
間に、印字で落とす `;` があっても同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)の形で、
mermaid.js もそこの空白を削ります。
`connector I click F x ;%%{x}%%` は `connector I click F x %%{x}%%` と、
`connector I click F x ;` は `connector I click F x` と印字し、
どちらも `;` がないときと同じです。
印字する行の終わりでは、`end` か `global` で終わる名前は、
下に述べるとおり空白を残します。
click の id で終わる名前と、ほかにテキストのない名前は、
mermaid.js が読むのに要る分だけを残します。
次の行が `B` のとき、
`connector click F  ` の 2 つのスペースのうち 1 つを残します。
空白だけの名前は、空白をすべて残します。

[fixture: names-and-headings/name-heading-multi-part-semicolon-before-directive]
[fixture: names-and-headings/name-heading-multi-part-line-end-spaces]
[test: agentflow: a dropped semicolon and a directive after a name of several
parts at the end of the text]
[test: agentflow: U+2028 between a dropped semicolon and a directive after a
name of several parts]
[test: agentflow: U+2029 between a dropped semicolon and a directive after a
name of several parts]
[test: agentflow: spaces after a name of several parts at the end of the text]
[test: agentflow: a no-break space and spaces after a name of several parts at
the end of a line]
[test: agentflow: U+2028 after spaces after a name of several parts]
[test: agentflow: U+2029 after spaces after a name of several parts]
[test: agentflow: spaces after a click id at the end of the text]

click の id にディレクティブが接し、
残る区切りの手前の U+2028 や改行しない空白が id を終わらせるときは、
その文字を書かれたまま残します。
`connector style:#x click F%%{x}%%` に U+2028 と `;B` が続くとき、
U+2028 を半角空白に変えると、行の規則が `;` を無視します。
すると mermaid.js は `B` を connector の名前の一部として読みます。

[test: agentflow: U+2028 before a kept separator with style:#x in the name]
[test: agentflow: U+2028 before a kept separator after a click id and a directive]
[test: agentflow: U+2028 ending a click id before a separator and a directive]
[test: agentflow: U+2028 ending a click id before a separator and a comment]
[test: agentflow: no-break space before a kept separator after a click id and a directive]

`flow` や `connector` の名前が、文字列も click もなく、
空白だけで書かれているときは、後ろに改行、テキストの末尾、文の区切り、
ディレクティブのどれが来ても、名前を書かれたまま残します。
U+2028 や U+2029 も、その後の空白も残ります。
キーワードと名前の間にディレクティブがあるときも同じです。
`connector    ;B` の空白は、`B` が次の行に移るときも、
`;B` が同じ行に残るときも、4 つとも残ります。
`connector    %%{x}%%` の空白も 4 つとも残ります。
コメントの前は別です。
整形器が落とす `;` の前の空白とタブは、`;` と一緒になくなり、
コメントの前には[規則 1](./printed-form.ja.md#1-記号の横の空白)の空白が 1
つ入ります。
`connector`、空白、ノーブレークスペース、空白 2 つ、`;%% c` は、
`;` がないときと同じに印字します。
`;` とコメントの間に、ノーブレークスペースなど行を終えない空白文字があっても、
`;` は同じように落ち、その空白も一緒になくなります。
`connector`、空白、ノーブレークスペース、空白 2 つ、`;`、ノーブレークスペース、
`%% c` は、`connector`、空白、ノーブレークスペース、空白、`%% c` と印字します。
名前の U+2028 の後のように `;` が残るときは、その前の空白も残ります。

[test: agentflow: a blank connector name before a dropped semicolon and a comment]
[test: agentflow: a blank connector name before a dropped semicolon, a no-break space, and a comment]
[test: agentflow: a blank connector name with U+2028 before a semicolon and a comment]
[test: agentflow: whitespace-only connector name before a dropped separator]
[test: agentflow: whitespace-only flow name before a dropped separator]
[test: agentflow: whitespace-only connector name before a line break]
[test: agentflow: whitespace-only connector name at the end of the text]
[test: agentflow: U+2028 in a whitespace-only connector name]
[test: agentflow: U+2029 and a space in a whitespace-only flow name]
[test: agentflow: whitespace-only connector name before a kept separator]
[test: agentflow: whitespace-only connector name before a directive]
[test: agentflow: directive before a whitespace-only connector name with U+2028]
[test: agentflow: directive before a whitespace-only connector name with spaces]
[test: agentflow: directive before a whitespace-only flow name with U+2028]
[test: agentflow: whitespace-only flow name with U+2028 before a kept separator]
[test: agentflow: whitespace-only connector name with U+2028 before a kept separator]
[test: agentflow: kept whitespace-only connector name ending a kept line]
[test: agentflow: kept whitespace-only flow name ending a kept line]
[test: agentflow: spaces after U+2028 in a blank connector name before a line break]
[test: agentflow: spaces after U+2029 in a blank flow name before a line break]
[test: agentflow: spaces of a blank connector name at the end of the text]
[test: agentflow: spaces of a blank connector name before a dropped separator]
[test: agentflow: U+2028 and spaces of a blank name before a dropped separator]
[test: agentflow: tab of a blank connector name before a dropped separator]
[fixture: names-and-headings/name-heading-whitespace-joined]

文を同じ行に残すとき、`connector ""` と `;B` の間のタブは空白 1 つになります。
行の規則が末尾の `;` を無視するときは、前後どちらの空白も本文に使えます。
`connector "" ;` では、空白は `;` の前に残ります。
行の中を整形するときは、`connector "";` に続く空白 2 つのうち、
1 つが `;` の後ろに残ります。
`connector click "" ;` に空白が 1 つ続くときは、両方の空白が残ります。
最初の空白が click の id を終わらせ、次の空白が名前の本文になります。

[fixture: names-and-headings/name-heading-blank-joined-separator-tab]
[fixture: names-and-headings/name-heading-blank-joined-ignored-semicolon]
[fixture: names-and-headings/name-heading-blank-joined-space-after-semicolon]
[fixture: names-and-headings/name-heading-click-blank-joined]

行を整形し、click の id とコメントの間の無視される `;` を残すときは、
前のタブや空白 2 つを空白 1 つにして、`connector click F ; %% c` と印字します。
その空白が id を終わらせます。
`;` の後ろの空白はコメントが取ります。
id が `#x` のときのように、`;` の前の空白を詰めると実体参照になる所は、
その空白を書かれたまま残します。

`;` がそのような id に接して、行の終わりまで空白だけのこともあります。
このときは、印字する次の行が id と一緒に読まれる場合に、
id を終わらせる空白を `;` の後に 1 つ残します。
次の行に文か `end` があるときです。
`flow` や `global` が印字する `;` も、そこでは文です。
`flow` の本体の始めや `end` の直前の、印字しない空行があっても同じです。
次の行がコメントのときも残します。
2 回目の整形でコメントが同じに印字されるようにするためです。
空行、ディレクティブだけの行、空の説明ブロックの行をそこに印字するときと、
テキストがそこで終わるときは、残しません。
`A[style:#x]-->click;connector click #x;` と空白 2 つは、
次の行に `B` があれば空白を 1 つ残し、`B` の前に空行があれば残しません。
`click #x ;` のように `;` の前の空白が id を終わらせるときは、
`;` の後の空白は残しません。

[test: agentflow: a space after an ignored semicolon that ends a click id]
[test: agentflow: a space after an ignored semicolon that ends a click id in a flow heading]
[test: agentflow: a space after a click id before a dropped line of a semicolon]
[test: agentflow: a space after a click id before an empty line and end]
[test: agentflow: a space after a click id before an empty line at the start of a flow body]
[test: agentflow: a space after a click id before a comment line]
[test: agentflow: no space after a click id before an empty line]
[test: agentflow: no space after a click id before a directive line]
[test: agentflow: no space after a click id before an empty description block line]
[test: agentflow: no space after a click id at the end of the text]
[test: agentflow: no space added after a click id that whitespace ends before the semicolon]
[test: agentflow: a space after a click id before a directive and a semicolon that a flow prints]
[test: agentflow: a space after a click id before a semicolon and a directive that a global prints]

書かれたまま印字する行では、最後の `;` の後の空白は、
スタイルの後と同じようになくします（詳しくは
[スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白) を参照）。
ただし、名前に要る分は残します。
click の id は、上の文が空白を 1 つ残す所で 1 つ残します。
コメントの行の前だけは残しません。
本文が `""` だけの名前は空白を 1 つ残し、
`connector I "" x%%{d}%%;` は残しません。
`connector click "";` は、id を終える分と本文の分の 2 つを残します。
ただし、ディレクティブだけの行か空の説明ブロックの行の前では残しません。
そこでは改行が id を終わらせ、その行の字下げが本文になります。
`flow click "";` でも同じです。
`connector` の空白だけの名前は、`;` の前の空白で足りるときは残さず、
`;` の前の空白が 1 つの `connector ;` では 1 つ残します。
`flow` の空白だけの名前の後では、`;` の後の空白を書かれたまま残します。

[test: agentflow: no space after a click and an empty string in a flow name before a directive line]
[test: agentflow: no space after a click and an empty string in a flow name before an empty description block line]
[test: agentflow: a space after a click id on a line printed as written]
[test: agentflow: two spaces after a click and an empty string on a line printed as written]
[test: agentflow: no space after a click id before an empty line on a line printed as written]
[test: agentflow: no space after a click id before a comment line on a line printed as written]
[test: agentflow: spaces after a directive that holds U+2028 before a connector]
[test: agentflow: a blank connector name before two semicolons]
[test: agentflow: no space after a name that needs none on a line printed as written]
[test: agentflow: no space after a click and an empty string before a directive line on a line printed as written]
[test: agentflow: no space after a click and an empty string before an empty description block line on a line printed as written]
[test: agentflow: a space after a click and an empty string that whitespace ends before a directive line on a line printed as written]
[test: agentflow: no space after a blank connector name of spaces on a line printed as written]
[test: agentflow: a space after a blank connector name of one space on a line printed as written]
[test: agentflow: spaces after a blank flow name on a line printed as written]

[fixture: names-and-headings/name-heading-click-id-joined-ignored-semicolon-comment]
[test: agentflow: tab after a click id before an ignored semicolon and a comment]
[test: agentflow: click id that would form an entity before an ignored semicolon and a comment]

`connector ""%%{x}%%` の後では、その `;` の前のタブは空白 1 つになります。
`connector click ""%%{x}%%` の後では、名前に 2 文字が要ります。
`;` の前にタブ、後ろに空白が 1 つあれば、両方残ります。
`;` の前に空白が 2 つあり、後ろになければ、2 つとも前に残ります。
最初の文字が click の id を終わらせ、次の文字が名前の本文になります。
`;` の後のディレクティブの空白は、[ディレクティブ](#directives)に従います。
`;` の前だけに空白があれば `connector "" ;%%{x}%%` になります。
後ろだけにあれば `connector ""; %%{x}%%` になります。

[fixture: names-and-headings/name-heading-blank-joined-directive-tab]
[fixture: names-and-headings/name-heading-click-blank-joined-directive-spaces]
[test: agentflow: tab that ends a click id after a directive in an empty name]
[fixture: names-and-headings/name-heading-blank-joined-ignored-semicolon-directive]
[fixture: names-and-headings/name-heading-blank-joined-space-before-directive]

行の文をそれぞれの行に移すと、
名前の中の `;` を行の規則が無視しなくなることがあります。
mermaid.js がその `;` を文の終わりと読まないように、`;` を落とします。
`A[style:#x];` の後の `connector ""%%{x}%%;` と空白 2 つは、
`connector ""%%{x}%%` と空白 1 つになります。
ディレクティブの前に空白があれば、`connector "" %%{x}%%` となり、
行末に空白は残りません。
`connector click "" %%{x}%%` では、その空白が click の id を終わらせるので、
ディレクティブの後ろにもう 1 つ残します。
名前が空白だけなら、`;` の両側の空白が残ります。
`connector ;` と空白 2 つは `connector` と空白 3 つになり、
1 つがキーワードの後、2 つが名前です。

[fixture: names-and-headings/name-heading-blank-split-ignored-semicolon]
[fixture: names-and-headings/name-heading-blank-split-ignored-semicolon-directive]
[fixture: names-and-headings/name-heading-blank-split-ignored-semicolon-in-flow]
[test: agentflow: a directive and a semicolon that the split line reads after a connector name]
[test: agentflow: a directive and a semicolon that the split line reads after a flow name]
[fixture: names-and-headings/name-heading-blank-split-space-before-directive]
[fixture: names-and-headings/name-heading-click-blank-split-directive]
[fixture: names-and-headings/name-heading-whitespace-split]

こうして落とす `;` からは、名前のほかのことも決めません。
名前はその `;` がないときと同じ所で終わり、引用符付きの名前は、
ないときに引用符が外れるなら外します。
`A[style:#x]; connector "s";` と空白 2 つは、
`connector s` を自分の行に印字します。
`connector I "" J %%{y}%%;` と空白 2 つは、
`connector I "" J %%{y}%%` になります。
同じ行に残す行で、スタイルの空白を整えた後の行が `;` を読むときも同じです。
`style A x:#z,y:z; A-->click;` の後の `connector ;` と空白 2 つは、
`connector` と空白 3 つになります。
整えたスタイルの後の `connector I "" x%%{d}%%;` と空白 2 つは、
`;` と一緒に空白もなくなります。

[test: agentflow: a semicolon that the split line reads after a quoted name]
[test: agentflow: a blank connector name before a semicolon that a spaced style makes read]
[test: agentflow: a blank connector name of spaces before a semicolon that a spaced style makes read]
[test: agentflow: a connector name of several parts before a semicolon that a spaced style makes read]
[test: agentflow: a connector keyword before a dropped semicolon]
[test: agentflow: spaces after a directive that holds U+2028 before a connector]

`""` と空白 1 つのように、空白のほかに本文がない名前があります。
その後ろの `;` は、落とすと残る空白が足りなくなる所では残します。
本文がない名前を mermaid.js が拒否するためです。
名前には本文として空白文字が 1 つ要り、
`click ""` のようにクリックの ID で終わる名前には、その前にもう 1 つ要ります。
`;` を落とすと空白が消えうる所は 2 つです。
1 つは、同じ行にコメントが続く所で、コメントは直前のスペースとタブを取ります。
もう 1 つは、`;` より前に改行がある所で、印字する行の末尾の空白と、
次の行の先頭の空白は落ちます。
この 2 つの所では、`;` がなくても残る文字が、
名前に要る数だけなければ `;` を残します。
残る文字は、改行しないスペースのような、
スペースでもタブでもない文字のうち最後のものまでと、コメントが続かないときは、
後ろにディレクティブがある文字です。
ディレクティブそのものは数えません。
そのため `connector "" ;%% c` は `connector "" ; %% c` になり、
`flow click ""` の行の後ろの `  ;` の行は書かれたままになります。
`connector ""`、改行しないスペース、`;%% c` と続く形では、`;` を落とします。
コメントは、空白、ディレクティブ、ほかの `;` を飛び越して数えます。
ただし、独立した文として印字する `;` は飛び越しません。
id が `;` の flow か connector がある図で、
`flow` の中の `connector "" ;;%% c` の 2 つ目の `;` がその例です。
そこでは 1 つ目の `;` を落とし、その前の空白を残します。

[fixture: names-and-headings/name-heading-blank-kept-semicolon-comment]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-comment-in-flow]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-directive-comment]
[fixture: names-and-headings/name-heading-blank-kept-two-semicolons-comment]
[fixture: names-and-headings/name-heading-blank-semicolon-empty-statement-comment]
[fixture: names-and-headings/name-heading-blank-semicolon-comment-line]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-next-line]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-next-line-connector]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-next-line-comment]
[fixture: names-and-headings/name-heading-blank-semicolon-directive-next-line-connector]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-directive-next-line-comment]
[fixture: names-and-headings/name-heading-blank-kept-semicolon-after-directive-next-line]
[test: agentflow: no-break space after an empty string before a semicolon and a
comment]
[test: agentflow: no-break space after an empty string before a line break and a
semicolon]
[test: agentflow: no-break space at the start of the line of a semicolon after an
empty string after click]
[test: agentflow: no-break space after an empty string before two semicolons and a comment]
[test: agentflow: no-break space and a space after an empty string after click before a semicolon and a comment]

複数の部分からなる名前、ディレクティブを持つ名前、
名前に要る文字についての上と下の決まりは、
名前の本文とそれを終わらせるものが 1 行に収まる所に当てます。
名前が前の行から始まる場合も同じです。
`connector H click [T]` の行に続く `connector I "" J  [T]` の行は、
`connector I "" J["T"]` になります。
`"a;b"` や `#35;` のような名前の中の `;` は、行を終わらせません。
そのため `connector click F#35;   [T]` は `connector click F#35; [T]`
になります。
次の 2 つの形には、この決まりを当てません。

- 名前の本文の後で、名前が改行をまたぐ形。
  `click` は自分を終わらせる空白まで読み進め、その空白が改行の前にないためで、
  `flow F click [T]` の行に本体が続く場合や、
  `connector click F%%{init: {}}%%` の行に `; flow Z`
  の行が続く場合がこれに当たります。
  その改行と、名前の中でその前にあるものは、書かれたまま残します。
  改行を取り除くと、mermaid.js はテキストを拒否するか、別の名前を読みます。
  次の行の `;` は、ほかのテキストの後と同じに落とし、
  その行は空のまま残ることがあります。
  テキストの終わりで、名前の後ろに何も印字しないときは、その改行も、
  前のスペースとタブ、後ろの空白と一緒に落とします。
  テキストの終わりも click の id を終わらせるためです。
  ただし、名前が本文として要るときは残します。
  `connector click F` の行に最後の `  ;` の行が続く入力は、
  `connector click F` と印字します。
  `connector "a;b" click F%%{init: {}}%%` のように名前も `;` を含むときは、
  その行は書かれたまま印字する行なので、次の行の `;` も残します。
  詳しくは [`;` を含む行](./compatibility.ja.md#-を含む行) を参照してください。
- 名前の本文の後の、最初の改行か、名前の一部でない `;` までに、
  閉じていないディレクティブがある形。
  このディレクティブは後ろのテキストを、テキストの終わりまでか、
  後の行の単語まで取り込むので、この決まりでは隣のものを動かしません。
  名前が見出しを終えるときは、
  名前の本文とそのディレクティブの間に `;` がなければ、
  間のスペースとタブは書かれたままにします。
  `connector X  %%{y` がその例です。

[fixture: names-and-headings/name-heading-line-break-before-text-touches]
[fixture: names-and-headings/name-heading-semicolon-in-name-touches-title]
[fixture: names-and-headings/name-heading-title-multi-part-name-kept]
[fixture: names-and-headings/name-heading-needed-space-line-break-kept]
[fixture: names-and-headings/name-heading-spaces-before-directive-and-line-break]
[fixture: names-and-headings/name-heading-semicolon-in-name-unclosed-directive-kept]
[fixture: names-and-headings/name-heading-semicolon-in-name-line-break-kept]
[fixture: names-and-headings/name-heading-click-id-unclosed-directive-kept]
[fixture: names-and-headings/name-heading-click-id-line-break-dropped-at-end]
[fixture: names-and-headings/name-heading-click-id-line-break-dropped-at-end-own-line]
[fixture: names-and-headings/name-heading-click-id-line-break-dropped-at-end-directive]
[fixture: names-and-headings/name-heading-click-id-line-break-kept-before-statement]
[fixture: names-and-headings/name-heading-click-id-line-break-kept-before-comment]
[test: agentflow: a quoted connector name before an unclosed directive]
[test: agentflow: spaces and a tab before an unclosed directive at the end of the text]
[test: agentflow: a flow name before an unclosed directive that holds a semicolon]
[test: agentflow: a name of two words before an unclosed directive]
[test: agentflow: a closed and an unclosed directive after a name]
[test: agentflow: a quoted name between a closed and an unclosed directive]
[test: agentflow: an unclosed directive with a word argument after a name at the end of the text]
[test: agentflow: an ignored semicolon before an unclosed directive after a name]
[test: agentflow: a directive over two lines before an unclosed directive after a name]
[test: agentflow: a tab before an unclosed directive on a line that ends with CRLF]
[test: agentflow: U+2028 before the spaces before an unclosed directive after a name]
[test: agentflow: an empty string in a name before an unclosed directive]

名前を終わらせるディレクティブや、
名前とタイトルやデータブロックの間のディレクティブは、
[ディレクティブ](#directives)と同じように置きます。
その前後のそれぞれに空白が書かれているかを保ち、
書かれていればその空白は 1 つにします。
mermaid.js が名前を読む前にディレクティブを取り除き、名前を trim するからです。
`flow F   %%{init: {}}%% [T]` は `flow F %%{init: {}}%% ["T"]` に、
`flow H   %%{init: {}}%%[T]` は `flow H %%{init: {}}%%["T"]` になります。

[fixture: names-and-headings/name-heading-title-beside-directive]
[fixture: names-and-headings/name-heading-title-gap-run-beside-directive]
[test: agentflow: a comment and U+2028 between a flow name and its title]

行の規則が読む可能性のある行の `:` と `#` の間の隙間は、flowchart と同じく、
空白があるかないかを保ちます。
空白がないと flow のタイトルが変わります。
対象にするどの版でも、
`flow style: [#x;]` と `flow style:[#x;]` は異なる図になり、
後ろに文が続く `connector` の同じ 2 つの書き方も異なる図になります。
詳しくは、`;` を読む行の規則の [セミコロン](./flowchart.ja.md#セミコロン) と、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: names-and-headings/name-heading-title-after-colon-before-hash]

隙間の U+2028 と U+2029 には、空白とタブと同じ規則を適用します。
ただし、`flow style:` と `[#x;]` の間のように、
[Semicolons](#semicolons) の規則が残す所と、ディレクティブの横のように、
[行区切り](./sequence.ja.md#行区切り)の規則が残す所は除きます。

[test: agentflow: U+2028 between a flow name and its title]
[test: agentflow: U+2029 between a connector name and its title]
[test: agentflow: U+2028 before a flow title with an entity]

データブロックの `@{` は、タイトルがない通常の 1 つの部分からなる名前に、
タイトルの `[` と同じく接します。
`connector github @{ protocol: "mcp" }` は
`connector github@{ protocol: "mcp" }` に、
`flow F  @{ a: 1 }` は `flow F@{ a: 1 }` と印字します。
flowchart もノードの `@{` を名前に接して印字します。
前に空白があると拒否するためです。
詳しくは [トークンの間の空白](./flowchart.ja.md#トークンの間の空白)
を参照してください。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を取ります。
mermaid.js の文書ではデータブロックの `@{` を、
前の id やタイトルに接して書いています
([`create["create_issue"]@{ ... }`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/docs/syntax/agentflow.md#L290))。
ディレクティブを含む名前は、上に書いたとおり書かれたまま残します。
名前に接する `%%` は名前の一部でコメントではないので、
`@{` はその名前にも接します（`connector C%% c  @{ a: 1 }` は
`connector C%% c@{ a: 1 }` と印字します）。

[fixture: names-and-headings/heading-data-touches-name]
[fixture: names-and-headings/heading-percent-text-trailing-dropped]
[test: agentflow: U+2029 between a connector name and its data block]

見出しのタイトルかデータブロックのすぐ前にある、行の規則が無視する `;` は、
どちらも無い見出しの末尾のものと同じく落とします。
mermaid.js は行を読む前にこの `;` を取り除くので、
`connector style:#x ; [T]` は `connector style:#x["T"]` と印字します。
`[T]` の前の空白と `;` は、名前とタイトルが切れているように見せますが、
タイトルはその名前のものです。
[mindmap](./mindmap.ja.md#ノードのテキスト)
と同じ扱いです（[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)）。

[fixture: names-and-headings/title-after-ignored-semicolon]
[fixture: names-and-headings/flow-title-after-ignored-semicolon]
[fixture: names-and-headings/data-block-after-ignored-semicolon]
[fixture: names-and-headings/title-after-ignored-semicolon-before-comment]
[fixture: names-and-headings/title-after-ignored-semicolon-after-separator]
[test: agentflow: a form feed between an ignored `;` and the title of a connector]
[test: agentflow: U+00A0 between an ignored `;` and the data block of a connector]

それを取り除くと行の規則が行の別の `;` を無視するところでは、名前に付けて残し、
タイトルの前の空白は、その `;` を挟んでいても除きます。
`A["style:#x"];connector c ; [T]` は、
規則が `connector` の前の `;` を無視するようになるので、
`A["style:#x"];connector c;[T]` と印字します。
同じ行で `;` より前にディレクティブがあるときも残し、`;` は前のものに、
タイトルとデータブロックは `;` に付けます。
`connector style:#x %%{a}%% ; [T]` は `connector style:#x %%{a}%%;[T]`
と印字します。
`;` とタイトルの間にディレクティブがあるときと、
同じ行で `;` より後に U+2028 か U+2029 があるときは、
`;` を前後の空白とともに残します。
`flow` の本体の文にある `;` は、その見出しのものではありません。

[fixture: names-and-headings/title-after-ignored-semicolon-after-separator-kept]
[fixture:
names-and-headings/title-after-ignored-semicolon-before-directive-kept]
[fixture:
names-and-headings/title-after-ignored-semicolon-after-directive-kept] [fixture:
names-and-headings/title-after-spaced-ignored-semicolon-after-directive]
[fixture: names-and-headings/title-after-spaced-ignored-semicolon-after-a-quoted-name]
[fixture: names-and-headings/title-after-touching-ignored-semicolon-after-a-quoted-name]
[fixture: semicolons/ignored-after-a-directive-of-a-name]
[fixture: names-and-headings/title-after-ignored-semicolon-in-a-flow-body]
[test: agentflow: U+2028 between an ignored `;` and the title of a connector]
[test: agentflow: U+2028 before the title of a flow after an ignored `;`]
[test: agentflow: U+2028 within the title of a flow after an ignored `;`]

タイトルもデータブロックもない通常の 1 つの部分からなる名前では、
末尾の空白も同じように落とします。
`flow F` の後ろに空白が 2 つあれば `flow F` と印字し、
`flow F ;` の後ろに行が続いて `;` が改行になる場合も同じです。
閉じていないディレクティブの前では、上で述べたとおり残します。
ディレクティブを含む名前、複数の部分からなる名前、空白だけの名前には、
上の規則が当てはまります。
名前に接する `%%` は名前の一部でコメントではないので、
その名前は通常の名前と同じです（`flow F%% c` の後ろに空白が 2 つあれば
`flow F%% c` と印字します）。
通常の名前の末尾にある、空白でもタブでもない空白文字（U+2028、U+2029、
ノーブレークスペースなど）は、書かれた名前の一部です。
その行で名前の後ろに何も印字されないときは、前後の空白と一緒に落とします。
行末のそのような文字について
[4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)が定める形です。
`flow F` の後ろに空白 2 つと U+2028 があれば `flow F` と印字し、
`connector s` の後ろにノーブレークスペースと行末の `;` があれば `connector s`
と印字します。
それ以外の所では残し、その文字の前の空白は名前の内側に残ります。
その文字の後の空白やタブは、その行に残る `;` の前にあるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が落とします。
たとえば `A-->click;connector F`、空白 2 つ、U+2028、空白 2 つ、
`;B` の順のテキストでは、U+2028 の後の空白 2 つを落とします。
単語の間にディレクティブを持つ名前は、
末尾のディレクティブの手前まで書かれたまま残します。
ただし、最後の単語がキーワードの `end` か `global` のときは、
その後のスペースとタブを落とします。
`connector I %%{x}%% end  %% c` は `connector I %%{x}%% end%% c` と印字します。
末尾のディレクティブは、
単位の後のディレクティブと同じように置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
最初のものの前は空白 1 つにします。
ただし `connector` の名前の後では、空白が書かれていなければ接したままにします。
最後のものの後の空白は、落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
行末の空白とタブを除くからです。
`flow F   %%{init: {}}%%` の後に空白が 2 つ続くときは、
`flow F %%{init: {}}%%` に印字します。
[行を保つ](#kept-lines)場合を除き、空白とディレクティブ以外の文字を持つ、
1 つの部分からなる名前の末尾にある、行の規則が無視する `;` は、
前後の空白とタブとともに落とします。
名前にディレクティブがあってもなくても同じです。
`accDescr {style:#x} flow F #%%{init: {}}%%;` の後に空白が 2 つ続くときは、
`accDescr: style:#x` と `flow F #%%{init: {}}%%` に印字します。
`;` の後に空白がないときと同じです。
`flow F%% style:#x %%{init: {}}%%;` の後に空白が 2 つ続くときは、
`flow F%% style:#x %%{init: {}}%%` に印字します。
`;` の後がタブのときと、`;` の前に空白があるときも同じです。

[test: agentflow: U+2028 and spaces at the end of a flow name]
[test: agentflow: U+2029 and spaces at the end of a connector name]
[test: agentflow: U+2028 ending a connector name at the end of the text]
[test: agentflow: U+00A0 before a dropped `;` after a quoted connector name]
[test: agentflow: U+3000 before two `;` after a connector name]
[test: agentflow: U+FEFF before a `;` after the quoted name of a flow]
[test: agentflow: a vertical tab before a `;` at the end of the text]
[test: agentflow: U+00A0 before a `;` that a statement follows]
[test: agentflow: U+00A0 before a `;` that a comment follows]
[test: agentflow: U+00A0 before a `;` on a line with a style word]
[test: agentflow: U+00A0 before the dropped `;` that spaces follow, after a style word]
[test: agentflow: U+00A0 after an ignored `;` in the name of a connector alone on its line]
[test: agentflow: U+00A0 at the end of a name on a kept line, before a `;` and a statement]
[test: agentflow: spaces after U+2028 at the end of a name before a kept separator]
[fixture: trailing-whitespace/trailing-name-dropped]
[fixture: containers/end-name-not-greedy]
[fixture: names-and-headings/heading-percent-text-trailing-dropped]
[fixture: names-and-headings/heading-word-gap-before-semicolon]
[fixture: names-and-headings/name-directive-trailing-dropped]
[fixture: names-and-headings/heading-with-directive-ignored-semicolon-after-whitespace-dropped]
[fixture:
names-and-headings/connector-ignored-semicolon-after-whitespace-dropped]
[fixture: names-and-headings/heading-with-directive-after-hash-ignored-semicolon-after-whitespace-dropped]
[fixture: names-and-headings/directive-name-end-keyword-at-line-end]
[fixture: names-and-headings/directive-name-end-keyword-comment-touches]
[fixture: names-and-headings/heading-with-comment-mark-and-directive-ignored-semicolon-after-whitespace-dropped]
[fixture: names-and-headings/heading-with-comment-mark-and-directive-ignored-semicolon-after-tab-dropped]
[fixture: names-and-headings/heading-with-comment-mark-and-directive-space-before-ignored-semicolon-dropped]
[fixture: names-and-headings/heading-with-comment-and-directive-short-ignored-semicolon-after-whitespace-dropped]
[fixture: names-and-headings/heading-with-comment-mark-and-directive-two-directives-ignored-semicolon-after-whitespace-dropped]
[fixture: names-and-headings/heading-with-comment-mark-and-directive-touching-directives-ignored-semicolon-after-whitespace-dropped]
[fixture: names-and-headings/heading-with-comment-mark-and-directive-directive-before-ignored-semicolon-after-whitespace-dropped]
[fixture: names-and-headings/heading-with-comment-mark-and-directive-connector-ignored-semicolon-after-whitespace-dropped]

ディレクティブを含み、
キーワード `end` か `global` で終わらない名前のすぐ後で文を区切る `;` も、
同じように落とします。
その前の空白とタブもいっしょです。
mermaid.js がそれを名前とともに読むのは、`;` が名前を終えるからにすぎず、
読んだ後に切り詰めます。
名前は、`;` のないテキストと同じ形で印字します。
`flow Front fin %%{init: {}}%% ;  %% c` は、コメントの前を空白 1 つにして、
`flow Front fin %%{init: {}}%% %% c` に印字します。
`flow Front fin %%{init: {}}%% ;` の後に改行か文が続くときは、
`flow Front fin %%{init: {}}%%` に印字します。
名前の末尾のディレクティブは、上と同じ形で並べます。
ディレクティブが語の間にある、複数の部分からなる名前も、
同じ行にコメントが続くときは同じで、
`connector I "" %%{x}%% fin  ;%% c` は `connector I "" %%{x}%% fin %% c`
に印字します。
`flow` や `global` の本体では、2 つ目の `;` はそれだけで 1 つの文、空の文です。
id が `;` の flow か connector がある図では、空の文は、
その行で後に続くものといっしょに、自分の行に立ちます。
詳しくは [Semicolons](#semicolons) を参照してください。
`flow Front fin %%{init: {}}%% ; ;  %% c` は、
`flow Front fin %%{init: {}}%%` と、次の行の `; %% c` に印字します。
最上位と、ほかの図の本体では、印字はこの文を落とします。
そのため、
`connector C fin %%{init: {}}%% ; ;  %% c` は
`connector C fin %%{init: {}}%% %% c` に印字します。
落とす空の文は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
flowchart の [セミコロン](./flowchart.ja.md#セミコロン)の規則も、
それを落とします。

[fixture: names-and-headings/directive-name-dropped-semicolon-before-comment]
[fixture: names-and-headings/multi-part-connector-directive-comment]
[fixture: names-and-headings/multi-part-flow-directive-comment]
[fixture: names-and-headings/multi-part-name-touching-directive-comment]
[fixture: names-and-headings/multi-part-name-two-directives-comment]
[fixture: names-and-headings/multi-part-name-directive-comment-in-global]
[fixture: names-and-headings/multi-part-name-directive-semicolons-comment]
[fixture: names-and-headings/directive-name-dropped-semicolon-at-line-end]
[fixture: names-and-headings/directive-name-dropped-semicolon-before-statement]
[fixture:
names-and-headings/directive-name-dropped-semicolon-before-empty-statement]
[fixture: names-and-headings/directive-name-dropped-empty-statement-before-comment]
[fixture:
names-and-headings/heading-end-keyword-directive-semicolon-comment-kept]
[fixture:
names-and-headings/heading-global-keyword-directive-semicolon-comment-kept]
[test: agentflow: U+00A0 after click, a directive, a semicolon and a comment]

[行を保つ](#kept-lines)場合に、名前の後で行の規則が無視する `;` は、
名前の終わり方によらず、同じ行にそれより前の `;` が残るなら一緒に残します。
手前の `;` は mermaid.js が読むものに限り、
ディレクティブの中の `;` は数えません。
無視される `;` を落とすと、行の規則が代わりに手前の `;` を無視し、
文の区切りがなくなることがあるためです。
名前の後のそのような `;` はすべて残します。
行を整形し、名前が空白とディレクティブ以外の文字を持つ 1 つの部分のときは、
`;` を名前に付けて印字し、その後の空白はほかの `;` の後と同じにします。
ただし、名前に空白が要るときと、
上に述べたディレクティブの空白が残るときは除きます。
`;` の後ろにコメントが続くとき（間にディレクティブがあっても同じです）、
この形になるのは、名前が `end` か `global` で終わるときだけです。
ほかの名前の後では、空白が書かれていれば、その `;` の前に空白が 1 つ残ります。
そのため `A[style:#x]; flow Front x ; %% c` は書かれたまま印字します。
`A[style:#x]; flow Front end ; %% c` は `A[style:#x]; flow Front end; %% c`
と印字し、`A[style:#x]; flow Front x; %%{y}%%` は書かれたまま印字します。
ただし、そのような名前が最初の文字より後にディレクティブを持つときは、
後ろに 1 つ以上の空白かタブだけが続く `;` は、
印字した行でも行の規則が無視するときだけ残ります。
行のスタイルの並びの空白を書かれたままにするかは、
書かれた `;` をもとに先に決め（[行を保つ](#kept-lines)を参照）、そのうえで、
印字した行で読まれる `;` を落とします。
`style A fill:#abc,stroke:red; A --> click; connector x%%{d}%%#f00 ;`
の後に空白が 2 つ続くときは、
読まれる `;` が実体参照 `#f00;` を作るので `fill:#abc` を書かれたまま残し、
`;` は名前に付けて残します。
同じ所が `connector x#f00%%{d}%% ;` のときは、style の値に空白を入れ、
`;` を落とします。
名前に付けると `#f00;` ができ、
空白を入れた行では mermaid.js がそれを読むためです。
`connector x%%{d}%%;` のときも `;` を落とします。
そこでは文を区切るだけだからです。
`style A fill:#abc,stroke:red; A[style:#x] --> click; connector x#f00%%{d}%% ;`
の後に空白が 2 つ続くときは、
`A` のラベルがあるので行の規則はその `;` を無視し続け、`;` は残ります。
`connector style:#x "" %%{d}%%;` の後に空白が 2 つ続くときの `;` も、
後ろの空白と一緒に残ります。
`style` と `:#` が名前そのものにあるためです。

[fixture: kept-lines/ignored-semicolon-after-connector-name-kept-for-click]
[fixture: kept-lines/ignored-semicolon-apart-from-entity-name-dropped]
[fixture: kept-lines/ignored-semicolon-against-entity-name-kept]
[fixture: kept-lines/ignored-semicolon-after-directive-inside-entity-name-kept]
[fixture: kept-lines/ignored-semicolon-after-name-holding-directive-dropped]
[fixture: kept-lines/ignored-semicolon-kept-for-label-match-on-spaced-line]
[fixture: kept-lines/ignored-semicolon-kept-for-label-match]
[fixture: kept-lines/ignored-semicolon-after-name-without-directive-kept]
[fixture: kept-lines/ignored-semicolon-after-directive-that-ends-a-name]
[fixture: kept-lines/ignored-semicolon-after-connector-name-ending-in-directive-kept-for-click]
[fixture: kept-lines/ignored-semicolon-after-flow-name-on-line-joined-by-directive]
[test: agentflow: a flow name whose directive splits an entity before an ignored semicolon]
[test: agentflow: a name that starts with a string and holds a directive before an ignored semicolon on a spaced line]
[test: agentflow: a directive before a name and an ignored semicolon on a spaced line]
[test: agentflow: an ignored semicolon and a comment after a name that holds a directive]
[fixture: names-and-headings/heading-end-keyword-after-kept-semicolon-comment]
[fixture: names-and-headings/heading-global-keyword-after-kept-semicolon-directive]
[fixture: names-and-headings/heading-end-keyword-after-kept-semicolon-comment-touches]
[fixture: names-and-headings/heading-kept-ignored-semicolon-comment-space-kept]
[fixture: names-and-headings/heading-after-two-kept-semicolons-comment]
[fixture: names-and-headings/heading-word-after-kept-semicolon-directive]
[fixture: names-and-headings/heading-end-keyword-after-directive-semicolon]
[fixture: names-and-headings/name-heading-blank-joined-ignored-semicolon]
[test: agentflow: an ignored semicolon apart from a flow name that a directive
splits, before a comment] [test: agentflow: an ignored semicolon apart from a
connector name that a directive splits, before a comment] [test: agentflow: an
ignored semicolon after a directive that follows a split keyword name, before a
comment]
[test: agentflow: an ignored semicolon after a directive in a name that itself
holds a style] [test: agentflow: an ignored semicolon after a directive in a
name of several parts that itself holds a style]

無視される `;` に続くディレクティブの後の空白を、
mermaid.js が名前の一部として読むときは、その `;` は名前のテキストの中にあり、
名前は書かれたまま印字します。
`A[style:#x]; connector x  ; %%{y}%% %%{z}%%` は変えません。
キーワードの `end` か `global` の後のスペースとタブは、後で述べるとおり、
そこでも落とします。
`A[style:#x]; connector I %%{x}%% end  ; %%{y}%%` は
`A[style:#x]; connector I %%{x}%% end; %%{y}%%` と印字します。
行末のスペースとタブは、そのように数えません。
`;` の後にスペースかタブがあり、
その後に互いに接するディレクティブだけが続くときは、
行末の空白がないときと同じに印字します。
`A[style:#x]; connector I %%{x}%% end  ; %%{y}%%` の後に空白が 2 つ続くときは、
1 回で `A[style:#x]; connector I %%{x}%% end; %%{y}%%` と印字します。
`A[style:#x]; connector x  ; %%{y}%%` の後に空白が 2 つ続くときは、
`A[style:#x]; connector x; %%{y}%%` と印字します。
そのようなディレクティブが `;` に接し、
名前のテキストがディレクティブもコメントも持たないときも同じです。
`A[style:#x]; connector x  ;%%{y}%%` の後に空白が 2 つ続くときは、
`A[style:#x]; connector x;%%{y}%%` と印字します。

[test: agentflow: spaces before an ignored semicolon that a directive closing the line touches]
[test: agentflow: spaces before an ignored semicolon that two touching directives closing the line touch]
[test: agentflow: spaces before an ignored semicolon that a directive closing the line touches, after a flow name]
[test: agentflow: spaces before an ignored semicolon that a directive ending the line follows]
[test: agentflow: spaces before an ignored semicolon after a directive and end that a directive ending the line follows]
[test: agentflow: spaces at the end of a line after a directive, after a
connector name that ends in end] [test: agentflow: spaces at the end of a line
after a directive, after a flow name that a directive splits] [test: agentflow:
spaces at the end of a line after two directives that touch, after a name that
holds a directive] [test: agentflow: spaces at the end of the text after a
directive, after a name that holds a directive]
[fixture: names-and-headings/spaces-after-directive-over-line-break-after-ignored-semicolon]
[test: agentflow: two directives apart after an ignored semicolon after a one-word name]
[test: agentflow: a directive that touches an ignored semicolon at
the end of a line, after a name that holds a directive] [test: agentflow: two
directives apart after an ignored semicolon after a name that holds a directive]
[test: agentflow: a directive and a comment after an ignored semicolon after a
name that holds a directive]

ブロックを開く `global` と閉じる `end` は名前ではないので、
`global%% c` は `global %% c` と印字します。
ソースの同じ行で、ほかの文の後でブロックを閉じる `end` も同じです。
`flow F; flow G; A[x;] --> B; end end%% c` の最後の `end` は、
`end %% c` として 1 行に印字します。

[fixture: comments/comment-touching-global]
[fixture: comments/comment-touching-end-after-statements-on-line]

`end` か `global` のキーワードで終わる名前は、その後の空白を、
コメントの前でも取り込みます。
mermaid.js は名前の前後の空白を取り除くので、
そのスペースとタブは何も描きません。
整形ツールはそれを落とし、そこに空白を書きません。
書くと、名前が取り込むためです。
`flow Front end %% c` は `flow Front end%% c` と印字し、
複数の部分からなる名前や、ディレクティブを持つ名前も同じです。
`connector "" I end  %% c` は `connector "" I end%% c`、
`connector I %%{x}%% end  %% c` は `connector I %%{x}%% end%% c` と印字します。
ディレクティブがキーワードに接していても、`%%{x}%%end` のように、
また間に数字しかない `%%{x}%%9end` のように、何も変わりません。
行末でも同じで、`connector I %%{x}%% end` の後の 2 つの空白は落とします。
そのような名前との間にディレクティブだけがあるコメントは、
ディレクティブに接したまま残します。
mermaid.js がディレクティブの後の空白を、名前の空白として読むためです。
`flow Front end%%{x}%%%% c` は変えません。
ブロックを閉じる `end` の後では、そこでもコメントの前に空白を置きます。
click の id の終わりの `end` と `global` はキーワードではなく、
この規則は当てません。
`connector click end  %% c` は変えません。
そのような名前の後でプリンタが落とす `;` は、その前のスペースとタブ、
その後の空白（どんな文字でも）と一緒に落とすので、`flow Front end ;  %% c` は、
`;` のないテキストと同じく、すぐに `flow Front end%% c` と印字し、
2 回目の整形は何も変えません。
プリンタが落とす `;` の連なり、
たとえば `connector Front end ; ;  %% c` も同じです。
このようなキーワードで終わるどの名前でも、キーワードの後の、スペース、タブ、
改行、U+2028、U+2029 のどれでもない空白文字（U+00A0 など）は残し、
そこからコメントまでの `;` とスペースとタブを、スペース 1 つにします。
`connector I end`、U+00A0、`;%% c` は、`connector I end`、U+00A0、スペース、
`%% c` と印字します。
プリンタが残す `;` は名前に付けたまま残します。
残すのは、コメントの末尾にある、行の規則が無視する `;` が後ろに続く場合と、
閉じていないディレクティブが後ろに続く場合です。
`connector Front end ; %% style:#x;` は `connector Front end; %% style:#x;`、
`connector Front end ; %%{x` は `connector Front end; %%{x` と印字します。
閉じたディレクティブは `;` を残しません。
`connector Front end ; %%{x}%%` は `connector Front end %%{x}%%` と印字します。
残る `;` の後の空白は、それが単独の文である `;` のときも、
名前の一部ではないので、そこではコメントの前に空白を置きます。
`flow Front end;%%{x}%%%% c` は `flow Front end;%%{x}%% %% c` と印字します。
行の規則が無視する `;` は、残る場合も別です。
mermaid.js は行を読む前にその `;` を取り除くため、
後ろの空白を名前の空白として読みます。
そのため、この `;` には、ディレクティブを挟む場合も、
コメントを接したまま残します。
`flow style:#end;%% c` と `flow style:#end;%%{x}%%%% c` は変えません。
この `;` とコメントの間がスペースとタブだけのときは、
プリンタは `;` をその空白と一緒に落とします。
`flow style:#end; %% c` は `flow style:#end%% c` と印字します。
行の中で手前にプリンタが残す `;` があるときは、どちらも当てはまりません。
上に述べたとおり `;` を残します。
その後ろの空白とタブは空白 1 つにし、ないところには足しません。
テキストの終わりにある `;` は、その前の空白と一緒に落とします。
キーワードがキーワードになるのは、名前の単位が始まる所です。
agentflow が flowchart から再利用する字句の規則で決めます。
規則は flowchart の規則 6、10〜12、16、17、20、21 で、
名前の組み立ては
[flow、global、connector と名前](../../spec/docs/diagrams/agentflow.ja.md#flowglobalconnector-と名前)
を参照してください。
名前の先頭、文字列、空白、`:`、`^`、`#`、`&`、`*`、数、
id の連なりの ASCII 文字でない文字の後にあるものです（`flow Front:end`、
`flow Front 9end`、`flow "Front"end` など）。
id の連なりの中（`Front-end`、`Front9end`、
`Front#end`）にあるものはキーワードではなく、
別の語で終わる名前はコメントの前に空白 1 つを保ちます。
`flow Front fin ;  %% c` は `flow Front fin %% c` と印字し、
`flow Front-end ;  %% c` も `flow Front-end %% c` と印字します。
`global`、connector、flow の中の flow も同じです。
`end` と `global` 以外の語で終わる、複数の部分からなる名前も同じで、
`connector I "" J  ;%% c` は `connector I "" J %% c` と印字します。
キーワードと落とす `;` の間にディレクティブがあれば、
コメントの前に空白を 1 つ置きます。
`flow Front end %%{init: {}}%% ;  %% c` は `flow Front end %%{init: {}}%% %% c`
と印字します。
`connector I "" end %%{x}%%  ;%% c` は `connector I "" end %%{x}%% %% c`
と印字します。
名前の語に接する `%%` は名前の一部で、ほかの名前と同じようにこれで変わります。
`flow F%% c fin ;  %% d` は `flow F%% c fin %% d` と、
`flow F%% c end ;  %% d` は `flow F%% c end%% d` と印字します。
キーワードの後に U+2028 か U+2029 がある名前は、`;` を残します。
どちらの形も Db は同じです。

[fixture: comments/comment-after-directive-touching-end-name-kept]
[fixture: comments/comment-after-directive-touching-end-closer-spaced]
[fixture: comments/comment-after-kept-semicolon-spaced]
[fixture: comments/comment-after-ignored-semicolon-name]
[fixture: names-and-headings/heading-end-keyword-semicolon-comment]
[fixture: names-and-headings/heading-end-keyword-semicolon-touching-comment]
[fixture: names-and-headings/heading-end-keyword-semicolon-touching-name]
[fixture: names-and-headings/heading-global-keyword-semicolon-comment]
[fixture: names-and-headings/heading-colon-end-keyword-semicolon-comment]
[fixture: names-and-headings/heading-only-end-keyword-semicolon-comment]
[fixture: names-and-headings/connector-end-keyword-semicolon-comment]
[fixture: names-and-headings/heading-nested-end-keyword-semicolon-comment]
[fixture: names-and-headings/heading-multi-part-end-keyword-semicolon-comment]
[fixture: names-and-headings/heading-end-keyword-comment-touches]
[fixture: names-and-headings/directive-name-end-keyword-comment-touches]
[fixture: names-and-headings/directive-touching-end-keyword-comment-touches]
[fixture: names-and-headings/multi-part-name-end-keyword-comment-touches]
[fixture: names-and-headings/directive-name-end-keyword-at-line-end]
[fixture: names-and-headings/end-keyword-after-quoted-click-id-at-line-end]
[fixture: names-and-headings/click-id-ending-in-end-keeps-blanks]
[fixture: names-and-headings/end-keyword-after-quoted-tag-comment-touches]
[fixture: names-and-headings/heading-word-semicolon-comment-one-space]
[fixture: names-and-headings/heading-id-run-end-semicolon-comment-one-space]
[fixture: names-and-headings/heading-end-keyword-directive-semicolon-comment-kept]
[fixture: names-and-headings/heading-end-keyword-after-quoted-click-id-semicolon-comment]
[test: agentflow: end and a directive in a name of several parts]
[test: agentflow: spaces after end in a name of several parts]
[test: agentflow: spaces around a semicolon after end in a name of several parts]
[test: agentflow: a semicolon after global in a flow name of several parts]
[test: agentflow: a no-break space before the semicolon after end]
[test: agentflow: a no-break space before the semicolon after end in a name of several parts]
[fixture: names-and-headings/multi-part-name-end-keyword-after-string-semicolon-comment-touches]
[fixture: names-and-headings/heading-end-keyword-after-number-semicolon-comment]
[fixture: names-and-headings/heading-global-keyword-after-number-semicolon-comment]
[fixture: names-and-headings/heading-end-keyword-after-hash-semicolon-comment]
[fixture: names-and-headings/heading-id-run-digit-end-semicolon-comment-one-space]
[fixture: names-and-headings/heading-id-run-hash-end-semicolon-comment-one-space]
[fixture: names-and-headings/heading-end-keyword-after-string-semicolon-comment]
[fixture: names-and-headings/connector-global-keyword-after-string-semicolon-comment]
[fixture: names-and-headings/connector-end-keyword-after-string-comment-touches]
[fixture: names-and-headings/heading-end-keyword-after-caret-semicolon-comment]
[fixture: names-and-headings/heading-end-keyword-after-non-ascii-letter-semicolon-comment]
[fixture: names-and-headings/connector-global-keyword-semicolon-comment]
[fixture: names-and-headings/heading-upper-end-semicolon-comment-one-space]
[fixture: names-and-headings/heading-ending-word-semicolon-comment-one-space]
[fixture: names-and-headings/heading-multi-part-semicolon-comment-one-space]
[fixture: names-and-headings/heading-multi-part-tab-semicolon-comment-one-space]
[fixture: names-and-headings/heading-multi-part-semicolons-comment-one-space]
[fixture: names-and-headings/heading-multi-part-click-semicolon-comment-one-space]
[fixture: names-and-headings/heading-percent-in-name-semicolon-comment-one-space]
[fixture: names-and-headings/heading-percent-in-name-end-keyword-semicolon-comment]
[fixture: names-and-headings/connector-end-keyword-semicolon-closed-directive]
[fixture: names-and-headings/connector-end-keyword-semicolon-open-directive]
[fixture: names-and-headings/connector-end-keyword-two-semicolons-comment]
[fixture: names-and-headings/connector-end-keyword-spaced-semicolons-comment]
[fixture: names-and-headings/connector-end-keyword-semicolon-comment-ignored-semicolon-kept]
[fixture: names-and-headings/connector-end-keyword-semicolon-two-comment-lines]
[fixture: names-and-headings/connector-end-keyword-semicolon-comment-empty-line]
[fixture: names-and-headings/connector-end-keyword-semicolon-comment-whitespace-line]
[fixture: names-and-headings/connector-end-keyword-semicolon-comment-end-of-text]
[fixture: names-and-headings/connector-end-keyword-semicolon-end-of-text]
[test: agentflow: U+2028 after the keyword at the end of a flow name before a semicolon and a comment]
[test: agentflow: vertical tab after the semicolon after the keyword at the end of a flow name before a comment]
[test: agentflow: form feed after the semicolon after the keyword at the end of a flow name before a comment]
[test: agentflow: U+3000 after the semicolon after the keyword at the end of a flow name before a comment]
[test: agentflow: no-break space after the semicolon after the keyword at the end of a flow name before a comment]
[test: agentflow: U+2028 after the semicolon after the keyword at the end of a flow name before a comment]
[test: agentflow: U+2029 after the semicolon after the keyword at the end of a flow name before a comment]
[test: agentflow: U+3000 after the semicolon after the keyword at the end of a connector name before a comment]
[test: agentflow: a tab before the keyword at the end of a flow name before a semicolon and a comment]
[test: agentflow: a no-break space before the keyword at the end of a flow name before a semicolon and a comment]
[test: agentflow: U+2029 after the keyword at the end of a flow name before a semicolon and a comment]

そのキーワードより前にディレクティブを持ち、
後には持たない名前（`I %%{x}%% end` など）も同じで、`;` の前でもそうです。
`connector I %%{x}%% end ; %%{y}%%` は `connector I %%{x}%% end %%{y}%%`、
`connector I %%{x}%% end ; %% style:#x;` は
`connector I %%{x}%% end; %% style:#x;`、
`connector style:#%%{x}%% end; %% c` は `connector style:#%%{x}%% end;%% c`
と印字します。
整形ツールが落とす `;` は、前後のスペースとタブと一緒に落とします。
`connector I %%{x}%% end  ;%% c` と `connector I %%{x}%% end;  %% c` は
`connector I %%{x}%% end%% c`、
`connector I %%{x}%%end ;  %% c` は `connector I %%{x}%%end%% c` と印字します。
書かれたまま印字する文は空白を残します。
次の行が `end;C[style:#z];;D` のときの `flow I %%{x}%% end  ;  ` がその例です。
閉じていないディレクティブを取り除くと、語がその前の id につながる場合は、
その語はキーワードではないので、ここまでの決まりは当たりません。
`connector I%%{x: a end;%% c` は `connector I%%{x: a end %% c` と印字します。

[test: agentflow: an ignored semicolon after a name in a flow statement printed as written]
[test: agentflow: a comment touching the semicolon after a directive and end]
[test: agentflow: spaces after the semicolon after a directive and end]
[test: agentflow: a tab before two semicolons after a directive and end]
[test: agentflow: an unclosed directive before end in a name of one part]
[test: agentflow: an unclosed directive before end in a name of several parts]
[test: agentflow: a directive and end before an empty statement in a flow]
[test: agentflow: spaces around the semicolon after a directive and end]
[test: agentflow: a directive touching end in a name of several parts]
[test: agentflow: a comment touching end that a directive touches in a name of several parts]
[test: agentflow: a number between a directive and end]
[test: agentflow: an unclosed directive joins end to a connector id]
[test: agentflow: CRLF after a comment that follows a directive and end]
[test: agentflow: a no-break space before the semicolon after a directive and end]
[test: agentflow: a directive between I and end, a semicolon and a comment]
[test: agentflow: a directive between I and global in a flow name]
[test: agentflow: an empty string and a directive before end in a name]
[test: agentflow: a directive before end after click and U+00A0]
[test: agentflow: a semicolon at line end after a directive and end]
[test: agentflow: spaces after a directive and end without a semicolon]
[test: agentflow: a directive before end and a semicolon that stays]
[test: agentflow: a directive before end and a semicolon that the line rule ignores]
[test: agentflow: a kept ignored semicolon after a directive and end]
[test: agentflow: a directive touching end and a semicolon]
[test: agentflow: spaces after end that a directive touches]
[test: agentflow: a comment touching end that a directive touches]
[test: agentflow: a semicolon at line end after end that a directive touches]
[test: agentflow: a directive before end and a semicolon before a directive]

名前が `end` か `global` だけのとき、
その前のディレクティブは `flow` や `connector` の後の隙間にあります。
mermaid.js は名前を読む前にディレクティブを取り除くので、
`connector %%{x}%%end %% c` は `connector %%{x}%%end%% c` と印字し、
`connector %%{x}%%end%%{y}%%%% c` は変えません。

[test: agentflow: a directive before end and a spaced comment]
[test: agentflow: a directive before end touching a semicolon]
[test: agentflow: two directives before end and a semicolon]
[test: agentflow: a directive before a flow named end]
[test: agentflow: a directive before a connector named global]
[test: agentflow: directives on both sides of end before a comment]

[残す行](#kept-lines)の `;` の前では、空白を除くとエンティティになる場合、
名前の末尾の空白を保ちます。
`flow F%% style:#x ;;B` は `;;` の前の空白を保ちます。
名前の後のディレクティブは、結果を変えません。
mermaid.js がテキストを読む前に取り除くからです。
`flow F%% style:#x %%{init: {}}%%;;B` はディレクティブの前の空白を保ちます。
空白を除くと、mermaid.js がそのテキストを拒否します。
ディレクティブが互いに接して複数あるとき、セミコロンが 3 つのとき、
connector の見出しのときも同じです。
ディレクティブの後に空白があるときは、
空白があってもなくてもエンティティができず、
ディレクティブの前の空白は書かれたまま残します。
空白とタブがあるとき、空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
ディレクティブはブロックコメントと同じ種類の印なので、2 つの単位の間では、
表の「2 つのものの間にあるコメント」の行が与える空白を使います（Prettier は
`x = a/*c*/+b;` を `x = a /*c*/ + b;` と印字します）。
`flow F%% style:#x %%{init: {}}%% %%{a}%%;;B` と
`flow F%% style:#x %%{init: {}}%% ;;B` は変わらず、
`accDescr {style:#x} flow F %%{init: {}}%% %%{a}%%;;B` も同じです。
`;` の後ろの同じ行に文がないときは、`;` をその前の空白と一緒に落とすので、
エンティティはできません。
`flow F%% style:#x ;;` は `flow F%% style:#x` と印字します（詳しくは
[Semicolons](#semicolons) を参照）。

[fixture: names-and-headings/heading-entity-gap-before-kept-semicolons]
[test: agentflow: an entity-shaped connector name before a semicolon on a joined line]
[fixture: names-and-headings/heading-entity-gap-on-line-joined-by-directive]
[fixture: names-and-headings/heading-entity-gap-before-dropped-semicolons-trailing]
[fixture: names-and-headings/heading-entity-gap-before-directive-and-kept-semicolons]
[fixture: names-and-headings/heading-entity-gap-before-directive-and-dropped-semicolons-trailing]
[fixture: names-and-headings/heading-entity-gap-before-directive-and-three-semicolons]
[fixture: names-and-headings/heading-entity-gap-before-touching-directives-and-kept-semicolons]
[fixture: names-and-headings/heading-entity-gap-digits-before-directive-and-kept-semicolons]
[fixture: names-and-headings/heading-entity-gap-short-before-directive-and-kept-semicolons]
[fixture: names-and-headings/heading-entity-gap-connector-before-directive-and-kept-semicolons]
[fixture: names-and-headings/heading-entity-gap-before-two-directives-and-kept-semicolons]
[fixture: names-and-headings/heading-entity-gap-before-directive-and-space-and-kept-semicolons]
[fixture: names-and-headings/heading-entity-gap-after-directive-before-kept-semicolon]
[fixture: names-and-headings/heading-nonentity-gap-before-two-directives-and-kept-semicolons]

このような見出しの後ろが、`;` と U+2028 と U+2029 以外の空白だけのときは、
[セミコロン](./flowchart.ja.md#セミコロン)のとおり `;` を落とします。
`flow F%% style:#x ;;` は `flow F%% style:#x` と印字し、
`connector` の見出しも同じです。
`;` を残す見出し行では、最後の `;` より後の空白、タブ、改ページは印字しません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は行末に何も置かないからです。
後ろに空白 2 つを続けた `flow F[style:#x];%%{x}%%;` は、
その空白を除いて印字します。
`%%` がコメントを始める `global%% style:#x ;;` も同じです。
`flow F[style:#x];%%{x}%%;;` のように、
mermaid.js が空の文として読む `;` が見出しの後にある行は、
この空白とタブも含めて、書かれたまま印字します。

[fixture: names-and-headings/heading-entity-gap-before-dropped-semicolons-trailing]
[fixture: names-and-headings/heading-entity-gap-before-dropped-semicolons-tab]
[test: agentflow: a form feed after the semicolons that end a heading line]
[fixture: names-and-headings/heading-three-semicolons-two-ignored-trailing]
[fixture: names-and-headings/heading-title-directive-semicolon-trailing]
[fixture: names-and-headings/heading-entity-gap-global-before-kept-semicolons-trailing]
[fixture: names-and-headings/heading-title-directive-two-semicolons-trailing-kept]
[fixture: names-and-headings/heading-entity-gap-connector-before-directive-and-kept-semicolons]
[fixture: names-and-headings/heading-entity-gap-before-directive-and-three-semicolons]

空白を除いてもエンティティにならない場合は、通常どおり末尾の空白を除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
文を終える `;` の前に空白を置かず、Prettier は `a ;` を `a;` と印字します。
`accDescr {style:#x} flow F ;;B` の `flow F ;;B` は、`flow F;;B` と印字します。
`accDescr {style:#x} flow F %%{init: {}}%%;;B` の `flow F %%{init: {}}%%;;B`
は変えません。

[fixture: names-and-headings/heading-nonentity-gap-before-kept-semicolons]
[fixture: names-and-headings/heading-nonentity-gap-before-directive-and-kept-semicolons]

同じことは、コメントの末尾にある、
行の規則が無視する `;` が後ろに続くためにプリンタが残す `;`
の前でも成り立ちます。
`flow Front#fin ;  %% style:#x;` は `flow Front#fin ; %% style:#x;`
と印字します。
`flow Front#fin; %% style:#x;` は名前にエンティティ `#fin;` を含み、
mermaid.js が拒否するためです。
2 つの間のディレクティブは結果を変えません。
`flow Front#fin ;  %%{x}%% %% style:#x;` は
`flow Front#fin ; %%{x}%% %% style:#x;` と印字します。
名前の末尾が `#` と 1 つ以上の単語文字のとき、
`#` がどこにあってもエンティティになります（`Fr#ont`、`F#r#ont`、`Front #fin`、
`Front#38`）。
connector の見出しも、flow の中の flow も同じです。
`;` の前の空白は、タブも含めて、書かれたまま印字します。
除くと、対象にするどの版も変更後の形を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
同じ行で `;` の後ろに閉じたディレクティブとコメントだけがあるときは、
`;` とその前の空白を落とします。
`flow Front#fin ;  %% c` は `flow Front#fin %% c`、
`flow Front#fin ;  %%{x}%%` は `flow Front#fin %%{x}%%` と印字します。
文末のセミコロンは、[flowchart](./flowchart.ja.md#セミコロン)と同じく、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
コメントの前の空白とタブを空白 1 つにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は `x = 1;   // c` を `x = 1; // c` と印字します。
`#` の後に単語文字がなければエンティティになりません。
`flow Front# ;  %% style:#x;` は `flow Front#; %% style:#x;` と印字します。

[fixture: names-and-headings/heading-entity-name-end-semicolon-directive-space-kept]
[fixture: names-and-headings/heading-entity-name-middle-hash-semicolon-directive-space-kept]
[fixture: names-and-headings/heading-entity-name-two-hashes-semicolon-directive-space-kept]
[fixture: names-and-headings/heading-entity-name-number-semicolon-directive-space-kept]
[fixture: names-and-headings/heading-entity-name-after-space-semicolon-directive-space-kept]
[fixture: names-and-headings/connector-entity-name-end-semicolon-directive-space-kept]
[fixture: names-and-headings/heading-nested-entity-name-end-semicolon-directive-space-kept]
[fixture: names-and-headings/heading-entity-name-end-two-directives-semicolon-space-kept]
[fixture: names-and-headings/heading-entity-name-end-semicolon-comment-dropped]
[fixture: names-and-headings/heading-entity-name-end-directive-only]
[fixture: names-and-headings/heading-entity-name-end-semicolon-alone-dropped]
[fixture: names-and-headings/heading-hash-name-end-semicolon-directive-space-dropped]
[fixture: names-and-headings/heading-plain-name-end-semicolon-directive-space-dropped]
[fixture: names-and-headings/connector-entity-name-semicolon-open-directive-kept]
[fixture: names-and-headings/connector-entity-name-semicolon-directive-ignored-semicolon-kept]
[fixture: names-and-headings/connector-entity-name-semicolon-comment-ignored-semicolon-kept]
[fixture: names-and-headings/connector-entity-name-two-semicolons-directive-kept]
[fixture: names-and-headings/connector-entity-name-semicolon-comment-line-dropped]
[fixture: names-and-headings/connector-entity-name-semicolon-two-comment-lines-dropped]
[fixture: names-and-headings/connector-entity-name-semicolon-empty-line-directive-dropped]
[fixture: names-and-headings/connector-entity-name-semicolon-whitespace-line-directive-dropped]
[fixture: names-and-headings/connector-entity-name-semicolon-directive-end-of-text-kept]
[fixture: names-and-headings/connector-entity-name-semicolon-comment-end-of-text-dropped]
[fixture: names-and-headings/connector-entity-name-semicolon-end-of-text-dropped]
[test: agentflow: U+2028 between a semicolon that a directive follows and an entity-shaped name end]
[test: agentflow: U+2029 between a semicolon that a directive follows and an entity-shaped name end]
[test: agentflow: a tab between an entity-shaped name end and a semicolon that a directive follows]
[test: agentflow: no-break space between an entity-shaped name end and a semicolon that a directive follows]

`flow`、`connector`、`global` の後ろの空白は、
空白やタブがいくつ書かれていても空白 1 つにします。
キーワードが空白を 1 文字取り、残りは mermaid.js が名前から trim するからです。
これは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードとその後に取るものの間に与える形です。
Prettier は `return  x;` を `return x;` と印字します。
`flow   F["T"]` は `flow F["T"]` に、
空白が続く `global` は `global` になります。
行末の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除くからです。
Prettier は `a = 1;   ` を `a = 1;` と印字します。

[fixture: names-and-headings/heading-word-gap-collapsed]

隙間のディレクティブは、[ディレクティブ](#directives)のとおりに置きます。

[fixture: names-and-headings/heading-word-gap-beside-directive]

ここまでは名前が 1 つの部分のときの規則で、複数の部分からなる名前は、
上に書いたとおり書かれたまま残します。

[fixture: names-and-headings/name-heading-title-multi-part-name-kept]

隙間の U+2028 と U+2029 は、語の前のものと同じに、
空白 1 つに印字します（[行区切り](./sequence.ja.md#行区切り)）。

[test: agentflow: U+2028 after the flow word]
[test: agentflow: U+2029 after the connector word]

明示的なタイトルの前にある空白だけの名前は、書かれた文字を保ちます。
除くと、必要な名前がなくなるためです。

[fixture: names-and-headings/whitespace-name-before-title]

それ以外は、名前の最初の断片から最後の断片までの原文を保ちます。
引用形式の空白、消される`click`、空の説明・文字列・markdown・call、
その間の隙間と後続行の桁位置も含みます。
MermaidがIDから消す場合も、これらは名前の一部です。
名前の padding は、書かれたまま残します。
padding だけが違う名前の 2 つの flow は、名前を同じに書いた 2 つとは、
対象にするどの版でも、どちらの配置でも違うように描かれるからです。
`flow " F " tail` と `flow "F" tail`、
`flow "F  G" tail` と `flow "F G" tail` がその例です。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
flowchartとは異なり、この`click`を拒否せず、endの後のLFを名前に取りません。
connectorにも名前がありますが、閉じる`end`はありません。

[fixture: names-and-headings/name-collapse-unsafe]
[fixture: names-and-headings/name-click-reindent-unsafe]
[fixture: names-and-headings/name-quoted-tail]
[fixture: names-and-headings/name-whitespace-only]
[fixture: names-and-headings/directive-after-erased-string]

名前をclickのIDとして読んだ後は、空白1文字だけでその読みを終えます。
そのタブや LF も含めて保ちます。
click の id として読む名前の行末で削除すると、対象にするすべての版で、
どちらの配置でも図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
flow のタイトルの前で削除すると、対象にするどの版でも、
既定の配置 `elk` では図が変わり、配置 `dagre` では変更後の形が拒否されます。
connector のタイトルの前で削除すると、対象にするどの版でも、
どちらの配置でも図が変わります。
データの前では、対象にするどの版も、どちらの配置でも変更後の形を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
後続の文の前では、改行になる `;` の後に文が続く場合も含め、
削除すると対象にするすべての版で、どちらの配置でも図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
後ろに空白、改行、区切りだけが続く空白やタブは落とします。
その文字のない EOF と同じく、テキストが id を終わらせ、Db も図も同じだからです。
click の id の後ろが空白、改行、区切りだけなら、
読みを終える空白やタブは行末の空白なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が落とします。
行の規則が無視する `;` は、この判断では後続のテキストになりません。

[fixture: names-and-headings/click-exit-before-ignored-semicolon]
[fixture: names-and-headings/name-exit-space-before-statement-kept]
[fixture: names-and-headings/name-exit-space-before-separator-statement-kept]
[fixture: names-and-headings/name-exit-space-before-blank-end-dropped]

追加の空白は次の名前の断片です。
空の文字列と空のmarkdown文字列も、この終了文字を消しません。
消される形と後続の名前の文字の間に空白がすでにあれば、
clickの読みは終わっているので、名前の後のLFを取り込んで空行を足しません。
connectorの名前では、消される空文字列に直続する文字が`;`で始まることもあります。
そのclickの読みをLFで終える場合は、文を区切るLFの前にそのLFも保ちます。
除くと後続文が名前に結合され、拒否され得るためです。

[fixture: names-and-headings/connector-empty-string-adjacent-semicolon-exit]
[fixture: names-and-headings/connector-empty-string-adjacent-text-exit]
[fixture: names-and-headings/click-empty-string-lf-body]
[fixture: names-and-headings/click-empty-markdown-eof-tab]
[fixture: names-and-headings/directive-before-click-exit]
[fixture: names-and-headings/empty-string-before-name-space]
[fixture: names-and-headings/empty-string-before-name-lf]
[test: agentflow: empty-string-before-name-ls-flow]
[test: agentflow: empty-string-before-name-ls-connector]
[fixture: names-and-headings/click-empty-markdown-connector-tab]
[fixture: names-and-headings/click-empty-markdown-lf-body]
[fixture: names-and-headings/click-empty-markdown-space-semicolon]
[fixture: names-and-headings/click-empty-string-connector-tab]
[fixture: names-and-headings/click-empty-string-eof-tab]
[fixture: names-and-headings/click-empty-string-space-semicolon]
[fixture: names-and-headings/name-exit-lf-empty-line]
[fixture: names-and-headings/name-exit-lf-semicolon]
[fixture: names-and-headings/name-exit-tab-eof]
[fixture: names-and-headings/name-ordinary-fragment-blank]
[fixture: names-and-headings/name-click-exit-before-data-tab]
[fixture: names-and-headings/name-click-exit-connector]
[fixture: names-and-headings/name-click-exit-before-title-tab]

click の ID として読む名前が、終了文字なしで EOF に達するときは、
名前の本文を書かれたとおりに保ちます。
加えるのは [末尾の改行](#final-newline) の末尾の LF だけです。
EOF に達する click の id に加える LF は、
Prettier が末尾に置く 1 つの改行であり、空行は足しません。

[fixture: names-and-headings/name-click-exit-eof]

閉じていないディレクティブが取る空白は、click の ID を読む前に取り除かれるので、
終了文字にはならず、EOF では落とせます。

[test: agentflow: click id before taken EOF whitespace]

clickのIDの読みを終える文字の後の通常の空行は、空行に従います。

[fixture: names-and-headings/name-exit-lf-empty-line]
[fixture: names-and-headings/name-ordinary-fragment-blank]

区切りの`;`を改行に変えるときは、空の説明ブロックの後で名前を終える、
空白だけの断片を落とします。
`;`の前の空白は名前の文字ですが、印字するLFの前では名前でないためです。
空の説明ブロックの後で名前を終える空白だけの断片は、
`;` が改行になると行末の空白になるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブだけのものを落とします。
行の保持によってセミコロンが同じ行に残る場合は保ちます。

[fixture: names-and-headings/empty-description-kept-separator]

flowとconnectorの名前、空白、タブ、空白の連続、LFが続く区切りと、
区切りの連続に適用します。

[fixture: names-and-headings/empty-description-space-flow]
[fixture: names-and-headings/empty-description-tab-flow]
[fixture: names-and-headings/empty-description-two-spaces-flow]
[fixture: names-and-headings/empty-description-separator-lf]
[fixture: names-and-headings/empty-description-separated-semicolons]
[fixture: names-and-headings/empty-description-space-connector]
[fixture: names-and-headings/empty-description-tab-connector]
[fixture: names-and-headings/empty-description-two-spaces-connector]

複数の部分からなる名前で、最後の部分が引用符で囲まれていない空白だけなら、
空の説明ブロック以外の部分の後でも同じように落とします。
U+00A0 や U+2028 を含んでいても同じです。
どちらも、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、扱わない文字です。
`connector I ""`、U+00A0、`;`、`%% c` の並びは `connector I "" %% c` と印字し、
mermaid.js は書いた形と同じ図を描きます。
`click ""` と改行の後の U+00A0 のように、
その部分が名前のただ 1 つのテキストであるときは、`;` が消える所では残します。
mermaid.js はテキストのない名前を拒否するためです。
空白だけの文字列や Markdown 文字列も残します。
どちらが残る場合も、落とす `;` の前のスペースとタブは、
ほかの名前と同じようにコメントが取ります。
`connector """ "` の後にスペース 2 つ、`;`、`%% c` を続けた入力は、
`connector """ " %% c` と印字します。

[test: agentflow: last U+00A0 part, other text in the name]
[test: agentflow: last U+00A0 part before a semicolon and a comment]
[test: agentflow: last U+2028 part before a semicolon and a comment]
[test: agentflow: U+00A0 as the only text after a click id]
[test: agentflow: U+00A0 after a click id, then a directive]
[test: agentflow: U+00A0 after a click id, other text too]
[test: agentflow: blank string before spaces, a semicolon and a comment]
[test: agentflow: U+00A0 and spaces as the only text before a semicolon]

入力（エスケープ表記）: `"agentflow-beta TB\nflow F accDescr {} ;A\nend"`。

[fixture: names-and-headings/empty-description-space-flow]

出力
([names-and-headings/empty-description-space-flow-output.mmd](../tests/fixtures/agentflow/names-and-headings/empty-description-space-flow-output.mmd)):

```mmd
agentflow-beta TB
  flow F accDescr {}
    A
  end
```

### Single space gaps

`style`、`classDef`、`class`、`linkStyle`、click の文では、キーワードの後、
スタイルの前、class の値や interpolate 名の前、
ツールチップや target の前の隙間に、文法は空白をちょうど 1 文字だけ取り、
トークンを期待する場所に 2 文字あると拒否されることがあります。
こうした文の 2 つの語や記号の間の隙間全体がタブのときは、空白 1 つに印字します。
`class` と `A` の間のタブは `class A c` になります。
ディレクティブの脇のタブは、そういう隙間ではありません。
これは [規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
flowchart は同じ隙間に空白を 1 つ印字します。
数える版はすべて、どちらの文字でも同じ図、同じリンク、
同じツールチップを描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: single-space-gaps/classdef-first-tab]
[fixture: single-space-gaps/tab-gaps-spaced]
[fixture: single-space-gaps/link-style-tab-gaps-spaced]

その 1 文字の後、`style`、`classDef`、
`linkStyle` の最初のスタイルの前にある空白は、そのスタイルの文字です。
そこの空白とタブは落とします。
`style A  fill:red` は `style A fill: red` になります（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)を参照）。
番号つきの `linkStyle` の最初のスタイルを始める `fill` の前と、
テキストが見た目を `handDrawn` にするときは、
どの `linkStyle` でも最初のスタイルを始める `stroke:` の前でも、残します。
数える版はすべて、`linkStyle 0  fill:red` を空白 1 つの形と違う図に描き、
`linkStyle 0  stroke:red` は、
その見た目のときに違う図に描くからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: single-space-gaps/style-first-spaces]
[fixture: single-space-gaps/linkstyle-first-spaces]
[fixture: single-space-gaps/link-style-space-before-first-fill-and-stroke]
[fixture: single-space-gaps/link-style-space-before-first-fill-and-stroke-hand-drawn-kept]

最初のスタイルの前のディレクティブは、
[flowchart](./flowchart.ja.md#トークンの間の空白)と同じに、
両側に空白を 1 つ置きます。
`style A %%{init: {}}%%fill:red` は `style A %%{init: {}}%% fill: red`
になります。
数える版はすべて、同じ図を描きます。
これは [規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
`linkStyle` のそういう `fill` や `stroke:` の前では、空白を足しません。
`linkStyle 0 %%{init: {}}%%fill :red` は `linkStyle 0 %%{init: {}}%%fill: red`
と印字します。

[fixture: single-space-gaps/style-directive-gap]
[fixture: single-space-gaps/style-directive-before-the-styles-spaced]
[fixture: single-space-gaps/link-style-directive-before-the-styles-spaced]

空のスタイルリスト項目、classDef のエスケープしたコンマ、
スタイルの順序と反復は、書かれたまま残します。
`style` のリスト、`classDef` のリスト、番号付き `linkStyle` のリスト、
または `linkStyle default` のリストの中で、
同じ性質を指定する 2 つのスタイルを入れ替えると、図が変わります。
各スタイルの、キーのコロンの前に、空白を置かず、値が空でなければ、
後ろに空白を 1 つ置きます。
コロンはスタイルに値を与えるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
前を詰めて後ろに空白 1 つを置きます。
Prettier は CSS の `fill :#f00` を `fill: #f00;` と印字します。
スタイルの間の `,` の前に空白を置かず、後ろに空白を 1 つ置きます。
`style A fill :#f00,stroke:  #333` は、
`style A fill: #f00, stroke: #333` になります。
これは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
コンマの脇の空白とタブに与える形です。
Prettier は `f(a,b)` を `f(a, b);` と印字します。
`classDef` と `linkStyle` で文字列が囲む `,` と、
閉じていないコメントが囲む `,` は例外で、
前後の空白を書かれたまま残します（下を参照）。

[fixture: single-space-gaps/style-colon-spaced]
[fixture: single-space-gaps/same-property-style-list]
[fixture: single-space-gaps/same-property-classdef-list]
[fixture: single-space-gaps/same-property-link-style-list]
[fixture: single-space-gaps/same-property-link-style-default-list]

スタイルのキーのコロンは、バックスラッシュがエスケープせず、
文字列にもコメントにも含まれない最初の `:` です。
CSS は `\:` を名前の 1 文字として読み、キーのコロンとは読まず、
文字列の文字は値の文字として読み、コメントの文字は宣言の一部ではないからです。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
`classDef c fill\:red:blue` は、`classDef c fill\:red: blue` に、
`classDef k /*a:b*/fill:red` は、`classDef k /*a:b*/fill: red` に、
`classDef k font-family:'a','c  :  d'` は、
`classDef k font-family: 'a', 'c  :  d'` になります。
Prettier は、CSS の文字列の中の `:` を書かれたまま印字します。
閉じていない文字列は、CSS の読み方でスタイルの残りを含みます。
`style A font-family:'a  :  b` は `style A font-family: 'a  :  b` になります。
`classDef k font-family:'a  :  b` は `classDef k font-family: 'a  :  b`
になります。
閉じていない文字列の形は、空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、
閉じていない文字列を構文エラーにするので（CSS の `a { font-family: 'a:b }`）、
その形は印字しません。
同じ文字列を閉じたものでは、
`:` の前後の空白を書かれたまま印字します（`'a  :  b'` はそのままです）。
そのため、文字列を閉じても、中の `:` の前後の空白は変わりません。
単一引用符で始まる閉じていない文字列を持つ `linkStyle` と、
キーの `:` の直後にある単一引用符で始まる閉じていない文字列を持つ `classDef`
は、文字列の `:` をキーのコロンとして印字した形（`linkStyle 0 'a: b`、
`classDef k font-family:'a: b`）と、
対象にするどの版でも違って描かれます（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照）。

[fixture: single-space-gaps/class-def-colon-escaped-kept]
[fixture: single-space-gaps/class-def-colon-in-comment-kept]
[fixture: single-space-gaps/style-colon-in-string-kept]
[fixture: single-space-gaps/style-colon-in-open-string-kept]
[fixture: single-space-gaps/class-def-colon-in-open-string-after-key-kept]
[fixture: single-space-gaps/link-style-colon-in-open-string-after-value-kept]

スタイルの語と語の間の空白とタブの連続は、空白 1 つで印字し、
語と語の間に空白があるかどうかは、書かれたまま残します。
一重引用符の文字列の中と閉じていないコメントの中の連続と、
バックスラッシュの後ろのエスケープは残します。
エスケープは、16 進数字とその直後の空白かタブ 1 文字、
または 16 進数字が続かないときの次の 1 文字です。
語と語の間の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
スタイルの語は続けて並ぶ値で、
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。

[fixture: single-space-gaps/style-words-run-spaced]
[fixture: single-space-gaps/style-string-runs-kept]
[fixture: single-space-gaps/style-hex-escape-run-spaced]

閉じていないコメントの中の `,` はコメントの文字なので、`style`、`classDef`、
`linkStyle`（番号を指定した形でも `default` でも）で、
前後の空白とタブを書かれたまま残します。
`style A fill:red /* a ,  b` は `style A fill: red /* a ,  b` と印字します。
コメントの前の `,` は、ほかの `,` と同じ形で印字します。
`style C fill:red,stroke:blue /* a ,  b ,  c` は、
`style C fill: red, stroke: blue /* a ,  b ,  c` と印字します。
この形は、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて与えます。
Prettier は CSS のコメントの文字を書かれたまま印字し、
CSS は閉じていないコメントをスタイルシートの終わりまで読むからです。
文を終わらせる `;` は、ここでも文を終わらせます。
`style B fill:red /* a ,  b;` は `style B fill: red /* a ,  b` と印字します。

[fixture: single-space-gaps/style-comma-in-unclosed-comment-kept]
[fixture: single-space-gaps/comma-in-unclosed-comment-tab-kept]
[fixture: single-space-gaps/link-style-default-unclosed-string-and-comment-semicolon-kept]

一重引用符の文字列が囲む `,` は、その文字列の文字なので、
前後の空白は書かれたまま残します。
`classDef k content:'a ,  b'` は、`classDef k content: 'a ,  b'` と印字します。
これは、`classDef` と `linkStyle` に当てはまります。
mermaid.js は、そのような `,` を、リンクの `style` 属性では `;` として、
`classDef` のスタイルシートでは ` !important;` として描き、
その前後の空白は書かれたまま残します。
そのため、もう一方の形の `classDef k content: 'a, b'` は、
対象にする版のすべてで文字列を違って描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
`style` は、対象にする版のすべてで両方の形を同じに描くので、
ほかの `,` と同じ形で印字します。
`style A content:'a ,  b'` は、
`style A content: 'a, b'` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: single-space-gaps/class-def-string-comma-kept]
[fixture: single-space-gaps/link-style-string-comma-kept]
[fixture: single-space-gaps/link-style-default-string-comma-kept]
[fixture: single-space-gaps/style-string-comma-spaced]

これらの文では、文字列は、次の `'` で終わります。
その `'` は、バックスラッシュが打ち消していないものです。
閉じていない文字列は、スタイルの末尾まで続きます。
文字列の終わりの前にある `,` はその文字列の文字なので、書かれたまま残します。
`classDef k content:'a\',  b'` と `classDef k content:'a ,  b ,  c'` が、
その例です。
閉じていない `classDef k content: 'a ,  b` も、書かれたまま残します。
文字列の終わりの後ろにある `,` は、ほかの `,` と同じ形で印字します。
`classDef k content:'a\\',  b:c` では、
バックスラッシュ 2 つと引用符が文字列を終わらせるので、
`classDef k content: 'a\\', b: c` と印字します。
`classDef k opacity  :  1 ,  content:'a ,  b' ,  stroke-width  :  1` は、
`classDef k opacity: 1, content: 'a ,  b', stroke-width: 1` と印字します。
文字列の終わりの後ろにある空白とタブの連なりは、
スタイルの 2 つの語の間にあるので、ほかの語の間の連なりと同じく、
空白 1 つで印字します。
`classDef k content:'a ,  b'   x   y` は、
`classDef k content: 'a ,  b' x y` と、
`style A content:'a ,  b'   x   y` は `style A content: 'a, b' x y`
と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
その `style` でも、`,` から離れた文字列の中の空白とタブの連なりは、
ほかの文字列の中の連なりと同じく、
書かれたまま残します（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照）。
`style A content:'a ,  b   c'   x   y` は、
`style A content: 'a, b   c' x y` と印字します。
文を終わらせる `;`、最後のスタイルの後ろのコメント、
同じ行で `;` の後ろに続く文は、文字列の一部ではありません。
閉じていない文字列の後ろの `;` も、`style`、`classDef`、
`linkStyle`（番号を指定した形でも `default` でも）で文を終わらせます。
`classDef k content:'a ,  b';` は `classDef k content: 'a ,  b'` と、
`classDef k content:'a ,  b' %% c` は `classDef k content: 'a ,  b' %% c`
と印字します。
文字列の中やスタイルの間にあるディレクティブは、
文を書かれたまま残す理由になりません。
`classDef k content:'a %%{init: {}}%% ,  b'` は
`classDef k content: 'a %%{init: {}}%% ,  b'` と印字します。

[fixture: single-space-gaps/string-end-kept]
[fixture: single-space-gaps/string-unclosed-kept]
[fixture: single-space-gaps/string-end-spaced]
[fixture: single-space-gaps/comma-outside-string-spaced]
[fixture: single-space-gaps/string-run-after-spaced]
[fixture: single-space-gaps/string-comma-semicolon-and-comment-kept]
[fixture: single-space-gaps/string-comma-directive-kept]
[fixture: single-space-gaps/style-string-run-after-spaced]
[fixture: single-space-gaps/style-link-style-string-unclosed-kept]
[fixture: single-space-gaps/style-string-run-after-comma-kept]
[fixture: single-space-gaps/link-style-default-unclosed-string-and-comment-semicolon-kept]

番号を指定した `linkStyle` では、`fill` で始まるスタイルの前の `,` の後ろに、
空白があるかないかを保ち、空白の連続は空白 1 つにします。
mermaid.js は先頭だけを読むので、`fill-opacity` も含みます。
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
のとおり、mermaid.js は、`fill` で始まるリンクのスタイルがなければ、
`fill:none` を加えるので、`fill` の前の `,` の後ろに空白を足すと、
図が変わることがあります。
その `,` の後ろに空白がある場合は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて空白 1 つを与えます。

[fixture: single-space-gaps/link-style-fill-after-comma-kept]
[fixture: single-space-gaps/link-style-fill-opacity-after-comma-kept]

テキストが look を `handDrawn` にするときは、
番号か `default` を指定した `linkStyle` で、`stroke:` で始まるスタイルも、
前に空白があるかないかを保ちます。
その見た目では、その前に空白を足すと、
対象にするどの版でも SVG が変わるからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
整形ツールが設定を読み落とすかもしれないテキスト（読み込めない frontmatter、
または `%%}%%` を含む行）は、その見た目にするものとして扱います。

[fixture: single-space-gaps/link-style-stroke-after-comma-spaced]
[fixture: single-space-gaps/link-style-stroke-after-comma-hand-drawn-kept]
[fixture: single-space-gaps/link-style-stroke-after-comma-unloaded-frontmatter-kept]
[fixture: single-space-gaps/link-style-stroke-after-comma-removed-line-kept]

この文のほかのスタイルと `linkStyle default` は、1 つの形で印字します。
Prettier は、コンマの前に空白を置かず、後ろに空白を 1 つ置きます。
通常のリンクのスタイルの間の `,` も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
脇の空白とタブに同じ形を与えます。
`classDef` と `linkStyle` で文字列が囲む `,` と、
閉じていないコメントが囲む `,` は、この形ではなく、
前後の空白を書かれたまま残します（上を参照）。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
リンクにも適用される `linkStyle` と `classDef` では、
`stroke` で終わる名前と `:` の間の空白の有無を保ち、
空白の連続は空白 1 つにします。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

`:` の前の空白 1 つは後ろの空白 1 つとそろい、
`stroke   : red` の長い空白の連続はどの列もそろえません。
`:` の前の幅が同じ連続する行（`classDef c stroke   : red` と
`classDef d stroke   : blue`）では、
空白 1 つでも `:` は 1 つの列にそろっているので、
長い空白の連続は幅を足すだけで、何もそろえません。
`:` の前の幅が違う行で、
長い空白の連続が `:` を 1 つの列にそろえるとき（`classDef c stroke   : red` と
`classDef dd stroke  : blue`）、空白 1 つを印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
空白とタブで `:` の列をそろえる形を与えません。
Prettier は CSS の `a   : b` を `a: b` と印字します。

[fixture: single-space-gaps/stroke-colon-gap-run]
[fixture: single-space-gaps/stroke-colon-gap-run-same-width]
[fixture: single-space-gaps/stroke-colon-gap-run-aligned]
[fixture: single-space-gaps/link-style-stroke-before-colon-kept]
[fixture: single-space-gaps/class-def-stroke-before-colon-kept]

`style` はノードに適用され、1 つの形で印字します。
Prettier は、コンマの前に空白を置かず、後ろに空白を 1 つ置きます。
ノードのスタイルの間の `,` も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
脇の空白とタブに同じ形を与えます。
閉じていないコメントが囲む `,` は、この形ではありません（上を参照）。

[fixture: single-space-gaps/style-stroke-before-colon-spaced]

`style` のスタイルの末尾のバックスラッシュの後の空白は読まれません。
その後の `,` の前には、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
コンマの前の空白とタブに与えるとおり、
空白を置きません（Prettier は `f(a,b)` を `f(a, b);` と印字します）。

[fixture: single-space-gaps/style-backslash-space-dropped]

[flowchart](./flowchart.ja.md#トークンの間の空白)と同じく、
文字列とコメントの外で、`linkStyle` のスタイルのうち、`stroke:` と、
空白かタブ 1 つ以上で終わるものは、
スタイルの中で `stroke:` がどこにあっても（`x\:stroke: ` と `x: stroke: ` も）、
そこに空白を 1 つ残します。

[fixture: single-space-gaps/link-style-blank-stroke-value-one-space]
[fixture: single-space-gaps/link-style-blank-stroke-value-escaped-colon-one-space]
[fixture: single-space-gaps/link-style-blank-stroke-value-after-colon-one-space]
[fixture: single-space-gaps/link-style-blank-stroke-value-run-at-end-one-space]
[fixture: single-space-gaps/link-style-blank-stroke-value-in-string-kept]

[flowchart](./flowchart.ja.md#トークンの間の空白)と同じく、
バックスラッシュで終わる `linkStyle` のスタイルは、
その後に空白があるかないかを保ち、空白の連続は最初の 1 文字にします。

[fixture: single-space-gaps/link-style-backslash-space-kept]

`classDef` では、バックスラッシュの後の `,` はスタイルの一部です。
バックスラッシュと `,` の間の空白は、除くと、
対象にするどの版でも図が変わるので残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`style` と `linkStyle` では、`,` は前に何があってもスタイルを終えます。
バックスラッシュの後で `:` の前にある空白も残します。
その空白の後ろの空白は、
[flowchart](./flowchart.ja.md#トークンの間の空白)と同じく除きます。
残る空白は、コロンの横の空白ではありません。
CSS はバックスラッシュの後の文字を、名前の文字として読むからです。

[fixture: single-space-gaps/style-escaped-space-before-comma]
[fixture: single-space-gaps/style-backslash-before-comma]
[fixture: single-space-gaps/style-colon-escaped-space-kept]
[fixture: single-space-gaps/style-colon-escaped-space-run-dropped]

同じく、16 進のエスケープの数字の後ろで `:` の前にある最初の空白も残し、
その後ろの空白は、
[flowchart](./flowchart.ja.md#トークンの間の空白)と同じく除きます。
`classDef k fil\6c   :red` は `classDef k fil\6c : red` と印字します。

[fixture: single-space-gaps/class-def-colon-hex-escape-space-kept]
[fixture: single-space-gaps/style-colon-hex-escape-space-kept]

最後のスタイルの終わりより前にコメントがある文、
スタイルを始める `,` とその `:` の間に、
周りが空白とタブだけのディレクティブがある文、空白だけのスタイルがある文、
スタイルにディレクティブの外の改行か U+2028・U+2029 があるか、
行に保つ `;` がある文は、スタイルを書かれたままにします。
文の中のほかのディレクティブは、スタイルを書かれたまま残す理由になりません。
ディレクティブはその場に残し、mermaid.js はそれを除いてスタイルを読むので、
隙間は整えて印字します。
ただし、ディレクティブが名前を終わらせる所、`:` に接する所、値を始める所では、
`:` の周りの空白を書かれたまま残します。
2 つのスタイルの間の `,` に接するディレクティブはそこに残し、その両側の隙間は、
ディレクティブがないときと同じに印字します。
`style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` は
`style A fill: #f00%%{x}%%, %%{y}%% stroke: #333` と印字します。
ディレクティブの中の `,` は、スタイルを区切りません。
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` は
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue` と印字します。
最後のスタイルの後ろのコメントやディレクティブは文の一部ではなく、
文は普通に整形します（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照）。

[fixture: single-space-gaps/classdef-first-tab]
[fixture: single-space-gaps/style-comment-and-directive-after-last-style-formatted]
[fixture: single-space-gaps/linkstyle-first-spaces]
[fixture: single-space-gaps/style-first-spaces]
[fixture: single-space-gaps/styles-inner-gaps]
[fixture: single-space-gaps/style-comma-before-dropped]
[fixture: single-space-gaps/style-comma-beside-directive]
[test: agentflow: U+2028 before the comma of a style statement]

`:` で始まるスタイルも、ほかのスタイルと同じく、`:` の後ろに空白を 1 つ置き、
語と語の間の連続は空白 1 つで印字します。
Prettier は、CSS のコロンの後ろに空白を 1 つ置くので、
`:` で始まるスタイルのコロンの後ろも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて同じ形を与えます。
語と語の間の空白 1 つも、上と同じく規則 1 が、空白とタブについて与えます。

`style A :  red   x` は `style A : red x` と印字します。

[fixture: single-space-gaps/style-colon-first-run-spaced]

`style A ::b` のように `::` で始まるスタイルでは、
最初の `:` が空の名前のコロンで、`:b` がその値なので、
`style A : :b` と印字します。
`style A :` のように最初の `:` の後ろに何もないときは、後ろに空白を足しません。

[fixture: single-space-gaps/style-colon-at-start-forms]

`,` の後の、`:` で始まるスタイルも、同じ形で印字します。
`,` の前には空白を置かず、後ろに空白を 1 つ置き、値が空でなければ、
`:` の後ろにも空白を 1 つ置きます。
空白とタブについては、上のとおり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`style A fill:red,:b` と `style A fill:red ,  :  b` は、
`style A fill: red, : b` と印字します。
`style A fill:red,::b` では、最初の `:` が空の名前のコロンで、
`:b` がその値なので、`style A fill: red, : :b` と印字します。
`style A fill:red,:` のように `:` の後ろに何もないときは、
後ろに空白を足しません。
`linkStyle` も同じで、
`linkStyle 0 fill:red,:b` は `linkStyle 0 fill: red, : b` と印字します。
`,` と `:` の間に、周りが空白とタブだけのディレクティブがあれば、
文のスタイルを書かれたまま残します。

[fixture: single-space-gaps/style-colon-after-comma-touching]
[fixture: single-space-gaps/style-colon-after-comma-spaced]
[fixture: single-space-gaps/style-colon-after-comma-empty-value-and-double-colon]
[fixture: single-space-gaps/style-colon-after-comma-directive-kept]

linkStyleの後とinterpolate名の前のタブは、それぞれ文法が要求する空白1文字で、
どちらも空白 1 つに印字します（詳しくは [Single space gaps](#single-space-gaps)
を参照）。

[fixture: single-space-gaps/linkstyle-required-tab]
[fixture: single-space-gaps/interpolate-required-tab]

`class`、`click`、`linkStyle` の文の `,` は、後ろに空白を置かず、
書かれたまま残します。
対象にする版の mermaid.js のすべてが、
`class A, B c` や `class A, , B c` のような空白のある形を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`classDef` の名前の間の `,` の後ろに空白を置くと、
その後ろの名前がスタイルに移ります。
たとえば `classDef a, b fill:red` は、`a` にスタイル `b fill:red` を付けます。
そのため、
この名前も書かれたまま残します（詳しくは
[コンマで区切る一覧](./compatibility.ja.md#コンマで区切る一覧) を参照）。

[fixture: single-space-gaps/comma-lists-without-space-kept]

入力（エスケープ表記）: `"agentflow-beta TB\nA\nclass\tA\tc\n"`。

[fixture: single-space-gaps/class-required-tab]

出力
([single-space-gaps/class-required-tab-output.mmd](../tests/fixtures/agentflow/single-space-gaps/class-required-tab-output.mmd)):

```mmd
agentflow-beta TB
  A
  class A c
```

### Arrows

矢印の外側に空白1つずつを置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
2 つのものの間のほかの記号の脇の空白とタブに与える形です（Prettier は `x = a+b`
を `x = a + b;` と印字します）。
辺IDは@と矢印に接します。
矢印や辺IDの横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
矢印は、mermaid.js の文書の例が書く長さの `-->`、`--x`、
`-.-` で印字します（[規則 3](./printed-form.ja.md#3-綴り)）。
配置がリンクの長さを読まないところでは、延長形も同じ図になります。
長さを読む配置を選ぶテキストでは、
数を保ちます（詳しくは [矢印の長さ](./compatibility.ja.md#矢印の長さ)）。
agentflowの矢印は`-->`、`--x`、`-.-`とその延長形だけです。
参照辺の長さはドット数です。
後続のxは頂点の文字になり、未対応の矢印を補いません。

[fixture: arrows/arrow-cap-spelling]
[fixture: arrows/arrow-length-change-shortened]
[fixture: arrows/arrow-lengths-long-label-between-pipes]
[fixture: arrows/arrow-lengths] [fixture: arrows/edge-id]
[fixture: arrows/marker-letter-vertex] [fixture: arrows/three-kinds]
[fixture: arrows/directive-beside-arrow]

データブロックの後の辺IDは、ブロックに接します。
vertex 文は、矢印が読む空白を除き、データブロックの後に空白を取りません。
そのため`A@{ shape: rect }e1@-->B`は受理され、
`A@{ shape: rect } e1@-->B`は拒否されます。
ブロックと辺IDの間のディレクティブや、行の規則が無視する `;` は、
ブロックと辺IDの両方に接します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は 2
つの単位の間のディレクティブの両側に空白を与えますが、対象にするどの版も、
ここではその形を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`A@{ shape: rect }%%{x}%%e1@-->B` は `A@{ shape: rect }%%{x}%%e1@--> B`
と印字し、`A@{ shape: rect };e1@-->B` の `;` もブロックと辺IDに接したままです。

[fixture: arrows/edge-id-after-data-block-touches]
[fixture: arrows/edge-id-after-data-block-directive]
[fixture: arrows/edge-id-after-data-block-semicolon]

矢印の始まりと同じ形の辺IDは、前の形かデータブロックに接します。
たとえば`A["x"]--a@-->B`です。
agentflowでは、`--`、`-.-`、`-..-`で始まる辺IDがそれに当たります。
`x--a`、`==a`、`-.a`、`.-a`のような辺IDは、空白の後でも同じに読まれるので、
前に空白を1つ置きます。
`A["x"]--a@-->B` は接触を保ちます。
対象にする版の mermaid.js のすべてが、
空白のある `A["x"] --a@-->B` を違って描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: arrows/edge-id-arrow-like-kept-attached]
[fixture: arrows/edge-id-not-arrow-like-gets-one-space]

入力（エスケープ表記）: `"agentflow-beta TB\nA--xB"`。

[fixture: arrows/arrow-kind-change-unsafe]

出力
([arrows/arrow-kind-change-unsafe-output.mmd](../tests/fixtures/agentflow/arrows/arrow-kind-change-unsafe-output.mmd)):

```mmd
agentflow-beta TB
  A --x B
```

### Edge labels

[辺のラベルの書き方](./flowchart.ja.md#辺のラベルの書き方)と
[矢印の前後の空白](./flowchart.ja.md#矢印の前後の空白)を同じ理由で再利用します。
矢印 `-->` または `--x` の通常のテキスト（ASCII の英字、数字、空白、`_`、`,`、
`?`、`!`、`%%`）のラベルは、引用符を外す文字列として書いたものも含め、
2 つの矢印の間に印字します。
mermaid.js の文書の例はこの形を 2 回使い、パイプの間の形は使わないためです。
（[リンクのラベル](./compatibility.ja.md#リンクのラベル)を参照）。
`A -->|x| B` は `A -- x --> B` と印字します。

[fixture: edge-labels/pipes-to-arrows]
[fixture: quotes/edge-labels-with-percent]

矢印との間をディレクティブが隔てるラベルも、同じように印字します。
2 本の矢印の間に書いたときと同じく、
ディレクティブはラベルを開く矢印と文字の間に置くので、
`A -->%%{x}%%|text| B` は `A -- %%{x}%% text --> B` と印字します。

[fixture: edge-labels/pipes-to-arrows-after-directive]
[fixture: edge-labels/pipes-to-arrows-after-directive-quoted]
[fixture: edge-labels/pipes-to-arrows-after-directive-two]
[fixture: edge-labels/pipes-to-arrows-after-directive-cross]
[fixture: edge-labels/pipes-to-arrows-after-directive-over-lines]

行が書かれたまま印字される場合は、リンクも書かれたまま残します。
mermaid.js の行の規則がリンクの中を読む場合も同じです。
詳しくは [セミコロン](./flowchart.ja.md#セミコロン) を参照してください。
これらの場合には、ディレクティブの横に空白を置きません。
接した矢印、ディレクティブ、文字を、
mermaid.js が別の矢印と読むことがあるからです（`--%%{init: {}}%%x` を `--x`
と読むなど）。
矢印と `|` の間の改行が保たれる場合と、
矢印と `|` の間に U+2028 か U+2029
がある場合（閉じていないディレクティブが取り込むものも）も同じです。

[fixture: edge-labels/pipes-to-arrows-after-directive-written-line-kept]
[fixture: edge-labels/pipes-to-arrows-after-directive-line-rule-kept]
[fixture: edge-labels/pipes-to-arrows-after-directive-line-rule-semicolon-kept]
[fixture: edge-labels/pipes-to-arrows-after-directive-break-kept]
[fixture: edge-labels/pipes-to-arrows-after-directive-break-before-pipe-kept]
[test: agentflow label between pipes with U+2028 before a directive]
[test: agentflow label between pipes with U+2028 in an unclosed directive]

2 つの形では空白の位置が違うので、ディレクティブのないラベルも、
2 本の矢印の間に書くと行の規則が無視する `;`
が変わる場合はパイプの間のままにします。
`A["style:"]-->|text|B["#x;"]` は書かれたまま残ります。

[fixture: edge-labels/pipes-to-arrows-line-rule-kept]
[fixture: edge-labels/pipes-to-arrows-line-rule-same-reading]
[fixture: edge-labels/pipes-to-arrows-line-rule-two-links]

複数行に書いた文は、印字でつなぐ行だけをつないで比べます。
文字列の中の改行は残るので、`A["style:#x`、改行、
`style:"]-->|text|B["#65;"]` は書かれたまま残ります。
書いたまま印字する文でも、
ラベルの書き方を変えると行の規則が無視する `;` が変わる所では、
リンクは残ります。
例は、タブで字下げするときの、複数行のデータブロックを持つ文です。

[fixture: edge-labels/pipes-to-arrows-value-line-break-kept]
[fixture: edge-labels/pipes-to-arrows-markdown-value-line-break-kept]
[fixture: edge-labels/pipes-to-arrows-statement-as-written-kept]
[fixture: edge-labels/pipes-to-arrows-statement-as-written-same-reading]
[fixture: edge-labels/pipes-to-arrows-after-unclosed-directive-line]

ほかのラベルは、書かれたパイプ形式か分割形式を保ちます。
分割形式のテキストはパイプを含められ、空白だけのラベルは、
対象にするどの版でも矢印の間では拒否され、
2 つの矢印の間にラベルを置ける矢印は `-->` と `--x` だけだからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: edge-labels/blank-pipe-label-kept]

パイプを矢印とラベルに接し、
分割した文字の外側と閉じパイプの後を空白1つにします。
分割形式があるのは通常辺と失敗辺だけです。
文字列とmarkdownの種類、後続の裸の文字、分割ラベル内のセミコロン、
パーセント文字と改行を保ちます。
別の文字列や参照辺の分割形式を補いません。
文字列と、それに続く裸の文字の間に空白を加えません。
mermaid.js がこの 2 つをつないで 1 つのラベルにするためです。
`A -- "first"second --> B` は `firstsecond` と描かれ、
`A -- "first" second --> B` は `first second` と描かれます。
mermaid.js は、分割ラベル内のセミコロンと改行を、
閉じ矢印までラベルの文字として読みます。
セミコロンを除いたり改行を空白に変えたりすると、Db の辺のテキストが変わるので、
どちらも書かれたままにします。

[corpus fixture: agentflow/lex-split-edge-semicolon-newline]

[fixture: edge-labels/edge-label-forms]
[fixture: edge-labels/split-pipe-content]
[fixture: edge-labels/split-string-text-kept]

パイプの間で引用符を保つ文字列は文字を保ち、パイプは矢印と引用符に接します。
`A  -->  |"(x  y)"|B` は `A -->|"(x  y)"| B` と印字します。
パイプが矢印に接する理由は、
[矢印の前後の空白](./flowchart.ja.md#矢印の前後の空白)と同じです。

[fixture: edge-labels/pipe-label-string-kept]

先頭より後に `/` を持ち、ほかは引用符のないラベルが持てる文字だけの、
パイプの間の文字列は、引用符を外して印字します。
形を決めるのは、
[引用符](#quotes)と同じく [規則 3](./printed-form.ja.md#3-綴り)です。
`A -->|"a/b"| B` は `A -->|a/b| B` と印字します。
そのようなラベルに `%%` があるときは引用符を残します。
引用符がないと、そのラベルは拒否されるからです。

[fixture: edge-labels/pipe-label-with-slash-unquoted]

閉じ引用符から離して書かれた閉じパイプも同じですが、
[引用符](#quotes)の条件では、
[規則 3](./printed-form.ja.md#3-綴り)が引用符なしのラベルを 2
つの矢印の間に印字し、文書のラベルの例は 2 つともその形で、
引用符付きのパイプ形式は使わないため、
`A-->|"x" |B` は `A -- x --> B` と印字します。

[fixture: edge-labels/pipe-string-closing-touches]
[test: agentflow: U+2028 between the closing quote and the `|` of an edge label]

パイプの間の辺のラベルがコメントで終わり、
コメントの改行の後に閉じパイプだけがある場合（`A -->|x  %% c`、改行、`| B`）、
ラベルはコメントの前で終わります。
コメントの前の空白文字の連なりは、空白、タブ、
仕様が空白と定めるほかの文字（改行しない空白、U+3000、U+2003、U+2028、
U+2029 を含みます）が 1 種類でも混ざっていても、空白 1 つにします。
その空白でコメントが方向の行になる場合は、
U+2028 と U+2029 を残します（[Direction](#direction)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
前のものに接するコメントの前にも空白 1 つを置きます。
閉じパイプは自分の行に、文の 1 行目の段に置きます（`A -->|x %% c` と `| B`）。
括弧を閉じる行に[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える段です。
コメントに `;` があるときは、その前の文字も同じに空白 1 つにして印字し、
頂点のラベルと同じに、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
`;` の後の空白とタブは落とします。
`A -->|x  %% c;` と空白 2 つ、改行、`| B` は、
`A -->|x %% c;` と `| B` と印字します。
コメントの改行の後もラベルが続く場合は、コメントの前の空白とタブが残ります。

[fixture: edge-labels/label-comment-ends-label]
[fixture: edge-labels/label-comment-semicolon-ends-label]
[fixture: edge-labels/label-comment-label-goes-on]
[test: agentflow: a no-break space before a comment that ends the label of an edge]
[test: agentflow: U+3000 before a comment that ends the label of an edge]
[test: agentflow: U+2003 before a comment that ends the label of an edge]
[test: agentflow: U+2028 before a comment that ends the label of an edge]
[test: agentflow: U+2029 before a comment that ends the label of an edge]
[test: agentflow: a tab before a comment that ends the label of an edge]
[test: agentflow: a no-break space before a comment with a semicolon that ends the label of an edge]
[test: agentflow: U+3000 before a comment with a semicolon that ends the label of an edge]
[test: agentflow: U+2003 before a comment with a semicolon that ends the label of an edge]
[test: agentflow: U+2028 before a comment with a semicolon that ends the label of an edge]
[test: agentflow: U+2029 before a comment with a semicolon that ends the label of an edge]
[test: agentflow: a tab before a comment with a semicolon that ends the label of an edge]
[test: agentflow: every whitespace character of the specification before a comment that ends the label of an edge]
[test: agentflow: every whitespace character of the specification before a comment with a semicolon that ends the label of an edge]
[test: agentflow: a run of different whitespace characters before a comment that ends the label of a vertex or of an edge]

入力（エスケープ表記）: `"agentflow-beta TB\nA --> |x| B"`。

[fixture: edge-labels/pipe-label-gap]

出力
([edge-labels/pipe-label-gap-output.mmd](../tests/fixtures/agentflow/edge-labels/pipe-label-gap-output.mmd)):

```mmd
agentflow-beta TB
  A -- x --> B
```

### Labels

Mermaidが捨てる通常の裸のラベルの外側空白を取り除きます。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が丸括弧と角括弧に与えるとおり、
括弧の内側に空白を置きません（Prettier は `f( a )` を `f(a);` と印字します）。
[ラベルの内側の空白](./flowchart.ja.md#ラベルの内側の空白)と同じく、
内部と引用形式・Markdown 形式のラベルの文字は保ち、空白とタブだけのラベルは、
空白 1 つに印字します。
引用符のラベルの中の空白の連なりも保ちます。
mermaid.js はそれを頂点のテキストに持ち、折り返すほど長いラベルは、
対象にするどの版も、
連なりを空白 1 つより広く描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
引用符のないままのラベルは、先頭のスラッシュ、逆スラッシュ、ダッシュ、引用符、
最初の語にある@によって別の構文になるときは、両端に空白1つを残します。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
斜辺の閉じ`?]`と`=]`の前には空白を足しません。
そのようなラベルは、コメント行の後か `|` の間にあり、
そこでは `A[ /x/]` は空白がないと別に読まれます。
引用符つきで印字するラベルは引用符の横に空白を置かず、
`A[ /x/ ]` は `A["/x/"]` と印字します。
agentflow のラベルコメントは、コメントの改行の後もラベルが続く場合、
直前の空白とタブがラベルの中身です（`A[before  %% c`、改行、
`after]` のテキストは `before  \nafter` です）。
そのため、この空白とタブも保ちます。
コメント、LF、後続行の桁位置も保ちます。
コメントの改行の後に閉じ括弧だけがある場合は、
ラベルはコメントの前で終わります（`A[x  %% c`、改行、`]` のテキストは、
Db で `x` です。空白の代わりに仕様が空白と定めるほかの文字、改行しない空白、
U+3000、U+2003、U+2028、U+2029 などがあっても同じです）。
コメントの前の空白文字の連なりは、1 種類の文字でも複数の文字でも、
空白 1 つにします。
その空白でコメントが方向の行になる場合は、
U+2028 と U+2029 を残します（[Direction](#direction)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
前のものに接するコメントの前にも空白 1 つを置きます。
裸のラベルは引用符で囲んで印字します。
閉じ括弧は自分の行に、文の 1 行目の段に置きます。
括弧を閉じる行に規則 1 が与える段です。
コメントに `;` があるときは、ラベルを引用符で囲まず、
コメントの前の文字も同じに空白 1 つにして印字し、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
`;` の後の空白とタブは落とします。
`A[x  %% c;` と空白 2 つ、改行、`]` は、`A[x %% c;` と `]` と印字します。
そのようなコメントの改行の後もラベルが続くときは、直前の空白 2 つが残ります。
詳しくは [同じに描かれるラベル](./compatibility.ja.md#同じに描かれるラベル)
を参照してください。
コメント内の閉じ括弧は形を閉じないので、コメントの文字のままです。
チルダは文字です。
形、実体参照とHTMLの綴りも保ちます。
たとえば、`&amp;` を `&` とは印字しません。
括弧で書いた形はデータブロックにしません。
`A@{ shape: circle, label: "x" }` は `A(("x"))` と別の図になるためです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
詳しくは [木が丸ごと持つテキスト](./printed-form.ja.md#木が丸ごと持つテキスト)
を参照してください。

[fixture: labels/labels-closers] [fixture: labels/labels-leading-sensitive]
[fixture: labels/labels-leading-at-sign] [fixture: labels/labels-padding]
[fixture: labels/quoted-label-space-run-kept] [fixture: labels/labels-tilde]
[fixture: labels/labels-trim-sensitive-unsafe]
[fixture: labels/slash-label-quoted]
[fixture: labels/label-after-comment-padding-kept] [fixture: labels/entity-kept]
[fixture: labels/label-comment-ends-label]
[fixture: labels/label-comment-ends-label-spaces-and-comment-lines]
[fixture: labels/label-comment-semicolon-ends-label]
[fixture: labels/label-comment-semicolon-label-goes-on]
[test: agentflow: a no-break space before a comment that ends the label of a vertex]
[test: agentflow: U+3000 before a comment that ends the label of a vertex]
[test: agentflow: U+2003 before a comment that ends the label of a vertex]
[test: agentflow: U+2028 before a comment that ends the label of a vertex]
[test: agentflow: U+2029 before a comment that ends the label of a vertex]
[test: agentflow: a tab before a comment that ends the label of a vertex]
[test: agentflow: a no-break space before a comment with a semicolon that ends the label of a vertex]
[test: agentflow: U+3000 before a comment with a semicolon that ends the label of a vertex]
[test: agentflow: U+2003 before a comment with a semicolon that ends the label of a vertex]
[test: agentflow: U+2028 before a comment with a semicolon that ends the label of a vertex]
[test: agentflow: U+2029 before a comment with a semicolon that ends the label of a vertex]
[test: agentflow: a tab before a comment with a semicolon that ends the label of a vertex]
[test: agentflow: every whitespace character of the specification before a comment that ends the label of a vertex]
[test: agentflow: every whitespace character of the specification before a comment with a semicolon that ends the label of a vertex]
[test: agentflow: a run of different whitespace characters before a comment that ends the label of a vertex or of an edge]
[fixture: labels/string-closing-touches]

flow/connector の見出しのタイトルの角括弧の内側の余白は、
[subgraph のヘッダー](./flowchart.ja.md#subgraph-のヘッダー)に従います。
`[ T ]`を含め括弧の内側の空白を落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
丸括弧と角括弧の空白とタブに与える形です（Prettier は `f( a )` を `f(a);`
と印字します）。

[fixture: names-and-headings/name-heading-touches-title]

flow のタイトルの内部の連なりは、[Containers](#containers) に従います。

入力（エスケープ表記）: `"agentflow-beta TB\nA[text]"`。

[fixture: labels/labels-quote-unsafe]

出力
([labels/labels-quote-unsafe-output.mmd](../tests/fixtures/agentflow/labels/labels-quote-unsafe-output.mmd)):

```mmd
agentflow-beta TB
  A["text"]
```

### Vertices and lists

[トークンの間の空白](./flowchart.ja.md#トークンの間の空白)と
[書かれたまま残すもの](./flowchart.ja.md#書かれたまま残すもの)
と同じ規則と理由です。
接触は字句の区別で、&の両側の空白がグループと1つのIDを分けます。
`A&B` は空白のないまま保ちます。
対象にする版の mermaid.js のすべてが、`A & B` を、1 つの頂点 `A&B` ではなく、
2 つの頂点 `A` と `B` として読むためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ID、形、:::、データの接触、プロパティのIdentifier、コンマを含む単一ID、
出現と順序を保ちます。
`class` のリストは `,` の後に空白を置きません。
詳しくは [Single space gaps](#single-space-gaps) を参照してください。
このリストの空の項目は、コンマと一緒に落とします。
`class ,A,,B, c` は `class A,B c` と印字します。
そのコンマは何も区切らず、agentflow の図を読む mermaid.js のすべての版が、
2 つの書き方を同じに描きます（詳しくは
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)
を参照してください）。
コンマだけのリストは、文がリストを要るので、コンマ 1 つになります。
`class ,, c` は `class , c` と印字します。
閉じていないディレクティブを終わらせるコンマは残します。
落とすと、ディレクティブが次の ID を取り込むためです。
`class A,%%{x y,B c` は書かれたまま印字します。
ID とその class をつなぐ `:::` は、接して印字します。
クラスは文が 1 つの頂点を指す仕方の一部で、`:::` は名前の中のコロンだからです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
スタイルの対象、classの接尾辞、`class` の文の2つ目のID、コンマを含む頂点IDは、
それぞれ1つのIdentifierで、コンマで分かれるのは文法上のIDリストだけです。
これらのコンマの後には空白を置きません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
コンマの後に空白を1つ置く形を与えます（Prettier は `f(a,b)` を `f(a, b);`
と印字します）。
しかし、対象にする版のすべてが、頂点ID `A, B`、classの接尾辞 `A:::c, d`、
`class A c, d` を拒否し、`style A, B fill: red` は、
頂点 `A,B` ではなく頂点 `A,` として描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
リストの並べ替えと末尾コンマの補完はしません。
`class A c` にコンマは足しません。
`class A, c` は、2 つのノードのリストで class がないように見えるためです。
mermaid.js は `class A, c` を `class A c` と同じに読み、
数える版はどちらも同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
プロパティのオペランドはIdentifierであり、書き換える数値ではありません。

[fixture: vertices-and-lists/class-list-holes]
[fixture: vertices-and-lists/class-list-holes-between-and-at-ends]
[fixture: vertices-and-lists/class-list-commas-alone]
[fixture: vertices-and-lists/class-list-holes-beside-directives]
[fixture: vertices-and-lists/class-list-holes-beside-unclosed-directives]
[fixture: vertices-and-lists/class-list-holes-before-a-semicolon]
[fixture: vertices-and-lists/class-id-no-comma-added]
[fixture: vertices-and-lists/groups-suffixes]
[fixture: vertices-and-lists/comma-vertex-id]
[fixture: vertices-and-lists/comma-style-target]
[fixture: vertices-and-lists/comma-class-suffix]
[fixture: vertices-and-lists/comma-second-class-id]

入力（エスケープ表記）: `"agentflow-beta TB\nA&B"`。

[fixture: vertices-and-lists/ampersand-id]

出力
([vertices-and-lists/ampersand-id-output.mmd](../tests/fixtures/agentflow/vertices-and-lists/ampersand-id-output.mmd)):

```mmd
agentflow-beta TB
  A&B
```

### Metadata blocks

[データブロック](./flowchart.ja.md#データブロック)と同じです。
埋め込み内容は構文木の外なので、完全な各@{...}を別々に保ちます。
書かれた頂点やflow/connector見出しへの付着、接触、ディレクティブ、別名、
未知キーとプロトタイプ名のキー、スカラー、配列、空、複数行の内容を保ちます。
agentflow の後の振り分けや別名解決を根拠に YAML を書き換えたり、
結合したりしません。
内容だけの拒否には仕様の不透明な読みを使い、
素の mermaid.js の拒否にはDbがありません。
区切り記号の不備は拒否のままです。
mermaid.js は、50,000 文字以下の図のブロックの中のコメント行を取り除きません。
その行はブロックの一部なので、ほかの行と同じように動かします。

[fixture: metadata-blocks/comment-line-moved-with-the-block]

[fixture: metadata-blocks/metadata-adjacent]
[fixture: metadata-blocks/metadata-alias-rewrite-unsafe]
[fixture: metadata-blocks/metadata-multiline]

`label` は、[データブロック](./flowchart.ja.md#データブロック)と同じく、
YAML が値の一部として読む空白を残します。
引用符付きの値では引用符の中の空白、引用符なしの値では語と語の間の空白です。
折り返される label は、持っている空白のとおりに描かれます。
単語の間に空白が 2 つある label、先頭に空白がある label、
末尾に空白がある label は、
単語の間が空白 1 つで両端に空白がない同じ label と違うものが描かれます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: metadata-blocks/label-leading-run-kept]
[fixture: metadata-blocks/label-middle-run-kept]
[fixture: metadata-blocks/label-trailing-run-kept]
[fixture: metadata-blocks/label-tabs-kept]

リテラルブロック、折り畳みブロック、
行をまたいで書いた二重引用符の文字列の `label` の行末の空白も、
[データブロック](./flowchart.ja.md#データブロック)と同じく、
書かれたまま残します。
label はその空白を持ち、持っている空白のとおりに描かれます。
折り返される label で、行の末尾に空白 2 つかタブがあると、その行の最後の単語は、
空白やタブがない同じ label と別の位置に描かれます。
リテラルブロックの 1 行に `Alpha` と空白 3 つがあり、
次の行が `Beta` の label は、`Alpha Beta` の 1 行に描かれ、
空白 3 つがない同じ label は 2 行に描かれます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: metadata-blocks/label-literal-last-line-end-kept]
[fixture: metadata-blocks/label-literal-last-line-tab-end-kept]
[fixture: metadata-blocks/label-literal-line-end-kept]
[fixture: metadata-blocks/label-folded-line-end-kept]
[fixture: metadata-blocks/label-folded-line-tab-end-kept]
[fixture: metadata-blocks/label-quoted-lines-line-end-kept]
[fixture: metadata-blocks/label-quoted-lines-line-tab-end-kept]

ブロックの項目は、
[データブロック](./flowchart.ja.md#データブロック)のとおり `key: value`
と印字します。
入れ子のマッピングの項目も同じです。

[fixture: metadata-blocks/entry-spacing-nested]

1 行のブロックは、両端の内側に空白を 1 つずつ置いて印字します。
書かれたままにする場合は、
[データブロック](./flowchart.ja.md#データブロック)に挙げたとおりです。
ディレクティブを含むブロックも両端を整え、コロンは書かれたまま残します。
`A@{%%{init: {}}%%x:1}` は `A@{ %%{init: {}}%%x:1 }` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
コロンの後に空白を置きません。
Prettier の YAML の整形器は、流れの写像 `{x:1}` を `{ x:1 }` と印字します。
YAML は `x:1` を 1 つのキーと読み、`x: 1` を値 `1` を持つキー `x` と読むので、
コロンの後に空白を足すとブロックの内容が変わります。
mermaid.js が読むキーでは、図も変わります。
`A@{%%{init: {}}%%label:Hi}` をラベル `A` で、
`A@{%%{init: {}}%%label: Hi}` をラベル `Hi` で描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
ブロックの行が長すぎるときは、そこに挙げた条件のもとで、
1 行に 1 項目ずつ複数行に分けて印字します。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。

[fixture: metadata-blocks/long-split] [fixture: metadata-blocks/one-line-padded]
[fixture: metadata-blocks/one-line-space-only-padded]
[fixture: metadata-blocks/one-line-directive-padded]
[fixture: metadata-blocks/block-directive-colon-padded]
[fixture: metadata-blocks/one-line-kept-line-kept]
[fixture: metadata-blocks/one-line-touching-blocks-kept]
[fixture: metadata-blocks/one-line-separate-blocks-padded]
[fixture: metadata-blocks/compat-document-marker-data-block-kept]
[fixture: metadata-blocks/one-line-document-marker-after-space-padded]
[fixture: metadata-blocks/one-line-padded-zero-width]
[fixture: metadata-blocks/one-line-surrounding-trivia]
[test: data blocks: agentflow one line with U+2028 inside]
[test: data blocks: agentflow one line with U+2029 inside]
[test: data blocks: agentflow one line with no-break spaces at the ends]

開きの直後が改行のブロックでは、本文の全行を同じ数の半角空白だけ動かし、
文字がある最も浅い行を、ブロックを開く行の 1 段内側に置きます。
`flow` の本文でも同じです。
入れ子の YAML の字下げの差を保ち、単独行の `}` はブロックを開く行の段に揃え、
ブロックのテキストの後の `}` も、
[データブロック](./flowchart.ja.md#データブロック)のとおり、
独立した行に印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
Prettier がブロックの中の行を 1 段深く印字するのと同じ段です。
行を同じ数だけ動かすのは、YAML が入れ子を行どうしの字下げの差から読むためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックが文の行で開くとき、
その独立した `}` を開く行と同じ段に置きます。
Prettier がブロックを閉じる行を、開く行と同じ段に印字する形です。

[fixture: metadata-blocks/zero-and-shallow]
[fixture: metadata-blocks/deep-nested-yaml]
[fixture: metadata-blocks/closing-after-text]
[fixture: metadata-blocks/connector-multiline]

ほかの移動条件と理由は、
[データブロック](./flowchart.ja.md#データブロック)に従います。
開きの行に本文があるブロックと、
`@{` の行より後に行全体を保つ行があるブロックは、書かれたまま残します。
`useTabs` では、複数行のブロックを持つ文全体を書かれたまま印字します。
その文の改行は残るので、複数行にわたるラベルや見出しには引用符を付けません。
このほか、複数行にわたるディレクティブやディレクティブだけの行を持つブロック、
幅 0 の字下げ、整形器が桁を決めない行にあるブロックも、書かれたまま残します。
前後のコメント、ディレクティブ、空の説明、空行、
区切りはそれぞれの規則に従います。

[fixture: metadata-blocks/inline-and-directive-kept]
[fixture: metadata-blocks/kept-body-line]
[fixture: metadata-blocks/zero-width-kept]
[fixture: metadata-blocks/tab-statement-space-body]
[fixture: metadata-blocks/use-tabs-empty-lines-kept]
[fixture: metadata-blocks/use-tabs-folded-empty-lines-kept]
[fixture: metadata-blocks/use-tabs-multi-line-label-kept]
[fixture: metadata-blocks/use-tabs-multi-line-connector-title-kept]
[fixture: metadata-blocks/surrounding-trivia]
[test: data blocks: agentflow U+2029] [test: data blocks: agentflow CRLF]

`flow` や `global` のコンテナの見出しにあるブロックも、同じように動かします。

[fixture: metadata-blocks/container-header]

`useTabs` では、文と違い、見出しを書かれたまま印字しません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、コンテナの `end` は、
プリンタが見出しに与える字下げに置かれます。
Prettier がブロックの中の行をそう印字するためです。
そのため、見出しもその字下げにし、`useTabs` でないときと同じく、
ブロックの行も見出しと一緒に動かします。

[fixture: metadata-blocks/use-tabs-container-header-indented]

`flow G; A@{ … }` の `A@{ … }` のように、見出しと同じ行でその後ろにある文は、
コンテナの中の文です。
行頭に書かれた字下げは見出しの字下げなので、その文も書かれたまま印字しません。
`B; end; A@{ … }` の `A@{ … }` のように、
コンテナの中の文が先にある `end` の後の文も同じです。
`B -->` の次の行の `C; A@{ … }` のように、
[データブロック](./flowchart.ja.md#データブロック)に挙げたもの以外で、
行が始まる文も同じです。
複数行にわたるディレクティブの残りで始まる行の文も、そうです。
最上位で行の頭にある単独の `;` の後の文も同じで、
`; A@{ … }` の `A@{ … }` がそうです。
整形器はその `;` を落とすので、
その前の空白はどの深さのためにも書かれていません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
これらの文のどれにも周りの行と同じ段を与えます。
Prettier は、ブロックの中のすべての行を、
中身によらず 1 つの段に印字するためです。

[fixture: metadata-blocks/use-tabs-container-header-statement-moved]
[fixture: metadata-blocks/use-tabs-statement-before-end-moved]
[fixture: metadata-blocks/use-tabs-edge-continuation-moved]
[fixture: metadata-blocks/use-tabs-directive-continuation-moved]
[fixture: metadata-blocks/use-tabs-dropped-semicolon-moved]

矢印とブロックの間の改行は、ほかの改行と同じにつなぎます。
詳しくは [Multiline statements and values](#multiline-statements-and-values)
を参照してください。
自分だけの行にあるディレクティブの後のように、文の後の行にあるブロックは、
その行と一緒に移動します。
その行は文より 1 段内側にあります。
[データブロック](./flowchart.ja.md#データブロック)のとおり、
接していない文のブロックはそれぞれ移動し、接しているブロックは、
中身のない `@{}` の隣を除いて、書かれたまま残します。
`flow` の見出しと `connector` も同じです。

[fixture: metadata-blocks/later-statement-blocks]
[fixture: metadata-blocks/block-after-directive-line]
[fixture: metadata-blocks/touching-empty-block-moved]
[fixture: metadata-blocks/adjacent-single-line-after-kept]
[fixture: metadata-blocks/adjacent-single-line-before-kept]
[fixture: metadata-blocks/separate-single-line-block-moved]
[fixture: metadata-blocks/container-header-adjacent-kept]
[fixture: metadata-blocks/connector-adjacent-single-line-kept]

入力（エスケープ表記）: `"agentflow-beta TB\nA@{}@{\n}"`。

[fixture: metadata-blocks/metadata-empty]

出力
([metadata-blocks/metadata-empty-output.mmd](../tests/fixtures/agentflow/metadata-blocks/metadata-empty-output.mmd)):

```mmd
agentflow-beta TB
  A@{}@{
}
```

### Semicolons

[セミコロン](./flowchart.ja.md#セミコロン)と同じく、
意味を足さない通常の区切りと空文を、最上位でも、
`flow` と `global` の本文でも取り除きます。
[フローチャート](./flowchart.ja.md#セミコロン)と
[スイムレーン](./flowchart.ja.md#セミコロン)でも、
最上位と subgraph の中で同じように落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
mermaid.js は本文の空文をメンバーに載せますが、
id が `;` の flow か connector がなければ、何も描きません。
詳しくは
[subgraph か flow の中のセミコロン](./compatibility.ja.md#subgraph-か-flow-の中のセミコロン)
を参照してください。
`flow ";"` や `connector ";"` のように、そうしたものがある図では、
本文の空文は自分の行に残ります。
この文書で、flow のメンバーになる `;` やなりうる `;`、
flow からそうしたメンバーを外す `;` について述べることは、そうした図の話です。
ほかの図では、整形でメンバーから失う `;` のために、行を書かれたままに残したり、
間隔を残したりはしません。
書かれた形で `flow` か `global` に `;` のメンバーがある図では、
整形で加わる `;` のためにも残しません。
それ以外の図では、[flowchart と同じく](./flowchart.ja.md#セミコロン)、
行の整形が `flow` のメンバーに `;` を加える場合は行を残します。

[fixture: semicolons/spacing-kept-where-it-would-add-the-first-member-semicolon]

[flowchart と同じく](./flowchart.ja.md#セミコロン)、
mermaid.js がそのメンバーを `flow` に与えることになる場合も落とします。
どの `flow` からも `;` を外す `global` の `;` を落とした場合がそうです。

[fixture: semicolons/dropped-in-global-where-spacing-gives-the-flow-the-member]
[fixture:
semicolons/dropped-in-global-where-spacing-gives-another-flow-the-member]
[fixture: semicolons/dropped-after-a-split-end-where-the-member-moves]

[fixture: semicolons/dropped-in-flow] [fixture: semicolons/dropped-in-global]
[fixture: semicolons/dropped-after-a-nested-end]
[fixture: semicolons/flow-block-before-semicolon-kept]
[fixture: kept-lines/two-descriptions-after-classdef-kept]
[fixture: semicolons/global-block-split-before-semicolon]

`;` で区切られた文を、本文に残す空文も含めて別の行にするのは、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
[flowchart](./flowchart.ja.md#1-行に-1-文) と
[swimlane](./flowchart.ja.md#1-行に-1-文) の図も、各文を自分の行に置きます。
残す空文は、入れ子の end の後のものも含めて、flow と global の両方に置きます。
globalの所属を平坦化しません。
行の保持と、空のstyleに続く空の説明ブロックの同じ行の保持が優先します。

コメントの前で落とす `;` で、コメントとの間が、`;` と、
行を終えない空白文字だけのものは、
その前の U+2028 や U+2029 を残すかを決めるために行を読むとき、
ないものとして数えます ([行区切り](./sequence.ja.md#行区切り))。
`A["style:#x"]-->`、U+2029、`B; %% c` は、そこを空白にして印字します。

[test: agentflow: U+2029 before a dropped semicolon and a comment]
[test: agentflow: U+2028 before a dropped semicolon, a no-break space, and a comment]

[fixture: semicolons/semicolon-before-directive]
[fixture: semicolons/semicolons-drop-member-unsafe]
[fixture: semicolons/semicolons-flow] [fixture: semicolons/semicolons-global]

`accTitle`、`accDescr`、`direction` の後の `;` で、
その後の `end` が自分の行に移って初めて行の規則が無視するものは、
`;` と `end` の間が空白だけなら、
[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)と同じく、行を残しません。

[fixture: semicolons/direction-semicolon-before-three-moved-ends]

行を離れる `end` の前で行を終える `;` の前の空白は、
flowchart の [セミコロン](./flowchart.md#semicolons) のとおりに決めます。
`linkStyle default style:#f00` は `style: #f00` と印字するので、空白を残します。
`connector "" ;`、`flow "" ;`、`connector click F ;` のように、
mermaid.js が名前や click の id の後ろに空白を必要とする所でも残します。
`connector c ;` と `connector "  " ;` では残しません。

[fixture: semicolons/before-split-closing-link-style-color-space-kept]
[fixture: semicolons/before-split-closing-empty-connector-name-ignored-semicolon-space-kept]
[fixture: semicolons/before-split-closing-empty-flow-name-ignored-semicolon-space-kept]
[fixture: semicolons/before-split-closing-click-id-space-kept]
[fixture: semicolons/before-split-closing-connector-name-without-space]
[fixture: semicolons/before-split-closing-blank-connector-name-without-space]

`global` か、題かデータブロックのある `flow` の、
見出しの行にある空の説明ブロックの後の `;` は、行の続きがディレクティブ、
コメント、`end` だけなら印字しません。
mermaid.js はそこにコンテナの要素を読まず、ブロックは自分の行に印字するので、
そこでは `;` が要素になります。
`flow T["Title"]accDescr {};%%{init: {}}%%` は、`flow T["Title"]` と、
次の行の `accDescr {} %%{init: {}}%%` に印字します。
行の規則があっても、このような行は保ちません。
`flow E["style:#x"]accDescr {};accDescr {};end` は 4 行に印字します。
自分の行にあるブロックの後の `;` や 2 つ目の `;` のように、
要素である `;` は自分の行に残します。
名前だけの見出しの後では、ブロックは見出しの行に残ります。

[fixture: semicolons/header-line-block-semicolon-dropped]
[fixture: semicolons/header-line-block-semicolon-kept]
[test: U+2028 after the `;` of an empty description block after a flow title, before `end`]
[test: U+2029 after the `;` of an empty description block after a global keyword, before a statement]

空の説明ブロックを独立した行に置くと、その後の `;` が、
flow のメンバーを変える要素になるときは、
ブロックを `global` か `flow` の見出し、または前の文の行に残します。
扱いは、flowchart の [1 行に 1 文](./flowchart.ja.md#1-行に-1-文)と同じです。

`flow` のブロックがメンバーを変えるのは、そのブロックの flow が、
書かれた文では並べない `;` を並べるようになるか、
前より早い位置に `;` を並べるようになるときです。

[fixture: semicolons/header-block-new-member-semicolon-kept]
[fixture: semicolons/flow-title-header-block-new-member-semicolon-kept]
[fixture: semicolons/flow-data-header-block-new-member-semicolon-kept]
[fixture: semicolons/flow-block-new-member-semicolon-kept]
[fixture: semicolons/flow-block-before-later-member-semicolon-kept]

`;` が、文ごとに分ける行に印字されるときは、メンバーが変わらなくても、
`flow` と `global` のブロックは行に残します。
次の整形が、その `;` を独立した行に置くためです。
行で後ろに文も `end` もないときは、
行の規則が無視する `;` で終わるコメントの前で、`;` が印字されます。
`A accDescr {};%% style:#x;` は 1 行のままにします。
後ろが閉じたディレクティブか `;` のないコメントだけのときは `;` を削除し、
ブロックは独立した行に印字します。
`flow` の中の `A accDescr {};%%{init: {}}%%` は、
`A` と `accDescr {} %%{init: {}}%%` に印字します。

[fixture: semicolons/flow-block-before-split-line-semicolon-directive-dropped]
[fixture: semicolons/flow-block-before-split-line-semicolon-comment-kept]
[fixture: semicolons/flow-block-after-member-before-split-line-semicolon-kept]
[fixture: semicolons/global-block-before-split-line-semicolon-kept]
[fixture: semicolons/flow-block-before-dropped-semicolon-and-comment-moved]

そのほかでは、その flow の先行する文か、
先に閉じた flow がすでに `;` を与えているときと、`global` が `;` を持つときは、
この決まりでは flow のブロックを行に残しません。
`global` の `;` は、書かれたものでも、
`global` のブロックが移って残すものでも同じです。

[fixture: semicolons/flow-block-after-member-semicolon-moved]
[fixture: semicolons/flow-block-after-closed-member-semicolon-moved]
[fixture: semicolons/flow-block-after-written-global-member-semicolon-moved]
[fixture: semicolons/header-block-after-global-member-semicolon-moved]
[fixture: semicolons/global-before-flow-block-moved]
[fixture: semicolons/global-after-flow-block-moved]
[fixture: semicolons/global-header-block-before-flow-header-block-moved]

その `;` が、その flow のメンバー `hasOwnProperty` より後になるときは、
そのメンバーの後にはメンバーを書けないので、そのときもブロックは行に残します。

[fixture: semicolons/flow-block-after-has-own-property-kept]

`global` の `;` はすべての flow から `;` を外すので、`global` のブロックは、
後の `;` が要素になり、`;` を並べる flow があり、
まだどの `global` も `;` を持たないときに、メンバーを変えます。
そのとき、`global accDescr {` と次の行の `};A-->click;` は、
この 2 行のままにします。

[fixture: semicolons/global-block-new-member-semicolon-kept]
[fixture: semicolons/global-block-kept-before-flow-block-moved]
[fixture: semicolons/global-block-before-unprinted-semicolon-moved]

この決まりがほかのブロック（flow か `global` のもの）のために行を残すと、
その行の、`global` のブロックの後の `;` が新たに印字されることがあります。
そのときは、メンバーが変わらなくても、その `global` のブロックも行に残します。
次の整形はその `;` を文として読み、flow から `;` を外すので、
残した理由のブロックの判定が変わりうるためです。
`};A-->click;` のように、ほかの理由で残る行では、上のとおりメンバーで決めます。

[fixture: semicolons/global-block-before-later-kept-semicolon-kept]
[fixture: semicolons/global-block-before-flow-header-line-kept]
[fixture: semicolons/global-header-block-before-flow-line-kept]
[fixture: semicolons/global-block-between-flow-blocks-kept]
[fixture: semicolons/global-blocks-on-one-line-before-flow-line-kept]
[fixture: semicolons/global-block-before-global-line-kept]
[fixture: semicolons/global-block-before-written-line-semicolon-moved]
[test: U+2028 after the `;` of a `global` block on a line that stays for a flow block]

ここまでの場合のほかでは、この決まりでは `global` のブロックを行に残しません。

[fixture: semicolons/header-block-semicolon-no-flow-moved]

消された `click` を持つ click 文の後では、
`;` だけの行がなければ mermaid.js が次の行を拒否するとき、
その行を 1 列目に残します。
空白か、コメントか、空白の後の指令が文を終わらせるときは、
id が `;` の flow か connector がある図では、
flow や `global` の `;` を要素として残します。
詳しくは [Click statements](#click-statements) を参照してください。

[fixture: click-statements/erased-click-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-dropped-semicolon-line]

行の規則は、
agentflow が受け付ける行の途中の `%%` コメントのテキストを読みますが、
ディレクティブは読みません。
`E[style:]-->F[f]%% #x;` は矢印を詰めたままで、
`C[style:]-->D %%{init:{"x":"#;"}}%%` はほかの行と同じく空白を入れて印字します。
コメントの前に空白があれば、
その空白がすでに文の `:` とコメントの中の `#` を離しているので、
`A[style:]-->B %% #x;` もほかの行と同じく空白を入れて印字します。
閉じていないディレクティブがその空白を取る行と、
`connector style:end %%#x;` のように整形ツールが空白を残さない行も同じです。
そのような `#` のために規則が無視できる `;` はコメントの中のもので、
mermaid.js はそれを読みません。

[fixture: semicolons/line-rule-comment-read]
[fixture: semicolons/line-rule-comment-after-tab-read]
[fixture: semicolons/line-rule-comment-in-label-read]
[fixture: semicolons/line-rule-comment-at-the-start-of-the-text]
[fixture: semicolons/line-rule-comment-after-open-directive-read]
[fixture: semicolons/line-rule-comment-after-connector-end-read]

整形ツールは、`;` の前の空白とタブと、
`end` か `global` で終わる 1 部分の名前の後ろの空白とタブを取ります。
それらがない行で行の規則がコメントの中の `;` を無視する場合、
その `;` は文を 1 行に残さず、行はその `;` がないときと同じように印字します。
`A-->B; connector style:end %%#x;` は 2 つの文をそれぞれの行に印字し、
`connector style:x ;%%#x;` ではコメントの前の `;` を落とします。
`A-->B; connector style:x %%#x;` のように名前が空白を保つ行も分けます。
分けた部分で行の規則が無視する `;` は、同じだからです。
2 つの `;` の間に空白がある `A-->B; connector style:x; ;%%#x;` も分け、
コメントの前の 2 つの `;` を落とします。

[fixture: semicolons/line-rule-comment-after-end-name-split]
[fixture: semicolons/line-rule-comment-after-spaced-semicolon-split]
[fixture: semicolons/line-rule-comment-after-spaced-name-split]
[fixture: semicolons/line-rule-comment-after-two-spaced-semicolons-split]

文が同じ行に残るとき、
U+2028 と U+2029 には
[フローチャートの規則](./flowchart.ja.md#セミコロン)を当てます。
文の中では、その行に `style` か `classDef`、`:`、`#`、
`;` がこの順にあれば残します。
文と文の間、`;` の前後、その行に残る `end` の前では、
空白を置くと行の規則が無視する `;` が変わりうる所だけ残します。
`A-->click;B["style"];`、U+2028、`C[":#x;"]` の U+2028 を空白に替えると、
規則が `C` のラベルの `;` を無視するからです。
どちらも、`B:[ #z];D` が `B:[#z];D` になるように、間の空白は整形で変わるので、
4 つの順序だけを見ます。
自分の行に移る `end` の手前で、その行は終わります。
`accDescr: テキスト` の形で印字する説明ブロックでは、
波かっこの横の空白の中のものを、その空白と一緒に除きます。

[test: agentflow: keeps U+2028 between statements to keep a label's `;`]
[test: agentflow: keeps U+2028 between two statements where a comment holds a U+2028 between `style` and `:#`]
[test: agentflow: keeps U+2028 before an `end` of a flow that stays on its line]
[test: agentflow: keeps U+2028 before an `end` of `global` that stays on its line]
[test: agentflow: drops U+2029 at the start of a description that loses its braces]
[test: agentflow: drops U+2028 at the end of a description that loses its braces]
[test: agentflow: keeps U+2028 after the `{` when a space before `#` goes]
[test: agentflow: keeps U+2028 after the `{` when an arrow gains spaces]
[test: agentflow: keeps U+2029 after the `{` on a line with `classDef`]
[test: agentflow: keeps U+2028 after an arrow when a label holds `: #`]
[test: agentflow: keeps U+2028 before the `;` of a style]
[test: agentflow: prints a space for U+2028 without `style` or `classDef`]
[test: agentflow: prints a space for U+2028 when `:` precedes `style`]
[test: agentflow: drops U+2028 when the statements move to separate lines]
[test: agentflow: reads only up to an `end` that moves with the `#`]

このような行で、2 つの文の間か、行に残る `end` の前にある U+2028 か U+2029 は、
向きの指定の行の前でも、
[フローチャート](./flowchart.ja.md#1-行に-1-文)と同じように残ります。

[test: U+2028 after a `;` before a direction line, in an agentflow diagram]
[test: U+2029 after a `;` before a description block and a direction line, in an agentflow diagram]

`flow` の `direction` 文の中でも、空白に替えると向きが変わる場合は、
[subgraph の中](./flowchart.ja.md#1-行に-1-文)と同じように残ります。
`global` の `direction` 文は、`flow` の中にあっても何も変えません。
同じ id の flow のうち `direction` 文を持つものでは、
`end` が最後に来る flow の文の値が使われます。
入れ子の 2 つでは、外側の flow です。
id は mermaid.js が比べるとおりに比べ、`#x;` のような実体参照は、
置き換え後の文字列と同じです。
HTML のタグの中の `="v"` と `='v'` は、同じとみます。
mermaid.js が HTML の属性の引用符を `'` に書き換えるからです（詳しくは
[HTML 属性の引用符](../../spec/docs/common.ja.md#html-属性の引用符)）。
1 つの flow の中では、後の文の値が使われます。
値の使われない文と、`flow` の外の文には当たりません。
`direction` と値の間に、ディレクティブの外の改行か、
残る U+2028 か U+2029 がある場合も当たりません。
同じ id の flow が後にあり、そのどれにも `direction` 文がない場合、
前の文の区切りは、どの設定でも残します。
設定 `flowchart.inheritDir` が `true` だと後の flow が図の向きを与えますが、
既定の設定では前の文が向きを与えます。

[test: U+2028 in a direction statement of a flow before a value that is tried first, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow before a word, in an agentflow diagram]
[test: U+2028 in a direction statement of a global in a flow, in an agentflow diagram]
[test: U+2028 in a direction statement that another follows in its flow, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow before one with the same id that has a `direction`, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow before one with the same id without a `direction`, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow after one with the same id that has a `direction`, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow around one with the same id that has a `direction`, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow before one of the same id without a `direction`, with `flowchart.inheritDir`, in an agentflow diagram]
[test: U+2028 in a direction statement that follows another in its flow, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow inside one with the same id that has a `direction`, in an agentflow diagram]
[test: U+2028 in a direction statement outside a flow, in an agentflow diagram]
[test: U+2028 in a direction statement after a line break before its value, in an agentflow diagram]
[test: U+2028 in a direction statement after a U+2028 before its value that is printed as a space, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow whose id a later one writes as its placeholder, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow whose id a later one writes with the other attribute quotes, in an agentflow diagram]
[test: U+2028 in a direction statement of a flow before one of the same id without a `direction` and one with it, in an agentflow diagram]
[test: U+2028 in a direction statement after a kept U+2028 before its value, in an agentflow diagram]
[test: U+2028 in a direction statement after a line break in a directive before its value, in an agentflow diagram]

agentflow では、ほかの図と同じく、区切りが分ける部分を 1 行として読むと、
行の規則が無視する `;` が変わる場合と、方向の行ができる場合にも、
文の中の区切りを残します（[行区切り](./sequence.ja.md#行区切り)を参照）。
説明ブロックの `{` が行の終わりに来る所では、
その後ろの区切りの代わりに改行を書きます。

[test: agentflow: keeps U+2028 when only a space would hide a `;`]
[test: agentflow: drops U+2028 after the `{` of a block whose first line has an ignored `;`]

flowchart と同じく、文が同じ行に残る行でも、
区切りを残します（[セミコロン](./flowchart.ja.md#セミコロン)を参照）。

[test: agentflow: keeps U+2028 when the written line has an ignored `;`]

[flowchart](./flowchart.ja.md#セミコロン) と同じく、
行に残る `flow` と `global` の `end` の前には、
空白を足すと mermaid.js が行を違う形で読む所では、空白を書きません。
`B["style:"];end;C[#x;]` がその例です。
そのような行でも、矢印の横のような `style` より前の隙間は、
ほかの行と同じに印字します。

[fixture: semicolons/end-of-a-flow-before-an-entity-kept-against-text]
[fixture: semicolons/end-of-a-global-before-an-entity-kept-against-text]
[fixture: semicolons/arrow-spaced-on-a-line-with-a-glued-end]

入力（エスケープ表記）: `"agentflow-beta TB\nA;B;; ;"`。

[fixture: semicolons/semicolons-top]

出力
([semicolons/semicolons-top-output.mmd](../tests/fixtures/agentflow/semicolons/semicolons-top-output.mmd)):

```mmd
agentflow-beta TB
  A
  B
```

### Kept lines

[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)と
[セミコロン](./flowchart.ja.md#セミコロン)と同じ理由です。
セミコロンを移動したり落としたりすると、無視するセミコロンが変わり得ます。
そのため、区切りの `;` で行を分けるのは、
mermaid.js が分けた行を同じに読む場合だけです。
そうでない行は、`E[style:#x;];F[y;]` のように、
文とセミコロンを同じ行に保ちます。
分けた行は、それぞれ単独で書かれた行と同じに整形します。
`A[x;]; C[y]` は `A[x;]` と `C["y"]` に印字し、
`;` が残る行のラベルは書かれたままです。
フローチャートと同じく、
2 行に分かれる 2 つの文の間に無視される `;`
がある行は分けません（`A-->B;C[style:#x]; accDescr {}` など）。
コロンと後続の`#`の間の空白の有無も保ちます。
その文字が無視するセミコロンを選ぶためです。
通常のトークン間の隙間は整形します。
ほかに候補がない末尾の無視セミコロン1つは落とせます。
[フローチャート](./flowchart.ja.md#セミコロン)と
[スイムレーン](./flowchart.ja.md#セミコロン)でも、
この末尾の無視セミコロンを落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: kept-lines/split-part-directive-after-ignored-semicolon]
[fixture: kept-lines/split-part-connector-title-semicolon]
[fixture: kept-lines/split-lines-formatted-as-written-alone] [fixture:
kept-lines/line-with-ignored-semicolon-before-a-description-block-kept]
[fixture: kept-lines/line-rule-kept] [fixture: kept-lines/line-rule-colon-space]
[fixture: kept-lines/line-rule-safe-terminal]
[fixture: kept-lines/line-rule-shift-unsafe]
[fixture: kept-lines/line-rule-two-passes]

行の規則が無視する `;` が値の中にある行は、
その値を持つ文から行を始めると mermaid.js がその `;` を読むときに、
文をまとめて残します。
そのとき `;` は、次の行に続く文字列、Markdown 文字列、辺のテキスト、
flow の題や名前やデータの文字になります。
説明ブロックの文章の文字になるときも同じです。
値自身の文字で規則が `;` を無視するときは、
その `;` のために文をまとめることはしません。
`B-->C;A["style:#x;` の次の行に `y"]` が続くと行を分けます。
`A-->click;B["style:#x;` の次の行に `y"]` が続くときは、`click` があるので、
まとめたまま残します。

[fixture: kept-lines/description-block-with-an-ignored-semicolon-in-its-text-kept]
[fixture: kept-lines/ignored-semicolon-in-string-after-click]
[fixture: kept-lines/ignored-semicolon-in-string]
[fixture: kept-lines/ignored-semicolon-in-markdown-string]
[fixture: kept-lines/ignored-semicolon-in-edge-text]
[fixture: kept-lines/ignored-semicolon-in-flow-title]
[fixture: kept-lines/ignored-semicolon-in-flow-name]
[fixture: kept-lines/ignored-semicolon-in-flow-data]
[fixture: kept-lines/ignored-semicolon-in-flow-data-after-click]
[fixture: kept-lines/ignored-semicolon-in-string-with-own-trigger-split]
[fixture: kept-lines/ignored-semicolon-in-string-with-own-trigger-after-click]

書かれたまま印字する行の最後が `flow` か `global` の見出しのときは、
見出しより前の文の空白を整えると行の規則が無視する `;` が変わる所では、
その文も書かれたままにします。
`classDef c fill:#abc`、ノーブレークスペース、`; flow F;` がその例で、
`fill:` の後に空白を置くと mermaid.js が `;` を読みます。
ほかの行では整形します。
`A[style:#x]-->B;; flow F` は矢印の両側に空白が入ります。
本体はほかと同じように印字します。

[test: agentflow: styles before a flow heading on a line printed as written]
[test: agentflow: an arrow before a flow heading on a line printed as written]
[test: agentflow: an arrow before a global heading on a line printed as written]
[test: agentflow: a style before U+2028 and a flow heading]

`flow` や `connector` の名前の後で行の規則が無視する行末の `;` だけでは、
文を同じ行にまとめません。
後ろの空白文字で `;` が名前の範囲に入っても、名前の文字にはならないためです。
`A[style:#x]; connector x%%{y}%%;` の後に空白が 2 つ続くときは、
最初の `;` が改行に変わるので、最後の `;` も落とせます。
`A["style:#x"]` と `connector x%%{y}%%` の 2 行に印字します。

[fixture: kept-lines/ignored-semicolon-after-connector-name-ending-in-directive]
[fixture: kept-lines/ignored-semicolon-after-connector-name]
[fixture: kept-lines/ignored-semicolon-after-connector-with-inner-directive]
[fixture: kept-lines/ignored-semicolon-after-connector-name-at-end-of-text]
[fixture: kept-lines/ignored-semicolon-after-flow-name-ending-in-directive]
[fixture: kept-lines/ignored-semicolon-after-empty-connector-name]
[test: agentflow: U+00A0 after an ignored `;` at the end of a connector name]

[フローチャート](./flowchart.ja.md#1-行に-1-文)と同じく、
文をまとめた行全体の空白を整える前と後で、
行の規則がどの `;` を無視するかを比べます。
空白を足すか取ると読み方が変わる隙間は、
空白があるかないかを書かれたままにします。
`A-->click;style A fill:red;B["a:b"]-->C#35;` では、
2 つ目の矢印のどちら側に空白を入れても、
mermaid.js は `#35;` をエンティティとして読み、行を拒否します。
そこで `A --> click;style A fill: red;B["a:b"]-->C#35;` と印字します。
`A-->click;style A fill:red;` の後の `B:[   #z];D` では、
`;` が引き続き `D` の前で文を区切るよう、空白 3 つを 1 つにします。

[fixture: kept-lines/edge-before-entity]
[fixture: kept-lines/spaces-before-separator]

行末の `;` の後のディレクティブやコメントには、区切りは要りません。
ただし `connector "" ;` のように、名前 `""` に要る空白をコメントが取る所では、
`;` を残します（[Names and headings](#names-and-headings)）。
`%% #35;` の `;` もコメントの一部なので、
行の規則が無視するかどうかで読み方は変わりません。
余分な `;` は、subgraph と同じく `flow` ではメンバーに数えます。
`global` はメンバーを持たず、その `;` は flow から `;` を外すだけなので、
ある flow が `;` を持ち、
`global` のほかの文が `;` を与え続けると言えない場合に数えます。
後ろにある空の文が `;` を与え続けるのは、その行を印字する形に整えた後も、
その `;` が読まれる場合だけです。
そのため、`;` を与える文が 2 つの空の文だけで、どちらの行も、
空白を整えると行の規則がその `;` を無視する形なら、
1 行目はその `;` に要る隙間を書かれたままにし、2 行目は整えます。

[fixture: kept-lines/heading-before-directive]
[fixture: kept-lines/label-before-comment]
[fixture: kept-lines/empty-name-before-comment]
[fixture: kept-lines/entity-in-comment]
[fixture: kept-lines/empty-statement-in-flow]
[fixture: kept-lines/empty-statement-in-global]

説明ブロックの後の無視される `;` は文ではありませんが、
行の規則が読むと空の文になります。
`flow` ではメンバーになり、
`global` ではすべての flow からそのメンバーを外します。
`flow` は、`;` であるアクセシビリティの値、connector の名前、
入れ子の flow の名前でも、`;` をメンバーに持ちます。
残す行の空白を整えるとそのような `;` が読まれ、メンバーが変わる場合は、
その行の空白を書かれたままにします。
`;` の前にあるのが `flow` か `global` のヘッダーと空の説明ブロックだけのときは、
`;` はヘッダーを終えるのでメンバーにならず、行には空白を入れます。

[test: agentflow: a global line is spaced where its semicolon ends the header]
[test: agentflow: a flow line is spaced where its semicolon ends a header]

空の説明ブロックが独立した行に移るときに `flow` や `global` の中に残る `;`
（[Semicolons](#semicolons) を参照）は、行の空白を整えるかを決めるときに、
書かれた `;` と合わせて数えます。
整えると `global` の `;` が消えるときは、
flow に残る `;` がメンバーになりうるので、空白は残します。
flow の中に `C accDescr {` と `};D-->click;` があるとき、
`global` の行 `A-->click;style A fill: red;B:[ #z];;accDescr {d}` の `B:[ #z]`
の空白は残します。

[fixture: kept-lines/global-semicolon-after-moved-block-kept]

整えると flow の `;` が読まれるようになるときは、
`global` に残る `;` がその `;` を flow から外します。
`global` の中に `G accDescr {` と `};H-->click;` があるとき、
flow の中の `A-->click;style A fill:#f00,stroke:red;accDescr {};` の style
の列は整えます。

[fixture: kept-lines/style-list-after-moved-global-block-spaced]

mermaid.js は空の説明ブロックからトークンを読みません。
`A-->click;style A fill:#f00,stroke:red;flow f;accDescr {};` では、
`f` の後の `;` がヘッダーを終えています。
`fill:` の後に空白を入れると最後の `;` が flow のメンバーになるので、
スタイルの並びの中の空白を残します。

[fixture: kept-lines/ignored-semicolon-after-body-block]

入れ子の flow か `global` の `end` に続く空の説明ブロックの後の `;` も、
外側の flow がメンバーとして読みます。
`A-->click;style A fill:#f00,stroke:red;end accDescr {};` で、
その `end` が 2 つの flow の内側を閉じるとき、
スタイルの並びの中の空白を残します。
その `end` より後の文が外の flow に足す最初の新しいメンバーが `;` のときは、
並びに空白を入れます。
`A["style:#x"];; accDescr {%%{b}%%d} B;` が後に続く場合がその例です。

[fixture: kept-lines/ignored-semicolon-after-nested-end-block]
[fixture: kept-lines/ignored-semicolon-after-nested-global-end-block]
[fixture: kept-lines/ignored-semicolon-after-nested-end-before-split-line]
[fixture: kept-lines/ignored-semicolon-after-nested-end-before-later-member-semicolon]

`accDescr {} end;` のように内側の flow の `end` の後にある無視される `;` は、
`end` が独立した行に移ると印字しません。
この `;` はメンバーを増やさないので、
スタイルの並びには通常どおり空白を入れます。

[fixture: kept-lines/ignored-semicolon-after-end]

`;` だけの行などで、flow がすでに `;` をメンバーに持つときも、
その後の `;` は何も増やしません。
mermaid.js は、
先に閉じた flow や `global` ブロックが持つメンバーを flow から外すので、
そのどちらかが `;` を持つときも、後の `;` は何も増やしません。
そのときの `A-->click;style A fill:#f00,stroke:red;accDescr {};` は、
スタイルの並びに空白を入れます。
並びより後の文が flow に足す最初の新しいメンバーが `;` のときも、
空白を入れます。
`;` だけの行が後に続く場合がその例です。
後に書いた同じ id の `flow` の文も、並びより後の文に数えます。
mermaid.js はそのメンバーを同じ flow に足すからです。
flow がすでに持つメンバーと、自身の名前や、先に閉じた flow、
`global` ブロックのメンバーのように mermaid.js が flow から外すメンバーは、
新しいメンバーではありません。
例外は、
その id の `flow` の文のうち最初に閉じるものが 2 回以上与える `__proto__`
だけで、mermaid.js はそのすべてを残します。
ただし、`global` ブロックか、先に閉じた別の flow が `__proto__` を持つときは、
残りません。
2 つの間に `B` の行があるときのように、ほかの新しいメンバーが先に来るときは、
並びの中の空白を残します。
自身の id が `;` の flow は、`;` をメンバーに持ちません。
その中の並びにも空白を入れ、後の flow の中の並びは書かれたままの空白を残します。
その `;` の直前のメンバーが `hasOwnProperty` のときも、
後にどのメンバーも置けないので、並びの中の空白を残します。
`global` はどのメンバーも受け付けるので、`;` を持つ flow がなければ、
その中の `hasOwnProperty` の後の並びには空白を入れます。

[fixture: kept-lines/global-has-own-property-spaced]
[fixture: kept-lines/ignored-semicolon-after-member-semicolon]
[fixture: kept-lines/ignored-semicolon-after-has-own-property]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-in-later-flow]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-in-later-flow-after-new-member]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-proto-of-earlier-statement]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-proto-of-global]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-proto-of-closed-flow]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-proto-written-twice-in-a-later-flow]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-proto-written-twice-in-a-nested-flow]
[fixture: kept-lines/ignored-semicolon-in-flow-named-semicolon-declared-twice]
[fixture: kept-lines/ignored-semicolon-after-nested-member-semicolon]
[fixture: kept-lines/ignored-semicolon-before-closed-member-semicolon]
[fixture: kept-lines/ignored-semicolon-before-global-semicolon]
[fixture: kept-lines/ignored-semicolon-in-flow-named-semicolon]
[fixture: kept-lines/ignored-semicolon-after-flow-named-semicolon]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-member]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-closed-member]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-global-member]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-own-name]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-new-member]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-generated-id]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-generated-own-id]
[fixture: kept-lines/ignored-semicolon-before-member-semicolon-after-repeated-proto]
[test: U+2028 after a `;` that follows the styles of a line in a flow]
[test: agentflow: spacing kept where a read semicolon would take a member from a flow]
[test: agentflow: spacing kept where a read semicolon would add a member to a flow]
[test: agentflow: spacing where a read semicolon after a description block changes no member]
[test: agentflow: spacing after the empty statement that gives a flow its semicolon]
[test: agentflow: spacing before the semicolon that a flow gets next]
[test: agentflow: spacing kept where a flow gets another member before its semicolon]
[test: agentflow: spacing where a flow that closes first holds the semicolon]
[test: agentflow: spacing in a flow whose id is a semicolon]
[test: agentflow: spacing kept after the member hasOwnProperty]
[test: agentflow: spacing kept where an accDescr value gives a flow a semicolon]
[test: agentflow: spacing kept where an accTitle value gives a flow a semicolon]
[test: agentflow: spacing kept where an accDescr block gives a flow a semicolon]
[test: agentflow: spacing kept where a connector name gives a flow a semicolon]
[test: agentflow: spacing kept where a nested flow name gives a flow a semicolon]
[test: agentflow: spacing where a later flow of the same id holds the semicolon]
[test: agentflow: spacing where a later flow of the same id lists a held member and then a semicolon]
[test: agentflow: spacing where a later nested flow of the same id holds the semicolon]
[test: agentflow: spacing kept where a later flow of the same id gives another member first]
[test: agentflow: spacing kept where a flow between two of the same id holds the semicolon]
[test: agentflow: spacing where a flow already lists the vertex that stands before its semicolon]
[test: agentflow: spacing where an earlier flow holds the vertex that stands before a semicolon]
[test: agentflow: spacing where a blank connector name stands before the semicolon of a flow]

`global` の中では、読まれる `;` が空の文になり、ある flow が `;` を持ち、
`global` のほかの文が `;` を与え続けると言えない場合に、
行の空白を書かれたままにします。
`;` の前に区切りと空の説明ブロックがある場合も同じです。
そのため `A-->click;style A fill:#f00,stroke:red;accDescr {};` は、
`;` を持つ flow がない図の `global` の中では空白を入れます。
数える `global` の `;` を行の規則が無視するようになる空白の調整も、
書かれたままにします。
`A-->click;classDef k fill:#f00,stroke:red;style A fill:red;B:[ #z];;accDescr {d};`
では `#z` の前の空白が残ります。

[test: agentflow: a global line keeps its spacing where its semicolon follows a separator and an empty block]
[test: agentflow: spacing where a global holds the semicolon]
[test: agentflow: a global keeps the empty statement that takes a semicolon from a flow]
[test: agentflow: a global drops the empty statement where no flow lists a semicolon]
[test: agentflow: a global drops the empty statement beside another that gives a semicolon]
[test: agentflow: a global keeps the first of two empty statements that the line rule can ignore]
[test: agentflow: a global keeps the first of two empty statements that spacing lets the line rule ignore]
[test: agentflow: a global drops the empty statement before one on a line of its own]
[test: agentflow: a global drops the empty statement before one on a line that is split]
[test: agentflow: a global drops the empty statement before a line where one of two stays]
[test: agentflow: a global drops the empty statement before a line that is printed as written]
[test: agentflow: a global drops the empty statement before a line that keeps its own spacing]

印字でメンバーから外れる `;` と、メンバーに増える `;` は、
図全体でまとめて判断します。
どの行の空白を整えても、説明ブロックで行を分けても、
単独の行に `end` を移しても、行の規則が無視するようになる `;` と、
読むようになる `;` がこれに当たります。
そのため、ほかの行の変更でメンバーが保たれる行は、空白を入れるか、
ブロックの後で分けます。
`flow` に `style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};`、
その下の `global` に `C-->click;style C fill:#0f0,stroke:blue;accDescr {};`
があるときは、どちらの行も整形します。
`global` の行の空白を整えて増える `;` が、
もう一方の行を分けて増える `;` を外すためです。
もう一方の行に、分けるブロックがある場合も同じです。
`flow` に `A-->click;style A fill:#f00,stroke:red;accDescr {};` と
`B["style:#x"]; accDescr {%%{b}%%d} C;accDescr {};` を順に書き、
その下の `global` に
`accDescr {%%{q}%%e} G-->click;style G fill:#0f0,stroke:blue;accDescr {};`
があるときは、`global` の行をブロックの後で分け、
2 つのスタイルの並びに空白を入れてから、`flow` の 2 行目を分けます。
`A-->click;style A fill:#f00,stroke:red;accDescr {};` を `global` に書き、
その下の `flow` にもう一度書くと、どちらの行にも空白を入れます。
`global` が得る `;` が、`flow` の `;` を外すためです。
代わりに、そのような `flow` の下の `global` に、
`A-->click;style A fill:red;B:[ #z];;accDescr {d}` がある場合は、
その行の空白を整えるとその `;` が失われるので、
`flow` の行はスタイルの並びを書かれたままにします。

[test: agentflow: a flow below a global line that gets a semicolon is spaced]
[test: agentflow: a flow keeps its spacing beside a global line that loses its semicolon]
[test: agentflow: a global is spaced where another global gives the semicolon]
[test: agentflow: spacing kept where a later flow of the same id gives another member and then a semicolon]
[fixture: kept-lines/split-after-block-balanced-by-global-spacing]
[fixture: kept-lines/split-after-block-balanced-by-split-global-line]
[fixture: kept-lines/split-after-block-balanced-by-line-of-same-flow]

`flow f;A-->click;B[style];C:[ #x];accDescr {d};end;` では、
`end` を単独の行に移すと、ブロックの後の `;` が行の末尾になるので、
`#x` の前の空白を残します。
`;end;` が `;;end` なら空白を整えます。
行の規則が無視するのは 2 つ目の `;` だけで、
先の `;` がメンバーのまま残るためです。
`#x` の前に空白を書いていない場合は、
空白の入れ方によらず `end` を移すとメンバーが失われるので、`end` を行に残し、
行のほかの所は空白を整えます。
説明ブロックのない行の `end` も同じで、
`flow f;A-->click;B[style];C:[#x];;end;` がその例です。

[fixture: kept-lines/end-after-member-semicolon-kept]
[fixture: kept-lines/double-semicolon-before-end-spaced]
[fixture: kept-lines/end-after-member-semicolon-without-space-stays]
[fixture: kept-lines/end-after-member-semicolon-without-description-stays]

`flow f;A-->click;B[style];C:[ #x];end` では、
規則が無視するようになる `;` の代わりに `end` の前の改行が文を終えるので、
行の空白を整えます。

[fixture: kept-lines/style-gap-dropped-before-moved-end]

書かれたまま印字する文は、原文では行頭でなかった所が、
印字では行頭になることがあります。
`end` が書かれたまま残る行にある `flow` は、
前の `;` の代わりになる改行の後に続きます。
行の規則はその印字した行だけを読むので、
原文で無視していた `;` を読むことがあります。
そのような `;` は、実体参照を閉じることになる所と、
click で終わる名前が名前の文字として読むことになる所では印字しません。
次の行が `end;C[style:#z];;D` のとき、
`A[style:#x]; flow #x;` は `A["style:#x"]`、`flow #x`、
`end;C[style:#z];;D` と印字し、そこの `flow click x;` は `flow click x`、
`flow click "";` は `flow click ""` と印字します。
コメントの `;` はコメントの一部なので残ります。
文の 2 行目より後の `;` も、その行は原文のとおりに始まるので残ります。

[test: agentflow: a semicolon that a moved flow would read as the end of an entity]
[test: agentflow: a semicolon that a click id of a moved flow would take]
[test: agentflow: a semicolon that a moved flow name of a click and an empty string would take]
[test: agentflow: a semicolon of a comment after a moved flow]
[test: agentflow: a semicolon on a later line of a moved flow]
[test: agentflow: an ignored semicolon after a name in a flow statement printed as written]

コロンの形で印字する説明ブロックは、行の残りを本文にします。
そのため同じ行の後の文は次の行に移り、行の規則は 2 つの行を別々に読みます。
ブロックの前で文を区切る `;` は、1 行目で行の規則が無視することになるなら、
改行にします。
2 行目の `;` で行の規則がそこで読むものは、実体参照を閉じることになる所と、
click で終わる名前が読むことになる所では印字しません。
`end;C[style:#z];;D` の前の `A[style:#x]; accDescr {d} flow #x;` は、
`A["style:#x"]`、`accDescr: d`、`flow #x`、`end;C[style:#z];;D` と印字します。
このような `;` の前の空白とタブは印字しないので、
実体参照の名前と `;` の間に空白やタブがあるときも印字しません。
`A-->click;` の後の `accDescr {%%{b}%%style:#x} flow #x ;` は、
`flow #x` を 1 行に印字します。

[fixture: kept-lines/spaced-semicolon-after-entity-name-left-out]

そこでもコメントの `;` は残ります。
`accDescr {%%{b}%%style:#x} B %% #x ;` でも `#x;` と書いた場合でも、
コメントは書かれたまま印字します。

[fixture: kept-lines/semicolon-after-comment-kept-after-description]
[fixture: kept-lines/spaced-semicolon-after-comment-kept-after-description]

[test: agentflow: a connector name that would read its semicolon after a description block takes the colon]
[test: agentflow: a flow name that would read its semicolon after a description block takes the colon]
[test: agentflow: a connector in a flow that would read its semicolon after a description block takes the colon]
[test: agentflow: a flow name that would read its semicolon after a description block without a directive]
[test: agentflow: a connector name that would read its semicolon after two statements split from a description block]
[test: agentflow: a separator before a description block that takes the colon becomes a line break]
[test: agentflow: a semicolon that a moved flow would read after a description block]
[test: agentflow: a separator before a split description block in a flow becomes a line break]
[test: agentflow: a semicolon that a click id would take after a description block]

説明ブロックで行を分けることでも、このような `;` が外れたり増えたりします。
メンバーが変わる行は、書かれたままにします。
メンバーを保つ行がほかになければ、
`flow` の中の `A[style:#x];; accDescr {%%{b}%%d} connector #x;` は、
ブロックの後で分けると、
メンバーである 2 つ目の `;` を行の規則が無視するようになるので、
書かれたままにします。
`accDescr {d}` なら、`;` が単独の行に残るので分けます。
flow がすでに `;` のメンバーを持つ場合も分けます。
`style A fill:#f00,stroke:red;accDescr {%%{b}%%d} B;accDescr {};` も、
メンバーを保つ行がほかになければ書かれたままにします。
分けると行の規則が最後の `;` を読むようになるためです。
そのような行で flow も閉じる `A["style:#x"];;accDescr {%%{b}%%d} B;end;`
も同じです。

[fixture: kept-lines/member-semicolon-before-split-description-and-end]

`global` の見出しに続く空の説明ブロックの直後の `;` は、見出しを終えます。
印字がそのブロックの前で改行し、`;` がブロックの後に残る所では、
印字された文はその `;` を `global` の文として持ち、
すべての flow からメンバーの `;` が除かれます
([1 行に 1 文](./flowchart.ja.md#1-行に-1-文) を参照)。
そのため、flow にそのメンバーを足すはずの分割や空白は、何も足さず、
そのメンバーのためだけに残る行は分けます。
`accDescr {`、改行、`};A-->click;B` を持つ `global` の後では、
後の `flow` の `accDescr %%{x}%%{style:#x}accDescr {};end` がそうです。
見出しのブロックの前のディレクティブは、ブロックと一緒に移ります。
`global accDescr {};A-->click;B` のように見出しの行が自分の `;` を残すときや、
`global` が周りの flow とともに書かれたまま印字されるときは、見出しは残り、
`;` は文になりません。
`global` の文の後に続くブロックが移る所でも、後の行は同じように分けます。
`G accDescr {`、改行、`};H-->click;` を持つ `global` の後で、
`flow` に `accDescr%%{init:{}}%%{style:#abc}accDescr{};end` があるときは、
ブロックは移り、行は分けます。

[fixture: semicolons/global-statement-block-before-split-line-moved]
[test: such a `;` in a `global` of an agentflow diagram]
[fixture: semicolons/header-line-block-semicolon-after-directive]
[fixture: semicolons/header-line-block-semicolon-on-kept-line]
[test: such a `;` of a `global` in a `flow` printed as written]

`flow` の空の説明ブロックの後の `;` がそのメンバーをすでに足す所でも、
そのメンバーのためだけに残るはずの後の行は分けます。
その `;` の行は文をまとめて保つので、`;` は印字されます。
`flow F[T]accDescr {`、改行、`};A-->click;end %% keep; x` では、
`;` が `F` にメンバーの `;` を与えます。
そのため後の `flow F` の `end` は、
そこで行の規則が `;` を無視するようになっても移ります。

[fixture: semicolons/end-moved-beside-block-semicolon-on-kept-line]

[test: agentflow: a split that would ignore a semicolon of a flow keeps the line]
[test: agentflow: a split that would ignore a semicolon of a global keeps the line]
[test: agentflow: a split that keeps the semicolon of a flow splits the line]
[test: agentflow: a split that ignores a semicolon that the flow already has splits the line]
[test: agentflow: a split that would read a semicolon into a flow keeps the line]
[test: agentflow: a split that would read a semicolon into a global keeps the line]

スタイルを整えると読み方が変わり、
ほかの隙間を書かれたままにしてもそれを防げないときは、
スタイルの並びの中の空白を書かれたままにします（色の 16 進の数字は、
このときも小文字にします）。
`A-->click;style A fill:#f00;` は `A --> click;style A fill:#f00;`
と印字します。
新たに読まれる `;` が文を区切るだけのときは、
そのためにスタイルを書かれたままにはしません。
`A-->click;style A fill:#f00,stroke-width:2px;` は
`A --> click;style A fill: #f00, stroke-width: 2px;` と印字します。

[fixture: kept-lines/style-before-ignored-semicolon-on-kept-line-kept]
[test: U+2029 after the ignored `;` of an agentflow style on a kept line]
[fixture: kept-lines/style-on-kept-line-with-harmless-ignored-semicolon]

[フローチャート](./flowchart.ja.md#1-行に-1-文)と同じく、
コロンで印字する `accDescr` ブロックは行末まで読みます。
`A-->click;style A fill:#f00,stroke:red;accDescr {d};` は
`A --> click;style A fill:#f00,stroke:red;accDescr: d;` と印字します。
スタイルの空白を整えると説明が `d` から `d;` に変わるためです。
`A-->click;style A fill:red;accDescr{# d};` では、スタイルを保っても、
`accDescr:` の後の空白で説明が `# d` から `# d;` に変わります。
この行は書かれたままにします。
開き波括弧の前にディレクティブがあっても同じです。

[fixture: kept-lines/style-before-description-block]
[fixture: kept-lines/block-opening-gap]
[fixture: kept-lines/block-opening-gap-before-brace-directive]

[flowchart](./flowchart.ja.md#1-行に-1-文) と同じく、
コロンで印字するブロックの `:` によって、
行の手前のブロックの後の `;` を行の規則が読むようになる所では、
手前のブロックを、その `;` が読まれる行と同じ形で印字します。

[fixture: accessibility/block-padded-before-a-converted-block]
[fixture: accessibility/block-padded-past-a-directive-before-a-converted-block]
[fixture: accessibility/block-padded-where-spacing-changes-the-semicolons]

[flowchart](./flowchart.ja.md#1-行に-1-文) と同じく、
`click` の後のように文が 1 行にまとまったままの行では、
`{` の前か文の前にディレクティブのあるブロックをまとめて判定します。
`A-->click;accDescr {%%{b}%%style:#x} accDescr {%%{c}%%d};` は、
2 つのブロックとも波かっこを残し、矢印の前後には空白を入れます。

[fixture: kept-lines/two-blocks-beside-arrow-kept-in-braces]

2 行以上にわたるブロックの最後の行で後に続くものを別の行に印字するときも、
フローチャートと同じく、そこに書かれた場合と同じように整形し、
読まれるようになる無視される `;` は同じように残すか印字しないかを決めます。
`accDescr %%{b}%%`、改行、`{style:#x} #x;` は、`accDescr %%{b}%%: style:#x` と、
独立した行の `#x` に印字します。
エンティティの名前に接した `;` と、click で終わる名前が読む `;` は、
改行を読む語があるために 1 行に残す行でも印字しないので、
そのためにブロックを波かっこのまま残すことはありません。
`{style:#x} A-->click;#x;` の終わりは `A --> click;#x` です。

[fixture: kept-lines/statement-after-block-over-lines]
[fixture: kept-lines/click-entity-after-block-over-lines]
[fixture: kept-lines/semicolon-after-nested-end-after-block-over-lines]
[fixture: kept-lines/click-name-semicolon-after-block-over-lines]
[fixture: kept-lines/click-name-semicolon-on-held-line-after-block-over-lines]
[fixture: kept-lines/click-name-directive-semicolon-after-block-over-lines]

`global` の開始行より後の行に
`A-->click;classDef k fill:red;B:[ #z];accDescr {d};` があるときは、
`B:[#z]` と印字すると行の規則が最後の `;` を無視するので、
行末は `accDescr: d;` になります。
最上位の `A-->click;style A fill:red;B:[ #z];` の後では、
閉じ波括弧と `;` の間にディレクティブがあってもコロンの形にします。
本文の前にディレクティブがないブロックの後に `; %% c` があるときは、
コロンの形にするとコメントが説明の一部になるので、波括弧を残します。
そこが `accDescr{%%{wrap}%%d}; %% c` のときは、コロンの形にし、
`%% c` は次の行に移ります。

[fixture: kept-lines/label-before-global-description-block]
[fixture: kept-lines/directive-before-description-semicolon]
[fixture: kept-lines/comment-after-description-semicolon]
[fixture: kept-lines/comment-after-directive-block-semicolon]

`global` の見出しの行では、
ブロックは `;` が無視されるようになってからコロンの形になります。
そのため、
`end` の行の前の `global;A-->click;B[style];C:[ #x];accDescr{d};` では、
`#x` の前の空白を残し、ブロックを波括弧のまま印字します。
ブロックと `;` の間にディレクティブがあるときも同じです。
そこが `;%% c` のときは、コメントがコロンの形の本文に入るため、
どちらの回もブロックは波括弧のままで、`#x` の前の空白は取ります。

[fixture: kept-lines/global-header-before-description-block-kept]
[fixture: kept-lines/global-header-before-description-block-with-directive-kept]
[fixture: kept-lines/global-header-before-description-block-and-comment-removed]

`flow` の中では、そのような行の最後の `;` はフローの要素です。
ラベルの前にあるのが `style` でも `classDef` でも、`#z` の前の空白を残し、
ブロックの波括弧も残します。

[fixture: kept-lines/label-before-description-block-in-flow]
[fixture: kept-lines/class-before-description-in-flow]

`A-->click;style A fill:red;B:[ #z];C["q:"];accDescr{%%{wrap}%%# d};` では、
ラベルの空白を整える前にコロンに書き換えると `# d` が `# d;` に変わります。
行を書かれたままにします。

[fixture: kept-lines/label-before-block-with-text-directive]

`flow` の中で `A-->click;classDef k fill:#f00,stroke:red;style A fill:red;`
で始まる行の `B:[ #z];;accDescr {d};` は `B:[ #z];;accDescr: d;` と印字します。
`#z` の前の空白を落とすと、`style` と `classDef` の両方の規則が当たり、
フローの要素になる `;` が消えます。
この空白を残し、`fill:#f00` によって最後の `;` が説明に入らないように、
スタイルの並びの空白も保ちます。

[fixture: kept-lines/classdef-before-style-and-description]

`A-->click;style A fill:#f00,stroke:red;` と同じ行に `flow f;accDescr {d};end`
または `global;accDescr {d};end` が続くときは、`end` を自分の行に移します。
`flow` や `global` の本文の行が
`A-->click;style A fill:#f00,stroke:red;accDescr {d};end` のときも同じです。
どちらの行でもスタイルに空白を入れないので、最後の `;` は無視されたまま、
行末は `accDescr: d;` になります。

[fixture: kept-lines/style-before-flow-description-block]
[fixture: kept-lines/style-before-global-description-block]
[fixture: kept-lines/description-before-flow-end]
[fixture: kept-lines/description-before-global-end]

最初から `end` が後の行にあるときも、
どちらの例の見出しの行も `A --> click;` で始まり、`accDescr: d;` で終わります。
フローにタイトルやデータがあるときも同じです。
`flow f;accDescr %%{init: {}}%%{d};`
のように開き波括弧の前にディレクティブがあるときは、
ディレクティブをコロンの前に置き、`fill:#f00` に空白を入れません。
そのため `accDescr %%{init: {}}%%: d;` の説明は `d` のままです。

[fixture: kept-lines/style-before-flow-description-kept]
[fixture: kept-lines/style-before-global-description-kept]
[fixture: kept-lines/titled-flow-description-kept]
[fixture: kept-lines/flow-description-after-data-kept]
[fixture: kept-lines/flow-description-with-directive]

`global` の行では、前の文の空白を整えることや、`end` が行を離れることで、
行の規則がブロックの後ろの `;` を無視するようになることがあります。
テキストの前にディレクティブがないブロックは、
そのときは 1 回でコロン形にします。
`global;A-->click;B[style];C:[ #x];accDescr{d};end` は
`global;A --> click;B[style];C:[#x];accDescr: d;` と印字し、
`end` は次の行に置きます。
`;` の後ろにディレクティブがあるときや、本体の行でも同じです。
空のブロックは波括弧のままにし、その `;` の前の空白を除きます。
`accDescr {} ;end` の行は `accDescr {};` で終わります。
ブロックのテキストの前にディレクティブがあるときは、
`;` が読まれるままになるように、`#x` の前の空白を残します。

[fixture: kept-lines/global-header-description-before-end-takes-colon]
[fixture: kept-lines/global-header-description-directive-after-semicolon-takes-colon]
[fixture: kept-lines/global-body-description-before-end-takes-colon]
[fixture: kept-lines/global-header-empty-description-space-before-semicolon-dropped]
[fixture: kept-lines/global-header-description-directive-before-brace-kept-spacing]
[fixture: kept-lines/global-header-description-directive-in-braces-kept-spacing]

`A-->click;flow f` でフローが始まるときも、本文を字下げし、
`X-->Y` を `X --> Y` と印字します。
次の行が `B-->click;style B fill:#f00,stroke:red;accDescr {d};` のときは、
`B-->click;` があるので、スタイルと説明が同じ行に残ります。
`B --> click;style B fill:#f00,stroke:red;accDescr: d;` と印字します。
`B-->click;` がないときは、
`style B fill: #f00, stroke: red` と `accDescr: d` を別々の行に印字します。

[fixture: kept-lines/joined-header-and-body-description]
[fixture: kept-lines/joined-header-and-split-body-description]

`A-->click;style A fill:red;flow;accDescr{# d};` では、
`accDescr: # d` のコロンの後の空白だけで `:` が `#` に届かなくなります。
この行は書かれたままにします。
`style A fill:red;global;accDescr{%%{init: {}}%%# d};` も、
前に `A-->click;` があってもなくても同じです。
mermaid.js は行の規則を適用する前にディレクティブを取り除きます。

[fixture: kept-lines/unnamed-flow-description-kept]
[fixture: kept-lines/global-description-with-directive-kept]
[fixture: kept-lines/global-description-keeps-style-on-line]

`flow` や `global` の本文では、
`A-->click;B["style:"];accDescr{%%{init: {}}%%# a}accDescr {d};end`
の行を書かれたままにします。
`a` の後で行を分けると、後のブロックが `style` のない行に移り、
mermaid.js が `end` の前で無視していた `;` を読みます。
`flow` ではメンバーが増えます。
`global` でブロックの間に `;` があるときも、行全体を書かれたままにします。
id が `;` の flow や connector がない図でも、これらの行はそうします。

[fixture: kept-lines/adjacent-descriptions-before-flow-end]
[fixture: kept-lines/adjacent-descriptions-before-global-end]
[fixture: kept-lines/two-descriptions-before-global-end]

出力
([kept-lines/two-descriptions-before-global-end-output.mmd](../tests/fixtures/agentflow/kept-lines/two-descriptions-before-global-end-output.mmd)):

```mmd
agentflow-beta TB
  global
A-->click;B["style:"];accDescr{%%{init: {}}%%# a};accDescr {d};end
```

この `global` の末尾が `end ;  %% c` のときは、
行の規則はコメントの前の `;` を無視します。
`end` を移すと、この `;` が `style` と別の行になります。
矢印の前後に空白を置き、`end ; %% c` は 2 つの説明と同じ行に残します。

[fixture: kept-lines/two-descriptions-before-global-end-with-comment]

`flow` の本文で `A-->click;style A fill:#f00,stroke:red;` に
`accDescr {%%{init: {}}%%a};accDescr {d};end` が続くときに、
`a` の後で行を分けると、行の規則が `stroke:red` の後の `;` を無視します。
すると、前の説明がスタイルに入ります。

[fixture: kept-lines/two-descriptions-before-flow-end]
[fixture: kept-lines/two-descriptions-after-style-in-flow]

`flow` で、同じスタイルの後の `accDescr %%{x}%%{a};B;` のように、
前のブロックの後に文が続くときは、行を分けます。
前の説明はコロンの形になります。
その後の `;` は、`flow` の要素のまま、それだけの行になります。

[fixture: kept-lines/description-before-statement-after-style]

flowchart と同じく、スタイルのテキストがある文の空の説明ブロックの後で、
空白とタブしか続かない `;` のうち、文を終える `;` は落とします。
それより後の `;` はそれぞれ空の文です。
flow か connector の id が `;` の図では、
`flow` や `global` の本体の中で独立した行に印字し、
`flow` はそれをメンバーにします。
ほかでは落とします（[Semicolons](#semicolons)を参照）。
`linkStyle default interpolate basis accDescr {} ;` のように、
テキストのあるスタイルがないときは、`;` を残します。
`;` がないと、mermaid.js がその行を拒否するためです。

[fixture: kept-lines/empty-style-description-semicolon-dropped]
[fixture: kept-lines/empty-interpolate-description-semicolon-kept]
[fixture: kept-lines/empty-style-description-two-semicolons-kept]

`flow` の `end` は、その前で行を終えると、2 つの文を区切るのに要る `;` か、
値の中の `;` を行の規則が無視する場合、まとめた行に残します。
[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)と同じです。
`A["style:#x"];accDescr {x;y}end;` がその例です。

[fixture: kept-lines/end-kept-before-semicolon-in-value]

その節のほかの場合は `flow` にも当てはまります。
行の空白で行の規則の一致がなくなるときは、`end` を移します。
語で終わるだけの ID の後でも、`end` を移します。
空の説明ブロックの前に `;` が要らないときも、`end` を移します。
`B["style:#x"]-->click;C-->D; accDescr {} end;` と、スタイル、クラス定義、
リンクスタイルの文の値の後の `style A fill:red; accDescr {}` がその例です。
`click`、`call`、`href` は、数字の後と、キーワードと `*` の後でも、
改行を読み取ります。
`23click` と、`flow` 名の `flow*click` がそうです。
agentflow の `graph*click` は、ただの ID です。
文とブロックの間に空白があるときは、スタイルのないリンクスタイルの後のほか、
データブロックの後と、`flow` やコネクタの題の後でも、`;` が要ります。

[fixture: kept-lines/end-moves-before-spaced-empty-description-after-word]
[fixture: kept-lines/end-moves-before-spaced-empty-description-after-style]
[fixture: kept-lines/end-moves-before-spaced-empty-description-after-class-definition]
[fixture: kept-lines/end-moves-before-spaced-empty-description-after-link-style]
[fixture: kept-lines/end-moves-before-spaced-empty-description-after-default-link-style]
[fixture: kept-lines/end-kept-before-spaced-empty-description-after-interpolate]
[fixture: kept-lines/end-kept-after-digits-and-word]
[fixture: kept-lines/end-kept-after-container-word-in-name]
[fixture: kept-lines/end-moves-after-flowchart-header-word]
[fixture: kept-lines/end-moves-where-spacing-ends-style-match]
[fixture: kept-lines/end-moves-after-id-ending-with-word]
[fixture: kept-lines/end-moved-past-semicolon-before-directive]
[fixture: kept-lines/end-moves-where-spacing-ends-style-match-for-flow]
[fixture: kept-lines/end-kept-before-empty-description-after-data]
[fixture: kept-lines/end-kept-before-empty-description-after-connector-title]
[fixture: kept-lines/end-kept-before-empty-description-after-flow-title]
[fixture: kept-lines/end-kept-before-empty-description-after-id]

行の中で前にディレクティブしかない `end` も、同じように前の行につなぎません。

[fixture: kept-lines/end-after-directive-before-kept-statement]

`style` の規則が数えるのは `style` より後ろの `:` だけなので、
`B["q:#"]-->click;style A fill:#f00;` のラベルの `:` は数えません。
`fill:red:x,#f00;` では、コンマの後に空白を入れると、
2 つ目の `:` からも `#` に届かなくなります。
`x\:y:#f00;` では、最初の `:` がエスケープされているので、
空白が入るのは 2 つ目の `:` の後です。
どちらも書かれたままにします。
`fill:red,x\:#f00;` は、`fill: red, x\:#f00;` と印字しても、
エスケープされた `:` が `#` に届くので、`;` は無視されたままです。

[fixture: kept-lines/colon-before-style]
[fixture: kept-lines/style-comma-before-hash]
[fixture: kept-lines/style-escaped-colon-before-colon]
[fixture: kept-lines/style-escaped-colon-before-hash]

行で後ろに閉じたディレクティブしかない `;` は、flowchart 図と同じに扱います。
詳しくは [セミコロン](./flowchart.ja.md#セミコロン) を参照してください。
`flow` や `connector` の行では、角括弧のタイトルの後でも残します。
`;` がないと、mermaid.js がその行を拒否するからです。
クリックの ID で終わる名前の後と、
空白のほかにテキストがない名前の後でも残します。
`end` か `global` のキーワードで終わる名前の後では、ほかの名前の後と同じに、
前のスペースと一緒に落とします。
`connector I %%{x}%% end ;%%{y}%%` は `connector I %%{x}%% end %%{y}%%`
と印字します。
クリックの ID の末尾の `end` の字は、このキーワードではありません。
`connector J click end ;%%{y}%%` は変えません。

[fixture: semicolons/touching-directive-dropped]
[fixture: semicolons/before-directive-after-heading-title-kept]
[fixture: semicolons/before-directive-after-heading-name-dropped]
[fixture: semicolons/before-directive-after-end-name-dropped]
[fixture: semicolons/before-directive-after-click-id-kept]
[fixture: semicolons/before-directive-after-directive-kept]

`flow` や `global` の `end` を独立した行に移すときは、その後ろの、
最上位でそれだけで置かれた `;` は、
[セミコロン](./flowchart.ja.md#セミコロン)と同じく落とします。
`flow F[x;]; A-->click;B; end ;  %% c` は、
`flow F[x;]; A --> click;B;` と `end %% c` に印字します。
後ろが閉じたディレクティブだけの `;` も落とします。
`flow F[x;]; A-->click;B; end ; %%{x}%%` は、
`flow F[x;]; A --> click;B;` と `end %%{x}%%` に印字します。
閉じていないディレクティブの前の `;` は残します。
自分の `;` を持つコメントの前の `;` も残します。
その `end` の行に、行が残す `;` があるからです。
`;` の後ろに文があるときは、`end` を行に残し、`;` も一緒に残します。
行の規則が無視する `;` が別の `;` に接し、
後ろに文かディレクティブがあるとき（`flow F[style:#x;]; A --> B; end ;;C`）は、
行を書かれたまま残します（[セミコロン](./flowchart.ja.md#セミコロン)を参照）。
行末まで `;` と U+2028 と U+2029 以外の空白だけのときはまとめて落とし、
`flow F[style:#x;]; A --> B; end ;;` は `end` を独立した行に印字します。

flowchart で `end` を行に残す所は、
[セミコロン](./flowchart.ja.md#セミコロン) が挙げています。
agentflow でも同じです。
角括弧のタイトルで終わる connector
文の後でディレクティブが空白を残す所も同じです。
`x["style:#x;"];connector c[t]; %%{init: {}}%% end;` がその例です。
角括弧のタイトルで終わる `flow` を開く行の後も同じで、
`x["style:#x;"];flow F[T]; %%{init: {}}%% end; end` がその例です。
裸の名前はその空白を名前の一部として読めるので、
`connector C; %%{init: {}}%% end;` の `end` は移します。

[fixture: kept-lines/end-kept-after-whitespace-after-an-empty-description-block]
[fixture: semicolons/end-kept-after-whitespace-before-a-directive]
[fixture: semicolons/end-moved-after-a-bare-connector-name]
[fixture: semicolons/end-kept-after-a-flow-title-before-a-directive]
[fixture: semicolons/end-moved-after-a-flow-title-and-data-block]

自分の行に置くと行の規則が member である `;` を無視するようになり、
その `;` がないと mermaid.js が flow に並べる member が、
順番まで同じにはならない所でも、`end` は行に残ります。
subgraph については[セミコロン](./flowchart.ja.md#セミコロン)が述べます。
`global` の中の `;` の文は、すべての flow からその member を除くので、
`global` がそれを持つ所では、flow の `;` は `end` を行に残しません。
そのうえで `global` は、自分の `;` がないと `;` を並べる flow がある所で、
自分の `end` を行に残します。
flow が `flow ";"` を持ち、その後に `global` がある所がその例です。

[fixture: semicolons/end-moved-after-a-second-member-semicolon]
[fixture: semicolons/end-kept-after-the-member-semicolon-of-a-global]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-global-takes]
[fixture: semicolons/end-kept-after-a-member-semicolon-after-a-flow-of-that-id]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-child-flow-gives]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-connector-gives]
[fixture: semicolons/end-moved-after-a-member-semicolon-that-a-redeclaration-gives]
[fixture: semicolons/end-kept-after-a-global-semicolon-that-keeps-a-member-out]
[fixture: semicolons/end-moved-after-member-semicolons-of-a-global-and-a-flow]
[fixture: semicolons/end-kept-after-a-global-semicolon-before-a-flow-line-that-stays]
[fixture: semicolons/end-kept-after-a-global-semicolon-where-a-child-flow-gives-the-member]

`;` の前の語のために行の文がまとまる行でも同じで、
`flow` の中の `A[style:#x]-->accTitle;:;;end;` は行に残ります。

[fixture: semicolons/end-kept-on-a-line-kept-for-the-word-acctitle]

そこと同じく、整形が印字する行で比べ、
ほかの所の style の並びの空白が mermaid.js に読ませる `;` も合わせます。

[fixture: semicolons/end-moved-beside-a-style-that-gives-the-member-semicolon]
[fixture: semicolons/end-moved-where-spacing-ends-style-match]
[fixture: semicolons/end-moved-where-spacing-ends-style-match-after-click]

空の説明ブロックの前の改行で空の文になる `;` も同じです。
`A accDescr {` のブロックを、
次の行の `};A-->click;` の前で閉じる形がその例です。

[fixture:
semicolons/end-moved-after-a-member-semicolon-that-a-body-line-break-gives]

書かれたまま印字する部分の後ろに続く行の残りも、
そこで改行するか後ろの `;` を落とすと、
メンバーか 2 つの文を区切る `;` が失われる所では、
同じように残ります ([1 行に 1 文](./flowchart.ja.md#1-行に-1-文) を参照)。
`flow O` と `A["style:#x"];;flow I` の後の `B["style:#x"];;end end;` と
`B["style:#x"];end;; end;` の行は、書かれたまま残り、`global` の後でも同じです。
そのような部分が別のそのような部分の内側にあるときは、
そこでも内側の部分の終わりで行を分けません。
`flow P` の中の、
`A["style:#x"];;flow O` と `C["style:#x"];;flow I` の後の
`B["style:#x"];;end; end end;` の行は、`flow O` の `end` の後で分けます。

[fixture: semicolons/end-kept-after-a-written-member]
[fixture: semicolons/end-kept-after-a-written-member-of-a-global]
[fixture: semicolons/line-split-after-the-outer-of-two-written-parts]
[fixture: semicolons/line-kept-for-a-separator-that-is-written]
[fixture: semicolons/line-kept-for-a-separator-that-is-written-in-a-global]

そこと同じく、整形が印字しない `;` は、member を与えません。
`B["style:#x"]; end accDescr {x} ;` の `end` は、自分の行に移ります。

[fixture: semicolons/end-moved-before-a-block-with-an-ignored-semicolon]

[fixture: semicolons/closing-semicolon-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-after-style-space-kept-line-dropped]
[fixture: semicolons/closing-semicolon-after-body-label-kept-line-dropped]
[fixture: semicolons/closing-semicolon-alone-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-tight-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-tab-after-kept-line-dropped]
[fixture: semicolons/closing-semicolons-after-kept-line-dropped]
[fixture: semicolons/global-closing-semicolon-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-statement-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-empty-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-comment-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-directive-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-semicolon-line-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-directive-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-before-statement-after-kept-line-kept]
[fixture: semicolons/closing-semicolon-before-comment-with-semicolon-kept]
[fixture: semicolons/closing-semicolon-without-kept-line-dropped]
[fixture: semicolons/closing-semicolon-without-space-after-kept-line-dropped]
[fixture: semicolons/closing-two-semicolons-adjacent-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-at-end-of-text-after-kept-line-dropped]
[fixture: semicolons/closing-semicolon-next-to-ignored-semicolon-dropped]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-dropped]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-before-closed-directive-kept-as-written]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-before-unclosed-directive-kept-as-written]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-before-comment-line-dropped]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-before-empty-line-dropped]
[fixture: semicolons/closing-semicolons-after-ignored-semicolon-at-end-of-text-dropped]
[test: agentflow: U+2028 after `end ;;` of a flow with an ignored `;`]
[test: agentflow: U+2029 after `end ;;` of a flow with an ignored `;`]
[fixture: semicolons/closing-semicolon-before-unclosed-directive-after-kept-line]
[test: agentflow: U+2028 after `end ;` of a flow on a kept line, then a statement]
[test: agentflow: U+2028 after `end ;` of a flow on a kept line, then a line break]
[test: agentflow: U+2028 after `end ;` of a flow on a kept line, then a comment]
[test: agentflow: U+2028 after `end ;` of a flow on a kept line, then a directive]
[test: agentflow: U+2028 after `end ;` of a flow on a kept line, then a second `;`]
[test: agentflow: U+2028 after `end ;` of a flow on a kept line, then the end of the text]
[test: agentflow: U+2028 between `end` and `;` of a flow on a kept line, then a comment]
[test: agentflow: U+2029 after `end ;` of a flow on a kept line, then a statement]
[test: agentflow: U+2029 after `end ;` of a flow on a kept line, then a line break]
[test: agentflow: U+2029 after `end ;` of a flow on a kept line, then a comment]
[test: agentflow: U+2029 after `end ;` of a flow on a kept line, then a directive]
[test: agentflow: U+2029 after `end ;` of a flow on a kept line, then a second `;`]
[test: agentflow: U+2029 after `end ;` of a flow on a kept line, then the end of the text]
[test: agentflow: U+2029 between `end` and `;` of a flow on a kept line, then a comment]

行の規則は、独立した行に移る `end` とその前の文字列を 2 つの行として読みます。
規則が無視する `;` が `end` と一緒にもう一方の行へ移るときは、
残る行では `end` の前の `;` が無視されるものになることがあります。
無視されるものと扱うのは、値の中の `;` や `click` のような語があるときなど、
その行の文がまとまって残るときと、`;` が行を終えていて、
前の文から読んで規則が当たるときです。
その `;` が行末になるときは、
`x["style:#y"]; c["a;b"]; w; end;` のように文がまとまって残る行では残し、
`x["style:#x"]-->direction; end; end` のようなほかの行では取り除きます。
`R["style:#x"]-->click;V[review];%%{init: {}}%% accDescr {} end;`
のように行末にならないときは、
その周りの空白をほかの無視される `;` の周りと同じように印字します。
`x["style:#y"]; w; %%{init: {}}%% end;` では文がそれぞれの行に移るので、
`w` の後ろの `;` は文を区切るだけです。
`accDescr {};accDescr {};end` のように、
無視される `;` が `end` の前に残るときは、
代わりにほかの `;` を無視されるものとは扱いません。

[fixture:
semicolons/moved-end-ignored-semicolon-at-line-end-dropped] [fixture:
semicolons/moved-end-ignored-semicolon-at-end-of-kept-line-kept] [fixture:
semicolons/moved-end-ignored-semicolon-before-directive-and-block] [fixture:
semicolons/header-line-block-semicolon-dropped]
[fixture: semicolons/moved-end-separator-before-directive]

`flow` の `end` の後ろに、同じ行で、外側の `flow` の `end` だけが続くときは、
内側の `end` も自分の行に移ります。
外側の `end` が、後ろに何も続かないときに移るのと同じです。
`flow F; flow G; A-->click;B; end end` は、各 `end` を自分の行に、
1 段ずらして置きます。
`flow` が 3 つのときも同じです。
閉じの行は、[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は `if (a) { if (b) { x(); } }` の閉じ波括弧を、
それぞれが閉じるブロックと同じ段の別々の行に印字します。
その間にそれだけで置かれた `;` は、外側の `flow` の文なので、
id が `;` の flow か connector がある図では、内側の `end` の後ろの自分の行に、
ほかの行と同じように印字します。
`end ; end` は、`end`、`;`、`end` を 3 行に印字します。
ほかの図ではその `;` を落とし、2 つの `end` を 2 行に印字します。
文をまとめて保つ行で文が続く `end` は、その文と、間にある閉じと一緒に残ります。
`flow F; flow G; A-->click;B; end end ; C` の閉じは残ります。
文の後ろにある閉じは、後ろに何も続かないとき、自分の行に移ります。
`flow F; flow G; A-->click;B; end; C; end` では、
最後の `end` だけがそうなります。
`end` の間か後ろにある U+2028 と U+2029 は、空白です。
Agentflow の `end` は、スペースとタブだけを取り、改行は取りません。
整形器は、残す行でも、ほかの行と同じように落とします。

[fixture: semicolons/nested-closings-after-kept-line]
[fixture: semicolons/nested-closings-style-space-after-kept-line]
[fixture: semicolons/nested-closings-three-after-kept-line]
[fixture: semicolons/nested-closings-comment-after-kept-line]
[fixture: semicolons/nested-closings-semicolon-between-after-kept-line]
[fixture: semicolons/nested-closings-semicolons-after-kept-line]
[fixture: semicolons/nested-closings-semicolon-after-outer-after-kept-line]
[fixture: semicolons/nested-closings-statement-between-closings]
[fixture: semicolons/nested-closings-statement-between-closings-closed-directive-before-statement]
[fixture: semicolons/nested-closings-statement-between-closings-unclosed-directive-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-ignored-semicolon-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-comment-line-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-empty-line-after-last-end]
[fixture: semicolons/nested-closings-statement-between-closings-at-end-of-text]
[fixture: semicolons/dropped-between-nested-closings]
[test: agentflow: U+2028 after the `;` after the inner `end` of nested flows, before a statement and the last `end`]
[test: agentflow: U+2029 after the `;` after the inner `end` of nested flows, before a statement and the last `end`]
[fixture: semicolons/nested-closings-statement-after-kept-line-kept]
[fixture: semicolons/nested-closings-line-break-between-after-kept-line]
[fixture: semicolons/nested-closings-without-kept-line]
[test: agentflow: U+2028 between two `end` of nested flows on a kept line]
[test: agentflow: U+2028 after the `;` between two `end` of nested flows on a kept line]
[test: agentflow: U+2028 after a space after the `;` between two `end` of nested flows on a kept line]
[test: agentflow: U+2028 after two `end` of nested flows on a kept line]
[test: agentflow: U+2029 between two `end` of nested flows on a kept line]
[test: agentflow: U+2029 after the `;` between two `end` of nested flows on a kept line]
[test: agentflow: U+2029 after a space after the `;` between two `end` of nested flows on a kept line]
[test: agentflow: U+2029 after two `end` of nested flows on a kept line]
[test: agentflow: U+2028 after the `end` of a flow on a kept line, then a line break]
[test: agentflow: U+2028 after the `end` of a flow on a kept line, then the end of the text]
[test: agentflow: U+2028 after the `end` of a flow on a kept line, then a statement]
[test: agentflow: U+2028 after the `end` of a flow on a kept line, then a line break and a statement]
[test: agentflow: U+2029 after the `end` of a flow on a kept line, then a line break]
[test: agentflow: U+2029 after the `end` of a flow on a kept line, then the end of the text]
[test: agentflow: U+2029 after the `end` of a flow on a kept line, then a statement]
[test: agentflow: U+2029 after the `end` of a flow on a kept line, then a line break and a statement]

文か名前が `accTitle`、`accDescr`、`click`、`call`、`href` で終わる場合は、
その後の区切りセミコロンを保ちます。
`direction` で終わる場合は、次の文字列が方向の値 (`TB`、`BT`、`RL`、`LR`、
`TD`) のときだけ保ちます。
そこで改行すると、mermaid.js は方向の行として読むためです。
値が続かない `A --> direction; B` は、`B` を自分の行に置きます。
`A --> 1click`、`A --> v*click`、`flow "a"click` のように、語の前に数の数字、
`v` と `*`、文字列だけがある場合も同じですが、
`A --> a-click` のように語がより長い id の一部である場合は違います。
対象にするどの版でも、区切りセミコロンを改行に置き換えると、
`A --> direction; TB` と `accTitle ; :` は図が変わり、
`call` と `B` を別々の行に置いた形は拒否されるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
数の後の `accTitle` と `accDescr` では、次の文が `:` で始まるときだけ保ちます。
`A --> 1accDescr;:` は 1 行のままにし、`A --> 1accDescr; B` は行を分けます。
`accTitle:` と `accDescr:` の値の中では数えません。
mermaid.js は値を行末まで読むからです。
id が `;` の flow か connector がある図では、
`flow` と `global` の中の `A --> 1accDescr;;:` の 2 つ目の `;` は、
印字に残る空の文なので、そこで行を分けます。
どちらの外でも、`A --> 1accDescr;%%{x}%%;:` は行を分けます。
2 つの `;` の間のディレクティブは語の行に残り、その前の `;` も残るからです。
後の行にあるディレクティブは語の行に残らないので、
語の後で mermaid.js が読む最初の `;` は残ります。
ディレクティブの行で、その前に何があっても同じです。
`click` を含む名前は、その後の id を、空白か `,` まで、
数字も含めて丸ごと読みます。
`flow click 1click ;A` は行を分け、`flow click click ;A` は保ちます。
最後のstyleが空で、その行に空の説明ブロックが続く場合も同じ行に保ちます。
`linkStyle 0 interpolate basis accDescr {} ;` のような、番号でリンクを指し、
`interpolate` のほかにスタイルを持たない `linkStyle` 文は、
描画のために 1 行のまま残します。
mermaid.js はブロックの後の空白を空白だけの style と読み、
リンクに `fill:none` を加えます。
ブロックを別の行にすると、
`themeCSS` がリンクに与える塗りがそのリンクに付きます。

[fixture: kept-lines/word-separator-kept]
[fixture: kept-lines/direction-before-other-text]
[fixture: kept-lines/word-after-a-number-separator-kept]
[fixture: kept-lines/word-after-a-v-separator-kept]
[fixture: kept-lines/word-after-a-string-separator-kept]
[fixture: kept-lines/accessibility-word-after-a-number-separator-kept]
[fixture: kept-lines/accessibility-word-after-a-number-separator-split]
[fixture: kept-lines/separator-before-empty-statement-and-colon-split]
[fixture: kept-lines/separator-before-empty-statement-and-colon-in-a-global-split]
[fixture: kept-lines/separator-before-directive-on-a-later-line-in-a-global-split]
[fixture: kept-lines/ignored-separator-before-directive-on-a-later-line-split]
[fixture: kept-lines/separator-before-directive-between-semicolons-and-colon-split]
[fixture: kept-lines/separator-before-directive-on-the-next-line-kept]
[fixture: kept-lines/separator-before-directive-on-a-later-line-between-separators-kept]
[fixture: kept-lines/separator-after-accessibility-value-ending-in-a-word-split]
[fixture: kept-lines/separator-after-click-context-id-split]
[fixture: kept-lines/separator-after-click-context-word-kept]
[fixture: kept-lines/name-ending-in-a-word-split]
[fixture: kept-lines/acc-descr-after-a-number-separator-split]
[fixture: kept-lines/acc-descr-after-a-number-before-a-member-colon-split]
[fixture: kept-lines/separator-before-dropped-empty-statement-and-colon-in-a-flow]
[corpus fixture: agentflow/gram-empty-description-splits-interpolate-spaces]

名前の後に語が 1 つある未閉鎖ディレクティブが、
`flow` と `global` の外で 1 行に単独で書かれていれば、
`%%{wrap foo;` のように後に続くセミコロンは除きます。
ディレクティブは改行とその後の空白も取るようになりますが、
対象にするすべての版が、2 つの形を同じに描くためです。
それ以外の未閉鎖ディレクティブを終えるセミコロンは元の位置に保ちます。
保つ行をまたぐ値とコメントは分断しません。
セミコロンの規則が見る文字をU+2028/U+2029が区切る位置も保ちます。
U+2028 をスペースに置き換えると、図が変わるためです。
agentflowのendとglobalはLFを取らず、実コメントには、
flowchartが頂点として読むパーセント文字の扱いを適用しません。

[fixture: kept-lines/unclosed-directive-alone-dropped]
[corpus fixture: agentflow/lex-style-trigger-ls-segment]

入力（エスケープ表記）: `"agentflow-beta TB\nA[Style:#x;y]"`。

[fixture: kept-lines/line-rule-nonmatch]

出力
([kept-lines/line-rule-nonmatch-output.mmd](../tests/fixtures/agentflow/kept-lines/line-rule-nonmatch-output.mmd)):

```mmd
agentflow-beta TB
  A[Style:#x;y]
```

### Blank lines

連続する空行を1つにします。
空白だけの行も同じで、文書とflow/globalの本文の両端の空行を落とします。
空行と空白とタブだけの行については、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、空行の連なりを 1 行にし、
ファイルやブロックの初めと終わりの空行を除きます。
値、データ、ディレクティブの内部の空行を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
引用符付きのラベルの内部の空行は、取り除くと、どちらの配置でも図が変わるため、
書かれたまま残します。
データブロックとディレクティブの内部の空行は、描かれるものを変えません。
データブロックの 2 つの項目の間の空行 1 つは残します。
規則 1 が残す位置で、
Prettier は JavaScript のオブジェクトの 2 つのプロパティの間の空行を 1
つ残します。

[fixture: blank-lines/data-block-entry-gap-kept]

文の中の空行は、つなぐ改行と一緒になくなります。
`A -->`、空行 2 つ、`B` は、`A --> B` と印字します。
自分だけの行にあるディレクティブの隣のように、文の部分の間の改行が残る所では、
空行の連なりは 1 つになります。
文字列や図形のラベルのようなテキストの中の空行と、
書かれたまま印字する文の空行は残します。
`accDescr` の波括弧の中の空行は、[Accessibility](#accessibility) のとおりです。

[fixture: blank-lines/inside-multi-line-statement]
[fixture: blank-lines/inside-multi-line-statement-beside-directive-line]
[fixture: blank-lines/inside-text-kept]
[fixture: blank-lines/inside-statement-as-written-kept]

agentflowのコメントはLFを残し、後続の空行を取りません。
空行の対応付けの既知の差異は適用しません。
既定のサイズによる分岐が通常の空行規則に優先します。

[corpus fixture: agentflow/lex-brace-string-keeps-blank-line]
[fixture: agentflow/blank-lines/directive-star-interior-moved]

[fixture: blank-lines/blank-comment-looking-content]
[fixture: blank-lines/blank-runs] [fixture: blank-lines/blank-value]

コンテナの `end` の前の空行は、消された `click` を持ち、
文がその行の最後に来て空白がない click 文の後では、残します。
mermaid.js は、そのような文の直後の `end` を拒否するからです。
詳しくは [Click statements](#click-statements) を参照してください。

[fixture: click-statements/erased-click-in-flow-then-empty-line-then-end]

空行の後に、その `end` の行にあるディレクティブの行が続くときは、
空行はディレクティブの前に残し、`end` の前には足しません。
`flow Alpha`、`click A href click "/go"`、空行、`%%{wrap}%% end` は、
`%%{wrap}%%` の前に空行を 1 つ置いて印字します。
空行の前に `;` だけの行があるときも同じです。

[test: agentflow: an empty line before directives on the line of end after an erased click]
[test: agentflow: a semicolon line and an empty line before directives on the line of end]

入力（エスケープ表記）: `"agentflow-beta TB\nA\n%% c\n\n\nB"`。

[fixture: blank-lines/blank-comments]

出力
([blank-lines/blank-comments-output.mmd](../tests/fixtures/agentflow/blank-lines/blank-comments-output.mmd)):

```mmd
agentflow-beta TB
  A
  %% c

  B
```

### Comments

実コメントの前に連続する通常の区切りと最上位の空文も取り除きます。

[fixture: comments/repeated-separators-before-comment]
[fixture: comments/comment-looking-values] [fixture: comments/comments-align]

独立したコメントを近隣の文に揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
コメントのテキストは保ちますが、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
行末の空白とタブは落とします（`A %% c;  ` は `A %% c;` と印字します）。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。

[fixture: comments/comments-align] [fixture: comments/comment-trailing]
[fixture: comments/comment-line-ending-ignored-semicolon-trailing-whitespace-removed]
[fixture: comments/trailing-comment-semicolon-trailing-whitespace]
[fixture: comments/trailing-comment-semicolon-trailing-whitespace-statements]
[fixture: comments/trailing-comment-semicolon-trailing-whitespace-header-and-lines]

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
agentflowではセミコロンや説明の閉じ記号の後も実コメントです。
その直前の通常の区切りセミコロンは、[Semicolons](#semicolons)のとおり落とし、
コメントは、規則 1 が与える空白 1 つの後に置きます。
ただし、
名前が空白を取る所は除きます（[Names and headings](#names-and-headings)
を参照）。
通常サイズのコメントはLS/PSを通ってLFかEOFまで続きます。
開始済みのID内の%%はIDの文字です。
ラベル側の空白はラベルの節に従います。

[fixture: comments/comment-label]
[fixture: comments/comment-label-spaces-unsafe]

文字列、markdown、分割ラベル、アクセシビリティ、コールバック、データでは、
コメントに見える文字も値です。

[fixture: comments/comment-looking-values]

裸の%%と仕様が受理する見出し前のパーセント波括弧コメントも保ちます。
上限超過時の共通領域は既定のサイズによる分岐に従います。

入力（エスケープ表記）: `"agentflow-beta TB\nA;%% c\nB"`。

[fixture: comments/comment-after-semicolon]

出力
([comments/comment-after-semicolon-output.mmd](../tests/fixtures/agentflow/comments/comment-after-semicolon-output.mmd)):

```mmd
agentflow-beta TB
  A %% c
  B
```

ヘッダーより前のコメント行と指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: comments/comments-align] [fixture: directives/directives-align]

### Directives

除去で区切りが生まれないため、内容、順序、後続行の桁位置を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
独立したディレクティブを揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ印字行の中のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
独立したディレクティブは、前後の文と同じ段に揃えます。
ただし、消された `click` を持ち、行の最後に来る click 文の直後の、
互いに接する指令だけの行は、
1 列目に置きます（[Click statements](#click-statements) を参照）。
通常の隙間に空白を置く場合は、行内のディレクティブの両側に空白を置きます。
`accTitle:` と `accDescr:` のコロンの後も同じです。
2 つの `|` の間のリンクのラベルの前の隙間には空白がなく、
そこのディレクティブは `|` に接し、
後ろに空白を 1 つ置きます（詳しくは
[ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照）。
`A -->|%%{init: {}}%%t| B` は `A -->|%%{init: {}}%% t| B` と印字します。
ラベルの前の空白を書かれたとおりに保つ所では、隙間も書かれたままで、
`A -->|%%{init: {}}%%-y| B` は変えません。
図形のラベルと flow の題は引用符つきで印字します。
12.0.0 と 12.3.0 は、ディレクティブと開きの引用符の間の空白を拒否するので、
ディレクティブは引用符に接します。
`A[%%{init: {}}%%t]` は `A[%%{init: {}}%%"t"]` と印字します。
2 つの `|` の間に残るリンクのラベルを閉じる `|` の後のノードは、
空白をちょうど 1 文字置いて読むので、
ディレクティブの両側に空白 1 つずつを置くと、空白が 2 つ残ります。
12.0.0 と 12.3.0 は `A -->|x.y| %%{init: {}}%% B` を拒否するので、
そこのディレクティブは 1 つの空白の後ろに置き、ノードに接します。
`A -->|x.y|%%{init: {}}%%B` は、
`A -->|x.y| %%{init: {}}%%B` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
2 つの矢印の間に印字するラベルの後のノードには、通常の隙間があります。
`A -->|x|%%{init: {}}%%B` は `A -- x --> %%{init: {}}%% B` と印字します。
見出しの区切りの後のディレクティブは、本文へ移します。
閉じたものは、後続文の前の自分の行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
ほかのものは、後続文との接触の有無を保って、その文と一緒に移します。
行の保持ですでに保つ行は分けません。

後続の文を自分の行に移すのは、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
[flowchart](./flowchart.ja.md#1-行に-1-文) と
[swimlane](./flowchart.ja.md#1-行に-1-文) の図も、
ヘッダーの区切り `;` の後の文を自分の行に置きます。

[fixture: directives/header-directive-before-body]
[fixture: directives/header-directive-touching-body]
[fixture: directives/header-touching-kept-line]
[fixture: directives/node-after-link-label-one-space]
[fixture: directives/link-label-directive-touching-text-space-added]
[fixture: directives/label-starting-apart-directive-touching-kept]
[fixture: directives/quoted-label-directive-touching-quote-kept]
[fixture: directives/directive-gap] [fixture: directives/directive-header]
[fixture: directives/directive-multiline] [fixture: directives/directive-touch]
[fixture: directives/directive-value] [fixture: directives/directives-align]
[fixture: agentflow/directives/directive-star-interior-moved]

閉じていないディレクティブの中身と、ディレクティブを止めるセミコロンを保ちます。
ただし、
単独の行のディレクティブの後で [行の保持](#kept-lines)
が除くセミコロンは別です。
名前の文字と、ラベルが続くラベルコメントの前の空白が一般規則に優先します。
トークン内のディレクティブは仕様の拒否のままで、
受理する文字やデータを修復しません。

[fixture: directives/directive-eof]

入力（エスケープ表記）: `"agentflow-beta TB;%%{init: {}}%%A"`。

[fixture: directives/header-init-directive-touching-body]

出力
([directives/header-init-directive-touching-body-output.mmd](../tests/fixtures/agentflow/directives/header-init-directive-touching-body-output.mmd)):

```mmd
agentflow-beta TB
  %%{init: {}}%%
  A
```

ヘッダーより前の指令の行は、1 列目に置きます。
書かれた字下げより読みやすい形で、
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: directives/directives-align]

### Default size branches

agentflowは既定でコメントを保ち、50000 UTF-16単位を超えると読みが変わるため、
flowchartとは別の規則です。
frontmatterとディレクティブを除き、CRLFを1単位、
サロゲート対を2単位として測ります。

[fixture: default-size-branches/size-utf16-surrogate]

50000以上なら図の全文と末尾をそのまま保ちます。
通常の本文の字下げは、fixture の引用符付きラベル内にある、
コメントらしい文字に対する mermaid.js の扱いを変えます。
描かれる文字と形が変わります。
詳しくは [Trailing whitespace](#trailing-whitespace) を参照してください。

[fixture: default-size-branches/size-preserving-to-fallback-unsafe]

書かれたまま残す文では、綴りも置き換えません。
長い綴りにすると、文が限度を越えるためです。
`agentflow-beta<` の記号も、`B -->|yy| C` の `|` もそのままです。
向きのない見出しは、向きを書くと文が 50000 に届く場合、向きなしで残します。

[fixture: default-size-branches/size-at-limit-header-and-label-kept]
[fixture: default-size-branches/size-below-planned-header-direction-kept]

未満でも、印字計画の長さが50000未満に収まるときだけ通常配置を適用し、
それ以外は全文と末尾を保ちます。
通常の配置で 50000 未満の文が 50000 を超える場合も、同じ差が現れます。
対象にするどの版でも、この fixture の 49999 単位の入力と、
通常の配置の 50001 単位の文は異なる図になります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: default-size-branches/size-below-planned-crossing]

通常の配置がラベルの両側に足す `"` は、印字計画の長さに数えます。
500 個のラベルにそれぞれ 2 つの `"` が付く 47500 単位の図は、
印字した文が 50000 未満に収まるので、通常の配置で印字します。

[fixture: default-size-branches/size-below-with-added-quotes]

ホストが戻す BOM がある場合は、テキスト全体と末尾を書かれたまま残します。
字下げでテキストが増える場合も、対象にするすべての版で、
どちらの配置でも図が変わるため、書かれたまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
末尾の LF でテキストが増える場合と、空白の削除で減る場合も、
書かれたまま残します。
末尾の LF のない 50000 単位のテキストが前者で、
LF を足すと 50001 単位になります。
mermaid.js は、ラベルの中のコメントらしい文字を、50000 単位では保ち、
50001 単位では落とします。
後者は、末尾に空白 3 つがある 50003 単位のテキストで、
空白を除くと 50000 単位になり、ラベルがコメントらしい文字を保ちますが、
書かれたテキストは落とします。
どちらも、対象にするどの版でも、描かれる文字と形が変わります（詳しくは、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)）。
上限に合わせて著者のコメントを消しません。
frontmatterには保護付きYAML整形を使え、CR/LF変換も共通のままです。
ホストが戻すBOMはエスケープしたテストの文字列で、
サイズ境界でのCRLFはcorpusで確認します。

[fixture: default-size-branches/size-final-line-feed-crossing]
[fixture: default-size-branches/size-trailing-spaces-crossing]
[test: agentflow: size-bom-grow-unsafe]
[corpus fixture: agentflow/comment-default-size-above-crlf]

記録済みの範囲で計画を測り、出力の再解析やサイト設定の推測はしません。

たとえば`tabWidth: 0`の固定入力`size-utf16-exact-zero`は、UTF-16が50000単位、
コードポイントが49999です。
出力は本文の先頭の空白2つと末尾を含め、入力と同じです。
空白を1つに揃えると、Unicodeの文字数で誤って判断したことになります。

[fixture: default-size-branches/size-utf16-exact-zero]

### Direction

[方向](./flowchart.ja.md#方向)の `TD` と、
[字下げ](./flowchart.ja.md#字下げ)の例外と同じ理由です。
`direction` の文の `TD` は、いちばん外側の段でも `TB` と印字します。
テキストが dagre を選ばないときは、どの `TD` も `TB` と印字します。
dagre を選ぶのは、`agentflow` の下の `layout` があればそれ、
なければ最上位の `layout` が、`dagre` か、
mermaid.js が登録していない名前の場合です。
そのときは対象にする版のすべてが 2 つを同じに描くからです。
整形ツールが設定を読み落とすかもしれないテキスト（読み込めない frontmatter、
または `%%}%%` を含む行）は、dagre を選ぶものとして扱います。
テキストが dagre を選び、外とつながらない `flow` の中に、何段目であっても、
自分の向きがなく、メンバーがあり、外とつながらない `flow` があるとき、
外側の `flow` に向きを与える文の `TD` は残します。
同じ id の全部の `flow` の、最後の `direction` の文です。
その文の `TD` と `TB` では、対象にする版のすべてが内側を違って並べます。
外側のほかの `TD` は `TB` と印字します。
`flow` が外につながるかは、[向き](./flowchart.ja.md#方向)の subgraph と同じで、
`flow` の id と、その中の node との接続も、
その `flow` を外につなぐものとして数えます。
subgraph と違い、`flow` に自分の向きがないのは、
同じ id を持つどの `flow` にも `direction` の文がないときだけです。
mermaid.js は後の `flow` の向きも取るからです。

[fixture: direction/statement-td-holding-flow-linked-to-its-id]
[fixture: direction/statement-td-holding-flow-with-a-later-direction]
[fixture: direction/statement-td-before-another-in-the-outer-flow]
[fixture: direction/statement-td-before-a-later-flow-with-the-outer-id]
[fixture: direction/statement-td-in-a-later-flow-with-the-outer-id-kept]
[fixture: direction/statement-td-in-a-later-flow-with-the-outer-id-without-dagre]

`flow` のメンバーは、仕様が定めるものです。
`accTitle` と `accDescr` の文の値もそれに入ります。
図に node `A` があるとき、`flow` の中の `accTitle: A` は、
文 `A` と同じようにその node を `flow` に与え、`global` の中では、
その node をすべての `flow` から外します。
図の何も指さない値は、図に何も加えません。

[fixture: direction/statement-td-holding-flow-with-title-member] [fixture:
direction/statement-td-holding-flow-with-description-member] [fixture:
direction/statement-td-holding-flow-with-description-block-member] [fixture:
direction/statement-td-holding-flow-with-title-naming-no-node] [fixture:
direction/statement-td-member-released-by-global-title]
[fixture: direction/statement-td-holding-flow-with-title-member-without-dagre]
[fixture: direction/statement-td-holding-flow-with-description-member-without-dagre]
[fixture: direction/statement-td-holding-flow-with-description-block-member-without-dagre]

`flow` か `global` ブロックの `end` の行で始まる `direction` 文は、
自分の行に置きます。
理由は、[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)が、
サブグラフについて述べるとおりです。
そこと同じく、行の `direction` 文より前に向きの言葉がある行と、
行の規則が無視する `;` が `direction` 文の前か後にある行は、
書かれたまま残します。

[fixture: direction/end-before-ignored-semicolon-after-direction-kept]
[fixture: direction/end-before-direction-after-semicolon]
[fixture: direction/global-end-before-direction-after-semicolon]
[fixture: direction/end-before-direction-text-block-kept]
[fixture: direction/global-end-before-direction-text-block-kept]

字下げでは、アクセシビリティより先に方向文を読めます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
語と、`TD` 以外の方向の値と、前後の無視される文字を保ちます。
その文字の中の空白とタブの連なりは、
空白 1 つで印字します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
文の中の改行は、[複数行の文](./flowchart.ja.md#複数行の文)のとおりにつなぎます。
文の中にディレクティブがあるときは、改行を残します。
Mermaidは順に試す方向の選択肢と、その選択肢内の最後の出現で方向を決めます。
最後の方向らしい語へ選び直さず、通常の隙間だけを整えます。
`direction` は値の前のキーワードです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
その間の空白とタブを空白 1 つにします。
無視される文字の後の、行末の空白とタブは取り除きます。
行末の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除くからです。
Prettier は `a = 1;   ` を `a = 1;` と印字します。
`direction LR %% d;  ` は `direction LR %% d;` と印字します。

[fixture: direction/direction-td-holding-flow]
[fixture: direction/direction-text]
[corpus fixture: agentflow/lex-direction-value-priority]
[fixture: direction/direction-block-directive]
[fixture: direction/direction-gaps]
[fixture: direction/direction-keyword-directive]
[fixture: direction/direction-lowercase-text]
[fixture: direction/direction-lowercase-value]
[fixture: direction/direction-title-column]
[fixture: direction/direction-value-directive]
[fixture: direction/direction-comment-mark-semicolon-trailing-whitespace-dropped]
[fixture: direction/direction-comment-mark-semicolon-trailing-tab-dropped]
[fixture: direction/direction-td-holding-flow-without-dagre] [fixture:
direction/statement-td-kept-holding-flow-of-a-connector-without-dagre]
[fixture: direction/direction-td-holding-flow-with-an-unloaded-frontmatter]
[fixture: direction/direction-td-holding-flow-with-an-unloaded-frontmatter-and-spore-overlap]
[fixture: direction/direction-td-holding-flow-with-a-removed-line]

非方向行の字下げでdirectionと、その後の空白とTB/BT/RL/LR/TDが、
方向文として読まれる場合は元の桁位置を保ちます。
`accDescr: direction TD` を字下げすると、
対象にするどの版でもアクセシビリティのテキストが変わるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ディレクティブを除いた文字と、
アクセシビリティの語に次行の値を結合した文字で見ます。
小文字などの似た綴りは該当しません。
逆に、実際の方向文は`tabWidth: 0`でも本文の字下げを正にします。
style の前置きがある方向文でこの字下げを取り除いた形は、
対象にするどの版も拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: direction/planned-title-direction]
[fixture: direction/planned-description-direction]
[fixture: direction/zero-title-indented]
[fixture: direction/zero-description-indented]
[fixture: direction/zero-style-direction]

印字器が 1 行に保つ行で、先頭の桁から中身のある説明ブロックで始まり、
同じ区間のブロックの後ろに direction の文がある行も、字下げを元のまま保ちます。
行の文は通常の規則で印字します。
字下げすると、direction 行がブロックごと読み、
説明は空になるためです（[字下げ](./flowchart.ja.md#字下げ)を参照）。

[fixture: direction/joined-direction-column-zero]
[fixture: direction/joined-direction-end-of-text]
[fixture: direction/split-direction-after-description]
[fixture: direction/unclosed-directive-before-direction]
[test: agentflow direction after a U+2029 and a comment line]

無視される `;` が別の `;` と隣り合い、行を書かれたまま残す場合も同じです。
`accDescr {style:#x} direction LR;;A` は、`flow` の中でも、先頭の桁に残します。
字下げすると、対象にするどの版でもアクセシビリティのテキストが変わるからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`;` がない場合、1 つだけの場合、行末の `;;` をまとめて落とす場合は、
説明と方向を別の行に移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従う形です。
[flowchart](./flowchart.ja.md#1-行に-1-文)、[state](./state.ja.md#1-行に-1-文)、
[ER](./er.ja.md#1-行に-1-文) の図も、
閉じた説明ブロックの後の文を自分の行に置きます。

[fixture: direction/verbatim-direction-description]
[fixture: direction/verbatim-direction-description-in-flow]
[fixture: direction/style-description-direction-split]
[fixture: direction/direction-description-run-at-line-end-split]

入力（エスケープ表記）: `"agentflow-beta TB\nflow F\ndirection TD\nA\nend"`。

[fixture: direction/direction-td-printed-tb]

出力
([direction/direction-td-printed-tb-output.mmd](../tests/fixtures/agentflow/direction/direction-td-printed-tb-output.mmd)):

```mmd
agentflow-beta TB
  flow F
    direction TB
    A
  end
```

`A[x`、U+2028、`%% direction LR`、改行、`]` のように、
ラベルに含まれないコメントが U+2028 や U+2029 に続くとき、
その前の文字を空白として印字すると、コメントは同じ行で文字の後に続きます。
コメントに `direction`、空白、方向の値があり（値は次の行でもかまいません）、
コメントの中の `direction` より前に U+2028 も U+2029 もないと、
その行は方向の行になり、mermaid.js はテキストを拒否するか、
そこから方向を読みます。
そのため、そのコメントが文の最初の行にあるときは、
その行を書かれたまま印字します。
そのようなコメントを持つ `flow` や `connector` の見出しも同じで、
`flow` の見出しには、その段の字下げを付けます。
コメントが後の行にあるときは、文を書かれたまま印字します。
ただし、その前にある複数の行にわたる裸のラベルには、
ほかの場所と同じく引用符を付けます。
詳しくは [同じに描かれるラベル](./compatibility.ja.md#同じに描かれるラベル)
を参照してください。
ラベルの中では方向の行は読まれません。
そのため、コメントを持つ形、リンク、見出しが、
コメントより前の最後の改行より前から始まるとき、
またはコメントの行にある引用符付きの文字の U+2028 や U+2029
より前から始まるときは、整形します。

[test: agentflow: formats a label whose comment after U+2028 holds direction without a value]
[test: agentflow: formats a heading whose comment holds direction without a value]
[test: agentflow: formats a label whose comment follows a U+2028 of a quoted label]
[test: agentflow: formats a heading whose comment follows a U+2028 of a quoted title]
[test: agentflow: formats a label whose comment stands after a line break in the brackets]
[test: agentflow: formats a link label whose comment stands after a line break after the |]
[test: agentflow: formats a label whose comment with a directive follows a line break in a quoted label]
[test: agentflow: keeps a link label where the brackets of an earlier label close before the comment]
[test: agentflow: keeps a label as written where only the later direction in the comment has a value]
[test: agentflow: quotes a bare label before a link label that stays as written]
[test: agentflow: keeps a label as written where a comment after U+2028 holds a direction]
[test: agentflow: keeps a quoted label as written where a comment after U+2028 holds a direction]
[test: agentflow: keeps a label as written where the direction after U+2029 has its value on the next line]
[test: agentflow: keeps a label as written where a directive stands before the comment with a direction]
[test: agentflow: keeps a link label as written where a comment after U+2028 holds a direction]
[test: agentflow: keeps a flow heading as written where a comment after U+2028 holds a direction]
[test: agentflow: keeps a connector as written where a comment after U+2029 holds a direction]
[test: agentflow: formats a label with a comment after U+2028 that holds no direction]
[test: agentflow: keeps as written a statement whose second line holds a comment with a direction]
[test: agentflow: keeps as written a link label on a later line with a comment with a direction]
[test: agentflow: formats a label with a comment whose direction follows another U+2029]

### Accessibility

[アクセシビリティの行](./flowchart.ja.md#アクセシビリティの行)
を同じ理由で再利用します。
その図種の理由がなければ兄弟の図種に揃えるためです。
agentflowの通常のアクセシビリティ行に固有の理由はないので、C4、class、
usecaseと両方のgraphで、`accTitle: value`と`accDescr: value`に揃えます。
コロンを語に接し、両端をtrimした値の前にASCII空白1つを置き、
インラインの`%%`と`#`を値の文字として保ちます。
`accDescr` の値の中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`accTitle` の連なりは、対象にするどの版も、
ブラウザがツールチップとして表示する title に描くので、
書かれたまま残します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: accessibility/tight-colon] [fixture: accessibility/spaced-colon]
[fixture: accessibility/value-runs-collapsed]
[fixture: accessibility/inline-percent-hash]
[fixture: accessibility/inline-comment-mark-semicolon-trailing-whitespace-trimmed]
[fixture: accessibility/acctitle-runs-kept]
[test: agentflow accTitle runs beside U+2028, U+2029, and U+00A0]

空と空白だけの値も`accTitle:`または`accDescr:`の文として保ち、
後ろに空白を足しません。
空の `accTitle:` や `accDescr:` の後の空白は行末に立ち、
Prettier は行末の空白とタブを取り除くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白のない形を与えます。

[fixture: accessibility/empty-title] [fixture: accessibility/empty-description]
[fixture: accessibility/accessibility-empty-null]
[corpus fixture: agentflow/db-acctitle-eof]
[corpus fixture: agentflow/db-accdescr-eof]

通常の次行の値はMermaidの読みどおりにつなぎます。
アクセシビリティのキーワードは図のタイトルか説明を与えるので、
そのコロンは [規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は `x = {a :\n   1};` を `x = { a: 1 };` と印字し、
値をキーと同じ行に置きます。

[fixture: accessibility/next-line-values]

flowchartと異なり、コロンの後のコメントらしい行も値の文字なので、
その行を値としてつなぎ、次の文を別に保ちます。

[fixture: accessibility/next-line-percent-value]

文中にディレクティブがあれば、短い形の空白は当てません。
継続行とディレクティブ行をキーワードより1段深く置き、文字を保ちます。
コロンの前の改行は、そこに何も置かずにつなぎます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンに与える形だからです。
コメントやディレクティブの隣の改行と、その前の空白を残します。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
空白を含むテキストも書かれたまま残します。
動かすと mermaid.js が拒否する後続の行は、元の位置に残します。

[fixture: accessibility/inline-directive-kept]
[fixture: accessibility/break-before-colon-joined]
[fixture: accessibility/next-line-directive-kept]
[fixture: accessibility/title-directive-continuation]
[corpus fixture: agentflow/db-accdescr-directive-next-line]
[corpus fixture: agentflow/lex-directive-acctitle-next-line]

文をまとめて保つ行に別の文があるときは、アクセシビリティの文字と、
`;`の脇の空白を、書かれたまま残します。
[行の保持](#kept-lines)を参照してください。
行に 1 つだけあるアクセシビリティの文は、値が `;` を含んでいても、
[`;` を含む行](./compatibility.ja.md#-を含む行)の述べるとおりに印字します。
行の上で文の前や後ろにあるディレクティブは、別の文ではありません。
複数行に書かれた文は、文を区切る `;` を含んでいても、つなぎます。
ほかの `;` がない行では、プリンタが文を 1 行ずつに分けて置くので、
その文だけをつなぎます。

[fixture: accessibility/semicolon-value-kept]
[fixture: accessibility/neighbour-semicolon-kept]
[test: a directive after an ignored semicolon in an accessibility line of a graph diagram]
[test: a directive before a description of a graph diagram that holds a semicolon]

`;` があるだけでは、行をつなぐ妨げにはなりません。

[fixture: accessibility/next-line-semicolon-joined]

方向の文字列がある行は[方向の節](#direction)に従い、原文、改行、
桁位置を保ちます。
ただし、アクセシビリティの文が始まって終わる行は、
[字下げ](./flowchart.ja.md#字下げ)のとおり、桁位置のほかを整えます。
ほかの文書化された保持行の理由も優先します。

[fixture: direction/direction-title-gaps-formatted]

[fixture: accessibility/direction-text-column-kept]
[fixture: accessibility/next-line-direction-kept]

通常の字下げは`tabWidth: 0`でも同じ正の最小幅を使い、
`useTabs`も同じタブの1段を使います。
両方の設定で保持の例外も保ちます。
字下げを 0 にすると、mermaid.js の読みが変わります。
`accTitle: direction LR` や `accDescr: direction LR` のように、
字下げされていれば方向文になる行は、先頭の桁にあると図のタイトルか説明になり、
`style A fill:red direction LR` はそこで拒否されます。
そのため、
`tabWidth` の指定にかかわらず最小幅を保ちます（[Direction](#direction)を参照）。

[fixture: accessibility/zero-width] [fixture: accessibility/tabs]
[fixture: direction/zero-title-indented]
[fixture: direction/zero-description-indented]
[fixture: direction/zero-style-direction]

CRの正規化と、外側の隙間で受理するNBSP・U+2028・U+2029、
値内部のUnicodeの文字と保持する`;`の脇のUnicode空白も、
flowchartと同じ理由で同じ規則を使います。
Prettier は、キーのコロンをキーに接して印字し、
後ろに ASCII 空白 1 つを置くので、アクセシビリティのコロンの外側で、
受理される隙間の空白とタブの形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
アクセシビリティの値の内部にある NBSP・U+2028・U+2029 は、
保持するセミコロンの脇も含め、空白に置き換えると、、
どちらの配置でもアクセシブルなテキストが変わるため、書かれたまま残します。
`accTitle : one`、NBSP、`;`、U+2028、`two` のタイトルは、NBSP を含んで描かれ、
NBSP を空白に置き換えると別のタイトルになります。
U+2028 と U+2029 は、[行の保持](./agentflow.ja.md#kept-lines) のとおり、
セミコロンの規則が読むテキストの境界でもあります。
これらのケースはエスケープしたテストに置きます。

[corpus fixture: agentflow/lex-acctitle-u2028]
[corpus fixture: agentflow/lex-accdescr-u2029]
[corpus fixture: agentflow/lex-accessibility-semicolon-value]

[test: graph accessibility: agentflow cr-lines]
[test: graph accessibility: agentflow unicode-gaps]
[test: graph accessibility: agentflow unicode-values]
[test: graph accessibility: agentflow unicode-semicolon-kept]

説明ブロックも兄弟の図種に揃える同じ理由で、
[アクセシビリティの行](./flowchart.ja.md#アクセシビリティの行)と
[複数行の値](./flowchart.ja.md#複数行の値)を再利用します。
文字と注釈類のない通常の閉じたブロックの内側は、空白や空行があっても`{}`です。
外側の語と波括弧の隙間は、元が接していても空白 1 個にします。
語と本文の開始を見分けやすくするためで、`accDescr {}` と印字します。

[fixture: accessibility/empty-block-touching-keyword]

[fixture: accessibility/empty-block-tight]
[fixture: accessibility/empty-block-spaced]
[fixture: accessibility/empty-block-lines]

内側で受理するNBSP・U+2028・U+2029の空白も落とします。

[test: accessibility blocks: agentflow empty-block-unicode]

保持行とディレクティブの内部は原文の配置を保ちます。
空の説明ブロックの両方の波括弧に接するディレクティブは、接したまま残します。
Prettier は `x = {  /*c*/  };` を `x = {/*c*/};` と印字します。
そのため、波括弧の中のコメントだけには、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。

[fixture: accessibility/empty-block-semicolon-kept]
[fixture: accessibility/empty-block-directive-kept]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: accessibility/block-tight-text]
[fixture: accessibility/block-spaced-text]
[fixture: accessibility/block-padded-text]
[fixture: accessibility/block-left-padding-only]
[fixture: accessibility/block-right-padding-only]

閉じた説明ブロックの本文は`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
flow または global の本文でも、行は同じように印字します。
mermaid.js はそのテキストを flow のメンバーにも加えます。
それは図の名前でなければ何も描かず、
書いた形か印字する形が図の名前になるテキストは、
空白を書かれたまま残します（詳しくは
[subgraph か flow の中の説明ブロック](./compatibility.ja.md#subgraph-か-flow-の中の説明ブロック)
を参照）。
閉じていないディレクティブは、
flowchart の [複数行の値](./flowchart.ja.md#複数行の値) と同じく読み、
印字します。
後ろに続くものはその行に乗って書かれたまま残り、ディレクティブの行は、
ブロックのほかのディレクティブの行と同じく印字します。

[fixture: accessibility/global-description-member-lines-aligned]
[fixture: accessibility/flow-description-directive-lines-at-the-ends-aligned]
[fixture: accessibility/flow-description-blank-lines-at-the-ends-dropped]
[fixture: accessibility/flow-description-unclosed-directive-line-before-the-closer-aligned]
[fixture: accessibility/flow-description-directive-line-with-closer]
[fixture: accessibility/global-description-blank-lines-collapsed]
[fixture: accessibility/flow-description-comment-line-at-the-start-is-text]
[fixture: accessibility/flow-description-comment-line-at-the-end-is-text]
[fixture: accessibility/flow-description-comment-line-between-text-lines-is-text]

`{` が `accDescr` の行にあるとき、単独行の閉じ括弧は、
0桁目でも字下げされていても`accDescr`に揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの深さを与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。

[fixture: accessibility/block-close-column-zero]
[fixture: accessibility/block-close-indented]
[fixture: accessibility/block-comment-looking-line-close-column-zero]
[fixture: accessibility/block-comment-looking-line-close-indented]

`{` が、`accDescr` の行かディレクティブの後の単独行にあるときは、
`{` を文より 1 段内側に置きます。
これは独立した行のディレクティブと同じ段です。
括弧の間の行は `{` より 1 段内側に、閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。

[fixture: accessibility/brace-after-a-directive]

`tabWidth: 0`の本文の最小幅でも同じ空ブロックと閉じ括弧の規則を使います。

[fixture: accessibility/block-zero-width]

未閉鎖の説明ブロックの行は、閉じたブロックと同じく、開始行より 1 段深く置き、
その後は[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
そこに書かれた空白、タブ、空行を落として、改行 1 つで文章を終えます。
どちらの配置でも `}` は足しません。
mermaid.js は閉じていないブロックのアクセシビリティの説明を描かず、
閉じたブロックの説明は描くためです。
flowchart と異なり、コメントに見える説明行も値であり、
字下げは同じブロックの文脈の規則に従います。
トップレベルの説明ブロックでは、コメントに見えるテキスト行も、
開始行より 1 段深く置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの深さを与えます。
Prettier がブロック内の各行をその深さに置くためです。
文法が割り当てる閉じた空の説明文は別の文で、Nameとclick内ではIgnoredTextです。
空のstyleと後続の空の説明ブロックは行の保持に従って同じ行に保ちます。
文の先頭にある、消される空の文字列、空のmarkdown文字列、空のcallは文ではなく、
`tokenless-empty-forms`として拒否します。

[corpus fixture: agentflow/db-accessibility-unclosed-block]
[corpus fixture: agentflow/db-accessibility-block]

[fixture: accessibility/accessibility-block]
[fixture: accessibility/accessibility-comment-looking-line-indent-alternative]
[fixture: accessibility/accessibility-comment-is-value]
[fixture: accessibility/accessibility-empty-block]
[fixture: accessibility/accessibility-lines]
[fixture: accessibility/accessibility-open-eof] [fixture:
accessibility/accessibility-open-end-whitespace] [fixture:
accessibility/accessibility-open-empty] [fixture:
accessibility/accessibility-open-end-spaces] [fixture:
accessibility/accessibility-open-end-directive] [fixture:
accessibility/accessibility-open-end-directive-line]

入力（エスケープ表記）:
`"agentflow-beta TB\naccTitle:Compact title\naccDescr:Compact description"`。

出力
([accessibility/tight-colon-output.mmd](../tests/fixtures/agentflow/accessibility/tight-colon-output.mmd)):

```mmd
agentflow-beta TB
  accTitle: Compact title
  accDescr: Compact description
```

入力（エスケープ表記）: `"agentflow-beta TB\naccDescr {a}\nA[Block spacing]"`

出力
([accessibility/block-tight-text-output.mmd](../tests/fixtures/agentflow/accessibility/block-tight-text-output.mmd)):

```mmd
agentflow-beta TB
  accDescr: a
  A["Block spacing"]
```

入力（エスケープ表記）:
`"agentflow-beta TB\naccDescr: previous description\naccDescr { }\nA[Empty spacing]"`

出力
([accessibility/empty-block-spaced-output.mmd](../tests/fixtures/agentflow/accessibility/empty-block-spaced-output.mmd)):

```mmd
agentflow-beta TB
  accDescr: previous description
  accDescr {}
  A["Empty spacing"]
```

入力（エスケープ表記）:
`"agentflow-beta TB\naccTitle:\n%%{init: {}}%%\nTitle after directive\nA[Continuation]"`。

出力
([accessibility/title-directive-continuation-output.mmd](../tests/fixtures/agentflow/accessibility/title-directive-continuation-output.mmd)):

```mmd
agentflow-beta TB
  accTitle:
    %%{init: {}}%%
    Title after directive
  A["Continuation"]
```

説明ブロック（`accDescr { … }`）のテキストの行は、空白で終わることがあります。
テキストの行の行末の空白、タブ、フォームフィードは落とします。
空白とタブを落とすのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の表の「行の終わり」の行が、
与える形です。
フォームフィードは、
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
が述べるとおり、そこの空白と同じに印字します。
数える版の図は、それらがなくても変わりません。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
固定した版の Db が行末のそれらを持つ図種では、
この変更は
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
が定める種類の例外です。
閉じたディレクティブの後ろに、
同じ行ではほかのディレクティブかブロックの `}` しか続かないとき、その前の空白、
タブ、フォームフィードの連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行の何かの後ろのコメントの前に空白 1 つを置くのと同じです。
U+2028 と U+2029 はテキストの行を終わらせないので、本文の途中にあるものは、
同じ行でその前にある本文との間の空白とタブとともに、書かれたまま残ります。
テキストの先頭や末尾のものを落とす場合は、
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
が述べます。
行の規則が無視する `;` の前の空白とタブは、
テキストのほかの連なりと同じに印字します。
ただし、テキストの末尾については、後で述べる例外があります。
コロンの形で印字しないブロックでは、テキストの末尾に例外があります。
コロンの形になるブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)で定めます。
独立した行の `}` まで空白しか続かないところでは、
U+2028 や U+2029 を横の空白とともに落とし、行の規則が無視する `;` の前の空白は、
空白 1 つにします。
その `;` が `accDescr` と `{` のある行にあるときは、
同じ行でその後に U+2028 か U+2029 があるか、
空白とディレクティブだけを挟んで前にもう 1 つの `;` があれば、
ブロックを書かれたまま残します。
その `;` の行の `}` まで U+2028 と U+2029 以外の空白しか続かないところでは、
`;` の前の空白を印字しません。
その空白の間にディレクティブがあっても、`{` の行にテキストがあれば同じです。
ただし、空白とディレクティブだけを挟んで前にもう 1 つの `;` があるときは、
ブロックを書かれたまま残します。
ブロックを書かれたまま残さず、`;` の後にディレクティブもないところで、
`;` のどちらかの側に空白があれば、`}` の前に空白 1 つを置きます。
整形器は、ブロックが波括弧を残し、`}` の前に空白以外のものが続くところでは、
テキストの行末の、空白、タブ、
フォームフィードでない空白文字（たとえば no-break space）を、
書かれたまま残します。
ほかのところと、テキストが 1 行だけで、その行が `{` の行であるところでは、
空白やタブがその位置にあるときと同じ形で印字します。
最後でないテキスト行の行末では、no-break space と U+3000 は、
アクセシビリティのテキストが変わるので、書かれたまま残ります。

[test: accessibility blocks: agentflow runs before an ignored semicolon that text follows]
[test: accessibility blocks: agentflow runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: agentflow runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: agentflow no-break space on the line of the brace before a directive line]
[test: accessibility blocks: agentflow no-break space before a comment line stays]
[test: accessibility blocks: agentflow no-break space before a directive line after text stays]
[test: accessibility blocks: agentflow no-break space in a block printed with the colon is left out]
[test: accessibility blocks: agentflow no-break space on the line of the brace before a comment line]
[fixture: accessibility/block-run-before-ignored-semicolon]
[fixture: accessibility/block-trailing-whitespace]
[fixture: accessibility/block-trailing-tab]
[fixture: accessibility/block-trailing-before-comment-looking-line]
[fixture: accessibility/block-trailing-before-directive-line]
[fixture: accessibility/block-trailing-before-closed-directive]
[fixture: accessibility/block-trailing-semicolon]
[fixture: accessibility/block-trailing-text-on-brace-line]
[test: accessibility blocks: agentflow no-break-space-at-line-ends]
[test: accessibility blocks: agentflow line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: agentflow line-separator-after-the-opening-brace]
[test: accessibility blocks: agentflow whitespace-before-line-separators-kept]
[test: accessibility blocks: agentflow whitespace-at-the-end-of-the-text]
[test: accessibility blocks: agentflow run-before-a-directive-in-a-flow]

### Multiline statements and values

通常のアクセシビリティのコロン行と、注釈類のない閉じた空の説明ブロックは、
[アクセシビリティ](#accessibility)に従い行をつなぎます。

[fixture: accessibility/next-line-values]
[fixture: accessibility/empty-block-lines]

文の中の改行は、つないだ行を mermaid.js が同じに読むなら、つなぎます。
そのため、複数行に書かれた文は、1 行に書いたときの形で印字します。
残る改行と、`click` の文の id より後の行が 1 列目に立つことは、
[複数行の文](./flowchart.ja.md#複数行の文)が述べるとおりです。

[fixture: multiline-statements-and-values/direction-line-title-kept]
[fixture: multiline-statements-and-values/direction-line-label-kept]
[fixture: multiline-statements-and-values/direction-line-after-direction-joined]
[fixture: multiline-statements-and-values/callback-name-line-break-kept]
[fixture: multiline-statements-and-values/click-line-rule-after-id-kept]

[flowchart](./flowchart.ja.md#複数行の文) と同じく、
行の規則が別の `;` を無視するかは、つないだ行を書かれたまま読み、
空白なしでも読んで決めます。
`A["style:"]-->`、改行、`|text|B["#x;"]` は改行を残します。

[fixture: multiline-statements-and-values/line-rule-match-across-lines-kept]

[複数行の値](./flowchart.ja.md#複数行の値)を再利用します。
[アクセシビリティ](#accessibility) の説明本文の字下げを除き、
値の後続行の桁位置は文字だからです。
改行を残すところでは、通常の継続トークンをさらに1段深くします。
ただし、flowchart が最初の行の深さに印字する、閉じ括弧や `|` だけの行は別です。
文字列、markdown、分割文字、Name、データ、
ディレクティブの後続行の桁位置を保ちます。
idと呼び出しの後のclickの隙間に、余分な空白単位を足すと、
拒否される場合があります。
詳しくは[clickの文](#click-statements)を参照してください。
agentflowが閉じ波括弧の後で畳むのは直後のLF前の行空白だけです。
それ以降の空のLFと、LS/PS/VT/FF/NBSPを含む元の値の行を保ちます。
Prettier が文字列の内容を書かれたまま印字するので、
引用符の中のテキストの空白と改行は残します。
不透明なデータの閉じ括弧をアクセシビリティの閉じ括弧として揃えません。
mermaid.js は、その後の空行と、その次の行の先頭の空白を、
頂点のテキストに持ちます。
エスケープで書いたラベル `"a}  \n\n  b"` のテキストは `a}\n\n  b` です。
その空行を取り除くと、、どちらの配置でも図が変わります。
その後の行頭の空白は、書かれたまま残します。
引用符付きのラベル内の U+2028 は、書かれたままにします。
改行に置き換えると、、どちらの配置でも図が変わるためです。
agentflow のノードの引用符で囲んだラベルの中の U+2028 は、書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[corpus fixture: agentflow/lex-brace-string-keeps-blank-line]
[corpus fixture: agentflow/lex-quoted-u2028]
[test: agentflow: a U+2028 inside a quoted label of a node]

[fixture: multiline-statements-and-values/brace-blank-kept]
[fixture: multiline-statements-and-values/multiline-chain]
[fixture: multiline-statements-and-values/multiline-string]
[fixture: multiline-statements-and-values/closing-pipe-after-a-comment]

入力（エスケープ表記）: `"agentflow-beta TB\nA\nclick A\ncb"`。

[fixture: multiline-statements-and-values/multiline-click]

出力
([multiline-statements-and-values/multiline-click-output.mmd](../tests/fixtures/agentflow/multiline-statements-and-values/multiline-click-output.mmd)):

```mmd
agentflow-beta TB
  A
  click A cb
```

### Chains and line wrapping

[連鎖](./flowchart.ja.md#連鎖)と
[折り返し](./flowchart.ja.md#折り返し)と同じく、著者が選ぶ文の境界を保ち、
`printWidth`で辺を再配置しません。
長い行は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従って保ちます。
Prettier にない種類の隙間には、
[フローチャートが印字する形](./flowchart.ja.md#折り返し)を使うためです。
ただし、1行に書いたデータブロックは、その行が`printWidth`より広く、
[データブロック](#metadata-blocks)の条件を満たすときに、複数行で印字します。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
明示的に分けた文、反復と原文の順序を保ち、繰り返す辺は、
mermaid.js が 2 つの `A --> B` 文を 2 本の辺として描き、
片方を削ると 1 本になるので残します。
agentflowの振り分け、生成ID、完了順のコンテナーでは順序が観測できます。
2 つのリンク文、2 つのノードの宣言・更新文、
または 2 つの `flow` ブロックを入れ替えると、図が変わります。
Dbの正規化で等しくても、ドメインの形、数値やプロトタイプ名のオペランド、
実体参照、HTML、診断に関わる綴りを保ちます。
ノード ID の数字は、書かれたまま残します。
ID は名前で、`1 --> A` と `01 --> A` は、対象にする版のすべてが違って描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: chains-and-line-wrapping/long-chain]
[fixture: chains-and-line-wrapping/order-repeated]
[fixture: chains-and-line-wrapping/repeated-edges]
[fixture: chains-and-line-wrapping/numeric-ids-kept]

入力（エスケープ表記）: `"agentflow-beta TB\nA[first]\nA[second]"`。

[fixture: chains-and-line-wrapping/order-sort-unsafe]

出力
([chains-and-line-wrapping/order-sort-unsafe-output.mmd](../tests/fixtures/agentflow/chains-and-line-wrapping/order-sort-unsafe-output.mmd)):

```mmd
agentflow-beta TB
  A["first"]
  A["second"]
```

### Trailing whitespace

[スタイルの行末の空白](./flowchart.ja.md#スタイルの行末の空白) と同じ理由です。
テストは、CSS が空白として読む末尾の空白、タブ、
改ページを除いたスタイルを比べます。
ノードの `style` は、印字が落とす末尾のほかの空白も除いて比べます。
詳しくは [スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
を参照してください。
ただし、空白だけのstyleには書かれた空白1文字が必要です。
害のない外側とstyle末尾の空白を落とします。
コンマ、classDefのエスケープしたコンマ、ディレクティブ、無視セミコロン、
空の説明で分かれた空白だけのstyleを保ちます。
最初のstyleの追加空白は先頭の値の文字で、
[Single space gaps](#single-space-gaps) のとおりに落とします。
名前の末尾は名前と見出しに従います。
ラベルが続くときのラベルコメントの前の空白、文字列、データ、ディレクティブ、
値の後続行の空白も保ち、コメントは [Comments](#comments) に従います。
禁止されるclass/コールバック/titleの空白は拒否のままで、
サイズ保護が削除に優先します。
引用符付きの頂点ラベルに `before`、コメントに見える行、`after` がある、
50000 単位の境界の図では、`A` を 0 桁目に保ちます。
`A` の前に空白を 2 つ足すと、対象にする版の mermaid.js のすべてが、
コメントに見える行をラベルから落とすためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: trailing-whitespace/trailing-comment]
[fixture: trailing-whitespace/trailing-name-dropped]
[fixture: trailing-whitespace/trailing-null-style]
[fixture: default-size-branches/size-preserving-to-fallback-unsafe]

[flowchart](./flowchart.ja.md#スタイルの行末の空白)と同じく、
バックスラッシュで終わる `linkStyle` は、その後の空白も 1 文字として保ちます。

[fixture: trailing-whitespace/link-style-backslash-at-end-kept]

入力（エスケープ表記）:
`"agentflow-beta TB\nA   \nA-->B \t\nstyle A fill:red \t"`。

[fixture: trailing-whitespace/trailing-exterior]

出力
([trailing-whitespace/trailing-exterior-output.mmd](../tests/fixtures/agentflow/trailing-whitespace/trailing-exterior-output.mmd)):

```mmd
agentflow-beta TB
  A
  A --> B
  style A fill: red
```

### Line terminators

[行末](./compatibility.ja.md#行末)と同じ理由です。
Mermaidは読む前にCRLFとCRをLFへ変え、PrettierはendOfLineの改行を出力します。
LS/PSを一般的な改行にせず、値、コメント、style行の区間、
未閉鎖ディレクティブの境界で保ちます。
受理される通常の見出しや演算子の空白は整えられますが、必須の空白1文字と、
名前をclickのIDとして読むのを終える空白はそれぞれ保ちます。
NELは空白ではありません。
BOMとfrontmatterの共通の制限も適用します。
不可視文字はfixtureに直接書かず、エスケープしたケースで確認します。

入力`"agentflow-beta TB\r\nA[\"a\r\n b\"]\r\n"`は、
出力`"agentflow-beta TB\n  A[\"a\n b\"]\n"`になります。

[test: agentflow: eol-crlf]

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`style A fill:#F9F,stroke:#ABCDEF` は `style A fill: #f9f, stroke: #abcdef`
と印字します。
agentflow 図の `style`、`classDef`、`linkStyle` 文のスタイルの色が対象です。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
Prettier の CSS 整形が `color: #AABBCC` を `color: #aabbcc` と印字するので、
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。

[fixture: colors/colors-in-lower-case]

設定のセレクターが、色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/colors-kept-where-css-reads-fill]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/agentflow/colors/colors-in-lower-case-input.mmd)):

```mmd
agentflow-beta TB
A --> B
C:::c
style A fill:#F9F,stroke:#ABCDEF
classDef c fill:#DEADBE
linkStyle 0 stroke:#FF0000
linkStyle default stroke:#ABCDEF
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/agentflow/colors/colors-in-lower-case-output.mmd)):

```mmd
agentflow-beta TB
  A --> B
  C:::c
  style A fill: #f9f, stroke: #abcdef
  classDef c fill: #deadbe
  linkStyle 0 stroke: #ff0000
  linkStyle default stroke: #abcdef
```

### Quotes

引用符で囲まれた flow と connector の名前は、
flowchart の subgraph の名前の条件に従い、引用符なしで印字します。
（[Quotes](./flowchart.ja.md#quotes)）。
mermaid.js の文書の例は引用符なしでそれぞれ 17 回と 2 回書き、
引用符つきでは一度も書いていないためです。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`flow "My Flow"` は `flow My Flow` と、`flow "my-team"` は `flow my-team` と、
`connector "Join"` は `connector Join` と印字します。
複数のラベルからなる名前（`connector I "" J`）は書かれたままにします。
`direction` で終わる名前は、後ろに方向の名前が続くとき、書かれたままにします。
引用符を取り除いた形は、
対象にするどの版も拒否するためです（`flow "xdirection"` と次の行の
`TB --> B`（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照））。
間にコメント行があれば 2 つはつながらないので、
その前の `flow "xdirection"` は引用符を外します。

[fixture: quotes/names-next-to-a-direction-line]

引用符で囲んだ名前の後のディレクティブは、名前の後に何が続いても、
引用符を残す理由になりません。
mermaid.js がそれを取り除くからです。
`connector "x" %%{x}%%` の後にスペースかタブがあって行かテキストが終わる形は
`connector x %%{x}%%` と印字し、
`flow "x" %%{x}%% ["T"]` は `flow x %%{x}%% ["T"]` と印字します。
ディレクティブの後に、改行しない空白のように名前の別の文字が続くときは、
名前は書かれたまま残ります。

[test: agentflow: a quoted name, a directive, a semicolon and a comment]
[test: agentflow: a quoted name, a directive and a semicolon at line end]
[test: agentflow: a quoted name, a directive and a space at line end]
[test: agentflow: a quoted name, a directive and a tab at line end]
[test: agentflow: a quoted name, a directive and spaces at the end of the text]
[test: agentflow: a quoted name and a directive before a title]
[test: agentflow: a quoted name and a directive before a data block]
[test: agentflow: a quoted name and a directive before a semicolon that stays]
[test: agentflow: a quoted name, a directive and a no-break space]
[test: agentflow: a quoted name, a directive and U+2028]

角括弧の中の connector のタイトルは、2 つの例と同じく引用符つきで印字します。
`connector C [Merge results]` は `connector C["Merge results"]` と印字します。
mermaid.js はどちらの形のタイトルも同じテキストとして読みます。
タイトルを引用符で囲むのは、文字列にしても同じ描画になる場合です。
空白だけでなく、両端に空白、タブ、改行がなく、`"` を含まず、
バッククォートで始まらないものです。
バッククォートで始まると、文字列は Markdown として読みます。
`[a/b]` は `["a/b"]` に、`[<b>x</b>]` は `["<b>x</b>"]` に、
`[日本語]` は `["日本語"]` に印字し、``[`md`]`` は書かれたままです。
足す `"` を mermaid.js が HTML の属性の一部として読むときは、
テキストを引用符で囲みません。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
タイトルは、コメント、`;`、ディレクティブの前でも引用符で囲みます。
文字列はそれらを取り込まないためです。
`connector C3 [T]%%{init: {}}%%` を印字すると、
`connector C3["T"]%%{init: {}}%%` になります。
コメントが続く名前は引用符を外します。
コメントの前には空白 1 つを置き、mermaid.js は同じ名前を読むためです。
`flow "C" %% note` と `flow "C"%% note` は `flow C %% note` と印字します。

[fixture: quotes/names-without-quotes] [fixture: quotes/names-that-need-quotes]
[fixture: quotes/names-with-letters-and-keyword-units]
[fixture: quotes/names-with-runs-without-quotes]
[fixture: quotes/link-labels-starting-with-underscore]
[fixture: quotes/connector-titles-in-quotes]
[fixture: quotes/connector-titles-as-written]
[fixture: quotes/names-and-titles-before-a-comment]
[fixture: quotes/name-before-an-empty-comment]
[fixture: quotes/name-touching-comment]
[fixture: quotes/title-equals-after-tag-kept]

flow のタイトルと形のラベルも、例と同じく引用符つきで印字します。
例では 17 個のタイトルと 47 個のラベルを、
いずれも引用符なしでは一度も書いていないためです。
`flow F [T]` は `flow F["T"]` と、`A[Start]` は `A["Start"]` と印字します。
リンクのラベルは、2 つの例と同じく引用符なしで印字します。
`A -->|"text"| B` は `A -- text --> B` と印字します。
（[辺のラベルの書き方](./flowchart.ja.md#辺のラベルの書き方)を参照）。
ただし、2 つの矢印の間のラベルに `--` があるときは、
字句解析器がそこでテキストを終えるので、
引用符を残します（`A -- "a--b" --> B`）。
リンクのラベルの `%%` はコメントを始めないので、
`%%` を含むラベルも同じく矢印の間に移します。
`A -->|"a%%b"| B` は `A -- a%%b --> B` と印字します。
`|` の間に残る `%%` を含むラベルは、引用符を残します（`A -->|"a%%.b"| B`）。
引用符がないと、字句解析がそこの `%` を拒否するからです。
テキストを引用符で囲む条件は、connector のタイトルと同じです。
コメント行の後、単独の行にあるディレクティブの後、U+2028 や U+2029 の後など、
印字の行の最初の単位であるラベルは、mermaid.js がそこで文字列を拒否するので、
書かれたままにします。
行の先頭にあるラベルでも、その行が前の行につながるときは、
1 行に書いたときと同じに印字します。
詳しくは [Multiline statements and values](#multiline-statements-and-values)
を参照してください。
mermaid.js は `A["x"]` を文字列、`A[x]` をテキストとして読み、
Db の `labelType` は前者が `string`、後者が `text` ですが、
描かれる図は同じです。
（[同じに描かれるラベル](./compatibility.ja.md#同じに描かれるラベル)）。

[fixture: quotes/labels-over-lines]
[fixture: quotes/heading-title-over-lines-with-a-kept-body]
[fixture: quotes/flow-titles-in-quotes] [fixture: quotes/labels-in-quotes]
[fixture: quotes/labels-after-a-comment-line]
[fixture: quotes/labels-after-a-directive-line]
[fixture: quotes/edge-labels-with-two-dashes]
[fixture: quotes/edge-labels-with-percent]
[fixture: quotes/edge-labels-with-percent-between-pipes]
[fixture: quotes/flow-title-over-lines-before-a-written-end]
[fixture: quotes/label-over-lines-before-a-direction-line]
[fixture: quotes/connector-title-over-lines-before-a-direction-line]
[fixture: quotes/flow-title-over-lines-before-a-direction-line]
[fixture: quotes/label-joined-beside-a-kept-line-break]
[test: agentflow: a label over lines on a line that ends in U+00A0 after a
style] [test: agentflow: a shape
label over lines on a line that ends in U+00A0 after a style]

書かれたまま印字する文では、`-- "box"-->` のように、
リンクのラベルが開き矢印か閉じ矢印に接していれば、引用符を残します。
引用符がないと、ラベルの文字が矢印の一部に読まれることがあります。
`--xb -->` と `-- a--->` は、`--"xb" -->` と `-- "a-"-->` とは違う図になります。

[fixture: quotes/link-label-touching-closing-arrow]
[fixture: quotes/link-label-touching-opening-arrow]

入力
([quotes/names-without-quotes-input.mmd](../tests/fixtures/agentflow/quotes/names-without-quotes-input.mmd)):

```mmd
agentflow-beta TB
flow "Main"
A --> B
end
flow "My Flow" [T]
C --> D
end
flow "F3"["T"]
E --> F
end
flow "F4"@{ x: 1 }
G --> H
end
connector "Join"
connector "Join2" ["Merge results"]
connector "J3"@{ x: 1 }
flow "my-team"
M --> N
end
connector "my-join"
flow Already
I --> J
end
```

出力
([quotes/names-without-quotes-output.mmd](../tests/fixtures/agentflow/quotes/names-without-quotes-output.mmd)):

```mmd
agentflow-beta TB
  flow Main
    A --> B
  end
  flow My Flow["T"]
    C --> D
  end
  flow F3["T"]
    E --> F
  end
  flow F4@{ x: 1 }
    G --> H
  end
  connector Join
  connector Join2["Merge results"]
  connector J3@{ x: 1 }
  flow my-team
    M --> N
  end
  connector my-join
  flow Already
    I --> J
  end
```

入力
([quotes/connector-titles-in-quotes-input.mmd](../tests/fixtures/agentflow/quotes/connector-titles-in-quotes-input.mmd)):

```mmd
agentflow-beta TB
connector C1 [Merge results]
connector C2 [ Padded ]
connector C3 [x-y]
connector C4 [A,b: c!]
connector C5 [1.5]
connector C6[Touching]
connector C7 ["Already"]
connector C8 [Done?]@{ x: 1 }
```

出力
([quotes/connector-titles-in-quotes-output.mmd](../tests/fixtures/agentflow/quotes/connector-titles-in-quotes-output.mmd)):

```mmd
agentflow-beta TB
  connector C1["Merge results"]
  connector C2["Padded"]
  connector C3["x-y"]
  connector C4["A,b: c!"]
  connector C5["1.5"]
  connector C6["Touching"]
  connector C7["Already"]
  connector C8["Done?"]@{ x: 1 }
```

入力
([quotes/labels-in-quotes-input.mmd](../tests/fixtures/agentflow/quotes/labels-in-quotes-input.mmd)):

```mmd
agentflow-beta TB
A[text]
B["text"]
C(Is it ready?)
D{Decision}
E[(Database v2)]
F[a/b]
G[`md`]
H -- text --> I
H -->|"text"| I
J -->|"a/b"| K
flow F1[title]
E1
end
flow F2["title"]
G1
end
```

出力
([quotes/labels-in-quotes-output.mmd](../tests/fixtures/agentflow/quotes/labels-in-quotes-output.mmd)):

```mmd
agentflow-beta TB
  A["text"]
  B["text"]
  C("Is it ready?")
  D{"Decision"}
  E[("Database v2")]
  F["a/b"]
  G[`md`]
  H -- text --> I
  H -- text --> I
  J -->|a/b| K
  flow F1["title"]
    E1
  end
  flow F2["title"]
    G1
  end
```

### Frontmatter YAML

YAML は、ほかの場所の YAML と同じく、Prettier の YAML 整形で整形します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
危険な文字は、読みを保つため残します。
詳しくは [フロントマター](./compatibility.ja.md#フロントマター)
を参照してください。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
不正なYAML、HTMLタグの開始、整形で区切りが現れる場合を保ちます。
YAMLにはsignificantIndentationWidthの共通の最小幅1を使います。
tabWidthが0でも同じで、agentflow本文も同じ最小幅を使います。
frontmatterのtitle/configはアクセシビリティや不透明なデータとは別です。
frontmatterをまたぐHTMLには本文だけを見る仕様を使い、
素の mermaid.js の前処理を真似て本文の引用符を変えません。

[fixture: frontmatter-yaml/frontmatter-delimiter-guard]
[fixture: frontmatter-yaml/frontmatter-delimiter-padding]
[fixture: frontmatter-yaml/frontmatter-html-guard]
[fixture: frontmatter-yaml/frontmatter-indented]
[fixture: frontmatter-yaml/frontmatter-yaml]
[fixture: frontmatter-yaml/frontmatter-zero-block-scalar]
[fixture: frontmatter-yaml/frontmatter-zero-width]

入力（エスケープ表記）: `"---\ntitle: [\n---\nagentflow-beta TB\nA"`。

[fixture: frontmatter-yaml/frontmatter-invalid]

出力
([frontmatter-yaml/frontmatter-invalid-output.mmd](../tests/fixtures/agentflow/frontmatter-yaml/frontmatter-invalid-output.mmd)):

```mmd
---
title: [
---
agentflow-beta TB
  A
```

### Final newline

[空行](./flowchart.ja.md#空行) と
[ディレクティブ](./flowchart.ja.md#ディレクティブ) と同じく、
見出しだけの場合も含め、通常の受理ファイルを設定された改行1つで終えます。
未閉鎖の説明ブロックの中で終わるテキストも同じです
([Accessibility](#accessibility) を参照)。
ほかの EOF まで続く値、およびサイズ保護された末尾は保ちます。
値の文字を足したりサイズ境界を越えたりすると読みが変わるためです。
null の style に必要な空白は改行の前に保ち、
コメントの文字は [Comments](#comments) に従います。
EOF では、`style A` の後の空白 2 つを保ちます。
空白を除いた `style A` は、
対象にする版の mermaid.js のすべてが拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
閉じていないディレクティブの後にも、テキストは改行 1 つで終わります。
テキストがディレクティブの直後で終わるときも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える改行を足します。

[fixture: final-newline/final-comment]
[fixture: final-newline/final-open-description]
[fixture: final-newline/final-empty-style-spaces]

入力（エスケープ表記）: `"agentflow-beta TB\nA\n\n\n"`。

[fixture: final-newline/final-ordinary]

出力
([final-newline/final-ordinary-output.mmd](../tests/fixtures/agentflow/final-newline/final-ordinary-output.mmd)):

```mmd
agentflow-beta TB
  A
```

### Markdown fences

[Markdown のコードブロック](./compatibility.ja.md#markdown-のコードブロック)
と同じく、外側の字下げを除いた図に単独ファイルと同じ規則を使います。
コードブロックの囲み、リスト、引用の字下げはMarkdownが付けます。
最上位、入れ子リスト、引用、設定、値、ディレクティブ、Name、
大きな保持本文について、ホストと字下げを除いたDbを別に確認します。
Prettierはブロック最終行の末尾空白を落とし、
最後の空白だけのstyleが拒否され得ます。
この制限は処理を返した失敗入力にも適用し、
単独ファイルの値を削る許可にはなりません。
サイズ境界は外側の字下げを除いた本文で判断します。

[fixture: markdown-fences/markdown-list-payload]

入力（エスケープ表記）: `"agentflow-beta TB\nA-->B"`。

[fixture: markdown-fences/markdown-top-payload]

出力
([markdown-fences/markdown-top-payload-output.mmd](../tests/fixtures/agentflow/markdown-fences/markdown-top-payload-output.mmd)):

```mmd
agentflow-beta TB
  A --> B
```

### Click statements

[トークンの間の空白](./flowchart.ja.md#トークンの間の空白)と、
[複数行の文](./flowchart.ja.md#複数行の文)のコールバック値の保持を再利用します。
callの括弧前の空白は名前だからです。
最初のclick語の後の害のない隙間と、
隙間全体を占めるタブを整え（詳しくは [Single space gaps](#single-space-gaps)
を参照）、ID・リスト・値以降を保ちます。
href/callの有無、target、記号・数値・プロトタイプ名のID、穴、
URLとtooltipの空白、引数を渡す2つ目のcallも含みます。
tooltip 内の空白の連続は、書かれたままにします。
tooltip を持つ `title` 属性には連なりがそのまま入ります。
連なりを空白 1 つに替えると、ブラウザが示す tooltip が、対象にするどの版でも、
どちらの配置でも変わります。
callback と tooltip が接しているときは、接したままにします。
`click A cb"tip"` は名前が `cb"tip"` の callback で、tooltip がありません。
クリックは関数 `cb"tip"` を呼び、SVG に `title` 属性がありません。
`click A cb "tip"` は、対象にするどの版でも、どちらの配置でも、`cb` を呼び、
`title="tip"` があります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
agentflowのtextBeforeUrl/textBeforeTooltipには、消されるclick、
空の説明・文字列・markdown・callを、各節点と元の隙間で保ちます。
隙間全体を占めるタブは除きます。
clickを除くどれも、hrefの両側に置けます。
コールバック名とtargetの前には前置部分の欄がありません。
tooltip/target前に必須の空白は1文字のままで、そこのタブは空白 1 つに印字し、
末尾の空の説明は後続文とします。
消される前置きを保ちます。
仕様はそれを受理し、`click`を予約語として扱って拒否するflowchartの規則は、
agentflowには当てません。
消される部分は描画を何も変えず、書き手だけが直せる誤りのこともあるので、
印字した方が読みやすくなります（詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照）。

[corpus fixture: agentflow/gram-url-tooltip-whitespace-only]

[fixture: click-statements/callback-padding-unsafe]
[fixture: click-statements/callback-tooltip-touching-kept]
[fixture: click-statements/tooltip-required-tab]
[fixture: click-statements/url-form-kept]
[fixture: click-statements/prefix-gaps-before-url-kept]
[fixture: click-statements/prefix-gaps-before-url-tooltip-kept]
[fixture: click-statements/prefix-gaps-before-callback-tooltip-kept]

click 文の文字列（`href` の後の URL、id の後の文字列、
ツールチップ）の前の U+2028 と U+2029 は、ほかの図種の `"` の前の文字と同じに、
空白 1 つに印字します。
ただし、[行区切り](./sequence.ja.md#行区切り)が残す所は除きます。
`click A href`、U+2028、`"/u"` は `click A href "/u"` に印字します。
どちらの形も、対象の版すべてで同じに描きます。

[test: agentflow: U+2028 before the string of a click href]
[test: agentflow: U+2028 before the string after the id of a click]
[test: agentflow: U+2028 before the tooltip after the string of a click]
[test: agentflow: U+2028 before the tooltip after the call of a click]
[test: agentflow: U+2029 before the string of a click href]
[test: agentflow: U+2029 before the string after the id of a click]
[test: agentflow: U+2029 before the tooltip after the string of a click]

固定のリンクtarget前のタブは、tooltip の前と同じに、空白 1 つに印字します。
保持するclickの前置き内のディレクティブも接触する隙間を保ちます。

[fixture: click-statements/target-required-tab]
[fixture: click-statements/prefix-with-directive]

click 文の `href` は、`click A call ()href click "/u"` のように、
空の呼び出しの `)` に接したまま残します。
対象にするどの版も、間に空白を置いた形を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: click-statements/blank-call-then-href-kept]

消された空の説明ブロック、空の markdown 文字列、空の文字列は、
続く `href` か URL に接したまま残します。
`click A accDescr {}href "/u"`、`click A "``"href "/u"`、
`click A href """/u"` は変えません。
対象にするどの版も、間に空白を置いた形を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: click-statements/empty-description-then-href-kept]
[fixture: click-statements/empty-markdown-then-href-kept]
[fixture: click-statements/empty-string-then-url-kept]

消された `click` を持つ click 文は、`click A href click "/u"`、
`click A click "/u"`、`click A href "u" click "tip"`、
`click A cb click "tip"` です。
この文の後ろに、文に接し、互いに接する指令のほかに、何も続かないとき、
この文がその行の最後に来る、と言います。
落とされる `;` と、行の終わりの空白は数えません。

文がその行の最後に来て、その直後の行が、互いに接する指令だけか、
空の説明ブロックだけのとき、直後の行は 1 列目に置きます。
`click A href click "/u"` の次の行に `%%{init: {}}%%` か `accDescr {}`
を置く形です。
mermaid.js は、行を読む前に、指令と、テキストのない説明ブロックを取り除きます。
この文の次の行が空白だけの行、文、コンテナの `end` のときは、
文の行の終わりの空白 1 文字が文を終わらせていなければ（後で述べます）、
拒否します。
空行、1 列目の `;` だけの行、コメント行、後ろにコメントが続く指令の行、
テキストの終わりのときは、読みます。
文と同じ字下げの指令や空の説明ブロックは、取り除かれると空白だけの行になるので、
対象にするどの版も、どちらのレイアウトでも拒否します。
1 列目の指令や空の説明ブロックは、取り除かれると空の行になります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
空の説明ブロックは、`accDescr {}` と、それに印字される書き方です。
`accDescr{}`、`accDescr { }`、キーワードと波括弧の間のタブ、
波括弧を別々の行に置く書き方がそうです。
消された `click` を持たない click 文の後の空の説明ブロックは、文です。
`click A accDescr {}href "/u"` のように、
消された空の形だけを持つ click 文の後でも、文の字下げに置きます。

[fixture: click-statements/erased-click-then-directive-line]
[fixture: click-statements/erased-click-then-directive-line-at-the-end]
[fixture: click-statements/erased-click-in-flow-then-directive-line]
[fixture: click-statements/erased-click-then-two-touching-directives-line]
[fixture: click-statements/erased-click-in-flow-then-two-touching-directives-line]
[fixture: click-statements/erased-click-then-empty-description-block]
[fixture: click-statements/erased-click-then-empty-description-block-at-the-end]
[fixture: click-statements/erased-click-in-flow-then-empty-description-block]
[fixture: click-statements/erased-click-in-global-then-empty-description-block]
[fixture: click-statements/click-then-empty-description-block-kept]
[fixture: click-statements/empty-forms-then-empty-description-block-kept]

コンテナの `end` の行で、`end` の前にあるのが、
閉じていて互いに接する指令だけなら、その指令は独立した行に移ります。
詳しくは [ディレクティブ](#directives) を参照してください。
この文がその行の最後に来て、`end` の行がその次の行なら、
指令は文の直後の行の 1 列目に置き、文の後の空白は印字しません。
文と `end` の行の間に `;` 1 つだけの行があり、
文の行の終わりに空白がないときも同じで、`click A href click "/go"`、
`;` だけの行、`%%{wrap}%% end` は、`;` を除いて印字します。
文と `end` の行の間に空行があるときは、指令を文と同じ字下げにし、
文の後の空白はやはり印字しません。
そのような指令が文の行の `;` の後にあるときは、
次の行にあるときと同じように印字します。
`click A href click "/go" ;%%{wrap}%% end` は、
`;` とその前の空白を除いて印字します。
指令の間に空白があると、指令を取り除いた行が空白だけの行になるので、
直前の `;` の行や、文の行の `;` の前の空白は残します。
最後の指令が閉じていないときは、後ろの改行も取り除くので、
その行は空の行を残しません。
このとき、直前の `;` の行や文の行の空白は残し、
その指令が取り除く空白は印字しません。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`%%{wrap x %%{wrap}%% end` のように最後の指令が閉じていれば、
前に閉じていない指令があっても、印字は変わりません。

[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-touching-directives-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-empty-line-then-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-spaced-directives-on-the-line-of-end]
[fixture: click-statements/erased-click-in-global-then-semicolon-line-then-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-directive-and-semicolon-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-unclosed-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-unclosed-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-closed-and-unclosed-directives-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-unclosed-directive-and-tab-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-unclosed-and-closed-directives-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-unclosed-and-closed-directives-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-empty-line-then-unclosed-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-comment-then-semicolon-line-then-directive-on-the-line-of-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-and-directive-and-end-on-one-line]
[fixture: click-statements/erased-click-in-global-then-semicolon-and-directive-and-end-on-one-line]
[fixture: click-statements/erased-click-in-flow-then-semicolon-and-spaced-directives-and-end-on-one-line]
[fixture: click-statements/erased-click-in-flow-then-semicolon-and-unclosed-directive-and-end-on-one-line]

指令だけ、または空の説明ブロックだけの行のうち、
1 列目に置くのは文の直後の行だけです。
空行、コメント行、指令だけの行、空の説明ブロックだけの行の後では、
指令や空の説明ブロックが残す空白を mermaid.js が受け付けるので、
そこのそれらの行は、ブロックの中のほかの行と同じく、文の字下げに置きます。
詳しくは [ディレクティブ](#directives) を参照してください。
文の後にそれらの行が 2 行続くときは、指令と空の説明ブロックのどちらの行でも、
1 行目を 1 列目に、2 行目を字下げに置きます。
1 行目が取り除かれると、空の行になるからです。
1 行目が閉じていない指令で終わるときは、その指令が改行も取り除くので、
2 行は 1 つの行になります。
その行は、`flow` も `global` も開かなければ、
始まりを除いて書かれたままに印字します。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
その行に指令と空の説明ブロックしかないときは、1 列目から始めます。
ほかのものもあるときは、文と同じ字下げにします。
2 行目が `%%{wrap}%%;` のときの、そこに残る `;` や、
2 行目も閉じていない指令で終わるときの、その下の文がそうです。
行の初めか終わりで落とされる `;` は数えないので、
`%%{init: {}}%%;` も `;%%{init: {}}%%` も指令だけの行です。
コメント行と、後ろにコメントが続く指令の行は、文の字下げのままでも読まれるので、
そのまま残します。
空の説明ブロックは、接する指令と一緒に、`%%{init: {}}%%accDescr {}` のように、
1 列目の 1 行に置き、同じ行の後ろのコメントは、その行に残します。
`accDescr {}%% c;` のように、`;` で終わるコメントも同じです。
文と同じ行の、空白の後にある空の説明ブロックは、それだけで 1 つの文なので、
次の行の 1 列目に印字し、その前の空白は落とします。

[fixture: click-statements/erased-click-then-directive-line-then-empty-line]
[fixture: click-statements/erased-click-then-empty-line-then-directive-line]
[fixture: click-statements/erased-click-then-directive-lines]
[fixture: click-statements/erased-click-then-directive-line-then-indented-directive-line]
[fixture: click-statements/erased-click-then-unclosed-directive-line-then-directive-line]
[fixture: click-statements/erased-click-then-unclosed-directive-line-then-indented-directive-line]
[fixture: click-statements/erased-click-then-unclosed-directive-line-then-empty-description-block]
[fixture: click-statements/erased-click-then-block-and-unclosed-directive-line-then-directive-line]
[fixture: click-statements/erased-click-then-unclosed-directive-line-then-directive-and-semicolon-line]
[fixture: click-statements/erased-click-then-unclosed-directive-lines-then-statement]
[fixture: click-statements/erased-click-then-directive-line-then-empty-line-then-directive-line]
[fixture: click-statements/erased-click-then-comment-line-then-directive-line]
[fixture: click-statements/erased-click-then-directive-line-then-comment-line-then-directive-line]
[fixture: click-statements/erased-click-then-directive-line-then-comment-line]
[fixture: click-statements/erased-click-then-directive-and-semicolon]
[fixture: click-statements/erased-click-then-directive-line-then-semicolon-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-directive-line]
[fixture: click-statements/erased-click-then-multiline-directive]
[fixture: click-statements/erased-click-then-comment-line-kept]
[fixture: click-statements/erased-click-then-directive-and-comment-kept]
[fixture: click-statements/erased-click-then-empty-line-then-directive-line-at-the-end]
[fixture: click-statements/erased-click-in-flow-then-empty-line-then-directive-line]
[fixture: click-statements/erased-click-then-empty-description-block-then-what-follows]
[fixture: click-statements/erased-click-then-line-then-empty-description-block-kept]
[fixture: click-statements/erased-click-then-directive-and-empty-description-block]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-empty-description-block]
[fixture: click-statements/erased-click-then-empty-description-block-then-directive-line]
[fixture: click-statements/erased-click-then-semicolon-and-directive-on-one-line]
[fixture: click-statements/erased-click-then-empty-description-block-and-comment-ending-with-semicolon]

文の直後の行の 1 列目に来る `;` は、文の行の終わりの空白を一緒に落とします。
その空白がないと、mermaid.js はこの `;` を文として読みません。
そのため、`;%%{wrap x` と次の行の `%%{wrap}%%` のように、
同じ行の後ろにコメント、指令、空の説明ブロックしかないとき、
この `;` は印字しません。
`%%{init: {}}%%;%%{wrap x` のように前に指令が接するときと、
前に `;` だけの行があるときも同じです。
それらの `;` だけの行も印字しません。

[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-and-comment]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-and-touching-comment]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-directive-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-empty-description-block]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-at-the-end]
[fixture: click-statements/erased-click-and-touching-directive-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-directive-and-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-line-then-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-line-then-directive-and-semicolon-and-unclosed-directive-line]
[test: agentflow: a U+2028 after a semicolon that is left out after a click]

閉じていない指令は `;%%{wrap x` を次の行とつなぎます。
このような行では、同じ行の後ろに文か別の `;` があるとき、
同じ行の前に別の `;` があるとき、指令の後に空白を挟むとき、
前にコメント行か空行があるとき、文の行で空白の後に指令があるときは、
`;` を残します。
`;%% c;` のように、`;` の直後が `;` で終わるコメントのときは、
字下げの後に印字するので、`;` も空白も残します。

[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-then-semicolon-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-unclosed-directive-then-statement]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolons-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-comment-line-then-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-comment-line-then-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-empty-line-then-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-directive-and-spaced-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-and-spaced-directive-then-semicolon-and-unclosed-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-comment-ending-with-semicolon]

`;` の前に指令があり、行末を取り込む指令の後にコメントがあるときは、
たとえば `%%{init: {}}%%;%%{wrap x` と次の行の `%%{wrap}%% %% c` では、
行を書いたまま 1 列目に印字します。
字下げすると mermaid.js が拒否するためです。
その行の指令がすべて閉じていれば、`;` を印字せず、行を字下げします。

[fixture: click-statements/erased-click-with-trailing-whitespace-then-directive-and-semicolon-and-unclosed-directive-line-and-comment]
[fixture: click-statements/erased-click-then-directive-and-semicolon-and-unclosed-directive-line-and-comment]
[fixture: click-statements/erased-click-then-directive-and-semicolon-and-unclosed-directive-line-and-comment-then-statement]
[fixture: click-statements/erased-click-in-flow-then-directive-and-semicolon-and-unclosed-directive-line-and-comment-then-end]
[fixture: click-statements/erased-click-in-global-then-directive-and-semicolon-and-unclosed-directive-line-and-comment-then-end]
[fixture: click-statements/erased-click-then-directive-and-semicolon-and-directive-and-comment]

id が `;` の flow か connector がある図の flow と `global` の中では、
その空白の後の `;` は描かれうる要素なので、`;` も空白も残します。
その空白がなければ要素ではないので、`;%%{wrap x` の `;` は印字しません。
`;` だけの行は残します。
詳しくは [Semicolons](#semicolons) を参照してください。

[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-then-end]
[fixture: click-statements/erased-click-in-global-with-trailing-whitespace-then-semicolon-and-unclosed-directive-line-then-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-and-unclosed-directive-line-then-end]
[fixture: click-statements/erased-click-in-global-then-semicolon-and-unclosed-directive-line-then-end]

`click A href click "/u" ;` と、後ろにタブが続く `click A href click "/u"` と、
`click A href click "/u"%%{init: {}}%% ;` は、その行の最後に文が来ます。
`click A href click "/u"%%{init: {}}%%%%{init: {}}%%` では、指令が文に接し、
互いに接するので、同じです。
文と同じ行で、コメントの後や、空白かタブの後の指令の後では、
指令が残す空白を mermaid.js が受け付けるので、次の指令だけの行は、
文の字下げに置きます。
`click A href click "/u" %% c` の次の `%%{init: {}}%%` と、
`click A href click "/u" %%{init: {}}%%` の次の `%%{init: {}}%%` は、
そのとおりです。
`click A href click "/u"%%{init: {}}%% %%{init: {}}%%` でも、
2 つ目の指令が空白の後にあるので、次の `%%{init: {}}%%` は文の字下げに置きます。
指令が続く `;` は印字するので、
`click A href click "/u" ;%%{init: {}}%%` の次の `%%{init: {}}%%` も、
文の字下げに置きます。
コメントや指令の前のタブは、空白 1 つで印字します。
`click A href click "/u"%%{init: {}}%%` の次の `%%{init: {}}%%` は、
1 列目に置きます。
文がテキストの最後に来るときと、flow の `end` の前の最後に来るときも、同じです。
`click A href click "/u"%%{init: {}}%%` の次の、空の説明ブロックだけの行は、
1 列目に置きます。
コメントの後や、空白の後の指令の後にある、空の説明ブロックだけの行も、
文の字下げに置きます。

[fixture: click-statements/erased-click-with-comment-then-directive-line]
[fixture: click-statements/erased-click-with-comment-or-spaced-directive-then-empty-description-block]
[fixture: click-statements/erased-click-with-directive-then-directive-line]
[fixture: click-statements/erased-click-touching-directive-then-directive-line]
[fixture: click-statements/erased-click-with-semicolon-then-directive-line]
[fixture: click-statements/erased-click-with-semicolon-before-directive-then-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-directive-line]
[fixture: click-statements/erased-click-with-two-touching-directives-then-directive-line]
[fixture: click-statements/erased-click-with-touching-and-spaced-directives-then-directive-line]
[fixture: click-statements/erased-click-with-tab-before-directive-or-comment-then-directive-line]
[fixture: click-statements/erased-click-with-comment-then-directive-line-at-the-end]
[fixture: click-statements/erased-click-in-flow-with-directive-then-directive-line]
[fixture: click-statements/erased-click-in-flow-with-semicolon-then-directive-line]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-directive-line]
[fixture: click-statements/erased-click-in-flow-touching-directive-then-directive-line]
[fixture: click-statements/erased-click-with-touching-directive-then-empty-description-block]

U+2028 と U+2029 は行を終わらせないので、その後の指令は文と同じ行にあり、
空白 1 つを置いて、その行に印字します。
文の行の終わりにある U+2028 と U+2029 は、
文がその行の最後に来ることを変えないので、その次の指令だけの行は、
1 列目に置きます。

[test: agentflow: U+2028 between an erased click statement and a directive]
[test: agentflow: U+2029 between an erased click statement and a directive]
[test: agentflow: U+2028 between an erased click statement and a directive, then a line of only a directive]
[test: agentflow: U+2029 between an erased click statement and a directive, then a line of only a directive]
[test: agentflow: U+2028 after an erased click statement, then a line of only a directive]
[test: agentflow: U+2029 after an erased click statement, then a line of only a directive]
[test: agentflow: a CRLF line of only a directive after an erased click statement]
[test: agentflow: a CRLF empty line, then a line of only a directive, after an erased click statement]

ここでは、ノーブレークスペースも空白です。
文の行の終わりにあるノーブレークスペースは、
文がその行の最後に来ることを変えないので、その次の指令だけの行は、
1 列目に置きます。
指令の前にあるノーブレークスペースは、空白 1 つで印字し、
その次の指令だけの行は、文の字下げに置きます。

[test: agentflow: a no-break space at the end of an erased click statement, then a line of only a directive]
[test: agentflow: a no-break space between an erased click statement and a directive, then a line of only a directive]

文がその行の最後に来て、その直後の行が、文、コンテナの `end`、
間に空白のある指令だけの行のとき、mermaid.js は、その行を拒否します。
`click A href click "/u"` の次の行が `B` のものは、拒否します。
文の行の終わりに、空白 1 文字か、空白 1 文字と `;` があれば、
その空白が文を終わらせるので、読みます。
空白は、空白、タブ、フォームフィード、ノーブレークスペース、U+2028、
U+2029 のどれでもかまいません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
行の終わりの空白とタブを印字しません。
Prettier は、JavaScript の `a = 1; \t\n` を `a = 1;\n` と印字します。
しかし、対象にするどの版も、どちらのレイアウトでも、
空白とタブのない行を拒否するので、空白とタブは書かれたままに残します。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
を参照してください。
対象にする版の行は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
にあります。
フォームフィード、ノーブレークスペース、U+2028、U+2029 も、
それらのない行を同じように拒否するので、残します。
文に接する指令の後ろの空白と、flow か `global` の `end` の前の空白も、同じです。
間に空白のある指令だけの行（`%%{init: {}}%% %%{init: {}}%%`）は、
文の字下げに置きます。
互いに接する指令だけの行は、1 列目に置きます。
mermaid.js は指令を取り除くと、間に空白のある指令では空白だけの行が残り、
接する指令では空の行が残るからです。
文を終わらせる空白は、その行の前に残します。
同じ行の、空白の後の `;` は、[Semicolons](#semicolons) のとおり落とし、
`;` の前の空白を残します。
`click A href click "/u" ;B` は、
行の終わりに空白を置いた `click A href click "/u"` と、
次の行の `B` に印字します。
これは、`;` が改行になる所で、click id の読みを終える空白を残す形と同じです。
詳しくは [Names and headings](#names-and-headings) を参照してください。
空白の後の `;` だけの行も、最上位では落とします。
id が `;` の図の flow や `global` の中では、
コンテナの要素なので（[Semicolons](#semicolons)）、
文の字下げに置いた自分の行に残します。
最初の `;` も、後ろの `;` も同じで、後ろに何が続いても変わりません。
文の前の空行、コメント行、指令だけの行、空の説明ブロックだけの行、
`;` で始まるか指令の間に `;` があるので 1 列目に置く行（後の段落）、
テキストの終わりが続くときは、空白を必要とするものがないので、印字しません。
空白とタブは、規則 1 が取り除きます。
文が空白で終わるとき、コンテナの `end` の前の空行は落とすので、空白は残します。

[fixture: click-statements/erased-click-with-trailing-whitespace-then-statement]
[fixture: click-statements/erased-click-with-trailing-whitespace-and-directive-then-statement]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-end]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-empty-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-comment-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-at-the-end]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-statement]
[fixture: click-statements/erased-click-with-trailing-whitespace-and-directive-and-semicolon-then-statement]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-and-semicolon-then-end]
[fixture: click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-empty-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-comment-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-and-semicolon-at-the-end]
[fixture: click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-semicolon-line]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-statement]
[fixture: click-statements/erased-click-in-global-with-trailing-whitespace-then-end]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-end]
[fixture: click-statements/erased-click-in-global-with-trailing-whitespace-then-semicolon-line-then-end]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-empty-description-block]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-spaced-directives-line]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-spaced-directives-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-and-semicolon-then-spaced-directives-line]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-what-follows]
[fixture: click-statements/erased-click-in-global-with-trailing-whitespace-then-semicolon-line-then-what-follows]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolons-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-semicolon-line-then-semicolons-and-comment-ending-with-semicolon-then-end]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-directives-around-semicolon-on-one-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-directives-around-semicolons-on-one-line]
[test: agentflow: a no-break space at the end of an erased click statement, then a statement]
[test: agentflow: a form feed at the end of an erased click statement, then a statement]
[test: agentflow: U+2028 at the end of an erased click statement, then a statement]
[test: agentflow: U+2029 at the end of an erased click statement, then a statement]
[test: agentflow: a no-break space at the end of an erased click statement before the end of a flow]
[test: agentflow: a CRLF after the space at the end of an erased click statement, then a statement]
[test: agentflow: a CRLF after a space and a `;` at the end of an erased click statement, then a statement]
[test: agentflow: U+2028 after a space and a `;` of an erased click statement, then a statement]
[test: agentflow: a no-break space before a `;` after an erased click statement, then a statement]
[test: agentflow: U+2028 before a `;` after an erased click statement, then a statement]
[test: agentflow: U+2028 between two directives on the line after an erased click statement that ends with a space]
[test: agentflow: a tab between two directives on the line after an erased click statement that ends with a space]
[test: agentflow: U+2028 at the end of an erased click statement, then an empty line, then a statement]
[test: agentflow: U+2028 at the end of an erased click statement, then a comment line]
[test: agentflow: U+2028 at the end of an erased click statement, then a line of only an empty description block]
[test: agentflow: U+2028 at the end of an erased click statement at the end of the text]
[test: agentflow: a space at the end of an erased click statement, then an empty line, then directives with whitespace between them at the end of the text without a final newline]

文がその行の最後に来て、行の終わりに空白がなく、
その直後の行が `;` で始まるとき、文かコンテナの `end` が、次の行か、
`;` と同じ行（`;B` のように）に続くなら、`;` だけの行を 1 列目に残します。
mermaid.js は、`;` の次の文を読み、click 文の直後の同じ文を拒否します。
拒否される形は、[Semicolons](#semicolons) が与える、`;` の行のない形です。
字下げした `;` の行も拒否するので、指令だけの行と同じく、1 列目に置きます。
文が空白なしで終わるとき、その後の最初の `;` は、文の間の `;` と同じく、
文とその後に続くものを区切るので、コンテナの要素ではありません。
空白が文を終わらせるときは、最初の `;` も要素です（後で述べます）。
`;` だけの行が続いても、1 つにして印字します。
id が `;` の flow か connector がある図の flow や `global` の中では、
最初の後ろの `;` を自分の行に残します（[Semicolons](#semicolons)）。
`;` の後ろで同じ行にある指令は、文と一緒に、`;` の行の次の行に印字します。
`;%%{init: {}}%%B` は、`;` と、次の行の `%%{init: {}}%%B` に印字します。
`;` の前にある指令は、1 列目の自分の行に置き、文か `end` は次の行に置きます。
mermaid.js は指令を取り除いて、その行を `;` で始まる行として読むので、
指令の行は空の行になり、`;` は要らないからです。
`%%{init: {}}%%;B` は、`%%{init: {}}%%` と、次の行の `B` に印字します。
`;` の後ろに空の説明ブロックが続くとき（`%%{init: {}}%%;accDescr {}`）も、
コンテナの `end` が続くときも、同じです。
`;` の後ろに指令が続くときも、同じです。
`%%{init: {}}%%;%%{init: {}}%%` は、`%%{init: {}}%%` と、次の行の、
文の字下げに置いた `%%{init: {}}%%` に印字します。
`;` を落とした `%%{init: {}}%% %%{init: {}}%%` の行は、
mermaid.js には空白だけの行で、そこでは拒否するからです。
`;%%{init: {}}%% %%{init: {}}%%` のように、行が `;` で始まるときは、
`;` だけの行を 1 列目に残し、間に空白のある指令を、
次の行の文の字下げに置きます。
後ろに空行が続いても、同じに置きます。
`;%%{init: {}}%%` のように、指令の後ろに何も続かない行は、
互いに接する指令だけの行なので、1 列目の `%%{init: {}}%%` に印字します。
`;` が終わらせるので書かれたままに残る行が、
mermaid.js が指令と空の説明ブロックを取り除いた後に `;` で始まるときも、
`;;%% c;`、`%%{init: {}}%%;;%% c;`、`accDescr {};;%% c;` のように、
1 列目に置きます。
mermaid.js は、その行を `;` で始まる行として読み、
字下げした行は拒否するからです。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
そのような行の前に、`;` だけの行か、文を終わらせる空白があって、
それを落とすときは、その行は印字した文の直後に来るので、
同じく 1 列目に置きます。
`;` の後ろにコメントだけが続く行は、そのような行ではありません。
`;%% c;` は、書かれたままに残るとき、文の字下げに置きます。
`;` だけの行の次が空行、コメント行、互いに接する指令だけの行、
空の説明ブロックで始まる行、`;` で始まって 1 列目に置く行、
テキストの終わりのときは、その `;` だけの行を落とします。
`;%% c` のように、`;` と同じ行にコメントがあるときも、`;` を落とします。
次が、指令の間に `;` がある行のときは、最上位でだけ落とし、
id が `;` の図の flow や `global` の中では残します。
ここで言うのは、`%%{init: {}}%%;%%{init: {}}%%` のように、
`;` の前の指令が互いに接する行です。
`%%{init: {}}%% %%{init: {}}%%;%%{init: {}}%%` のように、
その指令の間に空白があるときは、`;` を落とした行が、
mermaid.js には空白だけの行なので、文の字下げに置いた 1 行に印字し、
前にある `;` の行か、文を終わらせる空白は、その前に残します。
`%%{init: {}}%% %%{init: {}}%%;B` のように、`;` の後ろに文が続くときは、
その文を次の行に印字します。

文の行の終わりか、同じ行のコメントや指令の前に空白があって、
その空白が文を終わらせるときは、
mermaid.js は `;` の行がなくても次の行を読むので、`;` の行は要りません。
`;` の行は、最上位と、id が `;` でない図の flow や `global` の中では落とします。
id が `;` の図の flow や `global` の中では、
コンテナの要素なので（[Semicolons](#semicolons)）、
文の字下げに置いた自分の行に残します。

[fixture: click-statements/erased-click-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-lines-then-end]
[fixture: click-statements/erased-click-in-global-then-semicolon-lines-then-end]
[fixture: click-statements/erased-click-in-global-then-semicolon-and-statement-on-one-line]
[fixture: click-statements/erased-click-in-global-then-semicolon-and-end-on-one-line]
[fixture: click-statements/erased-click-in-flow-then-semicolon-and-statement-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-and-statement-on-one-line]
[fixture: click-statements/erased-click-in-flow-then-semicolon-and-end-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-and-directive-and-statement-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-empty-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-comment-line]
[fixture: click-statements/erased-click-then-semicolon-line-at-the-end]
[fixture: click-statements/erased-click-then-semicolon-line-then-directive-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-line]
[fixture: click-statements/erased-click-then-directive-semicolon-and-statement-on-one-line]
[fixture: click-statements/erased-click-in-flow-then-directive-semicolon-and-end-on-one-line]
[fixture: click-statements/erased-click-then-directive-and-empty-description-block]
[fixture: click-statements/erased-click-then-semicolon-line-then-empty-description-block]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-directives-around-semicolon-and-end-on-one-line]
[fixture: click-statements/erased-click-in-global-then-semicolon-line-then-directives-around-semicolon-and-end-on-one-line]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-directives-around-semicolon-then-end]
[fixture: click-statements/erased-click-then-semicolon-and-comment-line-then-statement]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-in-global-then-semicolon-line-then-end]
[fixture: click-statements/erased-click-with-comment-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-with-directive-after-a-space-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-in-flow-with-comment-then-semicolon-line-then-statement]
[fixture: click-statements/erased-click-in-flow-with-directive-after-a-space-then-semicolon-line-then-end]
[fixture: click-statements/erased-click-in-global-with-comment-then-semicolon-line-then-end]
[fixture: click-statements/erased-click-then-directives-around-semicolon-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-and-spaced-directives-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-spaced-directives-line-then-empty-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-spaced-directives-and-semicolon-and-statement-on-one-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-and-comment-ending-with-semicolon-line-then-statement]
[fixture: click-statements/erased-click-then-directive-and-semicolon-and-comment-ending-with-semicolon-line-then-statement]
[fixture: click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-empty-line-or-statement-or-end]
[fixture: click-statements/erased-click-then-semicolon-line-then-semicolon-and-spaced-directives-line-then-statement-or-empty-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-line-then-semicolon-and-spaced-directives-line-then-statement-or-empty-line]
[fixture: click-statements/erased-click-then-semicolon-and-spaced-directives-line-at-the-end]
[fixture: click-statements/erased-click-then-semicolon-line-then-semicolon-and-spaced-directives-line-at-the-end]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-semicolon-line-then-semicolon-and-spaced-directives-line-at-the-end]
[fixture: click-statements/erased-click-then-semicolons-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-in-flow-then-directives-around-semicolon-then-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-spaced-directives-line-then-empty-line-then-end]
[fixture: click-statements/erased-click-then-directive-and-semicolons-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-then-directives-and-semicolons-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-in-flow-then-directive-and-semicolons-and-comment-ending-with-semicolon-then-end]
[fixture: click-statements/erased-click-then-empty-description-block-and-semicolons-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-then-semicolon-line-then-semicolons-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-semicolons-and-comment-ending-with-semicolon-then-end]
[fixture: click-statements/erased-click-then-semicolon-line-then-semicolon-and-comment-ending-with-semicolon]
[fixture: click-statements/erased-click-then-semicolon-line-then-directives-around-semicolon-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-directives-around-semicolons-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-spaced-directives-before-semicolon-on-one-line]
[fixture: click-statements/erased-click-with-trailing-whitespace-then-spaced-directives-before-semicolon-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-line-then-spaced-directives-and-statement-on-one-line]
[fixture: click-statements/erased-click-then-semicolon-and-comment-ending-with-semicolon-line-then-statement]
[fixture: click-statements/erased-click-then-semicolon-line-then-directives-that-touch-each-other-line]
[fixture: click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-comment-line]
[fixture: click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-directive-line]
[fixture: click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-directives-with-semicolon-between-line]
[fixture: click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-empty-description-block]
[fixture: click-statements/erased-click-then-semicolon-and-spaced-directives-line-then-semicolon-line]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-dropped-semicolon-line]
[test: agentflow: U+2028 after the `;` that follows two spaced directives, after an erased click statement and a space, then a statement]
[test: agentflow: U+2028 after a line of `;` and a comment ending with a `;`, after an erased click statement and a space]
[test: agentflow: U+2028 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement and a space]
[test: agentflow: U+2028 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement]
[test: agentflow: U+2029 after the `;` that follows two spaced directives, after an erased click statement and a space, then a statement]
[test: agentflow: U+2029 after a line of `;` and a comment ending with a `;`, after an erased click statement and a space]
[test: agentflow: U+2029 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement and a space]
[test: agentflow: U+2029 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement]
[test: agentflow: U+2028 after the `;` that follows two spaced directives, then a statement, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2028 after the `;` that follows two spaced directives, then a statement, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2028 after a line of `;` and a comment ending with a `;`, right after an erased click statement]
[test: agentflow: U+2028 after a line of `;` and a comment ending with a `;`, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2028 after a line of `;` and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2028 after a directive, a `;`, and a comment ending with a `;`, right after an erased click statement]
[test: agentflow: U+2028 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2028 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2028 after a directive, a `;`, a space, and a comment ending with a `;`, right after an erased click statement]
[test: agentflow: U+2028 after a directive, a `;`, a space, and a comment ending with a `;`, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2028 after a directive, a `;`, a space, and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2028 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement and a space]
[test: agentflow: U+2028 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2028 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2029 after the `;` that follows two spaced directives, then a statement, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2029 after the `;` that follows two spaced directives, then a statement, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2029 after a line of `;` and a comment ending with a `;`, right after an erased click statement]
[test: agentflow: U+2029 after a line of `;` and a comment ending with a `;`, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2029 after a line of `;` and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2029 after a directive, a `;`, and a comment ending with a `;`, right after an erased click statement]
[test: agentflow: U+2029 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2029 after a directive, a `;`, and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2029 after a directive, a `;`, a space, and a comment ending with a `;`, right after an erased click statement]
[test: agentflow: U+2029 after a directive, a `;`, a space, and a comment ending with a `;`, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2029 after a directive, a `;`, a space, and a comment ending with a `;`, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: U+2029 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement and a space]
[test: agentflow: U+2029 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement and a line of only a `;`]
[test: agentflow: U+2029 after a line that starts with a `;` and has spaced directives, then an empty line, after an erased click statement, a space, and a line of only a `;`]
[test: agentflow: a CRLF line of only a `;` after an erased click statement, then a statement]
[test: agentflow: a no-break space at the end of an erased click statement, then a line of only a `;`, then a statement]
[test: agentflow: a CRLF line of a `;` and a statement after an erased click statement]
[test: agentflow: U+2028 after a `;` on the line after an erased click statement, then a statement]
[test: agentflow: a no-break space after a `;` on the line after an erased click statement, then a statement]
[test: agentflow: a CRLF line of a `;` and the end of a flow after an erased click statement]

文がその行の最後に来て、行の終わりに空白がなく、コンテナの `end` の前に、
その文の後か、その `;` だけの行の後に、空行があるとき、空行を残し、
`;` の行は落とします。
ブロックの終わりの空行は、ほかでは印字しません（[Blank lines](#blank-lines)）。
mermaid.js は、click 文の直後の `end` を拒否し、
空行の後の `end` を読むからです。
文が空白で終わるときは、空白が文を終わらせるので、空行は落とします。

[fixture: click-statements/erased-click-in-flow-then-empty-line-then-end]
[fixture: click-statements/erased-click-in-global-then-empty-line-then-end]
[fixture: click-statements/erased-click-in-flow-then-semicolon-line-then-empty-line-then-end]
[fixture: click-statements/erased-click-in-flow-with-trailing-whitespace-then-empty-line-then-end]
[test: agentflow: a CRLF empty line after an erased click statement, before the end of a flow]
[test: agentflow: a no-break space at the end of an erased click statement, then an empty line, before the end of a flow]

消された空の説明ブロック、空の文字列、空の markdown 文字列、空の呼び出しは、
次の行をこのようには読ませません。
これらの後ろの指令だけの行と、空の説明ブロックだけの行は、
文の字下げのままでも読まれるので、そのまま残します。

[fixture: click-statements/empty-forms-then-directive-line-kept]
[fixture: click-statements/empty-forms-then-empty-description-block-kept]

呼び出しの引数は、[flowchart](./flowchart.ja.md#トークンの間の空白)と同じく、
両端と `,` の前に空白を置かず、後ろに空白を 1 つ置きます。
`click A call f(  "x" ,y )` は `click A call f("x", y)` と印字します。
（[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)）。
引用符の中の空白は、
[flowchart](./flowchart.ja.md#トークンの間の空白)と同じく残します。
関数は、引用符の中の空白を引数の一部として受け取ります。
`click A call f(" a , b ", c)` は、両端に空白が 1 つずつと、
`,` の前に空白が 1 つある引数を `f` に渡します。
`click A call f("a, b", c)` は、それらの空白のない引数を渡します。
`click A call f("Alpha  Beta")` は、`Alpha`、2 つの空白、
`Beta` の引数を渡します。
`click A call f("Alpha Beta")` は、その間が空白 1 つの引数を渡します。
引用符の外の引数の中にある空白の連なりも、同じ理由で残します。
`click A call f(a  b)` は、`a`、2 つの空白、`b` の引数を渡します。
`click A call f(a b)` は、
その間が空白 1 つの引数を渡します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: click-statements/callback-arguments-spaced]
[fixture: click-statements/callback-argument-runs-kept]
[fixture: click-statements/callback-name-and-argument-tabs-kept]

mermaid.js の行の規則が読むかもしれない引数の間の隙間は、
空白があるかないかを保ちます。
`click A call f(style:x,#b;c)` は書かれたまま残します。
`,` の後に空白を置くと、規則が無視する最後の `;` が変わるからです。
（[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)）。

[fixture: click-statements/callback-arguments-line-rule-kept]

引数が空白だけの呼び出しの括弧は、
[flowchart](./flowchart.ja.md#トークンの間の空白)と同じく互いに接します。
`click A call f( )` は、
tooltip や消された前置きが続くときも `click A call f()` になります。
mermaid.js はどちらの書き方も同じ呼び出しとして読むからです。
空白とタブについては、丸括弧は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従い、内側に空白を置きません。
Prettier は `f( )` を `f();` と印字します。
`(` の前に空白がある `f ()` は、名前がその空白を取るので変えません。
空白はコールバック名の一部です。
`f ()` のクリックは `window["f "]` を呼ぶので、
Prettier が JavaScript の `f ()` を `f();` と印字するように空白を除くと、
別の関数を呼びます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
名前の中の空白の連なりも、同じ理由で残します。
`click A call alpha  beta()` は `window["alpha  beta"]` を呼び、
`click A call alpha beta()` は `window["alpha beta"]` を呼びます。
`)` の後の空白は、ここで空白がもう 1 文字あると拒否されることがあるので、
書かれたままです。

[fixture: click-statements/callback-blank-parentheses-touch]
[fixture: click-statements/callback-name-middle-run-kept]
[fixture: click-statements/callback-name-and-argument-tabs-kept]
[test: agentflow: U+2028 between the parentheses of a blank callback]
[test: agentflow: U+2029 between the parentheses of a blank callback]

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
引数を持つ 2 つ目の `call` の前の空の括弧にも同じ形を与えます。
`click A call f( )call (a)` は `click A call f()call (a)` になります。
空の括弧の中で行を 1 つ占めるディレクティブは文より 1 段深く置き、
その下の `)` は文の段に置きます。

[fixture: click-statements/second-call-blank-parentheses-touch]
[fixture: click-statements/second-call-blank-parentheses-directive-line]
[fixture: click-statements/callback-blank-parentheses-directive-line]

呼び出しの引数の内側の改行は、関数がそれを受け取るので残します。
2 つの引数の間か括弧の横で行を 1 つ占めるディレクティブは、文より 1 段深く置き、
その後で行頭に来る `)` は文の段に置きます。
[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)
の一覧の場合で引数を書かれたままにするときも、
ディレクティブは 1 段深く置きます。
agentflow の呼び出しの括弧の中の `%%` で始まる行は、
mermaid.js が取り除かないので、引数のテキストです。
`click B call g(`、改行、`%% c`、改行、
`)` は `click B call g(%% c)` と印字します（詳しくは
[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)
を参照）。

[fixture: click-statements/callback-arguments-over-lines]
[fixture: click-statements/callback-arguments-percent-lines]
[fixture: click-statements/second-call-arguments-directive-lines]
[fixture: click-statements/callback-arguments-directive-line-before-closing]
[fixture: click-statements/callback-arguments-over-lines-line-rule-kept]
[fixture: click-statements/callback-parentheses-over-lines]

改行がすべて文字列の中か、呼び出しの引数の内側にある click の文は、
最初の click キーワードの後の隙間を 1 行の文と同じに整え、
残りは書かれたままにします。
ただし呼び出しの引数の両端とコンマの周りの空白は整えます（詳しくは
[同じに描かれる呼び出しの引数](./compatibility.ja.md#同じに描かれる呼び出しの引数)
を参照）。
`click   A "/u" "x` と次の行の `  y"` は、
`click A "/u" "x` と `  y"` になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードとそれが取るものの間の空白とタブを、空白 1 つにします。
Prettier が `return  x;` を `return x;` と印字する形です。
引用符付きの tooltip が複数行にまたがる場合も同じです。
tooltip の改行と後続行の桁位置は文字列の値なので、書かれたままにします。
click の文のほかの改行はつなぎます。
空の `f(` と `)` の間の改行も同じです。
[複数行の文](./flowchart.ja.md#複数行の文)が改行を残す所は除きます。

[fixture: click-statements/string-over-lines-keyword-gap]
[fixture: click-statements/callback-parentheses-over-lines]
[fixture: multiline-statements-and-values/multiline-click]

入力（エスケープ表記）: `"agentflow-beta TB\nA\nclick   A cb\n"`。

[fixture: click-statements/click-keyword-gap]

出力
([click-statements/click-keyword-gap-output.mmd](../tests/fixtures/agentflow/click-statements/click-keyword-gap-output.mmd)):

```mmd
agentflow-beta TB
  A
  click A cb
```
