# kanban の整形規則

英語版: [kanban.md](./kanban.md)

prettier-plugin-mmd が kanban のボードをどう整形するかを説明します。
以下の各規則は、mermaid.js がボードから読むものを保ちます。
整形によってボードの解釈が変わる箇所は、入力をそのまま残します。
各規則でその条件を説明します。
mindmap と同じ規則はそう書き、理由は mindmap の規則にあります。

kanban のボードは、列と、
その子であるカードを持ちます（[kanban の木](../../spec/docs/ast/kanban.ja.md)
を参照）。
Db は、ノードごとに、セクションかどうかと、どのセクションに属するかを持ち、
字下げは持ちません。
最初の行のノードがセクションの字下げを決めます。
その字下げに書かれたノードはセクションで、ほかのノードは、
どれだけ深く書かれていても、直前のセクションの項目です。
前の項目より深い項目も、その項目の子ではありません。
印字は `Diagram.body`から列を、各列の children からカードを読みます。
どの行も原順と役割を保ち、
字下げは印字が決めます（[インデント](#インデント)を参照）。
セクションのノード 2 つ、または同じ列のカード 2 つを入れ替えると、
図が変わります。

以下の規則では、次の言葉を使います。

- **ノード行**は、セクションか項目を持つ行です。
  id、省略できる形、省略できるデータブロックでできていて、`Todo`、
  `a[Write docs]`、`a[x]@{ticket: T-1}` などです。
- **飾り行**は、アイコンの行（`::icon(fa fa-star)`）か、
  クラスの行（`:::urgent`）です。
  直前に書かれたノード行を、字下げに関係なく飾ります。
- **ディレクティブ**は `%%{ ... }%%` です。
  mermaid.js はこれを、インデントとテキストを読む前に取り除くので、
  ディレクティブの隣の空白は、字下げかテキストの一部になります。
- **コメント行**は、`%% note` のように、`%%` の後にテキストを持つ行です。
  mermaid.js は、テキストを読む前に、その改行ごと取り除きます。
  **図のコメント**は、図の字句解析器が自分で読むコメントで、`%%` だけの行、
  `%%{ }%%` の行、ヘッダー、形、アイコン、
  データブロックの後の `%%`（`S[x] %% note`）です。
  既知の差異
  [`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.ja.md)
  が両方を定義しています。
- **保つ行**は、閉じたディレクティブの外に `;` を持つ行です。
  ノードのテキストは書かれたまま残します（[行の規則と保つ行](#行の規則と保つ行)
  を参照）。

パーサーが拒否するボードについて、プラグインは構文エラーを報告し、
テキストをそのまま残します。
印字は何も直しません（[整形しない場合](../README.ja.md#整形しない場合)
を参照）。
パーサーは mermaid.js ではなく仕様に従うので、
mermaid.js が受理する形も拒否します。
空のアイコン（`::icon()`）、空のクラスの行（`:::`）、
形の中の空の文字列と空の markdown 文字列（`S[""]`）です（既知の差異
[`tokenless-empty-forms`](../../spec/docs/known-divergences/tokenless-empty-forms.ja.md)）。
印字はこれらを消しません。
拒否されたボードは書かれたまま残し、mermaid.js の Db は判断の根拠になりません。
空白だけのアイコン、クラス、ラベル、形の外に書かれた `""` のノード、
空のデータブロック（`A@{}`）は受理され、整形されます。
パーサーは、YAML として正しくないデータブロックも、
不透明なテキストとして受理します。
mermaid.js は拒否します（既知の差異
[`embedded-data-opaque`](../../spec/docs/known-divergences/embedded-data-opaque.ja.md)）。
確かめも修復もせずに残します。
適合性コーパスの拒否される入力は、`corpus/kanban.test.ts` が確かめます。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
Markdown で示せない空白は、テストの中でエスケープして書きます。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### インデント

空白の設定の1段は `tabWidth: 0` でも1文字以上にします。
`useTabs` はタブのままです。
字下げの最小の幅は 1 文字で、それを除くと、
対象にするどの版でも描画が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: kanban/indentation/tab-width-0]
[fixture: kanban/indentation/tab-width-0-use-tabs]

ノード行の字下げは、セクションと項目を区別するだけのものです。
Db は、ノードごとに、セクションかどうかと、どのセクションに属するかを持ち、
字下げは持ちません。
最初のノードの字下げに書かれたノードはセクションで、ほかのノードは、
字下げに関係なく、直前のセクションの項目です。
最初のノードより浅い最後の行も項目です（diagrams/kanban.md）。
[mindmap](./mindmap.ja.md#インデント)と同じく、
セクションはヘッダーより 1 段深く、項目は、書かれた深さに関係なく、
2 段深く置きます。
`kanban`、`      S`、`          A`、`             B`、`      T` は、
`S` と `T` を空白 2 つで、`A` と `B` を空白 4 つで印字します。
ヘッダーはセクションのブロックを開き、各セクションは項目のブロックを開くため、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
各ブロックの行を 1 段深く置きます。
Prettier が YAML の `a:\n    b: 1` を `a:\n  b: 1` と印字する形です。

[fixture: indentation/sections-and-items]
[fixture: indentation/written-indentation-dropped]
[fixture: indentation/first-section-at-the-first-column]
[fixture: indentation/items-at-any-depth]

1 段は Prettier の `useTabs` と `tabWidth` の指定どおりで、既定は空白 2 つ、
`useTabs` ではタブ 1 つです。
ノードの前の空白文字は、タブ、U+00A0、U+3000、U+FEFF も含め、
どれも字下げの 1 文字で（[空白文字](#空白文字)を参照）、
印字はオプションの文字だけを書くので、どの行の字下げも 1 種類の文字になります。
mindmap と同じく、2 つのディレクティブの間にそれだけで立つ空白は別です。
詳しくは [ディレクティブ](./mindmap.ja.md#ディレクティブ) を参照してください。

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]
[fixture: directives/touching-each-other-use-tabs-spaced]
[test: kanban: tab-one-space] [test: kanban: indent-whitespace-kind]
[test: kanban: ls-indent-one-space] [test: kanban: ps-indent-count]

一部を書かれたまま印字する行も、字下げは印字が決めます。
テキストの前にディレクティブのある行では、ディレクティブの後の空白も字下げで、
ディレクティブは数えないので（[ディレクティブ](#ディレクティブ)を参照）、
その行は、ほかの行と同じく、役割の字下げを持ちます。
`;` を持つ行（[行の規則と保つ行](#行の規則と保つ行)を参照）では、
テキストの前の空白を同じように決めます。
U+2028 か U+2029 で終わる図のコメントの後では、
区切りが次のノードの字下げの 1 文字で、そのまま残し（[空行](#空行)を参照）、
その後の空白が残りを作ります。

[fixture: directives/leading-directive-indentation-decided]
[fixture: directives/wide-whitespace-after-directive]
[fixture: directives/leading-directive-gap-shortened]
[fixture: line-rule-and-kept-lines/kept-line-indentation-decided]
[fixture: blank-lines/div-between-comment-blank]
[test: kanban: selected-ls-column-short] [test: kanban: selected-ps-column-wide]
[test: kanban: selected-ls-card-short] [test: kanban: selected-ps-card-wide]
[test: kanban: selected-icon-ls-column] [test: kanban: selected-icon-ps-card]
[test: kanban: selected-data-ls-column] [test: kanban: selected-data-ps-card]
[test: kanban: selected-column-zero] [test: kanban: selected-card-tabs]
[test: kanban: selected-column-directive]
[corpus fixture: kanban/lex-indent-comment-ls-selected-semicolon-touching]
[corpus fixture: kanban/lex-indent-comment-ps-selected-semicolon-touching]
[corpus fixture: kanban/lex-indent-comment-ps-selected-semicolon-indent-directive]

入力
([indentation/sections-and-items-input.mmd](../tests/fixtures/kanban/indentation/sections-and-items-input.mmd)):

```mmd
kanban
      S
          A
             B
      T
```

出力
([indentation/sections-and-items-output.mmd](../tests/fixtures/kanban/indentation/sections-and-items-output.mmd)):

```mmd
kanban
  S
    A
    B
  T
```

入力
([indentation/items-at-any-depth-input.mmd](../tests/fixtures/kanban/indentation/items-at-any-depth-input.mmd)):

```mmd
kanban
 S
   A
      B
  C
 T
```

出力
([indentation/items-at-any-depth-output.mmd](../tests/fixtures/kanban/indentation/items-at-any-depth-output.mmd)):

```mmd
kanban
  S
    A
    B
    C
  T
```

### ヘッダー

ヘッダー `kanban` は 1 桁目に置きます。
1 桁目のヘッダーは、字下げしたヘッダーより見つけやすくなります。
ヘッダーの行の `kanban` の後のテキストは、
間の空白を字下げとするノード行として読まれます。
`kanban   S[x]` のノード `S[x]` は最初のノードで、セクションです。
印字は、これを自分の行に移し、ほかのセクションと同じに字下げします。
`kanban`、改行、`  S[x]` となります。
この段は[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
ヘッダーは閉じる行のないブロックを開き、
セクションはその中の行として 1 段深く立ちます。
Prettier がブロックの中の行を印字する形です。
ノードがヘッダーに接している `kanban[S]` や `kanban-x` でも同じです（`  [S]`、
`  -x`）。
`kanban` の後にあるものは、ノードのテキストである `%%` も含め、
すべて一緒に動きます（`kanban S %% literal` は、
行 `  S %% literal` になります）。
ディレクティブを持つヘッダーの行は、
ノードとディレクティブを一緒に動かします（[ディレクティブ](#ディレクティブ)
を参照）。
`;` を持つヘッダーの行も例外ではありません。
単語 `kanban` には行の規則が読むものがないので、
ノードは `;` と一緒に動きます（`kanban S;T` は、`kanban` と `  S;T` になります。
詳しくは、[行の規則と保つ行](#行の規則と保つ行)を参照）。

[fixture: header/inline-count] [fixture: header/header-column]
[fixture: header/header-touching-shape] [fixture: header/header-touching-dash]
[fixture: header/header-percent-in-text]
[fixture: header/header-line-with-semicolon-moved]
[fixture: header/header-directive-with-semicolon]
[fixture: header/header-line-with-semicolon-then-sections-and-items]
[test: kanban: header-tab-inline] [test: kanban: header-nbsp-count]
[test: kanban: header-bom-count]

後に何もないヘッダーは、`kanban` と改行のままです。
`kanban` の後の空白は落とします（[空行](#空行)を参照）。
`kanban` の後に改行のない図は、
拒否されます（[整形しない場合](../README.ja.md#整形しない場合)を参照）。

[fixture: header/header-only-lf] [fixture: header/header-space-only]

入力
([header/inline-count-input.mmd](../tests/fixtures/kanban/header/inline-count-input.mmd)):

```mmd
kanban   S[x]
     A
```

出力
([header/inline-count-output.mmd](../tests/fixtures/kanban/header/inline-count-output.mmd)):

```mmd
kanban
  S[x]
    A
```

### ノードは 1 行に 1 つ

`Diagram.body`からセクションを、children からその項目を読みます。
この役割は入力を反映しています。
最初の行のノードがセクションの字下げを決め、
その字下げのノードがセクションを始め、ほかのノードは、
どれだけ深く書かれていても、直前のセクションの項目です。
前の項目より深く書かれた項目（`A` の後の、より深い `B`）は、
その子ではありません。
そのため、印字は、ノードを書かれた順に 1 行ずつ出し、項目を他の項目の子にせず、
まとめることも、並べ替えることも、つなぐこともしません。
同じ id の 2 つのセクションは 2 つのままで、
どの深さの項目も項目の 1 つの深さで印字し、最初のセクションより浅い最後の行は、
項目として印字します（[インデント](#インデント) を参照）。
項目を他の項目の子にすること、まとめ、並べ替え、つなぐことは、
mermaid.js が作るボードを変えるからです。
セクション 2 つ、または 1 つのセクションの項目 2 つを入れ替えると、
図が変わります。

[fixture: nodes-one-per-line/flat-order]
[fixture: nodes-one-per-line/deeper-to-regular-items]
[fixture: nodes-one-per-line/repeated-ids]
[fixture: nodes-one-per-line/shallower-last]

入力
([nodes-one-per-line/flat-order-input.mmd](../tests/fixtures/kanban/nodes-one-per-line/flat-order-input.mmd)):

```mmd
kanban
 S
   A
     B
   C
 T
```

出力
([nodes-one-per-line/flat-order-output.mmd](../tests/fixtures/kanban/nodes-one-per-line/flat-order-output.mmd)):

```mmd
kanban
  S
    A
    B
    C
  T
```

### 形

形の閉じは、開きと合うものにして印字します。
`S[x)` は `S[x]`、`A(y]` は `A(y)` と印字します。
閉じは開きと合っていなくてもよく、合うものにしてもノードと図は同じなので、
[規則 3](./printed-form.ja.md#3-綴り)が、
開きと閉じを合わせて書く mermaid.js の文書の例の綴りを与えます。
組は `S[x]`、`A(y)`、`B((z))`、`C{{q}}`、`D)w(`、`E))v((` と、
ダッシュの書き方 `F-)bang(-`、`G(-"cloud"-)` です。
`F-)bang(-` の id は `F-` で、閉じの `(-` は残します。
id のない形（`[S]`）でも同じです。
id がなければ、開きの `-)` は `(-` と組になり、`-)x)` は `-)x(-` と印字します。
開きの `(-` の後では、テキストを引用符なしで印字するとき、
`D(-x)` のように閉じを書かれたまま残します。
引用符のないテキストは、閉じ `-)` の `-` を自分の文字として読むからです。

[fixture: shapes/mismatched] [fixture: shapes/matching-closer]
[fixture: shapes/closer-after-a-dash-opener]
[fixture: shapes/closer-after-a-dash-without-id]
[fixture: shapes/shape-families] [fixture: shapes/shape-alone]
[fixture: shapes/db-shape-square] [fixture: shapes/db-shape-round]
[fixture: shapes/db-shape-circle] [fixture: shapes/db-shape-hexagon]
[fixture: shapes/db-shape-bang] [fixture: shapes/db-shape-bang-alt]
[fixture: shapes/db-shape-cloud] [fixture: shapes/db-shape-cloud-alt]
[fixture: shapes/db-shape-mismatched] [fixture: shapes/lex-shape-dash-bare]
[fixture: shapes/lex-shape-dash-string]

カードの id と形の間の空白は残します。
`A [x]` の id は空白を含む `A ` で、
SVG の中のカードの node の `id` がそれを持つので、
`A[x]` にすると `id` が変わります。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
列の id と形の間の空白も残します。
`S [x]` の id は空白を含む `S ` で、mermaid.js は id で 2 つの列を区別します。
そのため、`todo [A]` と `todo[B]` は 2 つの列ですが、
`todo[A]` と `todo[B]` は 1 つの列になり、描かれ方が変わります。

[fixture: shapes/id-before-shape] [fixture: shapes/card-id-before-shape-kept]

入力
([shapes/mismatched-input.mmd](../tests/fixtures/kanban/shapes/mismatched-input.mmd)):

```mmd
kanban
 S[x)
   A(y]
   B))z((
   C{{q}}
```

出力
([shapes/mismatched-output.mmd](../tests/fixtures/kanban/shapes/mismatched-output.mmd)):

```mmd
kanban
  S[x]
    A(y)
    B))z((
    C{{q}}
```

### ラベル

ラベルは、裸（`A[x y]`）か markdown（`C["`x y`"]`）で印字します。
平易な文字列 `B["x y"]` は引用符を外します（[引用符](#quotes)を参照）。
ラベルの中と両端の空白は、書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
角括弧の内側に余白を置かない形と、語の間に空白 1 つを置く形を与えますが、
`S[ x ]` は変えません。
mermaid.js はその余白と空白の連なりを Db に残し、
ラベルが最大の幅に達すると描きます。
達するかどうかはフォントで決まり、整形器はそれを知りません（詳しくは、
[同じに描かれる mindmap のテキスト](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)）。
長いラベルの 2 つの語の間に空白が 3 つあると、対象にするどの版でも、
空白 1 つのときと違って描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
id の後ろでは、
空白とタブだけのラベルは空白 1 つで印字します（`S[   ]` は `S[ ]`）。
空白を除くと対象にするどの版も拒否し、いくつあっても同じに描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
`A[" "]` は変えません。
id のない形では、ラベルが列やカードの id にもなるので、
空白とタブだけのラベルは書かれたまま残します。
それぞれ空白 1 つで印字すると、列 `[   ]` と `[ ]` は同じ id になり、
どちらの列にもカードがあるボードを、
対象にする版はどれも違って描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
引用符が文字列の始まりになるのは、開きの直後だけなので、
`D[ "x" ]` のテキストは、引用符とその両側の空白を含む裸のテキスト `"x"` で、
印字はそれらを動かしません。
実体（`a#35;b`）と HTML の属性（`<a href="x">`）はテキストで、そのまま残ります。
形の外に書かれた `""` や `"``"` のノードも同じです。
空の文字列に見える裸のノードでは、
id とラベルの引用符とバッククォートを除くと対象にするどの版でも図が変わるので、
これらの文字を残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[corpus fixture: kanban/db-grid-entity-item-label-quoted]
[corpus fixture: kanban/db-empty-string-node]
[corpus fixture: kanban/db-empty-markdown-node]

[fixture: labels/forms] [fixture: labels/padding-kept]
[fixture: labels/long-label-run-kept]
[fixture: labels/whitespace-only-run-one-space]
[fixture: labels/leading-space-quote] [fixture: labels/whitespace-only-forms]
[fixture: labels/bare-empty-spellings]
[fixture: labels/lex-style-entity-two-semicolons]
[fixture: labels/db-grid-html-attribute-item-label-quoted]
[fixture: labels/db-grid-entity-item-label-quoted]
[fixture: labels/blank-column-ids] [test: kanban: spaces and a tab as a card id]
[fixture: labels/blank-id-comment] [fixture: labels/blank-id-directive]
[fixture: labels/blank-id-ignored-semicolon]
[test: kanban: a blank column id before a trailing U+2028]
[fixture: labels/blank-id-empty-line] [fixture: labels/blank-id-end-of-text]

印字は、ラベルに引用符や余白を足すことも、符号化することも、戻すこともしません。
id の後ろの空白とタブだけのラベルを除き、両端の空白とタブは、
この節の最初の段落のとおり残ります。
`A[x y]` と `A["x y"]` の Db は同じで、書き方は [引用符](#quotes) に従います。
文字列の閉じ引用符の後の空白（`S["x" ]`）は拒否されるので、
印字する形にはなりません（[整形しない場合](../README.ja.md#整形しない場合)
を参照）。

[fixture: labels/bare-to-quoted] [fixture: labels/space-after-string-invalid]

入力
([labels/forms-input.mmd](../tests/fixtures/kanban/labels/forms-input.mmd)):

```mmd
kanban
 S
   A[x y]
   B["x y"]
   C["`x y`"]
   D[ "x" ]
```

出力
([labels/forms-output.mmd](../tests/fixtures/kanban/labels/forms-output.mmd)):

```mmd
kanban
  S
    A[x y]
    B[x y]
    C["`x y`"]
    D[ "x" ]
```

### Quotes

引用符つきの形のラベルは、mermaid.js の文書の例のとおり、
引用符なしで印字します。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`col["Todo list"]` は `col[Todo list]` と印字します。
引用符なしでは途中で終わるか、閉じや開きとして読まれるラベルは、
引用符を残します。
`)`、`]`、`(`、`}` を含むラベル、`-` で始まるラベル（`card6("-x")` で、
`(-` が別の形の開きになり、`)` の前の `-` が閉じになるため）、
ダッシュの形のダッシュに接する文字列（`card4(-"x"-)`）、
余白や改行を持つラベルです。
開きの `(-` の後の文字列は、引用符を外します。
mermaid.js は `card8(-x)` を `card8(-"x")` と同じに読むからです。
`:` と `;` を持つラベルは、
[規則 3](./printed-form.ja.md#3-綴り)の直しにより引用符を保ちます。
引用符がないと、`A[aStyle:#x;yb]` はスタイルを持つカードに見えるからです。
markdown 文字列は書かれたまま残します。
``C["`x y`"]`` の引用符を外すと、markdown 文字列でなくなるため、
対象にするどの版でも図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
文字列とダッシュの間にディレクティブがあっても、変わりません。
mermaid.js は、テキストを読む前にそれらを取り除くので、
`card7(-"x"%%{init: {}}%%-)` は引用符を残し、
`card9(-%%{init: {}}%%"y z")` は引用符を外します。
開きと合わない閉じ `-)` は合うものにして印字するので（[形](#形) を参照）、
そこではダッシュが引用符を残す理由になりません。
`card10("x"-)` は `card10(x)` と印字します。

[fixture: quotes/labels-without-quotes]
[fixture: quotes/labels-that-need-quotes]
[fixture: quotes/dash-closer-after-a-directive-kept]
[fixture: quotes/unmatched-dash-closer]
[fixture: quotes/dash-opener-string-unquoted]
[fixture: line-rule-and-kept-lines/lex-label-style-rule-upper]

閉じたディレクティブを含むラベルも、ほかのラベルと同じく引用符を外します。
`A["x%%{init: {}}%%y"]` は `A[x%%{init: {}}%%y]` と印字します。
mermaid.js はディレクティブを取り除いてからテキストを読むので、
上の条件はディレクティブを除いたテキストに当てはめ、
ディレクティブは書かれた位置に残します。
``"%%{init: {}}%%`x`"`` のように、
除くと markdown 文字列になるテキストは引用符を保ちます。

[fixture: quotes/card-label-with-a-closed-directive]
[fixture: quotes/directive-labels-that-need-quotes]

入力
([quotes/labels-without-quotes-input.mmd](../tests/fixtures/kanban/quotes/labels-without-quotes-input.mmd)):

```mmd
kanban
  col["Todo list"]
    card1["Write docs"]
    card2["x"]
    card3[x]
```

出力
([quotes/labels-without-quotes-output.mmd](../tests/fixtures/kanban/quotes/labels-without-quotes-output.mmd)):

```mmd
kanban
  col[Todo list]
    card1[Write docs]
    card2[x]
    card3[x]
```

### アイコンとクラス

印字は、どの飾り行も、飾るノード行の桁に置きます。
飾り行は、飾るノードが属するブロックの行です。
項目ならそのセクションのブロック、セクションなら図の本体です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
ブロックの行を 1 つの段に置きます。
Prettier が JavaScript の `if (a) {\nf();\n}` で、
`f();` の前に空白 2 つを置く形です。
したがって、飾り行は飾るノードと同じ段に置かれます。
` S`、`   A`、1 桁目の `::icon(x)` では、アイコンは `A` を飾り、
項目の字下げ 4 文字で印字します。
最初のノードより浅く、やはり項目であるノード行の後では、
アイコンはそのノード行に従います（`    S`、`  A`、` ::icon(x)` は、
`A` とアイコンを字下げ 4 文字で印字します）。
この段も、上で述べたとおり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: icons-and-classes/aligned]
[fixture: icons-and-classes/decorations-align]
[fixture: icons-and-classes/gram-shallower-then-decoration]
[fixture: icons-and-classes/db-decoration-icon-section]
[fixture: icons-and-classes/gram-decoration-then-child]

飾りのテキストは書かれたまま残し、
最初の後の 2 つめのアイコンやクラスも残します。
マーカーは小文字で印字します。
詳しくは、
[キーワードの大文字小文字](#キーワードの大文字小文字)を参照してください。
アイコンとクラスの両端の空白とタブは落とし、
語の間の空白とタブの連なりは空白 1 つにします。
`::icon( x )` は `::icon(x)`、`::: hot ` は `:::hot`、
空白 2 つの `:::alpha  beta` は `:::alpha beta` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
アイコンの括弧の内側に空白を置かない形を与えます。
Prettier が `f( a )` を `f(a);` と印字するのと同じです。
また、空白の連なりがあっても同じに描かれるテキストの 2 語の間には、
空白 1 つを与えます。
Prettier が Markdown の段落の `A   B` を `A B` と印字するのと同じです。
mermaid.js は `:::` の後のテキストをノードのクラスとして持ちますが、
描画するデータにクラスは渡しません。
その箇所は、
[`decorateNode`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/kanban/kanbanDb.ts#L202-L214)
と、
[`getData`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/kanban/kanbanDb.ts#L54-L97)
にあります。
そのためボードは変わらず、空白やタブは HTML のクラス名の一部でもありません。
対象にするどの版も、空白のある形と印字した形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
空白だけのクラスやアイコンは、空白 1 つで印字します。
空のものは parser が拒否するので（既知の divergence
[`tokenless-empty-forms`](../../spec/docs/known-divergences/tokenless-empty-forms.ja.md)）、
これがそれを保つ最小の空白です。
そのため、`::icon(  )` は `::icon( )` と印字し、
`:::` の後に空白 2 つがあるものは `:::` の後に空白 1 つで印字します。

[fixture: icons-and-classes/padding-dropped] [fixture:
icons-and-classes/word-runs-joined]
[fixture: icons-and-classes/gram-whitespace-icon]
[fixture: icons-and-classes/gram-whitespace-class]

図の CSS が `class` 属性の値を読める場合も、
アイコンとクラスの両端の空白とタブは落とします。
カードの SVG にクラスもアイコンも渡らず、セレクターが読む属性がないからです。
詳しくは
[CSS が読めるクラスのテキスト](./compatibility.ja.md#css-が読めるクラスのテキスト)
を参照してください。

[fixture: icons-and-classes/class-and-icon-padding-dropped-where-css-reads-class]
[fixture: icons-and-classes/class-and-icon-tabs-dropped-where-css-reads-class]

行のどこかにディレクティブがあるクラスの行（`::: hot %%{x}%%`、
`::: h%%{x}%%ot`、`%%{x}%%::: hot`）は、
書かれたまま印字します（[ディレクティブ](#ディレクティブ)を参照）。
ただし、class の 2 つの語の間の空白とタブの連なりは空白 1 つにし、
間にディレクティブがあれば、その両側の連なりも空白 1 つにします。
`::: a  %%{x}%%  b` は `::: a %%{x}%% b` と印字します。
`:::` と最初の語の間にあるディレクティブの両側の空白とタブは、
次の段落のとおりに印字します。
また、ディレクティブで終わるクラスの行の末尾は、
[行末の空白](#行末の空白)のとおりに印字します。
`::: hot  %%{x}%%  ` は `::: hot %%{x}%%` と印字します。
ほかのクラスの行の末尾の空白とタブは、ディレクティブがどこにあっても、
ディレクティブのない行と同じく落とします。
`:::%%{x}%%hot  ` は `:::%%{x}%%hot` と印字します。
ただし、行末の空白とタブの直前の文字がほかの空白文字で、
その文字より前にディレクティブがあるクラスの行は、
[行末の空白](#行末の空白)のとおりに書かれたままです。
`:::%%{x}%%hot`、U+00A0、空白 2 つの行は変わりません。
ディレクティブのあるアイコンの行と、コメントのあるアイコンの行やクラスの行でも、
語の間の連なりは空白 1 つです。
空白 2 つの `::icon(a  b) %% c` は `::icon(a b) %% c` と印字します。
語の横で落とすのは空白とタブだけです。
U+00A0 や U+3000 を含む空白文字だけのクラスは、
数える版がどれも同じ図を描くので、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)のとおり、
空白 1 つにします。
`:::` の後の空白と U+00A0 は、`:::` と空白 1 つに印字します。
上のようにディレクティブがあって書かれたまま残る行は、
クラスが空白文字だけでも書かれたままです。
`%%{x}%%:::` と U+00A0 の行は変わりません。

クラスの行とアイコンの行では、
同じ行の `:::` や `::icon(` より前にディレクティブがなければ、
class やアイコンの最初の語より前にあるディレクティブの両側の空白とタブも、
空白 1 つにします。
`:::  %%{x}%%  hot` は `::: %%{x}%% hot` と印字し、
`::icon(  %%{x}%%  fa)` は `::icon( %%{x}%% fa)` と印字します。
アイコンの最後の語より後のディレクティブの前の空白とタブも空白 1 つにし、
`)` の前の空白とタブは除きます。
`::icon(fa  %%{x}%%  )` は `::icon(fa %%{x}%%)` と印字します。
ディレクティブと空白とタブだけのアイコンで、
最後のディレクティブより前に空白もタブもないものは、
そのディレクティブの後に空白 1 つを残します。
`::icon()` は `::icon( )` と違う描画になるからです。
アイコンの中の改行の横の連なりは残します。
数える版がどれも、書いた形と印字した形に同じボードを描くので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)により、
[mindmap](./mindmap.ja.md#ディレクティブ) がそこに印字する空白 1 つを取ります。

[fixture: icons-and-classes/class-directives-before-the-first-word-spaced]
[fixture: icons-and-classes/class-directive-before-the-class-marker-kept]
[fixture: icons-and-classes/icon-directives-beside-the-ends-spaced]
[fixture: icons-and-classes/icon-directive-before-the-icon-marker-kept]
[test: kanban: class-spaces-then-no-break-space-and-a-directive]
[test: kanban: class-directive-before-u3000]
[test: kanban: icon-directive-before-u2028]

[fixture: icons-and-classes/class-padding-after-marker-dropped]
[fixture: icons-and-classes/class-with-directive-kept]
[fixture: icons-and-classes/class-directive-between-words-end-blanks-dropped]
[fixture: icons-and-classes/class-directive-before-word-end-blanks-dropped]
[fixture: icons-and-classes/blank-class-after-directive-one-space]
[fixture: trailing-whitespace/decoration-directives-end]
[test: kanban: class-of-spaces-and-a-no-break-space]
[test: kanban: class-of-an-ideographic-space]
[test: kanban: class-spaces-then-no-break-space]
[test: kanban: class-padding-then-u2028]
[test: kanban: class-padding-then-u2029]
[test: kanban: class-directive-then-no-break-space-and-spaces]
[test: kanban: class-directive-then-no-break-space-inside-the-class]
[test: kanban: blank-class-after-directive-with-a-no-break-space]

後のアイコンは Db で前のものを置き換えますが、
印字は何も落とさないので両方を残します。
飾りをノードの行へ動かすことはしません。
ボードが変わるからです。
裸のノードの後ろでは、アイコンは括弧のテキストが丸い形になり、
残りが id の一部になります（`A ::icon(x)` はラベル `x` のノード `A ::icon`
です）。
クラスは id の一部になります（`A :::c` の id は `A :::c` です）。
形の後ろでは、どちらも拒否されます（`S[x] ::icon(star)`。
[整形しない場合](../README.ja.md#整形しない場合)を参照）。
クラスとセクションのアイコンは、テストが比べる Db には現れませんが、
同じように残します。

[fixture: icons-and-classes/icon-after-bare]
[fixture: icons-and-classes/class-after-bare]
[fixture: icons-and-classes/icon-appended-to-bare-is-a-shape]
[fixture: icons-and-classes/class-appended-to-bare-is-the-id]
[fixture: icons-and-classes/icon-after-shape]
[fixture: icons-and-classes/class-after-shape]
[fixture: icons-and-classes/icon-value-trim]
[fixture: icons-and-classes/class-value-trim-summary-only]
[fixture: icons-and-classes/gram-whitespace-class]
[fixture: icons-and-classes/gram-whitespace-icon]
[fixture: icons-and-classes/db-decoration-icon-twice]
[fixture: icons-and-classes/db-decoration-class-twice]

入力
([icons-and-classes/aligned-input.mmd](../tests/fixtures/kanban/icons-and-classes/aligned-input.mmd)):

```mmd
kanban
 S
   A
 ::icon(x)
       :::hot
```

出力
([icons-and-classes/aligned-output.mmd](../tests/fixtures/kanban/icons-and-classes/aligned-output.mmd)):

```mmd
kanban
  S
    A
    ::icon(x)
    :::hot
```

### データブロック

データブロック `@{ ... }` は、
mermaid.js がノードの属性（`ticket` や `assigned`）の YAML として読む、
埋め込みのテキストです。
印字が変えるのは、
[データブロック](./flowchart.ja.md#データブロック)に書いた所だけです。
項目の周りで YAML がキーや値の一部として読まない空白（`A@{ ticket : MC-1 }` は
`A@{ ticket: MC-1 }` と印字します）、1 行のブロックの両端の空白、
以下の一定量の字下げ、行が長すぎる 1 行のブロックを複数行に分けることです。
キー、値、区切りは保ち、ブロックをまとめることも、並べ替えることも、
直すこともしません。
ブロックが空（`A@{}`）でも、キーが未知か重複（`A@{ticket: X, ticket: Y}`）でも、
YAML として正しくなくても（`A@{assigned: [a}`）、複数行にわたっても同じです。
パーサーは YAML として正しくないブロックも受理します。
mermaid.js は拒否します（既知の差異
[`embedded-data-opaque`](../../spec/docs/known-divergences/embedded-data-opaque.ja.md)）。
ブロックは仕様が不透明なものとして読む埋め込みのテキストだからです。

[fixture: data-blocks/data-opaque] [fixture: data-blocks/empty-data]
[fixture: data-blocks/data-invalid-yaml]
[fixture: data-blocks/data-unknown-duplicate]
[fixture: data-blocks/gram-metadata-ticket-duplicate]
[fixture: data-blocks/data-multiline]
[fixture: data-blocks/gram-metadata-empty-multiline]
[fixture: data-blocks/db-metadata-comment-line]
[fixture: data-blocks/db-metadata-ticket-false]
[fixture: data-blocks/db-metadata-assigned-zero]
[fixture: data-blocks/db-metadata-quoted-brace]
[fixture: data-blocks/data-line-rule-gap]

`label`、`ticket`、`assigned` の値は、引用符の中の先頭の空白と、
語の間の空白の連なりを残します。
値が折り返されるカードは、持っている空白のとおりに描かれます。
単語の間に空白が 2 つある値と、先頭に空白がある値は、
単語の間が空白 1 つで先頭に空白がない同じ値と違うものが描かれます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
引用符付きの値の末尾の空白も、書かれたまま残します。

[fixture: data-blocks/text-leading-run-kept]
[fixture: data-blocks/text-middle-run-kept] [fixture: data-blocks/entry-spacing]

1 行のブロックは、[データブロック](./flowchart.ja.md#データブロック)と同じく、
両端の内側に空白を 1 つずつ置いて印字します。
`A@{ticket: X}` は `A@{ ticket: X }` になります。
行が長すぎるときは、そこに挙げた条件のもとで、
1 行に 1 項目ずつ複数行に分けて印字します。
ブロックの前のノードのテキストだけで行が埋まる場合は、その条件を満たしません。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
書かれたままにする場合は、そこに挙げたとおりです。

[fixture: data-blocks/long-split]
[fixture: data-blocks/long-prefix-too-long-kept]
[fixture: data-blocks/one-line-padded]
[fixture: data-blocks/one-line-space-only-padded]
[fixture: data-blocks/one-line-directive-padded]
[fixture: data-blocks/one-line-kept-line-kept]
[fixture: data-blocks/one-line-touching-blocks-kept]
[fixture: data-blocks/one-line-surrounding-trivia]
[fixture: data-blocks/one-line-padded-zero-width]
[fixture: data-blocks/compat-document-marker-data-block-kept]
[fixture: data-blocks/one-line-document-marker-after-space-padded]
[test: data blocks: kanban one line with U+2028 inside]
[test: data blocks: kanban one line with U+2029 inside]
[test: data blocks: kanban one line with no-break spaces at the ends]

ブロックが 1 行で、ディレクティブで終わる card は、
2 つの規則を 1 回の整形で適用して印字します。
ブロックは両端の内側に空白を 1 つずつ置き、
最後のディレクティブの後の空白とタブは、
落とします（[行末の空白](#行末の空白)を参照）。
出力をもう一度整形しても何も変わりません。
その空白とタブがあるために、ブロックが書かれたままになることはありません。
これは、閉じているディレクティブでも、
テキストの終わりまで届く閉じていないディレクティブでも同じです。
形のある card にも、ない card にも当てはまります。
ブロックに接するディレクティブ、続けて並ぶディレクティブ、
card の頭にもあるディレクティブにも当てはまります。
行が長すぎるブロックは、`}` の後にディレクティブがあれば分けません。
[データブロック](./flowchart.ja.md#データブロック)と同じで、その行のまま、
両端の内側に空白を 1 つずつ置いて印字します。
複数行のブロックは、空白を置かず、
card の最後のディレクティブの後の空白も書かれたままにします。
複数行の値の続きの行と同じです（[行末の空白](#行末の空白)を参照）。

[fixture: data-blocks/one-line-padded-closed-directive-blanks]
[fixture: data-blocks/one-line-padded-closed-directive-tab]
[fixture: data-blocks/one-line-padded-closed-directive-blanks-end-of-text]
[fixture: data-blocks/one-line-padded-open-directive-blanks-end-of-text]
[fixture: data-blocks/one-line-padded-open-directive-tab-end-of-text]
[fixture: data-blocks/one-line-padded-bare-id-directive-blanks]
[fixture: data-blocks/one-line-padded-touching-directive-blanks]
[fixture: data-blocks/one-line-padded-two-directives-blanks]
[fixture: data-blocks/one-line-padded-leading-directive-blanks]
[fixture: data-blocks/one-line-padded-tab-inside-directive-blanks]
[fixture: data-blocks/one-line-padded-long-directive-blanks]
[fixture: data-blocks/multiline-directive-blanks-kept]

[データブロック](./flowchart.ja.md#データブロック)にある、安全条件を適用します。
`@{` の直後が改行なら、
ディレクティブを含まないコメント行を除く本文の全行を同じ数の半角空白だけ動かし、
文字がある最も浅い行をノードの 1 段内側に置きます。
section の本文はヘッダーから 2 段、item の本文は 3 段で、
入れ子の YAML の字下げの差を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
Prettier がブロックの中の行を 1 段深く印字するのと同じ段です。
行を同じ数だけ動かすのは、YAML が入れ子を行どうしの字下げの差から読むためです。
単独行の `}` は元の余白がなくてもノードの段に揃え、
ブロックのテキストの後の `}` も、
[データブロック](./flowchart.ja.md#データブロック)のとおり、
独立した行に印字します。
リテラルスカラーと折りたたみスカラーの場合も、そこに挙げています。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
ブロックがノードの行で開くとき、その独立した `}` を開く行と同じ段に置きます。
Prettier がブロックを閉じる行を、開く行と同じ段に印字する形です。

[fixture: data-blocks/section-and-item-margins]
[fixture: data-blocks/nested-yaml] [fixture: data-blocks/closing-after-text]
[fixture: data-blocks/closing-after-literal-text]
[fixture: data-blocks/closing-after-folded-text]
[fixture: data-blocks/closing-after-strip-text]
[fixture: data-blocks/closing-after-keep-text]
[fixture: data-blocks/closing-after-folded-strip-text]
[fixture: data-blocks/closing-after-folded-keep-text]

[データブロック](./flowchart.ja.md#データブロック)
が項目ごとに読むブロックでは、空白とタブだけの行は空の行になり、
行の末尾には空白もタブも置きません。
ほかのブロックでは、空白だけの行も同じ量だけ動かし、
空白がなくなる場合は空行にします。
空行は空のままにします。
Prettier は、空行に空白やタブを置きません。
スカラーの外の空行を空のままにする形は、周囲の本文の行を動かすときも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
そこでは末尾空白を保ちます。

[fixture: data-blocks/scalar-blank-lines]
[fixture: data-blocks/scalar-blank-lines-outdent]

共有の条件を満たさない場合は桁を保ちます。
開きの行に本文があると、続きの行を字下げし直した形をmermaid.js は拒否し、
複数行にわたるディレクティブとディレクティブだけの行は桁を保ち、
`@{` の行より後の行全体を保つ行は一部だけ動かせず、
`tabWidth: 0` では内側の段がありません。
Mermaid はタブで字下げした YAML を拒否し、
0 桁の文書の印を動かしても拒否される場合があります。

[fixture: data-blocks/inline-opening-kept]
[fixture: data-blocks/directive-inside-kept]
[fixture: data-blocks/kept-body-line] [fixture: data-blocks/zero-width-kept]
[fixture: data-blocks/document-start-kept]
[fixture: data-blocks/opening-padding-trimmed]

`useTabs` では、使わないときと同じく、ブロックの行を空白で字下げして動かします。
整形は Prettier に従い、Prettier は `useTabs` の指定によらず、
YAML を空白で字下げするからです。
ノードの行は、その役割に応じた字下げにします。
mermaid.js は字下げをノードの段として読むため、
書かれたままにはしません（[インデント](#インデント)を参照）。
そのため、ほかの種類の図のように文を書かれたまま印字できません。
[データブロック](./flowchart.ja.md#データブロック)を参照してください。

[fixture: data-blocks/tab-statement-space-body]
[fixture: data-blocks/use-tabs-empty-lines-kept]
[fixture: data-blocks/use-tabs-folded-empty-lines-kept]

外側のコメント、ディレクティブ、空行はそれぞれの規則に従います。
コメント行とディレクティブ行は、周りの行と同じ段に立ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、ブロックの中の行を、
何を持っていてもその段に置くからです（[コメント](#コメント)を参照）。
CRLF と CR は `endOfLine` に従い、
値の Unicode の区切り文字は文字として保ちます。

[fixture: data-blocks/surrounding-trivia] [test: kanban: multiline-data-crlf]
[test: kanban: multiline-data-cr] [test: data blocks: kanban U+2028]

ブロックが付く場所は構文の一部です。
ブロックは形の閉じに接し（`A[x]@{ticket: X}`）、そこに空白があると拒否されます。
裸の id の後では、ブロックの前の空白は id の一部なので、
`A  @{ticket: X}` の id は `A  ` です。
続くブロックは接し（`A[x]@{ticket: X,}@{assigned: Ada}`。
mermaid.js は中身をつなぎます）、間に置けるのは、
ディレクティブだけで（`A@{ticket: X,}%%{init: {}}%%@{assigned: Ada}`）、
2 つのブロックの間の空白は拒否されます。
空の `@{}` はそのテキストに何も足さないので、
その隣のブロックの中の空白と余白は、1 つだけのブロックと同じく整形します。
印字は、ほかを書かれたまま残します。
隣り合うブロックの間に空白を置いた形は、拒否されます。

[fixture: data-blocks/data-space-after-shape]
[fixture: data-blocks/data-space-after-bare]
[fixture: data-blocks/data-space-before-kept] [fixture: data-blocks/adjacent]
[fixture: data-blocks/data-adjacent-gap]
[fixture: data-blocks/data-adjacent-directive]
[fixture: data-blocks/data-empty-adjacent]
[fixture: data-blocks/beside-an-empty-block]

ブロックを 2 つ持つノード（`A@{`、改行、`ticket: A,`、改行、
`}@{assigned: Ada}`）は、どちらも書かれたまま残します。
ブロックは接するので Mermaid は中身をつなぎ、最初のブロックの行だけを動かすと、
受理される YAML が拒否されます。
2 つのうち 1 つが 1 行のブロックでも同じです。
複数行の最初のブロックだけを字下げし直した形は、拒否されます。

[fixture: data-blocks/adjacent-multiline-kept]
[fixture: data-blocks/adjacent-single-line-after-kept]
[fixture: data-blocks/adjacent-single-line-before-kept]

入力
([data-blocks/adjacent-input.mmd](../tests/fixtures/kanban/data-blocks/adjacent-input.mmd)):

```mmd
kanban
 S
   A[x]@{ticket: X,}@{assigned: Ada}
```

出力
([data-blocks/adjacent-output.mmd](../tests/fixtures/kanban/data-blocks/adjacent-output.mmd)):

```mmd
kanban
  S
    A[x]@{ticket: X,}@{assigned: Ada}
```

### 空行

ヘッダーの後の、空行、コメント行、図のコメントは、ノードの間でも、飾りの前でも、
ボードの終わりでも、Db を変えません（diagrams/kanban.md、空行）。
文の間の空行の並びは 1 つの空行にし、空白とタブだけの行は空行とみなし、
ボードの始まりと終わりの空行は、
ほかの規則が隙間を書かれたまま残す所（下の図のコメントのある隙間）を除いて、
ほかの図種と同じに落とします。
`kanban`、空行 2 つ、` S` は、`kanban` と `  S` になります。
Prettier は、空行の連続を 1 行にし、
ブロックの先頭と末尾の空行を取り除いて印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文にもこの形を与えます。
Prettier は、テキストの先頭の空行を落とします。
`kanban` ヘッダーの前の空行を落とす形も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
ほかに何もないヘッダーの行の `kanban` の後の空白は、空白、タブ、U+00A0、U+3000、
U+FEFF、改ページ、垂直タブ、U+2028、U+2029 のどれでも落とします。

[fixture: blank-lines/collapsed] [fixture: blank-lines/blank-body-end]
[fixture: blank-lines/gram-grid-lf-header-line]
[fixture: blank-lines/decoration-blank-runs-collapsed]
[fixture: blank-lines/gram-blank-before-icon]
[fixture: blank-lines/div-header-space-node] [test: kanban: blank-whitespace]
[test: kanban: header-tab-trailing] [test: kanban: header-bom-trailing]
[test: kanban: header-crlf-trailing] [test: kanban: header-ff-trailing]
[test: kanban: header-ideographic-trailing] [test: kanban: header-ls-trailing]
[test: kanban: header-nbsp-trailing] [test: kanban: header-ps-trailing]
[test: kanban: header-vt-trailing] [test: kanban: lex-tab-whitespace-first]
[test: kanban: lex-bom-whitespace-first] [test: kanban: lex-cr-whitespace-first]
[test: kanban: lex-crlf-whitespace-first]
[test: kanban: lex-ideographic-whitespace-first]
[test: kanban: lex-ls-whitespace-first]
[test: kanban: lex-nbsp-whitespace-first]
[test: kanban: lex-ps-whitespace-first]

mermaid.js は、
仕様が受理するこれらの置き方の一部を拒否します（既知の差異
[`blank-line-after-header-or-comments`](../../spec/docs/known-divergences/blank-line-after-header-or-comments.ja.md)）。
受理されるかどうかは、2 つの文の間にある図のコメントと空行の数で決まります。
たとえば、`S`、`%%` の行、空行、`   A` は、mermaid.js が拒否し、
仕様が受理します。
印字はそれを直しません。
読み取るテキストで、図のコメントの後に空行、別の図のコメント、
U+2028 か U+2029 が続く隙間は、書かれたまま、全体を残します。
空行とコメントを、次の文の字下げの前までです。
字下げは印字が決めます（[インデント](#インデント)を参照）。
上の例で `%%` と `A` の間にある空行 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が 2 つのものの間に残す空行です。
区切りが数えられるのは、コメントを終える区切りと、
隙間の最後の改行より前にある区切りだけです。
最後の改行より後の、文の字下げにある区切りは、
隙間を書かれたまま残す理由になりません（[コメント](#コメント)を参照）。
コメント行は、その前の空白を、区切りだけの行や空行も含めて、
mermaid.js が読むテキストから取り除くので、
コメント行の前にある区切りの行や空行も、隙間を書かれたまま残しません。
区切りは落ち、隙間は通常の隙間として印字します。
元に区切りだけの行か空行があるときは空行を 1 つ残し、
ヘッダー行のすぐ後では残しません（[コメント](#コメント)を参照）。
コメント行だけの隙間（`S`、`%% note`、空行、`A`）は通常どおり整形し、
コメント行を揃えます（[コメント](#コメント)を参照）。
改行を含むディレクティブの後や、図の `%%` コメントの後のコメント行も、
この判定の前に取り除き、通常どおり揃えます。
そのコメント行の中の U+2028 と U+2029 も取り除くため、
それらが隙間を書かれたまま残す理由にはなりません。

[test: kanban: comment-line-ls-taken]
[test: kanban: separator line before a comment line is dropped, one empty line stays]
[test: kanban: separator line before a comment line after the header leaves no empty line]
[test: kanban: ls-ends-comment-kept]
[test: kanban: ls-own-line-after-comment-kept]
[test: kanban: ls-indentation-after-comment]
[fixture: blank-lines/common-comment-after-multiline-directive]
[fixture: blank-lines/native-then-common-comment]

ボードの終わりでは、この種の隙間を残すのは、
空白以外のある最後の行までです（[末尾の改行](#末尾の改行)を参照）。
そのため、コメント行 1 つだけがある末尾の隙間は、ほかの隙間と同じに印字します。
`kanban`、` S`、`%%`、空行 2 つは、`  S` と、
字下げを合わせた `%%` を出力します。

[fixture: blank-lines/div-between-comment-blank]
[fixture: blank-lines/div-comment-blank-before-icon]
[fixture: blank-lines/div-comment-blank-before-class]
[fixture: blank-lines/blank-comment-accepted]
[fixture: blank-lines/comment-blank-trailing]
[fixture: blank-lines/blank-comment-text-accepted]
[fixture: blank-lines/common-comment-after-directive]
[test: kanban: selected-before-blank-line]
[test: kanban: selected-terminal-separator]

ヘッダーの直後では、mermaid.js は `kanban` の後の空行と、
ヘッダーの行の末尾の空白を拒否し、仕様はそれらを受理します。
印字はそれらを落とすので、mermaid.js は出力を受理し、Db は仕様の Db です。
ヘッダーの後の図のコメントの後の空行は、上の規則で残ります。
`kanban`、`%%`、`%%`、空行、`S` は、mermaid.js が入力も出力も拒否し、
`%%` が 1 つなら両方が受理するので、隙間を保ちます。
拒否されるテキストに mermaid.js の Db はないので、
これらは Db の前後の比較ではありません。

[fixture: blank-lines/div-header-comments-blank]
[fixture: blank-lines/header-header-comment-blank]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/kanban/blank-lines/collapsed-input.mmd)):

```mmd
kanban
 S


   A



 T
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/kanban/blank-lines/collapsed-output.mmd)):

```mmd
kanban
  S

    A

  T
```

入力
([blank-lines/div-between-comment-blank-input.mmd](../tests/fixtures/kanban/blank-lines/div-between-comment-blank-input.mmd)):

```mmd
kanban
 S
%%

   A
```

出力
([blank-lines/div-between-comment-blank-output.mmd](../tests/fixtures/kanban/blank-lines/div-between-comment-blank-output.mmd)):

```mmd
kanban
  S
%%

    A
```

### コメント

単独のコメントは、コメント行（`%% note`）、`%%` だけの行、`%%{ }%%` の行です。
後ろの文の桁に置き、ボードの終わりでは最後の文の桁に、ヘッダーより前の行は、
書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
ヘッダーの前では 1 桁目に置きます。
印字は、印とテキストを書かれたまま残します。
本文では、コメントがどの文についてのものかが、見えるようになります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
`kanban`、`%% c1`、` S`、`       %% c2`、`   A`、`%% c3` では、
コメントは字下げ 2、4、4 文字で、`S` と `A` の字下げに置きます。
複数行のラベルやデータブロックの中のコメント行は、mermaid.js が取り除き、
書かれた行に残します。
移動するデータブロック（[データブロック](#データブロック)を参照）では、
ディレクティブを含まないコメント行を、その後の最初のテキストの行、
なければ最後のテキストの行に揃えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、
コメント行を周りの行に揃えるからです。

[fixture: data-blocks/indented-comment-line]
[fixture: data-blocks/directive-before-a-literal-scalar-mark-spaces-kept]

空行、別のコメント、そのコメントを終える U+2028 か U+2029、
隙間の最後の改行より前にある U+2028 か U+2029 が続く図のコメントは、
後ろの隙間と一緒に書かれたまま残します（[空行](#空行)を参照）。
ただし、コメント行が続くときは、コメント行がその前の空白を取り除くので別で、
[空行](#空行)の例にある `%%` と `A` の間の空行 1 つには、
2 つのものの間の空行を最大 1 つにする
[規則 1](./printed-form.ja.md#1-記号の横の空白)を適用します。

[fixture: comments/comments-align]
[fixture: comments/bare-brace-comments-aligned]
[fixture: comments/header-leading-comment]
[fixture: comments/comment-line-in-value]
[fixture: blank-lines/div-between-comment-blank]

改行で終わる図のコメントの後の行の字下げにある U+2028 と U+2029 は、
その字下げの 1 文字で（[空白文字](#空白文字)を参照）、
隙間を保つ理由になりません。
`S[x]  %% c`、改行、U+2028、空白 3 つと `A` は、`S[x] %% c` と、
その場所の字下げの `A` を印字します。
ヘッダー、カードの形、アイコン、データブロックの後のコメントも同じです。
コメントを終える区切りがあるときは、隙間を書かれたまま残します。
その区切りを除くと、図が変わります。
コメントの後の行が区切りだけのときと、コメントの後に空行があるときも、
隙間を書かれたまま残します。
ただし、後の 2 つにコメント行が続くときは、コメント行がその前の空白を、
区切りの行や空行も含めて取り除くので、残しません。
`S[x]  %% c`、改行、U+2028、改行、`%% d`、`  A` は、`S[x] %% c`、空行、`%% d`、
`A` を印字し、後の 2 つはその場所の字下げにします。
コメント行の字下げにある区切りと、`%%` の直前の区切りは、落とします。
区切りの行の前にあるコメント行は、何も取り除きません。
`S[x]  %% c`、`%% d`、U+2028 だけの行、`A` は、書かれたまま残します。

[test: kanban: ls-indentation-after-comment-after-closed-directive]
[test: kanban: ls-indentation-after-unclosed-directive-kept]
[test: kanban: ls-indentation-after-comment-with-ignored-semicolon]
[test: kanban: ls-indentation-after-comment-with-two-ignored-semicolons]
[test: kanban: ls-indentation-after-two-comment-lines]
[test: kanban: ls-indentation-after-comment-and-whitespace-line-kept]
[test: kanban: comment-at-end-of-text-without-line-feed]
[test: kanban: node-named-end-after-comment-and-ls-indentation]
[test: kanban: ls-indentation-after-comment]
[test: kanban: ps-indentation-after-comment-tab]
[test: kanban: ls-indentation-after-comment-header]
[test: kanban: ls-indentation-after-comment-card-shape]
[test: kanban: ls-indentation-after-comment-icon]
[test: kanban: ls-indentation-after-comment-data-block]
[test: kanban: ls-ends-comment-kept]
[test: kanban: ls-own-line-after-comment-kept]
[test: kanban: ls-indentation-after-comment-and-blank-line-kept]
[test: kanban: ls-line-then-comment-line-header]
[test: kanban: ls-line-then-comment-line]
[test: kanban: ps-line-then-comment-line-card-shape]
[test: kanban: ls-line-then-comment-line-icon]
[test: kanban: ps-line-then-comment-line-data-block]
[test: kanban: comment-line-then-ls-line-kept]
[test: kanban: comment-line-then-ps-line-kept-data-block]
[test: kanban: ls-in-comment-line-indentation]
[test: kanban: ps-before-comment-line-mark-card-shape]

Prettier が行の何かの後のコメントをその行に残すので、
ヘッダーや形やアイコンやデータブロックの後の図のコメントはその行に残します。
その前の空白とタブの連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
`S[x]   %% c` は `S[x] %% c` と印字します。

直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
`A[y]%% d` は `A[y] %% d` になります。
ディレクティブに接するコメントも、前に空白を 1 つ置きます。
`A[a] %%{x: 1}%%%% d` は `A[a] %%{x: 1}%% %% d` になります。
そのディレクティブの前に閉じていないディレクティブがあっても同じです。
裸の id の後、ラベルの中、クラスの中の `%%` はテキストの文字で（`S %% x`、
`A[%% y]`、`:::c %% z`）、`#` や 1 つの `%` で始まる行はノードのテキストです。
印字はこれらに触りません。
コメント行は、改行までのテキストと一緒に取り除かれ、
そこにある U+2028 や U+2029 でも終わりません。
区切りの後のテキストも、取り除かれるコメントの一部で、印字はそこに残します。

[fixture: comments/inline] [fixture: comments/header-comment-gap]
[fixture: comments/comment-after-data-gap]
[fixture: comments/comment-after-icon-gap] [fixture: comments/percent-values]
[fixture: comments/touching-directive]
[fixture: comments/touching-directive-after-data]
[fixture: comments/touching-directive-after-unclosed-directive]
[test: kanban: comment-line-ls-taken]

入力
([comments/inline-input.mmd](../tests/fixtures/kanban/comments/inline-input.mmd)):

```mmd
kanban
 S[x]   %% c
   A[y]%% d
```

出力
([comments/inline-output.mmd](../tests/fixtures/kanban/comments/inline-output.mmd)):

```mmd
kanban
  S[x] %% c
    A[y] %% d
```

### ディレクティブ

mermaid.js はディレクティブをインデントとテキストを読む前に取り除くので、
ディレクティブの両側の空白は、そのノード行の字下げか、テキストの一部になります。
そのため、ディレクティブのある行（ディレクティブ行）は、
最初のディレクティブから、ディレクティブと隣の隙間を含めて、
書かれたまま印字します。
字下げは印字が決めます。
ノードのテキストの前の空白はすべて字下げで、ディレクティブの後の空白も含み、
ディレクティブは数えないので、その行は、ほかの行と同じく、
役割の字下げを持ちます。
印字は最初のディレクティブの前の空白を書き、各ディレクティブの後の空白は、
全体が収まるうちは書かれた文字数のまま残し、収まらないときは、
最後のディレクティブから順に縮めます。
`kanban`、` S`、`      %%{init: {}}%%  A` では、ノード `A` は項目で、
字下げは 8 文字（ディレクティブの前に 6、後に 2）ですが、4 文字になり、
ディレクティブの前に 2、後ろに 2 です。
`    %%{a}%%  %%{b}%%   A` では隙間が 2 と 3 で、`A` は 4 を得るので、
最後の隙間を 2 に縮め、最初のディレクティブの前には何も置きません。
行の 2 つの単位の間（`A  %%{init: {}}%%  B[x]`）、データブロックの間、id、
アイコン、クラス、markdown ラベルの中のディレクティブ、
閉じていないディレクティブと、それがつなぐ行は、書かれたまま残します。
ただし、語の引数の後の行末の空白は落とし、
クラスの行とアイコンの行の空白の連なりは、
[アイコンとクラス](#アイコンとクラス)のとおりに 1 つにします。
行を終えるディレクティブは、
前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
形もデータブロックもないノードの後ろは除きます。
裸の id のカードの行のディレクティブの前後の空白は、書かれたまま残します。
`card%%{wrap}%%` で id とディレクティブの間に空白を置くと、
SVG の中のカードの node の `id` が `card` から `card ` に変わり、
ディレクティブの後に空白を置いても変わります（対象にするどの版でも）。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ラベルの形の開きの直後と閉じの直前のディレクティブは、
ラベルに接したまま残します。
mermaid.js はディレクティブをラベルより先に取り除くので、
開きの側のディレクティブの後ろの空白はラベルの先頭の空白に、
閉じの側のディレクティブの前の空白はラベルの末尾の空白になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
ディレクティブとラベルの間に空白 1 つを与えます（Prettier は `x = [/*c*/1];` を
`x = [/*c*/ 1];` と、`x = [1/*c*/];` を `x = [1 /*c*/];` と印字します）。
しかし、ディレクティブが接する長いラベルは、間に空白 1 つがあるときと、
対象にするどの版でも違って描きます。
ラベルが幅に達するかどうかはフォントで決まり、整形器はそれを知らないので、
短いラベルでも残します。
詳しくは [ラベル](#ラベル) と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: directives/card-directive-touching-kept]
[fixture: directives/label-leading-directive-touching-kept]
[fixture: directives/label-trailing-directive-touching-kept]
[fixture: directives/label-directive-touching-short-kept]
[fixture: directives/label-directive-run-kept]
[fixture: directives/label-directive-tab-kept]
[fixture: directives/label-two-directives-kept]
[fixture: directives/label-directive-multiline-kept]
[fixture: directives/label-directive-semicolon-kept]
[fixture: directives/label-directives-touching-each-other-kept]
[test: U+00A0 before the directive that closes the shape of a kanban label]
[test: U+00A0 after the directive that opens the shape of a kanban label]
[test: U+2028 before the directive that closes the shape of a kanban label]
[test: U+2028 after the directive that opens the shape of a kanban label]
[test: U+2029 before the directive that closes the shape of a kanban label]
[test: U+2029 after the directive that opens the shape of a kanban label]
[fixture: trailing-whitespace/directives-bare-id-kept]
[fixture: directives/leading-directive-kept]
[fixture: directives/leading-directive-with-semicolon]
[fixture: directives/two-leading-directives]
[fixture: directives/leading-directive-then-empty-data]
[fixture: directives/leading-directive-before-icon]
[fixture: directives/leading-directive-after-empty-lines]
[fixture: directives/id-directive-kept] [fixture: directives/unclosed-directive]
[fixture: directives/db-grid-directive-item-label-markdown]
[fixture: directives/db-grid-directive-item-icon]
[fixture: directives/db-grid-directive-item-class]
[fixture: directives/db-metadata-directive]
[test: kanban: unicode-inline-directive-indentation]
[test: kanban: directive-before-unicode-comment]
[test: kanban: directive-after-unicode-comment]

カードの形とデータブロックの間では、
ディレクティブと隣のテキストは接したままです（`A[x]%%{x}%%@{ a: 1 }`）。
データブロックを読む対象の版はすべて、どちら側の空白も拒否するからです。
ブロックの後ろの空白とタブは、ほかの行末と同じように除きます。

[fixture: directives/directive-before-a-data-block-kept]

アイコンのテキストの先頭のディレクティブと、それに接する語の間には、
[mindmap](./mindmap.ja.md#ディレクティブ) と同じく空白 1 つを置きます。
`::icon(%%{init: {}}%%x)` は `::icon(%%{init: {}}%% x)` と印字します。

[fixture: directives/directive-at-the-start-of-an-icon-spaced]

単独の行のディレクティブは、単独のコメントと同じに、後ろの文の桁に揃えます。
ヘッダーの行では、
ノードは `kanban` の後のものすべて（ディレクティブも）と一緒に自分の行へ移り、
最初のディレクティブかノードから、書かれたまま印字します。
`kanban %%{init: {}}%%  S[x]` は `kanban` と `%%{init: {}}%%  S[x]` になります。
ヘッダーより前のディレクティブは 1 桁目に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: directives/standalone]
[fixture: directives/standalone-directive-align]
[fixture: directives/header-directive-inline]
[fixture: directives/directive-before-header]

入力
([directives/standalone-input.mmd](../tests/fixtures/kanban/directives/standalone-input.mmd)):

```mmd
kanban
 S
       %%{init: {}}%%
   A
```

出力
([directives/standalone-output.mmd](../tests/fixtures/kanban/directives/standalone-output.mmd)):

```mmd
kanban
  S
    %%{init: {}}%%
    A
```

入力
([directives/leading-directive-indentation-decided-input.mmd](../tests/fixtures/kanban/directives/leading-directive-indentation-decided-input.mmd)):

```mmd
kanban
 S
      %%{init: {}}%%  A
```

出力
([directives/leading-directive-indentation-decided-output.mmd](../tests/fixtures/kanban/directives/leading-directive-indentation-decided-output.mmd)):

```mmd
kanban
  S
  %%{init: {}}%%  A
```

ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、ブロックコメントの内部を書かれたまま印字します。
ただし、内部が複数行で、2 行目以降が、
閉じる記号の行も含めてすべて `*` で始まるものは別で、
その行は[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに動かします。

[fixture: directives/directive-star-interior-moved]

### 行の規則と保つ行

mermaid.js は、小文字の単語 `style`、続いて `:`、`:` との間に空白のない `#`、
続いて `;` を持つ行の、最後の `;` を無視します。
次の処理が `classDef` について同じことをします（仕様の
[`style` 行と `classDef` 行](../../spec/docs/common.ja.md#style-行と-classdef-行)）。
この規則は行のテキストを読むので、ラベル、データブロック、コメントと、
その間にあるものも含みます。
kanban の文ではありません。
そのテキストを動かしたり折り返したりすると、
規則が別の `;` を無視することがあります。
`S["style:#x ;y"]%% note;` のラベルは `style:#x ;y` です。
無視されるのはコメントの `;` だからです。
コメントを単独の行に移すと、ラベルの中の `;` が無視され、
ラベルは `style:#x y` になります。

[fixture: line-rule-and-kept-lines/line-rule-comment-after-label-kept]
[fixture: line-rule-and-kept-lines/line-rule-comment-on-its-own-line]
[fixture: line-rule-and-kept-lines/line-rule-comment-to-own-line]
[fixture: line-rule-and-kept-lines/line-rule-comment-move]
[fixture: line-rule-and-kept-lines/line-rule-classdef-and-style]
[fixture: line-rule-and-kept-lines/line-rule-two-semicolons]

そのため、閉じたディレクティブの外に `;` を持つ行は保つ行です。
ノードのテキストと、行の中のコメントやディレクティブは、それらの間の隙間と、
`:` と `#` の間の空白も含めて、書かれたまま残します。
その `;` が id（`astyle:#x;y`）、ラベル、アイコン（`::icon(style:#x;y)`）、
クラス、データブロック、コメントのどこにあっても同じで、
規則が行に当てはまるかどうかにも関係しません。
閉じたディレクティブの中の `;` は、保つ行を作りません。
mermaid.js が、行を読む前にディレクティブを取り除くためです。
`a[x]    %%{a;}%%` の隙間は、空白 1 つになります。
大文字の `style`（`aStyle`）、空白をはさむ `:` と `#`（`style: #x;`）、
`#` がない行、複数行のラベルの別の行にある `;` は、規則を当てはめませんが、
テキストは同じように保ちます。
`;` は、保つものを何も変えません。
ノードのテキストは、`;` のない行でも書かれたまま残ります（[形](#形)、
[ラベル](#ラベル)、[Quotes](#quotes)を参照）。
`A ::icon(x)` のように、ノードの後ろにある同じ行のテキストも同じです。
それは、1 つのノードの一部だからです。
詳しくは[アイコンとクラス](#アイコンとクラス)を参照してください。

[fixture: line-rule-and-kept-lines/style-segment]
[fixture: line-rule-and-kept-lines/directive-semicolon-gap-not-kept]
[fixture: line-rule-and-kept-lines/line-rule-kept]
[fixture: line-rule-and-kept-lines/line-rule-wrap]
[fixture: line-rule-and-kept-lines/line-rule-colon-space]
[fixture: line-rule-and-kept-lines/line-rule-directive-kept]
[fixture: line-rule-and-kept-lines/line-rule-id]
[fixture: line-rule-and-kept-lines/line-rule-data]
[fixture: line-rule-and-kept-lines/line-rule-icon]
[fixture: line-rule-and-kept-lines/line-rule-class]
[fixture: line-rule-and-kept-lines/lex-label-style-rule-upper]
[fixture: line-rule-and-kept-lines/lex-label-style-rule-no-hash]
[fixture: line-rule-and-kept-lines/lex-label-style-rule-space]
[fixture: line-rule-and-kept-lines/lex-label-style-rule-other-line]
[fixture: line-rule-and-kept-lines/lex-label-style-rule-two-semicolons]
[test: kanban: line-rule-ls-segment]

行のそれ以外は、ほかの行と同じく、印字が決めます。
規則が見るのは、単語 `style` か `classDef`、`:`、`#`、`;` と、その間の空白です。
前にタブ 2 つ、後に空白 3 つのある `A[style:#x;y]` と、
前に空白 2 つのある `A[style:#x;y]` は、同じに読まれます。
字下げは印字が決め（[インデント](#インデント)を参照）、形、アイコン、
データブロックの後の行末の空白は、
落とします（[行末の空白](#行末の空白)を参照）。
`kanban`、` S` と、その行は、`  S` と、
空白 4 つで字下げした `A[style:#x;y]` を出力し、後ろには何もありません。

[fixture: line-rule-and-kept-lines/kept-line-whitespace-decided]
[fixture: line-rule-and-kept-lines/kept-line-indentation-decided]
[fixture: line-rule-and-kept-lines/kept-line-data-trailing-whitespace]
[fixture: line-rule-and-kept-lines/kept-line-after-kept-gap]
[fixture: line-rule-and-kept-lines/kept-line-ignored-semicolon]
[fixture: line-rule-and-kept-lines/kept-line-unclosed-directive]
[fixture: line-rule-and-kept-lines/kept-line-use-tabs]
[test: kanban: semicolon-line-crlf-trailing-whitespace]
[test: kanban: after-shape-ls-column] [test: kanban: after-icon-ps-card]
[test: kanban: after-data-ls-card] [test: kanban: before-shape-ps-column]
[test: kanban: before-data-ls-column] [test: kanban: both-data-ps-column]
[test: kanban: selected-before-blank-line]
[test: kanban: selected-terminal-separator]

入力
([line-rule-and-kept-lines/style-segment-input.mmd](../tests/fixtures/kanban/line-rule-and-kept-lines/style-segment-input.mmd)):

```mmd
kanban
 S
   A[style:#x;] %% c;
```

出力
([line-rule-and-kept-lines/style-segment-output.mmd](../tests/fixtures/kanban/line-rule-and-kept-lines/style-segment-output.mmd)):

```mmd
kanban
  S
    A[style:#x;] %% c;
```

### 行末の空白

行末の空白は、なくても同じノードが描かれる所で落とします（詳しくは、
[同じに描かれる mindmap のテキスト](./compatibility.ja.md#同じに描かれる-mindmap-のテキスト)）。
形の後（`S[x]   `）、アイコンの後（`::icon(z)  `）、
データブロックの後（`A[y]@{ticket: X}   `）、閉じた文字列の後（`A["Work"]  `）、
クラスの後（`:::c   `）、コメントの後（`A[y] %% c   `）です。
Db が保ち、図がその空白に依存する所では残します。
カードか列の裸の id の後（`A   ` と `S   ` は空白を含む id で、
形の前の空白も同じです。SVG の中のカードの node の `id` がそれを持ちます）、
ラベル、データブロック、ディレクティブの中、
複数行のまま残る値の続きの行です（[複数行の値](#複数行の値) を参照）。
これは [mindmap](./mindmap.ja.md#ノードのテキスト) の区別で、
データブロックを加え、列の id とカードの id は残します。
保つ行でも同じです。
形かデータブロックのある列かカードの行と、
列とカードのアイコンの行とクラスの行では、
最後のディレクティブの後の空白とタブを除き、
各ディレクティブの前の空白とタブの連なりは空白 1 つにして印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
`A[x]  %%{y}%%  ` は `A[x] %%{y}%%` と、
`A[x] %%{y}%%  %%{z}%%  ` は `A[x] %%{y}%% %%{z}%%` と、
クラスの行 `:::c  %%{y}%%  ` は `:::c %%{y}%%` と印字します。
最後のディレクティブが形やアイコンの中にあるときも同じです。
`A(%%{y}%%x)  ` は `A(%%{y}%%x)` と印字します。
ディレクティブは、ブロックコメントと同じ種類の印です。
Prettier は、行の中でほかのものの後に続くブロックコメントの前に、
空白を 1 つ置き、
行の終わりでは最後のものの後に何も置きません（`x = 1;   /* c */   ` は
`x = 1; /* c */` と印字します）。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、これらの行で、
前に空白かタブがある各ディレクティブの前の空白 1 つと、
最後のディレクティブの後の空白とタブの除去を与えます。
ディレクティブの後の、空白でもタブでもない空白文字（U+000B、U+000C、
改行しない空白、U+1680、U+2000 から U+200A、U+2028、U+2029、U+202F、U+205F、
U+3000、U+FEFF）があるか、クラスの行でない行で、
最後のディレクティブの後に `%%` があると、これらの行は、
ディレクティブの後の空白を含めて、書かれたまま残ります。
`A[x] %%{y}%%`、U+3000、空白 2 つは、変えません。
コメントの終わりの空白とタブだけは、ここでも除きます。
`A[x] %%{y}%%`、空白 2 つ、`%% c`、空白 2 つは、最後の空白 2 つを除きます。
クラスの行の `%% c` はコメントではなくクラスの一部です。
クラスの行がそのような空白文字で残るのは、
その文字の後ろに空白とタブしかないときだけです。
`:::%%{y}%%c`、U+00A0、`d`、空白 2 つは、空白 2 つを落とします。
クラスの最初の語の後では、
その前の空白の連なりと各ディレクティブの前の連なりは 1 つの空白にし、
数える版がどれも同じボードを描くので、行末の空白とタブは落とします。
`:::c`、空白 2 つ、`%%{y}%%`、空白 2 つ、`%% c`、空白 2 つは、
`:::c %%{y}%% %% c` と印字します。
これらの行を終えるディレクティブのうち、最初のものの前にある、
U+2028 と U+2029 を除くそのような文字は、
[mindmap](./mindmap.ja.md#ディレクティブ) と同じく空白 1 つにして印字します。
`A[x]`、改行しない空白、`%%{y}%%` は `A[x] %%{y}%%` と印字します。
ラベルやデータブロックの中にあるディレクティブの隣のそのような文字は、
カードが表示するものの一部なので残します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)は、
Prettier にない種類の隙間に、ほかの図の種類が印字する形を与え、
mindmap がこの隙間を空白 1 つにするのは、その文字が空白に見え、
読み手には別の文字だと分からないためです。
裸の id の列かカードの行は、ディレクティブがあれば書かれたまま残ります。
裸の id の列の要素の `id` は、裸の id のカードの `id` と同じく、
ディレクティブの周りの空白を含むテキストを持つので、それを除くと、
対象にするどの版でも `id` が変わります。
`col  %%{init: {}}%%` と空白 2 つの `id` は `col    ` で、
`col %%{init: {}}%%` の `id` は `col ` で、
カード `t %%{x}%% u` の `u` の後の空白 2 つを除くと、
その `id` は `t  u  ` から `t  u` に変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`A %%{y}%%` と空白 2 つ、タブにした形は、変えません。
カードの行の `A`、空白 2 つ、`%%{y}%%`、空白 2 つも変えません。

[test: spaces at the end of a card id that goes on after a comment]
[test: spaces at the end of a card id that goes on after a comment behind a directive]
[test: U+2028 inside the directive that ends the text of a card]
[test: U+2029 inside the directive that ends the text of a card]
[test: an ideographic space before a directive inside a label of a card]
[test: an ideographic space before the directive after a label that holds one]
[test: a no-break space before a directive inside a data block value of a card]
[test: a directive on the line of a column with a data block]
[test: a no-break space before the directive on the line of a column]
[test: kanban class line: U+2028 inside the directive of a column]
[test: kanban icon line: U+2028 inside the directive of a card]
[fixture: trailing-whitespace/directives-end-blanks-dropped]
[fixture: trailing-whitespace/directive-inside-shape-end-blanks-dropped]
[fixture: trailing-whitespace/directives-bare-id-kept]
[fixture: trailing-whitespace/column-directive-spaces-kept]
[fixture: trailing-whitespace/decoration-directives-end]
[fixture: trailing-whitespace/directives-after-a-directive]
[test: kanban class line: U+3000 and spaces after the directive of a card]
[test: kanban class line: a comment and spaces after the directive of a card]
[test: kanban class line: a no-break space before the directive of a card]
[test: kanban class line: a directive with a semicolon of a card]
[test: kanban icon line: U+3000 and spaces after the directive of a card]
[test: kanban icon line: a comment and spaces after the directive of a card]
[test: kanban icon line: a no-break space before the directive of a card]
[test: kanban icon line: a directive with a semicolon of a card]
[test: kanban icon line: a directive with a line break of a card]
[test: kanban class line: a directive with a line break of a card]
[test: kanban class line: U+3000 before the directive of a card]
[test: kanban class line: tabs around the directive of a card]
[test: kanban class line: a directive that touches the text of a card]
[test: kanban class line: two directives of a card]
[test: a whitespace character that is no space or tab after the directive of a kanban class line]
[test: kanban icon line: U+3000 before the directive of a card]
[test: kanban icon line: tabs around the directive of a card]
[test: kanban icon line: a directive that touches the text of a card]
[test: kanban icon line: two directives of a card]
[test: a whitespace character that is no space or tab after the directive of a kanban icon line]
[test: a tab after the directive that ends the text of a card]
[test: a tab before the directive that ends the text of a card]
[test: spaces before and after the directive that ends the text of a card]
[test: a no-break space before the directive that ends the text of a card]
[test: U+3000 before the directive that ends the text of a card]
[test: a no-break space after the directive that ends the text of a card]
[test: U+3000 after the directive that ends the text of a card]
[test: tabs around the directive that ends the bare id of a card]
[test: U+2003 after the directive that ends the text of a card]
[test: U+2002 after the directive that ends the text of a card]
[test: U+2028 after the directive that ends the text of a card]
[test: a comment and spaces after the directive of a card]
[test: a tab after the directive on the line of a column]
[test: a tab after the directive on the line of a column with a bare id]
[test: U+3000 before the first directive that ends the text of a card, with spaces after the last]
[test: a no-break space before the first directive that ends the text of a card, with spaces after the last]
[test: a no-break space between two directives that end the text of a card]
[test: U+3000 between two directives that end the text of a card]
[test: U+3000 after the last of two directives that end the text of a card]
[test: U+3000 and spaces after the directive of a card]
[test: text after the directive of a bare card, with spaces at the end]
[test: text between two directives of a bare card, with spaces at the end]
[test: two spaces before the first directive of a bare card whose text follows it]
[test: spaces after the directive on the line of a column with a shape]
[test: spaces after the directive on the line of a column with a bare id]
[test: a whitespace character that is no space or tab after the directive that ends the text of a card]
[test: kanban: bare-trailing-kept]
[test: kanban card id: a tab before the shape]
[test: kanban card id: a trailing directive with U+2028 after its name]
[test: kanban card id: a trailing directive with a semicolon]
[test: kanban card id: a trailing directive with a line break]
[test: kanban card id: a no-break space before a trailing directive]
[test: kanban card id: trailing spaces before a comment line and another card]
[test: kanban card id: trailing spaces without a final line break]
[test: kanban card id: trailing spaces under a deeply indented column]
[test: kanban: closed-trailing-trim] [test: kanban: closed-whitespace-trim]
[test: kanban: class-directive-then-no-break-space-inside-the-class]
[fixture: trailing-whitespace/class-trailing-trim]
[fixture: trailing-whitespace/column-icon-trailing-trim]
[fixture: trailing-whitespace/column-class-trailing-trim]
[fixture: trailing-whitespace/card-label-line-end-kept]
[fixture: trailing-whitespace/column-label-line-end-kept]
[fixture: trailing-whitespace/icon-lines-joined]
[fixture: trailing-whitespace/directive-line-end-kept]
[fixture: trailing-whitespace/lex-after-quoted-spaces]
[fixture: trailing-whitespace/kept-line-kept]

### 改行

CRLF と単独の CR は、
LF と同じく mermaid.js
にとって改行で（仕様の[行終端文字](../../spec/docs/common.ja.md#行終端)）、
ラベル、アイコン、ディレクティブ、データブロックの中でも同じです。
Prettier は、プラグインがテキストを読む前にそれらを変換し、
出力は `endOfLine` オプションの改行コードで、行は同じです。
印字にこのための独自の規則はありません。

[test: kanban: crlf-to-lf] [test: kanban: cr-to-lf]
[test: kanban: multiline-data-crlf] [test: kanban: multiline-data-cr]
[test: kanban: crlf-in-multiline-values]
[test: a kanban diagram with other line endings]

### 空白文字

通常の行の字下げでは、タブ、U+00A0、U+FEFF、U+3000、垂直タブ、改ページ、U+2028、
U+2029 は、どれも 1 文字で、
それぞれ空白 1 つ（`useTabs` ではタブ 1
つ）に置き換えます（[インデント](#インデント)を参照）。
ラベル、アイコン、データブロック、裸の id、クラスの中では、テキストの文字で、
そのまま残ります（`A\u00a0B[x\ufeff\t\u3000y]`）。
裸のノードの id やラベル、
またはラベルの Unicode の空白を ASCII の空白に変えると、図が変わります。
データブロックの値は、書かれたまま残します。
クラスのその空白を置き換えると、SVG が変わります。
kanban のカードのデータブロックの値の中の NBSP（U+00A0）は、
書かれたまま残します。
NBSP（U+00A0）を空白に置き換えても、消しても、
対象にするどの版でも描画が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
kanban のカードのデータブロックの、引用符で囲んだ値の中の U+2028 は、
書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
値のテキストのタブは、書かれたまま残します。
NBSP（U+00A0）を ASCII の空白に変えると、SVG が変わります。
BOM（U+FEFF）、垂直タブ、改ページを置き換えると、図が変わります。
値のテキストの U+2028 と U+2029 は、書かれたまま残します。
kanban のカードのテキストの中の U+2028 は、書かれたまま残します。
対象にするどの版でも、U+2028 を消すと描画が、空白に置き換えると、
アクセシビリティツリーでのテキストの名前が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
U+0085 は空白でなくテキストで、そのまま残ります。
U+2028 と U+2029 は改行ではありません。
`S[x\u2028y]` は 1 つのノードです。
U+FEFF で始まるファイルはそれを残します。
Prettier がプラグインより前に扱うからです。

[corpus fixture: kanban/db-grid-ideographic-item-icon]
[corpus fixture: kanban/lex-nbsp-bare-value]
[test: kanban: a no-break space inside the value of a data block]
[test: kanban: a U+2028 inside the quoted value of a data block]
[test: kanban: a U+2028 inside the text of a card]

列とカードのラベル、またはアイコンの後ろに、その行で空白しか続かないときは、
U+2028 や U+2029 を含めてその空白を落とし、それがない行と同じように整形します。
id の後に空白だけのラベルがある `a[   ]` に U+2028 か no-break space が続くと、
`a[ ]` と印字します。
`::icon( fa )` にそのどちらかが続くと、`::icon(fa)` と印字します。
行を書かれたまま残す場合を除き、
U+2028 か U+2029 の後ろから始まるコメント行は次の行に印字し、その前の行は、
コメント行がないときと同じように整形します。

[test: kanban: U+2028 after a blank label]
[test: kanban: U+00A0 after a blank label]
[test: kanban: U+2028 after a padded icon]
[test: kanban: U+2028 between a blank label and a comment]
[test: kanban: U+2028 between an icon and a comment]

たとえば、`S[   ]` と `%%{x}%% %% c` の間に U+2028 がある行も、
`S[x;]` と `%% c` の間に U+2028 がある行も、U+2028 ごと書かれたまま残します。

[test: kanban: U+2028 before a directive and a comment after a blank label]
[test: kanban: a section with a `;` in its text, U+2028, and a comment at the end of the text]

[test: kanban: whitespace-values] [test: kanban: nel-is-text]
[test: kanban: ls-is-value] [test: kanban: ps-is-value]
[test: kanban: ls-bare-value] [test: kanban: ls-data-value]
[test: kanban: ps-icon-value] [test: kanban: leading-bom]

図のコメントは、改行と同じく U+2028 か U+2029 で終わり、区切りとその後の空白は、
次のノードの字下げと数えます（`S[x]%% c\u2028   A` では `A` の字下げは 4
文字で、区切りと空白 3 つです）。
印字は、そのようなコメントと区切りを書かれたまま残し、区切りの後に、
ノードの字下げになる空白を書きます（[インデント](#インデント)を参照）。
印字は区切りを残します。
区切りは次のノードの字下げの 1 文字で、
残してもコメントの領域を作り直さずに済むからです。
`;` を持つ行でも同じで、区切りの後のノードは行の始まりです。
`S[x]%% c;`、U+2028、` T` は、コメント、区切り、項目としての `T` を印字し、
コメントの中の `;` は `T` を行につなぎません。
コメント行（`%% c\u2029   A`）は、改行までのテキストと一緒に取り除かれるので、
その `A` はコメントの一部です。
印字はコメント行を揃え、テキストは残します。
クラスのテキストの後で改行の前にある区切りは、値の外でクラスを終わらせ、
落とします（`:::c\u2028`）。

[test: kanban: comment-ls-split-count]
[test: kanban: div-between-real-comments-ls-node]
[test: kanban: div-between-real-comments-ps-node]
[test: kanban: div-header-comment-ls-node]
[test: kanban: div-header-comment-ps-node] [test: kanban: lex-icon-comment-ls]
[test: kanban: db-metadata-comment-ls] [test: kanban: shape-comment-ps]
[test: kanban: common-comment-ps-swallows-suffix]
[test: kanban: class-separator-empty-tail]
[test: kanban: comment-ls-then-item-on-semicolon-line]
[test: kanban: semicolon-line-comment-ps-then-directive-line]
[test: kanban: semicolon-line-comment-ls-then-empty-line]
[test: kanban: semicolon-line-two-comments-then-item]
[test: kanban: semicolon-line-comment-ls-then-semicolon-node]
[test: kanban: semicolon-line-empty-data-then-comment-ls]
[test: kanban: semicolon-line-icon-comment-ls-then-item]
[test: kanban: semicolon-line-comment-ls-between-items]
[test: kanban: comment-ps-then-section-on-semicolon-line]
[test: kanban: semicolon-in-a-comment-with-text-after-it]

mermaid.js は、区切りの後ろのコメント行を、
その前の空白とディレクティブごと取り除きます。
ノードの行はその後ろから続くので（`common.md` のコメント）、ノードの字下げは、
区切りと、コメント行の後ろの空白です。
コメント行の後ろのディレクティブは、
[ディレクティブ](#ディレクティブ)と同じくノードの行を始めます。
印字は、区切りとコメント行とその前のものを書かれたまま残し、ノードの行には、
役割に応じた字下げから区切りの分を引いて印字します。
ただし、
ノードに接するコメントの前には空白を 1
つ置きます（[コメント](#コメント)を参照）。
節では、ディレクティブの後ろの空白が収まらなければ縮め、
`useTabs` では空白がなくなります（`%%{x}%%C`）。
区切りの行にディレクティブとコメントが続き、ノードが次の行にあるときも、
それはそのようなコメント行です。

[test: kanban: comment-line-then-directive-item]
[test: kanban: comment-line-then-indented-directive-item]
[test: kanban: directive-and-comment-line-then-item]
[test: kanban: directive-comment-line-directive-item]
[test: kanban: selected-comment-line-then-directive-item]
[test: kanban: comment-line-then-directive-section]
[test: kanban: comment-line-then-directive-section-tabs]
[test: kanban: comment-line-then-directive-section-zero]

列やカードのテキストの終わりにある U+2028 か U+2029 は、
直後にコメントがあるとき、書かれたままにします。
コメントはその文字に接したままです（`Todo`、U+2028、`%% c` は、
そのまま印字します）。
その文字はテキストの文字で（上に書いたとおり）、
コメントはその後ろから始まります。
その位置を空白にすると、mermaid.js は `%% c` をテキストの一部として読み、
テキストは `Todo %% c` になります。
改行にすると、その文字がテキストから外れ、テキストは `Todo` になります。
どちらも、描かれるラベルが変わります。
コメントは、その行を終える改行までです。
mermaid.js は、その改行とともにコメントを取り除きます。
そのため、コメントの後の行は同じテキストに続き、カードにはなりません。
たとえば `Todo`、U+2028、`%% c`、空白 2 つと `A` の行は、ラベルが `Todo`、
その文字、空白 2 つ、`A` の、1 つの列です。
その行は、先頭の空白（ラベルの一部）を含めて、書かれたまま残します。
その空白をなくすと、描かれるラベルが変わります。
空白の幅を変えても、描かれるラベルは同じです。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
その文字の後ろに `;` を含むディレクティブがあるときも、
列やカードの行に書かれたまま残します。
コメントがあるときは、テキストの終わりと、後ろの行がテキストに続くときで、
コメントがないときは、テキストの終わりと、後ろにカードが続くときです。

[test: kanban: separator-then-comment-at-end-of-text]
[test: kanban: paragraph-separator-then-comment-at-end-of-text]
[test: kanban: card-separator-then-comment-at-end-of-text]
[test: kanban: card-paragraph-separator-then-comment-at-end-of-text]
[test: kanban: separator-then-comment-then-next-line]
[test: kanban: paragraph-separator-then-comment-then-next-line]
[test: kanban: card-separator-then-comment-then-next-line]
[test: kanban: card-paragraph-separator-then-comment-then-next-line]
[test: kanban: separator-then-semicolon-directive-at-end-of-text]
[test: kanban: paragraph-separator-then-semicolon-directive-at-end-of-text]
[test: kanban: separator-then-semicolon-directive-and-comment-at-end-of-text]
[test: kanban: paragraph-separator-then-semicolon-directive-and-comment-at-end-of-text]
[test: kanban: card-separator-then-semicolon-directive-at-end-of-text]
[test: kanban: card-paragraph-separator-then-semicolon-directive-at-end-of-text]
[test: kanban: card-separator-then-semicolon-directive-and-comment-at-end-of-text]
[test: kanban: card-paragraph-separator-then-semicolon-directive-and-comment-at-end-of-text]
[test: kanban: separator-then-semicolon-directive-then-card]
[test: kanban: paragraph-separator-then-semicolon-directive-then-card]
[test: kanban: separator-then-semicolon-directive-and-comment-then-next-line]
[test: kanban: paragraph-separator-then-semicolon-directive-and-comment-then-next-line]
[test: kanban: card-separator-then-semicolon-directive-then-card]
[test: kanban: card-paragraph-separator-then-semicolon-directive-then-card]
[test: kanban: card-separator-then-semicolon-directive-and-comment-then-next-line]
[test: kanban: card-paragraph-separator-then-semicolon-directive-and-comment-then-next-line]

### セミコロン

kanban のボードでは、`;` はテキストの文字で、文を区切る `;` はありません。
`S;T` は id `S;T` の 1 つのノードで、`A["x;y"]` のラベルには `;` があり、
`;` だけの行もノードで、`:::c;d` のクラスにも `;` があります。
印字は、
[`;` を含む行](./compatibility.ja.md#-を含む行)が消すと述べる `}`
の後ろのものを除いて、
すべての `;` を残します（[行の規則と保つ行](#行の規則と保つ行)を参照）。
テキスト、ラベル、単独のノードから落とすと、図が変わります。
クラスの `;` は、クラスの名前の文字で、名前の文字は綴りではないので、
書かれたまま残します（[綴り](./printed-form.ja.md#3-綴り)）。
テキストの `;` で行を分けると図が変わるので、行は分けません。
カードか列のテキストと形の間の、行の規則が無視する `;` も、
前の空白とともに残します（`style:#a ;[x]`）。
その `;` がないと、`style:#a;b ;[x]` は `style:#a;b[x]` になり、
行の規則はその id を `style:#ab` と読みます。
形のすぐ後の `;` は形の一部でなく、拒否されます（`S[x];`）。

[fixture: semicolons/values] [fixture: semicolons/semicolon-remove]
[fixture: semicolons/ignored-before-shape-kept]
[fixture: semicolons/ignored-before-shape-at-end-of-text]

入力
([semicolons/values-input.mmd](../tests/fixtures/kanban/semicolons/values-input.mmd)):

```mmd
kanban
 S;T
   A["x;y"]
   ;
   :::c;d
```

出力
([semicolons/values-output.mmd](../tests/fixtures/kanban/semicolons/values-output.mmd)):

```mmd
kanban
  S;T
    A["x;y"]
    ;
    :::c;d
```

### キーワードの大文字小文字

ボードは小文字の `kanban` で検出されます。
`KANBAN`
は拒否されます（[整形しない場合](../README.ja.md#整形しない場合)を参照）。
`::icon(` は小文字で印字します。
マインドマップが印字する形で、mermaid.js の文書の例の書き方です。
詳しくは、
[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)
を参照してください。
ほかの図種で文になる単語、`title`、`accTitle`、`accDescr`、`style`、`classDef`、
`columns`、`space`、`end` と、C4 の単語（`C4Container`）は、
ここでは普通のノードのテキストで、書かれたまま印字します。
大文字小文字は何も変えません。

[fixture: keyword-case/icon-case] [fixture: keyword-case/case-lower-icon]
[fixture: keyword-case/icon-case-padding-dropped]
[fixture: keyword-case/lower-case-header]
[fixture: keyword-case/keywords-ordinary]
[fixture: keyword-case/lex-c4-c4container-id]

入力
([keyword-case/icon-case-input.mmd](../tests/fixtures/kanban/keyword-case/icon-case-input.mmd)):

```mmd
kanban
 S
   A
 ::ICON(x)
 ::Icon(y)
```

出力
([keyword-case/icon-case-output.mmd](../tests/fixtures/kanban/keyword-case/icon-case-output.mmd)):

```mmd
kanban
  S
    A
    ::icon(x)
    ::icon(y)
```

### フロントマターの YAML

`---` の行の間の YAML は、ほかの場所の YAML と同じく、
Prettier の YAML 整形で整形します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
YAML は、正しい YAML でないとき、HTML タグを始めうる `<` を含むとき、
整形した YAML が `---` の行を含むことになるときは、書かれたまま残します。
フロントマターとヘッダーの間のコメントやディレクティブは残し、1 桁目に置きます。
その後のボードは通常どおり整形します。
YAML の整形はデータブロックには及ばず、対象となる余白だけを動かします。
[データブロック](#データブロック)を参照してください。

[fixture: frontmatter-yaml/formatted]
[fixture: frontmatter-yaml/frontmatter-malformed]
[fixture: frontmatter-yaml/frontmatter-indented]
[fixture: frontmatter-yaml/frontmatter-html-tag-kept]
[fixture: frontmatter-yaml/delimiter-line-kept]
[test: kanban: closing-delimiter-whitespace]
[fixture: frontmatter-yaml/comment-and-directive]
[fixture: frontmatter-yaml/comment-and-directive-indented]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/kanban/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:    T
config: {kanban: {ticketBaseUrl: "https://example.com/#TICKET#"}}
---
kanban
 S
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/kanban/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { kanban: { ticketBaseUrl: "https://example.com/#TICKET#" } }
---
kanban
  S
```

### 複数行の値

ラベルとアイコンは複数行にわたってよいです（`A["x`、改行、
` y"]` のラベルは改行と空白を持ちます）。
印字は、ラベルのどの行も、続きの行の桁、中のコメント行やディレクティブ、
中の空行も含め、書かれたまま残します。
ラベルの物理行をつなぐと図が変わるからです。

アイコンの行は、語を空白 1 つで区切った 1 行にします。
`::icon(fa`、改行、`fa-star)` は `::icon(fa fa-star)` と印字します。
mermaid.js はアイコンを描きません。
[`getData`](https://github.com/mermaid-js/mermaid/blob/2086904e76c692331e34a45d7cc3bc30860d040e/packages/mermaid/src/diagrams/kanban/kanbanDb.ts#L54-L97)
はカードのアイコンを図形に渡しますが、図形はそれを描かないからです。
対象の全版は、2 つの形を同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
そこで、1 行の中の連なりと同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
語の間に空白 1 つを与えます（[アイコンとクラス](#アイコンとクラス) を参照）。
`%%` を持つアイコンは書かれたまま残します。
行をつなぐと、コメント行の文字がアイコンの値に入るからです。
U+2028 や U+2029 を持つアイコンも残します。
行をつなぐと mermaid.js が無視する `;`
が変わるアイコンも残します（`::icon(style:#x`、改行、`;y)` がそうです）。
`)` の後にコメントやディレクティブがあるアイコンも残します。
複数行のまま残る飾りは、最初の行だけをそろえます。

[fixture: multi-line-values/labels-and-icon]
[fixture: multi-line-values/multiline-join]
[fixture: multi-line-values/multiline-icon-joined] [fixture:
multi-line-values/multiline-icon-semicolon-kept] [fixture:
multi-line-values/multiline-icon-uppercase-keyword]
[fixture: multi-line-values/lex-label-empty-line]
[fixture: multi-line-values/lex-label-directive-line]
[fixture: multi-line-values/lex-metadata-blank-line]

複数行のデータブロックは[データブロック](#データブロック)に従い、
移動できる余白だけを一定量動かして、改行と内容を保ちます。

[fixture: data-blocks/data-multiline]

`printWidth` は、長い裸のノードにも長いラベルにも効かず、その行に残します。
長い裸のノードは、たとえば `This is a deliberately long kanban item ...` です。
裸のノードを折り返すと別のノードになり、値はテキストだからです。
例外は 1 行に書いたデータブロックで、その行が `printWidth` より広く、
[データブロック](#データブロック)の条件を満たすときに、複数行で印字します。
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。

[fixture: multi-line-values/long-line-kept]
[fixture: multi-line-values/small-print-width]

入力
([multi-line-values/labels-and-icon-input.mmd](../tests/fixtures/kanban/multi-line-values/labels-and-icon-input.mmd)):

```mmd
kanban
 S
   A[x
 y]
   B["p
 q"]
   C["`r
 s`"]
 ::icon(fa
  fa-star)
```

出力
([multi-line-values/labels-and-icon-output.mmd](../tests/fixtures/kanban/multi-line-values/labels-and-icon-output.mmd)):

```mmd
kanban
  S
    A[x
 y]
    B["p
 q"]
    C["`r
 s`"]
    ::icon(fa fa-star)
```

### 末尾の改行

出力は、最後の行の後に、`endOfLine` オプションの改行 1 つで終わります。
最後の改行のない `kanban`、改行、` S` は、`  S` と改行を出力します。
Prettier は、テキストを空行なしの改行 1 つで終えます。
ボードの末尾の改行 1 つも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
空のボードは `kanban` と改行です。
ボードの末尾の空行は、図のコメントの後でも落とします。
末尾にある空白だけの行も同じで、U+2028 や U+2029 を含む行も落とします。
`kanban`、` S`、`%%` だけの行、空行 2 つは、`  S` と `%%` を、
それぞれ改行を付けて印字します。
mermaid.js はどちらの文字列も同じに描きます。
Prettier は、ファイルを改行 1 つで終えるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
最後のコメントの後の改行 1 つも与えます。
テキストが改行なしで終わっているときは印字が足します。
最後の裸の id の末尾の空白は id の一部なので残ります（`S   `
は空白つきで印字し、その後に改行が来ます）。
閉じていないディレクティブがテキストの終わりまで届くときは、
空白でない最後の文字までの残りを取ります。
ここでは U+2028、U+2029、U+0085、U+180E、U+200B を空白でない文字に数えます。
単独の行では、その文字の後ろの空白は落とします。
落とすのは U+0009 から U+000D（タブ、改行、垂直タブ、改ページ）、U+0020、
U+00A0、U+1680、U+2000 から U+200A、U+202F、U+205F、U+3000、U+FEFF と、
空行です。
改行 1 つでテキストを終えます。
テキストがその文字の直後で終わるときも同じです。
Prettier は、テキストを改行 1 つで終えます。
単独の行の閉じていないディレクティブから、末尾の空白とタブを落とした後の改行も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
`%%{unfinished` と空白 2 つや U+2028 は、`%%{unfinished` と改行を印字します。
この例のように名前の後ろに引数がないときと、引数が語のときは、
ディレクティブが取る空白を U+2028 と U+2029 も含めてすべて落とします。
それだけの行でも文の行でも同じです。
mermaid.js がディレクティブと一緒に取り除くからです。
説明は、
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
にあります。
`S[x] %%{unfinished` と空白 2 つや、`A[x] %%{unfinished` と U+00A0 は、
その空白なしで印字し、後に何もない `A[x] %%{unfinished` には改行を足します。
自由な文の引数の後では、列の行、形かデータブロックのあるカードの行、
アイコンの行、クラスの行で、ディレクティブの後の行の残りに、
空白でもタブでもない空白文字があるときと、
ディレクティブが U+2028 か U+2029 で終わるときは、
その残りを書かれたまま印字します。
そうでないときは、残りの空白とタブを落とします。
`S[x] %%{init: {` と空白 2 つは、`S[x] %%{init: {` と改行を印字します。
ディレクティブの後の最初の改行より後は落とします。
ディレクティブの後に空白があるときと、
ディレクティブが U+2028 か U+2029 で終わるときは、
改行 1 つでテキストを終えます。
Prettier は、テキストを改行 1 つで終えます。
そのため、
空白の後のこの改行は [規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
裸の id のカードの行と列の行では、そのようなディレクティブの自由な文と、
その後ろを書かれたまま残します。
`A`、空白 2 つ、`%%{init: {`、空白 2 つは、書かれたまま印字し、
その後に改行が来ます。
見出しの行の閉じていないディレクティブも、テキストの終わりに届くときは、
単独の行と同じにその後ろを取ります。
`kanban %%{unfinished` と空白 2 つは `kanban %%{unfinished` と改行を印字します。
Markdown では、コードフェンスやリスト項目の字下げはホストの字下げで、
ボードの字下げには入りません。

[fixture: final-newline/accepted] [fixture: final-newline/no-final-lf]
[fixture: final-newline/empty-board]
[fixture: final-newline/open-directive-at-eof]
[fixture: final-newline/open-directive-at-eof-trailing-blanks]
[fixture: final-newline/open-directive-at-eof-after-statement]
[fixture: final-newline/comment-gap-without-final-line-break]
[test: an open directive with nothing after it]
[test: an open directive followed by two spaces]
[test: an open directive followed by a tab]
[test: an open directive followed by a no-break space]
[test: an open directive followed by U+3000]
[test: an open directive followed by U+FEFF]
[test: an open directive followed by a vertical tab]
[test: an open directive followed by a form feed]
[test: an open directive followed by a line break]
[test: an open directive followed by CR and LF]
[test: an open directive followed by spaces and a line break]
[test: an open directive followed by empty lines]
[test: an open directive followed by a line break and spaces]
[test: an open directive followed by U+2028]
[test: an open directive followed by U+2029]
[test: an open directive followed by a space and U+2028]
[test: an open directive followed by U+2028 and a space]
[test: an open directive followed by U+0085]
[test: an open directive followed by U+200B]
[test: an open directive followed by U+180E]
[test: an open directive followed by U+2003]
[test: an open directive followed by U+1680]
[test: an open directive followed by U+2000]
[test: an open directive followed by U+200A]
[test: an open directive followed by U+202F]
[test: an open directive followed by U+205F]
[test: an open directive on the line of a card with nothing after it]
[test: an open directive on the line of a card followed by two spaces]
[test: an open directive on the line of a card with a data block and no shape followed by two spaces]
[test: an open directive on the line of a card followed by a tab]
[test: an open directive on the line of a card followed by a no-break space]
[test: an open directive on the line of a card followed by U+3000]
[test: an open directive on the line of a card followed by U+3000 and two spaces]
[test: an open directive on the line of a card followed by two spaces and U+3000]
[test: an open directive on the line of a card followed by U+2003]
[test: an open directive on the line of a card followed by spaces and a line break]
[test: an open directive on the line of a card followed by a line break and spaces]
[test: an open directive on the line of a card followed by a line break and U+3000]
[test: an open directive on the line of a card followed by CR and LF]
[test: an open directive on the line of a card followed by CR]
[test: an open directive on the line of a card followed by empty lines]
[test: an open directive on the line of a card followed by U+2028]
[test: an open directive on the line of a card followed by U+2028 and two spaces]
[test: an open directive on the line of a card followed by U+2029]
[test: an open directive on the line of a card followed by U+0085]
[test: an open directive on the line of a card followed by U+0085 and two spaces]
[test: an open directive on the line of a card with a bare id and followed by two spaces]
[test: an open directive on the line of a card with a bare id after two spaces and followed by two spaces]
[test: kanban class line: an open directive of a card followed by two spaces]
[test: kanban class line: an open directive of a column followed by two spaces]
[test: kanban icon line: an open directive of a card followed by two spaces]
[test: kanban icon line: an open directive of a column followed by two spaces]
[test: kanban class line: an open directive of a card followed by a tab]
[test: kanban class line: an open directive of a card followed by U+3000 and two spaces]
[test: a whitespace character that is no space or tab after an open directive of a kanban class line]
[test: kanban icon line: an open directive of a card followed by a tab]
[test: kanban icon line: an open directive of a card followed by U+3000 and two spaces]
[test: kanban icon line: an open directive of a card with nothing after it]
[test: kanban class line: an open directive of a card with nothing after it]
[test: kanban icon line: an open directive of a card followed by a line break and U+3000]
[test: kanban class line: an open directive of a card followed by a line break and U+3000]
[test: kanban icon line: an open directive of a card followed by CR and LF]
[test: kanban icon line: an open directive of a card followed by CR]
[test: kanban icon line: an open directive of a card followed by empty lines]
[test: kanban icon line: an open directive of a card followed by U+2028 and two spaces]
[test: kanban icon line: an open directive of a card followed by U+0085]
[test: kanban icon line: an open directive of a card followed by U+0085 and two spaces]
[test: kanban class line: an open directive of a card followed by CR and LF]
[test: kanban class line: an open directive of a card followed by CR]
[test: kanban class line: an open directive of a card followed by empty lines]
[test: kanban class line: an open directive of a card followed by U+2028 and two spaces]
[test: kanban class line: an open directive of a card followed by U+0085]
[test: kanban class line: an open directive of a card followed by U+0085 and two spaces]
[test: a whitespace character that is no space or tab after an open directive of a kanban icon line]
[test: an open directive on the line of a column with a bare id and followed by two spaces]
[test: a final line of %% alone, two empty lines, and a space in a kanban board]
[test: a final line of %% alone and U+2029 in a kanban board]
[test: a final comment with text and U+2029 in a kanban board]
[test: a final comment after a statement and a last line of two spaces without a line break in a kanban board]
[test: a final comment after a statement and a last line of a U+2028 without a line break in a kanban board]
[test: a final comment after a statement and a last line of a U+2029 without a line break in a kanban board]
[test: a final comment after a statement, an empty line, and a last line of a U+2028 in a kanban board]
[test: a final comment after a statement and a last line of one space after a line break in a kanban board]
[test: a final comment after a statement and a last line of a tab without a line break in a kanban board]
[test: a final comment after a statement and a last line of a no-break space without a line break in a kanban board]
[test: a final comment with text and empty lines in a kanban board]
[test: a final comment after a statement, an empty line, and a last line of one space in a kanban board]
[test: a final comment after a statement, two empty lines, and a last line of two spaces in a kanban board]
[test: a final comment on the header line and a last line of one space without a line break in a kanban board]
[test: a final comment on the header line and a last line of one space after a line break in a kanban board]
[test: a final comment on the header line, an empty line, and a last line of one space in a kanban board]
[test: a final comment on the header line and a last line of a U+2028 without a line break in a kanban board]
[test: a final comment on the header line and a last line of a U+2029 without a line break in a kanban board]
[test: a final comment after a card and a last line of a U+2028 without a line break in a kanban board]
[test: a last line of a U+2028 after a line of %% alone in a kanban board]
[test: a last line of a space and a U+2028 after a line of %% alone in a kanban board]
[test: a last line of a U+2029 and a space after a line of %% alone in a kanban board]
[test: a final comment after a statement and a last line of a space and a U+2028 without a line break in a kanban board]
[test: a last line of one space without a line break after a line of %% alone in a kanban board]
[test: a last line of one space after a line break, after a line of %% alone in a kanban board]
[test: a last line of a U+2029 after a line of %% alone in a kanban board]
[test: a last line of a U+2028 after a final comment on a line of its own in a kanban board]
[test: a last line of a U+2029 after a final comment on a line of its own in a kanban board]
[test: a last line of a space and a U+2028 after a final comment on a line of its own in a kanban board]
[test: a last line that holds a U+2028 or a U+2029, alone or beside whitespace, a final comment after a statement in a kanban board]
[test: a last line that holds a U+2028 or a U+2029, alone or beside whitespace, a final comment after a card in a kanban board]
[test: a last line that holds a U+2028 or a U+2029, alone or beside whitespace, a final comment after a card with a data block in a kanban board]
[test: a last line that holds a U+2028 or a U+2029, alone or beside whitespace, a final comment after an icon line in a kanban board]
[test: a last line that holds a U+2028 or a U+2029, alone or beside whitespace, a final comment on the header line of a kanban board]
[test: a last line that holds a U+2028 or a U+2029, alone or beside whitespace, a final line of %% alone in a kanban board]
[test: a last line that holds a U+2028 or a U+2029, alone or beside whitespace, a final comment on a line of its own in a kanban board]
[test: a last line of one space after an empty line and a line break after a final comment on a line of its own in a kanban board]
[test: an open directive on the header line of a kanban board]
[test: an open directive on the header line of a kanban board and empty lines]
[fixture: blank-lines/comment-blank-trailing]
[test: kanban: selected-terminal-separator]

入力
([final-newline/empty-board-input.mmd](../tests/fixtures/kanban/final-newline/empty-board-input.mmd)):

```mmd
kanban
```

出力
([final-newline/empty-board-output.mmd](../tests/fixtures/kanban/final-newline/empty-board-output.mmd)):

```mmd
kanban
```
