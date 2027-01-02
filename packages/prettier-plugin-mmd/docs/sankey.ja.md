# sankey の整形規則

英語版: [sankey.md](./sankey.md)

prettier-plugin-mmd が sankey 図をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
sankey は CSV の形の記録の並びなので規則は少なく、その規則も狭いものです。
mermaid.js は、タブ、ASCII 外の文字、引用符の隣の空白を拒否します。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### インデント

ヘッダー、記録、コメント行、指令の行は、ヘッダーより前の行は、
書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
`useTabs` と `tabWidth` の指定に関わらず、すべて 1 列目に置きます。
1 列目のヘッダーは、字下げしたヘッダーより見つけやすくなります。
sankey は CSV の形の記録の並びで、その行のうち 2 種類は字下げできません。
mermaid.js は引用符の前の空白を拒否するので、
文字列で始まる記録は字下げできません。
指令だけの行は、指令を取り除くと空白だけの行になり、
それはコンマのない欄として拒否されます（diagrams/sankey.md、
「文字」と「図と記録」）。
タブはどこでも拒否されるので、ほかの行をタブで字下げすることもできません。

[fixture: indentation/header-and-records-at-the-first-column]
[fixture: indentation/quoted-first-record-at-the-first-column]
[fixture: indentation/written-indentation-dropped]
[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

コメント行の字下げは Db に入りません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
コメント行を周りの行と同じ段に置きます。
Prettier がブロックの中の行を印字する形で、
コメント行はレコードと同じ 1 列目に立ちます。
指令の行はどの場合も 1 列目です。

[fixture: indentation/comment-lines-at-the-first-column]
[fixture: indentation/directive-lines-at-the-first-column]

入力
([indentation/header-and-records-at-the-first-column-input.mmd](../tests/fixtures/sankey/indentation/header-and-records-at-the-first-column-input.mmd)):

```mmd
  sankey-beta
   a,b,1
  c,d,2
```

出力
([indentation/header-and-records-at-the-first-column-output.mmd](../tests/fixtures/sankey/indentation/header-and-records-at-the-first-column-output.mmd)):

```mmd
sankey-beta
a,b,1
c,d,2
```

入力
([indentation/quoted-first-record-at-the-first-column-input.mmd](../tests/fixtures/sankey/indentation/quoted-first-record-at-the-first-column-input.mmd)):

```mmd
sankey
"a,b",c,1
   d,e,2
```

出力
([indentation/quoted-first-record-at-the-first-column-output.mmd](../tests/fixtures/sankey/indentation/quoted-first-record-at-the-first-column-output.mmd)):

```mmd
sankey
"a,b",c,1
d,e,2
```

### コンマ

引用符のない欄は、両端の空白を除いて読まれます。
そのため、コンマの周りの空白をどこに置いても Db は同じです（行の規則が読む行の、
`:` と後の `#` の間を除く）。
コンマは両側の欄に接し、周りの空白は落とします。
リンクの元と先の欄の中の空白は残します。
ノードの名前の一部だからです。
名前が空白の連なりだけ違う 2 つの元は 2 つのノードです。
連なりを空白 1 つにすると、1 つのノードになります。
対象にするどの版も、
描くノードが 1 つ減ります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: commas/spaces-around-commas-dropped]
[fixture: commas/space-after-comma-dropped]
[fixture: commas/spaces-inside-fields-kept]
[fixture: commas/names-differing-by-a-run-kept]

コンマの隣には空白を置かないので、
コンマの隣の指令はコンマに接します（[指令](#指令)を参照）。
空白だけの欄は空白 1 つにします。
`a,   %%{init: {}}%%,1` は `a, %%{init: {}}%%,1` になります。

[fixture: directives/next-to-commas]

mermaid.js は引用符の隣の空白を拒否するので、文字列はコンマに接します。
文字列の後のコンマの後の空白は、次の欄の空白として読まれるので、落とします。

[fixture: commas/quoted-fields-touch-commas]

空白だけの欄は、テキストが空の欄です。
空の欄は拒否されるので、空白 1 つにして印字します。
空白の数は Db に入らず、1 つが欄を保つ最小だからです。
空白だけの値が別の記録の前にあるときは、その空白で行が終わります。
空白のある形を読む対象の版はどれも、その空白を除いた形を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: commas/spaces-only-field-is-one-space]
[fixture: commas/spaces-only-value-before-another-record]
[fixture: commas/spaces-only-value-then-comment-line]
[fixture: blank-lines/after-a-value-of-spaces-only]

