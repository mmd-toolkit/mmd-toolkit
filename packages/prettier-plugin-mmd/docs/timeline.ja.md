# timeline の整形規則

英語版: [timeline.md](./timeline.md)

prettier-plugin-mmd が timeline をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
timeline の period、event、title、section の名前は、書かれたまま印字します。
どの空白を整形するかは各規則に書きます。
ユーザージャーニーまたは flowchart と同じ規則はそう書き、
理由はそれらの規則にあります。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### インデント

ヘッダーの後の文は、ヘッダーより 1 段深く置きます。
`section` の後ろ、次の `section` の前の文は、もう 1 段深く置きます。
period と、そのほかのすべての文です。
`section` 自身は 1 段目です。
timeline の木は平らで、文のまとまりを表す block を持たないので、文の段は、
ほかの文の中での位置で決まります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ヘッダーの後の文はヘッダーより 1 段深く、
section の period とそのほかのすべての文を、
`section` の行より 1 段深く置きます。
Prettier がブロックの中の行を印字する形です。

[fixture: indentation/sections-and-periods-nested]
[fixture: indentation/statements-before-the-first-section]
[fixture: indentation/every-statement-under-a-section]
[fixture: indentation/consecutive-sections]

1 段は Prettier の `useTabs` と `tabWidth` の指定どおりで、既定は空白 2 つです。

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

入力に書かれた字下げは残しません。
Prettier は `if (a) {` と `}` の間の `x();` を空白 2 つで字下げするので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)のブロックの中の行の決まりが、
行頭に空白があっても空白とタブだけの行について、これらの段を与えます。
行頭の空白は mermaid.js にとって何の意味も持たず、
前の period より深く書いた period も別の period です（diagrams/timeline.md、
字句構造）。
字下げは構造だけで決められるので、段ごとに 1 つの規則で、
入力の字下げによらず同じテキストになります。
先頭の空白に、改ページ、垂直タブ、U+00A0、U+3000、U+2003、U+FEFF、U+2028、
U+2029 のどれかがある行も、同じ字下げで印字し、その文字は残しません。

[fixture: indentation/written-indentation-dropped]
[test: timeline indentation written with another whitespace character]

ヘッダーは、前に空白が書かれていても 1 列目に置きます。
1 列目のヘッダーは、字下げしたヘッダーより見つけやすくなります。

[fixture: indentation/header-leading-whitespace]

