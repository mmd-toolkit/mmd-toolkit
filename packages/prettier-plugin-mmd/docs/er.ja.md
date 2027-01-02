# ER 図の整形規則

英語版: [er.md](./er.md)

prettier-plugin-mmd が ER 図をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
class 図と同じ規則はそう書き、
理由は [class 図の整形規則](./class.ja.md) にあります。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### 字下げ

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、ヘッダーの後の文は、
ヘッダーより 1 段深く置きます。
Prettier は、ブロックの本体（JavaScript の関数の本体、CSS の規則の宣言）を、
それを開く行より 1 段深く印字します。

[fixture: indentation/written-indentation-dropped]

subgraph の文は、subgraph の行より 1 段深く置き、その `end` は、
その行と同じ段に、行に単独で置きます。
文の後に書かれていても同じです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
subgraph の文は開く行より 1 段深く、`end` はその行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。
文の後に書かれた `end` は、[1 行に 1 文](#1-行に-1-文)のとおり、
行に単独で置きます。

[fixture: indentation/nested-subgraphs]
[fixture: subgraphs/end-on-the-line-of-a-statement]

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、実体の属性は、
実体の行より 1 段深く置き、その `}` は、その行と同じ段に置きます。
Prettier がブロックの中の行をそう印字するためです。
subgraph の中でも同じです。

[fixture: indentation/attribute-blocks-in-subgraphs]

1 段は Prettier の `useTabs` と `tabWidth` のオプションが決め、
既定は空白 2 つです。

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

入力に書かれた字下げは保ちません。
行頭の空白は、mermaid.js にとって何でもないためです。
字下げは構造だけで決められるので、段ごとに 1 つの規則で、
入力の字下げによらず同じテキストになります。

[fixture: indentation/written-indentation-dropped]

例外の 1 つは、
最初に印字される行に direction を含む `accTitle` と `accDescr` の文で、
1 桁目を保ちます。
字句解析器は、1 桁目ではそれをタイトルか説明として読み、
字下げの後では direction
の行として読むためです（[アクセシビリティの文](#アクセシビリティの文)を参照）。

入力
([indentation/nested-subgraphs-input.mmd](../tests/fixtures/er/indentation/nested-subgraphs-input.mmd)):

```mmd
erDiagram
subgraph Outer
A
subgraph Inner [Title]
B ||--o{ C : x
end
D
end
E
```

出力
([indentation/nested-subgraphs-output.mmd](../tests/fixtures/er/indentation/nested-subgraphs-output.mmd)):

```mmd
erDiagram
  subgraph Outer
    A
    subgraph Inner[Title]
      B ||--o{ C : x
    end
    D
  end
  E
```

### 属性ブロック

属性ブロックの `{` は、空白 1 つの後に、実体の行に置きます。
各属性は、1 段深く、行に 1 つずつ置き、`}` は、実体と同じ段に、
行に単独で置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
各属性は実体の行より 1 段深く、閉じる `}` はその行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。
規則 1 は、`{` の前の空白とタブを、実体の行で、空白 1 つにします。
Prettier は、`function f(){}` を `function f() {}` と印字し、`class A`、改行、
`{}` を `class A {}` と印字します。
属性の 2 つの行をコメント領域が結ぶ所では、
属性全体を書かれたまま残すことがあります（[属性の空白](#属性の空白)を参照）。

[fixture: attribute-blocks/opening-brace-after-one-space]
[test: a comment line after U+2028 between the key and the comment of an attribute in a diagram whose separators all stay]
[fixture: attribute-blocks/split]

1 行に書かれたブロックや、最初の属性が `{` の行に、
最後の属性が `}` の行にあるブロックも、こう分けます。
mermaid.js は属性ブロックを改行に関係なく読むので、同じ属性を読みます。
[state](./state.ja.md#複合状態)も、
1 行に書かれた本体を同じように分けます（規則 2）。

[fixture: attribute-blocks/split] [corpus fixture: er/gram-attributes-one-line]
[corpus fixture: er/gram-attribute-split-lines]

`}` の後に同じ行で続く文は、[1 行に 1 文](#1-行に-1-文)のとおり、
行に単独で置きます。

[fixture: attribute-blocks/entity-after-closing-brace]
[corpus fixture: er/gram-block-then-name-one-line]

`{` の前の名前、別名、クラスは、[実体](#実体)と同じに整形します。

[fixture: attribute-blocks/alias-and-classes]

空白しかない空のブロックは、どう書かれていても、
実体の行に `{}` として印字します。
`{ }` も `{   }` も、別々の行の波括弧も、属性のない実体を宣言します。
Prettier が `x = { }` を `x = {}` と印字するのと同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
何もない波括弧の中に空白を置きません。

波括弧の間の `;` で、mermaid.js の行の規則が無視するものは、
空白と一緒に落とします（[セミコロン](#スタイル文の末尾のセミコロン)を参照）。
ただし、落とすと規則がその行の別の `;` を無視するようになるときは、
図が変わるので、`{;}` として残します。
`A["style:#amp;"] { ;`、改行、`}` は、`A["style:#amp;"] {;}` に印字します。
ブロックの `;` が無いと、規則は別名の `;` を取り、
`style:&` が `style:#amp` と描かれます。

[fixture: attribute-blocks/empty-block-ignored-semicolon-kept]
[fixture: attribute-blocks/empty-block-ignored-semicolon-dropped]
[fixture: attribute-blocks/empty-block-two-ignored-semicolons-kept]
[fixture: attribute-blocks/written-line-empty-block-ignored-semicolon-kept-before-an-unclosed-directive]

[fixture: attribute-blocks/empty-unified] [corpus fixture: er/gram-block-empty]
[corpus fixture: er/gram-block-empty-space]
[corpus fixture: er/gram-block-empty-line-feed]
[corpus fixture: er/gram-block-blank-lines]

書かれたまま残る行（[1 行に 1 文](#1-行に-1-文)と
[複数行の文](#複数行の文)を参照）では、1 行にあるブロックは、
その行と一緒に書かれたままにします。
複数行にまたがるブロックは、`}` が、書かれたまま残らない行にあるとき、
ブロックとして印字します。
行の文は、その行に一緒に残し、文の単位の間の空白は通常どおり整形します。
ただし、mermaid.js がその行をどう読むかを決める空白は書かれたまま残します。
`1` と次の名前の接触、空白でもタブでもない空白文字、`class` の後の隙間です。
コメント行がつなぐ行も例外で、
`{` までを書かれたままにします（[複数行の文](#複数行の文)を参照）。
空でないブロックでは、`{` の後ろにあるものは、その行に書かれたまま残し、
その後の属性と `}` は、ほかの実体と同じに置きます。
`int a List~int~ b` の行のように、本体の行が書かれたまま残るときも同じで、
書かれたまま残るのはその行だけです（[属性の空白](#属性の空白)を参照）。
`}` の後ろにブロックを持たない文が続くときも同じです。
`1A {`、`int x`、`} B[";"]` は、`1A {`、1 段深い `int x`、
実体の段の `} B[";"]` に印字します。
そのため、複数行にまたがる空のブロックは、`{` の後ろに何があっても（空白、タブ、
U+2028）、波括弧の間に何があっても、
行の終わりが ` {}`（上のように `;` を残すときは `{;}`）になります。
ただし、`}` と閉じる行の残りが `{` の行につながると、別の読みになるときは別で、
行を離したままにします。
mermaid.js の行の規則（[セミコロン](#スタイル文の末尾のセミコロン)を参照）は、
規則に合う行の最後の `;` を無視するので、つないだ行では、
2 つの行のときと別の `;` を無視することがあります。
`"style:#x"; B {`、改行、`} A["x;y"]` は、
最初の行では `"style:#x"` の後ろの `;` を無視しますが、
つないだ行では `A["x;y"]` の中の `;` を無視し、最初の `;` が区切りとして残って、
mermaid.js が拒否します。
規則が、どちらでも同じ `;` を無視するときは、`"style:#x"; B {`、改行、
`}` のように、行をつなぎます。
`{` の前の同じ行に、属性ブロックの中の `~` があり、書かれたまま残る行も、
行を離したままにします。
引用符の名前やディレクティブの中の `~` は、行を離したままにせず、
行をつなぎます。
`A["style:#x;~y"] B {`、改行、`}` は、`A["style:#x;~y"] B {}` です。
`}` の後の方向の行がその行に残るときも、行を離したままにします。
向きを決める `%% direction RL` がその例です。
方向の行は、置かれた行の全体を取るので、つないだ行では実体が消えます。
閉じていないディレクティブが `}` の後にあると、次の行も閉じる行につながり、
ディレクティブを書かれたまま残して、ブロックの行はほかと同じようにつながります。
ただし、つながった行で属性ブロックかサブグラフが始まるときは、
ブロックは 2 行のまま残ります。
`{}` にすると、そこで始まる本体は次の整形で初めて整えられるからです。
閉じる行の U+2028 か U+2029 の後のコメントが次の行をつなぎ、
その文字を持つ名前もテキストもないときも、ブロックは 2 行のまま残ります。
そのような行は書かれたまま残すからです。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
`A {`、改行、`} B `、U+2028、`%% c`、次の行の `C` は行を保ちます。
`B` の後の空白がなければ、その文字と `C` は名前の一部になり、
ブロックは `{}` になります。
つながった行には次の行も入るので、
行の規則がそこで別の `;` を無視するようになるときも、行を離したままにします。
`A["style:#x"] {`、改行、`} %%{x y`、改行、`B["a;b"]` は行を保ちます。
`{}` にすると、規則が `a;b` の `;` を無視するからです。
`{}` にすると、ブロックより前の属性の `~` の語が伸びる所でも、
行を離したままにします（[複数行の文](#複数行の文)を参照）。
行を離したままにするとき、
波括弧の間に U+2028 と U+2029 以外の空白しかなければ（mermaid.js
はブロックの中の空白を読み飛ばします）、
`{` までの行はどのブロックの開く行とも同じに印字し、改行を 1 つ置き、
実体の字下げに `}` を置きます。
行末の `{` の後ろの空白と、波括弧の間の空行は何も描かず、Prettier も、
行をまたいで書かれた空のブロックの波括弧の横には、
そのどちらも印字しません（CSS の規則を `a {`、空白 2 つ、空行 2 つ、
`}` と書くと、`a {` と、次の行の `}` に印字されます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
`}` は、ブロックを開く行と同じ段に置きます（[字下げ](#字下げ)のとおりです）。
波括弧の間に、U+2028 か U+2029 があるときは、
`{` より後ろは書かれたままにします。
ただし `}` の前の同じ行に空白とタブだけがあれば、`}` は実体の字下げに置きます。
`{` の行を、その行の文と一緒に書かれたまま印字するときも、
`{` より後ろの行は同じに印字します。
行の印字については
[`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)を参照してください。
`}` は実体の字下げに置き、波括弧の間に U+2028 と U+2029 以外の空白しかなければ、
`{` の後ろの空白と、波括弧の間の空行は、ほかの所と同じく落とします。
行を書かれたままにしているのは、行の規則が無視する `;` と、
その後ろの U+2028 か U+2029 の位置、または行が読まれる位置です。
行末の `{` の後ろ、波括弧の間、後の行にある `}` の前の空白は、
そのどれにも入りません。
`"style:#x"; B {`、U+2029、改行、空白 4 つ、`} A["x;y"]` は、
`}` を実体の字下げ（空白 2 つ）の後ろに置いて印字します。
`1a B {`、空白 2 つ、改行 2 つ、`}1b` は、`1a B {}1b` に印字します。
`end` の行が、整数の名前だけではない理由（下記）で書かれたまま残るサブグラフは、
全体を書かれたまま印字し、中の行は書かれた字下げを保ちます。
ヘッダーだけがブロックの字下げに立ちます。
その本体にある空のブロックも、どの深さでも同じです。
`}` は、実体が始まる行の、書かれた字下げに置きます。

[test: an empty ER attribute block in a subgraph whose end line stays as written, with spaces after its opening brace, an empty line, and four spaces before its closing brace]
[test: an empty ER attribute block in a subgraph whose end line stays as written, after two spaces of indentation]
[test: an empty ER attribute block in a subgraph whose end line stays as written, in a subgraph after a tab]
[test: an empty ER attribute block in a subgraph whose end line stays as written, with two empty blocks after a statement]
[test: an empty ER attribute block in a subgraph whose end line stays as written, and a block with an attribute]
[test: an empty ER attribute block in a subgraph whose end line stays as written, after a directive over two lines]
[test: an empty ER attribute block in a subgraph whose end line stays as written, after a comment line that joins its line to the line before]
[test: an empty ER attribute block in a subgraph whose end line stays as written, and U+00A0 before the closing brace]
[fixture: attribute-blocks/written-line-empty-block-before-an-unclosed-directive]
[fixture: attribute-blocks/written-line-empty-block-before-an-unclosed-directive-in-a-subgraph]
[fixture: attribute-blocks/written-line-empty-block-kept-before-a-block-on-the-joined-line]
[fixture: attribute-blocks/written-line-empty-block-kept-before-a-subgraph-on-the-joined-line]
[test: the lines of an empty ER block before a statement and a comment after U+2028 that joins the next line]
[test: an empty ER block before a name that goes on over a comment line after U+2028 as `{}`]
[fixture: attribute-blocks/written-line-empty-block-kept-before-an-uppercase-subgraph-on-the-joined-line]
[fixture: attribute-blocks/written-line-empty-block-before-an-unclosed-directive-and-an-accessibility-block]
[fixture: attribute-blocks/written-line-empty-block-before-an-unclosed-directive-and-an-accessibility-title]
[fixture: attribute-blocks/written-line-empty-block-before-an-unclosed-directive-and-a-number-name]
[fixture: attribute-blocks/written-line-empty-block-with-a-number-name-before-an-unclosed-directive]
[fixture: attribute-blocks/written-line-empty-block-kept-before-a-joined-line-with-a-semicolon]
[test: U+2028 between the braces of an empty ER block before an unclosed directive that joins a line with a `;`]
[test: U+2029 between the braces of an empty ER block before an unclosed directive that joins the next line]
[test: a name that a comment line after U+2028 cuts before `subgraph`, on the line that an unclosed directive joins to an empty ER block]
[test: U+2028 between the braces of an empty ER block before an unclosed directive that joins the next line]
[test: U+00A0 before the closing brace of an empty ER block before an unclosed directive that joins the next line]
[test: the lines of an empty ER block before a statement and a comment after U+2028 that joins the next line]
[fixture: attribute-blocks/written-line-empty-block-ignored-semicolon-both-lines]
[fixture: attribute-blocks/written-line-empty-block-ignored-semicolon-closing-line-ends]
[fixture: attribute-blocks/written-line-empty-block-ignored-semicolon-in-subgraph]
[fixture: attribute-blocks/empty-block-joined-where-the-lines-read-the-same]
[fixture: attribute-blocks/written-line-tilde-line]
[fixture: attribute-blocks/written-line-tilde-line-closing-remainder]
[fixture: attribute-blocks/empty-block-joined-where-the-tilde-is-not-in-an-attribute-block]
[fixture: attribute-blocks/written-line-empty-block-tilde-attribute-on-a-semicolon-line]
[fixture: attribute-blocks/written-line-empty-block-tilde-in-a-string-of-an-attribute]
[fixture: attribute-blocks/written-line-empty-block-closing-brace-at-the-indentation-of-the-entity]
[fixture: attribute-blocks/written-line-empty-block-spaces-after-the-brace-dropped]
[fixture: attribute-blocks/written-line-empty-block-tab-after-the-brace-dropped]
[fixture: attribute-blocks/written-line-empty-block-empty-line-dropped]
[fixture: attribute-blocks/written-line-empty-block-whitespace-only-line-dropped]
[fixture: attribute-blocks/written-line-empty-block-tilde-whitespace-and-empty-line-dropped]
[fixture: attribute-blocks/written-line-empty-block-in-subgraph-whitespace-dropped]
[fixture: attribute-blocks/written-line-empty-block-before-a-kept-direction-line]
[fixture: attribute-blocks/empty-direction-line-header-formatted]
[fixture: attribute-blocks/written-line-empty-block-with-a-name-and-a-class-before-a-kept-direction-line]
[fixture: attribute-blocks/empty-block-joined-before-a-direction-line-that-moves]
[test: an empty ER attribute block that stays over several lines, whose U+00A0 after its opening brace is dropped]
[test: an empty ER attribute block that stays over several lines with U+2028 after its opening brace]
[test: an empty ER attribute block that stays over several lines, whose U+00A0 line between its braces is dropped]
[test: an empty ER attribute block that stays over several lines with U+2029 after its opening brace, after a semicolon that the line rule ignores]
[test: an empty ER attribute block that stays over several lines with U+2028 on a line between its braces, after a semicolon that the line rule ignores]
[test: an empty ER attribute block that stays over several lines with U+2029 after its opening brace, after a semicolon that the line rule ignores, and four spaces before its closing brace]
[test: an empty ER attribute block that stays over several lines with U+2029 after its opening brace, after a semicolon that the line rule ignores, and a tab before its closing brace]
[test: an empty ER attribute block that stays over several lines with U+2028 after its opening brace, after a semicolon that the line rule ignores, and U+00A0 before its closing brace]
[test: an empty ER attribute block that stays over several lines with spaces after its opening brace and an empty line before its closing brace, after a semicolon that the line rule ignores and U+2028]
[test: an empty ER attribute block that stays over several lines with U+2029 after its opening brace, after a semicolon that the line rule ignores, in a subgraph]
[test: an empty ER attribute block that stays over several lines with U+2029 after its opening brace, after a semicolon that the line rule ignores, before a closing line that a semicolon ends]
[test: an empty ER attribute block that stays over several lines with U+2028 after its opening brace, after a tilde in an attribute block]
[test: an empty ER attribute block that stays over several lines with U+2029 after its opening brace, after a tilde in an attribute block]
[test: an empty ER attribute block that stays over several lines with U+2028 after its opening brace, after a tilde in an attribute block, in a subgraph]
[fixture: attribute-blocks/written-line-closing-brace-after-an-attribute]
[fixture: attribute-blocks/written-line-closing-brace-after-two-attributes]
[fixture: attribute-blocks/written-line-closing-brace-after-an-attribute-before-a-statement]
[fixture: attribute-blocks/written-line-closing-brace-after-an-attribute-before-an-ignored-semicolon]
[fixture: attribute-blocks/written-line-closing-brace-after-an-attribute-before-an-empty-description]
[fixture: attribute-blocks/written-line-closing-brace-after-an-attribute-before-a-replaced-percent-direction]
[fixture: attribute-blocks/written-line-closing-brace-after-a-directive]
[fixture: attribute-blocks/written-line-closing-brace-after-an-attribute-of-the-opening-line]
[fixture: attribute-blocks/written-line-closing-brace-after-a-comment-line-and-an-attribute]
[fixture: attribute-blocks/written-line-closing-brace-after-empty-lines-and-attributes]
[fixture: attribute-blocks/written-line-closing-brace-after-an-attribute-at-the-end]
[test: U+2028 between an attribute and the closing brace of a block on a number-name line, in an ER diagram]
[test: U+2029 between an attribute and the closing brace of a block on a number-name line, in an ER diagram]
[test: U+00A0 between an attribute and the closing brace of a block on a number-name line, in an ER diagram]
[test: U+2028 after the closing brace of a block on a number-name line, in an ER diagram]
[fixture: attribute-blocks/written-line-block-with-a-kept-attribute]
[fixture: attribute-blocks/block-with-a-kept-attribute-before-a-statement]
[fixture: attribute-blocks/written-line-statement-after-the-closing-brace]
[fixture: attribute-blocks/written-line-statement-after-a-closing-brace-after-an-attribute]
[fixture: attribute-blocks/written-line-semicolon-in-a-comment-before-the-closing-brace]
[fixture: attribute-blocks/written-line-percent-direction-after-the-closing-brace]
[fixture: attribute-blocks/written-line-empty-block-before-a-statement]
[fixture: attribute-blocks/written-line-block-after-a-description-block-before-a-statement]
[fixture: attribute-blocks/written-line-block-that-opens-on-a-second-written-line]

書かれたまま残る行で始まる文は、それが続く後の行の文と一緒に印字します。
後の行のうち、ブロックや subgraph の中の行と、
ブロックや subgraph が開くだけでどれも閉じない行は、
そのブロックや subgraph が印字します。
1 行の中で閉じる、属性のない `{}` は、ここではブロックに数えないので、
`} D {} 1b B {` もそういう行です。
`}` の行のように、それ以外の後の行が書かれたまま残るときは、
それらの文はすべて書かれたままです。
自分の `}` がそういう行にないブロックも同じです。
`1A accDescr {`、`t`、`} X[";"] {`、`int y`、`} 1b B[";"] {`、`int x`、
`} C[";"]` では、`X` の `}` の行が書かれたまま残るので、`B` も書かれたままです。

`;` のない行のうち、直後に文字が続く実体だけのために書かれたまま残る行は、
ブロックを書かれたままにしません。
ここで言う実体は、`1` と、
ほかの整数の名前の実体です（[1 行に 1 文](#1-行に-1-文)を参照）。
その行に `}` や `end` があるブロックは、ほかのブロックと同じに印字し、
その行の文はまとめたまま置きます。
`A {`、改行、`int x`、改行、`}1b` は、`int x` を 1 段深く、
`}1b` を実体の段に置いて印字します。
subgraph の中の `A` と `1end` は、見出しより 1 段深く印字します。

[fixture: attribute-blocks/written-line-empty-block-on-the-opening-line-of-the-next-block]
[fixture: attribute-blocks/written-line-closing-brace-with-semicolon-before-next-block-kept]
[fixture: attribute-blocks/written-line-closing-brace-on-the-opening-line-of-the-next-block]
[fixture: attribute-blocks/written-line-block-before-a-statement-on-a-later-written-line]
[fixture: attribute-blocks/written-line-closing-brace-before-spaced-number-names]
[fixture: attribute-blocks/written-line-closing-brace-before-a-number-name-and-a-directive]

`}` が、ほかの理由で書かれたまま残る行にあるブロックは、属性があれば、
その行と一緒に書かれたままにします。
その行に、上に述べた実体があるときも同じです。
`int a List~int~ b }1c` は `~` のために残り、`}1b %%{x y` は、
閉じていないディレクティブが次の行をつなぐので残ります。
空のブロックは、上と同じに印字します。

[fixture: attribute-blocks/written-line-closing-brace]
[fixture: attribute-blocks/written-line-empty-block-closing-brace-on-a-line-read-by-its-place]
[fixture: attribute-blocks/written-line-empty-block-spaces-and-empty-line-dropped-on-a-line-read-by-its-place]
[fixture: attribute-blocks/written-line-closing-brace-after-an-attribute-on-a-kept-line]
[fixture: attribute-blocks/written-line-closing-brace-after-attributes-with-tildes-kept]
[fixture: attribute-blocks/written-line-closing-brace-before-a-number-name-and-an-unclosed-directive-kept]
[fixture: attribute-blocks/written-line-closing-brace-after-tildes-before-a-number-name-kept]
[fixture: statements-one-per-line/number-name-before-end-with-unclosed-directive-kept]

属性の各部分の間の空白を除き、そのような行に `}` があるブロックの属性と、
そのような行に `end` がある subgraph は、書かれたまま残します。

閉じたディレクティブの外にあって残る `;` を含み、
ほかに書かれたまま残る理由がない行は整形します。
テキストを `:` に寄せると `direction` を持つ `accTitle` と `accDescr` の行で、
その行かテキストの行に `;` か `%%` があるものも、同じです。
そのような行の文は、行に一緒に残ります。
ただし、説明ブロックの所で分ける場合と、閉じの所で分ける場合は別です。
詳しくは [`;` を含む行](./compatibility.ja.md#-を含む行) と
[1 行に 1 文](#1-行に-1-文) を参照してください。
閉じの所で分ける行は、ここで言う行に含まれず、
その行のブロックはほかのブロックと同じように印字します。
その行にあるブロックはブロックとして印字します。
`{` の行にある属性は、その行が上の行のどれかであれば、そこに残り、
ソースに空白がなくても、前に空白が 1 つ入ります。
改行のない波括弧の内側に、
[規則 1](./printed-form.ja.md#1-記号の横の空白) が与える形です。
行末にある `{` の後ろの空白とタブは落とします。
属性を持つブロックを 1 行に書いたものは 1 行のままで、
`}` の前に空白が 1 つ入ります（そのような行の `T {int a}` は `T { int a }`
です）。
閉じたディレクティブの外にあって残る `;` を含む行では、
行の上で `}` の後ろに文があるか、
ディレクティブの外の `;` が後ろに残る場合を除いて、
`}` が単独の行に移ります（[1 行に 1 文](#1-行に-1-文)を参照）。
ただし、属性を `{` の行に印字するとその行が方向の行になる所では、
属性をそこに残しません。
mermaid.js はその行を拒否します。
属性の前の空白にコメントもディレクティブもないとき、
そこの U+2028 や U+2029 は印字で落ちますが、
書かれたテキストではその文字が方向の行の届く範囲を切っています。
そのため `A {`、U+2028、`int id "direction LR;"`、U+2028、`}` は、
属性を単独の行に置いて印字します。
属性のコメントの中やディレクティブのそばのように、
`direction` の前に残る U+2028 や U+2029 があれば、属性はその行に残ります。

[fixture: subgraphs/header-description-block-on-a-semicolon-line]
[fixture: statements-one-per-line/semicolon-line-block-kept]
[fixture: statements-one-per-line/semicolon-after-block-closing-before-a-directive-kept]
[fixture: statements-one-per-line/dropped-style-semicolon-after-a-block-splits-line]
[test: ER: keeps an attribute on the line of its `{` where U+2028 after a directive stays]
[test: ER: keeps an attribute on the line of its `{` where U+2028 before a directive stays]
[test: ER: keeps two attributes on the line of their `{` where U+2028 before a directive between them stays]
[test: ER: puts an attribute on a line of its own where the line of its `{` would be a direction line]
[test: ER: moves two attributes off the line of their `{` where the second would make a direction line]
[test: ER: keeps an attribute on the line of its `{` where U+2028 in its comment stops the direction line]
[fixture: attribute-blocks/semicolon-line-spaces-after-brace]
[fixture: attribute-blocks/directive-after-opening-brace]
[fixture: attribute-blocks/block-on-one-line-space-before-the-closing-brace]
[fixture: attribute-blocks/subgraph-header-line-spaces-after-brace]
[fixture: attribute-blocks/written-line-number-name]
[fixture: attribute-blocks/written-line-tilde-line]
[fixture: attribute-blocks/written-line-unclosed-directive]
[fixture: attribute-blocks/written-line-closing-brace]
[fixture: attribute-blocks/semicolon-line]
[test: an empty attribute block over several lines after a comment line after U+2028 inside the name of an ER entity]
[test: an empty attribute block on one line after a comment line after U+2028 inside the name of an ER entity]
[test: an empty attribute block on one line after a comment line after U+2029 inside the name of an ER entity]
[test: an empty attribute block over several lines after a name in quotes and U+2028]
[test: an empty attribute block over several lines after a name in quotes and U+2029]
[test: an empty attribute block over several lines after a name in quotes and U+2028 in a subgraph]
[test: an empty attribute block with an empty line before its closing brace after a name in quotes and U+2028]
[test: an empty attribute block with U+2028 after its opening brace after a name in quotes and U+2028]
[test: an empty attribute block on one line after a name in quotes and U+2028]
[test: an empty attribute block over several lines after U+2028 and class]
[test: an empty attribute block over several lines after a semicolon that the line rule ignores and U+2028]
[test: an empty attribute block with U+2028 after its opening brace after a semicolon that the line rule ignores]
[test: an empty attribute block with U+2028 after its opening brace after the ER entity 1 that touches a letter]
[test: an attribute block over several lines after a name in quotes and U+2028]
[test: U+2028 and an attribute block after a name in quotes]
[test: an attribute block over several lines after U+2028 and class]
[test: an attribute block over several lines after a semicolon that the line rule ignores and U+2028]
[test: an attribute block over several lines after the ER entity 1 that touches a letter and U+2028 after its opening brace]
[test: an attribute block of an entity after the end of an ER subgraph and U+2028, and a comment line after U+2028 after its closing brace]
[test: an empty attribute block of an entity after the end of an ER subgraph and U+2028, and a comment line after U+2028 after its closing brace]
[test: an attribute block of an entity after the end of an ER subgraph and U+2028, and a comment line after U+2028 at the end of the text]
[test: an attribute block of an entity after the end of an ER subgraph and U+2029, and a comment line after U+2029 after its closing brace]
[fixture: attribute-blocks/written-line-closing-line-kinds]
[fixture: attribute-blocks/written-line-unclosed-directive-semicolon]
[test: an empty attribute block over several lines before a name that is a no-break space and a comment line]
[test: an attribute block over several lines before a name that is a no-break space and a comment line]
[test: an attribute block over several lines of an entity after a statement, before a name that is a no-break space and a comment line]

波括弧と同じ行にディレクティブだけがある属性のないブロックは、
ディレクティブをその行に残し、波括弧の中に空白を置きません。
1 行の、ディレクティブだけを持つ説明ブロックと同じです。
`A { %%{init: {}}%% }` は `A {%%{init: {}}%%}` と印字します。
間に空行だけを挟んで `}` が後の行にあっても同じです。
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)を参照。
ただし、
そうすると `~` の語が伸びる所は別です（[複数行の文](#複数行の文)を参照）。
コメント行や、行に単独で置かれたディレクティブがあるブロックは、
ブロックとして印字します。

[fixture: attribute-blocks/empty-with-directive-kept]
[fixture: attribute-blocks/empty-with-comment-line-over-lines]
[fixture: attribute-blocks/empty-with-directive-line-over-lines]

mermaid.js が読まないテキスト、つまり間に何もない 2 つのバッククォートは、
2 つの属性の間、最初の前、最後の後、またはブロックに 1 つだけあるとき、
ブロックの項目です。
行に単独で、書かれたまま置きます。
間に空白だけがある単位の並びは 1 つの項目です。
その並びの各行はブロックの深さに置き、行末の空白とタブは落とし、
続く空行は 1 つにします。
ブロックの中の行について
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えるとおりです。
ディレクティブの中で始まる行や、中で終わる行の空白は、それの一部なので、
書かれたままにします。
ほかに何もない `%%` の後の空白も、書かれたままにします。
`%%` の後に空白があるとコメントで、`%%` だけではコメントではありません。

[fixture: attribute-blocks/ignored-text-own-line]
[fixture: attribute-blocks/ignored-text-run-kept]
[fixture: attribute-blocks/ignored-text-run-lines]
[fixture: attribute-blocks/ignored-text-run-with-comment]
[fixture: attribute-blocks/ignored-text-run-with-comment-blanks-dropped]
[fixture: attribute-blocks/ignored-text-run-with-directive]
[fixture: attribute-blocks/ignored-text-run-blank-lines]
[corpus fixture: er/gram-empty-backquotes-between-attributes]
[corpus fixture: er/gram-empty-backquotes-twice]

`}` の行で `}` の前にあるディレクティブは、ブロックの中の行に単独で置き、
`}` はその次の行に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
Prettier は、閉じる `}` の前のコメントを、ブロックの中の行に単独で印字します。
`}` の後にあって行を終えるディレクティブは、
前に空白 1 つを置きます（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照）。

[fixture: attribute-blocks/directive-before-closing-brace-own-line]
[fixture: attribute-blocks/directive-after-closing-brace-kept]

ブロックの中のコメント行と空行は、
ほかのブロックと同じに扱います（[コメント](#コメント)と[空行](#空行)を参照）。

[fixture: attribute-blocks/comment-lines-and-blank-lines]

入力
([attribute-blocks/split-input.mmd](../tests/fixtures/er/attribute-blocks/split-input.mmd)):

```mmd
erDiagram
CAR{
string registrationNumber PK
        string make
}
PERSON { string firstName string lastName }
HOUSE {string address
int number}
```

出力
([attribute-blocks/split-output.mmd](../tests/fixtures/er/attribute-blocks/split-output.mmd)):

```mmd
erDiagram
  CAR {
    string registrationNumber PK
    string make
  }
  PERSON {
    string firstName
    string lastName
  }
  HOUSE {
    string address
    int number
  }
```

入力
([attribute-blocks/ignored-text-own-line-input.mmd](../tests/fixtures/er/attribute-blocks/ignored-text-own-line-input.mmd)):

```mmd
erDiagram
A { int a `` string b }
B {
``
}
C {
`` int c
}
D {
int d ``
}
```

出力
([attribute-blocks/ignored-text-own-line-output.mmd](../tests/fixtures/er/attribute-blocks/ignored-text-own-line-output.mmd)):

```mmd
erDiagram
  A {
    int a
    ``
    string b
  }
  B {
    ``
  }
  C {
    ``
    int c
  }
  D {
    int d
    ``
  }
```

入力
([attribute-blocks/directive-before-closing-brace-own-line-input.mmd](../tests/fixtures/er/attribute-blocks/directive-before-closing-brace-own-line-input.mmd)):

```mmd
erDiagram
A {
int a
%%{init: {}}%% }
```

出力
([attribute-blocks/directive-before-closing-brace-own-line-output.mmd](../tests/fixtures/er/attribute-blocks/directive-before-closing-brace-own-line-output.mmd)):

```mmd
erDiagram
  A {
    int a
    %%{init: {}}%%
  }
```

### 属性の空白

属性は 1 行に印字します。
型、名前、キー、コメントの間は空白 1 つで、
2 つの部分の間の空白とタブの連続は空白 1 つにします。

[fixture: attribute-spacing/parts-collapsed]

属性は列にそろえません。
そろえると、属性を 1 つ変えただけでブロックの全行が変わり、
名前の幅は文字数で数えられず、mermaid.js の文書の例もそろえていないからです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、属性の部分を続く値として、
その間の空白とタブを、空白 1 つにします。
Prettier が CSS の `margin: 1px    2px;` を、
`margin: 1px 2px;` と印字するためです。
省略可能な型の `?` は、型を修飾する印なので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
型との間に空白を置きません。
Prettier が `i ++` を `i++` と印字するのと同じです。
そのため、どう書かれていても型に接します。

[fixture: attribute-spacing/optional-touching]
[fixture: attribute-spacing/optional-touching-tab]

キーは、前に空白を置かない `,` と空白 1 つで区切ります。
空白とタブについては、mermaid.js が一覧を同じに読む所では、
Prettier がコンマをそう印字するからです。
詳しくは [規則 1](./printed-form.ja.md#1-記号の横の空白) を参照してください。
キーは、大文字小文字を変えると図が変わるため、
書かれた大文字小文字を保ちます（詳しくは
[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)
を参照）。

[fixture: attribute-spacing/keys-comma-space]
[fixture: attribute-spacing/keys-case-kept]

コメントは、名前やキーに接して書かれていても、空白 1 つの後に置きます。
コメントは名前やキーの後に続く値であり、並んで続く値の間に空白を 1 つ置く形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブに与えます。
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。

[fixture: attribute-spacing/comment-one-space]

型のテキストは、内側の余白を除くと対象にするどの版でも図が変わるため、
書かれたまま残します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
ただし、型のチルダの語とバッククォートの語の中の空白とタブの連なりは、
空白 1 つにして印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
間に連なりがあっても同じに描かれるテキストの語と語の間に、空白 1 つを与えます。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
名前は、バッククォートで囲んだものも、書かれたまま残します。
コメントのテキストも、書かれたまま残します。
バッククォートで囲んだ名前は、内側の連なりも含めて描かれます。
連なりを空白 1 つにすると、名前を読む対象の版は、
別の図を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: attribute-spacing/tilde-word-runs-collapsed]
[fixture: attribute-spacing/backquoted-word-runs-collapsed]
[fixture: attribute-spacing/backquoted-name-runs-kept]

複数行に書かれた属性は 1 行に印字します。
属性ブロックは改行に関係なく読まれるからです。
型、名前、キー、コメントの間には、改行が書かれていても空白 1 つを置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、続けて並ぶ値の間にある空白、
タブ、改行を、そう置くからです。
Prettier は CSS の `margin: 1px`、改行、
`2px;` を `margin: 1px 2px;` と印字します。

[fixture: attribute-spacing/over-lines-joined]
[corpus fixture: er/gram-attribute-split-lines]
[corpus fixture: er/gram-name-then-key-next-line]

部分の間に、コメント行か、行の始めのディレクティブがある属性は、改行を保ちます。
行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
例外は、`~` の語が越えて伸びる改行です（[複数行の文](#複数行の文)を参照）。
後続の構造部分と独立した注釈類行は、subgraph の中でも、
属性の内側に 1 段字下げします。
型、名前、引用符付きコメントの内部は、書かれたまま残します。
後続の構造部分の列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
コメント行やディレクティブの隣の改行は残ります。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)は、
Prettier にない種類の隙間を、ほかの図がその隙間に印字する形にします。
[sequence](./sequence.ja.md#複数行の文) が、その改行を残します。

[fixture: attribute-spacing/comment-line-inside-kept]
[fixture: attribute-spacing/comment-and-empty-line-kept]
[fixture: attribute-spacing/directive-inside-kept]
[fixture: attribute-spacing/comment-continuation-with-multiline-value]
[fixture: attribute-spacing/directive-continuation-tabs]

型か名前が持つ U+2028 か U+2029 の後にコメント行がある属性も、
同じように改行を保ち、後続の部分を属性の内側に 1 段字下げします。
mermaid.js はその文字を型か名前の一部として読み、コメント行を取り除きます。
そのため、その文字の代わりに改行を書くことはできません。
コメント行の後の空白は、2 つの部分の間の空白です。
そのようなコメント行の後の属性は、ほかの属性と同じように、自分の行に置きます。
その文字が型と名前の外に残る属性は、全体を書かれたまま残します（下を参照）。

[test: er/attribute-spacing/comment-region-after-a-type-that-holds-the-separator]
[test: er/attribute-spacing/comment-region-after-a-name-that-holds-the-separator]
[test: er/attribute-blocks/comment-region-between-attributes-after-a-name-that-holds-the-separator]
[test: a comment line after U+2029 between the type and the name of an attribute]
[test: two comment lines after U+2028 between the type and the name of an attribute in a subgraph]
[test: a comment line after U+2028 between the type and the name of an attribute before a key and a comment on lines of their own]
[test: a comment line after a space after U+2028 between the type and the name of an attribute]
[test: a comment line after U+2028 between the name and the comment of an attribute]
[test: an empty line after a comment line after U+2028 between the type and the name of an attribute, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 between the type and the name of an attribute, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 between the name and the key of an attribute, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 between the name and the key of an attribute, and the rest of the statement on the next line]
[test: a comment line after U+2028 between the key and the comment of an attribute in a diagram whose separators all stay]

閉じたディレクティブの外にあって残る `;` は、その行の文をひとまとめに残します。
ただし、説明ブロックの所か閉じの所で分ける場合は別です。
詳しくは [`;` を含む行](./compatibility.ja.md#-を含む行) を参照してください。
しかし継続行の字下げは残しません。
文字列の中に `;` がある属性の継続行も、ほかと同じにそろえます。

[fixture: attribute-spacing/semicolon-continuation-aligned]

物理行を結ぶコメント領域は、U+2028 か U+2029 が残り、
名前や値がその文字を持たないとき、元の配置を保ちます。
U+2028 か U+2029 の後のコメント領域があると、
mermaid.js は前後の行を 1 行として読みます。
整形はそのとき、
その行の空白と改行を最初の文の始まりから最後まで書かれたまま印字します。
ただし、実体のブロックと、その `{` の前の隙間と、
下で述べるように空けるスタイルは別です。
詳しくは[複数行の文](#複数行の文)と
[U+2028 または U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
その行にあるディレクティブは、2 つのスタイルの間の `,` の横にあるもののほかは、
空白ごと書かれた位置に残ります。
名前とラベルの引用符は、普通の行なら 1 語のテキストの引用符を外す所でも、
書かれたまま残ります。
別名の引用符も、普通の行と同じく残ります。
関係のカーディナリティと線は、普通の行と同じく記号で印字し、
その間の空白は書かれたままにします。
`A only one to zero or more B` は `A || -- o{ B` と印字します。
そのような行の style や classDef の色は、[色](#色)と同じに印字します。
色の後ろに `,` が続くか、スタイルのテキストが色の後ろで終わり、
間の文字が mermaid.js がスタイルから落とすものだけのときは、
コメント行を挟んでいても、色は小文字になります。
色にほかの文字が続くときは、コメント行の後でも、色を書かれたまま残します。
色の後ろにスタイルのテキストが続くときは、
スタイルのテキストが色の後ろに保つ U+2028 や U+2029 が、
色をその文字と接する語にします。
詳しくは [同じに描かれる色](./compatibility.ja.md#同じに描かれる色)
を参照してください。
そうした行の `classDef` と `style` の文では、スタイルが始まった後の、
コメントとディレクティブの外の最初の U+2028 か U+2029 より前を、
ほかの行と同じに空けます。
コロン、スタイルの語の間の連なり、2 つのスタイルの間の `,` は、
[スタイルとクラス](#スタイルとクラス)のとおりです。
`style A border:1px  solid`、U+2028、`%% c` は、
文字の前を `style A border: 1px solid` と印字します。
そうした `,` の横のディレクティブは、ほかの行と同じに印字します。
`,` の直後のように、文の部品の間にコメント行がある文は、
ほかの所を書かれたまま印字し、横にディレクティブがある `,` は、
まわりの空白もそのままです。
ほかの行と同じく、文字までの行をつなぐと方向の行になる文は、
書かれたまま残します。
mermaid.js は、方向の行を文の代わりに読むためです。
文字より後ろの空白は書かれたままです。
mermaid.js はコメント行の後の行をスタイルの続きとして読むので、
この例では文字は残します。
文字の後ろに `%% c`、改行、`A` が続くとき、11.7.0、11.17.2、12.0.0、12.3.0 は、
文字を改行にすると別の図を描き、空白にすると `%%` が行頭でなくなるので、
テキストを拒否します。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
改行にしても同じに読まれるところでは、
文字は改行として印字し
([U+2028 または U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行))、
文はそう書いたものと同じに印字します。
`style A fill : #F00,`、空白、U+2028、`%% c`、改行、`stroke:#ABC` では、
`fill` のコロンの横の空白は残ります。
`:` と文字の間に空白は足しません。
残る `;` を持つ文、そのスタイルの 2 つの間にコメントがある文、
そのスタイルの中にディレクティブがある文、そこで、
スタイルを始める `,` とその `:` の間に、
周りが空白とタブだけのディレクティブがある文は、スタイルを書かれたまま残します。
そのとき `,` の後の改行は、その前の空白を残します。
空白がないと、mermaid.js はテキストを拒否します。

[test: the U+2028 after a style on a line that a comment line joins, with the words of the style spaced]
[test: the U+2029 after a style of a class definition on a line that a comment line joins, with the words of the style spaced]
[test: a run of spaces before the U+2028 on such a line as one space, as the runs after the keyword and the name]
[test: a run of spaces after a comma in a style on a line that a comment line after U+2028 joins is printed as one space]
[test: a colon that touches the U+2028 on such a line without a space]
[test: one space after a colon that spaces part from the U+2028 on such a line]
[test: a directive between two styles on such a line, with the styles spaced]
[test: a no-break space beside a comma between two styles on such a line is left out as on any line]
[test: a line break before a comma between two styles on such a line is left out as on any line]
[test: a directive before a comma between two styles on such a line is printed as on any line]
[test: a U+2028 in a directive before a comma is none of the text of the styles]
[test: a no-break space beside a comma in a statement that a comment line cuts is left out]
[test: a directive beside a comma in a statement that a comment line cuts stays with its whitespace]
[test: a line break beside a comma stays where joining the lines would make a direction line]
[test: the same for a class definition, where joining the lines would make a direction line]
[test: a separator printed as a line break before a comment line leaves the styles as with that line break]
[test: a style that holds a directive on such a line as written]
[test: the styles of such a line with a directive between a comma and a colon as written]
[test: a comment line after U+2028 between the key and the comment of an attribute in a diagram whose separators all stay]
[test: ER the quotes of the names of a relationship on a line that a comment line after U+2028 joins]
[test: ER the quotes of the label of a relationship on a line that a comment line after U+2028 joins]
[test: ER the quotes of the alias of an entity on a line that a comment line after U+2028 joins]
[test: ER the quotes of an entity name on a line that a comment line after U+2029 joins]
[test: ER the words of a relationship on a line that a comment line after U+2028 joins are printed as symbols]
[test: ER a directive on a line that a comment line after U+2028 joins stays where it is written]
[test: a color before a comma in a style on a line that a comment line after U+2028 joins with the next line]
[test: a color before a comma in a class definition on a line that a comment line after U+2029 joins with the next line]
[test: the last color of a style that the line after a comment line after U+2028 goes on with]
[test: a color before a comma that follows it after whitespace in a style on a line that a comment line after U+2028 joins with the next line]
[test: a color before a comment line after U+2028 and a comma at the start of the next line in a style]
[test: a color before a comment line after U+2028 and a comma on the next line, and the last color of that line at the end of the text, in a style]
[test: the last color of a style before a comment line after U+2028 at the end of the text, with the U+2028 dropped]
[test: a color before the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: a color before the semicolon that the line rule ignores on the line after a comment line after U+2028 in a class definition]
[test: whitespace between the statements of a line that a comment line after U+2028 joins with the next line]
[test: a color before a semicolon that the line rule ignores on the line after a comment line after U+2028 in a style, where a comma starts the line]
[test: a color that characters follow after whitespace after a comment line after U+2028 in a style]
[test: a color that characters follow after whitespace in a style on a line that a comment line after U+2028 joins with the next line]
[test: the last color of the last line of a style that a comment line after U+2028 cuts, where a statement follows it]
[test: a color before a semicolon after whitespace in a style statement that a comment line after U+2028 cuts]
[test: a color before a semicolon followed by a second semicolon in a style statement that a comment line after U+2028 cuts]
[test: a color before a semicolon followed by a space and a second semicolon in a style statement that a comment line after U+2028 cuts]
[test: a color before a semicolon that touches it in a style statement that a comment line after U+2028 cuts]
[test: no whitespace between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: no whitespace between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: a space between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: a space between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: two spaces between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: two spaces between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: a tab between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: a tab between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: a vertical tab between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: a vertical tab between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: a form feed between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: a form feed between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: a no-break space between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: a no-break space between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: U+2003 between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: U+2003 between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: U+3000 between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a style: the color stays as written]
[test: U+3000 between the last color and the semicolon that the line rule ignores, before a comment line after U+2028, in a class definition: the color stays as written]
[test: a color before a comma in a class definition that a comment line after U+2028 joins is printed in lower case]
[test: a color before a comma after a space in a class definition that a comment line after U+2028 joins is printed in lower case]
[test: a color before a comma after a tab in a class definition that a comment line after U+2028 joins is printed in lower case]
[test: the last color of a class definition before a comment line after U+2028 stays as written]
[test: a semicolon that touches the last color of a class definition before a comment line after U+2028: the color stays as written]
[test: two semicolons that touch the last color of a class definition before a comment line after U+2028: the color stays as written]
[test: a color before a comma and a semicolon that touches the last color in a class definition before a comment line after U+2028]
[test: the last color of the last line of a class definition that a comment line after U+2028 cuts, where a statement follows it, is printed in lower case]
[test: a color before a comma on the first line of a class definition that a comment line after U+2028 cuts is printed in lower case]
[test: a comment beside a separator: a class definition that stays keeps the run after its comma, of an er diagram]
[test: the styles of such a line with a comment line after a comma as written]
[test: the styles of such a line of a class definition with a comment line after a comma as written]
[test: the styles of such a line with a directive line after a comma spaced, with the whitespace before the line break]
[test: a directive line before a direction value leaves the styles of such a line spaced]

属性の部分の間にあるディレクティブは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)と同じに置きます。
mermaid.js はテキストを読む前にディレクティブを取り除くので、
隙間はディレクティブがないときと同じ規則で印字し、規則が空白を置く所では、
ディレクティブの両側に空白 1 つずつを置きます（`int a %%{init: {}}%%PK` は
`int a %%{init: {}}%% PK`、
`int%%{init: {}}%% b` は `int %%{init: {}}%% b` と印字します）。
2 つの属性の間で行に単独で置かれたディレクティブは、その間に残します。
同じ行に書かれた 2 つの属性の間の閉じたディレクティブは、
2 つの文の間のものと同じに、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。

[fixture: attribute-spacing/directive-between-attributes-on-a-line]
[fixture: attribute-spacing/directive-inside-kept]
[fixture: attribute-spacing/directive-and-line-break-kept]

入力
([attribute-spacing/keys-comma-space-input.mmd](../tests/fixtures/er/attribute-spacing/keys-comma-space-input.mmd)):

```mmd
erDiagram
A {
int a PK,FK
int b PK , FK
int c UK  ,  PK  ,  FK
}
```

出力
([attribute-spacing/keys-comma-space-output.mmd](../tests/fixtures/er/attribute-spacing/keys-comma-space-output.mmd)):

```mmd
erDiagram
  A {
    int a PK, FK
    int b PK, FK
    int c UK, PK, FK
  }
```

入力
([attribute-spacing/optional-touching-input.mmd](../tests/fixtures/er/attribute-spacing/optional-touching-input.mmd)):

```mmd
erDiagram
A {
string? a
string  ?  b
`x` ? c
List~int~ ? d
}
```

出力
([attribute-spacing/optional-touching-output.mmd](../tests/fixtures/er/attribute-spacing/optional-touching-output.mmd)):

```mmd
erDiagram
  A {
    string? a
    string? b
    `x`? c
    List~int~? d
  }
```

入力
([attribute-spacing/over-lines-joined-input.mmd](../tests/fixtures/er/attribute-spacing/over-lines-joined-input.mmd)):

```mmd
erDiagram
A {
int
  a
int b
  PK
int c PK ,
 FK
int d
"comment"
}
```

出力
([attribute-spacing/over-lines-joined-output.mmd](../tests/fixtures/er/attribute-spacing/over-lines-joined-output.mmd)):

```mmd
erDiagram
  A {
    int a
    int b PK
    int c PK, FK
    int d "comment"
  }
```

### 1 行に 1 文

ER 図の 2 つの文を区切るものはなく、
mermaid.js は 1 行に続けて書かれた文も読みます。
1 行に 2 つの文があると読みにくいため、各文は行に単独で置きます。
[flowchart](./flowchart.ja.md#1-行に-1-文)、
[sequence](./sequence.ja.md#1-行に-1-文)、
[state](./state.ja.md#1-行に-1-文) の図も、1 行に 1 つの文を印字します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
`A B` は実体 A と B で、関係は 1 行に、その役割の後の実体は次の行に置き、
属性ブロックの `}`、subgraph の `end`、ヘッダーの後に続く文も、
次の行に置きます。

[fixture: statements-one-per-line/entities]
[fixture: statements-one-per-line/relationships]
[fixture: statements-one-per-line/role-then-entity]
[fixture: statements-one-per-line/subgraph-end-then-entity]
[fixture: statements-one-per-line/class-and-accessibility]
[fixture: statements-one-per-line/header-line]
[fixture: statements-one-per-line/header-line-spaces]
[corpus fixture: er/gram-two-relationships-one-line]
[corpus fixture: er/lex-role-then-name]

何も変えない空の説明ブロックは、文が始まる所ならどこでも文で、
行に単独で印字します。

[fixture: statements-one-per-line/empty-description-blocks]
[corpus fixture: er/gram-empty-description-block-between-names]

1 行の 2 つの文の間にある閉じたディレクティブは、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。

[fixture: statements-one-per-line/directive-after-statement]

subgraph を閉じる `end` の後の、
行の規則が無視する `;` がその行で唯一の `;` であれば、大文字でも、
行の上で `;` の後ろに U+2028 と U+2029 以外の空白しかなければ、その `;` を消し、
`end` は単独の行に置きます。
`"style:#x" end;` は、`"style:#x"` と、次の行の `end` として印字します。
対象にするどの版も、2 つのテキストを同じに描きます。
書かれたまま残る行では、`;` も `end` もそのままです。
no-break space のような、空白でもタブでもない空白は、`end` の後ろに残ります。
`class` や `subgraph` と最初の名前の間に無視される `;` があるときは、
隙間全体を書かれたまま残します。
`class;-A a`、`subgraph;-x`、`subgraph;é` は、
行規則が `;` を取り除いた後の接し方を保ちます。
subgraph の名前の前に U+2028 や U+2029 があるときも同じです。
mermaid.js は、テキストを読む前にその `;` を取り除くので、
キーワードと名前はそこで接しています。
間に空白を置いたテキストは、対象にする版の一部が拒否するか、違って描きます。
詳しくは [トークンの間の空白](#トークンの間の空白) と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: an end; on a line of its own in a subgraph of an ER diagram]
[fixture: statements-one-per-line/closing-end-ignored-semicolon-dropped]
[fixture: statements-one-per-line/closing-uppercase-end-ignored-semicolon-dropped]
[fixture: statements-one-per-line/number-name-before-end-with-semicolon-kept]
[fixture: statements-one-per-line/class-ignored-semicolon-before-dash-kept]
[fixture: statements-one-per-line/subgraph-ignored-semicolon-before-dash-kept]
[fixture: statements-one-per-line/subgraph-ignored-semicolon-before-non-ascii-kept]
[test: er/statements-one-per-line/R44-er-subgraph-LS-c-before]
[test: er/statements-one-per-line/R44-er-subgraph-PS-c-before]
[fixture: statements-one-per-line/closing-end-ignored-semicolon-before-a-directive-kept]
[fixture: statements-one-per-line/closing-end-ignored-semicolon-before-a-statement-kept]
[fixture: statements-one-per-line/closing-end-ignored-semicolon-before-blanks-dropped]
[test: a dropped semicolon after the end of an ER subgraph that U+00A0 follows]
[test: a dropped semicolon after the end of an ER subgraph that U+3000 follows]
[test: a dropped semicolon after the end of an ER subgraph that U+FEFF follows]
[test: a dropped semicolon after the end of an ER subgraph that a form feed follows]
[test: a dropped semicolon after the end of an ER subgraph with U+00A0 on both sides]
[test: a dropped semicolon after the end of an ER subgraph that U+00A0 follows, after a closing brace that moves]
[test: a kept semicolon after the end of an ER subgraph that U+00A0 and U+2028 follow]
[test: a kept semicolon after the end of an ER subgraph that U+2028 follows]
[test: a kept semicolon after the end of an ER subgraph that U+2029 follows]

いくつかの場合は、文を 1 行に残します。
実体 `1` の直後に、空白なしで、またはディレクティブだけを挟んで、
ASCII の英字か数字、`_`、引用符が続くときや、
その subgraph の `end` が続くときは、そのままにします。
`1a` は実体 `1` と `a` ですが、`1` と文字を 2 行に分けたり、
間に空白を置いたりすると、
カーディナリティ `only-one` と名前になるからです（diagrams/er.md、
カーディナリティ、数、関係の線、規則 11）。
ほかの整数の名前の実体も、直後に名前が続く文字（英字、`_`、`-`、`*`、
ASCII 外の文字）があれば、その行に残します。
`2a` は、固定した版では実体 `2` と `a` ですが、
対象にする版の一部では 1 つの名前で、2 行に分けると違って描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
数とその文字の間にディレクティブがあっても、変わりません。
mermaid.js は、テキストを読む前にディレクティブを取り除くからです。
直後に文が続くそのほかの数は、その文と分けます。
`2.5x` の `2.5`、`12"x"` の `12`、`1é` の `1` などです。
そうして残す実体の行は書かれたまま印字しますが、
行の単位の間に連なる空白とタブは 1 つの空白にします。
図は同じで、
Prettier は 2 つの語の間に空白を 1
つ印字するからです（[規則 1](./printed-form.ja.md#1-記号の横の空白)）。
`1a`、空白 3 つ、`B` は `1a B` と印字します。
その行の関係のカーディナリティと線は記号で印字します。
記号は[関係の空白](#関係の空白)にあります。
ただし、複数の語のキーワードで隣り合う 2 語の間の連なりは、
書かれたまま残します。
空白 1 つにすると mermaid.js がキーワードとして読むからです (diagrams/er.md、
キーワードとその後に続くもの)。
`1a zero  or  more` は実体 `zero`、`or`、`more` を並べていて、
`zero or more` はカーディナリティです。
語は、mermaid.js がディレクティブを除いて読むもので比べます。
2 つ目の語は、`more-x` のように語の始まりだけがそうである所も数えます。
キーワードはそこでも終わるからです。
関係の記号で印字される語の隣の連なりは、空白 1 つにします。
ほかの理由でも書かれたまま残る行の連なりも残します。
`;` がある行、`~` で残る属性ブロックの行、
U+2028 か U+2029 の後のコメント行がつなぐ行、
閉じていないディレクティブがある行、隙間が残る `class` 文の名前の前などです。
`end` の行がこれらの理由で残る subgraph の中でも残します。
取り除く `;` はその理由になりません。
`"style:#x" end;` は、subgraph の中の空白の連なりを残しません。
そのような実体だけのために残る行で閉じるブロックと subgraph は、
ほかと同じに印字します。
その行の文はまとめたまま置き、文の間の空白の連なりは空白 1 つにします。
`}   1b   C` は `} 1b C` です（[属性ブロック](#属性ブロック)を参照）。
`;` や閉じていないディレクティブなど、ほかにもその行を残すものがあるときは、
ブロックも subgraph もその行と一緒に書かれたまま残します。
subgraph は、ヘッダーから `end` まで、行ごとの 1 段の字下げもしません。

[fixture: statements-one-per-line/number-name-spaces-kept-line]
[fixture: statements-one-per-line/number-name-spaces-kept-subgraph]
[fixture: statements-one-per-line/number-name-spaces-kept-before-keyword]
[fixture: statements-one-per-line/number-name-spaces-kept-on-a-line-kept-otherwise]
[fixture: statements-one-per-line/number-name-spaces-collapsed-before-a-symbol]
[fixture:
statements-one-per-line/number-name-spaces-kept-in-subgraph-with-semicolon]
[fixture:
statements-one-per-line/number-name-spaces-kept-in-subgraph-with-tilde-end]
[fixture:
statements-one-per-line/number-name-closing-with-unclosed-directive-kept]
[fixture:
statements-one-per-line/number-name-spaces-in-subgraph-with-dropped-semicolon-end]
[fixture:
statements-one-per-line/number-name-spaces-kept-in-subgraph-with-number-name-semicolon-end]
[test: the runs on a number-name line in a subgraph whose `end` line starts a statement with U+00A0, in an ER diagram]
[fixture: statements-one-per-line/number-name-before-end-with-semicolon-kept]
[test: the runs on a number-name line that a comment region after U+2028 joins,
in an ER diagram] [test: the runs on a number-name line after a comment region
that joins it, in an ER diagram] [test: the runs before the names of a `class`
statement after U+00A0 on a number-name line, in an ER diagram] [test: a
directive in the gap before a name of a `class` statement after U+00A0 on a
number-name line, in an ER diagram]
[test: the runs on a number-name line in a subgraph whose `end` line stays for
U+2028, in an ER diagram]

[fixture: statements-one-per-line/number-name-then-name-kept]
[fixture: statements-one-per-line/number-name-one-digit-kept]
[fixture: statements-one-per-line/number-name-two-digits-kept]
[fixture: statements-one-per-line/number-name-other-digit-then-relationship-kept]
[fixture: statements-one-per-line/number-name-before-uppercase]
[fixture: statements-one-per-line/number-name-before-non-ascii]
[fixture: statements-one-per-line/number-name-in-subgraph-kept]
[fixture: statements-one-per-line/number-name-before-end-kept]
[fixture: statements-one-per-line/number-name-closing-subgraph-spaces-collapsed]
[fixture: statements-one-per-line/number-name-before-directive-kept]
[fixture: statements-one-per-line/number-name-then-name-split]
[fixture: statements-one-per-line/number-name-one-before-non-ascii-split]
[corpus fixture: er/lex-name-number-then-letter]
[corpus fixture: er/lex-name-number2-then-letter]

`subgraph` キーワードと名前の間に ASCII 外の文字か、
空白とタブ以外の空白文字（U+2028、U+2029、U+00A0、U+3000 など。diagrams/er.md、
空白）があれば、書かれたままにします。
`end` の後にそうした文字が続く文も、`end` の行に、
隙間を書かれたままにして残します。
`endé` は、固定した版ではキーワード `end` と実体 `é` ですが、
対象にする版の一部では 1 つの名前だからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と [対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。
`end` の行の終わりにある同じ種類の空白文字は、1 回だけ残します。
コメントやディレクティブの前や、空行を挟んで別の文が続くときも同じで、
理由も同じです。
詳しくは
[置かれた場所や空白で読みが決まる ER の行](./compatibility.ja.md#置かれた場所や空白で読みが決まる-er-の行)
を参照してください。

[test: er/statements-one-per-line/R63-er-ascii-after-LS-e]
[test: er/statements-one-per-line/R44-er-after-separator-LS-e]
[test: er/statements-one-per-line/R44-er-after-separator-PS-e]
[test: er/statements-one-per-line/R74-er-LS-g-comment]
[test: er/statements-one-per-line/R74-er-LS-g-directive]
[test: er/statements-one-per-line/R74-er-PS-g-comment]
[test: er/statements-one-per-line/R74-er-PS-g-directive]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R63-er-ascii-after-LS-e]
[test: U+3000 in place of the separator: er/statements-one-per-line/R63-er-ascii-after-LS-e]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R44-er-after-separator-LS-e]
[test: U+3000 in place of the separator: er/statements-one-per-line/R44-er-after-separator-LS-e]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R74-er-LS-g-directive]
[test: U+3000 in place of the separator: er/statements-one-per-line/R74-er-LS-g-directive]

そうした文字で始まる文も、対象にする版の一部がテキストを、
空白の終わりから `class` の文として、
または U+2028 か U+2029 の後なら方向の行として読む場合は、
後ろの文と一緒に残します。
`class` の 2 つ目の名前を別の行にした形は、対象にする版の一部が拒否し、
方向の行の値の後の文を別の行にした形は、一部の版が違う図を描くからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`class A a` は、キーワードの後ろに名前が 2 つあるので、行にわたって続きます。
どちらの名前の前の空白も、改行以外の空白で始まる場合は、改行を越えて続きます。
この場合は、2 番目の名前までの両方の隙間を、コメント行、ディレクティブ、
空行を含めて書かれたまま残します。
改行の前の空白を取り除いた形は、対象にする版の一部が拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
キーワードや最初の名前の直後にある改行は、class の文を続けません。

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

`A direction LR` と `A B direction LR` は、その版では方向の行で、
`direction` の前にある文も含めます。
`direction LR B` や、値が次の行にある `direction` も、
値の後ろに文が続くときは同じで、その文は値のある行に残します。
ほかの語（`classes`、`directionX`、名前）で始まる文、名前が 1 つの `class`、
値だけが続く `direction` は、後ろの文と分けます。
そうした `end` の後の引用符つきの名前は、引用符を残します。
引用符を外すと、版によって名前の描かれ方が違うためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
キーワードとその後ろの間にディレクティブがあっても、変わりません。
mermaid.js は、テキストを読む前にディレクティブを取り除くからです。
ディレクティブが U+2028 や U+2029 の前にあっても、ASCII 外の文字に接していても、
同じです。

[fixture: statements-one-per-line/end-then-name-outside-ascii-kept]
[fixture: statements-one-per-line/subgraph-then-name-outside-ascii-kept]
[fixture: statements-one-per-line/end-directive-then-name-outside-ascii-kept]
[fixture: statements-one-per-line/subgraph-directive-then-name-outside-ascii-kept]
[corpus fixture: er/lex-keyword-end-then-e-acute]
[corpus fixture: er/lex-keyword-subgraph-then-e-acute]
[corpus fixture: er/db-subgraph-direction-after-nested-end-line-separator]
[test: U+2028 between the end of an ER subgraph and the next entity]
[test: a directive between the end of an ER subgraph and a U+2028]
[test: a directive between the end of an ER subgraph and a U+2029 and a name in quotes]
[test: a directive between the keyword of an ER subgraph and a U+2028]
[test: a directive between an ER number name and a U+2028]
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
[test: U+00A0 in place of the separator: er/statements-one-per-line/class-names-after-directive-ls]
[test: U+3000 in place of the separator: er/statements-one-per-line/class-names-after-directive-ls]
[test: U+00A0 in place of the separator: er/statements-one-per-line/class-second-name-after-directive-ps]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R45-er-class-LS-d]
[test: U+3000 in place of the separator: er/statements-one-per-line/R45-er-class-LS-d]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R45-er-class-LS-e]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R45-er-second-name-LS-d]
[test: U+3000 in place of the separator: er/statements-one-per-line/R45-er-second-name-LS-d]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R45-er-second-name-LS-e]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R45-er-nonascii-name-LS-d]
[test: U+00A0 in place of the separator: er/statements-one-per-line/R45-er-nonascii-name-LS-e]
[test: U+00A0 in place of the separator: a line of two ER statements that starts with U+2028]
[test: U+3000 in place of the separator: a line of two ER statements that starts with U+2028]
[test: U+00A0 in place of the separator: a line that starts with U+2029 and class, and two more statements]
[test: U+3000 in place of the separator: a line that starts with U+2029 and class, and two more statements]
[test: U+00A0 in place of the separator: a statement with U+2028 and class after a space, and two more statements]
[test: U+00A0 in place of the separator: a line that starts with U+2028, class and a character outside ASCII, and one more statement]
[test: U+00A0 in place of the separator: a line that starts with U+2028 and CLASS in upper case, and two more statements]
[test: U+00A0 in place of the separator: U+2028 between the end of an ER subgraph and the next entity]
[test: U+3000 in place of the separator: U+2028 between the end of an ER subgraph and the next entity]
[test: U+00A0 in place of the separator: U+2029 between the end of an ER subgraph and a relationship]
[test: U+00A0 in place of the separator: U+2028 after the end of an ER subgraph that nothing follows]
[test: U+3000 in place of the separator: U+2028 after the end of an ER subgraph that nothing follows]
[test: U+00A0 in place of the separator: a name in quotes after the end of an ER subgraph and a U+2028]
[test: U+3000 in place of the separator: a name in quotes after the end of an ER subgraph and a U+2028]
[test: U+00A0 in place of the separator: a directive between the end of an ER subgraph and a U+2028]
[test: U+00A0 in place of the separator: a directive between the end of an ER subgraph and a U+2029 and a name in quotes]

空白とタブ以外の空白文字（U+2028、U+2029、
その前に置かれたノーブレークスペース）で始まる文は、同じ行のほかの文の後にあり、
その空白の後に、空白、改行、ディレクティブだけを挟んでコメントが続くとき、
その行に残します。
mermaid.js は、その空白を実体の名前として読み、その実体を描きます。
その空白だけを 1 行に置くと、空白はコメント行のものになり、実体は描かれません。
コメント行は、`%%` の前の空白と改行を一緒に取るからです。
行の末尾にあって次がディレクティブのときは、ほかの文と同じく、
前の文から分けます。
行の先頭にあるときは、コメントの前の空白です。

[test: U+2028 alone after a name in quotes, before a comment]
[test: U+2029 alone after a name in quotes and a space, before a comment]
[test: U+2028 alone after the block of an accessibility description, before a comment]
[test: two U+2028 alone after a name in quotes, before a comment]
[test: U+00A0 and U+2028 after a name in quotes, before a comment]
[test: U+00A0 after a name in quotes at the end of its line, and U+2028 and a comment on the next line]
[test: U+2028 alone after a name in quotes, at the end of its line]
[test: U+2028 alone after a name in quotes, before a directive]
[test: U+2028 alone at the start of its line, before a comment]

最初の実体の名前が空白とタブ以外の空白文字だけ（U+2028、U+2029、U+00A0、U+3000、
U+FEFF などが 1 つか複数）の文が、同じ行のほかの文の後にあり、その名前の後に、
属性ブロック、別名、CSS のクラス、関係が続くときも、
その行に残します（`"Alpha"`、その文字、`{ int x }`）。
その文を単独の行に移した形は、対象にする版の一部が拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
その文字の後の 2 つ目の名前は、分けます。
その文字とほかの文字からなる名前（`LR`）も、行を始めるので、分けます。

[test: U+2028 and an attribute block after a name in quotes]
[test: U+2028 and an attribute block touching it after a name in quotes]
[test: U+2028, a directive, and an attribute block after a name in quotes]
[test: U+2029 and a relationship after a name in quotes]
[test: U+2028 and an alias after a name in quotes]
[test: U+2028 and a CSS class after a name in quotes]
[test: U+2028 and a second name after a name in quotes]
[test: U+00A0 in place of the separator: U+2028 and an attribute block after a name in quotes]
[test: U+3000 in place of the separator: U+2028 and an attribute block after a name in quotes]
[test: U+00A0 in place of the separator: U+2028 and an attribute block touching it after a name in quotes]
[test: U+3000 in place of the separator: U+2028 and an attribute block touching it after a name in quotes]
[test: U+00A0 in place of the separator: U+2028, a directive, and an attribute block after a name in quotes]
[test: U+3000 in place of the separator: U+2028, a directive, and an attribute block after a name in quotes]
[test: U+00A0 in place of the separator: U+2029 and a relationship after a name in quotes]
[test: U+3000 in place of the separator: U+2029 and a relationship after a name in quotes]
[test: U+00A0 in place of the separator: U+2028 and an alias after a name in quotes]
[test: U+3000 in place of the separator: U+2028 and an alias after a name in quotes]
[test: U+00A0 in place of the separator: U+2028 and a CSS class after a name in quotes]
[test: U+3000 in place of the separator: U+2028 and a CSS class after a name in quotes]
[test: U+00A0, U+2028, and an attribute block after a name in quotes]
[test: U+3000, U+2028, and an attribute block after a name in quotes]
[test: U+FEFF and an attribute block after a name in quotes]
[test: U+2003 and an attribute block after a name in quotes]
[test: U+3000 and an attribute block after a name in quotes]
[test: U+00A0 and a second name after a name in quotes]

複数の属性がある行は、その行の後ろの属性が、
`int a List~int~ b` のように `~` を 2 つ持つときに、書かれたまま印字します。
属性を分けると、対象にする版の一部で図が変わるからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`~` が文字列かディレクティブの中にしかない行と、
自分の型が `~` を 2 つ持つ属性は、分けます。
ディレクティブは、mermaid.js がテキストを読む前に取り除くからです。

[fixture: attribute-spacing/attributes-with-tilde-on-one-line-kept]
[fixture: attribute-spacing/attributes-with-tilde-on-one-line-plain-kept]
[fixture: attribute-spacing/attributes-with-generic-type-later-on-one-line-kept]
[fixture: attribute-spacing/attributes-with-generic-type-first-on-one-line-split]
[fixture: attribute-spacing/attributes-with-tilde-in-quotes-on-one-line-split]
[fixture: attribute-spacing/attributes-with-tilde-in-directive-on-one-line-split]
[corpus fixture: er/lex-tilde-after-quoted]

書かれたまま残るこれらの行のどれでも、複数行の属性ブロックを持つ実体は、
[属性ブロック](#属性ブロック)と同じに、ブロックとして印字します。
行の文はその行に一緒に残り、文の単位の間の空白は、
mermaid.js が行をどう読むかを決めないかぎり通常どおり整形します。
空でないブロックでは、`{` の後ろにあるものは書かれたまま残り、
属性と `}` はほかの実体と同じに置きます。
そのため、`1A {`、改行、`}` は、`1A {}` になります。

[fixture: attribute-blocks/written-line-number-name]
[fixture: attribute-blocks/written-line-tilde-line]
[fixture: attribute-blocks/written-line-unclosed-directive]
[fixture: attribute-blocks/written-line-closing-brace]
[fixture: attribute-blocks/semicolon-line]
[test: an empty attribute block over several lines after U+2028 and class]
[test: an attribute block over several lines after U+2028 and class]
[test: an empty attribute block over several lines after a name in quotes and U+2028]
[test: an attribute block over several lines after a name in quotes and U+2028]
[test: an empty attribute block over several lines after a name in quotes and U+2029]
[test: an empty attribute block over several lines after a semicolon that the line rule ignores and U+2028]
[test: an attribute block over several lines after a semicolon that the line rule ignores and U+2028]
[test: an attribute block over several lines of an entity after a statement that starts with U+2028 and a comment line]
[test: an empty attribute block over several lines of an entity after a statement that starts with U+2028 and a comment line]

`end` の後ろにあって、`end` の行に残る実体は、
その前の隙間だけを書かれたままにし、ブロックはほかの行と同じに印字します。
隙間を残すのは、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)に従って、
実体を単独の行に移すと、対象にする版の 1 つで図が変わるからです。
詳しくは、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: an attribute block over several lines of an entity after the end of an ER subgraph and U+2028]
[test: an empty attribute block over several lines of an entity after the end of an ER subgraph and U+2028]

このように前の隙間を書かれたままにする文は、その行が書かれたまま残るとき、
後ろに続くテキストと一緒にその行に残り、単独の行には移りません。
行が書かれたまま残る理由は、何であっても同じです。
次の行をつなぐ U+2028 の後のコメント行、引用符つきの名前の中の `;`、
文字に接する実体 `1`、1 行の属性ブロックにある一対の `~`、
閉じていないディレクティブがその例です。
その行にあるブロックは、上と同じに印字します。
それぞれの理由は、書かれている所にあります。
コメント行は
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
に、`;` は [`;` を含む行](./compatibility.ja.md#-を含む行) に、
実体 `1` と一対の `~` は上に、
閉じていないディレクティブは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
にあります。

[test: an ER statement attached to a class name after U+00A0, and a comment line after U+2028 and a statement]
[test: an ER statement attached to a class name after U+00A0, and a comment line after U+2028 and an attribute block on one line]
[test: an ER statement attached to a class name after U+00A0, and a comment line after U+2028 and an empty attribute block over several lines]
[test: an ER statement attached to a class name after U+2028, and a comment line after U+2028 and a statement]
[test: an ER statement attached to a class name after U+00A0, and a name in quotes that holds a semicolon]
[test: an ER statement attached to a class name after U+00A0, and the entity 1 that touches a letter]
[test: an ER statement attached to a class name after U+00A0, and an attribute block with a pair of tildes on one line]
[test: an ER statement attached to a class name after U+00A0, and a directive that is not closed]
[test: an ER statement after the end of a subgraph and U+2028, and a comment line after U+2028 and a statement]
[test: an ER statement that touches the end of a subgraph with a dash, and a comment line after U+2028 and a statement]

また、保持する `;` がある行は、その文を一緒に残します。
mermaid.js の行の規則は行のテキストを読み、テキストを別の行に動かすと、
規則に合う行と、規則が無視する `;` が、
変わるからです（[スタイルとクラス](#スタイルとクラス)を参照）。
説明ブロックの所で分ける場合と、閉じの所で分ける行は別です。
詳しくは [`;` を含む行](./compatibility.ja.md#-を含む行) を参照してください。

[fixture: statements-one-per-line/semicolon-line-kept]
[fixture: statements-one-per-line/ignored-semicolon-line-kept]

閉じの所で行を分けるのは、属性ブロックの `}` か subgraph の `end` が、
印字した行の上でほかのテキストの後ろに続き（空のブロックの `}` は、
`{` の行に続きます）、しかも行の規則がその行のどの `;` も無視できないときです。
行をどこで改めても無視できないというのは、行に `style` か `classDef`、
その後の `:`、`#`、`;` がそろっていないことです。
そのとき mermaid.js は、新しい行のどの `;` も、1 行のときと同じように読みます。
そこで、その行は `;` のない行と同じように印字し、
各閉じと各文を別の行に置きます。
ただし、空のブロックの `}` は `{` の行に残ります。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間) が与える形です。
`A { int a "x;y" } C` は、`A` のブロックと、その次の行の `C` になります。

[fixture: statements-one-per-line/split-at-closing-brace-on-a-semicolon-line]
[fixture: statements-one-per-line/split-at-end-on-a-semicolon-line]
[fixture: statements-one-per-line/split-at-end-after-a-directive-on-a-semicolon-line]
[fixture: statements-one-per-line/split-at-empty-block-on-a-semicolon-line]
[fixture: statements-one-per-line/split-at-closing-brace-at-end-of-text-on-a-semicolon-line]
[fixture: statements-one-per-line/line-rule-semicolon-line-closing-brace-kept]

`;` を持つ行は、その行の `}` について、行の最後の `~` が `}` の後ろにあり、
それより前にもう 1 つの `~` が、
そのブロックの `{` の後ろ（`{` が前の行にあるときは、この行の中）にある所では、
分けません。
対象にする版の一部は、属性の語を `}` の手前からその最後の `~` まで読むので、
`}` の所で行を改めると、読むものが変わるからです。
属性 `List~int~ a` の次の行の `"x;" } B { List~k~ b }` がその例です。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: statements-one-per-line/tilde-after-closing-brace-on-a-semicolon-line-kept]
[fixture: statements-one-per-line/tilde-after-empty-block-on-a-semicolon-line-kept]
[fixture:
statements-one-per-line/tilde-after-closing-line-of-a-block-on-a-semicolon-line-kept]

`{` から後ろの `~` が 1 つだけなら、そのような語は読まれないので、行を分けます。
`A { int a "x;y" } "b~c"` がその例です。
mermaid.js が読む前に取り除くディレクティブの中の `~` は数えません。
U+2028 と U+2029 は、ここでは改行と同じく行を終えます。

[fixture:
statements-one-per-line/split-at-closing-brace-before-a-single-tilde-on-a-semicolon-line]
[fixture:
statements-one-per-line/split-at-closing-brace-after-a-tilde-before-the-block-on-a-semicolon-line]
[fixture:
statements-one-per-line/split-at-closing-brace-before-a-tilde-in-a-directive-on-a-semicolon-line]
[test: U+2028 between two `~` after a `}` on a line with a `;`]
[test: U+2029 between two `~` after a `}` on a line with a `;`]

`;` の行より後の行にある `}` は、その行にどんな `~` があっても、
`;` の行を残しません。
語は行を越えないためです。
`A { int a "x;y" } B {`、改行、`} "b~c~d"` は、各文を別の行に印字します。

[fixture:
statements-one-per-line/split-at-closing-brace-before-the-tildes-of-the-next-line-on-a-semicolon-line]

上に述べた数の名前が残す行も分けません。
その行の文はまとまって残るので、
`A { int a "x;y" } 1a C` は書かれたまま印字します。

[fixture: statements-one-per-line/semicolon-line-with-a-number-name-kept]

分けない行にある、属性を持つ属性ブロックの `}` の後ろに文があるときは、
`}` が単独の行に移ると、文は `;` のない行に残ってしまうので、行に残し、
行はトークンの間の空白を通常どおりにして印字します。
`"Alpha" { int x "style:#x" }; %%{a}%%` のように、
ディレクティブの外の `;` が後ろに残るときも、
`;` が `}` と一緒に別の行へ移らないように、行に残します。
そのほかは、ほかのブロックと同じく単独の行に移ります。
`}` の後の、行の規則が無視する `;` は、それがその行で唯一の `;` で、
`}` との間にあるのが空白とタブだけで、行の上でその後ろに、文、`end`、
ディレクティブ、U+2028、U+2029 のどれもなければ、
消します（`"Alpha" { int x "style:#x" };`）。

[fixture: statements-one-per-line/semicolon-line-block-kept]
[fixture: statements-one-per-line/semicolon-line-directive-after-closing-brace]
[fixture: statements-one-per-line/semicolon-line-directive-with-semicolon-after-closing-brace]
[fixture: statements-one-per-line/semicolon-after-block-closing-before-a-directive-kept]
[fixture: statements-one-per-line/semicolon-after-block-closing-before-a-statement-kept]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing-and-semicolon-kept]
[fixture: statements-one-per-line/semicolon-after-block-closing-after-a-directive-kept]
[fixture: statements-one-per-line/semicolon-after-block-closing-second-on-line-kept]
[fixture: statements-one-per-line/semicolon-after-block-closing-dropped]
[fixture: statements-one-per-line/semicolon-after-block-closing-beside-a-directive-kept]
[fixture: statements-one-per-line/semicolon-after-an-end-kept-after-a-block-closing-and-a-directive]
[fixture: statements-one-per-line/semicolon-after-block-closing-and-blanks-dropped]
[fixture: statements-one-per-line/semicolon-after-block-closing-before-blanks-dropped]
[fixture: statements-one-per-line/semicolon-after-block-closing-on-the-last-attribute-line-kept]
[test: a kept semicolon after the closing brace of an ER attribute block that U+2028 follows]
[test: a kept semicolon after the closing brace of an ER attribute block that U+2029 follows]
[test: a kept semicolon after the closing brace of an ER attribute block and U+00A0]

そのような行の subgraph の `end` は、後ろに何もないときも、文と同じように、
前にあるものと同じ行に残ります。
後ろの `;` を消すときは、上の `end;` のとおり、単独の行に移ります。
行で前にある閉じ（属性ブロックの `}` や別の subgraph の `end`）が、
単独の行に移るときも、単独の行に移ります。
移った閉じが始める行には `;` がないので、
`;` のない行と同じく `end` も単独の行に移り、
間のディレクティブも単独の行に移ります。

[fixture: statements-one-per-line/semicolon-line-subgraph-end-kept]
[fixture: statements-one-per-line/semicolon-line-subgraph-end-last-kept]
[fixture: statements-one-per-line/closing-end-ignored-semicolon-dropped]
[fixture: statements-one-per-line/semicolon-line-subgraph-end-after-class-kept]
[fixture: statements-one-per-line/semicolon-line-subgraph-end-after-empty-block-kept]
[fixture: statements-one-per-line/semicolon-line-subgraph-end-after-end-kept]
[fixture: statements-one-per-line/semicolon-line-subgraph-end-after-description-block-kept]
[fixture: statements-one-per-line/semicolon-line-subgraph-end-after-directive-kept]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing]
[fixture: statements-one-per-line/semicolon-line-end-after-end-after-block-closing]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing-directive-between]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing-directive-after]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing-at-end-of-text]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing-ignored-semicolon-dropped]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing-and-semicolon-kept]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing-before-statement-kept]
[fixture: statements-one-per-line/semicolon-line-end-after-block-closing-and-description-block-kept]
[fixture: statements-one-per-line/semicolon-line-end-after-closing-brace-that-starts-its-line-kept]
[fixture: statements-one-per-line/semicolon-line-end-after-end-that-starts-its-line-kept]
[test: the end of an ER subgraph after a closing brace that moves to its own line, that U+2028 follows]
[test: the end of an ER subgraph after a closing brace that moves to its own line, that U+2029 follows]

