# Treemap formatting rules

英語版: [treemap.md](./treemap.md)

決定された 29 項目に従い、
[treemap の木](../../spec/docs/ast/treemap.ja.md)から整形します。
各規則で選択の理由を説明します。
セミコロンの保護は普通の整形より優先します。
保持する文字と mermaid.js との差は
[compatibility.ja.md](./compatibility.ja.md)に記します。

## Rules

### Header

見出しを第 1 列に置き、普通の最初の文を次行に移します。
見出しを見つけやすくするためです。
キーワードは `treemap-beta` と書かれていても `treemap` と印字します。
mermaid.js は両方の名前を読み、同じに描くからです。
詳しくは [ヘッダーの名前](./compatibility.ja.md#ヘッダーの名前)
を参照してください。
コロンは足しません。
[規則 3](./printed-form.ja.md#3-綴り)が、コロンのない見出しを与えます。
mermaid.js のドキュメントの例は、この図の見出し 8 個のすべてを、
コロンなしで書いています。
また、対象にする版の mermaid.js はすべて、
`treemap:` と `treemap-beta:` を拒否します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録) と
[ヘッダーの後のコロン](./compatibility.ja.md#ヘッダーの後のコロン)
を参照してください。
空本文も保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
空の本文には空行を置きません。
Prettier は `class A{`、改行 2 つ、`}` を `class A {}` と印字します。

[fixture: treemap/header/stable]

[fixture: treemap/header/beta]

[fixture: treemap/header/common]

[fixture: treemap/header/empty]

入力（エスケープ表記）: `" treemap\"HeadingRoot\"\n \"HeadingChild\":3"`

出力
([header/stable-output.mmd](../tests/fixtures/treemap/header/stable-output.mmd)):

```mmd
treemap
  "HeadingRoot"
    "HeadingChild": 3
```

`;` があると、
ヘッダーの行は 1 行のまま残ることがあります（[Semicolons](#semicolons)
を参照）。
その行にあるセクションの字下げは、そこでセクションの前に印字される空白を、
ディレクティブを除いて数えたものです。
名前とクラス（`:::aa`）の行か、
それに続けて印字される文の行が書かれたまま残るときは、
書かれたスペースとタブのすべてです。
それ以外では 1 つで、セクションがヘッダーに接するときはありません。
続けて印字される文は、名前とクラスの最後の行で始まり、その行に残る文です。
そのような文の最後の行で始まり、同じように残る文も含みます。
mermaid.js は、それより深く字下げした行をセクションの子として読み、
ほかの行を横に並ぶ行として読みます。
直前のクラス定義に接する行には、字下げがありません。
そのため、後の行が木の通りに読まれなくなる場合は、
セクションを自分の行へ移します。
移した行は自分の深さに字下げし、前に書かれた空白は印字しません。
その行が行（section か leaf）だけを持ち、
それぞれを自分の行に置いても mermaid.js が同じ `;` を無視するなら、
1 行のままにしません（[Statements
one per line](#statements-one-per-line) を参照）。
`treemap-beta "A;"`、改行、`"B": 1` は、`treemap` の次に、
`"A;"` と `"B": 1` を 1 段下げて印字します。
最初の行の前の閉じたディレクティブは、
同じ 2 つの間に閉じていないディレクティブがなければ、
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
のとおり、ヘッダーとその行の間のそれだけの行に、接して置きます。
閉じていないディレクティブは、その前に閉じたものがあれば一緒に、
`treemap%%{wrap x` のようにヘッダーの行に残って後の改行を取り込み、
そのすぐ後の行の字下げはなくなります。
そのため、後の行が木の通りに読まれなくなる場合は、セクションを、
前のディレクティブを行の先頭に付けて移します。
ディレクティブの後ろの空白は、
字下げより広くなる分を詰めます（[Directives](#directives) を参照）。

[fixture: treemap/header/section-moved-before-a-root]
[fixture: treemap/header/touching-section-moved]
[fixture: treemap/header/section-moved-before-a-title]
[fixture: treemap/header/section-moved-before-comment-and-empty-lines]
[fixture: treemap/header/verbatim-section-moved]
[fixture: treemap/header/section-moved-with-tab-indentation]
[fixture: treemap/header/two-line-section-moved-with-tab-indentation]
[fixture: treemap/header/directive-before-a-moved-section]
[fixture: treemap/header/directive-before-a-moved-verbatim-section]
[fixture: treemap/header/directives-before-a-moved-section]
[fixture: treemap/header/unclosed-directive-before-a-moved-section]
[fixture: treemap/header/unclosed-directive-before-a-section-of-one-line-moved]
[fixture: treemap/header/unclosed-directive-before-a-section-with-a-child-kept]
[fixture: treemap/header/closed-then-unclosed-directive-before-a-moved-section]
[fixture: treemap/header/unclosed-then-closed-directive-before-a-section]
[fixture: treemap/header/unclosed-closed-and-unclosed-directives-before-a-moved-section]
[fixture: treemap/header/unclosed-directive-before-a-section-moved-with-tab-indentation]
[fixture: treemap/header/closed-then-unclosed-directive-before-a-section-moved-with-tab-indentation]
[fixture: treemap/header/closed-then-unclosed-directive-with-semicolons-before-a-moved-verbatim-section]
[fixture: treemap/header/unclosed-directive-before-a-section-and-an-accessibility-line]
[fixture: treemap/header/section-moved-with-its-children]
[fixture: treemap/header/section-moved-with-a-one-column-step]
[fixture: treemap/header/section-kept-with-written-spaces]
[fixture: treemap/header/two-line-section-moved-with-written-spaces]
[fixture: treemap/header/section-kept-before-a-kept-description]
[fixture: treemap/header/section-moved-before-a-kept-description-after-its-class]
[fixture: treemap/header/two-line-section-moved-before-a-kept-description]
[fixture: treemap/header/two-line-section-moved-before-a-later-kept-description]
[fixture: treemap/header/directive-before-a-kept-verbatim-section]
[fixture: treemap/header/section-moved-before-a-touching-class]
[fixture: treemap/header/leaf-moved]
[fixture: treemap/header/section-kept-where-a-split-drops-another-semicolon]

### Indentation

AST の `children` から、書かれた順に親を読みます。
子を持つのは section だけで、leaf の後の深い行が別の根になることもあります。
`statementsBefore` の共通文と classDef は原文の位置を保ち、
親の判定に参加しません。
普通の根は設定の 1 段、子は親より 1 段深く置きます。
共通文と classDef は本文の 1 段に置きます。
同じ読みを持つ幅から、一貫した深さを選ぶためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
普通の根と共通文と classDef を、見出しより設定の 1 段深く置きます。
Prettier がブロックの中の行を印字する形です。
子は、字下げが親子を決めるのでそれより深く立ち、親より 1 段深く置きます。
Prettier は YAML の入れ子のマッピングの行を、そのキーより 1 段深く印字します。
この形に従い、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
子を親より 1 段深く置きます。
字下げして書かれていない title とアクセシビリティの文だけは、
行頭に置いて印字します。
詳しくは [タイトル](#title) を参照してください。
`tabWidth` 0 でも、字下げが親子を決めるので 1 段 1 文字以上にします。
style と終端のない classDef に行が接する場合は接触を保ち、
その図の全根の基準を 0 にします。
後の根が子になるのを防ぐためです。

[fixture: treemap/indentation/irregular]

[fixture: treemap/indentation/leaf-not-parent]

[fixture: treemap/indentation/leaf-closes]

[fixture: treemap/indentation/leaf-pops-inner]

[fixture: treemap/indentation/common-and-class]

[fixture: treemap/indentation/all-root-leaves]

[fixture: treemap/indentation/four]

[fixture: treemap/indentation/zero]

[fixture: treemap/indentation/zero-tabs]

[fixture: treemap/indentation/glued-roots]

[fixture: treemap/indentation/glued-zero]

[fixture: treemap/indentation/glued-tabs]

入力（エスケープ表記）:
`"treemap\n    \"Top\"\n           \"Branch\"\n             \"Tip\":3\n      \"Sibling\":4\n \"Other\":5"`

出力
([indentation/irregular-output.mmd](../tests/fixtures/treemap/indentation/irregular-output.mmd)):

```mmd
treemap
  "Top"
    "Branch"
      "Tip": 3
    "Sibling": 4
  "Other": 5
```

### Carried indentation

外側の空白を消す前に、割り当て済みの字下げを反映した AST の親子を使います。
見出し、section、leaf、classDef の終端、説明の閉じ括弧の後や、
空白だけの行の連なりが、LF を越えて次行の字下げになりえます。
その情報を次行の予定の列へ一度だけ移します。
物理行の先頭だけを測り直したり、二つ目の連なりを足したりしません。
mermaid.js は、前の行から渡る空白とタブを次の行の字下げに数えます。
物理行の先頭だけを測るとその子が別の根になるので、
渡された連なりは次の行の列に一度だけ数えます。
数える連なりは共通の除去処理で既に決まっています。

共通コメントの除去で前の空白だけの連なりが消えていても、
その結果の行の桁を独立したコメント行にも使います。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
独立したコメントは周りの文と同じ桁に置きます。
Prettier は `if (a) { … }` の中の `// before child` と `b();` を 1 段下げます。

[fixture: treemap/comments/removed-indent]
[fixture: treemap/carried-indentation/header-space]

[fixture: treemap/carried-indentation/header-tab]

[fixture: treemap/carried-indentation/section-space]

[fixture: treemap/carried-indentation/section-tab]

[fixture: treemap/carried-indentation/leaf-space]

[fixture: treemap/carried-indentation/leaf-tab]

[fixture: treemap/carried-indentation/class-space]

[fixture: treemap/carried-indentation/class-tab]

[fixture: treemap/carried-indentation/whitespace-line]

[fixture: treemap/carried-indentation/closer]

入力（エスケープ表記）: `"treemap\n\"Top\"  \n\"Tip\":2"`

出力
([carried-indentation/section-space-output.mmd](../tests/fixtures/treemap/carried-indentation/section-space-output.mmd)):

```mmd
treemap
  "Top"
    "Tip": 2
```

### Tabs

入力の ASCII space と tab を、それぞれ 1 文字と数えます。
tab stop へは展開しません。
useTabs なら深さごとに 1 tab、それ以外は設定の正の幅の space で印字します。
見た目の文字をそろえ、順序つきの森を保つためです。
字下げ 1 段は、Prettier の `useTabs` と `tabWidth` の設定が決める幅です。
[kanban](./kanban.ja.md#インデント) と [ishikawa](./ishikawa.ja.md#indentation)
の図も同じです。

[fixture: treemap/tabs/mixed]

[fixture: treemap/tabs/configured]

[fixture: treemap/tabs/same-count]

入力（エスケープ表記）: `"treemap\n \"TabRoot\"\n\t \"Branch\"\n \t \"Tip\":3"`

出力 ([tabs/mixed-output.mmd](../tests/fixtures/treemap/tabs/mixed-output.mmd)):

```mmd
treemap
  "TabRoot"
    "Branch"
      "Tip": 3
```

### Statements one per line

普通の隣接行や閉じた説明の後の文は、元の順序で 1 行に 1 文ずつ置きます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
[flowchart](./flowchart.ja.md#1-行に-1-文) と [ER 図](./er.ja.md#1-行に-1-文)
でも、1 行に書いた 2 つの文はそれぞれの行に印字し、
ER 図では属性ブロックの `}` の後の文も次の行に置きます。
閉じた説明の後の 2 つの `title` 行を入れ替えると、図が変わります。
閉じた説明の後の 2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
アクセシブルなテキストが変わります。
終端のない空のクラス名と次の引用行の接触は、間のディレクティブも含めて保ちます。
空白を足すと行がスタイルに取り込まれるためです。
完了したクラス定義にこの接触の制約はありませんが、
セミコロンの保護が優先するのは、
保護で残す本体の最初の leaf のコロンだけを `"style:#red;": 2` に変えると、
`"Following":3` や `"Child":4` と並ぶ同じ種類の区切りが 2 つの形になるためです。
これらの leaf とコロンの空白をそろえます。
タイトルやクラスのスタイルが既に所有する文字は、1 つの値であり、
別文にはしません。

残る `;` があり、行（section か leaf）だけを持つ行は、
各行を自分の行に置いた形でも mermaid.js が書かれた行と同じ `;` を無視するなら、
1 行に 1 つずつ置きます。
`"a;": 1 "b": 2` がそうです。
mermaid.js は、
`style` と `:#` を持つ行の最後の `;` を無視します（仕様の
[style と classDef の行](../../spec/docs/common.ja.md#style-行と-classdef-行)）。
そのため `"style:#x;": 1 "b;": 2` は 1 行のままです。
2 行にすると、`"style:#x;"` の `;` が無視されます。
このように分けられない、残る `;` がある行に、section か leaf と、
ほかの文が並ぶときは、本体は書かれたまま残ります。
行の 2 つの項目の間に閉じていないディレクティブがある場合と、
mermaid.js が無視する `;` の後に U+2028 か U+2029 がある場合も同じです。
すでにコロンの形に変えた説明ブロックは別です（詳しくは、
[セミコロン](#semicolons)を参照）。

[fixture: treemap/semicolons/rows-split]
[fixture: treemap/semicolons/rows-kept-where-a-split-drops-another]
[fixture: treemap/semicolons/rows-split-before-a-comment-semicolon]
[fixture: treemap/semicolons/rows-split-with-a-directive-between]
[fixture: treemap/semicolons/rows-kept-with-an-unclosed-directive-between]
[test: treemap/semicolons/rows-kept-with-a-separator-after-an-ignored-semicolon]

[fixture: semicolons/body-kept]

[fixture: treemap/statements-one-per-line/adjacent]

[fixture: treemap/statements-one-per-line/empty-class-before-comment]

[fixture: treemap/statements-one-per-line/glued-empty-class]

[fixture: treemap/statements-one-per-line/glued-class-directive]

[fixture: treemap/statements-one-per-line/completed-class]

[fixture: treemap/statements-one-per-line/block-adjacent]

[fixture: treemap/statements-one-per-line/title-owns-row]

[fixture: semicolons/body-kept]

入力（エスケープ表記）: `"treemap\"Top\"  \"Left\":1   \"Right\",2\"Last\""`

出力
([statements-one-per-line/adjacent-output.mmd](../tests/fixtures/treemap/statements-one-per-line/adjacent-output.mmd)):

```mmd
treemap
  "Top"
    "Left": 1
    "Right", 2
  "Last"
```

### Separators

leaf のコロンとコンマの綴りを保ち、普通の空白は前 0、後 1 にします。
コンマの横の空白とタブに与える空白は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は `f(a,b)` を `f(a, b);` と印字します。
各行が leaf を 1 つ足すので、このコロンはキーのコロンではありません。
コロンの前の空白は、mermaid.js の文書の例が決めます。
コロンの後に空白を置いて書いた例のうち、前に空白を置くものは 0 件で、
置かないものは 35 件です。
これは手順 3 です。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方) と
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
値の中のコンマは、末尾のものも含めて数の一部で、
[Numbers](#numbers) が値を書かれたままにする場合を除いて、印字しません。
コンマやコロンの横のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置くので、
コロンと後ろのディレクティブは空白で分かれ、`:%%` とつながりません。
コメントか隠れた形のある隙間は、接触を保ちます。
固定版の mermaid.js は、`"a": 1 %% c` や `"a" %%{!x}%%: 1` のように、
そこで隠れた形やコメントの前に空白を置いたテキストを拒否します。

[fixture: treemap/separators/hidden-form-contact-kept]
[fixture: treemap/separators/comment-contact-kept]

[fixture: treemap/separators/colon]
[fixture: separators/directive-beside-separator]

[fixture: treemap/separators/comma]

[fixture: treemap/separators/numeric-commas]

[fixture: treemap/separators/trivia]

入力（エスケープ表記）: `"treemap\n\"Colon\" \t: \t1,234.5"`

出力
([separators/colon-output.mmd](../tests/fixtures/treemap/separators/colon-output.mmd)):

```mmd
treemap
  "Colon": 1234.5
```

### Selectors

`"section":::class` と `"leaf": value:::class` にします。
印と class 名を第 1 桁の別々の行に置くと、selector が、
修飾先である字下げされた節や葉から離れるためです。
注釈のない印と名前の間の改行を詰め、`:::` の前後には空白を足しません。
クラスは行が節か葉を指す仕方の一部で、`:::` は名前の中のコロンだからです。
そのため、葉 `"Leaf": 2:::zz` は接したままです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
1 文字やキーワードに似た名前も含め、selector の綴りと有無を保ちます。

[corpus fixture: treemap/lex-selector-single-letter]

[fixture: treemap/selectors/section-newlines]

[fixture: treemap/selectors/leaf-newlines]

[fixture: treemap/selectors/one-letter]

[fixture: treemap/selectors/underscore]

[fixture: treemap/selectors/marker-touching-kept]

[fixture: treemap/selectors/keyword]

[fixture: treemap/selectors/keyword-prefix]

入力（エスケープ表記）: `"treemap\n\"Section\"\n:::\nzz"`

出力
([selectors/section-newlines-output.mmd](../tests/fixtures/treemap/selectors/section-newlines-output.mmd)):

```mmd
treemap
  "Section":::zz
```

### Numbers

`NumericLiteral` が数字の並びに任意の小数部を続けた形か、小数部だけの形なら、
最短の形で印字します。
整数部の先頭のゼロ、小数部の末尾のゼロ、末尾の `.` を除き、
先頭の `.` の前には `0` を置きます。
`007` は `7`、`1.50` は `1.5`、`3.` は `3`、`.5` は `0.5` になります。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
mermaid.js は leaf の値から `,` をすべて除いてから読むので、
`_` のない値は `,` なしで印字します。
`1,234.50` は `1234.5`、`12,` は `12` になります。
区切りのない数の桁は、[規則 3](./printed-form.ja.md#3-綴り)が与える形です。
`,` が小数点の書き間違いかもしれない値は、書かれたままにします。
`1,00` のように、
小数点より前で後に数字がある最後の `,` の後が 3 桁でないものと、
`1.5,5` のように小数点より後の `,` の後に数字があるものです。
mermaid.js はこれらを 100 と 1.55 と読みます。
その数に書き換えると、作者が気づく前に書き間違いが消えるので、書き換えません。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。

[fixture: numbers/misplaced-comma-kept]

それ以外の原文の範囲はすべて書かれたままにします。
符号は残し、2 つ目の点、15 桁を超えるもの、
アンダースコアを含む値（その `,` も含めて）も残します。
`9007199254740993` のような大きい数は、先頭の 0 も区切りもなく、
数の桁について
[規則 3](./printed-form.ja.md#3-綴り)が与える形にすでになっているので、
桁はそのままです。
数値フィールドから印字し直しません。
mermaid.js は、数を 2 つ目の点かアンダースコアの手前までしか読まないので、
`1.2.3` を 1.2、`1_000` を 1 と読みます。
そのような綴りを読まれる数に書き換えると、
作者が気づく前に書き間違いが消えるので、残します。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
区切りのない
`1000`（[規則 3](./printed-form.ja.md#3-綴り)が数の桁に与える形）は、
`1_000` の別の書き方ではありません。
対象にするどの版も、`1_000` を `1`、`1000` を `1,000` と描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ほかの綴りも丸め、NaN、桁あふれ、小さすぎる値の丸めになりえます。
値が NaN になる綴りと桁あふれする綴りは、対象にするどの版も、
値に書いた `NaN` と `Infinity` を拒否するので残します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
小さすぎる値に丸められる綴りは書かれたままです。

[fixture: treemap/numbers/shortest-form]
[fixture: treemap/numbers/leading-zeros]
[fixture: treemap/numbers/trailing-dot-left-out]
[fixture: treemap/numbers/comma] [fixture: treemap/numbers/commas-and-zeros]
[fixture: treemap/numbers/commas-in-a-long-value]

[fixture: treemap/numbers/underscore]

[fixture: treemap/numbers/dots]

[fixture: treemap/numbers/nan]

[fixture: treemap/numbers/leading-dot]

[fixture: treemap/numbers/trailing-comma]

[fixture: treemap/numbers/dot-underscore]

[fixture: treemap/numbers/precision]

[fixture: treemap/numbers/zeros]

[corpus fixture: treemap/db-number-overflow]

[corpus fixture: treemap/db-number-subnormal]

[corpus fixture: treemap/db-number-underflow]

入力（エスケープ表記）: `"treemap\n\"Underscore\":1_000"`

出力
([numbers/underscore-output.mmd](../tests/fixtures/treemap/numbers/underscore-output.mmd)):

```mmd
treemap
  "Underscore": 1_000
```

### Names

`StringLiteral` の原文の範囲全体を保ちます。
空名、余白、バックスラッシュ、HTML、文字参照、`%` の文字と物理継続列を残します。
名前の中の空白とタブの連なりは空白 1 つにして印字します。
名前の端の連なりも空白 1 つにし、最後の空白は除きません。
空白とタブだけの名前も空白 1 つにして印字します。
名前の語と語の間の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
空の引用名は、出現を消すと図が変わるので残します。
名前の HTML を除いたり、文字参照を復号したテキストに置き換えたりすると、
mermaid.js が格納する名前が変わります。
引用符で囲んだ名前の `%` 二つも名前のテキストで、
コメントとみなすと名前が変わるか、文字列が閉じなくなります。
`'` で囲んだ名前は `"` で囲んで印字しますが、内容に `'`、`"`、改行、
バッククォート、`#`、`<` が含まれる場合は書かれたままにします。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
`singleQuote` は読みません。
[規則 3](./printed-form.ja.md#3-綴り)が `"` を与えます。
mermaid.js のドキュメントの例は、
文字列を `'` でも `"` でも書ける図種の 409 個の文字列のうち 408 個を、
`"` で囲んで書いています。
数えたのは、[`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)です。
足す `"` を mermaid.js が HTML の属性の一部として読むときも、
`'` のまま残します。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
バックスラッシュは引用符をエスケープせず、`\n` も復号しません。
これらの書き方は名前や受理を変えうるためです。

[corpus fixture: treemap/db-empty-names]
[corpus fixture: treemap/space-name-values]
[corpus fixture: treemap/html-fields] [corpus fixture: treemap/entity-names]
[corpus fixture: treemap/comment-in-name]
[corpus fixture: treemap/lex-string-multiline]

[fixture: treemap/names/quotes]

[fixture: treemap/names/backslash]

[fixture: treemap/names/empty]

[fixture: treemap/names/whitespace]

[fixture: treemap/names/html-entities]

[fixture: treemap/names/physical-columns]

[fixture: treemap/names/percent-owned]

[corpus fixture: treemap/lex-string-backslash-line-feed]

入力（エスケープ表記）: `"treemap\n'  Other \"quote\"  ':1"`

設定: `{"singleQuote":true}`

出力
([names/quotes-output.mmd](../tests/fixtures/treemap/names/quotes-output.mmd)):

```mmd
treemap
  ' Other "quote" ': 1
```

### Class definitions

`classDef` と作者の class 名の間を、普通の ASCII の空白 1 個にします。
この区切りの空白とタブは、その空白 1 個にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、空白とタブについて、
取るものの前に置くキーワードの後に空白を 1 つ置きます。
Prettier は `return  x` を `return x;` と印字します。
この区切りの改行と Unicode 空白も、その空白 1 個にします。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
mermaid.js はここに空白を要求しますが、その幅は保持しません。
`title` で始まる名前を読み替えません。
selector と違い、class 名は 2 文字以上必要です。

[fixture: treemap/class-definitions/keyword-space]

[fixture: treemap/class-definitions/keyword-newline]

[fixture: treemap/class-definitions/title-prefix]

[test: treemap/class-definitions/unicode-gap]

入力（エスケープ表記）: `"treemap\nclassDef\n\t zz"`

出力
([class-definitions/keyword-newline-output.mmd](../tests/fixtures/treemap/class-definitions/keyword-newline-output.mmd)):

```mmd
treemap
  classDef zz
```

### Style gaps

`null` でない style の前に、普通の空白 1 個を置きます。
[flowchart](./flowchart.ja.md#トークンの間の空白) と
[ER](./er.ja.md#スタイルとクラス) の図でも、最初の style の前は空白 1 個です。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
`null` でない style の前にも同じ隙間を与えます。
最大区切り空白は空行を越えることもあります。
次の行や classDef に見える原文でも、その空白を詰めます。
これは、[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
[flowchart](./flowchart.ja.md#トークンの間の空白) と
[ER](./er.ja.md#スタイルとクラス) の図と同じく、
style の前に空白 1 つの隙間を与えるためです。
AST が既に style として所有しているためです。
コメントを含む区切りと、それだけで 1 行に立つディレクティブの周りは改行を保ち、
独立した注釈と style の継続行を `classDef` より 1 段深くそろえます。
style がその定義に属することを見分けやすくするためです。
最大区切りはこの字下げを取り除き、style 値そのものは変えません。
すでに字下げの連なりを供給する、図種固有の行内コメントと、
複数行にわたる文のセミコロンで保護する区間は、従来の列を保ちます。

行の終わりに立つディレクティブの後の改行は、つなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
次の行に `zz fill:#f00` がある `classDef %%{x}%%` は
`classDef %%{x}%% zz fill: #f00` と印字します。

[fixture: treemap/style-gaps/directive-at-line-end-joined]

行をつなぐと、印字で残す `;` を mermaid.js が無視するようになる所では、
ディレクティブで終わる行の後でも、`classDef` の改行を保ちます。
`classDef`、改行、`zz fill:#f00;` では、
mermaid.js は `#f00;` を実体参照として読み、クラスに色は付きません。
`classDef zz fill:#f00;` では行の規則が `;` を無視し、
対象のすべての版がクラスを赤く描くので、2 行は書かれたままにします。
`zz fill:#f00 ;` の `;` は印字では落とすので、この行はつなぎます。

[fixture: treemap/style-gaps/directive-at-line-end-semicolon-kept]
[fixture: treemap/style-gaps/class-def-line-break-entity-kept]
[fixture: treemap/style-gaps/class-def-line-break-entity-comment-kept]
[fixture: treemap/style-gaps/class-def-line-break-entity-directive-kept]
[fixture: treemap/style-gaps/class-def-line-break-entity-blank-line-kept]
[fixture: treemap/style-gaps/class-def-line-break-dropped-semicolon-joined]
[fixture: treemap/style-gaps/directive-at-line-end-dropped-semicolon-joined]

つないだ行が `;` を無視するかは、`:` の後に印字が足す空白を含めた、
印字する行で判定します。
`classDef`、改行、
`zz fill:#f00,color:blue ; classDef yy color:red` は
`classDef zz fill: #f00, color: blue; classDef yy color:red` と印字します。
`zz a:b:#f00 ; classDef yy color:red` では、
印字が `#` の前に空白を足さないので、2 行は書かれたままにします。

[fixture: treemap/style-gaps/class-def-line-break-colors-spaced-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-colors-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-stroke-spaced-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-unspaced-colon-kept]

残す `;` の前の空白は、それがないと `;` が実体参照を終える所では、
取り除きません。
`classDef`、改行、`zz fill:#f00 ; classDef yy color:red` の空白を取り除くと、
`#f00;` が実体参照になり、クラス `yy` がなくなります。

[fixture: treemap/style-gaps/class-def-line-break-spaced-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-directive-spaced-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-spaced-value-semicolon-joined]
[fixture: treemap/style-gaps/class-def-line-break-spaced-semicolon-comment-joined]
[fixture: treemap/style-gaps/class-def-line-break-spaced-semicolon-directive-joined]

[fixture: treemap/style-gaps/spaces]

[fixture: treemap/style-gaps/row-on-next-line]

[fixture: treemap/style-gaps/class-on-next-line]

[fixture: treemap/style-gaps/comment]

[fixture: treemap/style-gaps/directive]

[fixture: treemap/style-gaps/css-comment]

[fixture: treemap/style-gaps/css-directive-tabs]

[fixture: treemap/style-gaps/css-comment-semicolon-kept]

[fixture: treemap/style-gaps/css-comment-terminator-dropped]

入力（エスケープ表記）: `"treemap\nclassDef zz\n\n  \"Apparent\":2"`

出力
([style-gaps/row-on-next-line-output.mmd](../tests/fixtures/treemap/style-gaps/row-on-next-line-output.mmd)):

```mmd
treemap
  classDef zz "Apparent": 2
```

コメント行の前にある U+2028 か U+2029 は、
改行と同じに `classDef` の行を終えます。
コメントは独立した行になり、そのコメント行、ディレクティブ、続くスタイルは、
スタイルの前に空白が書かれているかどうかによらず、
`classDef` より 1 段内側に置きます。
エディタはこの区切りを、広い隙間や記号で表示することも、
何も表示しないこともあり、コメント行が `classDef` の行の一部に見えます。
mermaid.js がそこで読む改行を置いて印字した方が読みやすくなります。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。

[test: treemap/style-gaps/class-definition-line-separator-directive-comment-class-on-next-line]
[test: treemap/style-gaps/class-definition-line-separator-directive-comment-row-as-style]
[test: treemap/style-gaps/class-definition-after-row-line-separator-directive-comment-row-as-style]
[test: treemap/style-gaps/class-definition-line-separator-comment-class-on-next-line]
[test: treemap/style-gaps/class-definition-line-separator-directive-comment-class-follows-at-once]
[test: treemap/style-gaps/class-definition-line-separator-directive-comment-class-at-first-column]
[test: treemap/style-gaps/class-definition-line-separator-comment-then-unclosed-directive]
[test: treemap/style-gaps/class-definition-line-separator-two-comment-lines]
[test: treemap/style-gaps/class-definition-line-separator-comment-then-whitespace-line]
[test: treemap/style-gaps/class-definition-ignored-semicolon-line-separator-comment]
[test: treemap/style-gaps/class-definition-line-separator-comment-at-end-of-text]
[test: treemap/style-gaps/class-definition-line-feed-directive-comment-class-on-next-line]
[test: treemap/style-gaps/class-definition-paragraph-separator-directive-comment-class-on-next-line]
[test: treemap/style-gaps/class-definition-paragraph-separator-directive-comment-row-as-style]
[test: treemap/style-gaps/class-definition-paragraph-separator-after-row-directive-comment-row-as-style]
[test: treemap/style-gaps/class-definition-paragraph-separator-comment-class-on-next-line]
[test: treemap/style-gaps/class-definition-paragraph-separator-directive-comment-class-follows-at-once]
[test: treemap/style-gaps/class-definition-paragraph-separator-directive-comment-class-at-first-column]

### Styles

`classDef` のスタイルは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて与える、スタイルのキーのコロン（`fill: #f00`）、
コンマの後の空白 1 つ、行末に空白とタブを置かない形で印字します。
（[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)）。
mermaid.js は、バックスラッシュでエスケープされていないコンマで分割し、
描く前に各スタイルの名前と値の前後の空白を取り除きます。
CSS は空白の連続を 1 つとして読みます。
スタイルの、キーのコロンの前には、空白を置きません。
値が空でなければ、後に空白を 1 つ置きます。
文字列、コメント、`url(` の括弧が囲まない `,` の前には空白を置かず、
後に 1 つ置きます。
文字列、コメント、`url(` の括弧が囲む `,` の前後の空白は、
書かれたまま残します（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照）。
スタイルの語と語の間の空白とタブの連続は空白 1 つにし、末尾の空白は除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
これらの空白を与え、値の後の `,` と行末の前には、空白とタブを置きません。
Db は各スタイルの空白を保つので変わりますが、描かれる図は同じです。

詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: treemap/styles/spaced] [fixture: treemap/styles/trailing]
[fixture: treemap/styles/trailing-before-semicolon]
[fixture: treemap/styles/escaped-comma-spaced]

スタイルのキーのコロンは、バックスラッシュがエスケープせず、文字列、コメント、
`url(` にも含まれない最初の `:` です。
CSS は `\:` を名前の 1 文字として読み、キーのコロンとは読まず、
文字列と `url(` の括弧の中の文字は値の文字として読み、
コメントの文字は宣言の一部ではないからです。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
`classDef zz fill\:red:blue` は、`classDef zz fill\:red: blue` に、
`classDef treemapNode --c\:d:red,fill:var(--c\:d)` は、
`classDef treemapNode --c\:d: red, fill: var(--c\:d)` に、
`classDef treemapNode /*a:b*/fill:red` は、
`classDef treemapNode /*a:b*/fill: red` になります。
文字列と `url(` の括弧の中の `:` も、Prettier が CSS を印字するのと同じく、
書かれたままです。
`classDef treemapNode font-family:'a','c  :  d'` は、
`classDef treemapNode font-family: 'a', 'c  :  d'` に、
`classDef treemapNode fill:red,url(http://x)` は、
`classDef treemapNode fill: red, url(http://x)` になります。
閉じていない文字列と `url(` は、CSS の読み方でスタイルの残りを含みます。
`classDef treemapNode font-family:x,"a  :  b` は、
`classDef treemapNode font-family: x, "a  :  b` になります。
`classDef treemapNode fill:red,url(http://x  :  y` は、
`classDef treemapNode fill: red, url(http://x  :  y` になります。
`classDef treemapNode font-family:'a  :  b` は、
`classDef treemapNode font-family: 'a  :  b` に、
`classDef treemapNode fill:url(http://x  :  y` は、
`classDef treemapNode fill: url(http://x  :  y` になります。
閉じていない文字列と `url(` の形は、空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、
閉じていない文字列と `url(` を構文エラーにするので（CSS の
`a { font-family: 'a:b }` と `a { fill: url(a:b }`）、その形は印字しません。
同じテキストを閉じたものでは、
`:` の前後の空白を書かれたまま印字します（`'a  :  b'` と `url(a  :  b)`
はそのままです）。
そのため、文字列や `url(` を閉じても、中の `:` の前後の空白は変わりません。
キーの `:` の直後にある単一引用符で始まる閉じていない文字列を持つ `classDef`
は、`:` をキーのコロンとして印字した形と、対象にするどの版でも違って描かれます。
その形は `classDef treemapNode font-family:'a: b` です。
ほかの値の後ろにある単一引用符で始まる閉じていない文字列を持つ `classDef` と、
キーの `:` の直後にある閉じていない `url(` を持つ `classDef` は、
`:` をキーのコロンとして印字した形と、対象にする版の一部が違って描きます。
その形は `classDef treemapNode font-family:x,'a: b` と
`classDef treemapNode fill:url(http://x: y` です。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
どの leaf もクラス `treemapNode` を持つので、
その `classDef` はすべての leaf に届きます。

[fixture: treemap/styles/class-def-colon-escaped-kept]
[fixture: treemap/styles/class-def-treemap-node-colon-escaped-kept]
[fixture: treemap/styles/class-def-colon-in-comment-kept]
[fixture: treemap/styles/class-def-colon-in-string-kept]
[fixture: treemap/styles/class-def-colon-in-open-string-kept]
[fixture: treemap/styles/class-def-colon-in-url-kept]
[fixture: treemap/styles/class-def-colon-in-open-url-kept]
[fixture: treemap/styles/class-def-colon-in-open-string-after-key-kept]
[fixture: treemap/styles/class-def-colon-in-open-url-after-key-kept]
[fixture: treemap/styles/class-def-colon-in-open-string-after-value-kept]

`:` で始まるスタイルも、ほかのスタイルと同じく、
値が空でなければ `:` の後ろに空白を 1 つ置き、
語と語の間の連続は空白 1 つで印字します。
空白とタブについては、上のとおり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`classDef kk :  b ,fill:#f00` は `classDef kk : b, fill: #f00` と印字します。
`classDef kk ::b` では、最初の `:` が空の名前のコロンで、`:b` がその値なので、
`classDef kk : :b` と印字します。
`classDef kk :` のように `:` の後ろに何もないときは、後ろに空白を足しません。
`,` の後でも同じ形で、
`classDef kk fill:#f00,:b` と `classDef kk fill:#f00 ,  :  b` は、
`classDef kk fill: #f00, : b` と印字します。
`classDef kk fill:#f00,::b` では、最初の `:` が空の名前のコロンで、
`:b` がその値なので、`classDef kk fill: #f00, : :b` と印字します。
`classDef kk fill:#f00,:` のように `:` の後ろに何もないときは、
後ろに空白を足しません。
`,` と `:` の間にディレクティブがあれば、
ほかのスタイルの行にあるディレクティブと同じく、スタイルをそのまま残します。

[fixture: treemap/styles/style-colon-first-run-spaced]
[fixture: treemap/styles/style-colon-at-start-forms]
[fixture: treemap/styles/style-colon-after-comma-touching]
[fixture: treemap/styles/style-colon-after-comma-spaced]
[fixture: treemap/styles/style-colon-after-comma-empty-value-and-double-colon]
[fixture: treemap/styles/style-colon-after-comma-directive-kept]

`classDef` のスタイルは、図のスタイルシートに入ります。
mermaid.js はスタイルを順に並べるので、CSS は 1 つのテキストとして読みます。
最初の `:` がルールのセレクターを終わらせるスタイルは、
名前と値の組ではなくルールです。
`classDef kk a:hover {color:red}` は、
宣言 `color:red` を持つルール `a:hover` になり、
`classDef kk :is(span) {color:red}` は、ルール `:is(span)` になります。
そのようなスタイルでは、`:` の前後の空白の有無を書かれたまま残し、
空白とタブの連続は空白 1 つで印字します。
`classDef kk a :  hover {color:red}` は、
`classDef kk a : hover {color:red}` と印字します。
`:` の前の空白はセレクターの一部です。
対象にする版の中には、`:` の後ろに空白があるとルールを描かない版があります。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンに与える形にすると、
図が変わります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: treemap/styles/class-def-rule-colon-touching-kept]
[fixture: treemap/styles/class-def-rule-colon-spaced]
[fixture: treemap/styles/class-def-rule-first-style-spaced]

スタイルの最初の `:` は、バックスラッシュがエスケープせず、文字列、コメント、
`url(` も囲まない最初の `:` です。
その `:` がセレクターを終わらせるのは、その後ろに、
テキストを終わらせる次の `,` より前に `{` があり、
その前に次のどれもないときだけです。
閉じていない `{`、開いている丸括弧や角括弧、
カスタムプロパティの名前（`--` で始まる名前）です。
規則の全体は
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
にあります。
最初の `:` が丸括弧や角括弧の中にない、ほかのスタイルは、
ほかのスタイルと同じ形で印字します。
`classDef kk fill:red,a {color  :  red}` は、
`classDef kk fill: red, a {color: red}` と印字します。
その `:` はブロックの中にあり、空白はセレクターの一部ではないからです。
`classDef kk --x : {a:b}` は、`classDef kk --x: {a:b}` と印字します。
CSS はカスタムプロパティの値をそのまま読むからです。
`classDef kk content   :   "{"` は、`classDef kk content: "{"` と印字します。
`{` を文字列が囲むからです。
`classDef kk a:hover,b:hover {color:red}` は、
`classDef kk a: hover, b:hover {color:red}` と印字します。
最初の `:` と `{` の間の `,` がテキストを終わらせるからです。
文字列は `:` も囲みます。
`classDef kk div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}` は、
文字列を書かれたまま残し、`{background: yellow}` と印字します。
波括弧の中でも `,` はスタイルを終わらせ、
その後のスタイルはほかのスタイルと同じ形で印字します。

[fixture: treemap/styles/class-def-rule-colon-in-block-spaced]
[fixture: treemap/styles/class-def-rule-comma-in-block-spaced]
[fixture: treemap/styles/class-def-rule-brace-before-colon-and-custom-property-spaced]
[fixture: treemap/styles/class-def-rule-brace-in-string-or-comment-spaced]
[fixture: treemap/styles/class-def-rule-brace-escaped-or-in-url-spaced]
[fixture: treemap/styles/class-def-rule-comma-before-brace-spaced]
[fixture: treemap/styles/class-def-rule-colon-in-string-kept]

文字列、コメント、`url(`、丸括弧、
角括弧が囲む `,` はテキストを終わらせないので、
セレクターはその後のスタイルへ続きます。
`classDef kk :is(div,span)  :  hover {color:red}` は、
`classDef kk :is(div, span) : hover {color:red}` と印字します。
`,` の後は空白 1 つで、
2 つ目のスタイルの `:` の周りの空白は書かれたまま残ります。
`classDef kk :is(div,a:hover) {color:red}` の `a:hover` の `:` は、
丸括弧が開いているので、書かれたまま残します。
文字列、コメント、`url(` のどれも囲まない `,` の前後の空白は、
丸括弧や角括弧が囲む場合も、ほかの `,` と同じく、前には置かず、
後に空白 1 つを置きます。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`classDef kk :is(div ,  span) {color:red}` は、
`classDef kk :is(div, span) {color: red}` と印字します。
文字列が囲む `,` はその文字列の文字で、
mermaid.js はその前後の空白をそのままスタイルシートに入れ、
属性セレクターの値や `content` の一部にします。
そのため、その空白は `,` の前も後も書かれたまま残します。
`classDef kk div:not([x="a,  b  c"]) {background:yellow}` は、
`classDef kk div:not([x="a,  b  c"]) {background: yellow}` と印字します。
`classDef kk content:"a ,  b"` は `classDef kk content: "a ,  b"` と印字します。
もう一方の形は、
対象にする版のすべてで別のスタイルシートを描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: treemap/styles/class-def-rule-comma-in-selector-kept]
[fixture: treemap/styles/class-def-string-comma-kept]
[fixture: treemap/styles/class-def-comma-outside-string-spaced]

コメントと `url(` の括弧が囲む `,` は、前後の空白とともに書かれたまま残します。
`classDef kk fill:url(a ,  b)` は、`classDef kk fill: url(a ,  b)` と、
`classDef kk fill:url(a,b)` は、`classDef kk fill: url(a,b)` と、
`classDef kk fill:red /* a ,  b */` は、
`classDef kk fill: red /* a ,  b */` と印字します。
コメントの後ろや閉じ括弧の後ろにある `,` は、ほかの `,` と同じ形で印字します。
`url(` の括弧の両端の空白とタブは取り除きます。
たとえば、
`classDef kk fill:url( a,b )` は `classDef kk fill: url(a,b)`
と印字します（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)を参照）。
ただし、設定のセレクターがその空白の入る属性の値を比べるときは、
空白とタブを残します（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。
スタイルの後ろの `%%`（最後のスタイルの一部です）と括弧の中のディレクティブは、
ほかのスタイルと同じに読みます。
`,` の横の空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、CSS の宣言の `url(` の中とコメントの中の `,` を、
書かれたまま印字します（`url(a ,  b)` と `url(a,b)` はそのままです）。
`rgb(` の中の `,` は、前には空白を置かず、後に空白 1 つを置いて印字します。
`url(a,b)` の両方の形を描き、
対象にする版のすべてが同じに描きました（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
閉じていない `url(` とコメントは、スタイルの終わりまで続くので、
その後ろの `,` は、前後の空白とともに書かれたまま残します。
`classDef kk fill:url(a ,  b` は `classDef kk fill: url(a ,  b` と、
`classDef kk fill:red /* a ,  b` は `classDef kk fill: red /* a ,  b`
と印字します。
空白とタブについては、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形も与えます。
Prettier は、
閉じていないコメントと `url(` を構文エラーにするので（CSS の `a { fill: /*x,y }`
と `a { fill: url(x,y }`）、その形は印字しません。
同じテキストを閉じたものでは、
`,` の前後の空白を書かれたまま印字します（`/* x  ,  y */` と `url(a  ,  b)`
はそのままです）。
そのため、コメントや `url(` を閉じても、中の `,` の前後の空白は変わりません。
`classDef` を終わらせる `;` は、ここでも、
ほかのスタイルの後ろと同じく落とします。
`classDef kk fill:red /* a ,  b;` は `classDef kk fill: red /* a ,  b`
と印字します。

[fixture: treemap/styles/class-def-comma-in-url-or-comment-kept]
[fixture: treemap/styles/class-def-comma-in-unclosed-url-or-comment-kept]
[test: U+2028 before the comma in the parentheses of url( of a treemap classDef statement]
[test: U+2029 after the comma in the parentheses of url( of a treemap classDef statement]
[test: U+2028 before the comma in a comment of a treemap classDef statement]
[test: U+2029 after the comma in a comment of a treemap classDef statement]

文字列は、同じ種類の次の引用符で終わります。
その引用符は、バックスラッシュが打ち消していないものです。
閉じていない文字列は、スタイルの末尾まで続きます。
文字列の終わりの前にある `,` はその文字列の文字なので、書かれたまま残します。
`classDef kk content:"a\",  b"` と `classDef kk content:"a ,  b ,  c"` が、
その例です。
閉じていない `classDef kk content:"a ,  b` と、
文字列の中の `/*` がコメントを始めない `classDef kk content:"a /* ,  */ b"` も、
書かれたまま残します。
文字列の終わりの後ろにある `,` は、ほかの `,` と同じ形で印字します。
`classDef kk content:"a\\",  b:c` では、
バックスラッシュ 2 つと引用符が文字列を終わらせるので、
`classDef kk content: "a\\", b: c` と印字します。
コメントの中の引用符は文字列を始めません。
コメントの後ろにある `,` は、ほかの `,` と同じ形で印字するので、
`classDef kk fill:red /* "a ,  b" */,stroke:blue` は、
`classDef kk fill: red /* "a ,  b" */, stroke: blue` と印字します。
バックスラッシュが打ち消す `,` はスタイルを分けないので、
`classDef kk content:"x\,  y"` の `,` の前後の空白も、
バックスラッシュが打ち消さない文字列の `,` と同じく、書かれたまま残します。
文字列の終わりの後ろにある空白とタブの連なりは、
スタイルの 2 つの語の間にあるので、ほかの語の間の連なりと同じく、
空白 1 つで印字します。
`classDef kk content:"a ,  b"   x   y` は、
`classDef kk content: "a ,  b" x y` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: treemap/styles/class-def-string-end-kept]
[fixture: treemap/styles/class-def-string-unclosed-kept]
[fixture: treemap/styles/class-def-string-end-spaced]
[fixture: treemap/styles/class-def-string-escaped-comma-kept]
[fixture: treemap/styles/class-def-string-run-after-spaced]

文を終わらせる `;` は落とし、その前のスタイルも同じに読みます。
`classDef kk a:hover {color:red};` は、`classDef kk a:hover {color:red}` と、
`classDef kk content:"x ,  y";` は、
`classDef kk content: "x ,  y"` と印字します。
そのようなスタイルの中のディレクティブは、
ほかのスタイルの中のディレクティブと同じく、文をそのまま残します。

[fixture: treemap/styles/class-def-rule-semicolon-kept]
[fixture: treemap/styles/class-def-string-comma-semicolon-kept]
[fixture: treemap/styles/class-def-rule-directive-kept]

バックスラッシュの後ろで `:` の前にある空白と同じく、
16 進のエスケープの数字の後ろで `:` の前にある最初の空白も残し、
その後ろの空白は除きます。
`classDef treemapNode fil\6c   :red` は、
`classDef treemapNode fil\6c : red` と印字します。
CSS はエスケープの後ろの空白 1 つをエスケープの一部として読むので、
それは `:` の前の隙間ではなく、
これを除いた `classDef` は違って描かれることがあります（詳しくは
[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照）。

[fixture: treemap/styles/class-def-colon-hex-escape-space-kept]

スタイルの末尾の改ページは、後ろに `;` がなくても、
空白やタブと同じく除きますが、
末尾の空白の中にノーブレークスペースや垂直タブなど、
CSS が空白として読まない文字があるときは別です。
その文字は最後のスタイルを終えます。
代わりに空白か改行を置くと、
CSS の読むものが変わります（`color:red` の後にノーブレークスペースがあると、
そのクラスの規則は書かれず、`font-family:Arial` の後にあると、
別のフォント名になります）。
隣の改ページは残します。
最後のその文字の後の空白とタブは、ほかのスタイルの末尾と同じく落とし、
その前の空白とタブの連なりは空白 1 つで印字します。
同じ行の、ディレクティブを始めない `%%` の前の空白、タブ、改ページの連続は、
空白 1 つで印字します。
[スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
を参照してください。
[規則 1](./printed-form.ja.md#1-記号の横の空白) は、
スタイルの 2 つの語の間の空白とタブを空白 1 つにします。
Prettier が CSS の `margin: 1px    2px;` を `margin: 1px 2px;`
と印字する形です。
`%%` とその後ろのテキストは、
それを持つスタイルの語です（`classDef zz fill:red   %% c` は
`classDef zz fill: red %% c` と印字します）。

[test: leaves out a form feed at the end of a style that CSS reads as whitespace]
[test: keeps a form feed beside a character that CSS does not read as whitespace at the end of the classDef of a treemap]
[test: prints a form feed before a comment as one space]

バックスラッシュでエスケープされた `,` はスタイルの一部です。
文字列の引用符と `%` のテキストは書かれた値の一部で、文字列、コメント、
`url(` の括弧の中の連続は保ちます。
コメントと `url(` の括弧の中にある `,` の前後の空白も同じです（上を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこれらの形を与えます。
Prettier は、CSS の文字列、コメント、`url(` の括弧の中の、語と語の間の連続を、
書かれたまま印字します。

[fixture: treemap/styles/percent-owned] [fixture: treemap/styles/quotes]
[fixture: treemap/styles/string-runs-kept]

名前と値の前後の空白以外も変わりうる場合は、スタイルを書かれたままにします。
`;` を含むスタイルや、内側にディレクティブかコメントがあるスタイルは保ちます。
最後のスタイルの後ろで U+2028 と U+2029 より前にある、
ディレクティブを始めない `%%` は別で、それはスタイルの一部であり、
文は普通に整形します。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
`#` があり、整形が残す `;` もある行で始まる文のスタイルも保ちます。
mermaid.js の行の規則は `:` と後の `#` の間の空白を読むため、
2 回目の整形でも同じテキストである必要があります。
そうした行の終わりで行の規則が無視する `;` も残ります ([Semicolons](#semicolons)
を参照)。
`classDef zz a:1 ; classDef yy color:#00f;` は書かれたままに印字します。
`color` の `:` の後に空白を足すと、
mermaid.js が `#00f;` を実体参照として読むためです。

[fixture: treemap/styles/class-def-line-end-semicolon-hash-kept]
[fixture: treemap/styles/class-def-line-end-spaced-semicolon-hash-kept]
[fixture: treemap/styles/class-def-second-line-end-semicolon-hash-kept]
[fixture: treemap/styles/class-def-end-of-text-semicolon-hash-kept]
[fixture: treemap/styles/class-def-semicolon-hash-before-row-kept]
[fixture: treemap/styles/class-def-semicolon-hash-before-comment-kept]
[fixture: treemap/styles/class-def-semicolon-hash-before-empty-line-kept]
[fixture: treemap/styles/class-def-spaced-end-semicolon-hash-kept]
[fixture: treemap/styles/class-def-semicolon-hash-tab-after-kept]
[fixture: treemap/styles/class-def-semicolon-hash-spaced-end-of-text-kept]
[fixture: treemap/styles/class-def-semicolon-hash-space-before-comment-kept]
[fixture: treemap/styles/class-def-semicolon-hash-space-before-directive-kept]
[fixture: treemap/styles/class-def-semicolon-hash-two-semicolons-kept]
[fixture: treemap/styles/class-def-semicolon-hash-directive-between-semicolons-kept]
[fixture:
treemap/styles/class-def-semicolon-hash-multiline-directive-between-semicolons-kept]
[fixture:
treemap/styles/class-def-semicolon-hash-multiline-directive-in-style-kept]
[test: treemap style terminator kept and a form feed after it dropped on a line with a hash and a kept semicolon]

ほかの行では、ディレクティブや残る `;` があっても、
スタイルの印字は変わりません。
`classDef zz fill : #f00` は、
後ろにディレクティブがあっても `classDef zz fill: #f00` と印字し、
`classDef aa fill:red;%%{init: {}}%%` は `classDef aa fill: red;%%{init: {}}%%`
になります。
スタイルの末尾のディレクティブは、スタイルの一部ではありません。
その行の末尾のディレクティブの後の空白、タブ、改ページは、
ほかの行末の空白と同じく除きますが、
スタイル末尾の空白の中のディレクティブの前か後に、
CSS が空白として読まない文字があるときは別です。
そのときはディレクティブの後の空白をすべて書かれたまま残します。
保つスタイルの内側の空白は、書かれたまま残します。
スタイルとクラス名を隔てる空白は、
スタイルの一部ではありません（[スタイルの隙間](#style-gaps)を参照）。

[fixture: treemap/styles/class-def-comment-mark-after-last-style-formatted]
[fixture: treemap/styles/class-def-percent-text-spaced]
[fixture: treemap/styles/written] [fixture:
treemap/styles/directive-line-formatted] [fixture:
treemap/styles/directive-trailing-whitespace]
[fixture: semicolons/protected-class-column]
[test: leaves out the whitespace after a directive at the end of the classDef of a treemap]
[test: keeps the whitespace after a directive at the end of the classDef of a treemap where a character that CSS does not read as whitespace is among it or before the directive]

最初のコンマの前、2 つのコンマの間、
最後のコンマの後のどれかに空のスタイルがある `classDef` のスタイルは、
書かれたまま印字します。

[fixture: treemap/styles/leading-empty-entry-kept]
[fixture: treemap/styles/empty-entry-kept] [fixture: treemap/styles/written]

入力（エスケープ表記）:
`"treemap\nclassDef zz color:red , fill:blue,stroke:rgb(1\\,2\\,3),;"`

出力
([styles/written-output.mmd](../tests/fixtures/treemap/styles/written-output.mmd)):

```mmd
treemap
  classDef zz color:red , fill:blue,stroke:rgb(1\,2\,3),
```

### Colors

`classDef` のスタイルの色は、
文書の例がほかの形の 2 倍以上使う綴りを選ぶ
[規則 3](./printed-form.ja.md#3-綴り)に従って、小文字で印字します。
例の中の文字を含む 16 進数の色は、小文字が 64 個で、ほかの形はありません。
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照してください。
`classDef zz fill:#ABCDEF` は `classDef zz fill: #abcdef` と印字します。
設定のセレクターがその属性を比べないかぎり、
対象にする版は `#ABCDEF` と `#abcdef` を同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`url(#ABC)` の `#ABC` は要素を指すもので、
このように色でない `#` は書かれたままにします。
`url(#ABC)` のフラグメントを小文字にすると、
対象にするどの版でも SVG が変わります。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: colors/colors-in-lower-case]

設定のセレクターが、色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/colors-kept-where-css-reads-style]
[fixture: colors/colors-in-lower-case-where-css-reads-fill-and-stroke]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/treemap/colors/colors-in-lower-case-input.mmd)):

```mmd
treemap-beta
"A"
  "B": 1:::zz
classDef zz fill:#ABCDEF,stroke:#DEF,color:#C0FFEE
classDef yy color:#333,fill:url(#ABC)
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/treemap/colors/colors-in-lower-case-output.mmd)):

```mmd
treemap
  "A"
    "B": 1:::zz
  classDef zz fill: #abcdef, stroke: #def, color: #c0ffee
  classDef yy color: #333, fill: url(#ABC)
```

### Semicolons

style を持つ `classDef` を終える `;` が行末にあるときは消します。
mermaid.js は `;` がなくても同じ文として読むからです。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。
[フローチャート](./flowchart.ja.md#セミコロン)が文を終える `;`
を落とすためです。
`classDef zz fill:red;` のように文の単位である `;` も、
`classDef zz color:#f00;` のように
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
が無視する最後の `;` も、同じく消します。
行の規則がこの `;` を無視し、同じ行の前の `;` が下の規則で残るときは、
この `;` も残ります。

[fixture: semicolons/class-terminator-dropped]
[fixture: semicolons/class-terminator-hash-dropped]
[fixture: semicolons/class-terminator-after-unit-dropped]

行の規則が無視する `;` は、style のない `classDef` の後でも、
テキストの終わりにあるか、コメントが接するときは消します。
`"style:#x" classDef zz;%% c` は、`"style:#x"` と `classDef zz%% c` を、
それぞれの行に印字します。
style のある `classDef` の後では、後ろに続くディレクティブの前でも消します。
`classDef zz color:#f00;%%{x}%%` は `classDef zz color: #f00%%{x}%%`
と印字します。

[fixture: semicolons/class-terminator-styleless-hash-dropped]
[fixture: semicolons/class-terminator-styleless-hash-comment-dropped]
[fixture: semicolons/class-terminator-hash-directive-after-dropped]

消す `;` の直前の空白、タブ、改ページも、一緒に消します。
[フローチャート](./flowchart.ja.md#セミコロン) と
[スイムレーン図](./flowchart.ja.md#セミコロン) も文を終える `;` を落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
`;` がなければ、空白とタブは行末の空白になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
行末の空白とタブを落とします。
その改ページは落とします。

[fixture: semicolons/class-terminator-space-before-dropped]
[test: treemap style terminators dropped with a form feed, a space, and a tab]

`;` の前にある U+00A0、U+2028、U+2029、U+3000、U+000B（垂直タブ）、
U+FEFF は残します。
行の規則が無視する `;` の後ろにあるものも残します。
CSS はこれらを空白として読まないので、最後のスタイルの末尾に残り、
なくすと対象にする版の mermaid.js のすべてが、
SVG のスタイルシートにそのクラスの別の規則を書くからです。
詳しくは、
[スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)と
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
消すのは `;` と、最後のそれらの文字の後ろの空白、タブ、改ページだけです。
`classDef zz fill:red`、U+00A0、`;` は、`classDef zz fill: red`、
U+00A0 と印字します。
`classDef zz fill:red`、U+2028、空白、`;` は、`classDef zz fill: red`、
U+2028 と印字します。
スタイルの末尾の U+2028 か U+2029 があっても、スタイルは書かれたまま残しません。
スタイルは、ほかの行末にあるときと同じに印字し、その文字は、
隣の空白とタブごと書かれたまま残します。
後ろに U+2028 がある `classDef zz fill:red` は、
U+2028 の付いた `classDef zz fill: red` になります。
行の規則が無視する `;` の後ろにそれらの文字があるときは、`;` も残します。

[test: treemap spaces and tabs after U+2028 or U+2029 go with the dropped terminator]
[test: treemap/line-terminators-and-unicode/unicode-values]
[test: treemap/semicolons/class-terminator-unicode-space-before-kept]
[test: treemap style terminators dropped and whitespace that CSS does not read kept]
[test: treemap style terminators dropped and U+2028 and U+2029 kept before statements]
[test: keeps whitespace other than a space and a tab at the end of a style]
[test: keeps the whitespace after a `;` and after a directive that the line rule removes]

行の規則が無視する `;` の後ろの空白、タブ、改ページは style に属するので、
これも消します。
別の `;` が残るために行が書かれたまま残るときも同じです。

[fixture: semicolons/class-terminator-hash-trailing-whitespace-dropped]
[fixture:
semicolons/class-terminator-beside-hash-trailing-whitespace-dropped]
[test: leaves out the whitespace after the last `;` of a treemap line that holds another `;` that stays]

行の前のほうの `;` が残るためにその `;` が残り、
行の後ろがそうした空白だけのときは、前の空白も除きます。
`;` の前の空白は [規則 1](./printed-form.ja.md#1-記号の横の空白)
が除くからです。
`classDef zz a:1 ; classDef yy color:#00f ;` は
`classDef zz a:1 ; classDef yy color:#00f;` と印字します。

[fixture: semicolons/class-terminator-after-earlier-hash-kept]
[fixture: semicolons/class-terminator-two-declarations-kept]
[fixture: semicolons/class-terminator-after-semicolon-in-style-kept]
[fixture: styles/class-def-line-end-spaced-semicolon-hash-kept]

文がテキストの末尾で終わっていても同じです。

[fixture: semicolons/class-terminator-end-of-text-dropped]

消した後の文は、`classDef` の行の通常の配置に従います。
字下げ、前後の空行とコメント行、前にある空の説明ブロック、
`;` の後ろの空白が次の行に与える字下げです。

[fixture: semicolons/class-terminator-indented-dropped]
[fixture: semicolons/class-terminator-trailing-whitespace-dropped]
[fixture: semicolons/class-terminator-blank-and-comment-lines-dropped]
[fixture: semicolons/class-terminator-empty-description-block-dropped]
[fixture: style-gaps/css-comment-terminator-dropped]

style のない `classDef` の後と、同じ行に別の文が続くときは、
文の単位である `;` を残します。
style のない `classDef` の次の行に leaf があるときにその `;` を除くと、
対象にするどの版でも図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: semicolons/terminator]
[fixture: semicolons/class-terminator-before-row-kept]

文の単位である `;` は、同じ行にコメントが続くときも残します。
`;` を消すと、対象にするどの版でも、
描く SVG の `<style>` にそのクラスの規則が入りません。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: semicolons/class-terminator-beside-hash-kept] [fixture:
semicolons/class-terminator-comment-kept]

文の単位である `;` は、同じ行にディレクティブが続くときも残します。

[fixture: semicolons/class-terminator-directive-run-moved]

文の単位である `;` の直前にディレクティブがあるときも残します。
間に空白があっても同じです。

[fixture: semicolons/class-terminator-directive-kept]
[fixture: semicolons/class-terminator-touching-directive-kept]

`classDef zz fill: #f00;` のように、`;` が style の一部であるときも残します。
`#f00;` が文字参照だからです。
`;` を消すと、SVG が変わります。
`fill: #f00` の `<style>` には、
`fill: #f00;` の `<style>` にないそのクラスの規則が入ります。
`classDef zz fill #f00;` の葉の `style` 属性は `&f00;` を持ち、
`;` を消した `classDef zz fill #f00` では `#f00` を持ちます。

[fixture: semicolons/class-terminator-entity-kept]

別の `;` が隣にあるときも残します。
間にディレクティブがあってもなくても同じです。
`;` を外した `classDef zz color: #f00` は、
`classDef zz color:#f00;;` とは違う図になるからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: semicolons/class-terminator-beside-semicolon-kept]
[fixture: semicolons/class-terminator-beside-semicolon-directive-kept]

U+2028 か U+2029 の後にコメント行が続き、その後にある `;` も残します。
その文字は行の規則の空白ではなく、コメント行は取り除かれるので、
その文字はスタイルの一部です。
その文字があると、対象の版の mermaid.js はどれも、描く SVG の `<style>` に、
CSS が読むそのクラスの規則を書かず、ないとどれも書くので、その文字は残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`;` だけを消しても、
対象の版はどれも同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: treemap/semicolons/class-terminator-after-separator-and-comment-kept]

U+2028 か U+2029 が `;` の前にあり、間に空白があってもよく、
その `;` の行にコメント行が続くときも、間に指令の行があっても、
文字とともに `;` を残します。
`;` を除くと、対象にするどの版でも図が変わるからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
コメント行の後ろがテキストの終わりのときは、何も続かないので、
文字と `;` の間に空白でもタブでもない空白があるときだけ、`;` を残します。
コメント行がその空白を取ってしまうからです。
詳しくは、
[スタイル文の末尾のセミコロン](./er.ja.md#スタイル文の末尾のセミコロン)
を参照してください。

[test: treemap style terminators kept after U+2028 and U+2029 before comments]
[test: treemap a comment line at the end of the text keeps the terminator after whitespace that is no space or tab]
[test: treemap whitespace after U+2028 and U+2029 keeps the terminator before comments]
[test: treemap directive and comment lines after a style terminator that follows U+2028]
[test: treemap style terminators dropped with a form feed, a space, and a tab]

行の規則が無視する `;` を消すときも、
その前にある閉じたディレクティブは残します。
[フローチャート](./flowchart.ja.md#セミコロン) と
[スイムレーン図](./flowchart.ja.md#セミコロン) もこの形を印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: semicolons/class-terminator-hash-directive-dropped]

文を終える `;` が残るときは、その後ろの空白が次の文に字下げを与える連なりです。
同じ行で `;` とその後ろのコメントやディレクティブの間の空白、
2 つのディレクティブの間の空白、行末の空白がこれに当たります。
mermaid.js はディレクティブの両側の空白を 1 つの連なりとして数えます
([見出しと字下げ](../../spec/docs/diagrams/treemap.ja.md#見出しと字下げ))。

[corpus fixture: treemap/gram-indent-around-global-directive]

次の行にもう 1 つ連なりがあると、2 つ目の字下げとして読んで拒否します。

[corpus fixture: treemap/gram-class-tail-space-next-indent]
[corpus fixture: treemap/gram-class-directive-tail-space-next-indent]

この連なりは、[持ち越す字下げ](#carried-indentation) と同じく、
次の文の計画された列へ 1 回だけ移します。
そのため、コメントやディレクティブは `;` に接し、
コメントやディレクティブは前のディレクティブにも接します。
ディレクティブの両側の空白が連なりを作るときは、その合計を数えます。

[fixture: semicolons/class-terminator-comment-run-moved]
[fixture: semicolons/class-terminator-directive-run-moved]
[fixture: semicolons/class-terminator-directives-run-moved]
[fixture: semicolons/class-terminator-run-sum-moved]

行の規則が無視する `;` がそれに続くときも同じです。
2 つの `;` の間に空白やディレクティブがあるときも同じです。

[fixture: semicolons/class-terminator-ignored-run-moved]
[fixture: semicolons/class-terminator-ignored-comment-run-moved]
[fixture: semicolons/class-terminator-semicolons-run-moved]
[fixture: semicolons/class-terminator-directive-semicolon-run-moved]

style のない `classDef` でも同じです。

[fixture: semicolons/class-terminator-styleless-run-moved]

次の文が `classDef` のときも同じです。

[fixture: semicolons/class-terminator-class-run-moved]

間にコメント行や空行があるときも同じです。

[fixture: semicolons/class-terminator-comment-lines-run-moved]

`;` の後ろに空白がないときは、次の行の字下げはその行自身のものなので、
計画された列に印字します。

[fixture: semicolons/class-terminator-comment-row-indented-kept]

それより前に文を終える `;` がなく、
行の規則が無視する `;` の後ろに同じ行の文字が続くときは、
その文字が style の一部になるので、空白も残ります。
`classDef zz a:#b ; %% c` は行が変わりません。

[fixture: semicolons/class-terminator-ignored-text-after-kept]

それ以外の書かれたセミコロンは保ちます。
選ばれて無視されるもの、別の `;` の隣にあるもの、値の文字です。
保つ `;` を含む区間は、行の規則が無視する `;` が整形で変わる所を除き、
ほかの場所と同じように整形します。
この規則は、[セミコロン](./flowchart.ja.md#セミコロン)のとおり、
`style` か `classDef` の後の最初の `:` から、
最後の保つ `;` の前の最後の `#` までに空白がない並びを読みます。
その範囲の隙間と余白は空白の有無を保ち、空白の連続は空白 1 つにします。
範囲の外は、この図種の通常の規則に従います。
`:` と `#` の間に空白がある名前（`"style:  #red;inside"` など）は範囲を持たず、
そこの空白の連続は、ほかの名前と同じく、
空白 1 つにします（[Names](#names)を参照）。
どの部分の配置も持たないテキストは、書かれたまま残します。
複数行にわたる文の行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合は、各区間の頭から最後の保つ `;` までを、
書かれたまま残します。
それ以外の複数行の文は、1 行の文と同じように整形し、
`null` でない style の前には、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が
[flowchart](./flowchart.ja.md#トークンの間の空白) と
[ER](./er.ja.md#スタイルとクラス) の図から取る、空白 1 つの隙間を置きます。

[fixture: semicolons/stretch-kept-rest-formatted]
[fixture: semicolons/no-stretch-formatted]
[fixture: semicolons/name-colon-run-hash]
[fixture: semicolons/protected-class-column]
[fixture: semicolons/style-gap-joined]

複数行にわたる文の保護区間は元の列を保ち、内部の行に字下げを足しません。
そのまま残す行で行の境界が決まるときは、本文を書かれたままにします。
先にコロンの形にする説明ブロックだけは、その形で印字します。
子の原文の桁を保ったまま節を字下げすると、mermaid.js は別の図を描くため、
その字下げを保つことを、普通の改行や空白の選択より優先します。

[fixture: treemap/semicolons/terminator]

[fixture: treemap/semicolons/name]

[fixture: treemap/semicolons/selected]

[fixture: treemap/semicolons/two]

[fixture: treemap/semicolons/body-kept]

[fixture: treemap/semicolons/multiline-columns]

[fixture: treemap/semicolons/protected-class-column]

[fixture: treemap/semicolons/protected-class-zero]

[fixture: treemap/semicolons/protected-class-tabs]

[test: treemap/semicolons/protected-later-atom]

`accDescr {`、改行、
`style:}accDescr{# d};  %% c` の `%% c` の前の空白 2
つが次の行の字下げになるときは、その字下げを保ちます。
このときも、前の行の `accDescr {%%{init: {}}%%first}` は、
[コロンの形](./compatibility.ja.md#1-行の説明ブロック)で
`accDescr: %%{init: {}}%% first` と印字します。
[ディレクティブの両側に空白を 1 つずつ](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
置きます。

[fixture: treemap/description-blocks/directive-before-text-in-kept-body]

同じコロンの形で、開き波かっこの前のディレクティブの前には、
空白を 1 つ置きます。
`accDescr %%{init: {}}%% {c}` は `accDescr %%{init: {}}%%: c` と印字します。
`accDescr {%%{init: {}}%%first  word   %%{x}%%}` では、
単語の間と最後のディレクティブの前の空白をそれぞれ 1 つにして、
`accDescr: %%{init: {}}%% first word %%{x}%%` と印字します。

[fixture: treemap/description-blocks/directive-before-brace-in-kept-body]
[fixture: treemap/description-blocks/text-runs-in-kept-body]

入力（エスケープ表記）: `"treemap\nclassDef zz\n   color:#navy;;"`

出力
([semicolons/protected-class-column-output.mmd](../tests/fixtures/treemap/semicolons/protected-class-column-output.mmd)):

```mmd
treemap
  classDef zz
   color:#navy;;
```

### Title

共通の行の配置を使います。
普通の共通空白の外端を除き、非空値の前を空白 1 個にします。
`null` と空白だけの値は `title` だけにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
`title` と空でない値の間に空白 1 個を与え（Prettier は `return  x` を
`return x;` と印字する）、行末の空白とタブを除きます。
そのため、空白とタブだけの値を持つ title は `title` だけになります。
引用符に見える文字を保ち、内側の空白とタブの連なりは空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
題のテキストの引用符は、除くと図が変わるので残します。
コメントやディレクティブを越えて次の物理行から値を取りません。
注釈を持つ値は書かれた境界を保ちます。
接した題のテキストの間にあるディレクティブは、
mermaid.js がテキストを読む前に除かれるので、
`title A%%{init: {}}%%B` の題は `AB` です。
そのディレクティブの前後に空白を足すと題が `A B` に変わるので、
接した境界を保ちます。
題のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。

[corpus fixture: treemap/common-quotes-entities]

[corpus fixture: treemap/directive-title]

[fixture: title/title-directives-end-blanks-dropped]
[fixture: title/inline-directive-contact-kept]

テキストのない `title` は、
同じ行のディレクティブかコメントの前に空白が書かれていれば、
その最初のものの前に空白 1 つを置いて印字します。
空白が 1 文字でもそれ以上でも、タブでも同じです。
ディレクティブの前では、
空白と U+2028 か U+2029 の組でも同じです（空白だけの title は、
値のない `title` です）。
キーワードとディレクティブの間に何も書かれていなければ、空白は置きません。
`title`、空白 1 つ、`%%{init: {}}%%` はそのまま印字し、`title`、空白 3 つ、
`%%{init: {}}%%` も同じ形に印字します。
ディレクティブの前の U+2028 か U+2029 を取り除くのは、
エディターがそれを何も描かないか、記号か、改行として描くことがあり、
その文字が title とそのディレクティブの間に、
空白 1 つにはない境目を隠すからです。
次の行と合わせて読まれるコメントの前に U+2028 か U+2029 がある形（`title`、
空白 2 つ、その文字、`%% c` の後に行が続く形）は、行を書かれたまま残します。
コメントが、その文字の後から始まるからです。
対象にするどの版も、コメントの後の行を title のテキストとして読むので、
title は `"A":1` になり、leaf はありません。
コメントの前を空白 1 つにすると、title は空になり、その行は leaf になります。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
キーワードの後の 1 文字の空白は、mermaid.js にとってキーワードの一部なので、
テキストのない title はキーワードで終わります。
その 1 文字は、テキストのある title の後の空白と同じく、行の隙間です。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。

[fixture: title/bare-title-directive-one-space]
[fixture: title/bare-title-directive-spaces]
[fixture: title/bare-title-directive-tab]
[fixture: title/bare-title-directive-touching]
[fixture: title/bare-title-comment-spaces]
[fixture: title/bare-title-unclosed-directive-spaces]
[test: treemap/title/bare-title-directive-space-and-line-separator]
[test: treemap/title/bare-title-directive-space-and-paragraph-separator]
[test: treemap/title/bare-title-directive-spaces-and-line-separator]
[test: treemap/title/bare-title-comment-after-line-separator-kept]
[test: treemap/title/bare-title-comment-after-paragraph-separator-kept]

`title` 行、`accTitle:` 行、`accDescr:` 行の後、
テキストがない行ではキーワードの後に U+2028 か U+2029 があり、
その後にコメントがあるとします。
コメント行のすぐ後の行に文字がないとき、印字側はその文字で行を終え、
ディレクティブとコメントは自分の行に印字します。
その文字の前にディレクティブがあるときや、
`title style:#x;` のように行に `;` があるときも同じです。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
ディレクティブの後のコメントの前には空白 1 つを置きます。
行で何かの後に来るコメントと同じです（[Comments](#comments) を参照）。
`title`、空白、その文字、空白、`%%{x}%%`、空白 2 つ、`%% c`、空行、`"A":1` は、
`title`、`%%{x}%% %% c`、空行、`  "A": 1` と印字し、2 回目も同じです。

[test: treemap/title/bare-title-line-separator-directive-comment-touch]
[test: treemap/title/bare-title-paragraph-separator-tabs-directive-comment-touch]
[test: treemap/title/bare-title-line-separator-directive-comment-touch-before-directive-line]
[test: treemap/title/title-text-line-separator-directive-comment-touch]
[test: treemap/title/title-directive-text-line-separator-directive-comment-touch]
[test: treemap/title/acctitle-text-line-separator-directive-comment-touch]
[test: treemap/title/acctitle-bare-line-separator-directive-comment-touch]
[test: treemap/title/title-text-line-separator-directive-comment-touch-before-directive-line]
[test: treemap/title/acctitle-text-line-separator-directive-comment-touch-before-directive-line]
[test: treemap/title/bare-title-paragraph-separator-directive-comment-touch-before-directive-line]
[test: treemap/title/bare-title-line-separator-directive-comment-touch-before-touching-directives-line]
[test: treemap/title/title-text-line-separator-directive-comment-touch-before-empty-line-and-directive-line-with-trailing-blanks]
[test: treemap/title/title-text-line-separator-directive-comment-touch-before-empty-line-and-indented-directive-line]
[test: treemap/title/title-text-line-separator-directive-comment-touch-before-empty-line-and-directive-line-with-two-directives]
[test: treemap/title/acctitle-text-paragraph-separator-directive-comment-touch-before-empty-line-and-directive-line-with-trailing-blanks]
[test: treemap/title/bare-title-line-separator-directive-comment-before-whitespace-line-moved]
[test: treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-trailing-blanks-moved]
[test: treemap/title/title-text-line-separator-directive-comment-before-indented-directive-line-moved]
[test: treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-two-directives-moved]
[test: treemap/title/acctitle-text-paragraph-separator-directive-comment-before-directive-line-with-trailing-blanks-moved]
[test: treemap/title/title-text-line-separator-directive-comment-at-end-without-line-feed-one-space]
[test: treemap/title/bare-title-line-separator-directive-comment-at-end-one-space]
[test: treemap/title/bare-title-line-separator-directive-comment-before-comment-line-at-end-one-space]
[test: treemap/title/bare-title-line-separator-directive-comment-before-directive-line-at-end-one-space]
[test: treemap/title/title-text-line-separator-directive-comment-before-directive-line-at-end-one-space]
[test: treemap/title/acctitle-text-line-separator-directive-comment-before-directive-line-at-end-one-space]
[test: treemap/title/bare-title-paragraph-separator-directive-comment-before-directive-line-at-end-one-space]
[test: treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-trailing-blanks-at-end-moved]
[test: treemap/title/title-text-line-separator-directive-comment-before-indented-directive-line-at-end-moved]
[test: treemap/title/bare-title-directive-before-line-separator-comment-moved]
[test: treemap/title/acctitle-directive-text-line-separator-directive-comment-moved]
[test: treemap/title/bare-title-directive-before-line-separator-directive-comment-before-empty-line-one-space]
[test: treemap/title/acctitle-directive-text-line-separator-directive-comment-before-empty-line-one-space]
[test: treemap/title/title-text-directive-before-line-separator-directive-comment-before-empty-line-one-space]
[test: treemap/title/title-text-directive-before-paragraph-separator-directive-comment-before-empty-line-one-space]
[test: treemap/title/title-text-ignored-semicolon-line-separator-directive-comment-moved]
[test: treemap/title/title-text-two-ignored-semicolons-line-separator-directive-comment-moved]

コメントの直後に section か leaf が続くとき、またはコメント行、
コメントを含むディレクティブの行、
`;` を含む行の後に section か leaf が続くとき、そして、
テキストを終える行に間に空白のある 2 つのディレクティブがあるときは、
行を書かれたまま残します。
section か leaf の前の U+2028 か U+2029 の代わりに空白か改行を置くと、
そのテキストを受け付ける、対象にする版は、別の図を描きます。

[test: treemap/title/title-text-line-separator-directive-comment-before-two-comment-lines-kept]
[test: treemap/title/bare-title-line-separator-directive-comment-before-row-kept]
[test: treemap/title/bare-title-line-separator-directive-comment-before-comment-line-kept]
[test: treemap/title/bare-title-line-separator-directive-comment-before-empty-line-and-comment-line-kept]
[test: treemap/title/bare-title-line-separator-directive-comment-before-directive-comment-line-kept]
[test: treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-semicolon-kept]
[test: treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-semicolon-at-end-kept]
[test: treemap/title/title-text-line-separator-directive-comment-before-directive-line-with-two-directives-at-end-kept]
[test: treemap/title/acctitle-text-paragraph-separator-directive-comment-before-directive-line-with-semicolon-at-end-kept]
[test: treemap/title/bare-title-directive-before-line-separator-directive-comment-before-row-kept]
[test: treemap/title/acctitle-directive-text-line-separator-directive-comment-before-row-kept]

その文字の後に閉じていないディレクティブがあり、
その後ろのテキストが語の文字で始まらず、U+2028 も U+2029 も含まないときは、
ディレクティブがテキストの残りを取るので、その文字で行を終えません。
`title T`、その文字、`%%{x`、空行、`"A":1` は、`title T %%{x`、空行、
`"A":1` と印字します。
後ろに語があるときは、ディレクティブはその語を引数として、
その後ろの空白とともに取り込みます。
それ以外のテキストを U+2028 か U+2029 が止めるときは、
ディレクティブはその文字を空白として取り込みます。
どちらでも、その後ろのテキストはタイトルの行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
そのため、mermaid.js はその文字の前後の空白をタイトルに残し、
その行は書かれたまま残ります。
`"A":1` の前に `y` があると、タイトルは `T`、空白、その文字、空白、
`"A":1` になります。

[test: treemap/title/title-text-line-separator-unclosed-directive-joins-rest]
[test: treemap/title/title-text-line-separator-unclosed-directive-word-kept]
[test: treemap title: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: treemap title: U+2029 after the free-text argument of a directive that is not closed, before two lines]

空の title の次のコメント行は次の文にそろえ、title の値にはしません。
このコメントは [規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier はコメント行を周りの文と同じ段に印字し、
`if (a) { … }` の中の `// before child` と `b();` を 1 段下げます。

[fixture: treemap/title/empty-next-comment]

字下げして書かれていない title は行頭に置いて印字し、
その下の行は 1 段深いままにします。
行頭から始まる title はそのまま行頭に置き、
ヘッダーと同じ行に続く title（`treemaptitle T`）は次の行の行頭に移します。
ヘッダーとの行の分離は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
[ER 図](./er.ja.md#1-行に-1-文)と
[Gantt チャート](./gantt.ja.md#1-行に-1-文)も、
ヘッダーと同じ行に書かれた文を自分の行に印字します。
treemap で対象にする最も古い版は、字下げされた title、`accTitle`、
`accDescr` を拒否します。
対象にするほかの版は、行頭の同じ文も 1 段深い同じ文も受け付け、同じに描きます。
そのため、1 段深く印字すると最も古い版が拒否するテキストになります。
詳しくは
[treemap の親子と作者の値](./compatibility.ja.md#treemap-の親子と作者の値) と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
その title の前のコメント行は title にそろえます。
書かれた時点で字下げされた title は、最も古い版が書かれたままでも拒否するので、
ほかの文と同じく 1 段深く印字します。

[fixture: treemap/header/common]
[fixture: treemap/title/after-header-spaced-line-start]
[fixture: treemap/title/padding]

[fixture: treemap/title/empty-next-comment]

[fixture: treemap/title/empty-next-directive]

[fixture: treemap/title/whitespace]

[fixture: treemap/title/quotes]

[fixture: treemap/title/line-start-kept]

[fixture: treemap/title/line-start-after-row-kept]

[fixture: treemap/title/line-start-tab-rows-kept]

[fixture: treemap/title/line-start-comment-aligned]

[fixture: treemap/title/indented-at-body-step]

入力（エスケープ表記）: `"treemap\ntitle\t  Topic  words \t\n\"AfterTitle\":3"`

出力
([title/padding-output.mmd](../tests/fixtures/treemap/title/padding-output.mmd)):

```mmd
treemap
title Topic words
  "AfterTitle": 3
```

### Accessibility lines

共有の `accTitle: value` と `accDescr: value` の配置を使います。
コロンをキーワードに付け、両端の空白を除いた非空値の前を空白 1 個にし、
空値はコロンで終えます。
内側の文字を保ちますが、
`accDescr:` の値の中の空白とタブの連なりは空白 1 つで印字します。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
`accTitle:` の値の中の連なりも空白 1 つにしますが、
単独のタブはツールチップに出るので残します。

[fixture: treemap/accessibility-lines/acc-title-single-tab-kept]

コロン後の波括弧は行の文字として残します。
同じ読みのこの外側の空白は、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについて与える、キーのコロンの形と、行末に空白とタブを置かない形です。
注釈の境界を保ち、次行の値を連結しません。
アクセシビリティの値は改行文字か最初の `%%` で終わるので、
次行の文は値に含まれません。
mermaid.js は `accTitle:` の次の行を、空の題と独立した leaf として読みます。
leaf を値につなぐと、アクセシビリティのテキストが変わるので、
行の境界を保ちます。
値のテキストの後にディレクティブだけが続くときは、
それぞれの前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後の空白とタブを除いて印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それぞれの前の空白 1 つを与えます。
Prettier は JavaScript の `x = 1  /* a */  /* b */` を、
コメントのそれぞれの前に空白 1 つを置いて印字します。

[corpus fixture: treemap/common-acctitle-next-statement]

[fixture: accessibility-lines/acc-directives-end-blanks-dropped]

`accTitle` と `accDescr` の文は title と同じ位置に置きます。
字下げして書かれていなければ行頭に置いて印字し、
字下げして書かれていれば 1 段深く印字します。
この 1 段は[規則 1](./printed-form.ja.md#1-記号の横の空白)の段です。
ブロックの中の行をヘッダーより 1 段深く置く、
Prettier がブロックの中の行を印字する形です。
詳しくは [タイトル](#title) を参照してください。

[fixture: treemap/accessibility-lines/title-padding]

[fixture: treemap/accessibility-lines/description-padding]

[fixture: treemap/accessibility-lines/title-empty]

[fixture: treemap/accessibility-lines/description-empty]

[fixture: treemap/accessibility-lines/colon-braces]

[fixture: treemap/accessibility-lines/title-line-start-kept]

[fixture: treemap/accessibility-lines/description-line-start-kept]

[fixture: treemap/accessibility-lines/title-indented-at-body-step]

[fixture: treemap/accessibility-lines/description-indented-at-body-step]

[fixture: treemap/accessibility-lines/title-glued-after-header]

[fixture: treemap/accessibility-lines/trivia]

[test: treemap/accessibility-lines/unicode-edges]

入力（エスケープ表記）: `"treemap\naccTitle \t: \t Access  words \t"`

出力
([accessibility-lines/title-padding-output.mmd](../tests/fixtures/treemap/accessibility-lines/title-padding-output.mmd)):

```mmd
treemap
accTitle: Access words
```

### Description blocks

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
波括弧を残すブロックは、`accDescr` と `{` の間を、
元が接していても空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについてこれを与えます。
Prettier は `class A{}` を `class A {}` と印字します。
空白だけの中身は `{}` にします。
囲む文字がないときは余白が不要なためです。
開始記号前の普通の空白は詰めます。
コメントやディレクティブの中身とコメントの境界、内部の空行は保ちます。
同じ行で `accDescr` と `{` の間にあるディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
本文行は`{` のある行より 1 段深くそろえます。
Mermaid が説明から LF 後の字下げを除くためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
規則 1 は、テキストの行の間の改行を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
本文も設定の字下げを使い、タブと幅 0 の正の最小段幅も同じです。
別行の開始記号は、前に独立した行にあるコメントかディレクティブにそろえます。
`accDescr` の行にディレクティブがあるときは、`{` を文より 1 段内側に置きます。
独立した行の `}` は `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この深さを与えます。
閉じる行を `{` のある行と同じ段に置く形で、
Prettier がブロックを閉じる行を印字する形です。
`{` のある行は、`accDescr` の行か、`{` が置かれた後の行です。
後の行がディレクティブで始まるときは、独立した行のディレクティブと同じく、
文より 1 段内側に置きます。
`{` の前に、コメントかディレクティブが独立した行にあるときは、
`{` の行をそのコメントやディレクティブと同じ段に置きます。
その段は、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)が与えます。
最初の `}` がブロックを閉じます。
字下げして書かれていないブロックは行頭に置いて印字し、
本文はその 1 段内側に置きます。
詳しくは [タイトル](#title) を参照してください。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: treemap/description-blocks/empty-block-directive-braces]
[fixture: treemap/description-blocks/blank-lines-at-the-ends-dropped]
[fixture: treemap/description-blocks/brace-on-a-later-line]
[fixture: treemap/description-blocks/brace-on-a-later-line-comment-only]
[fixture: treemap/description-blocks/directive-before-the-brace]
[fixture: treemap/description-blocks/directive-starts-brace-line]

[fixture: treemap/description-blocks/block-touching-with-text-fixed]
[fixture: treemap/description-blocks/empty]

[fixture: treemap/description-blocks/touching]

[fixture: treemap/description-blocks/spaced]

[fixture: treemap/description-blocks/left-touching]

[fixture: treemap/description-blocks/right-touching]

[fixture: treemap/description-blocks/continuation]
[fixture: treemap/description-blocks/blank-line-run-collapsed]

[fixture: treemap/description-blocks/body-tabs]

[fixture: treemap/description-blocks/opener-newline]

[fixture: treemap/description-blocks/directive-only]

[fixture: treemap/description-blocks/comment-only]

[fixture: treemap/description-blocks/opener-comment]

[fixture: treemap/description-blocks/opener-directive]

[fixture: treemap/description-blocks/line-start-kept]

[fixture: treemap/description-blocks/indented-at-body-step]

[fixture: treemap/description-blocks/spaced-after-header-line-start]

[corpus fixture: treemap/common-block-first-close]

[test: treemap/description-blocks/unicode-empty]

[test: treemap/description-blocks/unicode-opener]

入力（エスケープ表記）:
`"treemap\naccDescr  {\n  first\n\n    second\n}\n\"AfterDescription\":3"`

出力
([description-blocks/continuation-output.mmd](../tests/fixtures/treemap/description-blocks/continuation-output.mmd)):

```mmd
treemap
accDescr {
  first

  second
}
  "AfterDescription": 3
```

説明ブロック（`accDescr { … }`）のテキストの行は、空白で終わることがあります。
テキストの行の行末の空白文字は、U+2028 と U+2029 のほかは落とします。
空白とタブを落とすのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の表の「行の終わり」の行が、
与える形です。
フォームフィードや no-break space のような文字は、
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
同じ行ではほかのディレクティブかブロックの `}` しか続かないとき、その前の、
上で落とす空白文字の連なりは空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
行の何かの後ろのコメントの前に空白 1 つを置くのと同じです。
U+2028 と U+2029 はテキストの行を終わらせないので、本文の途中にあるものは、
同じ行でその前にある本文との間の空白とタブとともに、書かれたまま残ります。
U+2028 か U+2029 の後のコメント行が前の行につなげる本文の行は、
行末の空白文字を残します。
ただし、独立した行の `}` まで空白しか続かないところは除きます。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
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
その `;` の行の `}` まで空白とディレクティブしか続かないところでは、
`;` の前の空白を印字しません。
ただし、空白とディレクティブだけを挟んで前にもう 1 つの `;` があるときと、
その `;` の後に U+2028 か U+2029 があるときと、
`;` とその後のディレクティブの間に空白とタブ以外の空白文字があるときは、
ブロックを書かれたまま残します。
また、`}` の行に、行の規則が無視する `;` があり、
その前に空白とディレクティブだけを挟んでもう 1 つの `;` があるときも、
ブロックを書かれたまま残します。
ブロックを書かれたまま残さず、`}` の前の空白に U+2028 も U+2029 もないとき、
`}` の前には、ソースで `}` の前に空白があれば空白を 1 つ入れ、
なければ入れません。

[test: accessibility blocks: treemap runs before an ignored semicolon that text follows]
[test: accessibility blocks: treemap runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: treemap runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: treemap no-break space before a comment line is left out]
[test: accessibility blocks: treemap no-break space before a directive line after text is left out]
[test: accessibility blocks: treemap no-break space in a block printed with the colon is left out]
[test: accessibility blocks: treemap no-break space on the line of the brace before a comment line]
[fixture: description-blocks/block-run-before-ignored-semicolon]
[fixture: description-blocks/block-trailing-whitespace]
[fixture: description-blocks/block-trailing-tab]
[fixture: description-blocks/block-trailing-before-comment-line]
[fixture: description-blocks/block-trailing-before-directive-line]
[fixture: description-blocks/block-trailing-before-closed-directive]
[fixture: description-blocks/block-trailing-semicolon]
[fixture: description-blocks/block-trailing-text-on-brace-line]
[test: accessibility blocks: treemap no-break-space-at-line-ends]
[test: accessibility blocks: treemap line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: treemap line-separator-after-the-opening-brace]
[test: accessibility blocks: treemap no-break-space-before-brace-one-space]
[test: accessibility blocks: treemap whitespace-before-line-separators-kept]
[test: accessibility blocks: treemap whitespace-at-the-end-of-the-text]
[test: accessibility blocks: treemap line joined by a comment line keeps its spaces]
[test: accessibility blocks: treemap line joined by a comment line before the brace]

### Long lines

行は折り返さないので、`printWidth` によって名前を折り返しません。
詳しくは
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形)を参照してください。
数も、改行を足すとmermaid.js が拒否するので折り返しません。
style は折り返しません。
共通値も、改行を足すとmermaid.js が拒否するので折り返しません。
作者が値に書いた改行も、整形の折返しとはみなさず保ちます。

[fixture: treemap/long-lines/name-and-number]

[fixture: treemap/long-lines/style-and-title]

入力（エスケープ表記）:
`"treemap\n\"A deliberately long name preserves every word and its internal spaces\":12345678901234567890"`

設定: `{"printWidth":20}`

出力
([long-lines/name-and-number-output.mmd](../tests/fixtures/treemap/long-lines/name-and-number-output.mmd)):

```mmd
treemap
  "A deliberately long name preserves every word and its internal spaces": 12345678901234567890
```

### Component newlines

注釈のない leaf の名前、区切り、数と、selector の部品の間の改行を、
普通の空白へ詰めます。
これらの部品の境界には同じ読みの配置があるためです。
コメントやディレクティブがある隙間と必要な改行は保ちます。
図種固有のコメントの後の selector は、その前の LF を除くと、
図が変わるので保ちます。
別行の selector の印と名前は第 1 列に置きます。
そこに空白やタブがあると拒否されるためです。
leaf の区切りと数の継続行は文にそろえます。
ただし図種固有のコメントの前の隙間が既に字下げの連なりを持つなら、
二つ目の連なりは足しません。
これらの部品の隙間内のコメント行は、[Comments](#comments) のとおり、
文の桁に置きます。
そこで行を占めるディレクティブ、`%%` だけの行、
ディレクティブではない `%%{` の行は、
[スタイルの隙間](#style-gaps) の class style 区切りを除き、第 1 列に置きます。
字下げした `%%` だけの行は、対象にするどの版でも拒否されます。
ディレクティブを第 1 列に置くのは、mermaid.js がディレクティブだけを取り除き、
その前の空白やタブは残すからです。
文と部品を字下げして印字する形では、ディレクティブも字下げすると、
部品の間に空白だけの行が残り、対象にするどの版でも拒否されます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
文の間のコメントは [Comments](#comments) に従います。

[corpus fixture: treemap/comment-value-selector-gap]

[fixture: treemap/component-newlines/leaf]

[fixture: treemap/component-newlines/leaf-comment]

[fixture: treemap/component-newlines/selector-comment]

[fixture: treemap/component-newlines/selector-directive]

[fixture: treemap/component-newlines/number-comment]

[fixture: treemap/component-newlines/leaf-inline-space]

[fixture: treemap/comments/between-components]
[fixture: treemap/comments/between-components-after-a-directive]
[fixture: treemap/comments/between-components-percent-lines]

[corpus fixture: treemap/comment-leaf-separator-indent]

入力（エスケープ表記）: `"treemap\n\"Selector\":2%% gap\n:::zz"`

出力
([component-newlines/selector-comment-output.mmd](../tests/fixtures/treemap/component-newlines/selector-comment-output.mmd)):

```mmd
treemap
  "Selector": 2%% gap
:::zz
```

### Comments

独立したコメント行は次の文の桁にそろえ、末尾では最後の文の桁にそろえます。
どの文に関係するかを示すためです。
元のコメントが次の文より浅くても深くても同じで、
字下げが浅くなる行の前にも適用します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、文の間のコメント行を、
見出しより設定の 1 段深く置きます。
Prettier は、ブロックの中の行を、何を持つ行でも同じ段に印字します。
子の前のコメント行と、最後の文が子のときの末尾のコメント行は、
その子にそろえます。
子は字下げが親子を決めるので深く立ちます。
このコメントは [規則 1](./printed-form.ja.md#1-記号の横の空白)の、
ブロックの中の行の形に従います。
Prettier は `if (a) { … }` の中の `// before child` と `b();`
を同じ段に下げます。
子を深い桁に置くのは、親子を保つためです。

[fixture: treemap/comments/aligned-depths]
[fixture: treemap/comments/standalone] [fixture: treemap/comments/aligned-final]

`%% text`、`%%!`、`%%!x`、`%%%`、`%% {x}` は、そろえるコメント行です。
`%%` の後が空白とタブだけの行は、後に何もない `%%` と同じく 1 列目に印字します。
連続するコメント行は、空行を挟んでも同じ桁にそろえます。
これは [規則 1](./printed-form.ja.md#1-記号の横の空白)の、
ブロックの中の行の形に従います。
Prettier は `if (a) { … }` の中のコメントと文を、
空行を挟んでも同じ段に下げます。

行でディレクティブだけに続き、
行末の空白とタブを除いても mermaid.js がコメント行として取り除くコメントは、
見出しにも section や leaf にも接しないので、
`%%{x}%% %% c` のように前に空白 1 つを置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
行で何かの後に来るコメントの前に空白 1 つを与え、mermaid.js はディレクティブ、
空白、コメントをまとめて取り除きます。
ディレクティブを除いて読んだ `%%` のうち、後に `{` が続くものと、
行末の空白とタブを除くと後に何もないものは、
mermaid.js がコメント行として取り除きません。
空白の後ろに置くと拒否するので、接して印字します。

[fixture: treemap/comments/after-a-directive-on-its-line]
[fixture: treemap/comments/bare-mark-after-a-directive-kept]
[fixture: treemap/comments/brace-after-a-mark-after-a-directive-kept]

見出しや section、leaf の行のコメントは、後にそのような行が続くときも、
接して印字します。

[fixture: treemap/comments/line-comment-before-a-directive-comment-line]

[fixture: treemap/comments/aligned-forms]
[fixture: treemap/comments/aligned-blank-lines]

文と同じ設定の字下げを使い、タブと `tabWidth` 0 での正の最小幅にも従います。
コメントは
[規則 1](./printed-form.ja.md#1-記号の横の空白)の文の字下げに従います。
Prettier は `if (a) { … }` の中で、
`// before child` と `b();` を同じ段に下げます。
正の最小幅は親子を保ちます。
`"TabsChild"` を字下げなしで書くと独立した根になり、対象にするどの版でも、
`"TabsRoot"` の子として描かれるものと異なる図になります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: treemap/comments/aligned-tabs]
[fixture: treemap/comments/aligned-zero]

見出しの前のコメントと、文のない本文のコメントは第 1 列に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: treemap/prefix/comment] [fixture: treemap/comments/only-comments]

文の間では、`%%` だけの行、ディレクティブではない `%%{` 始まりの行、
独立したディレクティブを第 1 列に置きます。
末尾のこの混在した並びで最後の単独ディレクティブを字下げすると、
対象にするどの版でも拒否されるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
混在する列と末尾でも、この区別を保ちます。

[fixture: treemap/comments/native-bare]
[fixture: treemap/comments/native-nonword]
[fixture: treemap/comments/unclosed-directive]
[fixture: treemap/comments/mixed-directives]
[fixture: treemap/comments/native-final]

文の内部の隙間は [部品の間の改行](#component-newlines) と
[スタイルの隙間](#style-gaps) に従います。
空の説明ブロックやセミコロンで保護された title の前後でも、
コメント行は次の文にそろえます。
これらのコメントは [規則 1](./printed-form.ja.md#1-記号の横の空白)の、
ブロックの中の行の形に従います。
Prettier は `if (a) { … }` の中のコメントと周りの文を同じ段に下げます。

[fixture: treemap/comments/aligned-empty-description]
[fixture: treemap/comments/aligned-protected-title]

`title`、`accTitle:`、`accDescr:` の行のテキストに接するコメントの前にも、
空白 1 つを置きます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字する形です。
`:` の行に印字する説明ブロックに接するコメントにも、
同じように置きます（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。
ほかの場所の接するコメントは接したまま残します。
mermaid.js がそこの空白をインデントとして読むためです。
そのため、波かっこのまま残る説明ブロックの `}` の後のコメントは、
書かれたテキストに空白があっても、`}` に接して印字します。

[fixture: treemap/comments/kept-empty-block-comment-at-end-kept]
[fixture: treemap/comments/kept-empty-block-comment-before-row-kept]
[fixture: treemap/comments/kept-lines-block-comment-at-end-kept]
[fixture: treemap/comments/kept-lines-block-comment-before-row-kept]
[fixture: treemap/comments/kept-commented-block-comment-at-end-kept]
[fixture: treemap/comments/kept-commented-block-comment-before-row-kept]
[fixture: treemap/comments/kept-block-spaced-comment-joined]
[fixture: treemap/comments/semicolon-block-line-comment-spaced]

行内のコメントは同じ行に残し、内容、印、順序、所有位置を保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
コメント行の末尾の空白とタブは落とします。
ただし、後に何もない `%%` の後の空白は、
[`%%` だけの行](./compatibility.ja.md#-だけの行)が挙げる場合に残します。
行内のコメント前の空白が次行の字下げなら、次行へ移します。
その結果コメントが直前の token に接しても、親子を保ちます。
コメントの前の空白も字下げになるからです。
mermaid.js は行の末尾の空白とタブを次の行の字下げとして読みます（仕様の
[見出しと字下げ](../../spec/docs/diagrams/treemap.ja.md#見出しと字下げ)）。
そのため、次の行の字下げが 2 つになるか、
どの行も使わない字下げでテキストが終わり、対象にする版はどれもそれを拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
共通コメント領域とともに消えた空白を復元せず、AST の親子を使います。
図種固有のコメント内の LS と PS は内容として保ちます。
mermaid.js は、図種固有のコメント内の U+2028 と U+2029 の後のテキストを、
コメントの一部として読みます。
U+2028 か U+2029 を LF に変えると、そのテキストが図の構文として読まれ、
図が変わります。

[corpus fixture: treemap/comment-ls] [corpus fixture: treemap/comment-ps]

[test: treemap/comments/standalone-ls] [test: treemap/comments/standalone-ps]
[fixture: treemap/comments/standalone]

[fixture: treemap/comments/native-bare]

[fixture: treemap/comments/native-nonword]

[fixture: treemap/comments/carried-space]

[fixture: treemap/comments/carried-tab]

[fixture: treemap/comments/removed-indent]

[fixture: treemap/comments/header-inline]

[fixture: treemap/comments/tail]

[test: treemap/comments/native-ls-ps]

入力（エスケープ表記）:
`"treemap\n\"Top\"\n%% before child\n    \"Tip\":2\n%% final comment"`

出力
([comments/standalone-output.mmd](../tests/fixtures/treemap/comments/standalone-output.mmd)):

```mmd
treemap
  "Top"
    %% before child
    "Tip": 2
    %% final comment
```

### Directives

大域的なディレクティブの全文、順序、部品や値の所有位置を保ちます。
同じ設定を指定する 2 つの `init` ディレクティブを入れ替えると、図が変わります。
独立ディレクティブは、[スタイルの隙間](#style-gaps) を除き第 1 列に置きます。
除去後に余分な字下げの連なりを残さないためです。
行頭の単位の中では、ディレクティブ前後の空白とタブを合計します。
閉じたディレクティブの後ろには、後ろのものに接していたときも、
字下げの 1 文字を置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロックコメントの横に空白 1 つを与えるのと同じです。
字下げにこれらの文字が収まらないときは、最後の隙間から順に縮め、
残りを最初のディレクティブの前に置きます。
前の行から渡る単位は、代わりに一度だけ次行へ移します。
class キーワードと名前の必須空白を保ち、ディレクティブで代用しません。
mermaid.js は、
ディレクティブを除いた後の `classDef` と class 名の間に空白を必要とします。
ディレクティブは区切りの空白を補わないので、その前後の隙間を両方除くと、
拒否される `classDefzz` の形になります。
そのため、少なくとも空白 1 文字を残します。

閉じていないディレクティブは引数の後の空白を改行も含めて取り込むため、
次の行はディレクティブと同じ行に続きます。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
つながった行はすべて、最初の行の前の字下げを基準に読まれます。
`"A" %%{x: w`、改行、`  "B": 1` は `B` を `A` の子にし、
`A` を空白 2 つで字下げすると、
対象にする版の mermaid.js のすべてで `B` はその兄弟になります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
そのような行を含む本文は、保持する行が行の境界を拘束する場合と同じく、
書かれたまま印字します（[セミコロン](#semicolons)を参照）。
ただし、語の引数の後の行末の空白は落とします。
二つの行を 1 行に書き、その間に閉じていないディレクティブがある場合も同じです。
ディレクティブが引数の後の空白、つまり二つ目の行の字下げを取り込むためです。
`accDescr:` の行になる説明ブロックと、同じ行のその後の文も、
間の最後のディレクティブが閉じていなければ、同じ行に残します。
整形ツールはその文の前で行を分けることになり、
ディレクティブがその改行を取り込みます。
`accDescr:` の行は行末まで読まれるので、その文が説明の一部になります。
ブロックは波括弧を保ち、文が行のときは本体を書かれたまま出力します。

[fixture: treemap/directives/unclosed-directive-joins-rows-kept]
[fixture: treemap/directives/unclosed-directive-between-rows-kept]
[fixture: treemap/directives/unclosed-directive-child-kept]
[fixture: treemap/directives/unclosed-directive-after-a-description-block-kept]
[fixture: treemap/directives/unclosed-directive-after-a-description-block-before-a-title-kept]
[fixture: treemap/directives/unclosed-directive-after-a-block-over-lines-kept]
[fixture: treemap/directives/unclosed-directive-after-a-block-with-two-lines-of-text]
[fixture: treemap/directives/closed-directive-after-an-unclosed-one-after-a-block]

`useTabs` のときは、補う字下げをタブで印字し、
ディレクティブの後ろの空白 1 文字は、コメントの横と同じく空白にします。
ディレクティブの前後の空白は一つの字下げ単位で、
その各文字は種類を問わず一つと数えるので（[タブ](#tabs) を参照）、
深さは変わりません。

[fixture: treemap/header/directive-before-a-moved-verbatim-section-use-tabs]
[fixture: treemap/directives/leading-use-tabs]
[fixture: treemap/directives/leading]

[fixture: treemap/directives/shortened]

[fixture: treemap/directives/multiple]

[fixture: treemap/directives/unclosed-directive-after-a-touching-one-spaced]

[fixture: treemap/directives/multiline]

[fixture: treemap/directives/standalone]

[fixture: treemap/directives/carried]

[fixture: treemap/directives/name]

[fixture: treemap/directives/class-gap]

[fixture: treemap/directives/style]

[fixture: treemap/directives/selector]

ヘッダーの行に残る `title` や説明ブロックと、
その前のディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: treemap/directives/before-header-line-description-block-spaced]
[fixture: treemap/directives/before-header-line-title-spaced]

入力（エスケープ表記）: `"treemap\n\"Top\"\n %%{wrap}%% \"Tip\":2"`

出力
([directives/leading-output.mmd](../tests/fixtures/treemap/directives/leading-output.mmd)):

```mmd
treemap
  "Top"
   %%{wrap}%% "Tip": 2
```

### Prefix

見出し前の普通のコメント、ディレクティブ、空行は共有の最上位配置を使います。
検出の 2 回目の走査で残った単行の `%` 形式は、`Comment` として、
内部の大域的なディレクティブを一度だけ印字します。
フロントマターに昇格させる図種の文法が読み飛ばす YAML はありません。
読めない retained YAML は拒否のままです。

[fixture: treemap/prefix/comment]

[fixture: treemap/prefix/second-scan]

[corpus fixture: treemap/bare-line-space]

[corpus fixture: treemap/detect-retained-bare-lf-control]

[corpus fixture: treemap/retained-yaml-no-bare]

入力（エスケープ表記）: `"\n  %% leading note\ntreemap\n\"Prefix\":2"`

出力
([prefix/comment-output.mmd](../tests/fixtures/treemap/prefix/comment-output.mmd)):

```mmd
%% leading note
treemap
  "Prefix": 2
```

### Blank lines

普通の空行は最大 1 行とし、文書と本文の端の普通の空行を除きます。
文の間の空きを一定の範囲にそろえるためです。
Prettier は、空行の連続を 1 行にし、
ブロックとファイルの先頭と末尾の空行を取り除いて印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空行の形を与えます。
空白だけの行が意味のある字下げなら、先に次の行へ移します。
名前、説明、ディレクティブ、共通コメント領域が所有する空行は保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
引用符で囲んだ名前の中の空行は保ちます。

[corpus fixture: treemap/lex-string-multiline]
[fixture: treemap/blank-lines/directive-star-interior-moved]

コメント行と次の文の間に空行があっても、コメントをそろえる桁は変わりません。

[fixture: treemap/blank-lines/comments]
[fixture: treemap/comments/aligned-blank-lines]
[fixture: treemap/blank-lines/ordinary]

[fixture: treemap/blank-lines/comments]

[fixture: treemap/blank-lines/indent-run]

[fixture: treemap/blank-lines/name-interior]

入力（エスケープ表記）: `"treemap\n\n\"Top\"\n\n\n \"Tip\":2\n\n"`

出力
([blank-lines/ordinary-output.mmd](../tests/fixtures/treemap/blank-lines/ordinary-output.mmd)):

```mmd
treemap
  "Top"

    "Tip": 2
```

### Trailing whitespace

全行の末尾を一括で削らず、所有者で決めます。
名前とディレクティブの末尾は保ち、コメントは [Comments](#comments) に従います。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
style の末尾の空白は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末の空白とタブを落とすので、
落とします。
Prettier は `a = 1;   ` を `a = 1;` と印字します。
複数行の名前は、行末の空白を保ちます。
共通の行値は共有の外端除去を使います。
構造の文字の後の連なりは次行の字下げになりうるので、
その場合は一度だけ次行へ移します。
mermaid.js はこの連なりを次の行の字下げに数えるので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
その行を親の 1 段下に印字します。
Prettier が `if (a) { … }` の中の文を 1 段下げて印字するのと同じです。
作者の値と親子の情報を分けて保つためです。
fixture の意味のある行末空白は、コードブロックでは正確に表示できません。

[corpus fixture: treemap/lex-string-multiline]
[fixture: treemap/trailing-whitespace/directive-star-interior-moved]

[fixture: treemap/trailing-whitespace/comment-content]

[fixture: treemap/trailing-whitespace/directive-content]

[fixture: treemap/trailing-whitespace/string-content]

[fixture: treemap/trailing-whitespace/style-content]

[fixture: treemap/styles/trailing]

### Line terminators and unicode

共有の呼び出し側の行末処理を使います。
値の中も含め、物理 CR と CRLF は印字処理に LF として届き、
出力は `endOfLine` に従います。
CR と CRLF は、Prettier がプラグインの読む前に LF に変えます。
出力する改行は、`endOfLine` の設定が選びます。
詳しくは [kanban](./kanban.ja.md#改行) を参照してください。
値に属する LS、PS、NBSP、BOM は保ちます。
図種固有のコメントは LS と PS では終わりません。
普通の共通値の外端は共通 Unicode 空白を除き、
class の区切りもその空白を許します。
Unicode の行の字下げを追加する規則ではありません。
先頭 BOM の呼び出し側による除去と復元には、
共有のフロントマターの制限があります。

[test: treemap/line-terminators-and-unicode/cr-structure]

[test: treemap/line-terminators-and-unicode/crlf-values]

[test: treemap/line-terminators-and-unicode/unicode-values]

[test: treemap/line-terminators-and-unicode/frontmatter-cr]

[test: treemap/line-terminators-and-unicode/leading-bom]

[test: treemap/line-terminators-and-unicode/output-crlf]

[test: treemap/line-terminators-and-unicode/output-cr]

### Frontmatter yaml

安全な実際の先頭フロントマターだけを、共有の保護条件付き YAML 整形へ渡します。
安全な先頭フロントマターは、
[フロントマター](./compatibility.ja.md#フロントマター)にあるとおり、
Prettier の YAML 整形を使います。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
キーのコロンの前には空白を置かず、後には空白 1 つを置きます。
名前と値を持つ波括弧の内側にも、空白 1 つを置きます。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。
不正 YAML、HTML 引用符の危険や、整形で囲みの区切りになる本文は原文を保ちます。
フロントマター行 `title: "<a b=\"c\">"` を保つのは、
対象にする版の mermaid.js はすべて、`title: '<a b="c">'` を拒否するためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
YAML の入れ子と複数行のスカラー値は、`tabWidth` 0 でも空白 1 つ以上にします。
字下げが 0 だと、mermaid.js は複数行のスカラー値を拒否し、
入れ子の `config` の値が入れ子でなくなると別の図を描きます。
詳しくは [フロントマター](./compatibility.ja.md#フロントマター)
を参照してください。
前処理と値を守りながら、安全な YAML の空白をそろえるためです。

[fixture: treemap/frontmatter-yaml/safe]

[fixture: treemap/frontmatter-yaml/zero]

[fixture: treemap/frontmatter-yaml/indented-delimiters]

[fixture: treemap/frontmatter-yaml/html-guard]

[fixture: treemap/frontmatter-yaml/malformed]

[fixture: treemap/frontmatter-yaml/closing-padding]

[fixture: treemap/frontmatter-yaml/delimiter-guard]

[fixture: treemap/frontmatter-yaml/title-reset]

[corpus fixture: treemap/div-frontmatter-invalid]

入力（エスケープ表記）:
`"---\ntitle: |\n  First\n  Second\nconfig: {treemap: {padding: 3}}\n---\ntreemap\n\"YamlZero\":2"`

設定: `{"tabWidth":0}`

出力
([frontmatter-yaml/zero-output.mmd](../tests/fixtures/treemap/frontmatter-yaml/zero-output.mmd)):

```mmd
---
title: |
 First
 Second
config: { treemap: { padding: 3 } }
---
treemap
 "YamlZero": 2
```

### Source order

本文の全出現と兄弟、根の順を保ちます。
空や重複した名と section、未使用や再定義された class、前方や未解決の selector、
共通の空代入も残します。
class の蓄積、リセット、順序、親子を変えうるため、sort、統合、削除はしません。
同じ class の同じ性質を指定する 2 つの `classDef` を入れ替えると、
図が変わります。
2 つの `title` 行を入れ替えると、図が変わります。
2 つの `accTitle` 行、2 つの `accDescr` 行、
または 2 つの `accDescr` ブロックを入れ替えると、
アクセシブルなテキストが変わります。
正規化した Db から再構築せず、作者の構文を印字します。

[fixture: treemap/source-order/repetitions]

[fixture: treemap/source-order/same-property-class-definitions]

[fixture: treemap/source-order/names-and-selectors]

[fixture: treemap/source-order/empty-assignments]

[corpus fixture: treemap/db-duplicate-names]

[corpus fixture: treemap/db-class-unused]

入力（エスケープ表記）:
`"treemap\n\"Top\"\n \"Right\":2\n \"Left\":1\nclassDef zz color:red;\nclassDef zz fill:blue;\ntitle Earlier\ntitle"`

出力
([source-order/repetitions-output.mmd](../tests/fixtures/treemap/source-order/repetitions-output.mmd)):

```mmd
treemap
  "Top"
    "Right": 2
    "Left": 1
  classDef zz color: red
  classDef zz fill: blue
title Earlier
title
```

### Final newline

普通の受理入力は、設定の改行 1 個で終えます。
空本文、行、共通文、閉じたブロック、コメントも同じです。
共有のファイル境界の選択にそろえるためです。
Prettier は、ファイルを改行 1 つで終え、その前に空行を置かないので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この最後の改行を与えます。
値の末尾は所有する文字として残します。
保護された本文の末尾は、元の終わり方を優先します。
EOF まで届く未完の大域的なディレクティブの後にも、最後の改行を足します。
拒否される未使用の字下げの連なりは修復しません。

末尾の独立したコメント行は最後の文にそろえます。
最後のコメントは [規則 1](./printed-form.ja.md#1-記号の横の空白)の、
ブロックの中の行の形に従います。
Prettier は `if (a) { … }` の中の `// last` を、その前の文と同じ段に下げます。

[fixture: treemap/final-newline/comment]
[fixture: treemap/comments/aligned-final] [fixture: treemap/final-newline/row]

[fixture: treemap/final-newline/common]

[fixture: treemap/final-newline/block]

[fixture: treemap/final-newline/comment]

[fixture: treemap/final-newline/open-directive]

入力（エスケープ表記）: `"treemap\n\"FinalComment\":2\n%% final"`

出力
([final-newline/comment-output.mmd](../tests/fixtures/treemap/final-newline/comment-output.mmd)):

```mmd
treemap
  "FinalComment": 2
  %% final
```

### Specified readings

既存の 6 つの指定読みを使います。
directive-as-token-boundary、ignored-semicolon-as-token-boundary、
html-tag-in-frontmatter、embedded-data-opaque、bare-percent-line-before-header、
c4-keyword-anywhere です。
単位の途中での分断は修復せず拒否し、フロントマターの HTML の影響を分離します。
埋め込みデータの内容は解釈せず、後の C4 語で選択図種を変えません。
埋め込みデータの内容を解釈しない比較で削る treemap
固有の受理設定キーはありません。
コーパスの受理入力は記録された指定 Db と比較します。
素の mermaid.js が拒否した場合、比較できる素の Db はありません。

[corpus fixture: treemap/directive-header-middle]

[corpus fixture: treemap/div-semicolon-number-atom]

[corpus fixture: treemap/div-html-frontmatter-reverse]

[corpus fixture: treemap/div-html-frontmatter-title-value]

[corpus fixture: treemap/div-html-frontmatter-style-value]

[corpus fixture: treemap/div-frontmatter-invalid]

[corpus fixture: treemap/bare-before-header-space]

[corpus fixture: treemap/c4-component-section]

[corpus fixture: treemap/tail-leaf-semicolon]

[test: treemap/specified-readings/bare-unicode]

### Markdown fences

外側の字下げを除いた図のテキストに同じ規則を適用します。
囲みの区切り、リスト、引用の外側の字下げは Markdown 側に任せます。
値の継続列に container の幅を足しません。
呼び出し側の出力と冪等性を、図のテキストの Db と別々に検査します。
呼び出し側は最後のコード行の余白を、style の末尾も含めて除きます。
試験した場合の読みは保ちますが、作者のバイトの保持にはこの制限があります。
拒否されたコードブロックは、呼び出し側のコードを変えない経路に任せます。

[corpus fixture: treemap/lex-string-multiline]

[test: treemap Markdown: top-level]

[test: treemap Markdown: list]

[test: treemap Markdown: quote]

[test: treemap Markdown: zero]

[test: treemap Markdown: tabs]

[test: treemap Markdown: carried-indent]

[test: treemap Markdown: directives-comments]

[test: treemap Markdown: glued-class]

[test: treemap Markdown: protected]

[test: treemap Markdown: description]

[test: treemap Markdown: frontmatter]

[test: treemap Markdown: final-style-padding]

[test: treemap Markdown: rejected]

入力:

````markdown
```mermaid
treemap"HostRoot"
 "HostChild":3
```
````

出力:

````markdown
```mermaid
treemap
  "HostRoot"
    "HostChild": 3
```
````