`accDescr` ブロックの行と `}` の置き方は、共通の節に従います。
詳しくは [説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
を参照してください。
[複数行の値](#複数行の値)を参照してください。

[fixture: indentation/description-block-under-a-section]

同じ行で period の直後に `:` が続くとき、
後ろの行の event の `:`
をその下にそろえます（[period と event](#period-と-event)を参照）。

[fixture: indentation/event-lines-under-a-section]

入力
([indentation/sections-and-periods-nested-input.mmd](../tests/fixtures/timeline/indentation/sections-and-periods-nested-input.mmd)):

```mmd
timeline
title History of Social Media
section Early years
2002 : LinkedIn
2004 : Facebook : Google
section Later
2005 : YouTube
```

出力
([indentation/sections-and-periods-nested-output.mmd](../tests/fixtures/timeline/indentation/sections-and-periods-nested-output.mmd)):

```mmd
timeline
  title History of Social Media
  section Early years
    2002 : LinkedIn
    2004 : Facebook : Google
  section Later
    2005 : YouTube
```

入力
([indentation/tab-width-4-input.mmd](../tests/fixtures/timeline/indentation/tab-width-4-input.mmd)):

```mmd
timeline
title T
section S
2002 : x
```

出力
([indentation/tab-width-4-output.mmd](../tests/fixtures/timeline/indentation/tab-width-4-output.mmd)):

```mmd
timeline
    title T
    section S
        2002 : x
```

### 1 行 1 文

各文は自分の行に置きます。
[flowchart](./flowchart.ja.md#1-行に-1-文)が各文を自分の行に印字するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。
timeline では文を区切るものがなく（diagrams/timeline.md、図と文）、
ヘッダーと `accDescr` ブロックの後ろには、同じ行に次の文が続けられます。
どちらの後ろの文も、自分の行に移します。
[ER](./er.ja.md#1-行に-1-文) の図でも、
閉じ波括弧の後ろの文を自分の行に移すので、ブロックの後ろの文は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従います。
ヘッダーの方向と、その後ろのテキストは、
ヘッダーの行に残します（[ヘッダーと方向](#ヘッダーと方向)を参照）。

[fixture: statements-one-per-line/header-then-title]
[fixture: statements-one-per-line/header-then-period]
[fixture: statements-one-per-line/header-then-section]
[fixture: statements-one-per-line/header-direction-then-title]
[fixture: statements-one-per-line/description-block-then-period]
[fixture: statements-one-per-line/description-blocks-adjacent]

`title` は行の残りを取り、
period は同じ行でその後ろに続く event をすべて取ります。
`title T : e` は title で、
`a : b -- c : d` は period `a ` と 2 つの event です。
それらの後ろには、同じ行に何も続きません。

[fixture: statements-one-per-line/title-takes-the-line]
[fixture: statements-one-per-line/events-stay-with-the-period]

前の文に接している文も、mermaid.js が同じに読むので、自分の行に移します。
`timeline-x : 1` のヘッダーの後ろの period `-x ` と、
空の説明ブロックの `}` の後ろの period です。
[ER](./er.ja.md#1-行に-1-文) の図でも、
ヘッダーや閉じた説明ブロックの後ろの文を自分の行に印字し、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。

[fixture: statements-one-per-line/header-glued-period]
[fixture: statements-one-per-line/empty-description-block-glued-period]

空の説明ブロックは何も変えない文で、文が始まる所ならどこにでも書け、
これも自分の行に置きます。
event の前に書かれたときは、
後ろの event が event の文になります（[event の文](#event-の文)を参照）。

[fixture: statements-one-per-line/empty-description-block-then-period]
[fixture: statements-one-per-line/empty-description-block-then-event]

1 行の 2 つの文の間にある閉じたディレクティブは、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
指令の前にある、空でない 1 行の説明ブロックは、
[規則 3](./printed-form.md#3-a-spelling)によってコロンの形にします。
この規則は、固定された mermaid.js の例で、
ほかのどの形よりも 2 倍以上使われる綴りを選びます。
例はコロンの形を 3 回使い、1 行のブロックは使っていません。
数え方は、
[1 行の説明ブロック](./compatibility.md#a-description-block-on-one-line)
を参照してください。

[fixture: statements-one-per-line/directive-after-statement]

文を自分の行に移すのは、その前の行の末尾に、
テキストの一部である空白が残らないときだけです。
section の名前の `:` の前の空白は、書かれたまま残します。
`section T : Google` は section `T ` と event です。
event を自分の行に移すと、section の行の末尾にその空白が残ってしまいます。
行末の空白を消すエディタは、そこで section の名前を変えてしまいます。
そのため 2 つは同じ行に残し、間の空白は書かれたままにします。
`section T: Google` のようにその空白がなければ、event は自分の行に移します。
[ER](./er.ja.md#1-行に-1-文) の図でも、
続けて書かれた文（`A B`）を自分の行に印字し、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、この形を与えます。

[fixture: statements-one-per-line/section-with-trailing-whitespace-keeps-the-event]
[fixture: statements-one-per-line/section-with-trailing-whitespace-keeps-the-events]
[fixture: statements-one-per-line/section-with-trailing-tab-keeps-the-event]
[fixture: statements-one-per-line/section-with-a-directive-keeps-the-event]
[fixture: statements-one-per-line/section-without-trailing-whitespace-moves-the-event]

`;` を含む行は、その行の文をまとめて残します。
mermaid.js の行の規則は、`style` と、
その後ろに空白を挟まずに並ぶ `:` と `#` を含む行の最後の `;` を取り除きます。
文を別の行に動かすと、規則が `;` を無視しなくなったり、
別の `;` を無視したりします。
ただし、説明ブロックの所で分ける行は別で、
新しい行が 1 行のときと同じに読まれる所で分けます。
`accDescr { style:#x } a;b : e` の period は `ab ` で、
`accDescr: style:#x` と `ab : e` と印字します。
`accDescr { style:#x; }` の後ろの `a;b : e` も period `ab ` ですが、
別の行にすると、規則は代わりに説明の `;` を取り除き、対象にするどの版でも、
図が変わるか変更後の形が拒否されます。
そのため、そのような行の文は行に残し、間の空白はほかと同じく整えて、
`;` は書かれたまま残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
閉じたディレクティブの中の `;` については、
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。

[fixture: statements-one-per-line/ignored-semicolon-line-kept]

何行かにわたる `accDescr` ブロックの `}` の後ろに続くものは、
テキストの最後の行に `;` があっても、自分の行に移ります。
`accDescr {`、改行、`alpha;} Phase : done` は、
`accDescr: alpha;` と `Phase : done` と印字します。

[fixture: statements-one-per-line/description-block-end-line-splits-next-statement]

入力
([statements-one-per-line/header-direction-then-title-input.mmd](../tests/fixtures/timeline/statements-one-per-line/header-direction-then-title-input.mmd)):

```mmd
timeline TD title T
```

出力
([statements-one-per-line/header-direction-then-title-output.mmd](../tests/fixtures/timeline/statements-one-per-line/header-direction-then-title-output.mmd)):

```mmd
timeline TD title T
```

入力
([statements-one-per-line/description-block-then-period-input.mmd](../tests/fixtures/timeline/statements-one-per-line/description-block-then-period-input.mmd)):

```mmd
timeline
accDescr { d } 2002 : x
```

出力
([statements-one-per-line/description-block-then-period-output.mmd](../tests/fixtures/timeline/statements-one-per-line/description-block-then-period-output.mmd)):

```mmd
timeline
  accDescr: d
  2002 : x
```

入力
([statements-one-per-line/section-with-trailing-whitespace-keeps-the-event-input.mmd](../tests/fixtures/timeline/statements-one-per-line/section-with-trailing-whitespace-keeps-the-event-input.mmd)):

```mmd
timeline
section S
2004 : Facebook
section T : Google
```

出力
([statements-one-per-line/section-with-trailing-whitespace-keeps-the-event-output.mmd](../tests/fixtures/timeline/statements-one-per-line/section-with-trailing-whitespace-keeps-the-event-output.mmd)):

```mmd
timeline
  section S
    2004 : Facebook
  section T : Google
```

入力
([statements-one-per-line/section-without-trailing-whitespace-moves-the-event-input.mmd](../tests/fixtures/timeline/statements-one-per-line/section-without-trailing-whitespace-moves-the-event-input.mmd)):

```mmd
timeline
section S
2004 : Facebook
section T: Google
```

出力
([statements-one-per-line/section-without-trailing-whitespace-moves-the-event-output.mmd](../tests/fixtures/timeline/statements-one-per-line/section-without-trailing-whitespace-moves-the-event-output.mmd)):

```mmd
timeline
  section S
    2004 : Facebook
  section T
    : Google
```

### 空行

連続する空行は 1 つにし、本体の先頭と末尾の空行は落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、空行の連なりを 1 行にし、
ファイルとブロックの先頭と末尾の空行を取り除きます。
Prettier は、テキストの先頭の空行を落とします。
`timeline` ヘッダーの前の空行を落とす形も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/collapsed] [fixture: blank-lines/body-edges-dropped]

コメント行の周りの空行も同じに扱います。
Prettier は、
JavaScript の文の間の `// c` の後ろにある空行 2 つを 1 つにするので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の空行の決まりに従います。

[fixture: blank-lines/around-comment-lines]

`section` の周りの空行は、1 つにして、隣の行と同じ段に残します。
Prettier は、連続する空行を 1 つにします。
`section` の周りでも、空行を同じ文の間に 1 つ残す形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/around-sections]

period とその event の間の空行も同じに扱い、その中に残します。
Prettier は、連続する空行を 1 つにします。
period と event の間でも、空行を同じ位置に 1 つ残す形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: blank-lines/between-a-period-and-its-events]

timeline には、空行についての既知の差異がありません。
mermaid.js は、ヘッダーの後、コメントの後、
period と event の間の空行を受理するので、
受理されるように空行を落とすことはしません。

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/timeline/blank-lines/collapsed-input.mmd)):

```mmd
timeline
title T



section S


2002 : x
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/timeline/blank-lines/collapsed-output.mmd)):

```mmd
timeline
  title T

  section S

    2002 : x
```

入力
([blank-lines/between-a-period-and-its-events-input.mmd](../tests/fixtures/timeline/blank-lines/between-a-period-and-its-events-input.mmd)):

```mmd
timeline
2004 : Facebook


: Google
```

出力
([blank-lines/between-a-period-and-its-events-output.mmd](../tests/fixtures/timeline/blank-lines/between-a-period-and-its-events-output.mmd)):

```mmd
timeline
  2004 : Facebook

       : Google
```

### period と event

期間とイベントのテキストの中の空白とタブの連なりは、空白 1 つにします。
event の `:` の後ろと、`:` の前も、空白 1 つにします。
mermaid.js は取り除く空白を Db に持ちますが、
空白がなくても同じテキストを描きます。
詳しくは、
[空白で決まる timeline の行](./compatibility.ja.md#空白で決まる-timeline-の行)
を参照してください。
2 語の間には、
Prettier は空白を 1
つ印字します（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
`a :   e   : f` は `a : e : f` になります。
ディレクティブかコメントを含むテキストは、空白を書かれたままにします。
宣言された `white-space` が届くテキストも、同じです。
どちらも、`:` の前の空白 1 つは足します。
`;` が行の終わりを決めるために書かれたまま印字する行のテキストも、同じです。
ただし、U+2028 か U+2029 が切るディレクティブの前の空白は、
そこでも空白 1 つにします。
mermaid.js は、連なりと同じに描きます。
宣言された `white-space` が届くテキストと、タグを含むテキストでは、
その空白も書かれたままにします。
詳しくは
[改行かセミコロンを含むディレクティブ](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)
を参照してください。
そのようなディレクティブのある、event のない period でも、
行末の空白とタブを除きます。
書き手がコロンを列にそろえることがあり、そうした列は残します。

`:` は、すべての `:` とその周りを書かれたままにして印字したテキストの中の、
その `:` が立つ列で比べます。
行の字下げ、行の中で前にあるもの、見出しの行は、印字したテキストのものです。
`:` の行へ移るテキストは、移った所に立ちます。
同じ列に 2 つ以上の `:` があり、そのどれかの前に空白が 2 つ以上書かれていれば、
そろえたものです。
その行は、どの period や section のものでもよく、
period の最初の行と続きの行も区別しません。
行の先頭の `:` はプリンターが置くので、どの列にも立ちません。
全角の文字は 2 列です。
2 つの行の間には、コメント行、空行、
その列に `:` がない行があってもかまいません。
書かれたまま印字する行も数えます。

そろえた `:` がある行は、そういう最後の `:` までを、
字下げの後ろに書かれたまま印字します。
ただし、U+2028 か U+2029 が切るディレクティブの前の空白は、
上に書いたとおりに印字します。
それが period の最初の `:` の下に置く後の行なら、period の最初の行も、
その `:` まで書かれたまま印字します。
印字した後も、列が同じ所になるようにするためです。

`:` の前にタブがあると、幅をエディタが決めるので、列が分かりません。
その `:` はそろえたものとして扱います。
前に空白が 2 つ以上あるほかの `:` も、その列に立つ可能性があるので、
同じように扱います。
タブが少なくとも 1 列進むとして、
タブが前にある `:` が立てるどの列よりも左にある `:` は、その列に立たないので、
そうは扱いません。
見出しの行のキーワードの後ろの `:` も、そろえたものとして扱います。
その行は、方向を読まない版のために書かれたまま残すからです。

ほかの `:` の前の空白は 1 つです。
これは、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)で決めた形です。
詳しくは、
[規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形) を参照してください。

event の `:` に区切り文字だけが続く形は、mermaid.js が拒否します。
空白かタブだけの event も、それらを除くとこの形になるので、そのまま残します。
末尾に空白のないテキストの後の `:` には、その前に空白を 1 つ足します。
後ろのそろえた `:` まで書かれたまま残す行では、足しません。
mermaid.js の文書の例は、
テキストの後の `:` をすべてこう書きます（88 個が前に空白を置き、
テキストに接するものはありません）。
数え方は
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
`2004: Facebook: Google` は `2004 : Facebook : Google` と印字します。
後ろに空白がない `:` はテキストの文字なので、そのままにします。
period が `title` の語（大文字小文字は問いません）のときは、
`:` が接したままにします。
字句解析器は `title` と空白を title のキーワードとして読みます。
`title: x` は event `x` を持つ period で、
`title : x` はテキスト `: x` を持つ title です。
`section` の語と `:` の間が空白 1 つなら period のままなので、
`section: a` は `section : a` と印字します。
テキストと `:` の間にディレクティブがあるときは、
隙間を書かれたままにします（[指令](#指令)を参照）。
次の `:` との間に改行がある event も、行の最後の event です。
`2020 : e1  ` の次に `: e2` の行が続くとき、`e1` の後ろの空白は除きます。
このようなイベントの末尾のディレクティブは、
前に空白かタブがあれば空白 1 つを置き、
最後のディレクティブの後ろの空白とタブは除きます。
`2020 : e1   %%{x}%%  ` は `2020 : e1 %%{x}%%` と印字します。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
ディレクティブは、ブロックコメントと同じ種類の印です。
Prettier は、行の中でほかのものの後に続くブロックコメントの前に、
空白を 1 つ置き、
行の終わりでは最後のものの後に何も置きません（`x = 1;   /* c */   ` は
`x = 1; /* c */` と印字します）。
そのため[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
前に空白かタブがある各ディレクティブの前の空白 1 つと、
event の行の最後のディレクティブの後の空白とタブの除去を与えます。

[corpus fixture: timeline/db-event-two-spaces]
[corpus fixture: timeline/gram-event-empty-after-colon-space]
[test: a run before a cut directive in a continuation event of a timeline]
[test: a run before a cut directive in an event of a timeline that another follows]
[test: a run before a cut directive in a period of a timeline that an event follows]
[test: a run before a cut directive in a period of a timeline with no event]
[test: a run before a cut directive on a line of a timeline with a lined-up colon]
[test: a run before a cut directive in an event of a timeline with a tag]
[test: a run before a cut directive in an event of a timeline with white-space declared]

[fixture: periods-and-events/event-trailing-directive-blanks-dropped]
[fixture: periods-and-events/event-two-directives-trailing-blanks-dropped]
[fixture: periods-and-events/space-before-colon-added]
[fixture: periods-and-events/space-before-colon-keyword-period]
[fixture: periods-and-events/period-whitespace-kept]
[fixture: periods-and-events/event-padding-kept-end-dropped]
[fixture: periods-and-events/whitespace-only-event]
[fixture: periods-and-events/period-trailing-kept-event-end-dropped]
[fixture: periods-and-events/event-end-before-continuation-dropped]

イベントの中の `:`、`#`、`%%` はテキストの文字で、
後ろに空白が続かない `:` も同じです。

[fixture: periods-and-events/text-runs-one-space]
[fixture: periods-and-events/colon-padding-shared-column-kept]
[fixture: periods-and-events/text-runs-directive-kept]
[fixture: periods-and-events/text-runs-semicolon-one-space]
[fixture: periods-and-events/text-runs-white-space-kept] [fixture:
periods-and-events/continuation-under-a-shortened-period] [fixture:
periods-and-events/colon-column-of-a-kept-line] [fixture:
periods-and-events/colon-column-of-another-colon] [fixture:
periods-and-events/colon-column-of-continuation-lines] [fixture:
periods-and-events/colon-column-of-the-header-line] [fixture:
periods-and-events/colon-column-of-the-title-word] [fixture:
periods-and-events/colon-column-after-an-empty-event] [fixture:
periods-and-events/colon-column-tab-after-a-run] [fixture:
periods-and-events/colon-column-not-shared-by-a-line-under-it] [fixture:
periods-and-events/colon-column-over-a-line-without-the-column] [fixture:
periods-and-events/colon-column-over-a-comment-line] [test: timeline: a
U+3000 before a colon in a column of colons]
[fixture: periods-and-events/colon-column-kept-for-every-member] [fixture:
periods-and-events/colon-column-tab-after-a-colon] [fixture:
periods-and-events/colon-column-of-an-event-statement] [fixture:
periods-and-events/colon-column-over-a-blank-line] [fixture:
periods-and-events/colon-column-tab-inside-a-text]
[test: timeline: a line with a comment after U+2028 shares the column of its colon]
[test:
timeline: a column of colons is kept where lines end with CR] [fixture:
periods-and-events/colon-column-of-a-statement-kept-whole] [fixture:
periods-and-events/colon-column-across-sections-kept]
[fixture: periods-and-events/colon-column-at-another-indentation-not-shared]
[fixture: periods-and-events/colon-column-across-periods-kept]
[fixture: periods-and-events/colon-column-keeps-the-first-line]
[fixture: periods-and-events/colon-column-tab-before-the-period-colon]
[fixture: periods-and-events/colon-column-after-a-section-on-its-line]
[fixture: periods-and-events/colon-column-beside-a-tab-not-counted]
[fixture: periods-and-events/colon-column-not-shared-under-a-directive]
[fixture: periods-and-events/colon-column-after-a-text-without-a-space]
[fixture:
periods-and-events/colon-column-after-an-empty-text] [fixture:
periods-and-events/colon-column-without-a-colon-left-of-it]
[fixture: periods-and-events/colon-column-after-wide-characters]
[fixture: periods-and-events/colon-column-after-a-directive]
[fixture: periods-and-events/colon-column-behind-a-shortened-text]
[fixture: periods-and-events/colon-column-of-a-joined-line-not-read] [fixture:
periods-and-events/colon-column-of-an-indented-header-line] [fixture:
periods-and-events/colon-column-of-a-spaced-direction] [fixture:
periods-and-events/colon-column-of-a-header-line-after-a-block] [fixture:
periods-and-events/colon-column-of-an-event-moved-from-a-section-line] [fixture:
periods-and-events/colon-column-of-an-indented-header-line-kept] [fixture:
periods-and-events/colon-column-of-a-line-after-a-directive] [fixture:
periods-and-events/colon-column-of-a-section-line-after-a-directive] [fixture:
periods-and-events/colon-column-of-a-line-after-a-statement] [fixture:
periods-and-events/colon-column-of-blanks-after-a-directive] [fixture:
periods-and-events/colon-column-left-of-every-tab-column] [fixture:
periods-and-events/colon-column-of-a-joined-line-read] [fixture:
periods-and-events/colon-column-of-an-event-that-moves-with-its-blanks]
[fixture:
periods-and-events/colon-column-of-a-line-after-a-directive-over-lines]
[fixture:
periods-and-events/colon-column-left-of-every-tab-column-indented-with-tabs]
[test: the columns of the colons of a timeline, with a later line indented with a no-break space]

[fixture: periods-and-events/colon-inside-event]
[fixture: periods-and-events/special-characters-in-events]

`;` もテキストの文字です（[1 行 1 文](#1-行-1-文)を参照）。

[fixture: periods-and-events/semicolons-in-texts-kept]
[fixture: periods-and-events/semicolon-in-a-later-line]

event のテキストは、`:` の後ろに空白 1 つを置いて続けます。
`:` の後ろの 1 文字は字句解析器が読む区切りで、どの文字でも Db に入りません。
その後ろの空白がテキストです。
区切りは、書かれた文字が何であっても空白にします。
`title` と `section` の後ろ（[title と section](#title-と-section)）と同じで、
区切りの形を 1 つにするためです。
そろえた後ろの `:` より前の区切り文字は、行の残りと一緒に書かれたまま残します。

[fixture: periods-and-events/separator-tab] [fixture:
periods-and-events/colon-column-separator-kept]

event は、書かれた行に残します。
period の行にある event はその行に、後ろの行に書かれた event や、
period だけの行の後ろの event は、後ろの行に残します。
どのテキストでも読みやすいと言える形は、2 つのどちらでもありません。
`2004 : Facebook : Google` のように短い event が 2 つなら 1 行で読みやすく、
event が多いか長ければ、行は折り返さないので、
1 行に 1 つのほうが読みやすい形です
([規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形))。
mermaid.js の文書の例は、両方を書いています。
そこで、書き手の選んだ形を残します。
Prettier も JavaScript のオブジェクトを、
元のテキストで `{` の後に改行があれば複数行のまま残し、なければ、
行の幅に収まるときに 1 行にします。

[fixture: periods-and-events/events-on-the-period-line]
[fixture: periods-and-events/events-on-later-lines]
[fixture: periods-and-events/event-on-the-line-after-the-period]
[fixture: periods-and-events/events-on-both]

最初の `:` が period と同じ行で直後に続くとき、
後ろの行の event の `:` をその下にそろえます。
section の中でも、同じ period の `:` は 1 つの桁に置きます。
1 つの period の event は、
最初の `:` の下の 1 つの列にあるほうが読みやすくなります。
mermaid.js が読むとおり、どの period のものかが分かるためです。
詳しくは
[4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)を参照してください。
タブがどこまで進むかはエディターのタブ幅によるので、整列用の空白では、
タブをタブ位置として残し、
全角文字を含む残りのテキストには Prettier の表示幅を使います。
period は、中にある指令も含めて、印字される形の幅を数えます。
最初の `:` の前にある、行の規則が無視する `;` も、そのテキストの一部で、
幅に数えます。
行の規則が `;` を無視するには、行のその前に `style` と、
空白を挟まずに並ぶ `:` と `#` が要るので、period の前に別の文があります。
`style:#x` を入れた説明ブロックがその例です。
後ろの行の `:` は、period が行の頭にあるとしたときに最初の `:` が立つ桁に、
文の字下げを加えて立ち、行は全体を保ちます。
詳しくは [`;` を含む行](./compatibility.ja.md#-を含む行) を参照してください。
`tabWidth: 0` でも設定した字下げを使います。

[fixture: periods-and-events/events-on-later-lines]
[corpus fixture: timeline/docs-syntax-timeline-1b6ef8c6]
[fixture: periods-and-events/later-lines-in-a-section]
[fixture: periods-and-events/colon-alignment-tabs]
[fixture: periods-and-events/colon-alignment-wide-period]
[fixture: periods-and-events/colon-alignment-zero-width]
[fixture: periods-and-events/colon-alignment-written-period]
[fixture: periods-and-events/colon-alignment-ignored-semicolon]
[fixture: periods-and-events/colon-alignment-ignored-semicolon-touching-colon]
[fixture: periods-and-events/colon-alignment-ignored-semicolon-touching-period]
[fixture: periods-and-events/colon-alignment-ignored-semicolon-wide]

最初の `:` が後ろの行にあるか、period との間に指令があるときは、
通常の継続行の字下げである 1 段深い位置を使います。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
書かれたテキストに改行、U+2028 または U+2029 を含む period も、
同じ字下げを使います。
これらの文字は行の表示に影響することがあるためです。

[fixture: periods-and-events/event-on-the-line-after-the-period]
[fixture: periods-and-events/colon-alignment-directive-boundary]
[fixture: periods-and-events/colon-alignment-written-period]
[test: U+2028 inside a period before a later event]
[test: U+2029 inside a period before a later event]

event 行の間のコメント行と指令の行は、次の event の `:` と同じ列にそろえます。
`:` が通常の継続行の字下げを使うときは、これらの行も同じ字下げを使います。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
コメント行を次の行の段に置きます。
Prettier はメソッドチェーンの 2 つのメンバーの間のコメント行を、
メンバーと同じ段に印字します。
ほかの規則が配置を書かれたまま残す所は別で、
行を動かすと mermaid.js が描くものが変わる所や、
動かすと mermaid.js がテキストを拒否する所などです。
mermaid.js が同じに描き、Db だけが空白ごとテキストを持つ所では、
例外の種類が変化を許すのでなければ、配置を書かれたまま残します。
文の中の連続する空行は 1 つにします。
Prettier は、JavaScript の文の間の連続する空行を 1 つにするので、
この空行の数は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の空行の決まりに従います。

[fixture: periods-and-events/comment-lines-inside]
[fixture: periods-and-events/empty-lines-inside]
[fixture: periods-and-events/directive-line-inside]
[fixture: periods-and-events/continuation-trivia]

period の後ろのコメントは行に残し、前に空白を 1 つ置きます。
前に書かれた空白が period の一部であっても同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、ほかのコメントの前と同じく、
この空白を与えます。
`title` か `section` の語だけの period の後ろのコメントは、
接していてもいなくても、
前に書かれたものを保ちます（[コメント](#コメント)を参照）。

[fixture: periods-and-events/comment-after-period]

行に `title` か `section` だけがあるとき、後ろにテキストが続かないので、
それは period です。
その後ろに、ディレクティブだけの行が続くことがあります。
間にコメント行があっても同じです。
その行は、mermaid.js がディレクティブを取り除いた後に空になります。
ディレクティブの前に空白があると、その空白が title や section のテキストになり、
対象にする版のすべてで図が変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
そのため、次の文まで（文がなければ図の終わりまで）の間の、
最初の空行より前にあるディレクティブだけの行は、1 列目に置きます。
印字する空行の後では、その空白は読まれないので、
ほかの period の後の行と同じように字下げします。
mermaid.js は `%%` のコメント行（ディレクティブで始まるものを含みます）を、
その前の空行と一緒に取り除きます。
そのため、ディレクティブまでに `%%` のコメント行が続かない空行だけを数えます。
語の行の終わりにディレクティブがあり、
後にディレクティブだけの行が続く場合を考えます。
コメント行が先にあってもなくても、ディレクティブは空白 1 つの後に印字されます。
詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照してください。
印字した文では、語が単独ではなくなります。
そのため、その行はほかの period の後と同じように字下げします。
コメント行の後に文が続く場合、ディレクティブは語に接したままです。
語の行が書かれたまま残る場合も、ディレクティブは接したままです。
向きのあるヘッダーの行と、`;` を持つ行がこれに当たります。
そこでは語は単独のままで、後に続くディレクティブだけの行は 1 列目に置きます。

[fixture: periods-and-events/title-word-then-directive-line]
[fixture: periods-and-events/section-word-then-directive-line]
[fixture: periods-and-events/title-word-then-directive-lines]
[fixture: periods-and-events/title-word-then-directive-line-at-the-end]
[fixture: periods-and-events/title-word-then-comment-line-then-directive-line]
[fixture: periods-and-events/title-word-then-empty-line-then-directive-line]
[fixture:
periods-and-events/title-word-then-empty-line-then-directive-line-at-the-end]
[fixture:
periods-and-events/title-word-then-empty-line-then-directive-comment-line-then-directive-line]
[fixture: periods-and-events/title-word-then-empty-line-then-directive-comment-line-then-directive-line-at-the-end]
[fixture:
periods-and-events/section-word-then-empty-line-then-directive-comment-line-then-directive-line]
[fixture:
periods-and-events/header-title-word-then-empty-line-then-directive-line]
[fixture:
periods-and-events/header-title-word-then-empty-line-then-directive-line-at-the-end]
[fixture:
periods-and-events/title-word-then-empty-line-then-comment-line-then-directive-line]
[fixture:
periods-and-events/title-word-then-empty-line-then-comment-line-and-empty-line-then-directive-line]
[fixture: periods-and-events/section-word-then-comment-line-then-directive-line]
[fixture: periods-and-events/title-word-with-directive-then-directive-line]
[fixture: periods-and-events/section-word-with-directive-then-directive-line]
[fixture:
periods-and-events/title-word-with-directive-then-directive-and-comment-lines]
[fixture: periods-and-events/title-word-with-directive-on-header-line-then-directive-line]
[fixture: periods-and-events/section-word-with-directive-on-header-line-then-directive-line]
[fixture: periods-and-events/title-word-with-directive-then-comment-line-then-statement]
[fixture: periods-and-events/title-word-with-directive-then-comment-and-directive-lines]
[fixture: periods-and-events/section-word-with-directive-after-header-block-then-directive-line]
[fixture: periods-and-events/section-word-with-directive-on-semicolon-line-then-directive-line]
[fixture: periods-and-events/section-word-with-directive-after-one-line-block-then-directive-line]

その語の区切りは、後の行に出来事を持てます。
mermaid.js はテキストを読む前に、`%%` の後に文字があるコメント行を、
その前の空行、空白だけの行、指令だけの行と一緒に取り除きます。
そのうえで語の行の次に読む行が空行でなければ、
その行には出来事の `:` か指令があり、その前の空白も同じように読まれます。
そのため、区切りの `:` か指令のある行と、その間のコメント行は、
1 列目に置きます。
その行が空行なら、ほかの区切りと同じく字下げします。
語の後の、行の規則が無視する `;` は、mermaid.js が読むテキストにないため、
そこに `;` があっても同じです。

[fixture: periods-and-events/section-word-then-event-lines]
[fixture: periods-and-events/title-word-then-directive-line-then-event-line]
[fixture: periods-and-events/section-word-then-comment-line-then-directive-line-then-event-line]
[fixture: periods-and-events/section-word-then-directive-on-event-line]
[fixture: periods-and-events/section-word-with-directive-then-event-line]
[fixture: periods-and-events/section-word-then-empty-line-then-event-line]
[fixture:
periods-and-events/section-word-then-empty-line-then-comment-line-then-event-line]
[fixture:
periods-and-events/section-word-then-directive-and-comment-lines-after-empty-line]
[fixture:
periods-and-events/section-word-then-comment-lines-around-whitespace-line]
[fixture:
periods-and-events/section-word-then-comment-line-then-empty-line-then-event-line]
[fixture:
periods-and-events/section-word-then-empty-line-then-percent-line-then-event-line]
[fixture: periods-and-events/section-word-and-kept-semicolon-then-event-line]
[fixture:
periods-and-events/section-word-kept-semicolon-and-directive-then-event-line]
[fixture:
periods-and-events/section-word-directive-and-kept-semicolon-then-event-line]

入力
([periods-and-events/period-whitespace-kept-input.mmd](../tests/fixtures/timeline/periods-and-events/period-whitespace-kept-input.mmd)):

```mmd
timeline
2002   : LinkedIn
2004: Facebook
2005 : YouTube
```

出力
([periods-and-events/period-whitespace-kept-output.mmd](../tests/fixtures/timeline/periods-and-events/period-whitespace-kept-output.mmd)):

```mmd
timeline
  2002 : LinkedIn
  2004 : Facebook
  2005 : YouTube
```

入力
([periods-and-events/events-on-both-input.mmd](../tests/fixtures/timeline/periods-and-events/events-on-both-input.mmd)):

```mmd
timeline
2004 : Facebook : Google
2005 : YouTube
: Vimeo
2006
: Zoom
```

出力
([periods-and-events/events-on-both-output.mmd](../tests/fixtures/timeline/periods-and-events/events-on-both-output.mmd)):

```mmd
timeline
  2004 : Facebook : Google
  2005 : YouTube
       : Vimeo
  2006
    : Zoom
```

入力
([periods-and-events/later-lines-in-a-section-input.mmd](../tests/fixtures/timeline/periods-and-events/later-lines-in-a-section-input.mmd)):

```mmd
timeline
title History
section Early
2002 : LinkedIn
2004 : Facebook
  : Google
         : Apple
2005 : YouTube
```

出力
([periods-and-events/later-lines-in-a-section-output.mmd](../tests/fixtures/timeline/periods-and-events/later-lines-in-a-section-output.mmd)):

```mmd
timeline
  title History
  section Early
    2002 : LinkedIn
    2004 : Facebook
         : Google
         : Apple
    2005 : YouTube
```

入力
([periods-and-events/comment-lines-inside-input.mmd](../tests/fixtures/timeline/periods-and-events/comment-lines-inside-input.mmd)):

```mmd
timeline
2004 : Facebook
# c
: Google
%% d
2005 : YouTube
```

出力
([periods-and-events/comment-lines-inside-output.mmd](../tests/fixtures/timeline/periods-and-events/comment-lines-inside-output.mmd)):

```mmd
timeline
  2004 : Facebook
       # c
       : Google
  %% d
  2005 : YouTube
```

入力
([periods-and-events/title-word-then-directive-line-input.mmd](../tests/fixtures/timeline/periods-and-events/title-word-then-directive-line-input.mmd)):

```mmd
timeline
title
%%{init: {}}%%
T
```

出力
([periods-and-events/title-word-then-directive-line-output.mmd](../tests/fixtures/timeline/periods-and-events/title-word-then-directive-line-output.mmd)):

```mmd
timeline
  title
%%{init: {}}%%
  T
```

### event の文

period でない文（title、section、アクセシビリティの文、
空の説明ブロック）の後ろにある event は、event の文です。
mermaid.js は、その event を、間の文をまたいで、
その前の最後の period に付けます（diagrams/timeline.md、period と event）。
印字はそれを動かさず、書かれた場所に、自分の行で、まわりの文と同じ段に置きます。
title の後ろの event を読む人がどう読むかは、整形の問題ではありません。

[fixture: event-statements/after-title]
[fixture: event-statements/after-section]
[fixture: event-statements/after-acc-title]
[fixture: event-statements/after-acc-descr]
[fixture: event-statements/after-description-block]
[fixture: event-statements/after-empty-description-block]
[fixture: event-statements/in-a-section]

その前のコメント行、指令の行、空行は、ほかの文の前と同じに扱います。
Prettier は、文の間に続く空行を 1 つにします。
event の文の前の空行も同じ隙間なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。

[fixture: event-statements/comment-line-before]
[fixture: event-statements/directive-line-before]
[fixture: event-statements/empty-lines-before]

period の event と同じく、各 event は書かれた行に残します。
event の文が 1 行に持つ event は、その行に残します。
それらはそれぞれが文なのではなく 1 つの文の要素で、
行は折り返さないからです
([規則 4 で決めた形](./printed-form.ja.md#規則-4-で決めた形))。
後ろの event 行も文の字下げで始め、同列の event が入れ子に見えないようにします。
event の間のコメント行と指令の行も、同じ字下げを使います。
section の中でも同じです。

[fixture: event-statements/several-events]
[fixture: event-statements/events-of-an-event-statement-on-the-line]
[fixture: event-statements/several-events-in-a-section]
[fixture: event-statements/peer-trivia]

入力
([event-statements/after-title-input.mmd](../tests/fixtures/timeline/event-statements/after-title-input.mmd)):

```mmd
timeline
2004 : Facebook
title History
: Google
2005 : YouTube
```

出力
([event-statements/after-title-output.mmd](../tests/fixtures/timeline/event-statements/after-title-output.mmd)):

```mmd
timeline
  2004 : Facebook
  title History
  : Google
  2005 : YouTube
```

入力
([event-statements/several-events-input.mmd](../tests/fixtures/timeline/event-statements/several-events-input.mmd)):

```mmd
timeline
2004 : a
title T
: e1
: e2 : e3
```

出力
([event-statements/several-events-output.mmd](../tests/fixtures/timeline/event-statements/several-events-output.mmd)):

```mmd
timeline
  2004 : a
  title T
  : e1
  : e2 : e3
```

### title と section

`title` は、キーワードの後ろに空白 1 つを置いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードとその値の間の空白とタブに、空白 1 つを与えます。
Prettier が `return  x` を `return x;` と印字するためです。
値の先頭と末尾の空白とタブは除きます。
Db はそれらを持ちますが、図では描かれません。
（[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)）。
ただし、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
をタイトルについて宣言する図では、
先頭と末尾の空白とタブとタイトルの中の連なりが描かれるので、
書かれたまま残します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
そのような図では、テキストの前のディレクティブがテキストに接していても、
空白を足しません（`title %%{init: {}}%%T` は変えません）。
足すと、描かれる空白が増えるからです。
その宣言がない図では、値の末尾の空白とタブは行末にあり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が行末の空白とタブを落とすのと同じく、そこに何も置きません。
[タイトルの両端の空白の例外](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
が、これによる Db の変更を認めます。
`title   History  ` は `title History` と印字します。
その宣言がない図では、中の空白とタブの連なりも、空白 1 つで印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
宣言がある図の `title    Long  History  ` は変えません。
その図では、タイトルの末尾にある、行の規則が無視する `;` の前の空白とタブも、
その後ろの空白とタブも、書かれたまま残します。
`title Plan style:#x` と空白 3 つと `;` は、
`title Plan style:#x` と空白 3 つに印字し、
`title Plan style:#x;` と空白 3 つも同じです。
`;` の後ろにディレクティブが続くときも、`;` の両側の空白とタブは残ります。
`title Plan style:#x  ;  %%{x}%%` は `title Plan style:#x    %%{x}%%`
と印字します。
対象にする版の一部が、それらのある長いタイトルを、ないときより広く描くからです。
最も古い版は、`style:#x` の `#` から後ろをコメントと読み、
タイトルを同じに描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
宣言がない図では、
それらを印字しません（[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）。
`section` の名前は、先頭と末尾の空白も含めて書かれたまま印字します。
その空白で名前が異なる 2 つのセクションは別々に描かれ、
除くとそうならないからです。
半角空白とタブだけのタイトルは、書かれたままにします。
`title` の後ろに空白 2 つ、タブ、空白 1 つがある形は残します。
対象にする版の mermaid.js はすべて、
`title` の後ろに何もない形を違って描くためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください）。

[fixture: titles-and-sections/title-padding-dropped]
[fixture: titles-and-sections/title-blank-kept]
[fixture: titles-and-sections/section-padding-kept]
[fixture: titles-and-sections/title-trailing-dropped-section-kept]
[fixture: titles-and-sections/one-space-after-keyword]
[fixture: titles-and-sections/title-white-space-directive-touching-text-kept]
[fixture: titles-and-sections/title-white-space-start-blanks-kept]
[fixture: titles-and-sections/title-white-space-end-blanks-kept]
[fixture: titles-and-sections/title-white-space-directive-end-blanks-kept]
[fixture: titles-and-sections/title-white-space-runs-kept]
[fixture: titles-and-sections/title-white-space-semicolon-before-spaces-kept]
[fixture: titles-and-sections/title-white-space-semicolon-after-spaces-kept]
[fixture: titles-and-sections/title-white-space-semicolon-before-tab-kept]
[fixture: titles-and-sections/title-white-space-semicolon-after-tab-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-before-spaces-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-after-spaces-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-before-tab-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-after-tab-kept]
[fixture: titles-and-sections/title-white-space-semicolon-then-directive-kept]
[fixture: titles-and-sections/title-white-space-semicolon-tabs-then-directive-kept]
[fixture: titles-and-sections/title-white-space-frontmatter-semicolon-then-directive-kept]
[fixture: titles-and-sections/title-blanks-before-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-tabs-before-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-blanks-after-ignored-semicolon-at-line-end]
[fixture: titles-and-sections/title-tabs-after-ignored-semicolon-at-line-end]

後ろの行に書かれた値は、キーワードの後ろに寄せて 1 行にします。
間にコメント行があるときは行を残し、
title は字下げします（[複数行の文](#複数行の文)を参照）。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: titles-and-sections/value-on-next-line]
[fixture: titles-and-sections/comment-line-inside-title-indented]

値が、2 文字以上の空白に続く `#` で始まる title は、書かれたままにします。
`title` の後に、空白 2 つか、タブと空白か、改行と字下げがあり、
その後に `# c` が続く形です。
対象にする版の一部は、`title`、その空白、`# c` を、
空白だけの title とコメントとして読み、空白が 1 文字の `title # c` を、
period `title` とコメントとして読みますが、残りの版は、
どちらも title `# c` として読み、同じに描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と、
改行の形については
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
`#` が行頭にあると、その版でも両方の形が period `title` になるので、
値はキーワードにつなげます。
`#` の前の空白が 1 文字（半角空白かタブ）のときは、空白 1 つで印字します。
Prettier は、`return  x` を `return x;` と印字します。
`title` の後ろの `#` の前が、空白かタブ 1 文字のときに、空白 1 つにする形も、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: titles-and-sections/title-hash-on-next-line-kept]
[fixture: titles-and-sections/title-hash-after-padding-kept]
[fixture: titles-and-sections/title-hash-after-tab-and-space-kept]
[fixture: titles-and-sections/title-hash-after-tab-joined]
[fixture: titles-and-sections/title-hash-at-line-start-joined]

値は `:`、`#`、`%`、`%%` を文字として持ちます。
ただし section の名前は `:` で終わり、その `:` は event を始めます。

[fixture: titles-and-sections/special-characters-in-values]
[fixture: titles-and-sections/section-ends-at-colon]

キーワードと値の間の指令は、その場所に残します（[指令](#指令)を参照）。

[fixture: titles-and-sections/directive-between-keyword-and-value]

行の規則が `title` や `section` に接する `;` を無視するときは、
キーワードの後ろの隙間は `;` の後ろから始まります。
そのため、そこのディレクティブの空白は、1 行で書いたときと同じになります。
`accDescr {style:#x} title;%%{init: {}}%%` の次の行が `: e` なら、
ディレクティブの両側に空白を置き、改行は後ろの空白になります。
このとき題は空白で始まりますが、
同じに描かれます（詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照）。
section の名前の前と、`white-space` が効く題の前では、
空白 1 つをディレクティブの前に置きます。

[fixture: titles-and-sections/title-semicolon-directive-before-line-break]
[fixture: titles-and-sections/title-semicolon-directive-before-colon]
[fixture: titles-and-sections/title-semicolon-directive-before-comment]
[fixture: titles-and-sections/title-semicolon-two-directives-before-text]
[fixture: titles-and-sections/title-semicolon-touching-directives]
[fixture: titles-and-sections/title-semicolon-directive-before-two-spaces]
[fixture: titles-and-sections/title-semicolon-space-before-directive]
[fixture: titles-and-sections/title-white-space-semicolon-before-directive]
[fixture: titles-and-sections/section-semicolon-directive-before-line-break]
[fixture: titles-and-sections/section-semicolon-directive-before-space]

ディレクティブがなく、行の規則が `;` を無視するときは、
`title;` と次の行の `T` を `title; T` とつなぎます。
`;` がないときは、ディレクティブの両側に空白を置きます。
無視される `;` がディレクティブの後ろで行を終えるときは、改行を残します。

[fixture: titles-and-sections/title-semicolon-before-line-break]
[fixture: titles-and-sections/title-directive-before-line-break]
[fixture: titles-and-sections/title-directive-semicolon-before-line-break]

入力
([titles-and-sections/special-characters-in-values-input.mmd](../tests/fixtures/timeline/titles-and-sections/special-characters-in-values-input.mmd)):

```mmd
timeline
title a: b % c %% d # e
section x % y %% z # w
```

出力
([titles-and-sections/special-characters-in-values-output.mmd](../tests/fixtures/timeline/titles-and-sections/special-characters-in-values-output.mmd)):

```mmd
timeline
  title a: b % c %% d # e
  section x % y %% z # w
```

入力
([titles-and-sections/value-on-next-line-input.mmd](../tests/fixtures/timeline/titles-and-sections/value-on-next-line-input.mmd)):

```mmd
timeline
title
T
section
S
```

出力
([titles-and-sections/value-on-next-line-output.mmd](../tests/fixtures/timeline/titles-and-sections/value-on-next-line-output.mmd)):

```mmd
timeline
  title T
  section S
```

### キーワードの大文字小文字

キーワード `section`、`title`、`accTitle`、`accDescr` は、
mermaid.js の文書の例の大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)）。
mermaid.js はどの大文字小文字でも読み、Db は同じです。
ヘッダーの `timeline` は、小文字のものだけが検出されます。

[fixture: keyword-case/keywords-one-form]

入力
([keyword-case/keywords-one-form-input.mmd](../tests/fixtures/timeline/keyword-case/keywords-one-form-input.mmd)):

```mmd
timeline
TITLE T
Section S
ACCTITLE: T
AccDescr: d
ACCDESCR { d }
```

出力
([keyword-case/keywords-one-form-output.mmd](../tests/fixtures/timeline/keyword-case/keywords-one-form-output.mmd)):

```mmd
timeline
  title T
  section S
    accTitle: T
    accDescr: d
    accDescr: d
```

### ヘッダーと方向

ヘッダーには、同じ行の空白の後ろに、
方向 `LR` か `TD` を書けます（大文字小文字は問いません）。
方向は、ヘッダーの行に空白 1 つの後ろに、書かれた大文字小文字のまま印字します。
Db は大文字にして読みます。
この空白 1 つは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードとその後に取るものの間の空白とタブに与える形です。
Prettier は `return    x` を `return x;` と印字します。

[fixture: header-and-direction/direction-kept]
[fixture: header-and-direction/direction-case-kept]
[fixture: header-and-direction/spaces-before-the-direction]

対象にする版の一部は方向を読まず、
`timeline` の後ろの語を period のテキストとして読みます。
残りは方向を読みます。
詳しくは
[対象にする mermaid.js の版](./compatibility.ja.md#対象にする-mermaidjs-の版) と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
そのため `timeline td` と `timeline TD` は、
方向を読まない版では大文字小文字だけが違う period で、
`td` は `TD` と印字しません。
方向の後ろのテキストは、ヘッダーの行に残します。
`timeline TD title T` は、方向を読まない版では 1 つの period で、
`timeline TD` の次の行が `title T` の形は、period と title だからです。
`timeline TD LR`（方向と period `LR`）と `timeline LR 2004 : a` も同じです。
方向のないヘッダーの後ろのテキストは、
自分の行に移します（`timeline History` は、
`History` をヘッダーの下に置きます）。
timeline について対象にする版は、
どちらの形も同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
ヘッダーの行に残る period は、`:` が自分の行にある period の桁にないので、
後ろの event は通常の続きの字下げに置きます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
自分の行にある方向は period です。
ここで改行として数えるのは mermaid.js が読むものなので、
複数行にわたるディレクティブは改行になりません。
`timeline TD%%{init:`、改行、`{}}%% title T` は `timeline TD title T` となり、
テキストはその行に残します。

[fixture: header-and-direction/second-word-stays-on-the-header-line]
[fixture: header-and-direction/direction-then-period-stays]
[fixture: header-and-direction/text-after-a-directive-over-lines-stays]
[fixture: header-and-direction/text-after-the-header-without-direction-moves]
[fixture: header-and-direction/direction-on-its-own-line-is-a-period]

方向を読まない版は、方向の後ろのテキストをテキストとして描きます。
そこでは、空白とタブの連なりは空白 1 つになります。
ほかの空白文字（U+00A0、U+2003、U+2028 など）は、行のほとんどの場所で、
空白とは違うものとして描かれるので、そのまま残します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
そのため、ヘッダーの行の空白は 1 つの形で印字します。
行の中のトークンの間は、空白とタブの連なりを空白 1 つにします。
元に空白がない所には、何も足しません。
ほかの空白文字は、1 行の説明ブロックの `}` の後ろも含めて、
書かれた場所に残します。
`timeline TD    title T` は `timeline TD title T` と印字します。
`timeline TD`、U+00A0、`title T` の形は、そのまま残ります。
`TD` と `title` の間の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
方向を読まない版は、この 2 つをテキストの 2 つの語として読み、
間に空白とタブの連なりがあっても、空白 1 つのときと同じに描きます。
行末のコメントの前の隙間と、行の中の指令のまわりの隙間も、同じように印字します。
ただし `timeline` と方向の間の指令は、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置くので、
`timeline %%{x}%%TD` は `timeline %%{x}%% TD` と印字します。

[fixture: header-and-direction/gap-after-the-direction-spaces-formatted]
[fixture: header-and-direction/gap-after-the-direction-tab-formatted]
[test: U+00A0 between the direction and a text on the header line]
[test: a run of spaces and tabs around U+00A0 between the direction and a text on the header line]
[fixture: header-and-direction/directive-touching-the-direction]
[fixture: header-and-direction/directive-touching-after-space]
[fixture: header-and-direction/directive-before-the-direction]

方向の後ろ、ヘッダーの行で始まる説明ブロックも、このテキストの一部です。
複数行にわたるブロックの各行と、その `}` の後ろにある同じ行の文も同じです。
このブロックは、`accDescr: alpha` にせず、ブロックのまま印字し、
後ろの文もその場所に残します。
`timeline TD accDescr {alpha} Phase : done` は、
方向を読まない版では event `done` を持つ 1 つの period です。
`accDescr: alpha` にしても、同じには描きません。
`Phase : done` を自分の行に移しても、同じには描きません。
ブロックのトークンの間と、ブロックと後ろの文の間の空白は、上の形で印字します。
`accDescr {  alpha  }` は `accDescr { alpha }` になり、
`accDescr   {alpha}    accDescr {beta}` は、
`accDescr {alpha} accDescr {beta}` になります。
元に空白がない所には、何も足しません（`accDescr{ alpha}`）。
対象にする版のうち古い版は、方向の後のテキストを文字として描くので、
`timeline TD accDescr{x}` と `timeline TD accDescr {x}` は別の図になります。
空白がそのテキストの一部になるためです。
ブロックの `{` の前には、ここでは空白を足しません。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
空白でもタブでもない空白文字（U+00A0、U+2003 など）は、
ブロックの `}` の後ろでも、行のほかの場所と同じく、書かれた場所に残ります。
複数行のブロックの `}` の後ろも同じです。
`accDescr {alpha}`、U+00A0、`Phase : done` は、そのまま印字します。

[test: U+00A0 after a description block on the header line]
[test: a run of spaces around U+00A0 after a description block on the header line]
[test: U+2003 between two description blocks on the header line]
[test: U+00A0 before a comment after a description block on the header line]
[test: U+00A0 after the closing brace of a description block over lines on the header line]

波括弧の横の指令は、ブロックをコロンの形にしません。
ヘッダーの行の内容を period のテキストとして読む版では、
波括弧の横の指令があるブロックをコロンの形にすると別の図になるからです。
`timeline TD accDescr {%%{init: {}}%%alpha} Phase : done` と、
コロンを使って行を分けた形は、
対象にする版の一部で異なる図になります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
ほかの所での扱いは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。
行を終える `;` はそのまま残り、その後ろの `%% c` も同じです。
それは `;` から始まるテキストで、コメントではありません。
ブロックと `;` をヘッダーの行に残すのは、行を分けると別の図になるからです。
`timeline TD accDescr {alpha}; %% c` の次の行に `Phase : done` を書いた形と、
`timeline TD`、`accDescr: alpha %% c`、`Phase : done` を別々の行に書いた形は、
対象にする版の一部で、異なる図になります。
`;` がない場合も、行を分けた形が、
対象にする版の一部で異なる図になります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
ブロックの後ろの period は、ヘッダーのすぐ後ろの period と同じく、
後ろの event を通常の続きの字下げに置きます。

[fixture: header-and-direction/description-block-glued-on-the-header-line-kept]
[fixture: header-and-direction/description-block-empty-with-space-on-the-header-line-kept]
[fixture: header-and-direction/description-block-with-spaces-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-wide-gaps-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-touching-on-the-header-line-kept]
[fixture: header-and-direction/description-block-then-period-on-the-header-line-kept]
[fixture: header-and-direction/description-block-then-wide-gap-period-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-then-period-events-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-then-block-on-the-header-line-kept]
[fixture: header-and-direction/description-block-then-semicolon-on-the-header-line-kept]
[fixture: header-and-direction/description-block-then-semicolon-and-comment-mark-on-the-header-line-kept]
[fixture: header-and-direction/description-block-then-comment-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-directive-beside-the-braces-on-the-header-line-kept]
[fixture: header-and-direction/description-block-directives-in-the-gaps-on-the-header-line-formatted]
[test: U+00A0 between the direction and a description block on the header line]
[test: U+00A0 between the keyword and the brace of a description block on the header line]
[test: U+00A0 inside the braces of a description block on the header line]
[test: U+00A0 after a description block on the header line]
[test: a run of spaces around U+00A0 after a description block on the header line]
[test: U+2003 between two description blocks on the header line]
[test: U+00A0 before a comment after a description block on the header line]
[test: U+2028 after a description block on the header line]
[test: U+2029 between the direction and a description block on the header line]
[test: U+2029 between two description blocks on the header line]

複数行にわたるブロックは、行をそのまま残します。
方向を読まない版が、その各行を period のテキストとして描くからです。
テキストの行はほかのブロックと同じに字下げし、`}` は文の字下げに置きます。
テキストのないブロックは、波括弧の間の改行を残します（`accDescr {` と `}`）。
印字した `{}` では、行がつながるからです。
中の空行は、空行のまま残ります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`}` の後ろの文は、その行に 1 つずつ残り、その間の隙間も同じ形で印字します。
閉じ波括弧がブロックの終わりを既に示すので、
後ろの period までの隙間を広げても新しい境界は示しません。
ただし、U+2028 か U+2029 の後のコメント行が、そこにあるブロックのような、
見出しの行で始まる文の後に続くときは、文字が残り、
その行の文のブロックはすべて書かれたまま残ります。
詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
period、event、title、section、`accTitle` などのテキストがその文字を持つときは、
そのテキストを書かれたままにして、ブロックは整形します。
ブロック自身のテキストがその文字を持つときは、
そのブロックは書かれたまま残ります。
これらの文より後の行をつなぐコメント行があっても、ブロックは整形します。

[test: accessibility blocks: a timeline block on the header line that a comment line joins before the brace]
[test: a comment beside a separator: a block on the header line of a timeline with a direction stays as written]
[test: accessibility blocks: a timeline block on the header line that a comment line after U+2028 on its closing line joins]
[test: accessibility blocks: a timeline block on the header line that a comment line after U+2029 on its closing line joins]
[test: accessibility blocks: a timeline block on the header line before a later line that a comment line joins]
[test: accessibility blocks: a timeline block on the header line that a comment line joins where a later block ends]
[test: accessibility blocks: a timeline block on the header line that a comment line joins on an event line after it]
[fixture: header-and-direction/description-block-over-lines-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-over-lines-then-period-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-over-lines-wide-gap-before-period]
[fixture: header-and-direction/description-block-over-lines-then-block-over-lines-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-over-lines-blank-line-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-over-lines-directive-before-the-text-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-empty-over-lines-on-the-header-line-formatted]
[fixture: header-and-direction/description-block-empty-over-lines-blank-line-on-the-header-line-formatted]
[test: U+00A0 after the closing brace of a description block over lines on the header line]
[test: U+2028 after the closing brace of a description block over lines on the header line]

[test: a comment beside a separator: a timeline title that holds one leaves the block of the header line formatted]
[test: a comment beside a separator: a timeline section that holds one leaves the block of the header line formatted]
[test: a comment beside a separator: a timeline accessibility title that holds one leaves the block of the header line formatted]

方向のないヘッダーの後ろのブロックは、そこのテキストと同じく、
自分の行に移します。

[fixture: header-and-direction/description-block-after-the-header-without-direction-moves]

方向の後ろのコメントは行に残します（[コメント](#コメント)を参照）。
方向の前後の指令は、ほかと同じように置きます（[指令](#指令)を参照）。
行末の空白は落とします。
Prettier は、行末に空白とタブを置かずに印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
この空白とタブを落とす形を与えます。
[radar](./radar.ja.md#trailing-whitespace) と
[architecture](./architecture.ja.md#trailing-whitespace)も、
ヘッダーの後ろの空白を落とします。

[fixture: header-and-direction/comment-after-the-direction]
[fixture: header-and-direction/directive-before-the-direction]
[fixture: header-and-direction/directive-after-the-direction]
[fixture: header-and-direction/trailing-whitespace-dropped]

入力
([header-and-direction/second-word-stays-on-the-header-line-input.mmd](../tests/fixtures/timeline/header-and-direction/second-word-stays-on-the-header-line-input.mmd)):

```mmd
timeline TD LR
title T
```

出力
([header-and-direction/second-word-stays-on-the-header-line-output.mmd](../tests/fixtures/timeline/header-and-direction/second-word-stays-on-the-header-line-output.mmd)):

```mmd
timeline TD LR
  title T
```

入力
([header-and-direction/directive-before-the-direction-input.mmd](../tests/fixtures/timeline/header-and-direction/directive-before-the-direction-input.mmd)):

```mmd
timeline %%{init: {}}%%  TD
title T
```

出力
([header-and-direction/directive-before-the-direction-output.mmd](../tests/fixtures/timeline/header-and-direction/directive-before-the-direction-output.mmd)):

```mmd
timeline %%{init: {}}%% TD
  title T
```

### accessibility の文

`accTitle` と `accDescr` の `:` はキーワードに接し、後ろに空白 1 つを置きます。
空白とタブについて、このコロンの形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がキーのコロンに与える形です。
Prettier は、`x = {a : 1}` を `x = { a: 1 };` と印字します。
テキストの両端の空白は落とします。
`accDescr` と `accTitle` のテキストの中の空白とタブの連なりは、
空白 1 つで印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。

[fixture: accessibility-statements/colon-touches-keyword]
[fixture: accessibility-statements/text-whitespace-dropped]
[fixture: accessibility-statements/title-and-accessibility-runs-collapsed]
[fixture: accessibility-statements/acc-title-tab-one-space] [fixture:
accessibility-statements/acc-title-comment-gap-one-space]

テキストと `:` が後ろの行にあるときは、キーワードの行に寄せます。
キーのコロンの前の改行には規則 1 から 3 が形を与えず、そこでは、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
コロンの後の改行には、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白 1 つを与えます。

[fixture: accessibility-statements/text-on-next-line-joined]
[fixture: accessibility-statements/keyword-and-colon-over-lines-joined]

テキストは `:`、`;`、`#`、`%`、`%%` を文字として持ちます。

[fixture: accessibility-statements/special-characters-in-text]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: accessibility-statements/block-text-on-opening-line]
[fixture: accessibility-statements/block-inner-runs-collapsed]

本文が複数行のブロックの後ろのテキスト行の置き方は、共通の節に従います。
詳しくは [説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
を参照してください（[複数行の値](#複数行の値)も参照）。

[fixture: accessibility-statements/block-lines-kept]
[fixture: accessibility-statements/block-comment-and-empty-lines-kept]

`:` や波括弧の周りの指令は、その場所に残し、
波括弧の隣に指令がある 1 行のブロックは、コロンを先に書く形にします。
（[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)）。

[fixture: accessibility-statements/directive-around-colon-and-braces]

入力
([accessibility-statements/colon-touches-keyword-input.mmd](../tests/fixtures/timeline/accessibility-statements/colon-touches-keyword-input.mmd)):

```mmd
timeline
accTitle   :   T
accDescr :D
accTitle:T
```

出力
([accessibility-statements/colon-touches-keyword-output.mmd](../tests/fixtures/timeline/accessibility-statements/colon-touches-keyword-output.mmd)):

```mmd
timeline
  accTitle: T
  accDescr: D
  accTitle: T
```

入力
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/timeline/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
timeline
accDescr {
   a
  b
}
```

出力
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/timeline/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
timeline
  accDescr {
    a
    b
  }
```

### 空の説明ブロック

何も変えない空のブロックは 1 つの文です。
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
[test: timeline Unicode and tab interiors]
[fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/touching-kept]
[fixture: empty-description-blocks/blank-lines-inside]

指令かコメント行のあるブロックは、その内容を残し、
後ろのテキスト行を[複数行の値](#複数行の値)の規則で字下げします。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: empty-description-blocks/with-directive-or-comment-line-kept]

ヘッダーの後ろでも、自分の行に置きます。
[sequence](./sequence.ja.md#1-行に-1-文) と [ER](./er.ja.md#1-行に-1-文)
の図でも、ヘッダーと同じ行に書かれた文を自分の行に移すので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
この位置を与えます。

[fixture: empty-description-blocks/after-header]

入力
([empty-description-blocks/touching-kept-input.mmd](../tests/fixtures/timeline/empty-description-blocks/touching-kept-input.mmd)):

```mmd
timeline
accDescr{}
accDescr {}
accDescr{ }
```

出力
([empty-description-blocks/touching-kept-output.mmd](../tests/fixtures/timeline/empty-description-blocks/touching-kept-output.mmd)):

```mmd
timeline
  accDescr {}
  accDescr {}
  accDescr {}
```

入力
([empty-description-blocks/blank-lines-inside-input.mmd](../tests/fixtures/timeline/empty-description-blocks/blank-lines-inside-input.mmd)):

```mmd
timeline
accDescr {


}
```

出力
([empty-description-blocks/blank-lines-inside-output.mmd](../tests/fixtures/timeline/empty-description-blocks/blank-lines-inside-output.mmd)):

```mmd
timeline
  accDescr {}
```

### 複数行の文

mermaid.js が複数行にわたって読む文は、字句解析器が改行を空白として読む所で、
1 行にして印字します。
`title`、`section`、`accTitle:`、`accDescr:` の後ろ、
`accTitle` と `accDescr` の `:` の前後、そして event の `:` の後ろです。
event の `:` の後ろの改行は、字句解析器が読む区切りの空白 1 文字です。
`title` や `section` の後の改行と、
`accTitle` や `accDescr` のコロンの前の改行には、規則 1 から 3 が形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
Prettier は、キーワードとその値の間に、空白 1 つを置き、
キーの `:` には前の空白を置かず、後ろに空白 1 つを置きます。
行をつなぐときのこれらの隙間は、空白とタブについて、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
キーと event の `:` の後ろの空白 1 つは、改行についても、規則 1 が与えます。
テキストは `:` の行に移ります。
行頭の空白とタブは描かれないので、
除きます（[period と event](#period-と-event)を参照）。

[fixture: multi-line-statements/value-on-next-line-joined]
[fixture: multi-line-statements/event-text-on-next-line-drops-its-whitespace]

period と event は、後ろの行の行頭に `:` を書く別の形で複数行に書け、
その改行は残します（[period と event](#period-と-event)を参照）。

`accTitle` と `accDescr:` の文では、注釈の改行を保ち、
section の下でも後続の構造部分と独立した注釈行を文より 1 段深くそろえます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
コメントは行の終わりまでを取るので、その後ろの部分は次の行に置きます。
Prettier も、行コメントの後ろのものを次の行に印字します。
コメントの行に後ろの部分を続けると、
`accDescr %% colon : D` は `accDescr` を期間として描きます。
各隙間の最初の行の末尾と、指令の内部全体を保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。
ディレクティブの後の改行をつなぐ所を除いて、
コメントやディレクティブの隣の改行は残し、その前の空白も残します。
つなぐ所は、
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
物理行を結ぶコメント領域は、元の配置を保ちます。
セミコロンの保護は、後述の行をつなぐ判定に従います。

[fixture: multi-line-statements/accessibility-trivia-continuations]
[fixture: timeline/multi-line-statements/directive-star-interior-moved]

`title` より後ろの行で始まり、改行を残す title は、
アクセシビリティの title と同じく、その行と前のコメント行を 1 段深くします。
コメント行の後ろの event の本文も同じです。
その字下げは本文の先頭の空白で、
描画には現れません（詳しくは
[確かめ方と、Db を変える整形](./printed-form.ja.md#確かめ方とdb-を変える整形)
を参照）。
そのような event の本文は、前に書かれた空白とタブを除いて印字します。
行がどう書かれていても、字下げが同じになるようにするためです。
本文がディレクティブで始まる場合も同じです。
宣言された `white-space` が本文に届く場合も、同じです。
mermaid.js は event を語ごとに描き、行の両端の空白は描かないからです。
宣言された `white-space` が届く title と、行が `#` で始まる title は、
字下げが描画に現れるので、行を書かれたままにします。
空白だけの title と event も書かれたままにします。
字下げするテキストがないからです。
section も行を書かれたままにします。
mermaid.js は section の名前を比べるので、字下げすると別の名前になります。

[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept]
[fixture: multi-line-statements/comment-line-inside-indented]
[fixture: multi-line-statements/directive-inside-title-indented]
[fixture: multi-line-statements/comment-before-whitespace-event-kept]
[fixture: multi-line-statements/comment-with-semicolon-inside-title-indented]
[fixture: multi-line-statements/comment-line-before-indented-event]
[fixture: multi-line-statements/comment-line-before-directive-event-indented]
[fixture: multi-line-statements/comment-line-before-event-white-space-indented]
[fixture: multi-line-statements/comment-line-inside-title-white-space-kept]
[fixture: multi-line-statements/comment-line-inside-title-whitespace-kept]
[test: a comment beside a separator: a timeline title after a comment line is indented once]
[test: a comment beside a separator: a timeline title on a later line than its keyword is joined to it]
[test: a comment beside a separator: a timeline title that starts with a directive on a later line is indented once]
[fixture: titles-and-sections/title-comment-line-before-hash-kept]
[fixture: titles-and-sections/title-comment-line-before-line-start-hash-kept]
[fixture: titles-and-sections/title-comment-line-before-hash-at-end-of-text-kept]

event の `:` の後ろの隙間は、行をつなぐと、
行の規則が無視する `;` が変わる所では、改行でも U+2028 でもコメント行でも、
書かれたまま残します。
`mystyle :` と次の行の `x:#y;#z` は、period `mystyle ` と event `x:#y;#z` で、
mermaid.js は `x:&y;#z` と描きます。
間に U+2028 かコメント行があっても同じです。
1 行にした `mystyle : x:#y;#z` は、`style` と、その後ろの `:`、
それに空白なしで続く `#`、その後ろの `;` を持つので、
行の規則がその `;` を無視し、event を `x:#y#z` と描きます。
つないだ行は、対象にする版のうちいくつかで、
別のテキストを描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept]
[test: timeline: U+2028 between the colon of an event and its text that holds a semicolon]
[test: timeline: a comment line between the colon of an event and its text that holds a semicolon]

event の `:` の後ろで指令の前の event のテキストである空白を除くと、
mermaid.js は変更後の形を拒否します。
そのため event は `:` の行に、その空白と、後ろの指令とともに印字します。
指令だけの event 行の字下げは、`:` の区切り文字より後ろのテキストです。
それを除くと、指令の除去後に event のテキストがなくなり、
mermaid.js が拒否するので、その空白を残します。

[corpus fixture: timeline/lex-event-line-feed-directive-line]
[corpus fixture: timeline/lex-event-line-feed-directive-line-unindented]

[fixture: multi-line-statements/directive-line-after-the-colon-is-the-text]

アクセシビリティの文では、改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、最後の行を `;` が終える場合は、
その改行を残します。
それ以外の改行は、`;` を含む文でも通常どおりつなぎます。
アクセシビリティのテキストの `;` は文字なので、行の規則が変わらなければ、
改行をつなげます。
Prettier は、キーの `:` の後ろに空白 1 つを置きます。
行をつなぐときも、この空白 1 つの形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
title、section、period、event は、改行が残る場合、書かれたままにします。
ただし、キーワードより後の行にある title と、コメント行の後の event は、
上で述べたとおり字下げします。
[1 行 1 文](#1-行-1-文)を参照してください。

[fixture: multi-line-statements/semicolon-joining-changes-kept]

`;` があるだけでは、行をつなぐ妨げにはなりません。

[fixture: multi-line-statements/text-on-next-line-with-semicolon-joined]

入力
([multi-line-statements/value-on-next-line-joined-input.mmd](../tests/fixtures/timeline/multi-line-statements/value-on-next-line-joined-input.mmd)):

```mmd
timeline
title
T
section
S
accTitle:
T
a :
e
b : f :
g
```

出力
([multi-line-statements/value-on-next-line-joined-output.mmd](../tests/fixtures/timeline/multi-line-statements/value-on-next-line-joined-output.mmd)):

```mmd
timeline
  title T
  section S
    accTitle: T
    a : e
    b : f : g
```

入力
([multi-line-statements/comment-line-inside-indented-input.mmd](../tests/fixtures/timeline/multi-line-statements/comment-line-inside-indented-input.mmd)):

```mmd
timeline
title
%% c
T
accTitle:
%% d
T
a :
%% e
  f
```

出力
([multi-line-statements/comment-line-inside-indented-output.mmd](../tests/fixtures/timeline/multi-line-statements/comment-line-inside-indented-output.mmd)):

```mmd
timeline
  title
    %% c
    T
  accTitle:
    %% d
    T
  a :
    %% e
    f
```

### 複数行の値

`accDescr` ブロックの行と `}` の置き方は、共通の節に従います。
詳しくは [説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
を参照してください。
置き換えるのは、LF の直後の ASCII の空白とタブだけです。
Db の設定処理はこの字下げを捨てるので、section の中でも、
テキストをブロックの内側にそろえられます。

[fixture: multi-line-values/description-block-lines-kept]
[fixture: indentation/description-block-under-a-section]

これらの行にも設定した字下げを使います。

[fixture: multi-line-values/description-four-spaces]
[fixture: multi-line-values/description-tabs]
[fixture: multi-line-values/description-zero-width]

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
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
詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
方向を持つ timeline で、そうしたコメント行が、見出しの行の文か、
その中の説明ブロックが終わる行の文をつなぐときは、
それらの文のブロックはすべて書かれたまま残るので、
そうした `}` の前のものも残ります。
詳しくは [ヘッダーと方向](#ヘッダーと方向) を参照してください。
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
規則 1 は、テキストの行の間の改行を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
最後のテキスト行の行末の空白とタブは、閉じ括弧が自分の行にあるときは落とし、
同じ行で閉じ括弧が続くときは空白 1 つで印字します。
開始行のテキストはその行に残し、テキスト内の空行も空行のまま残します。

[test: accessibility blocks: a timeline block on the header line that a comment line joins before the brace]
[test: accessibility blocks: a timeline block on a header line without a direction that a comment line joins before the brace]
[test: accessibility blocks: a timeline block on its own line after a direction that a comment line joins before the brace]
[test: accessibility blocks: timeline runs before an ignored semicolon that text follows]
[test: accessibility blocks: timeline runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: timeline runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: timeline no-break space before a comment line stays]
[test: accessibility blocks: timeline no-break space before a directive line after text stays]
[test: accessibility blocks: timeline no-break space in a block printed with the colon is left out]
[test: accessibility blocks: timeline no-break space on the line of the brace before a comment line]
[fixture: timeline/multi-line-values/block-run-before-ignored-semicolon]
[fixture: timeline/multi-line-values/blank-lines-at-the-ends-dropped]
[fixture: timeline/multi-line-values/blank-line-run-collapsed]
[fixture: multi-line-values/description-line-ending-whitespace]
[fixture: multi-line-values/block-trailing-whitespace]
[fixture: multi-line-values/block-trailing-whitespace-closer-on-the-text-line]
[fixture: multi-line-values/block-trailing-tab]
[fixture: multi-line-values/block-trailing-before-comment-line]
[fixture: multi-line-values/block-trailing-before-directive-line]
[fixture: multi-line-values/block-trailing-before-closed-directive]
[fixture: multi-line-values/block-trailing-semicolon]
[fixture: multi-line-values/block-trailing-text-on-brace-line]
[test: accessibility blocks: timeline no-break-space-at-line-ends]
[test: accessibility blocks: timeline line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: timeline line-separator-after-the-opening-brace]
[test: accessibility blocks: timeline whitespace-before-line-separators-kept]
[test: accessibility blocks: timeline whitespace-at-the-end-of-the-text]
[test: accessibility blocks: timeline line joined by a comment line keeps its spaces]
[test: accessibility blocks: timeline line joined by a comment line before the brace]

ブロック内の `#` コメントはテキストなので、同じ字下げを使います。
`%%` のコメント行もテキストにそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、`%%` のコメント行を、
その周りの説明のテキスト行と同じ段に置きます。
Prettier がコメント行をその周りの行と同じ段に印字する形です。

[fixture: multi-line-values/comment-line-inside-block-kept]
[fixture: multi-line-values/description-percent-comment-line]

指令は、内部の字下げも含め、内容全体を書かれたまま残します。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。

[fixture: multi-line-values/description-directive-lines]
[fixture: timeline/multi-line-values/directive-star-interior-moved]

コメントか指令だけのブロックも同じ字下げを使い、
閉じる括弧は `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
このコメント行や指令行を開始行より 1 段深く置き、
閉じる括弧を開始行と同じ段に置きます。
Prettier がブロック内の行と閉じる行を印字する形です。

[fixture: multi-line-values/description-comment-only-lines]
[fixture: multi-line-values/description-directive-only-lines]

テキスト行の中の U+2028 と U+2029 は書かれたまま残します。

[corpus fixture: timeline/lex-acc-descr-block-line-separator-inside]

[test: U+2028 inside a description line]
[test: U+2029 inside a description line]

入力
([multi-line-values/description-block-lines-kept-input.mmd](../tests/fixtures/timeline/multi-line-values/description-block-lines-kept-input.mmd)):

```mmd
timeline
accDescr {
  a
    b
}
```

出力
([multi-line-values/description-block-lines-kept-output.mmd](../tests/fixtures/timeline/multi-line-values/description-block-lines-kept-output.mmd)):

```mmd
timeline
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
[fixture: multi-line-values/brace-on-a-later-line-comment-only]
[fixture: multi-line-values/brace-on-a-later-line-directive-only]
[fixture: multi-line-values/brace-on-a-later-line-comment-inside-only]
[fixture: multi-line-values/brace-on-the-next-line]
[fixture: multi-line-values/brace-after-a-directive]

### トークンの間の空白

1 行の説明ブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: whitespace-between-tokens/description-block-braces]

テキストが複数行にわたる説明ブロックは、波括弧をそれぞれ単独の行に置きます。
`accDescr {   a` と `b   }` は、`accDescr {`、`a`、`b`、
`}` の 4 行に印字します（詳しくは
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)を参照）。
波括弧を書かれた位置に残すブロックでは、
波括弧とその行のテキストの間に空白が書かれていれば空白 1 つを印字し、
書かれていなければテキストを波括弧に接したままにします。

[fixture: whitespace-between-tokens/description-block-text-on-brace-lines]

[fixture:
whitespace-between-tokens/description-block-text-on-kept-brace-lines]

[fixture: whitespace-between-tokens/description-block-text-on-brace-lines-directive]

[fixture: whitespace-between-tokens/description-block-text-on-brace-lines-semicolon]

[test: timeline: U+2028 after the opening brace of a description block]

[test: timeline: U+2029 after the opening brace of a description block]

[test: timeline: a no-break space beside the braces of a description block]

[test: timeline: a tab beside the braces of a description block]

ヘッダーの行末の空白は落とします。
Prettier は、行末に空白とタブを置かずに印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
この空白とタブを落とす形を与えます。
[radar](./radar.ja.md#trailing-whitespace) と
[architecture](./architecture.ja.md#trailing-whitespace)も、
ヘッダーの後ろの空白を落とします。

[fixture: whitespace-between-tokens/trailing-whitespace-after-header]

値は整形しません。
[period と event](#period-と-event)と
[title と section](#title-と-section)を参照してください。

入力
([whitespace-between-tokens/description-block-braces-input.mmd](../tests/fixtures/timeline/whitespace-between-tokens/description-block-braces-input.mmd)):

```mmd
timeline
accDescr  {  d  }
accDescr{e}
accDescr {f}
```

出力
([whitespace-between-tokens/description-block-braces-output.mmd](../tests/fixtures/timeline/whitespace-between-tokens/description-block-braces-output.mmd)):

```mmd
timeline
  accDescr: d
  accDescr: e
  accDescr: f
```

### コメント

コメントは、単位が始まる所の `#`、`%%`、`%` で始まり、行末まで続きます。
単独の行にあるコメントは、後ろの文と同じ段に置き、
テキストと印は書かれたままです。
`section` の前のコメントはその段に、
period の前のコメントは period の段に置きます。
テキストの末尾にあるときは、最後の文の段に置きます。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中のコメント行をそう印字するためです。

[fixture: comments/lines-at-statement-level] [fixture: comments/text-kept]
[fixture: comments/single-percent-kept] [fixture: comments/bare-percent-lines]
[fixture: comments/levels-around-sections]

ヘッダーの前のコメント行は 1 列目に置き、ヘッダーより前の行は、
書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
テキストの末尾にあるものは自分の行に残して、改行を足します。
改行は[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier はテキストを改行 1 つで終えます。

[fixture: comments/before-header] [fixture: comments/last-in-body]

ヘッダーや方向の後ろ、アクセシビリティブロックの `}` の後ろ、
period の後ろのコメントは、その行に残します。
`title` か `section` の語だけの後ろを除き、
空白が書かれていれば空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。
ヘッダーの方向に接するコメントは、間にディレクティブがあるときも、
接したままにします。
10.9.8 と 11.7.0 は方向を period のテキストとして読むので、
`%%` の前に空白を置くと、
その版の描くテキストが変わるためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
period の後ろの `#` の前の空白とタブは period の一部ですが、
空白 1 つにします（[period と event](#period-と-event)を参照）。
ヘッダーの行で U+2028 か U+2029 に続くコメントはコメント行です。
ヘッダーに方向がなければ、その文字を改行として印字します。
方向があるヘッダーの行は、10.9.8 と 11.7.0 が period として読むので、
文字を残し、
行を書かれたまま残します（詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。

[test: timeline: a header that a comment line after U+2028 joins to a period]
[test: a comment beside a separator: the header line of a timeline with a direction keeps it]
[fixture: comments/after-header] [fixture: comments/after-header-glued]
[fixture: comments/after-header-percent] [fixture: comments/after-period]
[fixture: comments/after-description-block]
[fixture: comments/after-statement-under-a-section]
[fixture: comments/after-direction-kept]
[fixture: comments/after-direction-and-directive-kept]
[fixture: comments/after-direction-and-open-directive-kept]

`title` か `section` の語だけの period (大文字小文字は問いません)
に接するコメントは、間にディレクティブがあっても、接したままにします。
そこに空白を置くと、語がキーワードになり、
コメントが題かセクションのテキストになるためです。
`title%%{x}%%#c` の `title` は period で `#c` はコメントですが、
`title%%{x}%% #c` は `#c` という題です（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: comments/after-title-word-period-kept]
[fixture: comments/after-title-word-period-directive-kept]
[fixture: comments/after-section-word-period-kept]
[fixture: comments/after-section-word-period-two-directives-kept]
[fixture: comments/header-title-word-period-kept]
[fixture: comments/title-word-period-before-event-kept]
[fixture: comments/title-word-period-at-end-kept]
[fixture: comments/after-description-block-title-word-period-kept]

同じ行で `%%` のコメントが続く説明ブロックは、ブロックのまま残します。

[fixture: comments/block-then-percent-comment-kept]

title、section、event、アクセシビリティのテキストの中の `#` と `%%` は、
コメントではなくテキストの文字で、一緒に残します。

[fixture: comments/hash-and-percent-in-texts-kept]

入力
([comments/after-period-input.mmd](../tests/fixtures/timeline/comments/after-period-input.mmd)):

```mmd
timeline
a # c
b  #d
e# f
```

出力
([comments/after-period-output.mmd](../tests/fixtures/timeline/comments/after-period-output.mmd)):

```mmd
timeline
  a # c
  b #d
  e # f
```

入力
([comments/after-header-input.mmd](../tests/fixtures/timeline/comments/after-header-input.mmd)):

```mmd
timeline # c
title T
```

出力
([comments/after-header-output.mmd](../tests/fixtures/timeline/comments/after-header-output.mmd)):

```mmd
timeline # c
  title T
```

入力
([comments/bare-percent-lines-input.mmd](../tests/fixtures/timeline/comments/bare-percent-lines-input.mmd)):

```mmd
timeline
%%
   %%
title T
```

出力
([comments/bare-percent-lines-output.mmd](../tests/fixtures/timeline/comments/bare-percent-lines-output.mmd)):

```mmd
timeline
  %%
  %%
  title T
```

### 指令

単独の行にある指令は、後ろの文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ印字行の中では、flowchart と同じく、
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
例外は [title と section](#title-と-section) を参照してください。

[fixture: directives/kept] [fixture: directives/levels-around-sections]
[fixture: directives/before-header]
[fixture: directives/after-header-on-same-line]
[fixture: directives/after-header-touching-spaced]
[fixture: directives/whitespace-on-both-sides-collapsed]
[fixture: directives/statement-after-directive-line]

ヘッダーの行に残る `title` や説明ブロックと、
その前のディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: directives/before-header-line-description-block-spaced]
[fixture: directives/before-header-line-title-spaced]

印字した行の最後の単位の後ろのディレクティブは、その単位に接している場合も、
前に空白 1 つを置いて印字します。
ただし、
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
が挙げる所は除きます。
`2020 : a%%{x}%%` は `2020 : a %%{x}%%` と印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの空白を与えます。
Prettier は、行の中で何かの後ろに続くブロックコメントの前に、
空白を 1 つ置くからです（`x = 1;/* c */` は `x = 1; /* c */` と印字されます）。

[fixture: directives/line-end-touching-spaced]

元は同じ行にあった単位を別の行へ分けるときは、
間のディレクティブを次の単位に付けます。
右側の接触・分離は保ち、左側の接触は切れます。
ただし、元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
指令の前にある、空でない 1 行の説明ブロックは、
[規則 3](./printed-form.md#3-a-spelling)によってコロンの形にします。
この規則は、固定された mermaid.js の例で、
ほかのどの形よりも 2 倍以上使われる綴りを選びます。
例はコロンの形を 3 回使い、1 行のブロックは使っていません。
数え方は、
[1 行の説明ブロック](./compatibility.md#a-description-block-on-one-line)
を参照してください。

[fixture: timeline/directives/whitespace-on-both-sides-collapsed]

文の単位の間の指令は元の隙間に残し、[指令](#指令)のとおりに置き、
イベントの後で次のコロンの前の指令には、
2 つのものの間のコメントの前の空白とタブに、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えるように、
その前に空白 1 つを置きます。
構造部分の続きの列は[複数行の文](#複数行の文)に従います。
値の中の指令は、そのテキストの一部です。

[fixture: directives/between-units] [fixture: directives/inside-values-kept]
[fixture: directives/over-lines-kept]

イベントの `:` とそのテキストの間にディレクティブがあるときは、
`:` の後のほかの隙間と同じに、ディレクティブの両側に空白を 1 つずつ置きます。
`b : %%{init: {}}%%e` は `b : %%{init: {}}%% e` と印字します。
イベントのテキストは、足した空白を読みます。
その空白は Db にあり、
図には描かれません（詳しくは
[同じに描かれるキーワードの後のテキスト](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
を参照）。

[fixture: directives/event-directive-touching-text-space-added]
[fixture: directives/event-directive-and-tab-after-touching-colon-space-added]
[fixture: directives/event-two-directives-touching-text-space-added]
[fixture: directives/later-event-directive-touching-text-space-added]
[fixture: directives/continuation-event-directive-touching-text-space-added]
[fixture: directives/first-event-directive-touching-text-before-continuation-space-added]

閉じていない指令は、その行に乗るテキストとともに書かれたまま残します。
ただし、語の引数の後に取る行末の空白は落とします。
語の文字で始まる引数は、次の行にあってもその語で終わり、
指令はその後ろの空白を改行ごと取り込みます。
そのため、その後ろのテキストは指令の行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`%%{x`、`y`、`section S` では、セクション `S` が残ります。
`%%{init: {` のようにそれ以外の引数は、次の U+2028 か U+2029 まで続き、
指令はその文字を空白として取り込むので、その後ろのテキストは指令の行に乗ります。
それがなければ、引数はテキストの終わりまで続き、
指令はテキストの残りを取り込みます。
U+2028 か U+2029 が切る指令は例外で、
その前の空白と行末の空白は
[改行かセミコロンを含むディレクティブ](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)
のとおりに印字します。

[fixture: directives/unclosed-at-end-of-text-kept]
[fixture: directives/unclosed-after-statement-kept]
[fixture: directives/unclosed-takes-the-next-word]
[test: timeline: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: timeline: U+2029 after the free-text argument of a directive that is not closed, before two lines]

入力
([directives/levels-around-sections-input.mmd](../tests/fixtures/timeline/directives/levels-around-sections-input.mmd)):

```mmd
timeline
%%{init: {}}%%
section S
%%{init: {}}%%
a : e
%%{init: {}}%%
section T
```

出力
([directives/levels-around-sections-output.mmd](../tests/fixtures/timeline/directives/levels-around-sections-output.mmd)):

```mmd
timeline
  %%{init: {}}%%
  section S
    %%{init: {}}%%
    a : e
  %%{init: {}}%%
  section T
```

入力
([directives/between-units-input.mmd](../tests/fixtures/timeline/directives/between-units-input.mmd)):

```mmd
timeline
a %%{init: {}}%%: e
b:%%{init: {}}%% e
c : e%%{init: {}}%%: f
```

出力
([directives/between-units-output.mmd](../tests/fixtures/timeline/directives/between-units-output.mmd)):

```mmd
timeline
  a %%{init: {}}%%: e
  b : %%{init: {}}%% e
  c : e %%{init: {}}%%: f
```

### フロントマターの YAML

`---` の行の間の YAML は、ほかの場所の YAML と同じく、
Prettier の YAML 整形で整えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。

[fixture: frontmatter-yaml/formatted]
[fixture: frontmatter-yaml/closing-delimiter-whitespace]

Prettier が読めない YAML は、書かれたまま残します。

[fixture: frontmatter-yaml/malformed-kept]

Prettier は整形するテキストのコメントを消さないので、
フロントマターとヘッダーの間のコメント行は残します。

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

フロントマターの `title` は Db の timeline の title ではなく、
それについて何も足さず、取り除きません。

[fixture: frontmatter-yaml/title-is-not-the-title]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/timeline/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:   {theme:  dark}
---
timeline
title T
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/timeline/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { theme: dark }
---
timeline
  title T
```

入力
([frontmatter-yaml/title-is-not-the-title-input.mmd](../tests/fixtures/timeline/frontmatter-yaml/title-is-not-the-title-input.mmd)):

```mmd
---
title: T
---
timeline
a : e
```

出力
([frontmatter-yaml/title-is-not-the-title-output.mmd](../tests/fixtures/timeline/frontmatter-yaml/title-is-not-the-title-output.mmd)):

```mmd
---
title: T
---
timeline
  a : e
```

### 行区切り文字

U+2028 と U+2029 は、timeline の単位の間では空白で、テキストの中では文字です。
文の間では、ほかの空白と同じく改行として扱い、文を自分の行に移します。
ただし、
[`;` を含む行](./compatibility.ja.md#-を含む行)のように文が 1 行に残る所では、
2 つの文の間の隙間を空白 1 つとして印字し、
空白にすると行の規則が無視する `;` が変わる所と、ディレクティブを含む所では、
書かれたまま残します。
書かれたまま印字する行では、隙間もそのまま残します。
`accDescr {style:#x;}` の後に U+2028 と `section s` が続く行は、
書かれたまま残ります。
U+2028 か U+2029 の後のコメント行は、その行を次の行とつなぐことがあり、
文字が残る所では、その行は書かれたまま残します（詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。
方向を持つヘッダーの行は例外で、文はその位置に残り、
U+2028 と U+2029 もそこに書かれたまま残します（詳しくは、
[ヘッダーと方向](#ヘッダーと方向)を参照）。

[test: timeline: U+2028 between statements on lines of their own]
[test: timeline: U+2028 between statements of a line that holds a `;`]
[test: timeline: U+2028 between statements where a space would change the ignored `;`]
[test: timeline: U+2028 between statements after a directive on a line that holds a `;`]
[test: timeline: U+2028 between statements of a line that a comment line joins to the next]
[test: timeline: U+2028 between statements of a line printed as written]
[test: timeline: U+2028 between statements on the line of a header with a direction]
[test: timeline: U+2029 between statements of a line that holds a `;`]

文の中の隙間にあるものは、[行区切り](./sequence.ja.md#行区切り)が、
空白とタブと同じに印字する所を除いて、書かれたまま印字し、テキストも同じです。
period、event、title、section の名前、アクセシビリティのテキストは、
それを残します。
例は文字列で書き、`\u2028` は U+2028、`\n` は改行です。

[test: U+2028 between the header and a statement]
[test: U+2028 between the header and a period]
[test: U+2028 between a description block and a period]
[test: U+2028 inside a period] [test: U+2028 before the colon of an event]
[test: U+2028 inside an event]
[test: U+2028 before the second colon of an event]
[test: U+2028 after the colon of an event] [test: U+2028 after a title keyword]
[test: U+2029 inside a title] [test: U+2028 at the end of a section name]
[test: U+2028 after the colon of an accessibility title]
[test: U+2028 between the header and a direction]

タイトルの末尾と行の最後の event の末尾では、
U+2028 と U+2029 は空白やタブではなくテキストの文字なので、
その後の空白はテキスト末尾のほかの空白とタブと一緒に除きます。
その前の空白は、テキストの中の空白の連なりです。
event の連なりは空白 1 つにし（[period と event](#period-と-event) を参照）、
タイトルの連なりは残します。
除くと、アクセシビリティのテキストが変わるためです。
Prettier は、行末の空白とタブを落とします。
U+2028 と U+2029 の後ろでも、
[テキスト末尾の空白の例外](./compatibility.ja.md#同じに描かれるキーワードの後のテキスト)
の範囲で、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。

[test: U+2029 and spaces at the end of a timeline title]
[test: U+2028 and spaces at the end of a timeline title]
[test: U+2028 at the end of the last event of a line after one space of a run]
[test: U+2029 at the end of the last event of a line after one space of a run]

U+2028 か U+2029 の後のコメント行は、次の行をその行につなぎます。
period、event、title、section、`accTitle` などのテキストがその文字を持つときは、
そのテキストを書かれたままにして、文はほかの文と同じく印字します。
それ以外で文字が残るとき、
たとえばヘッダーと同じ行で始まる description block の `}` の後で、
period の前にあるときは、
行は最後まで書かれたまま残ります（詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。
そのブロックの後では、この文字の代わりに改行か空白を置くと、
コメント行の後の文が独立した行になります。
対象にする版の一部は、ヘッダーの行の方向より後ろを period の文字として読むので、
そうすると別の図を描きます（詳しくは、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[test: a line separator and a comment line after the closing brace of a description block that starts on the line of the timeline header, before a period]
[test: timeline: an event that a comment after U+2028 joins to the next event line]

ピリオドの中で、U+2028 か U+2029 に続くコメント行の後のディレクティブは、
コメント行が次の行をその行につなぐので、イベントの行にあります。
印字はディレクティブの前に空白を足さないので、
行頭に書かれたディレクティブはそこにとどまり、前に空白が書かれていれば、
ほかのテキストと同じく空白 1 つにします。
ディレクティブは、文のほかの行の字下げでは印字しません。
ディレクティブはイベントの行の中にあり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は行の中のテキストを保ちます。
Prettier もテキストの中を字下げしません。
コメント行の後に空白だけの行があるときは、
その後のディレクティブの行はイベントの行にはないので、
そこのディレクティブの行として字下げします。

[test: timeline: an event that a comment after U+2028 joins to a line of whitespace and a directive line, with an event after it]

[test: timeline: an event that a comment after U+2028 joins to a directive line, with an event after it]
[test: timeline: an event that a comment alone after U+2028 joins to a directive line, with an event after it]
[test: timeline: an event that a comment after U+2028 joins to an indented directive line, with an event after it]
[test: timeline: an event that U+2028 ends before an indented directive line, with an event after it]
[test: timeline: an event that a comment after U+2028 joins to a directive line, with a period after it]
[test: timeline: an event that a comment after U+2029 joins to a directive line, with an event after it]
[test: timeline: an event that a comment after U+2028 joins to a comment line and a directive line, with an event after it]
[test: timeline: an event that a comment after U+2029 joins to a comment line and a directive line, with an event after it]
[test: timeline: an event that a comment after U+2028 joins to a directive that is not closed, with an event after it]
[test: timeline: an event with an ignored semicolon that a comment after U+2028 joins to a directive line, with an event after it]
[test: timeline: an event that a comment after U+2028 joins to a directive line at the end of the text]
[test: timeline: an event that a comment after U+2028 joins to an empty line and a directive line, with an event after it]

mermaid.js は `#` か `%` で始まるコメント行を次の改行まで読むので、
U+2028 と U+2029 はその行を終えません。
その文字の後ろのディレクティブと `%%` コメントは、
mermaid.js がその行を読む前に取り除くので、改行の後の行と同じに印字します。
ディレクティブとコメントの間は、書かれた形に空白があれば空白 1 つにし、
なければ空白を置きません。
Prettier は `/*x*/  // c` を `/*x*/ // c` と印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブとコメントの間に書かれていた空白（空白、タブ、
U+2028 と U+2029 以外の空白文字）を空白 1 つにする形を与えます。
Prettier は、no-break space、フォームフィード、垂直タブ、U+3000、U+FEFF、
U+1680、U+202F、U+205F、U+2000 から U+200A のすべても、
`/*x*/` と `// c` の間では、
JavaScript のどのパーサーでも空白 1 つに印字します（スタイルシートの言語は、
その多くを拒否します）。
印字した文を、対象の版はすべて同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
空行を挟まずに次の行から 2 つのコメント行が続くときは、
行を書かれたまま残します。
行を分けると図が変わるため、行を書かれたまま残します。
`# c`、U+2028、`%%{x}%%`、空白 2 つ、`%% c`、その後ろのコメント行 2 つを、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
のとおり、それぞれ自分の行に印字した形は、
対象にするどの版でも異なる図になります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: timeline: a hash comment line, U+2028, a directive, two spaces, a comment, and two comment lines after it]
[test: timeline: a hash comment line, U+2028, a directive, two spaces, and a comment]
[test: timeline: a percent comment line, U+2028, a directive, two spaces, and a comment]
[test: timeline: a hash comment line, U+2028, a directive touching a comment]
[test: timeline: a percent comment line, U+2028, a directive, a tab, and a comment]
[test: timeline: a hash comment line, U+2029, a directive, two spaces, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, a no-break space, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+3000, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, a form feed, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, a vertical tab, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+FEFF, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2002, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, two no-break spaces, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, a space and a no-break space, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2000, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2001, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2003, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2004, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2005, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2006, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2007, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2008, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+2009, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+200A, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+1680, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+202F, and a comment]
[test: timeline: a hash comment line, U+2028, a directive, U+205F, and a comment]

### 空白文字

U+00A0、U+3000、U+FEFF は、字句解析器にとって空白です。
`title` の後ろや event の `:` の後ろのように、規則が空白 1 文字を読む所では、
列のために書かれたまま残す行の部分の外なら（詳しくは
[period と event](#period-と-event)）、その代わりに空白を印字します。
字句解析器は、event の `:` の後ろの区切りを 1 文字だけ読み、
event のテキストには入れないので、ASCII の空白に置き換えても Db は変わりません。
Prettier は、この種類の `:` の後ろに空白 1 つを置き、
区切りが空白かタブのときは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
この形を与えます。
文の間と文の前では落とします。
テキストの中と、period の `:` の前の空白では、テキストの文字なので残します。
例は文字列で書き、`\u00a0` は U+00A0、`\u3000` は U+3000、
`\ufeff` は U+FEFF です。

[corpus fixture: timeline/lex-event-separator-no-break-space]

[test: U+00A0 as the separator after a title keyword]
[test: U+00A0 as the separator after the colon of an event]
[test: U+00A0 after the separator of an event]
[test: U+00A0 before the colon of a period]
[test: U+00A0 at the end of an event]
[test: U+00A0 between the header and a direction]
[test: U+00A0 after a description block]
[test: U+3000 in the indentation before a period]
[test: U+3000 between two events] [test: U+FEFF between statements]
[test: U+00A0 inside a section name]