記録の末尾の空白は落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)の「行の終わり」の行が、
この空白とタブを除きます。
Prettier は JavaScript で、
`a = 1;   \nc = 2;  \n` を `a = 1;\nc = 2;\n` と印字します。

[fixture: commas/trailing-whitespace-dropped]

`;` は欄の文字です。
mermaid.js の行の規則は、`style` か `classDef` と、その後ろの `:`、
さらに後ろの `#`、その後ろの `;` を含む行で、
`:` と `#` の間に空白がないときだけ、行の最後の `;` を無視します。
そのため、そのような行の `:` とその後の `#` の間の空白は、
コンマの周りにあっても、あるかないかを保ち、あるところは空白 1 つにします。
規則が問うのは空白があるかどうかで、いくつあるかではないからです。
コンマがすでに欄の境界を示すので、余白を広げても後続の欄が遠ざかるだけです。
行のそれ以外の空白は、どの `;` が無視されるかを変えません。

[fixture: commas/style-line-colon-and-hash-in-two-fields-kept]
[fixture: commas/style-line-colon-and-hash-touching-kept]
[fixture: commas/style-line-spaces-between-colon-and-hash-become-one]
[fixture: commas/semicolon-fields] [fixture: commas/style-line]
[fixture: commas/style-line-in-another-field]

行の最後の `;` を規則が無視しているときは、その `;` を残します。
落とすと行の最後の `;` が別の `;` になり、
`style:#x,b;c,1;` の右は `b;c` ですが、`style:#x,b;c,1` の右は `bc` だからです。

[fixture: commas/ignored-semicolon-at-the-end-kept]

隣り合う 2 つの `;` の一方を規則が無視するときは、両方とも残し、
行はほかの行と同じように整形します。
`a , style:#x , 1;;` は `a,style:#x,1;;` と印字します。

[fixture: commas/semicolons-next-to-each-other-formatted]

入力
([commas/spaces-around-commas-dropped-input.mmd](../tests/fixtures/sankey/commas/spaces-around-commas-dropped-input.mmd)):

```mmd
sankey
a , b , 1
c  ,  d  ,  2
```

出力
([commas/spaces-around-commas-dropped-output.mmd](../tests/fixtures/sankey/commas/spaces-around-commas-dropped-output.mmd)):

```mmd
sankey
a,b,1
c,d,2
```

入力
([commas/quoted-fields-touch-commas-input.mmd](../tests/fixtures/sankey/commas/quoted-fields-touch-commas-input.mmd)):

```mmd
sankey
"a,b", c,"d,e"
f,"g,h",  1
```

出力
([commas/quoted-fields-touch-commas-output.mmd](../tests/fixtures/sankey/commas/quoted-fields-touch-commas-output.mmd)):

```mmd
sankey
"a,b",c,"d,e"
f,"g,h",1
```

入力
([commas/style-line-input.mmd](../tests/fixtures/sankey/commas/style-line-input.mmd)):

```mmd
sankey
style:#x;y , b , 1
```

出力
([commas/style-line-output.mmd](../tests/fixtures/sankey/commas/style-line-output.mmd)):

```mmd
sankey
style:#x;y,b,1
```

### 引用符

欄のテキストが平易なときは、引用符なしで印字します。
平易とは、ASCII の英字、数字、`_`、`-`、`.` と、その間の空白からなるもので、
`&`、`<`、`>`、`'`、`/`、`\` も含み、値では `+` も含みます。
`"R&D"` は `R&D` と印字します。
`"a"` と `a` は Db で同じ id で、`" a"` と `a` も同じです。
mermaid.js は引用符の有無に関わらず欄の両端の空白を落とし、
mermaid.js の文書の例では、始点と値はすべて引用符なしで、
辺の終点は引用符なしが 83 回、引用符付きが 4 回です。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)を参照）。
そのため、`"a",b,"1"` は `a,b,1`、`"a b"` は `a b`、
`" a "` は `a` と印字します。
テキストが平易でない欄は、引用符を残します。
引用符のない欄には書けないコンマや二重の引用符がある欄、改行、`;`、`#`、`%%`、
その他の文字を含む欄、中に指令がある文字列です。
対象にするどの版も、コンマを含む欄の引用符を除いた形を拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: quotes/plain-text-without-quotes]
[fixture: quotes/symbols-without-quotes]
[fixture: quotes/plain-text-with-spaces-without-quotes]
[fixture: quotes/spaces-at-the-ends-left-out]
[fixture: quotes/comma-and-doubled-quotes-kept]
[fixture: quotes/other-characters-keep-the-quotes]
[fixture: directives/inside-fields-kept]
[fixture: multi-line-strings/string-over-lines]

