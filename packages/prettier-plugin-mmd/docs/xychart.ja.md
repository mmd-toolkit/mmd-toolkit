# XY チャートの整形規則

英語版: [xychart.md](./xychart.md)

prettier-plugin-mmd が XY チャートをどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各規則でその条件を説明します。
XY チャートは、ヘッダーと、その後に続く文でできています。
文は区切りを要さず、1 行に複数の文を書けます。
引用符なしのテキストの単位の間の空白は、以下の各規則の形にします。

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
文法は文の字下げを禁じていません（sankey とは違います）。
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
([indentation/statements-one-level-deeper-input.mmd](../tests/fixtures/xychart/indentation/statements-one-level-deeper-input.mmd)):

```mmd
xychart
title T
   x-axis [a]
 line [1]
```

出力
([indentation/statements-one-level-deeper-output.mmd](../tests/fixtures/xychart/indentation/statements-one-level-deeper-output.mmd)):

```mmd
xychart
  title "T"
  x-axis [a]
  line [1]
```

### 1 行 1 文

どの文も、自分の行に置きます。
XY チャートでは、文の間に何も要りません（diagrams/xychart.md、図と文）。
そのため、`title T line [1]`、`x-axis [a] line [1]`、`line [1]bar [2]` や、
ヘッダーの行でヘッダーの後に続く文は、1 行に複数の文があります。
それぞれ自分の行に移します。
ほかの図も同じです（[1 行に 1 文](./flowchart.ja.md#1-行に-1-文)を参照）。
ヘッダーの向きは、
ヘッダーの行に残します（[ヘッダーと向き](#ヘッダーと向き)を参照）。
1 行の 2 つの文の間にある閉じたディレクティブは、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
`;` は、改行と同じに文を終わらせます。
文を別々の行に置けば、何も区切らなくなるので、落とします。
先頭にあるとき、続けて 2 つあるとき、最後にあるときも同じです。
[フローチャート](./flowchart.ja.md#セミコロン)と
[スイムレーン](./flowchart.ja.md#セミコロン)でも、
文を終える `;` と最上位で単独の `;` を落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: statements-one-per-line/header-then-title]
[fixture: statements-one-per-line/header-orientation-then-title]
[fixture: statements-one-per-line/title-then-plot]
[fixture: statements-one-per-line/axis-then-plot]
[fixture: statements-one-per-line/statements-touching]
[fixture: statements-one-per-line/plot-then-accessibility]
[fixture: statements-one-per-line/description-block-then-statement]
[fixture: statements-one-per-line/empty-description-block-then-statement]
[fixture: statements-one-per-line/axis-statements-after-a-title]
[fixture: statements-one-per-line/semicolon-between-statements-dropped]
[fixture: statements-one-per-line/semicolons-at-the-start-twice-and-at-the-end-dropped]
[fixture: statements-one-per-line/semicolon-after-the-header-dropped]
[fixture: statements-one-per-line/semicolon-line-alone-dropped]
[fixture: directives/directive-after-the-header-then-statement]
[fixture: statements-one-per-line/directive-between-two-statements-moves-with-the-next]

文字列の中の `;` のように、閉じたディレクティブの外にあって残り、
文を区切らない `;` がある行は、文と `;` をそのままその行に残します。
`x-axis "a;" [b] y-axis c` がそうです。
ただし、説明ブロックの所で分ける場合は別です（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。

[fixture: statements-one-per-line/semicolon-line-kept]
[fixture: statements-one-per-line/semicolon-inside-a-directive-split]

行の規則が読む `;` がある行では、文を動かしません。
mermaid.js の行の規則は、`style` か `classDef`、その後の `:`、その後の、
`:` との間に空白のない `#`、その後の `;` を持つ行の、最後の `;` を取り除きます。
文字列やアクセシビリティのテキストの中に、そのような行を書けます。
そこから文を動かしたり、`;` を落としたりすると、どの `;` が最後かが変わり、
テキストも変わります。
`title "style:#c;d" line [1];` は、文を別々の行に置いて `;` を落とすと、
別の title になります。
そのような行の文はその行に残し、文の間の空白はほかと同じに整え、
ただし `:` とその後の `#` の間の空白は、
あるかないかを保ちます（flowchart
の[セミコロン](./flowchart.ja.md#セミコロン)を参照）。
`;` は、書かれたままにします（詳しくは、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行) を参照）。
そのような行でも、説明ブロックの所で分ける場合は別で、
[`;` を含む行](./compatibility.ja.md#-を含む行) のとおりです。
そのような行では、
引用符付きのタイトルとその後のプロットの間を空白 1 つにします。
閉じる引用符とプロットのキーワードがすでにプロットの始まりを示すので、
それより広い隙間は境界を示すために要りません。
その行がヘッダーの行であるときも、文はまとめて、ヘッダーの下の 1 行に移します。
どちらでも規則が無視する `;` は同じだからです。
`xychart title "style:#c;d" line [1];` は、`xychart` と、
次の行の `title "style:#c;d" line [1];` に印字します。
ヘッダーの直後の空白は、U+2028 と no-break space も含めて、
そこでは印字しません。
その行は、文か、文の前のディレクティブが、字下げの位置から始まります。
行の末尾にある、規則が無視する `;` は落とします。
ただし、次の 2 つの場合は残します。
`title "style:#c;d" line [1];` のように、
落とすと行に残る `;` が無視される側になる場合と、
`;` が閉じていないディレクティブを終わらせる場合です。
次の行に `line [2]` がある `title "style:#x" line [1] %%{x:y;` では、
`;` がないと、ディレクティブが改行まで取ります。
どちらも、
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行) のとおりです。
[フローチャート](./flowchart.ja.md#セミコロン)と
[スイムレーン](./flowchart.ja.md#セミコロン)でも、
この行末の無視される `;` を落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
落とした場合は、印字した行に規則が読む `;` がないので、
その空白はほかと同じに整え、続けて並ぶ値の間と値リストの前は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
続けて並ぶ値の間の空白とタブを印字するように、空白 1 つにします。

[fixture: statements-one-per-line/line-rule-line-with-a-dropped-semicolon-formats-the-gap]
[fixture: statements-one-per-line/line-rule-line-kept-together]
[fixture: statements-one-per-line/line-rule-line-ending-semicolon-after-unclosed-directive-kept]
[fixture: statements-one-per-line/line-rule-title-plot-gap-one-space]
[fixture: statements-one-per-line/line-rule-line-after-the-header-moved]
[fixture: statements-one-per-line/line-rule-line-gap-between-colon-and-hash-touching-kept]
[fixture: statements-one-per-line/line-rule-line-gap-between-colon-and-hash-becomes-one-space]
[test: a statement of a kept XY chart line without the U+2028 before it]
[test: a statement of a kept XY chart line without the no-break space after the orientation]

mermaid.js は、数字を含む引用符なしの title が軸の文の後ろに続くと、
拒否することがあります。
軸の文と同じ行にあるとき、`;` の後ろにあるとき、
それらの行の後の行にあるときです（既知の差異
`title-digit-after-axis-statement`）。
仕様はそれを受理し、mermaid.js も、自分の行に置いた同じ title は受理します。
そのため、`x-axis A; title Q1` を分けると、mermaid.js が拒否していた入力が、
仕様の読みの Db のまま受理されるようになります。
規則はこの行でも変えません。
整形が守るのは、mermaid.js が受理する入力の Db で、受理する入力が、
分けたことで別の読みになることはありません。

[fixture: statements-one-per-line/axis-then-title-with-a-digit-split]
[fixture: statements-one-per-line/axis-band-then-title-with-a-digit-split]
[fixture: statements-one-per-line/range-then-title-with-a-digit-split]

入力
([statements-one-per-line/header-orientation-then-title-input.mmd](../tests/fixtures/xychart/statements-one-per-line/header-orientation-then-title-input.mmd)):

```mmd
xychart horizontal title T
line [1]
```

出力
([statements-one-per-line/header-orientation-then-title-output.mmd](../tests/fixtures/xychart/statements-one-per-line/header-orientation-then-title-output.mmd)):

```mmd
xychart horizontal
  title "T"
  line [1]
```

入力
([statements-one-per-line/statements-touching-input.mmd](../tests/fixtures/xychart/statements-one-per-line/statements-touching-input.mmd)):

```mmd
xychart
line [1]bar [2]
title "T"line [3]
```

出力
([statements-one-per-line/statements-touching-output.mmd](../tests/fixtures/xychart/statements-one-per-line/statements-touching-output.mmd)):

```mmd
xychart
  line [1]
  bar [2]
  title "T"
  line [3]
```

入力
([statements-one-per-line/line-rule-line-kept-together-input.mmd](../tests/fixtures/xychart/statements-one-per-line/line-rule-line-kept-together-input.mmd)):

```mmd
xychart
title "style:#c;d" line [1];
```

出力
([statements-one-per-line/line-rule-line-kept-together-output.mmd](../tests/fixtures/xychart/statements-one-per-line/line-rule-line-kept-together-output.mmd)):

```mmd
xychart
  title "style:#c;d" line [1];
```

### 空行

連続する空行は 1 つの空行にします。
ヘッダーと最初の文の間にも、テキストの最後にも、空行は置きません。
空行は Db に入りません。
空行の形は Prettier
がコードで印字するものと同じです（[空行](./flowchart.ja.md#空行)を参照）。
Prettier は、テキストやブロックの先頭と、テキストの最後に空行を置きません。
ヘッダーの前と、ヘッダーと最初の文の間と、最後の文の後に空行を置かない形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/runs-become-one]
[fixture: blank-lines/none-after-the-header]
[fixture: blank-lines/none-at-the-end]
[fixture: blank-lines/one-kept-between-statements]
[fixture: blank-lines/around-comment-lines]
[fixture: blank-lines/whitespace-only-lines]
[fixture: blank-lines/after-a-description-block]

入力
([blank-lines/runs-become-one-input.mmd](../tests/fixtures/xychart/blank-lines/runs-become-one-input.mmd)):

```mmd
xychart
title A



line [1]
```

出力
([blank-lines/runs-become-one-output.mmd](../tests/fixtures/xychart/blank-lines/runs-become-one-output.mmd)):

```mmd
xychart
  title "A"

  line [1]
```

### ヘッダーと向き

ヘッダーの `xychart` と `xychart-beta` は、書かれた名前で印字します。
mermaid.js はどちらも同じ図種として読みますが、
対象にする版に `xychart-beta` だけを検出するものがあるため、名前を保ちます。
別の大文字小文字で書いた `xychart-beta` は、小文字で印字します。
それを読む版はどれも同じに読み、別の大文字小文字を拒否する版があるからです。
詳しくは [ヘッダーの名前](./compatibility.ja.md#ヘッダーの名前)
を参照してください。
残す版は
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。
2 つ目以降のヘッダーは自分の行に置き、取り除きません。
向きを持つ後のヘッダーは向きを変えるからです。
向きのない後のヘッダーは何も変えませんが、これも残します。
隙間にコメント行か、行の始めの指令があるヘッダーは、その改行を保ち、
続きの列をヘッダーより 1 段深くそろえます（[複数行の文](#複数行の文)を参照）。
コメントは行の終わりまでを取るので、
コメント行の後の `horizontal` は自分の行に置きます。
Prettier も、行コメントの後ろのものを次の行に印字します。
コメントの行に `horizontal` を続けた形（`xychart %% c horizontal`）では、
mermaid.js は別の図を描きます。
コメントが `horizontal` を取るからです。

[fixture: header-and-orientation/plain-header]
[fixture: header-and-orientation/beta-header-kept]
[fixture: header-and-orientation/header-only]
[fixture: header-and-orientation/vertical-kept]
[fixture: header-and-orientation/second-header-on-its-own-line]
[fixture: header-and-orientation/second-header-without-orientation-kept]
[fixture: header-and-orientation/second-header-on-the-line-of-the-first]
[fixture: header-and-orientation/second-header-spelling-and-case-kept]
[fixture: header-and-orientation/trailing-whitespace-dropped]
[fixture: header-and-orientation/comment-after-the-header]
[fixture: header-and-orientation/comment-glued-to-the-header]
[fixture: header-and-orientation/directive-after-the-header]
[fixture: header-and-orientation/directive-glued-to-the-header]
[fixture: header-and-orientation/comment-line-between-the-header-and-the-orientation-kept]
[fixture: multi-line-statements/header-orientation-joined]
[fixture: header-and-orientation/directive-line-between-the-header-and-the-orientation-kept]

向きは、ヘッダーの行に、空白 1 つの後ろに置きます。
mermaid.js は向きを、あらゆる種類の空白の後でも、空白と改行の後でも読みます。
改行は字句解析器にとって空白なので、向きはヘッダーの行に移し、
誰にも見えない行末の空白を残しません（[複数行の文](#複数行の文)を参照）。
ヘッダーと向きの間の空白とタブに与える空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier が `return  x` を `return x;` と印字するのと同じです。
向きは書かれた大文字小文字のまま印字します。
小文字の `horizontal` だけが横向きにし、`Horizontal` は縦向きにするので、
大文字小文字は Db に入っています。

[fixture: header-and-orientation/orientation-after-one-space]
[fixture: header-and-orientation/orientation-after-a-tab]
[fixture: header-and-orientation/orientation-on-the-next-line-joined]
[fixture: header-and-orientation/orientation-on-the-next-line-after-a-tab]
[fixture: header-and-orientation/orientation-case-kept]
[fixture: header-and-orientation/orientation-upper-case-kept]
[fixture: header-and-orientation/orientation-and-comment]

入力
([header-and-orientation/second-header-on-its-own-line-input.mmd](../tests/fixtures/xychart/header-and-orientation/second-header-on-its-own-line-input.mmd)):

```mmd
xychart
xychart horizontal
line [1]
```

出力
([header-and-orientation/second-header-on-its-own-line-output.mmd](../tests/fixtures/xychart/header-and-orientation/second-header-on-its-own-line-output.mmd)):

```mmd
xychart
  xychart horizontal
  line [1]
```

入力
([header-and-orientation/orientation-after-one-space-input.mmd](../tests/fixtures/xychart/header-and-orientation/orientation-after-one-space-input.mmd)):

```mmd
xychart  horizontal
line [1]
```

出力
([header-and-orientation/orientation-after-one-space-output.mmd](../tests/fixtures/xychart/header-and-orientation/orientation-after-one-space-output.mmd)):

```mmd
xychart horizontal
  line [1]
```

### テキストの単位

引用符なしの文字列（title、軸の title、プロットの title、分類）は、
単位でできています。
単位は、文字の連なり、数字の連なり、`-`、`_`、`.`、`+`、`=`、`*`、`&`、
`#` の 1 文字のどれかです。
単位の間の空白は Db に入りません（`title Two   words` も `title Two words` も、
title は `Twowords`）。
空白の連なりは空白 1 つにします。
接している単位は、接したままにします。
単位が接しているかどうかは読みに入るからです。
キーワードは、後ろに単語の文字が続かないときだけキーワードなので、
`x-axis Title1 --> 5` の title は `Title` で、その後ろが範囲ですが、
`x-axis Title 1 --> 5` は、`Title` がキーワードになるので、
対象にするどの版も拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`x-axis a-1 --> 2` の title は `a` で、範囲は数 `-1` から始まります。
`-` と `1` の間に空白を置くと、単語 `-` と数 `1` になり、別の図になります。
離れている単位も、つなげません。
`title ba r` の title は `bar` ですが、`title bar` は、
`bar` がキーワードなので違います。
そのため、印字が変えるのは空白の量だけです。
軸の title とその後ろのデータの間、分類の単語の間も同じです。
空白とタブがある所の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
文字列と分類の単位の間は、
間に空白の連なりがあっても同じに描かれるテキストの語と語の間として、
軸の title とデータの間は、並んで続く値の間としてです。

[fixture: text-units/title-words-apart]
[fixture: text-units/title-words-apart-by-a-tab]
[fixture: text-units/words-touching-kept]
[fixture: text-units/words-and-a-hash-apart-and-touching]
[fixture: text-units/axis-title-words-apart]
[fixture: text-units/plot-title-words-apart]
[fixture: text-units/plot-title-digits-touching-kept]
[fixture: text-units/category-words-apart]
[fixture: text-units/category-digits-touching-kept]
[fixture: text-units/title-then-range-touching-kept]
[fixture: text-units/title-then-range-apart]
[fixture: text-units/hyphen-and-number-touching-kept]
[fixture: text-units/hyphen-and-number-apart-kept]
[fixture: text-units/directive-between-words-touching]
[fixture: text-units/directive-between-words-apart]
[fixture: text-units/directive-between-words-on-one-side]
[fixture: text-units/directive-inside-a-category-word]

行末にあるテキストの後ろの空白とタブは落とします。
Prettier が行末の空白とタブを除くので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が除きます。
テキストのそれ以外の端の空白も落とします。

[fixture: text-units/whitespace-at-the-ends-dropped]

入力
([text-units/title-words-apart-input.mmd](../tests/fixtures/xychart/text-units/title-words-apart-input.mmd)):

```mmd
xychart
title   Two    words
```

出力
([text-units/title-words-apart-output.mmd](../tests/fixtures/xychart/text-units/title-words-apart-output.mmd)):

```mmd
xychart
  title Two words
```

入力
([text-units/title-then-range-touching-kept-input.mmd](../tests/fixtures/xychart/text-units/title-then-range-touching-kept-input.mmd)):

```mmd
xychart
x-axis Title1 --> 5
x-axis T1-->2
```

出力
([text-units/title-then-range-touching-kept-output.mmd](../tests/fixtures/xychart/text-units/title-then-range-touching-kept-output.mmd)):

```mmd
xychart
  x-axis Title1 --> 5
  x-axis T1 --> 2
```

### 角括弧とコンマ

分類と値は、角括弧の間に置きます。
空白とタブについて、その空白は、Prettier がコードで印字するとおりに、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
キーワードや文が取る値を開く `[` の前は、キーワードや title の後ろでも、
`x-axis[a]`、`line T[1]`、`bar"Costs"[1,2]` のように接して書かれていても、
空白 1 つにします。
キーワードの後ろでは、
Prettier が `return  [800, 600]` を `return [800, 600];`
と印字するのと同じです。
title の後ろでは、続く値の間と同じで、
Prettier が CSS の `margin: 1px    2px;` を `margin: 1px 2px;`
と印字するのと同じです。
`[` の後と `]` の前に空白は置きません。
コンマの前に空白は置かず、後ろに空白 1 つを置きます（`[jan, feb, mar]`）。
Prettier が `[ 1,2 ]` を `[1, 2]` と印字するのと同じです。
キーワードとその後ろの文字列は、
空白 1 つで離します（`title"T"` は `title "T"` と印字します）。
Prettier が `return  x` を `return x;` と印字するのと同じです。
この空白はどれも Db に入らず、単位の読みも変えません。
角括弧、コンマ、引用符は単語の文字ではないからです。

[fixture: brackets-and-commas/spaces-inside-and-around-commas]
[fixture: brackets-and-commas/bracket-touching-the-keyword]
[fixture: brackets-and-commas/bracket-touching-the-title]
[fixture: brackets-and-commas/bracket-touching-a-string]
[fixture: brackets-and-commas/values-with-spaces]
[fixture: brackets-and-commas/values-with-tabs]
[fixture: brackets-and-commas/quoted-categories]
[fixture: brackets-and-commas/one-category-and-one-value]
[fixture: brackets-and-commas/keyword-and-string-one-space]
[fixture: brackets-and-commas/keyword-and-words-one-space]
[fixture: brackets-and-commas/comma-after-a-string-category]

入力
([brackets-and-commas/spaces-inside-and-around-commas-input.mmd](../tests/fixtures/xychart/brackets-and-commas/spaces-inside-and-around-commas-input.mmd)):

```mmd
xychart
x-axis [ jan ,feb,  mar ]
```

出力
([brackets-and-commas/spaces-inside-and-around-commas-output.mmd](../tests/fixtures/xychart/brackets-and-commas/spaces-inside-and-around-commas-output.mmd)):

```mmd
xychart
  x-axis [jan, feb, mar]
```

入力
([brackets-and-commas/bracket-touching-a-string-input.mmd](../tests/fixtures/xychart/brackets-and-commas/bracket-touching-a-string-input.mmd)):

```mmd
xychart
x-axis"T"[a]
bar"Costs"[1,2]
```

出力
([brackets-and-commas/bracket-touching-a-string-output.mmd](../tests/fixtures/xychart/brackets-and-commas/bracket-touching-a-string-output.mmd)):

```mmd
xychart
  x-axis "T" [a]
  bar "Costs" [1, 2]
```

### 範囲

範囲の矢印は、前後に空白 1 つを置きます（`4000 --> 11000`）。
接して書かれていても（`4000-->11000`）、空白がいくつあっても同じです。
矢印は、2 つのものの間の記号の前後の空白とタブに空白 1 つを与える、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は `x = 4000+11000` を `x = 4000 + 11000;` と印字します。
矢印の周りの空白は Db に入りません。
符号の有無によらず、矢印に接した数が、
矢印の一部と読まれることもありません（`1-->-2` と `1 --> -2` は同じ範囲です）。
mermaid.js の文書は、矢印を空白つきで書いています。
範囲の前にある引用符なしの title は、
[テキストの単位](#テキストの単位)に従います。
接して書かれていれば範囲に接したまま（`x-axis Title1 --> 5`）、そうでなければ、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
並んで続く値の間の空白とタブに与える空白 1 つで離します。

[fixture: ranges/arrow-touching] [fixture: ranges/arrow-with-more-whitespace]
[fixture: ranges/arrow-touching-on-one-side]
[fixture: ranges/negative-end-after-the-arrow]
[fixture: ranges/range-after-a-string-title]
[fixture: ranges/range-after-the-keyword]
[fixture: ranges/empty-string-title-before-a-range]

入力
([ranges/arrow-touching-input.mmd](../tests/fixtures/xychart/ranges/arrow-touching-input.mmd)):

```mmd
xychart
y-axis Revenue 4000-->11000
x-axis 0-->10
```

出力
([ranges/arrow-touching-output.mmd](../tests/fixtures/xychart/ranges/arrow-touching-output.mmd)):

```mmd
xychart
  y-axis "Revenue" 4000 --> 11000
  x-axis 0 --> 10
```

### 値とラベル

値とその後ろのラベルは、空白 1 つで離します（`20 "peak"`）。
接して書かれていても（`10"peak"`）同じです。
mermaid.js は、ラベルが値に接していても離れていても同じに読みます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、
並んで続く値の間の空白とタブを空白 1 つにします。
Prettier が CSS の `margin: 1px    2px;` を印字すると、
`margin: 1px 2px;` になるためです。

ラベルの後ろのコンマの前に、空白は置きません。
Prettier はコンマの前に空白を置かず、値のラベルの後ろのコンマにも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブについてこの形を与えます。

[fixture: values-and-labels/label-touching-the-value]
[fixture: values-and-labels/label-with-more-whitespace]
[fixture: values-and-labels/empty-label]
[fixture: values-and-labels/label-on-a-line]

入力
([values-and-labels/label-touching-the-value-input.mmd](../tests/fixtures/xychart/values-and-labels/label-touching-the-value-input.mmd)):

```mmd
xychart
bar [10"peak"]
line [1"a", 2"b"]
```

出力
([values-and-labels/label-touching-the-value-output.mmd](../tests/fixtures/xychart/values-and-labels/label-touching-the-value-output.mmd)):

```mmd
xychart
  bar [10 "peak"]
  line [1 "a", 2 "b"]
```

### 数

範囲の数とプロットの値は、値として読まれ、最短の形で印字します。
`+3` は `3`、`1.50` は `1.5`、`.5` は `0.5` にします。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
分類や title に書かれた同じ数字はテキストで、
`x-axis [007, .5]` の分類は `007` と `.5` です。
書かれたまま残します。
範囲とプロットの `007` は `7`、`-0` は `0` と印字します。
1 語の title の数字は、ほかの 1 語の title と同じに引用符で囲みます。
`title 007` は `title "007"` と印字します（[引用符](#引用符)を参照）。

[fixture: numbers/range-numbers-one-form] [fixture: numbers/values-one-form]
[fixture: numbers/forms-kept] [fixture: numbers/categories-are-texts]
[fixture: numbers/titles-are-texts]

入力
([numbers/values-one-form-input.mmd](../tests/fixtures/xychart/numbers/values-one-form-input.mmd)):

```mmd
xychart
line [.5, 007, -0, 1.50, +3]
```

出力
([numbers/values-one-form-output.mmd](../tests/fixtures/xychart/numbers/values-one-form-output.mmd)):

```mmd
xychart
  line [0.5, 7, 0, 1.5, 3]
```

### 引用符

チャートの title、軸の title、line の title は、1 語なら引用符で囲んで印字し、
分類は、1 語なら引用符なしで印字します。
mermaid.js の文書の例が使う形です（詳しくは、
[テキストの引用符](./compatibility.ja.md#テキストの引用符)を参照）。
`title Sales` は `title "Sales"` と印字し、
`x-axis ["a", "b"]` は `x-axis [a, b]` と印字します。
足す `"` を mermaid.js が HTML の属性の一部として読むときは、
テキストを引用符で囲みません。
詳しくは [`"` で囲む文字列](./compatibility.ja.md#-で囲む文字列)
を参照してください。
1 語とは、ASCII の英字、数字、`_`、`-` だけが、空白なしで続くものです。
mermaid.js は引用符なしのテキストの空白を落とすので（`a b` はテキスト `ab`）、
`"a b"` と `a b` は同じテキストではありません。
そのため、複数の語からなるテキストは、引用符があってもなくても、
書かれたまま残します。
引用符つきの分類は、字句解析器が独立した単位として読む語が、テキストの先頭か、
数字、`_`、`-` の後から始まる場合は、引用符を残します。
その語は、大文字小文字を問わず、キーワード（`title`、`xychart-beta`、`xychart`、
`x-axis`、`y-axis`、`line`、`bar` で、直後に英字、数字、`_` がないもの）と、
向き（`vertical`、`horizontal`）です。
そのため、`"line"` と `"a-line"` は引用符を残し、
`"line1"` と `"Barcelona"` は引用符を外します。
bar の title は、line の title と同じに、引用符で囲んで印字します。
line の title と同じ形になり、プロットの行がそろって読めるからです。
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形) を参照してください。
キーワード以外の単位に接する title は、書かれたまま残します。
`x-axis a-1 --> 2` の `a` がその例で、`-1` が範囲の始まりです。
整形器がそのまま残す行のテキストも、書かれたまま残します。
それ以外の文字列とマークダウン文字列は、書かれたままに印字します。
引用符、テキスト、中の改行、中の空白とタブの連なりを残します。
例外はグラフの title です。
文字列でもマークダウン文字列でも、中の空白とタブの連なりは、
ほかの図種の `title` と同じく、空白 1 つにして印字します。
ただし、
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
が書かれたまま残すテキストに当たる title は、全体を書かれたまま残します。
title のテキストは、引用符の間にあるものです。
引用符の中のディレクティブは、テキストの先頭や末尾にあっても、
title を書かれたまま残します。
引用符の中の `%%` はコメントではなく、
引用符の外のディレクティブは文字列の一部ではないので、どちらも、
title を書かれたまま残す印にはなりません。
引用符の外のディレクティブが title を残すのは、
`white-space` を宣言するときだけです。
空の文字列は、mermaid.js にとってはトークンのないものですが、残し、
何もない所に引用符は足しません。
空の文字列は、文法が受け入れる位置にだけ置かれます。
プロットの title、データの前の軸の title、値のラベルです。

[fixture: quotes/strings-runs-collapsed]
[fixture: quotes/title-ends-runs-collapsed]
[fixture: quotes/title-with-line-break-runs-kept]
[fixture: quotes/title-with-directive-runs-kept]
[fixture: quotes/title-with-tag-runs-collapsed]
[fixture: quotes/title-with-white-space-runs-kept]
[fixture: quotes/title-with-directive-at-ends-runs-kept]
[fixture: quotes/title-with-white-space-frontmatter-runs-kept]
[fixture: quotes/title-beside-marks-runs-collapsed]
[fixture: quotes/title-beside-marks-white-space-runs-kept]
[fixture: quotes/title-with-ignored-semicolon-runs-kept]
[fixture: quotes/title-with-semicolon-runs-collapsed]
[test: U+2028 and a run of spaces in the title of a chart]
[test: U+2029 and a run of spaces in the title of a chart]
[fixture: quotes/axis-and-plot-titles-runs-kept]
[fixture: quotes/category-and-label-runs-kept]
[fixture: quotes/markdown-strings-runs] [fixture: quotes/strings-tabs]
[fixture: quotes/titles-in-quotes] [fixture: quotes/categories-without-quotes]
[fixture: quotes/categories-that-need-quotes]
[fixture: quotes/texts-of-several-words] [fixture: quotes/bar-titles-as-written]
[fixture: quotes/texts-on-a-kept-line-as-written]
[fixture: text-units/hyphen-and-number-touching-kept]
[fixture: quotes/keywords-and-markup-in-strings]
[fixture: quotes/comment-mark-in-a-string]
[fixture: quotes/empty-strings-where-the-grammar-takes-them]
[fixture: quotes/quoted-title-with-a-directive-before-range]

入力
([quotes/titles-in-quotes-input.mmd](../tests/fixtures/xychart/quotes/titles-in-quotes-input.mmd)):

```mmd
xychart
title Sales
x-axis Region [a, b]
y-axis Revenue 0 --> 10
line Plan [1, 2]
title "Plan"
line "Cost" [3]
```

出力
([quotes/titles-in-quotes-output.mmd](../tests/fixtures/xychart/quotes/titles-in-quotes-output.mmd)):

```mmd
xychart
  title "Sales"
  x-axis "Region" [a, b]
  y-axis "Revenue" 0 --> 10
  line "Plan" [1, 2]
  title "Plan"
  line "Cost" [3]
```

入力
([quotes/categories-without-quotes-input.mmd](../tests/fixtures/xychart/quotes/categories-without-quotes-input.mmd)):

```mmd
xychart
x-axis ["a", b, "Q-1", "2024", "Barcelona", "line1", "ax-axis"]
```

出力
([quotes/categories-without-quotes-output.mmd](../tests/fixtures/xychart/quotes/categories-without-quotes-output.mmd)):

```mmd
xychart
  x-axis [a, b, Q-1, 2024, Barcelona, line1, ax-axis]
```

入力
([quotes/empty-strings-where-the-grammar-takes-them-input.mmd](../tests/fixtures/xychart/quotes/empty-strings-where-the-grammar-takes-them-input.mmd)):

```mmd
xychart
line "" [1]
x-axis "" [a]
y-axis "" 0 --> 1
bar [1 ""]
```

出力
([quotes/empty-strings-where-the-grammar-takes-them-output.mmd](../tests/fixtures/xychart/quotes/empty-strings-where-the-grammar-takes-them-output.mmd)):

```mmd
xychart
  line "" [1]
  x-axis "" [a]
  y-axis "" 0 --> 1
  bar [1 ""]
```

キーワードとタイトルの間のディレクティブは、
トークンの接触を判定する前に取り除かれます。
そのため、`title %%{wrap x}%%abc` はタイトルを引用符で囲んで印字します。
ディレクティブは書かれたまま残します。

[fixture: quotes/title-after-directive]

### アクセシビリティの文

`accTitle` と `accDescr` の `:` は、キーワードに接し、
後ろに空白 1 つを置きます。
空白とタブについてのキーのコロンの形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます（Prettier は
`x = {a : 1}` を `x = { a: 1 };` と印字します）。
テキストの前後に空白は置きません。
Prettier は行末の空白とタブを取り除き、
規則 1 が `accTitle` と `accDescr` のテキストの末尾にも同じ除去を与えます。
`accDescr` のテキストの中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`accTitle` の連なりは、対象にするどの版も、
ブラウザがツールチップとして表示する title に描くので、
書かれたまま残します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
中の空白は Db に入り、`accTitle: a  b` の title は `a  b` で、
`accTitle: a  b` と印字します。
後ろの行に書かれたテキスト、キーワードより後ろの行に書かれたコロン、
コロンの前の空白は、1 行にして印字します。
改行は字句解析器にとって空白で、文のテキストは変わりません。
テキストのない `accTitle:` と `accDescr:` が、テキストの最後にあるときは、
キーワードとコロンだけを印字し、後ろに何も置きません。
Prettier は行末の空白とタブを取り除きます。
テキストの最後の空の `accTitle:` と `accDescr:` で、
コロンの後ろに空白を置かない形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: accessibility-statements/colon-touches-keyword]
[fixture: accessibility-statements/colon-without-space-after]
[fixture: accessibility-statements/text-whitespace-dropped]
[fixture: accessibility-statements/text-inner-runs-collapsed]
[fixture: accessibility-statements/special-characters-in-text]
[fixture: accessibility-statements/text-on-the-next-line-joined]
[fixture: accessibility-statements/colon-on-the-next-line-joined]
[fixture: accessibility-statements/text-that-looks-like-a-statement]
[fixture: accessibility-statements/without-text-at-the-end]
[fixture: accessibility-statements/without-text-and-trailing-whitespace]
[fixture: accessibility-statements/acctitle-runs-kept]
[test: xychart accTitle runs beside U+2028, U+2029, and U+00A0]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: accessibility-statements/block-text-on-the-opening-line]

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
閉じていないブロックの行は、`{` のある行より 1 段深く置きます。
ブロックはテキストの最後まで続き、`}` を足しません。
足すと、アクセシビリティのテキストが変わるか、描画が終わらなくなるためです。

[fixture: accessibility-statements/block-lines-kept]
[fixture: accessibility-statements/block-closing-brace-at-the-level-of-the-statement]
[fixture: accessibility-statements/block-then-statement-on-the-closing-line]
[fixture: multi-line-values/blank-line-run-collapsed]
[fixture: multi-line-values/blank-lines-at-the-end-dropped]

ブロックに続く文の後のコメントは、その文のものです。
その文は別の行に移るので、このコメントは、
ブロックを書かれたまま残す理由になりません。
後ろの文を別の行に置くのは、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)によります。
[flowchart](./flowchart.ja.md#1-行に-1-文)も、別々の文を別々の行に印字します。

[fixture: accessibility-statements/block-then-statement-and-comment-on-the-closing-line]
[fixture: accessibility-statements/block-comment-and-empty-lines-at-the-ends-dropped]
[fixture: accessibility-statements/block-not-closed-kept-as-written]
[fixture: accessibility-statements/block-not-closed-text-on-the-opening-line]
[fixture: accessibility-statements/block-not-closed-without-text]
[fixture: accessibility-statements/block-not-closed-after-a-statement-on-its-line]

キーワードとコロンまたは括弧の間や、その後ろにあるディレクティブは、
その位置に残します。
括弧の横にディレクティブがある 1 行のブロックは、まずコロンの形にして、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)
に従って印字します。

[fixture: accessibility-statements/directive-around-colon-and-braces]

入力
([accessibility-statements/colon-touches-keyword-input.mmd](../tests/fixtures/xychart/accessibility-statements/colon-touches-keyword-input.mmd)):

```mmd
xychart
accTitle : T
accDescr  :  d
```

出力
([accessibility-statements/colon-touches-keyword-output.mmd](../tests/fixtures/xychart/accessibility-statements/colon-touches-keyword-output.mmd)):

```mmd
xychart
  accTitle: T
  accDescr: d
```

入力
([accessibility-statements/text-on-the-next-line-joined-input.mmd](../tests/fixtures/xychart/accessibility-statements/text-on-the-next-line-joined-input.mmd)):

```mmd
xychart
accTitle:
T
accDescr:

  d
```

出力
([accessibility-statements/text-on-the-next-line-joined-output.mmd](../tests/fixtures/xychart/accessibility-statements/text-on-the-next-line-joined-output.mmd)):

```mmd
xychart
  accTitle: T
  accDescr: d
```

入力
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/xychart/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
xychart
accDescr {
   a
  b
}
```

出力
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/xychart/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
xychart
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
印字に残る U+2028 か U+2029 の後のコメント行が前の行につなげる本文の行は、
行末の空白、タブ、フォームフィードを残します。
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

[test: accessibility blocks: xychart runs before an ignored semicolon that text follows]
[test: accessibility blocks: xychart runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: xychart runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: xychart no-break space before a comment line stays]
[test: accessibility blocks: xychart no-break space before a directive line after text stays]
[test: accessibility blocks: xychart no-break space in a block printed with the colon is left out]
[test: accessibility blocks: xychart no-break space on the line of the brace before a comment line]
[fixture: accessibility-statements/block-run-before-ignored-semicolon]
[fixture: accessibility-statements/block-trailing-whitespace]
[fixture: accessibility-statements/block-trailing-tab]
[fixture: accessibility-statements/block-trailing-before-comment-line]
[fixture: accessibility-statements/block-trailing-before-directive-line]
[fixture: accessibility-statements/block-trailing-before-closed-directive]
[fixture: accessibility-statements/block-trailing-semicolon]
[fixture: accessibility-statements/block-trailing-text-on-brace-line]
[test: accessibility blocks: xychart no-break-space-at-line-ends]
[test: accessibility blocks: xychart line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: xychart line-separator-after-the-opening-brace]
[test: accessibility blocks: xychart whitespace-before-line-separators-kept]
[test: accessibility blocks: xychart whitespace-at-the-end-of-the-text]
[test: accessibility blocks: xychart line joined by a comment line keeps its spaces]
[test: accessibility blocks: xychart line joined by a comment line before the brace]

### 空の説明ブロック

何も変えない空のブロックは、それ自身が 1 つの文です。
内側が空白だけなら、タブ、改行、Unicode の空白を含めて `{}` と印字します。
囲む空白を要する本文がないためです。
Prettier は中身のない `{}` の内側に、空白を置きません。
内側が空白とタブだけの説明ブロックにも、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
すでに空の内側は空のままです。
通常のキーワードと開き括弧の間には空白 1 つを置き、
`accDescr{  }` は `accDescr {}` にします。

[fixture: empty-description-blocks/empty-whitespace-interiors]
[test: xychart Unicode and tab interiors]

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
ブロックは、独立した注釈を 1 段内側に置き、
閉じ括弧は `{` のある行と同じ段に置きます。
ヘッダーの後でも、ほかの文の後でも、自分の行に置きます。
テキストの最後で閉じていないブロックは、
`}` を足さずに `accDescr {` と印字します（詳しくは、
[アクセシビリティの文](#アクセシビリティの文)を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
説明ブロック内の独立したコメント行とディレクティブ行を開始行より 1 段深く、
閉じる `}` を開始行と同じ段に置きます。
Prettier がブロック内の行と、ブロックを閉じる行を印字する形です。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: xychart/empty-description-blocks/empty-block-directive-braces]
[fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/touching-kept]
[fixture: empty-description-blocks/blank-lines-inside]
[fixture: empty-description-blocks/with-directive-or-comment-line-kept]
[fixture: empty-description-blocks/directive-line-kept]
[fixture: empty-description-blocks/after-the-header]
[fixture: empty-description-blocks/after-a-statement-on-its-line]
[fixture: empty-description-blocks/not-closed-at-the-end-of-the-text]

入力
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/xychart/empty-description-blocks/touching-kept-input.mmd)):

```mmd
xychart
accDescr{}
accDescr {}
accDescr{ }
```

出力
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/xychart/empty-description-blocks/touching-kept-output.mmd)):

```mmd
xychart
  accDescr {}
  accDescr {}
  accDescr {}
```

入力
([empty-description-blocks/blank-lines-inside-input.mmd](../tests/fixtures/xychart/empty-description-blocks/blank-lines-inside-input.mmd)):

```mmd
xychart
accDescr {


}
```

出力
([empty-description-blocks/blank-lines-inside-output.mmd](../tests/fixtures/xychart/empty-description-blocks/blank-lines-inside-output.mmd)):

```mmd
xychart
  accDescr {}
```

### 複数行の文

mermaid.js が複数行にわたって読む文は、
改行が字句解析器にとって空白である所では 1 行に印字します。
空白の後の改行で、文字列の中、title と角括弧の間、分類、値、範囲、ラベルの周り、
`accTitle:` と `accDescr:` の後が該当します。
改行は空白 1 つに置き換え、行末の空白もそれと一緒に落とします。
空白で終わる行は誰にも見えず、それによって次の行へ続く文は見落としやすいので、
印字は残しません。
ほかの図も同じ規則で、
文の行をつなぎます（[複数行の文](./sequence.ja.md#複数行の文) を参照）。
このため、長い行を折ることもしません。
角括弧の中の改行には、誰にも見えない前の空白が要るからです。

[fixture: multi-line-statements/title-over-lines-joined]
[fixture: multi-line-statements/axis-title-and-band-joined]
[fixture: multi-line-statements/axis-keyword-and-band-joined]
[fixture: multi-line-statements/range-over-lines-joined]
[fixture: multi-line-statements/plot-over-lines-joined]
[fixture: multi-line-statements/plot-keyword-and-values-joined]
[fixture: multi-line-statements/text-over-several-line-breaks-joined]
[fixture: multi-line-statements/next-statement-after-trailing-whitespace]

title、ヘッダー、軸、プロット、アクセシビリティの行の文では、
構造部分の隙間にコメントか、行の始めの指令がある場合、その改行を保ちます。
行の終わりの指令の後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
たとえばmermaid.js は、
`xychart %% orientation` と次の行の `horizontal` を拒否するので、
コメントをヘッダーの行へ移せません。
後続の部分と独立した注釈行を、その文より 1 段深くそろえます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
行内の指令の前の空白を除くと、mermaid.js は変更後の形を拒否します。
そのため、各隙間の最初の行の末尾と、その中の完全な行内の指令を保ちます。

[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept]
[fixture: multi-line-statements/structural-trivia-continuations]
[fixture: multi-line-statements/axis-trivia-with-multiline-string]

指令の内部も原文どおりです。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。

[fixture: multi-line-statements/bare-title-multiline-directive-tail]
[fixture: xychart/multi-line-statements/directive-star-interior-moved]

コメント行は、置かれた行の残りを取り込むので、
つないだ `title A %% c B` の title は `A` ですが、
コメント行を挟んだ文は `AB` です。

[fixture: multi-line-statements/comment-line-inside-kept]
[fixture: multi-line-statements/directive-inside-kept]

引用符の内部は、改行と列を含めて、ひとまとまりのまま保ちます。

[fixture: multi-line-statements/quoted-title-trivia]

改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、最後の行を `;` が終える場合は、
その改行を残します。
それ以外の改行は、`;` を含む文でも通常どおりつなぎます。
最終行の別の文にある `;` も、同じ判定をします。
[1 行 1 文](#1-行-1-文)を参照してください。

[fixture: multi-line-statements/semicolon-joining-changes-kept]
[fixture: multi-line-statements/semicolon-inside-joined]
[fixture: multi-line-statements/semicolon-on-the-last-line-joined]

物理行を結ぶコメント領域も、コメント行の前の U+2028 か U+2029 が残る所では、
元の配置を保ちます（詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。
そのような領域がタイトルの U+2028 の後に続くとき、
U+2028 の代わりに空白か改行を置くと、固定した版の mermaid.js が拒否します。

[test: xychart/multi-line-statements/bare-title-comment-region-kept]
[test: xychart/multi-line-statements/header-comment-region-ls]
[test: xychart/multi-line-statements/header-comment-region-ps]

### 複数行の値

改行を含む文字列の改行と空白は値の一部なので、グラフの title でも、
原文どおり保ちます（[引用符](#引用符)を参照してください）。
説明本文の行は`{` のある行より 1 段深くそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
Mermaid が LF 後の字下げを除くためです。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。

[fixture: multi-line-values/string-with-line-breaks-kept]
[fixture: multi-line-values/string-label-with-line-breaks-kept]
[fixture: multi-line-values/category-string-with-line-breaks-kept]
[fixture: multi-line-values/description-block-lines-kept]
[fixture: multi-line-values/comment-line-inside-a-block-kept]

入力
([multi-line-values/string-with-line-breaks-kept-input.mmd](../tests/fixtures/xychart/multi-line-values/string-with-line-breaks-kept-input.mmd)):

```mmd
xychart
title "a
   b"
line [1]
```

出力
([multi-line-values/string-with-line-breaks-kept-output.mmd](../tests/fixtures/xychart/multi-line-values/string-with-line-breaks-kept-output.mmd)):

```mmd
xychart
  title "a
   b"
  line [1]
```

入力
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/xychart/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
xychart
accDescr {
  a
    b
}
```

出力
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/xychart/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
xychart
  accDescr {
    a
    b
  }
```

`{` が、`accDescr` の行、コメント、ディレクティブの後の、
自分だけの行にあるとき、`{` は文より 1 段深く置きます。
括弧の間の行は `{` よりさらに 1 段深く置き、
閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は、ブロックを閉じる行を、それを開く行の段に印字するからです。

[fixture: multi-line-values/brace-on-a-later-line]
[fixture: multi-line-values/brace-on-a-later-line-unclosed]
[fixture: multi-line-values/brace-on-a-later-line-comment-only]
[fixture: multi-line-values/brace-on-a-later-line-directive-only]
[fixture: multi-line-values/brace-on-a-later-line-comment-inside-only]
[fixture: multi-line-values/brace-on-the-next-line]
[fixture: multi-line-values/brace-after-a-directive]

### キーワードの大文字小文字

キーワード `title`、`x-axis`、`y-axis`、`line`、`bar` は、
mermaid.js の文書の例が使う大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
mermaid.js はどれも大文字小文字を問わずに読み、Db は同じです。
`Title` と `LINE` も文を始めます。
`accTitle` と `accDescr` も、この大文字小文字で印字します。
プロットの種類（`line` か `bar`）は、書かれた大文字小文字によらず、
Db では小文字です。

[fixture: keyword-case/statement-keywords-one-form]
[fixture: keyword-case/accessibility-keywords-one-form]
[fixture: keyword-case/header-spelling-kept]

入力
([keyword-case/statement-keywords-one-form-input.mmd](../tests/fixtures/xychart/keyword-case/statement-keywords-one-form-input.mmd)):

```mmd
xychart
Title T
X-AXIS [a]
Y-Axis 0 --> 1
LINE [1]
Bar [2]
```

出力
([keyword-case/statement-keywords-one-form-output.mmd](../tests/fixtures/xychart/keyword-case/statement-keywords-one-form-output.mmd)):

```mmd
xychart
  title "T"
  x-axis [a]
  y-axis 0 --> 1
  line [1]
  bar [2]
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
文字列、アクセシビリティのテキスト、説明ブロックの中の `%%` は、その文字です。

[fixture: comments/comment-line-at-the-level-of-the-next-statement]
[fixture: comments/comment-line-at-the-end]
[fixture: comments/comment-line-before-the-header]
[fixture: comments/comment-line-only]
[fixture: comments/comment-mark-in-an-accessibility-text]
[fixture: comments/comment-lines-and-empty-lines]
[fixture: comments/bare-percent-comment]
[fixture: comments/comment-line-ending-ignored-semicolon-trailing-whitespace-removed]

文の後ろのコメントは、文の行に残します。
空白が書かれていれば空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
前のものに接するコメントの前にも空白 1 つを置きます。
mermaid.js は、1 文字の単位に接した `%%` を、
その文字と一緒に読みます（既知の差異 `comment-takes-character`）。
そのため、`title` か、title だけを持つ軸の文が、1 文字の単位で終わるときは、
`%%` を接したまま残します。
`title T%% c` は拒否され、`title A B%% c` の title は `A` です。
`title Sales%% c` は `title "Sales" %% c` と印字します。
英字の連なり、数字の連なり、文字列は、2 文字以上の単位です。

[fixture: comments/comment-after-a-statement-spaced]
[fixture: comments/comment-after-a-statement-touching]
[fixture: comments/comment-after-a-longer-unit-touching]
[fixture: comments/comment-glued-to-a-one-character-word-kept]
[fixture: comments/comment-glued-to-a-bracket-kept]
[fixture: comments/comment-takes-a-character-kept]
[fixture: comments/comment-after-axis-words-kept]
[fixture: comments/comment-after-a-description-block]

入力
([comments/comment-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/xychart/comments/comment-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
xychart
      %% a
title T
%% b
line [1]
```

出力
([comments/comment-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/xychart/comments/comment-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
xychart
  %% a
  title "T"
  %% b
  line [1]
```

入力
([comments/comment-after-a-statement-spaced-input.mmd](../tests/fixtures/xychart/comments/comment-after-a-statement-spaced-input.mmd)):

```mmd
xychart
line [1]   %% c
x-axis [a]  %% d
```

出力
([comments/comment-after-a-statement-spaced-output.mmd](../tests/fixtures/xychart/comments/comment-after-a-statement-spaced-output.mmd)):

```mmd
xychart
  line [1] %% c
  x-axis [a] %% d
```

### 指令

指令は元の単位の間に残します。
同じ印字行の中では、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
単独の行にある指令は、後ろの文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
図の本文の中の独立したディレクティブ行の深さを与えます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: directives/directive-line-at-the-level-of-the-next-statement]
[fixture: directives/directive-line-before-the-header]
[fixture: directives/directive-after-a-statement-spaced]
[fixture: directives/directive-after-a-statement-touching]
[fixture: directives/directive-before-a-keyword]
[fixture: directives/directive-between-keyword-and-bracket]
[fixture: directives/directive-between-values]
[fixture: directives/directive-between-a-number-and-the-arrow]
[fixture: directives/directive-inside-a-string]
[fixture: directives/directive-in-an-accessibility-text-is-text]
[fixture: directives/directive-over-several-lines]
[fixture: directives/directive-not-closed-at-the-end]
[fixture: directives/directive-and-comment-on-a-line]

ディレクティブと同じ行に残る説明ブロックと、
そのディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: directives/before-header-line-description-block-spaced]

元は同じ行にあった単位を別の行へ分けるときは、
間のディレクティブを次の単位に付けます。
右側の接触・分離は保ち、左側の接触は切れます。
ただし、元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。

[fixture: xychart/directives/directive-after-the-header-then-statement]

入力
([directives/directive-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/xychart/directives/directive-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
xychart
    %%{init: {}}%%
title T
```

出力
([directives/directive-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/xychart/directives/directive-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
xychart
  %%{init: {}}%%
  title "T"
```

入力
([directives/directive-between-keyword-and-bracket-input.mmd](../tests/fixtures/xychart/directives/directive-between-keyword-and-bracket-input.mmd)):

```mmd
xychart
line %%{init: {}}%% [1]
x-axis%%{init: {}}%%[a]
```

出力
([directives/directive-between-keyword-and-bracket-output.mmd](../tests/fixtures/xychart/directives/directive-between-keyword-and-bracket-output.mmd)):

```mmd
xychart
  line %%{init: {}}%% [1]
  x-axis %%{init: {}}%% [a]
```

### フロントマターの YAML

フロントマターは、ほかの図と同じに Prettier が YAML として整形します（詳しくは、
[フロントマターの YAML](./flowchart.ja.md#フロントマターの-yaml) を参照）。
正しい YAML でないフロントマターの YAML は、書かれたまま残します。
フロントマターの title の値は、書かれたまま残します。
向きの設定は、変えると図が変わるので残します。

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/orientation-setting]
[fixture: frontmatter-yaml/title-and-statement]
[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/xychart/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:
    xyChart:
        width:  900
---
xychart
title X
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/xychart/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config:
  xyChart:
    width: 900
---
xychart
  title "X"
```

### 行区切り文字

U+2028 と U+2029 は、XY チャートの単位の間の空白で、
文字列とアクセシビリティのテキストの文字です。
文と文の間では、ほかの空白と同じ改行として扱い、文はそれぞれ自分の行に置きます。
ただし、文が 1 行に残る所では、2 つの文の間の隙間を空白 1 つとして印字し、
空白にすると行の規則が無視する `;` が変わる所と、ディレクティブを含む所では、
書かれたまま残します。
文が 1 行に残るのは、
文字列の中の `;` のように文を区切らない `;` を持つ行などです（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）。
書かれたまま印字する行では、隙間もそのまま残します。
`title "style:#x;"` の後に U+2028 と `bar [1]` が続く行は、
書かれたまま残ります。
U+2028 か U+2029 の後のコメント行は、その行を次の行とつなぐことがあり、
文字が残る所では、その行は書かれたまま残します（詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。

[test: xychart: U+2028 between statements on lines of their own]
[test: xychart: U+2028 after a `;` that separates statements]
[test: xychart: U+2028 between statements of a line that holds a `;` in a string]
[test: xychart: U+2028 between statements where a space would change the ignored `;`]
[test: xychart: U+2028 between statements after a directive on a line that holds a `;`]
[test: xychart: U+2028 between statements of a line that a comment line joins to the next]
[test: xychart: U+2028 between statements of a line printed as written]
[test: xychart: U+2029 between statements of a line that holds a `;` in a string]

文の中の隙間にあるものは、
[行区切り](./sequence.ja.md#行区切り)が空白とタブと同じに印字する所を除いて、
書かれたまま印字します。
mermaid.js は、それをすべての規則で、
空白として読むわけではないからです（[行区切り文字](./journey.ja.md#行区切り文字)
を参照）。
文字列とテキストの中のものは、そのまま残します。

[test: U+2028 between the header and a statement]
[test: U+2028 between two statements]
[test: U+2028 between the header and the orientation]
[test: U+2028 between the words of a title]
[test: U+2029 between the words of a title] [test: U+2028 after a title keyword]
[test: U+2028 between the words of a category]
[test: U+2028 after a comma of the values]
[test: U+2028 before the bracket of a plot]
[test: U+2028 between a value and its label]
[test: U+2028 around the arrow of a range] [test: U+2028 in a string]
[test: U+2028 in an accessibility text]
[test: U+2028 after the colon of accTitle]
[test: U+2028 after a description block]
[test: U+2028 at the end of a statement] [test: U+2028 at the end of the text]

`;` だけの行は U+2028 か U+2029 で終わり、
その文字の後ろの文字列は独立した行になります。
その行のディレクティブとコメントは、改行の後の行と同じに印字し、
ディレクティブとコメントの間は、接して書かれていても空白 1 つにします。
ディレクティブと後ろのコメントの間の空白は、空白かタブが書かれていれば、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は JavaScript の `x = a; /*c*/  /*d*/` を `x = a; /*c*/ /*d*/`
と印字し、CSS でもコメントの間を同じ空白 1 つにします。
`;` は、単独の行と同じに削除します。
単独の `;` は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
[flowchart](./flowchart.ja.md#セミコロン)も、単独の `;` を落とします。

[test: xychart: a line of a semicolon, U+2029, a directive, two spaces, a comment, and an empty line at the end of the text]
[test: xychart: a line of a semicolon, U+2028, a directive, two spaces, and a comment]
[test: xychart: a line of a semicolon, U+2028, a directive touching a comment]
[test: xychart: a line of a semicolon, U+2028, a directive, a tab, and a comment]
[test: xychart: a line of a semicolon, U+2029, a directive, two spaces, and a comment]

### 空白文字

タブ、改ページ、U+00A0、U+3000、U+FEFF は、
単位の間では字句解析器にとって空白で、
文字列とアクセシビリティのテキストの中では文字です。
単位の間では、空白の連なりと同じに空白 1 つにし、行頭と行末では落とします。
改ページ、U+00A0、U+3000、U+FEFF は、
文字列とアクセシビリティのテキストの一部であり、そのまま残します。
タブも、文字列と `accTitle` の中ではそのまま残します。
ただし、空白とタブの連なりは、
[引用符](#引用符)が書かれたまま残すものを除くグラフの title と、
`accDescr` のテキストでは、空白 1 つにして印字します。
詳しくは[引用符](#引用符)と
[アクセシビリティの文](#アクセシビリティの文)を参照してください。

[fixture: quotes/strings-tabs]
[fixture: accessibility-statements/title-tabs-kept]
[fixture: accessibility-statements/text-inner-runs-collapsed]

[test: U+00A0 between the words of a title]
[test: a form feed between the words of a title]
[test: U+00A0 after a title keyword] [test: U+00A0 around the values of a plot]
[test: U+00A0 around the arrow of a range]
[test: U+00A0 between the header and the orientation]
[test: U+FEFF between the words of a category] [test: U+3000 before a statement]
[test: U+FEFF before a statement] [test: U+00A0 between two statements]
[test: U+00A0 at the end of a statement] [test: U+00A0 in a string]
[test: U+00A0 in an accessibility text]
[test: U+3000 around the text of accTitle]
[test: U+00A0 inside a description block]
[test: U+00A0 inside an empty description block]
