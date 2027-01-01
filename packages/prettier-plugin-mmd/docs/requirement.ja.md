# requirement 図の整形規則

英語版: [requirement.md](./requirement.md)

prettier-plugin-mmd が requirement 図をどう整形するかを説明します。
以下の各規則は、mermaid.js が図から読むものを保ちます。
整形によって図の解釈が変わる箇所は、入力をそのまま残します。
各項目でその条件を説明します。
ER 図と同じ規則はそう書き、理由は [ER 図の整形規則](./er.ja.md) にあります。

各規則では、整形前のテキストと、プラグインが出力するテキストを、例で示します。
例はテストが確かめる fixture で、各例の上のリンクはそのファイルへのものです。
fixture の置き方と確かめ方は、
[文書と fixture](./development.ja.md#文書と-fixture)にあります。

## 規則

### インデント

ヘッダーの後の文は、ヘッダーより 1 段深く置きます。
requirement と element のフィールドは、その文の行より 1 段深く、
1 行に 1 つ置き、本体を閉じる `}` は、その行と同じ段に、行に単独で置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ヘッダーの後の文はヘッダーより 1 段深く、
requirement と element のフィールドはその文の行より 1 段深く、
閉じる `}` はその行と同じ段に置きます。
Prettier がブロックの中の行と閉じる行をその深さに印字するためです。

[fixture: indentation/statements-and-bodies]

1 段は Prettier の `useTabs` と `tabWidth` の指定どおりで、既定は空白 2 つです。

[fixture: indentation/tab-width-4] [fixture: indentation/use-tabs]

入力に書かれたインデントは残しません。
文の行頭の空白は mermaid.js にとって無だからです。
字下げは構造だけで決められるので、段ごとに 1 つの規則で、
入力の字下げによらず同じテキストになります。

[fixture: indentation/written-indentation-dropped]

ヘッダーは、前に空白が書かれていても 1 桁目に置きます。
1 桁目のヘッダーは、字下げしたヘッダーより見つけやすくなります。

[fixture: indentation/header-leading-whitespace]

`accDescr` ブロックの行と `}` の置き方は、共通の節に従います。
詳しくは [説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
を参照してください。

[fixture: indentation/description-block-lines-kept]

例外は 2 つあります。
方向を含む `accTitle` と `accDescr` の文は、
1 桁目を保ちます（[アクセシビリティの文](#アクセシビリティの文)を参照）。
名前か値の `title` の後のディレクティブの行も、
1 桁目に置きます（[ディレクティブ](#ディレクティブ)を参照）。

入力
([indentation/statements-and-bodies-input.mmd](../tests/fixtures/requirement/indentation/statements-and-bodies-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
text: t
}
element e {
type: t
}
r - satisfies -> e
style r fill:red
```

出力
([indentation/statements-and-bodies-output.mmd](../tests/fixtures/requirement/indentation/statements-and-bodies-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
    text: t
  }
  element e {
    type: t
  }
  r - satisfies -> e
  style r fill: red
```

入力
([indentation/tab-width-4-input.mmd](../tests/fixtures/requirement/indentation/tab-width-4-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
r - satisfies -> r
```

出力
([indentation/tab-width-4-output.mmd](../tests/fixtures/requirement/indentation/tab-width-4-output.mmd)):

```mmd
requirementDiagram
    requirement r {
        id: 1
    }
    r - satisfies -> r
```

### 本体

注釈類を挟んで見出しが続く場合、開始括弧のある行を最初のキーワードにそろえます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
本文はさらに 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
その行をまたぐ値や保護された原文の境界は変えません。

[fixture: bodies/header-completion-after-comment]
[fixture: multi-line-statements/header-directive-continuation]

本体の `{` の前の U+2028 と U+2029 は、前の名前やクラスの一部ではなく、
mermaid.js がそこで空白として読むので、その空白として印字します。
[4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)が、
単位の間の空白文字にこの形を与えます。
隙間にコメントがある所では残します。
詳しくは[行区切り](./sequence.ja.md#行区切り)を参照してください。
ディレクティブの横でも、その空白として印字します。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。

[test: U+2028 before the brace of a requirement body]
[test: U+2029 between spaces before the brace of an element body]
[test: U+2028 before the brace of a requirement body after a class list]
[test: U+2028 after a directive before the brace of a requirement body]
[test: U+2028 before a comment line before the brace of a requirement body stays]
[test: U+2028 before a directive before the brace of a requirement body]
[test: U+2028 before the brace of a requirement body after a quoted name,
with no line break at the end]

requirement と element の `{` は、種類のキーワード、名前、クラスの行に、
空白 1 つの後に置きます。
フィールドは次の行から 1 行に 1 つ置き、`}` は行に単独で置きます。
Prettier は、CSS の `a{\ncolor:red;\n}` を、
`a {\n  color: red;\n}` と印字するので、空白とタブについては、
開始波括弧の前の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
コメントか、行の始めのディレクティブを含むヘッダーは改行を残し、
構造の続きの行をキーワードより 1 段深く置きます。
行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。

[fixture: multi-line-statements/header-directive-continuation]

`{` の前の空白 1 つは、引用符のない名前の後にも置きます。
ただし、`title` は除きます。

[fixture: bodies/opening-brace-after-one-space]

引用符のない `title`（大文字小文字は問いません）には `{` を接して置きます。
`element title{` や `requirement title{` のように名前が `title` の場合も、
`element e:::abc, TITLE{` のように最後のクラスが `title` の場合も同じです。
空白を置くと、mermaid.js は `title` と空白と `{` を題として読み、
文法がこれを拒否するためです
([文の文脈](../../spec/docs/diagrams/requirement.ja.md#文の文脈)を参照)。

[fixture: bodies/title-as-element-name]
[fixture: bodies/title-as-requirement-name]
[fixture: bodies/title-as-last-class]

requirement の種類のキーワードは 6 つあり、
mermaid.js の文書の例が使う大文字小文字で印字します。
`FUNCTIONALREQUIREMENT` は `functionalRequirement` にします。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。

[fixture: bodies/kinds] [fixture: keyword-case/types-one-form]

`}` の後ろに同じ行で続く文は、それぞれの行に移します。
[ER](./er.ja.md#1-行に-1-文) の図は `}` の後ろで、
[sequence](./sequence.ja.md#1-行に-1-文) の図は `end` の後ろで、
同じ行の次の文をそれぞれの行に移します。
requirement と element の本体の `}` の後ろも、同じように分けるのは、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)です。

[fixture: bodies/statement-after-closing-brace]
[fixture: statements-one-per-line/closing-brace-then-statement]

mermaid.js は `{` の後に改行を要するので、
フィールドのない本体は `{` と `}` を 2 行に置き、間の空行は落とします。
Prettier は、ブロックの先頭と末尾の空行を落とします。
空の本体でも 2 行の波括弧の間に空行を置かない形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: bodies/empty-body-on-two-lines]

本体の先頭と末尾の空行も落とします。
ただし、`title` で終わる行の後に、
次の行が題と読まれないように置く空行は落としません ([空行](#空行)を参照)。
Prettier は、ブロックの先頭と末尾の空行を落とします。
本体の開始と終了の波括弧のすぐ内側に空行を置かない形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。

[fixture: bodies/blank-lines-at-edges-dropped]

入力
([bodies/empty-body-on-two-lines-input.mmd](../tests/fixtures/requirement/bodies/empty-body-on-two-lines-input.mmd)):

```mmd
requirementDiagram
requirement r {
}
element e {


}
requirement s {

}
```

出力
([bodies/empty-body-on-two-lines-output.mmd](../tests/fixtures/requirement/bodies/empty-body-on-two-lines-output.mmd)):

```mmd
requirementDiagram
  requirement r {
  }
  element e {
  }
  requirement s {
  }
```

入力
([bodies/statement-after-closing-brace-input.mmd](../tests/fixtures/requirement/bodies/statement-after-closing-brace-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
} element e {
type: t
} r - satisfies -> e
```

出力
([bodies/statement-after-closing-brace-output.mmd](../tests/fixtures/requirement/bodies/statement-after-closing-brace-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  element e {
    type: t
  }
  r - satisfies -> e
```

### フィールド

フィールドは 1 行に、キーワード、キーワードに接する `:`、
空白 1 つの後に値を置きます。
このコロンはキーのコロンで、行がフィールドに値を 1 つ与えます。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の手順 2 を参照してください。
コメントか、行の始めのディレクティブがあれば改行を残し、
構造の続きの行と間の注釈をフィールドより 1 段深く置きます。
行の終わりのディレクティブの後の改行はつなぎます。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。

[fixture: fields/comment-and-directive-continuations]
[fixture: fields/colon-touches-keyword]
[fixture: fields/spaces-around-colon-and-value]
[fixture: fields/value-after-one-space]

Prettier の行末の空白とタブの扱いと、キーのコロンの間隔に従って、
引用符のない値の両端の空白とタブを落とす形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
フィールドの値は、引用符の有無によらず、空白とタブの連なりを保ちます。
引用符で囲んだ値の端の連なりも保ちます。
対象にする版の mermaid.js の一部は、長いテキストを折り返すと連なりを描き、
フォーマッターは折り返す幅を知らないためです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
と
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: fields/long-text-runs-kept]
[fixture: fields/string-value-end-runs-kept]
[fixture: fields/string-value-end-tabs-kept]
[fixture: fields/long-element-type-runs-kept]
[fixture: fields/string-values-keyword-runs-kept]
[fixture: fields/long-string-values-keyword-runs-kept]
[fixture: fields/long-string-values-tabs-kept]

詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。

[fixture: fields/value-outer-whitespace-dropped]
[fixture: fields/value-inner-runs-kept]
[fixture: fields/string-values-runs-kept]

引用符で囲まれた `id`、`text`、`type`、`docRef` の値が、英字、数字、
`_` からなる語を空白で区切ったもので、最初の語が図のキーワードでなければ、
引用符なしで印字します。
`text: "the test text"` は `text: the test text` と印字し、
`text: "risk high"` は引用符を残します。
語の間の空白の連なりは、ここでは空白 1 つとして数え、書かれたまま残します。
対象にする版の mermaid.js は、どんな連なりがあっても、
引用符の有無で値を同じに描くからです。
`type: "a  b"` は `type: a  b` と印字します。
語の間にタブがある値は、引用符もタブも保ちます。
値を囲む 1 対の記号がないので、引用符がないと、
タブは 2
つの語の間の隙間に見えるからです（[規則 3](./printed-form.ja.md#3-綴り)）。
そのため、文字の間にタブがある `text: "a b"` は、
フロントマターかディレクティブが
[`white-space`](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を宣言する図でも、書かれたまま残ります。
`white-space` を名指す `style` と `classDef` はどの値にも届かないので、
そこでは何も変えません。

[fixture: fields/plain-values-without-quotes]
[fixture: fields/string-values-tabs-kept]
[fixture: fields/string-values-tabs-kept-with-white-space]
[fixture: fields/string-value-tabs-escaped-white-space-kept]
[fixture: fields/string-values-tabs-white-space-style-quotes-kept]

引用符のない値の中の `#`、`%`、`;` は値の文字で、
コメントの始まりではありません。

[fixture: fields/special-characters-in-values]

フィールドは書かれた順に置きます。
同じフィールドが 2 回書かれていても同じで、mermaid.js は最初のものを読みます。

[fixture: fields/order-kept] [fixture: fields/same-field-twice]

フィールド、risk、verifyMethod の値のキーワードは、
mermaid.js の文書の例が使う大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
mermaid.js はどの大文字小文字でも読み、Db は同じです。

[fixture: fields/field-keywords-case-one-form]
[fixture: fields/keyword-values-case-one-form]
[fixture: fields/keyword-values-low-test-analysis-case-one-form]

複数行に書かれたフィールドは、
字句解析器が改行を空白として読む所で 1 行にします。
空白の後の改行がそうです（[複数行の文](#複数行の文)を参照）。

[fixture: fields/over-lines-joined]

入力
([fields/spaces-around-colon-and-value-input.mmd](../tests/fixtures/requirement/fields/spaces-around-colon-and-value-input.mmd)):

```mmd
requirementDiagram
requirement r {
id:1
text :   the test text.
risk :high
verifyMethod:    inspection
}
element e {
type  :t
docref:   d
}
```

出力
([fields/spaces-around-colon-and-value-output.mmd](../tests/fixtures/requirement/fields/spaces-around-colon-and-value-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
    text: the test text.
    risk: high
    verifymethod: inspection
  }
  element e {
    type: t
    docRef: d
  }
```

入力
([fields/string-values-runs-kept-input.mmd](../tests/fixtures/requirement/fields/string-values-runs-kept-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: "1"
text: " a:  b, c "
}
element e {
type: "a  b"
docref: "http://x.test/a-b"
}
```

出力
([fields/string-values-runs-kept-output.mmd](../tests/fixtures/requirement/fields/string-values-runs-kept-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
    text: " a:  b, c "
  }
  element e {
    type: a  b
    docRef: "http://x.test/a-b"
  }
```

### 名前

mermaid.js が引用符なしでも同じに読む requirement と element の名前は、
引用符なしで印字します。
mermaid.js は `"r"` と `r` を同じ名前として読み、
その文書の例は名前を引用符なしで書いています。
（[テキストの引用符](./compatibility.ja.md#テキストの引用符)を参照）。
引用符のない名前は、ASCII の英字、数字、`_` で始まります。
`:`、`,`、`{`、`<`、`>`、`-`、`=`、`"` は持てず、末尾の空白は名前に入りません。
そのため、これらを持つ名前は引用符を残します。
最初の語が図のキーワードである名前（`element.x`）も、
そのキーワードとして読まれるので残します。
`direction` で終わる名前と、`TB`、`BT`、`RL`、`LR` で始まる名前も、
大文字小文字を問わず引用符を残します。
字句解析器は、`direction`、空白（改行も含みます）、向きの名前を 1 行として読み、
引用符を外した名前は、前の行か後の行と結ばれるためです。
タブや、空白以外の空白文字を持つ名前と、`%%` を持つ名前も、引用符を残します。
引用符がないと、その文字はすき間や改行に見え、
`%%` はコメントの始まりに見えるためです。
`style`、`classDef`、`class` の文が指す名前は、ASCII の英字、数字、
`_` からなる 1 語のときだけ引用符なしで印字します。
字句解析器が、そこではその形の語として読むためです。

[fixture: names/plain-names-without-quotes]
[fixture: names/names-that-need-quotes]
[fixture: names/names-next-to-a-direction-line]
[fixture: names/name-in-quotes-before-a-direction-line-kept]
[fixture: names/quoted-name-with-directive-before-next-line]
[fixture: names/names-read-the-same-without-quotes]
[test: a requirement name with a C0 control character loses its quotes]
[test: a requirement name with DEL loses its quotes]
[test: a requirement name with a C1 control character loses its quotes]

文が保つ改行が名前の後に続き、間に空白、ディレクティブ、コメントしかない場合も、
名前は引用符を保ちます（[複数行の文](#複数行の文)を参照）。
字句解析器は、文字列に続く空白と、その後の改行をまとめて空白として読みます。
しかし引用符のない名前は空白を取り込むので、その後の改行を、
対象にするどの版も拒否します。
`class` 文は語の間で残る最初の改行まではスタイルの文脈で読まれ、
そこでは引用符のない名前は空白を取り込まないので、それより前の名前は、
改行を理由に引用符を残しません。

[test: cut element: a name before a class line keeps its quotes]
[test: cut requirement: a name before a class line keeps its quotes after U+2029]
[test: cut relationship: a name that ends the first line keeps its quotes]
[test: cut shorthand: a name that ends the first line keeps its quotes]
[test: cut class statement: a name that ends a later line keeps its quotes]
[test: cut class statement: first-line name loses its quotes]

[fixture: names/names-before-kept-line-breaks-in-quotes]

引用符のない名前は、語の間に空白を持てます。
それは名前の一部なので書かれたまま残し、
両端の空白は名前に入らないので落とします。
連なりだけが違う 2 つの名前は 2 つの requirement で、
対象にするどの版でも 2 つに描かれます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を見てください。
空白とタブについて、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
requirement と element のヘッダーのキーワードと名前の間に空白 1 つを与えます。
Prettier は `return  x` を `return x;` と印字します。
開始波括弧の前の空白については、[本体](#本体)を参照してください。

[fixture: names/inner-whitespace-kept] [fixture: names/outer-whitespace-dropped]

文字列は `-`、`:`、`,`、`{` など、どの文字も含められます。
引用符のない名前は、最初の文字の後に `#`、`.`、`}` を含められます。

[fixture: names/string-names-with-special-characters]
[fixture: names/special-characters-in-unquoted-names]

入力
([names/plain-names-without-quotes-input.mmd](../tests/fixtures/requirement/names/plain-names-without-quotes-input.mmd)):

```mmd
requirementDiagram
requirement "r" {
}
requirement s {
}
"r" - satisfies -> s
s - satisfies -> "r"
style "r" fill:red
```

出力
([names/plain-names-without-quotes-output.mmd](../tests/fixtures/requirement/names/plain-names-without-quotes-output.mmd)):

```mmd
requirementDiagram
  requirement r {
  }
  requirement s {
  }
  r - satisfies -> s
  s - satisfies -> r
  style r fill: red
```

入力
([names/string-names-with-special-characters-input.mmd](../tests/fixtures/requirement/names/string-names-with-special-characters-input.mmd)):

```mmd
requirementDiagram
requirement "a - b: c, d {" {
}
"x  y" - satisfies -> "z"
```

出力
([names/string-names-with-special-characters-output.mmd](../tests/fixtures/requirement/names/string-names-with-special-characters-output.mmd)):

```mmd
requirementDiagram
  requirement "a - b: c, d {" {
  }
  x  y - satisfies -> z
```

### 関係文の空白

関係文は、左の名前、`-` または `<-`、関係、`->` または `-`、右の名前の間を、
引用符のない `title` の後を除いて、空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier が `x = a+b` を `x = a + b;` と印字するのと同じく、
2 つのものの間に置く、ほかの記号の両側の空白とタブを、空白 1 つずつにします。
単位を離す書き方は mermaid.js の文書の形です。
引用符のない名前は `-` の前で終わるので、空白で名前は変わりません。

[fixture: relationship-spacing/spaces-and-touching]
[fixture: relationship-spacing/one-space-between-units]
[fixture: relationship-spacing/string-names]

左の名前が引用符のない `title` なら、
`title- satisfies -> b` や `title<- copies - a` のように、
最初の記号を名前に接して置きます。
空白を置くと、mermaid.js は関係文を題として読み、
拒否するためです
([文の文脈](../../spec/docs/diagrams/requirement.ja.md#文の文脈)を参照)。

[fixture: relationship-spacing/title-as-left-name]
[fixture: relationship-spacing/title-as-left-name-reverse]

矢印の向きは書かれたまま残します。
`b <- copies - a` は `a - copies -> b` と印字しません。
後者は、同じ関係で 2 つの名前の順が逆になるからです。
先に立つものは、著者が先に見せたいものかもしれません。
これは、
[印字の形の決め方の 4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)
が文と項目の順について述べることと同じです。

[fixture: relationship-spacing/spaces-and-touching]
[fixture: relationship-spacing/one-space-between-units]

関係の語は、mermaid.js の文書の例と同じく、小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。

[fixture: relationship-spacing/relation-case-one-form]
[fixture: relationship-spacing/relations-case-one-form]
[fixture: relationship-spacing/every-relation]

引用符のない名前の中の空白は名前の一部です。
空白の連なりが違うと別の名前になるので、書かれたまま残します。
連なりだけが違う名前の 2 つの宣言は 2 つの requirement で、
対象にするどの版でも 2 つに描かれます。
名前に連なりのある関係の行は、対象にするどの版でも、書かれたとおりに描きます。
連なりを空白 1 つにした同じ行は、対象にする版の一部が拒否し、ほかの版は、
書かれた行と同じに描きます。
詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を見てください。

[fixture: relationship-spacing/multi-word-names]

単位の間のディレクティブは、その場に残し、
[ディレクティブ](#ディレクティブ)のとおりに置きます。

[fixture: relationship-spacing/directive-between-units]
[fixture: relationship-spacing/directive-between-units-runs]

空白の後で改行して複数行に書かれた関係文は、
コメントやディレクティブが結合を妨げる場合を除き、1 行にします。
結合しない場合は、
後続の構造部分と独立した注釈類を関係文の内側に 1 段字下げします。
関係文を続ける空白の連続は LF より前から始まる必要があるため、
各隙間の最初の行の末尾の空白とタブは、空白 1 つで印字します。
複数行のディレクティブ全体と名前の内部も保ちます。
ディレクティブの内部は、[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
書かれたまま残します。
Prettier は、複数行の内部で最初の行を除く各行が、閉じる記号の行も含めて、
すべて `*` で始まるときを除いて、
ブロックコメントの内部を書かれたまま印字します。
そのときは、
[ディレクティブ](./flowchart.ja.md#ディレクティブ)のとおりに行を動かします。

[fixture: relationship-spacing/over-lines-joined]
[fixture: relationship-spacing/comment-continuation-with-multiline-names]
[fixture: relationship-spacing/directive-continuation-four-spaces]
[fixture: relationship-spacing/multiline-directive-line-tail]
[fixture: relationship-spacing/tab-at-the-line-end-before-a-comment-line]
[fixture: requirement/relationship-spacing/directive-star-interior-moved]

改行をつなぐと対象にする版の一部で図が変わる場合と、
最後の行を `;` が終える場合は、その改行を残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
物理行を結ぶコメント領域は、元の配置を保ちます。

[fixture: multi-line-statements/relationship-last-line-semicolon-kept]
[test: requirement/relationship-spacing/comment-region-continuation-kept]

入力
([relationship-spacing/spaces-and-touching-input.mmd](../tests/fixtures/requirement/relationship-spacing/spaces-and-touching-input.mmd)):

```mmd
requirementDiagram
a-satisfies->b
a  -  satisfies  ->  b
b<-satisfies-a
b  <-  copies  -  a
```

出力
([relationship-spacing/spaces-and-touching-output.mmd](../tests/fixtures/requirement/relationship-spacing/spaces-and-touching-output.mmd)):

```mmd
requirementDiagram
  a - satisfies -> b
  a - satisfies -> b
  b <- satisfies - a
  b <- copies - a
```

入力
([relationship-spacing/directive-between-units-input.mmd](../tests/fixtures/requirement/relationship-spacing/directive-between-units-input.mmd)):

```mmd
requirementDiagram
a -%%{init: {}}%%satisfies  ->  b
a  %%{init: {}}%% - contains -> b
```

出力
([relationship-spacing/directive-between-units-output.mmd](../tests/fixtures/requirement/relationship-spacing/directive-between-units-output.mmd)):

```mmd
requirementDiagram
  a - %%{init: {}}%% satisfies -> b
  a %%{init: {}}%% - contains -> b
```

### クラスの並び

requirement、element、名前とクラスだけの文で、`:::` の後に書くクラスは、
最初のクラスは `:::` に接し、クラスを区切る `,` は、
ER 図のクラスの間の `,` と同じく、前のクラスに接して、
後ろに空白を 1 つ置きます。
`requirement r ::: a , b {` は `requirement r:::a, b {` と印字します。
`:::` は前の名前にも接します。
クラスは文が 1 つの requirement か element を指す仕方の一部で、
`:::` は名前の中のコロンだからです。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
を参照してください。

[fixture: class-lists/in-requirement-and-element]
[fixture: class-lists/shorthand]

クラスは、文字列か、語の間に空白を持てる引用符のない文字列です。
その空白はクラスの一部です。
引用符のないクラスの先頭と末尾の空白はクラスの一部ではなく、落とします。
クラスの中の空白とタブの連なりは、requirement、element、名前とクラスの文、
`class` 文のどれでも、また `classDef` の名前の中でも、
設定やスタイルが何を宣言しても、書かれたまま残します。
mermaid.js は、
クラスのどれかと文字が同じ名前の `classDef` のスタイルをノードに与えるので、
`c   d` と `c d` は別のクラスです。
`element e:::c   d {` のノードは `classDef "c d" fill:red` のスタイルを受けず、
`element e:::c d {` と印字するとそのスタイルを受けます。
`classDef "c   d" fill:red` は、クラス `c d` のノードにスタイルを与えず、
`classDef "c d" fill:red` と印字すると与えます（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: class-lists/requirement-class-runs-kept]
[fixture: class-lists/requirement-class-tabs-kept]
[fixture: class-lists/shorthand-class-runs-kept]
[fixture: class-lists/shorthand-class-tabs-kept]
[fixture: class-lists/element-class-runs-kept]
[fixture: class-lists/element-class-tabs-kept]
[fixture: class-lists/class-statement-class-runs-kept]
[fixture: class-lists/class-statement-class-tabs-kept]
[fixture: class-lists/classdef-name-runs-kept]
[fixture: class-lists/string-classes]
[fixture: class-lists/quoted-names-and-classes]
[fixture: class-lists/classes-with-spaces]
[fixture: class-lists/element-classes-with-spaces]
[fixture: class-lists/element-classes-with-tabs]
[fixture: class-lists/element-string-classes-with-spaces]
[fixture: class-lists/white-space-classdef-runs-kept]
[fixture: class-lists/white-space-style-runs-kept]
[fixture: class-lists/white-space-font-family-direct-class-list-runs-kept]
[fixture: class-lists/white-space-theme-css-requirement-class-runs-kept]
[fixture: class-lists/white-space-theme-css-shorthand-class-runs-kept]
[fixture: class-lists/white-space-classdef-element-class-runs-kept]
[fixture: class-lists/white-space-style-element-class-runs-kept]
[fixture: class-lists/white-space-font-family-direct-element-class-list-runs-kept]
[fixture: class-lists/white-space-theme-css-element-class-runs-kept]

引用符で囲まれたクラスが平易な 1 語なら、引用符なしで印字します。
詳しくは [テキストの引用符](./compatibility.ja.md#テキストの引用符)
を参照してください。
requirement、element、名前とクラスの文の `:::` の後のクラスと、`class` 文の、
語の間で残る最初の改行より後のクラスは、名前と同じく、
文が保つ改行がクラスの後に続き、間に空白、ディレクティブ、
コメントしかない場合は引用符を保ちます（[名前](#名前)を参照）。

[fixture: class-lists/quoted-names-and-classes]
[fixture: class-lists/classes-before-kept-line-breaks-in-quotes]
[test: cut class list: a class of an element that ends its line keeps its quotes]
[test: cut shorthand list: a class that ends a line keeps its quotes]
[test: cut class statement: a class that ends a later line keeps its quotes]

引用符のないクラスの 1 文字目より後ろの `%%` と `;` は、
引用符のない名前と同じく、クラスの文字です。
`%%` より後ろはコメントではなく、それらの前後の空白はクラスの一部なので、
書かれたまま残します。
これは、requirement、element、名前とクラスの文の `:::` の後と、
`class` 文で 1 行を占めるクラスで成り立ちます。
`r:::c;  %% c` はクラス `c;  %% c` が 1 つで、
`classDef "c; %% c" fill:red` のスタイルを受けるのは `r:::c; %% c` のノードで、
`r:::c;  %% c` のノードは受けません（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。

[fixture: class-lists/requirement-class-percent-and-semicolon-runs-kept]
[fixture: class-lists/element-class-percent-and-semicolon-runs-kept]
[fixture: class-lists/shorthand-class-percent-and-semicolon-runs-kept]
[fixture: class-lists/class-statement-class-percent-and-semicolon-runs-kept]

文字列の両端の空白とタブは引用符の中にあり、クラスの一部なので、
中の連なりと同じく、書かれたまま残します。
`requirement r:::"  c  " {` のノードは、両端がタブのものも、
`classDef " c " fill:red` のスタイルを受けず、
`requirement r:::" c " {` と印字するとそのスタイルを受けます（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
`class` 属性の文字を比べる設定のセレクター（`[class*="c d"]` など）があっても、
これらは変わりません。

[fixture: class-lists/requirement-string-class-ends-kept]
[fixture: class-lists/element-string-class-ends-kept]
[fixture: class-lists/shorthand-string-class-ends-kept]
[fixture: class-lists/class-statement-string-class-ends-kept]
[fixture: class-lists/classdef-name-string-ends-kept]
[fixture: class-lists/requirement-string-class-end-tabs-kept]
[fixture: class-lists/element-string-class-end-tabs-kept]
[fixture: class-lists/shorthand-string-class-end-tabs-kept]
[fixture: class-lists/class-statement-string-class-end-tabs-kept]
[fixture: class-lists/classdef-name-string-end-tabs-kept]
[fixture: class-lists/classes-with-spaces-kept-where-css-reads-class]
[fixture: class-lists/shorthand-classes-kept-where-css-reads-class]
[fixture: class-lists/element-classes-with-spaces-kept-where-css-reads-class]

クラスと、その後ろのディレクティブの間の空白とタブは、空白 1 つにし、
クラスの中の連なりは残します。
`r ::: c   d  %%{init: {}}%%  ` は `r:::c   d %%{init: {}}%%` と印字します。
クラスの中のディレクティブ（`c  %%{init: {}}%%  d`）と、
クラスの最後の `;`（`c   d;`）は、クラスを書かれたまま残します。
クラスの後ろの U+2028 と U+2029 は mermaid.js にとって空白で、
どのクラスもこれを持ちません。
行末の空白と一緒に落とし、クラスの連なりは残します。

[fixture: class-lists/shorthand-class-ends-dropped-before-directive]
[fixture: class-lists/shorthand-class-directive-inside-kept]
[fixture: class-lists/shorthand-class-ends-with-semicolon-kept]
[fixture: class-lists/element-class-ends-dropped-before-directive]
[fixture: class-lists/element-class-directive-inside-kept]
[test: U+2028 after the class of a requirement]
[test: U+2029 after the class of a requirement]

各部の間のディレクティブは、その場に残します。

[fixture: class-lists/directive-between-parts]

入力
([class-lists/in-requirement-and-element-input.mmd](../tests/fixtures/requirement/class-lists/in-requirement-and-element-input.mmd)):

```mmd
requirementDiagram
requirement r ::: a , b {
id: 1
}
element e:::c{
}
requirement s:::a,b,c {
}
```

出力
([class-lists/in-requirement-and-element-output.mmd](../tests/fixtures/requirement/class-lists/in-requirement-and-element-output.mmd)):

```mmd
requirementDiagram
  requirement r:::a, b {
    id: 1
  }
  element e:::c {
  }
  requirement s:::a, b, c {
  }
```

入力
([class-lists/string-classes-input.mmd](../tests/fixtures/requirement/class-lists/string-classes-input.mmd)):

```mmd
requirementDiagram
requirement r:::"a b" , "c" {
}
r ::: "d"
```

出力
([class-lists/string-classes-output.mmd](../tests/fixtures/requirement/class-lists/string-classes-output.mmd)):

```mmd
requirementDiagram
  requirement r:::"a b", c {
  }
  r:::d
```

入力
([class-lists/requirement-class-runs-kept-input.mmd](../tests/fixtures/requirement/class-lists/requirement-class-runs-kept-input.mmd)):

```mmd
requirementDiagram
requirement r:::  c   d  {
id: 1
}
requirement q:::"e   f" , g    h {
id: 2
}
classDef "c d" fill:red
classDef "e f" fill:blue
classDef "g h" fill:green
```

出力
([class-lists/requirement-class-runs-kept-output.mmd](../tests/fixtures/requirement/class-lists/requirement-class-runs-kept-output.mmd)):

```mmd
requirementDiagram
  requirement r:::c   d {
    id: 1
  }
  requirement q:::"e   f", g    h {
    id: 2
  }
  classDef "c d" fill: red
  classDef "e f" fill: blue
  classDef "g h" fill: green
```

### スタイルとクラス

名前とクラスのリストでは、
前の名前に接して後ろに空白を 1 つ置く comma を使います。
mermaid.js が一覧を同じに読むので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブにこの形を与え、
Prettier は `f(a,b)` を `f(a, b);` と印字します。
`class` の 2 つのリストは、空白 1 つで区切ります。

style の文脈が LF で終わる場合、文の末尾の空白は落とします。
Prettier は、空白とタブが後ろに続く `x();` を `x();` と印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
行末の空白とタブを落とします。
最初のスタイルは空白 1 つの後に置きます。
[ER](./er.ja.md#スタイルとクラス) の図も、
最初のスタイルの前に空白を 1 つ置きます。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が、
このスタイルの前の隙間を決めます。
`style` と `classDef` の、通常の 1 行のプロパティと値からなるスタイルでは、
最初の `:` の前を詰め、空でない値の前に空白を 1 つ置きます。
スタイル間は `,` とその後の空白 1 つで区切ります。
スタイルのプロパティのコロンはキーのコロンで、スタイルの間のコンマは、
項目を区切るコンマです。
その前を詰め、空でない値と次のスタイルの前に空白 1 つを置く形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与えます。

[fixture: styles-and-classes/empty-style-value]

`:` のあるスタイルでも、ないスタイルでも、語と語の間の空白かタブの連続は、
空白 1 つで印字します。
`stroke-dasharray:  5    5` は `stroke-dasharray: 5 5` に、
`4px    wide` は `4px wide` になります。
語と語の間の空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
スタイルの語は続けて並ぶ値で、
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
語と語の間に空白があるかどうかは、書かれたまま残します。
ほかの隙間と同じように、接する語は接したままです。
そのため、`fill #f00` と `fill#f00` は区別して残します。
[ディレクティブ](#ディレクティブ)を参照してください。
語をつなぐと、どこで語が終わるかが見えなくなるからです。
Mermaid は、区切る空白にかかわらずスタイルの単位をつなげて読むため、
`stroke-dasharray: 5 5` は引き続き `stroke-dasharray:55` で、Db は変わりません。
`fill   : navy, stroke  : black` は `fill: navy, stroke: black` にします。
`:` で始まるスタイルも、
ほかのスタイルと同じく（空白とタブには上の規則 1 です）、
`:` の前に空白を置かず、後ろに空白を 1 つ置きます。
`style r :  red   x` は `style r : red x` と印字します。
`:` で始まるスタイルの語の間は、
空白 1 つにして印字します（上のとおり規則 1 です）。

[fixture: styles-and-classes/style-colon-first-run-spaced]

`style r ::b` のように `::` で始まるスタイルでは、
最初の `:` が空の名前のコロンで、`:b` がその値なので、
`style r : :b` と印字します。
`style r :` のように最初の `:` の後ろに何もないときは、後ろに空白を足しません。

[fixture: styles-and-classes/style-colon-at-start-forms]

`,` の後の、`:` で始まるスタイルも、同じ形で印字します。
`,` の前には空白を置かず、後ろに空白を 1 つ置き、値が空でなければ、
`:` の後ろにも空白を 1 つ置きます。
空白とタブについては、上のとおり、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
`style r fill:red,:b` と `style r fill:red ,  :  b` は、
`style r fill: red, : b` と印字します。
`style r fill:red,::b` では、最初の `:` が空の名前のコロンで、
`:b` がその値なので、`style r fill: red, : :b` と印字します。
`style r fill:red,:` のように `:` の後ろに何もないときは、
後ろに空白を足しません。
`,` と `:` の間に、周りが空白とタブだけのディレクティブがあれば、
文のスタイルを書かれたまま残します。

[fixture: styles-and-classes/style-colon-after-comma-touching]
[fixture: styles-and-classes/style-colon-after-comma-spaced]
[fixture: styles-and-classes/style-colon-after-comma-empty-value-and-double-colon]
[fixture: styles-and-classes/style-colon-after-comma-directive-kept]

通常はつなげる見出しや外側の改行があっても、最初の整形で同じ間隔にします。
ディレクティブとコメントの外にあるスタイル内部の改行区切り、コメント、
スタイルを始める `,` とその `:` の間の、
周りが空白とタブだけのディレクティブがある場合と、
同じ物理行に保持するセミコロンがあって、
文がディレクティブを含むか行が `#` を含む場合は、
既存のスタイルの配置を保ちます。
これ以外では、文の中のディレクティブは、
スタイルを書かれたまま残す理由になりません。
ディレクティブはその場に残し、mermaid.js はそれを除いてスタイルを読むので、
隙間は整えて印字します。
ただし、ディレクティブが名前を終わらせる所、`:` に接する所、値を始める所では、
`:` の周りの空白を書かれたまま残します。
2 つのスタイルの間の `,` に接するディレクティブはそこに残し、その両側の隙間は、
ディレクティブがないときと同じに印字します。
`style r fill:#f00 %%{x}%% ,%%{y}%%stroke:#333` は
`style r fill: #f00%%{x}%%, %%{y}%% stroke: #333` と印字します。
ディレクティブの中の `,` は、スタイルを区切りません。
`style r fill:r%%{init: {"a":1,"b":2}}%%ed,stroke :blue` は
`style r fill: r%%{init: {"a":1,"b":2}}%%ed, stroke: blue` と印字します。
キーワード `style` と `classDef` は、書かれた大文字小文字を保ちます。

[fixture: styles-and-classes/style-comma-beside-directive]
[fixture: styles-and-classes/style-unit-padding]
[fixture: styles-and-classes/class-def-names]
[fixture: styles-and-classes/style-names]
[fixture: styles-and-classes/class-lists]
[fixture: styles-and-classes/styles-as-written]
[fixture: styles-and-classes/style-words-run-spaced]
[fixture: styles-and-classes/style-words-touching-kept]
[fixture: styles-and-classes/style-words-directive]
[fixture: styles-and-classes/trailing-whitespace-dropped]
[fixture: styles-and-classes/keyword-case-kept]
[fixture: styles-and-classes/keyword-case-semicolon-line-kept]

行の規則が無視しないスタイル末尾の `;` は、スタイルの文字です。
削除すると対象にする版の一部で SVG が変わるので、残します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[fixture: styles-and-classes/ending-semicolon-kept]

無視されるセミコロンは、
[スタイル文の末尾のセミコロン](#スタイル文の末尾のセミコロン)に従います。

[fixture: styles-and-classes/ignored-style-terminator-dropped]

`:` を含まないスタイル（`4px` など）は、プロパティと値の組ではないので、
語の間の空白の連続を空白 1 つで印字するほかは（上の規則 1）、
書かれたまま残します。
文のほかのスタイルは、通常どおり間隔を整えます。

[fixture: styles-and-classes/style-without-colon]

`class` 文は、途中で改行して続けられます。
改行の前の名前は style の文脈で読まれ、
引用符のない名前は `style-word` です（diagrams/requirement.md、スタイルの文脈、
規則 1）。
改行の後の名前は文の文脈で読まれ、
引用符のない名前は空白やほかの文字を含められます。
最初の改行の後の名前がすべて、
文字列か `style-word` として読める引用符のない名前のときは、文を 1 行にします。
そのような名前は、1 行にしても字句解析器が同じに読み、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
続けて並ぶ値である 2 つのリストの間に空白 1 つを与えます。

[fixture: styles-and-classes/class-over-lines-joined]
[fixture: styles-and-classes/class-uppercase-digit-next-line]
[fixture: styles-and-classes/class-over-lines-quoted-joined]
[fixture: styles-and-classes/class-names-strings-runs-kept]

それ以外のときは改行を残します。
対象にする版の一部が、
そのような名前をノード名と同じ行に置いた形を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
続きの行は 1 段深く置きます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。

[fixture: styles-and-classes/class-over-lines-kept]

残る最初の改行より後の名前は文の文脈で読み、
そこでは空白が前にない改行が文を終わらせます。
そのため、最初の改行より後で残す改行の前に空白かタブがあれば、
空白を 1 つ残します。
同じ行のディレクティブの前に空白があるときは、それが残るので足しません。
同じ理由で、残る最初の改行の直後には空行を印字しません。
コメント行が続くときは、その最後の行の直後に印字しません。
それより後の空行は残します。
コメント行の前の空行は、mermaid.js がその行と一緒に取り除くので、残します。
ディレクティブの行の後の空行も残します。
ディレクティブを取り除くと残る字下げが、続く改行を一緒に取り込むためです。
ディレクティブの行の次がコメント行なら、
この字下げはコメント行と一緒に取り除かれるので、その後の空行も印字しません。

[fixture: styles-and-classes/class-over-lines-space-before-break-kept] [fixture:
styles-and-classes/class-over-lines-space-after-comma-kept] [fixture:
styles-and-classes/class-over-lines-space-after-directive-kept] [fixture:
styles-and-classes/class-over-lines-space-before-empty-line-kept] [fixture:
styles-and-classes/class-over-lines-space-before-directive-only] [fixture:
styles-and-classes/class-over-lines-empty-line-after-first-break-left-out]
[fixture: styles-and-classes/class-over-lines-empty-line-after-comment-left-out]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-comment-in-joined-left-out]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-later-leaving-break-left-out]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-later-comment-kept]
[fixture: styles-and-classes/class-over-lines-empty-line-after-directive-joined]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-directive-line-kept]
[fixture:
styles-and-classes/class-over-lines-empty-line-after-directive-and-comment-left-out]
[fixture: styles-and-classes/class-over-lines-empty-line-before-comment-kept]
[test:
requirementDiagram: U+2028 and a line break between the names of a class
statement]

そこでは、1 つ目の並びの最後の名前は引用符を残します。
引用符がないと、後ろのクラスまで名前に含めてしまうからです。

[fixture: styles-and-classes/class-over-lines-last-name-keeps-quotes]

そこに残る改行の直後か、その後に続くコメント行の後にある、
互いに接するディレクティブの行は、
ディレクティブが取り除かれると字下げだけになります。
`tabWidth: 0` で `useTabs` がないと段の字下げは空なので、
その行のディレクティブの前には空白を 1 つ印字します。
対象にする版の一部が、
空白のない形を拒否するからです（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。
ディレクティブの間に空白がある行にも、
行の始まりがそろうように同じ空白を印字します。

[fixture:
styles-and-classes/class-over-lines-directive-line-zero-width] [fixture:
styles-and-classes/class-over-lines-directive-lines-after-comment-zero-width]
[fixture:
styles-and-classes/class-over-lines-directive-line-zero-width-tabs]

ディレクティブを含む名前は `style-word` ではありません。
style の文脈では、単位の中のディレクティブを拒否するからです。

[fixture: styles-and-classes/class-name-with-directive-kept]

コメント行の隣の改行は残し、コメントと構造の続きの行を 1 段深く置きます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。

[fixture: styles-and-classes/class-over-lines-with-comment-line-kept]

入力
([styles-and-classes/class-def-names-input.mmd](../tests/fixtures/requirement/styles-and-classes/class-def-names-input.mmd)):

```mmd
requirementDiagram
classDef a ,b ,  c fill:red
classDef default fill:#f9f,stroke-width:4px
classDef "d" fill:red
```

出力
([styles-and-classes/class-def-names-output.mmd](../tests/fixtures/requirement/styles-and-classes/class-def-names-output.mmd)):

```mmd
requirementDiagram
  classDef a, b, c fill: red
  classDef default fill: #f9f, stroke-width: 4px
  classDef d fill: red
```

入力
([styles-and-classes/styles-as-written-input.mmd](../tests/fixtures/requirement/styles-and-classes/styles-as-written-input.mmd)):

```mmd
requirementDiagram
style r fill : #f9f , stroke:#333
style r stroke-dasharray: 5 5
style r fill:red   ,   stroke:blue
style r   fill: red;
```

出力
([styles-and-classes/styles-as-written-output.mmd](../tests/fixtures/requirement/styles-and-classes/styles-as-written-output.mmd)):

```mmd
requirementDiagram
  style r fill: #f9f, stroke: #333
  style r stroke-dasharray: 5 5
  style r fill: red, stroke: blue
  style r fill: red;
```

入力
([styles-and-classes/class-over-lines-joined-input.mmd](../tests/fixtures/requirement/styles-and-classes/class-over-lines-joined-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
class r
c
class r c
,d
class r
c,d
class r c ,
d
```

出力
([styles-and-classes/class-over-lines-joined-output.mmd](../tests/fixtures/requirement/styles-and-classes/class-over-lines-joined-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  class r c
  class r c, d
  class r c, d
  class r c, d
```

入力
([styles-and-classes/class-over-lines-kept-input.mmd](../tests/fixtures/requirement/styles-and-classes/class-over-lines-kept-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
class r
c d
class r
c.d
class r
c#d
```

出力
([styles-and-classes/class-over-lines-kept-output.mmd](../tests/fixtures/requirement/styles-and-classes/class-over-lines-kept-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  class r
    c d
  class r
    c.d
  class r
    c#d
```

### 方向

方向の行は、`direction` とその値、
その前後にある mermaid.js が読まないテキストからなります。
テキストの中の空白とタブの連なりは、
空白 1 つで印字します（詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照）。
テキストと `direction` の間は、離れて書かれていれば空白 1 つ、
`direction` と値の間も空白 1 つにしますが、
これは [規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
2 つのものの間のキーワードの両側と、
キーワードとそれが取るものの間に空白 1 つを与えるためです。
値の `tb`、`bt`、`rl`、`lr` は大文字で印字します。
mermaid.js の文書の例は大文字だけで書くので、
[規則 3](./printed-form.ja.md#3-綴り) がその形を取るためです。
詳しくは [同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)
を参照してください。

[fixture: direction/spacing] [fixture: direction/spaces-around]
[fixture: direction/text-collapsed]
[fixture: direction/text-inner-whitespace-collapsed]
[fixture: direction/text-both-sides-inner-whitespace-collapsed]
[fixture: direction/case-one-form]

`direction` と値の間の U+2028 と U+2029 も、
[行区切り](./sequence.ja.md#行区切り)の節が残す所を除いて、
その 1 つの空白として印字します。
[4 節](./printed-form.ja.md#4-どの決まりも形を決めない所)が、
単位の間の空白文字にこの形を与えます。

[test: U+2028 between direction and its value in a requirement diagram]
[test: U+2029 between direction and its value in a requirement diagram]

値が使われる向きの指定の行の中の U+2028 か U+2029 は、次の場合に残ります。
後ろの文字列が、次の U+2028、U+2029、改行までに `direction` を持ち、
その後の値を mermaid.js が行の値より先に試す場合です。
`direction` と値の間の空白が改行、U+2028、U+2029 を含んでいても同じです。
ディレクティブは除いて読みます。
mermaid.js は大文字小文字を区別せず、`TB`、`BT`、`RL`、`LR` の順に試し、
行にあるもののうち最初の値が向きになります。
この文字を空白に替えると、`direction LR`、U+2028、
`[direction TB]` は向きが `TB` になります。

[test: requirement: U+2028 in a direction line before a value that is tried first, in a requirement diagram]
[test: requirement: U+2029 in a direction line before a value that is tried first, in a requirement diagram]
[test: requirement: U+2028 in a direction line before `BT`, in a requirement diagram]
[test: requirement: U+2028 in a direction line before `RL`, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a value in lower case, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a `direction` whose value stands after another U+2028, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a `direction` that holds a directive, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a value that is tried later, in a requirement diagram]
[test: requirement: U+2028 in a direction line before the same value, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a value past the next U+2028, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a `direction` whose value stands after a U+2029, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a value past the next U+2029, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a value past the next line break, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a `direction` whose value stands after a line break, in a requirement diagram]

向きの指定の行の値が使われるのは、図の中で後に別の向きの指定の行がない場合です。
`%%` で始まり、それだけの行に印字してコメントになる向きの指定の行も、
数えません（[1 行に 1 文](#1-行に-1-文)を参照）。
そのように印字するのが、空白を印字すると前の行がその値になるためである場合、
前の行は空白で印字します。
ほかの行には当たりません。

[test: requirement: U+2028 in a direction line that another follows, in a requirement diagram]
[test: requirement: U+2028 in a direction line that follows another, in a requirement diagram]
[test: requirement: two direction lines with a U+2028 that a third follows, in a requirement diagram]
[test: requirement: U+2028 in a direction line that another with a U+2028 follows, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a `%%` line that is printed as a comment, in a requirement diagram]
[test: requirement: U+2028 in a direction line before a `%%` line that stays on its line, in a requirement diagram]
[test: requirement: puts a direction line that starts with %% on a line of its own where a space gives its value to the line before]

`direction` と値の間が 1 行に印字されない場合も当たりません。
コメント行がある場合や、ディレクティブの横に改行がある場合です。
残る U+2028 か U+2029 がある場合も当たりません。
最初の `direction` から読む行は、
それを越えて後の `direction` に届かないためです。
ディレクティブの中の改行は数えません。
mermaid.js は行を読む前にディレクティブを取り除くためです。
横の U+2028、U+2029 とともに空白で印字する改行は、行を止めません。

[test: requirement: U+2028 in a direction line after a kept U+2028 before its value, in a requirement diagram]
[test: requirement: U+2028 in a direction line after a comment line before its value, in a requirement diagram]
[test: requirement: U+2028 in a direction line after a U+2028 and a line break before its value, in a requirement diagram]
[test: requirement: U+2028 in a direction line after a line break before its value, in a requirement diagram]
[test: requirement: U+2028 in a direction line after a directive and a line break before its value, in a requirement diagram]
[test: requirement: U+2028 in a direction line after a U+2029, a directive, and a line break before its value, in a requirement diagram]
[test: requirement: U+2028 in a direction line after a directive before its value, in a requirement diagram]
[test: requirement: U+2028 in a direction line after a directive that holds a line break before its value, in a requirement diagram]
[test: requirement: U+2029 in a direction line after a line break that a semicolon keeps before its value, in a requirement diagram]

次の行に書かれた値は、`direction` の後ろに寄せて 1 行にします。
ただし、下で述べるとおり、1 行にすると別の向きになる所、文が後の行を取り込む所、
向きの行が分かれる所、
整形ツールが書くのと違う形の向きの行ができる所では改行を残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
`direction` とその値の間の空白とタブに、空白 1 つを与えます。
Prettier は `return  x` を `return x;` と印字します。
規則 1 から 3 はそこの改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: direction/value-on-next-line-joined]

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
[test: U+2028 in the indentation of the value after a directive and an ignored `;`, in a requirement diagram]
[test: U+2029 in the indentation of the value after a directive and an ignored `;`, in a requirement diagram]
[test: U+00A0 in the indentation of the value after a directive and an ignored `;`, in a requirement diagram]
[test: U+00A0 before the line break after a directive and an ignored `;` of a direction line, in a requirement diagram]
[test: U+2028 before the line break after a directive and an ignored `;` of a direction line, in a requirement diagram]
[test: U+2029 before the line break after a directive and an ignored `;` of a direction line, in a requirement diagram]

`direction` と値の間の改行は、1 行にすると別の向きになる所では残します。
値から次の U+2028、U+2029、改行までの文字列に、`direction` と、
その行の値より先に mermaid.js が試す値が続いている所です。
2 つの間の空白に改行、U+2028、U+2029 があっても同じです。
ディレクティブと、無視される `;` は除いて読みます。
残した行は通常の継続の字下げにし、行末の空白とタブは付けません。
`direction`、改行、`LR direction TB` は 2 行で印字します。
`direction LR direction TB` の向きが `TB` になるからです。
後の行が `TB direction LR` なら 1 行につなぎます。

[fixture:
direction/directive-before-an-earlier-value-kept]
[fixture: direction/value-before-one-tried-first-kept]
[fixture: direction/value-before-one-tried-later-joined]
[fixture: direction/value-before-one-tried-first-on-a-later-line-kept]
[fixture: direction/value-before-one-tried-first-after-an-empty-line-kept]
[fixture: direction/value-before-one-tried-first-with-a-directive-kept]
[fixture: direction/value-before-one-tried-first-with-a-semicolon-kept]
[fixture: direction/value-before-one-tried-first-after-a-description-block-kept]
[test: requirement: U+2028 after the value on a later line, before a `direction` with a value that is tried first, in a requirement diagram]
[test: requirement: U+2029 past a `direction` with a value that is tried first on the line of the value, in a requirement diagram]
[fixture: direction/value-before-a-split-one-tried-first-kept]

この行が向きを決めない所では、向きのためには改行を残しません。
図の文の中で別の方向の行が後に続く所と、この行が `%%` で始まり、
コメントとして印字される所です。
最後の方向の行は、`%%` で始まるときも向きを決めます。
それがないと向きが変わる所では、前の文の行に残るからです。
詳しくは [1 行に 1 文](#1-行に-1-文) にあります。

[fixture: direction/value-that-a-later-direction-follows-joined]
[fixture: direction/directive-before-an-earlier-value-that-a-direction-follows-joined]
[fixture: direction/value-before-a-percent-line-with-its-value-joined]
[fixture: direction/value-before-a-percent-line-with-the-joined-value-joined]
[fixture: direction/value-before-a-percent-line-with-a-third-value-joined]
[fixture: direction/value-before-a-percent-line-on-a-semicolon-line-joined]
[fixture: direction/percent-value-before-one-tried-first-that-is-a-comment-joined]
[fixture: direction/percent-value-before-one-tried-first-on-a-semicolon-line-kept]
[fixture: direction/percent-value-before-one-tried-first-after-a-description-block-kept]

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
[fixture: direction/percent-value-before-a-later-line-before-a-percent-line-kept]
[fixture: direction/percent-value-before-a-later-line-with-the-same-value-that-is-a-comment-joined]
[test: requirement: U+2028 past the `direction` that ends the line of the value, before a later line with that value, in a requirement diagram]
[test: requirement: U+2029 past the `direction` that ends the line of the value, before a later line with that value, in a requirement diagram]
[test: requirement: U+2028 before the `direction` that ends the line of the value, before a later line with that value, in a requirement diagram]
[test: requirement: U+2029 before the `direction` that ends the line of the value, before a later line with that value, in a requirement diagram]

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

1 行にすると mermaid.js が値の行の別の `direction` を読み、
その `direction` か値が整形ツールの書き方と違う所でも、
`direction` と値の間の改行は残します。
`LR direction lr` や `LR DIRECTION LR` のように大文字小文字が違う場合と、
`LR direc%%{x}%%tion LR` のように中にディレクティブがある場合です。
整形ツールは向きの行の `direction` を小文字で、値を大文字で印字するので、
もう一度整形すると、つないだ行が変わります。
中にディレクティブがある語は、構文エラーにします。
どの方向の文も同じです。
`direction`、改行、`LR direction lr` は改行を残します。
後の行が `LR direction LR` なら 1 行につなぎます。

[fixture: direction/value-before-a-lower-case-same-value-kept]
[fixture: direction/directive-before-a-lower-case-same-value-kept]
[fixture: direction/value-before-a-direction-with-a-directive-inside-kept]

1 行にするとできる `direction` の行の隙間を、
整形ツールが改行を残したときと違う形で書く所でも改行を残します。
そのままつなぐと、もう一度整形したときに行が変わるからです。
その隙間は、後ろの `direction` の前の隙間、値の前の隙間、
後ろにテキストが続く値の後の隙間です。
後ろの `direction` の前の隙間は、
文の値のほかのテキストがその前にある所で当たります。
そこの空白とタブの連なりは、どちらでも空白 1 つで印字するので、
改行を残しません。
詳しくは
[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)
を参照してください。
空白が 2 つある `LR foo  direction LR`、`LR direction  LR`、
`LR direction LR  foo` は、つなぎます。
空白 1 つでない、ほかの空白文字がある隙間は改行を残します。
改行しない空白がその例です。
値の前後の U+2028 と U+2029 は空白として印字するので、
これらがある所も改行を残します。
`LR direction%%{x}%% LR` も改行を残します。
requirement 図はそのディレクティブの前に空白を印字するからです。
`LR direction %%{x}%% LR` はつなぎます。

[fixture: direction/value-before-a-direction-with-two-spaces-joined]
[fixture: direction/value-before-two-spaces-before-a-later-direction-joined]
[test: requirement: U+2028 between the later `direction` and its value keeps the line break]
[test: requirement: a no-break space between the later `direction` and its value keeps
the line break]

コメントか、
`direction` の行より後の行の始めに立つディレクティブを含む方向の行は、
改行を残し、構造の続きの行を 1 段深く置きます。
行の終わりのディレクティブの後の改行は、上の決まりが残さない所ではつなぎます。
`direction %%{x}%%`、改行、`LR` は、`direction %%{x}%% LR` と印字します。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
U+2028 か U+2029 の後のコメント行がつなぐ行は、書かれたまま残します。
詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照してください。
二つの単位の間のディレクティブは、通常の隙間に空白があるとき、
その両側に空白 1 つずつを置きます。
[flowchart](./flowchart.ja.md#ディレクティブ)と同じです。

[fixture: direction/directive-and-comment-line-kept]
[fixture: direction/value-on-next-line-after-directive-before-direction-joined]
[fixture: direction/directive-at-line-end-joined]
[fixture: direction/value-on-next-line-before-directive-joined]
[fixture: direction/directive-at-the-start-of-the-value-line-kept]
[test: U+2028 and a comment line between direction and its value]
[test: U+2029 and a comment line between direction and its value]

字句解析器の方向の行の規則は行全体を取るので、`direction LR` で終わる関係文は、
前にテキストを持つ方向の行です。

[fixture: direction/after-relationship]

入力
([direction/text-collapsed-input.mmd](../tests/fixtures/requirement/direction/text-collapsed-input.mmd)):

```mmd
requirementDiagram
x   direction  RL   y  z
foo direction LR %% c
direction LR;
direction LRX
```

出力
([direction/text-collapsed-output.mmd](../tests/fixtures/requirement/direction/text-collapsed-output.mmd)):

```mmd
requirementDiagram
  x direction RL y z
  foo direction LR %% c
  direction LR;
  direction LRX
```

入力
([direction/case-one-form-input.mmd](../tests/fixtures/requirement/direction/case-one-form-input.mmd)):

```mmd
requirementDiagram
DIRECTION lr
Direction Tb
direction bt
direction Rl
```

出力
([direction/case-one-form-output.mmd](../tests/fixtures/requirement/direction/case-one-form-output.mmd)):

```mmd
requirementDiagram
  direction LR
  direction TB
  direction BT
  direction RL
```

### 1 行に 1 文

requirement の図には文を区切るものがなく、
mermaid.js は同じ行に続く文を読みます。
1 行に 2 つの文があると読みにくいため、各文は 1 行に 1 つ置きます。
[flowchart](./flowchart.ja.md#1-行に-1-文)、
[sequence](./sequence.ja.md#1-行に-1-文)、
[state](./state.ja.md#1-行に-1-文) の図も、1 行に 1 つの文を印字します。
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)がこの形を与えます。
`}` の後ろの文、
ヘッダーの後ろや `}` か文字列で終わる文の後ろの空の説明ブロック、
`style`・`classDef`・`class` 文の行末の文字列が始める文が、
それぞれの行に移ります。

[fixture: statements-one-per-line/header-then-empty-description-block]
[fixture: statements-one-per-line/after-closing-brace]
[fixture: statements-one-per-line/after-string-name]
[fixture: statements-one-per-line/empty-description-blocks]

1 行の 2 つの文の間にある閉じたディレクティブは、独立した行に置きます。
詳しくは
[2 つの文の間のディレクティブ](./compatibility.ja.md#2-つの文の間のディレクティブ)
を参照してください。
文の後の閉じていないディレクティブは、配置を書かれたまま残します。

[fixture: statements-one-per-line/directive-after-statement]
[fixture: statements-one-per-line/directive-after-statement-right-touching]
[fixture: statements-one-per-line/directive-after-statement-left-touching]
[fixture: directives/unclosed-after-statement-kept]

`style`・`classDef`・`class` 文の後も字句解析器は style の文脈にあるので、
その行の文字列が次の文を始め、その後の改行は `newline` ではなく、
その文を続けます。
`style r fill:red "r"` と、次の行の `:::c` は、r にクラス c を与えます。
この文は、各部を 1 行にして、自分の行に置きます。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。

[fixture: statements-one-per-line/string-continued-after-styles]

このような文がコメント行か、行の始めに立つディレクティブを含むときは、
1 行にできないので、前の文の行に残します。
`;` を含む行にあるときも同じで、その行は文を一緒に残すからです（下を参照）。
2 つの文はその行に残し、各部の間の空白は他の場所と同じに整えます。
2 つ目の文の改行は残し、続きの行は文の字下げに置きます。
`style r fill:red "r"`、コメント行、`:::c` は、`style r fill: red "r"`、
コメント行、`:::c` を上から順に並べて印字します。
U+2028 か U+2029 の後のコメント行が行を本文へつなぐときは、
その行を書かれたまま印字します（詳しくは
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。

文字列の中の改行とディレクティブは文字列の一部で、
文を結べない理由にはなりません。
そのような文は改行を残すので、
改行が後に続く名前は引用符を保ちます ([名前](#名前)を参照)。
[`class` 文](#スタイルとクラス)と同じく、
最初の改行より後の改行の前に空白かタブがあれば、空白を 1 つ残します。

[fixture:
statements-one-per-line/continued-with-directive-before-comment-line-quotes-kept]
[fixture:
statements-one-per-line/continued-with-space-before-later-break-kept] [fixture:
statements-one-per-line/continued-with-directive-in-string-joined] [fixture:
statements-one-per-line/continued-with-directive-after-line-break-in-string-joined]
[fixture: statements-one-per-line/continued-with-comment-line-formatted]
[fixture: statements-one-per-line/continued-with-directive-at-line-start-formatted]
[fixture: statements-one-per-line/continued-on-semicolon-line-formatted]
[fixture:
statements-one-per-line/continued-on-ignored-semicolon-line-indented]
[fixture: statements-one-per-line/continued-after-statement-over-lines-formatted]
[fixture:
statements-one-per-line/continued-after-class-with-comment-line-formatted]

`style r fill:#f00;"r"` では、`#` をコロンに接したまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)のとおりに、
コロンの後に空白を 1 つ置くと、`;` が取り除かれなくなり、
対象にする版の一部が `style r fill: #f00;"r"` を拒否します（詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)、
[mermaid.js の行の規則](../../spec/docs/common.ja.md#style-行と-classdef-行)
を参照）。

[fixture: statements-one-per-line/continued-on-ignored-semicolon-line-indented]

そのような文の行の終わりに立つディレクティブは、その改行を残しません。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。

[fixture: statements-one-per-line/continued-with-directive-joined]

このような文が、保持する `;` を含む行で終わるとき、
たとえば `:::c;` のクラス `c;` の `;` や、コメントの最後の文字があるときは、
`;` がないときと同じく、各部を 1 行にして、自分の行に置きます。
規則 1 から 3 はその改行に形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
その行で U+2028 か U+2029 の後にコメント行が始まるときは、
前の文からコメント行の終わりまでの行を、書かれたまま印字します。
自分の行に置くと文字列が単独になり、mermaid.js が拒否するからです。

[fixture: statements-one-per-line/string-continued-on-semicolon-line-joined]
[test: requirement/statements-one-per-line/continued-semicolon-class-comment-region-ls]
[test: requirement/statements-one-per-line/continued-semicolon-class-comment-region-ps]
[test: requirement/statements-one-per-line/continued-comment-semicolon-region-ls]
[test: requirement/statements-one-per-line/continued-comment-semicolon-region-ps]
[test: requirement/statements-one-per-line/continued-classdef-semicolon-comment-region-ls]
[test: requirement/statements-one-per-line/continued-class-semicolon-comment-region-ls]
[test: requirement/statements-one-per-line/continued-relationship-semicolon-comment-region-ls]
[test: requirement/statements-one-per-line/continued-semicolon-class-region-with-directive-ls]
[test: requirement/statements-one-per-line/continued-semicolon-class-region-then-comment-line-ls]
[test: requirement/statements-one-per-line/continued-semicolon-class-region-then-empty-line-and-statement-ls]
[test: requirement/statements-one-per-line/continued-semicolon-class-with-percent-then-whitespace-line]
[test: requirement/statements-one-per-line/continued-semicolon-class-region-then-whitespace-line-and-statement-ls]

保持する `;` を含む行は、その行の文をそのまま一緒に残します。
ただし、分けても読みが変わらない説明ブロックの所で分ける場合は別です。
詳しくは [`;` を含む行](./compatibility.ja.md#-を含む行) を参照してください。
`style`、`:`、`#` がこの順に現れ、`:` と `#` の間に空白がないとき、
mermaid.js の行の規則は `#` の後の最後の `;` を取り除きます。
そのため、文を別の行に移すと、規則が `;` を無視しなくなったり、
別の `;` を無視したりします。
`a - satisfies -> "style:#x" accDescr {} e - satisfies -> f;g` では、
ブロックに `:` の形がなく、2 つ目の関係の右は `fg` ですが、
`f;g` が単独の行にあると、右は `f;g` です。
そのため、そのような行の文は同じ行に残し、文の間の空白はほかと同じに整形し、
保持する `;` は書かれたまま残します。
スタイルの終端を削除した行では、
前のブロックの閉じ括弧とスタイルを別の行にします。
閉じたディレクティブの中の `;` については、
[`;` を含む行](./compatibility.ja.md#-を含む行)を参照してください。

[fixture: statements-one-per-line/semicolon-line-kept]
[fixture: statements-one-per-line/dropped-style-terminator-splits-line]

入力
([statements-one-per-line/header-then-empty-description-block-input.mmd](../tests/fixtures/requirement/statements-one-per-line/header-then-empty-description-block-input.mmd)):

```mmd
requirementDiagram accDescr {}
requirement r {
id: 1
}
```

出力
([statements-one-per-line/header-then-empty-description-block-output.mmd](../tests/fixtures/requirement/statements-one-per-line/header-then-empty-description-block-output.mmd)):

```mmd
requirementDiagram
  accDescr {}
  requirement r {
    id: 1
  }
```

入力
([statements-one-per-line/string-continued-after-styles-input.mmd](../tests/fixtures/requirement/statements-one-per-line/string-continued-after-styles-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
style r fill:red "r"
:::c
classDef c fill:red "r"
:::c
class r c "r"
- satisfies -> b
class r c "r"
:::d
```

出力
([statements-one-per-line/string-continued-after-styles-output.mmd](../tests/fixtures/requirement/statements-one-per-line/string-continued-after-styles-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  style r fill: red
  r:::c
  classDef c fill: red
  r:::c
  class r c
  r - satisfies -> b
  class r c
  r:::d
```

入力
([statements-one-per-line/semicolon-line-kept-input.mmd](../tests/fixtures/requirement/statements-one-per-line/semicolon-line-kept-input.mmd)):

```mmd
requirementDiagram
requirement a {
id: 1
text: t
risk: low
verifymethod: test
}
element "style:#x" {
type: t
}
element e {
type: t
}
element "f;g" {
type: t
}
element fg {
type: t
}
a - satisfies -> "style:#x" accDescr {}   e - satisfies -> f;g
```

出力
([statements-one-per-line/semicolon-line-kept-output.mmd](../tests/fixtures/requirement/statements-one-per-line/semicolon-line-kept-output.mmd)):

```mmd
requirementDiagram
  requirement a {
    id: 1
    text: t
    risk: low
    verifymethod: test
  }
  element "style:#x" {
    type: t
  }
  element e {
    type: t
  }
  element "f;g" {
    type: t
  }
  element fg {
    type: t
  }
  a - satisfies -> "style:#x" accDescr {} e - satisfies -> f;g
```

`direction` の前の文字が `%%` で始まる方向の文は、
説明ブロックの後の `%% direction LR` がその例で、行の先頭ではコメントになり、
mermaid.js が取り除きます。
そのような文は、次の 2 つのときに前の文の行に残し、
その行の文はまとめて残します。
1 つは文の中にコメント行があるときと、`direction` と値の間の改行が残るときで、
行の規則が無視する `;` より後のディレクティブに続く改行がその例です。
このとき 1 行目がコメントになると、後の文字が取り残されます。
ディレクティブの中の改行は数えません。
mermaid.js がディレクティブをコメント行より先に取り除くためです。
残らない改行は、文を単独の行に移すときも、ほかの方向の行と同じようにつなぎ、
そこにあるディレクティブは書かれたまま残します。
もう 1 つは図の最後の方向の文で、それがないと方向が変わるときです。
方向が変わらないのは、前にある文のうち文として残る最後の方向の文が、
印字した形で同じ値になる場合か、値の後の U+2028 か U+2029 を、
ほかの決まりが空白で印字して、同じ値になる場合です。
後の場合は、空白を印字します（[方向](#方向)）。
その文の `direction` と値の間の改行は、印字した形で数えます。
無視される `;` のそばのように、ほかの決まりで改行が残る所と、
1 行にすると後の行を取り込む所、向きの行が分かれる所、
整形ツールが書くのと違う形の向きの行ができる所（[方向](#方向)）では残り、
ほかの所では 1 行につなぎます。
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
名前の引用符も、残すほかの行と同じく残します。

[test: requirement: keeps the second of two direction lines after blocks with a directive]
[test: requirement: keeps a direction line that a directive with a line break splits on its line]
[test: requirement: puts a direction line over lines that starts with %% on a line of its own where it gives the direction that the diagram has]
[test: requirement: keeps a direction line where a line that a comment joins gives another direction]
[test: requirement: keeps U+2029 inside an empty description block after a closing brace before a direction line]
[test: requirement: prints {} for an empty description block with U+2029 at the first column before a title that holds a direction]
[test: requirement: keeps U+2029 inside an indented empty description block before a title that holds a direction]
[test: requirement: keeps the quotes of a name on the line of a direction line that stays]
[test: requirement: keeps a direction line that starts with %% on the line of a description block]
[test: requirement: keeps a direction line that starts with %% after a description block over lines]
[test: requirement: keeps a direction line that starts with %% after a relationship]
[test: requirement: keeps a direction line with a directive before %% on its line]
[test: requirement: keeps a direction line that starts with %% after a description block with a directive]
[test: requirement: puts a direction line that starts with %%{ on a line of its own]
[test: requirement: puts a direction line with a word before it on a line of its own]
[test: requirement: puts a direction line that starts with %% on a line of its own where a later direction follows]
[test: requirement: puts a direction line that starts with %% on a line of its own where it gives the direction that the diagram has]
[test: requirement: keeps only the last of two direction lines that start with %% on its line]
[test: requirement: keeps a direction line over lines that starts with %%]
[test: requirement: keeps the last direction line where an earlier one stays by a `;`]
[test: requirement: puts a direction line on a line of its own where an earlier one that stays gives the same direction]
[test: requirement: puts a direction line that starts with %% on a line of its own where a space gives its value to the line before]
[test: requirement: joins a direction line that starts with %% that a line break beside a directive splits]
[test: requirement: puts a direction line that starts with %% and holds a directive with a line break on a line of its own]
[test: requirement: keeps a direction line that starts with %% where the line before is printed as written]
[test: requirement: keeps a direction line that starts with %% that a comment line after its value splits]
[test: requirement: keeps a direction line that starts with %% where a comment joins the line of the value before]
[fixture: statements-one-per-line/percent-direction-directive-over-lines-split]
[fixture: statements-one-per-line/percent-direction-over-lines-after-a-description-block]
[fixture:
statements-one-per-line/percent-direction-with-an-ignored-semicolon-and-a-directive-at-a-line-break-kept]
[fixture: statements-one-per-line/percent-direction-with-a-directive-at-a-line-break-after-a-description-block-joined]
[fixture:
statements-one-per-line/percent-direction-after-a-description-block-on-the-line-where-a-class-statement-ends]
[test: requirement: a %% direction statement joined after a directive and U+2028]
[fixture: statements-one-per-line/percent-direction-after-a-description-block-and-a-quoted-name-split]
[fixture: direction/value-on-a-line-with-a-semicolon-before-a-percent-line-kept]
[fixture: direction/value-on-a-line-with-a-semicolon-before-a-percent-line-with-its-value-kept]

前の行で始まる `class` 文がそのような行で終わるときは、
行を書かれたまま印字します。
1 行につなぐと、mermaid.js はそのテキストを拒否するからです。

[test: requirement: keeps as written a class statement over lines that a direction line starting with %% follows]

### 空行

連続する空行は 1 つにし、図の先頭と末尾、本体の先頭と末尾の空行は落とします。
ただし、次の段落で述べる空行は除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与える形です。
Prettier は空行の連なりを 1 つにし、
ファイルやブロックの初めと終わりの空行を落とします。
空白とタブだけの行は、見出しの後、本体の中、文と文の間、コメント行の周り、
テキストの末尾で、空行です。
Prettier は、空白とタブだけの行を空行として印字するので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この形を与えます。
ほかの規則が空白を書かれたまま残す所は別で、
値やテキストのブロックの行などがそうです。
改ページ、垂直タブ、U+00A0、U+3000、U+2028、U+2029 だけの行も、
同じ所で空行です。

[fixture: blank-lines/collapsed] [fixture: blank-lines/between-fields-collapsed]
[fixture: blank-lines/header-and-end-of-text-dropped]
[fixture: blank-lines/body-edges-dropped]
[fixture: blank-lines/whitespace-only-lines]
[fixture: blank-lines/whitespace-only-lines-in-places]
[test: requirement whitespace-only line of a space and a tab]
[test: requirement whitespace-only line of a form feed]
[test: requirement whitespace-only line of a vertical tab]
[test: requirement whitespace-only line of U+00A0]
[test: requirement whitespace-only line of U+3000]
[test: requirement whitespace-only line of U+2028]
[test: requirement whitespace-only line of U+2029]

スタイルの後の文字列が始める文 ([1 行に 1 文](#1-行に-1-文)を参照) は、
`class` 文 ([スタイルとクラス](#スタイルとクラス)を参照) と同じく、
語の間の最初の改行まではスタイルの文脈で読まれます。
そのため、その改行が残るときは直後に、
コメント行が続くときはその最後の行の直後に、空行を印字しません。
それより後の空行は残します。

[fixture: statements-one-per-line/continued-with-whitespace-only-line-dropped]
[fixture:
statements-one-per-line/continued-on-semicolon-line-with-whitespace-only-line-dropped]
[fixture:
statements-one-per-line/continued-with-directive-and-whitespace-only-line-joined]
[fixture:
statements-one-per-line/continued-with-empty-line-after-later-comment-kept]

ここでも `tabWidth: 0` で `useTabs` でないときは、その改行の直後か、
そのコメント行の直後に続くディレクティブの行の前に、空白を 1 つ印字します。
対象にする版の一部が、空白のない形を拒否するためです（詳しくは、
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照）。

[fixture: statements-one-per-line/continued-with-directive-line-zero-width]
[fixture:
statements-one-per-line/continued-with-directive-lines-after-comment-zero-width]
[fixture:
statements-one-per-line/continued-with-directive-line-zero-width-tabs]

mermaid.js が引用符のない
`title`（大文字小文字は問いません）で終わると読む行の後は、
そのままでは次の行が題と読まれ、図が拒否される所で、空行を 1 つ印字します。
この語は、関係文の右の名前、`:::` の後の最後のクラス、
残る改行より後にある `class` 文の最後のクラス、`id`、`text`、`type`、
`docRef` の値のどれかです。
mermaid.js は、`title`、空白文字 1 つ（改行も含みます）、`#`、`;`、
改行のどれでもない文字（1 文字以上）を、
題として読みます
([文の文脈](../../spec/docs/diagrams/requirement.ja.md#文の文脈)の規則 1)。
空行があると、最初の改行の次の文字は改行になります。
次の行は、文、フィールド、`#` コメント、ディレクティブの行、
本体の `}` のどれでもかまいません。

[fixture: comments/title-as-target-before-hash]
[fixture: accessibility-statements/title-after-class-and-space]
[fixture: directives/class-kept-on-lines-title-before-hash]
[fixture: blank-lines/title-as-id-value]
[fixture: blank-lines/title-as-text-value]
[fixture: blank-lines/title-as-final-value]
[fixture: blank-lines/title-as-docref-value]
[fixture: blank-lines/title-in-mixed-case]
[fixture: directives/title-before-ignored-semicolon-and-space]
[fixture: blank-lines/title-before-directive-line]

mermaid.js は `%% c` のようなコメント行を、
直前の空行やディレクティブだけの行と一緒に取り除きます。
こうしたコメント行が続くときは、必要な空行を最後のコメント行の後に置きます。
`%%` だけの行は mermaid.js が取り除かないので、その前に空行を置きます。

[fixture: blank-lines/title-as-final-value-before-comment]
[fixture: directives/directive-after-title-before-comment]
[fixture: directives/spaced-directives-after-title-and-comment]
[fixture: blank-lines/title-before-bare-percents]

空行がなくても mermaid.js が題と読まない所には、空行を足しません。
`title` の後の同じ行に空白が残る所、次の行が 1 桁目から `#` コメントで始まる所、
次の行が 1 桁目から始まる、空白を挟まないディレクティブだけの行である所、
そして図の末尾です。
引用符で囲んだ名前と値、`class`、`classDef`、
`style` のキーワードと同じ行の名前は、別の文脈で読まれます。

[fixture: directives/after-spaced-directive-after-title]
[fixture: blank-lines/title-before-hash-at-first-column-zero-width]
[fixture: directives/comment-line-after-relationship-to-title]
[fixture: blank-lines/title-at-end-of-diagram]
[fixture: directives/after-quoted-title]
[fixture: comments/title-in-class-before-hash]
[fixture: directives/after-class-definition-value-title]
[fixture: directives/after-style-value-title]

コメント行とディレクティブの行の前後の空行も、同じに扱います。

[fixture: blank-lines/around-comment-and-directive-lines]

入力
([blank-lines/collapsed-input.mmd](../tests/fixtures/requirement/blank-lines/collapsed-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}



element e {
}


a - satisfies -> b
```

出力
([blank-lines/collapsed-output.mmd](../tests/fixtures/requirement/blank-lines/collapsed-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }

  element e {
  }

  a - satisfies -> b
```

入力
([blank-lines/between-fields-collapsed-input.mmd](../tests/fixtures/requirement/blank-lines/between-fields-collapsed-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1



text: t
}
```

出力
([blank-lines/between-fields-collapsed-output.mmd](../tests/fixtures/requirement/blank-lines/between-fields-collapsed-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1

    text: t
  }
```

### 空の説明ブロック

空のブロック `accDescr {}` は何も変えません。
文の始まる所では独立した文で、
requirement と element の本体の行では本体の項目です。
`{` の直後、フィールドの前、文字列かキーワードの値の後、`}` の前、
単独の行にあるものがそうです。
どれも自分の行に置き、本体のフィールドは 1 行に 1 つ置きます。

[fixture: empty-description-blocks/as-statement]
[fixture: empty-description-blocks/after-header]
[fixture: empty-description-blocks/in-body-own-lines]
[fixture: empty-description-blocks/in-body-before-closing-brace]
[fixture: empty-description-blocks/in-body-alone]

内側が空白だけなら、タブ、改行、Unicode の空白を含めて `{}` と印字します。
囲む空白を要する本文がないためです。
空白とタブの内側については、
Prettier が `x = { }` を `x = {}` と印字するのと同じで、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
すでに空の内側は空のままです。
キーワードと開始括弧の間には空白を 1 つ置き、
`accDescr{  }` は `accDescr {}` にします。
Prettier は、
ブロックを開く `{` の前に空白を 1 つ置いて印字する（`class A{}` を `class A {}`
と印字する）ので、[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
空白とタブにこの空白を与えます。

[fixture: empty-description-blocks/empty-whitespace-interiors]
[test: requirement Unicode and tab interiors]
[test: requirement body Unicode and tab interiors]
[fixture: empty-description-blocks/inner-whitespace-collapsed]
[fixture: empty-description-blocks/inner-whitespace-joined]
[fixture: empty-description-blocks/touching-kept]
[fixture: empty-description-blocks/in-body-over-lines-joined]

ディレクティブかコメント行を含むブロックは、その内容を保ちます。
空行の形は、共通の節に従います。
詳しくは [説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
を参照してください。
独立した注釈をブロックの 1 段内側に置き、
独立した `}` は `{` のある行にそろえます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
Prettier がブロックの閉じ行を開始行と同じ段に印字するのと同じく、
この閉じ行の段を与えます。
requirement と element の本文にある空のブロックも同じです。

[fixture: empty-description-blocks/in-body-with-directive-line]
[fixture: empty-description-blocks/with-directive-or-comment-line-kept]
[fixture: empty-description-blocks/in-body-with-comment-line-kept]
[fixture: empty-description-blocks/in-body-with-directive-kept]

入力
([empty-description-blocks/in-body-own-lines-input.mmd](../tests/fixtures/requirement/empty-description-blocks/in-body-own-lines-input.mmd)):

```mmd
requirementDiagram
requirement r { accDescr {}
id: "1" accDescr {}
accDescr {} text: t
risk: low accDescr {   }
}
```

出力
([empty-description-blocks/in-body-own-lines-output.mmd](../tests/fixtures/requirement/empty-description-blocks/in-body-own-lines-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    accDescr {}
    id: 1
    accDescr {}
    accDescr {}
    text: t
    risk: low
    accDescr {}
  }
```

入力
([empty-description-blocks/inner-whitespace-joined-input.mmd](../tests/fixtures/requirement/empty-description-blocks/inner-whitespace-joined-input.mmd)):

```mmd
requirementDiagram
accDescr {     }
accDescr {


}
accDescr   {}
```

出力
([empty-description-blocks/inner-whitespace-joined-output.mmd](../tests/fixtures/requirement/empty-description-blocks/inner-whitespace-joined-output.mmd)):

```mmd
requirementDiagram
  accDescr {}
  accDescr {}
  accDescr {}
```

### アクセシビリティの文

`accTitle` と `accDescr` の `:` はキーワードに接し、後ろに空白 1 つを置きます。
テキストの両端の空白は落とします。
`accDescr` のテキストの中の空白とタブの連なりは、空白 1 つにして印字します。
（[同じに描かれるテキスト中の空白の連なり](./compatibility.ja.md#同じに描かれるテキスト中の空白の連なり)）。
`accTitle` の連なりは、対象にするどの版も、
ブラウザがツールチップとして表示する title に描くので、
書かれたまま残します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。

[fixture: accessibility-statements/colon-touches-keyword]
[fixture: accessibility-statements/title-and-description]
[fixture: accessibility-statements/inner-runs-collapsed]
[fixture: accessibility-statements/acctitle-runs-kept]
[test: requirement accTitle runs beside U+2028, U+2029, and U+00A0]

テキストの中の `;`、`#`、`%%` は文字です。

[fixture: accessibility-statements/special-characters-in-text]

後の行に書かれたテキストは、`:` の後ろに寄せて 1 行にします。
テキストの前にコメント行があるときは、キーワードとコロンの間でも、
コロンとテキストの間でも、改行を残し、コメントと後ろの行を 1 段深く置きます。
この列の理由は、
[規則 4](./printed-form.ja.md#4-どの決まりも形を決めない所)にあります。
コメントは行の終わりまでを取るので、その後ろは次の行に置きます。
Prettier も、行コメントの後ろのものを次の行に印字します。
`accTitle: %% c T` の題は `%% c T` になり、`accTitle %% c : T`、
`accTitle %% c` の次の行に `: T`、
`accTitle: %% c` の次の行に `T` を置いた形は拒否されます。
`accTitle` と `accDescr` のコロンはキーのコロンなので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、空白とタブについて、
`accTitle: text` の形を与えます。
コロンの前に空白を置かず、後ろに空白を 1 つ置き、
コロンやテキストが後の行に書かれていても同じです。
ただし、コロンの前かテキストの前にコメント行があるときは、
その後ろは自分の行に 1 段深く残ります。
詳しくは
[コロンがどの種類かの決め方](./printed-form.ja.md#コロンがどの種類かの決め方)
の、図のタイトルと説明の行を参照してください。

[fixture: accessibility-statements/text-on-next-line-joined]
[fixture: accessibility-statements/text-with-comment-line-kept]
[fixture: accessibility-statements/comment-line-before-colon-kept]
[fixture: accessibility-statements/description-comment-line-before-colon-kept]
[fixture: accessibility-statements/description-text-with-comment-line-kept]

`accDescr { ... }` ブロックの後続の本文行は、`{` のある行の内側に 1 段字下げし、
LF 直後の ASCII 空白とタブだけを置き換えます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの段を与えます。
mermaid.js はこれらの行を字下げなしで読むので、これらはブロックの中の行で、
それを開く行より 1 段深く置くからです。
mermaid.js は説明から行送り後の字下げを除きます。
ディレクティブの内部は保ちます。
`accDescr` ブロック内の行は、
[説明ブロックの字下げ](./compatibility.ja.md#説明ブロックの字下げ)
に従って出力します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
テキストの行の間の空行の形を与えます。
ブロックの中の文と同じく、空行の連なりは空行 1 つにし、
ブロックの頭にも終わりにも空行を置きません。
Prettier が関数本体の文を印字する形です。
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
最後のテキスト行の行末の空白とタブは、閉じ括弧が自分の行にあるときは落とし、
同じ行で閉じ括弧が続くときは空白 1 つで印字します。
独立した行の `}` は、`{` のある行と同じ段に置きます。
この深さは、[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier がブロックを閉じる行を、そのブロックを開く行と同じ段に印字する形です。
ただし、2 行目以降が `*` で始まるディレクティブは例外で、
その行の先頭の空白が変わります。
詳しくは [ディレクティブ](./flowchart.ja.md#ディレクティブ) を参照してください。

[test: accessibility blocks: requirement runs before an ignored semicolon that text follows]
[test: accessibility blocks: requirement runs before an ignored semicolon in a text of two lines]
[test: accessibility blocks: requirement runs before an ignored semicolon that only a directive follows]
[test: accessibility blocks: requirement no-break space before a comment line stays]
[test: accessibility blocks: requirement no-break space before a directive line after text stays]
[test: accessibility blocks: requirement no-break space in a block printed with the colon is left out]
[test: accessibility blocks: requirement no-break space on the line of the brace before a comment line]
[fixture: accessibility-statements/block-run-before-ignored-semicolon]
[fixture: accessibility-statements/block-lines-kept]
[fixture: accessibility-statements/block-comment-and-empty-lines-at-the-ends-dropped]
[fixture: accessibility-statements/block-trailing-whitespace]
[fixture: accessibility-statements/block-trailing-whitespace-closer-on-the-text-line]
[fixture: accessibility-statements/block-trailing-tab]
[fixture: accessibility-statements/block-trailing-before-comment-line]
[fixture: accessibility-statements/block-trailing-before-directive-line]
[fixture: accessibility-statements/block-trailing-before-closed-directive]
[fixture: accessibility-statements/block-trailing-semicolon]
[fixture: accessibility-statements/block-trailing-text-on-brace-line]
[test: accessibility blocks: requirement no-break-space-at-line-ends]
[test: accessibility blocks: requirement no-break-space-before-brace-one-space]
[test: accessibility blocks: requirement line-separator-at-the-end-of-a-block-on-one-line]
[test: accessibility blocks: requirement line-separator-after-the-opening-brace]
[test: accessibility blocks: requirement whitespace-before-line-separators-kept]
[fixture: accessibility-statements/blank-line-run-collapsed]
[test: accessibility blocks: requirement whitespace-at-the-end-of-the-text]
[test: accessibility blocks: requirement line joined by a comment line keeps its spaces]
[test: accessibility blocks: requirement line joined by a comment line before the brace]

1 行のブロックは、
[1 行の説明ブロック](./compatibility.ja.md#1-行の説明ブロック) に従います。

[fixture: accessibility-statements/block-text-on-opening-line]

字句解析器は、続く文の規則より前に、
`accTitle` と `accDescr` の後に方向の行を読みます。
1 桁目の `accTitle: direction LR` はタイトルで、字下げすると、
`direction` の前にテキスト `accTitle:` を持つ方向の行です。
そのため、`accTitle`、`accDescr:`、`accDescr {` の文で、
印字する最初の行に `direction` と、1 つ以上の空白と、`TB`、`BT`、`RL`、
`LR` のどれか（大文字小文字は問わない）があるものは、1 桁目を保ちます。
`accTitle: direction LR` を字下げすると、
対象にする版の一部でアクセシビリティのテキストが変わるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
行は、ディレクティブとコメント行を除いて字句解析器が読むとおりに判断します。

[fixture: accessibility-statements/first-column-kept]
[fixture: accessibility-statements/first-column-description-kept]

後の行に書かれたテキストは `:` の後ろに寄せるので、`accTitle:`、改行、
`direction LR` は、`accTitle:` が字下げの後に書かれていた場合も、
1 桁目の `accTitle: direction LR` として印字します。
`accTitle: direction LR` を字下げすると、
対象にする版の一部でアクセシビリティのテキストが変わるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
`:` の前にディレクティブがあっても同じです。

[fixture: accessibility-statements/first-column-text-brought-to-the-colon-from-indentation]
[fixture: accessibility-statements/first-column-text-brought-to-the-colon-after-directive]
[test: U+2028 between a directive and the colon of an accessibility title before a direction in a requirement diagram]
[test: U+2029 between a directive and the colon of an accessibility title before a direction in a requirement diagram]
[fixture: accessibility-statements/first-column-text-brought-to-the-colon-with-semicolon]

そのような方向を含まない行は、ほかの文と同じに字下げします。

[fixture: accessibility-statements/first-column-not-needed]

行全体で判断します。
同じ行にほかの文が続く場合（`accDescr {x}; title direction RL`）も、
字句解析器は行頭から行全体を読むので、その文にある `direction` も数えます。

[fixture: accessibility-statements/semicolon-line-with-direction-text-first-column]

別の文の後ろにある `accTitle:` か `accDescr:` の文は、
ほかの文と同じく行に単独で置き、
テキストを `:` に寄せると `direction` を持つものは、
上のとおり 1 列目から始めます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの文は行に単独で置きます。
Prettier もブロックの文をそう印字します。

[fixture: accessibility-statements/direction-text-statement-on-its-own-line]

その文が始まる行かテキストの行に `;` か `%%` があるときは、
テキストを次の行に残します。
行の字下げは書かれたまま残します。
ただし `;` のために文が書かれたまま残るときは、
後の行を [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)のとおりに、
字下げします。
行の中の空白は、ふつうに整えます。
`accDescr {x}    accTitle:` は、`accDescr { x } accTitle:` になります。
`;` は行全体と一緒に読まれます。
ディレクティブは文の行に印字され、mermaid.js はそれを取り除いて、
後ろに続く文を字下げの後の文として読みます。
その文の前に同じ行でディレクティブがあるときは、1 回だけ印字します。
閉じていないディレクティブ（次の行を取ります）も、
同じ行にある閉じたディレクティブも同じです。

[fixture: accessibility-statements/direction-text-after-closed-directive-on-the-line]
[fixture: accessibility-statements/direction-text-after-unclosed-directive]
[fixture: accessibility-statements/direction-text-with-semicolon-after-a-statement-kept]
[fixture: accessibility-statements/direction-text-of-accdescr-after-directive]
[fixture: accessibility-statements/direction-text-whitespace-in-the-line-formatted]
[fixture: accessibility-statements/direction-style-text-line-indented-kept]

行頭の `}` より前にある閉じたディレクティブと、
閉じたディレクティブの前にある閉じていないディレクティブは、
その閉じる行より前の行に印字します。
自分の行に移る `}` の前にある、説明ブロックのテキストも同じです。
そのため、閉じる語の後に続く文の行にはそれらがないものとして扱い、
閉じる語から文の本文が終わる行の末尾までにほかの `;` も `%%` もなければ、
その文は 1 列目の行に置きます。

[fixture: accessibility-statements/direction-text-after-directive-before-brace]
[fixture: accessibility-statements/direction-text-after-unclosed-and-closed-directives-before-brace]
[fixture: accessibility-statements/direction-text-after-block-text-of-a-semicolon-kept]
[fixture: accessibility-statements/direction-text-after-block-with-a-semicolon-before-its-brace]
[fixture: accessibility-statements/direction-text-with-comment-after-directive-before-brace]

閉じる語と同じ行に残る文と、その前のディレクティブの間の空白とタブは、
空白 1 つで印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
ディレクティブの前の空白と同じく後の空白も保つためです。

[fixture: accessibility-statements/directive-on-the-line-of-the-closing-spaced]
[fixture: accessibility-statements/directive-on-the-line-of-the-closing-before-a-block-spaced]

入力
([accessibility-statements/colon-touches-keyword-input.mmd](../tests/fixtures/requirement/accessibility-statements/colon-touches-keyword-input.mmd)):

```mmd
requirementDiagram
accTitle : My title
accDescr:My description
ACCTITLE :T
```

出力
([accessibility-statements/colon-touches-keyword-output.mmd](../tests/fixtures/requirement/accessibility-statements/colon-touches-keyword-output.mmd)):

```mmd
requirementDiagram
  accTitle: My title
  accDescr: My description
  ACCTITLE: T
```

入力
([accessibility-statements/block-lines-kept-input.mmd](../tests/fixtures/requirement/accessibility-statements/block-lines-kept-input.mmd)):

```mmd
requirementDiagram
accDescr {
  first
    second
}
accDescr {
}
```

出力
([accessibility-statements/block-lines-kept-output.mmd](../tests/fixtures/requirement/accessibility-statements/block-lines-kept-output.mmd)):

```mmd
requirementDiagram
  accDescr {
    first
    second
  }
  accDescr {}
```

入力
([accessibility-statements/first-column-kept-input.mmd](../tests/fixtures/requirement/accessibility-statements/first-column-kept-input.mmd)):

```mmd
requirementDiagram
accTitle: direction LR
accDescr: direction  TB
accDescr { direction RL }
accDescr {
 direction BT
}
```

出力
([accessibility-statements/first-column-kept-output.mmd](../tests/fixtures/requirement/accessibility-statements/first-column-kept-output.mmd)):

```mmd
requirementDiagram
accTitle: direction LR
accDescr: direction TB
accDescr: direction RL
  accDescr {
    direction BT
  }
```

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

削除する `;` の直前の空白も一緒に削除します。
スタイルの終端を削除すると、直前の空白とタブは行末に残ります。
Prettier は JavaScript、CSS、YAML の行末の空白とタブを落とすので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)がそれらも落とします。

[fixture: semicolons-at-the-end-of-a-style-statement/space-before-terminator]

その行は、スタイルの空白を含め、その `;` がない行として整形します。

[fixture: semicolons-at-the-end-of-a-style-statement/hash-terminators]

文の前後の空行とコメント行は、通常の配置に従います。
空行の連なりは多くとも 1 つにします。
これは[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
コメント行は[コメント](#コメント)のとおりに置きます。

[fixture: semicolons-at-the-end-of-a-style-statement/blank-and-comment-lines]
[fixture: semicolons-at-the-end-of-a-style-statement/blank-line-run-and-comment-line]

空の説明ブロックも通常の配置に従い、スタイルの終端は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/empty-description-block]

行の規則が無視しないセミコロンは、スタイルの文字として、
`classDef c fill:red;` と `style r fill:red;` に残します。
削除すると、対象にする版の一部で SVG が変わるためです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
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

- `style r fill:#f00 %%{wrap foo;` と `classDef c fill:red %%{wrap foo;`。
  いずれも、文のある行の前にある形です。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-before-line-kept]

- `style r fill:red %%{wrap;` と `classDef c fill:#f00 %%{wrap;`。
  いずれも、`requirement q {` の行の前にある形です。
  `class r c` の後の `classDef c fill:#f00 %%{wrap;` も同じです。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-style-before-block-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-class-def-before-block-kept]
  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-no-argument-attached-class-def-before-block-kept]

- テキストの末尾の `style r fill:red %%{wrap foo;`。

  [fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-argument-at-end-kept]

次の形でも、閉じていないディレクティブの後の `;` は書かれたとおりに印字します。
どの形も、`;` があってもなくても、ディレクティブが同じテキストを取ります。
テキストの末尾の `classDef c fill:#f00 %%{wrap;` の形です。

[fixture: semicolons-at-the-end-of-a-style-statement/unclosed-directive-kept]

U+2028 と U+2029 の前の `;` も、書かれたとおりに印字します。
詳しくは [`;` が終わらせる行](./compatibility.ja.md#-が終わらせる行)
を参照してください。

[test: style semicolons: requirement before U+2028]
[test: style semicolons: requirement before U+2029]

文と無視される終端の間にある閉じたディレクティブは残し、`;` は削除します。

[fixture: semicolons-at-the-end-of-a-style-statement/directive-before-terminator]

出力
([semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd](../tests/fixtures/requirement/semicolons-at-the-end-of-a-style-statement/hash-terminators-output.mmd)):

```mmd
requirementDiagram
  classDef c fill: #f00
  style r fill: #f00
  classDef d fill: #0f0, stroke: #00f
  style r fill: #0f0, stroke: #00f
```

### 複数行の文

mermaid.js が複数行にわたって読む文は、
字句解析器が改行を空白として読む所で 1 行にして印字します。
空白の後の改行は空白です。
requirement のキーワードと名前の間、関係文の単位の間、フィールドの `:` の前後、
`accTitle` と `accDescr` の `:` の前後、`direction` と値の間が、
それにあたります。
requirement のキーワードと名前の間のような、
取るものの前のキーワードの後の改行と、キーのコロンの前の改行には、
規則 1 から 3 が形を与えず、
[文は 1 行のほうが読みやすくなります](./printed-form.ja.md#4-どの決まりも形を決めない所)。
`style`・`classDef`・`class` 文の行末の文字列が始める文は、
style の文脈の改行の後で続きます。

[fixture: multi-line-statements/breaks-decided-one-by-one]
[fixture: multi-line-statements/line-rule-first-hash-after-colon-kept]
[fixture: multi-line-statements/kind-and-name-joined]
[fixture: multi-line-statements/relationship-joined]
[fixture: multi-line-statements/direction-value-joined]
[fixture: multi-line-statements/accessibility-joined]
[fixture: multi-line-statements/string-continued-joined]

`direction` と値の間の改行は、1 行にすると別の向きになる所、
文が後の行を取り込む所、向きの行が分かれる所、
整形ツールが書くのと違う形の向きの行ができる所では残します。
詳しくは [方向](#方向) にあります。

[fixture: direction/value-before-one-tried-first-kept]

コメントか、行の始めのディレクティブがあれば改行を保ち、
構造の続きの行と間の注釈を 1 段深く置きます。
ただし、
スタイルの後の文字列が始める文は除きます（詳しくは
[1 行に 1 文](#1-行に-1-文)）。
行の終わりのディレクティブの後の改行は、方向の行が残す所を除いてつなぎます。
詳しくは [方向](#方向) と
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
ブロックのヘッダー、フィールド、関係文、ほかの文も同じです。
名前と `{` を持つブロックの行は、文と同じ段に置きます。
値の中の空白は、1 行に書いたときと同じ規則に従います。
詳しくは[フィールド](#フィールド)と、
[アクセシビリティの文](#アクセシビリティの文)を参照してください。
各隙間の最初の改行の前の空白とタブは、空白 1 つで印字します。
mermaid.js が改行を空白として読むのは、空白の後だけだからです。
`a -`、改行、`satisfies -> b` は、対象にする版のどれもが拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
コメントで結合される領域では、文全体を原文のまま残します。
改行を空白 1 つか何も挟まずにつなぐと、
行の規則が無視する `;` が変わりうる場合と、最後の行を `;` が終える場合は、
その改行を残します。
それ以外の改行は、`;` を含む文でも通常どおりつなぎます。

[test: requirement/multi-line-statements/header-and-field-comment-regions-ls]
[test: requirement/multi-line-statements/header-and-field-comment-regions-ps]
[fixture: multi-line-statements/relation-dash-space-kept]
[fixture: multi-line-statements/header-directive-continuation]
[fixture: fields/comment-and-directive-continuations]
[fixture: multi-line-statements/field-value-runs-after-directive]
[fixture: multi-line-statements/quoted-field-value-runs-after-directive]
[fixture: multi-line-statements/accessibility-description-runs-after-directive]
[fixture: multi-line-statements/accessibility-title-runs-after-directive]
[fixture: multi-line-statements/comment-line-inside-kept]
[fixture: multi-line-statements/directive-inside-kept]
[fixture: multi-line-statements/semicolon-joined]

最後の行の `;` が後ろの文のものでも、同じ判定をします。
つないだ行を、行の規則が行全体として読むからです。
`"style:#q" - satisfies` と、改行の後の `-> "b" e - satisfies -> f;g` では、
2 つ目の関係の右は `f;g` ですが、
1 行にした `"style:#q" - satisfies -> "b" e - satisfies -> f;g` では `fg`
になります。
その行の文は、その行に残します。

[fixture: multi-line-statements/relationship-last-line-semicolon-kept]
[fixture: multi-line-statements/class-last-line-semicolon-kept]

文の最初の行にある、前の文の `;` は、規則にとって何も変えないので、
文は 1 行にします。

[fixture: multi-line-statements/relationship-first-line-semicolon-joined]
[fixture: multi-line-statements/class-first-line-semicolon-joined]
[fixture: multi-line-statements/accessibility-first-line-semicolon-joined]

`;` のない行の文は、プリンタが 1 行ずつに分けて置くので、規則は、
ほかの文を除いた文として読みます。
`style r fill:#q "r"` と、
改行の後の `- satisfies -> "b" e - satisfies -> f;g` も、1 行にします。

[fixture: multi-line-statements/string-continued-last-line-semicolon-joined]

入力
([multi-line-statements/string-continued-joined-input.mmd](../tests/fixtures/requirement/multi-line-statements/string-continued-joined-input.mmd)):

```mmd
requirementDiagram
style r fill:red "r"
:::c
class r c "r"
- satisfies -> b
```

出力
([multi-line-statements/string-continued-joined-output.mmd](../tests/fixtures/requirement/multi-line-statements/string-continued-joined-output.mmd)):

```mmd
requirementDiagram
  style r fill: red
  r:::c
  class r c
  r - satisfies -> b
```

入力
([multi-line-statements/accessibility-joined-input.mmd](../tests/fixtures/requirement/multi-line-statements/accessibility-joined-input.mmd)):

```mmd
requirementDiagram
accTitle:
T
accDescr
: D
```

出力
([multi-line-statements/accessibility-joined-output.mmd](../tests/fixtures/requirement/multi-line-statements/accessibility-joined-output.mmd)):

```mmd
requirementDiagram
  accTitle: T
  accDescr: D
```

### トークンの間の空白

上のどの規則も当てはまらない所では、
文の中の 2 つのトークンの間の空白は 1 つの空白にし、
接しているトークンは接したままにします。
空の説明ブロックの波括弧がそうです。
接したままにするのは flowchart
と同じです（[トークンの間の空白](./flowchart.ja.md#トークンの間の空白)を参照）。
取るものの前に置くキーワードの後の空白とタブに与える空白 1 つは、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
Prettier は `return  x;` を `return x;` と印字し、
`style  r` は `style r` と印字します。
続くものの間にも空白 1 つを与えます。
Prettier は CSS の `margin: 1px    2px;` を `margin: 1px 2px;` と印字します。
説明ブロックの開始波括弧の前には空白 1 つを置き、
空の波括弧の中には空白を置きません。
`accDescr {}` と印字するこの形を、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が空白とタブに与えます。

[fixture: whitespace-between-tokens/collapsed]
[fixture: whitespace-between-tokens/touching-kept]

行末の空白は落とします。
Prettier は、JavaScript、CSS、YAML の行末に空白とタブを残さないので、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末の空白とタブを落とします。

[fixture: whitespace-between-tokens/trailing-whitespace-dropped]

入力
([whitespace-between-tokens/collapsed-input.mmd](../tests/fixtures/requirement/whitespace-between-tokens/collapsed-input.mmd)):

```mmd
requirementDiagram
accDescr   {   }
requirement r {
id: 1
}
style   r   fill:red
class   r   c
```

出力
([whitespace-between-tokens/collapsed-output.mmd](../tests/fixtures/requirement/whitespace-between-tokens/collapsed-output.mmd)):

```mmd
requirementDiagram
  accDescr {}
  requirement r {
    id: 1
  }
  style r fill: red
  class r c
```

入力
([whitespace-between-tokens/touching-kept-input.mmd](../tests/fixtures/requirement/whitespace-between-tokens/touching-kept-input.mmd)):

```mmd
requirementDiagram
accDescr{}
accDescr{ }
accDescr {}
```

出力
([whitespace-between-tokens/touching-kept-output.mmd](../tests/fixtures/requirement/whitespace-between-tokens/touching-kept-output.mmd)):

```mmd
requirementDiagram
  accDescr {}
  accDescr {}
  accDescr {}
```

### キーワードの大文字小文字

キーワードは、参照先の表に示す大文字小文字で印字します。
（[同じに描かれる綴り](./compatibility.ja.md#同じに描かれる綴り)を参照）。
`style` と `classDef` は表になく、書かれた大文字小文字を保ちます。
mermaid.js は表のキーワードをどの大文字小文字でも読み、Db は同じです。

[fixture: keyword-case/keywords-one-form] [fixture: keyword-case/types-one-form]

ヘッダーは、
小文字の `requirement` で始まるときだけ検出されます（diagrams/requirement.md、
図の種類の検出）。

入力
([keyword-case/keywords-one-form-input.mmd](../tests/fixtures/requirement/keyword-case/keywords-one-form-input.mmd)):

```mmd
requirementdiagram
REQUIREMENT r {
ID: 1
RISK: HIGH
}
ELEMENT e {
}
r - SATISFIES -> e
DIRECTION lr
STYLE r fill:red
```

出力
([keyword-case/keywords-one-form-output.mmd](../tests/fixtures/requirement/keyword-case/keywords-one-form-output.mmd)):

```mmd
requirementdiagram
  requirement r {
    id: 1
    risk: high
  }
  element e {
  }
  r - satisfies -> e
  direction LR
  STYLE r fill: red
```

### コメント

コメントは、単位の始まる所の `%%`、`#`、`%` で始まり、行末まで続きます。
単独の行のコメントは、後ろの文と同じ段に置き、
本体の中ではフィールドと同じ段に置きます。
テキストと印は、テキストの中の空白の連なりを含めて、書かれたまま残します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)がこの形を与えます。
Prettier は YAML の `#    spaced   text` を書かれたまま印字します。

[fixture: comments/runs-inside-kept]

[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のコメント行は、そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中のコメント行をそう印字するためです。

[fixture: comments/lines-at-statement-level]
[fixture: comments/single-mark-lines-kept]

ヘッダーの前のコメント行は 1 桁目に置き、ヘッダーより前の行は、
書かれた字下げより 1 列目のほうが読みやすい形です。
その理由は
[ヘッダーより前のコメント行と指令の行](./compatibility.ja.md#ヘッダーより前のコメント行と指令の行)
に書きます。
本体の末尾とテキストの末尾のコメント行は、単独の行に残します。

[fixture: comments/before-header] [fixture: comments/last-in-body]

ヘッダーの後ろ、本体の `{` と `}` の後ろ、キーワードか文字列の値の後ろ、
文字列の名前かクラスの後ろのコメントは、その行に残します。
空白が書かれていれば空白 1 つにします。
[規則 1](./printed-form.ja.md#1-記号の横の空白)は、
同じ行の何かの後ろにあるコメントの前の空白とタブを、空白 1 つにします。
Prettier が `x = 1;   // c` を `x = 1; // c` と印字する形です。
直前の部分に接するコメントも、前に空白を 1 つ置きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、この空白を与えます。
Prettier が `x = 1;// c` を `x = 1; // c` と印字するのと同じです。

[fixture: comments/after-header] [fixture: comments/after-header-glued]
[fixture: comments/after-whitespace-run] [fixture: comments/after-opening-brace]
[fixture: comments/after-closing-brace]
[fixture: comments/after-keyword-and-string-values]
[fixture: comments/after-string-name]

前に空白を足すと、
mermaid.js の行の規則が無視する `;` が変わる `#` のコメントは、
接したままにします。
`a - satisfies -> "style:x"#c;` は書かれたままです。
`:` と `#` の間に空白が入ると `;` は無視されなくなり、書かれた行を読むどの版も、
その行を拒否します。

[fixture: comments/touching-comment-with-ignored-semicolon-kept]

引用符のない名前や値の後ろの `#` と `%` はテキストの文字で、
方向の値の後ろのものは mermaid.js が読まないテキストです。
どちらもそのまま残します。

[fixture: comments/in-unquoted-text-is-text]
[fixture: comments/after-direction-is-text]

アクセシビリティのテキストと文字列の中の `%%` は、テキストの文字です。

[fixture: comments/percent-in-values-kept]

ディレクティブでない `%%{` で始まるコメント行は、
requirement の図では mermaid.js がどの字下げでも読むので、
特別な字下げは保ちません。

[fixture: comments/percent-brace-lines]

入力
([comments/lines-at-statement-level-input.mmd](../tests/fixtures/requirement/comments/lines-at-statement-level-input.mmd)):

```mmd
requirementDiagram
%% c1
requirement r {
      %% c2
id: 1
%% c3
}
   %% c4
element e {
}
```

出力
([comments/lines-at-statement-level-output.mmd](../tests/fixtures/requirement/comments/lines-at-statement-level-output.mmd)):

```mmd
requirementDiagram
  %% c1
  requirement r {
    %% c2
    id: 1
    %% c3
  }
  %% c4
  element e {
  }
```

入力
([comments/after-keyword-and-string-values-input.mmd](../tests/fixtures/requirement/comments/after-keyword-and-string-values-input.mmd)):

```mmd
requirementDiagram
requirement r {
risk: low %c
verifyMethod: test#c
id: "1" #c
text: "t"%c
}
```

出力
([comments/after-keyword-and-string-values-output.mmd](../tests/fixtures/requirement/comments/after-keyword-and-string-values-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    risk: low %c
    verifymethod: test #c
    id: "1" #c
    text: "t" %c
  }
```

入力
([comments/in-unquoted-text-is-text-input.mmd](../tests/fixtures/requirement/comments/in-unquoted-text-is-text-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1 #c
text: a %c
}
a - satisfies -> b #c
```

出力
([comments/in-unquoted-text-is-text-output.mmd](../tests/fixtures/requirement/comments/in-unquoted-text-is-text-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1 #c
    text: a %c
  }
  a - satisfies -> b #c
```

### ディレクティブ

単独の行のディレクティブは、周りの文と同じ段に置き、
本体の中ではフィールドと同じ段に置きます。
ただし、名前か値の `title` の後は除きます (下を参照)。
[規則 1](./printed-form.ja.md#1-記号の横の空白)により、
ブロックの中の単独のディレクティブ行は、
そのブロックを開く行より 1 段深く置きます。
Prettier がブロックの中の行をそう印字するためです。
文の行の中では、flowchart と同じく、隙間をディレクティブがないものとして印字し、
空白がある隙間では、ディレクティブの両側に空白 1 つずつを置きます。

[fixture: directives/kept] [fixture: directives/in-body]
[fixture: directives/before-header]
[fixture: directives/after-header-on-same-line]
[fixture: directives/whitespace-on-both-sides]
[fixture: directives/after-statement-at-end-of-line]

印字して間に空白のないディレクティブだけの行の前の行が、
引用符のない名前か値の `title` (大文字小文字は問いません) と、
それに接するディレクティブ、その後の空白とタブだけで終わる場合は、
そのディレクティブの行を 1 桁目に置きます。
関係の後の名前、`:::` の後のクラス、`id`、`text`、`type`、
`docRef` の値が当たります。
mermaid.js はテキストを読む前にディレクティブとコメント行を除くので、
`title` と改行とディレクティブの行の字下げが題として読まれ、
拒否されます
([文の文脈](../../spec/docs/diagrams/requirement.ja.md#文の文脈)を参照)。
接する 2 つのディレクティブは間に空白を置いて印字するので、その 2 つがある行は、
次の段落のとおりに印字します。
詳しくは
[互いに接するディレクティブ](./compatibility.ja.md#互いに接するディレクティブ)
を参照してください。

[fixture: directives/after-id-value-title]
[fixture: directives/after-type-value-title]
[fixture: directives/after-docref-value-title]
[fixture: directives/comment-line-after-relationship-to-title]
[fixture: directives/after-title-with-trailing-space]

印字した文章で `title` の行のディレクティブの前に空白がある場合（詳しくは
[行の終わりのディレクティブ](./compatibility.ja.md#行の終わりのディレクティブ)
を参照。そこで空白 1 つが付く場合を含みます）と、
mermaid.js が次に読む行が空の場合 (テキストの末尾のコメントの後を含みます) は、
字下げは `title` と一緒には読まれないので、
ほかのディレクティブの行と同じく字下げします。
mermaid.js が取り除くコメント行 (`%% c` など) の前では、
ディレクティブの行もコメントと一緒に取り除かれるので字下げします。
`title` の後の同じ行に空白が残らず、mermaid.js が次に読む行で、
ディレクティブの間に空白がある場合は、
その行の前に空行を置き ([空行](#空行)を参照)、字下げします。
1 桁目に置いたディレクティブの行の下では、空行まで、ディレクティブだけの行は、
間に空白があっても 1 桁目に置き、段をそろえます。
空行の後では、ディレクティブの前の空白は読まれないので、
ディレクティブだけの行は字下げします。
mermaid.js は `%%` のコメント行を前の空行と一緒に取り除くので、
ディレクティブまでに `%%` のコメント行が続かない空行だけを数えます。
引用符で囲んだ `title` の後と、`class`、`classDef`、
`style` のキーワードの行にある `title` の後も字下げします。
どちらの場合も、mermaid.js は次の行を続けて読みません。

[fixture: directives/touching-after-type-value-title]
[fixture: directives/after-spaced-directive-after-title]
[fixture: directives/empty-line-after-relationship-to-title]
[fixture: directives/after-relationship-to-title-before-end-comment]
[fixture: directives/spaced-directives-after-title-before-brace] [fixture:
directives/after-title-and-empty-line] [fixture:
directives/after-title-empty-line-and-directive-comment-line]
[fixture: directives/spaced-directives-after-title-before-relationship]
[fixture: directives/directive-after-title-before-comment]
[fixture: directives/directives-after-title-around-comment]
[fixture: directives/directive-after-title-before-hash-comment]
[fixture: directives/spaced-directives-below-first-column]
[fixture: directives/spaced-directives-after-title-and-comment]
[fixture: directives/title-blank-and-directive-before-brace]
[fixture: directives/title-blank-and-directive-at-end]
[fixture: directives/title-comment-blank-and-directive-before-brace]
[fixture: directives/title-directive-comment-blank-and-directive-at-end]
[fixture: directives/after-quoted-title]
[fixture: directives/after-class-statement-with-title]
[fixture: directives/after-class-definition-value-title]
[fixture: directives/after-style-value-title]
[fixture: directives/after-relationship-to-title]
[fixture: directives/after-class-shorthand-to-title]
[fixture: directives/after-field-value-title]
[fixture: directives/after-relationship-to-title-at-end]
[fixture: directives/after-title-directive-and-trailing-space]

文の 2 つの単位の間のディレクティブは、その場に残し、
[ディレクティブ](#ディレクティブ)のとおりに置きます。
テキストの中のディレクティブは、テキストの一部です。

[fixture: directives/between-units] [fixture: directives/between-units-runs]
[fixture: directives/inside-values]

引用符の中に閉じたディレクティブを持つ `id`、`text`、名前、`type`、`docRef`、
クラスは、ディレクティブを除いた文字列が [フィールド](#フィールド)、
[名前](#名前)、[クラスの並び](#クラスの並び) で引用符なしになる場合は、
引用符なしで印字します。
mermaid.js は文字列を読む前にディレクティブを除くので、
両方の形は同じに読まれます
([テキストの引用符](./compatibility.ja.md#テキストの引用符)を参照)。
`text: "x%%{init: {}}%%y"` は `text: x%%{init: {}}%%y` と印字します。
文字列の端のディレクティブは、引用符を外すと 2 つの単位の間に立ちます。
そのため、同じ行の前に文字があれば後ろに空白を置きます (`:::` の後は除きます)。
後ろに単位が続けば前に空白を置きます (`,` と `:::` の前は除きます)。
`requirement "%%{x}%%r%%{y}%%" {` は `requirement %%{x}%% r %%{y}%% {`
と印字し、行末の `id: "1%%{x}%%"` は `id: 1 %%{x}%%` と印字します。
そのような端で接するディレクティブは、引用符のないテキストと同じに印字します。
出力で 1 つ目の前に空白があるか、1 つ目が行の先頭にあれば、
間に空白を 1 つ置きます。
関係の左の `"a%%{x}%%%%{y}%%"` は `a %%{x}%% %%{y}%%` と印字し、
右の同じ名前は `a %%{x}%% %%{y}%%` と印字します。

[fixture: directives/text-in-quotes] [fixture: directives/id-in-quotes]
[fixture: directives/name-in-quotes] [fixture: directives/type-in-quotes]
[fixture: directives/docref-in-quotes] [fixture: directives/inside-values]
[fixture: directives/at-ends-of-quoted-names]
[fixture: directives/at-ends-of-classes]
[fixture: directives/at-ends-of-style-names]
[fixture: directives/multiline-and-two-in-quotes]
[fixture: directives/touching-at-ends-of-quoted-names]
[fixture: directives/at-start-of-continued-line]

閉じたディレクティブの中の `;` は、
その行や文字列の引用符を残す理由になりません。
mermaid.js は行を読む前にディレクティブを除くので、
その行にそのような `;` はありません。
`text: "a%%{x;y}%%b"` は `text: a%%{x;y}%%b` と印字します。

[fixture: directives/semicolon-directive-in-quotes]

次の場合は引用符を残します。

- 閉じていないディレクティブを持つ文字列。
  そのようなディレクティブは書かれたままにします。
  引用符を外すと、ディレクティブが後の空白を取り込み、
  後の文字が同じ行に続きます。
  `}` の前の行の `text: "x%%{init y"` は拒否され、
  `style "r%%{init y" fill:#f00` は別の名前に様式を付けます。

  [fixture: directives/unclosed-in-quotes-kept]
  [fixture: directives/unclosed-name-in-quotes-kept]

- `style`、`classDef`、`class` 文で、中にディレクティブがある名前やクラス。
  引用符なしの形を仕様が拒否します (相違
  [directive-as-token-boundary](../../spec/docs/known-divergences/directive-as-token-boundary.ja.md))。

  [fixture: directives/style-names-in-quotes-kept]

- 末尾のディレクティブの前に空白がある文字列。
  引用符の中の値は端の空白を保ちます ([フィールド](#フィールド)を参照)。
  引用符を外すと、`text: "a %%{x}%%"` の空白は落ちます。

  [fixture: directives/space-before-directive-in-quotes-kept]

引用符つきの `id`、`text`、名前、`type`、`docRef` の値が、
先頭の文字より後に `%%` を持つときは、引用符を保ちます。
これは [規則 3](./printed-form.ja.md#3-綴り) の直しです。
例は `text: "x%%y"`、`id: "1%%2"`、`requirement "r%%x" {`、`type: "a%%b"`、
`docRef: "d%%e"` です。
引用符がないと、`%%` がコメントの始まりに見え、引用符は、
`%%` がテキストに属することを示すためです。
mermaid.js はどちらの形も同じテキストとして読みます。
ただし対象にする版の一部は、このような `%%` のある名前では、
どちらの形も拒否します（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
引用符なしで書かれた、このような `%%` のある値や名前は、引用符なしのままです。

[fixture: directives/percent-signs-in-quotes-kept]

閉じていないディレクティブは書かれたまま残します。
その行に乗るテキストも、その行がブロックを開かなければ、書かれたまま残します。
ただし、語の引数の後に取る行末の空白は落とします。
語の文字で始まる引数は、次の行にあってもその語で終わり、
ディレクティブはその後ろの空白を改行ごと取り込みます。
そのため、その後ろのテキストはディレクティブの行に乗ります。
詳しくは
[閉じていないディレクティブがつなぐ行](./compatibility.ja.md#閉じていないディレクティブがつなぐ行)
を参照してください。
`%%{x`、`y`、`element e {` では、要素 `e` が残ります。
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
[test: requirement: U+2028 after the free-text argument of a directive that is not closed, before two lines]
[test: requirement: U+2029 after the free-text argument of a directive that is not closed, before two lines]

入力
([directives/kept-input.mmd](../tests/fixtures/requirement/directives/kept-input.mmd)):

```mmd
requirementDiagram
%%{init: {'theme': 'dark'}}%%
requirement r {
id: 1
}
    %%{wrap}%%
element e {
}
```

出力
([directives/kept-output.mmd](../tests/fixtures/requirement/directives/kept-output.mmd)):

```mmd
requirementDiagram
  %%{init: {'theme': 'dark'}}%%
  requirement r {
    id: 1
  }
  %%{wrap}%%
  element e {
  }
```

入力
([directives/between-units-input.mmd](../tests/fixtures/requirement/directives/between-units-input.mmd)):

```mmd
requirementDiagram
a -%%{init: {}}%% satisfies -> b
requirement r%%{init: {}}%%{
id:%%{init: {}}%% 1
}
```

出力
([directives/between-units-output.mmd](../tests/fixtures/requirement/directives/between-units-output.mmd)):

```mmd
requirementDiagram
  a - %%{init: {}}%% satisfies -> b
  requirement r %%{init: {}}%% {
    id: %%{init: {}}%% 1
  }
```

### 色

スタイルの色は、mermaid.js の文書の例と Prettier の CSS 整形と同じく、
小文字で印字します。
`style r fill:#F9F,stroke:#ABCDEF` は `style r fill: #f9f, stroke: #abcdef`
と印字します。
requirement 図の `style`、`classDef` 文のスタイルの色が対象です。
色は、スタイルの値の中で単独で立つ、`#` と 3、4、6、8 桁の 16 進数です。
色を短くすることはなく、色でないテキストは書かれたままにします。
（[同じに描かれる色](./compatibility.ja.md#同じに描かれる色)を参照）。
色でないテキストは小文字にしません。
その文字はテキストの文字で、
色の綴りではないからです（[綴り](./printed-form.ja.md#3-綴り)）。
`#ABCDE` のように色でない語は、大文字小文字も残します。

[fixture: colors/colors-in-lower-case]
[fixture: colors/words-that-are-not-colors-as-written]

設定のセレクターが、色が入りうる属性の値を比べるときは、
その色の大文字小文字を保ちます（詳しくは
[同じに描かれる色](./compatibility.ja.md#同じに描かれる色) を参照）。

[fixture: colors/colors-kept-where-css-reads-fill]

色の後ろに空白を挟んで文字が続くと、色は書かれたまま残します。
`style r fill:#F9F ab` は `style r fill: #F9F ab` と印字します。
mermaid.js は requirement 図のスタイルを空白なしで読むので、
色は `#F9Fab` という語の一部になり、色ではないからです。

[fixture: colors/color-words-as-read]

入力
([colors/colors-in-lower-case-input.mmd](../tests/fixtures/requirement/colors/colors-in-lower-case-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
text: t
risk: low
verifymethod: test
}
requirement q {
id: 2
text: u
risk: low
verifymethod: test
}
r - satisfies -> q
style r fill:#F9F,stroke:#ABCDEF,color:#C0FFEE
classDef c fill:#DEADBE,stroke:#ABCDEF
class q c
```

出力
([colors/colors-in-lower-case-output.mmd](../tests/fixtures/requirement/colors/colors-in-lower-case-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
    text: t
    risk: low
    verifymethod: test
  }
  requirement q {
    id: 2
    text: u
    risk: low
    verifymethod: test
  }
  r - satisfies -> q
  style r fill: #f9f, stroke: #abcdef, color: #c0ffee
  classDef c fill: #deadbe, stroke: #abcdef
  class q c
```

入力
([colors/words-that-are-not-colors-as-written-input.mmd](../tests/fixtures/requirement/colors/words-that-are-not-colors-as-written-input.mmd)):

```mmd
requirementDiagram
requirement r {
id: 1
}
style r fill:#ABCDE,stroke:#ABCDEF1
classDef c fill:#ABC-x,stroke:x#ABC
```

出力
([colors/words-that-are-not-colors-as-written-output.mmd](../tests/fixtures/requirement/colors/words-that-are-not-colors-as-written-output.mmd)):

```mmd
requirementDiagram
  requirement r {
    id: 1
  }
  style r fill: #ABCDE, stroke: #ABCDEF1
  classDef c fill: #ABC-x, stroke: x#ABC
```

### フロントマターの YAML

`---` の行の間の YAML は、
ほかの場所の YAML と同じく（[規則 1](./printed-form.ja.md#1-記号の横の空白)）、
Prettier の YAML 整形で整形します。
`---` の行は、行末の空白とタブを除いて印字します。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が行末に与える形で、
Prettier も Markdown と CSS のフロントマターをこう印字します。

[fixture: frontmatter-yaml/formatted]
[fixture: frontmatter-yaml/closing-delimiter-whitespace]

Prettier が YAML を読めないときは、書かれたまま残します。

[fixture: frontmatter-yaml/malformed-kept]

Prettier は整形するテキストのコメントを消さないので、
フロントマターとヘッダーの間のコメント行は書かれたまま残しますが、
行末の空白とタブは除きます。
[規則 1](./printed-form.ja.md#1-記号の横の空白)が、
どの行の末尾でも取り除くからです。

[fixture: frontmatter-yaml/comment-after-frontmatter-before-header]
[fixture: frontmatter-yaml/comment-before-header-trailing-spaces]

入力
([frontmatter-yaml/formatted-input.mmd](../tests/fixtures/requirement/frontmatter-yaml/formatted-input.mmd)):

```mmd
---
title:   T
config:
    theme:   dark
---
requirementDiagram
requirement r {
id: 1
}
```

出力
([frontmatter-yaml/formatted-output.mmd](../tests/fixtures/requirement/frontmatter-yaml/formatted-output.mmd)):

```mmd
---
title: T
config:
  theme: dark
---
requirementDiagram
  requirement r {
    id: 1
  }
```

### 行区切り文字

U+2028 と U+2029 は、requirement の図の単位の間の空白であり、名前、値、
文字列の文字でもあります。
文の間では文をそれぞれの行に移す改行として印字します。
[1 行に 1 文](#1-行に-1-文)を参照してください。
ただし、
[`;` を含む行](./compatibility.ja.md#-を含む行)のように文が 1 行に残る所では、
2 つの文の間の隙間を空白 1 つとして印字します。
次の所では書かれたまま残します。
空白にすると行の規則が無視する `;` が変わる所と、同じ行の後ろの、
ほかの U+2028 や U+2029 より前に `direction` があり、
その `direction` の後に空白をはさんで方向の値が続く所です。
方向の値は同じ行でも後の行でもよく、文字列の中の `direction` も含みます。
そこを空白にすると、
mermaid.js が隙間の前の文も含めて方向の行として読むことがあります。
最後の条件は、`accDescr { }` ブロックと `direction` の文の間では、
次の 2 つの場合に当てはまりません。
行頭に印字するブロックと、印字した後に複数行にわたるブロックは、
方向の行に取り込まれません（ディレクティブの中の改行は数えません）。
また、同じ行の `direction` の文より前に、本文のないブロックしかなければ、
取り込まれても、読まれるものは失われません。
2 つの文の間でも文の中でも、隙間のディレクティブの横では、
そこの空白と同じに印字します。
詳しくは
[ディレクティブの後の改行](./compatibility.ja.md#ディレクティブの後の改行)
を参照してください。
書かれたまま印字する行では、隙間もそのまま残します。
`a - satisfies -> "style:#x;"` の後に U+2028 と `c - satisfies -> "d"`
が続く行は、書かれたまま残ります。
U+2028 か U+2029 の後のコメント行は、その行を次の行とつなぐことがあり、
その行は書かれたまま残します（詳しくは、
[U+2028 か U+2029 の後のコメント行](./compatibility.ja.md#u2028-か-u2029-の後のコメント行)
を参照）。

[test: requirement: U+2028 between relationships on lines of their own]
[test: requirement: U+2028 between relationships of a line that holds a `;`]
[test: requirement: U+2028 between relationships where a space would change the ignored `;`]
[test: requirement: U+2028 between relationships after a directive on a line that holds a `;`]
[test: requirement: U+2028 before a direction on a line that holds a `;`]
[test: requirement: U+2028 before a string that holds a direction]
[test: requirement: U+2028 before another U+2028 and a direction]
[test: requirement: U+2028 between relationships of a line that a comment line joins to the next]
[test: requirement: U+2028 between relationships of a line printed as written]
[test: U+2028 between an accessibility description that holds `direction` at the first column and a direction statement in a requirement diagram]
[test: U+2028 between an accessibility description over lines that holds `direction` and a direction statement in a requirement diagram]
[test: U+2028 between an accessibility description with a U+2028 that becomes a space and a direction statement in a requirement diagram]
[test: U+2028 between an accessibility description with a line break in a directive and a direction statement in a requirement diagram]
[test: U+2028 between an empty accessibility description that starts its line and a direction statement in a requirement diagram]
[test: U+2028 between an empty accessibility description over lines and a direction statement, after a relationship in a requirement diagram]
[test: U+2028 between an empty accessibility description with a directive over lines and a direction statement, after a relationship in a requirement diagram]
[test: requirement: U+2028 before a direction whose value is on the next line]
[test: requirement: U+2029 between relationships of a line that holds a `;`]

文の中で、これを含む間隔は、[行区切り](./sequence.ja.md#行区切り)が、
空白とタブと同じに印字する所を除いて、書かれたまま印字し、名前、クラス、値、
アクセシビリティのテキストの中のものも書かれたまま残します。
規則 1 の表に、これを含む間隔の印はないので、
[規則 2](./printed-form.ja.md#2-prettier-にない種類の隙間)が決めます。
[sequence](./sequence.ja.md#行区切り) と [state](./state.ja.md#行区切り文字)
も、これを含む間隔を、
空白とタブと同じに印字する所を除いて書かれたまま印字します。
例は文字列で書かれていて、`\u2028` は U+2028、`\n` は改行です。

[test: U+2028 after the closing brace of a body]
[test: U+2029 after the closing brace of a body] [test: U+2028 inside a name]
[test: U+2028 inside a class] [test: U+2028 after the keyword of a requirement]
[test: U+2028 inside a value] [test: U+2029 inside a string]
[test: U+2028 before the colon of a field]
[test: U+2028 before the arrow of a relationship]
[test: U+2028 after the name of a relationship]
[test: U+2028 after the colon of accTitle]
[test: U+2028 inside an accessibility text]

すぐ後に U+2028 か U+2029 が続く文字列は、その文字の後のコメントが、
行を終える改行を取り除く所では、引用符を保ちます。
その行は次の行と合わせて読まれるので、書かれたまま印字します。
引用符を外すと、対象にするどの版もその形を拒否するからです。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。

[test: U+2028 and a comment after the target in quotes of a relationship, with a statement after the comment]
[test: U+2028 and a comment after a value in quotes, with a statement after the comment]
[test: U+2028 and a comment after the class in quotes of a class statement, with a statement after the comment]

U+2028 か U+2029 の後のコメント行が途中で切る文は、
終わりまで書かれたまま印字します。
`style`、`classDef`、`class` の文の後で最後の行にそのコメント行があり、
その後にテキストが続く文も同じで、スタイルに続く文字列と改行はその場に残ります。
文字列を独立した行に移した形は、対象にする版の一部が拒否します。
詳しくは
[対象にする版の mermaid.js のために残す形](./compatibility.ja.md#対象にする版の-mermaidjs-のために残す形)
を参照してください。
コメント行の後に何も続かないとき（テキストの終わりなど）は、
文とコメント行をほかと同じに印字します。
切られた文の中で、行を終え、文の残りが後の行にある、引用符つきの名前とクラスは、
引用符を残します。
ただし `class` 文では、単位の間にある、
残る最初の改行より前のものは残しません（詳しくは
[クラスの並び](#クラスの並び)を参照）。
引用符がないと改行を越えて続き、mermaid.js がそのテキストを拒否するからです。
それ以外の引用符つきの名前は、ほかの場所と同じに印字します。
`"e" {` は `e {` と、`"e" :::c {` は `e :::c {` と印字し、
関係の終わりの名前は引用符を付けずに印字します。
コメント行の後にあり、その行に含まれない文は、ほかの文と同じに印字します。

[test: cut body: a name before the brace loses its quotes]
[test: cut element: a name before a class line keeps its quotes]
[test: cut class list: a class of an element that ends its line keeps its quotes]
[test: cut class statement: first-line name loses its quotes]
[test: requirement: U+2028, a directive, a comment, and an empty line inside the line of an element, with its name in quotes on a later line]
[test: requirement: U+2028, a directive, a comment, and a directive line inside the line of an element, with its name in quotes on a later line]
[test: requirement: U+2028, a directive, a comment, and an empty line after the string and the class of a style statement]
[test: requirement: U+2028, a directive, a comment, and a directive line after the string and the class of a style statement]
[test: requirement: U+2028, a directive, a comment, and an empty line after the string and the class of a classDef statement]
[test: requirement: U+2028, a directive, a comment, and an empty line after a relationship that goes on a later line]
[test: requirement: U+2028 and a comment at the end of the text after the string and the class of a style statement]
[test: requirement: U+2028 and a comment at the end of the text after the string and the class of a classDef statement]
[test: requirement: U+2028 and a comment at the end of the text after the string and the class of a class statement]
[test: requirement: U+2029 and a comment at the end of the text after the string and the class of a style statement]
[test: requirement: U+2028, a comment, and a comment line at the end of the text after the string and the class of a style statement]
[test: requirement: U+2028, a comment, and a line of whitespace at the end of the text after the string and the class of a style statement]
[test: requirement: U+2028 and a directive that is not closed at the end of the text after the string and the class of a style statement]
[test: requirement: U+2028 and a comment before an ignored semicolon after the string of a style statement]
[test: requirement: U+2028, a directive, a comment, and an empty line after a block, with a name in quotes after them]
[test: requirement: U+2028, a directive, a comment, and an empty line inside the line of an element, with its name in quotes and the rest of the statement on its line]
[test: requirement: U+2028, a directive, a comment, and an empty line inside the line of an element, with its name in quotes and a class on its line]
[test: requirement: U+2029, a directive, a comment, and an empty line inside the line of an element, with its name in quotes on a later line]
[test: requirement: U+2028, a directive, a comment, and an empty line inside the line of a requirement, with its name in quotes on a later line]
[test: requirement: U+2028, a directive, a comment, and an empty line inside the line of a requirement, with its name in quotes and the rest of the statement on its line]
[test: requirement: U+2028, a directive, a comment, and an empty line inside a relationship, with the name in quotes that ends it]
[test: requirement: U+2028, a comment, and an empty line inside the line of an element, with an ignored semicolon in its name in quotes on a later line]
[test: requirement: U+2028, a directive that is not closed, a comment, and an empty line inside the line of an element, with its name in quotes on a later line]
[test: requirement: U+2028, two comments, and an empty line inside the line of an element, with its name in quotes on a later line]
[test: requirement: U+2028, a comment, and a line of whitespace inside the line of an element, with its name in quotes on a later line]

mermaid.js は `#` か `%` で始まるコメント行を次の改行まで読むので、
U+2028 と U+2029 はその行を終えません。
その文字の後ろのディレクティブと `%%` コメントは、
mermaid.js がその行を読む前に取り除くので、改行の後の行と同じに印字します。
ディレクティブとコメントの間は、書かれた形に空白があれば空白 1 つにし、
なければ空白を置きません。
空白かタブが書かれていたときの空白 1 つは、[コメント](#コメント)と同じく、
[規則 1](./printed-form.ja.md#1-記号の横の空白)に従います。
閉じていないディレクティブがあるときは、行を書かれたまま残します。
ただし、語の引数の後の行末の空白は落とします。

[test: requirement: a hash comment line with an ignored semicolon, U+2028, a directive, two spaces, and a comment]
[test: requirement: a hash comment line with two ignored semicolons, U+2028, a directive, two spaces, and a comment]
[test: requirement: a hash comment line in a body, U+2028, a directive, two spaces, a comment, and the closing brace after an empty line]
[test: requirement: a hash comment line, U+2028, and a directive that is not closed]
[test: requirement: a hash comment line, U+2028, a directive, two spaces, and a comment]
[test: requirement: a hash comment line, U+2028, a directive, one space, and a comment]
[test: requirement: a hash comment line, U+2028, a directive, a tab, and a comment]
[test: requirement: a hash comment line, U+2028, a directive touching a comment]
[test: requirement: a hash comment line, U+2029, a directive, two spaces, and a comment]
[test: requirement: a percent comment line, U+2028, a directive, two spaces, and a comment]
[test: requirement: a hash comment line, U+2028, two directives, and a comment]

### 空白の文字

U+00A0 と U+FEFF は、字句解析器にとって単位の間の空白であり、
名前や値の文字でもあります。
字句解析器が単位の間の空白を読む所には空白 1 つを置き、
名前や値の中のものはテキストの文字なので残します。
mermaid.js がその文字を描くので、空白に替えると、
対象にするどの版でも別の SVG を描き、
Chromium が計算するアクセシビリティツリーで、図のテキストの名前も変わります。
画素は、U+00A0 では同じで、
U+FEFF では変わります（詳しくは
[対象にする版で描いた記録](./compatibility.ja.md#対象にする版で描いた記録)
を参照）。
本体の開始波括弧の前の空白は、空白かタブが書かれていれば、
[規則 1](./printed-form.ja.md#1-記号の横の空白)が与えます。
例は文字列で書かれていて、`\u00a0` は U+00A0、`\ufeff` は U+FEFF です。

[test: U+00A0 around the name of a requirement]
[test: U+00A0 around the value of a field]
[test: U+00A0 around the colon of a field]
[test: U+00A0 around the units of a relationship]
[test: U+00A0 around the comma of a list of classes]
[test: U+00A0 inside a name] [test: U+00A0 inside a value]
[test: U+FEFF inside a name] [test: U+FEFF inside a value]
[test: U+00A0 between direction and its value]
[test: U+00A0 after the closing brace of a body]
[test: U+FEFF before the opening brace] [test: U+FEFF before a statement]
