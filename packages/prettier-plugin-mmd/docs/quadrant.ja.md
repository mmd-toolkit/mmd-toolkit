# 象限チャートの整形規則

英語版: [quadrant.md](./quadrant.md)

prettier-plugin-mmd が象限チャートをどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各規則でその条件を説明します。
象限チャートは、ヘッダーと、その後に続く文でできています。
XY チャートと違って、引用符なしのテキストの単語の間の空白は Db に入ります。
空白の連なりがなくても図は同じで、連なりは空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
規則が形を選ぶのは、テキストの周りのものです。
字下げ、キーワード、矢印、角括弧、コンマです。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### インデント

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、ヘッダーの後の文と、
その間のコメント行は、ヘッダーより 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
1 段は Prettier の `useTabs` と `tabWidth` の指定どおりで、既定は空白 2 つです。
入力に書かれた字下げは残しません。
行頭の空白は mermaid.js にとって何の意味も持たないので、字下げは構造だけで決め、
どのテキストも 1 つの形になります。
文法は文の字下げを禁じていません。
ヘッダーと、その前のコメント行は 1 列目に置きます。
1 列目のヘッダーは、字下げしたヘッダーより見つけやすくなります。

[fixture: indentation/statements-one-level-deeper]
[fixture: indentation/written-indentation-dropped]
[fixture: indentation/header-leading-whitespace]
[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]
[fixture: indentation/comment-lines-at-the-level-of-the-next-statement]
[fixture: indentation/comment-before-the-header-at-the-first-column]
[fixture: indentation/description-block-lines-kept]

入力
([indentation/statements-one-level-deeper-input.mmd](../tests/fixtures/quadrant/indentation/statements-one-level-deeper-input.mmd)):

```mmd
quadrantChart
title T
   x-axis L --> R
  quadrant-1 A
A: [0.3, 0.6]
classDef c1 color: #f00
```

出力
([indentation/statements-one-level-deeper-output.mmd](../tests/fixtures/quadrant/indentation/statements-one-level-deeper-output.mmd)):

```mmd
quadrantChart
  title T
  x-axis L --> R
  quadrant-1 A
  A: [0.3, 0.6]
  classDef c1 color: #f00
```

### 1 行 1 文