入力
([quotes/comma-and-doubled-quotes-kept-input.mmd](../tests/fixtures/sankey/quotes/comma-and-doubled-quotes-kept-input.mmd)):

```mmd
sankey
Pumped heat  ,"Heating and cooling, ""homes""",   193.026
```

出力
([quotes/comma-and-doubled-quotes-kept-output.mmd](../tests/fixtures/sankey/quotes/comma-and-doubled-quotes-kept-output.mmd)):

```mmd
sankey
Pumped heat,"Heating and cooling, ""homes""",193.026
```

入力
([quotes/symbols-without-quotes-input.mmd](../tests/fixtures/sankey/quotes/symbols-without-quotes-input.mmd)):

```mmd
sankey
"R&D",Product,10
Product,"AT&T",5
"it's","a/b",2
"x<y>","c\dir",3
" a & b ","'x'",4
"/","\",1
a,b,"1&2"
```

出力
([quotes/symbols-without-quotes-output.mmd](../tests/fixtures/sankey/quotes/symbols-without-quotes-output.mmd)):

```mmd
sankey
R&D,Product,10
Product,AT&T,5
it's,a/b,2
x<y>,c\dir,3
a & b,'x',4
/,\,1
a,b,1&2
```

### 値

リンクの値は、最短の形で印字します。
mermaid.js は `parseFloat` で値を数にするので、`1.0`、`+1`、`.5` は、
それぞれ `1`、`1`、`0.5` と同じ値で、値を示すラベルは、
テキストではなく数から作られます。
`1.0` は `1`、`+1` は `1`、`.5` は `0.5` と印字します。
（[最短の形の数](./compatibility.ja.md#最短の形の数)を参照）。
単純な十進表記でない値は、書かれたまま残します。
ゼロでない指数のある数（`1e3`）、15 桁より多い数、
mermaid.js がそれぞれ `1` と `0` として読む `1_0` と `0x1`、
`NaN` として読む `abc` のような数でない値です。
引用符で囲まれた値は、テキストが平易か、ほかに空白と `-`、`.`、`&`、`<`、`>`、
`'`、`/`、`\`、`+` だけを含むときは、引用符を外し、値の形で印字します。
`"1.0"` と `"+1"` は `1` と印字します。
詳しくは [テキストの引用符](./compatibility.ja.md#テキストの引用符)
を参照してください。

[fixture: quotes/values-in-quotes-without-quotes]
[fixture: quotes/symbol-values-without-quotes]

値の中の空白の連なりは、空白 1 つにします。
`1  2` は `1 2` と印字します。
mermaid.js は値を数にしてその数を描くので、連なりは空白 1 つと同じに描かれます。
語と語の間のこの空白 1 つは
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えるもので、
設定が `white-space` を宣言する図でも同じです。

[fixture: values/runs-collapsed]
[fixture: values/white-space-theme-css-runs-collapsed]

値の後ろの `%%` や `#` は、コメントではなく欄の文字で、欄と一緒に残します。
そのため、その欄は単純な十進表記ではなく、綴りはそのまま残します。
空白の連なりは空白 1 つにし、`1  %% c` は `1 %% c` と印字します。

[fixture: values/shortest-form] [fixture: values/forms-kept]
[fixture: values/shortest-form-with-trivia]
[fixture: values/text-after-the-value-kept]

入力
([values/text-after-the-value-kept-input.mmd](../tests/fixtures/sankey/values/text-after-the-value-kept-input.mmd)):

```mmd
sankey
a,b,1 %% c
d,e,2 # f
```

出力
([values/text-after-the-value-kept-output.mmd](../tests/fixtures/sankey/values/text-after-the-value-kept-output.mmd)):

```mmd
sankey
a,b,1 %% c
d,e,2 # f
```

### 複数行の文字列

文字列は複数行にわたることがあります。
その行は文字列の一部で、後ろの行の行頭の空白は値の一部です。
中の空行やコメント行も、書かれたまま印字します。
文字列は整形しない 1 つの塊です。
周りの欄は、ほかと同じに整えます。

[fixture: multi-line-strings/string-over-lines]
[fixture: multi-line-strings/empty-line-in-string]
[fixture: multi-line-strings/comment-line-in-string]
[fixture: multi-line-strings/comma-and-fields-after-the-string]
[fixture: multi-line-strings/second-field-string-over-lines]
[fixture: multi-line-strings/directive-line-in-string]
[fixture: multi-line-strings/style-line-after-a-string]

入力
([multi-line-strings/string-over-lines-input.mmd](../tests/fixtures/sankey/multi-line-strings/string-over-lines-input.mmd)):

```mmd
sankey
"a
  b",c,1
d , e , 2
```

出力
([multi-line-strings/string-over-lines-output.mmd](../tests/fixtures/sankey/multi-line-strings/string-over-lines-output.mmd)):

```mmd
sankey
"a
  b",c,1
d,e,2
```

### 空行

連続する空行は 1 つにし、本体の先頭と末尾の空行は落とします。
ヘッダーの直後も同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、連続する空行は 1 行にし、
本文の端の空行を除きます。
Prettier が Markdown の `\n\nA\n\n\n\nB\n\n\n` を `A\n\nB\n` と印字する形です。

[fixture: blank-lines/collapsed] [fixture: blank-lines/after-the-header-dropped]
[fixture: blank-lines/end-of-text-dropped]

コメント行と指令の行の周りの空行も、同じに扱います。
コメントと指令の周りにも、
同じ[規則 1](./printed-form.ja.md#1-記号の横の空白)の空行の形を適用します。
Prettier は Markdown の `\n\nA\n\n\n\nB\n\n\n` を `A\n\nB\n` と印字します。

[fixture: blank-lines/around-comment-lines]
[fixture: blank-lines/around-directive-lines]

[規則 1](./printed-form.ja.md#1-記号の横の空白)が、これらの形を与えます。
Prettier は、コードの空行の連なりを 1 行にし、
ファイルやブロックの初めと終わりの空行を除きます。
mermaid.js の文書がヘッダーの後に書く空行も、本体の先頭の空行として落とします。
Prettier は JavaScript、CSS、YAML、Markdown の先頭に空行を置きません。
テキストの先頭でヘッダーの前にある空行を落とす形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/sankey/blank-lines/collapsed-input.mmd)):

```mmd
sankey
a,b,1



c,d,2
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/sankey/blank-lines/collapsed-output.mmd)):

```mmd
sankey
a,b,1

c,d,2
```

### ヘッダー

ヘッダーの `sankey` と `sankey-beta` は、書かれた名前で印字します。
mermaid.js ではどちらも同じ図種で、Db も同じですが、
対象にする版に `sankey-beta` だけを読むものがあるため、
作者が書いた名前を保ちます。
別の大文字小文字で書いた `sankey-beta` は、小文字で印字します。
詳しくは [ヘッダーの名前](./compatibility.ja.md#ヘッダーの名前)
を参照してください。
残す版は
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。
ヘッダーは 1 列目に置き、その行には何も続けません。
mermaid.js は、指令とコメント行以外が続くと拒否します。

[fixture: header/sankey] [fixture: header/sankey-beta]
[fixture: header/upper-case-beta] [fixture: header/leading-whitespace-dropped]

ヘッダーに接した指令は、接したままです。
mermaid.js はヘッダーを読む前に指令を取り除くので、指令の前に空白を置くと、
その空白がヘッダーの行に残ります。
mermaid.js はそれを拒否します。

[corpus fixture: sankey/header-directive-glued-to-header]
[corpus fixture: sankey/header-directive-after-space-on-header-line]

[fixture: header/directive-glued-to-the-header]

Prettier は整形するテキストのコメントを消さないので、
ヘッダーの前のコメント行と指令の行、後ろのコメント行は、その場所に残します。
ヘッダーの前の指令については、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
[空行](#空行)のとおりにテキストの先頭の空行を除きます。
ヘッダーの後のコメント行は、同じ規則の「ブロックの中の行」の行により、
周りの行と同じ段、
つまりレコードと同じ第 1 列に置きます（[インデント](#インデント) を参照）。

[fixture: header/comment-line-before-the-header]
[fixture: header/directive-line-before-the-header]
[fixture: header/comment-lines-after-the-header]
[fixture: header/directive-leading-blank-line]

入力
([header/leading-whitespace-dropped-input.mmd](../tests/fixtures/sankey/header/leading-whitespace-dropped-input.mmd)):

```mmd
   sankey
a,b,1
```

出力
([header/leading-whitespace-dropped-output.mmd](../tests/fixtures/sankey/header/leading-whitespace-dropped-output.mmd)):

```mmd
sankey
a,b,1
```

入力
([header/comment-line-before-the-header-input.mmd](../tests/fixtures/sankey/header/comment-line-before-the-header-input.mmd)):

```mmd
%% c
  sankey
a,b,1
```

出力
([header/comment-line-before-the-header-output.mmd](../tests/fixtures/sankey/header/comment-line-before-the-header-output.mmd)):

```mmd
%% c
sankey
a,b,1
```

### コメント

コメントは `%%` で始まる行で、mermaid.js がテキストを読む前に取り除かれます。
テキストと印は書かれたまま残し、
ほかの行と同じく 1 列目に置きます（[インデント](#インデント)を参照）。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。

[fixture: comments/lines-at-the-first-column] [fixture: comments/text-kept]
[fixture: comments/comment-line-only-in-the-body]

記録の中の `%%` や `#` は、コメントではなく欄の文字で、欄と一緒に残します。

[fixture: comments/percent-in-fields-kept]
[fixture: comments/hash-in-fields-kept]

入力
([comments/lines-at-the-first-column-input.mmd](../tests/fixtures/sankey/comments/lines-at-the-first-column-input.mmd)):

```mmd
sankey
  %% one
a,b,1
     %% two
c,d,2
    %% three
```

出力
([comments/lines-at-the-first-column-output.mmd](../tests/fixtures/sankey/comments/lines-at-the-first-column-output.mmd)):

```mmd
sankey
%% one
a,b,1
%% two
c,d,2
%% three
```

### 指令

単独の行にある指令は、1 列目に置きます。
前に空白があると、指令を取り除いた後に空白だけの行が残り、
mermaid.js に拒否されるからです。

[fixture: directives/kept]

行の終わりになる値の後ろの指令は、
値に接していても前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
引用符が残る欄の後ろでは、接したままにします。
値の後ろのほかの指令は、前に空白が書かれているかを残します。
空白があれば空白 1 つを置き、接していれば接したままにします。
記録の始まりの指令は、接しているときも、記録との間に空白 1 つを置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ブロックコメントの横に空白 1 つを与えるのと同じです。
`%%{init: {}}%%a,b,1` は `%%{init: {}}%% a,b,1` と印字します。
引用符が外れる欄の `%%{init: {}}%%"a",b,1` も同じです。
引用符が残る欄の前では接したままにします。
そこに空白を置くと mermaid.js が拒否するためです（詳しくは
[文字や引用符で決まる sankey の行](./compatibility.ja.md#文字や引用符で決まる-sankey-の行)）。

[fixture: directives/after-the-value] [fixture:
directives/line-end-quoted-field-touching-kept]
[fixture: directives/at-the-start-of-a-record]
[fixture: directives/at-the-start-of-a-record-that-loses-its-quotes]
[fixture: commas/directive-before-quoted-record-kept]

コンマの隣の指令は、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
コンマの隣には空白を置かないので、
指令はコンマに接します（空白だけの欄は[コンマ](#コンマ)を参照）。

[fixture: directives/next-to-commas]

欄や文字列の中の指令は、テキストの一部なので残します。
閉じていない指令は、その行に乗るテキストとともに書かれたまま残します。
ただし、語の引数の後に取る行末の空白は落とします。
語の文字で始まる引数は、次の行にあってもその語で終わり、
指令はその後ろの空白を改行ごと取り込みます。
そのため、その後ろのテキストは指令の行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`%%{x`、`y`、`c,d,2` では、`c` から `d` へのリンクが残ります。
`%%{init: {` のようにそれ以外の引数は、次の U+2028 か U+2029 まで続き、
指令はその文字を空白として取り込むので、その後ろのテキストは指令の行に乗ります。
それがなければ、引数はテキストの終わりまで続き、
指令はテキストの残りを取り込みます。

[fixture: directives/inside-fields-kept]
[fixture: directives/unclosed-at-the-end-kept]
[fixture: directives/unclosed-takes-the-next-word]
[test: sankey: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: sankey: U+2029 after the free-text argument of a directive that is not closed, before two lines]

入力
([directives/after-the-value-input.mmd](../tests/fixtures/sankey/directives/after-the-value-input.mmd)):

```mmd
sankey
a,b,1 %%{init: {}}%%
c,d,2%%{init: {}}%%
e,f,3    %%{init: {}}%%
```

出力
([directives/after-the-value-output.mmd](../tests/fixtures/sankey/directives/after-the-value-output.mmd)):

```mmd
sankey
a,b,1 %%{init: {}}%%
c,d,2 %%{init: {}}%%
e,f,3 %%{init: {}}%%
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
[fixture: frontmatter-yaml/sankey-settings]

Prettier が読めない YAML は、書かれたまま残します。

[fixture: frontmatter-yaml/malformed-kept]

Prettier は整形するテキストのコメントを消さないので、
フロントマターとヘッダーの間のコメント行は残します。

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/sankey-settings-input.mmd](../tests/fixtures/sankey/frontmatter-yaml/sankey-settings-input.mmd)):

```mmd
---
config:
  sankey:
    showValues:   false
---
sankey
a,b,1
```

出力
([frontmatter-yaml/sankey-settings-output.mmd](../tests/fixtures/sankey/frontmatter-yaml/sankey-settings-output.mmd)):

```mmd
---
config:
  sankey:
    showValues: false
---
sankey
a,b,1
```

### 空白文字

mermaid.js が受理するタブ、U+00A0、U+3000、U+2028、U+2029、U+FEFF は、
テキストの末尾にあるものだけです。
テキストの末尾では、空白は読む前に落とされます。
出力ではそれらを落とし、テキストは最後の記録の後の改行で終わります。
Prettier は JavaScript、CSS、YAML、Markdown の末尾に改行を 1 つ置き、
空行は置きません。
入力の末尾に改行がなくても、出力の末尾に改行を 1 つ置き、空行を置かない形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
例は文字列で書き、`\u00a0` は U+00A0、`\u3000` は U+3000、`\n` は改行です。

[test: U+00A0 at the end of the text]
[test: U+3000 at the end of the text without a line feed]
[test: U+2028 at the end of the text without a line feed]
[test: U+2029 at the end of the text]
[test: U+FEFF at the end of the text without a line feed]
[test: a tab at the end of the text without a line feed]
[test: U+00A0 on a line of its own at the end of the text]

コメント行は、末尾の空白類を除いて印字します。
U+00A0、U+3000、U+2028 など、どの文字でも同じです。
こうした文字は空白と同じように印字し
([どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください)、行末の空白は除くからです。
引用符つきの値の中のコメント行は、末尾を残します。
値を書かれたまま印字するからです ([複数行の文字列](#複数行の文字列)
を参照してください)。
`%%` の後ろにそうした文字だけがあるときは、その文字を残します。
後ろに何もない `%%` はコメントではなく、mermaid.js は図を拒否します。
`%%%%{x}%%` のように、ディレクティブを除くと `%%` だけになるコメントも、
同じ理由で末尾を残します ([`%%` だけの行](./compatibility.ja.md#-だけの行)
を参照してください)。

[test: U+00A0 at the end of the last comment line of the text]
[test: U+3000 at the end of a comment line before a record]
[test: U+00A0 at the end of a comment line before the header]
[test: U+2028 at the end of a comment line before a record]
[test: U+00A0 after a directive at the end of a comment line]
[test: U+00A0 at the end of a comment line inside a value in quotes]
[test: a comment line of `%%` and U+00A0]
[fixture: comments/percent-line-directive-spaces-kept]