入力
([statements-one-per-line/entities-input.mmd](../tests/fixtures/er/statements-one-per-line/entities-input.mmd)):

```mmd
erDiagram
A B C
D:::c E[Entity] F { int f } G
```

出力
([statements-one-per-line/entities-output.mmd](../tests/fixtures/er/statements-one-per-line/entities-output.mmd)):

```mmd
erDiagram
  A
  B
  C
  D:::c
  E[Entity]
  F {
    int f
  }
  G
```

入力
([statements-one-per-line/relationships-input.mmd](../tests/fixtures/er/statements-one-per-line/relationships-input.mmd)):

```mmd
erDiagram
A ||--o{ B : x C ||--o{ D : y
E }|..|{ F : "z" G
```

出力
([statements-one-per-line/relationships-output.mmd](../tests/fixtures/er/statements-one-per-line/relationships-output.mmd)):

```mmd
erDiagram
  A ||--o{ B : x
  C ||--o{ D : y
  E }|..|{ F : z
  G
```

入力
([statements-one-per-line/number-name-then-name-kept-input.mmd](../tests/fixtures/er/statements-one-per-line/number-name-then-name-kept-input.mmd)):

```mmd
erDiagram
1a
1"x"
B
12a
```

出力
([statements-one-per-line/number-name-then-name-kept-output.mmd](../tests/fixtures/er/statements-one-per-line/number-name-then-name-kept-output.mmd)):

