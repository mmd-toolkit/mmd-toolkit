# ブロック図の整形規則

英語版: [block.md](./block.md)

prettier-plugin-mmd がブロック図をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各規則でその条件を説明します。
ブロック図は、ヘッダーと、区切りのいらない文でできています。
改行は空白と同じなので、1 行に何個でも文を書け、文は複数行にわたれます。
普通の空白は、以下の各規則の形に整形します。
ブロック矢印の方向の空白は、変えると図が変わるので、
書かれたまま残します（[形](./block.ja.md#形)を参照）。
`class` の id の空白も、
同じ理由で残します（[スタイル](./block.ja.md#スタイル)を参照）。
`style` の空白は、その規則の形に整形します。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### インデント

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、ヘッダーの後の文は、
ヘッダーより 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
composite の中の文は `block:` の行より 1 段深く置き、
`end` は `block:` と同じ段に置きます。
Prettier がブロックの中の行をそう印字するためです。
1 段は Prettier の `useTabs` と `tabWidth` の指定どおりで、既定は空白 2 つです。
入力に書かれた字下げは残しません。
行頭の空白は mermaid.js にとって何の意味も持たないので、字下げは構造だけで決め、
どのテキストも 1 つの形になります。
入れ子は composite の始まりと終わりを見せます。
`block:` と `end` だけでは、深く入れ子になると始まりと終わりが見えないからです。
ヘッダーと、その前のコメント行は、前に空白が書かれていても 1 列目に置きます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)により、
コメントを[フローチャート](./flowchart.ja.md#コメント)と同じに 1
列目に置きます。
後に続くヘッダーと同じ左端から始めるので、
何にも属さずに字下げされたようには見えません。
1 列目のヘッダーは、字下げしたヘッダーより見つけやすくなります。

[fixture: indentation/statements-one-level-deeper]
[fixture: indentation/composite-body-one-level-deeper-end-at-the-level-of-block]
[fixture: indentation/nested-composites]
[fixture: indentation/written-indentation-dropped]
[fixture: indentation/header-leading-whitespace]
[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]
[fixture: indentation/comment-before-the-header-at-the-first-column]
[fixture: indentation/header-block]

入力
([indentation/composite-body-one-level-deeper-end-at-the-level-of-block-input.mmd](../tests/fixtures/block/indentation/composite-body-one-level-deeper-end-at-the-level-of-block-input.mmd)):

```mmd
block-beta
columns 3
a
block:group1:2
columns 2
h
i
end
d
```

出力
([indentation/composite-body-one-level-deeper-end-at-the-level-of-block-output.mmd](../tests/fixtures/block/indentation/composite-body-one-level-deeper-end-at-the-level-of-block-output.mmd)):

```mmd
block-beta
  columns 3
  a
  block: group1:2
    columns 2
    h
    i
  end
  d
```

### composite

composite は 3 種類の行でできています。
`block:` とそのノードの行、中の文の行、`end` の行です。
`block` と `block-beta` は書かれたままに印字します。
理由は[ヘッダー](#ヘッダー)にあります。
キーワード `block:` はコロンを含み、そのノードとの間は空白 1 つにします。
`block:G` は `block: G` に、`block:G:2` は `block: G:2` に印字します。
幅のコロンは、ブロック図のほかの箇所と同じくノードに接します。
その理由は[形](#形)にあります。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、
`block:` とそのノードの間の空白とタブを、空白 1 つにします。
Prettier が `return  x` を `return x;` と印字するのと同じです。
mermaid.js は `block: G` と `block:G` を同じに読み、
対象にする版もすべて同じなので、
接する形が要る版はありません（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
mermaid.js は、コロンの前の空白（`block : G`）を拒否します。
そのため、この形は印字しません。
`block:` の後には、改行を含む空白を置けます。
空白、タブ、改行の隙間は、空白 1 つに印字します。
`block:`、改行、`G` は `block: G` になります。
この隙間にあるディレクティブの両側には、空白 1 つずつを置きます。
詳しくは[指令](#指令)を参照してください。
見出しの後の最初の文と、`end` の後の文は、自分の行に移します。
1 行に書かれた composite（`block:G a b end`）も同じで、
どの composite も同じ形に置き、字下げが中身を示します。
[状態図](./state.ja.md#複合状態)も、1 行に書かれた空でない本文を行に分けます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
この配置を与えます。
`end` は自分の行に置き、`block:` と同じ段にします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
`end` はその `block:` の行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。

[fixture: composites/space-after-the-colon]
[fixture: composites/tab-after-the-colon]
[fixture: composites/directive-between-the-colon-and-the-node]
[fixture: composites/colon-and-node-on-different-lines]
[fixture: composites/width-kept]
[fixture: composites/width-colon-touches-the-node]
[fixture: composites/shape-touches-the-node]
[fixture: composites/block-without-a-node-kept]
[fixture: composites/block-beta-without-a-node-kept]
[fixture: composites/composite-on-one-line-split]
[fixture: composites/statement-after-end-on-a-line-of-its-own]
[fixture: composites/first-statement-after-the-head-on-a-line-of-its-own]
[fixture: composites/composite-between-rows]
[fixture: composites/end-on-a-line-of-its-own]
[fixture: composites/head-over-lines-joined]

`end` の後の、間が空白だけの、行の規則が無視する `;` は、
空白だけを挟んで外側の複合の `end` が続き、その `end` が自分の行に移り、
その `end` より前の行内にほかの `;` がないときは落とします。
`x["style:#x"] end; end` は、`end` をそれぞれ単独の行に置いて、
`;` なしで印字します。
`x["style:#x;z"] end; end` と、
`%%{a;}%% x["style:#x"] end; end` は `;` を残します。
`end; end %%{a;}%%` のように、
その `end` より後の `;` は別の行にあるので数えません。

[fixture: composites/ignored-semicolon-before-the-end-of-the-composite-around-dropped]
[fixture: composites/ignored-semicolon-before-the-end-after-a-percent-id-dropped]
[fixture: composites/ignored-semicolon-before-the-end-beside-another-kept]
[fixture: composites/ignored-semicolon-before-an-end-and-a-directive-with-a-semicolon-dropped]
[fixture: composites/ignored-semicolon-before-the-end-after-a-directive-with-a-semicolon-kept]

入力
([composites/space-after-the-colon-input.mmd](../tests/fixtures/block/composites/space-after-the-colon-input.mmd)):

```mmd
block-beta
block:G
a
end
block: H
b
end
block:   I
c
end
```

出力
([composites/space-after-the-colon-output.mmd](../tests/fixtures/block/composites/space-after-the-colon-output.mmd)):

```mmd
block-beta
  block: G
    a
  end
  block: H
    b
  end
  block: I
    c
  end
```

入力
([composites/composite-on-one-line-split-input.mmd](../tests/fixtures/block/composites/composite-on-one-line-split-input.mmd)):

```mmd
block-beta
block:G a b end
```

出力
([composites/composite-on-one-line-split-output.mmd](../tests/fixtures/block/composites/composite-on-one-line-split-output.mmd)):

```mmd
block-beta
  block: G
    a b
  end
```

### 行

ほとんどの図は、どの文も自分の行に置きます。
ブロック図は、そうしません。
1 行に並んだノードと `space` の連なりは、`columns` の文が決める格子の 1 行で、
mermaid.js の文書もそう書いているためです（`a b c`、`a["A label"] b:2 c:2 d`、
`Start(("Start")) space:2`）。
ノードを 1 行ずつに分けると、その行が見えなくなり、
列の数を `columns` の文から数えなおすことになります。
1 行に並んだノードと `space` の連なりは、その行に残します。

[fixture: rows/documentation-row-with-widths] [fixture: rows/space-in-a-row]

1 行にあるノードの文（幅、形、辺も含む）と `space` の連なりは、その行に残し、
文の間は空白 1 つにします。
連なりの中の 2 つの文の間の改行は、書かれた場所に残し、空行は 1 つにします。
それ以外の文は自分の行に置きます。
`columns` の文、composite の見出し、`end`、`classDef`、`class`、`style`、
空の説明ブロックです。
`columns 3` と同じ行にある文は次の行へ移します（`columns 3 a b c` は、
`columns 3` と、行 `a b c` になります）。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)による形です。
[フローチャート](./flowchart.ja.md#1-行に-1-文)では、
各文を自分の行に印字するためです。
連なりの中の 2 つの文の間に、印字は改行を足さず、取りもしないので、
もう一度整形しても、同じ行が見つかります。
何行にもわたる文は例外で、[複数行の文](#複数行の文)に書いた理由で 1 行に印字し、
その最後の行にある後ろの文はそれと同じ行に残します（`A -->`、改行、
`B C` は `A --> B C` になります）。

[fixture: rows/rows-kept] [fixture: rows/line-break-between-statements-kept]
[fixture: rows/edges-in-a-row] [fixture: rows/touching-statements-apart]
[fixture: rows/space-then-node-touching-apart]
[fixture: rows/continuation-line-then-statement-stays-in-the-row]
[fixture: rows/columns-then-row-split]
[fixture: rows/class-definition-on-a-line-of-its-own]
[fixture: rows/style-on-a-line-of-its-own]
[fixture: rows/class-on-a-line-of-its-own]
[fixture: rows/empty-description-block-on-a-line-of-its-own]
[fixture: rows/composite-on-lines-of-its-own] [fixture: rows/row-in-a-composite]

残る `;` がある行は例外で、その行の文は同じ行に残ります。
`b; columns 2` がそうです（詳しくは、
[`;` を含む行](./compatibility.ja.md#-を含む行) を参照）。

[fixture: rows/semicolon-line-kept]

`%%` で始まる文は、行頭に動かしません。
mermaid.js はノードの後の `%%x` を id として読みますが、
`%%x` で始まる行はコメント行で、
取り除かれるからです（[コメント](#コメント)を参照）。
そのような文がある行は、1 行のまま残し、中の文は他の文と同じに整えて、
どの文も自分の行に移しません。
`columns 3 a %%x b` も `block-beta %%x` も 1 行のままです。

[fixture: rows/percent-id-stays-in-its-row]
[fixture: rows/percent-id-keeps-columns-with-it]
[fixture: rows/percent-id-after-columns-not-moved]
[fixture: rows/percent-id-keeps-statements-before-it]
[fixture: rows/percent-id-after-end-not-moved]
[fixture: rows/percent-id-statements-formatted]
[fixture: rows/percent-only-id-not-moved]
[fixture: rows/percent-id-in-a-composite]
[fixture: rows/percent-id-after-the-header-stays-on-the-line]

入力
([rows/rows-kept-input.mmd](../tests/fixtures/block/rows/rows-kept-input.mmd)):

```mmd
block-beta
columns 3
a b c
d   e   f
```

出力
([rows/rows-kept-output.mmd](../tests/fixtures/block/rows/rows-kept-output.mmd)):

```mmd
block-beta
  columns 3
  a b c
  d e f
```

入力
([rows/columns-then-row-split-input.mmd](../tests/fixtures/block/rows/columns-then-row-split-input.mmd)):

```mmd
block-beta
columns 3 a b c
```

出力
([rows/columns-then-row-split-output.mmd](../tests/fixtures/block/rows/columns-then-row-split-output.mmd)):

```mmd
block-beta
  columns 3
  a b c
```

入力
([rows/percent-id-keeps-columns-with-it-input.mmd](../tests/fixtures/block/rows/percent-id-keeps-columns-with-it-input.mmd)):

```mmd
block-beta
columns 3 a %%x b
```

出力
([rows/percent-id-keeps-columns-with-it-output.mmd](../tests/fixtures/block/rows/percent-id-keeps-columns-with-it-output.mmd)):

```mmd
block-beta
  columns 3 a %%x b
```

### 空行

連続する空行は 1 つの空行にします。
テキストの先頭にも、ヘッダーと最初の文の間にも、テキストの最後にも、
空行は置きません。
空行は Db に入りません。
空行の形は Prettier
がコードで印字するものと同じです（[空行](./flowchart.ja.md#空行)を参照）。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空行の形を与えます。
Prettier は、JavaScript と CSS で、連続する空行を 1 つにし、
ファイルとブロックの先頭と末尾の空行を取ります。
[Gantt](./gantt.ja.md#空行)、[ユーザージャーニー](./journey.ja.md#空行)、
[sankey](./sankey.ja.md#空行)は、連続する空行を 1 つにし、
本体の初めと終わりの空行を取ります。
ほかのどの図種も、テキストの先頭の、ヘッダーの前の空行を取ります。

[fixture: blank-lines/runs-become-one]
[fixture: blank-lines/none-after-the-header]
[fixture: blank-lines/none-at-the-end] [fixture: blank-lines/between-rows]
[fixture: blank-lines/none-at-the-start-and-end-of-a-composite]
[fixture: blank-lines/after-a-composite]
[fixture: blank-lines/whitespace-only-lines]

入力
([blank-lines/runs-become-one-input.mmd](../tests/fixtures/block/blank-lines/runs-become-one-input.mmd)):

```mmd
block-beta
a



b
```

出力
([blank-lines/runs-become-one-output.mmd](../tests/fixtures/block/blank-lines/runs-become-one-output.mmd)):

```mmd
block-beta
  a

  b
```

### ヘッダー

ヘッダーの `block-beta` と `block` は、書かれたまま印字します。
mermaid.js はどちらも同じ図種として読みますが、
対象にする版には `block-beta` だけを検出するものがあり、
mermaid.js の文書の例では `block` と書くからです。
詳しくは [ヘッダーの名前](./compatibility.ja.md#ヘッダーの名前)
を参照してください。
残す版は
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。
前の空白は落とし（[インデント](#インデント)を参照）、
同じ行の後ろの文は自分の行に移します（[行](#行)を参照）。
[ER 図](./er.ja.md#1-行に-1-文)と
[Gantt チャート](./gantt.ja.md#1-行に-1-文)も、
ヘッダーと同じ行の文を自分の行に移します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
このヘッダーと本文を分ける形を与えます。

[fixture: header/block-beta-kept] [fixture: header/block-kept]
[fixture: header/statement-after-the-header-on-a-line-of-its-own]
[fixture: header/columns-after-the-header-on-a-line-of-its-own]
[fixture: header/leading-whitespace-dropped]

入力
([header/statement-after-the-header-on-a-line-of-its-own-input.mmd](../tests/fixtures/block/header/statement-after-the-header-on-a-line-of-its-own-input.mmd)):

```mmd
block-beta a b
c
```

出力
([header/statement-after-the-header-on-a-line-of-its-own-output.mmd](../tests/fixtures/block/header/statement-after-the-header-on-a-line-of-its-own-output.mmd)):

```mmd
block-beta
  a b
  c
```

### Keyword case

block 図が語をキーワードとして読むのは、小文字のときだけです。
`COLUMNS`、`SPACE`、`STYLE`、`CLASSDEF` はキーワードではなく id で、
書かれたまま残します。
`SPACE` を小文字にすると、図が変わります。
ヘッダーは例外です（[ヘッダー](#ヘッダー)を参照）。

[fixture: keyword-case/keywords-kept]

入力（エスケープ表記）: `"block-beta\nCOLUMNS 2\nSPACE\nSTYLE A\nCLASSDEF c"`.

出力
([keyword-case/keywords-kept-output.mmd](../tests/fixtures/block/keyword-case/keywords-kept-output.mmd)):

```mmd
block-beta
  COLUMNS 2
  SPACE
  STYLE A
  CLASSDEF c
```

### columns と space

`columns` の後には、その数か `auto` を、空白 1 つで続けます。
間に書かれた空白（タブ、改行）はどれも同じです。
mermaid.js はそこのどの空白も同じに読み、形は 1 行になります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードとその後ろのものの間の空白とタブを、空白 1 つにします。
Prettier が `return  x` を `return x;` と印字するのと同じです。
`space:2` は `:` を接して印字します。
この形は、
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)
の決まりによります。
対象にする版の mermaid.js はすべて `space: 2` を拒否するので、
コロンの後ろに空白を置かず、前にも置きません（`a :2` は `a:2` になります）。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`space` の文と `columns` の文は、ほかの場所へ動かしません。
ブロックの最後の `columns` の文が、どこにあってもそのブロックの列数で、
`space` の文を動かすと図が変わるためです。

[fixture: columns-and-space/one-space-after-columns]
[fixture: columns-and-space/tab-after-columns]
[fixture: columns-and-space/line-break-after-columns]
[fixture: columns-and-space/auto]
[fixture: columns-and-space/space-width-touching]
[fixture: columns-and-space/last-columns-kept-where-written]
[fixture: columns-and-space/space-kept-where-written]
[fixture: columns-and-space/columns-in-a-composite]
[fixture: columns-and-space/comment-line-inside-kept]

入力
([columns-and-space/line-break-after-columns-input.mmd](../tests/fixtures/block/columns-and-space/line-break-after-columns-input.mmd)):

```mmd
block-beta
columns
3
```

出力
([columns-and-space/line-break-after-columns-output.mmd](../tests/fixtures/block/columns-and-space/line-break-after-columns-output.mmd)):

```mmd
block-beta
  columns 3
```

入力
([columns-and-space/last-columns-kept-where-written-input.mmd](../tests/fixtures/block/columns-and-space/last-columns-kept-where-written-input.mmd)):

```mmd
block-beta
columns 2
a b c
columns 3
d
```

出力
([columns-and-space/last-columns-kept-where-written-output.mmd](../tests/fixtures/block/columns-and-space/last-columns-kept-where-written-output.mmd)):

```mmd
block-beta
  columns 2
  a b c
  columns 3
  d
```

### 形

id とその後の形は接します（`A("x")`、`B[["y"]]`）。
間に空白が書かれていても（`A ("x")`）同じです。
mermaid.js は id と形の始まりの間の空白を同じに読むので、この形は選択です。
接していると、id と形が 1 つのノードであることが見え、
`A ("x") B` が 3 つと読まれません。
mermaid.js の文書の形です。
幅の `:` は、前にも後にも接します（`A:3`、`B["b"]:2`）。
対象にする版はどれも、コロンの後の空白（`A: 3`、`A : 3`）を拒否します。
Prettier は前にだけ空白を置いたコロンを印字しないので、前の空白（`A :3`。
それらの版は同じに読みます）も印字しません。
詳しくは
[mermaid.js が空白を許さない所](./printed-form.ja.md#mermaidjs-が空白を許さない所)、
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`space:2` の `:` は接していなければなりません。

[fixture: shapes/shape-touches-the-id]
[fixture: shapes/shape-on-the-next-line-joined]
[fixture: shapes/shape-touching-kept]
[fixture: shapes/other-openings-and-closings]
[fixture: shapes/width-colon-touches-the-id]
[fixture: shapes/width-after-a-shape]
[fixture: shapes/width-colon-on-the-next-line-joined]
[fixture: shapes/shape-and-width-in-a-row] [fixture: shapes/shape-on-a-target]
[fixture: shapes/directive-between-the-id-and-the-shape]
[fixture: shapes/comment-line-between-the-id-and-the-shape-kept]

ブロック矢印 `<["x"]>` は id に接し、
`(` は前の `>` に接します（`C<["z"]>(right)`）。
空白とタブについて、
この形は[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は TypeScript の `Array <string>` を `Array<string>` と、
JavaScript の `f (a)` を `f(a)` と印字します。
括弧の中の向きは、書かれたまま印字します。
mermaid.js は向きの後の空白と、
最初の向きの前の空白を保つので（`(right down)` の向きは `right ` で、
`( up)` の向きは ` up`）、そこの空白は Db に入ります。
`,` がないことも Db に入ります（`(rightdown)` の向きは `right` と `down`
です）。
`,` の後の空白はどの向きにも入らず、空白 1 つにします。
`(right,down)` と `(right, down)` は `(right, down)` になります。
規則 1 も、コンマの後ろの空白とタブを空白 1 つにします。
詳しくは [記号の横の空白](./printed-form.ja.md#1-記号の横の空白)
を参照してください。
ただし、mermaid.js の行の規則が、
`,` の前後の文字が接していることを必要としうる所では、空白を足しません。
行に `style` か `classDef`、`:`、`#`、印字に残る `;` がこの順にあり、
`,` の前の `:` と後の `#` の間に空白がない所です。
`a<["style:"]>(x,down)b["#y;"]` では mermaid.js は `;` を無視しますが、
`,` の後に空白があると `;` を読むので、`(x,down)` はそのままです。
`a<["style:"]>(x,down)  b["#y;"]` では、
`b` の前の空白が `:` と `#` をすでに分けているので、
`a<["style:"]>(x, down) b["#y;"]` と印字します。
`block:a<["style:"]>(x,down)b["#y"] end;` では、
ただ 1 つの `;` は `end` を終わらせるもので印字に残らないので、空白を足します。

[fixture: shapes/block-arrow-comma-on-kept-line]
[fixture: shapes/block-arrow-comma-between-touching-colon-and-hash]
[fixture: shapes/block-arrow-comma-before-a-semicolon-left-out]

方向の `)` の前、`,` の前、`(` の後にある U+2028 と U+2029 は、
隣の方向の文字です。
mermaid.js は別の方向として読み、対象にするどの版でも、
取り除くと別の図を描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[test: U+2028 before the closing parenthesis of the directions of a block arrow stays]
[test: U+2029 before the closing parenthesis of the directions of a block arrow stays]
[test: U+2028 after the opening parenthesis of the directions of a block arrow stays]
[test: U+2028 before the comma between the directions of a block arrow]
[test: U+2029 before the comma between the directions of a block arrow]

そこにあるコメント行やディレクティブは行ごと残り、U+2028 と U+2029 は、
隣の方向の文字として、そのまま残します（[行区切り文字](#行区切り文字)を参照）。
コメントやディレクティブの隣の改行は残します。
ただし、行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
mermaid.js は、
コメントを方向の行へ移した `c<["c"]>(right, %% c` と次の行の `down)`
を拒否するからです。
最初の方向の前、`,` の前、`)` の前では、コメント行とディレクティブの行は、
第 1 列か字下げされた、書かれた位置のままで、次の行も字下げしません。
`,` の後では、コメント行やディレクティブの行と次の行を 1 段深く置きます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
方向の行にあるディレクティブは、`(` の後、`,` の前、`)` の前では、
周りの空白を保ち、接しているものは接したままにします。
その空白を除いたり、接したディレクティブを離したりすると、
対象にするどの版でも図が変わるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
離れたディレクティブは、書かれた隙間を保ちます。
`(right %%{x}%%, down)` と `(right%%{x}%%, down)` はそのままです。
`,` の後では、隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
[指令](#指令)と同じです。
`(right,  %%{x}%%  down)` と `(right,%%{x}%%down)` は `(right, %%{x}%% down)`
になります。
隙間にディレクティブと U+2028 か U+2029 があるときは、書かれたままです。
`(right,`、U+2028、` %%{x}%% down)` はそのままです。
ディレクティブのない隙間の `,` の後の U+2028 と U+2029 は、
空白 1 つに印字します（[行区切り文字](#行区切り文字)）。
`,` の後でディレクティブが行の終わりに立つときは、その改行をつなぎます。
`(right,  %%{x}%%`、改行、`down)` は `(right, %%{x}%% down)` になります。

[fixture: shapes/block-arrow-comma-space]
[fixture: shapes/block-arrow-comma-comment-line]
[fixture: shapes/block-arrow-first-direction-comment-line]
[fixture: shapes/block-arrow-comma-comment-line-indented]
[fixture: shapes/block-arrow-closing-comment-line]
[fixture: shapes/block-arrow-comma-directive-line]
[fixture: shapes/block-arrow-comma-directive-line-indented]
[fixture: shapes/block-arrow-directive-before-comma]
[fixture: shapes/block-arrow-directive-touching-before-comma]
[fixture: shapes/block-arrow-first-direction-comment-line-indented]
[fixture: shapes/block-arrow-first-direction-directive-line]
[fixture: shapes/block-arrow-first-direction-directive-line-indented]
[fixture: shapes/block-arrow-closing-comment-line-indented]
[fixture: shapes/block-arrow-closing-directive-line]
[fixture: shapes/block-arrow-closing-directive-line-indented]
[fixture: shapes/block-arrow-directive-after-open-parenthesis]
[fixture: shapes/block-arrow-directive-before-closing-parenthesis]
[fixture: shapes/block-arrow-directive-after-comma]
[fixture: shapes/block-arrow-directive-after-comma-at-the-end-of-the-line]
[test: U+2028 and a directive after the comma between the directions of a block arrow, a space after the U+2028 and after the directive]
[test: U+2028 and a directive after the comma between the directions of a block arrow, nothing around the directive]
[test: U+2029 and a directive after the comma between the directions of a block arrow, a space after the U+2029 and after the directive]
[test: U+2029 and a directive after the comma between the directions of a block arrow, nothing around the directive]
[test: a space, U+2028, and a directive after the comma between the directions of a block arrow]
[test: a directive, spaces, and U+2028 after the comma between the directions of a block arrow]
[test: U+2028 after the comma between the directions of a block arrow]
[test: U+2029 after the comma between the directions of a block arrow]
[test: U+2028 before the comma between the directions of a block arrow]
[test: U+2029 before the comma between the directions of a block arrow]
[fixture: shapes/block-arrow-touches-the-id]
[fixture: shapes/block-arrow-parenthesis-touches-the-closing]
[fixture: shapes/block-arrow-directions-as-written]
[fixture: shapes/block-arrow-directions-whitespace-kept]
[fixture: shapes/block-arrow-with-a-width]

ラベルは文字列で、文法の引用符の間にあり、
中の改行を含めて書かれたまま印字しますが、ブロック矢印も含めて、
形のラベルの中の空白とタブの連なりは、
図の設定が
[`flowchart.htmlLabels` を false にせず](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)、
フロントマターかディレクティブで
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言せず、`classDef` か `style` がそのプロパティを届けるラベルでもない限り、
空白 1 つにして印字します。
`classDef k white\-space:pre` と `class A k`、
または `style A white-space:pre` で届くラベルは、連なりを残します。
`style` のスタイルのうち `color:` か `text-align:` で始まるものは、
ブロック矢印も含めてラベルのスタイルになり、CSS として読まれます。
そのため、`;` の後でもそのプロパティを宣言すれば、ラベルに届きます。
例は `style A color:red;white-space:pre` です。
それ以外のスタイルは、プロパティを名指せば図形のラベルに届きますが、
ブロック矢印のラベルには届きません。
mermaid.js はそのスタイルを矢印の側に付けます。
設定が `flowchart.htmlLabels` を false にする図、`white-space` を宣言する図、
`classDef` か `style` が届くラベルでは、
対象にする版の mermaid.js の一部が語の間の連なりを描くので、
空白 1 つにすると図が変わります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
`<pre>` など一部の HTML のタグを持つラベルと、`href` などのタグの属性の値も、
連なりを残します。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。

[fixture: shapes/label-runs-collapsed]
[fixture: shapes/block-arrow-label-runs-collapsed]
[fixture: shapes/block-arrow-style-runs-collapsed]
[fixture: shapes/style-color-white-space-runs-kept]
[fixture: shapes/style-color-hash-runs-collapsed]
[fixture: shapes/block-arrow-style-color-white-space-runs-kept]
[fixture: shapes/block-arrow-style-text-align-white-space-runs-kept]
[fixture: shapes/block-arrow-style-escaped-white-space-runs-kept]
[fixture: shapes/block-arrow-style-spaced-color-runs-collapsed]
[fixture: shapes/block-arrow-html-labels-runs-kept]
[fixture: shapes/block-arrow-white-space-classdef-runs-kept]
[fixture: shapes/block-arrow-tag-runs-kept]
[fixture: shapes/html-labels-directive-runs-kept]
[fixture: shapes/html-labels-frontmatter-runs-kept]
[fixture: shapes/html-labels-long-label-runs-kept]
[fixture: shapes/html-labels-composite-label-runs-kept]
[fixture: shapes/html-labels-initialize-runs-kept]
[fixture: shapes/html-labels-comment-runs-collapsed]
[fixture: shapes/escaped-html-labels-directive-runs-kept]
[fixture: shapes/escaped-html-labels-frontmatter-runs-kept]
[fixture: shapes/uppercase-html-labels-runs-collapsed]
[fixture: shapes/html-labels-zero-runs-kept]
[fixture: shapes/html-labels-string-false-runs-kept]
[fixture: shapes/html-labels-string-null-runs-kept]
[fixture: shapes/html-labels-string-zero-runs-kept]
[fixture: shapes/html-labels-spaced-uppercase-false-runs-kept]
[fixture: shapes/html-labels-true-runs-collapsed]
[fixture: shapes/html-labels-other-string-runs-collapsed]
[fixture: shapes/html-labels-top-level-false-runs-collapsed]
[fixture: shapes/html-labels-block-key-false-runs-collapsed]
[fixture: shapes/quote-only-escape-runs-collapsed]
[fixture: shapes/label-backslash-runs-collapsed]
[fixture: shapes/escaped-classdef-runs-kept]
[fixture: shapes/escaped-other-shape-classdef-runs-collapsed]
[fixture: shapes/escaped-unused-classdef-runs-collapsed]
[fixture: shapes/escaped-composite-classdef-runs-collapsed]
[fixture: shapes/white-space-later-directive-theme-css-runs-kept]
[fixture: shapes/white-space-classdef-runs-kept]
[fixture: shapes/white-space-default-classdef-runs-kept]
[fixture: shapes/white-space-second-style-classdef-runs-kept]
[fixture: shapes/white-space-uppercase-classdef-runs-kept]
[fixture: shapes/white-space-collapse-classdef-runs-kept]
[fixture: shapes/white-space-split-by-directive-classdef-runs-kept]
[fixture: shapes/white-space-split-by-ignored-semicolon-classdef-runs-kept]
[fixture: shapes/white-space-semicolon-second-classdef-runs-collapsed]
[fixture: shapes/white-space-comment-in-name-classdef-runs-kept]
[fixture: shapes/white-space-value-classdef-runs-collapsed]
[fixture: shapes/white-space-longer-property-classdef-runs-collapsed]
[fixture: shapes/white-space-style-runs-kept]
[fixture: shapes/white-space-second-style-runs-kept]
[fixture: shapes/white-space-space-before-colon-style-runs-kept]
[fixture: shapes/white-space-split-by-directive-style-runs-kept]
[fixture: shapes/white-space-style-in-composite-runs-kept]
[fixture: shapes/white-space-classdef-in-composite-runs-kept]
[fixture: shapes/white-space-style-other-shape-runs-collapsed]
[fixture: shapes/white-space-style-composite-runs-collapsed]
[fixture: shapes/white-space-uppercase-style-runs-collapsed]
[fixture: shapes/white-space-collapse-style-runs-collapsed]
[fixture: shapes/white-space-semicolon-second-style-runs-collapsed]
[fixture: shapes/white-space-normal-classdef-runs-kept]
[fixture: shapes/white-space-normal-style-runs-kept]
[fixture: shapes/white-space-class-two-words-runs-kept]
[fixture: shapes/white-space-class-id-after-space-runs-collapsed]
[fixture: shapes/white-space-class-id-before-comma-runs-kept]
[fixture: shapes/white-space-class-ids-comma-runs-kept]
[fixture: shapes/white-space-redefined-classdef-runs-kept]
[fixture: shapes/white-space-class-before-classdef-runs-kept]
[fixture: shapes/white-space-class-case-runs-collapsed]

フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図と、`classDef` か `style` が届くラベルでは、
形のラベルの端の連なりも書かれたまま残します。
それ以外では、対象にするどの版も端の連なりを描かないので、
空白 1 つで印字します。

[fixture: shapes/html-labels-label-end-runs-collapsed]
[fixture: shapes/html-labels-label-tabs]
[fixture: shapes/escaped-frontmatter-runs-kept]
[fixture: shapes/escaped-classdef-runs-kept]
[fixture: shapes/escaped-style-runs-collapsed]

引用符の中の改行は、語の間の空白ではなくラベルの文字です。
`a` と `b` の間に改行を書いたラベルは、Db で `a b` のラベルと違います。
固定した版は、前者を 2 行に、後者を 1 行に描きます。
そのため改行は残ります。
引用符は構文の一部です。
mermaid.js は引用符のないラベルを拒否します。

[fixture: shapes/label-runs-collapsed]

入力
([shapes/shape-touches-the-id-input.mmd](../tests/fixtures/block/shapes/shape-touches-the-id-input.mmd)):

```mmd
block-beta
A ("x")
B   [["y"]]
D {"d"}
```

出力
([shapes/shape-touches-the-id-output.mmd](../tests/fixtures/block/shapes/shape-touches-the-id-output.mmd)):

```mmd
block-beta
  A("x")
  B[["y"]]
  D{"d"}
```

入力
([shapes/block-arrow-directions-as-written-input.mmd](../tests/fixtures/block/shapes/block-arrow-directions-as-written-input.mmd)):

```mmd
block-beta
A<["a"]>(right, down)
B<["b"]>(right down)
C<["c"]>( up)
D<["d"]>(right,down)
E<["e"]>(rightdown)
```

出力
([shapes/block-arrow-directions-as-written-output.mmd](../tests/fixtures/block/shapes/block-arrow-directions-as-written-output.mmd)):

```mmd
block-beta
  A<["a"]>(right, down)
  B<["b"]>(right down)
  C<["c"]>( up)
  D<["d"]>(right, down)
  E<["e"]>(rightdown)
```

入力
([shapes/label-runs-collapsed-input.mmd](../tests/fixtures/block/shapes/label-runs-collapsed-input.mmd)):

```mmd
block-beta
A["  two  spaces  "]
B["a
   b"]
```

出力
([shapes/label-runs-collapsed-output.mmd](../tests/fixtures/block/shapes/label-runs-collapsed-output.mmd)):

```mmd
block-beta
  A[" two spaces "]
  B["a
   b"]
```

### 辺

辺の矢印は、前に空白 1 つ、後ろに空白 1 つを置きます。
ラベルつきの辺のラベルも同じです（`A --> B`、`A -- "x" --> B`）。
接して書かれていても（`A-->B`、`I--xJ`）、空白がもっと多くても同じです。
ただし、太線の直後の `"` が HTML 属性値の始まりになる場合は除きます。
それ以外では、矢印の周りに空白があってもなくても、
mermaid.js は同じ辺として読むので、この形は選択です。
mermaid.js の文書の辺の書き方で、矢印と後ろの id の間の空白は、
印がどこで終わり id がどこで始まるかを示します（`I --x J`。
`I--xJ` では見えません）。
`x` か `o` で終わる id も、後ろの矢印から離れます（`A x --x B`、`Ao --> B`）。
矢印の線は、ラベルつきの辺のラベルの後でも、最短の形で印字します。
`--->` は `-->`、`-----` は `---`、`<--->` は `<-->`、`-..->` は `-.->`、
`====>` は `==>` です。
線の長さは Db に入らず、対象にする版は、
短い線から同じ図を描きます（太線を読まない版は両方を拒否します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
mermaid.js の文書は矢印 `-->` を 9 回、`--` を 1 回書きます。
`--` は、ラベルつきの辺のラベルの始まり（`A-- "X" -->B`）です。
それより長い同じ種類の線（`--->`）は書きません。
詳しくは [矢印の長さ](./compatibility.ja.md#矢印の長さ) を参照してください。
そのため[規則 3](./printed-form.ja.md#3-綴り)が、
この種類の線に最短の形を与えます。
長い線は、長さに意味があるように見えますが、mermaid.js は、
どんな長さの線からも同じ矢印として読みます。
そのため、線 `-----`、`-..->`、`====>`、`<--->` は、最短の形で印字します。
線 `-..-` と、ほかの `<` で始まる線は何で終わっても、最短の形で印字します。
`<---x` は `<--x`、`<====` は `<===` と印字します。
記録した対は、`>`、`x`、`o` で終わる線と何も付かない線で、実線、太線、
点線のものです。
対象にする版は、そのどの対でも、
短くした線を同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`<` のない、`x` か `o` で終わる矢印は書かれたままにします。
対象にする版のうち、`---x` と `--x`、
`---o` と `--o` を違う図に描くものがあるからです。
`>` で終わらない太線（`====`）も同じで、長さで違う id として読む版があります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`~` の線も書かれたままにします。
mermaid.js はこれを id として読み、線の長さは、
Db が保つその id のテキストだからです。

[fixture: edges/spaces-around-an-arrow] [fixture: edges/spaces-around-a-label]
[fixture: edges/end-marker-apart-from-the-id] [fixture: edges/start-marker]
[fixture: edges/id-ending-in-x-or-o] [fixture: edges/arrow-length-shortest]
[fixture: edges/arrow-length-start-marker-shortest]
[fixture: edges/arrow-length-kept-where-drawn-differently]
[fixture: edges/line-kinds] [fixture: edges/label-with-other-opening-arrow]
[fixture: edges/edge-over-lines-joined] [fixture: edges/width-before-the-arrow]
[fixture: edges/edge-with-shapes]

太線の最後の `=` に接して書かれた `"` は、
mermaid.js がこの 2 文字を引用符で囲んだ属性値の始まりと読むところでは、
接したままにします。
読み方については、
[HTML 属性の引用符](../../spec/docs/common.ja.md#html-属性の引用符)
を参照してください。
`A["<a"]` の後ろで、後の `>` がタグを閉じるとき、
`B ==="C"` の矢印の後ろのブロックは `'C'` です。
空白を置くと `"` は文字列の始まりになります。
この位置の文字列は、対象にするどの版も拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: edges/thick-line-tag-id] [fixture: edges/thick-line-tag-shortened]

辺の連鎖 `A --> B --> C` は 1 つの文で、1 行に印字します。
`A --> B` と `B --> C` に分けると、図が変わるためです。
印字は連鎖を mermaid.js より良く読むことはしません。
それは lint の規則の仕事です。

[fixture: edges/chain-on-one-line] [fixture: edges/chain-over-lines-joined]

辺のラベルは、語の間の空白とタブの連なりを残します。
対象にする版の mermaid.js の一部は、長いラベルを折り返すと連なりを描き、
整形器は折り返す幅を知りません。
`flowchart.htmlLabels: false` では、
長さによらず描く版もあります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: edges/link-label-runs-kept] [fixture: edges/link-label-long-runs-kept]
[fixture: edges/link-label-html-labels-false-runs-kept]
[fixture: edges/link-label-tabs-kept]

入力
([edges/spaces-around-a-label-input.mmd](../tests/fixtures/block/edges/spaces-around-a-label-input.mmd)):

```mmd
block-beta
A--"x"-->B
C  --  "x"  -->  D
```

出力
([edges/spaces-around-a-label-output.mmd](../tests/fixtures/block/edges/spaces-around-a-label-output.mmd)):

```mmd
block-beta
  A -- "x" --> B
  C -- "x" --> D
```

入力
([edges/chain-on-one-line-input.mmd](../tests/fixtures/block/edges/chain-on-one-line-input.mmd)):

```mmd
block-beta
A-->B-->C
```

出力
([edges/chain-on-one-line-output.mmd](../tests/fixtures/block/edges/chain-on-one-line-output.mmd)):

```mmd
block-beta
  A --> B --> C
```

### スタイル

`classDef`、`style`、`class` の後には、空白 1 つ、クラスの名前か id、
空白 1 つを置きます。
キーワードの後と最初のスタイルの前の空白は Db に入らず、空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
キーワードとその後ろのものの間と、続く値の間に空白 1 つを与えます。
Prettier は `return  x` を `return x;` と印字し、
CSS の `margin: 1px    2px` を `margin: 1px 2px` と印字します。
`classDef` と `style` のスタイルは下の空白の規則に従い、
`class` の値は書かれたまま印字しますが、
クラス名の中の空白とタブの連なりは空白 1 つで印字します。
Db は変わりますが、対象にする版の mermaid.js のすべてが、同じ図を描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録) と
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
`class A,B c1` を残すのは、対象にする版の mermaid.js のすべてが、
`class A, B c1` を違って描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
終端は[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)に従います。
`style` と `class` の空白は Db に入ります。
`style A fill:#f00 , stroke:#333` のスタイルは、
`fill:#f00 ` と ` stroke:#333` で、`class A, B c1` は ` B` を空白つきで探し、
既存の `B` が見つからず、図に載らない新しいブロックに class を付け、
`class A c   d` のクラス名は `c   d` で、
`class A , B   c1` のクラス名は `, B   c1` です。
`A` の後の空白が id を終わらせるからです。
`classDef` 文と `style` 文では、各スタイルの、キーのコロンの前に、空白を置かず、
値が空でなければ、後ろに空白を 1 つ置きます。
スタイルを区切る `,` は、ER と requirement と同じく、
[スタイルとクラス](./er.ja.md#スタイルとクラス)のとおり、前に空白を置かず、
後ろに空白を 1 つ置きます。
`classDef c fill:#f00 , color:white` は、
`classDef c fill: #f00, color: white` になります。
`style` 文のスタイルも、同じ形で印字します。
規則 1 が、空白とタブについて両方を与えます。
キーの `:` は、前に空白を置かず、
後ろに空白を 1 つ置きます（CSS の `color: red`）。
`,` も、前に空白を置かず、
後ろに空白を 1 つ置きます（CSS で Prettier は `font-family: a,b` を
`font-family: a, b;` と印字します）。
詳しくは [どの種類のコロンか](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
スタイルの語と語の間の空白とタブの連続は、空白 1 つで印字し、
語と語の間に空白があるかどうかは、書かれたまま残します。
文字列、コメント、`url(` の括弧の中の連続と、
バックスラッシュの後ろのエスケープは、CSS が値の一部として読むので、
書かれたまま残します。
エスケープは、16 進数字とその直後の空白かタブ 1 文字、
または 16 進数字が続かないときの次の 1 文字です。
コメントと `url(` の括弧の中にある `,` と、
`style` で文字列が囲む `,` の前後の空白も、同じです（下を参照）。
Db は変わりますが、mermaid.js が描く図は同じです。
スタイルの語と語の間の空白 1 つは、上と同じく、
続けて並ぶ値の間の空白とタブに規則 1 が与える空白です。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: styles/style-colon-spaced] [fixture: styles/style-words-run-spaced]
[fixture: styles/style-string-runs-kept] [fixture: styles/style-url-runs-kept]
[fixture: styles/style-hex-escape-run-spaced]

`classDef` のスタイルの `,` の横にある U+2028 と U+2029 は、
そこの空白とタブと一緒に取ります。
`classDef c fill:red,`、U+2029、
`stroke:blue` は `classDef c fill: red, stroke: blue` と印字します。
対象にするどの版の mermaid.js も、
`classDef` の各スタイルの両端の空白を取り除くので、どちらの形も同じ図になり、
間隔は [規則 1](./printed-form.ja.md#1-記号の横の空白)が上のとおり与えます。
`:` の横などスタイルの中にあるものと、
コメントか `url(` の括弧の中の `,` の横にあるものは、
スタイルを書かれたまま残します。
`style` のスタイルの `,` の横にあるものも残します。
対象にする版の一部で、
空白に替えると図が変わるためです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください）。
その文字が隣にある 16 進の色は小文字で印字します。
スタイルを書かれたまま残すときも同じで、[色](#色) のとおりです。
`fill:#F00`、U+2028、`,stroke:a`、U+2028、`b` は `#f00` と印字します。

[test: U+2029 before the comma of a block classDef statement]
[test: U+2028 before a directive before the comma of a block classDef statement]
[test: U+2029 after the comma and before a colon in a classDef line of a block diagram]
[test: U+2028 and U+2029 beside the comma of a block classDef statement]
[test: U+2029 before the comma in a string of a block classDef statement]
[test: U+2029 after the colon of a style of a block classDef statement]
[test: U+2029 after the comma of a block style statement]
[test: U+2028 before the comma in a comment of a block classDef statement]
[test: U+2028 before the comma in the parentheses of url( of a block classDef statement]
[test: U+2028 after a color that ends a block classDef statement]
[test: U+2028 after a color of a block classDef statement whose styles stay as written]
[test: U+2028 before a comma in a class definition that a line break joins, the color before it is printed in lower case]
[test: U+2029 before a comma in a class definition that a line break joins, the color before it is printed in lower case]

スタイルのキーのコロンは、バックスラッシュがエスケープせず、文字列、コメント、
`url(` にも含まれない最初の `:` です。
CSS は `\:` を名前の 1 文字として読み、キーのコロンとは読まず、
文字列と `url(` の括弧の中の文字は値の文字として読み、
コメントの文字は宣言の一部ではないからです。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
`classDef k --c\:d:red,fill:var(--c\:d)` は、
`classDef k --c\:d: red, fill: var(--c\:d)` に、
`classDef k /*a:b*/fill:red` は、`classDef k /*a:b*/fill: red` に、
`style A font-family:'a','c  :  d'` は、
`style A font-family: 'a', 'c  :  d'` に、`style A fill:red,url(http://x)` は、
`style A fill: red, url(http://x)` になります。
Prettier は、CSS の文字列と `url(` の括弧の中の `:` を書かれたまま印字します。
エスケープされたバックスラッシュの後の `:`（`--c\\:red`）はコロンです。
`:` が 1 つだけで、それがエスケープされているスタイルでは、
その後ろに何も足しません（`a\:b` は書かれたまま）。
閉じていないコメントは、
スタイルの残りを含みます（`classDef k /*a:b fill:red` は書かれたまま）。
閉じていない文字列と `url(` も、CSS の読み方でスタイルの残りを含みます。
`style A font-family:'a  :  b` は `style A font-family: 'a  :  b` になります。
`classDef k font-family:'a  :  b` は `classDef k font-family: 'a  :  b`
になります。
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
は、`:` をキーのコロンとして印字した形（`classDef k font-family:'a: b`）と、
対象にするどの版でも違って描かれます。
単一引用符で始まる閉じていない文字列か `url(` を持つ `style`
（`style A font-family:'a: b`、`style A fill:url(http://x: y`）、
ほかの値の後ろにある単一引用符で始まる閉じていない文字列を持つ `classDef`
（`classDef k font-family:x,'a: b`）、
キーの `:` の直後にある閉じていない `url(` を持つ `classDef`
（`classDef k fill:url(http://x: y`）は、
同じく `:` をキーのコロンとして印字した形と、
対象にする版の一部が違って描きます。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。

[fixture: styles/class-def-colon-escaped-kept]
[fixture: styles/style-colon-escaped-kept]
[fixture: styles/class-def-colon-escaped-backslash-spaced]
[fixture: styles/class-def-colon-escaped-space-kept]
[fixture: styles/class-def-colon-escaped-only-kept]
[fixture: styles/class-def-colon-escaped-only-run-spaced]
[fixture: styles/class-def-colon-escaped-only-tab-run-spaced]
[fixture: styles/class-def-colon-in-comment-kept]
[fixture: styles/class-def-colon-after-comment-spaced]
[fixture: styles/class-def-colon-in-open-comment-kept]
[fixture: styles/style-colon-in-comment-kept]
[fixture: styles/style-colon-in-string-kept]
[fixture: styles/style-colon-in-open-string-kept]
[fixture: styles/style-colon-in-url-kept]
[fixture: styles/style-colon-in-open-url-kept]
[fixture: styles/class-def-colon-in-open-string-after-key-kept]
[fixture: styles/class-def-colon-in-open-url-after-key-kept]
[fixture: styles/style-colon-in-open-string-after-value-kept]
[fixture: styles/style-colon-in-open-string-without-key-kept]
[fixture: styles/style-colon-in-open-url-as-first-and-only-style-kept]
[fixture: styles/class-def-colon-in-open-string-after-value-kept]

同じ行で、スタイルの最後の語の後ろ、
ディレクティブを始めない `%%` の前にある空白、タブ、改ページの連続は、
別の理由で行を書かれたまま残す場合を除き、空白 1 つで印字します。
[スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
を参照してください。

[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
スタイルの 2 つの語の間の空白とタブを、空白 1 つにします。
Prettier が CSS の `margin: 1px    2px;` を `margin: 1px 2px;`
と印字する形です。
`%%` とその後ろのテキストは、それを含むスタイルの語です。

[test: prints a form feed before a comment as one space]

ここではバックスラッシュは `,` をエスケープしません。
`fill:a\,b ,stroke:c` は `fill: a\, b, stroke: c` と印字します。
バックスラッシュの後で `:` の前にある空白は残します。
その空白の後ろの空白は除きます。
キーの `:` の前に空白は置かないからです（空白とタブについては上の規則 1）。
残る空白は、コロンの横の空白ではありません。
CSS はバックスラッシュの後の文字を、名前の文字として読むからです。

[fixture: styles/style-backslash-before-comma]
[fixture: styles/style-colon-escaped-space-kept]
[fixture: styles/style-colon-escaped-space-run-dropped]

同じく、16 進のエスケープの後ろで `:` の前にある最初の空白も残し、
その後ろの空白は除きます。
16 進のエスケープは、バックスラッシュと 1〜6 桁の 16 進数字です。
`classDef k fil\6c   :red` は `classDef k fil\6c : red` と印字し、
タブは書かれたまま残します。
CSS はエスケープの後ろの空白 1 つをエスケープの一部として読むので、
それは `:` の前の隙間ではなく、これを除いた `classDef` は、
対象にする版の一部が違って描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
数字が 7 桁以上あるとエスケープは 6 桁目で終わり、
`\\` の後ろの数字はエスケープではないので、そこの空白は `:` の前の隙間で、
除きます。
`classDef k fil\0000006c :red` は `classDef k fil\0000006c: red` と印字します。

[fixture: styles/class-def-colon-hex-escape-space-kept]
[fixture: styles/class-def-colon-hex-escape-run-dropped]
[fixture: styles/class-def-colon-hex-escape-tab-kept]
[fixture: styles/class-def-colon-hex-escape-six-digits-kept]
[fixture: styles/class-def-colon-hex-escape-seven-digits-dropped]
[fixture: styles/class-def-colon-hex-escape-after-backslash-dropped]
[fixture: styles/style-colon-hex-escape-space-kept]

最後のスタイルがバックスラッシュで終わる `style` は、
その後の `,` の前に空白があるかないかを保ち、空白の連続は最初の 1 文字にします。
block arrow と group の形が、スタイルを書かれたまま `;` でつないで、
`style` 属性へ入れ、バックスラッシュが `;` をエスケープするからです。
block arrow と group では、対象にするどの版も、
`style A stroke-width:3px\ ,stroke:#0f0` と
`style A stroke-width:3px\,stroke:#0f0` で別の図を描き、それ以外のノードでは、
対象にする版の一部が別の図を描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
`style A stroke-width:3px\ ,stroke:#0f0` は、
`style A stroke-width: 3px\ , stroke: #0f0` と印字します。
連なりの最初の 1 文字はバックスラッシュがエスケープする文字で、
残りは `,` の前にあり、
そこには空白を印字しません（空白とタブについての
[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
文末では、バックスラッシュの後の空白は書かれたまま残します。

[fixture: styles/style-backslash-space-kept]
[fixture: styles/style-backslash-space-plain-node-kept]
[fixture: styles/style-backslash-at-end-kept]

`classDef` は先に空白を取り除くので、1 つの形で印字します。

[fixture: styles/class-def-backslash-space-dropped]

`color:` か `text-align:` で始まるスタイルは、前に空白があるかないかを保ち、
名前 `color` か `text-align` は、`:` との間に空白があるかないかを保ち、
空白の連続は空白 1 つにします。
mermaid.js がこのようなスタイルをノードのラベルのスタイルに入れ、
block arrow がそれを書かれたまま使うからです。
（[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)）。
`style K fill:#ff0,color:red` は、`style K fill: #ff0,color: red` と印字し、
`style K color :red` は `style K color : red` と印字します。
空白の連なりは、スタイルの語と語の間の連なりと同じく、
空白 1 つになります（上を参照）。

[fixture: styles/style-label-styles-kept]
[fixture: styles/style-color-plain-node-alone-kept]
[test: block: a-color-before-a-semicolon-that-the-line-rule-ignores-stays-in-a-style-that-holds-two-semicolons]
[test: a color before a semicolon, a space, and a semicolon in a style statement of one line stays as written]
[test: a color before two semicolons in a class definition of one line stays as written]
[test: a color, without the semicolon after it that the line rule ignores, before a directive, in a style statement of one line]
[test: a color, without the semicolon after it that the line rule ignores, before a directive, in a class definition of one line]
[test: a color before a semicolon that the line rule ignores, a comment after it, in a style statement of one line]
[test: a color before a semicolon that the line rule ignores, a directive after it, in a class definition that a comment line breaks]
[test: a color before a semicolon that the line rule ignores, in a style statement that a comment line after U+2028 cuts]
[test: a color before a semicolon after whitespace in a class definition that a comment line breaks]
[test: a color that a space and a character follow in a class definition that a comment line breaks]
[test: a color that a no-break space and a character follow in a class definition that a comment line breaks stays as written]

スタイルを始める `,` とその `:` の間に、
周りが空白とタブだけのディレクティブがあるとき、
スタイルにディレクティブの外の改行があるときと、
行の規則がその行の残る `;` を無視するときは、
文のスタイルの空白を書かれたままにし、色は[色](#色)と同じに印字します。
[複数行の文](#複数行の文)のとおりに行をつなぐ文は、この限りではありません。
また、改行のある文では、行の規則が無視する `;` が接する色を、
書かれたまま残します（[複数行の文](#複数行の文)を参照）。
1 行の文は、これを小文字に印字します。
ただし、`;` が 2 つ続くときは書かれたままです。
（`style a fill:#F00,  stroke:#ABC;  %%{x}%%` は
`fill:#f00,  stroke:#abc; %%{x}%%` になりますが、
`#ABC;;` と `#ABC; ;` は残ります）。
最初のスタイルの前の隙間のディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
その隙間に改行が残るときは、そこのディレクティブを理由に、
スタイルを書かれたままにはしません（[複数行の文](#複数行の文)を参照）。
文の中のほかのディレクティブは、スタイルを書かれたまま残す理由になりません。
ディレクティブはその場に残し、mermaid.js はそれを除いてスタイルを読むので、
隙間は整えて印字します。
ただし、ディレクティブが名前を終わらせる所、`:` に接する所、値を始める所では、
`:` の周りの空白を書かれたまま残します。
2 つのスタイルの間の `,` に接するディレクティブはそこに残し、その両側の隙間は、
ディレクティブがないときと同じに印字します。
`style A fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` は
`style A fill: #f00%%{x}%%, %%{y}%% stroke: #333` と印字します。
ディレクティブだけのスタイルは、mermaid.js には空のスタイルなので、
空のスタイルと同じに印字し、後ろの `,` の前にも空白を置きます。
`classDef c fill:#f00,%%{wrap}%%,stroke:#333` は
`classDef c fill: #f00, %%{wrap}%% , stroke: #333` と印字します。
ディレクティブの中の `,` は、スタイルを区切りません。
`style A fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` は
`style A fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue` と印字します。
行の規則が `;` を残すとき（`:` と `#` の間に空白があるとき）、
`;` はテキストの一部であり、それに接する色は、
1 行の文でも書かれたまま残します（`classDef c fill: #F00;` です。
`style a fill: #F00,stroke: #ABC;` は `style a fill: #f00,stroke: #ABC;`
になります）。
空白、タブ、フォームフィードがその `;` から離す色は小文字になり（`#f00 ;`）、
ほかの文字が離す色は書かれたままです。
色の後の最初の文字が決めます。
最後のスタイルの後ろのディレクティブは文の一部ではなく、文は普通に整形します。
U+2028 と U+2029 より前にある、ディレクティブを始めない `%%` は、
それを含むスタイルの一部で、そのスタイルの中の空白は、
ほかのスタイルと同じに印字します（`style B fill:green   %%   note` は
`style B fill: green %% note` に、
`style B fill:red %%   note,   stroke:blue` は
`style B fill: red %% note, stroke: blue` になります）。
詳しくは [同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)
を参照してください。
文の最後の空白は、
flowchart の [スタイルの行末の空白](./flowchart.ja.md#スタイルの行末の空白)
と同じに落とします。

[fixture: styles/style-comment-mark-and-directive-after-last-style-formatted]
[fixture: styles/style-percent-text-spaced]
[fixture: styles/class-definition-spaces] [fixture: styles/style-spaces]
[fixture: styles/class-spaces] [fixture: styles/style-commas-spaced]
[fixture: styles/class-definition-commas-spaced]
[fixture: styles/class-definition-comma-spaced]
[fixture: styles/class-definition-comma-beside-directive]
[fixture: styles/style-statement-commas-spaced]
[fixture: styles/styles-with-a-directive]
[test: U+2029 before the comma of a block classDef statement]
[test: block: a-directive-between-two-styles-lowers-the-colors]
[test: block: a-directive-inside-a-style-lowers-the-colors]
[test: block: a-color-that-a-directive-and-a-character-follow-stays]
[test: block: a-style-that-is-all-whitespace-is-printed-as-an-empty-style-and-lowers-the-colors]
[test: block: a-color-before-a-semicolon-that-the-line-rule-ignores-stays-in-a-style-that-holds-two-semicolons]
[fixture: styles/class-ids-as-written]
[test: a color that a semicolon that the line rule keeps touches in a class definition of one line stays as written]
[test: a color that a semicolon that the line rule keeps touches in a style statement of one line stays as written, and the color before a comma is printed in lower case]
[test: a color that a semicolon that the line rule keeps touches in a style statement of one line stays as written, with a directive after it]
[test: a color that a semicolon that the line rule keeps touches in a class definition that a line break joins stays as written]
[test: a space between a color and the semicolon that the line rule keeps in a class definition of one line, the color is printed in lower case]
[test: a tab between a color and the semicolon that the line rule keeps in a class definition of one line, the color is printed in lower case]
[test: a form feed between a color and the semicolon that the line rule keeps in a class definition of one line, the color is printed in lower case]
[test: a vertical tab between a color and the semicolon that the line rule keeps in a class definition of one line, the color stays as written]
[test: a no-break space between a color and the semicolon that the line rule keeps in a class definition of one line, the color stays as written]
[test: U+2003 between a color and the semicolon that the line rule keeps in a class definition of one line, the color stays as written]
[fixture: styles/style-directive-before-the-styles]
[fixture: styles/class-definition-directive-style-spaced]
[fixture: styles/class-definition-directive-style-two-semicolons-spaced]
[fixture: styles/style-statement-directive-style-two-semicolons-spaced]

`class` 文のクラス名は語として読み、
中の空白とタブの連なりは空白 1 つにして印字します。
`class A c   d` は `class A c d` と印字します。
この節の初めに書いたとおり、Db は変わりますが、
対象にする版の mermaid.js のすべてが、
同じ図を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
連なりは、設定が `white-space` を宣言する図でも、
空白 1 つにして印字します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
例外は、図の CSS が `class` 属性の値を読める図です。
mermaid.js は連なりを属性に書きます。
設定の `themeCSS` か `fontFamily`、または `classDef` の入れ子の規則か、
`classDef` の規則を閉じる `}` の後ろの規則にある `[class*="c d"]`
のようなセレクターが、2 つのテキストを区別するので、
連なりは書かれたまま残します。
詳しくは
[CSS が読めるクラスのテキスト](./compatibility.ja.md#css-が読めるクラスのテキスト)
を参照してください。
クラス名の両端の空白とタブは、mermaid.js が属性に書かないので、
どの場合でも落とします。

[fixture: styles/class-name-with-a-comma-runs-collapsed]
[fixture: styles/class-name-runs-collapsed]
[fixture: styles/white-space-theme-css-class-name-runs-collapsed]
[fixture: styles/trailing-whitespace-dropped]
[fixture: styles/class-name-runs-kept-selector-contains]
[fixture: styles/class-name-runs-kept-selector-on-the-header-line]
[fixture: styles/class-name-runs-kept-class-def-closes-its-rule]
[fixture: styles/class-name-runs-kept-selector-after-comment-start-in-line-comment]
[fixture: styles/class-name-runs-kept-escape-in-directive]
[fixture: styles/class-name-runs-kept-escape-in-selector-name]
[fixture: styles/class-name-runs-kept-with-tabs]
[fixture: styles/class-name-runs-collapsed-selector-words]
[fixture: styles/class-name-runs-collapsed-style-element-in-label]
[fixture: styles/class-name-with-a-comma-runs-kept]
[fixture: styles/class-name-ends-dropped-where-runs-kept]

`:` で始まるスタイルも、ほかのスタイルと同じく、
`:` の後ろに空白を 1 つ置き（空白とタブについては上の規則 1）、
語と語の間の連続は空白 1 つで印字します（空白とタブについては上の規則 1）。
`style A :  red   x` は `style A : red x` と印字します。

[fixture: styles/style-colon-first-run-spaced]

`style A ::b` のように `::` で始まるスタイルでは、
最初の `:` が空の名前のコロンで、`:b` がその値なので、
`style A : :b` と印字します。
`style A :` のように最初の `:` の後ろに何もないときは、後ろに空白を足しません。

[fixture: styles/style-colon-at-start-forms]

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
`,` と `:` の間に、周りが空白とタブだけのディレクティブがあれば、
文のスタイルを書かれたまま残します。

[fixture: styles/style-colon-after-comma-touching]
[fixture: styles/style-colon-after-comma-spaced]
[fixture: styles/style-colon-after-comma-empty-value-and-double-colon]
[fixture: styles/style-colon-after-comma-directive-kept]

`classDef` のスタイルは、図のスタイルシートに入ります。
mermaid.js はスタイルを順に並べるので、CSS は 1 つのテキストとして読みます。
最初の `:` がルールのセレクターを終わらせるスタイルは、
名前と値の組ではなくルールです。
`classDef k a:hover {color:red}` は、
宣言 `color:red` を持つルール `a:hover` になり、
`classDef k :is(span) {color:red}` は、ルール `:is(span)` になります。
そのようなスタイルでは、`:` の前後の空白の有無を書かれたまま残し、
空白とタブの連続は空白 1 つで印字します。
`classDef k a :  hover {color:red}` は、
`classDef k a : hover {color:red}` と印字します。
`:` の前の空白はセレクターの一部です。
対象にする版の中には、`:` の後ろに空白があるとルールを描かない版があります。
そのため、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーのコロンに与える形にすると、
図が変わります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: styles/class-def-rule-colon-touching-kept]
[fixture: styles/class-def-rule-colon-spaced]
[fixture: styles/class-def-rule-first-style-spaced]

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
`classDef k fill:red,a {color  :  red}` は、
`classDef k fill: red, a {color: red}` と印字します。
その `:` はブロックの中にあり、空白はセレクターの一部ではないからです。
`classDef k --x : {a:b}` は、`classDef k --x: {a:b}` と印字します。
CSS はカスタムプロパティの値をそのまま読むからです。
`classDef k content   :   "{"` は、`classDef k content: "{"` と印字します。
`{` を文字列が囲むからです。
`classDef k a:hover,b:hover {color:red}` は、
`classDef k a: hover, b:hover {color:red}` と印字します。
最初の `:` と `{` の間の `,` がテキストを終わらせるからです。
文字列は `:` も囲みます。
`classDef k div[xmlns="http://www.w3.org/1999/xhtml"] {background:yellow}` は、
文字列を書かれたまま残し、`{background: yellow}` と印字します。
波括弧の中でも `,` はスタイルを終わらせ、
その後のスタイルはほかのスタイルと同じ形で印字します。

[fixture: styles/class-def-rule-colon-in-block-spaced]
[fixture: styles/class-def-rule-comma-in-block-spaced]
[fixture: styles/class-def-rule-brace-before-colon-and-custom-property-spaced]
[fixture: styles/class-def-rule-brace-in-string-or-comment-spaced]
[fixture: styles/class-def-rule-brace-escaped-or-in-url-spaced]
[fixture: styles/class-def-rule-comma-before-brace-spaced]
[fixture: styles/class-def-rule-colon-in-string-kept]

文字列、コメント、`url(`、丸括弧、
角括弧が囲む `,` はテキストを終わらせないので、
セレクターはその後のスタイルへ続きます。
`classDef k :is(div,span)  :  hover {color:red}` は、
`classDef k :is(div, span) : hover {color:red}` と印字します。
`,` の後は空白 1 つで、
2 つ目のスタイルの `:` の周りの空白は書かれたまま残ります。
`classDef k :is(div,a:hover) {color:red}` の `a:hover` の `:` は、
丸括弧が開いているので、書かれたまま残します。
`classDef` では、mermaid.js はスタイルごとに両端の空白を取り除きます。
スタイルを終わらせる `,` を文字列が囲む場合も同じなので、
その `,` の前後の空白はスタイルシートに入りません。
そのため、ほかの `,` と同じく、前には置かず、後に空白 1 つを置き、
文字列の残りは書かれたまま残します。
`classDef k div:not([x="a,  b  c"]) {background:yellow}` は、
`classDef k div:not([x="a, b  c"]) {background: yellow}` と、
`classDef k content:"a ,  b"` は `classDef k content: "a, b"` と印字します。
どちらの形も描いて確かめ、
対象にする版のすべてが同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: styles/class-def-rule-comma-in-selector-kept]
[fixture: styles/class-def-string-comma-spaced]

文を終わらせる `;` は落とし、その前のスタイルも同じに読みます。
`classDef k a:hover {color:red};` は、
`classDef k a:hover {color:red}` と印字します。
そのようなスタイルの中のディレクティブは、文を書かれたまま残す理由になりません。
`classDef k fill:red ,  a:hover {col%%{init: {}}%%or:red};` は
`classDef k fill: red, a:hover {col%%{init: {}}%%or:red}` と印字します。

[fixture: styles/class-def-rule-semicolon-kept]
[fixture: styles/class-def-rule-directive-kept]

`style` 文は、対象にする版のすべてで両方の形を同じに描くので、
そのスタイルはほかのスタイルと同じ形で印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`style A fill:red,a:hover {color:red}` は、
`style A fill: red, a: hover {color:red}` と印字します。

[fixture: styles/style-rule-colon-spaced]

コメントと `url(` の括弧が囲む `,` は、`style` でも `classDef` でも、
前後の空白とともに書かれたまま残します。
`style A fill:url(a ,  b)` は、`style A fill: url(a ,  b)` と、
`classDef k fill:url(a,b)` は、`classDef k fill: url(a,b)` と、
`style A fill:red /* a ,  b */` は、
`style A fill: red /* a ,  b */` と印字します。
コメントの後ろや閉じ括弧の後ろにある `,` は、ほかの `,` と同じ形で印字します。
`url(` の括弧の両端の空白とタブは取り除きます。
たとえば、
`style A fill:url( a,b )` は `style A fill: url(a,b)` と印字します（詳しくは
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
`style` では、`,` の後に空白 1 つを置く形は、
`url(a,b)` を別の書き方にしたものではありません。
10.9.8 と 11.7.0 は `url(` のテキストを `style` 属性に書かれたまま入れるので、
そこでは `style A fill:url(a,b)` と `style A fill:url(a, b)` を違って描きます。
対象にするほかの版は、両方の形を同じに描き、
`classDef` は対象にする版のすべてで両方の形を同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
閉じていない `url(` とコメントは、スタイルの終わりまで続くので、
その後ろの `,` は、前後の空白とともに書かれたまま残します。
`style A fill:url(a ,  b` は `style A fill: url(a ,  b` と、
`classDef k fill:red /* a ,  b` は `classDef k fill: red /* a ,  b`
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
`classDef k fill:red /* a ,  b;` は `classDef k fill: red /* a ,  b`
と印字します。

[fixture: styles/style-comma-outside-string-spaced]
[fixture: styles/style-comma-in-url-or-comment-kept]
[fixture: styles/class-def-comma-in-url-or-comment-kept]
[fixture: styles/style-comma-in-unclosed-url-or-comment-kept]
[fixture: styles/class-def-comma-in-unclosed-url-or-comment-kept]
[test: U+2028 before the comma in the parentheses of url( of a block style statement]
[test: U+2029 after the comma in the parentheses of url( of a block style statement]
[test: U+2028 before the comma in a comment of a block style statement]
[test: U+2029 after the comma in a comment of a block style statement]
[test: U+2028 before the comma in the parentheses of url( of a block classDef statement]
[test: U+2029 after the comma in the parentheses of url( of a block classDef statement]
[test: U+2028 before the comma in a comment of a block classDef statement]
[test: U+2029 after the comma in a comment of a block classDef statement]

文字列が囲む `,` はその文字列の文字なので、
`style` では前後の空白は書かれたまま残します。
`style A content:"a ,  b"` は、`style A content: "a ,  b"` と印字します。
10.9.8 と 11.7.0 は、そのような `,` を図形の `style` 属性に `;` として入れ、
その前後の空白は書かれたまま残します。
そのため、もう一方の形の `style A content: "a, b"` は、
この 2 つの版で文字列を違って描きます。
11.17.2 以降は、各スタイルの両端の空白を取り除き、
両方の形を同じに描きます（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
`classDef` は、対象にする版のすべてで空白を取り除くので、
ほかの `,` と同じ形で印字します。
`classDef k content:"a ,  b"` は、
`classDef k content: "a, b"` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: styles/style-string-comma-kept]
[fixture: styles/class-def-string-comma-spaced]

`:` の後ろに空白がなく、閉じていない文字列が続くときは、ほかの値と同じく、
`:` の後ろに空白を 1 つ置きます。
`classDef k content:'a` は `classDef k content: 'a` と、
`style A content:'a` は `style A content: 'a` と印字します。
11.7.0 は、`classDef` をスタイルシートに 2 回、
図形の分とラベルの文字の分として書きます。
1 回目の閉じていない文字列は 2 回目の引用符まで続くので、
2 回目の `:` の後ろの空白は、その文字列の文字です。
CSS はどちらの形でも宣言を捨てるので、画素は同じです。
10.9.8 と 11.7.0 は、
`style` のテキストを空白が書かれたまま `style` 属性に入れますが、
その違いは比べません。
対象にするほかの版は、
両方の形を同じに描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: styles/string-unclosed-after-colon-spaced]

文字列は、同じ種類の次の引用符で終わります。
その引用符は、バックスラッシュが打ち消していないものです。
閉じていない文字列は、スタイルの末尾まで続きます。
文字列の終わりの前にある `,` はその文字列の文字なので、書かれたまま残します。
`style A content:"a\",  b"` と `style A content:"a ,  b ,  c"` が、その例です。
閉じていない `style A content: "a ,  b` と、
文字列の中の `/*` がコメントを始めない `style A content:"a /* ,  */ b"` も、
書かれたまま残します。
文字列の終わりの後ろにある `,` は、ほかの `,` と同じ形で印字します。
`style A content:"a\\",  b:c` では、
バックスラッシュ 2 つと引用符が文字列を終わらせるので、
`style A content: "a\\", b: c` と印字します。
コメントの中の引用符は文字列を始めません。
コメントの後ろにある `,` は、ほかの `,` と同じ形で印字するので、
`style A fill:red /* "a ,  b" */,stroke:blue` は、
`style A fill: red /* "a ,  b" */, stroke: blue` と印字します。
`style A opacity  :  1 ,  content:"a ,  b" ,  stroke-width  :  1` は、
`style A opacity: 1, content: "a ,  b", stroke-width: 1` と印字します。
文字列の終わりの後ろにある空白とタブの連なりは、
スタイルの 2 つの語の間にあるので、ほかの語の間の連なりと同じく、
空白 1 つで印字します。
`style A content:"a ,  b"   x   y` は、
`style A content: "a ,  b" x y` と印字します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`;` で終わる `style` は、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)のとおり `;`
を残し、文字列は書かれたまま残します。
`style A content:"a ,  b";` は `style A content: "a ,  b";` と印字します。
最後のスタイルの後ろの `%% c` は、文字列の後ろにあるそのスタイルの一部なので、
`style A content:"a ,  b" %% c` は、
`style A content: "a ,  b" %% c` と印字します。
文字列の中やスタイルの間にあるディレクティブは、
文を書かれたまま残す理由になりません。
`style A content:"a ,  b",  %%{init: {}}%% fill:red` は
`style A content: "a ,  b", %%{init: {}}%% fill: red` と印字します。

[fixture: styles/style-string-end-kept]
[fixture: styles/style-string-unclosed-kept]
[fixture: styles/style-string-end-spaced]
[fixture: styles/style-comma-outside-string-spaced]
[fixture: styles/style-string-run-after-spaced]
[fixture: styles/style-string-comma-semicolon-and-comment-mark-kept]
[fixture: styles/style-string-comma-directive-kept]

スタイルのない `style` は `style A` と出力し、id は 1 つの空白の後に置き、
その後ろには何も置きません。
[規則 1](./printed-form.ja.md#1-記号の横の空白) が、
`style` と ID の間の空白とタブを、空白 1 個にします。
Prettier が `return  x` を `return x;` と印字するのと同じです。

[fixture: styles/style-without-styles] [corpus fixture: block/db-style-none]

最初のスタイルが空白だけのとき、たとえば `classDef c ,fill:#f00` では、
空の最初のスタイルを除くと SVG が変わるので、残します。
名前の後の `,` の前には空白を 1 つ置き、`,` とその後のスタイルは、
ほかの最初のスタイルの後と同じ形で出力します。

[fixture: styles/styles-with-a-leading-comma]
[corpus fixture: block/db-class-def-leading-comma]

入力
([styles/class-definition-spaces-input.mmd](../tests/fixtures/block/styles/class-definition-spaces-input.mmd)):

```mmd
block-beta
A
classDef   c1    color:#fff , fill:#000
```

出力
([styles/class-definition-spaces-output.mmd](../tests/fixtures/block/styles/class-definition-spaces-output.mmd)):

```mmd
block-beta
  A
  classDef c1 color: #fff, fill: #000
```

入力
([styles/style-spaces-input.mmd](../tests/fixtures/block/styles/style-spaces-input.mmd)):

```mmd
block-beta
A
style  A   fill:#f00 , stroke:#333
```

出力
([styles/style-spaces-output.mmd](../tests/fixtures/block/styles/style-spaces-output.mmd)):

```mmd
block-beta
  A
  style A fill: #f00, stroke: #333
```

入力
([styles/class-ids-as-written-input.mmd](../tests/fixtures/block/styles/class-ids-as-written-input.mmd)):

```mmd
block-beta
A
B
class A,B c1
class   A, B   c1
```

出力
([styles/class-ids-as-written-output.mmd](../tests/fixtures/block/styles/class-ids-as-written-output.mmd)):

```mmd
block-beta
  A
  B
  class A,B c1
  class A, B c1
```

クラス名が複数ある `class` は、書かれたまま印字します。
`class A x,y` は、コンマの後に空白を入れると対象にするどの版でも図が変わるので、
そのまま残します。
詳しくは [コンマで区切る一覧](./compatibility.ja.md#コンマで区切る一覧)と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: styles/class-names-without-space-kept]

### スタイル文の末尾のセミコロン

`classDef` または `style` 文の行末の `;` は、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
が無視するときに削除します。
`:` と後の `#` の間に空白がない形です。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)による形です。
[フローチャート](./flowchart.ja.md#セミコロン)が文を終える `;`
を落とすためです。
この終端を削除しても Db は変わらず、スタイルが複数でも同じです。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

削除する `;` の直前の空白も一緒に削除します。
空白とタブについては、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
`;` の前に隙間を置きません。
Prettier が `a ;` を `a;` と印字するためです。

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

その行は、スタイルの空白を含め、その `;` がない行として整形します。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

文の前後の空行とコメント行は、
通常の配置に従います（[空行](#空行)と[コメント](#コメント)を参照）。

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

空の説明ブロックも通常の配置に従い、スタイルの終端は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

文に `#` がない `classDef` では、最後のスタイルの末尾の `;` も削除します。
そのスタイルで唯一のセミコロンで、前に空白以外のテキストがある場合に限ります。
mermaid.js が最初の `;` を取り除くためです。
[フローチャート](./flowchart.ja.md#セミコロン)と
[スイムレーン](./flowchart.ja.md#セミコロン)でも、この文の終端を落とすので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: semicolons-at-the-end-of-a-style-statement/classdef-text-terminators]

`classDef c fill:red;;` と `style A fill:red;` の `;` は残します。
`classDef c fill:red;;` の最後のセミコロンを削除すると、
対象にするどの版でも SVG が変わります。
`style A fill:red;` では、対象にする版の一部で SVG が変わり、
ほかの版では空の宣言が抜けるだけです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

[fixture: semicolons-at-the-end-of-a-style-statement/style-text-kept]

行の唯一の `;` の後ろにディレクティブが続く場合は、
その `;` を消してディレクティブを残します。
mermaid.js は、その `;` のない行を読むからです。
`;` に接するディレクティブは、スタイルの後で行を終えることになり、
前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。
`fill:#f00;%%{x}%%` は `fill: #f00 %%{x}%%` と印字します。

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-dropped]

`;` の後ろに同じ行で続く `%%` のテキストはスタイルの一部で、
`;` は同じく消します。

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]

`classDef` では、最後のスタイルの後で、
無視される `;` の隣にある `;` を一緒に消します。
ただし、実体参照を終えるものと、
後に続くコメントをスタイルの外に保つものは残します。
`style` は、行の規則が無視しない `;` を残します。
図のスタイルの一部だからです。
`classDef c stroke:#333,fill:red;;` は `classDef c stroke: #333, fill: red`
と印字し、
`style A stroke:#333,fill:red;;` は `style A stroke: #333, fill: red;`
と印字します。
`classDef c fill:#f00;;` と `style A fill:#f00;;` の最初の `;` は実体参照
`#f00;` を終えるので、
`classDef c fill: #f00;` と `style A fill: #f00;` と印字します。
この `;` を消した形とは違う図になるからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
何行かにわたる文では、スタイルを書かれたとおりに印字するので、
残る `;` が 1 つでもあれば、すべての `;` を残します。
1 つだけ消すと、次は残った `;` を行の規則が無視するからです（`style`、
コメント行、`A x:a,mystyle:red,stroke:#333;;`）。

[fixture: semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-after-a-comment-line-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/semicolon-of-a-value-kept]

閉じていないディレクティブの後の `;` は、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
`;` を除くと、ディレクティブの前の文が取るものは、
次の 3 つのどれかで変わります。
`%%{wrap foo;` のように語を引数とするときは、次の行が文に乗ります。
`%%{wrap;` のように名前の後に語がなく、空白の後に語の文字が続くときは、
次の語の後に続くものが文に乗ります。
テキストの終わりでは、文の終わりにある値（`style`）が、
`;` なしでディレクティブのところで終わります。
次の形では、`;` を除いた文章は、対象にするすべての版で違って描かれます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- `style A fill:red %%{wrap foo;`、`style A fill:#f00 %%{wrap foo;`、
  `classDef c fill:red %%{wrap foo;`、`classDef c fill:#f00 %%{wrap foo;`。
  いずれも、文のある行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-before-line-kept]

- `style A fill:red%%{wrap foo;` と `classDef c fill:#f00%%{wrap foo;`。
  いずれも、ディレクティブの前に空白を置かない形で、文のある行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-argument-before-line-kept]

- `style A fill:red %%{wrap;` は、`B` と `C` の 2 行の前と、
  `B["x"]` の行の前にある形です。
  `classDef c fill:#f00%%{wrap;` は、`B` と `C` の 2 行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-text-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-words-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-class-def-before-text-kept]

対象にする版の一部では、`;` を除いた文章は、次の形で違って描かれます。

- テキストの末尾の `style A fill:red %%{wrap foo;`。
  11.17.2、12.0.0、12.3.0 です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-at-end-kept]

次の形でも、閉じていないディレクティブの後の `;` は書かれたとおりに印字します。
どの形も、`;` があってもなくても、ディレクティブが同じテキストを取ります。
テキストの末尾の `classDef c fill:red %%{wrap foo;` と
`classDef c fill:#f00 %%{wrap;`、
1 語の前の `style A fill:red %%{wrap;` の形です。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-class-def-at-end-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-before-word-kept]

U+2028 と U+2029 の前の `;` も、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
次の形では、`;` を除いた文章は、形ごとに書いた版で違って描かれます。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- 行末かテキストの終わりの `style A fill:red;` と、U+2028 か U+2029（11.17.2、
  12.0.0、12.3.0 の形）。

  [test: style semicolons: block, a `;` and U+2028 or U+2029 at the end of a line]
  [test: style semicolons: block style, U+2028 at the end of the text]
  [test: style semicolons: block style, U+2029 at the end of the text]

- `style A fill:red;`、U+2028 か U+2029、同じ行の文か `;` の形と、
  `classDef c fill:red;`、U+2028 か U+2029、`;` の形（対象にするすべての版）。

  [test: style semicolons: block, a `;` and U+2028 or U+2029 before a statement or a `;` on the same line]
  [test: style semicolons: block, a `;` and U+2028 or U+2029 after a `style`, before a `;`]

行の規則が無視する `;` のうち、U+2028 か U+2029 の直前で文を終わらせるものは、
文字の後にコメントの行が続かないときは落とします。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
そのほかの `;` は書かれたとおりに印字します。
ただし、`classDef` の行を終わらせる、文字の後の `;` は、
行の規則が文字の前の `;` を無視し、
2 つの間にコメントもディレクティブもないときは落とします。
`classDef c fill:#f00;`、U+2028、`;` は `classDef c fill: #f00` と印字します。
詳しくは [スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
を参照してください。
`style A fill:#f00;`、U+2028 か U+2029、`;` では、
文字の後の `;` も書かれたとおりに印字します。
この `;` があると、文字は `fill` の値の中に残り、値は色にならないので、
ノードは既定の塗りのままです。
`;` を除くと、文字は値の末尾になって mermaid.js が落とし、
対象にするどの版もノードを `#f00` で塗ります（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[test: style semicolons: block, a `;` after a `;` and U+2028 or U+2029]
[test: keeps the `;` of a block-beta classDef around a directive and U+2028]
[test: formats the styles of a pair of `;` around U+2028 after the classDef of a
block diagram] [test: style semicolons: block before U+2028]
[test: style semicolons: block before U+2029]

文と無視される終端の間にある閉じたディレクティブは残し、`;` は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

出力
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/block/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
block
  A
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

### 複数行の文

mermaid.js が複数行にわたって読む文は、1 行に印字します。
改行は字句解析器にとって空白で、`columns` の文、辺、幅、形、
composite の見出しの中の改行もそうです。
改行は空白 1 つに置き換えます。
ほかの図も同じ規則で文の行をつなぎます（[複数行の文](./xychart.ja.md#複数行の文)
を参照）。
node、shape、width、辺の部分、`columns` の文、class と style の先頭、
composite の見出しなどの構造隙間では、コメント行の改行を残します。
コメントは行の終わりまでを取るので、その後ろの部分は次の行に置きます。
Prettier も、行コメントの後ろのものを次の行に印字します（`x = a +`、行コメント、
`b;` は、`b` をコメントの次の行に印字します）。
コメントの行に後ろの部分を続けると、mermaid.js は、`block: %% head G["group"]`、
`columns %% count 2`、`A %% shape ["x"]`、`A --> %% target B`、
`A %% w :2` では別の図を描き、`class %% ids A hot`、
`style %% styled id A fill:red`、
`classDef %% class name hot fill:blue` を拒否します。
後続の部分と独立した注釈類行は、ノードの行や composite の内側でも、
その文より 1 段深くそろえます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
引用符の中のテキストが複数行にわたるときは、その行のまま残します。
`["first`、改行、` raw"]` は `["first raw"]` と別の図を描くからです。
各隙間の最初の行の末尾と指令の内部全体を残します。
block-arrow の方向は、`,` の後の空白を除いて原文のままです。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[fixture: multi-line-statements/structural-trivia-continuations]
[fixture: multi-line-statements/comment-line-before-width-kept]
[test: block: a-run-of-spaces-after-a-comma-in-a-classdef-that-whitespace-and-a-comment-line-break-stays]
[test: block: a-space-before-a-comma-in-a-classdef-that-whitespace-and-a-comment-line-break-stays]
[test: block: a-run-of-spaces-around-the-colon-in-a-classdef-that-whitespace-and-a-comment-line-break-stays]
[test: block: a-tab-after-a-comma-in-a-classdef-that-whitespace-and-a-comment-line-break-stays]
[test: block: a-color-that-characters-follow-after-whitespace-in-a-classdef-that-whitespace-and-a-comment-line-break-is-lower-case]

物理行を結ぶコメント領域は、元の配置を保ちます。
`block: G` と `%% c` の間の U+2028 は、書かれたまま保ちます。

[test: block: ls-comment-after-composite-head-name]

U+2028 か U+2029 の後のコメント領域があると、
mermaid.js は前後の行を 1 行として読みます。
整形がその行をどう印字するか、別に印字する場合は、
[U+2028 または U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
にあります。
複合ヘッドはもう 1 つの場合です。
コロンの行に名前があるときは、その間の隙間を普通のヘッドと同じに印字します。
`block:G`、U+2028、`%% c` は `block: G`、U+2028、`%% c` に、
`block:   G` は `block: G` に印字します。
名前の後の空白は残ります（`block:G`、空白、U+2028、`%% c`）。
コメント領域がコロンにすぐ続くときは、ヘッドを書かれたまま残します。
コロンの後に空白があっても同じです。
`block:`、U+2028、`%% keep`、改行、`group:2` と、
U+2028 の前にコロンの後の空白が 3 つの `block:` がその例です。

[test: block: ls-comment-in-composite-head]
[test: block: ps-comment-in-composite-head]
[test: block: ls-comment-after-composite-head-name]
[test: block: ps-comment-after-composite-head-name]
[test: block: composite-head-name-after-the-comment-line-stays-as-written]
[test: block: composite-head-spaces-after-the-colon-before-a-ls-comment-line-stay]
[test: block: composite-head-space-after-the-name-before-a-ls-comment-line-stays]
[test: block: composite-head-spaces-before-the-name-before-a-ls-comment-line-are-one-space]

改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、最後の行を `;` が終える場合は、
その改行を残します。
それ以外の改行は、`;` を含む文でも通常どおりつなぎます。
`classDef` 文や `style` 文の `:` がすべてスタイルの `:` のときは、つないだ行を、
印字する形、つまりそれぞれの `:` の後に空白がある形で読みます。
行の規則はその行のどの `;` も無視しないので、
書かれた行で `;` が 1 つも無視されなければ行をつなぎ、図は同じです。
このようにつないだ文のスタイルは、`;` のない 1 行の文と同じに整形します。
ただし、`;` が接する色は書かれたまま残します（[色](#色)を参照）。

[fixture: multi-line-statements/semicolon-spaced-colon-joined]
[fixture: multi-line-statements/colon-in-value-kept]
[fixture: multi-line-statements/semicolon-joined-styles-formatted]

改行が残る文でも、行に残る `;` がなければ、
スタイルは 1 行に書いたときと同じに印字します。
削除する `;` は数えません。
削除する条件は、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)に従います。
`classDef c`、コメント行、`fill:red;` は、
最後の行を `fill: red` として印字します。
行に残る `;` があるときに改行が残る文は、
スタイルの空白（連なりとタブも）を書かれたまま残します。
色は、コンマが続くとき、空白、タブ、
フォームフィードの後に文字が続くとき（`fill:#F00 x;` は `fill:#f00 x;`
になります）に小文字にします。
ほかの文字が続く色は、書かれたまま残ります（`fill:#F00`、ノーブレークスペース、
`x;` は `#F00` のままです）。
垂直タブ、幅のある空白（ノーブレークスペース、U+1680、U+2000 から U+200A、
U+202F、U+205F、U+3000、U+FEFF）、U+2028、U+2029、U+0085、U+180E、U+200B、
タブとフォームフィード以外の制御文字は、ここでは空白ではありません。
例外は、空白、タブ、フォームフィードと、
mermaid.js が値の両端から取り除く文字（垂直タブ、幅のある空白、U+2028、
U+2029）だけが、`,` かスタイルの終わりとの間にある色で、
小文字になります（[色](#色) を参照）。
それ以外では、色の後の最初の文字が決めます（`fill:#F00`、空白、垂直タブ、
`x;` は `#f00` になり、`fill:#F00`、垂直タブ、空白、
`x;` は `#F00` のままです）。
そうした文では、値に残る `;` が接する色（`#ABC;`）と、空白、タブ、
フォームフィード以外の文字がその `;` から離す色は、書かれたまま残します。
空白、タブ、フォームフィードがその `;` から離す色は小文字にします（`#abc ;`）。
行の規則が無視する `;` は値の一部ではないので、色を残しません。
`style A fill:#ABC;`、U+2028、`%% c`、改行、`,x:a;b;` は、
1 行目の色を `#abc;` と印字します。
[行](#行)と
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)を参照してください。
mermaid.js の行の規則は、`style` か `classDef`、その後の `:`、その後の、
`:` との間に空白のない `#`、その後の `;` を持つ行の、最後の `;` を取り除きます。
この条件に合う最初の `#` で決まるので、`B[":#a;#b"]` も該当します。
そのような行から文を動かすと、
どの `;` が最後かが変わるので（`A["style:#a"] B;C D;` で取り除かれるのは `D;` の
`;` で、id は `B;C` です。`D;` のない行では、`B;C` の `;` が取り除かれます）、
その行の文はその行に残し、保持する `;` も書かれたままにします。
スタイルの終端の例外は、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)に従います。
`:` と `#` の間の空白も、規則が効くかどうかを決めるので、そのままです。
`A["style:"]-->B["#z"];` は矢印が接したままで、
矢印の周りに空白があると規則は効かず、`;` はそれだけの id になります。

[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/classdef-after-comment-line-with-semicolon-kept]
[fixture: multi-line-statements/classdef-after-comment-line-with-semicolon-before-statement-kept]
[fixture: multi-line-statements/classdef-after-comment-line-with-dropped-semicolon-formatted]
[fixture: multi-line-statements/classdef-after-directive-with-dropped-semicolon-joined]
[fixture: multi-line-statements/classdef-runs-after-directive-at-line-start-formatted]
[fixture: multi-line-statements/columns-over-lines-joined]
[fixture: multi-line-statements/edge-over-lines-joined]
[fixture: multi-line-statements/shape-over-lines-joined]
[fixture: multi-line-statements/class-definition-line-break-in-the-head]
[fixture: multi-line-statements/continuation-line-joined-in-a-row]
[fixture: multi-line-statements/comment-line-inside-kept]
[fixture: multi-line-statements/directive-inside-kept]
[test: a space before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: a space and a character after a color in a class definition that a comment line breaks, the color is printed in lower case]
[test: a space between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color is printed in lower case]
[test: a tab before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: a tab and a character after a color in a class definition that a comment line breaks, the color is printed in lower case]
[test: a tab between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color is printed in lower case]
[test: a vertical tab before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: a vertical tab and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: a vertical tab between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: a form feed before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: a form feed and a character after a color in a class definition that a comment line breaks, the color is printed in lower case]
[test: a form feed between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color is printed in lower case]
[test: a no-break space before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: a no-break space and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: a no-break space between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+1680 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+1680 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+1680 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2000 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2000 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2000 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2001 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2001 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2001 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2002 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2002 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2002 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2003 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2003 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2003 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2004 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2004 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2004 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2005 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2005 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2005 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2006 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2006 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2006 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2007 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2007 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2007 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2008 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2008 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2008 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+2009 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+2009 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+2009 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+200A before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+200A and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+200A between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+202F before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+202F and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+202F between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+205F before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+205F and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+205F between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+3000 before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+3000 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+3000 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+FEFF before a comma in a class definition that a comment line breaks, the color is printed in lower case]
[test: U+FEFF and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+FEFF between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+0085 before a comma in a class definition that a comment line breaks, the color stays as written]
[test: U+0085 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+0085 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+180E before a comma in a class definition that a comment line breaks, the color stays as written]
[test: U+180E and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+180E between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+200B before a comma in a class definition that a comment line breaks, the color stays as written]
[test: U+200B and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+200B between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]
[test: U+0001 before a comma in a class definition that a comment line breaks, the color stays as written]
[test: U+0001 and a character after a color in a class definition that a comment line breaks, the color stays as written]
[test: U+0001 between a color and the semicolon that the line rule ignores in a class definition that a comment line breaks, the color stays as written]

`;` があるだけでは、行をつなぐ妨げにはなりません。

[fixture: multi-line-statements/semicolon-in-the-statement-joined]
[fixture: multi-line-statements/line-rule-line-kept]
[fixture: multi-line-statements/line-rule-line-kept-with-columns]
[fixture: multi-line-statements/line-rule-line-kept-with-composite]
[fixture: multi-line-statements/semicolon-in-an-id-kept]
[fixture: multi-line-statements/line-rule-style-terminator-dropped]
[fixture: multi-line-statements/empty-line-inside-joined]
[fixture: multi-line-statements/semicolon-id-after-end-kept]
[fixture: multi-line-statements/semicolon-id-after-columns-kept]
[fixture: multi-line-statements/semicolon-id-statement-on-its-own-line]
[fixture: multi-line-statements/line-rule-semicolon-after-touching-arrow-kept]
[fixture: multi-line-statements/line-rule-semicolon-after-an-id-kept]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept]
[fixture: multi-line-statements/semicolon-after-spaced-arrow-is-an-id]

### コメント

コメント行は、行頭（空白の後）の `%%` で始まり、
字句解析器が読む前に取り除かれます。
単独の行のコメント行は、後ろの文と同じ段に置き、
テキストと印は書かれたまま残します。
最後の文の後のコメント行は、その後ろに残ります。
ヘッダーより前のコメント行は 1 列目に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
composite ブロックの `end` の前のコメント行は、
ブロックの中の文と同じ段に置きます。
行頭でない `%%` は id の文字で、書かれた場所に、
始まる文と一緒に残します（[行](#行)を参照）。
行の中で前の文に接するコメント（`space` の後など）の前には、
空白 1 つを置きます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字する形です。

[fixture: comments/comment-line-at-the-level-of-the-next-statement]
[fixture: comments/comment-before-the-header]
[fixture: comments/comment-after-the-last-statement]
[fixture: comments/comment-in-a-composite]
[fixture: comments/comment-between-rows]
[fixture: comments/percent-in-a-line-is-an-id]
[fixture: comments/comment-text-kept]
[fixture: comments/comment-after-a-composite-head]

入力
([comments/comment-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/block/comments/comment-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
block-beta
%% a
columns 2
      %% b
a b
    %% c
```

出力
([comments/comment-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/block/comments/comment-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
block-beta
  %% a
  columns 2
  %% b
  a b
  %% c
```

入力
([comments/comment-before-the-header-input.mmd](../tests/fixtures/block/comments/comment-before-the-header-input.mmd)):

```mmd
%% a

  %% b
block-beta
a
```

出力
([comments/comment-before-the-header-output.mmd](../tests/fixtures/block/comments/comment-before-the-header-output.mmd)):

```mmd
%% a

%% b
block-beta
  a
```

### 指令

指令は元の単位の間に残します。
同じ印字行の中では、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに置きます。
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
mermaid.js はディレクティブを読む前に取り除くので、
残る空白は両側の空白を合わせたものです。
単独の行にある指令は、後ろの文と同じ段に置き、ヘッダーより前の指令は、
コメント行と同じに 1 列目に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
block 図では `title` は id なので、
`title %%{x}%%A b` は `title %%{x}%% A b` と印字します。
どの 2 つの id の隙間も同じです。

[test: runs after a directive after the title word of a block diagram, which reads it as an id]

[fixture: directives/directive-before-the-header]
[fixture: directives/directive-line-at-the-level-of-the-next-statement]
[fixture: directives/directive-between-statements-of-a-row]
[fixture: directives/directive-between-statements-touching]
[fixture: directives/directive-between-statements-touching-after]
[fixture: directives/directive-between-statements-more-whitespace]
[fixture: directives/directive-between-units-of-a-statement]
[fixture: directives/directive-between-columns-and-the-number]
[fixture: directives/directive-after-the-header]
[fixture: directives/directive-after-a-statement]
[fixture: directives/directive-line-in-a-composite]
[fixture: directives/directive-inside-a-label]
[fixture: directives/directive-between-the-id-and-the-width]
[fixture: directives/directive-after-the-head-of-a-composite]
[fixture: directives/directive-after-columns]
[fixture: directives/directive-after-end]
[fixture: directives/directive-before-the-directions-of-a-block-arrow]

元は同じ行にあった単位を別の行へ分けるときは、
間のディレクティブを次の単位に付けます。
右側の接触・分離は保ち、左側の接触は切れます。
ただし、元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
文の後の閉じていないディレクティブは、配置を書かれたまま残します。

[fixture: block/directives/directive-after-columns]
[fixture: block/directives/directive-after-columns-right-touching]
[fixture: block/directives/directive-after-columns-left-touching]

入力
([directives/directive-between-statements-of-a-row-input.mmd](../tests/fixtures/block/directives/directive-between-statements-of-a-row-input.mmd)):

```mmd
block-beta
a %%{init: {}}%% b
```

出力
([directives/directive-between-statements-of-a-row-output.mmd](../tests/fixtures/block/directives/directive-between-statements-of-a-row-output.mmd)):

```mmd
block-beta
  a %%{init: {}}%% b
```

入力
([directives/directive-line-at-the-level-of-the-next-statement-input.mmd](../tests/fixtures/block/directives/directive-line-at-the-level-of-the-next-statement-input.mmd)):

```mmd
block-beta
%%{init: {}}%%
  columns 2
      %%{init: {}}%%
a b
```

出力
([directives/directive-line-at-the-level-of-the-next-statement-output.mmd](../tests/fixtures/block/directives/directive-line-at-the-level-of-the-next-statement-output.mmd)):

```mmd
block-beta
  %%{init: {}}%%
  columns 2
  %%{init: {}}%%
  a b
```

### 空の説明ブロック

何も変えない空のブロックは、それ自身が 1 つの文です。
内側が空白だけなら、タブ、改行、Unicode の空白を含めて `{}` と印字します。
囲む空白を要する本文がないためです。
すでに空の内側は空のままです。
キーワードと開始記号の間は、元が接していても空白 1 個にします。
語と本文の開始を見分けやすくするためで、
`accDescr{  }` は `accDescr {}` にします。

[fixture: empty-description-blocks/empty-whitespace-interiors]
[test: block Unicode and tab interiors]

指令かコメント行を持つブロックは内容を保ちます。
空行の形は、共通の節に従います。
詳しくは [説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
を参照してください。
ブロックは、独立した注釈類を 1 段内側に置き、
閉じ括弧を `{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。
規則 1 は、これらの独立した注釈類にも、1 段内側の段を与えます。
Db が字下げを持たない、ブロックの中の行だからです。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: block/empty-description-blocks/empty-block-directive-braces]
[fixture: empty-description-blocks/trivia-continuations]

ヘッダーの後でも、2 つのノードの間でも、自分の行に置きます。
文法がブロックを受け入れるのは、文が始まる場所です。
mermaid.js は、どこにあってもトークンのないものとして読みます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)による形です。
[フローチャート](./flowchart.ja.md#1-行に-1-文)では、
各文を自分の行に印字するためです。

[fixture: empty-description-blocks/whitespace-removed]
[fixture: empty-description-blocks/braces-touching-kept]
[fixture: empty-description-blocks/line-break-inside-joined]
[fixture: empty-description-blocks/between-two-nodes]
[fixture: empty-description-blocks/after-the-header]
[fixture: empty-description-blocks/with-a-comment-kept]
[fixture: empty-description-blocks/with-a-directive-kept]
[fixture: empty-description-blocks/in-a-composite]
[fixture: empty-description-blocks/empty-line-inside-joined]

入力
([empty-description-blocks/whitespace-removed-input.mmd](../tests/fixtures/block/empty-description-blocks/whitespace-removed-input.mmd)):

```mmd
block-beta
accDescr {   } a
```

出力
([empty-description-blocks/whitespace-removed-output.mmd](../tests/fixtures/block/empty-description-blocks/whitespace-removed-output.mmd)):

```mmd
block-beta
  accDescr {}
  a
```

入力
([empty-description-blocks/between-two-nodes-input.mmd](../tests/fixtures/block/empty-description-blocks/between-two-nodes-input.mmd)):

```mmd
block-beta
a accDescr {} b
```

出力
([empty-description-blocks/between-two-nodes-output.mmd](../tests/fixtures/block/empty-description-blocks/between-two-nodes-output.mmd)):

```mmd
block-beta
  a
  accDescr {}
  b
```

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`style A fill:#F9F,stroke:#ABCDEF` は `style A fill: #f9f, stroke: #abcdef`
と印字します。
block 図の `style`、`classDef` 文のスタイルの色が対象です。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。

[fixture: colors/colors-in-lower-case]
[fixture: colors/words-that-are-not-colors-as-written]
[fixture: block/colors/color-directive-in-url-name-kept]

mermaid.js は、それぞれの値の両端の空白を取り除きます。
U+2028、U+2029、ノーブレークスペースなどの幅のある空白も取り除くので、
そうした空白だけを挟んで `,` かスタイルの終わりが続く色も、
小文字にします（`fill:#F00`、U+2028、`,stroke:#ABC`）。
そうした文字の後ろに、行の規則が取り除かない `;` があれば、
色は書かれたままです（`fill:#F00`、U+2028、`;`）。
mermaid.js が、その文字と `;` の両方を値に残すからです。
U+2028 と U+2029 の後ろの `;` は、行の規則が取り除くことはありません。
`classDef` のスタイルの先頭にあって整形で取り除く U+2028・U+2029 の後の色も、
小文字にします（`fill:red,`、U+2028、`#ABC`）。

[test: block: color-before-a-ls-and-a-comma-in-a-style]
[test: block: color-before-a-no-break-space-and-a-comma-in-a-style]
[test: block: color-before-a-no-break-space-that-a-semicolon-follows-stays]
[test: block: color-before-a-ls-and-a-semicolon-in-a-style-stays]
[test: block: color-before-an-ignored-semicolon-and-a-ls]
[test: block: color-before-a-no-break-space-and-a-semicolon-in-a-style]
[test: U+2028 after a comma before a color that starts a style of a block classDef statement]

設定のセレクターか、`classDef` が書くセレクターが、
色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。
`classDef` のセレクターは、`}` の後に書くものと、
入れ子の規則のもの（`& [style*="#ABC"] { … }`）の両方を数えます。

[fixture: colors/colors-kept-where-css-reads-fill]
[fixture: colors/color-kept-where-a-class-definition-writes-a-selector]
[fixture: colors/color-kept-where-a-class-definition-nests-a-selector]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/block/colors/colors-in-lower-case-input.mmd)):

```mmd
block-beta
columns 2
A B
classDef c fill:#DEADBE,stroke:#ABCDEF
class B c
style A fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/block/colors/colors-in-lower-case-output.mmd)):

```mmd
block-beta
  columns 2
  A B
  classDef c fill: #deadbe, stroke: #abcdef
  class B c
  style A fill: #f9f, stroke: #abcdef,color: #c0ffee
```

入力
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/block/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
block-beta
A B
style A fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:url(#ABC),stroke:#ABC-x
```

出力
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/block/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
block-beta
  A B
  style A fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: url(#ABC), stroke: #ABC-x
```

### フロントマターの YAML

フロントマターは、ほかの図と同じに Prettier が YAML として整形します（詳しくは、
[フロントマターの YAML](./flowchart.ja.md#フロントマターの-yaml) を参照）。
正しい YAML でないフロントマターの YAML は、書かれたまま残します。
Prettier も、Markdown ファイルの正しい YAML でないフロントマターを、
そのまま残します。

[fixture: frontmatter-yaml/formatted] [fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/block/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:    T
config: {a:   1}
---
block-beta
a
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/block/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config: { a: 1 }
---
block-beta
  a
```

### 行区切り文字

U+2028 と U+2029 は、ブロック図の単位の間の空白で、空白と同じです。
それを含む隙間のうち、文の中と、
[行](#行)の 2 つのノードや `space` ブロックの間にあるものは、
[行区切り](./sequence.ja.md#行区切り)が空白とタブと同じに印字する所を除いて、
書かれたまま印字します。
[`;` を含む行](./compatibility.ja.md#-を含む行)のように 1 行に残る、
そのほかの 2 つの文の間では、空白 1 つとして印字し、
空白にすると行の規則が無視する `;` が変わる所と、ディレクティブを含む所では、
書かれたまま残します。
書かれたまま印字する行では、隙間もそのまま残します。
`x["style:#x;"]` の後に U+2028 と `columns 2` が続く行は、書かれたまま残ります。
隙間の代わりに印字が改行を置く所と、行末の隙間では、一緒に落とします。

[test: block: U+2028 between two nodes of a row]
[test: block: U+2028 between two nodes of a row before a `*`]
[test: block: U+2028 between statements of a line that holds a `;`]
[test: block: U+2028 between statements where a space would change the ignored `;`]
[test: block: U+2028 between statements after a directive on a line that holds a `;`]
[test: block: U+2028 between statements on lines of their own]
[test: block: U+2028 between statements of a line printed as written]
[test: block: U+2028 between two `space` blocks of a row]
[test: block: U+2028 at the end of a line]
[test: block: U+2029 between statements of a line that holds a `;`]

それらの後のコメント行は、mermaid.js が 1 行として読む行をつなぎ（詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）、コメント行の後にテキストが続くときは、
その行の文の空白と改行は書かれたまま印字します。
コメント行の後に何が続くかが、残りを決めます。
`style a fill:#F00`、U+2028、`%% c`、改行の後は、
ブロック図は次のように印字します。

| コメント行の後に続くもの                                                                    | U+2028 や U+2029 と行                                                    | 色     |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------ |
| 何もなく、テキストの末尾                                                                    | 落とす。コメント行は、普通の行と同じに自分の行に置く                     | `#f00` |
| コメント行だけで、テキストの末尾                                                            | 落とす。各コメント行は、普通の行と同じに自分の行に置く                   | `#f00` |
| 空行で、テキストの末尾                                                                      | 落とす。コメント行は、普通の行と同じに自分の行に置く                     | `#f00` |
| 空白だけの行で、テキストの末尾                                                              | 落とす。コメント行は、普通の行と同じに自分の行に置く                     | `#f00` |
| 空行とコメント行で、テキストの末尾                                                          | 落とす。どの行も、普通の行と同じに自分の行に置く。空行は残す             | `#f00` |
| すぐに文（接する `b` か、空白の後の ` y`）                                                  | 残す。文はコメント行の次の行に、書かれたままで残る                       | `#F00` |
| コメント行 2 つと文                                                                         | 残す。文はコメント行の次の行に、書かれたままで残る                       | `#F00` |
| 空行と文                                                                                    | 落とす。コメント行は自分の行に置き、文は普通の行と同じく離して置く       | `#f00` |
| コメント行、空行、文                                                                        | 落とす。どの行も普通の行と同じに自分の行に置き、空行は残す               | `#f00` |
| 空白だけの行と文                                                                            | 落とす。コメント行は自分の行に置き、文は普通の行と同じく離して置く       | `#f00` |
| ディレクティブの行で、テキストの末尾                                                        | 落とす。どの行も、普通の行と同じに自分の行に置く                         | `#f00` |
| ディレクティブの行と文                                                                      | 残す。文は離れて、文の段に置く                                           | `#f00` |
| ディレクティブの行とコメント行で、テキストの末尾                                            | 落とす。どの行も、普通の行と同じに自分の行に置く                         | `#f00` |
| コメント行、ディレクティブの行、コメント行で、テキストの末尾                                | 落とす。どの行も、普通の行と同じに自分の行に置く                         | `#f00` |
| 空行、ディレクティブの行、コメント行で、テキストの末尾                                      | 落とす。どの行も、普通の行と同じに自分の行に置き、空行を残す             | `#f00` |
| ディレクティブの行、空行、コメント行で、テキストの末尾                                      | 落とす。どの行も、普通の行と同じに自分の行に置き、空行を残す             | `#f00` |
| ディレクティブの行 2 つとコメント行で、テキストの末尾                                       | 落とす。どの行も、普通の行と同じに自分の行に置く                         | `#f00` |
| ディレクティブの行、コメント行、文                                                          | 残す。文はコメント行の次の行に、書かれたままで残る                       | `#F00` |
| ディレクティブの行、コメント行、ディレクティブの行で、テキストの末尾                        | 落とす。どの行も、普通の行と同じに自分の行に置く                         | `#f00` |
| コメント行 2 つとディレクティブの行で、テキストの末尾                                       | 落とす。どの行も、普通の行と同じに自分の行に置く                         | `#f00` |
| 空行とディレクティブの行で、テキストの末尾                                                  | 落とす。どの行も、普通の行と同じに自分の行に置く。空行は残す             | `#f00` |
| ディレクティブの行と空行で、テキストの末尾                                                  | 落とす。どの行も、普通の行と同じに自分の行に置く。末尾の空行は落とす     | `#f00` |
| ディレクティブとコメントが 1 行にある行で、テキストの末尾（`%%{y}%%%% d`、`%%{y}%%  %% d`） | 落とす。その行を、普通の行と同じに自分の行に置く                         | `#f00` |
| ディレクティブを含むコメント行（`%% d%%{y}%%`）で、テキストの末尾                           | 落とす。その行を、普通の行と同じに自分の行に置く                         | `#f00` |
| コメント行、ディレクティブの行、文                                                          | 残す。文は離れて、文と同じ段に置く                                       | `#f00` |
| 空行、コメント行、文                                                                        | 残す。文はコメント行の次の行に、書かれたまま残る                         | `#F00` |
| `;` だけの行（`;b`、`%%{y}%%;` も）                                                         | 残す。その行はコメント行の次の行に、書かれたまま残る                     | `#F00` |
| 空行、`;` だけの行                                                                          | 落とす。コメント行は自分の行に置き、`;` の行は普通の行と同じく離して置く | `#f00` |

U+2028 や U+2029 は、コメント行の前の行に `;` がなく、文が続かないか、
コメント行と後に続くものの間に空行か空白だけの行があるときに落とします。
その行に `;` があるとき、またはそうした行を挟まずに文が続くときは残します。
mermaid.js はディレクティブの行を取り除くので、
ディレクティブの行は文ではありません。
`;` だけの行、`;` と文字の行、ディレクティブと `;` の行は、ここでは文です。
これは `style` と `classDef` に限らず、ブロック図のどの文でも同じです。
`b`、`b["x"]`、`b-->c`、`columns 2` は、
テキストの末尾のコメント行の前の U+2028 や U+2029 を落とし、`b;`、`b["x;y"]`、
`b-->c;`、`columns 2;` は残します。
`;` は、行のどこにあっても数え、ラベルの中でも、
文の `%%` のテキストの後ろでも同じです。
例外は 1 つで、行にほかの `;` がない `style` や `classDef` の文で、
スタイルの後ろにある、行の規則が無視する `;` です。
続く文がなければ、その `;` を削除し、U+2028 や U+2029 もいっしょに削除します。
`style a fill:#F00 %% x;`、U+2028、`%% c` は、
`style a fill: #f00 %% x` と `%% c` になります。
行に `;` がなければ、文と U+2028 や U+2029 の間に何があっても落とします。
何もない、`%%` のテキスト、ディレクティブ、
その両方のどれでも同じです（`b %% x`、`b%% x`、`b["x"]%% x`、`space%% x`、
`columns 2 %% x`、`style a fill:#F00 %% x`、`class a k %%{x}%% %% x`）。
`%%` のテキストは文の行に残り、
mermaid.js は U+2028 の前にあるときと同じに読みます。
複合ブロックの `end` も、ほかの文と同じ文です。
`end;` のように U+2028 が残るとき、または文がコメント行の次の行に続くときは、
複合ブロック全体を書かれたままにし、頭も本体も字下げしません（`block:G`、`  b`、
`end;`、U+2028、`%% c`）。
落とすとき（`end`、`end %% x`、`end %%{x}%%`）は、
複合ブロックを通常どおり整形します。
複合ブロックの頭は、後ろに必ず文（少なくとも `end`）が続くので、
コメント行の後に空行があるときも、前に `%%` があるときも、
`%%` が頭に接するときも空白を挟んで続くときも、U+2028 や U+2029 を残し、
通常どおり整形します（`block:G%% x`、U+2028、`%% c` は `block: G%% x`、U+2028、
`%% c` になり、`block:G %% x` は `block: G %% x` になります）。
コメント行にある 2 つ目の U+2028 や U+2029（`b`、U+2028、`%% c`、U+2028、
`%% d`）は、次の改行までのコメントの一部なので、後ろに何が続いても（何もない、
コメント、文のテキスト）書かれたまま残ります。
1 つ目は、上の規則のとおり落とすか残し、
落とすときはコメント行を行として独立させます（`b`、改行、`%% c`、U+2028、
`%% d` になります。`b;`、U+2028、`%% d`、U+2028、`%% d` は変わりません）。
コメントの前に 2 つ続く U+2028（`b`、U+2028、U+2028、`%% c`）は、
1 つのときと同じく上の規則に従い、U+2029 が 2 つのときも同じです。
1 つ目を落とすときは両方を落とし、改行が 1 つ残り、1 つ目が残るときは（`b;`、
コメント行の次の行に文がある `b`）両方が残ります。
文が続くときの色は、文がコメント行のすぐ後の行にあれば書かれたまま残り、空行、
空白だけの行、ディレクティブの行が文のすぐ前にあれば小文字になります。
これらの行の色の大文字小文字は、色の規則が与えるとおりです。
詳しくは [同じに描かれる色](./compatibility.ja.md#同じに描かれる色)
を参照してください。
色は、単独の語であるとき（後ろに空白、`,`、
文を終える `;` が続くとき）小文字になり、
スタイルのテキストの文字が接するときは書かれたまま残ります。
行の規則が残す `;` は、その文字です。
flowchart、class、state、ER は、ブロック図が落とすどの行でも、
その行を書かれたまま残します（ER は空白だけの行を拒否します）。
ノードか辺の後に U+2028 か U+2029 とコメント行が続くときは、
図種の間で形が一致しません。
flowchart と class は、ブロック図と同じくコメント行を自分の行に置き、
state と ER は、その行を書かれたまま残します（`b`、U+2028、`%% c`）。
コメント行の後に文が続かないとき、または後に続く文の前に空行があるときは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
が、U+2028 か U+2029 を除いてコメント行を自分の行に置く形を与えます。
上の表でそれを落とす行の形です。
それ以外では、上の条件のとおり、U+2028 か U+2029 を残すか落とし、
行を別々に置くか一緒に残します。
そのような行で、その行でコンマが続く色（空白、タブ、
フォームフィードを挟んでもです）と、行の規則が無視する `;` が続かない、
最後の行の最後の色は、小文字にします。
U+2028 とコメント行だけを挟んで次の行の先頭のコンマが続く色も、
小文字にします（`#F00`、U+2028、`%% c`、`,stroke:#ABC` は、
`#f00` と `#abc` になります。詳しくは [色](#色) を参照）。
空白、タブ、フォームフィードと文字が行で続く色は、小文字にします（`#F00 x`、
U+2028、`%% c`、` y` は `#f00 x` になります）。
行の規則が無視する `;` が、
コメント行の後の行で接する色も書かれたまま残します（`#F00`、
その後の `#ABC;` です。U+2028 の前の `;` は後で述べます）。
空白、タブ、フォームフィード以外の文字がその `;` から離すときも同じです。
U+2028 の前の行に残る `;` があるときは、その行を書かれたままにします。
U+2028 とコメント行は、コメント行の後に何が続いても残り、
スタイルの空白も書かれたままです（`style a fill:red;`、U+2028、
`%% c` は変わりません。同じ場所の `stroke-width:2px;` も変わりません。
`#` のない行の `;` を、行の規則は無視しないからです。`style a fill:red`、
U+2028、`%% c` は `fill: red` になります）。
その行の色は、コンマが続くときと、空白、タブ、
フォームフィードと文字が続くときに、小文字にします。
1 つ目の `;` の後ろに、
間に何があっても 2 つ目の `;` が続くとき（`style a fill:#F00;;`、
`style a fill:#F00; ;`、`style a fill:#F00;x;`）は、何が続いても、
また 2 つ目の `;` と U+2028 の間に何があっても（空白、タブ、垂直タブ、文字）、
色は書かれたまま残ります。
色の後ろの `;` が 1 つのときは、その `;` の後ろに行で続くもので決まります。
ディレクティブは数えません。
空白、タブ、フォームフィードが続くときは、
色はコメント行の後に何が続いても小文字になります。
`%%` を含む文字が、直後か、垂直タブ、ノーブレークスペース、空白、タブ、
フォームフィード以外の空白文字の後に続くときは、
色は何が続いても書かれたまま残ります。
`%%` のテキストを始めない文字の前の `;` は残ります（`style a fill:#F00;x`、
U+2028、`%% c`）。
`%%` のテキストの前の `;` は、
続く文がなければ削除します（`style a fill:#F00;%% x`、U+2028、`%% c` は、
`style a fill: #F00%% x` と `%% c` になります。
`style a fill:#F00;%%{y}%%%% x` と、`style a fill:#F00;`、垂直タブ、
`%% x` も同じ扱いです）。
何も続かないとき、または垂直タブ、
ノーブレークスペースなどのほかの空白文字だけが続くときは、色は、
コメント行のすぐ後に文が続くときだけ、`;` がないときと同じに書かれたまま残り、
文が続かないとき、または空行かディレクティブの行が文のすぐ前にあるときは、
小文字になります（`style a fill:#F00;`、U+2028、`%% c` は、
`style a fill: #f00` と `%% c` になります）。
ブロック図では、mermaid.js は U+2028 を行の終わりとして、
`%% c` をコメントとして読みます。
`style a fill:#F00`、U+2028、テキストの末尾の `%% c` は、
Db がその 2 つをスタイルに持たず、Db が普通の行と違うのは、
最初の `:` の後の空白と色の大文字小文字だけで、
対象にするどの版の描画も同じです。
どちらも[同じに描かれるスタイル](./compatibility.ja.md#同じに描かれるスタイル)と
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)が定めています。
表で style の文の後の U+2028 を落とすほかの行も、
描画は同じです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
この記録に入っているのは、何も続かない行と、
ほかの行の 12 の入力です（1 つの行は入力を 2 つ持ちます）。
ラベルの中では文字で、そのまま残ります。

[test: block: ls-comment-line-after-a-statement-with-percent-text]
[test: block: ps-comment-line-after-a-label-that-percent-text-touches]
[test: block: ls-comment-line-after-a-composite-end-with-percent-text]

[test: U+2028 between two statements of a row]
[test: U+2029 between two statements of a row]
[test: U+2028 around the arrow of an edge]
[test: U+2028 between an id and its shape]
[test: U+2028 before the colon of a width] [test: U+2028 after columns]
[test: U+2028 in a label] [test: U+2028 at the end of a statement of a row]
[test: U+2028 before a comment line that joins lines]
[test: U+2029 before comment lines that join lines]
[test: block: style-ls-before-a-comment-at-the-end-of-the-text-is-dropped]
[test: block: style-ls-and-ps-before-a-comment-at-the-end-of-the-text-are-dropped]
[test: block: classDef-ls-before-a-comment-at-the-end-of-the-text-is-dropped]
[test: block: style-ls-touching-a-directive-is-dropped]
[test: block: color-before-comma-in-style-on-a-line-that-a-ls-comment-line-joins]
[test: block: color-before-comma-in-classdef-on-a-line-that-a-ps-comment-line-joins]
[test: block: last-color-in-style-that-the-line-after-a-ls-comment-line-goes-on-with]
[test: block: color-before-comma-after-whitespace-in-style-on-a-line-that-a-ls-comment-line-joins]
[test: block: color-before-a-comma-on-the-next-line-of-a-style-that-a-ls-comment-line-joins]
[test: block: color-before-a-ls-comment-line-that-a-statement-follows]
[test: block: color-before-a-semicolon-that-the-line-rule-ignores-in-a-classdef-that-whitespace-and-a-comment-line-break]
[test: block: color-before-a-semicolon-on-the-line-after-a-ls-comment-line-in-a-classdef]
[test: block: style-ls-before-a-comment-and-a-directive-line-is-dropped]
[test: block: style-ps-before-a-comment-and-a-directive-line-is-dropped]
[test: block: classdef-ls-before-a-comment-and-a-directive-line-is-dropped]
[test: block: style-ls-before-two-comment-lines-at-the-end-of-the-text-is-dropped]
[test: block: style-ls-before-a-comment-line-an-empty-line-and-a-statement-is-dropped]
[test: block: style-ls-before-a-comment-line-a-directive-line-and-a-statement-keeps-the-ls-and-lowers-the-color]
[test: block: style-ls-before-a-comment-line-a-directive-line-and-a-comment-line-at-the-end-is-dropped]
[test: block: style-ls-before-a-comment-line-a-directive-line-a-comment-line-and-a-statement-keeps-the-lines]
[test: block: style-ls-before-a-comment-line-a-directive-line-a-comment-line-and-a-directive-line-is-dropped]
[test: block: style-ls-before-two-comment-lines-and-a-statement-keeps-the-lines]
[test: block: style-ls-before-a-comment-line-an-empty-line-after-it-and-a-statement-is-dropped]
[test: block: style-ls-before-a-comment-line-a-whitespace-only-line-and-a-statement-is-dropped]
[test: block: style-ls-before-a-comment-line-and-an-empty-line-at-the-end-is-dropped]
[test: block: style-ls-before-a-comment-line-an-empty-line-and-a-comment-line-at-the-end-is-dropped]
[test: block: style-ls-before-a-comment-line-and-a-whitespace-only-line-at-the-end-is-dropped]
[test: block: last-color-before-a-semicolon-that-the-line-rule-ignores-on-the-line-after-a-ls-comment-line-in-a-style-stays]
[test: block: last-color-before-a-semicolon-that-the-line-rule-ignores-on-the-line-after-a-ls-comment-line-in-a-classdef-stays]
[test: block: a-color-before-a-space-and-a-comment-line-in-a-style-that-a-ls-comment-line-joins-is-lower-case]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, nothing after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, a second comment line after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, an empty line after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, a whitespace-only line after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, a directive line after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, a statement after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, a second comment line and a statement after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, a second comment line and a directive line after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a class definition, nothing after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a class definition, a statement after the comment line]
[test: a color that a semicolon touches before a U+2029 and a comment line in a style statement, nothing after the comment line]
[test: a color that a semicolon touches before a U+2028 and a comment line in a style statement, and a second style statement after the comment line]
[test: a directive line after two comment lines, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a directive line after an empty line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a directive line and an empty line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a no-break space between a color and the semicolon in a class definition that a comment line breaks stays as written]
[test: U+3000 between a color and the semicolon in a class definition that a comment line breaks stays as written]
[test: U+3000 and a character after a color in a class definition that a comment line breaks stays as written]
[test: a space between a color and the semicolon in a class definition that a comment line breaks is lower case]
[test: a color that a no-break space and a character follow in a class definition that a comment line breaks stays as written]
[test: block: whitespace-between-the-statements-of-a-row-on-a-line-that-a-ls-comment-line-joins]
[test: U+2028 between a composite head and its body]
[test: a comment line, a directive line, and a comment line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a comment line, a directive line, and a comment line, to the end of the text, after a class definition and a U+2029: the U+2029 is dropped]
[test: a comment line, a directive line, and a comment line, to the end of the text, after a style statement whose color a semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower case]
[test: an empty line, a directive line, and a comment line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: an empty line, a directive line, and a comment line, to the end of the text, after a class definition and a U+2029: the U+2029 is dropped]
[test: an empty line, a directive line, and a comment line, to the end of the text, after a style statement whose color a semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower case]
[test: a directive line, an empty line, and a comment line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a directive line, an empty line, and a comment line, to the end of the text, after a class definition and a U+2029: the U+2029 is dropped]
[test: a directive line, an empty line, and a comment line, to the end of the text, after a style statement whose color a semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower case]
[test: two directive lines and a comment line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: two directive lines and a comment line, to the end of the text, after a class definition and a U+2029: the U+2029 is dropped]
[test: two directive lines and a comment line, to the end of the text, after a style statement whose color a semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower case]
[test: a directive and a comment that touches it on a line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a directive and a comment that touches it on a line, to the end of the text, after a class definition and a U+2029: the U+2029 is dropped]
[test: a directive and a comment that touches it on a line, to the end of the text, after a style statement whose color a semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower case]
[test: a directive and a comment after spaces on a line, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a directive and a comment after spaces on a line, to the end of the text, after a class definition and a U+2029: the U+2029 is dropped]
[test: a directive and a comment after spaces on a line, to the end of the text, after a style statement whose color a semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower case]
[test: a comment line that holds a directive, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a comment line that holds a directive, to the end of the text, after a class definition and a U+2029: the U+2029 is dropped]
[test: a comment line that holds a directive, to the end of the text, after a style statement whose color a semicolon touches and a U+2028: the U+2028 is dropped and the color is in lower case]
[test: a comment line, a directive line, and a statement, after a style statement and a U+2028: the U+2028 stays and the color is in lower case]
[test: an empty line, a comment line, and a statement, after a style statement and a U+2028: the U+2028 stays and the color stays as written]
[test: two semicolons after a color and a U+2028, to the end of the text, the color stays as written]
[test: two semicolons after a color and a U+2028, a statement follows, the color stays as written]
[test: two semicolons that a space separates after a color and a U+2028, to the end of the text, the color stays as written]
[test: two semicolons that a space separates after a color and a U+2028, a statement follows, the color stays as written]
[test: two semicolons after a color and a U+2029 in a class definition, to the end of the text, the color stays as written]
[test: a space between the semicolon and the U+2028, to the end of the text, the U+2028 is dropped and the color is in lower case]
[test: a space between the semicolon and the U+2028, a statement follows, the U+2028 stays and the color is in lower case]
[test: a tab between the semicolon and the U+2028, a statement follows, the U+2028 stays and the color is in lower case]
[test: a form feed between the semicolon and the U+2028, a statement follows, the U+2028 stays and the color is in lower case]
[test: a vertical tab between the semicolon and the U+2028, to the end of the text, the U+2028 is dropped and the color is in lower case]
[test: a vertical tab between the semicolon and the U+2028, a statement follows, the U+2028 stays and the color is as written]
[test: a no-break space between the semicolon and the U+2028, to the end of the text, the U+2028 is dropped and the color is in lower case]
[test: a no-break space between the semicolon and the U+2028, a statement follows, the U+2028 stays and the color is as written]
[test: a semicolon touching the color, a directive line, and a statement after the comment line: the color is in lower case]
[test: a semicolon touching the color, an empty line, and a statement after the comment line: the color is in lower case]
[test: a semicolon touching the color, a directive line, a comment line, and a statement after the comment line: the color is as written]
[test: a semicolon touching the color, a comment line, a directive line, and a statement after the comment line: the color is in lower case]
[test: a semicolon touching the color, an empty line, a comment line, and a statement after the comment line: the color is as written]
[test: a space and a vertical tab before a comma in a class definition that a comment line breaks: the color is printed in lower case]
[test: a vertical tab and a space before a comma in a class definition that a comment line breaks: the color is printed in lower case]
[test: a no-break space and a space before a comma in a class definition that a comment line breaks: the color is printed in lower case]
[test: a space and a no-break space before a comma in a class definition that a comment line breaks: the color is printed in lower case]
[test: a tab and a no-break space before a comma in a class definition that a comment line breaks: the color is printed in lower case]
[test: a form feed and a no-break space before a comma in a class definition that a comment line breaks: the color is printed in lower case]
[test: a no-break space and a form feed before a comma in a class definition that a comment line breaks: the color is printed in lower case]
[test: a space and a vertical tab between a color and the semicolon in a class definition that a comment line breaks, the first decides: the color is in lower case]
[test: a vertical tab and a space between a color and the semicolon in a class definition that a comment line breaks, the first decides: the color is as written]
[test: a semicolon after a value that is no color, to the end of the text, after a style statement and a U+2028: the U+2028 and the line stay as written]
[test: a semicolon after a width, to the end of the text, after a style statement and a U+2028: the U+2028 and the line stay as written]
[test: a semicolon that a space separates from the color, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a semicolon after a color and a character, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped]
[test: a semicolon and a character after a value that is no color, to the end of the text, after a style statement and a U+2028: the U+2028 and the line stay as written]
[test: a semicolon after a value that is no color, to the end of the text, after a class definition and a U+2029: the U+2029 and the line stay as written]
[test: a semicolon after a value that is no color, a statement follows, after a style statement and a U+2028: the U+2028 and the line stay as written]
[test: no semicolon after a value that is no color, to the end of the text, after a style statement and a U+2028: the U+2028 is dropped and the colon gets a space]
[test: a vertical tab between two semicolons after a color and a U+2028, to the end of the text, the color stays as written]
[test: a no-break space between two semicolons after a color and a U+2028, to the end of the text, the color stays as written]
[test: a form feed between two semicolons after a color and a U+2028, to the end of the text, the color stays as written]
[test: a character between two semicolons after a color and a U+2028, to the end of the text, the color stays as written]
[test: a comma between two semicolons after a color and a U+2028, to the end of the text, the color stays as written]
[test: a character and spaces between two semicolons after a color and a U+2028, to the end of the text, the color stays as written]
[test: three semicolons after a color and a U+2028, to the end of the text, the color stays as written]
[test: a line that holds only a semicolon after the comment line, after a style statement and a U+2028: the U+2028 stays and the color is as written]
[test: a line that holds a semicolon and a character after the comment line, after a style statement and a U+2028: the U+2028 stays and the color is as written]
[test: a directive and a semicolon on a line after the comment line, after a style statement and a U+2028: the U+2028 stays and the color is as written]
[test: an empty line and a line that holds only a semicolon after the comment line, after a style statement and a U+2028: the U+2028 is dropped]
[test: a directive line and a line that holds only a semicolon after the comment line, after a style statement and a U+2028: the U+2028 stays and the color is in lower case]
[test: a comment line and a line that holds only a semicolon after the comment line, after a style statement and a U+2028: the U+2028 stays and the color is as written]
[test: a node and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node with a label and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a width and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a semicolon, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node with a semicolon in its label, to the end of the text, after a U+2028: the U+2028 stays]
[test: an edge and a semicolon, to the end of the text, after a U+2028: the U+2028 stays]
[test: a width and a semicolon, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and a semicolon, to the end of the text, after a U+2029: the U+2029 stays]
[test: a semicolon inside a directive after a style, to the end of the text, after a U+2028: the comment goes to a line of its own]
[test: a semicolon inside a comment after a style, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a semicolon inside a comment after a directive after a style, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a semicolon inside a directive after a node, to the end of the text, after a U+2028: the comment goes to a line of its own]
[test: two semicolons, then a space before the U+2028, to the end of the text, the color stays as written]
[test: two semicolons that a space separates, then a space before the U+2028, to the end of the text, the color stays as written]
[test: two semicolons, then a tab before the U+2028, to the end of the text, the color stays as written]
[test: two semicolons that a space separates, then a tab before the U+2028, to the end of the text, the color stays as written]
[test: two semicolons, then a vertical tab and a space before the U+2028, to the end of the text, the color stays as written]
[test: two semicolons that a space separates, then a vertical tab and a space before the U+2028, to the end of the text, the color stays as written]
[test: two semicolons, then a character before the U+2028, to the end of the text, the color stays as written]
[test: two semicolons that a space separates, then a character before the U+2028, to the end of the text, the color stays as written]
[test: two semicolons, then a space before the U+2028, a statement follows, the color stays as written]
[test: a semicolon that a character touches the line rule keeps, to the end of the text, after a style statement and a U+2028: the color stays as written]
[test: a semicolon that a comment touches, to the end of the text, after a style statement and a U+2028: the color stays as written]
[test: a semicolon that a directive and a comment touches, to the end of the text, after a style statement and a U+2028: the color stays as written]
[test: a semicolon that a vertical tab and a character touches the line rule keeps, to the end of the text, after a style statement and a U+2028: the color stays as written]
[test: a semicolon that a no-break space and a character touches the line rule keeps, to the end of the text, after a style statement and a U+2028: the color stays as written]
[test: a semicolon that a character touches, a statement follows with an empty line before it, the color stays as written]
[test: a semicolon that a character touches, in a class definition, after a U+2029, the color stays as written]
[test: a semicolon that only a directive touches, to the end of the text, the color is in lower case]
[test: a semicolon that only a directive touches, a statement follows right after the comment line, the color stays as written]
[test: a form feed and a character after a semicolon, a statement follows, the color is in lower case]
[test: spaces and a directive after a semicolon, a statement follows, the color is in lower case]
[test: a directive and spaces after a semicolon, a statement follows, the color is in lower case]
[test: a semicolon after a color and a comment after spaces, to the end of the text, the color is in lower case]
[test: the end of a composite block and a semicolon, to the end of the text, after a U+2028: the whole composite stays as written]
[test: the end of a composite block and a semicolon, to the end of the text, after a U+2029: the whole composite stays as written]
[test: the end of a composite block, a statement follows the comment line, after a U+2028: the whole composite stays as written]
[test: the end of a composite block and no semicolon, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: a node and no semicolon, to the end of the text, after a U+2029: the U+2029 is dropped]
[test: a node and no semicolon, a statement follows the comment line, after a U+2028: the U+2028 stays]
[test: a node and a semicolon, a statement follows the comment line, after a U+2029: the U+2029 stays]
[test: a node and a semicolon in a comment, to the end of the text, after a U+2028: the U+2028 stays]
[test: a node and a comment that a space separates from it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge and a comment that a space separates from it, a statement follows the comment line, after a U+2029: the U+2029 stays]
[test: a node and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: the end of a composite block and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: the end of a composite block and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: the end of a composite block and a directive and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: the end of a composite block and a directive that touches it, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: the end of a composite block and a directive after a space, to the end of the text, after a U+2028: the U+2028 is dropped and the composite is formatted]
[test: a width and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a width and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a width and a directive, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an empty block and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an empty block and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a block arrow and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a block arrow and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node with a label and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a directive after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge and a directive after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node, a directive, and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a style statement and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a style statement and a comment that touches the color, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class definition and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class statement and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a style statement, a directive, and a comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a semicolon, a directive, and a semicolon after a color, to the end of the text, after a U+2028: the U+2028 stays and the color stays as written]
[test: a semicolon, a vertical tab, and a comment after a color, to the end of the text, after a U+2028: the U+2028 is dropped and the color stays as written]
[test: the head of a composite block and a comment that touches it, a statement follows the comment line, after a U+2028: the U+2028 stays and the head is formatted]
[test: the head of a composite block and a comment after a space, a statement follows the comment line, after a U+2028: the U+2028 stays and the head is formatted]
[test: a class definition and nothing, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class definition and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class definition and a directive after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class definition and a directive and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class statement and nothing, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class statement and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class statement and a directive after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a class statement and a directive and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node, a directive after a space and a comment that touches the directive, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge, a directive after a space and a comment that touches the directive, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge and a directive that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node with a width and a comment after a space, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node with a width and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node with a width and a directive that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge with a width and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a tab before the comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a run of spaces before the comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a no-break space before the comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and U+3000 before the comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a vertical tab before the comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a form feed before the comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and U+FEFF before the comment, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node, a comment line, and a second U+2028 and a comment, to the end of the text: the first U+2028 or U+2029 is dropped and the second stays]
[test: a node, a comment line, and a second U+2028 and nothing, to the end of the text: the first U+2028 or U+2029 is dropped and the second stays]
[test: a node, a comment line, and a second U+2028 and the text of a statement, to the end of the text: the first U+2028 or U+2029 is dropped and the second stays]
[test: a node, a comment line, and a U+2029 inside it, to the end of the text: the first U+2028 or U+2029 is dropped and the second stays]
[test: a node, a U+2029, a comment line, and a U+2028 inside it, to the end of the text: the first U+2028 or U+2029 is dropped and the second stays]
[test: a node and a comment line that holds two more U+2028, to the end of the text: the first U+2028 or U+2029 is dropped and the second stays]
[test: a style statement, a comment line, and a second U+2028 and a comment, to the end of the text: the first U+2028 or U+2029 is dropped and the second stays]
[test: a node and a comment that touches it, a comment line that holds a U+2028, to the end of the text: the first U+2028 or U+2029 is dropped and the second stays]
[test: a node and a comment after a space, a comment line that holds a U+2028, to the end of the text: the first U+2028 is dropped and the second stays]
[test: a node and a semicolon, a comment line, and a second U+2028 and a comment, to the end of the text: the first U+2028 stays]
[test: a node and two U+2028 before a comment line, to the end of the text: both are dropped]
[test: a style statement and two U+2028 before a comment line, to the end of the text: both are dropped]
[test: an edge to a node with a label and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge with a width to a node with a label and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node with a round label and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge with a label to a node with a label and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a chain of edges to a node with a label and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge from a node with a label to a node and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: an edge with a label to a node and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: two nodes in a row and a comment that touches the last, to the end of the text, after a U+2028: the U+2028 is dropped]
[test: a node and a comment after a space, two U+2028 before a comment line, to the end of the text: both are dropped]
[test: a node and a semicolon, two U+2028 before a comment line, to the end of the text: both stay]
[test: a node, two U+2028 before a comment line, a statement follows: both stay]
[test: a node and two U+2029 before a comment line, to the end of the text: both are dropped]
[test: a node and a comment after a space, two U+2029 before a comment line, to the end of the text: both are dropped]
[test: a node and a comment that touches it, two U+2028 before a comment line, to the end of the text: both are dropped]
[test: a node whose id is columns and a comment that touches it, to the end of the text, after a U+2028: the U+2028 is dropped]

### 空白文字

タブ、垂直タブ、改ページ、U+00A0、U+3000、U+FEFF は、単位の間の空白です。
印字が空白を選ぶ所では、空白の連なりと同じに空白 1 つにし、
行頭と行末では落とします。
同じ行のノードの間にあるノーブレークスペース 2 つは、
普通の空白に見えても別の文字であり、普通の空白 1 つならその違いが残りません。
ラベルの中では文字で、そのまま残ります。
U+0085 は mermaid.js にとって空白ではなく、前後の単語を 1 つの id にし、
書かれた場所に残ります。

[test: U+00A0 between two statements of a row]
[test: two U+00A0 between two statements of a row]
[test: U+00A0 at the ends of a line]
[test: a tab, a vertical tab, a form feed, U+3000, and U+FEFF between units]
[test: U+00A0 around the arrow of an edge]
[test: U+00A0 between an id and its shape]
[test: U+00A0 before the directions of a block arrow] [test: U+00A0 in a label]
[test: U+00A0 in a class definition] [test: U+00A0 in a style]
[test: U+00A0 inside an empty description block]
[test: U+00A0 in a composite head] [test: U+0085 inside an id]