どの文も、自分の行に置きます。
mermaid.js は、`;` で区切らない限り、1 行の 2 つの文を拒否します。
ただし、ヘッダーの行でヘッダーの後に文を書けて、
文の後に空の説明ブロックを書けるので、それらは自分の行に移します。
1 行に 2 つの文があると読みにくいためです。
ほかの図も同じです（[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)を参照）。
`;` は、改行と同じに文を終わらせます。
文を別々の行に置けば、何も区切らなくなるので、落とします。
先頭にあるとき、続けて 2 つあるとき、最後にあるときも同じです。
[フローチャート](./flowchart.ja.md#セミコロン)と
[スイムレーン](./flowchart.ja.md#セミコロン)でも、
文を終える `;` と最上位で単独の `;` を落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: statements-one-per-line/header-then-axis]
[fixture: statements-one-per-line/header-then-title]
[fixture: statements-one-per-line/header-then-point]
[fixture: statements-one-per-line/header-glued-point]
[fixture: statements-one-per-line/semicolon-between-statements-dropped]
[fixture: statements-one-per-line/semicolons-at-the-start-twice-and-at-the-end-dropped]
[fixture: statements-one-per-line/semicolon-after-the-header-dropped]
[fixture: statements-one-per-line/semicolon-line-alone-dropped]
[fixture: statements-one-per-line/description-block-then-statement]
[fixture: statements-one-per-line/empty-description-block-then-axis]
[fixture: statements-one-per-line/point-then-empty-description-block]
[fixture: statements-one-per-line/text-then-empty-description-block]
[fixture: statements-one-per-line/empty-description-block-after-the-header]
[fixture: directives/directive-after-the-header-then-statement]
[fixture: directives/directive-between-two-statements-moves-with-the-next]

title、アクセシビリティのテキスト、説明ブロックの中の `;` は、
テキストの文字なので残ります。
`title T; quadrant-1 A` は 1 つの title で、その `;` を除くと、図が変わります。
`title T accDescr {}` のように title の中にある空の説明ブロックは、
title の一部で、title と一緒に残ります。
そのブロックを独立した行へ移すと、図が変わります。

[fixture: statements-one-per-line/semicolon-in-a-title-is-text]
[fixture: statements-one-per-line/semicolon-in-an-accessibility-text-is-text]
[fixture: statements-one-per-line/empty-description-block-in-a-title-stays]

文字列の中の `;` のように、閉じたディレクティブの外にあって残り、
文を区切らない `;` がある行は、文と `;` をそのままその行に残します。
`x-axis "a;"; y-axis b` がそうです。
ただし、説明ブロックの所で分ける場合は別です（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。

[fixture: statements-one-per-line/semicolon-line-kept]
[fixture: statements-one-per-line/semicolon-inside-a-directive-beside-a-separator-split]

mermaid.js の行の規則が読む `;` がある行では、文を動かしません。
行の規則は、`style` か `classDef`、その後の `:`、その後の、
`:` との間に空白のない `#`、その後の `;` を持つ行の、最後の `;` を取り除きます。
そのような行から文を動かしたり、`;` を落としたりすると、
どの `;` が最後かが変わり、テキストも変わります。
`x-axis style; title a:#b;c` は、文を別々の行に置くと、別の title になります。
そのような行の文はその行に残し、文の間の空白はほかと同じに整え、
ただし `:` とその後の `#` の間の空白は、
あるかないかを保ちます（flowchart
の[セミコロン](./flowchart.ja.md#セミコロン)を参照）。
`;` は、書かれたままにします（詳しくは、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行) を参照）。
そのような行でも、説明ブロックの所で分ける場合は別で、
[`;` を含む行](./compatibility.ja.md#-を含む行) のとおりです。
`x-axis` とその値の間は、キーワードとそのキーワードが取るものの間なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブに空白 1 つを与えます。
その行がヘッダーの行であるときは、どのヘッダーの下とも同じく、
文はまとめてヘッダーの下に移ります。
ヘッダーの語には規則が読むものがないためです。
最初の文の前のディレクティブも一緒に移り、ヘッダーの後の空白は除きます。
ヘッダーの下に移る説明ブロックの波かっこは、本文に `;` があっても、
ヘッダーの下に書かれたブロックと同じ所に置きます。
ヘッダーと最初の文の間に `;` があるときは、文はヘッダーの行に残ります。
`;` は書かれたまま残るので、文を移すと `;` が行の先頭に来るためです。
行の末尾にある、規則が無視する `;` は落とします。
[フローチャート](./flowchart.ja.md#セミコロン)と
[スイムレーン](./flowchart.ja.md#セミコロン)でも、
この行末の無視される `;` を落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
印字した行には規則が読む `;` がないので、その空白はほかと同じに整えます。
行末の、行の規則が無視する `;` を落とした後は、
`classDef c color: #f00` のコロンはキーのコロンです。
その前に空白を置かず、後ろに空白 1 つを置く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与えます。

[fixture: statements-one-per-line/line-rule-line-with-a-dropped-semicolon-formats-the-gap]
[fixture: statements-one-per-line/line-rule-line-kept-together]
[fixture: statements-one-per-line/line-rule-line-with-a-string-that-goes-on-kept-together]
[fixture: statements-one-per-line/line-rule-line-goes-below-the-header]
[fixture: statements-one-per-line/directive-before-a-line-rule-line-goes-below-the-header]
[fixture: statements-one-per-line/description-block-before-a-line-rule-line-goes-below-the-header]
[fixture: statements-one-per-line/header-line-description-block-semicolon-moved]
[fixture: statements-one-per-line/header-line-description-block-after-a-directive-moved]
[fixture: statements-one-per-line/header-line-description-block-before-an-ignored-semicolon-moved]
[fixture: statements-one-per-line/header-line-description-block-style-semicolon-moved]
[fixture: statements-one-per-line/semicolon-before-a-line-rule-line-stays-on-the-header-line]
[fixture: statements-one-per-line/classdef-semicolon-ignored-by-the-line-rule-dropped]
[fixture: statements-one-per-line/protected-keyword-gap]
[test: starts at the directive before its first statement]

入力
([statements-one-per-line/header-then-axis-input.mmd](../tests/fixtures/quadrant/statements-one-per-line/header-then-axis-input.mmd)):

```mmd
quadrantChart x-axis L --> R
quadrant-1 A
```

出力
([statements-one-per-line/header-then-axis-output.mmd](../tests/fixtures/quadrant/statements-one-per-line/header-then-axis-output.mmd)):

```mmd
quadrantChart
  x-axis L --> R
  quadrant-1 A
```

入力
([statements-one-per-line/semicolon-between-statements-dropped-input.mmd](../tests/fixtures/quadrant/statements-one-per-line/semicolon-between-statements-dropped-input.mmd)):

```mmd
quadrantChart
x-axis L; quadrant-1 A
A: [0.3, 0.6]; B: [0.1, 0.2]
```

出力
([statements-one-per-line/semicolon-between-statements-dropped-output.mmd](../tests/fixtures/quadrant/statements-one-per-line/semicolon-between-statements-dropped-output.mmd)):

```mmd
quadrantChart
  x-axis L
  quadrant-1 A
  A: [0.3, 0.6]
  B: [0.1, 0.2]
```

入力
([statements-one-per-line/line-rule-line-kept-together-input.mmd](../tests/fixtures/quadrant/statements-one-per-line/line-rule-line-kept-together-input.mmd)):

```mmd
quadrantChart
x-axis style; title a:#b;c
```

出力
([statements-one-per-line/line-rule-line-kept-together-output.mmd](../tests/fixtures/quadrant/statements-one-per-line/line-rule-line-kept-together-output.mmd)):

```mmd
quadrantChart
  x-axis style; title a:#b;c
```

### 空行

連続する空行は 1 つの空行にします。
ヘッダーと最初の文の間にも、テキストの最後にも、空行は置きません。
空行は Db に入りません。
2 つのものの間の空行を多くとも 1 つにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は、`a();`、3 つの空行、`b();` を、空行 1 つで印字します。
Prettier は、テキストやブロックの先頭に空行を置きません。
ヘッダーより前と、ヘッダーと最初の文の間に空行を置かない形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/runs-become-one]
[fixture: blank-lines/none-after-the-header]
[fixture: blank-lines/none-at-the-end]
[fixture: blank-lines/around-comment-lines]
[fixture: blank-lines/whitespace-only-lines]

入力
([blank-lines/runs-become-one-input.mmd](../tests/fixtures/quadrant/blank-lines/runs-become-one-input.mmd)):

```mmd
quadrantChart
title T



quadrant-1 A
```

出力
([blank-lines/runs-become-one-output.mmd](../tests/fixtures/quadrant/blank-lines/runs-become-one-output.mmd)):

```mmd
quadrantChart
  title T

  quadrant-1 A
```

### ヘッダー

ヘッダー `quadrantChart` は書かれたままに印字します。
mermaid.js はこの大文字小文字だけを検出するので、印字側が選ぶものはありません。
前後の空白は落とし、同じ行の後ろの文は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従い、
自分の行に移します。
[ER 図](./er.ja.md#1-行に-1-文)と
[Gantt チャート](./gantt.ja.md#1-行に-1-文)も、
ヘッダーと同じ行の文を自分の行に移します。
[1 行 1 文](#1-行-1-文)を参照してください。
Prettier は、行末の空白とタブを落とします。
ヘッダー行の末尾からも空白とタブを落とす形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: header/header-only] [fixture: header/trailing-whitespace-dropped]
[fixture: header/comment-after-the-header]
[fixture: header/comment-glued-to-the-header]
[fixture: header/directive-after-the-header]
[fixture: header/directive-glued-to-the-header]
[fixture: header/unclosed-directive-kept]
[fixture: statements-one-per-line/header-then-axis]

入力
([header/comment-after-the-header-input.mmd](../tests/fixtures/quadrant/header/comment-after-the-header-input.mmd)):

```mmd
quadrantChart %% c
title T
```

出力
([header/comment-after-the-header-output.mmd](../tests/fixtures/quadrant/header/comment-after-the-header-output.mmd)):

```mmd
quadrantChart %% c
  title T
```

### キーワードとテキスト

文のキーワードとテキストは、空白 1 つで離します。
Prettier は、キーワードとそれが取るものの間に空白 1 つを置き、
`return  x;` を `return x;` と印字します。
文のキーワードとテキストも、接して書かれていても空白 1 つで離す形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
空白の連なりは空白 1 つにします。
テキストや文字列に接しているキーワードには、空白を 1 つ加えます。
`x-axisL --> R` は `x-axis L --> R` に、`quadrant-3C` は `quadrant-3 C` に、
`title-x` は `title -x` に、`title"T"` は `title "T"` と印字します。
その間の空白は Db に入りません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
キーワードとテキストの間の空白とタブに空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。
`x-axisL --> R` と `x-axis L --> R` は同じ軸で、
`quadrant-10 A` は象限 1 とテキスト `0 A` なので、`quadrant-1 0 A` と同じです。
印字する空白は、その読み方を示します。
空白はテキストの始まりを示し、キーワードがテキストに接しているとそれが隠れます。

[fixture: keywords-and-texts/title-spaces]
[fixture: keywords-and-texts/title-tab]
[fixture: keywords-and-texts/axis-keyword-spaces]
[fixture: keywords-and-texts/quadrant-keyword-spaces]
[fixture: keywords-and-texts/keyword-touching-spaced]
[fixture: keywords-and-texts/string-touching-spaced]
[fixture: keywords-and-texts/quadrant-ten-spaced]
[fixture: keywords-and-texts/word-after-title-keyword-is-a-point-name]
[fixture: keywords-and-texts/inner-runs-of-a-title-collapsed]

キーワードとテキストの間のディレクティブは、[指令](#指令)のとおりに置きます。

[fixture: keywords-and-texts/directive-beside-keyword]

軸や象限のキーワードの直後にある U+2028 と U+2029 は、テキストの最初の文字で、
テキストの先頭では落とします（[行区切り文字](#行区切り文字)を参照）。
そのため、キーワードとテキストの間は空白 1 つになります。
`title` の後でも同じで、そこでは、語や記号の前のものと同じに、
空白 1 つに印字します（[行区切り](./sequence.ja.md#行区切り)）。

[test: U+2028 between an axis keyword and its text]
[test: U+2029 between a quadrant keyword and its text]
[test: U+2028 after a title keyword]

テキストの中の空白は Db に入りますが、
空白とタブの連なりは空白 1 つにして印字します。
`quadrant-1 a    b` のテキストは `a    b` で、`quadrant-1 a b` と印字し、
2 つの単語の間のタブは空白にします。
改ページは空白でもタブでもないので残します。
テキストの両端の空白は落とします。
Prettier も行末の空白とタブを落とすので、行末でそれらを落とす形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
文字列とその後の単語は、間の空白を保ちます。
`"a" b` のテキストは `a b` で、`"a"b` のテキストは `ab` だからです。

[fixture: keywords-and-texts/inner-runs-collapsed]
[fixture: keywords-and-texts/whitespace-at-the-ends-dropped]
[fixture: keywords-and-texts/string-then-text-whitespace-kept]
[fixture: keywords-and-texts/inner-runs-of-a-title-collapsed]

入力
([keywords-and-texts/title-spaces-input.mmd](../tests/fixtures/quadrant/keywords-and-texts/title-spaces-input.mmd)):

```mmd
quadrantChart
title    T
```

出力
([keywords-and-texts/title-spaces-output.mmd](../tests/fixtures/quadrant/keywords-and-texts/title-spaces-output.mmd)):

```mmd
quadrantChart
  title T
```

入力
([keywords-and-texts/keyword-touching-spaced-input.mmd](../tests/fixtures/quadrant/keywords-and-texts/keyword-touching-spaced-input.mmd)):

```mmd
quadrantChart
x-axisL --> R
quadrant-3C
title-x
```

出力
([keywords-and-texts/keyword-touching-spaced-output.mmd](../tests/fixtures/quadrant/keywords-and-texts/keyword-touching-spaced-output.mmd)):

```mmd
quadrantChart
  x-axis L --> R
  quadrant-3 C
  title -x
```

### 軸

軸の矢印は、前に空白 1 つ、
後ろに空白 1 つ置きます（`x-axis Low Reach --> High Reach`）。
接して書かれていても（`Low Reach-->High Reach`）、空白がいくつあっても同じです。
mermaid.js は、矢印の周りの空白があってもなくても同じに読むので、
この形は選択です。
空白 1 つは mermaid.js の文書が使う形で、
テキストの中の空白（[キーワードとテキスト](#キーワードとテキスト)
を参照）が隠してしまう、最初のテキストの終わりを示します。
矢印は、長さによらず `-->` と印字します（`--->` は `-->`）。
長さは Db に入らず、
2つ目のテキストのない軸も `--->` と `-->` で同じテキストを持ちます。
ダッシュ 3 つから 6 つの矢印を、
2つ目のテキストがある場合とない場合に縮めた対を記録していて、
[象限チャートについて対象にする版](./compatibility.ja.md#対象にする-mermaidjs-の版)
は、
どの対も同じ図を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
mermaid.js の文書は `-->` を 6 回書き、それより長い矢印はありません。

[fixture: axes/arrow-touching] [fixture: axes/arrow-with-more-whitespace]
[fixture: axes/arrow-touching-on-one-side] [fixture: axes/arrow-length-shortest]
[fixture: axes/text-inner-runs-collapsed] [fixture: axes/strings]
[fixture: axes/markdown-string] [fixture: axes/axis-only-one-text]

矢印だけで、後ろにテキストのない軸（`x-axis L -->`）は、矢印を残し、
前に空白 1 つを置きます。
矢印を除くと、図が変わるからです（左端のテキストは `L` と、
矢印の文字になります）。

[fixture: axes/arrow-only]

入力
([axes/arrow-touching-input.mmd](../tests/fixtures/quadrant/axes/arrow-touching-input.mmd)):

```mmd
quadrantChart
x-axis Low Reach-->High Reach
y-axis B-->T
```

出力
([axes/arrow-touching-output.mmd](../tests/fixtures/quadrant/axes/arrow-touching-output.mmd)):

```mmd
quadrantChart
  x-axis Low Reach --> High Reach
  y-axis B --> T
```

入力
([axes/arrow-only-input.mmd](../tests/fixtures/quadrant/axes/arrow-only-input.mmd)):

```mmd
quadrantChart
x-axis L-->
y-axis B   -->
```

出力
([axes/arrow-only-output.mmd](../tests/fixtures/quadrant/axes/arrow-only-output.mmd)):

```mmd
quadrantChart
  x-axis L -->
  y-axis B -->
```

### 点

点は `名前: [x, y]` と印字します。
`:` は名前に接し、`[` の前は空白 1 つ、`[` の後と `]` の前に空白は置かず、
コンマの前に空白は置かず、後ろに空白 1 つを置きます。
空白とタブについて、角括弧とコンマは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は JavaScript の `x = [ 1 ,2 ];` を `x = [1, 2];` と印字します。
クラスの `:::` は、前にどんな空白が書かれていても名前に接し、
クラス名は `:::` に接します（`A:::c1: [0.3, 0.6]`）。
クラスは行が 1 つの点を指す仕方の一部で、`:::` は名前の中のコロンだからです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
`:` は、前にどんな空白が書かれていても、クラス名に接します。
理由は、次の文が述べるとおりです。
座標は最短の形で印字し（`0.30` は `0.3` と印字します。
[最短の形の数](./compatibility.ja.md#最短の形の数)を参照してください）、
両端の空白は落とします。
`:` の前の名前は、ほかのテキストと同じです。
両端の空白は落とし、中の空白とタブの連なりは空白 1 つで印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
各行が点を 1 つ足すので、このコロンはキーのコロンではありません。
コロンの前の空白は、mermaid.js の文書の例が決めます。
コロンの後に空白を置いて書いた例のうち、前に空白を置くものは 0 件で、
置かないものは 9 件です（`Campaign A: [0.3, 0.6]`、
`Campaign B:::class1: [0.8, 0.1]`）。
これは手順 3 です。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方) と
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。

[corpus fixture: quadrant/gram-class-spaces-around-marker]
[fixture: points/colon-touches-the-name]
[fixture: points/spaces-inside-the-brackets]
[fixture: points/name-whitespace-at-the-ends-dropped]
[fixture: points/name-inner-runs-collapsed] [fixture: points/string-names]
[fixture: points/class-name] [fixture: points/coordinates-shortest-form]
[fixture: points/trailing-whitespace-dropped]

mermaid.js は、点の中の改行を空白として読みます。
`:` の周り、`[` の後、コンマの周り、`]` の前、
そして空白の文字が先にあるときの `:` の前です。
複数行に書かれた点は、改行が字句解析器にとって空白である所で 1 行に印字します。
コメント行か、行の始めの指令を含む点は、その改行を保ち、
続きの列をそろえます（[複数行の文](#複数行の文)を参照）。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)は、
Prettier にない種類の隙間を、ほかの図がその隙間に印字する形にします。
[sequence](./sequence.ja.md#複数行の文) が、その改行を残します。

[fixture: points/line-breaks-joined]
[fixture: points/line-break-with-a-comment-line-kept]
[fixture: points/line-break-with-a-directive-kept]
[fixture: points/comment-and-empty-line-kept]
[fixture: multi-line-statements/point-over-lines-joined]
[fixture: multi-line-statements/name-then-colon-on-the-next-line-joined]

入力
([points/colon-touches-the-name-input.mmd](../tests/fixtures/quadrant/points/colon-touches-the-name-input.mmd)):

```mmd
quadrantChart
Campaign A:[0.3,0.6]
B : [ 0.1 , 0.2 ]
```

出力
([points/colon-touches-the-name-output.mmd](../tests/fixtures/quadrant/points/colon-touches-the-name-output.mmd)):

```mmd
quadrantChart
  Campaign A: [0.3, 0.6]
  B: [0.1, 0.2]
```

入力
([points/class-name-input.mmd](../tests/fixtures/quadrant/points/class-name-input.mmd)):

```mmd
quadrantChart
A :::c1 : [0.3, 0.6]
B:::c2:[0.1,0.2]
C:::C3: [0.1, 0.1]
```

出力
([points/class-name-output.mmd](../tests/fixtures/quadrant/points/class-name-output.mmd)):

```mmd
quadrantChart
  A:::c1: [0.3, 0.6]
  B:::c2: [0.1, 0.2]
  C:::C3: [0.1, 0.1]
```

### スタイル

点のスタイルは、`]` の後に、空白 1 つを置いて続けます。
接して書かれていても（`]radius:9`）、空白がいくつあっても同じです。
スタイルの間はコンマで区切り、コンマの前に空白は置かず、
後ろに空白 1 つを置きます（`radius: 9, color: #f00`）。
最後のスタイルの両端の空白は落とします。
通常のスタイルでは、最初の `:` を名前に接し、値の前に空白 1 つを置きます。
`radius :  10` は `radius: 10` になります。
置き換えるのは、そのコロンに接する ASCII 空白とタブだけです。
値の綴りは保ちます。
色は[色](#色)と同じに印字します。
Db を変えず、点とクラスのスタイルを、
Prettier がキーに続くコロンに印字する形にそろえます。
`radius` の数は、整数部の先頭のゼロを除いて印字します。
`radius :  0010` は `radius: 10` になります。
詳しくは[最短の形の数](./compatibility.ja.md#最短の形の数)を参照してください。
単純な数でない値（`stroke-width:002px` の `002px`）は、書かれたまま残します。

[fixture: styles/style-colon-padding] [fixture: styles/style-colon-tab-padding]

そのコロンの隣のディレクティブは、
[トークンの間のディレクティブ](./compatibility.ja.md#トークンの間のディレクティブ)
のとおりに置きます。
コロンの前では両側に接し、後では両側に空白を 1 つずつ置きます。
`radius %%{wrap}%%:  10` は `radius%%{wrap}%%: 10` と、
`color:%%{wrap}%% #f00` は `color: %%{wrap}%% #f00` と印字します。
名前や値の中のディレクティブは、書かれた所に残します。

コメントがあるスタイルと、ディレクティブの外に ASCII 空白とタブ以外の空白文字、
セミコロン、2 個目のコロンがあるスタイルの内部は、書かれたまま保ちます。
2 個目のコロンの後に許される後置部分は解釈しません。
これらの保護は、コロンの空白整形より優先します。
mermaid.js
の行の規則がコロンの隣の隙間を読むところ（[1 行 1 文](#1-行-1-文)）では、
その隙間は空白の有無を保ちます。
連続する空白とタブは 1 つの空白にします。
そうした隙間にディレクティブがあるスタイルは、内部を書かれたまま保ちます。
ディレクティブの隣の形は、そこの空白を足すか除くからです。
2 個目のコロンの保護は、mermaid.js が描くものを保ちます。
点 `A: [0.3, 0.6] radius :  10: keep  suffix,color:#AbC: ignored` をコロンが 1
つのスタイルと同じように整えると、
図が変わるからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: styles/style-extra-colon-kept]
[fixture: styles/style-directive-colon-gaps] [fixture:
styles/style-directive-with-a-semicolon]
[fixture: styles/style-after-the-last-semicolon]
[fixture: styles/style-colon-read-by-line-rule] [fixture:
styles/style-directive-read-by-line-rule-kept]
[fixture: styles/styles-after-one-space] [fixture: styles/comma-after-one-space]
[fixture: styles/style-text-as-written]

`classDef` の後ろには、空白 1 つ、クラスの名前、空白 1 つ、スタイルを置き、
スタイルは点のスタイルと同じに整えます。
mermaid.js は、`classDef` の後ろの空白を除いた形を拒否します。
名前と最初のスタイルは続く値なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
間の空白とタブを空白 1 つにします。
Prettier は `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
空白が 2 つ以上あっても、
対象にするどの版も同じ図を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: styles/class-definition] [fixture: styles/class-definition-spaces]
[fixture: styles/class-definition-tabs]
[fixture: styles/class-definition-name-with-a-dash]
[fixture: styles/class-definition-three-styles]
[fixture: styles/class-definition-keyword-case-one-form]
[fixture: styles/class-definition-semicolons-case-one-form]
[fixture: styles/class-definition-with-an-ignored-semicolon]
[fixture: styles/class-definition-space-before-the-comma-dropped]

mermaid.js は `classDef` の後の名前を、空白をちょうど 1 文字置いて読みます。
ディレクティブの両側に空白 1 つずつを置くと、空白が 2 つ残ります。
mermaid.js は、`classDef %%{init: {}}%% c1 color: #f00` を、
数えるどの版でも拒否します。
10.9.8 は、
ディレクティブが接する形も拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
そのため、`classDef` と名前の間のディレクティブは、その 1 つの空白の後ろに置き、
名前に接します（`classDef%%{init: {}}%% c1 color:#f00` は
`classDef %%{init: {}}%%c1 color: #f00` と印字します）。
名前と最初のスタイルの間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおり、
両側に空白 1 つずつを置きます。

[fixture: directives/class-def-name-one-space]

入力
([styles/styles-after-one-space-input.mmd](../tests/fixtures/quadrant/styles/styles-after-one-space-input.mmd)):

```mmd
quadrantChart
A: [0.3, 0.6]radius: 9, color: #f00
B: [0.1, 0.2]     radius: 5
```

出力
([styles/styles-after-one-space-output.mmd](../tests/fixtures/quadrant/styles/styles-after-one-space-output.mmd)):

```mmd
quadrantChart
  A: [0.3, 0.6] radius: 9, color: #f00
  B: [0.1, 0.2] radius: 5
```

入力
([styles/class-definition-spaces-input.mmd](../tests/fixtures/quadrant/styles/class-definition-spaces-input.mmd)):

```mmd
quadrantChart
classDef c1    radius: 5,color: #f00
```

出力
([styles/class-definition-spaces-output.mmd](../tests/fixtures/quadrant/styles/class-definition-spaces-output.mmd)):

```mmd
quadrantChart
  classDef c1 radius: 5, color: #f00
```

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`A: [0.3, 0.6] color: #FF3300` は `A: [0.3, 0.6] color: #ff3300` と印字します。
象限チャートの点と `classDef` 文のスタイル（`color` と
`stroke-color`）の色が対象です。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。

[fixture: colors/colors-in-lower-case]

設定のセレクターが、色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/colors-kept-where-css-reads-fill]
[fixture: colors/colors-kept-where-css-reads-stroke]
[fixture: colors/colors-in-lower-case-where-css-reads-style]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/quadrant/colors/colors-in-lower-case-input.mmd)):

```mmd
quadrantChart
x-axis L --> R
y-axis L --> H
quadrant-1 Q1
P: [0.3, 0.6] radius: 12, color: #FF3300, stroke-color: #ABCDEF
Q:::c1: [0.6, 0.3]
classDef c1 color: #DEADBE, stroke-color: #C0FFEE
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/quadrant/colors/colors-in-lower-case-output.mmd)):

```mmd
quadrantChart
  x-axis L --> R
  y-axis L --> H
  quadrant-1 Q1
  P: [0.3, 0.6] radius: 12, color: #ff3300, stroke-color: #abcdef
  Q:::c1: [0.6, 0.3]
  classDef c1 color: #deadbe, stroke-color: #c0ffee
```

### 引用符

軸、象限、点の引用符で囲まれたテキストは、平易なものなら、
mermaid.js の文書の例のとおりに、引用符なしで印字します。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)）。
`quadrant-1 "A"` は `quadrant-1 A` と印字します。
単純なテキストは、ASCII 英字、数字、`_`、`-` の語でできていて、
語の間は空白 1 つで、`-` で始まらず、
英字の並びの先頭に字句解析器がキーワードを読まないものです。
`"a1b"` は `a1b` と、`"x_1"` は `x_1` と印字し、
`"my-title"` と `"my-x-axis"` は引用符を保ちます。
テキストと同じ行でその後に続く `;` は、改行に置き換えて落とし、
テキストの引用符は、`;` がない場合と同じに外します。
`quadrant-1 "A";` は `quadrant-1 A` と印字します。

[fixture: quotes/texts-before-a-semicolon] [fixture:
quotes/texts-that-need-quotes] [fixture:
quotes/texts-with-digits-and-marks-without-quotes]

閉じたディレクティブを含む点のテキストも、引用符を外します。
mermaid.js は、テキストを読む前にディレクティブを取り除くからです。
`"x%%{init: {}}%%y"` は `x%%{init: {}}%%y` と印字します。
テキストの末尾のディレクティブは、文字列の中と同じく名前に付けたまま印字します。
`"A%%{init: {}}%%"` は `A%%{init: {}}%%` と印字します。

[fixture: quotes/point-with-a-closed-directive]
[fixture: quotes/point-with-a-directive-at-its-end]

点、軸、象限のそのようなテキストの端で接するディレクティブは、
引用符のないテキストと同じに印字します。
出力で 1 つ目の前に空白があるか、1 つ目が行の先頭にあれば、
間に空白を 1 つ置きます（詳しくは
[互いに接するディレクティブ](./compatibility.ja.md#互いに接するディレクティブ)）。
`x-axis "%%{x}%%%%{y}%%A"` は `x-axis %%{x}%% %%{y}%% A` と印字し、
`x-axis "A%%{x}%%%%{y}%%"` は `x-axis A %%{x}%% %%{y}%%` と印字します。
点の `"D%%{x}%%%%{y}%%": [0.1, 0.2]` は `D%%{x}%%%%{y}%%: [0.1, 0.2]`
と印字します。

[fixture: quotes/points-and-axes-with-touching-directives]

それ以外の文字列と markdown 文字列は、引用符とテキストを残し、
中の空白とタブの連なりは空白 1 つにして、書かれたまま印字します。
ただし、改行を含む文字列は、
全体を書かれたまま残します（[複数行の値](#複数行の値)）。
markdown 文字列の引用符を外す（``quadrant-1 "`a`" b``）と、
markdown 文字列でなくなるため、図が変わります。
文字列は引用符なしのテキストが持てないものを持てます。
`"a: b"` はコロンを持ち、引用符なしでは拒否されます。
そのようなテキストの引用符は残し、引用符を付け加えることはありません。

[fixture: quotes/strings-runs-collapsed]
[fixture: quotes/string-that-needs-quotes-runs-collapsed]
[fixture: quotes/markdown-string-runs-collapsed]
[fixture: quotes/plain-texts-without-quotes]
[fixture: quotes/texts-with-hyphens-without-quotes]
[fixture: quotes/texts-that-need-quotes] [fixture: quotes/quotes-not-added]
[fixture: quotes/keywords-and-arrows-in-strings]
[fixture: quotes/markdown-strings] [fixture: quotes/string-with-a-comment-mark]

入力
([quotes/plain-texts-without-quotes-input.mmd](../tests/fixtures/quadrant/quotes/plain-texts-without-quotes-input.mmd)):

```mmd
quadrantChart
x-axis "Low Reach" --> "High Reach"
y-axis "Low" --> "High"
quadrant-1 "We should expand"
quadrant-2 "Need to promote"
"Campaign A": [0.3, 0.6]
"Q1 results": [0.5, 0.5]
```

出力
([quotes/plain-texts-without-quotes-output.mmd](../tests/fixtures/quadrant/quotes/plain-texts-without-quotes-output.mmd)):

```mmd
quadrantChart
  x-axis Low Reach --> High Reach
  y-axis Low --> High
  quadrant-1 We should expand
  quadrant-2 Need to promote
  Campaign A: [0.3, 0.6]
  Q1 results: [0.5, 0.5]
```

入力
([quotes/texts-with-hyphens-without-quotes-input.mmd](../tests/fixtures/quadrant/quotes/texts-with-hyphens-without-quotes-input.mmd)):

```mmd
quadrantChart
x-axis "Low-Reach" --> "High-Reach"
y-axis "low-value" --> "high-value2"
quadrant-1 "We-should expand"
"my-point": [0.3, 0.6]
```

出力
([quotes/texts-with-hyphens-without-quotes-output.mmd](../tests/fixtures/quadrant/quotes/texts-with-hyphens-without-quotes-output.mmd)):

```mmd
quadrantChart
  x-axis Low-Reach --> High-Reach
  y-axis low-value --> high-value2
  quadrant-1 We-should expand
  my-point: [0.3, 0.6]
```

### title とアクセシビリティの文

`title` は、キーワードとそのテキストを、空白 1 つで離して印字します。
間に書かれた空白（タブも）はどれも同じです。
テキストは行の残りで、両端の空白は落とします。
中の空白とタブの連なりは空白 1 つにして印字します。
テキストのない `title` は、キーワードだけを印字します。
テキストのない `title` の後の空白とタブは、行末にあります。
空白とタブを落としてキーワードだけにする形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
title の中の `;`、`#`、`%%`、引用符、キーワードは、そのテキストの文字です。

[fixture: titles-and-accessibility-statements/title-text]
[fixture: titles-and-accessibility-statements/title-without-text]
[fixture: titles-and-accessibility-statements/title-with-special-characters]
[fixture: titles-and-accessibility-statements/title-keyword-case]

`accTitle` と `accDescr` の `:` は、キーワードに接し、
後ろに空白 1 つを置きます。
ほかの図と同じです（[アクセシビリティの文](./xychart.ja.md#アクセシビリティの文)
を参照）。
テキストの前後に空白は置きません。
`accDescr` のテキストの中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`accTitle` の連なりは、対象にするどの版も、
ブラウザがツールチップとして表示する title に描くので、
書かれたまま残します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
Db はどちらの連なりも保持します。
後ろの行に書かれたテキスト、キーワードより後ろの行に書かれたコロン、
コロンの前の空白は、1 行にして印字します。
改行は字句解析器にとって空白で、文のテキストは変わりません。

[fixture: titles-and-accessibility-statements/colon-touches-keyword]
[fixture: titles-and-accessibility-statements/colon-without-space-after]
[fixture: titles-and-accessibility-statements/text-whitespace-dropped]
[fixture: titles-and-accessibility-statements/text-inner-whitespace-kept]
[fixture: titles-and-accessibility-statements/text-on-the-next-line-joined]
[fixture: titles-and-accessibility-statements/colon-on-the-next-line-joined]
[fixture: titles-and-accessibility-statements/text-that-looks-like-a-statement]
[fixture: titles-and-accessibility-statements/acctitle-runs-kept]
[test: quadrant accTitle runs beside U+2028, U+2029, and U+00A0]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: titles-and-accessibility-statements/block-text-on-the-opening-line]

本文が複数行のブロックでは、本文を`{` のある行より 1 段深くします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
mermaid.js が説明から LF 後の字下げを除くためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
独立した行の `}` は、`{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。
閉じていないブロックは拒否されるので、印字しません。

[fixture: titles-and-accessibility-statements/block-lines-kept]
[fixture: titles-and-accessibility-statements/block-closing-brace-at-the-level-of-the-statement]
[fixture: titles-and-accessibility-statements/block-comment-and-empty-lines-at-the-ends-dropped]
[fixture: titles-and-accessibility-statements/directive-around-colon-and-braces]
[fixture: multi-line-values/blank-line-run-collapsed]
[fixture: multi-line-values/blank-lines-at-the-end-dropped]

入力
([titles-and-accessibility-statements/colon-touches-keyword-input.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/colon-touches-keyword-input.mmd)):

```mmd
quadrantChart
accTitle : T
accDescr  :  d
```

出力
([titles-and-accessibility-statements/colon-touches-keyword-output.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/colon-touches-keyword-output.mmd)):

```mmd
quadrantChart
  accTitle: T
  accDescr: d
```

入力
([titles-and-accessibility-statements/text-on-the-next-line-joined-input.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/text-on-the-next-line-joined-input.mmd)):

```mmd
quadrantChart
accTitle:
T
accDescr:

  d
```

出力
([titles-and-accessibility-statements/text-on-the-next-line-joined-output.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/text-on-the-next-line-joined-output.mmd)):

```mmd
quadrantChart
  accTitle: T
  accDescr: d
```

入力
([titles-and-accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/block-lines-kept-input.mmd)):

```mmd
quadrantChart
accDescr {
   a
  b
}
```

出力
([titles-and-accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/quadrant/titles-and-accessibility-statements/block-lines-kept-output.mmd)):

```mmd
quadrantChart
  accDescr {
    a
    b
  }
```

### 空の説明ブロック

何も変えない空のブロックは、それ自身が 1 つの文です。
内側が空白だけなら、タブ、改行、Unicode の空白を含めて `{}` と印字します。
囲む空白を要する本文がないためです。
すでに空の内側は空のままです。
通常のキーワードと開き括弧の間には空白 1 つを置き、
`accDescr{  }` は `accDescr {}` にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がどちらも与えます。
ただし 1 つ目は空白とタブの内側について、2 つ目は空白、タブ、
改行の隙間についてです。
Prettier は、何も持たない括弧の内側に何も置かず（`x = { }` は `x = {};`）、
ブロックを開く `{` の前に空白を 1 つ置きます（`class A{}` は `class A {}`）。
改行や、改行しない空白、U+2028、U+2029 のようなほかの空白文字を含む内側も、
`{}` と印字します。

[fixture: empty-description-blocks/empty-whitespace-interiors]
[test: quadrant Unicode and tab interiors]

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
そのようなブロックの両方の波括弧に接するディレクティブは、接したまま残します。
Prettier は `x = {  /*c*/  };` を `x = {/*c*/};` と印字します。
そのため、波括弧の中のコメントだけには、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
ブロックは、ヘッダーの後でも、ほかの文の後でも、自分の行に置きます。
文法がブロックを受け入れるのは、文の始まりと、文の最後の単位の後です。
mermaid.js は、どこにあってもトークンのないものとして読みます。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: quadrant/empty-description-blocks/empty-block-directive-braces]
[fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/touching-kept]
[fixture: empty-description-blocks/blank-lines-inside]
[fixture: empty-description-blocks/with-directive-or-comment-line-kept]
[fixture: empty-description-blocks/directive-line-kept]
[fixture: empty-description-blocks/between-two-statements]

入力
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/quadrant/empty-description-blocks/touching-kept-input.mmd)):

```mmd
quadrantChart
accDescr{}
accDescr {}
accDescr{ }
```

出力
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/quadrant/empty-description-blocks/touching-kept-output.mmd)):

```mmd
quadrantChart
  accDescr {}
  accDescr {}
  accDescr {}
```

### 複数行の文

mermaid.js が複数行にわたって読む文は、
改行が字句解析器にとって空白である所では 1 行に印字します。
点の中、`:` の周り、`[` の後、コンマの周り、`]` の前、
`accTitle:` と `accDescr:` の後です。
改行は空白 1 つに置き換え、行末の空白もそれと一緒に落とします。
空白で終わる行は誰にも見えず、それによって次の行へ続く文は見落としやすいので、
印字は残しません。
ほかの図も同じ規則で、
文の行をつなぎます（[複数行の文](./xychart.ja.md#複数行の文)を参照）。

[fixture: multi-line-statements/point-over-lines-joined]
[fixture: multi-line-statements/name-then-colon-on-the-next-line-joined]
[fixture: multi-line-statements/point-with-styles-over-lines-joined]

`:`、`[`、`,` の後ろの行末の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白) のとおり取り除きます。
名前の後ろの空白は残します。
改行が名前に接すると、mermaid.js が拒否するからです。
これらの記号で終わる名前の後ろの空白も残します。

[fixture: multi-line-statements/comment-line-inside-kept]
[fixture: multi-line-statements/semicolon-joining-changes-kept]
[fixture: multi-line-statements/comma-name-before-a-comment-kept]

点とアクセシビリティの行の文では、注釈類の改行を保ち、
後続の構造部分と独立した注釈類行を文より 1 段深くそろえます。
ただし、行の終わりの指令の後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
各隙間の最初の行の末尾と、指令の内部全体を保ちます。
複数行の名前などの値の範囲は、ひとまとまりのままです。
コメントやディレクティブの隣の改行は残し、
上の段落で除かない空白はその前に残します。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
その空白は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与えます。
[sequence](./sequence.ja.md#複数行の文) は、
各隙間の最初の改行の前の空白を残します。
その空白は、後の行を同じ文の一部として mermaid.js に読ませることがあるためです。
ほかの規則も、行を動かすと mermaid.js が描くものが変わる所や、
動かすと mermaid.js がテキストを拒否する所などで、配置を書かれたまま残します。
mermaid.js が同じに描き、Db だけが空白ごとテキストを持つ所では、
例外の種類が変化を許すのでなければ、配置を書かれたまま残します。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[fixture: multi-line-statements/point-trivia-with-multiline-label]
[fixture: multi-line-statements/accessibility-trivia-continuations]

ディレクティブの中の改行は、ディレクティブの一部です。
ほかの文で改行がディレクティブの中にしかないときは、
ディレクティブの行をそのままにし、文の残りを 1 行の文と同じに印字します。
`classDef` の `color:` と `#f00` の間に数行のディレクティブがあれば、
ディレクティブの行は書かれたまま、`color: %%{…}%% #f00` の形になります。
コメントがある文と、ディレクティブがあって改行がディレクティブの外にもある文は、
元の配置を保ちます。
物理行を結ぶコメント領域も、元の配置を保ちます。
点とアクセシビリティの文では、改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、最後の行を `;` が終える場合は、
その改行を残します。
それ以外の改行は、`;` を含む文でも通常どおりつなぎます。
それ以外の複数行の文は、改行が残る場合、書かれたままにします。
最終行の別の文にある `;` も、同じ判定をします。
[1 行 1 文](#1-行-1-文)を参照してください。
`\n` を改行として表すと、`style \n: [0.2, 0.7]; title x:#y;` を残すのは、
対象にする版の mermaid.js はすべて `  style: [0.2, 0.7]; title x:#y;` では、
異なる title のテキストを描くためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept]
[fixture: multi-line-statements/semicolon-joining-changes-kept]
[fixture: multi-line-statements/comment-line-inside-kept]
[fixture: multi-line-statements/directive-inside-kept] [fixture:
multi-line-statements/directive-over-lines-in-class-definition] [fixture:
multi-line-statements/directive-over-lines-in-title]

`;` があるだけでは、行をつなぐ妨げにはなりません。

[fixture: multi-line-statements/semicolon-on-the-last-line-joined]

`classDef` のクラスの名前が、コメントで結合される領域をまたいで続くときも、
文は書かれたままにします。
たとえば、`classDef A`、U+2028、`%% c`、行 `Bar color: #ff0000` では、
クラスの名前は `A`、U+2028、`Bar` です。
字下げするのは最初の行だけで、その後の文は別の行に印字します。
`\u2028` を U+2028、`\n` を改行として表すと、
`classDef A\u2028%% c\nBar color: #ff0000` を残すのは、
対象にする版の一部が `  classDef A\u2028%% c\n  Bar color: #ff0000`
を拒否するためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: a comment line after U+2028 inside the name of a class]
[test: a comment line after U+2029 inside the name of a class]
[test: a comment line after a U+2028 that starts the name of a class]
[test: two comment lines after U+2028 inside the name of a class]
[test: a comment line after U+2028 inside the name of a class, and a point after it]

行に載るものと行の終わりは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
のとおりです。
スタイルの前で行が終わるとき、`classDef` は未完で、入力は拒否されます。
コメント行の後の行にある、行の規則が無視する `;`（`style color:#f00;`）は、
ほかの行の末尾と同じく落とします。

[test: no semicolon that the line rule ignores, after a comment line after U+2028 inside the name of a class]

### 複数行の値

改行を含む文字列は、改行と空白を保ちます。
空白とタブの連なりも含み、どちらも値の一部です（[引用符](#引用符)）。
説明本文の行は`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
Mermaid が LF 後の字下げを除くためです。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
`accDescr` ブロックの途中の行の行末の空白とタブは落とします（詳しくは
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
を参照）。
ただし、U+2028 か U+2029 の後のコメント行が前の行につなげる行は、
独立した行の `}` まで空白しか続かないところを除き、
それらを残します（詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。

[fixture: multi-line-values/description-block-inner-line-trailing-spaces-kept]
[fixture: multi-line-values/string-with-line-breaks-kept]
[fixture: multi-line-values/string-with-line-break-runs-kept]
[fixture: multi-line-values/markdown-string-with-line-break-runs-kept]
[fixture: multi-line-values/description-block-lines-kept]
[fixture: multi-line-values/comment-line-inside-a-block-kept]

入力
([multi-line-values/string-with-line-breaks-kept-input.mmd](../tests/fixtures/quadrant/multi-line-values/string-with-line-breaks-kept-input.mmd)):

```mmd
quadrantChart
x-axis "a
   b"
quadrant-1 A
```

出力
([multi-line-values/string-with-line-breaks-kept-output.mmd](../tests/fixtures/quadrant/multi-line-values/string-with-line-breaks-kept-output.mmd)):

```mmd
quadrantChart
  x-axis "a
   b"
  quadrant-1 A
```

入力
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/quadrant/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
quadrantChart
accDescr {
  a
    b
}
```

出力
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/quadrant/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
quadrantChart
  accDescr {
    a
    b
  }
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
U+2028 か U+2029 の後のコメント行が前の行につなげる本文の行は、行末の空白、
タブ、フォームフィードを残します。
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

[test: accessibility blocks: quadrant runs before an ignored semicolon that text follows]
[test: accessibility blocks: quadrant runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: quadrant runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: quadrant no-break space before a comment line stays]
[test: accessibility blocks: quadrant no-break space before a directive line after text stays]
[test: accessibility blocks: quadrant no-break space in a block printed with the colon is left out]
[test: accessibility blocks: quadrant no-break space on the line of the brace before a comment line]
[fixture: multi-line-values/block-run-before-ignored-semicolon]
[fixture: multi-line-values/description-block-inner-line-trailing-spaces-kept]
[fixture: multi-line-values/block-trailing-tab]
[fixture: multi-line-values/block-trailing-before-comment-line]
[fixture: multi-line-values/block-trailing-before-directive-line]
[fixture: multi-line-values/block-trailing-before-closed-directive]
[fixture: multi-line-values/block-trailing-semicolon]
[fixture: multi-line-values/block-trailing-text-on-brace-line]
[test: accessibility blocks: quadrant no-break-space-at-line-ends]
[test: accessibility blocks: quadrant no-break-space-before-brace-one-space]
[test: accessibility blocks: quadrant line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: quadrant line-separator-after-the-opening-brace]
[test: accessibility blocks: quadrant whitespace-before-line-separators-kept]
[test: accessibility blocks: quadrant whitespace-at-the-end-of-the-text]
[test: accessibility blocks: quadrant line joined by a comment line keeps its spaces]
[test: accessibility blocks: quadrant line joined by a comment line before the brace]

`{` が、`accDescr` の行、コメント、ディレクティブの後の、
自分だけの行にあるとき、`{` は文より 1 段深く置きます。
括弧の間の行は `{` よりさらに 1 段深く置き、
閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は、ブロックを閉じる行を、それを開く行の段に印字するからです。

[fixture: multi-line-values/brace-on-a-later-line]
[fixture: multi-line-values/brace-on-a-later-line-comment-only]
[fixture: multi-line-values/brace-on-a-later-line-directive-only]
[fixture: multi-line-values/brace-on-a-later-line-comment-inside-only]
[fixture: multi-line-values/brace-on-the-next-line]
[fixture: multi-line-values/brace-after-a-directive]

### キーワードの大文字小文字

キーワード `title`、`x-axis`、`y-axis`、`accTitle`、`accDescr`、
`quadrant-1` から `quadrant-4` は、
mermaid.js の文書の例が使う大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。
mermaid.js はどれも大文字小文字を問わずに読み、Db は同じです。
`Title` と `X-Axis` も文を始めます。
`classDef` は、書かれた大文字小文字のまま印字します。
（[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)）。
クラスの名前は、大文字小文字も残します。

[fixture: keyword-case/statement-keywords-one-form]
[fixture: keyword-case/quadrant-3-4-one-form]
[fixture: keyword-case/accessibility-keywords-one-form]

入力
([keyword-case/statement-keywords-one-form-input.mmd](../tests/fixtures/quadrant/keyword-case/statement-keywords-one-form-input.mmd)):

```mmd
quadrantChart
Title T
X-AXIS L
Y-Axis B
Quadrant-1 A
QUADRANT-2 B
```

出力
([keyword-case/statement-keywords-one-form-output.mmd](../tests/fixtures/quadrant/keyword-case/statement-keywords-one-form-output.mmd)):

```mmd
quadrantChart
  title T
  x-axis L
  y-axis B
  quadrant-1 A
  quadrant-2 B
```

### コメント

コメントは、単位が始まる所の `%%` で始まり、行の終わりまで続きます。
単独の行のコメントは、後ろの文と同じ段に置き、
テキストと印は書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したコメント行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。
最後の文の後のコメント行は、その後ろに残ります。
ヘッダーより前のコメント行は 1 列目に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
title、アクセシビリティのテキスト、説明ブロック、文字列の中の `%%` は、
その文字です。
点の角括弧の中の `%%` は、入力を拒否させます。

[fixture: comments/comment-line-at-the-level-of-the-next-statement]
[fixture: comments/comment-line-at-the-end]
[fixture: comments/comment-line-before-the-header]
[fixture: comments/comment-line-only]
[fixture: comments/comment-mark-in-an-accessibility-text]
[fixture: comments/comment-lines-and-empty-lines]
[fixture: comments/bare-percent-comment]
[fixture: comments/comment-line-ending-ignored-semicolon-trailing-whitespace-removed]

文の後ろのコメントは文の行に残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
前のものに接するコメントの前にも空白 1 つを置きます。
mermaid.js は、1 文字の単位に接した `%%` を、
その文字と一緒に読みます（既知の差異 `comment-takes-character`）。
そのため、象限か軸のラベルが 1 文字の単位で終わるときは、
`%%` を接したまま残します。
`x-axis L%% c` は拒否され、`quadrant-1 a b%% c` のテキストは `a` です。
`quadrant-1 High%% c` は `quadrant-1 High %% c` と印字します。
英字の連なり、数字の連なり、矢印、文字列は、2 文字以上の単位です。
`accDescr` ブロックの後の `%%` も接したまま残します。
そこでは、前に空白を置くと拒否されます。

[fixture: comments/comment-after-a-statement-spaced]
[fixture: comments/comment-after-a-statement-touching]
[fixture: comments/comment-after-a-longer-unit-touching]
[fixture: comments/comment-glued-to-a-one-character-word-kept]
[fixture: comments/comment-glued-to-a-style-kept]
[fixture: comments/comment-takes-a-character-kept]
[fixture: comments/comment-after-a-description-block]

入力
([comments/comment-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/quadrant/comments/comment-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
quadrantChart
      %% a
title T
%% b
quadrant-1 A
```

出力
([comments/comment-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/quadrant/comments/comment-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
quadrantChart
  %% a
  title T
  %% b
  quadrant-1 A
```

入力
([comments/comment-after-a-statement-spaced-input.mmd](../tests/fixtures/quadrant/comments/comment-after-a-statement-spaced-input.mmd)):

```mmd
quadrantChart
quadrant-1 ab   %% c
A: [0.3, 0.6]  %% d
```

出力
([comments/comment-after-a-statement-spaced-output.mmd](../tests/fixtures/quadrant/comments/comment-after-a-statement-spaced-output.mmd)):

```mmd
quadrantChart
  quadrant-1 ab %% c
  A: [0.3, 0.6] %% d
```

### 指令

指令は元の単位の間に残します。
同じ印字行の中では、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
単独の行にある指令は、後ろの文と同じ段に置きます。
1 行の 2 つの文の間にある閉じたディレクティブは、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したディレクティブ行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: directives/directive-line-at-the-level-of-the-next-statement]
[fixture: directives/directive-line-before-the-header]
[fixture: directives/directive-after-a-statement-spaced]
[fixture: directives/directive-after-a-statement-touching]
[fixture: directives/directive-between-keyword-and-text]
[fixture: directives/directive-inside-a-text]
[fixture: directives/directive-between-colon-and-bracket]
[fixture: directives/directive-inside-a-coordinate]
[fixture: directives/directive-over-several-lines]
[fixture: directives/directive-and-comment-on-a-line]

ヘッダーの行に残る `title` や説明ブロックと、
その前のディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: directives/before-header-line-description-block-spaced]
[fixture: directives/before-header-line-title-spaced]

元は同じ行にあった単位を別の行へ分けるときは、
間のディレクティブを次の単位に付けます。
右側の接触・分離は保ち、左側の接触は切れます。
ただし、元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。

[fixture: quadrant/directives/directive-between-two-statements-moves-with-the-next]

入力
([directives/directive-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/quadrant/directives/directive-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
quadrantChart
    %%{init: {}}%%
title T
```

出力
([directives/directive-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/quadrant/directives/directive-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
quadrantChart
  %%{init: {}}%%
  title T
```

入力
([directives/directive-between-keyword-and-text-input.mmd](../tests/fixtures/quadrant/directives/directive-between-keyword-and-text-input.mmd)):

```mmd
quadrantChart
quadrant-1 %%{init: {}}%% A
x-axis%%{init: {}}%%L
```

出力
([directives/directive-between-keyword-and-text-output.mmd](../tests/fixtures/quadrant/directives/directive-between-keyword-and-text-output.mmd)):

```mmd
quadrantChart
  quadrant-1 %%{init: {}}%% A
  x-axis %%{init: {}}%% L
```

### フロントマターの YAML

フロントマターは、ほかの場所の YAML と同じく、
Prettier が YAML として整形します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
正しい YAML でないフロントマターの YAML は、書かれたまま残します。
フロントマターの title の値は、書かれたまま残します。

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/title-and-statement]
[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/quadrant/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:
    quadrantChart:
        chartWidth:  400
---
quadrantChart
title X
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/quadrant/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config:
  quadrantChart:
    chartWidth: 400
---
quadrantChart
  title X
```

### 行区切り文字

この図種では、U+2028 と U+2029 は、U+00A0 と同じに単語の文字です。
テキスト、名前、title、アクセシビリティのテキスト、クラスの名前の中にあります。
テキストと名前の両端では、隣の空白、タブ、垂直タブ、改ページと一緒に落とします。
U+3000 と U+FEFF も同じです。
こうした文字の表示はエディタによって変わるので、
テキストはない形のほうが読みやすくなります。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。
書かれた形を読む対象の版はどれも、同じ図を描きます。
`quadrant-1 A` に U+2028 が続けば `quadrant-1 A` と印字し、`x-axis`、U+2028、
`L --> R` は `x-axis L --> R` と印字します。
[行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
に要る場合は残します（[`;` を含む行](./compatibility.ja.md#-を含む行)）。
`x-axis style`、U+2028、`--> ":#x;"` で取り除くと、
mermaid.js は 2 つ目のテキストを `;` なしで読みます。

[test: quadrant: U+2028 that the line rule needs stays before an arrow]
[test: quadrant: U+2028 after a string that the line rule needs stays]
[test: quadrant: U+2029 before spaces that the line rule needs stays]
[test: quadrant: U+2028 before a directive that the line rule needs stays]

これらだけのテキストは残します。
取り除くと mermaid.js がその行を拒否するか、軸の 2 つ目のテキストでは、
1 つ目の後ろに矢印が付くためです。
テキストと名前は `-` で始められないので、`-` が続くものは `-` より前を残し、
末尾はほかと同じに落とします。
`quadrant-1`、空白、U+2028、`-A`、U+2028 で落とすのは、最後の U+2028 だけです。
テキストか名前の先頭、または文を終えるテキストの末尾との間に、
こうした文字しかないディレクティブは、離して印字します。
`quadrant-1 %%{x}%%`、U+2028、`A` は `quadrant-1 %%{x}%% A` と印字します。
空白とタブの連なりを空白 1 つにするかは、落とすものを除いて読みます。
`quadrant-1 A  B %%{x}%%` に U+2028 が続けば `quadrant-1 A B %%{x}%%`
と印字します。
`;` が行の終わりを決める行は書かれたまま印字するので、こうした文字も残ります。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
テキストの後に続くものは、ほかのテキストの後と同じに印字します。
行末の `;` は落とすので、`quadrant-1 A`、U+2028、
`;` は `quadrant-1 A` と印字し、U+2028 か U+2029 の後のコメントは、
次の行に移ります。
mermaid.js が、その文字をコメントと一緒に取り除くためです。
矢印があって 2 つ目のテキストがない軸のテキストは、末尾のものを残します。
mermaid.js はそのテキストの後ろに矢印を付けるので、
それらは描かれるものの中にあり、`x-axis A`、U+00A0、`-->` から U+00A0 を除くと、
読む対象の版すべてで別のテキストが描かれます。
文字列の引用符の中にあるものは書かれたまま残し、文字列の後に続くものは、
テキストの末尾のものと同じに落とします。
`quadrant-1 "A"` に U+2028 が続けば `quadrant-1 A` と印字します。
テキストの途中のものを残すのは、
[テキストの中の空白文字](./printed-form.ja.md#木が丸ごと持つテキスト)は、
書かれたまま印字するからです。
その隣の空白とタブの連なりは、ほかの連なりと同じに空白 1 つに印字します。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
title とアクセシビリティのテキストは、それらを両端で落とします。
説明ブロックのテキストについては、
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
を参照してください。
title とアクセシビリティのテキストの先頭にあり、
後ろにテキストが続く U+2028 と U+2029 は、キーワードの後の隙間にあり、
空白 1 つに印字します（`title`、空白、U+2028、`T` は `title T` に印字します）。
後ろにディレクティブ、テキストの順に続くものは残します。
ディレクティブだけのタイトルは、U+2028 か U+2029 がディレクティブに接し、
後ろに何もないとき、それを除きます（`title`、空白、U+2028、`%%{x}%%` は、
タイトルのすぐ後に文が続くか、そこでテキストが終わるとき、
`title %%{x}%%` と印字します）。
ここで除くのは、区切るタイトルのテキストがないディレクティブの前にある、
目に見えない行区切り文字です。
それらを含む隙間は、[行区切り](./sequence.ja.md#行区切り)が、
空白とタブと同じに印字する所を除いて、書かれたまま印字します。
対象にするどの版も、2 つの語の間の U+2028 を、テキストの 1 文字として描きます。
`quadrant-1 a `、U+2028、`b` は、`quadrant-1 a b` より広く描かれます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: U+2028 between the words of a text]
[test: U+2029 between the words of a text] [test: U+2028 at the end of a text]
[test: U+2028 between a statement and the next]
[test: U+2028 between the words of a title] [test: U+2028 after a title keyword]
[test: U+2028 at the end of a title] [test: U+2028 in the name of a point]
[test: U+2028 in an accessibility text] [test: U+2028 in a string]
[test: U+2028 around the arrow of an axis] [test: U+2028 in the name of a class]
[test: U+2028 at the start of a title] [test: U+2029 at the start of a title]
[test: U+2028 before the directive of a title of directives only]
[test: U+2029 before the directive of a title of directives only]
[test: a whitespace character that is no space or tab at the start of a title, in each group]
[test: a whitespace character that is no space or tab at the start and at the end of an accessibility line, in each group]

[test: U+2028 before the directive of a title of directives only at the end of the text]
[test: U+2029 before the directive of a title of directives only at the end of the text]

[test: U+2028 at the end of the name of a point]
[test: U+2029 at the start of the name of a point]
[test: U+2028 at the start of a text]
[test: U+2029 and spaces at the end of a text]
[test: U+2028 before a class mark of a point]
[test: U+2028 at the end of the x-axis before a comment at the end of the text]
[test: U+2029 at the end of the x-axis before a comment at the end of the text]
[test: U+2028 alone as a text]
[test: U+2028 alone as the second text of an axis]
[test: U+2028 at the end of a text before a comment]
[test: U+2028 at the end of a text before a directive]
[test: U+2028 after a directive that touches a text]
[test: U+00A0 and a semicolon after a directive that touches a text]
[test: U+00A0 after the directives that touch the texts of an axis]
[test: U+00A0 after a directive that touches the name of a point]
[test: U+2028 at the end of a text before a semicolon]
[test: U+2028 at the end of a text on a line that a semicolon keeps together]
[test: U+2028 at the end of a text before a directive and a U+2028]
[test: U+2028 on both sides of a directive at the start of a text]
[test: U+2028 between a directive and a text]
[test: U+00A0 before the arrow of an axis without a second text]
[test: a form feed and U+2028 at the start of a text]
[test: a vertical tab between two U+2028 at the end of a text]
[test: U+2028 and a vertical tab at the start of the name of a point]
[test: a vertical tab between two U+00A0 after a text in quotes]
[test: a form feed between two U+2028 before the arrow of an axis with two texts]
[test: U+00A0 before a long arrow of an axis without a second text]
[test: U+00A0 before a longer arrow of the y-axis without a second text]
[test: U+2028 on both sides of a `-` text]
[test: U+2028 after a name that starts with a `-`]
[test: a directive and U+2028 before a `-` text that U+2028 ends]
[test: two spaces in a text that a directive and U+2028 end]
[test: two spaces in a string that a directive and U+2028 follow]
[test: a string before a directive that holds a quote and U+2028]
[test: two spaces in both texts of an axis before a directive and U+2028]
[test: two spaces in a `-` text that a directive and U+2028 end]
[test: U+2028 after a text on a line that keeps its statements together]
[test: spaces before U+2028 between the words of a text]
[test: spaces around U+00A0 between the words of a text]
[test: spaces before U+2028 in a string] [test: spaces before U+2028 in a title]
[test: U+3000 and U+FEFF at the ends of a text and a name]
[test: U+2028 after a text in quotes]
[test: U+00A0 after the strings of an axis]
[test: U+2028 after a string that needs quotes]
[test: U+2028 after a Markdown string]
[test: U+2028 after a text in quotes before a comment]
[test: U+2028 after a text in quotes before a semicolon]
[test: U+2028 between the quotes at the ends of strings]
[test: U+2028 before a `-` at the start of a text]
[test: U+FEFF before a `-` at the start of a name]
[test: a tab and U+2029 between the words of a text]
[test: spaces after U+2028 between the words of a text]
[test: spaces beside U+2028 in a Markdown string]
[test: spaces beside U+2028 and U+2029 in the texts of an axis]
[test: spaces beside U+2028 in an accDescr line]

### 空白文字

空白、タブ、垂直タブ、改ページは、単位の間の空白です。
印字が空白を選ぶ所では、空白の連なりと同じに空白 1 つにし、
行頭と行末では落とします。
テキスト、文字列、アクセシビリティのテキストの中では文字で、そのまま残ります。
U+00A0、U+3000、U+FEFF は単語の文字で、テキストと名前の途中と、
クラスの名前の中では、そのまま残ります。
テキストと名前の両端では落とします（[行区切り文字](#行区切り文字)を参照）。
`\u00a0` を U+00A0 として表すと、`quadrant-1 a\u00a0b` を残すのは、
対象にするどの版も、`  quadrant-1 a b` では、
異なるテキストを描くためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
ただし、点の `:`、角括弧、コンマの周りと、
アクセシビリティの文のコロンと括弧の周りでは、mermaid.js が空白として読むので、
その場所に空白を印字します。
対象にする版の mermaid.js はすべて、そこに印字する空白で描いても、
書かれた文字で描いたのと同じ図になります。
下のテストのうち、コロン、角括弧、コンマ、波括弧の例の両方のテキストを、
それぞれの版で描きました。
SVG は同じか、
両方とも拒否されました（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
印字する空白は、点の `:`、角括弧、コンマについては[点](#点)が、
アクセシビリティの文のコロンと括弧については
[title とアクセシビリティの文](#title-とアクセシビリティの文)と
[空の説明ブロック](#空の説明ブロック)が定めるものです。
アクセシビリティの文は、図に 1 つの title か説明を与えるので、
コロンはキーのコロンです。
空白とタブについて、点の角括弧の内側とコンマの前は空白なし、
コンマの後は空白 1 つで、アクセシビリティの文のコロンの前は空白なし、
後は空白 1 つという形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
説明ブロックを開く波括弧の前は空白 1 つ、空の波括弧の内側は空白なしという形も、
同じ規則が空白とタブに与えます。
点の `]` の後では受理されません（[行区切り文字](#行区切り文字)を参照）。

[test: U+00A0 between the words of a text]
[test: U+3000 between the words of a text]
[test: U+FEFF between the words of a text]
[test: a form feed between the words of a text]
[test: U+00A0 at the end of a text] [test: U+00A0 around the text of a title]
[test: U+00A0 before the name of a point]
[test: U+00A0 around the colon and the brackets of a point]
[test: U+00A0 inside the brackets of a point]
[test: a form feed after the bracket of a point]
[test: U+00A0 around the colon of accTitle]
[test: U+00A0 inside a description block]
[test: U+00A0 inside an empty description block]
[test: U+00A0 around the arrow of an axis] [test: U+00A0 in the name of a class]