```mmd
erDiagram
  1a
  1"x"
  B
  12a
```

`direction` の前の文字が `%%` で始まる方向の文は、
説明ブロックの後の `%% direction LR` がその例で、行の先頭ではコメントになり、
mermaid.js が取り除きます。
そのような文は、次の 2 つのときに前の文の行に残し、
その行の文はまとめて残します。
1 つは文の中にコメント行があるときと、`direction` と値の間の改行が残るときで、
そこにあるディレクティブのすぐ後か、空白とタブを挟んだ後の改行がその例です。
このとき 1 行目がコメントになると、後の文字が取り残されます。
ディレクティブの中の改行は数えません。
mermaid.js がディレクティブをコメント行より先に取り除くためです。
残らない改行は、文を単独の行に移すときも、空白で印字し、
そこにあるディレクティブは書かれたまま残します。
もう 1 つは図や subgraph の最後の方向の文で、それがないと方向が変わるときです。
方向が変わらないのは、前にある文のうち文として残る最後の方向の文が、
印字した形で同じ値になる場合か、値の後の U+2028 か U+2029 を、
ほかの決まりが空白で印字して、同じ値になる場合です。
後の場合は、空白を印字します（[方向](#方向)）。
その文の `direction` と値の間の改行は、印字した形で数えます。
書かれたまま印字するテキストの中、`~` の語の前、コメント行のそばのように、
ほかの決まりで改行が残る所（[複数行の文](#複数行の文)）と、
1 行にすると後の行を取り込む所か、
向きの行が分かれる所（[方向](#方向)）では残り、ほかの所では 1 行につなぎます。
ほかの所では、この決まりは何も残さず、
ほかの決まりで残らない文は 1 行に分けます。
描きは変わりません。
コメントやディレクティブでほかの行とつながる行の方向の文は、そこに残るので、
この判断に数えます。
`:` で印字する説明ブロックに続く方向の文は、そうではなく単独の行に移り、
この判断に数えません。
mermaid.js は `%%{` で始まるコメント行を取り除きません。
そのため `%%{ }%%` のように、ディレクティブを除いてもそう始まる文字は、
何もまとめて残しません。
このように残る行では、U+2028 や U+2029 を持つ空の `accDescr` ブロックは、
`{}` にすると行が方向の行とつながる場合、
書かれたまま印字します（[行区切り](./sequence.ja.md#行区切り)）。
1 列目に印字するブロックは、mermaid.js が方向の行より先に読むので、
そこでも `{}` と印字します。

[test: ER: keeps the second of two direction lines where the first block is written with the `:`]
[test: ER: puts a direction line that starts with %%{ on a line of its own]
[test: ER: keeps a direction line with TB that a comment line splits on its line]
[test: ER: puts a direction line on a line of its own where a line that a comment joins gives the same direction]
[test: ER: keeps U+2028 inside an empty description block before a direction line on its line]
[test: ER: prints {} for an empty description block with U+2028 where the direction line leaves its line]
[test: ER: prints {} for an empty description block with U+2028 at the first column before a title that holds a direction]
[test: ER: keeps U+2028 inside an indented empty description block before a title that holds a direction]
[test: ER: keeps a direction line that starts with %% on the line of a description block]
[test: ER: keeps a direction line that starts with %% after an attribute block]
[test: ER: keeps a direction line that starts with %% after a name with U+2028]
[test: ER: keeps a direction line that starts with %% on its line in a subgraph]
[test: ER: puts a direction line that starts with %% on a line of its own where a later direction follows]
[test: ER: puts a direction line that starts with %% on a line of its own where it gives the direction that the diagram has]
[test: ER: keeps a direction line with TB that starts with %% on its line in a subgraph]
[test: ER: keeps a direction line over lines that starts with %% before a later direction]
[test: ER: keeps the last direction line where an earlier one stays at the first column]
[test: ER: puts a direction line that starts with %% on a line of its own where a space gives its value to the line before]
[test: ER: puts a direction line that starts with %% on a line of its own where a space gives its value to the line before in a subgraph]
[test: ER: puts a direction line that starts with %% on a line of its own where a space gives its value to the line before whose value stands after a line break]
[test: ER: keeps a direction line that starts with %% where a word follows the U+2028 of the line before]
[test: ER: keeps a direction line that starts with %% where an ignored `;` keeps the U+2028 of the line before]
[test: ER: keeps a direction line that starts with %% where the value of the line before stands on another line]
[test: ER: keeps a direction line that starts with %% where a space gives another value to the line before]
[test: ER: keeps a direction line that starts with %% that a line break beside a directive splits]
[test: ER: puts a direction line that starts with %% and holds a directive with a line break on a line of its own]
[test: ER: keeps a direction line that starts with %% that a comment line after its value splits]
[test: ER: keeps a direction line that starts with %% where a comment in the block before keeps the line before]
[test: ER: keeps a direction line that starts with %% where the line rule keeps the block before the line before]
[test: ER: puts a direction line that starts with %% on a line of its own where an ignored `;` stands on a line before]
[fixture: statements-one-per-line/percent-direction-directive-over-lines-split]
[fixture: statements-one-per-line/percent-direction-over-lines-after-a-description-block]
[fixture: statements-one-per-line/percent-direction-over-lines-after-an-attribute-block]
[fixture:
statements-one-per-line/percent-direction-after-an-attribute-block-with-a-directive-before-a-description-block]
[fixture:
statements-one-per-line/percent-direction-over-lines-after-an-attribute-block-with-a-directive-before-a-description-block]
[fixture:
statements-one-per-line/percent-direction-over-lines-after-an-attribute-block-with-a-directive-before-an-empty-block]
[test: ER: finds the direction lines where a description with U+2028 follows an empty block with a directive]
[fixture: statements-one-per-line/percent-direction-over-lines-that-gives-the-direction-after-a-description-block-kept]
[fixture: statements-one-per-line/percent-direction-with-a-directive-at-a-line-break-after-a-description-block-kept]
[fixture: statements-one-per-line/percent-direction-directive-between-its-words-after-a-description-block-split]
[test: ER: prints the line break after a directive and U+2028 in a %% direction statement as a space, with the directive]
[test: ER: moves a %% direction statement with a directive and U+2028 before its line break off the line of an empty attribute block]
[fixture: statements-one-per-line/percent-direction-after-a-description-block-and-a-quoted-name-split]
[fixture: statements-one-per-line/percent-direction-over-lines-in-a-diagram-with-a-tilde-word]
[fixture: statements-one-per-line/percent-direction-over-lines-after-a-tilde-word-on-a-line-with-a-semicolon-kept]
[fixture: direction/value-on-a-line-with-tilde-attributes-before-a-percent-line-kept]
[fixture: direction/value-on-a-line-with-tilde-attributes-before-a-percent-line-with-its-value-kept]
[fixture: direction/value-in-text-printed-as-written-before-a-percent-line-kept]
[fixture: direction/value-in-text-printed-as-written-before-a-percent-line-with-its-value-kept]
[fixture: direction/value-after-a-comment-line-before-a-percent-line-kept]
[fixture: direction/value-after-a-directive-before-a-percent-line-kept]
[fixture: direction/value-that-a-tilde-word-keeps-before-a-percent-line-kept]
[fixture: direction/value-that-a-tilde-word-keeps-before-a-percent-line-with-its-value-kept]
[test: ER: keeps a direction line that starts with %% where the direction line before stands on a line that starts with U+2028]
[test: ER: puts a direction line that starts with %% on a line of its own where it gives the value of a direction line on a line that starts with U+2028]
[test: ER: puts a direction line that starts with %% on a line of its own after a description block, below a direction line with a comment line]
[test: ER: puts a direction line that starts with %% on a line of its own after a description block, below a direction value on its own line]

### 空行

連続する空行は 1 つにし、図、属性ブロック、
subgraph の先頭と末尾の空行は落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、空行の連なりを 1 行にし、
ファイルとブロックの先頭と末尾の空行を取り除きます。

[fixture: blank-lines/collapsed] [fixture: blank-lines/block-edges-dropped]
[fixture: blank-lines/header-and-end-of-text-dropped]
[fixture: blank-lines/between-attributes-collapsed]
[fixture: blank-lines/around-comment-and-directive-lines]

入力
([blank-lines/block-edges-dropped-input.mmd](../tests/fixtures/er/blank-lines/block-edges-dropped-input.mmd)):

```mmd
erDiagram
A {


int a

int b


}
subgraph S


B

C


end
```

出力
([blank-lines/block-edges-dropped-output.mmd](../tests/fixtures/er/blank-lines/block-edges-dropped-output.mmd)):

```mmd
erDiagram
  A {
    int a

    int b
  }
  subgraph S
    B

    C
  end
```

入力
([blank-lines/between-attributes-collapsed-input.mmd](../tests/fixtures/er/blank-lines/between-attributes-collapsed-input.mmd)):

```mmd
erDiagram
A {
int a


int b
}
```

出力
([blank-lines/between-attributes-collapsed-output.mmd](../tests/fixtures/er/blank-lines/between-attributes-collapsed-output.mmd)):

```mmd
erDiagram
  A {
    int a

    int b
  }
```

### トークンの間の空白

行の中では、2 つのトークンの間の空白とタブの連続は空白 1 つにし、
接しているトークンは、以下の規則が別に定めるものを除き、接したままにします。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/touching-kept]

`SUBGRAPH` と `END` は、小文字にすると対象にする版の一部で図が変わるため、
書かれた大文字小文字を保ちます。
`DIRECTION` は、小文字にすると対象にする版の一部で図が変わるため、
書かれた大文字小文字を保ちます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`:::` か、`classDef` 文か `style` 文のスタイルの `:` がある本文では、`CLASS`、
`CLASSDEF`、`STYLE` を `class`、`classDef`、`style` と印字します。
固定した版の mermaid.js の文書の例は、この形を、
ほかの書き方の少なくとも倍は多く書くので、
[規則 3](./printed-form.ja.md#3-綴り) がこの形を与えます。
対象にする版の一部は、この 3 つの文を持たず、語をエンティティとして読むので、
名前の大文字小文字が保たれます。
そうした版は、上の `:` がある本文を拒否し、本文を読める場合は、
大文字小文字を変えると別の図を描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`classDef` と `style` は、本文に `#` があるときも、
書かれた大文字小文字を保ちます。
subgraph の本体では、3 つとも保ちます。
[subgraph](#subgraph) を参照してください。
属性のキーは、大文字小文字を変えると図が変わるため、
書かれた大文字小文字を保ちます。
詳しくは
[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)
を参照してください。
関係の語は記号として印字します（[関係の空白](#関係の空白)を参照）。

[fixture: whitespace-between-tokens/keyword-case-kept]
[fixture: styles-and-classes/keyword-case-one-form]
[fixture: styles-and-classes/keyword-case-hash-kept]
[fixture: styles-and-classes/keyword-case-semicolon-one-form]
[fixture: styles-and-classes/keyword-case-class-suffix-one-form]
[fixture: styles-and-classes/keyword-case-without-colon-kept]
[fixture: relationship-spacing/cardinality-words-case-one-form]

`class` と `subgraph` のキーワードに `-` で始まる単位が接する場合と、
`end` に `-` で始まる文が接する場合は、接したままにします。
`class-A a` は `class -A a` と印字しません。
対象にする版の 1 つが拒否するためです。
`subgraph-x` と `end-x` は分けません。
対象にする版にエンティティとして読むものがあるためです。
詳しくは
[置かれた場所や空白で読みが決まる ER の行](./compatibility.ja.md#置かれた場所や空白で読みが決まる-er-の行)
と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
キーワードと `-` の間のディレクティブは、2 つを分けません。
mermaid.js が、テキストを読む前にディレクティブを取り除くからです。
`class%%{init: {}}%%-A a` はそのまま残ります。
`classDef` と `style` は対象外で、`classDef-x` は `classDef -x` と印字します。
`classDef-x` や `style-y` を受け入れる版は、
どれも空白があってもなくても同じに描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
また、キーワードとそのテキストの間の隙間は空白 1 つだからです。
詳しくは
[置かれた場所や空白で読みが決まる ER の行](./compatibility.ja.md#置かれた場所や空白で読みが決まる-er-の行)
を参照してください。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
キーワードとそのテキストの間の空白とタブを、空白 1 つにします。
Prettier が `return  x` を `return x;` と印字するのと同じです。
行の規則が無視する `;` も、キーワードと `-` を分けません。

[fixture: whitespace-between-tokens/class-then-dash-ignored-semicolon-kept]
[fixture: whitespace-between-tokens/class-then-dash-directive-kept]
[fixture: whitespace-between-tokens/subgraph-then-dash-directive-kept]
[fixture: whitespace-between-tokens/end-then-dash-directive-kept]
[fixture: whitespace-between-tokens/keyword-then-dash-touching-kept]
[fixture: whitespace-between-tokens/keyword-upper-then-dash-touching-kept]
[fixture: whitespace-between-tokens/subgraph-then-dash-touching-kept]
[fixture: whitespace-between-tokens/end-then-dash-touching-kept]
[fixture: whitespace-between-tokens/classdef-style-then-dash-spaced]
[fixture: whitespace-between-tokens/keyword-then-dash-apart]

入力
([whitespace-between-tokens/touching-kept-input.mmd](../tests/fixtures/er/whitespace-between-tokens/touching-kept-input.mmd)):

```mmd
erDiagram
A:::c
p[P]
accDescr{ D }
A ||--u-B : x
1one to one B : x
```

出力
([whitespace-between-tokens/touching-kept-output.mmd](../tests/fixtures/er/whitespace-between-tokens/touching-kept-output.mmd)):

```mmd
erDiagram
  A:::c
  p[P]
  accDescr: D
  A ||--u-B : x
  1 ||--|| B : x
```

入力
([whitespace-between-tokens/keyword-case-kept-input.mmd](../tests/fixtures/er/whitespace-between-tokens/keyword-case-kept-input.mmd)):

```mmd
erDiagram
SUBGRAPH S
A
END
CLASSDEF a fill:red
CLASS A a
STYLE A fill:red
DIRECTION lr
ACCTITLE: T
ACCDESCR: D
ACCDESCR { D }
A ONE OR MORE TO MANY B : x
A {
int a PK
}
```

出力
([whitespace-between-tokens/keyword-case-kept-output.mmd](../tests/fixtures/er/whitespace-between-tokens/keyword-case-kept-output.mmd)):

```mmd
erDiagram
  SUBGRAPH S
    A
  END
  classDef a fill: red
  class A a
  style A fill: red
  DIRECTION lr
  ACCTITLE: T
  ACCDESCR: D
  ACCDESCR: D
  A }|--o{ B : x
  A {
    int a PK
  }
```

### 関係の空白

関係は、左の実体と関係の間、関係と右の実体の間、役割の `:` の両側に、
どう書かれていても空白 1 つを置きます。
関係の前後の空白とタブは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
Prettier は `a+b;` を `a + b;` に印字します。
このコロンは、関係とその役割の間に立つ記号とも読めるので、コロンの前の空白は、
mermaid.js の文書の例が、ほかのどの形よりも 2 倍以上の頻度で書く形です。
例では、コロンの後に空白がある関係の行 40 行のすべてが、コロンの前に空白を持ち、
実体に接する行はありません。
数え方は
[コロンの前の空白を決める例](./compatibility.ja.md#コロンの前の空白を決める例)
を参照してください。
役割は名前、文字列、引用符つきの名前のどれでも同じです。

[fixture: relationship-spacing/around-units-and-role]
[fixture: relationship-spacing/names-and-classes]
[fixture: relationship-spacing/role-forms]
[corpus fixture: er/lex-relationship-no-spaces]
[corpus fixture: er/lex-colon-no-space]

実体の最初のクラスは `:::` に接し、クラスの間の `,` は前のクラスに接して、
後ろに空白を 1 つ置きます（[実体](#実体)を参照）。

[fixture: relationship-spacing/names-and-classes]

関係のカーディナリティと線は、語と記号のどちらが書かれていても、
記号で印字します。
mermaid.js は `only one`、`zero or more`、`many(0)`、`to` などの語を `||`、
`}o`、`o{`、`--` の記号として読み、その文書の例は記号を 84 回、
語とほかの形を 6 回使うためです。
（[ER 図の関係](./compatibility.ja.md#er-図の関係)を参照）。

[fixture: relationship-spacing/words-to-symbols]
[fixture: relationship-spacing/cardinality-words-case-one-form]
[fixture: relationship-spacing/words-spaced]

関係の 3 つの単位、つまり両側のカーディナリティとその間の線は、互いに接します。
3 つは、合わせて、2 つのエンティティの間の 1 つの関係で、離すと、
3 つの別の印に読めるので、接した方が、読みやすくなります。
詳しくは
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
を参照してください。

`A || -- o{ B` は `A ||--o{ B` に、`A ||--only one B` は `A ||--|| B` にします。

[fixture: relationship-spacing/symbols-touch]
[fixture: relationship-spacing/symbols-and-words]
[corpus fixture: er/lex-relationship-spaces-in-spec]

`u` は記号として扱い、書かれたまま残します。
`many(0)` の中に空白を置いた形は、
対象にするどの版も拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
逆の側に書かれた記号は、その側の記号として印字します。
左の `o|` は `|o` で、
[規則 3](./printed-form.ja.md#3-綴り)がこれらの記号について与える例外です。

[fixture: relationship-spacing/symbols-on-the-other-side]
[corpus fixture: er/lex-many-space-before-parenthesis]

`u` のある関係でも、ほかの単位は、ほかの関係と同じく記号で印字します。
`A many(0)--u-B : x` は `A }o--u-B : x` になります。

[fixture: relationship-spacing/md-parent-other-units]

単位の間にディレクティブがある関係は、書かれた語を保ちます。

[fixture: relationship-spacing/directive-between-word-units-kept]

3 つの場合は、注意が必要です。
空白や綴りを変えると mermaid.js が別の単位を読むからです。
右のカーディナリティ `u` は、右の実体に接したままにします。
その間に空白を入れた形は、対象にする版の一部が拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: relationship-spacing/md-parent]
[corpus fixture: er/lex-md-parent-right-glued-name]

実体 `1` は、文字、数字、`_` で始まる形で印字するカーディナリティに接します。
その間に空白を入れた形は、対象にする版の一部が拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
記号として印字する語の前には、空白を置きます。
`1one to one B` は `1 ||--|| B` と印字します。

[fixture: relationship-spacing/number-name-before-unit-kept]
[corpus fixture: er/lex-one-space-letter]

大文字小文字を問わず、`only one`、`zero or one`、`one or many`、
`zero or many` と書いたカーディナリティが数に接するときは、書いたまま残し、
数も接したままにします。
`2only one--only one B : x` は `2only one --|| B : x` と印字します。
対象にする版の一部は、数と最初の語を 1 つの名前、
ここでは実体 `2only` と読みます。
そのため、数の後に空白や記号を置くと実体を違って描き、
数 `1` の後の記号は拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: relationship-spacing/number-touching-word-cardinality-kept]

実体 `only` は、`one` で始まるカーディナリティの前でも実体のままです。
間を空白 1 つにした `only one to one B` は、mermaid.js が拒否します。
カーディナリティは、その記号として印字します。
`only  one to one B` は `only ||--|| B` と印字します。

[fixture: relationship-spacing/entity-only-before-one-kept]
[fixture: relationship-spacing/entity-only-before-cardinality]
[corpus fixture: er/lex-only-one-two-spaces]

関係の単位の間にあるディレクティブは、その位置に残し、
[ディレクティブ](#ディレクティブ)のとおりに置きます。

[fixture: relationship-spacing/directive-between-units]
[fixture: relationship-spacing/directive-between-units-runs]

入力
([relationship-spacing/symbols-and-words-input.mmd](../tests/fixtures/er/relationship-spacing/symbols-and-words-input.mmd)):

```mmd
erDiagram
A one or more--|{ B : x
A one or more -- |{ B : x
A ||--only one B : x
A ||-- only one B : x
A ||to|| B : x
A || to || B : x
A 1 to 1 B : x
A many(0) to one B : x
```

出力
([relationship-spacing/symbols-and-words-output.mmd](../tests/fixtures/er/relationship-spacing/symbols-and-words-output.mmd)):

```mmd
erDiagram
  A }|--|{ B : x
  A }|--|{ B : x
  A ||--|| B : x
  A ||--|| B : x
  A ||--|| B : x
  A ||--|| B : x
  A ||--|| B : x
  A }o--|| B : x
```

入力
([relationship-spacing/md-parent-input.mmd](../tests/fixtures/er/relationship-spacing/md-parent-input.mmd)):

```mmd
erDiagram
A u--o{ B : x
A ||--u-B : x
A ||--u.B : x
A u--u-B : x
A U..U-B : x
```

出力
([relationship-spacing/md-parent-output.mmd](../tests/fixtures/er/relationship-spacing/md-parent-output.mmd)):

```mmd
erDiagram
  A u--o{ B : x
  A ||--u-B : x
  A ||--u.B : x
  A u--u-B : x
  A U..U-B : x
```

入力
([relationship-spacing/words-spaced-input.mmd](../tests/fixtures/er/relationship-spacing/words-spaced-input.mmd)):

```mmd
erDiagram
A one or more   to   zero or more B : x
A only one to one B : x
A zero or one optionally to one or zero B : x
A ONE OR MORE TO MANY B : x
A many to one B : x
```

出力
([relationship-spacing/words-spaced-output.mmd](../tests/fixtures/er/relationship-spacing/words-spaced-output.mmd)):

```mmd
erDiagram
  A }|--o{ B : x
  A ||--|| B : x
  A |o..o| B : x
  A }|--o{ B : x
  A }o--|| B : x
```

### 実体

実体の別名は、名前に接し、角括弧の中に何も置きません。
Prettier が `x [ 0 ]` を `x[0]` と印字し、
`[` の前にも内側にも空白を置かないためです。
また、[規則 1](./printed-form.ja.md#1-記号の横の空白) の表は、
空白とタブについて、flowchart の `A( text )` を `A(text)` としています。
`p [ Person ]` は `p[Person]` にします。

[fixture: entities/alias-tight]

`:::` の後の最初のクラスは `:::` に接し、クラスは、
前のクラスに接して後ろに空白を 1 つ置く `,` で区切ります。
Prettier のコンマの印字と同じ形で、mermaid.js が一覧を同じに読むからです。
`A ::: c1 , c2` は `A:::c1, c2` にします。
`:::` は前の名前に接します。
クラスは文が 1 つの実体を指す仕方の一部で、`:::` は名前の中のコロンだからです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。

[fixture: entities/classes-tight] [fixture: entities/alias-and-classes]

属性ブロックの `{` は空白 1
つの後に置きます（[属性ブロック](#属性ブロック)を参照）。
引用符で囲まれた名前、役割、subgraph の id が平易な 1 語なら、
mermaid.js の文書の例に合わせて引用符なしで印字します。
[テキストの引用符](./compatibility.ja.md#テキストの引用符) を参照してください。
`"A"[B]` は `A[B]` に、`C ||--o{ D : "has"` は `C ||--o{ D : has` にします。
英字で始まり、部分の間に 1 つの `-` を置いた語（`LINE-ITEM`、
`a-1`）も平易なものとします。
文書の例は、`LINE-ITEM` や `NAMED-DRIVER` などのこのような名前を、
引用符なしで 20 回使い、引用符付きでは一度も使わないので、
`"LINE-ITEM"` は `LINE-ITEM` と印字します。
名前は `_` で始まってもよく、`"_x"` は `_x` と印字します。
文書の例には、`_` で始まる名前が、引用符の有無を問わず一つもないので、
その欄の数が決めます。
詳しくは [テキストの引用符](./compatibility.ja.md#テキストの引用符)
を参照してください。
対象にする版はすべて、
どちらの形も同じに読みます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
`-` はキーワードを終わらせるので（`"end-x"` は `end` と `-x`）、
最初の `-` より前の部分を、字句解析器が独立した単位として読む語と比較します。
ASCII 以外の文字を含む名前（`"Zoë"`）は、
対象にする版に引用符なしで拒否するものがあるので、引用符を残します。
`.` を含む名前（`"a.b"`）も、対象にする版に引用符なしで拒否するものがあるので、
引用符を残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
ほかの名前は、引用符の有無も数も含めて、書かれたまま残します。
先頭か末尾に `-` がある名前と、`-` が 2 つ続く名前も、そのまま残します。
`direction` で終わる名前と、`TB`、`BT`、`RL`、`LR` で始まる名前も、
大文字小文字を問わず書かれたまま残します。
字句解析器は、`direction`、空白（改行も含みます）、向きの名前を 1 行として読み、
引用符を外した名前は、前の行か後の行と結ばれるためです。
`-` で始まる名前と数の引用符には理由があります。
対象にする版のいくつかが、引用符を外した形を拒否するためです。

[fixture: entities/plain-names-without-quotes]
[fixture: entities/hyphenated-names-without-quotes]
[fixture: entities/names-that-need-quotes]
[fixture: entities/name-with-dot-kept]
[fixture: entities/names-next-to-a-direction-line]
[fixture: entities/names-kept]

末尾に `-` がある名前と、`-` が 2 つ続く名前は、
実体の名前が引用符を取れる所のどこでも、引用符を保ちます。
関係の左側、右側、実体だけの行、別名の `[` の前、属性ブロックの `{` の前、
`:::` の前です。
これは [規則 3](./printed-form.ja.md#3-綴り) の直しです。
例は `"a-" ||--o{ B : x`、`A ||--o{ "a-" : x`、`"a-"`、`"a-"["Al"]`、`"a-" {`、
`"a-":::c`、`"a--b" ||--o{ B : x` です。
引用符がないと、名前の末尾の `-` が関係の線の始まりや打ち間違いに見え、
`--` は関係の線そのものに見え、
`{` の前では `--` を含む名前が途中で切れたように見え、`:::` の前では、
名前の `-` と `:::` が 1 つの記号の列になり、名前の終わりが見分けにくく、
関係の左側では名前が線につながって見えるためです。
mermaid.js はどちらの形も同じ名前として読み、同じに描きます。
ただし対象にする版の一部は、名前の後に `:::` があると、
どちらの形も拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
引用符なしで書かれた、このようなダッシュのある名前は、引用符なしのままです。

[fixture: entities/left-name-with-a-trailing-dash]
[fixture: entities/names-with-dashes-in-quotes-kept]
[fixture: entities/names-with-dashes-in-quotes-kept-elsewhere]

実体の部分の間にあるディレクティブは、
[ディレクティブ](#ディレクティブ)のとおりに置きます。

[fixture: entities/directive-between-parts]
[fixture: entities/directive-between-parts-runs]

入力
([entities/alias-tight-input.mmd](../tests/fixtures/er/entities/alias-tight-input.mmd)):

```mmd
erDiagram
p [ Person ]
p ["Per son"] {
int a
}
12 [ P ]
"A" [ B ]
p[Person]
```

出力
([entities/alias-tight-output.mmd](../tests/fixtures/er/entities/alias-tight-output.mmd)):

```mmd
erDiagram
  p[Person]
  p["Per son"] {
    int a
  }
  12[P]
  A[B]
  p[Person]
```

入力
([entities/classes-tight-input.mmd](../tests/fixtures/er/entities/classes-tight-input.mmd)):

```mmd
erDiagram
A ::: c1 , c2
"A B" ::: c
A:::é,b-c
B ::: d
```

出力
([entities/classes-tight-output.mmd](../tests/fixtures/er/entities/classes-tight-output.mmd)):

```mmd
erDiagram
  A:::c1, c2
  "A B":::c
  A:::é, b-c
  B:::d
```

入力
([entities/hyphenated-names-without-quotes-input.mmd](../tests/fixtures/er/entities/hyphenated-names-without-quotes-input.mmd)):

```mmd
erDiagram
"LINE-ITEM" ||--o{ "ORDER-LINE" : "has-items"
"A-B-C" {
int id
}
"p-q"[Alias]
subgraph "my-group"
"x-y"
end
"_a-b" ||--o{ "_c-d" : "_e-f"
```

出力
([entities/hyphenated-names-without-quotes-output.mmd](../tests/fixtures/er/entities/hyphenated-names-without-quotes-output.mmd)):

```mmd
erDiagram
  LINE-ITEM ||--o{ ORDER-LINE : has-items
  A-B-C {
    int id
  }
  p-q[Alias]
  subgraph my-group
    x-y
  end
  _a-b ||--o{ _c-d : _e-f
```

### subgraph

[規則 1](./printed-form.ja.md#1-記号の横の空白) が、空白とタブについて、
Prettier が `return  x` を `return x;` と印字するのと同じく、
subgraph とその名前の間に空白 1 つを与え、タイトルの `[` は名前に接します。
`subgraph S [t]` は `subgraph S[t]` になります。
規則 1 が、空白とタブについて、この形を与えます。
タイトルの `[` は、添字の `[` と同じく名前に付くからです。
Prettier は `x [ 0 ];` を `x[0];` と印字し、
[規則 1](./printed-form.ja.md#1-記号の横の空白)の表は、
architecture の `service a (server) [A]` を `service a(server)[A]`
と印字します。
[flowchart](./flowchart.ja.md#subgraph-のヘッダー)も同じ形で印字します。
mermaid.js は、どちらの書き方も同じ subgraph として読みます。
角括弧の中には何も置きません。
タイトルの名前は、接して書かれていても空白 1 つで区切ります。
mermaid.js が空白 1 つで結ぶからです。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
角括弧の内側に余白を置かず、
並んで続く値である名前の間に空白 1 つを置く形を与えます。
Prettier が `x = [ a ];` を `x = [a];` に、CSS の `content:"a""b"` を、
`content: "a" "b";` に印字するためです。

[fixture: subgraphs/header-spacing] [fixture: subgraphs/title-touches-name]
[fixture: subgraphs/title-names-spaced]
[fixture: subgraphs/quoted-and-number-ids]

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
本体の文は subgraph の行より 1 段深く、`end` はその行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。
本体の文は 1 段深く置き、`end` は、
subgraph と同じ段に行に単独で置き（[字下げ](#字下げ)を参照）、
書かれた大文字小文字のまま印字します。
本体の `class`、`classDef`、`style` 文のキーワードは、書かれたまま残します。
mermaid.js は、それを書かれたまま subgraph のノードに並べ、
同じ名前のエンティティは subgraph の中に描くので、
その名前のエンティティがあるときは、大文字小文字を変えると図が変わります。

[fixture: subgraphs/statement-keyword-entity-name-kept]
[fixture: subgraphs/statement-keywords-case-kept]
[fixture: subgraphs/class-keyword-case-kept]

`end` の後に同じ行で続く文は、[1 行に 1 文](#1-行に-1-文)のとおり、
次の行に置きます。

[fixture: subgraphs/end-on-the-line-of-a-statement]
[fixture: subgraphs/end-case-kept] [fixture: subgraphs/entity-after-end]

`1A subgraph s` のように、見出しの行が書かれたまま残る subgraph は、
`end` の行が書かれたまま残らず、
ほかの後の行もその subgraph を書かれたまま残さなければ、
ほかの subgraph と同じに印字します（[1 行に 1 文](#1-行に-1-文)を参照）。
後の行については[属性ブロック](#属性ブロック)で述べます。
見出しはその行に残し、本体と `end` は、ほかの subgraph と同じに置きます。
`;` のある行は、ここでも、その行の文をまとめたまま印字します。
ただし、説明ブロックの所か閉じの所で分ける場合は別です。

[fixture: subgraphs/written-line-end-after-a-statement]
[fixture: subgraphs/written-line-end-after-a-block]
[fixture: subgraphs/written-line-body-with-a-kept-attribute]
[fixture: subgraphs/written-line-header-with-a-description-block]
[fixture: subgraphs/written-line-end-on-a-line-with-a-semicolon]
[fixture: subgraphs/written-line-subgraph-after-a-description-block-before-a-statement]
[fixture: subgraphs/written-line-subgraph-that-opens-on-a-second-written-line]

文のない subgraph は、`end` を次の行に置いて印字します。
見出しと `end` の間の空行は落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は、JavaScript と CSS で、ブロックの先頭と末尾の空行を落とします。
[flowchart](./flowchart.ja.md#空行) は、subgraph の最初と最後の空行を落とし、
[requirement](./requirement.ja.md#本体) は、
フィールドのない本体の `{` と `}` の間の空行を落とします。

[fixture: subgraphs/empty]

名前と `[` の間のディレクティブは、
[ディレクティブ](#ディレクティブ)のとおりに置きます。

[fixture: subgraphs/title-beside-directive]
[fixture: subgraphs/title-beside-directive-runs]

そこにある U+2028 と U+2029 は、そのまま残します。
空白にすると、対象にする版の一部が違う図を描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: U+2028 between an ER subgraph name and its title]
[test: U+2029 between an ER subgraph name and its title]

名前やタイトルの後、見出しの行にある空の説明ブロックは、本体の最初の文で、
それぞれを自分の行に置きます。
[規則 4](./printed-form.ja.md#規則-4-で決めた形)が、
文を 1 つずつの行に置くからです。

[fixture: subgraphs/header-description-blocks-on-their-own-lines]
[corpus fixture: er/gram-subgraph-header-blocks]

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
subgraph の中で行に単独で置かれたコメントとディレクティブは、
`subgraph` の行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ行で `end` の前にあるディレクティブも、同じように自分の行に置きます。

[fixture: subgraphs/directive-and-comment-lines]

入力
([subgraphs/title-names-spaced-input.mmd](../tests/fixtures/er/subgraphs/title-names-spaced-input.mmd)):

```mmd
erDiagram
subgraph S ["T 1"x]
A
end
subgraph U [a"b"]
B
end
subgraph V [12 3.5]
C
end
```

出力
([subgraphs/title-names-spaced-output.mmd](../tests/fixtures/er/subgraphs/title-names-spaced-output.mmd)):

```mmd
erDiagram
  subgraph S["T 1" x]
    A
  end
  subgraph U[a "b"]
    B
  end
  subgraph V[12 3.5]
    C
  end
```

入力
([subgraphs/header-description-blocks-on-their-own-lines-input.mmd](../tests/fixtures/er/subgraphs/header-description-blocks-on-their-own-lines-input.mmd)):

```mmd
erDiagram
subgraph S accDescr {} accDescr {}
A
end
subgraph T [Title]   accDescr { }
B
end
subgraph U
accDescr {}
C
end
```

出力
([subgraphs/header-description-blocks-on-their-own-lines-output.mmd](../tests/fixtures/er/subgraphs/header-description-blocks-on-their-own-lines-output.mmd)):

```mmd
erDiagram
  subgraph S
    accDescr {}
    accDescr {}
    A
  end
  subgraph T[Title]
    accDescr {}
    B
  end
  subgraph U
    accDescr {}
    C
  end
```

### 方向

方向の行は、`direction` とその値と、前後の mermaid.js が読まないテキストです。
テキストの中の空白とタブの連なりは、
空白 1 つで印字します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
ただし、対象にする版の一部が引用符で読むテキストの中の連なりは、
書かれたまま残します。
`direction` の横と値の横の連なりは、名前の中にある場合だけ残します。
そうした版は、その行をエンティティとして読みます。
`"x   y" direction TB` は、そこではエンティティ `x   y` の名前になり、
空白 1 つにすると、別のエンティティの名前と同じになることがあります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
名前の外では、テキストと `direction` の間（離して書かれていれば）と、
`direction` と値の間には空白 1 つを置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
`direction` とその値の間の空白とタブを、空白 1 つにします。
Prettier が `return  x` を `return x;` と印字するのと同じです。
値は書かれた大文字小文字を保ちます。
`lr` は `lr` のままです。
対象にする版の一部はその行をエンティティとして読み、
`direction tb` と `direction TB` を別に描くためです。
詳しくは
[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)
と
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

10.9.8 は、ER 図の `"` を、図の始めから順に組にします。
ただし、より長い単位に取り込む `"` は別です。
行末まで続く `accTitle:` と `accDescr:` の値、`}` まで続く `accDescr {` の塊、
属性の塊の中で `~` を 2 つ以上持つ単語が、その単位です。
この単語は行の最後の `~` まで続くので、`A { x~y~" }` では、
単語の後の `"` がコメントを始めます。
ディレクティブとコメントの中の `"` は読みません。
mermaid.js が `'` として読むタグの中の `"` は、何とも組になりません。
1 行の中の組の 2 つの `"` の間の連なりは残します。
10.9.8 はそこを名前、別名、役、コメントとして読みます。
`direction` の横と値の横の空白は、名前の中にある場合だけ残します。
名前は、属性の塊の外にあり、開きの `"` の前が `:` でも `[` でもない組です。
このため、`"x   direction TB   y"` は書かれたまま印字し、
`A ||--|| B : "x   y   direction   TB   z"` は
`A ||--|| B : "x   y direction TB z"` と、
`"a   b"   direction   TB   "c" ||--|| E : r` は
`"a   b" direction TB "c" ||--|| E : r` と印字します。
どれとも組にならない `"` があるテキストは 10.9.8 が拒否するので、
組のために残す連なりはありません。
改行をまたぐ組は、名前は改行を含まないので名前ではありませんが、
その 2 つの `"` を使います。
対象にする版の一部では、引用符で囲んだ役がそうした組になります。
`B : "x direction`、コメント行、`TB" "a   b"` では `a   b` が名前なので、
その中の空白の並びは残ります。

[fixture: direction/quoted-gaps-kept]
[fixture: direction/quoted-gaps-beside-a-directive-kept]
[fixture: direction/quoted-line-break-joined]
[fixture: direction/quoted-name-after-a-quote-that-starts-none-kept]
[fixture: direction/quoted-gaps-after-quoted-lines-collapsed]
[fixture: direction/quoted-gaps-after-a-relationship-collapsed]
[fixture: direction/quoted-gaps-beside-a-tag-mark-collapsed]
[fixture: direction/quoted-gaps-beside-a-tag-in-a-comment-kept]
[fixture: direction/quoted-gaps-after-a-dropped-semicolon-collapsed]
[fixture: direction/quoted-gaps-after-an-unclosed-direction-line-collapsed]
[fixture: direction/quoted-gaps-after-a-direction-line-with-other-text-kept]
[fixture: direction/quoted-gaps-beside-a-relationship-on-the-line-collapsed]
[fixture: direction/quoted-gaps-inside-a-pair-over-a-line-break-collapsed]
[fixture: direction/quoted-gaps-after-an-attribute-with-a-tilde-and-a-quote-kept]
[fixture: direction/quote-in-a-directive-or-a-comment-not-counted]
[fixture: direction/quoted-gaps-beside-a-hyphenated-name-collapsed]
[fixture: direction/quoted-name-beside-a-letter-outside-ascii-kept]
[fixture: direction/quoted-gaps-after-a-quote-in-an-accessibility-title-kept]
[fixture: direction/quoted-gaps-after-a-quote-in-an-accessibility-description-kept]
[fixture: direction/quoted-gaps-after-a-quote-in-a-description-block-kept]
[fixture: direction/quoted-gaps-after-a-comment-with-one-tilde-kept]
[fixture: direction/quoted-gaps-after-many-cardinalities-kept]
[fixture: direction/quoted-gaps-after-a-zero-or-more-mark-kept]
[fixture: direction/quoted-gaps-after-a-zero-or-more-keyword-kept]
[fixture: direction/quoted-gaps-after-a-one-keyword-kept]
[fixture: direction/quoted-gaps-after-a-block-of-a-hyphenated-name-kept]
[fixture: direction/quoted-comment-on-a-direction-line-kept]
[fixture: direction/quoted-gaps-beside-direction-in-a-role-collapsed]
[fixture: direction/quoted-gaps-beside-direction-in-an-alias-collapsed]
[fixture: direction/quoted-gaps-beside-direction-in-an-attribute-comment-collapsed]
[fixture: direction/gaps-outside-quotes-collapsed]
[test: U+2028 between quotes before the `direction` of an ER direction line]
[test: U+2028 between direction and its value inside quotes in an ER diagram]
[test: U+2028 after the value inside quotes on an ER direction line before a later direction line]
[test: U+2028 before the value inside quotes on an ER direction line before a later direction line]
[fixture: direction/unclosed-quote-collapsed]
[fixture: direction/quoted-pair-over-a-joined-line-break]
[fixture: direction/quoted-pair-over-a-joined-line-break-in-a-subgraph]
[fixture: direction/quoted-name-after-a-role-over-a-comment-line]
[fixture: direction/quoted-name-after-a-role-over-a-directive]
[fixture: direction/quoted-name-after-a-role-over-a-line-break-kept-for-a-tilde-word]
[fixture: direction/quoted-pair-over-a-line-break-kept-by-a-comment-line]
[fixture: direction/quoted-pair-over-a-line-break-kept-by-a-directive]
[fixture: direction/quoted-pair-over-a-line-break-kept-for-a-later-direction]
[fixture: direction/quoted-pair-over-a-line-break-kept-for-a-tilde-word]
[test: U+2028 before a joined line break inside quotes on an ER direction line]

[fixture: direction/spacing] [fixture: direction/text-quoted-run-kept]
[fixture: direction/text-collapsed]
[fixture: direction/text-inner-whitespace-collapsed]
[fixture: direction/text-both-sides-inner-whitespace-collapsed]
[fixture: direction/case-kept] [fixture: direction/case-bt-rl-kept]

残さない連なりでは、`direction` と値の間の U+2028 と U+2029 も、
[行区切り](./sequence.ja.md#行区切り)の節が残す所を除いて、
その 1 つの空白として印字します。
[4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)が、
単位の間の空白文字にこの形を与えます。

[test: U+2028 between direction and its value in an ER diagram]

値が使われる向きの指定の行の中の U+2028 か U+2029 は、次の場合に残ります。
後ろの文字列が、次の U+2028、U+2029、改行までに `direction` を持ち、
その後の値を mermaid.js が行の値より先に試す場合です。
`direction` と値の間の空白が改行、U+2028、U+2029 を含んでいても同じです。
ディレクティブは除いて読みます。
mermaid.js は大文字小文字を区別せず、`TB`、`BT`、`RL`、`LR` の順に試し、
行にあるもののうち最初の値が向きになります。
この文字を空白に替えると、`direction LR`、U+2028、
`[direction TB]` は向きが `TB` になります。

[test: U+2028 in a direction line before a value that is tried first, in an ER diagram]
[test: U+2028 before the value of an ER direction line with a later direction, before a later direction comment]
[test: U+2029 in a direction line before a value that is tried first, in an ER diagram]
[test: U+2028 in a direction line before `BT`, in an ER diagram]
[test: U+2028 in a direction line before `RL`, in an ER diagram]
[test: U+2028 in a direction line before a value in lower case, in an ER diagram]
[test: U+2028 in a direction line before a `direction` whose value stands after another U+2028, in an ER diagram]
[test: U+2028 in a direction line before a `direction` that holds a directive, in an ER diagram]
[test: U+2028 in a direction line before a value that is tried later, in an ER diagram]
[test: U+2028 in a direction line before the same value, in an ER diagram]
[test: U+2028 in a direction line before a value past the next U+2028, in an ER diagram]
[test: U+2028 in a direction line before a `direction` whose value stands after a U+2029, in an ER diagram]
[test: U+2028 in a direction line before a value past the next U+2029, in an ER diagram]
[test: U+2028 in a direction line before a value past the next line break, in an ER diagram]
[test: U+2028 in a direction line of a subgraph before a value that is tried first, in an ER diagram]
[test: U+2028 in a direction line before a `direction` whose value stands after a line break, in an ER diagram]

向きの指定の行の値が使われるのは、図の、またはその行がある subgraph の文の中で、
後に別の向きの指定の行がない場合です。
入れ子の subgraph の行は数えません。
`%%` で始まり、それだけの行に印字してコメントになる向きの指定の行も、
数えません（[1 行に 1 文](#1-行に-1-文)を参照）。
そのように印字するのが、空白を印字すると前の行がその値になるためである場合、
前の行は空白で印字します。
ほかの行には当たりません。

[test: U+2028 in a direction line that another follows, in an ER diagram]
[test: U+2028 in a direction line that follows another, in an ER diagram]
[test: two direction lines with a U+2028 that a third follows, in an ER diagram]
[test: U+2028 in a direction line that another with a U+2028 follows, in an ER diagram]
[test: U+2028 in a direction line that another follows in its subgraph, in an ER diagram]
[test: U+2028 in a direction line of a subgraph that one outside it follows, in an ER diagram]
[test: U+2028 in a direction line that only one in a subgraph follows, in an ER diagram]
[test: U+2028 in a direction line of a subgraph that only one in a nested subgraph follows, in an ER diagram]
[test: U+2028 in a direction line of a subgraph before one with the same id, in an ER diagram]
[test: U+2028 in a direction line before a `%%` line that is printed as a comment, in an ER diagram]
[test: U+2028 in a direction line before a `%%` line that stays on its line, in an ER diagram]
[test: ER: puts a direction line that starts with %% on a line of its own where a space gives its value to the line before]

`direction` と値の間が 1 行に印字されない場合も当たりません。
コメント行がある場合や、ディレクティブの横に改行がある場合です。
残る U+2028 か U+2029 がある場合も当たりません。
最初の `direction` から読む行は、
それを越えて後の `direction` に届かないためです。
ディレクティブの中の改行は数えません。
mermaid.js は行を読む前にディレクティブを取り除くためです。
横の U+2028、U+2029 とともに空白で印字する改行は、行を止めません。

[test: U+2028 in a direction line after a kept U+2028 before its value, in an ER diagram]
[test: U+2028 in a direction line after a comment line before its value, in an ER diagram]
[test: U+2028 in a direction line after a U+2028 and a line break before its value, in an ER diagram]
[test: U+2028 in a direction line after a line break before its value, in an ER diagram]
[test: U+2028 in a direction line after a directive and a line break before its value, in an ER diagram]
[test: U+2028 in a direction line after a U+2029, a directive, and a line break before its value, in an ER diagram]
[test: U+2028 in a direction line after a directive before its value, in an ER diagram]
[test: U+2028 in a direction line after a directive that holds a line break before its value, in an ER diagram]
[test: U+2029 in a direction line after a line break that a semicolon keeps before its value, in an ER diagram]

後の行に書かれた値は、`direction` の後に 1 行で印字します。
ただし、下で述べるとおり、1 行にすると別の向きになる所、文が後の行を取り込む所、
向きの行が分かれる所では改行を残します。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: direction/value-on-next-line-joined]
[corpus fixture: er/lex-direction-value-next-line]

`direction` と行の規則が無視する `;` の間に閉じたディレクティブがある所でも、
`;` の後の改行を空白と同じようにつなぎます。
`style:#a direction %%{x}%%;`、改行、`LR` は、
そこに空白を書いたときと同じ `style:#a direction %%{x}%%; LR` となります。
改行の前の U+00A0 と、値の行の字下げにある U+2028、U+2029、U+00A0 は、
改行とともになくなります。
改行の前に U+2028 か U+2029 がある所では、書いたとおりに残します。
`;` がディレクティブの前にある所では、ディレクティブが行の終わりになり、
改行は残ります。

[fixture: direction/value-after-a-directive-and-an-ignored-semicolon-joined]
[fixture: direction/value-after-a-touching-directive-and-an-ignored-semicolon-joined]
[fixture: direction/value-after-two-directives-and-an-ignored-semicolon-joined]
[fixture: direction/value-after-a-directive-an-ignored-semicolon-and-an-empty-line-joined]
[fixture: direction/value-after-a-directive-an-ignored-semicolon-and-a-comment-line-kept]
[fixture: direction/value-after-a-directive-an-ignored-semicolon-and-a-directive-that-starts-its-line-kept]
[fixture: direction/value-after-an-ignored-semicolon-and-a-directive-kept]
[test: U+2028 in the indentation of the value after a directive and an ignored `;`, in an ER diagram]
[test: U+2029 in the indentation of the value after a directive and an ignored `;`, in an ER diagram]
[test: U+00A0 in the indentation of the value after a directive and an ignored `;`, in an ER diagram]
[test: U+00A0 before the line break after a directive and an ignored `;` of a direction line, in an ER diagram]
[test: U+2028 before the line break after a directive and an ignored `;` of a direction line, in an ER diagram]
[test: U+2029 before the line break after a directive and an ignored `;` of a direction line, in an ER diagram]

`direction` と値の間の改行は、1 行にすると別の向きになる所では残します。
値から次の U+2028、U+2029、改行までの文字列に、`direction` と、
その行の値より先に mermaid.js が試す値が続いている所です。
2 つの間の空白に改行、U+2028、U+2029 があっても同じです。
ディレクティブと、無視される `;` は除いて読みます。
残した行は通常の継続の字下げにし、行末の空白とタブは付けません。
`direction`、改行、`LR direction TB` は 2 行で印字します。
`direction LR direction TB` の向きが `TB` になるからです。
後の行が `TB direction LR` なら 1 行につなぎます。

[fixture: direction/value-before-one-tried-first-kept]
[fixture: direction/value-before-one-tried-later-joined]
[fixture: direction/values-before-ones-tried-first-in-subgraphs-kept]
[fixture: direction/values-before-ones-tried-later-in-subgraphs-joined]
[fixture: direction/value-before-one-tried-first-on-a-later-line-kept]
[fixture: direction/value-before-one-tried-first-after-an-empty-line-kept]
[fixture: direction/value-before-one-tried-first-with-a-directive-kept]
[fixture: direction/value-before-one-tried-first-with-a-semicolon-kept]
[fixture: direction/value-before-one-tried-first-after-a-description-block-kept]
[fixture: direction/percent-value-before-one-tried-first-after-an-attribute-block-kept]
[test: U+2028 after the value on a later line, before a `direction` with a value that is tried first, in an ER diagram]
[test: U+2029 past a `direction` with a value that is tried first on the line of the value, in an ER diagram]
[fixture: direction/value-before-a-split-one-tried-first-kept]

この行が向きを決めない所では、向きのためには改行を残しません。
図の文、またはその行を持つ subgraph の文の中で、別の方向の行が後に続く所と、
この行が `%%` で始まり、コメントとして印字される所です。
最後の方向の行は、`%%` で始まるときも向きを決めます。
それがないと向きが変わる所では、前の文の行に残るからです。
詳しくは [1 行に 1 文](#1-行に-1-文) にあります。

[fixture: direction/value-that-a-later-direction-follows-joined]
[fixture: direction/value-before-a-percent-line-with-its-value-joined]
[fixture: direction/value-before-a-percent-line-with-the-joined-value-joined]
[fixture: direction/value-before-a-percent-line-with-a-third-value-joined]
[fixture: direction/value-before-a-percent-line-on-a-semicolon-line-joined]
[fixture: direction/percent-value-before-one-tried-first-that-is-a-comment-joined]
[fixture: direction/percent-value-before-one-tried-first-on-a-semicolon-line-kept]

1 行にすると値の行の `direction` が後の行を取り込む所でも、
`direction` と値の間の改行は残します。
その `direction` と後の行の値との間が空白とコメント行だけで、その値が、
大文字小文字を問わず、文の値と同じか、mermaid.js が先に試す値であり、
文の値とその `direction` の間に U+2028 も U+2029 もない所です。
ディレクティブと、無視される `;` は除いて読みます。
1 行にすると、mermaid.js は後の行の値を向きとして読み、
その行の残りも一緒に取り込むので、その行が述べる内容が失われるか、
向きが変わります。
最後でない文も含め、どの向きの指定の文も同じです。
`%%` で始まり、コメントとして印字される行は、後の行を取り込まないので、
つなぎます。
`direction`、改行、`LR direction`、改行、`LR` で始まる関係なら改行を残します。
`LR direction` の所が `TB direction` なら 1 行につなぎます。
mermaid.js が `TB` を先に試すからです。

[fixture: direction/value-before-a-later-line-with-the-same-value-kept]
[fixture: direction/value-before-a-later-line-with-the-same-value-in-lower-case-kept]
[fixture: direction/value-before-a-later-line-with-one-tried-first-that-a-direction-follows-kept]
[fixture: direction/value-before-a-later-line-with-one-tried-later-joined]
[fixture: direction/value-before-the-same-value-after-an-empty-line-kept]
[fixture: direction/value-before-the-same-value-after-a-comment-line-kept]
[fixture: direction/value-before-the-same-value-after-a-directive-line-kept]
[fixture: direction/value-before-the-same-value-after-an-ignored-semicolon-kept]
[fixture:
direction/value-before-the-same-value-after-a-direction-that-an-ignored-semicolon-splits-kept]
[fixture: direction/value-before-the-same-value-after-a-direction-that-a-directive-splits-kept]
[fixture: direction/value-before-text-and-a-later-line-with-the-same-value-joined]
[fixture: direction/value-before-a-direction-at-the-end-of-the-text-joined]
[fixture: direction/percent-value-before-a-later-line-with-the-same-value-kept]
[fixture: direction/percent-value-before-a-later-line-with-the-same-value-that-is-a-comment-joined]
[test: U+2028 past the `direction` that ends the line of the value, before a later line with that value, in an ER diagram]
[test: U+2029 past the `direction` that ends the line of the value, before a later line with that value, in an ER diagram]
[test: U+2028 before the `direction` that ends the line of the value, before a later line with that value, in an ER diagram]
[test: U+2029 before the `direction` that ends the line of the value, before a later line with that value, in an ER diagram]

1 行にすると、無視される `;` が `direction` か値を分ける所でも、
`direction` と値の間の改行は残します。
`style:#a` を含む行の `direc;tion` がその形です。
mermaid.js はその `;` を読み飛ばしますが、
整形ツールはそのような行を構文エラーにするので、
整形した結果をもう一度整形できなくなります。
どの向きの指定の文も同じです。
`direction`、改行、`LR style:#a direc;tion LR` は改行を残します。
後の行が `TB style:#a direc;tion LR` なら 1 行につなぎます。
mermaid.js が `TB` を先に取るからです。
`LR style:#a direc;tion LR direction LR` もつなぎます。
mermaid.js が行の最後の `direction` を取るからです。

[fixture: direction/value-before-a-split-same-one-kept]
[fixture: direction/value-before-the-same-one-with-a-split-value-kept]
[fixture: direction/value-before-a-split-one-before-a-later-direction-statement-kept]
[fixture: direction/value-before-a-split-one-tried-later-joined]
[fixture: direction/value-before-a-split-one-before-a-whole-one-joined]
[fixture: direction/percent-value-before-a-split-one-kept]

コメントか、行の始めのディレクティブがある方向の行は改行を残し、
構造の続きの行を 1 段深く置きます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)は、
Prettier にない種類の隙間を、ほかの図がその隙間に印字する形にします。
[sequence](./sequence.ja.md#複数行の文) が、その改行を残します。
行の終わりのディレクティブの後の改行も残します。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
U+2028 か U+2029 の後のコメント行がつなぐ行は、書かれたまま残します。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。

[fixture: direction/directive-and-comment-line-kept]
[fixture: direction/comment-and-empty-line-kept]
[fixture: direction/directive-at-line-end-kept]
[test: an empty line after a comment line after U+2028 after direction, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2029 after direction, and the rest of the statement on the next line]

入力
([direction/text-collapsed-input.mmd](../tests/fixtures/er/direction/text-collapsed-input.mmd)):

```mmd
erDiagram
x   direction  RL   y  z
A ||--o{ B : x direction LR
direction LR %% c
direction LR;
direction LRX
```

出力
([direction/text-collapsed-output.mmd](../tests/fixtures/er/direction/text-collapsed-output.mmd)):

```mmd
erDiagram
  x direction RL y z
  A ||--o{ B : x direction LR
  direction LR %% c
  direction LR;
  direction LRX
```

入力
([direction/case-kept-input.mmd](../tests/fixtures/er/direction/case-kept-input.mmd)):

```mmd
erDiagram
DIRECTION lr
Direction Tb
```

出力
([direction/case-kept-output.mmd](../tests/fixtures/er/direction/case-kept-output.mmd)):

```mmd
erDiagram
  DIRECTION lr
  Direction Tb
```

### スタイルとクラス

名前とクラスのリストでは、
前の名前に接して後ろに空白を 1 つ置くコンマを使います。
Prettier のコンマの印字と同じ形で、mermaid.js が一覧を同じに読むからです。
最初のスタイルは空白 1 つの後に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、続く値の間の空白とタブを、
空白 1 つにします。
Prettier が CSS の `margin: 1px    2px` を `margin: 1px 2px`
と印字するのと同じです。
`style` と `classDef` の、通常の 1 行のプロパティと値からなるスタイルでは、
最初の `:` の前を詰め、空でない値の前に空白を 1 つ置きます。
スタイル間は `,` とその後の空白 1 つで区切ります。
空白とタブについては、
スタイルのコロンはキーのコロンなので（スタイルの `fill: #f00`）、
前に空白を置かず、後ろに空白を 1 つ置きます。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
空白とタブについて、コンマの前に空白を置かず、後ろに空白を 1 つ置くのは、
[規則 1](./printed-form.ja.md#1-記号の横の空白) の形です。
`:` のあるスタイルでも、ないスタイルでも、語と語の間の空白かタブの連続は、
空白 1 つで印字します。
`stroke-dasharray:  5    5` は `stroke-dasharray: 5 5` に、
`4px    wide` は `4px wide` になります。
この空白 1 つも、上と同じく、続けて並ぶ値の間に規則 1 が与える空白です。
語と語の間に空白があるかどうかは、書かれたまま残します。
ほかの隙間と同じように、接する語は接したままです。
そのため、`fill #f00` と `fill#f00` は区別して残します。
[ディレクティブ](#ディレクティブ)を参照してください。
語をつなぐと、どこで語が終わるかが見えなくなるからです。
Mermaid は、区切る空白にかかわらずスタイルの単位をつなげて読むため、
`stroke-dasharray: 5 5` は引き続き `stroke-dasharray:55` で、Db は変わりません。
`fill   : navy, stroke  : black` は `fill: navy, stroke: black` にします。
通常はつなげる見出しや外側の改行があっても、最初の整形で同じ間隔にします。
最初の style の前のコメントやディレクティブは、この形の印字を妨げません。
スタイル内部のディレクティブの外の改行区切り、最初の style 以降のコメント、
スタイルを始める `,` とその `:` の間の、周りが空白とタブだけのディレクティブ、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
が無視する `;` が文の行に残る場合は、既存のスタイルの配置を保ちます。
`:` の後に空白を足すと、規則がその `;` を無視しなくなることがあるためです。
コメント行が行をつなぐときの style の空白は、
[属性の空白](#属性の空白) で述べたとおりです。
ほかの残る `;` は、スタイルの空白をどう整えても同じに読まれるので、
スタイルを書かれたまま残す理由になりません。
`STYLE A fill:#f00;` は、規則がこのキーワードを読まず、
`;` は実体の符号 `#f00;` の終わりなので、
`STYLE A fill: #f00;` に印字します
([規則 1](./printed-form.ja.md#1-記号の横の空白))。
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
キーワード `style` と `classDef` は、書かれた大文字小文字を保ちます。
（[大文字小文字をそろえるキーワード](./compatibility.ja.md#大文字小文字をそろえるキーワード)）。

[fixture: styles-and-classes/style-comma-beside-directive]
[fixture: styles-and-classes/styles-after-directive]
[fixture: styles-and-classes/style-unit-padding]
[fixture: styles-and-classes/class-def-names]
[fixture: styles-and-classes/style-names]
[fixture: styles-and-classes/class-lists]
[fixture: styles-and-classes/styles-as-written]
[fixture: styles-and-classes/style-inner-whitespace-collapsed]
[fixture: styles-and-classes/style-words-run-spaced]
[fixture: styles-and-classes/style-words-touching-kept]
[fixture: styles-and-classes/style-beside-a-semicolon-that-stays]
[fixture: directives/style-touching-kept]
[fixture: styles-and-classes/style-words-directive]

`:` で始まるスタイルも、ほかのスタイルと同じく、`:` の後に空白を 1 つ置き、
語と語の間の空白とタブの連続は空白 1 つで印字します。
これも、空白とタブについて、上の規則 1 の形です。
`style A :  red   x` は `style A : red x` と印字します。

[fixture: styles-and-classes/style-colon-first-run-spaced]
[fixture: styles-and-classes/keyword-case-one-form]
[fixture: styles-and-classes/keyword-case-semicolon-line-kept]

`style A ::b` のように `::` で始まるスタイルでは、
最初の `:` が空の名前のコロンで、`:b` がその値なので、
`style A : :b` と印字します。
`style A :` のように最初の `:` の後ろに何もないときは、後ろに空白を足しません。

[fixture: styles-and-classes/style-colon-at-start-forms]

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
`,` と `:` の間に、周りが空白、タブ、
整形ツールがつなぐ改行とその後の字下げだけのディレクティブがあれば、
文のスタイルを書かれたまま残します。

[fixture: styles-and-classes/style-colon-after-comma-touching]
[fixture: styles-and-classes/style-colon-after-comma-spaced]
[fixture: styles-and-classes/style-colon-after-comma-empty-value-and-double-colon]
[fixture: styles-and-classes/style-colon-after-comma-directive-kept]
[fixture: styles-and-classes/style-colon-after-comma-directive-joined]
[test: a directive between a comma and a colon of an ER style, before a joined line that U+00A0 indents]

キーワードや名前の後の空白が改行を取り込んで、
複数行に書かれた `classDef` と `style` の文は、1 行に印字します。
[state](./state.ja.md#複数行の文)も、
複数行に書かれた `classDef` と `style` の文を 1 行で印字します（規則 2）。

[fixture: styles-and-classes/over-lines-joined]

最後のスタイルの末尾の空白はその後の改行を取り込み、
次の行がスタイルの続きになります。
`classDef a fill:red `、改行、`A` は、スタイル `fill:redA` を定義し、
実体 A は作りません。
そのため、そのような文は、空白と取り込まれる行を含めて、書かれたまま残し、
その行は書かれた桁のままです。
行の末尾に空白とタブを置かない形は、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えますが、`A` を実体にし、
対象にする版の一部がそれを描きます。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
2 行を 1 行にする（`classDef a fill:red A`）と、
Db は同じで mermaid.js の読みも見えます。
印字は文を解釈しません。
最後のスタイルの後ろのディレクティブも、横の空白を同じように扱います。
ディレクティブの前か後ろに空白があれば、文は書かれたまま残し、
ディレクティブが最後のスタイルに接し、その行の後ろに空白がなければ、
文を普通に整形します（`classDef a fill:red%%{init: {}}%%`）。

[fixture: styles-and-classes/trailing-whitespace-takes-next-line]
[fixture: styles-and-classes/directive-before-next-line]
[fixture: styles-and-classes/directive-touching-last-style]
[fixture: styles-and-classes/comment-line-inside-kept]
[corpus fixture: er/lex-classdef-space-before-line-feed]
[corpus fixture: er/lex-style-tab-before-line-feed]

最後のスタイルの末尾の垂直タブと改ページも、
スタイル文脈が空白の文字をすべて単位の間として読むので、
同じようにその後の改行を取り込み、文は同じように書かれたまま残します。

[test: keeps a vertical tab and a form feed at the end of the classDef of an ER diagram]

行末のセミコロンは、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)に従います。
ディレクティブの後の終端の単位も、同じ節に従います。

[fixture: styles-and-classes/ending-semicolon-rules]

行の規則は、`:` と `#` の間に空白がないときだけ `;` を無視します。
規則が適用されないときは `#f00;` が実体参照になり、`;` の削除で図が変わるので、
`style A fill: #f00;` は空白とセミコロンを保ちます。

[fixture: styles-and-classes/space-after-colon-before-hash-kept]

入力
([styles-and-classes/class-def-names-input.mmd](../tests/fixtures/er/styles-and-classes/class-def-names-input.mmd)):

```mmd
erDiagram
classDef a ,b ,  c fill:red
classDef default fill:#f9f,stroke-width:4px
```

出力
([styles-and-classes/class-def-names-output.mmd](../tests/fixtures/er/styles-and-classes/class-def-names-output.mmd)):

```mmd
erDiagram
  classDef a, b, c fill: red
  classDef default fill: #f9f, stroke-width: 4px
```

入力
([styles-and-classes/styles-as-written-input.mmd](../tests/fixtures/er/styles-and-classes/styles-as-written-input.mmd)):

```mmd
erDiagram
classDef a fill : #f9f , stroke:#333
style id1 fill:#bbf,stroke:#f66,stroke-dasharray: 5 5
style  id2   fill:red   ,   stroke:blue
```

出力
([styles-and-classes/styles-as-written-output.mmd](../tests/fixtures/er/styles-and-classes/styles-as-written-output.mmd)):

```mmd
erDiagram
  classDef a fill: #f9f, stroke: #333
  style id1 fill: #bbf, stroke: #f66, stroke-dasharray: 5 5
  style id2 fill: red, stroke: blue
```

入力
([styles-and-classes/ending-semicolon-rules-input.mmd](../tests/fixtures/er/styles-and-classes/ending-semicolon-rules-input.mmd)):

```mmd
erDiagram
classDef a fill:red;
A
classDef b fill:red ;
B
style C fill:blue;
style D fill:blue%%{init: {}}%%;
```

出力
([styles-and-classes/ending-semicolon-rules-output.mmd](../tests/fixtures/er/styles-and-classes/ending-semicolon-rules-output.mmd)):

```mmd
erDiagram
  classDef a fill: red
  A
  classDef b fill: red
  B
  style C fill: blue
  style D fill: blue%%{init: {}}%%
```

### アクセシビリティの文

[行の規則](./compatibility.ja.md#-を含む行)は、`accDescr {style:#x};` でも、
それを
[コロンを使う 1 行の形](./compatibility.ja.md#1-行の説明ブロック)で印字した
`accDescr: style:#x;` でも、`;` を無視し、
整形ツールはこのブロックを `;` のない `accDescr: style:#x`
と印字します（詳しくは [`;` を含む行](./compatibility.ja.md#-を含む行)）。
`A["style:"]accDescr{# d};` では、
`accDescr:` の後の空白で `style:` の `:` と `#` が離れ、説明に `;` が入ります。
そこで、行全体を書かれたままにします。

[fixture: accessibility-statements/block-trailing-ignored-semicolon]
[fixture: accessibility-statements/block-opening-gap]

`accTitle` と `accDescr` の `:` は、キーワードに接し、後に空白 1 つを置きます。
キーのコロンがそうだからです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。
テキストは両端の空白を除きます。
説明については [1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック)
を参照してください。
`accDescr` のテキストの中の空白とタブの連なりは、空白 1 つで印字します。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。

[fixture: accessibility-statements/title-and-description]
[fixture: accessibility-statements/accdescr-runs-collapsed]
[fixture: accessibility-statements/block-runs-collapsed]
[corpus fixture: er/db-acc-title-trailing-space]
[corpus fixture: er/db-acc-title-spaces]

`accTitle` の値の中の空白とタブの連なりは、書かれたまま残します。
対象にするどの版も、
ブラウザがツールチップとして表示する title にその連なりを描くからです（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: accessibility-statements/title-runs-kept]
[test: er accTitle runs beside U+2028, U+2029, and U+00A0]

後の行に書かれたテキストは、`:` の後に 1 行で印字します。
下で [規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
その前にコメント行があるときは、改行を残し、
コメントとテキストを 1 段深く置きます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
コメントは行の終わりまでを取るので、その後ろのテキストは次の行に置きます。
Prettier も、行コメントの後ろのものを次の行に印字します。
mermaid.js では、
`accTitle: %% a comment line T` の SVG の題は `%% a comment line T` になります。
`accTitle` と `accDescr` のコロンはキーのコロンなので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
`accTitle: text` の形を与えます。
コロンの前の空白とタブは空白なしにし、後ろの空白、タブ、
改行は空白 1 つにするので、後の行に書かれたテキストは、
コロンの後に続けて印字します。
後の行に書かれたコロンも、キーワードの後に印字します。
テキストの前にコメント行があるときは、上のとおり、改行を残し、
コメントとテキストを 1 段深く置きます。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の、図のタイトルと説明の行を参照してください。

[fixture: accessibility-statements/text-on-next-line-joined]
[fixture: accessibility-statements/text-with-comment-line-kept]
[corpus fixture: er/lex-acc-title-line-feed-after-colon]
[fixture: multi-line-statements/acc-colon-and-brace-joined]

通常の `accDescr { ... }` ブロックの後続の本文行は、
`{` のある行の内側に 1 段字下げし、
LF 直後の ASCII 空白とタブだけを置き換えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
説明の設定関数がこの字下げを捨てるためです。
ディレクティブの内部は保ちます。
段と、
字下げを置き換えても説明が変わらない理由は
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に書いてあります。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
テキストの各行の末尾の空白とタブを落とします（残る所は
[説明ブロックの行末の空白](./compatibility.ja.md#説明ブロックの行末の空白)
が述べます）。
固定した版の Db は行末の空白とタブを持ちます。
`x`、空白 2 つ、改行、`y` は、`x`、改行、`y` と accDescr が違います。
規則 1 は、テキストの行の間の改行を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
最後のテキスト行の行末の空白とタブは、閉じ括弧が自分の行にあるときは落とし、
同じ行で閉じ括弧が続くときは空白 1 つで印字します。
閉じ括弧の前に空白を重ねても区切りは変わらず、
余分な空白が誤って残ったように見えるためです。
subgraph の中でも、行は同じように印字します。
mermaid.js はそのテキストを subgraph のメンバーにも加えます。
それは図の名前でなければ何も描かず、
書いた形か印字する形が図の名前になるテキストは、
空白を書かれたまま残します（詳しくは
[subgraph か flow の中の説明ブロック](./compatibility.ja.md#subgraph-か-flow-の中の説明ブロック)
を参照）。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

ブロックの中のコメントの行の末尾の空白とタブは落とします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)はコメントの後の空白を落とし、
mermaid.js はテキストを読む前にその行を取り除くからです。

[fixture: multi-line-values/accdescr-block-comment-line-spaces-in-subgraph]

[fixture: er/accessibility-statements/blank-lines-at-the-ends-dropped]
[fixture: er/accessibility-statements/blank-line-run-collapsed]
[fixture: er/accessibility-statements/blank-line-run-in-subgraph-collapsed]
[fixture: er/accessibility-statements/first-line-in-subgraph-aligned]
[fixture: er/accessibility-statements/blank-lines-at-the-ends-in-subgraph-dropped]
[fixture: er/accessibility-statements/comment-lines-in-subgraph-aligned]
[fixture: er/accessibility-statements/directive-line-in-subgraph-aligned]
[fixture: er/accessibility-statements/directive-lines-at-the-ends-in-subgraph-aligned]
[fixture: er/accessibility-statements/whitespace-line-in-subgraph-emptied]
[fixture: er/accessibility-statements/whitespace-lines-at-the-ends-in-subgraph-dropped]
[corpus fixture: er/db-subgraph-nodes-acc-descr-block-blank-lines]
[corpus fixture: er/db-subgraph-nodes-acc-descr-block-edge-blank-lines]
[corpus fixture: er/lex-subgraph-nodes-acc-descr-block-comment-line]
[corpus fixture: er/lex-subgraph-nodes-acc-descr-block-directive-line]
[corpus fixture: er/db-subgraph-nodes-acc-descr-block-lines]
[fixture: accessibility-statements/block-trailing-whitespace]
[fixture: accessibility-statements/block-trailing-whitespace-closer-on-the-text-line]
[fixture: accessibility-statements/block-trailing-whitespace-in-a-subgraph]
[fixture: accessibility-statements/block-trailing-whitespace-closer-on-the-text-line-in-a-subgraph]
[fixture: accessibility-statements/block-inline-closer-end-of-text]
[test: U+2028 at the inline closing edge of a multiline ER description]
[test: U+2029 at the inline closing edge of a multiline ER description]

そのようなブロックの閉じていないディレクティブは、
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
のとおりに印字します。
そこには、`}` がディレクティブの行に乗るときに整形器が残すものも書いてあります。
ディレクティブの行そのものは、
ブロックのほかのディレクティブの行と同じく印字します。

[fixture: accessibility-statements/unclosed-directive-line-at-the-start]
[fixture: accessibility-statements/unclosed-directive-line-among-the-text]
[fixture: accessibility-statements/unclosed-directive-line-before-the-closer-aligned]
[fixture: accessibility-statements/unclosed-directive-line-at-the-start-in-subgraph-aligned]
[fixture: accessibility-statements/unclosed-directive-line-among-the-text-in-subgraph-aligned]
[fixture: accessibility-statements/unclosed-directive-line-before-the-closer-in-subgraph-aligned]

独立した行の `}` は、`{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。

[fixture: accessibility-statements/block-lines-kept]
[fixture: accessibility-statements/block-comment-and-empty-lines-kept]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: accessibility-statements/block-text-on-opening-line]

空のブロックは文の 1 つで、前の説明を Db に残します。
内側は `{}` と印字し、`accDescr { }` は `accDescr {}` になります。
空白の連続、改行、NBSP だけの内側も同じです。
空白とタブの内側については、Prettier が `x = { }` を `x = {}` と印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
すでに空の内側は空のままです。
キーワードと開始括弧の間には空白を 1 つ置きます。
規則 1 は、空白とタブについて、
ブロックを開く `{` の前に空白 1 つを置きます（`class A{}` は `class A {}`
と印字します）。
[gantt](./gantt.ja.md#空の説明ブロック)と
[journey](./journey.ja.md#空の説明ブロック)も、そこに空白 1 つを印字します。
空白で囲む本文がないので、Db が同じ形の選択は、
[flowchart のアクセシビリティの行](./flowchart.ja.md#アクセシビリティの行)、
agentflow、usecase に合わせます。

[test: accessibility revisions: er empty-description-nbsp]

`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
普通の独立した注釈類はブロックの内側にそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、これらのコメント行を、
Db が字下げを持たないブロックの中の行として、ブロックの内側に 1 段深く置きます。
本文のないブロックでも同じで、
[flowchart](./flowchart.ja.md#複数行の値)も同じです。
`}` は、`{` のある行と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。
ディレクティブがあるブロックは、その内容を残します。
空行の形は、共通の節に従います。
詳しくは [説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
を参照してください。
1 行で書かれた、ディレクティブだけを持つブロックは、
波括弧の内側に空白を置きません（詳しくは
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) を参照）。

[fixture: accessibility-statements/empty-blocks]
[fixture: accessibility-statements/empty-block-with-directive-or-comment-line]
[corpus fixture: er/gram-acc-descr-block-empty]

字句解析器は、続く文の規則より先に方向の行の規則を試しますが、
`accTitle` と `accDescr` の規則はその前に試します。
1 桁目の `accTitle: direction LR` はタイトルで、
字下げの後では `direction` の前に `accTitle:` というテキストがある方向の行です。
そのため、最初に印字される行に `direction`、改行を含む 1 つ以上の空白、
方向（`TB`、`BT`、`RL`、`LR`。大文字小文字は問わない）を含む `accTitle`、
`accDescr:`、`accDescr {` の文は、subgraph の中でも 1 桁目を保ちます。
`accTitle: direction LR` を字下げすると、対象にする版の一部で、
アクセシビリティのテキストが変わるからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
行は、字句解析器が読む形、
つまり mermaid.js が字句解析の前に取り除くディレクティブなしの形で判定します。
`dir%%{init: {}}%%ection LR` は `direction LR` で、
`direction` と値の間のディレクティブは空白ではないので、
`direction%%{init: {}}%%LR` は `directionLR` であり、方向の行ではありません。
方向の後に語の境界は要らず、方向は後の行にあってもよく、その場合、
文には含まれません。
数えるのは最初に印字される行です。
後の行に書かれたテキストは `:`
の行に寄せるので（[複数行の文](#複数行の文)を参照）、`accTitle:`、改行、
`direction LR` は、`accTitle:` が字下げの後に書かれていた場合も、
1 桁目の `accTitle: direction LR` として印字します。
字下げした `accTitle: direction LR` は、対象にする版の一部で、
アクセシビリティのテキストが変わります。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`direction` と方向の間のコメント行とディレクティブは、
字句解析器がそれらなしにテキストを読むので、飛ばし（diagrams/er.md、
単位の間のトリビア）、空行も同じです。
方向が続かなければ、その文はほかの文と同じに字下げします。
行全体で判断します。
同じ行にほかの文が続く場合（`accDescr {x}; accDescr {direction RL}`）も、
字句解析器は行頭から行全体を読むので、その文にある `direction` も数えます。
`:` の前にディレクティブがあっても同じです。

[fixture: accessibility-statements/semicolon-line-with-direction-text-first-column]
[fixture: accessibility-statements/first-column-for-direction-text]
[fixture: accessibility-statements/first-column-direction-case-insensitive]
[fixture: accessibility-statements/first-column-value-touching-text]
[fixture: accessibility-statements/first-column-tab-before-value]
[fixture: accessibility-statements/first-column-value-on-next-line]
[fixture: accessibility-statements/first-column-value-after-comment-line]
[fixture: accessibility-statements/first-column-value-after-directive-line]
[fixture: accessibility-statements/first-column-value-after-blank-line]
[fixture: accessibility-statements/first-column-text-brought-to-the-colon]
[fixture: accessibility-statements/first-column-text-brought-to-the-colon-in-subgraph]
[fixture: accessibility-statements/first-column-text-brought-to-the-colon-from-indentation]
[fixture: accessibility-statements/first-column-text-brought-to-the-colon-from-indentation-directive]
[fixture: accessibility-statements/first-column-text-brought-to-the-colon-with-semicolon]
[fixture: accessibility-statements/first-column-text-brought-to-the-colon-after-directive]
[test: U+2028 between a directive and the colon of an accessibility title before a direction in an ER diagram]
[test: U+2029 between a directive and the colon of an accessibility title before a direction in an ER diagram]
[fixture: accessibility-statements/first-column-directive-inside-direction]
[fixture: accessibility-statements/first-column-directive-over-lines-before-direction]
[fixture: accessibility-statements/indented-when-directive-takes-the-space-before-value]
[fixture: accessibility-statements/first-column-block-directive-inside-direction]
[fixture: accessibility-statements/first-column-block-directive-over-lines-before-direction]
[fixture: accessibility-statements/indented-block-when-directive-takes-the-space-before-value]
[fixture: accessibility-statements/first-column-description-directive-over-lines-before-direction]
[fixture: accessibility-statements/indented-when-no-direction-follows]
[fixture: accessibility-statements/direction-text-on-later-line-indented]
[fixture:
accessibility-statements/block-text-moved-off-the-line-indented]
[corpus fixture: er/lex-acc-title-direction]
[corpus fixture: er/lex-acc-descr-block-direction]
[corpus fixture: er/lex-direction-lower-case]
[corpus fixture: er/lex-direction-value-glued]
[corpus fixture: er/lex-direction-value-tab]
[corpus fixture: er/lex-direction-value-next-line]

別の文の後ろにある `accTitle:` か `accDescr:` の文は、
ほかの文と同じく行に単独で置き、
テキストを `:` に寄せると `direction` を持つものは、
上のとおり 1 列目から始めます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの文は行に単独で置きます。
Prettier もブロックの文をそう印字します。

[fixture: accessibility-statements/direction-text-statement-on-its-own-line]
[fixture: accessibility-statements/direction-text-after-block-on-its-line]

その文が始まる行かテキストの行に `;` か `%%` があるときは、
テキストを次の行に残し、行の中の空白は、
ふつうに整えます（`A    accTitle:` は `A accTitle:` です）。
`accTitle` か `accDescr` で始まる行は、ディレクティブの後で始まる行も含めて、
字下げを書かれたまま残します。
1 列目の `accTitle: direction LR` はタイトルで、
字下げの後では方向の行になるからです。
ほかの文で始まる行は、どの行とも同じように字下げします。
後ろの `accTitle` や `accDescr` は、どちらでも行の先頭にはないからです。
`;` は行全体と一緒に読まれます。
ディレクティブは文の行に印字され、mermaid.js はそれを取り除いて、
後ろに続く文を字下げの後の文として読みます。
その文の前に同じ行でディレクティブがあるときは、1 回だけ印字します。
閉じていないディレクティブ（次の行を取ります）も、
同じ行にある閉じたディレクティブも同じです。

[fixture: accessibility-statements/direction-text-after-unclosed-directive]
[fixture:
accessibility-statements/direction-text-after-directive-at-line-start-kept]
[fixture: accessibility-statements/direction-text-with-semicolon-after-a-statement-kept]
[fixture: accessibility-statements/direction-text-after-closed-directive-on-the-line]
[fixture: accessibility-statements/direction-text-of-accdescr-after-directive]
[fixture: accessibility-statements/direction-text-whitespace-in-the-line-formatted]

行頭の `}` や `end` より前にある閉じたディレクティブと、
閉じたディレクティブの前にある閉じていないディレクティブは、
その閉じる行より前の行に印字します。
自分の行に移る `}` の前にある、説明ブロックのテキストも同じです。
そのため、閉じる語の後に続く文の行にはそれらがないものとして扱い、
閉じる語から文の本文が終わる行の末尾までにほかの `;` も `%%` もなければ、
その文は 1 列目の行に置きます。

[fixture: accessibility-statements/direction-text-after-directive-before-end]
[fixture: accessibility-statements/direction-text-after-directive-before-brace]
[fixture: accessibility-statements/direction-text-after-unclosed-and-closed-directives-before-end]
[fixture: accessibility-statements/direction-text-after-block-with-a-semicolon-before-its-brace]
[fixture: accessibility-statements/direction-text-after-directive-before-two-ends]
[fixture: accessibility-statements/direction-text-after-directive-with-semicolon-before-end]
[fixture: accessibility-statements/direction-text-of-accdescr-after-directive-before-end]
[fixture: accessibility-statements/direction-text-after-directive-after-end]
[fixture: accessibility-statements/direction-text-after-two-directives-before-end]
[fixture: accessibility-statements/direction-text-after-multi-line-directive-before-end]
[fixture: accessibility-statements/direction-text-after-directive-and-statement-after-end]
[fixture: accessibility-statements/direction-text-after-directive-and-statement-after-brace]
[fixture: accessibility-statements/direction-text-after-directive-before-attribute-type-end]
[fixture: accessibility-statements/direction-text-after-unclosed-directive-before-end]
[fixture: accessibility-statements/direction-text-with-comment-after-directive-before-end]
[fixture: accessibility-statements/direction-text-with-semicolon-after-directive-and-end]

ヘッダ、ほかの文、
または閉じる語と同じ行に残るアクセシビリティの行や説明ブロックと、
その前のディレクティブの間の空白とタブは、空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: accessibility-statements/directive-on-the-line-of-the-closing-spaced]
[fixture: accessibility-statements/directive-on-the-line-of-the-header-spaced]
[fixture: accessibility-statements/directive-on-the-line-of-a-statement-spaced]
[fixture: accessibility-statements/directive-before-spaced-upper-case-colon]
[fixture: accessibility-statements/directive-before-text-that-is-no-statement]
[fixture: accessibility-statements/direction-text-after-directive-after-end]
[fixture: accessibility-statements/directive-before-a-block-on-the-line-of-the-header-spaced]
[fixture: accessibility-statements/directive-on-the-line-of-the-closing-before-a-block-spaced]
[fixture: accessibility-statements/two-directives-before-a-block-on-the-line-of-the-header-spaced]
[fixture: accessibility-statements/directive-after-an-ignored-semicolon-before-a-block-spaced]
[fixture: accessibility-statements/directive-after-another-statement-before-a-block-spaced]

入力
([accessibility-statements/text-on-next-line-joined-input.mmd](../tests/fixtures/er/accessibility-statements/text-on-next-line-joined-input.mmd)):

```mmd
erDiagram
accTitle:
T
accDescr:

  D
```

出力
([accessibility-statements/text-on-next-line-joined-output.mmd](../tests/fixtures/er/accessibility-statements/text-on-next-line-joined-output.mmd)):

```mmd
erDiagram
  accTitle: T
  accDescr: D
```

入力
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/er/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
erDiagram
accDescr {
  one
    two
      }
subgraph S
accDescr {
  three
}
end
```

出力
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/er/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
erDiagram
  accDescr {
    one
    two
  }
  subgraph S
    accDescr: three
  end
```

入力
([accessibility-statements/first-column-for-direction-text-input.mmd](../tests/fixtures/er/accessibility-statements/first-column-for-direction-text-input.mmd)):

```mmd
erDiagram
accTitle: direction LR
accDescr: a direction TB
accDescr { direction RL }
subgraph S
accTitle: direction BT
A
end
```

出力
([accessibility-statements/first-column-for-direction-text-output.mmd](../tests/fixtures/er/accessibility-statements/first-column-for-direction-text-output.mmd)):

```mmd
erDiagram
accTitle: direction LR
accDescr: a direction TB
accDescr: direction RL
  subgraph S
accTitle: direction BT
    A
  end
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

[test: accessibility blocks: er runs before an ignored semicolon that text follows]
[test: accessibility blocks: er runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: er runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: er no-break space before a comment line stays]
[test: accessibility blocks: er no-break space before a directive line after text stays]
[test: accessibility blocks: er no-break space in a block printed with the colon is left out]
[test: accessibility blocks: er no-break space on the line of the brace before a comment line]
[fixture: accessibility-statements/block-run-before-ignored-semicolon]
[fixture: accessibility-statements/block-trailing-whitespace]
[fixture: accessibility-statements/block-trailing-tab]
[fixture: accessibility-statements/block-trailing-before-comment-line]
[fixture: accessibility-statements/block-trailing-before-directive-line]
[fixture: accessibility-statements/block-trailing-before-closed-directive]
[fixture: accessibility-statements/block-trailing-semicolon]
[fixture: accessibility-statements/block-trailing-text-on-brace-line]
[test: accessibility blocks: er no-break-space-at-line-ends]
[test: accessibility blocks: er line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: er line-separator-after-the-opening-brace]
[test: accessibility blocks: er whitespace-before-line-separators-kept]
[test: accessibility blocks: er whitespace-at-the-end-of-the-text]
[test: accessibility blocks: er run-before-a-directive-in-a-subgraph]
[test: accessibility blocks: er line joined by a comment line keeps its spaces]
[test: accessibility blocks: er line joined by a comment line before the brace]

`{` が、`accDescr` の行、コメント、ディレクティブの後の、
自分だけの行にあるとき、`{` は文より 1 段深く置きます。
括弧の間の行は `{` よりさらに 1 段深く置き、
閉じる `}` は `{` と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白) がこの形を与えます。
Prettier は、ブロックを閉じる行を、それを開く行の段に印字するからです。

[fixture: accessibility-statements/brace-on-a-later-line]
[fixture: accessibility-statements/brace-on-a-later-line-comment-only]
[fixture: accessibility-statements/brace-on-a-later-line-directive-only]
[fixture: accessibility-statements/brace-on-a-later-line-comment-inside-only]
[fixture: accessibility-statements/brace-on-the-next-line]
[fixture: accessibility-statements/brace-after-a-directive]

### コメント

コメント行、つまり行頭の `%%` は、周りの文と同じ段に置き、
テキストは書かれたまま残します。
この図にほかのコメントはありません（diagrams/er.md、コメント）。
コメントの本文の先頭の空白と中の空白の連なりは、書かれたまま保ちます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
それらを書かれたまま保つからです。
Prettier は `//    spaced   text` を書かれたまま印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。

[fixture: comments/kept] [fixture: comments/in-blocks]
[fixture: comments/last-in-body] [fixture: comments/text-kept]

ヘッダーより前のコメント行は 1 桁目に置きます。
ヘッダーより前の行は、書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。

[fixture: comments/before-header]

テキストの末尾のコメント行は、行に単独で置き、改行を足します。
足す改行は、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの末尾に与える改行 1 つです。
Prettier は、ファイルを改行 1 つで終えます。

[fixture: comments/after-last-statement-without-line-break]
[fixture: comments/after-header-without-line-break]

入力
([comments/in-blocks-input.mmd](../tests/fixtures/er/comments/in-blocks-input.mmd)):

```mmd
erDiagram
A {
%% c1
int a
      %% c2
}
subgraph S
%% c3
B
%% c4
end
```

出力
([comments/in-blocks-output.mmd](../tests/fixtures/er/comments/in-blocks-output.mmd)):

```mmd
erDiagram
  A {
    %% c1
    int a
    %% c2
  }
  subgraph S
    %% c3
    B
    %% c4
  end
```

入力
([comments/last-in-body-input.mmd](../tests/fixtures/er/comments/last-in-body-input.mmd)):

```mmd
erDiagram
A
%% c1

%% c2
```

出力
([comments/last-in-body-output.mmd](../tests/fixtures/er/comments/last-in-body-output.mmd)):

```mmd
erDiagram
  A
  %% c1

  %% c2
```

### ディレクティブ

行に単独で置かれたディレクティブは、周りの文と同じ段に置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、ブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
同じ印字行の中では、flowchart と同じく、
隙間をディレクティブがないものとして印字し、空白がある隙間では、
ディレクティブの両側に空白 1 つずつを置きます。
ほかの規則が配置を書かれたまま残す所は別です。
閉じていないディレクティブ（次の段落で挙げます）と、
コメント領域が結ぶ行（[複数行の文](#複数行の文)を参照）です。
U+2028 や U+2029 を含む隙間は、後述のとおり、空白 1 つを加えるか、
空白を加えないか、改行を印字するか、書かれたまま残します。
関係では、その文字の前に空白もタブもないとき、その文字は残り、
ディレクティブの両側に空白 1 つずつを置きます。
その文字の前にあるのが、ほかの空白文字（ノーブレークスペース、U+1680、
U+2000 から U+200A、U+202F、U+205F、U+3000、U+FEFF）でも同じです。
mermaid.js は、
そこにある垂直タブとフォームフィードを拒否します（`invalid` の単位です。
[単位と文脈](../../spec/docs/diagrams/er.ja.md#単位と文脈)を参照）。
その文字の前に空白かタブがあるときは、隙間を書かれたまま残します。
属性の `int`、U+2029、`%%{x}%%`、空白、`a` は、`int`、U+2029、空白、`%%{x}%%`、
空白、`a` に印字します。
属性では、その文字の前に空白、タブ、垂直タブ、フォームフィード、
ノーブレークスペースのどれかがあるとき、隙間を書かれたまま残し、
ほかの空白文字があるときは、関係と同じに印字します。
関係のラベルでは、
テキストのすぐ後ろの U+2028 や U+2029 の後ろにディレクティブがあり、
その後ろにテキストが続くとき、ディレクティブは独立した行へ移り、
そのテキストは次の行に立ちます。
U+2028 や U+2029 は、その前の行を終えます。
`A ||--o{ B : y`、U+2028、`%%{x}%% z` は、
`%%{x}%%` と `z` がそれぞれ独立した行になります。
U+2028 や U+2029 の前に空白かタブがあるときは、その文字が自分の行を始めます。
`B : y`、空白、U+2028、`z` は、U+2028 と `z` が 2 行目になり、`B : y`、空白、
U+2028、`%%{x}%%`、`z` は、U+2028 だけが 2 行目、`%%{x}%%` が 3 行目、
`z` が 4 行目になります。
U+2028 や U+2029 の後ろにディレクティブとコメントしか続かないときは、
行を書かれたままにします。
文のほかの場所でも、U+2028 や U+2029 の前に空白がなく、
ディレクティブの後に空白が続くときは、4 つの形に印字します。
4 つ目は規則 2 が与えます。
エンティティと属性の `{` の間、`style`、`classDef`、
`class` の文の名前とその後ろの間、関係の名前とコロンの間、
属性の名前とキーやコメントの間では、その文字は残り、
ディレクティブの両側に空白 1 つずつを置きます。
関係と同じです。
エンティティとそのエイリアスの間、エンティティとその CSS クラスの間、
サブグラフの名前とその題の間では、その文字は残り、
ディレクティブの後ろの空白は除き、ディレクティブは後ろの単位に接します。
1 行にある 2 つのエンティティの間、CSS クラスのコロンの後ろ、
`title` とそのテキストの間、関係のコロンとラベルの間では、その文字が行を終え、
ディレクティブとその後ろのテキストは、次の 2 行に置きます。
4 つ目の形は、`direction` の後ろ、`accTitle` のコロンの後ろ、
`style` や `classDef` の文のキーワードの後ろで、隙間を書かれたままにします。
この形は規則 2 が与えます。
flowchart は、U+2028 や U+2029 を含む隙間を、これらの場所で、
書かれたまま残します（[flowchart](./flowchart.ja.md#ディレクティブ)）。
ほかの場所は、ここでは述べません。
サブグラフの名前とその題の間でその文字が残るのは、対象にする版のいくつかが、
文字を除いた行 `S%%{x}%%["t"]` を違う図に描くためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
これらのほかの形が U+2028 か U+2029、または行を書かれたまま残すのは、
固定した版の mermaid.js では、その文字の代わりに空白か改行を置くと、
描く図が変わるか拒否されるからです。
`classDef` の文の名前とその後ろの間では、その文字は名前の一部です。
代わりに空白を置くと、固定した版の mermaid.js では、
クラス `c` の entity が違って描かれます。

[fixture: directives/kept] [fixture: directives/before-header]
[fixture: directives/after-header-on-same-line]
[fixture: directives/after-header-touching-spaced]
[fixture: directives/whitespace-on-both-sides]
[fixture: directives/touching-one-side]
[fixture: directives/after-statement-at-end-of-line]
[fixture: directives/in-blocks]
[test: U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2029 and a directive in the gap between the type and the name of an ER attribute, spaces before the U+2029 and after the directive: the gap stays as written]
[test: U+2029 and a directive in the gap between the type and the name of an ER attribute, one space before the U+2029: the gap stays as written]
[test: U+2029 and a directive in the gap between the type and the name of an ER attribute, a tab before the U+2029: the gap stays as written]
[test: U+2028 and a directive in the gap between the type and the name of an ER attribute, spaces after the directive]
[test: U+2028 and a directive in the gap between the type and the name of an ER attribute, spaces before the U+2028 and after the directive: the gap stays as written]
[test: U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship, spaces after the directive]
[test: U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship, spaces before the U+2028 and after the directive: the gap stays as written]
[test: U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship, one space before the U+2028: the gap stays as written]
[test: a space before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+1680 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2000 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2001 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2002 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2003 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2004 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2005 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2006 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2007 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2008 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2009 before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+200A before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+202F before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+205F before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+FEFF before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: a space before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: a tab before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: a vertical tab before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: a form feed before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+1680 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2000 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2001 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2002 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2003 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2004 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2005 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2006 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2007 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2008 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+2009 before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+200A before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+202F before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+205F before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: U+FEFF before a U+2029 and a directive in the gap between the type and the name of an ER attribute]
[test: a space before a U+2028 and a directive in the label of an ER relationship, text after the directive]
[test: a tab before a U+2028 and a directive in the label of an ER relationship, text after the directive]
[test: a space before a U+2028 and text in the label of an ER relationship]
[test: U+2028 and a directive and a comment in the label of an ER relationship: the line stays as written]
[test: a vertical tab before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: a form feed before a U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship]
[test: U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship, a no-break space before the U+2028]
[test: U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship, U+3000 before the U+2028]
[test: U+2028 and a directive in the gap between an entity and the cardinality of an ER relationship, a tab before the U+2028: the gap stays as written]
[test: U+2029 and a directive in the gap between the type and the name of an ER attribute, a no-break space before the U+2029: the gap stays as written]
[test: U+2029 and a directive in the gap between the type and the name of an ER attribute, U+3000 before the U+2029]
[test: a flowchart keeps U+2028 and a directive in the gap between a node and an arrow as written]
[test: a class diagram keeps U+2028 and a directive in the gap between a class and an arrow as written]
[test: a state diagram keeps U+2028 and a directive in the gap between a state and an arrow as written]
[test: a sequence diagram keeps U+2028 and a directive in the gap between a participant and an arrow as written]
[test: U+2028 and a directive in the label of an ER relationship, after the text]
[test: U+2029 and a directive in the label of an ER relationship, after the text]
[test: U+2028 and a directive in the label of an ER relationship, before the text]
[test: U+2028 and a directive in the label of an ER relationship, with nothing after the directive: the line stays as written]
[corpus fixture: er/lex-vertical-tab] [corpus fixture: er/lex-form-feed]
[test: U+2028 and a directive in the gap between an entity and the opening brace of its attributes of an ER diagram: the directive has a space on each side]
[test: U+2029 and a directive in the gap between an entity and the opening brace of its attributes of an ER diagram: the directive has a space on each side]
[test: U+2028 and a directive in the gap between the name of a style statement and its styles of an ER diagram: the directive has a space on each side]
[test: U+2029 and a directive in the gap between the name of a style statement and its styles of an ER diagram: the directive has a space on each side]
[test: U+2028 and a directive in the gap between the name of a class definition and its styles of an ER diagram: the directive has a space on each side]
[test: U+2029 and a directive in the gap between the name of a class definition and its styles of an ER diagram: the directive has a space on each side]
[test: U+2028 and a directive in the gap between the name of a class statement and its class of an ER diagram: the directive has a space on each side]
[test: U+2029 and a directive in the gap between the name of a class statement and its class of an ER diagram: the directive has a space on each side]
[test: U+2028 and a directive in the gap between the name of a relationship and its colon of an ER diagram: the directive has a space on each side]
[test: U+2029 and a directive in the gap between the name of a relationship and its colon of an ER diagram: the directive has a space on each side]
[test: U+2028 and a directive in the gap between the name and the key of an attribute of an ER diagram: the directive has a space on each side]
[test: U+2029 and a directive in the gap between the name and the key of an attribute of an ER diagram: the directive has a space on each side]
[test: U+2028 and a directive in the gap between the name and the comment of an attribute of an ER diagram: the directive has a space on each side]
[test: U+2029 and a directive in the gap between the name and the comment of an attribute of an ER diagram: the directive has a space on each side]
[test: U+2028 and a directive in the gap between an entity and its alias of an ER diagram: the spaces after the directive are left out, and the directive touches the unit that follows it]
[test: U+2029 and a directive in the gap between an entity and its alias of an ER diagram: the spaces after the directive are left out, and the directive touches the unit that follows it]
[test: U+2028 and a directive in the gap between an entity and its CSS class of an ER diagram: the spaces after the directive are left out, and the directive touches the unit that follows it]
[test: U+2029 and a directive in the gap between an entity and its CSS class of an ER diagram: the spaces after the directive are left out, and the directive touches the unit that follows it]
[test: U+2028 and a directive in the gap between the name of a subgraph and its title of an ER diagram: the spaces after the directive are left out, and the directive touches the unit that follows it]
[test: U+2029 and a directive in the gap between the name of a subgraph and its title of an ER diagram: the spaces after the directive are left out, and the directive touches the unit that follows it]
[test: U+2028 and a directive in the gap between an entity and another entity on its line of an ER diagram: the character ends the line, and the directive and the text that follows stand on the next two lines]
[test: U+2029 and a directive in the gap between an entity and another entity on its line of an ER diagram: the character ends the line, and the directive and the text that follows stand on the next two lines]
[test: U+2028 and a directive in the gap between the colons of a CSS class and its name of an ER diagram: the character ends the line, and the directive and the text that follows stand on the next two lines]
[test: U+2029 and a directive in the gap between the colons of a CSS class and its name of an ER diagram: the character ends the line, and the directive and the text that follows stand on the next two lines]
[test: U+2028 and a directive in the gap between the keyword of a title and its text of an ER diagram: the character ends the line, and the directive and the text that follows stand on the next two lines]
[test: U+2029 and a directive in the gap between the keyword of a title and its text of an ER diagram: the character ends the line, and the directive and the text that follows stand on the next two lines]
[test: U+2028 and a directive in the gap between the colon of a relationship and its label of an ER diagram: the character ends the line, and the directive and the text that follows stand on the next two lines]
[test: U+2029 and a directive in the gap between the colon of a relationship and its label of an ER diagram: the character ends the line, and the directive and the text that follows stand on the next two lines]
[test: U+2028 and a directive in the gap between the keyword of a direction and its value of an ER diagram: the gap stays as written]
[test: U+2029 and a directive in the gap between the keyword of a direction and its value of an ER diagram: the gap stays as written]
[test: U+2028 and a directive in the gap between the colon of an accTitle and its text of an ER diagram: the gap stays as written]
[test: U+2029 and a directive in the gap between the colon of an accTitle and its text of an ER diagram: the gap stays as written]
[test: U+2028 and a directive in the gap between the keyword of a style statement and its name of an ER diagram: the gap stays as written]
[test: U+2029 and a directive in the gap between the keyword of a style statement and its name of an ER diagram: the gap stays as written]
[test: U+2028 and a directive in the gap between the keyword of a class definition and its name of an ER diagram: the gap stays as written]
[test: U+2029 and a directive in the gap between the keyword of a class definition and its name of an ER diagram: the gap stays as written]
[test: U+2029 and a directive with a space after it in the gap between the type and the name of an ER attribute]

閉じていないディレクティブは書かれたまま残します。
その行に乗るテキストも、その行がブロックを開かなければ、書かれたまま残します。
ただし、語の引数の後に取る行末の空白は落とします。
語の文字で始まる引数は、次の行にあってもその語で終わり、
ディレクティブはその後ろの空白を改行ごと取り込みます。
そのため、その後ろのテキストはディレクティブの行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`A`、`%%{x`、`B`、`C` は、実体 `A` と `C` になります。
`%%{init: {` のようにそれ以外の引数は、次の U+2028 か U+2029 まで続き、
ディレクティブはその文字を空白として取り込むので、
その後ろのテキストはディレクティブの行に乗ります。
それがなければ、引数はテキストの終わりまで続き、
ディレクティブはテキストの残りを取り込みます。
U+2028 か U+2029 が切るディレクティブは例外で、
その前の空白と行末の空白は
[改行かセミコロンを含むディレクティブ](./compatibility.ja.md#改行かセミコロンを含むディレクティブ)
のとおりに印字します。

[fixture: directives/unclosed-at-end-of-text-kept]
[fixture: directives/unclosed-after-statement-kept]
[fixture: directives/unclosed-takes-the-next-word]
[test: ER: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: ER: U+2029 after the free-text argument of a directive that is not closed, before two lines]

元は同じ行にあった単位を別の行へ分けるときは、
間の directive を次の単位に付けます。
右側の接触・分離は保ち、左側の接触は切れます。
ただし、元は同じ行で、ヘッダーか文と次の文の間にある閉じたディレクティブは、
独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
文の後の閉じていないディレクティブは、配置を書かれたまま残します。

[fixture: er/directives/whitespace-on-both-sides]

入力
([directives/kept-input.mmd](../tests/fixtures/er/directives/kept-input.mmd)):

```mmd
erDiagram
%%{init: {'theme': 'dark'}}%%
A
    %%{wrap}%%
B
```

出力
([directives/kept-output.mmd](../tests/fixtures/er/directives/kept-output.mmd)):

```mmd
erDiagram
  %%{init: {'theme': 'dark'}}%%
  A
  %%{wrap}%%
  B
```

入力
([directives/touching-one-side-input.mmd](../tests/fixtures/er/directives/touching-one-side-input.mmd)):

```mmd
erDiagram
A %%{init: {}}%%||--o{ B : x
A||--o{ %%{init: {}}%%B : y
```

出力
([directives/touching-one-side-output.mmd](../tests/fixtures/er/directives/touching-one-side-output.mmd)):

```mmd
erDiagram
  A %%{init: {}}%% ||--o{ B : x
  A ||--o{ %%{init: {}}%% B : y
```

入力
([directives/whitespace-on-both-sides-input.mmd](../tests/fixtures/er/directives/whitespace-on-both-sides-input.mmd)):

```mmd
erDiagram
A   %%{init: {}}%%    ||--o{ B : x
C  %%{init: {}}%%  D
```

出力
([directives/whitespace-on-both-sides-output.mmd](../tests/fixtures/er/directives/whitespace-on-both-sides-output.mmd)):

```mmd
erDiagram
  A %%{init: {}}%% ||--o{ B : x
  C
  %%{init: {}}%%
  D
```

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`style CUSTOMER fill:#F9F,stroke:#ABCDEF` は
`style CUSTOMER fill: #f9f, stroke: #abcdef` と印字します。
ER 図の `style`、`classDef` 文のスタイルの色が対象です。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
ほかの何でもありえない所だけが色だからです。
詳しくは [同じに描かれる色](./compatibility.ja.md#同じに描かれる色)
を参照してください。
そこでは、小文字の例を数え、Prettier が同じに印字するテキストを挙げています。

[fixture: colors/colors-in-lower-case]
[fixture: colors/words-that-are-not-colors-as-written]

設定のセレクターが、色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/colors-kept-where-css-reads-fill]

色の後ろに空白を挟んで文字が続く場合は、書かれたまま残します。
`style A fill:#F9F ab` は `style A fill: #F9F ab` と印字します。
mermaid.js は ER 図のスタイルを空白なしで読むので、
色は `#F9Fab` という語の一部になり、色ではないからです。
`style A fill:#F9F ;`、改行、`ab` も、
行の規則が無視する `;` の次の行まで文が続くので、書かれたまま残します。

[fixture: colors/color-words-as-read]
[fixture: colors/color-word-over-ignored-semicolon]

mermaid.js の描画は ER 図の各スタイルから、
改行しない空白や U+3000 など JavaScript が切り落とす空白を落とすので、
色は効きます。
そのため、色と `,` の間やスタイルの終わりまでの間が、そのような文字だけなら、
色は小文字になります。
`style A fill:#F9F` に改行しない空白が続く文は、
`style A fill: #f9f` とその空白を印字します。
そのような文字の後ろにテキストが続くときは、文字はスタイルの中にあるので、
色は書かれたまま残します。

[test: ER the color before a no-break space at the end of a style is printed in lower case]
[test: ER the color before a U+3000 and a comma is printed in lower case]
[test: ER a color before a no-break space and more text stays as written]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/er/colors/colors-in-lower-case-input.mmd)):

```mmd
erDiagram
CUSTOMER ||--o{ ORDER : places
style CUSTOMER fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
classDef c fill:#DEADBE,stroke:#ABCDEF
class ORDER c
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/er/colors/colors-in-lower-case-output.mmd)):

```mmd
erDiagram
  CUSTOMER ||--o{ ORDER : places
  style CUSTOMER fill: #f9f, stroke: #abcdef, color: #c0ffee
  classDef c fill: #deadbe, stroke: #abcdef
  class ORDER c
```

入力
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/er/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
erDiagram
CUSTOMER
style CUSTOMER fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:#ABC-x,stroke:x#ABC
```

出力
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/er/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
erDiagram
  CUSTOMER
  style CUSTOMER fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: #ABC-x, stroke: x#ABC
```

### フロントマター YAML

`---` の行の間の YAML は Prettier の YAML 整形で整形するので、
その中の印はどれも、Prettier がその横に印字する空白を持ちます。
詳しくは [規則 1](./printed-form.ja.md#1-記号の横の空白) を参照してください。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。

[fixture: frontmatter-yaml/formatted]
[fixture: frontmatter-yaml/config-formatted]
[fixture: frontmatter-yaml/closing-delimiter-whitespace]

Prettier が読めない YAML、整形後の YAML の行が `---` の行になる場合、および、
`<` の後に文字、数字、`_` が続く YAML は、書かれたまま残します。
二重引用符を一重引用符に変えた形は、対象にするどの版も拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: frontmatter-yaml/malformed-kept]
[fixture: frontmatter-yaml/indented-delimiters]
[fixture: frontmatter-yaml/delimiter-line-kept]
[fixture: frontmatter-yaml/html-tag-kept]
[fixture: frontmatter-yaml/less-than-before-other-formatted]

フロントマターとヘッダーの間のコメント行は、
ヘッダーより前のコメント行と同じく 1
桁目に置いて残します（[コメント](#コメント)を参照）。

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/er/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
---
erDiagram
A
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/er/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
---
erDiagram
  A
```

入力
([frontmatter-yaml/delimiter-line-kept-input.mmd](../tests/fixtures/er/frontmatter-yaml/delimiter-line-kept-input.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: x
---
erDiagram
A
```

出力
([frontmatter-yaml/delimiter-line-kept-output.mmd](../tests/fixtures/er/frontmatter-yaml/delimiter-line-kept-output.mmd)):

```mmd
---
%YAML 1.2
--- !!map
title: x
---
erDiagram
  A
```

### 複数行の値

引用符で書かれた役割、属性のコメント、バッククォートの語は、
複数行に書かれていれば、値の一部なので、
中の改行と空白も含めて書かれたまま残します。
役割の中の改行は、書かれたまま残します。
数える版の一部では、2 行に書いた役割は 2 行に描かれ、
図の大きさとアクセシブルな名前が、
改行の場所に空白 1 つを置いた役割（1 行に描かれます）と違うからです。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を見てください。

[fixture: multi-line-values/role-string-kept]
[fixture: multi-line-values/attribute-strings-kept]
[corpus fixture: er/lex-role-string-line-feed]
[corpus fixture: er/lex-comment-line-feed]

そのような文字列の中のコメント行は文字列の一部で、文字列は書かれたまま残します。

[fixture: multi-line-values/comment-line-inside-string-kept]
[corpus fixture: er/tokens-comment-line-in-role-string]

`accDescr` ブロックの行は、
[アクセシビリティの文](#アクセシビリティの文) の字下げと文脈の保護に従います。

[fixture: multi-line-values/description-block-lines-kept]

入力
([multi-line-values/role-string-kept-input.mmd](../tests/fixtures/er/multi-line-values/role-string-kept-input.mmd)):

```mmd
erDiagram
A ||--o{ B : "line one
   line two"
C
```

出力
([multi-line-values/role-string-kept-output.mmd](../tests/fixtures/er/multi-line-values/role-string-kept-output.mmd)):

```mmd
erDiagram
  A ||--o{ B : "line one
   line two"
  C
```

入力
([multi-line-values/attribute-strings-kept-input.mmd](../tests/fixtures/er/multi-line-values/attribute-strings-kept-input.mmd)):

```mmd
erDiagram
A {
int a "line one
   line two"
`x
  y` b
}
```

出力
([multi-line-values/attribute-strings-kept-output.mmd](../tests/fixtures/er/multi-line-values/attribute-strings-kept-output.mmd)):

```mmd
erDiagram
  A {
    int a "line one
   line two"
    `x
  y` b
  }
```

### スタイル文の末尾のセミコロン

`classDef` または `style` 文の行末の `;` は、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
が無視するときに削除します。
`:` と後の `#` の間に空白がない形です。
[flowchart](./flowchart.ja.md#セミコロン) と
[swimlane](./flowchart.ja.md#セミコロン) も文の終端を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
この終端を削除しても Db は変わらず、スタイルが複数でも同じです。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

その行は、スタイルの空白を含め、その `;` がない行として整形します。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

文の前後の空行とコメント行は、通常の配置に従います。
詳しくは[空行](#空行)と[コメント](#コメント)を参照してください。

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]

削除する `;` が最後のスタイルより後の行にある場合、その間のコメント行は、
文の後に残します。

[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon]
[fixture:
semicolons-at-the-end-of-a-style-statement/class-def-comment-line-before-semicolon]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-lines-before-semicolon]
[fixture:
semicolons-at-the-end-of-a-style-statement/empty-lines-around-a-comment-line-before-semicolon]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon-at-end-of-text]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon-in-subgraph]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon-after-a-semicolon-on-the-line]
[test: ER: keeps U+2029 at the end of a comment line before the `;` that a style statement drops]

最後のスタイルとその `;` の間に、ディレクティブとコメント行の両方がある場合は、
その間の内容と `;` を書かれたまま残します。
文はスタイルも書かれたまま残します。

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-before-a-comment-line-before-semicolon-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-a-directive-before-semicolon-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/touching-directive-and-comment-line-before-semicolon-kept]

空の説明ブロックも通常の配置に従い、スタイルの終端は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

文に `#` がない場合は、文を終える `;` の単位も、直前の空白と一緒に削除します。
ただし、最後のスタイルに接するほかの空白（たとえばノーブレークスペース）は、
`;` が終えない文と同じく残します。
[flowchart](./flowchart.ja.md#セミコロン) と
[swimlane](./flowchart.ja.md#セミコロン) も文の終端を削除するので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: semicolons-at-the-end-of-a-style-statement/unit-terminators]
[test: ER: keeps a no-break space that touches the last style before the dropped `;`]
[test: ER: keeps U+3000 that touches the last style before the dropped `;`]
[test: ER: drops a no-break space after a space before the dropped `;`]

最後のスタイルとその単位の間のディレクティブが、
スタイルと互いに接しているときは、ディレクティブはそのまま残し、
`;` を落とします。
スタイルはほかと同じように印字します。
`style A fill:blue%%{init: {}}%%;` は、
`style A fill: blue%%{init: {}}%%` になります。
[flowchart](./flowchart.ja.md#セミコロン) もこの終端を落とします。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-touching-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-whitespace-before-unit]

そのディレクティブのうち最後のものに、`;` の手前で、
ノーブレークスペースや U+2028 のような、
空白とタブと改行以外の空白が接するときは、`;` をその空白とともに残します。
その空白が U+2028 か U+2029 のときは、スタイルも書かれたまま残します。

[test: ER: keeps a no-break space after a directive and the `;` of a style]
[test: ER: keeps U+2028 after a directive and the `;` of a style on the same line]

削除する `;` が後の行にある場合、
そのディレクティブのうち最後のものから `;` までの空白と改行は、
`;` と一緒に削除します。
行末に残すと、次の行がスタイルの一部になるためです。

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/class-def-directive-then-line-break-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/two-directives-then-line-break-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/multi-line-directive-then-line-break-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-empty-lines-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-holding-a-semicolon-then-empty-line-before-unit]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit-and-comment-line]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit-and-directive-line]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit-at-end-of-text]
[fixture:
semicolons-at-the-end-of-a-style-statement/directive-then-line-break-before-unit-in-subgraph]
[test: ER: drops U+2028 after a directive with the `;` on a later
line]

そのディレクティブのどれかの前に空白があるときは、
その間の内容と `;` を書かれたまま残します。
`;` がないと、mermaid.js はその空白をスタイルの一部として読みます。
対象にする版の一部は、別の図を描きます。
詳しくは次の節を参照してください。
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)

[fixture:
semicolons-at-the-end-of-a-style-statement/directive-after-whitespace-before-unit-kept]

`#` があって行の規則が適用されない場合は、`;` を残します。
`#f00;` は実体参照なので、終端を削除すると図が変わるためです。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-outside-line-rule-kept]
[fixture:
semicolons-at-the-end-of-a-style-statement/comment-line-before-semicolon-after-a-hex-color-kept]

同じ行でセミコロンの後にディレクティブが続く場合は、`;` に接していても、
`;` を保ちます。
ディレクティブの前に空白があると、ディレクティブの後の改行は、
最後の style の末尾に空白があるときと同じく、style の続きになります。
詳しくは [スタイルとクラス](#スタイルとクラス) を参照してください。
次の行は書かれた桁に残り、その行の中身は最後の style に属します。
そのため `classDef c fill:#f00; %%{init: {}}%%` の次の `B` は、
実体ではなく色 `#f00B` の最後の桁で、色のほかの桁と同じく `b` と印字します。
詳しくは [同じに描かれる色](./compatibility.ja.md#同じに描かれる色)
を参照してください。

[fixture: semicolons-at-the-end-of-a-style-statement/trailing-items-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/touching-directive-kept]
[corpus fixture: er/lex-classdef-ignored-semicolon-then-text]
[corpus fixture: er/tokens-closed-directive-end-of-classdef-line]

無視される `;` が別の `;` の隣にある場合は、残します。
`;` を外した `classDef c fill: #f00` と `style A fill: #f00` は、
`classDef c fill:#f00;;` と `style A fill:#f00;;`
とは違う図になるからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: semicolons-at-the-end-of-a-style-statement/adjacent-semicolons-kept]

`;` だけが `direction` とその値を 1 つの方向の行にしないでいる所でも、
`;` を残します。
`;` の前の文字が `direction` で終わり (間に空行、コメント行、
ディレクティブがあっても同じです)、後の行に `TB`、`BT`、`RL`、`LR` が続く形で、
どれも大文字小文字を区別しません。
mermaid.js は `style A x:y,:direction;`、改行、
`LR` を style と次の文として読み、`;` がないと方向の指定として読んで、
スタイルが失われます。
`direction` より前にあって印字に残る U+2028 や U+2029 は、
その文の前のほうの行にあっても、方向の行が届く範囲をそこで切ります。
そのため、書かれたとおりに印字する行を除き、そこでは `;` を削除します。
`,` の直後の空白にあり、後にコメントもディレクティブも続かないその文字は、
スタイルの空白の整形が落とすので、数えません。
最初のスタイルの前の空白にある文字も、
その空白にコメントもディレクティブもなければ、同じく落とすので、数えません。
ディレクティブやコメントの中の文字も、mermaid.js が行を読む前に取り除くので、
数えません。
コメントやディレクティブのそばで印字に残る文の改行も、その範囲をそこで切ります。
改行の後の行は style のコンテキストのまま続き、
mermaid.js はそこで方向の行を読まないからです。
`style A x:y,`、空白、改行、コメントの行、`:direction;`、改行、`LR` は、
`;` を削除して印字します。

[fixture: semicolons-at-the-end-of-a-style-statement/semicolon-on-a-later-line-between-direction-and-value-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/class-def-semicolon-on-a-later-line-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/semicolon-after-empty-lines-between-direction-and-value-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/semicolon-after-a-comment-line-between-direction-and-value-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/semicolon-after-a-directive-line-between-direction-and-value-kept]
[fixture: semicolons-at-the-end-of-a-style-statement/semicolon-on-a-later-line-without-a-direction-value-dropped]
[test: ER: keeps the `;` of a style between a direction and its value]
[test: ER: keeps the `;` of a style before a lower case direction value]
[test: ER: keeps the `;` of a style that ends with direction after U+2028 after a `,`]
[test: ER: keeps the `;` of a classDef with U+2028 between the direction and the `;`]
[test: ER: keeps the `;` of a style with a space before it between a direction and its value]
[test: ER: keeps the `;` of a style with a directive before it between a direction and its value]
[test: ER: keeps the `;` of a style before empty lines and a direction value]
[test: ER: keeps the `;` of a style before a comment line and a direction value]
[test: ER: drops the `;` of a style where U+2028 inside a style stops the direction line]
[test: ER: drops the `;` of a style where no direction value follows]
[test: ER: keeps the `;` of a style whose directive holds U+2028]
[test: ER: drops the `;` of a style where U+2028 and a directive after a `,` stay]
[test: ER: drops the `;` of a style where U+2029 and a directive after a `,` stay]
[test: ER: drops the `;` of a classDef where U+2028 and a directive after a `,` stay]
[test: ER: drops the `;` of a style where U+2028 and a directive stay on the line of the `;`]
[test: ER: drops the `;` of a style where U+2028 after a directive stays]
[test: ER: keeps the `;` of a style where the statement before it holds U+2028]
[test: ER: drops the `;` of a style where a comment line keeps the line break before the direction]
[test: ER: drops the `;` of a style where a comment line that ends with U+2028 keeps the line break]
[test: ER: drops the `;` of a classDef where a comment line keeps the line break before the direction]
[test: ER: drops the `;` of a style where a directive line keeps the line break before the direction]
[test: ER: keeps the `;` of a style after U+2028 on a line printed as written]
[test: ER: keeps the `;` of a style with U+2028 before the first style]
[test: ER: keeps the `;` of a classDef with U+2028 before the first style]
[test: ER: keeps the `;` of a style with U+2028 after style]
[test: ER: keeps the `;` of a style with U+2028 before the first style on a line that a quoted `;` keeps together]
[test: ER: drops the `;` of a style where a directive before U+2028 before the first style stays]

閉じていないディレクティブの後の `;` は、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。
`;` を除くと、ディレクティブの前の文が取るものは、
次の 3 つのどれかで変わります。
`%%{wrap foo;` のように語を引数とするときは、次の行が文に乗ります。
`%%{wrap;` のように名前の後に語がなく、空白の後に語の文字が続くときは、
次の語の後に続くものが文に乗ります。
テキストの終わりでは、文の終わりにある値（タイトル、説明、`style`）が、
`;` なしでディレクティブのところで終わります。
次の形では、`;` を除いた文章は、対象にする版の一部で違って描かれるか、
拒否されます（10.9.8 は両方の形を拒否します）。
版は、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
の表にあります。

- `style A fill:red %%{wrap foo;` と `classDef c fill:red %%{wrap foo;`。
  いずれも、文のある行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-before-line-kept]

- テキストの末尾の `style A fill:red %%{wrap foo;` と
  `classDef c fill:red %%{wrap foo;`。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-style-at-end-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-class-def-at-end-kept]

- `style A fill:red%%{wrap foo;`、`style A fill:#f00%%{wrap foo;`、
  `classDef c fill:red%%{wrap foo;`、`classDef c fill:#f00%%{wrap foo;`。
  いずれも、ディレクティブの前に空白を置かない形で、文のある行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-argument-before-line-kept]

- `style A fill:red%%{wrap;` は、`B` と `C` の 2 行の前と、
  `B ||--|| A : r` の行の前にある形です。
  `classDef c fill:red%%{wrap;` は、`B ||--|| A : r` の行の前にある形と、
  `class A c` の後の `B` と `C` の 2 行の前にある形です。
  いずれも、ディレクティブの前に空白を置かない形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-no-argument-style-before-text-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-no-argument-style-before-words-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-no-argument-class-def-before-words-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-touching-no-argument-attached-class-def-before-text-kept]

次の形でも、閉じていないディレクティブの後の `;` は書かれたとおりに印字します。
どの形も、`;` があってもなくても、ディレクティブが同じテキストを取ります。
`B` の行の前の `classDef c fill:#f00%%{wrap;` の形です。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]

U+2028 と U+2029 の前の `;` も、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。

[test: style semicolons: er before U+2028]
[test: style semicolons: er before U+2029]

文と無視される終端の間にある閉じたディレクティブは残し、`;` は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

出力
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/er/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
erDiagram
  A
  classDef c fill: #f00
  style A fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style A fill: #0f0, stroke: #00f
```

mermaid.js はコメント行を、
`^` が U+2028 や U+2029 の後ろにも合うパターンで取り除きます。
そのパターンの `\s*` は、行の終わりまでの空白も行といっしょに取ります。
詳しくは、
仕様の [style の文脈](../../spec/docs/diagrams/er.ja.md#style-の文脈)
を参照してください。
そのため、U+2028 または U+2029 の後ろにある、
`classDef` や `style` の文を終わらせる `;` の行にコメント行が続くときは、
`;` は終端以上のものです。
`;` がないと、コメント行と改行と、文字から `;` までの空白がなくなり、
スタイルがその後ろのテキストへ続くからです。
そのため、`;` は、その文字と後ろの空白といっしょに削除します。
`style A fill:red`、U+2028、`;`、改行、`%% c`、改行、`x` は、
`style A fill: red`、改行、`%% c`、改行、`x` と印字します。
U+2028 や U+2029 の前に空白があるときも、
後ろにほかの空白（たとえばノーブレークスペース）があるときも同じです。
`classDef` と、属性のない実体だけを名指す `style` では、
それらがなくても SVG は同じです。
詳しくは、
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照してください。

したがって、`;` を削除するときは、その前の U+2028 や U+2029 もいっしょに削除し、
間にそのほかの空白があるときも同じで、どちらもない文として印字します。
`style A fill:red`、U+2028、`;` は、後ろに文、コメント行、
テキストの終わりのどれが続いても、`style A fill: red` と印字します。
引用符で囲んだ名前の中の `;` のように、
`;` が行の文をまとめて残すときも同じです。

`;` とコメント行の間の指令の行は、コメント行とともに取り除かれるので、
何も変えません。
コメントの中のものも含めて、
閉じていないディレクティブを終わらせている U+2028 や U+2029 は残し、
`;` も残します。
mermaid.js は何かを読む前にディレクティブを取り除くので、その文字がないと、
そうしたディレクティブは先まで続きます。

例外は、属性のある実体を名指す `style` で、文字と `;` の間に、空白、タブ、
垂直タブ、改ページ以外の空白（たとえばノーブレークスペース）がある場合です。
SVG は実体の箱を囲むグループの style 属性にそれを持つので、文字と空白は残し、
コメント行が続くときは `;` も残します。

[test: ER: keeps U+2028 and a no-break space with the `;` of a style of an entity with attributes]
[test: ER: keeps U+2028 and a no-break space of a style of an entity with attributes whose `;` it drops]
[test: ER: a U+2028 that ends such a directive in a comment, before a dropped terminator]
[test: ER: drops U+2028 with the `;` of a style on a line that a quoted `;` keeps together]
[test: ER: drops U+2029 with the `;` of a classDef whose style holds another U+2028]
[test: ER: drops U+2028 with the `;` of a classDef with a directive inside its style]
[test: ER: drops U+2028 with the `;` before an empty line that follows the comment line]
[test: ER: drops U+2029 with the `;` on a kept line without a comment line]
[test: ER: drops U+2029 with the `;` on a kept line before a comment line at the end of the text]
[test: ER: prints a space for U+2028 after classDef on a kept line whose `;` it drops]
[test: ER: prints a space for U+2028 after classDef on a kept line whose `;` it drops with U+2029]
[test: ER: drops U+2029 at the end of a style without `;` on a line that a quoted `;` keeps together]
[test: ER: drops U+2029 at the end of a style before a comment line on a kept line]
[test: ER: drops U+2028 at the end of a classDef before a comment line on a kept line]
[test: ER: drops U+2029 at the end of a style before an empty line and a comment line on a kept line]
[fixture: semicolons-at-the-end-of-a-style-statement/comment-and-directive-controls]
[test: ER direct comments] [test: ER two comment lines]
[test: ER empty lines before comments] [test: ER directives on comment lines]
[test: ER directives before comments on the same line]
[test: ER indented comments] [test: ER indented following statements]
[test: ER tab and whitespace-only line before a comment]
[test: ER style comment at EOF control]
[test: ER classDef comment at EOF control]
[test: ER directive lines, direct statements, NBSP controls]
[test: ER directive lines before a comment line]
[test: ER directive line then a statement after a style terminator]
[test: ER an unclosed directive line before a comment line]
[test: flowchart directive line before a comment line]
[test: ER whitespace before the character goes with the terminator]
[test: ER the terminator is dropped with whitespace other than spaces and tabs after the character]
[test: ER a terminator after whitespace that is no space or tab is dropped before a comment line at the end of the text]
[test: ER a terminator after spaces and tabs is dropped before a comment line at the end of the text]
[test: ER a vertical tab after U+2028 is no text of the style before a comment line at the end of the text]
[test: ER a form feed after U+2028 is no text of the classDef before a comment line at the end of the text]
[test: ER a vertical tab and a form feed after U+2028 go with the terminator before a comment line and a statement]
[test: ER a style terminator after U+2028 or U+2029 is dropped with the character before a statement and at the end of the text]

ほかの行では、`;` が style を終えないときも同じです。
style を終える U+2028 か U+2029 は、その後ろから行末までの空白、タブ、垂直タブ、
改ページとともに落とし、`style A fill:red`、U+2028、
改行は `style A fill: red` と印字します。
行が文字の後にまだ何かを持つとき、またはテキストがコメント行以外で続くときは、
文字の後に行が持つもの、行の後に続くものによって、出力が決まります。
表は、テキストがそこで終わるかコメント行で終わる場合（E）と、
文が続くかディレクティブの行で終わる場合（S）の出力です。
Eは、文が続かず、空行でない最後の行がコメント行で、
コメント行の前にディレクティブの行や空行があってもよい場合です。
Sは、文や、テキストを終えるディレクティブの行の前に、コメント行、
ディレクティブの行、空行があってもよい場合です。
「落とす」は、文字、2 つ目の文字、その後の空白を除くことです。
文字が残り、その後ろから行の続きまでに空白があるときは、
その空白を空白 1 つで印字します。
文字の後に同じ行でコメントやディレクティブが続くときは、行の後に何が続いても、
文字とその後ろにあるものを書かれたまま残し、
各スタイルの中の空白もそのままにします。
ただし、コメント行が行をつなぐときは、[属性の空白](#属性の空白)のとおりです。
キーワード、名前、スタイルの間の空白とタブの連なりは、空白 1 つで印字します。
ただし、S で、文字の後に同じ行でコメントが続くとき、
または文やディレクティブの行の前にコメント行があるときは、行を書かれたままにし、
連なりもそのままにします（[複数行の文](#複数行の文)を参照）。
この場合も、[属性の空白](#属性の空白)が空けるスタイルは空けます。

例外は、`classDef` の文と、属性を持たないエンティティだけを指す `style` の文で、
文字が 1 つで、その後ろがコメントとコメント行と空行だけの場合です。
このときは文字を落とし、コメントを次の行に置きます。
`style A fill:#F00`、U+2028、`%% c` は、`style A fill: #f00` と、
次の行の `%% c` に印字します。
理由は
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
と同じで、そこでは文字の有無で mermaid.js の描く SVG が変わりません。

[test: the last color of a style before a comment line after U+2028 at the end of the text, with the U+2028 dropped]
[test: ER a style that no semicolon ends drops U+2029 before a comment and a comment line]
[test: ER a style that no semicolon ends drops the U+2028 before two spaces and a comment that ends the text]
[test: ER a style that no semicolon ends drops the U+2028 before a tab and a comment that ends the text]
[test: ER a style of an entity without attributes beside one with attributes drops the U+2028 before a comment at the end of the text]
[test: ER a style of an entity with an empty attribute block drops the U+2028 before a comment at the end of the text]
[test: ER a style of an entity with attributes keeps the U+2028 before a comment at the end of the text]
[test: ER a style of a quoted entity with attributes keeps the U+2028 before a comment at the end of the text]
[test: ER a style that lists an entity with attributes keeps the U+2028 before a comment at the end of the text]
[test: ER a classDef of an entity with attributes drops the U+2028 before a comment at the end of the text]
[test: ER a style that no semicolon ends drops the U+2028 before a comment and an empty line at the end of the text]

| 行で文字の後にあるもの              | E: テキストが終わる、またはコメント行で終わる                | S: 文が続く、またはディレクティブの行で終わる                                                              |
| ----------------------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| 何もない                            | 落とす                                                       | 落とす。文字の後に空白があって文が続くとき、文やディレクティブの行の前にコメント行があるときは書かれたまま |
| ノーブレークスペース                | テキストが終わるときは書かれたまま、コメント行の前では落とす | 書かれたまま                                                                                               |
| コメント、文字 1 つ                 | 文字を残すか落とす（表の前の段落）                           | 書かれたまま                                                                                               |
| コメント、文字 2 つ                 | 書かれたまま                                                 | 書かれたまま                                                                                               |
| 文字に接するディレクティブ          | 落とすか書かれたまま（下記）                                 | 落とすか書かれたまま（下記）                                                                               |
| 空白の後のディレクティブ、文字 1 つ | 文字を残す                                                   | 書かれたまま                                                                                               |
| 空白の後のディレクティブ、文字 2 つ | 書かれたまま                                                 | 書かれたまま                                                                                               |
| ディレクティブとコメント、文字 1 つ | 文字を残す                                                   | 書かれたまま                                                                                               |
| ディレクティブとコメント、文字 2 つ | 書かれたまま                                                 | 書かれたまま                                                                                               |

書かれたまま残す行は、文字も空白もそのままにします。
style が `;` を含む行も、書かれたまま残します。
それは U+2028 や U+2029 が終える行です。
改行かコメント領域がつなぐ文の色と連なりは、
[属性の空白](#属性の空白)と[複数行の文](#複数行の文)のとおりに印字します。
文字を落とすと mermaid.js の読む値が変わるおそれのあるときも、行を残します。
文字の後に同じ行でコメントかディレクティブが続くときも、
例外を除いて行を残します。
mermaid.js は、その文字を style のテキストに残します。
属性を持つエンティティへの `style` では、
コメントとディレクティブのどちらが続く場合も、描く SVG が、
その文字をエンティティの箱を囲むグループの style 属性に持ちます。
ディレクティブが続く場合、図の画素は同じですが、
SVG は同じではありません（書かれた形は `style="fill:red\u2028"`、
文字のない形は `style="fill:red"` です。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
整形が変えてはならないのは SVG です（AGENTS.md の項目 4、
[印字する形の決め方](./printed-form.ja.md)を参照）。
そのため、そこでは、コメントやディレクティブが後に続く文字は style に残ります。
2 つ目の文字と、その間の空白も残り、コメントやディレクティブは同じ行に残ります。
属性を持たないエンティティへの `style` と `classDef` では、
style と閉じたディレクティブ 1 つの間に、この文字 1 つか、
続けて並んだこの文字だけがあり、そのディレクティブが行を終え、
後にコメントがなければ、文字を落とします。
mermaid.js はディレクティブを取り除くので、
文字があってもなくても style は改行の直前で終わり、SVG は同じです。
エディターは文字を何もないようにも改行のようにも表示するので、
そこで読み手に見えるものは mermaid.js の読むものと違うことがあります。
そのため、
[どの決まりも形を決めない所](./printed-form.ja.md#4-どの決まりも形を決めない所)
のとおり、文字のない形を印字します。
`style A fill:red`、U+2028、
`%%{x}%%` は `style A fill: red%%{x}%%` と印字します。
文字の後に続くほかのディレクティブは、そこでも文字と一緒に残ります。
コメントだけが続いてテキストが終わる場合の文字は、上のとおり落とします。
そこでは、コメントかディレクティブの後でテキストが終わる場合、
文字のあるテキストとないテキストは同じ SVG を描きます（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
mermaid.js は、U+2028 や U+2029 の後にあるコメント行も、
その前の空白とともに取り除きます。
そのため、文字 1 つの後のコメントがコメント行になるのは、
文字が前にあるからです。
mermaid.js は style 自身の行にあるコメントを拒否し、
`style A fill:red %% c` は拒否されます。
ディレクティブはテキストを読む前に取り除かれ、その空白が残ります。
文字とディレクティブの間に空白があるときは、
コメント行がテキストの終わりに続くと、文字のないテキストは拒否されます。
文が続くときは、style のテキストがその文を取り込みます。
文字と改行の間に空白があるとき、コメント行の後に文が続くときも同じです。
そのようなディレクティブの直後でテキストが終わると、ディレクティブが空白を残し、
テキストが style の文脈で終わるので、mermaid.js も拒否し、整形も拒否します。

落とす文字の前の色は、[色](#色)の規則により、すぐに小文字で印字します。
色が印字するテキストの終わりに単独で立つためです。
`fill:#F9F` と U+2028 は `fill: #f9f` と印字します。

[test: ER a style that no semicolon ends is printed without the U+2028 before a directive that touches it and ends its line, before a statement]
[test: ER a style that no semicolon ends is printed without two U+2028 or U+2029 before a directive that touches them at the end of the text]
[test: ER a classDef of an entity with attributes drops the U+2028 before a directive that touches it]
[test: ER a classDef that no semicolon ends drops the U+2029 before a directive over two lines that touches it]
[test: ER a style keeps the U+2028 before a directive that touches it where a no-break space stands before the U+2028]
[test: ER a classDef keeps the U+2028 before two directives that a space separates]
[test: ER a style of an entity with attributes keeps the U+2028 before a directive that touches it]
[test: ER a classDef keeps the U+2028 before a directive that touches it and a comment after the directive]
[test: ER a classDef keeps the U+2028 before a directive that touches it and spaces after the directive]
[test: ER a style that no semicolon ends is printed without the U+2028 or U+2029 that ends it, before a statement and at the end of the text]
[test: ER a style that no semicolon ends is printed without the U+2028 that ends it before a directive line]
[test: ER a style that no semicolon ends keeps the U+2028 that ends it before a comment line and a statement]
[test: ER a style that no semicolon ends keeps the U+2028 that whitespace and a statement follow]
[test: ER a style that no semicolon ends is printed without the U+2028 or U+2029 that ends it before a comment line at the end of the text]
[test: ER a style that no semicolon ends is printed without the U+2028 that ends it before several comment lines at the end of the text]
[test: ER a classDef that no semicolon ends is printed without the U+2029 and the space after it before a comment line at the end of the text]
[test: ER a style that no semicolon ends keeps the U+2028 that a no-break space follows]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 and a space before a directive that a statement follows]
[test: ER a classDef that no semicolon ends keeps two U+2028 or U+2029 and a space before a directive that a statement follows]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 and a space before a directive that a comment line and a statement follow]
[test: ER a style, two U+2028 or U+2029, a space, and a directive at the end of the text]
[test: ER a classDef, two U+2028 or U+2029, a space, and a directive at the end of the text]
[test: ER a style that no semicolon ends keeps the U+2028 and the no-break space after it where the text ends]
[test: ER a style that no semicolon ends is printed without the U+2028 and the no-break space after it before a comment line at the end of the text]
[test: ER a terminator after U+2028 and whitespace of another kind is dropped with all of them]
[test: ER a style that no semicolon ends keeps the U+2028 that a comment follows on its line]
[test: ER a style on an entity with attributes keeps the U+2028 that a comment follows at the end of the text]
[test: ER a classDef on an entity with attributes drops the U+2028 that a directive follows at the end of the text]
[test: ER a style of an entity with attributes prints two spaces between the U+2028 and a comment on its line as one space]
[test: ER a style of an entity with attributes prints a tab between the U+2028 and a comment on its line as one space]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 that a comment follows on its line]
[test: ER a style that no semicolon ends keeps the two characters before a comment on their line that a statement follows]
[test: ER a style that no semicolon ends keeps the U+2028 that whitespace and a directive follow on its line]
[test: ER a style that no semicolon ends prints two spaces between the U+2028 and a directive that comment lines follow as one space]
[test: ER a style that no semicolon ends keeps the two characters before a directive that a comment line and a statement follow]
[test: ER a style that no semicolon ends prints two spaces between the U+2028 and a directive and a comment on their line as one space]
[test: ER a classDef that no semicolon ends keeps U+2029 and U+2028 before a directive and a comment at the end of the text]
[test: ER a style that no semicolon ends keeps the U+2028 that a comment line and then a directive line follow]
[test: ER a style that no semicolon ends is printed without the U+2028 that a directive line and then a comment line follow]
[test: ER a style that no semicolon ends is printed without the U+2028 that a blank line and then a comment line follow]
[test: ER a style that no semicolon ends keeps the U+2028 that a comment line, a blank line, and a statement follow]
[test: ER a style that no semicolon ends keeps the two characters before a directive that a comment line and then a directive line follow]
[test: ER a style that no semicolon ends keeps the U+2028 before a directive and a comment on its line that a statement follows]
[test: ER a style that no semicolon ends is printed without the U+2028 that a directive line and then a statement follow]
[test: ER a style that no semicolon ends keeps the two characters before a directive and a comment that a statement follows]
[test: ER a style that no semicolon ends drops the U+2028 that a directive touches]
[test: ER a style that no semicolon ends keeps the U+2028 that a directive touches before a comment line]
[test: ER a style that no semicolon ends keeps the U+2028 that a directive touches where a comment line and a statement follow]
[test: ER a style that no semicolon ends keeps the two characters that a directive touches before a comment line]
[test: ER a style that no semicolon ends drops the two characters that a directive touches where a directive line follows]
[test: ER a style that no semicolon ends drops the two characters that a directive touches where the text ends]
[test: ER a style that no semicolon ends keeps a no-break space and the U+2028 that a directive touches]
[test: ER a classDef that no semicolon ends keeps a no-break space and the U+2028 that a directive touches]
[test: ER a style that no semicolon ends keeps the whitespace inside its styles and prints a run between its parts as one space before two U+2028 or U+2029 and a comment]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 that a comment touches]
[test: ER a style that no semicolon ends keeps the whitespace between two U+2028 or U+2029 and a comment]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 before a directive that a comment line follows]
[test: ER a classDef that no semicolon ends keeps two U+2028 or U+2029 and a no-break space before a comment]
[test: ER a style of an entity with attributes keeps U+2029 before a comment and a comment line]
[test: ER a style that no semicolon ends drops the two characters that a directive touches where a statement follows]
[test: ER a style that no semicolon ends keeps the two characters that a directive touches where a directive line and then a comment line follow]
[test: ER a style that no semicolon ends drops the two characters that a directive touches where a directive line and then a statement follow]
[test: ER a classDef that no semicolon ends drops the U+2029 that a directive touches]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 that a comment with a semicolon follows on its line]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 that a comment with a semicolon follows on its line before a comment line]
[test: ER a style that no semicolon ends keeps the U+2028 that a comment with a semicolon follows on its line]
[test: ER a style that no semicolon ends keeps the two characters before a comment with a semicolon on their line that a statement follows]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 that a directive and a comment with a semicolon follow on their line]
[test: ER a style that no semicolon ends keeps two U+2028 or U+2029 that a comment with a semicolon follows on its line, with a color]
[test: ER a style that no semicolon ends keeps the two characters of a style that holds a semicolon before a comment with a semicolon]
[test: ER a classDef that no semicolon ends keeps two U+2028 or U+2029 that a comment with a semicolon follows on its line]
[test: ER a style that no semicolon ends is printed with its color in lower case once the U+2028 is dropped]
[test: ER a style that no semicolon ends prints the runs between its parts as one space where a directive follows the U+2028 on its line and a statement follows]
[test: ER a style that no semicolon ends prints the runs between its parts as one space where a comment follows the U+2028 on its line and a statement follows]
[test: ER a style that no semicolon ends prints the runs between its parts as one space where a comment line stands between the directive after the U+2028 and a statement]

mermaid.js は、最後のスタイルの直後にある U+2028 や U+2029 を、
そのスタイルのテキストに残します。
整形が落とすのは、その後ろから行末までが空白だけのときと、
文を終える `;` と一緒に落ちるときと、上に述べたディレクティブ 1 つの前だけです。
そのため、印字したテキストの Db は、書かれたテキストの Db と、
スタイルの末尾にあるその文字と、その後ろの空白の分だけ違います。
これは、
[スタイルの末尾の空白](./compatibility.ja.md#スタイルの末尾の空白)
の種類の違いです。
テストは ER 図のスタイルを、末尾のその文字と、その後ろの空白を除いて比べます。
文字の後に同じ行でコメントかディレクティブが続くときは、
上のコメントとディレクティブ 1 つの場合を除いて、整形は文字を残します。

### 複数行の文

mermaid.js が複数行にわたって読む文は、改行が、
その文の字句解析器にとって空白である所では 1 行に印字します。
その場所は、仕様の[文の文脈](../../spec/docs/diagrams/er.ja.md#文の文脈)、
[属性ブロックの文脈](../../spec/docs/diagrams/er.ja.md#属性ブロックの文脈)、
[style の文脈](../../spec/docs/diagrams/er.ja.md#style-の文脈)が定めます。
`accTitle` と `accDescr` の `:` の前後、`accDescr` の `{` の前後、
`direction` と値の間、属性の単位の間、
空白の後の `classDef` と `style` の文の中です。
`direction` と値の間のような、取るものの前のキーワードの後の改行と、
`accTitle` の `:` の前のような、キーのコロンの前の改行には、
規則 1 から 3 が形を与えません。
そこでは、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: multi-line-statements/acc-colon-and-brace-joined]
[fixture: multi-line-statements/acc-descr-brace-joined]
[fixture: multi-line-statements/attribute-over-lines-joined]
[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-joined]
[fixture: multi-line-statements/accessibility-text-joined]
[fixture: multi-line-statements/direction-value-joined]
[fixture: multi-line-statements/style-over-lines-joined]

`direction` と値の間の改行は、1 行にすると別の向きになる所、
文が後の行を取り込む所、向きの行が分かれる所では残します。
詳しくは [方向](#方向) にあります。

[fixture: direction/value-before-one-tried-first-kept]

属性ブロックの `~` の語が改行を越えて伸びる所でも、改行を残します。
mermaid.js はこの語を、空白も含めて、改行、U+2028、
U+2029 より前の最後の `~` まで読みます。
そのため `erDiagram\nA {\nList~int~\na "x~"\n}\n` で `List~int~` と `a`
をつなぐと、`List~int~ a "x~"` が 1 語になり、
mermaid.js はこのテキストを拒否します。
行は先頭から順につなぎます。
改行より前に始まる語が、次の行で後に続く `~` を取り込む所では、
その改行を残すので、語は元の所で終わります。
その `~` は、語が始まる属性の中か、1 行に残る行の後ろの方にあります。
1 行に残る行は、[`;` を含む行](./compatibility.ja.md#-を含む行) のとおりです。
次の行の `accTitle:` の値が、その行の属性の後ろに来るのが、その例です。
そのような `~` が続かない所では、改行をつなぎます。
前で語がすでに終わる所でも、つなぎます。
語を終えるのは、1 行に残らない行の文の前に整形ツールが入れる改行、前に残る改行、
U+2028、U+2029 です（[行区切り文字](#行区切り文字)を参照）。
そのような語は、数行にわたって書かれた空でない属性ブロックや、
数行にわたって書かれた本文のある `accDescr` ブロックを越えません。
それらの改行の 1 つが残るか、後ろに続くものが別の行に行くためです。
`{}` にすると語が伸びる所では、
空の `accDescr` ブロックと空の属性ブロックは波括弧を 2 行に分けたまま残し、
`:` の形にすると伸びる所では、`accDescr` ブロックはブロックのままにします。

[fixture: multi-line-statements/tilde-word-break-in-attribute-kept]
[fixture: multi-line-statements/tilde-word-break-before-the-tilde-line-kept]
[fixture: multi-line-statements/tilde-word-break-without-a-later-tilde-joined]
[fixture: multi-line-statements/tilde-word-break-before-the-next-attribute-joined]
[fixture: multi-line-statements/tilde-word-break-between-attributes-on-a-semicolon-line-kept]
[fixture: multi-line-statements/tilde-word-break-after-a-directive-kept]
[fixture: multi-line-statements/tilde-word-acctitle-value-kept]
[fixture: multi-line-statements/tilde-word-accdescr-value-kept]
[fixture: multi-line-statements/tilde-word-break-before-the-colon-kept]
[fixture: multi-line-statements/tilde-word-empty-accdescr-block-kept]
[fixture: multi-line-statements/tilde-word-empty-accdescr-block-before-a-split-line-joined]
[fixture: multi-line-statements/tilde-word-block-over-lines-before-the-tilde-line-joined]
[fixture: multi-line-statements/tilde-word-block-on-one-line-before-the-tilde-line-kept]
[fixture: multi-line-statements/tilde-word-block-with-its-brace-on-the-next-line-before-the-tilde-line-joined]
[fixture: multi-line-statements/tilde-word-empty-attribute-block-over-lines-before-the-tilde-line-joined]
[fixture: multi-line-statements/tilde-word-direction-after-a-block-before-a-tilde-joined]
[fixture: multi-line-statements/tilde-word-direction-after-an-attribute-kept]
[fixture: multi-line-statements/tilde-word-empty-attribute-block-before-a-tilde-on-its-closing-line-kept]
[fixture: multi-line-statements/tilde-word-attribute-block-of-a-directive-before-a-tilde-on-its-closing-line-kept]
[fixture: multi-line-statements/tilde-word-break-before-the-braces-of-an-empty-accdescr-block-kept]
[fixture: multi-line-statements/tilde-word-directive-in-an-empty-accdescr-block-kept]
[fixture: multi-line-statements/tilde-word-braces-on-lines-of-their-own-before-the-description-kept]
[fixture: multi-line-statements/tilde-word-braces-of-the-later-of-two-empty-blocks-kept]
[fixture: multi-line-statements/tilde-word-accdescr-block-after-an-empty-block-kept]
[fixture: multi-line-statements/tilde-word-accdescr-block-before-a-statement-on-its-closing-line-kept]
[fixture: multi-line-statements/tilde-word-empty-block-after-braces-on-a-line-kept-as-written-joined]
[fixture: multi-line-statements/tilde-word-empty-block-before-a-statement-on-a-new-line-joined]
[fixture: multi-line-statements/tilde-word-empty-block-after-an-accdescr-block-with-a-directive-joined]
[test: U+2028 after a line break of an ER attribute whose comment holds `~`]
[test: U+2028 ending an ER attribute name before a line break and a `~`]
[test: U+2028 in an ER attribute before a directive that ends a line and a `~`]
[test: U+2028 before the colon of an accTitle whose value on the next line holds `~`]
[test: U+2029 inside an empty attribute block before a `~` on its closing line]
[test: U+2029 in an ER attribute before a direction line that takes `~`]
[test: U+2028 in an ER attribute before an accDescr block with braces on lines of their own that holds `~`]
[fixture: multi-line-statements/tilde-accdescr-block-after-an-attribute-block]
[test: a tilde accDescr block after an ER attribute block, a `~` after U+2028 on a line kept for a `;`]
[test: a tilde accDescr block after an ER attribute block, U+2028 after the directive after its keyword]
[test: a tilde accDescr block after an ER attribute block, U+2029 after the directive after its keyword]
[test: a tilde accDescr block after an ER attribute block, U+2028 before its spaced brace]
[test: a tilde accDescr block after an ER attribute block, a directive before its text]
[test: a tilde accDescr block after an ER attribute block, a statement after it]
[test: a tilde accDescr block after an ER attribute block, a directive and a statement after it]
[test: a tilde accDescr block after an ER attribute block, a directive before it]
[test: a tilde accDescr block after an ER attribute block, two directives before it, one touching]
[test: a tilde accDescr block after an ER attribute block, a directive with a line break before it]
[test: a tilde accDescr block after an ER attribute block, a second such block after a directive]
[test: a tilde accDescr block after an ER attribute block, a number name on its line]
[test: a tilde accDescr block after an ER attribute block, an unclosed directive before it]
[test: a tilde accDescr block after an ER attribute block, an unclosed and a closed directive before it]

コメント行か、行の始めのディレクティブがある文は改行を残し、
構造の続きの行と間の注釈を 1 段深く置きます。
行の終わりのディレクティブの後の改行は、方向の行と、
上の `~` の語が越えて伸びる所を除いて、つなぎます。
詳しくは [方向](#方向) と
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
各隙間の最初の改行の前の空白は保ちます。
アクセシビリティの文のテキストの中の空白は、
1 行に書いたときと同じ規則に従います。
`accDescr` のテキストの中の空白とタブの連なりは空白 1 つで印字し、
`accTitle` のテキストの中の連なりは書かれたまま残します。
詳しくは [アクセシビリティの文](#アクセシビリティの文) を参照してください。
テキストに `;` がない `classDef` と `style` の文の style は、
間にコメントやディレクティブがなければ、1 行に書いたときと同じに印字します。
コロン、style の語と語の間の連なり、色は、
[スタイルとクラス](#スタイルとクラス)のとおりです。
`;` がある文の style の中の空白は、下で述べるとおり書かれたまま残します。
ただし、`:` がすべてスタイルの `:` で、行をつなぐ文は除きます。
コメントやディレクティブの隣の改行は残し、その前の空白も残します。
その空白は、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が与えます。
[sequence](./sequence.ja.md#複数行の文) は、
各隙間の最初の改行の前の空白を残します。
その空白は、後の行を同じ文の一部として mermaid.js に読ませることがあるためです。
ほかの規則も、行を動かすと mermaid.js が描くものが変わる所や、
動かすと mermaid.js がテキストを拒否する所などで、配置を書かれたまま残します。
mermaid.js が同じに描き、Db だけが空白ごとテキストを持つ所では、
例外の種類が変化を許すのでなければ、配置を書かれたまま残します。
U+2028 か U+2029 が残り、名前や値がその文字を含まない、
コメントで結合される領域は、それがつなぐ行を原文のまま残します（下を参照）。
ただし、
エンティティの開始行の `{` までの部分を
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
が整形する場合は除きます。
改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、最後の行を `;` が終える場合は、
その改行を残します。
上の `~` の語の場合を除き、それ以外の改行は、
`;` を含む文でも通常どおりつなぎます。
`classDef` 文や `style` 文の `:` がすべてスタイルの `:` のときは、つないだ行を、
印字する形、つまりそれぞれの `:` の後に空白がある形で読みます。
行の規則はその行のどの `;` も無視しないので、
書かれた行で `;` が 1 つも無視されなければ行をつなぎ、図は同じです。
このようにつないだ文のスタイルは、`;` のない 1 行の文と同じに整形します。
ただし、`;` が接する色は書かれたまま残します（[色](#色)を参照）。

[fixture: multi-line-statements/semicolon-spaced-colon-joined]
[fixture: multi-line-statements/colon-in-value-kept]
[fixture: multi-line-statements/semicolon-joined-styles-formatted]
[test: a comment beside a separator: an entity block opening that stays keeps its first attribute on its line, of an er diagram]

行をつなぐと最初の行が方向の行になる文も、書かれたまま残します。
mermaid.js は `classDef` 文や `style`
文の後の行のスタイルをスタイルとして読みますが、`direction` と `TB`、`BT`、
`RL`、
`LR`（大文字小文字を区別しません）が文の始まる行に並ぶと方向の指定として読み、
スタイルが失われます。
そのため `classDef c x:y, `、改行、`:direction LR` はそのまま残ります。
スタイルの中にあって `direction` より前にある U+2028 や U+2029 は、
方向の行が届く範囲をそこで切るので、その行はつなぎます。
スタイルの前にある文字は、つなぐときに落ちるので、何も切りません。
ただし、スタイルの前の空白にコメントやディレクティブがあるときは、
その文字は印字に残り、同じく届く範囲を切ります。

[test: ER: keeps a classDef over lines as written where one line would be a direction line]
[test: ER: keeps a style over lines as written where one line would be a direction line]
[test: ER: keeps a classDef over lines as written where U+2028 stands before the style with the direction]
[test: ER: keeps a classDef over lines as written where the direction value stands on the next line]
[test: ER: keeps a classDef over lines as written in a subgraph]
[test: ER: keeps a classDef over lines as written before a lower case direction value]
[test: ER: joins a classDef where U+2028 inside a style stops the direction line]
[test: ER: joins a classDef where no direction value follows the direction]
[test: ER: joins a style where U+2028 after a directive stays before the style with the direction]
[test: ER: joins a style where U+2028 before a directive stays before an earlier style]

改行が残る文は、2 つのスタイルの間のコンマの後ろにある空白、タブ、
ノーブレークスペース、U+3000 の連なりと、コンマの前にある空白とタブの連なりを、
最初の行でも、その後の行でも、空白 1 つに印字します。
コンマの後ろの垂直タブ、フォームフィード、ほかの幅のある空白（U+1680、
U+2000 から U+200A、U+202F、U+205F、U+FEFF）と、
コンマの前の垂直タブとフォームフィードも、空白 1 つに印字します。
そのような文に `;` があるときは、行末の連なりと、スタイルのコロンの周りと、
スタイルのテキストの中の連なりと、
コンマの前の幅のある空白（ノーブレークスペース、U+1680、U+2000 から U+200A、
U+202F、U+205F、U+3000、U+FEFF）と U+2028 は、書かれたまま残し、
色は次のように印字します。
`classDef` と `style` の行の終わりの連なりは、コメント行の前でも残します。
対象にする版の一部が、改行がすぐ後ろに続く `classDef c` と `style` を拒否し、
残りの版はどちらの形も読まないからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
色は[色](#色)と同じに印字します。
色の後ろに `,` が続くか、スタイルのテキストが色の後ろで終わり、
間の文字が空白だけなら、色は小文字になります。
その空白の後ろに、スタイルのテキストを終える `;` があっても同じです。
色に空白の後で文字が続くときは、[色](#色)と同じく書かれたまま残します。
色の後の行に残る `;` が色に接するとき（`#ABC;`、`#ABC;;`、`#ABC; ;`）も、
書かれたまま残します。
mermaid.js はそれを色と合わせて実体の符号として読むので、
`#ABC;` の文字は色の桁ではなく実体の名前だからです。
[色](#色)が、色でないテキストは書かれたまま残すと定めています。
コメント領域の前の色は、領域の後ろにスタイルのテキストの何が続くかで決まります。
詳しくは [属性の空白](#属性の空白)を参照してください。

[fixture: multi-line-statements/accdescr-text-runs-collapsed]
[fixture: multi-line-statements/acctitle-text-runs-kept]
[fixture: multi-line-statements/classdef-styles-after-directive]
[fixture: multi-line-statements/style-styles-after-directive]
[fixture: multi-line-statements/semicolon-spaced-colon-joined] [fixture:
multi-line-statements/color-before-two-semicolons-kept] [fixture:
multi-line-statements/color-before-spaced-semicolons-kept]
[fixture: multi-line-statements/style-comment-continuation]
[fixture: multi-line-statements/classdef-tail-before-comment-line-kept]
[fixture: multi-line-statements/comment-line-inside-kept]
[fixture: multi-line-statements/directive-inside-kept]
[fixture: multi-line-statements/style-trailing-space-before-directive-line-comma]
[fixture: multi-line-statements/classdef-trailing-space-before-directive-line-comma]
[fixture: multi-line-statements/style-trailing-space-before-directive-comma-same-line]
[fixture: multi-line-statements/style-directive-at-line-end-before-directive-line-comma]
[test: a color before the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: a run of spaces after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: a tab after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: a run of spaces after a comma on the first line of a class definition that whitespace and a comment line break is printed as one space]
[test: a run of spaces before a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: a run of spaces around the colon of a style in a class definition that whitespace and a comment line break stays as written]
[test: a run of spaces inside the text of a style in a class definition that whitespace and a comment line break stays as written]
[test: the last color of a style that a comment line cuts from its keyword, where the text ends after it]
[test: a color that characters follow after whitespace in a class definition that whitespace and a comment line break]
[test: a run of spaces after a comma at the end of a line of a class definition that whitespace and a comment line break stays as written]
[test: a run of spaces at the end of a line before a comma on the next line of a class definition that whitespace and a comment line break stays as written]
[test: a tab between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: a vertical tab between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: a form feed between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: a no-break space between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+1680 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2000 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2001 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2002 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2003 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2004 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2005 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2006 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2007 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2008 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2009 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+200A between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+202F between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+205F between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+3000 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+FEFF between a color and the semicolon that the line rule ignores in a class definition that whitespace and a comment line break]
[test: U+2028 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a line break join]
[test: U+2029 between a color and the semicolon that the line rule ignores in a class definition that whitespace and a line break join]
[test: a no-break space between a color and the semicolon that the line rule ignores in a style statement that a comment line after U+2028 cuts]
[test: a tab between a color and the semicolon that the line rule ignores in a style statement that a comment line after U+2028 cuts]
[test: a tab before a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2028 before a comma in a class definition that whitespace and a line break join stays as written, and the color is in lower case]
[test: a color before a semicolon after whitespace in a style statement that a comment line after U+2028 cuts]
[test: a color before a semicolon followed by a second semicolon in a style statement that a comment line after U+2028 cuts]
[test: a color before a semicolon followed by a space and a second semicolon in a style statement that a comment line after U+2028 cuts]
[test: a color before a semicolon that touches it in a style statement that a comment line after U+2028 cuts]
[test: a color before a semicolon after whitespace in a class definition that whitespace and a comment line break]
[test: a color before a semicolon followed by a second semicolon in a class definition that whitespace and a comment line break]
[test: a color before a semicolon followed by a space and a second semicolon in a class definition that whitespace and a comment line break]
[test: a color before a semicolon that touches it in a class definition that whitespace and a comment line break]
[test: two no-break spaces after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+3000 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: two tabs after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: a no-break space before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+3000 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: a color that a line break separates from a semicolon on a line of its own is printed in lower case in a style]
[test: a vertical tab before a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: a form feed before a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+1680 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2000 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2001 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2002 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2003 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2004 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2005 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2006 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2007 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2008 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+2009 before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+200A before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+202F before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+205F before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: U+FEFF before a comma in a class definition that whitespace and a comment line break stays as written, and the color is in lower case]
[test: a vertical tab after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: a form feed after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: a no-break space after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+1680 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2000 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2001 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2002 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2003 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2004 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2005 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2006 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2007 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2008 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+2009 after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+200A after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+202F after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+205F after a comma in a class definition that whitespace and a comment line break is printed as one space]
[test: U+FEFF after a comma in a class definition that whitespace and a comment line break is printed as one space]

U+2028 か U+2029 の後のコメント行をまたいで続く名前は、その文字を含むので、
文は名前を書かれたままにして、ほかの文と同じように整形します。
`A`、U+2028、`%% c`、行 `Bar` は、1 つの名前 `A`、U+2028、`Bar` です。
名前がどこにあっても同じです。
エンティティ、関係の端、属性の名前と型、サブグラフの名前と題、`class`、
`classDef`、`style` の文の中の名前が、これにあたります。

[test: a comment line after U+2028 inside the name of an ER entity]
[test: a comment line after U+2029 inside the name of an ER entity]
[test: two comment lines after U+2028 inside the name of an ER entity]
[test: a directive and a comment line after U+2028 inside the name of an ER entity]
[test: a comment line after U+2028 inside the name of an ER entity that follows a name in quotes]
[test: an indented line after a comment line after U+2028 inside the name of an ER entity]
[test: a comment line after U+2028 inside the name of an ER entity with an alias]
[test: a comment line after U+2028 inside the name of an ER entity with an attribute block on one line]
[test: a comment line after U+2028 inside the name of an ER entity with an empty block on one line]
[test: a comment line after U+2028 inside the name of an ER entity with a CSS class]
[test: a comment line after U+2028 inside the first entity of an ER relationship]
[test: a comment line after U+2028 inside the second entity of an ER relationship]
[test: a comment line after U+2028 inside both entities of an ER relationship]
[test: a comment line after U+2028 inside the name of an ER attribute]
[test: a comment line after U+2028 inside the type of an ER attribute]
[test: a comment line after U+2028 inside the name of an ER subgraph]
[test: a comment line after U+2028 inside the title of an ER subgraph]
[test: a comment line after U+2028 inside the name of an ER class statement]
[test: a comment line after U+2028 inside the name of an ER class definition]
[test: a comment line after U+2028 inside the name of an ER style statement]
[test: a semicolon that ends an ER style statement, after a comment line after U+2028 inside its name]
[test: a semicolon that ends an ER class definition, after a comment line after U+2028 inside its name]
[test: an attribute on the line of the opening brace after a comment line after U+2028 inside the name of an ER entity]
[test: two attributes, the first on the line of the opening brace, after a comment line after U+2028 inside the name of an ER entity]
[test: an attribute that starts on the line of the opening brace and goes on over the next line, after a comment line after U+2028 inside the name of an ER entity]
[test: an attribute that starts on the line of the opening brace and goes on over an empty line, after a comment line after U+2028 inside the name of an ER entity]
[test: an attribute that starts on the line of the opening brace and goes on over a directive line, after a comment line after U+2028 inside the name of an ER entity]
[test: an attribute that starts on the line of the opening brace and goes on over two lines, after a comment line after U+2028 inside the name of an ER entity]
[test: an attribute that goes on over a line, and an attribute after it, after a comment line after U+2028 inside the name of an ER entity]
[test: an attribute block of an entity that follows another entity on the line, after a comment line after U+2028]
[test: an attribute block of an entity after a statement on its line, with a comment line after U+2028 inside its name]
[test: an empty attribute block of an entity that follows another entity on the line, after a comment line after U+2028]
[test: an attribute and a closing brace with other indentation of an entity that follows another entity on the line, after a comment line after U+2028]
[test: a statement after the closing brace of an entity that follows another entity on the line, after a comment line after U+2028]
[test: an attribute block on one line of an entity that follows another entity on the line, after a comment line after U+2028]
[test: an attribute block inside a subgraph, of an entity that follows another entity on the line, after a comment line after U+2028]
[test: two attribute blocks of entities that follow a name that a comment line cuts, with a comment line after U+2028 between them]

文字が残り、名前や値がその文字を含まないとき、行に載るものと行の終わりは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
のとおりです。
行が終わった所では、次の行は、
字下げされた別の文（属性ブロックの中では別の属性）になります。
改行の後も文が続く所、つまり字句解析器がその改行を文の中の空白と読む所では、
この節の初めに挙げた場所のどこでも、次の行は文の残りで、書かれたまま印字します。

[test: an empty line after a comment line after U+2028 inside the name of an ER entity]
[test: a line of only whitespace after a comment line after U+2028 inside the name of an ER entity]
[test: a directive line after a comment line after U+2028 inside the name of an ER entity]
[test: a comment line after U+2028 at the end of the text of an ER diagram]
[test: an empty line after a comment line after U+2028 after direction, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after direction, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after a style that a comma ends, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after a style that a comma ends, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after the keyword of classDef, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after the keyword of classDef, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 before the colon of a style, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 before the colon of a style, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after the colon of a style, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after the colon of a style, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 between the type and the name of an attribute, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 between the type and the name of an attribute, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 between the name and the key of an attribute, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 between the name and the key of an attribute, and the rest of the statement on the next line]

文字を改行として書くときは、文とコメント行は、ほかと同じように印字します。

[test: an empty line after a comment line after U+2028 after the colon of accTitle, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after the colon of accTitle, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after the colon of accDescr, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after the colon of accDescr, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2029 after the colon of accTitle, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after the colon of accDescr, with CRLF line breaks]
[test: an empty line after a comment line after U+2028 before the colon of accTitle, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 before the colon of accTitle, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 before the colon of accDescr, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 before the colon of accDescr, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 before the opening brace of accDescr, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 before the opening brace of accDescr, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after the opening brace of accDescr, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after the opening brace of accDescr, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after the keyword of style, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after the keyword of style, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after a name that a comma ends in a style statement, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after a name that a comma ends in a style statement, and the rest of the statement on the next line]
[test: an empty line after a comment line after U+2028 after the name of a style statement, and the rest of the statement on the next line]
[test: a directive line after a comment line after U+2028 after the name of a style statement, and the rest of the statement on the next line]
[test: an attribute block of an entity that follows a name that a comment line cuts, and a comment line after U+2028 after its closing brace]
[test: an empty attribute block of an entity that follows a name that a comment line cuts, and a comment line after U+2028 after its closing brace]
[test: an empty attribute block with an empty line before its closing brace, of an entity that follows a name that a comment line cuts, and a comment line after U+2028 after its closing brace]
[test: an attribute block of an entity that follows a name that a comment line cuts, and a comment line after U+2028 at the end of the text]
[test: an attribute block of an entity that follows a name that a comment line cuts, and two comment lines after U+2028 after its closing brace]
[test: an attribute block of an entity that follows a name that a comment line cuts, and a comment line after U+2029 after its closing brace]
[test: an attribute block of an entity that follows a name that a comment line cuts, and a statement touching its closing brace]
[test: an attribute block of an entity that follows a name that a comment line cuts, with an indented closing brace and a comment line after U+2028]
[test: an attribute that starts on the line of the opening brace and goes on over the next line, of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace, written as three spaces, of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace, written as three spaces, of an empty attribute block of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace, written as a tab, of an entity that follows a name that a comment line cuts]
[test: an alias, with one space before the opening brace, of an entity that follows a name that a comment line cuts]
[test: CSS classes, with one space before the opening brace, of an entity that follows a name that a comment line cuts]
[test: one space between a directive and the opening brace of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace, written as three spaces, of an attribute block on one line of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace, written as three spaces, of an empty block on one line of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace of an empty block that stays over two lines, of an entity that follows a name that a comment line cuts]
[test: one space before the opening brace, written as three spaces, of an entity that follows a name that a comment line after U+2029 cuts]

書かれたまま残る行では、
`style` や `classDef` の文を終わらせる `;`（`classDef d fill:red;`）と文字実体の
`;`（`Bar fill:#f00;`）は、その場所に残ります。
コメント行の後の行に `style` と `:#` があるために行の規則が無視する `;`
（`style fill:#f00;`）は、ほかの行の末尾と同じく落とします。

[test: a character entity at the end of an ER style statement, after a comment line after U+2028 inside its name]
[test: no semicolon that the line rule ignores, after a comment line after U+2028 inside the name of an ER style statement]
[test: no semicolon that the line rule ignores, after a comment line after U+2028 inside the name of an ER class definition]
[test: a comment beside a separator: a semicolon of a class definition stays on a line that stays, of an er diagram]
[test: a comment beside a separator: a semicolon that the line rule ignores is dropped on a line that stays, of an er diagram]

書かれたまま残る行にある、空でない複数行の属性ブロックを持つエンティティでは、
書かれたまま印字するのは、ブロックを開く行で、`{` の後ろにあるものと、
そこで始まる属性が続く行も含みます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、その後の属性は 1 段深く、
`}` は文の位置に置きます。
Prettier がブロックの中の行をそう印字するためです。
ただし `}` が、U+2028 か U+2029 の後のコメント行が始まる行にあるときは、
ブロックはその行と一緒に書かれたままにします。
`}` が、ブロックを書かれたままに残すほかの行にあるときも、同じです。
[属性ブロック](#属性ブロック)を参照してください。
行をつなげられるとき、複数行の空のブロックは、
行の終わりが `{}` になります（`;` を残すときは `{;}`、
[属性ブロック](#属性ブロック)を参照）。
`{` の後ろに空白、タブ、U+2028 があっても同じで、ほかの空のブロックと同じです。
1 行の空のブロックは、その行と一緒に書かれたままにします。
U+2028 か U+2029 の後のコメント領域が前後の行と結ぶ行にある、
1 行に書かれた空のブロックは、`{` の前の隙間を除いて、
その行と一緒に書かれたまま残ります。
詳しくは
[U+2028 または U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。

[test: a comment beside a separator: an entity block opening that stays keeps its first attribute on its line, of an er diagram]

U+2028 か U+2029 の後のコメント行が、
ブロックを持つ実体の文の行を別の行と結ぶとき、その `{` の前の隙間は、
書かれたまま印字する部分に入りません。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
どの属性ブロックの `{` の前にも与えるとおり、ブロックが 1 行でも、空でも、
複数行でも、空白 1 つにします。
コメント行がその隙間にあるときは、隙間は、結ぶ行と一緒に書かれたままにします。
行の規則が `;` を無視しうる行の `;` のように、別の理由でも書かれたまま残る行は、
全体を書かれたまま残します。

[test: one space before the opening brace, written as three spaces, of an entity that starts the line, after a comment line after U+2028]
[test: a comment line after U+2028 in an ER entity header]
[test: an empty attribute block of an entity after a statement on its line, after a comment line after U+2028 and a space]
[test: one space before the opening brace of an empty block whose closing line a comment line after U+2028 joins with the next line]
[test: an attribute block on one line, on a line that a comment line after U+2028 joins and that holds a semicolon, stays as written]

[test: a comment line after U+2028 inside the name of an ER entity with an attribute block over several lines]
[test: an empty attribute block over several lines after a comment line after U+2028 inside the name of an ER entity]
[test: an empty attribute block with an indented closing brace after a comment line after U+2028 inside the name of an ER entity]
[test: an empty attribute block with an empty line before its closing brace after a comment line after U+2028 inside the name of an ER entity]
[test: an empty attribute block on one line after a comment line after U+2028 inside the name of an ER entity]
[test: an empty attribute block on one line after a comment line after U+2029 inside the name of an ER entity]
[test: an empty attribute block over several lines after a comment line after U+2028 and a space]
[test: an empty attribute block with spaces after its opening brace after a comment line after U+2028 inside the name of an ER entity]
[test: an empty attribute block with a tab after its opening brace after a comment line after U+2028 inside the name of an ER entity]
[test: an empty attribute block with U+2028 after its opening brace after a comment line after U+2028 inside the name of an ER entity]
[test: an attribute block of an entity that starts the line, and a comment line after U+2028 after its closing brace]
[test: an empty attribute block of an entity that starts the line, and a comment line after U+2028 after its closing brace]
[test: an attribute that starts on the line of the opening brace and goes on over a comment line after U+2028, after a comment line after U+2028 inside the name of an ER entity]

そのような行で別の文の後に立つエンティティも、同じように印字します。
名前、別名、クラスの終わりまでは、実体の前の隙間と一緒に書かれたままで、
属性と `}` は、ほかのエンティティと同じ位置に置きます。
ただし `}` が、ブロックを書かれたままに残す行にあるときは、
ブロックはその行と一緒に書かれたままにします。
行を始めるエンティティと同じです。

[test: an attribute block of an entity after a name in quotes, with a comment line after U+2028 inside its name]
[test: an empty attribute block of an entity after a statement on its line, after a comment line after U+2028 and a space]
[test: a comment beside a separator: an entity after other statements on a line that stays keeps the line up to its brace, of an er diagram]

入力
([multi-line-statements/accessibility-text-joined-input.mmd](../tests/fixtures/er/multi-line-statements/accessibility-text-joined-input.mmd)):

```mmd
erDiagram
accTitle:
T
accDescr:

 D
```

出力
([multi-line-statements/accessibility-text-joined-output.mmd](../tests/fixtures/er/multi-line-statements/accessibility-text-joined-output.mmd)):

```mmd
erDiagram
  accTitle: T
  accDescr: D
```

入力
([multi-line-statements/directive-inside-kept-input.mmd](../tests/fixtures/er/multi-line-statements/directive-inside-kept-input.mmd)):

```mmd
erDiagram
direction
%%{init: {}}%%
LR
accTitle:
%%{init: {}}%%
T
```

出力
([multi-line-statements/directive-inside-kept-output.mmd](../tests/fixtures/er/multi-line-statements/directive-inside-kept-output.mmd)):

```mmd
erDiagram
  direction
    %%{init: {}}%%
    LR
  accTitle:
    %%{init: {}}%%
    T
```

### 行区切り文字

U+2028 や U+2029 を含む空白は、トークンの間で、
[行区切り](./sequence.ja.md#行区切り)が空白とタブと同じに印字する所を除いて、
書かれたまま残し、それを含む名前も同じです。
ER 図では、空白そのものを読む規則を除き、これらは名前の文字です。
別々の行に移る 2 つの文の間にディレクティブやコメントがないときは、空白、タブ、
改行は残さず、U+2028 か U+2029 は残します。
この文字は 2 つ目の文の行の先頭、字下げの後に置き、この文字の後に空白、タブ、
改行があるときは、2 つの文の間の、自分だけの行に置きます。

[test: ER: U+2028 between two entities]
[test: ER: a space and U+2028 between two entities]
[test: ER: U+2028 and a space between two entities]
[test: ER: U+2028 and a line break between two entities]
[test: ER: U+2029 between two entities]
[test: ER: U+2028 and a tab between two entities]
[test: ER: a tab and U+2028 between two entities]
[test: ER: a line break and U+2028 between two entities]

ER 図のエンティティの名前の中の U+2028 は、書かれたまま残します。
U+2028 を消すと、
対象にするどの版でも描画が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
U+2028 を空白に置き換えると、
対象にする版の一部で描画が変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
文字が見えないので、例は文字列で書き、`\u2028` を U+2028、`\n` を改行とします。

[test: U+2028 before the comment of an ER attribute that has no key]
[test: U+2028 before the comment of an ER attribute]
[test: U+2028 before the colon of an accTitle line of an ER diagram with direction and a value]
[test: U+2028 before the comment of an ER attribute that holds direction and a value]
[test: U+2028 inside an entity name] [test: U+2029 inside a role name]
[test: U+2028 before the colon of a role]
[test: U+2028 in the text after a direction]
[test: U+2028 inside an attribute name]
[test: ER: a U+2028 inside the name of an entity]

U+2028 や U+2029 を含む空白は、空白に置き換えるか取り除くと、
属性ブロックの `~` の語が先まで伸びる所でも、書かれたまま残します。
mermaid.js は、この語を、改行、U+2028、U+2029 の手前にある最後の `~` まで、
空白も含めて 1 つに読みます。
そのため、`erDiagram\n"style:#x" A { List~int~ a "x;"\u2028List~str~ b }\n` は、
行が `;` のために 1 行に残るので（詳しくは
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照）、
空白にすると 2 つの属性が 1 つになります。

[test: U+2028 between two ER attributes whose types hold `~` on a line with a `;`]
[test: U+2029 between two ER attributes whose types hold `~` on a line with a `;`]
[test: U+2028 between two ER attributes of a block over several lines whose types hold `~`]

残すのは、その空白の前でこの語が始まり、語が印字される行で、
語より後ろに `~` がある場合です。
その行には、語が始まる属性の残りが、整形が属性の中に残す改行まで入ります。
属性より後ろがその行に入るのは、属性が終わる行が 1 行に残り、
`~` を印字し始める行も 1 行に残る場合だけです。
`~` を含む属性や文は、それが始まる行から印字します。
`{` の後、`accTitle` 文のコロンの前後、空の `accDescr` ブロックの中の隙間も、
同じ場合に残します。
整形が取り除ける改行は、ここでは印字する行を終えません。
そのうちどれをこの語のために残すかは、
U+2028 と U+2029 の後に決めます（[複数行の文](#複数行の文)を参照）。

[test: U+2028 before an ER attribute comment that is one `~` after a type with `~`]
[test: U+2028 after the `{` of an ER block that a `~` word of an earlier block reaches]
[test: U+2028 after an ER attribute type with `~` on a line that is not kept]
[test: U+2028 before the colon of an accTitle that a `~` word of an ER block reaches]
[test: U+2028 after the colon of an accTitle that a `~` word of an ER block reaches]
[test: U+2028 in an empty accDescr block that a `~` word of an ER block reaches]
[test: U+2028 in an ER attribute over lines whose comment holds `~`]
[test: U+2028 before an empty accDescr block over lines that a `~` word of an ER block reaches]
[test: U+2028 in an ER attribute over lines whose last line holds a `;` and a later `~`]
[test: U+2028 in an ER attribute over lines before an accTitle with `~` on its last line]
[test: U+2028 in an ER attribute before a later attribute over lines that holds `~`]
[test: U+2028 in an ER attribute before a directive that ends a line and a `~`]
[test: U+2028 in an ER attribute before a directive line and a `~`]
[test: U+2028 before a line break that the printer keeps in an ER attribute]

本文のある `accDescr` ブロックは、この語が本文まで伸びる所では、
波かっこの形のまま残します。
ほかの所で書き換える `:` の行は、本文の前に改行、U+2028、
U+2029 を持たないからです。

[test: U+2028 around the text of an accDescr block that a `~` word of an ER block reaches]
[fixture: er/accessibility-statements/block-after-a-tilde-type-on-its-line-kept]
[fixture: er/accessibility-statements/block-before-a-tilde-on-the-next-line-written-as-a-line]
[fixture: er/accessibility-statements/block-before-a-tilde-label-on-its-closing-line-written-as-a-line]

次の場合は、ほかの同じ空白と同じに印字します。
後ろに `~` がない場合、語と、空白か後ろの `~` との間で整形が改行する場合、
前の `~` で語が始まらない場合（ブロックの外の名前の中の `~` と、
コメントの中で空白より後の `~`）、
名前や文字列の中の U+2028 や U+2029 がすでに語を終わらせる場合です。
mermaid.js が読む前に取り除くディレクティブの中の `~` は、数えません。

[test: U+2028 after an ER type with `~` that no `~` follows]
[test: U+2028 before an ER attribute name whose next attribute holds `~`]
[test: U+2028 in the last ER attribute of a block before an accTitle that holds `~`]
[test: U+2028 before an ER statement that the printer moves off the line of a `~` word]
[test: U+2028 before an ER attribute whose only later `~` is in a directive]
[test: U+2028 after an ER entity name in quotes with `~` outside a block]
[test: U+2028 after an ER attribute comment with `~` after a space]
[test: U+2028 after a U+2028 in an ER attribute name that ends a `~` word]
[test: U+2028 after a U+2028 in an ER attribute comment that ends a `~` word]

実体のヘッダー、subgraph のヘッダー、クラス定義で、
U+2028 や U+2029 の後にコメント行がある範囲は、
空白と改行を書かれたまま残します。
クラス定義の色は[色](#色)と同じに印字します。
mermaid.js がコメント行とその前の空白を除き、
後続の行を区切り文字の前のテキストにつなぐためです。
また、U+2028 のある実体ヘッダーで、
コメント前の区切り文字を含む隙間全体を ASCII 空白 1 個に置き換えると、
対象にするどの版も拒否します。
区切り文字を改行にすると、後続の行が独立した行になり、
実体ヘッダーと subgraph のヘッダーのテキストは対象にするどの版も、
クラス定義のテキストは対象にする版の一部が拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[test: a comment line after U+2028 in an ER entity header]
[test: a comment line after U+2029 in an ER entity header]
[test: a comment line after U+2028 in an ER subgraph header]
[test: a comment line after U+2029 in an ER subgraph header]
[test: a comment line after U+2028 in an ER class definition]
[test: a comment line after U+2029 in an ER class definition]
